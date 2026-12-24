import {Actor} from '../specials/support.js';
import {UP} from '../buttons.js';
export {feathers,ordinal} from './palette.js';
import {remaining} from './cues.js';
import {flightFrames,lockFrames} from '../respawn.js';

const skinFlags={
  CITY_PIGEON:'City',NOIR_PIGEON:'Noir',FREEMAN_PIGEON:'Freeman',BEACON_PIGEON:'Beacon',
  STORM_PIGEON:'Storm',SKY_KING_EAGLE:'Classic',STOCK_PHOTO_EAGLE:'PhotoEagle',
  STOCK_PHOTO_TURKEY:'PhotoTurkey',NOVA_PHOENIX:'Nova',ASHEN_SOVEREIGN_PHOENIX:'AshenSovereign',
  DUNE_FALCON:'Dune',MINT_PENGUIN:'Mint',CIRCUIT_TITMOUSE:'Circuit',PRISM_RAZORBILL:'Prism',
  AURORA_PELICAN:'Aurora',IRONCLAD_PELICAN:'Ironclad',SUNFLARE_HUMMINGBIRD:'Sunflare',
  LORE_ACCURATE_HUMMINGBIRD:'LoreAccurateHummingbird',GLACIER_SHOEBILL:'Glacier',
  NULL_ROCK_VULTURE:'NullRock',TIDE_VULTURE:'Tide',ECLIPSE_MOCKINGBIRD:'Eclipse',
  UMBRA_BAT:'Umbra',RESONANCE_BAT:'Resonance',SUNFORGE_ROOSTER:'Sunforge',
  MIRAGE_ROADRUNNER:'Mirage',VOID_HERALD_RAVEN:'VoidHerald'
};
const flag=key=>key?.startsWith('CLASSIC_SKIN_')?'Classic':skinFlags[key];
const premium={IDLE:[0,10],RUN:[1,4],FLAP:[2,4],FALL:[3,6],ATTACK:[4,1,true],
  HITSTUN:[5,3,true],SHIELD:[6,7],DODGE:[7,3,true],KO:[8,7,true]};

