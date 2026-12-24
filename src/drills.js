import {Bird,RoadrunnerSpecials} from './specials/desktop.js';

// Observe the desktop move timers while the hit is being applied. The
// attack can end, consume a mark or change phase before the next frame.
export function drillHit(g,a,target){
  const mark=id=>g.mark(id),seen=id=>g.goals.has(id);
  switch(a.type){
    case 'PIGEON':
      if(a.pigeonFeatherBurstTimer)mark('burst');
      if(a.pigeonRushTimer)mark('sideHit');
      if(a.pigeonFlutterTimer)mark('upHit');
      if(a.pigeonScavengeTimer&&a.pigeonScavengeAirborne)mark('downHit');
      break;
    case 'EAGLE':case 'FALCON':
      if(a.raptorCryTimer||a.raptorEggImpactActive)mark('egg');
      if(a.raptorRushTimer)mark('sideHit');
      if(a.raptorClimbTimer)mark('upHit');
      if(a.eagleDiveActive||a.diveTimer)mark('downHit');
      break;
    case 'GOOSE':
      if(a.gooseHonkTimer&&a.gooseHonkReleased&&a.gooseHonkEmpowered&&
        a.gooseHonkHoldFrames>=Bird.GOOSE_HONK_MAX_HOLD_FRAMES)mark('honk');
      break;
    case 'TITMOUSE':
      if(target.isTitmouseMarkedBy(a)&&(a.titmouseBarkskipTimer||a.titmouseVaultTimer||a.titmouseMobbingTimer))mark('route');
      break;
    case 'OPIUMBIRD':
      if(seen('cloud')&&(a.opiumSideTimer&&a.opiumSideFueled||a.opiumUpTimer&&a.opiumUpFueled||
        a.leanTimer&&a.opiumNeutralFueled))mark('fueled');
      break;
    case 'BAT':
      if(seen('hang')&&(a.batWingcutTimer&&(a.batWingcutAmbush||a.batWingcutFromHang)||
        a.batMoonriseTimer&&a.batMoonriseAmbush||
        (a.batSilentStallTimer||a.batSilentDiveTimer)&&(a.batSilentAmbush||a.batSilentFromHang)))mark('ambush');
      break;
    case 'RAVEN':
      if(seen('quill')&&ravenRoute(a)){mark('route');mark('warp');}
      break;
    case 'VULTURE':
      if(seen('summon')&&seen('bone')&&(a.vultureGlideTimer||a.vultureThermalTimer||a.vultureBlackSkyTimer))mark('followup');
      break;
    case 'PHOENIX':
      if(a.phoenixFireballTimer)mark('fire');
      if(a.phoenixSpiralTimer)mark('upHit');
      if(a.phoenixLavaTimer)mark('downHit');
      break;
    case 'ROADRUNNER':
      if(a.roadrunnerBeepBurstTimer)mark('neutralHit');
      if(a.roadrunnerRicochetTimer||a.roadrunnerSandstormTimer)mark('followup');
      break;
    case 'PELICAN':
      if(a.pelicanNeutralTimer)mark('cargo');
      if(a.pelicanSideTimer)mark('sideHit');
      if(a.pelicanUpTimer||a.pelicanKeelDiveActive)mark('up');
      if(a.pelicanBilgeFxTimer)mark('downHit');
      break;
    case 'HUMMINGBIRD':
      if(a.hummingNeedleHitTimer){
        mark('needle');
        if(a.hummingNeedleComboTimer&&a.hummingNeedleComboCount>=2)mark('finisher');
      }
      if(a.hummingFlashSipTimer)mark('sideHit');
      break;
    case 'TURKEY':
      if(a.turkeyGobbleTimer)mark('neutralHit');
      if(a.turkeyStampedeTimer)mark('sideHit');
      if(a.turkeyPanicFlapTimer)mark('upHit');
      break;
    case 'PENGUIN':
      if(a.penguinBellySlideTimer)mark('neutralHit');
      if(a.penguinRocketTimer||a.penguinFlopTimer)mark('upHit');
      break;
    case 'SHOEBILL':
      if(a.shoebillThrustTimer)mark('sideHit');
      if(a.shoebillMarshLiftTimer)mark('upHit');
      if(a.shoebillCounterBurstTimer)mark('counter');
      break;
    case 'MOCKINGBIRD':
      if(a.mockingbirdSideFxTimer||a.mockingbirdUpFxTimer)mark('routeHit');
      break;
    case 'RAZORBILL':
      if(a.razorbillStormTimer&&a.razorbillStormReleased)mark('storm');
      if(a.bladeStormFrames)mark('sideHit');
      if(a.razorbillShearTimer)mark('upHit');
      if(a.razorbillCounterBurstTimer)mark('counter');
      break;
    case 'GRINCHHAWK':
      if(a.grinchHeartSnatchTimer)mark('neutralHit');
      if(a.grinchSleighActive)mark('sideHit');
      if(a.grinchChimneyFlapTimer)mark('upHit');
      break;
  }
}

