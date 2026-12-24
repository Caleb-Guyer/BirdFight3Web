import {Color} from './art/canvas.js';
import {Particle} from './art/cues.js';
import {bodyScale} from './hitboxes.js';
import {spawnPoint} from './sudden-death.js';
import {interrupt} from './grabs.js';
import {profileFor} from './specials/support.js';
import {applyBuffs} from './powerups.js';
import {world} from './specials/world.js';

// Bird.tryPhoenixRebirth is independent of the Ultimate and the scripted
// Ashfall Rebirth boss phase. Keep the flag on the fighter across actor resets.
function canRebirth(g,b){
  return b.key==='phoenix'&&b.hp&&!b.reborn&&b.stocks&&!b.respawn&&!g.legacyCombat&&
    !(g.story&&b.side&&!b.reserved);
}
export function tryRebirth(g,b){
  if(!canRebirth(g,b)||b.percent<b.hp)return false;

  const w=world(g),actor=w.players[b.id],old=bodyScale(b);
  const base=b.baseProfile||(g.rules?profileFor(b.key):b.profile);
  b.baseProfile={...base,dealt:base.dealt*.8,speed:base.speed*1.35};
  b.profile={...b.baseProfile,rate:b.profile.rate};
  b.speedBoost=1;
  const size=b.baseSize??(b.buffs?1:b.size);
  b.baseSize=(size??1)*.75;
  b.size=b.baseSize;
  b.haste=0;
  // Desktop keeps the feet fixed when grounded and the upper left in flight.
  if(!b.floor&&b.y!==g.arena.surface(b.x,b.y)?.y){
    b.x+=40*(b.size-old);b.y+=80*(b.size-old);
  }
  b.reborn=actor.phoenixRebornActive=true;
  if(!g.legacyItems&&b.buffs){
    // Rebirth resets temporary power and speed. The encounter's permanent
    // mutator still applies, now relative to the smaller Phoenix.
    b.buffs.Speed=b.buffs.Rage=b.buffs.Shrink=0;
    if(g.mutator)applyBuffs(g,b);
  }
  b.hp=20;b.percent=0;b.stun=0;b.double=true;b.projectedKo=null;
  actor.phoenixAfterburnTimer=0;
  g.addToKillFeed(g.feedName(b)+' REBORN FROM THE ASHES!');
  g.freeze=Math.max(g.freeze,8);
  g.arena.stage.shakeIntensity=Math.max(g.arena.stage.shakeIntensity,18);
  for(let i=0;i<70;i++){
    const angle=w.nextParticleRandom()*2*Math.PI,speed=5+w.nextParticleRandom()*10;
    const color=w.nextParticleRandom()<.6?Color.ORANGERED:Color.GOLD;
    w.particles.push(new Particle(actor.x+40,actor.y+40,Math.cos(angle)*speed,
      Math.sin(angle)*speed-4.5,color.deriveColor(0,1,1,.9)));
  }
  return true;
}

// Resolve the hit before follow-up attacks, healing, phase gates or KO credit.
// Return the HP lost on the old body even when the new one starts at full HP.
export function applyDamage(g,b,amount,attackerId){
  const before=b.percent,hp=b.hp;
  b.percent+=amount;
  const revived=hp&&b.percent>=hp&&tryRebirth(g,b);
  if(attackerId!=null&&(amount>0||g.legacyCredit)){
    b.lastHit={id:attackerId,tick:g.ticks,lethal:!!hp&&!revived&&before<hp&&b.percent>=hp};
  }
  if(revived)return Math.max(0,hp-before);
  return amount;
}

// Story uses damage-scaled launches, but still uses the HP arena boundaries.
// Versus Stamina, like Smash, loses a stock at a blast line.
export function healthArena(g,b){
  return g.solo&&b.hp&&!g.classic?.smash&&!g.smashTie&&!g.escape&&!b.classicTarget;
}

export function healthBounds(g,b){
  const a=g.arena,s=bodyScale(b),left=b.x-40*s;
  // Normal travel stops at the edge. A fighter already beyond the outer
  // line is resolved by recoverFromExit.
  if(left<a.bounds[0]+50&&left>=a.bounds[0]-300)b.x=a.bounds[0]+50+40*s;
  if(left>a.bounds[1]-150*s&&left<=a.bounds[1]+300)b.x=a.bounds[1]-110*s;
  const overflow=80*s-a.origin-b.y;
  if(overflow>0){
    b.vy=Math.max(b.vy,1.35+Math.min(6.8,overflow*.055));
    if(overflow>100)b.y=80*s-a.origin-100;
    applyDamage(g,b,Math.min(.85,.12+overflow*.0032));
  }
}

function restorePosition(g,b,zone,nectar){
  const a=g.arena,s=bodyScale(b),side=zone==='LEFT'||zone==='RIGHT';
  const fallback=side?{x:-1000+600*b.id,y:2000}:{x:-2000+800*b.id,y:2100};
  const pos=nectar?{x:520+40*s-3000,y:1780+80*s-a.origin}:
    a.island||zone==='HARBOR'?spawnPoint(a,s):
    {x:Math.min(a.bounds[1]-110*s,fallback.x+40*s),y:fallback.y+80*s-a.origin};
  interrupt(g,b);
  Object.assign(b,pos,{vx:0,vy:0,double:true,canRise:true,floor:null,projectedKo:null,
    held:0,vine:null,ledge:0,edge:null,fastFall:false,skip:null,drop:0,launched:false});
  const floor=a.surface(b.x,b.y);
  if(floor?.y===b.y)b.floor=floor;
}

// A survivor spends neither a stock nor a life and gives no knockout credit.
export function recoverFromExit(g,b,zone){
  const a=g.arena,name=g.feedName(b),side=zone==='LEFT'||zone==='RIGHT';
  if(b.side&&b.boss&&(g.finalCore||g.e.style==='null-rock-boss')&&(b.nullRock||b.skinKey==='NULL_ROCK_VULTURE')){
    const {vx,vy}=b;
    restorePosition(g,b,zone,false);
    b.vx=side?-vx*.35:vx*.25;b.vy=side?Math.min(vy,-4):-9;
    return true;
  }
  const nectar=!b.id&&g.e.style==='nectar-dash';
  const lethal=zone==='HARBOR'||zone==='BOTTOM'&&a.island;
  b.percent=nectar?0:lethal?b.hp:Math.min(b.hp,b.percent+50);
  const fatal=b.percent>=b.hp;
  if(fatal){
    const cause=side?' FLEW INTO THE VOID!':zone==='HARBOR'?' DROWNED IN THE HARBOR!':
      a.island?' FELL INTO THE VOID!':' FELL TO THEIR DOOM!';
    g.addToKillFeed(name+cause);
    if(!canRebirth(g,b))return false;
  }else if(!nectar){
    g.addToKillFeed(name+(side?' went out of bounds... -50 HP':' fell... but survived! -50 HP'));
  }
  if(!side){
    g.stats[b.id].falls++;
    if(zone==='BOTTOM')g.record(b,7);
  }
  restorePosition(g,b,zone,nectar);
  if(fatal)tryRebirth(g,b);
  else if(!nectar)g.sounds.playZombieFallSfx();
  return true;
}
