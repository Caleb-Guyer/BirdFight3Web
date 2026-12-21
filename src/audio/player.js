import {clips} from './desktop.js';
import {SoundCues} from './cues.js';

const limit=32;
const unit=n=>Math.max(0,Math.min(1,n));

export class EffectPlayer {
  volume=1;
  buffers=new Map();
  voices=new Set();

  // Called in the input gesture, before any async image loading or match setup.
  unlock(){
    if(!this.volume)return;
    if(!this.context){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!Context)return;
      try{
        const ctx=new Context({latencyHint:'interactive'});
        this.bus=ctx.createGain();
        this.bus.gain.value=this.volume;
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-3;
        limiter.knee.value=3;
        limiter.ratio.value=16;
        limiter.attack.value=.002;
        limiter.release.value=.1;
        this.bus.connect(limiter).connect(ctx.destination);
        this.context=ctx;
      }catch{return;}
      for(const name of Object.values(clips))this.load(name);
    }
    if(['suspended','interrupted'].includes(this.context.state))this.context.resume().catch(()=>{});
  }
  load(clip){
    const pending=fetch('assets/audio/sfx-'+clip+'.wav')
      .then(r=>{if(!r.ok)throw Error(r.statusText);return r.arrayBuffer();})
      .then(data=>this.context.decodeAudioData(data))
      .then(buffer=>{this.buffers.set(clip,buffer);return buffer;})
      .catch(()=>{this.buffers.delete(clip);});
    this.buffers.set(clip,pending);
    return pending;
  }
  setVolume(volume){
    this.volume=unit(volume);
    if(this.bus)this.bus.gain.value=this.volume;
    if(!this.volume)this.stop();
  }
  stop(clip){
    for(const voice of this.voices)if(!clip||voice.clip===clip)this.cancel(voice);
  }
  cancel(voice){
    this.voices.delete(voice);
    voice.source?.stop();
  }
  cue(method,...args){
    const cues=new SoundCues();
    cues[method](...args);
    this.play(cues);
  }
  play(cues){
    if(!this.volume||!cues.commands.length)return;
    if(!this.context)this.unlock();
    if(!this.context)return;
    for(const cmd of cues.commands){
      if(cmd.stop){this.stop(cmd.clip);continue;}
      if(this.voices.size>=limit){
        // Prefer the oldest sound at the lowest eligible priority.
        let victim;
        for(const v of this.voices)if(!victim||v.priority<victim.priority)victim=v;
        if(victim.priority>cmd.priority)continue;
        this.cancel(victim);
      }
      const voice={clip:cmd.clip,priority:cmd.priority};
      this.voices.add(voice);
      const buffer=this.buffers.get(cmd.clip)??this.load(cmd.clip);
      if(buffer instanceof Promise){
        // Drop stale cues on slow connections. A stop also cancels pending voices.
        const deadline=performance.now()+250;
        buffer.then(data=>{
          if(!data||performance.now()>deadline)this.voices.delete(voice);
          else if(this.voices.has(voice))this.start(voice,cmd,data);
        });
      }else this.start(voice,cmd,buffer);
    }
  }
  start(voice,{volume,rate,spread},buffer){
    const ctx=this.context;
    if(ctx.state!=='running'){this.voices.delete(voice);return;}
    const gain=ctx.createGain(),source=ctx.createBufferSource();
    voice.source=source;
    source.buffer=buffer;
    if(spread!==undefined){
      rate=Math.max(.5,Math.min(2,rate+(Math.random()*2-1)*spread));
      volume*=1-Math.random()*.12;
    }
    source.playbackRate.value=rate;
    gain.gain.value=unit(volume);
    source.connect(gain).connect(this.bus);
    source.onended=()=>{
      this.voices.delete(voice);
      source.disconnect();gain.disconnect();
    };
    source.start();
  }
}
