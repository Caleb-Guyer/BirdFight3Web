import {shellDamage} from '../null-rock.js';
import {applyDamage} from '../health.js';
import {Actor} from '../specials/support.js';
import {ShoebillSpecials,TurkeySpecials,RoadrunnerSpecials} from '../specials/desktop.js';
import {world} from '../specials/world.js';
import {meter} from '../match.js';
import {finishLaunch} from '../combat.js';
import {block} from '../defense.js';
import {clamp,Color} from '../art/canvas.js';
import {Particle} from '../art/cues.js';
import {DOWN,AIM_DOWN} from '../buttons.js';
import {Vine} from './objects.js';

// Stage code works in absolute desktop coordinates. Actor maps positions
// and velocities onto the same fighter used for attacks and movement.
export class StageBird extends Actor{
  get name(){return this.game.match.feedName(this.web);}
  get health(){
    const b=this.web,m=this.game.match;
    if(b.side&&m.solo&&(b.wave!==m.wave||m.finalCore&&m.phase<4&&m.phase!==2))return 0;
    return super.health;
  }
  get onVine(){return !!this.web.vine;}
  get attachedVine(){return this.web.vine;}
  get vineRideFrames(){return this.web.vineFrames;}
  set vineRideFrames(t){this.web.vineFrames=t;}
  set speedBoostTimer(t){this.web.nectarSpeed=t;this.sip();}
  set hoverRegenTimer(t){this.web.nectarHover=t;this.sip();}
  set speedMultiplier(v){this.web.nectarBoost=v;}
  isDownHeld(){return !!(this.web.last&(DOWN|AIM_DOWN));}
  sip(){this.game.match.emit('spawn',this.web);}
  draft(){
    const s=this.game;
    if(s.nextParticleRandom()>=.3)return;
    const color=s.selectedMap==='ASHFALL_CATHEDRAL'?Color.web('#FFAB40',.72):Color.CYAN.deriveColor(0,1,1,.7);
    s.particles.push(new Particle(this.x+40+(s.nextParticleRandom()-.5)*40,this.y+80,
      (s.nextParticleRandom()-.5)*8,-4-s.nextParticleRandom()*8,color));
  }
  gainUltimateFromMinionDamage(dealt){meter(this.web,dealt*.35);}
  incomingSizeKnockbackMultiplier(){
    return world(this.game.match).players[this.playerIndex].incomingSizeKnockbackMultiplier();
  }
  receiveExternalDamage(raw,owner){
    const b=this.web,g=this.game.match,w=world(g),actor=w.players[b.id];
    if(!this.health||b.invuln||!actor||w.invincible(actor))return 0;
    const boss=b.staminaBoss&&g.route?.players[b.id];
    const damage=raw*actor.incomingDamageMultiplier()*(boss?g.route.classicStaminaBossIncomingDamageScale(boss):1);
    if(damage<=0||w.run(()=>ShoebillSpecials.tryStatueCounter(actor,null,damage)))return 0;
    if(block(g,null,b,damage,0,0))return 0;
    let dealt=damage*b.profile.taken;
    if(TurkeySpecials.armorActive(actor))dealt=TurkeySpecials.applyArmor(actor,dealt);
    RoadrunnerSpecials.onDamageTaken(actor,dealt);
    if(!TurkeySpecials.armorActive(actor)){
      w.interrupt(actor);
      if(b.held){b.held=0;b.lock=null;}
      b.move=b.hopMove=null;b.jump=b.dash=b.downed=b.ledge=b.buffer=b.lag=0;
      this.dropFromVine();
    }
    dealt=shellDamage(g,b,dealt);
    dealt=applyDamage(g,b,dealt);b.flash=6;
    if(boss&&owner)g.route.onClassicStaminaBossDamaged(boss,owner,dealt);
    if(owner)b.lastHit={id:owner.playerIndex,tick:g.ticks};
    this.game.hits.push({b,dealt});
    return dealt;
  }
  applyExternalDamageScaledLaunch(x,y,dealt){
    if(!this.health||dealt<=0)return;
    const b=this.web,g=this.game.match,scale=this.incomingSizeKnockbackMultiplier()*(g.rules?.launch??100)/100;
    b.vx+=x*scale;b.vy=Math.min(b.vy,y*scale);
    finishLaunch(g,b,dealt,dealt);
  }
  attachToVine(vine){
    const b=this.web;
    if(b.held||b.ledge)return;
    b.vine=vine;b.vineFrames=0;b.floor=b.move=b.hopMove=null;
    b.lag=b.jump=b.buffer=0;b.double=b.airDodge=true;
    this.syncToAttachedVine();
  }
  syncToAttachedVine(){
    const b=this.web;
    this.x=b.vine.gripX()-40*this.sizeMultiplier;
    this.y=b.vine.gripY()-78*this.sizeMultiplier;
    b.vx=b.vy=0;
  }
  dropFromVine(){
    if(!this.onVine)return;
    this.web.vine=null;this.web.vineFrames=0;this.web.double=true;
  }
  launchFromVine(auto){
    const b=this.web,v=b.vine;
    if(!v)return;
    let vx=v.tipVelocityX()*1.12;
    if(Math.abs(vx)<4.5)vx=(Math.abs(v.angle)>.06?Math.sign(v.angle):b.facing)*4.5;
    this.dropFromVine();
    b.vx=clamp(vx,-22,22);b.vy=clamp(v.tipVelocityY()*1.12-(auto?6.4:5.2),-18,10);
    b.facing=Math.sign(b.vx);
    this.game.match.emit('lift',b);
  }
  // A Vine pickup adds one temporary swing under a reachable platform.
  grapple(){
    const b=this.web,cx=this.bodyCenterX(),cy=this.bodyCenterY();
    const actor=this.game.fx.players[b.id];
    if(!actor||actor.specialCooldown>0||b.ledge||b.hang)return false;
    let best,score=Infinity;
    for(const p of this.game.platforms){
      const y=p.y+p.h,gap=cy-y;
      if(gap<110||gap>620)continue;
      const inset=Math.min(36,p.w/2),x=clamp(cx,p.x+inset,p.x+p.w-inset),dx=Math.abs(x-cx);
      if(dx>250||gap*1.25+dx*1.8>=score)continue;
      score=gap*1.25+dx*1.8;best={x,y,length:clamp(gap-28,120,420)};
    }
    if(!best)return false;
    const {x,y,length}=best,v=new Vine(x,y,length,clamp((cx-x)/length+b.vx*.025,-.55,.55),
      clamp(b.vx*.01+b.facing*.022,-.085,.085),b.id);
    this.game.swingingVines.push(v);
    this.attachToVine(v);
    b.buffs.Vine=0;
    actor.specialCooldown=34;
    for(let i=0;i<30;i++)this.game.particles.push(new Particle(x+(v.gripX()-x)*i/29,y+(v.gripY()-y)*i/29,
      0,-.4,Color.FORESTGREEN.deriveColor(0,1,1,.78)));
    return true;
  }
}
