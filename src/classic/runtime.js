import {ClassicScripts} from './desktop.js';
import {Bird} from '../specials/desktop.js';
import {world} from '../specials/world.js';
import {ATTACK,DOWN} from '../buttons.js';
import {profiles} from '../match.js';
import {bodyScale} from '../hitboxes.js';
import {applyBuffs} from '../powerups.js';
import {boltCount} from '../classic.js';

const kits={penguin:'Penguin',shoebill:'Shoebill',mockingbird:'Charles',razorbill:'Razorbill',
  grinchhawk:'GrinchHawk',vulture:'Vulture',opiumbird:'OpiumBird',heisenbird:'Heisenbird',
  pelican:'Pelican',titmouse:'Titmouse',turkey:'Turkey',rooster:'Rooster'};
const timeouts={'perfect-pitch':'PerfectPitch','between-lines':'BetweenLines','quiet-vault':'QuietVault',
  'final-inventory':'FinalInventory','opium-lucid-dash':'OpiumLucidDash','heisen-calibration':'HeisenCalibration',
  'titmouse-memory-cache':'TitmouseMemory','nectar-dash':'NectarDash','redline-run':'RedlineRun',
  'seam-warden-gauntlet':'SeamWarden'};

// Keep the very same fighter objects that own special moves, traps and followers.
// Desktop scripts use top-left world coordinates. Actor translates those to the
// web engine's foot positions. Only the Classic-specific operations live here.
class RouteBird extends Bird {
  getMaxHealth(){return this.classicMaxHealthOverride||this.web.healLimit||this.web.hp||100;}
  smashDamagePercent(){return this.web.percent;}
  setTrailerSmashDamagePercent(n){
    if(this.web.respawn)this.web.returnPercent=n;
    this.web.percent=n;
  }
  isNullRockForm(){return super.isNullRockForm()||this.web.nullRock||
    this.web.side&&this.type==='VULTURE'&&['null-roc-boss','null-rock-boss'].includes(this.game.match.e.style);}
  get baseSizeMultiplier(){return bodyScale({key:this.web.key,size:this.web.baseSize});}
  get baseSpeedMultiplier(){return this.web.baseProfile.speed/profiles[this.web.key].speed;}
  get speedMultiplier(){return this.speed;}
  set speedMultiplier(v){this.speed=v;}
  resizeKeepingGroundContact(size){this.web.size=size*this.web.baseSize/this.baseSizeMultiplier;}
  setBaseMultipliers(size,power,speed){
    const b=this.web,p=profiles[b.key];
    b.baseSize=size*b.baseSize/this.baseSizeMultiplier;
    b.baseProfile={...p,dealt:p.dealt*power,speed:p.speed*speed};
    applyBuffs(this.game.match,b);
    this.readStats();
  }
  readStats(){
    const b=this.web,p=profiles[b.key];
    if(this.modified){applyBuffs(this.game.match,b);this.modified=false;}
    this.basePowerMultiplier=b.baseProfile.dealt/p.dealt;
    this.powerMultiplier=b.profile.dealt/p.dealt;
    this.speed=b.profile.speed/p.speed;
    this.shrinkTimer=b.buffs.Shrink||0;this.titanTimer=b.buffs.Titan||0;
    this.attackCooldown=b.cooldown.attack||0;
    this.attackAnimationTimer=b.move?.type==='attack'?1:0;
  }
  writeStats(){
    const b=this.web,p=profiles[b.key],dealt=p.dealt*this.powerMultiplier,speed=p.speed*this.speed;
    if(b.profile.dealt!==dealt||b.profile.speed!==speed){
      b.profile={...b.profile,dealt,speed};this.modified=true;
    }
    if(b.cooldown.attack)b.cooldown.attack=this.attackCooldown;
    if(this.turkeyStuffedTimer)b.stuffed=this.turkeyStuffedTimer;
  }
  receiveExternalDamage(raw,owner,summon){
    if(owner)return super.receiveExternalDamage(raw,owner,summon);
    return this.game.arena.stage.players[this.playerIndex].receiveExternalDamage(raw,null);
  }
  applyExternalDamageScaledLaunch(...args){
    this.game.arena.stage.players[this.playerIndex].applyExternalDamageScaledLaunch(...args);
  }
  retireFromStockMatch(){this.web.stocks=0;this.web.respawn=Infinity;}
}

