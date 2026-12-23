import {birds,stages} from './catalog.js';
import {skins} from './reward-catalog.js';
import {templates} from './daily-routes.js';
import {randomInt} from './java-random.js';

export const firstClear=180, dailyRounds=5, dailyLives=3;
const seedStep=0x94d049bb133111ebn;
const prefixes=['Tempest','Neon','Iron','Night','Solar','Ghost','Abyss','Prism'];
const suffixes=['Circuit','Dynasty','Gauntlet','Arc','Protocol','Crown','Storm','Orbit'];
const bossSkins={
  pigeon:'BEACON_PIGEON',eagle:'SKY_KING_EAGLE',phoenix:'NOVA_PHOENIX',falcon:'DUNE_FALCON',
  penguin:'MINT_PENGUIN',titmouse:'CIRCUIT_TITMOUSE',razorbill:'PRISM_RAZORBILL',pelican:'AURORA_PELICAN',
  hummingbird:'SUNFLARE_HUMMINGBIRD',shoebill:'GLACIER_SHOEBILL',vulture:'TIDE_VULTURE',
  mockingbird:'ECLIPSE_MOCKINGBIRD',bat:'UMBRA_BAT',rooster:'SUNFORGE_ROOSTER'
};
// Catalog order matches BirdType and MapType ordinals, unlike the order a
// profile collected the cards in. Alternate layouts never enter the map pool.
const roster=birds.map(b=>b.key),maps=stages.map(s=>s.key).filter(key=>key.startsWith('main-'));
const pad=n=>String(n).padStart(2,'0');
export function localDay(now=new Date()){
  return now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate());
}
function validDay(day){
  if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day))return false;
  const date=new Date(day);
  return Number.isFinite(+date)&&date.toISOString().slice(0,10)===day;
}
function seedFor(day,hero){
  // Parse the local calendar label as UTC only to obtain LocalDate.toEpochDay().
  const epoch=BigInt(Date.parse(day)/86400000),ordinal=BigInt(roster.indexOf(hero)+1);
  return BigInt.asUintN(64,(epoch*0x9e3779b97f4a7c15n)^(ordinal*0xbf58476d1ce4e5b9n)^0x6a09e667f3bcc909n);
}
// Keep the signed Java long through reseeding. Two rounds can share the low
// 32 bits while producing different fights and hazard layouts.
export const roundSeed=r=>BigInt.asIntN(64,seedFor(r.day,r.hero)^(BigInt(r.index+1)*seedStep));
export const ruleLabel=s=>s.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
export const newDaily=()=>({version:1,days:{},run:null,last:'pigeon'});
export function createDaily(vault,hero,day=localDay()){
  if(!validDay(day)||!vault.birds.includes(hero))throw Error('Invalid date or locked fighter');
  return {mode:'daily',day,hero,skin:vault.gear[0][hero]||null,part:'fight',index:0,deaths:0,elapsed:0,
    level:'normal',phase:0,echo:0,birds:roster.filter(b=>vault.birds.includes(b)),stages:maps.filter(s=>vault.stages.includes(s))};
}
export function dailyPlan(r){
  const seed=seedFor(r.day,r.hero),code=randomInt(seed^seedStep),next=randomInt(seed);
  const name=prefixes[code(prefixes.length)]+' '+suffixes[code(suffixes.length)];
  // Each pool has its own history. Once exhausted the desktop code keeps
  // the used set and only avoids the last choice, except for fighters.
  function picker(avoidLast=true){
    const used=new Set();let last;
    return options=>{
      let pool=options.filter(k=>!used.has(k));
      if(!pool.length)pool=options;
      if(avoidLast&&pool.length>1)pool=pool.filter(k=>k!==last);
      last=pool[next(pool.length)];used.add(last);return last;
    };
  }
  const enemy=picker(false),stage=picker(),mutator=picker(),twist=picker();
  const pool=r.birds.filter(k=>k!==r.hero);
  const rival=()=>pool.length?enemy(pool):'pigeon';
  function fighter(type,[role,health,powerMult,speedMult,cpuLevel=0]){
    const title=role+': '+birds[roster.indexOf(type)].name;
    const skinKey=role==='Boss'?(bossSkins[type]||'CLASSIC_SKIN_'+type.toUpperCase()):null;
    return {type,title,health,powerMult,speedMult,skinKey,cpuLevel};
  }
  const rounds=[];
  for(let i=0;i<dailyRounds;i++){
    // The finale draws its two leaders before the coin toss, then draws
    // either a wingmate or a third enemy. The earlier rounds draw allies first.
    const final=i===dailyRounds-1;
    const leaders=final?[rival(),rival()]:[];
    const t=templates[final?12+(next(2)?0:1):i*3+next(3)];
    const allies=t.allies.map(f=>fighter(rival(),f));
    const enemies=t.enemies.map((f,j)=>fighter(leaders[j]||rival(),f));
    rounds.push({name:t.name,announcer:t.announcer,briefing:t.briefing,allies,enemies,
      stage:stage(r.stages.length?r.stages:['main-forest']),mutator:mutator(t.mutators),twist:twist(t.twists),
      timerFrames:t.time*60,bossFight:!!t.bossFight,cpuLevel:5});
  }
  return {day:r.day,seed:seed.toString(16).toUpperCase(),name,rounds};
}
export function dailyEncounter(r){return dailyPlan(r).rounds[r.index];}
export const dailyWinCoins=e=>100+10*(1+e.allies.length+e.enemies.length);
export function resolveDaily(d,r,m){
  const bucket=d.daily,won=m.winner===0;
  r.elapsed+=m.ticks;
  if(won)r.index++;
  else if(++r.deaths>=dailyLives)r.part='out';

  // The daily score is the number of encounters cleared. An equal score
  // keeps the first bird to reach it, even after starting another route.
  if(r.index){
    const result=bucket.days[r.day]??={best:0,bestBird:null,bonusBird:null};
    if(r.index>result.best){result.best=r.index;result.bestBird=r.hero;}
    if(r.index===dailyRounds){
      r.part='done';r.payout=0;
      if(!result.bonusBird){
        result.bonusBird=r.hero;
        d.coins+=firstClear;m.coinsWon+=firstClear;r.payout=firstClear;
      }
    }
  }
  if(r.part!=='fight')bucket.run=null;
}

