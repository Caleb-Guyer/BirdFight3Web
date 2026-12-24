import {profiles} from './match.js';
import {currentActor,world} from './specials/world.js';
import {healFighter} from './specials/support.js';
import {pickupParticles} from './art/pickups.js';
import {bodyScale} from './hitboxes.js';
const buffs=['Speed','Rage','Shrink','Neon','Thermal','Vine','Overcharge','Titan'];
export const commonItems=['Health','Speed','Rage','Shrink','Overcharge','Titan'];

// Classic, Boss Rush and Ashfall apply Turbo Brawl to the base profile.
export function applyBuffs(game,b){
  const m=game.mutator,t=b.buffs,base=b.baseProfile||profiles[b.key];
  const titan=t.Titan||m==='Titan Rumble',rapid=t.Overcharge||m==='Overcharge Brawl';
  const legacy=game.legacyItems,neon=legacy&&t.Neon;
  const power=Math.max(t.Rage?t.power??2:1,m==='Rage Frenzy'?1.6:1,
    m==='Titan Rumble'||titan&&(legacy||!t.Rage)?1.4:1,
    m==='Overcharge Brawl'||legacy&&rapid?1.35:1,neon?1.3:1);
  const turbo=m==='Turbo Brawl'&&!!game.rules;
  const speed=(neon?2.4:t.Speed?t.haste??1.7:1)*(turbo?1.14:1);
  b.speedBoost=speed;
  const old=bodyScale(b);
  const normalSize=b.nullRock?b.rockSize:b.baseSize||1;
  const scale=t.Shrink?(legacy?.65:.6):titan?1.35:1;
  b.size=legacy&&b.nullRock?normalSize:normalSize*scale;
  // Airborne resizes keep the top left fixed. Grounded fighters keep their feet.
  const delta=bodyScale(b)-old;
  if(!legacy&&!b.floor&&delta){b.x+=40*delta;b.y+=80*delta;}
  // Rapid normals already use a shorter cooldown in combat.js. Shrink
  // scales damage through size, without a second damage penalty.
  b.profile={...base,speed:base.speed*speed,rate:base.rate*(legacy&&rapid?2:1),
    dealt:base.dealt*(legacy&&t.Shrink?.65:power)*(turbo?1.12:1)};
}
const pickupText={
  Health:'grabbed HEALTH! +40 HP',Speed:'got SPEED BOOST!',Rage:'is ENRAGED!',Shrink:'SHRANK + WEAKENED enemies!',
  Neon:'grabbed NEON BOOST! HYPERSPEED!',Thermal:'rides a THERMAL! SOARING!',Vine:'grabbed VINE GRAPPLE! One summoned swing!',
  Overcharge:'got OVERCHARGE! Special reset + rapid attacks!',Titan:'entered TITAN FORM! (attack + defense)'
};
export function takeItem(game,b,kind,item){
  game.pickup(b,{Neon:11,Thermal:13,Vine:16}[kind]);
  if(kind==='Health'){
    // Desktop heal() reduces Smash damage even under Versus Stamina rules.
    // That counter is independent of the stock's remaining health.
    if(game.legacyItems||!b.stamina&&!b.staminaBoss)healFighter(b,40);
  }
  else if(kind==='Shrink'){
    for(const o of game.birds){
      if(o.respawn||o.nullRock||!(game.canHit?game.canHit(b,o):b.side!==o.side))continue;
      if(!game.legacyStockState&&(o.invuln||currentActor(game,o)?.isCombatInvulnerable()))continue;
      if(!game.legacyItems&&(!o.stocks||currentActor(game,o)?.isNullRockForm()))continue;
      o.buffs.Shrink=Math.max(360,o.buffs.Shrink||0);applyBuffs(game,o);
    }
  }else{
    const t=b.buffs;
    if(game.legacyItems){
      t[kind]=({Speed:480,Rage:420,Neon:360,Thermal:600,Vine:480,Overcharge:300,Titan:420})[kind];
      if(kind==='Overcharge')b.cooldown={};
      if(kind==='Thermal'){b.vy=-27;b.floor=null;b.canRise=b.double=true;}
    }else switch(kind){
      case 'Speed':t.Speed=480;t.haste=1.7;break;
      case 'Rage':t.Rage=420;t.power=2;break;
      case 'Neon':
        Object.assign(t,{Neon:180,Speed:360,haste:2.4,Rage:360,power:1.3});
        b.double=true;
        break;
      case 'Thermal':t.Thermal=600;break;
      case 'Vine':t.Vine=480;break;
      case 'Titan':
        t.Titan=420;
        if(t.Rage)t.power=Math.max(t.power??2,1.4);
        break;
      case 'Overcharge':
        // The cooldown object also identifies this life to the move engine.
        // Replacing it would clear active traps, summons and directional reuse.
        world(game).players[b.id].specialCooldown=0;
        t.Overcharge=Math.max(t.Overcharge||0,300);
        t.power=Math.max(t.Rage?t.power??2:t.Titan?1.4:1,1.35);
        t.Rage=Math.max(t.Rage||0,260);
        break;
    }
    if(kind==='Neon'){b.vy=-18;b.vx=b.facing*24;b.floor=null;}
    applyBuffs(game,b);
  }
  if(!game.legacyItems){
    const impact={Thermal:[15,10],Titan:[18,0],Vine:[18,10],Neon:[20,12]}[kind];
    if(impact){
      const stage=game.arena.stage;
      stage.shakeIntensity=Math.max(stage.shakeIntensity,impact[0]);
      stage.hitstopFrames=Math.max(stage.hitstopFrames,impact[1]);
    }
  }
  game.addToKillFeed(game.feedName(b)+' '+pickupText[kind]);
  if(!game.legacyItems)pickupParticles(world(game),b,kind,item);
  else game.emit('spawn',b);
  game.emit('call',b,b.tag+' • '+kind.toUpperCase());
}
export function tickBuffs(game){
  for(const b of game.birds)if(!b.respawn){
    // An already depleted Stamina fighter starts its next update on the
    // nest. As with kit timers, don't spend an extra tick on the old life.
    if(!game.legacyStockState&&b.stamina&&b.percent>=b.hp)continue;
    for(const k of buffs)if(b.buffs[k]&&!--b.buffs[k])applyBuffs(game,b);
  }
}
// Revisions 6–10 modelled a wave as a short-lived linear hazard.
export function tickCrows(game){
  const a=game.arena;
  if(game.mutator==='Crow Surge'&&game.simTick%361===0){
    game.addToKillFeed('MUTATOR: Crow surge wave!');
    const n=2+Math.floor(game.random()*2);
    for(let i=0;i<n;i++)for(const dir of [-1,1]){
      game.crows.push({x:a.center-dir*1050,y:-52-i*108,vx:dir*(4.5+game.random()*2),vy:game.random()-.5,life:460});
    }
  }
  game.crows=game.crows.filter(c=>{
    c.x+=c.vx;c.y+=c.vy;
    const b=game.birds.find(b=>!b.respawn&&!b.invuln&&Math.hypot(b.x-c.x,b.y-42-c.y)<58);
    if(b&&!b.guarding)a.hurt(game,b,9,-10);
    return !b&&--c.life>0;
  });
}
