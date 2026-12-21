import {modes,teamName} from '../battles.js';
import {modeNames} from '../solo-match.js';
import {awards,earned,unclaimed} from '../rewards.js';
import {balanceText} from '../developer.js';
import {feathers} from '../art/palette.js';
import {Color} from '../art/canvas.js';

const bossColors={
  'heisen-blue-sky-engine-boss':'#69E6FF','debt-engine-boss':'#D6A84A','bellkeeper-boss':'#FFD166',
  'seamreaver-boss':'#00E5FF','hollow-maestro-boss':'#FFE082'
};
const owner=b=>(b.cpu?'CPU ':'PLAYER ')+(b.id+1);
const fighter=b=>((b.boss&&b.title)||b.profile.name).toUpperCase();
const hp=b=>b.stocks&&b.hp?Math.max(0,b.hp-b.percent):0;

// winner is a side in solo encounters, a slot in Versus. A later wave
// can have a different opponent in the winning slot than the first.
export function matchSummary(g){
  const {solo,story,teamMode,stats}=g;
  const roster=g.birds.filter(b=>!solo||!b.side||b.wave<=g.wave);
  const score=b=>100*stats[b.id].kos+stats[b.id].damage+Math.trunc(hp(b));
  const placement=(a,b)=>solo&&!story&&g.run.mode!=='classic'?score(b)-score(a):
    b.stocks-a.stocks||(g.rules?.hp?hp(b)-hp(a):a.percent-b.percent)||
    stats[b.id].damage-stats[a.id].damage||stats[a.id].falls-stats[b.id].falls;
  roster.sort(placement);
  const winner=solo?g.winner===0?g.birds[0]:roster.find(b=>b.side&&b.wave===g.wave&&b.stocks)||
    roster.find(b=>b.side&&b.wave===g.wave)||roster.find(b=>b.side):g.birds[g.winner];
  if(winner)roster.unshift(...roster.splice(roster.indexOf(winner),1));
  const hero=story?g.birds[0]:winner||g.birds[0];
  const accent=b=>b.boss&&bossColors[g.e?.style]?Color.web(bossColors[g.e.style]):
    feathers[b.key.toUpperCase()].interpolate(Color.WHITE,.24);
  const title=story?(g.winner===0?'MISSION COMPLETE':'MISSION FAILED'):!winner?"TIME'S UP":
    (teamMode?teamName(winner.side).toUpperCase():owner(winner))+' WINS';
  return {hero,winner,title,accent:accent(hero),
    name:story?g.plan.title.toUpperCase():winner?fighter(hero)+(teamMode?' MVP':''):'NO CONTEST',
    detail:story?(g.winner===0?'OBJECTIVE SECURED':'CHECKPOINT READY'):'',
    heading:story?'Mission results':teamMode?'Team results':'Match results',
    context:(g.online?'Online · ':'')+(solo?modeNames[g.run.mode]:modes[g.run.mode])+'  |  '+g.arena.data.name,
    music:story&&g.winner!==0?'music-defeat.wav':'music-victory.mp3',
    rows:roster.slice(0,6).map((b,i)=>({
      place:['1ST','2ND','3RD','4TH','5TH','6TH'][i],owner:g.slots?.[b.id]?.name||owner(b),
      fighter:fighter(b),accent:accent(b),...stats[b.id],won:teamMode?b.side===winner?.side:b===winner
    }))};
}

export function rewardSummary(data,coins){
  const v=data.vault,pending=unclaimed(v).length;
  const remaining=awards.filter(a=>!earned(v,a));
  const fraction=a=>v.counts[a.id]/a.goal;
  const left=a=>a.goal-v.counts[a.id];
  const next=remaining.sort((a,b)=>fraction(b)-fraction(a)||left(a)-left(b)||a.id-b.id)[0];
  const divisor=next?.id===4?60:next?.id===5?10:1;
  return {
    coins:coins>0?'+'+coins.toLocaleString()+' Bird Coins':'No coin payout',
    balance:balanceText(data),pending,
    goal:next&&{title:next.name,ratio:fraction(next),
      text:Math.floor(v.counts[next.id]/divisor)+' / '+next.goal/divisor+(next.id===4?' s':next.id===5?' HP':'')+
        ' · '+(next.coins?next.coins+' Bird Coins':next.skin?'Skin':next.stage?'Stage':'Fighter')}
  };
}
