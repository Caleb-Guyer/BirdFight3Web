import {birds} from './catalog.js';

const roster=new Set(birds.map(b=>b.key));
const fields=['appearances','wins','damage','kos','frames'];
const empty=()=>({appearances:0,wins:0,damage:0,kos:0,frames:0});
export function validRecords(records){
  return records&&typeof records==='object'&&!Array.isArray(records)&&
    Object.entries(records).every(([key,r])=>roster.has(key)&&r&&
      fields.every(f=>Number.isSafeInteger(r[f])&&r[f]>=0)&&r.wins<=r.appearances);
}

// Solo reports a side. An ally can finish a fight after the hero falls.
export function winningFighter(match,slots=match.birds){
  if(!match.solo)return slots[match.winner];
  return slots.find(b=>b.side===match.winner&&b.stocks)||slots.find(b=>b.side===match.winner);
}

// Called once from the same completed-match transaction as rewards. Desktop
// counts each participating slot, even CPU and mirror picks, and one winner.
export function recordFighters(vault,match){
  if(match.training||match.flockRun||match.story||match.journey||match.escape||match.duel||
    ['story','adventure','episodes','flock'].includes(match.run?.mode)||
    !Number.isInteger(match.winner)||!match.birds||!match.stats||!Number.isSafeInteger(match.ticks))return false;
  const slots=match.birds.filter(b=>!b.classicTarget&&roster.has(b.key)&&!(match.solo&&b.side&&b.wave>match.wave));
  const winner=winningFighter(match,slots);
  for(const bird of slots){
    const row=vault.fighters[bird.key]??=empty(),stats=match.stats[bird.id];
    const add=(k,n)=>row[k]=Math.min(Number.MAX_SAFE_INTEGER,row[k]+Math.max(0,Math.round(n||0)));
    add('appearances',1);add('wins',Number(bird===winner));
    add('damage',stats?.damage);add('kos',stats?.kos);add('frames',match.ticks);
  }
  return slots.length>0;
}

export function arenaTime(frames){
  const seconds=Math.floor(frames/60),minutes=Math.floor(seconds/60);
  if(minutes>=60)return Math.floor(minutes/60)+'h '+minutes%60+'m';
  return (minutes?minutes+'m ':'')+seconds%60+'s';
}
export function fighterProgress(data,skins,drill,done,bird){
  const {vault,classic}=data,keys=skins.filter(s=>s.bird===bird.key);
  const r=vault.fighters[bird.key]||empty();
  return {...r,unlocked:vault.birds.includes(bird.key),classic:!!classic.records[bird.key]?.clears,
    drill:done.has(drill?.id),skins:keys.filter(s=>vault.owned.includes(s.key)).length,total:keys.length,
    rate:r.appearances?Math.round(r.wins*100/r.appearances)+'%':'—',time:arenaTime(r.frames)};
}
