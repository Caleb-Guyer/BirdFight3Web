import {rockSkin,rockBird,isRock,RockSelector,canSelectRock} from './null-selector.js';
import { birds, stages } from './catalog.js';

import {rulesFor,eligible,summary,fighterSlot} from './battles.js';
import {lockCard} from './unlock-ui.js';
import {owns} from './unlocks.js';
import {look,imageFor,byKey} from './rewards.js';
const $=id=>document.getElementById(id);
const pick=$('pick'), cards=$('cards'), tabs=$('tabs');
const categories=[...new Set(stages.map(s=>s.category))];
const shortNames=['Main','Story','Boss Rush','Classic'];
const mystery={key:'',name:'Random',role:'Unlocked fighters and outfits',moves:Array(5).fill('Revealed at match start')};
const randomStage=category=>({key:'',name:'Random',category:category||categories[0],pool:category||'',song:'music-menu.mp3'});
export const tips={
  '':'Your fighter and outfit are drawn from your collection when the fight starts.',
  pigeon:'Hold Long Peck to extend its reach.',
  eagle:'Charge eggs or Talon Rush by holding Special. Steer Sky Sovereign and release to dive.',
  falcon:'Hold Special to scatter more eggs or charge a longer rush.',
  phoenix:'Charge Cinder Halo to heal damage. Use Faultfire in the air to dive.',
  hummingbird:'Place a Nectar Trap, then dash through your rival with Flash Sip.',
  turkey:'Hold the side special to keep stampeding.',
  rooster:'Call chicks to strengthen your toss or give Coop Boost extra lift.',
  roadrunner:'Build momentum by running, then spend it on a blitz or ricochet.',
  penguin:'Hold Special to charge Belly Slide. Use Iceberg near a Snow Fort to launch it.',
  shoebill:'Death Stare catches a rival facing away. Time Statue Counter just before a hit.',
  mockingbird:'Place Forest Lounge near your rival to copy their neutral special.',
  razorbill:'Charge Razor Storm for more blades. Land to reset your aerial slash.',
  grinchhawk:'Set a Fake Present in your rival’s path.',
  vulture:'Summon crows to strengthen Carrion Glide.',
  opiumbird:'Use Lotus Patch to refill your meter and power up your specials.',
  titmouse:'Mark your rival with Scold Chorus. Use Seed Stash twice to detonate it.',
  bat:'Use Silent Descent just below a platform to hang, then launch an ambush.',
  pelican:'Fill your pouch with Pouch Snare, then spend cargo on Breakwater Run or Bilge Dump.',
  heisenbird:'Build up crystals with Glass Cook to power up your other specials.',
  raven:'Place a return point with Nevermore. Shadow Warp or Murder Lift brings you back.',
  goose:'Hold Threatening Honk to extend its reach and knockback.',
  kiwi:'Use Earth Stomp in midair to dive. Burrow Charge protects you briefly on the ground.',
  pterodactyl:'Use Sky Snatch to pick up your rival. Extinction Dive starts with a flying grab.'
};
export const selection={
  pair:['eagle','penguin'].map(key=>birds.find(b=>b.key===key)),
  stage:stages.find(s=>s.key==='main-forest')
};

const unlocked=item=>item.key===''||owns(selection.profile.vault,item.key);
export function playable(pair,stage){return pair.every(unlocked)&&unlocked(stage);}

export function quickLook(b,i){
  return b.skinKey===rockSkin&&canSelectRock(selection.profile.vault,b.key)?
    byKey.get(rockSkin):look(selection.profile,b.key,i);
}
const shown=(b,i)=>isRock(b.key,quickLook(b,i)?.key)?rockBird(b):b;
export function updateMenu(){
  const {stage}=selection,pair=selection.pair.map(shown);
  const versus=pair.map(b=>b.name).join(' versus ');
  $('splash').setAttribute('aria-label',versus);
  $('battle').setAttribute('aria-label',versus+' on '+stage.name);
  const portraits=document.querySelectorAll('.portrait img');
  for(const [i,b] of pair.entries()){
    const seat=$('player'+(i+1));
    seat.querySelector('.name span').textContent=b.name;
    seat.style.setProperty('--fit',Math.min(1,9/(b.name.length+.5)));
    portraits[i].parentElement.classList.toggle('mystery',!b.key);
    if(!b.key)continue;
    const hero='assets/'+imageFor(quickLook(b,i),b.key,'heroes');
    if(portraits[i].getAttribute('src')!==hero)portraits[i].src=hero;
  }
  updateGuide(pair);
  const rules=rulesFor(selection.profile.versus);
  $('stage').querySelector('.rules').textContent=summary(rules);
  $('battleModes').title=rules.name+' • '+summary(rules);
  $('versusGuide').textContent=rules.name+' • '+summary(rules)+'. '+(rules.hp?'Lose a stock at zero HP or on a ring-out.':'The more damage your bird takes, the farther it flies.')+' Choose Modes & rules for additional fighters, teams and match options.';
  $('stage').querySelector('strong').textContent=stage.name;
  $('stage').classList.toggle('mystery',!stage.key);
  if(stage.key)$('stage').querySelector('img').src='assets/thumbs/'+stage.key+'.png';
}

