import {birds} from './catalog.js';
export const challengeNames={trial:'Ashfall Trial',cup:'Tournament'};
const opponent=(type,title,health,powerMult,speedMult,skinKey)=>({type,title,health,powerMult,speedMult,skinKey});
const ashfall=(name,announcer,briefing,goal,time,cpuLevel,mutator,twist,enemies,bossFight=false)=>({
  name,announcer,briefing,goal,timerFrames:time*60,cpuLevel,mutator,twist,enemies,bossFight,stage:'main-ashfall-cathedral',stocks:1
});
const stages=[
  ashfall('Geyser Rite','Pyrecaster',
    'The cathedral tests lift before power. Ride the phoenix geysers, hold center altar, and burn through the ember duelist.',
    'Defeat the Ember Duelist',85,5,'turbo-brawl','storm-lifts',
    [opponent('falcon','Ember Duelist: Falcon',118,1.06,1.10,'DUNE_FALCON')]),
  ashfall('Cinder Crosswind','Ashcaller',
    'Two fast wings dive through the smoke lanes. Use held down-special drift and diagonal flame shots to break their rushdown before lava seals the route.',
    'Defeat Cinder Runner and Spark Courier',95,6,'overcharge-brawl','shock-drops',
    [opponent('roadrunner','Cinder Runner',104,1,1.18,'MIRAGE_ROADRUNNER'),opponent('hummingbird','Spark Courier',88,.94,1.24,'SUNFLARE_HUMMINGBIRD')]),
  ashfall('Ashen Mirror','Rebirth Oracle',
    'The trial ends against the Ashen Phoenix. Survive the nova, force the second landing, and prove the rebirth belongs to you.',
    'Defeat Ashen Phoenix through rebirth',110,8,'rage-frenzy','overcharge-fury',
    [opponent('phoenix','Trial Boss: Ashen Phoenix',280,1.27,1.08,'ASHEN_SOVEREIGN_PHOENIX')],true)
];
export function challengePlan(run){
  if(run.mode==='trial')return stages[run.index];
  const rival=birds.find(b=>b.key===run.bracket[1]);
  return {name:['Quarterfinal','Semifinal','Championship'][run.index],
    briefing:'Beat '+rival.name+' to '+(run.index===2?'win the tournament.':'advance. One loss ends your run.'),
    stage:[run.opener??'main-battlefield','main-vibrant-jungle','main-skycliffs'][run.index],
    timerFrames:90*60,cpuLevel:4+run.index*2,stocks:1,enemies:[opponent(rival.key,rival.name,145,1,1)]};
}
export function createChallenge(mode,hero,vault,random=Math.random){
  if(!Object.hasOwn(challengeNames,mode)||!birds.some(b=>b.key===hero))throw Error('Unknown challenge');
  const run={mode,hero:mode==='trial'?'phoenix':hero,part:'fight',index:0,level:'normal',phase:0,echo:0,intensity:5,deaths:0,elapsed:0};
  if(!vault.birds.includes(run.hero))throw Error('Locked fighter');
  if(mode==='cup'){
    run.opener=vault.stages.includes('main-battlefield')?'main-battlefield':'main-forest';
    const list=vault.birds.filter(key=>key!==hero);
    run.bracket=[hero];
    while(run.bracket.length<8)run.bracket.push(list.splice(Math.floor(random()*list.length),1)[0]);
  }
  return run;
}
export function resolveChallenge(d,r,m,random=Math.random){
  const v=d.vault;
  r.elapsed+=m.ticks;
  if(m.winner!==0){
    r.deaths++;
    if(r.mode==='trial'&&r.deaths<3)return;
    r.part='out';
  }else if(r.index===2){
    r.part='done';
    if(r.mode==='trial'){
      r.newSkin=!v.owned.includes('ASHEN_SOVEREIGN_PHOENIX');
      r.payout=v.trials++?160:650;
    }
    else {v.cups++;r.payout=235;}
    d.coins+=r.payout;
  }else{
    r.index++;
    if(r.mode==='cup'){
      const next=[r.hero];
      for(let i=2;i<r.bracket.length;i+=2)next.push(r.bracket[i+Number(random()>=.5)]);
      r.bracket=next;
    }
    return;
  }
  delete v.runs[r.mode];
}
