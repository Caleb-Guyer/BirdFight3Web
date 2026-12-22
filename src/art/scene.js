import {Scene,Bird} from './desktop.js';
import {Bird as State} from '../specials/desktop.js';
import {profileFor} from '../specials/support.js';
import {Canvas,Color,clamp} from './canvas.js';
import {feathers} from './view.js';

const scenes=new WeakMap();

class FightScene extends Scene{
  sync(world,delta){
    const {birds}=this.match;
    this.world=world;
    this.players.length=birds.length;
    for(const b of birds){
      const a=world?.players[b.id];
      let v=this.players[b.id];
      if(v?.web!==b||v.life!==b.cooldown||v.type!==b.key.toUpperCase()||a&&v.source!==a){
        // Intro and first replay frame can be drawn before the first input.
        // Never create a simulation world as a side effect of a render.
        v=this.players[b.id]=new Bird(this,b,a?.web===b&&a.life===b.cooldown?a:new State(this,b));
        v.outfit(b.skinKey);
      }else if(a?.web===b&&a.life===b.cooldown)v.source=a;
      else if(!delta&&v.displayPose)continue;
      v.advance(delta);
    }
  }
  drawShadow(g,p,size){
    let v=this.shadows.get(p);
    if(!v){
      const profile=profileFor(p.copiedType);
      const b={profile,key:profile.key,id:p.owner.playerIndex,stocks:1,percent:0,ult:0,stun:0,
        size:size/({goose:1.16,pelican:1.2,kiwi:1.08}[profile.key]||1),x:0,y:0,vx:0,vy:0,facing:1};
      v=new Bird(this,b,new State(this,b));
      v.suppressSelectEffects=true;
      this.shadows.set(p,v);
    }
    const b=v.web;
    b.x=p.bodyCenterX()-3000;b.y=p.y+p.bodyHeight()-this.origin;
    b.vx=p.vx;b.vy=p.vy;b.facing=p.facingRight?1:-1;
    v.attackAnimationTimer=p.attackCooldown>31?9:0;
    v.animationGlobalFrame=p.age;
    v.updateDisplayPose(0);
    v.drawCharacterBody(g,p.bodyHeight(),v.displayPose);
  }
  impact(e){
    const {id,x,y,detail}=e,b=this.match.birds[id];
    const projected=e.kind==='projected',finisher=e.kind==='ko'||projected;
    const {vx,vy}=projected?detail:b,speed=Math.hypot(vx,vy);
    const damage=projected?32+speed*.28:finisher?42+.45*speed:detail.dealt;
    if(!(damage>0))return;
    const dx=speed?vx:detail?.dir||-b.facing,dy=speed?vy:-.2;
    const length=Math.hypot(dx,dy),owner=this.players[b.lastHit?.id];
    const accent=projected?Color.web('#FF1744'):feathers[owner?.type||this.players[id].type];
    const secondary=Color.web(projected?'#FFF5F5':finisher?'#FFF176':damage>=24?'#FF8A65':'#E3F2FD');
    const scale=projected?clamp(1.12+speed/62,1.25,2):clamp(.78+damage/34+speed/52,.82,finisher?2.25:1.75);
    const life=projected?34:finisher?42:damage>=26?34:damage>=14?28:30;
    // Desktop ticks new forecasts once before hitstop. At life=maxLife
    // the renderer's fade-in is transparent for the entire freeze.
    this.combatImpactEffects.push({x:x+3000,y:y+this.origin,dirX:dx/length,dirY:dy/length,damage,accent,secondary,
      scale,finisher,maxLife:life,life:projected?life-1:life});
    if(this.combatImpactEffects.length>96)this.combatImpactEffects.shift();
    if(owner&&!finisher&&owner.web.lastSpecialTick&&owner.web.cast&&
      (owner.web.move?.skill||this.simTick-owner.web.lastSpecialTick<60)&&!['attack','pummel'].includes(detail.type)){
      owner.specialHitConfirmDamage=Math.min(999,(owner.specialHitConfirmTimer?owner.specialHitConfirmDamage:0)+Math.floor(damage));
      owner.specialHitConfirmTimer=Bird.SPECIAL_HIT_CONFIRM_FRAMES;
      owner.specialHitConfirmColor=accent.brighter();
    }
    let seed=(this.simTick+id*109+this.combatImpactEffects.length*997)>>>0;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const count=this.world.scaledParticleBurstCount(projected?26:Math.round((finisher?34:12)+Math.min(42,damage*1.15)));
    const base=Math.atan2(dy,dx);
    for(let i=0;i<count;i++){
      const angle=base+(random()-.5)*(projected?1.35:finisher?1.75:1.25);
      if(projected){
        const speed=5+random()*12,color=(i%2?accent:Color.WHITE).deriveColor(0,1,1,.92);
        const vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed;
        this.particles.push({x:x+3000+vx,y:y+this.origin+vy,vx,vy:vy+.4,color,life:59});
        continue;
      }
      const power=3.2+random()*(4+Math.min(13,damage*.22));
      const color=(random()<.56?secondary:accent).deriveColor(0,1,1,finisher?.95:.82);
      this.particles.push({x:x+3000+(random()-.5)*18,y:y+this.origin+(random()-.5)*18,
        vx:Math.cos(angle)*power,vy:Math.sin(angle)*power-1.4,color,life:60});
    }
  }
  activeShoebillFinalStillnessBird(){
    return this.players.find(v=>v.health>0&&v.type==='SHOEBILL'&&v.shoebillFinalStillnessTimer>0)||null;
  }
  trails(){
    const trails=this.launchTrailEffects;
    for(const list of [trails,this.blastZoneKoEffects]){
      for(let i=list.length-1;i>=0;i--)if(--list[i].life<=0)list.splice(i,1);
    }
    for(const v of this.players){
      if(!v.health||!v.web.tumble)continue;
      const speed=Math.hypot(v.vx,v.vy);
      if(speed<15)continue;
      const endX=v.bodyCenterX(),endY=v.bodyCenterY(),scale=clamp(.72+speed/85,.82,1.42);
      trails.push({life:18,maxLife:18,accent:feathers[v.type],width:(5+speed*.16)*Math.max(.72,v.sizeMultiplier),
        startX:endX-v.vx*scale,startY:endY-v.vy*scale,endX,endY});
    }
    if(trails.length>120)trails.splice(0,trails.length-120);
  }
  advance(world){
    this.particles=world.particles;
    // FX emitted by a draw (for example costume smoke) enter at most
    // once in the following tick. Repainting replaces the pending list.
    this.cosmetics.push(...this.decorations);
    this.decorations.length=0;
    let kept=0;
    for(const p of this.cosmetics){
      p.x+=p.vx;p.y+=p.vy;p.vy+=.4;
      if(--p.life>0)this.cosmetics[kept++]=p;
    }
    this.cosmetics.length=kept;
    this.sync(world,1);
    this.trails();
    const fx=this.combatImpactEffects;
    for(let i=fx.length-1;i>=0;i--)if(--fx[i].life<=0)fx.splice(i,1);
    let n=0;
    for(const p of this.particles){
      p.x+=p.vx;p.y+=p.vy;p.vy+=.4;
      if(--p.life>0&&p.y<3200&&p.y> -400&&p.x> -400&&p.x<6400)this.particles[n++]=p;
    }
    this.particles.length=n;
    for(const e of this.match.events)if(e.kind==='hit'||e.kind==='projected')this.impact(e);
    const cap=world.activeParticleSoftCap();
    if(this.particles.length>cap)this.particles.splice(0,this.particles.length-cap);
  }
}
export function sceneFor(game){
  let scene=scenes.get(game);
  if(!scene||scene.arena!==game.arena){
    scene=new FightScene(game);scenes.set(game,scene);
  }
  return scene;
}
// Called once per advancing tick, independent of paint cadence, including
// during a replay seek. The match never reads presentation state.
export function advanceArt(world){sceneFor(world.match).advance(world);}

