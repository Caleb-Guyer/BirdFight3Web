import {world} from './specials/world.js';
import {CrowMinion,VultureSpecials} from './specials/desktop.js';
import {applyBuffs} from './powerups.js';
import {rockBird,rockSkin} from './null-selector.js';
import {spawnPoint} from './sudden-death.js';
import {interrupt} from './grabs.js';

// BirdGame3 applies boss tuning to the base multipliers, then Versus
// applies the chosen stamina limit to every player. Smash still uses %.
const thresholds=[840,660,500,240];
export function awaken(b){
  b.nullRock=true;b.skinKey=rockSkin;b.rockPhase=0;b.ascended=b.recovering=false;b.bossHealth=1000;
  b.rockSize=b.size=3.6;
  const p=rockBird(b.baseProfile||b.profile);
  p.dealt*=1.78*.97;p.speed*=1.04*.98;
  b.baseProfile=b.profile=p;
}
function ascend(g,b){
  b.ascended=true;b.rockSize=b.size=3.6*1.18;
  const p=b.baseProfile;
  b.baseProfile={...p,name:'True Null Rock',dealt:p.dealt*1.34,speed:p.speed*1.18};
  if(b.buffs)applyBuffs(g,b);else b.profile=b.baseProfile;
  if(g.names&&!g.slots[b.id].name)g.names[b.id]=g.names[b.id].replace('The Null Rock','True Null Rock');
  if(b.title)b.title='True Null Rock';
}
function shift(g,b){
  const phase=b.rockPhase++,w=world(g),actor=w.players[b.id];
  actor.nullRockInvincibilityTimer=135+phase*18;
  actor.nullRockShieldFxCooldown=0;
  actor.carrionSwarmTimer=Math.max(actor.carrionSwarmTimer,190+phase*20);
  VultureSpecials.applyNullRockRecoveryCooldown(actor,Math.floor(VultureSpecials.nullRockSpecialCooldown(actor,false)/2));
  b.stun=0;b.vx*=.35;b.vy=Math.min(b.vy,-5.5);
  const y=actor.bodyCenterY(),lane=(offset,low,high)=>Math.max(low,Math.min(high,y+offset));
  const giant=(left)=>w.summonDarkForceWing(actor,CrowMinion.VARIANT_GIANT_CROW,2,lane(-260,160,2160),left);
  const raven=(n,left)=>w.summonDarkForceWing(actor,CrowMinion.VARIANT_RAVEN,n,lane(-60,180,2220),left);
  const dark=(n,left)=>w.summonDarkForceWing(actor,CrowMinion.VARIANT_VOID_RAVEN,n,lane(130,220,2270),left);
  w.run(()=>{
    if(phase===0)giant(true);
    if(phase===1)raven(4,false);
    if(phase===2){raven(3,true);dark(2,false);}
    if(phase===3){giant(false);dark(3,true);}
  });
  if(phase===2){
    ascend(g,b);
    actor.nullRockInvincibilityTimer=220;actor.carrionSwarmTimer=Math.max(320,actor.carrionSwarmTimer);
  }
  g.adventure?.shell(b,phase);
  g.freeze=Math.max(g.freeze,phase===2?18:10+phase*2);
  const stage=g.arena.stage;
  stage.shakeIntensity=Math.max(stage.shakeIntensity,phase===2?44:24+phase*4);
  stage.flashAlpha=Math.max(stage.flashAlpha,phase===2?.94:.72);
  g.emit('spawn',b);g.emit('call',b,phase===2?'TRUE NULL ROCK':b.ascended?'DIVINE SHELL':'VOID SHELL');
}
export function shellDamage(g,b,amount){
  if(!b.nullRock||!b.hp||amount<=0)return amount;
  const health=b.hp-b.percent;
  while(b.rockPhase<thresholds.length){
    const gap=health-thresholds[b.rockPhase];
    if(gap<=.0001){b.rockPhase++;continue;}
    if(amount<gap-.0001)break;
    shift(g,b);return gap;
  }
  return amount;
}

// The lower void triggers a return flight. Side and top blast zones still KO.
export function voidReturn(g,b){
  if(!(b.nullRock||b.nullRoc)||!g.arena.island)return false;
  const actor=world(g).players[b.id];
  if(!actor.nullRockVoidRecoveryTimer){
    if(b.y<=g.arena.mainland(b.x).y+260)return false;
    interrupt(g,b);VultureSpecials.reset(actor,false);
    b.recovering=true;b.held=0;b.move=null;b.guarding=false;b.stun=b.jump=b.ledge=b.tumble=0;b.floor=null;
    actor.nullRockVoidRecoveryTimer=42;
    actor.nullRockInvincibilityTimer=Math.max(72,actor.nullRockInvincibilityTimer);
    actor.carrionSwarmTimer=Math.max(70,actor.carrionSwarmTimer);
    g.addToKillFeed(b.profile.name+' refuses the void and flies back to the stage!');
    g.emit('call',b,'VOID RECOVERY');
  }
  const target=spawnPoint(g.arena,b.size);
  const dx=target.x-b.x,dy=target.y-120-b.y,frames=Math.min(18,actor.nullRockVoidRecoveryTimer);
  b.vx=Math.max(-58,Math.min(58,dx/frames));
  b.vy=Math.max(-62,Math.min(dy< -80?-18:34,dy/frames));
  b.x+=b.vx;b.y+=b.vy;
  if(--actor.nullRockVoidRecoveryTimer===0||Math.hypot(dx-b.vx,dy-b.vy)<=54){
    actor.nullRockVoidRecoveryTimer=0;b.recovering=false;
    b.x=target.x;b.y=target.y-120;b.vx=b.vy=0;b.double=true;
    actor.nullRockInvincibilityTimer=Math.max(actor.nullRockInvincibilityTimer,45);
  }
  return true;
}
