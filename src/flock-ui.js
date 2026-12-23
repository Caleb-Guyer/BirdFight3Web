import {birds} from './catalog.js';
import {imageFor,look,byKey} from './rewards.js';
import {clock} from './progress.js';
import {fightPlan} from './solo-match.js';
import {rushCpu,rushHints,rushRules} from './boss-rush.js';
import {encounters,maxHealth,perks,routes,medals,medal,finished,choices,flockEncounter,offeredPerks} from './flock.js';

const $=id=>document.getElementById(id);
const tint=(element,color)=>{element.style.setProperty('--tint',color);return element;};
const metal=['','#e3a36d','#d8e6f4','#ffdf42'];
const targets='Bronze for a clear  •  Silver at 1,100  •  Gold at 1,550';
const portrait=(key,skin)=>imageFor(byKey.get(skin),key,'heroes');
function symbol(id){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#'+id);svg.append(use);svg.setAttribute('aria-hidden','true');
  return svg;
}

export function flockScreens(api,book,ui,{mount,controls}){
  const {getBird,getStage,image,picture,el,block,note,label,heading,btn,roster}=ui;
  const {data}=book,flock=data.flock;
  let hero,picking=false;
  function open(){
    if(flock.run)map();
    else select();
  }
  function back(){
    if(picking&&flock.run)map();
    else api.home();
  }
  function select(key=flock.run?.hero||'pigeon'){
    picking=true;
    hero=data.vault.birds.includes(key)?key:data.vault.birds[0];
    const rank=flock.medals[hero],skin=look(data,hero);
    const grid=roster(birds.map(b=>b.key),hero,next=>{
      select(next);
      $('journey').querySelector('.routeDetail').scrollIntoView({block:'nearest'});
    },{runs:{},records:{}});
    for(const card of grid.children){
      const n=flock.medals[card.dataset.bird];
      if(n){
        const star=el('i','','★');star.title=medals[n]+' medal';star.style.background=metal[n];card.append(star);
      }
    }
    const side=block('rosterSide',label(data.vault.birds.length+' / '+birds.length+' unlocked  •  '+Object.keys(flock.medals).length+' medals'),
      heading('Flock Run'),grid);
    const start=btn('Start run',()=>{if(book.startFlock(hero))map();},'primary','begin');
    const actions=block('actions',start,btn('Skin',()=>api.wardrobe(hero),'smallBtn','flockSkin'));
    if(flock.run)actions.append(btn('Results',map,'linkBtn'));
    const detail=block('routeDetail',block('routePhoto',picture(hero,'heroes')),
      label(getBird(hero).name+(skin?'  /  '+skin.name:'')),el('h3','','The Broken Migration'),
      note('Eight encounters, one life. Carry your HP between fights, collect perks and defeat the guardian. A knockout or timeout ends your run.'),
      block('record','Best medal  ·  '+(medals[rank]||'None')+'    /    Best score  ·  '+flock.best.toLocaleString()),
      actions);
    controls({hero,waves:[],goal:'Survive eight encounters and defeat the guardian.'});
    mount(block('routePane flockSelect',side,detail),start,true);
  }
  function confirm(save){
    const r=flock.run,dialog=$('flockPrompt');
    if(!r||finished(r)||dialog.open)return;
    $('flockQuestion').textContent=save?'Return to the run map?':'End this run?';
    $('flockNotice').textContent=save?'Resuming restarts this encounter with '+Math.ceil(r.health)+' HP and your opening perks.'+
      (book.status==='saved'?'':' Progress lasts only in this tab.'):
      'You’ll lose this run. Your best score and medals will stay saved.';
    const yes=$('confirmFlock');
    yes.textContent=save?'Return to map':'End run';
    yes.classList.toggle('danger',!save);
    yes.onclick=()=>{
      dialog.close();
      if(!save)book.abandonFlock();
      api.flockMap();
    };
    $('keepFlock').onclick=()=>dialog.close();
    dialog.showModal();
  }
  function banner(r){
    const hp=el('i','');hp.style.width=r.health/maxHealth*100+'%';
    const track=block('flockTrack');
    for(let i=0;i<encounters;i++){
      const route=routes[r.path[i]];
      const dot=el('span','',i===7?symbol('cupIcon'):r.path[i]==='rest'?'+':String(i+1));
      if(route){tint(dot,route.color);dot.title=route.name;}
      if(i<r.index)dot.className='done';
      else if(i===r.index&&r.part!=='lost')dot.className='here';
      else if(i===r.index&&r.part==='lost'&&route)dot.className='fallen';
      track.append(dot);
    }
    return block('flockBanner',block('flockPortrait',image(portrait(r.hero,r.skin))),
      block('flockBird',el('strong','',getBird(r.hero).name),el('span','',Math.ceil(r.health)+' / '+maxHealth+' HP'),block('flockHealth',hp)),
      block('flockPath',label(r.index+' / '+encounters+' cleared'),track),
      block('flockScore',label('Score'),el('strong','',r.score.toLocaleString())),
      block('flockBest',label('Best'),el('strong','',flock.best.toLocaleString())));
  }
  function rack(r){
    const tray=block('flockRack');
    perks.forEach((p,i)=>{
      const n=r.ranks[i];
      const item=tint(block(n?'held':'',symbol(p.icon),el('span','',p.name),el('b','',n+'/3')),p.color);
      item.title=p.effect(n||1)+(n?'':' at rank 1');
      tray.append(item);
    });
    return tray;
  }
  function perkCard(r,id){
    const perk=perks[id],n=r.ranks[id];
    const card=tint(btn(block('flockGlyph',symbol(perk.icon)),()=>{
      if(book.pickFlock(id))map();
    },'flockCard flockPerk'),perk.color);
    card.dataset.perk=id;
    card.append(el('strong','',perk.name),el('span','',perk.effect(n+1)),el('b','flockPrize','Rank '+n+' → '+(n+1)+' / 3'));
    return card;
  }
  async function launch(r){
    const button=$('launchFlock'),end=$('endFlock');
    end.disabled=button.disabled=true;
    button.querySelector('.flockPrize').textContent='Loading…';
    controls(fightPlan(r));
    try{await api.launch(r);}
    catch{
      if(!button.isConnected)return;
      map();api.error('Could not load this encounter. Check your connection and resume.');
    }
  }
  function routeCard(r,key){
    const resume=r.part==='fight',rest=key==='rest',boss=key==='boss',route=routes[key];
    const e=rest?null:flockEncounter(r,key),enemy=e?.enemies[0];
    const stage=e?.stage||'main-forest',arena=boss?e.name:getStage(stage).name;
    const art=block('flockArt',image('thumbs/'+stage+'.png'),
      image(rest?portrait(r.hero,r.skin):portrait(enemy.type,enemy.skinKey)));
    const tag=rest?'Rest stop':boss?'Guardian  ·  '+e.timerFrames/60+'s':getBird(enemy.type).name+'  ·  '+enemy.health+' HP';
    art.append(el('span','',tag));
    const card=tint(btn(art,()=>{
      if(resume){launch(r);return;}
      if(!book.pickFlock(key))return;
      map();
      if(r.part==='fight')launch(r);
    },'flockCard'+(resume||boss?' flockWide':''),resume?'launchFlock':''),route.color);
    card.dataset.route=key;
    const title=boss?e.enemies.map(b=>b.title.replace('Boss: ','')).join(' & '):route.name;
    const detail=rest?'Uses one encounter  ·  No fight or perk':boss?
      arena+'  ·  CPU '+rushCpu(e,enemy)+'  ·  '+rushRules(e):
      arena+'  ·  '+e.timerFrames/60+'s  ·  CPU '+e.cpuLevel;
    const prize=resume?'Resume encounter':rest?'Restore 45 HP':boss?'Fight for your medal':
      route.points+' pts  +  '+route.picks+(route.picks===1?' perk':' perks');
    const copy=block('flockCopy',el('strong','',title),el('span','',detail));
    if(boss)copy.append(note(rushHints[e.rushIndex]));
    else if(resume)copy.append(note('Restart with this encounter’s opening HP and perks.'));
    copy.append(el('b','flockPrize',prize));card.append(copy);
    return card;
  }
  function results(r){
    const n=medal(r),elapsed=clock(r.ticks-r.ticks%60);
    const again=btn('New run',()=>select(),'primary','newFlock');
    const emblem=n?tint(block('flockMedal',el('span','','★')),metal[n]):block('flockLost',symbol('feather'));
    const panel=block('flockResults',emblem,block('flockResultCopy',
      label('Migration results'),heading(n?medals[n]+' medal':'Run ended'),
      el('strong','',r.score.toLocaleString()+' points  ·  '+elapsed),
      note(n?targets:'Choose a fighter to start a new migration.')),again);
    mount(block('flockPage',banner(r),panel,rack(r)),again,true);
  }
  function map(){
    picking=false;
    const r=flock.run;
    controls({hero:r.hero,waves:[],goal:'Survive eight encounters and defeat the guardian.'});
    if(finished(r)){results(r);return;}
    const reward=r.part==='reward',resume=r.part==='fight',last=r.index===encounters-1;
    const title=reward?'Choose a perk':resume?'Resume encounter '+(r.index+1):last?'The Final Ascent':'Choose encounter '+(r.index+1);
    const caption=reward?r.picksRemaining+(r.picksRemaining===1?' pick left':' picks left'):
      resume?'Opening checkpoint':last?'350 points + speed bonus + remaining HP':'Win quickly for a speed bonus';
    const head=block('flockHead',block('',label('The Broken Migration'),heading(title)),el('span','',caption));
    const list=reward?offeredPerks(r).map(id=>perkCard(r,id)):
      (resume?[r.path.at(-1)]:choices(r)).map(route=>routeCard(r,route));
    const cards=block('flockCards',...list);
    const end=btn('End run',()=>confirm(false),'smallBtn danger','endFlock');
    const ally=last&&flockEncounter(r,'boss').allies?.[0];
    const bonus=last?(ally?'Fighting beside '+ally.title.replace('Ally: ',''):'Solo fight')+'  •  One life':
      'Victory  +'+(6+8*r.ranks[5])+' HP  •  Roosts used  '+r.rests+'/2';
    const foot=block('flockFoot',note(bonus+'  •  Defeat or timeout ends the run'),end);
    mount(block('flockPage',banner(r),head,cards,rack(r),foot),list[0],true);
    if(resume)controls(fightPlan(r));
  }
  return {open,back,confirm,refresh(){api.cancelLaunch();if(picking)select(hero);else open();}};
}