// End-of-round slow motion works on the render scene alone. Take a
// private copy of particles that normally belong to the simulation.
export function finishArt(game,delta){
  const scene=scenes.get(game);
  if(!scene?.world)return;
  if(scene.particles===scene.world.particles)scene.particles=scene.particles.map(p=>({...p}));
  for(const a of scene.players){
    a.updateAnimationState(delta);a.updateDisplayPose(delta);
  }
  for(const list of [scene.particles,scene.cosmetics,scene.launchTrailEffects,scene.combatImpactEffects,scene.blastZoneKoEffects]){
    for(let i=list.length-1;i>=0;i--){
      const p=list[i];
      if((p.life-=delta)<=0)list.splice(i,1);
      else if(p.vx!=null){p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=.4*delta;}
    }
  }
}

// Stock loss happens just after the movement and projectile pass.
export function ringOut(game,b){
  const scene=scenes.get(game);
  if(!scene?.world||!game.arena.outside(b))return;
  const v=scene.players[b.id];
  if(!v)return;
  const side=v.x<game.arena.bounds[0]+2700?'LEFT':v.x>game.arena.bounds[1]+3300?'RIGHT':v.y<0?'TOP':'BOTTOM';
  const list=scene.blastZoneKoEffects;
  list.push({x:v.bodyCenterX(),y:v.bodyCenterY(),side,life:72,accent:feathers[v.type],
    impactScale:clamp(.95+Math.hypot(b.vx,b.vy)/34,1,1.85)});
  if(list.length>16)list.shift();
  scene.impact({id:b.id,x:b.x,y:v.bodyCenterY()-scene.origin,kind:'ko'});
}

