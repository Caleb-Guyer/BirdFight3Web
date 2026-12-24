import {isRock} from './null-selector.js';
import {birds,stages} from './catalog.js';
import {byKey,skins} from './rewards.js';
import {JavaRandom} from './java-random.js';

export const modes={battle:'Bird Battle',squad:'Squad Strike',bracket:'Roost Bracket'};
export const formats={elimination:'Elimination',relay:'Relay',best:'Best of'};
export const mutators=['Rage Frenzy','Titan Rumble','Overcharge Brawl','Crow Surge','Turbo Brawl'];
const standard={name:'Standard Smash',stocks:3,seconds:150,items:true,interval:8,hazards:true,ultimates:true,
  friendlyFire:false,launch:100,damage:100,wins:1,cpu:5,pool:'all',mutators:false,hp:0,excluded:[]};
export const presets=[
  standard,
  {...standard,name:'Competitive',seconds:120,items:false,hazards:false,wins:3,cpu:7,pool:'main'},
  {...standard,name:'Power-Up Chaos',interval:4,launch:110,damage:110,cpu:6,mutators:true},
  {...standard,name:'Stamina',stocks:1,hp:150},
  {...standard,name:'Launchstorm',stocks:2,seconds:120,launch:200,damage:150}
];
export function newBattles(){
  const slots=['My Rules','Tournament','Party Night'].map((name,i)=>({...presets[i],name,excluded:[]}));
  return {version:1,slots,selected:0,runs:{}};
}
export const rulesFor=(v,i=v.selected)=>presets[i]||v.slots[i-presets.length];
export const timeLabel=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
export const summary=r=>(r.hp?r.hp+' HP · ':'')+r.stocks+(r.stocks===1?' stock':' stocks')+' · '+timeLabel(r.seconds);
export const cleanName=(s,length=24)=>String(s||'').trim().replace(/\s+/g,' ').slice(0,length).trim();
const count=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const unique=list=>new Set(list).size===list.length;
const stageKeys=new Set(stages.map(s=>s.key));
const birdKeys=new Set(birds.map(b=>b.key));
export function validRules(r){
  return !!r&&typeof r.name==='string'&&r.name.length>0&&r.name===cleanName(r.name)&&
    count(r.stocks,1,5)&&count(r.seconds,60,600)&&r.seconds%30===0&&count(r.interval,4,20)&&r.interval%2===0&&
    [r.launch,r.damage].every(x=>count(x,50,200)&&x%10===0)&&(r.hp===0||count(r.hp,50,500)&&r.hp%10===0)&&
    count(r.cpu,1,9)&&count(r.wins,1,5)&&['main','variants','all'].includes(r.pool)&&
    ['items','hazards','ultimates','friendlyFire','mutators'].every(k=>typeof r[k]==='boolean')&&
    Array.isArray(r.excluded)&&unique(r.excluded)&&r.excluded.every(k=>stageKeys.has(k));
}
export function eligible(v,rules){
  return stages.filter(s=>v.stages.includes(s.key)&&!rules.excluded.includes(s.key)&&
    (rules.pool==='all'||s.key.startsWith(rules.pool==='main'?'main-':'variant-')));
}
export const fighterSlot=(key='',cpu=0,team=0,skin='')=>({key,cpu,team,skin,name:''});
export const teamName=i=>'Team '+(i?'B':'A');
export const labelFor=slot=>slot.name||(isRock(slot.key,slot.skin)?'The Null Rock':birds.find(b=>b.key===slot.key)?.name)||'Random';
export const randomSeed=()=>Math.floor(Math.random()*4294967296);
function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function seedOrder(size){
  let order=[0,1];
  while(order.length<size)order=order.flatMap(i=>[i,order.length*2-1-i]);
  return order;
}
function checkLineup(run,vault,resolved){
  const {mode,slots,format,teams,stage,rules}=run;
  if(!Object.hasOwn(modes,mode)||!Array.isArray(slots)||typeof teams!=='boolean'||!validRules(rules))return 'Invalid match settings.';
  if(mode==='battle'?!count(slots.length,2,4):mode==='squad'?![6,10].includes(slots.length)||!Object.hasOwn(formats,format):
    ![4,8,16].includes(slots.length))return 'Invalid lineup size.';
  if(mode!=='battle'&&(teams||rules.wins!==1))return 'Each bout must be a single match.';
  if(stage!==''&&(!vault.stages.includes(stage)||mode!=='battle'&&!stage.startsWith('main-')))return 'Choose an unlocked stage.';
  if(teams&&new Set(slots.map(s=>s.team)).size!==2)return 'Put at least one bird on each team.';
  if(mode==='squad'){
    if(slots.length>vault.birds.length)return 'Unlock '+(slots.length-vault.birds.length)+' more fighters for 5 vs 5. Both squads need different birds.';
    if(!unique(slots.map(s=>s.key).filter(Boolean)))return 'Each bird may only appear once across both squads.';
    if(slots.some((s,i)=>s.cpu!==slots[i<slots.length/2?0:slots.length/2].cpu))return 'Choose one controller per squad.';
  }
  for(const s of slots){
    if((s.key!==''||resolved)&&(!birdKeys.has(s.key)||!vault.birds.includes(s.key)))return 'Choose unlocked fighters.';
    if(s.skin!==''&&(!vault.owned.includes(s.skin)||byKey.get(s.skin)?.bird!==s.key))return 'Choose an owned skin for this fighter.';
    if(!count(s.cpu,0,9)||!count(s.team,0,1)||s.name!==cleanName(s.name,32))return 'Check the fighter settings.';
  }
  return '';
}
// Desktop roster order places Heisenbird next to Opium Bird. The default
// costume participates in every roll, and secret boss codes stay manual.
const roster=birds.map(b=>b.key).filter(k=>k!=='heisenbird');
roster.splice(roster.indexOf('opiumbird')+1,0,'heisenbird');
const costumeOrder={
  pigeon:['PREMIUM_PIGEON','CITY_PIGEON','NOIR_PIGEON','FREEMAN_PIGEON','BEACON_PIGEON','STORM_PIGEON'],
  eagle:['STOCK_PHOTO_EAGLE','SKY_KING_EAGLE'],
  bat:['CLASSIC_SKIN_BAT','UMBRA_BAT','RESONANCE_BAT'],
  titmouse:['CLASSIC_SKIN_TITMOUSE','OLD_SPARROW','CIRCUIT_TITMOUSE']
};
function rollFighters(slots,vault,matchSeed){
  const stream=new JavaRandom(BigInt(matchSeed)^0x5eedb17d5e7bn);
  const pool=roster.filter(k=>vault.birds.includes(k));
  for(const slot of slots)if(!slot.key){
    const key=pool[stream.nextInt(pool.length)];
    const choices=costumeOrder[key]||skins.filter(s=>s.bird===key&&s.key!=='NULL_ROCK_VULTURE').map(s=>s.key);
    const available=['',...choices.filter(k=>vault.owned.includes(k))];
    slot.key=key;slot.skin=available[stream.nextInt(available.length)];
  }
}
export function prepareRun(config,vault,seed=randomSeed()){
  const run=structuredClone(config);
  if(run.mode!=='battle')run.rules.wins=1;
  const error=checkLineup(run,vault,false);
  if(error)throw Error(error);
  if(run.mode==='battle'){
    run.randomSlots=run.slots.map(s=>!s.key);
    rollFighters(run.slots,vault,(seed^0x9e3779b9)>>>0);
  }
  // Existing saves and tapes without this flag retain the old stage draw.
  if(run.mode==='squad'){
    run.desktopDraws=true;
    const stream=new JavaRandom(seed);
    const pool=roster.filter(k=>vault.birds.includes(k)&&!run.slots.some(s=>s.key===k));
    for(const s of run.slots)if(!s.key)s.key=pool.splice(stream.nextInt(pool.length),1)[0];
  }
  if(run.mode==='bracket'){
    const rng=random(seed);
    for(const s of run.slots)if(!s.key)s.key=vault.birds[Math.floor(rng()*vault.birds.length)];
  }
  run.seed=seed;run.history=[];
  run.maps=run.stage?[run.stage]:eligible(vault,run.rules)
    .filter(s=>!run.stageCategory||s.category===run.stageCategory).map(s=>s.key);
  if(!run.maps.length)throw Error('No eligible random stages. Choose a fixed stage or adjust the stage pool.');
  return run;
}
export const checkpointed=run=>run.mode!=='battle'||run.rules.wins>1;
export const roundName=n=>({2:'Final',4:'Semifinals',8:'Quarterfinals',16:'Round of 16'})[n];
// The winner log is the only mutable part of a run. Rebuild the board and
// next bout from it so a reload cannot reshuffle teams or resolve a bye twice.
export function standings(run,legacyOpening=false){
  const {slots,mode,history,format,rules}=run,n=slots.length,size=n/2;
  const wins=Array(n).fill(0),out=[0,0],rounds=[];
  let ids=slots.map((_,i)=>i),champion=null,carry=null;
  if(mode==='squad')ids=[0,size];
  if(mode==='bracket'){ids=seedOrder(n).slice(0,2);rounds.push(seedOrder(n));}
  for(const [i,result] of history.entries()){
    const w=result.winner;
    if(champion!==null||!ids.includes(w)||result.simulated&&!result.developer&&ids.some(i=>!slots[i].cpu))throw Error('Invalid winner');
    if(mode==='bracket'){
      const round=rounds.at(-1);
      if(round.length===2){champion=w;continue;}
      const start=n-round.length;
      const done=i-start+1;
      if(done===round.length/2)rounds.push(history.slice(start,start+done).map(h=>h.winner));
      ids=done===round.length/2?rounds.at(-1).slice(0,2):round.slice(done*2,done*2+2);
    }else if(mode==='squad'){
      const team=Number(w>=size);
      wins[team]++;
      if(format==='best'){
        if(wins[team]>size/2)champion=team;
        out[0]++;out[1]++;
      }else if(++out[1-team]===size)champion=team;
      ids=[out[0],size+out[1]];
      if(format==='elimination')carry=result.simulated?null:{team,stocks:result.stocks,percent:result.percent};
    }else{
      const side=run.teams?slots[w].team:w;
      if(++wins[side]>=rules.wins)champion=side;
    }
  }
  const index=history.length;
  const seed=(run.seed^Math.imul(index+1,0x9e3779b9))>>>0;
  // The standard random stage draw has its own stream, independent of the
  // selected stage's terrain. Squad Strike mixes in completed bouts.
  const count=run.maps.length;
  const pick=count===1?0:mode==='squad'&&run.desktopDraws?
    new JavaRandom(BigInt(run.seed)^BigInt(index)*0x9e3779b97f4a7c15n).nextInt(count):mode==='battle'&&!legacyOpening?
    new JavaRandom(BigInt(seed)^0x6d1f92abc0de73a5n).nextInt(count):Math.floor(random(seed)()*count);
  const stage=run.maps[pick];
  const title=mode==='bracket'?roundName(rounds.at(-1).length):mode==='squad'?'Bout '+(index+1):
    rules.wins>1?'Round '+(index+1):rules.name;
  return {ids:champion===null?ids:[],wins,champion,rounds,carry,out,stage,seed,title,index};
}
export function bout(run,legacyOpening=false){
  const board=standings(run,legacyOpening);
  if(board.champion!==null)throw Error('Event finished');
  return {...board,slots:board.ids.map(i=>run.slots[i]),teams:run.teams,rules:run.rules};
}
export function entrantName(run,id){
  const slot=run.slots[id],name=labelFor(slot);
  if(!run.slots.some((s,i)=>i!==id&&labelFor(s)===name))return name;
  const tag=run.mode==='bracket'?'#':slot.cpu?'C':'P';
  return tag+(id+1)+' '+name;
}
export function championName(run,winner){
  return run.teams||run.mode==='squad'?teamName(winner):entrantName(run,winner);
}
export function seriesScore(run,board=standings(run)){
  const scores=board.wins.slice(0,run.teams?2:run.slots.length);
  return 'First to '+run.rules.wins+'   •   '+scores.join(' – ');
}
export function recordBout(data,run,match,developerPick){
  if(match?.recorded||checkpointed(run)&&data.versus.runs[run.mode]!==run)return false;
  const b=bout(run),simulated=!match;
  let winner;
  const developer=developerPick!==undefined;
  if(developer){
    if(!data.vault.developer||!simulated||!['squad','bracket'].includes(run.mode)||![0,1].includes(developerPick))return false;
    winner=developerPick;
  }else if(simulated){
    if(run.mode==='battle'||b.slots.some(s=>!s.cpu))return false;
    const [a,c]=b.slots.map(s=>s.cpu);
    const draw=run.mode==='squad'&&run.desktopDraws?
      new JavaRandom(BigInt(run.seed)^BigInt(b.index)*0x94d049bb133111ebn).nextDouble():random(b.seed^0x85ebca6b)();
    winner=draw*(a+c)<a?0:1;
  }else{
    if(match.boutIndex!==b.index||match.winner===null||match.run!==run)return false;
    winner=match.winner;match.recorded=true;
  }
  const survivor=match?.birds[winner];
  run.history.push({winner:b.ids[winner],simulated,...(developer?{developer:true}:{}),stocks:survivor?.stocks||1,percent:survivor?.percent||0,
    kos:match?.stats.reduce((s,p)=>s+p.kos,0)||0,damage:match?.stats.reduce((s,p)=>s+p.damage,0)||0});
  const board=standings(run),{champion}=board;
  if(match&&run.mode==='battle'&&run.rules.wins>1){
    match.seriesContinues=champion===null;
    match.caption=seriesScore(run,board);
  }
  if(champion!==null){
    if(checkpointed(run))delete data.versus.runs[run.mode];
    if(run.mode==='squad'&&!run.slots[champion*run.slots.length/2].cpu)data.coins+=100+run.slots.length*15;
    if(run.mode==='bracket'&&!developer&&!run.slots[champion].cpu){
      data.coins+=75+run.slots.length*20;
      data.vault.cups++;
    }
  }
  return true;
}
export function validBattles(v,vault){
  if(v?.version!==1||!count(v.selected,0,7)||!Array.isArray(v.slots)||v.slots.length!==3||!v.slots.every(validRules)||
    !v.runs||typeof v.runs!=='object'||Array.isArray(v.runs))return false;
  for(const [mode,run] of Object.entries(v.runs)){
    if(run.mode!==mode||checkLineup(run,vault,true)||!checkpointed(run)||!count(run.seed,0,4294967295)||
      !Array.isArray(run.maps)||!run.maps.length||!unique(run.maps)||!run.maps.every(k=>vault.stages.includes(k))||
      !Array.isArray(run.history)||run.history.length>16||!run.history.every(h=>count(h.winner,0,run.slots.length-1)&&
        (h.developer===undefined||h.developer===true&&vault.developer===true&&h.simulated&&mode!=='battle')&&
        typeof h.simulated==='boolean'&&count(h.stocks,1,run.rules.stocks)&&Number.isFinite(h.percent)&&h.percent>=0&&
        count(h.damage,0,1e9)&&count(h.kos,0,100)))return false;
    if(standings(run).champion!==null)return false;
  }
  return true;
}
