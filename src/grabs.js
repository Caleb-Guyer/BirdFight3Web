import { bodyScale, grabBox, overlaps } from './hitboxes.js';
import { LEFT, RIGHT, UP, DOWN, ATTACK, GRAB, SPECIAL, release, start } from './match.js';
import { useMoveName } from './combat.js';
import { grabs } from './grab-data.js';

export function grabContact(g,b,o){
  if(!b.floor||b.move.t!==4||o.held||o.regrab||o.respawn||o.invuln||o.rockShell||
     ['hold','carry'].includes(o.move?.type)||!overlaps(grabBox(b),o))return;
  release(o);o.hopMove=o.ledgeAction=o.edge=null;
  o.held=Math.min(92,38+Math.round(o.percent*.2));
  o.guarding=false;o.stun=o.tumble=o.jump=o.parry=o.shieldStun=o.downed=o.ledge=o.buffer=0;
  o.lock=b.id;b.lock=o.id;
  start(b,'hold',o.held,{lock:8});
  g.addToKillFeed(b.profile.name+' grabbed '+o.profile.name+'!');
  g.emit('grab',b);
}
export function positionHeld(b,o){
  const carry=b.move?.type==='carry';
  o.x=b.x+b.facing*(carry?68:40*(bodyScale(b)+bodyScale(o))-6);
  o.y=carry?b.y-8:b.y;
  o.vx=o.vy=0;o.floor=null;o.facing=-b.facing;
}
export function interrupt(g,b){
  const other=g.birds[b.lock];
  if(!other||other.lock!==b.id)return;
  if(other.held){other.held=0;other.regrab=12;}
  if(['hold','carry'].includes(other.move?.type))release(other,8);
  other.lock=b.lock=null;
}
function escape(g,b,o){
  g.addToKillFeed(o.profile.name+' escaped '+b.profile.name+"'s grab!");
  o.held=0;o.invuln=12;o.regrab=30;o.vy=-7;o.vx=b.facing*3;
  b.lock=o.lock=null;
  b.cooldown.grab=14;release(b,12);
}
export function mash(g,b,o,pressed){
  b.buffer=0;
  const edges=pressed&(LEFT|RIGHT|UP|DOWN|ATTACK|SPECIAL|GRAB);
  const carry=o.move?.type==='carry';
  b.held-=carry?1+(edges?4:0):edges?(edges&(edges-1)?8:4):0;
  if(b.held<=0||!carry&&o.move?.type!=='hold'){
    if(carry||o.move?.type==='hold')escape(g,o,b);
    else {b.held=0;b.lock=null;b.regrab=12;}
  }
}
export function hold(g,b,o,m,mask,pressed,dir){
  b.buffer=0;b.vx*=.45;
  if(!o.held||!b.floor){escape(g,b,o);return;}
  if(m.lock)m.lock--;
  o.held--;
  const kit=grabs[b.key];
  if(!m.lock&&pressed&ATTACK){
    const [damage,name,lock,cost]=kit.pummel;
    m.lock=lock;o.held=Math.max(1,o.held-cost);
    g.hit(b,o,damage,0,0,'pummel',{use:useMoveName(g,b,name)});
    return;
  }
  const way=mask&UP?'up':mask&DOWN?'down':dir?dir===b.facing?'forward':'back':null;
  if(!m.lock&&way){
    const [damage,x,y,stun,name,verb]=kit[way];
    o.held=0;b.lock=o.lock=null;
    b.cooldown.grab=22;b.cooldown.attack=Math.max(8,b.cooldown.attack||0);
    g.hit(b,o,damage,1,0,'throw',{use:useMoveName(g,b,name),throw:{x,y,stun,verb}});
    release(b,8);
  }else if(o.held<=0)escape(g,b,o);
}
