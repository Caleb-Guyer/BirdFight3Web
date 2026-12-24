import {projectLaunch} from './finishers.js';
import {diagnostics} from './diagnostics.js';
import {world} from './specials/world.js';
import {influenceMask,presets} from './cpu.js';
import {attackDrift} from './movement.js';
import { bodyScale, normalBox, overlaps } from './hitboxes.js';
import { normals } from './normal-data.js';
import { LEFT, RIGHT, UP, DOWN, ATTACK, AIM_DOWN, AIM_UP, clamp, start, release } from './match.js';

// A use belongs to the cast, even if its projectiles outlive the animation.
// Only the first connection (including shield contact) enters the queue.
const weights=[.090,.085,.075,.065,.055,.045,.035,.025,.015];
export function scaledCombat(g){
  return !g.solo || g.story || !!g.classic?.smash;
}
export function useMoveName(g,b,name){
  if(!scaledCombat(g))return {name,scale:1,committed:true};
  const penalty=b.stale.reduce((sum,old,i)=>sum+(old===name?weights[i]:0),0);
  return {name,scale:Math.max(.55,1-penalty),committed:false};
}
export function connect(b,use){
  if(!use||use.committed)return;
  use.committed=true;
  b.stale.unshift(use.name);
  if(b.stale.length>weights.length)b.stale.pop();
}

