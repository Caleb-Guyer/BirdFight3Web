// Generated from BirdGame3.java (26bbc03) by tools/ImportClassic.java.
import {clips} from '../audio/desktop.js';
import {Color,Glow,Font,clamp} from '../art/canvas.js';
import {Particle} from '../art/cues.js';
import {mod,iter,Arrays,remove,removeIf} from '../specials/support.js';
class Platform {constructor(x,y,w,h){Object.assign(this,{x,y,w,h});}}
class WindVent {constructor(x,y,w){Object.assign(this,{x,y,w});}}
import {Bird,RoosterSpecials,PenguinSnowFort,GrinchhawkSpecials,ShoebillSpecials} from '../specials/desktop.js';
import {LinearGradient,RadialGradient,Stop,minimum,by} from '../stages/paint.js';

class ClassicRiftAnchor {
  x = 0;
  y = 0;
  sealIndex = 0;
  closed = false;
  pulseFrames = 0;
  constructor(x, y, sealIndex, closed) {
    this.x = x;
    this.y = y;
    this.sealIndex = sealIndex;
    this.closed = closed;
  }
}
class ClassicSeamShard {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  life = 0;
  phase = 0;
  constructor(x, y, vx, vy, life, phase) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.phase = phase;
  }
}
class ClassicVaultSeal {
  x = 0;
  y = 0;
  broken = false;
  pulseFrames = 0;
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}
class ClassicBellkeeperProjectile {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  life = 0;
  kind = 0;
  phase = 0;
  constructor(x, y, vx, vy, life, kind, phase) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.kind = kind;
    this.phase = phase;
  }
}
class ClassicPitchBell {
  x = 0;
  y = 0;
  color = null;
  symbol = null;
  pulseFrames = 0;
  constructor(x, y, color, symbol) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.symbol = symbol;
  }
}
class ClassicMaestroNote {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  life = 0;
  phase = 0;
  kind = 0;
  constructor(x, y, vx, vy, life, phase, kind) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.phase = phase;
    this.kind = kind;
  }
}
class ClassicIceworkAnchor {
  x = 0;
  y = 0;
  platformX = 0;
  platformY = 0;
  platformWidth = 0;
  platformHeight = 0;
  maxHealth = 0;
  platform = null;
  health = 0;
  ownerTeam = 0;
  damageCooldown = 0;
  launchTimer = 0;
  launchStarted = false;
  constructor(x, y, platformX, platformY, platformWidth, platformHeight, maxHealth) {
    this.x = x;
    this.y = y;
    this.platformX = platformX;
    this.platformY = platformY;
    this.platformWidth = platformWidth;
    this.platformHeight = platformHeight;
    this.maxHealth = Math.max(1, maxHealth);
  }
  built() {
    return this.platform !== null && this.health > 0;
  }
}
class ClassicIceworkSnowball {
  startX = 0;
  startY = 0;
  targetX = 0;
  targetY = 0;
  targetIndex = 0;
  duration = 0;
  age = 0;
  x = 0;
  y = 0;
  constructor(startX, startY, targetX, targetY, targetIndex, duration) {
    this.startX = startX;
    this.startY = startY;
    this.targetX = targetX;
    this.targetY = targetY;
    this.targetIndex = targetIndex;
    this.duration = Math.max(1, duration);
    this.x = startX;
    this.y = startY;
  }
}
class ClassicHarvestPlate {
  x = 0;
  y = 0;
  waveChoice = false;
  lifeFrames = 0;
  constructor(x, y, waveChoice, lifeFrames) {
    this.x = x;
    this.y = y;
    this.waveChoice = waveChoice;
    this.lifeFrames = Math.max(1, lifeFrames);
  }
}
class ClassicBroodCage {
  x = 0;
  y = 0;
  shadow = false;
  capturedVariant = 0;
  health = 0;
  hitCooldown = 0;
  constructor(x, y, health, shadow, capturedVariant) {
    this.x = x;
    this.y = y;
    this.health = Math.max(1, health);
    this.shadow = shadow;
    this.capturedVariant = capturedVariant;
  }
}
class ClassicDawnBell {
  x = 0;
  y = 0;
  lit = false;
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
}