export function drawFighters(ctx,game,birds,images={},particles=true,light=true,viewport){
  const scene=sceneFor(game);
  if(birds.some(b=>scene.players[b.id]?.life!==b.cooldown))scene.sync(scene.world,0);
  if(viewport){
    // Map desktop screen effects to the web camera, including portraits.
    const {left,top,width,height,scale}=viewport;
    const factor=Math.min(width/1280,height/720);
    scene.camX=left+3000;scene.camY=top+scene.origin;scene.zoom=scale/factor;
    scene.WIDTH=width/factor;scene.HEIGHT=height/factor;
    scene.bounds=[scene.camX,scene.camX+width/scale,scene.camY,scene.camY+height/scale];
  }
  scene.images=images.art;scene.particleEffectsEnabled=particles;
  const w=scene.world;
  ctx.save();
  ctx.translate(-3000,-scene.origin);
  ctx.textBaseline='alphabetic';
  const g=new Canvas(ctx,light&&birds.length<=4);
  game.route?.draw(g);
  scene.decorations.length=0;
  if(particles)for(const list of [scene.cosmetics,scene.particles])for(const p of list){
    g.setFill(p.color.deriveColor(0,1,1,p.life/60));
    g.fillOval(p.x-4,p.y-4,8,8);
  }
  for(const b of birds){
    const v=scene.players[b.id],outfit=images.outfits?.[b.id];
    const key=b.reflection?'CAMPAIGN_NULL_ECHO':b.ascended?'NULL_ROCK_VULTURE':
      (outfit?.bird===b.key?outfit.key:b.skinKey)||null;
    if(v.appliedSkinKey!==key||v.trueNullRockForm!==!!b.ascended)v.outfit(key);
    v.noise=(game.ticks*13+b.id*373+1)>>>0;
    v.lastVisualEye=v.lastVisualHeadBounds=null;
    v.drawWorldObjects(g);
  }
  if(w){
    g.save();
    for(const c of w.crowMinions)scene.drawCrowMinion(g,c);
    for(const c of w.chickMinions){
      const view=scene.players[c.owner?.playerIndex];
      scene.drawChickMinion(g,view?.isSunforgeSkin?{...c,owner:view}:c);
    }
    for(const s of w.mockingbirdShadowMinions)scene.drawMockingbirdShadowMinion(g,s);
    g.restore();
  }
  if(particles)scene.drawLaunchTrailEffects(g);
  for(const b of birds){
    g.save();
    if(!game.route?.drawActor(g,b))scene.players[b.id].draw(g);
    g.restore();
  }
  if(particles)scene.drawCombatImpactEffects(g);
  if(viewport&&particles)scene.drawBlastZoneKoEffects(g);
  if(viewport&&light)scene.drawShoebillFinalStillnessScreenDrain(g);
  ctx.restore();
}