export function airVariant(b,dir,up,down){
  return down?'DOWN_AIR':dir?(dir===b.facing?'FORWARD_AIR':'BACK_AIR'):up?'UP_AIR':'NEUTRAL_AIR';
}
export function normal(g,b,variant,frames=0){
  const data=normals[b.key][variant],charge=clamp(frames/60,0,1);
  const startup=data.startup+1,active=data.active,recovery=data.recovery+Math.round(10*charge);
  const way=variant.startsWith('UP_')?'up':variant.startsWith('DOWN_')?'down':
    variant.startsWith('NEUTRAL')?'neutral':'side';
  const m=start(b,'attack',startup+active+recovery-1,{data,variant,charge,way,startup,active,
    air:variant.endsWith('_AIR'),targets:[],use:useMoveName(g,b,data.name)});
  if(b.ambush&&m.air){m.ambush=1.22;b.ambush=0;}
  diagnostics.get(g)?.cast(b,m.use,false);
  const rapid=b.buffs?.Overcharge||g.mutator==='Overcharge Brawl';
  b.cooldown.attack=(rapid?Math.max(10,Math.round(data.cooldown*.62)):data.cooldown)+Math.round(18*charge);
  b.vx=variant==='DASH_ATTACK'?b.facing*Math.max(10,b.profile.speed*1.55):b.vx*(m.air?.96:.72);
  g.sounds.normal(b.key.toUpperCase(),charge);
  g.emit('swing',b,charge);
}
export function advanceNormal(g,b,m,mask,dir){
  if(m.type==='windup'){
    b.vx*=.76;
    // Six pending frames. Frame seven is the first charge frame.
    if(!(mask&ATTACK)||!b.floor||m.t>=65){
      const frames=m.t>=65&&mask&ATTACK?60:Math.max(0,m.t-6);
      normal(g,b,m.way.toUpperCase()+(frames?'_SMASH':'_TILT'),frames);
    }
  }else{
    attackDrift(b,m,dir);
    if(m.t>=m.duration)release(b);
  }
}
export function landNormal(b){
  const m=b.move;
  if(!m?.air||m.type!=='attack')return;
  const free=m.t<=m.data.cancelEarly||m.t>m.duration-m.data.cancelLate;
  if(!free)b.vx*=.55;
  release(b,free?0:m.data.landing);
}
export function normalActive(m){
  return m?.type==='attack'&&m.t>=m.startup&&m.t<m.startup+m.active;
}
const baseDamage=(b,m)=>Math.max(1,Math.round(b.profile.power*m.data.damage*(m.ambush||1)*(1+.35*m.charge)*m.use.scale));
function clank(g,b){
  b.move.cancelled=true;b.vx*=.72;
  release(b,9);g.emit('block',b);
}
function clash(g,b,o,box){
  if(!normalActive(o.move)||!o.floor||!b.floor||o.move.air||b.move.air||o.move.targets.includes(b.id))return;
  const other=normalBox(o);
  if(Math.abs(box.x-other.x)>box.w+other.w||Math.abs(box.y-other.y)>box.h+other.h)return;
  const delta=baseDamage(b,b.move)-baseDamage(o,o.move);
  g.sounds.playAttackClankSfx(clamp(7+.45*Math.max(baseDamage(b,b.move),baseDamage(o,o.move)),8,15));
  if(delta<3)clank(g,b);
  if(delta>-3)clank(g,o);
  g.freeze=Math.max(g.freeze,3);
}
export function contact(g,b,o,m,hits){
  if(!normalActive(m)||m.targets.includes(o.id))return;
  const box=normalBox(b,m),p=m.data,v=m.variant,base=baseDamage(b,m);
  if(!m.checkedObjects){
    m.checkedObjects=true;
    const w=world(g),a=w.players[b.id];
    const area=[box.x+3000,box.y+w.origin,box.w,box.h];
    const profile={verticalLaunchScaleFor:(y,center)=>p.meteor<0&&y-center>=6?p.meteor:p.vertical};
    w.run(()=>{
      a.attackLounge(base);
      if(w.crowMinions.length)a.attackCrows(...area,base,1,profile);
      if(w.chickMinions.length)a.attackChicks(...area,base,1,profile);
      if(w.mockingbirdShadowMinions.length)a.attackMockingbirdShadows(...area,base,1,profile);
      a.attackPenguinSnowForts(...area,base);
      g.route?.damageClassicPenguinIcework(a,...area,base);
      a.attackGrinchhawkPresents(...area);
    });
  }
  if(o.invuln||o.respawn||o.held)return;
  clash(g,b,o,box);
  if(m.cancelled)return;
  const r=40*bodyScale(o),dx=o.x-box.x,dy=o.y-r-box.y;
  if(!overlaps(box,o))return;
  const x=Math.abs(dx)/box.w,y=Math.abs(dy)/box.h;
  const ratio=['UP_AIR','UP_TILT','UP_SMASH','DOWN_AIR','DOWN_TILT'].includes(v)?y:
    ['NEUTRAL_AIR','DOWN_SMASH','GETUP_ATTACK'].includes(v)?Math.max(x,y):x;
  const sweet=p.sweetAt!==null&&ratio>=p.sweetAt;
  const damage=Math.max(1,Math.round(base*(sweet?p.sweetDamage:p.sourDamage)));
  const spot=sweet?p.sweetForce:p.sourForce;
  m.targets.push(o.id);
  hits.push([b,o,damage,1,0,'attack',{m,use:m.use,spot,dx,dy,sweet}]);
}
function percent(o,extra=0){
  return o.stamina?0:o.hp?Math.min(100,100*(o.percent+extra)/o.hp):o.percent+extra;
}
function normalLaunch(b,o,source,force,scaled){
  const {m,spot,dx,dy}=source,p=m.data,q=m.charge;
  const ramp=scaled?Math.min(1,percent(o)/100):1;
  const dir=Math.sign(dx)||b.facing;
  const size=f=>clamp((f.size||1)**.65,.7,1.3);
  const bird=(b.key==='roadrunner'?1.2:b.key==='razorbill'?1.15:1)*size(b)/size(o);
  const kb=p.knockback*(m.variant.endsWith('_SMASH')?.88:1.08)*(.75+.25*m.use.scale)*(1+1.2*q*q*ramp);
  const vertical=p.meteor<0&&dy>=6?p.meteor:p.vertical;
  let vx=b.profile.power*dir*(scaled?2.2:1.8)*kb*1.3*p.horizontal*bird*spot;
  if(scaled&&m.variant==='SIDE_SMASH')vx=dir*Math.min(Math.abs(vx),45+.60*percent(o));
  const vy=-(scaled?6.5:5)*.85*vertical*(1+1.8*q*ramp)*bird*spot;
  return [o.vx+vx*force,o.vy+vy*force];
}
// A new direction can move the whole body seven units. Contact with a
// platform edge is legal, penetration cancels the entire displacement.
function displace(arena,b,x,y){
  const len=Math.hypot(x,y);
  if(!len)return;
  const r=40*bodyScale(b),cx=b.x+7*x/len,bottom=b.y+7*y/len,top=bottom-2*r;
  if(arena.ceiling&&top+arena.origin<arena.ceiling&&bottom+arena.origin>0)return;
  for(const p of arena.floors){
    if(cx+r>p.left&&cx-r<p.right&&bottom>p.y&&top<p.y+p.h)return;
  }
  b.x=cx;b.y=bottom;
}
const axisX=m=>Number(!!(m&RIGHT))-Number(!!(m&LEFT));
const axisY=m=>Number(!!(m&(DOWN|AIM_DOWN)))-Number(!!(m&(UP|AIM_UP)));
function influence(g,o){
  const level=o.classicScripted?0:o.cpu||(!g.solo&&!g.rules&&o.id===1&&presets[g.mode]);
  const mask=level?influenceMask(g,o,level):o.last;
  const pressed=level?mask&~o.last:o.pressed;
  let x=axisX(mask),y=axisY(mask);
  if(g.training&&o.id&&g.preset===4){
    const p=g.arena.mainland(o.x),dx=(p.left+p.right)/2-o.x,dy=p.y-o.y;
    displace(g.arena,o,dx,dy);
    const sign=Math.sign(o.vx*(p.y-o.y)-o.vy*((p.left+p.right)/2-o.x))||1;
    x=-o.vy*sign;y=o.vx*sign;
  }else if(!g.legacyCombat){
    displace(g.arena,o,axisX(pressed),axisY(pressed));
  }
  const len=Math.hypot(x,y),speed=Math.hypot(o.vx,o.vy);
  if(!len||!speed)return;
  const amount=(o.vx*y-o.vy*x)/(speed*len);
  if(!g.legacyCombat&&Math.abs(amount)<=.001)return;
  const angle=amount*Math.PI/10;
  const c=Math.cos(angle),s=Math.sin(angle);
  [o.vx,o.vy]=[o.vx*c-o.vy*s,o.vx*s+o.vy*c];
  if(g.legacyCombat&&pressed&(LEFT|RIGHT|DOWN|UP|AIM_UP|AIM_DOWN)){
    o.x+=7*x/len;o.y+=7*y/len;
  }
}
export function launch(g,b,o,dealt,force,angle,type,source,dir){
  const scaled=scaledCombat(g);
  if(o.downed&&o.locks<2&&['NEUTRAL','DOWN_TILT'].includes(source?.m?.variant)){
    o.locks++;o.downed=Math.max(20,o.downed);o.vx*=.16;o.vy=0;
    return 0;
  }
  o.downed=o.locks=0;
  if(source?.throw){
    const {x,y,stun}=source.throw;
    o.vx=b.facing*x*force;o.vy=y*force;o.stun=stun;
    o.invuln=6;o.regrab=20;
  }else if(source?.m){
    [o.vx,o.vy]=normalLaunch(b,o,source,force,scaled);
    o.stun=0;
  }else{
    const speed=scaled?force:force*(.73+Math.min(1,(o.percent+dealt)/o.hp)*.55);
    o.vx=dir*speed*Math.cos(angle);o.vy=speed*Math.sin(angle);
    o.stun=scaled?0:Math.min(52,Math.round(5+speed*1.04));
  }
  return finishLaunch(g,o,dealt,dealt);
}
export function finishLaunch(g,o,dealt,extra=0){
  const scaled=scaledCombat(g),pct=percent(o,extra);
  if(scaled){
    const factor=1+Math.min(3.8,(pct/115)**1.18+dealt/55);
    o.vx*=factor*1.08;
    o.vy=(o.vy<=0?Math.min(o.vy,-2.8):o.vy)*factor;
    influence(g,o);
  }
  const speed=Math.hypot(o.vx,o.vy);
  if(scaled&&dealt>=3.5&&speed>=7){
    o.stun=Math.max(o.stun,Math.ceil(clamp(3+speed*.18+Math.sqrt(pct)*.24,6,34)));
    if(speed>=13.5)o.tumble=Math.max(28,o.stun+42);
    if(o.vy>=10)o.meteor=42;
  }
  if(o.nullRock)o.stun=0;
  o.floor=null;
  projectLaunch(g,o,speed,scaled,extra);
  return speed;
}