export function updateGuide(pair,goal=''){
  $('soloGuide').hidden=!goal;$('versusGuide').hidden=!!goal;
  $('soloGuide').textContent=goal+'  •  Use the P1 controls. In HP battles, ordinary falls cost 50 HP. The void and deep harbor water drain all HP.';
  for(const [i,b] of pair.entries()){
    document.querySelector('.skills thead tr').cells[i+1].textContent=b.name;
    const rows=document.querySelector('.skills tbody').rows;
    b.moves.forEach((m,j)=>rows[j].cells[i+1].textContent=m);
  }
  $('tips').textContent=[...new Set(pair)].map(b=>b.name+' — '+(b.skinKey===rockSkin?'Summon Dark Flock, aim Eye Lasers, rise with henchmen or call down Blood Spears.':tips[b.key])).join(' ');
}

function button(text,action){
  const btn=document.createElement('button');
  btn.textContent=text;btn.onclick=action;
  return btn;
}
export function setupPicker(onChange,click,wardrobe,claws){
  let fighter,slot,draft,category;
  const secret=new RockSelector();
  const player=i=>i?$('rival').textContent:'P1';
  function mark(){
    if(fighter){
      const bird=shown(draft[slot],slot);
      $('pickSkin').disabled=!bird.key;
      $('fighterTitle').textContent=bird.name;
      const worn=quickLook(bird,slot);
      $('role').textContent=worn?.name||bird.role;
      $('pickSkin').onclick=()=>wardrobe(bird.key,slot,()=>{
        draft[slot]=birds.find(b=>b.key===bird.key);secret.reset();mark();
      });
      $('finisher').textContent='★ '+bird.moves[4];
      draft.forEach((b,i)=>{
        const tab=tabs.children[i];
        tab.textContent=player(i)+'  /  '+shown(b,i).name;
        tab.setAttribute('aria-pressed',i===slot);
      });
    }else{
      [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',categories[i]===category));
    }
    for(const card of cards.children){
      const key=card.dataset.choice;
      card.setAttribute('aria-pressed',key===((fighter?draft[slot]:selection.stage).key||'random'));
      if(fighter){
        const img=card.querySelector('img');
        if(img){
          const src='assets/'+imageFor(quickLook(draft[slot].key===key?draft[slot]:{key},slot),key,'icons');
          if(img.getAttribute('src')!==src)img.src=src;
        }
        const ids=draft.flatMap((b,i)=>(b.key||'random')===key?[player(i)]:[]);
        card.dataset.badge=ids.join(' + ');
      }
    }
  }
  function commit(stage=selection.stage){
    if(!playable(draft,stage))return;
    const changed=selection.stage!==stage||selection.pair.some((b,i)=>b!==draft[i]);
    selection.pair=draft;selection.stage=stage;
    pick.close();click(fighter?'ready':'click');
    if(changed){updateMenu();onChange();}
  }
  function fill(){
    const list=fighter?birds:stages.filter(s=>s.category===category);
    const available=fighter?list.filter(unlocked):eligible(selection.profile.vault,rulesFor(selection.profile.versus)).filter(s=>s.category===category);
    cards.replaceChildren();
    for(const item of [...list,null]){
      const card=button('',()=>{
        if(fighter){secret.progress.delete(slot);draft[slot]=item||mystery;mark();click();}
        else commit(item||randomStage(category));
      });
      card.dataset.choice=item?.key||'random';
      if(item){
        const icon=new Image();
        icon.alt='';icon.draggable=false;
        const slow=setTimeout(()=>card.setAttribute('aria-busy','true'),180);
        const ready=()=>{clearTimeout(slow);card.removeAttribute('aria-busy');};
        icon.src='assets/'+(fighter?'icons/':'thumbs/')+item.key+'.png';
        icon.decode().then(ready,ready);
        card.append(icon);
      }else{
        const icon=document.createElement('i');icon.textContent='?';icon.setAttribute('aria-hidden','true');card.append(icon);
      }
      const name=document.createElement('span');
      name.textContent=item?.name||'Random';card.append(name);
      if(item&&!unlocked(item))lockCard(card,item.key);
      if(!item&&!available.length){card.disabled=true;card.title='This category has no unlocked stages in your random pool.';}
      cards.append(card);
    }
    mark();cards.scrollTop=0;
  }
  function open(index){
    click();
    secret.reset();
    fighter=index!==null;slot=index;draft=[...selection.pair];category=selection.stage.category;
    pick.classList.toggle('roster',fighter);
    $('pickTitle').textContent=fighter?'Choose fighters':'Choose stage';
    const all=fighter?birds:stages;
    $('pickCount').textContent=all.filter(unlocked).length+' / '+all.length+' unlocked';
    $('summary').hidden=!fighter;
    tabs.setAttribute('aria-label',fighter?'Choose player':'Stage categories');
    tabs.replaceChildren();
    if(fighter){
      draft.forEach((_,i)=>tabs.append(button('',()=>{slot=i;mark();click();})));
    }else{
      categories.forEach((cat,i)=>{
        const list=stages.filter(s=>s.category===cat);
        const count=list.filter(unlocked).length+'/'+list.length;
        const tab=button(shortNames[i],()=>{category=cat;fill();click();});
        const number=document.createElement('span');number.textContent=count;tab.append(number);tabs.append(tab);
      });
    }
    fill();pick.showModal();
    const current=cards.querySelector('[aria-pressed=true]');
    current.focus({preventScroll:true});
    current.scrollIntoView({block:'nearest'});
  }
  $('openClaws').onclick=()=>{
    const {profile}=selection,rules=rulesFor(profile.versus);
    const slots=draft.map((b,i)=>fighterSlot(b.key,i?Number($('level').value):0,i,quickLook(b,i)?.key));
    claws.open({slots,stage:selection.stage.key},rules,(lineup,stage)=>{
      draft=lineup.map(s=>{
        const b=s.key?birds.find(b=>b.key===s.key):mystery;
        return isRock(s.key,s.skin)?rockBird(b):b;
      });
      commit(stage?stages.find(m=>m.key===stage):randomStage());
    },{quick:true,stage:!fighter,active:slot});
  };
  $('player1').onclick=()=>open(0);
  $('player2').onclick=()=>open(1);
  $('stage').onclick=()=>open(null);
  $('cancelPick').onclick=()=>pick.close();
  $('done').onclick=()=>commit();
  pick.onclose=()=>{secret.reset();if(!$('fight').disabled)$('fight').focus({preventScroll:true});};
  pick.addEventListener('click',e=>{
    if(e.target!==pick)return;
    const r=pick.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pick.close();
  });
  pick.addEventListener('keydown',e=>{
    const row=e.target.parentElement;
    if(row!==cards && row!==tabs)return;
    const columns=row===cards?getComputedStyle(cards).gridTemplateColumns.split(' ').length:row.childElementCount;
    const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
    if(!offset)return;
    e.preventDefault();
    const buttons=[...row.children].filter(b=>!b.disabled),i=buttons.indexOf(e.target);
    buttons[(i+offset+buttons.length)%buttons.length].focus();
  });
  updateMenu();
  return (i,dir)=>{
    const pair=pick.open?draft:selection.pair;
    const b=pair[i];
    const enabled=(!pick.open||fighter)&&b?.key&&canSelectRock(selection.profile.vault,b.key)&&
      quickLook(b,i)?.key!==rockSkin;
    return secret.direction(i,dir,enabled,()=>{
      pair[i]=rockBird(b);click('ready');
      if(pick.open){slot=i;mark();}else{updateMenu();onChange();}
    });
  };
}
