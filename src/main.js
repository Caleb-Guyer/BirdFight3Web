import { setupTraining } from './training-ui.js';
import { setupHistory } from './history-ui.js';
import { VersusMatch } from './versus-match.js';
import { setupBattles } from './battle-ui.js';
import { setupOnline } from './online-ui.js';
import { fighterSlot, rulesFor, checkpointed, standings, seriesScore } from './battles.js';
import { HZ, LEFT, RIGHT, UP, DOWN, GRAB, ATTACK, SPECIAL, TAUNT } from './match.js';
import { Renderer, splash } from './graphics.js';
import { selection, setupPicker, updateMenu, playable } from './selection.js';
import { SoloMatch, modeNames } from './solo-match.js';
import { setupSolo } from './solo-ui.js';
import { birds } from './catalog.js';
import { Journal } from './progress.js';
import { setupVault } from './vault.js';
import { byKey,look,imageFor } from './rewards.js';
import { battlefield } from './arena.js';

const $ = id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch{}
const book=new Journal(storage);
selection.profile=book.data;
const labels={easy:'CPU Easy',normal:'CPU Normal',hard:'CPU Hard',local:'Player 2'};
const modes=Object.keys(labels);
const levels={easy:2,normal:5,hard:8,local:0};
let cpuLevel=rulesFor(book.data.versus).cpu,advanced=false,touchPlayer=0;
const bindings=[
  {KeyA:LEFT,KeyD:RIGHT,KeyW:UP,KeyS:DOWN,KeyR:GRAB,KeyE:TAUNT,KeyT:TAUNT,ShiftLeft:SPECIAL,ShiftRight:SPECIAL,Space:ATTACK},
  {ArrowLeft:LEFT,ArrowRight:RIGHT,ArrowUp:UP,ArrowDown:DOWN,Backspace:GRAB,Period:TAUNT,Numpad4:TAUNT,Slash:SPECIAL,Enter:ATTACK},
  {KeyF:LEFT,KeyH:RIGHT,KeyT:UP,KeyG:DOWN,KeyN:GRAB,Numpad5:TAUNT,KeyU:SPECIAL,KeyY:ATTACK},
  {KeyJ:LEFT,KeyL:RIGHT,KeyI:UP,KeyK:DOWN,Semicolon:GRAB,Numpad6:TAUNT,KeyP:SPECIAL,KeyO:ATTACK}
];
let mode='normal', state='home', game, renderer, countdown=0, then=0, accumulator=0;
let held=new Set(), touches=new Map(), taps=[0,0,0,0], messageTimer;
const guide=$('guide');
const music=new Audio();
music.loop=true; music.volume=.27;
let muted=false,sceneSong=null;
try { muted=localStorage.getItem('bf3-muted')==='yes'; } catch {}
const sounds={
  jump:'swing-light',hit:'impact-heavy',light:'hit',grab:'hit',lift:'whoosh',swing:'swing-light',
  dash:'whoosh',block:'shield-block',parry:'shield-parry',break:'shield-break',ice:'shatter',
  ko:'launch-tail',slam:'boom',call:'fighter-ready',spawn:'fighter-ready',win:'achievement',
  click:'click',start:'fighter-ready'
};
const audioCache=new Map();
function sound(kind) {
  if(muted || !(kind in sounds))return;
  const src='assets/audio/sfx-'+sounds[kind]+'.wav';
  if(!audioCache.has(src))audioCache.set(src,new Audio(src));
  const a=audioCache.get(src);
  a.currentTime=0;a.volume=kind==='click'?.3:.52;
  a.play().catch(()=>{});
}
function audioState() {
  const result=state==='over'&&game.solo;
  music.loop=!result;
  const song=result?(game.winner===0?'music-victory.mp3':'music-defeat.wav'):state==='play'?(game.solo?game.plan.song||game.arena.data.song:game.arena.data.song):
    state==='solo'?sceneSong:null;
  if(song && !muted) {
    const track='assets/audio/'+song;
    if(music.getAttribute('src')!==track)music.src=track;
    music.play().catch(()=>{});
  } else music.pause();
  if(muted)for(const a of audioCache.values()) a.pause();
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
  held.clear();touches.clear();taps=[0,0,0,0];
  document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
}
function setCPU(n){
  cpuLevel=n;
  mode=n===0?'local':n<4?'easy':n>6?'hard':'normal';
  $('level').textContent=levels[mode]===n?labels[mode]:'CPU '+n;
  $('rival').textContent=n?'CPU':'P2';
}
function select(offset) {
  setCPU(levels[modes[(modes.indexOf(mode)+offset+modes.length)%modes.length]]);
  if(!document.activeElement?.matches(':focus-visible')) document.activeElement?.blur();
  sound('click');
}
function read(player) {
  let value=taps[player];taps[player]=0;
  for(const code of held)value|=bindings[player][code]||0;
  if(player===touchPlayer)for(const b of touches.values())value|=+b.dataset.key;
  return value;
}
function frame(now) {
  if(state!=='play')return;
  const elapsed=Math.max(0,Math.min(6,(now-then)*HZ/1000));
  then=now;
  const speed=game.slow?.35:1;
  const delta=game.frozen?game.steps:elapsed*speed;
  if(game.frozen){accumulator=game.steps;game.steps=0;}
  else accumulator+=delta;
  while(accumulator>=1) {
    accumulator-=1;
    if(countdown>0) {
      countdown--;
      if(countdown===32)sound('start');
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
    game.step(...masks);
    historyUI.frame(game,masks);
    if(game.solo&&game.checkpoint!==checkpoint)solo.checkpoint(game);
    if(!game.training&&!game.online&&!frozen&&game.ticks%90===0&&game.winner===null)book.flush(game);
    for(const event of game.events) {
      renderer.effect(event);
      sound(event.kind==='hit'&&event.detail.speed<13?'light':event.kind);
    }
    if(game.online){
      const current=game;
      online.afterStep(game);
      if(game!==current)return;
    }
    if(game.winner!==null)break;
  }
  renderer.draw(game,delta,countdown);
  if(game.training)training.update(game);
  if(game.winner!==null) {if(!game.online)panel('over');return;}
  frameHandle=requestAnimationFrame(frame);
}
function start() {
  if(state!=='home'||!renderer||$('practice').open||$('records').open||$('net').open||$('pick').open||$('battleLab').open||!playable(selection.pair,selection.stage))return;
  if(guide.open)guide.close();
  const rules=rulesFor(book.data.versus);
  if(rules.wins>1&&book.data.versus.runs.battle){lab.open('battle');return;}
  const slots=selection.pair.map((b,i)=>fighterSlot(b.key,i?cpuLevel:0,i,look(book.data,b.key,i)?.key));
  advanced=false;
  game=new VersusMatch(book.createBattle({mode:'battle',teams:false,stage:selection.stage.key,slots,rules}));
  beginMatch();
}
function beginMatch(){
  if($('studio').open)$('studio').close();
  historyUI.start(game);
  $('telemetry').hidden=$('mission').hidden=$('trainingOptions').hidden=true;
  bindings[0].KeyT=!game.online&&game.slots?.[2]?.cpu===0?0:TAUNT;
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
  countdown=game.online||game.training?0:game.solo?110:164;
  if(music.hasAttribute('src'))music.currentTime=0;
  game.startCoins=book.data.coins;
  sound('click');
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
  cancelAnimationFrame(frameHandle);
  state=next;clearInput();audioState();
  $('overlay').hidden=false; $('tools').hidden=true; $('touch').hidden=true;
  const over=next==='over';
  $('telemetry').hidden=$('mission').hidden=true;
  $('overlay').classList.toggle('trainingMenu',!!game.training);
  $('resume').disabled=false;
  if(game.training){
    $('earnings').hidden=true;$('watch').hidden=true;$('retry').hidden=false;
    $('resume').textContent='Resume';
    training.pause(game);$('resume').focus({preventScroll:true});return;
  }
  if(game.online){
    // Only verified, completed rounds count. The network series is ephemeral.
    if(over&&book.collect(game,true))book.save();
  }else if(!over||game.duel)book.flush(game);
  else if(!game.solo)book.versus(game);
  $('resume').textContent=over?'Rematch':'Resume';
  $('menu').textContent='Main menu';
  if(game.solo){
    const result=over?solo.resolve(game):null;
    $('result').textContent=result?.subtitle||'Paused';
    $('outcome').textContent=game.plan.title;
    $('stats').textContent=result?.info||game.goal;
    $('resume').textContent=result?.next||'Resume';
    $('menu').textContent=['cup','trial'].includes(solo.mode)?'Challenges':modeNames[solo.mode];
    $('retry').textContent='Restart from checkpoint';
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
  $('retry').hidden=over||game.solo&&['rush','trial','cup'].includes(solo.mode);
  $('resume').focus({preventScroll:true});
}
function back(board=false){
  if($('studio').open)$('studio').close();
  if(game.training){
    state='home';game=null;advanced=false;clearInput();audioState();
    $('battle').hidden=true;$('overlay').hidden=true;$('home').hidden=false;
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
  $('battle').hidden=true;$('overlay').hidden=true;$('home').hidden=false;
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
  else if(state!=='solo' && renderer && game) {renderer.resize();renderer.draw(game,0,countdown);}
}
let frameHandle=0;
$('prev').onclick=()=>select(-1);
$('nextMode').onclick=()=>select(1);
$('fight').onclick=start;
$('pauseButton').onclick=togglePause;
$('resume').onclick=()=>{
  if(game.online){online.advance();return;}
  if(state!=='over'){play();return;}
  if(game.solo){leaveMatch();solo.present();return;}
  if(checkpointed(game.run)){back(true);return;}
  game=new VersusMatch(book.createBattle({...game.run,stage:game.arena.key}));
  beginMatch();
};
$('retry').onclick=()=>{
  if(game.training){training.restart();return;}
  if(game.online){online.lobby();return;}
  if(game.solo){leaveMatch();solo.present();}
  else{game=new VersusMatch(game.run);beginMatch();}
};
$('menu').onclick=()=>game.online?online.ask():back();
$('closeGuide').onclick=()=>guide.close();
guide.addEventListener('click',event=>{
  if(event.target!==guide)return;
  const r=guide.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)guide.close();
});
document.querySelectorAll('.controls').forEach(btn=>btn.onclick=()=>{
  // Native dialogs restore focus to the active element on close.
  if(state==='home') $('fight').focus({preventScroll:true});
  sound('click'); guide.showModal(); guide.scrollTop=0;
});
document.querySelectorAll('.sound').forEach(btn=>btn.onclick=()=>{
  muted=!muted;
  try{localStorage.setItem('bf3-muted',muted?'yes':'no');}catch{}
  audioState(); sound('click');btn.blur();
});
document.querySelectorAll('.zoom').forEach(btn=>{
  if(!document.fullscreenEnabled)btn.hidden=true;
  btn.onclick=async()=>{
    btn.blur();
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else await $('game').requestFullscreen();
    }catch{message('Full screen is unavailable in this browser.');}
  };
});
document.addEventListener('fullscreenchange',()=>{
  const full=!!document.fullscreenElement;
  icon('.zoom',full?'small':'full',full?'Exit full screen':'Full screen');resize();
});
window.addEventListener('keydown',event=>{
  if($('practice').open||$('records').open||$('studio').open||$('net').open||$('confirmExit').open||$('battleLab').open||guide.open||$('pick').open||$('vault').open||$('unlockInfo').open||event.altKey||event.metaKey||event.ctrlKey)return;
  const code=event.code;
  if(state==='solo'){solo.keys(event);return;}
  if(state==='home'){
    if(event.repeat)return;
    if(code==='ArrowLeft'||code==='ArrowRight'){
      event.preventDefault();select(code==='ArrowRight'?1:-1);
    }else if((code==='Space'||code==='Enter')&&document.activeElement?.tagName!=='BUTTON'){
      event.preventDefault();start();
    }
    return;
  }
  if(game?.training&&training.key(event))return;
  if(code==='Escape'||code==='KeyP'&&(game.online||game.slots?.[3]?.cpu!==0)){
    event.preventDefault();
    if(!event.repeat) {
      if(state==='over'&&!game.online)back();
      else togglePause();
    }
    return;
  }
  if(state!=='play')return;
  if(bindings.some(b=>b[code])){
    event.preventDefault();
    if(!event.repeat) {
      held.add(code);
      bindings.forEach((b,i)=>taps[i]|=b[code]||0);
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
window.addEventListener('pagehide',()=>{if(game&&!game.training&&!game.online&&state==='play')book.flush(game);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurred();});
window.addEventListener('resize',resize);
window.addEventListener('pageshow',resize);
// Only the active lineup and stage need full-resolution art. An older download
// can finish after a second selection without replacing the new match.
let generation=0;
async function load(){
  const ticket=++generation;
  const {pair,stage}=selection;
  const outfits=pair.map((b,i)=>look(book.data,b.key,i));
  const fight=$('fight'),title=fight.querySelector('span');
  fight.disabled=true;title.textContent='Loading…';renderer=null;
  try{
    const images=await versusImages(pair.map(b=>b.key),outfits,stage.key);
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
async function versusImages(keys,outfits,stage){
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
    ...keys.map(async (key,i)=>images[i]=await image(imageFor(outfits[i],key,'skins'))),
    ...keys.map(async (key,i)=>images[i+'hero']=await image(imageFor(outfits[i],key,'heroes'))),
    image(stage===battlefield?'island.png':'stages/'+stage+'.jpg').then(img=>images.island=img),
    document.fonts.ready
  ]);
  return images;
}
function leaveMatch(){
  $('battle').hidden=true;$('overlay').hidden=true;$('home').hidden=false;
  state='solo';renderer=null;game=null;clearInput();audioState();
}
function matchImages(next){
  return versusImages(next.keys,next.slots.map(s=>byKey.get(s.skin)||null),next.arena.key);
}
const training=setupTraining(book,storage,{
  load:matchImages,message,exit:()=>back(),resume:play,reset(){clearInput();renderer.reset();},
  playing:g=>!!g&&game===g&&state==='play',
  start(next,images){
    generation++;game=next;advanced=false;
    renderer=new Renderer($('arena'),images);beginMatch();
  }
});
const historyUI=setupHistory({load:matchImages,message,sound,results:()=>state==='over'});
const solo=setupSolo({
  error:message,
  challenges:()=>vault.show('challenges'),
  awards:()=>vault.show('awards'),
  wardrobe:key=>vault.wardrobe(key,0,()=>solo.refresh()),
  music(song){sceneSong=song;audioState();},
  change(next){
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
    const next=new SoloMatch(run,Math.floor(Math.random()*4294967296));
    const sheets={};
    // The echo relay temporarily replaces the core. Keep the original
    // boss sheet ready even when resuming in the middle of that relay.
    const outfits=next.birds.map(b=>{
      const key=next.keys[b.id];
      const skin=b.reflection?next.e.enemies[0].skinKey:b.skinKey;
      const s=b.id?byKey.get(skin):look(book.data,key);
      return s?.bird===key?s:null;
    });
    const keys=new Set(next.keys.map((key,i)=>outfits[i]?.key||key));
    const fetchArt=async file=>{
      const img=new Image();img.src='assets/'+file;
      await img.decode();return img;
    };
    const [island]=await Promise.all([
      fetchArt(next.arena.classic?'island.png':'stages/'+next.arena.key+'.jpg'),
      ...[...keys].map(async key=>{sheets[key]=await fetchArt(imageFor(byKey.get(key),key,'skins'));})
    ]);
    if(next.e.finale==='united')sheets.ascended=await fetchArt('vault/skins/true-null-rock.png');
    if(next.finalCore){
      await Promise.all(birds.filter(b=>!keys.has(b.key)).map(async b=>{sheets[b.key]=await fetchArt('icons/'+b.key+'.png');}));
    }
    if(generation!==id||state!=='solo')return;
    if($('vault').open){solo.present();return;}
    if(guide.open)guide.close();
    game=next;
    renderer=new Renderer($('arena'),{sheets,island,outfits,names:next.birds.map(b=>b.title)});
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
const lab=setupBattles(book,{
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
    beginMatch();sound('start');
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
setCPU(cpuLevel);
setupPicker(load,()=>sound('click'),vault.wardrobe);
audioState();resize();load();