const between=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
function validPool(pool,order,owned){
  return Array.isArray(pool)&&pool.length>0&&pool.length<=order.length&&pool.every((k,i)=>
    owned.includes(k)&&order.indexOf(k)>(i?order.indexOf(pool[i-1]):-1));
}
function validRun(r,vault){
  return r?.mode==='daily'&&validDay(r.day)&&r.part==='fight'&&r.level==='normal'&&
    between(r.index,dailyRounds-1)&&between(r.deaths,dailyLives-1)&&between(r.elapsed,1e10)&&
    r.phase===0&&r.echo===0&&validPool(r.birds,roster,vault.birds)&&validPool(r.stages,maps,vault.stages)&&
    r.birds.includes(r.hero)&&(r.skin===null||vault.owned.includes(r.skin)&&skins.some(s=>s.key===r.skin&&s.bird===r.hero));
}
export function restoreDaily(saved,vault){
  const daily=newDaily();
  if(saved?.version!==1)return daily;
  if(vault.birds.includes(saved.last))daily.last=saved.last;
  if(validRun(saved.run,vault))daily.run=saved.run;
  for(const [day,entry] of Object.entries(saved.days||{})){
    if(!validDay(day)||!entry)continue;
    // Keep the claim even if another field in today's record was damaged.
    const bonusBird=roster.includes(entry.bonusBird)?entry.bonusBird:null;
    const best=bonusBird?dailyRounds:between(entry.best,dailyRounds)?entry.best:0;
    const bestBird=best&&roster.includes(entry.bestBird)?entry.bestBird:bonusBird;
    if(bestBird)daily.days[day]={best,bestBird,bonusBird:best===dailyRounds?bonusBird||bestBird:null};
  }
  return daily;
}