const ravenRoute=a=>a.ravenSideTimer&&a.ravenSideEmpowered||a.ravenLiftTimer&&a.ravenLiftSnapped;

export function drillFrame(g,a,d){
  const mark=id=>g.mark(id),seen=id=>g.goals.has(id);
  switch(a.type){
    case 'GOOSE':
      if(a.gooseNest?.lifeFrames>0&&!seen('nest')){
        a.web.resource=a.gooseTerritoryMeter=Bird.GOOSE_TERRITORY_MAX;
        mark('nest');
      }
      if(a.gooseTerritoryMeter>=Bird.GOOSE_TERRITORY_MAX-.001)mark('territory');
      break;
    case 'TITMOUSE':
      if(d.isTitmouseMarkedBy(a))mark('note');
      if(a.titmouseSeedStashes.length)mark('stash');
      break;
    case 'OPIUMBIRD':case 'HEISENBIRD':{
      const heisen=a.type==='HEISENBIRD',placed=heisen?'node':'lotus';
      if(a.opiumTraps.some(t=>!!t.heisen===heisen))mark(placed);
      const ratio=a.opiumResourceMeter/Bird.OPIUM_RESOURCE_MAX;
      if(g.previousResource!=null&&seen(placed)&&ratio>g.previousResource+.0005)mark('refuel');
      g.previousResource=ratio;
      if(seen('refuel')&&a.leanTimer&&a.opiumNeutralFueled)mark('cloud');
      break;
    }
    case 'BAT':
      if(a.batEchoTimer)mark('echo');
      if(a.batHanging)mark('hang');
      break;
    case 'RAVEN':
      if(a.ravenDecoy)mark('routePlaced');
      if(d.ravenPortentTimer&&d.ravenPortentOwnerIndex===0)mark('quill');
      if(ravenRoute(a))mark('route');
      break;
    case 'VULTURE':
      if(a.vultureCallCrowsSummoned||a.game.crowMinions.some(c=>c.owner===a))mark('summon');
      if(a.vultureBait)mark('bone');
      break;
    case 'PHOENIX':if(a.phoenixBurstFxTimer)mark('halo');break;
    case 'ROADRUNNER':
      if(RoadrunnerSpecials.momentumRatio(a)>=.35)mark('momentum');
      if(a.roadrunnerPaintedRoads.length)mark('road');
      break;
    case 'ROOSTER':
      if(a.roosterCommandFxTimer&&a.roosterCommandFxKind>=2)mark(['','','side','up','down'][a.roosterCommandFxKind]);
      break;
    case 'PELICAN':
      if(a.pelicanCargoCount||a.pelicanFullHoldTimer)mark('cargo');
      if(a.pelicanUpTimer||a.pelicanKeelDiveActive)mark('up');
      break;
    case 'HUMMINGBIRD':if(a.hummingNectarTraps.length)mark('nectar');break;
    case 'TURKEY':if(a.turkeyFeastTraps.length)mark('feast');break;
    case 'PENGUIN':
      if(a.penguinSnowFort?.health>0)mark('fort');
      if(a.penguinIceObjects.some(o=>o.snowball))mark('ball');
      break;
    case 'SHOEBILL':
      if(a.shoebillStareFxTimer)mark('neutral');
      if(a.shoebillStatueTimer||a.shoebillCounterBurstTimer||a.shoebillStatueCountered)mark('counter');
      break;
    case 'MOCKINGBIRD':
      if(a.loungeActive&&a.loungeHealth>0)mark('lounge');
      if(a.mockingbirdCapturedType)mark('copy');
      if(a.mockingbirdCopiedNeutralSource)mark('mimic');
      break;
    case 'RAZORBILL':
      if(a.razorbillCounterTimer||a.razorbillCounterBurstTimer||a.razorbillCountered||a.razorbillCounterAttemptActive)mark('counter');
      break;
    case 'GRINCHHAWK':if(a.grinchPresent)mark('gift');break;
  }
}
