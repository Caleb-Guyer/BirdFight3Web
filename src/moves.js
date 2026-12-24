import {UP,DOWN,ATTACK,GRAB,SPECIAL,clamp,release,start} from './match.js';
import * as S from './specials/desktop.js';
import {world} from './specials/world.js';
import {refreshViews,updateState} from './specials/views.js';

export {refreshViews};
const kits=Object.fromEntries(Object.entries(S).filter(([name])=>name.endsWith('Specials'))
  .map(([name,kit])=>[name.slice(0,-8).toLowerCase(),kit]));
Object.assign(kits,{eagle:S.RaptorSpecials,falcon:S.RaptorSpecials,opiumbird:S.OpiumSpecials,heisenbird:S.OpiumSpecials});

function active(a){
  if(a.type==='MOCKINGBIRD')return a.mockingbirdMicCharging||a.mockingbirdMicSwingTimer>0||
    a.mockingbirdCopiedNeutralSource!==null&&!a.mockingbirdCopiedNeutralActive();
  return kits[a.web.key].active?.(a);
}

export function useMove(g,b,o,way,ultimate){
  const w=world(g);
  w.sync();
  const a=w.players[b.id],kit=kits[b.key];
  a.way=way.toUpperCase();a.input=b.last;
  const ready=ultimate&&b.key==='eagle'?a.canStartEagleUltimate():
    ultimate&&b.key==='falcon'?a.canStartFalconUltimate():
    ultimate&&b.key==='pigeon'?a.canStartPigeonUltimate():S.BirdSpecialReadiness.canStart(a);
  if(!ready||(!ultimate&&S.BirdSpecialReadiness.usesSharedSpecialCooldown(a)&&a.specialCooldown>0))return false;
  g.sounds.special(a.type,ultimate);
  a.casts[way]=b.cast;
  b.lastSpecialTick=g.ticks;
  start(b,ultimate?'ultimate':'sweep',24,{skill:true,specialWay:way,way,ultimate,use:b.cast,reach:156,active:18,delay:0,ty:o.y});
  if(ultimate){
    b.ult=0;
    g.emit('call',b,b.cast.name.toUpperCase());
    if(!['pigeon','pterodactyl'].includes(b.key))g.freeze=Math.max(g.freeze,8);
  }
  updateState(a);
  w.run(()=>{
    if(ultimate&&b.key==='pigeon')kit.startSeedWave(a);
    else if(ultimate&&b.key==='eagle')kit.startSkySovereign(a);
    else if(ultimate&&b.key==='falcon')kit.startTerminalVelocity(a);
    else if(b.key==='opiumbird')kit.useOpium(a,ultimate);
    else if(b.key==='heisenbird')kit.useHeisenbird(a,ultimate);
    else kit.use(a,ultimate);
  });
  if(!b.id&&g.lesson){
    if(a.ravenDecoy)g.mark('routePlaced');
    if(a.opiumNeutralFueled&&way==='neutral')g.mark('cloud');
  }
  g.emit(b.ice?'ice':'swing',b);
  refreshViews(g);
  return true;
}

export function resetStockSpecials(g,b){
  updateState(world(g).replacePlayer(b,true));
}

