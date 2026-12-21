// Generated from Bird Fight 3 (26bbc03) by tools/ImportStages.java.
import {clips} from '../audio/desktop.js';
import {Color,Glow,Font,clamp} from '../art/canvas.js';
import {Particle} from '../art/cues.js';
import {mod,iter,Arrays} from '../specials/support.js';
import {LinearGradient,RadialGradient,Stop,CityBuildingGeometry,GlasswindCausewayGeometry,by,minimum,hashCode,doubleBits} from './paint.js';
import {PrisonerRush,DockShipBomb,shuffle} from './objects.js';

export class Stage {
  static GROUND_Y = 2400;
  static MAX_COMBATANTS = 48;
  isAI = Array(Stage.MAX_COMBATANTS).fill(false);
  activePlayers = 2;
  shakeIntensity = 0;
  mountainPeaks = null;
  hitstopFrames = 0;
  damageDealt = Array(Stage.MAX_COMBATANTS).fill(0);
  eliminations = Array(Stage.MAX_COMBATANTS).fill(0);
  matchEnded = false;
  simTick = 0;
  static VINE_AUTO_LAUNCH_SPEED = 18.0;
  static VINE_AUTO_LAUNCH_ANGLE = 0.48;
  static WORLD_WIDTH = 6000;
  static WORLD_HEIGHT = 3000;
  static JUNGLE_TREE_X = [600, 1600, 2600, 3600, 4600, 5400];
  static MOUNTAIN_X = [0, 800, 1800, 2800, 3800, 4800, 6000];
  static DESERT_OASIS_X = 820;
  static DESERT_OASIS_W = 560;
  static DESERT_CLIFF_BASE_X = 4480;
  static DESERT_CLIFF_LOW_X = 4700;
  static DESERT_CLIFF_MID_X = 4950;
  static DESERT_CLIFF_TOP_X = 5200;
  static DESERT_CLIFF_HIGH_X = 5420;
  static DESERT_CLIFF_SUMMIT_X = 5600;
  static DESERT_CLIFF_LOW_Y = 2400 - 140;
  static DESERT_CLIFF_MID_Y = 2400 - 330;
  static DESERT_CLIFF_TOP_Y = 2400 - 560;
  static DESERT_CLIFF_HIGH_Y = 2400 - 840;
  static DESERT_CLIFF_SUMMIT_Y = 2400 - 1120;
  camX = 0;
  static DOCK_LEVER_COOLDOWN_FRAMES = 900;
  static DOCK_BOMB_FUSE_FRAMES = 88;
  static DOCK_BOMB_LOCKON_FRAMES = 72;
  static DOCK_BOMB_CANNON_FLASH_FRAMES = 16;
  static DOCK_BOMB_GRAVITY = 0.24;
  static DOCK_BOMB_WARNING_RADIUS = 112.0;
  static DOCK_SHIP_SCALE = 1.75;
  static FROSTBITE_MAIN_X = 1180.0;
  static FROSTBITE_MAIN_Y = 2400 - 122.0;
  static FROSTBITE_MAIN_W = 3640.0;
  static ASHFALL_MAIN_X = 850.0;
  static ASHFALL_MAIN_Y = 2400 - 138.0;
  static ASHFALL_MAIN_W = 4300.0;
  static ASHFALL_ALTAR_X = 2390.0;
  static ASHFALL_ALTAR_Y = Stage.ASHFALL_MAIN_Y - 250.0;
  static ASHFALL_ALTAR_W = 1220.0;
  static CROWN_DUEL_BRIDGE_X = 1900.0;
  static CROWN_DUEL_BRIDGE_Y = 2400 - 340.0;
  static CROWN_DUEL_BRIDGE_W = 2200.0;
  static PRISON_MAIN_X = -420.0;
  static PRISON_MAIN_Y = 2400 - 150.0;
  static PRISON_MAIN_W = 6000 + 840.0;
  static PRISON_MAIN_H = 92.0;
  static PRISON_LEVER_X = [1260.0, 4740.0];
  static PRISON_LEVER_Y = Stage.PRISON_MAIN_Y - 70.0;
  static PRISON_CELL_X = [520.0, 6000 - 520.0];
  static PRISON_LEVER_COOLDOWN_FRAMES = 720;
  static PRISON_RUSH_SIZE = 4;
  static PRISON_RUSH_STAGGER_FRAMES = 9;
  static PRISON_RUSH_LIFETIME_FRAMES = 390;
  static PRISON_RUSH_SPEED = 13.5;
  static PRISON_RUSH_DAMAGE = 7.0;
  static ASHFALL_ERUPTION_PERIOD_FRAMES = 360;
  static ASHFALL_ERUPTION_STAGGER_FRAMES = 120;
  static ASHFALL_ERUPTION_WARNING_FRAMES = 86;
  static ASHFALL_ERUPTION_ACTIVE_FRAMES = 34;
  static ASHFALL_ERUPTION_IMPACT_PHASE = Stage.ASHFALL_ERUPTION_WARNING_FRAMES + 6;
  static ASHFALL_GEYSER_CENTER_X = [1580.0, 3000.0, 4420.0];
  static ASHFALL_GEYSER_BASE_Y = [Stage.ASHFALL_MAIN_Y, Stage.ASHFALL_ALTAR_Y, Stage.ASHFALL_MAIN_Y];
  static ASHFALL_GEYSER_HALF_W = [142.0, 178.0, 142.0];
  static ASHFALL_GEYSER_HEIGHT = [700.0, 830.0, 700.0];
  static BATTLEFIELD_CITADEL_BASE_Y_OFFSET = -340.0;
  static BATTLEFIELD_CITADEL_SCALE = 0.18;
  static BATTLEFIELD_CITADEL_HILL_PLATEAU_HALF_W = 105.0;
  battlefieldIslandX = 0;
  battlefieldIslandW = 0;
  battlefieldIslandY = 0;
  dockWaterX = 0;
  dockWaterY = 0;
  dockWaterW = 0;
  dockWaterH = 0;
  dockDrownY = 0;
  dockLeverX = 0;
  dockLeverY = 0;
  dockLeverCooldown = 0;
  dockLeverHeld = Array(Stage.MAX_COMBATANTS).fill(false);
  prisonLeverCooldowns = Array(Stage.PRISON_LEVER_X.length).fill(0);
  prisonLeverHeld = Array(Stage.MAX_COMBATANTS).fill(false);
  lastWindBurstTime = 0;
  static WIND_BURST_INTERVAL = 60 * 6;
  static WIND_FORCE = -28.0;
  static RESONANCE_PLATE_X = [1380.0, 3000.0, 4620.0];
  static RESONANCE_PLATE_HOLD_FRAMES = 38;
  static RESONANCE_PLATE_REUSE_FRAMES = 110;
  static SIGNAL_LANE_Y = [2400 - 1340.0, 2400 - 890.0, 2400 - 470.0];
  static SIGNAL_POWER_LINE_MIN_X = 680.0;
  static SIGNAL_POWER_LINE_MAX_X = 5320.0;
  static SIGNAL_POWER_LINE_START_DELAY_FRAMES = 90;
  static SIGNAL_POWER_LINE_STAGGER_FRAMES = 80;
  static SIGNAL_POWER_LINE_WARNING_FRAMES = 60;
  static SIGNAL_POWER_LINE_LIVE_FRAMES = 42;
  static SIGNAL_POWER_LINE_CYCLE_FRAMES = 240;
  static SIGNAL_POWER_LINE_HIT_COOLDOWN_FRAMES = 48;
  static SIGNAL_POWER_LINE_HALF_THICKNESS = 22.0;
  static SIGNAL_POWER_LINE_DAMAGE = 9.0;
  static STORMGLASS_ARC_MIN_X = [760.0, 2160.0, 3870.0];
  static STORMGLASS_ARC_MAX_X = [1940.0, 3840.0, 5240.0];
  static STORMGLASS_ARC_Y = [2400 - 760.0, 2400 - 1070.0, 2400 - 760.0];
  static STORMGLASS_ARC_START_DELAY_FRAMES = 110;
  static STORMGLASS_ARC_STAGGER_FRAMES = 72;
  static STORMGLASS_ARC_WARNING_FRAMES = 58;
  static STORMGLASS_ARC_LIVE_FRAMES = 38;
  static STORMGLASS_ARC_CYCLE_FRAMES = 238;
  static STORMGLASS_ARC_HIT_COOLDOWN_FRAMES = 46;
  static STORMGLASS_ARC_HALF_THICKNESS = 24.0;
  static STORMGLASS_ARC_DAMAGE = 8.0;
  static SILENT_FIELD_CENTER_X = 3000.0;
  static SILENT_FIELD_CENTER_Y = 2400 - 650.0;
  static SILENT_FIELD_RADIUS_X = 570.0;
  static SILENT_FIELD_RADIUS_Y = 390.0;
  resonancePlateHoldFrames = Array(Stage.MAX_COMBATANTS).fill(0);
  resonancePlateReuseFrames = Array(Stage.MAX_COMBATANTS).fill(0);
  resonancePlateIndex = Array(Stage.MAX_COMBATANTS).fill(0);
  signalPowerLineHitCooldowns = Array(Stage.MAX_COMBATANTS).fill(0);
  stormglassArcHitCooldowns = Array(Stage.MAX_COMBATANTS).fill(0);
  flashAlpha = 0.0;
  redFlashAlpha = 0.0;
  flashTimer = 0;
  particleEffectsEnabled = true;
  classicModeActive = false;
  classicPhoenixRebirthPhaseActive = false;
  classicDevourerFinalPhaseActive = false;
  classicBroodbreakerFinalPhaseActive = false;
  classicBroodbreakerEclipseBroken = false;
  static STILL_KING_ARENA_X = 900.0;
  static STILL_KING_ARENA_Y = 2400 - 340.0;
  static STILL_KING_ARENA_W = 4200.0;
  classicRoadrunnerCheckpointX = 420.0;
  static GLASSWIND_GUST_CYCLE_FRAMES = 480;
  static GLASSWIND_GUST_WARNING_FRAME = 300;
  static GLASSWIND_GUST_ACTIVE_FRAME = 360;
  static GLASSWIND_GUST_END_FRAME = 440;
  static GLASSWIND_GROUNDED_GUST_MULTIPLIER = 0.36;
  static OBSIDIAN_PRESS_CYCLE_FRAMES = 360;
  static OBSIDIAN_PRESS_WARNING_FRAME = 228;
  static OBSIDIAN_PRESS_ACTIVE_FRAME = 300;
  static OBSIDIAN_PRESS_END_FRAME = 326;
  static OBSIDIAN_PRESS_X = [1500.0, 3000.0, 4500.0];
  static WORLDSEAM_LEFT_GATE_X = 1450.0;
  static WORLDSEAM_RIGHT_GATE_X = 4550.0;
  static WORLDSEAM_GATE_Y = 2400 - 440.0;
  static WORLDSEAM_GATE_RADIUS_X = 125.0;
  static WORLDSEAM_GATE_RADIUS_Y = 210.0;
  static WORLDSEAM_GATE_COOLDOWN_FRAMES = 42;
  worldseamGateCooldowns = Array(Stage.MAX_COMBATANTS).fill(0);
  obsidianPressHitCooldowns = Array(Stage.MAX_COMBATANTS).fill(0);
  static MIDNIGHT_PRESS_X = [2050.0, 3950.0];
  midnightPressHitCooldowns = Array(Stage.MAX_COMBATANTS).fill(0);
  static CARRION_MAGNET_X = [1450.0, 3000.0, 4550.0];
  carrionMagnetHitCooldowns = Array(Stage.MAX_COMBATANTS).fill(0);
  static OPIUM_WAKING_BELL_X = 5260.0;
  static OPIUM_LUCID_FRAGMENT_X = [720.0, 1140.0, 1560.0, 2020.0, 2500.0, 3000.0, 3500.0, 3980.0, 4440.0, 4860.0, 5250.0, 3000.0];
  static OPIUM_LUCID_FRAGMENT_Y = [2400 - 650.0, 2400 - 900.0, 2400 - 900.0, 2400 - 900.0, 2400 - 1150.0, 2400 - 1400.0, 2400 - 1150.0, 2400 - 900.0, 2400 - 1150.0, 2400 - 900.0, 2400 - 650.0, 2400 - 750.0];
  static STILLWATER_MAIN_X = 900.0;
  static STILLWATER_MAIN_Y = 2400 - 330.0;
  static STILLWATER_MAIN_W = 4200.0;
  static LAST_ICE_MAIN_X = 1000.0;
  static LAST_ICE_MAIN_Y = 2400 - 360.0;
  static LAST_ICE_MAIN_W = 4000.0;
  bossRushModeActive = false;
  ashfallTrialModeActive = false;
  updateDockStageHazards() {
    if (this.selectedMap !== 'DOCK') {
      this.dockLeverCooldown = 0;
      this.dockShipBomb = null;
      Arrays.fill(this.dockLeverHeld, false);
      return;
    }
    if (this.dockLeverCooldown > 0) {
      this.dockLeverCooldown--;
    }
    let playerCount = Math.min(this.activePlayers, this.players.length);
    for (let i = 0; i < playerCount; i++) {
      let bird = this.players[i];
      let pressed = this.isAttackPressed(i) || this.isSpecialPressed(i);
      if (bird === null || bird.health <= 0) {
        this.dockLeverHeld[i] = pressed;
        continue;
      }
      let nearLever = this.isBirdNearDockLever(bird);
      if (nearLever && pressed && !this.dockLeverHeld[i]) {
        if (this.dockLeverCooldown <= 0 && this.dockShipBomb === null) {
          let target = this.findDockBombTarget(bird);
          if (target !== null) {
            this.launchDockShipBomb(bird, target);
          }
        }
      }
      this.dockLeverHeld[i] = pressed;
    }
    this.updateDockShipBomb();
  }
  updatePrisonStageHazards() {
    if (this.selectedMap !== 'PRISON') {
      Arrays.fill(this.prisonLeverCooldowns, 0);
      Arrays.fill(this.prisonLeverHeld, false);
      this.prisonerRushes.splice(0);
      return;
    }
    for (let lever = 0; lever < this.prisonLeverCooldowns.length; lever++) {
      if (this.prisonLeverCooldowns[lever] > 0) {
        this.prisonLeverCooldowns[lever]--;
      }
    }
    let playerCount = Math.min(this.activePlayers, this.players.length);
    for (let i = 0; i < playerCount; i++) {
      let bird = this.players[i];
      let pressed = this.isAttackPressed(i) || this.isSpecialPressed(i);
      if (bird === null || bird.health <= 0) {
        this.prisonLeverHeld[i] = pressed;
        continue;
      }
      let lever = this.nearestPrisonLever(bird);
      if (lever >= 0 && pressed && !this.prisonLeverHeld[i]) {
        if (this.prisonLeverCooldowns[lever] <= 0) {
          this.releasePrisoners(lever, bird);
        }
      }
      this.prisonLeverHeld[i] = pressed;
    }
    for (let iterator = iter(this.prisonerRushes); iterator.hasNext(); ) {
      let rush = iterator.next();
      if (rush.delayFrames > 0) {
        rush.delayFrames--;
        continue;
      }
      rush.lifeFrames--;
      rush.x += rush.direction * Stage.PRISON_RUSH_SPEED;
      this.hitBirdsWithPrisonerRush(rush);
      if (rush.lifeFrames <= 0 || rush.x < Stage.PRISON_MAIN_X - 180.0 || rush.x > Stage.PRISON_MAIN_X + Stage.PRISON_MAIN_W + 180.0) {
        iterator.remove();
      }
    }
  }
  nearestPrisonLever(bird) {
    if (bird === null || !bird.isOnGround()) {
      return -1;
    }
    let centerX = bird.bodyCenterX();
    let centerY = bird.bodyCenterY();
    let nearest = -1;
    let nearestDistance = Number.MAX_VALUE;
    for (let lever = 0; lever < Stage.PRISON_LEVER_X.length; lever++) {
      let dx = Math.abs(centerX - Stage.PRISON_LEVER_X[lever]);
      let dy = Math.abs(centerY - Stage.PRISON_LEVER_Y);
      if (dx <= 105.0 && dy <= 125.0 && dx < nearestDistance) {
        nearest = lever;
        nearestDistance = dx;
      }
    }
    return nearest;
  }
  releasePrisoners(lever, puller) {
    if (lever < 0 || lever >= Stage.PRISON_LEVER_X.length || puller === null) {
      return;
    }
    let direction = lever === 0 ? 1 : -1;
    let startX = Stage.PRISON_CELL_X[lever] + direction * 34.0;
    let runnerY = Stage.PRISON_MAIN_Y - 58.0;
    for (let i = 0; i < Stage.PRISON_RUSH_SIZE; i++) {
      this.prisonerRushes.push(new PrisonerRush(startX - direction * i * 18.0, runnerY, direction, puller.playerIndex, mod(puller.playerIndex + lever + i, 4), i * Stage.PRISON_RUSH_STAGGER_FRAMES, this.players.length));
    }
    this.prisonLeverCooldowns[lever] = Stage.PRISON_LEVER_COOLDOWN_FRAMES;
    this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
    this.match.sounds.vary(clips.vaseBreakingClip, 0.52, 0.72, 0.025);
    this.match.sounds.vary(clips.swingClip, 0.42, 0.66, 0.025);
    this.match.addToKillFeed(puller.name + " opened cell block " + (lever === 0 ? "A" : "B") + "!");
    if (this.particleEffectsEnabled) {
      for (let i = 0; i < this.scaledParticleBurstCount(18); i++) {
        this.particles.push(new Particle(Stage.PRISON_CELL_X[lever] + (this.nextParticleRandom() - 0.5) * 54.0, Stage.PRISON_MAIN_Y - 68.0 + (this.nextParticleRandom() - 0.5) * 42.0, direction * (1.5 + this.nextParticleRandom() * 4.0), -1.0 - this.nextParticleRandom() * 3.8, Color.web(i % 3 === 0 ? "#FFCA28" : "#90A4AE", 0.82)));
      }
    }
  }
  hitBirdsWithPrisonerRush(rush) {
    if (rush === null || !rush.active()) {
      return;
    }
    let owner = rush.ownerPlayerIndex >= 0 && rush.ownerPlayerIndex < this.players.length ? this.players[rush.ownerPlayerIndex] : null;
    if (owner === null) {
      return;
    }
    for (let i = 0; i < Math.min(this.activePlayers, this.players.length); i++) {
      if (i >= rush.hitPlayers.length || rush.hitPlayers[i]) {
        continue;
      }
      let target = this.players[i];
      if (!this.canDamage(owner, target)) {
        continue;
      }
      let dx = target.bodyCenterX() - rush.x;
      let dy = target.bodyCenterY() - rush.y;
      if (Math.abs(dx) > 58.0 + target.combatHalfWidth() * 0.65 || Math.abs(dy) > 42.0 + target.combatHalfHeight() * 0.7) {
        continue;
      }
      let dealt = target.receiveExternalDamage(Stage.PRISON_RUSH_DAMAGE, owner);
      if (dealt <= 0.0) {
        continue;
      }
      rush.hitPlayers[i] = true;
      target.vx += rush.direction * 9.5;
      target.vy = Math.min(target.vy, -6.5);
      target.applyStun(10);
      this.shakeIntensity = Math.max(this.shakeIntensity, 5.0);
      this.match.sounds.vary(clips.butterClip, 0.38, 0.86, 0.04);
      this.match.addToKillFeed("PRISON BREAK struck " + target.name + "! -" + Math.trunc(Math.round(dealt)) + " HP");
      if (this.particleEffectsEnabled) {
        for (let p = 0; p < this.scaledParticleBurstCount(10); p++) {
          this.particles.push(new Particle(target.bodyCenterX(), target.bodyCenterY(), rush.direction * (2.0 + this.nextParticleRandom() * 5.0), -2.0 + (this.nextParticleRandom() - 0.5) * 5.0, Color.web(p % 2 === 0 ? "#FFB300" : "#ECEFF1", 0.84)));
        }
      }
    }
  }
  updateAshfallCathedralHazards() {
    if (this.selectedMap !== 'ASHFALL_CATHEDRAL') {
      return;
    }
    let hazardStrength = this.ashfallHazardStrengthMultiplier();
    let launchStrength = 1.0 + (hazardStrength - 1.0) * 0.65;
    for (let i = 0; i < Stage.ASHFALL_GEYSER_CENTER_X.length; i++) {
      let phase = this.ashfallEruptionPhase(i);
      if (!this.ashfallEruptionActive(phase)) {
        continue;
      }
      let impactFrame = phase === Stage.ASHFALL_ERUPTION_IMPACT_PHASE;
      if (impactFrame) {
        this.match.sounds.vary(clips.cherrybombClip, 0.5, 0.82, 0.035);
        this.shakeIntensity = Math.max(this.shakeIntensity, 12.0);
        this.flashAlpha = Math.max(this.flashAlpha, 0.16);
        this.redFlashAlpha = Math.max(this.redFlashAlpha, 0.12);
        this.flashTimer = Math.max(this.flashTimer, 10);
        this.emitAshfallEruptionBurst(i, 44);
      } else { if (phase % 5 === 0) {
        this.emitAshfallEruptionBurst(i, 5);
      } }
      let centerX = Stage.ASHFALL_GEYSER_CENTER_X[i];
      let baseY = Stage.ASHFALL_GEYSER_BASE_Y[i];
      let halfW = Stage.ASHFALL_GEYSER_HALF_W[i];
      let height = Stage.ASHFALL_GEYSER_HEIGHT[i];
      for (let p = 0; p < this.activePlayers; p++) {
        let bird = this.players[p];
        if (bird === null || bird.health <= 0) {
          continue;
        }
        let birdCenterX = bird.bodyCenterX();
        let birdCenterY = bird.bodyCenterY();
        let dx = birdCenterX - centerX;
        let upperY = baseY - height;
        let insideColumn = Math.abs(dx) <= halfW + bird.combatHalfWidth() * 0.65 && birdCenterY >= upperY - bird.combatHalfHeight() * 0.35 && birdCenterY <= baseY + bird.combatHalfHeight() * 0.75;
        if (!insideColumn) {
          continue;
        }
        let falloff = 1.0 - Math.min(1.0, Math.abs(dx) / Math.max(1.0, halfW + bird.combatHalfWidth()));
        if (bird.isDownHeld()) {
          bird.vy *= 0.9;
        } else {
          bird.vy = Math.min(bird.vy, -7.8 - falloff * 4.2);
        }
        if (Math.abs(dx) > 1.0) {
          bird.vx += Math.sign(dx) * (0.12 + falloff * 0.18);
        }
        if (!impactFrame) {
          continue;
        }
        let dealtDamage = bird.receiveExternalDamage((13.0 + falloff * 9.0) * hazardStrength);
        if (dealtDamage <= 0) {
          continue;
        }
        let launchDir = Math.abs(dx) < 1.0 ? (bird.x >= centerX ? 1.0 : -1.0) : Math.sign(dx);
        bird.vx += launchDir * (7.0 + falloff * 5.5) * launchStrength;
        bird.vy = Math.min(bird.vy, (-15.0 - falloff * 7.0) * launchStrength);
        bird.applyStun(8 + falloff * 8.0);
        this.recordAshfallGeyserSurvivalAchievement(bird);
        this.match.addToKillFeed("ASHFALL GEYSER launched " + bird.name + "! -" + Math.trunc(Math.round(dealtDamage)) + " HP");
      }
    }
  }
  ashfallEruptionPhase(geyserIndex) {
    return mod(this.simTick + geyserIndex * Math.trunc(Stage.ASHFALL_ERUPTION_STAGGER_FRAMES), Stage.ASHFALL_ERUPTION_PERIOD_FRAMES);
  }
  ashfallEruptionWarning(phase) {
    return phase >= 0 && phase < Stage.ASHFALL_ERUPTION_WARNING_FRAMES;
  }
  ashfallEruptionActive(phase) {
    return phase >= Stage.ASHFALL_ERUPTION_WARNING_FRAMES && phase < Stage.ASHFALL_ERUPTION_WARNING_FRAMES + Stage.ASHFALL_ERUPTION_ACTIVE_FRAMES;
  }
  emitAshfallEruptionBurst(geyserIndex, requestedCount) {
    if (!this.particleEffectsEnabled || requestedCount <= 0) {
      return;
    }
    let centerX = Stage.ASHFALL_GEYSER_CENTER_X[geyserIndex];
    let baseY = Stage.ASHFALL_GEYSER_BASE_Y[geyserIndex];
    let halfW = Stage.ASHFALL_GEYSER_HALF_W[geyserIndex];
    let particleCount = this.scaledParticleBurstCount(requestedCount);
    for (let j = 0; j < particleCount; j++) {
      let angle = -Math.PI / 2.0 + (this.nextParticleRandom() - 0.5) * 0.9;
      let speed = 5.0 + this.nextParticleRandom() * 10.0;
      let color = (() => { switch (j % 4) {
        case 0: {
          return Color.web("#FFF59D", 0.92);
        }
        case 1: {
          return Color.web("#FFB74D", 0.88);
        }
        case 2: {
          return Color.web("#FF3D00", 0.84);
        }
        default: {
          return Color.web("#6D1B1B", 0.76);
        }
      } })();
      this.particles.push(new Particle(centerX + (this.nextParticleRandom() - 0.5) * halfW * 1.65, baseY - 8.0 + (this.nextParticleRandom() - 0.5) * 18.0, Math.cos(angle) * speed + (this.nextParticleRandom() - 0.5) * 2.2, Math.sin(angle) * speed - 1.0, color));
    }
  }
  isBirdNearDockLever(bird) {
    if (bird === null || this.dockLeverX === 0) { return false; }
    if (!bird.isOnGround()) { return false; }
    let centerX = bird.x + 40 * bird.sizeMultiplier;
    let centerY = bird.y + 40 * bird.sizeMultiplier;
    return Math.abs(centerX - this.dockLeverX) <= 92 && Math.abs(centerY - this.dockLeverY) <= 112;
  }
  findDockBombTarget(puller) {
    let best = null;
    let bestDist = Number.MAX_VALUE;
    for (let other of this.players) {
      if (other === null || other === puller || other.health <= 0) { continue; }
      if (!this.canDamage(puller, other)) { continue; }
      let dx = (other.x + 40 * other.sizeMultiplier) - (puller.x + 40 * puller.sizeMultiplier);
      let dy = (other.y + 40 * other.sizeMultiplier) - (puller.y + 40 * puller.sizeMultiplier);
      let distSq = dx * dx + dy * dy;
      if (distSq < bestDist) {
        bestDist = distSq;
        best = other;
      }
    }
    return best;
  }
  launchDockShipBomb(puller, target) {
    this.dockShipBomb = new DockShipBomb(this.dockShipCannonMuzzleX(), this.dockShipCannonMuzzleY(), 0, 0, this.dockBombTargetX(target), this.dockBombTargetY(target), puller.playerIndex, target.playerIndex, Stage.DOCK_BOMB_FUSE_FRAMES);
    this.dockShipBomb.launchDelayFrames = Stage.DOCK_BOMB_LOCKON_FRAMES;
    this.dockShipBomb.fired = false;
    this.dockShipBomb.cannonFlashFrames = 0;
    this.dockLeverCooldown = Stage.DOCK_LEVER_COOLDOWN_FRAMES;
    this.match.addToKillFeed(puller.name + " sighted " + target.name + " for bombardment!");
    for (let i = 0; i < this.scaledParticleBurstCount(18); i++) {
      this.particles.push(new Particle(this.dockLeverX + (this.nextParticleRandom() - 0.5) * 18, this.dockLeverY - 10 + (this.nextParticleRandom() - 0.5) * 12, (this.nextParticleRandom() - 0.5) * 2.8, -2.2 - this.nextParticleRandom() * 2.8, Color.web("#FFCA28", 0.9)));
    }
  }
  fireDockShipBomb() {
    if (this.dockShipBomb === null || this.dockShipBomb.fired) {
      return;
    }
    let startX = this.dockShipCannonMuzzleX();
    let startY = this.dockShipCannonMuzzleY();
    this.dockShipBomb.x = startX;
    this.dockShipBomb.y = startY;
    let travelFrames = clamp(48.0 + Math.abs(this.dockShipBomb.targetX - startX) / 34.0, 48.0, 78.0);
    this.dockShipBomb.vx = (this.dockShipBomb.targetX - startX) / travelFrames;
    this.dockShipBomb.vy = (this.dockShipBomb.targetY - startY - 0.5 * Stage.DOCK_BOMB_GRAVITY * travelFrames * travelFrames) / travelFrames;
    this.dockShipBomb.fuse = Math.max(18, Math.trunc(Math.ceil(travelFrames)) + 10);
    this.dockShipBomb.fired = true;
    this.dockShipBomb.cannonFlashFrames = Stage.DOCK_BOMB_CANNON_FLASH_FRAMES;
    this.shakeIntensity = Math.max(this.shakeIntensity, 9);
    this.match.sounds.playCherrybombSfx();
    this.match.addToKillFeed("The pirate ship opens fire!");
    for (let i = 0; i < this.scaledParticleBurstCount(22); i++) {
      this.particles.push(new Particle(startX + (this.nextParticleRandom() - 0.5) * 20, startY + (this.nextParticleRandom() - 0.5) * 16, -3.0 - this.nextParticleRandom() * 7.2, -3.2 + (this.nextParticleRandom() - 0.5) * 4.0, Color.web(i % 3 === 0 ? "#FFF59D" : "#FFB74D", 0.92)));
    }
    for (let i = 0; i < this.scaledParticleBurstCount(14); i++) {
      this.particles.push(new Particle(startX + (this.nextParticleRandom() - 0.5) * 12, startY + 10 + (this.nextParticleRandom() - 0.5) * 10, -1.6 - this.nextParticleRandom() * 3.0, 0.8 + this.nextParticleRandom() * 1.8, Color.web("#6D4C41", 0.74)));
    }
  }
  updateDockShipBomb() {
    if (this.dockShipBomb === null) {
      return;
    }
    if (this.dockShipBomb.cannonFlashFrames > 0) {
      this.dockShipBomb.cannonFlashFrames--;
    }
    if (this.dockShipBomb.exploded) {
      this.dockShipBomb.explosionFrames--;
      if (this.dockShipBomb.explosionFrames <= 0) {
        this.dockShipBomb = null;
      }
      return;
    }
    let target = this.dockShipBomb.targetPlayerIndex >= 0 && this.dockShipBomb.targetPlayerIndex < this.players.length ? this.players[this.dockShipBomb.targetPlayerIndex] : null;
    if (!this.dockShipBomb.fired && target !== null && target.health > 0) {
      this.dockShipBomb.targetX = this.dockBombTargetX(target);
      this.dockShipBomb.targetY = this.dockBombTargetY(target);
    }
    if (!this.dockShipBomb.fired) {
      if (this.dockShipBomb.launchDelayFrames > 0) {
        this.dockShipBomb.launchDelayFrames--;
      }
      if (this.dockShipBomb.launchDelayFrames <= 0) {
        this.fireDockShipBomb();
      }
      return;
    }
    this.dockShipBomb.fuse--;
    this.dockShipBomb.x += this.dockShipBomb.vx;
    this.dockShipBomb.y += this.dockShipBomb.vy;
    this.dockShipBomb.vy += Stage.DOCK_BOMB_GRAVITY;
    if (this.particleEffectsEnabled && this.nextParticleRandom() < 0.9) {
      this.particles.push(new Particle(this.dockShipBomb.x + (this.nextParticleRandom() - 0.5) * 14, this.dockShipBomb.y + 8, (this.nextParticleRandom() - 0.5) * 1.8, 1.0 + this.nextParticleRandom() * 2.6, Color.web("#5D4037", 0.78)));
      this.particles.push(new Particle(this.dockShipBomb.x + (this.nextParticleRandom() - 0.5) * 10, this.dockShipBomb.y - 12, (this.nextParticleRandom() - 0.5) * 1.2, -1.6 - this.nextParticleRandom() * 1.6, Color.web("#FFB74D", 0.84)));
    }
    let explode = this.dockShipBomb.fuse <= 0 || Math.hypot(this.dockShipBomb.targetX - this.dockShipBomb.x, this.dockShipBomb.targetY - this.dockShipBomb.y) < 52 || this.dockBombHitsPlatform(this.dockShipBomb) || (this.isDockWaterAt(this.dockShipBomb.x, this.dockShipBomb.y) && this.dockShipBomb.y >= this.dockWaterSurfaceY() + 6) || this.dockShipBomb.y >= 2400 + 8;
    if (explode) {
      this.explodeDockShipBomb();
    }
  }
  dockBombHitsPlatform(bomb) {
    for (let p of this.platforms) {
      if (bomb.x >= p.x - 6 && bomb.x <= p.x + p.w + 6 && bomb.y >= p.y - 8 && bomb.y <= p.y + p.h + 8 && bomb.vy >= -1.0) {
        bomb.y = p.y;
        return true;
      }
    }
    return false;
  }
  explodeDockShipBomb() {
    if (this.dockShipBomb === null) { return; }
    let bomb = this.dockShipBomb;
    bomb.exploded = true;
    bomb.explosionFrames = 16;
    bomb.vx = 0;
    bomb.vy = 0;
    let owner = bomb.ownerPlayerIndex >= 0 && bomb.ownerPlayerIndex < this.players.length ? this.players[bomb.ownerPlayerIndex] : null;
    let radius = 220.0;
    let heaviestHit = 0.0;
    for (let other of this.players) {
      if (other === null || other.health <= 0) { continue; }
      if (owner !== null && !this.canDamage(owner, other)) { continue; }
      let centerX = other.x + 40 * other.sizeMultiplier;
      let centerY = other.y + 40 * other.sizeMultiplier;
      let dx = centerX - bomb.x;
      let dy = centerY - bomb.y;
      let dist = Math.hypot(dx, dy);
      if (dist > radius + 32) { continue; }
      let falloff = 1.0 - Math.min(1.0, dist / radius);
      let oldHealth = other.health;
      let dealtDamage = other.receiveExternalDamage(18 + falloff * 30, owner);
      if (dealtDamage <= 0) { continue; }
      heaviestHit = Math.max(heaviestHit, dealtDamage);
      if (owner !== null) {
        this.damageDealt[owner.playerIndex] += Math.trunc(Math.round(dealtDamage));
        owner.gainUltimateFromMinionDamage(dealtDamage);
        if (oldHealth > 0 && other.health <= 0) {
          this.eliminations[owner.playerIndex]++;
        }
      }
      let dir = dx === 0 ? (other.x >= bomb.x ? 1.0 : -1.0) : Math.sign(dx);
      other.vx += dir * (12 + falloff * 18);
      other.vy -= 9 + falloff * 14;
      other.applyStun(18 + falloff * 12);
      this.match.addToKillFeed("PIRATE BOMB blasted " + other.name + "! -" + Math.trunc(Math.round(dealtDamage)) + " HP");
    }
    let particleCount = this.scaledParticleBurstCount(72);
    for (let i = 0; i < particleCount; i++) {
      let angle = this.nextParticleRandom() * Math.PI * 2;
      let speed = 5 + this.nextParticleRandom() * 16;
      let color = i % 3 === 0 ? Color.web("#FFCA28") : (i % 3 === 1 ? Color.web("#6D4C41") : Color.web("#FF7043"));
      this.particles.push(new Particle(bomb.x, bomb.y, Math.cos(angle) * speed, Math.sin(angle) * speed - 3, color));
    }
    this.shakeIntensity = Math.max(this.shakeIntensity, 30);
    this.hitstopFrames = Math.max(this.hitstopFrames, 10);
  }
  updateSwingingVines() {
    if ((this.swingingVines.length === 0)) {
      for (let b of this.players) {
        if (b !== null && b.onVine) {
          b.dropFromVine();
        }
      }
      return;
    }
    for (let it = iter(this.swingingVines); it.hasNext(); ) {
      let vine = it.next();
      if (vine.detaching) {
        vine.updateDetaching();
        if (vine.isFullyDetachedOffscreen()) {
          it.remove();
        }
        continue;
      }
      vine.angularVelocity += (this.random.nextDouble() - 0.5) * (vine.temporary ? 0.0012 : 0.0016);
      if (!vine.temporary && this.random.nextDouble() < 0.006) {
        vine.angularVelocity += (this.random.nextDouble() - 0.5) * 0.032;
      }
      let gravity = vine.temporary ? 0.0105 : 0.0088;
      vine.angularVelocity += -gravity * Math.sin(vine.angle);
      vine.angularVelocity *= vine.temporary ? 0.992 : 0.994;
      vine.angle += vine.angularVelocity;
      vine.angle = clamp(vine.angle, -Math.PI / 2.2, Math.PI / 2.2);
      vine.updatePlatformPosition();
      let occupied = false;
      for (let b of this.players) {
        if (b === null) {
          continue;
        }
        if (b.health <= 0) {
          if (b.onVine && b.attachedVine === vine) {
            b.dropFromVine();
          }
          continue;
        }
        let birdLeft = b.x + 18;
        let birdRight = b.x + 62 * b.sizeMultiplier;
        let birdBottom = b.y + 80 * b.sizeMultiplier;
        let birdTop = b.y;
        let platLeft = vine.platformX - 10;
        let platRight = vine.platformX + vine.platformW + 10;
        let platTop = vine.platformY;
        let horizontallyOver = birdLeft < platRight && birdRight > platLeft;
        let verticallyOnTop = birdBottom >= platTop - 8 && birdBottom <= platTop + 28;
        if (!b.onVine && horizontallyOver && verticallyOnTop && b.vy >= 0 && birdTop < platTop + 14) {
          b.attachToVine(vine);
          this.match.addToKillFeed(b.name + " grabbed a vine!");
        }
        if (b.onVine && b.attachedVine === vine) {
          occupied = true;
          b.syncToAttachedVine();
          b.vineRideFrames++;
          if (!this.isAI[b.playerIndex]) {
            if (this.isLeftPressed(b.playerIndex)) {
              vine.angularVelocity -= vine.temporary ? 0.0054 : 0.0046;
            }
            if (this.isRightPressed(b.playerIndex)) {
              vine.angularVelocity += vine.temporary ? 0.0054 : 0.0046;
            }
          } else {
            let target = this.getBird(b);
            if (target !== null) {
              if (target.x < b.x) {
                vine.angularVelocity -= 0.006;
              }
              if (target.x > b.x) {
                vine.angularVelocity += 0.006;
              }
            }
          }
          let manualLaunch = this.isJumpPressed(b.playerIndex);
          let autoLaunch = this.shouldAutoLaunchFromVine(vine);
          if (manualLaunch || autoLaunch) {
            b.launchFromVine(autoLaunch);
            if (!autoLaunch) {
              this.match.addToKillFeed(b.name + " swung off the vine!");
            }
            occupied = false;
          }
        }
      }
      if (vine.temporary && !occupied) {
        vine.startDetaching();
      }
    }
    for (let b of this.players) {
      if (b === null || !b.onVine) {
        continue;
      }
      if (b.attachedVine === null || !this.swingingVines.includes(b.attachedVine)) {
        b.dropFromVine();
        continue;
      }
      let platY = b.attachedVine.platformY;
      if (b.y + 80 * b.sizeMultiplier > platY + 58) {
        b.dropFromVine();
      }
    }
  }
  shouldAutoLaunchFromVine(vine) {
    if (vine === null || vine.detaching) {
      return false;
    }
    if (vine.tipSpeed() < Stage.VINE_AUTO_LAUNCH_SPEED) {
      return false;
    }
    if (Math.abs(vine.angle) < Stage.VINE_AUTO_LAUNCH_ANGLE) {
      return false;
    }
    return Math.sign(vine.angle) === Math.sign(vine.angularVelocity);
  }
  getBird(b) {
    let target = null;
    let best = Number.MAX_VALUE;
    for (let other of this.players) {
      if (other !== null && other.health > 0 && other !== b) {
        let d = Math.abs(other.x - b.x);
        if (d < best) {
          best = d;
          target = other;
        }
      }
    }
    return target;
  }
  drawResonanceHallArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    for (let i = 0; i < 640; i++) {
      let ratio = i / 640.0;
      g.setFill(Color.web("#09050C").interpolate(Color.web("#421226"), ratio));
      g.fillRect(0, i * 3000 / 640.0, 6000, 3000 / 640.0 + 3.0);
    }
    g.setFill(Color.web("#070509", 0.82));
    g.fillRect(0, 360, 6000, 2400 - 40);
    for (let tier = 0; tier < 4; tier++) {
      let y = 520.0 + tier * 360.0;
      let inset = 130.0 + tier * 80.0;
      g.setFill(Color.web(tier % 2 === 0 ? "#21101A" : "#170B13"));
      g.fillRoundRect(inset, y, 6000 - inset * 2.0, 190.0, 42, 42);
      g.setStroke(Color.web("#B17637", 0.62));
      g.setLineWidth(12.0);
      g.strokeLine(inset + 45.0, y + 38.0, 6000 - inset - 45.0, y + 38.0);
      for (let x = inset + 110.0; x < 6000 - inset - 80.0; x += 165.0) {
        let flicker = 0.68 + (ambientFx ? 0.16 * Math.sin(time * 1.7 + x * 0.013) : 0.0);
        g.setFill(Color.web("#FFD66B", flicker));
        g.fillOval(x, y + 82.0, 14.0, 14.0);
      }
    }
    g.setFill(Color.web("#4C0A21"));
    g.fillPolygon([0, 0, 1390, 1115, 660], [0, 2400 + 300, 2400 + 300, 920, 0], 5);
    g.fillPolygon([6000, 6000, 4610, 4885, 5340], [0, 2400 + 300, 2400 + 300, 920, 0], 5);
    g.setStroke(Color.web("#7E1736", 0.9));
    g.setLineWidth(24.0);
    for (let x of [170, 360, 550, 5450, 5640, 5830]) {
      g.strokeLine(x, 0, x < 1000 ? x + 470 : x - 470, 2400 + 220);
    }
    g.setFill(Color.web("#211319"));
    g.fillRect(640, 0, 6000 - 1280, 180);
    g.setStroke(Color.web("#D7A34C"));
    g.setLineWidth(20.0);
    g.strokeRoundRect(630, 40, 6000 - 1260, 2400 + 220, 100, 100);
    g.setStroke(Color.web("#6A3D2D", 0.8));
    g.setLineWidth(10.0);
    for (let x = 1100; x <= 4900; x += 380.0) { g.strokeLine(x, 170, x, 680); }
    let chandelierGlow = 0.76 + (ambientFx ? Math.sin(time * 1.35) * 0.12 : 0.0);
    g.setStroke(Color.web("#FFE082", chandelierGlow));
    g.setLineWidth(16.0);
    g.strokeLine(3000, 0, 3000, 290);
    g.strokeOval(2680, 270, 640, 210);
    for (let lamp = 0; lamp < 9; lamp++) {
      let angle = Math.PI * lamp / 8.0;
      let lx = 3000 - 290.0 * Math.cos(angle);
      let ly = 380.0 + 90.0 * Math.sin(angle);
      g.setFill(Color.web("#FFE082", chandelierGlow));
      g.fillOval(lx - 18.0, ly - 18.0, 36.0, 36.0);
    }
    g.setFill(Color.web("#160C10"));
    g.fillRect(720, 2400 - 128, 4560, 380);
    g.setStroke(Color.web("#4E2C24", 0.8));
    g.setLineWidth(7.0);
    for (let x = 760; x < 5260; x += 120.0) { g.strokeLine(x, 2400 - 128, x + 30, 2400 + 250); }
    this.drawResonanceHallPlatforms(g);
    let stageSurfaceY = 2400 - 220.0;
    for (let plate = 0; plate < Stage.RESONANCE_PLATE_X.length; plate++) {
      let strongestHold = 0;
      for (let i = 0; i < this.activePlayers; i++) {
        if (this.resonancePlateIndex[i] === plate) { strongestHold = Math.max(strongestHold, this.resonancePlateHoldFrames[i]); }
      }
      let charge = strongestHold / Stage.RESONANCE_PLATE_HOLD_FRAMES;
      let halo = 0.3 + charge * 0.62 + (ambientFx ? Math.sin(time * 3.0 + plate) * 0.05 : 0.0);
      g.setFill(Color.web("#FFE082", clamp(halo, 0.18, 0.95)));
      g.fillRoundRect(Stage.RESONANCE_PLATE_X[plate] - 148.0, stageSurfaceY - 14.0, 296.0, 18.0, 16, 16);
      g.setStroke(Color.web("#7BE3DF", 0.5 + charge * 0.45));
      g.setLineWidth(8.0 + charge * 6.0);
      g.strokeArc(Stage.RESONANCE_PLATE_X[plate] - 88.0 - charge * 18.0, stageSurfaceY - 70.0 - charge * 18.0, 176.0 + charge * 36.0, 70.0 + charge * 24.0, 12, 156, 'OPEN');
    }
  }
  drawStageCaptureBackdrop(g) {
    let top = null;
    let bottom = null;
    switch (this.selectedMap) {
      case 'DOCK': {
        {
          top = Color.web("#0F3047");
          bottom = Color.web("#0A171F");
        }
        break;
      }
      case 'ASHFALL_CATHEDRAL': {
        {
          top = Color.web("#09050A");
          bottom = Color.web("#F4511E");
        }
        break;
      }
      case 'FROSTBITE_FJORD': {
        {
          top = Color.web("#08142C");
          bottom = Color.web("#AEEBFF");
        }
        break;
      }
      case 'DESERT': {
        {
          top = Color.web("#F3A85A");
          bottom = Color.web("#D59A52");
        }
        break;
      }
      case 'BATTLEFIELD': {
        {
          top = Color.web("#10283E");
          bottom = Color.web("#D5D7B6");
        }
        break;
      }
      case 'PRISON': {
        {
          top = Color.web("#071018");
          bottom = Color.web("#05090D");
        }
        break;
      }
      case 'FOREST': {
        {
          top = Color.web("#87CEEB");
          bottom = Color.web("#E0F2F1");
        }
        break;
      }
      default: {
        {
          top = Color.web("#000011");
          bottom = Color.web("#000011");
        }
        break;
      }
    }
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0, top), new Stop(1, bottom)));
    g.fillRect(0, 0, this.WIDTH, this.HEIGHT);
  }
  drawSignalSpireArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    for (let i = 0; i < 640; i++) {
      let ratio = i / 640.0;
      g.setFill(Color.web("#01040D").interpolate(Color.web("#173558"), ratio));
      g.fillRect(0, i * 3000 / 640.0, 6000, 3000 / 640.0 + 3.0);
    }
    g.setFill(Color.web("#07111F", 0.9));
    for (let i = 0; i < 22; i++) {
      let x = i * 300.0 - 120.0;
      let h = 100.0 + (i % 6) * 48.0;
      g.fillRect(x, 2400 + 210.0 - h, 210.0, h);
      g.setFill(Color.web("#FBC02D", 0.22));
      for (let wy = 2400 + 238.0 - h; wy < 2400 + 175.0; wy += 44.0) {
        g.fillRect(x + 28.0, wy, 10.0, 17.0);
        g.fillRect(x + 78.0, wy, 10.0, 17.0);
      }
      g.setFill(Color.web("#07111F", 0.9));
    }
    g.setFill(Color.web("#B8D8E8", 0.11));
    for (let cloud = 0; cloud < 13; cloud++) {
      let cx = cloud * 520.0 - 160.0 + (ambientFx ? Math.sin(time * 0.12 + cloud) * 35.0 : 0.0);
      g.fillOval(cx, 2400 - 70.0 + (cloud % 3) * 55.0, 760.0, 230.0);
    }
    g.setStroke(Color.web("#516474"));
    g.setLineWidth(34.0);
    g.strokeLine(2740, 2400 + 260, 2930, 70);
    g.strokeLine(3260, 2400 + 260, 3070, 70);
    g.setLineWidth(14.0);
    for (let y = 180.0; y < 2400 + 80.0; y += 230.0) {
      let half = 58.0 + y * 0.085;
      g.strokeLine(3000 - half, y, 3000 + half, y + 220.0);
      g.strokeLine(3000 + half, y, 3000 - half, y + 220.0);
      g.strokeLine(3000 - half, y, 3000 + half, y);
    }
    g.setStroke(Color.web("#93A7B5", 0.65));
    g.setLineWidth(7.0);
    g.strokeLine(2930, 90, 1040, 2400 + 150);
    g.strokeLine(3070, 90, 5040, 2400 + 150);
    g.setFill(Color.web("#F44336", 0.65 + (ambientFx ? 0.32 * Math.sin(time * 4.0) : 0.0)));
    g.fillOval(2968, 64, 64, 64);
    this.drawSignalSpirePlatforms(g);
    this.drawSignalSpirePowerLines(g);
  }
  drawSignalSpirePowerLines(g) {
    for (let line = 0; line < Stage.SIGNAL_LANE_Y.length; line++) {
      let y = Stage.SIGNAL_LANE_Y[line];
      let state = !this.enabled ? 'DORMANT' : Stage.signalPowerLineState(this.simTick, line);
      let phase = Stage.signalPowerLinePhase(this.simTick, line);
      let warningProgress = state === 'WARNING' ? phase / Stage.SIGNAL_POWER_LINE_WARNING_FRAMES : 0.0;
      let pulse = 0.5 + 0.5 * Math.sin((this.simTick + line * 17) * 0.28);
      g.save();
      for (let anchorX of [Stage.SIGNAL_POWER_LINE_MIN_X, Stage.SIGNAL_POWER_LINE_MAX_X]) {
        let inward = anchorX === Stage.SIGNAL_POWER_LINE_MIN_X ? 1.0 : -1.0;
        g.setStroke(Color.web("#455A64"));
        g.setLineWidth(18.0);
        g.strokeLine(anchorX, y - 70.0, anchorX, y + 70.0);
        g.strokeLine(anchorX, y, anchorX + inward * 74.0, y);
        for (let insulator = -1; insulator <= 1; insulator++) {
          let ix = anchorX + inward * (25.0 + insulator * 17.0);
          g.setFill(Color.web("#D7CCC8"));
          g.fillOval(ix - 9.0, y - 17.0, 18.0, 34.0);
          g.setStroke(Color.web("#795548", 0.9));
          g.setLineWidth(3.0);
          g.strokeOval(ix - 9.0, y - 17.0, 18.0, 34.0);
        }
      }
      g.setStroke(Color.web("#05090D", 0.88));
      g.setLineWidth(18.0);
      g.strokeLine(Stage.SIGNAL_POWER_LINE_MIN_X, y, Stage.SIGNAL_POWER_LINE_MAX_X, y);
      g.setStroke(Color.web("#607D8B", 0.82));
      g.setLineWidth(5.0);
      g.strokeLine(Stage.SIGNAL_POWER_LINE_MIN_X, y, Stage.SIGNAL_POWER_LINE_MAX_X, y);
      if (state === 'WARNING') {
        let alpha = 0.3 + warningProgress * 0.46 + pulse * 0.14;
        g.setStroke(Color.web("#FFB300", clamp(alpha, 0.0, 0.94)));
        g.setLineWidth(18.0 + warningProgress * 10.0);
        g.strokeLine(Stage.SIGNAL_POWER_LINE_MIN_X, y, Stage.SIGNAL_POWER_LINE_MAX_X, y);
        g.setStroke(Color.web("#FFF176", 0.48 + warningProgress * 0.42));
        g.setLineWidth(4.0);
        g.setLineDashes(38.0, 28.0 - warningProgress * 12.0);
        g.strokeLine(Stage.SIGNAL_POWER_LINE_MIN_X, y, Stage.SIGNAL_POWER_LINE_MAX_X, y);
        g.setLineDashes();
        let signW = 460.0;
        let signX = (Stage.SIGNAL_POWER_LINE_MIN_X + Stage.SIGNAL_POWER_LINE_MAX_X - signW) * 0.5;
        g.setFill(Color.web("#160E02", 0.88));
        g.fillRoundRect(signX, y - 92.0, signW, 56.0, 18, 18);
        g.setStroke(Color.web("#FFD54F", 0.92));
        g.setLineWidth(4.0);
        g.strokeRoundRect(signX, y - 92.0, signW, 56.0, 18, 18);
        g.setFill(Color.web("#FFF59D"));
        g.setFont(Font.font("Consolas", 'BOLD', 25));
        g.setTextAlign('CENTER');
        g.fillText("! HIGH VOLTAGE \u2014 CHARGING !", signX + signW * 0.5, y - 55.0);
        g.setTextAlign('LEFT');
      } else { if (state === 'LIVE') {
        g.setStroke(Color.web("#00E5FF", 0.22 + pulse * 0.16));
        g.setLineWidth(46.0 + pulse * 8.0);
        g.strokeLine(Stage.SIGNAL_POWER_LINE_MIN_X, y, Stage.SIGNAL_POWER_LINE_MAX_X, y);
        g.setStroke(Color.web("#80DEEA", 0.9));
        g.setLineWidth(13.0);
        g.strokeLine(Stage.SIGNAL_POWER_LINE_MIN_X, y, Stage.SIGNAL_POWER_LINE_MAX_X, y);
        g.setStroke(Color.WHITE);
        g.setLineWidth(4.0);
        let previousX = Stage.SIGNAL_POWER_LINE_MIN_X;
        let previousY = y;
        let segment = 0;
        while (previousX < Stage.SIGNAL_POWER_LINE_MAX_X) {
          let nextX = Math.min(previousX + 96.0, Stage.SIGNAL_POWER_LINE_MAX_X);
          let nextY = nextX >= Stage.SIGNAL_POWER_LINE_MAX_X ? y : y + (((segment + this.simTick / 3) & 1) === 0 ? -15.0 : 15.0);
          g.strokeLine(previousX, previousY, nextX, nextY);
          previousX = nextX;
          previousY = nextY;
          segment++;
        }
      } }
      g.restore();
    }
  }
  drawSilentAmphitheaterArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    for (let i = 0; i < 640; i++) {
      let ratio = i / 640.0;
      g.setFill(Color.web("#010106").interpolate(Color.web("#211A34"), ratio));
      g.fillRect(0, i * 3000 / 640.0, 6000, 3000 / 640.0 + 3.0);
    }
    g.setStroke(Color.web("#4B4658", 0.72));
    for (let tier = 0; tier < 7; tier++) {
      let pad = 80.0 + tier * 220.0;
      g.setLineWidth(92.0 - tier * 7.0);
      g.strokeArc(pad, 260.0 + tier * 105.0, 6000 - pad * 2.0, 2520.0 - tier * 140.0, 8, 164, 'OPEN');
    }
    g.setStroke(Color.web("#13111A", 0.82));
    g.setLineWidth(9.0);
    for (let aisle = 0; aisle < 11; aisle++) {
      let angle = (20.0 + aisle * 14.0 * Math.PI / 180);
      g.strokeLine(3000 + Math.cos(angle) * 450.0, 1260 + Math.sin(angle) * 280.0, 3000 + Math.cos(angle) * 2900.0, 1100 + Math.sin(angle) * 2300.0);
    }
    let eclipsePulse = 0.6 + (ambientFx ? Math.sin(time * 0.75) * 0.08 : 0.0);
    g.setFill(Color.web("#07070C"));
    g.fillOval(2650, 130, 700, 700);
    g.setStroke(Color.web("#FFE082", eclipsePulse));
    g.setLineWidth(28.0);
    g.strokeOval(2650, 130, 700, 700);
    g.setStroke(Color.web("#887A9A", 0.56));
    g.setLineWidth(12.0);
    for (let spoke = 0; spoke < 12; spoke++) {
      let angle = spoke * Math.PI / 6.0;
      g.strokeLine(3000 + Math.cos(angle) * 370.0, 480 + Math.sin(angle) * 370.0, 3000 + Math.cos(angle) * 510.0, 480 + Math.sin(angle) * 510.0);
    }
    for (let x of [620, 1180, 4820, 5380]) {
      g.setFill(Color.web("#26232E"));
      g.fillRect(x - 54.0, 760.0, 108.0, 2400 - 520.0);
      g.fillPolygon([x - 118.0, x + 118.0, x + 72.0, x - 72.0], [760.0, 760.0, 590.0, 590.0], 4);
      g.setStroke(Color.web("#716979", 0.65));
      g.setLineWidth(18.0);
      g.strokeLine(x - 70.0, 600.0, x - 70.0, 390.0);
      g.strokeLine(x + 70.0, 600.0, x + 70.0, 390.0);
    }
    g.setFill(Color.web("#FFF59D", 0.055 + (ambientFx ? 0.018 * Math.sin(time) : 0.0)));
    g.fillOval(Stage.SILENT_FIELD_CENTER_X - Stage.SILENT_FIELD_RADIUS_X, Stage.SILENT_FIELD_CENTER_Y - Stage.SILENT_FIELD_RADIUS_Y, Stage.SILENT_FIELD_RADIUS_X * 2.0, Stage.SILENT_FIELD_RADIUS_Y * 2.0);
    g.setStroke(Color.web("#FFE082", 0.24));
    g.setLineWidth(12.0);
    g.setLineDashes(42.0, 28.0);
    g.strokeOval(Stage.SILENT_FIELD_CENTER_X - Stage.SILENT_FIELD_RADIUS_X, Stage.SILENT_FIELD_CENTER_Y - Stage.SILENT_FIELD_RADIUS_Y, Stage.SILENT_FIELD_RADIUS_X * 2.0, Stage.SILENT_FIELD_RADIUS_Y * 2.0);
    g.setLineDashes();
    this.drawSilentAmphitheaterPlatforms(g);
  }
  drawGlasswindCausewayArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    for (let band = 0; band < 240; band++) {
      let t = band / 239.0;
      let sky = Color.web("#020511").interpolate(Color.web("#22627B"), Math.pow(t, 1.35));
      g.setFill(sky);
      g.fillRect(0, band * 3000 / 240.0, 6000, 3000 / 240.0 + 3.0);
    }
    this.drawGlasswindSkyRelief(g, time, ambientFx);
    g.setFill(Color.web("#0B1A2A", 0.82));
    for (let peak = -1; peak < 9; peak++) {
      let x = peak * 780.0 - 180.0;
      let height = 520.0 + mod(peak * 173, 420);
      g.fillPolygon([x, x + 470.0, x + 940.0], [2400 + 220.0, 2400 - height, 2400 + 220.0], 3);
    }
    g.setFill(Color.web("#DDF7FF", 0.1));
    for (let cloud = 0; cloud < 11; cloud++) {
      let drift = ambientFx ? Math.sin(time * 0.14 + cloud * 0.8) * 90.0 : 0.0;
      g.fillOval(cloud * 630.0 - 360.0 + drift, 720.0 + (cloud % 3) * 220.0, 1020.0, 270.0);
    }
    let bridgeArt = GlasswindCausewayGeometry.create(this.battlefieldIslandY);
    this.drawGlasswindPylons(g);
    this.drawGlasswindSuspension(g, bridgeArt);
    this.drawGlasswindTurbineMount(g, 500.0, this.battlefieldIslandY - 560.0, false);
    this.drawGlasswindTurbineMount(g, 5500.0, this.battlefieldIslandY - 560.0, true);
    this.drawGlasswindTurbine(g, 500.0, this.battlefieldIslandY - 560.0, 230.0, time);
    this.drawGlasswindTurbine(g, 5500.0, this.battlefieldIslandY - 560.0, 230.0, -time * 0.92);
    let prismReflection = this.classicModeActive && this.classicEncounter !== null && this.classicSelectedBird === 'RAZORBILL' && this.classicEncounter.style === 'RAZORBILL_REFLECTION';
    if (prismReflection) { this.drawGlasswindPrismWeather(g, time, ambientFx); }
    let gustWarning = this.enabled && this.isGlasswindGustWarning();
    let gustActive = this.enabled && this.isGlasswindGustActive();
    let direction = this.glasswindGustDirection();
    if (gustWarning || gustActive) {
      let gust = gustActive ? Color.web("#E4FBFF", 0.58) : Color.web("#FFD54F", 0.42);
      g.setStroke(gust);
      g.setLineWidth(gustActive ? 10.0 : 5.0);
      for (let streak = 0; streak < 18; streak++) {
        let y = 540.0 + streak * 92.0;
        let offset = ambientFx ? mod(Math.trunc((time * 340.0 + streak * 211.0)), 900) : streak * 40.0;
        let x = direction > 0 ? -300.0 + offset * 7.0 : 6000 + 300.0 - offset * 7.0;
        g.strokeLine(x, y, x + direction * (gustActive ? 360.0 : 150.0), y - 28.0);
      }
      g.setFill(gustActive ? Color.WHITE : Color.web("#FFE082"));
      g.setFont(Font.font("Consolas", 'BOLD', 34));
      g.setTextAlign('CENTER');
      g.fillText(gustActive ? (direction > 0 ? "CROSSWIND  >>>" : "<<<  CROSSWIND") : "TURBINES CHARGING", 3000.0, 320.0);
      g.setTextAlign('LEFT');
    }
    this.drawGlasswindCausewayStructure(g, bridgeArt);
    this.drawGlasswindPlatforms(g);
    this.drawGlasswindDeckDetails(g, gustWarning, gustActive, direction);
  }
  drawGlasswindPylons(g) {
    for (let towerX of [GlasswindCausewayGeometry.LEFT_TOWER_X, GlasswindCausewayGeometry.RIGHT_TOWER_X]) {
      let outside = towerX < GlasswindCausewayGeometry.MIRROR_AXIS_X ? -1.0 : 1.0;
      g.setFill(Color.web("#0A1B28", 0.98));
      g.fillPolygon([towerX - 208.0, towerX + 208.0, towerX + 145.0, towerX - 145.0], [2400 + 165.0, 2400 + 165.0, GlasswindCausewayGeometry.TOWER_CABLE_Y, GlasswindCausewayGeometry.TOWER_CABLE_Y], 4);
      g.setFill(Color.web("#173748"));
      g.fillPolygon([towerX - 164.0, towerX - 82.0, towerX - 45.0, towerX - 116.0], [2400 + 150.0, 2400 + 150.0, GlasswindCausewayGeometry.TOWER_CABLE_Y + 28.0, GlasswindCausewayGeometry.TOWER_CABLE_Y + 28.0], 4);
      g.fillPolygon([towerX + 82.0, towerX + 164.0, towerX + 116.0, towerX + 45.0], [2400 + 150.0, 2400 + 150.0, GlasswindCausewayGeometry.TOWER_CABLE_Y + 28.0, GlasswindCausewayGeometry.TOWER_CABLE_Y + 28.0], 4);
      g.setStroke(Color.web("#87C9D9", 0.78));
      g.setLineWidth(13.0);
      g.strokeLine(towerX - 116.0, GlasswindCausewayGeometry.TOWER_CABLE_Y + 28.0, towerX - 164.0, 2400 + 150.0);
      g.strokeLine(towerX + 116.0, GlasswindCausewayGeometry.TOWER_CABLE_Y + 28.0, towerX + 164.0, 2400 + 150.0);
      for (let y = 620.0; y <= this.battlefieldIslandY - 120.0; y += 245.0) {
        let halfWidth = 120.0 + (y - 620.0) * 0.015;
        g.setLineWidth(8.0);
        g.strokeLine(towerX - halfWidth, y, towerX + halfWidth, y);
        g.strokeLine(towerX - halfWidth, y, towerX + halfWidth, y + 150.0);
        g.strokeLine(towerX + halfWidth, y, towerX - halfWidth, y + 150.0);
      }
      g.setFill(Color.web("#B7E8F0"));
      g.fillRoundRect(towerX - 190.0, GlasswindCausewayGeometry.TOWER_CABLE_Y - 38.0, 380.0, 76.0, 22.0, 22.0);
      g.setFill(Color.web("#173747"));
      g.fillRoundRect(towerX - 145.0, GlasswindCausewayGeometry.TOWER_CABLE_Y - 18.0, 290.0, 36.0, 14.0, 14.0);
      g.setStroke(Color.web("#DDF8FF", 0.82));
      g.setLineWidth(7.0);
      g.strokeOval(towerX + outside * 148.0 - 18.0, GlasswindCausewayGeometry.TOWER_CABLE_Y - 18.0, 36.0, 36.0);
    }
  }
  drawGlasswindSuspension(g, layout) {
    g.setStroke(Color.web("#85BBC9", 0.46));
    g.setLineWidth(5.0);
    for (let hanger of layout.hangers) { this.strokeGlasswindSegment(g, hanger); }
    g.setStroke(Color.web("#07141E", 0.86));
    g.setLineWidth(24.0);
    for (let span of layout.cableSpans) { this.strokeGlasswindPolyline(g, span); }
    g.setStroke(Color.web("#B5E5F0", 0.84));
    g.setLineWidth(11.0);
    for (let span of layout.cableSpans) { this.strokeGlasswindPolyline(g, span); }
    for (let anchor of layout.allowedOpenEndpoints.slice(0, 2)) {
      g.setFill(Color.web("#102B3A"));
      g.fillRoundRect(anchor.x - 50.0, anchor.y - 38.0, 100.0, 76.0, 18.0, 18.0);
      g.setStroke(Color.web("#B5E5F0", 0.72));
      g.setLineWidth(7.0);
      g.strokeRoundRect(anchor.x - 50.0, anchor.y - 38.0, 100.0, 76.0, 18.0, 18.0);
    }
  }
  drawGlasswindTurbineMount(g, cx, cy, rightSide) {
    let deckJointX = rightSide ? GlasswindCausewayGeometry.RIGHT_DECK_X : GlasswindCausewayGeometry.LEFT_DECK_X;
    g.setStroke(Color.web("#4B7485", 0.84));
    g.setLineWidth(18.0);
    g.strokeLine(cx, cy + 74.0, deckJointX, this.battlefieldIslandY);
    g.setLineWidth(9.0);
    g.strokeLine(cx - 70.0, cy + 58.0, deckJointX, this.battlefieldIslandY);
    g.strokeLine(cx + 70.0, cy + 58.0, deckJointX, this.battlefieldIslandY);
    g.setFill(Color.web("#102A38"));
    g.fillRoundRect(deckJointX - 72.0, this.battlefieldIslandY - 22.0, 144.0, 44.0, 16.0, 16.0);
    g.setStroke(Color.web("#9ADBE8", 0.7));
    g.setLineWidth(5.0);
    g.strokeRoundRect(deckJointX - 72.0, this.battlefieldIslandY - 22.0, 144.0, 44.0, 16.0, 16.0);
  }
  strokeGlasswindPolyline(g, points) {
    let x = Array(points.length).fill(0);
    let y = Array(points.length).fill(0);
    for (let index = 0; index < points.length; index++) {
      x[index] = points[index].x;
      y[index] = points[index].y;
    }
    g.strokePolyline(x, y, points.length);
  }
  strokeGlasswindSegment(g, segment) {
    g.strokeLine(segment.start.x, segment.start.y, segment.end.x, segment.end.y);
  }
  drawMidnightWorkshopArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.55) : 0.5;
    let giftVault = this.activeArenaGeometryVariant === 'GIFT_VAULT';
    let bellVault = this.activeArenaGeometryVariant === 'BELLKEEPER_VAULT';
    let accent = giftVault ? Color.web("#80CBC4") : bellVault ? Color.web("#FFD166") : Color.web("#CE93D8");
    let top = bellVault ? Color.web("#07030D") : Color.web("#040B17");
    let bottom = giftVault ? Color.web("#123733") : bellVault ? Color.web("#28121E") : Color.web("#24112F");
    for (let band = 0; band < 220; band++) {
      let t = band / 219.0;
      g.setFill(top.interpolate(bottom, t));
      g.fillRect(0, band * 3000 / 220.0, 6000, 3000 / 220.0 + 3.0);
    }
    g.setFill(Color.web("#FFF3C4", 0.16));
    g.fillOval(4610.0, 170.0, 860.0, 860.0);
    g.setFill(top.deriveColor(0, 1, 1.08, 0.98));
    g.fillOval(4790.0, 90.0, 800.0, 800.0);
    g.setFill(Color.web("#FFF8D8", 0.52));
    for (let star = 0; star < 34; star++) {
      let sx = 130.0 + mod(star * 733, 5720);
      let sy = 95.0 + mod(star * 257, 1080);
      let sr = star % 7 === 0 ? 11.0 : 5.0;
      g.fillOval(sx - sr, sy - sr, sr * 2.0, sr * 2.0);
    }
    for (let tower = 0; tower < 10; tower++) {
      let x = -170.0 + tower * 650.0;
      let width = 420.0 + (tower % 3) * 70.0;
      let h = 640.0 + mod(tower * 239, 690);
      let roofY = 2400 - h;
      g.setFill(Color.web(tower % 2 === 0 ? "#080B14" : "#0D0B18", 0.95));
      g.fillRect(x, roofY, width, h + 300.0);
      if (tower % 3 === 1) {
        g.fillRect(x + width * 0.58, roofY - 330.0, 105.0, 340.0);
        g.setFill(Color.web("#2B2032", 0.95));
        g.fillRoundRect(x + width * 0.58 - 24.0, roofY - 360.0, 153.0, 48.0, 18.0, 18.0);
        g.setFill(Color.web("#B0BEC5", 0.08));
        g.fillOval(x + width * 0.48, roofY - 520.0, 280.0, 120.0);
        g.fillOval(x + width * 0.68, roofY - 650.0, 360.0, 145.0);
      }
      g.setFill(Color.web("#FFCC80", 0.16 + pulse * 0.07));
      for (let wy = roofY + 90.0; wy < 2400 - 80.0; wy += 130.0) {
        for (let wx = x + 65.0; wx < x + width - 55.0; wx += 125.0) {
          g.fillRoundRect(wx, wy, 42.0, 23.0, 5.0, 5.0);
        }
      }
    }
    let wallTop = 2400 - 1300.0;
    g.setFill(Color.web(giftVault ? "#142C2B" : bellVault ? "#1F1421" : "#171522", 0.84));
    g.fillRect(0.0, wallTop, 6000, 1720.0);
    g.setStroke(Color.web("#4E4055", 0.55));
    g.setLineWidth(13.0);
    for (let x = 120.0; x < 6000; x += 620.0) {
      g.strokeLine(x, wallTop, x, 2400 + 280.0);
      g.strokeLine(x, wallTop + 140.0, x + 620.0, wallTop + 520.0);
      g.strokeLine(x + 620.0, wallTop + 140.0, x, wallTop + 520.0);
    }
    g.setStroke(accent.deriveColor(0, 0.75, 0.68, 0.2));
    g.setLineWidth(6.0);
    for (let y = wallTop + 110.0; y < 2400 + 200.0; y += 310.0) {
      g.strokeLine(0.0, y, 6000, y);
    }
    this.drawMidnightWorkshopGears(g, accent, time, ambientFx);
    let supportFloor = 2400 + 280.0;
    for (let p of this.platforms) {
      if (p.y >= 2400 + 100.0) { continue; }
      let supportX = p.x + p.w * 0.5;
      let supportW = Math.min(150.0, p.w * 0.27);
      let supportBottom = Math.min(supportFloor, p.y + p.h + 390.0);
      g.setFill(Color.web("#0B0C13", 0.96));
      g.fillRect(supportX - supportW * 0.5, p.y + p.h, supportW, Math.max(0.0, supportFloor - p.y - p.h));
      g.setStroke(Color.web("#8D6E43", 0.72));
      g.setLineWidth(10.0);
      g.strokeLine(p.x + 32.0, p.y + p.h + 7.0, supportX, supportBottom);
      g.strokeLine(p.x + p.w - 32.0, p.y + p.h + 7.0, supportX, supportBottom);
      this.drawMidnightWorkshopConveyor(g, p, accent, giftVault, bellVault);
    }
    if (!giftVault && !bellVault) {
      let cycle = !this.enabled ? 0 : mod(Math.trunc(this.simTick), 420);
      let warning = cycle >= 280 && cycle < 340;
      let active = cycle >= 340 && cycle < 368;
      for (let x of Stage.MIDNIGHT_PRESS_X) {
        this.drawMidnightWorkshopPress(g, x, warning, active, pulse);
      }
    }
    if (bellVault) {
      g.setFill(Color.web("#050208", 0.72));
      g.fillOval(2170.0, 130.0, 1660.0, 1660.0);
      g.setStroke(Color.web("#FFD166", 0.62 + pulse * 0.2));
      g.setLineWidth(30.0);
      g.strokeOval(2230.0, 190.0, 1540.0, 1540.0);
      g.strokeLine(3000.0, 0.0, 3000.0, 300.0);
      g.setLineWidth(14.0);
      for (let mark = 0; mark < 12; mark++) {
        let angle = mark * Math.PI / 6.0 - Math.PI / 2.0;
        g.strokeLine(3000.0 + Math.cos(angle) * 690.0, 960.0 + Math.sin(angle) * 690.0, 3000.0 + Math.cos(angle) * 760.0, 960.0 + Math.sin(angle) * 760.0);
      }
      let handAngle = -Math.PI / 2.0 + pulse * 0.18;
      g.strokeLine(3000.0, 960.0, 3000.0 + Math.cos(handAngle) * 520.0, 960.0 + Math.sin(handAngle) * 520.0);
      g.setFill(Color.web("#FFD166"));
      g.fillOval(2940.0, 900.0, 120.0, 120.0);
    }
  }
  drawCarrionExchangeArena(g, ambientFx) {
    let sorting = this.activeArenaGeometryVariant === 'SORTING_FLOOR';
    let core = this.activeArenaGeometryVariant === 'RECLAMATION_CORE';
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.8) : 0.5;
    let accent = core ? Color.web("#FF8A3D") : sorting ? Color.web("#69E6D0") : Color.web("#E7B85B");
    this.drawCarrionExchangeSky(g, core, sorting, pulse);
    this.drawCarrionDeadCity(g, core, sorting, pulse);
    if (core) { this.drawCarrionReclamationCore(g, time, ambientFx, pulse); }
    this.drawCarrionOverheadWorks(g, accent, core, sorting);
    if (sorting) {
      this.drawCarrionSortingLine(g, accent, pulse);
    } else { if (!core) {
      this.drawCarrionMarketBackground(g, accent, pulse);
    } }
    this.drawCarrionExchangePlatforms(g, accent, core, sorting);
    if (!core) {
      let cycle = !this.enabled ? 0 : mod(Math.trunc(this.simTick), 360);
      let warning = cycle >= 230 && cycle < 290;
      let active = cycle >= 290 && cycle < 326;
      for (let magnetX of Stage.CARRION_MAGNET_X) {
        this.drawCarrionMagnet(g, magnetX, warning, active, pulse, sorting);
      }
    }
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0, Color.TRANSPARENT), new Stop(1, Color.web(core ? "#FF4D1F" : "#C47A43", 0.2))));
    g.fillRect(0.0, 2400 + 100.0, 6000, 3000 - 2400 - 100.0);
    g.setTextAlign('LEFT');
    g.setLineDashes();
  }
  drawStormglassRefineryArena(g, ambientFx) {
    let supercell = this.activeArenaGeometryVariant === 'EYE_OF_THE_SUPERCELL';
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.35) : 0.55;
    let crystal = Color.web(supercell ? "#7DF9FF" : "#49CFFF");
    let cobalt = Color.web(supercell ? "#315DFF" : "#176FAE");
    let amber = Color.web("#FFCB5C");
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0, Color.web(supercell ? "#020611" : "#071425")), new Stop(0.48, Color.web(supercell ? "#112559" : "#123A58")), new Stop(0.78, Color.web(supercell ? "#314D78" : "#2C6278")), new Stop(1, Color.web("#061520"))));
    g.fillRect(0.0, 0.0, 6000, 3000);
    g.setFill(Color.web("#BFEAFF", 0.1));
    for (let cloud = 0; cloud < 11; cloud++) {
      let x = -180.0 + cloud * 610.0;
      let y = 210.0 + (cloud % 3) * 130.0;
      g.fillOval(x, y, 820.0, 250.0);
    }
    g.setFill(Color.web("#071722", 0.86));
    for (let tower = 0; tower < 12; tower++) {
      let x = tower * 540.0 - 180.0;
      let h = 520.0 + (tower % 4) * 170.0;
      g.fillRect(x, 2400 - 260.0 - h, 290.0, h + 260.0);
      g.setStroke(crystal.deriveColor(0, 0.65, 1.0, 0.18));
      g.setLineWidth(7.0);
      g.strokeLine(x + 42.0, 2400 - 250.0 - h, x + 42.0, 2400 - 80.0);
      g.strokeLine(x + 248.0, 2400 - 250.0 - h, x + 248.0, 2400 - 80.0);
    }
    for (let turbine = 0; turbine < 4; turbine++) {
      let cx = 860.0 + turbine * 1430.0;
      let cy = 830.0 + (turbine % 2) * 90.0;
      let radius = supercell ? 330.0 : 285.0;
      g.setFill(Color.web("#06131F", 0.8));
      g.fillOval(cx - radius, cy - radius, radius * 2.0, radius * 2.0);
      g.setStroke(crystal.deriveColor(0, 0.88, 1.0, 0.28 + pulse * 0.14));
      g.setLineWidth(18.0);
      g.strokeOval(cx - radius, cy - radius, radius * 2.0, radius * 2.0);
      for (let blade = 0; blade < 6; blade++) {
        let angle = blade * Math.PI / 3.0 + time * (supercell ? 0.18 : 0.08);
        let innerX = cx + Math.cos(angle) * 58.0;
        let innerY = cy + Math.sin(angle) * 58.0;
        let outerX = cx + Math.cos(angle) * (radius - 34.0);
        let outerY = cy + Math.sin(angle) * (radius - 34.0);
        g.strokeLine(innerX, innerY, outerX, outerY);
      }
      g.setFill(cobalt.deriveColor(0, 0.95, 1.0, 0.88));
      g.fillOval(cx - 58.0, cy - 58.0, 116.0, 116.0);
      g.setFill(Color.WHITE.deriveColor(0, 1, 1, 0.78));
      g.fillOval(cx - 20.0, cy - 20.0, 40.0, 40.0);
    }
    if (supercell) {
      let cx = 3000.0;
      let cy = 760.0;
      for (let ring = 0; ring < 5; ring++) {
        let radiusX = 620.0 + ring * 170.0;
        let radiusY = 220.0 + ring * 74.0;
        g.setStroke(crystal.deriveColor(0, 0.82, 1.0, 0.1 + ring * 0.025));
        g.setLineWidth(22.0 - ring * 2.0);
        g.strokeOval(cx - radiusX, cy - radiusY, radiusX * 2.0, radiusY * 2.0);
      }
      g.setFill(Color.web("#DDFBFF", 0.16 + pulse * 0.08));
      g.fillOval(cx - 370.0, cy - 180.0, 740.0, 360.0);
    }
    g.setStroke(Color.web("#183341"));
    g.setLineWidth(24.0);
    for (let platform of this.platforms) {
      if (platform.y >= 2400 + 80.0) { continue; }
      let center = platform.x + platform.w * 0.5;
      let supportEnd = Math.max(platform.y + 160.0, 2400 + 180.0);
      g.strokeLine(platform.x + 38.0, platform.y + platform.h, center, supportEnd);
      g.strokeLine(platform.x + platform.w - 38.0, platform.y + platform.h, center, supportEnd);
    }
    g.setFill(Color.web("#0B1A24"));
    g.setStroke(Color.web("#345A68"));
    g.setLineWidth(7.0);
    for (let platform of this.platforms) {
      g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 22.0, 22.0);
      g.strokeRoundRect(platform.x, platform.y, platform.w, platform.h, 22.0, 22.0);
      g.setFill(new LinearGradient(platform.x, 0, platform.x + platform.w, 0, false, 'NO_CYCLE', new Stop(0, cobalt.deriveColor(0, 0.72, 0.72, 0.78)), new Stop(0.5, crystal.deriveColor(0, 0.86, 1.0, 0.92)), new Stop(1, cobalt.deriveColor(0, 0.72, 0.72, 0.78))));
      g.fillRoundRect(platform.x + 14.0, platform.y + 12.0, Math.max(0.0, platform.w - 28.0), Math.min(17.0, platform.h * 0.25), 8.0, 8.0);
      g.setFill(Color.web("#0B1A24"));
    }
    this.drawStormglassInstalledArcs(g, crystal, amber, supercell);
    g.setFill(new LinearGradient(0, 2400, 0, 3000, false, 'NO_CYCLE', new Stop(0, Color.web("#164A61", 0.86)), new Stop(1, Color.web("#02070C"))));
    g.fillRect(0.0, 2400 + 116.0, 6000, 3000 - 2400 - 116.0);
    g.setStroke(Color.web("#79D6F2", 0.24));
    g.setLineWidth(8.0);
    for (let wave = 0; wave < 9; wave++) {
      let y = 2400 + 180.0 + wave * 82.0;
      g.strokeArc(-160.0 + (wave % 2) * 210.0, y, 6000 + 320.0, 150.0, 8.0, 164.0, 'OPEN');
    }
  }
  drawStormglassInstalledArcs(g, crystal, amber, supercell) {
    for (let line = 0; line < Stage.STORMGLASS_ARC_Y.length; line++) {
      let minX = Stage.STORMGLASS_ARC_MIN_X[line];
      let maxX = Stage.STORMGLASS_ARC_MAX_X[line];
      let y = Stage.STORMGLASS_ARC_Y[line] - (supercell ? 28.0 : 0.0);
      let state = !this.enabled ? 'DORMANT' : Stage.stormglassArcState(this.simTick, line);
      g.setStroke(Color.web("#172B35"));
      g.setLineWidth(18.0);
      g.strokeLine(minX, y, maxX, y);
      g.setStroke(Color.web("#607D87"));
      g.setLineWidth(5.0);
      g.strokeLine(minX, y, maxX, y);
      for (let anchorX of [minX, maxX]) {
        g.setFill(Color.web("#0A151D"));
        g.fillRoundRect(anchorX - 48.0, y - 72.0, 96.0, 144.0, 18.0, 18.0);
        g.setStroke(state === 'WARNING' ? amber : crystal.deriveColor(0, 0.75, 1.0, 0.62));
        g.setLineWidth(7.0);
        g.strokeRoundRect(anchorX - 48.0, y - 72.0, 96.0, 144.0, 18.0, 18.0);
      }
      if (state === 'WARNING') {
        let flash = 0.44 + 0.34 * Math.sin(this.simTick * 0.31 + line);
        g.setStroke(amber.deriveColor(0, 1, 1, flash));
        g.setLineWidth(12.0);
        g.strokeLine(minX, y, maxX, y);
      } else { if (state === 'LIVE') {
        g.setStroke(crystal);
        g.setLineWidth(13.0);
        g.strokeLine(minX, y, maxX, y);
        g.setStroke(Color.WHITE.deriveColor(0, 1, 1, 0.92));
        g.setLineWidth(5.0);
        let previousX = minX;
        let previousY = y;
        while (previousX < maxX) {
          let nextX = Math.min(maxX, previousX + 82.0);
          let nextY = nextX >= maxX ? y : y + ((Math.trunc(((previousX - minX) / 82.0)) + line) % 2 === 0 ? -24.0 : 24.0);
          g.strokeLine(previousX, previousY, nextX, nextY);
          previousX = nextX;
          previousY = nextY;
        }
      } }
    }
  }
  drawOneiricObservatoryArena(g, ambientFx) {
    let waking = this.activeArenaGeometryVariant === 'WAKING_CHAMBER';
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.15) : 0.55;
    let glass = Color.web(waking ? "#8EFFE7" : "#67D7FF");
    let gold = Color.web(waking ? "#FFE9A6" : "#F5C96A");
    let violet = Color.web(waking ? "#D78CEB" : "#9276D8");
    this.drawOneiricDeepSky(g, waking, glass, gold, violet, pulse);
    this.drawOneiricCloudHorizon(g, waking, glass, violet);
    this.drawOneiricObservatoryCampus(g, waking, glass, gold, violet, pulse);
    this.drawOneiricGrandOrrery(g, waking, glass, gold, violet, pulse);
    if (waking) { this.drawOneiricLucidConduits(g, glass, gold, pulse); }
    this.drawOneiricTerraceSupports(g, glass, gold);
    this.drawOneiricTerraces(g, waking, glass, gold);
    if (waking) { this.drawOneiricWakingGate(g, glass, gold, pulse); }
    g.setTextAlign('LEFT');
    g.setLineDashes();
  }
  drawOneiricDeepSky(g, waking, glass, gold, violet, pulse) {
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0, Color.web(waking ? "#090720" : "#030513")), new Stop(0.42, Color.web(waking ? "#271448" : "#10122F")), new Stop(0.76, Color.web(waking ? "#743F78" : "#29204B")), new Stop(1, Color.web(waking ? "#C77C91" : "#41305E"))));
    g.fillRect(0.0, 0.0, 6000, 3000);
    g.setFill(violet.deriveColor(0, 0.74, 1.0, waking ? 0.12 : 0.08));
    g.fillOval(-980.0, 230.0, 4500.0, 1080.0);
    g.fillOval(3240.0, 130.0, 3700.0, 1260.0);
    g.setFill(glass.deriveColor(0, 0.7, 1.0, 0.055));
    g.fillOval(980.0, 30.0, 4180.0, 820.0);
    let moonX = waking ? 660.0 : 560.0;
    let moonY = waking ? 245.0 : 175.0;
    let moonSize = waking ? 770.0 : 920.0;
    g.setFill(glass.deriveColor(0, 0.62, 1.0, 0.075 + pulse * 0.025));
    g.fillOval(moonX - 105.0, moonY - 105.0, moonSize + 210.0, moonSize + 210.0);
    g.setFill(new RadialGradient(0, 0, moonX + moonSize * 0.38, moonY + moonSize * 0.34, moonSize * 0.56, false, 'NO_CYCLE', new Stop(0, Color.web(waking ? "#FFF4D2" : "#D9F4FF", 0.9)), new Stop(0.64, Color.web(waking ? "#DCA8CE" : "#7E91C7", 0.72)), new Stop(1, Color.web("#35264F", 0.16))));
    g.fillOval(moonX, moonY, moonSize, moonSize);
    g.setFill(Color.web(waking ? "#271448" : "#080A20", 0.96));
    g.fillOval(moonX + moonSize * 0.23, moonY - moonSize * 0.06, moonSize, moonSize);
    g.setStroke(gold.deriveColor(0, 0.75, 1.0, 0.34));
    g.setLineWidth(11.0);
    g.strokeArc(moonX - 30.0, moonY - 30.0, moonSize + 60.0, moonSize + 60.0, 96.0, 176.0, 'OPEN');
    for (let star = 0; star < 190; star++) {
      let x = mod(star * 877 + 193, 6000);
      let y = 45.0 + mod(star * 379 + 71, 1620);
      let size = 3.0 + mod(star * 17, 8);
      let starColor = star % 13 === 0 ? gold : star % 7 === 0 ? glass : Color.WHITE;
      g.setFill(starColor.deriveColor(0, 0.72, 1.0, 0.28 + (star % 5) * 0.1));
      g.fillOval(x, y, size, size);
    }
    for (let star = 0; star < 12; star++) {
      let angle = star * Math.PI / 6.0 - Math.PI / 2.0;
      let x = 3000.0 + Math.cos(angle) * 1760.0;
      let y = 760.0 + Math.sin(angle) * 640.0;
      let flare = star === 11 ? 34.0 : 20.0 + (star % 3) * 4.0;
      g.setStroke(star === 11 ? gold : glass.deriveColor(0, 0.8, 1.0, 0.66));
      g.setLineWidth(star === 11 ? 8.0 : 5.0);
      g.strokeLine(x - flare, y, x + flare, y);
      g.strokeLine(x, y - flare, x, y + flare);
      g.setFill(Color.WHITE.deriveColor(0, 1, 1, 0.86));
      g.fillOval(x - 7.0, y - 7.0, 14.0, 14.0);
    }
  }
  drawOneiricCloudHorizon(g, waking, glass, violet) {
    let horizonY = this.battlefieldIslandY + 80.0;
    for (let layer = 0; layer < 3; layer++) {
      let y = horizonY - 350.0 + layer * 175.0;
      let cloud = (layer === 1 ? glass : violet).deriveColor(0, 0.52, 1.0, (waking ? 0.13 : 0.085) + layer * 0.025);
      g.setFill(cloud);
      for (let cloudIndex = 0; cloudIndex < 9; cloudIndex++) {
        let x = -620.0 + cloudIndex * 760.0 + (layer % 2) * 240.0;
        let width = 1030.0 + (cloudIndex % 3) * 190.0;
        g.fillOval(x, y + (cloudIndex % 2) * 56.0, width, 280.0 + layer * 55.0);
      }
    }
    for (let tower = 0; tower < 11; tower++) {
      let x = -180.0 + tower * 610.0;
      let width = 300.0 + (tower % 3) * 64.0;
      let height = 500.0 + mod(tower * 281, 460);
      let top = this.battlefieldIslandY + 110.0 - height;
      g.setFill(Color.web(waking ? "#241936" : "#080B1C", 0.92));
      g.fillRect(x, top + 95.0, width, height + 390.0);
      g.fillOval(x - 42.0, top, width + 84.0, 190.0);
      g.setStroke(violet.deriveColor(0, 0.62, 0.78, 0.28));
      g.setLineWidth(11.0);
      g.strokeArc(x - 42.0, top, width + 84.0, 190.0, 0, 180, 'OPEN');
      g.strokeLine(x + width * 0.5, top - 105.0, x + width * 0.5, top + 10.0);
      g.setFill(glass.deriveColor(0, 0.72, 0.8, 0.19));
      for (let windowY = top + 230.0; windowY < this.battlefieldIslandY; windowY += 145.0) {
        g.fillRoundRect(x + width * 0.24, windowY, width * 0.52, 20.0, 10.0, 10.0);
      }
    }
  }
  drawOneiricObservatoryCampus(g, waking, glass, gold, violet, pulse) {
    let floorY = this.battlefieldIslandY;
    g.setFill(Color.web(waking ? "#181127" : "#060A18", 0.98));
    g.fillRoundRect(500.0, floorY - 72.0, 5000.0, 3000 - floorY + 180.0, 54.0, 54.0);
    g.setStroke(violet.deriveColor(0, 0.68, 0.82, 0.72));
    g.setLineWidth(20.0);
    g.strokeLine(540.0, floorY - 54.0, 5460.0, floorY - 54.0);
    for (let bay = 0; bay < 8; bay++) {
      let x = 620.0 + bay * 600.0;
      let width = 520.0;
      g.setFill(Color.web(waking ? "#241A34" : "#0B1023"));
      g.fillRoundRect(x, floorY + 45.0, width, 620.0, 26.0, 26.0);
      g.setStroke(Color.web(waking ? "#885E83" : "#3C476A", 0.74));
      g.setLineWidth(10.0);
      g.strokeRoundRect(x, floorY + 45.0, width, 620.0, 26.0, 26.0);
      g.setFill(glass.deriveColor(0, 0.68, 0.92, 0.16 + pulse * 0.035));
      g.fillRoundRect(x + 82.0, floorY + 150.0, width - 164.0, 150.0, 72.0, 72.0);
      g.setStroke(gold.deriveColor(0, 0.66, 0.9, 0.42));
      g.setLineWidth(7.0);
      g.strokeRoundRect(x + 82.0, floorY + 150.0, width - 164.0, 150.0, 72.0, 72.0);
      for (let rib = 1; rib <= 3; rib++) {
        let ribX = x + rib * width / 4.0;
        g.strokeLine(ribX, floorY + 70.0, ribX, 3000);
      }
    }
    g.setFill(Color.web(waking ? "#21152F" : "#090D20", 0.98));
    g.fillOval(2030.0, floorY - 850.0, 1940.0, 1350.0);
    g.fillRect(2030.0, floorY - 160.0, 1940.0, 760.0);
    g.setStroke(violet.deriveColor(0, 0.72, 1.0, 0.72));
    g.setLineWidth(24.0);
    g.strokeArc(2030.0, floorY - 850.0, 1940.0, 1350.0, 0, 180, 'OPEN');
    g.setStroke(gold.deriveColor(0, 0.76, 1.0, 0.56));
    g.setLineWidth(10.0);
    for (let rib = 1; rib < 6; rib++) {
      let x = 2030.0 + rib * 1940.0 / 6.0;
      g.strokeLine(3000.0, floorY - 838.0, x, floorY - 160.0);
    }
    this.drawOneiricTelescopeHouse(g, 760.0, floorY - 270.0, false, glass, gold);
    this.drawOneiricTelescopeHouse(g, 4520.0, floorY - 270.0, true, glass, gold);
  }
  drawOneiricTelescopeHouse(g, x, y, facesRight, glass, gold) {
    g.setFill(Color.web("#070B19", 0.98));
    g.fillRect(x, y + 105.0, 720.0, 360.0);
    g.fillOval(x, y, 720.0, 260.0);
    g.setStroke(glass.deriveColor(0, 0.72, 0.92, 0.54));
    g.setLineWidth(16.0);
    g.strokeArc(x, y, 720.0, 260.0, 0, 180, 'OPEN');
    let pivotX = x + 360.0;
    let pivotY = y + 92.0;
    let direction = facesRight ? 1.0 : -1.0;
    g.setStroke(Color.web("#1F2842"));
    g.setLineWidth(78.0);
    g.strokeLine(pivotX, pivotY, pivotX + direction * 430.0, pivotY - 270.0);
    g.setStroke(gold.deriveColor(0, 0.82, 1.0, 0.88));
    g.setLineWidth(18.0);
    g.strokeLine(pivotX, pivotY, pivotX + direction * 430.0, pivotY - 270.0);
    let lensX = pivotX + direction * 430.0;
    let lensY = pivotY - 270.0;
    g.setFill(glass.deriveColor(0, 0.76, 1.0, 0.72));
    g.fillOval(lensX - 58.0, lensY - 58.0, 116.0, 116.0);
    g.setStroke(Color.WHITE.deriveColor(0, 1, 1, 0.62));
    g.setLineWidth(9.0);
    g.strokeOval(lensX - 58.0, lensY - 58.0, 116.0, 116.0);
  }
  drawOneiricGrandOrrery(g, waking, glass, gold, violet, pulse) {
    let cx = 3000.0;
    let cy = 720.0;
    g.setFill(glass.deriveColor(0, 0.64, 1.0, 0.055 + pulse * 0.018));
    g.fillOval(cx - 510.0, cy - 510.0, 1020.0, 1020.0);
    g.setStroke(Color.web("#16152C", 0.94));
    g.setLineWidth(42.0);
    g.strokeLine(cx, 0.0, cx, this.battlefieldIslandY - 80.0);
    g.setStroke(gold.deriveColor(0, 0.64, 0.92, 0.68));
    g.setLineWidth(10.0);
    g.strokeLine(cx, 0.0, cx, this.battlefieldIslandY - 80.0);
    for (let ring = 0; ring < 4; ring++) {
      let radiusX = 500.0 + ring * 300.0;
      let radiusY = 280.0 + ring * 135.0;
      let ringColor = ring % 2 === 0 ? glass : gold;
      g.setStroke(Color.web("#080A18", 0.8));
      g.setLineWidth(34.0 - ring * 3.0);
      g.strokeOval(cx - radiusX, cy - radiusY, radiusX * 2.0, radiusY * 2.0);
      g.setStroke(ringColor.deriveColor(0, 0.78, 1.0, 0.56 + pulse * 0.1 - ring * 0.06));
      g.setLineWidth(15.0 - ring * 1.5);
      if (waking && ring === 3) {
        g.strokeArc(cx - radiusX, cy - radiusY, radiusX * 2.0, radiusY * 2.0, 12.0, 146.0, 'OPEN');
        g.strokeArc(cx - radiusX, cy - radiusY, radiusX * 2.0, radiusY * 2.0, 202.0, 146.0, 'OPEN');
      } else {
        g.strokeOval(cx - radiusX, cy - radiusY, radiusX * 2.0, radiusY * 2.0);
      }
    }
    g.setFill(new RadialGradient(0, 0, cx - 120.0, cy - 110.0, 470.0, false, 'NO_CYCLE', new Stop(0, Color.WHITE.deriveColor(0, 1, 1, 0.32)), new Stop(0.38, glass.deriveColor(0, 0.78, 1.0, 0.26)), new Stop(0.72, violet.deriveColor(0, 0.74, 0.78, 0.2)), new Stop(1, Color.web("#050713", 0.92))));
    g.fillOval(cx - 420.0, cy - 420.0, 840.0, 840.0);
    g.setStroke(gold.deriveColor(0, 0.8, 1.0, 0.78));
    g.setLineWidth(18.0);
    g.strokeOval(cx - 420.0, cy - 420.0, 840.0, 840.0);
    g.setStroke(glass.deriveColor(0, 0.82, 1.0, 0.58));
    g.setLineWidth(10.0);
    g.strokeOval(cx - 330.0, cy - 330.0, 660.0, 660.0);
    for (let spoke = 0; spoke < 12; spoke++) {
      let angle = spoke * Math.PI / 6.0 - Math.PI / 2.0;
      let innerX = cx + Math.cos(angle) * 430.0;
      let innerY = cy + Math.sin(angle) * 430.0;
      let outerX = cx + Math.cos(angle) * 1400.0;
      let outerY = cy + Math.sin(angle) * 650.0;
      g.setStroke((spoke === 11 ? gold : violet).deriveColor(0, 0.68, 1.0, 0.3));
      g.setLineWidth(spoke === 11 ? 10.0 : 6.0);
      g.strokeLine(innerX, innerY, outerX, outerY);
      let radius = spoke === 11 ? 48.0 : 34.0;
      g.setFill(spoke === 11 ? Color.web("#090717") : glass.deriveColor(0, 0.78, 1.0, 0.64));
      g.fillOval(outerX - radius, outerY - radius, radius * 2.0, radius * 2.0);
      g.setStroke(spoke === 11 ? gold : Color.WHITE.deriveColor(0, 1, 1, 0.68));
      g.setLineWidth(8.0);
      g.strokeOval(outerX - radius, outerY - radius, radius * 2.0, radius * 2.0);
    }
  }
  drawOneiricLucidConduits(g, glass, gold, pulse) {
    for (let index = 0; index < Stage.OPIUM_LUCID_FRAGMENT_X.length; index++) {
      let x = Stage.OPIUM_LUCID_FRAGMENT_X[index];
      let y = Stage.OPIUM_LUCID_FRAGMENT_Y[index];
      g.setStroke(glass.deriveColor(0, 0.68, 1.0, 0.15 + pulse * 0.06));
      g.setLineWidth(14.0);
      g.strokeLine(x, y + 48.0, x, this.battlefieldIslandY - 24.0);
      g.setFill(Color.web("#080A19", 0.92));
      g.fillOval(x - 47.0, y - 47.0, 94.0, 94.0);
      g.setStroke(index === 11 ? gold : glass.deriveColor(0, 0.76, 1.0, 0.55));
      g.setLineWidth(9.0);
      g.strokeOval(x - 47.0, y - 47.0, 94.0, 94.0);
    }
  }
  drawOneiricTerraceSupports(g, glass, gold) {
    for (let platform of this.platforms) {
      if (platform.y >= this.battlefieldIslandY - 40.0 || platform.y >= 2400 + 80.0) { continue; }
      let target = this.oneiricTerraceSupportTarget(platform);
      let platformCenter = platform.x + platform.w * 0.5;
      let targetCenter = target === null ? clamp(platformCenter, this.battlefieldIslandX + 120.0, this.battlefieldIslandX + this.battlefieldIslandW - 120.0) : clamp(platformCenter, target.x + 90.0, target.x + target.w - 90.0);
      let targetY = target === null ? this.battlefieldIslandY : target.y;
      let left = platform.x + Math.min(100.0, platform.w * 0.18);
      let right = platform.x + platform.w - Math.min(100.0, platform.w * 0.18);
      g.setStroke(Color.web("#070A18", 0.94));
      g.setLineWidth(40.0);
      g.strokeLine(platformCenter, platform.y + platform.h, targetCenter, targetY);
      g.strokeLine(left, platform.y + platform.h, targetCenter, targetY);
      g.strokeLine(right, platform.y + platform.h, targetCenter, targetY);
      g.setStroke(gold.deriveColor(0, 0.66, 0.88, 0.54));
      g.setLineWidth(9.0);
      g.strokeLine(platformCenter, platform.y + platform.h, targetCenter, targetY);
      g.setStroke(glass.deriveColor(0, 0.66, 0.88, 0.46));
      g.setLineWidth(7.0);
      g.strokeLine(left, platform.y + platform.h, targetCenter, targetY);
      g.strokeLine(right, platform.y + platform.h, targetCenter, targetY);
      g.setFill(gold.deriveColor(0, 0.7, 1.0, 0.82));
      g.fillOval(targetCenter - 16.0, targetY - 16.0, 32.0, 32.0);
    }
  }
  oneiricTerraceSupportTarget(platform) {
    let best = null;
    let bestScore = Infinity;
    let center = platform.x + platform.w * 0.5;
    for (let candidate of this.platforms) {
      if (candidate === platform || candidate.y <= platform.y + platform.h + 35.0 || candidate.y > this.battlefieldIslandY + 5.0) { continue; }
      let candidateCenter = candidate.x + candidate.w * 0.5;
      let horizontalDistance = Math.abs(center - candidateCenter);
      let verticalDistance = candidate.y - platform.y;
      let overlap = Math.max(0.0, Math.min(platform.x + platform.w, candidate.x + candidate.w) - Math.max(platform.x, candidate.x));
      let score = verticalDistance * 0.42 + horizontalDistance * 0.72 - overlap * 0.55;
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }
    return best;
  }
  drawOneiricTerraces(g, waking, glass, gold) {
    for (let platform of this.platforms) {
      if (platform.y >= 2400 + 80.0) { continue; }
      let main = Math.abs(platform.y - this.battlefieldIslandY) < 2.0 && platform.w > 3000.0;
      g.setFill(Color.web("#030611", 0.98));
      g.fillRoundRect(platform.x - 18.0, platform.y + 8.0, platform.w + 36.0, platform.h + (main ? 52.0 : 34.0), 28.0, 28.0);
      g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0, glass.deriveColor(0, 0.7, 0.74, main ? 0.64 : 0.48)), new Stop(0.28, Color.web(waking ? "#243B4C" : "#182B43", 0.96)), new Stop(1, Color.web(waking ? "#181326" : "#080B18", 0.98))));
      g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 20.0, 20.0);
      g.setStroke(glass.deriveColor(0, 0.88, 1.08, 0.98));
      g.setLineWidth(main ? 18.0 : 13.0);
      g.strokeRoundRect(platform.x, platform.y, platform.w, platform.h, 20.0, 20.0);
      g.setStroke(gold.deriveColor(0, 0.78, 1.0, main ? 0.92 : 0.7));
      g.setLineWidth(main ? 9.0 : 6.0);
      g.strokeLine(platform.x + 34.0, platform.y + platform.h - 12.0, platform.x + platform.w - 34.0, platform.y + platform.h - 12.0);
      let cap = Math.min(42.0, platform.w * 0.1);
      g.setFill(gold.deriveColor(0, 0.72, 0.94, 0.88));
      g.fillRoundRect(platform.x + 8.0, platform.y + 9.0, cap, platform.h - 18.0, 12.0, 12.0);
      g.fillRoundRect(platform.x + platform.w - cap - 8.0, platform.y + 9.0, cap, platform.h - 18.0, 12.0, 12.0);
      if (!main) {
        g.setFill(Color.WHITE.deriveColor(0, 1, 1, 0.66));
        for (let boltX = platform.x + 92.0; boltX < platform.x + platform.w - 70.0; boltX += 150.0) {
          g.fillOval(boltX, platform.y + platform.h * 0.5 - 6.0, 12.0, 12.0);
        }
      }
    }
  }
  drawOneiricWakingGate(g, glass, gold, pulse) {
    let x = Stage.OPIUM_WAKING_BELL_X;
    let floorY = this.battlefieldIslandY;
    g.setStroke(Color.web("#070A18", 0.96));
    g.setLineWidth(58.0);
    g.strokeLine(x - 210.0, floorY, x - 210.0, floorY - 520.0);
    g.strokeLine(x + 210.0, floorY, x + 210.0, floorY - 520.0);
    g.strokeArc(x - 210.0, floorY - 710.0, 420.0, 380.0, 0, 180, 'OPEN');
    g.setStroke(gold.deriveColor(0, 0.78, 1.0, 0.88));
    g.setLineWidth(15.0);
    g.strokeLine(x - 210.0, floorY, x - 210.0, floorY - 520.0);
    g.strokeLine(x + 210.0, floorY, x + 210.0, floorY - 520.0);
    g.strokeArc(x - 210.0, floorY - 710.0, 420.0, 380.0, 0, 180, 'OPEN');
    g.setStroke(glass.deriveColor(0, 0.84, 1.0, 0.62));
    g.setLineWidth(10.0);
    g.strokeLine(x, floorY - 700.0, x, floorY - 460.0);
    g.setFill(gold.deriveColor(0, 0.82, 1.0, 0.5 + pulse * 0.16));
    g.fillOval(x - 105.0, floorY - 500.0, 210.0, 170.0);
    g.setStroke(Color.WHITE.deriveColor(0, 1, 1, 0.72));
    g.setLineWidth(9.0);
    g.strokeOval(x - 105.0, floorY - 500.0, 210.0, 170.0);
    g.setFill(glass.deriveColor(0, 0.8, 1.0, 0.72));
    g.fillOval(x - 31.0, floorY - 348.0, 62.0, 62.0);
  }
  drawCarrionExchangeSky(g, core, sorting, pulse) {
    let top = Color.web(core ? "#09050C" : sorting ? "#071315" : "#100C18");
    let horizon = Color.web(core ? "#6A1D12" : sorting ? "#244A43" : "#69341F");
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0, top), new Stop(0.62, top.interpolate(horizon, 0.46)), new Stop(1, horizon)));
    g.fillRect(0.0, 0.0, 6000, 3000);
    let halo = 0.1 + pulse * 0.04;
    g.setFill(Color.web(core ? "#FF5A24" : sorting ? "#70E8D3" : "#FFB454", halo));
    g.fillOval(2205.0, 35.0, 1590.0, 1590.0);
    g.setFill(Color.web(core ? "#FF6A2D" : sorting ? "#A9FFF0" : "#FFD17A", 0.62));
    g.fillOval(2405.0, 235.0, 1190.0, 1190.0);
    g.setFill(Color.web("#09070D", 0.98));
    g.fillOval(2535.0, 150.0, 1190.0, 1190.0);
    g.setStroke(Color.web(core ? "#FF6D32" : sorting ? "#76E8D6" : "#E6A74F", 0.42));
    g.setLineWidth(18.0);
    g.strokeOval(2405.0, 235.0, 1190.0, 1190.0);
    for (let cloud = 0; cloud < 11; cloud++) {
      let x = -360.0 + cloud * 650.0;
      let y = 450.0 + mod(cloud * 239, 580);
      let width = 620.0 + (cloud % 3) * 180.0;
      g.setFill(Color.web(core ? "#5B1C18" : "#7A5341", 0.12 + (cloud % 2) * 0.03));
      g.fillOval(x, y, width, 125.0 + (cloud % 2) * 45.0);
    }
  }
  drawCarrionDeadCity(g, core, sorting, pulse) {
    for (let building = 0; building < 19; building++) {
      let x = -180.0 + building * 345.0;
      let width = 235.0 + (building % 4) * 44.0;
      let height = 470.0 + mod(building * 271, 830);
      let top = 2400 + 310.0 - height;
      let shell = Color.web(building % 3 === 0 ? "#17151D" : "#11131A", 0.98);
      g.setFill(shell);
      g.fillRect(x, top, width, height + 540.0);
      g.setFill(Color.web(core ? "#FF7043" : sorting ? "#72D9C6" : "#D89B58", 0.14 + pulse * 0.025));
      for (let windowY = top + 70.0; windowY < 2400 + 180.0; windowY += 128.0) {
        g.fillRect(x + 38.0, windowY, 30.0, 16.0);
        if (building % 2 === 0) { g.fillRect(x + width - 69.0, windowY, 30.0, 16.0); }
      }
      g.setStroke(Color.web("#A87950", 0.16));
      g.setLineWidth(7.0);
      g.strokeLine(x + width - 2.0, top, x + width - 2.0, 2400 + 250.0);
    }
    g.setFill(Color.web("#0A0B10", 0.95));
    for (let block = 0; block < 8; block++) {
      let x = block * 850.0 - 260.0;
      let top = 2400 - 520.0 + (block % 3) * 105.0;
      g.fillRect(x, top, 640.0, 760.0);
      g.setStroke(Color.web(core ? "#7A3126" : "#69564A", 0.34));
      g.setLineWidth(12.0);
      g.strokeLine(x + 80.0, top + 60.0, x + 560.0, top + 60.0);
    }
    g.setStroke(Color.web("#9C7657", 0.22));
    g.setLineWidth(18.0);
    g.strokeLine(0.0, 2400 - 380.0, 6000, 2400 - 380.0);
    g.setLineWidth(6.0);
    for (let x = 90.0; x < 6000; x += 310.0) {
      g.strokeLine(x, 2400 - 380.0, x + 160.0, 2400 - 505.0);
      g.strokeLine(x + 160.0, 2400 - 505.0, x + 310.0, 2400 - 380.0);
    }
  }
  drawCarrionOverheadWorks(g, accent, core, sorting) {
    let tower = Color.web("#16161D");
    let frame = Color.web(core ? "#704638" : sorting ? "#4E746D" : "#806747");
    for (let towerX of [390.0, 5390.0]) {
      g.setFill(tower);
      g.fillRoundRect(towerX, 115.0, 230.0, 2400 + 410.0, 24.0, 24.0);
      g.setStroke(frame);
      g.setLineWidth(20.0);
      g.strokeRoundRect(towerX, 115.0, 230.0, 2400 + 410.0, 24.0, 24.0);
      for (let y = 230.0; y < 2400 + 170.0; y += 280.0) {
        g.strokeLine(towerX + 25.0, y, towerX + 205.0, y + 210.0);
        g.strokeLine(towerX + 205.0, y, towerX + 25.0, y + 210.0);
      }
    }
    g.setFill(Color.web("#202028"));
    g.fillRoundRect(330.0, 145.0, 5340.0, 170.0, 30.0, 30.0);
    g.setStroke(Color.web("#08090D"));
    g.setLineWidth(32.0);
    g.strokeRoundRect(330.0, 145.0, 5340.0, 170.0, 30.0, 30.0);
    g.setStroke(frame);
    g.setLineWidth(12.0);
    g.strokeRoundRect(330.0, 145.0, 5340.0, 170.0, 30.0, 30.0);
    for (let x = 430.0; x < 5520.0; x += 255.0) {
      g.strokeLine(x, 174.0, x + 120.0, 286.0);
      g.strokeLine(x + 120.0, 174.0, x, 286.0);
    }
    g.setFill(accent.deriveColor(0, 0.82, 1.0, 0.72));
    g.fillRect(390.0, 158.0, 5220.0, 13.0);
  }
  drawCarrionMarketBackground(g, accent, pulse) {
    for (let stall = 0; stall < 5; stall++) {
      let x = 790.0 + stall * 1105.0;
      let y = 2400 - 760.0 + (stall % 2) * 60.0;
      g.setFill(Color.web("#17151B", 0.96));
      g.fillRoundRect(x, y, 730.0, 430.0, 42.0, 42.0);
      g.setStroke(Color.web("#8C6847", 0.84));
      g.setLineWidth(14.0);
      g.strokeRoundRect(x, y, 730.0, 430.0, 42.0, 42.0);
      for (let awning = 0; awning < 7; awning++) {
        g.setFill(awning % 2 === 0 ? accent.deriveColor(0, 0.78, 0.78, 0.76) : Color.web("#4D2C2D", 0.9));
        g.fillPolygon([x + awning * 104.0, x + (awning + 1) * 104.0, x + awning * 104.0 + 82.0, x + awning * 104.0 + 20.0], [y, y, y + 92.0, y + 92.0], 4);
      }
      g.setFill(Color.web("#E9AD5D", 0.18 + pulse * 0.04));
      g.fillRoundRect(x + 70.0, y + 145.0, 590.0, 205.0, 26.0, 26.0);
      g.setStroke(Color.web("#FFD58C", 0.44));
      g.setLineWidth(8.0);
      for (let shelf = 0; shelf < 3; shelf++) {
        let shelfY = y + 205.0 + shelf * 66.0;
        g.strokeLine(x + 95.0, shelfY, x + 635.0, shelfY);
      }
      for (let crate = 0; crate < 6; crate++) {
        let crateX = x + 105.0 + crate * 86.0;
        let crateY = y + 250.0 + (crate % 2) * 55.0;
        g.setFill(Color.web(crate % 3 === 0 ? "#925B39" : "#54444A"));
        g.fillRect(crateX, crateY, 64.0, 58.0);
        g.setStroke(Color.web("#D7AE6D", 0.48));
        g.setLineWidth(5.0);
        g.strokeRect(crateX, crateY, 64.0, 58.0);
      }
    }
    for (let centerX of [1260.0, 4740.0]) {
      g.setStroke(Color.web("#8B735B", 0.76));
      g.setLineWidth(16.0);
      g.strokeLine(centerX - 250.0, 315.0, centerX - 120.0, 850.0);
      g.strokeLine(centerX + 250.0, 315.0, centerX + 120.0, 850.0);
      g.setFill(Color.web("#242129", 0.98));
      g.fillOval(centerX - 500.0, 755.0, 1000.0, 330.0);
      g.setStroke(Color.web("#B37A48", 0.66));
      g.setLineWidth(15.0);
      g.strokeOval(centerX - 500.0, 755.0, 1000.0, 330.0);
      g.strokeLine(centerX - 360.0, 920.0, centerX + 360.0, 920.0);
      for (let rib = centerX - 260.0; rib <= centerX + 260.0; rib += 130.0) {
        g.strokeLine(rib, 790.0, rib, 1050.0);
      }
    }
  }
  drawCarrionSortingLine(g, accent, pulse) {
    for (let tray of this.platforms) {
      if (!tray.carrionSortingTray) { continue; }
      let restingCenter = tray.restingX + tray.w * 0.5;
      let leftAnchor = restingCenter - 175.0;
      let rightAnchor = restingCenter + 175.0;
      g.setStroke(Color.web("#17191D", 0.98));
      g.setLineWidth(32.0);
      g.strokeLine(leftAnchor, 315.0, tray.x + 72.0, tray.y + 8.0);
      g.strokeLine(rightAnchor, 315.0, tray.x + tray.w - 72.0, tray.y + 8.0);
      g.setStroke(Color.web("#8D785E", 0.92));
      g.setLineWidth(11.0);
      g.strokeLine(leftAnchor, 315.0, tray.x + 72.0, tray.y + 8.0);
      g.strokeLine(rightAnchor, 315.0, tray.x + tray.w - 72.0, tray.y + 8.0);
      let bodyHeight = 300.0;
      g.setFill(Color.web("#070A0D", 0.96));
      g.fillRoundRect(tray.x - 16.0, tray.y + 14.0, tray.w + 32.0, bodyHeight + 24.0, 38.0, 38.0);
      g.setFill(Color.web("#11201F", 0.98));
      g.fillRoundRect(tray.x, tray.y, tray.w, bodyHeight, 34.0, 34.0);
      g.setStroke(accent.deriveColor(0, 0.9, 1.0, 0.94));
      g.setLineWidth(15.0);
      g.strokeRoundRect(tray.x, tray.y, tray.w, bodyHeight, 34.0, 34.0);
      g.setFill(accent.deriveColor(0, 0.8, 1.0, 0.82));
      g.fillRoundRect(tray.x + 14.0, tray.y + 10.0, tray.w - 28.0, Math.max(18.0, tray.h - 20.0), 12.0, 12.0);
      g.setFill(Color.web("#0D1717", 0.96));
      g.fillRoundRect(tray.x + 42.0, tray.y + 82.0, tray.w - 84.0, bodyHeight - 126.0, 24.0, 24.0);
      g.setStroke(accent.deriveColor(0, 0.72, 0.92, 0.26 + pulse * 0.08));
      g.setLineWidth(18.0);
      let centerX = tray.x + tray.w * 0.5;
      let centerY = tray.y + 185.0;
      for (let chevron = -1; chevron <= 1; chevron++) {
        let offset = chevron * 105.0;
        g.strokeLine(centerX - 42.0 + offset, centerY - 42.0, centerX + offset, centerY);
        g.strokeLine(centerX + offset, centerY, centerX - 42.0 + offset, centerY + 42.0);
      }
    }
    g.setFill(Color.web("#11201F"));
    g.fillRoundRect(720.0, 2400 - 690.0, 4560.0, 135.0, 28.0, 28.0);
    g.setStroke(accent.deriveColor(0, 0.88, 0.9, 0.78));
    g.setLineWidth(12.0);
    g.strokeRoundRect(720.0, 2400 - 690.0, 4560.0, 135.0, 28.0, 28.0);
    for (let roller = 820.0; roller < 5200.0; roller += 145.0) {
      g.setFill(Color.web("#87A9A3", 0.68));
      g.fillOval(roller, 2400 - 645.0, 48.0, 48.0);
      g.setFill(Color.web("#0B1112"));
      g.fillOval(roller + 15.0, 2400 - 630.0, 18.0, 18.0);
    }
  }
  drawCarrionReclamationCore(g, time, ambientFx, pulse) {
    let rotation = ambientFx ? time * 7.0 : 0.0;
    let cx = 3000.0;
    let cy = 1360.0;
    g.setFill(Color.web("#030306", 0.92));
    g.fillOval(cx - 1080.0, cy - 1080.0, 2160.0, 2160.0);
    g.setFill(Color.web("#FF5A1F", 0.09 + pulse * 0.05));
    g.fillOval(cx - 950.0, cy - 950.0, 1900.0, 1900.0);
    g.save();
    g.translate(cx, cy);
    g.rotate(rotation);
    for (let ring = 0; ring < 3; ring++) {
      let radius = 590.0 + ring * 175.0;
      g.setStroke(Color.web(ring === 0 ? "#FFB04A" : "#A94B2D", 0.58 - ring * 0.09 + pulse * 0.09));
      g.setLineWidth(42.0 - ring * 7.0);
      g.setLineDashes(110.0 + ring * 25.0, 48.0 + ring * 20.0);
      g.strokeOval(-radius, -radius, radius * 2.0, radius * 2.0);
    }
    g.setLineDashes();
    g.setStroke(Color.web("#A85A39", 0.76));
    g.setLineWidth(22.0);
    for (let spoke = 0; spoke < 12; spoke++) {
      let angle = spoke * Math.PI / 6.0;
      g.strokeLine(Math.cos(angle) * 330.0, Math.sin(angle) * 330.0, Math.cos(angle) * 840.0, Math.sin(angle) * 840.0);
    }
    g.restore();
    g.setFill(Color.web("#171015"));
    g.fillOval(cx - 410.0, cy - 410.0, 820.0, 820.0);
    g.setStroke(Color.web("#FF9B42", 0.86));
    g.setLineWidth(32.0);
    g.strokeOval(cx - 410.0, cy - 410.0, 820.0, 820.0);
    g.setFill(Color.web("#FF4D18", 0.52 + pulse * 0.16));
    g.fillOval(cx - 270.0, cy - 270.0, 540.0, 540.0);
    g.setFill(Color.web("#FFD180", 0.34 + pulse * 0.18));
    g.fillOval(cx - 145.0, cy - 145.0, 290.0, 290.0);
    g.setStroke(Color.web("#6F3D32", 0.94));
    g.setLineWidth(70.0);
    this.strokeBezier(g, 610.0, 1020.0, 1250.0, 1020.0, 1620.0, 1300.0, 2170.0, 1360.0);
    this.strokeBezier(g, 5390.0, 1020.0, 4750.0, 1020.0, 4380.0, 1300.0, 3830.0, 1360.0);
    g.setStroke(Color.web("#D66D3F", 0.64));
    g.setLineWidth(13.0);
    this.strokeBezier(g, 610.0, 1020.0, 1250.0, 1020.0, 1620.0, 1300.0, 2170.0, 1360.0);
    this.strokeBezier(g, 5390.0, 1020.0, 4750.0, 1020.0, 4380.0, 1300.0, 3830.0, 1360.0);
  }
  drawCarrionExchangePlatforms(g, accent, core, sorting) {
    let deck = Color.web(core ? "#3B2220" : sorting ? "#193330" : "#30282A");
    let frame = Color.web(core ? "#864735" : sorting ? "#4D8178" : "#876847");
    let supportFloor = 2400 + 300.0;
    for (let p of this.platforms) {
      if (p.carrionSortingTray) { continue; }
      if (p.y >= 2400 + 80.0) { continue; }
      let mainDeck = Math.abs(p.y - this.battlefieldIslandY) < 2.0 && p.w > 3000.0;
      let center = p.x + p.w * 0.5;
      if (mainDeck) {
        g.setFill(Color.web("#111117", 0.98));
        g.fillPolygon([p.x + 18.0, p.x + p.w - 18.0, p.x + p.w - 170.0, p.x + 170.0], [p.y + p.h, p.y + p.h, p.y + p.h + 250.0, p.y + p.h + 250.0], 4);
        g.setStroke(frame.deriveColor(0, 0.86, 0.88, 0.92));
        g.setLineWidth(18.0);
        for (let brace = p.x + 80.0; brace < p.x + p.w - 100.0; brace += 330.0) {
          g.strokeLine(brace, p.y + p.h + 20.0, brace + 245.0, p.y + p.h + 230.0);
          g.strokeLine(brace + 245.0, p.y + p.h + 20.0, brace, p.y + p.h + 230.0);
        }
      } else { if (p.y < this.battlefieldIslandY - 65.0) {
        let braceBottom = Math.min(this.battlefieldIslandY - 28.0, p.y + p.h + 280.0);
        g.setStroke(Color.web("#0A0A0F", 0.96));
        g.setLineWidth(30.0);
        g.strokeLine(p.x + 35.0, p.y + p.h, center, braceBottom);
        g.strokeLine(p.x + p.w - 35.0, p.y + p.h, center, braceBottom);
        g.setStroke(frame.deriveColor(0, 0.82, 0.82, 0.88));
        g.setLineWidth(12.0);
        g.strokeLine(p.x + 35.0, p.y + p.h, center, braceBottom);
        g.strokeLine(p.x + p.w - 35.0, p.y + p.h, center, braceBottom);
        if (p.y < this.battlefieldIslandY - 250.0) {
          g.setStroke(Color.web("#88745C", 0.88));
          g.setLineWidth(14.0);
          g.strokeLine(center - Math.min(180.0, p.w * 0.24), 315.0, p.x + 42.0, p.y);
          g.strokeLine(center + Math.min(180.0, p.w * 0.24), 315.0, p.x + p.w - 42.0, p.y);
        }
      } else { if (p.y > this.battlefieldIslandY + 70.0) {
        g.setStroke(frame.deriveColor(0, 0.78, 0.7, 0.78));
        g.setLineWidth(14.0);
        g.strokeLine(p.x + 40.0, p.y + p.h, center, Math.min(supportFloor, p.y + 350.0));
        g.strokeLine(p.x + p.w - 40.0, p.y + p.h, center, Math.min(supportFloor, p.y + 350.0));
      } } }
      g.setFill(Color.web("#07080C", 0.95));
      g.fillRoundRect(p.x - 14.0, p.y + 9.0, p.w + 28.0, p.h + 26.0, 24.0, 24.0);
      g.setFill(deck);
      g.fillRoundRect(p.x, p.y, p.w, p.h, 20.0, 20.0);
      g.setFill(accent.deriveColor(0, 0.72, 0.7, 0.38));
      g.fillRoundRect(p.x + 17.0, p.y + 8.0, Math.max(0.0, p.w - 34.0), Math.min(19.0, p.h * 0.3), 8.0, 8.0);
      g.setStroke(accent.deriveColor(0, 0.88, 1.0, 0.98));
      g.setLineWidth(mainDeck ? 13.0 : 11.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 20.0, 20.0);
      for (let seam = p.x + 110.0; seam < p.x + p.w - 50.0; seam += 235.0) {
        g.setStroke(Color.web("#0B0C10", 0.7));
        g.setLineWidth(5.0);
        g.strokeLine(seam, p.y + 7.0, seam, p.y + p.h - 7.0);
      }
      for (let rivet = p.x + 45.0; rivet < p.x + p.w - 25.0; rivet += 145.0) {
        g.setFill(Color.web("#FFF0C8", 0.72));
        g.fillOval(rivet - 7.0, p.y + p.h - 21.0, 14.0, 14.0);
      }
    }
  }
  drawCarrionMagnet(g, x, warning, active, pulse, sorting) {
    let state = active ? Color.web("#6BE7FF") : warning ? Color.web("#FFD166") : sorting ? Color.web("#4D9F94") : Color.web("#8A6F4D");
    let headY = this.battlefieldIslandY - 250.0;
    g.setStroke(Color.web("#17151A"));
    g.setLineWidth(34.0);
    g.strokeLine(x, 315.0, x, headY - 35.0);
    g.setStroke(Color.web("#796A58"));
    g.setLineWidth(9.0);
    g.strokeLine(x, 315.0, x, headY - 35.0);
    for (let linkY = 345.0; linkY < headY - 45.0; linkY += 92.0) {
      g.setStroke(Color.web("#A58B69", 0.66));
      g.setLineWidth(7.0);
      g.strokeOval(x - 19.0, linkY, 38.0, 58.0);
    }
    g.setFill(Color.web("#14151B"));
    g.fillRoundRect(x - 150.0, headY - 30.0, 300.0, 145.0, 34.0, 34.0);
    g.setStroke(Color.web("#05060A"));
    g.setLineWidth(24.0);
    g.strokeRoundRect(x - 150.0, headY - 30.0, 300.0, 145.0, 34.0, 34.0);
    g.setStroke(state.deriveColor(0, 0.92, 1.02, 0.96));
    g.setLineWidth(13.0);
    g.strokeRoundRect(x - 150.0, headY - 30.0, 300.0, 145.0, 34.0, 34.0);
    g.setFill(state.deriveColor(0, 0.82, 0.84, 0.86));
    g.fillRoundRect(x - 112.0, headY + 10.0, 78.0, 150.0, 28.0, 28.0);
    g.fillRoundRect(x + 34.0, headY + 10.0, 78.0, 150.0, 28.0, 28.0);
    g.setFill(Color.web("#090A0E"));
    g.fillRect(x - 33.0, headY + 78.0, 66.0, 96.0);
    g.setStroke(Color.web("#E8F8F6", active ? 0.92 : 0.42));
    g.setLineWidth(8.0);
    for (let coil = 0; coil < 4; coil++) {
      let coilY = headY + 25.0 + coil * 29.0;
      g.strokeLine(x - 102.0, coilY, x - 43.0, coilY);
      g.strokeLine(x + 43.0, coilY, x + 102.0, coilY);
    }
    g.setFill(state.deriveColor(0, 1.0, 1.0, active ? 0.95 : warning ? 0.82 : 0.48));
    g.fillOval(x - 18.0, headY - 9.0, 36.0, 36.0);
    if (warning || active) {
      let alpha = active ? 0.22 + pulse * 0.1 : 0.08 + pulse * 0.06;
      g.setFill(state.deriveColor(0, 1.0, 1.0, alpha));
      g.fillOval(x - 390.0, headY + 30.0, 780.0, 320.0);
      g.setStroke(state.deriveColor(0, 1.0, 1.0, active ? 0.72 : 0.45));
      g.setLineWidth(active ? 16.0 : 9.0);
      for (let arc = 0; arc < 3; arc++) {
        let radius = 185.0 + arc * 95.0;
        g.strokeArc(x - radius, headY + 75.0 - radius * 0.31, radius * 2.0, radius * 0.62, 0.0, 180.0, 'OPEN');
      }
    }
  }
  drawMidnightWorkshopGears(g, accent, time, ambientFx) {
    for (let gear = 0; gear < 7; gear++) {
      let cx = 470.0 + gear * 850.0;
      let cy = 2400 - 950.0 + (gear % 2) * 270.0;
      let r = 205.0 + (gear % 3) * 45.0;
      let rotation = ambientFx ? time * (gear % 2 === 0 ? 0.1 : -0.08) : 0.0;
      g.setFill(Color.web("#0A0B11", 0.74));
      g.fillOval(cx - r, cy - r, r * 2.0, r * 2.0);
      g.setStroke(Color.web("#9A7544", 0.36));
      g.setLineWidth(28.0);
      g.strokeOval(cx - r, cy - r, r * 2.0, r * 2.0);
      for (let tooth = 0; tooth < 16; tooth++) {
        let a = rotation + tooth * Math.PI / 8.0;
        let inner = r - 12.0;
        let outer = r + 48.0;
        g.strokeLine(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      }
      g.setStroke(accent.deriveColor(0, 0.75, 0.72, 0.25));
      g.setLineWidth(14.0);
      for (let spoke = 0; spoke < 6; spoke++) {
        let a = rotation + spoke * Math.PI / 3.0;
        g.strokeLine(cx, cy, cx + Math.cos(a) * (r - 44.0), cy + Math.sin(a) * (r - 44.0));
      }
      g.setFill(Color.web("#271E28"));
      g.fillOval(cx - 42.0, cy - 42.0, 84.0, 84.0);
      g.setFill(accent.deriveColor(0, 0.72, 0.82, 0.52));
      g.fillOval(cx - 16.0, cy - 16.0, 32.0, 32.0);
    }
  }
  drawMidnightWorkshopConveyor(g, p, accent, giftVault, bellVault) {
    let casing = Color.web(giftVault ? "#263D3D" : bellVault ? "#342438" : "#29303D");
    g.setFill(Color.web("#07080D", 0.9));
    g.fillRoundRect(p.x - 13.0, p.y + 10.0, p.w + 26.0, p.h + 22.0, 26.0, 26.0);
    g.setFill(casing);
    g.fillRoundRect(p.x, p.y, p.w, p.h, 22.0, 22.0);
    g.setFill(Color.web("#10141C"));
    g.fillRoundRect(p.x + 15.0, p.y + 12.0, p.w - 30.0, Math.min(27.0, p.h * 0.34), 12.0, 12.0);
    g.setStroke(accent.deriveColor(0, 0.9, 1.02, 0.92));
    g.setLineWidth(8.0);
    g.strokeRoundRect(p.x, p.y, p.w, p.h, 22.0, 22.0);
    g.setFill(Color.web("#B0BEC5", 0.48));
    let rollerY = p.y + p.h * 0.68;
    for (let rollerX = p.x + 35.0; rollerX < p.x + p.w - 20.0; rollerX += 84.0) {
      g.fillOval(rollerX - 13.0, rollerY - 13.0, 26.0, 26.0);
      g.setFill(Color.web("#0A0D13"));
      g.fillOval(rollerX - 5.0, rollerY - 5.0, 10.0, 10.0);
      g.setFill(Color.web("#B0BEC5", 0.48));
    }
    g.setStroke(Color.web("#FFF3CF", 0.48));
    g.setLineWidth(4.0);
    g.strokeLine(p.x + 22.0, p.y + 14.0, p.x + p.w - 22.0, p.y + 14.0);
  }
  drawMidnightWorkshopPress(g, x, warning, active, pulse) {
    let headY = active ? 2400 - 510.0 : warning ? 680.0 : 470.0;
    let stateColor = active ? Color.web("#FF1744") : warning ? Color.web("#FFD54F") : Color.web("#806784");
    g.setFill(Color.web("#0A0B11", 0.96));
    g.fillRoundRect(x - 185.0, 190.0, 370.0, 240.0, 32.0, 32.0);
    g.setStroke(stateColor.deriveColor(0, 0.92, 1.0, 0.88));
    g.setLineWidth(12.0);
    g.strokeRoundRect(x - 185.0, 190.0, 370.0, 240.0, 32.0, 32.0);
    g.setFill(Color.web("#37303D"));
    g.fillRoundRect(x - 58.0, 390.0, 116.0, Math.max(60.0, headY - 390.0), 18.0, 18.0);
    g.setFill(stateColor.deriveColor(0, 0.88, 0.9 + pulse * 0.12, 0.96));
    g.fillRoundRect(x - 150.0, headY, 300.0, 112.0, 24.0, 24.0);
    g.setFill(Color.web("#11131A"));
    for (let stripe = -2; stripe <= 2; stripe++) {
      let stripeX = x + stripe * 55.0;
      g.fillPolygon([stripeX - 32.0, stripeX - 6.0, stripeX + 32.0, stripeX + 6.0], [headY + 101.0, headY + 101.0, headY + 11.0, headY + 11.0], 4);
    }
    if (warning || active) {
      g.setFill(stateColor.deriveColor(0, 1.0, 1.0, active ? 0.18 : 0.08 + pulse * 0.07));
      g.fillRect(x - 145.0, headY + 112.0, 290.0, Math.max(0.0, 2400 - 230.0 - headY - 112.0));
      g.setStroke(stateColor.deriveColor(0, 1.0, 1.0, 0.74));
      g.setLineWidth(active ? 15.0 : 7.0);
      g.strokeLine(x - 145.0, headY + 112.0, x - 145.0, 2400 - 230.0);
      g.strokeLine(x + 145.0, headY + 112.0, x + 145.0, 2400 - 230.0);
    }
  }
  drawWorldseamArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let wardenGauntlet = this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'SEAM_WARDEN_GAUNTLET';
    let seamreaverBoss = this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'SEAMREAVER_BOSS';
    let leftRift = seamreaverBoss ? Color.web("#FF7043") : Color.web("#00E5FF");
    let rightRift = seamreaverBoss ? Color.web("#EF5350") : wardenGauntlet ? Color.web("#B388FF") : Color.web("#EA80FC");
    for (let band = 0; band < 220; band++) {
      let t = band / 219.0;
      g.setFill(Color.web("#020713").interpolate(seamreaverBoss ? Color.web("#43201F") : Color.web("#0E5260"), t));
      g.fillRect(0, band * 3000 / 220.0, 3000.0, 3000 / 220.0 + 3.0);
      g.setFill(Color.web("#09020F").interpolate(seamreaverBoss ? Color.web("#5A1518") : Color.web("#4D174F"), t));
      g.fillRect(3000.0, band * 3000 / 220.0, 3000.0, 3000 / 220.0 + 3.0);
    }
    for (let building = 0; building < 9; building++) {
      let x = building * 370.0 - 160.0;
      let top = 850.0 + mod(building * 181, 640);
      g.setFill(Color.web("#071B27", 0.86));
      g.fillRect(x, top, 280.0, 2400 + 180.0 - top);
      g.setFill(Color.web("#69F0E7", 0.2));
      for (let y = top + 70.0; y < 2400; y += 150.0) {
        g.fillRect(x + 46.0, y, 34.0, 22.0);
        g.fillRect(x + 188.0, y, 34.0, 22.0);
      }
    }
    g.setFill(Color.web("#17081F", 0.9));
    for (let spire = 0; spire < 7; spire++) {
      let x = 3080.0 + spire * 500.0;
      let top = 580.0 + mod(spire * 233, 780);
      g.fillPolygon([x - 230.0, x, x + 230.0], [2400 + 220.0, top, 2400 + 220.0], 3);
    }
    let pulse = 0.5 + (ambientFx ? 0.5 * Math.sin(time * 1.35) : 0.0);
    g.setFill(Color.web("#69F0E7", 0.1 + pulse * 0.07));
    g.fillPolygon([2720, 3280, 3500, 3130, 3420, 2670, 2930, 2500], [0, 0, 650, 1020, 1790, 2140, 1050, 600], 8);
    g.setStroke((seamreaverBoss ? Color.web("#FF1744") : Color.web("#7C4DFF")).deriveColor(0, 1, 1, 0.55 + pulse * 0.28));
    g.setLineWidth(28.0 + pulse * 12.0);
    g.strokePolyline([2960, 3170, 2900, 3120, 2820], [0, 520, 1020, 1520, 2400 + 200.0], 5);
    g.setFill(Color.web("#D1C4E9", 0.28));
    for (let fragment = 0; fragment < 18; fragment++) {
      let angle = fragment * 2.399;
      let radius = 260.0 + (fragment % 5) * 145.0;
      let x = 3000.0 + Math.cos(angle + time * 0.05) * radius;
      let y = 1050.0 + Math.sin(angle) * radius * 0.72;
      g.fillPolygon([x - 24.0, x + 34.0, x + 8.0], [y + 20.0, y + 8.0, y - 44.0], 3);
    }
    this.drawWorldseamChasm(g, pulse, seamreaverBoss, wardenGauntlet);
    g.setStroke(Color.web("#FFFFFF", 0.16 + pulse * 0.12));
    g.setLineWidth(10.0);
    this.strokeBezier(g, 1450.0, 2400 - 440.0, 2050.0, 360.0, 3950.0, 360.0, 4550.0, 2400 - 440.0);
    for (let side of [-1, 1]) {
      if (!this.enabled) continue;
      let gateX = side < 0 ? Stage.WORLDSEAM_LEFT_GATE_X : Stage.WORLDSEAM_RIGHT_GATE_X;
      let gateColor = side < 0 ? leftRift : rightRift;
      g.setFill(gateColor.deriveColor(0, 1, 1, 0.1 + pulse * 0.1));
      g.fillOval(gateX - Stage.WORLDSEAM_GATE_RADIUS_X, Stage.WORLDSEAM_GATE_Y - Stage.WORLDSEAM_GATE_RADIUS_Y, Stage.WORLDSEAM_GATE_RADIUS_X * 2.0, Stage.WORLDSEAM_GATE_RADIUS_Y * 2.0);
      g.setStroke(gateColor.deriveColor(0, 1, 1, 0.72 + pulse * 0.22));
      g.setLineWidth(15.0);
      g.strokeOval(gateX - Stage.WORLDSEAM_GATE_RADIUS_X, Stage.WORLDSEAM_GATE_Y - Stage.WORLDSEAM_GATE_RADIUS_Y, Stage.WORLDSEAM_GATE_RADIUS_X * 2.0, Stage.WORLDSEAM_GATE_RADIUS_Y * 2.0);
      g.setFill(gateColor.deriveColor(0, 1, 1, 0.72));
      for (let y = Stage.WORLDSEAM_GATE_Y - 105.0; y <= Stage.WORLDSEAM_GATE_Y + 105.0; y += 70.0) {
        let arrow = side < 0 ? 1.0 : -1.0;
        g.fillPolygon([gateX + arrow * 48.0, gateX - arrow * 25.0, gateX - arrow * 25.0], [y, y - 24.0, y + 24.0], 3);
      }
      g.setFill(Color.WHITE.deriveColor(0, 1, 1, 0.78));
      g.setFont(Font.font("Consolas", 'BOLD', 28));
      g.setTextAlign('CENTER');
      g.fillText(side < 0 ? "I" : "II", gateX, Stage.WORLDSEAM_GATE_Y - Stage.WORLDSEAM_GATE_RADIUS_Y - 25.0);
      g.setFont(Font.font("Consolas", 'BOLD', 22));
      g.fillText(side < 0 ? "LINKED TO II  >>>" : "<<<  LINKED TO I", gateX, Stage.WORLDSEAM_GATE_Y + Stage.WORLDSEAM_GATE_RADIUS_Y + 25.0);
    }
    g.setTextAlign('LEFT');
    this.drawWorldseamPlatforms(g);
  }
  drawObsidianFoundryArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    g.setFill(Color.web("#08070B"));
    g.fillRect(0, 0, 6000, 3000);
    g.setFill(Color.web("#231015"));
    for (let bay = 0; bay < 7; bay++) {
      let x = bay * 980.0 - 350.0;
      g.fillRect(x, 180.0, 700.0, 2400 + 120.0);
      g.setStroke(Color.web("#6D3430"));
      g.setLineWidth(24.0);
      g.strokeRoundRect(x + 70.0, 310.0, 560.0, 2400 - 430.0, 90.0, 90.0);
      g.setFill(Color.web("#FF5722", 0.16));
      g.fillRoundRect(x + 120.0, 390.0, 460.0, 540.0, 55.0, 55.0);
    }
    let glow = 0.36 + (ambientFx ? 0.14 * Math.sin(time * 1.8) : 0.0);
    g.setFill(Color.web("#FF3D00", glow));
    g.fillRect(0, 2400 + 120.0, 6000, 330.0);
    g.setFill(Color.web("#FFAB40", 0.26));
    for (let channel = 0; channel < 12; channel++) {
      let x = channel * 560.0 - mod(Math.trunc((time * 90.0)), 560);
      g.fillPolygon([x, x + 220.0, x + 390.0, x + 130.0], [2400 + 150.0, 2400 + 150.0, 2400 + 390.0, 2400 + 390.0], 4);
    }
    this.drawObsidianFoundryMachinery(g, time, ambientFx);
    g.setFill(Color.web("#19171D"));
    g.fillRect(0, 70.0, 6000, 150.0);
    g.setStroke(Color.web("#675B5B"));
    g.setLineWidth(16.0);
    for (let x = 220.0; x < 6000; x += 420.0) {
      g.strokeLine(x, 210.0, x, 470.0 + (x % 3) * 70.0);
      g.strokeOval(x - 30.0, 440.0 + (x % 3) * 70.0, 60.0, 92.0);
    }
    for (let press = 0; press < Stage.OBSIDIAN_PRESS_X.length; press++) {
      this.drawObsidianPressLane(g, press);
      this.drawObsidianPress(g, press);
    }
    this.drawObsidianFoundryPlatforms(g);
  }
  drawGlasswindSkyRelief(g, time, ambientFx) {
    let moonPulse = ambientFx ? 0.025 * Math.sin(time * 0.55) : 0.0;
    g.setFill(Color.web("#DDF8FF", 0.09 + moonPulse));
    g.fillOval(2560.0, -390.0, 880.0, 880.0);
    g.setFill(Color.web("#E8FAFF", 0.76));
    g.fillOval(2780.0, -150.0, 390.0, 390.0);
    g.setFill(Color.web("#071322", 0.97));
    g.fillOval(2850.0, -190.0, 390.0, 390.0);
    for (let star = 0; star < 74; star++) {
      let x = mod(star * 487, Math.trunc(6000));
      let y = 55.0 + mod(star * 283, 690);
      let twinkle = ambientFx ? 0.12 * Math.sin(time * 1.4 + star * 0.73) : 0.0;
      let radius = 2.0 + mod(star * 17, 5);
      g.setFill(Color.web("#D9F7FF", clamp(0.28 + twinkle, 0.12, 0.48)));
      g.fillOval(x, y, radius, radius);
    }
    g.setStroke(Color.web("#527B8C", 0.22));
    g.setLineWidth(12.0);
    g.strokeLine(0.0, 1265.0, 6000, 1265.0);
    for (let towerX = 420.0; towerX < 6000; towerX += 1020.0) {
      g.setLineWidth(18.0);
      g.strokeLine(towerX, 810.0, towerX, 1270.0);
      g.setLineWidth(4.0);
      this.strokeBezier(g, towerX - 510.0, 960.0, towerX - 280.0, 1210.0, towerX - 180.0, 1210.0, towerX, 850.0);
      this.strokeBezier(g, towerX, 850.0, towerX + 180.0, 1210.0, towerX + 280.0, 1210.0, towerX + 510.0, 960.0);
    }
  }
  drawWorldseamChasm(g, pulse, seamreaverBoss, wardenGauntlet) {
    let core = seamreaverBoss ? Color.web("#FF1744") : wardenGauntlet ? Color.web("#B388FF") : Color.web("#FFF59D");
    g.setFill(Color.web("#000007", 0.9));
    g.fillPolygon([2790.0, 3210.0, 3390.0, 3150.0, 2850.0, 2610.0], [0.0, 0.0, 920.0, 2400 + 450.0, 2400 + 450.0, 920.0], 6);
    for (let ring = 0; ring < 5; ring++) {
      let size = 250.0 + ring * 155.0;
      g.setStroke(core.deriveColor(0, 1, 1, 0.38 - ring * 0.05 + pulse * 0.08));
      g.setLineWidth(Math.max(5.0, 18.0 - ring * 2.0));
      g.setLineDashes(45.0 + ring * 12.0, 26.0 + ring * 9.0);
      g.strokeOval(3000.0 - size * 0.5, 1145.0 - size * 0.4, size, size * 0.8);
    }
    g.setLineDashes();
    g.setFill(core.deriveColor(0, 1, 1, 0.72));
    g.fillPolygon([2972.0, 3030.0, 3055.0, 2944.0], [500.0, 500.0, 2400 + 360.0, 2400 + 360.0], 4);
    if (wardenGauntlet) {
      for (let x of [2420.0, 3000.0, 3580.0]) {
        g.setFill(Color.web("#B388FF", 0.18 + pulse * 0.1));
        g.fillPolygon([x - 90.0, x + 90.0, x + 34.0, x - 34.0], [2400 + 90.0, 2400 + 90.0, 620.0, 620.0], 4);
        g.setStroke(Color.web("#D1C4E9", 0.45));
        g.setLineWidth(7.0);
        g.strokeLine(x, 650.0, x, 2400 + 60.0);
      }
    }
  }
  drawGlasswindPrismWeather(g, time, ambientFx) {
    for (let shard = 0; shard < 11; shard++) {
      let drift = ambientFx ? Math.sin(time * 0.45 + shard * 0.91) * 45.0 : 0.0;
      let x = 420.0 + shard * 525.0 + drift;
      let y = 430.0 + mod(shard * 367, 1160);
      let color = (() => { switch (shard % 3) {
        case 0: {
          return Color.web("#80DEEA", 0.2);
        }
        case 1: {
          return Color.web("#CE93D8", 0.18);
        }
        default: {
          return Color.web("#FFF59D", 0.16);
        }
      } })();
      g.setFill(color);
      g.fillPolygon([x - 34.0, x + 42.0, x + 12.0, x - 18.0], [y + 62.0, y + 24.0, y - 82.0, y - 34.0], 4);
      g.setStroke(color.deriveColor(0, 1, 1, 0.7));
      g.setLineWidth(5.0);
      g.strokeLine(x - 18.0, y + 42.0, x + 15.0, y - 51.0);
    }
  }
  drawGlasswindCausewayStructure(g, layout) {
    let deckBottom = this.battlefieldIslandY + 52.0;
    g.setFill(Color.web("#071824", 0.97));
    g.fillPolygon([560.0, 5440.0, 5310.0, 690.0], [deckBottom, deckBottom, this.battlefieldIslandY + 292.0, this.battlefieldIslandY + 292.0], 4);
    g.setStroke(Color.web("#0A151D", 0.92));
    g.setLineWidth(18.0);
    for (let member of layout.lowerTruss) { this.strokeGlasswindSegment(g, member); }
    g.setStroke(Color.web("#4F7B8D", 0.88));
    g.setLineWidth(7.0);
    for (let member of layout.lowerTruss) { this.strokeGlasswindSegment(g, member); }
    g.setFill(Color.web("#183847"));
    g.fillRect(560.0, deckBottom + 18.0, 4880.0, 34.0);
    g.setFill(Color.web("#9ADBE8", 0.62));
    g.fillRect(560.0, deckBottom + 18.0, 4880.0, 9.0);
  }
  drawGlasswindDeckDetails(g, warning, active, direction) {
    g.setStroke(Color.web(active ? "#E4FBFF" : warning ? "#FFE082" : "#79AFC0", 0.68));
    g.setLineWidth(8.0);
    g.setLineDashes(72.0, 52.0);
    g.strokeLine(720.0, this.battlefieldIslandY + 12.0, 5280.0, this.battlefieldIslandY + 12.0);
    g.setLineDashes();
    for (let x of [820.0, 1900.0, 4100.0, 5180.0]) {
      g.setFill(Color.web(active ? "#E4FBFF" : warning ? "#FFD54F" : "#4DD0E1", 0.88));
      g.fillOval(x - 14.0, this.battlefieldIslandY - 24.0, 28.0, 28.0);
      g.setStroke(Color.web("#DDF8FF", 0.62));
      g.setLineWidth(5.0);
      g.strokeLine(x, this.battlefieldIslandY - 22.0, x, this.battlefieldIslandY - 88.0);
    }
    if (warning || active) {
      g.setFill(Color.web(active ? "#E4FBFF" : "#FFE082", 0.82));
      for (let x = 1250.0; x <= 4750.0; x += 700.0) {
        let tip = x + direction * 78.0;
        g.fillPolygon([tip, x - direction * 25.0, x - direction * 25.0], [this.battlefieldIslandY - 72.0, this.battlefieldIslandY - 112.0, this.battlefieldIslandY - 32.0], 3);
      }
    }
  }
  drawGlasswindTurbine(g, cx, cy, radius, time) {
    g.save();
    g.translate(cx, cy);
    g.setFill(Color.web("#071923"));
    g.fillOval(-104.0, -104.0, 208.0, 208.0);
    g.setStroke(Color.web("#7FB6C6", 0.78));
    g.setLineWidth(12.0);
    g.strokeOval(-104.0, -104.0, 208.0, 208.0);
    g.rotate(time * 48.0);
    g.setFill(Color.web("#9ADBE8", 0.76));
    for (let blade = 0; blade < 6; blade++) {
      g.rotate(60.0);
      g.fillPolygon([24.0, radius, radius * 0.72, 48.0], [-16.0, -34.0, 38.0, 26.0], 4);
    }
    g.setFill(Color.web("#E4FBFF"));
    g.fillOval(-36.0, -36.0, 72.0, 72.0);
    g.setFill(Color.web("#31586A"));
    g.fillOval(-14.0, -14.0, 28.0, 28.0);
    g.restore();
  }
  strokeBezier(g, x1, y1, controlX1, controlY1, controlX2, controlY2, x2, y2) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.bezierCurveTo(controlX1, controlY1, controlX2, controlY2, x2, y2);
    g.stroke();
  }
  drawGlasswindPlatforms(g) {
    for (let p of this.platforms) {
      if (p.y < this.battlefieldIslandY - 70.0) {
        let braceTopY = p.y + p.h;
        let braceBottomY = Math.min(this.battlefieldIslandY - 42.0, braceTopY + clamp((this.battlefieldIslandY - braceTopY) * 0.34, 105.0, 250.0));
        let left = p.x + 34.0;
        let right = p.x + p.w - 34.0;
        let center = p.x + p.w * 0.5;
        g.setStroke(Color.web("#07141D", 0.92));
        g.setLineWidth(19.0);
        g.strokeLine(left, braceTopY, center, braceBottomY);
        g.strokeLine(right, braceTopY, center, braceBottomY);
        g.strokeLine(left, braceTopY, right, braceTopY);
        g.setStroke(Color.web("#5A8798", 0.86));
        g.setLineWidth(7.0);
        g.strokeLine(left, braceTopY, center, braceBottomY);
        g.strokeLine(right, braceTopY, center, braceBottomY);
        g.strokeLine(left, braceTopY, right, braceTopY);
      }
      g.setFill(Color.web("#0B202C"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, 16.0, 16.0);
      g.setStroke(Color.web("#A4E3ED"));
      g.setLineWidth(8.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 16.0, 16.0);
      g.setFill(Color.web("#B2EBF2", 0.34));
      for (let panel = p.x + 22.0; panel < p.x + p.w - 30.0; panel += 150.0) {
        g.fillRect(panel, p.y + 8.0, Math.min(118.0, p.x + p.w - panel - 12.0), 12.0);
      }
    }
  }
  drawWorldseamPlatforms(g) {
    for (let p of this.platforms) {
      let center = p.x + p.w * 0.5;
      let left = center < 2700.0;
      let right = center > 3300.0;
      let mainLandmass = Math.abs(p.y - this.battlefieldIslandY) < 2.0 && p.w > 1500.0;
      let innerRecovery = p.y > this.battlefieldIslandY + 80.0 && center > 2500.0 && center < 3500.0;
      let edge = left ? Color.web("#00E5FF") : right ? Color.web("#EA80FC") : Color.web("#FFF59D");
      let fill = left ? Color.web("#0A2632") : right ? Color.web("#29122D") : Color.web("#282437");
      if (mainLandmass) {
        let innerX = left ? p.x + p.w : p.x;
        g.setFill(fill.deriveColor(0, 0.84, 0.62, 0.98));
        if (left) {
          g.fillPolygon([p.x, p.x + p.w, innerX - 85.0, innerX - 270.0, p.x + 170.0], [p.y, p.y, 2400 + 270.0, 3000, 3000], 5);
        } else {
          g.fillPolygon([p.x, p.x + p.w, p.x + p.w - 170.0, innerX + 270.0, innerX + 85.0], [p.y, p.y, 3000, 3000, 2400 + 270.0], 5);
        }
        g.setStroke(edge.deriveColor(0, 1, 1, 0.28));
        g.setLineWidth(10.0);
        for (let crack = p.x + 260.0; crack < p.x + p.w - 100.0; crack += 420.0) {
          g.strokeLine(crack, p.y + 65.0, crack + (left ? 80.0 : -80.0), p.y + 280.0);
        }
      }
      if (p.y < this.battlefieldIslandY - 70.0) {
        g.setFill(fill.deriveColor(0, 0.8, 0.65, 0.74));
        g.fillPolygon([p.x + p.w * 0.18, p.x + p.w * 0.82, p.x + p.w * 0.6, p.x + p.w * 0.4], [p.y + p.h, p.y + p.h, Math.min(2400 + 150.0, p.y + 560.0), Math.min(2400 + 150.0, p.y + 560.0)], 4);
      }
      g.setFill(fill);
      g.fillRoundRect(p.x, p.y, p.w, p.h, 18.0, 18.0);
      g.setStroke(edge);
      g.setLineWidth(8.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 18.0, 18.0);
      g.setFill(edge.deriveColor(0, 1, 1, 0.3));
      g.fillRoundRect(p.x + 16.0, p.y + 8.0, Math.max(0.0, p.w - 32.0), 11.0, 8.0, 8.0);
      if (innerRecovery) {
        g.setFill(Color.web("#FFF59D", 0.75));
        g.fillPolygon([center - 28.0, center + 28.0, center], [p.y + p.h + 14.0, p.y + p.h + 14.0, p.y + p.h + 56.0], 3);
      }
    }
  }
  drawObsidianFoundryMachinery(g, time, ambientFx) {
    for (let furnace = 0; furnace < 6; furnace++) {
      let x = 230.0 + furnace * 1110.0;
      let breathe = ambientFx ? 0.06 * Math.sin(time * 1.25 + furnace) : 0.0;
      g.setFill(Color.web("#09080B", 0.96));
      g.fillRoundRect(x, 760.0, 620.0, 670.0, 85.0, 85.0);
      g.setStroke(Color.web("#5B3430", 0.94));
      g.setLineWidth(24.0);
      g.strokeRoundRect(x, 760.0, 620.0, 670.0, 85.0, 85.0);
      g.setFill(Color.web("#FF6D00", clamp(0.25 + breathe, 0.16, 0.34)));
      g.fillRoundRect(x + 92.0, 940.0, 436.0, 365.0, 180.0, 180.0);
      g.setFill(Color.web("#FFCA28", 0.24));
      for (let flame = 0; flame < 4; flame++) {
        let flameX = x + 145.0 + flame * 95.0;
        g.fillPolygon([flameX - 48.0, flameX, flameX + 48.0], [1285.0, 1030.0 - (flame % 2) * 70.0, 1285.0], 3);
      }
    }
    g.setStroke(Color.web("#604B4B", 0.84));
    g.setLineWidth(34.0);
    g.strokeLine(0.0, 580.0, 6000, 580.0);
    g.setLineWidth(18.0);
    for (let x = 450.0; x < 6000; x += 760.0) {
      g.strokeLine(x, 570.0, x, 1010.0);
      g.setStroke(Color.web("#A65D45", 0.78));
      g.strokeOval(x - 95.0, 900.0, 190.0, 190.0);
      g.setLineWidth(12.0);
      for (let spoke = 0; spoke < 6; spoke++) {
        let angle = (spoke * 60.0 * Math.PI / 180);
        g.strokeLine(x, 995.0, x + Math.cos(angle) * 82.0, 995.0 + Math.sin(angle) * 82.0);
      }
      g.setStroke(Color.web("#604B4B", 0.84));
      g.setLineWidth(18.0);
    }
  }
  drawObsidianPressLane(g, pressIndex) {
    let x = Stage.OBSIDIAN_PRESS_X[pressIndex];
    let phase = !this.enabled ? 0 : this.obsidianPressPhase(pressIndex);
    let warning = phase >= Stage.OBSIDIAN_PRESS_WARNING_FRAME && phase < Stage.OBSIDIAN_PRESS_ACTIVE_FRAME;
    let active = phase >= Stage.OBSIDIAN_PRESS_ACTIVE_FRAME && phase < Stage.OBSIDIAN_PRESS_END_FRAME;
    let state = active ? Color.web("#FF3D00") : warning ? Color.web("#FFEA00") : Color.web("#546E7A");
    g.setFill(state.deriveColor(0, 1, 1, active ? 0.22 : warning ? 0.14 : 0.07));
    g.fillRect(x - 205.0, 500.0, 410.0, this.battlefieldIslandY - 500.0);
    g.setFill(Color.web("#171318", 0.96));
    g.fillRect(x - 215.0, this.battlefieldIslandY - 18.0, 430.0, 70.0);
    for (let stripe = x - 205.0; stripe < x + 205.0; stripe += 82.0) {
      g.setFill(state.deriveColor(0, 1, 1, active ? 0.92 : warning ? 0.78 : 0.42));
      g.fillPolygon([stripe, stripe + 34.0, stripe + 76.0, stripe + 42.0], [this.battlefieldIslandY + 48.0, this.battlefieldIslandY + 48.0, this.battlefieldIslandY - 14.0, this.battlefieldIslandY - 14.0], 4);
    }
    g.setFill(state);
    g.fillOval(x - 22.0, 260.0, 44.0, 44.0);
    g.setStroke(state.deriveColor(0, 1, 1, 0.45));
    g.setLineWidth(8.0);
    g.strokeOval(x - 37.0, 245.0, 74.0, 74.0);
  }
  drawObsidianPress(g, pressIndex) {
    let x = Stage.OBSIDIAN_PRESS_X[pressIndex];
    let phase = !this.enabled ? 0 : this.obsidianPressPhase(pressIndex);
    let warning = phase >= Stage.OBSIDIAN_PRESS_WARNING_FRAME && phase < Stage.OBSIDIAN_PRESS_ACTIVE_FRAME;
    let active = phase >= Stage.OBSIDIAN_PRESS_ACTIVE_FRAME && phase < Stage.OBSIDIAN_PRESS_END_FRAME;
    let headY = active ? this.battlefieldIslandY - 255.0 : 520.0;
    if (warning) {
      let warningAlpha = 0.24 + 0.28 * Math.sin((phase - Stage.OBSIDIAN_PRESS_WARNING_FRAME) * 0.36);
      g.setFill(Color.web("#FFEA00", Math.max(0.12, warningAlpha)));
      g.fillRect(x - 205.0, 520.0, 410.0, this.battlefieldIslandY - 520.0);
      g.setFill(Color.web("#FFF59D"));
      g.setFont(Font.font("Consolas", 'BOLD', 25));
      g.setTextAlign('CENTER');
      g.fillText("PRESS " + (pressIndex + 1) + " ARMED", x, 480.0);
      g.setTextAlign('LEFT');
    }
    g.setFill(Color.web("#2A2529"));
    g.fillRect(x - 92.0, 190.0, 184.0, Math.max(0.0, headY - 190.0));
    g.setStroke(active ? Color.web("#FF3D00") : Color.web("#9E7770"));
    g.setLineWidth(16.0);
    g.strokeRect(x - 205.0, headY, 410.0, 220.0);
    g.setFill(active ? Color.web("#5D211D") : Color.web("#2E292E"));
    g.fillRect(x - 197.0, headY + 8.0, 394.0, 204.0);
    g.setFill(Color.web("#FFAB40", active ? 0.86 : 0.24));
    for (let tooth = x - 168.0; tooth < x + 180.0; tooth += 72.0) {
      g.fillPolygon([tooth, tooth + 50.0, tooth + 25.0], [headY + 212.0, headY + 212.0, headY + 252.0], 3);
    }
  }
  drawObsidianFoundryPlatforms(g) {
    for (let p of this.platforms) {
      let mainFloor = Math.abs(p.y - this.battlefieldIslandY) < 2.0 && p.w > 3000.0;
      let pressCatwalk = p.y < this.battlefieldIslandY - 300.0 && p.w >= 500.0 && p.w <= 900.0;
      if (mainFloor) {
        g.setFill(Color.web("#151216", 0.98));
        g.fillRect(p.x, p.y + p.h, p.w, 255.0);
        g.setStroke(Color.web("#5F3B35", 0.82));
        g.setLineWidth(14.0);
        for (let brace = p.x + 120.0; brace < p.x + p.w - 120.0; brace += 310.0) {
          g.strokeLine(brace, p.y + p.h + 25.0, brace + 210.0, p.y + p.h + 230.0);
          g.strokeLine(brace + 210.0, p.y + p.h + 25.0, brace, p.y + p.h + 230.0);
        }
      }
      if (p.y < this.battlefieldIslandY - 70.0) {
        g.setFill(Color.web("#211B20", 0.92));
        let support = Math.min(2400 + 110.0, p.y + 520.0);
        g.fillPolygon([p.x + 35.0, p.x + p.w - 35.0, p.x + p.w * 0.66, p.x + p.w * 0.34], [p.y + p.h, p.y + p.h, support, support], 4);
      }
      if (pressCatwalk) {
        g.setStroke(Color.web("#8D6E63", 0.72));
        g.setLineWidth(8.0);
        let ladderX = p.x + p.w * 0.5;
        g.strokeLine(ladderX - 30.0, p.y + p.h, ladderX - 30.0, this.battlefieldIslandY);
        g.strokeLine(ladderX + 30.0, p.y + p.h, ladderX + 30.0, this.battlefieldIslandY);
        for (let rung = p.y + p.h + 34.0; rung < this.battlefieldIslandY; rung += 66.0) {
          g.strokeLine(ladderX - 30.0, rung, ladderX + 30.0, rung);
        }
      }
      g.setFill(Color.web("#211B20"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, 14.0, 14.0);
      g.setStroke(Color.web("#D46A43"));
      g.setLineWidth(8.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 14.0, 14.0);
      g.setFill(Color.web("#FFAB40", 0.34));
      g.fillRect(p.x + 18.0, p.y + 9.0, Math.max(0.0, p.w - 36.0), 11.0);
      for (let rivet = p.x + 36.0; rivet < p.x + p.w - 20.0; rivet += 130.0) {
        g.setFill(Color.web("#FFE0B2", 0.62));
        g.fillOval(rivet, p.y + p.h - 18.0, 10.0, 10.0);
      }
    }
  }
  drawResonanceHallPlatforms(g) {
    for (let p of this.platforms) {
      if (p.y < this.battlefieldIslandY - 90.0) {
        g.setStroke(Color.web("#5A3427", 0.72));
        g.setLineWidth(13.0);
        g.strokeLine(p.x + 28.0, 170.0, p.x + 28.0, p.y);
        g.strokeLine(p.x + p.w - 28.0, 170.0, p.x + p.w - 28.0, p.y);
      }
      g.setFill(Color.web("#2B171D"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, 22, 22);
      g.setStroke(Color.web("#D7A34C"));
      g.setLineWidth(8.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 22, 22);
      g.setFill(Color.web("#7BE3DF", 0.48));
      g.fillRoundRect(p.x + 18.0, p.y + 8.0, Math.max(0.0, p.w - 36.0), 10.0, 10, 10);
    }
  }
  drawSignalSpirePlatforms(g) {
    for (let p of this.platforms) {
      let anchorX = p.x + p.w * 0.5 < 3000.0 ? 2760.0 : 3240.0;
      if (p.y < this.battlefieldIslandY - 70.0) {
        g.setStroke(Color.web("#4D6171", 0.62));
        g.setLineWidth(10.0);
        g.strokeLine(p.x + p.w * 0.15, p.y + p.h, anchorX, Math.min(2400 + 100.0, p.y + 420.0));
        g.strokeLine(p.x + p.w * 0.85, p.y + p.h, anchorX, Math.min(2400 + 100.0, p.y + 420.0));
      }
      g.setFill(Color.web("#162431"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, 16, 16);
      g.setStroke(Color.web("#8298AA"));
      g.setLineWidth(7.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 16, 16);
      g.setFill(Color.web("#67E8F9", 0.68));
      g.fillRect(p.x + 18.0, p.y + 8.0, Math.max(0.0, p.w - 36.0), 9.0);
      for (let bolt = p.x + 34.0; bolt < p.x + p.w - 20.0; bolt += 160.0) {
        g.setFill(Color.web("#DDE7ED", 0.75));
        g.fillOval(bolt, p.y + p.h - 18.0, 10.0, 10.0);
      }
    }
  }
  drawSilentAmphitheaterPlatforms(g) {
    for (let p of this.platforms) {
      if (p.y < this.battlefieldIslandY - 80.0) {
        g.setFill(Color.web("#24212B", 0.9));
        let pedestalW = Math.min(140.0, p.w * 0.22);
        g.fillPolygon([p.x + p.w * 0.5 - pedestalW, p.x + p.w * 0.5 + pedestalW, p.x + p.w * 0.5 + pedestalW * 0.55, p.x + p.w * 0.5 - pedestalW * 0.55], [p.y + p.h, p.y + p.h, this.battlefieldIslandY + 70.0, this.battlefieldIslandY + 70.0], 4);
      }
      g.setFill(Color.web("#292632"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, 18, 18);
      g.setStroke(Color.web("#7B7484"));
      g.setLineWidth(8.0);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 18, 18);
      g.setFill(Color.web("#FFE082", 0.46));
      g.fillRoundRect(p.x + 20.0, p.y + 9.0, Math.max(0.0, p.w - 40.0), 9.0, 8, 8);
    }
  }
  drawCityArena(g, ambientFx) {
    let parliamentTowers = this.activeArenaGeometryVariant === 'PARLIAMENT_ROOFTOPS';
    let rooftopRelay = this.activeArenaGeometryVariant === 'ROOFTOP_RELAY';
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    if (rooftopRelay) {
      g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#203A66")), new Stop(0.34, Color.web("#59647E")), new Stop(0.56, Color.web("#B47D78")), new Stop(0.72, Color.web("#747785")), new Stop(1.0, Color.web("#48576B"))));
      g.fillRect(0, 0, 6000, 3000);
    } else {
      let skyTop = Color.web(parliamentTowers ? "#020516" : "#07102A");
      let skyBottom = Color.web(parliamentTowers ? "#24335B" : "#351B50");
      for (let i = 0; i < 640; i++) {
        let ratio = i / 640.0;
        g.setFill(skyTop.interpolate(skyBottom, ratio));
        g.fillRect(0, i * (3000 / 640.0), 6000, 3000 / 640.0 + 3);
      }
    }
    if (!rooftopRelay) {
      this.drawCityStars(g, ambientFx, time, parliamentTowers);
    }
    if (parliamentTowers) {
      this.drawParliamentMoon(g, ambientFx, time);
      this.drawParliamentDistantCity(g, ambientFx, time);
      this.drawParliamentTowerBodies(g, ambientFx, time);
      this.drawParliamentCloudDeck(g, ambientFx, time);
    } else { if (rooftopRelay) {
      this.drawRooftopRelayDawn(g, ambientFx, time);
      this.drawCityPlayableBuildingBodies(g, ambientFx, time);
      this.drawRooftopRelayCloudDeck(g, ambientFx, time);
    } else {
      this.drawGroundedCitySkyline(g, ambientFx, time);
      this.drawCityPlayableBuildingBodies(g, ambientFx, time);
      this.drawCityStreet(g, ambientFx, time);
    } }
    this.drawCityPlatforms(g, parliamentTowers);
    this.drawCityRooftopFixtures(g, parliamentTowers);
    if (rooftopRelay) {
      this.drawRooftopRelayLandmarks(g);
    }
    this.drawCityNeonSigns(g, ambientFx, time, parliamentTowers);
  }
  drawRooftopRelayLandmarks(g) {
    let nestX = 430.0;
    let nestY = 2400 - 250.0;
    g.setStroke(Color.web("#7A4E32"));
    g.setLineWidth(9.0);
    for (let i = 0; i < 9; i++) {
      let offset = (i - 4) * 16.0;
      g.strokeArc(nestX - 92 + offset * 0.12, nestY - 46 + Math.abs(offset) * 0.1, 184 - Math.abs(offset) * 0.32, 70, 190, 160, 'OPEN');
    }
    g.setFill(Color.web("#D9E2E7"));
    g.fillOval(nestX - 26, nestY - 54, 34, 44);
    g.setFill(Color.web("#ECEFF1"));
    g.fillOval(nestX + 10, nestY - 48, 30, 38);
    let towerX = 4580.0;
    let towerY = 2400 - 1310.0;
    g.setStroke(Color.web("#263746"));
    g.setLineWidth(12.0);
    g.strokeLine(towerX - 95, towerY + 150, towerX - 62, towerY + 36);
    g.strokeLine(towerX + 95, towerY + 150, towerX + 62, towerY + 36);
    g.setFill(Color.web("#455A64"));
    g.fillRoundRect(towerX - 115, towerY - 34, 230, 100, 42, 42);
    g.setStroke(Color.web("#80DEEA", 0.52));
    g.setLineWidth(4.0);
    g.strokeRoundRect(towerX - 115, towerY - 34, 230, 100, 42, 42);
  }
  drawRooftopRelayDawn(g, ambientFx, time) {
    let sunX = this.parallaxAdjustedWorldX(5300.0, 0.018);
    let sunY = 410.0;
    g.setFill(Color.web("#FFD180", 0.13));
    g.fillOval(sunX - 310, sunY - 310, 620, 620);
    g.setFill(Color.web("#FFF3C4", 0.86));
    g.fillOval(sunX - 105, sunY - 105, 210, 210);
    this.drawGroundedCityLayer(g, 340, 1050, 0.08, Color.web("#30384A", 0.72), Color.web("#A7C5D8", 0.13));
    this.drawGroundedCityLayer(g, 610, 1260, 0.2, Color.web("#171C2C", 0.92), Color.web("#B98AAE", 0.16));
    let beaconX = this.parallaxAdjustedWorldX(5570.0, 0.11);
    let beaconPulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.4) : 0.56;
    g.setFill(Color.web("#E9F8FF", 0.035 + beaconPulse * 0.025));
    g.fillOval(beaconX - 250, 250, 500, 500);
    g.setStroke(Color.web("#80DEEA", 0.24 + beaconPulse * 0.18));
    g.setLineWidth(8);
    g.strokeOval(beaconX - 130, 370, 260, 260);
    g.strokeOval(beaconX - 205, 295, 410, 410);
    g.setLineWidth(6);
    g.strokeLine(beaconX, 500, beaconX - 105, 280);
    g.strokeLine(beaconX, 500, beaconX + 105, 280);
    g.setFill(Color.web("#DFFBFF", 0.74 + beaconPulse * 0.16));
    g.fillOval(beaconX - 34, 468, 68, 68);
  }
  drawRooftopRelayCloudDeck(g, ambientFx, time) {
    let drift = ambientFx ? (time * 9.0) % 900.0 : 160.0;
    g.setFill(new LinearGradient(0, 2400 + 80, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.TRANSPARENT), new Stop(0.42, Color.web("#EAF4FA", 0.07)), new Stop(1.0, Color.web("#F6E8E2", 0.16))));
    g.fillRect(0, 2400 + 80, 6000, 3000 - 2400 - 80);
    for (let i = -2; i < 10; i++) {
      let x = i * 760.0 + drift;
      g.setFill(Color.web(i % 2 === 0 ? "#FFF4E5" : "#E6F3FA", 0.14));
      g.fillOval(x, 2400 + 105 + mod(i, 3) * 38.0, 720, 190);
      g.fillOval(x + 170, 2400 + 28 + mod(i, 2) * 34.0, 390, 180);
    }
  }
  ashfallHazardStrengthMultiplier() {
    return this.classicModeActive && !this.bossRushModeActive && !this.ashfallTrialModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'PHOENIX_REBIRTH' && this.classicPhoenixRebirthPhaseActive ? 1.25 : 1.0;
  }
  drawCityStars(g, ambientFx, time, highAltitude) {
    let index = 0;
    for (let star of this.cityStars) {
      let twinkle = ambientFx ? 0.54 + 0.34 * Math.sin(time * 1.15 + index * 0.73) : 0.58;
      let alpha = (highAltitude ? 0.52 : 0.3) * clamp(twinkle, 0.18, 1.0);
      let size = index % 17 === 0 ? 3.6 : index % 7 === 0 ? 2.4 : 1.4;
      g.setFill(Color.web(index % 13 === 0 ? "#B3E5FC" : "#FFFFFF", alpha));
      g.fillOval(star[0] - size * 0.5, star[1] - size * 0.5, size, size);
      index++;
    }
  }
  drawParliamentMoon(g, ambientFx, time) {
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 0.42) : 0.5;
    let moonX = 4860;
    let moonY = 310;
    g.setFill(Color.web("#90CAF9", 0.045 + pulse * 0.025));
    g.fillOval(moonX - 270, moonY - 270, 540, 540);
    g.setFill(Color.web("#DDEBFF", 0.1));
    g.fillOval(moonX - 178, moonY - 178, 356, 356);
    g.setFill(Color.web("#F5F8FF", 0.88));
    g.fillOval(moonX - 116, moonY - 116, 232, 232);
    g.setFill(Color.web("#B0BEC5", 0.2));
    g.fillOval(moonX - 54, moonY - 70, 52, 34);
    g.fillOval(moonX + 34, moonY + 20, 38, 28);
    g.fillOval(moonX - 66, moonY + 48, 26, 20);
  }
  drawParliamentDistantCity(g, ambientFx, time) {
    this.drawParliamentSkylineLayer(g, 0, 330, 2080, 2400 + 470.0, 0.08, Color.web("#10162B", 0.52), Color.web("#78A7C7", 0.14));
    this.drawParliamentSkylineLayer(g, 1, 510, 1840, 2400 + 520.0, 0.18, Color.web("#11192E", 0.7), Color.web("#CE7FC9", 0.16));
    this.drawParliamentSkylineLayer(g, 2, 740, 1760, 2400 + 580.0, 0.3, Color.web("#0B1122", 0.88), Color.web("#64D8E8", 0.19));
    if (ambientFx) {
      for (let i = 0; i < 7; i++) {
        let span = 6000 + 900.0;
        let aircraftX = (time * (24 + i * 5) + i * 940.0) % span - 450.0;
        let aircraftY = 1040 + (i % 4) * 175.0;
        let light = i % 2 === 0 ? Color.web("#FF5252", 0.76) : Color.web("#80DEEA", 0.72);
        g.setFill(light);
        g.fillOval(aircraftX, aircraftY, 9, 5);
        g.setStroke(light.deriveColor(0, 1, 1, 0.24));
        g.setLineWidth(2);
        g.strokeLine(aircraftX - 82, aircraftY + 2, aircraftX, aircraftY + 2);
      }
    }
  }
  drawParliamentSkylineLayer(g, layer, spacing, topBase, baseY, movementFactor, buildingColor, windowColor) {
    let count = Math.trunc(Math.ceil((6000 + 1800.0) / spacing));
    for (let i = -3; i < count; i++) {
      let shape = mod(i * 5 + layer * 3, 9);
      let worldX = i * spacing + layer * 117.0;
      let x = this.parallaxAdjustedWorldX(worldX, movementFactor);
      let width = spacing * (0.52 + mod(i * 7 + layer, 4) * 0.07);
      let topY = topBase + mod(i * 173 + layer * 91, 430);
      if (shape === 0 || shape === 5) {
        topY -= 300 + layer * 55.0;
      }
      g.setFill(buildingColor);
      g.fillRect(x, topY, width, baseY - topY);
      if (shape % 3 === 0) {
        g.fillPolygon([x, x + width * 0.5, x + width], [topY, topY - 110 - layer * 24.0, topY], 3);
        g.setStroke(buildingColor.brighter().deriveColor(0, 1, 1, 0.42));
        g.setLineWidth(3 + layer);
        g.strokeLine(x + width * 0.5, topY - 106 - layer * 24.0, x + width * 0.5, topY - 205 - layer * 32.0);
      } else { if (shape % 3 === 1) {
        g.fillRect(x + width * 0.18, topY - 58, width * 0.64, 58);
      } }
      g.setFill(windowColor);
      let windowW = Math.max(7, width * 0.08);
      let columnGap = Math.max(28, width * 0.22);
      for (let wx = x + width * 0.15; wx < x + width * 0.86; wx += columnGap) {
        for (let wy = topY + 100 + layer * 22.0; wy < Math.min(baseY - 60, 2400 + 260.0); wy += 104) {
          if ((Math.trunc(((wx + wy) / 31.0)) + layer) % 4 !== 0) {
            g.fillRoundRect(wx, wy, windowW, 23 + layer * 2.0, 4, 4);
          }
        }
      }
    }
  }
  drawParliamentTowerBodies(g, ambientFx, time) {
    let hazeBottom = 2400 + 520.0;
    for (let p of this.platforms) {
      if (p.signText === null || p.w < 1000.0) {
        continue;
      }
      let inset = Math.min(130.0, p.w * 0.09);
      let bodyLeft = p.x + inset;
      let bodyRight = p.x + p.w - inset;
      let bodyTop = p.y + p.h - 2.0;
      let lowerInset = inset * 1.65;
      g.setFill(new LinearGradient(0, bodyTop, 0, hazeBottom, false, 'NO_CYCLE', new Stop(0.0, Color.web("#111829", 0.98)), new Stop(0.55, Color.web("#121A2C", 0.8)), new Stop(1.0, Color.web("#172540", 0.16))));
      g.fillPolygon([bodyLeft, bodyRight, p.x + p.w - lowerInset, p.x + lowerInset], [bodyTop, bodyTop, hazeBottom, hazeBottom], 4);
      g.setStroke(Color.web("#4DD0E1", 0.2));
      g.setLineWidth(4);
      g.strokeLine(bodyLeft + 18, bodyTop + 28, p.x + lowerInset + 18, hazeBottom);
      g.setStroke(Color.web("#EC72D5", 0.16));
      g.strokeLine(bodyRight - 18, bodyTop + 28, p.x + p.w - lowerInset - 18, hazeBottom);
      let columns = Math.max(4, Math.trunc(Math.round((bodyRight - bodyLeft) / 190.0)));
      let gap = (bodyRight - bodyLeft) / (columns + 1.0);
      for (let col = 1; col <= columns; col++) {
        let wx = bodyLeft + col * gap - 20;
        for (let wy = bodyTop + 105; wy < Math.min(hazeBottom - 100, 2400 + 250.0); wy += 125) {
          let lit = ambientFx ? 0.15 + 0.1 * (0.5 + 0.5 * Math.sin(time * 0.34 + col + wy * 0.01)) : 0.17;
          g.setFill(Color.web(col % 3 === 0 ? "#FF80D5" : "#80DEEA", lit));
          g.fillRoundRect(wx, wy, 40, 50, 6, 6);
        }
      }
    }
  }
  drawParliamentCloudDeck(g, ambientFx, time) {
    let drift = ambientFx ? (time * 13.0) % 820.0 : 180.0;
    g.setFill(Color.web("#A9C7D8", 0.1));
    g.fillRect(0, 2400 - 110.0, 6000, 3000 - 2400 + 110.0);
    for (let layer = 0; layer < 3; layer++) {
      let y = 2400 - 170.0 + layer * 105.0;
      let alpha = 0.13 + layer * 0.055;
      g.setFill(Color.web(layer === 0 ? "#B5CFDD" : "#D7E4EA", alpha));
      for (let i = -3; i < 11; i++) {
        let x = i * 760.0 + drift * (0.35 + layer * 0.24) - layer * 210.0;
        let w = 720 + ((i + layer) & 1) * 180.0;
        g.fillOval(x, y + (i % 3) * 24.0, w, 150 + layer * 36.0);
        g.fillOval(x + w * 0.22, y - 38 + (i % 2) * 20.0, w * 0.54, 150 + layer * 24.0);
      }
    }
    g.setFill(Color.web("#DCE9EF", 0.12));
    g.fillRect(0, 2400 + 170.0, 6000, 230.0);
  }
  drawGroundedCitySkyline(g, ambientFx, time) {
    let moonX = this.parallaxAdjustedWorldX(4720.0, 0.025);
    let moonY = 300.0;
    g.setFill(Color.web("#9FA8DA", 0.035));
    g.fillOval(moonX - 175, moonY - 175, 350, 350);
    g.setFill(Color.web("#E8ECFF", 0.56));
    g.fillOval(moonX - 82, moonY - 82, 164, 164);
    g.setFill(Color.web("#09112A", 0.97));
    g.fillOval(moonX - 34, moonY - 94, 158, 158);
    this.drawGroundedCityLayer(g, 430, 1280, 0.12, Color.web("#15142A", 0.68), Color.web("#5C6BC0", 0.18));
    this.drawGroundedCityLayer(g, 780, 900, 0.3, Color.web("#0D1020", 0.92), Color.web("#FF67CC", ambientFx ? 0.34 : 0.22));
    if (ambientFx) {
      g.setFill(Color.web("#80DEEA", 0.16));
      for (let i = 0; i < 8; i++) {
        let x = (time * (16 + i * 3) + i * 820.0) % (6000 + 500.0) - 250.0;
        let y = 720 + (i % 4) * 210.0;
        g.fillOval(x, y, 7, 4);
      }
    }
  }
  drawCityPlayableBuildingBodies(g, ambientFx, time) {
    let layout = this.activeArenaGeometryVariant === 'ROOFTOP_RELAY' ? CityBuildingGeometry.createRooftopRelay(this.platforms, 2400) : CityBuildingGeometry.create(this.platforms, 2400);
    for (let facade of layout.facades) {
      this.drawCityRectangularFacade(g, facade, ambientFx, time);
    }
    for (let braces of layout.balconyBraces) {
      this.drawCityBalconyBraces(g, braces);
    }
  }
  drawCityRectangularFacade(g, facade, ambientFx, time) {
    let roof = facade.roof;
    let bounds = facade.bounds;
    let roofBottom = bounds.y;
    let baseY = bounds.bottom;
    let bodyX = bounds.x;
    let bodyW = bounds.width;
    let bodyH = bounds.height;
    let bodyTop = roof.w >= 500.0 ? Color.web("#111426") : Color.web("#17172A");
    let bodyBottom = roof.w >= 500.0 ? Color.web("#1B1C32") : Color.web("#232039");
    g.setFill(new LinearGradient(0, roofBottom, 0, baseY, false, 'NO_CYCLE', new Stop(0.0, bodyTop), new Stop(1.0, bodyBottom)));
    g.fillRect(bodyX, roofBottom, bodyW, bodyH);
    g.setStroke(Color.web("#303852", 0.66));
    g.setLineWidth(2.0);
    g.strokeRect(bodyX, roofBottom, bodyW, bodyH);
    let columns = clamp(Math.trunc(Math.round(bodyW / 120.0)), 1, 6);
    let columnGap = bodyW / (columns + 1.0);
    for (let col = 1; col <= columns; col++) {
      let wx = bodyX + col * columnGap - 14.0;
      for (let wy = roofBottom + 64.0; wy < baseY - 34.0; wy += 104.0) {
        let shimmer = ambientFx ? 0.18 + 0.08 * (0.5 + 0.5 * Math.sin(time * 0.42 + col + wy * 0.012)) : 0.21;
        g.setFill(Color.web((col + Math.trunc((wy / 94.0))) % 3 === 0 ? "#C75AAB" : "#4F7898", shimmer));
        g.fillRect(wx, wy, 28, 38);
      }
    }
  }
  drawCityBalconyBraces(g, braces) {
    let balcony = braces.balcony;
    let undersideY = balcony.y + balcony.h;
    if (braces.integratedIntoFacade) {
      g.setFill(Color.web("#171B2D", 0.92));
      g.fillRect(balcony.x + 18.0, undersideY, Math.max(40.0, balcony.w - 36.0), 18.0);
    }
    g.setStroke(Color.web("#39435F", 0.88));
    g.setLineWidth(8.0);
    for (let segment of braces.segments) {
      g.strokeLine(segment.start.x, segment.start.y, segment.end.x, segment.end.y);
    }
    g.setStroke(Color.web("#2DE2E6", 0.16));
    g.setLineWidth(2.0);
    for (let segment of braces.segments) {
      g.strokeLine(segment.start.x, segment.start.y + 2.0, segment.end.x, segment.end.y - 2.0);
    }
    g.setFill(Color.web("#60708E", 0.94));
    for (let segment of braces.segments) {
      g.fillOval(segment.end.x - 8.0, segment.end.y - 8.0, 16.0, 16.0);
    }
  }
  drawGroundedCityLayer(g, spacing, topBase, movementFactor, buildingColor, windowColor) {
    let count = Math.trunc(Math.ceil((6000 + 1400.0) / spacing));
    for (let i = -2; i < count; i++) {
      let x = this.parallaxAdjustedWorldX(i * spacing, movementFactor);
      let width = spacing * (0.62 + mod(i, 3) * 0.08);
      let topY = topBase + mod(i * 197, 560);
      if (mod(i, 5) === 0) {
        topY -= 270;
      }
      g.setFill(buildingColor);
      g.fillRect(x, topY, width, 2400 - topY);
      if (mod(i, 3) === 0) {
        g.fillPolygon([x, x + width * 0.5, x + width], [topY, topY - 120, topY], 3);
      } else {
        g.fillRect(x + width * 0.18, topY - 54, width * 0.64, 54);
      }
      g.setFill(windowColor);
      for (let wx = x + 54; wx < x + width - 30; wx += 96) {
        for (let wy = topY + 92; wy < 2400 - 50; wy += 132) {
          if ((Math.trunc(((wx + wy) / 47.0))) % 5 !== 0) {
            g.fillRoundRect(wx, wy, 30, 48, 5, 5);
          }
        }
      }
    }
  }
  drawCityStreet(g, ambientFx, time) {
    g.setFill(Color.web("#101321"));
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(Color.web("#202338"));
    g.fillRect(0, 2400, 6000, 54);
    g.setStroke(Color.web("#FF3DC8", 0.2));
    g.setLineWidth(5);
    let shift = ambientFx ? (time * 18.0) % 360.0 : 0.0;
    for (let x = -420 + shift; x < 6000 + 420; x += 360) {
      g.strokeLine(x, 2400 + 240, x + 180, 2400 + 60);
    }
  }
  drawCityPlatforms(g, parliamentTowers) {
    for (let p of this.platforms) {
      if (p.y >= 2400 - 2.0 || p.x < -50.0 || p.x >= 6000) {
        continue;
      }
      let towerRoof = parliamentTowers && p.signText !== null && p.w >= 1000.0;
      let round = towerRoof ? 20.0 : 12.0;
      g.setFill(Color.web(towerRoof ? "#161D2D" : "#292C40"));
      g.fillRoundRect(p.x, p.y + p.h * 0.26, p.w, p.h * 0.94, round, round);
      g.setFill(Color.web(towerRoof ? "#303A50" : "#45485C"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, round, round);
      g.setFill(Color.web("#8793A8", 0.22));
      g.fillRoundRect(p.x + 9, p.y + 7, Math.max(18, p.w - 18), Math.max(9, p.h * 0.27), round, round);
      let edge = towerRoof ? Color.web("#72F1FF") : Color.web("#2DE2E6");
      g.setStroke(edge.deriveColor(0, 1, 1, 0.84));
      g.setLineWidth(towerRoof ? 5.0 : 3.5);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, round, round);
      if (p.y < 2400 - 400.0) {
        g.setStroke(Color.web("#FF3DC8", towerRoof ? 0.48 : 0.72));
        g.setLineWidth(2.2);
        g.strokeRoundRect(p.x - 8, p.y - 8, p.w + 16, p.h + 16, round + 4, round + 4);
      }
      if (towerRoof) {
        g.setStroke(Color.web("#FFCA28", 0.36));
        g.setLineWidth(4);
        for (let markX = p.x + 70; markX < p.x + p.w - 50; markX += 180) {
          g.strokeLine(markX, p.y + p.h - 16, markX + 50, p.y + p.h - 16);
        }
      }
    }
  }
  drawCityRooftopFixtures(g, parliamentTowers) {
    for (let p of this.platforms) {
      if (p.w <= 300.0 || p.y >= 2400 - 200.0 || p.y >= 2400 - 2.0) {
        continue;
      }
      let fixtureCount = p.w >= 760.0 ? 2 : 1;
      let boxW = clamp(p.w * 0.13, 78.0, 118.0);
      let boxH = parliamentTowers ? 48.0 : 43.0;
      for (let i = 0; i < fixtureCount; i++) {
        let boxX = fixtureCount === 1 ? p.x + 34.0 : (i === 0 ? p.x + 58.0 : p.x + p.w - boxW - 58.0);
        let boxY = p.y - boxH;
        g.setFill(Color.web("#1B2230"));
        g.fillRoundRect(boxX, boxY, boxW, boxH, 8, 8);
        g.setStroke(Color.web("#718096", 0.72));
        g.setLineWidth(2.4);
        g.strokeRoundRect(boxX, boxY, boxW, boxH, 8, 8);
        g.setFill(Color.web("#0A101A"));
        g.fillOval(boxX + boxW * 0.31, boxY + 10, boxW * 0.38, boxH * 0.5);
        g.setStroke(Color.web("#90A4AE", 0.52));
        g.setLineWidth(2);
        g.strokeOval(boxX + boxW * 0.31, boxY + 10, boxW * 0.38, boxH * 0.5);
        g.strokeLine(boxX + boxW * 0.5, boxY + 13, boxX + boxW * 0.5, boxY + boxH * 0.55);
      }
    }
  }
  drawCityNeonSigns(g, ambientFx, time, parliamentTowers) {
    for (let p of this.platforms) {
      if (p.signText === null || (!p.signText.trim())) {
        continue;
      }
      let text = p.signText.toUpperCase();
      let paletteIndex = mod(hashCode(text), 4);
      let neon = (() => { switch (paletteIndex) {
        case 0: {
          return Color.web("#2DE2E6");
        }
        case 1: {
          return Color.web("#FF3DC8");
        }
        case 2: {
          return Color.web("#B388FF");
        }
        default: {
          return Color.web("#FFD740");
        }
      } })();
      let fontSize = clamp((p.w + 100.0) / Math.max(6.0, text.length * 0.78), parliamentTowers ? 24.0 : 19.0, parliamentTowers ? 36.0 : 31.0);
      let estimatedTextW = text.length * fontSize * 0.66;
      let panelW = Math.max(145.0, estimatedTextW + 72.0);
      panelW = Math.min(panelW, Math.max(170.0, p.w + (p.w < 320.0 ? 90.0 : -42.0)));
      let panelH = fontSize + 34.0;
      let panelX = p.x + p.w * 0.5 - panelW * 0.5;
      let panelBottom = p.y - 62.0;
      let panelY = panelBottom - panelH;
      let neonPulse = ambientFx ? 0.78 + 0.22 * Math.sin(time * 5.0 + p.x * 0.013) : 0.82;
      g.save();
      g.setStroke(Color.web("#101522", 0.94));
      g.setLineWidth(9);
      g.strokeLine(panelX + 24, panelBottom, panelX + 24, p.y - 8);
      g.strokeLine(panelX + panelW - 24, panelBottom, panelX + panelW - 24, p.y - 8);
      g.setFill(Color.web("#050914", 0.92));
      g.fillRoundRect(panelX, panelY, panelW, panelH, 14, 14);
      g.setStroke(neon.deriveColor(0, 1, 1, 0.2 + neonPulse * 0.25));
      g.setLineWidth(12);
      g.strokeRoundRect(panelX + 3, panelY + 3, panelW - 6, panelH - 6, 14, 14);
      if (ambientFx) {
        g.setEffect(new Glow(0.82));
      }
      g.setStroke(neon.deriveColor(0, 1, 1, neonPulse));
      g.setLineWidth(3.2);
      g.strokeRoundRect(panelX + 4, panelY + 4, panelW - 8, panelH - 8, 12, 12);
      g.setStroke(Color.WHITE.deriveColor(0, 1, 1, 0.72 * neonPulse));
      g.setLineWidth(1.2);
      g.strokeRoundRect(panelX + 8, panelY + 8, panelW - 16, panelH - 16, 9, 9);
      g.setFont(Font.font("Arial Black", 'BOLD', fontSize));
      g.setTextAlign('CENTER');
      let textY = panelY + panelH * 0.68;
      g.setStroke(neon.deriveColor(0, 1, 1, 0.52 * neonPulse));
      g.setLineWidth(5.4);
      g.strokeText(text, panelX + panelW * 0.5, textY);
      g.setFill(Color.WHITE.interpolate(neon, 0.34).deriveColor(0, 1, 1, neonPulse));
      g.fillText(text, panelX + panelW * 0.5, textY);
      g.restore();
    }
  }
  drawSwingingVines(g, ambientFx) {
    let junglePalette = this.selectedMap === 'VIBRANT_JUNGLE';
    for (let vine of this.swingingVines) {
      this.drawSwingingVine(g, vine, ambientFx, junglePalette);
    }
  }
  drawSwingingVine(g, vine, ambientFx, junglePalette) {
    let tipX = vine.gripX();
    let tipY = vine.gripY();
    let controlX = (vine.baseX + tipX) * 0.5 - Math.cos(vine.angle) * (junglePalette ? 34 : 22);
    let controlY = vine.baseY + vine.length * 0.42 + Math.abs(Math.sin(vine.angle)) * 28;
    let segments = 16;
    let vineCore = junglePalette ? Color.web("#2E7D32") : Color.web("#33691E");
    let vineHighlight = junglePalette ? Color.web("#66BB6A") : Color.web("#7CB342");
    let leaf = junglePalette ? Color.web("#8BC34A") : Color.web("#9CCC65");
    if (vine.temporary) {
      vineCore = Color.web("#43A047");
      vineHighlight = Color.web("#A5D6A7");
      leaf = Color.web("#C5E1A5");
    }
    if (vine.detaching) {
      vineCore = vineCore.deriveColor(0, 1, 1, 0.88);
      vineHighlight = vineHighlight.deriveColor(0, 1, 1, 0.7);
      leaf = leaf.deriveColor(0, 1, 1, 0.86);
    }
    let prevX = vine.baseX;
    let prevY = vine.baseY;
    for (let i = 1; i <= segments; i++) {
      let t = i / segments;
      let pointX = this.quadraticPoint(vine.baseX, controlX, tipX, t);
      let pointY = this.quadraticPoint(vine.baseY, controlY, tipY, t);
      g.setStroke(vineCore);
      g.setLineWidth(10 - t * 4);
      g.strokeLine(prevX, prevY, pointX, pointY);
      g.setStroke(vineHighlight.deriveColor(0, 1, 1, 0.62));
      g.setLineWidth(4 - t * 1.4);
      g.strokeLine(prevX + 1.5, prevY, pointX + 1.5, pointY);
      if (junglePalette && (i === 4 || i === 8 || i === 12)) {
        this.drawSwingingVineLeafCluster(g, pointX, pointY, leaf, ambientFx);
      }
      prevX = pointX;
      prevY = pointY;
    }
    if (!vine.detaching) {
      g.setFill(Color.web("#4E342E"));
      g.fillOval(vine.baseX - 14, vine.baseY - 12, 28, 24);
    } else {
      g.setStroke(Color.web("#6D4C41", 0.8));
      g.setLineWidth(3.0);
      g.strokeLine(vine.baseX - 6, vine.baseY - 5, vine.baseX + 3, vine.baseY + 8);
      g.strokeLine(vine.baseX + 1, vine.baseY - 6, vine.baseX + 8, vine.baseY + 6);
    }
    g.setFill(leaf);
    g.fillOval(tipX - 22, tipY - 14, 44, 28);
    g.fillOval(tipX - 12, tipY - 22, 30, 22);
    g.fillOval(tipX - 24, tipY - 8, 26, 18);
    if (ambientFx && junglePalette) {
      g.setEffect(new Glow(vine.temporary ? 0.35 : 0.18));
      g.setFill(Color.web("#F06292", vine.temporary ? 0.44 : 0.28));
      g.fillOval(tipX - 10, tipY - 10, 20, 20);
      g.setEffect(null);
    }
  }
  drawSwingingVineLeafCluster(g, x, y, leaf, ambientFx) {
    g.setFill(leaf);
    g.fillOval(x - 12, y - 10, 24, 16);
    g.fillOval(x - 4, y - 16, 20, 14);
    g.fillOval(x - 16, y - 4, 18, 14);
    if (ambientFx) {
      g.setFill(Color.web("#F8BBD0", 0.55));
      g.fillOval(x - 5, y - 5, 10, 10);
    }
  }
  quadraticPoint(start, control, end, t) {
    let inv = 1.0 - t;
    return inv * inv * start + 2 * inv * t * control + t * t * end;
  }
  drawVibrantJungleArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#082C36")), new Stop(0.42, Color.web("#2F7469")), new Stop(0.74, Color.web("#8CB68A")), new Stop(1.0, Color.web("#D4C47A"))));
    g.fillRect(0, 0, 6000, 3000);
    g.setFill(Color.web("#FFF1A8", 0.13));
    g.fillOval(4360.0, 140.0, 820.0, 820.0);
    g.setFill(Color.web("#FFF6BD", 0.82));
    g.fillOval(4650.0, 425.0, 240.0, 240.0);
    this.drawJungleDistantRidges(g);
    this.drawJungleMistBands(g, time, ambientFx);
    this.drawJungleDistantCanopy(g);
    for (let i = 0; i < Stage.JUNGLE_TREE_X.length; i++) {
      this.drawJungleLivingTree(g, Stage.JUNGLE_TREE_X[i], i);
    }
    this.drawJungleRootFloor(g);
    for (let platform of this.platforms) {
      if (this.isJungleAerialPlatform(platform)) { this.drawJungleBranchSupport(g, platform, false); }
    }
    for (let platform of this.platforms) {
      if (this.isJungleAerialPlatform(platform)) { this.drawJungleLivingLedge(g, platform, false); }
    }
    for (let vent of this.windVents) { this.drawJungleUpdraft(g, vent, time, ambientFx, false); }
    for (let node of this.nectarNodes) { this.drawJungleNectar(g, node, time, ambientFx, false); }
    this.drawJungleOrchidsAndFireflies(g, time, ambientFx);
  }
  drawJungleDistantRidges(g) {
    let peaks = this.mountainPeaks;
    g.setFill(Color.web("#174B45", 0.58));
    for (let m = 0; m < Stage.MOUNTAIN_X.length - 1; m++) {
      let baseY = 2400 + 340.0;
      let peakY = peaks !== null && m < peaks.length ? peaks[m] + 310.0 : 2400 - 650.0 - (m % 3) * 230.0;
      let midX = (Stage.MOUNTAIN_X[m] + Stage.MOUNTAIN_X[m + 1]) * 0.5;
      g.fillPolygon([Stage.MOUNTAIN_X[m], midX, Stage.MOUNTAIN_X[m + 1]], [baseY, peakY, baseY], 3);
    }
    g.setFill(Color.web("#123A38", 0.72));
    for (let m = 0; m < Stage.MOUNTAIN_X.length - 1; m++) {
      let baseY = 2400 + 390.0;
      let peakY = 2400 - 470.0 - (m % 2) * 260.0;
      let midX = (Stage.MOUNTAIN_X[m] + Stage.MOUNTAIN_X[m + 1]) * 0.5 + (m % 2 === 0 ? 110.0 : -90.0);
      g.fillPolygon([Stage.MOUNTAIN_X[m], midX, Stage.MOUNTAIN_X[m + 1]], [baseY, peakY, baseY], 3);
    }
  }
  drawJungleMistBands(g, time, ambientFx) {
    for (let band = 0; band < 4; band++) {
      let drift = ambientFx ? Math.sin(time * 0.08 + band * 1.4) * 65.0 : 0.0;
      let y = 1280.0 + band * 360.0;
      g.setFill(Color.web(band % 2 === 0 ? "#D7F2DF" : "#BCE5D9", 0.12 + band * 0.025));
      for (let cloud = 0; cloud < 7; cloud++) {
        let x = -520.0 + cloud * 1070.0 + (band % 2 === 0 ? drift : -drift);
        g.fillOval(x, y + (cloud % 2) * 42.0, 1180.0, 250.0);
      }
    }
  }
  drawJungleDistantCanopy(g) {
    for (let i = 0; i < 18; i++) {
      let x = 90.0 + i * 355.0;
      let top = 610.0 + (i % 4) * 115.0;
      let width = 92.0 + (i % 3) * 22.0;
      g.setFill(Color.web("#17483F", 0.66));
      g.fillRoundRect(x - width * 0.5, top, width, 2400 - top + 50.0, 60.0, 60.0);
      g.setFill(Color.web(i % 2 === 0 ? "#24634F" : "#1F5A49", 0.82));
      g.fillOval(x - 180.0, top - 85.0, 360.0, 190.0);
      g.fillOval(x - 115.0, top - 155.0, 280.0, 180.0);
    }
  }
  drawJungleLivingTree(g, centerX, index) {
    let crownY = 2400 - 2180.0 + (index % 2) * 80.0;
    let trunkTop = crownY + 105.0;
    let baseHalf = 155.0 + (index % 3) * 18.0;
    let topHalf = 82.0 + (index % 2) * 14.0;
    g.setFill(Color.web(index % 2 === 0 ? "#4B2E22" : "#543426"));
    g.fillPolygon([centerX - baseHalf, centerX - topHalf, centerX + topHalf, centerX + baseHalf], [2400 + 75.0, trunkTop, trunkTop, 2400 + 75.0], 4);
    g.setFill(Color.web("#744A2E", 0.78));
    g.fillPolygon([centerX - baseHalf * 0.46, centerX - topHalf * 0.42, centerX + topHalf * 0.06, centerX + baseHalf * 0.12], [2400 + 55.0, trunkTop + 15.0, trunkTop, 2400 + 55.0], 4);
    g.setStroke(Color.web("#2B241C", 0.7));
    g.setLineWidth(14.0);
    for (let groove = -1; groove <= 1; groove++) {
      let x = centerX + groove * 50.0;
      g.strokeLine(x, trunkTop + 90.0 + Math.abs(groove) * 60.0, x + groove * 24.0, 2400 - 90.0);
    }
    g.setFill(Color.web(index % 2 === 0 ? "#0E4A32" : "#13563A"));
    g.fillOval(centerX - 350.0, crownY - 110.0, 700.0, 285.0);
    g.setFill(Color.web("#1C6C45"));
    g.fillOval(centerX - 250.0, crownY - 210.0, 500.0, 260.0);
    g.fillOval(centerX - 410.0, crownY - 30.0, 400.0, 215.0);
    g.fillOval(centerX + 25.0, crownY - 45.0, 390.0, 220.0);
    g.setFill(Color.web("#4E9960", 0.58));
    g.fillOval(centerX - 205.0, crownY - 170.0, 275.0, 105.0);
    g.setFill(Color.web("#4B2E22"));
    g.fillPolygon([centerX - baseHalf, centerX - baseHalf - 255.0, centerX - 38.0, centerX + 38.0, centerX + baseHalf + 255.0, centerX + baseHalf], [2400 - 25.0, 2400 + 80.0, 2400 + 36.0, 2400 + 36.0, 2400 + 80.0, 2400 - 25.0], 6);
  }
  drawJungleRootFloor(g) {
    g.setFill(Color.web("#1C2C20"));
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(Color.web("#37462B"));
    g.fillRect(0, 2400 + 80.0, 6000, 3000 - 2400 - 80.0);
    g.setFill(Color.web("#668A43"));
    g.fillRect(0, 2400 - 22.0, 6000, 30.0);
    g.setFill(Color.web("#9CCB64", 0.88));
    this.renderRandom.setSeed(1907925278);
    for (let tuft = 0; tuft < 150; tuft++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let width = 22.0 + this.renderRandom.nextDouble() * 62.0;
      g.fillOval(x - width * 0.5, 2400 - 34.0 - this.renderRandom.nextDouble() * 9.0, width, 19.0 + this.renderRandom.nextDouble() * 11.0);
    }
  }
  isJungleAerialPlatform(platform) {
    return platform !== null && platform.y < 2400 - 55.0 && platform.w > 105.0 && platform.h < 135.0;
  }
  drawJungleBranchSupport(g, platform, deadwood) {
    let anchors = deadwood ? [1050.0, 3000.0, 4950.0] : Stage.JUNGLE_TREE_X;
    let ledgeCenter = platform.x + platform.w * 0.5;
    let anchorX = anchors[0];
    for (let candidate of anchors) {
      if (Math.abs(candidate - ledgeCenter) < Math.abs(anchorX - ledgeCenter)) { anchorX = candidate; }
    }
    let innerEdge = ledgeCenter < anchorX ? platform.x + platform.w : platform.x;
    let underside = platform.y + platform.h;
    let anchorY = Math.min(2400 - 90.0, underside + 150.0 + Math.abs(innerEdge - anchorX) * 0.1);
    let thickness = clamp(platform.w * 0.1, 28.0, 82.0);
    this.strokeJungleBranch(g, anchorX, anchorY, innerEdge, underside, Color.web(deadwood ? "#211B1C" : "#251D17"), thickness + 20.0);
    this.strokeJungleBranch(g, anchorX, anchorY, innerEdge, underside, Color.web(deadwood ? "#5B4439" : "#5A3825"), thickness);
    this.strokeJungleBranch(g, anchorX, anchorY - thickness * 0.1, innerEdge, underside - thickness * 0.1, Color.web(deadwood ? "#9C7960" : "#976342", 0.52), Math.max(6.0, thickness * 0.15));
    if (platform.y > 2400 - 380.0) {
      let center = platform.x + platform.w * 0.5;
      let half = clamp(platform.w * 0.27, 48.0, 150.0);
      g.setFill(Color.web(deadwood ? "#3B2B28" : "#443022"));
      g.fillPolygon([center - 22.0, center + 22.0, center + half, center - half], [underside, underside, 2400 + 10.0, 2400 + 10.0], 4);
    }
  }
  strokeJungleBranch(g, anchorX, anchorY, edgeX, edgeY, color, width) {
    let direction = Math.sign(edgeX - anchorX);
    g.setStroke(color);
    g.setLineWidth(width);
    g.beginPath();
    g.moveTo(anchorX, anchorY);
    g.bezierCurveTo(anchorX + direction * Math.abs(edgeX - anchorX) * 0.28, anchorY - 60.0, edgeX - direction * Math.abs(edgeX - anchorX) * 0.25, edgeY + 38.0, edgeX, edgeY);
    g.stroke();
  }
  drawJungleLivingLedge(g, platform, deadwood) {
    this.renderRandom.setSeed(doubleBits(platform.x * 31.0 + platform.y * 17.0 + platform.w * 13.0));
    let underside = platform.y + platform.h + 12.0;
    let toothA = platform.x + platform.w * (0.24 + this.renderRandom.nextDouble() * 0.08);
    let toothB = platform.x + platform.w * (0.7 + this.renderRandom.nextDouble() * 0.08);
    g.setFill(Color.web(deadwood ? "#231B1B" : "#241C17"));
    g.fillPolygon([platform.x - 9.0, platform.x + platform.w + 9.0, platform.x + platform.w - 18.0, toothB, toothA, platform.x + 16.0], [platform.y - 4.0, platform.y - 4.0, underside, underside + 38.0, underside + 28.0, underside], 6);
    g.setFill(Color.web(deadwood ? "#60483B" : "#5E3D27"));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 24.0, 24.0);
    g.setFill(Color.web(deadwood ? "#91705A" : "#8A5B38", 0.72));
    g.fillRoundRect(platform.x + 11.0, platform.y + 8.0, Math.max(20.0, platform.w - 22.0), Math.max(7.0, platform.h * 0.25), 14.0, 14.0);
    g.setFill(Color.web(deadwood ? "#4B3832" : "#3E4F2B"));
    g.fillRoundRect(platform.x - 7.0, platform.y - 13.0, platform.w + 14.0, 24.0, 20.0, 20.0);
    g.setStroke(Color.web(deadwood ? "#C6A56E" : "#A9D86D", 0.94));
    g.setLineWidth(6.0);
    g.strokeLine(platform.x + 10.0, platform.y - 10.0, platform.x + platform.w - 10.0, platform.y - 10.0);
    let leaves = clamp(Math.trunc(Math.round(platform.w / 180.0)), 1, 5);
    for (let i = 0; i < leaves; i++) {
      let x = platform.x + (i + 1.0) * platform.w / (leaves + 1.0);
      g.setFill(Color.web(deadwood ? "#8A7245" : (i % 2 === 0 ? "#4D8F45" : "#66A953"), 0.86));
      g.fillOval(x - 20.0, platform.y - 34.0 - (i % 2) * 7.0, 40.0, 26.0);
    }
  }
  drawJungleUpdraft(g, vent, time, ambientFx, carrion) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.78 + 0.22 * Math.sin(time * 1.7 + vent.x * 0.014) : 0.86;
    let width = clamp(vent.w * 0.52, 120.0, 240.0);
    let top = vent.y - 280.0;
    let bottom = vent.y + 180.0;
    g.setFill(new LinearGradient(0, 1, 0, 0, true, 'NO_CYCLE', new Stop(0.0, Color.web(carrion ? "#D4C77B" : "#C5F3DB", 0.2 * pulse)), new Stop(0.58, Color.web(carrion ? "#8F9F63" : "#8CDECC", 0.1 * pulse)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillPolygon([centerX - width * 0.3, centerX + width * 0.3, centerX + width * 0.72, centerX - width * 0.72], [top, top, bottom, bottom], 4);
    g.setStroke(Color.web(carrion ? "#E8D58D" : "#D9FFF0", 0.54 * pulse));
    g.setLineWidth(7.0);
    for (let ribbon = -1; ribbon <= 1; ribbon++) {
      let x = centerX + ribbon * width * 0.22;
      g.strokeArc(x - width * 0.25, top + 60.0 + ribbon * 32.0, width * 0.5, 150.0, ribbon < 0 ? 205.0 : 25.0, 130.0, 'OPEN');
    }
    g.setFill(Color.web(carrion ? "#574634" : "#315B3B"));
    g.fillOval(centerX - width * 0.34, vent.y + 115.0, width * 0.68, 54.0);
    g.setStroke(Color.web(carrion ? "#C6A56E" : "#8ED08A", 0.78));
    g.setLineWidth(8.0);
    g.strokeArc(centerX - width * 0.34, vent.y + 115.0, width * 0.68, 54.0, 185.0, 170.0, 'OPEN');
  }
  drawJungleNectar(g, node, time, ambientFx, carrion) {
    if (!node.active) { return; }
    let pulse = ambientFx ? 1.0 + Math.sin(time * 2.2 + node.x * 0.02) * 0.1 : 1.0;
    let outer = carrion ? Color.web("#D6B85C") : (node.isSpeed ? Color.web("#FFE477") : Color.web("#8EF1D1"));
    g.setFill(outer.deriveColor(0, 1, 1, 0.2));
    g.fillOval(node.x - 45.0 * pulse, node.y - 45.0 * pulse, 90.0 * pulse, 90.0 * pulse);
    g.setFill(outer);
    g.fillOval(node.x - 22.0, node.y - 26.0, 44.0, 52.0);
    g.setFill(Color.web("#FFFDE7", 0.82));
    g.fillOval(node.x - 9.0, node.y - 14.0, 16.0, 18.0);
    g.setStroke(Color.web(carrion ? "#6E5731" : "#417D4B"));
    g.setLineWidth(6.0);
    g.strokeLine(node.x, node.y - 25.0, node.x + 12.0, node.y - 47.0);
  }
  drawJungleOrchidsAndFireflies(g, time, ambientFx) {
    this.renderRandom.setSeed(180477713);
    for (let i = 0; i < 42; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let y = 680.0 + this.renderRandom.nextDouble() * (2400 - 780.0);
      let drift = ambientFx ? Math.sin(time * 0.8 + i * 1.7) * 18.0 : 0.0;
      g.setFill(Color.web(i % 3 === 0 ? "#FFF59D" : "#B7FFD4", 0.38 + (i % 4) * 0.08));
      g.fillOval(x + drift, y, 10.0 + (i % 3) * 3.0, 10.0 + (i % 3) * 3.0);
    }
  }
  drawCarrionThroneArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#17151F")), new Stop(0.48, Color.web("#3B3032")), new Stop(0.78, Color.web("#665044")), new Stop(1.0, Color.web("#8A6B4A"))));
    g.fillRect(0, 0, 6000, 3000);
    g.setFill(Color.web("#E7D7A0", 0.12));
    g.fillOval(4540.0, 150.0, 760.0, 760.0);
    g.setFill(Color.web("#E9DEB0", 0.78));
    g.fillOval(4815.0, 425.0, 210.0, 210.0);
    g.setFill(Color.web("#23262A", 0.72));
    for (let i = 0; i < 13; i++) {
      let x = -180.0 + i * 510.0;
      let top = 850.0 + (i % 4) * 125.0;
      g.fillPolygon([x, x + 160.0, x + 260.0, x + 410.0], [2400 + 120.0, top, top + 250.0, 2400 + 120.0], 4);
    }
    this.drawCarrionDeadTree(g, 1050.0, 0.72, false);
    this.drawCarrionDeadTree(g, 3000.0, 1.18, true);
    this.drawCarrionDeadTree(g, 4950.0, 0.72, false);
    this.drawCarrionRootFloor(g);
    for (let platform of this.platforms) {
      if (this.isJungleAerialPlatform(platform)) { this.drawJungleBranchSupport(g, platform, true); }
    }
    this.drawCarrionBoneThrone(g);
    for (let platform of this.platforms) {
      if (this.isJungleAerialPlatform(platform)) { this.drawJungleLivingLedge(g, platform, true); }
    }
    for (let vent of this.windVents) { this.drawJungleUpdraft(g, vent, time, ambientFx, true); }
    for (let node of this.nectarNodes) { this.drawJungleNectar(g, node, time, ambientFx, true); }
    this.drawCarrionSilhouettes(g, time, ambientFx);
  }
  drawCarrionDeadTree(g, centerX, scale, throneTree) {
    let baseY = 2400 + 70.0;
    let topY = throneTree ? 420.0 : 870.0;
    let baseHalf = 235.0 * scale;
    let topHalf = 86.0 * scale;
    g.setFill(Color.web(throneTree ? "#352624" : "#3D2D29"));
    g.fillPolygon([centerX - baseHalf, centerX - topHalf, centerX + topHalf, centerX + baseHalf], [baseY, topY, topY, baseY], 4);
    g.setFill(Color.web("#62483A", 0.66));
    g.fillPolygon([centerX - baseHalf * 0.45, centerX - topHalf * 0.46, centerX + topHalf * 0.04, centerX + baseHalf * 0.12], [baseY, topY + 20.0, topY, baseY], 4);
    g.setStroke(Color.web("#21191A"));
    g.setLineWidth(44.0 * scale);
    let branchY = topY + 190.0;
    g.strokeLine(centerX - topHalf * 0.35, branchY, centerX - 340.0 * scale, branchY - 250.0 * scale);
    g.strokeLine(centerX + topHalf * 0.35, branchY + 40.0, centerX + 350.0 * scale, branchY - 180.0 * scale);
    g.setStroke(Color.web("#735342"));
    g.setLineWidth(25.0 * scale);
    g.strokeLine(centerX - topHalf * 0.35, branchY, centerX - 340.0 * scale, branchY - 250.0 * scale);
    g.strokeLine(centerX + topHalf * 0.35, branchY + 40.0, centerX + 350.0 * scale, branchY - 180.0 * scale);
  }
  drawCarrionRootFloor(g) {
    g.setFill(Color.web("#201A1C"));
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(Color.web("#352B2A"));
    g.fillRect(0, 2400 + 88.0, 6000, 3000 - 2400 - 88.0);
    g.setFill(Color.web("#735A42"));
    g.fillRect(0, 2400 - 20.0, 6000, 30.0);
    for (let rootX of [1050.0, 3000.0, 4950.0]) {
      g.setFill(Color.web("#3D2B28"));
      g.fillPolygon([rootX - 170.0, rootX - 520.0, rootX - 35.0, rootX + 35.0, rootX + 520.0, rootX + 170.0], [2400 - 18.0, 2400 + 105.0, 2400 + 42.0, 2400 + 42.0, 2400 + 105.0, 2400 - 18.0], 6);
    }
  }
  drawCarrionBoneThrone(g) {
    let centerX = 3000.0;
    let seatY = 2400 - 1520.0;
    g.setStroke(Color.web("#D5C59B", 0.82));
    g.setLineWidth(28.0);
    for (let rib = -3; rib <= 3; rib++) {
      let x = centerX + rib * 112.0;
      let height = 430.0 - Math.abs(rib) * 45.0;
      g.strokeArc(x - 105.0, seatY - height, 210.0, height * 1.25, rib <= 0 ? 275.0 : 175.0, 92.0, 'OPEN');
    }
    g.setFill(Color.web("#C8B88B"));
    g.fillPolygon([centerX - 190.0, centerX, centerX + 190.0, centerX + 115.0, centerX - 115.0], [seatY - 410.0, seatY - 565.0, seatY - 410.0, seatY - 335.0, seatY - 335.0], 5);
    g.setFill(Color.web("#2A2020"));
    g.fillOval(centerX - 48.0, seatY - 475.0, 38.0, 52.0);
    g.fillOval(centerX + 10.0, seatY - 475.0, 38.0, 52.0);
  }
  drawCarrionSilhouettes(g, time, ambientFx) {
    g.setStroke(Color.web("#171820", 0.78));
    g.setLineWidth(11.0);
    for (let i = 0; i < 8; i++) {
      let drift = ambientFx ? (time * (18.0 + i * 1.8)) % (6000 + 600.0) : 0.0;
      let x = (420.0 + i * 790.0 + drift) % (6000 + 500.0) - 250.0;
      let y = 430.0 + (i % 4) * 145.0;
      g.strokeArc(x - 42.0, y, 84.0, 36.0, 15.0, 150.0, 'OPEN');
      g.strokeArc(x + 34.0, y, 84.0, 36.0, 15.0, 150.0, 'OPEN');
    }
  }
  drawCommandBridgeArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawSkyVariantBackdrop(g, "#050B18", "#183653", "#946A58", true, time, ambientFx);
    let bridgeLeft = Stage.CROWN_DUEL_BRIDGE_X;
    let bridgeRight = bridgeLeft + Stage.CROWN_DUEL_BRIDGE_W;
    let bridgeY = Stage.CROWN_DUEL_BRIDGE_Y;
    let centerX = (bridgeLeft + bridgeRight) * 0.5;
    this.drawCommandBridgePylon(g, bridgeLeft - 150.0, bridgeY - 1040.0, bridgeY + 1060.0, false);
    this.drawCommandBridgePylon(g, bridgeRight + 150.0, bridgeY - 1040.0, bridgeY + 1060.0, true);
    g.setStroke(Color.web("#111B26"));
    g.setLineWidth(34.0);
    g.strokeLine(bridgeLeft - 105.0, bridgeY - 780.0, centerX, bridgeY - 560.0);
    g.strokeLine(bridgeRight + 105.0, bridgeY - 780.0, centerX, bridgeY - 560.0);
    g.setStroke(Color.web("#6D8290", 0.82));
    g.setLineWidth(12.0);
    g.strokeLine(bridgeLeft - 105.0, bridgeY - 780.0, centerX, bridgeY - 560.0);
    g.strokeLine(bridgeRight + 105.0, bridgeY - 780.0, centerX, bridgeY - 560.0);
    for (let p of this.platforms) {
      this.drawCommandBridgePlatformSupport(g, p, bridgeLeft, bridgeRight, bridgeY);
    }
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#85E8FF"), Color.web("#152C3B"));
    }
    for (let p of this.platforms) {
      this.drawCommandBridgePlatform(g, p, p === this.platforms[0], time, ambientFx);
    }
    let carriageY = bridgeY + 470.0;
    g.setStroke(Color.web("#26394A"));
    g.setLineWidth(18.0);
    g.strokeLine(bridgeLeft + 350.0, bridgeY + 55.0, centerX - 510.0, carriageY);
    g.strokeLine(bridgeRight - 350.0, bridgeY + 55.0, centerX + 510.0, carriageY);
    g.setFill(Color.web("#0D1825"));
    g.fillRoundRect(centerX - 570.0, carriageY, 1140.0, 230.0, 92.0, 92.0);
    g.setStroke(Color.web("#7597AA", 0.74));
    g.setLineWidth(11.0);
    g.strokeRoundRect(centerX - 570.0, carriageY, 1140.0, 230.0, 92.0, 92.0);
    g.setFill(Color.web("#B9E7F5", 0.58));
    for (let i = 0; i < 6; i++) {
      g.fillRoundRect(centerX - 455.0 + i * 158.0, carriageY + 70.0, 86.0, 54.0, 18.0, 18.0);
    }
    let pulse = ambientFx ? 0.72 + 0.2 * Math.sin(time * 2.1) : 0.82;
    g.setStroke(Color.web("#FFE36B", pulse));
    g.setLineWidth(13.0);
    g.strokeOval(centerX - 116.0, bridgeY - 152.0, 232.0, 232.0);
    g.strokeLine(centerX, bridgeY - 205.0, centerX, bridgeY + 115.0);
    g.strokeLine(centerX - 145.0, bridgeY - 35.0, centerX + 145.0, bridgeY - 35.0);
  }
  drawCommandBridgePylon(g, centerX, topY, bottomY, mirror) {
    let direction = mirror ? -1.0 : 1.0;
    g.setFill(Color.web("#101A25"));
    g.fillPolygon([centerX - 150.0, centerX - 105.0, centerX + 105.0, centerX + 150.0], [bottomY, topY + 120.0, topY + 120.0, bottomY], 4);
    g.setFill(Color.web("#263746"));
    g.fillPolygon([centerX - 84.0, centerX - 55.0, centerX + 10.0, centerX + 36.0], [bottomY, topY + 165.0, topY + 165.0, bottomY], 4);
    g.setFill(Color.web("#0A121D"));
    g.fillPolygon([centerX - 170.0, centerX, centerX + 170.0], [topY + 150.0, topY, topY + 150.0], 3);
    g.setStroke(Color.web("#7494A7", 0.72));
    g.setLineWidth(10.0);
    for (let y = topY + 260.0; y < bottomY - 100.0; y += 230.0) {
      g.strokeLine(centerX - 92.0, y, centerX + 92.0, y);
    }
    g.setStroke(Color.web("#253A4A", 0.92));
    g.setLineWidth(24.0);
    g.strokeLine(centerX + direction * 90.0, topY + 330.0, centerX + direction * 360.0, topY + 560.0);
  }
  drawCommandBridgePlatformSupport(g, p, bridgeLeft, bridgeRight, bridgeY) {
    let centerX = p.x + p.w * 0.5;
    let underside = p.y + p.h;
    if (p.y >= bridgeY - 20.0 && p.w > 1000.0) {
      g.setFill(Color.web("#101A25"));
      g.fillPolygon([p.x + 80.0, p.x + p.w - 80.0, p.x + p.w - 420.0, p.x + 420.0], [underside, underside, underside + 250.0, underside + 250.0], 4);
      g.setStroke(Color.web("#526B7B", 0.72));
      g.setLineWidth(14.0);
      for (let x = p.x + 210.0; x < p.x + p.w - 160.0; x += 280.0) {
        g.strokeLine(x, underside + 10.0, x + 120.0, underside + 205.0);
        g.strokeLine(x + 120.0, underside + 205.0, x + 240.0, underside + 10.0);
      }
      return;
    }
    let anchorX = centerX < (bridgeLeft + bridgeRight) * 0.5 ? bridgeLeft - 70.0 : bridgeRight + 70.0;
    let anchorY = Math.max(p.y + 170.0, bridgeY - 70.0);
    g.setStroke(Color.web("#101A25"));
    g.setLineWidth(34.0);
    g.strokeLine(anchorX, anchorY, centerX, underside);
    g.setStroke(Color.web("#506878"));
    g.setLineWidth(15.0);
    g.strokeLine(anchorX, anchorY, centerX, underside);
  }
  drawCommandBridgePlatform(g, p, main, time, ambientFx) {
    let pulse = ambientFx ? 0.68 + 0.18 * Math.sin(time * 2.4 + p.x * 0.01) : 0.78;
    g.setFill(Color.web(main ? "#142536" : "#172B3C"));
    g.fillRoundRect(p.x, p.y, p.w, p.h, 18.0, 18.0);
    g.setFill(Color.web("#405868", 0.82));
    g.fillRoundRect(p.x + 12.0, p.y + 9.0, p.w - 24.0, Math.max(8.0, p.h * 0.27), 12.0, 12.0);
    g.setStroke(Color.web("#8199A7", 0.92));
    g.setLineWidth(main ? 10.0 : 7.0);
    g.strokeRoundRect(p.x, p.y, p.w, p.h, 18.0, 18.0);
    g.setStroke(Color.web("#69D9F0", pulse));
    g.setLineWidth(5.0);
    g.strokeLine(p.x + 24.0, p.y + 6.0, p.x + p.w - 24.0, p.y + 6.0);
  }
  drawSkybreakSpiresArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawSkyVariantBackdrop(g, "#07101E", "#294B68", "#8BA4A9", false, time, ambientFx);
    this.drawSkybreakDistantNeedles(g);
    for (let p of this.platforms) {
      if (this.isSkyVariantPlayablePlatform(p)) {
        let anchor = this.nearestAnchor(p.x + p.w * 0.5, 720.0, 3000.0, 5060.0);
        this.drawSkyVariantRockSupport(g, p, anchor, Color.web("#17242D"), Color.web("#344B58"), true);
      }
    }
    this.drawSkyVariantGround(g, Color.web("#111D25"), Color.web("#263944"), Color.web("#9EB6B2"));
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#9EEBFF"), Color.web("#102A38"));
    }
    for (let p of this.platforms) {
      if (this.isSkyVariantPlayablePlatform(p)) {
        this.drawSkyVariantRockPlatform(g, p, Color.web("#334B58"), Color.web("#6F8790"), Color.web("#C5D9D4"));
      }
    }
  }
  drawSkybreakDistantNeedles(g) {
    g.setFill(Color.web("#132D40", 0.72));
    for (let x of [180.0, 1420.0, 2090.0, 3900.0, 4520.0, 5720.0]) {
      let peak = 350.0 + (x % 700.0) * 0.35;
      g.fillPolygon([x - 320.0, x, x + 320.0], [2400 + 40.0, peak, 2400 + 40.0], 3);
      g.setStroke(Color.web("#9ECBD7", 0.3));
      g.setLineWidth(10.0);
      g.strokeLine(x, peak + 80.0, x - 105.0, peak + 300.0);
    }
  }
  drawPeregrineRunArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawSkyVariantBackdrop(g, "#17253B", "#B56558", "#F2C27F", false, time, ambientFx);
    g.setFill(Color.web("#8A4E45", 0.48));
    g.fillPolygon([0.0, 0.0, 950.0, 1720.0, 2420.0, 3040.0, 3760.0, 4520.0, 5250.0, 6000, 6000], [2400 + 260.0, 1980.0, 1230.0, 1940.0, 1050.0, 1860.0, 980.0, 1900.0, 1180.0, 1900.0, 2400 + 260.0], 11);
    for (let p of this.platforms) {
      let anchor = this.nearestAnchor(p.x + p.w * 0.5, 930.0, 3000.0, 4990.0);
      this.drawSkyVariantRockSupport(g, p, anchor, Color.web("#3A2730"), Color.web("#765044"), false);
    }
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#FFE3A7"), Color.web("#4D3030"));
    }
    for (let p of this.platforms) {
      this.drawSkyVariantRockPlatform(g, p, Color.web("#765044"), Color.web("#B37B5D"), Color.web("#F4D19A"));
    }
    this.drawPeregrineRouteMarkers(g, time, ambientFx);
  }
  drawPeregrineRouteMarkers(g, time, ambientFx) {
    let drift = ambientFx ? Math.sin(time * 1.3) * 12.0 : 0.0;
    g.setStroke(Color.web("#FFE8B0", 0.46));
    g.setLineWidth(12.0);
    let route = [[520, 1340], [1580, 1010], [2160, 690], [3010, 1020], [3820, 650], [4650, 1050], [5480, 1420]];
    for (let i = 0; i < route.length - 1; i++) {
      g.strokeLine(route[i][0], route[i][1] + drift, route[i + 1][0], route[i + 1][1] - drift);
    }
    g.setFill(Color.web("#FFF1C8", 0.82));
    for (let point of route) {
      g.fillPolygon([point[0] - 26.0, point[0] + 30.0, point[0] - 26.0], [point[1] - 18.0, point[1], point[1] + 18.0], 3);
    }
  }
  drawTempestSummitArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawSkyVariantBackdrop(g, "#030711", "#17283C", "#565C69", true, time, ambientFx);
    this.drawTempestMountain(g, 970.0, 700.0, 2400 + 920.0, 850.0);
    this.drawTempestMountain(g, 3000.0, 360.0, 2400 + 1150.0, 1350.0);
    this.drawTempestMountain(g, 5050.0, 690.0, 2400 + 920.0, 850.0);
    for (let p of this.platforms) {
      let anchor = this.nearestAnchor(p.x + p.w * 0.5, 970.0, 3000.0, 5050.0);
      this.drawSkyVariantRockSupport(g, p, anchor, Color.web("#121A25"), Color.web("#303B49"), false);
    }
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#C5E9FF"), Color.web("#121E2B"));
    }
    for (let p of this.platforms) {
      this.drawSkyVariantRockPlatform(g, p, Color.web("#303B49"), Color.web("#586777"), Color.web("#E1B85B"));
    }
    this.drawTempestLightningRods(g, time, ambientFx);
  }
  drawTempestMountain(g, centerX, peakY, baseY, halfWidth) {
    g.setFill(Color.web("#111923"));
    g.fillPolygon([centerX - halfWidth, centerX - halfWidth * 0.44, centerX, centerX + halfWidth * 0.48, centerX + halfWidth], [baseY, peakY + 610.0, peakY, peakY + 570.0, baseY], 5);
    g.setFill(Color.web("#334150", 0.72));
    g.fillPolygon([centerX - halfWidth * 0.48, centerX, centerX + halfWidth * 0.08, centerX - halfWidth * 0.18], [baseY, peakY, baseY, baseY], 4);
    g.setStroke(Color.web("#82919B", 0.32));
    g.setLineWidth(13.0);
    g.strokeLine(centerX, peakY + 70.0, centerX - halfWidth * 0.22, peakY + 520.0);
  }
  drawTempestLightningRods(g, time, ambientFx) {
    let pulse = ambientFx ? 0.58 + 0.28 * Math.sin(time * 3.2) : 0.72;
    for (let x of [970.0, 3000.0, 5050.0]) {
      let baseY = x === 3000.0 ? 1030.0 : 1320.0;
      g.setStroke(Color.web("#111821"));
      g.setLineWidth(24.0);
      g.strokeLine(x, baseY, x, baseY - 300.0);
      g.setStroke(Color.web("#DDB557", 0.88));
      g.setLineWidth(8.0);
      g.strokeLine(x, baseY, x, baseY - 300.0);
      g.setFill(Color.web("#FFE37B", pulse * 0.34));
      g.fillOval(x - 55.0, baseY - 355.0, 110.0, 110.0);
      g.setFill(Color.web("#FFF2AE", pulse));
      g.fillOval(x - 14.0, baseY - 314.0, 28.0, 28.0);
    }
  }
  drawSkyVariantBackdrop(g, topColor, middleColor, horizonColor, storm, time, ambientFx) {
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web(topColor)), new Stop(0.58, Color.web(middleColor)), new Stop(1.0, Color.web(horizonColor))));
    g.fillRect(0, 0, 6000, 3000);
    if (!storm) {
      g.setFill(Color.web("#FFF1B8", 0.18));
      g.fillOval(2520.0, 180.0, 960.0, 960.0);
      g.setFill(Color.web("#FFF4CB", 0.76));
      g.fillOval(2850.0, 510.0, 300.0, 300.0);
    }
    this.renderRandom.setSeed(storm ? 1470173182 : 1554115166);
    for (let i = 0; i < 17; i++) {
      let drift = ambientFx ? Math.sin(time * 0.12 + i * 0.91) * 38.0 : 0.0;
      let x = -480.0 + i * 410.0 + drift;
      let y = 1620.0 + (i % 4) * 120.0;
      let width = 620.0 + this.renderRandom.nextDouble() * 280.0;
      g.setFill(storm ? Color.web("#AAB7C1", 0.24) : Color.web("#F4F3E8", 0.38));
      g.fillOval(x, y, width, 280.0);
      g.fillOval(x + width * 0.22, y - 75.0, width * 0.62, 250.0);
    }
    if (storm) {
      g.setFill(Color.web("#111827", 0.42));
      for (let i = 0; i < 8; i++) {
        let x = -240.0 + i * 840.0;
        let y = 260.0 + (i % 3) * 170.0;
        g.fillOval(x, y, 1050.0, 310.0);
      }
    }
  }
  isSkyVariantPlayablePlatform(p) {
    return p !== null && p.w > 120.0 && p.h < 180.0 && p.x >= -20.0 && p.x + p.w <= 6000 + 20.0;
  }
  nearestAnchor(value, ...anchors) {
    let nearest = anchors[0];
    for (let anchor of anchors) {
      if (Math.abs(anchor - value) < Math.abs(nearest - value)) { nearest = anchor; }
    }
    return nearest;
  }
  drawSkyVariantRockSupport(g, p, anchorX, shadow, light, toGround) {
    let centerX = p.x + p.w * 0.5;
    let underside = p.y + p.h;
    let baseY = toGround ? 2400 + 130.0 : Math.max(2400 + 780.0, underside + 760.0);
    let topHalf = Math.max(44.0, Math.min(p.w * 0.38, 260.0));
    let baseHalf = Math.max(topHalf + 90.0, Math.min(p.w * 0.72, 560.0));
    let baseCenter = centerX + (anchorX - centerX) * 0.32;
    g.setFill(shadow);
    g.fillPolygon([centerX - topHalf, centerX + topHalf, baseCenter + baseHalf, baseCenter - baseHalf], [underside - 2.0, underside - 2.0, baseY, baseY], 4);
    g.setFill(light.deriveColor(0, 1, 1, 0.68));
    g.fillPolygon([centerX - topHalf * 0.82, centerX - topHalf * 0.08, baseCenter + baseHalf * 0.04, baseCenter - baseHalf * 0.58], [underside + 8.0, underside + 8.0, baseY, baseY], 4);
    g.setStroke(light.deriveColor(0, 0.72, 1.28, 0.28));
    g.setLineWidth(9.0);
    for (let y = underside + 150.0; y < baseY - 70.0; y += 260.0) {
      let ratio = (y - underside) / Math.max(1.0, baseY - underside);
      let x = centerX + (baseCenter - centerX) * ratio;
      let half = topHalf + (baseHalf - topHalf) * ratio;
      g.strokeLine(x - half * 0.64, y, x + half * 0.38, y + 20.0);
    }
  }
  drawSkyVariantRockPlatform(g, p, body, highlight, edge) {
    g.setFill(body);
    g.fillRoundRect(p.x, p.y, p.w, p.h, 18.0, 18.0);
    g.setFill(highlight.deriveColor(0, 1, 1, 0.7));
    g.fillRoundRect(p.x + 12.0, p.y + 8.0, Math.max(12.0, p.w - 24.0), Math.max(7.0, p.h * 0.28), 12.0, 12.0);
    g.setStroke(body.darker());
    g.setLineWidth(9.0);
    g.strokeRoundRect(p.x, p.y, p.w, p.h, 18.0, 18.0);
    g.setStroke(edge.deriveColor(0, 1, 1, 0.92));
    g.setLineWidth(6.0);
    g.strokeLine(p.x + 12.0, p.y - 3.0, p.x + p.w - 12.0, p.y - 3.0);
  }
  drawSkyVariantGround(g, shadow, body, edge) {
    g.setFill(shadow);
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(body);
    g.fillRect(0, 2400 + 88.0, 6000, 3000 - 2400 - 88.0);
    g.setStroke(body.brighter().deriveColor(0, 0.72, 1.1, 0.42));
    g.setLineWidth(14.0);
    for (let x = -120.0; x < 6000; x += 390.0) {
      g.strokeLine(x, 2400 + 90.0, x + 220.0, 2400 + 275.0);
    }
    g.setFill(body.brighter());
    g.fillRect(0, 2400 - 18.0, 6000, 70.0);
    g.setFill(edge);
    g.fillRect(0, 2400 - 18.0, 6000, 14.0);
  }
  drawSkyVariantWindChannel(g, vent, time, ambientFx, accent, base) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.68 + 0.24 * Math.sin(time * 1.8 + vent.x * 0.01) : 0.78;
    let width = clamp(vent.w * 0.46, 100.0, 240.0);
    let top = vent.y - 280.0;
    let bottom = vent.y + 205.0;
    g.setFill(new LinearGradient(0, 1, 0, 0, true, 'NO_CYCLE', new Stop(0.0, accent.deriveColor(0, 1, 1, 0.2 * pulse)), new Stop(0.55, accent.deriveColor(0, 1, 1, 0.08 * pulse)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillPolygon([centerX - width * 0.32, centerX + width * 0.32, centerX + width * 0.72, centerX - width * 0.72], [top, top, bottom, bottom], 4);
    g.setStroke(accent.deriveColor(0, 0.75, 1.18, 0.6 * pulse));
    g.setLineWidth(7.0);
    for (let ribbon = -1; ribbon <= 1; ribbon++) {
      let x = centerX + ribbon * width * 0.24;
      g.strokeArc(x - width * 0.3, top + 75.0 + ribbon * 24.0, width * 0.6, 150.0, ribbon < 0 ? 205.0 : 25.0, 130.0, 'OPEN');
      g.strokeArc(x - width * 0.3, top + 270.0 - ribbon * 18.0, width * 0.6, 150.0, ribbon < 0 ? 25.0 : 205.0, 130.0, 'OPEN');
    }
    g.setFill(base);
    g.fillOval(centerX - width * 0.58, bottom - 47.0, width * 1.16, 72.0);
    g.setStroke(accent.deriveColor(0, 1, 1, 0.72 * pulse));
    g.setLineWidth(8.0);
    g.strokeArc(centerX - width * 0.49, bottom - 40.0, width * 0.98, 56.0, 5.0, 170.0, 'OPEN');
  }
  drawSkyCliffsArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#0C3153")), new Stop(0.48, Color.web("#5C9FC1")), new Stop(0.78, Color.web("#C5D8D2")), new Stop(1.0, Color.web("#E8C98E"))));
    g.fillRect(0, 0, 6000, 3000);
    this.drawSkyCliffsSun(g);
    this.drawSkyCliffsDistantRanges(g);
    this.drawSkyCliffsCloudSea(g, time, ambientFx);
    this.drawSkyCliffsSpires(g);
    this.drawSkyCliffsPlateau(g);
    for (let platform of this.platforms) {
      if (this.isSkyCliffsAerialPlatform(platform)) { this.drawSkyCliffsLedgeSupport(g, platform); }
    }
    for (let vent of this.windVents) { this.drawSkyCliffsWindChannel(g, vent, time, ambientFx); }
    for (let platform of this.platforms) {
      if (this.isSkyCliffsAerialPlatform(platform)) { this.drawSkyCliffsRockLedge(g, platform); }
    }
    if (ambientFx) { this.drawSkyCliffsDistantBirds(g, time); }
  }
  drawSkyCliffsSun(g) {
    let x = 3040.0;
    let y = 500.0;
    g.setFill(Color.web("#FFF2B2", 0.12));
    g.fillOval(x - 430.0, y - 430.0, 860.0, 860.0);
    g.setFill(Color.web("#FFF5C7", 0.86));
    g.fillOval(x - 126.0, y - 126.0, 252.0, 252.0);
  }
  drawSkyCliffsDistantRanges(g) {
    let farX = [-300.0, 380.0, 980.0, 1620.0, 2260.0, 2920.0, 3540.0, 4160.0, 4820.0, 5480.0, 6240.0];
    let farPeak = [1940.0, 1020.0, 1580.0, 880.0, 1480.0, 760.0, 1420.0, 930.0, 1550.0, 840.0, 1930.0];
    let farY = Array(farX.length).fill(0);
    for (let i = 0; i < farY.length; i++) { farY[i] = farPeak[i]; }
    g.setFill(Color.web("#345F73", 0.58));
    g.fillPolygon(farX, farY, farX.length);
    g.fillRect(-300.0, 1930.0, 6000 + 600.0, 720.0);
    let midX = [-300.0, 260.0, 790.0, 1310.0, 1860.0, 2420.0, 2980.0, 3520.0, 4080.0, 4650.0, 5210.0, 5760.0, 6300.0];
    let midY = [2120.0, 1400.0, 2030.0, 1210.0, 1940.0, 1280.0, 2060.0, 1170.0, 1950.0, 1340.0, 2010.0, 1260.0, 2130.0];
    g.setFill(Color.web("#284958", 0.72));
    g.fillPolygon(midX, midY, midX.length);
    g.fillRect(-300.0, 2080.0, 6000 + 600.0, 560.0);
    g.setStroke(Color.web("#E6F4F2", 0.4));
    g.setLineWidth(18.0);
    for (let i = 1; i < midX.length - 1; i += 2) {
      let peakX = midX[i];
      let peakY = midY[i];
      g.strokePolyline([peakX - 125.0, peakX, peakX + 140.0], [peakY + 170.0, peakY, peakY + 190.0], 3);
    }
  }
  drawSkyCliffsCloudSea(g, time, ambientFx) {
    g.setFill(Color.web("#EAF5F4", 0.64));
    for (let i = 0; i < 15; i++) {
      let drift = ambientFx ? Math.sin(time * 0.08 + i * 1.1) * 34.0 : 0.0;
      let x = -420.0 + i * 470.0 + drift;
      let y = 1850.0 + (i % 3) * 105.0;
      let width = 660.0 + (i % 4) * 90.0;
      g.fillOval(x, y, width, 290.0);
      g.fillOval(x + width * 0.28, y - 85.0, width * 0.56, 260.0);
    }
    g.setFill(Color.web("#F5FBF8", 0.42));
    g.fillRect(0, 2060.0, 6000, 390.0);
  }
  drawSkyCliffsSpires(g) {
    let centers = [600.0, 1600.0, 2600.0, 3600.0, 4600.0, 5400.0];
    for (let i = 0; i < centers.length; i++) { this.drawSkyCliffsSpire(g, centers[i], i); }
  }
  drawSkyCliffsSpire(g, centerX, index) {
    let summitY = 770.0 + (index % 2) * 90.0 + (index === 5 ? 80.0 : 0.0);
    let shoulderY = 1310.0 + (index % 3) * 95.0;
    let baseY = 2400 + 130.0;
    let baseHalf = 390.0 + (index % 2) * 70.0;
    let midHalf = 245.0 + (index % 3) * 28.0;
    let summitHalf = 118.0 + (index % 2) * 22.0;
    g.setFill(Color.web(index % 2 === 0 ? "#293843" : "#303C45"));
    g.fillPolygon([centerX - baseHalf, centerX - midHalf, centerX - summitHalf, centerX + summitHalf, centerX + midHalf, centerX + baseHalf], [baseY, shoulderY, summitY, summitY, shoulderY, baseY], 6);
    g.fillPolygon([centerX - summitHalf, centerX - summitHalf * 0.64, centerX - summitHalf * 0.22, centerX + summitHalf * 0.08, centerX + summitHalf * 0.46, centerX + summitHalf], [summitY + 38.0, summitY - 34.0 - (index % 2) * 22.0, summitY - 138.0 + (index % 3) * 16.0, summitY - 82.0 - (index % 2) * 24.0, summitY - 16.0, summitY + 44.0], 6);
    g.setFill(Color.web("#52616A", 0.72));
    g.fillPolygon([centerX - baseHalf * 0.56, centerX - midHalf * 0.58, centerX - summitHalf * 0.5, centerX + summitHalf * 0.04, centerX + midHalf * 0.1, centerX + baseHalf * 0.12], [baseY, shoulderY + 80.0, summitY + 28.0, summitY, shoulderY + 30.0, baseY], 6);
    g.fillPolygon([centerX - summitHalf * 0.46, centerX - summitHalf * 0.22, centerX + summitHalf * 0.02, centerX + summitHalf * 0.18], [summitY + 24.0, summitY - 118.0 + (index % 3) * 16.0, summitY - 74.0, summitY + 18.0], 4);
    g.setFill(Color.web("#182832", 0.66));
    g.fillPolygon([centerX + summitHalf * 0.12, centerX + summitHalf, centerX + midHalf, centerX + baseHalf, centerX + baseHalf * 0.22, centerX + midHalf * 0.24], [summitY + 8.0, summitY, shoulderY, baseY, baseY, shoulderY + 70.0], 6);
    g.setStroke(Color.web("#9DA9A8", 0.38));
    g.setLineWidth(10.0);
    for (let band = 0; band < 5; band++) {
      let y = summitY + 250.0 + band * 285.0;
      let half = summitHalf + (y - summitY) / (baseY - summitY) * (baseHalf - summitHalf);
      g.strokeLine(centerX - half * 0.72, y, centerX + half * 0.58, y + 18.0);
    }
  }
  drawSkyCliffsPlateau(g) {
    g.setFill(Color.web("#222F37"));
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(Color.web("#34444C"));
    g.fillRect(0, 2400 + 105.0, 6000, 3000 - 2400 - 105.0);
    g.setStroke(Color.web("#69767A", 0.52));
    g.setLineWidth(13.0);
    for (let x = -120.0; x < 6000; x += 350.0) {
      g.strokeLine(x, 2400 + 90.0, x + 160.0, 2400 + 270.0);
    }
    g.setFill(Color.web("#4B5C61"));
    g.fillRect(0, 2400 - 20.0, 6000, 78.0);
    g.setFill(Color.web("#C1C79B"));
    g.fillRect(0, 2400 - 20.0, 6000, 15.0);
    g.setFill(Color.web("#D9D6A0", 0.68));
    this.renderRandom.setSeed(1518080511);
    for (let i = 0; i < 120; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let width = 30.0 + this.renderRandom.nextDouble() * 50.0;
      g.fillOval(x - width * 0.5, 2400 - 30.0 - this.renderRandom.nextDouble() * 10.0, width, 18.0 + this.renderRandom.nextDouble() * 12.0);
    }
  }
  isSkyCliffsAerialPlatform(platform) {
    return platform !== null && platform.y < 2400 - 55.0 && platform.w > 120.0 && platform.h < 130.0;
  }
  drawSkyCliffsLedgeSupport(g, platform) {
    let centers = [600.0, 1600.0, 2600.0, 3600.0, 4600.0, 5400.0];
    let ledgeCenter = platform.x + platform.w * 0.5;
    let anchorX = centers[0];
    for (let candidate of centers) {
      if (Math.abs(candidate - ledgeCenter) < Math.abs(anchorX - ledgeCenter)) { anchorX = candidate; }
    }
    let innerEdge = ledgeCenter < anchorX ? platform.x + platform.w : platform.x;
    let spireEdge = anchorX + (128.0 * ((ledgeCenter - anchorX) < 0 ? -1 : 1));
    let underside = platform.y + platform.h;
    let braceY = Math.min(2400 - 70.0, platform.y + 160.0 + Math.abs(innerEdge - spireEdge) * 0.13);
    let thickness = clamp(platform.w * 0.12, 34.0, 86.0);
    g.setStroke(Color.web("#17242B", 0.92));
    g.setLineWidth(thickness + 22.0);
    g.strokeLine(spireEdge, braceY, innerEdge, underside);
    g.setStroke(Color.web("#3A4A51"));
    g.setLineWidth(thickness);
    g.strokeLine(spireEdge, braceY, innerEdge, underside);
    g.setStroke(Color.web("#829094", 0.42));
    g.setLineWidth(Math.max(7.0, thickness * 0.18));
    g.strokeLine(spireEdge, braceY - thickness * 0.13, innerEdge, underside - thickness * 0.13);
    if (platform.y > 2400 - 330.0) {
      let center = platform.x + platform.w * 0.5;
      let half = clamp(platform.w * 0.28, 56.0, 150.0);
      g.setFill(Color.web("#2A3940"));
      g.fillPolygon([center - 24.0, center + 24.0, center + half, center - half], [underside, underside, 2400 + 12.0, 2400 + 12.0], 4);
    }
  }
  drawSkyCliffsRockLedge(g, platform) {
    this.renderRandom.setSeed(doubleBits(platform.x * 23.0 + platform.y * 19.0 + platform.w * 7.0));
    let underside = platform.y + platform.h + 13.0;
    let toothA = platform.x + platform.w * (0.24 + this.renderRandom.nextDouble() * 0.08);
    let toothB = platform.x + platform.w * (0.68 + this.renderRandom.nextDouble() * 0.1);
    g.setFill(Color.web("#17242B"));
    g.fillPolygon([platform.x - 10.0, platform.x + platform.w + 10.0, platform.x + platform.w - 18.0, toothB, toothA, platform.x + 14.0], [platform.y - 5.0, platform.y - 5.0, underside, underside + 40.0, underside + 29.0, underside], 6);
    g.setFill(Color.web("#44545B"));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 18.0, 18.0);
    g.setFill(Color.web("#6B797D", 0.78));
    g.fillRoundRect(platform.x + 12.0, platform.y + 8.0, Math.max(18.0, platform.w - 24.0), Math.max(7.0, platform.h * 0.28), 13.0, 13.0);
    g.setFill(Color.web("#35464B"));
    g.fillRoundRect(platform.x - 6.0, platform.y - 12.0, platform.w + 12.0, 21.0, 18.0, 18.0);
    let edge = platform.y < 2400 - 1200.0 ? Color.web("#E8D58D") : Color.web("#D8E1DC");
    g.setStroke(edge.deriveColor(0, 1, 1, 0.92));
    g.setLineWidth(5.0);
    g.strokeLine(platform.x + 10.0, platform.y - 9.0, platform.x + platform.w - 10.0, platform.y - 9.0);
    let grassCount = clamp(Math.trunc(Math.round(platform.w / 190.0)), 1, 4);
    g.setStroke(Color.web("#C9C48D", 0.72));
    g.setLineWidth(4.0);
    for (let i = 0; i < grassCount; i++) {
      let x = platform.x + (i + 1.0) * platform.w / (grassCount + 1.0);
      let lean = i % 2 === 0 ? -8.0 : 9.0;
      g.strokeLine(x, platform.y - 8.0, x + lean, platform.y - 35.0);
    }
    g.setStroke(Color.web("#202E34", 0.86));
    g.setLineWidth(4.0);
    for (let seam = 0; seam < clamp(Math.trunc((platform.w / 230.0)), 1, 4); seam++) {
      let x = platform.x + (seam + 1.0) * platform.w / (clamp(Math.trunc((platform.w / 230.0)), 1, 4) + 1.0);
      g.strokeLine(x - 15.0, platform.y + platform.h * 0.45, x + 10.0, platform.y + platform.h + 10.0);
    }
  }
  drawSkyCliffsWindChannel(g, vent, time, ambientFx) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.74 + 0.26 * Math.sin(time * 1.9 + vent.x * 0.011) : 0.84;
    let width = clamp(vent.w * 0.42, 92.0, 210.0);
    let top = vent.y - 260.0;
    let bottom = vent.y + 230.0;
    g.setFill(new LinearGradient(0, 1, 0, 0, true, 'NO_CYCLE', new Stop(0.0, Color.web("#DDF8FF", 0.17 * pulse)), new Stop(0.55, Color.web("#A8E3F0", 0.08 * pulse)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillPolygon([centerX - width * 0.32, centerX + width * 0.32, centerX + width * 0.7, centerX - width * 0.7], [top, top, bottom, bottom], 4);
    g.setStroke(Color.web("#EAFBFF", 0.52 * pulse));
    g.setLineWidth(7.0);
    for (let ribbon = -1; ribbon <= 1; ribbon++) {
      let x = centerX + ribbon * width * 0.23;
      g.strokeArc(x - width * 0.28, top + 60.0 + ribbon * 25.0, width * 0.56, 150.0, ribbon < 0 ? 205.0 : 25.0, 130.0, 'OPEN');
      g.strokeArc(x - width * 0.3, top + 245.0 - ribbon * 18.0, width * 0.6, 150.0, ribbon < 0 ? 25.0 : 205.0, 130.0, 'OPEN');
    }
    g.setFill(Color.web("#24343B", 0.94));
    g.fillOval(centerX - width * 0.58, bottom - 50.0, width * 1.16, 74.0);
    g.setStroke(Color.web("#BDEDF4", 0.68 * pulse));
    g.setLineWidth(8.0);
    g.strokeArc(centerX - width * 0.5, bottom - 43.0, width, 58.0, 5.0, 170.0, 'OPEN');
  }
  drawSkyCliffsDistantBirds(g, time) {
    this.renderRandom.setSeed(1371611125);
    g.setStroke(Color.web("#102938", 0.48));
    g.setLineWidth(6.0);
    for (let i = 0; i < 18; i++) {
      let x = 150.0 + this.renderRandom.nextDouble() * (6000 - 300.0) + Math.sin(time * 0.16 + i) * 35.0;
      let y = 250.0 + this.renderRandom.nextDouble() * 900.0 + Math.cos(time * 0.21 + i * 0.8) * 18.0;
      let wing = 16.0 + this.renderRandom.nextDouble() * 18.0;
      g.strokeArc(x - wing, y, wing, 14.0, 10.0, 150.0, 'OPEN');
      g.strokeArc(x, y, wing, 14.0, 20.0, 150.0, 'OPEN');
    }
  }
  drawForestArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#173B4A")), new Stop(0.46, Color.web("#7FB08A")), new Stop(1.0, Color.web("#D4C58A"))));
    g.fillRect(0, 0, 6000, 3000);
    g.setFill(Color.web("#FFF3B0", 0.16));
    g.fillOval(2510, 180, 980, 980);
    g.setFill(Color.web("#FFF5C7", 0.82));
    g.fillOval(2850, 520, 300, 300);
    this.drawForestHillLayer(g, Color.web("#547C65", 0.66), 2400 + 230, 260, 120, 0.1, 8101);
    this.drawForestHillLayer(g, Color.web("#315B48", 0.78), 2400 + 330, 390, 170, 0.18, 8102);
    this.drawForestHillLayer(g, Color.web("#173D34", 0.94), 2400 + 450, 470, 190, 0.27, 8103);
    this.drawForestTreeLayer(g, 0.16, 2400 + 70, 620, 320, 330, Color.web("#263E32", 0.46), Color.web("#2F6247", 0.52), 8120);
    this.drawForestTreeLayer(g, 0.26, 2400 + 100, 760, 430, 360, Color.web("#233427", 0.7), Color.web("#17462F", 0.76), 8121);
    this.drawForestDistantCanopy(g);
    if (ambientFx) {
      this.drawForestSunbeams(g);
      this.drawForestAmbientMotes(g);
    }
    this.drawForestAncientTrunks(g, time, ambientFx);
    this.drawForestGround(g);
    for (let platform of this.platforms) {
      if (this.isForestAerialPlatform(platform)) {
        this.drawForestBranchSupport(g, platform);
      }
    }
    for (let platform of this.platforms) {
      if (this.isForestAerialPlatform(platform)) {
        this.drawForestBranchPlatform(g, platform);
      }
    }
  }
  drawForestDistantCanopy(g) {
    this.renderRandom.setSeed(8124);
    for (let i = 0; i < 34; i++) {
      let x = -180.0 + i * 190.0 + this.renderRandom.nextDouble() * 80.0;
      let y = 250.0 + this.renderRandom.nextDouble() * 420.0;
      let width = 300.0 + this.renderRandom.nextDouble() * 260.0;
      let height = 170.0 + this.renderRandom.nextDouble() * 130.0;
      let shadow = i % 3 === 0 ? Color.web("#123B2D", 0.76) : Color.web("#1C4D36", 0.66);
      g.setFill(shadow);
      g.fillOval(x - width * 0.5, y, width, height);
      g.fillOval(x - width * 0.72, y + 54.0, width * 0.72, height * 0.72);
      g.fillOval(x + width * 0.02, y + 38.0, width * 0.7, height * 0.76);
    }
    g.setFill(Color.web("#0D2F28", 0.8));
    g.fillPolygon([0, 0, 620, 1050, 1530, 2030, 2500, 3020, 3530, 4020, 4520, 5030, 5520, 6000, 6000], [0, 310, 410, 260, 360, 220, 340, 210, 350, 230, 390, 250, 370, 290, 0], 15);
  }
  drawForestAncientTrunks(g, time, ambientFx) {
    let treeX = [760.0, 2080.0, 3400.0, 4780.0, 5610.0];
    for (let i = 0; i < treeX.length; i++) {
      let sway = ambientFx ? Math.sin(time * 0.24 + i * 1.7) * 5.0 : 0.0;
      this.drawForestAncientTrunk(g, treeX[i] + sway, i);
    }
  }
  drawForestAncientTrunk(g, centerX, index) {
    let baseWidth = 330.0 + (index % 3) * 54.0;
    let crownWidth = baseWidth * 0.54;
    let topY = index % 2 === 0 ? 260.0 : 390.0;
    let baseY = 2400 + 235.0;
    g.setFill(Color.web("#17271F", 0.34));
    g.fillOval(centerX - baseWidth * 1.15, 2400 - 80.0, baseWidth * 2.3, 250.0);
    g.setFill(Color.web(index % 2 === 0 ? "#3B2C20" : "#432E20"));
    g.fillPolygon([centerX - baseWidth * 0.5, centerX - crownWidth * 0.52, centerX + crownWidth * 0.46, centerX + baseWidth * 0.5], [baseY, topY, topY - 30.0, baseY], 4);
    g.setFill(Color.web("#65452D", 0.72));
    g.fillPolygon([centerX - baseWidth * 0.22, centerX - crownWidth * 0.16, centerX + crownWidth * 0.04, centerX + baseWidth * 0.12], [baseY, topY + 30.0, topY, baseY], 4);
    g.setStroke(Color.web("#9B7145", 0.34));
    g.setLineWidth(16.0);
    g.strokeLine(centerX - baseWidth * 0.18, baseY - 40.0, centerX - crownWidth * 0.16, topY + 90.0);
    g.strokeLine(centerX + baseWidth * 0.16, baseY - 90.0, centerX + crownWidth * 0.18, topY + 55.0);
    g.setFill(Color.web("#38271E"));
    g.fillPolygon([centerX - baseWidth * 0.4, centerX - baseWidth * 1.18, centerX - baseWidth * 0.1, centerX], [2400 - 90.0, 2400 + 82.0, 2400 + 110.0, 2400 - 20.0], 4);
    g.fillPolygon([centerX + baseWidth * 0.36, centerX + baseWidth * 1.22, centerX + baseWidth * 0.12, centerX], [2400 - 82.0, 2400 + 88.0, 2400 + 112.0, 2400 - 18.0], 4);
    let canopyY = topY - 120.0;
    g.setFill(Color.web("#0C3024"));
    g.fillOval(centerX - 430.0, canopyY - 160.0, 860.0, 360.0);
    g.fillOval(centerX - 650.0, canopyY - 60.0, 520.0, 300.0);
    g.fillOval(centerX + 120.0, canopyY - 80.0, 560.0, 320.0);
    g.setFill(Color.web("#1F5A37", 0.88));
    g.fillOval(centerX - 320.0, canopyY - 205.0, 520.0, 250.0);
    g.fillOval(centerX - 520.0, canopyY - 80.0, 380.0, 220.0);
    g.setFill(Color.web("#6F9851", 0.42));
    g.fillOval(centerX - 210.0, canopyY - 170.0, 260.0, 100.0);
  }
  drawForestGround(g) {
    g.setFill(Color.web("#241D18"));
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(Color.web("#3B2A20"));
    g.fillRect(0, 2400 + 95.0, 6000, 3000 - 2400 - 95.0);
    g.setStroke(Color.web("#6A4930", 0.72));
    g.setLineWidth(24.0);
    for (let x = -120.0; x < 6000; x += 310.0) {
      g.strokeLine(x, 2400 + 120.0, x + 210.0, 2400 + 260.0);
    }
    g.setFill(Color.web("#173E29"));
    g.fillRect(0, 2400 - 18.0, 6000, 95.0);
    g.setFill(Color.web("#2F6C36"));
    g.fillRect(0, 2400 - 22.0, 6000, 34.0);
    g.setFill(Color.web("#7CAD57"));
    this.renderRandom.setSeed(8130);
    for (let i = 0; i < 150; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let width = 42.0 + this.renderRandom.nextDouble() * 64.0;
      g.fillOval(x - width * 0.5, 2400 - 32.0 - this.renderRandom.nextDouble() * 13.0, width, 28.0 + this.renderRandom.nextDouble() * 16.0);
    }
    g.setStroke(Color.web("#B5D57B", 0.62));
    g.setLineWidth(5.0);
    for (let x = 25.0; x < 6000; x += 68.0) {
      let lean = (Math.trunc(x) / 68) % 2 === 0 ? -10.0 : 12.0;
      g.strokeLine(x, 2400 - 18.0, x + lean, 2400 - 55.0);
    }
  }
  isForestAerialPlatform(platform) {
    return platform !== null && platform.y < 2400 - 40.0 && platform.w > 120.0 && platform.h < 180.0;
  }
  drawForestBranchSupport(g, platform) {
    let treeX = [760.0, 2080.0, 3400.0, 4780.0, 5610.0];
    let platformCenter = platform.x + platform.w * 0.5;
    let anchorX = treeX[0];
    for (let candidate of treeX) {
      if (Math.abs(candidate - platformCenter) < Math.abs(anchorX - platformCenter)) {
        anchorX = candidate;
      }
    }
    let innerEdge = platformCenter < anchorX ? platform.x + platform.w : platform.x;
    let trunkEdge = anchorX + (120.0 * ((platformCenter - anchorX) < 0 ? -1 : 1));
    let attachY = platform.y + platform.h * 0.58;
    let rootY = Math.min(2400 - 55.0, platform.y + 150.0 + Math.abs(innerEdge - trunkEdge) * 0.12);
    let thickness = clamp(platform.w * 0.1, 24.0, 54.0);
    g.setStroke(Color.web("#201A15", 0.82));
    g.setLineWidth(thickness + 16.0);
    g.strokeLine(trunkEdge, rootY, innerEdge, attachY);
    g.setStroke(Color.web("#513724"));
    g.setLineWidth(thickness);
    g.strokeLine(trunkEdge, rootY, innerEdge, attachY);
    g.setStroke(Color.web("#8A6040", 0.46));
    g.setLineWidth(Math.max(7.0, thickness * 0.22));
    g.strokeLine(trunkEdge, rootY - thickness * 0.12, innerEdge, attachY - thickness * 0.12);
    if (platform.y > 2400 - 420.0) {
      let rootX = platform.x + platform.w * 0.5;
      g.setStroke(Color.web("#38281E"));
      g.setLineWidth(clamp(platform.w * 0.08, 22.0, 48.0));
      g.strokeLine(rootX, platform.y + platform.h, rootX + (anchorX - rootX) * 0.28, 2400 + 18.0);
    }
  }
  drawForestBranchPlatform(g, platform) {
    let barkRadius = Math.min(34.0, platform.h * 0.72);
    g.setFill(Color.web("#241A15"));
    g.fillRoundRect(platform.x - 9.0, platform.y - 4.0, platform.w + 18.0, platform.h + 20.0, barkRadius + 10.0, barkRadius + 10.0);
    g.setFill(Color.web("#60402A"));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, barkRadius, barkRadius);
    g.setFill(Color.web("#7B5434", 0.72));
    g.fillRoundRect(platform.x + 14.0, platform.y + 8.0, Math.max(20.0, platform.w - 28.0), Math.max(8.0, platform.h * 0.28), 18.0, 18.0);
    this.renderRandom.setSeed(doubleBits(platform.x * 31.0 + platform.y * 17.0 + platform.w * 13.0));
    let knotCount = clamp(Math.trunc(Math.round(platform.w / 230.0)), 1, 3);
    for (let i = 0; i < knotCount; i++) {
      let knotX = platform.x + 46.0 + this.renderRandom.nextDouble() * Math.max(12.0, platform.w - 92.0);
      let knotY = platform.y + platform.h * (0.48 + this.renderRandom.nextDouble() * 0.24);
      g.setFill(Color.web("#2A1D17", 0.82));
      g.fillOval(knotX - 13.0, knotY - 8.0, 26.0, 16.0);
      g.setStroke(Color.web("#A4774D", 0.42));
      g.setLineWidth(3.0);
      g.strokeOval(knotX - 19.0, knotY - 12.0, 38.0, 24.0);
    }
    g.setFill(Color.web("#173E29"));
    g.fillRoundRect(platform.x - 7.0, platform.y - 13.0, platform.w + 14.0, 24.0, 22.0, 22.0);
    g.setFill(Color.web("#4F8B45"));
    g.fillRoundRect(platform.x - 3.0, platform.y - 16.0, platform.w + 6.0, 15.0, 16.0, 16.0);
    g.setStroke(Color.web("#A8D06D", 0.82));
    g.setLineWidth(4.0);
    g.strokeLine(platform.x + 12.0, platform.y - 13.0, platform.x + platform.w - 12.0, platform.y - 13.0);
    let hangingRoots = clamp(Math.trunc(Math.round(platform.w / 180.0)), 1, 4);
    g.setStroke(Color.web("#315533", 0.78));
    g.setLineWidth(5.0);
    for (let i = 0; i < hangingRoots; i++) {
      let rootX = platform.x + (i + 1.0) * platform.w / (hangingRoots + 1.0);
      let length = 34.0 + this.renderRandom.nextDouble() * 54.0;
      let drift = (this.renderRandom.nextDouble() - 0.5) * 24.0;
      g.strokeLine(rootX, platform.y + platform.h, rootX + drift, platform.y + platform.h + length);
    }
  }
  drawForestHillLayer(g, color, baseY, amplitude, variance, movementFactor, seed) {
    let points = 22;
    let xPoints = Array(points + 2).fill(0);
    let yPoints = Array(points + 2).fill(0);
    this.renderRandom.setSeed(seed);
    for (let i = 0; i < points; i++) {
      let worldX = -420 + i * ((6000 + 840) / (points - 1));
      let wave = Math.sin((worldX + seed * 0.11) / 360.0) * amplitude * 0.18;
      let ridge = Math.cos((worldX + seed * 0.07) / 640.0) * amplitude * 0.1;
      let lift = amplitude * 0.34 + this.renderRandom.nextDouble() * variance;
      xPoints[i] = this.parallaxAdjustedWorldX(worldX, movementFactor);
      yPoints[i] = baseY - lift - wave - ridge;
    }
    xPoints[points] = this.parallaxAdjustedWorldX(6000 + 480, movementFactor);
    yPoints[points] = 3000 + 120;
    xPoints[points + 1] = this.parallaxAdjustedWorldX(-480, movementFactor);
    yPoints[points + 1] = 3000 + 120;
    g.setFill(color);
    g.fillPolygon(xPoints, yPoints, xPoints.length);
  }
  drawForestTreeLayer(g, movementFactor, baseY, minHeight, heightVariance, spacing, trunkColor, canopyColor, seed) {
    this.renderRandom.setSeed(seed);
    let treeRandom = this.renderRandom;
    for (let i = 0; i < 24; i++) {
      let worldX = -240 + i * spacing + treeRandom.nextDouble() * 70;
      let drawX = this.parallaxAdjustedWorldX(worldX, movementFactor);
      let trunkHeight = minHeight + treeRandom.nextDouble() * heightVariance;
      let trunkWidth = 26 + treeRandom.nextDouble() * 28;
      let canopyWidth = 170 + treeRandom.nextDouble() * 120;
      let canopyHeight = 110 + treeRandom.nextDouble() * 90;
      let trunkTopY = baseY - trunkHeight;
      g.setFill(trunkColor);
      g.fillRoundRect(drawX - trunkWidth * 0.5, trunkTopY, trunkWidth, trunkHeight + 70, trunkWidth, Math.min(trunkWidth, trunkHeight + 70));
      g.setFill(canopyColor);
      g.fillOval(drawX - canopyWidth * 0.52, trunkTopY - canopyHeight * 0.26, canopyWidth, canopyHeight);
      g.fillOval(drawX - canopyWidth * 0.82, trunkTopY + canopyHeight * 0.05, canopyWidth * 0.72, canopyHeight * 0.72);
      g.fillOval(drawX - canopyWidth * 0.06, trunkTopY + canopyHeight * 0.02, canopyWidth * 0.72, canopyHeight * 0.76);
      if (treeRandom.nextDouble() < 0.55) {
        g.fillOval(drawX - canopyWidth * 0.28, trunkTopY - canopyHeight * 0.42, canopyWidth * 0.62, canopyHeight * 0.62);
      }
    }
  }
  drawForestSunbeams(g) {
    let time = (this.seconds * 1000) / 1800.0;
    g.setFill(Color.web("#FFF9C4", 0.08));
    for (let i = 0; i < 6; i++) {
      let beamCenterX = this.parallaxAdjustedWorldX(180 + i * 980 + Math.sin(time + i * 0.8) * 80, 0.1);
      let beamWidth = 170 + (i % 3) * 34;
      g.fillPolygon([beamCenterX - beamWidth, beamCenterX + beamWidth, beamCenterX + beamWidth * 0.42, beamCenterX - beamWidth * 0.42], [0, 0, 2400 + 140, 2400 + 140], 4);
    }
  }
  drawForestAmbientMotes(g) {
    let time = (this.seconds * 1000) / 950.0;
    this.renderRandom.setSeed(8140);
    let moteRandom = this.renderRandom;
    for (let i = 0; i < 48; i++) {
      let baseX = moteRandom.nextDouble() * 6000;
      let baseY = 160 + moteRandom.nextDouble() * (2400 - 260);
      let driftX = Math.sin(time * 0.8 + i * 1.37) * (14 + moteRandom.nextDouble() * 20);
      let driftY = Math.cos(time * 0.65 + i * 0.93) * (8 + moteRandom.nextDouble() * 14);
      let x = baseX + driftX;
      let y = baseY + driftY;
      let glowing = i % 6 === 0;
      g.setFill(glowing ? Color.web("#FFF59D", 0.54) : Color.web("#C5E1A5", 0.3));
      let size = glowing ? 6.2 : 3.8;
      g.fillOval(x - size * 0.5, y - size * 0.5, size, size * 0.78);
    }
  }
  drawEchoCavernArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#060914")), new Stop(0.54, Color.web("#16142B")), new Stop(1.0, Color.web("#282039"))));
    g.fillRect(0, 0, 6000, 3000);
    this.drawEchoCavernBackChambers(g);
    this.drawEchoCavernGeode(g, time, ambientFx);
    this.drawEchoCavernPillars(g);
    if (ambientFx) { this.drawEchoCavernBats(g, time); }
    this.drawEchoCavernShell(g);
    for (let platform of this.platforms) {
      if (this.isCaveAerialPlatform(platform)) { this.drawCaveShelfSupport(g, platform); }
    }
    for (let vent of this.windVents) { this.drawEchoDraftShaft(g, vent, time, ambientFx); }
    for (let platform of this.platforms) {
      if (this.isCaveAerialPlatform(platform)) { this.drawCaveRockShelf(g, platform); }
    }
    this.drawEchoCavernCrystalLandmarks(g, time, ambientFx);
    if (ambientFx) {
      g.setFill(Color.web("#8C7DB4", 0.1));
      g.fillRect(0, 2400 - 150.0, 6000, 230.0);
    }
  }
  drawEchoCavernBackChambers(g) {
    g.setFill(Color.web("#0B0C1A"));
    g.fillPolygon([0, 0, 560, 980, 1360, 1760, 2180, 2620, 3020, 3440, 3880, 4300, 4720, 5160, 5580, 6000, 6000], [0, 390, 520, 370, 510, 320, 470, 290, 430, 300, 500, 340, 520, 360, 490, 350, 0], 17);
    let farStone = Color.web("#17182A");
    let farEdge = Color.web("#34324A", 0.68);
    let chamberX = [620.0, 1820.0, 3000.0, 4180.0, 5380.0];
    for (let i = 0; i < chamberX.length; i++) {
      let center = chamberX[i];
      let width = i === 2 ? 960.0 : 760.0;
      let top = 390.0 + (i % 2) * 120.0;
      g.setFill(farStone);
      g.fillOval(center - width * 0.5, top, width, 1760.0);
      g.setFill(Color.web("#090B17"));
      g.fillOval(center - width * 0.36, top + 150.0, width * 0.72, 1530.0);
      g.setStroke(farEdge);
      g.setLineWidth(22.0);
      g.strokeArc(center - width * 0.39, top + 85.0, width * 0.78, 1610.0, 8.0, 164.0, 'OPEN');
    }
    g.setStroke(Color.web("#3C3852", 0.3));
    g.setLineWidth(9.0);
    for (let y = 650.0; y < 2400 - 150.0; y += 280.0) {
      g.strokeLine(160.0, y, 6000 - 160.0, y + 32.0 * Math.sin(y * 0.01));
    }
  }
  drawEchoCavernGeode(g, time, ambientFx) {
    let pulse = ambientFx ? 0.88 + 0.12 * Math.sin(time * 1.15) : 0.94;
    let centerX = 6000 * 0.5;
    let centerY = 1050.0;
    g.setFill(Color.web("#42D9E8", 0.045 * pulse));
    g.fillOval(centerX - 720.0, centerY - 620.0, 1440.0, 1240.0);
    g.setStroke(Color.web("#5BE0EC", 0.18 * pulse));
    g.setLineWidth(28.0);
    g.strokeOval(centerX - 500.0, centerY - 430.0, 1000.0, 860.0);
    g.setStroke(Color.web("#A77BE8", 0.24 * pulse));
    g.setLineWidth(18.0);
    g.strokeOval(centerX - 390.0, centerY - 330.0, 780.0, 660.0);
    g.setFill(Color.web("#5CE8EA", 0.52 * pulse));
    for (let i = 0; i < 11; i++) {
      let angle = Math.PI * 2.0 * i / 11.0;
      let innerX = centerX + Math.cos(angle) * 245.0;
      let innerY = centerY + Math.sin(angle) * 200.0;
      let outerX = centerX + Math.cos(angle) * (340.0 + (i % 3) * 28.0);
      let outerY = centerY + Math.sin(angle) * (285.0 + (i % 2) * 25.0);
      let sideX = innerX + Math.cos(angle + Math.PI * 0.5) * 32.0;
      let sideY = innerY + Math.sin(angle + Math.PI * 0.5) * 32.0;
      g.fillPolygon([innerX, sideX, outerX], [innerY, sideY, outerY], 3);
    }
  }
  drawEchoCavernPillars(g) {
    let pillarX = [520.0, 1650.0, 2760.0, 3880.0, 5060.0, 5760.0];
    for (let i = 0; i < pillarX.length; i++) {
      let x = pillarX[i];
      let width = 220.0 + (i % 3) * 42.0;
      g.setFill(Color.web(i % 2 === 0 ? "#202031" : "#242136", 0.84));
      g.fillPolygon([x - width * 0.42, x - width * 0.58, x - width * 0.48, x + width * 0.48, x + width * 0.58, x + width * 0.42], [190.0, 760.0, 2400 + 120.0, 2400 + 120.0, 760.0, 190.0], 6);
      g.setStroke(Color.web("#514B62", 0.48));
      g.setLineWidth(14.0);
      g.strokeLine(x - width * 0.18, 270.0, x - width * 0.26, 2400 + 40.0);
      g.setStroke(Color.web("#0B0B15", 0.55));
      g.setLineWidth(20.0);
      g.strokeLine(x + width * 0.23, 240.0, x + width * 0.3, 2400 + 50.0);
    }
  }
  drawEchoCavernShell(g) {
    g.setFill(Color.web("#151421"));
    g.fillRect(0, 0, 6000, 86.0);
    g.setFill(Color.web("#292636"));
    g.fillRect(0, 0, 6000, 44.0);
    g.setStroke(Color.web("#494357", 0.72));
    g.setLineWidth(9.0);
    g.strokeLine(0, 76.0, 6000, 76.0);
    this.renderRandom.setSeed(3963670033);
    for (let i = 0; i < 30; i++) {
      let x = 30.0 + i * 205.0 + this.renderRandom.nextDouble() * 54.0;
      let length = 90.0 + this.renderRandom.nextDouble() * 210.0;
      let half = 36.0 + this.renderRandom.nextDouble() * 34.0;
      g.setFill(Color.web(i % 3 === 0 ? "#242235" : "#1C1B2A"));
      g.fillPolygon([x - half, x + half, x + (this.renderRandom.nextDouble() - 0.5) * 18.0], [72.0, 72.0, 72.0 + length], 3);
      if (i % 5 === 0) {
        g.setStroke(Color.web("#8D78B5", 0.28));
        g.setLineWidth(6.0);
        g.strokeLine(x - half * 0.35, 80.0, x, 72.0 + length * 0.78);
      }
    }
    g.setFill(Color.web("#1C1927"));
    g.fillRect(0, 2400, 6000, 3000 - 2400);
    g.setFill(Color.web("#302A3B"));
    g.fillRect(0, 2400 + 100.0, 6000, 3000 - 2400 - 100.0);
    g.setStroke(Color.web("#575064", 0.54));
    g.setLineWidth(13.0);
    for (let x = -80.0; x < 6000; x += 330.0) {
      g.strokeLine(x, 2400 + 128.0, x + 220.0, 2400 + 265.0);
    }
    g.setFill(Color.web("#454050"));
    g.fillRect(0, 2400 - 18.0, 6000, 72.0);
    g.setFill(Color.web("#756C82"));
    g.fillRect(0, 2400 - 18.0, 6000, 16.0);
    g.setFill(Color.web("#1A1825"));
    g.fillPolygon([0, 180.0, 230.0, 170.0, 0], [0, 0, 620.0, 2400 + 80.0, 2400 + 80.0], 5);
    g.fillPolygon([6000, 6000 - 180.0, 6000 - 230.0, 6000 - 170.0, 6000], [0, 0, 620.0, 2400 + 80.0, 2400 + 80.0], 5);
  }
  isCaveAerialPlatform(platform) {
    return platform !== null && platform.y > 90.0 && platform.y < 2400 - 55.0 && platform.w > 120.0 && platform.h < 140.0;
  }
  drawCaveShelfSupport(g, platform) {
    let centerX = platform.x + platform.w * 0.5;
    let underside = platform.y + platform.h;
    if (platform.y < 820.0) {
      let neckWidth = clamp(platform.w * 0.2, 40.0, 92.0);
      g.setFill(Color.web("#1D1C2A"));
      g.fillPolygon([centerX - neckWidth * 0.34, centerX + neckWidth * 0.34, centerX + neckWidth, centerX - neckWidth], [70.0, 70.0, underside + 8.0, underside + 8.0], 4);
      g.setStroke(Color.web("#4A4558", 0.5));
      g.setLineWidth(8.0);
      g.strokeLine(centerX - neckWidth * 0.16, 80.0, centerX - neckWidth * 0.48, underside);
      return;
    }
    let pillarX = [520.0, 1650.0, 2760.0, 3880.0, 5060.0, 5760.0];
    let anchorX = pillarX[0];
    for (let candidate of pillarX) {
      if (Math.abs(candidate - centerX) < Math.abs(anchorX - centerX)) { anchorX = candidate; }
    }
    let innerEdge = centerX < anchorX ? platform.x + platform.w : platform.x;
    let pillarEdge = anchorX + (110.0 * ((centerX - anchorX) < 0 ? -1 : 1));
    let anchorY = Math.min(2400 - 90.0, platform.y + 160.0 + Math.abs(innerEdge - pillarEdge) * 0.1);
    let thickness = clamp(platform.w * 0.11, 30.0, 74.0);
    g.setStroke(Color.web("#11111B", 0.86));
    g.setLineWidth(thickness + 20.0);
    g.strokeLine(pillarEdge, anchorY, innerEdge, underside * 0.96 + platform.y * 0.04);
    g.setStroke(Color.web("#34303F"));
    g.setLineWidth(thickness);
    g.strokeLine(pillarEdge, anchorY, innerEdge, underside);
    g.setStroke(Color.web("#665F73", 0.42));
    g.setLineWidth(Math.max(7.0, thickness * 0.18));
    g.strokeLine(pillarEdge, anchorY - thickness * 0.12, innerEdge, underside - thickness * 0.12);
    if (platform.y > 2400 - 520.0) {
      let baseHalf = clamp(platform.w * 0.28, 60.0, 150.0);
      g.setFill(Color.web("#292633"));
      g.fillPolygon([centerX - 25.0, centerX + 25.0, centerX + baseHalf, centerX - baseHalf], [underside, underside, 2400 + 18.0, 2400 + 18.0], 4);
    }
  }
  drawCaveRockShelf(g, platform) {
    this.renderRandom.setSeed(doubleBits(platform.x * 29.0 + platform.y * 13.0 + platform.w * 17.0));
    let bottom = platform.y + platform.h + 12.0;
    let pointA = platform.x + platform.w * (0.22 + this.renderRandom.nextDouble() * 0.1);
    let pointB = platform.x + platform.w * (0.7 + this.renderRandom.nextDouble() * 0.1);
    g.setFill(Color.web("#181722"));
    g.fillPolygon([platform.x - 10.0, platform.x + platform.w + 10.0, platform.x + platform.w - 16.0, pointB, pointA, platform.x + 14.0], [platform.y - 5.0, platform.y - 5.0, bottom, bottom + 36.0, bottom + 24.0, bottom], 6);
    g.setFill(Color.web("#494454"));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 18.0, 18.0);
    g.setFill(Color.web("#625B6D", 0.8));
    g.fillRoundRect(platform.x + 12.0, platform.y + 7.0, Math.max(18.0, platform.w - 24.0), Math.max(7.0, platform.h * 0.28), 12.0, 12.0);
    g.setFill(Color.web("#393748"));
    g.fillRoundRect(platform.x - 6.0, platform.y - 11.0, platform.w + 12.0, 20.0, 18.0, 18.0);
    g.setStroke(Color.web("#A79AB9", 0.92));
    g.setLineWidth(5.0);
    g.strokeLine(platform.x + 10.0, platform.y - 8.0, platform.x + platform.w - 10.0, platform.y - 8.0);
    let seamCount = clamp(Math.trunc(Math.round(platform.w / 210.0)), 1, 4);
    g.setStroke(Color.web("#24212E", 0.84));
    g.setLineWidth(4.0);
    for (let i = 0; i < seamCount; i++) {
      let x = platform.x + (i + 1.0) * platform.w / (seamCount + 1.0);
      g.strokeLine(x - 18.0, platform.y + platform.h * 0.42, x + 11.0, platform.y + platform.h + 10.0);
    }
    if ((Math.trunc(Math.floor(platform.x + platform.y))) % 3 === 0) {
      this.drawCaveCrystalCluster(g, platform.x + platform.w * 0.52, platform.y - 12.0, 0.42, false);
    }
  }
  drawEchoDraftShaft(g, vent, time, ambientFx) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.72 + 0.28 * Math.sin(time * 2.0 + vent.x * 0.013) : 0.82;
    let width = clamp(vent.w * 0.46, 96.0, 180.0);
    let top = vent.y - 250.0;
    let height = 500.0;
    g.setFill(new LinearGradient(0, 1, 0, 0, true, 'NO_CYCLE', new Stop(0.0, Color.web("#55DDE8", 0.2 * pulse)), new Stop(0.48, Color.web("#55DDE8", 0.09 * pulse)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillPolygon([centerX - width * 0.36, centerX + width * 0.36, centerX + width * 0.72, centerX - width * 0.72], [top, top, top + height, top + height], 4);
    g.setStroke(Color.web("#75E6EC", 0.3 * pulse));
    g.setLineWidth(7.0);
    for (let stream = -1; stream <= 1; stream++) {
      let x = centerX + stream * width * 0.24;
      g.strokeLine(x, top + 45.0 + Math.abs(stream) * 30.0, x + stream * 11.0, top + height - 38.0);
    }
    g.setFill(Color.web("#11141F", 0.92));
    g.fillOval(centerX - width * 0.62, top + height - 48.0, width * 1.24, 74.0);
    g.setStroke(Color.web("#55DDE8", 0.62 * pulse));
    g.setLineWidth(8.0);
    g.strokeArc(centerX - width * 0.52, top + height - 42.0, width * 1.04, 56.0, 5.0, 170.0, 'OPEN');
  }
  drawEchoCavernCrystalLandmarks(g, time, ambientFx) {
    let pulse = ambientFx ? 0.9 + 0.1 * Math.sin(time * 1.7) : 0.94;
    let x = [430.0, 1470.0, 2650.0, 3520.0, 4720.0, 5650.0];
    let scale = [1.0, 0.72, 1.18, 0.82, 1.1, 0.78];
    for (let i = 0; i < x.length; i++) {
      this.drawCaveCrystalCluster(g, x[i], 2400 - 18.0, scale[i] * pulse, i % 2 !== 0);
    }
  }
  drawCaveCrystalCluster(g, x, baseY, scale, violet) {
    let glow = Color.web(violet ? "#A884F4" : "#64E7EC");
    g.setFill(glow.deriveColor(0, 1, 1, 0.1));
    g.fillOval(x - 105.0 * scale, baseY - 150.0 * scale, 210.0 * scale, 180.0 * scale);
    let offsets = [-52.0, -16.0, 24.0, 58.0];
    let heights = [88.0, 146.0, 112.0, 70.0];
    for (let i = 0; i < offsets.length; i++) {
      let cx = x + offsets[i] * scale;
      let height = heights[i] * scale;
      let half = (14.0 + (i % 2) * 5.0) * scale;
      g.setFill(glow.deriveColor(0, 1, 0.82 + i * 0.05, 0.82));
      g.fillPolygon([cx - half, cx + half, cx + half * 0.6, cx, cx - half * 0.6], [baseY, baseY, baseY - height * 0.72, baseY - height, baseY - height * 0.72], 5);
      g.setStroke(Color.WHITE.deriveColor(0, 1, 1, 0.42));
      g.setLineWidth(Math.max(2.0, 4.0 * scale));
      g.strokeLine(cx - half * 0.2, baseY - height * 0.12, cx - half * 0.1, baseY - height * 0.72);
    }
  }
  drawEchoCavernBats(g, time) {
    this.renderRandom.setSeed(9042);
    for (let i = 0; i < 24; i++) {
      let baseX = 180.0 + this.renderRandom.nextDouble() * (6000 - 360.0);
      let baseY = 320.0 + this.renderRandom.nextDouble() * (2400 - 780.0);
      let phase = this.renderRandom.nextDouble() * Math.PI * 2.0;
      let speed = 0.42 + this.renderRandom.nextDouble() * 0.85;
      let x = baseX + Math.sin(time * speed + phase) * (30.0 + this.renderRandom.nextDouble() * 70.0);
      let y = baseY + Math.cos(time * speed * 1.3 + phase) * (12.0 + this.renderRandom.nextDouble() * 26.0);
      let flap = 0.58 + 0.42 * Math.sin(time * speed * 6.0 + phase);
      g.setFill(Color.web("#02040A", 0.64));
      g.fillOval(x - 10.0, y - 5.0, 20.0, 13.0);
      g.fillPolygon([x - 6.0, x - 22.0 - 18.0 * flap, x - 12.0], [y, y - 9.0 * flap, y + 6.0], 3);
      g.fillPolygon([x + 6.0, x + 22.0 + 18.0 * flap, x + 12.0], [y, y - 9.0 * flap, y + 6.0], 3);
    }
  }
  drawFrozenCalderaArena(g, ambientFx) {
    let thaw = this.longWinterThawProgress();
    let skyTop = Color.web("#030B1D").interpolate(Color.web("#24122D"), thaw);
    let skyBottom = Color.web("#315E7D").interpolate(Color.web("#D35D47"), thaw);
    for (let i = 0; i < 640; i++) {
      let ratio = i / 640.0;
      g.setFill(skyTop.interpolate(skyBottom, ratio));
      g.fillRect(0, i * (3000 / 640.0), 6000, 3000 / 640.0 + 3);
    }
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawFrozenCalderaAurora(g, time, thaw, ambientFx);
    this.renderRandom.setSeed(3390956705);
    for (let i = 0; i < 150; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let y = 60.0 + this.renderRandom.nextDouble() * (2400 - 1100.0);
      let radius = 2.0 + this.renderRandom.nextDouble() * 5.0;
      let twinkle = ambientFx ? 0.72 + 0.28 * Math.sin(time * 1.4 + i * 0.91) : 0.84;
      g.setFill(Color.web(i % 9 === 0 ? "#FFF0C2" : "#D6F7FF", (0.2 + this.renderRandom.nextDouble() * 0.44) * twinkle * (1.0 - thaw * 0.34)));
      g.fillOval(x, y, radius, radius);
    }
    let sunX = 3000.0;
    let sunY = 420.0 - thaw * 80.0;
    g.setFill(Color.web("#FFD89A", 0.05 + thaw * 0.16));
    g.fillOval(sunX - 400, sunY - 400, 800, 800);
    g.setFill(Color.web("#FFF5D2", 0.38 + thaw * 0.56));
    g.fillOval(sunX - 104, sunY - 104, 208, 208);
    let farIce = Color.web("#102D49").interpolate(Color.web("#523244"), thaw);
    this.drawFrozenCalderaMountainLayer(g, 2400 + 110, 780, 720, farIce, 0.72);
    this.drawFrozenCalderaMountainLayer(g, 2400 + 130, 560, 910, farIce.interpolate(Color.web("#1A3850"), 0.45), 0.88);
    let craterRock = Color.web("#07131F").interpolate(Color.web("#351922"), thaw);
    g.setFill(craterRock);
    g.fillPolygon([0, 0, 520, 1060, 1540, 2000, 2420, 3000, 3580, 4000, 4460, 4940, 5480, 6000, 6000], [2400 + 150, 2400 - 190, 2400 - 540, 2400 - 330, 2400 - 660, 2400 - 440, 2400 - 770, 2400 - 920, 2400 - 770, 2400 - 440, 2400 - 660, 2400 - 330, 2400 - 540, 2400 - 190, 2400 + 150], 15);
    g.setStroke(Color.web("#65BFD3", 0.18 + (1.0 - thaw) * 0.16));
    g.setLineWidth(16.0);
    g.strokePolyline([0, 520, 1060, 1540, 2000, 2420, 3000, 3580, 4000, 4460, 4940, 5480, 6000], [2400 - 190, 2400 - 540, 2400 - 330, 2400 - 660, 2400 - 440, 2400 - 770, 2400 - 920, 2400 - 770, 2400 - 440, 2400 - 660, 2400 - 330, 2400 - 540, 2400 - 190], 13);
    let corePulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.55) : 0.62;
    g.setFill(Color.web("#FF6D24", 0.08 + thaw * 0.17 + corePulse * 0.025));
    g.fillOval(2190, 2400 - 640, 1620, 1050);
    g.setFill(Color.web("#FFB347", 0.07 + thaw * 0.12));
    g.fillOval(2500, 2400 - 370, 1000, 520);
    let abyss = Color.web("#020912").interpolate(Color.web("#260C11"), thaw);
    let molten = Color.web("#123A52").interpolate(Color.web("#FF5A1F"), thaw);
    g.setFill(abyss);
    g.fillRect(0, 2400 + 85, 6000, 3000 - 2400 + 320);
    g.setFill(molten.deriveColor(0, 1, 1, 0.3 + thaw * 0.18));
    for (let i = -1; i < 11; i++) {
      let drift = ambientFx ? Math.sin(time * 0.75 + i) * 24.0 : 0.0;
      g.fillOval(i * 620.0 + drift, 2400 + 74 + (i % 2) * 24.0, 760, 105);
    }
    let deepGlacier = Color.web("#0B324A").interpolate(Color.web("#403038"), thaw);
    let glacierFace = Color.web("#286A82").interpolate(Color.web("#9B5943"), thaw);
    this.drawFrozenCalderaFoundation(g, 420, 2400 - 190, 1080, 2400 + 330, deepGlacier, glacierFace);
    this.drawFrozenCalderaFoundation(g, 1750, 2400 - 350, 2500, 2400 + 410, deepGlacier, glacierFace);
    this.drawFrozenCalderaFoundation(g, 4500, 2400 - 190, 1080, 2400 + 330, deepGlacier, glacierFace);
    this.drawFrozenCalderaFoundation(g, 720, 2400 + 55, 420, 2400 + 360, deepGlacier, glacierFace);
    this.drawFrozenCalderaFoundation(g, 4860, 2400 + 55, 420, 2400 + 360, deepGlacier, glacierFace);
    this.drawFrozenCalderaThermalVeins(g, thaw, corePulse);
    this.drawFrozenCalderaButtress(g, 1170, 2400 - 720, 430, 760, 2400 - 190, 1470, 2400 - 190, deepGlacier, thaw);
    this.drawFrozenCalderaButtress(g, 4400, 2400 - 720, 430, 4530, 2400 - 190, 5240, 2400 - 190, deepGlacier, thaw);
    this.drawFrozenCalderaButtress(g, 2520, 2400 - 932, 960, 2080, 2400 - 350, 3920, 2400 - 350, deepGlacier, thaw);
    if (ambientFx) {
      this.renderRandom.setSeed(4060800161);
      for (let i = 0; i < 95; i++) {
        let baseX = this.renderRandom.nextDouble() * (6000 + 400.0) - 200.0;
        let baseY = 80.0 + this.renderRandom.nextDouble() * (2400 - 100.0);
        let fall = (time * (24.0 + this.renderRandom.nextDouble() * 34.0) + i * 41.0) % Math.max(1.0, 2400 - 80.0);
        let x = baseX + Math.sin(time * 0.7 + i * 0.83) * 42.0;
        let y = 60.0 + (baseY + fall) % Math.max(1.0, 2400 - 80.0);
        let size = 2.0 + this.renderRandom.nextDouble() * 5.0;
        g.setFill(Color.web("#EAFBFF", (0.42 - thaw * 0.24) * (0.65 + this.renderRandom.nextDouble() * 0.35)));
        g.fillOval(x, y, size, size);
      }
    }
    for (let platform of this.platforms) {
      this.drawFrozenCalderaPlatform(g, platform, thaw);
    }
    for (let vent of this.windVents) {
      let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 2.0 + vent.x * 0.01) : 0.55;
      let centerX = vent.x + vent.w * 0.5;
      let ventWarmth = Color.web("#6FE7FF").interpolate(Color.web("#FFB24D"), thaw);
      g.setFill(ventWarmth.deriveColor(0, 1, 1, 0.06 + pulse * 0.07));
      g.fillPolygon([centerX - 82, centerX - 32, centerX, centerX + 32, centerX + 82], [vent.y + 30, vent.y - 145, vent.y - 215, vent.y - 145, vent.y + 30], 5);
      g.setStroke(ventWarmth.deriveColor(0, 1, 1, 0.48 + pulse * 0.24));
      g.setLineWidth(5.0);
      g.strokeLine(centerX - 88, vent.y + 9, centerX - 28, vent.y - 10);
      g.strokeLine(centerX - 28, vent.y - 10, centerX + 8, vent.y + 14);
      g.strokeLine(centerX + 8, vent.y + 14, centerX + 74, vent.y - 5);
      g.setLineWidth(3.0);
      g.strokeArc(centerX - 75, vent.y - 122, 150, 150, 18, 144, 'OPEN');
    }
  }
  drawFrozenCalderaAurora(g, time, thaw, ambientFx) {
    let sway = ambientFx ? Math.sin(time * 0.22) * 70.0 : 0.0;
    let blueAurora = Color.web("#48E3F2", Math.max(0.05, 0.17 - thaw * 0.08));
    let greenAurora = Color.web("#72F2B8", Math.max(0.04, 0.13 - thaw * 0.06));
    g.setFill(blueAurora);
    g.beginPath();
    g.moveTo(-220, 480);
    g.bezierCurveTo(980 + sway, 90, 1540 + sway, 760, 2770, 300);
    g.bezierCurveTo(3920 - sway, -20, 4960 - sway, 690, 6000 + 220, 190);
    g.lineTo(6000 + 220, 390);
    g.bezierCurveTo(4950 - sway, 840, 3850 - sway, 170, 2790, 490);
    g.bezierCurveTo(1550 + sway, 900, 940 + sway, 270, -220, 690);
    g.closePath();
    g.fill();
    g.setFill(greenAurora);
    g.beginPath();
    g.moveTo(-140, 720);
    g.bezierCurveTo(1060 - sway, 310, 1960 - sway, 970, 3060, 520);
    g.bezierCurveTo(4230 + sway, 100, 5100 + sway, 790, 6000 + 160, 370);
    g.lineTo(6000 + 160, 510);
    g.bezierCurveTo(5110 + sway, 920, 4230 + sway, 280, 3060, 690);
    g.bezierCurveTo(1960 - sway, 1120, 1030 - sway, 500, -140, 870);
    g.closePath();
    g.fill();
  }
  drawFrozenCalderaMountainLayer(g, baseY, spacing, maxHeight, color, opacity) {
    g.setFill(color.deriveColor(0, 1, 1, opacity));
    let count = Math.trunc(Math.ceil(6000 / spacing)) + 2;
    for (let i = -1; i < count; i++) {
      let centerX = i * spacing + (i % 2 === 0 ? 110.0 : -40.0);
      let height = maxHeight * (0.6 + mod(i, 4) * 0.105);
      let halfWidth = spacing * 0.62;
      g.fillPolygon([centerX - halfWidth, centerX - halfWidth * 0.2, centerX, centerX + halfWidth * 0.18, centerX + halfWidth], [baseY, baseY - height * 0.44, baseY - height, baseY - height * 0.48, baseY], 5);
    }
  }
  drawFrozenCalderaFoundation(g, x, topY, width, baseY, deep, face) {
    let inset = Math.min(width * 0.24, 250.0);
    g.setFill(deep);
    g.fillPolygon([x, x + width, x + width - inset, x + width * 0.62, x + width * 0.48, x + inset], [topY, topY, baseY - 54, baseY, baseY - 28, baseY - 78], 6);
    g.setFill(face.deriveColor(0, 0.84, 0.78, 0.54));
    g.fillPolygon([x + 30, x + width * 0.48, x + width * 0.38, x + inset], [topY + 22, topY + 22, baseY - 92, baseY - 78], 4);
    g.setStroke(Color.web("#7DDAE8", 0.22));
    g.setLineWidth(6.0);
    g.strokeLine(x + width * 0.49, topY + 34, x + width * 0.43, baseY - 58);
    g.setStroke(Color.web("#A8EFF6", 0.12));
    g.setLineWidth(3.0);
    g.strokeLine(x + width * 0.17, topY + 64, x + width * 0.3, baseY - 96);
    g.strokeLine(x + width * 0.76, topY + 52, x + width * 0.66, baseY - 72);
  }
  drawFrozenCalderaThermalVeins(g, thaw, pulse) {
    let heat = Color.web("#FF7A2D", 0.3 + thaw * 0.3 + pulse * 0.06);
    g.setStroke(Color.web("#FFB45C", 0.08 + thaw * 0.12));
    g.setLineWidth(38.0);
    g.strokeLine(3000, 2400 - 300, 3000, 2400 + 270);
    g.setStroke(heat);
    g.setLineWidth(10.0);
    g.strokeLine(3000, 2400 - 300, 3000, 2400 + 270);
    g.strokeLine(3000, 2400 - 28, 2730, 2400 + 125);
    g.strokeLine(3000, 2400 + 38, 3260, 2400 + 180);
    g.strokeLine(2730, 2400 + 125, 2610, 2400 + 250);
    g.strokeLine(3260, 2400 + 180, 3390, 2400 + 265);
    g.setFill(Color.web("#FFC66D", 0.12 + thaw * 0.16));
    g.fillOval(2650, 2400 + 245, 700, 78);
  }
  drawFrozenCalderaButtress(g, x, y, width, anchorLeftX, anchorY, anchorRightX, anchorRightY, deep, thaw) {
    g.setFill(deep.deriveColor(0, 0.9, 0.84, 0.88));
    g.fillPolygon([x + 36, x + width * 0.34, anchorLeftX, anchorLeftX + 110], [y + 20, y + 20, anchorY, anchorY], 4);
    g.fillPolygon([x + width * 0.66, x + width - 36, anchorRightX - 110, anchorRightX], [y + 20, y + 20, anchorRightY, anchorRightY], 4);
    g.setStroke(Color.web("#8AE7F4", Math.max(0.1, 0.28 - thaw * 0.12)));
    g.setLineWidth(7.0);
    g.strokeLine(x + width * 0.18, y + 28, anchorLeftX + 55, anchorY);
    g.strokeLine(x + width * 0.82, y + 28, anchorRightX - 55, anchorRightY);
  }
  drawFrozenCalderaPlatform(g, platform, thaw) {
    let platformSide = Color.web("#0A2A40").interpolate(Color.web("#41282D"), thaw);
    let platformFace = Color.web("#4C9CB0").interpolate(Color.web("#B16C50"), thaw);
    let platformTop = Color.web("#BCEEFF").interpolate(Color.web("#FFD3A8"), thaw);
    let platformRim = Color.web("#F0FDFF").interpolate(Color.web("#FFF2C8"), thaw);
    g.setFill(platformSide);
    g.fillPolygon([platform.x, platform.x + platform.w, platform.x + platform.w - Math.min(36.0, platform.w * 0.08), platform.x + Math.min(36.0, platform.w * 0.08)], [platform.y + 11, platform.y + 11, platform.y + platform.h + 25, platform.y + platform.h + 25], 4);
    g.setFill(platformFace.deriveColor(0, 0.78, 0.76, 0.98));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 14, 14);
    g.setFill(platformTop.deriveColor(0, 0.72, 0.95, 0.98));
    g.fillRoundRect(platform.x + 8, platform.y + 5, platform.w - 16, Math.max(10.0, platform.h * 0.27), 10, 10);
    g.setStroke(platformRim.deriveColor(0, 1, 1, 0.9));
    g.setLineWidth(5.0);
    g.strokeRoundRect(platform.x + 2.5, platform.y + 2.5, platform.w - 5, platform.h - 5, 14, 14);
    this.renderRandom.setSeed(doubleBits(platform.x * 31.0 + platform.y * 17.0));
    g.setStroke(Color.web("#D4F8FF", Math.max(0.16, 0.38 - thaw * 0.14)));
    g.setLineWidth(2.5);
    let seams = Math.max(1, Math.min(9, Math.trunc((platform.w / 320.0))));
    for (let i = 0; i < seams; i++) {
      let seamX = platform.x + 38.0 + this.renderRandom.nextDouble() * Math.max(1.0, platform.w - 76.0);
      let seamY = platform.y + platform.h * 0.38;
      g.strokeLine(seamX, seamY, seamX - 18, platform.y + platform.h * 0.7);
      g.strokeLine(seamX - 18, platform.y + platform.h * 0.7, seamX + 8, platform.y + platform.h * 0.91);
    }
    let icicles = Math.max(2, Math.min(12, Math.trunc((platform.w / 230.0))));
    g.setFill(Color.web("#8FD9EA", Math.max(0.14, 0.48 - thaw * 0.28)));
    for (let i = 0; i < icicles; i++) {
      let ix = platform.x + (i + 0.5) * platform.w / icicles;
      let length = 22.0 + (i % 3) * 14.0;
      g.fillPolygon([ix - 9, ix + 9, ix], [platform.y + platform.h + 17, platform.y + platform.h + 17, platform.y + platform.h + 17 + length], 3);
    }
  }
  drawAshfallCathedralArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    let lavaY = 2400 + 54.0;
    g.save();
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#07050E")), new Stop(0.35, Color.web("#1D0A18")), new Stop(0.68, Color.web("#55121A")), new Stop(1.0, Color.web("#A82D16"))));
    g.fillRect(-400, -300, 6000 + 800, 3000 + 600);
    this.drawAshfallSky(g, time, ambientFx);
    this.drawAshfallDistantRidge(g);
    this.drawAshfallCathedralFacade(g, time, ambientFx);
    this.drawAshfallPhoenixWindow(g, 6000 * 0.5, 915.0, time);
    this.drawAshfallLava(g, lavaY, time, ambientFx);
    this.drawAshfallFoundations(g, lavaY);
    this.drawAshfallPlatformSupports(g);
    for (let platform of this.platforms) { this.drawAshfallPlatform(g, platform); }
    for (let vent of this.windVents) { this.drawAshfallVent(g, vent, time, ambientFx); }
    if (this.enabled) this.drawAshfallEruptionColumns(g, ambientFx, time);
    if (ambientFx) { this.drawAshfallEmbers(g, time); }
    g.restore();
  }
  drawAshfallSky(g, time, ambientFx) {
    this.renderRandom.setSeed(2774507799);
    for (let i = 0; i < 72; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let y = 80.0 + this.renderRandom.nextDouble() * 1120.0;
      let size = 1.5 + this.renderRandom.nextDouble() * 3.5;
      let pulse = ambientFx ? 0.68 + Math.sin(time * 1.4 + i * 0.91) * 0.32 : 0.8;
      g.setFill(Color.web(i % 8 === 0 ? "#FFB35C" : "#C9846B", (0.12 + this.renderRandom.nextDouble() * 0.3) * pulse));
      g.fillOval(x, y, size, size);
    }
    g.setFill(Color.web("#120711", 0.42));
    for (let i = 0; i < 7; i++) {
      let shift = ambientFx ? Math.sin(time * 0.08 + i) * 38.0 : 0.0;
      g.fillOval(-520 + i * 980.0 + shift, 255 + (i % 3) * 115.0, 1280, 360);
    }
    g.setFill(Color.web("#FF5722", 0.07));
    g.fillOval(1320, 660, 3360, 980);
  }
  drawAshfallDistantRidge(g) {
    g.setFill(Color.web("#150812", 0.96));
    g.fillPolygon([0, 0, 430, 760, 1050, 1370, 1650, 1920, 2250, 2550, 2900, 3210, 3500, 3860, 4140, 4490, 4780, 5160, 5480, 6000, 6000], [1510, 2460, 2110, 1320, 2070, 1170, 2050, 1420, 2180, 1510, 2170, 1250, 2070, 1450, 2130, 1210, 2050, 1390, 2130, 1580, 2460], 21);
    g.setStroke(Color.web("#B73A21", 0.25));
    g.setLineWidth(9.0);
    g.strokePolyline([0, 430, 760, 1050, 1370, 1650, 1920, 2250, 2550, 2900, 3210, 3500, 3860, 4140, 4490, 4780, 5160, 5480, 6000], [2110, 2110, 1320, 2070, 1170, 2050, 1420, 2180, 1510, 2170, 1250, 2070, 1450, 2130, 1210, 2050, 1390, 2130, 1580], 19);
  }
  drawAshfallCathedralFacade(g, time, ambientFx) {
    g.setFill(Color.web("#140B12", 0.98));
    g.fillPolygon([2180, 2460, 2580, 3000, 3420, 3540, 3820, 3820, 2180], [2200, 2200, 560, 180, 560, 2200, 2200, 2440, 2440], 9);
    g.setFill(Color.web("#211018"));
    g.fillRect(2440, 870, 1120, 1460);
    this.drawAshfallTower(g, 330, 760, 660, 1610);
    this.drawAshfallTower(g, 5010, 760, 660, 1610);
    this.drawAshfallTower(g, 1080, 1050, 510, 1240);
    this.drawAshfallTower(g, 4410, 1050, 510, 1240);
    g.setStroke(Color.web("#744034", 0.62));
    g.setLineWidth(18.0);
    for (let bay = 0; bay < 5; bay++) {
      let centerX = 720.0 + bay * 1140.0;
      g.strokeArc(centerX - 360, 1300, 720, 900, 0, 180, 'OPEN');
      g.strokeLine(centerX - 360, 1750, centerX - 360, Stage.ASHFALL_MAIN_Y + 20);
      g.strokeLine(centerX + 360, 1750, centerX + 360, Stage.ASHFALL_MAIN_Y + 20);
    }
    g.setStroke(Color.web("#2B1217", 0.96));
    g.setLineWidth(80.0);
    g.strokeLine(2410, 1020, 1940, Stage.ASHFALL_MAIN_Y + 10);
    g.strokeLine(3590, 1020, 4060, Stage.ASHFALL_MAIN_Y + 10);
    g.setStroke(Color.web("#8D4633", 0.45));
    g.setLineWidth(12.0);
    g.strokeLine(2410, 1020, 1940, Stage.ASHFALL_MAIN_Y + 10);
    g.strokeLine(3590, 1020, 4060, Stage.ASHFALL_MAIN_Y + 10);
    let pulse = ambientFx ? 0.65 + Math.sin(time * 1.1) * 0.25 : 0.72;
    for (let i = 0; i < 8; i++) {
      let x = 2575 + (i % 4) * 285.0;
      let y = 1510 + (i / 4) * 360.0;
      g.setFill(Color.web(i % 3 === 0 ? "#43B8C5" : "#A9382A", 0.16 + pulse * 0.1));
      g.fillPolygon([x, x + 88, x + 44], [y + 170, y + 170, y], 3);
    }
  }
  drawAshfallTower(g, x, y, width, height) {
    g.setFill(Color.web("#170A12"));
    g.fillRect(x, y, width, height);
    g.fillPolygon([x - 80, x + width * 0.5, x + width + 80], [y + 90, y - 280, y + 90], 3);
    g.setFill(Color.web("#281018"));
    g.fillRect(x + 54, y + 120, width - 108, height - 120);
    g.setStroke(Color.web("#71372F", 0.58));
    g.setLineWidth(13.0);
    g.strokeLine(x + 30, y + 72, x + 30, y + height);
    g.strokeLine(x + width - 30, y + 72, x + width - 30, y + height);
    for (let row = 0; row < 3; row++) {
      let centerX = x + width * 0.5;
      let windowY = y + 260 + row * 360.0;
      g.setFill(Color.web(row % 2 === 0 ? "#D3542F" : "#37A5B4", 0.23));
      g.fillPolygon([centerX - 70, centerX + 70, centerX + 70, centerX, centerX - 70], [windowY + 180, windowY + 180, windowY + 70, windowY, windowY + 70], 5);
    }
  }
  drawAshfallPhoenixWindow(g, centerX, centerY, time) {
    let pulse = 0.72 + Math.sin(time * 1.2) * 0.18;
    g.setFill(Color.web("#FF6D00", 0.08 + pulse * 0.07));
    g.fillOval(centerX - 465, centerY - 465, 930, 930);
    g.setFill(Color.web("#080810"));
    g.fillOval(centerX - 340, centerY - 340, 680, 680);
    g.setStroke(Color.web("#C18451", 0.9));
    g.setLineWidth(22.0);
    g.strokeOval(centerX - 340, centerY - 340, 680, 680);
    g.setStroke(Color.web("#5C2A24", 0.95));
    g.setLineWidth(12.0);
    g.strokeOval(centerX - 264, centerY - 264, 528, 528);
    for (let spoke = 0; spoke < 12; spoke++) {
      let angle = spoke * Math.PI * 2.0 / 12.0;
      g.strokeLine(centerX + Math.cos(angle) * 72.0, centerY + Math.sin(angle) * 72.0, centerX + Math.cos(angle) * 330.0, centerY + Math.sin(angle) * 330.0);
    }
    let glass = [Color.web("#FFB300", 0.82), Color.web("#E53A20", 0.86), Color.web("#36B8C8", 0.72)];
    for (let petal = 0; petal < 12; petal++) {
      let angle = petal * Math.PI * 2.0 / 12.0;
      let next = angle + Math.PI * 2.0 / 12.0;
      g.setFill(glass[petal % glass.length]);
      g.fillPolygon([centerX + Math.cos(angle) * 82.0, centerX + Math.cos(angle) * 258.0, centerX + Math.cos(next) * 258.0, centerX + Math.cos(next) * 82.0], [centerY + Math.sin(angle) * 82.0, centerY + Math.sin(angle) * 258.0, centerY + Math.sin(next) * 258.0, centerY + Math.sin(next) * 82.0], 4);
    }
    g.setFill(Color.web("#FFC02E", 0.96));
    g.fillPolygon([centerX, centerX - 66, centerX - 22, centerX, centerX + 22, centerX + 66], [centerY - 150, centerY + 76, centerY + 36, centerY + 166, centerY + 36, centerY + 76], 6);
    g.setFill(Color.web("#F04422", 0.94));
    g.fillPolygon([centerX - 32, centerX - 238, centerX - 98, centerX - 18], [centerY - 34, centerY + 10, centerY + 104, centerY + 22], 4);
    g.fillPolygon([centerX + 32, centerX + 238, centerX + 98, centerX + 18], [centerY - 34, centerY + 10, centerY + 104, centerY + 22], 4);
    g.setFill(Color.web("#B9F4F3", 0.92));
    g.fillOval(centerX - 27, centerY - 95, 54, 64);
  }
  drawAshfallLava(g, lavaY, time, ambientFx) {
    g.setFill(new LinearGradient(0, lavaY, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#FF8A16")), new Stop(0.1, Color.web("#C93812")), new Stop(0.55, Color.web("#5B120E")), new Stop(1.0, Color.web("#1C070B"))));
    g.fillRect(0, lavaY, 6000, 3000 - lavaY);
    g.setStroke(Color.web("#FFD35A", 0.52));
    g.setLineWidth(7.0);
    this.renderRandom.setSeed(444227237);
    for (let row = 0; row < 13; row++) {
      let y = lavaY + 18.0 + row * 43.0;
      for (let segment = 0; segment < 11; segment++) {
        let x = segment * 580.0 + this.renderRandom.nextDouble() * 160.0;
        let width = 100.0 + this.renderRandom.nextDouble() * 260.0;
        let shift = ambientFx ? Math.sin(time * 0.8 + row + segment * 0.4) * 24.0 : 0.0;
        g.strokeLine(x + shift, y, Math.min(6000, x + width + shift), y + (segment % 3 - 1) * 5.0);
      }
    }
    g.setFill(Color.web("#12070A", 0.42));
    for (let i = 0; i < 17; i++) {
      let x = 110.0 + this.renderRandom.nextDouble() * (6000 - 220.0);
      let y = lavaY + 70.0 + this.renderRandom.nextDouble() * 440.0;
      let w = 80.0 + this.renderRandom.nextDouble() * 220.0;
      g.fillPolygon([x, x + w, x + w * 0.76, x + w * 0.18], [y, y + 7, y + 34, y + 27], 4);
    }
  }
  drawAshfallFoundations(g, lavaY) {
    g.setFill(new LinearGradient(0, Stage.ASHFALL_MAIN_Y, 0, lavaY + 420, false, 'NO_CYCLE', new Stop(0.0, Color.web("#331117")), new Stop(0.35, Color.web("#1D0B11")), new Stop(1.0, Color.web("#09070B"))));
    g.fillPolygon([Stage.ASHFALL_MAIN_X + 18, Stage.ASHFALL_MAIN_X + Stage.ASHFALL_MAIN_W - 18, Stage.ASHFALL_MAIN_X + Stage.ASHFALL_MAIN_W - 170, Stage.ASHFALL_MAIN_X + 3500, Stage.ASHFALL_MAIN_X + 2860, Stage.ASHFALL_MAIN_X + 2200, Stage.ASHFALL_MAIN_X + 1380, Stage.ASHFALL_MAIN_X + 310], [Stage.ASHFALL_MAIN_Y + 35, Stage.ASHFALL_MAIN_Y + 35, lavaY + 315, lavaY + 430, lavaY + 350, lavaY + 470, lavaY + 390, lavaY + 280], 8);
    g.setFill(Color.web("#0B090D"));
    for (let bay = 0; bay < 9; bay++) {
      let centerX = Stage.ASHFALL_MAIN_X + 280.0 + bay * 470.0;
      g.fillPolygon([centerX - 115, centerX + 115, centerX + 115, centerX, centerX - 115], [Stage.ASHFALL_MAIN_Y + 88, Stage.ASHFALL_MAIN_Y + 88, lavaY + 210, lavaY + 80, lavaY + 210], 5);
    }
    this.drawAshfallRecoveryChapel(g, Stage.ASHFALL_MAIN_X - 430, Stage.ASHFALL_MAIN_Y + 164, 520, lavaY + 470);
    this.drawAshfallRecoveryChapel(g, Stage.ASHFALL_MAIN_X + Stage.ASHFALL_MAIN_W - 90, Stage.ASHFALL_MAIN_Y + 164, 520, lavaY + 470);
  }
  drawAshfallRecoveryChapel(g, x, topY, width, bottomY) {
    g.setFill(Color.web("#1B0B10"));
    g.fillPolygon([x, x + width, x + width * 0.9, x + width * 0.7, x + width * 0.34, x + width * 0.12], [topY, topY, bottomY - 25, bottomY, bottomY - 18, bottomY - 80], 6);
    g.setStroke(Color.web("#8D4430", 0.52));
    g.setLineWidth(9.0);
    g.strokeLine(x + 35, topY + 18, x + width * 0.24, bottomY - 62);
    g.strokeLine(x + width - 35, topY + 18, x + width * 0.78, bottomY - 25);
  }
  drawAshfallPlatformSupports(g) {
    this.drawAshfallColumn(g, 1235, Stage.ASHFALL_MAIN_Y - 270, 170, Stage.ASHFALL_MAIN_Y + 10);
    this.drawAshfallColumn(g, 1665, Stage.ASHFALL_MAIN_Y - 270, 170, Stage.ASHFALL_MAIN_Y + 10);
    this.drawAshfallColumn(g, 4335, Stage.ASHFALL_MAIN_Y - 270, 170, Stage.ASHFALL_MAIN_Y + 10);
    this.drawAshfallColumn(g, 4765, Stage.ASHFALL_MAIN_Y - 270, 170, Stage.ASHFALL_MAIN_Y + 10);
    this.drawAshfallFlyingButtress(g, 2100, Stage.ASHFALL_MAIN_Y - 490, 1570, Stage.ASHFALL_MAIN_Y - 260, 150);
    this.drawAshfallFlyingButtress(g, 3900, Stage.ASHFALL_MAIN_Y - 490, 4430, Stage.ASHFALL_MAIN_Y - 260, 150);
    g.setFill(Color.web("#250D14"));
    g.fillPolygon([Stage.ASHFALL_ALTAR_X + 75, Stage.ASHFALL_ALTAR_X + Stage.ASHFALL_ALTAR_W - 75, Stage.ASHFALL_ALTAR_X + Stage.ASHFALL_ALTAR_W - 185, Stage.ASHFALL_ALTAR_X + 200], [Stage.ASHFALL_ALTAR_Y + 25, Stage.ASHFALL_ALTAR_Y + 25, Stage.ASHFALL_MAIN_Y + 12, Stage.ASHFALL_MAIN_Y + 12], 4);
    g.setStroke(Color.web("#A14B34", 0.48));
    g.setLineWidth(11.0);
    g.strokeLine(Stage.ASHFALL_ALTAR_X + 190, Stage.ASHFALL_ALTAR_Y + 54, Stage.ASHFALL_ALTAR_X + 300, Stage.ASHFALL_MAIN_Y);
    g.strokeLine(Stage.ASHFALL_ALTAR_X + Stage.ASHFALL_ALTAR_W - 190, Stage.ASHFALL_ALTAR_Y + 54, Stage.ASHFALL_ALTAR_X + Stage.ASHFALL_ALTAR_W - 300, Stage.ASHFALL_MAIN_Y);
    this.drawAshfallColumn(g, 2140, Stage.ASHFALL_MAIN_Y - 495, 130, Stage.ASHFALL_ALTAR_Y + 8);
    this.drawAshfallColumn(g, 3730, Stage.ASHFALL_MAIN_Y - 495, 130, Stage.ASHFALL_ALTAR_Y + 8);
    this.drawAshfallColumn(g, 2770, Stage.ASHFALL_MAIN_Y - 725, 120, Stage.ASHFALL_ALTAR_Y + 8);
    this.drawAshfallColumn(g, 3110, Stage.ASHFALL_MAIN_Y - 725, 120, Stage.ASHFALL_ALTAR_Y + 8);
    this.drawAshfallColumn(g, 2780, Stage.ASHFALL_MAIN_Y - 930, 130, Stage.ASHFALL_MAIN_Y - 710);
    this.drawAshfallColumn(g, 3090, Stage.ASHFALL_MAIN_Y - 930, 130, Stage.ASHFALL_MAIN_Y - 710);
  }
  drawAshfallColumn(g, x, y, width, bottomY) {
    g.setFill(Color.web("#241017"));
    g.fillPolygon([x, x + width, x + width * 0.84, x + width * 0.7, x + width * 0.28, x + width * 0.14], [y, y, bottomY - 22, bottomY, bottomY, bottomY - 22], 6);
    g.setStroke(Color.web("#7A392E", 0.6));
    g.setLineWidth(7.0);
    g.strokeLine(x + width * 0.28, y + 12, x + width * 0.33, bottomY - 12);
    g.strokeLine(x + width * 0.72, y + 12, x + width * 0.67, bottomY - 12);
  }
  drawAshfallFlyingButtress(g, topX, topY, footX, footY, width) {
    let dx = footX - topX;
    let dy = footY - topY;
    let length = Math.hypot(dx, dy);
    let nx = -dy / length * width * 0.5;
    let ny = dx / length * width * 0.5;
    g.setFill(Color.web("#211018"));
    g.fillPolygon([topX + nx, footX + nx, footX - nx, topX - nx], [topY + ny, footY + ny, footY - ny, topY - ny], 4);
    g.setStroke(Color.web("#80402F", 0.52));
    g.setLineWidth(8.0);
    g.strokeLine(topX, topY, footX, footY);
  }
  drawAshfallPlatform(g, p) {
    let altar = Math.abs(p.x - Stage.ASHFALL_ALTAR_X) < 1.0 && Math.abs(p.y - Stage.ASHFALL_ALTAR_Y) < 1.0;
    let main = Math.abs(p.x - Stage.ASHFALL_MAIN_X) < 1.0 && Math.abs(p.w - Stage.ASHFALL_MAIN_W) < 1.0;
    let bodyHeight = p.h + (main ? 24.0 : 16.0);
    let top = altar ? Color.web("#70201D") : Color.web("#37151A");
    let side = altar ? Color.web("#2B0C11") : Color.web("#170B10");
    let rim = altar ? Color.web("#F3A33C", 0.96) : Color.web("#A4553A", 0.9);
    g.setFill(side);
    g.fillPolygon([p.x, p.x + p.w, p.x + p.w - 16, p.x + p.w * 0.74, p.x + p.w * 0.48, p.x + 14], [p.y, p.y, p.y + bodyHeight, p.y + bodyHeight + (main ? 18 : 10), p.y + bodyHeight, p.y + bodyHeight - 3], 6);
    g.setFill(top);
    g.fillRect(p.x, p.y, p.w, Math.max(18.0, p.h * 0.58));
    g.setStroke(rim);
    g.setLineWidth(main ? 6.0 : 4.0);
    g.strokeLine(p.x, p.y, p.x + p.w, p.y);
    g.setStroke(Color.web("#613026", 0.72));
    g.setLineWidth(3.0);
    for (let brickX = p.x + 55.0; brickX < p.x + p.w - 25.0; brickX += 120.0) {
      g.strokeLine(brickX, p.y + p.h * 0.58, brickX + 18.0, p.y + bodyHeight - 3.0);
    }
    this.renderRandom.setSeed(Math.trunc((p.x * 17 + p.y * 31)));
    g.setStroke(Color.web("#FF6D00", 0.42));
    g.setLineWidth(2.2);
    let cracks = Math.max(2, Math.trunc(Math.min(10, p.w / 360.0)));
    for (let i = 0; i < cracks; i++) {
      let x = p.x + 40 + this.renderRandom.nextDouble() * Math.max(1.0, p.w - 80.0);
      let y = p.y + 10 + this.renderRandom.nextDouble() * Math.max(1.0, p.h * 0.42);
      g.strokeLine(x, y, x + (this.renderRandom.nextDouble() - 0.5) * 130.0, y + 8 + this.renderRandom.nextDouble() * 20.0);
    }
  }
  drawAshfallVent(g, vent, time, ambientFx) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.6 + 0.4 * Math.sin(time * 2.8 + vent.x * 0.014) : 0.74;
    g.setStroke(Color.web("#FFB23E", 0.56 + pulse * 0.3));
    g.setLineWidth(7.0);
    g.strokePolyline([vent.x + 24, centerX - 52, centerX, centerX + 58, vent.x + vent.w - 22], [vent.y + 8, vent.y - 8, vent.y + 13, vent.y - 7, vent.y + 8], 5);
    g.setFill(Color.web("#FF641E", 0.1 + pulse * 0.08));
    g.fillPolygon([centerX - vent.w * 0.24, centerX + vent.w * 0.24, centerX + vent.w * 0.11, centerX - vent.w * 0.1], [vent.y - 2, vent.y - 2, vent.y - 180, vent.y - 155], 4);
    g.setStroke(Color.web("#FFD06A", 0.28 + pulse * 0.22));
    g.setLineWidth(3.0);
    g.setLineDashes(18.0, 14.0);
    for (let stream = -2; stream <= 2; stream++) {
      let x = centerX + stream * vent.w * 0.09;
      let sway = ambientFx ? Math.sin(time * 1.7 + stream) * 18.0 : stream * 2.0;
      g.strokeLine(x, vent.y - 8, x + sway, vent.y - 138.0 - Math.abs(stream) * 14.0);
    }
    g.setLineDashes();
  }
  drawAshfallEmbers(g, time) {
    this.renderRandom.setSeed(3904775441);
    let verticalSpan = 2400 - 140.0;
    for (let i = 0; i < 120; i++) {
      let x = (this.renderRandom.nextDouble() * 6000 + time * (26.0 + i % 8)) % (6000 + 180.0) - 90.0;
      let rawY = this.renderRandom.nextDouble() * verticalSpan - time * (22.0 + i % 6);
      let y = 100.0 + ((rawY % verticalSpan) + verticalSpan) % verticalSpan;
      let drift = Math.sin(time * 0.9 + i) * 20.0;
      let size = 2.0 + this.renderRandom.nextDouble() * 5.0;
      g.setFill(Color.web(i % 9 === 0 ? "#8BE4E1" : "#FFB044", 0.42 + this.renderRandom.nextDouble() * 0.34));
      g.fillOval(x + drift, y, size, size * 1.5);
    }
  }
  drawAshfallEruptionColumns(g, ambientFx, time) {
    for (let i = 0; i < Stage.ASHFALL_GEYSER_CENTER_X.length; i++) {
      let phase = this.ashfallEruptionPhase(i);
      let centerX = Stage.ASHFALL_GEYSER_CENTER_X[i];
      let baseY = Stage.ASHFALL_GEYSER_BASE_Y[i];
      let halfW = Stage.ASHFALL_GEYSER_HALF_W[i];
      let height = Stage.ASHFALL_GEYSER_HEIGHT[i];
      if (this.ashfallEruptionWarning(phase)) {
        let charge = phase / Stage.ASHFALL_ERUPTION_WARNING_FRAMES;
        let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 8.0 + i * 1.7) : 0.55;
        let ringW = halfW * (1.25 + charge * 1.1 + pulse * 0.08);
        let ringH = 34.0 + charge * 28.0;
        g.setFill(Color.web("#FF3D00", 0.08 + charge * 0.13));
        g.fillRoundRect(centerX - halfW * 0.75, baseY - height * (0.32 + charge * 0.52), halfW * 1.5, height * (0.32 + charge * 0.52), halfW, halfW);
        g.setStroke(Color.web(charge > 0.72 ? "#FFF176" : "#FF7043", 0.32 + charge * 0.52));
        g.setLineWidth(4.0 + charge * 5.0);
        g.strokeOval(centerX - ringW, baseY - ringH * 0.5, ringW * 2.0, ringH);
        g.setStroke(Color.web("#4DD0E1", 0.18 + charge * 0.22));
        g.setLineWidth(2.0);
        g.strokeOval(centerX - ringW * 0.62, baseY - ringH * 0.36, ringW * 1.24, ringH * 0.72);
      } else { if (this.ashfallEruptionActive(phase)) {
        let active = (phase - Stage.ASHFALL_ERUPTION_WARNING_FRAMES) / Stage.ASHFALL_ERUPTION_ACTIVE_FRAMES;
        let bloom = Math.sin(Math.PI * clamp(active, 0.0, 1.0));
        let width = halfW * (1.45 + bloom * 0.35);
        let drawHeight = height * (0.82 + bloom * 0.18);
        g.setFill(Color.web("#FF3D00", 0.34));
        g.fillRoundRect(centerX - width, baseY - drawHeight, width * 2.0, drawHeight + 20.0, width, width);
        g.setFill(Color.web("#FFB300", 0.34));
        g.fillRoundRect(centerX - width * 0.55, baseY - drawHeight * 0.92, width * 1.1, drawHeight * 0.92, width, width);
        g.setFill(Color.web("#FFF59D", 0.3 + bloom * 0.16));
        g.fillRoundRect(centerX - width * 0.25, baseY - drawHeight * 0.78, width * 0.5, drawHeight * 0.72, width, width);
        g.setStroke(Color.web("#4DD0E1", 0.26));
        g.setLineWidth(5.0);
        g.strokeLine(centerX - width * 0.52, baseY - drawHeight * 0.86, centerX - width * 0.1, baseY - drawHeight * 0.18);
        g.strokeLine(centerX + width * 0.52, baseY - drawHeight * 0.86, centerX + width * 0.1, baseY - drawHeight * 0.18);
      } }
    }
  }
  drawFrostbiteFjordArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    let waterY = Stage.FROSTBITE_MAIN_Y + 138.0;
    g.save();
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#02081B")), new Stop(0.34, Color.web("#0A2443")), new Stop(0.66, Color.web("#18516A")), new Stop(1.0, Color.web("#477D88"))));
    g.fillRect(-400, -300, 6000 + 800, 3000 + 600);
    this.drawFrostbiteFjordAurora(g, time, ambientFx);
    this.drawFrostbiteFjordMoonAndStars(g, time, ambientFx);
    this.drawFrostbiteFjordWalls(g, waterY);
    g.setFill(new LinearGradient(0, waterY, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#0B3A52")), new Stop(0.24, Color.web("#05243B")), new Stop(1.0, Color.web("#010813"))));
    g.fillRect(0, waterY, 6000, 3000 - waterY);
    this.drawFrostbiteFjordWater(g, waterY, time, ambientFx);
    this.drawFrostbiteFjordShelfFoundations(g, waterY);
    this.drawFrostbiteFjordSupports(g);
    for (let platform of this.platforms) { this.drawFrostbiteFjordPlatform(g, platform); }
    this.drawFrostbiteSnowbanks(g);
    for (let vent of this.windVents) { this.drawFrostbiteFjordVent(g, vent, time, ambientFx); }
    this.drawFrostbiteFjordForeground(g, waterY, time, ambientFx);
    if (ambientFx) { this.drawFrostbiteFjordSnow(g, time); }
    g.restore();
  }
  drawFrostbiteFjordAurora(g, time, ambientFx) {
    let colors = [Color.web("#63FFD5", 0.18), Color.web("#69CFFF", 0.14), Color.web("#B990FF", 0.12)];
    for (let band = 0; band < colors.length; band++) {
      let segments = 18;
      let xs = Array((segments + 1) * 2).fill(0);
      let ys = Array((segments + 1) * 2).fill(0);
      for (let i = 0; i <= segments; i++) {
        let t = i / segments;
        let x = -260.0 + t * (6000 + 520.0);
        let wave = Math.sin(t * 8.2 + band * 1.7 + time * (0.2 + band * 0.04)) * 74.0;
        let top = 170.0 + band * 96.0 + wave;
        let curtain = 390.0 + 115.0 * Math.sin(t * 5.3 + band * 0.9 + time * 0.13);
        xs[i] = x;
        ys[i] = top;
        xs[xs.length - 1 - i] = x + 38.0;
        ys[ys.length - 1 - i] = top + curtain;
      }
      g.setFill(colors[band]);
      g.fillPolygon(xs, ys, xs.length);
    }
  }
  drawFrostbiteFjordMoonAndStars(g, time, ambientFx) {
    this.renderRandom.setSeed(4060445463);
    for (let i = 0; i < 150; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let y = 55.0 + this.renderRandom.nextDouble() * 960.0;
      let size = 1.3 + this.renderRandom.nextDouble() * 3.4;
      let pulse = ambientFx ? 0.72 + Math.sin(time * 1.2 + i * 0.83) * 0.28 : 0.82;
      g.setFill(Color.web(i % 12 === 0 ? "#CCFFF1" : "#D9F5FF", (0.2 + this.renderRandom.nextDouble() * 0.46) * pulse));
      g.fillOval(x, y, size, size);
    }
    let moonX = 4725.0;
    let moonY = 270.0;
    g.setFill(Color.web("#A9E8F4", 0.08));
    g.fillOval(moonX - 145, moonY - 145, 500, 500);
    g.setFill(Color.web("#DFFAFF", 0.18));
    g.fillOval(moonX - 82, moonY - 82, 374, 374);
    g.setFill(Color.web("#F4FCFF", 0.94));
    g.fillOval(moonX, moonY, 236, 236);
    g.setFill(Color.web("#B8D7E3", 0.28));
    g.fillOval(moonX + 48, moonY + 38, 64, 42);
    g.fillOval(moonX + 132, moonY + 112, 42, 30);
  }
  drawFrostbiteFjordWalls(g, waterY) {
    g.setFill(Color.web("#17364B", 0.86));
    g.fillPolygon([0, 0, 720, 1190, 1570, 1930, 2210, 0], [560, waterY, waterY, 2050, 1680, 1910, waterY, waterY], 8);
    g.fillPolygon([6000, 6000, 5280, 4810, 4430, 4070, 3790, 6000], [560, waterY, waterY, 2050, 1680, 1910, waterY, waterY], 8);
    g.setFill(Color.web("#214F63", 0.94));
    g.fillPolygon([0, 0, 410, 790, 1060, 1300, 1510, 920, 0], [930, waterY + 90, waterY + 90, 2140, 1810, 2050, waterY + 90, waterY + 90, waterY + 90], 9);
    g.fillPolygon([6000, 6000, 5590, 5210, 4940, 4700, 4490, 5080, 6000], [930, waterY + 90, waterY + 90, 2140, 1810, 2050, waterY + 90, waterY + 90, waterY + 90], 9);
    g.setFill(Color.web("#94D7E3", 0.26));
    g.fillPolygon([350, 690, 1020, 800, 520], [waterY + 45, 1930, waterY - 80, waterY + 70, waterY + 100], 5);
    g.fillPolygon([5650, 5310, 4980, 5200, 5480], [waterY + 45, 1930, waterY - 80, waterY + 70, waterY + 100], 5);
    g.setStroke(Color.web("#C6F4FF", 0.24));
    g.setLineWidth(10.0);
    g.strokePolyline([250, 690, 1030, 1310, 1510], [waterY + 20, 1945, 1810, 2050, waterY + 20], 5);
    g.strokePolyline([5750, 5310, 4970, 4690, 4490], [waterY + 20, 1945, 1810, 2050, waterY + 20], 5);
  }
  drawFrostbiteFjordWater(g, waterY, time, ambientFx) {
    g.setStroke(Color.web("#78D9EE", 0.28));
    g.setLineWidth(3.0);
    this.renderRandom.setSeed(4043996709);
    for (let row = 0; row < 15; row++) {
      let y = waterY + 22.0 + row * 43.0;
      for (let segment = 0; segment < 10; segment++) {
        let x = 80.0 + segment * 620.0 + this.renderRandom.nextDouble() * 170.0;
        let width = 110.0 + this.renderRandom.nextDouble() * 270.0;
        let shift = ambientFx ? Math.sin(time * 0.7 + row * 0.61 + segment) * 18.0 : 0.0;
        g.strokeLine(x + shift, y, Math.min(6000 - 45.0, x + width + shift), y + (segment % 3 - 1) * 4.0);
      }
    }
    g.setFill(Color.web("#CFF8FF", 0.12));
    for (let row = 0; row < 7; row++) {
      let y = waterY + 48.0 + row * 72.0;
      let width = 360.0 - row * 28.0;
      let x = 4835.0 + row * 18.0;
      g.fillRoundRect(x, y, width, 9.0, 9.0, 9.0);
    }
  }
  drawFrostbiteFjordShelfFoundations(g, waterY) {
    g.setFill(new LinearGradient(0, Stage.FROSTBITE_MAIN_Y, 0, waterY + 330, false, 'NO_CYCLE', new Stop(0.0, Color.web("#79D4E8")), new Stop(0.4, Color.web("#28718D")), new Stop(1.0, Color.web("#092C49"))));
    g.fillPolygon([Stage.FROSTBITE_MAIN_X + 25, Stage.FROSTBITE_MAIN_X + Stage.FROSTBITE_MAIN_W - 25, Stage.FROSTBITE_MAIN_X + Stage.FROSTBITE_MAIN_W - 210, Stage.FROSTBITE_MAIN_X + 2860, Stage.FROSTBITE_MAIN_X + 2360, Stage.FROSTBITE_MAIN_X + 1740, Stage.FROSTBITE_MAIN_X + 970, Stage.FROSTBITE_MAIN_X + 220], [Stage.FROSTBITE_MAIN_Y + 36, Stage.FROSTBITE_MAIN_Y + 36, waterY + 170, waterY + 250, waterY + 190, waterY + 310, waterY + 210, waterY + 145], 8);
    this.drawFrostbiteFjordFloe(g, Stage.FROSTBITE_MAIN_X - 500, Stage.FROSTBITE_MAIN_Y + 154, 610, waterY + 285);
    this.drawFrostbiteFjordFloe(g, Stage.FROSTBITE_MAIN_X + Stage.FROSTBITE_MAIN_W - 90, Stage.FROSTBITE_MAIN_Y + 140, 680, waterY + 270);
    g.setStroke(Color.web("#BCEFFF", 0.34));
    g.setLineWidth(4.0);
    for (let i = 0; i < 12; i++) {
      let x = Stage.FROSTBITE_MAIN_X + 220 + i * 275.0;
      g.strokeLine(x, Stage.FROSTBITE_MAIN_Y + 75, x + (i % 2 === 0 ? 85 : -70), waterY + 130 + i % 3 * 38);
    }
  }
  drawFrostbiteFjordFloe(g, x, topY, width, bottomY) {
    g.setFill(Color.web("#2B7893"));
    g.fillPolygon([x, x + width, x + width * 0.82, x + width * 0.58, x + width * 0.22], [topY, topY, bottomY - 18, bottomY, bottomY - 52], 5);
    g.setFill(Color.web("#9BE4F1", 0.42));
    g.fillPolygon([x + 24, x + width * 0.48, x + width * 0.22], [topY + 14, topY + 14, bottomY - 52], 3);
  }
  drawFrostbiteFjordSupports(g) {
    this.drawFrostbiteFjordIcefall(g, 1520, Stage.FROSTBITE_MAIN_Y - 260, 500, Stage.FROSTBITE_MAIN_Y + 20);
    this.drawFrostbiteFjordIcefall(g, 3980, Stage.FROSTBITE_MAIN_Y - 260, 500, Stage.FROSTBITE_MAIN_Y + 20);
    this.drawFrostbiteFjordIcefall(g, 2630, Stage.FROSTBITE_MAIN_Y - 440, 740, Stage.FROSTBITE_MAIN_Y + 30);
    this.drawFrostbiteFjordIcefall(g, 1840, Stage.FROSTBITE_MAIN_Y - 680, 260, Stage.FROSTBITE_MAIN_Y - 245);
    this.drawFrostbiteFjordIcefall(g, 3900, Stage.FROSTBITE_MAIN_Y - 680, 260, Stage.FROSTBITE_MAIN_Y - 245);
    this.drawFrostbiteFjordIcefall(g, 2820, Stage.FROSTBITE_MAIN_Y - 830, 360, Stage.FROSTBITE_MAIN_Y - 420);
  }
  drawFrostbiteFjordIcefall(g, x, y, width, bottomY) {
    g.setFill(Color.web("#17506D", 0.86));
    g.fillPolygon([x, x + width, x + width * 0.86, x + width * 0.58, x + width * 0.3, x + width * 0.1], [y, y, bottomY - 45, bottomY, bottomY - 20, bottomY - 82], 6);
    g.setFill(Color.web("#8CD9E9", 0.3));
    g.fillPolygon([x + width * 0.08, x + width * 0.38, x + width * 0.29], [y + 10, y + 10, bottomY - 30], 3);
    g.setStroke(Color.web("#D9F8FF", 0.26));
    g.setLineWidth(4.0);
    g.strokeLine(x + width * 0.72, y + 12, x + width * 0.58, bottomY - 18);
  }
  drawFrostbiteFjordPlatform(g, platform) {
    let main = Math.abs(platform.x - Stage.FROSTBITE_MAIN_X) < 2.0 && Math.abs(platform.w - Stage.FROSTBITE_MAIN_W) < 2.0;
    let bodyHeight = platform.h + (main ? 22.0 : 15.0);
    g.setFill(new LinearGradient(0, platform.y, 0, platform.y + bodyHeight, false, 'NO_CYCLE', new Stop(0.0, Color.web("#C8F4FA")), new Stop(0.26, Color.web("#70C9DF")), new Stop(1.0, Color.web("#1A5876"))));
    g.fillPolygon([platform.x, platform.x + platform.w, platform.x + platform.w - 18, platform.x + platform.w * 0.72, platform.x + platform.w * 0.46, platform.x + 16], [platform.y, platform.y, platform.y + bodyHeight, platform.y + bodyHeight + (main ? 20 : 10), platform.y + bodyHeight, platform.y + bodyHeight - 4], 6);
    g.setFill(Color.web("#F4FDFF"));
    g.fillPolygon([platform.x - 8, platform.x + platform.w + 7, platform.x + platform.w - 10, platform.x + platform.w * 0.66, platform.x + platform.w * 0.4, platform.x + 12], [platform.y - 11, platform.y - 11, platform.y + 7, platform.y + 3, platform.y + 9, platform.y + 5], 6);
    g.setStroke(Color.web("#D7FAFF", 0.92));
    g.setLineWidth(main ? 5.0 : 3.5);
    g.strokeLine(platform.x, platform.y, platform.x + platform.w, platform.y);
    this.renderRandom.setSeed(doubleBits(platform.x * 11.0 + platform.y * 5.0 + platform.w));
    g.setStroke(Color.web("#144C68", 0.48));
    g.setLineWidth(2.2);
    let cracks = clamp(Math.trunc(Math.round(platform.w / 240.0)), 1, main ? 15 : 5);
    for (let i = 0; i < cracks; i++) {
      let x = platform.x + 30.0 + this.renderRandom.nextDouble() * Math.max(20.0, platform.w - 60.0);
      let y = platform.y + 12.0 + this.renderRandom.nextDouble() * Math.max(10.0, platform.h * 0.45);
      let direction = this.renderRandom.nextBoolean() ? 1.0 : -1.0;
      g.strokeLine(x, y, x + direction * (24.0 + this.renderRandom.nextDouble() * 48.0), y + 18.0);
    }
    if (!main) {
      g.setFill(Color.web("#C7F2FA", 0.78));
      let icicles = clamp(Math.trunc(Math.round(platform.w / 150.0)), 2, 7);
      for (let i = 0; i < icicles; i++) {
        let x = platform.x + 24.0 + i * (platform.w - 48.0) / Math.max(1, icicles - 1);
        let height = 18.0 + (i * 23 % 34);
        g.fillPolygon([x - 8, x + 8, x], [platform.y + bodyHeight - 2, platform.y + bodyHeight - 2, platform.y + bodyHeight + height], 3);
      }
    }
  }
  drawFrostbiteFjordVent(g, vent, time, ambientFx) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.58 + 0.42 * Math.sin(time * 3.0 + vent.x * 0.013) : 0.72;
    g.setStroke(Color.web("#092E49", 0.86));
    g.setLineWidth(7.0);
    g.strokePolyline([vent.x + 32, centerX - 52, centerX, centerX + 62, vent.x + vent.w - 28], [vent.y + 10, vent.y - 6, vent.y + 14, vent.y - 8, vent.y + 8], 5);
    g.setStroke(Color.web("#E6FCFF", 0.34 + pulse * 0.32));
    g.setLineWidth(3.0);
    g.setLineDashes(20.0, 16.0);
    for (let stream = -2; stream <= 2; stream++) {
      let startX = centerX + stream * vent.w * 0.095;
      let sway = ambientFx ? Math.sin(time * 1.8 + stream) * 22.0 : stream * 3.0;
      g.strokeLine(startX, vent.y - 12, startX + sway, vent.y - 150.0 - Math.abs(stream) * 18.0);
    }
    g.setLineDashes();
    g.setFill(Color.web("#D8F8FF", 0.1 + pulse * 0.08));
    g.fillPolygon([centerX - vent.w * 0.22, centerX + vent.w * 0.22, centerX + vent.w * 0.1, centerX - vent.w * 0.08], [vent.y - 5, vent.y - 5, vent.y - 190, vent.y - 170], 4);
  }
  drawFrostbiteFjordForeground(g, waterY, time, ambientFx) {
    this.renderRandom.setSeed(4044250861);
    for (let i = 0; i < 13; i++) {
      let x = 90.0 + this.renderRandom.nextDouble() * (6000 - 180.0);
      let y = waterY + 120.0 + this.renderRandom.nextDouble() * 520.0;
      let width = 80.0 + this.renderRandom.nextDouble() * 220.0;
      let drift = ambientFx ? Math.sin(time * 0.24 + i * 0.91) * 18.0 : 0.0;
      g.setFill(Color.web("#6DB9CD", 0.2 + this.renderRandom.nextDouble() * 0.12));
      g.fillPolygon([x + drift, x + width + drift, x + width * 0.78 + drift, x + width * 0.18 + drift], [y, y + 5, y + 32, y + 25], 4);
      g.setStroke(Color.web("#C5F4FC", 0.25));
      g.setLineWidth(2.0);
      g.strokeLine(x + drift, y, x + width + drift, y + 5);
    }
  }
  drawFrostbiteFjordSnow(g, time) {
    this.renderRandom.setSeed(1510965009);
    g.setFill(Color.web("#FFFFFF", 0.58));
    for (let i = 0; i < 120; i++) {
      let x = (this.renderRandom.nextDouble() * 6000 + time * (20.0 + i % 6)) % (6000 + 180.0) - 90.0;
      let y = 90.0 + (this.renderRandom.nextDouble() * (3000 - 90.0) + time * (24.0 + i % 5)) % (3000 - 90.0);
      let drift = Math.sin(time * 0.65 + i) * 18.0;
      let size = 2.0 + this.renderRandom.nextDouble() * 4.8;
      g.fillOval(x + drift, y, size, size);
    }
  }
  drawLastIceShelfArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.save();
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#02061A")), new Stop(0.38, Color.web("#10284B")), new Stop(0.7, Color.web("#2C6A82")), new Stop(1.0, Color.web("#5D91A0"))));
    g.fillRect(-500, -300, 6000 + 1000, 3000 + 600);
    this.drawLastIceShelfAurora(g, time, ambientFx);
    this.drawLastIceShelfMoon(g, time, ambientFx);
    this.renderRandom.setSeed(484774369);
    for (let i = 0; i < 140; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let y = 60.0 + this.renderRandom.nextDouble() * (Stage.LAST_ICE_MAIN_Y - 640.0);
      let size = 1.5 + this.renderRandom.nextDouble() * 4.2;
      let pulse = ambientFx ? 0.7 + Math.sin(time * 1.1 + i * 0.79) * 0.3 : 0.84;
      g.setFill(Color.web(i % 13 === 0 ? "#E6FFF2" : "#D8F5FF", (0.18 + this.renderRandom.nextDouble() * 0.38) * pulse));
      g.fillOval(x, y, size, size);
    }
    this.drawLastIceShelfDistantCliffs(g);
    let waterY = Stage.LAST_ICE_MAIN_Y + 260;
    g.setFill(new LinearGradient(0, waterY, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#082B46", 0.98)), new Stop(0.28, Color.web("#03182B", 0.99)), new Stop(1.0, Color.web("#010713"))));
    g.fillRect(0, waterY, 6000, 3000 - waterY);
    this.drawLastIceShelfWater(g, waterY, time, ambientFx);
    this.drawLastIceShelfGlacierBase(g, waterY);
    this.drawLastIceShelfFortressSupports(g, waterY);
    for (let p of this.platforms) { this.drawLastIceShelfPlatform(g, p, time, ambientFx); }
    for (let vent of this.windVents) { this.drawLastIceShelfVent(g, vent, time, ambientFx); }
    this.drawLastIceShelfForeground(g, waterY, time, ambientFx);
    if (ambientFx) { this.drawLastIceShelfSnow(g, time); }
    g.restore();
  }
  drawLastIceShelfAurora(g, time, ambientFx) {
    let sway = ambientFx ? Math.sin(time * 0.2) * 85.0 : 0.0;
    let colors = [Color.web("#58F1D1", 0.16), Color.web("#7BB8FF", 0.14), Color.web("#B68CFF", 0.11)];
    for (let band = 0; band < colors.length; band++) {
      let offset = band * 155.0;
      g.setFill(colors[band]);
      g.beginPath();
      g.moveTo(-240, 340 + offset);
      g.bezierCurveTo(980 + sway, 30 + offset, 1720 - sway, 610 + offset, 2930, 245 + offset);
      g.bezierCurveTo(4070 + sway, -30 + offset, 5070 - sway, 610 + offset, 6000 + 260, 170 + offset);
      g.lineTo(6000 + 260, 350 + offset);
      g.bezierCurveTo(5060 - sway, 770 + offset, 4080 + sway, 170 + offset, 2930, 470 + offset);
      g.bezierCurveTo(1720 - sway, 810 + offset, 980 + sway, 260 + offset, -240, 570 + offset);
      g.closePath();
      g.fill();
    }
    g.setStroke(Color.web("#C9FFF2", 0.11));
    g.setLineWidth(7.0);
    g.beginPath();
    g.moveTo(-180, 470);
    g.bezierCurveTo(1080 + sway, 120, 1960 - sway, 710, 3050, 335);
    g.bezierCurveTo(4240 + sway, 30, 5120 - sway, 680, 6000 + 180, 275);
    g.stroke();
  }
  drawLastIceShelfMoon(g, time, ambientFx) {
    let moonX = 4830.0;
    let moonY = 300.0;
    let pulse = ambientFx ? 0.92 + Math.sin(time * 0.31) * 0.08 : 0.96;
    g.setFill(new RadialGradient(0, 0, moonX, moonY, 490.0, false, 'NO_CYCLE', new Stop(0.0, Color.web("#D9FAFF", 0.2 * pulse)), new Stop(0.48, Color.web("#74E2E1", 0.08 * pulse)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(moonX - 490, moonY - 490, 980, 980);
    g.setFill(Color.web("#E5FAFF", 0.9));
    g.fillOval(moonX - 150, moonY - 150, 300, 300);
    g.setFill(Color.web("#A8D7E2", 0.2));
    g.fillOval(moonX - 82, moonY - 55, 62, 42);
    g.fillOval(moonX + 28, moonY + 38, 76, 48);
  }
  drawLastIceShelfDistantCliffs(g) {
    let baseY = Stage.LAST_ICE_MAIN_Y + 300.0;
    let far = Color.web("#102D4A", 0.72);
    let near = Color.web("#1B4A64", 0.68);
    for (let layer = 0; layer < 2; layer++) {
      let color = layer === 0 ? far : near;
      let spacing = layer === 0 ? 760.0 : 980.0;
      let shift = layer === 0 ? -220.0 : 180.0;
      g.setFill(color);
      let count = Math.trunc(Math.ceil(6000 / spacing)) + 2;
      for (let i = -1; i < count; i++) {
        let x = shift + i * spacing;
        let height = (layer === 0 ? 610.0 : 450.0) + mod(i, 3) * 110.0;
        let width = spacing * 0.88;
        g.fillPolygon([x, x + width * 0.18, x + width * 0.42, x + width * 0.6, x + width, x + width * 0.82], [baseY, baseY - height * 0.54, baseY - height, baseY - height * 0.62, baseY, baseY + 20], 6);
        g.setFill(Color.web("#70C7D7", layer === 0 ? 0.08 : 0.11));
        g.fillPolygon([x + width * 0.18, x + width * 0.42, x + width * 0.34], [baseY - height * 0.54, baseY - height, baseY - 20], 3);
        g.setFill(color);
      }
    }
    g.setFill(Color.web("#06192C", 0.76));
    g.fillPolygon([0, 620, 1130, 1730, 2320, 3020, 3650, 4290, 4920, 5470, 6000], [baseY, baseY - 270, baseY - 80, baseY - 350, baseY - 120, baseY - 420, baseY - 150, baseY - 330, baseY - 100, baseY - 280, baseY], 11);
  }
  drawLastIceShelfWater(g, waterY, time, ambientFx) {
    g.setStroke(Color.web("#70CFE3", 0.2));
    g.setLineWidth(3.0);
    for (let row = 0; row < 20; row++) {
      let y = waterY + 28 + row * 58.0;
      let shift = ambientFx ? Math.sin(time * 0.72 + row * 0.67) * 38.0 : 0.0;
      for (let segment = 0; segment < 7; segment++) {
        let x = 55.0 + segment * 905.0 + (row % 2) * 110.0 + shift;
        let width = 330.0 + ((row + segment) % 3) * 90.0;
        g.strokeLine(x, y, Math.min(6000 - 45.0, x + width), y + 4.0);
      }
    }
    let moonX = 4830.0;
    g.setFill(Color.web("#BCEBF1", 0.045));
    g.fillPolygon([moonX - 120, moonX + 120, moonX + 420, moonX - 390], [waterY, waterY, 3000, 3000], 4);
    g.setStroke(Color.web("#D4FAFF", 0.15));
    g.setLineWidth(5.0);
    for (let i = 0; i < 15; i++) {
      let width = 70.0 + i * 25.0;
      let y = waterY + 45.0 + i * 72.0;
      let drift = ambientFx ? Math.sin(time * 0.64 + i) * 20.0 : 0.0;
      g.strokeLine(moonX - width + drift, y, moonX + width + drift, y);
    }
  }
  drawLastIceShelfGlacierBase(g, waterY) {
    g.setFill(new LinearGradient(0, Stage.LAST_ICE_MAIN_Y, 0, waterY + 160.0, false, 'NO_CYCLE', new Stop(0.0, Color.web("#8DE1EE")), new Stop(0.38, Color.web("#397E9A")), new Stop(1.0, Color.web("#123A5B"))));
    g.fillPolygon([520, 1000, 5000, 5840, 5680, 5170, 4670, 3760, 3000, 2230, 1350, 760], [Stage.LAST_ICE_MAIN_Y + 155, Stage.LAST_ICE_MAIN_Y + 52, Stage.LAST_ICE_MAIN_Y + 52, Stage.LAST_ICE_MAIN_Y + 155, waterY + 185, waterY + 215, waterY + 255, waterY + 335, waterY + 440, waterY + 340, waterY + 245, waterY + 200], 12);
    g.setFill(Color.web("#0E385A", 0.58));
    g.fillPolygon([760, 1350, 2230, 3000, 3760, 4670, 5170, 5680, 5310, 4410, 3640, 3000, 2270, 1430, 690], [waterY + 180, waterY + 230, waterY + 330, waterY + 430, waterY + 325, waterY + 240, waterY + 205, waterY + 180, waterY + 620, waterY + 820, waterY + 1020, waterY + 1180, waterY + 1000, waterY + 790, waterY + 590], 15);
    g.setFill(Color.web("#65BDD2", 0.28));
    g.fillPolygon([1000, 2230, 3000, 2270, 1430, 760], [Stage.LAST_ICE_MAIN_Y + 65, waterY + 330, waterY + 430, waterY + 1000, waterY + 790, waterY + 180], 6);
    g.setStroke(Color.web("#9AE7F1", 0.22));
    g.setLineWidth(7.0);
    g.strokeLine(1140, Stage.LAST_ICE_MAIN_Y + 100, 2270, waterY + 960);
    g.strokeLine(4860, Stage.LAST_ICE_MAIN_Y + 100, 3640, waterY + 990);
    g.strokeLine(3000, Stage.LAST_ICE_MAIN_Y + 120, 3000, waterY + 1120);
    g.setStroke(Color.web("#D8FAFF", 0.34));
    g.setLineWidth(10.0);
    g.strokeLine(500, waterY, 5860, waterY);
  }
  drawLastIceShelfFortressSupports(g, waterY) {
    for (let p of this.platforms) {
      if (p.y >= Stage.LAST_ICE_MAIN_Y - 40.0) { continue; }
      let melting = this.classicLastIceMeltPlatforms.includes(p);
      if (p.y <= Stage.LAST_ICE_MAIN_Y - 850.0) {
        this.drawLastIceShelfArchSupport(g, p, melting);
      } else {
        this.drawLastIceShelfCliffSupport(g, p, waterY, melting);
      }
    }
  }
  drawLastIceShelfCliffSupport(g, p, waterY, melting) {
    let centerX = p.x + p.w * 0.5;
    let bottomY = Stage.LAST_ICE_MAIN_Y + 84.0;
    let inset = Math.min(190.0, p.w * 0.22);
    let top = melting ? Color.web("#76CADD", 0.9) : Color.web("#72D6E5", 0.92);
    let bottom = melting ? Color.web("#244C71", 0.84) : Color.web("#1A5775", 0.88);
    g.setFill(new LinearGradient(0, p.y, 0, bottomY, false, 'NO_CYCLE', new Stop(0.0, top), new Stop(1.0, bottom)));
    g.fillPolygon([p.x + 22, p.x + p.w - 22, centerX + inset, centerX + inset * 0.3, centerX - inset * 0.38, centerX - inset], [p.y + p.h * 0.4, p.y + p.h * 0.4, bottomY - 45, bottomY, bottomY - 20, bottomY - 52], 6);
    g.setStroke(Color.web("#B6F3F7", melting ? 0.2 : 0.3));
    g.setLineWidth(5.0);
    g.strokeLine(p.x + p.w * 0.3, p.y + p.h, centerX - inset * 0.26, bottomY - 28);
    g.strokeLine(p.x + p.w * 0.7, p.y + p.h, centerX + inset * 0.22, bottomY - 18);
    if (Math.abs(centerX - 6000 * 0.5) < 100.0) {
      g.setFill(Color.web("#061A2D", 0.62));
      g.fillOval(centerX - 190, p.y + 175, 380, Math.max(220.0, bottomY - p.y - 245));
      g.setStroke(Color.web("#75D7E5", 0.22));
      g.setLineWidth(9.0);
      g.strokeArc(centerX - 190, p.y + 175, 380, Math.max(220.0, bottomY - p.y - 245), 0, 180, 'OPEN');
    }
  }
  drawLastIceShelfArchSupport(g, p, melting) {
    let centerX = p.x + p.w * 0.5;
    let west = centerX < 6000 * 0.5;
    let outerAnchorX = west ? 1600.0 : 4400.0;
    let innerAnchorX = west ? 2670.0 : 3330.0;
    let anchorY = Stage.LAST_ICE_MAIN_Y - 300.0;
    let ice = melting ? Color.web("#4E94B7", 0.8) : Color.web("#5AB7CE", 0.88);
    g.setFill(ice);
    g.fillPolygon([p.x + 30, p.x + p.w * 0.36, outerAnchorX - 70, outerAnchorX + 105], [p.y + p.h * 0.45, p.y + p.h * 0.45, anchorY, anchorY], 4);
    g.fillPolygon([p.x + p.w * 0.64, p.x + p.w - 30, innerAnchorX - 105, innerAnchorX + 70], [p.y + p.h * 0.45, p.y + p.h * 0.45, anchorY - 145, anchorY - 145], 4);
    g.setStroke(Color.web("#C6F8FA", melting ? 0.22 : 0.34));
    g.setLineWidth(6.0);
    g.strokeLine(p.x + p.w * 0.22, p.y + p.h, outerAnchorX + (west ? 30 : -30), anchorY);
    g.strokeLine(p.x + p.w * 0.78, p.y + p.h, innerAnchorX + (west ? -30 : 30), anchorY - 145);
  }
  drawLastIceShelfPlatform(g, p, time, ambientFx) {
    let main = Math.abs(p.x - Stage.LAST_ICE_MAIN_X) < 1.0 && Math.abs(p.w - Stage.LAST_ICE_MAIN_W) < 1.0;
    let melting = this.classicLastIceMeltPlatforms.includes(p);
    let side = melting ? Color.web("#245071") : Color.web("#165774");
    let faceTop = melting ? Color.web("#70C6D8") : Color.web("#7CE0EC");
    let faceBottom = melting ? Color.web("#397D9B") : Color.web("#3C91A9");
    let rim = melting ? Color.web("#D9F4FF") : Color.web("#EEFEFF");
    g.setFill(side);
    g.fillPolygon([p.x + 8, p.x + p.w - 8, p.x + p.w - 34, p.x + p.w * 0.56, p.x + p.w * 0.44, p.x + 34], [p.y + 18, p.y + 18, p.y + p.h + (main ? 58 : 34), p.y + p.h + (main ? 76 : 46), p.y + p.h + (main ? 68 : 42), p.y + p.h + (main ? 54 : 32)], 6);
    g.setFill(new LinearGradient(0, p.y, 0, p.y + p.h, false, 'NO_CYCLE', new Stop(0.0, faceTop), new Stop(1.0, faceBottom)));
    g.fillRoundRect(p.x, p.y, p.w, p.h, 18, 18);
    g.setFill(Color.web("#F5FEFF", melting ? 0.82 : 0.94));
    g.fillRoundRect(p.x + 9, p.y - 12, p.w - 18, Math.max(20.0, p.h * 0.34), 14, 14);
    g.setFill(Color.web("#B9EEF5", 0.52));
    g.fillRoundRect(p.x + 22, p.y + p.h * 0.33, Math.max(20.0, p.w - 44), Math.max(10.0, p.h * 0.22), 10, 10);
    g.setStroke(rim.deriveColor(0, 1, 1, 0.88));
    g.setLineWidth(main ? 5.5 : 4.2);
    g.strokeRoundRect(p.x + 2.5, p.y + 2.5, p.w - 5, p.h - 5, 16, 16);
    this.renderRandom.setSeed(doubleBits(p.x * 13.0 + p.y * 23.0 + p.w * 5.0));
    g.setStroke(Color.web(melting ? "#4D5E9A" : "#17617B", melting ? 0.62 : 0.46));
    g.setLineWidth(melting ? 3.6 : 2.6);
    let cracks = Math.max(2, Math.min(14, Math.trunc((p.w / 230.0))));
    for (let i = 0; i < cracks; i++) {
      let x = p.x + 30 + this.renderRandom.nextDouble() * Math.max(1.0, p.w - 60);
      let y = p.y + 11 + this.renderRandom.nextDouble() * Math.max(8.0, p.h * 0.42);
      let direction = this.renderRandom.nextBoolean() ? 1.0 : -1.0;
      g.strokeLine(x, y, x + direction * 28, y + 20);
      g.strokeLine(x + direction * 28, y + 20, x + direction * 12, y + Math.min(p.h - 4, 42));
    }
    if (melting) {
      let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.3 + p.x * 0.01) : 0.58;
      g.setFill(Color.web("#C8F7FF", 0.55 + pulse * 0.22));
      let drips = Math.max(3, Math.min(8, Math.trunc((p.w / 120.0))));
      for (let i = 0; i < drips; i++) {
        let x = p.x + (i + 0.55) * p.w / drips;
        let length = 30.0 + (i % 3) * 24.0 + pulse * 12.0;
        g.fillPolygon([x - 8, x + 8, x], [p.y + p.h + 18, p.y + p.h + 18, p.y + p.h + 18 + length], 3);
      }
    }
  }
  drawLastIceShelfVent(g, vent, time, ambientFx) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 2.1 + vent.x * 0.011) : 0.58;
    g.setFill(Color.web("#A5F4FF", 0.06 + pulse * 0.07));
    g.fillPolygon([centerX - 95, centerX - 34, centerX, centerX + 34, centerX + 95], [vent.y + 30, vent.y - 145, vent.y - 245, vent.y - 145, vent.y + 30], 5);
    g.setStroke(Color.web("#D9FFFF", 0.28 + pulse * 0.24));
    g.setLineWidth(5.0);
    g.strokeLine(centerX - 88, vent.y + 8, centerX - 28, vent.y - 12);
    g.strokeLine(centerX - 28, vent.y - 12, centerX + 10, vent.y + 13);
    g.strokeLine(centerX + 10, vent.y + 13, centerX + 78, vent.y - 7);
    for (let ring = 0; ring < 3; ring++) {
      let width = 100.0 + ring * 66.0 + pulse * 10.0;
      g.strokeArc(centerX - width * 0.5, vent.y - 68 - ring * 74.0, width, 50.0 + ring * 13.0, 18, 144, 'OPEN');
    }
  }
  drawLastIceShelfForeground(g, waterY, time, ambientFx) {
    g.setFill(Color.web("#0B2841", 0.88));
    for (let i = -1; i < 12; i++) {
      let x = i * 620.0 + (i % 2) * 80.0;
      let drift = ambientFx ? Math.sin(time * 0.37 + i) * 18.0 : 0.0;
      let y = waterY + 620.0 + (i % 3) * 95.0;
      g.fillPolygon([x + drift, x + 120 + drift, x + 250 + drift, x + 430 + drift, x + 570 + drift], [y + 45, y - 26, y + 8, y - 42, y + 54], 5);
    }
    g.setStroke(Color.web("#80DDE8", 0.12));
    g.setLineWidth(4.0);
    for (let i = 0; i < 9; i++) {
      let y = waterY + 540.0 + i * 86.0;
      g.strokeLine(60 + (i % 2) * 140, y, 6000 - 60 - (i % 3) * 120, y + 4);
    }
  }
  drawLastIceShelfSnow(g, time) {
    this.renderRandom.setSeed(1510939877);
    for (let i = 0; i < 105; i++) {
      let baseX = this.renderRandom.nextDouble() * (6000 + 360.0) - 180.0;
      let speed = 28.0 + this.renderRandom.nextDouble() * 42.0;
      let x = baseX + Math.sin(time * 0.52 + i) * 34.0;
      let y = 35.0 + (this.renderRandom.nextDouble() * 3000 + time * speed + i * 29.0) % Math.max(1.0, 3000 - 35.0);
      let size = 2.0 + this.renderRandom.nextDouble() * 4.6;
      g.setFill(Color.web("#F1FDFF", 0.3 + this.renderRandom.nextDouble() * 0.42));
      g.fillOval(x, y, size, size);
    }
  }
  drawStillwaterMarshArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.save();
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#020813")), new Stop(0.4, Color.web("#0B2830")), new Stop(0.72, Color.web("#17473F")), new Stop(1.0, Color.web("#102E2B"))));
    g.fillRect(-500, -300, 6000 + 1000, 3000 + 600);
    this.drawStillwaterMoon(g, time, ambientFx);
    this.renderRandom.setSeed(1460734590);
    for (let i = 0; i < 125; i++) {
      let x = this.renderRandom.nextDouble() * 6000;
      let y = 55.0 + this.renderRandom.nextDouble() * (Stage.STILLWATER_MAIN_Y - 720.0);
      let size = 1.5 + this.renderRandom.nextDouble() * 4.0;
      let pulse = ambientFx ? 0.65 + 0.35 * Math.sin(time * 1.3 + i * 1.17) : 0.82;
      g.setFill(Color.web(i % 11 === 0 ? "#DDF6B6" : "#B9E7E0", (0.18 + this.renderRandom.nextDouble() * 0.42) * pulse));
      g.fillOval(x, y, size, size);
    }
    let distantBase = Stage.STILLWATER_MAIN_Y + 260.0;
    for (let i = 0; i < 11; i++) {
      let x = -220 + i * 640.0;
      let height = 820.0 + (i % 4) * 125.0;
      this.drawStillwaterCypress(g, x, distantBase, height, 420.0, Color.web("#06191E", 0.88), Color.web("#0B2525", 0.86), false);
    }
    for (let i = 0; i < 7; i++) {
      let x = -320 + i * 1050.0;
      let height = 1050.0 + (i % 3) * 145.0;
      this.drawStillwaterCypress(g, x, distantBase + 60.0, height, 610.0, Color.web("#082027", 0.78), Color.web("#10332E", 0.76), true);
    }
    let waterY = Stage.STILLWATER_MAIN_Y + 230.0;
    this.drawStillwaterRuinedShrine(g, waterY);
    g.setFill(new LinearGradient(0, waterY, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#0B3E42", 0.97)), new Stop(0.34, Color.web("#06282F", 0.98)), new Stop(1.0, Color.web("#020D17"))));
    g.fillRect(0, waterY, 6000, 3000 - waterY);
    this.drawStillwaterMoonReflection(g, waterY, time, ambientFx);
    this.drawStillwaterRipples(g, waterY, time, ambientFx);
    this.drawStillwaterRootWeb(g, waterY);
    this.drawStillwaterForegroundTrees(g, waterY);
    for (let platform of this.platforms) { this.drawStillwaterPlatform(g, platform); }
    for (let vent of this.windVents) { this.drawStillwaterMarshGas(g, vent, time, ambientFx); }
    this.drawStillwaterWaterPlants(g, waterY);
    this.drawStillwaterFog(g, waterY, time, ambientFx);
    this.drawStillwaterFireflies(g, time, ambientFx);
    g.restore();
  }
  drawStillwaterMoon(g, time, ambientFx) {
    let moonX = 4820.0;
    let moonY = 300.0;
    let pulse = ambientFx ? 0.92 + Math.sin(time * 0.38) * 0.08 : 0.96;
    g.setFill(new RadialGradient(0, 0, moonX, moonY, 500.0, false, 'NO_CYCLE', new Stop(0.0, Color.web("#EAF5D2", 0.22 * pulse)), new Stop(0.48, Color.web("#B6E5C6", 0.08 * pulse)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(moonX - 500, moonY - 500, 1000, 1000);
    g.setFill(Color.web("#EDF5D3", 0.92));
    g.fillOval(moonX - 168, moonY - 168, 336, 336);
    g.setFill(Color.web("#AFCDB8", 0.18));
    g.fillOval(moonX - 92, moonY - 74, 72, 48);
    g.fillOval(moonX + 32, moonY + 38, 82, 56);
    g.fillOval(moonX - 118, moonY + 52, 54, 34);
    let cloudShift = ambientFx ? Math.sin(time * 0.12) * 85.0 : 0.0;
    g.setFill(Color.web("#17373B", 0.58));
    g.fillOval(4280 + cloudShift, 250, 500, 105);
    g.fillOval(4650 + cloudShift, 220, 580, 125);
    g.fillOval(5040 + cloudShift, 280, 430, 90);
  }
  drawStillwaterCypress(g, x, baseY, height, crownWidth, trunk, foliage, moss) {
    let centerX = x + crownWidth * 0.5;
    let topY = baseY - height;
    let trunkWidth = Math.max(58.0, crownWidth * 0.16);
    g.setFill(trunk);
    g.fillPolygon([centerX - trunkWidth * 0.45, centerX + trunkWidth * 0.42, centerX + trunkWidth * 0.78, centerX + trunkWidth * 1.22, centerX - trunkWidth * 1.12, centerX - trunkWidth * 0.68], [topY + height * 0.18, topY + height * 0.18, baseY - 70, baseY, baseY, baseY - 70], 6);
    g.setFill(foliage);
    g.fillOval(x, topY, crownWidth, height * 0.22);
    g.fillOval(x + crownWidth * 0.1, topY - height * 0.07, crownWidth * 0.72, height * 0.2);
    g.fillOval(x + crownWidth * 0.25, topY + height * 0.07, crownWidth * 0.7, height * 0.18);
    if (moss) {
      g.setStroke(Color.web("#4D7F65", 0.26));
      g.setLineWidth(8.0);
      for (let i = 0; i < 5; i++) {
        let mx = x + crownWidth * (0.18 + i * 0.15);
        let length = 95.0 + (i % 3) * 65.0;
        g.strokeLine(mx, topY + height * 0.13, mx + 14, topY + height * 0.13 + length);
      }
    }
  }
  drawStillwaterRuinedShrine(g, waterY) {
    let stone = Color.web("#172F31", 0.86);
    let stoneLight = Color.web("#35544B", 0.58);
    let centerX = 6000 * 0.5;
    let baseY = Stage.STILLWATER_MAIN_Y + 28.0;
    g.setFill(stone);
    g.fillRect(centerX - 540, baseY - 850, 150, 880);
    g.fillRect(centerX + 390, baseY - 850, 150, 880);
    g.fillRect(centerX - 620, baseY - 920, 340, 105);
    g.fillRect(centerX + 280, baseY - 920, 340, 105);
    g.setStroke(stone);
    g.setLineWidth(125.0);
    g.strokeArc(centerX - 470, baseY - 1125, 940, 760, 0, 180, 'OPEN');
    g.setStroke(stoneLight);
    g.setLineWidth(15.0);
    g.strokeArc(centerX - 430, baseY - 1085, 860, 690, 0, 180, 'OPEN');
    g.setFill(Color.web("#89C49A", 0.18));
    g.fillPolygon([centerX - 575, centerX - 390, centerX - 270, centerX + 110, centerX + 300, centerX + 565], [baseY - 915, baseY - 940, baseY - 895, baseY - 930, baseY - 900, baseY - 930], 6);
    g.setFill(Color.web("#122B2D", 0.74));
    for (let i = 0; i < 4; i++) {
      let width = 1420.0 - i * 210.0;
      g.fillRect(centerX - width * 0.5, baseY + 80 + i * 58, width, 32);
    }
    g.setFill(Color.web("#79CBB0", 0.08));
    g.fillRect(centerX - 780, waterY - 12, 1560, 24);
  }
  drawStillwaterMoonReflection(g, waterY, time, ambientFx) {
    let centerX = 4820.0;
    g.setFill(Color.web("#DDF1C4", 0.08));
    g.fillPolygon([centerX - 155, centerX + 155, centerX + 470, centerX - 430], [waterY, waterY, 3000, 3000], 4);
    g.setStroke(Color.web("#DDF1C4", 0.2));
    g.setLineWidth(5.0);
    for (let i = 0; i < 18; i++) {
      let width = 75.0 + i * 24.0;
      let shift = ambientFx ? Math.sin(time * 0.7 + i * 0.63) * 22.0 : 0.0;
      let y = waterY + 35.0 + i * 68.0;
      g.strokeLine(centerX - width + shift, y, centerX + width + shift, y);
    }
  }
  drawStillwaterRipples(g, waterY, time, ambientFx) {
    g.setStroke(Color.web("#79D6C4", 0.17));
    g.setLineWidth(3.0);
    for (let row = 0; row < 22; row++) {
      let shift = ambientFx ? Math.sin(time * 0.62 + row * 0.61) * 42.0 : 0.0;
      let y = waterY + 28 + row * 52.0;
      for (let segment = 0; segment < 7; segment++) {
        let x = 80 + segment * 890.0 + (row % 2) * 90.0 + shift;
        let width = 300.0 + ((row + segment) % 3) * 95.0;
        g.strokeLine(x, y, Math.min(6000 - 60, x + width), y + 3.0);
      }
    }
  }
  drawStillwaterRootWeb(g, waterY) {
    g.setLineCap('ROUND');
    g.setStroke(Color.web("#171411"));
    g.setLineWidth(190.0);
    g.beginPath();
    g.moveTo(420, Stage.STILLWATER_MAIN_Y + 260);
    g.bezierCurveTo(1280, Stage.STILLWATER_MAIN_Y + 110, 1840, waterY + 270, 2520, waterY + 400);
    g.bezierCurveTo(3020, waterY + 510, 3520, waterY + 510, 4060, waterY + 385);
    g.bezierCurveTo(4720, waterY + 225, 5160, Stage.STILLWATER_MAIN_Y + 125, 5580, Stage.STILLWATER_MAIN_Y + 255);
    g.stroke();
    g.setStroke(Color.web("#493324"));
    g.setLineWidth(52.0);
    g.strokeLine(900, Stage.STILLWATER_MAIN_Y + 104, 5100, Stage.STILLWATER_MAIN_Y + 104);
    this.drawStillwaterRootBranch(g, 1040, Stage.STILLWATER_MAIN_Y + 85, 510, waterY + 590, -430);
    this.drawStillwaterRootBranch(g, 1620, Stage.STILLWATER_MAIN_Y + 85, 1150, waterY + 780, -160);
    this.drawStillwaterRootBranch(g, 2500, Stage.STILLWATER_MAIN_Y + 100, 2200, waterY + 860, 80);
    this.drawStillwaterRootBranch(g, 3500, Stage.STILLWATER_MAIN_Y + 100, 3770, waterY + 860, -80);
    this.drawStillwaterRootBranch(g, 4380, Stage.STILLWATER_MAIN_Y + 85, 4860, waterY + 780, 160);
    this.drawStillwaterRootBranch(g, 4970, Stage.STILLWATER_MAIN_Y + 85, 5480, waterY + 590, 430);
  }
  drawStillwaterRootBranch(g, startX, startY, endX, endY, curve) {
    g.setStroke(Color.web("#201814"));
    g.setLineWidth(86.0);
    g.beginPath();
    g.moveTo(startX, startY);
    g.bezierCurveTo(startX + curve, startY + 180, endX - curve * 0.35, endY - 250, endX, endY);
    g.stroke();
    g.setStroke(Color.web("#5A3D29", 0.5));
    g.setLineWidth(15.0);
    g.beginPath();
    g.moveTo(startX, startY);
    g.bezierCurveTo(startX + curve, startY + 180, endX - curve * 0.35, endY - 250, endX, endY);
    g.stroke();
  }
  drawStillwaterForegroundTrees(g, waterY) {
    this.drawStillwaterForegroundCypress(g, 2160, waterY + 620, Stage.STILLWATER_MAIN_Y - 850, -1.0);
    this.drawStillwaterForegroundCypress(g, 3840, waterY + 620, Stage.STILLWATER_MAIN_Y - 850, 1.0);
  }
  drawStillwaterForegroundCypress(g, centerX, baseY, topY, direction) {
    g.setFill(Color.web("#231A16"));
    g.fillPolygon([centerX - 105, centerX + 95, centerX + 150, centerX + 280, centerX - 260, centerX - 145], [topY + 24, topY + 24, baseY - 120, baseY, baseY, baseY - 125], 6);
    g.setStroke(Color.web("#6C4930", 0.62));
    g.setLineWidth(18.0);
    g.strokeLine(centerX - 20, topY + 70, centerX + direction * 32, baseY - 85);
    g.setStroke(Color.web("#241A15"));
    g.setLineWidth(110.0);
    g.beginPath();
    g.moveTo(centerX, topY + 250);
    g.bezierCurveTo(centerX - direction * 190, topY + 180, centerX - direction * 360, Stage.STILLWATER_MAIN_Y - 300, centerX - direction * 610, Stage.STILLWATER_MAIN_Y - 300);
    g.stroke();
    g.setStroke(Color.web("#51745A", 0.34));
    g.setLineWidth(20.0);
    g.strokeLine(centerX - 44, topY + 42, centerX - 44, topY + 350);
  }
  drawStillwaterPlatform(g, platform) {
    let mainRoot = Math.abs(platform.x - Stage.STILLWATER_MAIN_X) < 1.0 && Math.abs(platform.w - Stage.STILLWATER_MAIN_W) < 1.0;
    let shrineStone = platform.y <= Stage.STILLWATER_MAIN_Y - 610.0;
    if (shrineStone) {
      this.drawStillwaterStonePlatform(g, platform);
    } else {
      this.drawStillwaterRootPlatform(g, platform, mainRoot);
    }
  }
  drawStillwaterRootPlatform(g, platform, mainRoot) {
    let taper = Math.min(80.0, platform.w * 0.1);
    g.setFill(Color.web("#171310"));
    g.fillPolygon([platform.x + taper, platform.x + platform.w - taper, platform.x + platform.w, platform.x + platform.w - taper * 0.25, platform.x + taper * 0.25, platform.x], [platform.y - 8, platform.y - 8, platform.y + platform.h * 0.44, platform.y + platform.h + (mainRoot ? 58 : 34), platform.y + platform.h + (mainRoot ? 58 : 34), platform.y + platform.h * 0.44], 6);
    g.setFill(new LinearGradient(0, platform.y, 0, platform.y + platform.h, false, 'NO_CYCLE', new Stop(0.0, Color.web("#684A30")), new Stop(0.42, Color.web("#3B2B20")), new Stop(1.0, Color.web("#211814"))));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 32, 32);
    g.setStroke(Color.web("#8B6540", 0.68));
    g.setLineWidth(6.0);
    g.strokeRoundRect(platform.x + 3, platform.y + 3, platform.w - 6, platform.h - 6, 30, 30);
    g.setFill(Color.web("#47745A"));
    g.fillRoundRect(platform.x + 12, platform.y - 2, Math.max(0.0, platform.w - 24), 24, 18, 18);
    g.setFill(Color.web("#83A86C", 0.58));
    for (let i = 0; i < Math.max(2, Math.trunc((platform.w / 330.0))); i++) {
      let x = platform.x + 45 + i * (platform.w - 90) / Math.max(1, Math.max(2, Math.trunc((platform.w / 330.0))) - 1);
      g.fillOval(x - 26, platform.y - 7, 52, 18);
    }
  }
  drawStillwaterStonePlatform(g, platform) {
    g.setFill(Color.web("#101E1E"));
    g.fillPolygon([platform.x + 18, platform.x + platform.w - 18, platform.x + platform.w - 50, platform.x + platform.w * 0.58, platform.x + platform.w * 0.45, platform.x + 45], [platform.y + 18, platform.y + 18, platform.y + platform.h + 45, platform.y + platform.h + 64, platform.y + platform.h + 52, platform.y + platform.h + 42], 6);
    g.setFill(new LinearGradient(0, platform.y, 0, platform.y + platform.h, false, 'NO_CYCLE', new Stop(0.0, Color.web("#607069")), new Stop(0.42, Color.web("#3C4C48")), new Stop(1.0, Color.web("#1F302F"))));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 18, 18);
    g.setStroke(Color.web("#91A79A", 0.66));
    g.setLineWidth(5.0);
    g.strokeRoundRect(platform.x + 3, platform.y + 3, platform.w - 6, platform.h - 6, 16, 16);
    g.setFill(Color.web("#588165", 0.86));
    g.fillRoundRect(platform.x + 10, platform.y - 3, platform.w - 20, 20, 14, 14);
    this.renderRandom.setSeed(doubleBits(platform.x * 19.0 + platform.y * 11.0));
    g.setStroke(Color.web("#172524", 0.68));
    g.setLineWidth(2.5);
    let cracks = Math.max(2, Math.trunc((platform.w / 220.0)));
    for (let i = 0; i < cracks; i++) {
      let x = platform.x + 30 + this.renderRandom.nextDouble() * Math.max(1, platform.w - 60);
      g.strokeLine(x, platform.y + 14, x - 14, platform.y + platform.h * 0.7);
      g.strokeLine(x - 14, platform.y + platform.h * 0.7, x + 11, platform.y + platform.h - 5);
    }
  }
  drawStillwaterMarshGas(g, vent, time, ambientFx) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.75 + vent.x * 0.013) : 0.58;
    g.setFill(Color.web("#72E2C4", 0.05 + pulse * 0.06));
    g.fillOval(centerX - 105, vent.y - 250, 210, 320);
    g.setStroke(Color.web("#A4F1D5", 0.25 + pulse * 0.18));
    g.setLineWidth(4.0);
    for (let ring = 0; ring < 3; ring++) {
      let width = 100.0 + ring * 64.0;
      g.strokeArc(centerX - width * 0.5, vent.y - 55 - ring * 76.0, width, 52.0 + ring * 12.0, 18, 144, 'OPEN');
    }
    g.setFill(Color.web("#B9F5D1", 0.34));
    for (let i = 0; i < 5; i++) {
      let drift = ambientFx ? Math.sin(time * 1.2 + i) * 16.0 : 0.0;
      g.fillOval(centerX - 34 + i * 17 + drift, vent.y - 42 - i * 38, 10 + i * 2.0, 10 + i * 2.0);
    }
  }
  drawStillwaterWaterPlants(g, waterY) {
    g.setFill(Color.web("#183E35", 0.94));
    for (let i = 0; i < 16; i++) {
      let x = 90 + i * 390.0;
      let y = waterY + 85 + (i % 4) * 170.0;
      g.fillOval(x, y, 120 + (i % 3) * 26.0, 30 + (i % 2) * 8.0);
      if (i % 3 === 0) {
        g.setFill(Color.web("#7FAD78", 0.4));
        g.fillOval(x + 54, y - 5, 24, 14);
        g.setFill(Color.web("#183E35", 0.94));
      }
    }
    g.setStroke(Color.web("#315B43", 0.72));
    g.setLineWidth(12.0);
    for (let i = 0; i < 18; i++) {
      let x = 45 + i * 360.0;
      let base = 3000 + 30.0;
      let height = 130.0 + (i % 5) * 38.0;
      g.strokeLine(x, base, x - 24 + (i % 3) * 20, base - height);
    }
  }
  drawStillwaterFog(g, waterY, time, ambientFx) {
    g.setStroke(Color.web("#A3D8C4", ambientFx ? 0.13 : 0.1));
    g.setLineCap('ROUND');
    for (let fog = 0; fog < 6; fog++) {
      let x = -650 + fog * 1320.0 + (ambientFx ? Math.sin(time * 0.16 + fog) * 135.0 : 0.0);
      let y = waterY - 42 - fog * 16.0;
      g.setLineWidth(70.0 - fog * 5.0);
      g.strokeLine(x, y, x + 1080, y - 22.0);
    }
  }
  drawStillwaterFireflies(g, time, ambientFx) {
    this.renderRandom.setSeed(4054774046);
    for (let i = 0; i < 78; i++) {
      let x = 260.0 + this.renderRandom.nextDouble() * (6000 - 520.0);
      let y = 480.0 + this.renderRandom.nextDouble() * (Stage.STILLWATER_MAIN_Y - 420.0);
      let drift = ambientFx ? Math.sin(time * 0.72 + i * 1.31) * 24.0 : 0.0;
      let glow = ambientFx ? 0.58 + 0.42 * Math.sin(time * 1.85 + i * 0.77) : 0.78;
      g.setFill(Color.web("#E7F58A", 0.08 + glow * 0.1));
      g.fillOval(x - 18 + drift, y - 18, 36, 36);
      g.setFill(Color.web("#F3FFAA", 0.45 + glow * 0.42));
      g.fillOval(x - 3 + drift, y - 3, 6, 6);
    }
  }
  drawFrostbiteSnowbanks(g) {
    for (let bank of this.frostbiteSnowbanks) {
      if (bank.health <= 0) {
        continue;
      }
      let ratio = clamp(bank.health / bank.maxHealth, 0.0, 1.0);
      let slump = (1.0 - ratio) * bank.h * 0.2;
      let snow = bank.damageFlash > 0 ? Color.web("#FFF59D") : Color.web("#F8FDFF");
      g.setFill(Color.web("#082339", 0.22));
      g.fillOval(bank.x + 8, bank.y + bank.h - 12, bank.w - 16, 28);
      g.setFill(snow);
      g.fillOval(bank.x, bank.y + 12 + slump, bank.w * 0.58, bank.h * 0.86);
      g.fillOval(bank.x + bank.w * 0.3, bank.y + slump, bank.w * 0.55, bank.h * 0.96);
      g.fillOval(bank.x + bank.w * 0.62, bank.y + 18 + slump, bank.w * 0.38, bank.h * 0.72);
      g.setFill(Color.web("#B3E5FC", 0.58));
      g.fillOval(bank.x + bank.w * 0.08, bank.y + bank.h * 0.52 + slump, bank.w * 0.46, bank.h * 0.22);
      g.fillOval(bank.x + bank.w * 0.52, bank.y + bank.h * 0.48 + slump, bank.w * 0.32, bank.h * 0.18);
      g.setStroke(bank.damageFlash > 0 ? Color.web("#FFFDE7") : Color.web("#D7F7FF", 0.88));
      g.setLineWidth(2.6);
      g.strokeOval(bank.x + bank.w * 0.27, bank.y + slump, bank.w * 0.58, bank.h * 0.92);
    }
  }
  parallaxAdjustedWorldX(worldX, movementFactor) {
    return worldX + this.camX * (1.0 - movementFactor);
  }
  drawPremiumBattlefieldArena(g, ambientFx) {
    let islandCenterX = this.battlefieldIslandX + this.battlefieldIslandW * 0.5;
    let horizonY = this.battlefieldIslandY + 230.0;
    let time = (this.seconds * 1000) / 1000.0;
    g.save();
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.web("#10283E")), new Stop(0.28, Color.web("#315B73")), new Stop(0.58, Color.web("#86AFAE")), new Stop(1.0, Color.web("#D5D7B6"))));
    g.fillRect(-1200, -500, 6000 + 2400, 3000 + 1000);
    let sunX = islandCenterX + 250.0;
    let sunY = this.battlefieldIslandY - 570.0;
    g.setFill(Color.web("#F6D79B", 0.1));
    g.fillOval(sunX - 310, sunY - 310, 620, 620);
    g.setFill(Color.web("#FFE4A6", 0.22));
    g.fillOval(sunX - 205, sunY - 205, 410, 410);
    g.setFill(Color.web("#FFF2C7", 0.78));
    g.fillOval(sunX - 118, sunY - 118, 236, 236);
    g.setFill(Color.web("#FFF6D5", 0.08));
    g.fillPolygon([sunX - 180, sunX - 560, sunX + 610, sunX + 190], [sunY + 80, horizonY, horizonY, sunY + 80], 4);
    this.drawBattlefieldRidge(g, 0.18, horizonY + 80, 370, Color.web("#294856"), 760, 0.34);
    this.drawBattlefieldRidge(g, 0.34, horizonY + 145, 285, Color.web("#365D61"), 620, 1.12);
    this.drawBattlefieldRidge(g, 0.52, horizonY + 205, 205, Color.web("#426B64"), 470, 2.06);
    g.setFill(Color.web("#294D55", 0.72));
    g.fillPolygon([islandCenterX - 1780, islandCenterX - 1240, islandCenterX - 760, islandCenterX - 260, islandCenterX + 210, islandCenterX + 720, islandCenterX + 1220, islandCenterX + 1780], [horizonY + 160, this.battlefieldIslandY - 250, this.battlefieldIslandY - 430, this.battlefieldIslandY - 275, this.battlefieldIslandY - 520, this.battlefieldIslandY - 330, this.battlefieldIslandY - 405, horizonY + 160], 8);
    g.setFill(Color.web("#52766E", 0.62));
    g.fillPolygon([islandCenterX - 1620, islandCenterX - 1060, islandCenterX - 520, islandCenterX - 40, islandCenterX + 440, islandCenterX + 980, islandCenterX + 1580], [horizonY + 210, this.battlefieldIslandY - 80, this.battlefieldIslandY - 240, this.battlefieldIslandY - 135, this.battlefieldIslandY - 310, this.battlefieldIslandY - 125, horizonY + 210], 7);
    let citadelX = islandCenterX - 420.0;
    let citadelBaseY = this.battlefieldIslandY + Stage.BATTLEFIELD_CITADEL_BASE_Y_OFFSET;
    let citadelScale = Stage.BATTLEFIELD_CITADEL_SCALE;
    g.setFill(Color.web("#294F55", 0.78));
    g.beginPath();
    g.moveTo(citadelX - 520.0, citadelBaseY + 300.0);
    g.bezierCurveTo(citadelX - 390.0, citadelBaseY + 215.0, citadelX - 205.0, citadelBaseY + 42.0, citadelX - Stage.BATTLEFIELD_CITADEL_HILL_PLATEAU_HALF_W, citadelBaseY);
    g.lineTo(citadelX + Stage.BATTLEFIELD_CITADEL_HILL_PLATEAU_HALF_W, citadelBaseY);
    g.bezierCurveTo(citadelX + 220.0, citadelBaseY + 52.0, citadelX + 405.0, citadelBaseY + 220.0, citadelX + 540.0, citadelBaseY + 300.0);
    g.closePath();
    g.fill();
    g.setFill(Color.web("#5D8176", 0.18));
    g.beginPath();
    g.moveTo(citadelX, citadelBaseY);
    g.lineTo(citadelX + Stage.BATTLEFIELD_CITADEL_HILL_PLATEAU_HALF_W, citadelBaseY);
    g.bezierCurveTo(citadelX + 220.0, citadelBaseY + 52.0, citadelX + 405.0, citadelBaseY + 220.0, citadelX + 540.0, citadelBaseY + 300.0);
    g.lineTo(citadelX + 55.0, citadelBaseY + 300.0);
    g.closePath();
    g.fill();
    g.save();
    g.translate(citadelX, citadelBaseY);
    g.scale(citadelScale, citadelScale);
    g.setFill(Color.web("#203B43", 0.72));
    g.fillRect(-270, -205, 540, 205);
    g.fillRect(-390, -130, 135, 130);
    g.fillRect(255, -130, 135, 130);
    g.fillRect(-92, -330, 184, 330);
    g.fillPolygon([-132, 0, 132], [-330, -470, -330], 3);
    g.setFill(Color.web("#9BB89B", 0.34));
    for (let i = -2; i <= 2; i++) {
      let windowX = i * 86.0;
      g.fillRoundRect(windowX - 15, -152, 30, 68, 15, 15);
    }
    g.setStroke(Color.web("#D2B86E", 0.34));
    g.setLineWidth(5.0);
    g.strokeLine(0, -455, 0, -530);
    g.strokeLine(0, -520, 92, -490);
    g.restore();
    let cloudDrift = ambientFx ? (time * 12.0) % 760.0 : 210.0;
    for (let layer = 0; layer < 3; layer++) {
      let layerY = this.battlefieldIslandY - 820.0 + layer * 205.0;
      let movement = 0.18 + layer * 0.12;
      let cloud = Color.web(layer === 0 ? "#E8F0EA" : "#D8E6DE", 0.065 + layer * 0.022);
      g.setFill(cloud);
      for (let i = -2; i < 10; i++) {
        let baseX = i * 760.0 + cloudDrift * (layer + 1) * 0.45;
        let cx = this.parallaxAdjustedWorldX(baseX, movement);
        let w = 350.0 + (i & 1) * 90.0;
        g.fillOval(cx - w * 0.5, layerY + (i % 3) * 20.0, w, 64.0 + layer * 18.0);
        g.fillOval(cx - w * 0.24, layerY - 22.0 + (i % 2) * 14.0, w * 0.58, 78.0);
      }
    }
    g.setFill(Color.web("#D7E6DC", 0.22));
    g.fillRect(-1000, horizonY - 30, 6000 + 2000, 170);
    g.setFill(Color.web("#B7CDBD", 0.16));
    g.fillRect(-1000, horizonY + 100, 6000 + 2000, 300);
    if (ambientFx) {
      for (let i = 0; i < 34; i++) {
        let baseX = (i * 227.0 + time * (8.0 + i % 4) + 700.0) % (6000 + 500.0) - 250.0;
        let moteX = this.parallaxAdjustedWorldX(baseX, 0.72);
        let moteY = this.battlefieldIslandY - 650.0 + (i % 11) * 82.0 + Math.sin(time * 0.55 + i * 1.37) * 24.0;
        let radius = 2.0 + (i % 3) * 0.9;
        g.setFill(Color.web(i % 4 === 0 ? "#FFE7A8" : "#EAF5E8", 0.22 + (i % 3) * 0.06));
        g.fillOval(moteX - radius, moteY - radius, radius * 2.0, radius * 2.0);
      }
    }
    this.drawBattlefieldCitadelSupports(g);
    for (let p of this.platforms) {
      this.drawPremiumBattlefieldPlatform(g, p);
    }
    g.restore();
  }
  drawBattlefieldRidge(g, movementFactor, baseY, peakHeight, color, segmentWidth, phase) {
    g.setFill(color);
    let segments = Math.trunc(Math.ceil((6000 + 2200.0) / segmentWidth)) + 2;
    let startX = this.parallaxAdjustedWorldX(-1100.0, movementFactor);
    let xs = Array(segments + 2).fill(0);
    let ys = Array(segments + 2).fill(0);
    xs[0] = startX;
    ys[0] = baseY + 360.0;
    for (let i = 0; i < segments; i++) {
      let x = startX + i * segmentWidth;
      let shape = 0.46 + 0.54 * Math.abs(Math.sin(i * 1.71 + phase));
      xs[i + 1] = x;
      ys[i + 1] = baseY - peakHeight * shape;
    }
    xs[segments + 1] = startX + segments * segmentWidth;
    ys[segments + 1] = baseY + 360.0;
    g.fillPolygon(xs, ys, xs.length);
  }
  drawBattlefieldCitadelSupports(g) {
    if (this.platforms.length < 4 || this.battlefieldIslandW <= 0.0) { return; }
    let main = this.platforms[0];
    let left = this.platforms[1];
    let right = this.platforms[2];
    let crown = this.platforms[3];
    let centerX = main.x + main.w * 0.5;
    let foundationY = main.y + 22.0;
    g.setFill(Color.web("#1A3039", 0.92));
    g.fillPolygon([main.x - 330.0, main.x - 120.0, main.x + main.w + 120.0, main.x + main.w + 330.0, main.x + main.w + 190.0, main.x - 190.0], [foundationY + 250.0, foundationY - 10.0, foundationY - 10.0, foundationY + 250.0, foundationY + 430.0, foundationY + 430.0], 6);
    g.setStroke(Color.web("#D0B86F", 0.4));
    g.setLineWidth(8.0);
    g.strokeLine(main.x - 112.0, foundationY + 4.0, main.x + main.w + 112.0, foundationY + 4.0);
    this.drawBattlefieldPerchTower(g, left, foundationY, false);
    this.drawBattlefieldPerchTower(g, right, foundationY, true);
    let crownLeft = crown.x + 48.0;
    let crownRight = crown.x + crown.w - 48.0;
    g.setFill(Color.web("#203A42", 0.96));
    g.fillPolygon([crownLeft, crownLeft + 70.0, crownLeft + 94.0, crownLeft + 28.0], [crown.y + crown.h, crown.y + crown.h, foundationY, foundationY], 4);
    g.fillPolygon([crownRight - 70.0, crownRight, crownRight - 28.0, crownRight - 94.0], [crown.y + crown.h, crown.y + crown.h, foundationY, foundationY], 4);
    g.setStroke(Color.web("#78948D", 0.38));
    g.setLineWidth(5.0);
    g.strokeArc(centerX - 265.0, crown.y + 88.0, 530.0, Math.max(220.0, foundationY - crown.y - 70.0), 0.0, 180.0, 'OPEN');
    g.setStroke(Color.web("#A9C1AC", 0.3));
    g.setLineWidth(10.0);
    for (let x of [main.x + 235.0, centerX, main.x + main.w - 235.0]) {
      g.strokeArc(x - 72.0, foundationY + 88.0, 144.0, 210.0, 0.0, 180.0, 'OPEN');
      g.strokeLine(x - 72.0, foundationY + 193.0, x - 72.0, foundationY + 300.0);
      g.strokeLine(x + 72.0, foundationY + 193.0, x + 72.0, foundationY + 300.0);
    }
    g.setStroke(Color.web("#D7BE6E", 0.64));
    g.setLineWidth(7.0);
    g.strokeLine(centerX, crown.y - 105.0, centerX, crown.y + 8.0);
    g.setFill(Color.web("#D7BE6E", 0.54));
    g.fillPolygon([centerX, centerX + 112.0, centerX], [crown.y - 96.0, crown.y - 58.0, crown.y - 20.0], 3);
  }
  drawBattlefieldPerchTower(g, platform, foundationY, mirrored) {
    let centerX = platform.x + platform.w * 0.5;
    let towerTop = platform.y + platform.h;
    let shoulder = platform.w * 0.34;
    g.setFill(Color.web("#203A42", 0.94));
    g.fillPolygon([centerX - shoulder, centerX + shoulder, centerX + shoulder + 54.0, centerX - shoulder - 54.0], [towerTop, towerTop, foundationY, foundationY], 4);
    g.setFill(Color.web("#35535A", 0.56));
    let slitX = centerX + (mirrored ? 34.0 : -46.0);
    for (let y = towerTop + 82.0; y < foundationY - 46.0; y += 118.0) {
      g.fillRoundRect(slitX, y, 18.0, 54.0, 9.0, 9.0);
    }
    g.setStroke(Color.web("#D0B86F", 0.3));
    g.setLineWidth(5.0);
    g.strokeLine(centerX - shoulder, towerTop + 22.0, centerX - shoulder - 44.0, foundationY - 18.0);
    g.strokeLine(centerX + shoulder, towerTop + 22.0, centerX + shoulder + 44.0, foundationY - 18.0);
  }
  drawPremiumBattlefieldPlatform(g, p) {
    let mainIsland = Math.abs(p.x - this.battlefieldIslandX) < 0.01 && Math.abs(p.w - this.battlefieldIslandW) < 0.01;
    let keel = mainIsland ? 175.0 : 64.0;
    let centerX = p.x + p.w * 0.5;
    g.setFill(new LinearGradient(0, p.y + p.h * 0.35, 0, p.y + p.h + keel, false, 'NO_CYCLE', new Stop(0.0, Color.web("#344955")), new Stop(0.46, Color.web("#243541")), new Stop(1.0, Color.web("#14232C"))));
    g.fillPolygon([p.x + 20, p.x + p.w - 20, p.x + p.w * 0.68, centerX, p.x + p.w * 0.32], [p.y + p.h * 0.48, p.y + p.h * 0.48, p.y + p.h + keel * 0.58, p.y + p.h + keel, p.y + p.h + keel * 0.58], 5);
    g.setStroke(Color.web("#58717B", 0.24));
    g.setLineWidth(2.4);
    g.strokeLine(p.x + p.w * 0.16, p.y + p.h * 0.72, centerX, p.y + p.h + keel * 0.9);
    g.strokeLine(p.x + p.w * 0.84, p.y + p.h * 0.72, centerX, p.y + p.h + keel * 0.9);
    g.strokeLine(p.x + p.w * 0.38, p.y + p.h * 0.62, p.x + p.w * 0.45, p.y + p.h + keel * 0.76);
    g.setFill(Color.web("#2B3C47"));
    g.fillRoundRect(p.x, p.y, p.w, p.h, 28, 28);
    g.setFill(Color.web("#3E5660"));
    g.fillRoundRect(p.x + 5, p.y + 5, p.w - 10, Math.max(14.0, p.h * 0.46), 22, 22);
    g.setStroke(Color.web("#162630"));
    g.setLineWidth(mainIsland ? 4.0 : 3.0);
    g.strokeRoundRect(p.x, p.y, p.w, p.h, 28, 28);
    let seams = Math.max(2, Math.trunc(Math.round(p.w / 180.0)));
    g.setStroke(Color.web("#172933", 0.56));
    g.setLineWidth(1.8);
    for (let i = 1; i < seams; i++) {
      let seamX = p.x + p.w * i / seams;
      g.strokeLine(seamX, p.y + 11, seamX - 5, p.y + p.h - 8);
    }
    g.setFill(Color.web("#527B67"));
    g.fillRoundRect(p.x + 7, p.y - 10, p.w - 14, 20, 18, 18);
    g.setFill(Color.web("#78A679", 0.72));
    g.fillRoundRect(p.x + 15, p.y - 7, p.w - 30, 8, 12, 12);
    g.setStroke(Color.web("#D4B86A", mainIsland ? 0.76 : 0.58));
    g.setLineWidth(mainIsland ? 3.2 : 2.2);
    g.strokeLine(p.x + 22, p.y + 15, p.x + p.w - 22, p.y + 15);
    if (mainIsland) {
      g.setStroke(Color.web("#D9C27D", 0.36));
      g.setLineWidth(3.0);
      for (let ratio of [0.22, 0.5, 0.78]) {
        let markerX = p.x + p.w * ratio;
        g.strokeArc(markerX - 38, p.y - 4, 76, 30, 190, 160, 'OPEN');
        g.strokeLine(markerX - 20, p.y + 12, markerX + 20, p.y + 12);
      }
    }
  }
  drawBeaconCrownBattlefield(g, ambientFx) {
    switch (this.activeArenaGeometryVariant) {
      case 'NULL_ROCK_DUEL': {
        this.drawFinalDuelAltar(g, ambientFx);
        break;
      }
      case 'NULL_ROC_ASCENDING': {
        this.drawNullRocAscent(g, ambientFx);
        break;
      }
      case 'VOID_CROWN': {
        this.drawVoidCrownArena(g, ambientFx);
        break;
      }
      default: {
        this.drawBeaconCrownCitadel(g, ambientFx);
        break;
      }
    }
  }
  drawBeaconCrownCitadel(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    let bossRatio = this.beaconCrownBossHealthRatio();
    this.drawCrownSky(g, "#02040A", "#10182D", Color.web("#FFE082"), time, ambientFx, 0.42 + (1.0 - bossRatio) * 0.18);
    if (this.isNullRockCampaign() && !this.isNullRockDuelPhase()) {
      this.drawNullRockBackgroundCommander(g, ambientFx);
    }
    let centerX = 6000 * 0.5;
    let mainY = this.battlefieldIslandY;
    this.drawBeaconDistantCitadel(g, mainY);
    g.setFill(Color.web("#111425"));
    g.fillPolygon([centerX - 610.0, centerX - 185.0, centerX + 185.0, centerX + 610.0], [3000 + 160.0, 690.0, 690.0, 3000 + 160.0], 4);
    g.setFill(Color.web("#30304A", 0.76));
    g.fillPolygon([centerX - 240.0, centerX - 65.0, centerX + 25.0, centerX + 170.0], [3000 + 160.0, 720.0, 720.0, 3000 + 160.0], 4);
    g.setStroke(Color.web("#D8B75B", 0.54));
    g.setLineWidth(16.0);
    for (let y = 960.0; y < mainY; y += 310.0) {
      let half = 120.0 + (y - 690.0) * 0.15;
      g.strokeLine(centerX - half, y, centerX + half, y);
    }
    for (let platform of this.platforms) {
      this.drawBeaconCrownSupport(g, platform, centerX, mainY);
    }
    for (let platform of this.platforms) {
      this.drawCrownStonePlatform(g, platform, Color.web("#292C43"), Color.web("#555874"), Color.web("#E3C66B"));
    }
    this.drawBeaconCrownSeal(g, centerX, mainY, time, ambientFx, bossRatio);
  }
  drawCrownSky(g, top, bottom, halo, time, ambientFx, haloAlpha) {
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web(top)), new Stop(1.0, Color.web(bottom))));
    g.fillRect(0, 0, 6000, 3000);
    let centerX = 6000 * 0.5;
    let eclipseY = 430.0;
    g.setFill(halo.deriveColor(0, 0.75, 1.0, haloAlpha * 0.18));
    g.fillOval(centerX - 470.0, eclipseY - 470.0, 940.0, 940.0);
    g.setFill(Color.web("#010207", 0.98));
    g.fillOval(centerX - 205.0, eclipseY - 205.0, 410.0, 410.0);
    g.setStroke(halo.deriveColor(0, 0.88, 1.08, haloAlpha));
    g.setLineWidth(24.0);
    g.strokeOval(centerX - 250.0, eclipseY - 250.0, 500.0, 500.0);
    g.setStroke(Color.web("#80DEEA", 0.18));
    g.setLineWidth(7.0);
    g.strokeOval(centerX - 285.0, eclipseY - 285.0, 570.0, 570.0);
    this.renderRandom.setSeed(3255455326);
    for (let shard = 0; shard < 21; shard++) {
      let angle = shard * Math.PI * 2.0 / 21.0 + (ambientFx ? time * 0.014 : 0.0);
      let radius = 760.0 + (shard % 4) * 235.0;
      let x = centerX + Math.cos(angle) * radius;
      let y = eclipseY + Math.sin(angle) * radius * 0.34;
      let size = 34.0 + (shard % 5) * 9.0;
      g.setFill((shard & 1) === 0 ? halo.deriveColor(0, 0.8, 1.0, 0.24) : Color.web("#75D8E8", 0.2));
      g.fillPolygon([x - size, x, x + size], [y + size * 0.55, y - size, y + size * 0.55], 3);
    }
  }
  drawBeaconDistantCitadel(g, mainY) {
    g.setFill(Color.web("#090D1A", 0.94));
    for (let tower = 0; tower < 9; tower++) {
      let x = 100.0 + tower * 730.0;
      let height = 680.0 + (tower % 4) * 190.0;
      let width = 210.0 + (tower % 2) * 45.0;
      g.fillPolygon([x - width, x - width * 0.72, x, x + width * 0.72, x + width], [mainY + 520.0, mainY - height + 180.0, mainY - height, mainY - height + 180.0, mainY + 520.0], 5);
      g.setStroke(Color.web("#B89D58", 0.25));
      g.setLineWidth(8.0);
      g.strokeLine(x, mainY - height + 120.0, x, mainY + 330.0);
    }
  }
  drawBeaconCrownSupport(g, platform, centerX, mainY) {
    let platformCenter = platform.x + platform.w * 0.5;
    let underside = platform.y + platform.h;
    let main = Math.abs(platform.x - this.battlefieldIslandX) < 2.0 && Math.abs(platform.w - this.battlefieldIslandW) < 2.0;
    if (main) {
      g.setFill(Color.web("#111425"));
      g.fillPolygon([platform.x + 80.0, platform.x + platform.w - 80.0, centerX + 360.0, centerX - 360.0], [underside, underside, 3000 + 80.0, 3000 + 80.0], 4);
      return;
    }
    let anchorY = Math.min(mainY + 80.0, platform.y + 285.0);
    let anchorX = centerX + (platformCenter - centerX) * 0.3;
    g.setStroke(Color.web("#121626"));
    g.setLineWidth(clamp(platform.w * 0.09, 34.0, 72.0));
    g.strokeLine(anchorX, anchorY, platformCenter, underside);
    g.setStroke(Color.web("#4A4D68", 0.84));
    g.setLineWidth(clamp(platform.w * 0.035, 12.0, 28.0));
    g.strokeLine(anchorX, anchorY, platformCenter, underside);
    g.setStroke(Color.web("#C3A956", 0.42));
    g.setLineWidth(7.0);
    g.strokeLine(anchorX, anchorY - 10.0, platformCenter, underside - 10.0);
  }
  drawBeaconCrownSeal(g, centerX, mainY, time, ambientFx, bossRatio) {
    let pulse = ambientFx ? 0.66 + 0.24 * Math.sin(time * 1.8) : 0.78;
    g.setFill(Color.web("#F3CE63", 0.12 + (1.0 - bossRatio) * 0.12));
    g.fillPolygon([centerX - 190.0, centerX - 65.0, centerX + 65.0, centerX + 190.0], [mainY + 8.0, 690.0, 690.0, mainY + 8.0], 4);
    g.setStroke(Color.web("#FFE27C", pulse));
    g.setLineWidth(14.0);
    g.strokeOval(centerX - 112.0, mainY - 134.0, 224.0, 224.0);
    g.strokeLine(centerX, mainY - 190.0, centerX, mainY + 98.0);
    g.strokeLine(centerX - 138.0, mainY - 22.0, centerX + 138.0, mainY - 22.0);
  }
  drawFinalDuelAltar(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawCrownSky(g, "#020106", "#24111F", Color.web("#FF456C"), time, ambientFx, 0.62);
    let centerX = 6000 * 0.5;
    let mainY = this.battlefieldIslandY;
    g.setFill(Color.web("#100A13"));
    g.fillPolygon([centerX - 1050.0, centerX - 520.0, centerX - 150.0, centerX + 150.0, centerX + 520.0, centerX + 1050.0], [3000 + 140.0, mainY + 250.0, mainY - 250.0, mainY - 250.0, mainY + 250.0, 3000 + 140.0], 6);
    g.setFill(Color.web("#382134", 0.74));
    g.fillPolygon([centerX - 500.0, centerX - 120.0, centerX + 30.0, centerX + 280.0], [3000 + 140.0, mainY - 230.0, mainY - 230.0, 3000 + 140.0], 4);
    for (let platform of this.platforms) {
      this.drawFinalDuelRib(g, platform, centerX, mainY);
    }
    for (let platform of this.platforms) {
      this.drawCrownStonePlatform(g, platform, Color.web("#2B1B2B"), Color.web("#5A344B"), Color.web("#E76A7C"));
    }
    g.setStroke(Color.web("#FF5575", ambientFx ? 0.68 + 0.2 * Math.sin(time * 2.7) : 0.76));
    g.setLineWidth(11.0);
    for (let crack = -3; crack <= 3; crack++) {
      g.strokeLine(centerX + crack * 135.0, mainY + 30.0, centerX + crack * 210.0, mainY + 560.0 + Math.abs(crack) * 70.0);
    }
  }
  drawFinalDuelRib(g, platform, centerX, mainY) {
    let main = Math.abs(platform.x - this.battlefieldIslandX) < 2.0 && Math.abs(platform.w - this.battlefieldIslandW) < 2.0;
    let center = platform.x + platform.w * 0.5;
    let underside = platform.y + platform.h;
    if (main) {
      g.setFill(Color.web("#140C17"));
      g.fillPolygon([platform.x + 60.0, platform.x + platform.w - 60.0, centerX + 620.0, centerX - 620.0], [underside, underside, 3000 + 100.0, 3000 + 100.0], 4);
      return;
    }
    g.setStroke(Color.web("#160D18"));
    g.setLineWidth(48.0);
    g.strokeLine(centerX + (center - centerX) * 0.2, Math.min(mainY + 30.0, platform.y + 300.0), center, underside);
    g.setStroke(Color.web("#6D3A52", 0.76));
    g.setLineWidth(17.0);
    g.strokeLine(centerX + (center - centerX) * 0.2, Math.min(mainY + 30.0, platform.y + 300.0), center, underside);
  }
  drawNullRocAscent(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    this.drawCrownSky(g, "#02050D", "#12233A", Color.web("#EAC85E"), time, ambientFx, 0.52);
    this.drawCrownAscentTrail(g);
    for (let platform of this.platforms) { this.drawCrownAscentFragment(g, platform); }
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#84E4F4"), Color.web("#111B2A"));
    }
    for (let platform of this.platforms) {
      this.drawCrownStonePlatform(g, platform, Color.web("#242A3E"), Color.web("#565E76"), Color.web("#E2C568"));
    }
  }
  drawCrownAscentTrail(g) {
    let previous = null;
    g.setStroke(Color.web("#8E793F", 0.52));
    g.setLineWidth(36.0);
    for (let platform of this.platforms.slice().sort(by((p) => p.y))) {
      if (previous !== null) {
        g.strokeLine(previous.x + previous.w * 0.5, previous.y + previous.h + 80.0, platform.x + platform.w * 0.5, platform.y - 80.0);
      }
      previous = platform;
    }
  }
  drawCrownAscentFragment(g, platform) {
    let center = platform.x + platform.w * 0.5;
    let underside = platform.y + platform.h;
    let drop = platform.w > 1000.0 ? 680.0 : 330.0 + platform.w * 0.32;
    g.setFill(Color.web("#111827"));
    g.fillPolygon([platform.x - 16.0, platform.x + platform.w + 16.0, center + platform.w * 0.2, center - platform.w * 0.15], [underside, underside, underside + drop, underside + drop * 0.82], 4);
    g.setFill(Color.web("#4A5064", 0.7));
    g.fillPolygon([platform.x + 40.0, center, center - platform.w * 0.06, platform.x + platform.w * 0.18], [underside + 10.0, underside + 10.0, underside + drop * 0.74, underside + drop * 0.62], 4);
  }
  drawVoidCrownArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    g.setFill(new RadialGradient(0, 0, 0.5, 0.42, 0.76, true, 'NO_CYCLE', new Stop(0.0, Color.web("#24113C")), new Stop(0.45, Color.web("#090718")), new Stop(1.0, Color.web("#010105"))));
    g.fillRect(0, 0, 6000, 3000);
    this.drawVoidCrownRing(g, time, ambientFx);
    for (let platform of this.platforms) { this.drawVoidCrownFragment(g, platform); }
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#A785FF"), Color.web("#120E24"));
    }
    for (let platform of this.platforms) {
      this.drawCrownStonePlatform(g, platform, Color.web("#241C38"), Color.web("#5B4E79"), Color.web("#D6B9FF"));
    }
  }
  drawVoidCrownRing(g, time, ambientFx) {
    let centerX = 6000 * 0.5;
    let centerY = 1300.0;
    let pulse = ambientFx ? 0.7 + 0.2 * Math.sin(time * 1.55) : 0.78;
    g.setFill(Color.web("#000002"));
    g.fillOval(centerX - 640.0, centerY - 640.0, 1280.0, 1280.0);
    g.setStroke(Color.web("#A47CFF", pulse * 0.62));
    g.setLineWidth(34.0);
    g.strokeOval(centerX - 730.0, centerY - 730.0, 1460.0, 1460.0);
    g.setStroke(Color.web("#F0D066", pulse * 0.5));
    g.setLineWidth(15.0);
    g.strokeOval(centerX - 820.0, centerY - 820.0, 1640.0, 1640.0);
    for (let shard = 0; shard < 18; shard++) {
      let angle = shard * Math.PI * 2.0 / 18.0 + (ambientFx ? time * 0.06 : 0.0);
      let x = centerX + Math.cos(angle) * 980.0;
      let y = centerY + Math.sin(angle) * 520.0;
      g.setFill(shard % 3 === 0 ? Color.web("#D4B75B", 0.52) : Color.web("#67518B", 0.62));
      g.fillPolygon([x - 50.0, x, x + 58.0, x + 12.0], [y + 18.0, y - 96.0, y + 10.0, y + 56.0], 4);
    }
  }
  drawVoidCrownFragment(g, platform) {
    let center = platform.x + platform.w * 0.5;
    let underside = platform.y + platform.h;
    let direction = center < 6000 * 0.5 ? -1.0 : 1.0;
    if (Math.abs(center - 6000 * 0.5) < 200.0) { direction = 0.0; }
    g.setFill(Color.web("#130D20"));
    g.fillPolygon([platform.x - 18.0, platform.x + platform.w + 18.0, center + direction * platform.w * 0.22 + 70.0, center + direction * platform.w * 0.35 - 40.0], [underside, underside, underside + 330.0, underside + 470.0], 4);
    g.setFill(Color.web("#4D3B68", 0.7));
    g.fillPolygon([platform.x + 35.0, center, center + direction * platform.w * 0.18, center + direction * platform.w * 0.26], [underside + 9.0, underside + 9.0, underside + 280.0, underside + 350.0], 4);
  }
  drawCrownStonePlatform(g, platform, body, highlight, edge) {
    g.setFill(body);
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 22.0, 22.0);
    g.setFill(highlight.deriveColor(0, 1, 1, 0.74));
    g.fillRoundRect(platform.x + 10.0, platform.y + 8.0, Math.max(18.0, platform.w - 20.0), Math.max(8.0, platform.h * 0.28), 13.0, 13.0);
    g.setStroke(body.darker());
    g.setLineWidth(8.0);
    g.strokeRoundRect(platform.x, platform.y, platform.w, platform.h, 22.0, 22.0);
    g.setStroke(edge.deriveColor(0, 1, 1, 0.88));
    g.setLineWidth(6.0);
    g.strokeLine(platform.x + 14.0, platform.y - 3.0, platform.x + platform.w - 14.0, platform.y - 3.0);
    g.setStroke(edge.deriveColor(0, 0.7, 0.78, 0.3));
    g.setLineWidth(4.0);
    for (let x = platform.x + 110.0; x < platform.x + platform.w; x += 150.0) {
      g.strokeLine(x, platform.y + 12.0, x - 16.0, platform.y + platform.h - 8.0);
    }
  }
  drawNullRockBackgroundCommander(g, ambientFx) {
    let phase = this.campaignMissionController === null ? 0 : this.campaignMissionController.phaseIndex();
    let time = (this.seconds * 1e9) / 1.0E9;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 1.35) : 0.5;
    let cx = 6000 * 0.5;
    let cy = 920.0;
    let wingLift = 34.0 * Math.sin(time * 0.72);
    g.save();
    g.setFill(Color.web("#000005", 0.82));
    g.fillOval(cx - 2380, cy - 650 + wingLift, 2180, 940);
    g.fillOval(cx + 200, cy - 650 - wingLift, 2180, 940);
    g.setFill(Color.web("#090510", 0.96));
    g.fillOval(cx - 780, cy - 820, 1560, 1500);
    g.setFill(Color.web("#13061D", 0.94));
    g.fillOval(cx - 430, cy - 710, 860, 900);
    g.setFill(Color.web("#211329"));
    g.fillPolygon([cx - 120, cx + 1040, cx + 170, cx - 250], [cy - 310, cy - 70, cy + 95, cy + 10], 4);
    g.setFill(Color.web("#A10B3B", 0.72 + pulse * 0.18));
    g.fillPolygon([cx + 80, cx + 780, cx + 155], [cy - 255, cy - 82, cy - 35], 3);
    g.setFill(Color.web("#050107"));
    for (let i = -1; i <= 1; i++) {
      let spikeX = cx + i * 230.0;
      g.fillPolygon([spikeX - 115, spikeX, spikeX + 115], [cy - 610, cy - 1060 - (i === 0 ? 120 : 0), cy - 610], 3);
    }
    g.setEffect(new Glow(0.9));
    g.setFill(Color.web("#FF1744", 0.86 + pulse * 0.14));
    g.fillOval(cx - 265, cy - 400, 210, 150);
    g.fillOval(cx + 55, cy - 400, 210, 150);
    g.setFill(Color.web("#FFF3E0", 0.9));
    g.fillOval(cx - 175, cy - 355, 50, 40);
    g.fillOval(cx + 125, cy - 355, 50, 40);
    g.setEffect(null);
    g.setStroke(Color.web(phase >= 2 ? "#FF5252" : "#7C4DFF", 0.46 + pulse * 0.2));
    g.setLineWidth(14.0 + phase * 3.0);
    for (let i = 0; i < 5 + phase * 2; i++) {
      let offset = (i - 3.0) * 145.0;
      g.strokeLine(cx + offset, cy - 500 + i * 22.0, cx + offset * 1.55, cy + 160 + (i % 2) * 80.0);
    }
    g.setFill(Color.web("#020105", 0.7));
    for (let i = 0; i < 34; i++) {
      let angle = i * 2.399963229728653 + time * (0.1 + (i % 4) * 0.018);
      let radius = 760.0 + (i % 9) * 115.0;
      let bx = cx + Math.cos(angle) * radius;
      let by = 760.0 + Math.sin(angle * 1.4) * 430.0;
      let s = 18.0 + (i % 5) * 5.0;
      g.fillPolygon([bx - s * 1.8, bx, bx + s * 1.8, bx], [by, by - s * 0.55, by, by + s * 0.35], 4);
    }
    g.restore();
  }
  drawDesertArena(g, ambientFx) {
    for (let i = 0; i < 620; i++) {
      let ratio = i / 620.0;
      let c = ratio < 0.52 ? Color.web("#6B4055").interpolate(Color.web("#E78A59"), ratio / 0.52) : Color.web("#E78A59").interpolate(Color.web("#F8D99A"), (ratio - 0.52) / 0.48);
      g.setFill(c);
      g.fillRect(0, i * (3000 / 620.0), 6000, 3000 / 620.0 + 3);
    }
    let time = (this.seconds * 1000) / 760.0;
    let horizonY = 2400 - 250;
    let waterline = this.dockWaterSurfaceY();
    g.setFill(Color.web("#FFD180", 0.2));
    g.fillOval(250, 35, 770, 770);
    g.setFill(Color.web("#FFF0B4", 0.8));
    g.fillOval(470, 255, 330, 330);
    g.setFill(Color.web("#D8A45B", 0.46));
    for (let i = 0; i < 6; i++) {
      let duneX = i * 880 - 240;
      let duneW = 980 + (i % 2) * 120;
      let duneH = 92 + (i % 3) * 18;
      g.fillOval(duneX, horizonY + 26 + (i % 2) * 10, duneW, duneH);
    }
    g.setFill(Color.web("#B9733A", 0.52));
    g.fillPolygon([Stage.DESERT_CLIFF_BASE_X - 120, Stage.DESERT_CLIFF_MID_X - 90, Stage.DESERT_CLIFF_TOP_X + 70, Stage.DESERT_CLIFF_HIGH_X + 80, 6000 - 140, 6000 - 380, Stage.DESERT_CLIFF_BASE_X - 240], [horizonY + 120, horizonY - 70, horizonY - 190, horizonY - 156, horizonY - 20, horizonY + 126, horizonY + 188], 7);
    g.setFill(Color.web("#D8A45B", 0.38));
    g.fillPolygon([Stage.DESERT_CLIFF_BASE_X + 24, Stage.DESERT_CLIFF_MID_X - 24, Stage.DESERT_CLIFF_TOP_X + 92, Stage.DESERT_CLIFF_HIGH_X + 70, 6000 - 210, 6000 - 420, Stage.DESERT_CLIFF_BASE_X - 96], [horizonY + 82, horizonY - 38, horizonY - 116, horizonY - 100, horizonY + 18, horizonY + 114, horizonY + 144], 7);
    this.drawDesertDistantCaravanCity(g, horizonY);
    if (ambientFx) {
      g.setStroke(Color.web("#FFF8E1", 0.16));
      g.setLineWidth(2.2);
      for (let i = 0; i < 12; i++) {
        let lineY = 240 + i * 80;
        let x1 = 180 + Math.sin(time * 0.5 + i * 0.8) * 60;
        let x2 = 6000 - 220 + Math.cos(time * 0.45 + i * 0.65) * 70;
        g.strokeLine(x1, lineY, x2, lineY - 46);
      }
    }
    let tumbleSpan = 6000 + 900;
    for (let i = 0; i < 5; i++) {
      let tumbleX = (time * (42 + i * 7) + i * 1180) % tumbleSpan - 260;
      if (tumbleX < -120 || tumbleX > 6000 + 120) {
        continue;
      }
      let tumbleY = horizonY + 180 + Math.sin(time * (0.7 + i * 0.05) + i) * 12;
      let radius = 20 + i * 4;
      let alpha = ambientFx ? 0.28 : 0.18;
      this.drawDesertTumbleweed(g, tumbleX, tumbleY, radius, time * (70 + i * 11) + i * 21, alpha);
      if (ambientFx) {
        g.setFill(Color.web("#E3B26B", 0.16));
        g.fillOval(tumbleX - radius * 1.6, tumbleY + radius * 0.6, radius * 2.0, radius * 0.58);
        g.fillOval(tumbleX - radius * 0.2, tumbleY + radius * 0.8, radius * 1.4, radius * 0.42);
      }
    }
    g.setFill(Color.web("#C7904F"));
    g.fillRect(0, 2400, 6000, 3000 - 2400 + 120);
    g.setFill(Color.web("#E6B96F"));
    for (let i = 0; i < 7; i++) {
      let duneX = -180 + i * 920;
      g.fillOval(duneX, 2400 - 18 + (i % 2) * 8, 560, 54);
    }
    if (this.isDockWaterActive()) {
      let pondBowlX = this.dockWaterX - 28;
      let pondBowlW = this.dockWaterW + 56;
      let pondDepth = 320;
      let pondBowlY = waterline - pondDepth;
      let pondRimX = pondBowlX - 44;
      let pondRimW = pondBowlW + 88;
      let pondRimDepth = pondDepth + 54;
      let pondRimY = waterline - pondRimDepth;
      g.setFill(Color.web("#C68E4F", 0.92));
      g.fillArc(pondRimX, pondRimY, pondRimW, pondRimDepth * 2.0, 180, 180, 'CHORD');
      g.setFill(Color.web("#E8C37A", 0.88));
      g.fillArc(pondRimX - 34, waterline - 108, pondRimW + 68, 204, 180, 180, 'CHORD');
      g.setFill(Color.web("#2A8C9E", 0.92));
      g.fillArc(pondBowlX, pondBowlY, pondBowlW, pondDepth * 2.0, 180, 180, 'CHORD');
      g.setFill(Color.web("#52C7C3", 0.3));
      g.fillArc(this.dockWaterX + 54, waterline - 6, this.dockWaterW - 108, 116, 180, 180, 'CHORD');
      g.setFill(Color.web("#0F6270", 0.2));
      g.fillArc(this.dockWaterX + 112, waterline + 36, this.dockWaterW - 224, 168, 180, 180, 'CHORD');
      g.setStroke(Color.web("#B2EBF2", 0.68));
      g.setLineWidth(4.0);
      g.strokeArc(pondBowlX, pondBowlY, pondBowlW, pondDepth * 2.0, 180, 180, 'OPEN');
      g.strokeLine(this.dockWaterX + 22, waterline, this.dockWaterX + this.dockWaterW - 22, waterline);
      g.setStroke(Color.web("#E0F7FA", 0.24));
      g.setLineWidth(2.0);
      for (let i = 0; i < 7; i++) {
        let waveInset = 54 + i * 12;
        let waveY = waterline + 18 + i * 24;
        let shift = Math.sin(time * 1.5 + i * 0.75) * 7;
        g.strokeLine(this.dockWaterX + waveInset, waveY + shift, this.dockWaterX + this.dockWaterW - waveInset, waveY - shift * 0.45);
      }
      g.setFill(Color.web("#8BC34A", 0.58));
      g.fillOval(this.dockWaterX - 120, waterline - 44, 220, 86);
      g.fillOval(this.dockWaterX + this.dockWaterW - 120, waterline - 36, 210, 76);
      g.setFill(Color.web("#E6BC73"));
      g.fillPolygon([this.dockWaterX - 248, this.dockWaterX - 154, this.dockWaterX - 92, this.dockWaterX - 18, this.dockWaterX + 72, this.dockWaterX + 136, this.dockWaterX - 248], [2400 + 12, 2400 - 4, 2400 - 22, waterline - 28, waterline - 4, 2400 + 18, 2400 + 18], 7);
      g.fillPolygon([this.dockWaterX + this.dockWaterW + 248, this.dockWaterX + this.dockWaterW + 154, this.dockWaterX + this.dockWaterW + 92, this.dockWaterX + this.dockWaterW + 18, this.dockWaterX + this.dockWaterW - 72, this.dockWaterX + this.dockWaterW - 136, this.dockWaterX + this.dockWaterW + 248], [2400 + 12, 2400 - 4, 2400 - 22, waterline - 28, waterline - 4, 2400 + 18, 2400 + 18], 7);
    }
    g.setFill(Color.web("#E7C173"));
    g.fillRoundRect(0, 2400 - 14, Stage.DESERT_OASIS_X - 18, 20, 18, 18);
    let desertMidGroundX = Stage.DESERT_OASIS_X + Stage.DESERT_OASIS_W + 18;
    g.fillRoundRect(desertMidGroundX, 2400 - 14, Stage.DESERT_CLIFF_BASE_X - desertMidGroundX + 30, 20, 18, 18);
    g.setStroke(Color.web("#B07A43", 0.72));
    g.setLineWidth(2.6);
    g.strokeLine(0, 2400 + 2, Stage.DESERT_OASIS_X - 26, 2400 + 2);
    g.strokeLine(desertMidGroundX, 2400 + 2, Stage.DESERT_CLIFF_BASE_X - 28, 2400 + 2);
    let cactusData = [[360, 2400 - 200, 44, 190], [1780, 2400 - 180, 38, 168], [2640, 2400 - 190, 42, 178], [3920, 2400 - 185, 40, 176]];
    g.setFill(Color.web("#3E7D4C"));
    g.setStroke(Color.web("#1B5E20"));
    g.setLineWidth(3.2);
    for (let cactus of cactusData) {
      let cx = cactus[0];
      let cy = cactus[1];
      let cw = cactus[2];
      let ch = cactus[3];
      g.fillRoundRect(cx, cy, cw, ch, 20, 20);
      g.fillRoundRect(cx - 22, cy + 54, 18, 64, 14, 14);
      g.fillRoundRect(cx + cw + 4, cy + 38, 18, 72, 14, 14);
      g.strokeRoundRect(cx, cy, cw, ch, 20, 20);
    }
    let palmBaseX = this.dockWaterX - 110;
    g.setStroke(Color.web("#7B5A38"));
    g.setLineWidth(16);
    g.strokeLine(palmBaseX, 2400 - 8, palmBaseX - 40, 2400 - 210);
    g.strokeLine(palmBaseX + 80, 2400 - 8, palmBaseX + 120, 2400 - 196);
    g.setStroke(Color.web("#2E7D32"));
    g.setLineWidth(9);
    for (let i = 0; i < 5; i++) {
      let leafY = 2400 - 220 + i * 6;
      g.strokeLine(palmBaseX - 40, 2400 - 210, palmBaseX - 140 + i * 8, leafY - 24 - i * 4);
      g.strokeLine(palmBaseX - 40, 2400 - 210, palmBaseX + 40 + i * 16, leafY - 42 + i * 2);
      g.strokeLine(palmBaseX + 120, 2400 - 196, palmBaseX + 20 - i * 12, leafY - 18 + i * 5);
      g.strokeLine(palmBaseX + 120, 2400 - 196, palmBaseX + 210 - i * 4, leafY - 34 - i * 3);
    }
    let cliffLayers = [[Stage.DESERT_CLIFF_BASE_X, Stage.DESERT_CLIFF_LOW_X, Stage.DESERT_CLIFF_LOW_Y], [Stage.DESERT_CLIFF_LOW_X - 72, Stage.DESERT_CLIFF_MID_X, Stage.DESERT_CLIFF_MID_Y], [Stage.DESERT_CLIFF_MID_X - 74, Stage.DESERT_CLIFF_TOP_X, Stage.DESERT_CLIFF_TOP_Y], [Stage.DESERT_CLIFF_TOP_X - 72, Stage.DESERT_CLIFF_HIGH_X, Stage.DESERT_CLIFF_HIGH_Y], [Stage.DESERT_CLIFF_HIGH_X - 56, Stage.DESERT_CLIFF_SUMMIT_X, Stage.DESERT_CLIFF_SUMMIT_Y]];
    let cliffFill = [Color.web("#B17943"), Color.web("#A96E3C"), Color.web("#9B6334"), Color.web("#8D572D"), Color.web("#7E4D29")];
    let cliffHighlight = [Color.web("#D29A57", 0.26), Color.web("#CB8E4E", 0.24), Color.web("#C07D43", 0.22), Color.web("#AF6E39", 0.18), Color.web("#9C6031", 0.16)];
    for (let i = 0; i < cliffLayers.length; i++) {
      let baseX = cliffLayers[i][0];
      let topX = cliffLayers[i][1];
      let topY = cliffLayers[i][2];
      g.setFill(cliffFill[i]);
      g.fillPolygon([baseX, topX, 6000, 6000, baseX], [2400, topY, topY, 2400, 2400], 5);
      g.setFill(cliffHighlight[i]);
      g.fillPolygon([baseX + 48, topX + 56, 6000 - 26, 6000 - 84, baseX + 110], [2400 - 10, topY + 34, topY + 28, 2400 - 126, 2400 - 60], 5);
      g.setStroke(Color.web("#6C4427", 0.78));
      g.setLineWidth(3.0);
      g.strokeLine(baseX, 2400, topX, topY);
      g.strokeLine(topX, topY, 6000, topY);
    }
    for (let p of this.platforms) {
      if (p.y >= 2400 - 40.0 || this.isDesertCliffPlatform(p) || p.x < 0.0 || p.x + p.w > 6000) { continue; }
      this.drawDesertWaystation(g, p);
    }
    for (let p of this.platforms) {
      if (p.y >= 2400 - 6 || p.x < -50 || p.x > 6000 - 50) {
        continue;
      }
      let plateau = p.y < 2400 - 80;
      let cliffPlatform = this.isDesertCliffPlatform(p);
      let rock = cliffPlatform ? Color.web("#8A542C") : plateau ? Color.web("#936033") : Color.web("#A16B35");
      let cap = cliffPlatform ? Color.web("#D4A05A") : plateau ? Color.web("#C99556") : Color.web("#D7A35E");
      g.setFill(rock);
      g.fillRoundRect(p.x, p.y, p.w, p.h, 24, 24);
      g.setFill(cap);
      g.fillRoundRect(p.x + 10, p.y - 12, Math.max(24, p.w - 20), Math.max(20, p.h * 0.36), 24, 24);
      g.setStroke(Color.web("#5D4037"));
      g.setLineWidth(3.2);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 24, 24);
    }
  }
  drawDesertDistantCaravanCity(g, horizonY) {
    let cityFloor = horizonY + 205.0;
    g.setFill(Color.web("#75483D", 0.3));
    let towers = [[1420, 390, 250], [1850, 510, 330], [2360, 355, 220], [2780, 650, 410], [3400, 445, 285], [3900, 570, 355]];
    for (let tower of towers) {
      let x = tower[0];
      let w = tower[1];
      let h = tower[2];
      let top = cityFloor - h;
      g.fillPolygon([x, x + w * 0.5, x + w, x + w, x], [top + 72.0, top, top + 72.0, cityFloor, cityFloor], 5);
      g.setFill(Color.web("#F1B86F", 0.16));
      for (let windowX = x + 62.0; windowX < x + w - 35.0; windowX += 90.0) {
        g.fillRoundRect(windowX, top + 110.0, 24.0, 54.0, 12.0, 12.0);
      }
      g.setFill(Color.web("#75483D", 0.3));
    }
    g.setStroke(Color.web("#6A4038", 0.36));
    g.setLineWidth(34.0);
    g.strokeArc(2070.0, cityFloor - 520.0, 1760.0, 840.0, 12.0, 156.0, 'OPEN');
    g.setStroke(Color.web("#E8B36B", 0.15));
    g.setLineWidth(8.0);
    g.strokeArc(2115.0, cityFloor - 475.0, 1670.0, 750.0, 12.0, 156.0, 'OPEN');
  }
  drawDesertWaystation(g, platform) {
    let top = platform.y + platform.h - 3.0;
    let bottom = 2400 + 12.0;
    let inset = Math.min(30.0, platform.w * 0.16);
    let left = platform.x + inset;
    let right = platform.x + platform.w - inset;
    let centre = (left + right) * 0.5;
    g.setFill(Color.web("#865637"));
    g.fillPolygon([left, right, right + 18.0, left - 18.0], [top, top, bottom, bottom], 4);
    g.setFill(Color.web("#B97B48", 0.72));
    g.fillRect(left + 10.0, top + 22.0, Math.max(18.0, right - left - 20.0), Math.max(12.0, bottom - top - 22.0));
    let openingW = Math.max(34.0, (right - left) * 0.48);
    let openingH = Math.min(150.0, Math.max(72.0, bottom - top - 42.0));
    g.setFill(Color.web("#3E2B31", 0.74));
    g.fillArc(centre - openingW * 0.5, bottom - openingH, openingW, openingH * 0.72, 0.0, 180.0, 'CHORD');
    g.fillRect(centre - openingW * 0.5, bottom - openingH * 0.64, openingW, openingH * 0.64);
    g.setStroke(Color.web("#E6B568", 0.66));
    g.setLineWidth(5.0);
    g.strokeLine(left - 12.0, top + 20.0, right + 12.0, top + 20.0);
    g.strokeLine(left - 18.0, bottom, right + 18.0, bottom);
  }
  isDesertCliffPlatform(p) {
    return p !== null && p.x >= Stage.DESERT_CLIFF_LOW_X - 60 && p.y < 2400 - 40;
  }
  drawDesertTumbleweed(g, x, y, radius, rotationDeg, alpha) {
    g.save();
    g.translate(x, y);
    g.rotate(rotationDeg);
    g.setStroke(Color.web("#8A6138", alpha));
    g.setLineWidth(Math.max(1.6, radius * 0.08));
    for (let i = 0; i < 3; i++) {
      let ring = radius * (1.0 - i * 0.18);
      g.strokeOval(-ring, -ring * 0.82, ring * 2.0, ring * 1.64);
    }
    for (let i = 0; i < 8; i++) {
      let angle = i * Math.PI / 4.0;
      let inner = radius * 0.24;
      let outer = radius * 0.98;
      g.strokeLine(Math.cos(angle) * inner, Math.sin(angle) * inner, Math.cos(angle) * outer, Math.sin(angle) * outer);
    }
    g.restore();
  }
  drawDockArena(g, ambientFx) {
    if (this.activeArenaGeometryVariant === 'TITAN_DOCK') {
      this.drawTitanDockArena(g, ambientFx);
      return;
    }
    for (let i = 0; i < 620; i++) {
      let ratio = i / 620.0;
      let c = Color.web("#0B2030").interpolate(Color.web("#2C6E87"), ratio);
      g.setFill(c);
      g.fillRect(0, i * (3000 / 620.0), 6000, 3000 / 620.0 + 3);
    }
    let time = (this.seconds * 1000) / 820.0;
    let horizonY = 2400 - 250;
    g.setFill(Color.web("#FFD180", 0.26));
    g.fillOval(420, 140, 520, 520);
    g.setFill(Color.web("#FFFFFF", 0.08));
    g.fillOval(520, 220, 320, 320);
    g.setFill(Color.web("#10293A", 0.85));
    for (let i = 0; i < 9; i++) {
      let baseX = i * 720 - 120;
      let height = 220 + (i % 3) * 60;
      g.fillRect(baseX, horizonY - height, 280, height);
      g.fillRect(baseX + 220, horizonY - height * 0.72, 180, height * 0.72);
      g.fillPolygon([baseX + 420, baseX + 540, baseX + 660], [horizonY, horizonY - 120 - (i % 2) * 40, horizonY], 3);
    }
    g.setFill(Color.web("#0C1D28", 0.65));
    g.fillRect(0, horizonY, 6000, 3000 - horizonY);
    g.setStroke(Color.web("#7FDBFF", 0.14));
    g.setLineWidth(3);
    for (let i = 0; i < 18; i++) {
      let waveY = horizonY + 55 + i * 28;
      let y1 = waveY + Math.sin(time + i * 0.8) * 5;
      g.strokeLine(0, y1, 6000, y1);
    }
    g.setFill(Color.web("#0E2430", 0.82));
    g.fillPolygon([820, 980, 1180, 1360, 1240, 900], [horizonY + 70, horizonY - 20, horizonY + 10, horizonY + 100, horizonY + 130, horizonY + 120], 6);
    g.fillPolygon([4180, 4370, 4600, 4780, 4660, 4300], [horizonY + 40, horizonY - 40, horizonY - 10, horizonY + 96, horizonY + 126, horizonY + 116], 6);
    g.setFill(Color.web("#D7CCC8", 0.16));
    g.fillPolygon([1000, 1170, 1000], [horizonY - 10, horizonY + 86, horizonY + 146], 3);
    g.fillPolygon([4390, 4580, 4390], [horizonY - 30, horizonY + 78, horizonY + 146], 3);
    if (ambientFx) {
      g.setFill(Color.web("#FFF8E1", 0.12));
      for (let i = 0; i < 8; i++) {
        let gullX = 500 + i * 650 + Math.sin(time * 0.55 + i * 0.7) * 70;
        let gullY = 180 + (i % 3) * 80 + Math.cos(time * 0.75 + i) * 18;
        g.fillArc(gullX - 20, gullY, 26, 14, 15, 145, 'OPEN');
        g.fillArc(gullX - 2, gullY, 26, 14, 20, 145, 'OPEN');
      }
    }
    let waterline = this.dockWaterSurfaceY();
    g.setFill(Color.web("#8D6E63"));
    g.fillRect(0, 2400 - 6, this.dockWaterX - 24, 3000 - 2400 + 180);
    g.setFill(Color.web("#C8A268"));
    g.fillRect(0, 2400 - 20, this.dockWaterX - 46, 3000 - 2400 + 180);
    g.setFill(Color.web("#E6C68A", 0.72));
    g.fillPolygon([this.dockWaterX - 300, this.dockWaterX - 120, this.dockWaterX + 34, this.dockWaterX + 10, this.dockWaterX - 260], [2400 + 22, 2400 - 58, 2400 - 26, 2400 + 42, 2400 + 76], 5);
    g.setFill(Color.web("#F4D79E", 0.34));
    for (let i = 0; i < 6; i++) {
      let duneX = 220 + i * 320;
      g.fillOval(duneX, 2400 - 34 + (i % 2) * 8, 240, 54);
    }
    g.setFill(Color.web("#0A2533", 0.84));
    g.fillRect(this.dockWaterX, waterline, this.dockWaterW, 3000 - waterline + 220);
    g.setFill(Color.web("#173C4D", 0.48));
    g.fillRect(this.dockWaterX + 30, waterline + 16, this.dockWaterW - 60, 34);
    g.setStroke(Color.web("#80DEEA", 0.24));
    g.setLineWidth(3.2);
    for (let i = 0; i < 14; i++) {
      let waveY = waterline + 18 + i * 26;
      let waveShift = Math.sin(time * 1.2 + i * 0.9) * 8;
      g.strokeLine(this.dockWaterX, waveY + waveShift, this.dockWaterX + this.dockWaterW, waveY - waveShift * 0.35);
    }
    g.setStroke(Color.web("#B3E5FC", 0.55));
    g.setLineWidth(4);
    g.strokeLine(this.dockWaterX, waterline, this.dockWaterX + this.dockWaterW, waterline);
    let shipX = this.dockShipVisualX();
    let shipY = this.dockShipVisualY();
    let shipScale = Stage.DOCK_SHIP_SCALE;
    let shipActive = this.dockShipBomb !== null && !this.dockShipBomb.exploded;
    let cannonGlow = shipActive ? (this.dockShipBomb.fired ? 0.22 + Math.max(0.0, this.dockShipBomb.cannonFlashFrames / Stage.DOCK_BOMB_CANNON_FLASH_FRAMES) * 0.55 : 0.16 + (1.0 - Math.max(0, this.dockShipBomb.launchDelayFrames) / Stage.DOCK_BOMB_LOCKON_FRAMES) * 0.28) : 0.08;
    g.save();
    g.translate(shipX, shipY);
    g.scale(shipScale, shipScale);
    g.setFill(Color.web("#132734", 0.92));
    g.fillPolygon([30, 220, 670, 860, 930, 180], [154, 106, 114, 148, 198, 214], 6);
    g.setFill(Color.web("#1E3948", 0.76));
    g.fillPolygon([88, 232, 646, 780, 196], [150, 118, 126, 152, 186], 5);
    g.setStroke(Color.web("#4E342E", 0.74));
    g.setLineWidth(10);
    g.strokeLine(308, -242, 308, 116);
    g.strokeLine(520, -188, 520, 132);
    g.strokeLine(714, -120, 714, 144);
    g.setStroke(Color.web("#BCAAA4", 0.24));
    g.setLineWidth(2.4);
    g.strokeLine(308, -210, 122, 20);
    g.strokeLine(308, -110, 620, 70);
    g.strokeLine(520, -150, 312, 20);
    g.strokeLine(520, -38, 756, 88);
    g.strokeLine(714, -92, 566, 48);
    g.setFill(Color.web("#263238", 0.84));
    g.fillPolygon([308, 118, 308], [-214, -24, 28], 3);
    g.fillPolygon([520, 332, 520], [-150, 14, 54], 3);
    g.fillPolygon([714, 572, 714], [-82, 34, 72], 3);
    g.setFill(Color.web("#FFECB3", 0.14));
    for (let i = 0; i < 5; i++) {
      g.fillOval(210 + i * 112, 136 + (i % 2) * 6, 38, 16);
    }
    g.setStroke(Color.web("#3E2723", 0.9));
    g.setLineWidth(16);
    g.strokeLine(78, 146, -18, 134);
    g.setStroke(Color.web("#4A2E1F", 0.92));
    g.setLineWidth(10);
    g.strokeLine(82, 148, -36, 132);
    g.setFill(Color.web("#FFCC80", cannonGlow));
    g.fillOval(4, 106, 132, 58);
    g.setFill(Color.web("#FFE082", cannonGlow * 0.92));
    g.fillOval(-12, 114, 92, 42);
    g.restore();
    g.setFill(Color.web("#4E342E", 0.95));
    g.fillRoundRect(720, 2400 - 250, 420, 140, 18, 18);
    g.fillRoundRect(980, 2400 - 420, 300, 170, 18, 18);
    g.setFill(Color.web("#6D4C41", 0.94));
    g.fillPolygon([920, 1090, 1280, 1200, 980], [2400 - 420, 2400 - 580, 2400 - 420, 2400 - 350, 2400 - 350], 5);
    g.setStroke(Color.web("#D7CCC8", 0.22));
    g.setLineWidth(3);
    for (let i = 0; i < 3; i++) {
      g.strokeRect(800 + i * 90, 2400 - 200, 54, 40);
      g.strokeRect(1020 + i * 68, 2400 - 360, 42, 34);
    }
    g.setStroke(Color.web("#5D4037", 0.85));
    g.setLineWidth(14);
    g.strokeLine(3180, 2400 - 192, 4880, 2400 - 192);
    g.setLineWidth(10);
    for (let supportX = 3240; supportX <= 4820; supportX += 220) {
      g.strokeLine(supportX, 2400 - 164, supportX, waterline + 110);
    }
    g.setStroke(Color.web("#BCAAA4", 0.28));
    g.setLineWidth(2.2);
    g.strokeLine(3300, 2400 - 540, 3460, 2400 - 220);
    g.strokeLine(4300, 2400 - 780, 4520, 2400 - 220);
    for (let p of this.platforms) {
      let skiff = this.isDockSkiffPlatform(p);
      let bridge = p.x >= 3000;
      let highRigging = p.y < 2400 - 520;
      let wood = highRigging ? Color.web("#5D4037") : Color.web("#6D4C41");
      let trim = highRigging ? Color.web("#A1887F") : Color.web("#8D6E63");
      g.setFill(wood);
      g.fillRoundRect(p.x, p.y, p.w, p.h, 24, 24);
      g.setStroke(Color.web("#3E2723"));
      g.setLineWidth(3.4);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 24, 24);
      g.setStroke(trim);
      g.setLineWidth(2.0);
      for (let i = 1; i < Math.max(2, Math.trunc((p.w / 110))); i++) {
        let plankX = p.x + i * (p.w / Math.max(2, Math.trunc((p.w / 110)) + 1));
        g.strokeLine(plankX, p.y + 6, plankX, p.y + p.h - 6);
      }
      g.setFill(Color.web("#D7CCC8", 0.16));
      g.fillRoundRect(p.x + 10, p.y + 6, Math.max(20, p.w - 20), Math.max(10, p.h * 0.24), 18, 18);
      if (skiff) {
        g.setStroke(Color.web("#4E342E", 0.85));
        g.setLineWidth(5);
        g.strokeArc(p.x - 18, p.y + 4, p.w + 36, p.h + 30, 0, 180, 'OPEN');
      } else { if (bridge && p.y >= 2400 - 260) {
        g.setStroke(Color.web("#4E342E", 0.72));
        g.setLineWidth(7);
        for (let postX = p.x + 40; postX < p.x + p.w - 10; postX += 120) {
          g.strokeLine(postX, p.y + p.h, postX, waterline + 95);
        }
      } else { if (p.y >= this.battlefieldIslandY - 180) {
        g.setStroke(Color.web("#4E342E", 0.72));
        g.setLineWidth(8);
        let supportBottom = p.x + p.w < this.dockWaterX - 20 ? 2400 + 10 : waterline + 30;
        for (let postX = p.x + 50; postX < p.x + p.w - 20; postX += 140) {
          g.strokeLine(postX, p.y + p.h, postX, supportBottom);
        }
      } else {
        let mastBaseX = p.x + p.w / 2;
        g.setStroke(Color.web("#5D4037", 0.72));
        g.setLineWidth(5);
        g.strokeLine(mastBaseX, this.battlefieldIslandY + 8, mastBaseX, p.y + p.h);
        g.setStroke(Color.web("#D7CCC8", 0.22));
        g.setLineWidth(2);
        g.strokeLine(mastBaseX, p.y + p.h, mastBaseX - 160, this.battlefieldIslandY + 20);
        g.strokeLine(mastBaseX, p.y + p.h, mastBaseX + 160, this.battlefieldIslandY + 20);
      } } }
    }
    if (this.enabled) {
    let leverBaseY = this.dockLeverY + 26;
    let leverReady = this.dockLeverCooldown <= 0;
    g.setFill(leverReady ? Color.web("#7B5A3B") : Color.web("#546E7A"));
    g.fillRoundRect(this.dockLeverX - 34, leverBaseY - 10, 68, 18, 10, 10);
    g.setStroke(Color.web("#2E1F16"));
    g.setLineWidth(3);
    g.strokeRoundRect(this.dockLeverX - 34, leverBaseY - 10, 68, 18, 10, 10);
    let handleTipX = this.dockLeverX + (leverReady ? 18 : -18);
    let handleTipY = this.dockLeverY + (leverReady ? -20 : -34);
    g.setStroke(leverReady ? Color.web("#FFCA28") : Color.web("#90A4AE"));
    g.setLineWidth(5);
    g.strokeLine(this.dockLeverX, leverBaseY - 4, handleTipX, handleTipY);
    g.setFill(leverReady ? Color.web("#FFE082") : Color.web("#CFD8DC"));
    g.fillOval(handleTipX - 8, handleTipY - 8, 16, 16);
    g.setFill(Color.web("#FFF8E1", leverReady ? 0.72 : 0.46));
    g.setFont(Font.font("Consolas", 'BOLD', 20));
    let leverText = leverReady ? "LEVER READY" : "RELOAD " + Math.trunc(Math.ceil(this.dockLeverCooldown / 60.0)) + "s";
    g.fillText(leverText, this.dockLeverX - 60, this.dockLeverY - 24);
    }
    for (let v of this.windVents) {
      g.setFill(Color.web("#B3E5FC", ambientFx ? 0.22 : 0.14));
      g.fillOval(v.x + v.w / 2 - 120, v.y - 180, 240, 300);
      g.setStroke(Color.web("#E1F5FE", 0.18));
      g.setLineWidth(2);
      g.strokeOval(v.x + v.w / 2 - 94, v.y - 140, 188, 224);
    }
  }
  drawTitanDockArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    let waterline = this.dockWaterSurfaceY();
    let pulse = ambientFx ? 0.66 + 0.22 * Math.sin(time * 1.9) : 0.76;
    g.setFill(new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#030812")), new Stop(0.52, Color.web("#183248")), new Stop(1.0, Color.web("#57656A"))));
    g.fillRect(0, 0, 6000, 3000);
    this.drawTitanDockStormBank(g, time, ambientFx);
    this.drawTitanDockDistantHarbor(g, waterline);
    this.drawTitanDockWater(g, waterline, time, ambientFx);
    this.drawTitanDockDrydockFrame(g, waterline);
    for (let p of this.platforms) { this.drawTitanDockSupport(g, p, waterline); }
    this.drawTitanDockHull(g, waterline);
    this.drawTitanDockCommandTower(g);
    for (let vent of this.windVents) {
      this.drawSkyVariantWindChannel(g, vent, time, ambientFx, Color.web("#78DDF2"), Color.web("#102833"));
    }
    for (let p of this.platforms) { this.drawTitanDockDeck(g, p); }
    this.drawTitanDockCannon(g, pulse);
    if (this.enabled) this.drawTitanDockLever(g);
    this.drawTitanDockWarningLamps(g, pulse);
  }
  drawTitanDockStormBank(g, time, ambientFx) {
    g.setFill(Color.web("#AAB9C2", 0.16));
    for (let i = 0; i < 9; i++) {
      let drift = ambientFx ? Math.sin(time * 0.13 + i * 0.8) * 64.0 : 0.0;
      let x = -520.0 + i * 760.0 + drift;
      let y = 170.0 + (i % 3) * 135.0;
      g.fillOval(x, y, 1020.0, 250.0);
      g.fillOval(x + 180.0, y - 75.0, 620.0, 230.0);
    }
    g.setStroke(Color.web("#B9D8E5", 0.2));
    g.setLineWidth(7.0);
    for (let x = 410.0; x < 6000; x += 930.0) {
      g.strokeLine(x, 120.0, x - 125.0, 410.0);
    }
  }
  drawTitanDockDistantHarbor(g, waterline) {
    g.setFill(Color.web("#091824", 0.88));
    for (let i = 0; i < 13; i++) {
      let x = -180.0 + i * 520.0;
      let height = 250.0 + (i % 4) * 95.0;
      g.fillRect(x, waterline - height, 260.0, height);
      g.fillPolygon([x + 210.0, x + 330.0, x + 450.0], [waterline, waterline - 170.0 - (i % 2) * 70.0, waterline], 3);
    }
    g.setFill(Color.web("#D8B462", 0.38));
    for (let x = 150.0; x < 6000; x += 360.0) {
      g.fillRect(x, waterline - 75.0 - (x % 3.0) * 18.0, 20.0, 10.0);
    }
  }
  drawTitanDockWater(g, waterline, time, ambientFx) {
    g.setFill(Color.web("#04131E"));
    g.fillRect(0, waterline, 6000, 3000 - waterline + 260.0);
    g.setFill(Color.web("#0D3548", 0.76));
    g.fillRect(0, waterline + 18.0, 6000, 56.0);
    g.setStroke(Color.web("#69D6EE", 0.26));
    g.setLineWidth(4.0);
    for (let wave = 0; wave < 19; wave++) {
      let y = waterline + 20.0 + wave * 27.0;
      let shift = ambientFx ? Math.sin(time * 1.1 + wave * 0.63) * 20.0 : 0.0;
      g.strokeLine(0, y + shift, 6000, y - shift * 0.32);
    }
    g.setStroke(Color.web("#B7ECF6", 0.58));
    g.setLineWidth(6.0);
    g.strokeLine(0, waterline, 6000, waterline);
  }
  drawTitanDockDrydockFrame(g, waterline) {
    let gantryX = [350.0, 1180.0, 4820.0, 5650.0];
    g.setFill(Color.web("#0A141E"));
    for (let x of gantryX) {
      g.fillRect(x - 72.0, 430.0, 144.0, waterline - 430.0);
      g.setStroke(Color.web("#506777", 0.58));
      g.setLineWidth(10.0);
      for (let y = 520.0; y < waterline - 80.0; y += 190.0) {
        g.strokeLine(x - 56.0, y, x + 56.0, y + 92.0);
        g.strokeLine(x + 56.0, y, x - 56.0, y + 92.0);
      }
    }
    g.setStroke(Color.web("#101C27"));
    g.setLineWidth(44.0);
    g.strokeLine(350.0, 490.0, 1500.0, 490.0);
    g.strokeLine(4500.0, 490.0, 5650.0, 490.0);
    g.setStroke(Color.web("#6C8390"));
    g.setLineWidth(15.0);
    g.strokeLine(350.0, 490.0, 1500.0, 490.0);
    g.strokeLine(4500.0, 490.0, 5650.0, 490.0);
    g.setStroke(Color.web("#D9A734", 0.68));
    g.setLineWidth(7.0);
    g.strokeLine(390.0, 505.0, 1460.0, 505.0);
    g.strokeLine(4540.0, 505.0, 5610.0, 505.0);
  }
  drawTitanDockSupport(g, p, waterline) {
    let mainDeck = Math.abs(p.x - this.battlefieldIslandX) < 1.0 && Math.abs(p.w - this.battlefieldIslandW) < 1.0;
    let serviceBarge = p.w >= 800.0 && !mainDeck;
    let centerX = p.x + p.w * 0.5;
    let underside = p.y + p.h;
    if (mainDeck) { return; }
    if (serviceBarge) {
      g.setFill(Color.web("#111E28"));
      g.fillPolygon([p.x - 25.0, p.x + p.w + 25.0, p.x + p.w - 105.0, p.x + 110.0], [underside, underside, waterline + 100.0, waterline + 100.0], 4);
      g.setFill(Color.web("#314551", 0.7));
      g.fillPolygon([p.x + 45.0, p.x + p.w - 45.0, p.x + p.w - 135.0, p.x + 130.0], [underside + 18.0, underside + 18.0, waterline + 45.0, waterline + 45.0], 4);
      return;
    }
    let anchorY = this.mainDeckTopAt(centerX);
    if (!Number.isFinite(anchorY)) { anchorY = waterline + 28.0; }
    g.setStroke(Color.web("#0D1821"));
    g.setLineWidth(p.w >= 500.0 ? 48.0 : 32.0);
    g.strokeLine(centerX, underside, centerX, anchorY);
    g.setStroke(Color.web("#4D6471", 0.82));
    g.setLineWidth(p.w >= 500.0 ? 19.0 : 13.0);
    g.strokeLine(centerX, underside, centerX, anchorY);
    let brace = Math.min(170.0, p.w * 0.32);
    g.setStroke(Color.web("#374C58", 0.72));
    g.setLineWidth(12.0);
    g.strokeLine(centerX, underside + 75.0, centerX - brace, underside);
    g.strokeLine(centerX, underside + 75.0, centerX + brace, underside);
    if (p.y < 2400 - 950.0 && (centerX < 1600.0 || centerX > 4400.0)) {
      let beamY = 510.0;
      g.setStroke(Color.web("#728995", 0.72));
      g.setLineWidth(9.0);
      g.strokeLine(centerX, beamY, centerX, p.y);
    }
  }
  mainDeckTopAt(x) {
    if (x >= this.battlefieldIslandX && x <= this.battlefieldIslandX + this.battlefieldIslandW) {
      return this.battlefieldIslandY + 180.0;
    }
    return NaN;
  }
  drawTitanDockHull(g, waterline) {
    let left = this.battlefieldIslandX - 165.0;
    let right = this.battlefieldIslandX + this.battlefieldIslandW + 165.0;
    let deckBottom = this.battlefieldIslandY + 105.0;
    g.setFill(Color.web("#0A141D"));
    g.fillPolygon([left, right, right - 250.0, 3620.0, 3000.0, 2380.0, left + 250.0], [deckBottom, deckBottom, waterline + 40.0, waterline + 250.0, waterline + 360.0, waterline + 250.0, waterline + 40.0], 7);
    g.setFill(Color.web("#263945"));
    g.fillPolygon([left + 120.0, right - 120.0, right - 330.0, 3000.0, left + 330.0], [deckBottom + 45.0, deckBottom + 45.0, waterline + 18.0, waterline + 235.0, waterline + 18.0], 5);
    g.setStroke(Color.web("#6A8190", 0.68));
    g.setLineWidth(12.0);
    g.strokeLine(left + 180.0, deckBottom + 86.0, right - 180.0, deckBottom + 86.0);
    g.setStroke(Color.web("#E0AC39", 0.72));
    g.setLineWidth(7.0);
    g.strokeLine(left + 260.0, deckBottom + 120.0, right - 260.0, deckBottom + 120.0);
    g.setFill(Color.web("#A6CEDB", 0.34));
    for (let x = left + 360.0; x < right - 300.0; x += 260.0) {
      g.fillRoundRect(x, deckBottom + 165.0, 94.0, 28.0, 12.0, 12.0);
    }
  }
  drawTitanDockCommandTower(g) {
    let x = 3000.0;
    let baseY = this.battlefieldIslandY;
    g.setFill(Color.web("#121F29"));
    g.fillPolygon([x - 330.0, x - 240.0, x + 240.0, x + 330.0], [baseY, baseY - 680.0, baseY - 680.0, baseY], 4);
    g.setFill(Color.web("#314754"));
    g.fillRoundRect(x - 205.0, baseY - 720.0, 410.0, 130.0, 30.0, 30.0);
    g.setFill(Color.web("#8FD4E5", 0.54));
    for (let window = -2; window <= 2; window++) {
      g.fillRoundRect(x + window * 72.0 - 23.0, baseY - 682.0, 46.0, 34.0, 9.0, 9.0);
    }
    g.setStroke(Color.web("#506B7A"));
    g.setLineWidth(18.0);
    g.strokeLine(x, baseY - 720.0, x, baseY - 1220.0);
    g.setStroke(Color.web("#D9A52E", 0.78));
    g.setLineWidth(7.0);
    g.strokeLine(x - 170.0, baseY - 850.0, x + 170.0, baseY - 850.0);
  }
  drawTitanDockDeck(g, p) {
    let mainDeck = Math.abs(p.x - this.battlefieldIslandX) < 1.0 && Math.abs(p.w - this.battlefieldIslandW) < 1.0;
    g.setFill(Color.web(mainDeck ? "#253944" : "#2D424D"));
    g.fillRoundRect(p.x, p.y, p.w, p.h, mainDeck ? 18.0 : 13.0, mainDeck ? 18.0 : 13.0);
    g.setFill(Color.web(mainDeck ? "#5B7480" : "#526A75", 0.78));
    g.fillRoundRect(p.x + 10.0, p.y + 8.0, Math.max(18.0, p.w - 20.0), Math.max(8.0, p.h * 0.27), 11.0, 11.0);
    g.setStroke(Color.web(mainDeck ? "#D9A735" : "#92A9B1", mainDeck ? 0.88 : 0.74));
    g.setLineWidth(mainDeck ? 7.0 : 5.0);
    g.strokeRoundRect(p.x, p.y, p.w, p.h, mainDeck ? 18.0 : 13.0, mainDeck ? 18.0 : 13.0);
    g.setStroke(Color.web("#14232C", 0.76));
    g.setLineWidth(4.0);
    for (let seamX = p.x + 120.0; seamX < p.x + p.w; seamX += 150.0) {
      g.strokeLine(seamX, p.y + 8.0, seamX - 10.0, p.y + p.h - 7.0);
    }
  }
  drawTitanDockCannon(g, pulse) {
    let muzzleX = this.dockShipCannonMuzzleX();
    let muzzleY = this.dockShipCannonMuzzleY();
    g.setFill(Color.web("#15242D"));
    g.fillOval(muzzleX - 95.0, muzzleY - 78.0, 190.0, 150.0);
    g.setStroke(Color.web("#536B77"));
    g.setLineWidth(34.0);
    g.strokeLine(muzzleX + 28.0, muzzleY - 12.0, muzzleX - 145.0, muzzleY - 42.0);
    g.setStroke(Color.web("#91A8B1"));
    g.setLineWidth(10.0);
    g.strokeLine(muzzleX + 18.0, muzzleY - 18.0, muzzleX - 144.0, muzzleY - 46.0);
    if (this.dockShipBomb !== null && !this.dockShipBomb.exploded) {
      g.setFill(Color.web("#FFCA4A", 0.2 + pulse * 0.32));
      g.fillOval(muzzleX - 194.0, muzzleY - 82.0, 105.0, 74.0);
    }
  }
  drawTitanDockLever(g) {
    let ready = this.dockLeverCooldown <= 0;
    let baseY = this.dockLeverY + 26.0;
    g.setFill(ready ? Color.web("#DCA72E") : Color.web("#526773"));
    g.fillRoundRect(this.dockLeverX - 38.0, baseY - 12.0, 76.0, 24.0, 11.0, 11.0);
    g.setStroke(Color.web("#101922"));
    g.setLineWidth(5.0);
    let tipX = this.dockLeverX + (ready ? 20.0 : -20.0);
    let tipY = this.dockLeverY - (ready ? 24.0 : 38.0);
    g.strokeLine(this.dockLeverX, baseY - 3.0, tipX, tipY);
    g.setFill(ready ? Color.web("#FFE082") : Color.web("#B0BEC5"));
    g.fillOval(tipX - 9.0, tipY - 9.0, 18.0, 18.0);
    g.setFont(Font.font("Consolas", 'BOLD', 20.0));
    g.setFill(Color.web("#FFF8E1", ready ? 0.86 : 0.52));
    g.fillText(ready ? "TITAN CANNON" : "CANNON RELOADING", this.dockLeverX - 94.0, this.dockLeverY - 28.0);
  }
  drawTitanDockWarningLamps(g, pulse) {
    g.setFill(Color.web("#FFCA4A", pulse));
    for (let x of [650.0, 1650.0, 2520.0, 3480.0, 4350.0, 5350.0]) {
      g.fillOval(x - 12.0, this.battlefieldIslandY + 28.0, 24.0, 24.0);
      g.setFill(Color.web("#FFCA4A", pulse * 0.2));
      g.fillOval(x - 42.0, this.battlefieldIslandY - 2.0, 84.0, 84.0);
      g.setFill(Color.web("#FFCA4A", pulse));
    }
  }
  drawPrisonArena(g, ambientFx) {
    let presentationSeconds = ambientFx ? (this.seconds * 1e9) / 1.0E9 : 0.0;
    let presentationMillis = Math.trunc((presentationSeconds * 1000.0));
    let sky = new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#020710")), new Stop(0.58, Color.web("#0A2540")), new Stop(1.0, Color.web("#31506A")));
    g.setFill(sky);
    g.fillRect(0, 0, 6000, 3000);
    g.setFill(Color.web("#D8F2FF", 0.68));
    for (let star = 0; star < 38; star++) {
      let sx = 90 + mod(star * 947, Math.trunc(6000) - 180);
      let sy = 38 + mod(star * 313, 500);
      let sr = star % 7 === 0 ? 8.0 : 4.0;
      g.fillOval(sx, sy, sr, sr);
    }
    g.setFill(Color.web("#D8ECF7", 0.22));
    g.fillOval(4870, 90, 330, 330);
    g.setFill(Color.web("#08131F", 0.94));
    for (let building = 0; building < 18; building++) {
      let bx = building * 350.0 - 80.0;
      let bh = 150.0 + mod(building * 137, 330);
      g.fillRect(bx, 650 - bh, 280, bh);
      g.setFill(Color.web("#FFD54F", 0.28));
      for (let window = 0; window < 3; window++) {
        g.fillRect(bx + 38 + window * 78, 610 - bh, 26, 16);
      }
      g.setFill(Color.web("#08131F", 0.94));
    }
    let wall = new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#17252F")), new Stop(0.56, Color.web("#202F39")), new Stop(1.0, Color.web("#111A20")));
    g.setFill(wall);
    g.fillRect(0, 510, 6000, Stage.PRISON_MAIN_Y - 510);
    g.setStroke(Color.web("#41535F", 0.6));
    g.setLineWidth(5);
    for (let y = 560; y < Stage.PRISON_MAIN_Y; y += 190) {
      g.strokeLine(0, y, 6000, y);
      let offset = (Math.trunc((y / 190)) & 1) === 0 ? 0 : 150;
      for (let x = offset; x < 6000; x += 300) {
        g.strokeLine(x, y, x, Math.min(Stage.PRISON_MAIN_Y, y + 190));
      }
    }
    this.drawPrisonStructuralFrame(g);
    this.drawPrisonBrokenRoof(g);
    this.drawPrisonCellBank(g, 180, 700, false);
    this.drawPrisonCellBank(g, 6000 - 180, 700, true);
    this.drawPrisonControlGate(g);
    let leftTarget = 520 + (0.5 + 0.5 * Math.sin(presentationSeconds * 0.48)) * 2100;
    let centerTarget = 1300 + (0.5 + 0.5 * Math.sin(presentationSeconds * 0.36 + 2.1)) * 3400;
    let rightTarget = 3380 + (0.5 + 0.5 * Math.sin(presentationSeconds * 0.53 + 4.2)) * 2100;
    this.drawPrisonSearchlight(g, 840, 285, leftTarget, Color.web("#B3E5FC"));
    this.drawPrisonSearchlight(g, 3000, 170, centerTarget, Color.web("#E1F5FE"));
    this.drawPrisonSearchlight(g, 5160, 285, rightTarget, Color.web("#B3E5FC"));
    g.setStroke(Color.web("#0B1115"));
    g.setLineWidth(18);
    g.strokeLine(0, 650, 6000, 650);
    g.setLineWidth(10);
    g.strokeLine(0, 1960, 2160, 1960);
    g.strokeLine(3840, 1960, 6000, 1960);
    for (let lamp = 0; lamp < 7; lamp++) {
      let lx = 420 + lamp * 860.0;
      let flashOn = !ambientFx || ((presentationMillis / 420 + lamp) & 1) === 0;
      g.setFill(Color.web("#3A1014"));
      g.fillRoundRect(lx - 40, 590, 80, 42, 12, 12);
      g.setFill(Color.web("#FF1744", flashOn ? 0.9 : 0.24));
      g.fillOval(lx - 22, 594, 44, 32);
    }
    this.drawPrisonPlatforms(g);
    this.drawPrisonFloor(g);
    for (let lever = 0; lever < Stage.PRISON_LEVER_X.length; lever++) {
      if (this.enabled) this.drawPrisonLever(g, lever);
    }
    if (ambientFx && !(this.prisonerRushes.length === 0)) {
      let alarm = 0.045 + 0.025 * (0.5 + 0.5 * Math.sin(presentationSeconds * 7.0));
      g.setFill(Color.web("#FF1744", alarm));
      g.fillRect(0, 0, 6000, Stage.PRISON_MAIN_Y + Stage.PRISON_MAIN_H);
    }
  }
  drawPrisonStructuralFrame(g) {
    let columns = [760.0, 1920.0, 4080.0, 5240.0];
    g.setStroke(Color.web("#0A1116", 0.98));
    g.setLineWidth(78.0);
    for (let x of columns) { g.strokeLine(x, 500, x, Stage.PRISON_MAIN_Y + 12); }
    g.setStroke(Color.web("#526774", 0.55));
    g.setLineWidth(8.0);
    for (let x of columns) {
      g.strokeLine(x - 25, 510, x - 25, Stage.PRISON_MAIN_Y);
      g.strokeLine(x + 25, 510, x + 25, Stage.PRISON_MAIN_Y);
    }
    g.setStroke(Color.web("#0C151B"));
    g.setLineWidth(48.0);
    g.strokeLine(0, 1110, 2110, 1110);
    g.strokeLine(3890, 1110, 6000, 1110);
    g.strokeLine(0, 1710, 2110, 1710);
    g.strokeLine(3890, 1710, 6000, 1710);
    g.setStroke(Color.web("#465B67", 0.5));
    g.setLineWidth(6.0);
    g.strokeLine(0, 1092, 2110, 1092);
    g.strokeLine(3890, 1092, 6000, 1092);
    g.strokeLine(0, 1692, 2110, 1692);
    g.strokeLine(3890, 1692, 6000, 1692);
    this.drawPrisonRearBrace(g, 760, 1110, 1920, 1710);
    this.drawPrisonRearBrace(g, 1920, 1110, 760, 1710);
    this.drawPrisonRearBrace(g, 4080, 1110, 5240, 1710);
    this.drawPrisonRearBrace(g, 5240, 1110, 4080, 1710);
  }
  drawPrisonRearBrace(g, x1, y1, x2, y2) {
    g.setStroke(Color.web("#263943", 0.58));
    g.setLineWidth(22.0);
    g.strokeLine(x1, y1, x2, y2);
    g.setStroke(Color.web("#607D8B", 0.24));
    g.setLineWidth(5.0);
    g.strokeLine(x1, y1, x2, y2);
  }
  drawPrisonBrokenRoof(g) {
    g.setFill(Color.web("#070C10"));
    g.fillPolygon([0, 0, 2080, 2080, 1940, 1860, 1720, 1590, 1430, 1290, 0], [0, 390, 390, 160, 255, 180, 335, 230, 410, 315, 510], 11);
    g.fillPolygon([6000, 6000, 3920, 3920, 4060, 4140, 4280, 4410, 4570, 4710, 6000], [0, 390, 390, 160, 255, 180, 335, 230, 410, 315, 510], 11);
    g.setStroke(Color.web("#546E7A"));
    g.setLineWidth(22);
    g.strokeLine(0, 430, 1310, 430);
    g.strokeLine(4690, 430, 6000, 430);
    g.strokeLine(1550, 255, 2160, 610);
    g.strokeLine(4450, 255, 3840, 610);
    g.setStroke(Color.web("#90A4AE", 0.72));
    g.setLineWidth(8);
    let rebarX = [1420, 1690, 1960, 4040, 4310, 4580];
    for (let i = 0; i < rebarX.length; i++) {
      let x = rebarX[i];
      let direction = x < 6000 / 2.0 ? 1.0 : -1.0;
      g.strokeLine(x, 300 + (i % 3) * 45, x + direction * 70, 540 + (i % 2) * 80);
    }
    g.setFill(Color.web("#111B21"));
    g.fillPolygon([2140, 2360, 2500, 2250], [390, 390, 560, 520], 4);
    g.fillPolygon([3860, 3640, 3500, 3750], [390, 390, 560, 520], 4);
    g.setStroke(Color.web("#607D8B", 0.72));
    g.setLineWidth(12.0);
    g.strokeLine(2080, 390, 2520, 590);
    g.strokeLine(3920, 390, 3480, 590);
    g.setFill(Color.web("#101920"));
    g.fillPolygon([2360, 2510, 2460, 2300], [90, 165, 310, 220], 4);
    g.fillPolygon([3540, 3690, 3700, 3500], [120, 70, 245, 315], 4);
    g.setStroke(Color.web("#78909C", 0.58));
    g.setLineWidth(6);
    g.strokeLine(2430, 0, 2405, 135);
    g.strokeLine(3605, 0, 3620, 118);
  }
  drawPrisonControlGate(g) {
    let gateX = 2260;
    let gateY = 800;
    let gateW = 1480;
    let gateH = Stage.PRISON_MAIN_Y - gateY;
    g.setFill(Color.web("#0A1116"));
    g.fillPolygon([gateX - 150, gateX + 100, gateX + 100, gateX - 55], [gateY + 170, gateY, Stage.PRISON_MAIN_Y, Stage.PRISON_MAIN_Y], 4);
    g.fillPolygon([gateX + gateW + 150, gateX + gateW - 100, gateX + gateW - 100, gateX + gateW + 55], [gateY + 170, gateY, Stage.PRISON_MAIN_Y, Stage.PRISON_MAIN_Y], 4);
    g.setStroke(Color.web("#607D8B", 0.62));
    g.setLineWidth(10.0);
    g.strokeLine(gateX - 110, gateY + 190, gateX + 45, Stage.PRISON_MAIN_Y);
    g.strokeLine(gateX + gateW + 110, gateY + 190, gateX + gateW - 45, Stage.PRISON_MAIN_Y);
    g.setFill(Color.web("#0B141A"));
    g.fillRoundRect(gateX, gateY, gateW, gateH, 34, 34);
    g.setStroke(Color.web("#50636F"));
    g.setLineWidth(12);
    g.strokeRoundRect(gateX, gateY, gateW, gateH, 34, 34);
    g.setFill(Color.web("#05090C"));
    g.fillRoundRect(gateX + 190, gateY + 330, gateW - 380, gateH - 360, 24, 24);
    g.setStroke(Color.web("#263A45"));
    g.setLineWidth(8);
    for (let seam = 1; seam < 4; seam++) {
      let sx = gateX + 190 + seam * (gateW - 380) / 4.0;
      g.strokeLine(sx, gateY + 340, sx, gateY + gateH - 40);
    }
    g.setStroke(Color.web("#3B4E58", 0.7));
    g.setLineWidth(5.0);
    for (let row = 0; row < 5; row++) {
      let sy = gateY + 410 + row * 220.0;
      g.strokeLine(gateX + 205, sy, gateX + gateW - 205, sy);
    }
    g.setFill(Color.web("#101E25"));
    for (let side = 0; side < 2; side++) {
      let panelX = side === 0 ? gateX + 38 : gateX + gateW - 158;
      for (let row = 0; row < 4; row++) {
        let panelY = gateY + 330 + row * 260.0;
        g.fillRoundRect(panelX, panelY, 120, 180, 12, 12);
        g.setStroke(Color.web("#455A64", 0.64));
        g.setLineWidth(5.0);
        g.strokeRoundRect(panelX, panelY, 120, 180, 12, 12);
      }
    }
    g.setFill(Color.web("#081018"));
    g.fillRoundRect(gateX + 350, gateY + 80, gateW - 700, 190, 22, 22);
    g.setStroke(Color.web("#00BCD4", 0.75));
    g.setLineWidth(5);
    g.strokeRoundRect(gateX + 350, gateY + 80, gateW - 700, 190, 22, 22);
    g.setFill(Color.web("#00BCD4", 0.72));
    g.fillOval(6000 / 2.0 - 68, gateY + 108, 136, 136);
    g.setFill(Color.web("#041016"));
    g.fillOval(6000 / 2.0 - 34, gateY + 142, 68, 68);
    g.setStroke(Color.web("#8FE6F0", 0.82));
    g.setLineWidth(7.0);
    g.strokeArc(6000 / 2.0 - 31, gateY + 147, 62, 56, 22, 136, 'OPEN');
    g.strokeLine(6000 / 2.0 - 20, gateY + 175, 6000 / 2.0 - 20, gateY + 208);
    g.strokeLine(6000 / 2.0 + 20, gateY + 175, 6000 / 2.0 + 20, gateY + 208);
  }
  drawPrisonSearchlight(g, originX, originY, targetX, beamColor) {
    let targetHalfWidth = 280.0;
    g.setFill(beamColor.deriveColor(0, 1, 1, 0.075));
    g.fillPolygon([originX - 18, originX + 18, targetX + targetHalfWidth, targetX - targetHalfWidth], [originY, originY, Stage.PRISON_MAIN_Y, Stage.PRISON_MAIN_Y], 4);
    g.setFill(beamColor.deriveColor(0, 1, 1, 0.055));
    g.fillPolygon([originX - 7, originX + 7, targetX + 125, targetX - 125], [originY, originY, Stage.PRISON_MAIN_Y, Stage.PRISON_MAIN_Y], 4);
    g.setStroke(beamColor.deriveColor(0, 1, 1, 0.2));
    g.setLineWidth(4);
    g.strokeLine(originX, originY, targetX, Stage.PRISON_MAIN_Y);
    g.setFill(beamColor.deriveColor(0, 1, 1, 0.13));
    g.fillOval(targetX - 250, Stage.PRISON_MAIN_Y - 38, 500, 76);
    g.setFill(Color.web("#101A21"));
    g.fillRoundRect(originX - 62, originY - 34, 124, 68, 30, 30);
    g.setStroke(Color.web("#90A4AE"));
    g.setLineWidth(7);
    g.strokeRoundRect(originX - 62, originY - 34, 124, 68, 30, 30);
    g.setFill(beamColor.deriveColor(0, 1, 1, 0.88));
    g.fillOval(originX - 22, originY - 13, 44, 26);
    g.setFill(Color.web("#263943"));
    g.fillRect(originX - 18, originY - 58, 36, 26);
  }
  drawPrisonFloor(g) {
    let foundation = new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#263842")), new Stop(0.42, Color.web("#121D23")), new Stop(1.0, Color.web("#05090C")));
    g.setFill(foundation);
    g.fillRect(0, Stage.PRISON_MAIN_Y, 6000, 3000 - Stage.PRISON_MAIN_Y);
    g.setFill(Color.web("#334953"));
    g.fillRect(0, Stage.PRISON_MAIN_Y, 6000, Stage.PRISON_MAIN_H);
    g.setFill(Color.web("#10191E"));
    g.fillRect(0, Stage.PRISON_MAIN_Y + 30, 6000, 16);
    g.setStroke(Color.web("#90A4AE"));
    g.setLineWidth(7);
    g.strokeLine(0, Stage.PRISON_MAIN_Y, 6000, Stage.PRISON_MAIN_Y);
    g.setStroke(Color.web("#FFB300", 0.82));
    g.setLineWidth(12);
    for (let x = -40; x < 6000; x += 240) {
      g.strokeLine(x, Stage.PRISON_MAIN_Y + 68, x + 86, Stage.PRISON_MAIN_Y + 68);
    }
    g.setFill(Color.web("#05090C"));
    for (let grateX = 500; grateX < 6000 - 400; grateX += 1000) {
      g.fillRoundRect(grateX, Stage.PRISON_MAIN_Y + 108, 500, 90, 12, 12);
      g.setStroke(Color.web("#455A64"));
      g.setLineWidth(5);
      for (let bar = 0; bar < 8; bar++) {
        let gx = grateX + 32 + bar * 60;
        g.strokeLine(gx, Stage.PRISON_MAIN_Y + 120, gx, Stage.PRISON_MAIN_Y + 184);
      }
    }
  }
  drawPrisonPlatforms(g) {
    for (let platform of this.platforms) {
      if (platform.y >= Stage.PRISON_MAIN_Y - 5.0) {
        continue;
      }
      this.drawPrisonCatwalkSupports(g, platform);
      let steel = new LinearGradient(0, 0, 0, 1, true, 'NO_CYCLE', new Stop(0.0, Color.web("#6F8791")), new Stop(0.2, Color.web("#344A55")), new Stop(1.0, Color.web("#0B151B")));
      g.setFill(steel);
      g.fillRect(platform.x, platform.y, platform.w, platform.h);
      g.setStroke(Color.web("#90A4AE"));
      g.setLineWidth(7);
      g.strokeLine(platform.x, platform.y, platform.x + platform.w, platform.y);
      g.strokeLine(platform.x, platform.y + platform.h, platform.x + platform.w, platform.y + platform.h);
      g.setStroke(Color.web("#C5D5DC", 0.52));
      g.setLineWidth(4);
      g.strokeLine(platform.x + 20, platform.y + 12, platform.x + platform.w - 20, platform.y + 12);
      g.setFill(Color.web("#AFC0C8", 0.72));
      let rivets = Math.max(2, Math.trunc((platform.w / 170.0)));
      for (let rivet = 1; rivet <= rivets; rivet++) {
        let rx = platform.x + rivet * platform.w / (rivets + 1.0);
        g.fillOval(rx - 5, platform.y + platform.h / 2.0 - 5, 10, 10);
      }
      g.setStroke(Color.web("#526A76", 0.7));
      g.setLineWidth(5.0);
      let trussBays = Math.max(2, Math.trunc(Math.round(platform.w / 240.0)));
      let bayWidth = platform.w / trussBays;
      for (let bay = 0; bay < trussBays; bay++) {
        let x = platform.x + bay * bayWidth;
        if ((bay & 1) === 0) {
          g.strokeLine(x, platform.y + platform.h, x + bayWidth, platform.y);
        } else {
          g.strokeLine(x, platform.y, x + bayWidth, platform.y + platform.h);
        }
      }
    }
  }
  drawPrisonCatwalkSupports(g, platform) {
    let centerX = platform.x + platform.w * 0.5;
    let relativeY = platform.y - Stage.PRISON_MAIN_Y;
    g.setStroke(Color.web("#17262E", 0.96));
    if (relativeY > -430.0) {
      let left = platform.x + Math.min(140.0, platform.w * 0.2);
      let right = platform.x + platform.w - Math.min(140.0, platform.w * 0.2);
      g.setLineWidth(34.0);
      g.strokeLine(left, platform.y + platform.h, left + 18.0, Stage.PRISON_MAIN_Y);
      g.strokeLine(right, platform.y + platform.h, right - 18.0, Stage.PRISON_MAIN_Y);
      g.setStroke(Color.web("#708793", 0.52));
      g.setLineWidth(7.0);
      g.strokeLine(left, platform.y + platform.h, left + 18.0, Stage.PRISON_MAIN_Y);
      g.strokeLine(right, platform.y + platform.h, right - 18.0, Stage.PRISON_MAIN_Y);
      g.strokeLine(left, platform.y + platform.h, right - 18.0, Stage.PRISON_MAIN_Y);
      g.strokeLine(right, platform.y + platform.h, left + 18.0, Stage.PRISON_MAIN_Y);
    } else { if (platform.w > 1000.0) {
      g.setLineWidth(42.0);
      g.strokeLine(platform.x + 120, platform.y + platform.h, 2310, Stage.PRISON_MAIN_Y - 55.0);
      g.strokeLine(platform.x + platform.w - 120, platform.y + platform.h, 3690, Stage.PRISON_MAIN_Y - 55.0);
      g.setStroke(Color.web("#718996", 0.54));
      g.setLineWidth(8.0);
      g.strokeLine(platform.x + 120, platform.y + platform.h, 2310, Stage.PRISON_MAIN_Y - 55.0);
      g.strokeLine(platform.x + platform.w - 120, platform.y + platform.h, 3690, Stage.PRISON_MAIN_Y - 55.0);
    } else { if (Math.abs(centerX - 6000 * 0.5) < 420.0) {
      g.setLineWidth(24.0);
      g.strokeLine(platform.x + 95, platform.y, platform.x + 95, 780.0);
      g.strokeLine(platform.x + platform.w - 95, platform.y, platform.x + platform.w - 95, 780.0);
      g.setStroke(Color.web("#78909C", 0.6));
      g.setLineWidth(6.0);
      g.strokeLine(platform.x + 95, platform.y, platform.x + 95, 780.0);
      g.strokeLine(platform.x + platform.w - 95, platform.y, platform.x + platform.w - 95, 780.0);
    } else {
      let leftWing = centerX < 6000 * 0.5;
      let wallX = leftWing ? 1930.0 : 4070.0;
      let nearX = leftWing ? platform.x + platform.w - 36.0 : platform.x + 36.0;
      g.setLineWidth(40.0);
      g.strokeLine(nearX, platform.y + platform.h, wallX, platform.y + 360.0);
      g.setStroke(Color.web("#78909C", 0.54));
      g.setLineWidth(8.0);
      g.strokeLine(nearX, platform.y + platform.h, wallX, platform.y + 360.0);
    } } }
  }
  drawPrisonCellBank(g, edgeX, topY, faceLeft) {
    let direction = faceLeft ? -1.0 : 1.0;
    let backingX = faceLeft ? edgeX - 1380.0 : edgeX;
    g.setFill(Color.web("#0B141A", 0.92));
    g.fillRect(backingX - 28, topY - 48, 1436, 1368);
    g.setStroke(Color.web("#3C505B", 0.72));
    g.setLineWidth(13.0);
    g.strokeRect(backingX - 28, topY - 48, 1436, 1368);
    for (let tier = 0; tier < 2; tier++) {
      let y = topY + tier * 520.0;
      for (let cell = 0; cell < 4; cell++) {
        let x = edgeX + direction * cell * 360.0;
        if (faceLeft) { x -= 300.0; }
        g.setFill(Color.web("#050A0D"));
        g.fillRoundRect(x, y, 300, 310, 16, 16);
        g.setStroke(Color.web("#607D8B"));
        g.setLineWidth(10);
        for (let bar = 0; bar < 6; bar++) {
          let bx = x + 22 + bar * 51;
          g.strokeLine(bx, y + 8, bx, y + 302);
        }
        g.setStroke(Color.web("#37474F"));
        g.setLineWidth(8);
        g.strokeRoundRect(x, y, 300, 310, 16, 16);
        g.setFill(Color.web("#FFB300", 0.48));
        g.fillRect(x + 30, y + 260, 62, 12);
      }
    }
    g.setFill(Color.web("#263943"));
    g.fillRect(backingX - 20, topY + 360, 1420, 58);
    g.fillRect(backingX - 20, topY + 880, 1420, 58);
    g.setStroke(Color.web("#90A4AE", 0.58));
    g.setLineWidth(7.0);
    g.strokeLine(backingX - 20, topY + 360, backingX + 1400, topY + 360);
    g.strokeLine(backingX - 20, topY + 880, backingX + 1400, topY + 880);
    for (let post = 0; post <= 7; post++) {
      let x = backingX + post * 200.0;
      g.strokeLine(x, topY + 360, x, topY + 418);
      g.strokeLine(x, topY + 880, x, topY + 938);
    }
  }
  drawPrisonLever(g, lever) {
    let x = Stage.PRISON_LEVER_X[lever];
    let y = Stage.PRISON_LEVER_Y;
    let ready = this.prisonLeverCooldowns[lever] <= 0;
    g.setFill(Color.web("#111A20"));
    g.fillRoundRect(x - 58, y - 7, 116, 72, 14, 14);
    g.setStroke(ready ? Color.web("#FFD54F") : Color.web("#546E7A"));
    g.setLineWidth(7);
    g.strokeRoundRect(x - 58, y - 7, 116, 72, 14, 14);
    let handleX = x + (ready ? (lever === 0 ? 23 : -23) : 0);
    let handleY = y - (ready ? 45 : 22);
    g.strokeLine(x, y + 14, handleX, handleY);
    g.setFill(ready ? Color.web("#FFCA28") : Color.web("#78909C"));
    g.fillOval(handleX - 15, handleY - 15, 30, 30);
    g.setTextAlign('CENTER');
    g.setFont(Font.font("Consolas", 'BOLD', 19));
    g.setFill(ready ? Color.web("#FFF8E1") : Color.web("#90A4AE"));
    let label = ready ? "RELEASE" : "LOCKED " + Math.trunc(Math.ceil(this.prisonLeverCooldowns[lever] / 60.0)) + "s";
    g.fillText(label, x, y - 70);
    g.setTextAlign('LEFT');
    let gateX = Stage.PRISON_CELL_X[lever];
    let openProgress = this.prisonLeverCooldowns[lever] > Stage.PRISON_LEVER_COOLDOWN_FRAMES - 96 ? (Stage.PRISON_LEVER_COOLDOWN_FRAMES - this.prisonLeverCooldowns[lever]) / 96.0 : 1.0;
    let visibleGateH = 190.0 * clamp(openProgress, 0.0, 1.0);
    g.setFill(Color.web("#050A0D"));
    g.fillRoundRect(gateX - 88, Stage.PRISON_MAIN_Y - 230, 176, 230, 14, 14);
    g.setStroke(Color.web("#90A4AE"));
    g.setLineWidth(8);
    for (let bar = 0; bar < 5; bar++) {
      let bx = gateX - 72 + bar * 36;
      g.strokeLine(bx, Stage.PRISON_MAIN_Y - 230, bx, Stage.PRISON_MAIN_Y - 230 + visibleGateH);
    }
  }
  drawPrisonerRush(g, rush) {
    let feathers = [Color.web("#795548"), Color.web("#607D8B"), Color.web("#455A64"), Color.web("#8D6E63")];
    let feather = feathers[mod(rush.variant, feathers.length)];
    let stride = Math.sin((Stage.PRISON_RUSH_LIFETIME_FRAMES - rush.lifeFrames) * 0.72);
    g.save();
    g.translate(rush.x, rush.y + Math.abs(stride) * 3.0);
    g.scale(rush.direction, 1.0);
    g.setFill(Color.web("#000000", 0.28));
    g.fillOval(-48, 37, 96, 20);
    g.setStroke(Color.web("#CFD8DC", 0.72));
    g.setLineWidth(4);
    for (let line = 0; line < 3; line++) {
      let trail = -70 - line * 34;
      g.strokeLine(trail, -10 + line * 14, trail - 38, -5 + line * 14);
    }
    g.setFill(feather);
    g.fillOval(-42, -34, 82, 76);
    g.setFill(feather.brighter());
    g.fillOval(18, -27, 48, 48);
    g.setFill(Color.web("#F57C00"));
    g.fillPolygon([58, 94, 58], [-15, -2, 9], 3);
    g.setFill(Color.WHITE);
    g.fillOval(35, -25, 25, 25);
    g.setFill(Color.BLACK);
    g.fillOval(44, -18, 12, 12);
    g.setFill(Color.web("#EF6C00"));
    g.fillRoundRect(-30, -4, 62, 32, 18, 18);
    g.setFill(Color.web("#1B1B1B"));
    g.fillRect(-28, 5, 58, 7);
    g.setFill(Color.web("#ECEFF1"));
    g.fillRoundRect(-9, -1, 28, 19, 5, 5);
    g.setFill(Color.web("#263238"));
    g.setFont(Font.font("Consolas", 'BOLD', 11));
    g.fillText("C" + (rush.variant + 3), -4, 13);
    g.setStroke(Color.web("#B0BEC5"));
    g.setLineWidth(5);
    g.strokeLine(-18, 32, -26 + stride * 13, 47);
    g.strokeLine(13, 31, 20 - stride * 13, 47);
    g.strokeOval(-36, 38, 20, 12);
    g.strokeLine(-16, 44, -2, 44);
    g.restore();
  }
  drawPiranhaHazard(g, piranha) {
    let dir = piranha.vx >= 0 ? 1.0 : -1.0;
    let bodyW = 56;
    let bodyH = 31;
    let x = piranha.x;
    let y = piranha.y;
    let bitePulse = piranha.biteCooldown > 0 ? 1.0 : 0.0;
    let breach = clamp(piranha.breachCooldown / 48.0, 0.0, 1.0);
    let swim = Math.sin(piranha.age * 0.34);
    let mouthOpen = 0.2 + bitePulse * 0.58 + Math.max(0.0, swim) * 0.1;
    g.save();
    g.setFill(Color.web("#0A1A20", 0.26));
    g.fillOval(x - bodyW * 0.58, y + bodyH * 0.36, bodyW * 1.18, bodyH * 0.32);
    if (breach > 0.0) {
      g.setStroke(Color.web("#B3E5FC", 0.2 + breach * 0.18));
      g.setLineWidth(2.0);
      g.strokeArc(x - bodyW * 0.72, y + bodyH * 0.18, bodyW * 1.44, bodyH * 0.72, 200, 140, 'OPEN');
      g.setFill(Color.web("#E1F5FE", 0.12 + breach * 0.16));
      g.fillOval(x - bodyW * 0.46, y + bodyH * 0.28, bodyW * 0.92, bodyH * 0.2);
    }
    for (let i = 1; i <= 3; i++) {
      let trailX = x - dir * (bodyW * (0.42 + i * 0.16));
      g.setStroke(Color.web("#80DEEA", 0.1 - i * 0.018));
      g.setLineWidth(1.4);
      g.strokeArc(trailX - bodyW * 0.32, y + bodyH * (0.14 + i * 0.02), bodyW * 0.62, bodyH * 0.4, 210, 112, 'OPEN');
    }
    g.translate(x, y + swim * 1.2);
    g.scale(dir, 1.0);
    g.setFill(Color.web("#8E0000"));
    g.fillPolygon([-bodyW * 0.42, -bodyW * 0.78, -bodyW * 0.48], [0, -bodyH * 0.48, bodyH * 0.44], 3);
    g.setStroke(Color.web("#260507", 0.85));
    g.setLineWidth(2.0);
    g.strokePolygon([-bodyW * 0.42, -bodyW * 0.78, -bodyW * 0.48], [0, -bodyH * 0.48, bodyH * 0.44], 3);
    g.setFill(Color.web("#EF5350"));
    g.fillPolygon([-bodyW * 0.02, bodyW * 0.14, bodyW * 0.32], [-bodyH * 0.32, -bodyH * 0.66, -bodyH * 0.22], 3);
    g.setFill(Color.web("#C62828"));
    g.fillOval(-bodyW * 0.52, -bodyH * 0.5, bodyW * 0.95, bodyH);
    g.setStroke(Color.web("#260507", 0.88));
    g.setLineWidth(2.3);
    g.strokeOval(-bodyW * 0.52, -bodyH * 0.5, bodyW * 0.95, bodyH);
    g.setFill(Color.web("#FF8A80", 0.72));
    g.fillOval(-bodyW * 0.2, -bodyH * 0.42, bodyW * 0.4, bodyH * 0.42);
    g.setStroke(Color.web("#FFCDD2", 0.5));
    g.setLineWidth(1.5);
    g.strokeArc(-bodyW * 0.3, -bodyH * 0.35, bodyW * 0.52, bodyH * 0.52, 20, 110, 'OPEN');
    g.setFill(Color.web("#8E0000"));
    g.fillPolygon([-bodyW * 0.1, -bodyW * 0.22, -bodyW * 0.02], [bodyH * 0.48, bodyH * 0.78, bodyH * 0.56], 3);
    g.setFill(Color.web("#6D0000"));
    g.fillPolygon([-bodyW * 0.36, -bodyW * 0.52, -bodyW * 0.3], [bodyH * 0.16, bodyH * 0.36, bodyH * 0.32], 3);
    let jawX = bodyW * 0.19;
    let topLipY = -bodyH * (0.13 + mouthOpen * 0.28);
    let bottomLipY = bodyH * (0.1 + mouthOpen * 0.25);
    g.setFill(Color.web("#B71C1C"));
    g.fillPolygon([jawX - bodyW * 0.08, bodyW * 0.58, bodyW * 0.34, jawX - bodyW * 0.04], [-bodyH * 0.3, topLipY, -bodyH * 0.02, bodyH * 0.04], 4);
    g.fillPolygon([jawX - bodyW * 0.08, bodyW * 0.6, bodyW * 0.34, jawX - bodyW * 0.04], [bodyH * 0.26, bottomLipY, bodyH * 0.02, -bodyH * 0.02], 4);
    g.setStroke(Color.web("#260507", 0.88));
    g.setLineWidth(2.0);
    g.strokeLine(jawX - bodyW * 0.05, topLipY, bodyW * 0.55, -bodyH * 0.02);
    g.strokeLine(jawX - bodyW * 0.05, bottomLipY, bodyW * 0.55, bodyH * 0.02);
    g.setFill(Color.web("#FFFDE7"));
    for (let i = 0; i < 4; i++) {
      let tx = bodyW * (0.24 + i * 0.075);
      let tooth = i % 2 === 0 ? 6.0 : 5.0;
      g.fillPolygon([tx, tx + 3.6, tx + 7.2], [topLipY + 1.0, topLipY + tooth, topLipY + 1.0], 3);
      g.fillPolygon([tx + 2.0, tx + 5.6, tx + 9.2], [bottomLipY - 1.0, bottomLipY - tooth, bottomLipY - 1.0], 3);
    }
    g.setFill(Color.web("#FFFDE7"));
    g.fillOval(bodyW * 0.02, -bodyH * 0.32, 8.0, 8.0);
    g.setFill(Color.web("#111111"));
    g.fillOval(bodyW * 0.04, -bodyH * 0.3, 4.2, 4.2);
    g.setFill(Color.web("#FFFFFF", 0.88));
    g.fillOval(bodyW * 0.055, -bodyH * 0.29, 1.4, 1.4);
    g.setStroke(Color.web("#FFCDD2", 0.45));
    g.setLineWidth(1.3);
    g.strokeLine(-bodyW * 0.28, -bodyH * 0.2, -bodyW * 0.2, bodyH * 0.22);
    g.strokeLine(-bodyW * 0.17, -bodyH * 0.23, -bodyW * 0.09, bodyH * 0.21);
    if (bitePulse > 0) {
      g.setStroke(Color.web("#FFEB3B", 0.6));
      g.setLineWidth(2.2);
      g.strokeOval(-bodyW * 0.58, -bodyH * 0.74, bodyW * 1.18, bodyH * 1.5);
    }
    g.restore();
  }
  drawDockShipBomb(g, bomb) {
    if (bomb === null) { return; }
    let pulse = 0.5 + 0.5 * Math.sin((this.seconds * 1000) / 95.0);
    if (!bomb.exploded) {
      let warningRadius = Stage.DOCK_BOMB_WARNING_RADIUS + pulse * 10.0;
      let telegraphAlpha = bomb.fired ? 0.2 : 0.28 + (1.0 - Math.max(0, bomb.launchDelayFrames) / Stage.DOCK_BOMB_LOCKON_FRAMES) * 0.22;
      g.setFill(Color.web("#D50000", telegraphAlpha * 0.38));
      g.fillOval(bomb.targetX - warningRadius, bomb.targetY - warningRadius, warningRadius * 2, warningRadius * 2);
      g.setStroke(Color.web("#FF5252", Math.min(0.92, telegraphAlpha + 0.24)));
      g.setLineWidth(4.5);
      g.strokeOval(bomb.targetX - warningRadius, bomb.targetY - warningRadius, warningRadius * 2, warningRadius * 2);
      g.setStroke(Color.web("#FF8A80", Math.min(0.96, telegraphAlpha + 0.3)));
      g.setLineWidth(2.6);
      g.strokeLine(bomb.targetX - warningRadius * 0.72, bomb.targetY, bomb.targetX + warningRadius * 0.72, bomb.targetY);
      g.strokeLine(bomb.targetX, bomb.targetY - warningRadius * 0.72, bomb.targetX, bomb.targetY + warningRadius * 0.72);
    }
    let muzzleX = this.dockShipCannonMuzzleX();
    let muzzleY = this.dockShipCannonMuzzleY();
    if (!bomb.fired) {
      g.setStroke(Color.web("#FF8A80", 0.26 + pulse * 0.12));
      g.setLineWidth(3.2);
      g.setLineDashes(18, 12);
      g.strokeLine(muzzleX, muzzleY, bomb.targetX, bomb.targetY);
      g.setLineDashes();
      let charge = 1.0 - Math.max(0, bomb.launchDelayFrames) / Stage.DOCK_BOMB_LOCKON_FRAMES;
      let chargeRadius = 28 + charge * 40;
      g.setFill(Color.web("#FFB74D", 0.22 + charge * 0.24));
      g.fillOval(muzzleX - chargeRadius, muzzleY - chargeRadius * 0.72, chargeRadius * 2, chargeRadius * 1.44);
      g.setStroke(Color.web("#FFF59D", 0.34 + charge * 0.36));
      g.setLineWidth(3.0);
      g.strokeOval(muzzleX - chargeRadius * 0.78, muzzleY - chargeRadius * 0.52, chargeRadius * 1.56, chargeRadius * 1.04);
      return;
    }
    if (bomb.cannonFlashFrames > 0) {
      let flash = bomb.cannonFlashFrames / Stage.DOCK_BOMB_CANNON_FLASH_FRAMES;
      g.setFill(Color.web("#FFD54F", 0.22 + flash * 0.48));
      g.fillOval(muzzleX - 62, muzzleY - 34, 124, 68);
      g.setFill(Color.web("#FFF8E1", 0.24 + flash * 0.54));
      g.fillPolygon([muzzleX - 8, muzzleX - 88, muzzleX - 30, muzzleX - 108, muzzleX - 24], [muzzleY - 14, muzzleY - 32, muzzleY, muzzleY + 20, muzzleY + 14], 5);
    }
    if (bomb.exploded) {
      let radius = 90 + bomb.explosionFrames * 8;
      g.setFill(Color.web("#FFCA28", 0.28));
      g.fillOval(bomb.x - radius, bomb.y - radius, radius * 2, radius * 2);
      g.setStroke(Color.web("#FFF59D", 0.75));
      g.setLineWidth(4);
      g.strokeOval(bomb.x - radius * 0.78, bomb.y - radius * 0.78, radius * 1.56, radius * 1.56);
      return;
    }
    for (let i = 5; i >= 1; i--) {
      let trailX = bomb.x - bomb.vx * i * 2.1;
      let trailY = bomb.y - bomb.vy * i * 2.1 + Stage.DOCK_BOMB_GRAVITY * i * i * 0.45;
      let size = 16 + i * 5;
      g.setFill(Color.web("#6D4C41", 0.08 + i * 0.06));
      g.fillOval(trailX - size * 0.5, trailY - size * 0.42, size, size * 0.84);
    }
    g.setStroke(Color.web("#6D4C41", 0.56));
    g.setLineWidth(2.6);
    g.strokeLine(bomb.x + 8, bomb.y - 10, bomb.x + 18, bomb.y - 24);
    g.setFill(Color.web("#2B2B2B"));
    g.fillOval(bomb.x - 22, bomb.y - 22, 44, 44);
    g.setStroke(Color.web("#B0BEC5"));
    g.setLineWidth(2.8);
    g.strokeOval(bomb.x - 22, bomb.y - 22, 44, 44);
    g.setFill(Color.web("#FF7043", 0.92));
    g.fillOval(bomb.x + 14, bomb.y - 28, 12, 12);
    g.setFill(Color.web("#FFD180", 0.32));
    g.fillOval(bomb.x - 34, bomb.y - 16, 24, 14);
  }
  applyRazorbillArenaRuntimeEffects() {
    if (this.matchEnded) { return; }
    if (this.selectedMap === 'GLASSWIND_CAUSEWAY') {
      this.applyGlasswindCrosswind();
      return;
    }
    if (this.activeArenaGeometryVariant === 'OBSIDIAN_FOUNDRY') {
      this.applyObsidianFoundryPresses();
      return;
    }
    if (this.selectedMap !== 'WORLDSEAM') { return; }
    for (let slot = 0; slot < this.activePlayers; slot++) {
      if (this.worldseamGateCooldowns[slot] > 0) { this.worldseamGateCooldowns[slot]--; }
      let bird = this.players[slot];
      if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || this.worldseamGateCooldowns[slot] > 0) { continue; }
      let cx = bird.bodyCenterX();
      let cy = bird.bodyCenterY();
      let left = Math.pow((cx - Stage.WORLDSEAM_LEFT_GATE_X) / Stage.WORLDSEAM_GATE_RADIUS_X, 2.0) + Math.pow((cy - Stage.WORLDSEAM_GATE_Y) / Stage.WORLDSEAM_GATE_RADIUS_Y, 2.0) <= 1.0;
      let right = Math.pow((cx - Stage.WORLDSEAM_RIGHT_GATE_X) / Stage.WORLDSEAM_GATE_RADIUS_X, 2.0) + Math.pow((cy - Stage.WORLDSEAM_GATE_Y) / Stage.WORLDSEAM_GATE_RADIUS_Y, 2.0) <= 1.0;
      if (!left && !right) { continue; }
      let destination = left ? Stage.WORLDSEAM_RIGHT_GATE_X : Stage.WORLDSEAM_LEFT_GATE_X;
      let exitOffsetY = clamp(cy - Stage.WORLDSEAM_GATE_Y, -Stage.WORLDSEAM_GATE_RADIUS_Y * 0.7, Stage.WORLDSEAM_GATE_RADIUS_Y * 0.7);
      bird.x = destination - bird.bodyWidth() * 0.5 + (left ? 165.0 : -165.0);
      bird.y = Stage.WORLDSEAM_GATE_Y + exitOffsetY - bird.bodyHeight() * 0.5;
      bird.prevX = bird.x;
      bird.prevY = bird.y;
      this.worldseamGateCooldowns[slot] = Stage.WORLDSEAM_GATE_COOLDOWN_FRAMES;
      this.match.sounds.vary(clips.steamAchievementClip, 0.24, left ? 1.28 : 1.06, 0.0);
    }
  }
  glasswindGustPhase() {
    return mod(Math.trunc((this.simTick % Stage.GLASSWIND_GUST_CYCLE_FRAMES)), Stage.GLASSWIND_GUST_CYCLE_FRAMES);
  }
  isGlasswindGustWarning() {
    let phase = this.glasswindGustPhase();
    return phase >= Stage.GLASSWIND_GUST_WARNING_FRAME && phase < Stage.GLASSWIND_GUST_ACTIVE_FRAME;
  }
  isGlasswindGustActive() {
    let phase = this.glasswindGustPhase();
    return phase >= Stage.GLASSWIND_GUST_ACTIVE_FRAME && phase < Stage.GLASSWIND_GUST_END_FRAME;
  }
  glasswindGustDirection() {
    return ((this.simTick / Stage.GLASSWIND_GUST_CYCLE_FRAMES) & 1) === 0 ? 1 : -1;
  }
  applyGlasswindCrosswind() {
    if (!this.isGlasswindGustActive()) { return; }
    let direction = this.glasswindGustDirection();
    for (let slot = 0; slot < this.activePlayers; slot++) {
      let bird = this.players[slot];
      if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || bird.bodyCenterY() > this.battlefieldIslandY + 70.0) { continue; }
      let altitude = clamp((this.battlefieldIslandY - bird.bodyCenterY()) / 900.0, 0.0, 1.0);
      let exposure = bird.isOnGround() ? Stage.GLASSWIND_GROUNDED_GUST_MULTIPLIER : 0.84 + altitude * 0.3;
      bird.vx = clamp(bird.vx + direction * 0.14 * exposure, -15.5, 15.5);
    }
  }
  obsidianPressPhase(pressIndex) {
    if (pressIndex < 0 || pressIndex >= Stage.OBSIDIAN_PRESS_X.length) { return 0; }
    let offset = pressIndex * (Stage.OBSIDIAN_PRESS_CYCLE_FRAMES / Stage.OBSIDIAN_PRESS_X.length);
    return mod(Math.trunc(((this.simTick + offset) % Stage.OBSIDIAN_PRESS_CYCLE_FRAMES)), Stage.OBSIDIAN_PRESS_CYCLE_FRAMES);
  }
  isObsidianPressActive(pressIndex) {
    let phase = !this.enabled ? 0 : this.obsidianPressPhase(pressIndex);
    return phase >= Stage.OBSIDIAN_PRESS_ACTIVE_FRAME && phase < Stage.OBSIDIAN_PRESS_END_FRAME;
  }
  applyObsidianFoundryPresses() {
    for (let slot = 0; slot < this.activePlayers; slot++) {
      if (this.obsidianPressHitCooldowns[slot] > 0) { this.obsidianPressHitCooldowns[slot]--; }
    }
    for (let press = 0; press < Stage.OBSIDIAN_PRESS_X.length; press++) {
      if (!this.isObsidianPressActive(press)) { continue; }
      let pressX = Stage.OBSIDIAN_PRESS_X[press];
      for (let slot = 0; slot < this.activePlayers; slot++) {
        let bird = this.players[slot];
        if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || this.obsidianPressHitCooldowns[slot] > 0 || Math.abs(bird.bodyCenterX() - pressX) > 205.0 || bird.bodyCenterY() < this.battlefieldIslandY - 300.0 || bird.bodyCenterY() > this.battlefieldIslandY + 90.0) { continue; }
        let dealt = bird.receiveExternalDamage(8.0);
        let side = Math.sign(bird.bodyCenterX() - pressX);
        if (side === 0.0) { side = (slot & 1) === 0 ? -1.0 : 1.0; }
        bird.applyExternalDamageScaledLaunch(side * 8.5, -6.5, dealt);
        this.obsidianPressHitCooldowns[slot] = 50;
        this.shakeIntensity = Math.max(this.shakeIntensity, 13.0);
        this.match.sounds.vary(clips.hugewaveClip, 0.3, 0.72 + press * 0.06, 0.0);
      }
    }
  }
  drawClassicRoadrunnerRouteFeatures(g) {
    if (!this.classicModeActive || this.classicEncounter === null || this.classicSelectedBird !== 'ROADRUNNER') { return; }
    if (this.classicEncounter.style === 'REDLINE_MIRROR') {
      let drift = (this.simTick * 7.0) % 900.0;
      g.setFill(Color.web("#FFB74D", 0.16));
      for (let i = 0; i < 7; i++) {
        let x = i * 980.0 - drift;
        g.fillPolygon([x, x + 680, x + 850, x + 170], [2400 - 90, 2400 - 90, 2400 + 30, 2400 + 30], 4);
      }
    }
    if (this.classicEncounter.style === 'REDLINE_RUN') {
      g.setFill(Color.web("#F2E7C4"));
      g.fillRect(5500, 2400 - 720, 36, 470);
      g.setFill(Color.web("#D7263D"));
      g.fillPolygon([5536, 5536, 5790], [2400 - 720, 2400 - 560, 2400 - 640], 3);
      g.setFill(Color.web("#41221F", 0.38));
      g.fillRect(0, 2400 - 120, Math.max(0.0, this.classicRoadrunnerCheckpointX - 520.0), 420);
      let dustX = 850.0 + mod(this.simTick * 7, 4500);
      g.setStroke(Color.web("#FFD09A", 0.68));
      g.setLineWidth(11);
      for (let ring = 0; ring < 5; ring++) {
        let width = 70 + ring * 42;
        g.strokeOval(dustX - width * 0.5, 2400 - 310 - ring * 75, width, 48 + ring * 10);
      }
    }
    if (this.classicEncounter.style === 'STILL_KING_BOSS') {
      let king = this.firstClassicEnemyWithStocks();
      let stocks = this.enemyStockCount();
      let activeZones = stocks <= 2 ? Math.max(0, 3 - this.classicRoadrunnerBoltCount() / 2) : 0;
      let zoneX = [1650.0, 3000.0, 4350.0];
      if (stocks === 3) {
        let shadowX = 900.0 + mod(this.simTick * 5, 4200);
        g.setFill(Color.web("#05040A", 0.32));
        g.fillPolygon([shadowX - 220, shadowX + 90, shadowX + 260, shadowX - 50], [2400, 120, 120, 2400], 4);
      }
      for (let i = 0; i < activeZones; i++) {
        g.setFill(Color.web("#09060D", 0.26));
        g.fillOval(zoneX[i] - 330, 2400 - 820, 660, 820);
        g.setStroke(Color.web("#FFD54F", 0.55));
        g.setLineWidth(12);
        g.strokeOval(zoneX[i] - 300, 2400 - 780, 600, 600);
      }
      if (king !== null) {
        let cx = king.bodyCenterX();
        let cy = king.bodyCenterY() - 80.0;
        g.setStroke(Color.web("#FFE082", 0.78));
        g.setLineWidth(14);
        g.strokeOval(cx - 190, cy - 190, 380, 380);
        for (let i = 0; i < 12; i++) {
          let angle = i * Math.PI / 6.0;
          g.strokeLine(cx + Math.cos(angle) * 205, cy + Math.sin(angle) * 205, cx + Math.cos(angle) * 250, cy + Math.sin(angle) * 250);
        }
      }
    }
  }
  drawRedlineCanyonArena(g, ambientFx) {
    let stillKingArena = this.isClassicStillKingArena();
    let top = Color.web(stillKingArena ? "#140F27" : "#351448");
    let bottom = Color.web(stillKingArena ? "#9A342E" : "#F0773D");
    for (let i = 0; i < 560; i++) {
      let ratio = i / 560.0;
      g.setFill(top.interpolate(bottom, ratio));
      g.fillRect(0, i * (3000 / 560.0), 6000, 3000 / 560.0 + 3);
    }
    if (stillKingArena) {
      this.drawStillKingSundialBackdrop(g);
    } else {
      g.setFill(Color.web("#FFE3A1", 0.82));
      g.fillOval(6000 - 1120, 170, 650, 650);
    }
    for (let layer = 0; layer < 3; layer++) {
      let mesa = Color.web(layer === 0 ? "#54273B" : layer === 1 ? "#753642" : "#9C493E");
      g.setFill(mesa);
      let baseY = 2400 + 260 - layer * 105;
      for (let i = 0; i < 7; i++) {
        let x = i * 1030 - 360 - layer * 125;
        let h = 470 + ((i * 173 + layer * 97) % 500);
        g.fillPolygon([x, x + 90, x + 210, x + 720, x + 860, x + 980], [baseY, baseY - h + 150, baseY - h, baseY - h, baseY - h + 190, baseY], 6);
      }
    }
    if (stillKingArena) {
      this.drawStillKingArenaFoundation(g);
    } else {
      this.drawRedlineRoadFoundation(g);
    }
    for (let p of this.platforms) {
      g.setFill(Color.web(stillKingArena ? "#241B27" : "#3A3335"));
      g.fillRoundRect(p.x, p.y, p.w, p.h, 24, 24);
      g.setFill(Color.web(stillKingArena ? "#C79035" : "#D95B36"));
      g.fillRoundRect(p.x + 14, p.y + 12, Math.max(0, p.w - 28), Math.min(18, p.h - 12), 10, 10);
      g.setStroke(Color.web(stillKingArena ? "#FFE082" : "#FFD180", stillKingArena ? 0.9 : 0.72));
      g.setLineWidth(4);
      g.strokeRoundRect(p.x, p.y, p.w, p.h, 24, 24);
      if (!stillKingArena) {
        for (let stripe = p.x + 80; stripe < p.x + p.w - 40; stripe += 210) {
          g.setFill(Color.web("#FFF3C4", 0.78));
          g.fillRoundRect(stripe, p.y + p.h * 0.62, 92, 8, 5, 5);
        }
      }
    }
    let swirl = ambientFx ? Math.sin((this.seconds * 1000) / 160.0) * 18 : 0.0;
    for (let vent of this.windVents) {
      g.setStroke(Color.web("#FFD09A", 0.34));
      g.setLineWidth(10);
      for (let ring = 0; ring < 4; ring++) {
        let w = 70 + ring * 45;
        g.strokeOval(vent.x + vent.w * 0.5 - w * 0.5 + swirl * ring / 5.0, vent.y - 100 - ring * 68, w, 42 + ring * 12);
      }
    }
  }
  drawRedlineRoadFoundation(g) {
    let road = (this.platforms.filter((platform) => platform.w >= 3000.0)[0] ?? null);
    if (road === null) { return; }
    let canyonFloor = 2400 + 330.0;
    g.setFill(Color.web("#502B31"));
    g.fillRect(road.x - 55.0, road.y + road.h - 4.0, road.w + 110.0, 94.0);
    g.setStroke(Color.web("#D06B45", 0.72));
    g.setLineWidth(10.0);
    let trussTop = road.y + road.h + 12.0;
    let trussBottom = trussTop + 76.0;
    g.strokeLine(road.x - 30.0, trussTop, road.x + road.w + 30.0, trussTop);
    g.strokeLine(road.x - 30.0, trussBottom, road.x + road.w + 30.0, trussBottom);
    for (let x = road.x; x < road.x + road.w; x += 260.0) {
      g.strokeLine(x, trussTop, Math.min(x + 260.0, road.x + road.w), trussBottom);
      g.strokeLine(x, trussBottom, Math.min(x + 260.0, road.x + road.w), trussTop);
    }
    for (let x = road.x + 370.0; x < road.x + road.w - 250.0; x += 720.0) {
      g.setFill(Color.web("#713A35"));
      g.fillPolygon([x - 78.0, x + 78.0, x + 138.0, x - 138.0], [trussBottom, trussBottom, canyonFloor, canyonFloor], 4);
      g.setFill(Color.web("#9B5140", 0.62));
      g.fillPolygon([x - 42.0, x + 16.0, x + 52.0, x - 74.0], [trussBottom + 28.0, trussBottom + 28.0, canyonFloor - 24.0, canyonFloor - 24.0], 4);
      g.setStroke(Color.web("#E18A57", 0.46));
      g.setLineWidth(7.0);
      g.strokeLine(x - 78.0, trussBottom + 18.0, x - 128.0, canyonFloor - 8.0);
      g.strokeLine(x + 78.0, trussBottom + 18.0, x + 128.0, canyonFloor - 8.0);
    }
    let ledgeIndex = 0;
    for (let ledge of this.platforms) {
      if (ledge === road) { continue; }
      let top = ledge.y + ledge.h - 2.0;
      let centre = ledge.x + ledge.w * 0.5;
      let shoulder = Math.max(90.0, ledge.w * 0.39);
      let foot = Math.max(74.0, ledge.w * 0.24);
      let rock = Color.web((ledgeIndex++ & 1) === 0 ? "#7D3F39" : "#66323A");
      g.setFill(rock);
      g.fillPolygon([centre - shoulder, centre + shoulder, centre + foot, centre + foot * 0.7, centre - foot * 0.82, centre - foot], [top, top, canyonFloor, canyonFloor + 65.0, canyonFloor + 65.0, canyonFloor], 6);
      g.setStroke(Color.web("#D47B4E", 0.42));
      g.setLineWidth(7.0);
      g.strokeLine(centre - shoulder + 34.0, top + 26.0, centre - foot + 14.0, canyonFloor - 8.0);
      g.strokeLine(centre + shoulder - 34.0, top + 26.0, centre + foot - 14.0, canyonFloor - 8.0);
      g.setFill(Color.web("#321E2B", 0.55));
      for (let y = top + 110.0; y < canyonFloor - 80.0; y += 180.0) {
        g.fillOval(centre - 30.0, y, 60.0, 96.0);
      }
    }
    this.drawRedlineTunnelPortal(g, road.x - 30.0, road.y, false);
    this.drawRedlineTunnelPortal(g, road.x + road.w + 30.0, road.y, true);
  }
  drawRedlineTunnelPortal(g, edgeX, roadY, mirrored) {
    let direction = mirrored ? -1.0 : 1.0;
    g.setFill(Color.web("#5D3035"));
    g.fillPolygon([edgeX, edgeX + direction * 310.0, edgeX + direction * 420.0, edgeX], [roadY + 82.0, roadY + 82.0, roadY - 310.0, roadY - 310.0], 4);
    g.setFill(Color.web("#1E1724", 0.92));
    let portalX = mirrored ? edgeX - 265.0 : edgeX + 45.0;
    g.fillArc(portalX, roadY - 210.0, 220.0, 260.0, 0.0, 180.0, 'CHORD');
    g.fillRect(portalX, roadY - 80.0, 220.0, 162.0);
    g.setStroke(Color.web("#F4A45E", 0.64));
    g.setLineWidth(10.0);
    g.strokeArc(portalX, roadY - 210.0, 220.0, 260.0, 0.0, 180.0, 'OPEN');
  }
  drawStillKingSundialBackdrop(g) {
    let cx = 6000 * 0.5;
    let cy = Stage.STILL_KING_ARENA_Y - 560.0;
    let radius = 520.0;
    g.setFill(Color.web("#E5A949", 0.24));
    g.fillOval(cx - radius, cy - radius, radius * 2.0, radius * 2.0);
    g.setFill(Color.web("#100C1B", 0.9));
    g.fillOval(cx - radius + 58.0, cy - radius + 58.0, (radius - 58.0) * 2.0, (radius - 58.0) * 2.0);
    g.setStroke(Color.web("#FFD978", 0.48));
    g.setLineWidth(16.0);
    g.strokeOval(cx - radius, cy - radius, radius * 2.0, radius * 2.0);
    for (let i = 0; i < 12; i++) {
      let angle = i * Math.PI / 6.0;
      g.strokeLine(cx + Math.cos(angle) * (radius + 24.0), cy + Math.sin(angle) * (radius + 24.0), cx + Math.cos(angle) * (radius + 116.0), cy + Math.sin(angle) * (radius + 116.0));
    }
    g.setStroke(Color.web("#C23A3A", 0.72));
    g.setLineWidth(22.0);
    g.strokeLine(cx, cy, cx + 310.0, cy - 255.0);
  }
  drawStillKingArenaFoundation(g) {
    let foundationTop = Stage.STILL_KING_ARENA_Y + 96.0;
    g.setFill(Color.web("#2A1821"));
    g.fillPolygon([Stage.STILL_KING_ARENA_X - 90.0, Stage.STILL_KING_ARENA_X + Stage.STILL_KING_ARENA_W + 90.0, Stage.STILL_KING_ARENA_X + Stage.STILL_KING_ARENA_W - 250.0, Stage.STILL_KING_ARENA_X + 250.0], [foundationTop, foundationTop, 2400 + 330.0, 2400 + 330.0], 4);
    g.setStroke(Color.web("#B66A3D", 0.56));
    g.setLineWidth(10.0);
    for (let x = Stage.STILL_KING_ARENA_X + 430.0; x < Stage.STILL_KING_ARENA_X + Stage.STILL_KING_ARENA_W - 200.0; x += 560.0) {
      g.strokeRoundRect(x, foundationTop + 90.0, 280.0, 390.0, 120.0, 120.0);
    }
    for (let p of this.platforms) {
      if (p.y >= Stage.STILL_KING_ARENA_Y || p.w >= 3000.0) { continue; }
      let centerX = p.x + p.w * 0.5;
      let bracketTop = p.y + p.h;
      g.setFill(Color.web("#4D2930"));
      g.fillPolygon([p.x + 70.0, p.x + p.w - 70.0, centerX + 86.0, centerX - 86.0], [bracketTop, bracketTop, bracketTop + 145.0, bracketTop + 145.0], 4);
    }
  }
  drawDawnwatchBastionArena(g, ambientFx) {
    let dawn = this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'BROODBREAKER_BOSS' ? (this.classicBroodbreakerEclipseBroken ? 1.0 : (this.classicBroodbreakerFinalPhaseActive ? 0.42 : 0.18)) : 0.72;
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let falseDawn = this.classicBroodbreakerFinalPhaseActive && !this.classicBroodbreakerEclipseBroken;
    this.drawDawnwatchSky(g, dawn);
    this.drawDawnwatchSun(g, dawn, falseDawn, ambientFx, time);
    this.drawDawnwatchMountainDepth(g, dawn);
    this.drawDawnwatchCloudSea(g, dawn, ambientFx, time);
    this.drawDawnwatchCitadelShell(g, dawn, falseDawn);
    this.drawDawnwatchPlatformSupports(g, dawn);
    for (let platform of this.platforms) {
      this.drawDawnwatchBattlement(g, platform, dawn, falseDawn);
    }
    this.drawDawnwatchGreatBell(g, dawn, falseDawn, ambientFx, time);
    this.drawDawnwatchBanners(g, dawn, ambientFx, time);
    for (let vent of this.windVents) {
      this.drawDawnwatchThermalVent(g, vent, dawn, falseDawn, ambientFx, time);
    }
    this.drawDawnwatchHighFlocks(g, ambientFx, time, falseDawn);
  }
  drawDawnwatchSky(g, dawn) {
    let zenith = Color.web("#0A102A").interpolate(Color.web("#244D78"), dawn);
    let upper = Color.web("#211635").interpolate(Color.web("#5F6F91"), dawn);
    let horizon = Color.web("#592342").interpolate(Color.web("#F2A25F"), dawn);
    let cloudDepth = Color.web("#252A45").interpolate(Color.web("#8293A7"), dawn);
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, zenith), new Stop(0.36, upper), new Stop(0.61, horizon), new Stop(0.78, horizon.interpolate(cloudDepth, 0.72)), new Stop(1.0, cloudDepth)));
    g.fillRect(0, 0, 6000, 3000);
    g.setStroke(Color.web("#FFF5CF", 0.12 + dawn * 0.12));
    g.setLineWidth(4.0);
    for (let ray = 0; ray < 13; ray++) {
      let x = 180.0 + ray * 470.0;
      g.strokeLine(6000 * 0.5, 570.0, x, 2400 + 30.0);
    }
  }
  drawDawnwatchSun(g, dawn, falseDawn, ambientFx, time) {
    let cx = 6000 * 0.5;
    let cy = 480.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 0.48) : 0.62;
    let gold = Color.web("#FFE39A");
    let corruption = Color.web("#B06CE2");
    g.setFill(new RadialGradient(0, 0, cx, cy, 920.0, false, 'NO_CYCLE', new Stop(0.0, (falseDawn ? corruption : gold).deriveColor(0, 0.82, 1.0, 0.22 + pulse * 0.08)), new Stop(0.48, Color.web(falseDawn ? "#7B3FA5" : "#FFB869", 0.08 + dawn * 0.09)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(cx - 920.0, cy - 920.0, 1840.0, 1840.0);
    g.setFill(gold.deriveColor(0, 0.72, 1.0, 0.54 + dawn * 0.34));
    g.fillOval(cx - 390.0, cy - 390.0, 780.0, 780.0);
    g.setStroke(Color.web("#FFF4C1", 0.76));
    g.setLineWidth(16.0);
    g.strokeOval(cx - 390.0, cy - 390.0, 780.0, 780.0);
    if (falseDawn) {
      g.setFill(Color.web("#080712", 0.98));
      g.fillOval(cx - 335.0, cy - 355.0, 720.0, 720.0);
      g.setStroke(corruption.deriveColor(0, 0.9, 1.12, 0.82));
      g.setLineWidth(24.0);
      g.strokeOval(cx - 372.0, cy - 392.0, 794.0, 794.0);
      g.setStroke(Color.web("#E3B6FF", 0.34));
      g.setLineWidth(7.0);
      for (let ray = 0; ray < 16; ray++) {
        let angle = ray * Math.PI * 2.0 / 16.0;
        let inner = 420.0;
        let outer = 485.0 + (ray % 3) * 30.0;
        g.strokeLine(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner, cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      }
    }
  }
  drawDawnwatchMountainDepth(g, dawn) {
    let layers = [Color.web("#263149", 0.48), Color.web("#20283A", 0.72), Color.web("#171D2B", 0.92)];
    for (let layer = 0; layer < 3; layer++) {
      let baseY = 2400 + 290.0 - layer * 60.0;
      let spacing = 780.0 - layer * 90.0;
      g.setFill(layers[layer]);
      for (let peak = -1; peak < 10; peak++) {
        let x = peak * spacing + layer * 145.0;
        let height = 470.0 + mod(peak * 191 + layer * 83, 560);
        g.fillPolygon([x, x + spacing * 0.52, x + spacing], [baseY, baseY - height, baseY], 3);
        if (layer === 0 && peak % 2 === 0) {
          g.setFill(Color.web("#F2D6C0", 0.1 + dawn * 0.06));
          g.fillPolygon([x + spacing * 0.34, x + spacing * 0.52, x + spacing * 0.69], [baseY - height * 0.66, baseY - height, baseY - height * 0.66], 3);
          g.setFill(layers[layer]);
        }
      }
    }
    g.setFill(Color.web("#151A28", 0.72));
    for (let keep = 0; keep < 7; keep++) {
      let x = 240.0 + keep * 930.0;
      let top = 2400 - 630.0 - (keep % 3) * 95.0;
      g.fillRect(x, top, 170.0, 2400 - top + 110.0);
      g.fillPolygon([x - 55.0, x + 85.0, x + 225.0], [top, top - 150.0, top], 3);
      g.setFill(Color.web("#F5C56A", 0.2 + dawn * 0.1));
      g.fillRect(x + 68.0, top + 100.0, 34.0, 66.0);
      g.setFill(Color.web("#151A28", 0.72));
    }
  }
  drawDawnwatchCloudSea(g, dawn, ambientFx, time) {
    let drift = ambientFx ? (time * 14.0) % 980.0 : 170.0;
    g.setFill(new LinearGradient(0, 2400 - 160.0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.TRANSPARENT), new Stop(0.34, Color.web("#EDF2F3", 0.1 + dawn * 0.05)), new Stop(1.0, Color.web("#DCE5E9", 0.32 + dawn * 0.1))));
    g.fillRect(0, 2400 - 160.0, 6000, 3000 - 2400 + 160.0);
    for (let cloud = -2; cloud < 10; cloud++) {
      let x = cloud * 790.0 + drift;
      let y = 2400 + 80.0 + mod(cloud, 3) * 70.0;
      g.setFill(Color.web(cloud % 2 === 0 ? "#F1F2EE" : "#CFDAE2", 0.18 + dawn * 0.08));
      g.fillOval(x, y, 940.0, 250.0);
      g.fillOval(x + 220.0, y - 90.0, 520.0, 260.0);
    }
  }
  drawDawnwatchCitadelShell(g, dawn, falseDawn) {
    let stone = Color.web(falseDawn ? "#232035" : "#283044");
    let stoneLight = Color.web(falseDawn ? "#3B3150" : "#3E4B63");
    let mortar = Color.web("#111522", 0.54);
    let window = Color.web(falseDawn ? "#B06CE2" : "#FFD36E", falseDawn ? 0.46 : 0.36 + dawn * 0.15);
    this.drawDawnwatchStoneTower(g, 1380.0, 2400 - 300.0, 3240.0, 3000 - (2400 - 300.0) + 220.0, stone, stoneLight, mortar, window, false);
    this.drawDawnwatchStoneTower(g, 360.0, 2400 - 430.0, 1020.0, 3000 - (2400 - 430.0) + 220.0, stone, stoneLight, mortar, window, true);
    this.drawDawnwatchStoneTower(g, 4620.0, 2400 - 430.0, 1020.0, 3000 - (2400 - 430.0) + 220.0, stone, stoneLight, mortar, window, true);
    g.setFill(Color.web("#101522", 0.94));
    g.fillRoundRect(2355.0, 525.0, 1290.0, 3000 - 410.0, 48.0, 48.0);
    g.setFill(new LinearGradient(2400.0, 0, 3600.0, 0, false, 'NO_CYCLE', new Stop(0.0, stone.deriveColor(0, 1.0, 0.76, 1.0)), new Stop(0.5, stoneLight), new Stop(1.0, stone.deriveColor(0, 1.0, 0.7, 1.0))));
    g.fillRoundRect(2400.0, 560.0, 1200.0, 3000 - 455.0, 42.0, 42.0);
    g.setStroke(Color.web("#D8A84F", 0.62 + dawn * 0.18));
    g.setLineWidth(18.0);
    g.strokeRoundRect(2400.0, 560.0, 1200.0, 3000 - 455.0, 42.0, 42.0);
    g.setFill(Color.web("#070A12", 0.98));
    g.fillRoundRect(2585.0, 640.0, 830.0, 620.0, 330.0, 330.0);
    g.fillRect(2585.0, 950.0, 830.0, 310.0);
    g.setStroke(Color.web(falseDawn ? "#8B55B1" : "#B98A3E", 0.8));
    g.setLineWidth(24.0);
    g.strokeArc(2585.0, 620.0, 830.0, 650.0, 0.0, 180.0, 'OPEN');
    g.strokeLine(2585.0, 945.0, 2585.0, 1250.0);
    g.strokeLine(3415.0, 945.0, 3415.0, 1250.0);
    g.setFill(Color.web("#171C2A"));
    g.fillPolygon([2465.0, 3000.0, 3535.0], [580.0, 190.0, 580.0], 3);
    g.setStroke(Color.web("#E6B85E", 0.72));
    g.setLineWidth(13.0);
    g.strokeLine(2465.0, 580.0, 3000.0, 190.0);
    g.strokeLine(3000.0, 190.0, 3535.0, 580.0);
    g.strokeLine(3000.0, 190.0, 3000.0, 72.0);
    g.setFill(Color.web(falseDawn ? "#C886F2" : "#FFE082", 0.9));
    g.fillPolygon([3000.0, 2954.0, 2982.0, 3000.0, 3018.0, 3046.0], [52.0, 116.0, 108.0, 156.0, 108.0, 116.0], 6);
    this.drawDawnwatchTowerCrenels(g, 360.0, 2400 - 430.0, 1020.0, stoneLight);
    this.drawDawnwatchTowerCrenels(g, 4620.0, 2400 - 430.0, 1020.0, stoneLight);
    this.drawDawnwatchTowerCrenels(g, 1380.0, 2400 - 300.0, 3240.0, stoneLight);
  }
  drawDawnwatchStoneTower(g, x, y, width, height, stone, stoneLight, mortar, window, watchTower) {
    g.setFill(new LinearGradient(x, 0, x + width, 0, false, 'NO_CYCLE', new Stop(0.0, stone.deriveColor(0, 1.0, 0.7, 1.0)), new Stop(0.18, stone), new Stop(0.78, stoneLight), new Stop(1.0, stone.deriveColor(0, 1.0, 0.62, 1.0))));
    g.fillRect(x, y, width, height);
    g.setStroke(mortar);
    g.setLineWidth(7.0);
    for (let rowY = y + 120.0; rowY < Math.min(3000, y + height); rowY += 145.0) {
      g.strokeLine(x + 18.0, rowY, x + width - 18.0, rowY);
      let offset = (Math.trunc(((rowY - y) / 145.0)) % 2 === 0) ? 0.0 : 92.0;
      for (let jointX = x + 120.0 + offset; jointX < x + width; jointX += 185.0) {
        g.strokeLine(jointX, rowY - 145.0, jointX, rowY);
      }
    }
    let windowSpacing = watchTower ? 250.0 : 330.0;
    for (let wx = x + 125.0; wx < x + width - 80.0; wx += windowSpacing) {
      for (let wy = y + 190.0; wy < Math.min(2400 + 500.0, y + height); wy += 300.0) {
        g.setFill(Color.web("#080C16", 0.92));
        g.fillRoundRect(wx, wy, 78.0, 128.0, 38.0, 38.0);
        g.setFill(window);
        g.fillRoundRect(wx + 14.0, wy + 16.0, 50.0, 88.0, 24.0, 24.0);
        g.setStroke(Color.web("#D9B05A", 0.38));
        g.setLineWidth(5.0);
        g.strokeLine(wx + 39.0, wy + 18.0, wx + 39.0, wy + 103.0);
      }
    }
    g.setFill(Color.web("#121827", 0.92));
    g.fillRect(x, y + height - 78.0, width, 78.0);
    g.setFill(Color.web("#D9A949", 0.36));
    g.fillRect(x + 28.0, y + height - 60.0, width - 56.0, 12.0);
  }
  drawDawnwatchTowerCrenels(g, x, y, width, stoneLight) {
    let count = Math.max(4, Math.trunc(Math.floor(width / 180.0)));
    let spacing = width / count;
    g.setFill(Color.web("#151A27", 0.96));
    for (let crenel = 0; crenel < count; crenel++) {
      let bx = x + crenel * spacing + spacing * 0.13;
      g.fillRoundRect(bx, y - 72.0, spacing * 0.56, 92.0, 10.0, 10.0);
      g.setFill(stoneLight);
      g.fillRect(bx + 12.0, y - 56.0, spacing * 0.56 - 24.0, 16.0);
      g.setFill(Color.web("#151A27", 0.96));
    }
  }
  drawDawnwatchPlatformSupports(g, dawn) {
    let raised = this.platforms.filter((platform) => platform.y < 2400 - 500.0);
    for (let platform of raised) {
      let support = (minimum(this.platforms.filter((candidate) => candidate !== platform && candidate.y > platform.y && Math.min(platform.x + platform.w, candidate.x + candidate.w) - Math.max(platform.x, candidate.x) >= 80.0), (candidate) => candidate.y - platform.y) ?? null);
      let anchorY = support === null ? 2400 - 260.0 : support.y;
      let centerX = platform.x + platform.w * 0.5;
      let left = platform.x + Math.min(80.0, platform.w * 0.2);
      let right = platform.x + platform.w - Math.min(80.0, platform.w * 0.2);
      let anchorLeft = support === null ? centerX - 100.0 : clamp(left + 90.0, support.x + 35.0, support.x + support.w - 35.0);
      let anchorRight = support === null ? centerX + 100.0 : clamp(right - 90.0, support.x + 35.0, support.x + support.w - 35.0);
      g.setStroke(Color.web("#0B101B", 0.96));
      g.setLineWidth(34.0);
      g.strokeLine(left, platform.y + platform.h, anchorLeft, anchorY);
      g.strokeLine(right, platform.y + platform.h, anchorRight, anchorY);
      g.setStroke(Color.web("#8A7047", 0.82));
      g.setLineWidth(13.0);
      g.strokeLine(left, platform.y + platform.h, anchorLeft, anchorY);
      g.strokeLine(right, platform.y + platform.h, anchorRight, anchorY);
      g.setFill(Color.web("#E8BC62", 0.62 + dawn * 0.12));
      g.fillOval(left - 12.0, platform.y + platform.h - 12.0, 24.0, 24.0);
      g.fillOval(right - 12.0, platform.y + platform.h - 12.0, 24.0, 24.0);
    }
  }
  drawDawnwatchBattlement(g, platform, dawn, falseDawn) {
    let major = platform.h >= 80.0;
    let slab = Color.web(falseDawn ? "#3A304B" : "#46536A");
    let face = Color.web(falseDawn ? "#211D31" : "#252D40");
    let gold = Color.web(falseDawn ? "#B674D8" : "#E9B957");
    g.setFill(Color.web("#090D16", 0.92));
    g.fillRoundRect(platform.x - 10.0, platform.y + 10.0, platform.w + 20.0, platform.h + (major ? 54.0 : 32.0), 24.0, 24.0);
    g.setFill(new LinearGradient(0, platform.y, 0, platform.y + platform.h, false, 'NO_CYCLE', new Stop(0.0, slab.deriveColor(0, 0.86, 1.14, 1.0)), new Stop(0.32, slab), new Stop(1.0, face)));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 20.0, 20.0);
    g.setStroke(Color.web("#111725", 0.94));
    g.setLineWidth(13.0);
    g.strokeRoundRect(platform.x, platform.y, platform.w, platform.h, 20.0, 20.0);
    g.setStroke(gold.deriveColor(0, 0.88, 1.0, 0.9));
    g.setLineWidth(major ? 8.0 : 5.0);
    g.strokeLine(platform.x + 22.0, platform.y + 9.0, platform.x + platform.w - 22.0, platform.y + 9.0);
    g.setStroke(Color.web("#8E2638", falseDawn ? 0.34 : 0.78));
    g.setLineWidth(major ? 12.0 : 7.0);
    g.strokeLine(platform.x + 38.0, platform.y + platform.h - 18.0, platform.x + platform.w - 38.0, platform.y + platform.h - 18.0);
    g.setFill(gold.deriveColor(0, 0.82, 0.92, 0.72 + dawn * 0.1));
    let cap = Math.min(40.0, platform.w * 0.08);
    g.fillRoundRect(platform.x + 9.0, platform.y + 11.0, cap, platform.h - 22.0, 10.0, 10.0);
    g.fillRoundRect(platform.x + platform.w - cap - 9.0, platform.y + 11.0, cap, platform.h - 22.0, 10.0, 10.0);
    if (major) {
      g.setStroke(Color.web("#CBD3DD", 0.2));
      g.setLineWidth(4.0);
      for (let joint = platform.x + 130.0; joint < platform.x + platform.w - 90.0; joint += 210.0) {
        g.strokeLine(joint, platform.y + 16.0, joint + 38.0, platform.y + platform.h - 20.0);
      }
    }
  }
  drawDawnwatchGreatBell(g, dawn, falseDawn, ambientFx, time) {
    let cx = 6000 * 0.5;
    let top = 700.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 2.2) : 0.64;
    let bell = Color.web(falseDawn ? "#8E55AC" : "#D79B2F");
    let highlight = Color.web(falseDawn ? "#E1B0FF" : "#FFE49A");
    g.setStroke(Color.web("#080B12", 0.96));
    g.setLineWidth(48.0);
    g.strokeLine(cx - 290.0, top - 48.0, cx + 290.0, top - 48.0);
    g.setStroke(Color.web("#8A704A", 0.92));
    g.setLineWidth(22.0);
    g.strokeLine(cx - 290.0, top - 48.0, cx + 290.0, top - 48.0);
    g.strokeLine(cx, top - 48.0, cx, top + 34.0);
    g.setFill(new RadialGradient(-0.26, -0.22, cx, top + 210.0, 330.0, false, 'NO_CYCLE', new Stop(0.0, highlight.deriveColor(0, 0.72, 1.0, 0.96)), new Stop(0.38, bell), new Stop(1.0, bell.deriveColor(0, 1.0, 0.52, 1.0))));
    g.beginPath();
    g.moveTo(cx - 118.0, top + 32.0);
    g.bezierCurveTo(cx - 250.0, top + 110.0, cx - 210.0, top + 360.0, cx - 340.0, top + 430.0);
    g.quadraticCurveTo(cx, top + 545.0, cx + 340.0, top + 430.0);
    g.bezierCurveTo(cx + 210.0, top + 360.0, cx + 250.0, top + 110.0, cx + 118.0, top + 32.0);
    g.closePath();
    g.fill();
    g.setStroke(Color.web("#5D321A", 0.9));
    g.setLineWidth(18.0);
    g.stroke();
    g.setFill(highlight.deriveColor(0, 0.76, 1.0, 0.88));
    g.fillOval(cx - 328.0, top + 390.0, 656.0, 92.0);
    g.setStroke(Color.web("#FFF0B8", 0.62 + pulse * 0.2));
    g.setLineWidth(10.0);
    g.strokeOval(cx - 328.0, top + 390.0, 656.0, 92.0);
    g.setStroke(Color.web("#6A381E", 0.92));
    g.setLineWidth(20.0);
    g.strokeLine(cx, top + 390.0, cx, top + 505.0);
    g.setFill(Color.web(falseDawn ? "#5B3268" : "#6E3F20"));
    g.fillOval(cx - 46.0, top + 478.0, 92.0, 108.0);
    g.setStroke(highlight.deriveColor(0, 0.82, 1.0, 0.18 + pulse * 0.15));
    g.setLineWidth(12.0);
    for (let ring = 0; ring < 3; ring++) {
      let offset = 390.0 + ring * 95.0;
      g.strokeArc(cx - offset, top + 30.0 - ring * 35.0, offset * 2.0, 590.0 + ring * 70.0, 58.0, 64.0, 'OPEN');
      g.strokeArc(cx - offset, top + 30.0 - ring * 35.0, offset * 2.0, 590.0 + ring * 70.0, 58.0 + 180.0, 64.0, 'OPEN');
    }
  }
  drawDawnwatchBanners(g, dawn, ambientFx, time) {
    let wave = ambientFx ? Math.sin(time * 1.7) * 22.0 : 10.0;
    let banners = [[710.0, 2400 - 930.0, 1.0], [5290.0, 2400 - 930.0, -1.0], [1650.0, 2400 - 620.0, 1.0], [4350.0, 2400 - 620.0, -1.0]];
    for (let banner of banners) {
      let x = banner[0];
      let y = banner[1];
      let direction = banner[2];
      g.setStroke(Color.web("#17131A", 0.96));
      g.setLineWidth(18.0);
      g.strokeLine(x, y, x, y + 390.0);
      g.setStroke(Color.web("#D8A949", 0.86));
      g.setLineWidth(7.0);
      g.strokeLine(x, y, x, y + 390.0);
      g.setFill(Color.web("#7D2334", 0.96));
      g.fillPolygon([x, x + direction * (190.0 + wave), x + direction * 146.0, x + direction * (190.0 + wave), x], [y + 35.0, y + 70.0, y + 195.0, y + 320.0, y + 280.0], 5);
      g.setStroke(Color.web("#F1C863", 0.88));
      g.setLineWidth(8.0);
      g.strokeLine(x + direction * 18.0, y + 62.0, x + direction * (168.0 + wave * 0.7), y + 86.0);
      let crestX = x + direction * 92.0;
      let crestY = y + 174.0;
      g.setFill(Color.web("#FFE082", 0.88 + dawn * 0.08));
      g.fillOval(crestX - 34.0, crestY - 34.0, 68.0, 68.0);
      g.setStroke(Color.web("#FFF3BD", 0.72));
      g.setLineWidth(5.0);
      for (let ray = 0; ray < 8; ray++) {
        let angle = ray * Math.PI / 4.0;
        g.strokeLine(crestX + Math.cos(angle) * 42.0, crestY + Math.sin(angle) * 42.0, crestX + Math.cos(angle) * 58.0, crestY + Math.sin(angle) * 58.0);
      }
    }
  }
  drawDawnwatchThermalVent(g, vent, dawn, falseDawn, ambientFx, time) {
    let centerX = vent.x + vent.w * 0.5;
    let baseY = vent.y + 10.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 2.8 + centerX * 0.01) : 0.66;
    let energy = Color.web(falseDawn ? "#D39BFF" : "#FFE39A");
    g.setFill(Color.web("#101520", 0.96));
    g.fillRoundRect(centerX - 96.0, baseY - 18.0, 192.0, 48.0, 18.0, 18.0);
    g.setStroke(Color.web(falseDawn ? "#9B65B8" : "#B78B42", 0.88));
    g.setLineWidth(8.0);
    g.strokeRoundRect(centerX - 96.0, baseY - 18.0, 192.0, 48.0, 18.0, 18.0);
    for (let slit = 0; slit < 5; slit++) {
      g.strokeLine(centerX - 62.0 + slit * 31.0, baseY - 4.0, centerX - 62.0 + slit * 31.0, baseY + 16.0);
    }
    g.setFill(new RadialGradient(0, 0, centerX, baseY - 170.0, 245.0, false, 'NO_CYCLE', new Stop(0.0, energy.deriveColor(0, 0.76, 1.0, 0.12 + pulse * 0.09)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(centerX - 245.0, baseY - 480.0, 490.0, 600.0);
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      g.setStroke(energy.deriveColor(0, 0.84, 1.0, 0.28 + pulse * 0.18 - ribbon * 0.04));
      g.setLineWidth(10.0 - ribbon * 1.5);
      g.beginPath();
      g.moveTo(centerX + (ribbon - 1) * 32.0, baseY);
      g.bezierCurveTo(centerX - 135.0 + ribbon * 38.0, baseY - 150.0, centerX + 125.0 - ribbon * 28.0, baseY - 330.0, centerX + (ribbon - 1) * 20.0, baseY - 490.0);
      g.stroke();
    }
    for (let spark = 0; spark < 8; spark++) {
      let progress = spark / 7.0;
      let phase = spark * 1.55 + (ambientFx ? time * 2.0 : 0.0);
      let x = centerX + Math.sin(phase) * (40.0 + progress * 48.0);
      let y = baseY - 55.0 - progress * 410.0;
      let size = 9.0 + spark % 3 * 4.0;
      g.setFill(energy.deriveColor(0, 0.82, 1.1, 0.62 + dawn * 0.16));
      g.fillOval(x - size * 0.5, y - size * 0.5, size, size);
    }
  }
  drawDawnwatchHighFlocks(g, ambientFx, time, falseDawn) {
    let drift = ambientFx ? time * 18.0 : 0.0;
    g.setStroke(Color.web(falseDawn ? "#9D78B7" : "#172139", 0.58));
    g.setLineWidth(8.0);
    for (let bird = 0; bird < 17; bird++) {
      let x = (240.0 + bird * 370.0 + drift) % (6000 + 300.0) - 150.0;
      let y = 260.0 + mod(bird * 139, 510);
      let wing = 24.0 + bird % 4 * 6.0;
      g.strokeArc(x - wing, y, wing, 24.0, 8.0, 145.0, 'OPEN');
      g.strokeArc(x, y, wing, 24.0, 27.0, 145.0, 'OPEN');
    }
  }
  drawHarvestTribunalArena(g, ambientFx) {
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let famine = this.classicModeActive && this.classicEncounter !== null && this.classicEncounter.style === 'DEVOURER_BOSS' && this.classicDevourerFinalPhaseActive;
    this.drawHarvestTribunalSky(g, famine);
    this.drawHarvestTribunalMoon(g, famine, ambientFx, time);
    this.drawHarvestTribunalDistantCourt(g, famine);
    this.drawHarvestTribunalFields(g, famine, ambientFx, time);
    this.drawHarvestTribunalSupports(g, famine);
    for (let platform of this.platforms) {
      this.drawHarvestTribunalSurface(g, platform, famine);
    }
    let brazierX = [930.0, 1880.0, 4120.0, 5070.0];
    for (let x of brazierX) {
      if (this.hasHarvestTribunalMainSurfaceAt(x)) {
        this.drawHarvestTribunalBrazier(g, x, famine, ambientFx, time);
      }
    }
    this.drawHarvestTribunalOfferings(g, famine);
    for (let vent of this.windVents) {
      this.drawHarvestTribunalGrainCenser(g, vent, famine, ambientFx, time);
    }
    this.drawHarvestTribunalAtmosphere(g, famine, ambientFx, time);
  }
  drawHarvestTribunalSky(g, famine) {
    let zenith = Color.web(famine ? "#07030C" : "#080B1D");
    let upper = Color.web(famine ? "#241020" : "#22213B");
    let horizon = Color.web(famine ? "#6A2020" : "#71393A");
    let haze = Color.web(famine ? "#351314" : "#9A654B");
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, zenith), new Stop(0.38, upper), new Stop(0.68, horizon), new Stop(0.86, haze), new Stop(1.0, Color.web("#1B1213"))));
    g.fillRect(0, 0, 6000, 3000);
    g.setStroke(Color.web(famine ? "#FF5B3A" : "#FFE3A0", famine ? 0.08 : 0.1));
    g.setLineWidth(5.0);
    for (let ray = 0; ray < 12; ray++) {
      let x = -420.0 + ray * 620.0;
      g.strokeLine(6000 * 0.5, 650.0, x, 2400 + 210.0);
    }
  }
  drawHarvestTribunalMoon(g, famine, ambientFx, time) {
    let cx = 6000 * 0.5;
    let cy = 455.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 0.44) : 0.58;
    let moon = Color.web(famine ? "#FF9B64" : "#FFF0BE");
    g.setFill(new RadialGradient(0, 0, cx, cy, 690.0, false, 'NO_CYCLE', new Stop(0.0, moon.deriveColor(0, 0.88, 1.0, 0.27 + pulse * 0.04)), new Stop(0.52, moon.deriveColor(0, 0.8, 1.0, 0.08)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(cx - 690.0, cy - 690.0, 1380.0, 1380.0);
    g.setFill(moon.deriveColor(0, 0.92, 1.0, 0.94));
    g.fillOval(cx - 330.0, cy - 330.0, 660.0, 660.0);
    g.setFill(Color.web(famine ? "#6F332D" : "#C5B789", 0.2));
    g.fillOval(cx - 210.0, cy - 166.0, 176.0, 114.0);
    g.fillOval(cx + 58.0, cy + 40.0, 138.0, 92.0);
    g.fillOval(cx - 112.0, cy + 116.0, 106.0, 72.0);
    g.setStroke(moon.deriveColor(0, 0.74, 1.05, 0.48));
    g.setLineWidth(12.0);
    g.strokeOval(cx - 330.0, cy - 330.0, 660.0, 660.0);
  }
  drawHarvestTribunalDistantCourt(g, famine) {
    let farHill = Color.web(famine ? "#180B13" : "#171527", 0.88);
    let nearHill = Color.web(famine ? "#241016" : "#211A27", 0.98);
    for (let layer = 0; layer < 2; layer++) {
      g.setFill(layer === 0 ? farHill : nearHill);
      let base = 2400 + 260.0 - layer * 80.0;
      let spacing = layer === 0 ? 760.0 : 610.0;
      for (let i = -1; i < 11; i++) {
        let x = i * spacing + layer * 170.0;
        let peak = 810.0 + mod(i * 173 + layer * 97, 360);
        g.fillPolygon([x, x + spacing * 0.53, x + spacing * 1.18], [base, base - peak, base], 3);
      }
    }
    g.setFill(Color.web(famine ? "#231318" : "#28212A"));
    g.fillRect(0, 2400 - 70.0, 6000, 450.0);
    for (let tower = 0; tower < 7; tower++) {
      let x = 145.0 + tower * 955.0;
      let width = 330.0 + (tower % 2) * 90.0;
      let top = 2400 - 710.0 - (tower % 3) * 115.0;
      g.setFill(Color.web(famine ? "#2A171B" : "#302830"));
      g.fillRect(x, top, width, 2400 + 80.0 - top);
      g.setFill(Color.web(famine ? "#35181B" : "#403238"));
      g.fillPolygon([x - 70.0, x + width * 0.5, x + width + 70.0], [top, top - 195.0, top], 3);
      g.setStroke(Color.web("#B97942", famine ? 0.3 : 0.5));
      g.setLineWidth(16.0);
      g.strokeLine(x + 55.0, top + 80.0, x + 55.0, 2400 - 25.0);
      g.strokeLine(x + width - 55.0, top + 80.0, x + width - 55.0, 2400 - 25.0);
      g.setFill(Color.web(famine ? "#7D2D29" : "#A14A35", 0.82));
      g.fillPolygon([x + width * 0.28, x + width * 0.72, x + width * 0.66, x + width * 0.5, x + width * 0.34], [top + 105.0, top + 105.0, top + 395.0, top + 480.0, top + 395.0], 5);
      g.setFill(Color.web("#E6B65D", famine ? 0.34 : 0.62));
      g.fillOval(x + width * 0.5 - 22.0, top + 174.0, 44.0, 44.0);
    }
  }
  drawHarvestTribunalFields(g, famine, ambientFx, time) {
    let soil = Color.web(famine ? "#170D0D" : "#211714");
    g.setFill(soil);
    g.fillRect(0, 2400 + 40.0, 6000, 3000 - 2400 + 180.0);
    g.setStroke(Color.web(famine ? "#6D3322" : "#B2763D", 0.56));
    g.setLineWidth(12.0);
    let sway = ambientFx ? Math.sin(time * 0.72) * 8.0 : 0.0;
    for (let stalk = 0; stalk < 95; stalk++) {
      let x = 20.0 + stalk * 65.0;
      let height = 120.0 + mod(stalk * 37, 105);
      let baseY = 2400 + 150.0;
      g.strokeLine(x, baseY, x + sway + (stalk % 3 - 1) * 5.0, baseY - height);
      g.setFill(Color.web(famine ? "#8D4328" : "#D5A34E", 0.66));
      g.fillOval(x + sway - 11.0, baseY - height - 28.0, 22.0, 48.0);
    }
  }
  drawHarvestTribunalSupports(g, famine) {
    let stone = Color.web(famine ? "#251A1B" : "#37323A");
    let stoneLight = Color.web(famine ? "#4A2825" : "#655A5B");
    let timber = Color.web(famine ? "#4A241C" : "#77452B");
    let gold = Color.web(famine ? "#A64A31" : "#D9A34D");
    for (let platform of this.platforms) {
      if (platform.h < 80.0) { continue; }
      let underside = platform.y + platform.h;
      let pedestalBottom = 2400 + 130.0;
      g.setFill(Color.web("#0C090B", 0.72));
      g.fillRect(platform.x + 30.0, underside, platform.w - 60.0, Math.max(0.0, pedestalBottom - underside));
      let bays = Math.max(2, Math.trunc(Math.round(platform.w / 520.0)));
      for (let bay = 0; bay <= bays; bay++) {
        let x = platform.x + 90.0 + bay * (platform.w - 180.0) / bays;
        g.setFill(stone);
        g.fillPolygon([x - 58.0, x + 58.0, x + 92.0, x - 92.0], [underside, underside, pedestalBottom, pedestalBottom], 4);
        g.setStroke(stoneLight.deriveColor(0, 0.82, 1.0, 0.76));
        g.setLineWidth(10.0);
        g.strokeLine(x - 38.0, underside + 34.0, x - 58.0, pedestalBottom - 20.0);
        g.setFill(gold.deriveColor(0, 0.88, 1.0, 0.6));
        g.fillOval(x - 25.0, underside + 52.0, 50.0, 50.0);
      }
    }
    let upper = this.platforms.filter((platform) => platform.h < 80.0).slice().sort(by((platform) => platform.y));
    for (let platform of upper) {
      let support = (minimum(this.platforms.filter((candidate) => candidate !== platform && candidate.y > platform.y).filter((candidate) => Math.min(platform.x + platform.w, candidate.x + candidate.w) - Math.max(platform.x, candidate.x) >= 80.0), (candidate) => candidate.y) ?? null);
      let supportY = support === null ? 2400 + 110.0 : support.y;
      let left = platform.x + 72.0;
      let right = platform.x + platform.w - 72.0;
      g.setStroke(Color.web("#100B0D", 0.86));
      g.setLineWidth(34.0);
      g.strokeLine(left, platform.y + platform.h, left, supportY);
      g.strokeLine(right, platform.y + platform.h, right, supportY);
      g.setStroke(timber);
      g.setLineWidth(19.0);
      g.strokeLine(left, platform.y + platform.h, left, supportY);
      g.strokeLine(right, platform.y + platform.h, right, supportY);
      g.strokeLine(left, platform.y + platform.h + 28.0, right, supportY - 16.0);
      g.strokeLine(right, platform.y + platform.h + 28.0, left, supportY - 16.0);
      g.setFill(gold);
      g.fillOval(left - 15.0, platform.y + platform.h + 18.0, 30.0, 30.0);
      g.fillOval(right - 15.0, platform.y + platform.h + 18.0, 30.0, 30.0);
    }
  }
  drawHarvestTribunalSurface(g, platform, famine) {
    let table = platform.h >= 80.0;
    let top = Color.web(famine ? "#4A3030" : "#62545A");
    let face = Color.web(famine ? "#271B20" : "#39323B");
    let gold = Color.web(famine ? "#B54E32" : "#E0AB50");
    let runner = Color.web(famine ? "#571C21" : "#7E2E3A");
    g.setFill(Color.web("#0B080B", 0.92));
    g.fillRoundRect(platform.x - 12.0, platform.y + 12.0, platform.w + 24.0, platform.h + (table ? 42.0 : 26.0), 22.0, 22.0);
    g.setFill(new LinearGradient(0, platform.y, 0, platform.y + platform.h, false, 'NO_CYCLE', new Stop(0.0, top.deriveColor(0, 0.86, 1.12, 1.0)), new Stop(0.24, top), new Stop(1.0, face)));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, 18.0, 18.0);
    g.setStroke(Color.web("#161019", 0.96));
    g.setLineWidth(table ? 14.0 : 10.0);
    g.strokeRoundRect(platform.x, platform.y, platform.w, platform.h, 18.0, 18.0);
    g.setStroke(gold);
    g.setLineWidth(table ? 9.0 : 6.0);
    g.strokeLine(platform.x + 20.0, platform.y + 8.0, platform.x + platform.w - 20.0, platform.y + 8.0);
    if (table) {
      g.setFill(runner.deriveColor(0, 0.94, 1.0, 0.9));
      g.fillRoundRect(platform.x + 36.0, platform.y + 25.0, platform.w - 72.0, 25.0, 12.0, 12.0);
      g.setStroke(gold.deriveColor(0, 0.9, 1.0, 0.66));
      g.setLineWidth(5.0);
      for (let x = platform.x + 88.0; x < platform.x + platform.w - 50.0; x += 132.0) {
        g.strokePolygon([x, x + 24.0, x + 48.0, x + 24.0], [platform.y + 61.0, platform.y + 42.0, platform.y + 61.0, platform.y + 80.0], 4);
      }
    } else {
      g.setFill(runner.deriveColor(0, 0.92, 1.0, 0.82));
      g.fillRoundRect(platform.x + 24.0, platform.y + 17.0, Math.max(0.0, platform.w - 48.0), 12.0, 8.0, 8.0);
    }
  }
  hasHarvestTribunalMainSurfaceAt(x) {
    return this.platforms.some((platform) => platform.h >= 80.0 && x >= platform.x && x <= platform.x + platform.w);
  }
  drawHarvestTribunalBrazier(g, x, famine, ambientFx, time) {
    let tableY = (minimum(this.platforms.filter((platform) => platform.h >= 80.0 && x >= platform.x && x <= platform.x + platform.w).map((platform) => platform.y)) ?? 2400 - 330.0);
    let flicker = ambientFx ? 0.84 + 0.14 * Math.sin(time * 8.4 + x * 0.013) : 0.9;
    let flame = Color.web(famine ? "#FF4D31" : "#FF9E40");
    let hot = Color.web(famine ? "#FFD07A" : "#FFF0A5");
    g.setFill(Color.web("#151117"));
    g.fillPolygon([x - 60.0, x + 60.0, x + 42.0, x - 42.0], [tableY - 118.0, tableY - 118.0, tableY - 70.0, tableY - 70.0], 4);
    g.setStroke(Color.web(famine ? "#9D432D" : "#D5A24C"));
    g.setLineWidth(8.0);
    g.strokeLine(x - 58.0, tableY - 115.0, x + 58.0, tableY - 115.0);
    g.setFill(Color.web("#29202A"));
    g.fillRect(x - 18.0, tableY - 70.0, 36.0, 70.0);
    g.fillRoundRect(x - 46.0, tableY - 22.0, 92.0, 22.0, 10.0, 10.0);
    g.setFill(flame.deriveColor(0, 1.0, 1.0, flicker * 0.88));
    g.fillOval(x - 51.0, tableY - 225.0, 102.0, 128.0);
    g.setFill(hot.deriveColor(0, 1.0, 1.0, flicker));
    g.fillOval(x - 24.0, tableY - 190.0, 48.0, 86.0);
    g.setFill(Color.web("#FFF8D0", flicker * 0.86));
    g.fillOval(x - 10.0, tableY - 156.0, 20.0, 46.0);
  }
  drawHarvestTribunalOfferings(g, famine) {
    let pumpkin = Color.web(famine ? "#8A3B26" : "#D97732");
    let squash = Color.web(famine ? "#78602D" : "#D4A84D");
    let baskets = [[1425.0, 2400 - 330.0], [3000.0, 2400 - 330.0], [4575.0, 2400 - 330.0]];
    for (let basket of baskets) {
      if (!this.hasHarvestTribunalMainSurfaceAt(basket[0])) { continue; }
      let x = basket[0];
      let y = basket[1];
      g.setFill(Color.web("#4B2B1E"));
      g.fillArc(x - 74.0, y - 58.0, 148.0, 78.0, 180.0, 180.0, 'ROUND');
      g.setStroke(Color.web("#BD7B3D"));
      g.setLineWidth(8.0);
      g.strokeArc(x - 62.0, y - 100.0, 124.0, 100.0, 0.0, 180.0, 'OPEN');
      g.setFill(pumpkin);
      g.fillOval(x - 54.0, y - 76.0, 68.0, 58.0);
      g.setFill(squash);
      g.fillOval(x + 4.0, y - 68.0, 54.0, 47.0);
      g.setStroke(Color.web("#6E7A35"));
      g.setLineWidth(8.0);
      g.strokeLine(x - 20.0, y - 74.0, x - 12.0, y - 94.0);
    }
  }
  drawHarvestTribunalGrainCenser(g, vent, famine, ambientFx, time) {
    let cx = vent.x + vent.w * 0.5;
    let baseY = vent.y + 52.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 2.4 + cx * 0.009) : 0.58;
    let gold = Color.web(famine ? "#B65032" : "#E0AA4E");
    g.setFill(Color.web("#18131A", 0.94));
    g.fillRoundRect(cx - 64.0, baseY - 42.0, 128.0, 42.0, 14.0, 14.0);
    g.setStroke(gold);
    g.setLineWidth(8.0);
    g.strokeRoundRect(cx - 64.0, baseY - 42.0, 128.0, 42.0, 14.0, 14.0);
    g.setFill(gold.deriveColor(0, 0.9, 1.0, 0.76));
    for (let grain = 0; grain < 5; grain++) {
      g.fillOval(cx - 42.0 + grain * 18.0, baseY - 31.0, 12.0, 20.0);
    }
    g.setFill(new LinearGradient(0, baseY, 0, vent.y - 290.0, false, 'NO_CYCLE', new Stop(0.0, gold.deriveColor(0, 0.88, 1.0, 0.12 + pulse * 0.08)), new Stop(0.55, Color.web(famine ? "#FF6A3A" : "#FFD786", 0.08 + pulse * 0.06)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(cx - 105.0, vent.y - 300.0, 210.0, 390.0);
    g.setStroke(gold.deriveColor(0, 0.84, 1.0, 0.32 + pulse * 0.18));
    g.setLineWidth(6.0);
    for (let spiral = 0; spiral < 3; spiral++) {
      let y = vent.y - 70.0 - spiral * 82.0;
      g.strokeArc(cx - 58.0 - spiral * 10.0, y, 116.0 + spiral * 20.0, 52.0, 20.0 + spiral * 18.0, 210.0, 'OPEN');
    }
  }
  drawHarvestTribunalAtmosphere(g, famine, ambientFx, time) {
    if (!ambientFx) { return; }
    let leaf = Color.web(famine ? "#9A3326" : "#D98A3D", 0.52);
    g.setFill(leaf);
    for (let i = 0; i < 28; i++) {
      let x = mod(Math.trunc((i * 463.0 + time * (34.0 + i % 5 * 5.0))), Math.trunc((6000 + 240.0))) - 120.0;
      let y = 520.0 + mod(i * 277, Math.trunc((2400 - 420.0)));
      let turn = Math.sin(time * 1.8 + i) * 9.0;
      g.save();
      g.translate(x, y);
      g.rotate(turn * 4.0);
      g.fillOval(-14.0, -6.0, 28.0, 12.0);
      g.restore();
    }
  }
  drawHeartbloomSanctuary(g, ambientFx) {
    let dawn = this.isClassicBlightwingEncounter() ? clamp(0.18 + (2 - Math.max(0, this.enemyStockCount())) * 0.34, 0.0, 1.0) : 0.72;
    let time = ambientFx ? (this.seconds * 1000) / 1000.0 : 0.0;
    let skyTop = Color.web("#08071B").interpolate(Color.web("#243B63"), dawn);
    let horizon = Color.web("#35103E").interpolate(Color.web("#C66086"), dawn);
    let lowerSky = Color.web("#120B24").interpolate(Color.web("#293E55"), dawn);
    g.setFill(new LinearGradient(0, 0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, skyTop), new Stop(0.46, skyTop.interpolate(horizon, 0.68)), new Stop(0.67, horizon), new Stop(1.0, lowerSky)));
    g.fillRect(0, 0, 6000, 3000);
    this.drawHeartbloomEclipse(g, dawn, ambientFx, time);
    this.drawHeartbloomDistantGarden(g, dawn, ambientFx, time);
    this.drawHeartbloomLivingArch(g, dawn);
    g.setFill(new LinearGradient(0, 2400 - 430.0, 0, 3000, false, 'NO_CYCLE', new Stop(0.0, Color.TRANSPARENT), new Stop(0.48, Color.web("#B9D8D2", 0.08 + dawn * 0.05)), new Stop(1.0, Color.web("#091323", 0.48))));
    g.fillRect(0, 2400 - 430.0, 6000, 3000 - 2400 + 430.0);
    for (let platform of this.platforms) {
      this.drawHeartbloomBloomPlatform(g, platform, platform === this.classicClosedHeartbloomPetal, dawn);
    }
    for (let vent of this.windVents) {
      this.drawHeartbloomNectarUpdraft(g, vent, ambientFx, time, dawn);
    }
    this.drawHeartbloomPollen(g, ambientFx, time, dawn);
  }
  drawHeartbloomEclipse(g, dawn, ambientFx, time) {
    let cx = 6000 * 0.5;
    let cy = 470.0;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 0.58) : 0.62;
    let corona = Color.web("#FFE79A");
    g.setFill(new RadialGradient(0, 0, cx, cy, 720.0, false, 'NO_CYCLE', new Stop(0.0, corona.deriveColor(0, 0.82, 1.0, 0.24 + dawn * 0.12)), new Stop(0.42, Color.web("#FF9CCB", 0.09 + pulse * 0.035)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(cx - 720.0, cy - 720.0, 1440.0, 1440.0);
    g.setStroke(corona.deriveColor(0, 0.82, 1.08, 0.16 + dawn * 0.2));
    g.setLineWidth(10.0);
    for (let ray = 0; ray < 24; ray++) {
      let angle = ray * Math.PI * 2.0 / 24.0;
      let inner = 355.0 + (ray % 3) * 13.0;
      let outer = 430.0 + (ray % 5) * 24.0 + pulse * 12.0;
      g.strokeLine(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner, cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    }
    g.setFill(corona.deriveColor(0, 0.9, 1.0, 0.78));
    g.fillOval(cx - 345.0, cy - 345.0, 690.0, 690.0);
    g.setFill(Color.web("#080711", 0.985));
    g.fillOval(cx - 306.0, cy - 323.0, 650.0, 650.0);
    g.setStroke(Color.web("#FFF3C4", 0.64 + dawn * 0.24));
    g.setLineWidth(13.0);
    g.strokeOval(cx - 345.0, cy - 345.0, 690.0, 690.0);
    g.setStroke(Color.web("#FF8FD1", 0.28));
    g.setLineWidth(5.0);
    g.strokeOval(cx - 382.0, cy - 382.0, 764.0, 764.0);
  }
  drawHeartbloomDistantGarden(g, dawn, ambientFx, time) {
    let stems = [Color.web("#11142A", 0.52), Color.web("#182438", 0.7), Color.web("#142B35", 0.88)];
    let blossoms = [Color.web("#2D1640", 0.54), Color.web("#472451", 0.7), Color.web("#31504C", 0.84)];
    for (let layer = 0; layer < 3; layer++) {
      let baseY = 2400 + 360.0 - layer * 85.0;
      for (let index = -1; index < 11; index++) {
        let x = index * 680.0 + layer * 165.0;
        let height = 520.0 + mod(index * 211 + layer * 97, 510);
        let flowerY = baseY - height;
        g.setStroke(stems[layer]);
        g.setLineWidth(58.0 - layer * 12.0);
        g.beginPath();
        g.moveTo(x + 300.0, baseY + 180.0);
        g.bezierCurveTo(x + 230.0, baseY - 160.0, x + 390.0, flowerY + 280.0, x + 300.0, flowerY + 80.0);
        g.stroke();
        let sway = ambientFx ? Math.sin(time * 0.34 + index) * (8.0 + layer * 3.0) : 0.0;
        this.drawHeartbloomSilhouetteFlower(g, x + 300.0 + sway, flowerY, 240.0 + layer * 44.0, blossoms[layer]);
      }
    }
    g.setFill(Color.web("#0A1423", 0.72));
    g.fillRoundRect(420.0, 2400 + 60.0, 5160.0, 560.0, 260.0, 260.0);
    g.setStroke(Color.web("#77D9C0", 0.2 + dawn * 0.08));
    g.setLineWidth(22.0);
    g.strokeArc(560.0, 2400 + 110.0, 1500.0, 300.0, 8.0, 164.0, 'OPEN');
    g.strokeArc(2250.0, 2400 + 40.0, 1500.0, 340.0, 8.0, 164.0, 'OPEN');
    g.strokeArc(3940.0, 2400 + 110.0, 1500.0, 300.0, 8.0, 164.0, 'OPEN');
  }
  drawHeartbloomSilhouetteFlower(g, cx, cy, radius, color) {
    for (let petal = 0; petal < 7; petal++) {
      let angle = petal * 360.0 / 7.0;
      g.save();
      g.translate(cx, cy);
      g.rotate(angle);
      g.setFill(color);
      g.fillOval(-radius * 0.36, -radius * 0.96, radius * 0.72, radius * 1.16);
      g.restore();
    }
    g.setFill(color.deriveColor(0, 0.78, 0.72, Math.min(1.0, color.a + 0.1)));
    g.fillOval(cx - radius * 0.38, cy - radius * 0.38, radius * 0.76, radius * 0.76);
  }
  drawHeartbloomLivingArch(g, dawn) {
    let bark = Color.web("#16271F", 0.96);
    let vein = Color.web("#4F9A72", 0.56 + dawn * 0.12);
    g.setStroke(Color.web("#07110E", 0.88));
    g.setLineWidth(118.0);
    g.beginPath();
    g.moveTo(1430.0, 2400 + 260.0);
    g.bezierCurveTo(1290.0, 1080.0, 2020.0, 770.0, 2820.0, 1030.0);
    g.stroke();
    g.beginPath();
    g.moveTo(4570.0, 2400 + 260.0);
    g.bezierCurveTo(4710.0, 1080.0, 3980.0, 770.0, 3180.0, 1030.0);
    g.stroke();
    g.setStroke(bark);
    g.setLineWidth(78.0);
    g.beginPath();
    g.moveTo(1430.0, 2400 + 260.0);
    g.bezierCurveTo(1290.0, 1080.0, 2020.0, 770.0, 2820.0, 1030.0);
    g.stroke();
    g.beginPath();
    g.moveTo(4570.0, 2400 + 260.0);
    g.bezierCurveTo(4710.0, 1080.0, 3980.0, 770.0, 3180.0, 1030.0);
    g.stroke();
    g.setStroke(vein);
    g.setLineWidth(10.0);
    g.beginPath();
    g.moveTo(1430.0, 2400 + 260.0);
    g.bezierCurveTo(1290.0, 1080.0, 2020.0, 770.0, 2820.0, 1030.0);
    g.stroke();
    g.beginPath();
    g.moveTo(4570.0, 2400 + 260.0);
    g.bezierCurveTo(4710.0, 1080.0, 3980.0, 770.0, 3180.0, 1030.0);
    g.stroke();
    let leaves = [[1480, 1490, -38], [1770, 1120, 24], [2160, 940, -22], [4520, 1490, 38], [4230, 1120, -24], [3840, 940, 22]];
    for (let leaf of leaves) {
      this.drawHeartbloomLeaf(g, leaf[0], leaf[1], leaf[2], 240.0, Color.web("#2B7658", 0.78));
    }
    g.setFill(Color.web("#D7FFF0", 0.12 + dawn * 0.08));
    g.fillOval(2770.0, 915.0, 460.0, 250.0);
    g.setStroke(Color.web("#9AF4CB", 0.52));
    g.setLineWidth(12.0);
    g.strokeOval(2810.0, 950.0, 380.0, 180.0);
  }
  drawHeartbloomBloomPlatform(g, platform, closed, dawn) {
    let centerX = platform.x + platform.w * 0.5;
    let heart = platform.w >= 2000.0;
    let broad = platform.w >= 900.0;
    let stem = closed ? Color.web("#241B27") : Color.web("#173D32");
    let stemVein = closed ? Color.web("#574052") : Color.web("#4BB785");
    let petal = closed ? Color.web("#332036") : (heart ? Color.web("#A82F78") : Color.web("#84367E"));
    let petalLight = closed ? Color.web("#5C455A") : (heart ? Color.web("#FF6EB8") : Color.web("#E970CF"));
    let rim = closed ? Color.web("#756477") : (heart ? Color.web("#FFD1E8") : Color.web("#E9B8FF"));
    let stemWidth = heart ? 138.0 : broad ? 88.0 : 58.0;
    let stemEndX = centerX + Math.sin(centerX * 0.004) * 180.0;
    g.setStroke(Color.web("#07120F", 0.92));
    g.setLineWidth(stemWidth + 28.0);
    g.beginPath();
    g.moveTo(centerX, platform.y + platform.h * 0.72);
    g.bezierCurveTo(centerX - 120.0, platform.y + 420.0, stemEndX + 120.0, 3000 - 380.0, stemEndX, 3000 + 100.0);
    g.stroke();
    g.setStroke(stem);
    g.setLineWidth(stemWidth);
    g.beginPath();
    g.moveTo(centerX, platform.y + platform.h * 0.72);
    g.bezierCurveTo(centerX - 120.0, platform.y + 420.0, stemEndX + 120.0, 3000 - 380.0, stemEndX, 3000 + 100.0);
    g.stroke();
    g.setStroke(stemVein.deriveColor(0, 0.86, 1.0, 0.58));
    g.setLineWidth(Math.max(9.0, stemWidth * 0.13));
    g.beginPath();
    g.moveTo(centerX - stemWidth * 0.12, platform.y + platform.h);
    g.bezierCurveTo(centerX - 70.0, platform.y + 470.0, stemEndX + 50.0, 3000 - 300.0, stemEndX - 15.0, 3000 + 80.0);
    g.stroke();
    if (heart || broad) {
      let leafY = platform.y + (heart ? 520.0 : 390.0);
      this.drawHeartbloomLeaf(g, centerX - stemWidth * 0.28, leafY, centerX < 6000 * 0.5 ? -30.0 : 210.0, heart ? 390.0 : 280.0, stemVein.deriveColor(0, 0.86, 0.72, 0.82));
      this.drawHeartbloomLeaf(g, centerX + stemWidth * 0.2, leafY + 250.0, centerX < 6000 * 0.5 ? 24.0 : 156.0, heart ? 330.0 : 240.0, stem.deriveColor(0, 1.0, 1.22, 0.9));
    }
    let lobes = heart ? 9 : broad ? 5 : 3;
    let lobeWidth = platform.w / (lobes - 0.34) * 1.34;
    let lobeHeight = heart ? 270.0 : broad ? 205.0 : 145.0;
    for (let lobe = 0; lobe < lobes; lobe++) {
      let unit = lobes === 1 ? 0.0 : lobe / (lobes - 1);
      let x = platform.x + platform.w * (0.08 + unit * 0.84);
      let rotation = (unit - 0.5) * (heart ? 26.0 : 34.0);
      g.save();
      g.translate(x, platform.y + platform.h * 0.7);
      g.rotate(rotation);
      g.setFill(petal.deriveColor(0, 1.0, 0.78 + (lobe % 2) * 0.1, 0.98));
      g.fillOval(-lobeWidth * 0.5, -lobeHeight * 0.28, lobeWidth, lobeHeight);
      g.setStroke(petalLight.deriveColor(0, 0.86, 1.0, closed ? 0.3 : 0.52));
      g.setLineWidth(9.0);
      g.strokeArc(-lobeWidth * 0.43, -lobeHeight * 0.18, lobeWidth * 0.86, lobeHeight * 0.7, 18.0, 145.0, 'OPEN');
      g.restore();
    }
    g.setFill(new LinearGradient(0, platform.y, 0, platform.y + platform.h, false, 'NO_CYCLE', new Stop(0.0, petalLight.deriveColor(0, 0.84, closed ? 0.58 : 0.88, 1.0)), new Stop(0.34, petal), new Stop(1.0, petal.deriveColor(0, 1.0, 0.48, 1.0))));
    g.fillRoundRect(platform.x, platform.y, platform.w, platform.h, Math.min(76.0, platform.h), Math.min(76.0, platform.h));
    g.setStroke(Color.web("#180A21", 0.78));
    g.setLineWidth(11.0);
    g.strokeRoundRect(platform.x, platform.y, platform.w, platform.h, Math.min(76.0, platform.h), Math.min(76.0, platform.h));
    g.setStroke(rim.deriveColor(0, 0.86, 1.0, closed ? 0.54 : 0.9));
    g.setLineWidth(5.5);
    g.strokeRoundRect(platform.x + 8.0, platform.y + 7.0, platform.w - 16.0, platform.h - 14.0, Math.min(66.0, platform.h), Math.min(66.0, platform.h));
    if (!closed) {
      g.setStroke(petalLight.deriveColor(0, 0.72, 1.18, 0.3));
      g.setLineWidth(3.5);
      let veins = heart ? 9 : broad ? 5 : 3;
      for (let vein = 0; vein < veins; vein++) {
        let targetX = platform.x + platform.w * (vein + 0.5) / veins;
        g.beginPath();
        g.moveTo(centerX, platform.y + platform.h * 0.6);
        g.quadraticCurveTo((centerX + targetX) * 0.5, platform.y + platform.h * 0.18, targetX, platform.y + platform.h * 0.34);
        g.stroke();
      }
    }
    if (closed) {
      g.setStroke(Color.web("#B58AAB", 0.46));
      g.setLineWidth(7.0);
      for (let crack = 0; crack < 5; crack++) {
        let x = platform.x + platform.w * (0.18 + crack * 0.16);
        g.strokeLine(x, platform.y + 8.0, x + 32.0, platform.y + platform.h * 0.56);
        g.strokeLine(x + 32.0, platform.y + platform.h * 0.56, x + 8.0, platform.y + platform.h - 5.0);
      }
    } else {
      let glowRadius = heart ? 142.0 : broad ? 92.0 : 64.0;
      g.setFill(new RadialGradient(0, 0, centerX, platform.y + 4.0, glowRadius, false, 'NO_CYCLE', new Stop(0.0, Color.web("#FFF9B0", 0.92)), new Stop(0.38, Color.web("#F7D35B", 0.72)), new Stop(1.0, Color.TRANSPARENT)));
      g.fillOval(centerX - glowRadius, platform.y - glowRadius * 0.7, glowRadius * 2.0, glowRadius * 1.4);
      g.setFill(Color.web("#FFF4A8", 0.88));
      g.fillOval(centerX - glowRadius * 0.24, platform.y - glowRadius * 0.2, glowRadius * 0.48, glowRadius * 0.34);
    }
  }
  drawHeartbloomLeaf(g, x, y, rotation, size, color) {
    g.save();
    g.translate(x, y);
    g.rotate(rotation);
    g.setFill(color);
    g.fillOval(0.0, -size * 0.18, size, size * 0.36);
    g.setStroke(color.deriveColor(0, 0.72, 1.48, 0.82));
    g.setLineWidth(Math.max(5.0, size * 0.025));
    g.strokeLine(size * 0.06, 0.0, size * 0.88, 0.0);
    g.restore();
  }
  drawHeartbloomNectarUpdraft(g, vent, ambientFx, time, dawn) {
    let centerX = vent.x + vent.w * 0.5;
    let pulse = ambientFx ? 0.5 + 0.5 * Math.sin(time * 3.0 + vent.x * 0.01) : 0.64;
    let baseY = vent.y + 18.0;
    let topY = vent.y - 520.0;
    g.setFill(new RadialGradient(0, 0, centerX, vent.y - 150.0, 230.0, false, 'NO_CYCLE', new Stop(0.0, Color.web("#A7FFE4", 0.12 + pulse * 0.08)), new Stop(1.0, Color.TRANSPARENT)));
    g.fillOval(centerX - 230.0, vent.y - 430.0, 460.0, 560.0);
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      g.setStroke(Color.web(ribbon === 1 ? "#FFF3A3" : "#82F3D2", 0.32 + pulse * 0.2 - ribbon * 0.035));
      g.setLineWidth(9.0 - ribbon * 1.5);
      g.beginPath();
      g.moveTo(centerX + (ribbon - 1) * 36.0, baseY);
      g.bezierCurveTo(centerX - 150.0 + ribbon * 38.0, vent.y - 120.0, centerX + 140.0 - ribbon * 30.0, vent.y - 330.0, centerX + (ribbon - 1) * 24.0, topY);
      g.stroke();
    }
    for (let petal = 0; petal < 8; petal++) {
      let angle = petal * 360.0 / 8.0;
      g.save();
      g.translate(centerX, baseY);
      g.rotate(angle);
      g.setFill(Color.web(petal % 2 === 0 ? "#FFF39B" : "#F7A9DD", 0.86));
      g.fillOval(-28.0, -92.0, 56.0, 102.0);
      g.restore();
    }
    g.setFill(Color.web("#E7FFF6", 0.9));
    g.fillOval(centerX - 34.0, baseY - 34.0, 68.0, 68.0);
    g.setStroke(Color.web("#FFF9BC", 0.64 + dawn * 0.18));
    g.setLineWidth(7.0);
    g.strokeOval(centerX - 34.0, baseY - 34.0, 68.0, 68.0);
    for (let mote = 0; mote < 9; mote++) {
      let progress = mote / 8.0;
      let phase = mote * 1.72 + (ambientFx ? time * 2.1 : 0.0);
      let x = centerX + Math.sin(phase) * (52.0 + progress * 35.0);
      let y = baseY - 60.0 - progress * 430.0;
      let size = 10.0 + (mote % 3) * 5.0;
      g.setFill(Color.web(mote % 2 === 0 ? "#FFF59D" : "#A7FFEB", 0.68));
      g.fillOval(x - size * 0.5, y - size * 0.5, size, size);
    }
  }
  drawHeartbloomPollen(g, ambientFx, time, dawn) {
    let drift = ambientFx ? time * 24.0 : 0.0;
    for (let mote = 0; mote < 46; mote++) {
      let x = (mote * 389.0 + mod(mote * 97, 211) + drift) % 6000;
      let y = 150.0 + mod(mote * 233, Math.trunc((2400 + 420.0)));
      let size = 5.0 + mod(mote * 7, 10);
      let alpha = 0.18 + (mote % 4) * 0.07 + dawn * 0.05;
      g.setFill(Color.web(mote % 3 === 0 ? "#FFF59D" : "#B8FFE7", alpha));
      g.fillOval(x, y, size, size);
    }
  }
  applyCharlesArenaRuntimeEffects() {
    if (this.matchEnded) { return; }
    switch (this.selectedMap) {
      case 'RESONANCE_HALL': {
        this.applyResonanceHallAcousticPlates();
        break;
      }
      case 'SIGNAL_SPIRE': {
        this.applySignalSpirePowerLines();
        break;
      }
      case 'SILENT_AMPHITHEATER': {
        this.applySilentAmphitheaterStillnessField();
        break;
      }
      default: {
        {}
        break;
      }
    }
  }
  applyGrinchHawkArenaRuntimeEffects() {
    if (this.matchEnded || this.selectedMap !== 'MIDNIGHT_WORKSHOP' || this.activeArenaGeometryVariant !== 'STANDARD') { return; }
    let cycle = !this.enabled ? 0 : mod(Math.trunc(this.simTick), 420);
    let active = cycle >= 340 && cycle < 368;
    for (let slot = 0; slot < this.activePlayers; slot++) {
      if (this.midnightPressHitCooldowns[slot] > 0) { this.midnightPressHitCooldowns[slot]--; }
      let bird = this.players[slot];
      if (!active || bird === null || bird.health <= 0.0 || bird.classicBonusTarget || this.midnightPressHitCooldowns[slot] > 0) { continue; }
      let cx = bird.bodyCenterX();
      let cy = bird.bodyCenterY();
      for (let pressX of Stage.MIDNIGHT_PRESS_X) {
        if (Math.abs(cx - pressX) > 145.0 || cy < 430.0 || cy > 2400 - 230.0) { continue; }
        let dealt = bird.receiveExternalDamage(9.0);
        bird.applyExternalDamageScaledLaunch(Math.sign(cx - pressX) * 8.0, -8.0, dealt);
        this.midnightPressHitCooldowns[slot] = 42;
        this.shakeIntensity = Math.max(this.shakeIntensity, 13.0);
        break;
      }
    }
  }
  static carrionMagnetActiveAtTick(tick) {
    let cycle = mod(Math.trunc(tick), 360);
    return cycle >= 290 && cycle < 326;
  }
  applyVultureArenaRuntimeEffects() {
    if (this.matchEnded || this.selectedMap !== 'CARRION_EXCHANGE' || this.activeArenaGeometryVariant === 'RECLAMATION_CORE') { return; }
    let active = Stage.carrionMagnetActiveAtTick(this.simTick);
    for (let slot = 0; slot < this.activePlayers; slot++) {
      if (this.carrionMagnetHitCooldowns[slot] > 0) { this.carrionMagnetHitCooldowns[slot]--; }
      let bird = this.players[slot];
      if (!active || bird === null || bird.health <= 0.0 || bird.classicBonusTarget) { continue; }
      let nearestX = Stage.CARRION_MAGNET_X[0];
      let nearestDistance = Math.abs(bird.bodyCenterX() - nearestX);
      for (let index = 1; index < Stage.CARRION_MAGNET_X.length; index++) {
        let distance = Math.abs(bird.bodyCenterX() - Stage.CARRION_MAGNET_X[index]);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestX = Stage.CARRION_MAGNET_X[index];
        }
      }
      if (nearestDistance > 700.0 || bird.bodyCenterY() > this.battlefieldIslandY + 80.0) { continue; }
      let pull = clamp((nearestX - bird.bodyCenterX()) * 0.0028, -1.55, 1.55);
      bird.vx = clamp(bird.vx + pull, -18.0, 18.0);
      bird.vy = Math.max(-16.0, bird.vy - 0.08);
      if (this.carrionMagnetHitCooldowns[slot] === 0 && nearestDistance < 125.0) {
        bird.stunTime = Math.max(bird.stunTime, 5.0);
        this.carrionMagnetHitCooldowns[slot] = 24;
        this.match.sounds.vary(clips.bonkClip, 0.2, 1.55, 0.0);
      }
    }
  }
  applyResonanceHallAcousticPlates() {
    let stageSurfaceY = 2400 - 220.0;
    for (let i = 0; i < this.activePlayers; i++) {
      if (this.resonancePlateReuseFrames[i] > 0) { this.resonancePlateReuseFrames[i]--; }
      let bird = this.players[i];
      if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget) {
        this.resonancePlateHoldFrames[i] = 0;
        this.resonancePlateIndex[i] = -1;
        continue;
      }
      let plate = -1;
      let bottom = bird.y + bird.bodyHeight();
      if (bird.isOnGround() && Math.abs(bottom - stageSurfaceY) <= 32.0) {
        let centerX = bird.bodyCenterX();
        for (let candidate = 0; candidate < Stage.RESONANCE_PLATE_X.length; candidate++) {
          if (Math.abs(centerX - Stage.RESONANCE_PLATE_X[candidate]) <= 155.0) {
            plate = candidate;
            break;
          }
        }
      }
      if (plate < 0) {
        this.resonancePlateHoldFrames[i] = 0;
        this.resonancePlateIndex[i] = -1;
        continue;
      }
      if (this.resonancePlateIndex[i] !== plate) {
        this.resonancePlateIndex[i] = plate;
        this.resonancePlateHoldFrames[i] = 0;
      }
      this.resonancePlateHoldFrames[i] = Math.min(Stage.RESONANCE_PLATE_HOLD_FRAMES, this.resonancePlateHoldFrames[i] + 1);
      if (this.resonancePlateHoldFrames[i] < Stage.RESONANCE_PLATE_HOLD_FRAMES || this.resonancePlateReuseFrames[i] > 0) {
        continue;
      }
      this.resonancePlateHoldFrames[i] = 0;
      this.resonancePlateReuseFrames[i] = Stage.RESONANCE_PLATE_REUSE_FRAMES;
      bird.y -= 5.0;
      bird.vy = Math.min(bird.vy, -13.6);
      bird.canDoubleJump = true;
      for (let note = -2; note <= 2; note++) {
        let spark = new Particle(Stage.RESONANCE_PLATE_X[plate] + note * 34.0, stageSurfaceY - 12.0, note * 0.34, -3.8 - Math.abs(note) * 0.22, Color.web("#FFE082"));
        spark.life = 28;
        this.particles.push(spark);
      }
    }
  }
  static stormglassArcPhase(tick, lineIndex) {
    let localTick = tick - Stage.STORMGLASS_ARC_START_DELAY_FRAMES - Math.max(0, lineIndex) * Math.trunc(Stage.STORMGLASS_ARC_STAGGER_FRAMES);
    return localTick < 0 ? -1 : mod(localTick, Stage.STORMGLASS_ARC_CYCLE_FRAMES);
  }
  static stormglassArcState(tick, lineIndex) {
    let phase = Stage.stormglassArcPhase(tick, lineIndex);
    if (phase < 0) { return 'DORMANT'; }
    if (phase < Stage.STORMGLASS_ARC_WARNING_FRAMES) { return 'WARNING'; }
    if (phase < Stage.STORMGLASS_ARC_WARNING_FRAMES + Stage.STORMGLASS_ARC_LIVE_FRAMES) {
      return 'LIVE';
    }
    return 'DORMANT';
  }
  applyStormglassRefineryRuntimeEffects() {
    if (this.matchEnded || this.selectedMap !== 'STORMGLASS_REFINERY') { return; }
    for (let slot = 0; slot < this.stormglassArcHitCooldowns.length; slot++) {
      if (this.stormglassArcHitCooldowns[slot] > 0) { this.stormglassArcHitCooldowns[slot]--; }
    }
    let supercell = this.activeArenaGeometryVariant === 'EYE_OF_THE_SUPERCELL';
    for (let line = 0; line < Stage.STORMGLASS_ARC_Y.length; line++) {
      let phase = Stage.stormglassArcPhase(this.simTick, line);
      if (phase === 0) { this.match.sounds.vary(clips.fightReadyClip, 0.2, 1.34, 0.018); }
      if (Stage.stormglassArcState(this.simTick, line) !== 'LIVE') { continue; }
      let lineY = Stage.STORMGLASS_ARC_Y[line] - (supercell ? 28.0 : 0.0);
      for (let slot = 0; slot < this.activePlayers; slot++) {
        let bird = this.players[slot];
        if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || this.stormglassArcHitCooldowns[slot] > 0) { continue; }
        let touches = bird.x + bird.bodyWidth() >= Stage.STORMGLASS_ARC_MIN_X[line] && bird.x <= Stage.STORMGLASS_ARC_MAX_X[line] && bird.y + bird.bodyHeight() >= lineY - Stage.STORMGLASS_ARC_HALF_THICKNESS && bird.y <= lineY + Stage.STORMGLASS_ARC_HALF_THICKNESS;
        if (!touches) { continue; }
        this.stormglassArcHitCooldowns[slot] = Stage.STORMGLASS_ARC_HIT_COOLDOWN_FRAMES;
        let dealt = bird.receiveExternalDamage(Stage.STORMGLASS_ARC_DAMAGE);
        if (dealt <= 0.0) { continue; }
        let centerX = (Stage.STORMGLASS_ARC_MIN_X[line] + Stage.STORMGLASS_ARC_MAX_X[line]) * 0.5;
        let direction = Math.sign(bird.bodyCenterX() - centerX);
        if (direction === 0.0) { direction = (line & 1) === 0 ? -1.0 : 1.0; }
        bird.applyExternalDamageScaledLaunch(direction * 7.2, -8.4, dealt);
        bird.applyStun(16);
        this.shakeIntensity = Math.max(this.shakeIntensity, 13.0);
        this.match.sounds.vary(clips.bonkClip, 0.28, 1.54, 0.018);
      }
    }
  }
  static signalPowerLinePhase(tick, lineIndex) {
    let localTick = tick - Stage.SIGNAL_POWER_LINE_START_DELAY_FRAMES - Math.max(0, lineIndex) * Math.trunc(Stage.SIGNAL_POWER_LINE_STAGGER_FRAMES);
    return localTick < 0 ? -1 : mod(localTick, Stage.SIGNAL_POWER_LINE_CYCLE_FRAMES);
  }
  static signalPowerLineState(tick, lineIndex) {
    let phase = Stage.signalPowerLinePhase(tick, lineIndex);
    if (phase < 0) { return 'DORMANT'; }
    if (phase < Stage.SIGNAL_POWER_LINE_WARNING_FRAMES) { return 'WARNING'; }
    if (phase < Stage.SIGNAL_POWER_LINE_WARNING_FRAMES + Stage.SIGNAL_POWER_LINE_LIVE_FRAMES) {
      return 'LIVE';
    }
    return 'DORMANT';
  }
  applySignalSpirePowerLines() {
    for (let i = 0; i < this.signalPowerLineHitCooldowns.length; i++) {
      if (this.signalPowerLineHitCooldowns[i] > 0) { this.signalPowerLineHitCooldowns[i]--; }
    }
    for (let line = 0; line < Stage.SIGNAL_LANE_Y.length; line++) {
      let phase = Stage.signalPowerLinePhase(this.simTick, line);
      if (phase === 0) {
        this.match.sounds.vary(clips.fightReadyClip, 0.22, 1.28, 0.018);
      }
      if (Stage.signalPowerLineState(this.simTick, line) !== 'LIVE') { continue; }
      let lineY = Stage.SIGNAL_LANE_Y[line];
      for (let slot = 0; slot < this.activePlayers; slot++) {
        let bird = this.players[slot];
        if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || this.signalPowerLineHitCooldowns[slot] > 0) {
          continue;
        }
        let birdLeft = bird.x;
        let birdRight = bird.x + bird.bodyWidth();
        let birdTop = bird.y;
        let birdBottom = bird.y + bird.bodyHeight();
        let touchesWire = birdRight >= Stage.SIGNAL_POWER_LINE_MIN_X && birdLeft <= Stage.SIGNAL_POWER_LINE_MAX_X && birdBottom >= lineY - Stage.SIGNAL_POWER_LINE_HALF_THICKNESS && birdTop <= lineY + Stage.SIGNAL_POWER_LINE_HALF_THICKNESS;
        if (!touchesWire) { continue; }
        this.signalPowerLineHitCooldowns[slot] = Stage.SIGNAL_POWER_LINE_HIT_COOLDOWN_FRAMES;
        let dealt = bird.receiveExternalDamage(Stage.SIGNAL_POWER_LINE_DAMAGE);
        if (dealt <= 0.0) { continue; }
        let launchDirection = Math.sign(bird.bodyCenterX() - 3000.0);
        if (launchDirection === 0.0) { launchDirection = (line & 1) === 0 ? -1.0 : 1.0; }
        let damageLaunch = this.usesDamageScaledKnockback() ? Math.min(4.0, this.displayedDamageForBird(bird) * 0.022) : 0.0;
        let sizeLaunch = bird.incomingSizeKnockbackMultiplier();
        bird.vx = clamp(bird.vx + launchDirection * (6.5 + damageLaunch) * sizeLaunch, -18.0, 18.0);
        bird.vy = Math.min(bird.vy, -(8.8 + damageLaunch * 0.55) * sizeLaunch);
        bird.applyStun(18);
        this.shakeIntensity = Math.max(this.shakeIntensity, 7.0);
        this.flashAlpha = Math.max(this.flashAlpha, 0.08);
        this.match.sounds.vary(clips.bonkClip, 0.4, 1.42, 0.035);
        this.match.addToKillFeed("LIVE WIRE shocked " + bird.name + "! -" + Math.trunc(Math.round(dealt)) + " DMG");
        if (this.particleEffectsEnabled) {
          for (let spark = 0; spark < this.scaledParticleBurstCount(16); spark++) {
            let angle = this.nextParticleRandom() * Math.PI * 2.0;
            let speed = 3.0 + this.nextParticleRandom() * 6.0;
            this.particles.push(new Particle(bird.bodyCenterX(), bird.bodyCenterY(), Math.cos(angle) * speed, Math.sin(angle) * speed, spark % 3 === 0 ? Color.WHITE : Color.web("#00E5FF")));
          }
        }
        break;
      }
    }
  }
  applySilentAmphitheaterStillnessField() {
    for (let bird of this.players) {
      if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || bird.stunTime <= 0) { continue; }
      let dx = (bird.bodyCenterX() - Stage.SILENT_FIELD_CENTER_X) / Stage.SILENT_FIELD_RADIUS_X;
      let dy = (bird.bodyCenterY() - Stage.SILENT_FIELD_CENTER_Y) / Stage.SILENT_FIELD_RADIUS_Y;
      if (dx * dx + dy * dy > 1.0) { continue; }
      bird.vx *= 0.987;
      if (bird.vy < 0.0) { bird.vy *= 0.994; }
    }
  }
  applyPeregrineRunJetstreams() {
    if (this.activeArenaGeometryVariant !== 'PEREGRINE_RUN' || this.matchEnded) { return; }
    for (let bird of this.players) {
      if (bird === null || bird.health <= 0.0 || bird.classicBonusTarget || bird.isOnGround()) { continue; }
      let centerX = bird.bodyCenterX();
      let centerY = bird.bodyCenterY();
      let lowerDiveLane = centerY >= 2400 - 820.0 && ((centerX >= 900.0 && centerX <= 2140.0) || (centerX >= 3780.0 && centerX <= 5200.0));
      let upperDiveLane = centerY >= 2400 - 1450.0 && centerY <= 2400 - 760.0 && centerX >= 1800.0 && centerX <= 4200.0;
      if (!lowerDiveLane && !upperDiveLane) { continue; }
      let direction = bird.horizontalInputDirection();
      if (direction === 0 || Math.sign(bird.vx) === -direction) { continue; }
      bird.vx = clamp(bird.vx + direction * 0.26, -17.5, 17.5);
    }
  }
  isFrostbiteFjordActive() {
    return this.selectedMap === 'FROSTBITE_FJORD';
  }
  isStandingOnFrostbiteSnowbank(bird) {
    return !Number.isNaN(this.frostbiteSnowbankLandingY(bird, true));
  }
  frostbiteSnowbankLandingY(bird, currentFrameOnly) {
    if (!this.isFrostbiteFjordActive() || bird === null || (this.frostbiteSnowbanks.length === 0)) {
      return NaN;
    }
    let bodyW = 80.0 * bird.sizeMultiplier;
    let bodyH = 80.0 * bird.sizeMultiplier;
    let centerX = bird.x + bodyW * 0.5;
    let bottom = bird.y + bodyH;
    for (let bank of this.frostbiteSnowbanks) {
      if (bank.health <= 0) {
        continue;
      }
      if (centerX < bank.x + 8.0 || centerX > bank.x + bank.w - 8.0) {
        continue;
      }
      if (currentFrameOnly) {
        if (bottom >= bank.y && bottom <= bank.y + Math.max(12.0, bank.h * 0.32) && bird.y <= bank.y + 2.0) {
          return bank.y;
        }
      } else { if (bottom >= bank.y && bird.y < bank.y + bank.h && bird.vy >= 0.0 && bird.y <= bank.y) {
        return bank.y;
      } }
    }
    return NaN;
  }
  resolveFrostbiteSnowbankCollision(bird, prevX, prevY) {
    if (!this.isFrostbiteFjordActive() || bird === null || bird.health <= 0 || (this.frostbiteSnowbanks.length === 0)) {
      return;
    }
    let bodyW = 80.0 * bird.sizeMultiplier;
    let bodyH = 80.0 * bird.sizeMultiplier;
    let left = bird.x;
    let right = bird.x + bodyW;
    let top = bird.y;
    let bottom = bird.y + bodyH;
    let prevRight = prevX + bodyW;
    let prevBottom = prevY + bodyH;
    for (let bank of this.frostbiteSnowbanks) {
      if (bank.health <= 0) {
        continue;
      }
      let overlapX = Math.min(right, bank.x + bank.w) - Math.max(left, bank.x);
      let overlapY = Math.min(bottom, bank.y + bank.h) - Math.max(top, bank.y);
      if (overlapX <= 0 || overlapY <= 0) {
        continue;
      }
      if (prevBottom <= bank.y + 8.0 && bottom > bank.y && bird.vy >= 0.0) {
        bird.y = bank.y - bodyH;
        bird.vy = Math.min(0.0, bird.vy);
        continue;
      }
      if (prevRight <= bank.x && bird.vx > 0.0) {
        bird.x = bank.x - bodyW - 0.5;
        bird.vx = Math.min(0.0, bird.vx) * 0.35;
      } else { if (prevX >= bank.x + bank.w && bird.vx < 0.0) {
        bird.x = bank.x + bank.w + 0.5;
        bird.vx = Math.max(0.0, bird.vx) * 0.35;
      } else { if (overlapX < overlapY) {
        let bankCenter = bank.centerX();
        if (bird.x + bodyW * 0.5 < bankCenter) {
          bird.x -= overlapX + 0.5;
          bird.vx = Math.min(0.0, bird.vx) * 0.35;
        } else {
          bird.x += overlapX + 0.5;
          bird.vx = Math.max(0.0, bird.vx) * 0.35;
        }
      } } }
    }
  }
  damageFrostbiteSnowbanks(attacker, attackCenterX, attackCenterY, horizontalReach, verticalReach, rawDamage) {
    if (!this.isFrostbiteFjordActive() || attacker === null || (this.frostbiteSnowbanks.length === 0)) {
      return;
    }
    for (let it = iter(this.frostbiteSnowbanks); it.hasNext(); ) {
      let bank = it.next();
      let halfW = bank.w * 0.5;
      let halfH = bank.h * 0.5;
      if (Math.abs(bank.centerX() - attackCenterX) > halfW + horizontalReach || Math.abs(bank.centerY() - attackCenterY) > halfH + verticalReach) {
        continue;
      }
      let damage = Math.max(7, Math.trunc(Math.round(rawDamage * 0.72)));
      bank.health = Math.max(0, bank.health - damage);
      bank.damageFlash = 10;
      this.emitFrostbiteSnowbankChips(bank.centerX(), bank.y + bank.h * 0.36, Math.sign(bank.centerX() - attackCenterX), 12, Color.web("#E1F5FE"));
      this.shakeIntensity = Math.max(this.shakeIntensity, 3.5);
      if (bank.health <= 0) {
        this.shatterFrostbiteSnowbank(it, bank, false, 0);
      }
    }
  }
  hitFrostbiteSnowbankWithIce(x, y, radius, direction, ultimate) {
    if (!this.isFrostbiteFjordActive() || (this.frostbiteSnowbanks.length === 0)) {
      return false;
    }
    for (let it = iter(this.frostbiteSnowbanks); it.hasNext(); ) {
      let bank = it.next();
      if (Math.abs(bank.centerX() - x) > bank.w * 0.5 + radius || Math.abs(bank.centerY() - y) > bank.h * 0.5 + radius) {
        continue;
      }
      this.shatterFrostbiteSnowbank(it, bank, true, direction === 0 ? 1 : direction);
      this.shakeIntensity = Math.max(this.shakeIntensity, ultimate ? 8.0 : 5.5);
      return true;
    }
    return false;
  }
  shatterFrostbiteSnowbank(iterator, bank, iceImpact, direction) {
    this.emitFrostbiteSnowbankChips(bank.centerX(), bank.y + bank.h * 0.4, direction === 0 ? 1.0 : direction, iceImpact ? 34 : 24, iceImpact ? Color.web("#B3E5FC") : Color.WHITE);
    iterator.remove();
  }
  emitFrostbiteSnowbankChips(x, y, direction, count, color) {
    let dir = direction === 0.0 ? 1.0 : Math.sign(direction);
    for (let i = 0; i < Math.max(1, count); i++) {
      let spray = -Math.PI * 0.62 + (this.nextParticleRandom() - 0.5) * 1.2;
      let speed = 2.0 + this.nextParticleRandom() * 6.2;
      this.particles.push(new Particle(x + (this.nextParticleRandom() - 0.5) * 46.0, y + (this.nextParticleRandom() - 0.5) * 28.0, Math.cos(spray) * speed * dir + (this.nextParticleRandom() - 0.5) * 1.2, Math.sin(spray) * speed - 1.8, color.deriveColor(0, 1, 1, 0.78)));
    }
  }
  isDockWaterActive() {
    return (this.selectedMap === 'DOCK' || this.selectedMap === 'DESERT') && this.dockWaterW > 0 && this.dockWaterH > 0;
  }
  isDockWaterAt(worldX, worldY) {
    return this.isDockWaterActive() && worldX >= this.dockWaterX && worldX <= this.dockWaterX + this.dockWaterW && worldY >= this.dockWaterY && worldY <= this.dockWaterY + this.dockWaterH;
  }
  dockWaterSurfaceY() {
    return this.dockWaterY;
  }
  dockDrownDepthY() {
    return this.dockDrownY > 0 ? this.dockDrownY : 3000 + 1;
  }
  dockWaterMidY() {
    return this.dockWaterY + Math.min(220.0, this.dockWaterH * 0.42);
  }
  isDockSkiffPlatform(p) {
    if (p === null || this.selectedMap !== 'DOCK') { return false; }
    let centerX = p.x + p.w / 2.0;
    return centerX >= this.dockWaterX - 40 && centerX <= this.dockWaterX + 1100 && p.y >= this.dockWaterY - 48 && p.y <= this.dockWaterY + 18 && p.w <= 320 && p.h <= 28;
  }
  dockShipVisualX() {
    return 6000 * 0.5 - 448.0 * Stage.DOCK_SHIP_SCALE;
  }
  dockShipVisualY() {
    return this.dockWaterSurfaceY() - 360.0;
  }
  dockShipCannonMuzzleX() {
    return this.dockShipVisualX() + 120.0 * Stage.DOCK_SHIP_SCALE;
  }
  dockShipCannonMuzzleY() {
    return this.dockShipVisualY() + 146.0 * Stage.DOCK_SHIP_SCALE;
  }
  dockBombTargetX(target) {
    if (target === null) {
      return clamp(this.battlefieldSpawnCenterX(), 120.0, 6000 - 120.0);
    }
    return clamp(target.x + 40 * target.sizeMultiplier, 120.0, 6000 - 120.0);
  }
  dockBombTargetY(target) {
    if (target === null) {
      return clamp(2400 - 80.0, 120.0, this.dockDrownDepthY() - 90.0);
    }
    return clamp(target.y + 40 * target.sizeMultiplier, 120.0, this.dockDrownDepthY() - 90.0);
  }
  paint(g, ambientFx) {
    switch (this.selectedMap) {
      case 'FOREST': {
        {
          if (this.activeArenaGeometryVariant === 'HARVEST_TRIBUNAL') {
            this.drawHarvestTribunalArena(g, ambientFx);
          } else { if (this.activeArenaGeometryVariant === 'STILLWATER_MARSH') {
            this.drawStillwaterMarshArena(g, ambientFx);
          } else {
            this.drawForestArena(g, ambientFx);
          } }
        }
        break;
      }
      case 'SKYCLIFFS': {
        {
          switch (this.activeArenaGeometryVariant) {
            case 'CROWN_DUEL': {
              this.drawCommandBridgeArena(g, ambientFx);
              break;
            }
            case 'SKYBREAK_SPIRES': {
              this.drawSkybreakSpiresArena(g, ambientFx);
              break;
            }
            case 'PEREGRINE_RUN': {
              this.drawPeregrineRunArena(g, ambientFx);
              break;
            }
            case 'TEMPEST_SUMMIT': {
              this.drawTempestSummitArena(g, ambientFx);
              break;
            }
            default: {
              this.drawSkyCliffsArena(g, ambientFx);
              break;
            }
          }
        }
        break;
      }
      case 'VIBRANT_JUNGLE': {
        {
          if (this.activeArenaGeometryVariant === 'HEARTBLOOM_SANCTUARY') {
            this.drawHeartbloomSanctuary(g, ambientFx);
            break;
          }
          if (this.activeArenaGeometryVariant === 'CARRION_THRONE') {
            this.drawCarrionThroneArena(g, ambientFx);
          } else {
            this.drawVibrantJungleArena(g, ambientFx);
          }
        }
        break;
      }
      case 'DESERT': {
        {
          if (this.activeArenaGeometryVariant === 'REDLINE_CANYON') {
            this.drawRedlineCanyonArena(g, ambientFx);
          } else {
            this.drawDesertArena(g, ambientFx);
          }
        }
        break;
      }
      case 'DOCK': {
        this.drawDockArena(g, ambientFx);
        break;
      }
      case 'FROSTBITE_FJORD': {
        {
          if (this.activeArenaGeometryVariant === 'LAST_ICE_SHELF') {
            this.drawLastIceShelfArena(g, ambientFx);
          } else {
            this.drawFrostbiteFjordArena(g, ambientFx);
          }
        }
        break;
      }
      case 'ASHFALL_CATHEDRAL': {
        {
          if (this.activeArenaGeometryVariant === 'FROZEN_CALDERA') {
            this.drawFrozenCalderaArena(g, ambientFx);
          } else { if (this.activeArenaGeometryVariant === 'OBSIDIAN_FOUNDRY') {
            this.drawObsidianFoundryArena(g, ambientFx);
          } else {
            this.drawAshfallCathedralArena(g, ambientFx);
          } }
        }
        break;
      }
      case 'PRISON': {
        this.drawPrisonArena(g, ambientFx);
        break;
      }
      case 'RESONANCE_HALL': {
        this.drawResonanceHallArena(g, ambientFx);
        break;
      }
      case 'SIGNAL_SPIRE': {
        this.drawSignalSpireArena(g, ambientFx);
        break;
      }
      case 'SILENT_AMPHITHEATER': {
        this.drawSilentAmphitheaterArena(g, ambientFx);
        break;
      }
      case 'GLASSWIND_CAUSEWAY': {
        this.drawGlasswindCausewayArena(g, ambientFx);
        break;
      }
      case 'WORLDSEAM': {
        this.drawWorldseamArena(g, ambientFx);
        break;
      }
      case 'MIDNIGHT_WORKSHOP': {
        this.drawMidnightWorkshopArena(g, ambientFx);
        break;
      }
      case 'CARRION_EXCHANGE': {
        this.drawCarrionExchangeArena(g, ambientFx);
        break;
      }
      case 'ONEIRIC_OBSERVATORY': {
        this.drawOneiricObservatoryArena(g, ambientFx);
        break;
      }
      case 'STORMGLASS_REFINERY': {
        this.drawStormglassRefineryArena(g, ambientFx);
        break;
      }
      case 'BATTLEFIELD': {
        {
          if (this.isBeaconCrownBattlefieldContext()) {
            this.drawBeaconCrownBattlefield(g, ambientFx);
          } else {
            this.drawPremiumBattlefieldArena(g, ambientFx);
          }
        }
        break;
      }
      case 'BEACON_CROWN': {
        {
          if (this.activeArenaGeometryVariant === 'DAWNWATCH_BASTION') {
            this.drawDawnwatchBastionArena(g, ambientFx);
          } else {
            this.drawBeaconCrownBattlefield(g, ambientFx);
          }
        }
        break;
      }
      case 'CAVE': {
        this.drawEchoCavernArena(g, ambientFx);
        break;
      }
      case 'CITY': {
        this.drawCityArena(g, ambientFx);
        break;
      }
    }
    if (this.classicModeActive) {
      if (this.classicClosedHeartbloomPetal !== null) {
        let p = this.classicClosedHeartbloomPetal;
        g.setFill(Color.web("#25142A", 0.88));
        g.fillRoundRect(p.x, p.y, p.w, p.h, 70, 70);
        g.setStroke(Color.web("#75446D"));
        g.setLineWidth(7.0);
        g.strokeRoundRect(p.x, p.y, p.w, p.h, 70, 70);
      }
      for (let bell of this.classicDawnBells) {
        g.setStroke(Color.web(bell.lit ? "#FFF59D" : "#7B5A36", bell.lit ? 0.98 : 0.76));
        g.setLineWidth(bell.lit ? 13.0 : 8.0);
        g.strokeOval(bell.x - 88, bell.y - 110, 176, 220);
        g.setFill(Color.web(bell.lit ? "#FFD54F" : "#4A3741", 0.78));
        g.fillOval(bell.x - 60, bell.y - 82, 120, 164);
      }
      this.drawClassicRoadrunnerRouteFeatures(g);
    }
    if (!(this.swingingVines.length === 0)) {
      this.drawSwingingVines(g, ambientFx);
    }
    if (this.dockShipBomb !== null) {
      this.drawDockShipBomb(g, this.dockShipBomb);
    }
    for (let rush of this.prisonerRushes) {
      if (rush.active() && !this.isWorldRectOutsideCamera(rush.x - 62, rush.y - 52, 124, 104, 180)) {
        this.drawPrisonerRush(g, rush);
      }
    }
    for (let piranha of this.piranhaHazards) {
      if (this.isWorldRectOutsideCamera(piranha.x - 42, piranha.y - 28, 84, 56, 180)) {
        continue;
      }
      this.drawPiranhaHazard(g, piranha);
    }
  }
  hazards() {
    if (this.versusStageHazardsEnabled()) {
      this.applyPeregrineRunJetstreams();
      this.applyCharlesArenaRuntimeEffects();
      this.applyRazorbillArenaRuntimeEffects();
      this.applyGrinchHawkArenaRuntimeEffects();
      this.applyVultureArenaRuntimeEffects();
      this.applyStormglassRefineryRuntimeEffects();
    }
  }
  environment() {
    for (let b of this.players) {
      if (b === null || b.health <= 0) { continue; }
      for (let node of this.nectarNodes) {
        if (!node.active) { continue; }
        let dx = node.x - b.bodyCenterX();
        let dy = node.y - b.bodyCenterY();
        if (dx * dx + dy * dy < 6400) {
          node.active = false;
          if (node.isSpeed) {
            b.speedBoostTimer = 300;
            b.speedMultiplier = 1.2;
            this.match.addToKillFeed(b.name + " sipped SPEED NECTAR! +20% speed");
          } else {
            b.hoverRegenTimer = 300;
            b.hoverRegenMultiplier = 1.5;
            this.match.addToKillFeed(b.name + " sipped HOVER NECTAR! Better hover regen");
          }
          let particleCount = this.scaledParticleBurstCount(30);
          for (let i = 0; i < particleCount; i++) {
            let angle = this.nextParticleRandom() * Math.PI * 2;
            this.particles.push(new Particle(node.x, node.y, Math.cos(angle) * 8, Math.sin(angle) * 8 - 4, node.isSpeed ? Color.YELLOW : Color.AQUA));
          }
        }
      }
    }
    this.updateSwingingVines();
    for (let it = iter(this.piranhaHazards); it.hasNext(); ) {
      let p = it.next();
      p.age++;
      if (p.biteCooldown > 0) { p.biteCooldown--; }
      if (p.breachCooldown > 0) { p.breachCooldown--; }
      if (p.retargetCooldown > 0) { p.retargetCooldown--; }
      if (!this.isDockWaterActive()) {
        it.remove();
        continue;
      }
      let surfaceY = this.dockWaterSurfaceY();
      let minY = surfaceY + 26;
      let maxY = this.dockDrownDepthY() - 54;
      let target = p.target;
      if (target === null || target.health <= 0 || p.retargetCooldown <= 0) {
        let best = null;
        let bestSq = Number.MAX_VALUE;
        for (let b of this.players) {
          if (b === null || b.health <= 0) { continue; }
          let tx = b.bodyCenterX();
          let ty = b.bodyCenterY();
          let inWater = this.isDockWaterAt(tx, ty);
          let nearSurface = tx >= this.dockWaterX && tx <= this.dockWaterX + this.dockWaterW && ty >= surfaceY - 120 && ty <= surfaceY + 150;
          if (!inWater && !nearSurface) { continue; }
          let dx = tx - p.x;
          let dy = ty - p.y;
          let distSq = dx * dx + dy * dy;
          if (distSq < bestSq) {
            bestSq = distSq;
            best = b;
          }
        }
        p.target = best;
        target = best;
        p.retargetCooldown = 10;
      }
      let targetX = target !== null ? target.bodyCenterX() : p.x + Math.sign(p.vx === 0 ? 1.0 : p.vx) * 120;
      let targetY = target !== null ? target.bodyCenterY() + 8.0 * target.sizeMultiplier : this.dockWaterMidY();
      let targetNearSurface = target !== null && targetY <= surfaceY + 94;
      let breaching = p.y < minY - 2 || p.vy < -3.2;
      if (!breaching && p.breachCooldown <= 0 && targetNearSurface && p.y <= minY + 84 && Math.abs(targetX - p.x) < 160) {
        p.vy = -9.8 - Math.max(0.0, 80.0 - Math.abs(targetX - p.x)) * 0.018;
        p.vx += Math.sign(targetX - p.x) * 2.0;
        p.breachCooldown = 72;
        breaching = true;
        for (let i = 0; i < this.scaledParticleBurstCount(8); i++) {
          let sprayX = p.x + (this.nextParticleRandom() - 0.5) * 30;
          this.particles.push(new Particle(sprayX, surfaceY + this.nextParticleRandom() * 10, (this.nextParticleRandom() - 0.5) * 5, -3.2 - this.nextParticleRandom() * 3.5, Color.web("#B3E5FC", 0.85)));
        }
      } else { if (!breaching && p.breachCooldown <= 0 && target === null && p.age % 210 === 0) {
        p.vy = -7.8;
        p.breachCooldown = 150;
        breaching = true;
      } }
      if (breaching) {
        let dx = targetX - p.x;
        p.vx += Math.sign(dx === 0 ? (p.vx === 0 ? 1.0 : p.vx) : dx) * 0.16;
        p.vx = clamp(p.vx, -8.4, 8.4);
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.58;
        if (p.y < surfaceY - 78) {
          p.y = surfaceY - 78;
          p.vy = Math.max(p.vy, -1.8);
        }
        if (p.y >= minY) {
          p.y = minY;
          p.vy = Math.abs(p.vy) * 0.22;
          for (let i = 0; i < this.scaledParticleBurstCount(8); i++) {
            this.particles.push(new Particle(p.x + (this.nextParticleRandom() - 0.5) * 24, surfaceY + this.nextParticleRandom() * 8, (this.nextParticleRandom() - 0.5) * 4.5, -2.0 - this.nextParticleRandom() * 2.0, Color.web("#80DEEA", 0.8)));
          }
        }
      } else {
        let desiredY = 0;
        if (target !== null) {
          let minSwimY = Math.min(surfaceY + 36, maxY);
          let maxSwimY = Math.max(surfaceY + 36, maxY);
          desiredY = clamp(targetY, minSwimY, maxSwimY);
        } else {
          desiredY = this.dockWaterMidY();
        }
        let dx = targetX - p.x;
        let dy = desiredY - p.y;
        let dist = Math.hypot(dx, dy);
        if (dist > 0.001) {
          p.vx += dx / dist * 0.22;
          p.vy += dy / dist * 0.18;
        }
        p.vx = clamp(p.vx, -7.2, 7.2);
        p.vy = clamp(p.vy, -5.4, 5.4);
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < minY) {
          p.y = minY;
          p.vy = Math.abs(p.vy) * 0.35;
        }
        if (p.y > maxY) {
          p.y = maxY;
          p.vy = -Math.abs(p.vy) * 0.45;
        }
      }
      if (p.x < this.dockWaterX + 20) {
        p.x = this.dockWaterX + 20;
        p.vx = Math.abs(p.vx) * 0.7;
      }
      if (p.x > this.dockWaterX + this.dockWaterW - 20) {
        p.x = this.dockWaterX + this.dockWaterW - 20;
        p.vx = -Math.abs(p.vx) * 0.7;
      }
      if (target !== null && p.biteCooldown <= 0) {
        if (Math.hypot(targetX - p.x, targetY - p.y) < (breaching ? 78 : 62)) {
          let dealtDamage = target.receiveExternalDamage(breaching ? 10 : 7);
          if (dealtDamage > 0) {
            this.match.addToKillFeed("PIRANHA ripped " + target.name + "! -" + Math.trunc(Math.round(dealtDamage)) + " HP");
            target.vx += Math.sign(p.vx === 0 ? (targetX >= p.x ? 1 : -1) : p.vx) * (breaching ? 11.5 : 8.5);
            target.vy -= breaching ? 10.0 : 7.5;
            for (let i = 0; i < this.scaledParticleBurstCount(16); i++) {
              let angle = this.nextParticleRandom() * Math.PI * 2;
              let spd = 4 + this.nextParticleRandom() * 7;
              this.particles.push(new Particle(p.x, p.y, Math.cos(angle) * spd, Math.sin(angle) * spd - 2, Color.web("#EF5350")));
            }
            p.biteCooldown = breaching ? 60 : 50;
          }
        }
      }
      if (p.age > 1600) {
        it.remove();
      }
    }
    if (this.versusStageHazardsEnabled()) {
      this.updateDockStageHazards();
      this.updatePrisonStageHazards();
      this.updateAshfallCathedralHazards();
    }
    if (this.versusStageHazardsEnabled() && this.selectedMap === 'CITY' && this.simTick - this.lastWindBurstTime > Stage.WIND_BURST_INTERVAL) {
      this.lastWindBurstTime = this.simTick;
      shuffle(this.windVents, this.random);
      let bursts = 2 + this.random.nextInt(2);
      for (let i = 0; i < Math.min(bursts, this.windVents.length); i++) {
        let vent = this.windVents[i];
        vent.cooldown = 120;
        for (let b of this.players) {
          if (b !== null && b.health > 0) {
            let dx = b.bodyCenterX() - (vent.x + vent.w / 2);
            if (Math.abs(dx) < vent.w / 2 + 100 && b.y > vent.y - 300) {
              if (b.isDownHeld()) {
                b.vy *= 0.85;
              } else {
                b.vy = Math.min(b.vy, Stage.WIND_FORCE);
              }
              this.match.addToKillFeed("WIND GUST lifts " + b.name + "!");
              let particleCount = this.scaledParticleBurstCount(40);
              for (let j = 0; j < particleCount; j++) {
                let angle = -Math.PI / 2 + (this.nextParticleRandom() - 0.5) * 0.8;
                let spd = 8 + this.nextParticleRandom() * 12;
                this.particles.push(new Particle(vent.x + vent.w / 2 + (this.nextParticleRandom() - 0.5) * vent.w, vent.y - 20, Math.cos(angle) * spd, Math.sin(angle) * spd, Color.CYAN.deriveColor(0, 1, 1, 0.7)));
              }
            }
          }
        }
      }
    }
    for (let v of this.windVents) { if (v.cooldown > 0) { v.cooldown--; } }
  }
}
