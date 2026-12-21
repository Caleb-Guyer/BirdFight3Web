import {advanceArt} from '../art/scene.js';
import {world} from './world.js';
import {VultureSpecials} from './desktop.js';


// Public match fields are plain data so the HUD, CPU and network snapshots
// never retain the circular actor / owner references in the simulation.
const reuse={
  eagle:['raptorCry','raptorRush',null,'shared'],falcon:['raptorCry','raptorRush',null,'shared'],
  phoenix:['phoenixNeutral','phoenixFireball',null,'phoenixLava'],
  penguin:['penguinBelly','penguinIceberg',null,'penguinSnowFort'],
  hummingbird:['hummingNeedle','hummingFlashSip','hummingHoverBurst','hummingNectarTrap'],
  turkey:['turkeyGobble','turkeyStampede','turkeyPanicFlap','turkeyFeastTrap'],
  rooster:['roosterNeutral','roosterSide',null,'roosterDown'],
  roadrunner:['roadrunnerBeep','roadrunnerRicochet',null,'roadrunnerPaintedRoad'],
  shoebill:['shoebillStare','shoebillThrust',null,'shoebillStatue'],
  mockingbird:[null,'mockingbirdSide','mockingbirdUp','mockingbirdLounge'],
  razorbill:['razorbillStorm','razorbillSide',null,'razorbillCounter'],
  rock:['nullRockNeutral','nullRockSide','nullRockUp','nullRockDown'],
  vulture:['vultureNeutral','vultureSide',null,'vultureDown'],
  opiumbird:['opiumNeutral','opiumSide',null,'opiumDown'],
  heisenbird:['opiumNeutral','opiumSide',null,'opiumDown'],
  titmouse:['titmouseScold','titmouseBarkskip','titmouseVault','titmouseStash'],
  bat:['batNeutral','batWingcut',null,'batSilent'],
  pelican:['pelicanNeutral','pelicanSide',null,'pelicanDown'],
  raven:['ravenNeutral','ravenSide',null,'ravenDown'],
  goose:['gooseHonk','gooseBarge','gooseLift','gooseNest'],
  kiwi:['kiwiProbe','kiwiBurrow','kiwiSpring','kiwiStomp']
};
const ways=['neutral','side','up','down'];
function describe(a,m){
  const b=a.web;
  const charge=a.raptorEggCharging?48:a.raptorRushCharging?42:a.penguinBellyCharging?72:
    a.pigeonFeatherCharging?60:a.phoenixCharging?90:a.turkeyGobbleCharging?96:
    a.roadrunnerBeepCharging||a.mockingbirdMicCharging?72:a.ravenQuillCharging?18:
    a.titmouseStashCharging?18:a.pelicanDownCharging?30:a.gooseHonkTimer&&!a.gooseHonkReleased?42:0;
  if(a.grabbedTarget){m.type='carry';return;}
  if(a.eagleSkySovereignActive){
    m.type=a.eagleSkySovereignDiving?'sovereign':'aim';
    m.x=a.eagleSkySovereignTargetX-3000;m.y=a.eagleSkySovereignTargetY-a.game.origin;
  }else if(m.ultimate){
    m.type=b.ice?'fortress':'ultimate';
    m.duration=Math.max(96,m.t+1);
    if(b.key==='shoebill')m.ty=a.shoebillFinalStillnessBeamTargetY-a.game.origin+40;
  }else if(charge){
    m.type='charge';m.duration=charge;m.heldCharge=Math.min(1,m.t/charge);
  }
  else if(a.razorbillCounterTimer||a.shoebillStatueTimer||a.gooseNestGuardTimer)m.type='counter';
  else if(a.raptorRushTimer)m.type='rush';
  else if(a.penguinBellySlideTimer)m.type='slide';
  else if(a.eagleDiveActive)m.type=a.eagleAscentActive?'rise':'fall';
  else if(a.penguinRocketTimer)m.type='rocket';
  else if(a.penguinFlopTimer)m.type='flop';
  else if(a.raptorClimbTimer)m.type='rise';
  else m.type=({neutral:'sweep',side:'drive',down:'plunge',up:'lift'})[m.way];
}
export function updateState(a){
  const b=a.web;
  if(!a.usedFlags)a.usedFlags=Object.keys(a).filter(k=>k.endsWith('Used')&&k!=='razorbillSideSpecialUsed');
  b.canRise=!a.pterodactyl.upUsed&&!a.usedFlags.some(k=>a[k]);
  b.airCut=a.razorbillSideSpecialUsed;
  b.hang=Number(a.batHanging);b.ambush=a.batAmbushWindowTimer;
  b.stuffed=a.turkeyStuffedTimer;b.drowsy=a.opiumDrowsyTimer;b.brittle=a.heisenBrittleTimer;
  b.slow=Math.max(b.drowsy,b.stuffed,a.roadrunnerSlipTimer);
  b.mark=Math.max(a.ravenPortentTimer,a.titmouseMarkedTimer);
  b.copy=a.mockingbirdCapturedType?.toLowerCase()||null;
  if(b.key==='pelican')b.cargo=a.pelicanCargoCount;
  if(b.key==='opiumbird'||b.key==='heisenbird')b.resource=a.opiumResourceMeter;
  if(b.key==='goose')b.resource=a.gooseTerritoryMeter;
  const keys=a.isNullRockForm()?a.game.isAI[b.id]?null:reuse.rock:reuse[b.key];
  if(b.nullRock){
    b.rockShell=a.nullRockInvincibilityTimer;
    b.rockCycle=a.nullRockSpecialCycle;
    b.henchmen=VultureSpecials.ownedNullRockHenchmanCount(a);
    b.canRise=!a.nullRockUpReuseTimer&&!a.specialCooldown;
  }
  for(let i=0;i<4;i++){
    const name=keys?.[i];
    const cd=b.key==='pterodactyl'?a.pterodactyl.cooldowns[i]:
      !keys||name==='shared'?a.specialCooldown:name?a[name+'ReuseTimer']:0;
    if(cd||b.cooldown[ways[i]])b.cooldown[ways[i]]=cd||0;
  }
  if(b.move?.skill)describe(a,b.move);
}
function view(a,p,kind,r=20){
  return {id:a.playerIndex,desktop:true,kind,r,x:p.x-3000,y:p.y-a.game.origin,
    vx:p.vx||0,vy:p.vy||0,age:p.ageFrames||p.age||0,life:p.lifeFrames||1};
}
export function refreshViews(g,advance=false){
  const w=world(g);
  g.shots.length=0;g.objects=g.objects.filter(p=>!p.desktop);
  for(const a of w.players){
    const b=a.web;
    if(!a.health)continue;
    updateState(a);
    const f=a.penguinSnowFort;
    if(f&&a.lastFort!==f){
      a.lastFort=f;
      a.fortView={id:b.id,get hp(){return f.health;},set hp(hp){f.health=hp;},get life(){return f.lifeFrames;}};
    }
    g.forts[b.id]=f?Object.assign(a.fortView,{x:f.x-3000,y:f.y-w.origin}):null;
    for(const p of a.penguinIceObjects)g.shots.push(view(a,p,p.snowball?'ball':p.verticalDrop?'comet':'ice',p.snowball?42:30));
    for(let i=0;i<a.raptorEggActive.length;i++)if(a.raptorEggActive[i])
      g.shots.push({...view(a,{x:a.raptorEggX[i],y:a.raptorEggY[i],vx:a.raptorEggVX[i],vy:a.raptorEggVY[i]},'egg',11),use:a.casts.neutral});
    if(a.phoenixFireballTimer)g.objects.push(view(a,{x:a.phoenixFireballX,y:a.phoenixFireballY,vx:a.phoenixFireballVX,vy:a.phoenixFireballVY},'fire',30));
    for(const p of a.ravenQuills)g.objects.push(view(a,p,'quill'));
    b.anchor=null;
    const place=(p,kind)=>{
      if(!p)return;
      const v=view(a,p,kind);
      if(b.anchor)g.objects.push(b.anchor);
      b.anchor=v;
    };
    place(a.gooseNest,'nest');place(a.grinchPresent,'gift');place(a.vultureBait,'bone');
    place(a.ravenDecoy,'route');
    if(a.loungeActive)place({x:a.loungeX,y:a.loungeY},'lounge');
    for(const p of a.opiumTraps)place(p,p.heisen?'node':'lotus');
    for(const p of a.hummingNectarTraps)place(p,'nectar');
    for(const p of a.turkeyFeastTraps)place(p,'feast');
    for(const p of a.titmouseSeedStashes)place(p,'seed');
    for(const p of a.roadrunnerPaintedRoads)place(p,'road');
    b.followers=0;
  }
  for(const [list,kind] of [[w.chickMinions,'chick'],[w.crowMinions,'crow'],[w.mockingbirdShadowMinions,'shadow']]){
    for(const p of list)if(p.owner?.health){
      p.owner.web.followers++;
      const v=view(p.owner,p,kind);
      if(kind==='chick'){v.x+=p.width/2;v.y+=p.height/2;}
      if(kind==='shadow'){v.x=p.bodyCenterX()-3000;v.y=p.bodyCenterY()-w.origin;}
      g.objects.push(v);
    }
  }
  if(advance)advanceArt(w);
}
