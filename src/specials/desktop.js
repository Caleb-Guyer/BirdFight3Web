// Generated from Bird Fight 3 by tools/ImportSpecials.java. Edit the adapter or re-import.
import {feathers} from '../art/palette.js';
import {Color} from '../art/canvas.js';
import {Particle,poseFrames} from '../art/cues.js';
import {Actor,profileFor,Types,List,Arrays,iter,clamp,mod,ordinal,remove,removeIf,random} from './support.js';

export class BatEchoCollision {
  distance = 0;
  normalX = 0;
  normalY = 0;
  constructor(distance, normalX, normalY){Object.assign(this,{distance, normalX, normalY});}
}

export class BatSpecials {
  static use(bird, ultimate) {
    if (ultimate) {
      bird.specialBatCathedralEcho();
      return;
    }
    switch (bird.selectBatSpecialVariant()) {
      case 'NEUTRAL': {
        bird.specialBatNeutral(false);
        break;
      }
      case 'SIDE': {
        bird.specialBatWingcut(false);
        break;
      }
      case 'UP': {
        bird.specialBatMoonrise(false);
        break;
      }
      case 'DOWN': {
        bird.specialBatSilentDescent(false);
        break;
      }
    }
  }
  static active(bird) {
    return bird.batWingcutTimer > 0 || bird.batMoonriseTimer > 0 || bird.batSilentStallTimer > 0 || bird.batSilentDiveTimer > 0 || bird.batCathedralTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.batNeutralReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.batWingcutReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.batMoonriseUsed;
      }
      case 'DOWN': {
        return bird.batSilentReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectBatSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectBatSpecialVariant();
    let shieldConversion = BatSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'BAT' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !BatSpecials.active(bird) && BatSpecials.ready(bird, variant);
  }
  static reset(bird, clearUltimate) {
    bird.batWingcutTimer = 0;
    bird.batWingcutUltimate = false;
    bird.batWingcutAmbush = false;
    bird.batWingcutFromHang = false;
    Arrays.fill(bird.batWingcutHit, false);
    bird.batMoonriseTimer = 0;
    bird.batMoonriseUltimate = false;
    bird.batMoonriseBurstResolved = false;
    bird.batMoonriseAmbush = false;
    Arrays.fill(bird.batMoonriseHit, false);
    bird.batSilentStallTimer = 0;
    bird.batSilentDiveTimer = 0;
    bird.batSilentFromHang = false;
    bird.batSilentUltimate = false;
    bird.batSilentAmbush = false;
    Arrays.fill(bird.batSilentHit, false);
    if (clearUltimate) {
      bird.batCathedralTimer = 0;
      bird.batCathedralPulseCooldown = 0;
      bird.batCathedralWaveIndex = 0;
    }
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'BAT') {
      return;
    }
    if (BatSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    BatSpecials.reset(bird, false);
  }
}

export class Bird extends Actor {
  prevX = 0;
  prevY = 0;
  name = null;
  attackCooldown = 0;
  attackAnimationTimer = 0;
  landingLagTimer = 0;
  loungeActive = false;
  isMirageSkin = false;
  loungeX = 0;
  loungeY = 0;
  diveTimer = 0;
  static TITMOUSE_SCOLD_ACTIVE_FRAMES = 14;
  static TITMOUSE_SCOLD_REUSE_FRAMES = 34;
  static TITMOUSE_MARK_FRAMES = 220;
  static TITMOUSE_BARKSKIP_FRAMES = 18;
  static TITMOUSE_BARKSKIP_HIT_RECOVERY_FRAMES = 8;
  static TITMOUSE_BARKSKIP_HIT_SPEED = 12.0;
  static TITMOUSE_BARKSKIP_REUSE_FRAMES = 38;
  static TITMOUSE_VAULT_FRAMES = 22;
  static TITMOUSE_VAULT_REUSE_FRAMES = 14;
  static TITMOUSE_STASH_REUSE_FRAMES = 28;
  static TITMOUSE_STASH_LIFE_FRAMES = 780;
  static TITMOUSE_MAX_STASHES = 3;
  static TITMOUSE_STASH_HOLD_FRAMES = 18;
  static TITMOUSE_MOBBING_STEP_FRAMES = 8;
  titmouseScoldTimer = 0;
  titmouseScoldReuseTimer = 0;
  titmouseScoldUltimate = false;
  titmouseScoldHit = Array(48).fill(false);
  titmouseBarkskipTimer = 0;
  titmouseBarkskipReuseTimer = 0;
  titmouseBarkskipDirection = 1;
  titmouseBarkskipUltimate = false;
  titmouseBarkskipRebounded = false;
  titmouseBarkskipHit = Array(48).fill(false);
  titmouseVaultTimer = 0;
  titmouseVaultReuseTimer = 0;
  titmouseVaultUsed = false;
  titmouseVaultUltimate = false;
  titmouseVaultBoosted = false;
  titmouseVaultHit = Array(48).fill(false);
  titmouseStashReuseTimer = 0;
  titmouseStashCharging = false;
  titmouseStashHoldFrames = 0;
  titmouseStashUltimate = false;
  titmouseSeedStashes = [];
  titmouseMarkedTimer = 0;
  titmouseMarkedOwnerIndex = -1;
  titmouseMarkedUltimate = false;
  titmouseMobbingNodes = [];
  titmouseMobbingTimer = 0;
  titmouseMobbingNodeIndex = 0;
  isZipping = false;
  zipTargetX = 0;
  zipTargetY = 0;
  zipTimer = 0;
  carrionSwarmTimer = 0;
  crowSwarmCooldown = 0;
  static VULTURE_CALL_FRAMES = 42;
  static VULTURE_CALL_SPAWN_INTERVAL = 14;
  static VULTURE_CALL_MAX_CROWS = 2;
  static VULTURE_CROW_TICK_MAX = 2;
  static VULTURE_CROW_TICK_RECHARGE_FRAMES = 150;
  static VULTURE_NEUTRAL_REUSE_FRAMES = 8;
  static VULTURE_GLIDE_FRAMES = 24;
  static VULTURE_GLIDE_REUSE_FRAMES = 42;
  static VULTURE_THERMAL_FRAMES = 30;
  static VULTURE_BAIT_ARM_FRAMES = 18;
  static VULTURE_BAIT_CALL_FRAMES = 150;
  static VULTURE_BAIT_LIFE_FRAMES = 780;
  static VULTURE_BAIT_CROW_LAUNCH_MULTIPLIER = 0.72;
  static VULTURE_BAIT_MAX_CROWS = 12;
  static VULTURE_BAIT_CROW_SPAWN_INTERVAL = 34;
  static VULTURE_DOWN_REUSE_FRAMES = 70;
  static VULTURE_BLACK_SKY_FRAMES = 166;
  static VULTURE_BLACK_SKY_INITIAL_CROWS = 10;
  static VULTURE_BLACK_SKY_TARGET_CROWS = 30;
  static VULTURE_BLACK_SKY_FINAL_CROWS = 8;
  static VULTURE_BLACK_SKY_WAVE_INTERVAL = 9;
  static VULTURE_BLACK_SKY_FINAL_FRAME = 42;
  static NULL_ROCK_LASER_FRAMES = 58;
  static NULL_ROCK_LASER_WINDUP_FRAMES = 34;
  static NULL_ROCK_LIFT_FRAMES = 46;
  static NULL_ROCK_SPEAR_FRAMES = 112;
  static NULL_ROCK_MAX_SPEARS = 7;
  vultureNeutralReuseTimer = 0;
  vultureCrowTicks = Bird.VULTURE_CROW_TICK_MAX;
  vultureCrowTickRechargeTimer = 0;
  vultureCallTimer = 0;
  vultureCallHoldFrames = 0;
  vultureCallCrowsSummoned = 0;
  vultureCallUltimate = false;
  vultureGlideTimer = 0;
  vultureGlideDirection = 1;
  vultureGlideUltimate = false;
  vultureGlideHit = Array(48).fill(false);
  vultureSideReuseTimer = 0;
  vultureThermalTimer = 0;
  vultureThermalUltimate = false;
  vultureUpSpecialUsed = false;
  vultureThermalHitCooldown = Array(48).fill(0);
  vultureBait = null;
  vultureDownReuseTimer = 0;
  vultureBlackSkyTimer = 0;
  vultureBlackSkySpawnTimer = 0;
  vultureBlackSkyCrowsSpawned = 0;
  vultureBlackSkyWaveIndex = 0;
  vultureBlackSkyFinalHit = false;
  vultureBlackSkyHit = Array(48).fill(false);
  nullRockLaserTimer = 0;
  nullRockLaserTargetIndex = -1;
  nullRockLaserTargetX = 0.0;
  nullRockLaserTargetY = 0.0;
  nullRockLaserUltimate = false;
  nullRockLaserFired = false;
  nullRockLiftTimer = 0;
  nullRockLiftUltimate = false;
  nullRockSpearTimer = 0;
  nullRockSpearCount = 0;
  nullRockSpearUltimate = false;
  nullRockSpearX = Array(Bird.NULL_ROCK_MAX_SPEARS).fill(0);
  nullRockSpearY = Array(Bird.NULL_ROCK_MAX_SPEARS).fill(0);
  nullRockSpearDelay = Array(Bird.NULL_ROCK_MAX_SPEARS).fill(0);
  nullRockSpearSpent = Array(Bird.NULL_ROCK_MAX_SPEARS).fill(false);
  nullRockSpecialCycle = 0;
  nullRockNeutralReuseTimer = 0;
  nullRockSideReuseTimer = 0;
  nullRockUpReuseTimer = 0;
  nullRockDownReuseTimer = 0;
  static OPIUM_NEUTRAL_FRAMES = 300;
  static HEISEN_NEUTRAL_FRAMES = 250;
  static OPIUM_NEUTRAL_REUSE_FRAMES = 52;
  static HEISEN_NEUTRAL_REUSE_FRAMES = 46;
  static OPIUM_SIDE_FRAMES = 18;
  static OPIUM_SIDE_HIT_RECOVERY_FRAMES = 12;
  static HEISEN_SIDE_FRAMES = 15;
  static OPIUM_SIDE_REUSE_FRAMES = 34;
  static HEISEN_SIDE_REUSE_FRAMES = 30;
  static OPIUM_UP_FRAMES = 22;
  static HEISEN_UP_FRAMES = 20;
  static OPIUM_DOWN_REUSE_FRAMES = 44;
  static HEISEN_DOWN_REUSE_FRAMES = 42;
  static OPIUM_PATCH_LIFE_FRAMES = 540;
  static HEISEN_NODE_LIFE_FRAMES = 660;
  static HEISEN_BRITTLE_FRAMES = 180;
  static OPIUM_DROWSY_FRAMES = 120;
  static OPIUM_ULTIMATE_FRAMES = 360;
  static HEISEN_ULTIMATE_FRAMES = 300;
  static HEISEN_ULTIMATE_SHARD_COUNT = 8;
  static HEISEN_ULTIMATE_SHARD_LAUNCH_SPACING_FRAMES = 9;
  static HEISEN_ULTIMATE_SHARD_FLIGHT_FRAMES = 84;
  static HEISEN_ULTIMATE_VOLLEY_FRAMES = Bird.HEISEN_ULTIMATE_SHARD_FLIGHT_FRAMES + Bird.HEISEN_ULTIMATE_SHARD_LAUNCH_SPACING_FRAMES * (Bird.HEISEN_ULTIMATE_SHARD_COUNT - 1);
  static HEISEN_ULTIMATE_ORBIT_HIT_COOLDOWN_FRAMES = 26;
  static OPIUM_RESOURCE_MAX = 100.0;
  static OPIUM_NEUTRAL_RESOURCE_COST = 24.0;
  static HEISEN_NEUTRAL_RESOURCE_COST = 20.0;
  static OPIUM_SIDE_RESOURCE_COST = 18.0;
  static OPIUM_SIDE_HIT_REFUND = 3.0;
  static HEISEN_SIDE_RESOURCE_COST = 18.0;
  static OPIUM_UP_RESOURCE_COST = 20.0;
  static OPIUM_UP_HIT_REFUND = 2.0;
  static HEISEN_UP_RESOURCE_COST = 20.0;
  static OPIUM_PATCH_REFILL_PER_FRAME = 0.12;
  static HEISEN_NODE_REFILL_PER_FRAME = 0.1;
  leanTimer = 0;
  leanCooldown = 0;
  highTimer = 0;
  opiumResourceMeter = Bird.OPIUM_RESOURCE_MAX;
  opiumNeutralFueled = false;
  opiumNeutralReuseTimer = 0;
  opiumSideTimer = 0;
  opiumSideReuseTimer = 0;
  opiumSideDirection = 1;
  opiumSideFueled = false;
  opiumSideHit = Array(48).fill(false);
  opiumUpTimer = 0;
  opiumUpSpecialUsed = false;
  opiumUpFueled = false;
  opiumUpHit = Array(48).fill(false);
  opiumDownReuseTimer = 0;
  opiumTraps = [];
  opiumUltimateTimer = 0;
  opiumUltimateCollapsePending = false;
  opiumUltimateCloudX = 0.0;
  opiumUltimateCloudY = 0.0;
  heisenUltimateTimer = 0;
  heisenUltimateShatterPending = false;
  heisenUltimateVolleyTimer = 0;
  heisenUltimateVolleyOriginX = 0.0;
  heisenUltimateVolleyOriginY = 0.0;
  heisenUltimateVolleyTargetX = 0.0;
  heisenUltimateVolleyTargetY = 0.0;
  heisenUltimateVolleyHit = false;
  heisenUltimateOrbitHitCooldown = Array(48).fill(0);
  heisenUltimateShardLaunched = Array(Bird.HEISEN_ULTIMATE_SHARD_COUNT).fill(false);
  heisenUltimateShardSpent = Array(Bird.HEISEN_ULTIMATE_SHARD_COUNT).fill(false);
  heisenUltimateShardX = Array(Bird.HEISEN_ULTIMATE_SHARD_COUNT).fill(0);
  heisenUltimateShardY = Array(Bird.HEISEN_ULTIMATE_SHARD_COUNT).fill(0);
  heisenUltimateShardVX = Array(Bird.HEISEN_ULTIMATE_SHARD_COUNT).fill(0);
  heisenUltimateShardVY = Array(Bird.HEISEN_ULTIMATE_SHARD_COUNT).fill(0);
  opiumDrowsyTimer = 0;
  opiumDrowsyOwnerIndex = -1;
  opiumDrowsyUltimate = false;
  heisenBrittleTimer = 0;
  heisenBrittleOwnerIndex = -1;
  heisenBrittleUltimate = false;
  eagleDiveCountdown = 0;
  eagleDiveActive = false;
  eagleAscentActive = false;
  eagleAscentFrames = 0;
  eagleAscentHit = Array(48).fill(false);
  bladeStormFrames = 0;
  static RAZORBILL_DASH_FRAMES = 20;
  static RAZORBILL_DASH_STARTUP_FRAMES = 4;
  static RAZORBILL_DASH_SPEED = 34.0;
  static RAZORBILL_DASH_VERTICAL_SPEED = 8.0;
  static RAZORBILL_STORM_MAX_HOLD_FRAMES = 78;
  static RAZORBILL_STORM_RELEASE_FRAMES = 10;
  static RAZORBILL_NEUTRAL_REUSE_FRAMES = 36;
  static RAZORBILL_SIDE_REUSE_FRAMES = 45;
  static RAZORBILL_COUNTER_REUSE_FRAMES = 54;
  static RAZORBILL_COUNTER_WINDOW_FRAMES = 22;
  static RAZORBILL_COUNTER_WHIFF_FRAMES = 20;
  static RAZORBILL_COUNTER_BURST_FRAMES = 14;
  static RAZORBILL_SHEAR_FRAMES = 24;
  static RAZORBILL_GUILLOTINE_TOTAL_FRAMES = 108;
  static RAZORBILL_GUILLOTINE_WINDUP_FRAMES = 22;
  static RAZORBILL_GUILLOTINE_SLASH_COUNT = 5;
  static RAZORBILL_GUILLOTINE_SLASH_SPACING = 10;
  static RAZORBILL_GUILLOTINE_FINAL_FRAME = 78;
  static RAZORBILL_GUILLOTINE_WAKE_FRAMES = 150;
  razorbillDashVX = 0.0;
  razorbillDashVY = 0.0;
  razorbillDashHit = Array(48).fill(false);
  razorbillStormTimer = 0;
  razorbillStormHoldFrames = 0;
  razorbillStormReuseTimer = 0;
  razorbillStormUltimate = false;
  razorbillStormReleased = false;
  razorbillStormHitCooldown = Array(48).fill(0);
  razorbillSideReuseTimer = 0;
  razorbillSideSpecialUsed = false;
  razorbillSideUltimate = false;
  razorbillShearTimer = 0;
  razorbillShearDirection = 1;
  razorbillShearUltimate = false;
  razorbillUpSpecialUsed = false;
  razorbillShearHit = Array(48).fill(false);
  razorbillCounterTimer = 0;
  razorbillCounterReuseTimer = 0;
  razorbillCounterWhiffTimer = 0;
  razorbillCounterBurstTimer = 0;
  razorbillCounterUltimate = false;
  razorbillCountered = false;
  razorbillCounterAttemptActive = false;
  razorbillGuillotineTimer = 0;
  razorbillGuillotineSlashIndex = 0;
  razorbillGuillotineWakeTimer = 0;
  razorbillGuillotineFinalResolved = false;
  razorbillGuillotineAnchorX = 0.0;
  razorbillGuillotineAnchorY = 0.0;
  razorbillGuillotineTargetX = 0.0;
  razorbillGuillotineTargetY = 0.0;
  razorbillGuillotineLastStartX = 0.0;
  razorbillGuillotineLastStartY = 0.0;
  razorbillGuillotineLastEndX = 0.0;
  razorbillGuillotineLastEndY = 0.0;
  razorbillGuillotineWakeX1 = 0.0;
  razorbillGuillotineWakeX2 = 0.0;
  razorbillGuillotineWakeY = 0.0;
  razorbillGuillotineHitCooldown = Array(48).fill(0);
  razorbillGuillotineWakeHitCooldown = Array(48).fill(0);
  plungeTimer = 0;
  static PELICAN_CARGO_MAX = 2;
  static PELICAN_NEUTRAL_FRAMES = 14;
  static PELICAN_NEUTRAL_REUSE_FRAMES = 24;
  static PELICAN_SIDE_FRAMES = 18;
  static PELICAN_SIDE_REUSE_FRAMES = 36;
  static PELICAN_UP_FRAMES = 32;
  static PELICAN_UP_ASCENT_FRAMES = 18;
  static PELICAN_UP_ULTIMATE_ASCENT_FRAMES = 22;
  static PELICAN_DOWN_HOLD_FRAMES = 24;
  static PELICAN_DOWN_REUSE_FRAMES = 28;
  static PELICAN_BILGE_FX_FRAMES = 16;
  static PELICAN_MAELSTROM_FRAMES = 168;
  static PELICAN_MAELSTROM_PULL_START_FRAME = 18;
  static PELICAN_MAELSTROM_PULL_END_FRAME = 112;
  static PELICAN_MAELSTROM_PULSE_INTERVAL = 12;
  static PELICAN_MAELSTROM_FINAL_FRAME = 126;
  static PELICAN_MAELSTROM_FINAL_ACTIVE_FRAMES = 18;
  static PELICAN_MAELSTROM_GEYSER_FX_FRAMES = 44;
  pelicanCargoCount = 0;
  pelicanNeutralTimer = 0;
  pelicanNeutralReuseTimer = 0;
  pelicanNeutralUltimate = false;
  pelicanNeutralHit = Array(48).fill(false);
  pelicanSideTimer = 0;
  pelicanSideReuseTimer = 0;
  pelicanSideDirection = 1;
  pelicanSideCargoSpent = 0;
  pelicanSideUltimate = false;
  pelicanSideHit = Array(48).fill(false);
  pelicanUpTimer = 0;
  pelicanUpSpecialUsed = false;
  pelicanUpUltimate = false;
  pelicanKeelDiveActive = false;
  pelicanUpHit = Array(48).fill(false);
  pelicanDownCharging = false;
  pelicanDownHoldFrames = 0;
  pelicanDownReuseTimer = 0;
  pelicanDownUltimate = false;
  pelicanBilgeFxTimer = 0;
  pelicanBilgeCargoSpent = 0;
  pelicanBilgeUltimate = false;
  pelicanFullHoldTimer = 0;
  pelicanMaelstromTimer = 0;
  pelicanMaelstromPulseCooldown = 0;
  pelicanMaelstromFinalResolved = false;
  pelicanMaelstromCargoSpent = 0;
  pelicanMaelstromX = 0.0;
  pelicanMaelstromY = 0.0;
  pelicanMaelstromGeyserFxTimer = 0;
  pelicanMaelstromFinalHit = Array(48).fill(false);
  batHanging = false;
  batHangPlatform = null;
  batEchoTimer = 0;
  static BAT_NEUTRAL_REUSE_FRAMES = 30;
  static BAT_WINGCUT_FRAMES = 18;
  static BAT_WINGCUT_REUSE_FRAMES = 38;
  static BAT_MOONRISE_FRAMES = 20;
  static BAT_SILENT_GROUND_RISE_FRAMES = 7;
  static BAT_SILENT_STALL_FRAMES = 10;
  static BAT_SILENT_DIVE_FRAMES = 22;
  static BAT_SILENT_HIT_REBOUND_SPEED = 13.0;
  static BAT_SILENT_AMBUSH_REBOUND_SPEED = 15.0;
  static BAT_SILENT_REUSE_FRAMES = 46;
  static BAT_AMBUSH_WINDOW_FRAMES = 48;
  static BAT_CATHEDRAL_FRAMES = 168;
  static BAT_CATHEDRAL_PULSE_INTERVAL = 24;
  static BAT_ECHO_FX_FRAMES = 20;
  batNeutralReuseTimer = 0;
  batWingcutTimer = 0;
  batWingcutReuseTimer = 0;
  batWingcutDirection = 1;
  batWingcutUltimate = false;
  batWingcutAmbush = false;
  batWingcutFromHang = false;
  batWingcutHit = Array(48).fill(false);
  batMoonriseTimer = 0;
  batMoonriseUsed = false;
  batMoonriseUltimate = false;
  batMoonriseBurstResolved = false;
  batMoonriseAmbush = false;
  batMoonriseHit = Array(48).fill(false);
  batSilentStallTimer = 0;
  batSilentDiveTimer = 0;
  batSilentReuseTimer = 0;
  batSilentFromHang = false;
  batSilentUltimate = false;
  batSilentAmbush = false;
  batSilentHit = Array(48).fill(false);
  batAmbushWindowTimer = 0;
  batCathedralTimer = 0;
  batCathedralPulseCooldown = 0;
  batCathedralWaveIndex = 0;
  batEchoFxStartX = 0.0;
  batEchoFxStartY = 0.0;
  batEchoFxMidX = 0.0;
  batEchoFxMidY = 0.0;
  batEchoFxEndX = 0.0;
  batEchoFxEndY = 0.0;
  batEchoFxBounced = false;
  batEchoFxUltimate = false;
  batHangLockTimer = 0;
  batRehangCooldownTimer = 0;
  static RAVEN_MAX_PORTENTS = 3;
  static RAVEN_PORTENT_LIFE_FRAMES = 420;
  static RAVEN_PORTENT_ULTIMATE_LIFE_FRAMES = 540;
  static RAVEN_MARK_LIFE_FRAMES = 360;
  static RAVEN_MARK_ULTIMATE_LIFE_FRAMES = 480;
  static RAVEN_QUILL_CHARGE_FAN_FRAMES = 18;
  static RAVEN_QUILL_LIFE_FRAMES = 72;
  static RAVEN_QUILL_ULTIMATE_LIFE_FRAMES = 86;
  static RAVEN_NEUTRAL_REUSE_FRAMES = 22;
  static RAVEN_SIDE_FRAMES = 14;
  static RAVEN_ROUTE_TELL_FRAMES = 10;
  static RAVEN_SIDE_REUSE_FRAMES = 52;
  static RAVEN_LIFT_FRAMES = 20;
  static RAVEN_LIFT_ULTIMATE_FRAMES = 30;
  static RAVEN_DECOY_LIFE_FRAMES = 180;
  static RAVEN_DECOY_ULTIMATE_LIFE_FRAMES = 240;
  static RAVEN_DOWN_REUSE_FRAMES = 38;
  static RAVEN_ULTIMATE_WINDUP_FRAMES = 30;
  static RAVEN_ULTIMATE_ROUTE_LIFE_FRAMES = 42;
  static RAVEN_ULTIMATE_PORTAL_LIFE_FRAMES = 86;
  static RAVEN_ULTIMATE_FLOCK_DELAY_FRAMES = 12;
  static RAVEN_ULTIMATE_VOID_RAVEN_COUNT = 6;
  static RAVEN_LIFT_SNAP_RADIUS = 230.0;
  ravenGroundPortents = [];
  ravenQuills = [];
  ravenUltimateRoutes = [];
  ravenUltimatePendingRoutes = [];
  ravenUltimatePortals = [];
  ravenDecoy = null;
  ravenPortentSerialCounter = 0;
  ravenQuillCharging = false;
  ravenQuillChargeFrames = 0;
  ravenQuillChargeUltimate = false;
  ravenNeutralReuseTimer = 0;
  ravenSideTimer = 0;
  ravenSideReuseTimer = 0;
  ravenSideDirection = 1;
  ravenSideUltimate = false;
  ravenSideEmpowered = false;
  ravenSideResolved = false;
  ravenSideStartX = 0.0;
  ravenSideStartY = 0.0;
  ravenSideEndX = 0.0;
  ravenSideEndY = 0.0;
  ravenSideHit = Array(48).fill(false);
  ravenLiftTimer = 0;
  ravenLiftUsed = false;
  ravenLiftUltimate = false;
  ravenLiftSnapped = false;
  ravenLiftHit = Array(48).fill(false);
  ravenDownReuseTimer = 0;
  ravenUltimateWindupTimer = 0;
  ravenUltimateFlockTimer = 0;
  ravenUltimateFlockSpawned = false;
  ravenUltimateFinalTargetIndex = -1;
  ravenUltimateRitualCenterX = 0.0;
  ravenUltimateRitualCenterY = 0.0;
  ravenUltimateTimer = 0;
  ravenPortentTimer = 0;
  ravenPortentOwnerIndex = -1;
  ravenPortentSerial = 0;
  ravenPortentUltimate = false;
  static GOOSE_HONK_MIN_HOLD_FRAMES = 8;
  static GOOSE_HONK_MAX_HOLD_FRAMES = 42;
  static GOOSE_HONK_RECOVERY_FRAMES = 22;
  static GOOSE_HONK_REUSE_FRAMES = 52;
  static GOOSE_BARGE_FRAMES = 26;
  static GOOSE_BARGE_REUSE_FRAMES = 54;
  static GOOSE_LIFT_FRAMES = 34;
  static GOOSE_LIFT_ULTIMATE_FRAMES = 42;
  static GOOSE_LIFT_REUSE_FRAMES = 40;
  static GOOSE_NEST_GUARD_FRAMES = 48;
  static GOOSE_NEST_GUARD_ULTIMATE_FRAMES = 64;
  static GOOSE_NEST_REUSE_FRAMES = 54;
  static GOOSE_NEST_LIFE_FRAMES = 440;
  static GOOSE_NEST_ULTIMATE_LIFE_FRAMES = 620;
  static GOOSE_COUNTER_BURST_FRAMES = 20;
  static GOOSE_COUNTER_ULTIMATE_BURST_FRAMES = 26;
  static GOOSE_ULTIMATE_FRAMES = 180;
  static GOOSE_TERRITORY_MAX = 140.0;
  gooseTerritoryMeter = 28.0;
  gooseHonkTimer = 0;
  gooseHonkHoldFrames = 0;
  gooseHonkDirection = 1;
  gooseHonkReuseTimer = 0;
  gooseHonkUltimate = false;
  gooseHonkEmpowered = false;
  gooseHonkReleased = false;
  gooseHonkHit = Array(48).fill(false);
  gooseBargeTimer = 0;
  gooseBargeDirection = 1;
  gooseBargeReuseTimer = 0;
  gooseBargeUltimate = false;
  gooseBargeEmpowered = false;
  gooseBargeHit = Array(48).fill(false);
  gooseLiftTimer = 0;
  gooseLiftDirection = 1;
  gooseLiftReuseTimer = 0;
  gooseLiftUsed = false;
  gooseLiftUltimate = false;
  gooseLiftEmpowered = false;
  gooseLiftHit = Array(48).fill(false);
  gooseNestGuardTimer = 0;
  gooseNestReuseTimer = 0;
  gooseNestCounterTimer = 0;
  gooseNestGuardUltimate = false;
  gooseNestCounterUltimate = false;
  gooseNestEmpowered = false;
  gooseNestCounterHit = Array(48).fill(false);
  gooseNest = null;
  gooseUltimateTimer = 0;
  gooseUltimateDirection = 1;
  gooseUltimateWaveIndex = 0;
  gooseUltimateFinalHitResolved = false;
  gooseUltimateMarked = Array(48).fill(false);
  gooseUltimateHitCooldown = Array(48).fill(0);
  static KIWI_PROBE_FRAMES = 22;
  static KIWI_PROBE_REUSE_FRAMES = 30;
  static KIWI_BURROW_FRAMES = 24;
  static KIWI_BURROW_REUSE_FRAMES = 52;
  static KIWI_SPRING_FRAMES = 22;
  static KIWI_SPRING_REUSE_FRAMES = 34;
  static KIWI_STOMP_FRAMES = 34;
  static KIWI_STOMP_REUSE_FRAMES = 44;
  static KIWI_STOMP_IMPACT_FX_FRAMES = 20;
  static KIWI_ULTIMATE_FRAMES = 164;
  kiwiProbeTimer = 0;
  kiwiProbeReuseTimer = 0;
  kiwiProbeDirection = 1;
  kiwiProbeStrikeIndex = 0;
  kiwiProbeHit = Array(48).fill(false);
  kiwiBurrowTimer = 0;
  kiwiBurrowReuseTimer = 0;
  kiwiBurrowDirection = 1;
  kiwiBurrowGrounded = false;
  kiwiBurrowErupted = false;
  kiwiBurrowHit = Array(48).fill(false);
  kiwiSpringTimer = 0;
  kiwiSpringReuseTimer = 0;
  kiwiSpringDirection = 1;
  kiwiSpringUsed = false;
  kiwiSpringHit = Array(48).fill(false);
  kiwiStompTimer = 0;
  kiwiStompReuseTimer = 0;
  kiwiStompAirborne = false;
  kiwiStompImpactResolved = false;
  kiwiStompImpactFxTimer = 0;
  kiwiStompHit = Array(48).fill(false);
  kiwiUltimateTimer = 0;
  kiwiUltimateDirection = 1;
  kiwiUltimateWaveIndex = 0;
  kiwiUltimateFinalResolved = false;
  kiwiUltimateHitCooldown = Array(48).fill(0);
  ledgeHanging = false;
  blockCooldown = 0;
  parryWindowFrames = 0;
  shieldHoldVisual = 0.0;
  knockdownTimer = 0;
  pterodactyl = new State();
  onVine = false;
  powerMultiplier = 1.0;
  basePowerMultiplier = 1.0;
  speedTimer = 0;
  rageTimer = 0;
  roadrunnerSandstormTimer = 0;
  roadrunnerSandGustTimer = 0;
  roadrunnerSandHitCooldown = Array(48).fill(0);
  pigeonFeatherBurstTimer = 0;
  pigeonFeatherCharging = false;
  pigeonFeatherChargeFrames = 0;
  pigeonFeatherBurstChargeFrames = 0;
  pigeonFeatherBurstUltimate = false;
  pigeonRushTimer = 0;
  pigeonRushGrounded = false;
  pigeonRushUltimate = false;
  pigeonRushHit = Array(48).fill(false);
  pigeonFlutterTimer = 0;
  pigeonFlutterUltimate = false;
  pigeonFlutterHit = Array(48).fill(false);
  pigeonScavengeTimer = 0;
  pigeonScavengeHoldFrames = 0;
  pigeonScavengeAirborne = false;
  pigeonScavengeUltimate = false;
  pigeonScavengeResolved = false;
  pigeonScavengeHitCooldown = Array(48).fill(0);
  pigeonUpSpecialUsed = false;
  pigeonCoronationActive = false;
  pigeonCoronationTimer = 0;
  pigeonCoronationX = 0.0;
  pigeonCoronationY = 0.0;
  pigeonCoronationFinalResolved = false;
  pigeonCoronationStayedInside = false;
  pigeonCoronationTickCooldown = Array(48).fill(0);
  pigeonCoronationFinalHit = Array(48).fill(false);
  raptorCryTimer = 0;
  raptorCryUltimate = false;
  raptorEggCharging = false;
  raptorEggChargeFrames = 0;
  raptorEggDirection = 1;
  raptorEggImpactActive = false;
  raptorEggActive = Array(Bird.RAPTOR_MAX_EGGS).fill(false);
  raptorEggX = Array(Bird.RAPTOR_MAX_EGGS).fill(0);
  raptorEggY = Array(Bird.RAPTOR_MAX_EGGS).fill(0);
  raptorEggVX = Array(Bird.RAPTOR_MAX_EGGS).fill(0);
  raptorEggVY = Array(Bird.RAPTOR_MAX_EGGS).fill(0);
  raptorEggPower = Array(Bird.RAPTOR_MAX_EGGS).fill(0);
  raptorEggLife = Array(Bird.RAPTOR_MAX_EGGS).fill(0);
  raptorRushTimer = 0;
  raptorRushUltimate = false;
  raptorRushCharging = false;
  raptorRushChargeFrames = 0;
  raptorRushChargeRatio = 0.0;
  raptorRushGrounded = false;
  raptorRushDirection = 1;
  raptorRushHit = Array(48).fill(false);
  raptorClimbTimer = 0;
  raptorClimbUltimate = false;
  raptorClimbDirection = 1;
  raptorClimbHit = Array(48).fill(false);
  raptorCryReuseTimer = 0;
  raptorRushReuseTimer = 0;
  raptorUpSpecialUsed = false;
  eagleSkySovereignActive = false;
  eagleSkySovereignDiving = false;
  eagleSkySovereignTimer = 0;
  eagleSkySovereignTargetX = 0.0;
  eagleSkySovereignTargetY = 0.0;
  eagleSkySovereignDiveStartY = 0.0;
  eagleSkySovereignHitResolved = false;
  eagleSkySovereignHit = Array(48).fill(false);
  falconTerminalVelocityActive = false;
  falconTerminalVelocityStriking = false;
  falconTerminalVelocityHitAny = false;
  falconTerminalVelocityTimer = 0;
  falconTerminalVelocityDirection = 1;
  falconTerminalVelocityStartX = 0.0;
  falconTerminalVelocityStartY = 0.0;
  falconTerminalVelocityEndX = 0.0;
  falconTerminalVelocityEndY = 0.0;
  falconTerminalVelocityHit = Array(48).fill(false);
  speedBoostTimer = 0;
  hoverRegenTimer = 0;
  hoverRegenMultiplier = 1.0;
  loungeHealth = 0;
  static LOUNGE_MAX_HEALTH = 100;
  static LOUNGE_HEAL_PER_SECOND = 12.0;
  loungeMaxHealth = Bird.LOUNGE_MAX_HEALTH;
  loungeDamageFlash = 0;
  loungeRoyal = false;
  static MOCKINGBIRD_LOUNGE_UNCAPTURE_FRAMES = 180;
  static MOCKINGBIRD_LOUNGE_REUSE_FRAMES = 90;
  static MOCKINGBIRD_BLOWBACK_FRAMES = 24;
  static MOCKINGBIRD_SIDE_REUSE_FRAMES = 34;
  static MOCKINGBIRD_MIC_MIN_CHARGE_FRAMES = 4;
  static MOCKINGBIRD_MIC_MAX_CHARGE_FRAMES = 72;
  static MOCKINGBIRD_MIC_SWING_FRAMES = 20;
  static MOCKINGBIRD_UP_FX_FRAMES = 26;
  static MOCKINGBIRD_UP_REUSE_FRAMES = 34;
  mockingbirdCapturedType = null;
  mockingbirdCopiedNeutralSource = null;
  mockingbirdUncaptureTimer = 0;
  mockingbirdLoungeReuseTimer = 0;
  mockingbirdBlowbackTimer = 0;
  mockingbirdSideFxTimer = 0;
  mockingbirdSideReuseTimer = 0;
  mockingbirdMicCharging = false;
  mockingbirdMicChargeFrames = 0;
  mockingbirdMicSwingTimer = 0;
  mockingbirdMicDirection = 1;
  mockingbirdMicHit = Array(48).fill(false);
  mockingbirdUpFxTimer = 0;
  mockingbirdUpReuseTimer = 0;
  mockingbirdUpSpecialUsed = false;
  static DOCK_WATER_SURFACE_BREACH_BOOST = 12.4;
  static ROADRUNNER_SANDSTORM_FRAMES = 540;
  static ROADRUNNER_GUST_INTERVAL = 12;
  static ROADRUNNER_GUST_HIT_COOLDOWN = 24;
  static ROADRUNNER_SANDSTORM_SPEED_SCALE = 1.38;
  static ROADRUNNER_SANDSTORM_GUST_RADIUS = 340.0;
  static ROADRUNNER_MOMENTUM_MAX = 120.0;
  static ROADRUNNER_BEEP_CHARGE_MAX_FRAMES = 72;
  static ROADRUNNER_BEEP_MAX_HOLD_RELEASE_FRAMES = 1;
  static ROADRUNNER_BEEP_BURST_FRAMES = 12;
  static ROADRUNNER_BEEP_REUSE_FRAMES = 46;
  static ROADRUNNER_RICOCHET_FRAMES = 15;
  static ROADRUNNER_RICOCHET_REUSE_FRAMES = 76;
  static ROADRUNNER_DUST_DEVIL_FRAMES = 24;
  static ROADRUNNER_PAINTED_ROAD_REUSE_FRAMES = 58;
  static ROADRUNNER_PAINTED_ROAD_LIFE_FRAMES = 360;
  static ROADRUNNER_PAINTED_ROAD_USES = 3;
  static ROADRUNNER_PAINTED_ROAD_COLLAPSE_FRAMES = 26;
  static ROADRUNNER_PAINTED_ROAD_FADE_FRAMES = 48;
  static ROADRUNNER_SLIP_FRAMES = 56;
  static ROADRUNNER_REDLINE_DASH_FRAMES = 10;
  static ROADRUNNER_REDLINE_CINEMATIC_FRAMES = 84;
  static ROADRUNNER_REDLINE_RECOVERY_FRAMES = 18;
  static ROADRUNNER_REDLINE_STRIKE_INTERVAL = 9;
  static ROADRUNNER_REDLINE_STRIKE_COUNT = 5;
  static ROADRUNNER_REDLINE_FINAL_FRAME = 64;
  static ROADRUNNER_REDLINE_STRIKE_DAMAGE = 5;
  static ROADRUNNER_REDLINE_FINAL_DAMAGE = 27;
  static ROADRUNNER_REDLINE_DASH_SPEED = 40.0;
  static ROADRUNNER_REDLINE_RANGE = 360.0;
  static ROADRUNNER_REDLINE_LANE_HALF_HEIGHT = 34.0;
  static PIGEON_NEUTRAL_BURST_FRAMES = 12;
  static PIGEON_NEUTRAL_MAX_CHARGE_FRAMES = 60;
  static PIGEON_NEUTRAL_COOLDOWN_FRAMES = 34;
  static PIGEON_NEUTRAL_MIN_REACH = 115.0;
  static PIGEON_NEUTRAL_MAX_REACH = 330.0;
  static PIGEON_RUSH_GROUND_FRAMES = 20;
  static PIGEON_RUSH_AIR_FRAMES = 18;
  static PIGEON_FLUTTER_FRAMES = 15;
  static PIGEON_FLUTTER_ULTIMATE_FRAMES = 18;
  static PIGEON_SCAVENGE_MAX_HOLD_FRAMES = 90;
  static PIGEON_SCAVENGE_RELEASE_FRAMES = 10;
  static PIGEON_SCAVENGE_GROUND_HIT_INTERVAL = 15;
  static PIGEON_SCAVENGE_AIR_HIT_INTERVAL = 9;
  static PIGEON_SCAVENGE_GROUND_MAX_REACH = 360.0;
  static PIGEON_SEED_WAVE_FRAMES = 96;
  static PIGEON_SEED_WAVE_ASCENT_FRAMES = 54;
  static PIGEON_SEED_WAVE_START_RADIUS = 72.0;
  static PIGEON_SEED_WAVE_MAX_RADIUS = 1180.0;
  static PIGEON_SEED_WAVE_VERTICAL_SCALE = 0.48;
  static PIGEON_SEED_WAVE_DAMAGE = 24;
  static EAGLE_CRY_FRAMES = 16;
  static EAGLE_CRY_ULTIMATE_FRAMES = 20;
  static FALCON_CRY_FRAMES = 13;
  static FALCON_CRY_ULTIMATE_FRAMES = 16;
  static RAPTOR_MAX_EGGS = 4;
  static RAPTOR_EGG_MAX_CHARGE_FRAMES = 48;
  static RAPTOR_RUSH_MAX_CHARGE_FRAMES = 42;
  static EAGLE_RUSH_GROUND_FRAMES = 18;
  static EAGLE_RUSH_AIR_FRAMES = 16;
  static FALCON_RUSH_GROUND_FRAMES = 16;
  static FALCON_RUSH_AIR_FRAMES = 14;
  static EAGLE_CLIMB_FRAMES = 16;
  static EAGLE_CLIMB_ULTIMATE_FRAMES = 22;
  static FALCON_CLIMB_FRAMES = 15;
  static FALCON_CLIMB_ULTIMATE_FRAMES = 18;
  static EAGLE_DIVE_FRAMES = 120;
  static EAGLE_DIVE_ULTIMATE_FRAMES = 160;
  static FALCON_DIVE_FRAMES = 92;
  static FALCON_DIVE_ULTIMATE_FRAMES = 130;
  static EAGLE_DIVE_GROUND_STARTUP_FRAMES = 10;
  static EAGLE_DIVE_GROUND_ULTIMATE_STARTUP_FRAMES = 12;
  static FALCON_DIVE_GROUND_STARTUP_FRAMES = 8;
  static FALCON_DIVE_GROUND_ULTIMATE_STARTUP_FRAMES = 10;
  static EAGLE_SKY_SOVEREIGN_TARGET_FRAMES = 90;
  static EAGLE_SKY_SOVEREIGN_DIVE_FRAMES = 28;
  static EAGLE_SKY_SOVEREIGN_RELEASE_LOCK_FRAMES = 12;
  static EAGLE_SKY_SOVEREIGN_TARGET_SPEED_X = 12.5;
  static EAGLE_SKY_SOVEREIGN_TARGET_SPEED_Y = 10.0;
  static EAGLE_SKY_SOVEREIGN_RADIUS = 210.0;
  static EAGLE_SKY_SOVEREIGN_SWEETSPOT_RADIUS = 72.0;
  static EAGLE_SKY_SOVEREIGN_DAMAGE = 18;
  static EAGLE_SKY_SOVEREIGN_SWEETSPOT_DAMAGE = 30;
  static EAGLE_SKY_SOVEREIGN_MISS_LANDING_LAG_FRAMES = 28;
  static FALCON_TERMINAL_VELOCITY_WARNING_FRAMES = 28;
  static FALCON_TERMINAL_VELOCITY_STRIKE_FRAMES = 8;
  static FALCON_TERMINAL_VELOCITY_PATH_WIDTH = 74.0;
  static FALCON_TERMINAL_VELOCITY_SWEETSPOT_WIDTH = 28.0;
  static FALCON_TERMINAL_VELOCITY_DAMAGE = 16;
  static FALCON_TERMINAL_VELOCITY_SWEETSPOT_DAMAGE = 34;
  static FALCON_TERMINAL_VELOCITY_MISS_LANDING_LAG_FRAMES = 32;
  static PHOENIX_CHARGE_MAX_FRAMES = 90;
  static PHOENIX_FIREBALL_FRAMES = 34;
  static PHOENIX_FIREBALL_ULTIMATE_FRAMES = 42;
  static PHOENIX_FIREBALL_CAST_LOCK_FRAMES = 15;
  static PHOENIX_FIREBALL_ULTIMATE_CAST_LOCK_FRAMES = 17;
  static PHOENIX_FIREBALL_FIZZLE_FRAMES = 16;
  static PHOENIX_FIREBALL_ULTIMATE_FIZZLE_FRAMES = 20;
  static PHOENIX_AIR_SIDE_AIM_POSE_FRAMES = 30;
  static PHOENIX_AIR_SIDE_LANDING_PRIME_FRAMES = 96;
  static PHOENIX_AIR_SIDE_LANDING_FX_FRAMES = 18;
  static PHOENIX_SPIRAL_FRAMES = 28;
  static PHOENIX_SPIRAL_ULTIMATE_FRAMES = 36;
  static PHOENIX_LAVA_FRAMES = 24;
  static PHOENIX_LAVA_ULTIMATE_FRAMES = 30;
  static PHOENIX_LAVA_CAST_LOCK_FRAMES = 10;
  static PHOENIX_LAVA_ULTIMATE_CAST_LOCK_FRAMES = 12;
  static PHOENIX_NEUTRAL_REUSE_FRAMES = 48;
  static PHOENIX_NEUTRAL_ULTIMATE_REUSE_FRAMES = 60;
  static PHOENIX_FIREBALL_REUSE_FRAMES = 76;
  static PHOENIX_FIREBALL_ULTIMATE_REUSE_FRAMES = 92;
  static PHOENIX_LAVA_REUSE_FRAMES = 44;
  static PHOENIX_LAVA_ULTIMATE_REUSE_FRAMES = 56;
  static PHOENIX_BURST_FX_FRAMES = 34;
  static PHOENIX_GROUND_ERUPTION_RADIUS = 52.0;
  static PHOENIX_GROUND_ERUPTION_HEIGHT = 138.0;
  static PHOENIX_AIR_FLAME_LENGTH = 210.0;
  static PHOENIX_AIR_LAVA_HOLD_MAX_FRAMES = 72;
  static PHOENIX_REBIRTH_NOVA_WINDUP_FRAMES = 58;
  static PHOENIX_REBIRTH_NOVA_ACTIVE_FRAMES = 18;
  static PHOENIX_REBIRTH_NOVA_RECOVERY_FRAMES = 34;
  static PHOENIX_REBIRTH_NOVA_TOTAL_FRAMES = Bird.PHOENIX_REBIRTH_NOVA_WINDUP_FRAMES + Bird.PHOENIX_REBIRTH_NOVA_ACTIVE_FRAMES + Bird.PHOENIX_REBIRTH_NOVA_RECOVERY_FRAMES;
  static PHOENIX_REBIRTH_NOVA_BUFF_FRAMES = 420;
  static PHOENIX_REBIRTH_NOVA_RADIUS = 286.0;
  static PENGUIN_BELLY_CHARGE_MAX_FRAMES = 72;
  static PENGUIN_BELLY_SLIDE_FRAMES = 30;
  static PENGUIN_BELLY_REUSE_FRAMES = 32;
  static PENGUIN_ICEBERG_REUSE_FRAMES = 46;
  static PENGUIN_ICE_OBJECT_LIFE_FRAMES = 156;
  static PENGUIN_ROCKET_FRAMES = 24;
  static PENGUIN_FLOP_FRAMES = 70;
  static PENGUIN_SNOW_FORT_REUSE_FRAMES = 62;
  static PENGUIN_SNOW_FORT_HEALTH = 64;
  static PENGUIN_ABSOLUTE_ZERO_FRAMES = 178;
  static PENGUIN_ABSOLUTE_ZERO_WAVES = 6;
  static PENGUIN_ABSOLUTE_ZERO_WAVE_INTERVAL = 21;
  static PENGUIN_ABSOLUTE_ZERO_IMPACT_DELAY = 32;
  static SHOEBILL_STARE_FX_FRAMES = 18;
  static SHOEBILL_STARE_WINDUP_FRAMES = 12;
  static SHOEBILL_STARE_STUN_FRAMES = 84;
  static SHOEBILL_STARE_REUSE_FRAMES = 108;
  static SHOEBILL_THRUST_FRAMES = 46;
  static SHOEBILL_THRUST_STARTUP_FRAMES = 24;
  static SHOEBILL_THRUST_ACTIVE_FRAMES = 11;
  static SHOEBILL_THRUST_REUSE_FRAMES = 82;
  static SHOEBILL_MARSH_LIFT_FRAMES = 24;
  static SHOEBILL_STATUE_FRAMES = 96;
  static SHOEBILL_STATUE_REUSE_FRAMES = 70;
  static SHOEBILL_COUNTER_BURST_FRAMES = 14;
  static SHOEBILL_FINAL_STILLNESS_FRAMES = 176;
  static SHOEBILL_FINAL_STILLNESS_RISE_FRAMES = 58;
  static SHOEBILL_FINAL_STILLNESS_BEAM_START_FRAME = 108;
  static SHOEBILL_FINAL_STILLNESS_BEAM_FRAMES = 30;
  penguinIceFxTimer = 0;
  penguinDashDamageTimer = 0;
  penguinDashHit = Array(48).fill(false);
  penguinBellyCharging = false;
  penguinBellyChargeFrames = 0;
  penguinBellySlideTimer = 0;
  penguinBellyReuseTimer = 0;
  penguinBellyDirection = 1;
  penguinBellyUltimate = false;
  penguinBellyHit = Array(48).fill(false);
  penguinIcebergReuseTimer = 0;
  penguinIceObjects = [];
  penguinRocketTimer = 0;
  penguinFlopTimer = 0;
  penguinRocketUltimate = false;
  penguinUpSpecialUsed = false;
  penguinRocketHit = Array(48).fill(false);
  penguinFlopHit = Array(48).fill(false);
  penguinSnowFortReuseTimer = 0;
  penguinSnowFort = null;
  penguinFortGuardFxTimer = 0;
  penguinAbsoluteZeroTimer = 0;
  penguinAbsoluteZeroWaveIndex = 0;
  penguinAbsoluteZeroThroneX = 0.0;
  penguinAbsoluteZeroThroneY = 0.0;
  shoebillStareFxTimer = 0;
  shoebillStareReuseTimer = 0;
  shoebillStareUltimate = false;
  shoebillThrustTimer = 0;
  shoebillThrustReuseTimer = 0;
  shoebillThrustDirection = 1;
  shoebillThrustUltimate = false;
  shoebillThrustHit = Array(48).fill(false);
  shoebillMarshLiftTimer = 0;
  shoebillMarshLiftUltimate = false;
  shoebillUpSpecialUsed = false;
  shoebillMarshLiftHit = Array(48).fill(false);
  shoebillStatueTimer = 0;
  shoebillStatueReuseTimer = 0;
  shoebillStatueUltimate = false;
  shoebillStatueCountered = false;
  shoebillCounterBurstTimer = 0;
  shoebillCounterBurstUltimate = false;
  shoebillCounterHit = Array(48).fill(false);
  shoebillFinalStillnessTimer = 0;
  shoebillFinalStillnessTargetIndex = -1;
  shoebillFinalStillnessStatueX = 0.0;
  shoebillFinalStillnessStatueY = 0.0;
  shoebillFinalStillnessBeamStartX = 0.0;
  shoebillFinalStillnessBeamStartY = 0.0;
  shoebillFinalStillnessBeamTargetX = 0.0;
  shoebillFinalStillnessBeamTargetY = 0.0;
  shoebillFinalStillnessBeamResolved = false;
  static HUMMING_NEEDLEHEART_TOTAL_FRAMES = 74;
  static HUMMING_NEEDLEHEART_WINDUP_FRAMES = 12;
  static HUMMING_NEEDLEHEART_FIRST_STRIKE_FRAME = 18;
  static HUMMING_NEEDLEHEART_STRIKE_SPACING = 8;
  static HUMMING_NEEDLEHEART_STRIKE_COUNT = 3;
  static HUMMING_NEEDLEHEART_FINAL_FRAME = 44;
  hummingFrenzyTimer = 0;
  hummingFrenzyTargetIndex = -1;
  hummingFrenzyStrikeIndex = 0;
  hummingFrenzyConnectedStrikes = 0;
  hummingFrenzyFinalResolved = false;
  hummingFrenzyAnchorX = 0.0;
  hummingFrenzyAnchorY = 0.0;
  hummingFrenzyTargetX = 0.0;
  hummingFrenzyTargetY = 0.0;
  hummingFrenzyLastStartX = 0.0;
  hummingFrenzyLastStartY = 0.0;
  hummingFrenzyLastEndX = 0.0;
  hummingFrenzyLastEndY = 0.0;
  hummingFrenzyHitCooldown = Array(48).fill(0);
  static HUMMING_NEEDLE_COMBO_WINDOW_FRAMES = 96;
  static HUMMING_NEEDLE_ACTIVE_FRAMES = 8;
  static HUMMING_NEEDLE_REUSE_FRAMES = 12;
  static HUMMING_FLASH_SIP_FRAMES = 10;
  static HUMMING_FLASH_SIP_REUSE_FRAMES = 126;
  static HUMMING_HOVER_BURST_REUSE_FRAMES = 160;
  static HUMMING_NECTAR_TRAP_REUSE_FRAMES = 210;
  static HUMMING_NECTAR_TRAP_LIFE_FRAMES = 330;
  static HUMMING_NECTAR_COATED_FRAMES = 100;
  static HUMMING_NECTAR_COATED_DAMAGE_COOLDOWN = 36;
  hummingNeedleComboCount = 0;
  hummingNeedleComboTimer = 0;
  hummingNeedleHitTimer = 0;
  hummingNeedleReuseTimer = 0;
  hummingNeedleDirection = 1;
  hummingNeedleUltimate = false;
  hummingNeedleHit = Array(48).fill(false);
  hummingFlashSipTimer = 0;
  hummingFlashSipReuseTimer = 0;
  hummingFlashSipDirection = 1;
  hummingFlashSipUltimate = false;
  hummingFlashSipHit = Array(48).fill(false);
  hummingHoverBurstTimer = 0;
  hummingHoverBurstReuseTimer = 0;
  hummingHoverBurstUltimate = false;
  hummingHoverBurstUsed = false;
  hummingNectarTrapReuseTimer = 0;
  hummingNectarCoatedTimer = 0;
  hummingNectarCoatedDamageCooldown = 0;
  hummingNectarCoatedOwnerIndex = -1;
  hummingNectarCoatedUltimate = false;
  hummingNectarTraps = [];
  static TURKEY_GOBBLE_GUARD_FRAMES = 18;
  static TURKEY_GOBBLE_CHARGE_MAX_FRAMES = 96;
  static TURKEY_GOBBLE_GUARD_REUSE_FRAMES = 30;
  static TURKEY_GOBBLE_ARMOR_FRAMES = 10;
  static TURKEY_STAMPEDE_REUSE_FRAMES = 28;
  static TURKEY_PANIC_FLAP_FRAMES = 22;
  static TURKEY_FEAST_TRAP_REUSE_FRAMES = 42;
  static TURKEY_FEAST_TRAP_LIFE_FRAMES = 480;
  static TURKEY_STUFFED_FRAMES = 110;
  static TURKEY_HARVEST_TRIBUNAL_FRAMES = 156;
  static TURKEY_HARVEST_TRIBUNAL_PULL_START_FRAME = 18;
  static TURKEY_HARVEST_TRIBUNAL_FINAL_FRAME = 104;
  static TURKEY_HARVEST_TRIBUNAL_PULL_RADIUS = 286.0;
  turkeyGobbleTimer = 0;
  turkeyGobbleHoldTimer = 0;
  turkeyGobbleReuseTimer = 0;
  turkeyGobbleArmorTimer = 0;
  turkeyGobbleCharging = false;
  turkeyGobbleUltimate = false;
  turkeyGobbleCountered = false;
  turkeyGobbleHit = Array(48).fill(false);
  turkeyStampedeTimer = 0;
  turkeyStampedeHoldFrames = 0;
  turkeyStampedeReuseTimer = 0;
  turkeyStampedeDirection = 1;
  turkeyStampedeUltimate = false;
  turkeyStampedeHitCooldown = Array(48).fill(0);
  turkeyPanicFlapTimer = 0;
  turkeyPanicFlapReuseTimer = 0;
  turkeyPanicFlapUltimate = false;
  turkeyPanicFlapUsed = false;
  turkeyPanicFlapHit = Array(48).fill(false);
  turkeyFeastTrapReuseTimer = 0;
  turkeyStuffedTimer = 0;
  turkeyStuffedOwnerIndex = -1;
  turkeyStuffedUltimate = false;
  turkeyFeastTraps = [];
  turkeyHarvestTribunalTimer = 0;
  turkeyHarvestTribunalX = 0.0;
  turkeyHarvestTribunalY = 0.0;
  turkeyHarvestTribunalFinalResolved = false;
  turkeyHarvestTribunalFinalHit = Array(48).fill(false);
  roadrunnerMomentumFxTimer = 0;
  roadrunnerMomentumGraceTimer = 0;
  roadrunnerBeepCharging = false;
  roadrunnerBeepChargeFrames = 0;
  roadrunnerBeepMaxChargeHoldFrames = 0;
  roadrunnerBeepBurstTimer = 0;
  roadrunnerBeepReuseTimer = 0;
  roadrunnerBeepDirection = 1;
  roadrunnerBeepUltimate = false;
  roadrunnerBeepHit = Array(48).fill(false);
  roadrunnerRicochetTimer = 0;
  roadrunnerRicochetReuseTimer = 0;
  roadrunnerRicochetDirection = 1;
  roadrunnerRicochetBounces = 0;
  roadrunnerRicochetSpeed = 0.0;
  roadrunnerRicochetUltimate = false;
  roadrunnerRicochetHitCooldown = Array(48).fill(0);
  roadrunnerDustDevilTimer = 0;
  roadrunnerDustDevilUsed = false;
  roadrunnerDustDevilUltimate = false;
  roadrunnerDustDevilHit = Array(48).fill(false);
  roadrunnerPaintedRoadReuseTimer = 0;
  roadrunnerRoadBoostTimer = 0;
  roadrunnerPaintedRoads = [];
  roadrunnerSlipTimer = 0;
  roadrunnerSlipDirection = 1;
  roadrunnerSlipOwnerIndex = -1;
  roadrunnerSlipUltimate = false;
  roadrunnerRedlineTimer = 0;
  roadrunnerRedlineRecoveryTimer = 0;
  roadrunnerRedlineCinematic = false;
  roadrunnerRedlineDirection = 1;
  roadrunnerRedlineStrikeIndex = 0;
  roadrunnerRedlineFinalResolved = false;
  roadrunnerRedlineStartX = 0.0;
  roadrunnerRedlineStartY = 0.0;
  roadrunnerRedlineEndX = 0.0;
  roadrunnerRedlineEndY = 0.0;
  roadrunnerRedlineAnchorX = 0.0;
  roadrunnerRedlineAnchorY = 0.0;
  roadrunnerRedlineLastStartX = 0.0;
  roadrunnerRedlineLastStartY = 0.0;
  roadrunnerRedlineLastEndX = 0.0;
  roadrunnerRedlineLastEndY = 0.0;
  roadrunnerRedlineCaught = Array(48).fill(false);
  static GRINCH_HEART_SNATCH_FRAMES = 18;
  static GRINCH_HEART_SNATCH_STARTUP_FRAMES = 5;
  static GRINCH_HEART_SNATCH_ACTIVE_FRAMES = 2;
  static GRINCH_SLEIGH_LIFE_FRAMES = 180;
  static GRINCH_SLEIGH_SPEED = 18.0;
  static GRINCH_CHIMNEY_FLAP_FRAMES = 24;
  static GRINCH_PRESENT_ARM_FRAMES = 18;
  static GRINCH_PRESENT_FUSE_FRAMES = 118;
  static GRINCH_MIDNIGHT_GIFTSTORM_FRAMES = 168;
  static GRINCH_MIDNIGHT_GIFTSTORM_DROP_START_FRAME = 20;
  static GRINCH_MIDNIGHT_GIFTSTORM_DROP_INTERVAL = 12;
  static GRINCH_MIDNIGHT_GIFTSTORM_PRESENT_COUNT = 8;
  static GRINCH_MIDNIGHT_GIFTSTORM_FINAL_FRAME = 126;
  static GRINCH_MIDNIGHT_GIFTSTORM_FINAL_ACTIVE_FRAMES = 18;
  grinchHeartSnatchTimer = 0;
  grinchHeartSnatchUltimate = false;
  grinchHeartSnatchHit = Array(48).fill(false);
  grinchSleighActive = false;
  grinchSleighRiding = false;
  grinchSleighTimer = 0;
  grinchSleighDirection = 1;
  grinchSleighX = 0.0;
  grinchSleighY = 0.0;
  grinchSleighUltimate = false;
  grinchSleighHit = Array(48).fill(false);
  grinchChimneyFlapTimer = 0;
  grinchChimneyFlapUltimate = false;
  grinchUpSpecialUsed = false;
  grinchChimneyFlapHit = Array(48).fill(false);
  grinchPresent = null;
  grinchGiftstormTimer = 0;
  grinchGiftstormDropIndex = 0;
  grinchGiftstormFinalResolved = false;
  grinchGiftstormDirection = 1;
  grinchGiftstormSleighX = 0.0;
  grinchGiftstormSleighY = 0.0;
  grinchGiftstormFinalStartX = 0.0;
  grinchGiftstormFinalStartY = 0.0;
  grinchGiftstormFinalEndX = 0.0;
  grinchGiftstormFinalEndY = 0.0;
  grinchGiftstormLastDropX = 0.0;
  grinchGiftstormLastDropY = 0.0;
  grinchGiftstormLastDropKind = 0;
  grinchGiftstormDropFxTimer = 0;
  grinchGiftstormFinalHit = Array(48).fill(false);
  static ROOSTER_MAX_CHICKS = 5;
  static ROOSTER_STARTING_CHICKS = 3;
  static ROOSTER_NEUTRAL_REUSE_FRAMES = 34;
  static ROOSTER_SIDE_REUSE_FRAMES = 18;
  static ROOSTER_DOWN_REUSE_FRAMES = 28;
  roosterInitialChicksSpawned = false;
  roosterNeutralReuseTimer = 0;
  roosterSideReuseTimer = 0;
  roosterDownReuseTimer = 0;
  roosterCommandFxTimer = 0;
  roosterCommandFxKind = 0;
  roosterUpSpecialUsed = false;
  phoenixAfterburnTimer = 0;
  phoenixAfterburnHitCooldown = Array(48).fill(0);
  phoenixRebirthNovaTimer = 0;
  phoenixRebirthNovaDetonated = false;
  phoenixRebirthNovaBuffTimer = 0;
  phoenixRebirthNovaHit = Array(48).fill(false);
  phoenixRebornActive = false;
  static PHOENIX_REBORN_DAMAGE_SCALE = 0.85;
  phoenixChargeTimer = 0;
  phoenixCharging = false;
  phoenixChargeUltimate = false;
  phoenixNeutralReuseTimer = 0;
  phoenixBurstFxTimer = 0;
  phoenixBurstFxUltimate = false;
  phoenixBurstFxChargeRatio = 0.0;
  phoenixCastLockTimer = 0;
  phoenixFireballReuseTimer = 0;
  phoenixLavaReuseTimer = 0;
  phoenixFireballTimer = 0;
  phoenixFireballX = 0;
  phoenixFireballY = 0;
  phoenixFireballVX = 0;
  phoenixFireballVY = 0;
  phoenixFireballUltimate = false;
  phoenixFireballFizzleTimer = 0;
  phoenixAirSideAimPoseTimer = 0;
  phoenixAirSideLandingPrimeTimer = 0;
  phoenixAirSideLandingFxTimer = 0;
  phoenixSpiralTimer = 0;
  phoenixSpiralUsed = false;
  phoenixSpiralUltimate = false;
  phoenixSpiralHitCooldown = Array(48).fill(0);
  phoenixLavaTimer = 0;
  phoenixLavaX = 0;
  phoenixLavaY = 0;
  phoenixLavaUltimate = false;
  phoenixLavaAirborne = false;
  phoenixLavaHoldFrames = 0;
  phoenixLavaHitCooldown = Array(48).fill(false);
  static BAT_REHANG_COOLDOWN_FRAMES = 14;
  nullRockInvincibilityTimer = 0;
  nullRockShieldFxCooldown = 0;
  nullRockVoidRecoveryTimer = 0;
  static SIZE_COMBAT_EXPONENT = 0.65;
  static MIN_SIZE_COMBAT_RATIO = 0.5;
  static MAX_SIZE_COMBAT_RATIO = 1.6;
  static MIN_SIZE_COMBAT_MULTIPLIER = 0.7;
  static MAX_SIZE_COMBAT_MULTIPLIER = 1.3;
  hummingNeedleheartInvulnerable() {
    if (this.type !== 'HUMMINGBIRD' || this.hummingFrenzyTimer <= 0) {
      return false;
    }
    let elapsed = Bird.HUMMING_NEEDLEHEART_TOTAL_FRAMES - this.hummingFrenzyTimer;
    return elapsed >= Bird.HUMMING_NEEDLEHEART_FIRST_STRIKE_FRAME - 2 && elapsed <= Bird.HUMMING_NEEDLEHEART_FINAL_FRAME + 5;
  }
  loungeHeal() {
    if (this.type === 'MOCKINGBIRD' && this.loungeActive && this.loungeHealth > 0) {
      let charlesInside = this.isInsideMockingbirdLounge(this);
      if (charlesInside) {
        let healthBefore = this.health;
        this.heal(Bird.LOUNGE_HEAL_PER_SECOND / 60.0);
        this.game.recordLoungeHealing(this, this.health - healthBefore);
        if (this.mockingbirdCapturedType !== null) {
          this.mockingbirdUncaptureTimer++;
          if (this.mockingbirdUncaptureTimer >= Bird.MOCKINGBIRD_LOUNGE_UNCAPTURE_FRAMES) {
            this.clearMockingbirdCapturedAbility(true);
          }
        }
      } else {
        this.mockingbirdUncaptureTimer = 0;
      }
      if (this.mockingbirdCapturedType === null) {
        this.captureMockingbirdLoungeAbility();
      }
    } else {
      this.mockingbirdUncaptureTimer = 0;
    }
  }
  isInsideMockingbirdLounge(bird) {
    if (bird === null || !this.loungeActive || this.loungeHealth <= 0 || bird.health <= 0) {
      return false;
    }
    return this.mockingbirdLoungeContactScore(bird.bodyCenterX(), bird.bodyCenterY(), bird.combatHalfWidth(), bird.combatHalfHeight()) <= 1.0;
  }
  mockingbirdLoungeContactScore(centerX, centerY, halfWidth, halfHeight) {
    if (!this.loungeActive || this.loungeHealth <= 0) {
      return Infinity;
    }
    let scale = Math.max(0.85, this.sizeMultiplier);
    let radiusX = 82.0 * scale;
    let radiusY = 64.0 * scale;
    let dx = Math.max(0.0, Math.abs(centerX - this.loungeX) - Math.max(1.0, halfWidth));
    let dy = Math.max(0.0, Math.abs(centerY - this.loungeY) - Math.max(1.0, halfHeight));
    let nx = dx / radiusX;
    let ny = dy / radiusY;
    return nx * nx + ny * ny;
  }
  captureMockingbirdLoungeAbility() {
    let source = null;
    let bestScore = Infinity;
    let effectX = this.loungeX;
    let effectY = this.loungeY;
    for (let other of this.game.players) {
      if (other === null || other === this || other.health <= 0) { continue; }
      if (other.type === 'MOCKINGBIRD') { continue; }
      let score = this.mockingbirdLoungeContactScore(other.bodyCenterX(), other.bodyCenterY(), other.combatHalfWidth(), other.combatHalfHeight());
      if (score <= 1.0 && score < bestScore) {
        source = other;
        bestScore = score;
        effectX = other.bodyCenterX();
        effectY = other.bodyCenterY();
      }
    }
    if (source === null) {
      for (let chick of this.game.chickMinions) {
        if (chick === null || chick.life <= 0 || chick.owner === null || chick.owner === this || chick.owner.health <= 0 || chick.owner.type === 'MOCKINGBIRD') {
          continue;
        }
        let centerX = chick.x + chick.width * 0.5;
        let centerY = chick.y + chick.height * 0.5;
        let score = this.mockingbirdLoungeContactScore(centerX, centerY, chick.width * 0.5, chick.height * 0.5);
        if (score <= 1.0 && score < bestScore) {
          source = chick.owner;
          bestScore = score;
          effectX = centerX;
          effectY = centerY;
        }
      }
    }
    if (source === null) {
      for (let crow of this.game.crowMinions) {
        if (crow === null || crow.life <= 0 || crow.owner === null || crow.owner === this || crow.owner.health <= 0 || crow.owner.type === 'MOCKINGBIRD') {
          continue;
        }
        let halfSize = 22.0 * crow.drawScale();
        let score = this.mockingbirdLoungeContactScore(crow.x, crow.y, halfSize, halfSize);
        if (score <= 1.0 && score < bestScore) {
          source = crow.owner;
          bestScore = score;
          effectX = crow.x;
          effectY = crow.y;
        }
      }
    }
    if (source !== null) {
      this.completeMockingbirdLoungeCapture(source, effectX, effectY);
    }
  }
  completeMockingbirdLoungeCapture(source, effectX, effectY) {
    this.mockingbirdCapturedType = source.type;
    this.mockingbirdCopiedNeutralSource = null;
    this.mockingbirdUncaptureTimer = 0;
    this.resetMockingbirdNeutralReuseLocks();
    this.loungeDamageFlash = Math.max(this.loungeDamageFlash, 10);
    this.game.match.addToKillFeed(this.shortName() + " captured " + source.stats.name + "'s neutral!");
    for (let i = 0; i < this.scaledParticleCount(34); i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2;
      let speed = 1.8 + this.game.nextParticleRandom() * 5.6;
      let c = this.game.nextParticleRandom() < 0.5 ? source.stats.color : Color.web("#D7FFD9");
      this.game.particles.push(new Particle(effectX + Math.cos(angle) * (16.0 + this.game.nextParticleRandom() * 46.0), effectY + Math.sin(angle) * (10.0 + this.game.nextParticleRandom() * 26.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 1.8, c.deriveColor(0, 1, 1, 0.78)));
    }
  }
  clearMockingbirdCapturedAbility(fromLounge) {
    if (this.mockingbirdCapturedType === null && this.mockingbirdCopiedNeutralSource === null && !fromLounge) {
      return;
    }
    let clearedType = this.mockingbirdCapturedType;
    this.resetMockingbirdCopiedNeutralRuntime();
    this.mockingbirdCapturedType = null;
    this.mockingbirdCopiedNeutralSource = null;
    this.mockingbirdUncaptureTimer = 0;
    if (fromLounge) {
      this.loungeDamageFlash = Math.max(this.loungeDamageFlash, 14);
      this.game.match.addToKillFeed(this.shortName() + " let the mimic fade.");
      let base = clearedType === null ? Color.WHITE : feathers[clearedType];
      for (let i = 0; i < this.scaledParticleCount(26); i++) {
        let angle = this.game.nextParticleRandom() * Math.PI * 2;
        let speed = 1.0 + this.game.nextParticleRandom() * 4.8;
        this.game.particles.push(new Particle(this.loungeX + Math.cos(angle) * (18.0 + this.game.nextParticleRandom() * 36.0), this.loungeY + Math.sin(angle) * (12.0 + this.game.nextParticleRandom() * 24.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 1.2, base.deriveColor(0, 0.65, 1.15, 0.68)));
      }
    }
  }
  resetMockingbirdNeutralReuseLocks() {
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.raptorCryReuseTimer = 0;
    this.phoenixNeutralReuseTimer = 0;
    this.hummingNeedleReuseTimer = 0;
    this.turkeyGobbleReuseTimer = 0;
    this.roosterNeutralReuseTimer = 0;
    this.roadrunnerBeepReuseTimer = 0;
    this.penguinBellyReuseTimer = 0;
    this.shoebillStareReuseTimer = 0;
    this.razorbillStormReuseTimer = 0;
    this.vultureNeutralReuseTimer = 0;
    this.vultureCrowTicks = Bird.VULTURE_CROW_TICK_MAX;
    this.vultureCrowTickRechargeTimer = 0;
    this.carrionSwarmTimer = 0;
    this.crowSwarmCooldown = 0;
    this.leanCooldown = 0;
    this.opiumNeutralReuseTimer = 0;
    this.titmouseScoldReuseTimer = 0;
    this.pelicanNeutralReuseTimer = 0;
    this.ravenNeutralReuseTimer = 0;
    this.gooseHonkReuseTimer = 0;
    this.kiwiProbeReuseTimer = 0;
  }
  resetMockingbirdCopiedNeutralRuntime() {
    let source = this.mockingbirdCopiedNeutralSource !== null ? this.mockingbirdCopiedNeutralSource : this.mockingbirdCapturedType;
    if (source === null) {
      this.resetMockingbirdNeutralReuseLocks();
      return;
    }
    switch (source) {
      case 'PIGEON': {
        PigeonSpecials.reset(this);
        break;
      }
      case 'EAGLE': case 'FALCON': {
        RaptorSpecials.reset(this);
        break;
      }
      case 'PHOENIX': {
        PhoenixSpecials.reset(this);
        break;
      }
      case 'HUMMINGBIRD': {
        this.resetHummingbirdSpecialState(false);
        break;
      }
      case 'TURKEY': {
        this.resetTurkeySpecialState(false);
        break;
      }
      case 'ROADRUNNER': {
        {
          this.roadrunnerBeepCharging = false;
          this.roadrunnerBeepChargeFrames = 0;
          this.roadrunnerBeepBurstTimer = 0;
          Arrays.fill(this.roadrunnerBeepHit, false);
        }
        break;
      }
      case 'PENGUIN': {
        this.resetPenguinSpecialState(false);
        break;
      }
      case 'SHOEBILL': {
        this.resetShoebillSpecialState();
        break;
      }
      case 'RAZORBILL': {
        this.resetRazorbillSpecialState();
        break;
      }
      case 'GRINCHHAWK': {
        this.resetGrinchhawkSpecialState(false);
        break;
      }
      case 'VULTURE': {
        this.resetVultureSpecialState(false);
        break;
      }
      case 'OPIUMBIRD': case 'HEISENBIRD': {
        {
          this.leanTimer = 0;
          this.opiumNeutralFueled = false;
        }
        break;
      }
      case 'TITMOUSE': {
        this.resetTitmouseSpecialState(false);
        break;
      }
      case 'BAT': {
        this.batEchoTimer = 0;
        break;
      }
      case 'PELICAN': {
        this.resetPelicanSpecialState(false);
        break;
      }
      case 'RAVEN': {
        this.resetRavenSpecialState(false);
        break;
      }
      case 'GOOSE': {
        this.resetGooseSpecialState(false);
        break;
      }
      case 'KIWI': {
        KiwiSpecials.reset(this);
        break;
      }
      case 'PTERODACTYL': {
        PterodactylSpecials.reset(this, false);
        break;
      }
      case 'ROOSTER': case 'MOCKINGBIRD': {
        {}
        break;
      }
    }
    this.resetMockingbirdNeutralReuseLocks();
  }
  attackCrows(attackCenterX, attackCenterY, range, verticalRange, dmg, knockbackScale, profile) {
    let reach = range + 35 * this.sizeMultiplier;
    let verticalReach = verticalRange + 30 * this.sizeMultiplier;
    let kills = 0;
    for (let it = iter(this.game.crowMinions); it.hasNext(); ) {
      let crow = it.next();
      if (crow.owner === this) { continue; }
      let crowHalfSize = 18.0 * crow.drawScale();
      if (!this.overlapsAttackArea(crow.x, crow.y, crowHalfSize, crowHalfSize, attackCenterX, attackCenterY, reach, verticalReach)) {
        continue;
      }
      let damageTaken = Math.max(1, Math.trunc(dmg / 10));
      crow.life -= damageTaken;
      if (crow.life > 0) {
        let dx = crow.x - attackCenterX;
        let verticalScale = profile.verticalLaunchScaleFor(crow.y, attackCenterY);
        this.reactToCrowHit(crow, dx, crow.y, attackCenterY, damageTaken, knockbackScale, verticalScale);
        continue;
      }
      it.remove();
      kills++;
      let hitColor = crow.owner === null ? Color.rgb(60, 0, 0) : Color.rgb(30, 30, 40);
      for (let i = 0; i < 14; i++) {
        let angle = this.game.nextParticleRandom() * Math.PI * 2;
        let speed = 4 + this.game.nextParticleRandom() * 10;
        this.game.particles.push(new Particle(crow.x, crow.y, Math.cos(angle) * speed, Math.sin(angle) * speed - 3, hitColor));
      }
    }
    if (kills > 0) {
      let source = this.shortName();
      this.game.match.addToKillFeed(source + " swatted " + kills + " crow" + (kills > 1 ? "s" : "") + "!");
      if (!this.game.usesSmashCombatRules()) {
        this.game.scores[this.playerIndex] += kills * 2;
      }
    }
  }
  reactToCrowHit(crow, dx, targetCenterY, attackCenterY, damageTaken, knockbackScale, verticalScale) {
    if (crow === null || !crow.hasHeavyLifePool()) { return; }
    let direction = dx === 0 ? (this.facingRight ? 1.0 : -1.0) : Math.sign(dx);
    let knockback = (0.8 + damageTaken * 0.45) * Math.max(1.0, knockbackScale);
    let verticalKnockback = (0.8 + damageTaken * 0.25) * Math.max(0.65, 0.75 + knockbackScale * 0.25) * Math.max(0.45, Math.abs(verticalScale));
    let knockbackY = verticalScale < 0.0 && targetCenterY >= attackCenterY + 6.0 ? verticalKnockback : -verticalKnockback;
    crow.registerHit(direction * knockback, knockbackY);
    let spark = (() => { switch (crow.effectiveVariant()) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return Color.web("#FF8A80");
      }
      case CrowMinion.VARIANT_RAVEN: {
        return Color.web("#90CAF9");
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return Color.web("#CE93D8");
      }
      default: {
        return Color.web("#E0E0E0");
      }
    } })();
    let particleCount = 6 + damageTaken * 2;
    for (let i = 0; i < particleCount; i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2;
      let speed = 2.5 + this.game.nextParticleRandom() * 6.0;
      this.game.particles.push(new Particle(crow.x, crow.y, Math.cos(angle) * speed + direction * 0.8, Math.sin(angle) * speed - 1.8, spark.deriveColor(0, 1, 1, 0.82)));
    }
  }
  attackChicks(attackCenterX, attackCenterY, range, verticalRange, dmg, knockbackScale, profile) {
    let reach = range + 30 * this.sizeMultiplier;
    let verticalReach = verticalRange + 24 * this.sizeMultiplier;
    let kills = 0;
    for (let it = iter(this.game.chickMinions); it.hasNext(); ) {
      let chick = it.next();
      if (chick.owner === this) { continue; }
      let cx = chick.x + chick.width * 0.5;
      let cy = chick.y + chick.height * 0.5;
      if (!this.overlapsAttackArea(cx, cy, chick.width * 0.5, chick.height * 0.5, attackCenterX, attackCenterY, reach, verticalReach)) {
        continue;
      }
      let hitColor = chick.ultimate ? Color.GOLD : Color.web("#FFB74D");
      let damageTaken = Math.max(1, Math.trunc(dmg / 12));
      chick.life -= damageTaken;
      let particleCount = chick.life > 0 ? 8 + damageTaken * 2 : 14;
      for (let i = 0; i < particleCount; i++) {
        let angle = this.game.nextParticleRandom() * Math.PI * 2;
        let speed = chick.life > 0 ? 3 + this.game.nextParticleRandom() * 6 : 4 + this.game.nextParticleRandom() * 9;
        this.game.particles.push(new Particle(cx, cy, Math.cos(angle) * speed, Math.sin(angle) * speed - 3, hitColor));
      }
      let dx = cx - attackCenterX;
      let kbDir = dx === 0 ? (this.facingRight ? 1 : -1) : Math.sign(dx);
      chick.vx += kbDir * Math.max(4.0, dmg * 0.18) * Math.max(1.0, knockbackScale) * chick.knockbackTakenMultiplier;
      let verticalScale = profile.verticalLaunchScaleFor(cy, attackCenterY);
      let verticalKnockback = (3.5 + dmg * 0.08) * Math.max(0.75, Math.abs(verticalScale)) * Math.max(1.0, 0.75 + knockbackScale * 0.25) * chick.knockbackTakenMultiplier;
      if (verticalScale < 0.0 && cy >= attackCenterY + 6.0) {
        chick.vy = Math.max(chick.vy, verticalKnockback);
      } else {
        chick.vy = Math.min(chick.vy, -verticalKnockback);
      }
      chick.onGround = false;
      chick.jumpCooldown = Math.max(chick.jumpCooldown, 10);
      chick.attackCooldown = Math.max(chick.attackCooldown, 8);
      if (chick.life > 0) { continue; }
      if (this.game.rescueClassicRoosterChick(chick)) {
        continue;
      }
      it.remove();
      kills++;
    }
    if (kills > 0) {
      let source = this.shortName();
      this.game.match.addToKillFeed(source + " bopped " + kills + " chick" + (kills > 1 ? "s" : "") + "!");
      if (!this.game.usesSmashCombatRules()) {
        this.game.scores[this.playerIndex] += kills * 2;
      }
    }
  }
  attackMockingbirdShadows(attackCenterX, attackCenterY, range, verticalRange, dmg, knockbackScale, profile) {
    let reach = range + 34 * this.sizeMultiplier;
    let verticalReach = verticalRange + 28 * this.sizeMultiplier;
    let kills = 0;
    for (let it = iter(this.game.mockingbirdShadowMinions); it.hasNext(); ) {
      let shadow = it.next();
      if (shadow.owner === this) { continue; }
      if (shadow.owner !== null && !this.game.canDamage(this, shadow.owner)) { continue; }
      if (!this.overlapsAttackArea(shadow.bodyCenterX(), shadow.bodyCenterY(), shadow.combatHalfWidth(), shadow.combatHalfHeight(), attackCenterX, attackCenterY, reach, verticalReach)) {
        continue;
      }
      let dx = shadow.bodyCenterX() - attackCenterX;
      let kbDir = dx === 0.0 ? (this.facingRight ? 1.0 : -1.0) : Math.sign(dx);
      let verticalScale = profile.verticalLaunchScaleFor(shadow.bodyCenterY(), attackCenterY);
      let damageTaken = Math.max(2.0, dmg * 0.32);
      let knockbackX = kbDir * Math.max(5.5, dmg * 0.22) * Math.max(1.0, knockbackScale);
      let verticalKnockback = (4.2 + dmg * 0.1) * Math.max(0.75, Math.abs(verticalScale)) * Math.max(1.0, 0.75 + knockbackScale * 0.25);
      let knockbackY = verticalScale < 0.0 && shadow.bodyCenterY() >= attackCenterY + 6.0 ? verticalKnockback : -verticalKnockback;
      shadow.registerHit(damageTaken, knockbackX, knockbackY);
      let hitColor = shadow.health > 0.0 ? Color.web("#CE93D8") : Color.web("#EC407A");
      let particleCount = shadow.health > 0.0 ? 10 : 22;
      for (let i = 0; i < this.scaledParticleCount(particleCount); i++) {
        let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
        let speed = 3.0 + this.game.nextParticleRandom() * (shadow.health > 0.0 ? 6.0 : 11.0);
        this.game.particles.push(new Particle(shadow.bodyCenterX(), shadow.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed - 3.0, (this.game.nextParticleRandom() < 0.45 ? Color.BLACK : hitColor).deriveColor(0, 1, 1, 0.82)));
      }
      if (shadow.health > 0.0) { continue; }
      it.remove();
      kills++;
    }
    if (kills > 0) {
      this.game.match.addToKillFeed(this.shortName() + " shattered " + kills + " shadow" + (kills > 1 ? "s" : "") + "!");
      if (!this.game.usesSmashCombatRules()) {
        this.game.scores[this.playerIndex] += kills * 2;
      }
    }
  }
  attackLounge(baseDamage) {
    for (let target of this.game.players) {
      if (target === null || target.type !== 'MOCKINGBIRD' || !target.loungeActive || target.loungeHealth <= 0) { continue; }
      if (!this.canDamageTarget(target)) { continue; }
      let distToLounge = Math.hypot(target.loungeX - (this.x + 40), target.loungeY - (this.y + 40));
      if (distToLounge < 130) {
        let loungeDmg = Math.max(1, Math.trunc(Math.round(baseDamage * 2.0)));
        target.loungeHealth -= loungeDmg;
        target.loungeDamageFlash = 15;
        this.game.match.addToKillFeed(this.shortName() + " smashed the Lounge! -" + loungeDmg + " HP");
        let loungeHitParticles = this.scaledParticleCount(30);
        for (let i = 0; i < loungeHitParticles; i++) {
          let angle = this.game.nextParticleRandom() * Math.PI * 2;
          this.game.particles.push(new Particle(target.loungeX + Math.cos(angle) * 50, target.loungeY + Math.sin(angle) * 40, Math.cos(angle) * 10, Math.sin(angle) * 10 - 4, Color.LIME));
        }
        if (target.loungeHealth <= 0) {
          target.loungeActive = false;
          target.loungeHealth = 0;
          target.loungeMaxHealth = Bird.LOUNGE_MAX_HEALTH;
          target.loungeRoyal = false;
          this.game.match.addToKillFeed("THE LOUNGE HAS BEEN OBLITERATED!");
          this.game.shakeIntensity = 30;
          this.game.hitstopFrames = 18;
          let loungeBreakParticles = this.scaledParticleCount(120);
          for (let i = 0; i < loungeBreakParticles; i++) {
            let angle = i / loungeBreakParticles * Math.PI * 2;
            let speed = 8 + this.game.nextParticleRandom() * 14;
            this.game.particles.push(new Particle(target.loungeX, target.loungeY, Math.cos(angle) * speed, Math.sin(angle) * speed - 5, this.game.nextParticleRandom() < 0.5 ? Color.LIME : Color.GREENYELLOW));
          }
        }
        break;
      }
    }
  }
  explodeGrinchhawkPresent(present) {
    GrinchhawkSpecials.explodePresent(this, present);
  }
  handleRoadrunnerSandstorm() {
    RoadrunnerSpecials.handleSandstorm(this);
  }
  handleRoadrunnerPaintedRoads() {
    RoadrunnerSpecials.handlePaintedRoads(this);
  }
  specialRazorbillNeutral(ultimate) {
    RazorbillSpecials.neutral(this, ultimate);
  }
  specialGrinchhawkHeartSnatch(ultimate) {
    GrinchhawkSpecials.neutral(this, ultimate);
  }
  specialVultureCarrionCall(ultimate) {
    VultureSpecials.neutral(this, ultimate);
  }
  updateVultureCrowTicks(gameSpeed) {
    VultureSpecials.updateCrowTicks(this, gameSpeed);
  }
  ownedVultureCrowCount() {
    return VultureSpecials.ownedCrowCount(this);
  }
  steerOwnedCrowsAroundVulture() {
    VultureSpecials.steerOwnedCrowsAroundVulture(this);
  }
  ownedRoosterChickCount() {
    return RoosterSpecials.ownedCount(this);
  }
  ensureRoosterStartingChicks() {
    RoosterSpecials.ensureStartingChicks(this);
  }
  specialOpiumNeutral(ultimate) {
    OpiumSpecials.neutral(this, ultimate);
  }
  specialHeisenNeutral(ultimate) {
    OpiumSpecials.heisenNeutral(this, ultimate);
  }
  specialTitmouseScoldChorus(ultimate) {
    TitmouseSpecials.neutral(this, ultimate);
  }
  startPelicanMaelstromGullet() {
    let cargo = this.pelicanEffectiveCargo();
    this.resetPelicanSpecialState(true);
    let centerX = this.bodyCenterX();
    let surfaceY = this.pelicanMaelstromSurfaceY(centerX);
    this.pelicanMaelstromTimer = Bird.PELICAN_MAELSTROM_FRAMES;
    this.pelicanMaelstromPulseCooldown = 0;
    this.pelicanMaelstromFinalResolved = false;
    this.pelicanMaelstromCargoSpent = clamp(cargo, 0, Bird.PELICAN_CARGO_MAX);
    this.pelicanMaelstromX = centerX;
    this.pelicanMaelstromY = surfaceY - 46.0 * this.sizeMultiplier;
    this.pelicanMaelstromGeyserFxTimer = 0;
    Arrays.fill(this.pelicanMaelstromFinalHit, false);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 30));
    this.canDoubleJump = true;
    this.vx *= this.isOnGround() ? 0.28 : 0.44;
    this.vy = Math.min(this.vy, -7.2 - this.pelicanMaelstromCargoSpent * 0.9);
    this.emitPelicanMaelstromBurst(centerX, this.pelicanMaelstromY - 16.0 * this.sizeMultiplier, 78 + this.pelicanMaelstromCargoSpent * 22, Color.web("#80DEEA"));
    this.game.match.addToKillFeed(this.shortName() + " opened the Maelstrom Gullet!");
  }
  specialPelicanPouchSnare(ultimate) {
    let empowered = this.pelicanEmpowered(ultimate);
    this.pelicanNeutralTimer = empowered ? Bird.PELICAN_NEUTRAL_FRAMES + 5 : Bird.PELICAN_NEUTRAL_FRAMES;
    this.pelicanNeutralReuseTimer = empowered ? 16 : Bird.PELICAN_NEUTRAL_REUSE_FRAMES;
    this.pelicanNeutralUltimate = empowered;
    Arrays.fill(this.pelicanNeutralHit, false);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, this.pelicanNeutralTimer + 2));
    this.vx *= this.isOnGround() ? 0.52 : 0.72;
    this.emitPelicanCargoBurst(this.bodyCenterX() + this.facingDirection() * 34.0 * this.sizeMultiplier, this.bodyCenterY() + 2.0 * this.sizeMultiplier, empowered ? 20 : 14, empowered ? Color.GOLD : Color.web("#FFCC80"));
  }
  specialPelicanBreakwaterRun(ultimate) {
    let empowered = this.pelicanEmpowered(ultimate);
    let dir = this.horizontalInputDirection();
    if (dir === 0) {
      dir = this.facingDirection();
    }
    this.facingRight = dir > 0;
    let effectiveCargo = this.pelicanEffectiveCargo();
    this.pelicanSideTimer = empowered ? Bird.PELICAN_SIDE_FRAMES + 5 : Bird.PELICAN_SIDE_FRAMES;
    this.pelicanSideReuseTimer = empowered ? 22 : Bird.PELICAN_SIDE_REUSE_FRAMES;
    this.pelicanSideDirection = dir;
    this.pelicanSideCargoSpent = Math.min(effectiveCargo, Bird.PELICAN_CARGO_MAX);
    this.pelicanSideUltimate = empowered;
    Arrays.fill(this.pelicanSideHit, false);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, this.pelicanSideTimer));
    let cargoBoost = this.pelicanSideCargoSpent;
    let speed = 12.4 + cargoBoost * 2.6 + (empowered ? 2.8 : 0.0);
    this.vx = dir * speed;
    this.vy = Math.min(this.vy, this.isOnGround() ? -0.8 : 1.2);
    if (!this.pelicanFullHoldActive()) {
      this.pelicanCargoCount = Math.max(0, this.pelicanCargoCount - this.pelicanSideCargoSpent);
    }
    this.emitPelicanCargoBurst(this.bodyCenterX() - dir * 22.0 * this.sizeMultiplier, this.bodyCenterY(), 16 + this.pelicanSideCargoSpent * 8 + (empowered ? 10 : 0), empowered ? Color.GOLD : Color.web("#B0BEC5"));
  }
  specialPelicanThermalSail(ultimate) {
    if (this.pelicanUpSpecialUsed) {
      return;
    }
    let empowered = this.pelicanEmpowered(ultimate);
    let dir = this.horizontalInputDirection();
    if (dir !== 0) {
      this.facingRight = dir > 0;
    }
    this.pelicanUpSpecialUsed = true;
    this.pelicanUpTimer = empowered ? Bird.PELICAN_UP_FRAMES + 10 : Bird.PELICAN_UP_FRAMES;
    this.pelicanUpUltimate = empowered;
    this.pelicanKeelDiveActive = false;
    Arrays.fill(this.pelicanUpHit, false);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, this.pelicanUpTimer));
    this.canDoubleJump = true;
    this.vx = this.vx * 0.42 + dir * (empowered ? 5.0 : 3.8);
    this.vy = -(empowered ? 18.8 : 16.6);
    this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyBottomY() - 8.0 * this.sizeMultiplier, empowered ? 28 : 20, empowered ? Color.GOLD : Color.web("#B3E5FC"));
  }
  specialPelicanBilgeCommand(ultimate) {
    let empowered = this.pelicanEmpowered(ultimate);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 8));
    if (this.pelicanCargoCount <= 0 && !this.pelicanFullHoldActive()) {
      this.pelicanDownCharging = true;
      this.pelicanDownHoldFrames = 0;
      this.pelicanDownUltimate = empowered;
      this.pelicanDownReuseTimer = empowered ? 14 : Bird.PELICAN_DOWN_REUSE_FRAMES;
      this.vx *= this.isOnGround() ? 0.54 : 0.78;
      return;
    }
    this.releasePelicanBilgeDump(empowered);
  }
  releasePelicanBilgeDump(empowered) {
    let cargoSpent = this.pelicanFullHoldActive() ? Bird.PELICAN_CARGO_MAX : clamp(this.pelicanCargoCount, 1, Bird.PELICAN_CARGO_MAX);
    this.pelicanBilgeFxTimer = empowered ? Bird.PELICAN_BILGE_FX_FRAMES + 6 : Bird.PELICAN_BILGE_FX_FRAMES;
    this.pelicanBilgeCargoSpent = cargoSpent;
    this.pelicanBilgeUltimate = empowered;
    this.pelicanDownReuseTimer = empowered ? 16 : Bird.PELICAN_DOWN_REUSE_FRAMES;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, this.pelicanBilgeFxTimer + 2));
    if (!this.pelicanFullHoldActive()) {
      this.pelicanCargoCount = 0;
    }
    if (this.isOnGround()) {
      this.resolvePelicanGroundBilgeDump(cargoSpent, empowered);
    } else {
      this.resolvePelicanAirBilgeDump(cargoSpent, empowered);
    }
  }
  resolvePelicanGroundBilgeDump(cargoSpent, empowered) {
    let dir = this.facingDirection();
    let centerX = this.bodyCenterX() + dir * (54.0 + cargoSpent * 16.0) * this.sizeMultiplier;
    let centerY = this.bodyCenterY() + 14.0 * this.sizeMultiplier;
    let reach = (118.0 + cargoSpent * 34.0 + (empowered ? 28.0 : 0.0)) * this.sizeMultiplier;
    let verticalReach = (70.0 + cargoSpent * 12.0) * this.sizeMultiplier;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let forward = dx * dir;
      if (forward < -other.combatHalfWidth() || forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > verticalReach + other.combatHalfHeight()) { continue; }
      let dealt = this.applyTrackedSpecialDamage(other, 7 + cargoSpent * 4 + (empowered ? 4 : 0));
      if (dealt <= 0) { continue; }
      other.vx += dir * (8.0 + cargoSpent * 4.4 + (empowered ? 3.8 : 0.0));
      other.vy -= 4.2 + cargoSpent * 1.6 + (empowered ? 1.8 : 0.0);
    }
    this.emitPelicanCargoBurst(centerX, centerY, 22 + cargoSpent * 12 + (empowered ? 18 : 0), empowered ? Color.GOLD : Color.web("#90CAF9"));
  }
  resolvePelicanAirBilgeDump(cargoSpent, empowered) {
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY() + (64.0 + cargoSpent * 10.0) * this.sizeMultiplier;
    let reach = (74.0 + cargoSpent * 18.0) * this.sizeMultiplier;
    let depth = (122.0 + cargoSpent * 26.0) * this.sizeMultiplier;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      let dx = Math.abs(other.bodyCenterX() - centerX);
      let dy = other.bodyCenterY() - centerY;
      if (dx > reach + other.combatHalfWidth()) { continue; }
      if (dy < -other.combatHalfHeight() || dy > depth + other.combatHalfHeight()) { continue; }
      let dealt = this.applyTrackedSpecialDamage(other, 8 + cargoSpent * 4 + (empowered ? 4 : 0));
      if (dealt <= 0) { continue; }
      other.vx += Math.sign(other.bodyCenterX() - centerX) * (4.0 + cargoSpent * 1.4);
      other.vy += 11.0 + cargoSpent * 3.0 + (empowered ? 2.0 : 0.0);
    }
    this.vy = Math.min(this.vy, -(4.8 + cargoSpent * 1.6 + (empowered ? 1.2 : 0.0)));
    this.emitPelicanCargoBurst(centerX, centerY, 20 + cargoSpent * 12 + (empowered ? 18 : 0), empowered ? Color.GOLD : Color.web("#81D4FA"));
  }
  loadPelicanCargo(cargo, empowered) {
    this.pelicanCargoCount = Math.max(this.pelicanCargoCount, clamp(cargo, 0, Bird.PELICAN_CARGO_MAX));
    this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyCenterY() + 12.0 * this.sizeMultiplier, cargo >= Bird.PELICAN_CARGO_MAX ? 24 : 16, empowered ? Color.GOLD : Color.web("#FFCC80"));
  }
  emitPelicanCargoBurst(originX, originY, count, color) {
    for (let i = 0; i < this.scaledParticleCount(count); i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.8 + this.game.nextParticleRandom() * 4.8;
      this.game.particles.push(new Particle(originX, originY, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.5, color.deriveColor(0, 1, 1, 0.78)));
    }
  }
  emitPelicanMaelstromBurst(originX, originY, count, color) {
    for (let i = 0; i < this.scaledParticleCount(count); i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.4 + this.game.nextParticleRandom() * 8.4;
      let swirl = i % 2 === 0 ? 1.0 : -1.0;
      this.game.particles.push(new Particle(originX + (this.game.nextParticleRandom() - 0.5) * 70.0 * this.sizeMultiplier, originY + (this.game.nextParticleRandom() - 0.5) * 32.0 * this.sizeMultiplier, Math.cos(angle) * speed + Math.sin(angle) * swirl * 2.2, Math.sin(angle) * speed - 2.4, color.deriveColor(0, 1, 1, 0.68 + this.game.nextParticleRandom() * 0.22)));
    }
  }
  isRaptor() {
    return this.type === 'EAGLE' || this.type === 'FALCON';
  }
  isOpiumEchoPair() {
    return this.type === 'OPIUMBIRD' || this.type === 'HEISENBIRD';
  }
  pelicanFullHoldActive() {
    return this.type === 'PELICAN' && this.pelicanFullHoldTimer > 0;
  }
  pelicanEffectiveCargo() {
    if (this.type !== 'PELICAN') {
      return 0;
    }
    return this.pelicanFullHoldActive() ? Bird.PELICAN_CARGO_MAX : clamp(this.pelicanCargoCount, 0, Bird.PELICAN_CARGO_MAX);
  }
  pelicanEmpowered(ultimate) {
    return ultimate || this.pelicanFullHoldActive();
  }
  hasOpiumResource() {
    return this.opiumResourceMeter > 0.5;
  }
  spendOpiumResource(amount) {
    if (amount <= 0.0) {
      return true;
    }
    if (!this.hasOpiumResource()) {
      this.opiumResourceMeter = 0.0;
      return false;
    }
    this.opiumResourceMeter = Math.max(0.0, this.opiumResourceMeter - amount);
    return true;
  }
  refillOpiumResource(amount) {
    if (amount <= 0.0) {
      return;
    }
    this.opiumResourceMeter = clamp(this.opiumResourceMeter + amount, 0.0, Bird.OPIUM_RESOURCE_MAX);
  }
  mockingbirdCopiedNeutralFrom(source) {
    return this.type === 'MOCKINGBIRD' && this.mockingbirdCopiedNeutralSource === source;
  }
  mockingbirdCopiedRaptorNeutral() {
    return this.type === 'MOCKINGBIRD' && (this.mockingbirdCopiedNeutralSource === 'EAGLE' || this.mockingbirdCopiedNeutralSource === 'FALCON');
  }
  shoebillSpecialActive() {
    return ShoebillSpecials.active(this);
  }
  canConvertShieldIntoPigeonDownSpecial(variant) {
    return variant === 'DOWN' && this.isBlocking && this.shieldStunFrames <= 0;
  }
  canConvertShieldIntoRaptorDownSpecial(variant) {
    return variant === 'DOWN' && this.isBlocking && this.shieldStunFrames <= 0;
  }
  canConvertShieldIntoPenguinDownSpecial() {
    return PenguinSpecials.canConvertShieldIntoDown(this);
  }
  canConvertShieldIntoShoebillDownSpecial() {
    return ShoebillSpecials.canConvertShieldIntoDown(this);
  }
  canStartPigeonSpecial() {
    let variant = this.selectPigeonSpecialVariant();
    let neutralReady = variant !== 'NEUTRAL' || this.specialCooldown <= 0;
    let shieldConversion = this.canConvertShieldIntoPigeonDownSpecial(variant);
    return this.type === 'PIGEON' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !PigeonSpecials.active(this) && (variant !== 'UP' || !this.pigeonUpSpecialUsed) && neutralReady;
  }
  canStartPigeonUltimate() {
    return this.type === 'PIGEON' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && !this.isBlocking && !this.isDodging() && !PigeonSpecials.active(this) && !this.pigeonCoronationActive;
  }
  canStartRaptorSpecial() {
    return this.canStartRaptorSpecialVariant(this.selectRaptorSpecialVariant());
  }
  canStartEagleUltimate() {
    return this.type === 'EAGLE' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && !this.isBlocking && !this.isDodging() && !RaptorSpecials.active(this);
  }
  canStartFalconUltimate() {
    return this.type === 'FALCON' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && !this.isBlocking && !this.isDodging() && !RaptorSpecials.active(this);
  }
  canStartRaptorSpecialVariant(variant) {
    let shieldConversion = this.canConvertShieldIntoRaptorDownSpecial(variant);
    return this.isRaptor() && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !RaptorSpecials.active(this) && RaptorSpecials.ready(this, variant);
  }
  canStartPhoenixSpecial() {
    let variant = this.selectPhoenixSpecialVariant();
    let shieldConversion = variant === 'DOWN' && this.isBlocking && this.shieldStunFrames <= 0;
    return this.type === 'PHOENIX' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !PhoenixSpecials.active(this) && (variant !== 'UP' || !this.phoenixSpiralUsed) && PhoenixSpecials.ready(this, variant);
  }
  hummingbirdSpecialActive() {
    return HummingbirdSpecials.active(this);
  }
  hummingbirdSpecialReady(variant) {
    return HummingbirdSpecials.ready(this, variant);
  }
  canStartHummingbirdSpecial() {
    let variant = this.selectHummingbirdSpecialVariant();
    let shieldConversion = HummingbirdSpecials.canConvertShieldIntoDown(this);
    return this.type === 'HUMMINGBIRD' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !this.hummingbirdSpecialActive() && this.hummingbirdSpecialReady(variant);
  }
  turkeySpecialActive() {
    return TurkeySpecials.active(this);
  }
  turkeySpecialReady(variant) {
    return TurkeySpecials.ready(this, variant);
  }
  canStartTurkeySpecial() {
    let variant = this.selectTurkeySpecialVariant();
    let shieldConversion = TurkeySpecials.canConvertShieldIntoDown(this);
    return this.type === 'TURKEY' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !this.turkeySpecialActive() && this.turkeySpecialReady(variant);
  }
  canStartRoosterSpecial() {
    return RoosterSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartRoadrunnerSpecial() {
    return RoadrunnerSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartTitmouseSpecial() {
    return TitmouseSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartBatSpecial() {
    return BatSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartPelicanSpecial() {
    return PelicanSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartRavenSpecial() {
    return RavenSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartGooseSpecial() {
    return GooseSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  penguinSpecialActive() {
    return PenguinSpecials.active(this);
  }
  penguinSpecialReady(variant) {
    return PenguinSpecials.ready(this, variant);
  }
  canStartPenguinSpecial() {
    let variant = this.selectPenguinSpecialVariant();
    let shieldConversion = this.canConvertShieldIntoPenguinDownSpecial();
    return this.type === 'PENGUIN' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !this.penguinSpecialActive() && this.penguinSpecialReady(variant);
  }
  shoebillSpecialReady(variant) {
    return ShoebillSpecials.ready(this, variant);
  }
  canStartShoebillSpecial() {
    let variant = this.selectShoebillSpecialVariant();
    let shieldConversion = this.canConvertShieldIntoShoebillDownSpecial();
    return this.type === 'SHOEBILL' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && !this.shoebillSpecialActive() && this.shoebillSpecialReady(variant);
  }
  canConvertShieldIntoMockingbirdDownSpecial() {
    return this.selectMockingbirdSpecialVariant() === 'DOWN' && this.isBlocking && this.shieldStunFrames <= 0;
  }
  canStartMockingbirdSpecial() {
    let variant = this.selectMockingbirdSpecialVariant();
    let shieldConversion = this.canConvertShieldIntoMockingbirdDownSpecial();
    return this.type === 'MOCKINGBIRD' && this.health > 0 && this.stunTime <= 0.0 && this.grabbedBy === null && this.grabbedTarget === null && (!this.isBlocking || shieldConversion) && !this.isDodging() && this.mockingbirdSpecialReady(variant);
  }
  canStartRazorbillSpecial() {
    return RazorbillSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartGrinchhawkSpecial() {
    return GrinchhawkSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartVultureSpecial() {
    return VultureSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartKiwiSpecial() {
    return KiwiSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  canStartOpiumSpecial() {
    return OpiumSpecials.canStart(this, this.grabbedBy !== null || this.grabbedTarget !== null, this.isDodging());
  }
  mockingbirdSpecialReady(variant) {
    let ultimateReady = variant === 'NEUTRAL' && this.isUltimateReady();
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return ultimateReady || (this.mockingbirdCapturedType === null ? this.mockingbirdBlowbackTimer <= 0 : this.mockingbirdCopiedNeutralActive() && this.mockingbirdCopiedNeutralReady(this.mockingbirdCapturedType));
      }
      case 'SIDE': {
        return this.mockingbirdSideReuseTimer <= 0 && this.mockingbirdSideFxTimer <= 0 && !this.mockingbirdMicCharging && this.mockingbirdMicSwingTimer <= 0;
      }
      case 'UP': {
        return !this.mockingbirdUpSpecialUsed && this.mockingbirdUpReuseTimer <= 0 && this.mockingbirdUpFxTimer <= 0;
      }
      case 'DOWN': {
        return this.mockingbirdLoungeReuseTimer <= 0;
      }
    } })();
  }
  mockingbirdCopiedNeutralReady(source) {
    if (source === null || source === 'MOCKINGBIRD') {
      return false;
    }
    let ultimateReady = this.isUltimateReady();
    return (() => { switch (source) {
      case 'PIGEON': {
        return this.specialCooldown <= 0;
      }
      case 'EAGLE': case 'FALCON': {
        return this.raptorCryReuseTimer <= 0;
      }
      case 'PHOENIX': {
        return this.specialCooldown <= 0 && this.phoenixNeutralReuseTimer <= 0 && !this.phoenixCharging;
      }
      case 'HUMMINGBIRD': {
        return ultimateReady || this.hummingNeedleReuseTimer <= 0;
      }
      case 'TURKEY': {
        return ultimateReady || this.turkeyGobbleReuseTimer <= 0;
      }
      case 'ROOSTER': {
        return ultimateReady || (this.roosterNeutralReuseTimer <= 0 && this.ownedRoosterChickCount() < Bird.ROOSTER_MAX_CHICKS);
      }
      case 'ROADRUNNER': {
        return ultimateReady || this.roadrunnerBeepReuseTimer <= 0;
      }
      case 'PENGUIN': {
        return ultimateReady || this.penguinBellyReuseTimer <= 0;
      }
      case 'SHOEBILL': {
        return true;
      }
      case 'RAZORBILL': {
        return ultimateReady || this.razorbillStormReuseTimer <= 0;
      }
      case 'GRINCHHAWK': {
        return true;
      }
      case 'VULTURE': {
        return ultimateReady || (this.vultureNeutralReuseTimer <= 0 && this.vultureCrowTicks > 0 && this.ownedVultureCrowCount() < 7);
      }
      case 'OPIUMBIRD': case 'HEISENBIRD': {
        return ultimateReady || this.opiumNeutralReuseTimer <= 0;
      }
      case 'TITMOUSE': {
        return ultimateReady || this.titmouseScoldReuseTimer <= 0;
      }
      case 'BAT': {
        return ultimateReady || this.batNeutralReuseTimer <= 0;
      }
      case 'PELICAN': {
        return ultimateReady || this.pelicanNeutralReuseTimer <= 0;
      }
      case 'RAVEN': {
        return ultimateReady || this.ravenNeutralReuseTimer <= 0;
      }
      case 'GOOSE': {
        return ultimateReady || this.gooseHonkReuseTimer <= 0;
      }
      case 'KIWI': {
        return ultimateReady || this.kiwiProbeReuseTimer <= 0;
      }
      case 'PTERODACTYL': {
        return this.specialCooldown <= 0;
      }
      default: {
        throw new Error('Invalid action');
      }
    } })();
  }
  mockingbirdCopiedNeutralActive() {
    if (this.mockingbirdCopiedNeutralSource === null) {
      return true;
    }
    return !(() => { switch (this.mockingbirdCopiedNeutralSource) {
      case 'PIGEON': {
        return this.pigeonFeatherCharging || this.pigeonFeatherBurstTimer > 0 || this.pigeonRushTimer > 0 || this.pigeonFlutterTimer > 0 || this.pigeonScavengeTimer > 0;
      }
      case 'EAGLE': case 'FALCON': {
        return this.raptorEggCharging || this.raptorEggVolleyActive() || this.raptorCryTimer > 0 || this.raptorRushCharging || this.raptorRushTimer > 0 || this.raptorClimbTimer > 0;
      }
      case 'PHOENIX': {
        return this.phoenixCharging || this.phoenixBurstFxTimer > 0 || this.phoenixFireballTimer > 0 || this.phoenixSpiralTimer > 0 || this.phoenixLavaTimer > 0;
      }
      case 'HUMMINGBIRD': {
        return this.hummingNeedleHitTimer > 0 || this.hummingFlashSipTimer > 0 || this.hummingHoverBurstTimer > 0;
      }
      case 'TURKEY': {
        return this.turkeyGobbleCharging || this.turkeyGobbleTimer > 0 || this.turkeyStampedeTimer > 0 || this.turkeyPanicFlapTimer > 0;
      }
      case 'ROOSTER': {
        return false;
      }
      case 'ROADRUNNER': {
        return this.roadrunnerBeepCharging || this.roadrunnerBeepBurstTimer > 0 || this.roadrunnerRicochetTimer > 0 || this.roadrunnerDustDevilTimer > 0;
      }
      case 'PENGUIN': {
        return this.penguinBellyCharging || this.penguinBellySlideTimer > 0 || this.penguinRocketTimer > 0 || this.penguinFlopTimer > 0;
      }
      case 'SHOEBILL': {
        return this.shoebillStareFxTimer > 0 || this.shoebillThrustTimer > 0 || this.shoebillMarshLiftTimer > 0 || this.shoebillStatueTimer > 0 || this.shoebillCounterBurstTimer > 0 || this.shoebillFinalStillnessTimer > 0;
      }
      case 'RAZORBILL': {
        return this.razorbillStormTimer > 0 || this.bladeStormFrames > 0 || this.razorbillShearTimer > 0 || this.razorbillCounterTimer > 0 || this.razorbillCounterBurstTimer > 0 || this.razorbillGuillotineTimer > 0;
      }
      case 'OPIUMBIRD': case 'HEISENBIRD': {
        return this.leanTimer > 0;
      }
      case 'TITMOUSE': {
        return this.titmouseScoldTimer > 0;
      }
      case 'BAT': {
        return this.batEchoTimer > 0;
      }
      case 'PELICAN': {
        return this.pelicanNeutralTimer > 0;
      }
      case 'GRINCHHAWK': {
        return this.grinchHeartSnatchTimer > 0;
      }
      case 'VULTURE': {
        return this.vultureCallTimer > 0;
      }
      case 'RAVEN': {
        return this.ravenQuillCharging;
      }
      case 'GOOSE': {
        return this.gooseHonkTimer > 0;
      }
      case 'KIWI': {
        return this.kiwiProbeTimer > 0;
      }
      case 'PTERODACTYL': {
        return PterodactylSpecials.active(this);
      }
      case 'MOCKINGBIRD': {
        return false;
      }
    } })();
  }
  refreshMockingbirdCopiedNeutralSource() {
    if (this.type === 'MOCKINGBIRD' && this.mockingbirdCopiedNeutralSource !== null && this.mockingbirdCopiedNeutralActive()) {
      this.mockingbirdCopiedNeutralSource = null;
    }
  }
  hasMockingbirdCapturedType() {
    return this.mockingbirdCapturedType !== null;
  }
  resetRazorbillSpecialState() {
    RazorbillSpecials.reset(this);
  }
  resetGrinchhawkSpecialState(clearObjects) {
    GrinchhawkSpecials.reset(this, clearObjects);
  }
  resetVultureSpecialState(clearObjects) {
    VultureSpecials.reset(this, clearObjects);
  }
  resetTitmouseSpecialState(clearObjects) {
    TitmouseSpecials.reset(this, clearObjects);
  }
  resetPelicanSpecialState(clearCargo) {
    PelicanSpecials.reset(this, clearCargo);
  }
  resetRavenSpecialState(clearObjects) {
    RavenSpecials.reset(this, clearObjects);
  }
  resetGooseSpecialState(clearObjects) {
    GooseSpecials.reset(this, clearObjects);
  }
  resetHummingbirdSpecialState(clearTraps) {
    HummingbirdSpecials.reset(this, clearTraps);
  }
  resetTurkeySpecialState(clearTraps) {
    TurkeySpecials.reset(this, clearTraps);
  }
  resetPenguinSpecialState(clearObjects) {
    PenguinSpecials.reset(this, clearObjects);
  }
  resetShoebillSpecialState() {
    ShoebillSpecials.reset(this);
  }
  interruptPigeonSpecialStateOnHit() {
    if (this.type !== 'PIGEON') {
      return;
    }
    if (this.pigeonFeatherCharging || this.pigeonFeatherBurstTimer > 0 || this.pigeonRushTimer > 0 || this.pigeonFlutterTimer > 0 || this.pigeonScavengeTimer > 0) {
      this.attackAnimationTimer = poseFrames(this, 0, 'set');
    }
    PigeonSpecials.reset(this);
  }
  interruptRaptorSpecialStateOnHit() {
    if (!this.isRaptor()) {
      return;
    }
    if (RaptorSpecials.active(this)) {
      this.attackAnimationTimer = poseFrames(this, 0, 'set');
    }
    RaptorSpecials.reset(this);
  }
  interruptHummingbirdSpecialStateOnHit() {
    HummingbirdSpecials.interruptOnHit(this);
  }
  interruptTurkeySpecialStateOnHit() {
    TurkeySpecials.interruptOnHit(this);
  }
  interruptRoadrunnerSpecialStateOnHit() {
    RoadrunnerSpecials.interruptOnHit(this);
  }
  interruptPenguinSpecialStateOnHit() {
    PenguinSpecials.interruptOnHit(this);
  }
  interruptShoebillSpecialStateOnHit() {
    ShoebillSpecials.interruptOnHit(this);
  }
  interruptVultureSpecialStateOnHit() {
    VultureSpecials.interruptOnHit(this);
  }
  interruptTitmouseSpecialStateOnHit() {
    TitmouseSpecials.interruptOnHit(this);
  }
  interruptBatSpecialStateOnHit() {
    BatSpecials.interruptOnHit(this);
  }
  interruptRavenSpecialStateOnHit() {
    RavenSpecials.interruptOnHit(this);
  }
  interruptOpiumSpecialStateOnHit() {
    OpiumSpecials.interruptOnHit(this);
  }
  specialBatNeutral(ultimate) {
    let boosted = this.consumeBatAmbushSpecialBonus();
    this.batNeutralReuseTimer = ultimate ? Bird.BAT_NEUTRAL_REUSE_FRAMES + 8 : Bird.BAT_NEUTRAL_REUSE_FRAMES;
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    let angle = 0;
    if (this.batHanging) {
      angle = this.facingRight ? (64.0 * Math.PI / 180) : (116.0 * Math.PI / 180);
    } else { if (!this.isOnGround()) {
      angle = this.facingRight ? (12.0 * Math.PI / 180) : (168.0 * Math.PI / 180);
    } else {
      angle = this.facingRight ? 0.0 : Math.PI;
    } }
    this.emitBatEchoLance(angle, ultimate ? 11 : 8, ultimate ? 17 : 13, ultimate ? 12 : 8, ultimate ? 28 : 18, ultimate, boosted, true);
    this.game.match.addToKillFeed(this.shortName() + (ultimate ? " FIRED ULT ECHO LANCE!" : " FIRED ECHO LANCE!"));
  }
  specialBatWingcut(ultimate) {
    let fromHang = this.batHanging;
    if (fromHang) {
      this.releaseBatHang();
    }
    this.batWingcutTimer = ultimate ? Bird.BAT_WINGCUT_FRAMES + 4 : Bird.BAT_WINGCUT_FRAMES;
    this.batWingcutReuseTimer = ultimate ? Bird.BAT_WINGCUT_REUSE_FRAMES - 6 : Bird.BAT_WINGCUT_REUSE_FRAMES;
    this.batWingcutDirection = this.leftPressed() !== this.rightPressed() ? (this.rightPressed() ? 1 : -1) : this.facingDirection();
    this.batWingcutUltimate = ultimate;
    this.batWingcutAmbush = this.consumeBatAmbushSpecialBonus();
    this.batWingcutFromHang = fromHang;
    Arrays.fill(this.batWingcutHit, false);
    this.facingRight = this.batWingcutDirection > 0;
    this.vx = this.batWingcutDirection * (fromHang ? (ultimate ? 20.0 : 17.0) : (ultimate ? 22.0 : 19.0));
    this.vy = fromHang ? 0.0 : (this.isOnGround() ? -8.0 : -6.0);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.game.match.addToKillFeed(this.shortName() + (ultimate ? " CARVED AN ULT WINGCUT!" : " CARVED A WINGCUT!"));
  }
  specialBatMoonrise(ultimate) {
    if (this.batHanging) {
      this.releaseBatHang();
    }
    this.batMoonriseTimer = ultimate ? Bird.BAT_MOONRISE_FRAMES + 4 : Bird.BAT_MOONRISE_FRAMES;
    this.batMoonriseUsed = true;
    this.batMoonriseUltimate = ultimate;
    this.batMoonriseBurstResolved = false;
    this.batMoonriseAmbush = this.consumeBatAmbushSpecialBonus();
    Arrays.fill(this.batMoonriseHit, false);
    this.vx *= 0.38;
    this.vy = ultimate ? -24.0 : -21.0;
    this.canDoubleJump = false;
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.game.match.addToKillFeed(this.shortName() + (ultimate ? " ROSE IN ULT MOONRISE!" : " ROSE IN MOONRISE!"));
  }
  specialBatSilentDescent(ultimate) {
    let fromHang = this.batHanging;
    let fromGround = this.isOnGround();
    if (fromHang) {
      this.releaseBatHang();
    }
    this.batSilentStallTimer = fromHang ? 4 : Bird.BAT_SILENT_STALL_FRAMES + (fromGround ? Bird.BAT_SILENT_GROUND_RISE_FRAMES : 0);
    this.batSilentDiveTimer = 0;
    this.batSilentReuseTimer = ultimate ? Bird.BAT_SILENT_REUSE_FRAMES - 8 : Bird.BAT_SILENT_REUSE_FRAMES;
    this.batSilentFromHang = fromHang;
    this.batSilentUltimate = ultimate;
    this.batSilentAmbush = this.consumeBatAmbushSpecialBonus();
    Arrays.fill(this.batSilentHit, false);
    this.vx *= 0.24;
    this.vy = fromGround ? (ultimate ? -15.0 : -13.0) : Math.min(this.vy, 0.0);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.game.match.addToKillFeed(this.shortName() + (ultimate ? " VANISHED INTO ULT SILENT DESCENT!" : " VANISHED INTO SILENT DESCENT!"));
  }
  specialBatCathedralEcho() {
    if (this.batHanging) {
      this.releaseBatHang();
      this.vy = Math.min(this.vy, -12.0);
    }
    let boosted = this.consumeBatAmbushSpecialBonus();
    this.batCathedralTimer = Bird.BAT_CATHEDRAL_FRAMES;
    this.batCathedralPulseCooldown = 0;
    this.batCathedralWaveIndex = 0;
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, 24);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, 12);
    this.applyBatCathedralInitialBurst(boosted);
    this.fireBatCathedralPulse();
    this.game.match.addToKillFeed(this.shortName() + " OPENED CATHEDRAL ECHO!");
  }
  consumeBatAmbushSpecialBonus() {
    if (this.type !== 'BAT' || this.batAmbushWindowTimer <= 0) {
      return false;
    }
    this.batAmbushWindowTimer = 0;
    return true;
  }
  batSpecialDamageScale(boosted) {
    return boosted ? 1.22 : 1.0;
  }
  handleBatSpecialState() {
    if (this.type !== 'BAT') {
      return;
    }
    if (this.batWingcutTimer > 0) {
      this.vx = this.batWingcutDirection * (this.batWingcutFromHang ? (this.batWingcutUltimate ? 20.0 : 17.0) : (this.batWingcutUltimate ? 22.0 : 19.0));
      if (this.batWingcutFromHang) {
        this.vy *= 0.12;
      } else {
        this.vy = Math.min(this.vy, this.batWingcutUltimate ? -3.0 : -2.0);
      }
      this.applyBatWingcutHits();
      if (this.game.nextParticleRandom() < 0.86) {
        this.game.particles.push(new Particle(this.bodyCenterX() - this.batWingcutDirection * 26.0, this.bodyCenterY() + 12.0, -this.batWingcutDirection * (2.0 + this.game.nextParticleRandom() * 3.0), 0.4 + this.game.nextParticleRandom() * 1.6, this.batWingcutUltimate ? Color.GOLD : Color.MEDIUMPURPLE.brighter()));
      }
    }
    if (this.batMoonriseTimer > 0) {
      this.vx *= 0.92;
      this.vy = Math.min(this.vy, this.batMoonriseUltimate ? -18.0 : -15.5);
      this.applyBatMoonriseHits();
      if (!this.batMoonriseBurstResolved && this.batMoonriseTimer <= 4) {
        this.resolveBatMoonriseBurst();
      }
    }
    if (this.batSilentStallTimer > Bird.BAT_SILENT_STALL_FRAMES) {
      this.vx *= 0.84;
      this.vy = Math.min(this.vy, this.batSilentUltimate ? -15.0 : -13.0);
    } else { if (this.batSilentStallTimer > 0) {
      this.vx *= 0.72;
      this.vy *= 0.18;
      if (this.batSilentStallTimer === 1) {
        this.batSilentDiveTimer = this.batSilentUltimate ? Bird.BAT_SILENT_DIVE_FRAMES + 4 : Bird.BAT_SILENT_DIVE_FRAMES;
        this.vy = this.batSilentUltimate ? 24.0 : (this.batSilentFromHang ? 23.0 : 20.0);
      }
    } else { if (this.batSilentDiveTimer > 0) {
      this.vx *= 0.96;
      this.vy = Math.max(this.vy, this.batSilentUltimate ? 24.0 : (this.batSilentFromHang ? 23.0 : 20.0));
      this.applyBatSilentDiveHits();
    } } }
    if (this.batCathedralTimer > 0 && this.batCathedralPulseCooldown <= 0) {
      this.fireBatCathedralPulse();
    }
  }
  handleBatPostMoveSpecialState() {
    if (this.type !== 'BAT') {
      return;
    }
    if (this.batWingcutFromHang && this.batWingcutTimer > 0 && this.batWingcutTimer <= 2) {
      let hangable = this.findBatHangablePlatform();
      if (hangable !== null) {
        this.beginBatHang(hangable);
        this.batWingcutTimer = 0;
        return;
      }
    }
    if (this.batWingcutFromHang && this.batWingcutTimer > 0) {
      let hangable = this.findBatHangablePlatform();
      if (hangable !== null) {
        let leftBound = hangable.x + 10;
        let rightBound = hangable.x + hangable.w - (80 * this.sizeMultiplier) - 10;
        let nearingEdge = this.batWingcutDirection > 0 ? this.x >= rightBound - 12.0 * this.sizeMultiplier : this.x <= leftBound + 12.0 * this.sizeMultiplier;
        if (nearingEdge) {
          this.beginBatHang(hangable);
          this.batWingcutTimer = 0;
          return;
        }
      }
    }
    if (((this.batWingcutTimer > 0 && !this.batWingcutFromHang) || this.batMoonriseTimer > 0) && this.vy < -1.0) {
      let hangable = this.findBatHangablePlatform();
      if (hangable !== null) {
        this.beginBatHang(hangable);
        this.batWingcutTimer = 0;
        this.batMoonriseTimer = 0;
        return;
      }
    }
    if (this.batSilentDiveTimer > 0 && this.isOnGround()) {
      this.batSilentDiveTimer = 0;
      this.emitBatLandingBurst();
    }
  }
  handleRavenSpecialState(specialHeld) {
    if (this.type !== 'RAVEN') {
      return;
    }
    if (this.ravenQuillCharging) {
      this.ravenQuillChargeFrames++;
      this.vx *= this.isOnGround() ? 0.84 : 0.94;
      if (!specialHeld || this.ravenQuillChargeFrames >= Bird.RAVEN_QUILL_CHARGE_FAN_FRAMES + 18) {
        this.fireRavenBlackQuillVolley(this.ravenQuillChargeFrames >= Bird.RAVEN_QUILL_CHARGE_FAN_FRAMES, this.ravenQuillChargeUltimate);
      }
    }
    if (this.ravenUltimateWindupTimer > 0) {
      this.vx *= 0.58;
      this.vy *= 0.42;
      if ((this.ravenUltimateWindupTimer & 3) === 0) {
        this.emitRavenUltimatePortalFeathers(4, false);
      }
      if (this.ravenUltimateWindupTimer === 1) {
        this.resolveRavenUnkindnessMainStrike();
      }
    }
    if (this.ravenSideTimer > 0) {
      this.vx = this.ravenSideDirection * (this.ravenSideUltimate ? 11.0 : 8.0);
      this.vy *= 0.36;
      if (!this.ravenSideResolved) {
        this.applyRavenShadowWarpHits();
        this.ravenSideResolved = true;
      }
      if ((this.ravenSideTimer & 1) === 0) {
        this.emitRavenBurst(this.bodyCenterX() - this.ravenSideDirection * 18.0 * this.sizeMultiplier, this.bodyCenterY() + 4.0 * this.sizeMultiplier, this.ravenSideUltimate ? 6 : 4, this.ravenSideUltimate ? Color.GOLD : this.ravenShadowColor(false));
      }
    }
    if (this.ravenLiftTimer > 0) {
      this.vx *= 0.86;
      this.vy = Math.min(this.vy, this.ravenLiftUltimate ? -18.5 : -13.8);
      if (!this.ravenLiftSnapped) {
        let snapNode = this.nearestRavenSnapNode();
        if (snapNode !== null) {
          let oldX = this.bodyCenterX();
          let oldY = this.bodyCenterY();
          this.consumeRavenNode(snapNode);
          this.x = this.clampRavenWarpX(snapNode.x - 40.0 * this.sizeMultiplier);
          this.y = this.clampRavenWarpY(snapNode.y - 72.0 * this.sizeMultiplier);
          this.vy = Math.min(this.vy, this.ravenLiftUltimate ? -24.0 : -19.0);
          this.ravenLiftSnapped = true;
          this.emitRavenBurst(oldX, oldY, this.ravenLiftUltimate ? 30 : 20, this.ravenShadowColor(false));
          this.emitRavenBurst(this.bodyCenterX(), this.bodyCenterY(), this.ravenLiftUltimate ? 36 : 24, this.ravenLiftUltimate ? Color.GOLD : this.ravenAccentColor());
        }
      }
      this.applyRavenLiftHits();
      if ((this.ravenLiftTimer & 1) === 0) {
        this.emitRavenBurst(this.bodyCenterX(), this.bodyBottomY() - 6.0 * this.sizeMultiplier, this.ravenLiftUltimate ? 7 : 4, this.ravenLiftUltimate ? Color.GOLD : this.ravenAccentColor());
      }
    }
  }
  handleRavenPostMoveSpecialState() {
    if (this.type !== 'RAVEN' && !this.hasRavenSpecialObjects()) {
      return;
    }
    this.handleRavenQuills();
    this.handleRavenGroundPortents();
    this.handleRavenDecoy();
    this.handleRavenUltimatePortals();
    this.handleRavenUltimateRoutes();
    this.handleRavenUltimateFlock();
  }
  hasRavenSpecialObjects() {
    return !(this.ravenQuills.length === 0) || !(this.ravenGroundPortents.length === 0) || !(this.ravenUltimateRoutes.length === 0) || !(this.ravenUltimatePendingRoutes.length === 0) || !(this.ravenUltimatePortals.length === 0) || this.ravenDecoy !== null || this.ravenUltimateFlockTimer > 0;
  }
  handleRavenQuills() {
    let quillsAtTickStart = List.copyOf(this.ravenQuills);
    for (let quill of quillsAtTickStart) {
      if (!this.ravenQuills.includes(quill)) {
        continue;
      }
      let prevX = quill.x;
      let prevY = quill.y;
      quill.x += quill.vx;
      quill.y += quill.vy;
      quill.lifeFrames--;
      let consumed = false;
      for (let other of this.game.players) {
        if (!this.canDamageTarget(other)) { continue; }
        if (Math.abs(other.bodyCenterX() - quill.x) > 18.0 * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
        if (Math.abs(other.bodyCenterY() - quill.y) > 18.0 * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
        let dealt = this.applyTrackedSpecialDamage(other, quill.ultimate ? 7 : 5);
        if (dealt > 0) {
          let dir = Math.sign(quill.vx === 0.0 ? this.facingDirection() : quill.vx);
          other.vx += dir * (quill.ultimate ? 7.0 : 5.0);
          other.vy -= quill.ultimate ? 4.6 : 3.2;
          this.applyRavenPortent(other, quill.ultimate);
          this.game.match.sounds.playHitSound(dealt);
          this.emitRavenBurst(quill.x, quill.y, quill.ultimate ? 18 : 12, quill.ultimate ? Color.GOLD : this.ravenAccentColor());
        }
        consumed = true;
        break;
      }
      if (consumed) {
        remove(this.ravenQuills, quill);
        continue;
      }
      let surfaceY = this.ravenQuillImpactSurfaceY(prevX, prevY, quill.x, quill.y);
      if (surfaceY !== null) {
        this.addRavenGroundPortent(quill.x, surfaceY, quill.ultimate);
        this.emitRavenBurst(quill.x, surfaceY - 10.0 * this.sizeMultiplier, quill.ultimate ? 18 : 12, quill.ultimate ? Color.GOLD : this.ravenAccentColor());
        remove(this.ravenQuills, quill);
        continue;
      }
      if (quill.lifeFrames <= 0 || quill.x < -40.0 || quill.x > 6000 + 40.0 || quill.y < -80.0 || quill.y > 2400 + 80.0) {
        remove(this.ravenQuills, quill);
      }
    }
  }
  ravenQuillImpactSurfaceY(prevX, prevY, nextX, nextY) {
    if (prevY <= 2400 && nextY >= 2400) {
      return 2400;
    }
    for (let platform of this.game.platforms) {
      let isCaveCeiling = this.game.selectedMap === 'CAVE' && platform.y <= 1 && platform.h >= 60 && platform.w >= 6000 - 10;
      if (isCaveCeiling || platform.w <= 0 || platform.h <= 0) { continue; }
      if (nextX < platform.x - 6.0 || nextX > platform.x + platform.w + 6.0) { continue; }
      if (prevY <= platform.y && nextY >= platform.y) {
        return platform.y;
      }
    }
    return null;
  }
  handleRavenGroundPortents() {
    for (let it = iter(this.ravenGroundPortents); it.hasNext(); ) {
      let portent = it.next();
      portent.ageFrames++;
      portent.lifeFrames--;
      if (portent.lifeFrames <= 0) {
        it.remove();
      } else { if ((portent.ageFrames & 15) === 0) {
        this.emitRavenBurst(portent.x, portent.y - 10.0 * this.sizeMultiplier, portent.ultimate ? 4 : 3, portent.ultimate ? Color.GOLD : this.ravenAccentColor());
      } }
    }
  }
  handleRavenDecoy() {
    if (this.ravenDecoy === null) {
      return;
    }
    this.ravenDecoy.ageFrames++;
    this.ravenDecoy.lifeFrames--;
    if (this.ravenDecoy.lifeFrames <= 0) {
      this.ravenDecoy = null;
      return;
    }
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.ravenDecoy.hit.length) { continue; }
      if (this.ravenDecoy.hit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - this.ravenDecoy.x;
      let dy = other.bodyCenterY() - this.ravenDecoy.y;
      if (Math.abs(dx) > 54.0 * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 68.0 * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let dealt = this.applyTrackedSpecialDamage(other, this.ravenDecoy.ultimate ? 12 : 8);
      if (dealt > 0) {
        other.applyStun(this.ravenDecoy.ultimate ? 20 : 14);
        other.vx += Math.sign(dx === 0.0 ? this.facingDirection() : dx) * (this.ravenDecoy.ultimate ? 12.0 : 8.5);
        other.vy -= this.ravenDecoy.ultimate ? 8.0 : 5.8;
        this.applyRavenPortent(other, this.ravenDecoy.ultimate);
        this.game.match.sounds.playHitSound(dealt);
      }
      this.ravenDecoy.hit[other.playerIndex] = true;
      this.emitRavenBurst(this.ravenDecoy.x, this.ravenDecoy.y, this.ravenDecoy.ultimate ? 44 : 28, this.ravenDecoy.ultimate ? Color.GOLD : this.ravenAccentColor());
      this.ravenDecoy = null;
      return;
    }
  }
  handleRavenUltimatePortals() {
    for (let it = iter(this.ravenUltimatePortals); it.hasNext(); ) {
      let portal = it.next();
      portal.ageFrames++;
      portal.lifeFrames--;
      if (portal.lifeFrames <= 0) {
        it.remove();
        continue;
      }
      if ((portal.ageFrames & 5) === 0) {
        let angle = portal.angleOffset + portal.ageFrames * 0.21;
        let radius = portal.radius * (0.55 + this.game.nextParticleRandom() * 0.45) * this.sizeMultiplier;
        this.game.particles.push(new Particle(portal.x + Math.cos(angle) * radius, portal.y + Math.sin(angle) * radius * 0.62, Math.cos(angle + Math.PI * 0.5) * (1.6 + this.game.nextParticleRandom() * 2.4), Math.sin(angle + Math.PI * 0.5) * (1.0 + this.game.nextParticleRandom() * 2.0) - 1.2, (portal.ageFrames % 2 === 0 ? Color.web("#B388FF") : Color.web("#CFD8DC")).deriveColor(0, 1, 1, 0.72)));
      }
    }
  }
  handleRavenUltimateRoutes() {
    for (let it = iter(this.ravenUltimateRoutes); it.hasNext(); ) {
      let route = it.next();
      route.ageFrames++;
      route.lifeFrames--;
      if (route.lifeFrames <= 0) {
        it.remove();
        continue;
      }
      if ((route.ageFrames & 3) === 0) {
        let t = route.ageFrames / Math.max(1, Bird.RAVEN_ULTIMATE_ROUTE_LIFE_FRAMES);
        this.emitRavenBurst(route.startX + (route.endX - route.startX) * t, route.startY + (route.endY - route.startY) * t, 5, Color.GOLD);
      }
    }
  }
  handleRavenUltimateFlock() {
    if (this.ravenUltimateFlockTimer === 1 && !this.ravenUltimateFlockSpawned) {
      this.spawnRavenUltimateVoidFlock();
    }
  }
  applyRavenShadowWarpHits() {
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY();
    let routePayoffSoundPlayed = false;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.ravenSideHit.length) { continue; }
      if (this.ravenSideHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let horizontalReach = this.ravenSideUltimate ? 108.0 : (this.ravenSideEmpowered ? 100.0 : 84.0);
      let verticalReach = this.ravenSideUltimate ? 82.0 : (this.ravenSideEmpowered ? 76.0 : 68.0);
      if (Math.abs(dx) > horizontalReach * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > verticalReach * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let rawDamage = this.ravenSideUltimate ? 18 : (this.ravenSideEmpowered ? 11 : 9);
      let dealt = this.applyTrackedSpecialDamage(other, rawDamage);
      if (dealt > 0) {
        other.applyStun(this.ravenSideUltimate ? 34 : (this.ravenSideEmpowered ? 20 : 16));
        other.vx += this.ravenSideDirection * (this.ravenSideUltimate ? 18.0 : (this.ravenSideEmpowered ? 12.5 : 10.0));
        other.vy -= this.ravenSideUltimate ? 10.0 : (this.ravenSideEmpowered ? 6.8 : 5.4);
        this.game.match.sounds.playHitSound(dealt);
        if (this.ravenSideEmpowered) {
          this.confirmRavenRoutePayoff(other, this.ravenSideUltimate, !routePayoffSoundPlayed);
          routePayoffSoundPlayed = true;
        }
      }
      this.ravenSideHit[other.playerIndex] = true;
    }
  }
  applyRavenLiftHits() {
    let routePayoffSoundPlayed = false;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.ravenLiftHit.length) { continue; }
      if (this.ravenLiftHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - this.bodyCenterX();
      let dy = other.bodyCenterY() - this.bodyCenterY();
      if (Math.abs(dx) > 72.0 * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy > 58.0 * this.sizeMultiplier + other.combatHalfHeight() || dy < -(this.ravenLiftUltimate ? 148.0 : 122.0) * this.sizeMultiplier - other.combatHalfHeight()) {
        continue;
      }
      let dealt = this.applyTrackedSpecialDamage(other, this.ravenLiftUltimate ? 11 : 7);
      if (dealt > 0) {
        other.vx += Math.sign(dx === 0.0 ? this.facingDirection() : dx) * (this.ravenLiftUltimate ? 7.0 : 4.8);
        other.vy -= this.ravenLiftUltimate ? 13.0 : 10.0;
        this.game.match.sounds.playHitSound(dealt);
        if (this.ravenLiftSnapped) {
          this.confirmRavenRoutePayoff(other, this.ravenLiftUltimate, !routePayoffSoundPlayed);
          routePayoffSoundPlayed = true;
        }
      }
      this.ravenLiftHit[other.playerIndex] = true;
    }
  }
  confirmRavenRoutePayoff(target, ultimate, playSound) {
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, ultimate ? 7 : 5);
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, ultimate ? 12 : 9);
    this.emitRavenBurst(target.bodyCenterX(), target.bodyCenterY(), ultimate ? 34 : 26, ultimate ? Color.GOLD : this.ravenAccentColor());
    if (playSound) {
      this.game.match.sounds.playRavenRoutePayoffSfx(ultimate);
    }
  }
  applyRavenRouteDamage(startX, startY, endX, endY, ultimate) {
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      let distance = this.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), startX, startY, endX, endY);
      if (distance > (ultimate ? 30.0 : 22.0) * this.sizeMultiplier + other.combatRadius()) { continue; }
      let dealt = this.applyTrackedSpecialDamage(other, ultimate ? 14 : 10);
      if (dealt > 0) {
        let launchDir = Math.sign(other.bodyCenterX() - startX);
        if (launchDir === 0.0) { launchDir = this.facingDirection(); }
        other.vx += launchDir * (ultimate ? 13.0 : 9.0);
        other.vy -= ultimate ? 8.5 : 6.0;
        other.applyStun(ultimate ? 24 : 16);
        this.game.match.sounds.playHitSound(dealt);
      }
    }
  }
  ravenPortentSurfaceY(portentX) {
    let bestY = this.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = this.bodyBottomY() - 22.0 * this.sizeMultiplier;
    for (let platform of this.game.platforms) {
      let isCaveCeiling = this.game.selectedMap === 'CAVE' && platform.y <= 1 && platform.h >= 60 && platform.w >= 6000 - 10;
      if (isCaveCeiling || platform.w <= 0 || platform.h <= 0) { continue; }
      if (portentX < platform.x - 18.0 || portentX > platform.x + platform.w + 18.0) { continue; }
      if (platform.y < sourceY - 18.0) { continue; }
      if (platform.y < bestY) {
        bestY = platform.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : this.bodyBottomY() + 8.0 * this.sizeMultiplier;
  }
  applyBatWingcutHits() {
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY();
    for (let i = 0; i < this.game.players.length; i++) {
      let other = this.game.players[i];
      if (other === null || other === this || other.health <= 0 || this.batWingcutHit[i] || !this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > 88.0 * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 72.0 * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
      if (Math.sign(dx === 0.0 ? this.batWingcutDirection : dx) !== Math.sign(this.batWingcutDirection)) { continue; }
      let rawDamage = Math.trunc(Math.round((this.batWingcutUltimate ? 14.0 : 10.0) * this.batSpecialDamageScale(this.batWingcutAmbush)));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, rawDamage));
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      other.applyStun(this.batWingcutUltimate ? 24 : 16);
      other.vx += this.batWingcutDirection * (this.batWingcutUltimate ? 17.0 : 13.0);
      other.vy -= this.batWingcutUltimate ? 10.0 : 7.5;
      this.batWingcutHit[i] = true;
    }
  }
  applyBatMoonriseHits() {
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY();
    for (let i = 0; i < this.game.players.length; i++) {
      let other = this.game.players[i];
      if (other === null || other === this || other.health <= 0 || this.batMoonriseHit[i] || !this.canDamageTarget(other)) { continue; }
      let dx = Math.abs(other.bodyCenterX() - centerX);
      let dy = other.bodyCenterY() - centerY;
      if (dx > 68.0 * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy < -other.combatHalfHeight() || dy > 118.0 * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let rawDamage = Math.trunc(Math.round((this.batMoonriseUltimate ? 8.0 : 5.0) * this.batSpecialDamageScale(this.batMoonriseAmbush)));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, rawDamage));
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      other.applyStun(this.batMoonriseUltimate ? 16 : 10);
      other.vx += Math.sign(other.bodyCenterX() - centerX) * (this.batMoonriseUltimate ? 7.0 : 5.0);
      other.vy -= this.batMoonriseUltimate ? 14.0 : 10.0;
      this.batMoonriseHit[i] = true;
    }
  }
  resolveBatMoonriseBurst() {
    this.batMoonriseBurstResolved = true;
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY();
    let radius = this.batMoonriseUltimate ? 112.0 : 90.0;
    for (let other of this.game.players) {
      if (other === null || other === this || other.health <= 0 || !this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.hypot(dx, dy) > radius * this.sizeMultiplier + other.combatRadius()) { continue; }
      let rawDamage = Math.trunc(Math.round((this.batMoonriseUltimate ? 12.0 : 8.0) * this.batSpecialDamageScale(this.batMoonriseAmbush)));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, rawDamage));
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      other.applyStun(this.batMoonriseUltimate ? 22 : 14);
      other.vx += Math.sign(dx === 0.0 ? this.facingDirection() : dx) * (this.batMoonriseUltimate ? 10.0 : 7.0);
      other.vy -= this.batMoonriseUltimate ? 18.0 : 13.0;
    }
    this.emitBatRingParticles(centerX, centerY, this.batMoonriseUltimate ? 5 : 4, this.batMoonriseUltimate ? Color.GOLD : Color.CYAN.brighter());
  }
  applyBatSilentDiveHits() {
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY();
    for (let i = 0; i < this.game.players.length; i++) {
      let other = this.game.players[i];
      if (other === null || other === this || other.health <= 0 || this.batSilentHit[i] || !this.canDamageTarget(other)) { continue; }
      let dx = Math.abs(other.bodyCenterX() - centerX);
      let dy = other.bodyCenterY() - centerY;
      if (dx > 62.0 * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy < -other.combatHalfHeight() || dy > 128.0 * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let reboundAvailable = this.batSilentDiveTimer > 0;
      let rawDamage = Math.trunc(Math.round((this.batSilentUltimate ? 16.0 : (this.batSilentFromHang ? 14.0 : 11.0)) * this.batSpecialDamageScale(this.batSilentAmbush)));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, rawDamage));
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      other.applyStun(this.batSilentUltimate ? 26 : 18);
      other.vx += Math.sign(other.bodyCenterX() - centerX) * (this.batSilentUltimate ? 8.0 : 5.0);
      if (this.batSilentFromHang) {
        other.vy = Math.max(other.vy, this.batSilentUltimate ? 23.0 : 19.0);
      } else {
        other.vy += this.batSilentUltimate ? 14.0 : 11.0;
      }
      this.batSilentHit[i] = true;
      if (dealt > 0) {
        this.confirmSpecialHit(dealt, this.batSilentUltimate ? Color.GOLD : Color.MEDIUMPURPLE.brighter());
        this.game.match.sounds.playHitSound(dealt);
        if (reboundAvailable) {
          let reboundSpeed = this.batSilentUltimate ? 18.0 : (this.batSilentFromHang || this.batSilentAmbush ? Bird.BAT_SILENT_AMBUSH_REBOUND_SPEED : Bird.BAT_SILENT_HIT_REBOUND_SPEED);
          this.batSilentStallTimer = 0;
          this.batSilentDiveTimer = 0;
          this.vx *= 0.58;
          this.vy = -reboundSpeed;
          this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 6));
          this.game.hitstopFrames = Math.max(this.game.hitstopFrames, this.batSilentAmbush ? 5 : 4);
          this.game.shakeIntensity = Math.max(this.game.shakeIntensity, this.batSilentAmbush ? 9 : 7);
          this.emitBatRingParticles(other.bodyCenterX(), other.bodyCenterY(), 1, this.batSilentUltimate ? Color.GOLD : Color.MEDIUMPURPLE.brighter());
        }
      }
    }
  }
  applyBatCathedralInitialBurst(boosted) {
    let centerX = this.bodyCenterX();
    let centerY = this.bodyCenterY();
    for (let other of this.game.players) {
      if (other === null || other === this || other.health <= 0 || !this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let dist = Math.max(0.001, Math.hypot(dx, dy));
      if (dist > 240.0 + other.combatRadius()) { continue; }
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, 14.0 * this.batSpecialDamageScale(boosted)));
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      other.applyStun(24);
      other.vx += dx / dist * 16.0;
      other.vy -= 8.0;
    }
    this.emitBatRingParticles(centerX, centerY, 6, Color.GOLD);
  }
  fireBatCathedralPulse() {
    if (this.batCathedralTimer <= 0 && this.batCathedralWaveIndex > 0) {
      return;
    }
    let rightAngles = [0.0, (24.0 * Math.PI / 180), (-24.0 * Math.PI / 180), (42.0 * Math.PI / 180), (-42.0 * Math.PI / 180)];
    let baseAngle = rightAngles[this.batCathedralWaveIndex % rightAngles.length];
    if (!this.facingRight) {
      baseAngle = Math.PI - baseAngle;
    }
    this.emitBatEchoLance(baseAngle, 4, 10, 5, 16, true, false, true);
    this.emitBatEchoLance(Math.PI - baseAngle, 4, 10, 5, 16, true, false, false);
    this.batCathedralWaveIndex++;
    this.batCathedralPulseCooldown = Bird.BAT_CATHEDRAL_PULSE_INTERVAL;
  }
  emitBatEchoLance(angle, directDamage, bounceDamage, directStun, bounceStun, ultimate, boosted, recordFx) {
    let dirX = Math.cos(angle);
    let dirY = Math.sin(angle);
    let startX = this.bodyCenterX() + dirX * 34.0 * this.sizeMultiplier;
    let startY = this.bodyCenterY() + dirY * 18.0 * this.sizeMultiplier;
    let maxDistance = ultimate ? 520.0 : 440.0;
    let collision = this.findBatEchoCollision(startX, startY, dirX, dirY, maxDistance);
    let firstDistance = collision === null ? maxDistance : collision.distance;
    let midX = startX + dirX * firstDistance;
    let midY = startY + dirY * firstDistance;
    let hitTargets = Array(this.game.players.length).fill(false);
    this.applyBatEchoSegmentHits(startX, startY, midX, midY, directDamage, directStun, ultimate ? 16.0 : 13.0, boosted, hitTargets);
    let endX = midX;
    let endY = midY;
    let bounced = false;
    if (collision !== null) {
      let dot = dirX * collision.normalX + dirY * collision.normalY;
      let reflectX = dirX - 2.0 * dot * collision.normalX;
      let reflectY = dirY - 2.0 * dot * collision.normalY;
      let reflectLength = Math.max(1.0, Math.hypot(reflectX, reflectY));
      reflectX /= reflectLength;
      reflectY /= reflectLength;
      let secondDistance = ultimate ? 420.0 : 330.0;
      endX = midX + reflectX * secondDistance;
      endY = midY + reflectY * secondDistance;
      this.applyBatEchoSegmentHits(midX, midY, endX, endY, bounceDamage, bounceStun, ultimate ? 22.0 : 18.0, boosted, hitTargets);
      bounced = true;
    }
    if (recordFx) {
      this.batEchoTimer = Bird.BAT_ECHO_FX_FRAMES;
      this.batEchoFxStartX = startX;
      this.batEchoFxStartY = startY;
      this.batEchoFxMidX = midX;
      this.batEchoFxMidY = midY;
      this.batEchoFxEndX = endX;
      this.batEchoFxEndY = endY;
      this.batEchoFxBounced = bounced;
      this.batEchoFxUltimate = ultimate;
    }
  }
  applyBatEchoSegmentHits(startX, startY, endX, endY, rawDamage, stunFrames, width, boosted, hitTargets) {
    if (rawDamage <= 0) {
      return;
    }
    let damageScale = this.batSpecialDamageScale(boosted);
    for (let i = 0; i < this.game.players.length; i++) {
      let other = this.game.players[i];
      if (other === null || other === this || other.health <= 0 || hitTargets[i] || !this.canDamageTarget(other)) { continue; }
      let distance = this.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), startX, startY, endX, endY);
      if (distance > width * this.sizeMultiplier + other.combatRadius()) { continue; }
      let damage = Math.trunc(Math.round(rawDamage * damageScale));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, damage));
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      other.applyStun(stunFrames);
      let dx = other.bodyCenterX() - this.bodyCenterX();
      let dy = other.bodyCenterY() - this.bodyCenterY();
      let dist = Math.max(0.001, Math.hypot(dx, dy));
      other.vx += dx / dist * (stunFrames >= 18 ? 11.0 : 7.0);
      other.vy -= stunFrames >= 18 ? 6.0 : 3.5;
      hitTargets[i] = true;
    }
  }
  findBatEchoCollision(startX, startY, dirX, dirY, maxDistance) {
    let best = null;
    if (dirX > 1.0E-4) {
      best = this.chooseCloserBatEchoCollision(best, (6000 - startX) / dirX, -1.0, 0.0, maxDistance);
    } else { if (dirX < -1.0E-4) {
      best = this.chooseCloserBatEchoCollision(best, (0.0 - startX) / dirX, 1.0, 0.0, maxDistance);
    } }
    if (dirY > 1.0E-4) {
      best = this.chooseCloserBatEchoCollision(best, (2400 - startY) / dirY, 0.0, -1.0, maxDistance);
    } else { if (dirY < -1.0E-4) {
      best = this.chooseCloserBatEchoCollision(best, (0.0 - startY) / dirY, 0.0, 1.0, maxDistance);
    } }
    for (let platform of this.game.platforms) {
      let collision = this.rayRectBatEchoCollision(startX, startY, dirX, dirY, maxDistance, platform.x, platform.y, platform.w, platform.h);
      if (collision !== null && (best === null || collision.distance < best.distance)) {
        best = collision;
      }
    }
    return best;
  }
  chooseCloserBatEchoCollision(best, distance, normalX, normalY, maxDistance) {
    if (distance <= 1.0 || distance > maxDistance) {
      return best;
    }
    if (best === null || distance < best.distance) {
      return new BatEchoCollision(distance, normalX, normalY);
    }
    return best;
  }
  rayRectBatEchoCollision(startX, startY, dirX, dirY, maxDistance, rectX, rectY, rectW, rectH) {
    let tx1 = -Infinity;
    let tx2 = Infinity;
    if (Math.abs(dirX) > 1.0E-4) {
      tx1 = (rectX - startX) / dirX;
      tx2 = (rectX + rectW - startX) / dirX;
    } else { if (startX < rectX || startX > rectX + rectW) {
      return null;
    } }
    let ty1 = -Infinity;
    let ty2 = Infinity;
    if (Math.abs(dirY) > 1.0E-4) {
      ty1 = (rectY - startY) / dirY;
      ty2 = (rectY + rectH - startY) / dirY;
    } else { if (startY < rectY || startY > rectY + rectH) {
      return null;
    } }
    let txMin = Math.min(tx1, tx2);
    let txMax = Math.max(tx1, tx2);
    let tyMin = Math.min(ty1, ty2);
    let tyMax = Math.max(ty1, ty2);
    let entry = Math.max(txMin, tyMin);
    let exit = Math.min(txMax, tyMax);
    if (exit < 0.0 || entry <= 1.0 || entry > exit || entry > maxDistance) {
      return null;
    }
    if (txMin > tyMin) {
      return new BatEchoCollision(entry, dirX > 0.0 ? -1.0 : 1.0, 0.0);
    }
    return new BatEchoCollision(entry, 0.0, dirY > 0.0 ? -1.0 : 1.0);
  }
  pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    let dx = x2 - x1;
    let dy = y2 - y1;
    let lenSq = dx * dx + dy * dy;
    if (lenSq <= 1.0E-4) {
      return Math.hypot(px - x1, py - y1);
    }
    let t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0.0, 1.0);
    let cx = x1 + dx * t;
    let cy = y1 + dy * t;
    return Math.hypot(px - cx, py - cy);
  }
  emitBatRingParticles(centerX, centerY, ringCount, color) {
    for (let ring = 1; ring <= ringCount; ring++) {
      let radius = 34.0 + ring * 26.0;
      for (let i = 0; i < 22; i++) {
        let angle = i / 22.0 * Math.PI * 2.0;
        this.game.particles.push(new Particle(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius, Math.cos(angle) * 2.0, Math.sin(angle) * 2.0, color.deriveColor(0, 1, 1, 0.82)));
      }
    }
  }
  emitBatLandingBurst() {
    for (let i = 0; i < 28; i++) {
      let angle = Math.PI + this.game.nextParticleRandom() * Math.PI;
      let speed = 2.0 + this.game.nextParticleRandom() * 5.0;
      this.game.particles.push(new Particle(this.bodyCenterX(), this.bodyBottomY() - 6.0, Math.cos(angle) * speed, Math.sin(angle) * speed, this.batSilentUltimate ? Color.GOLD : Color.MEDIUMPURPLE.brighter()));
    }
  }
  specialRavenBlackQuill(ultimate) {
    this.ravenQuillCharging = true;
    this.ravenQuillChargeFrames = 0;
    this.ravenQuillChargeUltimate = ultimate;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 10));
    this.vx *= this.isOnGround() ? 0.62 : 0.78;
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
  }
  fireRavenBlackQuillVolley(fan, ultimate) {
    let dir = this.horizontalInputDirection();
    if (dir === 0) {
      dir = this.facingDirection();
    }
    this.facingRight = dir > 0;
    let count = ultimate ? (fan ? 5 : 3) : (fan ? 3 : 1);
    let spread = ultimate ? 0.22 : 0.18;
    let startX = this.bodyCenterX() + dir * 32.0 * this.sizeMultiplier;
    let startY = this.bodyCenterY() - 10.0 * this.sizeMultiplier;
    for (let i = 0; i < count; i++) {
      let lane = count === 1 ? 0.0 : i - (count - 1) / 2.0;
      let angle = lane * spread;
      let speed = ultimate ? 18.0 : 15.5;
      this.ravenQuills.push(new RavenQuill(startX, startY + lane * 5.0 * this.sizeMultiplier, Math.cos(angle) * speed * dir, Math.sin(angle) * speed * dir, ultimate));
    }
    this.ravenNeutralReuseTimer = ultimate ? 12 : Bird.RAVEN_NEUTRAL_REUSE_FRAMES;
    this.ravenQuillCharging = false;
    this.ravenQuillChargeFrames = 0;
    this.ravenQuillChargeUltimate = false;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, fan ? 14 : 11));
    this.emitRavenBurst(startX, startY, ultimate ? 28 : 18, ultimate ? Color.GOLD : this.ravenAccentColor());
    if (ultimate) {
      this.game.match.addToKillFeed(this.shortName() + " loosed the royal Black Quill volley!");
    }
  }
  specialRavenShadowWarp(ultimate) {
    let dir = this.horizontalInputDirection();
    if (dir === 0) {
      dir = this.facingDirection();
    }
    this.facingRight = dir > 0;
    let node = this.bestRavenWarpNode(dir, ultimate ? 780.0 : 560.0);
    let empowered = node !== null;
    this.ravenSideStartX = this.bodyCenterX();
    this.ravenSideStartY = this.bodyCenterY();
    if (node !== null) {
      this.consumeRavenNode(node);
      let arrivalOffset = (node.target !== null ? 56.0 : 34.0) * this.sizeMultiplier;
      let arrivalDir = node.x >= this.bodyCenterX() ? -1.0 : 1.0;
      this.x = this.clampRavenWarpX(node.x + arrivalDir * arrivalOffset - 40.0 * this.sizeMultiplier);
      this.y = this.clampRavenWarpY(node.y - 40.0 * this.sizeMultiplier);
      this.facingRight = arrivalDir < 0.0;
    } else {
      this.x = this.clampRavenWarpX(this.x + dir * (ultimate ? 190.0 : 126.0) * this.sizeMultiplier);
      this.y = this.clampRavenWarpY(this.y - (ultimate ? 14.0 : 8.0) * this.sizeMultiplier);
    }
    this.ravenSideEndX = this.bodyCenterX();
    this.ravenSideEndY = this.bodyCenterY();
    this.ravenSideDirection = this.facingDirection();
    this.ravenSideUltimate = ultimate;
    this.ravenSideEmpowered = empowered;
    this.ravenSideResolved = false;
    this.ravenSideTimer = ultimate ? Bird.RAVEN_SIDE_FRAMES + 4 : Bird.RAVEN_SIDE_FRAMES;
    this.ravenSideReuseTimer = ultimate ? 16 : Bird.RAVEN_SIDE_REUSE_FRAMES;
    Arrays.fill(this.ravenSideHit, false);
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, this.ravenSideTimer + 2));
    this.vx = this.facingDirection() * (ultimate ? 8.0 : 5.4);
    this.vy *= 0.18;
    this.isBlocking = false;
    this.parryWindowFrames = 0;
    this.shieldStunFrames = 0;
    this.emitRavenBurst(this.ravenSideStartX, this.ravenSideStartY, empowered ? 28 : 18, this.ravenShadowColor(false));
    this.emitRavenBurst(this.ravenSideEndX, this.ravenSideEndY, empowered ? 34 : 22, ultimate ? Color.GOLD : this.ravenAccentColor());
  }
  specialRavenMurderLift(ultimate) {
    if (this.ravenLiftUsed && !ultimate) {
      return;
    }
    this.ravenLiftUsed = true;
    this.ravenLiftUltimate = ultimate;
    this.ravenLiftSnapped = false;
    this.ravenLiftTimer = ultimate ? Bird.RAVEN_LIFT_ULTIMATE_FRAMES : Bird.RAVEN_LIFT_FRAMES;
    Arrays.fill(this.ravenLiftHit, false);
    this.canDoubleJump = true;
    this.vy = Math.min(this.vy, ultimate ? -28.0 : -21.0);
    this.vx *= 0.28;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, this.ravenLiftTimer));
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.emitRavenBurst(this.bodyCenterX(), this.bodyBottomY() - 8.0 * this.sizeMultiplier, ultimate ? 42 : 28, ultimate ? Color.GOLD : this.ravenAccentColor());
  }
  specialRavenNevermore(ultimate) {
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    if (!ultimate && this.ravenDownReuseTimer > 0) {
      return;
    }
    if (this.ravenDecoy !== null && this.ravenDecoy.lifeFrames > 0) {
      let oldCenterX = this.bodyCenterX();
      let oldCenterY = this.bodyCenterY();
      this.x = this.clampRavenWarpX(this.ravenDecoy.x - 40.0 * this.sizeMultiplier);
      this.y = this.clampRavenWarpY(this.ravenDecoy.y - 40.0 * this.sizeMultiplier);
      this.ravenDecoy.x = oldCenterX;
      this.ravenDecoy.y = oldCenterY;
      this.ravenDecoy.swapped = true;
      this.ravenDecoy.lifeFrames = Math.min(this.ravenDecoy.lifeFrames, ultimate ? 150 : 112);
      this.ravenDownReuseTimer = ultimate ? 16 : Bird.RAVEN_DOWN_REUSE_FRAMES;
      this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 12));
      this.emitRavenBurst(oldCenterX, oldCenterY, ultimate ? 26 : 18, this.ravenShadowColor(false));
      this.emitRavenBurst(this.bodyCenterX(), this.bodyCenterY(), ultimate ? 30 : 22, ultimate ? Color.GOLD : this.ravenAccentColor());
      return;
    }
    this.ravenDecoy = new RavenDecoy(this.bodyCenterX(), this.bodyCenterY(), ultimate);
    this.ravenDownReuseTimer = ultimate ? 16 : Bird.RAVEN_DOWN_REUSE_FRAMES;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 12));
    this.vx *= 0.72;
    this.emitRavenBurst(this.ravenDecoy.x, this.ravenDecoy.y, ultimate ? 30 : 20, ultimate ? Color.GOLD : this.ravenAccentColor());
  }
  specialRavenUnkindness() {
    let nodes = this.activeOwnedRavenNodes();
    if ((nodes.length === 0)) {
      this.addRavenGroundPortent(this.bodyCenterX() - 110.0 * this.sizeMultiplier, this.ravenPortentSurfaceY(this.bodyCenterX() - 110.0 * this.sizeMultiplier), true);
      this.addRavenGroundPortent(this.bodyCenterX() + 110.0 * this.sizeMultiplier, this.ravenPortentSurfaceY(this.bodyCenterX() + 110.0 * this.sizeMultiplier), true);
      nodes = this.activeOwnedRavenNodes();
    }
    if (nodes.length === 1) {
      nodes.push(new RavenNode(this.bodyCenterX(), this.bodyCenterY(), null, null, ++this.ravenPortentSerialCounter, true));
    }
    this.ravenUltimateRoutes.splice(0);
    this.ravenUltimatePendingRoutes.splice(0);
    this.ravenUltimatePortals.splice(0);
    for (let i = 0; i < nodes.length; i++) {
      let start = nodes[i];
      let end = nodes[(i + 1) % nodes.length];
      this.ravenUltimatePendingRoutes.push(new RavenUltimateRoute(start.x, start.y, end.x, end.y));
      this.ravenUltimatePortals.push(new RavenUltimatePortal(start.x, start.y, 34.0 + Math.min(18.0, Math.hypot(start.x - this.bodyCenterX(), start.y - this.bodyCenterY()) * 0.035), i * Math.PI * 0.62));
    }
    let latestMarked = this.latestOwnedRavenMarkedTarget();
    this.ravenUltimateFinalTargetIndex = latestMarked === null ? -1 : latestMarked.playerIndex;
    this.ravenUltimateRitualCenterX = this.bodyCenterX();
    this.ravenUltimateRitualCenterY = this.bodyCenterY();
    for (let i = 0; i < 4; i++) {
      let angle = i * Math.PI * 0.5 + Math.PI * 0.25;
      this.ravenUltimatePortals.push(new RavenUltimatePortal(this.ravenUltimateRitualCenterX + Math.cos(angle) * (86.0 + i * 16.0) * this.sizeMultiplier, this.ravenUltimateRitualCenterY + Math.sin(angle) * (52.0 + i * 9.0) * this.sizeMultiplier, 28.0 + i * 4.0, angle));
    }
    this.ravenQuillCharging = false;
    this.ravenQuillChargeFrames = 0;
    this.ravenQuillChargeUltimate = false;
    this.ravenNeutralReuseTimer = 14;
    this.ravenSideReuseTimer = 18;
    this.ravenDownReuseTimer = 18;
    this.ravenUltimateWindupTimer = Bird.RAVEN_ULTIMATE_WINDUP_FRAMES;
    this.ravenUltimateTimer = Bird.RAVEN_ULTIMATE_WINDUP_FRAMES + Bird.RAVEN_ULTIMATE_ROUTE_LIFE_FRAMES;
    this.ravenUltimateFlockTimer = 0;
    this.ravenUltimateFlockSpawned = false;
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, Bird.RAVEN_ULTIMATE_WINDUP_FRAMES + 18));
    this.specialCooldown = 0;
    this.specialMaxCooldown = 0;
    this.game.match.addToKillFeed(this.shortName() + " opened THE UNKINDNESS!");
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, 22);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, 8);
    this.emitRavenBurst(this.bodyCenterX(), this.bodyCenterY(), 52, Color.web("#B388FF"));
    this.emitRavenUltimatePortalFeathers(42, true);
  }
  resolveRavenUnkindnessMainStrike() {
    if ((this.ravenUltimatePendingRoutes.length === 0)) {
      this.ravenUltimateTimer = 0;
      return;
    }
    this.ravenUltimateRoutes.splice(0);
    for (let pending of this.ravenUltimatePendingRoutes) {
      let route = new RavenUltimateRoute(pending.startX, pending.startY, pending.endX, pending.endY);
      this.ravenUltimateRoutes.push(route);
      this.applyRavenRouteDamage(route.startX, route.startY, route.endX, route.endY, true);
      this.emitRavenBurst(route.startX, route.startY, 12, Color.GOLD);
      this.emitRavenBurst(route.endX, route.endY, 12, Color.web("#B388FF"));
    }
    this.ravenUltimatePendingRoutes.splice(0);
    this.ravenUltimateTimer = Bird.RAVEN_ULTIMATE_ROUTE_LIFE_FRAMES;
    this.ravenUltimateFlockTimer = Bird.RAVEN_ULTIMATE_FLOCK_DELAY_FRAMES;
    let finalTarget = this.ravenUltimateFinalTargetIndex >= 0 && this.ravenUltimateFinalTargetIndex < this.game.players.length ? this.game.players[this.ravenUltimateFinalTargetIndex] : this.latestOwnedRavenMarkedTarget();
    if (finalTarget !== null && finalTarget.health > 0 && this.canDamageTarget(finalTarget)) {
      this.performRavenFinalWarp(finalTarget);
    } else { if (!(this.ravenUltimateRoutes.length === 0)) {
      let last = this.ravenUltimateRoutes[this.ravenUltimateRoutes.length - 1];
      this.x = this.clampRavenWarpX(last.endX - 40.0 * this.sizeMultiplier);
      this.y = this.clampRavenWarpY(last.endY - 40.0 * this.sizeMultiplier);
    } }
    this.clearOwnedRavenPortents();
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, Bird.RAVEN_ULTIMATE_ROUTE_LIFE_FRAMES));
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, 30);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, 12);
    this.emitRavenBurst(this.bodyCenterX(), this.bodyCenterY(), 72, Color.GOLD);
    this.emitRavenUltimatePortalFeathers(36, true);
  }
  spawnRavenUltimateVoidFlock() {
    this.ravenUltimateFlockSpawned = true;
    this.ravenUltimateFlockTimer = 0;
    let crowdedFlock = this.game.activePlayers >= 8 || this.game.crowMinions.length >= 14;
    let count = Bird.RAVEN_ULTIMATE_VOID_RAVEN_COUNT + (crowdedFlock ? -1 : 1);
    let centerX = Number.isFinite(this.ravenUltimateRitualCenterX) && this.ravenUltimateRitualCenterX !== 0.0 ? this.ravenUltimateRitualCenterX : this.bodyCenterX();
    let centerY = Number.isFinite(this.ravenUltimateRitualCenterY) && this.ravenUltimateRitualCenterY !== 0.0 ? this.ravenUltimateRitualCenterY : this.bodyCenterY();
    for (let i = 0; i < count; i++) {
      let angle = Math.PI * 2.0 * i / Math.max(1, count);
      let spawnRadius = (82.0 + (i % 3) * 32.0) * this.sizeMultiplier;
      let crow = new CrowMinion(centerX + Math.cos(angle) * spawnRadius, centerY + Math.sin(angle) * spawnRadius * 0.58, null).withVariant(CrowMinion.VARIANT_VOID_RAVEN).withSpeedMultiplier(1.12).withOverflowProtectionFrames(420);
      crow.owner = this;
      crow.vx = Math.cos(angle) * (3.8 + random() * 1.6);
      crow.vy = Math.sin(angle) * 2.2 - 1.6 - random() * 1.8;
      this.game.crowMinions.push(crow);
      this.emitRavenBurst(crow.x, crow.y, 10, Color.web("#B388FF"));
    }
    this.game.match.addToKillFeed(this.shortName() + " called void ravens from the portals!");
  }
  emitRavenUltimatePortalFeathers(requestedCount, wide) {
    let count = this.scaledParticleCount(requestedCount);
    let centerX = this.ravenUltimateRitualCenterX === 0.0 ? this.bodyCenterX() : this.ravenUltimateRitualCenterX;
    let centerY = this.ravenUltimateRitualCenterY === 0.0 ? this.bodyCenterY() : this.ravenUltimateRitualCenterY;
    for (let i = 0; i < count; i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
      let radius = wide ? 30.0 + this.game.nextParticleRandom() * 145.0 : 18.0 + this.game.nextParticleRandom() * 72.0;
      let speed = wide ? 4.0 + this.game.nextParticleRandom() * 11.0 : 2.0 + this.game.nextParticleRandom() * 6.0;
      let color = (() => { switch (i % 4) {
        case 0: {
          return Color.web("#09070F");
        }
        case 1: {
          return Color.web("#B388FF");
        }
        case 2: {
          return Color.web("#CFD8DC");
        }
        default: {
          return Color.GOLD;
        }
      } })();
      this.game.particles.push(new Particle(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius * 0.62, Math.cos(angle + Math.PI * 0.5) * speed, Math.sin(angle + Math.PI * 0.5) * speed - 2.8, color.deriveColor(0, 1, 1, 0.82)));
    }
  }
  performRavenFinalWarp(target) {
    let startX = this.bodyCenterX();
    let startY = this.bodyCenterY();
    let arrivalDir = target.bodyCenterX() >= startX ? -1.0 : 1.0;
    this.x = this.clampRavenWarpX(target.bodyCenterX() + arrivalDir * 66.0 * this.sizeMultiplier - 40.0 * this.sizeMultiplier);
    this.y = this.clampRavenWarpY(target.bodyCenterY() - 40.0 * this.sizeMultiplier);
    this.facingRight = arrivalDir < 0.0;
    this.ravenSideStartX = startX;
    this.ravenSideStartY = startY;
    this.ravenSideEndX = this.bodyCenterX();
    this.ravenSideEndY = this.bodyCenterY();
    this.ravenSideDirection = this.facingDirection();
    this.ravenSideUltimate = true;
    this.ravenSideEmpowered = true;
    this.ravenSideResolved = false;
    this.ravenSideTimer = Bird.RAVEN_SIDE_FRAMES + 6;
    Arrays.fill(this.ravenSideHit, false);
  }
  bestRavenWarpNode(dir, maxRange) {
    let best = null;
    let bestScore = Number.MAX_VALUE;
    for (let node of this.activeOwnedRavenNodes()) {
      let dx = node.x - this.bodyCenterX();
      let dy = node.y - this.bodyCenterY();
      let distance = Math.hypot(dx, dy);
      if (distance > maxRange) { continue; }
      let score = distance + Math.abs(dy) * 0.18;
      if (dx * dir < -28.0) {
        score += 280.0;
      }
      if (score < bestScore) {
        bestScore = score;
        best = node;
      }
    }
    return best;
  }
  nearestRavenSnapNode() {
    let best = null;
    let bestDist = Number.MAX_VALUE;
    for (let node of this.activeOwnedRavenNodes()) {
      let dist = Math.hypot(node.x - this.bodyCenterX(), node.y - this.bodyCenterY());
      if (dist <= Bird.RAVEN_LIFT_SNAP_RADIUS * this.sizeMultiplier && dist < bestDist) {
        bestDist = dist;
        best = node;
      }
    }
    return best;
  }
  activeOwnedRavenNodes() {
    let nodes = [];
    for (let portent of this.ravenGroundPortents) {
      nodes.push(new RavenNode(portent.x, portent.y - 18.0 * this.sizeMultiplier, null, portent, portent.serial, portent.ultimate));
    }
    for (let other of this.game.players) {
      if (other === null || other.health <= 0) { continue; }
      if (other.ravenPortentOwnerIndex !== this.playerIndex || other.ravenPortentTimer <= 0) { continue; }
      nodes.push(new RavenNode(other.bodyCenterX(), other.bodyCenterY(), other, null, other.ravenPortentSerial, other.ravenPortentUltimate));
    }
    nodes.sort((a, b) => (a.serial - b.serial));
    return nodes;
  }
  latestOwnedRavenMarkedTarget() {
    let best = null;
    let bestSerial = -2147483648;
    for (let other of this.game.players) {
      if (other === null || other.health <= 0) { continue; }
      if (other.ravenPortentOwnerIndex !== this.playerIndex || other.ravenPortentTimer <= 0) { continue; }
      if (other.ravenPortentSerial > bestSerial) {
        bestSerial = other.ravenPortentSerial;
        best = other;
      }
    }
    return best;
  }
  consumeRavenNode(node) {
    if (node === null) { return; }
    if (node.ground !== null) {
      remove(this.ravenGroundPortents, node.ground);
    }
    if (node.target !== null) {
      this.clearRavenPortent(node.target);
    }
  }
  clearRavenSpecialObjects() {
    this.ravenQuills.splice(0);
    this.ravenGroundPortents.splice(0);
    this.ravenUltimateRoutes.splice(0);
    this.ravenUltimatePendingRoutes.splice(0);
    this.ravenUltimatePortals.splice(0);
    this.ravenDecoy = null;
    this.clearOwnedRavenPortents();
  }
  clearOwnedRavenPortents() {
    this.ravenGroundPortents.splice(0);
    for (let other of this.game.players) {
      if (other !== null && other.ravenPortentOwnerIndex === this.playerIndex) {
        this.clearRavenPortent(other);
      }
    }
  }
  applyRavenPortent(target, ultimate) {
    if (target === null || target.health <= 0) {
      return;
    }
    target.ravenPortentOwnerIndex = this.playerIndex;
    target.ravenPortentUltimate = target.ravenPortentUltimate || ultimate;
    target.ravenPortentTimer = Math.max(target.ravenPortentTimer, ultimate ? Bird.RAVEN_MARK_ULTIMATE_LIFE_FRAMES : Bird.RAVEN_MARK_LIFE_FRAMES);
    target.ravenPortentSerial = ++this.ravenPortentSerialCounter;
    if (!ultimate) {
      this.ravenSideReuseTimer = Math.max(this.ravenSideReuseTimer, Bird.RAVEN_ROUTE_TELL_FRAMES);
    }
    this.trimOwnedRavenPortents();
  }
  clearRavenPortent(target) {
    if (target === null) {
      return;
    }
    target.ravenPortentTimer = 0;
    target.ravenPortentOwnerIndex = -1;
    target.ravenPortentSerial = 0;
    target.ravenPortentUltimate = false;
  }
  addRavenGroundPortent(x, y, ultimate) {
    this.ravenGroundPortents.push(new RavenPortent(clamp(x, 12.0, 6000 - 12.0), y, ultimate, ++this.ravenPortentSerialCounter));
    this.trimOwnedRavenPortents();
  }
  trimOwnedRavenPortents() {
    while (this.activeOwnedRavenNodes().length > Bird.RAVEN_MAX_PORTENTS) {
      let oldest = this.activeOwnedRavenNodes()[0];
      this.consumeRavenNode(oldest);
    }
  }
  clampRavenWarpX(desiredX) {
    return clamp(desiredX, 0.0, 6000 - 80.0 * this.sizeMultiplier);
  }
  clampRavenWarpY(desiredY) {
    return clamp(desiredY, 0.0, 2400 - 80.0 * this.sizeMultiplier);
  }
  ravenAccentColor() {
    return this.isVoidHeraldSkin ? Color.web("#B388FF") : Color.web("#90A4AE");
  }
  ravenShadowColor(ultimate) {
    return ultimate ? Color.GOLD : (this.isVoidHeraldSkin ? Color.web("#4A148C") : Color.web("#10151D"));
  }
  emitRavenBurst(centerX, centerY, baseCount, color) {
    let particleCount = this.scaledParticleCount(baseCount);
    for (let i = 0; i < particleCount; i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.0 + this.game.nextParticleRandom() * 8.0;
      this.game.particles.push(new Particle(centerX, centerY, Math.cos(angle) * speed, Math.sin(angle) * speed - 2.2, color.deriveColor(0, 1, 1, 0.82)));
    }
  }
  handleOpiumBirdEffects(gameSpeed) {
    OpiumSpecials.handleBirdEffects(this, gameSpeed);
  }
  handleOpiumStatusEffects() {
    OpiumSpecials.handleStatusEffects(this);
  }
  launchHeisenUltimateCrystals() {
    OpiumSpecials.launchHeisenUltimateCrystals(this);
  }
  resetHeisenUltimateShardState(clearOrbitCooldowns) {
    OpiumSpecials.resetHeisenUltimateShardState(this, clearOrbitCooldowns);
  }
  applyHeisenUltimateOrbitShardHits(clock, volleyElapsed) {
    OpiumSpecials.applyHeisenUltimateOrbitShardHits(this, clock, volleyElapsed);
  }
  nearestOpiumDamageTarget(maxDistance) {
    return OpiumSpecials.nearestOpiumDamageTarget(this, maxDistance);
  }
  nearestOpiumDamageTargetFrom(sourceX, sourceY, maxDistance) {
    return OpiumSpecials.nearestOpiumDamageTargetFrom(this, sourceX, sourceY, maxDistance);
  }
  handleHeisenUltimateCrystalVolley(gameSpeed) {
    OpiumSpecials.handleHeisenUltimateCrystalVolley(this, gameSpeed);
  }
  launchHeisenUltimateShard(shardIndex, volleyElapsed) {
    OpiumSpecials.launchHeisenUltimateShard(this, shardIndex, volleyElapsed);
  }
  updateHeisenUltimateFlyingShard(shardIndex, shardElapsed, gameSpeed) {
    OpiumSpecials.updateHeisenUltimateFlyingShard(this, shardIndex, shardElapsed, gameSpeed);
  }
  handleOpiumTraps() {
    OpiumSpecials.handleTraps(this);
  }
  explodeHeisenTrap(trap) {
    OpiumSpecials.explodeHeisenTrap(this, trap);
  }
  handlePelicanSpecialState() {
    if (this.type !== 'PELICAN' && !this.mockingbirdCopiedNeutralFrom('PELICAN')) {
      return;
    }
    if (this.type === 'PELICAN') {
      this.handlePelicanMaelstromGullet();
    }
    this.handlePelicanPouchSnare();
    this.handlePelicanBreakwaterRun();
    this.handlePelicanThermalSail();
    this.handlePelicanBilgeCharge();
    this.handlePelicanFullHold();
  }
  handlePelicanMaelstromGullet() {
    if (this.pelicanMaelstromGeyserFxTimer > 0) {
      this.pelicanMaelstromGeyserFxTimer--;
    }
    if (this.pelicanMaelstromTimer <= 0) {
      return;
    }
    if (this.health <= 0) {
      this.pelicanMaelstromTimer = 0;
      Arrays.fill(this.pelicanMaelstromFinalHit, false);
      return;
    }
    let elapsed = Bird.PELICAN_MAELSTROM_FRAMES - this.pelicanMaelstromTimer;
    let hoverX = this.pelicanMaelstromX - this.bodyWidth() * 0.5;
    let hoverY = this.pelicanMaelstromY - (238.0 + this.pelicanMaelstromCargoSpent * 28.0) * this.sizeMultiplier;
    this.vx += (hoverX - this.x) * 0.022;
    this.vy += (hoverY - this.y) * 0.02;
    this.vx *= 0.78;
    this.vy = clamp(this.vy, -8.8, 8.8);
    this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 6));
    let pullActive = elapsed >= Bird.PELICAN_MAELSTROM_PULL_START_FRAME && elapsed <= Bird.PELICAN_MAELSTROM_PULL_END_FRAME;
    if (pullActive) {
      this.applyPelicanMaelstromPull();
    }
    if (elapsed >= Bird.PELICAN_MAELSTROM_FINAL_FRAME && !this.pelicanMaelstromFinalResolved) {
      this.resolvePelicanMaelstromFinal();
    }
    if ((this.pelicanMaelstromTimer & 7) === 0) {
      this.emitPelicanMaelstromBurst(this.pelicanMaelstromX, this.pelicanMaelstromY - 28.0 * this.sizeMultiplier, 7 + this.pelicanMaelstromCargoSpent * 2, Color.web("#B3E5FC"));
    }
    if (this.pelicanMaelstromPulseCooldown > 0) {
      this.pelicanMaelstromPulseCooldown--;
    }
    this.pelicanMaelstromTimer--;
    if (this.pelicanMaelstromTimer <= 0) {
      Arrays.fill(this.pelicanMaelstromFinalHit, false);
    }
  }
  applyPelicanMaelstromPull() {
    let radius = (282.0 + this.pelicanMaelstromCargoSpent * 42.0) * this.sizeMultiplier;
    let innerRadius = (112.0 + this.pelicanMaelstromCargoSpent * 18.0) * this.sizeMultiplier;
    let pulseReady = this.pelicanMaelstromPulseCooldown <= 0;
    let pulseHit = false;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - this.pelicanMaelstromX;
      let dy = other.bodyCenterY() - this.pelicanMaelstromY;
      let dist = Math.hypot(dx, dy);
      if (dist > radius + other.combatRadius()) { continue; }
      let safeDist = Math.max(1.0, dist);
      let pullRatio = clamp(1.0 - dist / Math.max(1.0, radius), 0.0, 1.0);
      let pull = 0.26 + pullRatio * (0.92 + this.pelicanMaelstromCargoSpent * 0.18);
      other.vx += (-dx / safeDist) * pull;
      other.vy += (-dy / safeDist) * pull * 0.62 - 0.16;
      other.vx *= 0.965;
      other.vy *= 0.988;
      if (dist <= innerRadius + other.combatRadius()) {
        other.applyStun(3 + this.pelicanMaelstromCargoSpent);
        if (pulseReady) {
          let dealt = this.applyTrackedSpecialDamage(other, 3 + this.pelicanMaelstromCargoSpent);
          if (dealt > 0) {
            pulseHit = true;
            other.applyStun(9 + this.pelicanMaelstromCargoSpent * 2);
            this.emitPelicanMaelstromBurst(other.bodyCenterX(), other.bodyCenterY(), 10 + this.pelicanMaelstromCargoSpent * 3, Color.web("#E1F5FE"));
          }
        }
      }
    }
    if (pulseReady) {
      this.pelicanMaelstromPulseCooldown = Bird.PELICAN_MAELSTROM_PULSE_INTERVAL;
      if (pulseHit) {
        this.game.hitstopFrames = Math.max(this.game.hitstopFrames, 2);
      }
    }
  }
  resolvePelicanMaelstromFinal() {
    this.pelicanMaelstromFinalResolved = true;
    this.pelicanMaelstromGeyserFxTimer = Bird.PELICAN_MAELSTROM_GEYSER_FX_FRAMES;
    let radius = (332.0 + this.pelicanMaelstromCargoSpent * 52.0) * this.sizeMultiplier;
    let centerY = this.pelicanMaelstromY - 72.0 * this.sizeMultiplier;
    let hitAny = false;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.pelicanMaelstromFinalHit.length) { continue; }
      if (this.pelicanMaelstromFinalHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - this.pelicanMaelstromX;
      let dy = other.bodyCenterY() - centerY;
      let dist = Math.hypot(dx, dy);
      if (dist > radius + other.combatRadius()) { continue; }
      this.pelicanMaelstromFinalHit[other.playerIndex] = true;
      let dealt = this.applyTrackedSpecialDamage(other, 30 + this.pelicanMaelstromCargoSpent * 7);
      if (dealt <= 0) { continue; }
      hitAny = true;
      let safeDist = Math.max(1.0, dist);
      let horizontal = clamp(dx / safeDist, -1.0, 1.0);
      if (Math.abs(horizontal) < 0.24) {
        horizontal = dx < 0.0 ? -0.24 : 0.24;
      }
      other.vx += horizontal * (18.0 + this.pelicanMaelstromCargoSpent * 3.6);
      other.vy -= 18.0 + this.pelicanMaelstromCargoSpent * 3.2;
      other.applyStun(24 + this.pelicanMaelstromCargoSpent * 4);
    }
    this.emitPelicanMaelstromBurst(this.pelicanMaelstromX, this.pelicanMaelstromY - 42.0 * this.sizeMultiplier, 132 + this.pelicanMaelstromCargoSpent * 32, Color.web("#4FC3F7"));
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, hitAny ? 24 : 18);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, hitAny ? 8 : 5);
  }
  pelicanMaelstromSurfaceY(centerX) {
    let bestY = this.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = this.bodyBottomY() - 26.0 * this.sizeMultiplier;
    for (let p of this.game.platforms) {
      let isCaveCeiling = this.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling || p.w <= 0 || p.h <= 0) { continue; }
      if (centerX < p.x - 54.0 || centerX > p.x + p.w + 54.0) { continue; }
      if (p.y < sourceY - 24.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : this.bodyBottomY() + 34.0 * this.sizeMultiplier;
  }
  pelicanMaelstromFinalActive() {
    if (this.type !== 'PELICAN' || this.pelicanMaelstromTimer <= 0) {
      return false;
    }
    let elapsed = Bird.PELICAN_MAELSTROM_FRAMES - this.pelicanMaelstromTimer;
    return elapsed >= Bird.PELICAN_MAELSTROM_FINAL_FRAME && elapsed <= Bird.PELICAN_MAELSTROM_FINAL_FRAME + Bird.PELICAN_MAELSTROM_FINAL_ACTIVE_FRAMES;
  }
  handlePelicanPouchSnare() {
    if (this.pelicanNeutralTimer <= 0) {
      return;
    }
    let dir = this.facingDirection();
    let centerX = this.bodyCenterX() + dir * 56.0 * this.sizeMultiplier;
    let centerY = this.bodyCenterY() + 4.0 * this.sizeMultiplier;
    let reach = (this.pelicanNeutralUltimate ? 132.0 : 106.0) * this.sizeMultiplier;
    let verticalReach = (this.pelicanNeutralUltimate ? 72.0 : 58.0) * this.sizeMultiplier;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.pelicanNeutralHit.length) { continue; }
      if (this.pelicanNeutralHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let forward = dx * dir;
      if (forward < -other.combatHalfWidth() || forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > verticalReach + other.combatHalfHeight()) { continue; }
      this.pelicanNeutralHit[other.playerIndex] = true;
      let dealt = this.applyTrackedSpecialDamage(other, this.pelicanNeutralUltimate ? 10 : 7);
      if (dealt <= 0) { continue; }
      other.vx += dir * (this.pelicanNeutralUltimate ? 11.0 : 8.0);
      other.vy -= this.pelicanNeutralUltimate ? 6.2 : 4.4;
      this.game.hitstopFrames = Math.max(this.game.hitstopFrames, this.pelicanNeutralUltimate ? 5 : 3);
      this.loadPelicanCargo(Math.min(Bird.PELICAN_CARGO_MAX, this.pelicanCargoCount + 1), this.pelicanNeutralUltimate);
    }
  }
  handlePelicanBreakwaterRun() {
    if (this.pelicanSideTimer <= 0) {
      return;
    }
    let dir = this.pelicanSideDirection === 0 ? this.facingDirection() : this.pelicanSideDirection;
    this.facingRight = dir > 0;
    let speed = 11.8 + this.pelicanSideCargoSpent * 2.8 + (this.pelicanSideUltimate ? 2.8 : 0.0);
    this.vx = dir * Math.max(Math.abs(this.vx), speed);
    this.vy *= 0.88;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.pelicanSideHit.length) { continue; }
      if (this.pelicanSideHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - this.bodyCenterX()) * dir;
      if (forward < -other.combatHalfWidth() * 0.35) { continue; }
      if (forward > (92.0 + this.pelicanSideCargoSpent * 20.0) * this.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - this.bodyCenterY()) > (72.0 + this.pelicanSideCargoSpent * 6.0) * this.sizeMultiplier + other.combatHalfHeight()) { continue; }
      this.pelicanSideHit[other.playerIndex] = true;
      let dealt = this.applyTrackedSpecialDamage(other, 9 + this.pelicanSideCargoSpent * 5 + (this.pelicanSideUltimate ? 5 : 0));
      if (dealt <= 0) { continue; }
      other.vx += dir * (12.0 + this.pelicanSideCargoSpent * 5.0 + (this.pelicanSideUltimate ? 4.0 : 0.0));
      other.vy -= 5.0 + this.pelicanSideCargoSpent * 2.0 + (this.pelicanSideUltimate ? 2.0 : 0.0);
      if (this.pelicanSideCargoSpent >= Bird.PELICAN_CARGO_MAX || this.pelicanSideUltimate) {
        other.applyStun(this.pelicanSideUltimate ? 18 : 12);
      }
      let impact = this.pelicanSideCargoSpent >= Bird.PELICAN_CARGO_MAX || this.pelicanSideUltimate ? 7 : 5;
      this.game.hitstopFrames = Math.max(this.game.hitstopFrames, impact);
      this.game.shakeIntensity = Math.max(this.game.shakeIntensity, impact + 3);
      this.confirmSpecialHit(dealt, this.pelicanSideUltimate ? Color.GOLD : Color.web("#90CAF9"));
      this.game.match.sounds.playHitSound(dealt);
      this.emitPelicanCargoBurst(other.bodyCenterX(), other.bodyCenterY(), 18 + this.pelicanSideCargoSpent * 8 + (this.pelicanSideUltimate ? 10 : 0), this.pelicanSideUltimate ? Color.GOLD : Color.web("#90CAF9"));
    }
  }
  handlePelicanThermalSail() {
    if (this.pelicanUpTimer <= 0 && !this.pelicanKeelDiveActive) {
      return;
    }
    let totalFrames = this.pelicanUpUltimate ? Bird.PELICAN_UP_FRAMES + 10 : Bird.PELICAN_UP_FRAMES;
    let ascentFrames = this.pelicanUpUltimate ? Bird.PELICAN_UP_ULTIMATE_ASCENT_FRAMES : Bird.PELICAN_UP_ASCENT_FRAMES;
    let ascentFinished = this.pelicanUpTimer <= totalFrames - ascentFrames;
    if (!this.pelicanKeelDiveActive && ascentFinished) {
      this.beginPelicanKeelDive();
    }
    if (this.pelicanKeelDiveActive) {
      if (this.isInDockWater()) {
        this.resolvePelicanKeelDiveWaterImpact();
        return;
      }
      this.vy = Math.max(this.vy, this.pelicanUpUltimate ? 20.0 : 17.0);
      this.vx *= 0.96;
      if (this.isOnGround()) {
        this.resolvePelicanKeelDiveLanding();
      }
      return;
    }
    this.vy = Math.min(this.vy, -(this.pelicanUpUltimate ? 1.35 : 0.9));
    this.vx *= 0.94;
    if ((this.pelicanUpTimer & 3) === 0) {
      this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyCenterY() + 18.0 * this.sizeMultiplier, this.pelicanUpUltimate ? 4 : 3, this.pelicanUpUltimate ? Color.GOLD : Color.web("#B3E5FC"));
    }
  }
  beginPelicanKeelDive() {
    this.pelicanKeelDiveActive = true;
    this.plungeTimer = Math.max(this.plungeTimer, this.pelicanUpUltimate ? 28 : 20);
    this.vy = this.pelicanUpUltimate ? 20.0 : 17.0;
    this.vx *= 0.56;
    this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyCenterY(), this.pelicanUpUltimate ? 26 : 18, this.pelicanUpUltimate ? Color.GOLD : Color.web("#B0BEC5"));
  }
  resolvePelicanKeelDiveWaterImpact() {
    let waterSurfaceY = this.game.dockWaterSurfaceY();
    this.resolvePelicanKeelDiveLanding();
    this.y = waterSurfaceY - this.bodyHeight() * 0.78;
    this.vx *= 0.72;
    this.vy = -Math.max(Bird.DOCK_WATER_SURFACE_BREACH_BOOST, this.stats.jumpHeight * 0.88);
    this.canDoubleJump = true;
    this.emitPelicanCargoBurst(this.bodyCenterX(), waterSurfaceY, this.pelicanUpUltimate ? 34 : 24, this.pelicanUpUltimate ? Color.GOLD : Color.web("#81D4FA"));
  }
  resolvePelicanKeelDiveLanding() {
    let effectiveCargo = this.pelicanEffectiveCargo();
    let centerX = this.bodyCenterX();
    let centerY = this.bodyBottomY() - 6.0 * this.sizeMultiplier;
    let radius = (118.0 + effectiveCargo * 28.0 + (this.pelicanUpUltimate ? 32.0 : 0.0)) * this.sizeMultiplier;
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.pelicanUpHit.length) { continue; }
      if (this.pelicanUpHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.hypot(dx, dy) > radius + other.combatRadius()) { continue; }
      this.pelicanUpHit[other.playerIndex] = true;
      let dealt = this.applyTrackedSpecialDamage(other, 11 + effectiveCargo * 4 + (this.pelicanUpUltimate ? 5 : 0));
      if (dealt <= 0) { continue; }
      let safeDist = Math.max(1.0, Math.hypot(dx, dy));
      other.vx += dx / safeDist * (11.0 + effectiveCargo * 3.0 + (this.pelicanUpUltimate ? 3.0 : 0.0));
      other.vy -= 10.0 + effectiveCargo * 2.4 + (this.pelicanUpUltimate ? 3.0 : 0.0);
    }
    this.emitPelicanCargoBurst(centerX, centerY, 42 + effectiveCargo * 12 + (this.pelicanUpUltimate ? 24 : 0), this.pelicanUpUltimate ? Color.GOLD : Color.web("#90A4AE"));
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, this.pelicanUpUltimate ? 16 : 10);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, this.pelicanUpUltimate ? 8 : 5);
    this.pelicanKeelDiveActive = false;
    this.pelicanUpTimer = 0;
    this.plungeTimer = 0;
    this.game.recordPelicanPlungeAchievement(this);
  }
  handlePelicanBilgeCharge() {
    if (!this.pelicanDownCharging) {
      return;
    }
    let stillHolding = this.specialHeld() && this.blockPressed();
    if (stillHolding && this.pelicanDownHoldFrames < Bird.PELICAN_DOWN_HOLD_FRAMES) {
      this.pelicanDownHoldFrames++;
      this.attackAnimationTimer = Math.max(this.attackAnimationTimer, poseFrames(this, 4));
      this.vx *= this.isOnGround() ? 0.56 : 0.78;
      if ((this.pelicanDownHoldFrames & 3) === 0) {
        this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyCenterY() + 18.0 * this.sizeMultiplier, 3, this.pelicanDownUltimate ? Color.GOLD : Color.web("#FFCC80"));
      }
      if (this.pelicanDownHoldFrames < Bird.PELICAN_DOWN_HOLD_FRAMES) {
        return;
      }
    }
    let cargo = this.pelicanDownHoldFrames >= Bird.PELICAN_DOWN_HOLD_FRAMES ? Bird.PELICAN_CARGO_MAX : 1;
    this.loadPelicanCargo(cargo, this.pelicanDownUltimate);
    this.pelicanDownCharging = false;
    this.pelicanDownHoldFrames = 0;
    this.pelicanDownUltimate = false;
  }
  handlePelicanFullHold() {
    if (this.pelicanFullHoldTimer <= 0) {
      return;
    }
    this.pelicanFullHoldTimer--;
    if ((this.pelicanFullHoldTimer & 7) === 0) {
      this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyCenterY() + 10.0 * this.sizeMultiplier, 3, Color.GOLD);
    }
    if (this.pelicanFullHoldTimer === 0) {
      this.pelicanCargoCount = 0;
      this.emitPelicanCargoBurst(this.bodyCenterX(), this.bodyCenterY(), 20, Color.GOLD);
    }
  }
  releaseBatHang(...args) {
    if(args.length===0) return this.releaseBatHang0(...args);
    if(args.length===1) return this.releaseBatHang1(...args);
  }
  releaseBatHang0() {
    this.releaseBatHang(true);
  }
  releaseBatHang1(grantAmbush) {
    let wasHanging = this.batHanging;
    this.batHanging = false;
    this.batHangPlatform = null;
    this.batHangLockTimer = 0;
    this.batRehangCooldownTimer = Math.max(this.batRehangCooldownTimer, Bird.BAT_REHANG_COOLDOWN_FRAMES);
    if (wasHanging && grantAmbush && this.type === 'BAT') {
      this.batAmbushWindowTimer = Bird.BAT_AMBUSH_WINDOW_FRAMES;
    }
  }
  beginBatHang(hangable) {
    this.batHanging = true;
    this.batHangPlatform = hangable;
    this.batHangLockTimer = 14;
    this.batRehangCooldownTimer = 0;
    this.vx *= 0.35;
    this.vy = 0;
    this.attackAnimationTimer = poseFrames(this, 0, 'set');
    this.clearAerialAttackState();
    this.landingLagTimer = 0;
    this.y = hangable.y + hangable.h + 2;
    this.canDoubleJump = true;
    this.refreshAirDodge();
  }
  findBatHangablePlatform() {
    let best = null;
    let bestDist = Number.MAX_VALUE;
    let centerX = this.x + 40 * this.sizeMultiplier;
    for (let p of this.game.platforms) {
      if (p.w < Math.max(120.0, this.bodyWidth() + 20.0)) { continue; }
      if (centerX < p.x + 20 || centerX > p.x + p.w - 20) { continue; }
      let undersideY = p.y + p.h;
      let headY = this.y;
      let dy = Math.abs(headY - undersideY);
      if (dy <= 28) {
        if (dy < bestDist) {
          bestDist = dy;
          best = p;
        }
      }
    }
    return best;
  }
  handleEagleDiveImpact() {
    if (this.type !== 'EAGLE' && this.type !== 'FALCON') { return; }
    if (!this.eagleDiveActive) { return; }
    if (this.eagleDiveCountdown > 0 && !this.eagleAscentActive) { return; }
    if (this.type === 'FALCON') {
      this.handleFalconDiveImpact();
      return;
    }
    if (!this.eagleAscentActive) {
      if (this.vy < 18) { this.vy = 18; }
      this.vx *= 0.96;
      if (this.isOnGround()) {
        this.processDiveImpact();
        this.eagleAscentActive = true;
        this.eagleAscentFrames = 36;
        this.vy = -20;
        this.canDoubleJump = true;
      }
      return;
    }
    if (this.eagleAscentFrames > 0) { this.eagleAscentFrames--; }
    if (this.vy > -16 && this.eagleAscentFrames > 16) { this.vy = -16; }
    this.applyEagleAscentHits();
    if (this.eagleAscentFrames <= 0 || this.vy >= -1.0) {
      this.eagleDiveActive = false;
      this.eagleAscentActive = false;
    }
  }
  handleFalconDiveImpact() {
    let diagSpeed = Math.max(18, Math.max(Math.abs(this.vx), Math.abs(this.vy)));
    diagSpeed = Math.min(diagSpeed, 26);
    this.vy = diagSpeed;
    this.vx = (this.facingRight ? 1 : -1) * diagSpeed;
    this.applyFalconDiveSweetspotHits();
    if (this.isOnGround()) {
      this.processDiveImpact();
      this.eagleDiveActive = false;
      this.eagleAscentActive = false;
      this.diveTimer = 0;
      this.canDoubleJump = true;
    }
  }
  incomingDamageMultiplier() {
    let mult = 1.0;
    if (this.isCombatInvulnerable()) { return 0.0; }
    if (this.type === 'PELICAN') {
      mult *= 1.0 - this.pelicanEffectiveCargo() * 0.08;
    }
    mult *= RoadrunnerSpecials.incomingDamageMultiplier(this);
    mult *= this.incomingSizeDamageMultiplier();
    if (this.type === 'RAZORBILL' && this.razorbillCounterWhiffTimer > 0) { mult *= 1.3; }
    return mult;
  }
  combatSizeRatio() {
    let normalSize = (() => { switch (this.type) {
      case 'PELICAN': {
        return 1.2;
      }
      case 'GOOSE': {
        return 1.16;
      }
      case 'KIWI': {
        return 1.08;
      }
      default: {
        return 1.0;
      }
    } })();
    return clamp(this.sizeMultiplier / normalSize, Bird.MIN_SIZE_COMBAT_RATIO, Bird.MAX_SIZE_COMBAT_RATIO);
  }
  outgoingSizeDamageMultiplier() {
    return clamp(Math.pow(this.combatSizeRatio(), Bird.SIZE_COMBAT_EXPONENT), Bird.MIN_SIZE_COMBAT_MULTIPLIER, Bird.MAX_SIZE_COMBAT_MULTIPLIER);
  }
  incomingSizeDamageMultiplier() {
    return 1.0 / this.outgoingSizeDamageMultiplier();
  }
  outgoingSizeKnockbackMultiplier() {
    return clamp(Math.pow(this.combatSizeRatio(), Bird.SIZE_COMBAT_EXPONENT), Bird.MIN_SIZE_COMBAT_MULTIPLIER, Bird.MAX_SIZE_COMBAT_MULTIPLIER);
  }
  incomingSizeKnockbackMultiplier() {
    return 1.0 / this.outgoingSizeKnockbackMultiplier();
  }
  outgoingDamageMultiplier() {
    let mult = 1.0;
    if (this.type === 'PHOENIX' && this.phoenixRebornActive) { mult *= Bird.PHOENIX_REBORN_DAMAGE_SCALE; }
    if (this.type === 'PHOENIX' && this.phoenixRebirthNovaBuffTimer > 0) { mult *= 1.08; }
    if (this.type === 'PELICAN') { mult *= 1.0 + this.pelicanEffectiveCargo() * 0.06; }
    mult *= RoadrunnerSpecials.outgoingDamageMultiplier(this);
    mult *= this.outgoingSizeDamageMultiplier();
    return mult;
  }
  applyOpiumDrowsy(owner, ultimate) {
    if (owner === null || owner.playerIndex < 0 || owner.playerIndex >= this.game.players.length) {
      return;
    }
    this.opiumDrowsyOwnerIndex = owner.playerIndex;
    this.opiumDrowsyUltimate = this.opiumDrowsyUltimate || ultimate;
    this.opiumDrowsyTimer = Math.max(this.opiumDrowsyTimer, ultimate ? Bird.OPIUM_DROWSY_FRAMES + 48 : Bird.OPIUM_DROWSY_FRAMES);
  }
  applyHeisenBrittle(owner, ultimate) {
    if (owner === null || owner.playerIndex < 0 || owner.playerIndex >= this.game.players.length) {
      return;
    }
    this.heisenBrittleOwnerIndex = owner.playerIndex;
    this.heisenBrittleUltimate = this.heisenBrittleUltimate || ultimate;
    this.heisenBrittleTimer = Math.max(this.heisenBrittleTimer, ultimate ? Bird.HEISEN_ULTIMATE_FRAMES + 12 : Bird.HEISEN_BRITTLE_FRAMES);
    this.game.recordTrainingHeisenBrittleApplied(owner, this);
  }
  hasHeisenBrittleFrom(owner) {
    return owner !== null && this.heisenBrittleTimer > 0 && this.heisenBrittleOwnerIndex === owner.playerIndex;
  }
  clearHeisenBrittle() {
    this.heisenBrittleTimer = 0;
    this.heisenBrittleOwnerIndex = -1;
    this.heisenBrittleUltimate = false;
  }
  consumeHeisenBrittleBonusFrom(attacker) {
    if (!this.hasHeisenBrittleFrom(attacker)) {
      return 0.0;
    }
    let repeatableUltimateMark = attacker.type === 'HEISENBIRD' && attacker.heisenUltimateTimer > 0 && this.heisenBrittleUltimate;
    let bonus = repeatableUltimateMark ? 4.0 : 5.0;
    this.emitBrittleShatterParticles(repeatableUltimateMark ? 18 : 24);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, repeatableUltimateMark ? 4 : 5);
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, repeatableUltimateMark ? 7 : 8);
    this.game.match.sounds.playHeisenBrittleShatterSfx(repeatableUltimateMark);
    this.game.recordTrainingHeisenBrittleShatter(attacker, this);
    if (!repeatableUltimateMark) {
      this.clearHeisenBrittle();
    }
    return bonus;
  }
  emitBrittleShatterParticles(count) {
    for (let i = 0; i < this.scaledParticleCount(count); i++) {
      let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.4 + this.game.nextParticleRandom() * 4.4;
      this.game.particles.push(new Particle(this.bodyCenterX(), this.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed - 1.2, (this.heisenBrittleUltimate ? Color.GOLD : Color.web("#81D4FA")).deriveColor(0, 1, 1, 0.82)));
    }
  }
  handleHummingbirdNectarTraps() {
    if ((this.hummingNectarTraps.length === 0)) {
      return;
    }
    for (let it = iter(this.hummingNectarTraps); it.hasNext(); ) {
      let trap = it.next();
      trap.ageFrames++;
      trap.lifeFrames--;
      if (trap.lifeFrames <= 0 || this.health <= 0) {
        it.remove();
        continue;
      }
      if (!trap.landed) {
        trap.y += trap.vy;
        trap.vy += 0.74;
        if (trap.y >= trap.targetY) {
          trap.y = trap.targetY;
          trap.vy = 0.0;
          trap.landed = true;
          for (let i = 0; i < this.scaledParticleCount(trap.ultimate ? 18 : 12); i++) {
            let angle = this.game.nextParticleRandom() * Math.PI * 2.0;
            this.game.particles.push(new Particle(trap.x, trap.y - 8.0, Math.cos(angle) * (2.0 + this.game.nextParticleRandom() * 4.0), Math.sin(angle) * (1.5 + this.game.nextParticleRandom() * 3.0) - 1.5, (trap.ultimate ? Color.GOLD : Color.HOTPINK).deriveColor(0, 1, 1, 0.78)));
          }
        } else { if ((trap.ageFrames & 2) === 0) {
          this.game.particles.push(new Particle(trap.x + (this.game.nextParticleRandom() - 0.5) * 12.0, trap.y, (this.game.nextParticleRandom() - 0.5), 0.8 + this.game.nextParticleRandom() * 1.2, (trap.ultimate ? Color.web("#FFF176") : Color.web("#F8BBD0")).deriveColor(0, 1, 1, 0.58)));
        } }
        continue;
      }
      for (let i = 0; i < trap.hitCooldown.length; i++) {
        if (trap.hitCooldown[i] > 0) {
          trap.hitCooldown[i]--;
        }
      }
      if ((trap.ageFrames & 7) === 0) {
        this.game.particles.push(new Particle(trap.x + (this.game.nextParticleRandom() - 0.5) * 58.0, trap.y - 8.0 - this.game.nextParticleRandom() * 18.0, (this.game.nextParticleRandom() - 0.5), -0.6 - this.game.nextParticleRandom() * 1.8, (trap.ultimate ? Color.GOLD : Color.HOTPINK).deriveColor(0, 1, 1, 0.54)));
      }
      let radius = trap.ultimate ? 96.0 : 78.0;
      for (let other of this.game.players) {
        if (!this.canDamageTarget(other)) { continue; }
        if (other.playerIndex < 0 || other.playerIndex >= trap.hitCooldown.length) { continue; }
        let dx = other.bodyCenterX() - trap.x;
        if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
        let feetDistance = Math.abs(other.bodyBottomY() - trap.y);
        let steppingInTrap = feetDistance <= 36.0 + other.combatHalfHeight() * 0.25 || (other.bodyCenterY() > trap.y - 66.0 && other.bodyCenterY() < trap.y + 22.0);
        if (!steppingInTrap) { continue; }
        other.applyHummingbirdNectarCoating(this, trap.ultimate);
        if (trap.hitCooldown[other.playerIndex] > 0) {
          continue;
        }
        trap.hitCooldown[other.playerIndex] = trap.ultimate ? 10 : 14;
        for (let i = 0; i < this.scaledParticleCount(trap.ultimate ? 8 : 5); i++) {
          this.game.particles.push(new Particle(other.bodyCenterX() + (this.game.nextParticleRandom() - 0.5) * 24.0, trap.y - 10.0 + (this.game.nextParticleRandom() - 0.5) * 10.0, (this.game.nextParticleRandom() - 0.5) * 2.0, -1.0 - this.game.nextParticleRandom() * 2.2, Color.web("#F06292").deriveColor(0, 1, 1, 0.78)));
        }
      }
    }
  }
  handleTitmouseSeedStashes() {
    TitmouseSpecials.handleSeedStashes(this);
  }
  applyTitmouseMark(owner, ultimate) {
    if (owner === null || owner.playerIndex < 0 || owner.playerIndex >= this.game.players.length) {
      return;
    }
    this.titmouseMarkedOwnerIndex = owner.playerIndex;
    this.titmouseMarkedUltimate = this.titmouseMarkedUltimate || ultimate;
    this.titmouseMarkedTimer = Math.max(this.titmouseMarkedTimer, ultimate ? Bird.TITMOUSE_MARK_FRAMES + 80 : Bird.TITMOUSE_MARK_FRAMES);
  }
  isTitmouseMarkedBy(owner) {
    return owner !== null && this.titmouseMarkedTimer > 0 && this.titmouseMarkedOwnerIndex === owner.playerIndex;
  }
  applyHummingbirdNectarCoating(owner, ultimate) {
    if (owner === null || owner.playerIndex < 0 || owner.playerIndex >= this.game.players.length) {
      return;
    }
    this.hummingNectarCoatedOwnerIndex = owner.playerIndex;
    this.hummingNectarCoatedUltimate = this.hummingNectarCoatedUltimate || ultimate;
    this.hummingNectarCoatedTimer = Math.max(this.hummingNectarCoatedTimer, ultimate ? Bird.HUMMING_NECTAR_COATED_FRAMES + 30 : Bird.HUMMING_NECTAR_COATED_FRAMES);
    this.hummingNectarCoatedDamageCooldown = Math.min(this.hummingNectarCoatedDamageCooldown, 4);
  }
  handleHummingbirdNectarCoating() {
    if (this.hummingNectarCoatedTimer <= 0 || this.health <= 0) {
      return;
    }
    if ((this.hummingNectarCoatedTimer & 5) === 0) {
      this.game.particles.push(new Particle(this.bodyCenterX() + (this.game.nextParticleRandom() - 0.5) * this.bodyWidth() * 0.86, this.bodyCenterY() + (this.game.nextParticleRandom() - 0.5) * this.bodyHeight() * 0.72, (this.game.nextParticleRandom() - 0.5) * 1.4, -0.5 - this.game.nextParticleRandom() * 1.2, Color.web("#F8BBD0").deriveColor(0, 1, 1, 0.68)));
    }
    if (this.hummingNectarCoatedDamageCooldown > 0) {
      return;
    }
    let owner = this.hummingNectarCoatedOwnerIndex >= 0 && this.hummingNectarCoatedOwnerIndex < this.game.players.length ? this.game.players[this.hummingNectarCoatedOwnerIndex] : null;
    if (owner === null || owner.health <= 0 || !this.game.canDamage(owner, this)) {
      this.hummingNectarCoatedDamageCooldown = Bird.HUMMING_NECTAR_COATED_DAMAGE_COOLDOWN;
      return;
    }
    let oldHealth = this.health;
    let dealt = Math.trunc(owner.applyUnshieldedDamageTo(this, this.hummingNectarCoatedUltimate ? 2 : 1));
    if (dealt > 0) {
      this.game.damageDealt[owner.playerIndex] += dealt;
      if (this.health <= 0 && oldHealth > 0) {
        this.game.eliminations[owner.playerIndex]++;
      }
    }
    this.hummingNectarCoatedDamageCooldown = this.hummingNectarCoatedUltimate ? Bird.HUMMING_NECTAR_COATED_DAMAGE_COOLDOWN - 4 : Bird.HUMMING_NECTAR_COATED_DAMAGE_COOLDOWN;
  }
  handleTurkeyStuffedEffect() {
    if (this.turkeyStuffedTimer <= 0 || this.health <= 0) {
      return;
    }
    this.vx *= this.turkeyStuffedUltimate ? 0.8 : 0.86;
    if (this.vy > 0.0) {
      this.vy *= this.turkeyStuffedUltimate ? 0.88 : 0.92;
    } else {
      this.vy *= this.turkeyStuffedUltimate ? 0.94 : 0.97;
    }
    if ((this.turkeyStuffedTimer & 7) === 0) {
      let crumb = this.turkeyStuffedUltimate ? Color.GOLD : Color.web("#FFCC80");
      this.game.particles.push(new Particle(this.bodyCenterX() + (this.game.nextParticleRandom() - 0.5) * this.bodyWidth() * 0.78, this.bodyCenterY() + (this.game.nextParticleRandom() - 0.5) * this.bodyHeight() * 0.52, (this.game.nextParticleRandom() - 0.5) * 1.2, -0.4 - this.game.nextParticleRandom(), crumb.deriveColor(0, 1, 1, 0.62)));
    }
  }
  applyTurkeyStuffing(owner, ultimate) {
    if (owner === null || owner.playerIndex < 0 || owner.playerIndex >= this.game.players.length) {
      return;
    }
    this.turkeyStuffedOwnerIndex = owner.playerIndex;
    this.turkeyStuffedUltimate = this.turkeyStuffedUltimate || ultimate;
    this.turkeyStuffedTimer = Math.max(this.turkeyStuffedTimer, ultimate ? Bird.TURKEY_STUFFED_FRAMES + 35 : Bird.TURKEY_STUFFED_FRAMES);
  }
  handleTurkeyFeastTraps() {
    if ((this.turkeyFeastTraps.length === 0)) {
      return;
    }
    for (let it = iter(this.turkeyFeastTraps); it.hasNext(); ) {
      let trap = it.next();
      trap.ageFrames++;
      trap.lifeFrames--;
      if (trap.lifeFrames <= 0 || this.health <= 0) {
        it.remove();
        continue;
      }
      for (let i = 0; i < trap.hitCooldown.length; i++) {
        if (trap.hitCooldown[i] > 0) {
          trap.hitCooldown[i]--;
        }
      }
      if ((trap.ageFrames & 15) === 0) {
        this.game.particles.push(new Particle(trap.x + (this.game.nextParticleRandom() - 0.5) * 48.0, trap.y - 12.0, (this.game.nextParticleRandom() - 0.5) * 0.8, -0.6 - this.game.nextParticleRandom() * 1.2, (trap.ultimate ? Color.GOLD : Color.web("#FFCC80")).deriveColor(0, 1, 1, 0.48)));
      }
      let radius = trap.ultimate ? 92.0 : 74.0;
      for (let other of this.game.players) {
        if (!this.canDamageTarget(other)) { continue; }
        if (other.playerIndex < 0 || other.playerIndex >= trap.hitCooldown.length) { continue; }
        let dx = other.bodyCenterX() - trap.x;
        if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
        let feetDistance = Math.abs(other.bodyBottomY() - trap.y);
        let steppingInTrap = feetDistance <= 34.0 + other.combatHalfHeight() * 0.22 || (other.bodyCenterY() > trap.y - 58.0 && other.bodyCenterY() < trap.y + 20.0);
        if (!steppingInTrap) { continue; }
        other.applyTurkeyStuffing(this, trap.ultimate);
        other.vx *= trap.ultimate ? 0.55 : 0.68;
        other.vy *= trap.ultimate ? 0.76 : 0.84;
        if (trap.hitCooldown[other.playerIndex] > 0) {
          continue;
        }
        trap.hitCooldown[other.playerIndex] = trap.ultimate ? 12 : 16;
        for (let i = 0; i < this.scaledParticleCount(trap.ultimate ? 10 : 7); i++) {
          this.game.particles.push(new Particle(other.bodyCenterX() + (this.game.nextParticleRandom() - 0.5) * 28.0, trap.y - 8.0 + (this.game.nextParticleRandom() - 0.5) * 10.0, (this.game.nextParticleRandom() - 0.5) * 2.4, -1.0 - this.game.nextParticleRandom() * 2.4, (trap.ultimate ? Color.GOLD : Color.web("#FFB74D")).deriveColor(0, 1, 1, 0.78)));
        }
      }
    }
  }
  handlePhoenixAfterburn() {
    if (this.type === 'PHOENIX' && this.phoenixAfterburnTimer > 0) {
      this.phoenixAfterburnTimer = 0;
      Arrays.fill(this.phoenixAfterburnHitCooldown, 0);
    }
  }
  attackPenguinSnowForts(attackCenterX, attackCenterY, range, verticalRange, dmg) {
    PenguinSpecials.attackSnowForts(this, attackCenterX, attackCenterY, range, verticalRange, dmg);
  }
  attackGrinchhawkPresents(attackCenterX, attackCenterY, range, verticalRange) {
    for (let candidate of this.game.players) {
      if (candidate === null || candidate.grinchPresent === null) { continue; }
      let present = candidate.grinchPresent;
      let presentHalfWidth = (present.ultimate ? 42.0 : 34.0) * candidate.sizeMultiplier;
      let presentHalfHeight = (present.ultimate ? 36.0 : 30.0) * candidate.sizeMultiplier;
      let presentCenterY = present.y - presentHalfHeight;
      if (!this.overlapsAttackArea(present.x, presentCenterY, presentHalfWidth, presentHalfHeight, attackCenterX, attackCenterY, range, verticalRange)) {
        continue;
      }
      candidate.explodeGrinchhawkPresent(present);
    }
  }
  applyEagleAscentHits() {
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.eagleAscentHit.length) { continue; }
      if (this.eagleAscentHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - this.bodyCenterX();
      let dy = other.bodyCenterY() - this.bodyCenterY();
      if (Math.abs(dx) < 120 + other.combatHalfWidth() && Math.abs(dy) < 115 + other.combatHalfHeight()) {
        let dmg = 4 + this.random.nextInt(4);
        let oldHealth = other.health;
        let dealt = Math.trunc(this.applyDamageTo(other, dmg));
        this.game.damageDealt[this.playerIndex] += dealt;
        if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
        other.vx += (dx >= 0 ? 1 : -1) * 4;
        other.vy -= 5;
        this.eagleAscentHit[other.playerIndex] = true;
        this.game.match.addToKillFeed(this.shortName() + " ASCENT-SLASHED " + other.shortName() + "! -" + dmg + " HP");
        for (let i = 0; i < 22; i++) {
          let angle = -Math.PI / 2 + (this.game.nextParticleRandom() - 0.5) * 1.2;
          this.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(angle) * (6 + this.game.nextParticleRandom() * 8), Math.sin(angle) * (10 + this.game.nextParticleRandom() * 12), Color.GOLD.brighter()));
        }
      }
    }
  }
  applyFalconDiveSweetspotHits() {
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= this.eagleAscentHit.length) { continue; }
      if (this.eagleAscentHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - this.bodyCenterX();
      let dy = other.bodyCenterY() - this.bodyCenterY();
      if (this.facingRight && dx < -12) { continue; }
      if (!this.facingRight && dx > 12) { continue; }
      if (Math.abs(dx) > 95 + other.combatHalfWidth() || Math.abs(dy) > 80 + other.combatHalfHeight()) { continue; }
      let dist = Math.hypot(dx, dy);
      let sweetspot = dist < 46;
      let base = sweetspot ? 15 : 8;
      let dmg = Math.max(4, Math.trunc(Math.round(base * this.powerMultiplier)));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      let kb = sweetspot ? 8 : 5;
      other.vx += (dx >= 0 ? 1 : -1) * kb;
      other.vy -= sweetspot ? 7 : 4;
      this.eagleAscentHit[other.playerIndex] = true;
      let attacker = this.shortName();
      let victim = other.shortName();
      if (sweetspot) {
        this.game.match.addToKillFeed(attacker + " SWEETSPOTTED " + victim + "! -" + dealt + " HP");
      } else {
        this.game.match.addToKillFeed(attacker + " clipped " + victim + " with dive talons! -" + dealt + " HP");
      }
      this.game.shakeIntensity = Math.max(this.game.shakeIntensity, sweetspot ? 20 : 11);
      this.game.hitstopFrames = Math.max(this.game.hitstopFrames, sweetspot ? 10 : 6);
      let spark = sweetspot ? Color.web("#FFE082") : Color.web("#FF7043");
      for (let i = 0; i < (sweetspot ? 24 : 14); i++) {
        let angle = this.game.nextParticleRandom() * Math.PI * 2;
        this.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(angle) * (4 + this.game.nextParticleRandom() * 8), Math.sin(angle) * (4 + this.game.nextParticleRandom() * 8) - 3, spark));
      }
    }
  }
  processDiveImpact() {
    if (this.type === 'FALCON') {
      this.processFalconDiveImpact();
      return;
    }
    this.game.shakeIntensity = 24;
    this.game.hitstopFrames = 14;
    this.game.match.addToKillFeed("KABOOM! " + this.shortName() + " slams the ground!");
    Arrays.fill(this.eagleAscentHit, false);
    for (let i = 0; i < 140; i++) {
      let angle = i / 300.0 * Math.PI * 2;
      let speed = 7 + this.game.nextParticleRandom() * 14;
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed - 6;
      let c = this.game.nextParticleRandom() < 0.5 ? Color.ORANGERED : Color.YELLOW.brighter();
      this.game.particles.push(new Particle(this.x + 40, this.y + 70, vx, vy, c));
    }
    for (let i = 0; i < 10; i++) {
      let offset = (this.game.nextParticleRandom() - 0.5) * 520;
      for (let j = 0; j < 9; j++) {
        this.game.particles.push(new Particle(this.x + 40 + offset + j * 10, 2400 + j * 10, (this.game.nextParticleRandom() - 0.5) * 14, -4 - this.game.nextParticleRandom() * 9, Color.SADDLEBROWN.darker()));
      }
    }
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - this.bodyCenterX();
      let dy = other.bodyCenterY() - (this.y + 70);
      let dist = Math.hypot(dx, dy);
      if (dist < 300 + other.combatRadius()) {
        let dmg = Math.trunc((12 * (1.0 - dist / 420.0)));
        if (dmg < 3) { dmg = 3; }
        let oldHealth = other.health;
        let dealt = Math.trunc(this.applyDamageTo(other, dmg));
        this.game.damageDealt[this.playerIndex] += dealt;
        if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
        let safeDist = Math.max(0.001, dist);
        other.vx += dx / safeDist * 10;
        other.vy -= 8;
        let intensity = dmg >= 25 ? "DEVASTATED" : dmg >= 18 ? "BLASTED" : "SMASHED";
        this.game.match.addToKillFeed(this.shortName() + " " + intensity + " " + other.shortName() + "! -" + dmg + " HP");
        if (dmg > 8) {
          for (let k = 0; k < 24; k++) {
            let angle = this.game.nextParticleRandom() * Math.PI * 2;
            this.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(angle) * (6 + this.game.nextParticleRandom() * 11), Math.sin(angle) * (6 + this.game.nextParticleRandom() * 11) - 6, Color.CRIMSON.brighter()));
          }
        }
      }
    }
  }
  processFalconDiveImpact() {
    this.game.shakeIntensity = Math.max(this.game.shakeIntensity, 16);
    this.game.hitstopFrames = Math.max(this.game.hitstopFrames, 10);
    this.game.match.addToKillFeed(this.shortName() + " lands a precision strike!");
    Arrays.fill(this.eagleAscentHit, false);
    for (let i = 0; i < 88; i++) {
      let angle = i / 180.0 * Math.PI * 2;
      let speed = 6 + this.game.nextParticleRandom() * 10;
      let c = this.game.nextParticleRandom() < 0.5 ? Color.web("#FF7043") : Color.web("#FFE082");
      this.game.particles.push(new Particle(this.x + 40, this.y + 68, Math.cos(angle) * speed, Math.sin(angle) * speed - 4.5, c));
    }
    for (let other of this.game.players) {
      if (!this.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - this.bodyCenterX();
      let dy = other.bodyCenterY() - (this.y + 70);
      let dist = Math.hypot(dx, dy);
      if (dist > 230 + other.combatRadius()) { continue; }
      let sweetspot = dist < 95;
      let base = sweetspot ? 13 : (dist < 170 ? 7 : 4);
      let dmg = Math.max(3, Math.trunc(Math.round(base * this.powerMultiplier)));
      let oldHealth = other.health;
      let dealt = Math.trunc(this.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      this.game.damageDealt[this.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { this.game.eliminations[this.playerIndex]++; }
      let safeDist = Math.max(0.001, dist);
      other.vx += dx / safeDist * (sweetspot ? 8 : 5);
      other.vy -= sweetspot ? 6 : 4;
      let victim = other.shortName();
      if (sweetspot) {
        this.game.match.addToKillFeed(this.shortName() + " SWEETSPOT DOVE " + victim + "! -" + dealt + " HP");
      } else {
        this.game.match.addToKillFeed(this.shortName() + " tagged " + victim + " on impact! -" + dealt + " HP");
      }
    }
  }
  handleVultureFeast() {
    if (this.type === 'VULTURE' && this.health > 0) {
      for (let b of this.game.players) {
        if (b !== null && b !== this && b.health <= 0 && b.y > 1080 + 50 && b.y <= 1080 + 100) {
          this.heal(4);
          this.game.match.addToKillFeed(this.shortName() + " FEASTS! +4 HP");
          for (let i = 0; i < 15; i++) {
            let angle = this.game.nextParticleRandom() * Math.PI * 2;
            this.game.particles.push(new Particle(b.x + 40, b.y + 40, Math.cos(angle) * 4, Math.sin(angle) * 4 - 3, Color.DARKRED));
          }
        }
      }
    }
  }
  raptorEggVolleyActive() {
    for (let active of this.raptorEggActive) {
      if (active) {
        return true;
      }
    }
    return false;
  }
  phoenixSpecialPhase(timer, totalFrames) {
    if (timer <= 0 || totalFrames <= 0) {
      return 0.0;
    }
    return clamp(1.0 - ((timer - 1.0) / totalFrames), 0.0, 1.0);
  }
  tickKitTimers(gameSpeed, cooldownTicks) {
    this.roadrunnerSandstormTimer = Math.max(0, Math.trunc((this.roadrunnerSandstormTimer - gameSpeed)));
    this.roadrunnerSandGustTimer = Math.max(0, Math.trunc((this.roadrunnerSandGustTimer - gameSpeed)));
    this.roadrunnerMomentumFxTimer = Math.max(0, Math.trunc((this.roadrunnerMomentumFxTimer - gameSpeed)));
    this.roadrunnerBeepBurstTimer = Math.max(0, Math.trunc((this.roadrunnerBeepBurstTimer - gameSpeed)));
    this.roadrunnerBeepReuseTimer = Math.max(0, Math.trunc((this.roadrunnerBeepReuseTimer - gameSpeed)));
    this.roadrunnerRicochetTimer = Math.max(0, Math.trunc((this.roadrunnerRicochetTimer - gameSpeed)));
    this.roadrunnerRicochetReuseTimer = Math.max(0, Math.trunc((this.roadrunnerRicochetReuseTimer - gameSpeed)));
    this.roadrunnerDustDevilTimer = Math.max(0, Math.trunc((this.roadrunnerDustDevilTimer - gameSpeed)));
    this.roadrunnerPaintedRoadReuseTimer = Math.max(0, Math.trunc((this.roadrunnerPaintedRoadReuseTimer - gameSpeed)));
    this.roadrunnerRoadBoostTimer = Math.max(0, Math.trunc((this.roadrunnerRoadBoostTimer - gameSpeed)));
    this.roadrunnerSlipTimer = Math.max(0, Math.trunc((this.roadrunnerSlipTimer - gameSpeed)));
    this.roadrunnerRedlineTimer = Math.max(0, Math.trunc((this.roadrunnerRedlineTimer - gameSpeed)));
    this.roadrunnerRedlineRecoveryTimer = Math.max(0, Math.trunc((this.roadrunnerRedlineRecoveryTimer - gameSpeed)));
    this.pigeonFeatherBurstTimer = Math.max(0, Math.trunc((this.pigeonFeatherBurstTimer - gameSpeed)));
    this.pigeonRushTimer = Math.max(0, Math.trunc((this.pigeonRushTimer - gameSpeed)));
    this.pigeonFlutterTimer = Math.max(0, Math.trunc((this.pigeonFlutterTimer - gameSpeed)));
    this.pigeonScavengeTimer = Math.max(0, Math.trunc((this.pigeonScavengeTimer - gameSpeed)));
    this.pigeonCoronationTimer = Math.max(0, Math.trunc((this.pigeonCoronationTimer - gameSpeed)));
    for (let i = 0; i < this.pigeonCoronationTickCooldown.length; i++) {
      this.pigeonCoronationTickCooldown[i] = Math.max(0, Math.trunc((this.pigeonCoronationTickCooldown[i] - gameSpeed)));
    }
    this.razorbillStormTimer = Math.max(0, Math.trunc((this.razorbillStormTimer - gameSpeed)));
    this.razorbillStormReuseTimer = Math.max(0, Math.trunc((this.razorbillStormReuseTimer - gameSpeed)));
    this.razorbillSideReuseTimer = Math.max(0, Math.trunc((this.razorbillSideReuseTimer - gameSpeed)));
    this.razorbillShearTimer = Math.max(0, Math.trunc((this.razorbillShearTimer - gameSpeed)));
    this.razorbillCounterTimer = Math.max(0, Math.trunc((this.razorbillCounterTimer - gameSpeed)));
    this.razorbillCounterReuseTimer = Math.max(0, Math.trunc((this.razorbillCounterReuseTimer - gameSpeed)));
    this.razorbillCounterWhiffTimer = Math.max(0, Math.trunc((this.razorbillCounterWhiffTimer - gameSpeed)));
    this.razorbillCounterBurstTimer = Math.max(0, Math.trunc((this.razorbillCounterBurstTimer - gameSpeed)));
    this.razorbillGuillotineTimer = Math.max(0, Math.trunc((this.razorbillGuillotineTimer - gameSpeed)));
    this.razorbillGuillotineWakeTimer = Math.max(0, Math.trunc((this.razorbillGuillotineWakeTimer - gameSpeed)));
    for (let i = 0; i < this.razorbillStormHitCooldown.length; i++) {
      this.razorbillStormHitCooldown[i] = Math.max(0, Math.trunc((this.razorbillStormHitCooldown[i] - gameSpeed)));
    }
    for (let i = 0; i < this.razorbillGuillotineHitCooldown.length; i++) {
      this.razorbillGuillotineHitCooldown[i] = Math.max(0, Math.trunc((this.razorbillGuillotineHitCooldown[i] - gameSpeed)));
    }
    for (let i = 0; i < this.razorbillGuillotineWakeHitCooldown.length; i++) {
      this.razorbillGuillotineWakeHitCooldown[i] = Math.max(0, Math.trunc((this.razorbillGuillotineWakeHitCooldown[i] - gameSpeed)));
    }
    this.carrionSwarmTimer = Math.max(0, Math.trunc((this.carrionSwarmTimer - gameSpeed)));
    this.vultureNeutralReuseTimer = Math.max(0, Math.trunc((this.vultureNeutralReuseTimer - gameSpeed)));
    this.updateVultureCrowTicks(gameSpeed);
    this.vultureSideReuseTimer = Math.max(0, Math.trunc((this.vultureSideReuseTimer - gameSpeed)));
    this.vultureDownReuseTimer = Math.max(0, Math.trunc((this.vultureDownReuseTimer - gameSpeed)));
    for (let i = 0; i < this.vultureThermalHitCooldown.length; i++) {
      this.vultureThermalHitCooldown[i] = Math.max(0, Math.trunc((this.vultureThermalHitCooldown[i] - gameSpeed)));
    }
    this.phoenixNeutralReuseTimer = Math.max(0, Math.trunc((this.phoenixNeutralReuseTimer - gameSpeed)));
    this.phoenixBurstFxTimer = Math.max(0, Math.trunc((this.phoenixBurstFxTimer - gameSpeed)));
    this.phoenixCastLockTimer = Math.max(0, Math.trunc((this.phoenixCastLockTimer - gameSpeed)));
    this.phoenixFireballReuseTimer = Math.max(0, Math.trunc((this.phoenixFireballReuseTimer - gameSpeed)));
    this.phoenixLavaReuseTimer = Math.max(0, Math.trunc((this.phoenixLavaReuseTimer - gameSpeed)));
    this.phoenixFireballTimer = Math.max(0, Math.trunc((this.phoenixFireballTimer - gameSpeed)));
    this.phoenixFireballFizzleTimer = Math.max(0, Math.trunc((this.phoenixFireballFizzleTimer - gameSpeed)));
    this.phoenixAirSideAimPoseTimer = Math.max(0, Math.trunc((this.phoenixAirSideAimPoseTimer - gameSpeed)));
    this.phoenixAirSideLandingPrimeTimer = Math.max(0, Math.trunc((this.phoenixAirSideLandingPrimeTimer - gameSpeed)));
    this.phoenixAirSideLandingFxTimer = Math.max(0, Math.trunc((this.phoenixAirSideLandingFxTimer - gameSpeed)));
    this.phoenixSpiralTimer = Math.max(0, Math.trunc((this.phoenixSpiralTimer - gameSpeed)));
    this.phoenixLavaTimer = Math.max(0, Math.trunc((this.phoenixLavaTimer - gameSpeed)));
    this.raptorCryTimer = Math.max(0, Math.trunc((this.raptorCryTimer - gameSpeed)));
    this.raptorRushTimer = Math.max(0, Math.trunc((this.raptorRushTimer - gameSpeed)));
    this.raptorClimbTimer = Math.max(0, Math.trunc((this.raptorClimbTimer - gameSpeed)));
    this.raptorCryReuseTimer = Math.max(0, Math.trunc((this.raptorCryReuseTimer - gameSpeed)));
    this.raptorRushReuseTimer = Math.max(0, Math.trunc((this.raptorRushReuseTimer - gameSpeed)));
    this.speedBoostTimer = Math.max(0, Math.trunc((this.speedBoostTimer - gameSpeed)));
    this.hoverRegenTimer = Math.max(0, Math.trunc((this.hoverRegenTimer - gameSpeed)));
    this.penguinIceFxTimer = Math.max(0, this.penguinIceFxTimer - gameSpeed);
    this.penguinDashDamageTimer = Math.max(0, Math.trunc((this.penguinDashDamageTimer - gameSpeed)));
    this.penguinBellySlideTimer = Math.max(0, Math.trunc((this.penguinBellySlideTimer - gameSpeed)));
    this.penguinBellyReuseTimer = Math.max(0, Math.trunc((this.penguinBellyReuseTimer - gameSpeed)));
    this.penguinIcebergReuseTimer = Math.max(0, Math.trunc((this.penguinIcebergReuseTimer - gameSpeed)));
    this.penguinRocketTimer = Math.max(0, Math.trunc((this.penguinRocketTimer - gameSpeed)));
    this.penguinFlopTimer = Math.max(0, Math.trunc((this.penguinFlopTimer - gameSpeed)));
    this.penguinSnowFortReuseTimer = Math.max(0, Math.trunc((this.penguinSnowFortReuseTimer - gameSpeed)));
    this.penguinFortGuardFxTimer = Math.max(0, Math.trunc((this.penguinFortGuardFxTimer - gameSpeed)));
    this.shoebillStareFxTimer = Math.max(0, Math.trunc((this.shoebillStareFxTimer - gameSpeed)));
    this.shoebillStareReuseTimer = Math.max(0, Math.trunc((this.shoebillStareReuseTimer - gameSpeed)));
    this.shoebillThrustTimer = Math.max(0, Math.trunc((this.shoebillThrustTimer - gameSpeed)));
    this.shoebillThrustReuseTimer = Math.max(0, Math.trunc((this.shoebillThrustReuseTimer - gameSpeed)));
    this.shoebillMarshLiftTimer = Math.max(0, Math.trunc((this.shoebillMarshLiftTimer - gameSpeed)));
    this.shoebillStatueTimer = Math.max(0, Math.trunc((this.shoebillStatueTimer - gameSpeed)));
    this.shoebillStatueReuseTimer = Math.max(0, Math.trunc((this.shoebillStatueReuseTimer - gameSpeed)));
    this.shoebillCounterBurstTimer = Math.max(0, Math.trunc((this.shoebillCounterBurstTimer - gameSpeed)));
    this.shoebillFinalStillnessTimer = Math.max(0, Math.trunc((this.shoebillFinalStillnessTimer - gameSpeed)));
    this.hummingFrenzyTimer = Math.max(0, Math.trunc((this.hummingFrenzyTimer - gameSpeed)));
    this.hummingNeedleComboTimer = Math.max(0, Math.trunc((this.hummingNeedleComboTimer - gameSpeed)));
    this.hummingNeedleHitTimer = Math.max(0, Math.trunc((this.hummingNeedleHitTimer - gameSpeed)));
    this.hummingNeedleReuseTimer = Math.max(0, Math.trunc((this.hummingNeedleReuseTimer - gameSpeed)));
    this.hummingFlashSipTimer = Math.max(0, Math.trunc((this.hummingFlashSipTimer - gameSpeed)));
    this.hummingFlashSipReuseTimer = Math.max(0, Math.trunc((this.hummingFlashSipReuseTimer - gameSpeed)));
    this.hummingHoverBurstTimer = Math.max(0, Math.trunc((this.hummingHoverBurstTimer - gameSpeed)));
    this.hummingHoverBurstReuseTimer = Math.max(0, Math.trunc((this.hummingHoverBurstReuseTimer - gameSpeed)));
    this.hummingNectarTrapReuseTimer = Math.max(0, Math.trunc((this.hummingNectarTrapReuseTimer - gameSpeed)));
    this.titmouseScoldTimer = Math.max(0, Math.trunc((this.titmouseScoldTimer - gameSpeed)));
    this.titmouseScoldReuseTimer = Math.max(0, Math.trunc((this.titmouseScoldReuseTimer - gameSpeed)));
    this.titmouseBarkskipTimer = Math.max(0, Math.trunc((this.titmouseBarkskipTimer - gameSpeed)));
    this.titmouseBarkskipReuseTimer = Math.max(0, Math.trunc((this.titmouseBarkskipReuseTimer - gameSpeed)));
    this.titmouseVaultTimer = Math.max(0, Math.trunc((this.titmouseVaultTimer - gameSpeed)));
    this.titmouseVaultReuseTimer = Math.max(0, Math.trunc((this.titmouseVaultReuseTimer - gameSpeed)));
    this.titmouseStashReuseTimer = Math.max(0, Math.trunc((this.titmouseStashReuseTimer - gameSpeed)));
    this.titmouseMobbingTimer = Math.max(0, Math.trunc((this.titmouseMobbingTimer - gameSpeed)));
    this.titmouseMarkedTimer = Math.max(0, Math.trunc((this.titmouseMarkedTimer - gameSpeed)));
    this.pelicanNeutralTimer = Math.max(0, Math.trunc((this.pelicanNeutralTimer - gameSpeed)));
    this.pelicanNeutralReuseTimer = Math.max(0, Math.trunc((this.pelicanNeutralReuseTimer - gameSpeed)));
    this.pelicanSideTimer = Math.max(0, Math.trunc((this.pelicanSideTimer - gameSpeed)));
    this.pelicanSideReuseTimer = Math.max(0, Math.trunc((this.pelicanSideReuseTimer - gameSpeed)));
    this.pelicanUpTimer = Math.max(0, Math.trunc((this.pelicanUpTimer - gameSpeed)));
    this.pelicanDownReuseTimer = Math.max(0, Math.trunc((this.pelicanDownReuseTimer - gameSpeed)));
    this.pelicanBilgeFxTimer = Math.max(0, Math.trunc((this.pelicanBilgeFxTimer - gameSpeed)));
    this.turkeyGobbleTimer = Math.max(0, Math.trunc((this.turkeyGobbleTimer - gameSpeed)));
    this.turkeyGobbleReuseTimer = Math.max(0, Math.trunc((this.turkeyGobbleReuseTimer - gameSpeed)));
    this.turkeyGobbleArmorTimer = Math.max(0, Math.trunc((this.turkeyGobbleArmorTimer - gameSpeed)));
    this.turkeyStampedeTimer = Math.max(0, Math.trunc((this.turkeyStampedeTimer - gameSpeed)));
    this.turkeyStampedeReuseTimer = Math.max(0, Math.trunc((this.turkeyStampedeReuseTimer - gameSpeed)));
    this.turkeyPanicFlapTimer = Math.max(0, Math.trunc((this.turkeyPanicFlapTimer - gameSpeed)));
    this.turkeyPanicFlapReuseTimer = Math.max(0, Math.trunc((this.turkeyPanicFlapReuseTimer - gameSpeed)));
    this.turkeyFeastTrapReuseTimer = Math.max(0, Math.trunc((this.turkeyFeastTrapReuseTimer - gameSpeed)));
    this.turkeyStuffedTimer = Math.max(0, Math.trunc((this.turkeyStuffedTimer - gameSpeed)));
    this.turkeyHarvestTribunalTimer = Math.max(0, Math.trunc((this.turkeyHarvestTribunalTimer - gameSpeed)));
    this.roosterNeutralReuseTimer = Math.max(0, Math.trunc((this.roosterNeutralReuseTimer - gameSpeed)));
    this.roosterSideReuseTimer = Math.max(0, Math.trunc((this.roosterSideReuseTimer - gameSpeed)));
    this.roosterDownReuseTimer = Math.max(0, Math.trunc((this.roosterDownReuseTimer - gameSpeed)));
    this.roosterCommandFxTimer = Math.max(0, Math.trunc((this.roosterCommandFxTimer - gameSpeed)));
    this.mockingbirdLoungeReuseTimer = Math.max(0, Math.trunc((this.mockingbirdLoungeReuseTimer - gameSpeed)));
    this.mockingbirdBlowbackTimer = Math.max(0, Math.trunc((this.mockingbirdBlowbackTimer - gameSpeed)));
    this.mockingbirdSideFxTimer = Math.max(0, Math.trunc((this.mockingbirdSideFxTimer - gameSpeed)));
    this.mockingbirdSideReuseTimer = Math.max(0, Math.trunc((this.mockingbirdSideReuseTimer - gameSpeed)));
    this.mockingbirdMicSwingTimer = Math.max(0, Math.trunc((this.mockingbirdMicSwingTimer - gameSpeed)));
    this.mockingbirdUpFxTimer = Math.max(0, Math.trunc((this.mockingbirdUpFxTimer - gameSpeed)));
    this.mockingbirdUpReuseTimer = Math.max(0, Math.trunc((this.mockingbirdUpReuseTimer - gameSpeed)));
    if (this.hummingNeedleComboTimer === 0) {
      this.hummingNeedleComboCount = 0;
    }
    if (this.hummingNeedleHitTimer === 0) {
      this.hummingNeedleUltimate = false;
      Arrays.fill(this.hummingNeedleHit, false);
    }
    if (this.hummingFlashSipTimer === 0) {
      this.hummingFlashSipUltimate = false;
      Arrays.fill(this.hummingFlashSipHit, false);
    }
    if (this.hummingHoverBurstTimer === 0) {
      this.hummingHoverBurstUltimate = false;
    }
    if (this.hummingFrenzyTimer === 0) {
      this.hummingFrenzyTargetIndex = -1;
      this.hummingFrenzyStrikeIndex = 0;
      this.hummingFrenzyConnectedStrikes = 0;
      this.hummingFrenzyFinalResolved = false;
    }
    if (this.titmouseScoldTimer === 0) {
      this.titmouseScoldUltimate = false;
      Arrays.fill(this.titmouseScoldHit, false);
    }
    if (this.titmouseBarkskipTimer === 0) {
      this.titmouseBarkskipUltimate = false;
      this.titmouseBarkskipRebounded = false;
      Arrays.fill(this.titmouseBarkskipHit, false);
    }
    if (this.titmouseVaultTimer === 0) {
      this.titmouseVaultUltimate = false;
      this.titmouseVaultBoosted = false;
      Arrays.fill(this.titmouseVaultHit, false);
    }
    if (this.titmouseMarkedTimer === 0) {
      this.titmouseMarkedOwnerIndex = -1;
      this.titmouseMarkedUltimate = false;
    }
    this.hummingNectarCoatedTimer = Math.max(0, Math.trunc((this.hummingNectarCoatedTimer - gameSpeed)));
    this.hummingNectarCoatedDamageCooldown = Math.max(0, Math.trunc((this.hummingNectarCoatedDamageCooldown - gameSpeed)));
    if (this.hummingNectarCoatedTimer === 0) {
      this.hummingNectarCoatedOwnerIndex = -1;
      this.hummingNectarCoatedUltimate = false;
    }
    if (!this.turkeyGobbleCharging && this.turkeyGobbleTimer === 0) {
      this.turkeyGobbleHoldTimer = 0;
      this.turkeyGobbleArmorTimer = 0;
      this.turkeyGobbleUltimate = false;
      this.turkeyGobbleCountered = false;
      Arrays.fill(this.turkeyGobbleHit, false);
    }
    if (this.turkeyStampedeTimer === 0) {
      this.turkeyStampedeHoldFrames = 0;
      this.turkeyStampedeUltimate = false;
      Arrays.fill(this.turkeyStampedeHitCooldown, 0);
    }
    if (this.turkeyPanicFlapTimer === 0) {
      this.turkeyPanicFlapUltimate = false;
      Arrays.fill(this.turkeyPanicFlapHit, false);
    }
    if (this.turkeyStuffedTimer === 0) {
      this.turkeyStuffedOwnerIndex = -1;
      this.turkeyStuffedUltimate = false;
    }
    if (this.turkeyHarvestTribunalTimer === 0) {
      this.turkeyHarvestTribunalFinalResolved = false;
      Arrays.fill(this.turkeyHarvestTribunalFinalHit, false);
    }
    if (!this.penguinBellyCharging && this.penguinBellySlideTimer === 0) {
      this.penguinBellyChargeFrames = 0;
      this.penguinBellyUltimate = false;
      Arrays.fill(this.penguinBellyHit, false);
    }
    if (this.penguinRocketTimer === 0 && this.penguinFlopTimer === 0) {
      this.penguinRocketUltimate = false;
      Arrays.fill(this.penguinRocketHit, false);
      Arrays.fill(this.penguinFlopHit, false);
    }
    if (this.shoebillStareFxTimer === 0) {
      this.shoebillStareUltimate = false;
    }
    if (this.shoebillThrustTimer === 0) {
      this.shoebillThrustUltimate = false;
      this.shoebillThrustDirection = this.facingDirection();
      Arrays.fill(this.shoebillThrustHit, false);
    }
    if (this.shoebillMarshLiftTimer === 0) {
      this.shoebillMarshLiftUltimate = false;
      Arrays.fill(this.shoebillMarshLiftHit, false);
    }
    if (this.shoebillStatueTimer === 0) {
      this.shoebillStatueUltimate = false;
      this.shoebillStatueCountered = false;
    }
    if (this.shoebillCounterBurstTimer === 0) {
      this.shoebillCounterBurstUltimate = false;
      Arrays.fill(this.shoebillCounterHit, false);
    }
    if (this.shoebillFinalStillnessTimer === 0) {
      this.shoebillFinalStillnessTargetIndex = -1;
      this.shoebillFinalStillnessBeamResolved = false;
    }
    for (let i = 0; i < this.hummingFrenzyHitCooldown.length; i++) {
      this.hummingFrenzyHitCooldown[i] = Math.max(0, Math.trunc((this.hummingFrenzyHitCooldown[i] - gameSpeed)));
    }
    this.phoenixAfterburnTimer = Math.max(0, Math.trunc((this.phoenixAfterburnTimer - gameSpeed)));
    for (let i = 0; i < this.phoenixAfterburnHitCooldown.length; i++) {
      this.phoenixAfterburnHitCooldown[i] = Math.max(0, Math.trunc((this.phoenixAfterburnHitCooldown[i] - gameSpeed)));
    }
    for (let i = 0; i < this.phoenixSpiralHitCooldown.length; i++) {
      this.phoenixSpiralHitCooldown[i] = Math.max(0, Math.trunc((this.phoenixSpiralHitCooldown[i] - gameSpeed)));
    }
    for (let i = 0; i < this.roadrunnerSandHitCooldown.length; i++) {
      this.roadrunnerSandHitCooldown[i] = Math.max(0, Math.trunc((this.roadrunnerSandHitCooldown[i] - gameSpeed)));
    }
    for (let i = 0; i < this.roadrunnerRicochetHitCooldown.length; i++) {
      this.roadrunnerRicochetHitCooldown[i] = Math.max(0, Math.trunc((this.roadrunnerRicochetHitCooldown[i] - gameSpeed)));
    }
    if (this.roadrunnerBeepBurstTimer === 0 && !this.roadrunnerBeepCharging) {
      this.roadrunnerBeepUltimate = false;
      this.roadrunnerBeepMaxChargeHoldFrames = 0;
      Arrays.fill(this.roadrunnerBeepHit, false);
    }
    if (this.roadrunnerRicochetTimer === 0) {
      this.roadrunnerRicochetSpeed = 0.0;
      this.roadrunnerRicochetUltimate = false;
    }
    if (this.roadrunnerDustDevilTimer === 0) {
      this.roadrunnerDustDevilUltimate = false;
      Arrays.fill(this.roadrunnerDustDevilHit, false);
    }
    if (this.roadrunnerSlipTimer === 0) {
      this.roadrunnerSlipOwnerIndex = -1;
      this.roadrunnerSlipUltimate = false;
    }
    if (this.pigeonFeatherBurstTimer === 0) {
      this.pigeonFeatherBurstChargeFrames = 0;
      this.pigeonFeatherBurstUltimate = false;
    }
    if (this.pigeonRushTimer === 0) {
      this.pigeonRushGrounded = false;
      this.pigeonRushUltimate = false;
      Arrays.fill(this.pigeonRushHit, false);
    }
    if (this.pigeonFlutterTimer === 0) {
      this.pigeonFlutterUltimate = false;
      Arrays.fill(this.pigeonFlutterHit, false);
    }
    if (this.pigeonScavengeTimer === 0) {
      this.pigeonScavengeHoldFrames = 0;
      this.pigeonScavengeAirborne = false;
      this.pigeonScavengeUltimate = false;
      this.pigeonScavengeResolved = false;
      Arrays.fill(this.pigeonScavengeHitCooldown, 0);
    }
    if (!this.phoenixCharging) {
      this.phoenixChargeUltimate = false;
      this.phoenixChargeTimer = 0;
    }
    if (this.phoenixBurstFxTimer === 0) {
      this.phoenixBurstFxUltimate = false;
      this.phoenixBurstFxChargeRatio = 0.0;
    }
    if (this.phoenixFireballTimer === 0 && this.phoenixFireballFizzleTimer === 0) {
      this.phoenixFireballUltimate = false;
      this.phoenixFireballVX = 0.0;
      this.phoenixFireballVY = 0.0;
    }
    if (this.phoenixSpiralTimer === 0) {
      this.phoenixSpiralUltimate = false;
      Arrays.fill(this.phoenixSpiralHitCooldown, 0);
    }
    if (this.phoenixLavaTimer === 0) {
      this.phoenixLavaUltimate = false;
      this.phoenixLavaAirborne = false;
      this.phoenixLavaHoldFrames = 0;
      Arrays.fill(this.phoenixLavaHitCooldown, false);
    }
    if (this.raptorCryTimer === 0) {
      this.raptorCryUltimate = false;
    }
    if (this.raptorRushTimer === 0) {
      this.raptorRushUltimate = false;
      this.raptorRushGrounded = false;
      this.raptorRushDirection = 1;
      if (!this.raptorRushCharging) {
        this.raptorRushChargeFrames = 0;
        this.raptorRushChargeRatio = 0.0;
      }
      Arrays.fill(this.raptorRushHit, false);
    }
    if (this.raptorClimbTimer === 0) {
      this.raptorClimbUltimate = false;
      this.raptorClimbDirection = 1;
      Arrays.fill(this.raptorClimbHit, false);
    }
    if (this.eagleSkySovereignActive) {
      this.eagleSkySovereignTimer = Math.max(0, Math.trunc((this.eagleSkySovereignTimer - gameSpeed)));
    }
    if (this.falconTerminalVelocityActive) {
      this.falconTerminalVelocityTimer = Math.max(0, Math.trunc((this.falconTerminalVelocityTimer - gameSpeed)));
    }
    this.refreshMockingbirdCopiedNeutralSource();
    this.nullRockInvincibilityTimer = Math.max(0, Math.trunc((this.nullRockInvincibilityTimer - gameSpeed)));
    this.nullRockShieldFxCooldown = Math.max(0, Math.trunc((this.nullRockShieldFxCooldown - gameSpeed)));
    PterodactylSpecials.cooldowns(this, cooldownTicks);
    if (this.specialCooldown > 0) { this.specialCooldown = Math.max(0, this.specialCooldown - cooldownTicks); }
    if (this.crowSwarmCooldown > 0) { this.crowSwarmCooldown = Math.max(0, this.crowSwarmCooldown - cooldownTicks); }
    if (this.nullRockNeutralReuseTimer > 0) { this.nullRockNeutralReuseTimer = Math.max(0, this.nullRockNeutralReuseTimer - cooldownTicks); }
    if (this.nullRockSideReuseTimer > 0) { this.nullRockSideReuseTimer = Math.max(0, this.nullRockSideReuseTimer - cooldownTicks); }
    if (this.nullRockUpReuseTimer > 0) { this.nullRockUpReuseTimer = Math.max(0, this.nullRockUpReuseTimer - cooldownTicks); }
    if (this.nullRockDownReuseTimer > 0) { this.nullRockDownReuseTimer = Math.max(0, this.nullRockDownReuseTimer - cooldownTicks); }
    if (!(this.eagleDiveActive && this.eagleDiveCountdown > 0 && !this.eagleAscentActive)) {
      this.diveTimer = Math.max(0, Math.trunc((this.diveTimer - gameSpeed)));
    }
    this.leanCooldown = Math.max(0, Math.trunc((this.leanCooldown - gameSpeed)));
    this.leanTimer = Math.max(0, Math.trunc((this.leanTimer - gameSpeed)));
    this.highTimer = Math.max(0, Math.trunc((this.highTimer - gameSpeed)));
    this.opiumNeutralReuseTimer = Math.max(0, Math.trunc((this.opiumNeutralReuseTimer - gameSpeed)));
    this.opiumSideTimer = Math.max(0, Math.trunc((this.opiumSideTimer - gameSpeed)));
    this.opiumSideReuseTimer = Math.max(0, Math.trunc((this.opiumSideReuseTimer - gameSpeed)));
    this.opiumUpTimer = Math.max(0, Math.trunc((this.opiumUpTimer - gameSpeed)));
    this.opiumDownReuseTimer = Math.max(0, Math.trunc((this.opiumDownReuseTimer - gameSpeed)));
    this.opiumUltimateTimer = Math.max(0, Math.trunc((this.opiumUltimateTimer - gameSpeed)));
    this.heisenUltimateTimer = Math.max(0, Math.trunc((this.heisenUltimateTimer - gameSpeed)));
    this.heisenUltimateVolleyTimer = Math.max(0, Math.trunc((this.heisenUltimateVolleyTimer - gameSpeed)));
    for (let i = 0; i < this.heisenUltimateOrbitHitCooldown.length; i++) {
      this.heisenUltimateOrbitHitCooldown[i] = Math.max(0, Math.trunc((this.heisenUltimateOrbitHitCooldown[i] - gameSpeed)));
    }
    this.opiumDrowsyTimer = Math.max(0, Math.trunc((this.opiumDrowsyTimer - gameSpeed)));
    this.heisenBrittleTimer = Math.max(0, Math.trunc((this.heisenBrittleTimer - gameSpeed)));
    if (this.leanTimer === 0) {
      this.opiumNeutralFueled = false;
    }
    if (this.opiumDrowsyTimer === 0) {
      this.opiumDrowsyOwnerIndex = -1;
      this.opiumDrowsyUltimate = false;
    }
    if (this.heisenBrittleTimer === 0) {
      this.heisenBrittleOwnerIndex = -1;
      this.heisenBrittleUltimate = false;
    }
    if (this.opiumSideTimer === 0) {
      this.opiumSideFueled = false;
      Arrays.fill(this.opiumSideHit, false);
    }
    if (this.opiumUpTimer === 0) {
      this.opiumUpFueled = false;
      Arrays.fill(this.opiumUpHit, false);
    }
    if (this.heisenUltimateVolleyTimer === 0) {
      this.heisenUltimateVolleyHit = false;
      this.resetHeisenUltimateShardState(false);
    }
    this.eagleDiveCountdown = Math.max(0, Math.trunc((this.eagleDiveCountdown - gameSpeed)));
    this.bladeStormFrames = Math.max(0, Math.trunc((this.bladeStormFrames - gameSpeed)));
    if (this.bladeStormFrames === 0) {
      this.razorbillDashVX = 0.0;
      this.razorbillDashVY = 0.0;
      this.razorbillSideUltimate = false;
    }
    if (this.razorbillShearTimer === 0) {
      this.razorbillShearUltimate = false;
      Arrays.fill(this.razorbillShearHit, false);
    }
    if (this.razorbillStormTimer === 0) {
      this.razorbillStormUltimate = false;
      this.razorbillStormReleased = false;
      this.razorbillStormHoldFrames = 0;
      Arrays.fill(this.razorbillStormHitCooldown, 0);
    }
    if (this.razorbillGuillotineTimer === 0) {
      this.razorbillGuillotineSlashIndex = Math.min(this.razorbillGuillotineSlashIndex, Bird.RAZORBILL_GUILLOTINE_SLASH_COUNT);
      this.razorbillGuillotineFinalResolved = false;
      Arrays.fill(this.razorbillGuillotineHitCooldown, 0);
    }
    if (this.razorbillGuillotineWakeTimer === 0) {
      Arrays.fill(this.razorbillGuillotineWakeHitCooldown, 0);
    }
    if (this.razorbillCounterTimer === 0 && this.razorbillCounterAttemptActive && !this.razorbillCountered) {
      this.razorbillCounterWhiffTimer = Bird.RAZORBILL_COUNTER_WHIFF_FRAMES;
      this.razorbillCounterUltimate = false;
      this.razorbillCounterAttemptActive = false;
      this.isBlocking = false;
      this.parryWindowFrames = 0;
    }
    if (this.razorbillCounterBurstTimer === 0 && this.razorbillCountered) {
      this.razorbillCountered = false;
      this.razorbillCounterUltimate = false;
      this.razorbillCounterAttemptActive = false;
    }
    if (this.pelicanNeutralTimer === 0) {
      this.pelicanNeutralUltimate = false;
      Arrays.fill(this.pelicanNeutralHit, false);
    }
    if (this.pelicanSideTimer === 0) {
      this.pelicanSideCargoSpent = 0;
      this.pelicanSideUltimate = false;
      Arrays.fill(this.pelicanSideHit, false);
    }
    if (this.pelicanUpTimer === 0 && !this.pelicanKeelDiveActive) {
      this.pelicanUpUltimate = false;
      Arrays.fill(this.pelicanUpHit, false);
    }
    if (this.pelicanBilgeFxTimer === 0) {
      this.pelicanBilgeCargoSpent = 0;
      this.pelicanBilgeUltimate = false;
    }
    this.plungeTimer = Math.max(0, Math.trunc((this.plungeTimer - gameSpeed)));
    this.batEchoTimer = Math.max(0, Math.trunc((this.batEchoTimer - gameSpeed)));
    this.batNeutralReuseTimer = Math.max(0, Math.trunc((this.batNeutralReuseTimer - gameSpeed)));
    this.batWingcutTimer = Math.max(0, Math.trunc((this.batWingcutTimer - gameSpeed)));
    this.batWingcutReuseTimer = Math.max(0, Math.trunc((this.batWingcutReuseTimer - gameSpeed)));
    this.batMoonriseTimer = Math.max(0, Math.trunc((this.batMoonriseTimer - gameSpeed)));
    this.batSilentStallTimer = Math.max(0, Math.trunc((this.batSilentStallTimer - gameSpeed)));
    this.batSilentDiveTimer = Math.max(0, Math.trunc((this.batSilentDiveTimer - gameSpeed)));
    this.batSilentReuseTimer = Math.max(0, Math.trunc((this.batSilentReuseTimer - gameSpeed)));
    this.batAmbushWindowTimer = Math.max(0, Math.trunc((this.batAmbushWindowTimer - gameSpeed)));
    this.batCathedralTimer = Math.max(0, Math.trunc((this.batCathedralTimer - gameSpeed)));
    this.batCathedralPulseCooldown = Math.max(0, Math.trunc((this.batCathedralPulseCooldown - gameSpeed)));
    this.ravenNeutralReuseTimer = Math.max(0, Math.trunc((this.ravenNeutralReuseTimer - gameSpeed)));
    this.ravenSideTimer = Math.max(0, Math.trunc((this.ravenSideTimer - gameSpeed)));
    this.ravenSideReuseTimer = Math.max(0, Math.trunc((this.ravenSideReuseTimer - gameSpeed)));
    this.ravenLiftTimer = Math.max(0, Math.trunc((this.ravenLiftTimer - gameSpeed)));
    this.ravenDownReuseTimer = Math.max(0, Math.trunc((this.ravenDownReuseTimer - gameSpeed)));
    this.ravenUltimateWindupTimer = Math.max(0, Math.trunc((this.ravenUltimateWindupTimer - gameSpeed)));
    this.ravenUltimateFlockTimer = Math.max(0, Math.trunc((this.ravenUltimateFlockTimer - gameSpeed)));
    this.ravenUltimateTimer = Math.max(0, Math.trunc((this.ravenUltimateTimer - gameSpeed)));
    this.ravenPortentTimer = Math.max(0, Math.trunc((this.ravenPortentTimer - gameSpeed)));
    if (this.ravenPortentTimer === 0) {
      this.ravenPortentOwnerIndex = -1;
      this.ravenPortentSerial = 0;
      this.ravenPortentUltimate = false;
    }
    if (this.batWingcutTimer === 0) {
      this.batWingcutUltimate = false;
      this.batWingcutAmbush = false;
      this.batWingcutFromHang = false;
      Arrays.fill(this.batWingcutHit, false);
    }
    if (this.batMoonriseTimer === 0) {
      this.batMoonriseUltimate = false;
      this.batMoonriseAmbush = false;
      Arrays.fill(this.batMoonriseHit, false);
    }
    if (this.batSilentDiveTimer === 0 && this.batSilentStallTimer === 0) {
      this.batSilentFromHang = false;
      this.batSilentUltimate = false;
      this.batSilentAmbush = false;
      Arrays.fill(this.batSilentHit, false);
    }
    if (this.batCathedralTimer === 0) {
      this.batCathedralPulseCooldown = 0;
      this.batCathedralWaveIndex = 0;
    }
    if (this.ravenSideTimer === 0) {
      this.ravenSideUltimate = false;
      this.ravenSideEmpowered = false;
      this.ravenSideResolved = false;
      Arrays.fill(this.ravenSideHit, false);
    }
    if (this.ravenLiftTimer === 0) {
      this.ravenLiftUltimate = false;
      this.ravenLiftSnapped = false;
      Arrays.fill(this.ravenLiftHit, false);
    }
    this.batHangLockTimer = Math.max(0, Math.trunc((this.batHangLockTimer - gameSpeed)));
    this.batRehangCooldownTimer = Math.max(0, Math.trunc((this.batRehangCooldownTimer - gameSpeed)));
  }
  resetFlight(inDockWater) {
    if (this.type === 'PIGEON' && (this.isOnGround() || this.ledgeHanging || this.batHanging || this.onVine || inDockWater)) {
      this.pigeonUpSpecialUsed = false;
    }
    if (this.isRaptor() && this.isOnGround()) {
      this.raptorUpSpecialUsed = false;
    }
    if (this.type === 'PHOENIX' && this.isOnGround()) {
      this.phoenixSpiralUsed = false;
    }
    if (this.type === 'HUMMINGBIRD' && this.isOnGround()) {
      this.hummingHoverBurstUsed = false;
    }
    if (this.type === 'TURKEY' && this.isOnGround()) {
      this.turkeyPanicFlapUsed = false;
    }
    if (this.type === 'ROOSTER' && this.isOnGround()) {
      this.roosterUpSpecialUsed = false;
    }
    if (this.type === 'ROADRUNNER' && this.isOnGround()) {
      this.roadrunnerDustDevilUsed = false;
    }
    if (this.type === 'PENGUIN' && this.isOnGround()) {
      this.penguinUpSpecialUsed = false;
    }
    if (this.type === 'SHOEBILL' && this.isOnGround()) {
      this.shoebillUpSpecialUsed = false;
    }
    if (this.type === 'MOCKINGBIRD' && this.isOnGround()) {
      this.mockingbirdUpSpecialUsed = false;
    }
    if (this.type === 'RAZORBILL' && this.isOnGround()) {
      this.razorbillUpSpecialUsed = false;
      if (this.bladeStormFrames <= 0) {
        this.razorbillSideSpecialUsed = false;
      }
    }
    if (this.type === 'GRINCHHAWK' && this.isOnGround() && !this.grinchSleighRiding) {
      this.grinchUpSpecialUsed = false;
    }
    if (this.type === 'VULTURE' && this.isOnGround()) {
      this.vultureUpSpecialUsed = false;
    }
    if (this.type === 'TITMOUSE' && this.isOnGround()) {
      this.titmouseVaultUsed = false;
    }
    if (this.type === 'BAT' && this.isOnGround()) {
      this.batMoonriseUsed = false;
    }
    if (this.type === 'PELICAN' && this.isOnGround()) {
      this.pelicanUpSpecialUsed = false;
    }
    if (this.type === 'RAVEN' && this.isOnGround()) {
      this.ravenLiftUsed = false;
    }
    if (this.type === 'GOOSE' && this.isOnGround()) {
      this.gooseLiftUsed = false;
    }
    if (this.type === 'KIWI' && this.isOnGround()) {
      this.kiwiSpringUsed = false;
    }
    if (this.isOpiumEchoPair() && this.isOnGround()) {
      this.opiumUpSpecialUsed = false;
    }
  }
}

export class BirdSpecialReadiness {
  constructor() {}
  static canStart(bird) {
    if (bird.health <= 0) {
      return false;
    }
    return (() => { switch (bird.type) {
      case 'PIGEON': {
        return bird.canStartPigeonSpecial();
      }
      case 'EAGLE': case 'FALCON': {
        return BirdSpecialReadiness.canStartRaptorSpecial(bird);
      }
      case 'PHOENIX': {
        return bird.canStartPhoenixSpecial();
      }
      case 'HUMMINGBIRD': {
        return bird.canStartHummingbirdSpecial();
      }
      case 'TURKEY': {
        return bird.canStartTurkeySpecial();
      }
      case 'ROOSTER': {
        return bird.canStartRoosterSpecial();
      }
      case 'ROADRUNNER': {
        return bird.canStartRoadrunnerSpecial();
      }
      case 'PENGUIN': {
        return bird.canStartPenguinSpecial();
      }
      case 'SHOEBILL': {
        return bird.canStartShoebillSpecial();
      }
      case 'MOCKINGBIRD': {
        return bird.canStartMockingbirdSpecial();
      }
      case 'RAZORBILL': {
        return bird.canStartRazorbillSpecial();
      }
      case 'GRINCHHAWK': {
        return bird.canStartGrinchhawkSpecial();
      }
      case 'VULTURE': {
        return bird.canStartVultureSpecial();
      }
      case 'OPIUMBIRD': case 'HEISENBIRD': {
        return bird.canStartOpiumSpecial();
      }
      case 'TITMOUSE': {
        return bird.canStartTitmouseSpecial();
      }
      case 'BAT': {
        return bird.canStartBatSpecial();
      }
      case 'PELICAN': {
        return bird.canStartPelicanSpecial();
      }
      case 'RAVEN': {
        return bird.canStartRavenSpecial();
      }
      case 'GOOSE': {
        return bird.canStartGooseSpecial();
      }
      case 'KIWI': {
        return bird.canStartKiwiSpecial();
      }
      case 'PTERODACTYL': {
        return PterodactylSpecials.canStart(bird);
      }
    } })();
  }
  static hasEmptyMockingbirdNeutral(bird) {
    return bird.type === 'MOCKINGBIRD' && bird.selectMockingbirdSpecialVariant() === 'NEUTRAL' && !bird.hasMockingbirdCapturedType();
  }
  static usesSharedSpecialCooldown(bird) {
    return (() => { switch (bird.type) {
      case 'EAGLE': case 'FALCON': case 'HUMMINGBIRD': case 'TURKEY': case 'ROOSTER': case 'ROADRUNNER': case 'PENGUIN': case 'SHOEBILL': case 'MOCKINGBIRD': case 'RAZORBILL': case 'GRINCHHAWK': case 'VULTURE': case 'OPIUMBIRD': case 'HEISENBIRD': case 'TITMOUSE': case 'BAT': case 'PELICAN': case 'RAVEN': case 'GOOSE': case 'KIWI': case 'PTERODACTYL': {
        return false;
      }
      case 'PIGEON': case 'PHOENIX': {
        return true;
      }
    } })();
  }
  static canStartRaptorSpecial(bird) {
    let variant = bird.selectRaptorSpecialVariant();
    return bird.canStartRaptorSpecialVariant(variant);
  }
}

export class ChickMinion {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  prevX = 0;
  prevY = 0;
  renderSavedX = 0;
  renderSavedY = 0;
  age = 0;
  owner = null;
  target = null;
  variant = 0;
  ultimate = false;
  life = 3;
  maxLife = 3;
  attackCooldown = 0;
  jumpCooldown = 0;
  onGround = false;
  width = 34;
  height = 26;
  speed = 5.0;
  accel = 0.22;
  jumpStrength = 10.0;
  damage = 2;
  maxAge = 2100;
  retargetCooldown = 0;
  followingOwner = false;
  commandFlashFrames = 0;
  thrownFrames = 0;
  boostSparkFrames = 0;
  roosterSwarm = false;
  swarmHitsRemaining = 0;
  swarmVisualCopies = 0;
  classicMoraleApplied = 0;
  knockbackTakenMultiplier = 1.0;
  constructor(x, y, variant, ultimate, owner) {
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    this.variant = variant;
    this.ultimate = ultimate;
    this.owner = owner;
    this.vx = (random() - 0.5) * 3.0;
    this.vy = -2 - random() * 2.0;
    this.applyVariantStats();
  }
  applyVariantStats() {
    switch (this.variant) {
      case 1: {
        {
          this.width = 32;
          this.height = 24;
          this.speed = 5.0;
          this.accel = 0.26;
          this.jumpStrength = 24.0;
          this.damage = 2;
          this.maxLife = 3;
          this.maxAge = 2200;
        }
        break;
      }
      case 2: {
        {
          this.width = 42;
          this.height = 31;
          this.speed = 4.2;
          this.accel = 0.22;
          this.jumpStrength = 10.4;
          this.damage = 4;
          this.maxLife = 4;
          this.maxAge = 2400;
        }
        break;
      }
      default: {
        {
          this.width = 34;
          this.height = 26;
          this.speed = 6.5;
          this.accel = 0.3;
          this.jumpStrength = 13.5;
          this.damage = 2;
          this.maxLife = 3;
          this.maxAge = 2100;
        }
        break;
      }
    }
    if (this.ultimate) {
      this.width *= 1.12;
      this.height *= 1.12;
      this.speed *= 1.2;
      this.accel *= 1.15;
      this.jumpStrength *= 1.1;
      this.damage += 1;
      this.maxLife += 2;
      this.maxAge += 350;
    }
    this.life = this.maxLife;
  }
}

export class CrowMinion {
  static VARIANT_AUTO = -1;
  static VARIANT_ALLIED_CROW = 0;
  static VARIANT_MURDER_CROW = 1;
  static VARIANT_GIANT_CROW = 2;
  static VARIANT_RAVEN = 3;
  static VARIANT_VOID_RAVEN = 4;
  static VARIANT_VULTURE_HENCHMAN = 5;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  prevX = 0;
  prevY = 0;
  renderSavedX = 0;
  renderSavedY = 0;
  life = 1;
  target = null;
  age = 0;
  owner = null;
  hasCrown = false;
  variant = CrowMinion.VARIANT_AUTO;
  hitFlashTimer = 0;
  retargetCooldown = 0;
  contactCooldown = 0;
  speedMultiplier = 1.0;
  overflowProtectionFrames = 0;
  anchorGuard = false;
  anchorX = 0.0;
  anchorY = 0.0;
  anchorRadius = 0.0;
  anchorOrbitOffset = 0.0;
  anchorGuardFrames = 0;
  constructor(x, y, target) {
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    this.target = target;
    this.vx = (random() - 0.5) * 4;
    this.vy = (random() - 0.5) * 4;
  }
  withVariant(variant) {
    this.variant = variant;
    this.life = Math.max(this.life, CrowMinion.defaultLife(variant));
    if (variant === CrowMinion.VARIANT_VOID_RAVEN) {
      this.hasCrown = true;
    }
    return this;
  }
  withSpeedMultiplier(speedMultiplier) {
    this.speedMultiplier = Math.max(1.0, speedMultiplier);
    return this;
  }
  withOverflowProtectionFrames(overflowProtectionFrames) {
    this.overflowProtectionFrames = Math.max(this.overflowProtectionFrames, overflowProtectionFrames);
    return this;
  }
  withAnchorGuard(anchorX, anchorY, anchorRadius, anchorGuardFrames) {
    this.anchorGuard = true;
    this.anchorX = anchorX;
    this.anchorY = anchorY;
    this.anchorRadius = Math.max(48.0, anchorRadius);
    this.anchorGuardFrames = Math.max(this.anchorGuardFrames, anchorGuardFrames);
    this.anchorOrbitOffset = random() * Math.PI * 2.0;
    this.target = null;
    this.retargetCooldown = 0;
    return this;
  }
  guardsAnchor() {
    return this.anchorGuard;
  }
  guardsAnchorNear(x, y, tolerance) {
    if (!this.anchorGuard) { return false; }
    return Math.hypot(this.anchorX - x, this.anchorY - y) <= tolerance;
  }
  effectiveVariant() {
    if (this.variant !== CrowMinion.VARIANT_AUTO) { return this.variant; }
    return this.owner === null ? CrowMinion.VARIANT_MURDER_CROW : CrowMinion.VARIANT_ALLIED_CROW;
  }
  drawScale() {
    return (() => { switch (this.effectiveVariant()) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return 2.15;
      }
      case CrowMinion.VARIANT_RAVEN: {
        return 1.28;
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return 1.52;
      }
      case CrowMinion.VARIANT_VULTURE_HENCHMAN: {
        return 1.72;
      }
      case CrowMinion.VARIANT_MURDER_CROW: {
        return 1.38;
      }
      default: {
        return 1.0;
      }
    } })();
  }
  contactDamage() {
    return (() => { switch (this.effectiveVariant()) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return 6;
      }
      case CrowMinion.VARIANT_RAVEN: {
        return 5;
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return 7;
      }
      case CrowMinion.VARIANT_VULTURE_HENCHMAN: {
        return 6;
      }
      case CrowMinion.VARIANT_MURDER_CROW: {
        return 4;
      }
      default: {
        return 1;
      }
    } })();
  }
  ownerLaunchMultiplier() {
    if (this.owner === null || this.owner.type !== 'VULTURE' || this.owner.isNullRockForm()) {
      return 1.0;
    }
    return Math.max(0.0, this.owner.stats.damageDealtMult);
  }
  contactLaunchMultiplier() {
    let multiplier = this.ownerLaunchMultiplier();
    if (this.anchorGuard && this.owner !== null && this.owner.type === 'VULTURE' && !this.owner.isNullRockForm()) {
      multiplier *= Bird.VULTURE_BAIT_CROW_LAUNCH_MULTIPLIER;
    }
    return multiplier;
  }
  homingAccel() {
    let base = (() => { switch (this.effectiveVariant()) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return 0.16;
      }
      case CrowMinion.VARIANT_RAVEN: {
        return 0.28;
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return 0.31;
      }
      case CrowMinion.VARIANT_VULTURE_HENCHMAN: {
        return 0.25;
      }
      default: {
        return 0.22;
      }
    } })();
    return base * (0.94 + this.speedMultiplier * 0.12);
  }
  maxSpeed() {
    let base = (() => { switch (this.effectiveVariant()) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return 2.65;
      }
      case CrowMinion.VARIANT_RAVEN: {
        return 3.7;
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return 4.15;
      }
      case CrowMinion.VARIANT_VULTURE_HENCHMAN: {
        return 3.55;
      }
      default: {
        return 3.2;
      }
    } })();
    return base * this.speedMultiplier;
  }
  displayName() {
    return (() => { switch (this.effectiveVariant()) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return "GIANT CROW";
      }
      case CrowMinion.VARIANT_RAVEN: {
        return "RAVEN";
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return "VOID RAVEN";
      }
      case CrowMinion.VARIANT_VULTURE_HENCHMAN: {
        return "VULTURE HENCHMAN";
      }
      case CrowMinion.VARIANT_MURDER_CROW: {
        return "MURDER CROW";
      }
      default: {
        return "CROW";
      }
    } })();
  }
  hasHeavyLifePool() {
    return CrowMinion.defaultLife(this.effectiveVariant()) > 1;
  }
  isOverflowProtected() {
    return this.overflowProtectionFrames > 0;
  }
  registerHit(knockbackX, knockbackY) {
    this.vx += knockbackX;
    this.vy += knockbackY;
    this.hitFlashTimer = Math.max(this.hitFlashTimer, 10);
  }
  static defaultLife(variant) {
    return (() => { switch (variant) {
      case CrowMinion.VARIANT_GIANT_CROW: {
        return 3;
      }
      case CrowMinion.VARIANT_RAVEN: {
        return 2;
      }
      case CrowMinion.VARIANT_VOID_RAVEN: {
        return 4;
      }
      case CrowMinion.VARIANT_VULTURE_HENCHMAN: {
        return 5;
      }
      default: {
        return 1;
      }
    } })();
  }
}

export class GooseNest {
  x = 0;
  y = 0;
  lifeFrames = 0;
  ageFrames = 0;
  pulseCooldown = 0;
  ultimate = false;
  constructor(x, y, ultimate) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.lifeFrames = ultimate ? Bird.GOOSE_NEST_ULTIMATE_LIFE_FRAMES : Bird.GOOSE_NEST_LIFE_FRAMES;
  }
}

export class GooseSpecials {
  static HONK_EDGE_LAUNCH_STRENGTH = 0.08;
  static HONK_NO_STACK_AWAY_SPEED = 18.0;
  static active(bird) {
    return bird.gooseHonkTimer > 0 || bird.gooseBargeTimer > 0 || bird.gooseLiftTimer > 0 || bird.gooseNestGuardTimer > 0 || bird.gooseNestCounterTimer > 0 || bird.gooseUltimateTimer > 0;
  }
  static ready(bird, variant) {
    if (variant === 'NEUTRAL' && bird.isUltimateReady()) {
      return true;
    }
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.gooseHonkReuseTimer <= 0 && bird.gooseHonkTimer <= 0;
      }
      case 'SIDE': {
        return bird.gooseBargeReuseTimer <= 0 && bird.gooseBargeTimer <= 0;
      }
      case 'UP': {
        return !bird.gooseLiftUsed && bird.gooseLiftReuseTimer <= 0 && bird.gooseLiftTimer <= 0;
      }
      case 'DOWN': {
        return bird.gooseNestReuseTimer <= 0 && bird.gooseNestGuardTimer <= 0 && bird.gooseNestCounterTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.type === 'GOOSE' && bird.selectGooseSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    if (bird.type !== 'GOOSE' || bird.health <= 0 || bird.stunTime > 0.0) {
      return false;
    }
    let variant = bird.selectGooseSpecialVariant();
    let shieldConversion = GooseSpecials.canConvertShieldIntoDown(bird);
    return !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !GooseSpecials.active(bird) && GooseSpecials.ready(bird, variant);
  }
  static use(bird, ultimate) {
    if (ultimate) {
      GooseSpecials.startWholeFlock(bird);
      return;
    }
    let empowered = GooseSpecials.consumeTerritoryIfReady(bird);
    switch (bird.selectGooseSpecialVariant()) {
      case 'NEUTRAL': {
        GooseSpecials.neutral(bird, empowered);
        break;
      }
      case 'SIDE': {
        GooseSpecials.side(bird, empowered);
        break;
      }
      case 'UP': {
        GooseSpecials.up(bird, empowered);
        break;
      }
      case 'DOWN': {
        GooseSpecials.down(bird, empowered);
        break;
      }
    }
  }
  static neutral(bird, empowered) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.gooseHonkDirection = dir;
    bird.gooseHonkTimer = Bird.GOOSE_HONK_MAX_HOLD_FRAMES + Bird.GOOSE_HONK_RECOVERY_FRAMES + (empowered ? 10 : 0);
    bird.gooseHonkHoldFrames = 0;
    bird.gooseHonkReleased = false;
    bird.gooseHonkUltimate = false;
    bird.gooseHonkEmpowered = empowered;
    bird.gooseHonkReuseTimer = empowered ? 22 : Bird.GOOSE_HONK_REUSE_FRAMES;
    Arrays.fill(bird.gooseHonkHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.gooseHonkTimer));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.vx *= 0.42;
    bird.game.match.addToKillFeed(bird.shortName() + (empowered ? " claimed the pond with an ENFORCED HONK!" : " started a Threatening Honk!"));
    GooseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY() - 24.0 * bird.sizeMultiplier, empowered ? Color.GOLD : Color.web("#E8F5E9"), 20, 4.2);
  }
  static side(bird, empowered) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.gooseBargeDirection = dir;
    bird.gooseBargeTimer = Bird.GOOSE_BARGE_FRAMES + (empowered ? 6 : 0);
    bird.gooseBargeReuseTimer = empowered ? 26 : Bird.GOOSE_BARGE_REUSE_FRAMES;
    bird.gooseBargeUltimate = false;
    bird.gooseBargeEmpowered = empowered;
    Arrays.fill(bird.gooseBargeHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.gooseBargeTimer + 5));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.vx = dir * (empowered ? 18.5 : 15.5);
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? -1.5 : 1.0);
    bird.game.match.addToKillFeed(bird.shortName() + (empowered ? " launched an empowered Bite and Barge!" : " charged Bite and Barge!"));
  }
  static up(bird, empowered) {
    if (bird.gooseLiftUsed && !empowered) {
      return;
    }
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    } else {
      dir = bird.facingDirection();
    }
    bird.gooseLiftUsed = true;
    bird.gooseLiftDirection = dir;
    bird.gooseLiftTimer = empowered ? Bird.GOOSE_LIFT_ULTIMATE_FRAMES : Bird.GOOSE_LIFT_FRAMES;
    bird.gooseLiftReuseTimer = empowered ? 18 : Bird.GOOSE_LIFT_REUSE_FRAMES;
    bird.gooseLiftUltimate = false;
    bird.gooseLiftEmpowered = empowered;
    Arrays.fill(bird.gooseLiftHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.gooseLiftTimer));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.canDoubleJump = true;
    bird.vx = bird.vx * 0.44 + dir * (empowered ? 5.2 : 3.8);
    bird.vy = empowered ? -19.2 : -16.4;
    GooseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY(), empowered ? Color.GOLD : Color.web("#E0F2F1"), 34, 6.0);
    bird.game.match.addToKillFeed(bird.shortName() + (empowered ? " rode an empowered V-Formation Lift!" : " lifted on V-Formation wings!"));
  }
  static down(bird, empowered) {
    bird.gooseNestReuseTimer = empowered ? 22 : Bird.GOOSE_NEST_REUSE_FRAMES;
    bird.gooseNestEmpowered = empowered;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 18));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    if (bird.gooseNest === null || bird.gooseNest.lifeFrames <= 0 || GooseSpecials.distanceToNest(bird) > 150.0 * bird.sizeMultiplier) {
      let nestY = bird.bodyBottomY() + 5.0 * bird.sizeMultiplier;
      bird.gooseNest = new GooseNest(bird.bodyCenterX(), nestY, empowered);
      GooseSpecials.addTerritory(bird, empowered ? 18.0 : 10.0);
      bird.game.match.addToKillFeed(bird.shortName() + (empowered ? " built a golden Nest Guard!" : " planted a Nest Guard!"));
      GooseSpecials.emitBurst(bird, bird.gooseNest.x, bird.gooseNest.y - 24.0 * bird.sizeMultiplier, empowered ? Color.GOLD : Color.web("#8D6E63"), 42, 5.4);
      return;
    }
    bird.gooseNestGuardTimer = empowered ? Bird.GOOSE_NEST_GUARD_ULTIMATE_FRAMES : Bird.GOOSE_NEST_GUARD_FRAMES;
    bird.gooseNestGuardUltimate = empowered;
    bird.gooseNestCounterUltimate = false;
    bird.gooseNestCounterTimer = 0;
    Arrays.fill(bird.gooseNestCounterHit, false);
    bird.vx *= 0.38;
    bird.game.match.addToKillFeed(bird.shortName() + (empowered ? " dared anyone to touch the golden nest!" : " guarded the nest!"));
  }
  static startWholeFlock(bird) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.gooseUltimateDirection = dir;
    bird.gooseUltimateTimer = Bird.GOOSE_ULTIMATE_FRAMES;
    bird.gooseUltimateWaveIndex = 0;
    bird.gooseUltimateFinalHitResolved = false;
    Arrays.fill(bird.gooseUltimateMarked, false);
    Arrays.fill(bird.gooseUltimateHitCooldown, 0);
    bird.gooseTerritoryMeter = Bird.GOOSE_TERRITORY_MAX;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Math.trunc(Bird.GOOSE_ULTIMATE_FRAMES / 2)));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.game.match.addToKillFeed(bird.shortName() + " called THE WHOLE FLOCK!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 24);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 10);
    let closest = null;
    let closestDist = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = Math.abs(other.bodyCenterY() - bird.bodyCenterY());
      let forward = dx * dir;
      let dist = Math.hypot(dx, dy);
      if (dist < closestDist) {
        closest = other;
        closestDist = dist;
      }
      if (forward >= -90.0 * bird.sizeMultiplier && forward <= 760.0 * bird.sizeMultiplier + other.combatHalfWidth() && dy <= 280.0 * bird.sizeMultiplier + other.combatHalfHeight()) {
        GooseSpecials.markUltimateTarget(bird, other, 7, dir);
      }
    }
    if (!GooseSpecials.anyMarked(bird) && closest !== null) {
      GooseSpecials.markUltimateTarget(bird, closest, 9, dir);
    }
    GooseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), Color.GOLD, 90, 12.0);
  }
  static handleState(bird, specialHeld) {
    GooseSpecials.decrementReuseTimers(bird);
    if (bird.type === 'GOOSE' && bird.health > 0) {
      GooseSpecials.buildTerritory(bird);
    }
    GooseSpecials.handleNestLife(bird);
    if (bird.health <= 0) {
      return;
    }
    GooseSpecials.handleHonk(bird, specialHeld);
    GooseSpecials.handleBargeMovement(bird);
    GooseSpecials.handleLiftMovement(bird);
    GooseSpecials.handleNestGuardTimer(bird);
    GooseSpecials.handleUltimate(bird);
  }
  static handlePostMoveState(bird) {
    if (bird.health <= 0) {
      return;
    }
    GooseSpecials.applyBargeHits(bird);
    GooseSpecials.applyLiftHits(bird);
    GooseSpecials.applyNestAura(bird);
  }
  static decrementReuseTimers(bird) {
    bird.gooseHonkReuseTimer = Math.max(0, bird.gooseHonkReuseTimer - 1);
    bird.gooseBargeReuseTimer = Math.max(0, bird.gooseBargeReuseTimer - 1);
    bird.gooseLiftReuseTimer = Math.max(0, bird.gooseLiftReuseTimer - 1);
    bird.gooseNestReuseTimer = Math.max(0, bird.gooseNestReuseTimer - 1);
    for (let i = 0; i < bird.gooseUltimateHitCooldown.length; i++) {
      bird.gooseUltimateHitCooldown[i] = Math.max(0, bird.gooseUltimateHitCooldown[i] - 1);
    }
  }
  static buildTerritory(bird) {
    if (bird.isBlocking) {
      GooseSpecials.addTerritory(bird, 0.22);
    }
    let centerPressure = 1.0 - clamp(Math.abs(bird.bodyCenterX() - 6000 * 0.5) / 780.0, 0.0, 1.0);
    if (bird.isOnGround()) {
      GooseSpecials.addTerritory(bird, 0.025 + centerPressure * 0.04);
    }
    if (bird.gooseNest !== null && bird.gooseNest.lifeFrames > 0 && GooseSpecials.distanceToNest(bird) < 180.0 * bird.sizeMultiplier) {
      GooseSpecials.addTerritory(bird, 0.08);
    }
  }
  static handleNestLife(bird) {
    if (bird.gooseNest === null) {
      return;
    }
    bird.gooseNest.lifeFrames--;
    bird.gooseNest.ageFrames++;
    bird.gooseNest.pulseCooldown = Math.max(0, bird.gooseNest.pulseCooldown - 1);
    if (bird.gooseNest.lifeFrames <= 0) {
      bird.gooseNest = null;
    }
  }
  static handleHonk(bird, specialHeld) {
    if (bird.gooseHonkTimer <= 0) {
      return;
    }
    if (!bird.gooseHonkReleased) {
      bird.gooseHonkHoldFrames++;
      let maxHold = GooseSpecials.honkMaxHoldFrames(bird);
      let minimumTellComplete = bird.gooseHonkHoldFrames >= Bird.GOOSE_HONK_MIN_HOLD_FRAMES;
      if ((minimumTellComplete && !specialHeld) || bird.gooseHonkHoldFrames >= maxHold) {
        GooseSpecials.releaseHonk(bird);
      }
    }
    bird.gooseHonkTimer--;
    if (bird.gooseHonkTimer <= 0) {
      bird.gooseHonkHoldFrames = 0;
      bird.gooseHonkReleased = false;
      bird.gooseHonkUltimate = false;
      bird.gooseHonkEmpowered = false;
      Arrays.fill(bird.gooseHonkHit, false);
    }
  }
  static releaseHonk(bird) {
    bird.gooseHonkReleased = true;
    bird.gooseHonkTimer = Bird.GOOSE_HONK_RECOVERY_FRAMES + (bird.gooseHonkEmpowered ? 4 : 0);
    let chargeRatio = GooseSpecials.honkChargeRatio(bird);
    let chargeStrength = GooseSpecials.smoothStep(chargeRatio);
    let dir = bird.gooseHonkDirection === 0 ? bird.facingDirection() : bird.gooseHonkDirection;
    let reach = GooseSpecials.honkReach(bird, chargeStrength);
    let originX = bird.bodyCenterX() + dir * 18.0 * bird.sizeMultiplier;
    let originY = bird.bodyCenterY() - 12.0 * bird.sizeMultiplier;
    let releaseColor = bird.gooseHonkEmpowered ? Color.GOLD : Color.web("#E8F5E9");
    GooseSpecials.emitBurst(bird, originX, originY, releaseColor, 12 + Math.trunc(Math.round(chargeStrength * 16.0)) + (bird.gooseHonkEmpowered ? 4 : 0), 4.8 + chargeStrength * 4.2);
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let idx = other.playerIndex;
      if (idx >= 0 && idx < bird.gooseHonkHit.length && bird.gooseHonkHit[idx]) {
        continue;
      }
      let forward = (other.bodyCenterX() - originX) * dir;
      if (forward < -other.combatHalfWidth() || forward > reach + other.combatHalfWidth()) {
        continue;
      }
      let dy = Math.abs(other.bodyCenterY() - originY);
      let cone = (58.0 + forward * 0.22 + chargeRatio * 24.0) * bird.sizeMultiplier;
      if (dy > cone + other.combatHalfHeight()) {
        continue;
      }
      if (idx >= 0 && idx < bird.gooseHonkHit.length) {
        bird.gooseHonkHit[idx] = true;
      }
      let distanceStrength = GooseSpecials.honkDistanceStrength(forward, reach);
      let launchStrength = GooseSpecials.honkLaunchStrength(forward, reach);
      let damage = Math.trunc(Math.round(7.0 + chargeStrength * 7.0 + (bird.gooseHonkEmpowered ? 3.0 : 0.0)));
      let dealt = bird.applyTrackedSpecialDamage(other, damage);
      hitAny |= dealt > 0;
      if (dealt > 0) {
        let horizontalLaunch = (4.2 + chargeStrength * 28.3 + (bird.gooseHonkEmpowered ? 1.6 : 0.0)) * launchStrength;
        let verticalLaunch = (1.6 + chargeStrength * 1.8 + (bird.gooseHonkEmpowered ? 0.6 : 0.0)) * (0.7 + distanceStrength * 0.3);
        let stunFrames = 2.0 + (chargeStrength * 6.0 + (bird.gooseHonkEmpowered ? 1.0 : 0.0)) * distanceStrength;
        let horizontalCap = 8.5 + chargeStrength * 24.5 + (bird.gooseHonkEmpowered ? 2.0 : 0.0);
        let verticalCap = 5.0 + chargeStrength * 4.0 + (bird.gooseHonkEmpowered ? 1.0 : 0.0);
        other.vx = GooseSpecials.cappedHonkVelocity(other.vx, dir, horizontalLaunch, horizontalCap);
        other.vy = GooseSpecials.cappedHonkVelocity(other.vy, -1, verticalLaunch, verticalCap);
        other.applyStun(stunFrames);
        GooseSpecials.addTerritory(bird, 7.0 + dealt * 0.16);
        GooseSpecials.emitHitBurst(bird, other, releaseColor, 10 + Math.trunc(Math.round(distanceStrength * 8.0)));
      }
    }
    bird.game.match.sounds.playGooseHonkSfx(chargeRatio, bird.gooseHonkEmpowered, hitAny);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 13 : 6);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 5 : 2);
  }
  static honkMaxHoldFrames(bird) {
    return Bird.GOOSE_HONK_MAX_HOLD_FRAMES + (bird.gooseHonkEmpowered ? 12 : 0);
  }
  static honkChargeRatio(bird) {
    return clamp(bird.gooseHonkHoldFrames / GooseSpecials.honkMaxHoldFrames(bird), 0.0, 1.0);
  }
  static honkReach(bird, chargeStrength) {
    let maxReach = bird.gooseHonkEmpowered ? 360.0 : 280.0;
    return maxReach * bird.sizeMultiplier * (0.62 + chargeStrength * 0.38);
  }
  static honkDistanceStrength(forward, reach) {
    let distanceRatio = clamp(Math.max(0.0, forward) / Math.max(1.0, reach), 0.0, 1.0);
    return 1.0 - distanceRatio * 0.65;
  }
  static honkLaunchStrength(forward, reach) {
    let distanceRatio = clamp(Math.max(0.0, forward) / Math.max(1.0, reach), 0.0, 1.0);
    return 1.0 - GooseSpecials.smoothStep(distanceRatio) * (1.0 - GooseSpecials.HONK_EDGE_LAUNCH_STRENGTH);
  }
  static cappedHonkVelocity(currentVelocity, launchDirection, impulse, maxAwaySpeed) {
    let direction = launchDirection < 0 ? -1 : 1;
    let awayVelocity = currentVelocity * direction;
    if (awayVelocity >= GooseSpecials.HONK_NO_STACK_AWAY_SPEED || awayVelocity >= maxAwaySpeed || impulse <= 0.0) {
      return currentVelocity;
    }
    let cappedAwayVelocity = Math.min(maxAwaySpeed, awayVelocity + impulse);
    return currentVelocity + direction * (cappedAwayVelocity - awayVelocity);
  }
  static smoothStep(value) {
    let clamped = clamp(value, 0.0, 1.0);
    return clamped * clamped * (3.0 - 2.0 * clamped);
  }
  static handleBargeMovement(bird) {
    if (bird.gooseBargeTimer <= 0) {
      return;
    }
    let dir = bird.gooseBargeDirection === 0 ? bird.facingDirection() : bird.gooseBargeDirection;
    let total = Bird.GOOSE_BARGE_FRAMES + (bird.gooseBargeEmpowered || bird.gooseBargeUltimate ? 6.0 : 0.0);
    let elapsed = total - bird.gooseBargeTimer;
    let speed = elapsed < 8.0 ? (bird.gooseBargeEmpowered ? 19.0 : 16.5) : elapsed < total - 7.0 ? (bird.gooseBargeEmpowered ? 15.5 : 13.0) : 7.5;
    bird.vx = dir * speed;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy + 0.08, 3.2);
    }
    if (bird.gooseBargeTimer % 4 === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() - dir * 32.0 * bird.sizeMultiplier, bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, -dir * (1.8 + bird.game.nextParticleRandom() * 2.4), -0.8 - bird.game.nextParticleRandom() * 1.6, (bird.gooseBargeEmpowered ? Color.GOLD : Color.web("#BCAAA4")).deriveColor(0, 1, 1, 0.72)));
    }
    bird.gooseBargeTimer--;
    if (bird.gooseBargeTimer <= 0) {
      bird.gooseBargeUltimate = false;
      bird.gooseBargeEmpowered = false;
      Arrays.fill(bird.gooseBargeHit, false);
    }
  }
  static applyBargeHits(bird) {
    if (bird.gooseBargeTimer <= 0) {
      return;
    }
    let dir = bird.gooseBargeDirection === 0 ? bird.facingDirection() : bird.gooseBargeDirection;
    let centerX = bird.bodyCenterX() + dir * 58.0 * bird.sizeMultiplier;
    let centerY = bird.bodyCenterY() - 2.0 * bird.sizeMultiplier;
    let reach = (bird.gooseBargeEmpowered ? 126.0 : 104.0) * bird.sizeMultiplier;
    let vertical = (bird.gooseBargeEmpowered ? 82.0 : 70.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let idx = other.playerIndex;
      if (idx >= 0 && idx < bird.gooseBargeHit.length && bird.gooseBargeHit[idx]) {
        continue;
      }
      let forward = (other.bodyCenterX() - centerX) * dir;
      let dy = Math.abs(other.bodyCenterY() - centerY);
      if (forward < -other.combatHalfWidth() || forward > reach + other.combatHalfWidth() || dy > vertical + other.combatHalfHeight()) {
        continue;
      }
      if (idx >= 0 && idx < bird.gooseBargeHit.length) {
        bird.gooseBargeHit[idx] = true;
      }
      let bite = forward < (58.0 + other.combatHalfWidth()) * bird.sizeMultiplier;
      let dealt = bird.applyTrackedSpecialDamage(other, bite ? (bird.gooseBargeEmpowered ? 16 : 12) : (bird.gooseBargeEmpowered ? 13 : 9));
      if (dealt > 0) {
        other.vx += dir * (bite ? (bird.gooseBargeEmpowered ? 14.0 : 11.2) : 8.6);
        other.vy -= bite ? (bird.gooseBargeEmpowered ? 6.8 : 5.1) : 3.0;
        other.applyStun(bite ? (bird.gooseBargeEmpowered ? 15 : 11) : 7);
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bite ? 16 : 9);
        bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bite ? 7 : 4);
        GooseSpecials.addTerritory(bird, 9.0 + dealt * 0.14);
        GooseSpecials.emitHitBurst(bird, other, bird.gooseBargeEmpowered ? Color.GOLD : Color.web("#FFB74D"), bite ? 26 : 16);
      }
    }
  }
  static handleLiftMovement(bird) {
    if (bird.gooseLiftTimer <= 0) {
      return;
    }
    let dir = bird.gooseLiftDirection === 0 ? bird.facingDirection() : bird.gooseLiftDirection;
    if (bird.gooseLiftTimer > 12) {
      bird.vy = Math.min(bird.vy, bird.gooseLiftEmpowered ? -12.0 : -10.2);
      bird.vx += dir * (bird.gooseLiftEmpowered ? 0.2 : 0.14);
    }
    if (bird.gooseLiftTimer % 5 === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 56.0 * bird.sizeMultiplier, bird.bodyBottomY(), (bird.game.nextParticleRandom() - 0.5) * 3.0, -2.5 - bird.game.nextParticleRandom() * 4.5, (bird.gooseLiftEmpowered ? Color.GOLD : Color.web("#E0F2F1")).deriveColor(0, 1, 1, 0.66)));
    }
    bird.gooseLiftTimer--;
    if (bird.gooseLiftTimer <= 0) {
      bird.gooseLiftUltimate = false;
      bird.gooseLiftEmpowered = false;
      Arrays.fill(bird.gooseLiftHit, false);
      if (bird.isOnGround()) {
        bird.applySpecialLandingLag(10);
      }
    }
  }
  static applyLiftHits(bird) {
    if (bird.gooseLiftTimer <= 0) {
      return;
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() + 14.0 * bird.sizeMultiplier;
    let reach = (bird.gooseLiftEmpowered ? 92.0 : 72.0) * bird.sizeMultiplier;
    let vertical = (bird.gooseLiftEmpowered ? 102.0 : 84.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let idx = other.playerIndex;
      if (idx >= 0 && idx < bird.gooseLiftHit.length && bird.gooseLiftHit[idx]) {
        continue;
      }
      if (Math.abs(other.bodyCenterX() - centerX) > reach + other.combatHalfWidth() || Math.abs(other.bodyCenterY() - centerY) > vertical + other.combatHalfHeight()) {
        continue;
      }
      if (idx >= 0 && idx < bird.gooseLiftHit.length) {
        bird.gooseLiftHit[idx] = true;
      }
      let dealt = bird.applyTrackedSpecialDamage(other, bird.gooseLiftEmpowered ? 9 : 6);
      if (dealt > 0) {
        let push = Math.sign(other.bodyCenterX() - centerX);
        if (push === 0.0) {
          push = bird.facingDirection();
        }
        other.vx += push * (bird.gooseLiftEmpowered ? 5.4 : 3.7);
        other.vy -= bird.gooseLiftEmpowered ? 9.0 : 6.8;
        other.applyStun(bird.gooseLiftEmpowered ? 9 : 7);
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.gooseLiftEmpowered ? 10 : 6);
        bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.gooseLiftEmpowered ? 5 : 3);
        GooseSpecials.addTerritory(bird, 10.0 + dealt * 0.18);
        GooseSpecials.emitHitBurst(bird, other, bird.gooseLiftEmpowered ? Color.GOLD : Color.web("#E0F2F1"), 18);
      }
    }
  }
  static handleNestGuardTimer(bird) {
    if (bird.gooseNestGuardTimer > 0) {
      bird.vx *= 0.78;
      GooseSpecials.addTerritory(bird, 0.1);
      bird.gooseNestGuardTimer--;
      if (bird.gooseNestGuardTimer <= 0) {
        bird.gooseNestGuardUltimate = false;
        bird.gooseNestEmpowered = false;
      }
    }
    if (bird.gooseNestCounterTimer > 0) {
      bird.gooseNestCounterTimer--;
      if (bird.gooseNestCounterTimer <= 0) {
        bird.gooseNestCounterUltimate = false;
        Arrays.fill(bird.gooseNestCounterHit, false);
      }
    }
  }
  static tryNestCounter(defender, attacker, scaledDamage) {
    if (defender.type !== 'GOOSE' || attacker === null || attacker.health <= 0) {
      return false;
    }
    if (defender.gooseNestGuardTimer <= 0 || defender.gooseNestCounterTimer > 0) {
      return false;
    }
    let range = (defender.gooseNestGuardUltimate ? 260.0 : 210.0) * defender.sizeMultiplier;
    let attackerNearDefender = defender.combatDistanceTo(attacker) <= range + attacker.combatRadius();
    let attackerNearNest = defender.gooseNest !== null && Math.hypot(attacker.bodyCenterX() - defender.gooseNest.x, attacker.bodyCenterY() - defender.gooseNest.y) <= range + attacker.combatRadius();
    if (!attackerNearDefender && !attackerNearNest) {
      return false;
    }
    defender.gooseNestCounterTimer = defender.gooseNestGuardUltimate ? Bird.GOOSE_COUNTER_ULTIMATE_BURST_FRAMES : Bird.GOOSE_COUNTER_BURST_FRAMES;
    defender.gooseNestCounterUltimate = defender.gooseNestGuardUltimate || scaledDamage >= 18.0;
    defender.gooseNestGuardTimer = 0;
    defender.gooseNestGuardUltimate = false;
    Arrays.fill(defender.gooseNestCounterHit, false);
    defender.attackAnimationTimer = Math.max(defender.attackAnimationTimer, poseFrames(defender, defender.gooseNestCounterTimer + 6));
    defender.game.shakeIntensity = Math.max(defender.game.shakeIntensity, defender.gooseNestCounterUltimate ? 20 : 14);
    defender.game.hitstopFrames = Math.max(defender.game.hitstopFrames, defender.gooseNestCounterUltimate ? 8 : 5);
    defender.game.match.addToKillFeed(defender.shortName() + " countered from the Nest Guard!");
    GooseSpecials.counterHit(defender, attacker);
    GooseSpecials.addTerritory(defender, 18.0);
    return true;
  }
  static counterHit(defender, attacker) {
    let dir = attacker.bodyCenterX() >= defender.bodyCenterX() ? 1 : -1;
    let dealt = GooseSpecials.recordDirectSpecialDamage(defender, attacker, defender.gooseNestCounterUltimate ? 18 : 12);
    if (dealt > 0) {
      attacker.vx += dir * (defender.gooseNestCounterUltimate ? 11.5 : 8.8);
      attacker.vy -= defender.gooseNestCounterUltimate ? 6.8 : 4.8;
      attacker.applyStun(defender.gooseNestCounterUltimate ? 16 : 11);
      GooseSpecials.emitHitBurst(defender, attacker, defender.gooseNestCounterUltimate ? Color.GOLD : Color.web("#FFF176"), 30);
    }
  }
  static applyNestAura(bird) {
    let nest = bird.gooseNest;
    if (nest === null || nest.lifeFrames <= 0 || bird.health <= 0) {
      return;
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let dx = Math.abs(other.bodyCenterX() - nest.x);
      let dy = Math.abs(other.bodyCenterY() - nest.y);
      if (dx > (nest.ultimate ? 132.0 : 112.0) * bird.sizeMultiplier + other.combatHalfWidth() || dy > (nest.ultimate ? 74.0 : 58.0) * bird.sizeMultiplier + other.combatHalfHeight()) {
        continue;
      }
      other.vx *= nest.ultimate ? 0.88 : 0.92;
      if (nest.pulseCooldown <= 0) {
        let dealt = bird.applyTrackedSpecialDamage(other, nest.ultimate ? 6 : 3);
        if (dealt > 0) {
          let dir = Math.sign(other.bodyCenterX() - nest.x);
          if (dir === 0.0) {
            dir = bird.facingDirection();
          }
          other.vx += dir * (nest.ultimate ? 4.0 : 2.6);
          other.vy -= nest.ultimate ? 2.2 : 1.3;
          other.applyStun(nest.ultimate ? 6 : 4);
          GooseSpecials.addTerritory(bird, 8.0);
          GooseSpecials.emitHitBurst(bird, other, nest.ultimate ? Color.GOLD : Color.web("#8BC5A1"), 10);
        }
        nest.pulseCooldown = nest.ultimate ? 24 : 32;
        if (bird.gooseNest !== nest) {
          return;
        }
      }
    }
  }
  static handleUltimate(bird) {
    if (bird.gooseUltimateTimer <= 0) {
      return;
    }
    let elapsed = Bird.GOOSE_ULTIMATE_FRAMES - bird.gooseUltimateTimer;
    let waveFrames = [30, 58, 86, 114];
    while (bird.gooseUltimateWaveIndex < waveFrames.length && elapsed >= waveFrames[bird.gooseUltimateWaveIndex]) {
      GooseSpecials.applyUltimateWave(bird, bird.gooseUltimateWaveIndex);
      bird.gooseUltimateWaveIndex++;
    }
    if (!bird.gooseUltimateFinalHitResolved && elapsed >= 145) {
      GooseSpecials.applyUltimateFinal(bird);
      bird.gooseUltimateFinalHitResolved = true;
    }
    bird.gooseUltimateTimer--;
    if (bird.gooseUltimateTimer <= 0) {
      Arrays.fill(bird.gooseUltimateMarked, false);
      Arrays.fill(bird.gooseUltimateHitCooldown, 0);
      bird.gooseUltimateWaveIndex = 0;
      bird.gooseUltimateFinalHitResolved = false;
    }
  }
  static applyUltimateWave(bird, waveIndex) {
    let dir = waveIndex % 2 === 0 ? bird.gooseUltimateDirection : -bird.gooseUltimateDirection;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let idx = other.playerIndex;
      let marked = idx >= 0 && idx < bird.gooseUltimateMarked.length && bird.gooseUltimateMarked[idx];
      let laneY = 150.0 + waveIndex * 105.0;
      let inLane = Math.abs(other.bodyCenterY() - laneY) <= 120.0 + other.combatHalfHeight();
      if (!marked && !inLane) {
        continue;
      }
      let dealt = bird.applyTrackedSpecialDamage(other, marked ? 11 : 8);
      if (dealt > 0) {
        hitAny = true;
        other.vx += dir * (marked ? 11.0 : 8.0);
        other.vy -= marked ? 5.0 : 3.2;
        other.applyStun(marked ? 11 : 7);
        GooseSpecials.emitHitBurst(bird, other, Color.GOLD, marked ? 18 : 10);
      }
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 14 : 7);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 4 : 2);
  }
  static applyUltimateFinal(bird) {
    let hitAny = false;
    let dir = bird.gooseUltimateDirection === 0 ? bird.facingDirection() : bird.gooseUltimateDirection;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let idx = other.playerIndex;
      let marked = idx >= 0 && idx < bird.gooseUltimateMarked.length && bird.gooseUltimateMarked[idx];
      let dist = Math.hypot(other.bodyCenterX() - bird.bodyCenterX(), other.bodyCenterY() - bird.bodyCenterY());
      if (!marked && dist > 560.0 * bird.sizeMultiplier) {
        continue;
      }
      let dealt = bird.applyTrackedSpecialDamage(other, marked ? 30 : 22);
      if (dealt > 0) {
        hitAny = true;
        let launchDir = other.bodyCenterX() >= bird.bodyCenterX() ? 1 : -1;
        if (Math.abs(other.bodyCenterX() - bird.bodyCenterX()) < 30.0 * bird.sizeMultiplier) {
          launchDir = dir;
        }
        other.vx += launchDir * (marked ? 22.0 : 17.0);
        other.vy -= marked ? 13.0 : 9.0;
        other.applyStun(marked ? 28 : 19);
        GooseSpecials.emitHitBurst(bird, other, Color.GOLD, 44);
      }
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 32 : 18);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 13 : 7);
  }
  static markUltimateTarget(bird, other, damage, dir) {
    let idx = other.playerIndex;
    if (idx >= 0 && idx < bird.gooseUltimateMarked.length) {
      bird.gooseUltimateMarked[idx] = true;
    }
    let dealt = bird.applyTrackedSpecialDamage(other, damage);
    if (dealt > 0) {
      other.vx += dir * 4.5;
      other.vy -= 2.0;
      other.applyStun(20);
      GooseSpecials.emitHitBurst(bird, other, Color.GOLD, 14);
    }
  }
  static anyMarked(bird) {
    for (let marked of bird.gooseUltimateMarked) {
      if (marked) {
        return true;
      }
    }
    return false;
  }
  static reset(bird, clearObjects) {
    bird.gooseHonkTimer = 0;
    bird.gooseHonkHoldFrames = 0;
    bird.gooseHonkDirection = bird.facingDirection();
    bird.gooseHonkUltimate = false;
    bird.gooseHonkEmpowered = false;
    bird.gooseHonkReleased = false;
    Arrays.fill(bird.gooseHonkHit, false);
    bird.gooseBargeTimer = 0;
    bird.gooseBargeDirection = bird.facingDirection();
    bird.gooseBargeUltimate = false;
    bird.gooseBargeEmpowered = false;
    Arrays.fill(bird.gooseBargeHit, false);
    bird.gooseLiftTimer = 0;
    bird.gooseLiftDirection = bird.facingDirection();
    bird.gooseLiftUltimate = false;
    bird.gooseLiftEmpowered = false;
    Arrays.fill(bird.gooseLiftHit, false);
    bird.gooseNestGuardTimer = 0;
    bird.gooseNestCounterTimer = 0;
    bird.gooseNestGuardUltimate = false;
    bird.gooseNestCounterUltimate = false;
    bird.gooseNestEmpowered = false;
    Arrays.fill(bird.gooseNestCounterHit, false);
    bird.gooseUltimateTimer = 0;
    bird.gooseUltimateDirection = bird.facingDirection();
    bird.gooseUltimateWaveIndex = 0;
    bird.gooseUltimateFinalHitResolved = false;
    Arrays.fill(bird.gooseUltimateMarked, false);
    Arrays.fill(bird.gooseUltimateHitCooldown, 0);
    if (clearObjects) {
      bird.gooseHonkReuseTimer = 0;
      bird.gooseBargeReuseTimer = 0;
      bird.gooseLiftReuseTimer = 0;
      bird.gooseLiftUsed = false;
      bird.gooseNestReuseTimer = 0;
      bird.gooseNest = null;
      bird.gooseTerritoryMeter = 0.0;
    }
  }
  static consumeTerritoryIfReady(bird) {
    if (bird.gooseTerritoryMeter < Bird.GOOSE_TERRITORY_MAX) {
      return false;
    }
    bird.gooseTerritoryMeter = 0.0;
    bird.game.match.addToKillFeed(bird.shortName() + " spent TERRITORY for an empowered special!");
    return true;
  }
  static addTerritory(bird, amount) {
    if (bird.type !== 'GOOSE' || amount <= 0.0 || bird.health <= 0) {
      return;
    }
    bird.gooseTerritoryMeter = clamp(bird.gooseTerritoryMeter + amount, 0.0, Bird.GOOSE_TERRITORY_MAX);
  }
  static distanceToNest(bird) {
    if (bird.gooseNest === null) {
      return Infinity;
    }
    return Math.hypot(bird.bodyCenterX() - bird.gooseNest.x, bird.bodyCenterY() - bird.gooseNest.y);
  }
  static recordDirectSpecialDamage(bird, target, rawDamage) {
    if (target === null || target.health <= 0) {
      return 0;
    }
    let oldHealth = target.health;
    let dealt = Math.trunc(bird.applyUnshieldedDamageTo(target, rawDamage));
    if (dealt <= 0) {
      return 0;
    }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    bird.confirmSpecialHit(dealt, Color.GOLD);
    if (target.health <= 0 && oldHealth > 0) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    return dealt;
  }
  static emitHitBurst(bird, target, color, requested) {
    let count = bird.scaledParticleCount(requested);
    for (let i = 0; i < count; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.0 + bird.game.nextParticleRandom() * 5.5;
      bird.game.particles.push(new Particle(target.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * target.combatHalfWidth(), target.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * target.combatHalfHeight(), Math.cos(angle) * speed, Math.sin(angle) * speed - 1.4, color.deriveColor(0, 1, 1, 0.74)));
    }
  }
  static emitBurst(bird, x, y, color, requested, maxSpeed) {
    let count = bird.scaledParticleCount(requested);
    for (let i = 0; i < count; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.0 + bird.game.nextParticleRandom() * maxSpeed;
      bird.game.particles.push(new Particle(x + (bird.game.nextParticleRandom() - 0.5) * 24.0 * bird.sizeMultiplier, y + (bird.game.nextParticleRandom() - 0.5) * 18.0 * bird.sizeMultiplier, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.4, color.deriveColor(0, 1, 1, 0.72)));
    }
  }
}

export class GrinchPresent {
  x = 0;
  y = 0;
  ultimate = false;
  ageFrames = 0;
  fuseFrames = 0;
  constructor(x, y, ultimate) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.fuseFrames = ultimate ? Bird.GRINCH_PRESENT_FUSE_FRAMES + 30 : Bird.GRINCH_PRESENT_FUSE_FRAMES;
  }
  armed() {
    return this.ageFrames >= Bird.GRINCH_PRESENT_ARM_FRAMES;
  }
}

export class GrinchhawkSpecials {
  static MIDNIGHT_GIFTSTORM_MOVE = "Midnight Giftstorm";
  static EJECTED_SLEIGH_FALL_SPEED = 6.0;
  static EJECTED_SLEIGH_HOLD_FRAMES = 24;
  static EJECTED_SLEIGH_COAST_FRAMES = 240;
  static EJECTED_SLEIGH_REST_FRAMES = 30;
  static GIFTSTORM_KIND_COAL = 0;
  static GIFTSTORM_KIND_FROST = 1;
  static GIFTSTORM_KIND_CHIMNEY = 2;
  static GIFTSTORM_KIND_FAKE_HEAL = 3;
  static use(bird, ultimate) {
    if (ultimate) {
      GrinchhawkSpecials.startMidnightGiftstorm(bird);
      return;
    }
    switch (bird.selectGrinchhawkSpecialVariant()) {
      case 'NEUTRAL': {
        GrinchhawkSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        GrinchhawkSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        GrinchhawkSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        GrinchhawkSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static handleState(bird, jumpJustPressed, gameSpeed, gettingOff, forcedOff) {
    let neutralCopy = bird.mockingbirdCopiedNeutralFrom('GRINCHHAWK');
    if (bird.type !== 'GRINCHHAWK' && !neutralCopy) {
      return;
    }
    if (bird.stunTime > 0.0) {
      if (bird.grinchSleighRiding) {
        GrinchhawkSpecials.dismountSleigh(bird, false);
      }
      GrinchhawkSpecials.reset(bird, false);
      if (neutralCopy) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
    }
    if (bird.grinchHeartSnatchTimer > 0) {
      bird.grinchHeartSnatchTimer--;
      if (GrinchhawkSpecials.heartSnatchActive(bird)) {
        GrinchhawkSpecials.applyHeartSnatchHit(bird);
      }
    }
    if (bird.type !== 'GRINCHHAWK') {
      return;
    }
    GrinchhawkSpecials.handleMidnightGiftstorm(bird);
    GrinchhawkSpecials.handleSleigh(bird, jumpJustPressed, gameSpeed, gettingOff, forcedOff);
    GrinchhawkSpecials.handleChimneyFlap(bird);
    GrinchhawkSpecials.handlePresent(bird);
  }
  static startMidnightGiftstorm(bird) {
    GrinchhawkSpecials.reset(bird, true);
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.grinchGiftstormTimer = Bird.GRINCH_MIDNIGHT_GIFTSTORM_FRAMES;
    bird.grinchGiftstormDropIndex = 0;
    bird.grinchGiftstormFinalResolved = false;
    bird.grinchGiftstormDirection = dir;
    bird.grinchGiftstormSleighX = GrinchhawkSpecials.giftstormSleighX(bird, 0);
    bird.grinchGiftstormSleighY = GrinchhawkSpecials.giftstormSleighY(bird, 0);
    bird.grinchGiftstormLastDropX = bird.bodyCenterX();
    bird.grinchGiftstormLastDropY = GrinchhawkSpecials.presentSurfaceY(bird, bird.bodyCenterX());
    bird.grinchGiftstormLastDropKind = GrinchhawkSpecials.GIFTSTORM_KIND_COAL;
    bird.grinchGiftstormDropFxTimer = 0;
    Arrays.fill(bird.grinchGiftstormFinalHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 26));
    bird.vx *= bird.isOnGround() ? 0.28 : 0.46;
    bird.vy = Math.min(bird.vy, -4.2);
    GrinchhawkSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY() - 28.0 * bird.sizeMultiplier, dir, 70, Color.web("#B2FF59"));
    bird.game.match.addToKillFeed(bird.shortName() + " called the Midnight Giftstorm!");
  }
  static handleMidnightGiftstorm(bird) {
    if (bird.grinchGiftstormTimer <= 0) {
      return;
    }
    if (bird.health <= 0) {
      GrinchhawkSpecials.clearMidnightGiftstorm(bird);
      return;
    }
    let elapsed = Bird.GRINCH_MIDNIGHT_GIFTSTORM_FRAMES - bird.grinchGiftstormTimer;
    bird.grinchGiftstormSleighX = GrinchhawkSpecials.giftstormSleighX(bird, elapsed);
    bird.grinchGiftstormSleighY = GrinchhawkSpecials.giftstormSleighY(bird, elapsed);
    if (bird.grinchGiftstormDropFxTimer > 0) {
      bird.grinchGiftstormDropFxTimer--;
    }
    while (bird.grinchGiftstormDropIndex < Bird.GRINCH_MIDNIGHT_GIFTSTORM_PRESENT_COUNT && elapsed >= Bird.GRINCH_MIDNIGHT_GIFTSTORM_DROP_START_FRAME + bird.grinchGiftstormDropIndex * Bird.GRINCH_MIDNIGHT_GIFTSTORM_DROP_INTERVAL) {
      GrinchhawkSpecials.resolveGiftstormDrop(bird, bird.grinchGiftstormDropIndex);
      bird.grinchGiftstormDropIndex++;
    }
    if (elapsed >= Bird.GRINCH_MIDNIGHT_GIFTSTORM_FINAL_FRAME && elapsed <= Bird.GRINCH_MIDNIGHT_GIFTSTORM_FINAL_FRAME + Bird.GRINCH_MIDNIGHT_GIFTSTORM_FINAL_ACTIVE_FRAMES) {
      GrinchhawkSpecials.resolveGiftstormFinalDive(bird);
    }
    if ((bird.grinchGiftstormTimer & 7) === 0) {
      GrinchhawkSpecials.emitBurst(bird, bird.grinchGiftstormSleighX, bird.grinchGiftstormSleighY + 8.0 * bird.sizeMultiplier, -bird.grinchGiftstormDirection, 8, Color.web("#7CB342"));
    }
    bird.grinchGiftstormTimer--;
    if (bird.grinchGiftstormTimer <= 0) {
      bird.grinchGiftstormTimer = 0;
      bird.grinchGiftstormDropFxTimer = Math.max(bird.grinchGiftstormDropFxTimer, 10);
    }
  }
  static giftstormFinalDiveActive(bird) {
    if (bird === null || bird.grinchGiftstormTimer <= 0) {
      return false;
    }
    let elapsed = Bird.GRINCH_MIDNIGHT_GIFTSTORM_FRAMES - bird.grinchGiftstormTimer;
    return elapsed >= Bird.GRINCH_MIDNIGHT_GIFTSTORM_FINAL_FRAME && elapsed <= Bird.GRINCH_MIDNIGHT_GIFTSTORM_FINAL_FRAME + Bird.GRINCH_MIDNIGHT_GIFTSTORM_FINAL_ACTIVE_FRAMES;
  }
  static giftstormDropX(bird, index) {
    let left = GrinchhawkSpecials.giftstormLeftBound(bird);
    let right = GrinchhawkSpecials.giftstormRightBound(bird);
    let target = GrinchhawkSpecials.selectGiftstormTarget(bird, index);
    if (target !== null) {
      let offset = index === 0 ? 0.0 : ((((index * 73) + (bird.playerIndex + 3) * 41) % 7) - 3) * 38.0;
      return GrinchhawkSpecials.clampGiftstormX(left, right, target.bodyCenterX() + offset, 70.0);
    }
    let lane = (((index * 137) + (bird.playerIndex + 5) * 53) % 997) / 996.0;
    return left + 90.0 + lane * Math.max(1.0, right - left - 180.0);
  }
  static giftstormDropY(bird, index) {
    return GrinchhawkSpecials.presentSurfaceY(bird, GrinchhawkSpecials.giftstormDropX(bird, index));
  }
  static giftstormDropKind(index) {
    return mod(index, 4);
  }
  static giftstormDropColor(kind) {
    return (() => { switch (kind) {
      case GrinchhawkSpecials.GIFTSTORM_KIND_FROST: {
        return Color.web("#80DEEA");
      }
      case GrinchhawkSpecials.GIFTSTORM_KIND_CHIMNEY: {
        return Color.web("#B0BEC5");
      }
      case GrinchhawkSpecials.GIFTSTORM_KIND_FAKE_HEAL: {
        return Color.web("#B2FF59");
      }
      default: {
        return Color.web("#263238");
      }
    } })();
  }
  static resolveGiftstormDrop(bird, index) {
    let kind = GrinchhawkSpecials.giftstormDropKind(index);
    let x = GrinchhawkSpecials.giftstormDropX(bird, index);
    let y = GrinchhawkSpecials.giftstormDropY(bird, index);
    bird.grinchGiftstormLastDropX = x;
    bird.grinchGiftstormLastDropY = y;
    bird.grinchGiftstormLastDropKind = kind;
    bird.grinchGiftstormDropFxTimer = 26;
    let radius = (() => { switch (kind) {
      case GrinchhawkSpecials.GIFTSTORM_KIND_FROST: {
        return 132.0;
      }
      case GrinchhawkSpecials.GIFTSTORM_KIND_CHIMNEY: {
        return 116.0;
      }
      case GrinchhawkSpecials.GIFTSTORM_KIND_FAKE_HEAL: {
        return 124.0;
      }
      default: {
        return 112.0;
      }
    } })() * bird.sizeMultiplier;
    let centerY = y - 38.0 * bird.sizeMultiplier;
    let rawDamage = (() => { switch (kind) {
      case GrinchhawkSpecials.GIFTSTORM_KIND_FROST: {
        return 6;
      }
      case GrinchhawkSpecials.GIFTSTORM_KIND_CHIMNEY: {
        return 7;
      }
      case GrinchhawkSpecials.GIFTSTORM_KIND_FAKE_HEAL: {
        return 8;
      }
      default: {
        return 9;
      }
    } })();
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - x;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > radius * 0.82 + other.combatHalfHeight()) { continue; }
      let dealt = bird.applyTrackedSpecialDamage(other, rawDamage);
      if (dealt <= 0) { continue; }
      hitAny = true;
      let pushDir = Math.sign(dx);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      switch (kind) {
        case GrinchhawkSpecials.GIFTSTORM_KIND_FROST: {
          {
            other.vx *= 0.35;
            other.vy = Math.min(other.vy, -4.0);
            other.applyStun(18);
          }
          break;
        }
        case GrinchhawkSpecials.GIFTSTORM_KIND_CHIMNEY: {
          {
            other.vx += pushDir * 5.5;
            other.vy -= 14.0;
            other.applyStun(10);
          }
          break;
        }
        case GrinchhawkSpecials.GIFTSTORM_KIND_FAKE_HEAL: {
          {
            other.vx += pushDir * 7.5;
            other.vy -= 8.0;
            bird.heal(Math.max(3.0, dealt * 0.35));
          }
          break;
        }
        default: {
          {
            other.vx += pushDir * 9.0;
            other.vy -= 7.0;
          }
          break;
        }
      }
    }
    GrinchhawkSpecials.emitBurst(bird, x, centerY, 0.0, hitAny ? 34 : 24, GrinchhawkSpecials.giftstormDropColor(kind));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 11 : 7);
  }
  static resolveGiftstormFinalDive(bird) {
    if (bird.grinchGiftstormFinalResolved) {
      return;
    }
    let left = GrinchhawkSpecials.giftstormLeftBound(bird);
    let right = GrinchhawkSpecials.giftstormRightBound(bird);
    let dir = bird.grinchGiftstormDirection === 0 ? bird.facingDirection() : bird.grinchGiftstormDirection;
    let startX = dir > 0 ? left - 180.0 : right + 180.0;
    let endX = dir > 0 ? right + 180.0 : left - 180.0;
    let middleX = (left + right) * 0.5;
    let endY = Math.min(2400 - 64.0, GrinchhawkSpecials.presentSurfaceY(bird, middleX) - 72.0);
    bird.grinchGiftstormFinalStartX = startX;
    bird.grinchGiftstormFinalStartY = -100 + 96.0;
    bird.grinchGiftstormFinalEndX = endX;
    bird.grinchGiftstormFinalEndY = endY;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.grinchGiftstormFinalHit.length) { continue; }
      if (bird.grinchGiftstormFinalHit[other.playerIndex]) { continue; }
      let distance = GrinchhawkSpecials.distancePointToSegment(other.bodyCenterX(), other.bodyCenterY(), bird.grinchGiftstormFinalStartX, bird.grinchGiftstormFinalStartY, bird.grinchGiftstormFinalEndX, bird.grinchGiftstormFinalEndY);
      if (distance > 116.0 * bird.sizeMultiplier + Math.max(other.combatHalfWidth(), other.combatHalfHeight())) {
        continue;
      }
      bird.grinchGiftstormFinalHit[other.playerIndex] = true;
      let dealt = bird.applyTrackedSpecialDamage(other, 30);
      if (dealt <= 0) { continue; }
      hitAny = true;
      let pushDir = Math.sign(other.bodyCenterX() - bird.bodyCenterX());
      if (pushDir === 0.0) {
        pushDir = dir;
      }
      other.vx += pushDir * 18.5;
      other.vy -= 16.0;
      other.applyStun(24);
      bird.game.match.addToKillFeed(bird.shortName() + " gift-box slammed " + other.shortName() + "! -" + dealt + " HP");
    }
    bird.grinchGiftstormFinalResolved = true;
    bird.grinchGiftstormDropFxTimer = Math.max(bird.grinchGiftstormDropFxTimer, 30);
    GrinchhawkSpecials.emitBurst(bird, bird.grinchGiftstormFinalEndX, bird.grinchGiftstormFinalEndY, -dir, hitAny ? 86 : 58, Color.web("#B2FF59"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 22 : 15);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 6 : 3);
  }
  static giftstormLeftBound(bird) {
    return bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() - 120.0 : -80.0;
  }
  static giftstormRightBound(bird) {
    return bird.usesIslandBounds() ? bird.game.battlefieldRightBound() + 120.0 : 6000 + 80.0;
  }
  static clampGiftstormX(left, right, value, margin) {
    let min = left + margin;
    let max = right - margin;
    if (min > max) {
      return (left + right) * 0.5;
    }
    return clamp(value, min, max);
  }
  static giftstormSleighX(bird, elapsed) {
    let left = GrinchhawkSpecials.giftstormLeftBound(bird);
    let right = GrinchhawkSpecials.giftstormRightBound(bird);
    let progress = clamp(elapsed / Bird.GRINCH_MIDNIGHT_GIFTSTORM_FRAMES, 0.0, 1.0);
    let eased = 0.5 - Math.cos(progress * Math.PI) * 0.5;
    let sweep = bird.grinchGiftstormDirection >= 0 ? left + 150.0 + eased * Math.max(1.0, right - left - 300.0) : right - 150.0 - eased * Math.max(1.0, right - left - 300.0);
    return sweep + Math.sin(elapsed * 0.18) * 34.0;
  }
  static giftstormSleighY(bird, elapsed) {
    return -100 + 132.0 + Math.sin(elapsed * 0.21 + bird.playerIndex) * 18.0;
  }
  static selectGiftstormTarget(bird, index) {
    let best = null;
    let bestScore = Infinity;
    let anchorX = index === 0 ? bird.bodyCenterX() : GrinchhawkSpecials.giftstormSleighX(bird, Bird.GRINCH_MIDNIGHT_GIFTSTORM_DROP_START_FRAME + index * Bird.GRINCH_MIDNIGHT_GIFTSTORM_DROP_INTERVAL);
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - anchorX;
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let score = dx * dx + dy * dy * 0.28 + index * 0.001 * (other.playerIndex + 1);
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best;
  }
  static distancePointToSegment(px, py, ax, ay, bx, by) {
    let vx = bx - ax;
    let vy = by - ay;
    let lenSq = vx * vx + vy * vy;
    if (lenSq <= 1.0E-4) {
      return Math.hypot(px - ax, py - ay);
    }
    let t = ((px - ax) * vx + (py - ay) * vy) / lenSq;
    t = clamp(t, 0.0, 1.0);
    let cx = ax + vx * t;
    let cy = ay + vy * t;
    return Math.hypot(px - cx, py - cy);
  }
  static clearMidnightGiftstorm(bird) {
    bird.grinchGiftstormTimer = 0;
    bird.grinchGiftstormDropIndex = 0;
    bird.grinchGiftstormFinalResolved = false;
    bird.grinchGiftstormDirection = 1;
    bird.grinchGiftstormSleighX = 0.0;
    bird.grinchGiftstormSleighY = 0.0;
    bird.grinchGiftstormFinalStartX = 0.0;
    bird.grinchGiftstormFinalStartY = 0.0;
    bird.grinchGiftstormFinalEndX = 0.0;
    bird.grinchGiftstormFinalEndY = 0.0;
    bird.grinchGiftstormLastDropX = 0.0;
    bird.grinchGiftstormLastDropY = 0.0;
    bird.grinchGiftstormLastDropKind = 0;
    bird.grinchGiftstormDropFxTimer = 0;
    Arrays.fill(bird.grinchGiftstormFinalHit, false);
  }
  static handleSleigh(bird, jumpJustPressed, gameSpeed, gettingOff, forcedOff) {
    if (!bird.grinchSleighActive) {
      return;
    }
    bird.grinchSleighTimer = Math.max(0, bird.grinchSleighTimer - Math.max(1, Math.trunc(Math.ceil(gameSpeed))));
    let dir = bird.grinchSleighDirection === 0 ? bird.facingDirection() : bird.grinchSleighDirection;
    let speed = (bird.grinchSleighUltimate ? Bird.GRINCH_SLEIGH_SPEED + 4.0 : Bird.GRINCH_SLEIGH_SPEED) * Math.max(0.6, gameSpeed);
    if (bird.grinchSleighRiding) {
      bird.grinchSleighX = bird.bodyCenterX();
      bird.grinchSleighY = bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
      bird.facingRight = dir > 0;
      if (jumpJustPressed || gettingOff || forcedOff) {
        GrinchhawkSpecials.dismountSleigh(bird, jumpJustPressed && !forcedOff);
      } else {
        bird.vx = dir * speed;
        bird.vy = Math.min(bird.vy, bird.isOnGround() ? -0.6 : 1.2);
        GrinchhawkSpecials.applySleighHits(bird, false);
      }
    } else {
      let linearCoastRatio = clamp((bird.grinchSleighTimer - GrinchhawkSpecials.EJECTED_SLEIGH_REST_FRAMES) / GrinchhawkSpecials.EJECTED_SLEIGH_COAST_FRAMES, 0.0, 1.0);
      let coastRatio = linearCoastRatio * linearCoastRatio * (3.0 - 2.0 * linearCoastRatio);
      let inheritedSpeed = bird.grinchSleighUltimate ? Bird.GRINCH_SLEIGH_SPEED + 4.0 : Bird.GRINCH_SLEIGH_SPEED;
      bird.grinchSleighX += dir * inheritedSpeed * coastRatio * Math.max(0.6, gameSpeed);
      let previousY = bird.grinchSleighY;
      let surfaceY = GrinchhawkSpecials.sleighSurfaceY(bird, bird.grinchSleighX);
      let nextY = previousY + GrinchhawkSpecials.EJECTED_SLEIGH_FALL_SPEED * Math.max(0.6, gameSpeed);
      let supported = Number.isFinite(surfaceY) && Math.abs(surfaceY - previousY) <= 1.0;
      let landed = Number.isFinite(surfaceY) && surfaceY > previousY + 0.001 && nextY >= surfaceY;
      if (supported || landed) {
        bird.grinchSleighY = surfaceY;
      } else {
        bird.grinchSleighY = nextY;
      }
      GrinchhawkSpecials.applySleighHits(bird, true);
    }
    let leftBound = bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() - 80.0 : -120.0;
    let rightBound = bird.usesIslandBounds() ? bird.game.battlefieldRightBound() + 80.0 : 6000 + 120.0;
    if (bird.grinchSleighTimer <= 0 || bird.grinchSleighX < leftBound || bird.grinchSleighX > rightBound || bird.health <= 0) {
      GrinchhawkSpecials.crashSleigh(bird);
    } else { if ((bird.grinchSleighTimer & 3) === 0) {
      GrinchhawkSpecials.emitBurst(bird, bird.grinchSleighX - dir * 42.0 * bird.sizeMultiplier, bird.grinchSleighY - 9.0 * bird.sizeMultiplier, -dir, bird.grinchSleighUltimate ? 4 : 3, bird.grinchSleighUltimate ? Color.GOLD : Color.web("#EF9A9A"));
    } }
  }
  static sleighSurfaceY(bird, sleighX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 + 8.0 * bird.sizeMultiplier : Infinity;
    let sourceY = Number.isFinite(bird.grinchSleighY) && bird.grinchSleighY !== 0.0 ? bird.grinchSleighY - 42.0 * bird.sizeMultiplier : bird.bodyBottomY() - 18.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling || p.w <= 0 || p.h <= 0) { continue; }
      if (sleighX < p.x - 28.0 || sleighX > p.x + p.w + 28.0) { continue; }
      if (p.y < sourceY - 42.0) { continue; }
      if (p.y + 8.0 * bird.sizeMultiplier < bestY) {
        bestY = p.y + 8.0 * bird.sizeMultiplier;
      }
    }
    return bestY;
  }
  static dismountSleigh(bird, jumpOff) {
    if (!bird.grinchSleighRiding) {
      return;
    }
    bird.grinchSleighRiding = false;
    bird.grinchSleighX = bird.bodyCenterX();
    bird.grinchSleighY = bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
    bird.grinchSleighTimer = GrinchhawkSpecials.EJECTED_SLEIGH_HOLD_FRAMES + GrinchhawkSpecials.EJECTED_SLEIGH_COAST_FRAMES + GrinchhawkSpecials.EJECTED_SLEIGH_REST_FRAMES;
    if (jumpOff) {
      bird.vy = Math.min(bird.vy, -bird.stats.jumpHeight * 0.7);
      bird.vx = -bird.grinchSleighDirection * 3.0;
      bird.canDoubleJump = true;
    } else {
      bird.vx *= 0.35;
      bird.vy = Math.max(bird.vy, Math.max(1.0, 0.75));
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 8));
  }
  static crashSleigh(bird) {
    if (!bird.grinchSleighActive) {
      return;
    }
    GrinchhawkSpecials.emitBurst(bird, bird.grinchSleighX, bird.grinchSleighY - 16.0 * bird.sizeMultiplier, -bird.grinchSleighDirection, bird.grinchSleighUltimate ? 42 : 28, bird.grinchSleighUltimate ? Color.GOLD : Color.web("#C62828"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.grinchSleighUltimate ? 14 : 9);
    if (bird.grinchSleighRiding) {
      GrinchhawkSpecials.dismountSleigh(bird, false);
    }
    bird.grinchSleighActive = false;
    bird.grinchSleighRiding = false;
    bird.grinchSleighTimer = 0;
    Arrays.fill(bird.grinchSleighHit, false);
  }
  static applySleighHits(bird, crashOnHit) {
    if (!bird.grinchSleighActive) {
      return;
    }
    let dir = bird.grinchSleighDirection === 0 ? bird.facingDirection() : bird.grinchSleighDirection;
    let hitX = bird.grinchSleighRiding ? bird.bodyCenterX() + dir * 26.0 * bird.sizeMultiplier : bird.grinchSleighX;
    let hitY = bird.grinchSleighRiding ? bird.bodyCenterY() + 18.0 * bird.sizeMultiplier : bird.grinchSleighY - 34.0 * bird.sizeMultiplier;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.grinchSleighHit.length) { continue; }
      if (bird.grinchSleighHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - hitX;
      let dy = other.bodyCenterY() - hitY;
      if (Math.abs(dx) > (bird.grinchSleighUltimate ? 104.0 : 88.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > (bird.grinchSleighUltimate ? 70.0 : 58.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.grinchSleighHit[other.playerIndex] = true;
      let dealt = GrinchhawkSpecials.dealDamage(bird, other, bird.grinchSleighUltimate ? 16 : 12, dir * (bird.grinchSleighUltimate ? 18.0 : 14.0), bird.grinchSleighUltimate ? -6.2 : -4.6, false, crashOnHit ? "crashed into" : "sledded through", bird.grinchSleighUltimate ? Color.GOLD : Color.web("#EF5350"));
      hitAny |= dealt > 0;
    }
    if (crashOnHit && hitAny) {
      GrinchhawkSpecials.crashSleigh(bird);
    }
  }
  static handleChimneyFlap(bird) {
    if (bird.grinchChimneyFlapTimer <= 0) {
      return;
    }
    bird.grinchChimneyFlapTimer--;
    if (bird.grinchChimneyFlapTimer > Math.trunc(Bird.GRINCH_CHIMNEY_FLAP_FRAMES / 2)) {
      bird.vy = Math.min(bird.vy, bird.grinchChimneyFlapUltimate ? -13.0 : -10.8);
    } else {
      bird.vx *= 0.94;
    }
    GrinchhawkSpecials.applyChimneyFlapHits(bird);
    if ((bird.grinchChimneyFlapTimer & 3) === 0) {
      GrinchhawkSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 12.0 * bird.sizeMultiplier, bird.facingDirection(), bird.grinchChimneyFlapUltimate ? 5 : 3, bird.grinchChimneyFlapUltimate ? Color.GOLD : Color.web("#F1F8E9"));
    }
  }
  static applyChimneyFlapHits(bird) {
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 28.0 * bird.sizeMultiplier;
    let reach = (bird.grinchChimneyFlapUltimate ? 104.0 : 84.0) * bird.sizeMultiplier;
    let verticalReach = (bird.grinchChimneyFlapUltimate ? 132.0 : 108.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.grinchChimneyFlapHit.length) { continue; }
      if (bird.grinchChimneyFlapHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > verticalReach + other.combatHalfHeight()) { continue; }
      bird.grinchChimneyFlapHit[other.playerIndex] = true;
      GrinchhawkSpecials.dealDamage(bird, other, bird.grinchChimneyFlapUltimate ? 11 : 8, Math.sign(dx === 0.0 ? bird.facingDirection() : dx) * (bird.grinchChimneyFlapUltimate ? 7.5 : 5.5), bird.grinchChimneyFlapUltimate ? -12.5 : -9.5, false, "chimney-flapped", bird.grinchChimneyFlapUltimate ? Color.GOLD : Color.web("#F1F8E9"));
    }
  }
  static handlePresent(bird) {
    if (bird.grinchPresent === null) {
      return;
    }
    let present = bird.grinchPresent;
    present.ageFrames++;
    present.fuseFrames--;
    if (present.fuseFrames <= 0 || bird.health <= 0) {
      GrinchhawkSpecials.explodePresent(bird, present);
      return;
    }
    if ((present.ageFrames & 9) === 0) {
      GrinchhawkSpecials.emitBurst(bird, present.x, present.y - 15.0 * bird.sizeMultiplier, 0.0, present.ultimate ? 3 : 2, present.ultimate ? Color.GOLD : Color.web("#C62828"));
    }
    if (!present.armed()) {
      return;
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - present.x;
      let feetGap = Math.abs(other.bodyBottomY() - present.y);
      let touching = Math.abs(dx) <= (present.ultimate ? 72.0 : 56.0) * bird.sizeMultiplier + other.combatHalfWidth() && (feetGap <= 34.0 * bird.sizeMultiplier || other.bodyCenterY() > present.y - 68.0 * bird.sizeMultiplier);
      if (touching) {
        GrinchhawkSpecials.explodePresent(bird, present);
        return;
      }
    }
  }
  static explodePresent(bird, present) {
    if (present === null || bird.grinchPresent !== present) {
      return;
    }
    bird.grinchPresent = null;
    let radius = (present.ultimate ? 128.0 : 96.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - present.x;
      let dy = other.bodyCenterY() - (present.y - 32.0 * bird.sizeMultiplier);
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > radius * 0.78 + other.combatHalfHeight()) { continue; }
      let pushDir = Math.sign(dx);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      GrinchhawkSpecials.dealDamage(bird, other, present.ultimate ? 14 : 10, pushDir * (present.ultimate ? 10.0 : 7.0), present.ultimate ? -13.0 : -9.5, false, "gift-trapped", present.ultimate ? Color.GOLD : Color.web("#C62828"));
    }
    GrinchhawkSpecials.emitBurst(bird, present.x, present.y - 28.0 * bird.sizeMultiplier, 0.0, present.ultimate ? 58 : 38, present.ultimate ? Color.GOLD : Color.web("#C62828"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, present.ultimate ? 16 : 10);
  }
  static neutral(bird, ultimate) {
    bird.grinchHeartSnatchTimer = ultimate ? Bird.GRINCH_HEART_SNATCH_FRAMES + 6 : Bird.GRINCH_HEART_SNATCH_FRAMES;
    bird.grinchHeartSnatchUltimate = ultimate;
    Arrays.fill(bird.grinchHeartSnatchHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, ultimate ? 18 : 14));
    bird.vx *= bird.isOnGround() ? 0.46 : 0.68;
    GrinchhawkSpecials.emitBurst(bird, bird.bodyCenterX() + bird.facingDirection() * 48.0 * bird.sizeMultiplier, bird.bodyCenterY() - 4.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 26 : 16, ultimate ? Color.GOLD : Color.web("#AED581"));
  }
  static heartSnatchActive(bird) {
    if (bird === null || bird.grinchHeartSnatchTimer <= 0) {
      return false;
    }
    let totalFrames = bird.grinchHeartSnatchUltimate ? Bird.GRINCH_HEART_SNATCH_FRAMES + 6 : Bird.GRINCH_HEART_SNATCH_FRAMES;
    let elapsed = totalFrames - bird.grinchHeartSnatchTimer;
    return elapsed >= Bird.GRINCH_HEART_SNATCH_STARTUP_FRAMES && elapsed < Bird.GRINCH_HEART_SNATCH_STARTUP_FRAMES + Bird.GRINCH_HEART_SNATCH_ACTIVE_FRAMES;
  }
  static applyHeartSnatchHit(bird) {
    let dir = bird.facingDirection();
    let reach = (bird.grinchHeartSnatchUltimate ? 116.0 : 92.0) * bird.sizeMultiplier;
    let verticalReach = (bird.grinchHeartSnatchUltimate ? 84.0 : 66.0) * bird.sizeMultiplier;
    let originX = bird.bodyCenterX() + dir * 26.0 * bird.sizeMultiplier;
    let originY = bird.bodyCenterY() - 2.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.grinchHeartSnatchHit.length) { continue; }
      if (bird.grinchHeartSnatchHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - originX) * dir;
      if (forward < -other.combatHalfWidth() * 0.25 || forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - originY) > verticalReach + other.combatHalfHeight()) { continue; }
      bird.grinchHeartSnatchHit[other.playerIndex] = true;
      let dealt = GrinchhawkSpecials.dealDamage(bird, other, bird.grinchHeartSnatchUltimate ? 12 : 8, -dir * (bird.grinchHeartSnatchUltimate ? 8.5 : 6.0), bird.grinchHeartSnatchUltimate ? -4.2 : -2.8, true, "snatched", bird.grinchHeartSnatchUltimate ? Color.GOLD : Color.web("#8BC34A"));
      if (dealt > 0) {
        bird.heal(Math.max(2.0, dealt * (bird.grinchHeartSnatchUltimate ? 0.9 : 0.65)));
        bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.grinchHeartSnatchUltimate ? 6 : 4);
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.grinchHeartSnatchUltimate ? 10 : 7);
      }
    }
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.grinchSleighActive = true;
    bird.grinchSleighRiding = true;
    bird.grinchSleighTimer = ultimate ? Bird.GRINCH_SLEIGH_LIFE_FRAMES + 60 : Bird.GRINCH_SLEIGH_LIFE_FRAMES;
    bird.grinchSleighDirection = dir;
    bird.grinchSleighUltimate = ultimate;
    bird.grinchSleighX = bird.bodyCenterX();
    bird.grinchSleighY = bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
    Arrays.fill(bird.grinchSleighHit, false);
    bird.vx = dir * (ultimate ? Bird.GRINCH_SLEIGH_SPEED + 4.0 : Bird.GRINCH_SLEIGH_SPEED);
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? -1.0 : 1.0);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    GrinchhawkSpecials.emitBurst(bird, bird.grinchSleighX - dir * 34.0 * bird.sizeMultiplier, bird.grinchSleighY, -dir, ultimate ? 30 : 20, ultimate ? Color.GOLD : Color.web("#C62828"));
  }
  static up(bird, ultimate) {
    if (bird.grinchUpSpecialUsed && !ultimate) {
      return;
    }
    bird.grinchUpSpecialUsed = true;
    bird.grinchChimneyFlapTimer = ultimate ? Bird.GRINCH_CHIMNEY_FLAP_FRAMES + 8 : Bird.GRINCH_CHIMNEY_FLAP_FRAMES;
    bird.grinchChimneyFlapUltimate = ultimate;
    Arrays.fill(bird.grinchChimneyFlapHit, false);
    bird.canDoubleJump = true;
    bird.vx *= bird.isOnGround() ? 0.44 : 0.64;
    bird.vy = Math.min(bird.vy, -(ultimate ? 19.5 : 16.4));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 16));
    GrinchhawkSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 40 : 28, ultimate ? Color.GOLD : Color.web("#F5F5F5"));
  }
  static down(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    let presentX = bird.bodyCenterX() + dir * 56.0 * bird.sizeMultiplier;
    let presentY = GrinchhawkSpecials.presentSurfaceY(bird, presentX);
    bird.grinchPresent = new GrinchPresent(presentX, presentY, ultimate);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    bird.vx *= bird.isOnGround() ? 0.54 : 0.78;
    GrinchhawkSpecials.emitBurst(bird, presentX, presentY - 12.0 * bird.sizeMultiplier, dir, ultimate ? 22 : 14, ultimate ? Color.GOLD : Color.web("#C62828"));
  }
  static presentSurfaceY(bird, presentX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 24.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling || p.w <= 0 || p.h <= 0) { continue; }
      if (presentX < p.x - 18.0 || presentX > p.x + p.w + 18.0) { continue; }
      if (p.y < sourceY - 18.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static dealDamage(bird, other, rawDamage, launchX, launchY, steal, verb, particleColor) {
    if (other === null) {
      return 0;
    }
    let oldHealth = other.health;
    let dealt = Math.trunc(bird.applyDamageTo(other, rawDamage));
    if (dealt <= 0) {
      return 0;
    }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    other.vx += launchX;
    other.vy += launchY;
    if (other.health <= 0 && oldHealth > 0) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    bird.game.match.addToKillFeed(bird.shortName() + " " + verb + " " + other.shortName() + "! -" + dealt + " HP");
    bird.game.match.sounds.playHitSound(dealt);
    if (steal) {
      for (let i = 0; i < bird.scaledParticleCount(7); i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
        bird.game.particles.push(new Particle(other.bodyCenterX(), other.bodyCenterY(), Math.cos(angle) * (1.2 + bird.game.nextParticleRandom() * 2.8), Math.sin(angle) * (1.2 + bird.game.nextParticleRandom() * 2.8) - 1.2, Color.web("#AED581").deriveColor(0, 1, 1, 0.76)));
      }
    }
    GrinchhawkSpecials.emitBurst(bird, other.bodyCenterX(), other.bodyCenterY(), Math.sign(launchX), 12, particleColor);
    return dealt;
  }
  static emitBurst(bird, cx, cy, dir, count, color) {
    let particles = bird.scaledParticleCount(count);
    let baseAngle = dir === 0.0 ? -Math.PI / 2.0 : (dir > 0.0 ? 0.0 : Math.PI);
    for (let i = 0; i < particles; i++) {
      let angle = baseAngle + (bird.game.nextParticleRandom() - 0.5) * 1.8;
      let speed = 2.0 + bird.game.nextParticleRandom() * 7.0;
      bird.game.particles.push(new Particle(cx + (bird.game.nextParticleRandom() - 0.5) * 22.0 * bird.sizeMultiplier, cy + (bird.game.nextParticleRandom() - 0.5) * 18.0 * bird.sizeMultiplier, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.8, color.deriveColor(0, 1, 1, 0.72 + bird.game.nextParticleRandom() * 0.16)));
    }
  }
  static active(bird) {
    return bird.grinchHeartSnatchTimer > 0 || bird.grinchSleighRiding || bird.grinchChimneyFlapTimer > 0 || bird.grinchGiftstormTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.grinchHeartSnatchTimer <= 0;
      }
      case 'SIDE': {
        return !bird.grinchSleighActive;
      }
      case 'UP': {
        return !bird.grinchUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.grinchPresent === null;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectGrinchhawkSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectGrinchhawkSpecialVariant();
    let shieldConversion = GrinchhawkSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'GRINCHHAWK' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && GrinchhawkSpecials.ready(bird, variant);
  }
  static reset(bird, clearObjects) {
    bird.grinchHeartSnatchTimer = 0;
    bird.grinchHeartSnatchUltimate = false;
    Arrays.fill(bird.grinchHeartSnatchHit, false);
    bird.grinchSleighRiding = false;
    if (clearObjects) {
      bird.grinchSleighActive = false;
      bird.grinchSleighTimer = 0;
      bird.grinchPresent = null;
    }
    bird.grinchChimneyFlapTimer = 0;
    bird.grinchChimneyFlapUltimate = false;
    Arrays.fill(bird.grinchChimneyFlapHit, false);
    GrinchhawkSpecials.clearMidnightGiftstorm(bird);
  }
}

export class HummingbirdNectarTrap {
  x = 0;
  targetY = 0;
  ultimate = false;
  hitCooldown = Array(48).fill(0);
  y = 0;
  vy = 0;
  landed = false;
  lifeFrames = 0;
  ageFrames = 0;
  constructor(x, startY, targetY, ultimate) {
    this.x = x;
    this.y = startY;
    this.targetY = targetY;
    this.ultimate = ultimate;
    this.vy = 5.5;
    this.lifeFrames = ultimate ? Bird.HUMMING_NECTAR_TRAP_LIFE_FRAMES + 120 : Bird.HUMMING_NECTAR_TRAP_LIFE_FRAMES;
  }
}

export class HummingbirdSpecials {
  static NEEDLEHEART_OVERDRIVE_MOVE = "Hummingbird Needleheart Overdrive";
  static NEEDLEHEART_LOCK_RANGE = 380.0;
  static use(bird, ultimate) {
    if (ultimate) {
      HummingbirdSpecials.needleheartOverdrive(bird);
      return;
    }
    switch (bird.selectHummingbirdSpecialVariant()) {
      case 'NEUTRAL': {
        HummingbirdSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        HummingbirdSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        HummingbirdSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        HummingbirdSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.hummingNeedleDirection = bird.facingDirection();
    bird.hummingNeedleHitTimer = ultimate ? Bird.HUMMING_NEEDLE_ACTIVE_FRAMES + 2 : Bird.HUMMING_NEEDLE_ACTIVE_FRAMES;
    bird.hummingNeedleReuseTimer = ultimate ? 4 : Bird.HUMMING_NEEDLE_REUSE_FRAMES;
    bird.hummingNeedleUltimate = ultimate;
    Arrays.fill(bird.hummingNeedleHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, ultimate ? 12 : 9));
    bird.vx *= bird.isOnGround() ? 0.62 : 0.78;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.2);
    }
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    let startX = bird.bodyCenterX() + bird.hummingNeedleDirection * 20.0 * bird.sizeMultiplier;
    let startY = bird.bodyCenterY() - 15.0 * bird.sizeMultiplier;
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 14 : 8); i++) {
      bird.game.particles.push(new Particle(startX + bird.hummingNeedleDirection * bird.game.nextParticleRandom() * 46.0, startY + (bird.game.nextParticleRandom() - 0.5) * 18.0, bird.hummingNeedleDirection * (3.0 + bird.game.nextParticleRandom() * 4.0), (bird.game.nextParticleRandom() - 0.5) * 2.0, (ultimate ? Color.GOLD : Color.LIME).deriveColor(0, 1, 1, 0.82)));
    }
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.hummingFlashSipDirection = dir;
    bird.hummingFlashSipUltimate = ultimate;
    bird.hummingFlashSipTimer = ultimate ? Bird.HUMMING_FLASH_SIP_FRAMES + 3 : Bird.HUMMING_FLASH_SIP_FRAMES;
    bird.hummingFlashSipReuseTimer = ultimate ? 72 : Bird.HUMMING_FLASH_SIP_REUSE_FRAMES;
    Arrays.fill(bird.hummingFlashSipHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.hummingFlashSipTimer));
    bird.vx = dir * (ultimate ? 42.0 : 36.0);
    bird.vy *= 0.18;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " VANISHED IN GOLDEN FLASH SIP!");
    }
  }
  static up(bird, ultimate) {
    if (bird.hummingHoverBurstUsed && !ultimate) {
      return;
    }
    bird.hummingHoverBurstUsed = true;
    bird.hummingHoverBurstUltimate = ultimate;
    bird.hummingHoverBurstTimer = ultimate ? 32 : 22;
    bird.hummingHoverBurstReuseTimer = ultimate ? 90 : Bird.HUMMING_HOVER_BURST_REUSE_FRAMES;
    bird.canDoubleJump = true;
    bird.vy = Math.min(bird.vy, ultimate ? -36.0 : -29.0);
    bird.vx *= 0.16;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " ULT HOVER BURST!");
    }
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 44 : 30); i++) {
      let spread = (bird.game.nextParticleRandom() - 0.5) * 58.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + spread, bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, spread * 0.035, 5.0 + bird.game.nextParticleRandom() * 7.0, (ultimate ? Color.GOLD : Color.AQUA).deriveColor(0, 1, 1, 0.76)));
    }
  }
  static down(bird, ultimate) {
    let dir = bird.facingDirection();
    let trapX = bird.bodyCenterX() - dir * 58.0 * bird.sizeMultiplier;
    let targetY = HummingbirdSpecials.trapSurfaceY(bird, trapX);
    let startY = Math.min(bird.bodyCenterY() - 16.0 * bird.sizeMultiplier, targetY - 70.0 * bird.sizeMultiplier);
    bird.hummingNectarTraps.push(new HummingbirdNectarTrap(trapX, startY, targetY, ultimate));
    while (bird.hummingNectarTraps.length > (ultimate ? 5 : 4)) {
      bird.hummingNectarTraps.shift();
    }
    bird.hummingNectarTrapReuseTimer = ultimate ? 132 : Bird.HUMMING_NECTAR_TRAP_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 10));
    bird.vx += dir * 3.4;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " planted a royal Nectar Trap!");
    }
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 28 : 18); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      bird.game.particles.push(new Particle(trapX, startY - 12.0, Math.cos(angle) * (2.0 + bird.game.nextParticleRandom() * 4.0), Math.sin(angle) * (2.0 + bird.game.nextParticleRandom() * 3.0) - 2.0, (ultimate ? Color.GOLD : Color.HOTPINK).deriveColor(0, 1, 1, 0.78)));
    }
  }
  static handleState(bird) {
    if (bird.type !== 'HUMMINGBIRD' && !bird.mockingbirdCopiedNeutralFrom('HUMMINGBIRD')) {
      return;
    }
    if (bird.stunTime > 0.0) {
      HummingbirdSpecials.reset(bird, false);
      if (bird.mockingbirdCopiedNeutralFrom('HUMMINGBIRD')) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
      return;
    }
    if (bird.hummingFrenzyTimer > 0) {
      HummingbirdSpecials.handleNeedleheartOverdrive(bird);
      return;
    }
    if (bird.hummingNeedleHitTimer > 0) {
      HummingbirdSpecials.handleNeedleBarrage(bird);
    }
    if (bird.hummingFlashSipTimer > 0) {
      HummingbirdSpecials.handleFlashSip(bird);
    }
    if (bird.hummingHoverBurstTimer > 0) {
      HummingbirdSpecials.handleHoverBurst(bird);
    }
  }
  static active(bird) {
    return bird.hummingFrenzyTimer > 0 || bird.hummingNeedleHitTimer > 0 || bird.hummingFlashSipTimer > 0 || bird.hummingHoverBurstTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.hummingNeedleReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.hummingFlashSipReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.hummingHoverBurstUsed && bird.hummingHoverBurstReuseTimer <= 0;
      }
      case 'DOWN': {
        return bird.hummingNectarTrapReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectHummingbirdSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'HUMMINGBIRD') {
      return;
    }
    if (HummingbirdSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    HummingbirdSpecials.reset(bird, false);
  }
  static reset(bird, clearTraps) {
    bird.hummingFrenzyTimer = 0;
    bird.hummingFrenzyTargetIndex = -1;
    bird.hummingFrenzyStrikeIndex = 0;
    bird.hummingFrenzyConnectedStrikes = 0;
    bird.hummingFrenzyFinalResolved = false;
    bird.hummingFrenzyAnchorX = 0.0;
    bird.hummingFrenzyAnchorY = 0.0;
    bird.hummingFrenzyTargetX = 0.0;
    bird.hummingFrenzyTargetY = 0.0;
    bird.hummingFrenzyLastStartX = 0.0;
    bird.hummingFrenzyLastStartY = 0.0;
    bird.hummingFrenzyLastEndX = 0.0;
    bird.hummingFrenzyLastEndY = 0.0;
    Arrays.fill(bird.hummingFrenzyHitCooldown, 0);
    bird.hummingNeedleHitTimer = 0;
    bird.hummingNeedleUltimate = false;
    Arrays.fill(bird.hummingNeedleHit, false);
    bird.hummingFlashSipTimer = 0;
    bird.hummingFlashSipUltimate = false;
    bird.hummingFlashSipDirection = bird.facingDirection();
    Arrays.fill(bird.hummingFlashSipHit, false);
    bird.hummingHoverBurstTimer = 0;
    bird.hummingHoverBurstUltimate = false;
    if (clearTraps) {
      bird.hummingNectarTraps.splice(0);
    }
  }
  static trapSurfaceY(bird, trapX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 24.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (trapX < p.x - 18.0 || trapX > p.x + p.w + 18.0) { continue; }
      if (p.y < sourceY - 12.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    if (Number.isFinite(bestY)) {
      return bestY;
    }
    return bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static handleNeedleBarrage(bird) {
    let dir = bird.hummingNeedleDirection === 0 ? bird.facingDirection() : bird.hummingNeedleDirection;
    let originX = bird.bodyCenterX() + dir * 16.0 * bird.sizeMultiplier;
    let originY = bird.bodyCenterY() - 16.0 * bird.sizeMultiplier;
    let reach = (bird.hummingNeedleUltimate ? 118.0 : 98.0) * bird.sizeMultiplier;
    let verticalReach = (bird.hummingNeedleUltimate ? 34.0 : 27.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.hummingNeedleHit.length) { continue; }
      if (bird.hummingNeedleHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - originX) * dir;
      if (forward < -other.combatHalfWidth() * 0.22) { continue; }
      if (forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - originY) > verticalReach + other.combatHalfHeight()) { continue; }
      let nextCount = bird.hummingNeedleComboTimer > 0 ? bird.hummingNeedleComboCount + 1 : 1;
      let finisher = nextCount >= 3;
      let dmg = finisher ? (bird.hummingNeedleUltimate ? 10 : 8) : (bird.hummingNeedleUltimate ? 5 : 4);
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      bird.hummingNeedleComboCount = finisher ? 0 : nextCount;
      bird.hummingNeedleComboTimer = finisher ? 0 : Bird.HUMMING_NEEDLE_COMBO_WINDOW_FRAMES;
      bird.hummingNeedleHit[other.playerIndex] = true;
      other.vx += dir * (finisher ? (bird.hummingNeedleUltimate ? 21.0 : 17.0) : 5.2);
      other.vy -= finisher ? (bird.hummingNeedleUltimate ? 11.5 : 9.2) : 2.8;
      if (finisher) {
        other.applyStun(bird.hummingNeedleUltimate ? 12 : 8);
        bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.hummingNeedleUltimate ? 5 : 3);
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.hummingNeedleUltimate ? 7 : 4);
      }
      let spark = finisher ? Color.web("#FFF176") : Color.web("#B2FF59");
      for (let i = 0; i < bird.scaledParticleCount(finisher ? 18 : 9); i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
        bird.game.particles.push(new Particle(other.bodyCenterX(), other.bodyCenterY() - 6.0 * bird.sizeMultiplier, Math.cos(angle) * (2.5 + bird.game.nextParticleRandom() * (finisher ? 7.0 : 4.0)), Math.sin(angle) * (2.5 + bird.game.nextParticleRandom() * (finisher ? 7.0 : 4.0)) - 1.5, spark.deriveColor(0, 1, 1, 0.86)));
      }
    }
  }
  static handleFlashSip(bird) {
    let dir = bird.hummingFlashSipDirection === 0 ? bird.facingDirection() : bird.hummingFlashSipDirection;
    bird.facingRight = dir > 0;
    bird.vx = dir * (bird.hummingFlashSipUltimate ? 42.0 : 36.0);
    bird.vy *= 0.48;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let reach = (bird.hummingFlashSipUltimate ? 330.0 : 270.0) * bird.sizeMultiplier;
    let height = (bird.hummingFlashSipUltimate ? 72.0 : 58.0) * bird.sizeMultiplier;
    for (let i = 0; i < bird.scaledParticleCount(3); i++) {
      bird.game.particles.push(new Particle(centerX - dir * (12.0 + bird.game.nextParticleRandom() * 72.0), centerY + (bird.game.nextParticleRandom() - 0.5) * 34.0, -dir * (2.0 + bird.game.nextParticleRandom() * 3.0), (bird.game.nextParticleRandom() - 0.5) * 2.0, (bird.hummingFlashSipUltimate ? Color.GOLD : Color.CYAN).deriveColor(0, 1, 1, 0.58)));
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.hummingFlashSipHit.length) { continue; }
      if (bird.hummingFlashSipHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - centerX) * dir;
      if (forward < -other.combatHalfWidth() * 0.45) { continue; }
      if (forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > height + other.combatHalfHeight()) { continue; }
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, bird.hummingFlashSipUltimate ? 12 : 9));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let exitCenterX = other.bodyCenterX() + dir * (other.combatHalfWidth() + bird.combatHalfWidth() + 18.0);
      bird.x = exitCenterX - bird.bodyWidth() / 2.0;
      other.vx += dir * (bird.hummingFlashSipUltimate ? 14.5 : 11.5);
      other.vy -= bird.hummingFlashSipUltimate ? 8.4 : 6.5;
      bird.hummingFlashSipHit[other.playerIndex] = true;
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.hummingFlashSipUltimate ? 4 : 2);
      for (let i = 0; i < bird.scaledParticleCount(bird.hummingFlashSipUltimate ? 22 : 15); i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
        bird.game.particles.push(new Particle(other.bodyCenterX(), other.bodyCenterY(), Math.cos(angle) * (3.0 + bird.game.nextParticleRandom() * 6.0), Math.sin(angle) * (3.0 + bird.game.nextParticleRandom() * 6.0) - 2.0, (bird.hummingFlashSipUltimate ? Color.GOLD : Color.DEEPSKYBLUE).deriveColor(0, 1, 1, 0.82)));
      }
    }
  }
  static handleHoverBurst(bird) {
    bird.vx *= 0.82;
    if (bird.vy > -6.0) {
      bird.vy -= bird.hummingHoverBurstUltimate ? 1.3 : 0.9;
    }
    if ((bird.hummingHoverBurstTimer & 1) === 0) {
      for (let i = 0; i < bird.scaledParticleCount(3); i++) {
        let spread = (bird.game.nextParticleRandom() - 0.5) * 48.0;
        bird.game.particles.push(new Particle(bird.bodyCenterX() + spread, bird.bodyBottomY() - 2.0 * bird.sizeMultiplier, spread * 0.035, 7.0 + bird.game.nextParticleRandom() * 7.0, (bird.hummingHoverBurstUltimate ? Color.GOLD : Color.AQUA).deriveColor(0, 1, 1, 0.62)));
      }
    }
  }
  static needleheartOverdrive(bird) {
    HummingbirdSpecials.reset(bird, false);
    let target = HummingbirdSpecials.nearestTarget(bird);
    let targetX = target === null ? bird.bodyCenterX() + bird.facingDirection() * 260.0 * bird.sizeMultiplier : target.bodyCenterX();
    let targetY = target === null ? bird.bodyCenterY() - 10.0 * bird.sizeMultiplier : target.bodyCenterY();
    bird.hummingFrenzyTimer = Bird.HUMMING_NEEDLEHEART_TOTAL_FRAMES;
    bird.hummingFrenzyTargetIndex = target === null ? -1 : target.playerIndex;
    bird.hummingFrenzyStrikeIndex = 0;
    bird.hummingFrenzyConnectedStrikes = 0;
    bird.hummingFrenzyFinalResolved = false;
    bird.hummingFrenzyAnchorX = bird.bodyCenterX();
    bird.hummingFrenzyAnchorY = bird.bodyCenterY();
    bird.hummingFrenzyTargetX = HummingbirdSpecials.clampTargetX(targetX);
    bird.hummingFrenzyTargetY = HummingbirdSpecials.clampTargetY(targetY);
    HummingbirdSpecials.setNeedleheartLine(bird, 0, false);
    Arrays.fill(bird.hummingFrenzyHitCooldown, 0);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.HUMMING_NEEDLEHEART_TOTAL_FRAMES));
    bird.vx *= 0.06;
    bird.vy = Math.min(bird.vy * 0.15, -2.2);
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    if (target !== null) {
      bird.facingRight = target.bodyCenterX() >= bird.bodyCenterX();
    }
    for (let i = 0; i < bird.scaledParticleCount(58); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let radius = 18.0 + bird.game.nextParticleRandom() * 72.0;
      let speed = 2.0 + bird.game.nextParticleRandom() * 7.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * radius, bird.bodyCenterY() + Math.sin(angle) * radius * 0.52, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.8, (i % 3 === 0 ? Color.web("#FF5FD2") : i % 3 === 1 ? Color.web("#B2FF59") : Color.web("#E8FFFF")).deriveColor(0, 1, 1, 0.84)));
    }
    bird.game.match.addToKillFeed(bird.shortName() + " ENTERS NEEDLEHEART OVERDRIVE!");
  }
  static handleNeedleheartOverdrive(bird) {
    let elapsed = Bird.HUMMING_NEEDLEHEART_TOTAL_FRAMES - bird.hummingFrenzyTimer;
    let target = HummingbirdSpecials.markedNeedleheartTarget(bird);
    if (target !== null) {
      bird.facingRight = target.bodyCenterX() >= bird.bodyCenterX();
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 5));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    if (elapsed < Bird.HUMMING_NEEDLEHEART_WINDUP_FRAMES) {
      let pulse = Math.sin(elapsed * 0.54);
      HummingbirdSpecials.moveToCenter(bird, bird.hummingFrenzyAnchorX + pulse * 9.0 * bird.sizeMultiplier, bird.hummingFrenzyAnchorY - (18.0 + Math.abs(pulse) * 10.0) * bird.sizeMultiplier);
      bird.vx = 0.0;
      bird.vy = 0.0;
      if (elapsed % 3 === 0) {
        HummingbirdSpecials.emitNeedleheartOrbitParticles(bird, 6, Color.web("#B2FF59", 0.84));
      }
      return;
    }
    while (bird.hummingFrenzyStrikeIndex < Bird.HUMMING_NEEDLEHEART_STRIKE_COUNT && elapsed >= Bird.HUMMING_NEEDLEHEART_FIRST_STRIKE_FRAME + bird.hummingFrenzyStrikeIndex * Bird.HUMMING_NEEDLEHEART_STRIKE_SPACING) {
      HummingbirdSpecials.performNeedleheartStrike(bird, bird.hummingFrenzyStrikeIndex);
      bird.hummingFrenzyStrikeIndex++;
    }
    if (!bird.hummingFrenzyFinalResolved && elapsed >= Bird.HUMMING_NEEDLEHEART_FINAL_FRAME) {
      HummingbirdSpecials.performNeedleheartFinal(bird);
    }
    if (!bird.hummingFrenzyFinalResolved) {
      let routeT = clamp((elapsed - Bird.HUMMING_NEEDLEHEART_WINDUP_FRAMES) / Math.max(1, Bird.HUMMING_NEEDLEHEART_FINAL_FRAME - Bird.HUMMING_NEEDLEHEART_WINDUP_FRAMES), 0.0, 1.0);
      let angle = routeT * Math.PI * 2.0 * 2.25;
      let radius = (92.0 - routeT * 22.0) * bird.sizeMultiplier;
      HummingbirdSpecials.moveToCenter(bird, bird.hummingFrenzyTargetX + Math.cos(angle) * radius, bird.hummingFrenzyTargetY + Math.sin(angle) * radius * 0.58 - 18.0 * bird.sizeMultiplier);
    } else {
      let dir = bird.facingDirection();
      HummingbirdSpecials.moveToCenter(bird, bird.hummingFrenzyTargetX + dir * 78.0 * bird.sizeMultiplier, bird.hummingFrenzyTargetY - 46.0 * bird.sizeMultiplier);
    }
    bird.vx = 0.0;
    bird.vy = 0.0;
    if (elapsed % 4 === 0) {
      HummingbirdSpecials.emitNeedleheartOrbitParticles(bird, 5, bird.hummingFrenzyFinalResolved ? Color.web("#FFF176", 0.82) : Color.web("#FF5FD2", 0.82));
    }
  }
  static performNeedleheartStrike(bird, strikeIndex) {
    HummingbirdSpecials.setNeedleheartLine(bird, strikeIndex, false);
    let sx = bird.hummingFrenzyLastStartX;
    let sy = bird.hummingFrenzyLastStartY;
    let ex = bird.hummingFrenzyLastEndX;
    let ey = bird.hummingFrenzyLastEndY;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let index = other.playerIndex;
      if (index < 0 || index >= bird.hummingFrenzyHitCooldown.length) { continue; }
      if (bird.hummingFrenzyHitCooldown[index] > 0) { continue; }
      let distance = HummingbirdSpecials.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), sx, sy, ex, ey);
      if (distance > 34.0 * bird.sizeMultiplier + other.combatRadius()) { continue; }
      let primary = index === bird.hummingFrenzyTargetIndex;
      let damage = primary ? 2 : 1;
      let dealt = HummingbirdSpecials.applyNeedleheartHit(bird, other, damage, Math.sign(ex - sx) * (primary ? 2.8 : 1.4), primary ? -2.4 : -1.2, primary);
      if (dealt > 0) {
        bird.hummingFrenzyHitCooldown[index] = 7;
        hitAny = true;
        if (primary) {
          bird.hummingFrenzyConnectedStrikes++;
          if (bird.hummingFrenzyConnectedStrikes >= 2) {
            other.applyHummingbirdNectarCoating(bird, true);
          }
        }
      }
    }
    HummingbirdSpecials.emitNeedleheartTrail(bird, sx, sy, ex, ey, 24, Color.web("#B2FF59"));
    HummingbirdSpecials.emitNeedleheartBurst(bird, ex, ey, hitAny ? 26 : 14, hitAny ? Color.web("#FFF176") : Color.web("#FF5FD2"));
    HummingbirdSpecials.moveToCenter(bird, ex, ey);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 7 : 4);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 2 : 1);
  }
  static performNeedleheartFinal(bird) {
    bird.hummingFrenzyFinalResolved = true;
    HummingbirdSpecials.setNeedleheartLine(bird, Bird.HUMMING_NEEDLEHEART_STRIKE_COUNT, true);
    let sx = bird.hummingFrenzyLastStartX;
    let sy = bird.hummingFrenzyLastStartY;
    let ex = bird.hummingFrenzyLastEndX;
    let ey = bird.hummingFrenzyLastEndY;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let distance = HummingbirdSpecials.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), sx, sy, ex, ey);
      if (distance > 54.0 * bird.sizeMultiplier + other.combatRadius()) { continue; }
      let primary = other.playerIndex === bird.hummingFrenzyTargetIndex;
      let damage = primary ? (bird.hummingFrenzyConnectedStrikes >= 2 ? 7 : 5) : 2;
      let dir = Math.sign(ex - sx);
      if (dir === 0.0) {
        dir = bird.facingDirection();
      }
      let dealt = HummingbirdSpecials.applyNeedleheartHit(bird, other, damage, dir * (primary ? 8.2 : 3.8), primary ? -9.0 : -3.8, primary);
      if (dealt > 0) {
        hitAny = true;
        other.applyStun(primary ? 5 : 2);
        if (primary) {
          other.applyHummingbirdNectarCoating(bird, true);
        }
      }
    }
    HummingbirdSpecials.emitNeedleheartTrail(bird, sx, sy, ex, ey, 46, Color.web("#FFF176"));
    HummingbirdSpecials.emitNeedleheartBurst(bird, bird.hummingFrenzyTargetX, bird.hummingFrenzyTargetY, hitAny ? 58 : 36, Color.web("#E8FFFF"));
    HummingbirdSpecials.moveToCenter(bird, ex, ey);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 15 : 10);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 4 : 2);
    bird.game.match.addToKillFeed(bird.shortName() + " PIERCED THE NEEDLEHEART!");
  }
  static applyNeedleheartHit(bird, other, damage, launchX, launchY, primary) {
    let oldHealth = other.health;
    let dealt = Math.trunc(bird.applyDamageTo(other, damage));
    if (dealt <= 0) {
      return 0;
    }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    other.vx += launchX;
    other.vy += launchY;
    if (other.health <= 0 && oldHealth > 0) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    HummingbirdSpecials.emitNeedleheartBurst(bird, other.bodyCenterX(), other.bodyCenterY(), primary ? 18 : 9, primary ? Color.web("#FFF176") : Color.web("#FF5FD2"));
    return dealt;
  }
  static nearestTarget(bird) {
    let best = null;
    let bestDistance = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let distance = Math.hypot(other.bodyCenterX() - bird.bodyCenterX(), other.bodyCenterY() - bird.bodyCenterY());
      if (distance > HummingbirdSpecials.NEEDLEHEART_LOCK_RANGE * bird.sizeMultiplier + other.combatRadius()) {
        continue;
      }
      if (distance < bestDistance) {
        bestDistance = distance;
        best = other;
      }
    }
    return best;
  }
  static markedNeedleheartTarget(bird) {
    let index = bird.hummingFrenzyTargetIndex;
    if (index >= 0 && index < bird.game.players.length) {
      let target = bird.game.players[index];
      if (bird.canDamageTarget(target)) {
        return target;
      }
    }
    return null;
  }
  static setNeedleheartLine(bird, strikeIndex, finale) {
    let s = bird.sizeMultiplier;
    let tx = bird.hummingFrenzyTargetX;
    let ty = bird.hummingFrenzyTargetY;
    let side = ((strikeIndex & 1) === 0 ? -1.0 : 1.0) * bird.facingDirection();
    if (finale) {
      let dir = side >= 0.0 ? 1.0 : -1.0;
      bird.hummingFrenzyLastStartX = HummingbirdSpecials.clampTargetX(tx - dir * 205.0 * s);
      bird.hummingFrenzyLastStartY = HummingbirdSpecials.clampTargetY(ty - 158.0 * s);
      bird.hummingFrenzyLastEndX = HummingbirdSpecials.clampTargetX(tx + dir * 114.0 * s);
      bird.hummingFrenzyLastEndY = HummingbirdSpecials.clampTargetY(ty + 102.0 * s);
      return;
    }
    let reach = (154.0 + strikeIndex * 22.0) * s;
    let high = (74.0 + strikeIndex * 16.0) * s;
    let low = (42.0 + strikeIndex * 10.0) * s;
    if (strikeIndex === 0) {
      bird.hummingFrenzyLastStartX = HummingbirdSpecials.clampTargetX(tx - side * reach);
      bird.hummingFrenzyLastStartY = HummingbirdSpecials.clampTargetY(ty - high);
      bird.hummingFrenzyLastEndX = HummingbirdSpecials.clampTargetX(tx + side * reach * 0.88);
      bird.hummingFrenzyLastEndY = HummingbirdSpecials.clampTargetY(ty + low);
    } else { if (strikeIndex === 1) {
      bird.hummingFrenzyLastStartX = HummingbirdSpecials.clampTargetX(tx + side * reach * 0.72);
      bird.hummingFrenzyLastStartY = HummingbirdSpecials.clampTargetY(ty - high * 0.3);
      bird.hummingFrenzyLastEndX = HummingbirdSpecials.clampTargetX(tx - side * reach);
      bird.hummingFrenzyLastEndY = HummingbirdSpecials.clampTargetY(ty + low * 0.2);
    } else {
      bird.hummingFrenzyLastStartX = HummingbirdSpecials.clampTargetX(tx - side * reach * 0.54);
      bird.hummingFrenzyLastStartY = HummingbirdSpecials.clampTargetY(ty + low);
      bird.hummingFrenzyLastEndX = HummingbirdSpecials.clampTargetX(tx + side * reach * 0.74);
      bird.hummingFrenzyLastEndY = HummingbirdSpecials.clampTargetY(ty - high * 0.82);
    } }
  }
  static moveToCenter(bird, centerX, centerY) {
    let x = clamp(centerX - bird.bodyWidth() * 0.5, -20.0, 6000 - bird.bodyWidth() + 20.0);
    let y = clamp(centerY - bird.bodyHeight() * 0.5, -100.0, 2400 + 40.0);
    bird.x = x;
    bird.y = y;
  }
  static emitNeedleheartTrail(bird, x1, y1, x2, y2, count, color) {
    let particles = bird.scaledParticleCount(count);
    for (let i = 0; i < particles; i++) {
      let t = bird.game.nextParticleRandom();
      let px = x1 + (x2 - x1) * t;
      let py = y1 + (y2 - y1) * t;
      let angle = Math.atan2(y2 - y1, x2 - x1) + (bird.game.nextParticleRandom() - 0.5) * 0.54;
      let speed = 3.0 + bird.game.nextParticleRandom() * 8.0;
      bird.game.particles.push(new Particle(px, py, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.5, color.deriveColor(0, 1, 1, 0.84)));
    }
  }
  static emitNeedleheartBurst(bird, cx, cy, count, color) {
    let particles = bird.scaledParticleCount(count);
    for (let i = 0; i < particles; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.6 + bird.game.nextParticleRandom() * 9.4;
      bird.game.particles.push(new Particle(cx + (bird.game.nextParticleRandom() - 0.5) * 18.0, cy + (bird.game.nextParticleRandom() - 0.5) * 18.0, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.8, color.deriveColor(0, 1, 1, 0.86)));
    }
  }
  static emitNeedleheartOrbitParticles(bird, count, color) {
    let particles = bird.scaledParticleCount(count);
    for (let i = 0; i < particles; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let radius = 34.0 + bird.game.nextParticleRandom() * 104.0;
      bird.game.particles.push(new Particle(bird.hummingFrenzyTargetX + Math.cos(angle) * radius, bird.hummingFrenzyTargetY + Math.sin(angle) * radius * 0.58, -Math.cos(angle) * (1.4 + bird.game.nextParticleRandom() * 3.8), -Math.sin(angle) * (1.2 + bird.game.nextParticleRandom() * 3.2) - 0.8, color));
    }
  }
  static pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    let dx = x2 - x1;
    let dy = y2 - y1;
    let lenSq = dx * dx + dy * dy;
    if (lenSq <= 1.0E-4) {
      return Math.hypot(px - x1, py - y1);
    }
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = clamp(t, 0.0, 1.0);
    let sx = x1 + dx * t;
    let sy = y1 + dy * t;
    return Math.hypot(px - sx, py - sy);
  }
  static clampTargetX(x) {
    return clamp(x, 38.0, 6000 - 38.0);
  }
  static clampTargetY(y) {
    return clamp(y, 58.0, 2400 - 34.0);
  }
}

export class KiwiSpecials {
  static MIDNIGHT_STAMPEDE_MOVE = "Midnight Stampede";
  static active(bird) {
    return bird.kiwiProbeTimer > 0 || bird.kiwiBurrowTimer > 0 || bird.kiwiSpringTimer > 0 || bird.kiwiStompTimer > 0 || bird.kiwiUltimateTimer > 0;
  }
  static ready(bird, variant) {
    if (variant === 'NEUTRAL' && bird.isUltimateReady()) {
      return true;
    }
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.kiwiProbeReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.kiwiBurrowReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.kiwiSpringUsed && bird.kiwiSpringReuseTimer <= 0;
      }
      case 'DOWN': {
        return bird.kiwiStompReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.type === 'KIWI' && bird.selectKiwiSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectKiwiSpecialVariant();
    let shieldConversion = KiwiSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'KIWI' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !KiwiSpecials.active(bird) && KiwiSpecials.ready(bird, variant);
  }
  static use(bird, ultimate) {
    if (ultimate) {
      KiwiSpecials.startUltimate(bird);
      return;
    }
    switch (bird.selectKiwiSpecialVariant()) {
      case 'NEUTRAL': {
        KiwiSpecials.startProbe(bird);
        break;
      }
      case 'SIDE': {
        KiwiSpecials.startBurrow(bird);
        break;
      }
      case 'UP': {
        KiwiSpecials.startSpringKick(bird);
        break;
      }
      case 'DOWN': {
        KiwiSpecials.startEarthStomp(bird);
        break;
      }
    }
  }
  static copiedNeutral(bird, ultimate) {
    if (ultimate) {
      KiwiSpecials.startUltimate(bird);
    } else {
      KiwiSpecials.startProbe(bird);
    }
  }
  static startProbe(bird) {
    let direction = KiwiSpecials.directionFor(bird);
    bird.kiwiProbeDirection = direction;
    bird.facingRight = direction > 0;
    bird.kiwiProbeTimer = Bird.KIWI_PROBE_FRAMES;
    bird.kiwiProbeReuseTimer = Bird.KIWI_PROBE_REUSE_FRAMES;
    bird.kiwiProbeStrikeIndex = 0;
    Arrays.fill(bird.kiwiProbeHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.KIWI_PROBE_FRAMES));
    bird.vx *= bird.isOnGround() ? 0.34 : 0.72;
    KiwiSpecials.clearSharedCooldown(bird);
  }
  static startBurrow(bird) {
    let direction = KiwiSpecials.directionFor(bird);
    bird.kiwiBurrowDirection = direction;
    bird.facingRight = direction > 0;
    bird.kiwiBurrowTimer = Bird.KIWI_BURROW_FRAMES;
    bird.kiwiBurrowReuseTimer = Bird.KIWI_BURROW_REUSE_FRAMES;
    bird.kiwiBurrowGrounded = bird.isOnGround();
    bird.kiwiBurrowErupted = false;
    Arrays.fill(bird.kiwiBurrowHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.KIWI_BURROW_FRAMES + 4));
    bird.vx = direction * (bird.kiwiBurrowGrounded ? 13.2 : 10.8);
    if (!bird.kiwiBurrowGrounded) {
      bird.vy *= 0.36;
    }
    KiwiSpecials.clearSharedCooldown(bird);
    KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 22, 5.0);
  }
  static startSpringKick(bird) {
    let direction = KiwiSpecials.directionFor(bird);
    bird.kiwiSpringUsed = true;
    bird.kiwiSpringDirection = direction;
    bird.facingRight = direction > 0;
    bird.kiwiSpringTimer = Bird.KIWI_SPRING_FRAMES;
    bird.kiwiSpringReuseTimer = Bird.KIWI_SPRING_REUSE_FRAMES;
    Arrays.fill(bird.kiwiSpringHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.KIWI_SPRING_FRAMES));
    bird.canDoubleJump = true;
    bird.vx = bird.vx * 0.28 + direction * 4.6;
    bird.vy = -18.4;
    KiwiSpecials.clearSharedCooldown(bird);
    KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 28, 7.2);
  }
  static startEarthStomp(bird) {
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.kiwiStompTimer = Bird.KIWI_STOMP_FRAMES;
    bird.kiwiStompReuseTimer = Bird.KIWI_STOMP_REUSE_FRAMES;
    bird.kiwiStompAirborne = !bird.isOnGround();
    bird.kiwiStompImpactResolved = false;
    bird.kiwiStompImpactFxTimer = 0;
    Arrays.fill(bird.kiwiStompHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.KIWI_STOMP_FRAMES));
    if (bird.kiwiStompAirborne) {
      bird.vx *= 0.32;
      bird.vy = Math.max(9.5, bird.vy + 4.0);
    } else {
      bird.vx *= 0.18;
      KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 12, 3.2);
    }
    KiwiSpecials.clearSharedCooldown(bird);
  }
  static startUltimate(bird) {
    let direction = KiwiSpecials.directionFor(bird);
    bird.kiwiUltimateDirection = direction;
    bird.facingRight = direction > 0;
    bird.kiwiUltimateTimer = Bird.KIWI_ULTIMATE_FRAMES;
    bird.kiwiUltimateWaveIndex = 0;
    bird.kiwiUltimateFinalResolved = false;
    Arrays.fill(bird.kiwiUltimateHitCooldown, 0);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.KIWI_ULTIMATE_FRAMES));
    KiwiSpecials.clearSharedCooldown(bird);
    bird.game.match.addToKillFeed(bird.shortName() + " began the MIDNIGHT STAMPEDE!");
    KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 70, 12.0);
  }
  static handleState(bird) {
    KiwiSpecials.decrementReuseTimers(bird);
    if (bird.health <= 0) {
      return;
    }
    KiwiSpecials.handleProbe(bird);
    KiwiSpecials.handleBurrow(bird);
    KiwiSpecials.handleSpring(bird);
    KiwiSpecials.handleStomp(bird);
    KiwiSpecials.handleUltimate(bird);
  }
  static handlePostMoveState(bird) {
    if (bird.health <= 0) {
      return;
    }
    if (bird.kiwiBurrowTimer > 0) {
      KiwiSpecials.applyBurrowHit(bird);
    }
    if (bird.kiwiSpringTimer > 0) {
      KiwiSpecials.applySpringHit(bird);
    }
    if (bird.kiwiStompTimer > 0 && bird.kiwiStompAirborne && !bird.kiwiStompImpactResolved) {
      KiwiSpecials.applyDivingStompHit(bird);
      if (bird.isOnGround()) {
        KiwiSpecials.resolveStompImpact(bird, true);
      }
    }
  }
  static decrementReuseTimers(bird) {
    bird.kiwiProbeReuseTimer = Math.max(0, bird.kiwiProbeReuseTimer - 1);
    bird.kiwiBurrowReuseTimer = Math.max(0, bird.kiwiBurrowReuseTimer - 1);
    bird.kiwiSpringReuseTimer = Math.max(0, bird.kiwiSpringReuseTimer - 1);
    bird.kiwiStompReuseTimer = Math.max(0, bird.kiwiStompReuseTimer - 1);
    bird.kiwiStompImpactFxTimer = Math.max(0, bird.kiwiStompImpactFxTimer - 1);
    for (let i = 0; i < bird.kiwiUltimateHitCooldown.length; i++) {
      bird.kiwiUltimateHitCooldown[i] = Math.max(0, bird.kiwiUltimateHitCooldown[i] - 1);
    }
  }
  static handleProbe(bird) {
    if (bird.kiwiProbeTimer <= 0) {
      return;
    }
    let elapsed = Bird.KIWI_PROBE_FRAMES - bird.kiwiProbeTimer;
    let strike = elapsed >= 16 ? 3 : elapsed >= 10 ? 2 : elapsed >= 4 ? 1 : 0;
    if (strike > bird.kiwiProbeStrikeIndex) {
      bird.kiwiProbeStrikeIndex = strike;
      Arrays.fill(bird.kiwiProbeHit, false);
      KiwiSpecials.applyProbeHit(bird, strike);
    }
    bird.kiwiProbeTimer--;
  }
  static applyProbeHit(bird, strike) {
    let centerX = bird.bodyCenterX() + bird.kiwiProbeDirection * (58.0 + strike * 7.0) * bird.sizeMultiplier;
    let centerY = bird.bodyCenterY() - 9.0 * bird.sizeMultiplier;
    let reachX = (strike === 3 ? 76.0 : 64.0) * bird.sizeMultiplier;
    let reachY = 48.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.alreadyHit(bird.kiwiProbeHit, other)) { continue; }
      if (Math.abs(other.bodyCenterX() - centerX) > reachX + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > reachY + other.combatHalfHeight()) { continue; }
      KiwiSpecials.markHit(bird.kiwiProbeHit, other);
      let dealt = bird.applyTrackedSpecialDamage(other, strike === 3 ? 7 : 3);
      if (dealt <= 0) { continue; }
      other.vx += bird.kiwiProbeDirection * (strike === 3 ? 10.8 : 3.6);
      other.vy -= strike === 3 ? 5.4 : 1.8;
      other.applyStun(strike === 3 ? 11 : 5);
      KiwiSpecials.impact(bird, other, dealt, strike === 3, strike === 3 ? "Rapid Probe Finish" : "Rapid Probe");
    }
  }
  static handleBurrow(bird) {
    if (bird.kiwiBurrowTimer <= 0) {
      return;
    }
    let elapsed = Bird.KIWI_BURROW_FRAMES - bird.kiwiBurrowTimer;
    if (!bird.kiwiBurrowErupted && bird.kiwiBurrowGrounded && elapsed >= 17) {
      bird.kiwiBurrowErupted = true;
      bird.vx *= 0.35;
      bird.vy = -8.6;
      Arrays.fill(bird.kiwiBurrowHit, false);
      KiwiSpecials.applyBurrowEruption(bird);
      KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 42, 10.0);
    } else { if (!bird.kiwiBurrowErupted) {
      bird.vx = bird.kiwiBurrowDirection * (bird.kiwiBurrowGrounded ? 13.2 : 10.8);
      if (bird.kiwiBurrowGrounded) {
        bird.vy = Math.min(0.0, bird.vy);
      }
    } }
    bird.kiwiBurrowTimer--;
  }
  static applyBurrowHit(bird) {
    if (bird.kiwiBurrowErupted) {
      return;
    }
    let centerX = bird.bodyCenterX() + bird.kiwiBurrowDirection * 28.0 * bird.sizeMultiplier;
    let centerY = bird.bodyCenterY() + (bird.kiwiBurrowGrounded ? 20.0 : 0.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.alreadyHit(bird.kiwiBurrowHit, other)) { continue; }
      if (Math.abs(other.bodyCenterX() - centerX) > 58.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > 50.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      KiwiSpecials.markHit(bird.kiwiBurrowHit, other);
      let dealt = bird.applyTrackedSpecialDamage(other, bird.kiwiBurrowGrounded ? 9 : 8);
      if (dealt <= 0) { continue; }
      other.vx += bird.kiwiBurrowDirection * 9.2;
      other.vy -= 3.6;
      KiwiSpecials.impact(bird, other, dealt, false, bird.kiwiBurrowGrounded ? "Burrow Charge" : "Charging Bill");
    }
  }
  static applyBurrowEruption(bird) {
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.alreadyHit(bird.kiwiBurrowHit, other)) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyBottomY();
      if (Math.abs(dx) > 86.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy > 42.0 * bird.sizeMultiplier + other.combatHalfHeight() || dy < -104.0 * bird.sizeMultiplier - other.combatHalfHeight()) { continue; }
      KiwiSpecials.markHit(bird.kiwiBurrowHit, other);
      let dealt = bird.applyTrackedSpecialDamage(other, 11);
      if (dealt <= 0) { continue; }
      let launch = Math.sign(dx);
      if (launch === 0.0) { launch = bird.kiwiBurrowDirection; }
      other.vx += launch * 7.5;
      other.vy -= 10.6;
      KiwiSpecials.impact(bird, other, dealt, true, "Burrow Eruption");
    }
  }
  static handleSpring(bird) {
    if (bird.kiwiSpringTimer <= 0) {
      return;
    }
    let elapsed = Bird.KIWI_SPRING_FRAMES - bird.kiwiSpringTimer;
    if (elapsed < 10) {
      bird.vx += bird.kiwiSpringDirection * 0.12;
      bird.vy = Math.min(bird.vy, -7.4);
    }
    bird.kiwiSpringTimer--;
  }
  static applySpringHit(bird) {
    let centerX = bird.bodyCenterX() + bird.kiwiSpringDirection * 22.0 * bird.sizeMultiplier;
    let centerY = bird.bodyCenterY() - 30.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.alreadyHit(bird.kiwiSpringHit, other)) { continue; }
      if (Math.abs(other.bodyCenterX() - centerX) > 62.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > 72.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      KiwiSpecials.markHit(bird.kiwiSpringHit, other);
      let dealt = bird.applyTrackedSpecialDamage(other, 9);
      if (dealt <= 0) { continue; }
      other.vx += bird.kiwiSpringDirection * 5.8;
      other.vy -= 11.4;
      KiwiSpecials.impact(bird, other, dealt, true, "Spring Kick");
    }
  }
  static handleStomp(bird) {
    if (bird.kiwiStompTimer <= 0) {
      return;
    }
    let elapsed = Bird.KIWI_STOMP_FRAMES - bird.kiwiStompTimer;
    if (bird.kiwiStompAirborne && !bird.kiwiStompImpactResolved) {
      bird.vx *= 0.82;
      bird.vy = Math.max(13.8, bird.vy);
    } else { if (!bird.kiwiStompAirborne && !bird.kiwiStompImpactResolved && elapsed >= 7) {
      KiwiSpecials.resolveStompImpact(bird, false);
    } }
    if (bird.kiwiStompAirborne && !bird.kiwiStompImpactResolved && bird.kiwiStompTimer <= 2) {
      bird.kiwiStompTimer = 2;
    }
    bird.kiwiStompTimer--;
  }
  static applyDivingStompHit(bird) {
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyBottomY() + 18.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.alreadyHit(bird.kiwiStompHit, other)) { continue; }
      if (Math.abs(other.bodyCenterX() - centerX) > 54.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > 62.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      KiwiSpecials.markHit(bird.kiwiStompHit, other);
      let dealt = bird.applyTrackedSpecialDamage(other, 10);
      if (dealt <= 0) { continue; }
      other.vx += Math.sign(other.bodyCenterX() - centerX) * 5.2;
      other.vy += 10.0;
      bird.vy = -10.5;
      bird.kiwiStompImpactResolved = true;
      KiwiSpecials.beginStompImpactFx(bird, true);
      KiwiSpecials.impact(bird, other, dealt, true, "Earth Stomp Dive");
      KiwiSpecials.emitDirt(bird, centerX, centerY, 30, 8.0);
    }
  }
  static resolveStompImpact(bird, aerial) {
    if (bird.kiwiStompImpactResolved) {
      return;
    }
    bird.kiwiStompImpactResolved = true;
    KiwiSpecials.beginStompImpactFx(bird, aerial);
    bird.vx *= 0.2;
    if (aerial) {
      bird.vy = Math.min(bird.vy, -4.8);
    }
    Arrays.fill(bird.kiwiStompHit, false);
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyBottomY();
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.alreadyHit(bird.kiwiStompHit, other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > 132.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 62.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      KiwiSpecials.markHit(bird.kiwiStompHit, other);
      let dealt = bird.applyTrackedSpecialDamage(other, aerial ? 13 : 11);
      if (dealt <= 0) { continue; }
      let launch = Math.sign(dx);
      if (launch === 0.0) { launch = bird.facingDirection(); }
      other.vx += launch * (aerial ? 12.4 : 9.8);
      other.vy -= aerial ? 7.8 : 5.6;
      KiwiSpecials.impact(bird, other, dealt, true, "Earth Stomp");
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, aerial ? 15 : 10);
    bird.game.match.sounds.playHitSound(aerial ? 14.0 : 10.0);
    KiwiSpecials.emitDirt(bird, centerX, centerY, aerial ? 56 : 42, aerial ? 11.5 : 8.5);
  }
  static beginStompImpactFx(bird, aerial) {
    bird.kiwiStompImpactFxTimer = Bird.KIWI_STOMP_IMPACT_FX_FRAMES;
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, aerial ? 15 : 10);
  }
  static handleUltimate(bird) {
    if (bird.kiwiUltimateTimer <= 0) {
      return;
    }
    let elapsed = Bird.KIWI_ULTIMATE_FRAMES - bird.kiwiUltimateTimer;
    let wave = elapsed >= 86 ? 3 : elapsed >= 52 ? 2 : elapsed >= 18 ? 1 : 0;
    if (wave > bird.kiwiUltimateWaveIndex) {
      if (bird.kiwiUltimateWaveIndex > 0) {
        bird.kiwiUltimateDirection = -bird.kiwiUltimateDirection;
      }
      bird.kiwiUltimateWaveIndex = wave;
      bird.facingRight = bird.kiwiUltimateDirection > 0;
      Arrays.fill(bird.kiwiUltimateHitCooldown, 0);
      KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 46, 10.0);
    }
    let charging = (elapsed >= 18 && elapsed < 36) || (elapsed >= 52 && elapsed < 70) || (elapsed >= 86 && elapsed < 104);
    if (charging) {
      bird.vx = bird.kiwiUltimateDirection * 20.5;
      KiwiSpecials.applyUltimateChargeHits(bird);
    } else {
      bird.vx *= 0.72;
    }
    if (!bird.kiwiUltimateFinalResolved && elapsed >= 126) {
      bird.kiwiUltimateFinalResolved = true;
      KiwiSpecials.applyUltimateEruption(bird);
    }
    bird.kiwiUltimateTimer--;
  }
  static applyUltimateChargeHits(bird) {
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || KiwiSpecials.onHitCooldown(bird.kiwiUltimateHitCooldown, other)) { continue; }
      if (Math.abs(other.bodyCenterX() - bird.bodyCenterX()) > 88.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - bird.bodyCenterY()) > 74.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      KiwiSpecials.setHitCooldown(bird.kiwiUltimateHitCooldown, other, 16);
      let dealt = bird.applyTrackedSpecialDamage(other, 7);
      if (dealt <= 0) { continue; }
      other.vx += bird.kiwiUltimateDirection * 10.5;
      other.vy -= 4.8;
      KiwiSpecials.impact(bird, other, dealt, false, KiwiSpecials.MIDNIGHT_STAMPEDE_MOVE);
    }
  }
  static applyUltimateEruption(bird) {
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      if (Math.hypot(dx, dy) > 360.0 * bird.sizeMultiplier + other.combatRadius()) { continue; }
      let dealt = bird.applyTrackedSpecialDamage(other, 24);
      if (dealt <= 0) { continue; }
      hitAny = true;
      let launch = Math.sign(dx);
      if (launch === 0.0) { launch = bird.facingDirection(); }
      other.vx += launch * 17.0;
      other.vy -= 13.5;
      other.applyStun(22);
      KiwiSpecials.impact(bird, other, dealt, true, "Midnight Eruption");
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 28);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 8 : 4);
    KiwiSpecials.emitDirt(bird, bird.bodyCenterX(), bird.bodyBottomY(), 110, 16.0);
  }
  static bodyBurrowed(bird) {
    return bird.kiwiBurrowTimer > 0 && bird.kiwiBurrowGrounded && !bird.kiwiBurrowErupted;
  }
  static reset(bird) {
    bird.kiwiProbeTimer = 0;
    bird.kiwiProbeReuseTimer = 0;
    bird.kiwiProbeStrikeIndex = 0;
    Arrays.fill(bird.kiwiProbeHit, false);
    bird.kiwiBurrowTimer = 0;
    bird.kiwiBurrowReuseTimer = 0;
    bird.kiwiBurrowGrounded = false;
    bird.kiwiBurrowErupted = false;
    Arrays.fill(bird.kiwiBurrowHit, false);
    bird.kiwiSpringTimer = 0;
    bird.kiwiSpringReuseTimer = 0;
    bird.kiwiSpringUsed = false;
    Arrays.fill(bird.kiwiSpringHit, false);
    bird.kiwiStompTimer = 0;
    bird.kiwiStompReuseTimer = 0;
    bird.kiwiStompAirborne = false;
    bird.kiwiStompImpactResolved = false;
    bird.kiwiStompImpactFxTimer = 0;
    Arrays.fill(bird.kiwiStompHit, false);
    bird.kiwiUltimateTimer = 0;
    bird.kiwiUltimateWaveIndex = 0;
    bird.kiwiUltimateFinalResolved = false;
    Arrays.fill(bird.kiwiUltimateHitCooldown, 0);
  }
  static directionFor(bird) {
    let direction = bird.horizontalInputDirection();
    return direction === 0 ? bird.facingDirection() : direction;
  }
  static clearSharedCooldown(bird) {
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
  }
  static alreadyHit(hits, target) {
    let index = target.playerIndex;
    return index >= 0 && index < hits.length && hits[index];
  }
  static markHit(hits, target) {
    let index = target.playerIndex;
    if (index >= 0 && index < hits.length) {
      hits[index] = true;
    }
  }
  static onHitCooldown(cooldowns, target) {
    let index = target.playerIndex;
    return index >= 0 && index < cooldowns.length && cooldowns[index] > 0;
  }
  static setHitCooldown(cooldowns, target, frames) {
    let index = target.playerIndex;
    if (index >= 0 && index < cooldowns.length) {
      cooldowns[index] = frames;
    }
  }
  static impact(bird, target, damage, finisher, moveName) {
    bird.game.match.sounds.playHitSound(damage);
    bird.game.match.sounds.impact(target.vx, target.vy, damage, finisher);
  }
  static emitDirt(bird, x, y, requested, speedScale) {
    let count = bird.scaledParticleCount(requested);
    let palette = [Color.web("#5D4037"), Color.web("#8D6E63"), Color.web("#D7B27A")];
    for (let i = 0; i < count; i++) {
      let angle = Math.PI + bird.game.nextParticleRandom() * Math.PI;
      let speed = 1.2 + bird.game.nextParticleRandom() * speedScale;
      let color = palette[Math.trunc((bird.game.nextParticleRandom() * palette.length)) % palette.length];
      bird.game.particles.push(new Particle(x + (bird.game.nextParticleRandom() - 0.5) * 54.0 * bird.sizeMultiplier, y - bird.game.nextParticleRandom() * 16.0 * bird.sizeMultiplier, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.4, color.deriveColor(0.0, 1.0, 1.0, 0.82)));
    }
  }
}

export class MockingbirdShadowMinion {
  static MAX_AGE = 390;
  static BASE_HEALTH = 10.0;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  prevX = 0;
  prevY = 0;
  renderSavedX = 0;
  renderSavedY = 0;
  owner = null;
  target = null;
  copiedType = null;
  health = MockingbirdShadowMinion.BASE_HEALTH;
  maxHealth = MockingbirdShadowMinion.BASE_HEALTH;
  age = 0;
  attackCooldown = 18;
  jumpCooldown = 0;
  retargetCooldown = 0;
  hitFlashTimer = 0;
  spawnFlashFrames = 34;
  onGround = false;
  facingRight = true;
  slot = 0;
  constructor(centerX, centerY, copiedType, owner, slot) {
    this.copiedType = copiedType === null || copiedType === 'MOCKINGBIRD' ? 'PIGEON' : copiedType;
    this.owner = owner;
    this.slot = Math.max(0, slot);
    let w = this.bodyWidth();
    let h = this.bodyHeight();
    this.x = centerX - w * 0.5;
    this.y = centerY - h * 0.62;
    this.prevX = this.x;
    this.prevY = this.y;
    this.facingRight = slot !== 0;
    this.vx = (slot - 1) * 2.2;
    this.vy = -5.2 - slot * 0.35;
    this.maxHealth = Math.max(8.0, MockingbirdShadowMinion.BASE_HEALTH + profileFor(this.copiedType).power * 0.24);
    this.health = this.maxHealth;
  }
  sizeMultiplier() {
    let base = this.copiedType === 'PELICAN' ? 1.03 : this.copiedType === 'GOOSE' ? 1.0 : this.copiedType === 'HUMMINGBIRD' || this.copiedType === 'TITMOUSE' ? 0.78 : 0.88;
    return Math.max(0.68, base);
  }
  bodyWidth() {
    return 80.0 * this.sizeMultiplier();
  }
  bodyHeight() {
    return 80.0 * this.sizeMultiplier();
  }
  bodyCenterX() {
    return this.x + this.bodyWidth() * 0.5;
  }
  bodyCenterY() {
    return this.y + this.bodyHeight() * 0.5;
  }
  combatHalfWidth() {
    return this.bodyWidth() * 0.34;
  }
  combatHalfHeight() {
    return this.bodyHeight() * 0.34;
  }
  speed() {
    return clamp(profileFor(this.copiedType).speed * 1.38, 4.4, 7.4);
  }
  contactDamage() {
    return clamp(2.4 + profileFor(this.copiedType).power * 0.18, 3.2, 5.0);
  }
  registerHit(damage, knockbackX, knockbackY) {
    this.health -= Math.max(1.0, damage);
    this.vx += knockbackX;
    this.vy += knockbackY;
    this.onGround = false;
    this.hitFlashTimer = Math.max(this.hitFlashTimer, 10);
  }
  alive() {
    return this.health > 0.0 && this.age <= MockingbirdShadowMinion.MAX_AGE;
  }
}

export class MockingbirdSpecials {
  static SHADOW_COURT_MOVE = "Charles Shadow Court";
  static MICROPHONE_SWING_MOVE = "Charles Microphone Swing";
  static use(bird, ultimate) {
    if (ultimate) {
      MockingbirdSpecials.shadowCourt(bird);
      return;
    }
    switch (bird.selectMockingbirdSpecialVariant()) {
      case 'NEUTRAL': {
        MockingbirdSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        MockingbirdSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        MockingbirdSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        MockingbirdSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    if (bird.mockingbirdCapturedType === null) {
      MockingbirdSpecials.performBlowbackCall(bird);
      return;
    }
    MockingbirdSpecials.performCopiedNeutral(bird, bird.mockingbirdCapturedType, ultimate);
  }
  static performBlowbackCall(bird) {
    bird.mockingbirdBlowbackTimer = Bird.MOCKINGBIRD_BLOWBACK_FRAMES;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 16));
    bird.specialCooldown = Bird.MOCKINGBIRD_BLOWBACK_FRAMES;
    bird.specialMaxCooldown = 0;
    bird.vx *= bird.isOnGround() ? 0.58 : 0.78;
    let dir = bird.facingDirection();
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let size = bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || other.isCombatInvulnerable()) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let forward = dx * dir;
      if (forward < -other.combatHalfWidth() || forward > 245.0 * size + other.combatHalfWidth()) { continue; }
      let verticalGap = Math.abs(other.bodyCenterY() - centerY);
      if (verticalGap > 100.0 * size + other.combatHalfHeight()) { continue; }
      let falloff = 1.0 - clamp(forward / Math.max(1.0, 270.0 * size), 0.0, 0.72);
      let sizeScale = bird.outgoingSizeKnockbackMultiplier() * other.incomingSizeKnockbackMultiplier();
      let launchX = (7.2 + 5.8 * falloff) * sizeScale;
      let launchY = (2.0 + 2.2 * falloff) * sizeScale;
      other.vx = dir > 0 ? Math.max(other.vx, launchX) : Math.min(other.vx, -launchX);
      other.vy = Math.min(other.vy, -launchY);
    }
    for (let i = 0; i < bird.scaledParticleCount(22); i++) {
      let spread = (bird.game.nextParticleRandom() - 0.5) * 1.0;
      let speed = 5.0 + bird.game.nextParticleRandom() * 8.0;
      let angle = (dir > 0 ? 0.0 : Math.PI) + spread;
      let originX = centerX + dir * (24.0 + bird.game.nextParticleRandom() * 18.0) * size;
      let originY = centerY + (bird.game.nextParticleRandom() - 0.5) * 42.0 * size;
      bird.game.particles.push(new Particle(originX, originY, Math.cos(angle) * speed, Math.sin(angle) * speed * 0.55, Color.web("#E1F5FE").deriveColor(0, 1, 1, 0.68)));
    }
    bird.game.match.sounds.playSwingSfx();
    bird.game.match.addToKillFeed(bird.shortName() + " released a blowback call!");
  }
  static performCopiedNeutral(bird, source, ultimate) {
    if (source === null || source === 'MOCKINGBIRD') {
      bird.mockingbirdCapturedType = null;
      bird.mockingbirdCopiedNeutralSource = null;
      return;
    }
    let originalType = bird.type;
    bird.type = source;
    try {
      switch (source) {
        case 'PIGEON': {
          PigeonSpecials.neutral(bird, ultimate);
          break;
        }
        case 'EAGLE': case 'FALCON': {
          RaptorSpecials.neutral(bird, ultimate);
          break;
        }
        case 'PHOENIX': {
          PhoenixSpecials.neutral(bird, ultimate);
          break;
        }
        case 'HUMMINGBIRD': {
          HummingbirdSpecials.neutral(bird, ultimate);
          break;
        }
        case 'TURKEY': {
          TurkeySpecials.neutral(bird, ultimate);
          break;
        }
        case 'ROOSTER': {
          MockingbirdSpecials.copiedRoosterNeutral(bird, ultimate);
          break;
        }
        case 'ROADRUNNER': {
          RoadrunnerSpecials.neutral(bird, ultimate);
          break;
        }
        case 'PENGUIN': {
          PenguinSpecials.neutral(bird, ultimate);
          break;
        }
        case 'SHOEBILL': {
          ShoebillSpecials.neutral(bird, ultimate);
          break;
        }
        case 'RAZORBILL': {
          bird.specialRazorbillNeutral(ultimate);
          break;
        }
        case 'GRINCHHAWK': {
          bird.specialGrinchhawkHeartSnatch(ultimate);
          break;
        }
        case 'VULTURE': {
          bird.specialVultureCarrionCall(ultimate);
          break;
        }
        case 'OPIUMBIRD': {
          bird.specialOpiumNeutral(ultimate);
          break;
        }
        case 'HEISENBIRD': {
          bird.specialHeisenNeutral(ultimate);
          break;
        }
        case 'TITMOUSE': {
          bird.specialTitmouseScoldChorus(ultimate);
          break;
        }
        case 'BAT': {
          bird.specialBatNeutral(ultimate);
          break;
        }
        case 'PELICAN': {
          bird.specialPelicanPouchSnare(ultimate);
          break;
        }
        case 'RAVEN': {
          bird.fireRavenBlackQuillVolley(false, ultimate);
          break;
        }
        case 'GOOSE': {
          GooseSpecials.neutral(bird, ultimate);
          break;
        }
        case 'KIWI': {
          KiwiSpecials.copiedNeutral(bird, ultimate);
          break;
        }
        case 'PTERODACTYL': {
          PterodactylSpecials.copiedNeutral(bird);
          break;
        }
        case 'MOCKINGBIRD': {
          {}
          break;
        }
      }
      bird.mockingbirdCopiedNeutralSource = source;
    } finally {
      bird.type = originalType;
    }
  }
  static copiedRoosterNeutral(bird, ultimate) {
    let before = RoosterSpecials.ownedCount(bird);
    let openSlots = Math.max(0, Bird.ROOSTER_MAX_CHICKS - before);
    let toSpawn = ultimate ? Math.max(1, openSlots) : Math.min(2, openSlots);
    let spawned = 0;
    for (let i = 0; i < toSpawn && RoosterSpecials.ownedCount(bird) < Bird.ROOSTER_MAX_CHICKS; i++) {
      let chick = RoosterSpecials.spawnFollower(bird, RoosterSpecials.nextVariant(bird), ultimate, before + spawned);
      if (chick === null) {
        break;
      }
      MockingbirdSpecials.launchCopiedRoosterChick(bird, chick, ultimate);
      spawned++;
    }
    bird.roosterNeutralReuseTimer = ultimate ? 18 : Bird.ROOSTER_NEUTRAL_REUSE_FRAMES;
    bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, spawned > 0 ? 34 : 16);
    bird.roosterCommandFxKind = 2;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    if (spawned > 0) {
      bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " copied Rooster and sent the royal brood hunting!" : " copied Rooster and sent mimic chicks hunting!"));
    }
  }
  static launchCopiedRoosterChick(bird, chick, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    chick.followingOwner = false;
    chick.target = RoosterSpecials.findThrowTarget(bird, chick, dir);
    chick.retargetCooldown = 0;
    chick.commandFlashFrames = ultimate ? 42 : 30;
    chick.thrownFrames = ultimate ? 34 : 28;
    chick.boostSparkFrames = Math.max(chick.boostSparkFrames, ultimate ? 28 : 20);
    chick.attackCooldown = Math.min(chick.attackCooldown, 6);
    chick.onGround = false;
    let launchDir = dir;
    if (chick.target !== null) {
      let targetDir = Math.sign(chick.target.bodyCenterX() - (chick.x + chick.width * 0.5));
      if (targetDir !== 0.0) {
        launchDir = targetDir;
      }
    }
    chick.vx = launchDir * (ultimate ? 24.0 : 19.0);
    chick.vy = ultimate ? -8.5 : -6.4;
    RoosterSpecials.emitCommandBurst(bird, chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, ultimate ? Color.GOLD : Color.web("#D7B5FF"), ultimate ? 24 : 16);
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.mockingbirdMicCharging = true;
    bird.mockingbirdMicChargeFrames = 0;
    bird.mockingbirdMicSwingTimer = 0;
    bird.mockingbirdMicDirection = dir;
    Arrays.fill(bird.mockingbirdMicHit, false);
    bird.mockingbirdSideFxTimer = 0;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 5));
    bird.vx *= bird.isOnGround() ? 0.58 : 0.84;
  }
  static handleState(bird, specialHeld) {
    if (bird.mockingbirdMicCharging) {
      bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 5));
      bird.vx *= bird.isOnGround() ? 0.72 : 0.92;
      if (specialHeld && bird.mockingbirdMicChargeFrames < Bird.MOCKINGBIRD_MIC_MAX_CHARGE_FRAMES) {
        bird.mockingbirdMicChargeFrames++;
        if ((bird.mockingbirdMicChargeFrames & 7) === 0) {
          MockingbirdSpecials.emitMicrophoneChargeSpark(bird);
        }
      }
      if (!specialHeld || bird.mockingbirdMicChargeFrames >= Bird.MOCKINGBIRD_MIC_MAX_CHARGE_FRAMES) {
        MockingbirdSpecials.releaseMicrophoneSwing(bird);
      }
      return;
    }
    if (bird.mockingbirdMicSwingTimer <= 0) {
      return;
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.mockingbirdMicSwingTimer));
    MockingbirdSpecials.resolveMicrophoneSwingHit(bird);
    if (bird.mockingbirdMicSwingTimer === 1) {
      bird.mockingbirdMicSwingTimer = 0;
      bird.mockingbirdMicChargeFrames = 0;
      Arrays.fill(bird.mockingbirdMicHit, false);
    }
  }
  static reset(bird, clearReuse) {
    bird.mockingbirdMicCharging = false;
    bird.mockingbirdMicChargeFrames = 0;
    bird.mockingbirdMicSwingTimer = 0;
    Arrays.fill(bird.mockingbirdMicHit, false);
    if (clearReuse) {
      bird.mockingbirdSideReuseTimer = 0;
    }
  }
  static releaseMicrophoneSwing(bird) {
    bird.mockingbirdMicCharging = false;
    bird.mockingbirdMicChargeFrames = Math.max(Bird.MOCKINGBIRD_MIC_MIN_CHARGE_FRAMES, bird.mockingbirdMicChargeFrames);
    bird.mockingbirdMicSwingTimer = Bird.MOCKINGBIRD_MIC_SWING_FRAMES;
    bird.mockingbirdSideFxTimer = Bird.MOCKINGBIRD_MIC_SWING_FRAMES;
    bird.mockingbirdSideReuseTimer = Bird.MOCKINGBIRD_SIDE_REUSE_FRAMES + Math.trunc(Math.round(MockingbirdSpecials.microphoneChargeRatio(bird) * 12.0));
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.MOCKINGBIRD_MIC_SWING_FRAMES));
    bird.vx = bird.vx * 0.5 - bird.mockingbirdMicDirection * (1.4 + MockingbirdSpecials.microphoneChargeRatio(bird) * 1.8);
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.0 - MockingbirdSpecials.microphoneChargeRatio(bird) * 1.3);
    }
    MockingbirdSpecials.emitMicrophoneReleaseBurst(bird);
  }
  static microphoneChargeRatio(bird) {
    return clamp(bird.mockingbirdMicChargeFrames / Bird.MOCKINGBIRD_MIC_MAX_CHARGE_FRAMES, 0.0, 1.0);
  }
  static microphoneSwingAngle(bird) {
    let elapsed = Bird.MOCKINGBIRD_MIC_SWING_FRAMES - bird.mockingbirdMicSwingTimer;
    let progress = clamp(elapsed / Math.max(1.0, Bird.MOCKINGBIRD_MIC_SWING_FRAMES - 1.0), 0.0, 1.0);
    let eased = progress * progress * (3.0 - 2.0 * progress);
    let localAngle = (-132.0 + eased * 324.0 * Math.PI / 180);
    return bird.mockingbirdMicDirection >= 0 ? localAngle : Math.PI - localAngle;
  }
  static resolveMicrophoneSwingHit(bird) {
    let charge = MockingbirdSpecials.microphoneChargeRatio(bird);
    let angle = MockingbirdSpecials.microphoneSwingAngle(bird);
    let reach = (78.0 + charge * 54.0) * bird.sizeMultiplier;
    let micX = bird.bodyCenterX() + Math.cos(angle) * reach;
    let micY = bird.bodyCenterY() + Math.sin(angle) * reach * 0.72;
    let headRadius = (34.0 + charge * 13.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.mockingbirdMicHit.length) { continue; }
      if (bird.mockingbirdMicHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - micX;
      let dy = other.bodyCenterY() - micY;
      if (Math.hypot(dx, dy) > headRadius + other.combatRadius()) { continue; }
      bird.mockingbirdMicHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, 7.0 + charge * 8.0));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let outward = Math.sign(other.bodyCenterX() - bird.bodyCenterX());
      if (outward === 0.0) { outward = bird.mockingbirdMicDirection; }
      other.vx += outward * (7.4 + charge * 6.8);
      other.vy -= 3.8 + charge * 4.9;
      other.applyStun(Math.trunc(Math.round(15.0 + charge * 15.0)));
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, charge > 0.82 ? 6 : 3);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 4.0 + charge * 7.0);
    }
  }
  static emitMicrophoneChargeSpark(bird) {
    let charge = MockingbirdSpecials.microphoneChargeRatio(bird);
    let angle = (-100.0 + charge * 34.0 * Math.PI / 180);
    let reach = (48.0 + charge * 28.0) * bird.sizeMultiplier;
    bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * reach * bird.facingDirection(), bird.bodyCenterY() + Math.sin(angle) * reach, (bird.game.nextParticleRandom() - 0.5) * 2.6, -1.0 - bird.game.nextParticleRandom() * 2.4, (charge > 0.76 ? Color.GOLD : Color.web("#D7B5FF")).deriveColor(0, 1, 1, 0.78)));
  }
  static emitMicrophoneReleaseBurst(bird) {
    let charge = MockingbirdSpecials.microphoneChargeRatio(bird);
    let accent = charge > 0.76 ? Color.GOLD : Color.web("#D7B5FF");
    for (let i = 0; i < bird.scaledParticleCount(12 + Math.trunc(Math.round(charge * 12.0))); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.8 + bird.game.nextParticleRandom() * (3.8 + charge * 3.4);
      bird.game.particles.push(new Particle(bird.bodyCenterX(), bird.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed, accent.deriveColor(0, 1, 1, 0.74)));
    }
  }
  static up(bird, ultimate) {
    if (bird.mockingbirdUpSpecialUsed) {
      return;
    }
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.mockingbirdUpSpecialUsed = true;
    bird.mockingbirdUpFxTimer = Bird.MOCKINGBIRD_UP_FX_FRAMES + (ultimate ? 8 : 0);
    bird.mockingbirdUpReuseTimer = ultimate ? 12 : Bird.MOCKINGBIRD_UP_REUSE_FRAMES;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.mockingbirdUpFxTimer));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.canDoubleJump = true;
    bird.vx = bird.vx * 0.48 + dir * (ultimate ? 4.8 : 3.4);
    bird.vy = ultimate ? -18.4 : -15.9;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() + 22.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = Math.abs(other.bodyCenterX() - centerX);
      let dy = Math.abs(other.bodyCenterY() - centerY);
      if (dx > (ultimate ? 74.0 : 58.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy > (ultimate ? 76.0 : 62.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, ultimate ? 8 : 5));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let pushDir = Math.sign(other.bodyCenterX() - centerX);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      other.vx += pushDir * (ultimate ? 5.8 : 4.0);
      other.vy -= ultimate ? 10.5 : 8.0;
    }
    let leaf = ultimate ? Color.GOLD : Color.web("#66BB6A");
    for (let i = 0; i < bird.scaledParticleCount(36); i++) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * 1.8;
      let speed = 2.4 + bird.game.nextParticleRandom() * 6.2;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 56.0 * bird.sizeMultiplier, bird.bodyBottomY() - bird.game.nextParticleRandom() * 22.0 * bird.sizeMultiplier, Math.cos(angle) * speed + dir * 0.7, Math.sin(angle) * speed, leaf.deriveColor(0, 0.85 + bird.game.nextParticleRandom() * 0.2, 0.86 + bird.game.nextParticleRandom() * 0.24, 0.72)));
    }
  }
  static down(bird, ultimate) {
    if (!ultimate && bird.mockingbirdLoungeReuseTimer > 0) {
      return;
    }
    let relocatingLivingLounge = bird.loungeActive && bird.loungeHealth > 0;
    let preservedHealth = bird.loungeHealth;
    let royalLounge = ultimate || (relocatingLivingLounge && bird.loungeRoyal);
    bird.loungeActive = true;
    bird.loungeX = bird.bodyCenterX();
    bird.loungeY = bird.bodyCenterY();
    bird.loungeMaxHealth = royalLounge ? 200 : Bird.LOUNGE_MAX_HEALTH;
    bird.loungeRoyal = royalLounge;
    bird.loungeHealth = relocatingLivingLounge ? Math.min(preservedHealth, bird.loungeMaxHealth) : bird.loungeMaxHealth;
    bird.mockingbirdUncaptureTimer = 0;
    bird.mockingbirdLoungeReuseTimer = ultimate ? 30 : Bird.MOCKINGBIRD_LOUNGE_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    let leaf = ultimate ? Color.GOLD : Color.web("#2E7D32");
    for (let i = 0; i < bird.scaledParticleCount(42); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2;
      let ring = 18.0 + bird.game.nextParticleRandom() * 62.0;
      bird.game.particles.push(new Particle(bird.loungeX + Math.cos(angle) * ring, bird.loungeY + Math.sin(angle) * ring * 0.58, Math.cos(angle) * (0.6 + bird.game.nextParticleRandom() * 3.2), Math.sin(angle) * (0.6 + bird.game.nextParticleRandom() * 2.4) - 1.8, leaf.deriveColor(0, 0.85, 1.05, 0.7)));
    }
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " raised the ROYAL FOREST!" : " moved the forest lounge!"));
  }
  static shadowCourt(bird) {
    MockingbirdSpecials.ensureShadowCourtLounge(bird);
    let copiedType = MockingbirdSpecials.shadowCourtType(bird);
    let offsets = [-118.0, 118.0, 0.0];
    for (let i = 0; i < offsets.length; i++) {
      let spawnX = bird.loungeX + offsets[i] * Math.max(0.85, bird.sizeMultiplier);
      let spawnY = bird.loungeY - (i === 2 ? 18.0 : 10.0) * Math.max(0.85, bird.sizeMultiplier);
      let shadow = new MockingbirdShadowMinion(spawnX, spawnY, copiedType, bird, i);
      shadow.target = MockingbirdSpecials.findClosestShadowTarget(bird, shadow);
      bird.game.mockingbirdShadowMinions.push(shadow);
      MockingbirdSpecials.emitShadowBirth(bird, spawnX, spawnY, copiedType, i);
    }
    bird.mockingbirdBlowbackTimer = 0;
    bird.mockingbirdSideReuseTimer = Math.max(bird.mockingbirdSideReuseTimer, 18);
    bird.mockingbirdUpReuseTimer = Math.max(bird.mockingbirdUpReuseTimer, 18);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 28));
    bird.loungeDamageFlash = Math.max(bird.loungeDamageFlash, 18);
    bird.game.match.addToKillFeed(bird.shortName() + " opened the Shadow Court of " + profileFor(copiedType).name + "!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 24);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 10);
  }
  static ensureShadowCourtLounge(bird) {
    if (bird.loungeActive && bird.loungeHealth > 0) {
      bird.loungeRoyal = true;
      bird.loungeMaxHealth = Math.max(bird.loungeMaxHealth, 200);
      bird.loungeHealth = Math.max(bird.loungeHealth, Math.min(bird.loungeMaxHealth, 120));
      return;
    }
    bird.loungeActive = true;
    bird.loungeX = bird.bodyCenterX();
    bird.loungeY = bird.bodyCenterY();
    bird.loungeMaxHealth = 200;
    bird.loungeHealth = bird.loungeMaxHealth;
    bird.loungeRoyal = true;
    bird.mockingbirdUncaptureTimer = 0;
  }
  static shadowCourtType(bird) {
    if (bird.mockingbirdCapturedType !== null && bird.mockingbirdCapturedType !== 'MOCKINGBIRD') {
      return bird.mockingbirdCapturedType;
    }
    let closest = MockingbirdSpecials.findClosestBirdToCopy(bird);
    return closest === null ? 'PIGEON' : closest.type;
  }
  static findClosestBirdToCopy(bird) {
    let closest = null;
    let bestSq = Number.MAX_VALUE;
    let cx = bird.bodyCenterX();
    let cy = bird.bodyCenterY();
    for (let other of bird.game.players) {
      if (other === null || other === bird || other.health <= 0 || other.type === 'MOCKINGBIRD') {
        continue;
      }
      if (!bird.game.canDamage(bird, other)) {
        continue;
      }
      let dx = other.bodyCenterX() - cx;
      let dy = other.bodyCenterY() - cy;
      let distSq = dx * dx + dy * dy;
      if (distSq < bestSq) {
        bestSq = distSq;
        closest = other;
      }
    }
    if (closest !== null) {
      return closest;
    }
    for (let other of bird.game.players) {
      if (other === null || other === bird || other.health <= 0 || other.type === 'MOCKINGBIRD') {
        continue;
      }
      let dx = other.bodyCenterX() - cx;
      let dy = other.bodyCenterY() - cy;
      let distSq = dx * dx + dy * dy;
      if (distSq < bestSq) {
        bestSq = distSq;
        closest = other;
      }
    }
    return closest;
  }
  static findClosestShadowTarget(owner, shadow) {
    let closest = null;
    let bestSq = Number.MAX_VALUE;
    for (let other of owner.game.players) {
      if (other === null || other.health <= 0 || !owner.game.canDamage(owner, other)) {
        continue;
      }
      let dx = other.bodyCenterX() - shadow.bodyCenterX();
      let dy = other.bodyCenterY() - shadow.bodyCenterY();
      let distSq = dx * dx + dy * dy;
      if (distSq < bestSq) {
        bestSq = distSq;
        closest = other;
      }
    }
    return closest;
  }
  static emitShadowBirth(bird, x, y, copiedType, slot) {
    let accent = slot === 2 ? Color.web("#EC407A") : feathers[copiedType];
    for (let i = 0; i < bird.scaledParticleCount(24); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.6 + bird.game.nextParticleRandom() * 8.8;
      bird.game.particles.push(new Particle(x + Math.cos(angle) * (12.0 + bird.game.nextParticleRandom() * 28.0), y + Math.sin(angle) * (10.0 + bird.game.nextParticleRandom() * 22.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 2.2, (bird.game.nextParticleRandom() < 0.55 ? Color.BLACK : accent).deriveColor(0, 1, 1, 0.76)));
    }
  }
}

export class OpiumSpecials {
  static useOpium(bird, ultimate) {
    if (ultimate) {
      OpiumSpecials.ultimate(bird);
      return;
    }
    switch (bird.selectOpiumSpecialVariant()) {
      case 'NEUTRAL': {
        OpiumSpecials.neutral(bird, false);
        break;
      }
      case 'SIDE': {
        OpiumSpecials.side(bird, false);
        break;
      }
      case 'UP': {
        OpiumSpecials.up(bird, false);
        break;
      }
      case 'DOWN': {
        OpiumSpecials.down(bird, false);
        break;
      }
    }
  }
  static useHeisenbird(bird, ultimate) {
    if (ultimate) {
      OpiumSpecials.heisenUltimate(bird);
      return;
    }
    switch (bird.selectOpiumSpecialVariant()) {
      case 'NEUTRAL': {
        OpiumSpecials.heisenNeutral(bird, false);
        break;
      }
      case 'SIDE': {
        OpiumSpecials.side(bird, true);
        break;
      }
      case 'UP': {
        OpiumSpecials.up(bird, true);
        break;
      }
      case 'DOWN': {
        OpiumSpecials.down(bird, true);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    let fueled = ultimate || bird.spendOpiumResource(Bird.OPIUM_NEUTRAL_RESOURCE_COST);
    bird.opiumNeutralFueled = fueled;
    bird.leanTimer = Math.max(bird.leanTimer, ultimate ? Bird.OPIUM_NEUTRAL_FRAMES + 110 : (fueled ? Bird.OPIUM_NEUTRAL_FRAMES : 34));
    bird.opiumNeutralReuseTimer = ultimate ? 28 : Bird.OPIUM_NEUTRAL_REUSE_FRAMES;
    bird.leanCooldown = 0;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, ultimate ? 18 : (fueled ? 14 : 9)));
    bird.vx *= bird.isOnGround() ? (fueled ? 0.52 : 0.72) : (fueled ? 0.72 : 0.84);
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.0);
    }
    OpiumSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), ultimate ? 54 : (fueled ? 38 : 10), ultimate ? Color.GOLD : (fueled ? Color.web("#AB47BC") : Color.web("#6A1B9A").deriveColor(0, 0.65, 0.72, 0.45)));
  }
  static heisenNeutral(bird, ultimate) {
    let fueled = ultimate || bird.spendOpiumResource(Bird.HEISEN_NEUTRAL_RESOURCE_COST);
    bird.opiumNeutralFueled = fueled;
    bird.leanTimer = Math.max(bird.leanTimer, ultimate ? Bird.HEISEN_NEUTRAL_FRAMES + 90 : (fueled ? Bird.HEISEN_NEUTRAL_FRAMES : 30));
    bird.opiumNeutralReuseTimer = ultimate ? 24 : Bird.HEISEN_NEUTRAL_REUSE_FRAMES;
    bird.leanCooldown = 0;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, ultimate ? 16 : (fueled ? 12 : 8)));
    bird.vx *= bird.isOnGround() ? (fueled ? 0.56 : 0.74) : (fueled ? 0.76 : 0.86);
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.1);
    }
    OpiumSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), ultimate ? 52 : (fueled ? 28 : 8), ultimate ? Color.GOLD : (fueled ? Color.web("#29B6F6") : Color.web("#455A64").deriveColor(0, 0.55, 0.78, 0.42)));
  }
  static side(bird, heisen) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.opiumSideDirection = dir;
    bird.opiumSideTimer = heisen ? Bird.HEISEN_SIDE_FRAMES : Bird.OPIUM_SIDE_FRAMES;
    bird.opiumSideReuseTimer = heisen ? Bird.HEISEN_SIDE_REUSE_FRAMES : Bird.OPIUM_SIDE_REUSE_FRAMES;
    bird.opiumSideFueled = bird.spendOpiumResource(heisen ? Bird.HEISEN_SIDE_RESOURCE_COST : Bird.OPIUM_SIDE_RESOURCE_COST);
    Arrays.fill(bird.opiumSideHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.opiumSideTimer + 4));
    bird.vx = dir * (heisen ? (bird.opiumSideFueled ? 24.0 : 18.0) : (bird.opiumSideFueled ? 21.8 : 16.8));
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, heisen ? 0.6 : 0.9);
    }
    OpiumSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), bird.opiumSideFueled ? (heisen ? 24 : 32) : 7, bird.opiumSideFueled ? (heisen ? Color.web("#81D4FA") : Color.web("#CE93D8")) : Color.web("#78909C").deriveColor(0, 0.5, 0.85, 0.42));
  }
  static up(bird, heisen) {
    if (bird.opiumUpSpecialUsed) {
      return;
    }
    bird.opiumUpSpecialUsed = true;
    bird.opiumUpTimer = heisen ? Bird.HEISEN_UP_FRAMES : Bird.OPIUM_UP_FRAMES;
    bird.opiumUpFueled = bird.spendOpiumResource(heisen ? Bird.HEISEN_UP_RESOURCE_COST : Bird.OPIUM_UP_RESOURCE_COST);
    Arrays.fill(bird.opiumUpHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.opiumUpTimer + 4));
    bird.canDoubleJump = true;
    bird.vx *= heisen ? 0.24 : 0.34;
    bird.vy = Math.min(bird.vy, heisen ? (bird.opiumUpFueled ? -18.2 : -15.2) : (bird.opiumUpFueled ? -17.4 : -14.8));
    OpiumSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, bird.opiumUpFueled ? (heisen ? 30 : 38) : 8, bird.opiumUpFueled ? (heisen ? Color.web("#81D4FA") : Color.web("#CE93D8")) : Color.web("#78909C").deriveColor(0, 0.5, 0.85, 0.42));
  }
  static down(bird, heisen) {
    let dir = bird.facingDirection();
    let trapX = bird.bodyCenterX() - dir * 48.0 * bird.sizeMultiplier;
    let trapY = OpiumSpecials.trapSurfaceY(bird, trapX);
    bird.opiumTraps.push(new OpiumTrap(trapX, trapY, heisen, false));
    while (bird.opiumTraps.length > (heisen ? 3 : 4)) {
      bird.opiumTraps.shift();
    }
    bird.opiumDownReuseTimer = heisen ? Bird.HEISEN_DOWN_REUSE_FRAMES : Bird.OPIUM_DOWN_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    bird.vx *= 0.58;
    OpiumSpecials.emitBurst(bird, trapX, trapY - 10.0, heisen ? 18 : 20, heisen ? Color.web("#81D4FA") : Color.web("#CE93D8"));
  }
  static ultimate(bird) {
    bird.refillOpiumResource(Bird.OPIUM_RESOURCE_MAX);
    bird.opiumNeutralFueled = true;
    bird.leanTimer = Math.max(bird.leanTimer, Bird.OPIUM_NEUTRAL_FRAMES);
    bird.opiumUltimateTimer = Bird.OPIUM_ULTIMATE_FRAMES;
    bird.opiumUltimateCollapsePending = true;
    bird.opiumUltimateCloudX = bird.bodyCenterX();
    bird.opiumUltimateCloudY = bird.bodyCenterY() + 12.0 * bird.sizeMultiplier;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 24));
    bird.game.match.addToKillFeed(bird.shortName() + " DROPPED A LEAN CLOUD!");
    OpiumSpecials.emitBurst(bird, bird.opiumUltimateCloudX, bird.opiumUltimateCloudY, 118, Color.GOLD);
  }
  static heisenUltimate(bird) {
    bird.refillOpiumResource(Bird.OPIUM_RESOURCE_MAX);
    bird.heisenUltimateTimer = Bird.HEISEN_ULTIMATE_FRAMES;
    bird.heisenUltimateShatterPending = true;
    bird.heisenUltimateVolleyTimer = 0;
    bird.heisenUltimateVolleyHit = false;
    OpiumSpecials.resetHeisenUltimateShardState(bird, true);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 22));
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (bird.combatDistanceTo(other) > 520.0 + other.combatRadius()) { continue; }
      other.applyHeisenBrittle(bird, true);
    }
    bird.game.match.addToKillFeed(bird.shortName() + " COOKED A CRYSTAL STORM!");
    OpiumSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), 92, Color.web("#B3E5FC"));
  }
  static trapSurfaceY(bird, trapX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 18.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (trapX < p.x - 20.0 || trapX > p.x + p.w + 20.0) { continue; }
      if (p.y < sourceY - 14.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static emitBurst(bird, originX, originY, count, color) {
    for (let i = 0; i < bird.scaledParticleCount(count); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.2 + bird.game.nextParticleRandom() * 5.8;
      bird.game.particles.push(new Particle(originX + Math.cos(angle) * (8.0 + bird.game.nextParticleRandom() * 18.0), originY + Math.sin(angle) * (8.0 + bird.game.nextParticleRandom() * 18.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 1.2, color.deriveColor(0, 1, 1, 0.72)));
    }
  }
  static resetHeisenUltimateShardState(bird, clearOrbitCooldowns) {
    Arrays.fill(bird.heisenUltimateShardLaunched, false);
    Arrays.fill(bird.heisenUltimateShardSpent, false);
    Arrays.fill(bird.heisenUltimateShardX, 0.0);
    Arrays.fill(bird.heisenUltimateShardY, 0.0);
    Arrays.fill(bird.heisenUltimateShardVX, 0.0);
    Arrays.fill(bird.heisenUltimateShardVY, 0.0);
    if (clearOrbitCooldowns) {
      Arrays.fill(bird.heisenUltimateOrbitHitCooldown, 0);
    }
  }
  static handleBirdEffects(bird, gameSpeed) {
    let opium = bird.type === 'OPIUMBIRD' || bird.mockingbirdCopiedNeutralFrom('OPIUMBIRD');
    let heisen = bird.type === 'HEISENBIRD' || bird.mockingbirdCopiedNeutralFrom('HEISENBIRD');
    if (!opium && !heisen) { return; }
    if (bird.leanTimer > 0 && opium) {
      bird.game.leanTime[bird.playerIndex]++;
    } else { if (bird.leanTimer > 0) {
      bird.game.leanTime[bird.playerIndex]++;
    } }
    if (bird.leanTimer > 0 && bird.opiumNeutralFueled) {
      let outerRadius = heisen ? 250.0 : 330.0;
      let innerRadius = heisen ? 190.0 : 270.0;
      let damageRoll = heisen ? 96 : 24;
      let slowX = heisen ? 0.978 : 0.93;
      let slowY = heisen ? 0.992 : 0.974;
      let firstFrame = heisen && bird.leanTimer >= Bird.HEISEN_NEUTRAL_FRAMES - 2;
      for (let other of bird.game.players) {
        if (!bird.canDamageTarget(other)) { continue; }
        let dx = other.bodyCenterX() - bird.bodyCenterX();
        let dy = other.bodyCenterY() - bird.bodyCenterY();
        let dist = Math.hypot(dx, dy);
        if (dist > outerRadius + other.combatRadius()) { continue; }
        if (dist > innerRadius + other.combatRadius()) { continue; }
        if (bird.random.nextInt(damageRoll) === 0) {
          bird.applyTrackedSpecialDamage(other, 1);
        }
        other.vx *= slowX;
        other.vy *= slowY;
        if (heisen && (firstFrame || (bird.leanTimer % 24) === 0)) {
          other.applyHeisenBrittle(bird, false);
        }
      }
    }
    if (bird.type === 'OPIUMBIRD' && bird.opiumUltimateTimer > 0) {
      OpiumSpecials.applyUltimateHaze(bird);
    }
    if (bird.type === 'OPIUMBIRD' && bird.opiumUltimateCollapsePending && bird.opiumUltimateTimer <= 0) {
      OpiumSpecials.collapseUltimateHaze(bird);
      bird.opiumUltimateCollapsePending = false;
    }
    if (bird.type === 'HEISENBIRD' && bird.heisenUltimateTimer > 0) {
      OpiumSpecials.applyHeisenUltimateOrbitShardHits(bird, bird.heisenUltimateTimer, -1);
    }
    if (bird.type === 'HEISENBIRD' && bird.heisenUltimateShatterPending && bird.heisenUltimateTimer <= 0) {
      OpiumSpecials.launchHeisenUltimateCrystals(bird);
      bird.heisenUltimateShatterPending = false;
    }
    if (bird.type === 'HEISENBIRD' && bird.heisenUltimateVolleyTimer > 0) {
      OpiumSpecials.handleHeisenUltimateCrystalVolley(bird, gameSpeed);
    }
  }
  static handleStatusEffects(bird) {
    if (bird.opiumDrowsyTimer > 0) {
      bird.vx *= bird.opiumDrowsyUltimate ? 0.972 : 0.982;
      if (bird.vy > 0.0) {
        bird.vy *= bird.opiumDrowsyUltimate ? 0.985 : 0.992;
      }
      if ((bird.opiumDrowsyTimer & 7) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * bird.bodyWidth() * 0.86, bird.bodyCenterY() - 18.0 * bird.sizeMultiplier + (bird.game.nextParticleRandom() - 0.5) * bird.bodyHeight() * 0.32, (bird.game.nextParticleRandom() - 0.5) * 1.2, -0.7 - bird.game.nextParticleRandom() * 1.2, (bird.opiumDrowsyUltimate ? Color.GOLD : Color.web("#CE93D8")).deriveColor(0, 1, 1, 0.58)));
      }
    }
    if (bird.heisenBrittleTimer > 0 && (bird.heisenBrittleTimer & 5) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * bird.bodyWidth() * 0.78, bird.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * bird.bodyHeight() * 0.58, (bird.game.nextParticleRandom() - 0.5) * 1.8, -0.9 - bird.game.nextParticleRandom() * 1.5, (bird.heisenBrittleUltimate ? Color.GOLD : Color.web("#81D4FA")).deriveColor(0, 1, 1, 0.72)));
    }
  }
  static applyUltimateHaze(bird) {
    let radius = 500.0;
    let cloudX = bird.opiumUltimateCloudX === 0.0 ? bird.bodyCenterX() : bird.opiumUltimateCloudX;
    let cloudY = bird.opiumUltimateCloudY === 0.0 ? bird.bodyCenterY() : bird.opiumUltimateCloudY;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - cloudX;
      let dy = other.bodyCenterY() - cloudY;
      if (Math.hypot(dx, dy) > radius + other.combatRadius()) { continue; }
      other.vx *= 0.925;
      other.vy *= 0.978;
      other.applyOpiumDrowsy(bird, true);
      if ((bird.opiumUltimateTimer % 16) === 0) {
        bird.applyTrackedSpecialDamage(other, 1);
      }
    }
  }
  static collapseUltimateHaze(bird) {
    let radius = 500.0;
    let cloudX = bird.opiumUltimateCloudX === 0.0 ? bird.bodyCenterX() : bird.opiumUltimateCloudX;
    let cloudY = bird.opiumUltimateCloudY === 0.0 ? bird.bodyCenterY() : bird.opiumUltimateCloudY;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - cloudX;
      let dy = other.bodyCenterY() - cloudY;
      let dist = Math.hypot(dx, dy);
      if (dist > radius + other.combatRadius()) { continue; }
      let dealt = bird.applyTrackedSpecialDamage(other, 14);
      if (dealt <= 0) { continue; }
      let safe = Math.max(1.0, dist);
      other.vx += dx / safe * 15.0;
      other.vy -= 10.6;
      other.applyStun(26);
    }
    OpiumSpecials.emitBurst(bird, cloudX, cloudY, 132, Color.GOLD);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 16);
  }
  static launchHeisenUltimateCrystals(bird) {
    bird.heisenUltimateVolleyOriginX = bird.bodyCenterX();
    bird.heisenUltimateVolleyOriginY = bird.bodyCenterY() - 10.0 * bird.sizeMultiplier;
    let target = OpiumSpecials.nearestOpiumDamageTarget(bird, 760.0);
    if (target !== null) {
      bird.heisenUltimateVolleyTargetX = target.bodyCenterX();
      bird.heisenUltimateVolleyTargetY = target.bodyCenterY();
    } else {
      bird.heisenUltimateVolleyTargetX = bird.heisenUltimateVolleyOriginX + bird.facingDirection() * 520.0;
      bird.heisenUltimateVolleyTargetY = bird.heisenUltimateVolleyOriginY - 26.0 * bird.sizeMultiplier;
    }
    bird.heisenUltimateVolleyTimer = Bird.HEISEN_ULTIMATE_VOLLEY_FRAMES;
    bird.heisenUltimateVolleyHit = false;
    OpiumSpecials.resetHeisenUltimateShardState(bird, false);
    OpiumSpecials.emitBurst(bird, bird.heisenUltimateVolleyOriginX, bird.heisenUltimateVolleyOriginY, 72, Color.web("#B3E5FC"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 10);
  }
  static applyHeisenUltimateOrbitShardHits(bird, clock, volleyElapsed) {
    let anchorX = bird.bodyCenterX();
    let anchorY = bird.bodyCenterY() - 10.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let targetIndex = other.playerIndex;
      if (targetIndex < 0 || targetIndex >= bird.heisenUltimateOrbitHitCooldown.length) { continue; }
      if (bird.heisenUltimateOrbitHitCooldown[targetIndex] > 0) { continue; }
      for (let i = 0; i < Bird.HEISEN_ULTIMATE_SHARD_COUNT; i++) {
        if (volleyElapsed >= 0 && volleyElapsed - i * Bird.HEISEN_ULTIMATE_SHARD_LAUNCH_SPACING_FRAMES >= 0) {
          continue;
        }
        let shardX = OpiumSpecials.heisenUltimateOrbitX(bird, i, anchorX, clock);
        let shardY = OpiumSpecials.heisenUltimateOrbitY(bird, i, anchorY, clock);
        let radius = (30.0 + (i % 2) * 5.0) * bird.sizeMultiplier;
        let dx = other.bodyCenterX() - shardX;
        let dy = other.bodyCenterY() - shardY;
        if (Math.hypot(dx, dy) > radius + other.combatRadius()) { continue; }
        let dealt = bird.applyTrackedSpecialDamage(other, 1);
        if (dealt <= 0) { continue; }
        other.applyHeisenBrittle(bird, true);
        let safe = Math.max(1.0, Math.hypot(dx, dy));
        other.vx += dx / safe * 2.8;
        other.vy += dy / safe * 1.6 - 0.8;
        bird.heisenUltimateOrbitHitCooldown[targetIndex] = Bird.HEISEN_ULTIMATE_ORBIT_HIT_COOLDOWN_FRAMES;
        if ((bird.heisenUltimateTimer & 1) === 0) {
          bird.game.particles.push(new Particle(shardX, shardY, (bird.game.nextParticleRandom() - 0.5) * 2.2, -0.6 - bird.game.nextParticleRandom() * 1.2, Color.web("#B3E5FC", 0.76)));
        }
        break;
      }
    }
  }
  static nearestOpiumDamageTarget(bird, maxDistance) {
    return OpiumSpecials.nearestOpiumDamageTargetFrom(bird, bird.bodyCenterX(), bird.bodyCenterY(), maxDistance);
  }
  static nearestOpiumDamageTargetFrom(bird, sourceX, sourceY, maxDistance) {
    let best = null;
    let bestDist = maxDistance;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dist = Math.hypot(other.bodyCenterX() - sourceX, other.bodyCenterY() - sourceY);
      if (dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
    return best;
  }
  static heisenUltimateOrbitAngle(shardIndex, clock) {
    return shardIndex / Bird.HEISEN_ULTIMATE_SHARD_COUNT * Math.PI * 2.0 + clock * 0.04;
  }
  static heisenUltimateOrbitX(bird, shardIndex, anchorX, clock) {
    let pulse = 0.5 + 0.5 * Math.sin(clock * 0.22);
    let angle = OpiumSpecials.heisenUltimateOrbitAngle(shardIndex, clock);
    let radius = (104.0 + (shardIndex % 2) * 20.0 + pulse * 12.0) * bird.sizeMultiplier;
    return anchorX + Math.cos(angle) * radius;
  }
  static heisenUltimateOrbitY(bird, shardIndex, anchorY, clock) {
    let pulse = 0.5 + 0.5 * Math.sin(clock * 0.22);
    let angle = OpiumSpecials.heisenUltimateOrbitAngle(shardIndex, clock);
    let radius = (104.0 + (shardIndex % 2) * 20.0 + pulse * 12.0) * bird.sizeMultiplier;
    return anchorY + Math.sin(angle) * radius * 0.72;
  }
  static handleHeisenUltimateCrystalVolley(bird, gameSpeed) {
    let elapsed = Bird.HEISEN_ULTIMATE_VOLLEY_FRAMES - bird.heisenUltimateVolleyTimer;
    OpiumSpecials.applyHeisenUltimateOrbitShardHits(bird, -elapsed, elapsed);
    for (let i = 0; i < Bird.HEISEN_ULTIMATE_SHARD_COUNT; i++) {
      let shardElapsed = elapsed - i * Bird.HEISEN_ULTIMATE_SHARD_LAUNCH_SPACING_FRAMES;
      if (shardElapsed < 0 || bird.heisenUltimateShardSpent[i]) { continue; }
      if (shardElapsed >= Bird.HEISEN_ULTIMATE_SHARD_FLIGHT_FRAMES) {
        bird.heisenUltimateShardSpent[i] = true;
        continue;
      }
      if (!bird.heisenUltimateShardLaunched[i]) {
        OpiumSpecials.launchHeisenUltimateShard(bird, i, elapsed);
      }
      OpiumSpecials.updateHeisenUltimateFlyingShard(bird, i, shardElapsed, gameSpeed);
    }
  }
  static launchHeisenUltimateShard(bird, shardIndex, volleyElapsed) {
    let anchorX = bird.bodyCenterX();
    let anchorY = bird.bodyCenterY() - 10.0 * bird.sizeMultiplier;
    let clock = -volleyElapsed;
    let angle = OpiumSpecials.heisenUltimateOrbitAngle(shardIndex, clock);
    bird.heisenUltimateShardX[shardIndex] = OpiumSpecials.heisenUltimateOrbitX(bird, shardIndex, anchorX, clock);
    bird.heisenUltimateShardY[shardIndex] = OpiumSpecials.heisenUltimateOrbitY(bird, shardIndex, anchorY, clock);
    let target = OpiumSpecials.nearestOpiumDamageTargetFrom(bird, bird.heisenUltimateShardX[shardIndex], bird.heisenUltimateShardY[shardIndex], 940.0);
    let nx = Math.cos(angle);
    let ny = Math.sin(angle) * 0.72;
    if (target !== null) {
      let dx = target.bodyCenterX() - bird.heisenUltimateShardX[shardIndex];
      let dy = target.bodyCenterY() - bird.heisenUltimateShardY[shardIndex];
      let safe = Math.max(1.0, Math.hypot(dx, dy));
      nx = dx / safe;
      ny = dy / safe;
      bird.heisenUltimateVolleyTargetX = target.bodyCenterX();
      bird.heisenUltimateVolleyTargetY = target.bodyCenterY();
    }
    bird.heisenUltimateShardVX[shardIndex] = nx * 10.8 + Math.cos(angle) * 2.0;
    bird.heisenUltimateShardVY[shardIndex] = ny * 10.8 + Math.sin(angle) * 1.2 - 0.6;
    bird.heisenUltimateShardLaunched[shardIndex] = true;
  }
  static updateHeisenUltimateFlyingShard(bird, shardIndex, shardElapsed, gameSpeed) {
    let scale = OpiumSpecials.heisenUltimateShardScale(shardElapsed);
    let target = OpiumSpecials.nearestOpiumDamageTargetFrom(bird, bird.heisenUltimateShardX[shardIndex], bird.heisenUltimateShardY[shardIndex], 980.0);
    if (target !== null) {
      let dx = target.bodyCenterX() - bird.heisenUltimateShardX[shardIndex];
      let dy = target.bodyCenterY() - bird.heisenUltimateShardY[shardIndex];
      let safe = Math.max(1.0, Math.hypot(dx, dy));
      let desiredSpeed = 12.8 + (1.0 - scale) * 4.8;
      let turn = 0.18 + (1.0 - scale) * 0.05;
      bird.heisenUltimateShardVX[shardIndex] = bird.heisenUltimateShardVX[shardIndex] * (1.0 - turn) + dx / safe * desiredSpeed * turn;
      bird.heisenUltimateShardVY[shardIndex] = bird.heisenUltimateShardVY[shardIndex] * (1.0 - turn) + dy / safe * desiredSpeed * turn;
      bird.heisenUltimateVolleyTargetX = target.bodyCenterX();
      bird.heisenUltimateVolleyTargetY = target.bodyCenterY();
    }
    let speed = Math.hypot(bird.heisenUltimateShardVX[shardIndex], bird.heisenUltimateShardVY[shardIndex]);
    let maxSpeed = 18.8;
    if (speed > maxSpeed) {
      bird.heisenUltimateShardVX[shardIndex] = bird.heisenUltimateShardVX[shardIndex] / speed * maxSpeed;
      bird.heisenUltimateShardVY[shardIndex] = bird.heisenUltimateShardVY[shardIndex] / speed * maxSpeed;
    }
    bird.heisenUltimateShardX[shardIndex] += bird.heisenUltimateShardVX[shardIndex] * gameSpeed;
    bird.heisenUltimateShardY[shardIndex] += bird.heisenUltimateShardVY[shardIndex] * gameSpeed;
    let hitRadius = Math.max(4.0, 38.0 * scale) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - bird.heisenUltimateShardX[shardIndex];
      let dy = other.bodyCenterY() - bird.heisenUltimateShardY[shardIndex];
      if (Math.hypot(dx, dy) > hitRadius + other.combatRadius()) { continue; }
      let marked = other.hasHeisenBrittleFrom(bird);
      let dealt = bird.applyTrackedSpecialDamage(other, marked ? 7 : 5);
      if (dealt <= 0) { continue; }
      bird.heisenUltimateShardSpent[shardIndex] = true;
      bird.heisenUltimateVolleyHit = true;
      let safe = Math.max(1.0, Math.hypot(bird.heisenUltimateShardVX[shardIndex], bird.heisenUltimateShardVY[shardIndex]));
      other.vx += bird.heisenUltimateShardVX[shardIndex] / safe * (marked ? 12.6 : 9.2);
      other.vy += bird.heisenUltimateShardVY[shardIndex] / safe * (marked ? 7.0 : 5.0) - (marked ? 6.0 : 4.2);
      other.applyStun(marked ? 18 : 12);
      if (marked) {
        other.clearHeisenBrittle();
      }
      OpiumSpecials.emitBurst(bird, bird.heisenUltimateShardX[shardIndex], bird.heisenUltimateShardY[shardIndex], marked ? 42 : 30, Color.web("#B3E5FC"));
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, marked ? 9 : 6);
      break;
    }
  }
  static heisenUltimateShardScale(shardElapsed) {
    let progress = clamp(shardElapsed / Bird.HEISEN_ULTIMATE_SHARD_FLIGHT_FRAMES, 0.0, 1.0);
    return Math.max(0.0, 1.0 - Math.pow(progress, 1.18));
  }
  static handleState(bird) {
    if (!bird.isOpiumEchoPair()) {
      return;
    }
    let heisen = bird.type === 'HEISENBIRD';
    if (bird.opiumSideTimer > 0) {
      OpiumSpecials.applySideHits(bird, heisen);
      if (bird.opiumSideFueled && (bird.opiumSideTimer & 1) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() - bird.opiumSideDirection * 34.0 * bird.sizeMultiplier, bird.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * 34.0 * bird.sizeMultiplier, -bird.opiumSideDirection * (1.0 + bird.game.nextParticleRandom() * 2.4), (bird.game.nextParticleRandom() - 0.5) * 1.8, (heisen ? Color.web("#81D4FA") : Color.web("#CE93D8")).deriveColor(0, 1, 1, 0.62)));
      }
    }
    if (bird.opiumUpTimer > 0) {
      OpiumSpecials.applyUpHits(bird, heisen);
      if (bird.opiumUpFueled && (bird.opiumUpTimer & 1) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 32.0 * bird.sizeMultiplier, bird.bodyBottomY() - 4.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 1.8, 2.0 + bird.game.nextParticleRandom() * 3.0, (heisen ? Color.web("#81D4FA") : Color.web("#CE93D8")).deriveColor(0, 1, 1, 0.64)));
      }
    }
  }
  static applySideHits(bird, heisen) {
    let fueled = bird.opiumSideFueled;
    let centerX = bird.bodyCenterX() + bird.opiumSideDirection * (heisen ? 74.0 : 70.0) * bird.sizeMultiplier;
    let centerY = bird.bodyCenterY() - 4.0 * bird.sizeMultiplier;
    let reach = (heisen ? (fueled ? 118.0 : 94.0) : (fueled ? 132.0 : 100.0)) * bird.sizeMultiplier;
    let verticalReach = (heisen ? (fueled ? 58.0 : 48.0) : (fueled ? 68.0 : 52.0)) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.opiumSideHit.length) { continue; }
      if (bird.opiumSideHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let forward = dx * bird.opiumSideDirection;
      if (forward < -other.combatHalfWidth() * 0.45 || forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > verticalReach + other.combatHalfHeight()) { continue; }
      let brittle = heisen && other.hasHeisenBrittleFrom(bird);
      let dealt = bird.applyTrackedSpecialDamage(other, heisen ? (fueled ? 8 : 5) : (fueled ? 11 : 5));
      if (dealt <= 0) { continue; }
      let firstConfirmedHit = !OpiumSpecials.hasRegisteredHit(bird.opiumSideHit);
      bird.opiumSideHit[other.playerIndex] = true;
      other.vx += bird.opiumSideDirection * (heisen ? (fueled ? (brittle ? 13.8 : 10.8) : 7.2) : (fueled ? 11.0 : 6.8));
      other.vy -= heisen ? (fueled ? (brittle ? 6.3 : 4.8) : 3.4) : (fueled ? 5.2 : 3.2);
      other.applyStun(heisen ? (fueled ? 16 : 10) : (fueled ? 15 : 9));
      if (!heisen) {
        other.vx *= 0.9;
        if (firstConfirmedHit) {
          bird.opiumSideTimer = Math.min(bird.opiumSideTimer, Bird.OPIUM_SIDE_HIT_RECOVERY_FRAMES);
          bird.vx *= fueled ? 0.6 : 0.68;
          if (fueled) {
            OpiumSpecials.rewardOpiumFueledHit(bird, other, Bird.OPIUM_SIDE_HIT_REFUND);
          }
        }
      }
    }
  }
  static applyUpHits(bird, heisen) {
    let fueled = bird.opiumUpFueled;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyBottomY() + (heisen ? 28.0 : 34.0) * bird.sizeMultiplier;
    let radius = (heisen ? (fueled ? 96.0 : 74.0) : (fueled ? 114.0 : 84.0)) * bird.sizeMultiplier;
    let verticalRadius = (heisen ? (fueled ? 128.0 : 102.0) : (fueled ? 146.0 : 112.0)) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.opiumUpHit.length) { continue; }
      if (bird.opiumUpHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (dy < -26.0 * bird.sizeMultiplier || dy > verticalRadius + other.combatHalfHeight()) { continue; }
      let dealt = bird.applyTrackedSpecialDamage(other, heisen ? (fueled ? 7 : 4) : (fueled ? 9 : 4));
      if (dealt <= 0) { continue; }
      let firstConfirmedHit = !OpiumSpecials.hasRegisteredHit(bird.opiumUpHit);
      bird.opiumUpHit[other.playerIndex] = true;
      other.vx += Math.sign(dx === 0.0 ? bird.facingDirection() : dx) * (heisen ? (fueled ? 6.0 : 3.8) : (fueled ? 5.2 : 3.4));
      other.vy += heisen ? (fueled ? 9.8 : 6.8) : (fueled ? 8.8 : 6.2);
      other.applyStun(heisen ? (fueled ? 12 : 8) : (fueled ? 11 : 7));
      if (heisen && fueled) {
        other.applyHeisenBrittle(bird, false);
      } else { if (!heisen && fueled && firstConfirmedHit) {
        OpiumSpecials.rewardOpiumFueledHit(bird, other, Bird.OPIUM_UP_HIT_REFUND);
      } }
    }
  }
  static hasRegisteredHit(hitFlags) {
    for (let hit of hitFlags) {
      if (hit) {
        return true;
      }
    }
    return false;
  }
  static rewardOpiumFueledHit(bird, target, refund) {
    if (bird === null || target === null || bird.type !== 'OPIUMBIRD' || refund <= 0.0) {
      return;
    }
    bird.refillOpiumResource(refund);
    OpiumSpecials.emitBurst(bird, target.bodyCenterX(), target.bodyCenterY(), 14, Color.web("#E1BEE7"));
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 4);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 6);
  }
  static handleTraps(bird) {
    if ((bird.opiumTraps.length === 0)) {
      return;
    }
    let trapsAtTickStart = List.copyOf(bird.opiumTraps);
    for (let trap of trapsAtTickStart) {
      if (!bird.opiumTraps.includes(trap)) {
        continue;
      }
      trap.ageFrames++;
      trap.lifeFrames--;
      for (let i = 0; i < trap.hitCooldown.length; i++) {
        if (trap.hitCooldown[i] > 0) {
          trap.hitCooldown[i]--;
        }
      }
      if (bird.health <= 0) {
        remove(bird.opiumTraps, trap);
        continue;
      }
      if (trap.heisen) {
        OpiumSpecials.handleHeisenTrap(bird, trap);
        continue;
      }
      OpiumSpecials.handleOpiumTrap(bird, trap);
    }
  }
  static handleHeisenTrap(bird, trap) {
    if (OpiumSpecials.birdStandingInTrap(bird, bird, trap, 74.0, 42.0)) {
      bird.refillOpiumResource(Bird.HEISEN_NODE_REFILL_PER_FRAME);
      if ((trap.ageFrames & 5) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 28.0 * bird.sizeMultiplier, bird.bodyBottomY() - 20.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 0.8, -0.7 - bird.game.nextParticleRandom() * 1.2, Color.web("#B3E5FC").deriveColor(0, 1, 1, 0.72)));
      }
    }
    if ((trap.ageFrames & 3) === 0) {
      bird.game.particles.push(new Particle(trap.x + (bird.game.nextParticleRandom() - 0.5) * 42.0, trap.y - 20.0 - bird.game.nextParticleRandom() * 34.0, (bird.game.nextParticleRandom() - 0.5) * 0.8, -0.8 - bird.game.nextParticleRandom() * 1.6, Color.web("#81D4FA").deriveColor(0, 1, 1, 0.66)));
    }
    let radius = 92.0;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= trap.hitCooldown.length) { continue; }
      if (!OpiumSpecials.birdStandingInTrap(bird, other, trap, radius, 54.0)) { continue; }
      other.vx *= 0.93;
      if ((trap.ageFrames % 28) === 0) {
        other.applyHeisenBrittle(bird, false);
      }
      if (trap.hitCooldown[other.playerIndex] <= 0) {
        trap.hitCooldown[other.playerIndex] = 34;
        bird.applyTrackedSpecialDamage(other, 1);
      }
    }
    if (trap.lifeFrames <= 0) {
      OpiumSpecials.explodeHeisenTrap(bird, trap);
      remove(bird.opiumTraps, trap);
    }
  }
  static handleOpiumTrap(bird, trap) {
    if (trap.lifeFrames <= 0) {
      remove(bird.opiumTraps, trap);
      return;
    }
    if (OpiumSpecials.birdStandingInTrap(bird, bird, trap, 108.0, 42.0)) {
      bird.refillOpiumResource(Bird.OPIUM_PATCH_REFILL_PER_FRAME);
      if ((trap.ageFrames & 7) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 36.0 * bird.sizeMultiplier, bird.bodyBottomY() - 12.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 0.7, -0.5 - bird.game.nextParticleRandom(), Color.web("#E1BEE7").deriveColor(0, 1, 1, 0.62)));
      }
    }
    if ((trap.ageFrames & 7) === 0) {
      bird.game.particles.push(new Particle(trap.x + (bird.game.nextParticleRandom() - 0.5) * 88.0, trap.y - 8.0 - bird.game.nextParticleRandom() * 18.0, (bird.game.nextParticleRandom() - 0.5) * 0.9, -0.5 - bird.game.nextParticleRandom() * 1.2, Color.web("#CE93D8").deriveColor(0, 1, 1, 0.48)));
    }
    let radius = 94.0;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= trap.hitCooldown.length) { continue; }
      if (!OpiumSpecials.birdStandingInTrap(bird, other, trap, radius, 58.0)) { continue; }
      other.vx *= 0.86;
      other.vy *= 0.94;
      if (bird.leanTimer > 0) {
        bird.leanTimer = Math.max(bird.leanTimer, 72);
      }
      if (trap.hitCooldown[other.playerIndex] <= 0) {
        trap.hitCooldown[other.playerIndex] = 20;
        bird.applyTrackedSpecialDamage(other, 2);
      }
    }
  }
  static birdStandingInTrap(owner, bird, trap, radius, verticalWindow) {
    if (bird === null) {
      return false;
    }
    let dx = bird.bodyCenterX() - trap.x;
    if (Math.abs(dx) > radius + bird.combatHalfWidth()) {
      return false;
    }
    let feetDistance = Math.abs(bird.bodyBottomY() - trap.y);
    return feetDistance <= verticalWindow + bird.combatHalfHeight() * 0.22 || (bird.bodyCenterY() > trap.y - verticalWindow - 16.0 && bird.bodyCenterY() < trap.y + 24.0);
  }
  static explodeHeisenTrap(bird, trap) {
    let radius = 132.0;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - trap.x;
      let dy = other.bodyCenterY() - (trap.y - 18.0);
      if (Math.hypot(dx, dy) > radius + other.combatRadius()) { continue; }
      let brittle = other.hasHeisenBrittleFrom(bird);
      let dealt = bird.applyTrackedSpecialDamage(other, brittle ? 12 : 7);
      if (dealt <= 0) { continue; }
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (brittle ? 15.0 : 10.4);
      other.vy -= brittle ? 10.2 : 6.4;
      other.applyStun(brittle ? 24 : 14);
      if (brittle) {
        other.clearHeisenBrittle();
      }
    }
    OpiumSpecials.emitBurst(bird, trap.x, trap.y - 18.0, 46, Color.web("#81D4FA"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 8);
  }
  static active(bird) {
    return bird.opiumSideTimer > 0 || bird.opiumUpTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.opiumNeutralReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.opiumSideReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.opiumUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.opiumDownReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectOpiumSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectOpiumSpecialVariant();
    let shieldConversion = OpiumSpecials.canConvertShieldIntoDown(bird);
    return bird.isOpiumEchoPair() && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !OpiumSpecials.active(bird) && OpiumSpecials.ready(bird, variant);
  }
  static reset(bird) {
    bird.opiumSideTimer = 0;
    bird.opiumSideDirection = bird.facingDirection();
    bird.opiumSideFueled = false;
    Arrays.fill(bird.opiumSideHit, false);
    bird.opiumUpTimer = 0;
    bird.opiumUpFueled = false;
    Arrays.fill(bird.opiumUpHit, false);
    bird.heisenUltimateVolleyTimer = 0;
    bird.heisenUltimateVolleyHit = false;
    OpiumSpecials.resetHeisenUltimateShardState(bird, true);
  }
  static interruptOnHit(bird) {
    if (!bird.isOpiumEchoPair()) {
      return;
    }
    if (OpiumSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    OpiumSpecials.reset(bird);
  }
}

export class OpiumTrap {
  x = 0;
  y = 0;
  heisen = false;
  ultimate = false;
  hitCooldown = Array(48).fill(0);
  lifeFrames = 0;
  ageFrames = 0;
  constructor(x, y, heisen, ultimate) {
    this.x = x;
    this.y = y;
    this.heisen = heisen;
    this.ultimate = ultimate;
    this.lifeFrames = heisen ? (ultimate ? Bird.HEISEN_NODE_LIFE_FRAMES + 120 : Bird.HEISEN_NODE_LIFE_FRAMES) : (ultimate ? Bird.OPIUM_PATCH_LIFE_FRAMES + 120 : Bird.OPIUM_PATCH_LIFE_FRAMES);
  }
}

export class PelicanSpecials {
  static MAELSTROM_GULLET_MOVE = "Maelstrom Gullet";
  static use(bird, ultimate) {
    if (ultimate) {
      bird.startPelicanMaelstromGullet();
      return;
    }
    switch (bird.selectPelicanSpecialVariant()) {
      case 'NEUTRAL': {
        bird.specialPelicanPouchSnare(ultimate);
        break;
      }
      case 'SIDE': {
        bird.specialPelicanBreakwaterRun(ultimate);
        break;
      }
      case 'UP': {
        bird.specialPelicanThermalSail(ultimate);
        break;
      }
      case 'DOWN': {
        bird.specialPelicanBilgeCommand(ultimate);
        break;
      }
    }
  }
  static active(bird) {
    return bird.pelicanNeutralTimer > 0 || bird.pelicanSideTimer > 0 || bird.pelicanUpTimer > 0 || bird.pelicanKeelDiveActive || bird.pelicanDownCharging || bird.pelicanBilgeFxTimer > 0 || bird.pelicanMaelstromTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.pelicanNeutralReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.pelicanSideReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.pelicanUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.pelicanDownReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectPelicanSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectPelicanSpecialVariant();
    let shieldConversion = PelicanSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'PELICAN' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !PelicanSpecials.active(bird) && PelicanSpecials.ready(bird, variant);
  }
  static reset(bird, clearCargo) {
    bird.plungeTimer = 0;
    bird.pelicanNeutralTimer = 0;
    bird.pelicanNeutralUltimate = false;
    Arrays.fill(bird.pelicanNeutralHit, false);
    bird.pelicanSideTimer = 0;
    bird.pelicanSideCargoSpent = 0;
    bird.pelicanSideUltimate = false;
    Arrays.fill(bird.pelicanSideHit, false);
    bird.pelicanUpTimer = 0;
    bird.pelicanUpUltimate = false;
    bird.pelicanKeelDiveActive = false;
    Arrays.fill(bird.pelicanUpHit, false);
    bird.pelicanDownCharging = false;
    bird.pelicanDownHoldFrames = 0;
    bird.pelicanDownUltimate = false;
    bird.pelicanBilgeFxTimer = 0;
    bird.pelicanBilgeCargoSpent = 0;
    bird.pelicanBilgeUltimate = false;
    bird.pelicanMaelstromTimer = 0;
    bird.pelicanMaelstromPulseCooldown = 0;
    bird.pelicanMaelstromFinalResolved = false;
    bird.pelicanMaelstromCargoSpent = 0;
    bird.pelicanMaelstromX = 0.0;
    bird.pelicanMaelstromY = 0.0;
    bird.pelicanMaelstromGeyserFxTimer = 0;
    Arrays.fill(bird.pelicanMaelstromFinalHit, false);
    if (clearCargo) {
      bird.pelicanCargoCount = 0;
      bird.pelicanFullHoldTimer = 0;
    }
  }
}

export class PenguinIceObject {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  direction = 0;
  ultimate = false;
  snowball = false;
  hitCooldown = Array(48).fill(0);
  lifeFrames = 0;
  ageFrames = 0;
  shattered = false;
  verticalDrop = false;
  constructor(...args) {
    if(args.length===7) return this.constructor7(...args);
    if(args.length===8) return this.constructor8(...args);
  }
  constructor7(x, y, vx, vy, direction, ultimate, snowball) {
    this.constructor8(x, y, vx, vy, direction, ultimate, snowball, false);
  }
  constructor8(x, y, vx, vy, direction, ultimate, snowball, verticalDrop) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.direction = direction === 0 ? 1 : direction;
    this.ultimate = ultimate;
    this.snowball = snowball;
    this.verticalDrop = verticalDrop;
    this.lifeFrames = (ultimate ? Bird.PENGUIN_ICE_OBJECT_LIFE_FRAMES + 72 : Bird.PENGUIN_ICE_OBJECT_LIFE_FRAMES) + (snowball ? 170 : 0) + (verticalDrop ? 42 : 0);
  }
}

export class PenguinSnowFort {
  x = 0;
  y = 0;
  direction = 0;
  ultimate = false;
  hitCooldown = Array(48).fill(0);
  health = 0;
  lifeFrames = 0;
  ageFrames = 0;
  damageFlash = 0;
  constructor(x, y, direction, ultimate) {
    this.x = x;
    this.y = y;
    this.direction = direction === 0 ? 1 : direction;
    this.ultimate = ultimate;
    this.health = ultimate ? Bird.PENGUIN_SNOW_FORT_HEALTH + 34 : Bird.PENGUIN_SNOW_FORT_HEALTH;
    this.lifeFrames = 2147483647;
  }
}

export class PenguinSpecials {
  static ABSOLUTE_ZERO_FORTRESS_MOVE = "Penguin Absolute Zero Fortress";
  static ABSOLUTE_ZERO_FIRST_LAUNCH_FRAME = 8;
  static use(bird, ultimate) {
    if (ultimate) {
      PenguinSpecials.startAbsoluteZeroFortress(bird);
      return;
    }
    switch (bird.selectPenguinSpecialVariant()) {
      case 'NEUTRAL': {
        PenguinSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        PenguinSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        PenguinSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        PenguinSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.penguinBellyDirection = dir;
    bird.penguinBellyCharging = true;
    bird.penguinBellyChargeFrames = 1;
    bird.penguinBellySlideTimer = 0;
    bird.penguinBellyReuseTimer = ultimate ? 8 : Bird.PENGUIN_BELLY_REUSE_FRAMES;
    bird.penguinBellyUltimate = ultimate;
    Arrays.fill(bird.penguinBellyHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 10));
    bird.vx *= bird.isOnGround() ? 0.48 : 0.7;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " ULT BELLY SLIDE CHARGE!");
    }
    PenguinSpecials.emitIceBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, dir, ultimate ? 26 : 16, ultimate ? Color.GOLD : Color.web("#B3E5FC"));
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    let snowball = false;
    let airborne = !bird.isOnGround();
    let spawnX = bird.bodyCenterX() + dir * 74.0 * bird.sizeMultiplier;
    let spawnY = airborne ? bird.bodyCenterY() + 2.0 * bird.sizeMultiplier : PenguinSpecials.objectSurfaceY(bird, spawnX) - 42.0 * bird.sizeMultiplier;
    if (!airborne && bird.penguinSnowFort !== null && bird.penguinSnowFort.health > 0) {
      let fortForward = (bird.penguinSnowFort.x - bird.bodyCenterX()) * dir;
      if (fortForward > 16.0 * bird.sizeMultiplier && fortForward < 190.0 * bird.sizeMultiplier && Math.abs(bird.penguinSnowFort.y - PenguinSpecials.objectSurfaceY(bird, bird.penguinSnowFort.x)) < 26.0 * bird.sizeMultiplier) {
        snowball = true;
        spawnX = bird.penguinSnowFort.x + dir * 24.0 * bird.sizeMultiplier;
        spawnY = bird.penguinSnowFort.y - 54.0 * bird.sizeMultiplier;
        bird.penguinSnowFort.health = 0;
        bird.penguinSnowFort.damageFlash = 8;
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 11 : 7);
      }
    }
    let speed = snowball ? (ultimate ? 11.4 : 9.4) : (ultimate ? 7.1 : 5.8);
    let object = new PenguinIceObject(spawnX, spawnY, dir * speed, snowball ? -2.1 : -0.6, dir, ultimate, snowball);
    bird.penguinIceObjects.push(object);
    while (bird.penguinIceObjects.length > (ultimate ? 4 : 3)) {
      bird.penguinIceObjects.shift();
    }
    bird.penguinIcebergReuseTimer = ultimate ? 18 : Bird.PENGUIN_ICEBERG_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    bird.vx -= dir * (snowball ? 3.4 : 1.8);
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + (snowball ? " ULT FORT SNOWBALL!" : " ULT ICEBERG SHOVE!"));
    }
    PenguinSpecials.emitIceBurst(bird, spawnX, spawnY, dir, snowball ? 54 : 32, ultimate ? Color.GOLD : Color.web("#90CAF9"));
  }
  static up(bird, ultimate) {
    if (bird.penguinUpSpecialUsed && !ultimate) {
      return;
    }
    bird.penguinUpSpecialUsed = true;
    bird.penguinFlopTimer = 0;
    bird.penguinRocketUltimate = ultimate;
    bird.penguinRocketTimer = PenguinSpecials.rocketTotalFrames(bird);
    Arrays.fill(bird.penguinRocketHit, false);
    Arrays.fill(bird.penguinFlopHit, false);
    bird.canDoubleJump = true;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.penguinRocketTimer));
    let launchDir = bird.horizontalInputDirection();
    if (launchDir !== 0) {
      bird.facingRight = launchDir > 0;
    }
    bird.vx = bird.vx * 0.46 + launchDir * (ultimate ? 4.9 : 3.9);
    bird.vy = Math.min(bird.vy, ultimate ? -19.2 : -16.5);
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " ULT ROCKET FLOP!");
    }
    PenguinSpecials.emitIceBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 4.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 54 : 36, ultimate ? Color.GOLD : Color.web("#E1F5FE"));
  }
  static down(bird, ultimate) {
    if (!bird.isOnGround()) {
      PenguinSpecials.dropAirIceberg(bird, ultimate);
      return;
    }
    if (!ultimate && PenguinSpecials.hasActiveSnowFort(bird)) {
      return;
    }
    let dir = bird.facingDirection();
    let fortX = bird.bodyCenterX() + dir * 92.0 * bird.sizeMultiplier;
    let fortY = PenguinSpecials.objectSurfaceY(bird, fortX);
    bird.penguinSnowFort = new PenguinSnowFort(fortX, fortY, dir, ultimate);
    bird.penguinSnowFortReuseTimer = ultimate ? 22 : Bird.PENGUIN_SNOW_FORT_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 14));
    bird.vx *= bird.isOnGround() ? 0.54 : 0.78;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " BUILT A ROYAL SNOW FORT!");
    }
    PenguinSpecials.emitIceBurst(bird, fortX, fortY - 20.0 * bird.sizeMultiplier, dir, ultimate ? 44 : 30, ultimate ? Color.GOLD : Color.WHITE);
  }
  static dropAirIceberg(bird, ultimate) {
    let dir = bird.facingDirection();
    let s = bird.sizeMultiplier;
    let spawnX = bird.bodyCenterX();
    let spawnY = bird.bodyBottomY() + 26.0 * s;
    let dropSpeed = Math.max(5.8 * s, Math.max(0.0, bird.vy) + (ultimate ? 4.8 : 3.6));
    let object = new PenguinIceObject(spawnX, spawnY, 0.0, dropSpeed, dir, ultimate, false, true);
    bird.penguinIceObjects.push(object);
    while (bird.penguinIceObjects.length > 4) {
      bird.penguinIceObjects.shift();
    }
    bird.penguinSnowFortReuseTimer = ultimate ? 20 : Bird.PENGUIN_SNOW_FORT_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 14));
    bird.vx *= 0.78;
    bird.vy = Math.min(bird.vy, 1.1);
    PenguinSpecials.emitIceBurst(bird, spawnX, spawnY, dir, ultimate ? 34 : 22, ultimate ? Color.GOLD : Color.web("#E1F5FE"));
  }
  static handleState(bird, specialHeld) {
    if (bird.type !== 'PENGUIN' && !bird.mockingbirdCopiedNeutralFrom('PENGUIN')) {
      return;
    }
    if (bird.stunTime > 0.0) {
      PenguinSpecials.reset(bird, false);
      if (bird.mockingbirdCopiedNeutralFrom('PENGUIN')) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
      return;
    }
    if (bird.type === 'PENGUIN' && bird.penguinAbsoluteZeroTimer > 0) {
      PenguinSpecials.handleAbsoluteZeroFortress(bird);
      return;
    }
    if (bird.penguinBellyCharging) {
      PenguinSpecials.handleBellyCharge(bird, specialHeld);
    }
    if (bird.penguinBellySlideTimer > 0) {
      PenguinSpecials.handleBellySlide(bird);
    }
    if (bird.penguinRocketTimer > 0) {
      PenguinSpecials.handleRocket(bird, specialHeld);
    }
    if (bird.penguinFlopTimer > 0) {
      PenguinSpecials.handleFlop(bird);
    }
  }
  static active(bird) {
    return bird.penguinBellyCharging || bird.penguinBellySlideTimer > 0 || bird.penguinRocketTimer > 0 || bird.penguinFlopTimer > 0 || bird.penguinAbsoluteZeroTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.penguinBellyReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.penguinIcebergReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.penguinUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.penguinSnowFortReuseTimer <= 0 && (!bird.isOnGround() || !PenguinSpecials.hasActiveSnowFort(bird));
      }
    } })();
  }
  static hasActiveSnowFort(bird) {
    return bird.penguinSnowFort !== null && bird.penguinSnowFort.health > 0;
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectPenguinSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'PENGUIN') {
      return;
    }
    if (PenguinSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    PenguinSpecials.reset(bird, false);
  }
  static reset(bird, clearObjects) {
    bird.penguinBellyCharging = false;
    bird.penguinBellyChargeFrames = 0;
    bird.penguinBellySlideTimer = 0;
    bird.penguinBellyUltimate = false;
    Arrays.fill(bird.penguinBellyHit, false);
    bird.penguinRocketTimer = 0;
    bird.penguinFlopTimer = 0;
    bird.penguinRocketUltimate = false;
    Arrays.fill(bird.penguinRocketHit, false);
    Arrays.fill(bird.penguinFlopHit, false);
    bird.penguinIceFxTimer = 0;
    bird.penguinDashDamageTimer = 0;
    bird.penguinAbsoluteZeroTimer = 0;
    bird.penguinAbsoluteZeroWaveIndex = 0;
    bird.penguinAbsoluteZeroThroneX = 0.0;
    bird.penguinAbsoluteZeroThroneY = 0.0;
    Arrays.fill(bird.penguinDashHit, false);
    if (clearObjects) {
      bird.penguinIceObjects.splice(0);
      bird.penguinSnowFort = null;
    }
  }
  static bellyChargeRatio(bird) {
    return clamp(bird.penguinBellyChargeFrames / Bird.PENGUIN_BELLY_CHARGE_MAX_FRAMES, 0.0, 1.0);
  }
  static rocketTotalFrames(bird) {
    return bird.penguinRocketUltimate ? Bird.PENGUIN_ROCKET_FRAMES + 6 : Bird.PENGUIN_ROCKET_FRAMES;
  }
  static flopTotalFrames(bird) {
    return bird.penguinRocketUltimate ? Bird.PENGUIN_FLOP_FRAMES + 16 : Bird.PENGUIN_FLOP_FRAMES;
  }
  static rocketProgress(bird) {
    return PenguinSpecials.specialPhase(bird.penguinRocketTimer, PenguinSpecials.rocketTotalFrames(bird));
  }
  static flopProgress(bird) {
    return PenguinSpecials.specialPhase(bird.penguinFlopTimer, PenguinSpecials.flopTotalFrames(bird));
  }
  static absoluteZeroElapsed(bird) {
    return Math.max(0, Bird.PENGUIN_ABSOLUTE_ZERO_FRAMES - bird.penguinAbsoluteZeroTimer);
  }
  static absoluteZeroLaunchFrame(waveIndex) {
    return PenguinSpecials.ABSOLUTE_ZERO_FIRST_LAUNCH_FRAME + waveIndex * Bird.PENGUIN_ABSOLUTE_ZERO_WAVE_INTERVAL;
  }
  static absoluteZeroImpactFrame(waveIndex) {
    return PenguinSpecials.absoluteZeroLaunchFrame(waveIndex) + Bird.PENGUIN_ABSOLUTE_ZERO_IMPACT_DELAY;
  }
  static absoluteZeroImpactX(bird, waveIndex) {
    let target = PenguinSpecials.absoluteZeroTarget(bird, waveIndex);
    let baseX = target === null ? bird.penguinAbsoluteZeroThroneX : target.bodyCenterX();
    if (baseX === 0.0) {
      baseX = bird.bodyCenterX();
    }
    let pattern = (() => { switch (mod(waveIndex, 6)) {
      case 0: {
        return 0.0;
      }
      case 1: {
        return -92.0;
      }
      case 2: {
        return 92.0;
      }
      case 3: {
        return -42.0;
      }
      case 4: {
        return 42.0;
      }
      default: {
        return 0.0;
      }
    } })();
    let s = bird.sizeMultiplier;
    let left = bird.game.battlefieldLeftBound() + 140.0 * s;
    let right = bird.game.battlefieldRightBound() - 140.0 * s;
    return PenguinSpecials.clampBetween(baseX + pattern * s, left, right);
  }
  static absoluteZeroImpactSurfaceY(bird, impactX) {
    return PenguinSpecials.objectSurfaceY(bird, impactX);
  }
  static fortHalfWidth(bird, fort) {
    return (fort.ultimate ? 72.0 : 58.0) * bird.sizeMultiplier;
  }
  static fortHeight(bird, fort) {
    return (fort.ultimate ? 98.0 : 82.0) * bird.sizeMultiplier;
  }
  static fortMaxHealth(fort) {
    return fort.ultimate ? Bird.PENGUIN_SNOW_FORT_HEALTH + 34 : Bird.PENGUIN_SNOW_FORT_HEALTH;
  }
  static objectSurfaceY(bird, objectX) {
    let surfaceY = PenguinSpecials.objectSurfaceYOrVoid(bird, objectX, bird.bodyBottomY() - 36.0 * bird.sizeMultiplier);
    return Number.isFinite(surfaceY) ? surfaceY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static objectSurfaceYOrVoid(bird, objectX, sourceY) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (objectX < p.x - 24.0 || objectX > p.x + p.w + 24.0) { continue; }
      if (p.y < sourceY - 24.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return bestY;
  }
  static emitIceBurst(bird, originX, originY, dir, count, baseColor) {
    let particleCount = bird.scaledParticleCount(count);
    for (let i = 0; i < particleCount; i++) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * Math.PI * 1.3;
      let speed = 1.4 + bird.game.nextParticleRandom() * 5.4;
      bird.game.particles.push(new Particle(originX + (bird.game.nextParticleRandom() - 0.5) * 18.0 * bird.sizeMultiplier, originY + (bird.game.nextParticleRandom() - 0.5) * 12.0 * bird.sizeMultiplier, Math.cos(angle) * speed + dir * (0.4 + bird.game.nextParticleRandom() * 1.3), Math.sin(angle) * speed - bird.game.nextParticleRandom() * 2.4, baseColor.deriveColor(0, 1, 1, 0.7 + bird.game.nextParticleRandom() * 0.18)));
    }
  }
  static startAbsoluteZeroFortress(bird) {
    PenguinSpecials.reset(bird, false);
    let s = bird.sizeMultiplier;
    let left = bird.game.battlefieldLeftBound() + 210.0 * s;
    let right = bird.game.battlefieldRightBound() - 210.0 * s;
    let throneX = PenguinSpecials.clampBetween(bird.bodyCenterX(), left, right);
    let throneY = PenguinSpecials.objectSurfaceY(bird, throneX);
    bird.penguinAbsoluteZeroTimer = Bird.PENGUIN_ABSOLUTE_ZERO_FRAMES;
    bird.penguinAbsoluteZeroWaveIndex = 0;
    bird.penguinAbsoluteZeroThroneX = throneX;
    bird.penguinAbsoluteZeroThroneY = throneY;
    bird.penguinIceFxTimer = Math.max(bird.penguinIceFxTimer, Bird.PENGUIN_ABSOLUTE_ZERO_FRAMES);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.PENGUIN_ABSOLUTE_ZERO_FRAMES));
    bird.penguinBellyReuseTimer = Math.max(bird.penguinBellyReuseTimer, 18);
    bird.penguinIcebergReuseTimer = Math.max(bird.penguinIcebergReuseTimer, 18);
    bird.penguinSnowFortReuseTimer = Math.max(bird.penguinSnowFortReuseTimer, 18);
    PenguinSpecials.pinToAbsoluteZeroThrone(bird);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 22);
    bird.game.match.addToKillFeed(bird.shortName() + " RAISED THE ABSOLUTE ZERO FORTRESS!");
    PenguinSpecials.emitIceBurst(bird, throneX, throneY - 92.0 * s, bird.facingDirection(), 82, Color.web("#E1F5FE"));
  }
  static handleAbsoluteZeroFortress(bird) {
    if (bird.penguinAbsoluteZeroTimer <= 0) {
      bird.penguinAbsoluteZeroWaveIndex = 0;
      return;
    }
    PenguinSpecials.pinToAbsoluteZeroThrone(bird);
    let elapsed = PenguinSpecials.absoluteZeroElapsed(bird);
    while (bird.penguinAbsoluteZeroWaveIndex < Bird.PENGUIN_ABSOLUTE_ZERO_WAVES && elapsed >= PenguinSpecials.absoluteZeroImpactFrame(bird.penguinAbsoluteZeroWaveIndex)) {
      PenguinSpecials.applyAbsoluteZeroImpact(bird, bird.penguinAbsoluteZeroWaveIndex);
      bird.penguinAbsoluteZeroWaveIndex++;
    }
    if ((bird.penguinAbsoluteZeroTimer & 3) === 0) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * 0.72;
      let radius = (46.0 + bird.game.nextParticleRandom() * 92.0) * bird.sizeMultiplier;
      bird.game.particles.push(new Particle(bird.penguinAbsoluteZeroThroneX + Math.cos(angle) * radius * 0.45, bird.penguinAbsoluteZeroThroneY - 54.0 * bird.sizeMultiplier + Math.sin(angle) * radius * 0.35, Math.cos(angle) * (0.6 + bird.game.nextParticleRandom() * 1.6), Math.sin(angle) * (2.2 + bird.game.nextParticleRandom() * 3.8) - 1.2, Color.web("#B3E5FC").deriveColor(0, 1, 1, 0.66 + bird.game.nextParticleRandom() * 0.18)));
    }
    bird.penguinAbsoluteZeroTimer--;
    if (bird.penguinAbsoluteZeroTimer <= 0) {
      bird.penguinAbsoluteZeroTimer = 0;
      bird.penguinAbsoluteZeroWaveIndex = 0;
      bird.vy = Math.min(bird.vy, -4.2);
      bird.penguinIceFxTimer = Math.max(bird.penguinIceFxTimer, 28);
    }
  }
  static pinToAbsoluteZeroThrone(bird) {
    let s = bird.sizeMultiplier;
    let seatY = bird.penguinAbsoluteZeroThroneY - 132.0 * s;
    let left = bird.game.battlefieldLeftBound() + 18.0 * s;
    let right = bird.game.battlefieldRightBound() - bird.bodyWidth() - 18.0 * s;
    bird.x = PenguinSpecials.clampBetween(bird.penguinAbsoluteZeroThroneX - bird.bodyWidth() * 0.5, left, right);
    bird.y = seatY - bird.bodyHeight();
    bird.vx = 0.0;
    bird.vy = 0.0;
    let target = PenguinSpecials.nearestEnemy(bird, bird.penguinAbsoluteZeroThroneX, bird.penguinAbsoluteZeroThroneY);
    if (target !== null) {
      bird.facingRight = target.bodyCenterX() >= bird.bodyCenterX();
    }
    bird.canDoubleJump = true;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 5));
  }
  static applyAbsoluteZeroImpact(bird, waveIndex) {
    let s = bird.sizeMultiplier;
    let impactX = PenguinSpecials.absoluteZeroImpactX(bird, waveIndex);
    let surfaceY = PenguinSpecials.absoluteZeroImpactSurfaceY(bird, impactX);
    let centerY = surfaceY - 72.0 * s;
    let radius = 154.0 * s;
    let verticalReach = 170.0 * s;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - impactX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > verticalReach + other.combatHalfHeight()) { continue; }
      let edge = 1.0 - clamp(Math.abs(dx) / Math.max(1.0, radius), 0.0, 1.0);
      let damage = Math.trunc(Math.round(12.0 + edge * 5.0));
      let dealt = bird.applyTrackedSpecialDamage(other, damage);
      if (dealt <= 0) { continue; }
      hitAny = true;
      let launchDir = Math.sign(dx === 0.0 ? other.bodyCenterX() - bird.bodyCenterX() : dx);
      if (launchDir === 0.0) {
        launchDir = bird.facingDirection();
      }
      other.vx += launchDir * (9.0 + edge * 5.4);
      other.vy -= 9.8 + edge * 5.2;
      other.stunTime = Math.max(other.stunTime, 8.0 + edge * 7.0);
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 16 : 11);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 4 : 2);
    PenguinSpecials.emitIceBurst(bird, impactX, surfaceY - 48.0 * s, bird.facingDirection(), hitAny ? 54 : 36, hitAny ? Color.web("#E1F5FE") : Color.web("#90CAF9"));
  }
  static absoluteZeroTarget(bird, waveIndex) {
    let best = null;
    let bestScore = Infinity;
    let desiredSlot = mod(bird.playerIndex + waveIndex + 1, Math.max(1, bird.game.players.length));
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - bird.penguinAbsoluteZeroThroneX;
      let dy = other.bodyCenterY() - bird.penguinAbsoluteZeroThroneY;
      let slotBias = Math.abs(other.playerIndex - desiredSlot) * 34.0;
      let score = Math.abs(dx) + Math.abs(dy) * 0.34 + slotBias;
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best;
  }
  static nearestEnemy(bird, x, y) {
    let best = null;
    let bestDist = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - x;
      let dy = other.bodyCenterY() - y;
      let dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
    return best;
  }
  static clampBetween(value, a, b) {
    let min = Math.min(a, b);
    let max = Math.max(a, b);
    return Math.max(min, Math.min(max, value));
  }
  static applyDashDamage(bird) {
    if (bird.type !== 'PENGUIN' || bird.penguinDashDamageTimer <= 0) { return; }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.penguinDashHit.length) { continue; }
      if (bird.penguinDashHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      if (Math.abs(dx) > 90 + other.combatHalfWidth() || Math.abs(dy) > 95 + other.combatHalfHeight()) { continue; }
      let dmg = 10 + bird.random.nextInt(5);
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
      other.vx += (dx >= 0 ? 1 : -1) * 11;
      other.vy -= 9;
      bird.penguinDashHit[other.playerIndex] = true;
      bird.game.match.addToKillFeed(bird.shortName() + " ICE-CHECKED " + other.shortName() + "! -" + dmg + " HP");
      for (let i = 0; i < 14; i++) {
        let ang = bird.game.nextParticleRandom() * Math.PI * 2;
        bird.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(ang) * (4 + bird.game.nextParticleRandom() * 7), Math.sin(ang) * (4 + bird.game.nextParticleRandom() * 7) - 3, Color.web("#B3E5FC")));
      }
    }
  }
  static handleObjects(bird) {
    if (bird.type !== 'PENGUIN') {
      return;
    }
    PenguinSpecials.updateSnowFort(bird);
    PenguinSpecials.updateIceObjects(bird);
  }
  static attackSnowForts(attacker, attackCenterX, attackCenterY, range, verticalRange, dmg) {
    for (let candidate of attacker.game.players) {
      if (candidate === null || candidate === attacker || candidate.type !== 'PENGUIN') { continue; }
      if (!attacker.canDamageTarget(candidate)) { continue; }
      PenguinSpecials.damageSnowFort(candidate, attacker, dmg, attackCenterX, attackCenterY, range, verticalRange);
    }
  }
  static adjustDamageForSnowFort(bird, attacker, scaledDamage) {
    if (bird.type !== 'PENGUIN' || attacker === null || bird.penguinSnowFort === null || bird.penguinSnowFort.health <= 0 || scaledDamage <= 0) {
      return scaledDamage;
    }
    let fort = bird.penguinSnowFort;
    let penguinCenterX = bird.bodyCenterX();
    let attackerCenterX = attacker.bodyCenterX();
    let fortBetween = (penguinCenterX - fort.x) * (attackerCenterX - fort.x) <= 0.0;
    if (!fortBetween) {
      return scaledDamage;
    }
    let verticalWindow = (fort.ultimate ? 122.0 : 102.0) * bird.sizeMultiplier;
    if (Math.abs(attacker.bodyCenterY() - (fort.y - 42.0 * bird.sizeMultiplier)) > verticalWindow) {
      return scaledDamage;
    }
    let guardedDistance = Math.abs(penguinCenterX - fort.x);
    if (guardedDistance > (fort.ultimate ? 150.0 : 128.0) * bird.sizeMultiplier) {
      return scaledDamage;
    }
    let reduction = fort.ultimate ? 0.32 : 0.28;
    let absorbed = scaledDamage * reduction;
    fort.health = Math.max(0, fort.health - Math.max(1, Math.trunc(Math.ceil(absorbed * 1.35))));
    fort.damageFlash = Math.max(fort.damageFlash, 8);
    bird.penguinFortGuardFxTimer = Math.max(bird.penguinFortGuardFxTimer, 12);
    PenguinSpecials.emitIceBurst(bird, fort.x, fort.y - 38.0 * bird.sizeMultiplier, attackerCenterX < fort.x ? -1 : 1, 7, fort.ultimate ? Color.GOLD : Color.web("#E1F5FE"));
    return Math.max(0.0, scaledDamage - absorbed);
  }
  static handleBellyCharge(bird, specialHeld) {
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.penguinBellyDirection = inputDir;
      bird.facingRight = inputDir > 0;
    }
    let directionalVariantRequested = bird.jumpPressed() || bird.blockPressed();
    let keepCharging = specialHeld && !directionalVariantRequested && bird.penguinBellyChargeFrames < Bird.PENGUIN_BELLY_CHARGE_MAX_FRAMES;
    if (!keepCharging) {
      PenguinSpecials.releaseBellySlide(bird);
      return;
    }
    bird.penguinBellyChargeFrames = Math.min(Bird.PENGUIN_BELLY_CHARGE_MAX_FRAMES, bird.penguinBellyChargeFrames + 1);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 5));
    bird.vx *= bird.isOnGround() ? 0.5 : 0.78;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.4);
    }
    let ratio = PenguinSpecials.bellyChargeRatio(bird);
    if ((bird.penguinBellyChargeFrames & 3) === 0) {
      let skidDir = bird.penguinBellyDirection === 0 ? bird.facingDirection() : bird.penguinBellyDirection;
      bird.game.particles.push(new Particle(bird.bodyCenterX() - skidDir * (24.0 + ratio * 26.0) * bird.sizeMultiplier, bird.bodyBottomY() - 5.0 * bird.sizeMultiplier, -skidDir * (1.0 + ratio * 2.3 + bird.game.nextParticleRandom() * 1.4), -0.8 - bird.game.nextParticleRandom() * (1.4 + ratio * 1.8), (bird.penguinBellyUltimate ? Color.GOLD : Color.web("#E1F5FE")).deriveColor(0, 1, 1, 0.66 + ratio * 0.16)));
    }
  }
  static releaseBellySlide(bird) {
    if (!bird.penguinBellyCharging) {
      return;
    }
    bird.penguinBellyCharging = false;
    bird.penguinBellySlideTimer = bird.penguinBellyUltimate ? Bird.PENGUIN_BELLY_SLIDE_FRAMES + 8 : Bird.PENGUIN_BELLY_SLIDE_FRAMES;
    Arrays.fill(bird.penguinBellyHit, false);
    let ratio = PenguinSpecials.bellyChargeRatio(bird);
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.penguinBellyDirection === 0 ? bird.facingDirection() : bird.penguinBellyDirection;
    }
    bird.penguinBellyDirection = dir;
    bird.facingRight = dir > 0;
    let speed = (bird.penguinBellyUltimate ? 7.0 : 5.4) + ratio * (bird.penguinBellyUltimate ? 23.0 : 19.5);
    bird.vx = dir * speed;
    if (bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, -(bird.penguinBellyUltimate ? 9.4 : 7.8) - ratio * (bird.penguinBellyUltimate ? 7.2 : 5.8));
    } else {
      bird.vy = Math.min(bird.vy * 0.35, -(bird.penguinBellyUltimate ? 5.0 : 3.8) - ratio * 3.0);
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.penguinBellySlideTimer));
    bird.penguinIceFxTimer = Math.max(bird.penguinIceFxTimer, bird.penguinBellySlideTimer + 10);
    PenguinSpecials.emitIceBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, dir, 18 + Math.trunc(Math.round(ratio * 30.0)), bird.penguinBellyUltimate ? Color.GOLD : Color.web("#80DEEA"));
  }
  static handleBellySlide(bird) {
    let dir = bird.penguinBellyDirection === 0 ? bird.facingDirection() : bird.penguinBellyDirection;
    bird.facingRight = dir > 0;
    let ratio = PenguinSpecials.bellyChargeRatio(bird);
    let desired = dir * ((bird.penguinBellyUltimate ? 7.2 : 5.6) + ratio * (bird.penguinBellyUltimate ? 23.5 : 20.0));
    bird.vx += (desired - bird.vx) * (bird.isOnGround() ? 0.24 : 0.14);
    if (bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, -0.25);
    }
    if ((bird.penguinBellySlideTimer & 2) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() - dir * 34.0 * bird.sizeMultiplier, bird.bodyBottomY() - 4.0 * bird.sizeMultiplier, -dir * (1.8 + bird.game.nextParticleRandom() * 2.8), -1.0 - bird.game.nextParticleRandom() * 2.4, (bird.penguinBellyUltimate ? Color.GOLD : Color.web("#B3E5FC")).deriveColor(0, 1, 1, 0.7)));
    }
    let centerX = bird.bodyCenterX() + dir * 18.0 * bird.sizeMultiplier;
    let centerY = bird.bodyCenterY() + 12.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.penguinBellyHit.length) { continue; }
      if (bird.penguinBellyHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - centerX) * dir;
      if (forward < -other.combatHalfWidth() * 0.55) { continue; }
      if (forward > (bird.penguinBellyUltimate ? 112.0 : 94.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > (bird.penguinBellyUltimate ? 70.0 : 58.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.penguinBellyHit[other.playerIndex] = true;
      let dmg = (bird.penguinBellyUltimate ? 9 : 6) + Math.trunc(Math.round(ratio * (bird.penguinBellyUltimate ? 6.0 : 4.5)));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      other.vx += dir * ((bird.penguinBellyUltimate ? 12.8 : 10.0) + ratio * 7.0);
      other.vy -= (bird.penguinBellyUltimate ? 7.0 : 5.3) + ratio * 3.8;
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.penguinBellyUltimate ? 4 : 2);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.penguinBellyUltimate ? 8 : 5);
      PenguinSpecials.emitIceBurst(bird, other.bodyCenterX(), other.bodyCenterY(), dir, bird.penguinBellyUltimate ? 22 : 14, bird.penguinBellyUltimate ? Color.GOLD : Color.web("#90CAF9"));
    }
  }
  static startFlopFromRocket(bird) {
    bird.penguinRocketTimer = 0;
    bird.penguinFlopTimer = PenguinSpecials.flopTotalFrames(bird);
    let entryFallSpeed = bird.penguinRocketUltimate ? 1.35 : 1.05;
    bird.vy = Math.max(bird.vy * 0.28 + entryFallSpeed, entryFallSpeed);
    bird.vx *= 0.96;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.penguinFlopTimer));
  }
  static handleRocket(bird, specialHeld) {
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.facingRight = inputDir > 0;
    }
    let progress = PenguinSpecials.rocketProgress(bird);
    let eased = PenguinSpecials.ease01(progress);
    let thrustLeft = 1.0 - eased;
    let targetVy = (bird.penguinRocketUltimate ? -19.4 : -16.8) + eased * (bird.penguinRocketUltimate ? 8.9 : 7.5);
    let liftBlend = 0.17 + thrustLeft * 0.16;
    bird.vy += (targetVy - bird.vy) * liftBlend;
    if (bird.vy > targetVy) {
      bird.vy -= (bird.penguinRocketUltimate ? 0.5 : 0.4) * (0.7 + thrustLeft * 0.8);
    }
    bird.vy = Math.max(bird.vy, bird.penguinRocketUltimate ? -20.8 : -17.8);
    let steerSpeed = (bird.penguinRocketUltimate ? 8.4 : 6.9) * (0.55 + eased * 0.45);
    if (inputDir !== 0) {
      bird.vx += (inputDir * steerSpeed - bird.vx) * (0.16 + eased * 0.09);
    } else {
      bird.vx *= 0.965;
    }
    if (!bird.isOnGround() && specialHeld && progress >= 0.82) {
      PenguinSpecials.startFlopFromRocket(bird);
      return;
    }
    if ((bird.penguinRocketTimer & 1) === 0) {
      let exhaust = bird.penguinRocketUltimate ? Color.GOLD : Color.web("#E1F5FE");
      let drift = clamp(bird.vx / 10.0, -1.0, 1.0);
      for (let side = -1; side <= 1; side += 2) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + side * 20.0 * bird.sizeMultiplier - drift * 14.0 * bird.sizeMultiplier, bird.bodyBottomY() - 5.0 * bird.sizeMultiplier, side * (0.6 + bird.game.nextParticleRandom() * 1.2) - drift * (1.7 + bird.game.nextParticleRandom() * 1.1), 4.5 + bird.game.nextParticleRandom() * 4.8, exhaust.deriveColor(0, 1, 1, 0.6 + thrustLeft * 0.14)));
      }
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 28.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.penguinRocketHit.length) { continue; }
      if (bird.penguinRocketHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > (bird.penguinRocketUltimate ? 78.0 : 62.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy < -other.combatHalfHeight() || dy > (bird.penguinRocketUltimate ? 112.0 : 92.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.penguinRocketHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, bird.penguinRocketUltimate ? 8 : 5));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchDir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += launchDir * (bird.penguinRocketUltimate ? 6.5 : 4.2);
      other.vy -= bird.penguinRocketUltimate ? 11.0 : 8.5;
      PenguinSpecials.emitIceBurst(bird, other.bodyCenterX(), other.bodyCenterY(), Math.trunc(launchDir), bird.penguinRocketUltimate ? 18 : 12, bird.penguinRocketUltimate ? Color.GOLD : Color.web("#B3E5FC"));
    }
  }
  static handleFlop(bird) {
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.facingRight = inputDir > 0;
    }
    let progress = PenguinSpecials.flopProgress(bird);
    let eased = PenguinSpecials.ease01(progress);
    let steerSpeed = (bird.penguinRocketUltimate ? 6.2 : 5.0) * (1.0 - eased * 0.22);
    if (inputDir !== 0) {
      bird.vx += (inputDir * steerSpeed - bird.vx) * (0.1 + eased * 0.08);
    } else {
      bird.vx *= 0.935;
    }
    if (bird.isOnGround()) {
      PenguinSpecials.triggerIcyGroundBlast(bird);
      return;
    }
    let fallCap = bird.penguinRocketUltimate ? 9.8 : 7.8;
    let fallAccel = (bird.penguinRocketUltimate ? 0.24 : 0.19) + eased * (bird.penguinRocketUltimate ? 0.34 : 0.28);
    let fallFloor = (bird.penguinRocketUltimate ? 1.25 : 0.95) + eased * (bird.penguinRocketUltimate ? 2.3 : 1.75);
    bird.vy = clamp(bird.vy + fallAccel, fallFloor, fallCap);
    if ((bird.penguinFlopTimer & 2) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 36.0 * bird.sizeMultiplier, bird.bodyCenterY() - 12.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 1.7 - Math.sign(bird.vx) * 0.35, -2.4 - bird.game.nextParticleRandom() * 2.8, (bird.penguinRocketUltimate ? Color.GOLD : Color.web("#B3E5FC")).deriveColor(0, 1, 1, 0.58)));
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyBottomY() + 14.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.penguinFlopHit.length) { continue; }
      if (bird.penguinFlopHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > (bird.penguinRocketUltimate ? 86.0 : 70.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy < -30.0 * bird.sizeMultiplier - other.combatHalfHeight() || dy > (bird.penguinRocketUltimate ? 74.0 : 58.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.penguinFlopHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, bird.penguinRocketUltimate ? 14 : 10));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (bird.penguinRocketUltimate ? 7.5 : 5.4);
      other.vy += bird.penguinRocketUltimate ? 11.0 : 8.0;
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.penguinRocketUltimate ? 5 : 3);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.penguinRocketUltimate ? 12 : 8);
      PenguinSpecials.emitIceBurst(bird, other.bodyCenterX(), other.bodyBottomY(), Math.trunc(dir), bird.penguinRocketUltimate ? 30 : 20, bird.penguinRocketUltimate ? Color.GOLD : Color.web("#E1F5FE"));
    }
  }
  static triggerIcyGroundBlast(bird) {
    let ultimate = bird.penguinRocketUltimate;
    let centerX = bird.bodyCenterX();
    let groundY = bird.bodyBottomY();
    let radius = (ultimate ? 178.0 : 140.0) * bird.sizeMultiplier;
    let verticalReach = (ultimate ? 100.0 : 78.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let feetGap = Math.abs(other.bodyBottomY() - groundY);
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (feetGap > verticalReach && other.bodyCenterY() < groundY - verticalReach) { continue; }
      let edgeRatio = 1.0 - clamp(Math.abs(dx) / Math.max(1.0, radius), 0.0, 1.0);
      let dmg = Math.trunc(Math.round((ultimate ? 13.0 : 9.5) * (0.62 + edgeRatio * 0.38)));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (ultimate ? 13.5 : 10.4) * (0.5 + edgeRatio * 0.5);
      other.vy -= (ultimate ? 13.8 : 10.4) * (0.56 + edgeRatio * 0.44);
    }
    bird.penguinFlopTimer = 0;
    bird.penguinRocketUltimate = false;
    Arrays.fill(bird.penguinFlopHit, false);
    bird.penguinIceFxTimer = Math.max(bird.penguinIceFxTimer, 34);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 16 : 11);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 6 : 4);
    PenguinSpecials.emitIceBurst(bird, centerX, groundY - 8.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 70 : 50, ultimate ? Color.GOLD : Color.web("#B3E5FC"));
  }
  static updateSnowFort(bird) {
    if (bird.penguinSnowFort === null) {
      return;
    }
    let fort = bird.penguinSnowFort;
    fort.ageFrames++;
    for (let i = 0; i < fort.hitCooldown.length; i++) {
      fort.hitCooldown[i] = Math.max(0, fort.hitCooldown[i] - 1);
    }
    if (fort.damageFlash > 0) {
      fort.damageFlash--;
    }
    if (fort.health <= 0) {
      PenguinSpecials.emitIceBurst(bird, fort.x, fort.y - 24.0 * bird.sizeMultiplier, fort.direction, fort.ultimate ? 32 : 22, fort.ultimate ? Color.GOLD : Color.web("#E1F5FE"));
      bird.penguinSnowFort = null;
      return;
    }
    let halfWidth = PenguinSpecials.fortHalfWidth(bird, fort);
    let height = PenguinSpecials.fortHeight(bird, fort);
    for (let other of bird.game.players) {
      PenguinSpecials.resolveSnowFortCollision(bird, other, fort, halfWidth, height);
    }
  }
  static resolveSnowFortCollision(bird, other, fort, halfWidth, height) {
    if (other === null || other === bird || other.health <= 0 || fort === null || fort.health <= 0) {
      return;
    }
    let fortLeft = fort.x - halfWidth;
    let fortRight = fort.x + halfWidth;
    let fortTop = fort.y - height;
    let fortBottom = fort.y;
    let otherLeft = other.x;
    let otherRight = other.x + other.bodyWidth();
    let otherTop = other.y;
    let otherBottom = other.bodyBottomY();
    let overlapX = Math.min(otherRight, fortRight) - Math.max(otherLeft, fortLeft);
    let overlapY = Math.min(otherBottom, fortBottom) - Math.max(otherTop, fortTop);
    if (overlapX <= 0.0 || overlapY <= 0.0) {
      return;
    }
    let previousBottom = otherBottom - other.vy;
    let landingOnTop = previousBottom <= fortTop + 8.0 && otherBottom >= fortTop && other.vy >= -1.0 && overlapY <= Math.max(34.0 * other.sizeMultiplier, overlapX * 0.75);
    if (landingOnTop) {
      other.y = fortTop - other.bodyHeight() - 0.5;
      if (other.vy > 0.0) {
        other.vy = 0.0;
      }
      other.canDoubleJump = true;
      other.refreshAirDodge();
      return;
    }
    if (overlapY < overlapX * 0.55 && otherTop >= fortBottom - 12.0 && other.vy < 0.0) {
      other.y = fortBottom + 0.5;
      other.vy = Math.max(0.0, other.vy);
      return;
    }
    let dx = other.bodyCenterX() - fort.x;
    let pushDir = Math.sign(dx === 0.0 ? -fort.direction : dx);
    let targetCenterX = fort.x + pushDir * (halfWidth + other.combatHalfWidth() + 1.5 * Math.max(bird.sizeMultiplier, other.sizeMultiplier));
    other.x += targetCenterX - other.bodyCenterX();
    if (other.vx * pushDir < 0.0) {
      other.vx = 0.0;
    }
    other.vx += pushDir * 0.55;
  }
  static damageSnowFort(owner, attacker, rawDamage, attackCenterX, attackCenterY, horizontalReach, verticalReach) {
    if (attacker === null || attacker === owner || owner.penguinSnowFort === null || owner.penguinSnowFort.health <= 0) {
      return;
    }
    let fort = owner.penguinSnowFort;
    if (attacker.playerIndex >= 0 && attacker.playerIndex < fort.hitCooldown.length && fort.hitCooldown[attacker.playerIndex] > 0) {
      return;
    }
    let halfWidth = PenguinSpecials.fortHalfWidth(owner, fort);
    let height = PenguinSpecials.fortHeight(owner, fort);
    let fortCenterY = fort.y - height * 0.5;
    if (!owner.overlapsAttackArea(fort.x, fortCenterY, halfWidth, height * 0.5, attackCenterX, attackCenterY, horizontalReach, verticalReach)) {
      return;
    }
    if (attacker.playerIndex >= 0 && attacker.playerIndex < fort.hitCooldown.length) {
      fort.hitCooldown[attacker.playerIndex] = 8;
    }
    let damage = PenguinSpecials.snowFortAttackDamage(owner, attacker, rawDamage);
    fort.health = Math.max(0, fort.health - damage);
    fort.damageFlash = Math.max(fort.damageFlash, 10);
    let dir = Math.sign(fort.x - attackCenterX);
    if (dir === 0.0) {
      dir = -fort.direction;
    }
    PenguinSpecials.emitIceBurst(owner, fort.x + dir * halfWidth * 0.75, fort.y - height * 0.48, Math.trunc(dir), fort.ultimate ? 16 : 11, fort.ultimate ? Color.GOLD : Color.WHITE);
    owner.game.shakeIntensity = Math.max(owner.game.shakeIntensity, fort.ultimate ? 5 : 3);
  }
  static snowFortAttackDamage(owner, attacker, rawDamage) {
    let damage = Math.max(8.0, rawDamage * 0.95);
    if (attacker !== null && attacker.type !== null) {
      damage *= attacker.stats.damageDealtMult;
    }
    if (owner !== null && owner.type !== null) {
      damage *= owner.stats.damageTakenMult;
    }
    return Math.max(1, Math.trunc(Math.round(damage)));
  }
  static updateIceObjects(bird) {
    if ((bird.penguinIceObjects.length === 0)) {
      return;
    }
    let spawnedObjects = [];
    let it = iter(bird.penguinIceObjects);
    while (it.hasNext()) {
      let object = it.next();
      object.ageFrames++;
      object.lifeFrames--;
      for (let i = 0; i < object.hitCooldown.length; i++) {
        object.hitCooldown[i] = Math.max(0, object.hitCooldown[i] - 1);
      }
      object.vy += object.verticalDrop ? 0.42 : (object.snowball ? 0.3 : 0.24);
      object.x += object.vx;
      object.y += object.vy;
      let radius = (object.snowball ? 58.0 : (object.verticalDrop ? 52.0 : 42.0)) * bird.sizeMultiplier;
      let previousBottom = object.y + radius - object.vy;
      let surfaceY = PenguinSpecials.objectSurfaceYOrVoid(bird, object.x, previousBottom);
      if (Number.isFinite(surfaceY) && object.y + radius >= surfaceY) {
        object.y = surfaceY - radius;
        if (object.verticalDrop) {
          PenguinSpecials.triggerDroppedIcebergImpact(bird, object, surfaceY);
          object.shattered = true;
        } else {
          object.vy = object.snowball ? -Math.abs(object.vx) * 0.08 : 0.0;
          object.vx *= object.snowball ? 0.994 : 0.982;
        }
      }
      let objectDir = Math.trunc(Math.sign(object.vx === 0.0 ? object.direction : object.vx));
      if (!object.shattered && bird.game.hitFrostbiteSnowbankWithIce(object.x, object.y, radius * 0.86, objectDir, object.ultimate)) {
        if (!object.snowball && !object.verticalDrop) {
          object.shattered = true;
          spawnedObjects.push(new PenguinIceObject(object.x + objectDir * 38.0 * bird.sizeMultiplier, object.y, objectDir * (object.ultimate ? 12.4 : 10.2), -2.2, objectDir, object.ultimate, true));
        } else { if (object.verticalDrop) {
          object.shattered = true;
        } else {
          object.vx *= 0.9;
          object.vy -= 1.4;
        } }
      }
      if (!object.shattered && bird.penguinSnowFort !== null && bird.penguinSnowFort.health > 0 && !object.snowball && !object.verticalDrop && Math.abs(object.x - bird.penguinSnowFort.x) < 82.0 * bird.sizeMultiplier && Math.abs(object.y - (bird.penguinSnowFort.y - 56.0 * bird.sizeMultiplier)) < 86.0 * bird.sizeMultiplier) {
        let fort = bird.penguinSnowFort;
        object.shattered = true;
        fort.health = 0;
        spawnedObjects.push(new PenguinIceObject(fort.x + object.direction * 34.0 * bird.sizeMultiplier, fort.y - 58.0 * bird.sizeMultiplier, object.direction * (object.ultimate ? 11.8 : 9.4), -2.0, object.direction, object.ultimate, true));
        PenguinSpecials.emitIceBurst(bird, fort.x, fort.y - 34.0 * bird.sizeMultiplier, object.direction, object.ultimate ? 42 : 30, object.ultimate ? Color.GOLD : Color.web("#E1F5FE"));
      }
      let worldLeft = bird.game.battlefieldLeftBound() - 70.0;
      let worldRight = bird.game.battlefieldRightBound() + 70.0;
      let fallLimitY = bird.usesIslandBounds() ? bird.game.battlefieldVoidFloorY() + 180.0 : 3000 + 220.0;
      if (object.lifeFrames <= 0 || object.x < worldLeft || object.x > worldRight || object.y - radius > fallLimitY || (!object.verticalDrop && Math.abs(object.vx) < 0.45)) {
        object.shattered = true;
      }
      if (!object.shattered) {
        PenguinSpecials.handleIceObjectHits(bird, object);
      }
      if (!object.shattered && (object.ageFrames & 3) === 0) {
        bird.game.particles.push(new Particle(object.x - Math.sign(object.vx === 0.0 ? object.direction : object.vx) * radius * 0.7, object.y + radius * 0.65, -Math.sign(object.vx === 0.0 ? object.direction : object.vx) * (0.8 + bird.game.nextParticleRandom() * 1.8), -0.4 - bird.game.nextParticleRandom() * 1.5, (object.ultimate ? Color.GOLD : Color.web("#B3E5FC")).deriveColor(0, 1, 1, 0.58)));
      }
      if (object.shattered) {
        PenguinSpecials.emitIceBurst(bird, object.x, object.y, object.direction, object.snowball ? 24 : 14, object.ultimate ? Color.GOLD : Color.web("#90CAF9"));
        it.remove();
      }
    }
    bird.penguinIceObjects.push(...spawnedObjects);
    while (bird.penguinIceObjects.length > 4) {
      bird.penguinIceObjects.shift();
    }
  }
  static handleIceObjectHits(bird, object) {
    let radius = (object.snowball ? 62.0 : (object.verticalDrop ? 58.0 : 48.0)) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= object.hitCooldown.length) { continue; }
      if (object.hitCooldown[other.playerIndex] > 0) { continue; }
      let dx = other.bodyCenterX() - object.x;
      let dy = other.bodyCenterY() - object.y;
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > radius + other.combatHalfHeight()) { continue; }
      object.hitCooldown[other.playerIndex] = object.snowball ? 12 : 28;
      let dmg = object.snowball ? (object.ultimate ? 15 : 10) : object.verticalDrop ? (object.ultimate ? 13 : 9) : (object.ultimate ? 10 : 7);
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchDir = Math.sign(dx === 0.0 ? object.direction : dx);
      other.vx += launchDir * (object.snowball ? (object.ultimate ? 15.5 : 12.0) : object.verticalDrop ? (object.ultimate ? 8.4 : 6.2) : (object.ultimate ? 10.8 : 8.2));
      if (object.verticalDrop) {
        other.vy += object.ultimate ? 7.0 : 5.2;
      } else {
        other.vy -= object.snowball ? (object.ultimate ? 8.5 : 6.2) : (object.ultimate ? 6.0 : 4.5);
      }
      if (!object.snowball) {
        object.shattered = true;
      } else {
        object.vx *= 0.88;
        object.vy -= 0.8;
      }
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, object.snowball ? 4 : 2);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, object.snowball ? 8 : (object.verticalDrop ? 7 : 5));
    }
  }
  static triggerDroppedIcebergImpact(bird, object, surfaceY) {
    let s = bird.sizeMultiplier;
    let radius = (object.ultimate ? 122.0 : 96.0) * s;
    let verticalReach = (object.ultimate ? 108.0 : 84.0) * s;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - object.x;
      let feetGap = Math.abs(other.bodyBottomY() - surfaceY);
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (feetGap > verticalReach && other.bodyCenterY() < surfaceY - verticalReach) { continue; }
      let edge = 1.0 - clamp(Math.abs(dx) / Math.max(1.0, radius), 0.0, 1.0);
      let dmg = Math.trunc(Math.round((object.ultimate ? 12.0 : 8.5) * (0.62 + edge * 0.38)));
      let dealt = bird.applyTrackedSpecialDamage(other, dmg);
      if (dealt <= 0) { continue; }
      hitAny = true;
      let launchDir = Math.sign(dx === 0.0 ? object.direction : dx);
      other.vx += launchDir * (object.ultimate ? 10.4 : 7.8) * (0.55 + edge * 0.45);
      other.vy -= (object.ultimate ? 9.8 : 7.2) * (0.58 + edge * 0.42);
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 12 : 8);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 4 : 2);
    PenguinSpecials.emitIceBurst(bird, object.x, surfaceY - 22.0 * s, object.direction, hitAny ? 38 : 26, object.ultimate ? Color.GOLD : Color.web("#E1F5FE"));
  }
  static specialPhase(timer, totalFrames) {
    if (timer <= 0 || totalFrames <= 0) {
      return 0.0;
    }
    return clamp(1.0 - ((timer - 1.0) / totalFrames), 0.0, 1.0);
  }
  static ease01(t) {
    let clamped = clamp(t, 0.0, 1.0);
    return clamped * clamped * (3.0 - 2.0 * clamped);
  }
}

export class PhoenixSpecials {
  static REBIRTH_NOVA_MOVE = "Phoenix Rebirth Nova";
  static use(bird, ultimate) {
    if (ultimate) {
      PhoenixSpecials.rebirthNova(bird);
      return;
    }
    switch (bird.selectPhoenixSpecialVariant()) {
      case 'NEUTRAL': {
        PhoenixSpecials.neutral(bird, false);
        break;
      }
      case 'SIDE': {
        PhoenixSpecials.side(bird, false);
        break;
      }
      case 'UP': {
        PhoenixSpecials.up(bird, false);
        break;
      }
      case 'DOWN': {
        PhoenixSpecials.down(bird, false);
        break;
      }
    }
  }
  static rebirthNova(bird) {
    PhoenixSpecials.reset(bird);
    bird.phoenixRebirthNovaTimer = Bird.PHOENIX_REBIRTH_NOVA_TOTAL_FRAMES;
    bird.phoenixRebirthNovaDetonated = false;
    bird.phoenixRebirthNovaBuffTimer = 0;
    Arrays.fill(bird.phoenixRebirthNovaHit, false);
    bird.phoenixNeutralReuseTimer = 0;
    bird.phoenixFireballReuseTimer = 0;
    bird.phoenixLavaReuseTimer = 0;
    bird.phoenixSpiralUsed = false;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.PHOENIX_REBIRTH_NOVA_WINDUP_FRAMES + 18));
    bird.vx *= 0.18;
    bird.vy = Math.min(bird.vy, -6.5);
    bird.game.match.addToKillFeed(bird.shortName() + " ASCENDS INTO REBIRTH NOVA!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 18);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 8);
    PhoenixSpecials.spawnImpactBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), bird.scaledParticleCount(34), Color.web("#FFF8C4"), Color.web("#FF7043"));
  }
  static neutral(bird, ultimate) {
    bird.phoenixCharging = true;
    bird.phoenixChargeTimer = 0;
    bird.phoenixChargeUltimate = ultimate;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.vx *= 0.45;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.2);
    }
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " CHANNELS SOLAR HALO!" : " CHANNELS CINDER HALO!"));
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    dir = bird.facingDirection();
    let airborne = !bird.isOnGround();
    let startupFrames = ultimate ? Bird.PHOENIX_FIREBALL_ULTIMATE_CAST_LOCK_FRAMES : Bird.PHOENIX_FIREBALL_CAST_LOCK_FRAMES;
    let flightFrames = ultimate ? Bird.PHOENIX_FIREBALL_ULTIMATE_FRAMES : Bird.PHOENIX_FIREBALL_FRAMES;
    bird.phoenixFireballTimer = startupFrames + flightFrames;
    bird.phoenixCastLockTimer = startupFrames;
    bird.phoenixFireballX = bird.bodyCenterX() + dir * 24.0 * bird.sizeMultiplier;
    bird.phoenixFireballY = bird.bodyCenterY() + (airborne ? 8.0 : -18.0) * bird.sizeMultiplier;
    bird.phoenixFireballVX = dir * (airborne ? (ultimate ? 12.8 : 10.8) : (ultimate ? 14.4 : 12.2));
    bird.phoenixFireballVY = airborne ? (ultimate ? 7.4 : 6.4) : 0.0;
    bird.phoenixFireballUltimate = ultimate;
    bird.phoenixFireballFizzleTimer = 0;
    if (airborne) {
      bird.phoenixAirSideAimPoseTimer = Math.max(bird.phoenixAirSideAimPoseTimer, Bird.PHOENIX_AIR_SIDE_AIM_POSE_FRAMES);
      bird.phoenixAirSideLandingPrimeTimer = Bird.PHOENIX_AIR_SIDE_LANDING_PRIME_FRAMES;
    } else {
      bird.phoenixAirSideLandingPrimeTimer = 0;
    }
    bird.phoenixFireballReuseTimer = Math.max(bird.phoenixFireballReuseTimer, ultimate ? Bird.PHOENIX_FIREBALL_ULTIMATE_REUSE_FRAMES : Bird.PHOENIX_FIREBALL_REUSE_FRAMES);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.phoenixCastLockTimer));
    bird.vx = 0.0;
    if (airborne) {
      bird.vy = Math.min(bird.vy, 1.0);
    }
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " SNAPS OFF A SOLAR SHOT!" : " SNAPS OFF A FIRE SHOT!"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 8 : 6);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 4 : 3);
    PhoenixSpecials.spawnImpactBurst(bird, bird.bodyCenterX() + dir * 18.0 * bird.sizeMultiplier, bird.bodyCenterY() - 6.0 * bird.sizeMultiplier, ultimate ? 16 : 10, ultimate ? Color.web("#FFD180") : Color.GOLD, ultimate ? Color.web("#FF7043") : Color.ORANGERED);
  }
  static up(bird, ultimate) {
    bird.phoenixSpiralTimer = ultimate ? Bird.PHOENIX_SPIRAL_ULTIMATE_FRAMES : Bird.PHOENIX_SPIRAL_FRAMES;
    bird.phoenixSpiralUsed = true;
    bird.phoenixSpiralUltimate = ultimate;
    Arrays.fill(bird.phoenixSpiralHitCooldown, 0);
    bird.canDoubleJump = true;
    bird.vy = -(ultimate ? 16 : 13);
    bird.vx = (bird.facingRight ? 1 : -1) * (ultimate ? 4 : 3);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " IGNITES HELIX ASCENT!" : " IGNITES A FIRESPIN!"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 12 : 9);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 6 : 4);
  }
  static down(bird, ultimate) {
    let airborne = !bird.isOnGround();
    bird.phoenixLavaTimer = ultimate ? Bird.PHOENIX_LAVA_ULTIMATE_FRAMES : Bird.PHOENIX_LAVA_FRAMES;
    bird.phoenixLavaAirborne = airborne;
    bird.phoenixLavaHoldFrames = 0;
    bird.phoenixLavaX = bird.bodyCenterX();
    let support = airborne ? null : bird.findCurrentSupportPlatform();
    bird.phoenixLavaY = airborne ? bird.bodyBottomY() - 6.0 * bird.sizeMultiplier : ((support !== null ? support.y : 2400) - 10.0);
    bird.phoenixLavaUltimate = ultimate;
    bird.phoenixCastLockTimer = ultimate ? Bird.PHOENIX_LAVA_ULTIMATE_CAST_LOCK_FRAMES : Bird.PHOENIX_LAVA_CAST_LOCK_FRAMES;
    Arrays.fill(bird.phoenixLavaHitCooldown, false);
    bird.phoenixLavaReuseTimer = Math.max(bird.phoenixLavaReuseTimer, ultimate ? Bird.PHOENIX_LAVA_ULTIMATE_REUSE_FRAMES : Bird.PHOENIX_LAVA_REUSE_FRAMES);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.phoenixCastLockTimer));
    if (airborne) {
      bird.vx *= 0.25;
      bird.vy = Math.max(bird.vy, 0.0);
      bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " POURS A SOLAR COLUMN!" : " POURS A FLAME COLUMN!"));
    } else {
      bird.vx = 0.0;
      bird.vy = 0.0;
      bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " CRACKS THE FLOOR OPEN!" : " CRACKS THE FLOOR!"));
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 10 : 7);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 5 : 3);
    PhoenixSpecials.spawnImpactBurst(bird, bird.phoenixLavaX, bird.phoenixLavaY - 8.0, ultimate ? 22 : 14, ultimate ? Color.web("#FFD180") : Color.GOLD, ultimate ? Color.web("#FF7043") : Color.ORANGERED);
  }
  static handleState(bird) {
    if (bird.type !== 'PHOENIX' && !bird.mockingbirdCopiedNeutralFrom('PHOENIX')) {
      return;
    }
    if (bird.type === 'PHOENIX') {
      PhoenixSpecials.handleRebirthNova(bird);
      PhoenixSpecials.handleRebirthBuff(bird);
    }
    if (bird.stunTime > 0.0) {
      PhoenixSpecials.reset(bird);
      if (bird.mockingbirdCopiedNeutralFrom('PHOENIX')) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
      return;
    }
    if (bird.phoenixCharging) {
      PhoenixSpecials.handleCharge(bird);
    }
    PhoenixSpecials.updateAirSideLandingCue(bird);
    if (bird.phoenixFireballTimer > 0) {
      PhoenixSpecials.handleFireball(bird);
    }
    if (bird.phoenixFireballFizzleTimer > 0) {
      PhoenixSpecials.handleFireballFizzle(bird);
    }
    if (bird.phoenixSpiralTimer > 0) {
      PhoenixSpecials.handleSpiral(bird);
    }
    if (bird.phoenixLavaTimer > 0) {
      PhoenixSpecials.handleLava(bird);
    }
  }
  static active(bird) {
    return bird.phoenixCharging || bird.phoenixRebirthNovaTimer > 0 || bird.phoenixFireballTimer > 0 || bird.phoenixSpiralTimer > 0 || bird.phoenixLavaTimer > 0;
  }
  static ready(bird, variant) {
    if (variant === 'NEUTRAL' && bird.isUltimateReady()) {
      return true;
    }
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.specialCooldown <= 0 && bird.phoenixNeutralReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.phoenixFireballReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.phoenixSpiralUsed;
      }
      case 'DOWN': {
        return bird.phoenixLavaReuseTimer <= 0;
      }
    } })();
  }
  static reset(bird) {
    bird.phoenixCharging = false;
    bird.phoenixChargeTimer = 0;
    bird.phoenixChargeUltimate = false;
    bird.phoenixBurstFxTimer = 0;
    bird.phoenixBurstFxUltimate = false;
    bird.phoenixBurstFxChargeRatio = 0.0;
    bird.phoenixCastLockTimer = 0;
    bird.phoenixFireballTimer = 0;
    bird.phoenixFireballUltimate = false;
    bird.phoenixFireballFizzleTimer = 0;
    bird.phoenixFireballVX = 0.0;
    bird.phoenixFireballVY = 0.0;
    bird.phoenixAirSideAimPoseTimer = 0;
    bird.phoenixAirSideLandingPrimeTimer = 0;
    bird.phoenixAirSideLandingFxTimer = 0;
    bird.phoenixSpiralTimer = 0;
    bird.phoenixSpiralUltimate = false;
    Arrays.fill(bird.phoenixSpiralHitCooldown, 0);
    bird.phoenixLavaTimer = 0;
    bird.phoenixLavaUltimate = false;
    bird.phoenixLavaAirborne = false;
    bird.phoenixLavaHoldFrames = 0;
    Arrays.fill(bird.phoenixLavaHitCooldown, false);
    bird.phoenixRebirthNovaTimer = 0;
    bird.phoenixRebirthNovaDetonated = false;
    Arrays.fill(bird.phoenixRebirthNovaHit, false);
  }
  static handleRebirthNova(bird) {
    if (bird.phoenixRebirthNovaTimer <= 0) {
      bird.phoenixRebirthNovaDetonated = false;
      Arrays.fill(bird.phoenixRebirthNovaHit, false);
      return;
    }
    let elapsed = Bird.PHOENIX_REBIRTH_NOVA_TOTAL_FRAMES - bird.phoenixRebirthNovaTimer;
    bird.vx *= 0.68;
    if (!bird.phoenixRebirthNovaDetonated) {
      bird.vy = Math.min(bird.vy * 0.72, -1.8);
      bird.y = Math.max(-100 + 68.0, bird.y - 0.62 * bird.sizeMultiplier);
    } else {
      bird.vy = Math.min(bird.vy + 0.08, 2.2);
    }
    PhoenixSpecials.emitRebirthNovaChargeParticles(bird, elapsed);
    if (!bird.phoenixRebirthNovaDetonated && elapsed >= Bird.PHOENIX_REBIRTH_NOVA_WINDUP_FRAMES) {
      PhoenixSpecials.detonateRebirthNova(bird);
    }
    bird.phoenixRebirthNovaTimer--;
    if (bird.phoenixRebirthNovaTimer <= 0) {
      bird.phoenixRebirthNovaTimer = 0;
      bird.phoenixRebirthNovaDetonated = false;
      Arrays.fill(bird.phoenixRebirthNovaHit, false);
    }
  }
  static handleRebirthBuff(bird) {
    if (bird.phoenixRebirthNovaBuffTimer <= 0) {
      return;
    }
    bird.phoenixRebirthNovaBuffTimer--;
    if (bird.phoenixNeutralReuseTimer > 0) { bird.phoenixNeutralReuseTimer--; }
    if (bird.phoenixFireballReuseTimer > 0) { bird.phoenixFireballReuseTimer--; }
    if (bird.phoenixLavaReuseTimer > 0) { bird.phoenixLavaReuseTimer--; }
    if ((bird.phoenixRebirthNovaBuffTimer & 7) === 0) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * 1.7;
      let radius = (18.0 + bird.game.nextParticleRandom() * 38.0) * bird.sizeMultiplier;
      let c = bird.game.nextParticleRandom() < 0.44 ? Color.web("#FFF8C4") : Color.web("#FF7043");
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * radius, bird.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * radius * 0.7, Math.cos(angle) * (1.2 + bird.game.nextParticleRandom() * 2.4), Math.sin(angle) * (2.8 + bird.game.nextParticleRandom() * 4.0), c.deriveColor(0, 1, 1, 0.72)));
    }
  }
  static emitRebirthNovaChargeParticles(bird, elapsed) {
    if ((elapsed & 1) !== 0) {
      return;
    }
    let charge = clamp(elapsed / Bird.PHOENIX_REBIRTH_NOVA_WINDUP_FRAMES, 0.0, 1.0);
    let count = bird.phoenixRebirthNovaDetonated ? 3 : 3 + Math.trunc(Math.round(charge * 3.0));
    for (let i = 0; i < count; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let orbit = (42.0 + charge * 152.0 + bird.game.nextParticleRandom() * 46.0) * bird.sizeMultiplier;
      let inward = bird.phoenixRebirthNovaDetonated ? -1.0 : 1.0;
      let c = i % 3 === 0 ? Color.web("#FFF8C4") : (bird.game.nextParticleRandom() < 0.5 ? Color.GOLD : Color.web("#FF7043"));
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * orbit, bird.bodyCenterY() + Math.sin(angle) * orbit * 0.76, -Math.cos(angle) * (2.0 + charge * 5.2) * inward, -Math.sin(angle) * (1.4 + charge * 4.0) * inward - 2.0, c.deriveColor(0, 1, 1, 0.86)));
    }
  }
  static detonateRebirthNova(bird) {
    bird.phoenixRebirthNovaDetonated = true;
    bird.phoenixRebirthNovaBuffTimer = Bird.PHOENIX_REBIRTH_NOVA_BUFF_FRAMES;
    bird.heal(28.0);
    bird.phoenixNeutralReuseTimer = 0;
    bird.phoenixFireballReuseTimer = 0;
    bird.phoenixLavaReuseTimer = 0;
    bird.phoenixSpiralUsed = false;
    bird.canDoubleJump = true;
    bird.vx = 0.0;
    bird.vy = Math.min(bird.vy, -8.5);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 34);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 12);
    bird.game.match.addToKillFeed(bird.shortName() + " DETONATED REBIRTH NOVA!");
    let radius = Bird.PHOENIX_REBIRTH_NOVA_RADIUS * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.phoenixRebirthNovaHit.length) { continue; }
      if (bird.phoenixRebirthNovaHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let dist = Math.hypot(dx, dy);
      if (dist > radius + other.combatRadius()) { continue; }
      bird.phoenixRebirthNovaHit[other.playerIndex] = true;
      let proximity = 1.0 - clamp(dist / Math.max(1.0, radius), 0.0, 1.0);
      let damage = 20 + Math.trunc(Math.round(proximity * 8.0));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, damage));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let safeDist = Math.max(1.0, dist);
      let launch = 14.0 + proximity * 9.0;
      other.vx += dx / safeDist * launch;
      other.vy -= 12.0 + proximity * 7.0;
      other.applyStun(18 + Math.trunc(Math.round(proximity * 10.0)));
      PhoenixSpecials.spawnImpactBurst(bird, other.bodyCenterX(), other.bodyCenterY(), bird.scaledParticleCount(28), Color.web("#FFF8C4"), Color.web("#FF3D00"));
    }
    let burstCount = bird.scaledParticleCount(72);
    for (let i = 0; i < burstCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 7.0 + bird.game.nextParticleRandom() * 17.0;
      let c = i % 4 === 0 ? Color.WHITE : i % 3 === 0 ? Color.web("#FFF8C4") : bird.game.nextParticleRandom() < 0.55 ? Color.GOLD : Color.web("#FF3D00");
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * 22.0 * bird.sizeMultiplier, bird.bodyCenterY() + Math.sin(angle) * 22.0 * bird.sizeMultiplier, Math.cos(angle) * speed, Math.sin(angle) * speed - 4.0, c.deriveColor(0, 1, 1, 0.92)));
    }
  }
  static handleCharge(bird) {
    bird.phoenixChargeTimer = Math.min(Bird.PHOENIX_CHARGE_MAX_FRAMES, bird.phoenixChargeTimer + 1);
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.facingRight = inputDir > 0;
      bird.vx = clamp(bird.vx * 0.82 + inputDir * 0.34, -3.2, 3.2);
    } else {
      bird.vx *= 0.84;
    }
    if (!bird.specialHeld()) {
      PhoenixSpecials.releaseCharge(bird);
      return;
    }
    if (bird.phoenixChargeTimer >= Bird.PHOENIX_CHARGE_MAX_FRAMES) {
      PhoenixSpecials.releaseCharge(bird);
      return;
    }
    bird.vy = Math.min(bird.vy, bird.phoenixChargeUltimate ? -1.6 : -1.0);
    bird.y -= bird.phoenixChargeUltimate ? 0.36 : 0.28;
    if (bird.y < 100) { bird.y = 100; }
    let chargeRatio = clamp(bird.phoenixChargeTimer / Bird.PHOENIX_CHARGE_MAX_FRAMES, 0.0, 1.0);
    let emberCount = bird.phoenixChargeUltimate ? 4 : 3;
    for (let i = 0; i < emberCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2;
      let orbit = (16 + bird.game.nextParticleRandom() * 24 + chargeRatio * 34) * bird.sizeMultiplier;
      let lift = 0.5 + chargeRatio * 1.4;
      let ember = bird.phoenixChargeUltimate && bird.game.nextParticleRandom() < 0.45 ? Color.web("#FFF3B0") : (bird.game.nextParticleRandom() < 0.6 ? Color.ORANGERED : Color.GOLD);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * orbit, bird.bodyCenterY() + Math.sin(angle) * orbit * 0.72, -Math.sin(angle) * (1.2 + chargeRatio * 1.8), -lift - bird.game.nextParticleRandom() * 1.8, ember.deriveColor(0, 1, 1, 0.82)));
    }
  }
  static releaseCharge(bird) {
    bird.phoenixCharging = false;
    let ultimate = bird.phoenixChargeUltimate;
    bird.phoenixChargeUltimate = false;
    let chargeLevel = Math.min(Math.trunc(bird.phoenixChargeTimer / 30), 3);
    let chargeRatio = clamp(bird.phoenixChargeTimer / Bird.PHOENIX_CHARGE_MAX_FRAMES, 0.0, 1.0);
    let damage = 4 + Math.trunc(Math.round(chargeRatio * 10.0));
    if (ultimate) {
      damage += 3 + Math.trunc(Math.round(chargeRatio * 4.0));
    }
    let radius = 76.0 + chargeRatio * 124.0;
    if (ultimate) { radius *= 1.22; }
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.phoenixNeutralReuseTimer = Math.max(bird.phoenixNeutralReuseTimer, ultimate ? Bird.PHOENIX_NEUTRAL_ULTIMATE_REUSE_FRAMES : Bird.PHOENIX_NEUTRAL_REUSE_FRAMES);
    bird.phoenixBurstFxTimer = Bird.PHOENIX_BURST_FX_FRAMES;
    bird.phoenixBurstFxUltimate = ultimate;
    bird.phoenixBurstFxChargeRatio = chargeRatio;
    bird.phoenixAfterburnTimer = 0;
    Arrays.fill(bird.phoenixAfterburnHitCooldown, 0);
    bird.heal(2.0 + chargeRatio * 4.0 + (ultimate ? 3.0 : 0.0));
    let burstName = ultimate ? (chargeLevel === 3 ? "SOLAR NOVA" : "SOLAR BURST") : (chargeLevel === 3 ? "CINDER NOVA" : "FIRE BURST");
    bird.game.match.addToKillFeed(bird.shortName() + " UNLEASHES " + burstName + "!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 8 + chargeLevel * 2 + (ultimate ? 3 : 0));
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 4 + chargeLevel + (ultimate ? 2 : 0));
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let dist = Math.hypot(dx, dy);
      if (dist > radius + other.combatRadius()) { continue; }
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, damage));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
      let safeDist = Math.max(0.001, dist);
      let kb = 3.8 + chargeRatio * 7.4;
      if (ultimate) { kb *= 1.3; }
      other.vx += dx / safeDist * kb;
      other.vy -= kb * 0.8;
      for (let i = 0; i < 10 + chargeLevel * 4; i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2;
        let spark = ultimate && bird.game.nextParticleRandom() < 0.35 ? Color.web("#FFF3B0") : (bird.game.nextParticleRandom() < 0.5 ? Color.ORANGERED : Color.GOLD);
        bird.game.particles.push(new Particle(other.bodyCenterX(), other.bodyCenterY(), Math.cos(angle) * (3 + bird.game.nextParticleRandom() * 5) + dx / safeDist * 1.8, Math.sin(angle) * (3 + bird.game.nextParticleRandom() * 5) - 2.6, spark.deriveColor(0, 1, 1, 0.9)));
      }
    }
    let particleCount = 8 + chargeLevel * 4;
    for (let i = 0; i < particleCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2;
      let speed = 3.0 + bird.game.nextParticleRandom() * 4.5;
      let c = ultimate && bird.game.nextParticleRandom() < 0.35 ? Color.web("#FFF3B0") : (bird.game.nextParticleRandom() < 0.5 ? Color.ORANGERED : Color.GOLD);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * 20, bird.bodyCenterY() + Math.sin(angle) * 20, Math.cos(angle) * speed, Math.sin(angle) * speed - 2.2, c.deriveColor(0, 1, 1, 0.9)));
    }
    bird.phoenixChargeTimer = 0;
  }
  static updateAirSideLandingCue(bird) {
    if (bird.phoenixAirSideLandingPrimeTimer <= 0 || !bird.isOnGround()) {
      return;
    }
    bird.phoenixAirSideLandingPrimeTimer = 0;
    bird.phoenixAirSideAimPoseTimer = 0;
    bird.phoenixAirSideLandingFxTimer = Math.max(bird.phoenixAirSideLandingFxTimer, Bird.PHOENIX_AIR_SIDE_LANDING_FX_FRAMES);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 2.8);
    let footY = bird.bodyBottomY() - 4.0 * bird.sizeMultiplier;
    let centerX = bird.bodyCenterX();
    for (let i = 0; i < 12; i++) {
      let side = (i < 6 ? -1.0 : 1.0);
      let speed = 1.6 + bird.game.nextParticleRandom() * 3.2;
      let spark = i % 3 === 0 ? Color.GOLD : Color.web("#FF7043");
      bird.game.particles.push(new Particle(centerX + (bird.game.nextParticleRandom() - 0.5) * 30.0 * bird.sizeMultiplier, footY + (bird.game.nextParticleRandom() - 0.5) * 8.0 * bird.sizeMultiplier, side * speed + (bird.game.nextParticleRandom() - 0.5) * 0.8, -1.8 - bird.game.nextParticleRandom() * 2.8, spark.deriveColor(0, 1, 1, 0.82)));
    }
  }
  static handleFireball(bird) {
    if (bird.phoenixCastLockTimer > 0) {
      bird.vx = 0.0;
      if (!bird.isOnGround()) {
        bird.vy = Math.min(bird.vy, 1.1);
      }
      let dir = bird.facingDirection();
      let downwardShot = bird.phoenixFireballVY > 0.0;
      let startupFrames = bird.phoenixFireballUltimate ? Bird.PHOENIX_FIREBALL_ULTIMATE_CAST_LOCK_FRAMES : Bird.PHOENIX_FIREBALL_CAST_LOCK_FRAMES;
      let windup = 1.0 - clamp(bird.phoenixCastLockTimer / startupFrames, 0.0, 1.0);
      bird.phoenixFireballX = bird.bodyCenterX() + dir * (24.0 + windup * 14.0) * bird.sizeMultiplier;
      bird.phoenixFireballY = downwardShot ? bird.bodyCenterY() + (6.0 + windup * 16.0) * bird.sizeMultiplier : bird.bodyCenterY() - (18.0 + windup * 18.0) * bird.sizeMultiplier;
      if ((bird.phoenixCastLockTimer & 1) === 0) {
        let c = bird.phoenixFireballUltimate ? Color.web("#FFD180") : Color.GOLD;
        for (let i = 0; i < 3; i++) {
          bird.game.particles.push(new Particle(bird.phoenixFireballX - dir * (4.0 + bird.game.nextParticleRandom() * 10.0) * bird.sizeMultiplier, bird.phoenixFireballY + (bird.game.nextParticleRandom() - 0.5) * 14.0 * bird.sizeMultiplier, -dir * (0.6 + bird.game.nextParticleRandom() * 1.4), downwardShot ? 1.1 + bird.game.nextParticleRandom() * 1.8 : -2.0 - bird.game.nextParticleRandom() * 2.2, c.deriveColor(0, 1, 1, 0.82)));
        }
      }
      return;
    }
    if (bird.phoenixFireballVY > 0.0) {
      bird.phoenixAirSideAimPoseTimer = Math.max(bird.phoenixAirSideAimPoseTimer, 6);
    }
    bird.phoenixFireballX += bird.phoenixFireballVX;
    bird.phoenixFireballY += bird.phoenixFireballVY;
    let radius = (bird.phoenixFireballUltimate ? 34.0 : 28.0) * bird.sizeMultiplier;
    let hitTarget = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex === bird.playerIndex) { continue; }
      let dx = other.bodyCenterX() - bird.phoenixFireballX;
      let dy = other.bodyCenterY() - bird.phoenixFireballY;
      let dist = Math.hypot(dx, dy);
      if (dist > radius + other.combatRadius()) { continue; }
      let dmg = bird.phoenixFireballUltimate ? 10 : 7;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
      let dir = bird.phoenixFireballVX < 0.0 ? -1 : 1;
      other.vx += dir * (bird.phoenixFireballUltimate ? 8.8 : 6.9);
      if (bird.phoenixFireballVY > 0.0) {
        other.vy += bird.phoenixFireballUltimate ? 5.4 : 4.2;
      } else {
        other.vy -= bird.phoenixFireballUltimate ? 6.3 : 4.8;
      }
      PhoenixSpecials.spawnImpactBurst(bird, bird.phoenixFireballX, bird.phoenixFireballY, bird.phoenixFireballUltimate ? 26 : 18, bird.phoenixFireballUltimate ? Color.web("#FFD180") : Color.GOLD, bird.phoenixFireballUltimate ? Color.web("#FF7043") : Color.ORANGERED);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.phoenixFireballUltimate ? 8 : 6);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.phoenixFireballUltimate ? 4 : 3);
      bird.phoenixFireballTimer = 0;
      hitTarget = true;
      break;
    }
    if (hitTarget) {
      return;
    }
    if (bird.phoenixFireballX < -100 || bird.phoenixFireballX > 6000 + 100 || bird.phoenixFireballY < -120 || bird.phoenixFireballY > 3000 + 120) {
      PhoenixSpecials.startFireballFizzle(bird);
      return;
    }
    if (bird.phoenixFireballTimer % 2 === 0) {
      let speed = Math.max(1.0, Math.hypot(bird.phoenixFireballVX, bird.phoenixFireballVY));
      let ux = bird.phoenixFireballVX / speed;
      let uy = bird.phoenixFireballVY / speed;
      let nx = -uy;
      let ny = ux;
      for (let i = 0; i < 5; i++) {
        let lateral = (bird.game.nextParticleRandom() - 0.5) * 22.0;
        let back = 12.0 + bird.game.nextParticleRandom() * 24.0;
        let c = i === 0 ? (bird.phoenixFireballUltimate ? Color.web("#FFD180") : Color.GOLD) : (bird.phoenixFireballUltimate ? Color.web("#FF7043") : Color.ORANGE);
        bird.game.particles.push(new Particle(bird.phoenixFireballX - ux * back + nx * lateral, bird.phoenixFireballY - uy * back + ny * lateral, (bird.game.nextParticleRandom() - 0.5) * 1.4 - bird.phoenixFireballVX * 0.16, (bird.game.nextParticleRandom() - 0.5) * 1.4 - bird.phoenixFireballVY * 0.08 - 1.0, c.deriveColor(0, 1, 1, 0.86)));
      }
    }
    if (bird.phoenixFireballTimer <= 1) {
      PhoenixSpecials.startFireballFizzle(bird);
    }
  }
  static startFireballFizzle(bird) {
    if (bird.phoenixFireballFizzleTimer <= 0) {
      bird.phoenixFireballFizzleTimer = bird.phoenixFireballUltimate ? Bird.PHOENIX_FIREBALL_ULTIMATE_FIZZLE_FRAMES : Bird.PHOENIX_FIREBALL_FIZZLE_FRAMES;
    }
    bird.phoenixFireballTimer = 0;
    bird.phoenixCastLockTimer = 0;
    bird.phoenixFireballVX *= 0.2;
    bird.phoenixFireballVY = bird.phoenixFireballVY * 0.18 + 0.42;
  }
  static handleFireballFizzle(bird) {
    bird.phoenixFireballX += bird.phoenixFireballVX;
    bird.phoenixFireballY += bird.phoenixFireballVY;
    bird.phoenixFireballVX *= 0.72;
    bird.phoenixFireballVY = Math.min(3.4, bird.phoenixFireballVY * 0.78 + 0.16);
    let totalFrames = bird.phoenixFireballUltimate ? Bird.PHOENIX_FIREBALL_ULTIMATE_FIZZLE_FRAMES : Bird.PHOENIX_FIREBALL_FIZZLE_FRAMES;
    let fade = clamp(bird.phoenixFireballFizzleTimer / totalFrames, 0.0, 1.0);
    let count = bird.phoenixFireballUltimate ? 5 : 4;
    for (let i = 0; i < count; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 0.8 + bird.game.nextParticleRandom() * (2.2 + fade * 1.8);
      let c = i === 0 ? (bird.phoenixFireballUltimate ? Color.web("#FFD180") : Color.GOLD) : (bird.game.nextParticleRandom() < 0.5 ? Color.web("#FF7043") : Color.web("#4E342E"));
      bird.game.particles.push(new Particle(bird.phoenixFireballX + Math.cos(angle) * (5.0 + bird.game.nextParticleRandom() * 13.0) * bird.sizeMultiplier, bird.phoenixFireballY + Math.sin(angle) * (5.0 + bird.game.nextParticleRandom() * 13.0) * bird.sizeMultiplier, Math.cos(angle) * speed + bird.phoenixFireballVX * 0.18, Math.sin(angle) * speed - 1.0 + (1.0 - fade) * 0.8, c.deriveColor(0, 1, 1, 0.34 + fade * 0.52)));
    }
  }
  static handleSpiral(bird) {
    let totalFrames = bird.phoenixSpiralUltimate ? Bird.PHOENIX_SPIRAL_ULTIMATE_FRAMES : Bird.PHOENIX_SPIRAL_FRAMES;
    let spiralProgress = bird.phoenixSpecialPhase(bird.phoenixSpiralTimer, totalFrames);
    let angle = spiralProgress * Math.PI * 4;
    let radius = (bird.phoenixSpiralUltimate ? 44.0 : 38.0) * bird.sizeMultiplier;
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.facingRight = inputDir > 0;
    }
    let steer = bird.phoenixSpiralUltimate ? 0.68 : 0.52;
    let maxHorizontal = bird.phoenixSpiralUltimate ? 8.6 : 7.2;
    bird.vx = clamp(bird.vx * 0.94 + Math.cos(angle) * 0.72 + inputDir * steer, -maxHorizontal, maxHorizontal);
    bird.vy = Math.min(bird.vy - (bird.phoenixSpiralUltimate ? 0.58 : 0.46), bird.phoenixSpiralUltimate ? -11.6 : -9.8);
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex === bird.playerIndex) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.phoenixSpiralHitCooldown.length) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let horizontalReach = (bird.phoenixSpiralUltimate ? 56.0 : 48.0) * bird.sizeMultiplier + other.combatHalfWidth();
      let lowerReach = (bird.phoenixSpiralUltimate ? 58.0 : 48.0) * bird.sizeMultiplier + other.combatHalfHeight();
      let upperReach = (bird.phoenixSpiralUltimate ? 150.0 : 128.0) * bird.sizeMultiplier + other.combatHalfHeight();
      if (Math.abs(dx) > horizontalReach) { continue; }
      if (dy > lowerReach || dy < -upperReach) { continue; }
      let pull = clamp(-dx * (bird.phoenixSpiralUltimate ? 0.1 : 0.085), -2.6, 2.6);
      other.vx += pull;
      other.vy = Math.min(other.vy, bird.phoenixSpiralUltimate ? -9.2 : -7.6);
      if (bird.phoenixSpiralHitCooldown[other.playerIndex] > 0) {
        continue;
      }
      let dmg = bird.phoenixSpiralUltimate ? 3 : 2;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
      bird.phoenixSpiralHitCooldown[other.playerIndex] = bird.phoenixSpiralUltimate ? 4 : 5;
      for (let i = 0; i < (bird.phoenixSpiralUltimate ? 10 : 7); i++) {
        let burstAngle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * 1.25;
        let spark = bird.phoenixSpiralUltimate && bird.game.nextParticleRandom() < 0.4 ? Color.web("#FFD180") : (bird.game.nextParticleRandom() < 0.55 ? Color.GOLD : Color.ORANGERED);
        bird.game.particles.push(new Particle(other.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 18.0, other.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * 18.0, Math.cos(burstAngle) * (2.0 + bird.game.nextParticleRandom() * 3.0), Math.sin(burstAngle) * (5.0 + bird.game.nextParticleRandom() * 5.0), spark.deriveColor(0, 1, 1, 0.88)));
      }
    }
    if (bird.phoenixSpiralTimer % 2 === 0) {
      for (let i = 0; i < 4; i++) {
        let flameAngle = angle + Math.PI / 2 + i * Math.PI / 2.0;
        let flameRadius = radius * (0.72 + i * 0.1);
        let flame = bird.phoenixSpiralUltimate && i % 2 === 0 ? Color.web("#FFD180") : Color.ORANGERED;
        bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(flameAngle) * flameRadius, bird.bodyCenterY() + Math.sin(flameAngle) * flameRadius, Math.cos(flameAngle) * (bird.phoenixSpiralUltimate ? 4.4 : 3.4), Math.sin(flameAngle) * (bird.phoenixSpiralUltimate ? 4.4 : 3.4) - 4.2, flame));
      }
    } else {
      let plumeX = bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 28.0 * bird.sizeMultiplier;
      bird.game.particles.push(new Particle(plumeX, bird.bodyBottomY() - 4.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 2.2, -4.5 - bird.game.nextParticleRandom() * 4.5, bird.phoenixSpiralUltimate ? Color.web("#FFD180") : Color.ORANGERED));
    }
    if (bird.isOnGround() && bird.vy >= 0.0) {
      bird.phoenixSpiralTimer = 0;
      bird.phoenixSpiralUltimate = false;
      bird.phoenixSpiralUsed = false;
    }
  }
  static handleLava(bird) {
    if (bird.phoenixLavaAirborne) {
      let canHoldAirStream = bird.specialHeld() && !bird.isOnGround() && bird.phoenixLavaHoldFrames < Bird.PHOENIX_AIR_LAVA_HOLD_MAX_FRAMES;
      if (canHoldAirStream) {
        bird.phoenixLavaHoldFrames++;
        let sustainFrames = bird.phoenixLavaUltimate ? Bird.PHOENIX_LAVA_ULTIMATE_FRAMES : Bird.PHOENIX_LAVA_FRAMES;
        bird.phoenixLavaTimer = Math.max(bird.phoenixLavaTimer, sustainFrames);
        bird.phoenixLavaReuseTimer = Math.max(bird.phoenixLavaReuseTimer, 12);
      } else { if (bird.isOnGround()) {
        bird.phoenixLavaTimer = Math.min(bird.phoenixLavaTimer, 4);
      } }
      bird.phoenixLavaX = bird.bodyCenterX();
      bird.phoenixLavaY = bird.bodyBottomY() - 6.0 * bird.sizeMultiplier;
      bird.vx *= 0.84;
      bird.vy = Math.min(bird.vy, bird.phoenixLavaUltimate ? 2.1 : 2.7);
      let width = (bird.phoenixLavaUltimate ? 38.0 : 32.0) * bird.sizeMultiplier;
      let length = Bird.PHOENIX_AIR_FLAME_LENGTH * (bird.phoenixLavaUltimate ? 1.18 : 1.0) * bird.sizeMultiplier;
      for (let other of bird.game.players) {
        if (!bird.canDamageTarget(other)) { continue; }
        if (other.playerIndex === bird.playerIndex) { continue; }
        if (other.playerIndex < 0 || other.playerIndex >= bird.phoenixLavaHitCooldown.length) { continue; }
        if (bird.phoenixLavaHitCooldown[other.playerIndex]) { continue; }
        let dx = Math.abs(other.bodyCenterX() - bird.phoenixLavaX);
        let dy = other.bodyCenterY() - bird.phoenixLavaY;
        if (dx > width + other.combatHalfWidth()) { continue; }
        if (dy < -other.combatHalfHeight() || dy > length + other.combatHalfHeight()) { continue; }
        let dmg = bird.phoenixLavaUltimate ? 3 : 2;
        let oldHealth = other.health;
        let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
        if (dealt <= 0) { continue; }
        bird.game.damageDealt[bird.playerIndex] += dealt;
        if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
        let pushDir = other.bodyCenterX() >= bird.phoenixLavaX ? 1.0 : -1.0;
        other.vx += pushDir * (bird.phoenixLavaUltimate ? 1.8 : 1.2);
        other.vy = Math.max(other.vy, bird.phoenixLavaUltimate ? 10.5 : 8.2);
        bird.phoenixLavaHitCooldown[other.playerIndex] = true;
      }
      if (bird.phoenixLavaTimer % 6 === 0) {
        Arrays.fill(bird.phoenixLavaHitCooldown, false);
      }
      if (bird.phoenixLavaTimer % 2 === 0) {
        for (let i = 0; i < 7; i++) {
          let flow = i / 6.0;
          let sparkY = bird.phoenixLavaY + length * flow + (bird.game.nextParticleRandom() - 0.5) * 18.0;
          let taper = 1.0 - flow * 0.48;
          let spark = i % 3 === 0 ? (bird.phoenixLavaUltimate ? Color.web("#FFD180") : Color.GOLD) : (bird.phoenixLavaUltimate ? Color.web("#FF7043") : Color.web("#FF9800"));
          bird.game.particles.push(new Particle(bird.phoenixLavaX + (bird.game.nextParticleRandom() - 0.5) * width * taper, sparkY, (bird.game.nextParticleRandom() - 0.5) * (1.4 + flow * 1.8), -3.0 - bird.game.nextParticleRandom() * 2.6 - flow * 1.4, spark.deriveColor(0, 1, 1, 0.84)));
        }
      }
      return;
    }
    let phase = bird.phoenixSpecialPhase(bird.phoenixLavaTimer, bird.phoenixLavaUltimate ? Bird.PHOENIX_LAVA_ULTIMATE_FRAMES : Bird.PHOENIX_LAVA_FRAMES);
    let eruptionRadius = Bird.PHOENIX_GROUND_ERUPTION_RADIUS * (bird.phoenixLavaUltimate ? 1.18 : 1.0) * bird.sizeMultiplier;
    let eruptionHeight = Bird.PHOENIX_GROUND_ERUPTION_HEIGHT * (bird.phoenixLavaUltimate ? 1.2 : 1.0) * bird.sizeMultiplier;
    let activeHeight = eruptionHeight * (0.7 + 0.3 * Math.sin(phase * Math.PI));
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex === bird.playerIndex) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.phoenixLavaHitCooldown.length) { continue; }
      if (bird.phoenixLavaHitCooldown[other.playerIndex]) { continue; }
      let dxFromCenter = other.bodyCenterX() - bird.phoenixLavaX;
      let absDx = Math.abs(dxFromCenter);
      if (absDx > eruptionRadius + other.combatHalfWidth()) { continue; }
      if (other.bodyBottomY() < bird.phoenixLavaY - activeHeight) { continue; }
      if (other.bodyCenterY() > bird.phoenixLavaY + 26.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let dmg = bird.phoenixLavaUltimate ? 9 : 7;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
      let launchDir = dxFromCenter >= 0.0 ? 1.0 : -1.0;
      other.vx += launchDir * (bird.phoenixLavaUltimate ? 3.4 : 2.6);
      other.vy -= bird.phoenixLavaUltimate ? 12.4 : 10.4;
      bird.phoenixLavaHitCooldown[other.playerIndex] = true;
      for (let i = 0; i < (bird.phoenixLavaUltimate ? 14 : 10); i++) {
        let sparkX = bird.phoenixLavaX + (bird.game.nextParticleRandom() - 0.5) * eruptionRadius * 1.25;
        let spark = i % 2 === 0 ? (bird.phoenixLavaUltimate ? Color.web("#FFD180") : Color.GOLD) : Color.web("#FF7043");
        bird.game.particles.push(new Particle(sparkX, bird.phoenixLavaY - bird.game.nextParticleRandom() * 26.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * (bird.phoenixLavaUltimate ? 3.0 : 2.2), -5.2 - bird.game.nextParticleRandom() * 6.4, spark.deriveColor(0, 1, 1, 0.86)));
      }
    }
    let plumeCount = bird.phoenixLavaUltimate ? 10 : 8;
    for (let i = 0; i < plumeCount; i++) {
      let offset = (bird.game.nextParticleRandom() - 0.5) * eruptionRadius * 1.35;
      let lift = activeHeight * (0.36 + bird.game.nextParticleRandom() * 0.44);
      let flame = i % 2 === 0 ? (bird.phoenixLavaUltimate ? Color.web("#FFD180") : Color.GOLD) : (bird.phoenixLavaUltimate ? Color.web("#FF7043") : Color.web("#FF9800"));
      bird.game.particles.push(new Particle(bird.phoenixLavaX + offset, bird.phoenixLavaY - bird.game.nextParticleRandom() * 12.0 * bird.sizeMultiplier, offset * 0.018 + (bird.game.nextParticleRandom() - 0.5) * 0.9, -3.6 - bird.game.nextParticleRandom() * 4.8 - lift * 0.022, flame.deriveColor(0, 1, 1, 0.8)));
    }
  }
  static spawnImpactBurst(bird, burstX, burstY, particleCount, core, outer) {
    for (let i = 0; i < particleCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2;
      let speed = 2.4 + bird.game.nextParticleRandom() * 5.8;
      let c = bird.game.nextParticleRandom() < 0.4 ? core : outer;
      bird.game.particles.push(new Particle(burstX, burstY, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.8, c.deriveColor(0, 1, 1, 0.88)));
    }
  }
}

export class PigeonSpecials {
  static SKYWARD_SEED_WAVE_MOVE = "Pigeon Skyward Seed Wave";
  static use(bird, ultimate) {
    switch (bird.selectPigeonSpecialVariant()) {
      case 'NEUTRAL': {
        PigeonSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        PigeonSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        PigeonSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        PigeonSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.pigeonFeatherCharging = true;
    bird.pigeonFeatherChargeFrames = 0;
    bird.pigeonFeatherBurstChargeFrames = 0;
    bird.pigeonFeatherBurstTimer = 0;
    bird.pigeonFeatherBurstUltimate = ultimate;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    bird.vx *= 0.68;
  }
  static neutralReachForCharge(chargeFrames) {
    let ratio = PigeonSpecials.neutralChargeRatio(chargeFrames);
    return Bird.PIGEON_NEUTRAL_MIN_REACH + (Bird.PIGEON_NEUTRAL_MAX_REACH - Bird.PIGEON_NEUTRAL_MIN_REACH) * ratio;
  }
  static neutralChargeRatio(chargeFrames) {
    return clamp(chargeFrames / Bird.PIGEON_NEUTRAL_MAX_CHARGE_FRAMES, 0.0, 1.0);
  }
  static handleNeutralCharge(bird) {
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.facingRight = inputDir > 0;
    }
    bird.vx *= bird.isOnGround() ? 0.62 : 0.86;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    if (bird.specialHeld() && bird.pigeonFeatherChargeFrames < Bird.PIGEON_NEUTRAL_MAX_CHARGE_FRAMES) {
      bird.pigeonFeatherChargeFrames++;
      if ((bird.pigeonFeatherChargeFrames % 8) === 0) {
        PigeonSpecials.emitNeutralChargeParticle(bird);
      }
      if (bird.pigeonFeatherChargeFrames < Bird.PIGEON_NEUTRAL_MAX_CHARGE_FRAMES) {
        return;
      }
    }
    PigeonSpecials.releaseNeutral(bird);
  }
  static releaseNeutral(bird) {
    let dir = bird.facingDirection();
    let heldFrames = clamp(bird.pigeonFeatherChargeFrames, 0, Bird.PIGEON_NEUTRAL_MAX_CHARGE_FRAMES);
    let chargeRatio = PigeonSpecials.neutralChargeRatio(heldFrames);
    let reach = PigeonSpecials.neutralReachForCharge(heldFrames) * bird.sizeMultiplier;
    bird.pigeonFeatherCharging = false;
    bird.pigeonFeatherChargeFrames = 0;
    bird.pigeonFeatherBurstChargeFrames = heldFrames;
    bird.pigeonFeatherBurstTimer = Bird.PIGEON_NEUTRAL_BURST_FRAMES;
    bird.specialCooldown = Bird.PIGEON_NEUTRAL_COOLDOWN_FRAMES + (bird.pigeonFeatherBurstUltimate ? 6 : 0);
    bird.specialMaxCooldown = bird.specialCooldown;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.pigeonFeatherBurstTimer));
    bird.vx *= 0.38;
    bird.game.match.sounds.playPigeonFeatherBurstSfx(bird.pigeonFeatherBurstUltimate);
    let centerX = bird.bodyCenterX() + dir * bird.bodyWidth() * 0.42;
    let centerY = bird.bodyCenterY() - 2.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let forwardDistance = dx * dir;
      if (forwardDistance < -other.combatHalfWidth() * 0.2) { continue; }
      if (forwardDistance > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > (24.0 + chargeRatio * 7.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let dmg = (bird.pigeonFeatherBurstUltimate ? 6 : 4) + Math.trunc(Math.round(chargeRatio * 5.0));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      let isKill = other.health <= 0 && oldHealth > 0;
      if (isKill) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchX = dir * ((bird.pigeonFeatherBurstUltimate ? 5.8 : 4.6) + chargeRatio * 4.2);
      let launchY = -((bird.pigeonFeatherBurstUltimate ? 3.8 : 2.9) + chargeRatio * 2.7);
      other.vx += launchX;
      other.vy += launchY;
      PigeonSpecials.emitSpecialImpact(bird, other, launchX, launchY, dealt, isKill, "Pigeon Long Peck");
    }
    let particleCount = bird.scaledParticleCount(10 + Math.trunc(Math.round(chargeRatio * 12.0)));
    for (let i = 0; i < particleCount; i++) {
      let progress = bird.game.nextParticleRandom();
      let lateral = (bird.game.nextParticleRandom() - 0.5) * (14.0 + chargeRatio * 18.0);
      bird.game.particles.push(new Particle(centerX + dir * reach * progress, centerY + lateral * bird.sizeMultiplier, dir * (3.5 + bird.game.nextParticleRandom() * (4.0 + chargeRatio * 4.0)), (bird.game.nextParticleRandom() - 0.5) * 2.4, (bird.pigeonFeatherBurstUltimate ? Color.GOLD : Color.WHITE).deriveColor(0, 1, 1, 0.82)));
    }
  }
  static emitNeutralChargeParticle(bird) {
    let ratio = PigeonSpecials.neutralChargeRatio(bird.pigeonFeatherChargeFrames);
    let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
    let radius = (20.0 + ratio * 22.0) * bird.sizeMultiplier;
    bird.game.particles.push(new Particle(bird.bodyCenterX() + bird.facingDirection() * bird.bodyWidth() * 0.34 + Math.cos(angle) * radius, bird.bodyCenterY() + Math.sin(angle) * radius, -Math.cos(angle) * (0.8 + ratio * 1.4), -Math.sin(angle) * (0.8 + ratio * 1.4), (bird.pigeonFeatherBurstUltimate ? Color.GOLD : Color.web("#FFF59D")).deriveColor(0, 1, 1, 0.76)));
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.pigeonRushGrounded = bird.isOnGround();
    bird.pigeonRushUltimate = ultimate;
    bird.pigeonRushTimer = bird.pigeonRushGrounded ? Bird.PIGEON_RUSH_GROUND_FRAMES : Bird.PIGEON_RUSH_AIR_FRAMES;
    Arrays.fill(bird.pigeonRushHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.pigeonRushTimer));
    bird.vx = dir * PigeonSpecials.rushSpeed(bird);
    bird.game.match.sounds.playPigeonRushSfx(ultimate);
    if (!bird.pigeonRushGrounded) {
      bird.vy = Math.min(bird.vy, ultimate ? 0.8 : 1.4);
    } else {
      bird.vy = Math.min(bird.vy, 0.0);
    }
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
  }
  static up(bird, ultimate) {
    if (bird.pigeonUpSpecialUsed) {
      return;
    }
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    } else {
      dir = bird.facingDirection();
    }
    bird.pigeonUpSpecialUsed = true;
    bird.pigeonFlutterUltimate = ultimate;
    bird.pigeonFlutterTimer = ultimate ? Bird.PIGEON_FLUTTER_ULTIMATE_FRAMES : Bird.PIGEON_FLUTTER_FRAMES;
    Arrays.fill(bird.pigeonFlutterHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.pigeonFlutterTimer));
    bird.canDoubleJump = false;
    bird.vx = dir * (ultimate ? 3.2 : 2.2);
    bird.vy = ultimate ? -16.4 : -14.6;
    bird.game.match.sounds.playPigeonFlutterSfx(ultimate);
  }
  static down(bird, ultimate) {
    bird.pigeonScavengeAirborne = !bird.isOnGround();
    bird.pigeonScavengeUltimate = ultimate;
    bird.pigeonScavengeResolved = false;
    bird.pigeonScavengeHoldFrames = 0;
    Arrays.fill(bird.pigeonScavengeHitCooldown, 0);
    bird.pigeonScavengeTimer = Bird.PIGEON_SCAVENGE_MAX_HOLD_FRAMES + Bird.PIGEON_SCAVENGE_RELEASE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.pigeonScavengeTimer));
    bird.vx *= bird.pigeonScavengeAirborne ? 0.62 : 0.18;
    bird.game.match.sounds.playPigeonScavengeSfx(bird.pigeonScavengeAirborne, ultimate);
    if (bird.pigeonScavengeAirborne) {
      bird.vy = Math.max(bird.vy, ultimate ? 7.5 : 6.5);
    } else {
      bird.vy = Math.min(bird.vy, 0.0);
    }
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
  }
  static handleState(bird) {
    let realPigeon = bird.type === 'PIGEON';
    let copiedPigeon = bird.mockingbirdCopiedNeutralFrom('PIGEON');
    if (!realPigeon && !copiedPigeon) {
      return;
    }
    if (bird.stunTime > 0.0) {
      PigeonSpecials.reset(bird);
      if (copiedPigeon) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
    } else {
      if (bird.pigeonFeatherCharging) {
        PigeonSpecials.handleNeutralCharge(bird);
      }
      if (bird.pigeonRushTimer > 0) {
        PigeonSpecials.handleRush(bird);
      }
      if (bird.pigeonFlutterTimer > 0) {
        PigeonSpecials.handleFlutter(bird);
      }
      if (bird.pigeonScavengeTimer > 0) {
        PigeonSpecials.handleScavenge(bird);
      }
    }
    if (realPigeon && bird.pigeonCoronationActive) {
      PigeonSpecials.handleCoronation(bird);
    }
  }
  static active(bird) {
    return bird.pigeonFeatherCharging || bird.pigeonFeatherBurstTimer > 0 || bird.pigeonRushTimer > 0 || bird.pigeonFlutterTimer > 0 || bird.pigeonScavengeTimer > 0;
  }
  static startSeedWave(bird) {
    PigeonSpecials.reset(bird);
    bird.pigeonCoronationActive = true;
    bird.pigeonCoronationTimer = Bird.PIGEON_SEED_WAVE_FRAMES;
    bird.pigeonCoronationX = bird.bodyCenterX();
    bird.pigeonCoronationY = bird.bodyCenterY();
    bird.pigeonCoronationFinalResolved = false;
    bird.pigeonCoronationStayedInside = false;
    Arrays.fill(bird.pigeonCoronationTickCooldown, 0);
    Arrays.fill(bird.pigeonCoronationFinalHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.PIGEON_SEED_WAVE_FRAMES));
    bird.vx *= 0.18;
    bird.vy = Math.min(bird.vy, -17.5);
    bird.canDoubleJump = false;
    bird.pigeonUpSpecialUsed = true;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
    bird.game.match.addToKillFeed(bird.shortName() + " unleashed the SKYWARD SEED WAVE!");
    bird.game.match.sounds.playPigeonCoronationSfx();
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 16.0);
    for (let i = 0; i < bird.scaledParticleCount(48); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 4.0 + bird.game.nextParticleRandom() * 10.0;
      bird.game.particles.push(new Particle(bird.pigeonCoronationX + Math.cos(angle) * (12.0 + bird.game.nextParticleRandom() * 42.0), bird.pigeonCoronationY + Math.sin(angle) * (12.0 + bird.game.nextParticleRandom() * 42.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 4.0, (bird.game.nextParticleRandom() < 0.72 ? Color.web("#F4C76B") : Color.web("#FFF3C4")).deriveColor(0, 1, 1, 0.9)));
    }
  }
  static reset(bird) {
    bird.pigeonFeatherBurstTimer = 0;
    bird.pigeonFeatherCharging = false;
    bird.pigeonFeatherChargeFrames = 0;
    bird.pigeonFeatherBurstChargeFrames = 0;
    bird.pigeonFeatherBurstUltimate = false;
    bird.pigeonRushTimer = 0;
    bird.pigeonRushGrounded = false;
    bird.pigeonRushUltimate = false;
    Arrays.fill(bird.pigeonRushHit, false);
    bird.pigeonFlutterTimer = 0;
    bird.pigeonFlutterUltimate = false;
    Arrays.fill(bird.pigeonFlutterHit, false);
    bird.pigeonScavengeTimer = 0;
    bird.pigeonScavengeHoldFrames = 0;
    bird.pigeonScavengeAirborne = false;
    bird.pigeonScavengeUltimate = false;
    bird.pigeonScavengeResolved = false;
    Arrays.fill(bird.pigeonScavengeHitCooldown, 0);
  }
  static resetCoronation(bird) {
    bird.pigeonCoronationActive = false;
    bird.pigeonCoronationTimer = 0;
    bird.pigeonCoronationX = 0.0;
    bird.pigeonCoronationY = 0.0;
    bird.pigeonCoronationFinalResolved = false;
    bird.pigeonCoronationStayedInside = false;
    Arrays.fill(bird.pigeonCoronationTickCooldown, 0);
    Arrays.fill(bird.pigeonCoronationFinalHit, false);
  }
  static handleRush(bird) {
    let dir = bird.facingDirection();
    let speed = PigeonSpecials.rushSpeed(bird);
    bird.vx = dir * speed;
    if (!bird.pigeonRushGrounded) {
      bird.vy = Math.min(bird.vy, bird.pigeonRushUltimate ? 1.4 : 1.9);
    } else {
      bird.vy = Math.min(bird.vy, 0.0);
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.pigeonRushHit.length) { continue; }
      if (bird.pigeonRushHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      if (dir > 0 && dx < -other.combatHalfWidth() * 0.35) { continue; }
      if (dir < 0 && dx > other.combatHalfWidth() * 0.35) { continue; }
      if (Math.abs(dx) > 108 + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 82 + other.combatHalfHeight()) { continue; }
      let dmg = PigeonSpecials.rushDamage(bird);
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      let isKill = other.health <= 0 && oldHealth > 0;
      if (isKill) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchX = dir * PigeonSpecials.rushHorizontalLaunch(bird);
      let launchY = -PigeonSpecials.rushVerticalLaunch(bird);
      other.vx += launchX;
      other.vy += launchY;
      bird.pigeonRushHit[other.playerIndex] = true;
      PigeonSpecials.emitSpecialImpact(bird, other, launchX, launchY, dealt, isKill, "Pigeon Street Rush");
      for (let i = 0; i < 14; i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2;
        bird.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(angle) * (4 + bird.game.nextParticleRandom() * 6), Math.sin(angle) * (4 + bird.game.nextParticleRandom() * 6) - 2.8, bird.pigeonRushUltimate ? Color.GOLD.deriveColor(0, 1, 1, 0.82) : Color.web("#CFD8DC").deriveColor(0, 1, 1, 0.78)));
      }
    }
    for (let i = 0; i < 3; i++) {
      bird.game.particles.push(new Particle(bird.x + bird.bodyWidth() * (dir > 0 ? 0.2 : 0.8), bird.y + bird.bodyHeight() * 0.78 + (bird.game.nextParticleRandom() - 0.5) * 10, -dir * (1.6 + bird.game.nextParticleRandom() * 2.4), -1.4 - bird.game.nextParticleRandom() * 1.8, bird.pigeonRushUltimate ? Color.GOLD.deriveColor(0, 1, 1, 0.8) : Color.LIGHTGRAY.deriveColor(0, 1, 1, 0.62)));
    }
  }
  static handleFlutter(bird) {
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.facingRight = inputDir > 0;
    }
    let steer = inputDir * (bird.pigeonFlutterUltimate ? 0.9 : 0.72);
    let maxHorizontal = bird.pigeonFlutterUltimate ? 6.6 : 5.2;
    bird.vx = clamp(bird.vx * 0.84 + steer, -maxHorizontal, maxHorizontal);
    let lift = bird.pigeonFlutterTimer > (bird.pigeonFlutterUltimate ? 8 : 6) ? (bird.pigeonFlutterUltimate ? -12.8 : -10.9) : (bird.pigeonFlutterUltimate ? -9.5 : -8.0);
    bird.vy = Math.min(bird.vy, lift);
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.pigeonFlutterHit.length) { continue; }
      if (bird.pigeonFlutterHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - (bird.bodyCenterY() - bird.bodyHeight() * 0.1);
      if (Math.abs(dx) > 86 + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 100 + other.combatHalfHeight()) { continue; }
      let dmg = bird.pigeonFlutterUltimate ? 9 : 6;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      let isKill = other.health <= 0 && oldHealth > 0;
      if (isKill) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchDir = dx === 0.0 ? bird.facingDirection() : Math.sign(dx);
      let launchX = launchDir * (bird.pigeonFlutterUltimate ? 7.2 : 5.6);
      let launchY = -(bird.pigeonFlutterUltimate ? 10.6 : 8.2);
      other.vx += launchX;
      other.vy += launchY;
      bird.pigeonFlutterHit[other.playerIndex] = true;
      PigeonSpecials.emitSpecialImpact(bird, other, launchX, launchY, dealt, isKill, "Pigeon Fire-Escape Flutter");
    }
    for (let i = 0; i < 4; i++) {
      let angle = -Math.PI / 2 + (bird.game.nextParticleRandom() - 0.5) * 1.4;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 26, bird.bodyCenterY() + 18 + (bird.game.nextParticleRandom() - 0.5) * 18, Math.cos(angle) * (2.4 + bird.game.nextParticleRandom() * 3.2), Math.sin(angle) * (3.0 + bird.game.nextParticleRandom() * 5.0), bird.pigeonFlutterUltimate ? Color.GOLD.deriveColor(0, 1, 1, 0.85) : Color.web("#E3F2FD").deriveColor(0, 1, 1, 0.76)));
    }
  }
  static handleScavenge(bird) {
    for (let i = 0; i < bird.pigeonScavengeHitCooldown.length; i++) {
      bird.pigeonScavengeHitCooldown[i] = Math.max(0, bird.pigeonScavengeHitCooldown[i] - 1);
    }
    let holding = bird.specialHeld() && bird.pigeonScavengeHoldFrames < Bird.PIGEON_SCAVENGE_MAX_HOLD_FRAMES && bird.pigeonScavengeTimer >= Bird.PIGEON_SCAVENGE_RELEASE_FRAMES;
    if (holding) {
      bird.pigeonScavengeHoldFrames++;
    } else {
      bird.pigeonScavengeTimer = Math.min(bird.pigeonScavengeTimer, Bird.PIGEON_SCAVENGE_RELEASE_FRAMES);
      bird.attackAnimationTimer = Math.min(bird.attackAnimationTimer, poseFrames(bird, Bird.PIGEON_SCAVENGE_RELEASE_FRAMES, 'min'));
    }
    if (bird.pigeonScavengeAirborne && bird.isOnGround()) {
      bird.pigeonScavengeAirborne = false;
      bird.pigeonScavengeResolved = true;
      Arrays.fill(bird.pigeonScavengeHitCooldown, 0);
      PigeonSpecials.emitDrillLandingParticles(bird);
    }
    if (!bird.pigeonScavengeAirborne && !bird.isOnGround()) {
      PigeonSpecials.reset(bird);
      return;
    }
    if (bird.pigeonScavengeAirborne) {
      let inputDir = bird.horizontalInputDirection();
      bird.vx = clamp(bird.vx * 0.88 + inputDir * 0.42, -5.8, 5.8);
      if (holding) {
        let drillSpeed = bird.pigeonScavengeUltimate ? 19.5 : 17.5;
        bird.vy = Math.min(drillSpeed, Math.max(bird.vy + 1.15, bird.pigeonScavengeUltimate ? 8.0 : 7.0));
        PigeonSpecials.resolveAerialDrillHits(bird);
        PigeonSpecials.emitAerialDrillParticles(bird);
      } else {
        bird.vy = Math.min(bird.vy, bird.pigeonScavengeUltimate ? 13.0 : 11.5);
      }
    } else {
      bird.vx *= 0.08;
      bird.vy = Math.min(bird.vy, 0.0);
      if (holding) {
        PigeonSpecials.resolveGroundCrackHits(bird);
        if ((bird.pigeonScavengeHoldFrames % 3) === 0) {
          PigeonSpecials.emitGroundCrackParticles(bird);
        }
      }
    }
  }
  static groundCrackReachForHold(holdFrames) {
    let progress = clamp(holdFrames / Bird.PIGEON_SCAVENGE_MAX_HOLD_FRAMES, 0.0, 1.0);
    return 70.0 + (Bird.PIGEON_SCAVENGE_GROUND_MAX_REACH - 70.0) * progress;
  }
  static resolveAerialDrillHits(bird) {
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyBottomY() + 22.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || PigeonSpecials.hitOnCooldown(bird, other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > 50.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 62.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let launchDir = Math.abs(dx) < 0.001 ? bird.facingDirection() : Math.sign(dx);
      let launchX = launchDir * (bird.pigeonScavengeUltimate ? 1.8 : 1.25);
      let launchY = bird.pigeonScavengeUltimate ? 5.4 : 4.2;
      if (PigeonSpecials.applyScavengeHit(bird, other, bird.pigeonScavengeUltimate ? 3 : 2, launchX, launchY, true, "Pigeon Rooftop Drill")) {
        PigeonSpecials.setHitCooldown(bird, other, Bird.PIGEON_SCAVENGE_AIR_HIT_INTERVAL);
      }
    }
  }
  static resolveGroundCrackHits(bird) {
    let centerX = bird.bodyCenterX();
    let groundY = bird.bodyBottomY();
    let reach = PigeonSpecials.groundCrackReachForHold(bird.pigeonScavengeHoldFrames) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || PigeonSpecials.hitOnCooldown(bird, other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      if (Math.abs(dx) > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyBottomY() - groundY) > 32.0 * bird.sizeMultiplier + other.combatHalfHeight() * 0.35) {
        continue;
      }
      let launchDir = Math.abs(dx) < 0.001 ? bird.facingDirection() : Math.sign(dx);
      let launchX = launchDir * (bird.pigeonScavengeUltimate ? 3.6 : 2.7);
      let launchY = -(bird.pigeonScavengeUltimate ? 4.8 : 3.6);
      if (PigeonSpecials.applyScavengeHit(bird, other, bird.pigeonScavengeUltimate ? 4 : 2, launchX, launchY, false, "Pigeon Fault Line")) {
        PigeonSpecials.setHitCooldown(bird, other, Bird.PIGEON_SCAVENGE_GROUND_HIT_INTERVAL);
      }
    }
  }
  static applyScavengeHit(bird, other, damage, launchX, launchY, forceDownward, moveName) {
    let oldHealth = other.health;
    let dealt = Math.trunc(bird.applyDamageTo(other, damage));
    if (dealt <= 0) { return false; }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    let isKill = other.health <= 0 && oldHealth > 0;
    if (isKill) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    other.vx += launchX;
    if (forceDownward) {
      other.vy = Math.max(other.vy, launchY);
    } else {
      other.vy += launchY;
    }
    PigeonSpecials.emitSpecialImpact(bird, other, launchX, launchY, dealt, isKill, moveName);
    return true;
  }
  static hitOnCooldown(bird, other) {
    let index = other.playerIndex;
    return index >= 0 && index < bird.pigeonScavengeHitCooldown.length && bird.pigeonScavengeHitCooldown[index] > 0;
  }
  static setHitCooldown(bird, other, frames) {
    let index = other.playerIndex;
    if (index >= 0 && index < bird.pigeonScavengeHitCooldown.length) {
      bird.pigeonScavengeHitCooldown[index] = frames;
    }
  }
  static emitAerialDrillParticles(bird) {
    for (let i = 0; i < 2; i++) {
      let angle = bird.pigeonScavengeHoldFrames * 0.72 + i * Math.PI;
      let radius = (12.0 + bird.game.nextParticleRandom() * 10.0) * bird.sizeMultiplier;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * radius, bird.bodyBottomY() + 12.0 * bird.sizeMultiplier + Math.sin(angle) * radius * 0.35, Math.cos(angle) * 1.8, -1.0 - bird.game.nextParticleRandom() * 1.6, (bird.pigeonScavengeUltimate ? Color.GOLD : Color.web("#D7CCC8")).deriveColor(0, 1, 1, 0.78)));
    }
  }
  static emitGroundCrackParticles(bird) {
    let reach = PigeonSpecials.groundCrackReachForHold(bird.pigeonScavengeHoldFrames) * bird.sizeMultiplier;
    for (let side of [-1, 1]) {
      let distance = reach * (0.48 + bird.game.nextParticleRandom() * 0.48);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + side * distance, bird.bodyBottomY() - 5.0 * bird.sizeMultiplier, side * (0.7 + bird.game.nextParticleRandom() * 1.3), -1.5 - bird.game.nextParticleRandom() * 2.0, (bird.pigeonScavengeUltimate ? Color.GOLD : Color.web("#8D6E63")).deriveColor(0, 1, 1, 0.76)));
    }
  }
  static emitDrillLandingParticles(bird) {
    for (let i = 0; i < bird.scaledParticleCount(18); i++) {
      let direction = bird.game.nextParticleRandom() < 0.5 ? -1.0 : 1.0;
      let speed = 1.5 + bird.game.nextParticleRandom() * 4.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + direction * bird.game.nextParticleRandom() * 22.0, bird.bodyBottomY() - 6.0, direction * speed, -1.2 - bird.game.nextParticleRandom() * 3.2, (bird.pigeonScavengeUltimate ? Color.GOLD : Color.web("#A1887F")).deriveColor(0, 1, 1, 0.82)));
    }
  }
  static handleCoronation(bird) {
    if (bird.health <= 0) {
      PigeonSpecials.resetCoronation(bird);
      return;
    }
    if (bird.pigeonCoronationTimer <= 0) {
      bird.pigeonCoronationFinalResolved = true;
      PigeonSpecials.resetCoronation(bird);
      return;
    }
    let elapsed = Bird.PIGEON_SEED_WAVE_FRAMES - bird.pigeonCoronationTimer;
    let rawProgress = clamp(elapsed / Bird.PIGEON_SEED_WAVE_FRAMES, 0.0, 1.0);
    let waveProgress = rawProgress * rawProgress * (3.0 - 2.0 * rawProgress);
    let radius = Bird.PIGEON_SEED_WAVE_START_RADIUS + (Bird.PIGEON_SEED_WAVE_MAX_RADIUS - Bird.PIGEON_SEED_WAVE_START_RADIUS) * waveProgress;
    if (elapsed < Bird.PIGEON_SEED_WAVE_ASCENT_FRAMES) {
      let ascentProgress = elapsed / Bird.PIGEON_SEED_WAVE_ASCENT_FRAMES;
      let ascentSpeed = -15.5 + 8.0 * ascentProgress;
      bird.vy = Math.min(bird.vy, ascentSpeed);
      bird.vx *= 0.82;
      bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 3));
    } else {
      bird.vx *= 0.92;
    }
    for (let i = 0; i < bird.scaledParticleCount(3); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let shellRadius = radius * (0.93 + bird.game.nextParticleRandom() * 0.13);
      let seedX = bird.pigeonCoronationX + Math.cos(angle) * shellRadius;
      let seedY = bird.pigeonCoronationY + Math.sin(angle) * shellRadius * Bird.PIGEON_SEED_WAVE_VERTICAL_SCALE;
      let speed = 2.8 + bird.game.nextParticleRandom() * 5.4;
      bird.game.particles.push(new Particle(seedX, seedY, Math.cos(angle) * speed, Math.sin(angle) * speed * 0.45 - 1.8, (i % 3 === 0 ? Color.web("#FFF8DC") : Color.web("#D9A441")).deriveColor(0, 1, 1, 0.82)));
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let targetIndex = other.playerIndex;
      if (targetIndex < 0 || targetIndex >= bird.pigeonCoronationFinalHit.length) { continue; }
      if (bird.pigeonCoronationFinalHit[targetIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.pigeonCoronationX;
      let dy = other.bodyCenterY() - bird.pigeonCoronationY;
      let waveDistance = Math.hypot(dx, dy / Bird.PIGEON_SEED_WAVE_VERTICAL_SCALE);
      if (waveDistance > radius + other.combatRadius()) { continue; }
      let oldHealth = other.health;
      let dealt = bird.applyTrackedSpecialDamageWithoutImpact(other, Bird.PIGEON_SEED_WAVE_DAMAGE);
      if (dealt <= 0) { continue; }
      bird.pigeonCoronationFinalHit[targetIndex] = true;
      let launchDir = Math.abs(dx) < 0.001 ? bird.facingDirection() : Math.sign(dx);
      let distanceRatio = clamp(waveDistance / Bird.PIGEON_SEED_WAVE_MAX_RADIUS, 0.0, 1.0);
      let launchX = launchDir * (13.5 + distanceRatio * 4.5);
      let launchY = -(15.5 + (1.0 - distanceRatio) * 3.0);
      other.vx += launchX;
      other.vy += launchY;
      other.applyStun(20);
      let isKill = other.health <= 0 && oldHealth > 0;
      bird.game.match.sounds.impact(launchX, launchY, dealt, isKill);
      PigeonSpecials.emitCoronationHitParticles(bird, other, 22, Color.web("#FFD166"));
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 14.0);
    }
  }
  static emitCoronationHitParticles(bird, other, requested, color) {
    for (let i = 0; i < bird.scaledParticleCount(requested); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.0 + bird.game.nextParticleRandom() * 5.5;
      bird.game.particles.push(new Particle(other.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * other.bodyWidth() * 0.5, other.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * other.bodyHeight() * 0.5, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.4, color.deriveColor(0, 1, 1, 0.76)));
    }
  }
  static emitSpecialImpact(bird, other, launchX, launchY, dealt, isKill, moveName) {
    bird.game.match.sounds.impact(launchX, launchY, dealt, isKill);
    if (dealt < 8) {
      bird.game.match.sounds.playPigeonLightImpactSfx(dealt);
    }
  }
  static rushSpeed(bird) {
    if (bird.pigeonRushGrounded) {
      return bird.pigeonRushUltimate ? 22.0 : 20.0;
    }
    return bird.pigeonRushUltimate ? 19.4 : 17.8;
  }
  static rushDamage(bird) {
    return bird.pigeonRushUltimate ? 6 : 3;
  }
  static rushHorizontalLaunch(bird) {
    return bird.pigeonRushUltimate ? 9.0 : 7.0;
  }
  static rushVerticalLaunch(bird) {
    return bird.pigeonRushUltimate ? 11.8 : 9.2;
  }
}

export class PterodactylSpecials {
  static IDLE = 0;
  static GUST = 1;
  static LUNGE = 2;
  static UPDRAFT = 3;
  static WINDUP = 4;
  static DIVE = 5;
  static CARRY = 6;
  static SLAM = 7;
  static RECOVERY = 8;
  static EXTINCTION_DIVE = "Pterodactyl Extinction Dive";
  static active(bird) {
    return bird.pterodactyl.phase !== PterodactylSpecials.IDLE;
  }
  static carrying(bird) {
    return bird.type === 'PTERODACTYL' && (bird.pterodactyl.phase === PterodactylSpecials.CARRY || bird.pterodactyl.phase === PterodactylSpecials.SLAM);
  }
  static canStart(bird) {
    if (!bird.pterodactylCanAct() || PterodactylSpecials.active(bird)) { return false; }
    let input = bird.selectDirectionalSpecialInput();
    if (input === 'NEUTRAL' && bird.isUltimateReady()) { return true; }
    return bird.pterodactyl.cooldowns[ordinal(input)] <= 0 && (input !== 'UP' || !bird.pterodactyl.upUsed);
  }
  static cooldowns(bird, ticks) {
    if (bird.type !== 'PTERODACTYL') { return; }
    for (let i = 0; i < 4; i++) { bird.pterodactyl.cooldowns[i] = Math.max(0, bird.pterodactyl.cooldowns[i] - ticks); }
    if (bird.isOnGround()) { bird.pterodactyl.upUsed = false; }
  }
  static use(bird, ultimate) {
    let state = bird.pterodactyl;
    let input = bird.selectDirectionalSpecialInput();
    state.direction = bird.horizontalInputDirection();
    if (state.direction === 0) { state.direction = bird.facingDirection(); }
    bird.facingRight = state.direction > 0;
    state.ultimate = ultimate;
    state.elapsed = 0;
    state.hitMask = 0;
    state.groundLaunch = bird.isOnGround();
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.isBlocking = false;
    if (ultimate) {
      state.phase = PterodactylSpecials.WINDUP;
    } else {
      state.phase = (() => { switch (input) {
        case 'NEUTRAL': {
          return PterodactylSpecials.GUST;
        }
        case 'SIDE': {
          return PterodactylSpecials.LUNGE;
        }
        case 'UP': {
          return PterodactylSpecials.UPDRAFT;
        }
        case 'DOWN': {
          return PterodactylSpecials.WINDUP;
        }
      } })();
      state.cooldowns[ordinal(input)] = (() => { switch (input) {
        case 'NEUTRAL': {
          return 70;
        }
        case 'SIDE': {
          return 80;
        }
        case 'UP': {
          return 48;
        }
        case 'DOWN': {
          return 125;
        }
      } })();
      if (input === 'UP') { state.upUsed = true; }
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    if (state.phase === PterodactylSpecials.WINDUP && bird.isOnGround()) { bird.vy = -10; }
  }
  static reset(bird, full) {
    if (PterodactylSpecials.carrying(bird)) { bird.pterodactylRelease(false, false); }
    let state = bird.pterodactyl;
    state.phase = PterodactylSpecials.IDLE;
    state.elapsed = 0;
    state.hitMask = 0;
    state.ultimate = false;
    state.groundLaunch = false;
    state.carryStartY = 0;
    if (full) {
      state.upUsed = false;
      Arrays.fill(state.cooldowns, 0);
    }
  }
  static recover(bird) {
    bird.pterodactyl.phase = PterodactylSpecials.RECOVERY;
    bird.pterodactyl.elapsed = 0;
    bird.pterodactyl.ultimate = false;
  }
  static tick(bird, specialHeld) {
    if ((bird.type !== 'PTERODACTYL' && !bird.mockingbirdCopiedNeutralFrom('PTERODACTYL')) || !PterodactylSpecials.active(bird)) { return; }
    let state = bird.pterodactyl;
    if (bird.health <= 0 || bird.stunTime > 0) {
      PterodactylSpecials.reset(bird, false);
      return;
    }
    state.elapsed++;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    switch (state.phase) {
      case PterodactylSpecials.GUST: {
        {
          bird.vx *= 0.8;
          if (state.elapsed === 8) { PterodactylSpecials.hitArea(bird, 240, 84, 6, 17, -4, 11); }
          if (state.elapsed >= 23) { PterodactylSpecials.recover(bird); }
        }
        break;
      }
      case PterodactylSpecials.LUNGE: {
        {
          bird.vx = state.elapsed <= 6 ? 0 : state.direction * 15;
          bird.vy *= 0.75;
          if (state.elapsed > 6) { PterodactylSpecials.hitArea(bird, 120, 54, 12, 14, -7, 15); }
          if (state.elapsed >= 18) { PterodactylSpecials.recover(bird); }
        }
        break;
      }
      case PterodactylSpecials.UPDRAFT: {
        {
          bird.vy = state.elapsed <= 17 ? -15.0 : -4.0;
          bird.vx = state.direction * 3.5;
          PterodactylSpecials.hitArea(bird, 72, 94, 7, 5, -13, 12);
          if (state.elapsed >= 23) { PterodactylSpecials.recover(bird); }
        }
        break;
      }
      case PterodactylSpecials.WINDUP: {
        {
          bird.vx *= 0.75;
          bird.vy = state.groundLaunch ? -12 : -4;
          if (state.elapsed >= (state.ultimate ? 8 : 11)) {
            state.phase = PterodactylSpecials.DIVE;
            state.elapsed = 0;
          }
        }
        break;
      }
      case PterodactylSpecials.DIVE: {
        {
          bird.vx = state.direction * (state.ultimate ? 11 : 9);
          bird.vy = state.ultimate ? 20 : 16;
          if (state.elapsed >= 25) { PterodactylSpecials.recover(bird); }
        }
        break;
      }
      case PterodactylSpecials.CARRY: {
        {
          let victim = bird.pterodactylTarget();
          if (victim === null) {
            PterodactylSpecials.recover(bird);
            break;
          }
          bird.vy = bird.y > state.carryStartY - 175 ? -6.0 : 0;
          bird.vx = state.direction * 2.2;
          if (!bird.pterodactylAdvanceHold()) {
            PterodactylSpecials.recover(bird);
            break;
          }
          if (state.ultimate && state.elapsed >= 12) {
            state.phase = PterodactylSpecials.SLAM;
            state.elapsed = 0;
          } else { if (!state.ultimate && (state.elapsed >= 28 || (state.elapsed >= 6 && !specialHeld))) {
            bird.pterodactylRelease(true, false);
            PterodactylSpecials.recover(bird);
          } }
        }
        break;
      }
      case PterodactylSpecials.SLAM: {
        {
          if (bird.pterodactylTarget() === null || !bird.pterodactylAdvanceHold()) {
            PterodactylSpecials.recover(bird);
            break;
          }
          bird.vx = state.direction * 1.8;
          bird.vy = 26;
          if (state.elapsed >= 32) {
            bird.pterodactylRelease(false, false);
            PterodactylSpecials.recover(bird);
          }
        }
        break;
      }
      case PterodactylSpecials.RECOVERY: {
        {
          bird.vx *= 0.85;
          if (state.elapsed >= 14) { PterodactylSpecials.reset(bird, false); }
        }
        break;
      }
      default: {
        {}
        break;
      }
    }
  }
  static postMove(bird, previousX, previousY) {
    if (bird.type !== 'PTERODACTYL') { return; }
    let state = bird.pterodactyl;
    if (state.phase === PterodactylSpecials.DIVE) {
      let best = null;
      let bestDistance = Infinity;
      let dx = bird.x - previousX;
      let dy = bird.y - previousY;
      for (let target of bird.game.players) {
        if (!bird.pterodactylCanGrab(target)) { continue; }
        let rx = target.bodyCenterX() - (previousX + bird.bodyWidth() / 2);
        let ry = target.bodyCenterY() - (previousY + bird.bodyHeight() + 10);
        let length = dx * dx + dy * dy;
        let t = length > 0 ? clamp((rx * dx + ry * dy) / length, 0.0, 1.0) : 0;
        let distance = Math.hypot(rx - dx * t, ry - dy * t);
        if (distance <= 40 * bird.sizeMultiplier + Math.min(target.combatHalfWidth(), target.combatHalfHeight()) && distance < bestDistance) {
          best = target;
          bestDistance = distance;
        }
      }
      if (best !== null) {
        state.phase = PterodactylSpecials.CARRY;
        state.elapsed = 0;
        state.carryStartY = bird.y;
        bird.pterodactylGrab(best, state.ultimate ? 120 : 38);
        bird.vy = -6;
      } else { if (bird.isOnGround()) { PterodactylSpecials.recover(bird); } }
    } else { if (state.phase === PterodactylSpecials.SLAM && bird.isOnGround()) {
      bird.pterodactylRelease(true, true);
      PterodactylSpecials.recover(bird);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 8);
      bird.game.match.sounds.playHitSound(40);
    } }
  }
  static hitArea(bird, width, height, damage, launchX, launchY, stun) {
    let state = bird.pterodactyl;
    for (let target of bird.game.players) {
      if (target === null || !bird.canDamageTarget(target) || target === bird || target.health <= 0) { continue; }
      let mask = 1 << target.playerIndex;
      if ((state.hitMask & mask) !== 0) { continue; }
      let dx = (target.bodyCenterX() - bird.bodyCenterX()) * state.direction;
      if (dx < -20 || dx > width * bird.sizeMultiplier + target.combatHalfWidth() || Math.abs(target.bodyCenterY() - bird.bodyCenterY()) > height * bird.sizeMultiplier + target.combatHalfHeight()) { continue; }
      state.hitMask |= mask;
      if (bird.applyTrackedSpecialDamage(target, damage) <= 0) { continue; }
      target.vx += state.direction * launchX;
      target.vy = launchY;
      target.applyStun(stun);
    }
  }
  static copiedNeutral(bird) {
    let state = bird.pterodactyl;
    state.phase = PterodactylSpecials.GUST;
    state.elapsed = 0;
    state.direction = bird.facingDirection();
    state.hitMask = 0;
    state.ultimate = false;
    state.groundLaunch = false;
    bird.specialCooldown = bird.specialMaxCooldown = 70;
    bird.attackAnimationTimer = poseFrames(bird, 23, 'set');
  }
}

export class RaptorSpecials {
  static SKY_SOVEREIGN_MOVE = "Eagle Sky Sovereign";
  static TERMINAL_VELOCITY_MOVE = "Falcon Terminal Velocity";
  static use(bird, ultimate) {
    switch (bird.selectRaptorSpecialVariant()) {
      case 'NEUTRAL': {
        RaptorSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        RaptorSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        RaptorSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        {
          if (bird.type === 'EAGLE') {
            RaptorSpecials.eagleDive(bird, ultimate);
          } else {
            RaptorSpecials.falconDive(bird, ultimate);
          }
        }
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.raptorEggDirection = bird.facingDirection();
    bird.raptorEggCharging = true;
    bird.raptorEggChargeFrames = 0;
    bird.raptorCryUltimate = ultimate;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    bird.vx *= eagle ? 0.58 : 0.68;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, eagle ? 1.4 : 0.9);
    }
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.raptorRushDirection = dir;
    bird.raptorRushGrounded = bird.isOnGround();
    bird.raptorRushUltimate = ultimate;
    bird.raptorRushCharging = true;
    bird.raptorRushChargeFrames = 0;
    bird.raptorRushChargeRatio = 0.0;
    Arrays.fill(bird.raptorRushHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    bird.vx *= 0.45;
    if (bird.raptorRushGrounded) {
      bird.vy = Math.min(bird.vy, 0.0);
    } else {
      bird.vy = Math.min(bird.vy, RaptorSpecials.usesEagleProfile(bird) ? 1.0 : 0.4);
    }
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
  }
  static up(bird, ultimate) {
    if (bird.raptorUpSpecialUsed) {
      return;
    }
    let eagle = bird.type === 'EAGLE';
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    } else {
      dir = bird.facingDirection();
    }
    bird.raptorClimbDirection = dir;
    bird.raptorUpSpecialUsed = true;
    bird.raptorClimbUltimate = ultimate;
    bird.raptorClimbTimer = eagle ? (ultimate ? Bird.EAGLE_CLIMB_ULTIMATE_FRAMES : Bird.EAGLE_CLIMB_FRAMES) : (ultimate ? Bird.FALCON_CLIMB_ULTIMATE_FRAMES : Bird.FALCON_CLIMB_FRAMES);
    Arrays.fill(bird.raptorClimbHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.raptorClimbTimer));
    bird.canDoubleJump = false;
    bird.vx = dir * (eagle ? (ultimate ? 3.8 : 3.1) : (ultimate ? 6.3 : 5.5));
    bird.vy = eagle ? (ultimate ? -17.4 : -14.4) : (ultimate ? -16.2 : -14.2);
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
  }
  static eagleDive(bird, ultimate) {
    let grounded = bird.isOnGround();
    bird.diveTimer = ultimate ? Bird.EAGLE_DIVE_ULTIMATE_FRAMES : Bird.EAGLE_DIVE_FRAMES;
    bird.specialCooldown = bird.diveTimer;
    bird.specialMaxCooldown = bird.specialCooldown;
    bird.eagleDiveActive = true;
    bird.eagleAscentActive = false;
    bird.eagleAscentFrames = 0;
    Arrays.fill(bird.eagleAscentHit, false);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 20 : 16);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 11 : 9);
    bird.game.match.addToKillFeed("SKREEEEEEEE!!! " + bird.shortName() + (ultimate ? " ULT DIVES FROM THE HEAVENS!" : " IS DIVING FROM THE HEAVENS!"));
    let trailCount = bird.scaledParticleCount(ultimate ? 140 : 100);
    for (let i = 0; i < trailCount; i++) {
      let angle = Math.atan2(bird.vy, bird.vx) + Math.PI;
      let dist = i * 10;
      bird.game.particles.push(new Particle(bird.x + 40 + Math.cos(angle) * dist, bird.y + 40 + Math.sin(angle) * dist, 0, 0, Color.CRIMSON.deriveColor(0, 1, 1, 1.0 - i / trailCount)));
    }
    let predictX = bird.x + bird.vx * 40;
    let warningCount = bird.scaledParticleCount(31);
    for (let i = 0; i < warningCount; i++) {
      let progress = warningCount === 1 ? 0.0 : (i / (warningCount - 1));
      let laneOffset = -15.0 + progress * 30.0;
      bird.game.particles.push(new Particle(predictX + laneOffset * 60.0, 2400 - 20, 0, -5 - bird.game.nextParticleRandom() * 8, Color.ORANGERED.brighter()));
    }
    if (grounded) {
      bird.vy = ultimate ? -12 : -8;
      bird.vx *= ultimate ? 0.45 : 0.35;
      bird.eagleDiveCountdown = ultimate ? Bird.EAGLE_DIVE_GROUND_ULTIMATE_STARTUP_FRAMES : Bird.EAGLE_DIVE_GROUND_STARTUP_FRAMES;
    } else {
      bird.vy = Math.max(bird.vy, ultimate ? 18 : 14);
      bird.vx *= ultimate ? 0.82 : 0.7;
      bird.eagleDiveCountdown = 0;
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 16));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
  }
  static falconDive(bird, ultimate) {
    let grounded = bird.isOnGround();
    bird.diveTimer = ultimate ? Bird.FALCON_DIVE_ULTIMATE_FRAMES : Bird.FALCON_DIVE_FRAMES;
    bird.specialCooldown = bird.diveTimer;
    bird.specialMaxCooldown = bird.specialCooldown;
    bird.eagleDiveActive = true;
    bird.eagleAscentActive = false;
    bird.eagleAscentFrames = 0;
    Arrays.fill(bird.eagleAscentHit, false);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 16 : 12);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 9 : 7);
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " ULT FALCON DIVE ENGAGED!" : " LOCKED IN A FALCON DIVE!"));
    let trailCount = bird.scaledParticleCount(ultimate ? 110 : 78);
    for (let i = 0; i < trailCount; i++) {
      let angle = Math.atan2(bird.vy, bird.vx) + Math.PI;
      let dist = i * 7.5;
      let c = i % 2 === 0 ? Color.web("#FF7043") : Color.web("#FFE082");
      bird.game.particles.push(new Particle(bird.x + 40 + Math.cos(angle) * dist, bird.y + 40 + Math.sin(angle) * dist, 0, 0, c.deriveColor(0, 1, 1, 1.0 - i / trailCount)));
    }
    if (grounded) {
      bird.vy = ultimate ? -11 : -8;
      bird.vx *= ultimate ? 0.55 : 0.45;
      bird.eagleDiveCountdown = ultimate ? Bird.FALCON_DIVE_GROUND_ULTIMATE_STARTUP_FRAMES : Bird.FALCON_DIVE_GROUND_STARTUP_FRAMES;
    } else {
      bird.vy = Math.max(bird.vy, ultimate ? 17 : 13);
      bird.vx += (bird.facingRight ? 1 : -1) * (ultimate ? 12 : 8);
      bird.eagleDiveCountdown = 0;
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 14));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
  }
  static handleState(bird, specialHeld) {
    if (!bird.isRaptor() && !bird.mockingbirdCopiedRaptorNeutral() && !bird.raptorEggVolleyActive()) {
      return;
    }
    if (bird.stunTime > 0.0) {
      RaptorSpecials.reset(bird);
      if (bird.mockingbirdCopiedRaptorNeutral()) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
      return;
    }
    if (bird.eagleSkySovereignActive) {
      RaptorSpecials.handleSkySovereign(bird);
      return;
    }
    if (bird.falconTerminalVelocityActive) {
      RaptorSpecials.handleTerminalVelocity(bird);
      return;
    }
    if (bird.raptorEggCharging) {
      RaptorSpecials.handleEggCharge(bird, specialHeld);
    }
    if (bird.raptorRushCharging) {
      RaptorSpecials.handleRushCharge(bird, specialHeld);
    }
    RaptorSpecials.handleEggProjectiles(bird);
    if (bird.raptorCryTimer > 0) {
      RaptorSpecials.handleCry(bird);
    }
    if (bird.raptorRushTimer > 0) {
      RaptorSpecials.handleRush(bird);
    }
    if (bird.raptorClimbTimer > 0) {
      RaptorSpecials.handleClimb(bird);
    }
  }
  static active(bird) {
    return bird.raptorEggCharging || bird.raptorRushCharging || bird.raptorCryTimer > 0 || bird.raptorRushTimer > 0 || bird.raptorClimbTimer > 0 || bird.eagleDiveActive || bird.eagleAscentActive || bird.eagleSkySovereignActive || bird.falconTerminalVelocityActive;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.raptorCryReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.raptorRushReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.raptorUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.specialCooldown <= 0;
      }
    } })();
  }
  static onReuseLockout(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.raptorCryReuseTimer > 0;
      }
      case 'SIDE': {
        return bird.raptorRushReuseTimer > 0;
      }
      case 'UP': {
        return bird.raptorUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.specialCooldown > 0;
      }
    } })();
  }
  static reset(bird) {
    bird.raptorEggCharging = false;
    bird.raptorEggChargeFrames = 0;
    bird.raptorEggDirection = 1;
    bird.raptorEggImpactActive = false;
    Arrays.fill(bird.raptorEggActive, false);
    Arrays.fill(bird.raptorEggX, 0.0);
    Arrays.fill(bird.raptorEggY, 0.0);
    Arrays.fill(bird.raptorEggVX, 0.0);
    Arrays.fill(bird.raptorEggVY, 0.0);
    Arrays.fill(bird.raptorEggPower, 0.0);
    Arrays.fill(bird.raptorEggLife, 0);
    bird.raptorCryTimer = 0;
    bird.raptorCryUltimate = false;
    bird.raptorRushCharging = false;
    bird.raptorRushChargeFrames = 0;
    bird.raptorRushChargeRatio = 0.0;
    bird.raptorRushTimer = 0;
    bird.raptorRushUltimate = false;
    bird.raptorRushGrounded = false;
    bird.raptorRushDirection = 1;
    Arrays.fill(bird.raptorRushHit, false);
    bird.raptorClimbTimer = 0;
    bird.raptorClimbUltimate = false;
    bird.raptorClimbDirection = 1;
    Arrays.fill(bird.raptorClimbHit, false);
    bird.eagleDiveActive = false;
    bird.eagleAscentActive = false;
    bird.eagleAscentFrames = 0;
    Arrays.fill(bird.eagleAscentHit, false);
    bird.eagleDiveCountdown = 0;
    bird.diveTimer = 0;
    RaptorSpecials.resetSkySovereign(bird);
    RaptorSpecials.resetTerminalVelocity(bird);
  }
  static startSkySovereign(bird) {
    RaptorSpecials.reset(bird);
    bird.eagleSkySovereignActive = true;
    bird.eagleSkySovereignDiving = false;
    bird.eagleSkySovereignTimer = Bird.EAGLE_SKY_SOVEREIGN_TARGET_FRAMES;
    bird.eagleSkySovereignHitResolved = false;
    Arrays.fill(bird.eagleSkySovereignHit, false);
    let target = RaptorSpecials.nearestSkySovereignTarget(bird);
    bird.eagleSkySovereignTargetX = target === null ? bird.bodyCenterX() : target.bodyCenterX();
    bird.eagleSkySovereignTargetY = target === null ? Math.min(2400 - 40.0, bird.bodyCenterY() + 180.0) : target.bodyCenterY();
    RaptorSpecials.clampSkySovereignTarget(bird);
    bird.eagleSkySovereignDiveStartY = Math.max(45.0, bird.eagleSkySovereignTargetY - 560.0);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 28));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
    bird.vx = 0.0;
    bird.vy = -18.0;
    bird.x = bird.eagleSkySovereignTargetX - bird.bodyWidth() * 0.5;
    bird.y = Math.max(45.0, bird.eagleSkySovereignTargetY - 360.0);
    bird.canDoubleJump = true;
    bird.game.match.addToKillFeed(bird.shortName() + " claimed the sky!");
    for (let i = 0; i < bird.scaledParticleCount(58); i++) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * 1.9;
      let speed = 4.0 + bird.game.nextParticleRandom() * 10.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * bird.bodyWidth(), bird.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * bird.bodyHeight() * 0.4, Math.cos(angle) * speed, Math.sin(angle) * speed, Color.GOLD.deriveColor(0, 1, 1, 0.9)));
    }
  }
  static resetSkySovereign(bird) {
    bird.eagleSkySovereignActive = false;
    bird.eagleSkySovereignDiving = false;
    bird.eagleSkySovereignTimer = 0;
    bird.eagleSkySovereignTargetX = 0.0;
    bird.eagleSkySovereignTargetY = 0.0;
    bird.eagleSkySovereignDiveStartY = 0.0;
    bird.eagleSkySovereignHitResolved = false;
    Arrays.fill(bird.eagleSkySovereignHit, false);
  }
  static startTerminalVelocity(bird) {
    RaptorSpecials.reset(bird);
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    let target = RaptorSpecials.selectTerminalVelocityTarget(bird, dir);
    let targetX = target === null ? bird.bodyCenterX() + dir * 360.0 : target.bodyCenterX();
    let targetY = target === null ? bird.bodyCenterY() + 70.0 : target.bodyCenterY();
    bird.falconTerminalVelocityActive = true;
    bird.falconTerminalVelocityStriking = false;
    bird.falconTerminalVelocityHitAny = false;
    bird.falconTerminalVelocityTimer = Bird.FALCON_TERMINAL_VELOCITY_WARNING_FRAMES;
    bird.falconTerminalVelocityDirection = dir;
    bird.falconTerminalVelocityStartX = clamp(targetX - dir * 350.0, -220.0, 6000 + 220.0);
    bird.falconTerminalVelocityStartY = clamp(targetY - 285.0, 55.0, 3000 - 170.0);
    bird.falconTerminalVelocityEndX = clamp(targetX + dir * 350.0, -220.0, 6000 + 220.0);
    bird.falconTerminalVelocityEndY = clamp(targetY + 285.0, 95.0, 3000 - 70.0);
    Arrays.fill(bird.falconTerminalVelocityHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.FALCON_TERMINAL_VELOCITY_WARNING_FRAMES));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
    bird.x = bird.falconTerminalVelocityStartX - bird.bodyWidth() * 0.5;
    bird.y = bird.falconTerminalVelocityStartY - bird.bodyHeight() * 0.5;
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.canDoubleJump = true;
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 10);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 10.0);
    bird.game.match.addToKillFeed(bird.shortName() + " broke terminal velocity!");
    for (let i = 0; i < bird.scaledParticleCount(42); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 3.0 + bird.game.nextParticleRandom() * 8.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * (10.0 + bird.game.nextParticleRandom() * 30.0), bird.bodyCenterY() + Math.sin(angle) * (10.0 + bird.game.nextParticleRandom() * 30.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 1.2, Color.web("#FFCC80").deriveColor(0, 1, 1, 0.86)));
    }
  }
  static resetTerminalVelocity(bird) {
    bird.falconTerminalVelocityActive = false;
    bird.falconTerminalVelocityStriking = false;
    bird.falconTerminalVelocityHitAny = false;
    bird.falconTerminalVelocityTimer = 0;
    bird.falconTerminalVelocityDirection = 1;
    bird.falconTerminalVelocityStartX = 0.0;
    bird.falconTerminalVelocityStartY = 0.0;
    bird.falconTerminalVelocityEndX = 0.0;
    bird.falconTerminalVelocityEndY = 0.0;
    Arrays.fill(bird.falconTerminalVelocityHit, false);
  }
  static handleSkySovereign(bird) {
    if (bird.health <= 0 || bird.type !== 'EAGLE') {
      RaptorSpecials.resetSkySovereign(bird);
      return;
    }
    if (!bird.eagleSkySovereignDiving) {
      RaptorSpecials.handleSkySovereignTargeting(bird);
      return;
    }
    RaptorSpecials.handleSkySovereignDive(bird);
  }
  static handleSkySovereignTargeting(bird) {
    if (bird.game.isAI[bird.playerIndex]) {
      let target = RaptorSpecials.nearestSkySovereignTarget(bird);
      if (target !== null) {
        bird.eagleSkySovereignTargetX = RaptorSpecials.moveToward(bird.eagleSkySovereignTargetX, target.bodyCenterX(), Bird.EAGLE_SKY_SOVEREIGN_TARGET_SPEED_X);
        bird.eagleSkySovereignTargetY = RaptorSpecials.moveToward(bird.eagleSkySovereignTargetY, target.bodyCenterY(), Bird.EAGLE_SKY_SOVEREIGN_TARGET_SPEED_Y);
      }
    } else {
      bird.eagleSkySovereignTargetX += bird.horizontalInputDirection() * Bird.EAGLE_SKY_SOVEREIGN_TARGET_SPEED_X;
      let verticalDir = (bird.jumpPressed() ? -1 : 0) + (bird.blockPressed() ? 1 : 0);
      bird.eagleSkySovereignTargetY += verticalDir * Bird.EAGLE_SKY_SOVEREIGN_TARGET_SPEED_Y;
    }
    RaptorSpecials.clampSkySovereignTarget(bird);
    bird.x = bird.eagleSkySovereignTargetX - bird.bodyWidth() * 0.5;
    bird.y = Math.max(45.0, bird.eagleSkySovereignTargetY - 360.0);
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.canDoubleJump = true;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 8));
    if ((bird.eagleSkySovereignTimer & 7) === 0) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let dist = 32.0 + bird.game.nextParticleRandom() * Bird.EAGLE_SKY_SOVEREIGN_RADIUS * 0.9;
      bird.game.particles.push(new Particle(bird.eagleSkySovereignTargetX + Math.cos(angle) * dist, bird.eagleSkySovereignTargetY + Math.sin(angle) * dist * 0.62, Math.cos(angle) * 0.4, -1.4 - bird.game.nextParticleRandom() * 1.2, Color.web("#FFF59D").deriveColor(0, 1, 1, 0.58)));
    }
    let elapsed = Bird.EAGLE_SKY_SOVEREIGN_TARGET_FRAMES - bird.eagleSkySovereignTimer;
    let releaseRequested = elapsed >= Bird.EAGLE_SKY_SOVEREIGN_RELEASE_LOCK_FRAMES && !bird.specialHeld();
    if (bird.eagleSkySovereignTimer <= 0 || releaseRequested) {
      RaptorSpecials.beginSkySovereignDive(bird);
    }
  }
  static beginSkySovereignDive(bird) {
    bird.eagleSkySovereignDiving = true;
    bird.eagleSkySovereignTimer = Bird.EAGLE_SKY_SOVEREIGN_DIVE_FRAMES;
    bird.eagleSkySovereignDiveStartY = Math.max(45.0, bird.eagleSkySovereignTargetY - 620.0);
    bird.x = bird.eagleSkySovereignTargetX - bird.bodyWidth() * 0.5;
    bird.y = bird.eagleSkySovereignDiveStartY;
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.EAGLE_SKY_SOVEREIGN_DIVE_FRAMES));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 16.0);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 5);
    for (let i = 0; i < bird.scaledParticleCount(36); i++) {
      let spread = (bird.game.nextParticleRandom() - 0.5) * 95.0;
      bird.game.particles.push(new Particle(bird.eagleSkySovereignTargetX + spread, bird.eagleSkySovereignTargetY - 210.0 - bird.game.nextParticleRandom() * 80.0, -spread * 0.018, 6.0 + bird.game.nextParticleRandom() * 8.0, Color.GOLD.deriveColor(0, 1, 1, 0.82)));
    }
  }
  static handleSkySovereignDive(bird) {
    if (bird.eagleSkySovereignTimer <= 0) {
      RaptorSpecials.resolveSkySovereignImpact(bird);
      return;
    }
    let progress = 1.0 - clamp(bird.eagleSkySovereignTimer / Bird.EAGLE_SKY_SOVEREIGN_DIVE_FRAMES, 0.0, 1.0);
    let eased = progress * progress * (3.0 - 2.0 * progress);
    let targetY = bird.eagleSkySovereignTargetY - bird.bodyHeight() * 0.55;
    bird.x = bird.eagleSkySovereignTargetX - bird.bodyWidth() * 0.5;
    bird.y = bird.eagleSkySovereignDiveStartY + (targetY - bird.eagleSkySovereignDiveStartY) * eased;
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 3));
    if ((bird.eagleSkySovereignTimer & 1) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 32.0, bird.bodyCenterY() - 24.0, (bird.game.nextParticleRandom() - 0.5) * 3.0, -3.5 - bird.game.nextParticleRandom() * 3.0, Color.web("#FFFDE7").deriveColor(0, 1, 1, 0.76)));
    }
  }
  static resolveSkySovereignImpact(bird) {
    if (bird.eagleSkySovereignHitResolved) {
      RaptorSpecials.resetSkySovereign(bird);
      return;
    }
    bird.eagleSkySovereignHitResolved = true;
    bird.x = bird.eagleSkySovereignTargetX - bird.bodyWidth() * 0.5;
    bird.y = bird.eagleSkySovereignTargetY - bird.bodyHeight() * 0.62;
    bird.vx = 0.0;
    bird.vy = -8.0;
    bird.canDoubleJump = true;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let targetIndex = other.playerIndex;
      if (targetIndex < 0 || targetIndex >= bird.eagleSkySovereignHit.length) {
        continue;
      }
      if (bird.eagleSkySovereignHit[targetIndex]) {
        continue;
      }
      let dx = other.bodyCenterX() - bird.eagleSkySovereignTargetX;
      let dy = other.bodyCenterY() - bird.eagleSkySovereignTargetY;
      let distance = Math.hypot(dx, dy);
      if (distance > Bird.EAGLE_SKY_SOVEREIGN_RADIUS + other.combatRadius()) {
        continue;
      }
      bird.eagleSkySovereignHit[targetIndex] = true;
      let sweetspot = distance <= Bird.EAGLE_SKY_SOVEREIGN_SWEETSPOT_RADIUS + other.combatRadius() * 0.35;
      let damage = sweetspot ? Bird.EAGLE_SKY_SOVEREIGN_SWEETSPOT_DAMAGE : Bird.EAGLE_SKY_SOVEREIGN_DAMAGE;
      let dealt = bird.applyTrackedSpecialDamage(other, damage);
      if (dealt <= 0) {
        continue;
      }
      hitAny = true;
      let launchDir = Math.abs(dx) < 0.001 ? bird.facingDirection() : Math.sign(dx);
      let safeDistance = Math.max(1.0, distance);
      other.vx += launchDir * (sweetspot ? 14.0 : 9.0) + dx / safeDistance * (sweetspot ? 3.0 : 1.6);
      other.vy -= sweetspot ? 16.0 : 10.5;
      if (sweetspot) {
        bird.game.match.addToKillFeed(bird.shortName() + " seized " + other.shortName() + " in the talons!");
      }
      RaptorSpecials.emitSkySovereignImpactParticles(bird, other.bodyCenterX(), other.bodyCenterY(), sweetspot ? 34 : 20, sweetspot ? Color.GOLD : Color.web("#FFF59D"));
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 34.0 : 18.0);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 12 : 6);
    if (!hitAny) {
      bird.applySpecialLandingLag(Bird.EAGLE_SKY_SOVEREIGN_MISS_LANDING_LAG_FRAMES);
    }
    RaptorSpecials.emitSkySovereignImpactParticles(bird, bird.eagleSkySovereignTargetX, bird.eagleSkySovereignTargetY, hitAny ? 84 : 48, Color.GOLD);
    RaptorSpecials.resetSkySovereign(bird);
  }
  static nearestSkySovereignTarget(bird) {
    let best = null;
    let bestDistance = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let distance = Math.hypot(other.bodyCenterX() - bird.bodyCenterX(), other.bodyCenterY() - bird.bodyCenterY());
      if (distance < bestDistance) {
        best = other;
        bestDistance = distance;
      }
    }
    return best;
  }
  static moveToward(value, target, maxDelta) {
    let delta = target - value;
    if (Math.abs(delta) <= maxDelta) {
      return target;
    }
    return value + Math.sign(delta) * maxDelta;
  }
  static clampSkySovereignTarget(bird) {
    bird.eagleSkySovereignTargetX = clamp(bird.eagleSkySovereignTargetX, 90.0, 6000 - 90.0);
    bird.eagleSkySovereignTargetY = clamp(bird.eagleSkySovereignTargetY, 120.0, 3000 - 140.0);
  }
  static emitSkySovereignImpactParticles(bird, centerX, centerY, requested, color) {
    for (let i = 0; i < bird.scaledParticleCount(requested); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 4.0 + bird.game.nextParticleRandom() * 12.0;
      bird.game.particles.push(new Particle(centerX + Math.cos(angle) * (8.0 + bird.game.nextParticleRandom() * 28.0), centerY + Math.sin(angle) * (8.0 + bird.game.nextParticleRandom() * 28.0), Math.cos(angle) * speed, Math.sin(angle) * speed - 3.2, color.deriveColor(0, 1, 1, 0.82)));
    }
  }
  static handleTerminalVelocity(bird) {
    if (bird.health <= 0 || bird.type !== 'FALCON') {
      RaptorSpecials.resetTerminalVelocity(bird);
      return;
    }
    if (!bird.falconTerminalVelocityStriking) {
      RaptorSpecials.handleTerminalVelocityWarning(bird);
      return;
    }
    RaptorSpecials.handleTerminalVelocityStrike(bird);
  }
  static handleTerminalVelocityWarning(bird) {
    bird.x = bird.falconTerminalVelocityStartX - bird.bodyWidth() * 0.5;
    bird.y = bird.falconTerminalVelocityStartY - bird.bodyHeight() * 0.5;
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 4));
    if ((bird.falconTerminalVelocityTimer & 3) === 0) {
      let t = bird.game.nextParticleRandom();
      let x = bird.falconTerminalVelocityStartX + (bird.falconTerminalVelocityEndX - bird.falconTerminalVelocityStartX) * t;
      let y = bird.falconTerminalVelocityStartY + (bird.falconTerminalVelocityEndY - bird.falconTerminalVelocityStartY) * t;
      bird.game.particles.push(new Particle(x, y, (bird.game.nextParticleRandom() - 0.5) * 1.8, -1.6 - bird.game.nextParticleRandom() * 1.8, Color.web("#FFE0B2").deriveColor(0, 1, 1, 0.62)));
    }
    if (bird.falconTerminalVelocityTimer <= 0) {
      bird.falconTerminalVelocityStriking = true;
      bird.falconTerminalVelocityTimer = Bird.FALCON_TERMINAL_VELOCITY_STRIKE_FRAMES;
      bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.FALCON_TERMINAL_VELOCITY_STRIKE_FRAMES));
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 16.0);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 4);
    }
  }
  static handleTerminalVelocityStrike(bird) {
    if (bird.falconTerminalVelocityTimer <= 0) {
      RaptorSpecials.finishTerminalVelocity(bird);
      return;
    }
    let progress = 1.0 - clamp(bird.falconTerminalVelocityTimer / Bird.FALCON_TERMINAL_VELOCITY_STRIKE_FRAMES, 0.0, 1.0);
    bird.x = bird.falconTerminalVelocityStartX + (bird.falconTerminalVelocityEndX - bird.falconTerminalVelocityStartX) * progress - bird.bodyWidth() * 0.5;
    bird.y = bird.falconTerminalVelocityStartY + (bird.falconTerminalVelocityEndY - bird.falconTerminalVelocityStartY) * progress - bird.bodyHeight() * 0.5;
    bird.vx = bird.falconTerminalVelocityDirection * 34.0;
    bird.vy = 18.0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    RaptorSpecials.applyTerminalVelocityHits(bird);
    for (let i = 0; i < bird.scaledParticleCount(5); i++) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() - bird.falconTerminalVelocityDirection * (16.0 + bird.game.nextParticleRandom() * 42.0), bird.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * 18.0, -bird.falconTerminalVelocityDirection * (5.0 + bird.game.nextParticleRandom() * 8.0), -1.0 - bird.game.nextParticleRandom() * 2.5, Color.web("#FF7043").deriveColor(0, 1, 1, 0.78)));
    }
  }
  static finishTerminalVelocity(bird) {
    bird.x = bird.falconTerminalVelocityEndX - bird.bodyWidth() * 0.5;
    bird.y = bird.falconTerminalVelocityEndY - bird.bodyHeight() * 0.5;
    bird.vx = bird.falconTerminalVelocityDirection * (bird.falconTerminalVelocityHitAny ? 12.0 : 18.0);
    bird.vy = bird.falconTerminalVelocityHitAny ? -5.0 : 4.0;
    bird.canDoubleJump = true;
    if (!bird.falconTerminalVelocityHitAny) {
      bird.applySpecialLandingLag(Bird.FALCON_TERMINAL_VELOCITY_MISS_LANDING_LAG_FRAMES);
      bird.attackCooldown = Math.max(bird.attackCooldown, 18);
    }
    RaptorSpecials.resetTerminalVelocity(bird);
  }
  static applyTerminalVelocityHits(bird) {
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let targetIndex = other.playerIndex;
      if (targetIndex < 0 || targetIndex >= bird.falconTerminalVelocityHit.length) {
        continue;
      }
      if (bird.falconTerminalVelocityHit[targetIndex]) {
        continue;
      }
      let projection = RaptorSpecials.segmentProjection(other.bodyCenterX(), other.bodyCenterY(), bird.falconTerminalVelocityStartX, bird.falconTerminalVelocityStartY, bird.falconTerminalVelocityEndX, bird.falconTerminalVelocityEndY);
      if (projection < 0.0 || projection > 1.0) {
        continue;
      }
      let distance = RaptorSpecials.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), bird.falconTerminalVelocityStartX, bird.falconTerminalVelocityStartY, bird.falconTerminalVelocityEndX, bird.falconTerminalVelocityEndY);
      if (distance > Bird.FALCON_TERMINAL_VELOCITY_PATH_WIDTH + other.combatRadius()) {
        continue;
      }
      let sweetspot = distance <= Bird.FALCON_TERMINAL_VELOCITY_SWEETSPOT_WIDTH + other.combatRadius() * 0.35 && Math.abs(projection - 0.5) <= 0.18;
      let damage = sweetspot ? Bird.FALCON_TERMINAL_VELOCITY_SWEETSPOT_DAMAGE : Bird.FALCON_TERMINAL_VELOCITY_DAMAGE;
      let dealt = bird.applyTrackedSpecialDamage(other, damage);
      if (dealt <= 0) {
        continue;
      }
      bird.falconTerminalVelocityHit[targetIndex] = true;
      bird.falconTerminalVelocityHitAny = true;
      other.vx += bird.falconTerminalVelocityDirection * (sweetspot ? 19.0 : 12.5);
      other.vy -= sweetspot ? 14.0 : 8.0;
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, sweetspot ? 30.0 : 18.0);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, sweetspot ? 10 : 6);
      if (sweetspot) {
        bird.game.match.addToKillFeed(bird.shortName() + " pierced " + other.shortName() + " at terminal velocity!");
      }
      RaptorSpecials.emitTerminalVelocityHitParticles(bird, other.bodyCenterX(), other.bodyCenterY(), sweetspot ? 34 : 18, sweetspot ? Color.web("#FFF59D") : Color.web("#FFAB91"));
    }
  }
  static selectTerminalVelocityTarget(bird, dir) {
    let best = null;
    let bestScore = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let forward = dx * dir;
      if (forward < -120.0 || forward > 1050.0 || Math.abs(dy) > 520.0) {
        continue;
      }
      let score = Math.max(0.0, forward) + Math.abs(dy) * 1.25;
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best === null ? RaptorSpecials.nearestTerminalVelocityTarget(bird) : best;
  }
  static nearestTerminalVelocityTarget(bird) {
    let best = null;
    let bestDistance = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      let distance = Math.hypot(other.bodyCenterX() - bird.bodyCenterX(), other.bodyCenterY() - bird.bodyCenterY());
      if (distance < bestDistance) {
        bestDistance = distance;
        best = other;
      }
    }
    return best;
  }
  static segmentProjection(px, py, ax, ay, bx, by) {
    let abx = bx - ax;
    let aby = by - ay;
    let denom = abx * abx + aby * aby;
    if (denom <= 1.0E-4) {
      return 0.0;
    }
    return ((px - ax) * abx + (py - ay) * aby) / denom;
  }
  static pointToSegmentDistance(px, py, ax, ay, bx, by) {
    let t = clamp(RaptorSpecials.segmentProjection(px, py, ax, ay, bx, by), 0.0, 1.0);
    let closestX = ax + (bx - ax) * t;
    let closestY = ay + (by - ay) * t;
    return Math.hypot(px - closestX, py - closestY);
  }
  static emitTerminalVelocityHitParticles(bird, centerX, centerY, requested, color) {
    for (let i = 0; i < bird.scaledParticleCount(requested); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 3.5 + bird.game.nextParticleRandom() * 9.0;
      bird.game.particles.push(new Particle(centerX + (bird.game.nextParticleRandom() - 0.5) * 28.0, centerY + (bird.game.nextParticleRandom() - 0.5) * 28.0, Math.cos(angle) * speed + bird.falconTerminalVelocityDirection * 3.0, Math.sin(angle) * speed - 2.0, color.deriveColor(0, 1, 1, 0.82)));
    }
  }
  static handleEggCharge(bird, specialHeld) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    let directionInput = bird.horizontalInputDirection();
    if (directionInput !== 0) {
      bird.raptorEggDirection = directionInput;
      bird.facingRight = directionInput > 0;
    }
    bird.vx *= eagle ? 0.78 : 0.84;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, eagle ? 1.5 : 1.0);
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    let aiCharge = bird.playerIndex >= 0 && bird.playerIndex < bird.game.isAI.length && bird.game.isAI[bird.playerIndex];
    let aiLevel = aiCharge ? bird.game.getCpuLevel(bird.playerIndex) : 1;
    let aiGoal = Math.min(Bird.RAPTOR_EGG_MAX_CHARGE_FRAMES, 12 + Math.max(1, aiLevel) * 4);
    let keepCharging = specialHeld || (aiCharge && bird.raptorEggChargeFrames < aiGoal);
    if (keepCharging && bird.raptorEggChargeFrames < Bird.RAPTOR_EGG_MAX_CHARGE_FRAMES) {
      bird.raptorEggChargeFrames++;
    }
    if (!keepCharging || bird.raptorEggChargeFrames >= Bird.RAPTOR_EGG_MAX_CHARGE_FRAMES) {
      RaptorSpecials.releaseEggVolley(bird);
    }
  }
  static releaseEggVolley(bird) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    let chargeFrames = clamp(bird.raptorEggChargeFrames, 0, Bird.RAPTOR_EGG_MAX_CHARGE_FRAMES);
    let chargeRatio = chargeFrames / Bird.RAPTOR_EGG_MAX_CHARGE_FRAMES;
    let eggCount = 1 + Math.min(3, Math.trunc(chargeFrames / 12));
    let dir = bird.raptorEggDirection === 0 ? bird.facingDirection() : bird.raptorEggDirection;
    bird.facingRight = dir > 0;
    bird.raptorEggCharging = false;
    bird.raptorEggChargeFrames = 0;
    bird.raptorCryTimer = eagle ? (bird.raptorCryUltimate ? Bird.EAGLE_CRY_ULTIMATE_FRAMES : Bird.EAGLE_CRY_FRAMES) : (bird.raptorCryUltimate ? Bird.FALCON_CRY_ULTIMATE_FRAMES : Bird.FALCON_CRY_FRAMES);
    bird.raptorCryReuseTimer = RaptorSpecials.cryReuseFrames(bird, bird.raptorCryUltimate);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.raptorCryTimer));
    let originX = bird.bodyCenterX() + dir * bird.bodyWidth() * 0.48;
    let originY = bird.bodyCenterY() - 7.0 * bird.sizeMultiplier;
    let baseSpeed = (eagle ? 13.2 : 15.2) * (1.0 + chargeRatio * 0.12);
    for (let egg = 0; egg < eggCount; egg++) {
      let slot = RaptorSpecials.allocateEggSlot(bird);
      let centered = egg - (eggCount - 1.0) * 0.5;
      bird.raptorEggActive[slot] = true;
      bird.raptorEggX[slot] = originX - dir * egg * 30.0 * bird.sizeMultiplier;
      bird.raptorEggY[slot] = originY + centered * 8.0 * bird.sizeMultiplier;
      bird.raptorEggVX[slot] = dir * (baseSpeed - egg * 0.15);
      bird.raptorEggVY[slot] = centered * (eagle ? 0.62 : 0.78) - 0.35;
      bird.raptorEggPower[slot] = chargeRatio;
      bird.raptorEggLife[slot] = eagle ? 84 : 76;
    }
    let shell = eagle ? Color.web("#FFF1B8") : Color.web("#FFE0A3");
    for (let i = 0; i < bird.scaledParticleCount(12 + eggCount * 3); i++) {
      let spread = (bird.game.nextParticleRandom() - 0.5) * 1.4;
      let speed = 2.0 + bird.game.nextParticleRandom() * 4.0;
      bird.game.particles.push(new Particle(originX, originY, dir * Math.cos(spread) * speed, Math.sin(spread) * speed, shell.deriveColor(0, 1, 1, 0.78)));
    }
  }
  static allocateEggSlot(bird) {
    let oldestSlot = 0;
    let shortestLife = 2147483647;
    for (let i = 0; i < bird.raptorEggActive.length; i++) {
      if (!bird.raptorEggActive[i]) {
        return i;
      }
      if (bird.raptorEggLife[i] < shortestLife) {
        shortestLife = bird.raptorEggLife[i];
        oldestSlot = i;
      }
    }
    return oldestSlot;
  }
  static handleEggProjectiles(bird) {
    for (let i = 0; i < bird.raptorEggActive.length; i++) {
      if (!bird.raptorEggActive[i]) {
        continue;
      }
      let previousY = bird.raptorEggY[i];
      bird.raptorEggX[i] += bird.raptorEggVX[i];
      bird.raptorEggY[i] += bird.raptorEggVY[i];
      bird.raptorEggVY[i] += 0.075;
      bird.raptorEggLife[i]--;
      if (RaptorSpecials.eggHitTarget(bird, i) || RaptorSpecials.eggHitPlatform(bird, i, previousY) || bird.raptorEggLife[i] <= 0 || bird.raptorEggX[i] < bird.game.battlefieldLeftBound() - 180.0 || bird.raptorEggX[i] > bird.game.battlefieldRightBound() + 180.0 || bird.raptorEggY[i] < -100 - 180.0 || bird.raptorEggY[i] > 2400 + 260.0) {
        bird.raptorEggActive[i] = false;
        bird.raptorEggLife[i] = 0;
      }
    }
  }
  static eggHitTarget(bird, egg) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    let radius = (eagle ? 11.0 : 9.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) {
        continue;
      }
      if (Math.abs(other.bodyCenterX() - bird.raptorEggX[egg]) > radius + other.combatHalfWidth() || Math.abs(other.bodyCenterY() - bird.raptorEggY[egg]) > radius + other.combatHalfHeight()) {
        continue;
      }
      let power = clamp(bird.raptorEggPower[egg], 0.0, 1.0);
      let damage = (eagle ? 5 : 4) + Math.trunc(Math.round(power * 2.0));
      let oldHealth = other.health;
      bird.raptorEggImpactActive = true;
      let dealt = 0;
      try {
        dealt = Math.trunc(bird.applyDamageTo(other, damage));
      } finally {
        bird.raptorEggImpactActive = false;
      }
      if (dealt <= 0) {
        return true;
      }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = bird.raptorEggVX[egg] >= 0.0 ? 1 : -1;
      other.vx += dir * ((eagle ? 4.7 : 4.2) + power * (eagle ? 2.2 : 2.6));
      other.vy -= (eagle ? 3.8 : 3.3) + power * (eagle ? 1.8 : 2.1);
      RaptorSpecials.emitEggBreakParticles(bird, egg, eagle);
      return true;
    }
    return false;
  }
  static eggHitPlatform(bird, egg, previousY) {
    if (bird.raptorEggVY[egg] < 0.0) {
      return false;
    }
    let radius = 8.0 * bird.sizeMultiplier;
    for (let platform of bird.game.platforms) {
      if (bird.raptorEggX[egg] >= platform.x - radius && bird.raptorEggX[egg] <= platform.x + platform.w + radius && previousY <= platform.y + radius && bird.raptorEggY[egg] >= platform.y - radius && bird.raptorEggY[egg] <= platform.y + platform.h + radius) {
        RaptorSpecials.emitEggBreakParticles(bird, egg, RaptorSpecials.usesEagleProfile(bird));
        return true;
      }
    }
    return false;
  }
  static emitEggBreakParticles(bird, egg, eagle) {
    let shell = eagle ? Color.web("#FFF0B3") : Color.web("#FFD59A");
    for (let i = 0; i < bird.scaledParticleCount(9); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.8 + bird.game.nextParticleRandom() * 4.2;
      bird.game.particles.push(new Particle(bird.raptorEggX[egg], bird.raptorEggY[egg], Math.cos(angle) * speed, Math.sin(angle) * speed - 1.0, shell.deriveColor(0, 1, 1, 0.84)));
    }
  }
  static handleRushCharge(bird, specialHeld) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    let directionInput = bird.horizontalInputDirection();
    if (directionInput !== 0) {
      bird.raptorRushDirection = directionInput;
      bird.facingRight = directionInput > 0;
    }
    bird.vx *= 0.72;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, eagle ? 1.2 : 0.7);
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 2));
    let aiCharge = bird.playerIndex >= 0 && bird.playerIndex < bird.game.isAI.length && bird.game.isAI[bird.playerIndex];
    let aiLevel = aiCharge ? bird.game.getCpuLevel(bird.playerIndex) : 1;
    let aiGoal = Math.min(Bird.RAPTOR_RUSH_MAX_CHARGE_FRAMES, 10 + Math.max(1, aiLevel) * 3);
    let keepCharging = specialHeld || (aiCharge && bird.raptorRushChargeFrames < aiGoal);
    if (keepCharging && bird.raptorRushChargeFrames < Bird.RAPTOR_RUSH_MAX_CHARGE_FRAMES) {
      bird.raptorRushChargeFrames++;
    }
    if (!keepCharging || bird.raptorRushChargeFrames >= Bird.RAPTOR_RUSH_MAX_CHARGE_FRAMES) {
      RaptorSpecials.releaseRush(bird);
    }
  }
  static releaseRush(bird) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    bird.raptorRushCharging = false;
    bird.raptorRushChargeRatio = clamp(bird.raptorRushChargeFrames / Bird.RAPTOR_RUSH_MAX_CHARGE_FRAMES, 0.0, 1.0);
    let baseFrames = eagle ? (bird.raptorRushGrounded ? Bird.EAGLE_RUSH_GROUND_FRAMES : Bird.EAGLE_RUSH_AIR_FRAMES) : (bird.raptorRushGrounded ? Bird.FALCON_RUSH_GROUND_FRAMES : Bird.FALCON_RUSH_AIR_FRAMES);
    let bonusFrames = Math.trunc(Math.round(bird.raptorRushChargeRatio * (eagle ? 11.0 : 9.0)));
    bird.raptorRushTimer = baseFrames + bonusFrames + (bird.raptorRushUltimate ? (eagle ? 2 : 1) : 0);
    bird.raptorRushReuseTimer = RaptorSpecials.rushReuseFrames(bird, bird.raptorRushUltimate) + Math.trunc(Math.round(bird.raptorRushChargeRatio * 12.0));
    Arrays.fill(bird.raptorRushHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.raptorRushTimer));
    let dir = bird.raptorRushDirection === 0 ? bird.facingDirection() : bird.raptorRushDirection;
    bird.vx = dir * RaptorSpecials.rushSpeed(bird);
    if (bird.raptorRushGrounded) {
      bird.vy = Math.min(bird.vy, 0.0);
    } else {
      bird.vy = Math.min(bird.vy, eagle ? 1.0 : 0.4);
    }
  }
  static handleCry(bird) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    bird.vx *= eagle ? 0.84 : 0.9;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, eagle ? 1.6 : 1.1);
    }
    if ((bird.raptorCryTimer & 1) !== 0) {
      return;
    }
    let dir = bird.facingDirection();
    let particleColor = eagle ? Color.web("#F0C766") : Color.web("#FFB56E");
    for (let i = 0; i < 2; i++) {
      let spread = (bird.game.nextParticleRandom() - 0.5) * (eagle ? 16.0 : 10.0);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + dir * (28 + bird.game.nextParticleRandom() * 20), bird.bodyCenterY() - 8 + spread, dir * (2.6 + bird.game.nextParticleRandom() * 2.4), spread * 0.08, particleColor.deriveColor(0, 1, 1, 0.76)));
    }
  }
  static handleRush(bird) {
    let dir = bird.raptorRushDirection === 0 ? bird.facingDirection() : bird.raptorRushDirection;
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    let chargePower = clamp(bird.raptorRushChargeRatio, 0.0, 1.0);
    bird.vx = dir * RaptorSpecials.rushSpeed(bird);
    if (bird.raptorRushGrounded) {
      bird.vy = Math.min(bird.vy, 0.0);
    } else {
      bird.vy = Math.min(bird.vy, eagle ? 1.2 : 0.8);
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.raptorRushHit.length) { continue; }
      if (bird.raptorRushHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let forward = dx * dir;
      if (forward < -other.combatHalfWidth() * 0.35) { continue; }
      if (forward > (eagle ? 122.0 : 98.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > (eagle ? 78.0 : 60.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let sweetspot = !eagle && forward > 72.0 * bird.sizeMultiplier;
      let baseDamage = eagle ? (bird.raptorRushUltimate ? 13 : 10) : (sweetspot ? (bird.raptorRushUltimate ? 11 : 9) : (bird.raptorRushUltimate ? 8 : 7));
      let dmg = Math.trunc(Math.round(baseDamage * (1.0 + chargePower * 0.55)));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchScale = 1.0 + chargePower * 0.5;
      other.vx += dir * (sweetspot ? 13.0 : eagle ? 10.8 : 8.8) * launchScale;
      other.vy -= (sweetspot ? 12.2 : eagle ? 9.4 : 8.6) * launchScale;
      bird.raptorRushHit[other.playerIndex] = true;
      let spark = sweetspot ? Color.web("#FFF0A6") : eagle ? Color.web("#E7B653") : Color.web("#FF9F68");
      for (let i = 0; i < (sweetspot ? 18 : 12); i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2;
        bird.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(angle) * (3 + bird.game.nextParticleRandom() * 5), Math.sin(angle) * (3 + bird.game.nextParticleRandom() * 5) - 2, spark));
      }
    }
  }
  static handleClimb(bird) {
    let eagle = bird.type === 'EAGLE';
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.raptorClimbDirection = inputDir;
      bird.facingRight = inputDir > 0;
    }
    let steer = eagle ? 0.36 : 0.58;
    let maxHorizontal = eagle ? 5.2 : 7.8;
    bird.vx = clamp(bird.vx * (eagle ? 0.9 : 0.93) + inputDir * steer, -maxHorizontal, maxHorizontal);
    let strongLiftFrames = eagle ? (bird.raptorClimbUltimate ? 10 : 8) : (bird.raptorClimbUltimate ? 8 : 6);
    let lift = bird.raptorClimbTimer > strongLiftFrames ? (eagle ? (bird.raptorClimbUltimate ? -13.8 : -11.2) : (bird.raptorClimbUltimate ? -12.8 : -11.1)) : (eagle ? (bird.raptorClimbUltimate ? -10.0 : -8.0) : (bird.raptorClimbUltimate ? -8.7 : -7.5));
    bird.vy = Math.min(bird.vy, lift);
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.raptorClimbHit.length) { continue; }
      if (bird.raptorClimbHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - (bird.bodyCenterY() - bird.bodyHeight() * 0.16);
      if (Math.abs(dx) > (eagle ? 88.0 : 74.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > (eagle ? 108.0 : 90.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let forward = dx * (bird.raptorClimbDirection === 0 ? bird.facingDirection() : bird.raptorClimbDirection);
      let sweetspot = !eagle && forward > 44.0 * bird.sizeMultiplier;
      let dmg = eagle ? (bird.raptorClimbUltimate ? 10 : 8) : (sweetspot ? (bird.raptorClimbUltimate ? 9 : 7) : (bird.raptorClimbUltimate ? 8 : 6));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let launchDir = dx === 0.0 ? (bird.raptorClimbDirection === 0 ? bird.facingDirection() : bird.raptorClimbDirection) : Math.sign(dx);
      other.vx += launchDir * (sweetspot ? 8.0 : eagle ? 6.2 : 5.6);
      other.vy -= sweetspot ? 10.2 : eagle ? 8.8 : 7.8;
      bird.raptorClimbHit[other.playerIndex] = true;
      let spark = eagle ? Color.web("#F3D37D") : sweetspot ? Color.web("#FFF0A6") : Color.web("#FFB86F");
      for (let i = 0; i < (sweetspot ? 16 : 10); i++) {
        let angle = -Math.PI / 2 + (bird.game.nextParticleRandom() - 0.5) * 1.3;
        bird.game.particles.push(new Particle(other.x + 40, other.y + 40, Math.cos(angle) * (4 + bird.game.nextParticleRandom() * 5), Math.sin(angle) * (7 + bird.game.nextParticleRandom() * 7), spark));
      }
    }
  }
  static rushSpeed(bird) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    let baseSpeed = 0;
    if (eagle) {
      if (bird.raptorRushGrounded) {
        baseSpeed = bird.raptorRushUltimate ? 15.1 : 13.8;
      } else {
        baseSpeed = bird.raptorRushUltimate ? 13.8 : 12.4;
      }
    } else { if (bird.raptorRushGrounded) {
      baseSpeed = bird.raptorRushUltimate ? 18.4 : 16.9;
    } else {
      baseSpeed = bird.raptorRushUltimate ? 16.4 : 15.0;
    } }
    return baseSpeed * (1.0 + clamp(bird.raptorRushChargeRatio, 0.0, 1.0) * 0.55);
  }
  static cryReuseFrames(bird, ultimate) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    return eagle ? (ultimate ? 60 : 52) : (ultimate ? 44 : 36);
  }
  static rushReuseFrames(bird, ultimate) {
    let eagle = RaptorSpecials.usesEagleProfile(bird);
    return eagle ? (ultimate ? 58 : 48) : (ultimate ? 42 : 34);
  }
  static usesEagleProfile(bird) {
    return bird.type === 'EAGLE' || bird.mockingbirdCopiedNeutralFrom('EAGLE');
  }
}

export class RavenDecoy {
  x = 0;
  y = 0;
  lifeFrames = 0;
  ageFrames = 0;
  ultimate = false;
  swapped = false;
  hit = Array(48).fill(false);
  constructor(x, y, ultimate) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.lifeFrames = ultimate ? Bird.RAVEN_DECOY_ULTIMATE_LIFE_FRAMES : Bird.RAVEN_DECOY_LIFE_FRAMES;
  }
}

export class RavenNode {
  x = 0;
  y = 0;
  target = null;
  ground = null;
  serial = 0;
  ultimate = false;
  constructor(x, y, target, ground, serial, ultimate){Object.assign(this,{x, y, target, ground, serial, ultimate});}
}

export class RavenPortent {
  x = 0;
  y = 0;
  lifeFrames = 0;
  ageFrames = 0;
  ultimate = false;
  serial = 0;
  constructor(x, y, ultimate, serial) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.serial = serial;
    this.lifeFrames = ultimate ? Bird.RAVEN_PORTENT_ULTIMATE_LIFE_FRAMES : Bird.RAVEN_PORTENT_LIFE_FRAMES;
  }
}

export class RavenQuill {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  lifeFrames = 0;
  ultimate = false;
  constructor(x, y, vx, vy, ultimate) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.ultimate = ultimate;
    this.lifeFrames = ultimate ? Bird.RAVEN_QUILL_ULTIMATE_LIFE_FRAMES : Bird.RAVEN_QUILL_LIFE_FRAMES;
  }
}

export class RavenSpecials {
  static use(bird, ultimate) {
    if (ultimate) {
      bird.specialRavenUnkindness();
      return;
    }
    switch (bird.selectRavenSpecialVariant()) {
      case 'NEUTRAL': {
        bird.specialRavenBlackQuill(false);
        break;
      }
      case 'SIDE': {
        bird.specialRavenShadowWarp(false);
        break;
      }
      case 'UP': {
        bird.specialRavenMurderLift(false);
        break;
      }
      case 'DOWN': {
        bird.specialRavenNevermore(false);
        break;
      }
    }
  }
  static active(bird) {
    return bird.ravenQuillCharging || bird.ravenSideTimer > 0 || bird.ravenLiftTimer > 0 || bird.ravenUltimateWindupTimer > 0 || bird.ravenUltimateTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.ravenNeutralReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.ravenSideReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.ravenLiftUsed;
      }
      case 'DOWN': {
        return bird.ravenDownReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectRavenSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectRavenSpecialVariant();
    let shieldConversion = RavenSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'RAVEN' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && (!RavenSpecials.active(bird) || variant === 'DOWN') && RavenSpecials.ready(bird, variant);
  }
  static reset(bird, clearObjects) {
    bird.ravenQuillCharging = false;
    bird.ravenQuillChargeFrames = 0;
    bird.ravenQuillChargeUltimate = false;
    bird.ravenSideTimer = 0;
    bird.ravenSideUltimate = false;
    bird.ravenSideEmpowered = false;
    bird.ravenSideResolved = false;
    bird.ravenLiftTimer = 0;
    bird.ravenLiftUltimate = false;
    bird.ravenLiftSnapped = false;
    bird.ravenUltimateWindupTimer = 0;
    bird.ravenUltimateFlockTimer = 0;
    bird.ravenUltimateFlockSpawned = false;
    bird.ravenUltimateFinalTargetIndex = -1;
    bird.ravenUltimateTimer = 0;
    Arrays.fill(bird.ravenSideHit, false);
    Arrays.fill(bird.ravenLiftHit, false);
    if (clearObjects) {
      bird.clearRavenSpecialObjects();
    }
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'RAVEN') {
      return;
    }
    if (RavenSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    RavenSpecials.reset(bird, false);
  }
}

export class RavenUltimatePortal {
  x = 0;
  y = 0;
  lifeFrames = 0;
  ageFrames = 0;
  radius = 0;
  angleOffset = 0;
  constructor(x, y, radius, angleOffset) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angleOffset = angleOffset;
    this.lifeFrames = Bird.RAVEN_ULTIMATE_PORTAL_LIFE_FRAMES;
  }
}

export class RavenUltimateRoute {
  startX = 0;
  startY = 0;
  endX = 0;
  endY = 0;
  lifeFrames = 0;
  ageFrames = 0;
  constructor(startX, startY, endX, endY) {
    this.startX = startX;
    this.startY = startY;
    this.endX = endX;
    this.endY = endY;
    this.lifeFrames = Bird.RAVEN_ULTIMATE_ROUTE_LIFE_FRAMES;
  }
}

export class RazorbillSpecials {
  static GUILLOTINE_WAKE_MOVE = "Razorbill Guillotine Wake";
  static SPECIAL_KNOCKBACK_MULTIPLIER = 1.25;
  static use(bird, ultimate) {
    if (ultimate) {
      RazorbillSpecials.guillotineWake(bird);
      return;
    }
    switch (bird.selectRazorbillSpecialVariant()) {
      case 'NEUTRAL': {
        RazorbillSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        RazorbillSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        RazorbillSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        RazorbillSpecials.counter(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    bird.razorbillStormTimer = Bird.RAZORBILL_STORM_RELEASE_FRAMES;
    bird.razorbillStormHoldFrames = 0;
    bird.razorbillStormUltimate = ultimate;
    bird.razorbillStormReleased = false;
    bird.razorbillStormReuseTimer = ultimate ? 44 : Bird.RAZORBILL_NEUTRAL_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 14));
    bird.vx *= 0.52;
    bird.vy = Math.min(bird.vy, ultimate ? -1.4 : -0.85);
    Arrays.fill(bird.razorbillStormHitCooldown, 0);
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " WHIPS UP AN ULT RAZOR STORM!" : " whips up a razor storm!"));
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.razorbillSideSpecialUsed = true;
    bird.razorbillSideReuseTimer = ultimate ? 18 : Bird.RAZORBILL_SIDE_REUSE_FRAMES;
    bird.specialCooldown = bird.razorbillSideReuseTimer;
    bird.specialMaxCooldown = bird.razorbillSideReuseTimer;
    bird.razorbillSideUltimate = ultimate;
    bird.bladeStormFrames = (ultimate ? Bird.RAZORBILL_DASH_FRAMES + 10 : Bird.RAZORBILL_DASH_FRAMES) + Bird.RAZORBILL_DASH_STARTUP_FRAMES;
    Arrays.fill(bird.razorbillDashHit, false);
    let dashSpeed = Math.max(30.0, Bird.RAZORBILL_DASH_SPEED * (ultimate ? 1.22 : 1.0) * bird.speedMultiplier);
    let verticalSpeed = Bird.RAZORBILL_DASH_VERTICAL_SPEED * clamp(Math.sqrt(Math.max(0.1, bird.speedMultiplier)), 0.9, 1.15);
    bird.razorbillDashVX = dir * dashSpeed;
    bird.razorbillDashVY = -verticalSpeed;
    bird.vx *= 0.25;
    bird.vy *= 0.35;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.RAZORBILL_DASH_STARTUP_FRAMES + 3));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 12 : 7);
    let trailReach = (ultimate ? 220.0 : 180.0) * bird.sizeMultiplier;
    let trailRise = trailReach * bird.razorbillDashVY / Math.max(1.0, Math.abs(bird.razorbillDashVX));
    RazorbillSpecials.emitSlashTrail(bird, bird.bodyCenterX() - dir * 40.0 * bird.sizeMultiplier, bird.bodyCenterY(), bird.bodyCenterX() + dir * trailReach, bird.bodyCenterY() + trailRise, ultimate ? 32 : 22, ultimate ? Color.GOLD.brighter() : Color.web("#80DEEA"));
  }
  static up(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.razorbillUpSpecialUsed = true;
    bird.razorbillShearDirection = dir;
    bird.razorbillShearTimer = ultimate ? Bird.RAZORBILL_SHEAR_FRAMES + 8 : Bird.RAZORBILL_SHEAR_FRAMES;
    bird.razorbillShearUltimate = ultimate;
    Arrays.fill(bird.razorbillShearHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    bird.canDoubleJump = true;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let endX = centerX + dir * (ultimate ? 124.0 : 92.0) * bird.sizeMultiplier;
    let endY = centerY - (ultimate ? 188.0 : 145.0) * bird.sizeMultiplier;
    bird.vx = bird.vx * 0.28 + dir * (ultimate ? 10.5 : 8.6) * bird.speedMultiplier;
    bird.vy = -Math.max(15.0, (ultimate ? 20.6 : 17.2) * bird.speedMultiplier);
    RazorbillSpecials.emitSlashTrail(bird, centerX - dir * 8.0 * bird.sizeMultiplier, centerY + 20.0 * bird.sizeMultiplier, endX, endY, ultimate ? 30 : 20, ultimate ? Color.GOLD.brighter() : Color.web("#B2EBF2"));
  }
  static counter(bird, ultimate) {
    bird.razorbillCounterTimer = ultimate ? Bird.RAZORBILL_COUNTER_WINDOW_FRAMES + 8 : Bird.RAZORBILL_COUNTER_WINDOW_FRAMES;
    bird.razorbillCounterReuseTimer = ultimate ? 42 : Bird.RAZORBILL_COUNTER_REUSE_FRAMES;
    bird.razorbillCounterWhiffTimer = 0;
    bird.razorbillCounterBurstTimer = 0;
    bird.razorbillCounterUltimate = ultimate;
    bird.razorbillCountered = false;
    bird.razorbillCounterAttemptActive = true;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.razorbillCounterTimer));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.vx *= 0.35;
    bird.vy *= 0.55;
    RazorbillSpecials.emitSlashBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), bird.facingDirection(), ultimate ? Color.GOLD : Color.web("#ECEFF1"), ultimate ? 22 : 14);
  }
  static counterWindowActive(bird) {
    return bird.type === 'RAZORBILL' && bird.health > 0 && bird.razorbillCounterTimer > 0 && bird.razorbillCounterAttemptActive && !bird.razorbillCountered;
  }
  static tryCounter(bird, attacker, scaledDamage) {
    if (!RazorbillSpecials.counterWindowActive(bird) || attacker === null || attacker === bird || attacker.health <= 0) {
      return false;
    }
    let ultimate = bird.razorbillCounterUltimate;
    bird.razorbillCountered = true;
    bird.razorbillCounterAttemptActive = false;
    bird.razorbillCounterTimer = 0;
    bird.razorbillCounterWhiffTimer = 0;
    bird.razorbillCounterBurstTimer = ultimate ? Bird.RAZORBILL_COUNTER_BURST_FRAMES + 5 : Bird.RAZORBILL_COUNTER_BURST_FRAMES;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.razorbillCounterBurstTimer));
    bird.stunTime = 0.0;
    bird.knockdownTimer = 0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.vx *= 0.18;
    bird.vy = Math.min(bird.vy * 0.25, -3.5);
    let dir = Math.sign(attacker.bodyCenterX() - bird.bodyCenterX());
    if (dir === 0.0) {
      dir = bird.facingDirection();
    }
    let rawDamage = (ultimate ? 14 : 10) + Math.trunc(Math.round(clamp(scaledDamage / 24.0, 0.0, 1.0) * (ultimate ? 7.0 : 4.0)));
    let oldHealth = attacker.health;
    let dealt = bird.applyUnshieldedDamageTo(attacker, rawDamage);
    if (dealt > 0) {
      bird.game.damageDealt[bird.playerIndex] += Math.trunc(dealt);
      if (bird.game.usesHealthDepletionKos() && attacker.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
    }
    attacker.vx += dir * (ultimate ? 13.0 : 9.2) * RazorbillSpecials.SPECIAL_KNOCKBACK_MULTIPLIER;
    attacker.vy -= (ultimate ? 10.2 : 7.0) * RazorbillSpecials.SPECIAL_KNOCKBACK_MULTIPLIER;
    attacker.applyStun(ultimate ? 42 : 28);
    RazorbillSpecials.emitSlashBurst(bird, attacker.bodyCenterX(), attacker.bodyCenterY(), dir, ultimate ? Color.GOLD.brighter() : Color.web("#ECEFF1"), ultimate ? 42 : 28);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 18 : 12);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 8 : 5);
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " ULT COUNTER CUT!" : " counter cut!"));
    return true;
  }
  static owner(bird) {
    return bird.type === 'RAZORBILL' || bird.mockingbirdCopiedNeutralFrom('RAZORBILL') || (bird.type === 'MOCKINGBIRD' && bird.mockingbirdCapturedType === 'RAZORBILL');
  }
  static applySpecialHit(bird, other, damage, launchX, launchY, ultimate) {
    if (other === null || !bird.canDamageTarget(other)) {
      return 0;
    }
    let oldHealth = other.health;
    let dealt = Math.trunc(bird.applyDamageTo(other, damage));
    if (dealt <= 0) {
      return 0;
    }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    other.vx += launchX * RazorbillSpecials.SPECIAL_KNOCKBACK_MULTIPLIER;
    other.vy += launchY * RazorbillSpecials.SPECIAL_KNOCKBACK_MULTIPLIER;
    if (other.health <= 0 && oldHealth > 0) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    RazorbillSpecials.emitSlashBurst(bird, other.bodyCenterX(), other.bodyCenterY(), Math.sign(launchX), ultimate ? Color.GOLD : Color.web("#80DEEA"), ultimate ? 18 : 12);
    return dealt;
  }
  static emitSlashTrail(bird, x1, y1, x2, y2, count, color) {
    let particles = bird.scaledParticleCount(count);
    for (let i = 0; i < particles; i++) {
      let t = bird.game.nextParticleRandom();
      let px = x1 + (x2 - x1) * t;
      let py = y1 + (y2 - y1) * t;
      let angle = Math.atan2(y2 - y1, x2 - x1) + Math.PI * 0.5 + (bird.game.nextParticleRandom() - 0.5) * 0.75;
      let speed = 2.5 + bird.game.nextParticleRandom() * 6.5;
      bird.game.particles.push(new Particle(px, py, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.6, color.deriveColor(0, 1, 1, 0.78)));
    }
  }
  static emitSlashBurst(bird, cx, cy, dir, color, count) {
    let baseAngle = dir === 0.0 ? 0.0 : (dir > 0.0 ? 0.0 : Math.PI);
    let particles = bird.scaledParticleCount(count);
    for (let i = 0; i < particles; i++) {
      let angle = baseAngle + (bird.game.nextParticleRandom() - 0.5) * 1.7;
      let speed = 4.5 + bird.game.nextParticleRandom() * 9.5;
      bird.game.particles.push(new Particle(cx + (bird.game.nextParticleRandom() - 0.5) * 18.0, cy + (bird.game.nextParticleRandom() - 0.5) * 18.0, Math.cos(angle) * speed, Math.sin(angle) * speed - 2.5, color.deriveColor(0, 1, 1, 0.82)));
    }
  }
  static active(bird) {
    return bird.razorbillStormTimer > 0 || bird.bladeStormFrames > 0 || bird.razorbillShearTimer > 0 || bird.razorbillCounterTimer > 0 || bird.razorbillCounterBurstTimer > 0 || bird.razorbillCounterWhiffTimer > 0 || bird.razorbillGuillotineTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.razorbillStormReuseTimer <= 0;
      }
      case 'SIDE': {
        return !bird.razorbillSideSpecialUsed && bird.razorbillSideReuseTimer <= 0 && bird.bladeStormFrames <= 0;
      }
      case 'UP': {
        return !bird.razorbillUpSpecialUsed && bird.razorbillShearTimer <= 0;
      }
      case 'DOWN': {
        return bird.razorbillCounterReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectRazorbillSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectRazorbillSpecialVariant();
    let shieldConversion = RazorbillSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'RAZORBILL' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !RazorbillSpecials.active(bird) && RazorbillSpecials.ready(bird, variant);
  }
  static reset(bird) {
    bird.bladeStormFrames = 0;
    bird.razorbillDashVX = 0.0;
    bird.razorbillDashVY = 0.0;
    bird.razorbillSideUltimate = false;
    Arrays.fill(bird.razorbillDashHit, false);
    bird.razorbillStormTimer = 0;
    bird.razorbillStormHoldFrames = 0;
    bird.razorbillStormUltimate = false;
    bird.razorbillStormReleased = false;
    Arrays.fill(bird.razorbillStormHitCooldown, 0);
    bird.razorbillShearTimer = 0;
    bird.razorbillShearUltimate = false;
    Arrays.fill(bird.razorbillShearHit, false);
    bird.razorbillCounterTimer = 0;
    bird.razorbillCounterWhiffTimer = 0;
    bird.razorbillCounterBurstTimer = 0;
    bird.razorbillCounterUltimate = false;
    bird.razorbillCountered = false;
    bird.razorbillCounterAttemptActive = false;
    bird.razorbillGuillotineTimer = 0;
    bird.razorbillGuillotineSlashIndex = 0;
    bird.razorbillGuillotineWakeTimer = 0;
    bird.razorbillGuillotineFinalResolved = false;
    bird.razorbillGuillotineAnchorX = 0.0;
    bird.razorbillGuillotineAnchorY = 0.0;
    bird.razorbillGuillotineTargetX = 0.0;
    bird.razorbillGuillotineTargetY = 0.0;
    bird.razorbillGuillotineLastStartX = 0.0;
    bird.razorbillGuillotineLastStartY = 0.0;
    bird.razorbillGuillotineLastEndX = 0.0;
    bird.razorbillGuillotineLastEndY = 0.0;
    bird.razorbillGuillotineWakeX1 = 0.0;
    bird.razorbillGuillotineWakeX2 = 0.0;
    bird.razorbillGuillotineWakeY = 0.0;
    Arrays.fill(bird.razorbillGuillotineHitCooldown, 0);
    Arrays.fill(bird.razorbillGuillotineWakeHitCooldown, 0);
  }
  static handleState(bird) {
    if (!RazorbillSpecials.owner(bird)) {
      return;
    }
    RazorbillSpecials.handleGuillotineWake(bird);
    if (bird.razorbillGuillotineTimer > 0) {
      return;
    }
    RazorbillSpecials.handleRisingStorm(bird);
    RazorbillSpecials.handleBladeStorm(bird);
    RazorbillSpecials.handleCliffShear(bird);
  }
  static guillotineWake(bird) {
    RazorbillSpecials.reset(bird);
    let target = RazorbillSpecials.nearestTarget(bird);
    let targetX = target === null ? bird.bodyCenterX() + bird.facingDirection() * 250.0 * bird.sizeMultiplier : target.bodyCenterX();
    let targetY = target === null ? bird.bodyCenterY() : target.bodyCenterY();
    bird.razorbillGuillotineTimer = Bird.RAZORBILL_GUILLOTINE_TOTAL_FRAMES;
    bird.razorbillGuillotineSlashIndex = 0;
    bird.razorbillGuillotineWakeTimer = 0;
    bird.razorbillGuillotineFinalResolved = false;
    bird.razorbillGuillotineAnchorX = bird.bodyCenterX();
    bird.razorbillGuillotineAnchorY = bird.bodyCenterY();
    bird.razorbillGuillotineTargetX = RazorbillSpecials.clamp(targetX, 64.0, 6000 - 64.0);
    bird.razorbillGuillotineTargetY = RazorbillSpecials.clamp(targetY, 96.0, 2400 - 42.0);
    RazorbillSpecials.setGuillotineChainLine(bird, 0);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.RAZORBILL_GUILLOTINE_WINDUP_FRAMES));
    bird.vx *= 0.08;
    bird.vy = Math.min(bird.vy * 0.15, -2.8);
    Arrays.fill(bird.razorbillGuillotineHitCooldown, 0);
    Arrays.fill(bird.razorbillGuillotineWakeHitCooldown, 0);
    let particles = bird.scaledParticleCount(48);
    for (let i = 0; i < particles; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let radius = 18.0 + bird.game.nextParticleRandom() * 58.0;
      let speed = 1.8 + bird.game.nextParticleRandom() * 5.4;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * radius, bird.bodyCenterY() + Math.sin(angle) * radius * 0.45, Math.cos(angle + Math.PI * 0.5) * speed, Math.sin(angle + Math.PI * 0.5) * speed - 1.6, Color.web("#8CEBFF", 0.82)));
    }
    bird.game.match.addToKillFeed(bird.shortName() + " OPENS THE GUILLOTINE WAKE!");
  }
  static handleGuillotineWake(bird) {
    if (bird.razorbillGuillotineWakeTimer > 0) {
      RazorbillSpecials.applyGuillotineWakeDamage(bird);
    }
    if (bird.razorbillGuillotineTimer <= 0) {
      return;
    }
    let elapsed = Bird.RAZORBILL_GUILLOTINE_TOTAL_FRAMES - bird.razorbillGuillotineTimer;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 4));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    if (elapsed < Bird.RAZORBILL_GUILLOTINE_WINDUP_FRAMES) {
      let hover = Math.sin(elapsed * 0.34) * 5.5 * bird.sizeMultiplier;
      RazorbillSpecials.moveToCenter(bird, bird.razorbillGuillotineAnchorX, bird.razorbillGuillotineAnchorY - 18.0 * bird.sizeMultiplier + hover);
      bird.vx = 0.0;
      bird.vy = 0.0;
      if (elapsed % 4 === 0) {
        RazorbillSpecials.emitGuillotineRiftParticles(bird, 7, Color.web("#31D9FF", 0.88));
      }
      return;
    }
    while (bird.razorbillGuillotineSlashIndex < Bird.RAZORBILL_GUILLOTINE_SLASH_COUNT && elapsed >= Bird.RAZORBILL_GUILLOTINE_WINDUP_FRAMES + bird.razorbillGuillotineSlashIndex * Bird.RAZORBILL_GUILLOTINE_SLASH_SPACING) {
      RazorbillSpecials.performGuillotineSlash(bird, bird.razorbillGuillotineSlashIndex);
      bird.razorbillGuillotineSlashIndex++;
    }
    if (!bird.razorbillGuillotineFinalResolved && elapsed >= Bird.RAZORBILL_GUILLOTINE_FINAL_FRAME) {
      RazorbillSpecials.performGuillotineFinal(bird);
    }
    let travelT = clamp((elapsed - Bird.RAZORBILL_GUILLOTINE_WINDUP_FRAMES) / Math.max(1, Bird.RAZORBILL_GUILLOTINE_FINAL_FRAME - Bird.RAZORBILL_GUILLOTINE_WINDUP_FRAMES), 0.0, 1.0);
    let orbit = 96.0 * bird.sizeMultiplier;
    let angle = travelT * Math.PI * 2.0 * 1.65;
    RazorbillSpecials.moveToCenter(bird, bird.razorbillGuillotineTargetX + Math.cos(angle) * orbit, bird.razorbillGuillotineTargetY + Math.sin(angle) * orbit * 0.48 - 18.0 * bird.sizeMultiplier);
    bird.vx = 0.0;
    bird.vy = 0.0;
    if (elapsed % 5 === 0) {
      RazorbillSpecials.emitGuillotineRiftParticles(bird, 5, Color.web("#E8FBFF", 0.84));
    }
  }
  static performGuillotineSlash(bird, slashIndex) {
    RazorbillSpecials.setGuillotineChainLine(bird, slashIndex);
    let sx = bird.razorbillGuillotineLastStartX;
    let sy = bird.razorbillGuillotineLastStartY;
    let ex = bird.razorbillGuillotineLastEndX;
    let ey = bird.razorbillGuillotineLastEndY;
    let dx = ex - sx;
    let dy = ey - sy;
    let mag = Math.max(0.001, Math.hypot(dx, dy));
    let normalX = -dy / mag;
    let normalY = dx / mag;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let index = other.playerIndex;
      if (index < 0 || index >= bird.razorbillGuillotineHitCooldown.length) { continue; }
      if (bird.razorbillGuillotineHitCooldown[index] > 0) { continue; }
      let distance = RazorbillSpecials.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), sx, sy, ex, ey);
      if (distance > 38.0 * bird.sizeMultiplier + other.combatRadius()) { continue; }
      let dir = Math.sign(other.bodyCenterX() - bird.razorbillGuillotineTargetX);
      if (dir === 0.0) { dir = bird.facingDirection(); }
      let damage = Math.max(4, Math.trunc(Math.round((5.0 + slashIndex * 0.45) * bird.powerMultiplier)));
      let dealt = RazorbillSpecials.applySpecialHit(bird, other, damage, dir * 3.4 + normalX * 3.2, -5.2 + normalY * 1.2, true);
      if (dealt > 0) {
        bird.razorbillGuillotineHitCooldown[index] = 7;
        hitAny = true;
      }
    }
    RazorbillSpecials.emitSlashTrail(bird, sx, sy, ex, ey, 16, Color.web("#8CEBFF"));
    RazorbillSpecials.emitSlashBurst(bird, ex, ey, Math.sign(ex - sx), Color.web("#E8FBFF"), 14);
    RazorbillSpecials.moveToCenter(bird, ex, ey);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 11 : 6);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 3 : 1);
  }
  static performGuillotineFinal(bird) {
    bird.razorbillGuillotineFinalResolved = true;
    let surfaceY = RazorbillSpecials.findWakeSurfaceY(bird, bird.razorbillGuillotineTargetX, bird.razorbillGuillotineTargetY);
    let x = bird.razorbillGuillotineTargetX;
    let startY = Math.max(72.0, bird.razorbillGuillotineTargetY - 265.0 * bird.sizeMultiplier);
    let endY = surfaceY + 28.0 * bird.sizeMultiplier;
    bird.razorbillGuillotineLastStartX = x;
    bird.razorbillGuillotineLastStartY = startY;
    bird.razorbillGuillotineLastEndX = x;
    bird.razorbillGuillotineLastEndY = endY;
    bird.razorbillGuillotineWakeX1 = RazorbillSpecials.clamp(x - 190.0 * bird.sizeMultiplier, 16.0, 6000 - 16.0);
    bird.razorbillGuillotineWakeX2 = RazorbillSpecials.clamp(x + 190.0 * bird.sizeMultiplier, 16.0, 6000 - 16.0);
    bird.razorbillGuillotineWakeY = surfaceY;
    bird.razorbillGuillotineWakeTimer = Bird.RAZORBILL_GUILLOTINE_WAKE_FRAMES;
    Arrays.fill(bird.razorbillGuillotineWakeHitCooldown, 0);
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let distance = RazorbillSpecials.pointToSegmentDistance(other.bodyCenterX(), other.bodyCenterY(), bird.razorbillGuillotineLastStartX, bird.razorbillGuillotineLastStartY, bird.razorbillGuillotineLastEndX, bird.razorbillGuillotineLastEndY);
      if (distance > 58.0 * bird.sizeMultiplier + other.combatRadius()) { continue; }
      let dir = Math.sign(other.bodyCenterX() - x);
      if (dir === 0.0) { dir = bird.facingDirection(); }
      let dealt = RazorbillSpecials.applySpecialHit(bird, other, Math.max(12, Math.trunc(Math.round(14.0 * bird.powerMultiplier))), dir * 6.5, -18.0, true);
      if (dealt > 0) {
        hitAny = true;
        other.applyStun(18);
      }
    }
    RazorbillSpecials.emitSlashTrail(bird, x, startY, x, endY, 36, Color.web("#E8FBFF"));
    RazorbillSpecials.emitSlashBurst(bird, x, surfaceY - 42.0 * bird.sizeMultiplier, bird.facingDirection(), Color.web("#31D9FF"), 42);
    RazorbillSpecials.moveToCenter(bird, x + bird.facingDirection() * 72.0 * bird.sizeMultiplier, Math.max(96.0, surfaceY - 108.0 * bird.sizeMultiplier));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 22 : 16);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 7 : 4);
    bird.game.match.addToKillFeed(bird.shortName() + " DROPS THE GUILLOTINE!");
  }
  static applyGuillotineWakeDamage(bird) {
    let left = Math.min(bird.razorbillGuillotineWakeX1, bird.razorbillGuillotineWakeX2);
    let right = Math.max(bird.razorbillGuillotineWakeX1, bird.razorbillGuillotineWakeX2);
    let wakeY = bird.razorbillGuillotineWakeY;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let index = other.playerIndex;
      if (index < 0 || index >= bird.razorbillGuillotineWakeHitCooldown.length) { continue; }
      if (bird.razorbillGuillotineWakeHitCooldown[index] > 0) { continue; }
      let cx = other.bodyCenterX();
      if (cx < left - other.combatHalfWidth() || cx > right + other.combatHalfWidth()) { continue; }
      let bottomDistance = Math.abs(other.bodyBottomY() - wakeY);
      let centerDistance = Math.abs(other.bodyCenterY() - wakeY);
      if (bottomDistance > 44.0 * bird.sizeMultiplier && centerDistance > 82.0 * bird.sizeMultiplier) { continue; }
      let dir = Math.sign(cx - (left + right) * 0.5);
      if (dir === 0.0) { dir = bird.facingDirection(); }
      let dealt = RazorbillSpecials.applySpecialHit(bird, other, Math.max(2, Math.trunc(Math.round(3.0 * bird.powerMultiplier))), dir * 2.2, -2.8, true);
      if (dealt > 0) {
        bird.razorbillGuillotineWakeHitCooldown[index] = 24;
      }
    }
    if (bird.razorbillGuillotineWakeTimer % 9 === 0) {
      RazorbillSpecials.emitSlashTrail(bird, left + bird.game.nextParticleRandom() * Math.max(1.0, right - left), wakeY + 2.0 * bird.sizeMultiplier, left + bird.game.nextParticleRandom() * Math.max(1.0, right - left), wakeY - (18.0 + bird.game.nextParticleRandom() * 34.0) * bird.sizeMultiplier, 4, Color.web("#31D9FF"));
    }
  }
  static nearestTarget(bird) {
    let best = null;
    let bestDistance = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let distance = Math.hypot(other.bodyCenterX() - bird.bodyCenterX(), other.bodyCenterY() - bird.bodyCenterY());
      if (distance < bestDistance) {
        bestDistance = distance;
        best = other;
      }
    }
    return best;
  }
  static setGuillotineChainLine(bird, slashIndex) {
    let s = bird.sizeMultiplier;
    let targetX = bird.razorbillGuillotineTargetX;
    let targetY = bird.razorbillGuillotineTargetY;
    let side = ((slashIndex & 1) === 0 ? 1.0 : -1.0) * bird.facingDirection();
    let reach = (230.0 + slashIndex * 18.0) * s;
    let high = (142.0 + (slashIndex % 3) * 24.0) * s;
    let low = (72.0 + slashIndex * 8.0) * s;
    if (slashIndex % 3 === 0) {
      bird.razorbillGuillotineLastStartX = RazorbillSpecials.clamp(targetX - side * reach, 24.0, 6000 - 24.0);
      bird.razorbillGuillotineLastStartY = RazorbillSpecials.clamp(targetY - high, 36.0, 2400 + 80.0);
      bird.razorbillGuillotineLastEndX = RazorbillSpecials.clamp(targetX + side * reach, 24.0, 6000 - 24.0);
      bird.razorbillGuillotineLastEndY = RazorbillSpecials.clamp(targetY + low, 36.0, 2400 + 80.0);
    } else { if (slashIndex % 3 === 1) {
      bird.razorbillGuillotineLastStartX = RazorbillSpecials.clamp(targetX + side * reach, 24.0, 6000 - 24.0);
      bird.razorbillGuillotineLastStartY = RazorbillSpecials.clamp(targetY - high * 0.42, 36.0, 2400 + 80.0);
      bird.razorbillGuillotineLastEndX = RazorbillSpecials.clamp(targetX - side * reach, 24.0, 6000 - 24.0);
      bird.razorbillGuillotineLastEndY = RazorbillSpecials.clamp(targetY + low * 0.35, 36.0, 2400 + 80.0);
    } else {
      bird.razorbillGuillotineLastStartX = RazorbillSpecials.clamp(targetX - side * reach * 0.62, 24.0, 6000 - 24.0);
      bird.razorbillGuillotineLastStartY = RazorbillSpecials.clamp(targetY + low * 0.58, 36.0, 2400 + 80.0);
      bird.razorbillGuillotineLastEndX = RazorbillSpecials.clamp(targetX + side * reach * 0.62, 24.0, 6000 - 24.0);
      bird.razorbillGuillotineLastEndY = RazorbillSpecials.clamp(targetY - high * 0.72, 36.0, 2400 + 80.0);
    } }
  }
  static emitGuillotineRiftParticles(bird, count, color) {
    let particles = bird.scaledParticleCount(count);
    for (let i = 0; i < particles; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let radius = 30.0 + bird.game.nextParticleRandom() * 92.0;
      bird.game.particles.push(new Particle(bird.razorbillGuillotineTargetX + Math.cos(angle) * radius, bird.razorbillGuillotineTargetY + Math.sin(angle) * radius * 0.45, -Math.cos(angle) * (1.8 + bird.game.nextParticleRandom() * 3.2), -Math.sin(angle) * (1.2 + bird.game.nextParticleRandom() * 2.4) - 1.0, color));
    }
  }
  static findWakeSurfaceY(bird, x, referenceY) {
    let best = 2400;
    for (let platform of bird.game.platforms) {
      if (platform === null || platform.w <= 0.0 || platform.h <= 0.0) { continue; }
      let caveCeiling = platform.y <= 1.0 && platform.h >= 60.0 && platform.w >= 6000 - 10.0;
      if (caveCeiling) { continue; }
      if (x < platform.x - 26.0 || x > platform.x + platform.w + 26.0) { continue; }
      if (platform.y < referenceY - 70.0) { continue; }
      if (platform.y < best) {
        best = platform.y;
      }
    }
    return best;
  }
  static pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    let dx = x2 - x1;
    let dy = y2 - y1;
    let lenSq = dx * dx + dy * dy;
    if (lenSq <= 1.0E-4) {
      return Math.hypot(px - x1, py - y1);
    }
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    if (t < 0.0) { t = 0.0; }
    if (t > 1.0) { t = 1.0; }
    let closestX = x1 + dx * t;
    let closestY = y1 + dy * t;
    return Math.hypot(px - closestX, py - closestY);
  }
  static moveToCenter(bird, centerX, centerY) {
    let halfW = bird.bodyWidth() * 0.5;
    let halfH = bird.bodyHeight() * 0.5;
    let clampedX = RazorbillSpecials.clamp(centerX, halfW + 12.0, 6000 - halfW - 12.0);
    let clampedY = RazorbillSpecials.clamp(centerY, 44.0 + halfH, 2400 + 70.0);
    bird.x = clampedX - halfW;
    bird.y = clampedY - halfH;
  }
  static clamp(value, min, max) {
    if (max < min) {
      return min;
    }
    return Math.max(min, Math.min(max, value));
  }
  static handleRisingStorm(bird) {
    if (bird.razorbillStormTimer <= 0) {
      return;
    }
    let maxHoldFrames = bird.razorbillStormUltimate ? Bird.RAZORBILL_STORM_MAX_HOLD_FRAMES + 24 : Bird.RAZORBILL_STORM_MAX_HOLD_FRAMES;
    let canHold = bird.specialHeld() && !bird.razorbillStormReleased && bird.razorbillStormHoldFrames < maxHoldFrames;
    if (canHold) {
      bird.razorbillStormTimer = Math.max(bird.razorbillStormTimer, Bird.RAZORBILL_STORM_RELEASE_FRAMES);
      bird.razorbillStormHoldFrames++;
    } else {
      RazorbillSpecials.releaseStorm(bird);
    }
    if (!bird.razorbillStormReleased) {
      let inputDir = bird.horizontalInputDirection();
      if (inputDir !== 0) {
        bird.facingRight = inputDir > 0;
        bird.vx = clamp(bird.vx * 0.8 + inputDir * (bird.razorbillStormUltimate ? 0.72 : 0.52), -4.8, 4.8);
      } else {
        bird.vx *= 0.86;
      }
      let holdRatio = clamp(bird.razorbillStormHoldFrames / Bird.RAZORBILL_STORM_MAX_HOLD_FRAMES, 0.0, 1.0);
      bird.vy = Math.min(bird.vy, -(bird.razorbillStormUltimate ? 1.75 : 1.25) - holdRatio * (bird.razorbillStormUltimate ? 1.1 : 0.75));
      bird.y = Math.max(96.0, bird.y - (bird.razorbillStormUltimate ? 0.22 : 0.14));
      bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 4));
      if ((bird.razorbillStormHoldFrames + bird.razorbillStormTimer) % 3 === 0) {
        let slash = bird.razorbillStormUltimate ? Color.GOLD.brighter() : Color.web("#CFD8DC");
        let angle = (bird.razorbillStormHoldFrames * 0.56) % (Math.PI * 2.0);
        for (let i = 0; i < (bird.razorbillStormUltimate ? 4 : 3); i++) {
          let a = angle + i * Math.PI * 2.0 / (bird.razorbillStormUltimate ? 4 : 3);
          let orbit = (34.0 + bird.game.nextParticleRandom() * 42.0) * bird.sizeMultiplier;
          bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(a) * orbit, bird.bodyCenterY() + Math.sin(a) * orbit * 0.72, -Math.sin(a) * (3.0 + bird.game.nextParticleRandom() * 3.2), Math.cos(a) * (2.2 + bird.game.nextParticleRandom() * 2.6) - 2.0, slash.deriveColor(0, 1, 1, 0.82)));
        }
      }
      return;
    }
    bird.vx *= 0.91;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 3));
    if (bird.razorbillStormTimer % 2 === 0) {
      let slash = bird.razorbillStormUltimate ? Color.GOLD.brighter() : Color.web("#ECEFF1");
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let distance = (46.0 + bird.game.nextParticleRandom() * 46.0) * bird.sizeMultiplier;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + Math.cos(angle) * distance, bird.bodyCenterY() + Math.sin(angle) * distance * 0.72, Math.cos(angle) * (2.6 + bird.game.nextParticleRandom() * 3.8), Math.sin(angle) * (1.9 + bird.game.nextParticleRandom() * 2.8) - 1.0, slash.deriveColor(0, 1, 1, 0.78)));
    }
  }
  static releaseStorm(bird) {
    if (bird.razorbillStormReleased || bird.razorbillStormTimer <= 0) {
      return;
    }
    bird.razorbillStormReleased = true;
    bird.razorbillStormTimer = Math.max(bird.razorbillStormTimer, Bird.RAZORBILL_STORM_RELEASE_FRAMES);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.RAZORBILL_STORM_RELEASE_FRAMES + 3));
    bird.vx *= 0.72;
    bird.vy = Math.min(bird.vy, bird.razorbillStormUltimate ? -2.8 : -2.0);
    bird.game.match.sounds.playJalapenoSfx();
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let holdRatio = clamp(bird.razorbillStormHoldFrames / Bird.RAZORBILL_STORM_MAX_HOLD_FRAMES, 0.0, 1.0);
    let radius = ((bird.razorbillStormUltimate ? 118.0 : 94.0) + holdRatio * (bird.razorbillStormUltimate ? 34.0 : 24.0)) * bird.sizeMultiplier;
    let verticalRadius = ((bird.razorbillStormUltimate ? 100.0 : 82.0) + holdRatio * (bird.razorbillStormUltimate ? 26.0 : 18.0)) * bird.sizeMultiplier;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > radius + other.combatHalfWidth() || Math.abs(dy) > verticalRadius + other.combatHalfHeight()) {
        continue;
      }
      let dir = Math.sign(dx);
      if (dir === 0.0) {
        dir = bird.facingDirection();
      }
      let stormDamage = (bird.razorbillStormUltimate ? 7.0 : 4.0) + holdRatio * (bird.razorbillStormUltimate ? 18.0 : 13.0);
      let dmg = Math.max(3, Math.trunc(Math.round(stormDamage * bird.powerMultiplier)));
      let dealt = RazorbillSpecials.applySpecialHit(bird, other, dmg, dir * ((bird.razorbillStormUltimate ? 8.6 : 6.6) + holdRatio * (bird.razorbillStormUltimate ? 2.6 : 1.8)), -((bird.razorbillStormUltimate ? 10.5 : 8.0) + holdRatio * (bird.razorbillStormUltimate ? 3.0 : 2.0)), bird.razorbillStormUltimate);
      if (dealt > 0) {
        hitAny = true;
      }
    }
    let slash = bird.razorbillStormUltimate ? Color.GOLD.brighter() : Color.web("#ECEFF1");
    let bladeCount = bird.razorbillStormUltimate ? 10 : 8;
    let spin = bird.razorbillStormHoldFrames * 0.13;
    for (let i = 0; i < bladeCount; i++) {
      let angle = spin + i * Math.PI * 2.0 / bladeCount;
      let inner = (20.0 + bird.game.nextParticleRandom() * 10.0) * bird.sizeMultiplier;
      let outer = radius * (0.72 + bird.game.nextParticleRandom() * 0.22);
      RazorbillSpecials.emitSlashTrail(bird, centerX + Math.cos(angle) * inner, centerY + Math.sin(angle) * inner * 0.74, centerX + Math.cos(angle) * outer, centerY + Math.sin(angle) * outer * 0.74, bird.razorbillStormUltimate ? 5 : 3, slash);
    }
    RazorbillSpecials.emitSlashBurst(bird, centerX, centerY, bird.facingDirection(), slash, bird.razorbillStormUltimate ? 24 : 16);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? (bird.razorbillStormUltimate ? 16 : 11) : 6);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? (bird.razorbillStormUltimate ? 7 : 5) : 2);
  }
  static handleBladeStorm(bird) {
    if (bird.bladeStormFrames <= 0) { return; }
    let activeFrames = bird.razorbillSideUltimate ? Bird.RAZORBILL_DASH_FRAMES + 10 : Bird.RAZORBILL_DASH_FRAMES;
    if (bird.bladeStormFrames > activeFrames) {
      bird.vx *= 0.62;
      bird.vy *= 0.78;
      bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 3));
      return;
    }
    let dashX = bird.razorbillDashVX;
    let dashY = bird.razorbillDashVY;
    let dashMag = Math.hypot(dashX, dashY);
    if (dashMag < 0.1) {
      let dir = bird.facingRight ? 1.0 : -1.0;
      let dashSpeed = Math.max(30.0, Bird.RAZORBILL_DASH_SPEED * bird.speedMultiplier);
      bird.razorbillDashVX = dir * dashSpeed;
      bird.razorbillDashVY = -Bird.RAZORBILL_DASH_VERTICAL_SPEED;
      dashX = bird.razorbillDashVX;
      dashY = bird.razorbillDashVY;
      dashMag = Math.hypot(dashX, dashY);
    }
    bird.facingRight = dashX > 0.0;
    bird.vx = dashX;
    bird.vy = dashY;
    let dirX = dashX / dashMag;
    let dirY = dashY / dashMag;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.razorbillDashHit.length) { continue; }
      if (bird.razorbillDashHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let dist = Math.hypot(dx, dy);
      if (dist > 85 + other.combatRadius()) { continue; }
      let dmg = Math.max(5, Math.trunc(Math.round((bird.razorbillSideUltimate ? 10 : 7) * bird.powerMultiplier)));
      let dealt = RazorbillSpecials.applySpecialHit(bird, other, dmg, dirX * (bird.razorbillSideUltimate ? 10.5 : 8.0), dirY * 8.0 - (bird.razorbillSideUltimate ? 4.2 : 2.8), bird.razorbillSideUltimate);
      if (dealt <= 0) { continue; }
      bird.razorbillDashHit[other.playerIndex] = true;
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 11);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 3);
    }
    if (bird.bladeStormFrames % 2 === 0) {
      for (let i = 0; i < 7; i++) {
        let angle = Math.atan2(dirY, dirX) + Math.PI + (bird.game.nextParticleRandom() - 0.5) * 0.9;
        let speed = 4 + bird.game.nextParticleRandom() * 6;
        bird.game.particles.push(new Particle(bird.x + 40 + (bird.game.nextParticleRandom() - 0.5) * 16, bird.y + 40 + (bird.game.nextParticleRandom() - 0.5) * 16, Math.cos(angle) * speed, Math.sin(angle) * speed, Color.WHITE.deriveColor(0, 1, 1, 0.9)));
      }
    }
  }
  static handleCliffShear(bird) {
    if (bird.razorbillShearTimer <= 0) {
      return;
    }
    let dir = bird.razorbillShearDirection === 0 ? bird.facingDirection() : bird.razorbillShearDirection;
    let phase = clamp(bird.razorbillShearTimer / (bird.razorbillShearUltimate ? Bird.RAZORBILL_SHEAR_FRAMES + 8 : Bird.RAZORBILL_SHEAR_FRAMES), 0.0, 1.0);
    bird.vx = bird.vx * 0.86 + dir * (bird.razorbillShearUltimate ? 2.0 : 1.5);
    bird.vy = Math.min(bird.vy, -3.0 - phase * (bird.razorbillShearUltimate ? 7.8 : 5.8));
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.razorbillShearHit.length) { continue; }
      if (bird.razorbillShearHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      if (dir > 0 && dx < -other.combatHalfWidth() * 0.25) { continue; }
      if (dir < 0 && dx > other.combatHalfWidth() * 0.25) { continue; }
      if (Math.abs(dx) > (bird.razorbillShearUltimate ? 118.0 : 96.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy > 48.0 * bird.sizeMultiplier + other.combatHalfHeight() || dy < -(bird.razorbillShearUltimate ? 150.0 : 118.0) * bird.sizeMultiplier - other.combatHalfHeight()) {
        continue;
      }
      let dealt = RazorbillSpecials.applySpecialHit(bird, other, bird.razorbillShearUltimate ? 9 : 6, dir * (bird.razorbillShearUltimate ? 7.5 : 5.6), bird.razorbillShearUltimate ? -12.0 : -9.0, bird.razorbillShearUltimate);
      if (dealt > 0) {
        bird.razorbillShearHit[other.playerIndex] = true;
      }
    }
    if (bird.razorbillShearTimer % 4 === 0) {
      let cx = bird.bodyCenterX();
      let cy = bird.bodyCenterY();
      RazorbillSpecials.emitSlashTrail(bird, cx - dir * 18.0 * bird.sizeMultiplier, cy + 20.0 * bird.sizeMultiplier, cx + dir * 72.0 * bird.sizeMultiplier, cy - 92.0 * bird.sizeMultiplier, bird.razorbillShearUltimate ? 9 : 6, bird.razorbillShearUltimate ? Color.GOLD : Color.web("#B2EBF2"));
    }
  }
}

export class RoadrunnerPaintedRoad {
  x = 0;
  y = 0;
  direction = 0;
  ultimate = false;
  hitCooldown = Array(48).fill(0);
  lifeFrames = 0;
  ageFrames = 0;
  ownerBoostCooldown = 0;
  usesRemaining = 0;
  collapseTimer = 0;
  fadeTimer = 0;
  collapsed = false;
  ownerClearedRoad = false;
  constructor(x, y, direction, ultimate) {
    this.x = x;
    this.y = y;
    this.direction = direction === 0 ? 1 : direction;
    this.ultimate = ultimate;
    this.lifeFrames = ultimate ? Bird.ROADRUNNER_PAINTED_ROAD_LIFE_FRAMES + 120 : Bird.ROADRUNNER_PAINTED_ROAD_LIFE_FRAMES;
    this.usesRemaining = Bird.ROADRUNNER_PAINTED_ROAD_USES;
  }
}

export class RoadrunnerSpecials {
  static REDLINE_EXECUTION_MOVE = "Redline Execution";
  static MOMENTUM_BUILD_GRACE_FRAMES = 48;
  static MOMENTUM_HIT_GRACE_FRAMES = 72;
  static MOMENTUM_STUN_DECAY_PER_FRAME = 0.75;
  static MOMENTUM_GROUND_DECAY_PER_FRAME = 0.22;
  static MOMENTUM_AIR_DECAY_PER_FRAME = 0.12;
  static MAX_MOMENTUM_DAMAGE_REDUCTION = 0.18;
  static MAX_MOMENTUM_DAMAGE_BONUS = 0.12;
  static CORE_SPECIAL_KNOCKBACK_MULTIPLIER = 1.15;
  static BEEP_MOMENTUM_COST = 0.26;
  static RICOCHET_MOMENTUM_COST = 0.24;
  static DUST_DEVIL_MOMENTUM_COST = 0.2;
  static use(bird, ultimate) {
    if (ultimate) {
      RoadrunnerSpecials.startRedlineExecution(bird);
      return;
    }
    switch (bird.selectRoadrunnerSpecialVariant()) {
      case 'NEUTRAL': {
        RoadrunnerSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        RoadrunnerSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        RoadrunnerSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        RoadrunnerSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static activateSandstorm(bird) {
    bird.roadrunnerSandstormTimer = Math.max(bird.roadrunnerSandstormTimer, Bird.ROADRUNNER_SANDSTORM_FRAMES);
    bird.roadrunnerSandGustTimer = 0;
    Arrays.fill(bird.roadrunnerSandHitCooldown, 0);
    bird.roadrunnerMomentum = Bird.ROADRUNNER_MOMENTUM_MAX;
    bird.roadrunnerMomentumFxTimer = Math.max(bird.roadrunnerMomentumFxTimer, 90);
    bird.speedMultiplier = Math.max(bird.speedMultiplier, bird.baseSpeedMultiplier * Bird.ROADRUNNER_SANDSTORM_SPEED_SCALE);
    bird.speedTimer = Math.max(bird.speedTimer, Bird.ROADRUNNER_SANDSTORM_FRAMES + 45);
    bird.hoverRegenTimer = Math.max(bird.hoverRegenTimer, Bird.ROADRUNNER_SANDSTORM_FRAMES);
    bird.hoverRegenMultiplier = Math.max(bird.hoverRegenMultiplier, 1.12);
    bird.game.match.addToKillFeed(bird.shortName() + " ASCENDED IN A GODSTORM!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 28);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 12);
    RoadrunnerSpecials.unleashSandGust(bird, true);
  }
  static startRedlineExecution(bird) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    RoadrunnerSpecials.clearNormalActionState(bird);
    RoadrunnerSpecials.clearRedlineState(bird);
    let startX = bird.bodyCenterX();
    let startY = bird.bodyCenterY() - 4.0 * bird.sizeMultiplier;
    let leftBound = bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() + 70.0 * bird.sizeMultiplier : 70.0 * bird.sizeMultiplier;
    let rightBound = bird.usesIslandBounds() ? bird.game.battlefieldRightBound() - 70.0 * bird.sizeMultiplier : 6000 - 70.0 * bird.sizeMultiplier;
    if (leftBound > rightBound) {
      let midpoint = (leftBound + rightBound) * 0.5;
      leftBound = midpoint;
      rightBound = midpoint;
    }
    let rawEndX = startX + dir * Bird.ROADRUNNER_REDLINE_RANGE * bird.sizeMultiplier;
    let endX = clamp(rawEndX, leftBound, rightBound);
    bird.roadrunnerRedlineTimer = Bird.ROADRUNNER_REDLINE_DASH_FRAMES;
    bird.roadrunnerRedlineRecoveryTimer = 0;
    bird.roadrunnerRedlineCinematic = false;
    bird.roadrunnerRedlineDirection = dir;
    bird.roadrunnerRedlineStrikeIndex = 0;
    bird.roadrunnerRedlineFinalResolved = false;
    bird.roadrunnerRedlineStartX = startX;
    bird.roadrunnerRedlineStartY = startY;
    bird.roadrunnerRedlineEndX = endX;
    bird.roadrunnerRedlineEndY = startY;
    bird.roadrunnerRedlineAnchorX = startX;
    bird.roadrunnerRedlineAnchorY = startY;
    bird.roadrunnerRedlineLastStartX = startX;
    bird.roadrunnerRedlineLastStartY = startY;
    bird.roadrunnerRedlineLastEndX = startX;
    bird.roadrunnerRedlineLastEndY = startY;
    Arrays.fill(bird.roadrunnerRedlineCaught, false);
    bird.vx = dir * Bird.ROADRUNNER_REDLINE_DASH_SPEED;
    bird.vy *= 0.08;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.ROADRUNNER_REDLINE_DASH_FRAMES + 8));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.roadrunnerMomentum = Bird.ROADRUNNER_MOMENTUM_MAX;
    bird.roadrunnerMomentumFxTimer = Math.max(bird.roadrunnerMomentumFxTimer, 72);
    bird.game.match.addToKillFeed(bird.shortName() + " ENTERED THE REDLINE!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 9);
    RoadrunnerSpecials.emitBurstDust(bird, startX - dir * 20.0 * bird.sizeMultiplier, bird.bodyBottomY() - 10.0 * bird.sizeMultiplier, dir, 38, Color.web("#FF1744"));
  }
  static momentumRatio(bird) {
    return clamp(bird.roadrunnerMomentum / Bird.ROADRUNNER_MOMENTUM_MAX, 0.0, 1.0);
  }
  static incomingDamageMultiplier(bird) {
    if (bird === null || bird.type !== 'ROADRUNNER') {
      return 1.0;
    }
    return 1.0 - RoadrunnerSpecials.momentumRatio(bird) * RoadrunnerSpecials.MAX_MOMENTUM_DAMAGE_REDUCTION;
  }
  static outgoingDamageMultiplier(bird) {
    if (bird === null || bird.type !== 'ROADRUNNER') {
      return 1.0;
    }
    return 1.0 + RoadrunnerSpecials.momentumRatio(bird) * RoadrunnerSpecials.MAX_MOMENTUM_DAMAGE_BONUS;
  }
  static addMomentum(bird, amount) {
    if (bird.type !== 'ROADRUNNER' || amount <= 0.0) {
      return;
    }
    let before = bird.roadrunnerMomentum;
    bird.roadrunnerMomentum = clamp(bird.roadrunnerMomentum + amount, 0.0, Bird.ROADRUNNER_MOMENTUM_MAX);
    bird.roadrunnerMomentumGraceTimer = Math.max(bird.roadrunnerMomentumGraceTimer, RoadrunnerSpecials.MOMENTUM_BUILD_GRACE_FRAMES);
    if (bird.roadrunnerMomentum > before + 0.5) {
      bird.roadrunnerMomentumFxTimer = Math.max(bird.roadrunnerMomentumFxTimer, 18);
    }
  }
  static onHitLanded(bird) {
    if (bird === null || bird.type !== 'ROADRUNNER' || bird.health <= 0) {
      return;
    }
    bird.roadrunnerMomentumGraceTimer = Math.max(bird.roadrunnerMomentumGraceTimer, RoadrunnerSpecials.MOMENTUM_HIT_GRACE_FRAMES);
    bird.roadrunnerMomentumFxTimer = Math.max(bird.roadrunnerMomentumFxTimer, 24);
  }
  static onDamageTaken(bird, scaledDamage) {
    if (bird === null || bird.type !== 'ROADRUNNER' || scaledDamage <= 0.0) {
      return;
    }
    let momentumLoss = clamp(4.0 + scaledDamage * 0.45, 6.0, 18.0);
    bird.roadrunnerMomentum = Math.max(0.0, bird.roadrunnerMomentum - momentumLoss);
    bird.roadrunnerMomentumFxTimer = Math.max(bird.roadrunnerMomentumFxTimer, 12);
  }
  static spendMomentum(bird, fraction) {
    if (fraction <= 0.0) {
      return;
    }
    bird.roadrunnerMomentum = Math.max(0.0, bird.roadrunnerMomentum * (1.0 - fraction));
  }
  static neutral(bird, ultimate) {
    bird.roadrunnerBeepCharging = true;
    bird.roadrunnerBeepChargeFrames = Math.max(1, bird.roadrunnerBeepChargeFrames);
    bird.roadrunnerBeepMaxChargeHoldFrames = 0;
    bird.roadrunnerBeepUltimate = ultimate;
    let inputDir = bird.horizontalInputDirection();
    bird.roadrunnerBeepDirection = inputDir === 0 ? bird.facingDirection() : inputDir;
    bird.facingRight = bird.roadrunnerBeepDirection > 0;
    Arrays.fill(bird.roadrunnerBeepHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 8));
    bird.vx *= bird.isOnGround() ? 0.72 : 0.84;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " wound up a golden Beep-Beep Blitz!");
    }
  }
  static releaseBeepBlitz(bird) {
    if (!bird.roadrunnerBeepCharging) {
      return;
    }
    let chargeFrames = bird.roadrunnerBeepChargeFrames;
    bird.roadrunnerBeepCharging = false;
    bird.roadrunnerBeepChargeFrames = 0;
    bird.roadrunnerBeepMaxChargeHoldFrames = 0;
    bird.roadrunnerBeepBurstTimer = bird.roadrunnerBeepUltimate ? Bird.ROADRUNNER_BEEP_BURST_FRAMES + 4 : Bird.ROADRUNNER_BEEP_BURST_FRAMES;
    bird.roadrunnerBeepReuseTimer = bird.roadrunnerBeepUltimate ? 20 : Bird.ROADRUNNER_BEEP_REUSE_FRAMES;
    let releaseDir = bird.horizontalInputDirection();
    bird.roadrunnerBeepDirection = releaseDir === 0 ? (bird.roadrunnerBeepDirection === 0 ? bird.facingDirection() : bird.roadrunnerBeepDirection) : releaseDir;
    bird.facingRight = bird.roadrunnerBeepDirection > 0;
    Arrays.fill(bird.roadrunnerBeepHit, false);
    let chargeRatio = clamp(chargeFrames / Bird.ROADRUNNER_BEEP_CHARGE_MAX_FRAMES, 0.0, 1.0);
    let carriedSpeedRatio = clamp(Math.abs(bird.vx) / 26.0, 0.0, 1.0);
    let powerRatio = clamp(chargeRatio * 0.82 + RoadrunnerSpecials.momentumRatio(bird) * 0.55 + carriedSpeedRatio * 0.34, 0.0, 1.35);
    let burstSpeed = 12.0 + powerRatio * 16.5;
    let chargeSpeedFloor = 16.0 + chargeRatio * 18.0;
    if (chargeRatio >= 0.98) {
      chargeSpeedFloor = (bird.roadrunnerBeepUltimate ? 56.0 : 50.0) + RoadrunnerSpecials.momentumRatio(bird) * 2.0;
    }
    burstSpeed = Math.max(burstSpeed, chargeSpeedFloor);
    bird.vx = bird.roadrunnerBeepDirection * burstSpeed;
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? -1.6 - powerRatio * 2.2 : -3.0 - powerRatio * 2.0);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.roadrunnerBeepBurstTimer + 2));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    RoadrunnerSpecials.spendMomentum(bird, bird.roadrunnerBeepUltimate ? 0.14 : RoadrunnerSpecials.BEEP_MOMENTUM_COST);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 4 + powerRatio * 5.0);
    RoadrunnerSpecials.applyBeepBlitzHit(bird, powerRatio);
    RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX(), bird.bodyBottomY() - 12.0 * bird.sizeMultiplier, bird.roadrunnerBeepDirection, bird.roadrunnerBeepUltimate ? 36 : 24, RoadrunnerSpecials.sandColor(bird, bird.roadrunnerBeepUltimate));
  }
  static applyBeepBlitzHit(bird, powerRatio) {
    if (bird.roadrunnerBeepBurstTimer <= 0) {
      return;
    }
    let dir = bird.roadrunnerBeepDirection === 0 ? bird.facingDirection() : bird.roadrunnerBeepDirection;
    let reach = (120.0 + powerRatio * 44.0) * bird.sizeMultiplier;
    let verticalReach = (76.0 + powerRatio * 24.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.roadrunnerBeepHit.length) { continue; }
      if (bird.roadrunnerBeepHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - (bird.bodyCenterY() - 6.0 * bird.sizeMultiplier);
      if (dx * dir < -30.0 * bird.sizeMultiplier || dx * dir > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > verticalReach + other.combatHalfHeight()) { continue; }
      let oldHealth = other.health;
      let dmg = Math.trunc(Math.round((bird.roadrunnerBeepUltimate ? 8 : 6) + powerRatio * (bird.roadrunnerBeepUltimate ? 7 : 5)));
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      bird.roadrunnerBeepHit[other.playerIndex] = true;
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
      other.vx += dir * (8.0 + powerRatio * 8.5) * RoadrunnerSpecials.CORE_SPECIAL_KNOCKBACK_MULTIPLIER;
      other.vy -= (3.0 + powerRatio * 3.5) * RoadrunnerSpecials.CORE_SPECIAL_KNOCKBACK_MULTIPLIER;
      RoadrunnerSpecials.addMomentum(bird, 4.5 + dealt * 0.55);
      RoadrunnerSpecials.emitBurstDust(bird, other.bodyCenterX(), other.bodyCenterY(), dir, 16, RoadrunnerSpecials.trailColor(bird, bird.roadrunnerBeepUltimate));
    }
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    let ratio = RoadrunnerSpecials.momentumRatio(bird);
    let existingSpeed = Math.abs(bird.vx);
    bird.roadrunnerRicochetDirection = dir;
    let travelBonusFrames = Math.min(8, Math.trunc(Math.round(existingSpeed * 0.24)));
    bird.roadrunnerRicochetTimer = (ultimate ? Bird.ROADRUNNER_RICOCHET_FRAMES + 7 : Bird.ROADRUNNER_RICOCHET_FRAMES) + travelBonusFrames;
    bird.roadrunnerRicochetReuseTimer = ultimate ? 34 : Bird.ROADRUNNER_RICOCHET_REUSE_FRAMES;
    bird.roadrunnerRicochetBounces = ultimate ? 2 : 1;
    bird.roadrunnerRicochetSpeed = clamp(14.0 + ratio * 7.2 + existingSpeed * 0.62 + (ultimate ? 3.0 : 0.0), 17.5, ultimate ? 34.0 : 30.0);
    bird.roadrunnerRicochetUltimate = ultimate;
    Arrays.fill(bird.roadrunnerRicochetHitCooldown, 0);
    bird.vx = dir * bird.roadrunnerRicochetSpeed;
    bird.vy *= 0.22;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.roadrunnerRicochetTimer));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    RoadrunnerSpecials.spendMomentum(bird, ultimate ? 0.12 : RoadrunnerSpecials.RICOCHET_MOMENTUM_COST);
    RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX() - dir * 24.0 * bird.sizeMultiplier, bird.bodyBottomY() - 10.0 * bird.sizeMultiplier, dir, ultimate ? 42 : 28, RoadrunnerSpecials.warmDustColor(bird, ultimate));
  }
  static up(bird, ultimate) {
    if (bird.roadrunnerDustDevilUsed && !ultimate) {
      return;
    }
    let ratio = RoadrunnerSpecials.momentumRatio(bird);
    bird.roadrunnerDustDevilUsed = true;
    bird.roadrunnerDustDevilUltimate = ultimate;
    bird.roadrunnerDustDevilTimer = ultimate ? Bird.ROADRUNNER_DUST_DEVIL_FRAMES + 8 : Bird.ROADRUNNER_DUST_DEVIL_FRAMES;
    Arrays.fill(bird.roadrunnerDustDevilHit, false);
    bird.canDoubleJump = true;
    bird.vx *= 0.32;
    bird.vy = Math.min(bird.vy, -(17.0 + ratio * 7.0 + (ultimate ? 4.0 : 0.0)));
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 14));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    RoadrunnerSpecials.spendMomentum(bird, ultimate ? 0.12 : RoadrunnerSpecials.DUST_DEVIL_MOMENTUM_COST);
    RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX(), bird.bodyBottomY() - 4.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 54 : 36, RoadrunnerSpecials.sandColor(bird, ultimate));
  }
  static down(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    let roadX = bird.bodyCenterX() + dir * 64.0 * bird.sizeMultiplier;
    let roadY = RoadrunnerSpecials.roadSurfaceY(bird, roadX);
    bird.roadrunnerPaintedRoads.splice(0);
    bird.roadrunnerPaintedRoads.push(new RoadrunnerPaintedRoad(roadX, roadY, dir, ultimate));
    bird.roadrunnerPaintedRoadReuseTimer = ultimate ? 38 : Bird.ROADRUNNER_PAINTED_ROAD_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    let launchSpeed = ultimate ? 11.5 : 8.4;
    bird.vx = dir * Math.max(Math.abs(bird.vx) * 0.55, launchSpeed);
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? -1.2 : -2.4);
    RoadrunnerSpecials.addMomentum(bird, ultimate ? 6.5 : 3.8);
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " painted a golden fake road!");
    }
    RoadrunnerSpecials.emitBurstDust(bird, roadX, roadY - 8.0, dir, ultimate ? 30 : 20, RoadrunnerSpecials.trailColor(bird, ultimate));
  }
  static roadSurfaceY(bird, roadX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 22.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (roadX < p.x - 36.0 || roadX > p.x + p.w + 36.0) { continue; }
      if (p.y < sourceY - 18.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static trailColor(bird, ultimate) {
    if (ultimate) {
      return Color.GOLD;
    }
    return bird.isMirageSkin ? Color.web("#80DEEA") : Color.web("#90CAF9");
  }
  static sandColor(bird, ultimate) {
    if (ultimate) {
      return Color.GOLD;
    }
    return bird.isMirageSkin ? Color.web("#DFFBFF") : Color.web("#E6C46F");
  }
  static warmDustColor(bird, ultimate) {
    if (ultimate) {
      return Color.GOLD;
    }
    return bird.isMirageSkin ? Color.web("#B2EBF2") : Color.web("#D9A04D");
  }
  static emitBurstDust(bird, centerX, centerY, dir, baseCount, color) {
    let particleCount = bird.scaledParticleCount(baseCount);
    for (let i = 0; i < particleCount; i++) {
      let side = (bird.game.nextParticleRandom() - 0.5) * 2.0;
      let speed = 2.0 + bird.game.nextParticleRandom() * 7.5;
      bird.game.particles.push(new Particle(centerX + side * 22.0 * bird.sizeMultiplier, centerY + (bird.game.nextParticleRandom() - 0.5) * 15.0 * bird.sizeMultiplier, -dir * (1.0 + bird.game.nextParticleRandom() * 2.0) + side * 0.8, -1.2 - bird.game.nextParticleRandom() * speed * 0.38, color.deriveColor(0, 1, 1, 0.62 + bird.game.nextParticleRandom() * 0.18)));
    }
  }
  static handleSandstorm(bird) {
    if (!RoadrunnerSpecials.sandstormActive(bird)) {
      return;
    }
    bird.speedMultiplier = Math.max(bird.speedMultiplier, bird.baseSpeedMultiplier * Bird.ROADRUNNER_SANDSTORM_SPEED_SCALE);
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let intensity = clamp(bird.roadrunnerSandstormTimer / Bird.ROADRUNNER_SANDSTORM_FRAMES, 0.32, 1.0);
    let particleCount = Math.max(3, bird.scaledParticleCount(5));
    for (let i = 0; i < particleCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2;
      let ring = 20.0 + bird.game.nextParticleRandom() * (105.0 + intensity * 90.0);
      let swirl = 2.6 + bird.game.nextParticleRandom() * 5.5 + intensity * 1.2;
      let sand = bird.game.nextParticleRandom() < 0.72 ? Color.web("#E8C06A") : Color.web("#C68A3A");
      if (bird.isMirageSkin) {
        sand = bird.game.nextParticleRandom() < 0.72 ? Color.web("#DFFBFF") : Color.web("#80DEEA");
      }
      bird.game.particles.push(new Particle(centerX + Math.cos(angle) * ring * 0.32, centerY + Math.sin(angle) * ring * 0.22, Math.cos(angle + Math.PI / 2.0) * swirl + bird.vx * 0.12, Math.sin(angle + Math.PI / 2.0) * swirl - 1.2 - intensity, sand.deriveColor(0, 1, 1, 0.56 + intensity * 0.22)));
    }
    if (bird.roadrunnerSandGustTimer <= 0) {
      bird.roadrunnerSandGustTimer = Bird.ROADRUNNER_GUST_INTERVAL;
      RoadrunnerSpecials.unleashSandGust(bird, false);
    }
  }
  static unleashSandGust(bird, openingBurst) {
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let radius = openingBurst ? 440.0 : Bird.ROADRUNNER_SANDSTORM_GUST_RADIUS;
    let forwardBias = bird.facingRight ? 1.0 : -1.0;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let dist = Math.hypot(dx, dy);
      let maxReach = radius + other.combatRadius();
      if (dist > maxReach) { continue; }
      let safeDist = Math.max(0.001, dist);
      let proximity = 1.0 - clamp(dist / maxReach, 0.0, 1.0);
      let push = (openingBurst ? 14.0 : 7.0) + proximity * (openingBurst ? 14.0 : 9.0);
      other.vx += dx / safeDist * push + forwardBias * (openingBurst ? 3.2 : 1.4);
      other.vy -= (openingBurst ? 4.5 : 2.0) + proximity * (openingBurst ? 6.0 : 4.0);
      let canHit = openingBurst || bird.roadrunnerSandHitCooldown[other.playerIndex] <= 0;
      if (!canHit) {
        continue;
      }
      let dmg = 0;
      if (openingBurst) {
        dmg = dist < 170.0 ? 12 : (dist < 300.0 ? 8 : 5);
      } else {
        dmg = dist < 170.0 ? 5 : 3;
      }
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) {
        continue;
      }
      bird.roadrunnerSandHitCooldown[other.playerIndex] = Bird.ROADRUNNER_GUST_HIT_COOLDOWN;
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
    }
    let particleCount = bird.scaledParticleCount(openingBurst ? 180 : 72);
    for (let i = 0; i < particleCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2;
      let ring = 36.0 + bird.game.nextParticleRandom() * radius;
      let tangential = (3.5 + bird.game.nextParticleRandom() * 8.0) * (bird.facingRight ? 1.0 : -1.0);
      let sand = bird.game.nextParticleRandom() < 0.72 ? Color.web("#E6C46F") : Color.web("#BA7B31");
      if (bird.isMirageSkin) {
        sand = bird.game.nextParticleRandom() < 0.72 ? Color.web("#DFFBFF") : Color.web("#80DEEA");
      }
      bird.game.particles.push(new Particle(centerX + Math.cos(angle) * ring * 0.24, centerY + Math.sin(angle) * ring * 0.16, Math.cos(angle) * (openingBurst ? 8.5 : 5.2) + tangential * 0.55, Math.sin(angle) * (openingBurst ? 6.0 : 3.4) - (openingBurst ? 2.8 : 1.6), sand.deriveColor(0, 1, 1, openingBurst ? 0.84 : 0.72)));
    }
  }
  static handleState(bird, specialHeld, grabbed) {
    if (bird.type !== 'ROADRUNNER' && !bird.mockingbirdCopiedNeutralFrom('ROADRUNNER')) {
      return;
    }
    RoadrunnerSpecials.handleMomentum(bird);
    if (bird.roadrunnerRedlineTimer > 0 || bird.roadrunnerRedlineRecoveryTimer > 0 || bird.roadrunnerRedlineCinematic) {
      RoadrunnerSpecials.handleRedlineExecution(bird, grabbed);
      return;
    }
    if (bird.roadrunnerBeepCharging) {
      bird.roadrunnerBeepChargeFrames = Math.min(Bird.ROADRUNNER_BEEP_CHARGE_MAX_FRAMES, bird.roadrunnerBeepChargeFrames + 1);
      RoadrunnerSpecials.addMomentum(bird, bird.roadrunnerBeepUltimate ? 0.72 : 0.42);
      let chargeRatio = clamp(bird.roadrunnerBeepChargeFrames / Bird.ROADRUNNER_BEEP_CHARGE_MAX_FRAMES, 0.0, 1.0);
      let vibration = 0.1 + chargeRatio * 0.45;
      let vibrationRate = 0.26 + chargeRatio * 0.48;
      bird.vx = bird.vx * (bird.isOnGround() ? 0.88 : 0.92) + Math.sin(bird.roadrunnerBeepChargeFrames * vibrationRate) * vibration;
      let dustInterval = Math.max(1, 4 - Math.trunc(Math.floor(chargeRatio * 3.0)));
      if (bird.roadrunnerBeepChargeFrames % dustInterval === 0) {
        RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX() - bird.facingDirection() * 18.0 * bird.sizeMultiplier, bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, bird.facingDirection(), bird.roadrunnerBeepUltimate ? 5 : 3, RoadrunnerSpecials.sandColor(bird, bird.roadrunnerBeepUltimate));
      }
      if (bird.roadrunnerBeepChargeFrames >= Bird.ROADRUNNER_BEEP_CHARGE_MAX_FRAMES) {
        bird.roadrunnerBeepMaxChargeHoldFrames++;
      } else {
        bird.roadrunnerBeepMaxChargeHoldFrames = 0;
      }
      if (!specialHeld || bird.health <= 0 || bird.stunTime > 0.0 || grabbed) {
        RoadrunnerSpecials.releaseBeepBlitz(bird);
      } else { if (bird.roadrunnerBeepMaxChargeHoldFrames >= Bird.ROADRUNNER_BEEP_MAX_HOLD_RELEASE_FRAMES) {
        RoadrunnerSpecials.releaseBeepBlitz(bird);
      } }
    }
    if (bird.roadrunnerBeepBurstTimer > 0) {
      let maxFrames = bird.roadrunnerBeepUltimate ? Bird.ROADRUNNER_BEEP_BURST_FRAMES + 4.0 : Bird.ROADRUNNER_BEEP_BURST_FRAMES;
      let powerRatio = clamp(bird.roadrunnerBeepBurstTimer / maxFrames, 0.0, 1.0);
      RoadrunnerSpecials.applyBeepBlitzHit(bird, 0.35 + powerRatio * 0.65);
    }
    if (bird.roadrunnerRicochetTimer > 0) {
      RoadrunnerSpecials.handleRicochet(bird);
    }
    if (bird.roadrunnerDustDevilTimer > 0) {
      RoadrunnerSpecials.handleDustDevil(bird);
    }
  }
  static handleRedlineExecution(bird, grabbed) {
    if (bird.roadrunnerRedlineTimer <= 0 && bird.roadrunnerRedlineRecoveryTimer <= 0) {
      RoadrunnerSpecials.clearRedlineState(bird);
      return;
    }
    if (bird.roadrunnerRedlineRecoveryTimer > 0) {
      bird.vx *= bird.isOnGround() ? 0.62 : 0.76;
      bird.vy *= 0.94;
      if (bird.roadrunnerRedlineRecoveryTimer <= 1 && bird.roadrunnerRedlineTimer <= 0) {
        RoadrunnerSpecials.clearRedlineState(bird);
      }
      return;
    }
    if (!bird.roadrunnerRedlineCinematic) {
      RoadrunnerSpecials.handleRedlineDash(bird, grabbed);
      return;
    }
    RoadrunnerSpecials.handleRedlineCinematic(bird);
  }
  static handleRedlineDash(bird, grabbed) {
    if (grabbed || bird.health <= 0) {
      RoadrunnerSpecials.startRedlineWhiffRecovery(bird);
      return;
    }
    let dir = bird.roadrunnerRedlineDirection === 0 ? bird.facingDirection() : bird.roadrunnerRedlineDirection;
    bird.roadrunnerRedlineDirection = dir;
    bird.facingRight = dir > 0;
    bird.vx = dir * Bird.ROADRUNNER_REDLINE_DASH_SPEED;
    bird.vy *= 0.2;
    let previousX = bird.roadrunnerRedlineLastEndX;
    let previousY = bird.roadrunnerRedlineLastEndY;
    let currentX = bird.bodyCenterX();
    let currentY = bird.bodyCenterY() - 4.0 * bird.sizeMultiplier;
    bird.roadrunnerRedlineLastStartX = previousX;
    bird.roadrunnerRedlineLastStartY = previousY;
    bird.roadrunnerRedlineLastEndX = currentX;
    bird.roadrunnerRedlineLastEndY = currentY;
    if ((bird.roadrunnerRedlineTimer & 1) === 0) {
      RoadrunnerSpecials.emitBurstDust(bird, currentX - dir * 28.0 * bird.sizeMultiplier, bird.bodyBottomY() - 12.0 * bird.sizeMultiplier, dir, 10, Color.web("#FF5252"));
    }
    if (RoadrunnerSpecials.collectRedlineCaughtInSegment(bird, previousX, previousY, currentX, currentY)) {
      RoadrunnerSpecials.startRedlineCinematic(bird);
      return;
    }
    let passedEnd = dir > 0 ? currentX >= bird.roadrunnerRedlineEndX : currentX <= bird.roadrunnerRedlineEndX;
    if (bird.roadrunnerRedlineTimer <= 1 || passedEnd) {
      RoadrunnerSpecials.startRedlineWhiffRecovery(bird);
    }
  }
  static collectRedlineCaughtInSegment(bird, x0, y0, x1, y1) {
    let caughtAny = false;
    let minX = Math.min(x0, x1);
    let maxX = Math.max(x0, x1);
    let laneY = (y0 + y1) * 0.5;
    let lanePad = Bird.ROADRUNNER_REDLINE_LANE_HALF_HEIGHT * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.roadrunnerRedlineCaught.length) { continue; }
      if (bird.roadrunnerRedlineCaught[other.playerIndex]) { continue; }
      let otherX = other.bodyCenterX();
      let otherY = other.bodyCenterY();
      let reachPad = other.combatHalfWidth() + 42.0 * bird.sizeMultiplier;
      if (otherX < minX - reachPad || otherX > maxX + reachPad) { continue; }
      if (Math.abs(otherY - laneY) > lanePad + other.combatHalfHeight()) { continue; }
      bird.roadrunnerRedlineCaught[other.playerIndex] = true;
      caughtAny = true;
    }
    return caughtAny;
  }
  static startRedlineCinematic(bird) {
    let caughtCount = RoadrunnerSpecials.redlineCaughtCount(bird);
    if (caughtCount <= 0) {
      RoadrunnerSpecials.startRedlineWhiffRecovery(bird);
      return;
    }
    let sumX = 0.0;
    let sumY = 0.0;
    for (let other of bird.game.players) {
      if (!RoadrunnerSpecials.isRedlineCaught(bird, other)) { continue; }
      sumX += other.bodyCenterX();
      sumY += other.bodyCenterY();
    }
    let anchorX = sumX / caughtCount;
    let anchorY = sumY / caughtCount;
    let leftBound = bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() + 150.0 * bird.sizeMultiplier : 150.0 * bird.sizeMultiplier;
    let rightBound = bird.usesIslandBounds() ? bird.game.battlefieldRightBound() - 150.0 * bird.sizeMultiplier : 6000 - 150.0 * bird.sizeMultiplier;
    if (leftBound > rightBound) {
      let midpoint = (leftBound + rightBound) * 0.5;
      leftBound = midpoint;
      rightBound = midpoint;
    }
    anchorX = clamp(anchorX, leftBound, rightBound);
    anchorY = clamp(anchorY, -100 + 180.0 * bird.sizeMultiplier, 3000 - 260.0 * bird.sizeMultiplier);
    bird.roadrunnerRedlineTimer = Bird.ROADRUNNER_REDLINE_CINEMATIC_FRAMES;
    bird.roadrunnerRedlineCinematic = true;
    bird.roadrunnerRedlineRecoveryTimer = 0;
    bird.roadrunnerRedlineStrikeIndex = 0;
    bird.roadrunnerRedlineFinalResolved = false;
    bird.roadrunnerRedlineAnchorX = anchorX;
    bird.roadrunnerRedlineAnchorY = anchorY;
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.ROADRUNNER_REDLINE_CINEMATIC_FRAMES + 8));
    bird.game.match.addToKillFeed(bird.shortName() + " CAUGHT THE REDLINE!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 13);
    RoadrunnerSpecials.emitBurstDust(bird, anchorX, anchorY, bird.roadrunnerRedlineDirection, 48, Color.web("#FFD54F"));
  }
  static handleRedlineCinematic(bird) {
    let elapsed = Bird.ROADRUNNER_REDLINE_CINEMATIC_FRAMES - bird.roadrunnerRedlineTimer;
    let dir = bird.roadrunnerRedlineDirection === 0 ? bird.facingDirection() : bird.roadrunnerRedlineDirection;
    bird.roadrunnerRedlineDirection = dir;
    RoadrunnerSpecials.positionRedlineRunner(bird, elapsed, dir);
    if (!bird.roadrunnerRedlineFinalResolved) {
      RoadrunnerSpecials.positionRedlineTargets(bird, elapsed);
    }
    let expectedStrikes = Math.min(Bird.ROADRUNNER_REDLINE_STRIKE_COUNT, Math.trunc(elapsed / Bird.ROADRUNNER_REDLINE_STRIKE_INTERVAL));
    while (bird.roadrunnerRedlineStrikeIndex < expectedStrikes) {
      RoadrunnerSpecials.applyRedlineStrike(bird, bird.roadrunnerRedlineStrikeIndex, false);
      bird.roadrunnerRedlineStrikeIndex++;
    }
    if (!bird.roadrunnerRedlineFinalResolved && elapsed >= Bird.ROADRUNNER_REDLINE_FINAL_FRAME) {
      RoadrunnerSpecials.applyRedlineStrike(bird, Bird.ROADRUNNER_REDLINE_STRIKE_COUNT, true);
      bird.roadrunnerRedlineFinalResolved = true;
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 24);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 3);
    }
    if (bird.roadrunnerRedlineTimer <= 1) {
      RoadrunnerSpecials.endRedlineCinematic(bird);
    }
  }
  static positionRedlineRunner(bird, elapsed, dir) {
    let s = bird.sizeMultiplier;
    let anchorX = bird.roadrunnerRedlineAnchorX;
    let anchorY = bird.roadrunnerRedlineAnchorY;
    if (bird.roadrunnerRedlineFinalResolved) {
      bird.x = anchorX + dir * 132.0 * s - bird.bodyWidth() * 0.5;
      bird.y = anchorY - 48.0 * s - bird.bodyHeight() * 0.5;
      bird.facingRight = dir < 0;
    } else {
      let phase = elapsed * 0.54;
      let side = ((elapsed / Math.max(1, Bird.ROADRUNNER_REDLINE_STRIKE_INTERVAL)) & 1) === 0 ? -dir : dir;
      let orbitX = side * (124.0 + Math.sin(phase * 0.7) * 42.0) * s;
      let orbitY = (-58.0 + Math.cos(phase) * 62.0) * s;
      bird.x = anchorX + orbitX - bird.bodyWidth() * 0.5;
      bird.y = anchorY + orbitY - bird.bodyHeight() * 0.5;
      bird.facingRight = anchorX >= bird.bodyCenterX();
    }
    bird.vx = 0.0;
    bird.vy = 0.0;
  }
  static positionRedlineTargets(bird, elapsed) {
    let caughtCount = Math.max(1, RoadrunnerSpecials.redlineCaughtCount(bird));
    let slot = 0;
    for (let other of bird.game.players) {
      if (!RoadrunnerSpecials.isRedlineCaught(bird, other) || other.health <= 0) { continue; }
      let centeredSlot = slot - (caughtCount - 1) * 0.5;
      let sway = Math.sin(elapsed * 0.36 + slot * 1.7) * 9.0 * bird.sizeMultiplier;
      let xOffset = centeredSlot * 34.0 * bird.sizeMultiplier + sway;
      let yOffset = Math.cos(elapsed * 0.28 + slot) * 11.0 * bird.sizeMultiplier;
      other.x = bird.roadrunnerRedlineAnchorX + xOffset - other.bodyWidth() * 0.5;
      other.y = bird.roadrunnerRedlineAnchorY + yOffset - other.bodyHeight() * 0.5;
      other.vx = 0.0;
      other.vy = 0.0;
      other.applyStun(8.0);
      other.knockdownTimer = Math.max(other.knockdownTimer, 4);
      slot++;
    }
  }
  static applyRedlineStrike(bird, strikeIndex, finisher) {
    let dir = bird.roadrunnerRedlineDirection === 0 ? bird.facingDirection() : bird.roadrunnerRedlineDirection;
    let startAngle = -0.85 + strikeIndex * 0.42;
    let startRadius = (finisher ? 285.0 : 185.0) * bird.sizeMultiplier;
    bird.roadrunnerRedlineLastStartX = bird.roadrunnerRedlineAnchorX - dir * startRadius;
    bird.roadrunnerRedlineLastStartY = bird.roadrunnerRedlineAnchorY + Math.sin(startAngle) * 92.0 * bird.sizeMultiplier;
    bird.roadrunnerRedlineLastEndX = bird.roadrunnerRedlineAnchorX + dir * startRadius;
    bird.roadrunnerRedlineLastEndY = bird.roadrunnerRedlineAnchorY - Math.sin(startAngle) * 82.0 * bird.sizeMultiplier;
    let rawDamage = finisher ? Bird.ROADRUNNER_REDLINE_FINAL_DAMAGE : Bird.ROADRUNNER_REDLINE_STRIKE_DAMAGE;
    for (let other of bird.game.players) {
      if (!RoadrunnerSpecials.isRedlineCaught(bird, other) || other.health <= 0) { continue; }
      let dealt = bird.applyTrackedSpecialDamage(other, rawDamage);
      if (dealt <= 0) { continue; }
      if (finisher) {
        let away = Math.sign(other.bodyCenterX() - bird.roadrunnerRedlineAnchorX);
        if (away === 0.0) {
          away = dir;
        }
        other.vx = away * (20.0 + dealt * 0.18);
        other.vy = -15.0 - dealt * 0.06;
        other.applyStun(14.0);
        RoadrunnerSpecials.emitBurstDust(bird, other.bodyCenterX(), other.bodyCenterY(), Math.trunc(away), 34, Color.web("#FF1744"));
      } else {
        other.vx += dir * (4.0 + strikeIndex);
        other.vy -= 2.2;
        RoadrunnerSpecials.emitBurstDust(bird, other.bodyCenterX(), other.bodyCenterY(), dir, 12, Color.web("#FFAB40"));
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 5);
      }
    }
  }
  static startRedlineWhiffRecovery(bird) {
    let dir = bird.roadrunnerRedlineDirection === 0 ? bird.facingDirection() : bird.roadrunnerRedlineDirection;
    bird.roadrunnerRedlineTimer = 0;
    bird.roadrunnerRedlineCinematic = false;
    bird.roadrunnerRedlineRecoveryTimer = Bird.ROADRUNNER_REDLINE_RECOVERY_FRAMES;
    bird.roadrunnerRedlineFinalResolved = false;
    Arrays.fill(bird.roadrunnerRedlineCaught, false);
    bird.vx = dir * 8.0;
    bird.vy *= 0.55;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.ROADRUNNER_REDLINE_RECOVERY_FRAMES));
    RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, dir, 16, Color.web("#6D4C41"));
  }
  static endRedlineCinematic(bird) {
    let dir = bird.roadrunnerRedlineDirection === 0 ? bird.facingDirection() : bird.roadrunnerRedlineDirection;
    bird.roadrunnerRedlineTimer = 0;
    bird.roadrunnerRedlineRecoveryTimer = Bird.ROADRUNNER_REDLINE_RECOVERY_FRAMES;
    bird.roadrunnerRedlineCinematic = false;
    bird.vx = dir * 10.0;
    bird.vy = Math.min(bird.vy, -2.0);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.ROADRUNNER_REDLINE_RECOVERY_FRAMES));
  }
  static redlineCaughtCount(bird) {
    let caught = 0;
    for (let other of bird.game.players) {
      if (RoadrunnerSpecials.isRedlineCaught(bird, other)) {
        caught++;
      }
    }
    return caught;
  }
  static isRedlineCaught(bird, other) {
    return other !== null && other.playerIndex >= 0 && other.playerIndex < bird.roadrunnerRedlineCaught.length && bird.roadrunnerRedlineCaught[other.playerIndex];
  }
  static clearNormalActionState(bird) {
    bird.roadrunnerBeepCharging = false;
    bird.roadrunnerBeepChargeFrames = 0;
    bird.roadrunnerBeepMaxChargeHoldFrames = 0;
    bird.roadrunnerBeepBurstTimer = 0;
    bird.roadrunnerRicochetTimer = 0;
    bird.roadrunnerRicochetSpeed = 0.0;
    bird.roadrunnerDustDevilTimer = 0;
    bird.roadrunnerRoadBoostTimer = 0;
    Arrays.fill(bird.roadrunnerBeepHit, false);
    Arrays.fill(bird.roadrunnerRicochetHitCooldown, 0);
    Arrays.fill(bird.roadrunnerDustDevilHit, false);
  }
  static clearRedlineState(bird) {
    bird.roadrunnerRedlineTimer = 0;
    bird.roadrunnerRedlineRecoveryTimer = 0;
    bird.roadrunnerRedlineCinematic = false;
    bird.roadrunnerRedlineDirection = 1;
    bird.roadrunnerRedlineStrikeIndex = 0;
    bird.roadrunnerRedlineFinalResolved = false;
    bird.roadrunnerRedlineStartX = 0.0;
    bird.roadrunnerRedlineStartY = 0.0;
    bird.roadrunnerRedlineEndX = 0.0;
    bird.roadrunnerRedlineEndY = 0.0;
    bird.roadrunnerRedlineAnchorX = 0.0;
    bird.roadrunnerRedlineAnchorY = 0.0;
    bird.roadrunnerRedlineLastStartX = 0.0;
    bird.roadrunnerRedlineLastStartY = 0.0;
    bird.roadrunnerRedlineLastEndX = 0.0;
    bird.roadrunnerRedlineLastEndY = 0.0;
    Arrays.fill(bird.roadrunnerRedlineCaught, false);
  }
  static handleMomentum(bird) {
    if (bird.type !== 'ROADRUNNER' || bird.health <= 0) {
      bird.roadrunnerMomentum = Math.max(0.0, bird.roadrunnerMomentum - 1.0);
      bird.roadrunnerMomentumGraceTimer = 0;
      return;
    }
    let graceActive = bird.roadrunnerMomentumGraceTimer > 0;
    if (graceActive) {
      bird.roadrunnerMomentumGraceTimer--;
    }
    let grounded = bird.isOnGround();
    let speed = Math.abs(bird.vx);
    let pressingMove = bird.leftPressed() || bird.rightPressed();
    if (bird.stunTime > 0.0 || bird.isBlocking || bird.shieldStunFrames > 0) {
      if (!graceActive) {
        bird.roadrunnerMomentum = Math.max(0.0, bird.roadrunnerMomentum - RoadrunnerSpecials.MOMENTUM_STUN_DECAY_PER_FRAME);
      }
    } else { if (grounded && pressingMove && speed > 3.2) {
      RoadrunnerSpecials.addMomentum(bird, (speed - 3.2) * 0.18 + 0.26);
    } else { if (grounded && speed > 8.0) {
      RoadrunnerSpecials.addMomentum(bird, (speed - 8.0) * 0.06 + 0.1);
    } else { if (RoadrunnerSpecials.sandstormActive(bird)) {
      RoadrunnerSpecials.addMomentum(bird, 0.1);
    } else { if (!graceActive) {
      let decay = grounded ? RoadrunnerSpecials.MOMENTUM_GROUND_DECAY_PER_FRAME : RoadrunnerSpecials.MOMENTUM_AIR_DECAY_PER_FRAME;
      bird.roadrunnerMomentum = Math.max(0.0, bird.roadrunnerMomentum - decay);
    } } } } }
  }
  static handleRicochet(bird) {
    let dir = bird.roadrunnerRicochetDirection === 0 ? bird.facingDirection() : bird.roadrunnerRicochetDirection;
    bird.roadrunnerRicochetDirection = dir;
    bird.facingRight = dir > 0;
    bird.vx = dir * Math.max(22.0, bird.roadrunnerRicochetSpeed);
    bird.vy *= 0.78;
    let bounced = false;
    let leftBound = bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() + 4.0 : 50.0;
    let rightBound = bird.usesIslandBounds() ? bird.game.battlefieldRightBound() - bird.bodyWidth() - 4.0 : 6000 - 150.0 * bird.sizeMultiplier;
    if ((bird.x <= leftBound + 5.0 && dir < 0) || (bird.x >= rightBound - 5.0 && dir > 0)) {
      bounced = RoadrunnerSpecials.tryRicochetBounce(bird, -dir, bird.jumpPressed() ? -9.0 : 0.0);
    }
    if (!bounced) {
      for (let p of bird.game.platforms) {
        if (Math.abs(bird.bodyCenterY() - (p.y + p.h * 0.5)) > p.h * 0.5 + bird.combatHalfHeight() + 28.0) { continue; }
        let hitLeftEdge = dir > 0 && bird.bodyCenterX() < p.x && bird.bodyCenterX() + bird.combatHalfWidth() + 14.0 >= p.x;
        let hitRightEdge = dir < 0 && bird.bodyCenterX() > p.x + p.w && bird.bodyCenterX() - bird.combatHalfWidth() - 14.0 <= p.x + p.w;
        if (hitLeftEdge || hitRightEdge) {
          bounced = RoadrunnerSpecials.tryRicochetBounce(bird, -dir, bird.jumpPressed() ? -8.5 : 0.0);
          if (bounced) { break; }
        }
      }
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.roadrunnerRicochetHitCooldown.length) { continue; }
      if (bird.roadrunnerRicochetHitCooldown[other.playerIndex] > 0) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      if (Math.abs(dx) > 84.0 * bird.sizeMultiplier + other.combatHalfWidth() || Math.abs(dy) > 82.0 * bird.sizeMultiplier + other.combatHalfHeight()) {
        continue;
      }
      let oldHealth = other.health;
      let dmg = bird.roadrunnerRicochetUltimate ? 8 : 5;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      bird.roadrunnerRicochetHitCooldown[other.playerIndex] = bird.roadrunnerRicochetUltimate ? 10 : 14;
      if (dealt > 0) {
        bird.game.damageDealt[bird.playerIndex] += dealt;
        if (other.health <= 0 && oldHealth > 0) { bird.game.eliminations[bird.playerIndex]++; }
        other.vx += dir * (8.0 + RoadrunnerSpecials.momentumRatio(bird) * 4.0) * RoadrunnerSpecials.CORE_SPECIAL_KNOCKBACK_MULTIPLIER;
        other.vy -= (bird.roadrunnerRicochetUltimate ? 6.2 : 4.2) * RoadrunnerSpecials.CORE_SPECIAL_KNOCKBACK_MULTIPLIER;
        RoadrunnerSpecials.addMomentum(bird, 4.0 + dealt * 0.4);
        RoadrunnerSpecials.emitBurstDust(bird, other.bodyCenterX(), other.bodyCenterY(), dir, 18, RoadrunnerSpecials.warmDustColor(bird, bird.roadrunnerRicochetUltimate));
      }
      if (bird.roadrunnerRicochetBounces > 0) {
        RoadrunnerSpecials.tryRicochetBounce(bird, dx >= 0 ? -1 : 1, -6.8);
      }
    }
    if ((bird.roadrunnerRicochetTimer & 1) === 0) {
      RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX() - dir * 26.0 * bird.sizeMultiplier, bird.bodyBottomY() - 12.0 * bird.sizeMultiplier, dir, bird.roadrunnerRicochetUltimate ? 8 : 5, RoadrunnerSpecials.warmDustColor(bird, bird.roadrunnerRicochetUltimate));
    }
  }
  static tryRicochetBounce(bird, newDir, verticalKick) {
    if (bird.roadrunnerRicochetBounces <= 0) {
      bird.roadrunnerRicochetTimer = Math.min(bird.roadrunnerRicochetTimer, 4);
      return false;
    }
    bird.roadrunnerRicochetBounces--;
    bird.roadrunnerRicochetDirection = newDir === 0 ? -bird.roadrunnerRicochetDirection : newDir;
    bird.facingRight = bird.roadrunnerRicochetDirection > 0;
    bird.roadrunnerRicochetSpeed = Math.max(20.0, bird.roadrunnerRicochetSpeed * 0.78);
    bird.vx = bird.roadrunnerRicochetDirection * bird.roadrunnerRicochetSpeed;
    if (verticalKick < 0.0) {
      bird.vy = Math.min(bird.vy, verticalKick);
    }
    bird.roadrunnerRicochetTimer = Math.max(bird.roadrunnerRicochetTimer, 8);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 5);
    RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX(), bird.bodyCenterY(), bird.roadrunnerRicochetDirection, bird.roadrunnerRicochetUltimate ? 24 : 16, RoadrunnerSpecials.trailColor(bird, bird.roadrunnerRicochetUltimate));
    return true;
  }
  static handleDustDevil(bird) {
    let ratio = clamp(bird.roadrunnerDustDevilTimer / (bird.roadrunnerDustDevilUltimate ? Bird.ROADRUNNER_DUST_DEVIL_FRAMES + 8 : Bird.ROADRUNNER_DUST_DEVIL_FRAMES), 0.0, 1.0);
    if (ratio > 0.35) {
      bird.vy = Math.min(bird.vy, -(8.5 + ratio * (bird.roadrunnerDustDevilUltimate ? 8.5 : 6.0)));
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    for (let i = 0; i < bird.scaledParticleCount(bird.roadrunnerDustDevilUltimate ? 7 : 5); i++) {
      let spin = (bird.roadrunnerDustDevilTimer * 0.38 + i * 1.55);
      let radius = (18.0 + i * 9.0 + bird.game.nextParticleRandom() * 14.0) * bird.sizeMultiplier;
      let liftBand = Math.min(96.0, i * 15.0 + bird.game.nextParticleRandom() * 22.0) * bird.sizeMultiplier;
      let sand = RoadrunnerSpecials.sandColor(bird, bird.roadrunnerDustDevilUltimate).deriveColor(0, 1, 1, 0.44 + bird.game.nextParticleRandom() * 0.2);
      bird.game.particles.push(new Particle(centerX + Math.cos(spin) * radius * 0.7, bird.bodyBottomY() - 12.0 * bird.sizeMultiplier - liftBand + Math.sin(spin * 1.2) * 4.0, Math.cos(spin + Math.PI * 0.5) * (2.0 + i * 0.45), -3.2 - i * 0.42 + Math.sin(spin) * 0.5, sand));
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.roadrunnerDustDevilHit.length) { continue; }
      if (bird.roadrunnerDustDevilHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let radius = (bird.roadrunnerDustDevilUltimate ? 168.0 : 138.0) * bird.sizeMultiplier;
      if (Math.hypot(dx, dy) > radius + other.combatRadius()) { continue; }
      let safe = Math.max(1.0, Math.hypot(dx, dy));
      let lift = bird.roadrunnerDustDevilUltimate ? 21.0 : 17.0;
      other.vx += dx / safe * (bird.roadrunnerDustDevilUltimate ? 7.0 : 5.1);
      other.vy = Math.min(other.vy, -lift);
      bird.roadrunnerDustDevilHit[other.playerIndex] = true;
      RoadrunnerSpecials.emitBurstDust(bird, other.bodyCenterX(), other.bodyBottomY() - 8.0 * other.sizeMultiplier, dx >= 0.0 ? 1 : -1, bird.roadrunnerDustDevilUltimate ? 18 : 12, RoadrunnerSpecials.sandColor(bird, bird.roadrunnerDustDevilUltimate));
    }
    if ((bird.roadrunnerDustDevilTimer & 1) === 0) {
      RoadrunnerSpecials.emitBurstDust(bird, centerX, bird.bodyBottomY() - 6.0 * bird.sizeMultiplier, bird.facingDirection(), bird.roadrunnerDustDevilUltimate ? 8 : 5, RoadrunnerSpecials.sandColor(bird, bird.roadrunnerDustDevilUltimate));
    }
  }
  static handlePaintedRoads(bird) {
    if (bird.type !== 'ROADRUNNER' || (bird.roadrunnerPaintedRoads.length === 0)) {
      return;
    }
    for (let it = iter(bird.roadrunnerPaintedRoads); it.hasNext(); ) {
      let road = it.next();
      road.ageFrames++;
      if (road.ownerBoostCooldown > 0) { road.ownerBoostCooldown--; }
      for (let i = 0; i < road.hitCooldown.length; i++) {
        if (road.hitCooldown[i] > 0) { road.hitCooldown[i]--; }
      }
      if (!road.collapsed && road.lifeFrames > 0) {
        road.lifeFrames--;
      }
      if (road.collapsed && road.collapseTimer > 0) {
        road.collapseTimer--;
      } else { if (road.collapsed && road.fadeTimer > 0) {
        road.fadeTimer--;
      } }
      if (!road.collapsed && road.lifeFrames <= 0) {
        RoadrunnerSpecials.collapsePaintedRoad(road);
      }
      if (road.usesRemaining <= 0 && !road.collapsed) {
        RoadrunnerSpecials.collapsePaintedRoad(road);
      }
      if (bird.health <= 0) {
        it.remove();
        continue;
      }
      if (road.collapsed && road.fadeTimer <= 0 && road.usesRemaining <= 0) {
        it.remove();
        continue;
      }
      if (road.collapsed) {
        continue;
      }
      let halfWidth = road.ultimate ? 104.0 : 86.0;
      let ownerStandingOnRoad = RoadrunnerSpecials.isStandingOnRoad(road, bird, halfWidth + 8.0);
      if (!ownerStandingOnRoad) {
        road.ownerClearedRoad = true;
      }
      if (road.ownerClearedRoad && ownerStandingOnRoad && road.ownerBoostCooldown <= 0) {
        road.ownerBoostCooldown = road.ultimate ? 24 : 34;
        road.usesRemaining--;
        bird.roadrunnerRoadBoostTimer = Math.max(bird.roadrunnerRoadBoostTimer, road.ultimate ? 42 : 30);
        RoadrunnerSpecials.addMomentum(bird, road.ultimate ? 40.0 : 30.0);
        let roadBoostSpeed = (road.ultimate ? 31.0 : 26.0) + RoadrunnerSpecials.momentumRatio(bird) * 6.0;
        bird.vx = road.direction * Math.max(Math.abs(bird.vx), roadBoostSpeed);
        bird.roadrunnerMomentumFxTimer = Math.max(bird.roadrunnerMomentumFxTimer, 36);
        RoadrunnerSpecials.emitBurstDust(bird, bird.bodyCenterX(), road.y - 8.0, road.direction, road.ultimate ? 20 : 14, RoadrunnerSpecials.trailColor(bird, road.ultimate));
        if (road.usesRemaining <= 0) {
          RoadrunnerSpecials.collapsePaintedRoad(road);
          continue;
        }
      }
      for (let other of bird.game.players) {
        if (!bird.canDamageTarget(other)) { continue; }
        if (other.playerIndex < 0 || other.playerIndex >= road.hitCooldown.length) { continue; }
        if (road.hitCooldown[other.playerIndex] > 0) { continue; }
        if (!RoadrunnerSpecials.isStandingOnRoad(road, other, halfWidth + other.combatHalfWidth())) { continue; }
        road.hitCooldown[other.playerIndex] = road.ultimate ? 26 : 34;
        road.usesRemaining--;
        let bounceDir = -road.direction;
        RoadrunnerSpecials.applySlip(other, bird, bounceDir, road.ultimate);
        other.vx = bounceDir * (road.ultimate ? 25.0 : 20.0);
        other.vy = Math.min(other.vy, road.ultimate ? -4.2 : -3.0);
        RoadrunnerSpecials.emitBurstDust(bird, other.bodyCenterX(), road.y - 6.0, road.direction, road.ultimate ? 16 : 10, RoadrunnerSpecials.trailColor(bird, road.ultimate));
        if (road.usesRemaining <= 0) {
          RoadrunnerSpecials.collapsePaintedRoad(road);
          break;
        }
      }
    }
  }
  static collapsePaintedRoad(road) {
    if (road === null || road.collapsed) {
      return;
    }
    road.collapsed = true;
    road.collapseTimer = Bird.ROADRUNNER_PAINTED_ROAD_COLLAPSE_FRAMES;
    road.fadeTimer = Bird.ROADRUNNER_PAINTED_ROAD_FADE_FRAMES;
    road.ownerBoostCooldown = 0;
  }
  static isStandingOnRoad(road, bird, horizontalReach) {
    let dx = bird.bodyCenterX() - road.x;
    if (Math.abs(dx) > horizontalReach) { return false; }
    let feetDistance = Math.abs(bird.bodyBottomY() - road.y);
    return feetDistance <= 34.0 + bird.combatHalfHeight() * 0.22 || (bird.bodyCenterY() > road.y - 58.0 && bird.bodyCenterY() < road.y + 20.0);
  }
  static applySlip(bird, owner, direction, ultimate) {
    if (owner === null || owner.playerIndex < 0 || owner.playerIndex >= bird.game.players.length) {
      return;
    }
    bird.roadrunnerSlipOwnerIndex = owner.playerIndex;
    bird.roadrunnerSlipDirection = direction === 0 ? 1 : direction;
    bird.roadrunnerSlipUltimate = bird.roadrunnerSlipUltimate || ultimate;
    bird.roadrunnerSlipTimer = Math.max(bird.roadrunnerSlipTimer, ultimate ? Bird.ROADRUNNER_SLIP_FRAMES + 22 : Bird.ROADRUNNER_SLIP_FRAMES);
  }
  static handleSlipEffect(bird) {
    if (bird.roadrunnerSlipTimer <= 0 || bird.health <= 0) {
      return;
    }
    let desired = bird.roadrunnerSlipDirection * (bird.roadrunnerSlipUltimate ? 48.0 : 40.0);
    if (Math.sign(bird.vx) !== Math.sign(desired) && Math.abs(bird.vx) > 1.2) {
      bird.vx *= bird.roadrunnerSlipUltimate ? 0.28 : 0.22;
    }
    bird.vx += (desired - bird.vx) * (bird.roadrunnerSlipUltimate ? 0.5 : 0.42);
    if (bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, -0.45);
    }
    if ((bird.roadrunnerSlipTimer & 3) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() - bird.roadrunnerSlipDirection * 22.0 * bird.sizeMultiplier, bird.bodyBottomY() - 7.0 * bird.sizeMultiplier, -bird.roadrunnerSlipDirection * (1.4 + bird.game.nextParticleRandom() * 2.0), -0.8 - bird.game.nextParticleRandom() * 1.8, RoadrunnerSpecials.trailColor(bird, bird.roadrunnerSlipUltimate).deriveColor(0, 1, 1, 0.62)));
    }
  }
  static active(bird) {
    return bird.roadrunnerBeepCharging || bird.roadrunnerBeepBurstTimer > 0 || bird.roadrunnerRicochetTimer > 0 || bird.roadrunnerDustDevilTimer > 0 || bird.roadrunnerRedlineTimer > 0 || bird.roadrunnerRedlineRecoveryTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.roadrunnerBeepReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.roadrunnerRicochetReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.roadrunnerDustDevilUsed;
      }
      case 'DOWN': {
        return bird.roadrunnerPaintedRoadReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectRoadrunnerSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectRoadrunnerSpecialVariant();
    let shieldConversion = RoadrunnerSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'ROADRUNNER' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !RoadrunnerSpecials.active(bird) && RoadrunnerSpecials.ready(bird, variant);
  }
  static sandstormActive(bird) {
    return bird.type === 'ROADRUNNER' && bird.roadrunnerSandstormTimer > 0;
  }
  static reset(bird) {
    bird.roadrunnerMomentum = 0.0;
    bird.roadrunnerMomentumFxTimer = 0;
    bird.roadrunnerMomentumGraceTimer = 0;
    bird.roadrunnerBeepCharging = false;
    bird.roadrunnerBeepChargeFrames = 0;
    bird.roadrunnerBeepMaxChargeHoldFrames = 0;
    bird.roadrunnerBeepBurstTimer = 0;
    bird.roadrunnerBeepReuseTimer = 0;
    bird.roadrunnerBeepDirection = 1;
    bird.roadrunnerBeepUltimate = false;
    Arrays.fill(bird.roadrunnerBeepHit, false);
    bird.roadrunnerRicochetTimer = 0;
    bird.roadrunnerRicochetReuseTimer = 0;
    bird.roadrunnerRicochetDirection = 1;
    bird.roadrunnerRicochetBounces = 0;
    bird.roadrunnerRicochetSpeed = 0.0;
    bird.roadrunnerRicochetUltimate = false;
    Arrays.fill(bird.roadrunnerRicochetHitCooldown, 0);
    bird.roadrunnerDustDevilTimer = 0;
    bird.roadrunnerDustDevilUsed = false;
    bird.roadrunnerDustDevilUltimate = false;
    Arrays.fill(bird.roadrunnerDustDevilHit, false);
    bird.roadrunnerPaintedRoadReuseTimer = 0;
    bird.roadrunnerRoadBoostTimer = 0;
    bird.roadrunnerPaintedRoads.splice(0);
    bird.roadrunnerSlipTimer = 0;
    bird.roadrunnerSlipDirection = 1;
    bird.roadrunnerSlipOwnerIndex = -1;
    bird.roadrunnerSlipUltimate = false;
    RoadrunnerSpecials.clearRedlineState(bird);
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'ROADRUNNER') {
      return;
    }
    if (bird.roadrunnerRedlineCinematic && bird.roadrunnerRedlineTimer > 0) {
      return;
    }
    if (RoadrunnerSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    RoadrunnerSpecials.clearNormalActionState(bird);
    RoadrunnerSpecials.clearRedlineState(bird);
  }
}

export class RoosterSpecials {
  static DAWN_STAMPEDE_MOVE = "Rooster Dawn Stampede";
  static DAWN_STAMPEDE_CHICK_COUNT = 18;
  static DAWN_STAMPEDE_LARGE_FIGHT_CHICK_COUNT = 12;
  static use(bird, ultimate) {
    RoosterSpecials.ensureStartingChicks(bird);
    if (ultimate) {
      RoosterSpecials.dawnStampede(bird);
      return;
    }
    switch (bird.selectRoosterSpecialVariant()) {
      case 'NEUTRAL': {
        RoosterSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        RoosterSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        RoosterSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        RoosterSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static isActivePlayerSlot(bird) {
    return bird.playerIndex >= 0 && bird.playerIndex < bird.game.players.length && bird.game.players[bird.playerIndex] === bird;
  }
  static ownedChicks(bird) {
    let owned = [];
    for (let chick of bird.game.chickMinions) {
      if (chick.owner === bird && chick.life > 0) {
        owned.push(chick);
      }
    }
    return owned;
  }
  static ownedCount(bird) {
    let count = 0;
    for (let chick of bird.game.chickMinions) {
      if (chick.owner === bird && chick.life > 0) {
        count++;
      }
    }
    return count;
  }
  static nextVariant(bird) {
    let counts = Array(Bird.ROOSTER_STARTING_CHICKS).fill(0);
    for (let chick of bird.game.chickMinions) {
      if (chick.owner === bird && chick.life > 0 && chick.variant >= 0 && chick.variant < counts.length) {
        counts[chick.variant]++;
      }
    }
    let bestVariant = 0;
    for (let i = 1; i < counts.length; i++) {
      if (counts[i] < counts[bestVariant]) {
        bestVariant = i;
      }
    }
    return bestVariant;
  }
  static spawnFollower(bird, variant, ultimate, slotHint) {
    if (RoosterSpecials.ownedCount(bird) >= Bird.ROOSTER_MAX_CHICKS) {
      return null;
    }
    let s = bird.sizeMultiplier;
    let dir = bird.facingDirection();
    let centerX = bird.bodyCenterX() - dir * (46.0 + slotHint * 18.0) * s;
    let spawnY = bird.bodyBottomY() - (30.0 + (slotHint % 2) * 16.0) * s;
    let chick = new ChickMinion(centerX, spawnY, mod(variant, Bird.ROOSTER_STARTING_CHICKS), ultimate, bird);
    chick.x -= chick.width * 0.5;
    chick.followingOwner = true;
    chick.target = null;
    chick.commandFlashFrames = ultimate ? 42 : 30;
    chick.boostSparkFrames = Math.max(chick.boostSparkFrames, 14);
    chick.maxAge = Math.max(chick.maxAge, 18000);
    chick.onGround = bird.isOnGround();
    chick.vx = -dir * (1.2 + slotHint * 0.45);
    chick.vy = -4.5 - slotHint;
    bird.game.chickMinions.push(chick);
    RoosterSpecials.emitCommandBurst(bird, chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, ultimate ? Color.GOLD : RoosterSpecials.chickColor(chick.variant), ultimate ? 22 : 14);
    return chick;
  }
  static ensureStartingChicks(bird) {
    if (bird.type !== 'ROOSTER' || bird.roosterInitialChicksSpawned || bird.health <= 0 || !RoosterSpecials.isActivePlayerSlot(bird)) {
      return;
    }
    bird.roosterInitialChicksSpawned = true;
    let hasVariant = Array(Bird.ROOSTER_STARTING_CHICKS).fill(false);
    let owned = 0;
    for (let chick of bird.game.chickMinions) {
      if (chick.owner !== bird || chick.life <= 0) { continue; }
      owned++;
      if (chick.variant >= 0 && chick.variant < 'length') {
        hasVariant[chick.variant] = true;
      }
    }
    for (let variant = 0; variant < Bird.ROOSTER_STARTING_CHICKS && owned < Bird.ROOSTER_STARTING_CHICKS; variant++) {
      if (hasVariant[variant]) { continue; }
      if (RoosterSpecials.spawnFollower(bird, variant, false, owned) !== null) {
        owned++;
      }
    }
  }
  static chickColor(variant) {
    return (() => { switch (variant) {
      case 1: {
        return Color.web("#4FC3F7");
      }
      case 2: {
        return Color.web("#8D6E63");
      }
      default: {
        return Color.web("#FFD54F");
      }
    } })();
  }
  static emitCommandBurst(bird, centerX, centerY, color, baseCount) {
    let particleCount = bird.scaledParticleCount(baseCount);
    for (let i = 0; i < particleCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.0 + bird.game.nextParticleRandom() * 5.8;
      bird.game.particles.push(new Particle(centerX, centerY, Math.cos(angle) * speed, Math.sin(angle) * speed - 2.2, color.deriveColor(0, 1, 1, 0.78)));
    }
  }
  static neutral(bird, ultimate) {
    let before = RoosterSpecials.ownedCount(bird);
    let toSpawn = ultimate ? Math.max(1, Bird.ROOSTER_MAX_CHICKS - before) : 1;
    let spawned = 0;
    for (let i = 0; i < toSpawn && RoosterSpecials.ownedCount(bird) < Bird.ROOSTER_MAX_CHICKS; i++) {
      if (RoosterSpecials.spawnFollower(bird, RoosterSpecials.nextVariant(bird), ultimate, before + spawned) !== null) {
        spawned++;
      }
    }
    bird.roosterNeutralReuseTimer = ultimate ? 22 : Bird.ROOSTER_NEUTRAL_REUSE_FRAMES;
    bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, spawned > 0 ? 34 : 16);
    bird.roosterCommandFxKind = 1;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    if (spawned > 0) {
      bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " assembled the royal brood!" : " called another chick into formation!"));
    }
  }
  static dawnStampede(bird) {
    let target = RoosterSpecials.nearestEnemy(bird, bird.bodyCenterX(), bird.bodyCenterY());
    let swarmCount = bird.game.activePlayers >= 6 ? RoosterSpecials.DAWN_STAMPEDE_LARGE_FIGHT_CHICK_COUNT : RoosterSpecials.DAWN_STAMPEDE_CHICK_COUNT;
    removeIf(bird.game.chickMinions, (chick) => chick.owner === bird && chick.roosterSwarm);
    let dir = bird.facingDirection();
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let spawned = 0;
    for (let i = 0; i < swarmCount; i++) {
      let variant = mod(i + RoosterSpecials.nextVariant(bird), Bird.ROOSTER_STARTING_CHICKS);
      let side = i % 2 === 0 ? -1.0 : 1.0;
      let lane = i / 2.0;
      let spreadX = side * (120.0 + lane * 18.0 + random() * 90.0);
      let spreadY = -95.0 - (i % 5) * 18.0 - random() * 70.0;
      let chick = new ChickMinion(centerX + spreadX, centerY + spreadY, variant, true, bird);
      RoosterSpecials.configureStampedeChick(chick, target, dir, i);
      bird.game.chickMinions.push(chick);
      spawned++;
      if (i % 3 === 0) {
        RoosterSpecials.emitCommandBurst(bird, chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, Color.web("#FFF176"), 7);
      }
    }
    bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, 68);
    bird.roosterCommandFxKind = 5;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 36));
    bird.roosterNeutralReuseTimer = Math.max(bird.roosterNeutralReuseTimer, 20);
    bird.roosterSideReuseTimer = Math.max(bird.roosterSideReuseTimer, 18);
    bird.roosterDownReuseTimer = Math.max(bird.roosterDownReuseTimer, 24);
    bird.vx -= dir * 4.0;
    bird.vy = Math.min(bird.vy, -7.5);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 20);
    bird.game.match.addToKillFeed(bird.shortName() + " unleashed DAWN STAMPEDE! " + spawned + " chicks are airborne!");
    RoosterSpecials.emitCommandBurst(bird, centerX, centerY, Color.web("#FFD54F"), 62);
  }
  static configureStampedeChick(chick, target, dir, index) {
    chick.x -= chick.width * 0.5;
    chick.y -= chick.height * 0.5;
    chick.roosterSwarm = true;
    chick.followingOwner = false;
    chick.target = target;
    chick.age = 0;
    chick.maxAge = 190 + (index % 5) * 10;
    chick.retargetCooldown = index % 6;
    chick.commandFlashFrames = 68;
    chick.thrownFrames = 62;
    chick.boostSparkFrames = 78;
    chick.attackCooldown = index % 8;
    chick.jumpCooldown = 0;
    chick.onGround = false;
    chick.speed = Math.max(chick.speed, 14.4 + (index % 3) * 0.8);
    chick.accel = Math.max(chick.accel, 0.48);
    chick.jumpStrength = Math.max(chick.jumpStrength, 18.0);
    chick.damage = 2;
    chick.life = Math.max(chick.life, 2);
    chick.swarmHitsRemaining = 2;
    chick.swarmVisualCopies = 4 + index % 3;
    chick.vx = dir * (7.2 + (index % 5) * 0.8) + (random() - 0.5) * 4.0;
    chick.vy = -8.8 - random() * 5.6 - (index % 4) * 0.7;
  }
  static nearestEnemy(bird, x, y) {
    let best = null;
    let bestSq = Number.MAX_VALUE;
    for (let candidate of bird.game.players) {
      if (candidate === null || candidate.health <= 0 || !bird.game.canDamage(bird, candidate)) {
        continue;
      }
      let dx = candidate.bodyCenterX() - x;
      let dy = candidate.bodyCenterY() - y;
      let distSq = dx * dx + dy * dy;
      if (distSq < bestSq) {
        bestSq = distSq;
        best = candidate;
      }
    }
    return best;
  }
  static nextFollower(bird) {
    for (let chick of bird.game.chickMinions) {
      if (chick.owner === bird && chick.life > 0 && chick.followingOwner) {
        return chick;
      }
    }
    return null;
  }
  static findThrowTarget(bird, chick, dir) {
    let best = null;
    let bestScore = Number.MAX_VALUE;
    let cx = chick.x + chick.width * 0.5;
    let cy = chick.y + chick.height * 0.5;
    for (let candidate of bird.game.players) {
      if (candidate === null || candidate.health <= 0 || !bird.game.canDamage(bird, candidate)) { continue; }
      let dx = candidate.bodyCenterX() - cx;
      let dy = candidate.bodyCenterY() - cy;
      let forwardPenalty = dx * dir < -30.0 ? 900.0 : 0.0;
      let score = Math.hypot(dx, dy) + Math.abs(dy) * 0.25 + forwardPenalty;
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    return best;
  }
  static side(bird, ultimate) {
    let chick = RoosterSpecials.nextFollower(bird);
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    if (chick === null) {
      bird.roosterSideReuseTimer = 10;
      bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, 12);
      bird.roosterCommandFxKind = 2;
      return;
    }
    chick.followingOwner = false;
    chick.target = RoosterSpecials.findThrowTarget(bird, chick, dir);
    chick.retargetCooldown = 0;
    chick.commandFlashFrames = ultimate ? 42 : 30;
    chick.thrownFrames = ultimate ? 34 : 26;
    chick.attackCooldown = Math.min(chick.attackCooldown, 8);
    chick.onGround = false;
    chick.vx = dir * (ultimate ? 27.0 : 22.0);
    chick.vy = ultimate ? -9.0 : -7.0;
    chick.maxAge = Math.max(chick.maxAge, 18000);
    bird.roosterSideReuseTimer = ultimate ? 12 : Bird.ROOSTER_SIDE_REUSE_FRAMES;
    bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, 26);
    bird.roosterCommandFxKind = 2;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 14));
    bird.vx -= dir * 2.2;
    RoosterSpecials.emitCommandBurst(bird, chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, ultimate ? Color.GOLD : Color.web("#FF7043"), ultimate ? 28 : 18);
  }
  static up(bird, ultimate) {
    if (bird.roosterUpSpecialUsed && !ultimate) {
      return;
    }
    let chicks = RoosterSpecials.ownedChicks(bird);
    if ((chicks.length === 0)) {
      RoosterSpecials.spawnFollower(bird, RoosterSpecials.nextVariant(bird), ultimate, 0);
      chicks = RoosterSpecials.ownedChicks(bird);
    }
    bird.roosterUpSpecialUsed = true;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    let count = Math.max(1, chicks.length);
    bird.vy = Math.min(bird.vy, -(ultimate ? 19.5 : 15.5) - Math.min(5, count) * (ultimate ? 2.8 : 2.15));
    bird.vx *= 0.36;
    bird.canDoubleJump = true;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 18));
    bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, 38);
    bird.roosterCommandFxKind = 3;
    let centerX = bird.bodyCenterX();
    let baseY = bird.bodyBottomY() - 10.0 * bird.sizeMultiplier;
    for (let i = 0; i < chicks.length; i++) {
      let chick = chicks[i];
      let fan = i - (chicks.length - 1) / 2.0;
      chick.followingOwner = true;
      chick.target = null;
      chick.commandFlashFrames = ultimate ? 44 : 32;
      chick.boostSparkFrames = ultimate ? 46 : 36;
      chick.thrownFrames = 0;
      chick.x = centerX - chick.width * 0.5 + fan * 23.0 * bird.sizeMultiplier;
      chick.y = baseY - chick.height - Math.abs(fan) * 7.0 * bird.sizeMultiplier;
      chick.vx = fan * (ultimate ? 3.2 : 2.5);
      chick.vy = -(ultimate ? 18.0 : 14.5) - i * 0.8;
      chick.onGround = false;
      RoosterSpecials.emitCommandBurst(bird, chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, ultimate ? Color.GOLD : Color.web("#FFF59D"), 8);
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 9 : 6);
  }
  static down(bird, ultimate) {
    let chicks = RoosterSpecials.ownedChicks(bird);
    let dir = bird.facingDirection();
    let s = bird.sizeMultiplier;
    for (let i = 0; i < chicks.length; i++) {
      let chick = chicks[i];
      let side = dir > 0 ? -1.0 : 1.0;
      let row = i % 2 === 0 ? 0.0 : -18.0 * s;
      chick.followingOwner = true;
      chick.target = null;
      chick.retargetCooldown = ultimate ? 28 : 18;
      chick.commandFlashFrames = ultimate ? 44 : 32;
      chick.thrownFrames = 0;
      chick.boostSparkFrames = Math.max(chick.boostSparkFrames, ultimate ? 24 : 16);
      chick.x = bird.bodyCenterX() + side * (54.0 + i * 18.0) * s - chick.width * 0.5;
      chick.y = bird.bodyBottomY() - chick.height - 4.0 * s + row;
      chick.vx = side * (1.0 + i * 0.25);
      chick.vy = -5.0 - i * 0.35;
      chick.onGround = bird.isOnGround();
      RoosterSpecials.emitCommandBurst(bird, chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, ultimate ? Color.GOLD : Color.web("#FFF176"), 10);
    }
    bird.roosterDownReuseTimer = ultimate ? 18 : Bird.ROOSTER_DOWN_REUSE_FRAMES;
    bird.roosterCommandFxTimer = Math.max(bird.roosterCommandFxTimer, ultimate ? 42 : 32);
    bird.roosterCommandFxKind = 4;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || (bird.roosterNeutralReuseTimer <= 0 && RoosterSpecials.ownedCount(bird) < Bird.ROOSTER_MAX_CHICKS);
      }
      case 'SIDE': {
        return bird.roosterSideReuseTimer <= 0 && RoosterSpecials.nextFollower(bird) !== null;
      }
      case 'UP': {
        return !bird.roosterUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.roosterDownReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird, variant) {
    return variant === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    RoosterSpecials.ensureStartingChicks(bird);
    let variant = bird.selectRoosterSpecialVariant();
    let shieldConversion = RoosterSpecials.canConvertShieldIntoDown(bird, variant);
    return bird.type === 'ROOSTER' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && RoosterSpecials.ready(bird, variant);
  }
}

export class ShoebillSpecials {
  static FINAL_STILLNESS_MOVE = "Shoebill Final Stillness";
  static FINAL_STILLNESS_PRIMARY_DAMAGE = 27.0;
  static FINAL_STILLNESS_SPLASH_DAMAGE = 15.0;
  static use(bird, ultimate) {
    if (ultimate) {
      ShoebillSpecials.startFinalStillness(bird);
      return;
    }
    switch (bird.selectShoebillSpecialVariant()) {
      case 'NEUTRAL': {
        ShoebillSpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        ShoebillSpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        ShoebillSpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        ShoebillSpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    dir = bird.facingDirection();
    bird.shoebillStareFxTimer = ultimate ? Bird.SHOEBILL_STARE_FX_FRAMES + 8 : Bird.SHOEBILL_STARE_FX_FRAMES;
    bird.shoebillStareUltimate = ultimate;
    bird.shoebillStareReuseTimer = Bird.SHOEBILL_STARE_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.shoebillStareFxTimer + 4));
    bird.vx *= bird.isOnGround() ? 0.22 : 0.55;
    let stareColor = ultimate ? Color.GOLD : Color.web("#B39DDB");
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 18 : 10); i++) {
      let lane = (bird.game.nextParticleRandom() - 0.5) * (ultimate ? 18.0 : 10.0) * bird.sizeMultiplier;
      let travel = 18.0 + bird.game.nextParticleRandom() * (ultimate ? 92.0 : 58.0);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + dir * (18.0 + travel * 0.15) * bird.sizeMultiplier, bird.bodyCenterY() - 18.0 * bird.sizeMultiplier + lane, dir * (1.6 + bird.game.nextParticleRandom() * 4.2), (bird.game.nextParticleRandom() - 0.5) * 1.8, stareColor.deriveColor(0, 1, 1, 0.68 + bird.game.nextParticleRandom() * 0.22)));
    }
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.shoebillThrustTimer = ultimate ? Bird.SHOEBILL_THRUST_FRAMES + 8 : Bird.SHOEBILL_THRUST_FRAMES;
    bird.shoebillThrustReuseTimer = ultimate ? 54 : Bird.SHOEBILL_THRUST_REUSE_FRAMES;
    bird.shoebillThrustDirection = dir;
    bird.shoebillThrustUltimate = ultimate;
    Arrays.fill(bird.shoebillThrustHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.shoebillThrustTimer));
    bird.vx *= bird.isOnGround() ? 0.32 : 0.58;
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? 0.0 : 2.4);
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.game.match.addToKillFeed(bird.shortName() + (ultimate ? " wound up an ULT HEAVY BILL THRUST!" : " wound up Heavy Bill Thrust!"));
  }
  static up(bird, ultimate) {
    if (bird.shoebillUpSpecialUsed && !ultimate) {
      return;
    }
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.shoebillUpSpecialUsed = true;
    bird.shoebillMarshLiftUltimate = ultimate;
    bird.shoebillMarshLiftTimer = ultimate ? Bird.SHOEBILL_MARSH_LIFT_FRAMES + 8 : Bird.SHOEBILL_MARSH_LIFT_FRAMES;
    Arrays.fill(bird.shoebillMarshLiftHit, false);
    bird.canDoubleJump = true;
    bird.vx *= 0.34;
    bird.vy = Math.min(bird.vy, ultimate ? -20.8 : -17.4);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.shoebillMarshLiftTimer));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    ShoebillSpecials.emitReedBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 42 : 28, ultimate ? Color.GOLD : Color.web("#81C784"));
  }
  static down(bird, ultimate) {
    bird.shoebillStatueTimer = ultimate ? Bird.SHOEBILL_STATUE_FRAMES + 30 : Bird.SHOEBILL_STATUE_FRAMES;
    bird.shoebillStatueReuseTimer = ultimate ? 48 : Bird.SHOEBILL_STATUE_REUSE_FRAMES;
    bird.shoebillStatueUltimate = ultimate;
    bird.shoebillStatueCountered = false;
    bird.shoebillCounterBurstTimer = 0;
    bird.shoebillCounterBurstUltimate = false;
    Arrays.fill(bird.shoebillCounterHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.shoebillStatueTimer));
    bird.vx *= bird.isOnGround() ? 0.12 : 0.36;
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? 0.0 : 2.2);
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
  }
  static handleState(bird) {
    if (bird.type !== 'SHOEBILL' && !bird.mockingbirdCopiedNeutralFrom('SHOEBILL')) {
      return;
    }
    if (bird.type === 'SHOEBILL' && bird.shoebillFinalStillnessTimer > 0) {
      ShoebillSpecials.handleFinalStillness(bird);
      return;
    }
    if (bird.stunTime > 0.0) {
      ShoebillSpecials.reset(bird);
      if (bird.mockingbirdCopiedNeutralFrom('SHOEBILL')) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
      return;
    }
    if (bird.shoebillStareFxTimer > 0) {
      ShoebillSpecials.handleDeathStare(bird);
    }
    if (bird.shoebillThrustTimer > 0) {
      ShoebillSpecials.handleHeavyThrust(bird);
    }
    if (bird.shoebillMarshLiftTimer > 0) {
      ShoebillSpecials.handleMarshLift(bird);
    }
    if (bird.shoebillStatueTimer > 0) {
      ShoebillSpecials.handleStatueTrap(bird);
    }
  }
  static active(bird) {
    return bird.shoebillStareFxTimer > 0 || bird.shoebillThrustTimer > 0 || bird.shoebillMarshLiftTimer > 0 || bird.shoebillStatueTimer > 0 || bird.shoebillCounterBurstTimer > 0 || bird.shoebillFinalStillnessTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.shoebillStareReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.shoebillThrustReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.shoebillUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.shoebillStatueReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectShoebillSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static statueCounterWindowActive(bird) {
    return bird.type === 'SHOEBILL' && bird.health > 0 && bird.shoebillStatueTimer > 0 && !bird.shoebillStatueCountered && bird.blockPressed();
  }
  static tryStatueCounter(bird, attacker, scaledDamage) {
    if (!ShoebillSpecials.statueCounterWindowActive(bird)) {
      return false;
    }
    bird.shoebillStatueCountered = true;
    bird.shoebillStatueTimer = Math.min(bird.shoebillStatueTimer, Bird.SHOEBILL_COUNTER_BURST_FRAMES);
    bird.shoebillCounterBurstTimer = Bird.SHOEBILL_COUNTER_BURST_FRAMES;
    bird.shoebillCounterBurstUltimate = bird.shoebillStatueUltimate;
    Arrays.fill(bird.shoebillCounterHit, false);
    bird.stunTime = 0.0;
    bird.knockdownTimer = 0;
    bird.vx *= 0.08;
    bird.vy = Math.min(bird.vy, -3.6);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.SHOEBILL_COUNTER_BURST_FRAMES + 4));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.shoebillStatueUltimate ? 18 : 13);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.shoebillStatueUltimate ? 8 : 5);
    bird.game.match.addToKillFeed(bird.shortName() + (bird.shoebillStatueUltimate ? " ULT STATUE COUNTER!" : " STATUE COUNTER!"));
    ShoebillSpecials.applyCounterBurstHits(bird, attacker, Math.max(0.0, scaledDamage));
    ShoebillSpecials.emitReedBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), bird.facingDirection(), bird.shoebillStatueUltimate ? 46 : 32, bird.shoebillStatueUltimate ? Color.GOLD : Color.web("#B0BEC5"));
    return true;
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'SHOEBILL' || ShoebillSpecials.statueCounterWindowActive(bird) || bird.shoebillFinalStillnessTimer > 0) {
      return;
    }
    if (ShoebillSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    ShoebillSpecials.reset(bird);
  }
  static reset(bird) {
    bird.shoebillStareFxTimer = 0;
    bird.shoebillStareUltimate = false;
    bird.shoebillThrustTimer = 0;
    bird.shoebillThrustUltimate = false;
    bird.shoebillThrustDirection = bird.facingDirection();
    Arrays.fill(bird.shoebillThrustHit, false);
    bird.shoebillMarshLiftTimer = 0;
    bird.shoebillMarshLiftUltimate = false;
    Arrays.fill(bird.shoebillMarshLiftHit, false);
    bird.shoebillStatueTimer = 0;
    bird.shoebillStatueUltimate = false;
    bird.shoebillStatueCountered = false;
    bird.shoebillCounterBurstTimer = 0;
    bird.shoebillCounterBurstUltimate = false;
    Arrays.fill(bird.shoebillCounterHit, false);
    bird.shoebillFinalStillnessTimer = 0;
    bird.shoebillFinalStillnessTargetIndex = -1;
    bird.shoebillFinalStillnessStatueX = 0.0;
    bird.shoebillFinalStillnessStatueY = 0.0;
    bird.shoebillFinalStillnessBeamStartX = 0.0;
    bird.shoebillFinalStillnessBeamStartY = 0.0;
    bird.shoebillFinalStillnessBeamTargetX = 0.0;
    bird.shoebillFinalStillnessBeamTargetY = 0.0;
    bird.shoebillFinalStillnessBeamResolved = false;
  }
  static finalStillnessElapsed(bird) {
    return Math.max(0, Bird.SHOEBILL_FINAL_STILLNESS_FRAMES - Math.max(0, bird.shoebillFinalStillnessTimer));
  }
  static stareWindupProgress(bird) {
    let total = bird.shoebillStareUltimate ? Bird.SHOEBILL_STARE_FX_FRAMES + 8 : Bird.SHOEBILL_STARE_FX_FRAMES;
    let elapsed = Math.max(0, total - bird.shoebillStareFxTimer);
    return clamp(elapsed / Bird.SHOEBILL_STARE_WINDUP_FRAMES, 0.0, 1.0);
  }
  static finalStillnessBeamActive(bird) {
    let elapsed = ShoebillSpecials.finalStillnessElapsed(bird);
    return bird.shoebillFinalStillnessTimer > 0 && elapsed >= Bird.SHOEBILL_FINAL_STILLNESS_BEAM_START_FRAME && elapsed < Bird.SHOEBILL_FINAL_STILLNESS_BEAM_START_FRAME + Bird.SHOEBILL_FINAL_STILLNESS_BEAM_FRAMES;
  }
  static emitReedBurst(bird, originX, originY, dir, count, baseColor) {
    let particleCount = bird.scaledParticleCount(count);
    let safeDir = dir === 0 ? bird.facingDirection() : dir;
    for (let i = 0; i < particleCount; i++) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * Math.PI * 0.85;
      let speed = 1.2 + bird.game.nextParticleRandom() * 5.0;
      bird.game.particles.push(new Particle(originX + (bird.game.nextParticleRandom() - 0.5) * 22.0 * bird.sizeMultiplier, originY + (bird.game.nextParticleRandom() - 0.5) * 16.0 * bird.sizeMultiplier, Math.cos(angle) * speed + safeDir * (0.2 + bird.game.nextParticleRandom()), Math.sin(angle) * speed - bird.game.nextParticleRandom() * 2.2, baseColor.deriveColor(0, 1, 1, 0.62 + bird.game.nextParticleRandom() * 0.25)));
    }
  }
  static startFinalStillness(bird) {
    ShoebillSpecials.reset(bird);
    let target = ShoebillSpecials.nearestEnemy(bird, bird.bodyCenterX(), bird.bodyCenterY());
    let s = bird.sizeMultiplier;
    let desiredX = target === null ? bird.bodyCenterX() : bird.bodyCenterX() * 0.42 + target.bodyCenterX() * 0.58;
    let left = bird.game.battlefieldLeftBound() + 150.0 * s;
    let right = bird.game.battlefieldRightBound() - 150.0 * s;
    let statueX = ShoebillSpecials.clampBetween(desiredX, left, right);
    let statueY = ShoebillSpecials.finalStillnessSurfaceY(bird, statueX);
    bird.shoebillFinalStillnessTimer = Bird.SHOEBILL_FINAL_STILLNESS_FRAMES;
    bird.shoebillFinalStillnessTargetIndex = target === null ? -1 : target.playerIndex;
    bird.shoebillFinalStillnessStatueX = statueX;
    bird.shoebillFinalStillnessStatueY = statueY;
    bird.shoebillFinalStillnessBeamResolved = false;
    ShoebillSpecials.updateFinalStillnessAim(bird, target);
    if (target !== null) {
      bird.facingRight = target.bodyCenterX() >= bird.bodyCenterX();
    }
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.SHOEBILL_FINAL_STILLNESS_FRAMES));
    bird.game.match.addToKillFeed(bird.shortName() + " awakened Final Stillness!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 28);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 8);
    for (let i = 0; i < bird.scaledParticleCount(86); i++) {
      let angle = -Math.PI / 2.0 + (bird.game.nextParticleRandom() - 0.5) * Math.PI * 0.72;
      let speed = 3.0 + bird.game.nextParticleRandom() * 9.0;
      bird.game.particles.push(new Particle(statueX + (bird.game.nextParticleRandom() - 0.5) * 170.0 * s, statueY - bird.game.nextParticleRandom() * 36.0 * s, Math.cos(angle) * speed * 0.5, Math.sin(angle) * speed - 1.8 - bird.game.nextParticleRandom() * 2.0, Color.web("#B0BEC5").deriveColor(0, 0.86, 0.82, 0.62 + bird.game.nextParticleRandom() * 0.25)));
    }
  }
  static handleFinalStillness(bird) {
    let elapsed = ShoebillSpecials.finalStillnessElapsed(bird);
    let target = ShoebillSpecials.finalStillnessTarget(bird);
    ShoebillSpecials.updateFinalStillnessAim(bird, target);
    bird.vx = 0.0;
    bird.vy = 0.0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 8));
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.stunTime = 0.0;
    bird.knockdownTimer = 0;
    if (elapsed < Bird.SHOEBILL_FINAL_STILLNESS_RISE_FRAMES && (elapsed & 3) === 0) {
      let s = bird.sizeMultiplier;
      bird.game.particles.push(new Particle(bird.shoebillFinalStillnessStatueX + (bird.game.nextParticleRandom() - 0.5) * 210.0 * s, bird.shoebillFinalStillnessStatueY - (10.0 + bird.game.nextParticleRandom() * 44.0) * s, (bird.game.nextParticleRandom() - 0.5) * 2.2, -2.8 - bird.game.nextParticleRandom() * 4.6, Color.web("#78909C").deriveColor(0, 0.8, 0.88, 0.54 + bird.game.nextParticleRandom() * 0.26)));
    }
    if (!bird.shoebillFinalStillnessBeamResolved && elapsed >= Bird.SHOEBILL_FINAL_STILLNESS_BEAM_START_FRAME + 6) {
      ShoebillSpecials.resolveFinalStillnessBeam(bird, target);
    }
  }
  static finalStillnessTarget(bird) {
    let idx = bird.shoebillFinalStillnessTargetIndex;
    if (idx >= 0 && idx < bird.game.players.length) {
      let target = bird.game.players[idx];
      if (bird.canDamageTarget(target)) {
        return target;
      }
    }
    let target = ShoebillSpecials.nearestEnemy(bird, bird.shoebillFinalStillnessStatueX, bird.shoebillFinalStillnessStatueY);
    bird.shoebillFinalStillnessTargetIndex = target === null ? -1 : target.playerIndex;
    return target;
  }
  static updateFinalStillnessAim(bird, target) {
    let s = bird.sizeMultiplier;
    let startX = bird.shoebillFinalStillnessStatueX;
    let startY = bird.shoebillFinalStillnessStatueY - 252.0 * s;
    let targetX = target === null ? bird.bodyCenterX() + bird.facingDirection() * 520.0 * s : target.bodyCenterX();
    let targetY = target === null ? bird.bodyCenterY() - 24.0 * s : target.bodyCenterY() - 10.0 * s;
    bird.shoebillFinalStillnessBeamStartX = startX;
    bird.shoebillFinalStillnessBeamStartY = startY;
    bird.shoebillFinalStillnessBeamTargetX = targetX;
    bird.shoebillFinalStillnessBeamTargetY = targetY;
  }
  static resolveFinalStillnessBeam(bird, primaryTarget) {
    bird.shoebillFinalStillnessBeamResolved = true;
    let sx = bird.shoebillFinalStillnessBeamStartX;
    let sy = bird.shoebillFinalStillnessBeamStartY;
    let ex = bird.shoebillFinalStillnessBeamTargetX;
    let ey = bird.shoebillFinalStillnessBeamTargetY;
    let len = Math.max(1.0, Math.hypot(ex - sx, ey - sy));
    let dirX = (ex - sx) / len;
    let dirY = (ey - sy) / len;
    let hitAny = false;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let primary = other === primaryTarget;
      let beamDistance = ShoebillSpecials.distancePointToSegment(other.bodyCenterX(), other.bodyCenterY(), sx, sy, ex, ey);
      let width = (primary ? 96.0 : 68.0) * bird.sizeMultiplier + other.combatRadius() * 0.48;
      if (!primary && beamDistance > width) { continue; }
      let oldHealth = other.health;
      let rawDamage = Math.trunc(Math.round(primary ? ShoebillSpecials.FINAL_STILLNESS_PRIMARY_DAMAGE : ShoebillSpecials.FINAL_STILLNESS_SPLASH_DAMAGE));
      let dealt = Math.trunc(bird.applyUnshieldedDamageTo(other, rawDamage));
      if (dealt <= 0) { continue; }
      hitAny = true;
      bird.game.damageDealt[bird.playerIndex] += dealt;
      bird.confirmSpecialHit(dealt, Color.web("#FF1744"));
      let launchX = dirX * (primary ? 23.0 : 14.0);
      let launchY = dirY * (primary ? 8.0 : 5.0) - (primary ? 8.0 : 5.0);
      other.vx += launchX;
      other.vy += launchY;
      other.applyStun(primary ? 18 : 10);
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      bird.game.match.sounds.impact(launchX, launchY, dealt, primary);
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, hitAny ? 34 : 22);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, hitAny ? 7 : 3);
    let burstCount = bird.scaledParticleCount(hitAny ? 96 : 58);
    for (let i = 0; i < burstCount; i++) {
      let t = bird.game.nextParticleRandom();
      let px = sx + (ex - sx) * t;
      let py = sy + (ey - sy) * t;
      let side = (bird.game.nextParticleRandom() - 0.5) * 46.0 * bird.sizeMultiplier;
      bird.game.particles.push(new Particle(px - dirY * side, py + dirX * side, dirX * (2.0 + bird.game.nextParticleRandom() * 8.0) + (bird.game.nextParticleRandom() - 0.5) * 3.0, dirY * (2.0 + bird.game.nextParticleRandom() * 8.0) + (bird.game.nextParticleRandom() - 0.5) * 3.0, (i % 3 === 0 ? Color.WHITE : Color.web("#FF1744")).deriveColor(0, 1, 1, 0.72)));
    }
  }
  static hasDirectStareLine(bird, other, ultimate) {
    let dir = bird.facingDirection();
    let s = bird.sizeMultiplier;
    let eyeX = bird.bodyCenterX() + dir * 26.0 * s;
    let eyeY = bird.bodyCenterY() - 18.0 * s;
    let targetOffsetFromShoebill = other.bodyCenterX() - bird.bodyCenterX();
    let targetFacingDir = other.facingDirection();
    if (Math.abs(targetOffsetFromShoebill) < 1.0 || targetFacingDir !== (targetOffsetFromShoebill > 0.0 ? 1 : -1)) {
      return false;
    }
    let forward = (other.bodyCenterX() - eyeX) * dir;
    let maxReach = (ultimate ? 190.0 : 126.0) * s + other.combatHalfWidth();
    let verticalReach = (ultimate ? 42.0 : 28.0) * s + other.combatHalfHeight() * 0.55;
    if (forward < 0.0 || forward > maxReach) {
      return false;
    }
    return Math.abs(other.bodyCenterY() - eyeY) <= verticalReach;
  }
  static handleDeathStare(bird) {
    let total = bird.shoebillStareUltimate ? Bird.SHOEBILL_STARE_FX_FRAMES + 8 : Bird.SHOEBILL_STARE_FX_FRAMES;
    let elapsed = total - bird.shoebillStareFxTimer;
    if (elapsed !== Bird.SHOEBILL_STARE_WINDUP_FRAMES) {
      return;
    }
    let ultimate = bird.shoebillStareUltimate;
    let stunnedTargets = 0;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (!ShoebillSpecials.hasDirectStareLine(bird, other, ultimate)) { continue; }
      other.applyStun(ultimate ? 120 : Bird.SHOEBILL_STARE_STUN_FRAMES);
      other.vx *= 0.28;
      other.vy *= 0.52;
      stunnedTargets++;
    }
    bird.game.match.addToKillFeed(bird.shortName() + (stunnedTargets > 0 ? (ultimate ? " ULT DEATH STARE! Back-facing gaze dazed " : " DEATH STARE! Back-facing gaze dazed ") + stunnedTargets + "!" : " DEATH STARE missed the back-facing gaze!"));
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, stunnedTargets > 0 ? (ultimate ? 24 : 14) : 5);
    if (stunnedTargets > 0) {
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 8 : 4);
    }
    let dir = bird.facingDirection();
    let stareColor = ultimate ? Color.GOLD : Color.web("#B39DDB");
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 44 : 28); i++) {
      let lane = (bird.game.nextParticleRandom() - 0.5) * (ultimate ? 18.0 : 10.0) * bird.sizeMultiplier;
      let travel = 26.0 + bird.game.nextParticleRandom() * (ultimate ? 165.0 : 108.0);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + dir * (18.0 + travel * 0.15) * bird.sizeMultiplier, bird.bodyCenterY() - 18.0 * bird.sizeMultiplier + lane, dir * (1.6 + bird.game.nextParticleRandom() * 4.2), (bird.game.nextParticleRandom() - 0.5) * 1.8, stareColor.deriveColor(0, 1, 1, 0.68 + bird.game.nextParticleRandom() * 0.22)));
    }
  }
  static handleHeavyThrust(bird) {
    let total = bird.shoebillThrustUltimate ? Bird.SHOEBILL_THRUST_FRAMES + 8 : Bird.SHOEBILL_THRUST_FRAMES;
    let elapsed = total - bird.shoebillThrustTimer;
    let dir = bird.shoebillThrustDirection === 0 ? bird.facingDirection() : bird.shoebillThrustDirection;
    bird.facingRight = dir > 0;
    if (elapsed < Bird.SHOEBILL_THRUST_STARTUP_FRAMES) {
      bird.vx *= bird.isOnGround() ? 0.56 : 0.76;
      if (!bird.isOnGround()) {
        bird.vy = Math.min(bird.vy, 2.7);
      }
      if ((elapsed & 3) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + dir * 34.0 * bird.sizeMultiplier, bird.bodyCenterY() - 14.0 * bird.sizeMultiplier, -dir * (0.6 + bird.game.nextParticleRandom() * 1.4), -0.7 - bird.game.nextParticleRandom() * 1.2, (bird.shoebillThrustUltimate ? Color.GOLD : Color.web("#78909C")).deriveColor(0, 1, 1, 0.62)));
      }
      return;
    }
    let activeEnd = Bird.SHOEBILL_THRUST_STARTUP_FRAMES + Bird.SHOEBILL_THRUST_ACTIVE_FRAMES;
    if (elapsed < activeEnd) {
      let activePhase = clamp((elapsed - Bird.SHOEBILL_THRUST_STARTUP_FRAMES + 1.0) / Bird.SHOEBILL_THRUST_ACTIVE_FRAMES, 0.0, 1.0);
      let thrustSpeed = (bird.shoebillThrustUltimate ? 7.0 : 5.4) + activePhase * (bird.shoebillThrustUltimate ? 2.4 : 1.6);
      bird.vx = bird.vx * 0.35 + dir * thrustSpeed;
      bird.vy *= bird.isOnGround() ? 0.7 : 0.88;
      ShoebillSpecials.applyThrustHits(bird, activePhase);
      if ((elapsed & 1) === 0) {
        ShoebillSpecials.emitReedBurst(bird, bird.bodyCenterX() + dir * (66.0 + activePhase * 50.0) * bird.sizeMultiplier, bird.bodyCenterY() - 8.0 * bird.sizeMultiplier, dir, bird.shoebillThrustUltimate ? 7 : 5, bird.shoebillThrustUltimate ? Color.GOLD : Color.web("#A7C7B2"));
      }
    } else {
      bird.vx *= bird.isOnGround() ? 0.5 : 0.78;
    }
  }
  static applyThrustHits(bird, activePhase) {
    let dir = bird.shoebillThrustDirection === 0 ? bird.facingDirection() : bird.shoebillThrustDirection;
    let s = bird.sizeMultiplier;
    let originX = bird.bodyCenterX() + dir * 18.0 * s;
    let originY = bird.bodyCenterY() - 9.0 * s;
    let reach = (bird.shoebillThrustUltimate ? 188.0 : 154.0) * s;
    let verticalReach = (bird.shoebillThrustUltimate ? 76.0 : 62.0) * s;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.shoebillThrustHit.length) { continue; }
      if (bird.shoebillThrustHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - originX) * dir;
      if (forward < -other.combatHalfWidth() * 0.25 || forward > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - originY) > verticalReach + other.combatHalfHeight()) { continue; }
      bird.shoebillThrustHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dmg = (bird.shoebillThrustUltimate ? 25 : 18) + Math.trunc(Math.round(activePhase * (bird.shoebillThrustUltimate ? 5.0 : 3.0)));
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      other.vx += dir * (bird.shoebillThrustUltimate ? 28.0 : 22.0);
      other.vy -= bird.shoebillThrustUltimate ? 8.6 : 6.2;
      other.applyStun(bird.shoebillThrustUltimate ? 16 : 8);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.shoebillThrustUltimate ? 8 : 5);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.shoebillThrustUltimate ? 17 : 11);
      ShoebillSpecials.emitReedBurst(bird, other.bodyCenterX(), other.bodyCenterY(), dir, bird.shoebillThrustUltimate ? 24 : 16, bird.shoebillThrustUltimate ? Color.GOLD : Color.web("#CFD8DC"));
    }
  }
  static handleMarshLift(bird) {
    let total = bird.shoebillMarshLiftUltimate ? Bird.SHOEBILL_MARSH_LIFT_FRAMES + 8 : Bird.SHOEBILL_MARSH_LIFT_FRAMES;
    let elapsed = total - bird.shoebillMarshLiftTimer;
    let s = bird.sizeMultiplier;
    bird.vx *= 0.88;
    if (elapsed < total * 0.7 && bird.vy > (bird.shoebillMarshLiftUltimate ? -12.0 : -9.4)) {
      bird.vy -= bird.shoebillMarshLiftUltimate ? 0.84 : 0.64;
    }
    if ((elapsed & 1) === 0) {
      let spread = (bird.game.nextParticleRandom() - 0.5) * (bird.shoebillMarshLiftUltimate ? 92.0 : 72.0) * s;
      bird.game.particles.push(new Particle(bird.bodyCenterX() + spread, bird.bodyBottomY() - 5.0 * s, spread * 0.015, -4.0 - bird.game.nextParticleRandom() * (bird.shoebillMarshLiftUltimate ? 6.2 : 4.6), (bird.shoebillMarshLiftUltimate ? Color.GOLD : Color.web("#66BB6A")).deriveColor(0, 1, 1, 0.62)));
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() + 22.0 * s;
    let horizontalReach = (bird.shoebillMarshLiftUltimate ? 104.0 : 82.0) * s;
    let lowerReach = (bird.shoebillMarshLiftUltimate ? 94.0 : 76.0) * s;
    let upperReach = (bird.shoebillMarshLiftUltimate ? 210.0 : 168.0) * s;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.shoebillMarshLiftHit.length) { continue; }
      if (bird.shoebillMarshLiftHit[other.playerIndex]) { continue; }
      let dx = Math.abs(other.bodyCenterX() - centerX);
      let dy = other.bodyCenterY() - centerY;
      if (dx > horizontalReach + other.combatHalfWidth()) { continue; }
      if (dy < -upperReach - other.combatHalfHeight() || dy > lowerReach + other.combatHalfHeight()) { continue; }
      bird.shoebillMarshLiftHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, bird.shoebillMarshLiftUltimate ? 10 : 7));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let pushDir = Math.sign(other.bodyCenterX() - centerX);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      other.vx += pushDir * (bird.shoebillMarshLiftUltimate ? 8.0 : 5.6);
      other.vy = Math.min(other.vy, -(bird.shoebillMarshLiftUltimate ? 17.0 : 13.4));
      other.applyStun(bird.shoebillMarshLiftUltimate ? 12 : 7);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.shoebillMarshLiftUltimate ? 10 : 6);
      ShoebillSpecials.emitReedBurst(bird, other.bodyCenterX(), other.bodyBottomY(), Math.trunc(pushDir), bird.shoebillMarshLiftUltimate ? 22 : 14, bird.shoebillMarshLiftUltimate ? Color.GOLD : Color.web("#A5D6A7"));
    }
  }
  static handleStatueTrap(bird) {
    if (bird.shoebillStatueTimer <= 0) {
      return;
    }
    if (!bird.blockPressed() && !bird.shoebillStatueCountered) {
      bird.shoebillStatueTimer = 0;
      bird.shoebillStatueUltimate = false;
      bird.attackAnimationTimer = Math.min(bird.attackAnimationTimer, poseFrames(bird, 2, 'min'));
      return;
    }
    bird.vx *= bird.isOnGround() ? 0.05 : 0.42;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.8);
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.shoebillStatueCountered ? 4 : 10));
    if ((bird.shoebillStatueTimer & 3) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 34.0 * bird.sizeMultiplier, bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 0.8, -0.8 - bird.game.nextParticleRandom() * 1.4, (bird.shoebillStatueUltimate ? Color.GOLD : Color.web("#455A64")).deriveColor(0, 1, 1, 0.58)));
    }
  }
  static applyCounterBurstHits(bird, primaryTarget, absorbedDamage) {
    let radius = (bird.shoebillCounterBurstUltimate ? 190.0 : 145.0) * bird.sizeMultiplier;
    let verticalRadius = (bird.shoebillCounterBurstUltimate ? 132.0 : 104.0) * bird.sizeMultiplier;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 5.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.shoebillCounterHit.length) { continue; }
      if (bird.shoebillCounterHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let directCounterTarget = other === primaryTarget;
      if (!directCounterTarget) {
        let normalized = Math.hypot(dx / Math.max(1.0, radius), dy / Math.max(1.0, verticalRadius));
        if (normalized > 1.0 + other.combatRadius() / Math.max(radius, verticalRadius)) { continue; }
      }
      bird.shoebillCounterHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dmg = (bird.shoebillCounterBurstUltimate ? 13 : 8) + Math.trunc(Math.round(clamp(absorbedDamage / 32.0, 0.0, 1.0) * (bird.shoebillCounterBurstUltimate ? 5.0 : 3.0)));
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0 && !directCounterTarget) { continue; }
      if (dealt > 0) {
        bird.game.damageDealt[bird.playerIndex] += dealt;
        if (other.health <= 0 && oldHealth > 0) {
          bird.game.eliminations[bird.playerIndex]++;
        }
      } else {}
      let pushDir = Math.sign(dx);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      other.vx += pushDir * (bird.shoebillCounterBurstUltimate ? 13.0 : 9.0);
      other.vy -= bird.shoebillCounterBurstUltimate ? 8.2 : 5.8;
      other.applyStun(bird.shoebillCounterBurstUltimate ? 92 : 66);
    }
  }
  static nearestEnemy(bird, x, y) {
    let best = null;
    let bestScore = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - x;
      let dy = other.bodyCenterY() - y;
      let score = dx * dx + dy * dy * 0.55;
      if (score < bestScore) {
        bestScore = score;
        best = other;
      }
    }
    return best;
  }
  static finalStillnessSurfaceY(bird, objectX) {
    let sourceY = Math.min(bird.bodyBottomY(), 2400) - 52.0 * bird.sizeMultiplier;
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (objectX < p.x - 44.0 || objectX > p.x + p.w + 44.0) { continue; }
      if (p.y < sourceY - 28.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 12.0 * bird.sizeMultiplier;
  }
  static distancePointToSegment(px, py, x1, y1, x2, y2) {
    let dx = x2 - x1;
    let dy = y2 - y1;
    let lenSq = dx * dx + dy * dy;
    if (lenSq <= 1.0E-4) {
      return Math.hypot(px - x1, py - y1);
    }
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = clamp(t, 0.0, 1.0);
    let cx = x1 + dx * t;
    let cy = y1 + dy * t;
    return Math.hypot(px - cx, py - cy);
  }
  static clampBetween(value, a, b) {
    let min = Math.min(a, b);
    let max = Math.max(a, b);
    return Math.max(min, Math.min(max, value));
  }
}

export class State {
  phase = 0;
  elapsed = 0;
  direction = 1;
  hitMask = 0;
  upUsed = false;
  ultimate = false;
  groundLaunch = false;
  carryStartY = 0;
  cooldowns = Array(4).fill(0);
}

export class Summons {
  updateCrows() {
    for (let c of List.copyOf(this.crowMinions)) {
      c.age++;
      if (c.overflowProtectionFrames > 0) {
        c.overflowProtectionFrames--;
      }
      if (c.hitFlashTimer > 0) {
        c.hitFlashTimer--;
      }
      if (c.retargetCooldown > 0) {
        c.retargetCooldown--;
      }
      if (c.contactCooldown > 0) {
        c.contactCooldown--;
      }
      if (c.guardsAnchor()) {
        if (this.updateAnchoredCrowMinion(c)) {
          remove(this.crowMinions, c);
        }
        continue;
      }
      let closest = c.target;
      if (closest !== null && (closest.health <= 0 || (c.owner !== null && !this.canDamage(c.owner, closest)))) {
        closest = null;
      }
      if (closest === null || c.retargetCooldown <= 0) {
        let bestSq = Number.MAX_VALUE;
        for (let b of this.players) {
          if (b === null || b.health <= 0) { continue; }
          if (c.owner !== null && !this.canDamage(c.owner, b)) { continue; }
          let dx = b.bodyCenterX() - c.x;
          let dy = b.bodyCenterY() - c.y;
          let distSq = dx * dx + dy * dy;
          if (distSq < bestSq) {
            bestSq = distSq;
            closest = b;
          }
        }
        c.target = closest;
        c.retargetCooldown = false ? 10 : 5;
      }
      if (closest !== null) {
        let targetX = closest.bodyCenterX();
        let targetY = closest.bodyCenterY();
        if (this.isDockWaterActive() && this.isDockWaterAt(targetX, targetY)) {
          targetY = this.dockWaterSurfaceY() - 26;
        }
        let dx = targetX - c.x;
        let dy = targetY - c.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0) {
          let spd = c.maxSpeed();
          c.vx += dx / dist * c.homingAccel();
          c.vy += dy / dist * c.homingAccel();
          let speedSq = c.vx * c.vx + c.vy * c.vy;
          if (speedSq > spd * spd) {
            let speedNow = Math.sqrt(speedSq);
            c.vx = c.vx / speedNow * spd;
            c.vy = c.vy / speedNow * spd;
          }
        }
        if (dist < 48 && c.contactCooldown <= 0) {
          let damage = c.contactDamage();
          let oldHealth = closest.health;
          let dealtDamage = closest.receiveOwnedMinionDamage(damage, c.owner);
          if (dealtDamage <= 0) {
            remove(this.crowMinions, c);
            continue;
          }
          let shownDamage = Math.trunc(Math.round(dealtDamage));
          let source = c.displayName();
          this.match.addToKillFeed(source + " devours " + closest.name + "! -" + shownDamage + " HP");
          let hitDirection = Math.sign(closest.bodyCenterX() - c.x);
          if (hitDirection === 0.0) {
            hitDirection = Math.sign(c.vx);
          }
          if (hitDirection === 0.0) {
            hitDirection = closest.facingRight ? -1.0 : 1.0;
          }
          this.recordTrainingVultureCrowHit(c.owner, closest);
          let hostile = c.effectiveVariant() !== CrowMinion.VARIANT_ALLIED_CROW;
          let launchMultiplier = c.contactLaunchMultiplier();
          closest.vx += (hostile ? c.vx * 1.65 + hitDirection * 4.8 : c.vx * 0.95 + hitDirection * 2.8) * launchMultiplier;
          closest.vy -= (hostile ? 7.0 : 4.2) * launchMultiplier;
          this.recordOwnedCrowImpact(c, closest, oldHealth, dealtDamage);
          let particleCount = this.scaledParticleBurstCount(hostile ? 35 : 18);
          let particleColor = hostile ? Color.web("#260108").deriveColor(0, 1, 1, 0.95) : Color.DARKRED.deriveColor(0, 1, 1, 0.9);
          for (let i = 0; i < particleCount; i++) {
            let angle = this.nextParticleRandom() * Math.PI * 2;
            let spd = 6 + this.nextParticleRandom() * 20;
            this.particles.push(new Particle(c.x, c.y, Math.cos(angle) * spd, Math.sin(angle) * spd - 8, particleColor));
          }
          if (hostile) {
            this.shakeIntensity = Math.max(this.shakeIntensity, 20);
          }
          if (c.effectiveVariant() === CrowMinion.VARIANT_VULTURE_HENCHMAN) {
            c.contactCooldown = 72;
            c.vx = -hitDirection * 5.2;
            c.vy = -6.4;
            c.target = null;
            c.retargetCooldown = 18;
          } else {
            remove(this.crowMinions, c);
            continue;
          }
        }
      }
      c.x += c.vx;
      c.y += c.vy;
      if (this.isDockWaterActive() && this.isDockWaterAt(c.x, c.y + 10)) {
        c.y = this.dockWaterSurfaceY() - 14;
        c.vy = -Math.max(1.4, Math.abs(c.vy) * 0.55 + 0.8);
        c.vx *= 0.96;
      }
      if (c.age > 1800 || c.x < -1500 || c.x > 6000 + 1500 || c.y < -1500 || c.y > 3000 + 1500) {
        remove(this.crowMinions, c);
      }
    }
  }
  update() {
    for (let it = iter(this.chickMinions); it.hasNext(); ) {
      let chick = it.next();
      chick.age++;
      if (chick.attackCooldown > 0) { chick.attackCooldown--; }
      if (chick.jumpCooldown > 0) { chick.jumpCooldown--; }
      if (chick.retargetCooldown > 0) { chick.retargetCooldown--; }
      if (chick.commandFlashFrames > 0) { chick.commandFlashFrames--; }
      if (chick.thrownFrames > 0) { chick.thrownFrames--; }
      if (chick.boostSparkFrames > 0) { chick.boostSparkFrames--; }
      let target = chick.target;
      let followingOwner = chick.followingOwner && chick.owner !== null && chick.owner.health > 0;
      if (followingOwner) {
        chick.target = null;
        target = null;
        this.steerChickTowardOwnerFormation(chick);
      } else { if (chick.followingOwner) {
        chick.followingOwner = false;
      } }
      if (!followingOwner && (target === null || target.health <= 0 || (chick.owner !== null && !this.canDamage(chick.owner, target)) || chick.retargetCooldown <= 0)) {
        let closest = null;
        let bestSq = Number.MAX_VALUE;
        let ccx = chick.x + chick.width * 0.5;
        let ccy = chick.y + chick.height * 0.5;
        for (let b of this.players) {
          if (b === null || b.health <= 0) { continue; }
          if (chick.owner !== null && !this.canDamage(chick.owner, b)) { continue; }
          let dx = b.bodyCenterX() - ccx;
          let dy = b.bodyCenterY() - ccy;
          let distSq = dx * dx + dy * dy;
          if (distSq < bestSq) {
            bestSq = distSq;
            closest = b;
          }
        }
        chick.target = closest;
        target = closest;
        chick.retargetCooldown = false ? 12 : 6;
      }
      let wasOnGround = chick.onGround;
      if (!followingOwner && target !== null) {
        let ccx = chick.x + chick.width * 0.5;
        let ccy = chick.y + chick.height * 0.5;
        let dx = target.bodyCenterX() - ccx;
        let dy = target.bodyCenterY() - ccy;
        let dir = dx === 0 ? 0 : Math.sign(dx);
        if (chick.roosterSwarm) {
          let desiredVx = clamp(dx * 0.18, -chick.speed, chick.speed);
          let desiredVy = clamp(dy * 0.14, -chick.speed * 0.82, chick.speed * 0.82);
          chick.vx += (desiredVx - chick.vx) * Math.max(chick.accel, 0.42);
          chick.vy += (desiredVy - chick.vy) * 0.34;
          let maxVy = chick.speed * 0.88;
          chick.vy = clamp(chick.vy, -maxVy, maxVy);
          chick.onGround = false;
        } else {
          let desiredVx = dir * chick.speed;
          chick.vx += (desiredVx - chick.vx) * chick.accel;
          if (Math.abs(chick.vx) > chick.speed) { chick.vx = dir * chick.speed; }
          let targetAbove = dy < -30;
          let closePounce = Math.abs(dx) < 140;
          if (wasOnGround && chick.jumpCooldown <= 0 && (targetAbove || closePounce)) {
            chick.vy = -chick.jumpStrength;
            let jumpBoost = chick.variant === 1 ? 1.05 : (chick.variant === 0 ? 0.78 : 0.6);
            chick.vx += dir * chick.speed * jumpBoost;
            if (chick.variant === 1) {
              chick.jumpCooldown = chick.ultimate ? 14 : 20;
            } else { if (chick.variant === 0) {
              chick.jumpCooldown = chick.ultimate ? 22 : 28;
            } else {
              chick.jumpCooldown = chick.ultimate ? 26 : 34;
            } }
            chick.onGround = false;
          }
        }
      } else { if (!followingOwner) {
        chick.vx *= chick.roosterSwarm ? 0.96 : 0.92;
        if (chick.roosterSwarm) {
          chick.vy *= 0.96;
        }
      } }
      let flyingSwarm = chick.roosterSwarm && !followingOwner;
      chick.vy += 0.75 * (flyingSwarm ? 0.08 : 0.8);
      let prevY = chick.y;
      chick.x += chick.vx;
      chick.y += chick.vy;
      let landed = false;
      let bottom = chick.y + chick.height;
      if (!flyingSwarm) {
        if (bottom >= 2400) {
          chick.y = 2400 - chick.height;
          chick.vy = 0;
          landed = true;
        }
        if (!landed && chick.vy >= 0) {
          let prevBottom = prevY + chick.height;
          for (let p of this.platforms) {
            let left = chick.x + chick.width * 0.1;
            let right = chick.x + chick.width * 0.9;
            if (right < p.x || left > p.x + p.w) { continue; }
            if (prevBottom <= p.y && bottom >= p.y) {
              chick.y = p.y - chick.height;
              chick.vy = 0;
              landed = true;
              break;
            }
          }
        }
      }
      chick.onGround = landed;
      if (landed) {
        chick.vx *= 0.85;
      }
      if (!followingOwner && target !== null && chick.attackCooldown <= 0 && (!chick.roosterSwarm || chick.swarmHitsRemaining > 0)) {
        if (chick.owner !== null && !this.canDamage(chick.owner, target)) {
          chick.target = null;
        } else {
          let ccx = chick.x + chick.width * 0.5;
          let ccy = chick.y + chick.height * 0.5;
          let dx = target.bodyCenterX() - ccx;
          let dy = target.bodyCenterY() - ccy;
          let attackRangeSq = chick.roosterSwarm ? 3600 : 2500;
          if (dx * dx + dy * dy < attackRangeSq) {
            let damage = chick.roosterSwarm ? Math.max(1, chick.damage) : chick.damage;
            let dealtDamage = target.receiveExternalDamage(damage, chick.owner, 'chick');
            if (dealtDamage <= 0) {
              chick.attackCooldown = 18;
              continue;
            }
            if (dealtDamage > 0 && chick.owner !== null && !chick.roosterSwarm) {
              chick.owner.gainUltimateFromMinionDamage(dealtDamage);
            }
            if (!chick.roosterSwarm) {
              let ownerTag = chick.owner !== null ? chick.owner.name + "'s " : "";
              this.match.addToKillFeed(ownerTag + "CHICK pecked " + target.name + "! -" + Math.trunc(Math.round(dealtDamage)) + " HP");
            }
            let hitDir = Math.sign(dx);
            if (hitDir === 0.0) { hitDir = chick.vx >= 0.0 ? 1.0 : -1.0; }
            target.vx += hitDir * (chick.roosterSwarm ? 4.6 : (chick.ultimate ? 9 : 7));
            target.vy -= chick.roosterSwarm ? 3.8 : (chick.ultimate ? 8 : 6);
            let particleCount = this.scaledParticleBurstCount(chick.roosterSwarm ? 6 : (chick.ultimate ? 16 : 12));
            let puff = chick.roosterSwarm ? Color.web("#FFF176") : (chick.ultimate ? Color.GOLD : Color.web("#FFD54F"));
            for (let i = 0; i < particleCount; i++) {
              let angle = this.nextParticleRandom() * Math.PI * 2;
              let spd = 4 + this.nextParticleRandom() * 6;
              this.particles.push(new Particle(ccx, ccy, Math.cos(angle) * spd, Math.sin(angle) * spd - 3, puff));
            }
            if (chick.roosterSwarm) {
              chick.swarmHitsRemaining--;
              chick.boostSparkFrames = Math.max(chick.boostSparkFrames, 12);
              chick.attackCooldown = 9;
              if (chick.swarmHitsRemaining <= 0) {
                chick.maxAge = Math.min(chick.maxAge, chick.age + 18);
                chick.attackCooldown = 80;
              }
            } else {
              chick.attackCooldown = chick.ultimate ? 32 : 44;
            }
          }
        }
      }
      if (chick.age > chick.maxAge || chick.x < -600 || chick.x > 6000 + 600 || chick.y > 3000 + 600) {
        it.remove();
      }
    }
    this.updateMockingbirdShadowMinions();
  }
  summonDarkForceWing(owner, variant, count, laneY, fromLeft) {
    if (owner === null || count <= 0) { return; }
    let edge = fromLeft ? this.battlefieldLeftBound() - 160 : this.battlefieldRightBound() + 160;
    let dir = fromLeft ? 1.0 : -1.0;
    for (let i = 0; i < count; i++) {
      let x = edge - dir * i * 96;
      let y = laneY + random() * 180 - 90 + i * 18;
      let crow = new CrowMinion(x, y, null).withVariant(variant);
      crow.owner = owner;
      crow.vx = dir * (2.4 + random() * 1.2);
      crow.vy = -0.8 + random() * 1.6;
      this.crowMinions.push(crow);
    }
  }
  summonNullRockSpecialFlock(owner, ultimate) {
    if (owner === null || owner.health <= 0) { return; }
    this.match.addToKillFeed(owner.name + (ultimate ? " ULT OPENS THE VOID FLOCK!" : " summons the dark flock!"));
    let centerY = owner.y + 40 * owner.sizeMultiplier;
    let highLane = clamp(centerY - 280, 160.0, 2400 - 240.0);
    let midLane = clamp(centerY - 80, 180.0, 2400 - 180.0);
    let lowLane = clamp(centerY + 120, 220.0, 2400 - 140.0);
    let fromLeft = !owner.facingRight;
    this.summonDarkForceWing(owner, CrowMinion.VARIANT_GIANT_CROW, ultimate ? 3 : 2, highLane, fromLeft);
    this.summonDarkForceWing(owner, CrowMinion.VARIANT_RAVEN, ultimate ? 5 : 3, midLane, !fromLeft);
    this.summonDarkForceWing(owner, CrowMinion.VARIANT_VOID_RAVEN, ultimate ? 3 : 2, lowLane, fromLeft);
    if (ultimate) {
      this.summonDarkForceWing(owner, CrowMinion.VARIANT_MURDER_CROW, 4, clamp(centerY + 10, 200.0, 2400 - 160.0), !fromLeft);
    }
  }
  roosterFollowerIndex(chick) {
    let index = 0;
    for (let other of this.chickMinions) {
      if (other === chick) {
        return index;
      }
      if (other.owner === chick.owner && other.followingOwner && other.life > 0) {
        index++;
      }
    }
    return index;
  }
  steerChickTowardOwnerFormation(chick) {
    let owner = chick.owner;
    if (owner === null) {
      return;
    }
    let slot = this.roosterFollowerIndex(chick);
    let ownerScale = owner.sizeMultiplier;
    let side = owner.facingRight ? -1.0 : 1.0;
    let ownerCenterX = owner.x + 40.0 * ownerScale;
    let ownerBottomY = owner.y + 80.0 * ownerScale;
    let homeX = ownerCenterX + side * (52.0 + slot * 25.0) * ownerScale - chick.width * 0.5;
    let homeY = ownerBottomY - chick.height - (slot % 2 === 0 ? 4.0 : 22.0) * ownerScale;
    let dx = homeX - chick.x;
    let dy = homeY - chick.y;
    let dist = Math.hypot(dx, dy);
    if (dist > 620.0) {
      chick.x = homeX;
      chick.y = homeY;
      chick.vx = side * (0.8 + slot * 0.12);
      chick.vy = -2.2;
      chick.onGround = false;
      chick.commandFlashFrames = Math.max(chick.commandFlashFrames, 18);
      for (let i = 0; i < this.scaledParticleBurstCount(10); i++) {
        let angle = this.nextParticleRandom() * Math.PI * 2.0;
        this.particles.push(new Particle(chick.x + chick.width * 0.5, chick.y + chick.height * 0.5, Math.cos(angle) * (2.0 + this.nextParticleRandom() * 4.0), Math.sin(angle) * (2.0 + this.nextParticleRandom() * 4.0) - 2.0, Color.web("#FFF176").deriveColor(0, 1, 1, 0.72)));
      }
      return;
    }
    let desiredVx = clamp(dx * 0.075, -chick.speed * 1.35, chick.speed * 1.35);
    chick.vx += (desiredVx - chick.vx) * Math.max(chick.accel, 0.28);
    if (Math.abs(dx) < 8.0) {
      chick.vx *= 0.72;
    }
    if (dy < -34.0 && chick.onGround && chick.jumpCooldown <= 0) {
      chick.vy = -Math.max(chick.jumpStrength * 0.72, 9.0);
      chick.jumpCooldown = chick.variant === 1 ? 14 : 20;
      chick.onGround = false;
    } else { if (dy < -86.0) {
      chick.vy -= 0.78;
    } else { if (dy > 70.0) {
      chick.vy += 0.18;
    } } }
    chick.age = clamp(chick.maxAge - 240, 0, chick.age);
  }
  updateMockingbirdShadowMinions() {
    for (let it = iter(this.mockingbirdShadowMinions); it.hasNext(); ) {
      let shadow = it.next();
      shadow.age++;
      if (shadow.attackCooldown > 0) { shadow.attackCooldown--; }
      if (shadow.jumpCooldown > 0) { shadow.jumpCooldown--; }
      if (shadow.retargetCooldown > 0) { shadow.retargetCooldown--; }
      if (shadow.hitFlashTimer > 0) { shadow.hitFlashTimer--; }
      if (shadow.spawnFlashFrames > 0) { shadow.spawnFlashFrames--; }
      let owner = shadow.owner;
      if (owner === null || owner.health <= 0 || !shadow.alive()) {
        this.shatterMockingbirdShadow(shadow, false);
        it.remove();
        continue;
      }
      let target = shadow.target;
      if (target === null || target.health <= 0 || !this.canDamage(owner, target) || shadow.retargetCooldown <= 0) {
        target = this.closestShadowTarget(owner, shadow);
        shadow.target = target;
        shadow.retargetCooldown = false ? 14 : 7;
      }
      let speed = shadow.speed();
      if (target !== null) {
        let dx = target.bodyCenterX() - shadow.bodyCenterX();
        let dy = target.bodyCenterY() - shadow.bodyCenterY();
        if (Math.abs(dx) > 2.0) {
          shadow.facingRight = dx > 0.0;
        }
        let desiredVx = clamp(dx * 0.075, -speed, speed);
        let desiredVy = clamp(dy * 0.052, -speed * 0.72, speed * 0.72);
        shadow.vx += (desiredVx - shadow.vx) * 0.2;
        shadow.vy += (desiredVy - shadow.vy) * 0.16;
        if (shadow.onGround && shadow.jumpCooldown <= 0 && (dy < -42.0 || Math.abs(dx) < 120.0)) {
          shadow.vy = -Math.max(9.4, profileFor(shadow.copiedType).jump * 0.54);
          shadow.vx += Math.sign(dx === 0.0 ? (shadow.facingRight ? 1.0 : -1.0) : dx) * speed * 0.36;
          shadow.onGround = false;
          shadow.jumpCooldown = 24;
        }
      } else {
        shadow.vx *= 0.94;
        shadow.vy *= 0.96;
      }
      shadow.vy += 0.75 * 0.26;
      shadow.vx = clamp(shadow.vx, -speed * 1.15, speed * 1.15);
      shadow.vy = clamp(shadow.vy, -speed * 0.96, speed * 0.96);
      let prevY = shadow.y;
      shadow.x += shadow.vx;
      shadow.y += shadow.vy;
      let landed = false;
      let bottom = shadow.y + shadow.bodyHeight();
      if (bottom >= 2400) {
        shadow.y = 2400 - shadow.bodyHeight();
        shadow.vy = 0.0;
        landed = true;
      }
      if (!landed && shadow.vy >= 0.0) {
        let prevBottom = prevY + shadow.bodyHeight();
        for (let p of this.platforms) {
          let left = shadow.x + shadow.bodyWidth() * 0.12;
          let right = shadow.x + shadow.bodyWidth() * 0.88;
          if (right < p.x || left > p.x + p.w) { continue; }
          if (prevBottom <= p.y && bottom >= p.y) {
            shadow.y = p.y - shadow.bodyHeight();
            shadow.vy = 0.0;
            landed = true;
            break;
          }
        }
      }
      shadow.onGround = landed;
      if (landed) {
        shadow.vx *= 0.84;
      }
      if (target !== null && shadow.attackCooldown <= 0 && this.canDamage(owner, target)) {
        this.tryMockingbirdShadowAttack(shadow, target);
      }
      if (shadow.age > MockingbirdShadowMinion.MAX_AGE || shadow.x < -700.0 || shadow.x > 6000 + 700.0 || shadow.y > 3000 + 800.0 || shadow.y < -900.0) {
        this.shatterMockingbirdShadow(shadow, false);
        it.remove();
      }
    }
  }
  closestShadowTarget(owner, shadow) {
    let closest = null;
    let bestSq = Number.MAX_VALUE;
    for (let bird of this.players) {
      if (bird === null || bird.health <= 0 || !this.canDamage(owner, bird)) {
        continue;
      }
      let dx = bird.bodyCenterX() - shadow.bodyCenterX();
      let dy = bird.bodyCenterY() - shadow.bodyCenterY();
      let distSq = dx * dx + dy * dy;
      if (distSq < bestSq) {
        bestSq = distSq;
        closest = bird;
      }
    }
    return closest;
  }
  tryMockingbirdShadowAttack(shadow, target) {
    let owner = shadow.owner;
    if (owner === null || target === null || !this.canDamage(owner, target)) {
      return;
    }
    let dx = target.bodyCenterX() - shadow.bodyCenterX();
    let dy = target.bodyCenterY() - shadow.bodyCenterY();
    let attackReachX = 60.0 * shadow.sizeMultiplier() + target.combatHalfWidth();
    let attackReachY = 52.0 * shadow.sizeMultiplier() + target.combatHalfHeight();
    if (Math.abs(dx) > attackReachX || Math.abs(dy) > attackReachY) {
      return;
    }
    let oldHealth = target.health;
    let damage = shadow.contactDamage();
    let dealt = target.receiveExternalDamage(damage, shadow.owner, 'shadow');
    if (dealt <= 0.0) {
      shadow.attackCooldown = 24;
      return;
    }
    let shownDamage = Math.trunc(Math.round(dealt));
    let ownerIndex = owner.playerIndex;
    if (ownerIndex >= 0 && ownerIndex < this.damageDealt.length) {
      this.damageDealt[ownerIndex] += shownDamage;
    }
    let moveName = MockingbirdSpecials.SHADOW_COURT_MOVE;
    let isKill = this.usesHealthDepletionKos() && target.health <= 0 && oldHealth > 0;
    if (isKill && ownerIndex >= 0 && ownerIndex < this.eliminations.length) {
      this.eliminations[ownerIndex]++;
    }
    let hitDir = Math.sign(dx);
    if (hitDir === 0.0) { hitDir = shadow.facingRight ? 1.0 : -1.0; }
    target.vx += hitDir * (5.8 + profileFor(shadow.copiedType).power * 0.16);
    target.vy -= 4.8 + profileFor(shadow.copiedType).jump * 0.07;
    target.applyStun(8);
    shadow.vx -= hitDir * 2.2;
    shadow.vy = Math.min(shadow.vy, -3.2);
    shadow.attackCooldown = 58;
    shadow.hitFlashTimer = Math.max(shadow.hitFlashTimer, 6);
    this.match.sounds.impact(target.vx, target.vy, dealt, isKill);
    this.match.addToKillFeed(owner.shortName() + "'s " + profileFor(shadow.copiedType).name + " shadow mauled " + target.name + "! -" + shownDamage + " HP");
    let particleCount = this.scaledParticleBurstCount(18);
    for (let i = 0; i < particleCount; i++) {
      let angle = this.nextParticleRandom() * Math.PI * 2.0;
      let speed = 3.4 + this.nextParticleRandom() * 8.6;
      this.particles.push(new Particle(shadow.bodyCenterX(), shadow.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed - 3.0, (i % 3 === 0 ? Color.web("#EC407A") : Color.BLACK).deriveColor(0, 1, 1, 0.82)));
    }
  }
  shatterMockingbirdShadow(shadow, loud) {
    if (shadow === null) { return; }
    let particleCount = this.scaledParticleBurstCount(loud ? 32 : 14);
    for (let i = 0; i < particleCount; i++) {
      let angle = this.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.8 + this.nextParticleRandom() * (loud ? 10.5 : 6.2);
      this.particles.push(new Particle(shadow.bodyCenterX(), shadow.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed - 2.4, (this.nextParticleRandom() < 0.45 ? Color.web("#EC407A") : Color.BLACK).deriveColor(0, 1, 1, 0.72)));
    }
  }
  updateAnchoredCrowMinion(c) {
    if (c.anchorGuardFrames > 0) {
      c.anchorGuardFrames--;
    }
    if (c.anchorGuardFrames <= 0) {
      return true;
    }
    let closest = c.target;
    if (!this.isValidAnchoredCrowTarget(c, closest)) {
      closest = null;
    }
    if (closest === null || c.retargetCooldown <= 0) {
      let bestSq = Number.MAX_VALUE;
      for (let b of this.players) {
        if (!this.isValidAnchoredCrowTarget(c, b)) { continue; }
        let dx = b.bodyCenterX() - c.x;
        let dy = b.bodyCenterY() - c.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < bestSq) {
          bestSq = distSq;
          closest = b;
        }
      }
      c.target = closest;
      c.retargetCooldown = false ? 12 : 6;
    }
    let targetX = 0;
    let targetY = 0;
    if (closest !== null) {
      targetX = closest.bodyCenterX();
      targetY = closest.bodyCenterY();
    } else {
      let orbit = c.anchorOrbitOffset + c.age * 0.055;
      targetX = c.anchorX + Math.cos(orbit) * c.anchorRadius * 0.54;
      targetY = c.anchorY + Math.sin(orbit) * c.anchorRadius * 0.34;
    }
    let dx = targetX - c.x;
    let dy = targetY - c.y;
    let dist = Math.hypot(dx, dy);
    if (dist > 0.001) {
      let accel = closest === null ? 0.13 : 0.2;
      c.vx += dx / dist * accel;
      c.vy += dy / dist * accel;
    }
    let anchorDx = c.x - c.anchorX;
    let anchorDy = c.y - c.anchorY;
    let anchorDist = Math.hypot(anchorDx, anchorDy);
    if (anchorDist > c.anchorRadius * 0.72) {
      c.vx -= anchorDx / Math.max(1.0, anchorDist) * 0.24;
      c.vy -= anchorDy / Math.max(1.0, anchorDist) * 0.24;
    }
    let maxSpeed = closest === null ? 2.25 : 3.05;
    let speedSq = c.vx * c.vx + c.vy * c.vy;
    if (speedSq > maxSpeed * maxSpeed) {
      let speedNow = Math.sqrt(speedSq);
      c.vx = c.vx / speedNow * maxSpeed;
      c.vy = c.vy / speedNow * maxSpeed;
    }
    c.x += c.vx;
    c.y += c.vy;
    anchorDx = c.x - c.anchorX;
    anchorDy = c.y - c.anchorY;
    anchorDist = Math.hypot(anchorDx, anchorDy);
    if (anchorDist > c.anchorRadius) {
      c.x = c.anchorX + anchorDx / anchorDist * c.anchorRadius;
      c.y = c.anchorY + anchorDy / anchorDist * c.anchorRadius;
      c.vx *= 0.42;
      c.vy *= 0.42;
    }
    if (this.isValidAnchoredCrowTarget(c, closest)) {
      let hitDx = closest.bodyCenterX() - c.x;
      let hitDy = closest.bodyCenterY() - c.y;
      if (Math.hypot(hitDx, hitDy) < 48.0) {
        let oldHealth = closest.health;
        let dealtDamage = closest.receiveOwnedMinionDamage(c.contactDamage(), c.owner);
        if (dealtDamage <= 0) {
          return true;
        }
        let shownDamage = Math.trunc(Math.round(dealtDamage));
        this.match.addToKillFeed(c.displayName() + " guards the bone from " + closest.name + "! -" + shownDamage + " HP");
        let hitDirection = Math.sign(hitDx === 0.0 ? c.vx : hitDx);
        if (hitDirection === 0.0) {
          hitDirection = closest.facingRight ? -1.0 : 1.0;
        }
        this.recordTrainingVultureCrowHit(c.owner, closest);
        let launchMultiplier = c.contactLaunchMultiplier();
        closest.vx += (hitDirection * 5.4 + c.vx * 0.25) * launchMultiplier;
        closest.vy -= 3.6 * launchMultiplier;
        this.recordOwnedCrowImpact(c, closest, oldHealth, dealtDamage);
        let particleCount = this.scaledParticleBurstCount(16);
        for (let i = 0; i < particleCount; i++) {
          let angle = this.nextParticleRandom() * Math.PI * 2;
          let spd = 4 + this.nextParticleRandom() * 12;
          this.particles.push(new Particle(c.x, c.y, Math.cos(angle) * spd, Math.sin(angle) * spd - 5, Color.DARKRED.deriveColor(0, 1, 1, 0.86)));
        }
        return true;
      }
    }
    return c.x < -1500 || c.x > 6000 + 1500 || c.y < -1500 || c.y > 3000 + 1500;
  }
  recordOwnedCrowImpact(crow, target, oldHealth, dealtDamage) {
    let owner = crow === null ? null : crow.owner;
    if (owner === null || target === null || dealtDamage <= 0.0) {
      return;
    }
    let ownerIndex = owner.playerIndex;
    if (ownerIndex < 0 || ownerIndex >= this.damageDealt.length) {
      return;
    }
    let shownDamage = Math.max(1, Math.trunc(Math.round(dealtDamage)));
    this.damageDealt[ownerIndex] += shownDamage;
    this.specialHits[ownerIndex]++;
    this.specialDamageDealt[ownerIndex] += shownDamage;
    owner.confirmSpecialHit(shownDamage, Color.web("#B71C1C"));
    let moveName = crow.displayName();
    this.recordTelemetryMoveImpact(owner, moveName, shownDamage, true);
    let isKill = this.usesHealthDepletionKos() && oldHealth > 0.0 && target.health <= 0.0;
    this.match.sounds.impact(target.vx, target.vy, dealtDamage, isKill);
    if (isKill) {
      this.eliminations[ownerIndex]++;
    }
  }
  isValidAnchoredCrowTarget(c, b) {
    if (b === null || b.health <= 0) { return false; }
    if (c.owner !== null && !this.canDamage(c.owner, b)) { return false; }
    let dx = b.bodyCenterX() - c.anchorX;
    let dy = b.bodyCenterY() - c.anchorY;
    let allowed = c.anchorRadius + 40.0 * Math.max(0.75, b.sizeMultiplier);
    return dx * dx + dy * dy <= allowed * allowed;
  }
}

export class TitmouseMobbingNode {
  x = 0;
  y = 0;
  target = null;
  constructor(x, y, target){Object.assign(this,{x, y, target});}
}

export class TitmouseSeedStash {
  x = 0;
  y = 0;
  ultimate = false;
  lifeFrames = 0;
  ageFrames = 0;
  constructor(x, y, ultimate) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.lifeFrames = ultimate ? Bird.TITMOUSE_STASH_LIFE_FRAMES + 180 : Bird.TITMOUSE_STASH_LIFE_FRAMES;
  }
}

export class TitmouseSpecials {
  static use(bird, ultimate) {
    if (ultimate) {
      TitmouseSpecials.ultimate(bird);
      return;
    }
    switch (bird.selectTitmouseSpecialVariant()) {
      case 'NEUTRAL': {
        TitmouseSpecials.neutral(bird, false);
        break;
      }
      case 'SIDE': {
        TitmouseSpecials.side(bird);
        break;
      }
      case 'UP': {
        TitmouseSpecials.up(bird);
        break;
      }
      case 'DOWN': {
        TitmouseSpecials.down(bird);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    bird.titmouseScoldTimer = ultimate ? Bird.TITMOUSE_SCOLD_ACTIVE_FRAMES + 4 : Bird.TITMOUSE_SCOLD_ACTIVE_FRAMES;
    bird.titmouseScoldReuseTimer = ultimate ? 10 : Bird.TITMOUSE_SCOLD_REUSE_FRAMES;
    bird.titmouseScoldUltimate = ultimate;
    Arrays.fill(bird.titmouseScoldHit, false);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.titmouseScoldTimer + 3));
    bird.vx *= bird.isOnGround() ? 0.55 : 0.72;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " raised a golden Scold Chorus!");
    }
    TitmouseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY() - 8.0 * bird.sizeMultiplier, ultimate ? 28 : 18, ultimate ? Color.GOLD : Color.web("#CFD8DC"));
  }
  static side(bird) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.titmouseBarkskipDirection = dir;
    bird.titmouseBarkskipUltimate = false;
    bird.titmouseBarkskipTimer = Bird.TITMOUSE_BARKSKIP_FRAMES;
    bird.titmouseBarkskipReuseTimer = Bird.TITMOUSE_BARKSKIP_REUSE_FRAMES;
    Arrays.fill(bird.titmouseBarkskipHit, false);
    let stash = TitmouseSpecials.preferredRouteStash(bird, dir, 230.0 * bird.sizeMultiplier);
    bird.titmouseBarkskipRebounded = stash !== null;
    if (stash !== null) {
      bird.x = stash.x - bird.bodyWidth() * 0.5;
      bird.y = stash.y - bird.bodyHeight();
      bird.vy = Math.min(bird.vy, -8.0);
      TitmouseSpecials.emitBurst(bird, stash.x, stash.y - 14.0, 16, Color.web("#90CAF9"));
    } else {
      bird.vy *= 0.22;
    }
    bird.vx = dir * (bird.titmouseBarkskipRebounded ? 33.0 : 28.0);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.titmouseBarkskipTimer + 2));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
  }
  static up(bird) {
    if (bird.titmouseVaultUsed) {
      return;
    }
    bird.titmouseVaultUsed = true;
    bird.titmouseVaultUltimate = false;
    bird.titmouseVaultTimer = Bird.TITMOUSE_VAULT_FRAMES;
    bird.titmouseVaultReuseTimer = Bird.TITMOUSE_VAULT_REUSE_FRAMES;
    bird.titmouseVaultBoosted = TitmouseSpecials.nearestStash(bird, 150.0 * bird.sizeMultiplier) !== null;
    Arrays.fill(bird.titmouseVaultHit, false);
    bird.canDoubleJump = true;
    bird.vx *= 0.24;
    bird.vy = Math.min(bird.vy, -(bird.titmouseVaultBoosted ? 30.0 : 24.0));
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.titmouseVaultTimer));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    TitmouseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 6.0 * bird.sizeMultiplier, bird.titmouseVaultBoosted ? 28 : 20, Color.web("#B0BEC5"));
  }
  static down(bird) {
    bird.titmouseStashCharging = true;
    bird.titmouseStashHoldFrames = 0;
    bird.titmouseStashUltimate = false;
    bird.titmouseStashReuseTimer = Bird.TITMOUSE_STASH_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.TITMOUSE_STASH_HOLD_FRAMES + 4));
  }
  static placeSeedStash(bird, ultimate) {
    while (bird.titmouseSeedStashes.length >= Bird.TITMOUSE_MAX_STASHES) {
      bird.titmouseSeedStashes.shift();
    }
    let stashX = bird.bodyCenterX();
    let stashY = TitmouseSpecials.stashSurfaceY(bird, stashX);
    bird.titmouseSeedStashes.push(new TitmouseSeedStash(stashX, stashY, ultimate));
    TitmouseSpecials.emitBurst(bird, stashX, stashY - 10.0, ultimate ? 20 : 14, ultimate ? Color.GOLD : Color.web("#A1887F"));
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " planted a golden Seed Stash!");
    }
  }
  static ultimate(bird) {
    bird.titmouseMobbingNodes.splice(0);
    let remaining = List.copyOf(bird.titmouseSeedStashes);
    let routeX = bird.bodyCenterX();
    let routeY = bird.bodyCenterY();
    while (!(remaining.length === 0)) {
      let next = null;
      let nextDist = Number.MAX_VALUE;
      for (let stash of remaining) {
        let dist = Math.hypot(stash.x - routeX, stash.y - routeY);
        if (dist < nextDist) {
          nextDist = dist;
          next = stash;
        }
      }
      if (next === null) { break; }
      bird.titmouseMobbingNodes.push(new TitmouseMobbingNode(next.x, next.y - bird.bodyHeight(), null));
      routeX = next.x;
      routeY = next.y - bird.bodyHeight();
      remove(remaining, next);
    }
    let target = TitmouseSpecials.nearestMarkedTarget(bird);
    if (target === null) {
      target = TitmouseSpecials.nearestDamageableTarget(bird);
    }
    if (target === null && (bird.titmouseMobbingNodes.length === 0)) {
      TitmouseSpecials.neutral(bird, true);
      return;
    }
    if (target !== null) {
      bird.titmouseMobbingNodes.push(new TitmouseMobbingNode(target.bodyCenterX(), target.bodyCenterY(), target));
    }
    bird.titmouseMobbingTimer = Bird.TITMOUSE_MOBBING_STEP_FRAMES;
    bird.titmouseMobbingNodeIndex = 0;
    bird.isZipping = true;
    bird.zipTimer = bird.titmouseMobbingTimer;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.TITMOUSE_MOBBING_STEP_FRAMES * bird.titmouseMobbingNodes.length + 6));
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.powerMultiplier = Math.max(bird.powerMultiplier, bird.basePowerMultiplier * 1.22);
    bird.rageTimer = Math.max(bird.rageTimer, 150);
    bird.game.match.addToKillFeed(bird.shortName() + " launched MOBBING RUN!");
  }
  static stashSurfaceY(bird, stashX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 20.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (stashX < p.x - 20.0 || stashX > p.x + p.w + 20.0) { continue; }
      if (p.y < sourceY - 16.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static nearestStash(bird, maxDistance) {
    let best = null;
    let bestDistance = maxDistance;
    for (let stash of bird.titmouseSeedStashes) {
      let dist = Math.hypot(stash.x - bird.bodyCenterX(), stash.y - bird.bodyBottomY());
      if (dist <= bestDistance) {
        bestDistance = dist;
        best = stash;
      }
    }
    return best;
  }
  static preferredRouteStash(bird, dir, maxDistance) {
    let best = null;
    let bestScore = Infinity;
    let centerX = bird.bodyCenterX();
    let feetY = bird.bodyBottomY();
    for (let stash of bird.titmouseSeedStashes) {
      let dx = stash.x - centerX;
      let dy = stash.y - feetY;
      let dist = Math.hypot(dx, dy);
      if (dist > maxDistance) { continue; }
      let forward = dx * dir;
      let score = dist - Math.max(0.0, forward) * 0.28 + Math.max(0.0, -forward) * 0.42;
      if (score < bestScore) {
        bestScore = score;
        best = stash;
      }
    }
    return best !== null ? best : TitmouseSpecials.nearestStash(bird, maxDistance);
  }
  static nearestMarkedTarget(bird) {
    let best = null;
    let bestDist = Number.MAX_VALUE;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other) || !other.isTitmouseMarkedBy(bird)) { continue; }
      let dist = bird.combatDistanceTo(other);
      if (dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
    return best;
  }
  static nearestDamageableTarget(bird) {
    let best = null;
    let bestDist = Number.MAX_VALUE;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dist = bird.combatDistanceTo(other);
      if (dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
    return best;
  }
  static detonateSeedStashes(bird, ultimate) {
    if ((bird.titmouseSeedStashes.length === 0)) {
      return;
    }
    let hitAny = false;
    for (let stash of bird.titmouseSeedStashes) {
      let radius = (ultimate || stash.ultimate ? 112.0 : 92.0) * bird.sizeMultiplier;
      for (let other of bird.game.players) {
        if (!bird.canDamageTarget(other)) { continue; }
        let dx = other.bodyCenterX() - stash.x;
        let dy = other.bodyCenterY() - (stash.y - 18.0 * bird.sizeMultiplier);
        if (Math.hypot(dx, dy) > radius + other.combatRadius()) { continue; }
        let marked = other.isTitmouseMarkedBy(bird);
        let dmg = (ultimate || stash.ultimate ? 12 : 8) + (marked ? 4 : 0);
        let oldHealth = other.health;
        let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
        if (dealt <= 0) { continue; }
        hitAny = true;
        bird.game.damageDealt[bird.playerIndex] += dealt;
        bird.confirmSpecialHit(dealt, ultimate || stash.ultimate ? Color.GOLD : Color.web("#BCAAA4"));
        if (other.health <= 0 && oldHealth > 0) {
          bird.game.eliminations[bird.playerIndex]++;
        }
        let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
        other.vx += dir * ((ultimate || stash.ultimate ? 14.0 : 10.0) + (marked ? 3.0 : 0.0));
        other.vy -= (ultimate || stash.ultimate ? 11.0 : 8.0) + (marked ? 2.5 : 0.0);
        if (marked) {
          other.applyStun(ultimate || stash.ultimate ? 14 : 9);
          TitmouseSpecials.emitBurst(bird, other.bodyCenterX(), other.bodyCenterY(), ultimate || stash.ultimate ? 18 : 12, ultimate || stash.ultimate ? Color.GOLD : Color.web("#64B5F6"));
        }
      }
      TitmouseSpecials.emitBurst(bird, stash.x, stash.y - 12.0, ultimate || stash.ultimate ? 34 : 24, ultimate || stash.ultimate ? Color.GOLD : Color.web("#BCAAA4"));
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 10 : 6);
    bird.game.recordTrainingTitmouseStashDetonation(bird, hitAny);
    bird.titmouseSeedStashes.splice(0);
  }
  static emitBurst(bird, originX, originY, count, color) {
    for (let i = 0; i < bird.scaledParticleCount(count); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 1.8 + bird.game.nextParticleRandom() * 4.8;
      bird.game.particles.push(new Particle(originX, originY, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.5, color.deriveColor(0, 1, 1, 0.78)));
    }
  }
  static handleState(bird) {
    if (bird.type !== 'TITMOUSE' && !bird.mockingbirdCopiedNeutralFrom('TITMOUSE')) {
      return;
    }
    TitmouseSpecials.handleScoldChorus(bird);
    TitmouseSpecials.handleBarkskip(bird);
    TitmouseSpecials.handleTuftVault(bird);
    TitmouseSpecials.handleSeedStashCharge(bird);
    TitmouseSpecials.handleMobbingRun(bird);
  }
  static handleScoldChorus(bird) {
    if (bird.titmouseScoldTimer <= 0) {
      return;
    }
    let radius = (bird.titmouseScoldUltimate ? 152.0 : 124.0) * bird.sizeMultiplier;
    let verticalRadius = radius * 0.72;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 8.0 * bird.sizeMultiplier;
    if ((bird.titmouseScoldTimer & 2) === 0) {
      TitmouseSpecials.emitBurst(bird, centerX, centerY, bird.titmouseScoldUltimate ? 4 : 3, bird.titmouseScoldUltimate ? Color.GOLD : Color.web("#ECEFF1"));
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.titmouseScoldHit.length) { continue; }
      if (bird.titmouseScoldHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let normalized = Math.hypot(dx / Math.max(1.0, radius), dy / Math.max(1.0, verticalRadius));
      if (normalized > 1.0 + other.combatRadius() / Math.max(radius, verticalRadius)) { continue; }
      bird.titmouseScoldHit[other.playerIndex] = true;
      let dmg = bird.titmouseScoldUltimate ? 8 : 5;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      bird.confirmSpecialHit(dealt, bird.titmouseScoldUltimate ? Color.GOLD : Color.web("#CFD8DC"));
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      other.applyTitmouseMark(bird, bird.titmouseScoldUltimate);
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (bird.titmouseScoldUltimate ? 7.5 : 5.6);
      other.vy -= bird.titmouseScoldUltimate ? 5.8 : 4.2;
    }
  }
  static handleBarkskip(bird) {
    if (bird.titmouseBarkskipTimer <= 0) {
      return;
    }
    let dir = bird.titmouseBarkskipDirection === 0 ? bird.facingDirection() : bird.titmouseBarkskipDirection;
    bird.facingRight = dir > 0;
    let alreadyConnected = TitmouseSpecials.hasRegisteredHit(bird.titmouseBarkskipHit);
    let committedSpeed = bird.titmouseBarkskipRebounded ? (bird.titmouseBarkskipUltimate ? 39.0 : 33.0) : (bird.titmouseBarkskipUltimate ? 34.0 : 28.0);
    let activeSpeed = alreadyConnected ? Math.min(committedSpeed, Bird.TITMOUSE_BARKSKIP_HIT_SPEED) : Math.max(Math.abs(bird.vx), committedSpeed);
    bird.vx = dir * activeSpeed;
    bird.vy *= 0.82;
    if ((bird.titmouseBarkskipTimer & 1) === 0) {
      TitmouseSpecials.emitBurst(bird, bird.bodyCenterX() - dir * 28.0 * bird.sizeMultiplier, bird.bodyCenterY(), bird.titmouseBarkskipUltimate ? 4 : 3, bird.titmouseBarkskipUltimate ? Color.GOLD : Color.web("#90CAF9"));
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.titmouseBarkskipHit.length) { continue; }
      if (bird.titmouseBarkskipHit[other.playerIndex]) { continue; }
      let forward = (other.bodyCenterX() - bird.bodyCenterX()) * dir;
      if (forward < -other.combatHalfWidth() * 0.25) { continue; }
      if (forward > (bird.titmouseBarkskipRebounded ? 116.0 : 96.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - bird.bodyCenterY()) > 68.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      let firstConfirmedHit = !TitmouseSpecials.hasRegisteredHit(bird.titmouseBarkskipHit);
      bird.titmouseBarkskipHit[other.playerIndex] = true;
      let marked = other.isTitmouseMarkedBy(bird);
      let dmg = bird.titmouseBarkskipUltimate ? (marked ? 16 : 12) : (marked ? 12 : 8);
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      bird.confirmSpecialHit(dealt, bird.titmouseBarkskipUltimate ? Color.GOLD : Color.web("#90CAF9"));
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      other.vx += dir * (marked ? (bird.titmouseBarkskipUltimate ? 20.0 : 16.0) : (bird.titmouseBarkskipUltimate ? 16.0 : 12.0));
      other.vy -= marked ? (bird.titmouseBarkskipUltimate ? 12.0 : 9.0) : (bird.titmouseBarkskipUltimate ? 9.0 : 6.5);
      if (firstConfirmedHit) {
        bird.titmouseBarkskipTimer = Math.min(bird.titmouseBarkskipTimer, Bird.TITMOUSE_BARKSKIP_HIT_RECOVERY_FRAMES);
        bird.vx = dir * Bird.TITMOUSE_BARKSKIP_HIT_SPEED;
        bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, marked ? 5 : 3);
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, marked ? 8 : 5);
      }
      if (marked) {
        TitmouseSpecials.confirmMarkedRouteHit(bird, other);
      }
      if (marked && bird.titmouseBarkskipRebounded) {
        bird.canDoubleJump = true;
        bird.vy = Math.min(bird.vy, bird.titmouseBarkskipUltimate ? -13.0 : -10.0);
        bird.titmouseVaultUsed = false;
        TitmouseSpecials.emitBurst(bird, other.bodyCenterX(), other.bodyCenterY(), bird.titmouseBarkskipUltimate ? 24 : 16, bird.titmouseBarkskipUltimate ? Color.GOLD : Color.web("#4FC3F7"));
      }
    }
  }
  static handleTuftVault(bird) {
    if (bird.titmouseVaultTimer <= 0) {
      return;
    }
    if ((bird.titmouseVaultTimer & 2) === 0) {
      TitmouseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY() + 18.0 * bird.sizeMultiplier, bird.titmouseVaultUltimate ? 4 : 3, bird.titmouseVaultUltimate ? Color.GOLD : Color.web("#CFD8DC"));
    }
    let radius = (bird.titmouseVaultBoosted ? 88.0 : 72.0) * bird.sizeMultiplier;
    let verticalReach = (bird.titmouseVaultBoosted ? 94.0 : 78.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.titmouseVaultHit.length) { continue; }
      if (bird.titmouseVaultHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      if (Math.abs(dx) > radius + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > verticalReach + other.combatHalfHeight()) { continue; }
      bird.titmouseVaultHit[other.playerIndex] = true;
      let marked = other.isTitmouseMarkedBy(bird);
      let dmg = (bird.titmouseVaultUltimate ? (bird.titmouseVaultBoosted ? 15 : 12) : (bird.titmouseVaultBoosted ? 11 : 8)) + (marked ? 3 : 0);
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      bird.confirmSpecialHit(dealt, bird.titmouseVaultUltimate ? Color.GOLD : Color.web("#CFD8DC"));
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (bird.titmouseVaultBoosted ? (bird.titmouseVaultUltimate ? 13.0 : 10.0) : (bird.titmouseVaultUltimate ? 10.0 : 7.5)) + dir * (marked ? 2.0 : 0.0);
      other.vy -= (bird.titmouseVaultBoosted ? (bird.titmouseVaultUltimate ? 15.0 : 12.0) : (bird.titmouseVaultUltimate ? 12.0 : 9.0)) + (marked ? 2.0 : 0.0);
      if (marked) {
        TitmouseSpecials.confirmMarkedRouteHit(bird, other);
      }
    }
  }
  static hasRegisteredHit(hitFlags) {
    for (let hit of hitFlags) {
      if (hit) {
        return true;
      }
    }
    return false;
  }
  static confirmMarkedRouteHit(bird, target) {
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 5);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 8);
    TitmouseSpecials.emitBurst(bird, target.bodyCenterX(), target.bodyCenterY(), 16, Color.web("#4FC3F7"));
  }
  static handleSeedStashCharge(bird) {
    if (!bird.titmouseStashCharging) {
      return;
    }
    let stillHolding = bird.specialHeld() && bird.blockPressed();
    if (stillHolding && bird.titmouseStashHoldFrames < Bird.TITMOUSE_STASH_HOLD_FRAMES) {
      bird.titmouseStashHoldFrames++;
      bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 4));
      bird.vx *= bird.isOnGround() ? 0.56 : 0.78;
      if ((bird.titmouseStashHoldFrames & 3) === 0) {
        TitmouseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 10.0 * bird.sizeMultiplier, 3, bird.titmouseStashUltimate ? Color.GOLD : Color.web("#BCAAA4"));
      }
      if (bird.titmouseStashHoldFrames < Bird.TITMOUSE_STASH_HOLD_FRAMES) {
        return;
      }
    }
    if (bird.titmouseStashHoldFrames >= Bird.TITMOUSE_STASH_HOLD_FRAMES && !(bird.titmouseSeedStashes.length === 0)) {
      TitmouseSpecials.detonateSeedStashes(bird, bird.titmouseStashUltimate);
    } else {
      TitmouseSpecials.placeSeedStash(bird, bird.titmouseStashUltimate);
    }
    bird.titmouseStashCharging = false;
    bird.titmouseStashHoldFrames = 0;
    bird.titmouseStashUltimate = false;
  }
  static handleMobbingRun(bird) {
    if ((bird.titmouseMobbingNodes.length === 0)) {
      if (bird.titmouseMobbingTimer <= 0) {
        bird.isZipping = false;
        bird.zipTimer = 0;
      }
      return;
    }
    if (bird.titmouseMobbingNodeIndex >= bird.titmouseMobbingNodes.length) {
      bird.titmouseMobbingNodes.splice(0);
      bird.titmouseMobbingTimer = 0;
      bird.isZipping = false;
      bird.zipTimer = 0;
      return;
    }
    let node = bird.titmouseMobbingNodes[bird.titmouseMobbingNodeIndex];
    let targetX = node.target !== null ? node.target.bodyCenterX() - bird.bodyWidth() * 0.5 : node.x - bird.bodyWidth() * 0.5;
    let targetY = node.target !== null ? node.target.bodyCenterY() - bird.bodyHeight() * 0.5 : node.y;
    bird.zipTargetX = targetX;
    bird.zipTargetY = targetY;
    bird.zipTimer = bird.titmouseMobbingTimer;
    let dx = targetX - bird.x;
    let dy = targetY - bird.y;
    bird.x += dx * 0.58;
    bird.y += dy * 0.58;
    bird.vx = 0.0;
    bird.vy = 0.0;
    TitmouseSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), 5, Color.GOLD);
    if (bird.titmouseMobbingTimer > 0) {
      return;
    }
    bird.x = targetX;
    bird.y = targetY;
    if (node.target !== null && bird.canDamageTarget(node.target)) {
      TitmouseSpecials.applyMobbingImpact(bird, node.target);
    }
    bird.titmouseMobbingNodeIndex++;
    if (bird.titmouseMobbingNodeIndex < bird.titmouseMobbingNodes.length) {
      bird.titmouseMobbingTimer = Bird.TITMOUSE_MOBBING_STEP_FRAMES;
    } else {
      bird.titmouseMobbingNodes.splice(0);
      bird.titmouseMobbingTimer = 0;
      bird.isZipping = false;
      bird.zipTimer = 0;
      bird.titmouseSeedStashes.splice(0);
    }
  }
  static applyMobbingImpact(bird, target) {
    let marked = target.isTitmouseMarkedBy(bird);
    let dmg = marked ? 28 : 22;
    let oldHealth = target.health;
    let dealt = Math.trunc(bird.applyDamageTo(target, dmg));
    if (dealt <= 0) {
      return;
    }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    bird.confirmSpecialHit(dealt, Color.GOLD);
    if (target.health <= 0 && oldHealth > 0) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    let dir = Math.sign(target.bodyCenterX() - bird.bodyCenterX());
    if (dir === 0.0) {
      dir = bird.facingDirection();
    }
    target.vx += dir * (marked ? 28.0 : 24.0);
    target.vy -= marked ? 20.0 : 17.0;
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 10);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 22);
    TitmouseSpecials.emitBurst(bird, target.bodyCenterX(), target.bodyCenterY(), 48, Color.GOLD);
  }
  static handleSeedStashes(bird) {
    if ((bird.titmouseSeedStashes.length === 0)) {
      return;
    }
    for (let it = iter(bird.titmouseSeedStashes); it.hasNext(); ) {
      let stash = it.next();
      stash.ageFrames++;
      stash.lifeFrames--;
      if (stash.lifeFrames <= 0 || bird.health <= 0) {
        it.remove();
        continue;
      }
      if ((stash.ageFrames & 15) === 0) {
        bird.game.particles.push(new Particle(stash.x + (bird.game.nextParticleRandom() - 0.5) * 28.0, stash.y - 8.0, (bird.game.nextParticleRandom() - 0.5) * 0.9, -0.4 - bird.game.nextParticleRandom() * 1.1, (stash.ultimate ? Color.GOLD : Color.web("#BCAAA4")).deriveColor(0, 1, 1, 0.56)));
      }
    }
  }
  static active(bird) {
    return bird.titmouseScoldTimer > 0 || bird.titmouseBarkskipTimer > 0 || bird.titmouseVaultTimer > 0 || bird.titmouseStashCharging || bird.titmouseMobbingTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.titmouseScoldReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.titmouseBarkskipReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.titmouseVaultUsed && bird.titmouseVaultReuseTimer <= 0;
      }
      case 'DOWN': {
        return bird.titmouseStashReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectTitmouseSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectTitmouseSpecialVariant();
    let shieldConversion = TitmouseSpecials.canConvertShieldIntoDown(bird);
    return bird.type === 'TITMOUSE' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !TitmouseSpecials.active(bird) && TitmouseSpecials.ready(bird, variant);
  }
  static reset(bird, clearObjects) {
    bird.titmouseScoldTimer = 0;
    bird.titmouseScoldUltimate = false;
    Arrays.fill(bird.titmouseScoldHit, false);
    bird.titmouseBarkskipTimer = 0;
    bird.titmouseBarkskipUltimate = false;
    bird.titmouseBarkskipRebounded = false;
    Arrays.fill(bird.titmouseBarkskipHit, false);
    bird.titmouseVaultTimer = 0;
    bird.titmouseVaultUltimate = false;
    bird.titmouseVaultBoosted = false;
    Arrays.fill(bird.titmouseVaultHit, false);
    bird.titmouseStashCharging = false;
    bird.titmouseStashHoldFrames = 0;
    bird.titmouseStashUltimate = false;
    bird.titmouseMobbingNodes.splice(0);
    bird.titmouseMobbingTimer = 0;
    bird.titmouseMobbingNodeIndex = 0;
    bird.isZipping = false;
    bird.zipTimer = 0;
    if (clearObjects) {
      bird.titmouseSeedStashes.splice(0);
    }
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'TITMOUSE') {
      return;
    }
    if (TitmouseSpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    TitmouseSpecials.reset(bird, false);
  }
}

export class TurkeyFeastTrap {
  x = 0;
  y = 0;
  ultimate = false;
  hitCooldown = Array(48).fill(0);
  lifeFrames = 0;
  ageFrames = 0;
  constructor(x, y, ultimate) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.lifeFrames = ultimate ? Bird.TURKEY_FEAST_TRAP_LIFE_FRAMES + 180 : Bird.TURKEY_FEAST_TRAP_LIFE_FRAMES;
  }
}

export class TurkeySpecials {
  static HARVEST_TRIBUNAL_MOVE = "Harvest Tribunal";
  static use(bird, ultimate) {
    if (ultimate) {
      TurkeySpecials.startHarvestTribunal(bird);
      return;
    }
    switch (bird.selectTurkeySpecialVariant()) {
      case 'NEUTRAL': {
        TurkeySpecials.neutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        TurkeySpecials.side(bird, ultimate);
        break;
      }
      case 'UP': {
        TurkeySpecials.up(bird, ultimate);
        break;
      }
      case 'DOWN': {
        TurkeySpecials.down(bird, ultimate);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    bird.turkeyGobbleCharging = true;
    bird.turkeyGobbleTimer = 0;
    bird.turkeyGobbleHoldTimer = 1;
    bird.turkeyGobbleReuseTimer = Math.max(bird.turkeyGobbleReuseTimer, ultimate ? 22 : Bird.TURKEY_GOBBLE_GUARD_REUSE_FRAMES);
    bird.turkeyGobbleArmorTimer = ultimate ? Bird.TURKEY_GOBBLE_ARMOR_FRAMES + 5 : Bird.TURKEY_GOBBLE_ARMOR_FRAMES;
    bird.turkeyGobbleUltimate = ultimate;
    bird.turkeyGobbleCountered = false;
    Arrays.fill(bird.turkeyGobbleHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 8));
    bird.vx *= bird.isOnGround() ? 0.62 : 0.78;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " ULT GOBBLE GUARD!");
    }
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 16 : 10); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX(), bird.bodyCenterY(), Math.cos(angle) * (0.8 + bird.game.nextParticleRandom() * 2.2), Math.sin(angle) * (0.8 + bird.game.nextParticleRandom() * 2.2) - 0.8, (ultimate ? Color.GOLD : Color.web("#D7CCC8")).deriveColor(0, 1, 1, 0.72)));
    }
  }
  static side(bird, ultimate) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.turkeyStampedeDirection = dir;
    bird.turkeyStampedeTimer = 2;
    bird.turkeyStampedeHoldFrames = 0;
    bird.turkeyStampedeReuseTimer = Math.max(bird.turkeyStampedeReuseTimer, ultimate ? 20 : Bird.TURKEY_STAMPEDE_REUSE_FRAMES);
    bird.turkeyStampedeUltimate = ultimate;
    Arrays.fill(bird.turkeyStampedeHitCooldown, 0);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 10));
    bird.vx = dir * (ultimate ? 7.2 : 5.7);
    bird.vy *= bird.isOnGround() ? 0.7 : 0.82;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.recordTurkeyHeavyMoveProgress();
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " ULT DRUMSTICK STAMPEDE!");
    }
  }
  static up(bird, ultimate) {
    if (bird.turkeyPanicFlapUsed && !ultimate) {
      return;
    }
    bird.turkeyPanicFlapUsed = true;
    bird.turkeyPanicFlapUltimate = ultimate;
    bird.turkeyPanicFlapTimer = ultimate ? Bird.TURKEY_PANIC_FLAP_FRAMES + 7 : Bird.TURKEY_PANIC_FLAP_FRAMES;
    bird.turkeyPanicFlapReuseTimer = 0;
    Arrays.fill(bird.turkeyPanicFlapHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.turkeyPanicFlapTimer));
    bird.canDoubleJump = false;
    bird.vy = Math.min(bird.vy, ultimate ? -20.5 : -17.0);
    bird.vx *= 0.22;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " ULT PANIC FLAP!");
    }
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 34 : 22); i++) {
      let side = i % 2 === 0 ? -1 : 1;
      let spread = side * (20.0 + bird.game.nextParticleRandom() * 48.0);
      bird.game.particles.push(new Particle(bird.bodyCenterX() + spread, bird.bodyCenterY() + (bird.game.nextParticleRandom() - 0.5) * 26.0 * bird.sizeMultiplier, side * (2.0 + bird.game.nextParticleRandom() * 2.6), 4.2 + bird.game.nextParticleRandom() * 4.4, (ultimate ? Color.GOLD : Color.web("#F5F5F5")).deriveColor(0, 1, 1, 0.7)));
    }
  }
  static down(bird, ultimate) {
    let dir = bird.facingDirection();
    let trapX = bird.bodyCenterX() - dir * 44.0 * bird.sizeMultiplier;
    let trapY = TurkeySpecials.trapSurfaceY(bird, trapX);
    bird.turkeyFeastTraps.push(new TurkeyFeastTrap(trapX, trapY, ultimate));
    while (bird.turkeyFeastTraps.length > (ultimate ? 5 : 3)) {
      bird.turkeyFeastTraps.shift();
    }
    bird.turkeyFeastTrapReuseTimer = Math.max(bird.turkeyFeastTrapReuseTimer, ultimate ? 32 : Bird.TURKEY_FEAST_TRAP_REUSE_FRAMES);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 12));
    bird.vx += dir * 2.4;
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
    if (ultimate) {
      bird.game.match.addToKillFeed(bird.shortName() + " SET A ROYAL FEAST TRAP!");
    }
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 34 : 22); i++) {
      bird.game.particles.push(new Particle(trapX + (bird.game.nextParticleRandom() - 0.5) * 28.0, trapY - 24.0, (bird.game.nextParticleRandom() - 0.5) * 5.0, -2.0 - bird.game.nextParticleRandom() * 5.0, (ultimate ? Color.GOLD : Color.web("#FFCC80")).deriveColor(0, 1, 1, 0.78)));
    }
  }
  static handleState(bird) {
    if (bird.type !== 'TURKEY' && !bird.mockingbirdCopiedNeutralFrom('TURKEY')) {
      return;
    }
    if (bird.stunTime > 0.0) {
      TurkeySpecials.reset(bird, false);
      if (bird.mockingbirdCopiedNeutralFrom('TURKEY')) {
        bird.mockingbirdCopiedNeutralSource = null;
      }
      return;
    }
    if (bird.turkeyHarvestTribunalTimer > 0) {
      TurkeySpecials.handleHarvestTribunal(bird);
      return;
    }
    if (bird.turkeyGobbleCharging) {
      TurkeySpecials.handleGobbleCharge(bird);
    }
    if (bird.turkeyGobbleTimer > 0) {
      TurkeySpecials.handleGobbleGuard(bird);
    }
    if (bird.turkeyStampedeTimer > 0) {
      TurkeySpecials.handleStampede(bird);
    }
    if (bird.turkeyPanicFlapTimer > 0) {
      TurkeySpecials.handlePanicFlap(bird);
    }
  }
  static active(bird) {
    return bird.turkeyGobbleCharging || bird.turkeyGobbleTimer > 0 || bird.turkeyStampedeTimer > 0 || bird.turkeyPanicFlapTimer > 0 || bird.turkeyHarvestTribunalTimer > 0;
  }
  static ready(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.isUltimateReady() || bird.turkeyGobbleReuseTimer <= 0;
      }
      case 'SIDE': {
        return bird.turkeyStampedeReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.turkeyPanicFlapUsed;
      }
      case 'DOWN': {
        return bird.turkeyFeastTrapReuseTimer <= 0;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectTurkeySpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'TURKEY' || TurkeySpecials.armorActive(bird)) {
      return;
    }
    if (TurkeySpecials.active(bird)) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    TurkeySpecials.reset(bird, false);
  }
  static reset(bird, clearTraps) {
    bird.turkeyGobbleTimer = 0;
    bird.turkeyGobbleCharging = false;
    bird.turkeyGobbleHoldTimer = 0;
    bird.turkeyGobbleArmorTimer = 0;
    bird.turkeyGobbleUltimate = false;
    bird.turkeyGobbleCountered = false;
    Arrays.fill(bird.turkeyGobbleHit, false);
    bird.turkeyStampedeTimer = 0;
    bird.turkeyStampedeHoldFrames = 0;
    bird.turkeyStampedeUltimate = false;
    bird.turkeyStampedeDirection = bird.facingDirection();
    Arrays.fill(bird.turkeyStampedeHitCooldown, 0);
    bird.turkeyPanicFlapTimer = 0;
    bird.turkeyPanicFlapUltimate = false;
    Arrays.fill(bird.turkeyPanicFlapHit, false);
    bird.turkeyHarvestTribunalTimer = 0;
    bird.turkeyHarvestTribunalFinalResolved = false;
    Arrays.fill(bird.turkeyHarvestTribunalFinalHit, false);
    if (clearTraps) {
      bird.turkeyFeastTraps.splice(0);
    }
  }
  static armorActive(bird) {
    return bird.type === 'TURKEY' && bird.health > 0 && (bird.turkeyGobbleArmorTimer > 0 || bird.turkeyStampedeTimer > 0 || bird.turkeyHarvestTribunalTimer > 0);
  }
  static applyArmor(bird, scaledDamage) {
    let guarding = bird.turkeyGobbleArmorTimer > 0;
    if (guarding) {
      bird.turkeyGobbleCountered = true;
      if (bird.turkeyGobbleCharging) {
        bird.turkeyGobbleCharging = false;
        bird.turkeyGobbleHoldTimer = Math.max(bird.turkeyGobbleHoldTimer, Math.trunc(Bird.TURKEY_GOBBLE_CHARGE_MAX_FRAMES / 2));
        bird.turkeyGobbleTimer = Math.max(bird.turkeyGobbleTimer, Bird.TURKEY_GOBBLE_GUARD_FRAMES + 4);
        bird.turkeyGobbleReuseTimer = Math.max(bird.turkeyGobbleReuseTimer, Bird.TURKEY_GOBBLE_GUARD_REUSE_FRAMES);
      } else {
        bird.turkeyGobbleTimer = Math.max(bird.turkeyGobbleTimer, 14);
      }
      Arrays.fill(bird.turkeyGobbleHit, false);
    }
    bird.vx *= guarding ? 0.22 : 0.48;
    bird.vy *= guarding ? 0.45 : 0.65;
    bird.stunTime = 0.0;
    bird.knockdownTimer = 0;
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, guarding ? 8 : 5);
    for (let i = 0; i < bird.scaledParticleCount(guarding ? 16 : 9); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      bird.game.particles.push(new Particle(bird.bodyCenterX(), bird.bodyCenterY(), Math.cos(angle) * (2.0 + bird.game.nextParticleRandom() * 4.0), Math.sin(angle) * (2.0 + bird.game.nextParticleRandom() * 4.0) - 1.4, (guarding ? Color.GOLD : Color.SADDLEBROWN).deriveColor(0, 1, 1, 0.75)));
    }
    return scaledDamage * (guarding ? 0.35 : 0.58);
  }
  static harvestTribunalProgress(bird) {
    if (bird.turkeyHarvestTribunalTimer <= 0) {
      return 0.0;
    }
    return clamp((Bird.TURKEY_HARVEST_TRIBUNAL_FRAMES - bird.turkeyHarvestTribunalTimer) / Bird.TURKEY_HARVEST_TRIBUNAL_FRAMES, 0.0, 1.0);
  }
  static gobbleChargeRatio(bird) {
    return clamp(bird.turkeyGobbleHoldTimer / Bird.TURKEY_GOBBLE_CHARGE_MAX_FRAMES, 0.0, 1.0);
  }
  static trapSurfaceY(bird, trapX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 18.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling) { continue; }
      if (trapX < p.x - 20.0 || trapX > p.x + p.w + 20.0) { continue; }
      if (p.y < sourceY - 14.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static applyStuffedKnockbackBonus(bird, target, direction) {
    if (bird.type !== 'TURKEY' || target === null || target.turkeyStuffedTimer <= 0) {
      return;
    }
    if (target.turkeyStuffedOwnerIndex !== bird.playerIndex) {
      return;
    }
    let dir = Math.sign(direction);
    if (dir === 0.0) {
      dir = Math.sign(target.bodyCenterX() - bird.bodyCenterX());
      if (dir === 0.0) {
        dir = bird.facingDirection();
      }
    }
    let ultimate = target.turkeyStuffedUltimate;
    target.vx += dir * (ultimate ? 6.5 : 4.5);
    target.vy -= ultimate ? 4.0 : 2.8;
    target.turkeyStuffedTimer = 0;
    target.turkeyStuffedOwnerIndex = -1;
    target.turkeyStuffedUltimate = false;
    for (let i = 0; i < bird.scaledParticleCount(ultimate ? 18 : 12); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      bird.game.particles.push(new Particle(target.bodyCenterX(), target.bodyCenterY(), Math.cos(angle) * (2.0 + bird.game.nextParticleRandom() * 5.0), Math.sin(angle) * (2.0 + bird.game.nextParticleRandom() * 5.0) - 2.0, (ultimate ? Color.GOLD : Color.web("#FFB74D")).deriveColor(0, 1, 1, 0.82)));
    }
  }
  static handleGobbleCharge(bird) {
    let stillCharging = bird.specialHeld() && !bird.jumpPressed() && !bird.blockPressed() && bird.horizontalInputDirection() === 0 && bird.turkeyGobbleHoldTimer < Bird.TURKEY_GOBBLE_CHARGE_MAX_FRAMES;
    if (!stillCharging) {
      TurkeySpecials.releaseGobbleGuardCharge(bird);
      return;
    }
    bird.turkeyGobbleHoldTimer = Math.min(Bird.TURKEY_GOBBLE_CHARGE_MAX_FRAMES, bird.turkeyGobbleHoldTimer + 1);
    bird.turkeyGobbleArmorTimer = Math.max(bird.turkeyGobbleArmorTimer, bird.turkeyGobbleCountered ? 4 : 2);
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 5));
    bird.vx *= bird.isOnGround() ? 0.64 : 0.82;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.8);
    }
    let ratio = TurkeySpecials.gobbleChargeRatio(bird);
    if ((bird.turkeyGobbleHoldTimer & 3) === 0) {
      let centerX = bird.bodyCenterX();
      let centerY = bird.bodyCenterY() - 5.0 * bird.sizeMultiplier;
      let orbit = (28.0 + ratio * 42.0) * bird.sizeMultiplier;
      for (let i = 0; i < bird.scaledParticleCount(ratio > 0.75 ? 3 : 2); i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
        bird.game.particles.push(new Particle(centerX + Math.cos(angle) * orbit, centerY + Math.sin(angle) * orbit * 0.62, -Math.cos(angle) * (0.8 + ratio * 1.8), -0.6 - bird.game.nextParticleRandom() * (1.0 + ratio * 1.6), (bird.turkeyGobbleCountered ? Color.GOLD : Color.web("#EFEBE9")).deriveColor(0, 1, 1, 0.62 + ratio * 0.2)));
      }
    }
  }
  static releaseGobbleGuardCharge(bird) {
    if (!bird.turkeyGobbleCharging) {
      return;
    }
    bird.turkeyGobbleCharging = false;
    bird.turkeyGobbleHoldTimer = clamp(bird.turkeyGobbleHoldTimer, 1, Bird.TURKEY_GOBBLE_CHARGE_MAX_FRAMES);
    bird.turkeyGobbleTimer = bird.turkeyGobbleUltimate ? Bird.TURKEY_GOBBLE_GUARD_FRAMES + 6 : Bird.TURKEY_GOBBLE_GUARD_FRAMES;
    bird.turkeyGobbleReuseTimer = Math.max(bird.turkeyGobbleReuseTimer, bird.turkeyGobbleUltimate ? 22 : Bird.TURKEY_GOBBLE_GUARD_REUSE_FRAMES);
    bird.turkeyGobbleArmorTimer = Math.max(bird.turkeyGobbleArmorTimer, bird.turkeyGobbleCountered ? 8 : 4);
    Arrays.fill(bird.turkeyGobbleHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.turkeyGobbleTimer + 3));
    bird.vx *= bird.isOnGround() ? 0.46 : 0.68;
    let ratio = TurkeySpecials.gobbleChargeRatio(bird);
    let burstCount = bird.scaledParticleCount(14 + Math.trunc(Math.round(ratio * 22.0)));
    for (let i = 0; i < burstCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 2.0 + bird.game.nextParticleRandom() * (3.4 + ratio * 4.0);
      bird.game.particles.push(new Particle(bird.bodyCenterX(), bird.bodyCenterY() - 4.0 * bird.sizeMultiplier, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.4, (bird.turkeyGobbleCountered ? Color.GOLD : Color.web("#D7CCC8")).deriveColor(0, 1, 1, 0.78)));
    }
  }
  static handleGobbleGuard(bird) {
    let chargeRatio = TurkeySpecials.gobbleChargeRatio(bird);
    let chargeScale = 1.0 + chargeRatio * 1.15;
    let s = bird.sizeMultiplier;
    let radius = (bird.turkeyGobbleCountered ? 230.0 : 132.0 + chargeRatio * 92.0) * (bird.turkeyGobbleUltimate ? 1.15 : 1.0) * s;
    let verticalRadius = (bird.turkeyGobbleCountered ? 150.0 : 92.0 + chargeRatio * 60.0) * (bird.turkeyGobbleUltimate ? 1.12 : 1.0) * s;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 8.0 * s;
    if ((bird.turkeyGobbleTimer & 2) === 0) {
      let particles = bird.scaledParticleCount(bird.turkeyGobbleCountered ? 8 : 5);
      for (let i = 0; i < particles; i++) {
        let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
        bird.game.particles.push(new Particle(centerX + Math.cos(angle) * radius * 0.24, centerY + Math.sin(angle) * verticalRadius * 0.18, Math.cos(angle) * (2.0 + bird.game.nextParticleRandom() * 3.0), Math.sin(angle) * (1.4 + bird.game.nextParticleRandom() * 2.4) - 0.6, (bird.turkeyGobbleCountered ? Color.GOLD : Color.web("#EFEBE9")).deriveColor(0, 1, 1, 0.55)));
      }
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.turkeyGobbleHit.length) { continue; }
      if (bird.turkeyGobbleHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      let normalized = Math.hypot(dx / Math.max(1.0, radius), dy / Math.max(1.0, verticalRadius));
      if (normalized > 1.0 + other.combatRadius() / Math.max(radius, verticalRadius)) { continue; }
      bird.turkeyGobbleHit[other.playerIndex] = true;
      let dmg = bird.turkeyGobbleCountered ? (bird.turkeyGobbleUltimate ? 24 : 18) : (bird.turkeyGobbleUltimate ? 11 : 8) + Math.trunc(Math.round(chargeRatio * (bird.turkeyGobbleUltimate ? 13.0 : 10.0)));
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, dmg));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (bird.turkeyGobbleCountered ? (bird.turkeyGobbleUltimate ? 23.0 : 18.0) : (bird.turkeyGobbleUltimate ? 13.5 : 10.8) * chargeScale);
      other.vy -= bird.turkeyGobbleCountered ? (bird.turkeyGobbleUltimate ? 13.0 : 10.0) : (bird.turkeyGobbleUltimate ? 7.4 : 6.2) * chargeScale;
      if (bird.turkeyGobbleCountered) {
        other.applyStun(bird.turkeyGobbleUltimate ? 16 : 10);
        bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.turkeyGobbleUltimate ? 5 : 3);
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.turkeyGobbleUltimate ? 9 : 5);
      }
      TurkeySpecials.applyStuffedKnockbackBonus(bird, other, dir);
    }
  }
  static handleStampede(bird) {
    if (!bird.specialHeld()) {
      bird.turkeyStampedeTimer = 0;
      bird.turkeyStampedeHoldFrames = 0;
      return;
    }
    for (let i = 0; i < bird.turkeyStampedeHitCooldown.length; i++) {
      if (bird.turkeyStampedeHitCooldown[i] > 0) {
        bird.turkeyStampedeHitCooldown[i]--;
      }
    }
    let inputDir = bird.horizontalInputDirection();
    if (inputDir !== 0) {
      bird.turkeyStampedeDirection = inputDir;
    }
    let dir = bird.turkeyStampedeDirection === 0 ? bird.facingDirection() : bird.turkeyStampedeDirection;
    bird.facingRight = dir > 0;
    bird.turkeyStampedeTimer = Math.max(bird.turkeyStampedeTimer, 2);
    bird.turkeyStampedeHoldFrames++;
    let speed = (bird.turkeyStampedeUltimate ? 7.2 : 5.7) * (bird.isOnGround() ? 1.0 : 0.86);
    bird.vx = bird.vx * 0.42 + dir * speed;
    bird.vy *= bird.isOnGround() ? 0.74 : 0.9;
    if ((bird.turkeyStampedeHoldFrames & 3) === 0) {
      bird.game.particles.push(new Particle(bird.bodyCenterX() - dir * 34.0 * bird.sizeMultiplier, bird.bodyBottomY() - 5.0 * bird.sizeMultiplier, -dir * (1.1 + bird.game.nextParticleRandom() * 1.8), -0.8 - bird.game.nextParticleRandom() * 1.8, (bird.turkeyStampedeUltimate ? Color.GOLD : Color.SADDLEBROWN).deriveColor(0, 1, 1, 0.65)));
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.turkeyStampedeHitCooldown.length) { continue; }
      if (bird.turkeyStampedeHitCooldown[other.playerIndex] > 0) { continue; }
      let forward = (other.bodyCenterX() - centerX) * dir;
      if (forward < -other.combatHalfWidth() * 0.45) { continue; }
      if (forward > (bird.turkeyStampedeUltimate ? 100.0 : 84.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(other.bodyCenterY() - centerY) > (bird.turkeyStampedeUltimate ? 78.0 : 66.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.turkeyStampedeHitCooldown[other.playerIndex] = bird.turkeyStampedeUltimate ? 12 : 16;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, bird.turkeyStampedeUltimate ? 12 : 8));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      other.vx += dir * (bird.turkeyStampedeUltimate ? 25.0 : 19.5);
      other.vy -= bird.turkeyStampedeUltimate ? 8.8 : 6.2;
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, bird.turkeyStampedeUltimate ? 3 : 1);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.turkeyStampedeUltimate ? 9 : 5);
      TurkeySpecials.applyStuffedKnockbackBonus(bird, other, dir);
    }
  }
  static handlePanicFlap(bird) {
    bird.vx *= 0.82;
    if (bird.vy > -7.0) {
      bird.vy -= bird.turkeyPanicFlapUltimate ? 0.95 : 0.68;
    }
    if ((bird.turkeyPanicFlapTimer & 1) === 0) {
      for (let side = -1; side <= 1; side += 2) {
        let wingX = bird.bodyCenterX() + side * 42.0 * bird.sizeMultiplier;
        let wingY = bird.bodyCenterY() + 8.0 * bird.sizeMultiplier;
        bird.game.particles.push(new Particle(wingX, wingY, side * (1.4 + bird.game.nextParticleRandom() * 1.6), 4.8 + bird.game.nextParticleRandom() * 3.2, (bird.turkeyPanicFlapUltimate ? Color.GOLD : Color.web("#F5F5F5")).deriveColor(0, 1, 1, 0.68)));
      }
      if ((bird.turkeyPanicFlapTimer & 3) === 0) {
        bird.game.particles.push(new Particle(bird.bodyCenterX() + (bird.game.nextParticleRandom() - 0.5) * 36.0 * bird.sizeMultiplier, bird.bodyBottomY() - 4.0 * bird.sizeMultiplier, (bird.game.nextParticleRandom() - 0.5) * 0.8, 7.0 + bird.game.nextParticleRandom() * 4.5, (bird.turkeyPanicFlapUltimate ? Color.web("#FFF59D") : Color.web("#D7CCC8")).deriveColor(0, 1, 1, 0.52)));
      }
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.turkeyPanicFlapHit.length) { continue; }
      if (bird.turkeyPanicFlapHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > (bird.turkeyPanicFlapUltimate ? 96.0 : 78.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (dy < 18.0 * bird.sizeMultiplier || dy > (bird.turkeyPanicFlapUltimate ? 205.0 : 165.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.turkeyPanicFlapHit[other.playerIndex] = true;
      let oldHealth = other.health;
      let dealt = Math.trunc(bird.applyDamageTo(other, bird.turkeyPanicFlapUltimate ? 9 : 6));
      if (dealt <= 0) { continue; }
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = Math.sign(dx === 0.0 ? bird.facingDirection() : dx);
      other.vx += dir * (bird.turkeyPanicFlapUltimate ? 5.5 : 3.8);
      other.vy = Math.max(other.vy, bird.turkeyPanicFlapUltimate ? 13.0 : 10.0);
      TurkeySpecials.applyStuffedKnockbackBonus(bird, other, dir);
    }
  }
  static startHarvestTribunal(bird) {
    TurkeySpecials.reset(bird, false);
    let target = TurkeySpecials.nearestHarvestTarget(bird);
    let targetX = target === null ? bird.bodyCenterX() + bird.facingDirection() * 240.0 : target.bodyCenterX();
    targetX = clamp(targetX, 82.0, 6000 - 82.0);
    bird.turkeyHarvestTribunalX = targetX;
    bird.turkeyHarvestTribunalY = TurkeySpecials.trapSurfaceY(bird, targetX);
    bird.turkeyHarvestTribunalTimer = Bird.TURKEY_HARVEST_TRIBUNAL_FRAMES;
    bird.turkeyHarvestTribunalFinalResolved = false;
    Arrays.fill(bird.turkeyHarvestTribunalFinalHit, false);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 48));
    bird.vx *= bird.isOnGround() ? 0.36 : 0.6;
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? 0.0 : 2.0);
    bird.isBlocking = false;
    bird.parryWindowFrames = 0;
    bird.shieldStunFrames = 0;
    bird.blockCooldown = 0;
    bird.facingRight = bird.turkeyHarvestTribunalX >= bird.bodyCenterX();
    bird.game.match.addToKillFeed(bird.shortName() + " SUMMONED THE HARVEST TRIBUNAL!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 14);
    for (let i = 0; i < bird.scaledParticleCount(58); i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let radius = 24.0 + bird.game.nextParticleRandom() * 120.0;
      bird.game.particles.push(new Particle(bird.turkeyHarvestTribunalX + Math.cos(angle) * radius, bird.turkeyHarvestTribunalY - 8.0 + Math.sin(angle) * radius * 0.24, Math.cos(angle) * (1.0 + bird.game.nextParticleRandom() * 2.6), -1.8 - bird.game.nextParticleRandom() * 4.2, (bird.game.nextParticleRandom() < 0.55 ? Color.web("#FFB74D") : Color.GOLDENROD).deriveColor(0, 1, 1, 0.76)));
    }
  }
  static nearestHarvestTarget(bird) {
    let best = null;
    let bestDistance = Infinity;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let distance = dx * dx + dy * dy * 0.45;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = other;
      }
    }
    return best;
  }
  static handleHarvestTribunal(bird) {
    let elapsed = Bird.TURKEY_HARVEST_TRIBUNAL_FRAMES - bird.turkeyHarvestTribunalTimer;
    bird.facingRight = bird.turkeyHarvestTribunalX >= bird.bodyCenterX();
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 8));
    bird.vx *= bird.isOnGround() ? 0.5 : 0.76;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 2.4);
    }
    if (elapsed >= Bird.TURKEY_HARVEST_TRIBUNAL_PULL_START_FRAME && elapsed < Bird.TURKEY_HARVEST_TRIBUNAL_FINAL_FRAME) {
      TurkeySpecials.applyHarvestPull(bird, elapsed);
    }
    if (!bird.turkeyHarvestTribunalFinalResolved && elapsed >= Bird.TURKEY_HARVEST_TRIBUNAL_FINAL_FRAME) {
      TurkeySpecials.resolveHarvestVerdict(bird);
    }
    if ((bird.turkeyHarvestTribunalTimer & 3) === 0) {
      TurkeySpecials.emitHarvestAmbientParticles(bird, elapsed);
    }
  }
  static applyHarvestPull(bird, elapsed) {
    let radius = Bird.TURKEY_HARVEST_TRIBUNAL_PULL_RADIUS * bird.sizeMultiplier;
    let verticalRadius = 178.0 * bird.sizeMultiplier;
    let centerX = bird.turkeyHarvestTribunalX;
    let centerY = bird.turkeyHarvestTribunalY - 48.0 * bird.sizeMultiplier;
    let chargeRatio = clamp((elapsed - Bird.TURKEY_HARVEST_TRIBUNAL_PULL_START_FRAME) / 54.0, 0.0, 1.0);
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = centerX - other.bodyCenterX();
      let dy = centerY - other.bodyCenterY();
      let normalized = Math.hypot(dx / Math.max(1.0, radius), dy / Math.max(1.0, verticalRadius));
      if (normalized > 1.0 + other.combatRadius() / Math.max(radius, verticalRadius)) { continue; }
      let strength = (1.0 - Math.min(1.0, normalized)) * (0.46 + chargeRatio * 0.64);
      other.vx += clamp(dx * 0.018 * strength, -2.8, 2.8);
      other.vy += clamp(dy * 0.011 * strength, -1.7, 1.7);
      if (Math.abs(other.bodyCenterX() - centerX) <= 112.0 * bird.sizeMultiplier + other.combatHalfWidth() && other.bodyCenterY() > bird.turkeyHarvestTribunalY - 112.0 * bird.sizeMultiplier && other.bodyCenterY() < bird.turkeyHarvestTribunalY + 34.0 * bird.sizeMultiplier) {
        other.applyTurkeyStuffing(bird, true);
        other.vx *= 0.88;
        other.vy *= 0.93;
      }
    }
  }
  static resolveHarvestVerdict(bird) {
    bird.turkeyHarvestTribunalFinalResolved = true;
    let centerX = bird.turkeyHarvestTribunalX;
    let centerY = bird.turkeyHarvestTribunalY - 58.0 * bird.sizeMultiplier;
    let horizontalRange = 270.0 * bird.sizeMultiplier;
    let verticalRange = 166.0 * bird.sizeMultiplier;
    let heaviestHit = 0;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.turkeyHarvestTribunalFinalHit.length) { continue; }
      if (bird.turkeyHarvestTribunalFinalHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > horizontalRange + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > verticalRange + other.combatHalfHeight()) { continue; }
      bird.turkeyHarvestTribunalFinalHit[other.playerIndex] = true;
      let stuffed = other.turkeyStuffedTimer > 0 && other.turkeyStuffedOwnerIndex === bird.playerIndex;
      let oldHealth = other.health;
      let rawDamage = stuffed ? 27 : 19;
      let dealt = Math.trunc(bird.applyDamageTo(other, rawDamage));
      if (dealt <= 0) { continue; }
      heaviestHit = Math.max(heaviestHit, dealt);
      bird.game.damageDealt[bird.playerIndex] += dealt;
      if (other.health <= 0 && oldHealth > 0) {
        bird.game.eliminations[bird.playerIndex]++;
      }
      let dir = Math.sign(dx);
      if (dir === 0.0) {
        dir = Math.sign(other.bodyCenterX() - bird.bodyCenterX());
      }
      if (dir === 0.0) {
        dir = bird.facingDirection();
      }
      other.vx += dir * (stuffed ? 24.0 : 18.5);
      other.vy -= stuffed ? 15.0 : 11.2;
      other.applyStun(stuffed ? 18 : 12);
      other.turkeyStuffedTimer = 0;
      other.turkeyStuffedOwnerIndex = -1;
      other.turkeyStuffedUltimate = false;
    }
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, heaviestHit > 0 ? 7 : 4);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, heaviestHit > 0 ? 18 : 12);
    for (let i = 0; i < bird.scaledParticleCount(92); i++) {
      let side = bird.game.nextParticleRandom() < 0.5 ? -1.0 : 1.0;
      let travel = 34.0 + bird.game.nextParticleRandom() * 240.0;
      let ySpread = (bird.game.nextParticleRandom() - 0.5) * 82.0;
      bird.game.particles.push(new Particle(centerX - side * travel, centerY + ySpread, side * (4.0 + bird.game.nextParticleRandom() * 10.0), -2.4 + (bird.game.nextParticleRandom() - 0.5) * 5.0, (bird.game.nextParticleRandom() < 0.62 ? Color.GOLD : Color.web("#FF7043")).deriveColor(0, 1, 1, 0.86)));
    }
  }
  static emitHarvestAmbientParticles(bird, elapsed) {
    let centerX = bird.turkeyHarvestTribunalX;
    let centerY = bird.turkeyHarvestTribunalY - 42.0 * bird.sizeMultiplier;
    let orbit = (72.0 + Math.min(1.0, elapsed / 72.0) * 146.0) * bird.sizeMultiplier;
    let count = bird.scaledParticleCount(elapsed < Bird.TURKEY_HARVEST_TRIBUNAL_FINAL_FRAME ? 4 : 7);
    for (let i = 0; i < count; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      bird.game.particles.push(new Particle(centerX + Math.cos(angle) * orbit, centerY + Math.sin(angle) * orbit * 0.32, -Math.cos(angle) * (1.0 + bird.game.nextParticleRandom() * 2.0), -0.9 - bird.game.nextParticleRandom() * 2.2, (bird.game.nextParticleRandom() < 0.5 ? Color.web("#FFB74D") : Color.web("#FFF59D")).deriveColor(0, 1, 1, 0.58)));
    }
  }
}

export class VultureBait {
  x = 0;
  y = 0;
  ultimate = false;
  ageFrames = 0;
  callFrames = 0;
  lifeFrames = 0;
  health = 0;
  damageFlash = 0;
  damageCooldown = 0;
  releasedCrows = false;
  crowsReleased = 0;
  spawnCooldown = 0;
  constructor(x, y, ultimate) {
    this.x = x;
    this.y = y;
    this.ultimate = ultimate;
    this.callFrames = ultimate ? Bird.VULTURE_BAIT_CALL_FRAMES - 28 : Bird.VULTURE_BAIT_CALL_FRAMES;
    this.lifeFrames = ultimate ? Bird.VULTURE_BAIT_LIFE_FRAMES + 180 : Bird.VULTURE_BAIT_LIFE_FRAMES;
    this.health = ultimate ? 5 : 4;
    this.spawnCooldown = 0;
  }
  armed() {
    return this.ageFrames >= Bird.VULTURE_BAIT_ARM_FRAMES;
  }
}

export class VultureSpecials {
  static BLACK_SKY_FEAST_MOVE = "Black Sky Feast";
  static NULL_ROCK_NEUTRAL_REUSE_FRAMES = 600;
  static NULL_ROCK_SIDE_REUSE_FRAMES = 420;
  static NULL_ROCK_UP_REUSE_FRAMES = 600;
  static NULL_ROCK_DOWN_REUSE_FRAMES = 540;
  static use(bird, ultimate) {
    if (bird.isNullRockForm()) {
      VultureSpecials.nullRock(bird, ultimate);
      return;
    }
    if (ultimate) {
      VultureSpecials.blackSky(bird);
      return;
    }
    switch (bird.selectVultureSpecialVariant()) {
      case 'NEUTRAL': {
        VultureSpecials.neutral(bird, false);
        break;
      }
      case 'SIDE': {
        VultureSpecials.side(bird);
        break;
      }
      case 'UP': {
        VultureSpecials.up(bird);
        break;
      }
      case 'DOWN': {
        VultureSpecials.down(bird);
        break;
      }
    }
  }
  static neutral(bird, ultimate) {
    if (!ultimate && bird.vultureCrowTicks <= 0) {
      return;
    }
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.vultureCallTimer = Bird.VULTURE_CALL_FRAMES + (ultimate ? 10 : 0);
    bird.vultureCallHoldFrames = 0;
    bird.vultureCallCrowsSummoned = 0;
    bird.vultureCallUltimate = ultimate;
    bird.vultureNeutralReuseTimer = ultimate ? 24 : Bird.VULTURE_NEUTRAL_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.crowSwarmCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 18));
    bird.vx *= bird.isOnGround() ? 0.42 : 0.68;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 1.4);
    }
    VultureSpecials.spawnCallCrow(bird, ultimate);
    bird.game.match.addToKillFeed(bird.shortName() + " called carrion crows!");
    VultureSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY() - 12.0 * bird.sizeMultiplier, bird.facingDirection(), ultimate ? 28 : 18, ultimate ? Color.GOLD : Color.web("#21162B"));
  }
  static side(bird) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    bird.vultureGlideTimer = Bird.VULTURE_GLIDE_FRAMES;
    bird.vultureGlideDirection = dir;
    bird.vultureGlideUltimate = false;
    Arrays.fill(bird.vultureGlideHit, false);
    bird.vultureSideReuseTimer = Bird.VULTURE_GLIDE_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.crowSwarmCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.vultureGlideTimer));
    bird.vx = dir * 16.4;
    bird.vy = Math.min(bird.vy, bird.isOnGround() ? -2.0 : 1.2);
    VultureSpecials.emitBurst(bird, bird.bodyCenterX() - dir * 28.0 * bird.sizeMultiplier, bird.bodyCenterY(), -dir, 15, Color.web("#394049"));
  }
  static up(bird) {
    if (bird.vultureUpSpecialUsed) {
      return;
    }
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
    }
    bird.vultureUpSpecialUsed = true;
    bird.vultureThermalTimer = Bird.VULTURE_THERMAL_FRAMES;
    bird.vultureThermalUltimate = false;
    Arrays.fill(bird.vultureThermalHitCooldown, 0);
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, bird.vultureThermalTimer));
    bird.vy = Math.min(bird.vy, -12.4);
    bird.vx += bird.horizontalInputDirection() * 2.8;
    bird.canDoubleJump = true;
    VultureSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 10.0 * bird.sizeMultiplier, bird.facingDirection(), 20, Color.web("#B0BEC5"));
  }
  static down(bird) {
    let dir = bird.horizontalInputDirection();
    if (dir === 0) {
      dir = bird.facingDirection();
    }
    bird.facingRight = dir > 0;
    let baitX = clamp(bird.bodyCenterX() + dir * 72.0 * bird.sizeMultiplier, bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() + 36.0 : 36.0, bird.usesIslandBounds() ? bird.game.battlefieldRightBound() - 36.0 : 6000 - 36.0);
    let baitY = VultureSpecials.baitSurfaceY(bird, baitX);
    bird.vultureBait = new VultureBait(baitX, baitY, false);
    bird.vultureDownReuseTimer = Bird.VULTURE_DOWN_REUSE_FRAMES;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.crowSwarmCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 16));
    bird.isBlocking = false;
    bird.shieldHoldVisual = 0.0;
    bird.vx *= bird.isOnGround() ? 0.45 : 0.7;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 2.0);
    }
    bird.game.match.addToKillFeed(bird.shortName() + " set a bone offering.");
    VultureSpecials.emitBurst(bird, baitX, baitY - 18.0 * bird.sizeMultiplier, dir, 16, Color.web("#D7CCC8"));
  }
  static blackSky(bird) {
    VultureSpecials.reset(bird, false);
    bird.vultureBlackSkyTimer = Bird.VULTURE_BLACK_SKY_FRAMES;
    bird.vultureBlackSkySpawnTimer = Bird.VULTURE_BLACK_SKY_WAVE_INTERVAL;
    bird.vultureBlackSkyCrowsSpawned = 0;
    bird.vultureBlackSkyWaveIndex = 0;
    bird.vultureBlackSkyFinalHit = false;
    Arrays.fill(bird.vultureBlackSkyHit, false);
    bird.carrionSwarmTimer = Math.max(bird.carrionSwarmTimer, Bird.VULTURE_BLACK_SKY_FRAMES + 48);
    bird.crowSwarmCooldown = 0;
    bird.specialCooldown = 0;
    bird.specialMaxCooldown = 0;
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 62));
    bird.vx *= 0.35;
    bird.vy = Math.min(bird.vy, -5.0);
    bird.game.match.addToKillFeed(bird.shortName() + " opened the Black Sky Feast!");
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 30);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 12);
    bird.vultureBlackSkyCrowsSpawned += VultureSpecials.spawnCrowWave(bird, Bird.VULTURE_BLACK_SKY_INITIAL_CROWS, 720.0, 1.34);
    VultureSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY(), bird.facingDirection(), 120, Color.BLACK);
  }
  static handleState(bird, specialHeld) {
    if (bird.vultureCallTimer > 0) {
      VultureSpecials.handleCall(bird, specialHeld);
    }
    if (bird.type !== 'VULTURE') {
      return;
    }
    if (bird.isNullRockForm()) {
      VultureSpecials.handleNullRockState(bird);
      return;
    }
    VultureSpecials.handleGlide(bird);
    VultureSpecials.handleThermal(bird);
    VultureSpecials.handleBait(bird);
    VultureSpecials.handleBlackSky(bird);
  }
  static handleCall(bird, specialHeld) {
    bird.vultureCallTimer--;
    bird.vultureCallHoldFrames++;
    bird.vx *= bird.isOnGround() ? 0.78 : 0.9;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy, 2.4);
    }
    let maxCrows = bird.vultureCallUltimate ? Bird.VULTURE_CALL_MAX_CROWS + 2 : Bird.VULTURE_CALL_MAX_CROWS;
    let nextCallFrame = Bird.VULTURE_CALL_SPAWN_INTERVAL * bird.vultureCallCrowsSummoned;
    if (specialHeld && bird.vultureCallCrowsSummoned < maxCrows && bird.vultureCallHoldFrames >= nextCallFrame) {
      if (!VultureSpecials.spawnCallCrow(bird, bird.vultureCallUltimate)) {
        bird.vultureCallTimer = Math.min(bird.vultureCallTimer, 3);
      }
    }
    if (!specialHeld && bird.vultureCallHoldFrames > 8) {
      bird.vultureCallTimer = Math.min(bird.vultureCallTimer, 6);
    }
    if (!bird.vultureCallUltimate && bird.vultureCrowTicks <= 0 && bird.vultureCallHoldFrames > 8) {
      bird.vultureCallTimer = Math.min(bird.vultureCallTimer, 3);
    }
    if (bird.vultureCallCrowsSummoned >= maxCrows && bird.vultureCallHoldFrames > Bird.VULTURE_CALL_SPAWN_INTERVAL) {
      bird.vultureCallTimer = Math.min(bird.vultureCallTimer, 3);
    }
    if ((bird.vultureCallHoldFrames & 3) === 0) {
      VultureSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyCenterY() - 16.0 * bird.sizeMultiplier, bird.facingDirection(), bird.vultureCallUltimate ? 5 : 3, bird.vultureCallUltimate ? Color.GOLD : Color.web("#2B1B34"));
    }
    if (bird.vultureCallTimer <= 0) {
      let reuse = bird.vultureCallUltimate ? 34 + bird.vultureCallCrowsSummoned * 12 : Bird.VULTURE_NEUTRAL_REUSE_FRAMES;
      bird.vultureNeutralReuseTimer = Math.max(bird.vultureNeutralReuseTimer, reuse);
      bird.specialCooldown = 0;
      bird.specialMaxCooldown = 0;
      bird.crowSwarmCooldown = 0;
      bird.vultureCallHoldFrames = 0;
      bird.vultureCallCrowsSummoned = 0;
      bird.vultureCallUltimate = false;
    }
  }
  static handleGlide(bird) {
    if (bird.vultureGlideTimer <= 0) {
      return;
    }
    let dir = bird.vultureGlideDirection === 0 ? bird.facingDirection() : bird.vultureGlideDirection;
    bird.facingRight = dir > 0;
    let total = Bird.VULTURE_GLIDE_FRAMES + (bird.vultureGlideUltimate ? 8 : 0);
    let progress = 1.0 - clamp(bird.vultureGlideTimer / Math.max(1, total), 0.0, 1.0);
    let speed = (bird.vultureGlideUltimate ? 20.0 : 16.4) * (0.72 + 0.28 * Math.cos(progress * Math.PI * 0.5));
    if (bird.vultureGlideTimer > 5) {
      bird.vx = dir * speed;
      bird.vy = Math.min(bird.vy * 0.74, bird.vultureGlideUltimate ? 0.2 : 0.8);
    } else {
      bird.vx *= 0.86;
      bird.vy *= 0.92;
    }
    VultureSpecials.applyGlideHits(bird);
    if ((bird.vultureGlideTimer & 1) === 0) {
      VultureSpecials.emitBurst(bird, bird.bodyCenterX() - dir * 48.0 * bird.sizeMultiplier, bird.bodyCenterY() + 4.0 * bird.sizeMultiplier, -dir, bird.vultureGlideUltimate ? 5 : 3, bird.vultureGlideUltimate ? Color.GOLD : Color.web("#263238"));
    }
    bird.vultureGlideTimer--;
    if (bird.vultureGlideTimer <= 0) {
      bird.vultureGlideUltimate = false;
      Arrays.fill(bird.vultureGlideHit, false);
    }
  }
  static applyGlideHits(bird) {
    let dir = bird.vultureGlideDirection === 0 ? bird.facingDirection() : bird.vultureGlideDirection;
    let hitX = bird.bodyCenterX() + dir * 66.0 * bird.sizeMultiplier;
    let hitY = bird.bodyCenterY() + 3.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.vultureGlideHit.length) { continue; }
      if (bird.vultureGlideHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - hitX;
      let forward = dx * dir;
      if (forward < -other.combatHalfWidth() * 0.65) { continue; }
      if (forward > (bird.vultureGlideUltimate ? 142.0 : 118.0) * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      let dy = Math.abs(other.bodyCenterY() - hitY);
      if (dy > (bird.vultureGlideUltimate ? 74.0 : 60.0) * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.vultureGlideHit[other.playerIndex] = true;
      let assists = VultureSpecials.consumeNearbyOwnedCrows(bird, hitX, hitY, (bird.vultureGlideUltimate ? 190.0 : 150.0) * bird.sizeMultiplier, bird.vultureGlideUltimate ? 2 : 1);
      let dealt = VultureSpecials.dealDamage(bird, other, (bird.vultureGlideUltimate ? 15 : 11) + assists * 3, dir * ((bird.vultureGlideUltimate ? 15.0 : 11.5) + assists * 2.2), (bird.vultureGlideUltimate ? -5.8 : -4.2) - assists * 1.4, assists > 0 ? "dove with a crow through" : "gravewind-glided through", bird.vultureGlideUltimate ? 22 : 14, assists > 0 ? Color.web("#151515") : Color.web("#455A64"));
      if (dealt > 0) {
        bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, assists > 0 ? 10 : 6);
      }
    }
  }
  static handleThermal(bird) {
    if (bird.vultureThermalTimer <= 0) {
      return;
    }
    let total = Bird.VULTURE_THERMAL_FRAMES + (bird.vultureThermalUltimate ? 10 : 0);
    let dir = bird.horizontalInputDirection();
    if (dir !== 0) {
      bird.facingRight = dir > 0;
      let desired = dir * (bird.vultureThermalUltimate ? 8.2 : 6.4);
      bird.vx += (desired - bird.vx) * 0.16;
    } else {
      bird.vx *= 0.98;
    }
    if (bird.vultureThermalTimer > total * 0.42) {
      bird.vy = Math.min(bird.vy, bird.vultureThermalUltimate ? -10.4 : -8.8);
    } else {
      bird.vy = Math.min(bird.vy, bird.vultureThermalUltimate ? -3.8 : -2.6);
    }
    bird.canDoubleJump = true;
    VultureSpecials.steerOwnedCrowsAroundVulture(bird);
    VultureSpecials.applyThermalHits(bird);
    if ((bird.vultureThermalTimer & 2) === 0) {
      VultureSpecials.emitBurst(bird, bird.bodyCenterX(), bird.bodyBottomY() - 8.0 * bird.sizeMultiplier, bird.facingDirection(), bird.vultureThermalUltimate ? 6 : 4, bird.vultureThermalUltimate ? Color.GOLD : Color.web("#CFD8DC"));
    }
    bird.vultureThermalTimer--;
    if (bird.vultureThermalTimer <= 0) {
      bird.vultureThermalUltimate = false;
      Arrays.fill(bird.vultureThermalHitCooldown, 0);
    }
  }
  static applyThermalHits(bird) {
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 18.0 * bird.sizeMultiplier;
    let reach = (bird.vultureThermalUltimate ? 94.0 : 76.0) * bird.sizeMultiplier;
    let height = (bird.vultureThermalUltimate ? 156.0 : 126.0) * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.vultureThermalHitCooldown.length) { continue; }
      if (bird.vultureThermalHitCooldown[other.playerIndex] > 0) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > reach + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > height * 0.55 + other.combatHalfHeight()) { continue; }
      bird.vultureThermalHitCooldown[other.playerIndex] = bird.vultureThermalUltimate ? 7 : 9;
      let pushDir = Math.sign(dx);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      VultureSpecials.dealDamage(bird, other, bird.vultureThermalUltimate ? 7 : 5, pushDir * (bird.vultureThermalUltimate ? 5.2 : 3.6), bird.vultureThermalUltimate ? -10.5 : -8.0, "thermal-lifted", bird.vultureThermalUltimate ? 14 : 8, bird.vultureThermalUltimate ? Color.GOLD : Color.web("#B0BEC5"));
    }
  }
  static handleBait(bird) {
    if (bird.vultureBait === null) {
      return;
    }
    let bait = bird.vultureBait;
    bait.ageFrames++;
    bait.lifeFrames--;
    if (bait.damageFlash > 0) {
      bait.damageFlash--;
    }
    if (bait.damageCooldown > 0) {
      bait.damageCooldown--;
    }
    if (bait.lifeFrames <= 0 || bird.health <= 0) {
      VultureSpecials.removeBaitCrows(bird, bait);
      bird.vultureBait = null;
      return;
    }
    if (!bait.releasedCrows) {
      bait.callFrames--;
      if (VultureSpecials.tryDestroyBait(bird, bait)) {
        return;
      }
      if (bait.callFrames <= 0) {
        VultureSpecials.releaseBaitCrows(bird, bait);
      }
    } else {
      VultureSpecials.updateBaitCrowSwarm(bird, bait);
    }
    if ((bait.ageFrames & 7) === 0) {
      VultureSpecials.emitBurst(bird, bait.x, bait.y - 18.0 * bird.sizeMultiplier, 0.0, bait.ultimate ? 4 : 2, bait.releasedCrows ? Color.web("#1A121F") : Color.web("#D7CCC8"));
    }
  }
  static tryDestroyBait(bird, bait) {
    if (!bait.armed() || bait.damageCooldown > 0) {
      return false;
    }
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.attackAnimationTimer <= 0 && other.vultureGlideTimer <= 0 && other.bladeStormFrames <= 0) { continue; }
      let dx = other.bodyCenterX() - bait.x;
      let dy = other.bodyCenterY() - (bait.y - 22.0 * bird.sizeMultiplier);
      if (Math.abs(dx) > 62.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 54.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bait.health--;
      bait.damageFlash = 10;
      bait.damageCooldown = 12;
      VultureSpecials.emitBurst(bird, bait.x, bait.y - 20.0 * bird.sizeMultiplier, Math.sign(dx), 12, Color.web("#EF5350"));
      if (bait.health <= 0) {
        bird.game.match.addToKillFeed(other.shortName() + " broke " + bird.shortName() + "'s offering!");
        VultureSpecials.removeBaitCrows(bird, bait);
        bird.vultureBait = null;
        return true;
      }
      return false;
    }
    return false;
  }
  static releaseBaitCrows(bird, bait) {
    bait.releasedCrows = true;
    bait.spawnCooldown = 0;
    VultureSpecials.updateBaitCrowSwarm(bird, bait);
    bird.game.match.addToKillFeed(bird.shortName() + "'s offering drew the flock!");
    VultureSpecials.emitBurst(bird, bait.x, bait.y - 24.0 * bird.sizeMultiplier, 0.0, bait.ultimate ? 36 : 24, bait.ultimate ? Color.GOLD : Color.web("#21162B"));
  }
  static updateBaitCrowSwarm(bird, bait) {
    let maxCrows = bait.ultimate ? Bird.VULTURE_BAIT_MAX_CROWS + 2 : 8;
    if (bait.crowsReleased >= maxCrows) {
      return;
    }
    if (bait.spawnCooldown > 0) {
      bait.spawnCooldown--;
      return;
    }
    let waveSize = bait.crowsReleased >= 8 ? 3 : bait.crowsReleased >= 4 ? 2 : 1;
    if (bait.ultimate && bait.crowsReleased >= 6) {
      waveSize++;
    }
    waveSize = Math.min(waveSize, maxCrows - bait.crowsReleased);
    for (let i = 0; i < waveSize; i++) {
      VultureSpecials.spawnBaitCrow(bird, bait, bait.crowsReleased + i);
    }
    bait.crowsReleased += waveSize;
    bait.spawnCooldown = Math.max(22, (bait.ultimate ? Bird.VULTURE_BAIT_CROW_SPAWN_INTERVAL - 8 : Bird.VULTURE_BAIT_CROW_SPAWN_INTERVAL) - bait.crowsReleased * 2);
  }
  static spawnBaitCrow(bird, bait, index) {
    let anchorY = bait.y - 58.0 * bird.sizeMultiplier;
    let angle = -Math.PI / 2.0 + index * 0.76 + (random() - 0.5) * 0.26;
    let spawnRadius = (42.0 + random() * 44.0) * bird.sizeMultiplier;
    let spawnX = bait.x + Math.cos(angle) * spawnRadius;
    let spawnY = anchorY + Math.sin(angle) * spawnRadius * 0.62;
    let guardRadius = (bait.ultimate ? 170.0 : 135.0) * bird.sizeMultiplier;
    let crow = VultureSpecials.spawnCrow(bird, spawnX, spawnY, null, bait.ultimate, 1.0);
    crow.withAnchorGuard(bait.x, anchorY, guardRadius, bait.lifeFrames + 30);
    let tangent = angle + Math.PI * 0.5;
    crow.vx += Math.cos(tangent) * (bait.ultimate ? 2.4 : 1.8);
    crow.vy += Math.sin(tangent) * (bait.ultimate ? 2.0 : 1.5) - 1.0;
  }
  static removeBaitCrows(bird, bait) {
    if (bait === null) {
      return;
    }
    let anchorY = bait.y - 58.0 * bird.sizeMultiplier;
    for (let it = iter(bird.game.crowMinions); it.hasNext(); ) {
      let crow = it.next();
      if (crow.owner === bird && crow.guardsAnchorNear(bait.x, anchorY, 12.0 * bird.sizeMultiplier)) {
        VultureSpecials.emitBurst(bird, crow.x, crow.y, 0.0, 8, Color.web("#21162B"));
        it.remove();
      }
    }
  }
  static handleBlackSky(bird) {
    if (bird.vultureBlackSkyTimer <= 0) {
      return;
    }
    bird.vultureBlackSkyTimer--;
    bird.vultureBlackSkySpawnTimer--;
    bird.carrionSwarmTimer = Math.max(bird.carrionSwarmTimer, 2);
    bird.vx *= 0.94;
    if (!bird.isOnGround()) {
      bird.vy = Math.min(bird.vy * 0.88, 0.6);
    }
    if (bird.vultureBlackSkySpawnTimer <= 0 && bird.vultureBlackSkyCrowsSpawned < Bird.VULTURE_BLACK_SKY_TARGET_CROWS) {
      let remaining = Bird.VULTURE_BLACK_SKY_TARGET_CROWS - bird.vultureBlackSkyCrowsSpawned;
      let waveSize = Math.min(remaining, 4 + (bird.vultureBlackSkyWaveIndex % 3 === 2 ? 1 : 0));
      let spread = 820.0 + Math.min(4, bird.vultureBlackSkyWaveIndex) * 55.0;
      let speed = 1.36 + Math.min(6, bird.vultureBlackSkyWaveIndex) * 0.025;
      bird.vultureBlackSkyCrowsSpawned += VultureSpecials.spawnCrowWave(bird, waveSize, spread, speed);
      bird.vultureBlackSkyWaveIndex++;
      bird.vultureBlackSkySpawnTimer = Bird.VULTURE_BLACK_SKY_WAVE_INTERVAL;
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 60.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = centerX - other.bodyCenterX();
      let dy = centerY - other.bodyCenterY();
      if (Math.abs(dx) > 980.0 + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 520.0 + other.combatHalfHeight()) { continue; }
      let pullScale = bird.vultureBlackSkyTimer <= Bird.VULTURE_BLACK_SKY_FINAL_FRAME + 18 ? 1.45 : 1.0;
      other.vx += Math.sign(dx) * 0.24 * pullScale;
      other.vy += Math.sign(dy) * 0.09 * pullScale - 0.07;
    }
    if (!bird.vultureBlackSkyFinalHit && bird.vultureBlackSkyTimer <= Bird.VULTURE_BLACK_SKY_FINAL_FRAME) {
      bird.vultureBlackSkyFinalHit = true;
      VultureSpecials.applyBlackSkyFinalHit(bird);
      bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, 34);
      bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, 14);
    }
    if ((bird.vultureBlackSkyTimer & 3) === 0) {
      VultureSpecials.emitBurst(bird, centerX + (bird.game.nextParticleRandom() - 0.5) * 220.0 * bird.sizeMultiplier, centerY + (bird.game.nextParticleRandom() - 0.5) * 160.0 * bird.sizeMultiplier, 0.0, 5, Color.BLACK);
    }
    if (bird.vultureBlackSkyTimer <= 0) {
      Arrays.fill(bird.vultureBlackSkyHit, false);
    }
  }
  static applyBlackSkyFinalHit(bird) {
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 40.0 * bird.sizeMultiplier;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      if (other.playerIndex < 0 || other.playerIndex >= bird.vultureBlackSkyHit.length) { continue; }
      if (bird.vultureBlackSkyHit[other.playerIndex]) { continue; }
      let dx = other.bodyCenterX() - centerX;
      let dy = other.bodyCenterY() - centerY;
      if (Math.abs(dx) > 760.0 * bird.sizeMultiplier + other.combatHalfWidth()) { continue; }
      if (Math.abs(dy) > 420.0 * bird.sizeMultiplier + other.combatHalfHeight()) { continue; }
      bird.vultureBlackSkyHit[other.playerIndex] = true;
      let pushDir = Math.sign(dx);
      if (pushDir === 0.0) {
        pushDir = bird.facingDirection();
      }
      VultureSpecials.dealDamage(bird, other, 23, pushDir * 14.5, -16.0, "feasted on", 36, Color.BLACK);
    }
    bird.vultureBlackSkyCrowsSpawned += VultureSpecials.spawnCrowWave(bird, Bird.VULTURE_BLACK_SKY_FINAL_CROWS, 560.0, 1.48);
    VultureSpecials.emitBurst(bird, centerX, centerY, bird.facingDirection(), 130, Color.BLACK);
  }
  static spawnCallCrow(bird, ultimate) {
    if (!ultimate) {
      if (bird.vultureCrowTicks <= 0 || VultureSpecials.ownedCrowCount(bird) >= 7) {
        return false;
      }
      VultureSpecials.consumeCrowTick(bird);
    }
    let dir = bird.facingDirection();
    let lift = -28.0 - bird.vultureCallCrowsSummoned * 8.0;
    let spawnX = bird.bodyCenterX() - dir * (18.0 + bird.vultureCallCrowsSummoned * 8.0) * bird.sizeMultiplier;
    let spawnY = bird.bodyCenterY() + lift * bird.sizeMultiplier;
    let crow = VultureSpecials.spawnCrow(bird, spawnX, spawnY, VultureSpecials.nearestTarget(bird, spawnX, spawnY, 700.0), ultimate, ultimate ? 1.1 : 1.0);
    crow.vx += dir * (ultimate ? 4.8 : 3.4);
    crow.vy -= ultimate ? 4.0 : 3.0;
    bird.vultureCallCrowsSummoned++;
    return true;
  }
  static consumeCrowTick(bird) {
    bird.vultureCrowTicks = Math.max(0, bird.vultureCrowTicks - 1);
    if (bird.vultureCrowTicks < Bird.VULTURE_CROW_TICK_MAX && bird.vultureCrowTickRechargeTimer <= 0) {
      bird.vultureCrowTickRechargeTimer = Bird.VULTURE_CROW_TICK_RECHARGE_FRAMES;
    }
  }
  static updateCrowTicks(bird, gameSpeed) {
    if (bird.type !== 'VULTURE' || bird.isNullRockForm()) {
      return;
    }
    if (bird.vultureCrowTicks >= Bird.VULTURE_CROW_TICK_MAX) {
      bird.vultureCrowTicks = Bird.VULTURE_CROW_TICK_MAX;
      bird.vultureCrowTickRechargeTimer = 0;
      return;
    }
    if (bird.vultureCrowTickRechargeTimer <= 0) {
      bird.vultureCrowTickRechargeTimer = Bird.VULTURE_CROW_TICK_RECHARGE_FRAMES;
      return;
    }
    bird.vultureCrowTickRechargeTimer = Math.max(0, Math.trunc((bird.vultureCrowTickRechargeTimer - gameSpeed)));
    if (bird.vultureCrowTickRechargeTimer <= 0) {
      bird.vultureCrowTicks = Math.min(Bird.VULTURE_CROW_TICK_MAX, bird.vultureCrowTicks + 1);
      if (bird.vultureCrowTicks < Bird.VULTURE_CROW_TICK_MAX) {
        bird.vultureCrowTickRechargeTimer = Bird.VULTURE_CROW_TICK_RECHARGE_FRAMES;
      }
    }
  }
  static spawnCrow(bird, spawnX, spawnY, target, ultimate, speedMultiplier) {
    let crow = new CrowMinion(spawnX, spawnY, target).withVariant(CrowMinion.VARIANT_ALLIED_CROW).withSpeedMultiplier(speedMultiplier).withOverflowProtectionFrames(ultimate ? 140 : 80);
    crow.owner = bird;
    crow.life = Math.max(crow.life, ultimate ? 2 : 1);
    crow.hasCrown = ultimate;
    bird.game.crowMinions.push(crow);
    return crow;
  }
  static spawnCrowWave(bird, count, horizontalSpread, speedMultiplier) {
    let spawned = 0;
    for (let i = 0; i < count; i++) {
      let spawnX = clamp(bird.bodyCenterX() + (random() - 0.5) * horizontalSpread, bird.usesIslandBounds() ? bird.game.battlefieldLeftBound() - 120.0 : -120.0, bird.usesIslandBounds() ? bird.game.battlefieldRightBound() + 120.0 : 6000 + 120.0);
      let spawnY = bird.bodyCenterY() - (360.0 + random() * 260.0) * bird.sizeMultiplier;
      let target = VultureSpecials.nearestTarget(bird, spawnX, spawnY, 1200.0);
      let crow = VultureSpecials.spawnCrow(bird, spawnX, spawnY, target, true, speedMultiplier);
      let targetX = target === null ? bird.bodyCenterX() : target.bodyCenterX();
      let targetY = target === null ? bird.bodyCenterY() : target.bodyCenterY();
      let dx = targetX - spawnX;
      let dy = targetY - spawnY;
      let len = Math.max(1.0, Math.hypot(dx, dy));
      crow.vx += dx / len * (4.4 + random() * 2.8);
      crow.vy += dy / len * (5.0 + random() * 3.2);
      spawned++;
    }
    return spawned;
  }
  static nearestTarget(bird, sourceX, sourceY, maxRange) {
    let best = null;
    let bestSq = maxRange * maxRange;
    for (let other of bird.game.players) {
      if (!bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - sourceX;
      let dy = other.bodyCenterY() - sourceY;
      let distSq = dx * dx + dy * dy;
      if (distSq < bestSq) {
        bestSq = distSq;
        best = other;
      }
    }
    return best;
  }
  static ownedCrowCount(bird) {
    let count = 0;
    for (let crow of bird.game.crowMinions) {
      if (crow.owner === bird) {
        count++;
      }
    }
    return count;
  }
  static consumeNearbyOwnedCrows(bird, centerX, centerY, radius, maxCount) {
    let count = 0;
    let radiusSq = radius * radius;
    for (let it = iter(bird.game.crowMinions); it.hasNext() && count < maxCount; ) {
      let crow = it.next();
      if (crow.owner !== bird) { continue; }
      let dx = crow.x - centerX;
      let dy = crow.y - centerY;
      if (dx * dx + dy * dy > radiusSq) { continue; }
      VultureSpecials.emitBurst(bird, crow.x, crow.y, Math.sign(dx), 18, Color.BLACK);
      it.remove();
      count++;
    }
    return count;
  }
  static steerOwnedCrowsAroundVulture(bird) {
    let index = 0;
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY() - 10.0 * bird.sizeMultiplier;
    for (let crow of bird.game.crowMinions) {
      if (crow.owner !== bird || index >= 8) { continue; }
      let dx = crow.x - centerX;
      let dy = crow.y - centerY;
      if (dx * dx + dy * dy > 360.0 * 360.0) { continue; }
      let angle = bird.vultureThermalTimer * 0.24 + index * (Math.PI * 2.0 / 3.0);
      let targetX = centerX + Math.cos(angle) * 92.0 * bird.sizeMultiplier;
      let targetY = centerY + Math.sin(angle) * 58.0 * bird.sizeMultiplier;
      crow.vx += (targetX - crow.x) * 0.035;
      crow.vy += (targetY - crow.y) * 0.035;
      crow.retargetCooldown = Math.max(crow.retargetCooldown, 5);
      index++;
    }
  }
  static baitSurfaceY(bird, baitX) {
    let bestY = bird.hasSolidGroundFloorUnderBody() ? 2400 : Infinity;
    let sourceY = bird.bodyBottomY() - 18.0 * bird.sizeMultiplier;
    for (let p of bird.game.platforms) {
      let isCaveCeiling = bird.game.selectedMap === 'CAVE' && p.y <= 1 && p.h >= 60 && p.w >= 6000 - 10;
      if (isCaveCeiling || p.w <= 0 || p.h <= 0) { continue; }
      if (baitX < p.x - 24.0 || baitX > p.x + p.w + 24.0) { continue; }
      if (p.y < sourceY - 34.0) { continue; }
      if (p.y < bestY) {
        bestY = p.y;
      }
    }
    return Number.isFinite(bestY) ? bestY : bird.bodyBottomY() + 8.0 * bird.sizeMultiplier;
  }
  static dealDamage(bird, other, rawDamage, launchX, launchY, verb, stunFrames, particleColor) {
    if (other === null) {
      return 0;
    }
    let oldHealth = other.health;
    let dealt = Math.trunc(bird.applyDamageTo(other, rawDamage));
    if (dealt <= 0) {
      return 0;
    }
    bird.game.damageDealt[bird.playerIndex] += dealt;
    other.vx += launchX;
    other.vy += launchY;
    other.applyStun(stunFrames);
    if (other.health <= 0 && oldHealth > 0) {
      bird.game.eliminations[bird.playerIndex]++;
    }
    bird.game.match.addToKillFeed(bird.shortName() + " " + verb + " " + other.shortName() + "! -" + dealt + " HP");
    bird.game.match.sounds.playHitSound(dealt);
    VultureSpecials.emitBurst(bird, other.bodyCenterX(), other.bodyCenterY(), Math.sign(launchX), 14, particleColor);
    return dealt;
  }
  static emitBurst(bird, centerX, centerY, dir, count, color) {
    let particles = bird.scaledParticleCount(count);
    let baseAngle = dir === 0.0 ? -Math.PI / 2.0 : (dir > 0.0 ? 0.0 : Math.PI);
    for (let i = 0; i < particles; i++) {
      let angle = dir === 0.0 ? bird.game.nextParticleRandom() * Math.PI * 2.0 : baseAngle + (bird.game.nextParticleRandom() - 0.5) * 1.45;
      let speed = 1.4 + bird.game.nextParticleRandom() * 7.2;
      let shade = color === Color.BLACK ? (bird.game.nextParticleRandom() < 0.5 ? Color.web("#050308") : Color.web("#190B1F")) : color;
      bird.game.particles.push(new Particle(centerX + (bird.game.nextParticleRandom() - 0.5) * 18.0 * bird.sizeMultiplier, centerY + (bird.game.nextParticleRandom() - 0.5) * 16.0 * bird.sizeMultiplier, Math.cos(angle) * speed, Math.sin(angle) * speed - 1.3, shade.deriveColor(0, 1, 1, 0.68 + bird.game.nextParticleRandom() * 0.18)));
    }
  }
  static nullRock(bird, ultimate) {
    switch (bird.selectVultureSpecialVariant()) {
      case 'NEUTRAL': {
        VultureSpecials.nullRockNeutral(bird, ultimate);
        break;
      }
      case 'SIDE': {
        VultureSpecials.nullRockSide(bird, ultimate);
        break;
      }
      case 'UP': {
        VultureSpecials.nullRockUp(bird, ultimate);
        break;
      }
      case 'DOWN': {
        VultureSpecials.nullRockDown(bird, ultimate);
        break;
      }
    }
  }
  static nullRockNeutral(bird, ultimate) {
    VultureSpecials.beginNullRockSpecial(bird, 'NEUTRAL', ultimate);
    bird.game.summonNullRockSpecialFlock(bird, ultimate);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 28 : 20);
    bird.game.hitstopFrames = Math.max(bird.game.hitstopFrames, ultimate ? 10 : 7);
    bird.carrionSwarmTimer = ultimate ? 240 : 180;
    VultureSpecials.emitNullRockBurst(bird, ultimate ? 210 : 145, ultimate);
  }
  static nullRockSide(bird, ultimate) {
    VultureSpecials.beginNullRockSpecial(bird, 'SIDE', ultimate);
    let target = VultureSpecials.closestNullRockTarget(bird);
    bird.nullRockLaserTimer = Bird.NULL_ROCK_LASER_FRAMES;
    bird.nullRockLaserUltimate = ultimate;
    bird.nullRockLaserFired = false;
    bird.nullRockLaserTargetIndex = target !== null ? target.playerIndex : -1;
    let fallbackDir = bird.facingDirection();
    bird.nullRockLaserTargetX = target !== null ? target.bodyCenterX() : bird.bodyCenterX() + fallbackDir * 1600.0;
    bird.nullRockLaserTargetY = target !== null ? target.bodyCenterY() : bird.bodyCenterY();
    if (target !== null) {
      bird.facingRight = target.bodyCenterX() >= bird.bodyCenterX();
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, Bird.NULL_ROCK_LASER_FRAMES));
    bird.vx *= 0.18;
    bird.vy = Math.min(bird.vy, 1.0);
    bird.game.match.addToKillFeed(bird.shortName() + " fixes its divine gaze on the nearest enemy.");
  }
  static nullRockUp(bird, ultimate) {
    VultureSpecials.beginNullRockSpecial(bird, 'UP', ultimate);
    bird.nullRockLiftTimer = Bird.NULL_ROCK_LIFT_FRAMES;
    bird.nullRockLiftUltimate = ultimate;
    bird.vy = Math.min(bird.vy, ultimate ? -16.5 : -13.5);
    bird.vx *= 0.55;
    VultureSpecials.spawnNullRockHenchmen(bird, 3, ultimate);
    bird.carrionSwarmTimer = Math.max(bird.carrionSwarmTimer, 80);
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 20 : 14);
    bird.game.match.addToKillFeed(bird.shortName() + " is lifted by three vulture henchmen!");
    VultureSpecials.emitNullRockBurst(bird, ultimate ? 120 : 78, ultimate);
  }
  static nullRockDown(bird, ultimate) {
    VultureSpecials.beginNullRockSpecial(bird, 'DOWN', ultimate);
    let target = VultureSpecials.closestNullRockTarget(bird);
    let targetX = target !== null ? target.bodyCenterX() : bird.bodyCenterX();
    let targetY = target !== null ? target.bodyCenterY() : 2400 - 80.0;
    bird.nullRockSpearTimer = Bird.NULL_ROCK_SPEAR_FRAMES;
    bird.nullRockSpearCount = ultimate ? Bird.NULL_ROCK_MAX_SPEARS : 5;
    bird.nullRockSpearUltimate = ultimate;
    Arrays.fill(bird.nullRockSpearSpent, true);
    let spacing = ultimate ? 118.0 : 142.0;
    let centerIndex = (bird.nullRockSpearCount - 1) * 0.5;
    for (let i = 0; i < bird.nullRockSpearCount; i++) {
      bird.nullRockSpearX[i] = targetX + (i - centerIndex) * spacing;
      bird.nullRockSpearY[i] = Math.max(-260.0, targetY - 940.0 - (i % 2) * 110.0);
      bird.nullRockSpearDelay[i] = 22 + i * (ultimate ? 6 : 8);
      bird.nullRockSpearSpent[i] = false;
    }
    bird.attackAnimationTimer = Math.max(bird.attackAnimationTimer, poseFrames(bird, 56));
    bird.vx *= 0.28;
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, ultimate ? 24 : 17);
    bird.game.match.addToKillFeed(bird.shortName() + " condemns the arena to a rain of bloodied spears.");
  }
  static nullRockSpecialCooldown(bird, ultimate) {
    let cpu = bird.playerIndex >= 0 && bird.playerIndex < bird.game.isAI.length && bird.game.isAI[bird.playerIndex];
    let frames = 0;
    if (cpu) {
      let level = bird.game.getCpuLevel(bird.playerIndex);
      frames = 1140 - (level - 1) * 65;
    } else {
      frames = 540;
    }
    if (ultimate) { frames -= 90; }
    return Math.max(480, frames);
  }
  static usesGlobalNullRockCooldown(bird) {
    return bird !== null && bird.playerIndex >= 0 && bird.playerIndex < bird.game.isAI.length && bird.game.isAI[bird.playerIndex];
  }
  static nullRockPlayerCooldownFrames(variant, ultimate) {
    let frames = (() => { switch (variant) {
      case 'NEUTRAL': {
        return VultureSpecials.NULL_ROCK_NEUTRAL_REUSE_FRAMES;
      }
      case 'SIDE': {
        return VultureSpecials.NULL_ROCK_SIDE_REUSE_FRAMES;
      }
      case 'UP': {
        return VultureSpecials.NULL_ROCK_UP_REUSE_FRAMES;
      }
      case 'DOWN': {
        return VultureSpecials.NULL_ROCK_DOWN_REUSE_FRAMES;
      }
    } })();
    return ultimate ? Math.max(300, frames - 90) : frames;
  }
  static nullRockSelectedCooldown(bird, variant) {
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return bird.nullRockNeutralReuseTimer;
      }
      case 'SIDE': {
        return bird.nullRockSideReuseTimer;
      }
      case 'UP': {
        return bird.nullRockUpReuseTimer;
      }
      case 'DOWN': {
        return bird.nullRockDownReuseTimer;
      }
    } })();
  }
  static applyNullRockRecoveryCooldown(bird, cooldown) {
    let safeCooldown = Math.max(0, cooldown);
    if (VultureSpecials.usesGlobalNullRockCooldown(bird)) {
      bird.crowSwarmCooldown = Math.max(bird.crowSwarmCooldown, safeCooldown);
      bird.specialCooldown = Math.max(bird.specialCooldown, safeCooldown);
      bird.specialMaxCooldown = Math.max(bird.specialMaxCooldown, safeCooldown);
      return;
    }
    bird.nullRockNeutralReuseTimer = Math.max(bird.nullRockNeutralReuseTimer, safeCooldown);
    bird.nullRockSideReuseTimer = Math.max(bird.nullRockSideReuseTimer, safeCooldown);
    bird.nullRockUpReuseTimer = Math.max(bird.nullRockUpReuseTimer, safeCooldown);
    bird.nullRockDownReuseTimer = Math.max(bird.nullRockDownReuseTimer, safeCooldown);
  }
  static ownedNullRockHenchmanCount(bird) {
    let count = 0;
    for (let crow of bird.game.crowMinions) {
      if (crow.owner === bird && crow.effectiveVariant() === CrowMinion.VARIANT_VULTURE_HENCHMAN) {
        count++;
      }
    }
    return count;
  }
  static beginNullRockSpecial(bird, variant, ultimate) {
    if (VultureSpecials.usesGlobalNullRockCooldown(bird)) {
      let cooldown = VultureSpecials.nullRockSpecialCooldown(bird, ultimate);
      bird.crowSwarmCooldown = cooldown;
      bird.specialCooldown = cooldown;
      bird.specialMaxCooldown = cooldown;
    } else {
      let cooldown = VultureSpecials.nullRockPlayerCooldownFrames(variant, ultimate);
      switch (variant) {
        case 'NEUTRAL': {
          bird.nullRockNeutralReuseTimer = cooldown;
          break;
        }
        case 'SIDE': {
          bird.nullRockSideReuseTimer = cooldown;
          break;
        }
        case 'UP': {
          bird.nullRockUpReuseTimer = cooldown;
          break;
        }
        case 'DOWN': {
          bird.nullRockDownReuseTimer = cooldown;
          break;
        }
      }
      bird.crowSwarmCooldown = 0;
      bird.specialCooldown = 0;
      bird.specialMaxCooldown = 0;
    }
    bird.nullRockSpecialCycle = mod(bird.nullRockSpecialCycle + 1, 4);
    bird.isBlocking = false;
    bird.shieldHoldVisual = 0.0;
  }
  static handleNullRockState(bird) {
    VultureSpecials.handleNullRockLaser(bird);
    VultureSpecials.handleNullRockLift(bird);
    VultureSpecials.handleNullRockSpears(bird);
  }
  static handleNullRockLaser(bird) {
    if (bird.nullRockLaserTimer <= 0) { return; }
    let elapsed = Bird.NULL_ROCK_LASER_FRAMES - bird.nullRockLaserTimer;
    if (elapsed < Bird.NULL_ROCK_LASER_WINDUP_FRAMES) {
      let target = VultureSpecials.playerAt(bird, bird.nullRockLaserTargetIndex);
      if (target !== null && target.health > 0 && bird.canDamageTarget(target)) {
        bird.nullRockLaserTargetX = target.bodyCenterX();
        bird.nullRockLaserTargetY = target.bodyCenterY();
        bird.facingRight = target.bodyCenterX() >= bird.bodyCenterX();
      }
      bird.vx *= 0.72;
      bird.vy = Math.min(bird.vy, 1.5);
    } else { if (!bird.nullRockLaserFired) {
      VultureSpecials.fireNullRockLaser(bird);
      bird.nullRockLaserFired = true;
    } }
    bird.nullRockLaserTimer--;
  }
  static fireNullRockLaser(bird) {
    let preservedHitstop = bird.game.hitstopFrames;
    let dir = bird.facingDirection();
    let startX = bird.bodyCenterX() + dir * 30.0 * bird.sizeMultiplier;
    let startY = bird.y + 10.0 * bird.sizeMultiplier;
    let dx = bird.nullRockLaserTargetX - startX;
    let dy = bird.nullRockLaserTargetY - startY;
    let length = Math.max(1.0, Math.hypot(dx, dy));
    let nx = dx / length;
    let ny = dy / length;
    let endX = startX + nx * 5200.0;
    let endY = startY + ny * 5200.0;
    let beamRadius = (bird.nullRockLaserUltimate ? 58.0 : 46.0) * Math.sqrt(bird.sizeMultiplier);
    let rawDamage = bird.nullRockLaserUltimate ? 20.0 : 14.0;
    for (let other of bird.game.players) {
      if (other === null || other === bird || other.health <= 0 || !bird.canDamageTarget(other)) { continue; }
      let radius = Math.max(other.combatHalfWidth(), other.combatHalfHeight()) + beamRadius;
      if (VultureSpecials.distanceToSegment(other.bodyCenterX(), other.bodyCenterY(), startX, startY, endX, endY) > radius) {
        continue;
      }
      VultureSpecials.dealDamage(bird, other, rawDamage, nx * (bird.nullRockLaserUltimate ? 22.0 : 17.0), ny * 10.0 - (bird.nullRockLaserUltimate ? 8.0 : 5.0), "scoured", bird.nullRockLaserUltimate ? 18 : 13, Color.web("#FF1744"));
    }
    bird.game.shakeIntensity = Math.max(bird.game.shakeIntensity, bird.nullRockLaserUltimate ? 34 : 27);
    bird.game.hitstopFrames = preservedHitstop;
  }
  static handleNullRockLift(bird) {
    if (bird.nullRockLiftTimer <= 0) { return; }
    let elapsed = Bird.NULL_ROCK_LIFT_FRAMES - bird.nullRockLiftTimer;
    if (elapsed < 28) {
      bird.vy = Math.min(bird.vy, bird.nullRockLiftUltimate ? -15.0 : -12.0);
      bird.vx *= 0.94;
    }
    bird.nullRockLiftTimer--;
  }
  static handleNullRockSpears(bird) {
    if (bird.nullRockSpearTimer <= 0) { return; }
    let elapsed = Bird.NULL_ROCK_SPEAR_FRAMES - bird.nullRockSpearTimer;
    let spearScale = Math.max(1.35, Math.sqrt(bird.sizeMultiplier));
    let spearLength = 112.0 * spearScale;
    let fallSpeed = bird.nullRockSpearUltimate ? 43.0 : 36.0;
    for (let i = 0; i < bird.nullRockSpearCount; i++) {
      if (bird.nullRockSpearSpent[i] || elapsed < bird.nullRockSpearDelay[i]) { continue; }
      let previousTip = bird.nullRockSpearY[i] + spearLength;
      bird.nullRockSpearY[i] += fallSpeed;
      let currentTip = bird.nullRockSpearY[i] + spearLength;
      for (let other of bird.game.players) {
        if (other === null || other === bird || other.health <= 0 || !bird.canDamageTarget(other)) { continue; }
        let horizontalReach = other.combatHalfWidth() + 13.0 * spearScale;
        let top = other.bodyCenterY() - other.combatHalfHeight();
        let bottom = other.bodyCenterY() + other.combatHalfHeight();
        if (Math.abs(other.bodyCenterX() - bird.nullRockSpearX[i]) > horizontalReach || currentTip < top || previousTip > bottom + fallSpeed) {
          continue;
        }
        let side = Math.sign(other.bodyCenterX() - bird.nullRockSpearX[i]);
        VultureSpecials.dealDamage(bird, other, bird.nullRockSpearUltimate ? 13.0 : 9.0, side * 5.0, bird.nullRockSpearUltimate ? 14.0 : 10.0, "impaled", bird.nullRockSpearUltimate ? 15 : 10, Color.web("#B71C1C"));
        bird.nullRockSpearSpent[i] = true;
        break;
      }
      if (bird.nullRockSpearY[i] > 2400 + 180.0) {
        bird.nullRockSpearSpent[i] = true;
      }
    }
    bird.nullRockSpearTimer--;
  }
  static spawnNullRockHenchmen(bird, desiredCount, ultimate) {
    let existing = VultureSpecials.ownedNullRockHenchmanCount(bird);
    let spawned = 0;
    for (let slot = existing; slot < desiredCount; slot++) {
      let side = slot - 1.0;
      let henchman = new CrowMinion(bird.bodyCenterX() + side * 62.0 * Math.sqrt(bird.sizeMultiplier), bird.bodyCenterY() + 38.0 * bird.sizeMultiplier, null).withVariant(CrowMinion.VARIANT_VULTURE_HENCHMAN).withSpeedMultiplier(ultimate ? 1.32 : 1.16).withOverflowProtectionFrames(ultimate ? 300 : 180);
      henchman.owner = bird;
      henchman.life = Math.max(henchman.life, ultimate ? 7 : 5);
      henchman.hasCrown = ultimate;
      henchman.vx = side * 3.8;
      henchman.vy = -7.5 - slot * 0.8;
      bird.game.crowMinions.push(henchman);
      spawned++;
    }
    return spawned;
  }
  static closestNullRockTarget(bird) {
    let closest = null;
    let bestDistanceSq = Number.MAX_VALUE;
    for (let other of bird.game.players) {
      if (other === null || other === bird || other.health <= 0 || !bird.canDamageTarget(other)) { continue; }
      let dx = other.bodyCenterX() - bird.bodyCenterX();
      let dy = other.bodyCenterY() - bird.bodyCenterY();
      let distanceSq = dx * dx + dy * dy;
      if (distanceSq < bestDistanceSq) {
        bestDistanceSq = distanceSq;
        closest = other;
      }
    }
    return closest;
  }
  static playerAt(bird, index) {
    if (index < 0 || index >= bird.game.players.length) { return null; }
    return bird.game.players[index];
  }
  static distanceToSegment(px, py, ax, ay, bx, by) {
    let dx = bx - ax;
    let dy = by - ay;
    let lengthSq = dx * dx + dy * dy;
    if (lengthSq <= 1.0E-4) { return Math.hypot(px - ax, py - ay); }
    let t = clamp(((px - ax) * dx + (py - ay) * dy) / lengthSq, 0.0, 1.0);
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  static emitNullRockBurst(bird, count, ultimate) {
    let particleCount = bird.scaledParticleCount(count);
    for (let i = 0; i < particleCount; i++) {
      let angle = bird.game.nextParticleRandom() * Math.PI * 2.0;
      let speed = 7.0 + bird.game.nextParticleRandom() * 15.0;
      let shade = (() => { switch (i % 3) {
        case 1: {
          return Color.web("#16020C");
        }
        case 2: {
          return Color.web("#25102B");
        }
        default: {
          return Color.BLACK;
        }
      } })();
      bird.game.particles.push(new Particle(bird.bodyCenterX(), bird.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed - 5.0, shade.deriveColor(0, 1, 1, ultimate ? 0.95 : 0.82)));
    }
  }
  static active(bird) {
    return bird.vultureCallTimer > 0 || bird.vultureGlideTimer > 0 || bird.vultureThermalTimer > 0 || bird.vultureBlackSkyTimer > 0 || bird.nullRockLaserTimer > 0 || bird.nullRockLiftTimer > 0 || bird.nullRockSpearTimer > 0 || bird.nullRockVoidRecoveryTimer > 0;
  }
  static ready(bird, variant) {
    let ultimateReady = variant === 'NEUTRAL' && bird.isUltimateReady();
    if (bird.isNullRockForm()) {
      return ultimateReady || (VultureSpecials.usesGlobalNullRockCooldown(bird) ? bird.specialCooldown <= 0 : VultureSpecials.nullRockSelectedCooldown(bird, variant) <= 0);
    }
    return (() => { switch (variant) {
      case 'NEUTRAL': {
        return ultimateReady || (bird.vultureNeutralReuseTimer <= 0 && bird.vultureCrowTicks > 0 && VultureSpecials.ownedCrowCount(bird) < 7);
      }
      case 'SIDE': {
        return bird.vultureSideReuseTimer <= 0;
      }
      case 'UP': {
        return !bird.vultureUpSpecialUsed;
      }
      case 'DOWN': {
        return bird.vultureDownReuseTimer <= 0 && bird.vultureBait === null;
      }
    } })();
  }
  static canConvertShieldIntoDown(bird) {
    return bird.selectVultureSpecialVariant() === 'DOWN' && bird.isBlocking && bird.shieldStunFrames <= 0;
  }
  static canStart(bird, grabbed, dodging) {
    let variant = bird.selectVultureSpecialVariant();
    let shieldConversion = VultureSpecials.canConvertShieldIntoDown(bird);
    let ready = VultureSpecials.ready(bird, variant);
    return bird.type === 'VULTURE' && bird.health > 0 && bird.stunTime <= 0.0 && !grabbed && (!bird.isBlocking || shieldConversion) && !dodging && !VultureSpecials.active(bird) && ready;
  }
  static reset(bird, clearObjects) {
    bird.vultureCallTimer = 0;
    bird.vultureCallHoldFrames = 0;
    bird.vultureCallCrowsSummoned = 0;
    bird.vultureCallUltimate = false;
    bird.vultureGlideTimer = 0;
    bird.vultureGlideDirection = bird.facingDirection();
    bird.vultureGlideUltimate = false;
    Arrays.fill(bird.vultureGlideHit, false);
    bird.vultureThermalTimer = 0;
    bird.vultureThermalUltimate = false;
    Arrays.fill(bird.vultureThermalHitCooldown, 0);
    bird.vultureBlackSkyTimer = 0;
    bird.vultureBlackSkySpawnTimer = 0;
    bird.vultureBlackSkyCrowsSpawned = 0;
    bird.vultureBlackSkyWaveIndex = 0;
    bird.vultureBlackSkyFinalHit = false;
    Arrays.fill(bird.vultureBlackSkyHit, false);
    bird.nullRockLaserTimer = 0;
    bird.nullRockLaserTargetIndex = -1;
    bird.nullRockLaserUltimate = false;
    bird.nullRockLaserFired = false;
    bird.nullRockLiftTimer = 0;
    bird.nullRockLiftUltimate = false;
    bird.nullRockSpearTimer = 0;
    bird.nullRockSpearCount = 0;
    bird.nullRockSpearUltimate = false;
    Arrays.fill(bird.nullRockSpearSpent, true);
    if (clearObjects) {
      bird.vultureBait = null;
      removeIf(bird.game.crowMinions, (crow) => crow.owner === bird && crow.effectiveVariant() === CrowMinion.VARIANT_VULTURE_HENCHMAN);
    }
  }
  static interruptOnHit(bird) {
    if (bird.type !== 'VULTURE') {
      return;
    }
    if (bird.vultureCallTimer > 0 || bird.vultureGlideTimer > 0 || bird.vultureThermalTimer > 0) {
      bird.attackAnimationTimer = poseFrames(bird, 0, 'set');
    }
    VultureSpecials.reset(bird, false);
  }
}
