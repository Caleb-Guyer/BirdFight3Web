import * as S from './desktop.js';
import {meter,release,start} from '../match.js';
import {interrupt,positionHeld} from '../grabs.js';
import {finishLaunch,scaledCombat} from '../combat.js';
import {healthArena} from '../health.js';
import {presets} from '../cpu.js';
import {seeded} from './support.js';

const worlds=new WeakMap();
export function currentActor(g,b){
  const a=worlds.get(g)?.players[b.id];
  return a?.web===b&&a.life===b.cooldown?a:null;
}
// Keep online check packets small, even with dozens of summons and per-target
// hit masks. Only gameplay data participates, never JS object identities.
export function specialCheck(g){
  const w=worlds.get(g);
  if(!w)return 0;
  let hash=2166136261;
  const mix=n=>{hash=Math.imul(hash^n,16777619);};
  function visit(value){
    if(value==null){mix(-1);return;}
    if(typeof value==='number'){mix(Math.round(value*1000));return;}
    if(typeof value==='boolean'){mix(value?1:0);return;}
    if(typeof value==='string'){
      for(let i=0;i<value.length;i++)mix(value.charCodeAt(i));
    }else if(value instanceof S.Bird)mix(value.playerIndex);
    else if(Array.isArray(value)){mix(value.length);for(const item of value)visit(item);}
    else for(const key of Object.keys(value))visit(value[key]);
  }
  for(const a of w.players){
    for(const key of Object.keys(a)){
      if(['game','web','life','random','lastFort','fortView','usedFlags'].includes(key))continue;
      if(key==='batHangPlatform')mix(w.platforms.indexOf(a[key]));
      else visit(a[key]);
    }
  }
  visit(w.crowMinions);visit(w.chickMinions);visit(w.mockingbirdShadowMinions);
  return hash>>>0;
}
export function world(g){
  let w=worlds.get(g);
  if(!w||w.arena!==g.arena){w=new World(g);worlds.set(g,w);}
  return w;
}