export class RouteBattle extends ClassicScripts {
  constructor(match){
    super();
    const {run,e,arena}=match;
    this.match=match;this.stage=arena.stage;
    this.kit=kits[run.hero];
    this.classicEncounter={...e,waves:match.plan.waves,variant:arena.stage.activeArenaGeometryVariant,
      style:e.style.replaceAll('-','_').toUpperCase()};
    this.classicModeActive=true;
    this.bossRushModeActive=this.ashfallTrialModeActive=false;
    this.classicSelectedBird=run.hero.toUpperCase();
    this.classicRoundIndex=run.index;this.classicDifficulty=run.intensity??5;
    this.classicRoosterMorale=run.morale??0;
    this.classicRazorbillSeals=this.classicRazorbillSeals.map((_,i)=>!!(run.seals&1<<i));
    this.scriptedBonus=!!match.job&&!['nectar-dash','redline-run'].includes(e.style);
    this.matchController={triggerMatchEnd:actor=>{
      const won=actor===this.players[0];
      if(this.expired){
        match.finish(won,match.killFeed[0]||'Time up');
        return;
      }
      if(won)match.count=match.total;
      match.finish(won,won?'Bonus complete':e.style==='harvest-defense'?'The feast fell':'Bonus failed');
    }};
  }
  // A few timed courses award the round to P1 without giving out the
  // completion prize. MatchController handles those separately on desktop.
  timeout(){
    const name=timeouts[this.match.e.style];
    this.expired=true;
    if(name)this['finishClassic'+name+'FromTimeout']();
    else this.match.finish(this.match.e.style==='dawn-muster','Bonus time up');
  }
  makeBird(w,b){
    const a=new RouteBird(w,b);
    a.readStats();
    return a;
  }
  get players(){return this.world.players;}
  get chickMinions(){return this.world.chickMinions;}
  get activePlayers(){return this.players.length;}
  get matchEnded(){return this.match.winner!==null;}
  get matchTimer(){return this.match.time;}
  get simTick(){return this.match.simTick;}
  get redFlashAlpha(){return this.stage.redFlashAlpha;}
  set redFlashAlpha(v){this.stage.redFlashAlpha=v;}
  get shakeIntensity(){return this.stage.shakeIntensity;}
  set shakeIntensity(v){this.stage.shakeIntensity=v;}
  get scores(){return this.players.map(a=>this.matchScoreForPlayer(a.playerIndex));}
  getEffectiveTeam(i){return this.match.birds[i].side+1;}
  matchScoreForPlayer(i){const b=this.match.birds[i];return b&&(!b.side||b.wave===this.match.wave)?b.stocks:0;}
  playerHasStocksRemaining(i){return this.matchScoreForPlayer(i)>0;}
  firstClassicEnemyWithStocks(){
    const b=this.match.foes.find(f=>f.stocks>0);
    return b?this.players[b.id]:null;
  }
  classicEnemyTeamHasStocks(){return this.firstClassicEnemyWithStocks()!==null;}
  usesSmashCombatRules(){return this.match.classic.smash;}
  isBlockPressed(i){return !!((i?this.match.birds[i].last:this.mask)&DOWN);}
  isAttackPressed(i){return !!((i?this.match.birds[i].last:this.mask)&ATTACK);}
  classicRoadrunnerBoltCount(){return boltCount(this.match.run);}
  battlefieldSpawnCenterX(){return this.match.arena.center+3000;}
  battlefieldSpawnY(scale){return this.battlefieldIslandY-80*scale;}
  positionClassicBirdOnSurface(a,x,y,right){
    Object.assign(a.web,{x:x-3000,y:y-this.match.arena.origin,vx:0,vy:0,facing:right?1:-1});
    a.prevX=a.x;a.prevY=a.y;
    this.support(a.web);
  }
  support(b){
    b.floor=this.match.arena.floors.find(f=>b.x>=f.left&&b.x<=f.right&&Math.abs(b.y-f.y)<1)??null;
  }
  realMireOracle(){return this.players[1]??null;}
  respawnMireEcho(slot,title,x,y){
    const b=this.match.birds[slot];
    if(!b)return;
    b.stocks=1;this.match.respawn(b);b.title=title;b.percent=0;
    this.positionClassicBirdOnSurface(this.players[slot],x,y,false);
  }
  applyPreviewSkinChoiceToBird(a,type,k){a.web.skinKey=k;}
  onClassicStaminaBossDefeated(a){
    if(!a.web.stocks)return;
    const line={
      razorbill:"THE SEAMREAVER'S ZERO DIVIDE COLLAPSES.",
      grinchhawk:"THE BELLKEEPER'S FINAL CHIME FALLS SILENT.",
      vulture:"THE DEBT ENGINE'S FINAL ACCOUNT IS CLOSED.",
      opiumbird:"THE STILL KING'S LAST CERTAINTY SHATTERS.",
      heisenbird:"THE BLUE SKY ENGINE ENTERS PERMANENT RECALL.",
      titmouse:"THE OLD OWL'S LAST HUSH BREAKS."
    }[this.match.run.hero]??"THE HOLLOW MAESTRO'S SCORE SHATTERS.";
    this.match.ko(a.web);
    this.match.addToKillFeed(line);
    this.shakeIntensity=Math.max(this.shakeIntensity,32);
    this.redFlashAlpha=Math.max(this.redFlashAlpha,.76);
  }
  spawnTurkeyClassicWave(team,defense){
    const g=this.match;
    g.wave=defense?this.classicTurkeyDefenseWaveIndex:this.classicTurkeyWaveIndex;
    for(const b of g.foes)g.respawn(b);
    if(defense)g.positionRaiders();
    this.world.sync();
    g.announce((defense?'Wave ':'Course ')+(g.wave+1));
  }
  setup(){
    const g=this.match,s=this.stage;
    this.world=world(g);
    this.world.sync();
    s.syncNodes();
    for(const key of ['battlefieldIslandX','battlefieldIslandY','battlefieldIslandW','activeArenaGeometryVariant'])
      this[key]=s[key];
    // Non-island arenas have no single island to clamp the offering to.
    // Forest's first authored surface, for example, is a distant tree limb.
    if(!g.arena.island)this.battlefieldIslandW=0;
    this.platforms=[...s.platforms];this.windVents=[...s.windVents];
    this.classicLastIceMeltPlatforms=s.classicLastIceMeltPlatforms;
    this.classicHarvestWestTable=this.platforms.find(p=>p.x===720)??null;
    this.classicHarvestEastTable=this.platforms.find(p=>p.x===3930)??null;
    this.world.run(()=>{
      for(const a of this.players)a.readStats();
      this.positionClassicEncounterSpawns(this.classicEncounter);
      for(const b of g.birds)this.support(b);
      this['setup'+this.kit+'ClassicRoute']?.(this.classicEncounter);
      for(const b of g.foes)if(b.classicTarget){
        b.marker={x:b.x,y:b.y};b.invuln=0;
      }
      this.objective();
      this.syncArena();
    });
  }
  syncArena(){
    const stage=this.stage,a=this.match.arena;
    if(this.kit==='Penguin'||['devourer-boss','still-king-boss'].includes(this.match.e.style)){
      if(stage.platforms.some(p=>!this.platforms.includes(p)))
        stage.removePlatforms(p=>!this.platforms.includes(p));
      for(const p of this.platforms)if(!stage.platforms.includes(p)){
        p.ref={left:p.x-3000,right:p.x+p.w-3000,y:p.y-a.origin,h:p.h,surface:-1};
        a.floors.push(p.ref);stage.platforms.push(p);this.world.platforms.push(p);
      }
    }
    if(this.windVents.length!==stage.windVents.length){
      a.vents=this.windVents.map(v=>({x:v.x+v.w/2-3000,y:v.y-a.origin,w:v.w,cool:v.cooldown||0}));
      stage.syncNodes();this.windVents=[...stage.windVents];
    }
    for(const key of ['classicDawnBells','classicBroodbreakerFinalPhaseActive','classicBroodbreakerEclipseBroken',
      'classicDevourerFinalPhaseActive','classicLongWinterFinalPhaseActive'])stage[key]=this[key];
    stage.collapsedRoads=this.classicStillKingCollapsedRoads;
    if(stage.collapsedRoads)stage.nextFall=this.simTick+this.classicStillKingCollapseCooldown;
  }
  tick(mask){
    const g=this.match;
    this.mask=mask;
    this.world.sync();
    this.world.run(()=>{
      for(const a of this.players)a.readStats();
      for(const b of g.foes)if(b.classicTarget)Object.assign(b,b.marker,{vx:0,vy:0});
      this.classicCharlesWaveIndex=this.classicRazorbillWaveIndex=g.wave;
      this['apply'+this.kit+'ClassicRuntimeEffects']?.();
      switch(g.e.style){
        case 'storm-tyrant-boss':this.applyStormTyrantRuntimeEffects();break;
        case 'long-winter-boss':this.applyLongWinterRuntimeEffects();break;
        case 'phoenix-rebirth':this.applyPhoenixRebirthRuntimeEffects();break;
        case 'null-roc-boss':this.applyFalconNullRocRuntimeEffects();break;
        case 'still-king-boss':this.updateClassicStillKing(this.players[0]);break;
      }
      for(const a of this.players)a.writeStats();
      this.syncArena();
      if(g.e.style==='harvest-defense'){
        g.feast=this.classicTurkeyDefenseHealth;
        if(!this.matchEnded)g.count=g.wave;
      }
    });
  }
  // The HUD follows the actual desktop objects. Only the course script can
  // accept a command, break a seal, or award points.
  objective(){
    const g=this.match,c=ClassicScripts;
    if(!this.scriptedBonus||this.matchEnded)return;
    const point=(x,y,action='touch')=>{
      g.targetPoint={x:x-3000,y:y-g.arena.origin+40,action};
    };
    const collect=(objects,exit,action)=>{
      g.count=objects.filter(o=>o.broken).length;
      const next=objects.find(o=>!o.broken);
      if(next)point(next.x,next.y,action);
      else if(exit)point(exit+80,this.battlefieldIslandY-40);
    };
    switch(g.e.style){
      case 'bonus-relay':case 'ripple-hunt':{
        const b=g.foes.find(b=>b.stocks>0);
        g.targetPoint=b?{x:b.x,y:b.y,action:'hit'}:null;
        break;
      }
      case 'dawn-muster':{
        g.count=this.classicRoosterMusterStep;
        g.goal=['Call a chick · Neutral Special','Toss a chick through the ring · Side Special',
          'Lift through the high ring · Up Special','Regroup at the gate · Down Special'][g.count];
        const [x,y]=this.roosterMusterMarkers()[g.count];
        point(x,y,'command');break;
      }
      case 'ice-architect':{
        const anchor=this.classicPenguinIceworks.find(a=>!a.built());
        g.count=this.classicPenguinIceworks.filter(a=>a.built()).length+
          this.classicPenguinArchitectTargets.filter(Boolean).length;
        g.goal=anchor?'Build a ramp at each anchor · Down Special':this.classicPenguinArchitectExitOpen?
          'Reach the refuge gate':'Wait for the snowballs to break the targets';
        if(anchor)point(anchor.x,anchor.y-40,'fort');
        else point(c.LAST_ICE_EXIT_X,c.LAST_ICE_MAIN_Y-40);
        break;
      }
      case 'perfect-pitch':{
        g.count=this.classicPitchSequenceIndex;
        const bell=this.classicPitchBells[this.classicPitchSequence[g.count]];
        point(bell.x,bell.y-82,'hit');break;
      }
      case 'between-lines':{
        g.count=this.classicRazorbillBonusPatternIndex;
        g.goal=this.classicRazorbillBonusReady?'Strike the center anchor':'Shelter in the lit lane';
        if(this.classicRazorbillBonusReady)point(3000,this.battlefieldIslandY-170,'hit');
        else point(1425+1050*c.RAZORBILL_BONUS_SAFE_LANES[g.count],this.battlefieldIslandY-40,'safe');
        break;
      }
      case 'quiet-vault':collect(this.classicVaultSeals,c.QUIET_VAULT_EXIT_X,'hit');break;
      case 'final-inventory':collect(this.classicSalvageLocks,c.FINAL_INVENTORY_EXIT_X,'hit');break;
      case 'opium-lucid-dash':collect(this.classicOpiumLucidFragments,c.OPIUM_WAKING_BELL_X);break;
      case 'heisen-calibration':{
        g.count=this.classicHeisenRegulatorIndex;
        const next=this.classicHeisenRegulators[g.count];point(next.x,next.y);break;
      }
      case 'titmouse-memory-cache':collect(this.classicTitmouseMemoryCaches);break;
    }
  }
  hud(){
    const g=this.match,seconds=t=>(t/60).toFixed(1)+'s';
    if(this.classicTurkeyFeastDecisionActive)
      return ['Touch the plate to Feast · Block for Famine Rush',seconds(this.classicTurkeyFeastDecisionFrames)];
    if(this.classicTurkeyStuffedFrames)return ['Feast · Heavier and slower',seconds(this.classicTurkeyStuffedFrames)];
    if(this.classicTurkeyFamineFrames)return ['Famine Rush · Speed +16% · Power +10%',seconds(this.classicTurkeyFamineFrames)];
    if(g.e.style==='devourer-boss')return [this.classicDevourerFinalPhaseActive?'Final course · Watch the traps':
      'Steal the plates before the Devourer',this.classicDevourerMeals+' meals'];
    if(this.kit==='Rooster'&&g.birds[0].stocks){
      let goal=g.goal;
      if(g.e.style==='brood-rescue')goal='Break the cages · '+this.classicRoosterCagesRescued+'/3 freed';
      if(g.e.style==='brood-hunt')goal='Protect the brood · '+this.classicRoosterHunterCaptures+' captured';
      if(this.classicBroodbreakerCaptureCountdown>0&&!this.classicBroodbreakerCaptureResolved)
        goal='Down Special · Recall in '+seconds(this.classicBroodbreakerCaptureCountdown);
      else if(this.classicBroodbreakerFinalPhaseActive)
        goal=this.classicBroodbreakerEclipseBroken?'Eclipse broken':'Toss chicks through the bells · '+this.litDawnBellCount()+'/3';
      else if(this.classicRoosterCages.some(c=>c.shadow))goal='Break the shadow cages to free your chicks';
      return [goal,'Morale '+this.classicRoosterMorale+'/3 · '+this.ownedClassicRoosterChicks(this.players[0])+' chicks'];
    }
    if(g.foes[0]?.staminaBoss&&g.foes[0].stocks){
      const boss=this.players[g.foes[0].id],scale=this.classicStaminaBossIncomingDamageScale(boss);
      const cue=this.classicOpiumCertaintySeals.some(s=>!s.broken)?'Break the certainty seals':
        scale<.75?'Guarded':scale>1.1?'Exposed':'Drain the boss’s stamina';
      return [cue,'Phase '+this.classicStaminaBossMovement()+'/3'];
    }
    if(this.classicRiftAnchors.some(a=>!a.closed))return ['Strike the cyan anchor to repair the fault',null];
    if(g.e.style==='mire-oracle-boss')return ['Follow the golden ripple to the real Oracle',null];
  }
  landmarks(){
    if(this.classicHarvestPlate)return [this.classicHarvestPlate];
    if(this.kit==='Rooster')return [...this.classicRoosterCages,...this.classicDawnBells.filter(b=>!b.lit)];
    if(this.kit==='Razorbill')return this.classicRiftAnchors.filter(a=>!a.closed);
    if(this.kit==='OpiumBird')return this.classicOpiumCertaintySeals.filter(s=>!s.broken);
    return [];
  }
  frame(xs,ys,mobile){
    const g=this.match,b=g.foes[0],origin=g.arena.origin;
    if(b?.staminaBoss&&!b.respawn){
      // Leave headroom for the Maestro's crown and the larger constructs.
      const pad=this.kit==='Charles'?370:190;
      xs.push(b.x-pad,b.x+pad);
      ys.push(b.y-pad-90,b.y+pad-55);
    }
    for(const item of this.landmarks()){
      const x=item.x-3000,y=item.y-origin;
      if(mobile&&Math.abs(g.birds[0].x-x)>980)continue;
      xs.push(x-90,x+90);ys.push(y-125,y+100);
    }
  }
  draw(g){this['drawClassic'+this.kit+'RouteFeatures']?.(g);}
  drawActor(g,b){
    const a=this.players[b.id];
    if(!a||!b.side||b.respawn)return false;
    if(b.classicTarget){
      const ctx=g.ctx,x=a.bodyCenterX(),y=a.bodyCenterY(),r=48*a.sizeMultiplier;
      ctx.save();ctx.translate(x,y);
      ctx.fillStyle='#071522eb';ctx.strokeStyle='#2de2e6e0';ctx.lineWidth=7;
      ctx.beginPath();ctx.roundRect(-r*1.22,-r,r*2.44,r*2,9);ctx.fill();ctx.stroke();
      ctx.strokeStyle='#ff3dc8c7';ctx.lineWidth=4;ctx.beginPath();
      ctx.arc(0,0,r*.62*(.88+.08*Math.sin(this.simTick*.11+b.id)),0,2*Math.PI);ctx.stroke();
      ctx.fillStyle='#fff59d';ctx.beginPath();ctx.arc(0,0,r*.22,0,2*Math.PI);ctx.fill();
      ctx.fillStyle='#eafbff';ctx.font='bold 15px Consolas,monospace';ctx.textAlign='center';
      ctx.fillText('TARGET',0,r*1.36);ctx.restore();
      return true;
    }
    if(this.isClassicOldOwlBird(a))return this.drawClassicOldOwl(g,a);
    return this['drawClassic'+(this.kit==='Heisenbird'?'Heisen':this.kit)+'Construct']?.(g,a);
  }
}
