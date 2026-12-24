import {advanceSwarm} from '../sudden-death.js';
import {Stage} from './desktop.js';
import {updateEncounter} from './encounters.js';
import {StageBird} from './fighter.js';
import {Vine,Snowbank} from './objects.js';
import {JavaRandom} from '../java-random.js';
import {StageCanvas} from './paint.js';
import {normalBox} from '../hitboxes.js';
import {scaledCombat} from '../combat.js';
import {boltCount} from '../classic.js';
import {world} from '../specials/world.js';
import {LEFT,RIGHT,ATTACK,SPECIAL,UP} from '../buttons.js';

const token=s=>s.toUpperCase().replaceAll('-','_');
const signs={
  'variant-parliament-rooftops':['LOUNGE','PARLIAMENT','COURT',null,null,'NIGHT','SMOKE','RAVEN'],
  'variant-rooftop-relay':['HOME','MARKET','TRANSIT','RADIO','RELAY','BEACON']
};
const vines=[[-.26,.017],[.32,-.012],[-.18,.014],[.24,-.011],[-.22,.016]];
const throne=[[-.22,.015],[.18,-.012],[.28,.014]];

function platform(a,surface,index){
  const [x,y,w,h]=surface,p=a.floors.find(p=>p.surface===index);
  return {ref:p,signText:signs[a.key]?.[index]||null,restingX:x,restingY:y,h,
    carrionSortingTray:!!p?.swing,swinging:!!p?.swing,
    get x(){return p?p.left+3000:x;},get y(){return p?p.y+a.origin:y;},
    get w(){return p?p.right-p.left:w;}};
}

