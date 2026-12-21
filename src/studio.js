import {Playback} from './replay.js';
import {Renderer} from './graphics.js';
import {HZ,clamp} from './match.js';
import {timeLabel} from './battles.js';
import {exportClip} from './clip.js';
import {$,element,note} from './workshop.js';

const speeds=[.25,.5,1,2];
const stamp=frame=>timeLabel(Math.floor(frame/HZ))+'.'+String(frame%HZ).padStart(2,'0');
const shortcuts={Space:'playReplay',Enter:'playReplay',Period:'stepReplay',Home:'rewind',
  ArrowLeft:'skipBack',ArrowRight:'skipAhead',KeyJ:'previousKO',KeyK:'nextKO',
  KeyI:'markIn',KeyO:'markOut',KeyE:'exportClip'};

export function setupStudio(hooks){
  const dialog=$('studio'),timeline=$('timeline');
  let replay,renderer,playing,rate,handle,then,accumulator,clipIn,clipOut,job;
  function update(){
    timeline.value=replay.frame;
    $('position').textContent=stamp(replay.frame)+' / '+stamp(replay.length);
    $('playReplay').textContent=playing?'Pause':replay.frame===replay.length?'Replay':'Play';
    $('speed').textContent=speeds[rate]+'×';
  }
  function resize(){
    if(!dialog.open)return;
    renderer.resize();renderer.draw(replay.game,0,0);
  }
  function pause(finished=false){
    if(!finished)hooks.effects.stop();
    cancelAnimationFrame(handle);playing=false;update();
  }
  function failed(error){
    pause();dialog.close();hooks.error(error.message);
  }
  function tick(now){
    if(!playing)return;
    accumulator+=clamp((now-then)*HZ/1000,0,6)*speeds[rate];then=now;
    let steps=0;
    try{
      while(accumulator>=1&&replay.advance()){
        accumulator--;steps++;
        for(const e of replay.game.events)renderer.effect(e);
        hooks.effects.play(replay.game.sounds);
      }
    }catch(error){failed(error);return;}
    if(steps){renderer.present(now,replay.game,steps,0,replay.frame===replay.length);update();}
    if(replay.frame>=replay.length){pause(true);return;}
    handle=requestAnimationFrame(tick);
  }
  function seek(frame){
    hooks.effects.stop();
    try{replay.seek(frame);}catch(error){failed(error);return;}
    renderer.reset();renderer.age=replay.frame;
    for(const e of replay.game.events)renderer.effect(e);
    renderer.draw(replay.game,0,0);
    accumulator=0;then=performance.now();
    if(replay.frame===replay.length)pause();else update();
  }
  function toggle(){
    if(playing){pause();return;}
    if(replay.frame>=replay.length)seek(0);
    playing=true;then=performance.now();accumulator=0;
    update();handle=requestAnimationFrame(tick);
  }
  function showClip(show){
    $('clipBar').hidden=!show;$('clipTools').setAttribute('aria-expanded',String(show));
    $('markIn').textContent='In '+stamp(clipIn);
    $('markOut').textContent='Out '+stamp(clipOut);
    if(!job)note('clipNote','Silent 720p · 30 fps · 60s max');
    resize();
  }
  function exit(){
    if(job){job.abort();return;}
    dialog.close();
  }
  async function save(){
    if(job){job.abort();return;}
    pause();showClip(true);
    job=new AbortController();
    $('exportClip').textContent='Cancel';$('exitStudio').textContent='Cancel';
    try{
      const file=await exportClip(replay.tape,renderer.images,clipIn,clipOut,job.signal,
        n=>note('clipNote','Encoding '+n+'%'));
      const a=element('a');
      a.download='BirdFight3-'+clipIn+'-'+clipOut+'.avi';a.href=URL.createObjectURL(file);
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      note('clipNote','Clip ready · '+(file.size/1048576).toFixed(1)+' MB');
    }catch(error){note('clipNote',job.signal.aborted?'Export canceled':error.message);}
    finally{
      job=null;$('exportClip').textContent='Save AVI';$('exitStudio').textContent='Exit';
    }
  }
  const handlers={
    playReplay:toggle,rewind:()=>seek(0),stepReplay:()=>{pause();seek(replay.frame+1);},
    skipBack:()=>seek(replay.frame-5*HZ),skipAhead:()=>seek(replay.frame+5*HZ),
    previousKO:()=>seek(replay.marker(-1)),nextKO:()=>seek(replay.marker(1)),
    speed:()=>{rate=(rate+1)%speeds.length;update();},
    clipTools:()=>showClip($('clipBar').hidden),
    markIn:()=>{
      clipIn=Math.min(replay.frame,replay.length-1);
      clipOut=clamp(clipOut<=clipIn?clipIn+15*HZ:clipOut,clipIn+1,Math.min(replay.length,clipIn+60*HZ));
      showClip(true);
    },
    markOut:()=>{
      clipOut=Math.max(1,replay.frame);clipIn=clamp(clipIn,Math.max(0,clipOut-60*HZ),clipOut-1);
      showClip(true);
    },
    exportClip:save,exitStudio:exit
  };
  for(const [id,fn] of Object.entries(handlers))$(id).onclick=()=>{
    if(!job||id==='exportClip'||id==='exitStudio')fn();
  };
  timeline.oninput=()=>{
    if(job){update();return;}
    // Pausing refreshes all controls, including the slider itself.
    const target=timeline.valueAsNumber;
    pause();seek(target);
  };
  dialog.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const id=shortcuts[e.code],change=['Equal','NumpadAdd'].includes(e.code)?1:['Minus','NumpadSubtract'].includes(e.code)?-1:0;
    if(!id&&!change)return;
    e.preventDefault();
    if(job||e.repeat&&e.code!=='Period')return;
    if(change){rate=clamp(rate+change,0,speeds.length-1);update();}
    else handlers[id]();
  };
  dialog.oncancel=e=>{e.preventDefault();exit();};
  dialog.onclose=()=>{job?.abort();pause();replay=renderer=null;};
  window.addEventListener('resize',resize);
  window.addEventListener('blur',()=>{if(dialog.open)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause();});
  return async function open(tape,stillHere){
    const next=new Playback(tape);
    const images=await hooks.load(next.game);
    if(!stillHere()||dialog.open)return;
    replay=next;playing=false;rate=2;
    clipIn=0;clipOut=Math.min(15*HZ,replay.length);
    images.names=replay.game.names;
    renderer=new Renderer($('screen'),images);
    $('replayName').textContent=replay.game.names.join(' vs. ')+'  ·  '+replay.game.arena.data.name;
    timeline.max=replay.length;
    $('marks').replaceChildren(...tape.markers.map(frame=>{
      const mark=element('i');mark.style.left=100*frame/replay.length+'%';return mark;
    }));
    dialog.showModal();showClip(false);toggle();
  };
}
