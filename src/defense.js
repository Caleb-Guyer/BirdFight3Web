import { bodyScale } from './hitboxes.js';
import { LEFT, RIGHT, UP, DOWN, ATTACK, GRAB, SPECIAL, AIM_DOWN, AIM_UP,
  clamp, start, release, meter } from './match.js';
import { normal, landNormal, scaledCombat } from './combat.js';

const evasion={spot:[18,2,10],roll:[24,3,14],air:[22,3,16]};
export function dodge(g,b,kind,x=0,y=0,getup=false){
  const [frames,delay,window]=evasion[kind],penalty=getup?0:b.dodgeStale;
  const m=start(b,'dodge',frames+penalty*2,{kind,x,y,delay:delay+Math.floor(penalty/2),
    window:Math.max(4,window-penalty),getup});
  b.tumble=b.meteor=b.buffer=b.invuln=b.shieldTap=b.tech=0;
  if(!getup){
    b.dodgeWait=28+2*penalty;b.dodgeStale=Math.min(5,penalty+1);b.dodgeDecay=120;
  }
  if(x)b.facing=Math.sign(x);
  if(kind==='air'){
    b.airDodge=false;
    const length=Math.hypot(x,y);
    if(length){m.x*=8.6/length;m.y*=8.6/length;}
    if(!x)b.vx*=.35;
    if(!y)b.vy=Math.min(b.vy*.35,1.25);
  }else if(kind==='spot')b.vx*=.35;
  moveDodge(b,m);
  g.emit('dash',b);
}
export function moveDodge(b,m){
  if(m.t>=m.duration){release(b);return;}
  if(m.t===m.delay)b.invuln=Math.max(b.invuln,m.window);
  if(m.kind==='roll')b.vx=m.x*Math.max(10.5,b.profile.speed*1.18);
  else if(m.kind==='spot')b.vx*=.48;
  else if((m.x||m.y)&&m.t<=7){if(m.x)b.vx=m.x;if(m.y)b.vy=m.y;}
  else {b.vx*=.90;if(!m.x&&!m.y&&b.invuln)b.vy=Math.min(b.vy,1.25);}
}
export function defenseInput(g,b,mask,pressed,dir){
  if(b.dodgeWait||b.jump||b.shieldStun||!(mask&DOWN))return false;
  if(b.floor&&b.guarding){
    if(pressed&GRAB)dodge(g,b,'spot');
    else if(dir&&pressed&(LEFT|RIGHT))dodge(g,b,'roll',dir);
    else return false;
  }else if(!b.floor&&b.airDodge&&pressed&DOWN&&!b.tech&&!(b.buffer&(ATTACK|SPECIAL|GRAB))){
    dodge(g,b,'air',dir,Number(!!(mask&AIM_DOWN))-Number(!!(mask&(UP|AIM_UP))));
  }else return false;
  return true;
}
export function defenseTick(b,pressed){
  for(const key of ['dodgeWait','shieldStun','shieldWait','tech','tumble','meteor','regrab']){
    if(b[key]>0)b[key]--;
  }
  if(b.dodgeDecay&&!--b.dodgeDecay&&--b.dodgeStale)b.dodgeDecay=90;
  b.shieldHold=clamp(b.shieldHold+(b.guarding?.0085:-.05),0,1);
  if(!b.guarding&&!b.regen)b.shield=Math.min(60,b.shield+.12);
  if(!b.floor&&(b.stun||b.tumble)&&pressed&DOWN)b.tech=10;
}
export function guard(g,b,down){
  if(down&&b.floor&&!b.jump&&!b.shieldWait&&b.shield>0){
    b.guarding=true;b.dash=b.parry=0;
    b.shield-=.06;b.regen=60;
    if(b.shield<=0)g.breakShield(b);
  }else if(b.guarding){
    b.guarding=false;
    if(!down&&b.floor){b.parry=3;b.shieldWait=10;}
  }
}
export function shieldScale(b){
  return Math.max(.34,(.52+.48*b.shield/60)*(1-.26*b.shieldHold));
}
export function block(g,b,o,damage,force,dir){
  if(o.parry){
    g.sounds.playShieldImpactSfx(damage,true);
    g.addToKillFeed(o.profile.name+' PARRIED '+(b?.profile.name||'the hit')+'!');
    g.emit('parry',o);meter(o,12);
    if(b&&Math.abs(o.x-b.x)<175){release(b);b.stun=3;b.vx=-dir*4;}
    o.parry=0;g.freeze=Math.max(g.freeze,4);return true;
  }
  if(!o.guarding)return false;
  const size=bodyScale(o);
  if(o.shield<60*.38){
    const height=(80*size+58*(o.size||1))*shieldScale(o);
    const dy=b?clamp(b.y-40*bodyScale(b)-o.y+40*size,-37.6*size,37.6*size):0;
    if(Math.hypot(35.2*size/(height*.38),dy/(height*.5))>1)return false;
  }
  g.sounds.playShieldImpactSfx(damage,false);
  o.shield-=1.8+.78*damage;o.regen=60;
  o.shieldStun=Math.ceil(6+.30*damage+5*(1-o.shield/60));
  o.vx=dir*force*.38;g.emit('block',o);
  if(o.shield<=0)g.breakShield(o);
  return true;
}
export function wake(g,b,pressed,dir){
  b.buffer=0;b.vx*=.8;
  if(pressed&ATTACK&&!b.cooldown.attack){
    b.vx=b.vy=0;normal(g,b,'GETUP_ATTACK');b.invuln=8;
  }else if(pressed&UP){b.vx*=.35;b.jump=3;b.shortHop=false;}
  else if(dir)dodge(g,b,'roll',dir,0,true);
  else if(pressed&DOWN||!--b.downed)dodge(g,b,'spot',0,0,true);
  else return;
  b.locks=b.downed=0;
}
export function landing(g,b,speed){
  b.regrabs=0;b.airDodge=true;
  landNormal(b);
  if(b.move?.kind==='air'&&b.move.type==='dodge'){release(b,10);b.invuln=0;}
  if(scaledCombat(g)&&(b.stun||b.tumble)&&speed>=7){
    b.stun=b.tumble=b.meteor=b.jump=b.buffer=0;
    release(b);
    if(b.tech){
      const dir=Number(!!(b.last&RIGHT))-Number(!!(b.last&LEFT));
      dodge(g,b,dir?'roll':'spot',dir);g.emit('call',b,'TECH');
    }else{
      b.downed=34;b.locks=0;b.vx*=.18;
    }
  }
  b.tumble=b.meteor=b.tech=0;
}
// Sweep the body's leading edge. One-way platforms remain passable during
// ordinary movement. Only a launched fighter can bounce or tech here.
export function techSurface(g,b,oldX,oldY){
  if(!(b.tumble||b.stun)||!scaledCombat(g))return;
  const r=40*bodyScale(b);
  for(const p of g.arena.floors){
    if(p.h<24||p.swing)continue;
    const right=b.vx>0,edge=right?p.left-r:p.right+r;
    const wall=Math.abs(b.vx)>=6.5&&b.y>p.y&&b.y-2*r<p.y+p.h&&
      (right?oldX<=edge&&b.x>=edge:oldX>=edge&&b.x<=edge);
    const bottom=p.y+p.h+2*r;
    const ceiling=p.h>=50&&p.right-p.left>=60&&b.vy<=-6.5&&b.x+r>p.left&&b.x-r<p.right&&
      oldY>=bottom&&b.y<=bottom;
    if(!wall&&!ceiling)continue;
    if(wall)b.x=edge;else b.y=bottom;
    if(b.tech){
      b.stun=b.tumble=b.meteor=b.tech=0;b.invuln=12;b.dodgeWait=14;b.ledgeLock=14;
      if(wall){b.vx=0;b.vy=Math.min(b.vy*.35,1.4);}
      else {b.vy=0;b.vx*=.72;}
      g.emit('call',b,'TECH');
    }else if(wall){b.vx*=-.55;b.vy*=.88;}
    else {b.vy*=-.55;b.vx*=.88;}
    return;
  }
}
function protection(b,n){
  return Math.round(n*([1,.8,.5][b.regrabs-1]||0));
}
function leave(b,lock=24){
  b.ledge=0;b.ledgeLock=lock;b.ledgeAction=null;b.edge=null;b.invuln=0;
}
export function catchEdge(g,b){
  for(const o of g.birds)if(o!==b&&o.ledge&&o.edge===b.edge&&o.ledgeSide===b.ledgeSide){
    leave(o,36);o.vx=5*o.ledgeSide;o.vy=-5;
  }
  b.vx=b.vy=b.tumble=b.meteor=b.buffer=b.invuln=0;
  b.regrabs++;b.ledge=180;b.facing=-b.ledgeSide;b.airDodge=true;
}
const delays={jump:5,attack:8,roll:9,climb:7,drop:2};
export function ledgeTick(g,b,mask,dir){
  b.buffer=0;
  const into=-b.ledgeSide,p=b.edge;
  if(--b.ledge===178)b.invuln=protection(b,18);
  if(b.ledge>170)return;
  if(!b.ledgeAction){
    const option=mask&UP?'jump':mask&(ATTACK|SPECIAL|GRAB)?'attack':mask&DOWN?'roll':
      dir===into?'climb':dir||!b.ledge?'drop':null;
    if(!option)return;
    b.ledgeAction=option;b.ledgeDelay=delays[option];
    b.ledge=Math.max(b.ledge,b.ledgeDelay+1);
    return;
  }
  if(--b.ledgeDelay)return;
  const option=b.ledgeAction;
  leave(b);
  if(option==='drop'||!p){b.vx=-into*3;b.vy=2;return;}
  if(option==='jump'){
    b.vx=into*Math.max(6.2,b.profile.speed*1.55);b.vy=-Math.max(9.5,b.profile.jump*.82);
    g.emit('jump',b);return;
  }
  const roll=option==='roll',width=80*bodyScale(b);
  const inset=Math.min((p.right-p.left)/2,width*.5+(roll?Math.max(48,width*.72):Math.max(12,width*.16)));
  b.x=into>0?p.left+inset:p.right-inset;b.y=p.y;b.floor=p;
  b.vx=into*(roll?7.8:2.8);b.vy=0;b.facing=into;
  b.invuln=protection(b,roll?14:8);b.regrabs=0;
  if(option==='attack')normal(g,b,'LEDGE_ATTACK');
}