export function effects(g){
  const w=world(g);
  w.sync();
  w.run(()=>{
    for(const a of w.players){
      const b=a.web;
      if(!a.health){w.clear(a);continue;}
      a.input=b.last;
      a.prevX=a.x;a.prevY=a.y;
      a.cooldownFraction+=b.profile.rate;
      const ticks=Math.floor(a.cooldownFraction);
      a.cooldownFraction-=ticks;
      a.tickKitTimers(1,ticks);
      // Bird.update runs timers before the return, but waits to restart
      // passive abilities (including Rooster's chicks) until control resumes.
      if(b.nest&&!g.legacyStockState){
        if(b.cooldown.attack)b.cooldown.attack=Math.max(0,b.cooldown.attack-ticks);
        updateState(a);
        continue;
      }
      a.ledgeHanging=!!b.ledge;
      a.resetFlight(a.isInDockWater());
      a.ensureRoosterStartingChicks();
      a.handleHummingbirdNectarCoating();
      a.handleTurkeyStuffedEffect();
      a.handleOpiumStatusEffects();
      S.RoadrunnerSpecials.handleSlipEffect(a);
      a.loungeHeal();
      if(a.leanTimer>0&&b.key==='opiumbird')g.record(b,4);
      a.handleOpiumBirdEffects(1);
      updateState(a);
    }
    if(g.legacyItems)w.updateCrows();
    w.update();
  });
  // Scripted campaign attacks are separate from bird-owned minions.
  g.objects=g.objects.filter(p=>{
    if(p.desktop)return false;
    const b=g.birds[p.id],o=g.target(b,p);
    if(p.home){
      p.vx=clamp(p.vx+Math.sign(o.x-p.x)*.48,-11,11);
      p.vy=clamp(p.vy+Math.sign(o.y-40-p.y)*.46,-8,8);
    }
    p.age++;p.x+=p.vx;p.y+=p.vy;
    const fort=g.forts[o.id];
    if(fort&&Math.abs(p.x-fort.x)<p.r+36&&Math.abs(p.y-fort.y+42)<p.r+44){
      fort.hp-=p.damage*2;g.emit('ice',b);return false;
    }
    if(!o.invuln&&!o.respawn&&Math.hypot(o.x-p.x,o.y-40-p.y)<=p.r+39){
      g.hit(b,o,p.damage,p.force,p.angle,p.kind,{use:p.use});
      return false;
    }
    return p.age<p.life&&!g.arena.outside(p);
  });
}
export function hanging(g,b,pressed){
  if(!b.hang)return false;
  const a=world(g).players[b.id];
  if(pressed&(DOWN|ATTACK|GRAB)||pressed&UP&&a.batHangLockTimer<=0){
    a.releaseBatHang(true);b.hang=0;
    if(pressed&UP)b.vy=2;
    return false;
  }
  return !(pressed&SPECIAL);
}

// The source simulation runs scripted velocity after gravity, and resolves
// contacts and deployed objects against the final position after landing.
export function tickSpecial(g,b){
  const w=world(g),a=w.players[b.id],held=!!(b.last&SPECIAL);
  a.input=b.last;
  w.run(()=>{
    if(b.key==='bat'&&!a.batHanging&&!b.move&&!b.stun&&!b.floor&&
       !a.batRehangCooldownTimer&&b.vy< -2&&a.jumpPressed()){
      const ceiling=a.findBatHangablePlatform();
      if(ceiling)a.beginBatHang(ceiling);
    }
    if(a.batHanging){
      const p=a.batHangPlatform;
      b.vy=0;
      a.y=p.y+p.h+2;
      const speed=b.profile.speed*b.speedBoost*.72;
      b.vx=clamp(a.x+a.horizontalInputDirection()*speed,p.x+10,p.x+p.w-a.bodyWidth()-10)-a.x;
      return;
    }
    const charging=a.phoenixCharging,storm=a.razorbillStormTimer&&!a.razorbillStormReleased;
    S.PigeonSpecials.handleState(a);
    S.PhoenixSpecials.handleState(a);
    S.RaptorSpecials.handleState(a,held);
    S.HummingbirdSpecials.handleState(a);
    S.TurkeySpecials.handleState(a);
    S.PenguinSpecials.handleState(a,held);
    S.ShoebillSpecials.handleState(a);
    S.MockingbirdSpecials.handleState(a,held);
    S.GrinchhawkSpecials.handleState(a,!!(b.pressed&UP),1,!!(b.pressed&DOWN),!!(b.stun||b.held));
    S.VultureSpecials.handleState(a,held);
    S.TitmouseSpecials.handleState(a);
    a.handlePelicanSpecialState();
    a.handleBatSpecialState();
    S.PterodactylSpecials.tick(a,held);
    a.handleRavenSpecialState(held);
    S.OpiumSpecials.handleState(a);
    S.GooseSpecials.handleState(a,held);
    S.KiwiSpecials.handleState(a);
    S.RazorbillSpecials.handleState(a);
    if(!b.id&&g.lesson){
      if(charging&&!a.phoenixCharging)g.mark('halo');
      if(storm&&a.razorbillStormReleased)g.mark('storm');
    }
  });
}
export function postMove(g,b,oldX,from){
  const w=world(g),a=w.players[b.id];
  w.run(()=>{
    S.PenguinSpecials.applyDashDamage(a);
    S.PenguinSpecials.handleObjects(a);
    a.handleHummingbirdNectarTraps();a.handleTurkeyFeastTraps();
    a.handleTitmouseSeedStashes();a.handleOpiumTraps();
    a.handlePhoenixAfterburn();a.handleRoadrunnerSandstorm();
    S.RoadrunnerSpecials.handleState(a,!!(b.last&SPECIAL),!!(b.held||b.lock!=null));
    a.handleRoadrunnerPaintedRoads();
    a.handleBatPostMoveSpecialState();a.handleRavenPostMoveSpecialState();
    S.GooseSpecials.handlePostMoveState(a);S.KiwiSpecials.handlePostMoveState(a);
    S.PterodactylSpecials.postMove(a,oldX+3000-40*a.sizeMultiplier,from+w.origin-a.bodyHeight());
    a.handleEagleDiveImpact();a.handleVultureFeast();
  });
  if(b.move?.skill&&!active(a))release(b,b.lag);
}

