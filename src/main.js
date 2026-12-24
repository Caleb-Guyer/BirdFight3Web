import {setupReleases} from './releases.js';
import {MatchStats,diagnostics} from './diagnostics.js';
import {advanceIntro,introLabel} from './intro.js';
import {continuePrice} from './classic.js';
import {setupFront} from './front.js';
import {setupClaws} from './claws-ui.js';
import {showVictory} from './cinema/victory.js';
import {setupLibrary} from './library.js';
import {EffectPlayer} from './audio/player.js';
import {fighterImages} from './art/images.js';
import { setupTraining } from './training-ui.js';
import { setupHistory } from './history-ui.js';
import { ProfileStore } from './profiles.js';
import { setupProfiles } from './profiles-ui.js';
import { VersusMatch } from './versus-match.js';
import { setupBattles } from './battle-ui.js';
import { setupOnline } from './online-ui.js';
import { fighterSlot, rulesFor, checkpointed, standings, seriesScore, prepareRun } from './battles.js';
import { HZ,LEFT,RIGHT,UP,DOWN,ATTACK,SPECIAL,GRAB } from './match.js';
import { Preferences, keyMaps, physicalKey, promptNames, movePrompts } from './settings.js';
import { Controllers } from './controllers.js';
import { setupOptions } from './options.js';
import { activeDialog, menuInput } from './menu-input.js';
import { Renderer, splash, display } from './graphics.js';
import { selection, quickLook, setupPicker, updateMenu, playable } from './selection.js';
import { SoloMatch, modeNames } from './solo-match.js';
import { setupSolo } from './solo-ui.js';
import { birds } from './catalog.js';
import { Journal } from './progress.js';
import { setupVault } from './vault.js';
import { byKey,look,imageFor } from './rewards.js';
import {missionSkin} from './story/wardrobe.js';

const $ = id=>document.getElementById(id);
let disk;
try{disk=window.localStorage;}catch{}
const storage=new ProfileStore(disk);
const book=new Journal(storage);
selection.profile=book.data;
const levels={easy:3,normal:5,hard:7,local:0};
const modes=Object.keys(levels);
let cpuLevel=rulesFor(book.data.versus).cpu,advanced=false,touchPlayer=0;
const prefs=new Preferences(storage),settings=prefs.data;
const pads=new Controllers(settings,navigator.getGamepads?.bind(navigator));
let bindings=keyMaps(settings),inputKind=matchMedia('(pointer:coarse), (hover:none)').matches?'touch':'keys';
const humans=()=>!game?[true,true,true,true]:
  game.solo||game.online||game.training?[true,false,false,false]:
    [0,1,2,3].map(i=>game.slots[i]?.cpu===0);
