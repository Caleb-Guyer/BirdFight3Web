import {birds} from './catalog.js';
import {rush} from './episodes.js';
import {skins} from './reward-catalog.js';

export const encounters=8, maxHealth=112;
export const perks=[
  {name:'Honed Talons',icon:'talons',color:'#ffab91',effect:n=>'+'+12*n+'% damage'},
  {name:'Iron Feathers',icon:'guard',color:'#90caf9',effect:n=>[0,13,23,31][n]+'% less damage taken'},
  {name:'Tailwind',icon:'wind',color:'#80deea',effect:n=>'+'+8*n+'% movement speed'},
  {name:'Quick Talons',icon:'quicken',color:'#ce93d8',effect:n=>'+'+15*n+'% cooldown recovery'},
  {name:'Inner Fire',icon:'spirit',color:'#ffd54f',effect:n=>'+'+20*n+'% ultimate charge'},
  {name:'Field Medicine',icon:'medic',color:'#a5d6a7',effect:n=>'+'+8*n+' HP after each victory'}
];
export const routes={
  safe:{name:'Sheltered Passage',color:'#4fc3f7',points:100,picks:1},
  elite:{name:'Storm Front',color:'#ff8a65',points:250,picks:2},
  rest:{name:'Recovery Roost',color:'#80cbc4',points:0,picks:0},
  boss:{name:'The Final Ascent',color:'#ffd54f',points:350,picks:0}
};
export const medals=['','Bronze','Silver','Gold'];
const opponents=['pigeon','turkey','goose','falcon','eagle','pelican','bat','roadrunner'];
const arenas=['main-forest','main-city','main-battlefield','main-skycliffs'];
// Desktop map coordinates. Battlefield uses the web game's shorter island.
const caches=[[1600,1580,'health'],[3000,1440,'speed'],[4400,1580,'health']];
const twists={
  1:{items:[[2000,1580,'titan'],[3000,1420,'overcharge'],[4000,1580,'titan']]},
  2:{items:caches},
  4:{items:[[2200,1200,'vine-grapple'],[3800,1200,'vine-grapple']],nectar:[[1200,1500,true],[4700,1500,true]]}
};
const roundLimit=240*60;
export const newFlock=()=>({version:1,run:null,best:0,medals:{}});
export const finished=r=>r.part==='won'||r.part==='lost';
export const medal=r=>r.part!=='won'?0:r.score>=1550?3:r.score>=1100?2:1;
export function recordFlock(flock){
  const r=flock.run;
  if(r?.part!=='won')return;
  flock.best=Math.max(flock.best,r.score);
  flock.medals[r.hero]=Math.max(flock.medals[r.hero]||0,medal(r));
}
export function createFlock(vault,hero,seed=crypto.getRandomValues(new BigInt64Array(1))[0]){
  if(!vault.birds.includes(hero))throw Error('Locked fighter');
  return {mode:'flock',hero,skin:vault.gear[0][hero]||null,seed:BigInt.asIntN(64,BigInt(seed)).toString(),
    part:'route',index:0,health:maxHealth,score:0,ticks:0,rests:0,path:[],ranks:perks.map(()=>0),picksRemaining:0};
}

