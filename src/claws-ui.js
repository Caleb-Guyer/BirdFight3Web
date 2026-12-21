import {ClawBoard} from './claws.js';
import {birds,stages} from './catalog.js';
import {byKey,imageFor,look} from './rewards.js';
import {owns} from './unlocks.js';
import {lockCard,showCard,cardArt} from './unlock-ui.js';
import {eligible,labelFor} from './battles.js';
import {canSelectRock,rockSkin,RockSelector} from './null-selector.js';
import {physicalKey,keyName} from './settings.js';

const $=id=>document.getElementById(id);
const arrows={0:'left',1:'right',2:'up',6:'down'};
const random={key:'',name:'Random'};
const hint='Drag a token or tap a player and card.';
const player=i=>'P'+(i+1);
// JavaFX draws the claw on a 48px canvas with its hotspot at (24,4).
const claw=`<svg viewBox="0 0 48 48" aria-hidden="true">
  <g stroke="#5f3917" fill="#d7a341" stroke-width="4">
    <rect x="18" y="18" width="12" height="22" rx="5"/>
    <ellipse cx="24" cy="17" rx="10" ry="7"/>
    <g class="openTalon"><path d="M19 12L10 6M24 10V2M29 12L38 6"/>
      <path stroke="none" d="M6 5L12 7 9 11ZM24 0L28 6H20ZM42 5L36 7 39 11Z"/></g>
    <g class="shutTalon"><path d="M19 12L15 24M24 10V24M29 12L33 24"/>
      <path stroke="none" d="M12 27L17 25 14 31ZM24 29L28 25H20ZM36 27L31 25 34 31Z"/></g>
    <path d="M19 22H29" stroke="#f7d98e" stroke-width="1.5"/>
  </g></svg>`;

