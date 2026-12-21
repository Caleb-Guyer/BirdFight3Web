import {tracks} from './vault-data.js';
import {element as el,button,image} from './workshop.js';
import {glyph} from './vault-art.js';

const clock=s=>Number.isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'–:––';
const covers=['main-city','main-forest','main-city','main-skycliffs','main-vibrant-jungle','main-desert','main-cave',
  'main-battlefield','main-dock','main-frostbite-fjord','main-ashfall-cathedral','main-prison','variant-crown-duel',
  'variant-null-rock-duel','variant-rooftop-relay','main-resonance-hall','main-signal-spire','main-silent-amphitheater',
  'main-glasswind-causeway','main-worldseam','variant-obsidian-foundry','main-midnight-workshop','variant-bellkeeper-vault',
  'main-carrion-exchange','variant-reclamation-core','variant-parliament-rooftops','main-beacon-crown','variant-tempest-summit'];
function slider(name,max,value){
  const field=el('input');field.type='range';field.min=0;field.max=max;field.value=value;
  field.setAttribute('aria-label',name);return field;
}
export function soundtrack(body,api,signal){
  const {music,settings}=api;
  const pane=el('div','soundRoom'),side=el('section','soundPlayer'),list=el('div','soundList');
  const art=el('div','soundArt'),record=el('div','soundVinyl'),name=el('h3'),usage=el('p');
  record.append(glyph('sounds'));art.append(record);
  const position=slider('Seek',1,0),time=el('div','soundTime'),status=el('small');
  position.step=.1;status.setAttribute('role','status');
  const transport=el('div','soundControls'),audio=el('div','soundControls');
  const volume=slider('Music volume',100,settings.music);
  let index=0,paused=false,failed=false;
  function toggle(){
    if(failed||settings.muted||!settings.music){
      if(!settings.music)api.volume(50);
      if(settings.muted)api.volume();
      play(index);return;
    }
    paused=!paused;api.track(paused?null:tracks[index].file);sync();
  }
  const pause=button('Pause',toggle,true);
  const mute=button('',()=>{api.volume();sync();});
  const step=dir=>{play((index+dir+tracks.length)%tracks.length);list.children[index].scrollIntoView({block:'nearest'});};
  transport.append(button('‹ Prev',()=>step(-1)),pause,button('Next ›',()=>step(1)));
  audio.append(mute,volume);
  position.oninput=()=>{if(Number.isFinite(music.duration))music.currentTime=Number(position.value);};
  volume.oninput=()=>{api.volume(Number(volume.value));sync();};
  function tick(){
    position.disabled=!Number.isFinite(music.duration);
    position.max=position.disabled?1:music.duration;position.value=music.currentTime;
    time.textContent=clock(music.currentTime)+' / '+clock(music.duration);
  }
  function sync(){
    const quiet=settings.muted||!settings.music;
    volume.value=settings.music;
    mute.textContent=settings.muted?'Unmute':'Mute';
    pause.textContent=failed?'Retry':quiet?'Play sound':paused?'Play':'Pause';
    side.classList.toggle('spinning',!music.paused&&!quiet&&!failed);
    status.textContent=failed?'Track unavailable. Select Retry or another track.':quiet?'Music muted':paused?'Paused':music.paused?'Loading…':'Playing on repeat';
    tick();
  }
  function play(i){
    const track=tracks[i];
    if(failed)music.load();
    index=i;paused=failed=false;
    art.style.backgroundImage='url("assets/thumbs/'+covers[i]+'.png")';
    name.textContent=track.title;usage.textContent=track.use;
    for(const [n,row] of Array.from(list.children).entries())row.setAttribute('aria-pressed',String(n===i));
    api.track(track.file);sync();
  }
  for(const [i,t] of tracks.entries()){
    const row=el('button','trackRow'),label=el('span');
    label.append(el('strong','',t.title),el('small','',t.use));
    row.append(el('b','',String(i+1).padStart(2,'0')),image('thumbs/'+covers[i]+'.png'),label,el('i','','▶'));
    row.dataset.track=i;row.setAttribute('aria-label','Play '+t.title+' • '+t.use);
    row.onclick=()=>play(i);list.append(row);
  }
  const theme=button('Menu theme',()=>{play(0);list.scrollTop=0;});
  const credit=el('a','','Audio credits ↗');
  credit.href='https://github.com/Caleb-Guyer/BirdFight3/blob/26bbc033b8767460fc8e57ee2d82eae0b021a43e/CREDITS-AUDIO.md';
  credit.target='_blank';credit.rel='noopener noreferrer';
  const links=el('div','soundControls');
  links.append(theme,credit);
  side.append(art,status,name,usage,position,time,transport,audio,links);
  pane.append(side,list);body.append(pane);
  for(const event of ['loadedmetadata','play','playing','pause','durationchange'])music.addEventListener(event,sync,{signal});
  music.addEventListener('timeupdate',tick,{signal});
  music.addEventListener('error',()=>{failed=true;sync();},{signal});
  play(0);
}
