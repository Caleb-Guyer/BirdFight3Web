import {Film} from './film.js';
import {fighterImages} from '../art/images.js';
import {look,byKey} from '../rewards.js';
import {profileFor} from '../specials/support.js';
import {element as el} from '../workshop.js';

function control(id,text,action,tip){
  const b=el('button','',text);
  b.id=id;b.onclick=action;b.title=tip||text;return b;
}
async function loadImage(file){
  const img=new Image();img.src='assets/'+file;
  await img.decode();return img;
}
const two=n=>String(n).padStart(2,'0');

// A modal keeps the input for one film isolated, even inside another dialog
// such as the Vault. Removing it releases the playback clock and actors.
export function showCinema(run,data,{music,effects,checkpoint,finish,exit,choices=[]}){
  const dialog=el('dialog'),canvas=el('canvas'),screen=el('div','filmScreen');
  dialog.id='cinema';dialog.setAttribute('aria-label','Cinematic player');
  canvas.width=1600;canvas.height=900;canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d',{alpha:false});
  const readout=el('div','filmTranscript'),speaker=el('strong'),text=el('p','dialogue');
  const history=el('div','filmHistory');
  history.setAttribute('aria-hidden','true');
  readout.setAttribute('aria-live','polite');readout.append(history,speaker,text);
  const bar=el('div','filmBar'),controls=el('div','filmButtons'),info=el('div','filmInfo');
  const title=el('span'),count=el('b'),meter=el('div','filmProgress'),progress=el('i');
  meter.append(progress);info.append(count,title);
  const selector=el('select');
  selector.setAttribute('aria-label','Scene fighter');
  for(const key of choices)selector.add(new Option(profileFor(key).name,key));
  selector.value=run.hero;selector.hidden=choices.length<2;
  selector.onchange=()=>{run.hero=selector.value;run.line=0;start();};
  let film,frame,last,closed=false,failed=false;
  function leave(callback){
    if(closed)return;
    closed=true;cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',visibility);
    dialog.close();dialog.remove();callback();
  }
  function syncSound(restart=false){
    music(film.paused||document.hidden?null:film.current.song,!film.credits,restart);
  }
  function pause(){
    film.paused=!film.paused;last=undefined;
    syncSound();labels();paint();
  }
  function toggleMode(){
    if(film.automaticOnly)return;
    film.manual=!film.manual;labels();
  }
  function next(step){
    last=undefined;film.next(step);
    if(!closed)paint();
  }
  function visibility(){last=undefined;syncSound();}
  const prev=control('prevLine','‹ Back',()=>next(-1),'Previous • Left arrow');
  const play=control('pauseScene','Pause',pause,'Pause or resume • P');
  const mode=control('textMode','Auto',toggleMode,'Switch automatic and manual reading • M');
  const forward=control('nextLine','Next ›',()=>next(1),'Next • Enter or right arrow');
  const skip=control('skipScene','Skip scene',()=>film.finish(),'Skip • Escape');
  const quit=control('leaveScene','Save & exit',()=>leave(exit));
  quit.hidden=!exit;
  controls.append(prev,play,mode,forward,skip,quit);
  screen.append(canvas,meter);bar.append(info,selector,controls);
  dialog.append(screen,readout,bar);
  function labels(){
    play.textContent=film.paused?'Resume':'Pause';
    mode.textContent=film.manual?'Manual':'Auto';
    mode.setAttribute('aria-pressed',String(film.manual));
    dialog.classList.toggle('filmPaused',film.paused);
    dialog.classList.toggle('filmManual',film.manual);
  }
  function showLine(f,restart=false){
    const line=f.current;
    if(checkpoint&&run.line!==f.index)checkpoint(f.index);
    prev.disabled=!f.index;
    if(prev.disabled&&document.activeElement===prev)forward.focus();
    forward.textContent=f.index===f.script.length-1?'Finish':'Next ›';
    title.textContent=f.title;
    count.textContent=two(f.index+1)+' / '+two(f.script.length);
    speaker.textContent=line.title;
    text.textContent=line.text;
    history.replaceChildren();
    if(!f.automaticOnly&&!f.book){
      for(const previous of f.script.slice(Math.max(f.index-3,0),f.index)){
        history.append(el('strong','',previous.title),el('p','',previous.text));
      }
    }
    readout.scrollTop=history.childElementCount?readout.scrollHeight:0;
    dialog.dataset.line=f.index;
    failed=false;labels();syncSound(restart);
  }
  function paint(){
    if(!failed){
      try{film.draw();}
      catch(error){
        // A graphics failure must leave the transcript and controls usable.
        failed=true;console.error(error);
      }
    }
    dialog.classList.toggle('filmFallback',failed);
    progress.style.transform='scaleX('+Math.min(1,film.elapsed/film.duration)+')';
    if(film.credits)count.textContent=two(Math.floor(film.time))+' / 76s';
  }
  function animate(now){
    if(!film.paused&&!document.hidden){
      // Do not skip lines after the tab has been asleep.
      film.tick(last===undefined?0:Math.min(.25,(now-last)/1000));
      if(closed)return;
      paint();
    }
    last=now;frame=requestAnimationFrame(animate);
  }
  function start(){
    // The desktop ending gallery uses the base narrator. A live route
    // keeps the fighter's costume.
    const skin=run.replay&&run.part==='ending'?null:
      run.mode==='story'&&!run.replay?byKey.get(run.skin):look(data,run.hero);
    film=new Film(run,ctx,{skin:skin?.key,effects,finish:()=>leave(finish)});
    film.onLine=showLine;
    const outfits=film.credits?[{key:'PREMIUM_PIGEON'},{key:'STOCK_PHOTO_TURKEY'},{key:'STOCK_PHOTO_EAGLE'}]:[skin];
    const current=film;
    fighterImages(outfits,loadImage).then(images=>{
      if(closed||film!==current)return;
      current.cast.images=images;paint();
    }).catch(error=>console.warn('Using vector costumes',error));
    dialog.dataset.part=run.part;
    dialog.classList.toggle('filmBook',film.book);
    mode.hidden=film.automaticOnly;
    prev.hidden=forward.hidden=film.credits;
    skip.textContent=run.replay?'Return':film.credits?'Skip credits':film.ending?'Skip ending':'Skip scene';
    // Books and credits share a theme, but the credits play it from
    // the beginning once. Line changes and pause keep their position.
    last=undefined;showLine(film,true);paint();
  }
  dialog.addEventListener('keydown',e=>{
    if(e.code==='F11')return;
    e.stopPropagation();
    if(e.ctrlKey||e.altKey||e.metaKey||e.target===selector)return;
    const action={ArrowLeft:()=>next(-1),ArrowRight:()=>next(1),KeyP:pause,KeyM:toggleMode,
      Escape:()=>film.finish(),Space:()=>next(1),Enter:()=>next(1)}[e.code];
    if(!action)return;
    if((e.code==='Space'||e.code==='Enter')&&e.target.matches('button:focus-visible')&&e.target!==forward)return;
    e.preventDefault();
    if(!e.repeat)action();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();film.finish();});
  canvas.onclick=()=>{if(!film.credits)next(1);};
  start();
  document.getElementById('game').append(dialog);dialog.showModal();
  (film.credits?skip:forward).focus({preventScroll:true});
  document.addEventListener('visibilitychange',visibility);
  frame=requestAnimationFrame(animate);
}
