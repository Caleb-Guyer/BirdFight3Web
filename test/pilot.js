import { ATTACK, UP, RIGHT, LEFT, SPECIAL, DOWN, GRAB } from '../src/match.js';

// Deterministic player input for full playthroughs. Strategies release tilts
// promptly, vary stale moves, and use the game's recovery AI offstage.
export const tilt={range:145},jab={range:145,jab:true,charge:3},special={range:145,special:true,charge:6};
export const close={range:100},rush={range:165,charge:18,approach:280};
export const daily={...jab,range:100,charge:6};
export function drive(m,b,t,style=tilt){
  const {range,charge=0,approach=540}=style;
  const target=m.target(b),dx=target.x-b.x,dy=target.y-b.y,d=Math.abs(dx);
  const dir=dx>0?RIGHT:LEFT,home=b.x>m.arena.center?LEFT:RIGHT;
  const support=b.floor||m.arena.surface(b.x,b.y);
  if(b.held)return t%2?ATTACK:UP;
  if(b.downed)return d<140?ATTACK:home;
  if(b.ledge)return UP|home;
  if(!support||b.y>m.arena.bottom+5)return m.cpu(b,target);
  if(b.move?.type==='hold')return dir;
  if(b.move?.type==='aim')return 0;
  if(b.stun)return home|(b.vy>5&&support.y-b.y<50?DOWN:0);
  if(b.jump)return dir|UP;
  if(b.ult>=100&&d<380)return b.last&SPECIAL?0:SPECIAL;
  if(b.move?.type==='windup')return 0;
  if(b.move?.type==='charge'||b.move?.type==='focus')return b.move.t<charge?SPECIAL:0;
  if(b.move||b.lag)return d>range?dir:0;
  if(b.floor&&dy< -95&&t%26<4)return dir|UP;
  if(!b.floor&&dy< -180&&b.double)return dir|UP;
  if(b.floor&&d>200&&!m.arena.surface(b.x+Math.sign(dx)*90,b.y))return dir|UP;
  if(b.last&(ATTACK|SPECIAL|GRAB))return d>range?dir:0;
  if(target.guarding&&d<104)return dir|GRAB;
  if(d>range){
    if(d<approach&&Math.abs(dy)<95&&!b.cooldown.side)return dir|SPECIAL;
    return dir;
  }
  if(style.special&&!b.cooldown.neutral&&b.facing===Math.sign(dx))return SPECIAL;
  if(!b.cooldown.attack)return (style.jab&&d<120&&b.facing===Math.sign(dx)?0:dir)|ATTACK;
  if(!b.cooldown.side)return dir|SPECIAL;
  if(!b.cooldown.neutral&&b.facing===Math.sign(dx))return SPECIAL;
  return d<70?0:dir;
}