let mode='normal', state='home', game, renderer, countdown=0, then=0, accumulator=0;
let held=new Set(), touches=new Map(), taps=[0,0,0,0], messageTimer;
const root=$('game'),guide=$('guide');
const music=new Audio();
music.loop=true;
let victory,resultSong=null,front,returnToFront=false;
let sceneSong=null,previewTimer,librarySong,sceneLoop=true,libraryLoop=true;
const sample=new Audio();
const effects=new EffectPlayer();
for(const event of ['pointerdown','keydown','touchend','click']){
  window.addEventListener(event,()=>effects.unlock(),{capture:true,passive:true});
}
function sound(kind){
  switch(kind){
    case 'ready':effects.cue('playFightSetupReadySfx');break;
    case 'click':effects.cue('playButtonClick');break;
    case 'win':effects.cue('playAchievementSfx');break;
    case 'hit':effects.cue('playHitSound',27);break;
    case 'start':effects.cue('playMatchIntroGoSfx');break;
  }
}
function audioState(restart=false) {
  const result=state==='over'&&resultSong;
  music.loop=librarySong!==undefined?libraryLoop:state==='solo'?sceneLoop:!result;
  const song=librarySong!==undefined?librarySong:result?resultSong:state==='play'||state==='over'?(game.solo?game.plan.song||game.arena.data.song:game.arena.data.song):
    state==='solo'?sceneSong:front?.visible?'music-menu.mp3':null;
  const {muted}=settings;
  music.volume=sample.volume=.27*settings.music/100;
  if(song&&!muted&&settings.music&&sample.paused&&!$('trailer').open) {
    const track='assets/audio/'+song;
    if(music.getAttribute('src')!==track)music.src=track;
    if(restart)music.currentTime=0;
    music.play().catch(()=>{});
  } else music.pause();
  if(muted||!settings.music)sample.pause();
  effects.setVolume(muted?0:settings.sfx/100);
  icon('.sound',muted?'muted':'volume',muted?'Enable audio':'Mute audio');
}
function icon(selector,name,title) {
  for(const btn of document.querySelectorAll(selector)){
    btn.querySelector('use').setAttribute('href','#'+name);
    btn.title=title;btn.setAttribute('aria-label',title);
  }
}
function message(text){
  $('message').textContent=text;$('message').hidden=false;
  clearTimeout(messageTimer);
  messageTimer=setTimeout(()=>$('message').hidden=true,3800);
}
function clearInput() {
  pads.clear();held.clear();touches.clear();taps=[0,0,0,0];
  document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
}
function setCPU(n){
  cpuLevel=n;
  mode=n===0?'local':n<4?'easy':n>6?'hard':'normal';
  $('level').value=String(n);
  $('rival').textContent=n?'CPU':'P2';
}
function select(offset) {
  setCPU(levels[modes[(modes.indexOf(mode)+offset+modes.length)%modes.length]]);
  if(!document.activeElement?.matches(':focus-visible')) document.activeElement?.blur();
  sound('click');
}
function read(player) {
  let value=taps[player]|pads.seats[player].mask;taps[player]=0;
  for(const code of held)value|=bindings[player][physicalKey(code)]||0;
  if(player===touchPlayer)for(const b of touches.values())value|=+b.dataset.key;
  return value;
}
function frame(now) {
  if(state!=='play')return;
  const stats=$('diagnostics').hidden?null:diagnostics.get(game);
  const startUpdate=stats&&performance.now();
  const elapsed=Math.max(0,Math.min(6,(now-then)*HZ/1000));
  then=now;
  const speed=game.slow?.35:1;
  const delta=game.frozen?game.steps:elapsed*speed;
  if(game.frozen){accumulator=game.steps;game.steps=0;}
  else accumulator+=delta;
  while(accumulator>=1) {
    accumulator-=1;
    if(countdown>0) {
      const phase=introLabel(game,countdown);
      countdown=advanceIntro(game,countdown);
      if(introLabel(game,countdown)!==phase)effects.cue('playMatchIntroCountSfx');
      if(countdown===0)taps=[0,0,0,0];
      continue;
    }
    const frozen=game.freeze>0;
    const checkpoint=game.checkpoint;
    let masks;
    if(game.online){
      masks=online.next(()=>read(0));
      if(!masks){accumulator=Math.min(accumulator+1,4);break;}
    }else masks=bindings.map((_,i)=>frozen?0:read(i));
    if(game.introFrames&&!game.ticks&&!frozen)sound('start');
    game.step(...masks);
    historyUI.frame(game,masks);
    if(game.solo&&game.checkpoint!==checkpoint)solo.checkpoint(game);
    if(!game.online&&!frozen&&(game.ticks%90===0||game.training&&game.retry)&&game.winner===null)book.flush(game);
    for(const event of game.events)renderer.effect(event);
    effects.play(game.sounds);
    if(game.phaseBeat){
      const match=game;
      match.phaseBeat=null;
      state='solo';clearInput();effects.stop();
      $('tools').hidden=$('touch').hidden=true;
      solo.interlude(match,()=>{
        if(game!==match)return;
        sceneSong=null;
        if(match.finalCore&&match.phase===4)renderer.reset();
        $('battle').setAttribute('aria-label',match.plan.title+' — '+match.goal);
        play();
      });
      return;
    }
    if(game.online){
      const current=game;
      online.afterStep(game);
      if(game!==current||state!=='play')return;
    }
    if(game.winner!==null)break;
  }
  const startDraw=stats&&performance.now();
  const drew=renderer.present(now,game,delta,countdown,game.winner!==null||game.frozen&&delta>0);
  if(stats)stats.frame($('diagnostics'),game,renderer,now,drew,startDraw-startUpdate,performance.now()-startDraw);
  if(game.training)training.update(game);
  if(game.winner!==null) {if(!game.online)panel('over');return;}
  frameHandle=requestAnimationFrame(frame);
}
function start() {
  if(state!=='home'||front.visible||!renderer||$('vaultHub').open||$('profiles').open||$('settings').open||$('practice').open||$('records').open||$('net').open||$('pick').open||$('battleLab').open||!playable(selection.pair,selection.stage))return;
  if(guide.open)guide.close();
  const rules=rulesFor(book.data.versus);
  if(rules.wins>1&&book.data.versus.runs.battle){lab.open('battle');return;}
  const slots=selection.pair.map((b,i)=>fighterSlot(b.key,i?cpuLevel:0,i,quickLook(b,i)?.key));
  advanced=false;
  startBattle({mode:'battle',teams:false,stage:selection.stage.key,stageCategory:selection.stage.pool,slots,rules});
}
async function startBattle(config){
  const button=state==='home'?$('fight'):$('resume');
  if(button.disabled)return;
  const ticket=++generation,origin=state;
  button.disabled=true;
  try{
    const run=prepareRun(config,book.data.vault);
    const next=new VersusMatch(run);
    if(run.randomSlots.some(Boolean)){
      const images=await matchImages(next);
      if(ticket!==generation||state!==origin||activeDialog()||front.visible)return;
      renderer=new Renderer($('arena'),images);
    }
    book.registerBattle(run);
    game=next;
    beginMatch();
  }catch(error){
    message(error.message||'Could not prepare the match. Try again.');
  }finally{
    if(ticket===generation)button.disabled=false;
  }
}
function clearVictory(){
  victory?.stop();victory=null;resultSong=null;
}
const escapeRetry=UP|ATTACK|SPECIAL|GRAB;
function updateBindings(){
  bindings=keyMaps(settings,humans());
  if(!game?.escape)return;
  for(const [code,action] of Object.entries({ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowUp:UP,ArrowDown:DOWN})){
    bindings[0][code]??=action;
  }
  renderer.escapeButtons=promptNames(settings,0,inputKind);
}
function retryEscape(){
  game=new SoloMatch(game.run,game.seed);
  beginMatch();
}
function beginMatch(){
  new MatchStats(game);
  $('diagnostics').hidden=true;
  if(front.visible){returnToFront=true;front.hide();}
  clearVictory();
  if($('studio').open)$('studio').close();
  historyUI.start(game);
  $('telemetry').hidden=$('mission').hidden=$('trainingOptions').hidden=true;
  updateBindings();
  for(const button of $('tools').querySelectorAll('[data-key]'))button.hidden=!!game.escape;
  if(settings.fullscreen&&!document.fullscreenElement&&navigator.userActivation?.isActive)fullscreen(true);
  $('pauseButton').setAttribute('aria-label',game.online?'Leave online fight':'Pause match');
  $('pauseButton').querySelector('use').setAttribute('href',game.online?'#x':'#pause');
  touchPlayer=game.slots?.findIndex(s=>!s.cpu)??0;
  if(!game.solo){
    renderer.images.names=game.names;
    $('battle').setAttribute('aria-label',game.names.join(' versus ')+' on '+game.arena.data.name);
    lab.refresh();
  }
  document.activeElement?.blur();clearInput();
  $('battle').hidden=false; $('home').hidden=true; $('overlay').hidden=true;
  $('tools').hidden=false; $('touch').hidden=touchPlayer<0;
  renderer.resize();renderer.reset();
  countdown=game.introFrames;
  game.arena.stage.simTick=0;
  if(music.hasAttribute('src'))music.currentTime=0;
  game.startCoins=book.data.coins;
  effects.stop();
  if(countdown)effects.cue('playMatchIntroCountSfx');
  play();
}
function play() {
  state='play';clearInput();
  if(game.training)training.update(game);
  $('overlay').hidden=true; $('tools').hidden=false; $('touch').hidden=touchPlayer<0;
  audioState();then=performance.now();accumulator=0;
  cancelAnimationFrame(frameHandle);
  frameHandle=requestAnimationFrame(frame);
}
function panel(next) {
  $('diagnostics').hidden=true;
  cancelAnimationFrame(frameHandle);
  if(next==='pause')effects.stop();
  state=next;clearInput();audioState();
  $('overlay').hidden=false; $('tools').hidden=true; $('touch').hidden=true;
  const over=next==='over';
  $('pauseMoves').hidden=over||!!game.escape;
  $('pauseControls').hidden=over;
  $('telemetry').hidden=$('mission').hidden=true;
  if(over&&game.flockRun){
    solo.resolve(game);
    const finish=()=>{leaveMatch();solo.present();};
    if(renderer.quiet)finish();
    else victory=showVictory(game,renderer,book,0,finish);
    return;
  }
  $('overlay').classList.toggle('trainingMenu',!!game.training);
  $('resume').disabled=false;
  if(game.training){
    $('message').hidden=true;
    book.flush(game);
    $('earnings').hidden=true;$('watch').hidden=true;$('retry').hidden=false;
    $('resume').textContent='Resume';
    training.pause(game);$('resume').focus({preventScroll:true});return;
  }
  if(game.online){
    // Only verified, completed rounds count. The network series is ephemeral.
    if(over&&book.collect(game,true))book.save();
  }else if(!over)book.flush(game);
  else if(!game.solo){
    book.versus(game);
    if(game.seriesContinues){
      // The same lineup continues with a fresh arena, countdown and stats.
      // Save this round's tape before starting the next recording.
      historyUI.finish(game,0);
      const result='ROUND '+(game.boutIndex+1)+' WINNER: '+game.winnerName.toUpperCase();
      game=new VersusMatch(game.run);
      game.addToKillFeed(result);
      beginMatch();
      return;
    }
  }
  $('resume').textContent=over?'Rematch':'Resume';
  $('menu').textContent='Main menu';
  if(game.solo){
    const result=over?solo.resolve(game):null;
    $('result').textContent=result?.subtitle||'Paused';
    $('outcome').textContent=game.plan.title;
    $('stats').textContent=result?.info||game.goal;
    $('resume').textContent=result?.next||'Resume';
    $('menu').textContent=['cup','trial'].includes(solo.mode)?'Challenges':modeNames[solo.mode];
    $('retry').textContent=game.trial?'Forfeit rite':game.rush?'Forfeit boss':game.classic||game.daily?'Forfeit round':'Restart from checkpoint';
    if(game.escape){
      $('retry').textContent='Restart escape';
      $('menu').textContent='Return to Story';
    }
    if(game.classic||game.rush||game.trial||game.daily)delete $('retry').dataset.confirm;
    if(game.trial&&!over){
      $('stats').textContent=game.mutator+'  •  Lives '+(3-game.run.deaths)+'/3';
      $('menu').textContent=book.status==='saved'?'Save & exit trial':'Back to Challenges';
    }
    if(game.daily&&!over){
      $('outcome').textContent='Daily Challenge • Round '+(game.run.index+1)+' / 5';
      $('stats').textContent=game.plan.title+'  •  '+game.run.index+'/5 cleared  •  Lives '+(3-game.run.deaths)+'/3';
      $('menu').textContent=book.status==='saved'?'Save & exit daily':'Return to daily';
    }
    if(game.flockRun){
      $('outcome').textContent='Flock Run • '+(game.run.index+1)+' / 8 • '+game.plan.title;
      $('stats').textContent=Math.ceil(game.remaining)+' HP • '+game.run.score+' points • '+Math.ceil(game.time/60)+'s left';
      $('menu').textContent=book.status==='saved'?'Save & exit run':'Exit to run map';
      $('retry').textContent='End run';
    }
  }else{
    const event=checkpointed(game.run);
    const board=event&&standings(game.run);
    const done=board&&board.champion!==null;
    const stageResult=game.rules.wins>1?seriesScore(game.run,board):event?game.caption:'Match over';
    $('result').textContent=over?game.winnerName+' wins!':'Paused';
    $('outcome').textContent=over?stageResult:game.arena.data.name;
    const scores=game.birds.map((b,i)=>{
      const value=b.stocks+(b.stocks===1?' stock':' stocks');
      return game.names[i]+' '+value+(b.hp&&b.stocks?' / '+Math.max(0,b.hp-b.percent)+' HP':'');
    });
    $('stats').textContent=scores.join('  •  ')+(game.mutator?'  •  '+game.mutator:'');
    if(event&&over)$('resume').textContent=done?'Results':'Next bout';
    if(event&&!done)$('menu').textContent='Suspend & exit';
    else if(advanced&&!event)$('menu').textContent='Match setup';
    $('retry').textContent='Restart fight';
    lab.refresh();
  }
  const delta=book.data.coins-game.startCoins;
  if(over)historyUI.finish(game,delta);
  $('earnings').hidden=!over||(!delta&&book.status==='saved');
  $('earnings').textContent=(delta?'+'+delta.toLocaleString()+' Bird Coins':'')+
    (book.status==='saved'?'':'  •  Progress is only saved in this tab');
  $('retry').hidden=over||game.solo&&solo.mode==='cup';
  if(over&&game.escape){
    if(game.winner===0){leaveMatch();solo.present();return;}
    $('resume').focus({preventScroll:true});
  }else if(over){
    victory=showVictory(game,renderer,book,delta,song=>{
      resultSong=song;audioState(true);
    });
  }else $('resume').focus({preventScroll:true});
}
function back(board=false){
  if(returnToFront){
    returnToFront=false;
    $('front').hidden=false;
  }
  clearVictory();
  effects.stop();
  if($('studio').open)$('studio').close();
  if(game.training){
    book.flush(game);
    state='home';game=null;advanced=false;clearInput();audioState();
    $('battle').hidden=true;$('overlay').hidden=true;$('home').hidden=front.visible;
    updateMenu();splash($('burst'));load();training.leave();return;
  }
  if(game.solo){
    leaveMatch();
    if(['cup','trial'].includes(solo.mode))solo.hub();
    else solo.change(solo.mode);
    return;
  }
  const {run}=game;
  const setup=advanced&&!game.online&&!checkpointed(run);
  state='home';game=null;clearInput();audioState();
  $('battle').hidden=true;$('overlay').hidden=true;$('home').hidden=front.visible;
  updateMenu();splash($('burst'));sound('click');
  if(advanced)load();
  advanced=false;
  if(board)lab.board(run);
  else if(setup)lab.setup();
}
function togglePause() {
  if(game?.online){clearInput();online.ask();return;}
  if(state==='play')panel('pause');
  else if(state==='pause')play();
}
function resize() {
  if(state==='home')splash($('burst'));
  else if(state!=='solo' && renderer && game) {renderer.resize();if(victory)victory.resize();else renderer.draw(game,0,countdown);}
}
let frameHandle=0;
$('prev').onclick=()=>select(-1);
$('nextMode').onclick=()=>select(1);
$('level').onchange=e=>{
  setCPU(Number(e.target.value));
  e.target.blur();sound('click');
};
$('fight').onclick=start;
$('pauseButton').onclick=togglePause;
$('resume').onclick=()=>{
  if(game.online){online.advance();return;}
  if(state!=='over'){play();return;}
  if(game.escape){retryEscape();return;}
  if(game.solo){leaveMatch();solo.present();return;}
  if(checkpointed(game.run)){back(true);return;}
  const {run}=game;
  const slots=run.slots.map((s,i)=>run.randomSlots?.[i]?{...s,key:'',skin:''}:s);
  startBattle({...run,slots});
};
$('retry').onclick=()=>{
  if(game.escape){retryEscape();return;}
  if(game.classic||game.rush||game.trial||game.daily){
    if(!$('retry').dataset.confirm){
      $('stats').textContent=game.trial||game.daily?(game.run.deaths===2?
        'Forfeiting costs your last life and ends the '+(game.daily?'Daily Challenge.':'Ashfall Trial.'):
        'Forfeiting costs one life. Retry '+game.plan.title+' with '+(2-game.run.deaths)+'/3 lives.'):
        game.rush?(game.run.deaths===2?'Forfeiting spends your last repair stock and ends this run.':
        'Forfeiting spends a repair stock and breaks a perfect run.'):
        'Forfeiting counts as a loss. A retry costs '+continuePrice+' Bird Coins and 5,000 points.';
      $('retry').dataset.confirm='true';$('retry').textContent='Confirm forfeit';
      $('resume').focus({preventScroll:true});return;
    }
    if(solo.forfeit(game)){leaveMatch();solo.present(true);}
    return;
  }
  if(game.flockRun){solo.confirmFlock(false);return;}
  if(game.training){training.restart();return;}
  if(game.online){online.lobby();return;}
  if(game.solo){leaveMatch();solo.present();}
  else{game=new VersusMatch(game.run);beginMatch();}
};
$('menu').onclick=()=>game.online?online.ask():game.flockRun?solo.confirmFlock(true):back();
$('closeGuide').onclick=()=>guide.close();
guide.addEventListener('click',event=>{
  if(event.target!==guide)return;
  const r=guide.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)guide.close();
});
document.querySelectorAll('.controls').forEach(btn=>btn.onclick=()=>{
  // Native dialogs restore focus to the active element on close.
  if(state==='home') $('fight').focus({preventScroll:true});
  options.refreshGuide();sound('click'); guide.showModal(); guide.scrollTop=0;
});
document.querySelectorAll('.sound').forEach(btn=>btn.onclick=()=>{
  settings.muted=!settings.muted;prefs.save();
  audioState();sound('click');btn.blur();
});
function preview(key){
  if(settings.muted)return;
  if(key==='sfx'){sound('hit');return;}
  if(!settings.music)return;
  music.pause();
  sample.src='assets/audio/'+selection.stage.song;
  sample.play().catch(()=>{});
  clearTimeout(previewTimer);
  previewTimer=setTimeout(stopPreview,5000);
}
function stopPreview(){
  clearTimeout(previewTimer);sample.pause();audioState();
}
async function fullscreen(enable=!document.fullscreenElement){
  if(!document.fullscreenEnabled)return;
  settings.fullscreen=enable;prefs.save();
  try{
    if(enable)await $('game').requestFullscreen();
    else if(document.fullscreenElement)await document.exitFullscreen();
  }catch{
    message('Use the full screen button to enter full screen in this browser.');
  }
  options.refresh();
}
document.querySelectorAll('.zoom').forEach(btn=>{
  if(!document.fullscreenEnabled)btn.hidden=true;
  btn.onclick=()=>{btn.blur();fullscreen();};
});
document.addEventListener('fullscreenchange',()=>{
  const full=!!document.fullscreenElement;
  settings.fullscreen=full;prefs.save();options.refresh();
  icon('.zoom',full?'small':'full',full?'Exit full screen':'Full screen');resize();
});

