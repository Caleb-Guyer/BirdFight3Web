// Java collection operations used by the imported simulation. Iterators
// may delete the current item without skipping its successor.
import {feathers} from '../art/palette.js';
import {bodyScale} from '../hitboxes.js';
import {LEFT,RIGHT,UP,ATTACK,SPECIAL,DOWN,AIM_UP,AIM_DOWN} from '../buttons.js';
import {birds} from '../catalog.js';
const profiles=Object.fromEntries(birds.map(b=>[b.key,b]));

export const profileFor=key=>profiles[key.toLowerCase()];
export const Types={};
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
export const mod=(n,d)=>((n%d)+d)%d;
export const ordinal=way=>['NEUTRAL','SIDE','UP','DOWN'].indexOf(way);
export const List={copyOf:l=>typeof l==='number'?[]:[...l]};
export const Arrays={fill:(a,v)=>a.fill(v)};
export function iter(items){
  let index=0;
  return {hasNext:()=>index<items.length,next:()=>items[index++],remove:()=>items.splice(--index,1)};
}
export function remove(items,item){
  const i=typeof item==='number'?item:items.indexOf(item);
  if(i>=0)items.splice(i,1);
}
export function removeIf(items,check){
  for(let i=items.length-1;i>=0;i--)if(check(items[i]))items.splice(i,1);
}
// The desktop summon constructors use the match RNG. Always scope this
// synchronous operation to its owning match, including during replay seeks.
let match;
export function random(){return match.random();}
export function seeded(g,fn){
  const previous=match;
  match=g;
  try{return fn();}finally{match=previous;}
}

// A scripted phase or later Stamina stock can grant more than 20 HP.
// Ordinary healing cannot extend that grant or reduce the current HP.
export function healFighter(b,amount){
  // Trial starting health and the ordinary healing ceiling are independent.
  if(b.healLimit&&!b.reborn){
    const hp=b.hp-b.percent;
    if(hp<=0||hp>=b.healLimit||amount<=0)return;
    const healed=Math.min(b.healLimit,hp+amount);
    b.hp=Math.max(b.hp,healed);
    b.percent=b.hp-healed;
    return;
  }
  const limit=b.reborn?Math.max(0,b.hp-20):0;
  if(b.percent>limit)b.percent=Math.max(limit,b.percent-Math.max(0,amount));
}