export function defend(g,b,o,damage,source){
  const w=world(g),a=w.players[b.id],target=w.players[o.id];
  if(!a||!target||w.invincible(target))return 0;
  // Chicks and shadows deal external damage. Only crows inherit the
  // owner's tuning and size. Statue Counter can absorb an external hit,
  // but has no direct attacker to hit outside its burst radius.
  if(source?.summon){
    const owner=source.summon==='crow'?b.profile.dealt*a.outgoingSizeDamageMultiplier():1;
    const amount=damage*owner*target.incomingDamageMultiplier();
    return w.run(()=>S.ShoebillSpecials.tryStatueCounter(target,null,amount))?0:amount;
  }
  const amount=damage*a.outgoingDamageMultiplier()*target.incomingDamageMultiplier();
  if(!source?.bypass&&w.run(()=>S.RazorbillSpecials.tryCounter(target,a,amount)||
    S.ShoebillSpecials.tryStatueCounter(target,a,amount)||S.GooseSpecials.tryNestCounter(target,a,amount)))return 0;
  return amount;
}
export function modifyDamage(g,b,o,amount,source){
  const w=world(g),a=w.players[b.id],target=w.players[o.id];
  if(source?.summon)amount*=o.profile.taken;
  else{
    if(!source?.bypass)amount+=target.consumeHeisenBrittleBonusFrom(a);
    amount=S.PenguinSpecials.adjustDamageForSnowFort(target,a,amount);
    if(source?.native)amount*=b.profile.dealt*o.profile.taken;
  }
  if(S.TurkeySpecials.armorActive(target))amount=S.TurkeySpecials.applyArmor(target,amount);
  S.RoadrunnerSpecials.onDamageTaken(target,amount);
  if(!source?.summon)S.RoadrunnerSpecials.onHitLanded(a);
  return amount;
}
export function onDamage(g,b,o,dealt,force,source,type){
  const w=world(g),a=w.players[b.id],target=w.players[o.id];
  if(source?.native){
    source.dealt=dealt;
    w.defer(a,target,dealt,force,source,type);
  }
  if(S.TurkeySpecials.armorActive(target))return false;
  w.interrupt(target);
  return true;
}
export function breakFort(g,id){
  const a=world(g).players[id];
  if(a)a.penguinSnowFort=null;
  g.forts[id]=null;
}
