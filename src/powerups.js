import {profiles} from './match.js';
import {currentActor,world} from './specials/world.js';
import {healFighter} from './specials/support.js';
import {pickupParticles} from './art/pickups.js';
const buffs=['Speed','Rage','Shrink','Neon','Thermal','Vine','Overcharge','Titan'];
export const commonItems=['Health','Speed','Rage','Shrink','Overcharge','Titan'];

// Classic, Boss Rush and Ashfall apply Turbo Brawl to the base profile.
export function applyBuffs(game,b){
  const m=game.mutator,t=b.buffs,base=b.baseProfile||profiles[b.key];
  const titan=t.Titan||m==='Titan Rumble',rapid=t.Overcharge||m==='Overcharge Brawl';
  const neon=t.Neon&&!game.rush&&!game.standardItems;
  const power=Math.max(t.Rage?t.power??2:1,m==='Rage Frenzy'?1.6:1,titan?1.4:1,
    m==='Overcharge Brawl'||rapid&&!game.journey&&!game.rush&&!game.standardItems?1.35:1,neon?1.3:1);
  const turbo=m==='Turbo Brawl'&&!game.classic&&!game.rush&&!game.standardItems;
  const speed=(neon?2.4:t.Speed?t.haste??1.7:1)*(turbo?1.14:1);
  b.speedBoost=speed;
  const old=b.size,shrink=game.standardItems?.6:.65;
  b.size=b.nullRock?b.rockSize:(b.baseSize||1)*(t.Shrink?shrink:titan?1.35:1);
  // Airborne resizes keep the top left fixed. Grounded fighters keep their feet.
  if(game.standardItems&&!b.floor&&old!==b.size){b.x+=40*(b.size-old);b.y+=80*(b.size-old);}
  // Desktop Overcharge uses the shortened normal in combat.js. Specials keep
  // their own cooldown rate, and Shrink already affects damage through size.
  b.profile={...base,speed:base.speed*speed,rate:base.rate*(rapid&&!game.standardItems?2:1),
    dealt:base.dealt*(t.Shrink&&!game.standardItems?.65:power)*(turbo?1.12:1)};
}
const pickupText={
  Health:'grabbed HEALTH! +40 HP',Speed:'got SPEED BOOST!',Rage:'is ENRAGED!',Shrink:'SHRANK + WEAKENED enemies!',
  Neon:'grabbed NEON BOOST! HYPERSPEED!',Thermal:'rides a THERMAL! SOARING!',Vine:'grabbed VINE GRAPPLE! One summoned swing!',
  Overcharge:'got OVERCHARGE! Special reset + rapid attacks!',Titan:'entered TITAN FORM! (attack + defense)'
};
export function takeItem(game,b,kind,item){
  game.pickup(b,{Neon:11,Thermal:13,Vine:16}[kind]);
  if(kind==='Health')healFighter(b,40);
  else if(kind==='Shrink'){
    for(const o of game.birds){
      if(o.respawn||o.nullRock||!(game.canHit?game.canHit(b,o):b.side!==o.side))continue;
      if(!game.legacyStockState&&(o.invuln||currentActor(game,o)?.isCombatInvulnerable()))continue;
      o.buffs.Shrink=360;applyBuffs(game,o);
    }
  }else{
    const rapid=b.buffs.Overcharge||0;
    b.buffs[kind]=({Speed:480,Rage:420,Neon:360,Thermal:600,Vine:480,Overcharge:300,Titan:420})[kind];
    if(game.journey||game.rush||game.standardItems){
      if(kind==='Rage')b.buffs.power=2;
      if(kind==='Speed')b.buffs.haste=1.7;
      if(game.standardItems&&kind==='Titan'&&b.buffs.Rage)b.buffs.power=Math.max(b.buffs.power,1.4);
      if((game.rush||game.standardItems)&&kind==='Neon'){
        Object.assign(b.buffs,{Neon:180,Speed:360,haste:2.4,Rage:360,power:1.3});
        b.double=true;
      }
      if(kind==='Overcharge'){
        b.buffs.Overcharge=Math.max(rapid,300);
        b.buffs.power=Math.max(b.buffs.Rage?b.buffs.power:1,1.35);
        b.buffs.Rage=Math.max(b.buffs.Rage||0,260);
        world(game).players[b.id].specialCooldown=0;
      }
    }else if(kind==='Overcharge')b.cooldown={};
    if(kind==='Neon'){b.vy=-18;b.vx=b.facing*24;b.floor=null;}
    if(kind==='Thermal'&&!game.standardItems){b.vy=-27;b.floor=null;b.canRise=b.double=true;}
    applyBuffs(game,b);
  }
  if(game.standardItems){
    const impact={Thermal:[15,10],Titan:[18,0],Vine:[18,10],Neon:[20,12]}[kind];
    if(impact){
      const stage=game.arena.stage;
      stage.shakeIntensity=Math.max(stage.shakeIntensity,impact[0]);
      stage.hitstopFrames=Math.max(stage.hitstopFrames,impact[1]);
    }
  }
  game.addToKillFeed(game.feedName(b)+' '+pickupText[kind]);
  if(game.standardItems)pickupParticles(world(game),b,kind,item);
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
