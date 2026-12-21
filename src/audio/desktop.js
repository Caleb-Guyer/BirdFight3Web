// Generated from Bird Fight 3 (26bbc03) by tools/ImportAudio.java.
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
export const clips={
  bonkClip:'hit',
  butterClip:'thwump',
  jalapenoClip:'sizzle',
  swingClip:'whoosh',
  hugewaveClip:'bigwave',
  vaseBreakingClip:'shatter',
  cherrybombClip:'boom',
  steamAchievementClip:'achievement',
  fightReadyClip:'fighter-ready',
  rebirthNovaClip:'rebirth-nova',
  swingLightClip:'swing-light',
  swingHeavyClip:'swing-heavy',
  impactLightClip:'impact-light',
  impactMediumClip:'impact-medium',
  impactHeavyClip:'impact-heavy',
  launchTailClip:'launch-tail',
  shieldBlockClip:'shield-block',
  shieldParryClip:'shield-parry',
  shieldBreakClip:'shield-break',
  attackClankClip:'attack-clank',
  buttonClickClip:'click',
  zombieFallingClip:'fallwhistle',
};
const BUTTON_CLICK_BASE_VOLUME=0.9;
const ACHIEVEMENT_SOUND_BASE_VOLUME=1.0;
const ERROR_SOUND_BASE_VOLUME=0.6;
export const directions={
  's44_old_sparrow_death-8':{shot:'CLOSE',motion:'FALL'},
  's80_eagle_end-0':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-22':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-23':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-24':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-25':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-26':{shot:'WIDE',motion:'EXIT_LEFT'},
  's80_eagle_end-27':{shot:'WIDE',motion:'EXIT_LEFT'},
  's80_eagle_end-30':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-32':{shot:'WIDE',motion:'EXIT_LEFT'},
  's80_eagle_end-42':{shot:'WIDE',motion:'EXIT_RIGHT'},
  's80_eagle_end-48':{shot:'CLOSE',motion:'FALL'},
  's81_beyond_the_map-8':{shot:'REVEAL',motion:'RISE'},
};