window.addEventListener('keydown',event=>{
  if(!root.isConnected||releases.active||$('clawSelect').open||$('cinema')?.open||$('vaultHub').open||$('profiles').open||$('flockPrompt').open||$('dailyPreview').open)return;
  if($('settings').open||$('practice').open||$('records').open||$('studio').open||$('net').open||$('confirmExit').open||$('battleLab').open||guide.open||$('pick').open||$('vault').open||$('unlockInfo').open||event.altKey||event.metaKey||event.ctrlKey)return;
  const code=event.code;
  if(code==='F3'&&state==='play'){
    event.preventDefault();
    if(!event.repeat){
      const panel=$('diagnostics'),stats=diagnostics.get(game);
      if(panel.hidden){
        stats.next=0;stats.last=0;stats.frames=0;
        panel.textContent=stats.lines(game,renderer.fx.length);
      }
      panel.hidden=!panel.hidden;
    }
    return;
  }
  if(code==='F11'&&document.fullscreenEnabled){
    event.preventDefault();if(!event.repeat)fullscreen();return;
  }
  if(front.visible){front.key(event);return;}
  if(game?.escape&&state==='over'&&(bindings[0][physicalKey(code)]&escapeRetry)){
    event.preventDefault();
    if(!event.repeat)retryEscape();
    return;
  }
  if(state==='over'&&['Enter','Space'].includes(code)&&(event.repeat||victory?.advance())){
    event.preventDefault();return;
  }
  if(state==='solo'){solo.keys(event);return;}
  if(state==='home'){
    if(event.repeat||event.target===$('level'))return;
    if(code==='Escape'){event.preventDefault();front.show();return;}
    if(code==='ArrowLeft'||code==='ArrowRight'){
      event.preventDefault();select(code==='ArrowRight'?1:-1);
    }else if((code==='Space'||code==='Enter')&&document.activeElement?.tagName!=='BUTTON'){
      event.preventDefault();start();
    }
    return;
  }
  if(game?.training&&training.key(event))return;
  if(code==='Escape'||code==='KeyP'&&!bindings.some((row,i)=>humans()[i]&&row.KeyP)){
    event.preventDefault();
    if(!event.repeat) {
      if(state==='over'&&!game.online||game?.escape&&code==='Escape')back();
      else togglePause();
    }
    return;
  }
  if(state!=='play')return;
  const key=physicalKey(code);
  if(bindings.some(b=>b[key])){
    event.preventDefault();
    if(!event.repeat) {
      held.add(code);
      bindings.forEach((b,i)=>taps[i]|=b[key]||0);
    }
  }
});
window.addEventListener('keyup',event=>held.delete(event.code));
for(const btn of document.querySelectorAll('[data-key]')){
  btn.addEventListener('pointerdown',event=>{
    if(state!=='play')return;
    event.preventDefault();btn.setPointerCapture(event.pointerId);
    touches.set(event.pointerId,btn);taps[touchPlayer]|=+btn.dataset.key;btn.classList.add('held');
  });
  const drop=event=>{
    touches.delete(event.pointerId);
    if(!Array.from(touches.values()).includes(btn))btn.classList.remove('held');
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,drop);
}
function blurred(){
  clearInput();
  if(state==='play'&&!game.online)panel('pause');
}
window.addEventListener('blur',blurred);
window.addEventListener('pagehide',()=>{if(game&&!game.online&&state==='play')book.flush(game);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurred();});
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
// Only the active lineup and stage need full-resolution art. An older download
// can finish after a second selection without replacing the new match.
let generation=0;
async function load(){
  const ticket=++generation;
  const {pair,stage}=selection;
  const outfits=pair.map(quickLook);
  const fight=$('fight'),title=fight.querySelector('span');
  fight.disabled=true;title.textContent='Loading…';renderer=null;
  try{
    const images=await versusImages(pair.map(b=>b.key||'pigeon'),outfits);
    if(ticket!==generation)return;
    renderer=new Renderer($('arena'),images);
    title.textContent='Fight!';fight.onclick=start;
  }catch{
    if(ticket!==generation)return;
    title.textContent='Retry';fight.onclick=load;
    message('Could not load the fighters or stage. Try again.');
  }
  fight.disabled=false;
  if(ticket>1&&!guide.open&&!$('pick').open&&document.activeElement?.matches('.seat,#stage,body'))
    fight.focus({preventScroll:true});
}
async function versusImages(keys,outfits){
  const pending=new Map();
  function image(path){
    if(!pending.has(path)){
      const img=new Image();
      img.src='assets/'+path;
      pending.set(path,img.decode().then(()=>img));
    }
    return pending.get(path);
  }
  const images={outfits};
  await Promise.all([
    fighterImages(outfits,image).then(art=>images.art=art),
    ...keys.map(async (key,i)=>images[i+'hero']=await image(imageFor(outfits[i],key,'heroes'))),
    document.fonts.ready
  ]);
  return images;
}
function leaveMatch(){
  clearVictory();
  $('battle').hidden=true;$('overlay').hidden=true;$('home').hidden=front.visible;
  state='solo';renderer=null;game=null;clearInput();audioState();
}
function matchImages(next){
  return versusImages(next.keys,next.slots.map(s=>byKey.get(s.skin)||null));
}
const training=setupTraining(book,storage,{
  inputs:()=>movePrompts(settings,0,inputKind),
  buttons:()=>promptNames(settings,0,inputKind),
  load:matchImages,message,exit:()=>back(),resume:play,reset(){clearInput();renderer.reset();},
  playing:g=>!!g&&game===g&&state==='play',
  start(next,images){
    generation++;game=next;advanced=false;
    renderer=new Renderer($('arena'),images);beginMatch();
  }
});
const historyUI=setupHistory({load:matchImages,message,effects,profiles:storage,results:()=>state==='over'});
setupProfiles(storage);
const solo=setupSolo({
  effects,
  error:message,home:hubHome,
  flockMap(){if(game?.flockRun)leaveMatch();solo.hub();},
  challenges:()=>vault.show('challenges'),
  awards:()=>vault.show('awards'),
  wardrobe:key=>vault.wardrobe(key,0,()=>solo.refresh()),
  music(song,loop=true,restart=false){sceneSong=song;sceneLoop=loop;audioState(restart);},
  change(next){
    front.hide();
    generation++;clearInput();sound('click');
    sceneSong=null;renderer=null;game=null;
    state=next==='versus'?'home':'solo';audioState();
    if(state==='home'){
      updateMenu();load();requestAnimationFrame(resize);
    }
  },
  cancelLaunch(){generation++;},
  async launch(run){
    const id=++generation;
    const selected=run.part==='escape'?null:run.mode==='story'?missionSkin(book.data,run):look(book.data,run.hero)?.key;
    const next=new SoloMatch(run,Math.floor(Math.random()*4294967296),selected);
    const outfits=next.birds.map(b=>{
      const key=next.keys[b.id];
      const s=byKey.get(b.id||next.flockRun||next.daily?b.skinKey:selected);
      return s?.bird===key?s:null;
    });
    const fetchArt=async file=>{
      const img=new Image();img.src='assets/'+file;
      await img.decode();return img;
    };
    const art=await fighterImages(outfits,fetchArt);
    if(generation!==id||state!=='solo')return;
    if($('vault').open||$('vaultHub').open){solo.present();return;}
    if(guide.open)guide.close();
    game=next;
    renderer=new Renderer($('arena'),{art,outfits,names:next.birds.map(b=>b.title)});
    $('battle').setAttribute('aria-label',next.plan.title+' — '+next.goal);
    beginMatch();
  }
},book);
const vault=setupVault(book,{
  change(mode){solo.change(mode);},
  refresh(){
    if(state==='home'){updateMenu();load();}
    else if(state==='solo')solo.refresh();
  },
  sound
});
const releases=setupReleases(prefs,{
  effects,fullscreen,device:()=>inputKind,click:()=>sound('click'),warn:message,audio:audioState
});
setupLibrary(book,{
  releases,history:historyUI,shop:vault,badges:training.badges.done,music,settings,sound,effects,
  classic(key){solo.change('classic',key);},
  mode:()=>solo.mode,
  track(song,loop=true,restart=false){librarySong=song;libraryLoop=loop;audioState(restart);},
  volume(value){
    if(value===undefined)settings.muted=!settings.muted;
    else{settings.music=value;if(value)settings.muted=false;}
    prefs.save();audioState();
  }
});
const claws=setupClaws(book,settings,pads,sound);
const lab=setupBattles(book,{
  claws:claws.open,
  click:()=>sound('click'),cpu:()=>cpuLevel,
  rules(r){if(cpuLevel)setCPU(r.cpu);updateMenu();},
  async launch(run,go){
    const next=new VersusMatch(run);
    const images=await matchImages(next);
    if(!go.isConnected||!$('battleLab').open||state!=='home')return;
    generation++;advanced=true;game=next;
    renderer=new Renderer($('arena'),images);
    $('battleLab').close();
    beginMatch();
  }
});
const online=setupOnline(book,lab,{
  click:()=>sound('click'),
  async load(run,index){
    const next=new VersusMatch(run);
    next.online=true;next.localSlot=index;
    const images=await matchImages(next);
    return {next,images};
  },
  play({next,images}){
    generation++;advanced=false;game=next;
    renderer=new Renderer($('arena'),images);
    beginMatch();
  },
  result(host,done){
    panel('over');
    $('resume').disabled=!host;
    $('resume').textContent=host?done?'Back to lobby':'Next round':'Waiting for host';
    $('retry').hidden=!host||done;
    $('retry').textContent='Return to lobby';
    $('menu').textContent=host?'End lobby':'Leave lobby';
    if(!host)$('menu').focus({preventScroll:true});
  },
  home(){
    if(!game?.online)return;
    cancelAnimationFrame(frameHandle);
    $('resume').disabled=false;
    if(guide.open)guide.close();
    advanced=true;back();
  }
});
front=setupFront(book,storage,{
  audio:audioState,warn:message,sound:()=>sound('click'),device:()=>inputKind,
  open(to){
    const button=({profiles:'openProfiles',settings:'openSettings',shop:'shop',vault:'openVault',
      network:'openOnline',training:'openTraining'})[to];
    if(button)$(button).click();
    else if(to==='academy')training.academy();
    else if(to==='challenges')vault.show('challenges');
    else if(['battle','squad','bracket','rules'].includes(to))lab.open(to);
    else solo.change(to);
  }
});
$('hubHome').onclick=hubHome;
function hubHome(){
  if(state==='solo')solo.change('versus');
  front.show();
}
function applySettings(key){
  updateBindings();
  Object.assign(display,{fps:settings.fps,ambient:settings.ambient,particles:settings.particles,shake:settings.shake});
  document.documentElement.style.setProperty('--gameLight',settings.brightness===50?'none':'brightness('+(1+(settings.brightness-50)*.0072)+')');
  audioState();
  if(key==='shake'||key==='particles'||key==='ambient')resize();
  if(!key){clearInput();training.refreshInputs();}
}
const options=setupOptions(prefs,pads,{
  paused:()=>state==='pause'?game:null,
  updates:()=>releases.show(),
  device:()=>inputKind,home:()=>state==='home',clear:clearInput,apply:applySettings,
  developer:()=>book.data.vault.developer,
  enterCode(value){
    const result=book.enterCode(value);
    if(result==='unknown')effects.cue('playErrorSound');
    if(result==='enabled'){
      sound('win');
      if(state==='solo')solo.refresh();
    }
    return result;
  },
  preview,stopPreview,fullscreen,rules:()=>book.data.versus,profileSaved:()=>book.status==='saved',
  preset(index){
    book.data.versus.selected=index;book.save();
    if(cpuLevel)setCPU(rulesFor(book.data.versus).cpu);
    updateMenu();lab.refresh();
  }
});
function device(kind,player=0){
  const changed=inputKind!==kind;
  inputKind=kind;options.active(kind,player);
  if(changed&&game?.escape)renderer.escapeButtons=promptNames(settings,0,inputKind);
  if(changed){training.refreshInputs();if(front.visible)front.hints();if(releases.active)releases.prompts();}
  document.body.classList.toggle('usingPad',kind==='pad');
  const hint=document.querySelector('#setup .hint kbd');
  const start=kind==='pad'?(settings.pads[player].layout===1?'2':'A'):'Enter';
  if(hint&&hint.textContent!==start)hint.textContent=start;
}
window.addEventListener('keydown',()=>device('keys'),true);
window.addEventListener('pointerdown',e=>device(e.pointerType==='touch'?'touch':'keys'),true);
function pollControllers(now){
  if(!root.isConnected)return;
  requestAnimationFrame(pollControllers);
  if(document.hidden||!document.hasFocus())return;
  const human=humans(),events=pads.poll(now,human);
  if(releases.active){
    const input=events.find(e=>!e.changed&&e.nav.length);
    if(input){device('pad',input.player);releases.controller(input.nav[0]);}
    return;
  }
  options.live();
  if(options.controller(events))return;
  if($('clawSelect').open&&activeDialog()===$('clawSelect')){
    const input=events.find(e=>e.presses.length||e.nav.length);
    if(input)device('pad',input.player);
    claws.controllers(events);return;
  }
  for(const {player,edges,nav,freshNav,presses,changed,lost} of events){
    if(lost&&state==='play'&&human[player]){
      taps[player]=0;
      if(!game.online)panel('pause');
      message('P'+(player+1)+' controller disconnected. Reconnect or use the keyboard.');
      return;
    }
    if(!presses.length&&!nav.length&&!edges)continue;
    device('pad',player);
    if(front.visible&&!activeDialog()){
      if(front.title&&presses.length)front.action(nav.includes('back')?'back':'ok');
      else if(!changed&&nav.length)front.action(nav[0]);
      return;
    }
    if(changed&&state!=='play'){pads.clear();return;}
    if(state==='over'&&game?.escape&&!activeDialog()&&!player&&(edges&escapeRetry)){
      retryEscape();return;
    }
    if(state==='play'&&!activeDialog()){
      if(!human[player])continue;
      if(nav.includes('pause')){togglePause();return;}
      taps[player]|=edges;
    }else if(nav.length){
      if(state==='over'&&nav[0]==='ok'&&!activeDialog()&&victory?.advance())return;
      if(freshNav&&localDirection(player,({up:'U',down:'D',left:'L',right:'R'})[nav[0]]))return;
      menuInput(nav[0],state,()=>{
        if(state==='pause')play();
        else if(state==='over')$('menu').click();
        else if(state==='solo')solo.back();
        else if(state==='home')front.show();
      });
      return;
    }
  }
}
applySettings();
if(pads.supported)requestAnimationFrame(pollControllers);
setCPU(cpuLevel);
const quickDirection=setupPicker(load,(kind='click')=>sound(kind),vault.wardrobe,claws);
function localDirection(player,dir){
  if(state!=='home'||!dir||releases.active)return false;
  const dialog=activeDialog();
  if(dialog===$('battleLab'))return lab.direction(player,dir);
  return !front.visible&&(!dialog||dialog===$('pick'))&&quickDirection(player,dir);
}
window.addEventListener('keydown',event=>{
  if(event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.target.closest?.('input,textarea'))return;
  for(const [player,keys] of settings.keys.entries()){
    const dir=({0:'L',1:'R',2:'U',6:'D'})[keys.indexOf(physicalKey(event.code))];
    if(localDirection(player,dir)){event.preventDefault();event.stopImmediatePropagation();break;}
  }
},true);
if(new URLSearchParams(location.search).get('menu')==='versus')front.hide();
else if($('net').open)front.show();
else{front.show('title');releases.startup();}
audioState();resize();load();