// Presentation-only state. Positions and persistent move objects are read
// from the actor, while attack timing comes from the web normal timeline.
export class FighterView extends Actor{
  constructor(scene,b,source){
    super(scene,b);
    this.source=source;this.life=b.cooldown;
    this.isMirageSkin=false;
    this.name=b.title||b.profile.name;
    this.shieldHoldVisual=0;
    this.sheetStart=0;
  }
  outfit(key){
    const old=flag(this.appliedSkinKey),next=flag(key);
    if(old)this['is'+old+'Skin']=false;
    this.appliedSkinKey=key||null;
    if(next)this['is'+next+'Skin']=true;
    this.trueNullRockForm=!!this.web.ascended;
  }
  get parryWindowFrames(){return this.web.parry;}
  get kiwiBurrowGrounded(){return this.source.kiwiBurrowGrounded;}
  get knockdownTimer(){return this.web.downed;}
  get landingLagTimer(){return this.web.lag;}
  // Desktop uses the grounded pose during both the arc and the landing lock.
  isOnGround(){return !!this.web.nest||super.isOnGround();}
  isNullRockForm(){return this.isNullRockSkin;}
  isGroundAttackPending(){return this.web.move?.type==='windup'&&this.web.move.t<6;}
  isChargingAttack(){return this.web.move?.type==='windup'&&this.web.move.t>=6;}
  activeNormalAttackTimeline(){
    const m=this.web.move;
    return {startupFrames:m.startup-1,activeStartFrame:m.startup,activeEndFrame:m.startup+m.active-1,
      activeFrames:m.active,recoveryFrames:m.duration-m.startup-m.active+1};
  }
  currentNormalAttackPhase(){
    const m=this.web.move;
    return m.t<m.startup?'STARTUP':m.t<m.startup+m.active?'ACTIVE':'RECOVERY';
  }
  advance(delta){
    const b=this.web,t=this.game.simTick,m=b.move,normal=m?.type==='attack',dodge=m?.type==='dodge';
    this.input=b.last;
    this.specialCooldown=this.source.specialCooldown;
    this.specialMaxCooldown=this.source.specialMaxCooldown;
    this.tumbleTimer=b.tumble;this.jumpSquatTimer=b.jump;
    this.isFlying=!!b.recovering||!!(!b.floor&&!b.nest&&(b.last&UP)&&(b.flying||b.flight));
    this.isGroundPounding=!!b.fastFall;
    this.shieldHealth=b.shield;
    this.shieldHoldVisual=Math.max(0,Math.min(1,this.shieldHoldVisual+(b.guarding?.0085:-.05)*delta));
    this.tauntTimer=m?.type==='taunt'?m.duration-m.t:b.tauntTimer||0;
    this.currentTaunt=m?.type==='taunt'?m.variant:b.taunt||0;
    this.dodgeDirection=dodge?m.x:0;
    this.dodgeType=dodge?m.kind.toUpperCase():'NONE';
    this.dodgeTotalFrames=dodge?m.duration:0;
    this.dodgeTimer=dodge?m.duration-m.t:0;
    this.dodgeInvulnerabilityTimer=dodge?b.invuln:0;
    this.respawnInvulnerabilityTimer=!dodge&&!b.ledge?b.invuln:0;
    const nest=b.nest||b.nestFloor;
    this.respawnReturnTimer=nest?Math.max(0,flightFrames-nest.t):0;
    this.respawnNestLockTimer=nest?Math.min(lockFrames,flightFrames+lockFrames-nest.t):0;
    this.respawnNestPlatform=null;
    if(nest){
      const scale=this.sizeMultiplier;
      this.respawnLandingX=nest.x+3000-40*scale;
      this.respawnLandingY=nest.y+this.game.origin-80*scale;
      this.respawnReturnStartX=nest.startX+3000-40*scale;
      this.respawnReturnStartY=nest.startY+this.game.origin-80*scale;
      this.respawnNestPlatform={x:nest.x+3000-90*scale,y:nest.y+this.game.origin,w:180*scale,h:28*scale};
    }
    this.pendingGroundAttackFrames=this.isGroundAttackPending()?m.t+1:0;
    this.attackChargeFrames=this.isChargingAttack()?m.t-5:0;
    if(m?.type==='windup'){
      this.pendingGroundAttackVariant=m.way.toUpperCase()+'_TILT';
      this.chargingAttackVariant=m.way.toUpperCase()+'_SMASH';
    }
    this.normalAttackTimelineActive=normal;
    this.normalAttackTimelineFrame=normal?m.t:0;
    this.aerialAttackActive=normal&&m.air;
    this.activeAttackVariant=normal?m.variant:'NEUTRAL';
    this.attackAnimationTimer=normal?m.duration-m.t:m?.type==='grab'?m.duration-m.t:remaining(this.source,t);
    this.specialHitConfirmTimer=Math.max(0,this.specialHitConfirmTimer-delta);
    if(b.lastSpecialTick===t&&b.cast?.name===b.profile.moves[4])this.ultimateStart=t;
    this.ultimateFxTimer=Math.max(0,this.constructor.ULTIMATE_FX_FRAMES-(t-(this.ultimateStart??-100)));
    this.thermalTimer=b.buffs?.Thermal||0;
    this.rageTimer=b.buffs?.Rage||this.source.rageTimer||0;
    this.loungeDamageFlash=this.source.loungeDamageFlash!==this.lastLoungeFlash?
      this.source.loungeDamageFlash:Math.max(0,this.loungeDamageFlash-delta);
    this.lastLoungeFlash=this.source.loungeDamageFlash;
    if(delta&&this.attackChargeFrames)this.emitAttackChargeParticles();
    this.updateAnimationState(delta);
    this.updateDisplayPose(delta);
    const state=this.animationState==='IDLE'&&b.floor&&Math.abs(b.vx)>.8?'RUN':this.animationState;
    if(this.sheetState!==state){this.sheetState=state;this.sheetStart=t;}
  }
  // A small, local visual stream can be replayed for the same frozen frame.
  artRandom(){
    this.noise=(Math.imul(this.noise,1664525)+1013904223)>>>0;
    return this.noise/4294967296;
  }
  drawPremiumSheet(g,size,pose){
    const img=this.game.images?.premium;
    if(this.appliedSkinKey!=='PREMIUM_PIGEON'||!img)return false;
    const [row,step,hold]=premium[this.sheetState]||premium.IDLE;
    const index=Math.floor((this.game.simTick-this.sheetStart)/step);
    const w=size*1.3,cx=this.bodyCenterX();
    g.save();this.applyAttackBodyPose(g,size,pose);
    if(!this.facingRight){g.translate(cx*2,0);g.scale(-1,1);}
    g.drawImage(img,(hold?Math.min(3,index):index%4)*160,row*160,160,160,cx-w/2,this.y+size-w,w,w);
    g.restore();
    return true;
  }
  firstAvailableImage(...images){return images.find(Boolean)||null;}
  photoEagleIdleImage(){return this.game.images?.eagleIdle;}
  photoEagleAttackImage(){return this.game.images?.eagleAttack;}
  photoEagleFlapImage(){return this.game.images?.eagleFlap;}
  photoTurkeyIdleImage(){return this.game.images?.turkeyIdle;}
  photoTurkeyAttackImage(){return this.game.images?.turkeyAttack;}
  photoTurkeyFlapImage(){return this.game.images?.turkeyFlap;}
  stuffingImage(){return this.game.images?.stuffing;}
}
export class SceneView{
  constructor(match){
    this.match=match;this.origin=match.arena.origin;this.arena=match.arena;
    this.players=[];this.combatImpactEffects=[];this.particles=[];
    this.blastZoneKoEffects=[];this.launchTrailEffects=[];this.shakeIntensity=0;
    this.shadows=new WeakMap();this.decorations=[];this.cosmetics=[];
  }
  nextParticleRandom(){return this.world.nextParticleRandom();}
  get simTick(){return this.match.ticks;}
  isMatchIntroLocked(){return !this.simTick;}
  isLongWinterFinalForm(b){return !!b.web.ascended;}
  usesIslandBoundsForCurrentArena(){return this.arena.island;}
  battlefieldLeftBound(){return this.arena.bounds[0]+3000;}
  battlefieldRightBound(){return this.arena.bounds[1]+3000;}
  isWorldRectOutsideCamera(x,y,w,h,pad){
    if(!this.bounds)return false;
    const [l,r,t,b]=this.bounds;
    return x+w+pad<l||x-pad>r||y+h+pad<t||y-pad>b;
  }
}