export class ArenaStage extends Stage{
  constructor(a,map,legacy=false){
    super();
    this.arena=a;this.origin=a.origin;
    this.selectedMap=token(a.data.base);
    this.activeArenaGeometryVariant=a.key.startsWith('variant-')?token(a.key.slice(8)):'STANDARD';
    this.enabled=true;
    this.platforms=a.data.surfaces.map((p,i)=>platform(a,p,i));
    const main=this.platforms.find(p=>p.ref===a.main);
    this.battlefieldIslandX=main.x;this.battlefieldIslandY=main.y;this.battlefieldIslandW=main.w;
    if(a.key==='main-worldseam')this.battlefieldIslandW=4600;
    if(!legacy&&a.key==='main-prison'){
      this.battlefieldIslandX=0;this.battlefieldIslandW=6000;
    }
    if(!legacy&&a.key==='variant-harvest-tribunal'){
      this.battlefieldIslandX=720;this.battlefieldIslandW=4560;
    }
    if(a.key==='main-dock'){
      this.battlefieldIslandX=720;this.battlefieldIslandY=2260;this.battlefieldIslandW=4200;
      this.dockLeverX=2050;this.dockLeverY=1518;
    }else if(a.key==='variant-titan-dock'){
      this.dockLeverX=3000;this.dockLeverY=910;
    }
    if(a.water){
      this.dockWaterX=a.water.left+3000;this.dockWaterW=a.water.right-a.water.left;
      this.dockWaterY=a.water.y+a.origin;
      this.dockWaterH=this.selectedMap==='DOCK'?3320-this.dockWaterY:320;
      this.dockDrownY=this.selectedMap==='DOCK'?2956:0;
    }
    this.players=[];this.hits=[];this.particles=[];
    this.resonancePlateIndex.fill(-1);
    this.prisonerRushes=[];this.dockShipBomb=null;this.piranhaHazards=[];this.suddenFrames=0;
    this.frostbiteSnowbanks=[];
    if(a.key==='main-frostbite-fjord'){
      this.frostbiteSnowbanks=[new Snowbank(1610,2212,190,66,42),new Snowbank(2870,2202,250,76,54),new Snowbank(4120,2210,220,68,48)];
      for(const bank of this.frostbiteSnowbanks){
        const left=bank.x-3000;
        bank.top={left:left+8,right:left+bank.w-8,y:bank.y-a.origin,h:bank.h,bank:true};
      }
    }
    this.allBanks=[...this.frostbiteSnowbanks];
    a.banks=this.frostbiteSnowbanks.map(bank=>({x:bank.centerX()-3000,y:bank.y+bank.h-a.origin,w:bank.w,h:bank.h,
      get hp(){return bank.health;}}));
    this.swingingVines=a.data.vines.map(([x,y,length],i)=>new Vine(x,y,length,...(a.key==='variant-carrion-throne'?throne:vines)[i]));
    this.syncNodes();
    this.campaignMissionController=this.classicEncounter=null;
    this.classicLastIceMeltPlatforms=a.key==='variant-last-ice-shelf'?
      [6,7,3,5].map(i=>this.platforms[i]):[];
    this.classicClosedHeartbloomPetal=null;this.classicDawnBells=[];
    this.seconds=0;this.renderRandom=new JavaRandom();
    this.cityStars=[];
    if(this.selectedMap==='CITY'){
      for(let i=0;i<250;i++)this.cityStars.push([map.nextDouble()*6000,map.nextDouble()*2200]);
      const names=['CLUB','BAR','HOTEL','EAT','LIVE','24/7','OPEN','PIZZA','DIVE','LOUNGE'];
      if(a.key==='main-city')for(let i=4;i<21;i+=3)this.platforms[i].signText=names[map.nextInt(names.length)];
    }
    const peaks={'vibrant-jungle':[1540,940],skycliffs:[2000,600],'frostbite-fjord':[1500,520],cave:[1400,800]}[a.data.base];
    if(peaks)this.mountainPeaks=Array.from({length:Stage.MOUNTAIN_X.length-1},()=>peaks[0]-map.nextDouble()*peaks[1]);
    this.setupFields();
  }
  syncNodes(){
    const a=this.arena;
    // Story, episode and daily modifiers can append extra vents and nectar.
    if(this.windVents?.length!==a.vents.length)this.windVents=a.vents.map(v=>({
      x:v.x+3000-v.w/2,y:v.y+a.origin,w:v.w,
      get cooldown(){return v.cool||0;},set cooldown(t){v.cool=t;}
    }));
    if(this.nectarNodes?.length!==a.nectar.length)this.nectarNodes=a.nectar.map(n=>({
      x:n.x+3000,y:n.y+a.origin,isSpeed:n.speed,get active(){return !n.cool;},set active(on){n.cool=on?0:1;}
    }));
  }
  setupFields(){
    const a=this.arena;
    a.gust=0;a.magnet=0;a.fields=[];
    if(a.key==='main-signal-spire')a.fields=Stage.SIGNAL_LANE_Y.map((y,i)=>({y:y-a.origin,
      state:tick=>Stage.signalPowerLineState(tick,i)}));
    if(this.selectedMap==='STORMGLASS_REFINERY')a.fields=Stage.STORMGLASS_ARC_Y.map((y,i)=>({
      y:y-a.origin-(a.key==='variant-eye-of-the-supercell'?28:0),state:tick=>Stage.stormglassArcState(tick,i)}));
    if(this.selectedMap==='ASHFALL_CATHEDRAL')a.fields=Stage.ASHFALL_GEYSER_CENTER_X.map((x,i)=>({
      x:x-3000,y:Stage.ASHFALL_GEYSER_BASE_Y[i]-a.origin}));
  }
  configure(g){
    this.enabled=g.rules?.hazards!==false;
    if(!this.enabled){this.frostbiteSnowbanks=[];this.arena.banks=[];this.arena.fields=[];this.arena.ice=false;}
    this.syncNodes();
  }
  isBeaconCrownBattlefieldContext(){return !!this.match?.e?.finale;}
  isClassicStillKingArena(){return this.classicEncounter?.style==='STILL_KING_BOSS';}
  isClassicBlightwingEncounter(){return this.classicEncounter?.style==='BLIGHTWING_BOSS';}
  isNullRockCampaign(){return !!this.match?.finalCore;}
  isNullRockDuelPhase(){return this.match?.phase===4;}
  firstClassicEnemyWithStocks(){return this.players.find(p=>p.web.side&&p.health>0)??null;}
  enemyStockCount(){
    if(this.match?.classic?.smash)return this.match.foes.reduce((n,b)=>n+b.stocks,0);
    return Math.ceil((this.bossRatio??1)*(this.isClassicBlightwingEncounter()?2:3));
  }
  classicRoadrunnerBoltCount(){return boltCount(this.match?.run||{});}
  beaconCrownBossHealthRatio(){return this.bossRatio??1;}
  longWinterThawProgress(){
    if(this.classicEncounter?.style!=='LONG_WINTER_BOSS')return .32;
    return this.match.winner!==null?1:[1,.78,.46,.08][this.enemyStockCount()];
  }
  battlefieldSpawnCenterX(){return this.arena.center+3000;}
  versusStageHazardsEnabled(){return this.enabled;}
  usesDamageScaledKnockback(){return scaledCombat(this.match);}
  displayedDamageForBird(a){
    const b=a.web;return b.stamina?0:b.hp?100*b.percent/b.hp:b.percent;
  }
  get random(){return this.rng;}
  nextParticleRandom(){return this.fx.nextParticleRandom();}
  scaledParticleBurstCount(n){return this.fx.scaledParticleBurstCount(n);}
  isAttackPressed(i){return !!(this.players[i].input&ATTACK);}
  isSpecialPressed(i){return !!(this.players[i].input&SPECIAL);}
  isLeftPressed(i){return !!(this.players[i].input&LEFT);}
  isRightPressed(i){return !!(this.players[i].input&RIGHT);}
  isJumpPressed(i){return !!(this.players[i].input&UP);}
  recordAshfallGeyserSurvivalAchievement(a){
    if(a.health>0)this.match.record(a.web,31);
  }
  canDamage(a,b){
    return !!b&&a!==b&&b.health>0&&!b.hasRespawnInvulnerability()&&
      (!this.match.canHit?(!this.match.solo||a.web.side!==b.web.side):this.match.canHit(a.web,b.web));
  }
  before(g){
    if(g.escape)return;
    if(g!==this.match){
      this.match=g;this.configure(g);
      // Wind and vines share the encounter's simulation stream.
      this.rng=g.simRandom??new JavaRandom(g.seed);
    }
    this.simTick=g.simTick;
    this.fx=world(g);this.particles=this.fx.particles;
    this.hits.length=0;this.shakeIntensity*=.81;this.hitstopFrames=0;
    this.flashAlpha*=.88;this.redFlashAlpha*=.88;
    this.activePlayers=this.players.length=g.birds.length;
    for(const b of g.birds){
      let a=this.players[b.id];
      if(!a||a.web!==b||a.life!==b.cooldown){
        a=this.players[b.id]=new StageBird(this,b);a.life=b.cooldown;
      }
      this.isAI[b.id]=!b.classicScripted&&!!this.fx.getCpuLevel(b.id);
      if(b.wind)b.wind--;
      if(b.haste)b.haste--;
      if(b.shock)b.shock--;
      if(b.nectarSpeed&&!--b.nectarSpeed)b.nectarBoost=1;
      if(b.nectarHover)b.nectarHover--;
      if(b.vine&&(b.respawn||b.held||b.stun))a.dropFromVine();
    }
    for(const bank of this.frostbiteSnowbanks)if(bank.damageFlash)bank.damageFlash--;
    if(g.solo)this.campaign(g);
    if(g.overtime&&!g.campaign)advanceSwarm(g);
  }
  after(g){
    if(g.escape)return;
    for(const v of this.players){
      v.input=v.web.last;
      v.grounded=v.isOnGround()&&v.vy>=0;
    }
    if(g.run?.mode==='classic')updateEncounter(this,g);
    const a=this.arena;
    if(this.enabled&&a.key==='main-glasswind-causeway')a.gust=this.glasswindGustDirection()*
      (this.isGlasswindGustActive()?2:this.isGlasswindGustWarning()?1:0);
    if(this.enabled&&this.selectedMap==='CARRION_EXCHANGE'&&a.key!=='variant-reclamation-core')
      a.magnet=Stage.carrionMagnetActiveAtTick(this.simTick)?2:this.simTick%360>=230&&this.simTick%360<290?1:0;
    if(this.frostbiteSnowbanks.length)for(const v of this.players){
      const b=v.web,m=b.move;
      if(!v.health||m?.type!=='attack'||m.t!==m.startup)continue;
      const box=normalBox(b,m);
      const damage=Math.round(b.profile.power*m.data.damage*(m.ambush||1)*(1+.35*m.charge)*m.use.scale);
      this.damageFrostbiteSnowbanks(v,box.x+3000,box.y+a.origin,box.w,box.h,damage);
    }
    this.hazards();this.environment();
    // Story spawns its next wave after this tick's crow movement and hits.
    // Keep the established input/replay order for other match types.
    if(g.overtime&&g.campaign)advanceSwarm(g);
    for(const b of g.birds)if(this.damageDealt[b.id]){
      if(g.stats?.[b.id])g.stats[b.id].damage+=this.damageDealt[b.id];
      this.damageDealt[b.id]=0;
    }
    if(this.selectedMap==='FROSTBITE_FJORD')this.checkBanks();
    for(const b of g.birds){
      const actor=this.players[b.id];
      if(actor.grounded&&(!actor.isOnGround()||b.vy<0))b.floor=null;
      if(this.worldseamGateCooldowns[b.id]===Stage.WORLDSEAM_GATE_COOLDOWN_FRAMES||
        this.resonancePlateReuseFrames[b.id]===Stage.RESONANCE_PLATE_REUSE_FRAMES)g.emit('lift',b);
      b.portal=this.worldseamGateCooldowns[b.id];
    }
    for(const {b,dealt} of this.hits)g.emit('hit',b,{dealt,speed:Math.hypot(b.vx,b.vy),dir:Math.sign(b.vx)||b.facing});
    g.freeze=Math.max(g.freeze,this.hitstopFrames);
  }
  checkBanks(){
    const live=this.frostbiteSnowbanks;
    for(const bank of this.allBanks)if(bank.health>0&&!live.includes(bank))bank.health=0;
    for(const b of this.match.birds)if(b.floor?.bank&&!live.some(bank=>bank.top===b.floor))b.floor=null;
  }
  suddenDeath(t){
    const min=this.dockWaterY+44,max=Math.max(min+20,this.dockDrownDepthY()-80);
    for(let i=0;i<Math.min(3,1+Math.floor(Math.max(0,t-8)/24));i++){
      const y=min+this.rng.nextDouble()*(max-min),speed=4+Math.min(3.6,t*.08)+this.rng.nextDouble()*1.4;
      this.piranhaHazards.push({x:this.dockWaterX+this.dockWaterW-12,y,vx:-speed,vy:0,age:0,
        biteCooldown:0,breachCooldown:0,retargetCooldown:0,target:null});
    }
    if(this.piranhaHazards.length>10)this.piranhaHazards.splice(0,this.piranhaHazards.length-10);
  }
  campaign(g){
    this.classicModeActive=g.teamEncounter||g.run?.mode==='classic';
    this.ashfallTrialModeActive=!!g.trial;
    this.bossRushModeActive=g.rush||g.flockRun;this.classicSelectedBird=token(g.keys[0]);
    this.classicEncounter??={style:token(g.e.style||'')};
    this.classicPhoenixRebirthPhaseActive=g.alerts.has('Phoenix • Rebirth');
    this.campaignMissionController??={phaseIndex:()=>g.phase||0};
    if(g.bossRush)this.bossRatio=g.bossRush.ratio;
    else if(g.foes?.length){
      const boss=g.foes[0];
      this.bossRatio=!boss.stocks?0:boss.hp?Math.max(0,Math.min(1,1-boss.percent/boss.hp)):
        boss.stocks/boss.initialStocks;
    }
  }
  removePlatforms(test){
    const g=this.match,removed=new Set(this.platforms.filter(test).map(p=>p.ref).filter(Boolean));
    this.platforms=this.platforms.filter(p=>!removed.has(p.ref));
    this.arena.floors=this.arena.floors.filter(p=>!removed.has(p));
    this.fx.platforms=this.fx.platforms.filter(p=>!removed.has(p.ref));
    for(const b of g.birds){
      if(removed.has(b.floor))b.floor=null;
      if(removed.has(b.edge)){b.ledge=0;b.edge=null;}
      const actor=this.fx.players[b.id];
      if(removed.has(actor?.batHangPlatform?.ref)){
        actor.batHangPlatform=null;actor.batHanging=false;b.hang=0;
      }
    }
  }
  isWorldRectOutsideCamera(x,y,w,h,pad){
    const b=this.bounds;
    return x+w+pad<b.left||x-pad>b.right||y+h+pad<b.top||y-pad>b.bottom;
  }
  // Compact lockstep/replay diagnostic. Scenery, camera, particles and
  // flashes can differ per viewer and never feed back into the match.
  check(){
    const a=this.arena;
    let h=2166136261;
    const mix=n=>{h=Math.imul(h^Math.round(n*1000),16777619);};
    function visit(value){
      if(value===null||typeof value!=='object'){mix(value??-1);return;}
      if(Array.isArray(value))mix(value.length);
      for(const k of Object.keys(value)){
        if(k==='target')mix(value[k]?.playerIndex??-1);
        else visit(value[k]);
      }
    }
    visit([this.enabled,this.rng?.lo,this.rng?.hi,this.suddenFrames,this.lastWindBurstTime,
      this.dockLeverCooldown,this.dockLeverHeld,this.prisonLeverCooldowns,this.prisonLeverHeld,
      this.resonancePlateHoldFrames,this.resonancePlateReuseFrames,this.resonancePlateIndex,
      this.signalPowerLineHitCooldowns,this.stormglassArcHitCooldowns,this.worldseamGateCooldowns,
      this.obsidianPressHitCooldowns,this.midnightPressHitCooldowns,this.carrionMagnetHitCooldowns,
      this.windVents.map(v=>[v.x,v.cooldown]),a.nectar.map(n=>n.cool),
      this.frostbiteSnowbanks.map(b=>[b.x,b.health]),this.swingingVines,
      this.dockShipBomb,this.prisonerRushes,this.piranhaHazards,
      a.floors.map(p=>[p.left,p.right,p.y]),
      this.players.map(p=>[this.swingingVines.indexOf(p.web.vine),p.web.buffs?.Vine||0])]);
    return h>>>0;
  }
  draw(ctx,g,viewport,ambient,light){
    const {left,top,width,height,scale}=viewport;
    const x=left+3000,y=top+this.origin;
    this.camX=x;this.WIDTH=width/scale;this.HEIGHT=height/scale;
    this.bounds={left:x-100,top:y-100,right:x+this.WIDTH+100,bottom:y+this.HEIGHT+100};
    this.seconds=ambient?this.simTick/60:0;
    this.renderRandom.setSeed(0);
    ctx.save();ctx.translate(-3000,-this.origin);
    ctx.textBaseline='alphabetic';ctx.textAlign='left';
    const canvas=new StageCanvas(ctx,light,this.bounds);
    canvas.save();canvas.translate(x,y);this.drawStageCaptureBackdrop(canvas);canvas.restore();
    this.paint(canvas,ambient);
    // Daily twists can place nectar on maps without jungle scenery.
    if(g.daily&&this.selectedMap!=='VIBRANT_JUNGLE'){
      for(const node of this.nectarNodes)this.drawJungleNectar(canvas,node,this.seconds,ambient,false);
    }
    // The two reskinned Ashfall arenas share the base map's geyser
    // simulation but replace its entire background. Keep the tell visible.
    if(this.enabled&&['FROZEN_CALDERA','OBSIDIAN_FOUNDRY'].includes(this.activeArenaGeometryVariant))
      this.drawAshfallEruptionColumns(canvas,ambient,this.seconds);
    ctx.restore();
  }
}
