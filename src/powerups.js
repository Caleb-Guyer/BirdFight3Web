import {profiles} from './match.js';
const buffs=['Speed','Rage','Shrink','Neon','Thermal','Vine','Overcharge','Titan'];

// Versus, Classic and the Daily Challenge share item effects and neutral crows.
// Classic roster data already includes Turbo Brawl's base stat multipliers.
export function applyBuffs(game,b){
  const m=game.mutator,t=b.buffs,base=b.baseProfile||profiles[b.key];
  const titan=t.Titan||m==='Titan Rumble',rapid=t.Overcharge||m==='Overcharge Brawl';
  const power=Math.max(t.Rage?t.power??2:m==='Rage Frenzy'?1.6:1,titan?1.4:1,rapid&&!game.journey?1.35:1,t.Neon?1.3:1);
  const turbo=m==='Turbo Brawl'&&!game.classic;
  const speed=(t.Neon?2.4:t.Speed?t.haste??1.7:1)*(turbo?(game.daily?1.12:1.14):1);
  b.speedBoost=speed;
  b.size=b.nullRock?b.rockSize:(b.baseSize||1)*(t.Shrink?.65:titan?1.35:1);
  b.profile={...base,speed:base.speed*speed,rate:base.rate*(rapid?2:1),
    dealt:base.dealt*(t.Shrink?.65:power)*(turbo?(game.daily?1.10:1.12):1)};
}
const pickupText={
  Health:'grabbed HEALTH! +40 HP',Speed:'got SPEED BOOST!',Rage:'is ENRAGED!',Shrink:'SHRANK + WEAKENED enemies!',
  Neon:'grabbed NEON BOOST! HYPERSPEED!',Thermal:'rides a THERMAL! SOARING!',Vine:'grabbed VINE GRAPPLE! One summoned swing!',
  Overcharge:'got OVERCHARGE! Special reset + rapid attacks!',Titan:'entered TITAN FORM! (attack + defense)'
};
export function takeItem(game,b,kind){
  game.pickup(b,{Neon:11,Thermal:13,Vine:16}[kind]);
  if(kind==='Health')b.percent=Math.max(0,b.percent-40);
  else if(kind==='Shrink'){
    for(const o of game.birds)if((game.canHit?game.canHit(b,o):b.side!==o.side)&&!o.respawn&&!o.nullRock){o.buffs.Shrink=360;applyBuffs(game,o);}
  }else{
    b.buffs[kind]=({Speed:480,Rage:420,Neon:360,Thermal:600,Vine:480,Overcharge:300,Titan:420})[kind];
    if(game.journey){
      if(kind==='Rage')b.buffs.power=2;
      if(kind==='Speed')b.buffs.haste=1.7;
      if(kind==='Overcharge'){
        b.buffs.power=Math.max(b.buffs.Rage?b.buffs.power:1,1.35);
        b.buffs.Rage=Math.max(b.buffs.Rage||0,260);
        game.adventure.resetSpecial(b);
      }
    }else if(kind==='Overcharge')b.cooldown={};
    if(kind==='Neon'){b.vy=-18;b.vx=b.facing*24;b.floor=null;}
    if(kind==='Thermal'){b.vy=-27;b.floor=null;b.canRise=b.double=true;}
    applyBuffs(game,b);
  }
  game.addToKillFeed(game.feedName(b)+' '+pickupText[kind]);
  game.emit('spawn',b);game.emit('call',b,b.tag+' • '+kind.toUpperCase());
}
export function tickBuffs(game){
  for(const b of game.birds)if(!b.respawn){
    for(const k of buffs)if(b.buffs[k]&&!--b.buffs[k])applyBuffs(game,b);
  }
}
export function tickCrows(game){
  const a=game.arena;
  if(game.mutator==='Crow Surge'&&game.ticks%361===0){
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