export function setupClaws(book,settings,pads,sound){
  const dialog=$('clawSelect'),secret=new RockSelector();
  const keys=new Set(),drags=new Map();
  let slots,stage,items,board,active,arena,done,scale,rect,last,raf,pool,source,tabbing;
  let dockNodes,tokens,hands,cards,preview,placed,quick,stageFirst;
  const blocked=()=>!dialog.open||$('unlockInfo').open;
  const slotName=i=>slots[i].key===null?'Choose a bird':labelFor({...slots[i],name:''});
  const focusSlot=i=>{
    active=i;
    dockNodes.forEach((dock,j)=>dock.setAttribute('aria-pressed',String(j===i)));
  };
  function status(){
    const ready=!board.busy&&slots.every(s=>s.key!==null)&&(!arena||stage||pool.length);
    $('clawAdvance').disabled=!ready;
    $('clawSave').disabled=!ready;
    for(const [i,dock] of dockNodes.entries()){
      const slot=slots[i],label=slotName(i);
      dock.querySelector('strong').textContent=label;
      const img=dock.querySelector('img');
      img.hidden=!slot.key;
      if(slot.key)img.src='assets/'+imageFor(byKey.get(slot.skin),slot.key,'icons');
      dock.setAttribute('aria-label','Select '+player(i)+', '+label);
    }
    if(arena){
      const name=items.find(c=>c.key===stage).name;
      $('selectedMap').textContent='Selected · '+name;
      for(const c of cards)c.setAttribute('aria-pressed',String(c.dataset.id===stage));
    }
  }
  function inspect(item){
    if(!arena||!item||preview===item)return;
    preview=item;
    const img=$('clawView');
    img.hidden=!item.key;
    if(item.key)img.src='assets/'+cardArt(item.key);
    $('clawCategory').textContent=item.category||pool.length+' eligible stages';
    $('clawName').textContent=item.name;
    $('clawName').classList.toggle('isLocked',!!item.key&&!owns(book.data.vault,item.key));
  }
  function pick(i,card){
    secret.progress.delete(i);
    if(arena){
      if(card){stage=card.item.key;inspect(card.item);}
    }else{
      const slot=slots[i],key=card?card.item.key:null;
      if(quick)slot.rolled=false;
      if(slot.key!==key){
        slot.key=key;
        slot.skin=key?look(book.data,key,i%2)?.key||'':'';
      }
    }
    focusSlot(i);status();draw();
    if(card){$('clawHint').textContent=hint;sound('ready');}
  }
  function tap(i,card){
    if(card.locked){
      if(!board.busy)showCard(card.item.key);
      return;
    }
    if(board.place(i,card))pick(i,card);
  }
  function grab(i,kind){
    if(source[i])return;
    const slot=board.grab(i);
    if(slot===null){
      const card=board.under(i);
      if(card)tap(i,card);
      return;
    }
    source[i]=kind;secret.progress.delete(slot);focusSlot(slot);
    status();draw();
  }
  function release(i,cancel=false){
    source[i]=null;
    const result=board.release(i,cancel);
    if(result){
      const {slot,card}=result;
      pick(slot,board.picks[slot]);
      if(card?.locked)$('clawHint').textContent=card.item.name+' is locked. Tap its card for details.';
    }else{status();draw();}
  }
  function reset(){
    keys.clear();drags.clear();
    for(const [i,h] of board.hands.entries()){
      h.pad=new Set();source[i]=null;
      board.release(i,true);
    }
  }
  function measure(){
    if(!dialog.open)return;
    if(board){
      reset();
      placed=board.picks.map(c=>c?.item);
    }
    rect=dialog.getBoundingClientRect();
    scale=Math.max(.305,Math.min(rect.width/1600,rect.height/950));
    dialog.style.setProperty('--unit',scale+'px');
    const center=el=>{
      const r=el.getBoundingClientRect();
      return {x:(r.x-rect.x+r.width/2)/scale,y:(r.y-rect.y+r.height/2)/scale,
        width:r.width/scale,height:r.height/scale};
    };
    board=new ClawBoard(dockNodes.map(d=>center(d.querySelector('i'))),
      cards.map((c,i)=>({...center(c),item:items[i],locked:c.classList.contains('hasLock'),disabled:c.disabled})),
      rect.width/scale,rect.height/scale);
    board.hands.forEach((h,i)=>{
      h.pad=new Set();
      board.picks[i]=board.cards.find(c=>c.item===placed[i])||null;
    });
    status();draw();
  }
  function draw(){
    for(const [i,h] of board.hands.entries()){
      const token=board.token(i);
      const move=(node,p)=>node.style.transform='translate('+(p.x*scale)+'px,'+(p.y*scale)+'px)';
      move(tokens[i],token);move(hands[i],h);
      tokens[i].classList.toggle('shared',!!token.small);
      tokens[i].classList.toggle('dragging',!!board.owner(i));
      hands[i].classList.toggle('closed',h.holding!==null);
      hands[i].classList.toggle('edge',h.x>board.width-80);
      const card=board.under(i);
      if(h.hover!==card){
        h.hover=card;
        if(card)inspect(card.item);
      }
    }
  }
  function tick(time){
    if(!dialog.open)return;
    raf=requestAnimationFrame(tick);
    const dt=Math.min(.06,(time-last)/1000);last=time;
    if(blocked())return;
    let moved=false;
    for(const [i,h] of board.hands.entries()){
      if(source[i]==='pointer')continue;
      const pressed=n=>Number(keys.has(settings.keys[i][n])||h.pad.has(arrows[n]));
      const dx=pressed(1)-pressed(0),dy=pressed(6)-pressed(2);
      if(dx||dy){board.move(i,dx,dy,dt);moved=true;}
    }
    if(moved)draw();
  }
  function build(next){
    if(board)reset();
    arena=next;board=null;preview=null;tabbing=false;secret.reset();
    placed=slots.map(()=>null);
    items=arena?[random,...stages]:[...birds,random];
    dialog.classList.toggle('arenas',arena);
    dialog.innerHTML=`
      <div class="clawTop">
        <button id="clawBack">‹ Back</button><h2 id="clawTitle" tabindex="-1">${arena?'Stage select':'Character select'}</h2>
        <span>${arena?'One shared stage':slots.length+' fighters'}</span>
      </div>
      <div class="clawBoard">
        ${arena?`<div class="mapView">
          <span id="clawCategory"></span>
          <div><img id="clawView" alt="" draggable="false"></div>
          <strong id="clawName"></strong>
          <span id="selectedMap" aria-live="polite"></span>
        </div>`:''}
        <div class="clawGrid"></div>
      </div>
      <div class="docks"></div>
      <div class="clawFoot">
        <span><span id="clawHint" aria-live="polite">${hint}</span>
          <small>${document.body.classList.contains('usingPad')?'Stick to move · Hold A to grab · Start to continue':'Hold Attack to grab · Special to continue'}</small>
        </span>
        <button id="clawSave">${quick?'Apply':'Back to setup'}</button>
        <button id="clawAdvance">${arena?quick?'Done':'Fight!':'Stage select ›'}</button>
      </div>`;
    $('clawBack').onclick=back;$('clawAdvance').onclick=advance;$('clawSave').onclick=()=>save(false);
    $('clawSave').hidden=quick&&arena;
    cards=items.map((item,j)=>{
      const b=document.createElement('button');
      b.dataset.id=item.key;b.title=item.name;
      b.innerHTML=(item.key?`<img alt="" draggable="false" src="assets/${cardArt(item.key)}">`:'<b>?</b>')+'<span></span>';
      b.lastChild.textContent=item.name;
      // Cap the label by its widest word, as in the desktop wrapped-label fitter.
      const longest=Math.max(...item.name.toUpperCase().split(' ').map(w=>w.replace(/[IL]/g,'').length+.64*(w.match(/[IL]/g)?.length||0)));
      b.style.setProperty('--word-size',141/longest+'cqw');
      b.onpointerenter=b.onfocus=()=>inspect(item);
      if(item.key&&!owns(book.data.vault,item.key))lockCard(b,item.key);
      b.onclick=()=>tap(active,board.cards[j]);
      if(arena&&!item.key&&!pool.length){b.disabled=true;b.title='No unlocked stages in this random pool';}
      dialog.querySelector('.clawGrid').append(b);return b;
    });
    hands=[];tokens=[];
    dockNodes=slots.map((s,i)=>{
      const d=document.createElement('button'),token=document.createElement('div'),hand=document.createElement('div');
      for(const el of [d,token,hand])el.dataset.seat=i;
      const k=settings.keys[i].map(keyName);
      d.innerHTML=`<i></i><img alt="" draggable="false"><span><b>${s.cpu?'CPU '+s.cpu:player(i)}</b>
        <strong></strong><small>${[2,0,6,1].map(n=>k[n]).join(' ')} · ${k[3]}</small></span>`;
      d.onclick=()=>focusSlot(i);
      dialog.querySelector('.docks').append(d);
      token.className='clawToken';token.innerHTML='<b>'+player(i)+'</b>';
      hand.className='clawHand';hand.innerHTML=claw+'<b>'+player(i)+'</b>';
      token.setAttribute('aria-hidden','true');hand.setAttribute('aria-hidden','true');
      token.onpointerdown=e=>startDrag(e,i);
      dialog.append(token,hand);hands.push(hand);tokens.push(token);
      return d;
    });
    if(!dialog.open)dialog.showModal();
    $('clawTitle').focus({preventScroll:true});
    focusSlot(active);
    if(arena)inspect(items.find(c=>c.key===stage));
    measure();
  }
  function save(fight){
    if($('clawAdvance').disabled)return;
    dialog.close();cancelAnimationFrame(raf);
    done(slots,stage,fight);
  }
  function advance(){
    if($('clawAdvance').disabled)return;
    if(arena)save(true);
    else{sound('click');build(true);}
  }
  function back(){
    if(arena&&!stageFirst)build(false);
    else dialog.close();
  }
  function direction(i,key){
    const slot=slots[i];
    if(arena||board.owner(i))return;
    secret.direction(i,key[0].toUpperCase(),!slot.rolled&&slot.skin!==rockSkin&&canSelectRock(book.data.vault,slot.key),()=>{
      slot.skin=rockSkin;status();sound('ready');
    });
  }
  dialog.onkeydown=e=>{
    if(e.code==='Tab'){tabbing=true;return;}
    if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Escape')return;
    if(tabbing&&e.code==='Enter'&&e.target.tagName==='BUTTON')return;
    tabbing=false;
    const code=physicalKey(e.code);
    for(const i of slots.keys()){
      const n=settings.keys[i].indexOf(code);
      if(!arrows[n]&&n!==3&&n!==4)continue;
      e.preventDefault();
      if(e.repeat)return;
      keys.add(code);
      if(arrows[n])direction(i,arrows[n]);
      if(n===3)grab(i,'key');
      if(n===4)advance();
      return;
    }
  };
  window.addEventListener('keyup',e=>{
    if(!dialog.open)return;
    const code=physicalKey(e.code);
    keys.delete(code);
    for(const i of slots.keys())if(source[i]==='key'&&settings.keys[i][3]===code)release(i,blocked());
  });
  function controllers(events){
    for(const {player:i,nav,freshNav,changed,lost} of events){
      if(!slots[i])continue;
      const h=board.hands[i];
      if(lost&&source[i]==='pad')release(i,true);
      h.pad=pads.seats[i].keys;
      if(changed)continue;
      if(source[i]==='pad'&&!h.pad.has('ok'))release(i);
      if(blocked())return;
      if(!freshNav)continue;
      if(nav.includes('back')){back();return;}
      if(nav.includes('pause')){advance();return;}
      for(const k of nav)if(['left','right','up','down'].includes(k))direction(i,k);
      if(nav.includes('ok'))grab(i,'pad');
    }
  }
  function point(e){return {x:(e.clientX-rect.left)/scale,y:(e.clientY-rect.top)/scale};}
  function startDrag(e,i){
    if(e.button!==0||source[i]||board.owner(i))return;
    e.preventDefault();
    const p=point(e);
    Object.assign(board.hands[i],board.token(i));
    const previous=active;
    grab(i,'pointer');
    drags.set(e.pointerId,{i,p,moved:false,previous});
    dialog.setPointerCapture(e.pointerId);
  }
  dialog.onpointerdown=()=>{tabbing=false;};
  dialog.onpointermove=e=>{
    const drag=drags.get(e.pointerId);
    if(!drag)return;
    const p=point(e);
    if(Math.hypot(p.x-drag.p.x,p.y-drag.p.y)>8)drag.moved=true;
    Object.assign(board.hands[drag.i],p);draw();
  };
  function endDrag(e){
    const drag=drags.get(e.pointerId);
    if(!drag)return;
    drags.delete(e.pointerId);
    Object.assign(board.hands[drag.i],point(e));
    release(drag.i,!drag.moved||e.type!=='pointerup');
    const card=board.picks[drag.i];
    if(card&&!drag.moved&&e.type==='pointerup')tap(drag.previous,card);
  }
  dialog.onpointerup=dialog.onpointercancel=dialog.onlostpointercapture=endDrag;
  dialog.oncancel=e=>{e.preventDefault();back();};
  dialog.onclose=()=>{cancelAnimationFrame(raf);reset();board=null;};
  window.addEventListener('resize',measure);
  window.addEventListener('blur',()=>{if(dialog.open){reset();status();draw();}});
  function open(config,rules,commit,options={}){
    slots=structuredClone(config.slots);stage=config.stage;done=commit;
    quick=!!options.quick;stageFirst=!!options.stage;active=options.active||0;
    source=slots.map(()=>null);
    pool=eligible(book.data.vault,rules);
    build(stageFirst);
    last=performance.now();raf=requestAnimationFrame(tick);
  }
  return {open,controllers};
}