// Adapts the desktop world interface to a single match, including team
// targeting, moving platforms and the additional players in campaign fights.
class World extends S.Summons {
  constructor(g){
    super();
    this.match=g;this.arena=g.arena;this.origin=g.arena.origin;
    this.selectedMap=g.arena.data.base.replaceAll('-','_').toUpperCase();
    this.players=[];this.isAI=[];this.pending=[];
    this.crowMinions=[];this.chickMinions=[];this.mockingbirdShadowMinions=[];
    this.shakeIntensity=0;
    this.particles=[];this.particleSeed=(g.seed^0x5ef3187)>>>0;
    for(const key of ['scores','damageDealt','eliminations','specialHits','specialDamageDealt','leanTime'])this[key]=Array(48).fill(0);
    this.platforms=g.escape?[]:g.arena.floors.map(ref=>({ref,h:ref.h,
      get x(){return ref.left+3000;},get w(){return ref.right-ref.left;},
      get y(){return ref.y+g.arena.origin;}
    }));
    if(g.arena.ceiling)this.platforms.push({x:0,y:0,w:6000,h:g.arena.ceiling});
    this.sync();
  }
  nextParticleRandom(){
    this.particleSeed=(Math.imul(1664525,this.particleSeed)+1013904223)>>>0;
    return this.particleSeed/4294967296;
  }
  // Desktop visual load scaling. This pool and stream are deliberately
  // excluded from gameplay snapshots, collision and the shared match RNG.
  activeParticleSoftCap(){
    const c=this.crowMinions.length,h=this.chickMinions.length,s=this.mockingbirdShadowMinions.length;
    return Math.max(900,(this.activePlayers>=8||c+h+s>=14?1700:2600)-
      Math.max(0,this.activePlayers-4)*30-Math.min(480,c*8+h*14+s*14));
  }
  scaledParticleBurstCount(n){
    if(n<=0)return 0;
    const c=this.crowMinions.length,h=this.chickMinions.length,s=this.mockingbirdShadowMinions.length;
    const penalty=(this.activePlayers>=8||c+h+s>=14?.22:0)+Math.min(.28,Math.max(0,this.activePlayers-4)*.02)+
      Math.min(.24,c*.004+h*.01+s*.012)+Math.min(.38,this.particles.length/this.activeParticleSoftCap()*.36);
    return Math.max(n>=180?24:n>=100?18:n>=60?12:6,Math.round(n*Math.max(.24,1-penalty)));
  }
  get activePlayers(){return this.players.length;}
  get hitstopFrames(){return this.match.freeze;}
  set hitstopFrames(n){this.match.freeze=Math.trunc(n);}
  getCpuLevel(i){
    const g=this.match;
    return g.birds[i].cpu||(!g.solo&&!g.rules&&i===1&&presets[g.mode])||0;
  }
  sync(){
    const birds=this.match.birds;
    if(this.players.length>birds.length){
      for(const a of this.players.slice(birds.length))this.clear(a);
      this.isAI.length=this.players.length=birds.length;
    }
    for(const b of birds){
      const a=this.players[b.id];
      if(a?.web!==b||a.type!==b.key.toUpperCase()||a.life!==b.cooldown){
        this.replacePlayer(b);
      }
      this.isAI[b.id]=!b.classicScripted&&!!this.getCpuLevel(b.id);
    }
  }
  replacePlayer(b,stock=false){
    const a=this.players[b.id];
    if(a)this.clear(a);
    const fresh=this.match.route?.makeBird(this,b)??new S.Bird(this,b);
    fresh.name=this.match.feedName(b);
    fresh.life=b.cooldown;
    if(b.reborn)fresh.phoenixRebornActive=true;
    fresh.pelicanCargoCount=b.cargo;
    if(fresh.isOpiumEchoPair())fresh.opiumResourceMeter=b.resource;
    if(b.key==='goose')fresh.gooseTerritoryMeter=b.resource;
    if(b.nullRock)fresh.specialMaxCooldown=1080;
    // Bird.onDefeated resets directional reuse timers, summons and casts.
    // The shared cooldowns and fractional recovery clock survive a stock.
    if(stock&&a){
      fresh.specialCooldown=a.specialCooldown;
      fresh.specialMaxCooldown=a.specialMaxCooldown;
      fresh.crowSwarmCooldown=a.crowSwarmCooldown;
      fresh.cooldownFraction=a.cooldownFraction;
    }
    fresh.casts={};
    this.players[b.id]=fresh;
    return fresh;
  }
  clear(a){
    for(const key of ['crowMinions','chickMinions','mockingbirdShadowMinions']){
      this[key]=this[key].filter(p=>p.owner!==a);
      for(const p of this[key])if(p.target===a)p.target=null;
    }
  }
  run(fn){
    if(this.running)return fn();
    return seeded(this.match,()=>{
      this.running=true;
      try{
        const result=fn();
        this.finishImpacts();
        if(this.shakeIntensity>0){
          const stage=this.match.arena.stage;
          stage.shakeIntensity=Math.max(stage.shakeIntensity,this.shakeIntensity);
          this.shakeIntensity=0;
        }
        return result;
      }finally{this.running=false;}
    });
  }
  canDamage(a,o){
    const g=this.match;
    return !!a&&!!o&&o!==a&&o.health>0&&a.health>0&&o.web!==g.ghost&&
      !o.hasRespawnInvulnerability()&&
      (g.canHit?g.canHit(a.web,o.web):a.web.side!==o.web.side);
  }
  isDockWaterActive(){return !!this.arena.water;}
  dockWaterSurfaceY(){return this.arena.water?this.arena.water.y+this.origin:Infinity;}
  isDockWaterAt(x){const w=this.arena.water;return !!w&&x>=w.left+3000&&x<=w.right+3000;}
  battlefieldLeftBound(){return this.arena.bounds[0]+3000;}
  battlefieldRightBound(){return this.arena.bounds[1]+3000;}
  battlefieldVoidFloorY(){return 3300;}
  usesSmashCombatRules(){return scaledCombat(this.match);}
  rescueClassicRoosterChick(chick){return this.match.route?.rescueClassicRoosterChick(chick)??false;}
  usesHealthDepletionKos(){return !!this.match.birds[0].hp;}
  hitFrostbiteSnowbankWithIce(x,y,r,dir,ultimate){
    return this.arena.stage.hitFrostbiteSnowbankWithIce(x,y,r,dir,ultimate);
  }
  creditChickHit(a,dealt){meter(a.web,dealt*.35);}
  recordLoungeHealing(a,amount){
    if(amount>0&&healthArena(this.match,a.web))this.match.record(a.web,5,Math.max(1,Math.round(10*amount)));
  }
  recordTrainingVultureCrowHit(a){if(a?.playerIndex===0)this.match.mark?.('crow');}
  recordTrainingHeisenBrittleApplied(a){if(!a.playerIndex)this.match.mark?.('crystal');}
  recordTrainingHeisenBrittleShatter(a){if(a.playerIndex===0)this.match.mark?.('shatter');}
  recordTrainingTitmouseStashDetonation(a,hit){if(hit&&!a.playerIndex)this.match.mark?.('seeds');}
  recordPelicanPlungeAchievement(a){this.match.record(a.web,18);}
  recordTelemetryMoveImpact(){} // Web match history is updated by Match.hit.
  invincible(a){
    return a.eagleSkySovereignActive||a.falconTerminalVelocityActive||
      a.phoenixRebirthNovaTimer>S.Bird.PHOENIX_REBIRTH_NOVA_RECOVERY_FRAMES||
      a.penguinAbsoluteZeroTimer>0||a.shoebillFinalStillnessTimer>0||
      a.hummingNeedleheartInvulnerable()||a.roadrunnerRedlineCinematic&&a.roadrunnerRedlineTimer>0||
      S.GrinchhawkSpecials.giftstormFinalDiveActive(a)||a.pelicanMaelstromFinalActive()||
      a.razorbillGuillotineTimer>0||a.nullRockInvincibilityTimer>0;
  }
  grab(a,target,n){
    const b=a.web,o=target.web;
    if(target.nullRockInvincibilityTimer)return;
    this.interrupt(target);release(o);
    o.guarding=false;o.stun=o.tumble=o.jump=o.parry=o.shieldStun=o.downed=o.ledge=o.buffer=0;
    o.held=n;o.lock=b.id;b.lock=o.id;
    if(!b.move?.skill)start(b,'carry',n,{skill:true,way:'down',ultimate:a.pterodactyl.ultimate});
    b.move.type='carry';
    this.match.emit('grab',b);
  }
  release(a,attack,slam){
    const target=a.grabbedTarget;
    if(!target)return;
    const b=a.web,o=target.web;
    positionHeld(b,o);
    if(slam&&a.isOnGround())o.y=b.y;
    o.held=0;o.lock=b.lock=null;o.regrab=35;
    if(attack){
      this.damage(a,target,slam?40:11,{bypass:true,kind:'throw'});
      o.vx=(a.horizontalInputDirection()||b.facing)*(slam?8:10);
      o.vy=slam?(a.isOnGround()?-18:25):a.jumpPressed()?-13:a.blockPressed()?7:-6;
      o.stun=slam?30:12;
    }
  }
  interrupt(a){
    const b=a.web;
    if(b.held||b.lock!=null)interrupt(this.match,b);
    if(a.batHanging)a.releaseBatHang(false);
    for(const kit of ['Pigeon','Raptor','Hummingbird','Turkey','Roadrunner','Penguin','Shoebill','Vulture','Titmouse','Bat','Raven','Opium'])
      a['interrupt'+kit+'SpecialStateOnHit']();
  }
  damage(a,target,raw,options={}){
    if(!this.canDamage(a,target)||raw<=0)return 0;
    const b=a.web,o=target.web;
    const use=a.raptorEggImpactActive?a.casts.neutral:options.summon?null:b.cast;
    const source={native:true,use,dealt:0,...options};
    const kind=source.kind||source.summon||(a.raptorEggImpactActive?'egg':b.move?.type||'special');
    const g=this.match;
    g.hit(b,o,raw,1,0,kind,source);
    if(!b.id&&g.lesson&&source.dealt>0){
      const m=b.move;
      if(a.gooseHonkReleased&&a.gooseNest&&a.gooseHonkHoldFrames>=S.GooseSpecials.honkMaxHoldFrames(a)&&
        Math.hypot(a.bodyCenterX()-a.gooseNest.x,a.bodyBottomY()-a.gooseNest.y)<145)g.mark('honk');
      if(a.titmouseScoldTimer)g.mark('note');
      if(a.batWingcutAmbush||a.batMoonriseAmbush||a.batSilentAmbush)g.mark('ambush');
      if(a.type==='BAT'&&m?.way==='neutral')g.mark('echo');
      if(a.ravenQuills.length)g.mark('quill');
      if(a.ravenSideEmpowered||a.ravenLiftSnapped)g.mark('warp');
      if(a.phoenixFireballTimer)g.mark('fire');
      if(a.hummingNeedleHitTimer&&a.hummingNeedleComboCount===2)g.mark('finisher');
      if(a.opiumNeutralFueled||a.opiumSideFueled||a.opiumUpFueled)g.mark('fueled');
      if(a.pelicanBilgeFxTimer)g.mark('downHit');
    }
    return source.dealt;
  }
  // Java moves write their own velocity *after* applyDamageTo returns.
  // Apply the match's launch settings, staling and DI at the end of that
  // operation so multi-target attacks keep their individual vectors.
  defer(a,target,dealt,force,source,type){
    const o=target.web;
    this.pending.push({a,target,dealt,force,source,type,x:o.vx,y:o.vy});
  }
  finishImpacts(){
    const g=this.match;
    for(const {a,target,dealt,force,source,type,x,y} of this.pending){
      const b=a.web,o=target.web;
      let speed=0;
      if(o.vx!==x||o.vy!==y){
        const external=source.summon&&source.summon!=='crow';
        const mult=force*(external?1:a.outgoingSizeKnockbackMultiplier())*target.incomingSizeKnockbackMultiplier();
        o.vx=x+(o.vx-x)*mult;o.vy=y+(o.vy-y)*mult;
        if(external){o.floor=null;speed=Math.hypot(o.vx,o.vy);}
        else speed=finishLaunch(g,o,dealt);
      }
      if(!source.silent)g.emit('hit',o,{dealt,speed,dir:Math.sign(o.x-b.x)||b.facing,type});
      if(g.launch&&b.id===0)Object.assign(g.launch,{vx:o.vx,vy:o.vy});
    }
    this.pending.length=0;
  }
}
