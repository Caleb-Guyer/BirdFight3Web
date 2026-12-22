import {$,element} from './workshop.js';
import {navigate} from './menu-input.js';
import {trailers,clock,updateSounds} from './trailers.js';
import {updates} from './updates.js';

const focus=el=>el.focus({preventScroll:true});
const icon=(id,label,symbol)=>{
  const button=$(id);
  button.title=label;
  button.setAttribute('aria-label',label);
  button.querySelector('use').setAttribute('href','#'+symbol);
};

export function setupReleases(prefs,api){
  const news=$('updateNews'),player=$('trailer'),video=$('trailerVideo');
  const progress=$('trailerProgress'),chrome=$('trailerChrome'),settings=prefs.data;
  let firstRun,index,active,previousTime,animation,fade,attempt=0;

  function link(id,label){
    const item=trailers[id];
    const button=element('button','trailerLink');
    button.dataset.trailer=id;
    button.append(element('span','',label||item.title+' trailer'),element('small','',clock(item.duration)));
    button.onclick=()=>openMovie(id);
    return button;
  }
  function links(){
    const row=element('div','trailerLinks');
    row.append(link('sunscorch'),link('release'));
    return row;
  }
  $('newsMovies').append(links());

  function page(next){
    const item=updates[next];
    if(!item)return;
    index=next;
    news.dataset.update=item.key;
    news.style.setProperty('--accent',item.accent);
    $('newsArt').style.backgroundImage='url(assets/updates/'+item.key+'.png)';
    $('newsTitle').textContent=item.title;
    $('newsSubtitle').textContent=item.subtitle;
    $('newsSeason').textContent=item.season;
    $('newsSummary').textContent=item.summary;
    $('newsHighlights').replaceChildren(...item.highlights.map(line=>element('li','',line)));
    $('newsScroll').scrollTop=0;
    $('newsPrevious').disabled=index===updates.length-1;
    $('newsNext').disabled=index===0;
    $('newsCounter').textContent=(index+1)+' / '+updates.length;
    $('closeNews').textContent=firstRun?'Continue':'Back to settings';
    if(news.open){
      api.click();focus($('closeNews'));
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        $('newsScroll').animate([{opacity:.2,transform:'translateY(.5em)'},{opacity:1,transform:'none'}],{duration:210});
      }
    }
  }
  function show(first=false){
    firstRun=first;page(0);
    news.showModal();focus($('closeNews'));
  }
  function finish(){
    if(firstRun){
      // Desktop keeps the dismissed splash key in global settings.
      settings.lastSeenUpdateSplashKey=updates[index].key;
      if(!prefs.save())api.warn('Update history will only last in this tab.');
    }
    api.click();news.close();api.audio();
  }
  $('newsPrevious').onclick=()=>page(index+1);
  $('newsNext').onclick=()=>page(index-1);
  $('closeNews').onclick=finish;
  news.oncancel=e=>{e.preventDefault();finish();};
  function turn(direction){
    if(direction==='left')page(index+1);
    if(direction==='right')page(index-1);
    if(direction==='up'||direction==='down'){
      const panel=$('newsScroll');
      panel.scrollTop+=(direction==='up'?-1:1)*panel.clientHeight*.6;
    }
  }
  news.onpointerdown=()=>api.audio();
  news.onkeydown=e=>{
    if(!e.repeat)api.audio();
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code.startsWith('Arrow')){
      e.preventDefault();turn(e.code.slice(5).toLowerCase());
    }else if(['KeyA','KeyD','KeyW','KeyS'].includes(e.code)){
      e.preventDefault();turn(({KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'})[e.code]);
    }else if(['Space','Enter'].includes(e.code)&&e.target.tagName!=='BUTTON'){
      e.preventDefault();e.stopPropagation();if(!e.repeat)finish();
    }
  };

  // The media element owns the playback clock, including buffering and seeks.
  function paint(){
    const t=video.currentTime;
    progress.value=t;
    const label=clock(t)+' / '+clock(active.duration);
    if($('trailerTime').textContent!==label){
      $('trailerTime').textContent=label;progress.setAttribute('aria-valuetext',label);
    }
  }
  function sync(){
    if(!player.open||!active||video.paused||video.ended)return;
    const time=video.currentTime;
    if(active===trailers.sunscorch&&!video.seeking&&time>previousTime){
      // Avoid playing a burst of skipped sounds when resuming a suspended tab.
      if(time-previousTime<.5&&!video.muted){
        const sounds=updateSounds(previousTime,time);
        if(sounds.commands.length)api.effects.play(sounds);
      }
      previousTime=time;
    }
    paint();animation=requestAnimationFrame(sync);
  }
  function wake(){
    clearTimeout(fade);
    player.classList.remove('dim');
    if(!video.paused)fade=setTimeout(()=>{
      if(video.currentTime<active?.duration-6&&document.activeElement===video)player.classList.add('dim');
    },2400);
  }
  function hide(hidden){
    chrome.hidden=hidden;
    player.classList.toggle('clean',hidden);
    focus(video);wake();
  }
  function buttons(){
    const stopped=video.paused||video.ended,full=!!document.fullscreenElement;
    icon('playTrailer',stopped?'Play':'Pause',stopped?'go':'pause');
    icon('trailerMute',video.muted?'Enable trailer audio':'Mute trailer',video.muted?'muted':'volume');
    icon('trailerFull',full?'Exit full screen':'Enter full screen',full?'small':'full');
    $('trailerFull').hidden=!document.fullscreenEnabled;
  }
  function notice(message=''){
    $('trailerNotice').textContent=message;$('trailerNotice').hidden=!message;
  }
  function failure(){
    if(!player.open)return;
    hide(false);buttons();notice('Could not load this trailer. Press Replay to retry.');
  }
  function play(){
    const ticket=++attempt;
    notice();wake();
    video.play().catch(error=>{
      if(ticket!==attempt||!player.open||error.name==='AbortError')return;
      if(error.name==='NotAllowedError'){hide(false);notice('Press Play to start the trailer.');}
      else failure();
    });
  }
  function openMovie(id){
    active=trailers[id];previousTime=-1/60;
    player.dataset.film=id;
    $('trailerTitle').textContent=active.title;
    progress.max=active.duration;
    video.src='assets/trailers/'+id+'.mp4';
    video.setAttribute('aria-label',active.title+' trailer');
    video.muted=settings.muted;
    video.volume=active.volume*settings.music/100;
    player.showModal();api.audio();api.effects.stop();
    hide(false);buttons();paint();prompts();play();
  }
  function closeMovie(){
    ++attempt;cancelAnimationFrame(animation);clearTimeout(fade);
    video.pause();api.effects.stop();
    video.removeAttribute('src');video.load();
    player.close();active=null;api.audio();
  }
  function seek(target){
    if(!video.readyState)return;
    api.effects.stop();
    video.currentTime=Math.min(active.duration,Math.max(0,target));
    previousTime=video.currentTime;paint();wake();
  }
  function replay(){
    if(video.error)video.load();
    seek(0);previousTime=-1/60;play();
  }
  function pause(){
    if(video.ended)replay();
    else if(video.paused)play();
    else video.pause();
  }
  function prompts(){
    const kind=api.device();
    $('trailerKeys').textContent=kind==='pad'?'A  Replay   ·   Start  Pause   ·   B  Back':
      kind==='touch'?'Tap picture to toggle controls':'R  Replay   ·   P  Pause   ·   H  Hide UI   ·   Esc  Back';
  }
  video.onplaying=()=>{
    if(!player.open)return;
    notice();buttons();wake();cancelAnimationFrame(animation);sync();
  };
  video.onpause=()=>{
    if(!player.open)return;
    cancelAnimationFrame(animation);buttons();wake();paint();
    if(!video.ended)api.effects.stop();
  };
  video.onended=()=>{if(player.open){hide(false);buttons();paint();}};
  video.onseeked=()=>{
    if(!player.open)return;
    previousTime=video.currentTime||-1/60;
    if(video.currentTime>=active.duration-6)wake();
    paint();
  };
  video.onerror=failure;
  video.onclick=()=>hide(!chrome.hidden);
  player.onpointermove=()=>{if(!chrome.hidden)wake();};
  player.oncancel=e=>{e.preventDefault();closeMovie();};
  progress.oninput=()=>seek(progress.valueAsNumber);
  $('closeTrailer').onclick=closeMovie;
  $('replayTrailer').onclick=()=>{focus(video);replay();};
  $('playTrailer').onclick=()=>{focus(video);pause();};
  $('hideTrailer').onclick=()=>hide(true);
  $('trailerMute').onclick=()=>{
    video.muted=!video.muted;
    if(video.muted)api.effects.stop();
    buttons();focus(video);wake();
  };
  $('trailerFull').onclick=()=>{focus(video);api.fullscreen();};
  document.addEventListener('fullscreenchange',()=>{if(player.open)buttons();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&player.open)video.pause();});
  player.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==='Tab'){if(chrome.hidden)hide(false);wake();return;}
    if(['Enter','Space'].includes(e.code)&&e.target.tagName==='BUTTON')return;
    const action=({KeyR:replay,Space:replay,Enter:replay,KeyH:()=>hide(!chrome.hidden),
      KeyK:pause,KeyP:pause,ArrowRight:()=>seek(video.currentTime+5),ArrowLeft:()=>seek(video.currentTime-5),
      Home:()=>seek(0),End:()=>seek(active.duration),KeyM:()=>$('trailerMute').click()})[e.code];
    if(action){
      e.preventDefault();e.stopPropagation();
      if(!e.repeat||e.code.startsWith('Arrow'))action();
    }
  };
  function controller(action){
    if(player.open){
      if(action==='back')closeMovie();
      else if(action==='ok')replay();
      else if(action==='pause')pause();
      else if(action==='left'||action==='right')seek(video.currentTime+(action==='left'?-5:5));
      else if(action==='previous'||action==='next')hide(!chrome.hidden);
      return;
    }
    if(action==='back'||action==='pause')finish();
    else if(action==='ok'||action==='previous'||action==='next')navigate(news,action,$('closeNews'));
    else turn(action);
  }
  return {link,links,show,controller,prompts,
    startup(){if(settings.lastSeenUpdateSplashKey!==updates[0].key)show(true);},
    get active(){return player.open||news.open;}
  };
}
