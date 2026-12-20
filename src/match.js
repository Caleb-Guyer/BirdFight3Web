import { normal, airVariant, advanceNormal, contact, useMoveName, connect, launch } from './combat.js';
import { defenseTick, defenseInput, moveDodge, guard, block, landing, techSurface, wake, catchEdge, ledgeTick } from './defense.js';
import { grabContact, positionHeld, hold, mash, interrupt } from './grabs.js';
import { Arena, battlefield } from './arena.js';
import { birds } from './catalog.js';
import { useMove, advanceMove, skillContact, effects, deflect, onDamage, onLand } from './moves.js';
// A fighter's position is the midpoint between their feet. All times are ticks.
export const HZ = 60, LIMIT = 150 * HZ, STOCKS = 3;
export const LEFT = 1, RIGHT = 2, UP = 4, ATTACK = 8, SPECIAL = 16, DOWN = 32, TAUNT = 64, GRAB = 256;
// Extra buttons fit in the existing 16-bit tape. Stick aim must not jump or block.
export const CYCLE=1024, AIM_UP=2048, AIM_DOWN=4096;
const taunts=['Flipped off','Challenged','Mooned'];
export const platforms=new Arena().floors;
export const profiles=Object.fromEntries(birds.map(b=>[b.key,b]));
export const clamp = (v, lo, hi) => Math.min(hi,Math.max(lo,v));
const direction = mask => Number(!!(mask & RIGHT)) - Number(!!(mask & LEFT));
const actions = ATTACK | SPECIAL | GRAB;
const heavy = ['rush','slide','fall','flop','sovereign','throw'];
export function fighter(id,key,arena,side=id) {
  const profile=profiles[key];
  if(!profile)throw Error('Unknown fighter '+key);
  const sign = side ? -1 : 1;
  return {
    id,key,profile,side,...arena.starts[side],facing:sign, vx:0, vy:0,
    flying:key==='bat'||key==='pterodactyl',ice:key==='penguin',
    resource:key==='opiumbird'?60:0, cargo:0, followers:key==='rooster'?1:0, airCut:false,
    mark:0,slow:0,brittle:0,momentum:0,anchor:null,copy:null,haste:0,hang:0,
    portal:0,wind:0,shock:0,plate:0,plateWait:0,ledgeSide:0,skip:null,
    stocks:STOCKS, percent:0, ult:0, shield:60, guarding:false, parry:0, regen:0,
    stun:0, invuln:0, lag:0, dash:0, double:true, canRise:true, jump:0, coyote:0,
    move:null, last:0, tap:0, tapTime:0, shieldTap:0, buffer:0, bufferTime:0,
    cooldown:{}, respawn:0, flash:0, ai:0, nextAI:0, drop:0, flight:0,
    reaction:0, held:0, aim:0, ledge:0, ledgeLock:0, edge:null, regrabs:0, ledgeAction:null, ledgeDelay:0,
    shieldStun:0, shieldWait:0, shieldHold:0, regrab:0, lock:null, pressed:0, bufferMask:0,
    ambush:0, tech:0, tumble:0, meteor:0, downed:0, locks:0, shortHop:false, hopMove:null,
    airDodge:true, dodgeWait:0, dodgeStale:0, dodgeDecay:0, stale:[], cast:null, followerUse:null
  };
}
export function start(b, type, duration, attributes={}) {
  b.guarding=false;
  b.parry=b.jump=b.dash=0;
  b.move={type, duration, t:0, hit:false, ...attributes};
  return b.move;
}
function resetAir(b) {
  b.airDodge=b.canRise=b.double=true;
  b.flight=0;
}
function canAct(b) {
  return !b.stun && !b.lag && !b.held && !b.move && !b.respawn && !b.ledge;
}
export function release(b, lag=0) {
  b.move=null;
  b.lag=lag;
}
export function meter(b,amount) {
  if(b.noUlt)return;
  b.ult=Math.min(100,b.ult+amount*b.profile.ult);
}
export class Match {
  constructor(mode='normal', seed=0x5b1d3, keys=['eagle','penguin'], stage=battlefield) {
    this.keys=[...keys];
    this.arena=new Arena(stage);
    this.forts=[null,null];this.objects=[];
    this.mode=mode;
    this.seed=seed>>>0;
    this.birds=this.keys.map((key,i)=>fighter(i,key,this.arena));
    this.shots=[];
    this.events=[];
    this.time=LIMIT;
    this.ticks=0;
    this.freeze=0;
    this.winner=null;
    this.overtime=false;
    this.feats=[0,1].map(()=>({totals:{},saved:{},eliminated:new Set()}));
  }
  record(b,id,amount=1){
    if(b.id!==0&&(this.solo||this.mode!=='local'||b.id!==1))return;
    const totals=this.feats[b.id].totals;
    totals[id]=(totals[id]||0)+amount;
  }
  pickup(b,kind){
    this.record(b,6);
    if(kind)this.record(b,kind);
  }
  target(b){return this.birds[1-b.id];}
  get fort(){return this.forts[1]||this.forts[0];}
  random() {
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  emit(kind,b,detail='',x=b.x,y=b.y-44) {
    this.events.push({kind,id:b.id,x,y,detail,facing:b.facing});
  }
  // The AI produces the same held-button mask as a human. It cannot teleport or skip recovery.
  cpu(b,o) {
    if(b.respawn) return 0;
    const dx=o.x-b.x, d=Math.abs(dx), dy=o.y-b.y;
    const toward=dx>0?RIGHT:LEFT, home=b.x>0?LEFT:RIGHT;
    const level=b.cpu?b.cpu<=3?0:b.cpu<=6?1:2:this.mode==='easy'?0:this.mode==='hard'?2:1;
    const away=toward===LEFT?RIGHT:LEFT;
    const a=this.arena, support=b.floor||a.surface(b.x,b.y);
    const nearEdge=support && !a.surface(b.x+Math.sign(b.x-a.center)*110,support.y);
    const offstage=!support;
    if(b.held) return this.ticks%2?ATTACK:UP;
    if(b.move?.type==='hold')return (o.percent>80?UP:toward);
    if(b.downed)return d<145?ATTACK:home;
    if(level===2&&b.tumble&&b.vy>5&&support&&support.y-b.y<b.vy*6)return DOWN|home;
    if(b.ledge) return (b.ledgeSide>0?LEFT:RIGHT)|UP;
    if(b.floor && !b.move && !b.stun && a.banks.some(bank=>bank.hp>0 &&
       (bank.x-b.x)*dx>0 && Math.abs(bank.x-b.x)<Math.min(d,bank.w/2+90))){
      return toward|((b.last&ATTACK)?0:ATTACK);
    }
    // Cross split decks before choosing short-range attacks. A far-away
    // street or jungle floor under a gap is not a safe drop to the opponent.
    if(!a.classic && !b.stun && !o.respawn && o.floor && b.floor!==o.floor) {
      const target=o.floor;
      const edge=clamp(b.x,target.left+24,target.right-24);
      const gap=Math.abs(edge-b.x), steer=gap>2?(edge>b.x?RIGHT:LEFT):toward;
      if(b.floor && !b.move && !b.lag && gap>35 && d<1150 && Math.abs(dy)<465){
        const run=dx<0?b.x-b.floor.left:b.floor.right-b.x;
        if(run>38)return toward;
        return toward|((b.last&UP)?0:UP);
      }
      if(!b.floor && gap>2 && gap<690 && d<1050 && dy<480){
        if(b.move || b.lag)return steer;
        if(b.flying)return steer|(dy<65?UP:0);
        if(b.vy<0)return steer|((b.last&UP)&&dy<140?UP:0);
        if(dy>80 && gap<b.profile.speed*1.7*Math.sqrt(2*dy/.75))return steer;
        if(b.double)return steer|((b.last&UP)?0:UP);
        if(b.canRise && dy<74)return steer|UP|SPECIAL;
        return steer;
      }
      if(gap<=2 && dy<-148 && !b.move && !b.lag){
        const align=d>44?toward:0;
        if(b.floor)return align|((b.last&UP)?0:UP);
        if(b.vy<0)return align|UP;
        if(b.double)return align|((b.last&UP)?0:UP);
        if(b.canRise)return align|UP|SPECIAL;
      }
    }
    if(offstage && !b.stun) {
      const target=a.recovery(b);
      const drift=target.x>b.x?RIGHT:LEFT;
      if(b.canRise && b.vy>=0 && b.y>target.y-90) return drift|UP|SPECIAL;
      if(b.double && b.vy>0) return drift|UP;
      return drift|(b.flying?UP:0);
    }
    if(b.move?.type==='aim') return b.move.t<28?SPECIAL:0;
    if(b.move?.type==='charge'||b.move?.type==='focus') return b.move.t < b.aim ? SPECIAL : 0;
    if(b.move?.type==='windup') return b.move.t < b.aim ? ATTACK : 0;
    if(b.move?.type==='carry')return toward|ATTACK;
    if(b.jump)return toward|UP;
    if(b.stun) {
      b.reaction=[26,11,3][level];
      return home;
    }
    if(b.move) {
      b.reaction=[32,15,3][level];
      return nearEdge?home:toward;
    }
    if(b.reaction>0) {
      b.reaction--;
      b.nextAI=0;
      return nearEdge?home:0;
    }
    if(o.respawn) return Math.abs(b.x)>65?home:0;
    if (this.ticks<b.nextAI) {
      if(nearEdge && direction(b.ai)===Math.sign(b.x) && !b.move) return home;
      return b.ai;
    }
    const roll=this.random();
    b.nextAI=this.ticks+Math.floor(5+this.random()*7)+(2-level)*5;
    b.aim=6+Math.floor(this.random()*24);
    let mask=toward;
    if (level<2 && this.random()<(level===0?.42:.16)) {
      b.ai=nearEdge?home:0;
      return b.ai;
    }
    if (b.ult>=100 && (b.key==='eagle'||d<330)) mask=SPECIAL;
    else if(!a.classic && b.floor && d>140 && !a.surface(b.x+Math.sign(dx)*110,b.y))mask=toward|UP;
    else if(b.floor && a.vents.some(v=>Math.abs(v.x-b.x)<v.w/2&&Math.abs(v.y-b.y)<80) && dy<-80)mask=toward|UP;
    else if(o.invuln>18 && d<225) mask=nearEdge?DOWN:away;
    else if(o.move && d<160 && !b.move && b.floor && roll<.07+.105*level) mask=DOWN;
    else if(nearEdge && !a.surface(o.x,o.y) && Math.sign(dx)===Math.sign(b.x)) mask=d<125?toward|ATTACK:home;
    else if(d<106 && Math.abs(dy)<94) {
      if (o.guarding || roll<.16) mask=GRAB|toward;
      else if (roll<.27 && !nearEdge) mask=away;
      else if (roll<.38) mask=UP|ATTACK;
      else if (roll<.51 && !b.cooldown.neutral) mask=SPECIAL;
      else mask=(roll>.7?toward:0)|ATTACK;
    } else if(dy<-122 && d<230) {
      mask=toward|UP;
      if(b.canRise && (d<120 || b.ice || dy<-230)) mask|=SPECIAL;
    } else if (dy>110 && b.floor && this.arena.surface(b.x,b.y+1)) mask=DOWN|UP;
    else if (d>170 && d<570 && Math.abs(dy)<86 && !nearEdge) {
      if(!this.forts[b.id] && !b.cooldown.down && roll<.16 && b.floor && !['eagle','falcon'].includes(b.key)) mask=DOWN|SPECIAL;
      else if(!b.cooldown.side && (this.forts[b.id] || roll<.38)) mask=toward|SPECIAL;
      else if(!b.cooldown.neutral && roll<.57 && b.facing===Math.sign(dx)) mask=SPECIAL;
      else if(roll>.94 && b.floor) mask|=UP;
    } else if(d<137 && Math.abs(dy)<92) mask=toward|ATTACK;
    else if(!b.floor && dy>125 && d<110){
      mask=DOWN;
      if(!b.cooldown.down && ['eagle','penguin','kiwi','pigeon','falcon','phoenix','bat'].includes(b.key))mask|=SPECIAL;
    }
    if (mask & b.last & actions) { b.nextAI=this.ticks+2; mask &= ~actions; }
    b.ai=mask;
    return mask;
  }
  step(p1=0,p2=0) {
    this.events.length=0;
    if(this.winner!==null) return;
    if(this.freeze>0) { this.freeze--; return; }
    this.ticks++;
    this.time--;
    this.arena.tick(this);
    effects(this);
    const [a,b]=this.birds;
    if(this.mode!=='local') p2=this.cpu(b,a);
    this.input(a,b,p1);
    this.input(b,a,p2);
    for(const f of this.birds) if (!f.respawn && !f.held) this.motion(f);
    for(const f of this.birds) {
      if(f.held) {
        const captor=this.birds[1-f.id];
        positionHeld(captor,f);
      }
    }
    if(!a.respawn && !b.respawn && !a.held && !b.held &&
       a.move?.kind!=='roll' && b.move?.kind!=='roll' && a.floor && a.floor===b.floor && Math.abs(a.x-b.x)<63 &&
       !heavy.includes(a.move?.type) && !heavy.includes(b.move?.type)) {
      const push=(63-Math.abs(a.x-b.x))*.5*(Math.sign(a.x-b.x)||-1);
      a.x-=push; b.x+=push;
    }
    // Stage both melee hits before applying them, allowing simultaneous trades.
    const strikes=[];
    for(const f of this.birds) this.strike(f,this.birds[1-f.id],strikes);
    for(const hit of strikes) this.hit(...hit);
    this.projectiles();
    for(const fort of this.forts)if(fort && (--fort.life<=0||fort.hp<=0))this.breakFort(fort.id);
    for(const f of this.birds) {
      if (!f.respawn && this.arena.outside(f)) this.ko(f);
    }
    if(a.stocks===0 || b.stocks===0 || this.time<=0) {
      const diff=a.stocks-b.stocks || Math.round(b.percent)-Math.round(a.percent);
      if(diff && (a.stocks || b.stocks)) {
        this.winner=diff>0?0:1;
        this.emit('win',this.birds[this.winner]);
      } else {
        this.overtime=true;
        this.time=30*HZ;
        this.shots=[]; this.forts=[null,null]; this.objects=[];
        this.birds=this.keys.map((key,i)=>fighter(i,key,this.arena));
        for(const f of this.birds) { f.stocks=1; f.percent=150; }
        this.emit('call',this.birds[0],'SUDDEN DEATH',0,-300);
      }
    }
  }
  input(b,o,mask) {
    const p=b.profile, dir=direction(mask), pressed=mask & ~b.last;
    const down=!!(mask&DOWN), up=!!(mask&UP);
    b.last=mask;b.pressed=pressed;
    if(b.respawn) {
      if(--b.respawn===0) {
        const stocks=b.stocks, ult=b.ult;
        Object.assign(b,fighter(b.id,b.key,this.arena),{stocks,ult,y:this.arena.starts[b.id].y-590,floor:null,invuln:120});
        this.emit('spawn',b);
      }
      return;
    }
    for(const k of ['ambush','invuln','stun','lag','parry','regen','flash','coyote','tapTime','dash','shieldTap','drop','ledgeLock','bufferTime']) if(b[k]>0)b[k]--;
    defenseTick(b,pressed);
    for(const k in b.cooldown){
      const rapid=k==='attack'&&(b.buffs?.Overcharge||this.mutator==='Overcharge Brawl');
      b.cooldown[k]=Math.max(0,b.cooldown[k]-p.rate/(rapid?2:1));
    }
    if(!b.bufferTime) b.buffer=0;
    if(pressed&CYCLE){
      b.taunt=((b.taunt||0)%3)+1;
      this.emit('call',b,taunts[b.taunt-1].toUpperCase());
    }
    if(pressed&actions){b.buffer=pressed&actions;b.bufferTime=8;b.bufferMask=mask;}
    if(b.held){mash(b,o,pressed);return;}
    if(b.ledge){ledgeTick(this,b,mask,dir);return;}
    if(b.downed){wake(this,b,pressed,dir);return;}
    if(b.stun)return;
    if(b.shieldStun){b.vx*=.83;return;}
    if(b.hang && !(pressed&SPECIAL)){
      if(pressed&(DOWN|UP|ATTACK|GRAB)||--b.hang===0){b.hang=0;b.ambush=48;}
      else {b.vx=b.vy=0;return;}
    }
    if(b.move) {
      const aim=(mask&AIM_UP?UP:0)|(mask&AIM_DOWN?DOWN:0);
      this.advance(b,o,mask|aim,pressed);
      return;
    }
    if(b.lag) { b.vx*=.88; return; }
    if(defenseInput(this,b,mask,pressed,dir))return;
    if((pressed&TAUNT)&&b.floor&&!b.jump&&!b.guarding){
      b.vx=0;start(b,'taunt',44,{variant:b.taunt||1});this.record(b,8);this.emit('swing',b);
      if(b.taunt)this.emit('call',b,taunts[b.taunt-1].toUpperCase());
      return;
    }
    if(b.jump&&!up)b.shortHop=true;
    if(b.jump && --b.jump===0) {
      if(this.arena.data.base==='city'&&b.y<this.arena.bottom-500)this.record(b,10);
      if(this.arena.data.base==='skycliffs'&&b.y<=-1000)this.record(b,14);
      b.vy=-p.jump*(b.shortHop?.65:1);b.floor=null;b.coyote=0;
      this.emit('jump',b);
      if(b.hopMove){normal(this,b,b.hopMove);b.hopMove=null;return;}
    }
    if(b.hopMove)return;
    if (b.buffer && canAct(b)) {
      const buffered=b.buffer,input=b.bufferMask,aim=direction(input);
      const low=input&(DOWN|AIM_DOWN),high=input&(UP|AIM_UP);
      const way=low?'down':high?'up':aim?'side':'neutral';
      if(buffered&GRAB&&b.floor&&!b.cooldown.grab){
        if(aim)b.facing=aim;
        b.buffer=b.invuln=0;b.cooldown.grab=20;
        start(b,'grab',20);this.emit('swing',b);return;
      }
      if(buffered&SPECIAL){
        b.buffer=b.invuln=0;
        if(aim)b.facing=aim;
        if(this.special(b,o,way)){b.meteor=b.tumble=0;return;}
      }
      if(buffered&ATTACK&&!b.cooldown.attack){
        b.buffer=b.invuln=b.tumble=b.meteor=0;
        if(!b.floor){
          normal(this,b,airVariant(b,aim,high,low));
        }else if(pressed&UP&&!b.jump){
          b.jump=3;b.shortHop=true;b.guarding=false;
          b.hopMove=airVariant(b,aim,input&AIM_UP,low);
        }else{
          if(aim)b.facing=aim;
          if(b.dash&&aim)normal(this,b,'DASH_ATTACK');
          else if(low||aim||high)start(b,'windup',65,{way:low?'down':aim?'side':'up'});
          else normal(this,b,'NEUTRAL');
        }
        return;
      }
    }
    if(dir&&!b.guarding)b.facing=dir;
    if(down && b.floor && this.arena.surface(b.x,b.y+1) && ((pressed&UP) || ((pressed&DOWN) && b.shieldTap))) {
      b.drop=12; b.skip=b.floor; b.guarding=false; b.floor=null; b.vy=3; b.y+=4;
      return;
    }
    if(pressed&DOWN) b.shieldTap=16;
    if((pressed&UP) && !b.jump) {
      if(b.floor || b.coyote){b.jump=3;b.shortHop=false;}
      else if(b.double) {
        b.tumble=b.meteor=0;b.double=false; b.vy=-p.jump*.75;
        this.emit('jump',b);
      }
    }
    guard(this,b,down);
    if ((pressed&(LEFT|RIGHT)) && dir && !b.guarding) {
      if (b.tap===dir && b.tapTime && b.floor) { b.dash=12; this.emit('dash',b); }
      b.tap=dir; b.tapTime=12;
    }
    const speed=p.speed*(b.key==='eagle' && b.y<-720?1.2:1)*(b.slow?.64:1)*(b.haste?1.3:1)*
      (b.key==='roadrunner'?1+b.momentum*.009:b.flying?(b.floor?.72:1.32):1);
    const target=b.guarding?0:dir*speed;
    const ice=b.floor&&this.arena.ice&&!b.ice;
    b.vx=b.vx*(ice?.91:b.floor?.75:.9)+target*(ice?.2:b.floor?.45:.2);
    if(b.dash && b.floor) b.vx=b.tap*speed*2.8;
    if(!b.floor && b.flying && up) b.vy=Math.max(-10,b.vy-p.lift*1.75);
    else if(!b.floor && up && b.flight<25 && p.lift) {b.vy-=p.lift; b.flight++;}
    if(!b.floor && down && b.vy>=-.35) b.vy=Math.min(21.25,b.vy+1.6);
  }
  special(b,o,way) {
    const ultimate=way==='neutral'&&b.ult>=100&&!b.noUlt;
    const index=ultimate?4:['neutral','side','up','down'].indexOf(way);
    const prev=b.cast;
    b.cast=useMoveName(this,b,b.profile.moves[index]);
    if(!this.performSpecial(b,o,way,ultimate)){b.cast=prev;return false;}
    return true;
  }
  performSpecial(b,o,way,ultimate) {
    if(!b.ice && b.key!=='eagle')return useMove(this,b,o,way,ultimate);
    if(ultimate) {
      b.ult=0;
      b.vx=b.vy=0;
      if(!b.ice) {
        b.floor=null; b.invuln=118;
        start(b,'aim',90,{x:o.x,y:o.y});
        this.emit('call',b,'SKY SOVEREIGN');
      } else {
        b.invuln=178;
        start(b,'fortress',178);
        this.emit('call',b,'ABSOLUTE ZERO');
      }
      return true;
    }
    if(b.cooldown[way] || (way==='up' && !b.canRise)) return false;
    if(way==='up') {
      b.vx=b.facing*(b.ice?3.9:3.1);
      b.vy=b.ice?-16.5:-14.4;
      b.floor=null; b.canRise=false; b.double=b.ice;
      start(b,b.ice?'rocket':'rise',b.ice?24:16);
      this.emit('lift',b);
    } else if(!b.ice && way==='down') {
      if(b.floor) {b.vy=-8; b.floor=null; start(b,'dive',10);}
      else start(b,'fall',120);
      b.cooldown.down=120;
      b.vx*=.55;
    } else if(!b.ice || way==='neutral') {
      start(b,'charge',b.ice?72:way==='side'?42:48,{way});
      b.vx*=.45;
    } else if(way==='down' && b.floor) {
      const x=clamp(b.x+b.facing*92,b.floor.left+32,b.floor.right-32);
      this.forts[b.id]={id:b.id,x,y:b.y,hp:64,life:330};
      b.cooldown.down=62;
      start(b,'build',16);
      this.emit('ice',b,'',x,b.y-45);
    } else {
      const fort=this.forts[b.id];
      const drop=way==='down';
      const roll=!drop && b.floor && fort && Math.abs(fort.y-b.y)<26 && (fort.x-b.x)*b.facing>0 && Math.abs(fort.x-b.x)<190;
      let x=b.x+b.facing*74;
      if(roll) {x=fort.x;this.breakFort(b.id);}
      this.shots.push({use:b.cast,kind:drop?'drop':roll?'ball':'ice',id:b.id,x:drop?b.x:x,y:b.y-45,
        vx:drop?0:b.facing*(roll?9.4:5.8),vy:drop?10:roll?-2.1:-.6,r:roll?43:31,life:156,
        damage:roll?22:drop?15:10,force:roll?14:9});
      b.cooldown[way]=drop?62:46;
      b.vx-=b.facing*1.8;
      start(b,'cast',13);
      this.emit('ice',b);
    }
    return true;
  }
  advance(b,o,mask,pressed) {
    const m=b.move;
    m.t++;
    const type=m.type;
    const dir=direction(mask);
    if(m.skill){advanceMove(this,b,o,m,mask,pressed,dir);return;}
    if(type==='windup'||type==='attack'){advanceNormal(this,b,m,mask,dir);return;}
    if(type==='dodge'){moveDodge(b,m);return;}
    if(type==='charge') {
      b.vx*=.76;
      if(dir) b.facing=dir;
      if(m.t>=m.duration || !(mask&SPECIAL)) {
        const q=m.t/m.duration;
        if(b.ice) {
          start(b,'slide',30,{charge:q}); b.cooldown.neutral=32+30;
          this.emit('dash',b);
        } else if(m.way==='side') {
          start(b,'rush',(b.floor?18:16)+Math.round(q*11),{charge:q,grounded:!!b.floor});
          b.cooldown.side=48+Math.round(q*12); this.emit('dash',b);
        } else {
          const n=1+Math.min(3,Math.floor(m.t/12));
          for (let i=0;i<n;i++) {
            const s=i-(n-1)*.5;
            this.shots.push({use:b.cast,id:b.id,kind:'egg',x:b.x+b.facing*(38.4-30*i),y:b.y-47+s*8,
              vx:b.facing*(13.2*(1+q*.12)-i*.15),vy:s*.62-.35,life:84,r:13,damage:5+Math.round(2*q),force:5+q*2});
          }
          start(b,'cast',16); b.cooldown.neutral=52; this.emit('swing',b);
        }
      }
      return;
    }
    if(type==='hold'){hold(this,b,o,m,mask,pressed,dir);return;}
    if(type==='aim') {
      m.x=clamp(m.x+dir*12.5,this.arena.left-200,this.arena.right+200);
      m.y=clamp(m.y+((mask&DOWN?1:0)-(mask&UP?1:0))*10,this.arena.top-350,this.arena.bottom+110);
      b.y+=(m.y-790-b.y)*.24;
      b.vx=b.vy=0;
      if(m.t>=90 || (m.t>=12 && !(mask&SPECIAL))) {
        start(b,'sovereign',28,{x:m.x,y:m.y,fromX:b.x,fromY:b.y});
      }
      return;
    }
    if(type==='sovereign') {
      const t=(m.t/28)**2;
      b.x=m.fromX+(m.x-m.fromX)*t; b.y=m.fromY+(m.y-m.fromY)*t;
      if(m.t>=28) {
        const d=Math.hypot(o.x-b.x,o.y-b.y);
        this.emit('slam',b);
        if(d<226) this.hit(b,o,d<86?30:18,d<86?24:17,-.7,'sovereign',{use:b.cast});
        b.invuln=0;
        release(b,d<226?8:28);
      }
      return;
    }
    if(type==='fortress') {
      if(m.t>=8 && (m.t-8)%21===0 && m.t<=113) {
        const x=clamp(o.x,b.x-320,b.x+320);
        this.shots.push({use:b.cast,id:b.id,kind:'comet',x,y:o.y-510,goal:o.y,vx:0,vy:0,r:45,life:55,damage:13,force:12});
        this.emit('ice',b);
      }
    } else if(type==='rush') {
      b.vx=b.facing*(m.grounded?13.8:12.4)*(1+.74*m.charge);
      if(!b.floor) b.vy=Math.min(1,b.vy);
    } else if(type==='slide') b.vx=b.facing*(9+10*m.charge)*(1-.35*m.t/30);
    else if(type==='rise' || type==='rocket') {
      b.vy=type==='rise'?-14.4:-16.5;
      b.vx=b.vx*.86+dir*(type==='rise'?.87:1.12);
    } else if(type==='fall' || type==='flop') {
      b.vy=type==='fall'?23:17;
      b.vx=b.vx*.88+dir*.7;
    } else if(type!=='dive') b.vx=b.vx*(b.floor?.81:.91)+(b.floor?0:dir*.38);
    if(m.t>=m.duration) {
      if(type==='dive') start(b,'fall',120);
      else if(type==='rocket') start(b,'flop',70,{hit:m.hit});
      else {
        if(heavy.includes(type)) b.vx*=.4;
        release(b,heavy.includes(type)?9:0);
      }
    }
  }
  motion(b) {
    if(b.ledge || b.hang || b.move?.fixed || ['aim','sovereign','fortress'].includes(b.move?.type)) return;
    const from=b.y, oldX=b.x, wasOn=b.floor;
    if(b.stun)b.vx*=.98;
    b.x+=b.vx;
    b.vy=Math.min(30,b.vy+(b.flying?.495:.75));
    b.y+=b.vy;
    if(!wasOn)techSurface(this,b,oldX,from);
    b.floor=null;
    if(b.vy>=0) {
      const p=this.arena.surface(b.x,from,b.drop?b.skip:null);
      if(p && b.y>=p.y && from<=p.y+.01) {
        const impact=b.vy;
        b.y=p.y; b.vy=0; b.floor=p;
        resetAir(b);
        if(!wasOn) {
          if(b.geyser){if(!this.arena.outside(b)&&(!b.hp||b.percent<b.hp))this.record(b,31);b.geyser=false;}
          landing(this,b,impact);
          onLand(this,b);
          if(['fall','flop'].includes(b.move?.type)) {
            start(b,'slam',18,{hit:b.move.hit}); this.emit('slam',b);
          } else if(from<p.y-4) this.emit('land',b);
          if(b.stun) b.vx*=.78;
        }
      }
    }
    if(wasOn && !b.floor && b.vy>=0){
      b.coyote=5;
      if(b.move?.type==='dodge'){release(b);b.invuln=0;}
      b.downed=0;
    }
    if(!b.floor && !b.stun && !b.ledgeLock && !b.move && b.vy>=0 &&
       this.arena.catchLedge(b)) {
      catchEdge(this,b);resetAir(b);
    }
    const fort=this.forts[this.target(b).id];
    if(fort && Math.abs(b.x-fort.x)<70 &&
       b.y>fort.y-84 && b.y<fort.y+70 && !b.stun) {
      b.x=fort.x+70*(Math.sign(b.x-fort.x)||-b.facing);
      b.vx=0;
    }
  }
  strike(b,o,hits) {
    const m=b.move;
    if(!m || m.hit || b.respawn || b.held) return;
    if(m.skill){skillContact(this,b,o,m,hits);return;}
    const t=m.t, type=m.type;
    let reach=0,back=40,top=95,bottom=65,damage=0,force=0,angle=-.52;
    if(type==='grab'){grabContact(this,b,o);return;}
    if(type==='attack'){contact(this,b,o,m,hits);return;}
    if(type==='rush'||type==='slide') {
      reach=type==='slide'?103:118;
      damage=(b.ice?12:14)*(1+.55*m.charge);
      force=10.5+m.charge*6; angle=-.41;
    } else if(type==='rise'||type==='rocket') {
      reach=back=96; top=138; damage=b.ice?10:12; force=12; angle=-1.28;
    } else if(type==='fall'||type==='flop'||(type==='slam'&&t<4)) {
      reach=back=type==='slam'?157:92; bottom=122; damage=b.ice?15:18;
      force=14; angle=type==='slam'||o.floor?-.85:1.12;
    } else return;
    const fort=this.forts[this.target(b).id];
    if(fort && Math.abs(fort.x-b.x)<reach+30 && Math.abs(fort.y-b.y)<top) {
      fort.hp-=damage*2.5; m.hit=true; this.emit('ice',b,'',fort.x,fort.y-42); return;
    }
    const dx=(o.x-b.x)*b.facing,dy=o.y-b.y;
    if(!o.invuln && !o.respawn && dx>=-back && dx<=reach && dy>=-top && dy<=bottom) {
      m.hit=true;
      hits.push([b,o,damage,force,angle,type,{use:b.cast}]);
    }
  }
  hit(b,o,damage,force,angle,type,source) {
    if(o.invuln||o.respawn||source?.m?.cancelled)return;
    if(type!=='pummel'&&deflect(this,b,o,type))return;
    const use=source?.use;
    if(use&&!source.m){
      damage*=use.scale;
      force*=.75+.25*use.scale;
    }
    connect(b,use);
    const dir=Math.sign(o.x-b.x)||b.facing;
    const passive=b.key!=='eagle'?1:b.y<-720?1.3:b.y<-320?1.1:1;
    const dealt=Math.max(1,Math.round(damage*b.profile.dealt*o.profile.taken*passive));
    if(type!=='throw'&&type!=='pummel'&&block(this,b,o,dealt,source?.m?damage:force,dir))return;
    o.lastHit={id:b.id,tick:this.ticks};
    o.flash=6;
    if(!['sovereign','comet'].includes(type))meter(b,dealt*.83);
    meter(o,dealt*.52);
    if(type==='pummel'){
      o.percent+=dealt;this.freeze=Math.max(this.freeze,2);
      this.emit('hit',o,{dealt,speed:0,dir,type});return;
    }
    const speed=launch(this,b,o,dealt,force,angle,type,source,dir);
    o.percent+=dealt;
    onDamage(this,b,o,type);
    if(o.held||['hold','carry'].includes(o.move?.type))interrupt(this,o);
    o.hang=o.held=o.jump=o.dash=o.ledge=o.parry=o.shieldStun=0;
    o.hopMove=o.ledgeAction=o.edge=null;o.guarding=false;
    release(o);
    this.freeze=Math.max(this.freeze,speed>=13?6:speed<8?2:4);
    this.emit('hit',o,{dealt,speed,dir,type});
  }
  breakShield(b) {
    b.guarding=false;b.shield=b.shieldStun=b.parry=0;b.stun=80;b.shieldWait=96;b.regen=60;
    this.emit('break',b);
  }
  breakFort(id) {
    this.emit('ice',this.birds[id],'',this.forts[id].x,this.forts[id].y-38);
    this.forts[id]=null;
  }
  projectiles() {
    this.shots=this.shots.filter(s=>{
      const b=this.birds[s.id], o=this.target(b,s);
      const prev=s.y;
      if(s.kind==='comet' && s.life>40) {s.life--;return true;}
      s.x+=s.vx; s.y+=s.vy;
      s.vy+=s.kind==='egg'?.075:s.kind==='comet'?1.4:.56;
      const fort=this.forts[o.id];
      if(fort && Math.abs(s.x-fort.x)<s.r+40 && Math.abs(s.y-fort.y+42)<s.r+42) {
        fort.hp-=s.damage*2; this.emit('ice',b,'',s.x,s.y); return false;
      }
      if(!o.respawn && !o.invuln && Math.hypot(s.x-o.x,s.y-o.y+40)<=s.r+40) {
        this.hit(b,o,s.damage,s.force,-.52,s.kind,{use:s.use});
        return false;
      }
      // Fortress waves target the victim's level, passing through higher perches.
      if(s.kind==='comet' && s.y+s.r>=s.goal) {
        this.emit('ice',b,'',s.x,s.goal); return false;
      }
      if(s.vy>=0 && s.kind!=='comet') {
        const p=this.arena.surface(s.x,prev+s.r);
        if(p && s.y+s.r>=p.y && prev+s.r<=p.y+.01) {
          if(s.kind==='ice'||s.kind==='ball') {s.y=p.y-s.r;s.vy=0;}
          else { this.emit(s.id?'ice':'land',b,'',s.x,s.y);return false; }
        }
      }
      return --s.life>0 && s.x>this.arena.left-600 && s.x<this.arena.right+600 && s.y<this.arena.bottom+620;
    });
  }
  ko(b) {
    interrupt(this,b);
    if(b.y>this.arena.bottom+510)this.record(b,7);
    const by=b.lastHit&&this.birds[b.lastHit.id];
    if(by&&by.side!==b.side&&this.ticks-b.lastHit.tick<=480&&(by.id===0||this.mode==='local')){
      this.record(by,0);this.record(by,1);
      if(b.stocks===1){
        const set=this.feats[by.id].eliminated;
        set.add(b.id);
        if(this.birds.every(o=>o.side===by.side||set.has(o.id)))this.record(by,2);
      }
    }
    b.lastHit=null;b.geyser=false;
    this.emit('ko',b);
    if(this.forts[b.id]) this.breakFort(b.id);
    this.objects=this.objects.filter(e=>e.id!==b.id);
    this.shots=this.shots.filter(s=>s.id!==b.id);
    b.stocks--; b.respawn=72; b.held=0; b.guarding=false;
    b.percent=0; b.ult*=.5; release(b);
    this.freeze=8;
  }
}