// The desktop simulation stores the top left of an 80-unit body. The web
// simulation stores its feet relative to the stage spawn. Write through
// immediately so every player, projectile and counter sees the same pose.
export class Actor{
  constructor(game,b){
    this.game=game;this.web=b;this.playerIndex=b.id;this.type=b.key.toUpperCase();
    this.random={nextInt:n=>game.match.randomIndex(n)};
    this.specialCooldown=this.specialMaxCooldown=this.cooldownFraction=0;
    this.way='NEUTRAL';this.input=0;
  }
  get stats(){
    const p=this.web.profile;
    return {color:feathers[this.type],jumpHeight:p.jump,speed:p.speed,damageDealtMult:p.dealt,damageTakenMult:p.taken,cooldownRate:p.rate,name:p.name};
  }
  get health(){const b=this.web;return b.respawn||!b.stocks?0:b.hp?Math.max(0,b.hp-b.percent):b.bossHealth||100;}
  set health(value){const b=this.web;if(b.hp)b.percent=Math.max(0,b.hp-value);}
  get x(){return this.web.x+3000-40*this.sizeMultiplier;}
  set x(x){this.web.x=x-3000+40*this.sizeMultiplier;}
  get y(){return this.web.y+this.game.origin-this.bodyHeight();}
  set y(y){this.web.y=y-this.game.origin+this.bodyHeight();}
  get sizeMultiplier(){return bodyScale(this.web);}
  get vx(){return this.web.vx;}
  set vx(value){this.web.vx=value;}
  get vy(){return this.web.vy;}
  set vy(value){this.web.vy=value;}
  get canDoubleJump(){return this.web.double;}
  set canDoubleJump(value){this.web.double=value;}
  get roadrunnerMomentum(){return this.web.momentum;}
  set roadrunnerMomentum(value){this.web.momentum=value;}
  get speedMultiplier(){return this.web.speedBoost;}
  set speedMultiplier(value){this.web.speedBoost=value;}
  get baseSpeedMultiplier(){return 1;}
  get facingRight(){return this.web.facing>0;}
  set facingRight(right){this.web.facing=right?1:-1;}
  get isBlocking(){return this.web.guarding;}
  set isBlocking(value){this.web.guarding=value;}
  get stunTime(){return this.web.stun;}
  set stunTime(n){this.web.stun=Math.ceil(n);}
  get shieldStunFrames(){return this.web.shieldStun;}
  set shieldStunFrames(n){this.web.shieldStun=n;}
  get grabbedTarget(){return this.web.lock!=null&&!this.web.held?this.game.players[this.web.lock]:null;}
  get grabbedBy(){return this.web.held?this.game.players[this.web.lock]:null;}
  bodyWidth(){return 80*this.sizeMultiplier;}
  bodyHeight(){return 80*this.sizeMultiplier;}
  bodyCenterX(){return this.web.x+3000;}
  bodyCenterY(){return this.web.y+this.game.origin-40*this.sizeMultiplier;}
  bodyBottomY(){return this.web.y+this.game.origin;}
  combatHalfWidth(){return this.isNullRockForm()?58*this.sizeMultiplier:this.bodyWidth()/2;}
  combatHalfHeight(){return this.isNullRockForm()?60*this.sizeMultiplier:this.bodyHeight()/2;}
  combatRadius(){return this.combatHalfWidth()*.82;}
  combatDistanceTo(o){return Math.hypot(this.bodyCenterX()-o.bodyCenterX(),this.bodyCenterY()-o.bodyCenterY());}
  overlapsAttackArea(x,y,w,h,ax,ay,aw,ah){return Math.abs(ax-x)<=aw+w&&Math.abs(ay-y)<=ah+h;}
  isOnGround(){
    const {floor,x,y}=this.web;
    if(this.game.match.escape)return !!floor;
    return !!floor&&Math.abs(y-floor.y)<.01&&x>=floor.left&&x<=floor.right;
  }
  isInDockWater(){return this.game.isDockWaterAt(this.bodyCenterX())&&this.bodyCenterY()+10>=this.game.dockWaterSurfaceY();}
  usesIslandBounds(){return this.game.match.arena.island;}
  hasSolidGroundFloorUnderBody(){return !!this.game.match.arena.surface(this.web.x,this.web.y);}
  findCurrentSupportPlatform(){return this.game.platforms.find(p=>p.ref===this.web.floor)||null;}
  leftPressed(){return !!(this.input&LEFT);}
  rightPressed(){return !!(this.input&RIGHT);}
  jumpPressed(){return !!(this.input&(UP|AIM_UP));}
  blockPressed(){return !!(this.input&(DOWN|AIM_DOWN));}
  attackPressed(){return !!(this.input&ATTACK);}
  specialHeld(){return !!(this.input&SPECIAL);}
  specialJustPressed(){return !!(this.web.pressed&SPECIAL);}
  horizontalInputDirection(){return Number(this.rightPressed())-Number(this.leftPressed());}
  facingDirection(){return this.web.facing;}
  selectDirectionalSpecialInput(){return this.way;}
  isDodging(){return this.web.move?.type==='dodge';}
  isUltimateReady(){return this.web.ult>=100&&!this.web.noUlt;}
  isNullRockForm(){return this.type==='VULTURE'&&this.web.skinKey==='NULL_ROCK_VULTURE';}
  hasRespawnInvulnerability(){
    const b=this.web;
    return !!(b.invuln&&(b.nest||b.nestFloor)&&!this.game.match.legacyStocks);
  }
  isCombatInvulnerable(){return !!this.web.invuln||this.game.invincible(this);}
  shortName(){return this.game.match.feedName?.(this.web)??this.web.profile.name;}
  clearAerialAttackState(){this.web.hopMove=null;}
  canDamageTarget(o){return this.game.canDamage(this,o);}
  applyDamageTo(o,damage){return this.game.damage(this,o,damage);}
  applyTrackedSpecialDamage(o,damage){
    const dealt=Math.trunc(this.game.damage(this,o,damage));
    if(dealt>0)this.game.match.sounds.impact(o.vx,o.vy,dealt,o.health<=0);
    return dealt;
  }
  applyTrackedSpecialDamageWithoutImpact(o,damage){return Math.trunc(this.game.damage(this,o,damage,{silent:true}));}
  applyUnshieldedDamageTo(o,damage){return this.game.damage(this,o,damage,{bypass:true});}
  receiveOwnedMinionDamage(amount,owner){
    if(!owner)return this.game.arena.stage.players[this.playerIndex].receiveExternalDamage(amount,null);
    return this.game.damage(owner,this,amount,{summon:'crow'});
  }
  receiveExternalDamage(amount,owner,summon){return this.game.damage(owner,this,amount,{summon});}
  gainUltimateFromMinionDamage(dealt){if(dealt>0)this.game.creditChickHit(this,dealt);}
  confirmSpecialHit(dealt){if(dealt>0)this.web.specialConfirm=8;}
  applyStun(frames){if(frames>0&&!this.isNullRockForm())this.stunTime=Math.max(this.stunTime,frames);}
  applySpecialLandingLag(frames){this.web.lag=Math.max(this.web.lag,frames);}
  refreshAirDodge(){this.web.airDodge=true;}
  heal(amount){
    const before=this.web.percent;
    healFighter(this.web,amount);
    this.lastHeal=before-this.web.percent;
  }
  get isVoidHeraldSkin(){return this.web.skinKey==='VOID_HERALD_RAVEN';}
  scaledParticleCount(n){return this.game.scaledParticleBurstCount(n);}
  recordTurkeyHeavyMoveProgress(){this.game.match.record(this.web,3);}
  pterodactylCanAct(){return this.health>0&&!this.isDodging()&&!this.grabbedBy&&!this.grabbedTarget&&!this.stunTime;}
  pterodactylCanGrab(o){return this.canDamageTarget(o)&&!o.isCombatInvulnerable()&&!o.web.held&&!o.web.regrab&&o.web.lock==null&&
    !o.web.ledge&&!o.batHanging&&!o.isInDockWater()&&!this.isInDockWater();}
  pterodactylGrab(o,n){this.game.grab(this,o,n);}
  pterodactylAdvanceHold(){return !!this.grabbedTarget?.web.held;}
  pterodactylTarget(){return this.grabbedTarget;}
  pterodactylRelease(attack,slam){this.game.release(this,attack,slam);}
}
for(const key of ['Pigeon','Raptor','Turkey','Hummingbird','Phoenix','Goose','Rooster','Roadrunner','Penguin',
  'Shoebill','Mockingbird','Razorbill','Grinchhawk','Vulture','Opium','Titmouse','Bat','Pelican','Raven','Kiwi']){
  Actor.prototype['select'+key+'SpecialVariant']=Actor.prototype.selectDirectionalSpecialInput;
}