// Separate java.util.Random streams for previews, the guardian and each draft.
// Keep the signed long as decimal text so JSON round trips do not lose bits.
function randomInt(seed){
  const mask=(1n<<48n)-1n,mult=0x5deece66dn;
  let state=(seed^mult)&mask;
  return bound=>{
    let bits;
    do{
      state=(state*mult+11n)&mask;
      bits=Number(state>>17n);
      if((bound&(bound-1))===0)return Math.floor(bound*bits/0x80000000);
    }while(bits-bits%bound+bound-1>=0x80000000);
    return bits%bound;
  };
}
function encounterSeed(r,route){
  const ordinal=Object.keys(routes).indexOf(route);
  return BigInt.asIntN(64,BigInt(r.seed)^(0x9e3779b97f4a7c15n*BigInt(r.index+1))^(BigInt(ordinal)*0x45d9f3bn));
}
export const combatSeed=r=>Number(BigInt.asUintN(32,encounterSeed(r,r.path.at(-1))));
export function flockEncounter(r,route=r.path.at(-1)){
  if(route==='boss'){
    const rushIndex=[1,2,4][randomInt(BigInt(r.seed)^0x426f7373n)(3)];
    return {...rush[rushIndex],...twists[rushIndex],rushIndex};
  }
  if(route!=='safe'&&route!=='elite')throw Error('Choose a combat route first');
  const next=randomInt(encounterSeed(r,route)),elite=route==='elite',i=r.index;
  const type=opponents[next(opponents.length)],name=birds.find(b=>b.key===type).name;
  const stage=arenas[next(arenas.length)];
  return {name:routes[route].name,announcer:'Wayfinder',
    briefing:'Win before time runs out. Your remaining health carries into the next encounter.',
    stage,mutator:'none',twist:'medic-cache',timerFrames:120*60,
    items:stage==='main-battlefield'?[[2560,2260,'health'],[3000,2040,'speed'],[3440,2260,'health']]:caches,
    allies:[],enemies:[{type,title:(elite?'Elite: ':'Rival: ')+name,health:elite?115+10*i:80+6*i,
      powerMult:(elite?.98:.75)+.03*i,speedMult:elite?1.06:.96}],
    cpuLevel:elite?6+Math.floor(i/4):4+Math.floor(i/3),bossFight:false};
}
export function choices(r){
  if(r.part!=='route')return [];
  if(r.index===encounters-1)return ['boss'];
  return r.index>0&&r.rests<2?['safe','elite','rest']:['safe','elite'];
}
export function chooseRoute(r,route){
  if(!choices(r).includes(route))return false;
  r.path.push(route);
  if(route==='rest'){
    r.health=Math.min(maxHealth,r.health+45);r.rests++;r.index++;
  }else r.part='fight';
  return true;
}
export function finishBattle(r,won,health,ticks){
  if(r.part!=='fight')return false;
  const elapsed=Math.min(roundLimit,Math.max(0,Math.trunc(ticks)||0));
  r.ticks+=elapsed;
  r.health=Number.isFinite(health)?Math.max(0,Math.min(maxHealth,health)):0;
  if(!won||!r.health){r.part='lost';return true;}
  const route=routes[r.path.at(-1)];
  r.score+=route.points+Math.max(0,60-Math.floor(elapsed/60));
  if(++r.index===encounters){
    r.score+=Math.round(r.health);r.part='won';
  }else{
    r.health=Math.min(maxHealth,r.health+6+8*r.ranks[5]);
    r.picksRemaining=route.picks;r.part='reward';
  }
  return true;
}
export function offeredPerks(r){
  if(r.part!=='reward')return [];
  const made=routes[r.path.at(-1)].picks-r.picksRemaining;
  const next=randomInt(BigInt(r.seed)^(0x5045524bn*BigInt(r.index))^(7919n*BigInt(made)));
  const pool=perks.map((_,i)=>i).filter(i=>r.ranks[i]<3);
  for(let i=pool.length-1;i>0;i--){
    const j=next(i+1);
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool.slice(0,3);
}
export function choosePerk(r,id){
  if(!offeredPerks(r).includes(id))return false;
  r.ranks[id]++;
  if(!--r.picksRemaining)r.part='route';
  return true;
}
export function boosts([talons,guard,wind,quicken,spirit]){
  return {dealt:1+.12*talons,taken:1/(1+.15*guard),speed:1+.08*wind,rate:1+.15*quicken,ult:1+.2*spirit};
}
const sizes={
  'Boss: Ashen Phoenix':[1.05,1.03,1.01],'Ally: Umbra Bat':[1.02,1.04,1.05],
  'Boss: Titan Pelican':[1.22,1.04,.96],'Boss: Carrion Regent':[1.14,1.05,1.01],
  'Boss: Opium Seer':[1.04,1.04,1.04]
};
export function prepareFighter(b,f,run,cpuLevel){
  if(b.id===0){
    b.skinKey=run.skin;b.hp=maxHealth;b.percent=maxHealth-run.health;b.size=1;
    const mods=boosts(run.ranks);
    b.flockGuard=mods.taken;
    mods.dealt*=1.05;mods.speed*=1.04;
    for(const key in mods)b.profile[key]*=mods[key];
  }else{
    const [size,power,speed]=sizes[f.title]||[1,1,1];
    b.hp=f.health;b.cpu=f.cpuLevel||cpuLevel;b.size=size;
    b.profile.dealt*=power*f.powerMult;
    b.profile.speed*=speed*f.speedMult;
  }
}

const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
function validRun(r,vault){
  if(r?.mode!=='flock'||!vault.birds.includes(r.hero)||!['route','fight','reward','won','lost'].includes(r.part)||
    typeof r.seed!=='string'||! /^-?\d{1,19}$/.test(r.seed)||BigInt.asIntN(64,BigInt(r.seed)).toString()!==r.seed||
    r.skin!==null&&(!vault.owned.includes(r.skin)||!skins.some(s=>s.key===r.skin&&s.bird===r.hero)))return false;
  if(!bounded(r.index,encounters)||(r.index===encounters)!==(r.part==='won')||
    !Number.isFinite(r.health)||r.health<0||r.health>maxHealth||(!r.health&&r.part!=='lost')||
    !bounded(r.ticks,encounters*roundLimit)||!bounded(r.score,5000)||!bounded(r.rests,2)||
    !Array.isArray(r.ranks)||r.ranks.length!==perks.length||r.ranks.some(n=>!bounded(n,3))||
    !bounded(r.picksRemaining,2)||!Array.isArray(r.path)||r.path.length>encounters)return false;
  const pending=r.path.length===r.index+1,last=r.path.at(-1);
  if(r.path.some((k,i)=>typeof k!=='string'||!Object.hasOwn(routes,k)||(i===encounters-1)!==(k==='boss')||(!i&&k==='rest'))||
    r.rests!==r.path.filter(k=>k==='rest').length||(!pending&&r.path.length!==r.index)||
    pending&&(last==='rest'||!['fight','lost'].includes(r.part))||!pending&&r.part==='fight')return false;
  // Abandoning a run can leave either a battle or a draft unresolved.
  if(r.picksRemaining){
    if(pending||!last||r.picksRemaining>routes[last].picks||!['reward','lost'].includes(r.part))return false;
  }else if(r.part==='reward')return false;
  const picks=r.path.slice(0,r.index).reduce((n,k)=>n+routes[k].picks,0);
  return picks===r.ranks.reduce((n,k)=>n+k,0)+r.picksRemaining;
}
// A damaged checkpoint should not erase medals or invalidate the other modes.
export function restoreFlock(saved,vault){
  const flock=newFlock();
  if(saved?.version!==1)return flock;
  if(bounded(saved.best,5000))flock.best=saved.best;
  for(const {key} of birds){
    const rank=saved.medals?.[key];
    if(rank&&bounded(rank,3))flock.medals[key]=rank;
  }
  if(validRun(saved.run,vault))flock.run=saved.run;
  recordFlock(flock);
  return flock;
}
