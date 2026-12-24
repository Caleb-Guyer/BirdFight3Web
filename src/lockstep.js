// Internet play follows the desktop eight-tick input delay. A render frame
// can advance zero or several ticks. Only a complete host bundle advances one.
export const delay=8,checkEvery=120;
import {specialCheck} from './specials/world.js';
import {AIM_UP,AIM_DOWN,CYCLE} from './match.js';
const allowed=383|AIM_UP|AIM_DOWN|CYCLE;
const maskOK=n=>Number.isInteger(n)&&n>=0&&n<=allowed&&(n&~allowed)===0;
const checkKeys=['x','y','vx','vy','stocks','percent','ult','shield','stun','respawn','facing','invuln','held',
  'dodgeWait','dodgeStale','dodgeDecay','airDodge','tumble','tech','meteor','downed','locks','regrab',
  'parry','guarding','shieldStun','shieldWait','shieldHold','lag','jump','dash','ledge','ledgeLock','regrabs',
  'cpu','flight','jumpBuffer','coyote','tap','tapTime','dashWait','fastFall','drop','momentum','momentumGrace',
  'drowsy','stuffed','buffer','bufferTime','bufferMask','double','canRise','ambush','vineFrames','nectarHover','nectarSpeed','nectarBoost'];
export function stateCheck(game){
  // A diagnostic, not an authentication mechanism. Quantize fractional
  // values to tolerate harmless cross-engine floating point differences.
  const use=u=>u&&[u.name,Math.round(u.scale*1000),u.committed];
  const actor=b=>{
    const m=b.move;
    return [b.skinKey,b.hp,b.size,b.rockPhase,b.ascended,b.nest||b.nestFloor,checkKeys.map(k=>Math.round(b[k]*1000)),b.last,b.lock,b.hopMove,b.shortHop,b.ledgeAction,b.ledgeDelay,
      b.brain&&Object.keys(b.brain).sort().map(k=>[k,Math.round(b.brain[k]*1000)]),
      b.stale,use(b.cast),Object.keys(b.cooldown).sort().map(k=>[k,Math.round(b.cooldown[k]*1000)]),
      ...(game.legacyStockState?[]:[b.buffs]),
      m&&[m.type,m.t,m.kind,m.variant,m.way,m.charge,m.targets,m.lock,m.hit,use(m.use)]];
  };
  const obj=o=>[o.id,o.kind,Math.round(o.x*100),Math.round(o.y*100),o.life,use(o.use)];
  const rng=game.simRandom;
  return JSON.stringify([game.seed,...(rng?[rng.hi,rng.lo]:[]),game.ticks,game.time,game.overtime,game.freeze,game.winner,game.birds.map(actor),
    specialCheck(game),game.arena.stage.check(),game.stats,game.shots.map(obj),game.objects.filter(p=>!p.desktop).map(obj),game.items.map(obj),game.crows.map(obj)]);
}

export class Lockstep{
  constructor(size,index){
    this.size=size;this.index=index;
    this.tick=0;this.sampled=delay;
    this.partial=new Map();this.bundles=new Map();
    this.inputTicks=Array(size).fill(delay);
    this.lastBundle=delay;
    for(let i=1;i<=delay;i++)this.bundles.set(i,Array(size).fill(0));
  }
  accept(slot,tick,mask){
    if(this.index!==0||!Number.isInteger(slot)||slot<0||slot>=this.size||!maskOK(mask)||
      tick!==this.inputTicks[slot]+1||tick>this.tick+delay*3)throw Error('Invalid input');
    this.inputTicks[slot]=tick;
    const masks=this.partial.get(tick)||Array(this.size).fill(null);
    masks[slot]=mask;
    if(masks.includes(null)){this.partial.set(tick,masks);return null;}
    this.partial.delete(tick);
    this.bundle(tick,masks);
    return masks;
  }
  bundle(tick,masks){
    if(tick!==this.lastBundle+1||tick>this.sampled||!Array.isArray(masks)||masks.length!==this.size||
      !masks.every(maskOK))throw Error('Invalid frame');
    this.bundles.set(tick,masks);
    this.lastBundle=tick;
  }
  next(read,submit){
    const tick=this.tick+1;
    if(tick+delay>this.sampled){
      this.sampled=tick+delay;
      submit(this.sampled,read());
    }
    const masks=this.bundles.get(tick);
    if(!masks)return null;
    this.bundles.delete(tick);
    this.tick=tick;
    return masks;
  }
}
