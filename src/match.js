import {stockLoss} from './finishers.js';
import {diagnostics} from './diagnostics.js';
import {applyDamage,healthArena,healthBounds} from './health.js';
import {shellDamage,voidReturn} from './null-rock.js';
import {decideMatch} from './sudden-death.js';
import {beginReturn,stockPoint,returnToNest,finishReturn,leaveNest} from './respawn.js';
import {applyBuffs} from './powerups.js';
import {world} from './specials/world.js';
import {SoundCues} from './audio/cues.js';
import {ringOut} from './art/scene.js';
import {cpuInput} from './cpu.js';
import { altitudeBonus, dashTap, horizontal, integrate, inWater, jump, jumpInput, thermals } from './movement.js';
import { bodyScale } from './hitboxes.js';
import { normal, airVariant, advanceNormal, contact, useMoveName, connect, launch } from './combat.js';
import { defenseTick, defenseInput, moveDodge, guard, block, landing, techSurface, wake, catchEdge, ledgeTick } from './defense.js';
import { grabContact, positionHeld, hold, mash, interrupt } from './grabs.js';
import { Arena, battlefield } from './arena.js';
import { birds } from './catalog.js';
import { useMove, effects, defend, modifyDamage, onDamage, tickSpecial, postMove, refreshViews, hanging, breakFort, resetStockSpecials } from './moves.js';
// A fighter's position is the midpoint between their feet. All times are ticks.
export const HZ = 60, LIMIT = 150 * HZ, STOCKS = 3;
import {LEFT,RIGHT,UP,ATTACK,SPECIAL,DOWN,TAUNT,GRAB,CYCLE,AIM_UP,AIM_DOWN} from './buttons.js';
export * from './buttons.js';
const taunts=['Flipped off','Challenged','Mooned'];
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
    id,key,profile,side,facing:sign,...arena.starts[side],vx:0,vy:0,
    flying:key==='bat'||key==='pterodactyl',ice:key==='penguin',
    nectarSpeed:0,nectarBoost:1,nectarHover:0,vine:null,vineFrames:0,
    resource:['opiumbird','heisenbird'].includes(key)?100:key==='goose'?28:0, cargo:0, followers:key==='rooster'?1:0, airCut:false,
    mark:0,slow:0,brittle:0,momentum:0,anchor:null,copy:null,haste:0,hang:0,
    portal:0,wind:0,shock:0,plate:0,plateWait:0,ledgeSide:0,skip:null,
    stocks:STOCKS, percent:0, ult:0, shield:60, guarding:false, parry:0, regen:0,
    stun:0, invuln:0, lag:0, dash:0, double:true, canRise:true, jump:0, coyote:0,
    move:null, last:0, tap:0, tapTime:0, shieldTap:0, buffer:0, bufferTime:0,
    cooldown:{}, respawn:0, flash:0, brain:null, drop:0, flight:0,
    launched:false, jumpBuffer:0, dashWait:0, fastFall:false, speedBoost:1, momentumGrace:0, stuffed:0, drowsy:0,
    held:0, ledge:0, ledgeLock:0, edge:null, regrabs:0, ledgeAction:null, ledgeDelay:0,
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
export function resetAir(b) {
  b.airDodge=b.canRise=b.double=true;
  b.flight=b.drop=0;b.fastFall=false;b.skip=null;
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
  constructor(mode='normal', seed=0x5b1d3, keys=['eagle','penguin'], stage=battlefield,style) {
    this.keys=[...keys];
    this.arena=new Arena(stage,seed,style);
    this.forts=[null,null];this.objects=[];
    this.mode=mode;
    this.seed=seed>>>0;
    this.birds=this.keys.map((key,i)=>fighter(i,key,this.arena));
    this.shots=[];
    this.events=[];
    this.killFeed=[];
    this.projectedHitstop=true;
    this.sounds=new SoundCues();
    this.time=LIMIT;
    this.ticks=0;
    this.freeze=0;
    this.winner=null;
    this.overtime=false;
    this.feats=this.birds.map(()=>({totals:{},saved:{}}));
  }
  get playerCount(){return this.birds.length;}
  record(b,id,amount=1){
    if(b.cpu||b.id!==0&&(this.solo||this.mode!=='local'||b.id!==1))return;
    const totals=this.feats[b.id].totals;
    totals[id]=(totals[id]||0)+amount;
  }
  pickup(b,kind){
    this.record(b,6);
    if(kind)this.record(b,kind);
  }
  target(b){return this.birds[1-b.id];}
  get fort(){return this.forts[1]||this.forts[0];}
  get introFrames(){return this.arena.stage.tickOffset;}
  get simTick(){return this.ticks+this.introFrames;}
  random() {
    if(this.simRandom)return this.simRandom.nextDouble();
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  randomIndex(n){return this.simRandom?.nextInt(n)??Math.floor(this.random()*n);}
  feedName(b){
    return this.names?.[b.id]||b.title||b.profile.name;
  }
  addToKillFeed(message){
    if(!message?.trim())return;
    this.killFeed.unshift(message);
    if(this.killFeed.length>6)this.killFeed.pop();
  }
  emit(kind,b,detail='',x=b.x,y=b.y-44) {
    if(kind==='jump')this.sounds.playSwingSfx();
    if(kind==='break')this.addToKillFeed(this.feedName(b)+"'S SHIELD BROKE!");
    if(kind==='slam')this.addToKillFeed(this.feedName(b)+' SLAMMED THE GROUND!');
    this.events.push({kind,id:b.id,x,y,detail,facing:b.facing});
  }
  tauntMessage(b){
    const action=taunts[(b.taunt||1)-1].toUpperCase();
    this.addToKillFeed(this.feedName(b)+' '+action+' EVERYONE!');
    this.emit('call',b,action);
  }
  handleTaunts(b,mask,pressed){
    const cpu=b.cpu||b.id!==0&&(this.solo||this.mode!=='local');
    // The desktop fighter clock and the human input handler both tick
    // the cooldown. A taunt is a pose, independent of attack recovery.
    if(b.tauntTimer>0)b.tauntTimer--;
    if(b.tauntCooldown>0)b.tauntCooldown=Math.max(0,b.tauntCooldown-(cpu?1:2));
    if(b.tauntCooldown)return;
    if((this.legacyCredit?pressed:mask)&CYCLE){
      b.taunt=((b.taunt||0)%3)+1;
      if(!this.legacyCredit)b.tauntCooldown=30;
      this.emit('call',b,taunts[b.taunt-1].toUpperCase());
    }else if(!this.legacyCredit&&(mask&TAUNT)&&(b.taunt||cpu)){
      b.taunt||=1;
      b.tauntTimer=cpu?50:60;
      b.tauntCooldown=cpu?300:120;
      if(!cpu)this.record(b,8);
      this.emit('swing',b);
      this.tauntMessage(b);
    }
  }
  cpu(b,o) {return cpuInput(this,b,o);}
  step(p1=0,p2=0) {
    this.events.length=0;this.sounds.clear();
    if(this.winner!==null) return;
    if(this.freeze>0) { this.freeze--; return; }
    this.ticks++;
    if(!this.overtime)this.time--;
    this.arena.tick(this);
    effects(this);
    const [a,b]=this.birds;
    if(this.mode!=='local'&&!b.nest) p2=this.cpu(b,a);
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
    for(const f of this.birds) {
      if (!f.respawn && this.arena.outside(f)) this.ko(f);
    }
    if(!a.stocks||!b.stocks||(!this.overtime&&this.time<=0)){
      decideMatch(this,(i,stocks)=>({...fighter(i,this.keys[i],this.arena),stocks}));
    }
  }
  input(b,o,mask) {
    if(returnToNest(this,b,mask))return;
    if(b.nestFloor&&b.invuln<=1)leaveNest(b);
    if(b.nullRock){b.stun=0;if(b.recovering){b.last=mask;return;}}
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
    for(const k of ['ambush','invuln','stun','lag','parry','regen','flash','tapTime','dash','dashWait','stuffed','drowsy','drop','ledgeLock','bufferTime']) if(b[k]>0)b[k]--;
    defenseTick(b,pressed);
    for(const k in b.cooldown){
      if(['up','down','neutral','side'].includes(k))continue;
      const rapid=this.legacyItems&&k==='attack'&&(b.buffs?.Overcharge||this.mutator==='Overcharge Brawl');
      b.cooldown[k]=Math.max(0,b.cooldown[k]-p.rate/(rapid?2:1));
    }
    if(!b.bufferTime) b.buffer=0;
    this.handleTaunts(b,mask,pressed);
    if(pressed&actions){b.buffer=pressed&actions;b.bufferTime=8;b.bufferMask=mask;}
    if(b.vine)return;
    if(b.buffs?.Vine&&!b.floor&&!b.stun&&!b.held&&!b.move&&(pressed&SPECIAL)
        &&this.arena.stage.players[b.id]?.grapple())return;
    if(b.held){mash(this,b,o,pressed);return;}
    if(b.ledge){ledgeTick(this,b,mask,dir);return;}
    if(b.downed){wake(this,b,pressed,dir);return;}
    if(hanging(this,b,pressed))return;
    const drop=jumpInput(this,b,mask,pressed);
    if(drop||b.stun)return;
    if(b.shieldStun){horizontal(this,b,dir);return;}
    if(b.move) {
      const aim=(mask&AIM_UP?UP:0)|(mask&AIM_DOWN?DOWN:0);
      this.advance(b,o,mask|aim,pressed);
      return;
    }
    if(b.lag){b.vx*=b.floor?.76:.88;return;}
    if(!inWater(this,b)&&defenseInput(this,b,mask,pressed,dir))return;
    dashTap(this,b,dir,pressed);
    if(this.legacyCredit&&(pressed&TAUNT)&&b.floor&&!b.jump&&!b.guarding){
      b.vx=0;start(b,'taunt',44,{variant:b.taunt||1});this.record(b,8);this.emit('swing',b);
      this.tauntMessage(b);
      return;
    }
    if(b.jump){
      if(!up)b.shortHop=true;
      if(!--b.jump){
        horizontal(this,b,dir);jump(this,b,b.shortHop);return;
      }
    }
    if(b.hopMove){horizontal(this,b,dir);return;}
    if (b.buffer && canAct(b)) {
      const buffered=b.buffer,input=b.bufferMask,aim=direction(input);
      const low=input&(DOWN|AIM_DOWN),high=input&(UP|AIM_UP);
      const way=low?'down':high?'up':aim?'side':'neutral';
      if(buffered&GRAB&&b.floor&&!b.cooldown.grab){
        if(aim)b.facing=aim;
        b.buffer=0;if(!b.nestFloor)b.invuln=0;b.cooldown.grab=20;
        start(b,'grab',20);this.emit('swing',b);return;
      }
      if(buffered&SPECIAL){
        b.buffer=0;if(!b.nestFloor)b.invuln=0;
        if(aim)b.facing=aim;
        if(this.special(b,o,way)){b.meteor=b.tumble=0;return;}
      }
      if(buffered&ATTACK&&!b.cooldown.attack){
        b.buffer=b.tumble=b.meteor=0;if(!b.nestFloor)b.invuln=0;
        if(!b.floor){
          normal(this,b,airVariant(b,aim,high,low));
        }else if(pressed&UP&&!b.jump){
          b.jump=2;b.shortHop=true;b.guarding=false;b.jumpBuffer=0;
          b.hopMove=airVariant(b,aim,input&AIM_UP,input&AIM_DOWN);horizontal(this,b,dir);
        }else{
          if(aim)b.facing=aim;
          if(b.dash&&aim)normal(this,b,'DASH_ATTACK');
          else if(low||aim||high)start(b,'windup',65,{way:low?'down':aim?'side':'up'});
          else normal(this,b,'NEUTRAL');
        }
        return;
      }
    }
    const wantsJump=b.jumpBuffer>0&&(b.floor||pressed&UP)&&!b.jump;
    if(wantsJump&&!inWater(this,b)){
      if(b.floor){b.jump=2;b.jumpBuffer=0;b.shortHop=!up;}
      else if(b.coyote)jump(this,b);
      else if(b.key==='pigeon'&&b.double)jump(this,b,false,true);
    }
    guard(this,b,down);
    horizontal(this,b,dir);
  }
  special(b,o,way) {
    const ultimate=way==='neutral'&&b.ult>=100&&!b.noUlt;
    const index=ultimate?4:['neutral','side','up','down'].indexOf(way);
    const prev=b.cast;
    b.cast=useMoveName(this,b,b.profile.moves[index]);
    if(!this.performSpecial(b,o,way,ultimate)){b.cast=prev;return false;}
    diagnostics.get(this)?.cast(b,b.cast,true);
    return true;
  }
  performSpecial(b,o,way,ultimate) {
    return useMove(this,b,o,way,ultimate);
  }
  advance(b,o,mask,pressed) {
    const m=b.move,dir=direction(mask);
    m.t++;
    if(m.skill)return;
    if(m.type==='windup'||m.type==='attack'){advanceNormal(this,b,m,mask,dir);return;}
    if(m.type==='dodge'){moveDodge(b,m);return;}
    if(m.type==='hold'){hold(this,b,o,m,mask,pressed,dir);return;}
    if(m.t>=m.duration)release(b);
  }
  motion(b) {
    if(b.nest){finishReturn(b);return;}
    if(voidReturn(this,b))return;
    if(b.ledge||b.vine)return;
    const from=b.y,oldX=b.x,wasOn=b.floor;
    integrate(this,b,tickSpecial);
    if(healthArena(this,b))healthBounds(this,b);
    if(this.arena.ceiling&&b.vy<0&&b.y+this.arena.origin-80*bodyScale(b)<this.arena.ceiling){
      b.y=this.arena.ceiling-this.arena.origin+80*bodyScale(b)+.5;b.vy=0;
    }
    if(!wasOn)techSurface(this,b,oldX,from);
    b.floor=null;
    if(b.vy>=0) {
      const p=this.arena.landing(b,oldX,from);
      if(p && b.y>=p.y && from<=p.y+(p.bank?8:.01)) {
        const impact=b.vy;
        b.y=p.y; b.vy=0; b.floor=p;
        resetAir(b);
        if(!wasOn) {
          landing(this,b,impact);
          if(from<p.y-4) this.emit('land',b);
          if(b.stun) b.vx*=.78;
        }
      }
    }
    if(b.nestFloor&&b.floor!==b.nestFloor)leaveNest(b);
    const stage=this.arena.stage;
    if(stage.frostbiteSnowbanks.length)stage.resolveFrostbiteSnowbankCollision(
      stage.players[b.id],oldX+3000-40*bodyScale(b),from+this.arena.origin-80*bodyScale(b));
    // Let a dive resolve its landing before a vent lifts the bird again.
    const landingDive=b.move?.type==='fall'||(!this.legacyOpening&&stage.fx?.players[b.id]?.pelicanKeelDiveActive);
    if(!b.floor||!landingDive)thermals(this,b,oldX,from);
    if(wasOn && !b.floor && b.vy>=0){
      b.coyote=6;
      if(b.move?.type==='dodge'){release(b);b.invuln=0;}
      b.downed=0;
    }
    if(!b.floor && !b.stun && !b.ledgeLock && !b.move && !inWater(this,b) &&
       this.arena.catchLedge(b,oldX)) {
      catchEdge(this,b);resetAir(b);
    }
    postMove(this,b,oldX,from);
  }
  strike(b,o,hits) {
    const m=b.move;
    if(!m||m.skill||m.hit||b.respawn||b.held)return;
    if(m.type==='grab')grabContact(this,b,o);
    if(m.type==='attack')contact(this,b,o,m,hits);
  }
  hit(b,o,damage,force,angle,type,source) {
    if(o.invuln||o.respawn||source?.m?.cancelled)return;
    const use=source?.use;
    if(use&&!source.m){
      damage*=use.scale;
      force*=.75+.25*use.scale;
    }
    const dir=Math.sign(o.x-b.x)||b.facing;
    const base=damage*(source?.native?1:b.profile.dealt*o.profile.taken*altitudeBonus(this,b));
    const amount=defend(this,b,o,base,source);
    if(!amount)return;
    connect(b,use);
    if(!source?.bypass&&type!=='throw'&&type!=='pummel'&&block(this,b,o,amount,source?.m?damage:source?.native?0:force,dir))return;
    const adjusted=modifyDamage(this,b,o,amount,source);
    if(adjusted<=0)return;
    const hit=shellDamage(this,o,source?.native?adjusted:Math.max(1,Math.round(adjusted)));
    o.flash=6;
    const speed=type==='pummel'||source?.native?0:launch(this,b,o,hit,force,angle,type,source,dir);
    const before=o.percent,dealt=applyDamage(this,o,hit,b.id);
    diagnostics.get(this)?.hit(b,use,dealt,source?.native);
    if(this.stats)this.stats[b.id].damage+=Math.round(this.legacyCombat?o.percent-before:dealt);
    if(!source?.summon){
      meter(b,dealt*(source?.native ? .35 : .83));
      meter(o,dealt*(source?.native ? .45 : .52));
    }
    if(type==='pummel'){
      this.sounds.playHitSound(dealt);
      this.freeze=Math.max(this.freeze,2);
      this.emit('hit',o,{dealt,speed:0,dir,type});return;
    }
    if(type==='throw'||!source?.native&&dealt>=5){
      const verb=source?.throw?.verb||(dealt>=35?'BRUTALIZED':dealt>=25?'SMASHED':'hit');
      const amount=type==='throw'?Math.round(dealt):Math.trunc(dealt);
      this.addToKillFeed(this.feedName(b)+' '+verb+' '+this.feedName(o)+'! -'+amount+' HP');
      if(o.hp&&o.percent>=o.hp)this.addToKillFeed('ELIMINATED '+this.feedName(o)+'!');
    }
    if(!source?.native){
      if(type==='throw'){
        if(dealt>=4)this.sounds.playHitSound(dealt);
      }else this.sounds.impact(o.vx,o.vy,dealt,!!o.hp&&o.percent>=o.hp);
    }
    if(!onDamage(this,b,o,dealt,force,source,type))return;
    o.hang=o.held=o.jump=o.dash=o.ledge=o.parry=o.shieldStun=0;
    o.hopMove=o.ledgeAction=o.edge=null;o.guarding=false;
    release(o);
    if(source?.native)return;
    this.freeze=Math.max(this.freeze,speed>=13?6:speed<8?2:4);
    this.emit('hit',o,{dealt,speed,dir,type});
  }
  breakShield(b) {
    b.guarding=false;b.shield=b.shieldStun=b.parry=0;b.stun=80;b.shieldWait=96;b.regen=60;
    this.sounds.playShieldBreakSfx();
    this.emit('break',b);
  }
  breakFort(id) {
    this.emit('ice',this.birds[id],'',this.forts[id].x,this.forts[id].y-38);
    breakFort(this,id);
  }
  projectiles(){
    // Desktop checks contact against the post-movement bodies and includes
    // both edges of a new Crow Surge in this frame's world update.
    const w=world(this);
    if(!this.legacyItems&&w.crowMinions.length)w.run(()=>w.updateCrows());
    this.arena.stage.after(this);
    refreshViews(this,true);
  }
  respawn(b){
    Object.assign(b,fighter(b.id,b.key,this.arena),{stocks:b.stocks,ult:b.ult});
  }
  // Regular losses and Sudden Death use the same desktop stock reset.
  // Read these first since Classic can replace the fighter in place.
  spawnStock(b,tiebreakerSpawn){
    const {ult,stale,buffs,cooldown}=b;
    if(tiebreakerSpawn)b=tiebreakerSpawn(b.id,1);
    else this.respawn(b);
    if(!this.legacyStocks)b.ult=ult;
    if(this.legacyStockState)return b;
    b.stale=stale;
    if(cooldown.attack)b.cooldown.attack=cooldown.attack;
    if(buffs){
      b.buffs=buffs;
      applyBuffs(this,b);
    }
    resetStockSpecials(this,b);
    return b;
  }
  ko(b) {
    b.nest=b.nestFloor=null;
    const zone=this.arena.exitZone(b);
    this.sounds.playZombieFallSfx();
    if(zone)this.sounds.impact(b.vx,b.vy,42+Math.hypot(b.vx,b.vy)*.45,true);
    interrupt(this,b);
    if(zone==='BOTTOM'||zone==='HARBOR'&&!healthArena(this,b))this.record(b,7);
    // Resolve the attacker once for the score, feed and achievements.
    const hit=b.lastHit,age=hit&&this.ticks-hit.tick;
    // A blast line uses the recent Smash hit. Depleting HP requires the
    // actual finishing blow, so an environmental penalty has no attacker.
    const depleted=b.hp&&b.percent>=b.hp;
    const credit=this.legacyCredit?age<=480:depleted?hit?.lethal:age<240;
    const by=credit&&hit&&hit.id!==b.id&&!(this.training&&b.id)?this.birds[hit.id]:null;
    if(this.stats){
      this.stats[b.id].falls++;
      if(by&&(!this.legacyCredit||by.side!==b.side))this.stats[by.id].kos++;
    }
    if(by){
      this.record(by,0);this.record(by,1);
      if(this.feats[by.id]?.totals[1]>=Math.max(1,this.playerCount-1))this.record(by,2);
    }
    stockLoss(this,b,by);
    b.projectedKo=null;
    b.lastHit=null;
    ringOut(this,b);
    this.emit('ko',b);
    if(this.forts[b.id]) this.breakFort(b.id);
    this.objects=this.objects.filter(e=>e.id!==b.id);
    this.shots=this.shots.filter(s=>s.id!==b.id);
    b.stocks--;b.held=0;b.guarding=false;
    // Retiring fighters keep their Smash percentage for simultaneous KOs.
    if(b.stocks||b.hp)b.percent=0;
    release(b);
    if(this.legacyStocks||this.solo&&!this.classic?.smash){
      // Old recordings and non-stock campaign encounters use delayed spawns.
      if(this.legacyStocks)b.ult*=.5;
      b.respawn=72;
      this.freeze=this.projectedHitstop?Math.max(8,this.freeze):8;
      return;
    }
    const depletion=this.rules?.hp&&!zone,stage=this.arena.stage;
    this.freeze=Math.max(this.freeze,depletion?5:6);
    stage.shakeIntensity=Math.max(stage.shakeIntensity,depletion?14:18);
    if(!b.stocks){b.respawn=Infinity;return;}
    this.spawnStock(b);
    beginReturn(this,b,stockPoint(this,b,zone));
  }
}
