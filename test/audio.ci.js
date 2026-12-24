// Helpers for settings.ci.js on the GitHub-hosted runner. The probe lives
// only in that browser page. It taps the game's Web Audio graph directly.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';

export async function probeAudio(page){
  await page.evaluate(async()=>{
    const {EffectPlayer}=await import('./src/audio/player.js');
    const unlock=EffectPlayer.prototype.unlock;
    EffectPlayer.prototype.unlock=function(){
      unlock.call(this);
      if(!this.context)return;
      window.sfx=this;
      window.played=[];
      const start=this.start;
      this.start=function(voice,cmd,buffer){
        start.call(this,voice,cmd,buffer);
        if(voice.source)window.played.push(cmd.clip);
      };
      EffectPlayer.prototype.unlock=unlock;
    };
  });
}

export async function checkAudio(page,muted){
  await page.waitForFunction(()=>window.sfx?.context.state==='running'&&
    sfx.buffers.size===22&&[...sfx.buffers.values()].every(b=>b instanceof AudioBuffer&&b.duration>0));
  const before=await page.evaluate(()=>played.length);
  await page.getByRole('button',{name:'Test sound',exact:true}).click();
  const state=await page.evaluate(()=>[sfx.bus.gain.value,played.length,played.at(-1)]);
  assert.ok(Math.abs(state[0]-(muted?0:.73))<1e-5);
  assert.equal(state[1],before+(muted?0:1));
  if(!muted)assert.equal(state[2],'impact-heavy');
}

export async function recordEffects(page){
  const pcm=await page.evaluate(async()=>{
    const {Match,ATTACK,SPECIAL}=await import('./src/match.js');
    // A loaded headless runner can render audio more slowly than wall time.
    const delay=async ms=>{
      const until=sfx.context.currentTime+ms/1000,deadline=performance.now()+ms+5000;
      while(sfx.context.currentTime<until){
        if(performance.now()>deadline)throw Error('Audio clock stalled');
        await new Promise(resolve=>setTimeout(resolve,Math.max(5,(until-sfx.context.currentTime)*1000)));
      }
    };
    const sink=sfx.context.createMediaStreamDestination();
    sfx.stop();sfx.bus.connect(sink);
    const recorder=new MediaRecorder(sink.stream),chunks=[];
    const audio=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>chunks.push(e.data);
      recorder.onerror=e=>reject(e.error);
      recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}));
    });
    played.length=0;
    recorder.start();await delay(250);
    // Feed real match ticks through the same mixer as the main game loop.
    for(const [bird,mask,ult,stage,tick,wait] of [
      ['eagle',ATTACK,false,null,1,650],['penguin',ATTACK,false,null,1,650],
      ['pigeon',SPECIAL,false,null,2,900],['phoenix',SPECIAL,true,null,1,1800],
      ['penguin',SPECIAL,true,null,1,1600],['eagle',0,false,'main-ashfall-cathedral',92,1100],
      ['eagle',0,false,'main-signal-spire',90,1000]
    ]){
      const g=new Match('local',33,[bird,'falcon'],stage??'main-battlefield');
      if(ult)g.birds[0].ult=100;
      if(stage)g.ticks=(stage==='main-signal-spire'?240:360)+tick-1-g.introFrames;
      do{
        g.step(g.ticks?0:mask);sfx.play(g.sounds);
        if(g.ticks<tick)await delay(17);
      }while(g.ticks<tick);
      await delay(wait);
    }
    recorder.stop();sfx.bus.disconnect(sink);
    const decoder=new OfflineAudioContext(1,1,24000);
    const mixed=await decoder.decodeAudioData(await (await audio).arrayBuffer());
    return Array.from(mixed.getChannelData(0));
  });
  assert.ok(pcm.length>24000*6&&pcm.some(x=>Math.abs(x)>.01),'No signal in recorded game effects');
  const sequence=await page.evaluate(()=>played);
  assert.deepEqual(sequence,['swing-heavy','whoosh','shatter','sizzle','whoosh',
    'rebirth-nova','bigwave','shatter','hit','boom','fighter-ready']);
  const wav=Buffer.alloc(44+pcm.length*2);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt16LE(2,32);
  wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(pcm.length*2,40);
  pcm.forEach((v,i)=>wav.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+i*2));
  await writeFile('settings-captures/effects.wav',wav);
  console.log('22 decoded WAVs, SFX mute and level verified, recorded '+(pcm.length/24000).toFixed(2)+'s of gameplay cues');
}