export class ClassicScripts {
  static MAX_COMBATANTS = 48;
  static GROUND_Y = 2400;
  static DEFAULT_GRAVITY = 0.75;
  static GRAVITY = ClassicScripts.DEFAULT_GRAVITY;
  static WORLD_WIDTH = 6000;
  static WORLD_HEIGHT = 3000;
  static ASHFALL_MAIN_Y = 2400 - 138.0;
  static SILENT_FIELD_CENTER_X = 3000.0;
  static SILENT_FIELD_CENTER_Y = 2400 - 650.0;
  static ASHEN_SOVEREIGN_PHOENIX_SKIN = "ASHEN_SOVEREIGN_PHOENIX";
  static CLASSIC_STARTING_DIFFICULTY = 5.0;
  classicRunScore = 0;
  classicBonusCoins = 0;
  classicPhoenixRebirthPhaseActive = false;
  classicNullRocAscentPhaseActive = false;
  classicNullRocFinalPhaseActive = false;
  classicLongWinterBlizzardPhaseActive = false;
  classicLongWinterFinalPhaseActive = false;
  classicTurkeyWaveIndex = 0;
  classicTurkeyFeastDecisionActive = false;
  classicTurkeyFeastDecisionFrames = 0;
  classicTurkeyBlockWasDown = false;
  classicTurkeyStuffedFrames = 0;
  classicTurkeyFamineFrames = 0;
  classicHarvestPlate = null;
  classicTurkeyDefenseWaveIndex = 0;
  classicTurkeyDefenseHealth = 100;
  classicTurkeyDefenseCompleted = false;
  classicDevourerMeals = 0;
  classicDevourerTrapCooldown = 0;
  classicDevourerSuctionPhaseActive = false;
  classicDevourerFinalPhaseActive = false;
  classicHarvestWestTable = null;
  classicHarvestEastTable = null;
  classicRoosterMorale = 0;
  classicRoosterMoraleAwardedThisEncounter = false;
  classicRoosterRecruitClaims = Array(ClassicScripts.MAX_COMBATANTS).fill(false);
  classicRoosterCages = [];
  classicDawnBells = [];
  classicRoosterCagesRescued = 0;
  classicRoosterHunterCaptures = 0;
  classicRoosterMusterStep = 0;
  classicRoosterMusterCompleted = false;
  classicRoosterReviveUsed = false;
  classicBroodbreakerCapturePhaseActive = false;
  classicBroodbreakerCaptureCountdown = 0;
  classicBroodbreakerCaptureResolved = false;
  classicBroodbreakerFinalPhaseActive = false;
  classicBroodbreakerEclipseBroken = false;
  classicRoadrunnerRunCompleted = false;
  classicRoadrunnerRunRank = "";
  static REDLINE_RUN_START_X = 330.0;
  static REDLINE_RUN_ROAD_Y = 2400 - 250.0;
  static STILL_KING_ARENA_Y = 2400 - 340.0;
  classicStillKingLastStocks = 3;
  classicStillKingHazardCooldown = 0;
  classicStillKingCollapseCooldown = 0;
  classicStillKingCollapsedRoads = 0;
  classicPenguinIceworks = [];
  classicPenguinSnowballs = [];
  classicLastIceMeltPlatforms = [];
  classicPenguinArchitectTargets = Array(3).fill(false);
  classicPenguinSiegeWaveIndex = 0;
  classicPenguinArchitectExitOpen = false;
  classicPenguinArchitectCompleted = false;
  classicLastSunLastStocks = 3;
  classicLastSunPhase = 0;
  classicShoebillMarshWaveIndex = 0;
  classicMireOracleLastStocks = 3;
  classicMireEchoRespawnCooldown = 0;
  classicPitchBells = [];
  classicMaestroNotes = [];
  classicPitchSequence = Array(0).fill(0);
  classicPitchSequenceIndex = 0;
  classicPitchRevealFrames = 0;
  classicPitchAttackWasHeld = false;
  classicPitchHitCooldown = 0;
  classicPitchCompleted = false;
  classicCharlesWaveIndex = 0;
  static HOLLOW_MAESTRO_STAGGER_DAMAGE_SCALE = 2.0;
  static HOLLOW_MAESTRO_REVERSAL_ARMOR_SCALE = 0.55;
  static HOLLOW_MAESTRO_REVERSAL_TRIGGER_DAMAGE = 48.0;
  static HOLLOW_MAESTRO_REVERSAL_WINDOW_FRAMES = 70;
  static HOLLOW_MAESTRO_REVERSAL_WINDUP_FRAMES = 42;
  static HOLLOW_MAESTRO_REVERSAL_IMPACT_FRAME = 10;
  static HOLLOW_MAESTRO_REVERSAL_COOLDOWN_FRAMES = 270;
  static HOLLOW_MAESTRO_FLIGHT_X = [1300.0, 3000.0, 4700.0, 3000.0];
  static HOLLOW_MAESTRO_FLIGHT_Y = [2400 - 950.0, 2400 - 1220.0, 2400 - 950.0, 2400 - 750.0];
  classicCharlesBossPhase = 0;
  classicCharlesBossAttackTimer = 0;
  classicCharlesBossAttackKind = 0;
  classicCharlesBossHitCooldown = 0;
  classicCharlesBossCloseDamage = 0.0;
  classicCharlesBossCloseDamageWindow = 0;
  classicCharlesBossReversalTimer = 0;
  classicCharlesBossReversalCooldown = 0;
  classicCharlesBossFlightWaypoint = 0;
  classicCharlesBossAttackTargetX = ClassicScripts.SILENT_FIELD_CENTER_X;
  classicCharlesBossAttackTargetY = ClassicScripts.SILENT_FIELD_CENTER_Y;
  classicCharlesBossAttackOriginX = ClassicScripts.SILENT_FIELD_CENTER_X;
  classicCharlesBossAttackOriginY = ClassicScripts.SILENT_FIELD_CENTER_Y;
  static SEAMREAVER_OPEN_DAMAGE_SCALE = 1.45;
  static SEAMREAVER_GUARD_DAMAGE_SCALE = 0.22;
  static SEAMREAVER_BURST_TRIGGER_DAMAGE = 42.0;
  static SEAMREAVER_BURST_WINDOW_FRAMES = 72;
  static SEAMREAVER_GUARD_FRAMES = 58;
  static SEAMREAVER_GUARD_IMPACT_FRAME = 18;
  static SEAMREAVER_FLIGHT_X = [1260.0, 2320.0, 4740.0, 3680.0, 3000.0];
  static SEAMREAVER_FLIGHT_Y = [2400 - 900.0, 2400 - 1180.0, 2400 - 900.0, 2400 - 1180.0, 2400 - 720.0];
  static RAZORBILL_BONUS_SAFE_LANES = [1, 3, 0, 2];
  classicRazorbillSeals = Array(3).fill(false);
  classicRiftAnchors = [];
  classicSeamShards = [];
  classicRazorbillWaveIndex = 0;
  classicRazorbillBonusPatternIndex = 0;
  classicRazorbillBonusPatternTimer = 0;
  classicRazorbillBonusReady = false;
  classicRazorbillAttackWasHeld = false;
  classicRazorbillAttackHitCooldown = 0;
  classicRazorbillReflectionTimer = 0;
  classicRazorbillReflectionTargetX = 3000.0;
  classicRazorbillReflectionTargetY = 2400 - 500.0;
  classicSeamreaverPhase = 0;
  classicSeamreaverAttackTimer = 104;
  classicSeamreaverAttackKind = 0;
  classicSeamreaverHitCooldown = 0;
  classicSeamreaverFlightWaypoint = 0;
  classicSeamreaverGuardTimer = 0;
  classicSeamreaverGuardCooldown = 0;
  classicSeamreaverBurstWindow = 0;
  classicSeamreaverBurstDamage = 0.0;
  classicSeamreaverTargetX = 3000.0;
  classicSeamreaverTargetY = 2400 - 700.0;
  static BELLKEEPER_FLIGHT_X = [1250.0, 2150.0, 3850.0, 4750.0, 3000.0];
  static BELLKEEPER_FLIGHT_Y = [2400 - 850.0, 2400 - 1180.0, 2400 - 1180.0, 2400 - 850.0, 2400 - 690.0];
  static QUIET_VAULT_SEAL_X = [1520.0, 3000.0, 4480.0];
  static QUIET_VAULT_EXIT_X = 5240.0;
  classicVaultSeals = [];
  classicBellkeeperProjectiles = [];
  classicGrinchWaveIndex = 0;
  classicVaultAttackWasHeld = false;
  classicVaultHitCooldown = 0;
  classicVaultExitOpen = false;
  classicVaultCompleted = false;
  classicBellkeeperPhase = 0;
  classicBellkeeperAttackTimer = 96;
  classicBellkeeperAttackKind = 0;
  classicBellkeeperHitCooldown = 0;
  classicBellkeeperWaypoint = 0;
  classicBellkeeperReversalTimer = 0;
  classicBellkeeperReversalCooldown = 0;
  classicBellkeeperDamageWindow = 0;
  classicBellkeeperCloseDamage = 0.0;
  classicBellkeeperTargetX = 3000.0;
  classicBellkeeperTargetY = 2400 - 680.0;
  static DEBT_ENGINE_FLIGHT_X = [1320.0, 2220.0, 3780.0, 4680.0, 3000.0];
  static DEBT_ENGINE_FLIGHT_Y = [2400 - 830.0, 2400 - 1170.0, 2400 - 1170.0, 2400 - 830.0, 2400 - 650.0];
  static FINAL_INVENTORY_LOCK_X = [860.0, 1550.0, 2240.0, 3000.0, 3760.0, 4450.0, 5140.0];
  static FINAL_INVENTORY_EXIT_X = 5320.0;
  classicSalvageLocks = [];
  classicDebtProjectiles = [];
  classicVultureWaveIndex = 0;
  classicInventoryAttackWasHeld = false;
  classicInventoryHitCooldown = 0;
  classicInventoryExitOpen = false;
  classicInventoryCompleted = false;
  classicDebtEnginePhase = 0;
  classicDebtEngineAttackTimer = 92;
  classicDebtEngineAttackKind = 0;
  classicDebtEngineHitCooldown = 0;
  classicDebtEngineWaypoint = 0;
  classicDebtEngineReversalTimer = 0;
  classicDebtEngineReversalCooldown = 0;
  classicDebtEngineDamageWindow = 0;
  classicDebtEngineCloseDamage = 0.0;
  static OPIUM_FORECAST_FLIGHT_X = [1260.0, 2180.0, 3820.0, 4740.0, 3000.0];
  static OPIUM_FORECAST_FLIGHT_Y = [2400 - 780.0, 2400 - 1130.0, 2400 - 1130.0, 2400 - 780.0, 2400 - 650.0];
  static OPIUM_CERTAINTY_SEAL_X = [1420.0, 3000.0, 4580.0];
  static OPIUM_WAKING_BELL_X = 5260.0;
  static OPIUM_LUCID_FRAGMENT_X = [720.0, 1140.0, 1560.0, 2020.0, 2500.0, 3000.0, 3500.0, 3980.0, 4440.0, 4860.0, 5250.0, 3000.0];
  static OPIUM_LUCID_FRAGMENT_Y = [2400 - 650.0, 2400 - 900.0, 2400 - 900.0, 2400 - 900.0, 2400 - 1150.0, 2400 - 1400.0, 2400 - 1150.0, 2400 - 900.0, 2400 - 1150.0, 2400 - 900.0, 2400 - 650.0, 2400 - 750.0];
  classicOpiumLucidFragments = [];
  classicOpiumCertaintySeals = [];
  classicOpiumForecastProjectiles = [];
  classicOpiumWaveIndex = 0;
  classicOpiumLucidCompleted = false;
  classicOpiumStillKingPhase = 0;
  classicOpiumStillKingAttackTimer = 96;
  classicOpiumStillKingAttackKind = 0;
  classicOpiumStillKingWaypoint = 0;
  classicOpiumStillKingHitCooldown = 0;
  classicOpiumAttackWasHeld = false;
  classicOpiumSealHitCooldown = 0;
  static BLUE_SKY_ENGINE_CLOSED_DAMAGE_SCALE = 0.34;
  static BLUE_SKY_ENGINE_OPEN_DAMAGE_SCALE = 1.32;
  static BLUE_SKY_ENGINE_FLIGHT_X = [1220.0, 2160.0, 3840.0, 4780.0, 3000.0];
  static BLUE_SKY_ENGINE_FLIGHT_Y = [2400 - 820.0, 2400 - 1130.0, 2400 - 1130.0, 2400 - 820.0, 2400 - 660.0];
  static HEISEN_CALIBRATION_X = [760.0, 1220.0, 2150.0, 3000.0, 3850.0, 4780.0, 5240.0];
  static HEISEN_CALIBRATION_Y = [2400 - 380.0, 2400 - 650.0, 2400 - 930.0, 2400 - 1240.0, 2400 - 930.0, 2400 - 650.0, 2400 - 380.0];
  classicHeisenRegulators = [];
  classicBlueSkyProjectiles = [];
  classicHeisenWaveIndex = 0;
  classicHeisenRegulatorIndex = 0;
  classicHeisenCalibrationCompleted = false;
  classicBlueSkyPhase = 0;
  classicBlueSkyAttackTimer = 82;
  classicBlueSkyAttackKind = -1;
  classicBlueSkyWaypoint = 0;
  classicBlueSkyHitCooldown = 0;
  classicBlueSkyOverheatTimer = 0;
  classicBlueSkyReversalTimer = 0;
  classicBlueSkyReversalCooldown = 0;
  classicBlueSkyDamageWindow = 0;
  classicBlueSkyCloseDamage = 0.0;
  static OLD_OWL_GUARDED_DAMAGE_SCALE = 0.48;
  static OLD_OWL_OPEN_DAMAGE_SCALE = 1.28;
  static OLD_OWL_PERCH_X = [1250.0, 2180.0, 3820.0, 4750.0, 3000.0];
  static OLD_OWL_PERCH_Y = [2400 - 820.0, 2400 - 1150.0, 2400 - 1150.0, 2400 - 820.0, 2400 - 670.0];
  static TITMOUSE_MEMORY_CACHE_X = [840.0, 1420.0, 2120.0, 3000.0, 3880.0, 4580.0, 5160.0];
  static TITMOUSE_MEMORY_CACHE_Y = [2400 - 530.0, 2400 - 790.0, 2400 - 1060.0, 2400 - 1280.0, 2400 - 1060.0, 2400 - 790.0, 2400 - 530.0];
  classicTitmouseMemoryCaches = [];
  classicOldOwlProjectiles = [];
  classicTitmouseWaveIndex = 0;
  classicPelicanBoardingWaveIndex = 0;
  classicTitmouseMemoryRevealFrames = 0;
  classicTitmouseMemoryHintIndex = 0;
  classicTitmouseMemoryCompleted = false;
  classicOldOwlPhase = 0;
  classicOldOwlAttackTimer = 88;
  classicOldOwlAttackKind = -1;
  classicOldOwlPerch = 0;
  classicOldOwlHitCooldown = 0;
  classicOldOwlOpenTimer = 0;
  classicOldOwlReversalTimer = 0;
  classicOldOwlReversalCooldown = 0;
  classicOldOwlDamageWindow = 0;
  classicOldOwlCloseDamage = 0.0;
  static STILLWATER_MAIN_Y = 2400 - 330.0;
  static LAST_ICE_MAIN_Y = 2400 - 360.0;
  static LAST_ICE_EXIT_X = 5220.0;
  static LAST_ICE_EXIT_TRIGGER_X = ClassicScripts.LAST_ICE_EXIT_X - 90.0;
  // BirdGame3.java 60666
  positionClassicEncounterSpawns(encounter) {
    if (encounter === null) { return; }
    if (encounter.style === 'QUIET_VAULT') {
      this.positionClassicBirdOnSurface(this.players[0], 720.0, this.battlefieldIslandY, true);
      return;
    }
    if (encounter.style === 'BELLKEEPER_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1350.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          this.positionClassicBirdOnSurface(this.players[slot], 4500.0, this.battlefieldIslandY - 420.0, false);
        }
      }
      return;
    }
    if (encounter.style === 'FINAL_INVENTORY') {
      this.positionClassicBirdOnSurface(this.players[0], 690.0, this.battlefieldIslandY, true);
      return;
    }
    if (encounter.style === 'DEBT_ENGINE_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1340.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          this.positionClassicBirdOnSurface(this.players[slot], 4580.0, this.battlefieldIslandY - 430.0, false);
        }
      }
      return;
    }
    if (encounter.style === 'OPIUM_LUCID_DASH') {
      this.positionClassicBirdOnSurface(this.players[0], 610.0, this.battlefieldIslandY, true);
      return;
    }
    if (encounter.style === 'OPIUM_STILL_KING_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1350.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          this.positionClassicBirdOnSurface(this.players[slot], 4500.0, this.battlefieldIslandY - 420.0, false);
        }
      }
      return;
    }
    if (encounter.style === 'HEISEN_CALIBRATION') {
      this.positionClassicBirdOnSurface(this.players[0], 690.0, this.battlefieldIslandY, true);
      return;
    }
    if (encounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1180.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          this.positionClassicBirdOnSurface(this.players[slot], 4350.0, this.battlefieldIslandY - 610.0, false);
        }
      }
      return;
    }
    if (encounter.style === 'TITMOUSE_MEMORY_CACHE') {
      this.positionClassicBirdOnSurface(this.players[0], 620.0, ClassicScripts.LAST_ICE_MAIN_Y + 155.0, true);
      return;
    }
    if (encounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1260.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          this.positionClassicBirdOnSurface(this.players[slot], 4450.0, this.battlefieldIslandY - 520.0, false);
        }
      }
      return;
    }
    if (encounter.style === 'BETWEEN_LINES') {
      this.positionClassicBirdOnSurface(this.players[0], 1250.0, this.battlefieldIslandY, true);
      return;
    }
    if (encounter.style === 'SEAM_WARDEN_GAUNTLET' || encounter.style === 'SEAMREAVER_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1450.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          let enemyX = encounter.style === 'SEAM_WARDEN_GAUNTLET' ? 2350.0 : 4450.0;
          this.positionClassicBirdOnSurface(this.players[slot], enemyX, this.battlefieldIslandY, false);
        }
      }
      return;
    }
    if (encounter.style === 'RIPPLE_HUNT') {
      this.positionClassicBirdOnSurface(this.players[0], 820.0, ClassicScripts.STILLWATER_MAIN_Y + 145.0, true);
      let targetX = [1650.0, 3000.0, 4350.0];
      let targetY = [ClassicScripts.STILLWATER_MAIN_Y - 350.0, ClassicScripts.STILLWATER_MAIN_Y - 620.0, ClassicScripts.STILLWATER_MAIN_Y - 350.0];
      for (let slot = 1; slot < this.activePlayers && slot <= 3; slot++) {
        this.positionClassicBirdOnSurface(this.players[slot], targetX[slot - 1], targetY[slot - 1], false);
      }
      return;
    }
    if (encounter.style === 'MIRE_ORACLE_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1450.0, ClassicScripts.STILLWATER_MAIN_Y, true);
      let enemyX = [4300.0, 3150.0, 4900.0];
      let enemyY = [ClassicScripts.STILLWATER_MAIN_Y, ClassicScripts.STILLWATER_MAIN_Y - 620.0, ClassicScripts.STILLWATER_MAIN_Y - 350.0];
      for (let slot = 1; slot < this.activePlayers && slot <= 3; slot++) {
        this.positionClassicBirdOnSurface(this.players[slot], enemyX[slot - 1], enemyY[slot - 1], false);
      }
      return;
    }
    if (encounter.style === 'PERFECT_PITCH') {
      this.positionClassicBirdOnSurface(this.players[0], 1080.0, this.battlefieldIslandY, true);
      return;
    }
    if (encounter.style === 'HOLLOW_MAESTRO_BOSS') {
      this.positionClassicBirdOnSurface(this.players[0], 1620.0, this.battlefieldIslandY, true);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        if (this.players[slot] !== null) {
          this.positionClassicBirdOnSurface(this.players[slot], 4320.0, this.battlefieldIslandY, false);
        }
      }
      return;
    }
    if (encounter.style === 'ICE_ARCHITECT') {
      let player = this.players[0];
      if (player !== null) {
        this.positionClassicBirdOnSurface(player, 760.0, ClassicScripts.LAST_ICE_MAIN_Y + 155.0, true);
      }
      return;
    }
    if (encounter.style === 'LAST_SUN_BOSS') {
      let player = this.players[0];
      if (player !== null) {
        this.positionClassicBirdOnSurface(player, 1650.0, ClassicScripts.LAST_ICE_MAIN_Y, true);
      }
      for (let slot = 1; slot < this.activePlayers; slot++) {
        let boss = this.players[slot];
        if (boss !== null) { this.positionClassicBirdOnSurface(boss, 4350.0, ClassicScripts.LAST_ICE_MAIN_Y, false); }
      }
      return;
    }
    if (encounter.style === 'STILL_KING_BOSS') {
      let player = this.players[0];
      if (player !== null) {
        this.positionClassicBirdOnSurface(player, 1750.0, ClassicScripts.STILL_KING_ARENA_Y, true);
      }
      for (let slot = 1; slot < this.activePlayers; slot++) {
        let boss = this.players[slot];
        if (boss === null) { continue; }
        this.positionClassicBirdOnSurface(boss, 4250.0, ClassicScripts.STILL_KING_ARENA_Y, false);
      }
      return;
    }
    if (encounter.style === 'REDLINE_RUN') {
      let player = this.players[0];
      if (player !== null) {
        player.x = ClassicScripts.REDLINE_RUN_START_X;
        player.y = ClassicScripts.REDLINE_RUN_ROAD_Y - player.bodyHeight();
        player.prevX = player.x;
        player.prevY = player.y;
        player.vx = 0.0;
        player.vy = 0.0;
        player.facingRight = true;
      }
      return;
    }
    if (encounter.style === 'DAWN_MUSTER') {
      let player = this.players[0];
      if (player !== null) {
        this.positionClassicBirdOnSurface(player, 760.0, 2400 - 430.0, true);
      }
      return;
    }
    if (encounter.style === 'HARVEST_DEFENSE') {
      let player = this.players[0];
      if (player !== null) {
        player.x = this.battlefieldSpawnCenterX() - player.bodyWidth() * 0.5;
        player.y = this.battlefieldSpawnY(player.sizeMultiplier);
        player.prevX = player.x;
        player.prevY = player.y;
      }
      for (let slot = 1; slot < this.activePlayers; slot++) {
        let raider = this.players[slot];
        if (raider === null) { continue; }
        let center = slot % 2 === 1 ? this.battlefieldIslandX + 260.0 : this.battlefieldIslandX + this.battlefieldIslandW - 260.0;
        raider.x = center - raider.bodyWidth() * 0.5;
        raider.y = this.battlefieldSpawnY(raider.sizeMultiplier);
        raider.prevX = raider.x;
        raider.prevY = raider.y;
        raider.facingRight = center < this.battlefieldSpawnCenterX();
      }
      return;
    }
    if (encounter.style === 'NECTAR_DASH') {
      let player = this.players[0];
      if (player !== null) {
        player.x = 520.0;
        player.y = 2400 - 620.0;
        player.prevX = player.x;
        player.prevY = player.y;
        player.vx = 0.0;
        player.vy = 0.0;
      }
      return;
    }
    if (encounter.style !== 'BONUS_RELAY') { return; }
    let stormBeaconAscent = encounter.variant === 'SKYBREAK_SPIRES';
    let peregrineRun = encounter.variant === 'PEREGRINE_RUN';
    let rebirthRelay = ("Bonus: Rebirth Relay" === encounter.name);
    let buriedMarkers = ("Bonus: Buried Markers" === encounter.name) || ("Bonus: Fossil Fragments" === encounter.name);
    let player = this.players[0];
    if (player !== null) {
      player.x = buriedMarkers ? 620.0 : (rebirthRelay ? 980.0 : (stormBeaconAscent ? 520.0 : 430.0));
      let playerSurfaceY = buriedMarkers ? 2400 : stormBeaconAscent ? 2400 - 260.0 : (peregrineRun ? 2400 - 280.0 : (rebirthRelay ? ClassicScripts.ASHFALL_MAIN_Y : 2400 - 250.0));
      player.y = playerSurfaceY - player.bodyHeight();
      player.prevX = player.x;
      player.prevY = player.y;
      player.vx = 0.0;
      player.vy = 0.0;
    }
    let targetX = buriedMarkers ? [1800.0, 3200.0, 4600.0] : rebirthRelay ? [1450.0, 3000.0, 4550.0] : stormBeaconAscent ? [790.0, 3000.0, 5220.0] : (peregrineRun ? [1250.0, 3000.0, 4830.0] : [1500.0, 3500.0, 5430.0]);
    let targetSurfaceY = buriedMarkers ? [2400, 2400, 2400] : rebirthRelay ? [ClassicScripts.ASHFALL_MAIN_Y - 285.0, ClassicScripts.ASHFALL_MAIN_Y - 940.0, ClassicScripts.ASHFALL_MAIN_Y - 285.0] : stormBeaconAscent ? [2400 - 1120.0, 2400 - 700.0, 2400 - 1120.0] : (peregrineRun ? [2400 - 520.0, 2400 - 1240.0, 2400 - 610.0] : [2400 - 520.0, 2400 - 500.0, 2400 - 590.0]);
    for (let i = 1; i < this.activePlayers && i <= targetX.length; i++) {
      let target = this.players[i];
      if (target === null) { continue; }
      target.x = targetX[i - 1] - target.bodyWidth() * 0.5;
      target.y = targetSurfaceY[i - 1] - target.bodyHeight();
      target.prevX = target.x;
      target.prevY = target.y;
      target.vx = 0.0;
      target.vy = 0.0;
    }
  }
  // BirdGame3.java 61098
  setupPenguinClassicRoute(encounter) {
    for (let anchor of this.classicPenguinIceworks) {
      if (anchor.platform !== null) { remove(this.platforms, anchor.platform); }
    }
    this.classicPenguinIceworks.splice(0);
    this.classicPenguinSnowballs.splice(0);
    Arrays.fill(this.classicPenguinArchitectTargets, false);
    this.classicPenguinSiegeWaveIndex = 0;
    this.classicPenguinArchitectExitOpen = false;
    this.classicPenguinArchitectCompleted = false;
    this.classicLastSunLastStocks = 3;
    this.classicLastSunPhase = 0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'PENGUIN' || encounter === null) {
      return;
    }
    let surfaceY = this.activeArenaGeometryVariant === 'LAST_ICE_SHELF' ? ClassicScripts.LAST_ICE_MAIN_Y : (this.battlefieldIslandW > 0 ? this.battlefieldIslandY : 2400);
    let anchorX = this.activeArenaGeometryVariant === 'LAST_ICE_SHELF' ? [1650.0, 3000.0, 4350.0] : [1350.0, 3000.0, 4650.0];
    for (let i = 0; i < anchorX.length; i++) {
      let platformY = surfaceY - (i === 1 ? 355.0 : 255.0);
      this.classicPenguinIceworks.push(new ClassicIceworkAnchor(anchorX[i], surfaceY, anchorX[i] - 285.0, platformY, 570.0, 42.0, encounter.style === 'LAST_SUN_BOSS' ? 74 : 62));
    }
    if (encounter.style === 'ICE_ARCHITECT') {
      removeIf(this.windVents, (vent) => vent.x + vent.w >= ClassicScripts.LAST_ICE_EXIT_X - 420.0 && vent.x <= ClassicScripts.LAST_ICE_EXIT_X + 180.0);
      this.match.addToKillFeed("ICE ARCHITECT: build all three launch ramps, then enter the open refuge gate.");
    } else { if (encounter.style === 'ICEWORKS_SIEGE') {
      this.match.addToKillFeed("HOLD THE GATE: rebuild the iceworks between three one-bird assault waves.");
    } else { if (encounter.style === 'LAST_SUN_BOSS') {
      this.match.addToKillFeed("THE LAST SUN: each lost stock melts another terrace. Your Iceworks can be rebuilt.");
    } else {
      this.match.addToKillFeed("ICEWORKS: use Snow Fort at a glowing foundation to build or repair a shelf.");
    } } }
  }
  // BirdGame3.java 61144
  applyPenguinClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'PENGUIN' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) {
      return;
    }
    for (let anchor of this.classicPenguinIceworks) {
      if (anchor.damageCooldown > 0) { anchor.damageCooldown--; }
      if (anchor.launchTimer > 0) { anchor.launchTimer--; }
    }
    this.claimPenguinIceworkSnowForts();
    if (this.classicEncounter.style === 'ICEWORKS_MIRROR') {
      this.autoClaimColdKingIcework();
    } else { if (this.classicEncounter.style === 'ICE_ARCHITECT') {
      this.updatePenguinIceArchitect();
    } else { if (this.classicEncounter.style === 'LAST_SUN_BOSS') {
      this.updatePenguinLastSun();
    } } }
  }
  // BirdGame3.java 61164
  claimPenguinIceworkSnowForts() {
    for (let bird of this.players) {
      if (bird === null || bird.type !== 'PENGUIN' || bird.penguinSnowFort === null || bird.penguinSnowFort.health <= 0) { continue; }
      let fort = bird.penguinSnowFort;
      let nearest = null;
      let nearestDistance = Number.MAX_VALUE;
      for (let anchor of this.classicPenguinIceworks) {
        let dx = fort.x - anchor.x;
        let dy = fort.y - anchor.y;
        let distance = dx * dx + dy * dy;
        if (Math.abs(dx) <= 230.0 && Math.abs(dy) <= 210.0 && distance < nearestDistance) {
          nearest = anchor;
          nearestDistance = distance;
        }
      }
      if (nearest === null) { continue; }
      let team = this.getEffectiveTeam(bird.playerIndex);
      if (nearest.built() && nearest.ownerTeam !== team) { continue; }
      if (!nearest.built()) {
        nearest.platform = new Platform(nearest.platformX, nearest.platformY, nearest.platformWidth, nearest.platformHeight);
        nearest.platform.signText = team === 1 ? "REFUGE ICEWORK" : "COLD KING ICEWORK";
        this.platforms.push(nearest.platform);
        nearest.ownerTeam = team;
        nearest.health = nearest.maxHealth;
        this.match.addToKillFeed(team === 1 ? "ICEWORK RAISED." : "THE COLD KING CLAIMED AN ICEWORK.");
      } else {
        nearest.health = Math.min(nearest.maxHealth, nearest.health + 24);
        this.match.addToKillFeed(team === 1 ? "ICEWORK REPAIRED." : "COLD KING ICEWORK RESTORED.");
      }
      nearest.damageCooldown = 8;
      bird.penguinSnowFort = null;
      bird.penguinSnowFortReuseTimer = Math.min(bird.penguinSnowFortReuseTimer, 18);
      this.match.sounds.vary(clips.swingClip, 0.34, team === 1 ? 1.24 : 0.82, 0.012);
    }
  }
  // BirdGame3.java 61203
  autoClaimColdKingIcework() {
    if (this.simTick % 240 !== 90) { return; }
    let king = this.firstClassicEnemyWithStocks();
    if (king === null || king.type !== 'PENGUIN') { return; }
    for (let i = this.classicPenguinIceworks.length - 1; i >= 0; i--) {
      let anchor = this.classicPenguinIceworks[i];
      if (anchor.built()) { continue; }
      king.penguinSnowFort = new PenguinSnowFort(anchor.x, anchor.y, -1, false);
      break;
    }
  }
  // BirdGame3.java 61215
  damageClassicPenguinIcework(attacker, attackCenterX, attackCenterY, range, verticalRange, damage) {
    if (!this.classicModeActive || this.classicSelectedBird !== 'PENGUIN' || attacker === null || (this.classicPenguinIceworks.length === 0) || damage <= 0) { return; }
    let attackingTeam = this.getEffectiveTeam(attacker.playerIndex);
    for (let anchor of this.classicPenguinIceworks) {
      if (!anchor.built() || anchor.ownerTeam === attackingTeam || anchor.damageCooldown > 0) { continue; }
      let centerX = anchor.platform.x + anchor.platform.w * 0.5;
      let centerY = anchor.platform.y + anchor.platform.h * 0.5;
      if (Math.abs(centerX - attackCenterX) > anchor.platform.w * 0.5 + range || Math.abs(centerY - attackCenterY) > anchor.platform.h * 0.5 + verticalRange) { continue; }
      anchor.health = Math.max(0, anchor.health - Math.max(1, damage));
      anchor.damageCooldown = 5;
      if (anchor.health === 0) {
        remove(this.platforms, anchor.platform);
        anchor.platform = null;
        anchor.ownerTeam = 0;
        this.match.addToKillFeed("ICEWORK SHATTERED \u2014 its foundation can be reclaimed.");
        this.shakeIntensity = Math.max(this.shakeIntensity, 9.0);
      }
    }
  }
  // BirdGame3.java 61238
  updatePenguinIceArchitect() {
    let player = this.players[0];
    if (!this.isPenguinClassicPlayerActive(player)) { return; }
    let targets = this.penguinArchitectTargetPositions();
    for (let i = 0; i < this.classicPenguinIceworks.length; i++) {
      let anchor = this.classicPenguinIceworks[i];
      if (!anchor.built() || anchor.ownerTeam !== 1 || anchor.launchStarted) { continue; }
      anchor.launchStarted = true;
      anchor.launchTimer = 18;
    }
    for (let i = 0; i < this.classicPenguinIceworks.length; i++) {
      let targetIndex = i;
      let anchor = this.classicPenguinIceworks[i];
      if (!anchor.launchStarted || anchor.launchTimer !== 0 || this.classicPenguinArchitectTargets[i] || this.classicPenguinSnowballs.some((snowball) => snowball.targetIndex === targetIndex)) { continue; }
      this.classicPenguinSnowballs.push(new ClassicIceworkSnowball(anchor.platformX + anchor.platformWidth * 0.5, anchor.platformY - 22.0, targets[i][0], targets[i][1], i, 72));
    }
    let iterator = iter(this.classicPenguinSnowballs);
    while (iterator.hasNext()) {
      let snowball = iterator.next();
      snowball.age++;
      let t = clamp(snowball.age / snowball.duration, 0.0, 1.0);
      snowball.x = snowball.startX + (snowball.targetX - snowball.startX) * t;
      snowball.y = snowball.startY + (snowball.targetY - snowball.startY) * t - Math.sin(t * Math.PI) * 390.0;
      if (snowball.age < snowball.duration) { continue; }
      this.classicPenguinArchitectTargets[snowball.targetIndex] = true;
      this.classicRunScore += 800;
      this.match.sounds.playClassicNectarRingSfx(snowball.targetIndex + 1, this.classicPenguinArchitectTargets.length);
      this.match.addToKillFeed("FROZEN TARGET " + (snowball.targetIndex + 1) + "/3 SHATTERED.");
      iterator.remove();
    }
    if (!this.classicPenguinArchitectExitOpen) {
      this.classicPenguinArchitectExitOpen = true;
      for (let target of this.classicPenguinArchitectTargets) {
        if (!target) { this.classicPenguinArchitectExitOpen = false; }
      }
      if (this.classicPenguinArchitectExitOpen) {
        this.classicRunScore += 1500;
        this.match.addToKillFeed("THE REFUGE GATE IS OPEN \u2014 FOLLOW THE EXIT ARROW!");
      }
    }
    if (player.bodyCenterY() > 2400 + 180.0) {
      this.positionClassicBirdOnSurface(player, 760.0, ClassicScripts.LAST_ICE_MAIN_Y + 155.0, true);
    }
    if (this.classicPenguinArchitectExitOpen && player.x + player.bodyWidth() >= ClassicScripts.LAST_ICE_EXIT_TRIGGER_X && !this.classicPenguinArchitectCompleted) {
      this.classicPenguinArchitectCompleted = true;
      this.classicBonusCoins += 50;
      this.classicRunScore += 4000;
      this.match.addToKillFeed("ICE ARCHITECT COMPLETE! The last shelter route is open.");
      this.matchController.triggerMatchEnd(player);
    }
    if (this.matchTimer <= 0 && !this.classicPenguinArchitectCompleted) {
      this.matchController.triggerMatchEnd(null);
    }
  }
  // BirdGame3.java 61304
  penguinArchitectTargetPositions() {
    return [[1650.0, ClassicScripts.LAST_ICE_MAIN_Y - 900.0], [3000.0, ClassicScripts.LAST_ICE_MAIN_Y - 1160.0], [4350.0, ClassicScripts.LAST_ICE_MAIN_Y - 900.0]];
  }
  // BirdGame3.java 61312
  updatePenguinLastSun() {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null || boss.type !== 'PHOENIX') { return; }
    let stocks = Math.max(0, this.matchScoreForPlayer(boss.playerIndex));
    if (stocks < this.classicLastSunLastStocks) {
      this.classicLastSunLastStocks = stocks;
      let player = this.players[0];
      if (player !== null && this.playerHasStocksRemaining(0)) {
        player.heal(36.0);
        this.match.addToKillFeed("REFUGE HEARTH: 36% repaired before the next melt phase.");
      }
      let targetPhase = clamp(3 - stocks, 0, 2);
      while (this.classicLastSunPhase < targetPhase) {
        let offset = this.classicLastSunPhase * 2;
        for (let i = offset; i < Math.min(offset + 2, this.classicLastIceMeltPlatforms.length); i++) {
          remove(this.platforms, this.classicLastIceMeltPlatforms[i]);
        }
        this.classicLastSunPhase++;
        boss.setBaseMultipliers(boss.baseSizeMultiplier, boss.basePowerMultiplier * 1.045, boss.baseSpeedMultiplier * 1.025);
        this.match.addToKillFeed(this.classicLastSunPhase === 1 ? "THE LAST SUN MELTS THE HIGH ARCHES." : "THE LAST SUN MELTS THE OUTER TOWERS \u2014 REBUILD YOUR PATH.");
        this.shakeIntensity = Math.max(this.shakeIntensity, 22.0);
      }
    }
    if (this.simTick % 150 === 0) {
      for (let anchor of this.classicPenguinIceworks) {
        if (!anchor.built()) { continue; }
        anchor.health = Math.max(0, anchor.health - 7 - this.classicLastSunPhase * 2);
        if (anchor.health === 0) {
          remove(this.platforms, anchor.platform);
          anchor.platform = null;
          anchor.ownerTeam = 0;
        }
      }
    }
  }
  // BirdGame3.java 61373
  isPenguinClassicPlayerActive(player) {
    if (player === null) { return false; }
    return this.usesSmashCombatRules() ? this.playerHasStocksRemaining(0) : player.health > 0.0;
  }
  // BirdGame3.java 61410
  drawClassicPenguinRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'PENGUIN') { return; }
    let pulse = 0.55 + 0.25 * Math.sin(this.simTick * 0.08);
    for (let anchor of this.classicPenguinIceworks) {
      let teamColor = anchor.ownerTeam === 2 ? Color.web("#B388FF") : Color.web("#80DEEA");
      g.setFill(teamColor.deriveColor(0, 1, 1, anchor.built() ? 0.12 : 0.16 + pulse * 0.18));
      g.fillOval(anchor.x - 94.0, anchor.y - 34.0, 188.0, 68.0);
      g.setStroke(teamColor.deriveColor(0, 1, 1, 0.58 + pulse * 0.24));
      g.setLineWidth(anchor.built() ? 5.0 : 8.0);
      g.strokeOval(anchor.x - 94.0, anchor.y - 34.0, 188.0, 68.0);
      if (anchor.built()) {
        let ratio = anchor.health / anchor.maxHealth;
        g.setFill(Color.web("#07131F", 0.84));
        g.fillRoundRect(anchor.platformX, anchor.platformY - 30.0, anchor.platformWidth, 16.0, 8, 8);
        g.setFill(teamColor);
        g.fillRoundRect(anchor.platformX + 2.0, anchor.platformY - 28.0, Math.max(0.0, (anchor.platformWidth - 4.0) * ratio), 12.0, 7, 7);
      }
    }
    if (this.classicEncounter.style === 'ICE_ARCHITECT') {
      let targets = this.penguinArchitectTargetPositions();
      for (let i = 0; i < targets.length; i++) {
        g.setFill(this.classicPenguinArchitectTargets[i] ? Color.web("#80DEEA", 0.22) : Color.web("#E1F5FE", 0.76));
        g.fillOval(targets[i][0] - 54, targets[i][1] - 54, 108, 108);
        g.setStroke(Color.web("#4DD0E1", 0.82));
        g.setLineWidth(7);
        g.strokeOval(targets[i][0] - 62, targets[i][1] - 62, 124, 124);
      }
      for (let snowball of this.classicPenguinSnowballs) {
        g.setFill(Color.WHITE);
        g.fillOval(snowball.x - 27, snowball.y - 27, 54, 54);
        g.setStroke(Color.web("#80DEEA"));
        g.setLineWidth(5);
        g.strokeOval(snowball.x - 27, snowball.y - 27, 54, 54);
      }
      let gateTop = ClassicScripts.LAST_ICE_MAIN_Y - 390.0;
      let gateBottom = ClassicScripts.LAST_ICE_MAIN_Y + 155.0;
      if (this.classicPenguinArchitectExitOpen) {
        g.setFill(Color.web("#69F0AE", 0.24));
        g.fillRect(ClassicScripts.LAST_ICE_EXIT_X - 90.0, gateTop, 18.0, gateBottom - gateTop);
        g.fillRect(ClassicScripts.LAST_ICE_EXIT_X + 52.0, gateTop, 18.0, gateBottom - gateTop);
        g.fillRect(ClassicScripts.LAST_ICE_EXIT_X - 90.0, gateTop, 160.0, 18.0);
        g.setFill(Color.web("#69F0AE", 0.18));
        g.fillRect(ClassicScripts.LAST_ICE_EXIT_TRIGGER_X, gateBottom - 20.0, ClassicScripts.LAST_ICE_EXIT_X + 70.0 - ClassicScripts.LAST_ICE_EXIT_TRIGGER_X, 20.0);
        g.setStroke(Color.web("#B9F6CA"));
        g.setLineWidth(7);
        g.strokeLine(ClassicScripts.LAST_ICE_EXIT_X - 46.0, gateTop + 80.0, ClassicScripts.LAST_ICE_EXIT_X + 36.0, gateTop + 80.0);
        g.strokeLine(ClassicScripts.LAST_ICE_EXIT_X + 36.0, gateTop + 80.0, ClassicScripts.LAST_ICE_EXIT_X + 12.0, gateTop + 56.0);
        g.strokeLine(ClassicScripts.LAST_ICE_EXIT_X + 36.0, gateTop + 80.0, ClassicScripts.LAST_ICE_EXIT_X + 12.0, gateTop + 104.0);
        g.setFill(Color.web("#E8FFF1"));
        g.setFont(Font.font("Arial Black", 'BOLD', 34));
        g.setTextAlign('CENTER');
        g.fillText("EXIT", ClassicScripts.LAST_ICE_EXIT_X - 10.0, gateTop + 145.0);
      } else {
        g.setFill(Color.web("#EF5350", 0.48));
        g.fillRect(ClassicScripts.LAST_ICE_EXIT_X, gateTop, 48.0, gateBottom - gateTop);
        g.setStroke(Color.WHITE);
        g.setLineWidth(7);
        g.strokeRect(ClassicScripts.LAST_ICE_EXIT_X - 36.0, gateTop - 20.0, 120.0, gateBottom - gateTop + 20.0);
      }
    }
    if (this.classicEncounter.style === 'LAST_SUN_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) {
        let radius = 250.0 + this.classicLastSunPhase * 65.0 + pulse * 24.0;
        g.setFill(Color.web("#FFE082", 0.14 + this.classicLastSunPhase * 0.05));
        g.fillOval(boss.bodyCenterX() - radius, boss.bodyCenterY() - radius, radius * 2.0, radius * 2.0);
        g.setStroke(Color.web("#FFF59D", 0.72));
        g.setLineWidth(12.0);
        g.strokeOval(boss.bodyCenterX() - radius, boss.bodyCenterY() - radius, radius * 2.0, radius * 2.0);
      }
    }
  }
  // BirdGame3.java 61491
  setupShoebillClassicRoute(encounter) {
    this.classicShoebillMarshWaveIndex = 0;
    this.classicMireEchoRespawnCooldown = 0;
    this.classicMireOracleLastStocks = 1;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'SHOEBILL' || encounter === null) {
      return;
    }
    if (encounter.style === 'MIRE_ORACLE_BOSS') {
      let oracle = this.realMireOracle();
      if (oracle !== null) { this.classicMireOracleLastStocks = Math.max(1, this.scores[oracle.playerIndex]); }
      this.match.addToKillFeed("MIRE ORACLE: follow the golden ripple, not the reflection.");
    } else { if (encounter.style === 'RIPPLE_HUNT') {
      this.match.addToKillFeed("RIPPLE HUNT: every ordinary attack can break a marsh target.");
    } else { if (encounter.style === 'MARSH_GAUNTLET') {
      this.match.addToKillFeed("MARSH WAVE 1/3 ENTERS. Recovery waits between waves.");
    } } }
  }
  // BirdGame3.java 61510
  applyShoebillClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'SHOEBILL' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded || this.classicEncounter.style !== 'MIRE_ORACLE_BOSS') {
      return;
    }
    let oracle = this.realMireOracle();
    if (oracle === null) { return; }
    let stocks = Math.max(0, this.scores[oracle.playerIndex]);
    if (stocks < this.classicMireOracleLastStocks && stocks > 0) {
      this.classicMireOracleLastStocks = stocks;
      this.classicMireEchoRespawnCooldown = 36;
      this.match.addToKillFeed(stocks === 2 ? "THE ORACLE BREAKS THE WATER INTO NEW REFLECTIONS." : "THE FINAL REFLECTIONS RISE \u2014 THE GOLDEN RIPPLE REMAINS TRUE.");
    }
    if (this.classicMireEchoRespawnCooldown > 0 && --this.classicMireEchoRespawnCooldown === 0) {
      this.respawnMireEcho(2, "Mire Echo I", 3150.0, ClassicScripts.STILLWATER_MAIN_Y - 620.0);
      this.respawnMireEcho(3, "Mire Echo II", 4900.0, ClassicScripts.STILLWATER_MAIN_Y - 350.0);
    }
  }
  // BirdGame3.java 61532
  realMireOracle() {
    for (let bird of this.players) {
      if (bird !== null && bird.name !== null && bird.name.startsWith("Boss: The Mire Oracle")) {
        return bird;
      }
    }
    return null;
  }
  // BirdGame3.java 61606
  drawClassicShoebillRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'SHOEBILL') { return; }
    if (this.classicEncounter.style === 'RIPPLE_HUNT') {
      let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.09);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        let target = this.players[slot];
        if (target === null || target.health <= 0.0) { continue; }
        g.setStroke(Color.web("#9BE7D0", 0.36 + pulse * 0.3));
        g.setLineWidth(7.0);
        let cx = target.bodyCenterX();
        let cy = target.bodyCenterY() + 55.0;
        for (let ring = 0; ring < 3; ring++) {
          let radius = 54.0 + ring * 42.0 + pulse * 18.0;
          g.strokeOval(cx - radius, cy - radius * 0.25, radius * 2.0, radius * 0.5);
        }
      }
    }
    if (this.classicEncounter.style === 'MIRE_ORACLE_BOSS') {
      let oracle = this.realMireOracle();
      if (oracle === null || oracle.health <= 0.0) { return; }
      let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.075);
      let cx = oracle.bodyCenterX();
      let cy = oracle.bodyCenterY() + oracle.bodyHeight() * 0.48;
      g.setStroke(Color.web("#FFE082", 0.66 + pulse * 0.26));
      g.setLineWidth(12.0);
      for (let ring = 0; ring < 4; ring++) {
        let radius = 72.0 + ring * 55.0 + pulse * 20.0;
        g.strokeOval(cx - radius, cy - radius * 0.23, radius * 2.0, radius * 0.46);
      }
      g.setFill(Color.web("#FFE082", 0.92));
      g.setFont(Font.font("Consolas", 'BOLD', 25));
      g.setTextAlign('CENTER');
      g.fillText("TRUE WAKE", cx, cy + 96.0);
    }
  }
  // BirdGame3.java 61642
  setupCharlesClassicRoute(encounter) {
    this.classicPitchBells.splice(0);
    this.classicMaestroNotes.splice(0);
    this.classicPitchSequence = Array(0).fill(0);
    this.classicPitchSequenceIndex = 0;
    this.classicPitchRevealFrames = 0;
    this.classicPitchAttackWasHeld = false;
    this.classicPitchHitCooldown = 0;
    this.classicPitchCompleted = false;
    this.classicCharlesWaveIndex = 0;
    this.classicCharlesBossPhase = 0;
    this.classicCharlesBossAttackTimer = 96;
    this.classicCharlesBossAttackKind = 0;
    this.classicCharlesBossHitCooldown = 0;
    this.classicCharlesBossCloseDamage = 0.0;
    this.classicCharlesBossCloseDamageWindow = 0;
    this.classicCharlesBossReversalTimer = 0;
    this.classicCharlesBossReversalCooldown = 0;
    this.classicCharlesBossFlightWaypoint = 0;
    this.classicCharlesBossAttackTargetX = ClassicScripts.SILENT_FIELD_CENTER_X;
    this.classicCharlesBossAttackTargetY = ClassicScripts.SILENT_FIELD_CENTER_Y;
    this.classicCharlesBossAttackOriginX = ClassicScripts.SILENT_FIELD_CENTER_X;
    this.classicCharlesBossAttackOriginY = ClassicScripts.SILENT_FIELD_CENTER_Y;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'MOCKINGBIRD' || encounter === null) {
      return;
    }
    if (encounter.style === 'PERFECT_PITCH') {
      let surfaceY = 2400 - 230.0;
      this.classicPitchBells.push(new ClassicPitchBell(1380.0, surfaceY, Color.web("#FFCA28"), "I"));
      this.classicPitchBells.push(new ClassicPitchBell(2450.0, surfaceY, Color.web("#80DEEA"), "II"));
      this.classicPitchBells.push(new ClassicPitchBell(3550.0, surfaceY, Color.web("#CE93D8"), "III"));
      this.classicPitchBells.push(new ClassicPitchBell(4620.0, surfaceY, Color.web("#FF8A65"), "IV"));
      this.classicPitchSequence = [0, 2, 1, 3];
      this.classicPitchRevealFrames = 150;
      this.match.addToKillFeed("PERFECT PITCH: watch the four-note score, then strike the bells in order.");
    } else { if (encounter.style === 'CHARLES_UNDERSTUDIES') {
      this.match.addToKillFeed("UNDERSTUDY 1/3 ENTERS \u2014 each Charles uses only his normal Mimic kit.");
    } else { if (encounter.style === 'CHOIR_MASK_GAUNTLET') {
      this.match.addToKillFeed("DEAD AIR: launch three original Choir Masks, one movement at a time.");
    } else { if (encounter.style === 'HOLLOW_MAESTRO_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) { boss.classicMaxHealthOverride = Math.max(1.0, boss.health); }
      this.match.addToKillFeed("HOLLOW SCORE: drain the Maestro's stamina through three movements. Gold marks every cue.");
    } } } }
  }
  // BirdGame3.java 61689
  applyCharlesClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'MOCKINGBIRD' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) {
      return;
    }
    if (this.classicPitchHitCooldown > 0) { this.classicPitchHitCooldown--; }
    if (this.classicCharlesBossHitCooldown > 0) { this.classicCharlesBossHitCooldown--; }
    for (let bell of this.classicPitchBells) {
      if (bell.pulseFrames > 0) { bell.pulseFrames--; }
    }
    switch (this.classicEncounter.style) {
      case 'PERFECT_PITCH': {
        this.updateCharlesPerfectPitch();
        break;
      }
      case 'CHOIR_MASK_GAUNTLET': {
        this.updateCharlesChoirMasks();
        break;
      }
      case 'HOLLOW_MAESTRO_BOSS': {
        this.updateCharlesHollowMaestro();
        break;
      }
      default: {
        {}
        break;
      }
    }
  }
  // BirdGame3.java 61708
  updateCharlesPerfectPitch() {
    let player = this.players[0];
    if (player === null || player.health <= 0.0 || this.classicPitchCompleted) { return; }
    if (this.classicPitchRevealFrames > 0) {
      this.classicPitchRevealFrames--;
      this.classicPitchAttackWasHeld = this.isAttackPressed(0);
      return;
    }
    let attackHeld = this.isAttackPressed(0);
    let newStrike = attackHeld && !this.classicPitchAttackWasHeld && this.classicPitchHitCooldown === 0;
    this.classicPitchAttackWasHeld = attackHeld;
    if (!newStrike || this.classicPitchSequence.length === 0) { return; }
    let nearest = -1;
    let nearestDistance = Number.MAX_VALUE;
    for (let i = 0; i < this.classicPitchBells.length; i++) {
      let bell = this.classicPitchBells[i];
      let distance = Math.hypot(player.bodyCenterX() - bell.x, player.bodyCenterY() - (bell.y - 82.0));
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = i;
      }
    }
    if (nearest < 0 || nearestDistance > 250.0) { return; }
    this.registerCharlesPitchStrike(nearest);
  }
  // BirdGame3.java 61736
  registerCharlesPitchStrike(bellIndex) {
    if (this.classicPitchCompleted || this.classicPitchRevealFrames > 0 || this.classicPitchSequence.length === 0 || bellIndex < 0 || bellIndex >= this.classicPitchBells.length) {
      return false;
    }
    this.classicPitchHitCooldown = 12;
    let bell = this.classicPitchBells[bellIndex];
    bell.pulseFrames = 24;
    if (bellIndex !== this.classicPitchSequence[this.classicPitchSequenceIndex]) {
      this.classicPitchSequenceIndex = 0;
      this.classicPitchRevealFrames = 70;
      this.match.sounds.vary(clips.bonkClip, 0.32, 0.68, 0.0);
      this.match.addToKillFeed("WRONG NOTE \u2014 the score returns to its opening bar.");
      return false;
    }
    this.classicPitchSequenceIndex++;
    this.match.sounds.playClassicNectarRingSfx(this.classicPitchSequenceIndex, this.classicPitchSequence.length);
    this.classicRunScore += 600;
    this.match.addToKillFeed("TRUE NOTE " + this.classicPitchSequenceIndex + "/" + this.classicPitchSequence.length);
    if (this.classicPitchSequenceIndex >= this.classicPitchSequence.length) {
      this.classicPitchCompleted = true;
      this.classicBonusCoins += 75;
      this.classicRunScore += 5000;
      this.match.addToKillFeed("PERFECT PITCH! Bird Coins +75.");
      this.matchController.triggerMatchEnd(this.players[0]);
    }
    return true;
  }
  // BirdGame3.java 61766
  updateCharlesChoirMasks() {
    let player = this.players[0];
    if (player === null || !this.playerHasStocksRemaining(0)) { return; }
    for (let slot = 1; slot < this.activePlayers; slot++) {
      let mask = this.players[slot];
      if (mask === null || this.getEffectiveTeam(slot) !== 2 || !this.playerHasStocksRemaining(slot)) { continue; }
      let dx = player.bodyCenterX() - mask.bodyCenterX();
      let dy = player.bodyCenterY() - mask.bodyCenterY();
      mask.facingRight = dx >= 0.0;
      mask.vx = clamp(mask.vx + Math.sign(dx) * 0.18, -5.4, 5.4);
      if (dy < -180.0 && mask.isOnGround() && (this.simTick + slot * 23) % 82 === 0) {
        mask.vy = -12.0;
      }
      if ((this.simTick + slot * 31) % 82 === 0 && Math.abs(dx) < 285.0 && Math.abs(dy) < 210.0) {
        let damage = 8.0 + this.classicCharlesWaveIndex * 2.0;
        player.receiveExternalDamage(damage);
        player.vx += Math.sign(dx === 0.0 ? 1.0 : dx) * 7.5;
        player.vy -= 6.5;
        this.match.sounds.vary(clips.bonkClip, 0.28, 0.92 + this.classicCharlesWaveIndex * 0.13, 0.0);
      }
    }
  }
  // BirdGame3.java 61789
  updateCharlesHollowMaestro() {
    let boss = this.firstClassicEnemyWithStocks();
    let player = this.players[0];
    if (boss === null || player === null || !this.playerHasStocksRemaining(0)) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicCharlesBossPhase) {
      let movementsCrossed = nextPhase - this.classicCharlesBossPhase;
      this.classicCharlesBossPhase = nextPhase;
      player.heal(12.0 * movementsCrossed);
      this.classicCharlesBossAttackTimer = 104;
      this.match.addToKillFeed(this.classicCharlesBossPhase === 1 ? "SECOND MOVEMENT: the Hollow Score accelerates. 12% repaired." : "FINAL MOVEMENT: the Maestro abandons silence for force. 12% repaired per movement.");
      this.shakeIntensity = Math.max(this.shakeIntensity, 18.0 + this.classicCharlesBossPhase * 4.0);
    }
    let dx = player.bodyCenterX() - boss.bodyCenterX();
    boss.facingRight = dx >= 0.0;
    let phase = this.classicCharlesBossPhase;
    this.steerHollowMaestroFlight(boss, phase);
    this.updateHollowMaestroNotes(player);
    if (this.classicCharlesBossCloseDamageWindow > 0) {
      this.classicCharlesBossCloseDamageWindow--;
      if (this.classicCharlesBossCloseDamageWindow === 0) { this.classicCharlesBossCloseDamage = 0.0; }
    }
    if (this.classicCharlesBossReversalCooldown > 0) { this.classicCharlesBossReversalCooldown--; }
    if (this.classicCharlesBossReversalTimer > 0) {
      this.classicCharlesBossReversalTimer--;
      if (this.classicCharlesBossReversalTimer === ClassicScripts.HOLLOW_MAESTRO_REVERSAL_IMPACT_FRAME) {
        this.performHollowMaestroReversal(boss, player, phase);
      }
      return;
    }
    if (this.classicCharlesBossAttackTimer > 0) {
      if (this.classicCharlesBossAttackTimer === 72) {
        this.lockHollowMaestroAttackCue(boss, player);
      }
      if (this.classicCharlesBossAttackTimer === 52 || (phase >= 1 && this.classicCharlesBossAttackTimer === 40)) {
        this.spawnHollowMaestroNote(boss, player, phase);
      }
      this.classicCharlesBossAttackTimer--;
      if (this.classicCharlesBossAttackTimer === 36 && this.classicCharlesBossHitCooldown === 0) {
        this.performHollowMaestroAttack(boss, player, phase);
      }
    } else {
      this.classicCharlesBossAttackKind = (this.classicCharlesBossAttackKind + 1) % 3;
      this.advanceHollowMaestroFlightWaypoint();
      this.classicCharlesBossAttackTimer = Math.max(76, 112 - phase * 14);
    }
  }
  // BirdGame3.java 61846
  steerHollowMaestroFlight(boss, phase) {
    let waypoint = mod(this.classicCharlesBossFlightWaypoint, ClassicScripts.HOLLOW_MAESTRO_FLIGHT_X.length);
    let targetX = ClassicScripts.HOLLOW_MAESTRO_FLIGHT_X[waypoint];
    let targetY = ClassicScripts.HOLLOW_MAESTRO_FLIGHT_Y[waypoint];
    let dx = targetX - boss.bodyCenterX();
    let dy = targetY - boss.bodyCenterY();
    let horizontalSpeed = 4.8 + phase * 0.55;
    let verticalSpeed = 5.8 + phase * 0.45;
    let targetVx = clamp(dx * 0.018, -horizontalSpeed, horizontalSpeed);
    let targetVy = clamp(dy * 0.024, -verticalSpeed, verticalSpeed);
    boss.vx += (targetVx - boss.vx) * 0.18;
    boss.vy += (targetVy - boss.vy) * 0.24 - 0.75 * 0.78;
    boss.vx = clamp(boss.vx, -horizontalSpeed, horizontalSpeed);
    boss.vy = clamp(boss.vy, -verticalSpeed, verticalSpeed);
  }
  // BirdGame3.java 61864
  advanceHollowMaestroFlightWaypoint() {
    this.classicCharlesBossFlightWaypoint = mod(this.classicCharlesBossFlightWaypoint + 1, ClassicScripts.HOLLOW_MAESTRO_FLIGHT_X.length);
  }
  // BirdGame3.java 61869
  lockHollowMaestroAttackCue(boss, player) {
    this.classicCharlesBossAttackTargetX = player.bodyCenterX();
    this.classicCharlesBossAttackTargetY = player.bodyCenterY();
    this.classicCharlesBossAttackOriginX = boss.bodyCenterX();
    this.classicCharlesBossAttackOriginY = boss.bodyCenterY();
  }
  // BirdGame3.java 61876
  spawnHollowMaestroNote(boss, player, phase) {
    let dx = player.bodyCenterX() - boss.bodyCenterX();
    let dy = player.bodyCenterY() - boss.bodyCenterY();
    let distance = Math.max(1.0, Math.hypot(dx, dy));
    let speed = 12.5 + phase;
    let volleyOffset = this.classicCharlesBossAttackTimer === 40 ? 0.1 : -0.06;
    let aimX = dx / distance;
    let aimY = dy / distance;
    let vx = (aimX - aimY * volleyOffset) * speed;
    let vy = (aimY + aimX * volleyOffset) * speed;
    this.classicMaestroNotes.push(new ClassicMaestroNote(boss.bodyCenterX(), boss.bodyCenterY(), vx, vy, 210, phase, this.classicCharlesBossAttackKind));
    while (this.classicMaestroNotes.length > 24) { this.classicMaestroNotes.shift(); }
  }
  // BirdGame3.java 61891
  updateHollowMaestroNotes(player) {
    for (let i = this.classicMaestroNotes.length - 1; i >= 0; i--) {
      let note = this.classicMaestroNotes[i];
      let dx = player.bodyCenterX() - note.x;
      let dy = player.bodyCenterY() - note.y;
      let distance = Math.max(1.0, Math.hypot(dx, dy));
      let homing = 0.06 + note.phase * 0.015;
      note.vx += dx / distance * homing;
      note.vy += dy / distance * homing;
      let speed = Math.hypot(note.vx, note.vy);
      let maxSpeed = 15.0 + note.phase;
      if (speed > maxSpeed) {
        note.vx *= maxSpeed / speed;
        note.vy *= maxSpeed / speed;
      }
      note.x += note.vx;
      note.y += note.vy;
      note.life--;
      let hitRadius = player.combatRadius() + 32.0 + note.phase * 4.0;
      if (Math.hypot(player.bodyCenterX() - note.x, player.bodyCenterY() - note.y) <= hitRadius) {
        let dealtDamage = player.receiveExternalDamage(3.8 + note.phase * 0.9);
        let launchDirection = note.vx === 0.0 ? 1.0 : Math.sign(note.vx);
        player.applyExternalDamageScaledLaunch(launchDirection * (4.8 + note.phase * 0.7), -4.5 - note.phase * 0.6, dealtDamage);
        player.stunTime = Math.max(player.stunTime, 5.0 + note.phase);
        this.match.sounds.vary(clips.bonkClip, 0.24, 1.08 + note.kind * 0.09, 0.0);
        remove(this.classicMaestroNotes, i);
      } else { if (note.life <= 0 || note.x < -300.0 || note.x > 6000 + 300.0 || note.y < -300.0 || note.y > 3000 + 300.0) {
        remove(this.classicMaestroNotes, i);
      } }
    }
  }
  // BirdGame3.java 61926
  onClassicStaminaBossDamaged(boss, attacker, dealtDamage) {
    if (!this.isClassicStaminaBoss(boss) || boss.health <= 0.0 || attacker === null || attacker === boss || dealtDamage <= 0.0) {
      return;
    }
    if (this.classicEncounter.style === 'SEAMREAVER_BOSS') {
      if (this.classicSeamreaverGuardTimer > 0 || this.classicSeamreaverGuardCooldown > 0) { return; }
      this.classicSeamreaverBurstDamage += dealtDamage;
      this.classicSeamreaverBurstWindow = ClassicScripts.SEAMREAVER_BURST_WINDOW_FRAMES;
      if (this.classicSeamreaverBurstDamage >= ClassicScripts.SEAMREAVER_BURST_TRIGGER_DAMAGE) {
        this.classicSeamreaverGuardTimer = ClassicScripts.SEAMREAVER_GUARD_FRAMES;
        this.classicSeamreaverGuardCooldown = 230;
        this.classicSeamreaverBurstDamage = 0.0;
        this.classicSeamreaverBurstWindow = 0;
        this.match.addToKillFeed("SEAM GUARD \u2014 disengage before the fracture burst!");
      }
      return;
    }
    if (this.classicEncounter.style === 'BELLKEEPER_BOSS') {
      if (this.classicBellkeeperReversalTimer > 0 || this.classicBellkeeperReversalCooldown > 0) { return; }
      let distance = Math.hypot(attacker.bodyCenterX() - boss.bodyCenterX(), attacker.bodyCenterY() - boss.bodyCenterY());
      if (distance > 410.0) { return; }
      this.classicBellkeeperCloseDamage += dealtDamage;
      this.classicBellkeeperDamageWindow = 72;
      if (this.classicBellkeeperCloseDamage >= 44.0) {
        this.classicBellkeeperReversalTimer = 48;
        this.classicBellkeeperReversalCooldown = 250;
        this.classicBellkeeperCloseDamage = 0.0;
        this.classicBellkeeperDamageWindow = 0;
        this.classicBellkeeperWaypoint = (this.classicBellkeeperWaypoint + 2) % ClassicScripts.BELLKEEPER_FLIGHT_X.length;
        this.match.addToKillFeed("COUNTER-CHIME WINDUP \u2014 the Bellkeeper is escaping the corner!");
      }
      return;
    }
    if (this.classicEncounter.style === 'DEBT_ENGINE_BOSS') {
      if (this.classicDebtEngineReversalTimer > 0 || this.classicDebtEngineReversalCooldown > 0) { return; }
      let distance = Math.hypot(attacker.bodyCenterX() - boss.bodyCenterX(), attacker.bodyCenterY() - boss.bodyCenterY());
      if (distance > 420.0) { return; }
      this.classicDebtEngineCloseDamage += dealtDamage;
      this.classicDebtEngineDamageWindow = 70;
      if (this.classicDebtEngineCloseDamage >= 42.0) {
        this.classicDebtEngineReversalTimer = 50;
        this.classicDebtEngineReversalCooldown = 235;
        this.classicDebtEngineCloseDamage = 0.0;
        this.classicDebtEngineDamageWindow = 0;
        this.classicDebtEngineWaypoint = (this.classicDebtEngineWaypoint + 2) % ClassicScripts.DEBT_ENGINE_FLIGHT_X.length;
        this.match.addToKillFeed("COLLECTION BURST WINDUP \u2014 the Debt Engine is escaping the corner!");
      }
      return;
    }
    if (this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      if (this.classicBlueSkyReversalTimer > 0 || this.classicBlueSkyReversalCooldown > 0) { return; }
      let distance = Math.hypot(attacker.bodyCenterX() - boss.bodyCenterX(), attacker.bodyCenterY() - boss.bodyCenterY());
      if (distance > 420.0) { return; }
      this.classicBlueSkyCloseDamage += dealtDamage;
      this.classicBlueSkyDamageWindow = 72;
      if (this.classicBlueSkyCloseDamage >= 34.0) {
        this.classicBlueSkyReversalTimer = 48;
        this.classicBlueSkyReversalCooldown = 230;
        this.classicBlueSkyCloseDamage = 0.0;
        this.classicBlueSkyDamageWindow = 0;
        this.classicBlueSkyWaypoint = (this.classicBlueSkyWaypoint + 2) % ClassicScripts.BLUE_SKY_ENGINE_FLIGHT_X.length;
        this.match.addToKillFeed("PRESSURE RELEASE WINDUP \u2014 break away from the Engine!");
      }
      return;
    }
    if (this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      if (this.classicOldOwlReversalTimer > 0 || this.classicOldOwlReversalCooldown > 0) { return; }
      let distance = Math.hypot(attacker.bodyCenterX() - boss.bodyCenterX(), attacker.bodyCenterY() - boss.bodyCenterY());
      if (distance > 420.0) { return; }
      this.classicOldOwlCloseDamage += dealtDamage;
      this.classicOldOwlDamageWindow = 72;
      if (this.classicOldOwlCloseDamage >= 38.0) {
        this.classicOldOwlReversalTimer = 46;
        this.classicOldOwlReversalCooldown = 230;
        this.classicOldOwlCloseDamage = 0.0;
        this.classicOldOwlDamageWindow = 0;
        this.classicOldOwlPerch = (this.classicOldOwlPerch + 2) % ClassicScripts.OLD_OWL_PERCH_X.length;
        this.match.addToKillFeed("DEFENSIVE WING BURST \u2014 the Old Owl escapes the corner!");
      }
      return;
    }
    if (this.classicCharlesBossReversalTimer > 0 || this.classicCharlesBossReversalCooldown > 0) { return; }
    let distance = Math.hypot(attacker.bodyCenterX() - boss.bodyCenterX(), attacker.bodyCenterY() - boss.bodyCenterY());
    if (distance > 390.0) { return; }
    this.classicCharlesBossCloseDamage += dealtDamage;
    this.classicCharlesBossCloseDamageWindow = ClassicScripts.HOLLOW_MAESTRO_REVERSAL_WINDOW_FRAMES;
    if (this.classicCharlesBossCloseDamage >= ClassicScripts.HOLLOW_MAESTRO_REVERSAL_TRIGGER_DAMAGE) {
      this.beginHollowMaestroReversal();
    }
  }
  // BirdGame3.java 62023
  beginHollowMaestroReversal() {
    if (this.classicCharlesBossReversalTimer > 0 || this.classicCharlesBossReversalCooldown > 0) { return; }
    this.classicCharlesBossReversalTimer = ClassicScripts.HOLLOW_MAESTRO_REVERSAL_WINDUP_FRAMES;
    this.classicCharlesBossReversalCooldown = ClassicScripts.HOLLOW_MAESTRO_REVERSAL_COOLDOWN_FRAMES;
    this.classicCharlesBossCloseDamage = 0.0;
    this.classicCharlesBossCloseDamageWindow = 0;
    this.advanceHollowMaestroFlightWaypoint();
    this.classicCharlesBossAttackTimer = Math.max(this.classicCharlesBossAttackTimer, 74);
    this.match.addToKillFeed("DISSONANCE REVERSAL \u2014 break away before the counterbeat!");
  }
  // BirdGame3.java 62034
  performHollowMaestroReversal(boss, player, phase) {
    let dx = player.bodyCenterX() - boss.bodyCenterX();
    let dy = player.bodyCenterY() - boss.bodyCenterY();
    if (Math.hypot(dx, dy) > 540.0) { return; }
    let direction = dx === 0.0 ? (boss.facingRight ? 1.0 : -1.0) : Math.sign(dx);
    let dealtDamage = player.receiveExternalDamage(6.0 + phase * 1.5);
    player.applyExternalDamageScaledLaunch(direction * (13.5 + phase), -7.5 - phase, dealtDamage);
    player.stunTime = Math.max(player.stunTime, 10.0 + phase * 2.0);
    this.classicCharlesBossHitCooldown = Math.max(this.classicCharlesBossHitCooldown, 28);
    this.shakeIntensity = Math.max(this.shakeIntensity, 20.0 + phase * 4.0);
    this.match.sounds.vary(clips.hugewaveClip, 0.52, 0.58 + phase * 0.08, 0.0);
  }
  // BirdGame3.java 62047
  static hollowMaestroPhaseForHealth(health, maxHealth) {
    let ratio = clamp(health / Math.max(1.0, maxHealth), 0.0, 1.0);
    if (ratio <= 1.0 / 3.0) { return 2; }
    if (ratio <= 2.0 / 3.0) { return 1; }
    return 0;
  }
  // BirdGame3.java 62054
  isClassicStaminaBoss(bird) {
    return bird !== null && this.classicModeActive && this.classicEncounter !== null && (this.classicEncounter.style === 'HOLLOW_MAESTRO_BOSS' || this.classicEncounter.style === 'SEAMREAVER_BOSS' || this.classicEncounter.style === 'BELLKEEPER_BOSS' || this.classicEncounter.style === 'DEBT_ENGINE_BOSS' || this.classicEncounter.style === 'OPIUM_STILL_KING_BOSS' || this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS' || this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS') && this.getEffectiveTeam(bird.playerIndex) === 2;
  }
  // BirdGame3.java 62068
  classicStaminaBossIncomingDamageScale(bird) {
    if (!this.isClassicStaminaBoss(bird)) { return 1.0; }
    if (this.classicEncounter.style === 'SEAMREAVER_BOSS') {
      return this.classicSeamreaverGuardTimer > 0 ? ClassicScripts.SEAMREAVER_GUARD_DAMAGE_SCALE : ClassicScripts.SEAMREAVER_OPEN_DAMAGE_SCALE;
    }
    if (this.classicEncounter.style === 'BELLKEEPER_BOSS') {
      return 1.38 * (this.classicBellkeeperReversalTimer > 0 ? 0.38 : 1.0);
    }
    if (this.classicEncounter.style === 'DEBT_ENGINE_BOSS') {
      let coreExposure = this.classicDebtEngineAttackTimer < 42 ? 1.42 : 0.78;
      return coreExposure * (this.classicDebtEngineReversalTimer > 0 ? 0.32 : 1.0);
    }
    if (this.classicEncounter.style === 'OPIUM_STILL_KING_BOSS') {
      let exposed = !(this.classicOpiumCertaintySeals.length === 0) && this.classicOpiumCertaintySeals.every((seal) => seal.broken);
      return exposed ? 1.18 : 0.1;
    }
    if (this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      let shell = this.classicBlueSkyOverheatTimer > 0 ? ClassicScripts.BLUE_SKY_ENGINE_OPEN_DAMAGE_SCALE : ClassicScripts.BLUE_SKY_ENGINE_CLOSED_DAMAGE_SCALE;
      return shell * (this.classicBlueSkyReversalTimer > 0 ? 0.3 : 1.0);
    }
    if (this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      let state = this.classicOldOwlOpenTimer > 0 ? ClassicScripts.OLD_OWL_OPEN_DAMAGE_SCALE : ClassicScripts.OLD_OWL_GUARDED_DAMAGE_SCALE;
      return state * (this.classicOldOwlReversalTimer > 0 ? 0.28 : 1.0);
    }
    return ClassicScripts.HOLLOW_MAESTRO_STAGGER_DAMAGE_SCALE * (this.classicCharlesBossReversalTimer > 0 ? ClassicScripts.HOLLOW_MAESTRO_REVERSAL_ARMOR_SCALE : 1.0);
  }
  // BirdGame3.java 62100
  activeClassicStaminaBoss() {
    let boss = this.firstClassicEnemyWithStocks();
    return this.isClassicStaminaBoss(boss) && boss.health > 0.0 ? boss : null;
  }
  // BirdGame3.java 62105
  classicStaminaBossHealthRatio() {
    let boss = this.firstClassicEnemyWithStocks();
    if (!this.isClassicStaminaBoss(boss)) { return 0.0; }
    return clamp(boss.health / Math.max(1.0, boss.getMaxHealth()), 0.0, 1.0);
  }
  // BirdGame3.java 62111
  classicStaminaBossMovement() {
    if (this.classicEncounter !== null && this.classicEncounter.style === 'SEAMREAVER_BOSS') {
      return clamp(this.classicSeamreaverPhase + 1, 1, 3);
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'BELLKEEPER_BOSS') {
      return clamp(this.classicBellkeeperPhase + 1, 1, 3);
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'DEBT_ENGINE_BOSS') {
      return clamp(this.classicDebtEnginePhase + 1, 1, 3);
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'OPIUM_STILL_KING_BOSS') {
      return clamp(this.classicOpiumStillKingPhase + 1, 1, 3);
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      return clamp(this.classicBlueSkyPhase + 1, 1, 3);
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      return clamp(this.classicOldOwlPhase + 1, 1, 3);
    }
    return clamp(this.classicCharlesBossPhase + 1, 1, 3);
  }
  // BirdGame3.java 62133
  classicStaminaBossTimeoutMessage() {
    if (this.classicEncounter !== null && this.classicEncounter.style === 'SEAMREAVER_BOSS') {
      return "TIME! The Seamreaver completes Zero Divide.";
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'BELLKEEPER_BOSS') {
      return "TIME! The Bellkeeper seals the final vault.";
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'DEBT_ENGINE_BOSS') {
      return "TIME! The Debt Engine inventories the whole sky.";
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'OPIUM_STILL_KING_BOSS') {
      return "TIME! The Still King fixes the twelfth future forever.";
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      return "TIME! The Blue Sky Engine patents the final cloud.";
    }
    if (this.classicEncounter !== null && this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      return "TIME! The Old Owl silences the final warning.";
    }
    return "TIME! The Hollow Maestro's score remains unbroken.";
  }
  // BirdGame3.java 62188
  performHollowMaestroAttack(boss, player, phase) {
    let dx = player.bodyCenterX() - boss.bodyCenterX();
    let dy = player.bodyCenterY() - boss.bodyCenterY();
    let hit = (() => { switch (this.classicCharlesBossAttackKind) {
      case 0: {
        return Math.abs(player.bodyCenterY() - this.classicCharlesBossAttackTargetY) < 185.0;
      }
      case 1: {
        return Math.abs(player.bodyCenterX() - this.classicCharlesBossAttackTargetX) < 330.0;
      }
      default: {
        return Math.hypot(player.bodyCenterX() - this.classicCharlesBossAttackOriginX, player.bodyCenterY() - this.classicCharlesBossAttackOriginY) < 940.0;
      }
    } })();
    if (!hit) { return; }
    let damage = 10.0 + phase * 2.5 + this.classicCharlesBossAttackKind * 1.5;
    let dealtDamage = player.receiveExternalDamage(damage);
    if (this.classicCharlesBossAttackKind === 0) {
      player.applyExternalDamageScaledLaunch(Math.sign(dx === 0.0 ? 1.0 : dx) * (9.0 + phase), -5.0 - phase, dealtDamage);
    } else { if (this.classicCharlesBossAttackKind === 1) {
      player.applyExternalDamageScaledLaunch(Math.sign(dx === 0.0 ? 1.0 : dx) * 4.0, -11.0 - phase, dealtDamage);
    } else {
      player.applyExternalDamageScaledLaunch(-Math.sign(dx === 0.0 ? 1.0 : dx) * (7.5 + phase), -7.0 - phase, dealtDamage);
    } }
    this.classicCharlesBossHitCooldown = 32;
    this.shakeIntensity = Math.max(this.shakeIntensity, 12.0 + phase * 4.0);
    this.match.sounds.vary(clips.hugewaveClip, 0.46, 0.72 + this.classicCharlesBossAttackKind * 0.12, 0.0);
  }
  // BirdGame3.java 62301
  isClassicPerfectPitchActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'PERFECT_PITCH' && !this.matchEnded;
  }
  // BirdGame3.java 62308
  finishClassicPerfectPitchFromTimeout() {
    if (!this.isClassicPerfectPitchActive()) { return; }
    this.match.addToKillFeed("TIME! The Perfect Pitch score was left unfinished.");
    this.matchController.triggerMatchEnd(null);
  }
  // BirdGame3.java 62349
  drawClassicRazorbillRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'RAZORBILL') { return; }
    let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.09);
    for (let anchor of this.classicRiftAnchors) {
      g.setFill(Color.web(anchor.closed ? "#263238" : "#00E5FF", anchor.closed ? 0.46 : 0.18 + pulse * 0.12));
      g.fillOval(anchor.x - 78.0, anchor.y - 78.0, 156.0, 156.0);
      g.setStroke(Color.web(anchor.closed ? "#78909C" : "#69F0E7", 0.78 + pulse * 0.2));
      g.setLineWidth(anchor.closed ? 7.0 : 12.0);
      g.strokePolygon([anchor.x, anchor.x + 58.0, anchor.x, anchor.x - 58.0], [anchor.y - 72.0, anchor.y, anchor.y + 72.0, anchor.y], 4);
      g.setFill(Color.WHITE);
      g.setFont(Font.font("Consolas", 'BOLD', 24));
      g.setTextAlign('CENTER');
      g.fillText(anchor.closed ? "SEALED" : "RIFT ANCHOR", anchor.x, anchor.y - 104.0);
    }
    if (this.classicEncounter.style === 'RAZORBILL_REFLECTION' && this.classicRazorbillReflectionTimer <= 80 && this.classicRazorbillReflectionTimer > 32) {
      let alpha = 0.18 + (80 - this.classicRazorbillReflectionTimer) / 48.0 * 0.48;
      g.setFill(Color.web("#EA80FC", alpha));
      g.fillRect(0.0, this.classicRazorbillReflectionTargetY - 135.0, 6000, 270.0);
      g.setFill(Color.web("#00E5FF", alpha));
      g.fillRect(this.classicRazorbillReflectionTargetX - 150.0, 0.0, 300.0, 3000);
    }
    if (this.classicEncounter.style === 'BETWEEN_LINES') {
      if (!this.classicRazorbillBonusReady) {
        let safe = ClassicScripts.RAZORBILL_BONUS_SAFE_LANES[Math.min(this.classicRazorbillBonusPatternIndex, 3)];
        for (let lane = 0; lane < 4; lane++) {
          let x = 900.0 + lane * 1050.0;
          g.setFill(Color.web(lane === safe ? "#69F0E7" : "#FF1744", lane === safe ? 0.12 + pulse * 0.08 : 0.04));
          g.fillRect(x, 0.0, 1050.0, 3000);
        }
        g.setFill(Color.WHITE);
        g.setFont(Font.font("Consolas", 'BOLD', 32));
        g.setTextAlign('CENTER');
        g.fillText("SAFE LANE " + (safe + 1) + "  \u2022  CUT IN " + Math.max(0, this.classicRazorbillBonusPatternTimer - 42), 3000.0, 320.0);
      } else {
        g.setFill(Color.web("#69F0E7", 0.16 + pulse * 0.12));
        g.fillOval(2850.0, this.battlefieldIslandY - 320.0, 300.0, 300.0);
        g.setStroke(Color.WHITE);
        g.setLineWidth(12.0);
        g.strokePolygon([3000, 3105, 3000, 2895], [this.battlefieldIslandY - 300, this.battlefieldIslandY - 170, this.battlefieldIslandY - 40, this.battlefieldIslandY - 170], 4);
      }
    }
    for (let shard of this.classicSeamShards) {
      let color = shard.phase >= 2 ? Color.web("#FF1744") : shard.phase === 1 ? Color.web("#EA80FC") : Color.web("#00E5FF");
      g.setStroke(color.deriveColor(0, 1, 1, 0.42));
      g.setLineWidth(14.0);
      g.strokeLine(shard.x - shard.vx * 5.0, shard.y - shard.vy * 5.0, shard.x, shard.y);
      g.setFill(Color.WHITE);
      g.fillPolygon([shard.x, shard.x + 22.0, shard.x, shard.x - 22.0], [shard.y - 38.0, shard.y, shard.y + 38.0, shard.y], 4);
    }
    if (this.classicEncounter.style === 'SEAMREAVER_BOSS' && this.classicSeamreaverGuardTimer > 0) {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) {
        let radius = 280.0 + this.classicSeamreaverGuardTimer * 4.0;
        g.setStroke(Color.web("#FF1744", 0.72));
        g.setLineWidth(18.0);
        g.strokeOval(boss.bodyCenterX() - radius, boss.bodyCenterY() - radius, radius * 2.0, radius * 2.0);
      }
    }
    g.setTextAlign('LEFT');
  }
  // BirdGame3.java 62421
  drawClassicRazorbillConstruct(g, bird) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'RAZORBILL' || bird === null || this.getEffectiveTeam(bird.playerIndex) !== 2) { return false; }
    let boss = this.classicEncounter.style === 'SEAMREAVER_BOSS';
    if (!boss && this.classicEncounter.style !== 'SEAM_WARDEN_GAUNTLET') { return false; }
    this.drawSeamConstruct(g, bird.bodyCenterX(), bird.bodyCenterY(), boss ? 1.75 : 0.9 + this.classicRazorbillWaveIndex * 0.08, boss, boss ? this.classicSeamreaverPhase : this.classicRazorbillWaveIndex);
    return true;
  }
  // BirdGame3.java 62432
  drawClassicGrinchHawkConstruct(g, bird) {
    if (!this.isClassicGrinchHawkConstructBird(bird)) { return false; }
    this.drawClockworkOwl(g, bird.bodyCenterX(), bird.bodyCenterY(), 1.56, this.classicBellkeeperPhase, true);
    return true;
  }
  // BirdGame3.java 62439
  drawClockworkOwl(g, cx, cy, scale, phase, boss) {
    let metal = phase >= 2 ? Color.web("#4A3842") : Color.web("#263849");
    let gold = phase >= 2 ? Color.web("#FF7043") : Color.web("#FFD166");
    let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.09);
    g.save();
    g.translate(cx, cy);
    g.scale(scale, scale);
    if (boss) {
      g.setStroke(gold.deriveColor(0, 1, 1, 0.22 + pulse * 0.22));
      g.setLineWidth(10.0);
      g.strokeOval(-150.0 - pulse * 10.0, -150.0 - pulse * 10.0, 300.0 + pulse * 20.0, 300.0 + pulse * 20.0);
    }
    g.setFill(Color.web("#11141A"));
    g.fillPolygon([-170, -72, -28, -10, -88], [20, -82, -55, 72, 104], 5);
    g.fillPolygon([170, 72, 28, 10, 88], [20, -82, -55, 72, 104], 5);
    g.setStroke(gold);
    g.setLineWidth(8.0);
    g.strokePolyline([-170, -72, -28, -10, -88], [20, -82, -55, 72, 104], 5);
    g.strokePolyline([170, 72, 28, 10, 88], [20, -82, -55, 72, 104], 5);
    g.setFill(metal);
    g.fillOval(-108, -118, 216, 250);
    g.setStroke(Color.web("#0A0C11"));
    g.setLineWidth(14.0);
    g.strokeOval(-108, -118, 216, 250);
    g.setFill(Color.web("#D7DEE5"));
    g.fillPolygon([-94, 0, 94, 70, 0, -70], [-82, -132, -82, 18, 116, 18], 6);
    g.setFill(Color.web("#101217"));
    g.fillOval(-76, -72, 68, 86);
    g.fillOval(8, -72, 68, 86);
    g.setFill(gold);
    g.fillOval(-48, -44, 24, 38);
    g.fillOval(24, -44, 24, 38);
    g.fillPolygon([-24, 24, 0], [18, 18, 64], 3);
    g.setStroke(gold.deriveColor(0, 1, 0.84, 0.9));
    g.setLineWidth(6.0);
    g.strokeOval(-44, 46, 88, 88);
    for (let tooth = 0; tooth < 8; tooth++) {
      let a = tooth * Math.PI / 4.0;
      g.strokeLine(Math.cos(a) * 36.0, 90 + Math.sin(a) * 36.0, Math.cos(a) * 52.0, 90 + Math.sin(a) * 52.0);
    }
    if (phase >= 2) {
      g.setStroke(Color.web("#FF5252"));
      g.setLineWidth(5.0);
      g.strokeLine(-84, -106, -35, -56);
      g.strokeLine(82, -112, 34, -58);
    }
    g.restore();
  }
  // BirdGame3.java 62496
  drawSeamConstruct(g, cx, cy, scale, boss, phase) {
    let accent = phase >= 2 ? Color.web("#FF1744") : phase === 1 ? Color.web("#EA80FC") : Color.web("#00E5FF");
    let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.08);
    g.save();
    g.translate(cx, cy);
    g.scale(scale, scale);
    g.rotate(boss ? Math.sin(this.simTick * 0.025) * 8.0 : phase * 12.0 - 12.0);
    if (boss) {
      g.setStroke(accent.deriveColor(0, 1, 1, 0.28 + pulse * 0.28));
      g.setLineWidth(12.0);
      for (let ring = 0; ring < 3; ring++) {
        let r = 145.0 + ring * 42.0 + pulse * 8.0;
        g.strokeOval(-r, -r, r * 2.0, r * 2.0);
      }
    }
    g.setFill(Color.web("#070813"));
    g.fillPolygon([-150, -76, -28, 0, 28, 76, 150, 82, 30, 0, -30, -82], [0, -68, -34, -142, -34, -68, 0, 58, 34, 152, 34, 58], 12);
    g.setStroke(accent);
    g.setLineWidth(boss ? 11.0 : 8.0);
    g.strokePolygon([-150, -76, -28, 0, 28, 76, 150, 82, 30, 0, -30, -82], [0, -68, -34, -142, -34, -68, 0, 58, 34, 152, 34, 58], 12);
    g.setFill(Color.web("#DCEFF5"));
    g.fillPolygon([-62, 0, 62, 36, 0, -36], [-34, -78, -34, 48, 84, 48], 6);
    g.setFill(Color.web("#05050B"));
    g.fillOval(-31, -29, 24, 52);
    g.fillOval(7, -29, 24, 52);
    g.setFill(accent.deriveColor(0, 1, 1, 0.76 + pulse * 0.24));
    g.fillOval(-23, -16, 10, 27);
    g.fillOval(13, -16, 10, 27);
    g.restore();
  }
  // BirdGame3.java 62532
  drawClassicGrinchHawkRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'GRINCHHAWK') { return; }
    let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.1);
    if (this.classicEncounter.style === 'QUIET_VAULT') {
      for (let seal of this.classicVaultSeals) {
        let color = seal.broken ? Color.web("#455A64") : Color.web("#FFD54F");
        g.setFill(color.deriveColor(0, 1, 1, seal.broken ? 0.28 : 0.18 + pulse * 0.12));
        g.fillOval(seal.x - 94.0, seal.y - 94.0, 188.0, 188.0);
        g.setStroke(color);
        g.setLineWidth(seal.broken ? 7.0 : 12.0);
        g.strokeRoundRect(seal.x - 52.0, seal.y - 58.0, 104.0, 116.0, 22.0, 22.0);
        g.strokeOval(seal.x - 31.0, seal.y - 80.0, 62.0, 70.0);
        g.setFill(Color.web(seal.broken ? "#263238" : "#FFF8E1"));
        g.fillOval(seal.x - 13.0, seal.y - 10.0, 26.0, 26.0);
      }
      g.setFill(Color.web(this.classicVaultExitOpen ? "#E0FFFF" : "#263238", this.classicVaultExitOpen ? 0.24 + pulse * 0.14 : 0.28));
      g.fillRect(ClassicScripts.QUIET_VAULT_EXIT_X - 170.0, 180.0, 340.0, 2400 - 430.0);
      g.setStroke(Color.web(this.classicVaultExitOpen ? "#80DEEA" : "#546E7A"));
      g.setLineWidth(14.0);
      g.strokeRoundRect(ClassicScripts.QUIET_VAULT_EXIT_X - 170.0, 180.0, 340.0, 2400 - 430.0, 70.0, 70.0);
      g.setFill(Color.WHITE);
      g.setFont(Font.font("Arial Black", 'BOLD', 30));
      g.setTextAlign('CENTER');
      g.fillText(this.classicVaultExitOpen ? "EXTRACT" : "SEALED", ClassicScripts.QUIET_VAULT_EXIT_X, 245.0);
      g.setTextAlign('LEFT');
    }
    if (this.classicEncounter.style === 'BELLKEEPER_BOSS') {
      for (let shot of this.classicBellkeeperProjectiles) {
        let color = shot.kind === 1 ? Color.web("#FF8F00") : shot.kind === 2 ? Color.web("#EC407A") : shot.kind === 3 ? Color.web("#B39DDB") : Color.web("#FFD54F");
        g.setFill(color.deriveColor(0, 1, 1, 0.28));
        let r = shot.kind === 1 ? 78.0 : 52.0;
        g.fillOval(shot.x - r, shot.y - r, r * 2.0, r * 2.0);
        g.setStroke(color);
        g.setLineWidth(shot.kind === 0 ? 10.0 : 7.0);
        if (shot.kind === 1) {
          g.strokePolygon([shot.x, shot.x + 48, shot.x, shot.x - 48], [shot.y - 62, shot.y, shot.y + 62, shot.y], 4);
        } else { if (shot.kind === 3) {
          this.drawClockworkOwl(g, shot.x, shot.y, 0.28, shot.phase, false);
        } else {
          g.strokeOval(shot.x - r * 0.55, shot.y - r * 0.55, r * 1.1, r * 1.1);
        } }
      }
    }
  }
  // BirdGame3.java 62580
  drawClassicCharlesRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'MOCKINGBIRD') { return; }
    if (this.classicEncounter.style === 'PERFECT_PITCH') {
      for (let i = 0; i < this.classicPitchBells.length; i++) {
        let bell = this.classicPitchBells[i];
        let pulse = bell.pulseFrames > 0 ? 1.16 : 1.0;
        this.drawPerfectPitchBell(g, bell, pulse, this.classicPitchRevealFrames === 0 && this.classicPitchSequenceIndex < this.classicPitchSequence.length && this.classicPitchSequence[this.classicPitchSequenceIndex] === i);
      }
      this.drawPerfectPitchScore(g);
    } else { if (this.classicEncounter.style === 'HOLLOW_MAESTRO_BOSS') {
      this.drawHollowMaestroNotes(g);
      this.drawHollowMaestroTelegraph(g);
    } }
  }
  // BirdGame3.java 62597
  drawHollowMaestroNotes(g) {
    for (let note of this.classicMaestroNotes) {
      let color = note.kind === 0 ? Color.web("#FFCA28") : note.kind === 1 ? Color.web("#80DEEA") : Color.web("#CE93D8");
      let speed = Math.max(1.0, Math.hypot(note.vx, note.vy));
      let tailX = note.x - note.vx / speed * 84.0;
      let tailY = note.y - note.vy / speed * 84.0;
      let pulse = 0.5 + 0.5 * Math.sin((this.simTick + note.life) * 0.18);
      g.setStroke(color.deriveColor(0, 1.0, 1.0, 0.38 + pulse * 0.3));
      g.setLineWidth(18.0 + note.phase * 4.0);
      g.strokeLine(tailX, tailY, note.x, note.y);
      let radius = 25.0 + note.phase * 5.0 + pulse * 4.0;
      g.setFill(Color.web("#FFF8E1", 0.96));
      g.fillPolygon([note.x, note.x + radius, note.x, note.x - radius], [note.y - radius, note.y, note.y + radius, note.y], 4);
      g.setStroke(color);
      g.setLineWidth(8.0);
      g.strokePolygon([note.x, note.x + radius, note.x, note.x - radius], [note.y - radius, note.y, note.y + radius, note.y], 4);
    }
  }
  // BirdGame3.java 62619
  drawPerfectPitchBell(g, bell, pulse, next) {
    let cx = bell.x;
    let baseY = bell.y;
    g.save();
    g.translate(cx, baseY);
    g.scale(pulse, pulse);
    if (next) {
      let guidePulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.14);
      g.setStroke(Color.WHITE.deriveColor(0, 1, 1, 0.55 + guidePulse * 0.4));
      g.setLineWidth(12.0);
      g.strokeOval(-92, -205, 184, 184);
      g.setFill(Color.WHITE);
      g.fillPolygon([-18, 18, 0], [-235, -235, -205], 3);
    }
    g.setStroke(Color.web("#6D4C41"));
    g.setLineWidth(13.0);
    g.strokeLine(0, -10, 0, -96);
    g.setFill(bell.color.deriveColor(0, 0.84, 0.78, 1.0));
    g.fillOval(-74, -176, 148, 112);
    g.setStroke(Color.web("#FFF3C4"));
    g.setLineWidth(9.0);
    g.strokeOval(-74, -176, 148, 112);
    g.setFill(Color.web("#17121E"));
    g.setFont(Font.font("Arial Black", 30));
    g.setTextAlign('CENTER');
    g.fillText(bell.symbol, 0, -104);
    g.restore();
  }
  // BirdGame3.java 62648
  drawPerfectPitchScore(g) {
    let x = 2020.0;
    let y = 210.0;
    let w = 1960.0;
    g.setFill(Color.web("#08070E", 0.92));
    g.fillRoundRect(x, y, w, 300.0, 36.0, 36.0);
    g.setStroke(Color.web("#FFE082"));
    g.setLineWidth(8.0);
    g.strokeRoundRect(x, y, w, 300.0, 36.0, 36.0);
    g.setFill(Color.WHITE);
    g.setFont(Font.font("Consolas", 'BOLD', 34));
    g.setTextAlign('CENTER');
    g.fillText(this.classicPitchRevealFrames > 0 ? "WATCH THE SCORE" : "PLAY THE SCORE", x + w / 2.0, y + 62.0);
    for (let i = 0; i < this.classicPitchSequence.length; i++) {
      let bellIndex = this.classicPitchSequence[i];
      let bell = this.classicPitchBells[bellIndex];
      let noteX = x + 430.0 + i * 370.0;
      let completed = i < this.classicPitchSequenceIndex;
      g.setFill(completed ? Color.web("#A7FFEB") : bell.color);
      g.fillOval(noteX - 42.0, y + 126.0, 84.0, 84.0);
      g.setStroke(Color.WHITE);
      g.setLineWidth(i === this.classicPitchSequenceIndex && this.classicPitchRevealFrames === 0 ? 9.0 : 4.0);
      g.strokeOval(noteX - 42.0, y + 126.0, 84.0, 84.0);
      g.setFill(Color.WHITE);
      g.setFont(Font.font("Arial Black", 28));
      g.fillText(bell.symbol, noteX, y + 187.0);
    }
  }
  // BirdGame3.java 62677
  drawClassicCharlesConstruct(g, bird) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'MOCKINGBIRD' || bird === null || this.getEffectiveTeam(bird.playerIndex) !== 2) { return false; }
    let boss = this.classicEncounter.style === 'HOLLOW_MAESTRO_BOSS';
    if (!boss && this.classicEncounter.style !== 'CHOIR_MASK_GAUNTLET') { return false; }
    let cx = bird.bodyCenterX();
    let cy = bird.bodyCenterY();
    let scale = boss ? 1.9 : 0.92 + this.classicCharlesWaveIndex * 0.08;
    let accent = boss ? Color.web("#FFE082") : (this.classicCharlesWaveIndex === 0 ? Color.web("#80DEEA") : this.classicCharlesWaveIndex === 1 ? Color.web("#CE93D8") : Color.web("#FF8A65"));
    this.drawHollowMaestroMask(g, cx, cy, scale, accent, boss);
    return true;
  }
  // BirdGame3.java 62692
  drawHollowMaestroMask(g, cx, cy, scale, accent, boss) {
    g.save();
    g.translate(cx, cy);
    g.scale(scale, scale);
    let pulse = 0.5 + 0.5 * Math.sin(this.simTick * 0.075);
    g.setFill(Color.BLACK.deriveColor(0, 1, 1, 0.46));
    g.fillOval(-118, 82, 236, 42);
    if (boss) {
      this.drawAscendedHollowMaestroMask(g, accent, pulse);
      g.restore();
      return;
    }
    g.setFill(Color.web("#13131B"));
    g.fillPolygon([-104, -72, -44, 0, 44, 72, 104, 72, 44, 0, -44, -72], [-72, -126, -92, -144, -92, -126, -72, 56, 96, 124, 96, 56], 12);
    g.setStroke(accent);
    g.setLineWidth(9.0);
    g.strokePolygon([-104, -72, -44, 0, 44, 72, 104, 72, 44, 0, -44, -72], [-72, -126, -92, -144, -92, -126, -72, 56, 96, 124, 96, 56], 12);
    g.setFill(Color.web("#F5F2E8"));
    g.fillOval(-68, -62, 46, 62);
    g.fillOval(22, -62, 46, 62);
    g.setFill(Color.web("#09090E"));
    g.fillOval(-51, -46, 18, 34);
    g.fillOval(33, -46, 18, 34);
    g.setStroke(accent.deriveColor(0, 1, 1, 0.92));
    g.setLineWidth(7.0);
    g.strokeArc(-54, 18, 108, 58, 200, 140, 'OPEN');
    g.setStroke(Color.web("#CFD8DC"));
    g.setLineWidth(7.0);
    g.strokeLine(-106, -15, -178, -78);
    g.strokeLine(106, -15, 178, -78);
    g.strokeLine(-106, 24, -194, 72);
    g.strokeLine(106, 24, 194, 72);
    g.restore();
  }
  // BirdGame3.java 62730
  drawAscendedHollowMaestroMask(g, accent, pulse) {
    g.setFill(Color.web("#020107", 0.88));
    g.fillPolygon([-242, -188, -128, -78, 0, 78, 128, 188, 242, 142, 86, 0, -86, -142], [58, -34, -96, -56, -170, -56, -96, -34, 58, 112, 168, 196, 168, 112], 14);
    g.setStroke(accent.deriveColor(0, 1, 1, 0.2 + pulse * 0.22));
    g.setLineWidth(15.0);
    g.strokeOval(-190 - pulse * 8.0, -188 - pulse * 8.0, 380 + pulse * 16.0, 380 + pulse * 16.0);
    g.setLineWidth(5.0);
    g.strokeOval(-226 + pulse * 5.0, -224 + pulse * 5.0, 452 - pulse * 10.0, 452 - pulse * 10.0);
    for (let i = 0; i < 12; i++) {
      let angle = -Math.PI / 2.0 + i * Math.PI / 6.0;
      let inner = 204.0;
      let outer = 248.0 + (i % 2 === 0 ? 24.0 : 0.0) + pulse * 8.0;
      g.setLineWidth(i % 2 === 0 ? 12.0 : 6.0);
      g.strokeLine(Math.cos(angle) * inner, Math.sin(angle) * inner, Math.cos(angle) * outer, Math.sin(angle) * outer);
    }
    g.setStroke(Color.web("#B0BEC5"));
    g.setLineWidth(12.0);
    g.setLineCap('ROUND');
    let armSway = Math.sin(this.simTick * 0.055) * 14.0;
    let arms = [[-112, -34, -235, -126 - armSway], [112, -34, 235, -126 + armSway], [-118, 34, -252, 118 + armSway], [118, 34, 252, 118 - armSway]];
    for (let arm of arms) {
      g.strokeLine(arm[0], arm[1], arm[2], arm[3]);
      let direction = arm[2] < 0 ? -1.0 : 1.0;
      g.setStroke(accent);
      g.setLineWidth(7.0);
      g.strokeLine(arm[2], arm[3], arm[2] + direction * 42.0, arm[3] - 28.0);
      g.strokeLine(arm[2], arm[3], arm[2] + direction * 42.0, arm[3] + 28.0);
      g.setStroke(Color.web("#B0BEC5"));
      g.setLineWidth(12.0);
    }
    g.setFill(Color.web("#1B1522"));
    g.fillPolygon([-126, -104, -72, -42, -12, 12, 42, 72, 104, 126, 94, -94], [-116, -212, -156, -246, -166, -166, -232, -154, -206, -116, -82, -82], 12);
    g.setStroke(accent);
    g.setLineWidth(9.0);
    g.strokePolyline([-126, -104, -72, -42, -12, 12, 42, 72, 104, 126], [-116, -212, -156, -246, -166, -166, -232, -154, -206, -116], 10);
    g.setFill(Color.web("#DED7C8"));
    g.fillPolygon([-116, -88, -48, 0, 48, 88, 116, 100, 62, 34, 0, -34, -62, -100], [-92, -132, -146, -126, -146, -132, -92, 42, 94, 132, 156, 132, 94, 42], 14);
    g.setStroke(Color.web("#FFF8E1"));
    g.setLineWidth(8.0);
    g.strokePolygon([-116, -88, -48, 0, 48, 88, 116, 100, 62, 34, 0, -34, -62, -100], [-92, -132, -146, -126, -146, -132, -92, 42, 94, 132, 156, 132, 94, 42], 14);
    g.setFill(Color.web("#07040A"));
    g.fillPolygon([-89, -55, -16, -34, -72], [-72, -92, -58, -8, -18], 5);
    g.fillPolygon([89, 55, 16, 34, 72], [-72, -92, -58, -8, -18], 5);
    g.setFill(accent.deriveColor(0, 1.0, 1.0, 0.76 + pulse * 0.24));
    g.fillPolygon([-66, -30, -39], [-55, -46, -20], 3);
    g.fillPolygon([66, 30, 39], [-55, -46, -20], 3);
    g.setFill(Color.web("#0A060D"));
    g.fillPolygon([-69, -36, 0, 36, 69, 48, 0, -48], [54, 92, 82, 92, 54, 126, 146, 126], 8);
    g.setFill(Color.web("#FFF8E1"));
    for (let tooth = 0; tooth < 5; tooth++) {
      let tx = -48.0 + tooth * 24.0;
      g.fillPolygon([tx - 8.0, tx + 8.0, tx], [82.0, 82.0, 110.0 + (tooth % 2) * 8.0], 3);
    }
    g.setStroke(Color.web("#4A3B45", 0.9));
    g.setLineWidth(5.0);
    g.strokePolyline([-12, -42, -28, -70], [-124, -86, -54, -28], 4);
    g.strokePolyline([12, 46, 32, 76], [-122, -92, -54, -18], 4);
    g.strokePolyline([0, -18, 8, -30], [-18, 18, 48, 76], 4);
    g.setFill(accent.deriveColor(0, 1, 1, 0.74 + pulse * 0.26));
    g.fillOval(-14.0 - pulse * 3.0, 18.0 - pulse * 3.0, 28.0 + pulse * 6.0, 28.0 + pulse * 6.0);
  }
  // BirdGame3.java 62826
  drawHollowMaestroTelegraph(g) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (this.classicCharlesBossReversalTimer > 0) {
      let elapsed = ClassicScripts.HOLLOW_MAESTRO_REVERSAL_WINDUP_FRAMES - this.classicCharlesBossReversalTimer;
      let progress = clamp(elapsed / (ClassicScripts.HOLLOW_MAESTRO_REVERSAL_WINDUP_FRAMES - ClassicScripts.HOLLOW_MAESTRO_REVERSAL_IMPACT_FRAME), 0.0, 1.0);
      let radius = 540.0 - progress * 285.0;
      let cx = boss.bodyCenterX();
      let cy = boss.bodyCenterY();
      g.save();
      g.setFill(Color.web("#2B0715", 0.18 + progress * 0.2));
      g.fillOval(cx - radius, cy - radius, radius * 2.0, radius * 2.0);
      g.setStroke(Color.web("#FF5252", 0.58 + progress * 0.4));
      g.setLineWidth(18.0 + progress * 16.0);
      g.strokeOval(cx - radius, cy - radius, radius * 2.0, radius * 2.0);
      g.setStroke(Color.web("#FFE082", 0.68 + progress * 0.3));
      g.setLineWidth(7.0);
      g.strokeOval(cx - radius - 34.0, cy - radius - 34.0, (radius + 34.0) * 2.0, (radius + 34.0) * 2.0);
      g.setFill(Color.web("#FFF8E1", 0.96));
      g.setFont(Font.font("Consolas", 'BOLD', 34));
      g.setTextAlign('CENTER');
      g.fillText("DISSONANCE REVERSAL", cx, cy - radius - 54.0);
      g.restore();
      return;
    }
    if (this.classicCharlesBossAttackTimer > 72 || this.classicCharlesBossAttackTimer < 36) { return; }
    let alpha = 0.22 + (72 - this.classicCharlesBossAttackTimer) / 36.0 * 0.42;
    g.setFill(Color.web("#FFE082", alpha));
    if (this.classicCharlesBossAttackKind === 0) {
      g.fillRect(0, this.classicCharlesBossAttackTargetY - 185.0, 6000, 370.0);
    } else { if (this.classicCharlesBossAttackKind === 1) {
      g.fillRect(this.classicCharlesBossAttackTargetX - 330.0, 0.0, 660.0, 3000);
    } else {
      g.setStroke(Color.web("#FFE082", Math.min(0.94, alpha + 0.2)));
      g.setLineWidth(26.0);
      g.strokeOval(this.classicCharlesBossAttackOriginX - 940.0, this.classicCharlesBossAttackOriginY - 940.0, 1880.0, 1880.0);
    } }
  }
  // BirdGame3.java 63005
  setupRazorbillClassicRoute(encounter) {
    this.classicRiftAnchors.splice(0);
    this.classicSeamShards.splice(0);
    this.classicRazorbillWaveIndex = 0;
    this.classicRazorbillBonusPatternIndex = 0;
    this.classicRazorbillBonusPatternTimer = 150;
    this.classicRazorbillBonusReady = false;
    this.classicRazorbillAttackWasHeld = false;
    this.classicRazorbillAttackHitCooldown = 0;
    this.classicRazorbillReflectionTimer = 170;
    this.classicSeamreaverPhase = 0;
    this.classicSeamreaverAttackTimer = 104;
    this.classicSeamreaverAttackKind = 0;
    this.classicSeamreaverHitCooldown = 0;
    this.classicSeamreaverFlightWaypoint = 0;
    this.classicSeamreaverGuardTimer = 0;
    this.classicSeamreaverGuardCooldown = 0;
    this.classicSeamreaverBurstWindow = 0;
    this.classicSeamreaverBurstDamage = 0.0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'RAZORBILL' || encounter === null) { return; }
    let seal = (() => { switch (this.classicRoundIndex) {
      case 0: {
        return 0;
      }
      case 2: {
        return 1;
      }
      case 4: {
        return 2;
      }
      default: {
        return -1;
      }
    } })();
    if (seal >= 0) {
      let anchorX = [3000.0, 1720.0, 4260.0];
      let anchorY = this.battlefieldIslandY - 110.0;
      this.classicRiftAnchors.push(new ClassicRiftAnchor(anchorX[seal], anchorY, seal, this.classicRazorbillSeals[seal]));
      this.match.addToKillFeed("RIFT ANCHOR: strike the optional cyan seal to repair this fault line.");
    }
    if (encounter.style === 'BETWEEN_LINES') {
      this.match.addToKillFeed("BETWEEN THE LINES: remember the highlighted lane, evade the cut, then strike the anchor.");
    } else { if (encounter.style === 'SEAM_WARDEN_GAUNTLET') {
      this.match.addToKillFeed("SEAM WARDEN 1/3: each construct cuts on a different axis.");
    } else { if (encounter.style === 'SEAMREAVER_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) { boss.classicMaxHealthOverride = Math.max(1.0, boss.health); }
      this.match.addToKillFeed("ZERO DIVIDE: read the cut, use the paired gates, and punish the open core.");
    } } }
  }
  // BirdGame3.java 63051
  setupGrinchHawkClassicRoute(encounter) {
    this.classicVaultSeals.splice(0);
    this.classicBellkeeperProjectiles.splice(0);
    this.classicGrinchWaveIndex = 0;
    this.classicVaultAttackWasHeld = false;
    this.classicVaultHitCooldown = 0;
    this.classicVaultExitOpen = false;
    this.classicVaultCompleted = false;
    this.classicBellkeeperPhase = 0;
    this.classicBellkeeperAttackTimer = 96;
    this.classicBellkeeperAttackKind = 0;
    this.classicBellkeeperHitCooldown = 0;
    this.classicBellkeeperWaypoint = 0;
    this.classicBellkeeperReversalTimer = 0;
    this.classicBellkeeperReversalCooldown = 0;
    this.classicBellkeeperDamageWindow = 0;
    this.classicBellkeeperCloseDamage = 0.0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'GRINCHHAWK' || encounter === null) { return; }
    if (encounter.style === 'QUIET_VAULT') {
      let sealY = this.battlefieldIslandY - 115.0;
      for (let x of ClassicScripts.QUIET_VAULT_SEAL_X) { this.classicVaultSeals.push(new ClassicVaultSeal(x, sealY)); }
      this.match.addToKillFeed("QUIET VAULT: ordinary attacks break seals. The chimney opens at 3/3.");
    } else { if (encounter.style === 'GRINCH_GUARD_GAUNTLET') {
      this.match.addToKillFeed("GOOD LIST 1/3: every guard wave is self-contained. Ultimates are sealed.");
    } else { if (encounter.style === 'BELLKEEPER_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) { boss.classicMaxHealthOverride = Math.max(1.0, boss.health); }
      this.match.addToKillFeed("THE LAST GIFT: bells warn, ribbons cut, and coal falls before impact.");
    } } }
  }
  // BirdGame3.java 63083
  applyGrinchHawkClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'GRINCHHAWK' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) { return; }
    let player = this.players[0];
    if (player === null || !this.playerHasStocksRemaining(0)) { return; }
    if (this.classicVaultHitCooldown > 0) { this.classicVaultHitCooldown--; }
    if (this.classicBellkeeperHitCooldown > 0) { this.classicBellkeeperHitCooldown--; }
    if (this.classicEncounter.style === 'QUIET_VAULT') {
      let held = this.isAttackPressed(0);
      let newStrike = held && !this.classicVaultAttackWasHeld && this.classicVaultHitCooldown === 0;
      this.classicVaultAttackWasHeld = held;
      if (newStrike) {
        for (let seal of this.classicVaultSeals) {
          if (seal.broken || Math.hypot(player.bodyCenterX() - seal.x, player.bodyCenterY() - seal.y) > 280.0) { continue; }
          seal.broken = true;
          seal.pulseFrames = 34;
          this.classicVaultHitCooldown = 12;
          let broken = Math.trunc(this.classicVaultSeals.filter((s) => s.broken).length);
          this.match.sounds.playClassicNectarRingSfx(broken, 3);
          this.match.addToKillFeed("VAULT SEAL " + broken + "/3 BROKEN.");
          if (broken === 3) {
            this.classicVaultExitOpen = true;
            this.match.addToKillFeed("EXTRACTION CHIMNEY OPEN \u2014 move to the far-right light!");
          }
          break;
        }
      }
      if (this.classicVaultExitOpen && player.bodyCenterX() >= ClassicScripts.QUIET_VAULT_EXIT_X) {
        this.classicVaultCompleted = true;
        this.classicBonusCoins += 75;
        this.classicRunScore += 5000;
        this.match.addToKillFeed("QUIET VAULT COMPLETE! Bird Coins +75.");
        this.matchController.triggerMatchEnd(player);
      }
      return;
    }
    if (this.classicEncounter.style === 'BELLKEEPER_BOSS') {
      this.updateClassicBellkeeper(player);
    }
  }
  // BirdGame3.java 63126
  updateClassicBellkeeper(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicBellkeeperPhase) {
      this.classicBellkeeperPhase = nextPhase;
      player.heal(10.0);
      this.classicBellkeeperAttackTimer = 88;
      this.match.addToKillFeed(nextPhase === 1 ? "SECOND CHIME: ribbon walls and coal chutes awaken. 10% repaired." : "FINAL CHIME: the armor breaks and every clockwork wing takes flight. 10% repaired.");
    }
    if (this.classicBellkeeperDamageWindow > 0 && --this.classicBellkeeperDamageWindow === 0) {
      this.classicBellkeeperCloseDamage = 0.0;
    }
    if (this.classicBellkeeperReversalCooldown > 0) { this.classicBellkeeperReversalCooldown--; }
    if (this.classicBellkeeperReversalTimer > 0) {
      this.classicBellkeeperReversalTimer--;
      this.steerClassicBellkeeper(boss, 3000.0, 2400 - 1250.0, 10.0);
      if (this.classicBellkeeperReversalTimer === 18) {
        this.spawnBellkeeperRadial(boss, 12, 11.5);
        this.match.addToKillFeed("COUNTER-CHIME \u2014 leave the Bellkeeper's inner ring!");
      }
    } else {
      let tx = ClassicScripts.BELLKEEPER_FLIGHT_X[this.classicBellkeeperWaypoint];
      let ty = ClassicScripts.BELLKEEPER_FLIGHT_Y[this.classicBellkeeperWaypoint];
      this.steerClassicBellkeeper(boss, tx, ty, 5.8 + this.classicBellkeeperPhase * 0.9);
      if (--this.classicBellkeeperAttackTimer <= 0) {
        this.classicBellkeeperTargetX = player.bodyCenterX();
        this.classicBellkeeperTargetY = player.bodyCenterY();
        this.classicBellkeeperAttackKind = (this.classicBellkeeperAttackKind + 1) % (this.classicBellkeeperPhase + 2);
        this.classicBellkeeperWaypoint = (this.classicBellkeeperWaypoint + 1) % ClassicScripts.BELLKEEPER_FLIGHT_X.length;
        this.spawnClassicBellkeeperAttack(boss, player, this.classicBellkeeperAttackKind);
        this.classicBellkeeperAttackTimer = Math.max(78, 126 - this.classicBellkeeperPhase * 18);
      }
    }
    this.updateBellkeeperProjectiles(player);
  }
  // BirdGame3.java 63169
  steerClassicBellkeeper(boss, targetX, targetY, maxSpeed) {
    boss.vx += (clamp((targetX - boss.bodyCenterX()) * 0.018, -maxSpeed, maxSpeed) - boss.vx) * 0.18;
    boss.vy += (clamp((targetY - boss.bodyCenterY()) * 0.024, -maxSpeed, maxSpeed) - boss.vy) * 0.22 - 0.75 * 0.78;
    boss.vx = clamp(boss.vx, -maxSpeed, maxSpeed);
    boss.vy = clamp(boss.vy, -maxSpeed, maxSpeed);
  }
  // BirdGame3.java 63176
  spawnClassicBellkeeperAttack(boss, player, kind) {
    let sx = boss.bodyCenterX();
    let sy = boss.bodyCenterY();
    if (kind === 0) {
      this.spawnBellkeeperRadial(boss, 8 + this.classicBellkeeperPhase * 2, 8.0 + this.classicBellkeeperPhase);
      this.match.addToKillFeed("BELL SHOCKWAVE \u2014 slip between the gold rings!");
    } else { if (kind === 1) {
      for (let i = -2; i <= 2; i++) {
        this.classicBellkeeperProjectiles.push(new ClassicBellkeeperProjectile(clamp(player.bodyCenterX() + i * 310.0, 820.0, 5180.0), 180.0, 0.0, 5.5 + this.classicBellkeeperPhase, 230, 1, this.classicBellkeeperPhase));
      }
      this.match.addToKillFeed("COAL CHUTES OPEN \u2014 watch the amber floor marks!");
    } else {
      let direction = Math.sign(player.bodyCenterX() - sx);
      for (let i = -2; i <= 2; i++) {
        this.classicBellkeeperProjectiles.push(new ClassicBellkeeperProjectile(sx, sy + i * 58.0, direction * (10.0 + this.classicBellkeeperPhase * 1.2), i * 0.38, 210, this.classicBellkeeperPhase >= 2 ? 3 : 2, this.classicBellkeeperPhase));
      }
      this.match.addToKillFeed(this.classicBellkeeperPhase >= 2 ? "WIND-UP FLOCK \u2014 the small gears track before they dive!" : "RIBBON WALL \u2014 cross through its open seam!");
    } }
    this.match.sounds.vary(clips.hugewaveClip, 0.38, 0.68 + kind * 0.13, 0.0);
  }
  // BirdGame3.java 63203
  spawnBellkeeperRadial(boss, count, speed) {
    for (let i = 0; i < count; i++) {
      let angle = Math.PI * 2.0 * i / count;
      this.classicBellkeeperProjectiles.push(new ClassicBellkeeperProjectile(boss.bodyCenterX(), boss.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed, 190, 0, this.classicBellkeeperPhase));
    }
  }
  // BirdGame3.java 63212
  updateBellkeeperProjectiles(player) {
    for (let i = this.classicBellkeeperProjectiles.length - 1; i >= 0; i--) {
      let shot = this.classicBellkeeperProjectiles[i];
      if (shot.kind === 3 && shot.life < 165) {
        shot.vx += clamp((player.bodyCenterX() - shot.x) * 8.0E-4, -0.18, 0.18);
        shot.vy += clamp((player.bodyCenterY() - shot.y) * 8.0E-4, -0.18, 0.18);
        let speed = Math.max(1.0, Math.hypot(shot.vx, shot.vy));
        if (speed > 13.0) {
          shot.vx *= 13.0 / speed;
          shot.vy *= 13.0 / speed;
        }
      }
      shot.x += shot.vx;
      shot.y += shot.vy;
      if (shot.kind === 1) { shot.vy = Math.min(16.0, shot.vy + 0.24); }
      shot.life--;
      let radius = shot.kind === 1 ? 70.0 : shot.kind === 0 ? 42.0 : 54.0;
      if (this.classicBellkeeperHitCooldown === 0 && Math.hypot(player.bodyCenterX() - shot.x, player.bodyCenterY() - shot.y) < radius + 42.0) {
        let damage = 6.0 + shot.phase * 2.0 + (shot.kind === 1 ? 2.0 : 0.0);
        let dealt = player.receiveExternalDamage(damage);
        let dx = player.bodyCenterX() - shot.x;
        player.applyExternalDamageScaledLaunch(Math.sign(dx === 0.0 ? 1.0 : dx) * (7.0 + shot.phase), -6.0 - shot.phase, dealt);
        this.classicBellkeeperHitCooldown = 24;
        shot.life = 0;
        this.shakeIntensity = Math.max(this.shakeIntensity, 11.0);
      }
      if (shot.life <= 0 || shot.x < -500.0 || shot.x > 6000 + 500.0 || shot.y < -500.0 || shot.y > 3000 + 500.0) {
        remove(this.classicBellkeeperProjectiles, i);
      }
    }
  }
  // BirdGame3.java 63292
  isClassicQuietVaultActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicSelectedBird === 'GRINCHHAWK' && this.classicEncounter !== null && this.classicEncounter.style === 'QUIET_VAULT' && !this.matchEnded;
  }
  // BirdGame3.java 63298
  finishClassicQuietVaultFromTimeout() {
    if (!this.isClassicQuietVaultActive()) { return; }
    this.classicVaultCompleted = true;
    this.match.addToKillFeed("TIME! Grinch-Hawk escapes empty-handed, but the route continues.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 63305
  setupVultureClassicRoute(encounter) {
    this.classicSalvageLocks.splice(0);
    this.classicDebtProjectiles.splice(0);
    this.classicVultureWaveIndex = 0;
    this.classicInventoryAttackWasHeld = false;
    this.classicInventoryHitCooldown = 0;
    this.classicInventoryExitOpen = false;
    this.classicInventoryCompleted = false;
    this.classicDebtEnginePhase = 0;
    this.classicDebtEngineAttackTimer = 92;
    this.classicDebtEngineAttackKind = 0;
    this.classicDebtEngineHitCooldown = 0;
    this.classicDebtEngineWaypoint = 0;
    this.classicDebtEngineReversalTimer = 0;
    this.classicDebtEngineReversalCooldown = 0;
    this.classicDebtEngineDamageWindow = 0;
    this.classicDebtEngineCloseDamage = 0.0;
    if (this.classicSelectedBird !== 'VULTURE' || this.bossRushModeActive || this.ashfallTrialModeActive) { return; }
    if (encounter.twist === 'AFTERMATH') {
      this.match.addToKillFeed("AFTERMATH BATTLE: enemy damage is already high \u2014 nothing carries past this bell.");
    }
    if (encounter.style === 'VULTURE_FALSE_FLOCK') {
      this.match.addToKillFeed("FALSE FLOCK 1/3: real Vulture moves, sealed ultimates, separate waves.");
    } else { if (encounter.style === 'VULTURE_AUCTION_GAUNTLET') {
      this.match.addToKillFeed("LAST AUCTION 1/3: one elite bidder enters at a time.");
    } else { if (encounter.style === 'FINAL_INVENTORY') {
      let lockY = this.battlefieldIslandY - 112.0;
      for (let x of ClassicScripts.FINAL_INVENTORY_LOCK_X) { this.classicSalvageLocks.push(new ClassicVaultSeal(x, lockY)); }
      this.match.addToKillFeed("FINAL INVENTORY: break 7 marked locks, then enter the far-right extraction lift.");
    } else { if (encounter.style === 'DEBT_ENGINE_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) { boss.classicMaxHealthOverride = Math.max(1.0, boss.health); }
      this.match.addToKillFeed("THE DEBT ENGINE: magnets pull, crushers mark the floor, and the furnace opens between attacks.");
    } } } }
  }
  // BirdGame3.java 63341
  applyVultureClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'VULTURE' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) { return; }
    if (this.classicEncounter.style === 'FINAL_INVENTORY') {
      for (let lock of this.classicSalvageLocks) {
        if (lock.pulseFrames > 0) { lock.pulseFrames--; }
      }
    }
    let player = this.players[0];
    if (player === null || !this.playerHasStocksRemaining(0)) { return; }
    if (this.classicInventoryHitCooldown > 0) { this.classicInventoryHitCooldown--; }
    if (this.classicDebtEngineHitCooldown > 0) { this.classicDebtEngineHitCooldown--; }
    if (this.classicEncounter.style === 'FINAL_INVENTORY') {
      let held = this.isAttackPressed(0);
      let newStrike = held && !this.classicInventoryAttackWasHeld && this.classicInventoryHitCooldown === 0;
      this.classicInventoryAttackWasHeld = held;
      if (newStrike) {
        for (let lock of this.classicSalvageLocks) {
          if (lock.broken || Math.hypot(player.bodyCenterX() - lock.x, player.bodyCenterY() - lock.y) > 260.0) { continue; }
          lock.broken = true;
          lock.pulseFrames = 34;
          this.classicInventoryHitCooldown = 10;
          let broken = Math.trunc(this.classicSalvageLocks.filter((s) => s.broken).length);
          this.match.sounds.playClassicNectarRingSfx(broken, ClassicScripts.FINAL_INVENTORY_LOCK_X.length);
          this.match.addToKillFeed("SALVAGE LOCK " + broken + "/7 CLEARED.");
          if (broken === ClassicScripts.FINAL_INVENTORY_LOCK_X.length) {
            this.classicInventoryExitOpen = true;
            this.match.addToKillFeed("EXTRACTION LIFT OPEN \u2014 follow the gold arrow right!");
          }
          break;
        }
      }
      if (this.classicInventoryExitOpen && player.bodyCenterX() >= ClassicScripts.FINAL_INVENTORY_EXIT_X) {
        this.classicInventoryCompleted = true;
        this.classicBonusCoins += 85;
        this.classicRunScore += 5500;
        this.match.addToKillFeed("FINAL INVENTORY COMPLETE! Bird Coins +85.");
        this.matchController.triggerMatchEnd(player);
      }
      return;
    }
    if (this.classicEncounter.style === 'DEBT_ENGINE_BOSS') {
      this.updateClassicDebtEngine(player);
    }
  }
  // BirdGame3.java 63390
  updateClassicDebtEngine(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicDebtEnginePhase) {
      this.classicDebtEnginePhase = nextPhase;
      player.heal(10.0);
      this.classicDebtEngineAttackTimer = 82;
      this.match.addToKillFeed(nextPhase === 1 ? "SECOND ACCOUNT: chain reels and furnace vents engage. 10% repaired." : "FINAL ACCOUNT: the core is exposed and the crane runs at full speed. 10% repaired.");
    }
    if (this.classicDebtEngineDamageWindow > 0 && --this.classicDebtEngineDamageWindow === 0) {
      this.classicDebtEngineCloseDamage = 0.0;
    }
    if (this.classicDebtEngineReversalCooldown > 0) { this.classicDebtEngineReversalCooldown--; }
    if (this.classicDebtEngineReversalTimer > 0) {
      this.classicDebtEngineReversalTimer--;
      this.steerClassicBellkeeper(boss, 3000.0, 2400 - 1250.0, 11.0);
      if (this.classicDebtEngineReversalTimer === 19) {
        this.spawnDebtEngineRadial(boss, 14, 12.0, 4);
        this.match.addToKillFeed("COLLECTION BURST \u2014 disengage from the core!");
      }
    } else {
      let tx = ClassicScripts.DEBT_ENGINE_FLIGHT_X[this.classicDebtEngineWaypoint];
      let ty = ClassicScripts.DEBT_ENGINE_FLIGHT_Y[this.classicDebtEngineWaypoint];
      this.steerClassicBellkeeper(boss, tx, ty, 6.2 + this.classicDebtEnginePhase * 1.0);
      if (--this.classicDebtEngineAttackTimer <= 0) {
        this.classicDebtEngineAttackKind = (this.classicDebtEngineAttackKind + 1) % (this.classicDebtEnginePhase + 2);
        this.classicDebtEngineWaypoint = (this.classicDebtEngineWaypoint + 1) % ClassicScripts.DEBT_ENGINE_FLIGHT_X.length;
        this.spawnClassicDebtEngineAttack(boss, player, this.classicDebtEngineAttackKind);
        this.classicDebtEngineAttackTimer = Math.max(72, 122 - this.classicDebtEnginePhase * 18);
      }
    }
    this.updateDebtEngineProjectiles(player);
  }
  // BirdGame3.java 63431
  spawnClassicDebtEngineAttack(boss, player, kind) {
    let sx = boss.bodyCenterX();
    let sy = boss.bodyCenterY();
    if (kind === 0) {
      this.spawnDebtEngineRadial(boss, 8 + this.classicDebtEnginePhase * 2, 8.5 + this.classicDebtEnginePhase, 0);
      this.match.addToKillFeed("MAGNETIC AUDIT \u2014 slip between the blue account rings!");
    } else { if (kind === 1) {
      for (let i = -2; i <= 2; i++) {
        this.classicDebtProjectiles.push(new ClassicBellkeeperProjectile(clamp(player.bodyCenterX() + i * 320.0, 820.0, 5180.0), 180.0, 0.0, 5.8 + this.classicDebtEnginePhase, 235, 1, this.classicDebtEnginePhase));
      }
      this.match.addToKillFeed("CRUSHER CLAIMS \u2014 amber floor marks show every impact!");
    } else {
      let direction = Math.sign(player.bodyCenterX() - sx);
      if (direction === 0.0) { direction = 1.0; }
      for (let i = -2; i <= 2; i++) {
        this.classicDebtProjectiles.push(new ClassicBellkeeperProjectile(sx, sy + i * 66.0, direction * (10.5 + this.classicDebtEnginePhase), i * 0.3, 210, this.classicDebtEnginePhase >= 2 ? 3 : 2, this.classicDebtEnginePhase));
      }
      this.match.addToKillFeed(this.classicDebtEnginePhase >= 2 ? "HOMING SCRAP \u2014 it turns once, then commits!" : "CHAIN LEDGER \u2014 cross through the missing link!");
    } }
    this.match.sounds.vary(clips.hugewaveClip, 0.4, 0.6 + kind * 0.12, 0.0);
  }
  // BirdGame3.java 63460
  spawnDebtEngineRadial(boss, count, speed, kind) {
    for (let i = 0; i < count; i++) {
      let angle = Math.PI * 2.0 * i / count;
      this.classicDebtProjectiles.push(new ClassicBellkeeperProjectile(boss.bodyCenterX(), boss.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed, 190, kind, this.classicDebtEnginePhase));
    }
  }
  // BirdGame3.java 63469
  updateDebtEngineProjectiles(player) {
    for (let i = this.classicDebtProjectiles.length - 1; i >= 0; i--) {
      let shot = this.classicDebtProjectiles[i];
      if (shot.kind === 3 && shot.life < 165) {
        shot.vx += clamp((player.bodyCenterX() - shot.x) * 7.0E-4, -0.16, 0.16);
        shot.vy += clamp((player.bodyCenterY() - shot.y) * 7.0E-4, -0.16, 0.16);
        let speed = Math.max(1.0, Math.hypot(shot.vx, shot.vy));
        if (speed > 13.0) {
          shot.vx *= 13.0 / speed;
          shot.vy *= 13.0 / speed;
        }
      }
      shot.x += shot.vx;
      shot.y += shot.vy;
      if (shot.kind === 1) { shot.vy = Math.min(16.0, shot.vy + 0.25); }
      shot.life--;
      let radius = shot.kind === 1 ? 72.0 : shot.kind === 4 ? 55.0 : 45.0;
      if (this.classicDebtEngineHitCooldown === 0 && Math.hypot(player.bodyCenterX() - shot.x, player.bodyCenterY() - shot.y) < radius + player.combatRadius()) {
        let damage = shot.kind === 4 ? 3.0 : 6.0 + shot.phase * 1.8 + (shot.kind === 1 ? 2.0 : 0.0);
        let dealt = player.receiveExternalDamage(damage);
        let dx = player.bodyCenterX() - shot.x;
        player.applyExternalDamageScaledLaunch(Math.sign(dx === 0.0 ? 1.0 : dx) * (shot.kind === 4 ? 14.0 : 7.0 + shot.phase), -6.0 - shot.phase, dealt);
        this.classicDebtEngineHitCooldown = 24;
        shot.life = 0;
        this.shakeIntensity = Math.max(this.shakeIntensity, shot.kind === 4 ? 14.0 : 11.0);
      }
      if (shot.kind === 1 && shot.y + radius >= this.battlefieldIslandY) {
        shot.life = 0;
      }
      if (shot.life <= 0 || shot.x < -500.0 || shot.x > 6000 + 500.0 || shot.y < -500.0 || shot.y > 3000 + 500.0) {
        remove(this.classicDebtProjectiles, i);
      }
    }
  }
  // BirdGame3.java 63567
  isClassicFinalInventoryActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicSelectedBird === 'VULTURE' && this.classicEncounter !== null && this.classicEncounter.style === 'FINAL_INVENTORY' && !this.matchEnded;
  }
  // BirdGame3.java 63573
  finishClassicFinalInventoryFromTimeout() {
    if (!this.isClassicFinalInventoryActive()) { return; }
    this.classicInventoryCompleted = true;
    this.match.addToKillFeed("TIME! Vulture leaves the unclaimed salvage, but the route continues.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 63580
  drawClassicVultureRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'VULTURE' || this.bossRushModeActive || this.ashfallTrialModeActive) { return; }
    if (this.classicEncounter.style === 'FINAL_INVENTORY') {
      let nextLock = null;
      for (let lock of this.classicSalvageLocks) {
        if (!lock.broken && nextLock === null) { nextLock = lock; }
        let color = lock.broken ? Color.web("#64FFDA") : Color.web("#FFD166");
        g.setFill(Color.web("#090B10", 0.9));
        g.fillRoundRect(lock.x - 55.0, lock.y - 70.0, 110.0, 110.0, 22.0, 22.0);
        g.setStroke(color.deriveColor(0, 1.0, 1.0, lock.broken ? 0.38 : 0.92));
        g.setLineWidth(lock.pulseFrames > 0 ? 14.0 : 8.0);
        g.strokeRoundRect(lock.x - 55.0, lock.y - 70.0, 110.0, 110.0, 22.0, 22.0);
        g.setFill(color);
        g.setFont(Font.font("Arial Black", 48));
        g.setTextAlign('CENTER');
        g.fillText(lock.broken ? "\u2713" : "\u25c6", lock.x, lock.y + 5.0);
      }
      if (nextLock !== null) {
        let bob = Math.sin(this.simTick * 0.1) * 12.0;
        let markerY = nextLock.y - 175.0 + bob;
        g.setFill(Color.web("#090B10", 0.92));
        g.fillRoundRect(nextLock.x - 96.0, markerY - 38.0, 192.0, 54.0, 18.0, 18.0);
        g.setStroke(Color.web("#FFD166"));
        g.setLineWidth(6.0);
        g.strokeRoundRect(nextLock.x - 96.0, markerY - 38.0, 192.0, 54.0, 18.0, 18.0);
        g.setFill(Color.WHITE);
        g.setFont(Font.font("Consolas", 'BOLD', 25));
        g.fillText("NEXT LOCK", nextLock.x, markerY - 1.0);
        g.setFill(Color.web("#FFD166"));
        g.fillPolygon([nextLock.x - 24.0, nextLock.x + 24.0, nextLock.x], [markerY + 25.0, markerY + 25.0, markerY + 61.0], 3);
      }
      g.setFill(this.classicInventoryExitOpen ? Color.web("#FFD166", 0.25) : Color.web("#263238", 0.48));
      g.fillRect(ClassicScripts.FINAL_INVENTORY_EXIT_X - 145.0, 190.0, 290.0, 2400 - 430.0);
      g.setStroke(this.classicInventoryExitOpen ? Color.web("#FFD166") : Color.web("#607D8B"));
      g.setLineWidth(12.0);
      g.strokeRoundRect(ClassicScripts.FINAL_INVENTORY_EXIT_X - 145.0, 190.0, 290.0, 2400 - 430.0, 60.0, 60.0);
      g.setFill(Color.WHITE);
      g.setFont(Font.font("Arial Black", 42));
      g.fillText(this.classicInventoryExitOpen ? "EXTRACT \u2192" : "LOCKED", ClassicScripts.FINAL_INVENTORY_EXIT_X, 265.0);
    }
    for (let shot of this.classicDebtProjectiles) {
      let color = shot.kind === 1 ? Color.web("#FF9F43") : shot.kind === 4 ? Color.web("#FF3B5C") : Color.web("#6BE7FF");
      let radius = shot.kind === 1 ? 62.0 : 35.0;
      if (shot.kind === 1) {
        let warningAlpha = ClassicScripts.debtEngineCrusherWarningAlpha(shot.y, this.battlefieldIslandY);
        let landingY = this.battlefieldIslandY - 5.0;
        g.setFill(Color.web("#FF9F43", warningAlpha * 0.3));
        g.fillOval(shot.x - 128.0, landingY - 34.0, 256.0, 68.0);
        g.setStroke(Color.web("#FFD166", warningAlpha));
        g.setLineWidth(10.0);
        g.strokeOval(shot.x - 128.0, landingY - 34.0, 256.0, 68.0);
        g.strokeLine(shot.x - 72.0, landingY, shot.x + 72.0, landingY);
      }
      g.setFill(color.deriveColor(0, 1.0, 1.0, 0.22));
      g.fillOval(shot.x - radius * 1.8, shot.y - radius * 1.8, radius * 3.6, radius * 3.6);
      g.setFill(Color.web("#13161D"));
      if (shot.kind === 1) { g.fillRoundRect(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0, 16.0, 16.0); } else { g.fillOval(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0); }
      g.setStroke(color);
      g.setLineWidth(8.0);
      if (shot.kind === 1) { g.strokeRoundRect(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0, 16.0, 16.0); } else { g.strokeOval(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0); }
    }
    g.setTextAlign('LEFT');
  }
  // BirdGame3.java 63649
  setupOpiumBirdClassicRoute(encounter) {
    this.classicOpiumLucidFragments.splice(0);
    this.classicOpiumCertaintySeals.splice(0);
    this.classicOpiumForecastProjectiles.splice(0);
    this.classicOpiumWaveIndex = 0;
    this.classicOpiumLucidCompleted = false;
    this.classicOpiumStillKingPhase = 0;
    this.classicOpiumStillKingAttackTimer = 96;
    this.classicOpiumStillKingAttackKind = 0;
    this.classicOpiumStillKingWaypoint = 0;
    this.classicOpiumStillKingHitCooldown = 0;
    this.classicOpiumAttackWasHeld = false;
    this.classicOpiumSealHitCooldown = 0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'OPIUMBIRD' || encounter === null) { return; }
    if (encounter.style === 'OPIUM_LUCID_DASH') {
      for (let i = 0; i < ClassicScripts.OPIUM_LUCID_FRAGMENT_X.length; i++) {
        this.classicOpiumLucidFragments.push(new ClassicVaultSeal(ClassicScripts.OPIUM_LUCID_FRAGMENT_X[i], ClassicScripts.OPIUM_LUCID_FRAGMENT_Y[i]));
      }
      this.match.addToKillFeed("WAKE BEFORE THE BELL: cross twelve forecast lenses, then reach the waking bell.");
    } else { if (encounter.style === 'OPIUM_STILL_KING_BOSS') {
      let sealY = this.battlefieldIslandY - 105.0;
      for (let x of ClassicScripts.OPIUM_CERTAINTY_SEAL_X) {
        this.classicOpiumCertaintySeals.push(new ClassicVaultSeal(x, sealY));
      }
      this.match.addToKillFeed("FIXED FUTURE: break all three certainty seals to expose the Still King.");
    } else { if (encounter.style === 'OPIUM_FORECAST_GAUNTLET') {
      this.match.addToKillFeed("FORECAST WAVE 1/" + encounter.waves.length + ": every silhouette shows where danger will arrive.");
    } } }
  }
  // BirdGame3.java 63683
  applyOpiumBirdClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'OPIUMBIRD' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) { return; }
    for (let fragment of this.classicOpiumLucidFragments) {
      if (fragment.pulseFrames > 0) { fragment.pulseFrames--; }
    }
    for (let seal of this.classicOpiumCertaintySeals) {
      if (seal.pulseFrames > 0) { seal.pulseFrames--; }
    }
    if (this.classicOpiumStillKingHitCooldown > 0) { this.classicOpiumStillKingHitCooldown--; }
    if (this.classicOpiumSealHitCooldown > 0) { this.classicOpiumSealHitCooldown--; }
    let player = this.players[0];
    if (player === null) { return; }
    if (this.classicEncounter.style === 'OPIUM_LUCID_DASH') {
      if (player.health <= 0.0) { return; }
      for (let fragment of this.classicOpiumLucidFragments) {
        if (fragment.broken || Math.hypot(player.bodyCenterX() - fragment.x, player.bodyCenterY() - fragment.y) > 135.0) { continue; }
        fragment.broken = true;
        fragment.pulseFrames = 32;
        let collected = Math.trunc(this.classicOpiumLucidFragments.filter((f) => f.broken).length);
        this.match.sounds.playClassicNectarRingSfx(collected, this.classicOpiumLucidFragments.length);
        this.classicBonusCoins += 4;
        this.classicRunScore += 260;
        this.match.addToKillFeed("LUCID FRAGMENT " + collected + "/12");
      }
      let allFragments = this.classicOpiumLucidFragments.every((f) => f.broken);
      if (allFragments && player.bodyCenterX() >= ClassicScripts.OPIUM_WAKING_BELL_X) {
        this.classicOpiumLucidCompleted = true;
        this.classicBonusCoins += 52;
        this.classicRunScore += 4200;
        this.match.sounds.vary(clips.hugewaveClip, 0.42, 1.32, 0.0);
        this.match.addToKillFeed("AWAKE! Twelve futures crossed. Bird Coins +100.");
        this.matchController.triggerMatchEnd(player);
      }
      return;
    }
    if (!this.playerHasStocksRemaining(0)) { return; }
    if (this.classicEncounter.style === 'OPIUM_STILL_KING_BOSS') {
      this.updateClassicOpiumStillKing(player);
    }
  }
  // BirdGame3.java 63732
  updateClassicOpiumStillKing(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let held = this.isAttackPressed(0);
    let newStrike = held && !this.classicOpiumAttackWasHeld && this.classicOpiumSealHitCooldown === 0;
    this.classicOpiumAttackWasHeld = held;
    if (newStrike) {
      for (let seal of this.classicOpiumCertaintySeals) {
        if (seal.broken || Math.hypot(player.bodyCenterX() - seal.x, player.bodyCenterY() - seal.y) > 245.0) { continue; }
        seal.broken = true;
        seal.pulseFrames = 38;
        this.classicOpiumSealHitCooldown = 10;
        let broken = Math.trunc(this.classicOpiumCertaintySeals.filter((s) => s.broken).length);
        this.match.sounds.playClassicNectarRingSfx(broken, this.classicOpiumCertaintySeals.length);
        this.match.addToKillFeed("CERTAINTY SEAL " + broken + "/3 SHATTERED.");
        if (broken === this.classicOpiumCertaintySeals.length) {
          player.heal(12.0);
          this.match.addToKillFeed("THE FIXED FUTURE BREAKS \u2014 THE STILL KING IS EXPOSED.");
        }
        break;
      }
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicOpiumStillKingPhase) {
      this.classicOpiumStillKingPhase = nextPhase;
      player.heal(8.0);
      this.classicOpiumStillKingAttackTimer = 78;
      this.match.addToKillFeed(nextPhase === 1 ? "SECOND PROPHECY: falling futures divide the arena. 8% repaired." : "FINAL PROPHECY: every forecast moves at once. 8% repaired.");
    }
    let tx = ClassicScripts.OPIUM_FORECAST_FLIGHT_X[this.classicOpiumStillKingWaypoint];
    let ty = ClassicScripts.OPIUM_FORECAST_FLIGHT_Y[this.classicOpiumStillKingWaypoint];
    this.steerClassicBellkeeper(boss, tx, ty, 5.8 + this.classicOpiumStillKingPhase * 1.1);
    if (--this.classicOpiumStillKingAttackTimer <= 0) {
      this.classicOpiumStillKingAttackKind = (this.classicOpiumStillKingAttackKind + 1) % (this.classicOpiumStillKingPhase >= 2 ? 3 : 2);
      this.classicOpiumStillKingWaypoint = (this.classicOpiumStillKingWaypoint + 1) % ClassicScripts.OPIUM_FORECAST_FLIGHT_X.length;
      this.spawnClassicOpiumStillKingAttack(boss, player, this.classicOpiumStillKingAttackKind);
      this.classicOpiumStillKingAttackTimer = Math.max(68, 116 - this.classicOpiumStillKingPhase * 18);
    }
    this.updateClassicOpiumProjectiles(player);
  }
  // BirdGame3.java 63784
  spawnClassicOpiumStillKingAttack(boss, player, kind) {
    let sx = boss.bodyCenterX();
    let sy = boss.bodyCenterY();
    if (kind === 0) {
      let count = 8 + this.classicOpiumStillKingPhase * 2;
      for (let i = 0; i < count; i++) {
        let angle = Math.PI * 2.0 * i / count + (this.classicOpiumStillKingPhase * Math.PI / count);
        this.classicOpiumForecastProjectiles.push(new ClassicBellkeeperProjectile(sx, sy, Math.cos(angle) * (8.2 + this.classicOpiumStillKingPhase), Math.sin(angle) * (8.2 + this.classicOpiumStillKingPhase), 210, 0, this.classicOpiumStillKingPhase));
      }
      this.match.addToKillFeed("CLOCK OF TWELVE \u2014 the gold shadows move before the rings.");
    } else { if (kind === 1) {
      for (let i = -2; i <= 2; i++) {
        let x = clamp(player.bodyCenterX() + i * 430.0, 760.0, 5240.0);
        this.classicOpiumForecastProjectiles.push(new ClassicBellkeeperProjectile(x, 145.0, 0.0, 5.2 + this.classicOpiumStillKingPhase, 250, 1, this.classicOpiumStillKingPhase));
      }
      this.match.addToKillFeed("FALLING FUTURES \u2014 violet marks show every landing.");
    } else {
      let direction = Math.sign(player.bodyCenterX() - sx);
      if (direction === 0.0) { direction = 1.0; }
      for (let lane = -2; lane <= 2; lane++) {
        this.classicOpiumForecastProjectiles.push(new ClassicBellkeeperProjectile(sx, sy + lane * 76.0, direction * 12.0, lane * 0.22, 205, 2, this.classicOpiumStillKingPhase));
      }
      this.match.addToKillFeed("INEVITABLE HORIZON \u2014 follow the one empty lane.");
    } }
    this.match.sounds.vary(clips.hugewaveClip, 0.42, 0.64 + kind * 0.13, 0.0);
  }
  // BirdGame3.java 63818
  updateClassicOpiumProjectiles(player) {
    for (let i = this.classicOpiumForecastProjectiles.length - 1; i >= 0; i--) {
      let shot = this.classicOpiumForecastProjectiles[i];
      shot.x += shot.vx;
      shot.y += shot.vy;
      if (shot.kind === 1) { shot.vy = Math.min(16.0, shot.vy + 0.24); }
      shot.life--;
      let radius = shot.kind === 1 ? 68.0 : 42.0;
      if (this.classicOpiumStillKingHitCooldown === 0 && Math.hypot(player.bodyCenterX() - shot.x, player.bodyCenterY() - shot.y) < radius + player.combatRadius()) {
        let dealt = player.receiveExternalDamage(5.5 + shot.phase * 1.6 + (shot.kind === 1 ? 2.0 : 0.0));
        let direction = Math.sign(player.bodyCenterX() - shot.x);
        if (direction === 0.0) { direction = 1.0; }
        player.applyExternalDamageScaledLaunch(direction * (7.5 + shot.phase), -6.5 - shot.phase, dealt);
        this.classicOpiumStillKingHitCooldown = 24;
        shot.life = 0;
        this.shakeIntensity = Math.max(this.shakeIntensity, 12.0);
      }
      if (shot.kind === 1 && shot.y + radius >= this.battlefieldIslandY) { shot.life = 0; }
      if (shot.life <= 0 || shot.x < -500.0 || shot.x > 6000 + 500.0 || shot.y < -500.0 || shot.y > 3000 + 500.0) {
        remove(this.classicOpiumForecastProjectiles, i);
      }
    }
  }
  // BirdGame3.java 63909
  isClassicOpiumLucidDashActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicSelectedBird === 'OPIUMBIRD' && this.classicEncounter !== null && this.classicEncounter.style === 'OPIUM_LUCID_DASH' && !this.matchEnded;
  }
  // BirdGame3.java 63915
  finishClassicOpiumLucidDashFromTimeout() {
    if (!this.isClassicOpiumLucidDashActive()) { return; }
    this.classicOpiumLucidCompleted = true;
    this.match.addToKillFeed("TIME! The bell wakes Opium Bird before the final fragment, but the route continues.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 63922
  setupHeisenbirdClassicRoute(encounter) {
    this.classicHeisenRegulators.splice(0);
    this.classicBlueSkyProjectiles.splice(0);
    this.classicHeisenWaveIndex = 0;
    this.classicHeisenRegulatorIndex = 0;
    this.classicHeisenCalibrationCompleted = false;
    this.classicBlueSkyPhase = 0;
    this.classicBlueSkyAttackTimer = 82;
    this.classicBlueSkyAttackKind = -1;
    this.classicBlueSkyWaypoint = 0;
    this.classicBlueSkyHitCooldown = 0;
    this.classicBlueSkyOverheatTimer = 0;
    this.classicBlueSkyReversalTimer = 0;
    this.classicBlueSkyReversalCooldown = 0;
    this.classicBlueSkyDamageWindow = 0;
    this.classicBlueSkyCloseDamage = 0.0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'HEISENBIRD' || encounter === null) { return; }
    if (encounter.style === 'HEISEN_CALIBRATION') {
      for (let i = 0; i < ClassicScripts.HEISEN_CALIBRATION_X.length; i++) {
        this.classicHeisenRegulators.push(new ClassicVaultSeal(ClassicScripts.HEISEN_CALIBRATION_X[i], ClassicScripts.HEISEN_CALIBRATION_Y[i]));
      }
      this.match.addToKillFeed("FINAL CALIBRATION: follow the cyan marker and touch regulators 1 through 7.");
    } else { if (encounter.style === 'HEISEN_BATCH_GAUNTLET') {
      this.match.addToKillFeed("PRODUCTION BATCH 1/" + encounter.waves.length + ": each trial is isolated; no route resource carries forward.");
    } else { if (encounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) { boss.classicMaxHealthOverride = Math.max(1.0, boss.health); }
      this.match.addToKillFeed("BLUE SKY ENGINE: evade each pattern, then strike while its stormglass shell glows white.");
    } } }
  }
  // BirdGame3.java 63956
  applyHeisenbirdClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'HEISENBIRD' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) { return; }
    for (let regulator of this.classicHeisenRegulators) {
      if (regulator.pulseFrames > 0) { regulator.pulseFrames--; }
    }
    if (this.classicBlueSkyHitCooldown > 0) { this.classicBlueSkyHitCooldown--; }
    if (this.classicBlueSkyOverheatTimer > 0) { this.classicBlueSkyOverheatTimer--; }
    if (this.classicBlueSkyReversalCooldown > 0) { this.classicBlueSkyReversalCooldown--; }
    if (this.classicBlueSkyDamageWindow > 0 && --this.classicBlueSkyDamageWindow === 0) {
      this.classicBlueSkyCloseDamage = 0.0;
    }
    let player = this.players[0];
    if (player === null || player.health <= 0.0) { return; }
    if (this.classicEncounter.style === 'HEISEN_CALIBRATION') {
      if (this.classicHeisenRegulatorIndex >= this.classicHeisenRegulators.length) { return; }
      let next = this.classicHeisenRegulators[this.classicHeisenRegulatorIndex];
      if (Math.hypot(player.bodyCenterX() - next.x, player.bodyCenterY() - next.y) <= 145.0) {
        next.broken = true;
        next.pulseFrames = 34;
        this.classicHeisenRegulatorIndex++;
        this.classicBonusCoins += 7;
        this.classicRunScore += 420;
        this.match.sounds.playClassicNectarRingSfx(this.classicHeisenRegulatorIndex, this.classicHeisenRegulators.length);
        this.match.addToKillFeed("REGULATOR " + this.classicHeisenRegulatorIndex + "/7 CALIBRATED.");
        if (this.classicHeisenRegulatorIndex === this.classicHeisenRegulators.length) {
          this.classicHeisenCalibrationCompleted = true;
          this.classicBonusCoins += 51;
          this.classicRunScore += 4200;
          this.match.sounds.vary(clips.hugewaveClip, 0.44, 1.24, 0.0);
          this.match.addToKillFeed("FINAL CALIBRATION COMPLETE! Bird Coins +100.");
          this.matchController.triggerMatchEnd(player);
        }
      }
      return;
    }
    if (this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS') {
      this.updateClassicBlueSkyEngine(player);
    }
  }
  // BirdGame3.java 63997
  updateClassicBlueSkyEngine(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicBlueSkyPhase) {
      this.classicBlueSkyPhase = nextPhase;
      player.heal(9.0);
      this.classicBlueSkyAttackTimer = 76;
      this.match.addToKillFeed(nextPhase === 1 ? "SECOND FORECAST: the Engine accelerates. 9% repaired." : "FINAL FORECAST: the supercell opens every lane. 9% repaired.");
    }
    if (this.classicBlueSkyReversalTimer > 0) {
      this.classicBlueSkyReversalTimer--;
      this.steerClassicBellkeeper(boss, 3000.0, 2400 - 1260.0, 11.5);
      if (this.classicBlueSkyReversalTimer === 18) {
        this.spawnBlueSkyRadial(boss, 14, 12.2, 3);
        this.match.addToKillFeed("PRESSURE RELEASE \u2014 clear the engine core!");
      }
    } else {
      let tx = ClassicScripts.BLUE_SKY_ENGINE_FLIGHT_X[this.classicBlueSkyWaypoint];
      let ty = ClassicScripts.BLUE_SKY_ENGINE_FLIGHT_Y[this.classicBlueSkyWaypoint];
      this.steerClassicBellkeeper(boss, tx, ty, 6.4 + this.classicBlueSkyPhase * 1.0);
      if (--this.classicBlueSkyAttackTimer <= 0) {
        this.classicBlueSkyAttackKind = (this.classicBlueSkyAttackKind + 1) % (this.classicBlueSkyPhase >= 2 ? 4 : this.classicBlueSkyPhase + 2);
        this.classicBlueSkyWaypoint = (this.classicBlueSkyWaypoint + 1) % ClassicScripts.BLUE_SKY_ENGINE_FLIGHT_X.length;
        this.spawnClassicBlueSkyAttack(boss, player, this.classicBlueSkyAttackKind);
        this.classicBlueSkyOverheatTimer = 46 + this.classicBlueSkyPhase * 5;
        this.classicBlueSkyAttackTimer = Math.max(64, 102 - this.classicBlueSkyPhase * 14);
      }
    }
    this.updateClassicBlueSkyProjectiles(player);
  }
  // BirdGame3.java 64036
  spawnClassicBlueSkyAttack(boss, player, kind) {
    let sx = boss.bodyCenterX();
    let sy = boss.bodyCenterY();
    if (kind === 0) {
      this.spawnBlueSkyRadial(boss, 9 + this.classicBlueSkyPhase * 2, 8.4 + this.classicBlueSkyPhase, 0);
      this.match.addToKillFeed("CRYSTAL FRONT \u2014 the gaps rotate with the Engine.");
    } else { if (kind === 1) {
      for (let i = -2; i <= 2; i++) {
        let x = clamp(player.bodyCenterX() + i * 390.0, 820.0, 5180.0);
        this.classicBlueSkyProjectiles.push(new ClassicBellkeeperProjectile(x, 150.0, 0.0, 5.6 + this.classicBlueSkyPhase, 250, 1, this.classicBlueSkyPhase));
      }
      this.match.addToKillFeed("PRESSURE COLUMNS \u2014 cyan floor halos mark every impact.");
    } else { if (kind === 2) {
      let direction = Math.sign(player.bodyCenterX() - sx);
      if (direction === 0.0) { direction = 1.0; }
      for (let lane = -2; lane <= 2; lane++) {
        if (lane === (this.classicBlueSkyWaypoint % 5) - 2) { continue; }
        this.classicBlueSkyProjectiles.push(new ClassicBellkeeperProjectile(sx, sy + lane * 84.0, direction * 12.2, 0.0, 205, 2, this.classicBlueSkyPhase));
      }
      this.match.addToKillFeed("BLUE HORIZON \u2014 one lane stays deliberately empty.");
    } else {
      this.spawnBlueSkyRadial(boss, 16, 10.8, 3);
      this.match.addToKillFeed("SUPERCELL RELEASE \u2014 cross the ring before it expands.");
    } } }
    this.match.sounds.vary(clips.hugewaveClip, 0.43, 0.7 + kind * 0.1, 0.0);
  }
  // BirdGame3.java 64068
  spawnBlueSkyRadial(boss, count, speed, kind) {
    let offset = (this.simTick % 120) * Math.PI / 240.0;
    for (let i = 0; i < count; i++) {
      let angle = Math.PI * 2.0 * i / count + offset;
      this.classicBlueSkyProjectiles.push(new ClassicBellkeeperProjectile(boss.bodyCenterX(), boss.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed, 205, kind, this.classicBlueSkyPhase));
    }
  }
  // BirdGame3.java 64078
  updateClassicBlueSkyProjectiles(player) {
    for (let i = this.classicBlueSkyProjectiles.length - 1; i >= 0; i--) {
      let shot = this.classicBlueSkyProjectiles[i];
      shot.x += shot.vx;
      shot.y += shot.vy;
      if (shot.kind === 1) { shot.vy = Math.min(16.0, shot.vy + 0.25); }
      shot.life--;
      let radius = shot.kind === 1 ? 68.0 : 40.0;
      if (this.classicBlueSkyHitCooldown === 0 && Math.hypot(player.bodyCenterX() - shot.x, player.bodyCenterY() - shot.y) < radius + player.combatRadius()) {
        let dealt = player.receiveExternalDamage(9.0 + shot.phase * 2.0 + (shot.kind === 1 ? 2.8 : 0.0));
        let direction = Math.sign(player.bodyCenterX() - shot.x);
        if (direction === 0.0) { direction = 1.0; }
        player.applyExternalDamageScaledLaunch(direction * (9.5 + shot.phase * 1.4), -8.2 - shot.phase * 1.2, dealt);
        player.applyStun(12 + shot.phase * 2);
        this.classicBlueSkyHitCooldown = 25;
        shot.life = 0;
        this.shakeIntensity = Math.max(this.shakeIntensity, 12.0);
      }
      if (shot.kind === 1 && shot.y + radius >= this.battlefieldIslandY) { shot.life = 0; }
      if (shot.life <= 0 || shot.x < -500.0 || shot.x > 6000 + 500.0 || shot.y < -500.0 || shot.y > 3000 + 500.0) {
        remove(this.classicBlueSkyProjectiles, i);
      }
    }
  }
  // BirdGame3.java 64168
  isClassicHeisenCalibrationActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicSelectedBird === 'HEISENBIRD' && this.classicEncounter !== null && this.classicEncounter.style === 'HEISEN_CALIBRATION' && !this.matchEnded;
  }
  // BirdGame3.java 64174
  finishClassicHeisenCalibrationFromTimeout() {
    if (!this.isClassicHeisenCalibrationActive()) { return; }
    this.classicHeisenCalibrationCompleted = true;
    this.match.addToKillFeed("TIME! The automated calibration completes the remaining regulators; the route continues.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 64181
  drawClassicOpiumBirdRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'OPIUMBIRD' || this.bossRushModeActive || this.ashfallTrialModeActive) { return; }
    let forecastPulse = 0.45 + 0.35 * Math.sin(this.simTick * 0.085);
    if (this.classicEncounter.style !== 'OPIUM_LUCID_DASH') {
      g.setStroke(Color.web("#CE93D8", 0.22 + forecastPulse * 0.18));
      g.setLineWidth(7.0);
      g.setLineDashes(22.0, 18.0);
      for (let slot = 1; slot < this.activePlayers; slot++) {
        let enemy = this.players[slot];
        if (enemy === null || this.getEffectiveTeam(slot) !== 2 || !this.playerHasStocksRemaining(slot)) { continue; }
        let futureX = clamp(enemy.bodyCenterX() + enemy.vx * 18.0, 80.0, 6000 - 80.0);
        let futureY = clamp(enemy.bodyCenterY() + enemy.vy * 12.0, 80.0, 2400 + 120.0);
        let radius = Math.max(55.0, enemy.combatRadius() * 1.08);
        g.strokeOval(futureX - radius, futureY - radius, radius * 2.0, radius * 2.0);
        g.strokeLine(enemy.bodyCenterX(), enemy.bodyCenterY(), futureX, futureY);
      }
      g.setLineDashes();
    }
    if (this.classicEncounter.style === 'OPIUM_LUCID_DASH') {
      let next = null;
      for (let fragment of this.classicOpiumLucidFragments) {
        if (!fragment.broken && next === null) { next = fragment; }
        let color = fragment.broken ? Color.web("#80CBC4") : Color.web("#E1BEE7");
        let radius = fragment.pulseFrames > 0 ? 48.0 : 38.0;
        g.setFill(color.deriveColor(0, 0.85, 1.0, fragment.broken ? 0.16 : 0.3));
        g.fillOval(fragment.x - radius * 1.7, fragment.y - radius * 1.7, radius * 3.4, radius * 3.4);
        g.setStroke(color);
        g.setLineWidth(fragment.pulseFrames > 0 ? 12.0 : 7.0);
        g.strokeOval(fragment.x - radius, fragment.y - radius, radius * 2.0, radius * 2.0);
        g.strokeLine(fragment.x - radius * 0.65, fragment.y, fragment.x + radius * 0.65, fragment.y);
      }
      if (next !== null) { this.drawClassicOpiumRouteArrow(g, next.x, next.y - 120.0, "NEXT DREAM"); }
      let open = this.classicOpiumLucidFragments.every((f) => f.broken);
      g.setFill(Color.web(open ? "#FFD166" : "#3D3159", open ? 0.34 : 0.48));
      g.fillOval(ClassicScripts.OPIUM_WAKING_BELL_X - 120.0, this.battlefieldIslandY - 170.0, 240.0, 160.0);
      g.setStroke(open ? Color.web("#FFD166") : Color.web("#74658F"));
      g.setLineWidth(12.0);
      g.strokeOval(ClassicScripts.OPIUM_WAKING_BELL_X - 120.0, this.battlefieldIslandY - 170.0, 240.0, 160.0);
      if (open) { this.drawClassicOpiumRouteArrow(g, ClassicScripts.OPIUM_WAKING_BELL_X, this.battlefieldIslandY - 245.0, "WAKE"); }
    }
    if (this.classicEncounter.style === 'OPIUM_STILL_KING_BOSS') {
      for (let seal of this.classicOpiumCertaintySeals) {
        let color = seal.broken ? Color.web("#80CBC4") : Color.web("#FFD166");
        g.setFill(Color.web("#110D20", 0.91));
        g.fillOval(seal.x - 72.0, seal.y - 72.0, 144.0, 144.0);
        g.setStroke(color);
        g.setLineWidth(seal.pulseFrames > 0 ? 16.0 : 10.0);
        g.strokeOval(seal.x - 72.0, seal.y - 72.0, 144.0, 144.0);
        g.strokeLine(seal.x, seal.y - 52.0, seal.x, seal.y + 52.0);
        g.strokeLine(seal.x - 38.0, seal.y + 24.0, seal.x + 38.0, seal.y - 24.0);
      }
    }
    for (let shot of this.classicOpiumForecastProjectiles) {
      let color = shot.kind === 1 ? Color.web("#CE93D8") : Color.web("#FFD166");
      let radius = shot.kind === 1 ? 62.0 : 36.0;
      if (shot.kind === 1) {
        let warningY = this.battlefieldIslandY - 4.0;
        let alpha = ClassicScripts.debtEngineCrusherWarningAlpha(shot.y, this.battlefieldIslandY);
        g.setFill(Color.web("#CE93D8", alpha * 0.28));
        g.fillOval(shot.x - 120.0, warningY - 30.0, 240.0, 60.0);
        g.setStroke(Color.web("#FFD166", alpha));
        g.setLineWidth(8.0);
        g.strokeOval(shot.x - 120.0, warningY - 30.0, 240.0, 60.0);
      }
      g.setFill(color.deriveColor(0, 1.0, 1.0, 0.24));
      g.fillOval(shot.x - radius * 1.8, shot.y - radius * 1.8, radius * 3.6, radius * 3.6);
      g.setStroke(color);
      g.setLineWidth(8.0);
      g.strokeOval(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0);
    }
    g.setLineDashes();
    g.setTextAlign('LEFT');
  }
  // BirdGame3.java 64264
  drawClassicOpiumRouteArrow(g, x, y, label) {
    let bob = Math.sin(this.simTick * 0.1) * 10.0;
    g.setFill(Color.web("#080815", 0.92));
    g.fillRoundRect(x - 104.0, y - 42.0 + bob, 208.0, 54.0, 18.0, 18.0);
    g.setStroke(Color.web("#FFD166"));
    g.setLineWidth(6.0);
    g.strokeRoundRect(x - 104.0, y - 42.0 + bob, 208.0, 54.0, 18.0, 18.0);
    g.setFill(Color.WHITE);
    g.setFont(Font.font("Consolas", 'BOLD', 23.0));
    g.setTextAlign('CENTER');
    g.fillText(label, x, y - 5.0 + bob);
    g.setFill(Color.web("#FFD166"));
    g.fillPolygon([x - 22.0, x + 22.0, x], [y + 23.0 + bob, y + 23.0 + bob, y + 55.0 + bob], 3);
  }
  // BirdGame3.java 64280
  drawClassicHeisenbirdRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'HEISENBIRD' || this.bossRushModeActive || this.ashfallTrialModeActive) { return; }
    if (this.classicEncounter.style === 'HEISEN_CALIBRATION') {
      let next = this.classicHeisenRegulatorIndex < this.classicHeisenRegulators.length ? this.classicHeisenRegulators[this.classicHeisenRegulatorIndex] : null;
      for (let index = 0; index < this.classicHeisenRegulators.length; index++) {
        let regulator = this.classicHeisenRegulators[index];
        let active = regulator === next;
        let color = regulator.broken ? Color.web("#80CBC4") : active ? Color.web("#7DEBFF") : Color.web("#45606E");
        let radius = active ? 62.0 + Math.sin(this.simTick * 0.11) * 7.0 : 48.0;
        g.setFill(Color.web("#07151D", 0.9));
        g.fillOval(regulator.x - radius, regulator.y - radius, radius * 2.0, radius * 2.0);
        g.setStroke(color);
        g.setLineWidth(regulator.pulseFrames > 0 ? 14.0 : active ? 10.0 : 6.0);
        g.strokeOval(regulator.x - radius, regulator.y - radius, radius * 2.0, radius * 2.0);
        g.setFill(color);
        g.setFont(Font.font("Arial Black", 39));
        g.setTextAlign('CENTER');
        g.fillText(regulator.broken ? "\u2713" : String(index + 1), regulator.x, regulator.y + 14.0);
      }
      if (next !== null) { this.drawClassicOpiumRouteArrow(g, next.x, next.y - 128.0, "NEXT REGULATOR"); }
    }
    for (let shot of this.classicBlueSkyProjectiles) {
      let color = shot.kind === 1 ? Color.web("#F7E46B") : Color.web("#69E6FF");
      let radius = shot.kind === 1 ? 66.0 : 38.0;
      if (shot.kind === 1) {
        let alpha = ClassicScripts.debtEngineCrusherWarningAlpha(shot.y, this.battlefieldIslandY);
        g.setFill(Color.web("#69E6FF", alpha * 0.28));
        g.fillOval(shot.x - 125.0, this.battlefieldIslandY - 34.0, 250.0, 68.0);
        g.setStroke(Color.web("#F7E46B", alpha));
        g.setLineWidth(9.0);
        g.strokeOval(shot.x - 125.0, this.battlefieldIslandY - 34.0, 250.0, 68.0);
      }
      g.setFill(color.deriveColor(0, 1.0, 1.0, 0.24));
      g.fillOval(shot.x - radius * 1.8, shot.y - radius * 1.8, radius * 3.6, radius * 3.6);
      g.setStroke(color);
      g.setLineWidth(8.0);
      g.strokeOval(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0);
    }
    g.setTextAlign('LEFT');
  }
  // BirdGame3.java 64325
  drawClassicHeisenConstruct(g, bird) {
    if (!this.isClassicBlueSkyEngineConstructBird(bird)) { return false; }
    this.drawBlueSkyEngine(g, bird.bodyCenterX(), bird.bodyCenterY(), 1.0, this.classicBlueSkyPhase, this.classicBlueSkyOverheatTimer > 0, this.classicBlueSkyReversalTimer > 0);
    return true;
  }
  // BirdGame3.java 64333
  drawBlueSkyEngine(g, cx, cy, scale, phase, open, reversing) {
    g.save();
    g.translate(cx, cy);
    g.scale(scale, scale);
    let pulse = 0.78 + Math.sin(this.simTick * 0.09) * 0.16;
    let core = phase >= 2 ? Color.web("#FF315E") : phase === 1 ? Color.web("#F7E46B") : Color.web("#69E6FF");
    g.setFill(Color.web("#050B13", 0.95));
    g.fillOval(-255, -215, 510, 430);
    g.setStroke(Color.web("#9DEEFF", 0.74));
    g.setLineWidth(18);
    g.strokeOval(-255, -215, 510, 430);
    for (let blade = 0; blade < 8; blade++) {
      let angle = blade * Math.PI / 4.0 + this.simTick * 0.014;
      let inner = open ? 132.0 : 98.0;
      g.setStroke(core.deriveColor(0, 0.82, pulse, 0.9));
      g.setLineWidth(24.0);
      g.strokeLine(Math.cos(angle) * inner, Math.sin(angle) * inner, Math.cos(angle) * 285.0, Math.sin(angle) * 235.0);
    }
    g.setFill(Color.web("#0D2635"));
    g.fillOval(-145, -145, 290, 290);
    g.setStroke(core);
    g.setLineWidth(open ? 18 : 10);
    g.strokeOval(-145, -145, 290, 290);
    g.setFill(core.deriveColor(0, 1.0, 1.0, reversing ? 0.95 : open ? 0.72 : 0.32));
    g.fillOval(-90, -90, 180, 180);
    g.setFill(Color.WHITE.deriveColor(0, 1.0, 1.0, open ? 0.94 : 0.62));
    g.fillOval(-34, -34, 68, 68);
    g.setFill(Color.web("#061018"));
    g.fillPolygon([-42, 0, 42, 0], [0, -42, 0, 42], 4);
    g.setFill(Color.WHITE);
    g.setFont(Font.font("Arial Black", 27));
    g.setTextAlign('CENTER');
    g.fillText(open ? "CORE OPEN" : "BLUE SKY", 0, -174);
    g.restore();
  }
  // BirdGame3.java 64385
  setupPelicanClassicRoute(encounter) {
    this.classicPelicanBoardingWaveIndex = 0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'PELICAN' || encounter === null || encounter.style !== 'PELICAN_BOARDING_GAUNTLET') { return; }
    this.match.addToKillFeed("BOARDING WAVE 1/3: reclaim each hold before the next hatch opens.");
  }
  // BirdGame3.java 64448
  setupTitmouseClassicRoute(encounter) {
    this.classicTitmouseMemoryCaches.splice(0);
    this.classicOldOwlProjectiles.splice(0);
    this.classicTitmouseWaveIndex = 0;
    this.classicTitmouseMemoryRevealFrames = 0;
    this.classicTitmouseMemoryHintIndex = 0;
    this.classicTitmouseMemoryCompleted = false;
    this.classicOldOwlPhase = 0;
    this.classicOldOwlAttackTimer = 88;
    this.classicOldOwlAttackKind = -1;
    this.classicOldOwlPerch = 0;
    this.classicOldOwlHitCooldown = 0;
    this.classicOldOwlOpenTimer = 0;
    this.classicOldOwlReversalTimer = 0;
    this.classicOldOwlReversalCooldown = 0;
    this.classicOldOwlDamageWindow = 0;
    this.classicOldOwlCloseDamage = 0.0;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'TITMOUSE' || encounter === null) { return; }
    if (encounter.style === 'TITMOUSE_MEMORY_CACHE') {
      for (let i = 0; i < ClassicScripts.TITMOUSE_MEMORY_CACHE_X.length; i++) {
        this.classicTitmouseMemoryCaches.push(new ClassicVaultSeal(ClassicScripts.TITMOUSE_MEMORY_CACHE_X[i], ClassicScripts.TITMOUSE_MEMORY_CACHE_Y[i]));
      }
      this.classicTitmouseMemoryRevealFrames = 240;
      this.match.addToKillFeed("MEMORIZE: seven caches remain visible for four seconds.");
    } else { if (encounter.style === 'TITMOUSE_VOICE_GAUNTLET') {
      this.match.addToKillFeed("ALARM WAVE 1/" + encounter.waves.length + ": every fighter uses its ordinary kit.");
    } else { if (encounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      let boss = this.firstClassicEnemyWithStocks();
      if (boss !== null) { boss.classicMaxHealthOverride = Math.max(1.0, boss.health); }
      this.match.addToKillFeed("THE OLD OWL: evade the hunt, then punish the gold landing window.");
    } } }
  }
  // BirdGame3.java 64483
  applyTitmouseClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'TITMOUSE' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) { return; }
    let player = this.players[0];
    if (player === null || player.health <= 0.0) { return; }
    if (this.classicTitmouseMemoryRevealFrames > 0) { this.classicTitmouseMemoryRevealFrames--; }
    if (this.classicOldOwlHitCooldown > 0) { this.classicOldOwlHitCooldown--; }
    if (this.classicOldOwlOpenTimer > 0) { this.classicOldOwlOpenTimer--; }
    if (this.classicOldOwlReversalCooldown > 0) { this.classicOldOwlReversalCooldown--; }
    if (this.classicOldOwlDamageWindow > 0 && --this.classicOldOwlDamageWindow === 0) {
      this.classicOldOwlCloseDamage = 0.0;
    }
    if (this.classicEncounter.style === 'TITMOUSE_MEMORY_CACHE') {
      this.updateClassicTitmouseMemoryCourse(player);
    } else { if (this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS') {
      this.updateClassicOldOwl(player);
    } }
  }
  // BirdGame3.java 64502
  updateClassicTitmouseMemoryCourse(player) {
    if (player.bodyCenterY() > 2400 + 180.0) {
      this.positionClassicBirdOnSurface(player, 620.0, ClassicScripts.LAST_ICE_MAIN_Y + 155.0, true);
      player.heal(12.0);
    }
    let collected = 0;
    for (let cache of this.classicTitmouseMemoryCaches) {
      if (cache.pulseFrames > 0) { cache.pulseFrames--; }
      if (cache.broken) {
        collected++;
        continue;
      }
      if (Math.hypot(player.bodyCenterX() - cache.x, player.bodyCenterY() - cache.y) <= 145.0) {
        cache.broken = true;
        cache.pulseFrames = 34;
        collected++;
        this.classicBonusCoins += 9;
        this.classicRunScore += 520;
        this.match.sounds.playClassicNectarRingSfx(collected, this.classicTitmouseMemoryCaches.length);
        this.match.addToKillFeed("CACHE " + collected + "/7 RECOVERED.");
      }
    }
    if (this.classicTitmouseMemoryRevealFrames === 0 && this.simTick % 300 === 0) {
      let next = this.nextTitmouseMemoryCache();
      if (next !== null) { this.classicTitmouseMemoryHintIndex++; }
    }
    if (collected === this.classicTitmouseMemoryCaches.length && !this.classicTitmouseMemoryCompleted) {
      this.classicTitmouseMemoryCompleted = true;
      this.classicBonusCoins += 37;
      this.classicRunScore += 4200;
      this.match.sounds.vary(clips.hugewaveClip, 0.42, 1.3, 0.0);
      this.match.addToKillFeed("ALL CACHES FOUND! Bird Coins +100.");
      this.matchController.triggerMatchEnd(player);
    }
  }
  // BirdGame3.java 64538
  nextTitmouseMemoryCache() {
    for (let cache of this.classicTitmouseMemoryCaches) { if (!cache.broken) { return cache; } }
    return null;
  }
  // BirdGame3.java 64543
  isClassicTitmouseMemoryActive() {
    return this.classicModeActive && this.classicEncounter !== null && this.classicSelectedBird === 'TITMOUSE' && this.classicEncounter.style === 'TITMOUSE_MEMORY_CACHE' && !this.matchEnded;
  }
  // BirdGame3.java 64548
  finishClassicTitmouseMemoryFromTimeout() {
    if (!this.isClassicTitmouseMemoryActive()) { return; }
    this.classicTitmouseMemoryCompleted = true;
    this.match.addToKillFeed("TIME! The final caches glint beneath the ice; the route continues safely.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 64607
  updateClassicOldOwl(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicOldOwlPhase) {
      this.classicOldOwlPhase = nextPhase;
      player.heal(8.0);
      this.classicOldOwlAttackTimer = 68;
      this.match.addToKillFeed(nextPhase === 1 ? "THE SECOND HUSH: feather lanes tighten. 8% repaired." : "THE LAST HUSH: every perch answers. 8% repaired.");
    }
    if (this.classicOldOwlReversalTimer > 0) {
      this.classicOldOwlReversalTimer--;
      this.steerClassicBellkeeper(boss, 3000.0, 2400 - 1180.0, 11.0);
      if (this.classicOldOwlReversalTimer === 16) {
        this.spawnOldOwlRadial(boss, 12 + this.classicOldOwlPhase * 2, 10.0 + this.classicOldOwlPhase);
        this.match.addToKillFeed("WING BURST \u2014 leave the Owl's shadow!");
      }
    } else {
      this.steerClassicBellkeeper(boss, ClassicScripts.OLD_OWL_PERCH_X[this.classicOldOwlPerch], ClassicScripts.OLD_OWL_PERCH_Y[this.classicOldOwlPerch], 6.2 + this.classicOldOwlPhase * 0.9);
      if (--this.classicOldOwlAttackTimer <= 0) {
        this.classicOldOwlAttackKind = (this.classicOldOwlAttackKind + 1) % 4;
        this.classicOldOwlPerch = (this.classicOldOwlPerch + 1) % ClassicScripts.OLD_OWL_PERCH_X.length;
        this.spawnClassicOldOwlAttack(boss, player, this.classicOldOwlAttackKind);
        this.classicOldOwlOpenTimer = 48 + this.classicOldOwlPhase * 4;
        this.classicOldOwlAttackTimer = Math.max(62, 102 - this.classicOldOwlPhase * 13);
      }
    }
    this.updateClassicOldOwlProjectiles(player);
  }
  // BirdGame3.java 64644
  spawnClassicOldOwlAttack(boss, player, kind) {
    let sx = boss.bodyCenterX();
    let sy = boss.bodyCenterY();
    if (kind === 0) {
      let dx = player.bodyCenterX() - sx;
      let dy = player.bodyCenterY() - sy;
      let distance = Math.max(1.0, Math.hypot(dx, dy));
      for (let lane = -2; lane <= 2; lane++) {
        let angle = Math.atan2(dy, dx) + lane * 0.13;
        let speed = 11.0 + this.classicOldOwlPhase;
        this.classicOldOwlProjectiles.push(new ClassicBellkeeperProjectile(sx, sy, Math.cos(angle) * speed, Math.sin(angle) * speed, 190, 0, this.classicOldOwlPhase));
      }
      this.match.addToKillFeed("SHARPENED FEATHERS \u2014 slip between the volley.");
    } else { if (kind === 1) {
      let direction = Math.sign(player.bodyCenterX() - sx);
      if (direction === 0.0) { direction = 1.0; }
      for (let lane = -2; lane <= 2; lane++) {
        if (lane === this.classicOldOwlPerch % 5 - 2) { continue; }
        this.classicOldOwlProjectiles.push(new ClassicBellkeeperProjectile(sx, 2400 - 420.0 + lane * 105.0, direction * (12.0 + this.classicOldOwlPhase), 0.0, 190, 1, this.classicOldOwlPhase));
      }
      this.match.addToKillFeed("SILENT LANES \u2014 one altitude remains open.");
    } else { if (kind === 2) {
      let x = clamp(player.bodyCenterX(), 900.0, 5100.0);
      this.classicOldOwlProjectiles.push(new ClassicBellkeeperProjectile(x, 130.0, 0.0, 7.4 + this.classicOldOwlPhase, 230, 2, this.classicOldOwlPhase));
      this.match.addToKillFeed("SILENT DIVE \u2014 the gold floor shadow marks impact.");
    } else {
      this.spawnOldOwlRadial(boss, 10 + this.classicOldOwlPhase * 2, 9.0 + this.classicOldOwlPhase);
      this.match.addToKillFeed("TALON SWEEP \u2014 cross the expanding ring.");
    } } }
    this.match.sounds.vary(clips.swingClip, 0.34, 0.58 + kind * 0.09, 0.0);
  }
  // BirdGame3.java 64682
  spawnOldOwlRadial(boss, count, speed) {
    let offset = (this.simTick % 120) * Math.PI / 240.0;
    for (let i = 0; i < count; i++) {
      let angle = Math.PI * 2.0 * i / count + offset;
      this.classicOldOwlProjectiles.push(new ClassicBellkeeperProjectile(boss.bodyCenterX(), boss.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed, 195, 3, this.classicOldOwlPhase));
    }
  }
  // BirdGame3.java 64692
  updateClassicOldOwlProjectiles(player) {
    for (let i = this.classicOldOwlProjectiles.length - 1; i >= 0; i--) {
      let shot = this.classicOldOwlProjectiles[i];
      shot.x += shot.vx;
      shot.y += shot.vy;
      if (shot.kind === 2) { shot.vy = Math.min(18.0, shot.vy + 0.28); }
      shot.life--;
      let radius = shot.kind === 2 ? 76.0 : 35.0;
      if (this.classicOldOwlHitCooldown === 0 && Math.hypot(player.bodyCenterX() - shot.x, player.bodyCenterY() - shot.y) < radius + player.combatRadius()) {
        let dealt = player.receiveExternalDamage(8.0 + shot.phase * 1.6 + (shot.kind === 2 ? 3.0 : 0.0));
        let direction = Math.sign(player.bodyCenterX() - shot.x);
        if (direction === 0.0) { direction = 1.0; }
        player.applyExternalDamageScaledLaunch(direction * (9.0 + shot.phase * 1.4), -7.4 - shot.phase, dealt);
        player.applyStun(10 + shot.phase * 2);
        this.classicOldOwlHitCooldown = 25;
        shot.life = 0;
        this.shakeIntensity = Math.max(this.shakeIntensity, 11.0);
      }
      if (shot.kind === 2 && shot.y + radius >= this.battlefieldIslandY) { shot.life = 0; }
      if (shot.life <= 0 || shot.x < -500.0 || shot.x > 6000 + 500.0 || shot.y < -500.0 || shot.y > 3000 + 500.0) {
        remove(this.classicOldOwlProjectiles, i);
      }
    }
  }
  // BirdGame3.java 64722
  drawClassicTitmouseRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'TITMOUSE' || this.bossRushModeActive || this.ashfallTrialModeActive) { return; }
    if (this.classicEncounter.style === 'TITMOUSE_SHADOW_HUNT') {
      g.setFill(Color.web("#02030A", 0.48));
      g.fillRect(0.0, 0.0, 6000, 3000);
      for (let i = 0; i < 3; i++) {
        let x = 1050.0 + i * 1900.0 + Math.sin(this.simTick * 0.012 + i * 2.1) * 520.0;
        g.setFill(Color.web("#FFE082", 0.13));
        g.fillOval(x - 430.0, 2400 - 1250.0, 860.0, 1280.0);
        g.setStroke(Color.web("#FFE082", 0.3));
        g.setLineWidth(8.0);
        g.strokeOval(x - 430.0, 2400 - 1250.0, 860.0, 1280.0);
      }
    }
    if (this.classicEncounter.style === 'TITMOUSE_MEMORY_CACHE') {
      let next = this.nextTitmouseMemoryCache();
      let hintStrength = this.classicTitmouseMemoryHintIndex;
      for (let cache of this.classicTitmouseMemoryCaches) {
        if (cache.broken) { continue; }
        let visible = this.classicTitmouseMemoryRevealFrames > 0 || (cache === next && hintStrength > 0);
        if (!visible) { continue; }
        let pulse = 30.0 + Math.sin(this.simTick * 0.11 + cache.x * 0.01) * 6.0;
        let alpha = this.classicTitmouseMemoryRevealFrames > 0 ? 0.88 : Math.min(0.82, 0.25 + hintStrength * 0.12);
        g.setFill(Color.web("#FFD166", alpha * 0.2));
        g.fillOval(cache.x - pulse * 2.1, cache.y - pulse * 2.1, pulse * 4.2, pulse * 4.2);
        g.setStroke(Color.web("#FFD166", alpha));
        g.setLineWidth(8.0);
        g.strokeOval(cache.x - pulse, cache.y - pulse, pulse * 2.0, pulse * 2.0);
      }
      if (next !== null && hintStrength >= 2) {
        this.drawClassicOpiumRouteArrow(g, next.x, next.y - 105.0, hintStrength >= 4 ? "CACHE HERE" : "A FAINT CALL");
      }
    }
    for (let shot of this.classicOldOwlProjectiles) {
      let color = shot.kind === 2 ? Color.web("#FFD166") : Color.web("#D7D0C4");
      let radius = shot.kind === 2 ? 76.0 : 35.0;
      if (shot.kind === 2) {
        let alpha = ClassicScripts.debtEngineCrusherWarningAlpha(shot.y, this.battlefieldIslandY);
        g.setFill(Color.web("#FFD166", alpha * 0.24));
        g.fillOval(shot.x - 125.0, this.battlefieldIslandY - 32.0, 250.0, 64.0);
      }
      g.setFill(color.deriveColor(0, 1.0, 1.0, 0.26));
      g.fillOval(shot.x - radius * 1.7, shot.y - radius * 1.7, radius * 3.4, radius * 3.4);
      g.setStroke(color);
      g.setLineWidth(7.0);
      g.strokeOval(shot.x - radius, shot.y - radius, radius * 2.0, radius * 2.0);
    }
    g.setTextAlign('LEFT');
  }
  // BirdGame3.java 64774
  isClassicOldOwlBird(bird) {
    return bird !== null && this.classicModeActive && this.classicEncounter !== null && this.classicSelectedBird === 'TITMOUSE' && this.classicEncounter.style === 'TITMOUSE_OLD_OWL_BOSS' && this.getEffectiveTeam(bird.playerIndex) === 2;
  }
  // BirdGame3.java 64781
  drawClassicOldOwl(g, bird) {
    if (!this.isClassicOldOwlBird(bird)) { return false; }
    this.drawOldOwl(g, bird.bodyCenterX(), bird.bodyCenterY(), 1.0, this.classicOldOwlPhase, this.classicOldOwlOpenTimer > 0, this.classicOldOwlReversalTimer > 0);
    return true;
  }
  // BirdGame3.java 64789
  drawOldOwl(g, cx, cy, scale, phase, open, bursting) {
    g.save();
    g.translate(cx, cy);
    g.scale(scale, scale);
    let eye = phase >= 2 ? Color.web("#FF5252") : phase === 1 ? Color.web("#FFB74D") : Color.web("#FFE082");
    let wing = bursting ? 245.0 : 165.0;
    g.setFill(Color.web("#29241F"));
    g.fillPolygon([-80.0, -wing, -205.0, -78.0], [-50.0, -145.0, 95.0, 125.0], 4);
    g.fillPolygon([80.0, wing, 205.0, 78.0], [-50.0, -145.0, 95.0, 125.0], 4);
    g.setStroke(Color.web("#756A5D"));
    g.setLineWidth(12.0);
    g.strokePolyline([-wing, -205.0, -78.0], [-145.0, 95.0, 125.0], 3);
    g.strokePolyline([wing, 205.0, 78.0], [-145.0, 95.0, 125.0], 3);
    g.setFill(Color.web("#40382F"));
    g.fillOval(-150.0, -175.0, 300.0, 350.0);
    g.setStroke(Color.web("#9B8A72"));
    g.setLineWidth(15.0);
    g.strokeOval(-150.0, -175.0, 300.0, 350.0);
    g.setFill(Color.web("#51483C"));
    g.fillPolygon([-130.0, -75.0, -18.0], [-120.0, -240.0, -122.0], 3);
    g.fillPolygon([130.0, 75.0, 18.0], [-120.0, -240.0, -122.0], 3);
    g.setFill(Color.web("#C8BBA5"));
    g.fillOval(-122.0, -130.0, 112.0, 112.0);
    g.fillOval(10.0, -130.0, 112.0, 112.0);
    g.setFill(eye.deriveColor(0, 1.0, 1.0, open ? 1.0 : 0.72));
    g.fillOval(-84.0, -96.0, 38.0, 38.0);
    g.fillOval(46.0, -96.0, 38.0, 38.0);
    g.setFill(Color.web("#0A0908"));
    g.fillOval(-72.0, -86.0, 17.0, 25.0);
    g.fillOval(55.0, -86.0, 17.0, 25.0);
    g.setFill(Color.web("#D3A33D"));
    g.fillPolygon([-25.0, 25.0, 0.0], [-45.0, -45.0, 22.0], 3);
    g.setStroke(eye.deriveColor(0, 1.0, 1.0, open ? 0.92 : 0.28));
    g.setLineWidth(open ? 12.0 : 6.0);
    g.strokeOval(-162.0, -187.0, 324.0, 374.0);
    g.restore();
  }
  // BirdGame3.java 64844
  static debtEngineCrusherWarningAlpha(projectileY, floorY) {
    let travel = Math.max(1.0, floorY - 180.0);
    let progress = clamp((projectileY - 180.0) / travel, 0.0, 1.0);
    return 0.22 + progress * 0.7;
  }
  // BirdGame3.java 64850
  drawClassicVultureConstruct(g, bird) {
    if (!this.isClassicStaminaBoss(bird) || this.classicEncounter.style !== 'DEBT_ENGINE_BOSS') { return false; }
    this.drawDebtEngine(g, bird.bodyCenterX(), bird.bodyCenterY(), 1.0, this.classicDebtEnginePhase, this.classicDebtEngineReversalTimer > 0);
    return true;
  }
  // BirdGame3.java 64857
  drawDebtEngine(g, cx, cy, scale, phase, reversing) {
    g.save();
    g.translate(cx, cy);
    g.scale(scale, scale);
    let core = phase >= 2 ? Color.web("#FF3B30") : phase === 1 ? Color.web("#FF9F43") : Color.web("#6BE7FF");
    g.setStroke(Color.web("#756251"));
    g.setLineWidth(18.0);
    g.strokeLine(-185.0, -130.0, -275.0, -250.0);
    g.strokeLine(185.0, -130.0, 275.0, -250.0);
    g.setFill(Color.web("#151820"));
    g.fillOval(-245.0, -205.0, 490.0, 410.0);
    g.setStroke(Color.web("#D6A84A", 0.88));
    g.setLineWidth(18.0);
    g.strokeOval(-245.0, -205.0, 490.0, 410.0);
    for (let tooth = 0; tooth < 16; tooth++) {
      let a = tooth * Math.PI / 8.0 + this.simTick * 0.012;
      g.strokeLine(Math.cos(a) * 205.0, Math.sin(a) * 172.0, Math.cos(a) * 258.0, Math.sin(a) * 216.0);
    }
    g.setFill(Color.web("#080A0F"));
    g.fillOval(-132.0, -132.0, 264.0, 264.0);
    g.setFill(core.deriveColor(0, 1.0, 1.0, reversing ? 0.42 : 0.22));
    g.fillOval(-118.0, -118.0, 236.0, 236.0);
    g.setFill(core);
    g.fillOval(-66.0, -66.0, 132.0, 132.0);
    g.setFill(Color.WHITE.deriveColor(0, 1.0, 1.0, 0.82));
    g.fillOval(-24.0, -24.0, 48.0, 48.0);
    g.setFill(Color.web("#262B34"));
    g.fillRoundRect(-310.0, -88.0, 118.0, 176.0, 30.0, 30.0);
    g.fillRoundRect(192.0, -88.0, 118.0, 176.0, 30.0, 30.0);
    g.setStroke(core.deriveColor(0, 0.86, 1.0, 0.86));
    g.setLineWidth(10.0);
    g.strokeRoundRect(-310.0, -88.0, 118.0, 176.0, 30.0, 30.0);
    g.strokeRoundRect(192.0, -88.0, 118.0, 176.0, 30.0, 30.0);
    g.setFill(Color.web("#D6A84A"));
    g.setFont(Font.font("Arial Black", 30));
    g.setTextAlign('CENTER');
    g.fillText("DEBT", 0.0, -150.0);
    g.restore();
  }
  // BirdGame3.java 65009
  applyRazorbillClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'RAZORBILL' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) { return; }
    let player = this.players[0];
    if (player === null || !this.playerHasStocksRemaining(0)) { return; }
    if (this.classicRazorbillAttackHitCooldown > 0) { this.classicRazorbillAttackHitCooldown--; }
    if (this.classicSeamreaverHitCooldown > 0) { this.classicSeamreaverHitCooldown--; }
    let attackHeld = this.isAttackPressed(0);
    let newStrike = attackHeld && !this.classicRazorbillAttackWasHeld && this.classicRazorbillAttackHitCooldown === 0;
    this.classicRazorbillAttackWasHeld = attackHeld;
    if (newStrike) {
      this.closeNearbyRazorbillAnchor(player);
      if (this.classicEncounter.style === 'BETWEEN_LINES' && this.classicRazorbillBonusReady && Math.hypot(player.bodyCenterX() - 3000.0, player.bodyCenterY() - (this.battlefieldIslandY - 170.0)) <= 290.0) {
        this.completeRazorbillBetweenLines();
      }
    }
    switch (this.classicEncounter.style) {
      case 'RAZORBILL_REFLECTION': {
        this.updateRazorbillReflection(player);
        break;
      }
      case 'BETWEEN_LINES': {
        this.updateRazorbillBetweenLines(player);
        break;
      }
      case 'SEAM_WARDEN_GAUNTLET': {
        this.updateRazorbillSeamWarden(player);
        break;
      }
      case 'SEAMREAVER_BOSS': {
        this.updateRazorbillSeamreaver(player);
        break;
      }
      default: {
        this.updateClassicSeamShards(player);
        break;
      }
    }
  }
  // BirdGame3.java 65040
  closeNearbyRazorbillAnchor(player) {
    for (let anchor of this.classicRiftAnchors) {
      if (anchor.closed || Math.hypot(player.bodyCenterX() - anchor.x, player.bodyCenterY() - anchor.y) > 260.0) { continue; }
      anchor.closed = true;
      anchor.pulseFrames = 32;
      this.classicRazorbillSeals[anchor.sealIndex] = true;
      this.classicRazorbillAttackHitCooldown = 12;
      this.classicBonusCoins += 15;
      this.classicRunScore += 1500;
      this.match.sounds.playClassicNectarRingSfx(anchor.sealIndex + 1, 3);
      this.match.addToKillFeed("RIFT ANCHOR SEALED! Bird Coins +15.");
    }
  }
  // BirdGame3.java 65055
  updateRazorbillReflection(player) {
    if (--this.classicRazorbillReflectionTimer === 80) {
      this.classicRazorbillReflectionTargetX = player.bodyCenterX();
      this.classicRazorbillReflectionTargetY = player.bodyCenterY();
      this.match.addToKillFeed("PRISM ECHO: move away from your recorded line.");
    }
    if (this.classicRazorbillReflectionTimer === 32) {
      let horizontal = Math.abs(player.bodyCenterY() - this.classicRazorbillReflectionTargetY) < 135.0;
      let vertical = Math.abs(player.bodyCenterX() - this.classicRazorbillReflectionTargetX) < 150.0;
      if (horizontal || vertical) {
        let dealt = player.receiveExternalDamage(7.0);
        player.applyExternalDamageScaledLaunch(Math.sign(player.bodyCenterX() - 3000.0) * 8.0, -6.0, dealt);
        this.shakeIntensity = Math.max(this.shakeIntensity, 10.0);
      }
    }
    if (this.classicRazorbillReflectionTimer <= 0) { this.classicRazorbillReflectionTimer = 170; }
    this.updateClassicSeamShards(player);
  }
  // BirdGame3.java 65075
  updateRazorbillBetweenLines(player) {
    if (this.classicRazorbillBonusReady) { return; }
    if (this.classicRazorbillBonusPatternTimer > 0) { this.classicRazorbillBonusPatternTimer--; }
    if (this.classicRazorbillBonusPatternTimer === 42) {
      let safeLane = ClassicScripts.RAZORBILL_BONUS_SAFE_LANES[this.classicRazorbillBonusPatternIndex];
      let playerLane = clamp(Math.trunc(((player.bodyCenterX() - 900.0) / 1050.0)), 0, 3);
      if (playerLane !== safeLane) {
        let dealt = player.receiveExternalDamage(10.0);
        player.applyExternalDamageScaledLaunch(playerLane < safeLane ? -8.0 : 8.0, -7.0, dealt);
        this.shakeIntensity = Math.max(this.shakeIntensity, 15.0);
        this.match.sounds.vary(clips.hugewaveClip, 0.36, 1.22, 0.0);
      } else {
        this.classicRunScore += 500;
        this.match.sounds.playClassicNectarRingSfx(this.classicRazorbillBonusPatternIndex + 1, 4);
      }
    }
    if (this.classicRazorbillBonusPatternTimer <= 0) {
      this.classicRazorbillBonusPatternIndex++;
      this.classicRazorbillBonusPatternTimer = 150;
      if (this.classicRazorbillBonusPatternIndex >= ClassicScripts.RAZORBILL_BONUS_SAFE_LANES.length) {
        this.classicRazorbillBonusReady = true;
        this.match.addToKillFeed("THE ANCHOR IS EXPOSED \u2014 strike the center seal!");
      }
    }
  }
  // BirdGame3.java 65101
  registerRazorbillBonusAnchorStrike() {
    if (!this.isClassicBetweenLinesActive() || !this.classicRazorbillBonusReady) { return false; }
    this.completeRazorbillBetweenLines();
    return true;
  }
  // BirdGame3.java 65107
  completeRazorbillBetweenLines() {
    if (!this.isClassicBetweenLinesActive()) { return; }
    this.classicBonusCoins += 75;
    this.classicRunScore += 5000;
    this.match.addToKillFeed("BETWEEN THE LINES COMPLETE! Bird Coins +75.");
    this.match.sounds.playClassicNectarRingSfx(4, 4);
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 65116
  isClassicBetweenLinesActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'BETWEEN_LINES' && !this.matchEnded;
  }
  // BirdGame3.java 65123
  finishClassicBetweenLinesFromTimeout() {
    if (!this.isClassicBetweenLinesActive()) { return; }
    this.match.addToKillFeed("TIME! The Worldseam closes before the last line is crossed.");
    this.matchController.triggerMatchEnd(null);
  }
  // BirdGame3.java 65129
  isClassicSeamWardenActive() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicSelectedBird === 'RAZORBILL' && this.classicEncounter !== null && this.classicEncounter.style === 'SEAM_WARDEN_GAUNTLET' && !this.matchEnded;
  }
  // BirdGame3.java 65137
  finishClassicSeamWardenFromTimeout() {
    if (!this.isClassicSeamWardenActive()) { return; }
    this.match.addToKillFeed("TIME! The remaining Seam Warden seals the Worldseam.");
    this.matchController.triggerMatchEnd(this.firstClassicEnemyWithStocks());
  }
  // BirdGame3.java 65143
  updateRazorbillSeamWarden(player) {
    let warden = this.firstClassicEnemyWithStocks();
    if (warden === null) { return; }
    let cadence = Math.max(104, 154 - this.classicRazorbillWaveIndex * 14);
    if ((this.simTick + 30) % cadence === 0) {
      this.spawnRazorbillPattern(warden, player, this.classicRazorbillWaveIndex, 0.58);
    }
    this.updateClassicSeamShards(player);
  }
  // BirdGame3.java 65156
  updateRazorbillSeamreaver(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null) { return; }
    if (boss.health <= 0.0) {
      this.onClassicStaminaBossDefeated(boss, null);
      return;
    }
    let nextPhase = ClassicScripts.hollowMaestroPhaseForHealth(boss.health, boss.getMaxHealth());
    if (nextPhase > this.classicSeamreaverPhase) {
      let crossed = nextPhase - this.classicSeamreaverPhase;
      this.classicSeamreaverPhase = nextPhase;
      player.heal(12.0 * crossed);
      this.classicSeamreaverAttackTimer = 108;
      this.match.addToKillFeed(this.classicSeamreaverPhase === 1 ? "SECOND DIVISION: diagonal seams awaken. 12% repaired." : "ZERO DIVIDE: every axis is armed. 12% repaired.");
    }
    this.steerRazorbillConstruct(boss, this.classicSeamreaverPhase + 1);
    if (this.classicSeamreaverBurstWindow > 0 && --this.classicSeamreaverBurstWindow === 0) {
      this.classicSeamreaverBurstDamage = 0.0;
    }
    if (this.classicSeamreaverGuardCooldown > 0) { this.classicSeamreaverGuardCooldown--; }
    if (this.classicSeamreaverGuardTimer > 0) {
      this.classicSeamreaverGuardTimer--;
      if (this.classicSeamreaverGuardTimer === ClassicScripts.SEAMREAVER_GUARD_IMPACT_FRAME) {
        let distance = Math.hypot(player.bodyCenterX() - boss.bodyCenterX(), player.bodyCenterY() - boss.bodyCenterY());
        if (distance < 520.0) {
          let dealt = player.receiveExternalDamage(7.0 + this.classicSeamreaverPhase * 2.0);
          player.applyExternalDamageScaledLaunch(Math.sign(player.bodyCenterX() - boss.bodyCenterX()) * 13.0, -8.0, dealt);
        }
      }
    } else { if (--this.classicSeamreaverAttackTimer <= 0) {
      this.classicSeamreaverAttackKind = (this.classicSeamreaverAttackKind + 1) % 3;
      this.classicSeamreaverFlightWaypoint = (this.classicSeamreaverFlightWaypoint + 1) % ClassicScripts.SEAMREAVER_FLIGHT_X.length;
      this.classicSeamreaverTargetX = player.bodyCenterX();
      this.classicSeamreaverTargetY = player.bodyCenterY();
      this.spawnRazorbillPattern(boss, player, this.classicSeamreaverAttackKind, 1.0 + this.classicSeamreaverPhase * 0.16);
      this.classicSeamreaverAttackTimer = Math.max(68, 112 - this.classicSeamreaverPhase * 15);
    } }
    this.updateClassicSeamShards(player);
  }
  // BirdGame3.java 65203
  steerRazorbillConstruct(construct, phase) {
    let waypoint = mod(this.classicEncounter.style === 'SEAMREAVER_BOSS' ? this.classicSeamreaverFlightWaypoint : this.classicRazorbillWaveIndex, ClassicScripts.SEAMREAVER_FLIGHT_X.length);
    let targetX = ClassicScripts.SEAMREAVER_FLIGHT_X[waypoint];
    let targetY = ClassicScripts.SEAMREAVER_FLIGHT_Y[waypoint];
    let maxSpeed = 5.0 + phase * 0.65;
    this.steerRazorbillConstructToward(construct, targetX, targetY, maxSpeed);
  }
  // BirdGame3.java 65213
  steerRazorbillConstructToward(construct, targetX, targetY, maxSpeed) {
    construct.vx += (clamp((targetX - construct.bodyCenterX()) * 0.018, -maxSpeed, maxSpeed) - construct.vx) * 0.2;
    construct.vy += (clamp((targetY - construct.bodyCenterY()) * 0.024, -maxSpeed, maxSpeed) - construct.vy) * 0.24 - 0.75 * 0.78;
    construct.vx = clamp(construct.vx, -maxSpeed, maxSpeed);
    construct.vy = clamp(construct.vy, -maxSpeed, maxSpeed);
  }
  // BirdGame3.java 65223
  spawnRazorbillPattern(source, player, kind, power) {
    let sx = source.bodyCenterX();
    let sy = source.bodyCenterY();
    let count = kind === 2 ? 7 : 5;
    for (let i = 0; i < count; i++) {
      let vx = 0;
      let vy = 0;
      if (kind === 0) {
        vx = Math.sign(player.bodyCenterX() - sx) * (9.5 + i * 0.45) * power;
        vy = (i - (count - 1) / 2.0) * 1.3;
      } else { if (kind === 1) {
        vx = (i - (count - 1) / 2.0) * 1.35;
        vy = Math.sign(player.bodyCenterY() - sy) * (8.5 + i * 0.35) * power;
      } else {
        let angle = -0.85 + i * 1.7 / Math.max(1, count - 1);
        let direction = Math.sign(player.bodyCenterX() - sx);
        vx = Math.cos(angle) * direction * 10.5 * power;
        vy = Math.sin(angle) * 10.5 * power;
      } }
      this.classicSeamShards.push(new ClassicSeamShard(sx, sy, vx, vy, 210, this.classicEncounter.style === 'SEAMREAVER_BOSS' ? this.classicSeamreaverPhase : this.classicRazorbillWaveIndex));
    }
    this.match.sounds.vary(clips.hugewaveClip, 0.34, 1.04 + kind * 0.1, 0.0);
  }
  // BirdGame3.java 65249
  updateClassicSeamShards(player) {
    for (let i = this.classicSeamShards.length - 1; i >= 0; i--) {
      let shard = this.classicSeamShards[i];
      shard.x += shard.vx;
      shard.y += shard.vy;
      shard.life--;
      if (Math.hypot(player.bodyCenterX() - shard.x, player.bodyCenterY() - shard.y) <= player.combatRadius() + 28.0 && this.classicSeamreaverHitCooldown === 0) {
        let bossShard = this.classicEncounter.style === 'SEAMREAVER_BOSS';
        let dealt = player.receiveExternalDamage(bossShard ? 4.5 + shard.phase * 1.1 : 2.0 + shard.phase * 0.4);
        player.applyExternalDamageScaledLaunch(Math.sign(shard.vx) * (bossShard ? 6.0 + shard.phase : 3.3 + shard.phase * 0.4), bossShard ? -4.5 - shard.phase * 0.5 : -2.8 - shard.phase * 0.2, dealt);
        this.classicSeamreaverHitCooldown = 12;
        remove(this.classicSeamShards, i);
      } else { if (shard.life <= 0 || shard.x < -250.0 || shard.x > 6000 + 250.0 || shard.y < -250.0 || shard.y > 3000 + 250.0) {
        remove(this.classicSeamShards, i);
      } }
    }
  }
  // BirdGame3.java 65515
  setupTurkeyClassicRoute(encounter) {
    this.classicTurkeyWaveIndex = 0;
    this.classicTurkeyFeastDecisionActive = false;
    this.classicTurkeyFeastDecisionFrames = 0;
    this.classicTurkeyBlockWasDown = false;
    this.classicTurkeyStuffedFrames = 0;
    this.classicTurkeyFamineFrames = 0;
    this.classicHarvestPlate = null;
    this.classicTurkeyDefenseWaveIndex = 0;
    this.classicTurkeyDefenseHealth = 100;
    this.classicTurkeyDefenseCompleted = false;
    this.classicDevourerMeals = 0;
    this.classicDevourerTrapCooldown = 0;
    this.classicDevourerSuctionPhaseActive = false;
    this.classicDevourerFinalPhaseActive = false;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'TURKEY' || encounter === null) {
      return;
    }
    switch (encounter.style) {
      case 'FEAST_GAUNTLET': {
        this.match.addToKillFeed("FEAST OR FAMINE: touch the plate to heal, or press BLOCK to reject it and gain a battle rush.");
        break;
      }
      case 'HARVEST_DEFENSE': {
        this.match.addToKillFeed("HARVEST WATCH: defend the central feast through all four raider waves.");
        break;
      }
      case 'DEVOURER_BOSS': {
        this.match.addToKillFeed("THE GREAT HUNGER: deny the offerings and lure The Devourer into Turkey's feast traps.");
        break;
      }
      default: {
        {}
        break;
      }
    }
  }
  // BirdGame3.java 65546
  applyTurkeyClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'TURKEY' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) {
      return;
    }
    let player = this.players[0];
    if (player === null || player.health <= 0.0 || !this.playerHasStocksRemaining(0)) { return; }
    if (this.classicTurkeyStuffedFrames > 0) {
      this.classicTurkeyStuffedFrames--;
      player.turkeyStuffedTimer = Math.max(player.turkeyStuffedTimer, 2);
      if (player.shrinkTimer <= 0 && player.titanTimer <= 0) {
        player.resizeKeepingGroundContact(Math.max(player.sizeMultiplier, player.baseSizeMultiplier * 1.12));
      }
      if (this.classicTurkeyStuffedFrames === 0 && player.shrinkTimer <= 0 && player.titanTimer <= 0) {
        player.resizeKeepingGroundContact(player.baseSizeMultiplier);
      }
    }
    if (this.classicTurkeyFamineFrames > 0) {
      this.classicTurkeyFamineFrames--;
      player.powerMultiplier = Math.max(player.powerMultiplier, player.basePowerMultiplier * 1.1);
      player.speedMultiplier = Math.max(player.speedMultiplier, player.baseSpeedMultiplier * 1.16);
    }
    switch (this.classicEncounter.style) {
      case 'FEAST_GAUNTLET': {
        this.updateTurkeyFeastDecision(player);
        break;
      }
      case 'HARVEST_DEFENSE': {
        this.updateTurkeyHarvestDefense(player);
        break;
      }
      case 'DEVOURER_BOSS': {
        this.updateTurkeyDevourerBoss(player);
        break;
      }
      default: {
        {}
        break;
      }
    }
  }
  // BirdGame3.java 65579
  updateTurkeyFeastDecision(player) {
    let blockDown = this.isBlockPressed(0);
    if (!this.classicTurkeyFeastDecisionActive || this.classicHarvestPlate === null) {
      this.classicTurkeyBlockWasDown = blockDown;
      return;
    }
    this.classicTurkeyFeastDecisionFrames--;
    this.classicHarvestPlate.lifeFrames--;
    let dx = player.bodyCenterX() - this.classicHarvestPlate.x;
    let dy = player.bodyCenterY() - this.classicHarvestPlate.y;
    if (dx * dx + dy * dy <= 82.0 * 82.0) {
      this.completeTurkeyFeastChoice(true);
    } else { if (blockDown && !this.classicTurkeyBlockWasDown) {
      this.completeTurkeyFeastChoice(false);
    } else { if (this.classicTurkeyFeastDecisionFrames <= 0 || this.classicHarvestPlate.lifeFrames <= 0) {
      this.completeTurkeyFeastChoice(false);
    } } }
    this.classicTurkeyBlockWasDown = blockDown;
  }
  // BirdGame3.java 65599
  beginTurkeyFeastChoice() {
    let player = this.players[0];
    if (player === null || this.classicTurkeyFeastDecisionActive) { return; }
    let left = this.battlefieldIslandW > 0.0 ? this.battlefieldIslandX + 130.0 : 180.0;
    let right = this.battlefieldIslandW > 0.0 ? this.battlefieldIslandX + this.battlefieldIslandW - 130.0 : 6000 - 180.0;
    let plateX = clamp(player.bodyCenterX() + (player.facingRight ? 150.0 : -150.0), left, right);
    let plateY = player.bodyCenterY();
    this.classicHarvestPlate = new ClassicHarvestPlate(plateX, plateY, true, 210);
    this.classicTurkeyFeastDecisionActive = true;
    this.classicTurkeyFeastDecisionFrames = 210;
    this.classicTurkeyBlockWasDown = this.isBlockPressed(0);
    this.match.addToKillFeed("COURSE CLEARED: touch the plate to FEAST, or press BLOCK for FAMINE RUSH.");
  }
  // BirdGame3.java 65613
  completeTurkeyFeastChoice(feast) {
    let player = this.players[0];
    if (player === null || this.classicEncounter === null || this.classicEncounter.waves === null) { return; }
    if (feast) {
      player.heal(24.0);
      this.classicTurkeyStuffedFrames = 300;
      player.turkeyStuffedTimer = Math.max(player.turkeyStuffedTimer, 300);
      this.classicRunScore += 650;
      this.match.sounds.vary(clips.steamAchievementClip, 0.43, 1.08, 0.015);
      this.match.addToKillFeed("FEAST: 24% recovered. Turkey is heavier and slower for the next course.");
    } else {
      this.classicTurkeyFamineFrames = 360;
      this.classicRunScore += 900;
      this.match.sounds.vary(clips.swingClip, 0.36, 1.36, 0.016);
      this.match.addToKillFeed("FAMINE RUSH: no recovery, but Turkey gains speed and power.");
    }
    this.classicHarvestPlate = null;
    this.classicTurkeyFeastDecisionActive = false;
    this.classicTurkeyWaveIndex++;
    if (this.classicTurkeyWaveIndex < this.classicEncounter.waves.length) {
      this.spawnTurkeyClassicWave(this.classicEncounter.waves[this.classicTurkeyWaveIndex], false);
    }
  }
  // BirdGame3.java 65734
  updateTurkeyHarvestDefense(player) {
    let objectiveX = this.battlefieldSpawnCenterX();
    let objectiveY = this.battlefieldIslandY - 72.0;
    for (let slot = 1; slot < this.activePlayers; slot++) {
      let raider = this.players[slot];
      if (raider === null || !this.playerHasStocksRemaining(slot) || raider.health <= 0.0) { continue; }
      let dx = raider.bodyCenterX() - objectiveX;
      let dy = raider.bodyCenterY() - objectiveY;
      if (Math.abs(dx) > 120.0) {
        raider.vx = clamp(raider.vx - Math.sign(dx) * 0.22, -8.5, 8.5);
        raider.facingRight = dx < 0.0;
      }
      if (dx * dx + dy * dy <= 145.0 * 145.0) {
        this.classicTurkeyDefenseHealth = Math.max(0, this.classicTurkeyDefenseHealth - 15);
        this.scores[slot] = 0;
        raider.retireFromStockMatch();
        this.shakeIntensity = Math.max(this.shakeIntensity, 6.0);
        this.match.addToKillFeed("A raider reached the feast! Harvest integrity " + this.classicTurkeyDefenseHealth + "%.");
      }
    }
    if (this.classicTurkeyDefenseHealth <= 0) {
      this.match.addToKillFeed("THE HARVEST FELL. The bonus ends, but the Classic route continues.");
      this.matchController.triggerMatchEnd(this.firstClassicEnemyWithStocks());
      return;
    }
    let waveCleared = !this.classicEnemyTeamHasStocks();
    let waveCount = this.classicEncounter.waves === null ? 0 : this.classicEncounter.waves.length;
    if (waveCleared && this.classicTurkeyDefenseWaveIndex + 1 < waveCount && this.simTick >= (this.classicTurkeyDefenseWaveIndex + 1) * 720) {
      this.classicTurkeyDefenseWaveIndex++;
      this.spawnTurkeyClassicWave(this.classicEncounter.waves[this.classicTurkeyDefenseWaveIndex], true);
    } else { if (waveCleared && waveCount > 0 && this.classicTurkeyDefenseWaveIndex >= waveCount - 1) {
      this.completeTurkeyHarvestDefense(player);
    } else { if (this.matchTimer <= 1) {
      this.completeTurkeyHarvestDefense(player);
    } } }
  }
  // BirdGame3.java 65774
  completeTurkeyHarvestDefense(player) {
    if (this.classicTurkeyDefenseCompleted || this.matchEnded) { return; }
    this.classicTurkeyDefenseCompleted = true;
    this.classicBonusCoins += 75;
    this.classicRunScore += 5000 + this.classicTurkeyDefenseHealth * 25;
    this.match.sounds.vary(clips.steamAchievementClip, 0.55, 1.18, 0.015);
    this.match.addToKillFeed("HARVEST SECURED! Bird Coins +75.");
    this.matchController.triggerMatchEnd(player);
  }
  // BirdGame3.java 65784
  updateTurkeyDevourerBoss(player) {
    let devourer = null;
    for (let slot = 1; slot < this.activePlayers; slot++) {
      let candidate = this.players[slot];
      if (candidate !== null && candidate.type === 'PELICAN' && this.getEffectiveTeam(slot) === 2 && this.playerHasStocksRemaining(slot)) {
        devourer = candidate;
        break;
      }
    }
    if (devourer === null) { return; }
    let stocks = this.matchScoreForPlayer(devourer.playerIndex);
    if (this.classicDevourerTrapCooldown > 0) { this.classicDevourerTrapCooldown--; }
    if (stocks <= 2 && !this.classicDevourerSuctionPhaseActive) {
      this.classicDevourerSuctionPhaseActive = true;
      this.match.addToKillFeed("THE DEVOURER PHASE II: the feast hall bends toward its hunger.");
    }
    if (stocks <= 1 && !this.classicDevourerFinalPhaseActive) {
      this.classicDevourerFinalPhaseActive = true;
      this.classicHarvestPlate = null;
      if (this.classicHarvestWestTable !== null) { remove(this.platforms, this.classicHarvestWestTable); }
      if (this.classicHarvestEastTable !== null) { remove(this.platforms, this.classicHarvestEastTable); }
      this.updateDevourerScale(devourer);
      this.match.addToKillFeed("FAMINE PHASE: the outer table collapses. The Devourer is faster, but lighter.");
      this.shakeIntensity = Math.max(this.shakeIntensity, 20.0);
      this.match.sounds.vary(clips.hugewaveClip, 0.72, 0.7, 0.014);
    }
    if (!this.classicDevourerFinalPhaseActive && this.classicHarvestPlate === null && this.simTick > 0 && this.simTick % 330 === 45) {
      let offeringX = [1420.0, 3000.0, 4580.0];
      let index = Math.trunc(((this.simTick / 330) % offeringX.length));
      this.classicHarvestPlate = new ClassicHarvestPlate(offeringX[index], this.battlefieldIslandY - 88.0, false, 300);
      this.match.addToKillFeed("AN OFFERING APPEARS: reach it before The Devourer feeds.");
    }
    if (this.classicHarvestPlate !== null && !this.classicHarvestPlate.waveChoice) {
      this.classicHarvestPlate.lifeFrames--;
      let pdx = player.bodyCenterX() - this.classicHarvestPlate.x;
      let pdy = player.bodyCenterY() - this.classicHarvestPlate.y;
      let bdx = devourer.bodyCenterX() - this.classicHarvestPlate.x;
      let bdy = devourer.bodyCenterY() - this.classicHarvestPlate.y;
      devourer.vx = clamp(devourer.vx + Math.sign(-bdx) * 0.16, -10.5, 10.5);
      if (pdx * pdx + pdy * pdy <= 78.0 * 78.0) {
        player.heal(10.0);
        this.classicRunScore += 450;
        this.classicHarvestPlate = null;
        this.match.addToKillFeed("OFFERING DENIED: Turkey recovers 10%.");
      } else { if (bdx * bdx + bdy * bdy <= 104.0 * 104.0) {
        this.classicDevourerMeals = Math.min(4, this.classicDevourerMeals + 1);
        devourer.heal(14.0);
        this.updateDevourerScale(devourer);
        this.classicHarvestPlate = null;
        this.match.addToKillFeed("THE DEVOURER FEEDS: size and launch resistance increased.");
      } else { if (this.classicHarvestPlate.lifeFrames <= 0) {
        this.classicHarvestPlate = null;
      } } }
    }
    if (this.classicDevourerSuctionPhaseActive) {
      let suctionFrame = Math.trunc((this.simTick % 270));
      if (suctionFrame >= 82 && suctionFrame <= 128) {
        let dx = devourer.bodyCenterX() - player.bodyCenterX();
        let dy = devourer.bodyCenterY() - player.bodyCenterY();
        let strength = this.classicDevourerFinalPhaseActive ? 0.34 : 0.24;
        player.vx = clamp(player.vx + Math.sign(dx) * strength, -17.0, 17.0);
        player.vy = clamp(player.vy + Math.sign(dy) * strength * 0.35, -16.0, 16.0);
      }
    }
    if (this.classicDevourerTrapCooldown <= 0 && !(player.turkeyFeastTraps.length === 0)) {
      let triggered = null;
      for (let trap of player.turkeyFeastTraps) {
        let dx = devourer.bodyCenterX() - trap.x;
        let dy = devourer.bodyBottomY() - trap.y;
        if (dx * dx + dy * dy <= 132.0 * 132.0) {
          triggered = trap;
          break;
        }
      }
      if (triggered !== null) {
        remove(player.turkeyFeastTraps, triggered);
        this.classicDevourerTrapCooldown = 150;
        this.classicDevourerMeals = Math.max(0, this.classicDevourerMeals - 1);
        devourer.applyStun(48.0);
        devourer.vx *= 0.28;
        devourer.vy = Math.min(devourer.vy, -3.5);
        this.updateDevourerScale(devourer);
        this.classicRunScore += 1100;
        this.match.addToKillFeed("FEAST TRAP: The Devourer is stuffed, stunned, and stripped of one meal.");
      }
    }
    if (this.classicDevourerFinalPhaseActive) {
      devourer.powerMultiplier = Math.max(devourer.powerMultiplier, devourer.basePowerMultiplier * 1.08);
      devourer.speedMultiplier = Math.max(devourer.speedMultiplier, devourer.baseSpeedMultiplier * 1.08);
      if (devourer.attackCooldown > 0) { devourer.attackCooldown = Math.min(devourer.attackCooldown, 9); }
      if (devourer.specialCooldown > 0) { devourer.specialCooldown = Math.min(devourer.specialCooldown, 105); }
    }
  }
  // BirdGame3.java 65886
  updateDevourerScale(devourer) {
    if (devourer === null) { return; }
    let difficultyPower = 1.0 + (this.classicDifficulty - ClassicScripts.CLASSIC_STARTING_DIFFICULTY) * 0.015;
    let size = this.classicDevourerFinalPhaseActive ? 1.34 : 1.38 + this.classicDevourerMeals * 0.07;
    let power = (this.classicDevourerFinalPhaseActive ? 1.06 : 0.98 + this.classicDevourerMeals * 0.025) * difficultyPower;
    let speed = this.classicDevourerFinalPhaseActive ? 1.12 : 1.02;
    let health = devourer.health;
    devourer.setBaseMultipliers(size, power, speed);
    devourer.health = health;
  }
  // BirdGame3.java 65898
  drawClassicTurkeyRouteFeatures(g) {
    if (!this.classicModeActive || this.classicSelectedBird !== 'TURKEY' || this.classicEncounter === null) { return; }
    g.save();
    if (this.classicHarvestPlate !== null) {
      let pulse = 0.86 + 0.08 * Math.sin(this.simTick * 0.12);
      let radius = 64.0 * pulse;
      g.setFill(Color.web("#160F0B", 0.82));
      g.fillOval(this.classicHarvestPlate.x - radius, this.classicHarvestPlate.y - radius, radius * 2.0, radius * 2.0);
      g.setStroke(Color.web(this.classicHarvestPlate.waveChoice ? "#FFE082" : "#FFB74D", 0.96));
      g.setLineWidth(8.0);
      g.strokeOval(this.classicHarvestPlate.x - radius, this.classicHarvestPlate.y - radius, radius * 2.0, radius * 2.0);
      g.setFill(Color.web("#D39A45"));
      g.fillOval(this.classicHarvestPlate.x - 42, this.classicHarvestPlate.y - 17, 84, 34);
      g.setFill(Color.web("#F7E0A3"));
      g.fillOval(this.classicHarvestPlate.x - 24, this.classicHarvestPlate.y - 25, 48, 34);
      g.setTextAlign('CENTER');
      g.setFont(Font.font("Arial Black", 'BOLD', 24));
      g.setFill(Color.WHITE);
      g.fillText(this.classicHarvestPlate.waveChoice ? "FEAST" : "OFFERING", this.classicHarvestPlate.x, this.classicHarvestPlate.y - 86);
      if (this.classicHarvestPlate.waveChoice) {
        g.setFont(Font.font("Consolas", 'BOLD', 18));
        g.setFill(Color.web("#FFD166"));
        g.fillText("TOUCH TO EAT  |  BLOCK FOR FAMINE", this.classicHarvestPlate.x, this.classicHarvestPlate.y + 102);
      }
    }
    if (this.classicEncounter.style === 'HARVEST_DEFENSE') {
      let x = this.battlefieldSpawnCenterX();
      let y = this.battlefieldIslandY - 72.0;
      g.setFill(Color.web("#2A1510", 0.9));
      g.fillRoundRect(x - 150, y - 90, 300, 96, 30, 30);
      g.setStroke(Color.web("#FFD166"));
      g.setLineWidth(8.0);
      g.strokeRoundRect(x - 150, y - 90, 300, 96, 30, 30);
      g.setFill(Color.web("#F4D06F"));
      g.fillOval(x - 72, y - 75, 144, 54);
      g.setFill(Color.web("#17120F"));
      g.fillRoundRect(x - 168, y + 18, 336, 34, 14, 14);
      g.setFill(Color.web(this.classicTurkeyDefenseHealth > 45 ? "#66BB6A" : "#EF5350"));
      g.fillRoundRect(x - 162, y + 24, 324 * this.classicTurkeyDefenseHealth / 100.0, 22, 10, 10);
      g.setTextAlign('CENTER');
      g.setFont(Font.font("Arial Black", 'BOLD', 22));
      g.setFill(Color.WHITE);
      g.fillText("HARVEST " + this.classicTurkeyDefenseHealth + "%", x, y + 82);
    }
    if (this.classicEncounter.style === 'DEVOURER_BOSS') {
      let devourer = this.firstClassicEnemyWithStocks();
      if (devourer !== null) {
        let aura = 130.0 + this.classicDevourerMeals * 22.0;
        g.setStroke(Color.web("#FFB74D", 0.28));
        g.setLineWidth(10.0);
        g.strokeOval(devourer.bodyCenterX() - aura, devourer.bodyCenterY() - aura, aura * 2.0, aura * 2.0);
        if (this.classicDevourerSuctionPhaseActive) {
          let suctionFrame = Math.trunc((this.simTick % 270));
          if (suctionFrame >= 72 && suctionFrame <= 138) {
            for (let ring = 0; ring < 3; ring++) {
              let r = 190.0 + ring * 95.0 - (suctionFrame - 72) * 1.7;
              if (r <= 35.0) { continue; }
              g.setStroke(Color.web("#FFE0B2", 0.3));
              g.setLineWidth(7.0);
              g.strokeOval(devourer.bodyCenterX() - r, devourer.bodyCenterY() - r, r * 2.0, r * 2.0);
            }
          }
        }
      }
    }
    g.restore();
  }
  // BirdGame3.java 65974
  setupRoosterClassicRoute(encounter) {
    Arrays.fill(this.classicRoosterRecruitClaims, false);
    this.classicRoosterMoraleAwardedThisEncounter = false;
    this.classicRoosterCages.splice(0);
    this.classicDawnBells.splice(0);
    this.classicRoosterCagesRescued = 0;
    this.classicRoosterHunterCaptures = 0;
    this.classicRoosterMusterStep = 0;
    this.classicRoosterMusterCompleted = false;
    this.classicRoosterReviveUsed = false;
    this.classicBroodbreakerCapturePhaseActive = false;
    this.classicBroodbreakerCaptureCountdown = 0;
    this.classicBroodbreakerCaptureResolved = false;
    this.classicBroodbreakerFinalPhaseActive = false;
    this.classicBroodbreakerEclipseBroken = false;
    if (!this.classicModeActive || this.bossRushModeActive || this.ashfallTrialModeActive || this.classicSelectedBird !== 'ROOSTER' || encounter === null) {
      return;
    }
    let player = this.players[0];
    if (player === null) { return; }
    let startingChicks = (() => { switch (encounter.style) {
      case 'BROOD_RECRUITMENT': case 'DAWN_MUSTER': {
        return 1;
      }
      case 'BROOD_RESCUE': {
        return 2;
      }
      default: {
        return Bird.ROOSTER_STARTING_CHICKS;
      }
    } })();
    this.seedRoosterRouteFollowers(player, startingChicks);
    if (encounter.style === 'BROOD_RESCUE') {
      this.classicRoosterCages.push(new ClassicBroodCage(1260, 2400 - 250, 3, false, 0));
      this.classicRoosterCages.push(new ClassicBroodCage(3000, 2400 - 520, 3, false, 1));
      this.classicRoosterCages.push(new ClassicBroodCage(4740, 2400 - 250, 3, false, 2));
      this.match.addToKillFeed("BROOD RESCUE: normal attacks or thrown chicks break the three Crown cages.");
    } else { if (encounter.style === 'DAWN_MUSTER') {
      this.match.addToKillFeed("GREAT MUSTER: follow the gold marker and complete CALL, TOSS, LIFT, then RECALL.");
    } else { if (encounter.style === 'BROOD_HUNT') {
      this.match.addToKillFeed("CARRION HUNT: Vulture grows stronger each time a veteran chick falls.");
    } else { if (encounter.style === 'NIGHT_COMMAND') {
      this.match.addToKillFeed("PARLIAMENT BLACKOUT: the brood's gold command glow marks the safe lanes.");
    } else { if (encounter.style === 'BROODBREAKER_BOSS') {
      this.match.addToKillFeed("FALSE DAWN: recall before the capture, break every cage, then toss chicks into the bells.");
    } } } } }
  }
  // BirdGame3.java 66018
  seedRoosterRouteFollowers(player, count) {
    if (player === null) { return; }
    removeIf(this.chickMinions, (chick) => chick.owner === player);
    player.roosterInitialChicksSpawned = true;
    for (let i = 0; i < clamp(count, 0, Bird.ROOSTER_MAX_CHICKS); i++) {
      RoosterSpecials.spawnFollower(player, i % Bird.ROOSTER_STARTING_CHICKS, false, i);
    }
  }
  // BirdGame3.java 66027
  applyRoosterClassicRuntimeEffects() {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'ROOSTER' || this.bossRushModeActive || this.ashfallTrialModeActive || this.matchEnded) {
      return;
    }
    let player = this.players[0];
    if (player === null || player.health <= 0.0 || !this.playerHasStocksRemaining(0)) { return; }
    this.applyRoosterMoraleToFollowers(player);
    this.updateClassicRoosterCages(player);
    switch (this.classicEncounter.style) {
      case 'BROOD_RECRUITMENT': {
        this.updateRoosterRecruitment(player);
        break;
      }
      case 'BROOD_HUNT': {
        this.updateRoosterHunter(player);
        break;
      }
      case 'DAWN_MUSTER': {
        this.updateRoosterGreatMuster(player);
        break;
      }
      case 'BROODBREAKER_BOSS': {
        this.updateRoosterBroodbreaker(player);
        break;
      }
      default: {
        {}
        break;
      }
    }
  }
  // BirdGame3.java 66047
  applyRoosterMoraleToFollowers(player) {
    for (let chick of this.chickMinions) {
      if (chick.owner !== player || chick.roosterSwarm || chick.life <= 0) { continue; }
      chick.maxAge = Math.max(chick.maxAge, this.classicEncounter.timerFrames + 600);
      while (chick.classicMoraleApplied < this.classicRoosterMorale) {
        chick.classicMoraleApplied++;
        if (chick.classicMoraleApplied === 1) {
          chick.speed *= 1.14;
          chick.accel *= 1.1;
        } else { if (chick.classicMoraleApplied === 2) {
          chick.maxLife += 2;
          chick.life += 2;
          chick.knockbackTakenMultiplier = 0.72;
        } }
      }
    }
  }
  // BirdGame3.java 66067
  ownedClassicRoosterChicks(player) {
    let count = 0;
    for (let chick of this.chickMinions) {
      if (chick.owner === player && !chick.roosterSwarm && chick.life > 0) { count++; }
    }
    return count;
  }
  // BirdGame3.java 66075
  updateRoosterRecruitment(player) {
    for (let slot = 1; slot < this.activePlayers; slot++) {
      if (this.classicRoosterRecruitClaims[slot] || this.players[slot] === null || this.playerHasStocksRemaining(slot)) { continue; }
      this.classicRoosterRecruitClaims[slot] = true;
      if (this.ownedClassicRoosterChicks(player) < Bird.ROOSTER_MAX_CHICKS) {
        RoosterSpecials.spawnFollower(player, RoosterSpecials.nextVariant(player), false, this.ownedClassicRoosterChicks(player));
        this.match.addToKillFeed("THE FIRST CALL: a veteran chick has answered the hatch signal.");
        this.match.sounds.vary(clips.steamAchievementClip, 0.34, 1.28, 0.015);
      }
      this.classicRunScore += 500;
    }
  }
  // BirdGame3.java 66089
  updateClassicRoosterCages(player) {
    if ((this.classicRoosterCages.length === 0)) { return; }
    let iterator = iter(this.classicRoosterCages);
    while (iterator.hasNext()) {
      let cage = iterator.next();
      if (cage.hitCooldown > 0) { cage.hitCooldown--; }
      let hit = false;
      let pdx = player.bodyCenterX() - cage.x;
      let pdy = player.bodyCenterY() - cage.y;
      if (cage.hitCooldown <= 0 && pdx * pdx + pdy * pdy <= 145.0 * 145.0 && player.attackAnimationTimer > 0) {
        cage.health--;
        cage.hitCooldown = 16;
        hit = true;
      }
      for (let chick of this.chickMinions) {
        if (chick.owner !== player || chick.thrownFrames <= 0 || chick.life <= 0) { continue; }
        let dx = chick.x + chick.width * 0.5 - cage.x;
        let dy = chick.y + chick.height * 0.5 - cage.y;
        if (dx * dx + dy * dy <= 125.0 * 125.0) {
          cage.health = 0;
          chick.followingOwner = true;
          chick.target = null;
          hit = true;
          break;
        }
      }
      if (hit) {
        this.shakeIntensity = Math.max(this.shakeIntensity, 4.0);
        this.match.sounds.vary(clips.swingClip, 0.3, cage.shadow ? 0.78 : 1.02, 0.012);
      }
      if (cage.health > 0) { continue; }
      iterator.remove();
      this.classicRoosterCagesRescued++;
      if (this.ownedClassicRoosterChicks(player) < Bird.ROOSTER_MAX_CHICKS) {
        let variant = cage.capturedVariant >= 0 ? cage.capturedVariant : RoosterSpecials.nextVariant(player);
        RoosterSpecials.spawnFollower(player, variant, false, this.ownedClassicRoosterChicks(player));
      }
      this.classicRunScore += cage.shadow ? 1100 : 750;
      this.match.addToKillFeed(cage.shadow ? "SHADOW CAGE BROKEN: a veteran returns to formation." : "BROOD CAGE OPEN: one more chick joins the command line.");
      if (this.classicEncounter.style === 'BROOD_RESCUE' && this.classicRoosterCagesRescued >= 3) {
        this.awardRoosterMoraleCrest("ALL THREE BROOD CAGES OPEN");
      }
    }
  }
  // BirdGame3.java 66138
  awardRoosterMoraleCrest(reason) {
    if (this.classicRoosterMorale >= 3 || this.classicRoosterMoraleAwardedThisEncounter) { return; }
    this.classicRoosterMorale++;
    this.classicRoosterMoraleAwardedThisEncounter = true;
    this.classicBonusCoins += 20;
    this.classicRunScore += 1750;
    this.match.sounds.vary(clips.steamAchievementClip, 0.52, 1.12 + this.classicRoosterMorale * 0.1, 0.014);
    this.match.addToKillFeed("BROOD MORALE " + this.classicRoosterMorale + "/3: " + reason + ". Bird Coins +20.");
  }
  // BirdGame3.java 66148
  updateRoosterHunter(player) {
    let hunter = this.firstClassicEnemyWithStocks();
    if (hunter === null) { return; }
    let closest = null;
    let best = Number.MAX_VALUE;
    for (let chick of this.chickMinions) {
      if (chick.owner !== player || chick.roosterSwarm || chick.life <= 0) { continue; }
      let dx = chick.x + chick.width * 0.5 - hunter.bodyCenterX();
      let dy = chick.y + chick.height * 0.5 - hunter.bodyCenterY();
      let distance = dx * dx + dy * dy;
      if (distance < best) {
        best = distance;
        closest = chick;
      }
    }
    if (closest !== null && this.simTick % 180 >= 40 && this.simTick % 180 <= 120) {
      let dx = closest.x + closest.width * 0.5 - hunter.bodyCenterX();
      hunter.vx = clamp(hunter.vx + Math.sign(dx) * 0.18, -9.5, 9.5);
      hunter.facingRight = dx > 0.0;
    }
    let health = hunter.health;
    let difficultyPower = 1.0 + (this.classicDifficulty - ClassicScripts.CLASSIC_STARTING_DIFFICULTY) * 0.015;
    hunter.setBaseMultipliers(1.02 + this.classicRoosterHunterCaptures * 0.05, (0.46 + this.classicRoosterHunterCaptures * 0.03) * difficultyPower, 0.94 + this.classicRoosterHunterCaptures * 0.025);
    hunter.health = health;
  }
  // BirdGame3.java 66176
  rescueClassicRoosterChick(chick) {
    if (!this.classicModeActive || this.classicSelectedBird !== 'ROOSTER' || this.classicEncounter === null || chick === null || chick.owner !== this.players[0] || chick.roosterSwarm) {
      return false;
    }
    if (this.classicRoosterMorale >= 3 && !this.classicRoosterReviveUsed) {
      this.classicRoosterReviveUsed = true;
      chick.life = Math.max(1, chick.maxLife);
      chick.followingOwner = true;
      chick.target = null;
      chick.thrownFrames = 0;
      chick.x = this.players[0].bodyCenterX() - chick.width * 0.5;
      chick.y = this.players[0].bodyBottomY() - chick.height - 12.0;
      chick.vx = 0.0;
      chick.vy = -5.0;
      chick.commandFlashFrames = 52;
      this.match.addToKillFeed("DAWN GUARD: one defeated veteran immediately returned to formation.");
      return true;
    }
    if (this.classicEncounter.style === 'BROOD_HUNT') {
      this.classicRoosterHunterCaptures = Math.min(5, this.classicRoosterHunterCaptures + 1);
      this.match.addToKillFeed("THE HUNTER CLAIMS A CHICK: carrion power rises to " + this.classicRoosterHunterCaptures + ".");
    }
    return false;
  }
  // BirdGame3.java 66203
  updateRoosterGreatMuster(player) {
    let markers = this.roosterMusterMarkers();
    let step = clamp(this.classicRoosterMusterStep, 0, markers.length - 1);
    let x = markers[step][0];
    let y = markers[step][1];
    let complete = false;
    if (step === 0) {
      let dx = player.bodyCenterX() - x;
      let dy = player.bodyCenterY() - y;
      complete = dx * dx + dy * dy <= 240.0 * 240.0 && player.roosterNeutralReuseTimer > 0 && this.ownedClassicRoosterChicks(player) >= 2;
    } else { if (step === 1) {
      for (let chick of this.chickMinions) {
        if (chick.owner !== player || chick.thrownFrames <= 0) { continue; }
        let dx = chick.x + chick.width * 0.5 - x;
        let dy = chick.y + chick.height * 0.5 - y;
        if (dx * dx + dy * dy <= 170.0 * 170.0) {
          complete = true;
          break;
        }
      }
    } else { if (step === 2) {
      let dx = player.bodyCenterX() - x;
      complete = player.roosterCommandFxKind === 3 && player.roosterCommandFxTimer > 0 && Math.abs(dx) <= 300.0 && player.bodyCenterY() <= y + 180.0;
    } else {
      let dx = player.bodyCenterX() - x;
      let dy = player.bodyCenterY() - y;
      let formation = this.ownedClassicRoosterChicks(player) >= 2;
      for (let chick of this.chickMinions) {
        if (chick.owner === player && !chick.roosterSwarm && chick.life > 0 && !chick.followingOwner) {
          formation = false;
        }
      }
      complete = dx * dx + dy * dy <= 260.0 * 260.0 && player.roosterDownReuseTimer > 0 && formation;
    } } }
    if (!complete) { return; }
    this.classicRoosterMusterStep++;
    this.classicRunScore += 1000;
    this.match.sounds.playClassicNectarRingSfx(this.classicRoosterMusterStep, 4);
    this.match.addToKillFeed("COMMAND " + this.classicRoosterMusterStep + "/4 COMPLETE: " + (() => { switch (step) {
      case 0: {
        return "CALL";
      }
      case 1: {
        return "TOSS";
      }
      case 2: {
        return "LIFT";
      }
      default: {
        return "RECALL";
      }
    } })());
    if (this.classicRoosterMusterStep === 3) {
      for (let i = 0; i < this.chickMinions.length; i++) {
        let chick = this.chickMinions[i];
        if (chick.owner !== player || chick.roosterSwarm) { continue; }
        chick.followingOwner = false;
        chick.target = null;
        chick.x = 4150.0 + i * 520.0;
        chick.y = 2400 - 720.0 - (i % 2) * 180.0;
        chick.vx = i % 2 === 0 ? -2.5 : 2.5;
        chick.vy = -3.0;
      }
    }
    if (this.classicRoosterMusterStep >= 4) {
      this.classicRoosterMusterCompleted = true;
      this.awardRoosterMoraleCrest("THE GREAT MUSTER COMPLETE");
      this.classicBonusCoins += 75;
      this.classicRunScore += 5000;
      this.match.addToKillFeed("GREAT MUSTER COMPLETE! Bird Coins +75.");
      this.matchController.triggerMatchEnd(player);
    }
  }
  // BirdGame3.java 66269
  roosterMusterMarkers() {
    return [[1060.0, 2400 - 540.0], [2120.0, 2400 - 700.0], [3000.0, 2400 - 1300.0], [4860.0, 2400 - 540.0]];
  }
  // BirdGame3.java 66285
  updateRoosterBroodbreaker(player) {
    let boss = this.firstClassicEnemyWithStocks();
    if (boss === null || boss.type !== 'RAVEN') { return; }
    let stocks = this.matchScoreForPlayer(boss.playerIndex);
    let shockFrame = Math.trunc((this.simTick % 300));
    if (shockFrame === 84) {
      let center = boss.bodyCenterX();
      for (let chick of this.chickMinions) {
        if (chick.owner !== player || chick.roosterSwarm) { continue; }
        let direction = Math.sign(chick.x + chick.width * 0.5 - center);
        if (direction === 0.0) { direction = 1.0; }
        chick.vx += direction * 8.5;
        chick.vy = Math.min(chick.vy, -6.0);
        chick.followingOwner = false;
        chick.target = null;
      }
      this.match.addToKillFeed("BROODBREAKER SHOCKWAVE: the formation scatters.");
      this.shakeIntensity = Math.max(this.shakeIntensity, 9.0);
    }
    if (stocks <= 2 && !this.classicBroodbreakerCapturePhaseActive) {
      this.classicBroodbreakerCapturePhaseActive = true;
      this.classicBroodbreakerCaptureCountdown = 90;
      boss.setTrailerSmashDamagePercent(55.0);
      this.match.addToKillFeed("SHADOW CAPTURE: use BROOD RECALL before the command ring closes!");
    }
    if (this.classicBroodbreakerCapturePhaseActive && !this.classicBroodbreakerCaptureResolved) {
      if (player.roosterDownReuseTimer > 0) {
        this.classicBroodbreakerCaptureResolved = true;
        this.classicRunScore += 1500;
        this.match.addToKillFeed("PERFECT RECALL: the brood escaped the shadow cages.");
      } else { if (--this.classicBroodbreakerCaptureCountdown <= 0) {
        this.captureRoosterChicksForBroodbreaker(player);
        this.classicBroodbreakerCaptureResolved = true;
      } }
    }
    if (stocks <= 1 && !this.classicBroodbreakerFinalPhaseActive) {
      this.classicBroodbreakerFinalPhaseActive = true;
      boss.setTrailerSmashDamagePercent(58.0);
      this.classicDawnBells.splice(0);
      this.classicDawnBells.push(new ClassicDawnBell(1520, 2400 - 760));
      this.classicDawnBells.push(new ClassicDawnBell(3000, 2400 - 1140));
      this.classicDawnBells.push(new ClassicDawnBell(4480, 2400 - 760));
      this.match.addToKillFeed("FINAL ECLIPSE: toss chicks through all three dawn bells.");
    }
    if (this.classicBroodbreakerFinalPhaseActive && !this.classicBroodbreakerEclipseBroken) {
      for (let bell of this.classicDawnBells) {
        if (bell.lit) { continue; }
        for (let chick of this.chickMinions) {
          if (chick.owner !== player || chick.thrownFrames <= 0 || chick.life <= 0) { continue; }
          let dx = chick.x + chick.width * 0.5 - bell.x;
          let dy = chick.y + chick.height * 0.5 - bell.y;
          if (dx * dx + dy * dy <= 165.0 * 165.0) {
            bell.lit = true;
            chick.followingOwner = true;
            chick.target = null;
            this.classicRunScore += 1250;
            this.match.sounds.vary(clips.steamAchievementClip, 0.56, 0.92 + this.litDawnBellCount() * 0.18, 0.012);
            this.match.addToKillFeed("DAWN BELL " + this.litDawnBellCount() + "/3 RUNG.");
            break;
          }
        }
      }
      if (this.litDawnBellCount() >= 3) {
        this.classicBroodbreakerEclipseBroken = true;
        boss.applyStun(42.0);
        this.match.addToKillFeed("THE ECLIPSE BREAKS: the Broodbreaker has lost its armor.");
      }
    }
    this.updateBroodbreakerScale(boss);
  }
  // BirdGame3.java 66359
  captureRoosterChicksForBroodbreaker(player) {
    let captured = 0;
    let iterator = iter(this.chickMinions);
    while (iterator.hasNext() && captured < 2) {
      let chick = iterator.next();
      if (chick.owner !== player || chick.roosterSwarm || chick.life <= 0) { continue; }
      let variant = chick.variant;
      iterator.remove();
      let x = captured === 0 ? 2080.0 : 3920.0;
      this.classicRoosterCages.push(new ClassicBroodCage(x, 2400 - 430.0, 2, true, variant));
      captured++;
    }
    if (captured > 0) {
      this.match.addToKillFeed("SHADOW CAGES CLOSED: break " + captured + " cage" + (captured === 1 ? "" : "s") + ".");
    }
  }
  // BirdGame3.java 66376
  litDawnBellCount() {
    let count = 0;
    for (let bell of this.classicDawnBells) { if (bell.lit) { count++; } }
    return count;
  }
  // BirdGame3.java 66382
  updateBroodbreakerScale(boss) {
    if (boss === null) { return; }
    let shadowCages = 0;
    for (let cage of this.classicRoosterCages) { if (cage.shadow) { shadowCages++; } }
    let difficultyPower = 1.0 + (this.classicDifficulty - ClassicScripts.CLASSIC_STARTING_DIFFICULTY) * 0.015;
    let size = this.classicBroodbreakerEclipseBroken ? 1.16 : (this.classicBroodbreakerFinalPhaseActive ? 1.28 : 1.18 + shadowCages * 0.06);
    let power = (this.classicBroodbreakerFinalPhaseActive && !this.classicBroodbreakerEclipseBroken ? 0.66 : 0.56) * difficultyPower;
    let speed = this.classicBroodbreakerFinalPhaseActive ? 1.02 : 0.98;
    let health = boss.health;
    boss.setBaseMultipliers(size, power, speed);
    boss.health = health;
  }
  // BirdGame3.java 66397
  drawClassicRoosterRouteFeatures(g) {
    if (!this.classicModeActive || this.classicSelectedBird !== 'ROOSTER' || this.classicEncounter === null) { return; }
    g.save();
    if (this.classicEncounter.style === 'NIGHT_COMMAND') {
      let blackoutFrame = Math.trunc((this.simTick % 360));
      if (blackoutFrame >= 110 && blackoutFrame <= 240) {
        g.setFill(Color.web("#02030A", 0.7));
        g.fillRect(0, 0, 6000, 3000);
        for (let chick of this.chickMinions) {
          if (chick.owner !== this.players[0] || chick.roosterSwarm || chick.life <= 0) { continue; }
          let cx = chick.x + chick.width * 0.5;
          let cy = chick.y + chick.height * 0.5;
          g.setFill(Color.web("#FFE082", 0.2));
          g.fillOval(cx - 145, cy - 145, 290, 290);
          g.setStroke(Color.web("#FFF0A8", 0.72));
          g.setLineWidth(5.0);
          g.strokeOval(cx - 62, cy - 62, 124, 124);
        }
      }
    }
    for (let cage of this.classicRoosterCages) {
      let bars = cage.shadow ? Color.web("#9B59B6") : Color.web("#B0BEC5");
      g.setFill(Color.web(cage.shadow ? "#120A1B" : "#20242C", 0.88));
      g.fillRoundRect(cage.x - 74, cage.y - 72, 148, 144, 18, 18);
      g.setStroke(bars);
      g.setLineWidth(8.0);
      g.strokeRoundRect(cage.x - 74, cage.y - 72, 148, 144, 18, 18);
      for (let bar = -2; bar <= 2; bar++) { g.strokeLine(cage.x + bar * 25, cage.y - 66, cage.x + bar * 25, cage.y + 66); }
      g.setTextAlign('CENTER');
      g.setFont(Font.font("Arial Black", 'BOLD', 19));
      g.setFill(Color.WHITE);
      g.fillText((cage.shadow ? "SHADOW " : "") + "CAGE " + cage.health, cage.x, cage.y - 94);
    }
    if (this.classicEncounter.style === 'DAWN_MUSTER' && !this.classicRoosterMusterCompleted) {
      let markers = this.roosterMusterMarkers();
      let step = clamp(this.classicRoosterMusterStep, 0, 3);
      let labels = ["CALL", "TOSS", "LIFT", "RECALL"];
      let x = markers[step][0];
      let y = markers[step][1];
      let pulse = 74.0 + Math.sin(this.simTick * 0.12) * 10.0;
      g.setStroke(Color.web("#FFF176", 0.95));
      g.setLineWidth(10.0);
      g.strokeOval(x - pulse, y - pulse, pulse * 2.0, pulse * 2.0);
      g.setFill(Color.web("#3A2410", 0.82));
      g.fillRoundRect(x - 90, y - 128, 180, 42, 18, 18);
      g.setFill(Color.WHITE);
      g.setFont(Font.font("Arial Black", 'BOLD', 24));
      g.setTextAlign('CENTER');
      g.fillText(labels[step], x, y - 98);
    }
    for (let bell of this.classicDawnBells) {
      g.setStroke(Color.web(bell.lit ? "#FFF59D" : "#7B5A36", bell.lit ? 0.98 : 0.76));
      g.setLineWidth(bell.lit ? 13.0 : 8.0);
      g.strokeOval(bell.x - 88, bell.y - 110, 176, 220);
      g.setFill(Color.web(bell.lit ? "#FFD54F" : "#4A3741", 0.78));
      g.fillOval(bell.x - 60, bell.y - 82, 120, 164);
    }
    g.restore();
  }
  // BirdGame3.java 66467
  isClassicNectarDashActive() {
    return this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'NECTAR_DASH';
  }
  // BirdGame3.java 66476
  finishClassicNectarDashFromTimeout() {
    if (!this.isClassicNectarDashActive() || this.matchEnded) { return; }
    this.match.addToKillFeed("TIME! The flower course closes, but the Classic route continues.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 66482
  isClassicRedlineRunActive() {
    return this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'REDLINE_RUN';
  }
  // BirdGame3.java 66487
  finishClassicRedlineRunFromTimeout() {
    if (!this.isClassicRedlineRunActive() || this.matchEnded) { return; }
    this.classicRoadrunnerRunCompleted = true;
    this.classicRoadrunnerRunRank = "C";
    this.match.addToKillFeed("TIME! Redline Run closes at C rank. The Classic route continues.");
    this.matchController.triggerMatchEnd(this.players[0]);
  }
  // BirdGame3.java 66500
  onClassicBonusTargetDestroyed(target) {
    if (!this.classicModeActive || this.classicEncounter === null || (this.classicEncounter.style !== 'BONUS_RELAY' && this.classicEncounter.style !== 'RIPPLE_HUNT') || target === null) {
      return;
    }
    this.classicBonusCoins += 25;
    this.classicRunScore += 2500;
    let bonusName = (() => { switch (this.classicEncounter.name) {
      case "Bonus: Storm Beacon Ascent": {
        return "STORM BEACON ASCENT";
      }
      case "Bonus: Peregrine Run": {
        return "PEREGRINE RUN";
      }
      case "Bonus: Rebirth Relay": {
        return "REBIRTH RELAY";
      }
      case "Bonus: Ripple Hunt": {
        return "RIPPLE HUNT";
      }
      case "Bonus: Buried Markers": {
        return "BURIED MARKERS";
      }
      default: {
        return "ROOFTOP RELAY";
      }
    } })();
    this.match.addToKillFeed(bonusName + ": target broken. Bird Coins +25.");
  }
  // BirdGame3.java 67070
  updateClassicStillKing(player) {
    let king = this.firstClassicEnemyWithStocks();
    if (king === null || king.type !== 'SHOEBILL') { return; }
    let stocks = Math.max(0, this.scores[king.playerIndex]);
    if (stocks !== this.classicStillKingLastStocks) {
      this.classicStillKingLastStocks = stocks;
      this.classicStillKingHazardCooldown = 90;
      if (stocks === 2) { this.match.addToKillFeed("THE STILL KING: the sundial casts its dead zones."); }
      if (stocks === 1) { this.match.addToKillFeed("THE STILL KING: the road collapses into Final Stillness."); }
    }
    let bolts = this.classicRoadrunnerBoltCount();
    let activeZones = stocks <= 2 ? Math.max(0, 3 - Math.trunc(bolts / 2)) : 0;
    let zoneX = [1650.0, 3000.0, 4350.0];
    if (stocks === 3) {
      let shadowX = 900.0 + mod(this.simTick * 5, 4200);
      if (Math.abs(player.bodyCenterX() - shadowX) <= 190.0) {
        player.vx *= 0.98;
        player.roadrunnerMomentum = Math.max(0.0, player.roadrunnerMomentum - 0.18);
      }
    }
    for (let i = 0; i < activeZones; i++) {
      if (Math.abs(player.bodyCenterX() - zoneX[i]) <= 330.0) {
        player.vx *= 0.955;
        player.roadrunnerMomentum = Math.max(0.0, player.roadrunnerMomentum - 0.55);
      }
    }
    if (this.classicStillKingHazardCooldown > 0) { this.classicStillKingHazardCooldown--; }
    if (this.classicStillKingCollapseCooldown > 0) { this.classicStillKingCollapseCooldown--; }
    if (stocks === 1 && this.classicStillKingCollapsedRoads < 4 && this.classicStillKingCollapseCooldown <= 0) {
      let collapsing = (this.platforms.filter((platform) => platform.w < 800.0 && platform.y < 2400 - 500.0)[0] ?? null);
      if (collapsing !== null) {
        remove(this.platforms, collapsing);
        this.classicStillKingCollapsedRoads++;
        this.classicStillKingCollapseCooldown = 300 + bolts * 24;
        this.match.addToKillFeed("FINAL STILLNESS: a switchback falls away.");
      }
    }
    if (stocks === 1 && this.classicStillKingHazardCooldown <= 0 && king.shoebillFinalStillnessTimer <= 0) {
      ShoebillSpecials.use(king, true);
      this.classicStillKingHazardCooldown = 430 + bolts * 34;
    }
  }
  // BirdGame3.java 69208
  evaluateRoosterClassicEncounter(playerWon) {
    if (!playerWon || this.classicSelectedBird !== 'ROOSTER' || this.classicEncounter === null || this.players[0] === null) {
      return;
    }
    let player = this.players[0];
    if (this.classicEncounter.style === 'BROOD_LEADERSHIP') {
      let turkeyStanding = false;
      for (let slot = 1; slot < this.activePlayers; slot++) {
        let bird = this.players[slot];
        if (bird !== null && this.getEffectiveTeam(slot) === 1 && bird.type === 'TURKEY' && this.playerHasStocksRemaining(slot)) {
          turkeyStanding = true;
          break;
        }
      }
      if (turkeyStanding && this.ownedClassicRoosterChicks(player) >= 2) {
        this.awardRoosterMoraleCrest("BOTH LEADERS AND THE BROOD HELD THE LINE");
      }
    } else { if (this.classicEncounter.style === 'BROOD_RECRUITMENT' && this.ownedClassicRoosterChicks(player) >= Bird.ROOSTER_STARTING_CHICKS) {
      this.classicRunScore += 1000;
      this.match.addToKillFeed("FULL FORMATION: all three veteran chicks answered the first call.");
    } else { if (this.classicEncounter.style === 'BROOD_HUNT' && this.classicRoosterHunterCaptures === 0) {
      this.classicRunScore += 1500;
      this.classicBonusCoins += 15;
      this.match.addToKillFeed("NO ONE TAKEN: the entire brood escaped the Carrion Hunt. Bird Coins +15.");
    } } }
  }
  // BirdGame3.java 73256
  applyStormTyrantRuntimeEffects() {
    if (this.classicEncounter === null || this.classicEncounter.style !== 'STORM_TYRANT_BOSS' || this.matchEnded) {
      return;
    }
    let tyrant = null;
    for (let bird of this.players) {
      if (bird !== null && this.getEffectiveTeam(bird.playerIndex) === 2 && bird.type === 'EAGLE') {
        tyrant = bird;
        break;
      }
    }
    if (tyrant === null || this.matchScoreForPlayer(tyrant.playerIndex) !== 1) { return; }
    let phaseAlreadyActive = this.windVents.some((vent) => Math.abs(vent.x - 1510.0) < 0.01);
    if (!phaseAlreadyActive) {
      this.windVents.push(new WindVent(1510, 2400 - 620, 300));
      this.windVents.push(new WindVent(4190, 2400 - 620, 300));
      this.match.addToKillFeed("STORM TYRANT: the shattered crown awakens the crosswinds.");
    }
    tyrant.powerMultiplier = Math.max(tyrant.powerMultiplier, tyrant.basePowerMultiplier * 1.06);
    tyrant.speedMultiplier = Math.max(tyrant.speedMultiplier, tyrant.baseSpeedMultiplier * 1.06);
    if (tyrant.attackCooldown > 0) { tyrant.attackCooldown = Math.min(tyrant.attackCooldown, 12); }
    if (tyrant.raptorCryReuseTimer > 0) { tyrant.raptorCryReuseTimer = Math.min(tyrant.raptorCryReuseTimer, 150); }
    if (tyrant.raptorRushReuseTimer > 0) { tyrant.raptorRushReuseTimer = Math.min(tyrant.raptorRushReuseTimer, 150); }
  }
  // BirdGame3.java 73320
  applyLongWinterRuntimeEffects() {
    let winterKing = null;
    for (let bird of this.players) {
      if (bird !== null && this.getEffectiveTeam(bird.playerIndex) === 2 && bird.type === 'GRINCHHAWK') {
        winterKing = bird;
        break;
      }
    }
    if (winterKing === null) { return; }
    let stocks = this.matchScoreForPlayer(winterKing.playerIndex);
    if (stocks <= 2) {
      this.cancelLongWinterSleigh(winterKing);
      if (!this.classicLongWinterBlizzardPhaseActive) {
        this.classicLongWinterBlizzardPhaseActive = true;
        this.windVents.push(new WindVent(1430, 2400 - 420, 300));
        this.windVents.push(new WindVent(4270, 2400 - 420, 300));
        this.match.addToKillFeed("THE LONG WINTER: the shattered sleigh falls and the blizzard closes in.");
      }
      winterKing.powerMultiplier = Math.max(winterKing.powerMultiplier, winterKing.basePowerMultiplier * 1.04);
      winterKing.speedMultiplier = Math.max(winterKing.speedMultiplier, winterKing.baseSpeedMultiplier * 1.04);
      if (winterKing.attackCooldown > 0) { winterKing.attackCooldown = Math.min(winterKing.attackCooldown, 12); }
      if (winterKing.specialCooldown > 0) { winterKing.specialCooldown = Math.min(winterKing.specialCooldown, 150); }
    }
    if (stocks <= 1) {
      this.cancelLongWinterSleigh(winterKing);
      if (!this.classicLongWinterFinalPhaseActive) {
        this.classicLongWinterFinalPhaseActive = true;
        let phasePower = Math.max(winterKing.powerMultiplier, winterKing.basePowerMultiplier * 1.08);
        let phaseSpeed = Math.max(0.92, winterKing.baseSpeedMultiplier * 0.9);
        winterKing.setBaseMultipliers(1.62, phasePower, phaseSpeed);
        this.match.addToKillFeed("FINAL THAW: the Winter King armors itself in the last caldera ice.");
      }
      if (winterKing.attackCooldown > 0) { winterKing.attackCooldown = Math.min(winterKing.attackCooldown, 9); }
      if (winterKing.specialCooldown > 0) { winterKing.specialCooldown = Math.min(winterKing.specialCooldown, 110); }
    }
  }
  // BirdGame3.java 73363
  cancelLongWinterSleigh(winterKing) {
    if (winterKing === null) { return; }
    if (winterKing.grinchSleighRiding) {
      GrinchhawkSpecials.dismountSleigh(winterKing, false);
    }
  }
  // BirdGame3.java 73370
  isLongWinterFinalForm(bird) {
    return bird !== null && this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'LONG_WINTER_BOSS' && bird.type === 'GRINCHHAWK' && this.getEffectiveTeam(bird.playerIndex) === 2 && this.matchScoreForPlayer(bird.playerIndex) <= 1;
  }
  // BirdGame3.java 73380
  applyPhoenixRebirthRuntimeEffects() {
    let phoenix = null;
    for (let bird of this.players) {
      if (bird !== null && this.getEffectiveTeam(bird.playerIndex) === 2 && bird.type === 'PHOENIX') {
        phoenix = bird;
        break;
      }
    }
    if (phoenix === null || this.matchScoreForPlayer(phoenix.playerIndex) !== 1) { return; }
    if (!this.classicPhoenixRebirthPhaseActive) {
      this.classicPhoenixRebirthPhaseActive = true;
      this.applyPreviewSkinChoiceToBird(phoenix, 'PHOENIX', ClassicScripts.ASHEN_SOVEREIGN_PHOENIX_SKIN);
      this.match.addToKillFeed("ASHEN PHASE: Phoenix returns faster and the cathedral geysers burn hotter.");
      this.redFlashAlpha = Math.max(this.redFlashAlpha, 0.24);
    }
    phoenix.powerMultiplier = Math.max(phoenix.powerMultiplier, phoenix.basePowerMultiplier * 1.06);
    phoenix.speedMultiplier = Math.max(phoenix.speedMultiplier, phoenix.baseSpeedMultiplier * 1.08);
    if (phoenix.attackCooldown > 0) { phoenix.attackCooldown = Math.min(phoenix.attackCooldown, 10); }
    if (phoenix.specialCooldown > 0) { phoenix.specialCooldown = Math.min(phoenix.specialCooldown, 42); }
    if (phoenix.phoenixNeutralReuseTimer > 0) {
      phoenix.phoenixNeutralReuseTimer = Math.min(phoenix.phoenixNeutralReuseTimer, 42);
    }
    if (phoenix.phoenixFireballReuseTimer > 0) {
      phoenix.phoenixFireballReuseTimer = Math.min(phoenix.phoenixFireballReuseTimer, 52);
    }
    if (phoenix.phoenixLavaReuseTimer > 0) {
      phoenix.phoenixLavaReuseTimer = Math.min(phoenix.phoenixLavaReuseTimer, 34);
    }
  }
  // BirdGame3.java 73413
  applyFalconNullRocRuntimeEffects() {
    let nullRoc = null;
    for (let bird of this.players) {
      if (bird !== null && this.getEffectiveTeam(bird.playerIndex) === 2 && bird.type === 'VULTURE' && bird.isNullRockForm()) {
        nullRoc = bird;
        break;
      }
    }
    if (nullRoc === null) { return; }
    let stocks = this.matchScoreForPlayer(nullRoc.playerIndex);
    if (nullRoc.smashDamagePercent() >= 300.0) {
      let falcon = this.players[0];
      let direction = falcon === null || nullRoc.bodyCenterX() >= falcon.bodyCenterX() ? 1.0 : -1.0;
      nullRoc.vx = direction * Math.max(52.0, Math.abs(nullRoc.vx));
      nullRoc.vy = Math.min(nullRoc.vy, -6.0);
      nullRoc.stunTime = Math.max(nullRoc.stunTime, 36.0);
    }
    if (stocks <= 2) {
      if (!this.classicNullRocAscentPhaseActive) {
        this.classicNullRocAscentPhaseActive = true;
        nullRoc.setTrailerSmashDamagePercent(125.0);
        this.windVents.push(new WindVent(1880, 2400 - 1180, 300));
        this.windVents.push(new WindVent(3830, 2400 - 1260, 300));
        this.match.addToKillFeed("NULL ROC: the hunt climbs into the shattered Crown's upper winds.");
      }
      if (nullRoc.smashDamagePercent() < 125.0) {
        nullRoc.setTrailerSmashDamagePercent(125.0);
      }
      nullRoc.speedMultiplier = Math.max(nullRoc.speedMultiplier, nullRoc.baseSpeedMultiplier * 1.04);
    }
    if (stocks <= 1) {
      if (!this.classicNullRocFinalPhaseActive) {
        this.classicNullRocFinalPhaseActive = true;
        nullRoc.setTrailerSmashDamagePercent(132.0);
        this.match.addToKillFeed("CORNERED PREY: Null Roc attacks faster, but every special keeps its cooldown.");
        this.redFlashAlpha = Math.max(this.redFlashAlpha, 0.2);
      }
      if (nullRoc.smashDamagePercent() < 132.0) {
        nullRoc.setTrailerSmashDamagePercent(132.0);
      }
      nullRoc.powerMultiplier = Math.max(nullRoc.powerMultiplier, nullRoc.basePowerMultiplier * 1.08);
      nullRoc.speedMultiplier = Math.max(nullRoc.speedMultiplier, nullRoc.baseSpeedMultiplier * 1.08);
      if (nullRoc.attackCooldown > 0) { nullRoc.attackCooldown = Math.min(nullRoc.attackCooldown, 10); }
      if (nullRoc.specialCooldown > 0) { nullRoc.specialCooldown = Math.min(nullRoc.specialCooldown, 210); }
    }
  }
  // BirdGame3.java 80557
  isClassicGrinchHawkConstructBird(bird) {
    return bird !== null && this.classicModeActive && this.classicEncounter !== null && this.classicSelectedBird === 'GRINCHHAWK' && this.getEffectiveTeam(bird.playerIndex) === 2 && this.classicEncounter.style === 'BELLKEEPER_BOSS';
  }
  // BirdGame3.java 80571
  isClassicBlueSkyEngineConstructBird(bird) {
    return bird !== null && this.classicModeActive && this.classicEncounter !== null && this.classicSelectedBird === 'HEISENBIRD' && this.getEffectiveTeam(bird.playerIndex) === 2 && this.classicEncounter.style === 'HEISEN_BLUE_SKY_ENGINE_BOSS';
  }
}