export class DesktopSounds {
  playHitSound(intensity) {
    this.playCombatImpactSfx(intensity, 0.0, false);
  }
  playCombatImpactSfx(damage, launchSpeed, finisher) {
    let safeDamage = Math.max(0.0, damage);
    let safeLaunchSpeed = Math.max(0.0, launchSpeed);
    let weight = Math.max(safeDamage, safeLaunchSpeed * 0.62);
    let normalized = clamp(weight / 38.0, 0.0, 1.0);
    let primary = null;
    let volume = 0;
    let rate = 0;
    let spread = 0;
    let priority = 0;
    if (finisher || weight >= 23.0) {
      primary = clips.impactHeavyClip;
      volume = 0.62 + normalized * 0.3;
      rate = 1.03 - normalized * 0.12;
      spread = 0.028;
      priority = finisher ? 8 : 5;
    } else { if (weight >= 8.0) {
      primary = clips.impactMediumClip;
      volume = 0.42 + normalized * 0.34;
      rate = 1.08 - normalized * 0.1;
      spread = 0.045;
      priority = 3;
    } else {
      primary = clips.impactLightClip;
      volume = 0.24 + normalized * 0.42;
      rate = 1.16 - normalized * 0.1;
      spread = 0.065;
      priority = 1;
    } }
    this.vary(primary, volume, rate, spread, priority);
    let launched = finisher || safeLaunchSpeed >= 18.0 || weight >= 31.0;
    if (launched && clips.launchTailClip !== null) {
      let launchVolume = finisher ? 0.72 : clamp(0.25 + safeLaunchSpeed / 70.0, 0.28, 0.62);
      let launchRate = clamp(1.12 - safeLaunchSpeed / 180.0, 0.82, 1.08);
      this.vary(clips.launchTailClip, launchVolume, launchRate, 0.025, finisher ? 7 : 4);
    }
  }
  playShieldImpactSfx(damage, parried) {
    let strength = clamp(Math.max(0.0, damage) / 28.0, 0.0, 1.0);
    let clip = parried ? clips.shieldParryClip : clips.shieldBlockClip;
    this.vary(clip, (parried ? 0.62 : 0.36) + strength * (parried ? 0.24 : 0.3), parried ? 1.04 + strength * 0.06 : 1.1 - strength * 0.15, parried ? 0.018 : 0.032, parried ? 7 : 4);
  }
  playShieldBreakSfx() {
    let clip = clips.shieldBreakClip;
    this.vary(clip, 0.92, 0.96, 0.018, 8);
  }
  playAttackClankSfx(strength) {
    let weight = clamp(Math.max(0.0, strength) / 24.0, 0.0, 1.0);
    let clip = clips.attackClankClip;
    this.vary(clip, 0.44 + weight * 0.32, 1.14 - weight * 0.16, 0.028, 5);
  }
  playButterSfx() {
    this.vary(clips.butterClip, 1.0, 1.0, 0.06);
  }
  playJalapenoSfx() {
    this.vary(clips.jalapenoClip, 1.0, 1.0, 0.06);
  }
  playSwingSfx() {
    this.vary(clips.swingClip, 1.0, 1.0, 0.09);
  }
  playPigeonAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.54 + charge * 0.2, 1.3 - charge * 0.24, 0.045);
  }
  playEagleAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.62 + charge * 0.22, 0.98 - charge * 0.1, 0.025);
  }
  playFalconAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.54 + charge * 0.18, 1.18 - charge * 0.14, 0.045);
  }
  playPhoenixAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.6 + charge * 0.24, 1.12 - charge * 0.16, 0.045);
    this.vary(clips.jalapenoClip, 0.1 + charge * 0.08, 1.42 - charge * 0.1, 0.025);
  }
  playHummingbirdAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.46 + charge * 0.16, 1.32 - charge * 0.16, 0.055);
  }
  playTurkeyAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.62 + charge * 0.24, 0.96 - charge * 0.12, 0.028);
  }
  playRoosterAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.54 + charge * 0.22, 1.26 - charge * 0.12, 0.05);
  }
  playRoadrunnerAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.48 + charge * 0.18, 1.28 - charge * 0.08, 0.06);
  }
  playPenguinAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.52 + charge * 0.2, 1.06 - charge * 0.12, 0.045);
    this.vary(clips.vaseBreakingClip, 0.07 + charge * 0.05, 1.64 - charge * 0.1, 0.018);
  }
  playShoebillAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.56 + charge * 0.22, 0.94 - charge * 0.08, 0.024);
  }
  playCharlesAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.48 + charge * 0.19, 1.12 - charge * 0.12, 0.052);
  }
  playRazorbillAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.52 + charge * 0.21, 1.24 - charge * 0.13, 0.04);
  }
  playGrinchHawkAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.5 + charge * 0.22, 0.91 - charge * 0.09, 0.05);
  }
  playVultureAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.54 + charge * 0.24, 0.9 - charge * 0.07, 0.026);
  }
  playOpiumBirdAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.43 + charge * 0.2, 1.08 - charge * 0.1, 0.045);
  }
  playHeisenbirdAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.46 + charge * 0.22, 1.08 - charge * 0.1, 0.034);
    this.vary(clips.vaseBreakingClip, 0.08 + charge * 0.06, 1.72 - charge * 0.14, 0.016);
  }
  playRavenAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingClip, 0.44 + charge * 0.22, 0.92 - charge * 0.09, 0.035);
  }
  playGooseAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.56 + charge * 0.24, 0.93 - charge * 0.07, 0.024);
  }
  playKiwiAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.52 + charge * 0.23, 1.02 - charge * 0.08, 0.028);
  }
  playTitmouseAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.44 + charge * 0.18, 1.3 - charge * 0.14, 0.055);
  }
  playBatAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingLightClip, 0.46 + charge * 0.2, 1.16 - charge * 0.13, 0.052);
  }
  playPelicanAttackWhoosh(chargeRatio) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.swingHeavyClip, 0.58 + charge * 0.25, 0.9 - charge * 0.07, 0.024);
  }
  playPigeonFeatherBurstSfx(ultimate) {
    this.vary(clips.swingClip, ultimate ? 0.72 : 0.56, ultimate ? 1.42 : 1.58, 0.035);
  }
  playPigeonRushSfx(ultimate) {
    this.vary(clips.swingClip, ultimate ? 0.84 : 0.68, ultimate ? 0.72 : 0.82, 0.035);
  }
  playPigeonFlutterSfx(ultimate) {
    this.vary(clips.swingClip, ultimate ? 0.7 : 0.54, ultimate ? 1.52 : 1.68, 0.04);
  }
  playPigeonScavengeSfx(airborne, ultimate) {
    if (airborne) {
      this.vary(clips.swingClip, ultimate ? 0.76 : 0.6, ultimate ? 0.78 : 0.9, 0.035);
    } else {
      this.vary(clips.bonkClip, ultimate ? 0.48 : 0.34, ultimate ? 0.74 : 0.86, 0.025);
    }
  }
  playPigeonCoronationSfx() {
    this.vary(clips.hugewaveClip, 0.78, 0.64, 0.018);
    this.vary(clips.swingClip, 0.44, 1.62, 0.025);
  }
  playPigeonLightImpactSfx(damage) {
    let intensity = clamp(damage / 8.0, 0.25, 1.0);
    this.vary(clips.bonkClip, 0.22 + intensity * 0.22, 1.18 - intensity * 0.1, 0.045);
  }
  playHugewaveSfx() {
    this.vary(clips.hugewaveClip, 1.0, 1.0, 0.05);
  }
  playZombieFallSfx() {
    this.vary(clips.zombieFallingClip, 1.0, 1.0, 0.07);
  }
  playVaseBreakingSfx() {
    this.vary(clips.vaseBreakingClip, 1.0, 1.0, 0.08);
  }
  playHeisenBrittleShatterSfx(repeatingUltimateMark) {
    this.vary(clips.vaseBreakingClip, repeatingUltimateMark ? 0.3 : 0.58, repeatingUltimateMark ? 1.28 : 1.62, 0.025);
  }
  playRavenRoutePayoffSfx(ultimate) {
    this.vary(clips.swingClip, ultimate ? 0.68 : 0.52, ultimate ? 0.7 : 0.84, 0.025);
  }
  playGooseHonkSfx(chargeRatio, empowered, hitAny) {
    let charge = clamp(chargeRatio, 0.0, 1.0);
    this.vary(clips.hugewaveClip, 0.32 + charge * 0.36 + (empowered ? 0.08 : 0.0), 1.08 - charge * 0.34 - (empowered ? 0.08 : 0.0), 0.025);
    if (hitAny) {
      this.vary(clips.bonkClip, 0.14 + charge * 0.18 + (empowered ? 0.06 : 0.0), 0.96 - charge * 0.2, 0.018);
    }
  }
  playCherrybombSfx() {
    this.stop(clips.cherrybombClip);
    this.play(clips.cherrybombClip, 1.0);
  }
  playRebirthNovaSfx() {
    this.stop(clips.rebirthNovaClip);
    this.play(clips.rebirthNovaClip, 1.0);
  }
  playHummingbirdNeedleheartSfx() {
    this.stop(clips.swingClip);
    this.vary(clips.swingClip, 0.82, 1.92, 0.018);
    this.vary(clips.vaseBreakingClip, 0.58, 1.74, 0.02);
    this.vary(clips.hugewaveClip, 0.46, 0.64, 0.014);
    this.vary(clips.bonkClip, 0.24, 0.58, 0.012);
  }
  playRoosterStampedeSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.88, 1.18, 0.025);
    this.vary(clips.swingClip, 0.55, 0.72, 0.035);
    this.vary(clips.bonkClip, 0.36, 0.62, 0.025);
  }
  playAbsoluteZeroFortressSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.92, 0.66, 0.018);
    this.vary(clips.vaseBreakingClip, 0.62, 0.74, 0.025);
    this.vary(clips.bonkClip, 0.3, 0.48, 0.018);
  }
  playShoebillFinalStillnessSfx() {
    this.stop(clips.vaseBreakingClip);
    this.vary(clips.vaseBreakingClip, 0.78, 1.92, 0.018);
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.86, 0.52, 0.018);
    this.vary(clips.bonkClip, 0.42, 0.58, 0.016);
    this.vary(clips.swingClip, 0.38, 1.78, 0.025);
  }
  playMockingbirdShadowCourtSfx() {
    this.stop(clips.vaseBreakingClip);
    this.vary(clips.vaseBreakingClip, 0.7, 0.54, 0.016);
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.82, 0.62, 0.018);
    this.vary(clips.swingClip, 0.42, 1.48, 0.026);
    this.vary(clips.bonkClip, 0.34, 0.72, 0.018);
  }
  playRazorbillGuillotineWakeSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.78, 0.58, 0.016);
    this.stop(clips.vaseBreakingClip);
    this.vary(clips.vaseBreakingClip, 0.72, 1.52, 0.018);
    this.vary(clips.swingClip, 0.62, 1.88, 0.024);
    this.vary(clips.bonkClip, 0.28, 0.52, 0.014);
  }
  playTurkeyHarvestTribunalSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.86, 0.72, 0.018);
    this.vary(clips.vaseBreakingClip, 0.62, 1.34, 0.018);
    this.vary(clips.swingClip, 0.48, 0.82, 0.022);
    this.vary(clips.bonkClip, 0.44, 0.56, 0.014);
  }
  playRoadrunnerRedlineExecutionSfx() {
    this.stop(clips.swingClip);
    this.vary(clips.swingClip, 0.78, 1.96, 0.016);
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.72, 0.84, 0.014);
    this.vary(clips.vaseBreakingClip, 0.58, 1.66, 0.016);
    this.vary(clips.bonkClip, 0.26, 0.46, 0.012);
  }
  playGrinchhawkMidnightGiftstormSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.86, 0.58, 0.014);
    this.stop(clips.vaseBreakingClip);
    this.vary(clips.vaseBreakingClip, 0.72, 1.42, 0.018);
    this.vary(clips.swingClip, 0.54, 0.68, 0.02);
    this.vary(clips.bonkClip, 0.38, 0.5, 0.014);
  }
  playPelicanMaelstromGulletSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.94, 0.52, 0.012);
    this.stop(clips.vaseBreakingClip);
    this.vary(clips.vaseBreakingClip, 0.64, 0.86, 0.016);
    this.vary(clips.swingClip, 0.5, 0.62, 0.018);
    this.vary(clips.bonkClip, 0.46, 0.44, 0.012);
  }
  playVultureBlackSkyFeastSfx() {
    this.stop(clips.hugewaveClip);
    this.vary(clips.hugewaveClip, 0.9, 0.48, 0.014);
    this.stop(clips.vaseBreakingClip);
    this.vary(clips.vaseBreakingClip, 0.68, 0.62, 0.018);
    this.vary(clips.swingClip, 0.5, 0.58, 0.02);
    this.vary(clips.bonkClip, 0.38, 0.42, 0.014);
  }
  playAchievementSfx() {
    this.stop(clips.steamAchievementClip);
    this.play(clips.steamAchievementClip, ACHIEVEMENT_SOUND_BASE_VOLUME);
  }
  playFightSetupReadySfx() {
    this.stop(clips.fightReadyClip);
    this.vary(clips.fightReadyClip, 0.82, 1.0, 0.025);
  }
  playMatchIntroCountSfx() {
    this.stop(clips.buttonClickClip);
    this.play(clips.buttonClickClip, BUTTON_CLICK_BASE_VOLUME * 1.08);
  }
  playMatchIntroGoSfx() {
    this.stop(clips.steamAchievementClip);
    this.play(clips.steamAchievementClip, ACHIEVEMENT_SOUND_BASE_VOLUME * 0.92);
  }
  playButtonClick() {
    this.stop(clips.buttonClickClip);
    this.play(clips.buttonClickClip, BUTTON_CLICK_BASE_VOLUME);
  }
  playErrorSound() {
    this.play(clips.butterClip, ERROR_SOUND_BASE_VOLUME);
  }
  playClassicNectarRingSfx(collected, total) {
    let progress = clamp(collected / Math.max(1, total), 0.0, 1.0);
    this.vary(clips.steamAchievementClip, 0.34 + progress * 0.12, 1.18 + progress * 0.34, 0.015);
    this.vary(clips.swingClip, 0.18 + progress * 0.08, 1.58 + progress * 0.22, 0.018);
  }
  playCampaignCaveCollapseCue() {
    this.vary(clips.cherrybombClip, 0.82, 0.72, 0.025);
    this.vary(clips.hugewaveClip, 0.62, 0.58, 0.018);
  }
  playCampaignCaveRockBreakCue() {
    this.vary(clips.vaseBreakingClip, 0.68, 0.76, 0.035);
    this.vary(clips.bonkClip, 0.34, 0.62, 0.025);
  }
  playCampaignProloguePageTurnCue() {
    this.vary(clips.swingClip, 0.24, 0.68, 0.025);
    this.play(clips.buttonClickClip, BUTTON_CLICK_BASE_VOLUME * 0.42);
  }
  playCampaignCutsceneCue(cutscene, line) {
    if (line === null) { return; }
    switch (line.motion) {
      case 'ATTACK': {
        {
          this.vary(clips.swingClip, 0.62, 1.12, 0.045);
          this.vary(clips.bonkClip, 0.46, 0.86, 0.035);
        }
        break;
      }
      case 'RECOIL': {
        this.vary(clips.vaseBreakingClip, 0.48, 1.18, 0.04);
        break;
      }
      case 'FLY_BY': case 'ENTER_LEFT': case 'ENTER_RIGHT': case 'EXIT_LEFT': case 'EXIT_RIGHT': {
        this.vary(clips.swingClip, 0.42, 1.34, 0.055);
        break;
      }
      case 'FALL': {
        this.vary(clips.zombieFallingClip, 0.48, 0.92, 0.035);
        break;
      }
      case 'RISE': {
        this.vary(clips.hugewaveClip, 0.4, 1.24, 0.025);
        break;
      }
      default: {
        {
          if (line.shot === 'ACTION') {
            this.vary(clips.swingClip, 0.46, 1.16, 0.045);
          } else { if (line.shot === 'REVEAL') {
            let majorReveal = cutscene !== null && (cutscene.finale || cutscene.deathScene);
            this.vary(clips.hugewaveClip, majorReveal ? 0.62 : 0.34, majorReveal ? 0.78 : 1.18, 0.025);
          } else {
            this.play(clips.buttonClickClip, BUTTON_CLICK_BASE_VOLUME * 0.58);
          } }
        }
        break;
      }
    }
  }
  playClassicEndingTableauCue(tableau) {
    if (tableau === null) { return; }
    switch (tableau) {
      case 'BOSS_AFTERMATH': {
        {
          this.vary(clips.vaseBreakingClip, 0.42, 0.72, 0.025);
          this.vary(clips.hugewaveClip, 0.34, 0.58, 0.018);
        }
        break;
      }
      case 'CROWN_DISCOVERY': {
        this.vary(clips.hugewaveClip, 0.54, 1.1, 0.022);
        break;
      }
      case 'DECISION': {
        this.vary(clips.buttonClickClip, 0.34, 0.7, 0.018);
        break;
      }
      case 'CROWN_TRANSFORMATION': {
        {
          this.vary(clips.vaseBreakingClip, 0.58, 1.38, 0.03);
          this.vary(clips.hugewaveClip, 0.64, 0.82, 0.02);
        }
        break;
      }
      case 'CHANGED_WORLD': {
        this.vary(clips.swingClip, 0.38, 1.26, 0.03);
        break;
      }
      case 'FINAL_PORTRAIT': {
        this.vary(clips.steamAchievementClip, 0.52, 0.92, 0.018);
        break;
      }
    }
  }
  normal(type, chargeRatio) {
    if (type === 'PIGEON') {
      this.playPigeonAttackWhoosh(chargeRatio);
    } else { if (type === 'EAGLE') {
      this.playEagleAttackWhoosh(chargeRatio);
    } else { if (type === 'FALCON') {
      this.playFalconAttackWhoosh(chargeRatio);
    } else { if (type === 'PHOENIX') {
      this.playPhoenixAttackWhoosh(chargeRatio);
    } else { if (type === 'HUMMINGBIRD') {
      this.playHummingbirdAttackWhoosh(chargeRatio);
    } else { if (type === 'TURKEY') {
      this.playTurkeyAttackWhoosh(chargeRatio);
    } else { if (type === 'ROOSTER') {
      this.playRoosterAttackWhoosh(chargeRatio);
    } else { if (type === 'ROADRUNNER') {
      this.playRoadrunnerAttackWhoosh(chargeRatio);
    } else { if (type === 'PENGUIN') {
      this.playPenguinAttackWhoosh(chargeRatio);
    } else { if (type === 'SHOEBILL') {
      this.playShoebillAttackWhoosh(chargeRatio);
    } else { if (type === 'MOCKINGBIRD') {
      this.playCharlesAttackWhoosh(chargeRatio);
    } else { if (type === 'RAZORBILL') {
      this.playRazorbillAttackWhoosh(chargeRatio);
    } else { if (type === 'GRINCHHAWK') {
      this.playGrinchHawkAttackWhoosh(chargeRatio);
    } else { if (type === 'VULTURE') {
      this.playVultureAttackWhoosh(chargeRatio);
    } else { if (type === 'OPIUMBIRD') {
      this.playOpiumBirdAttackWhoosh(chargeRatio);
    } else { if (type === 'HEISENBIRD') {
      this.playHeisenbirdAttackWhoosh(chargeRatio);
    } else { if (type === 'RAVEN') {
      this.playRavenAttackWhoosh(chargeRatio);
    } else { if (type === 'GOOSE') {
      this.playGooseAttackWhoosh(chargeRatio);
    } else { if (type === 'KIWI') {
      this.playKiwiAttackWhoosh(chargeRatio);
    } else { if (type === 'TITMOUSE') {
      this.playTitmouseAttackWhoosh(chargeRatio);
    } else { if (type === 'BAT') {
      this.playBatAttackWhoosh(chargeRatio);
    } else { if (type === 'PELICAN') {
      this.playPelicanAttackWhoosh(chargeRatio);
    } else {
      this.playButterSfx();
    } } } } } } } } } } } } } } } } } } } } } }
  }
  special(type, ultimateTriggered) {
    if (ultimateTriggered && type === 'PHOENIX') {
      this.playRebirthNovaSfx();
    } else { if (ultimateTriggered && type === 'HUMMINGBIRD') {
      this.playHummingbirdNeedleheartSfx();
    } else { if (ultimateTriggered && type === 'ROOSTER') {
      this.playRoosterStampedeSfx();
    } else { if (ultimateTriggered && type === 'PENGUIN') {
      this.playAbsoluteZeroFortressSfx();
    } else { if (ultimateTriggered && type === 'SHOEBILL') {
      this.playShoebillFinalStillnessSfx();
    } else { if (ultimateTriggered && type === 'MOCKINGBIRD') {
      this.playMockingbirdShadowCourtSfx();
    } else { if (ultimateTriggered && type === 'RAZORBILL') {
      this.playRazorbillGuillotineWakeSfx();
    } else { if (ultimateTriggered && type === 'TURKEY') {
      this.playTurkeyHarvestTribunalSfx();
    } else { if (ultimateTriggered && type === 'ROADRUNNER') {
      this.playRoadrunnerRedlineExecutionSfx();
    } else { if (ultimateTriggered && type === 'GRINCHHAWK') {
      this.playGrinchhawkMidnightGiftstormSfx();
    } else { if (ultimateTriggered && type === 'PELICAN') {
      this.playPelicanMaelstromGulletSfx();
    } else { if (ultimateTriggered && type === 'VULTURE') {
      this.playVultureBlackSkyFeastSfx();
    } else { if (type === 'RAZORBILL') {
      this.playVaseBreakingSfx();
    } else {
      this.playJalapenoSfx();
    } } } } } } } } } } } } }
  }
}
