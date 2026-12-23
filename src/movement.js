// Bird.java movement, in desktop world units per 60 Hz simulation tick.
// Web coordinates are relative to the first spawn, measured at the feet.
import {LEFT,RIGHT,UP,DOWN,ATTACK,SPECIAL,AIM_DOWN,clamp} from './match.js';
import {bodyScale} from './hitboxes.js';
import {normal,normalActive,scaledCombat} from './combat.js';

const limited=new Set(['pigeon','turkey','goose','grinchhawk','pelican','rooster']);
export const hasFuel=b=>limited.has(b.key);
export const flightTicks=34;
const sandstorm=b=>b.key==='roadrunner'&&b.move?.type==='ultimate';
export const lift=b=>sandstorm(b)?1.1:b.profile.lift*(b.key==='raven'?.92:b.key==='pelican'?1-b.cargo*.18:1);
const haste=b=>b.haste&&b.key!=='roadrunner'?1.3:1;
export function altitudeBonus(g,b){
  const top=g.arena.origin+b.y-80*bodyScale(b);
  if(b.key==='eagle')return top<1600?1.3:top<2000?1.1:1;
  if(b.key==='falcon'&&!b.floor)return top<1700?1.22:top<2060?1.08:1;
  return 1;
}
function speedRatio(g,b){
  const bonus=altitudeBonus(g,b);
  return Math.max(b.speedBoost||1,b.nectarSpeed?b.nectarBoost:1,bonus===1.3?1.2:bonus===1.22?1.26:1)*haste(b);
}
export function inWater(g,b){
  const pool=g.arena.water;
  return !!pool&&b.x>=pool.left&&b.x<=pool.right&&b.y-30*bodyScale(b)>=pool.y;
}
function swim(g,b,up,down){
  const gap=b.y-40*bodyScale(b)-g.arena.water.y;
  b.double=true;b.vx*=.95;b.vy*=.93;
  if(b.stun)b.vy-=.92*.32;
  else{
    if(up&&gap<=96){
      b.vy=Math.min(b.vy-1.85*.45,-Math.max(12.4,b.profile.jump*.88));
      b.flight=0;
    }else b.vy-=up?1.85:.92;
    if(down)b.vy+=.72;
    if(up&&b.vy< -5.6)b.flight=0;
  }
  b.vy=clamp(b.vy,-13.2,8.8);
}
export function inVent(g,x,y){
  return g.arena.thermals&&g.rules?.hazards!==false&&g.arena.vents.some(v=>
    !v.cool&&((x-v.x)/(v.w/2+50))**2+((y-v.y+35)/200)**2<=1);
}
export function thermals(g,b,prevX,prevY){
  if(!inVent(g,b.x,b.y)&&!inVent(g,prevX,prevY))return;
  g.arena.stage.players[b.id]?.draft();
  if(!b.stun&&b.last&(DOWN|AIM_DOWN))b.vy*=.85;
  else {
    b.vy=Math.min(b.vy,-28);b.floor=null;
    if(!b.wind){b.wind=62;g.emit('lift',b);}
  }
}
export function jump(g,b,short=false,extra=false){
  const scale=extra?.75:short?.65:1;
  const cargo=b.key==='pelican'?1-b.cargo*.11:1;
  const slow=b.stuffed?(extra?.68:.82):b.drowsy?.86:1;
  b.vy=-b.profile.jump*scale*cargo*slow;
  b.launched=true;b.floor=null;b.jump=b.jumpBuffer=b.fastFall=b.coyote=b.tumble=b.meteor=0;
  if(extra)b.double=false;
  if(g.arena.data.base==='city'&&g.arena.origin+b.y-80*bodyScale(b)<1900)g.record(b,10);
  if(g.arena.data.base==='skycliffs'&&g.arena.origin+b.y-80*bodyScale(b)<1400)g.record(b,14);
  g.emit('jump',b);
  if(b.hopMove){normal(g,b,b.hopMove);b.hopMove=null;}
}
export function jumpInput(g,b,mask,pressed){
  if(b.jumpBuffer)b.jumpBuffer--;
  if(pressed&UP&&!(mask&SPECIAL))b.jumpBuffer=7;
  if(b.floor)b.coyote=6;
  else if(b.coyote)b.coyote--;
  if(!b.floor&&b.jump){b.jump=0;b.hopMove=null;}
  if(!b.drop)b.skip=null;
  if(!b.floor||!b.jumpBuffer||!(pressed&UP)||!(mask&(DOWN|AIM_DOWN))||
     b.move||b.stun||b.held||b.lag||b.downed||b.shieldStun||inWater(g,b))return false;
  // Reserve down + jump on the main deck too, so it never starts a jump.
  b.jumpBuffer=0;
  if(!g.arena.canDrop(b.floor))return true;
  b.drop=18;b.skip=b.floor;b.floor=null;
  b.jump=b.coyote=b.dash=b.parry=b.fastFall=b.shieldHold=0;b.hopMove=null;b.guarding=false;
  b.y+=Math.max(3,4.8*bodyScale(b));b.vy=Math.max(b.vy,3.2);
  return true;
}
export function dashTap(g,b,dir,pressed){
  if(!b.floor||b.guarding||!dir||!(pressed&(LEFT|RIGHT)))return;
  if(b.dash&&b.tap!==dir||!b.dashWait&&b.tap===dir&&b.tapTime){
    b.tap=dir;b.dash=12;b.dashWait=8;b.tapTime=0;g.emit('dash',b);
  }else if(!b.dashWait){b.tap=dir;b.tapTime=19;}
}
export function momentum(b){
  if(b.key!=='roadrunner')return;
  const speed=Math.abs(b.vx),blocked=b.stun||b.guarding||b.shieldStun;
  const amount=blocked?0:b.floor&&(b.last&(LEFT|RIGHT))&&speed>3.2?(speed-3.2)*.18+.26:
    b.floor&&speed>8?(speed-8)*.06+.1:sandstorm(b)?.1:0;
  if(amount){b.momentum=Math.min(120,b.momentum+amount);b.momentumGrace=48;}
  else if(b.momentumGrace)b.momentumGrace--;
  else b.momentum=Math.max(0,b.momentum-(blocked?.75:b.floor?.22:.12));
}
export function horizontal(g,b,dir){
  const air=!b.floor,ratio=speedRatio(g,b);
  let speed=b.profile.speed*ratio/(b.speedBoost||1);
  let drag=air?.90:.75;
  let accel=air?.20*clamp(1+(ratio-1)*.85,.85,1.55):.45*clamp(1+(ratio-1)*.65,.9,1.45);
  if(b.key==='roadrunner'){
    const q=b.momentum/120,storm=sandstorm(b);
    if(air){
      speed*=storm?1.04+q*.52:.82+q*.34;drag=storm?.95:.92;accel=storm?.22+q*.16:.15+q*.10;
    }else{
      speed*=.96+.82*q+(storm?.4:0)+(b.haste?.30:0);
      drag=storm?.80:.74;accel=.32+.18*q+(storm?.10:0)+(b.haste?.14:0);
      if(!dir&&!b.guarding&&Math.abs(b.vx)>10)drag=clamp(.90+Math.abs(b.vx)/260,.90,.96);
    }
  }else if(b.key==='bat'){speed*=air?1.48:.62;drag=air?.93:.70;accel=air?.28:.34;}
  else if(b.key==='pterodactyl'){speed*=air?1.40:.85;drag=air?.95:.75;accel=air?.17:.30;}
  else if(b.key==='pelican'&&b.cargo){
    speed*=1-b.cargo*(air?.13:.10);accel*=1-b.cargo*(air?.16:.12);
    if(air)drag-=b.cargo*.02;
  }
  if(b.stuffed){speed*=.68;accel*=.78;drag=Math.min(drag,air?.92:.78);}
  if(b.drowsy){speed*=.78;accel*=.84;if(air)drag=Math.min(drag,.93);}
  if(b.slow&&!b.drowsy&&!b.stuffed)speed*=.64;
  if(g.arena.ice&&!air){
    if(b.ice){speed*=1.08;accel*=1.08;drag=Math.max(drag,.82);}
    else {accel*=.76;drag=Math.max(drag,.89);}
  }
  let target=b.guarding||b.shieldStun?0:dir*speed;
  if(b.key==='hummingbird'&&air&&b.last&UP)target*=1.75;
  b.vx=b.vx*drag+target*accel;
  if(b.dash&&!air&&!b.guarding)b.vx=b.tap*speed*2.8;
  if(b.key==='roadrunner')b.vx=clamp(b.vx,stormCap(b)*-1,stormCap(b));
  if(Math.abs(b.vx)>.1)b.facing=Math.sign(b.vx);
}
function stormCap(b){return sandstorm(b)?44:36;}
export function attackDrift(b,m,dir){
  if(!b.floor){
    const speed=b.profile.speed*.82;
    if(!dir)b.vx*=.985;
    else {
      b.vx+=clamp(dir*speed-b.vx,-.12,.12);
      const over=Math.abs(b.vx)-speed;
      if(over>0&&Math.sign(b.vx)===dir)b.vx-=dir*Math.min(over,.042);
    }
  }else b.vx*=m.variant==='DASH_ATTACK'?.96:normalActive(m)?.86:.78;
}
export function integrate(g,b,update){
  const mask=b.last,air=!b.floor,water=inWater(g,b),thermal=b.buffs?.Thermal;
  const up=!!(mask&UP)&&!b.stun,down=!!(mask&(DOWN|AIM_DOWN))&&!b.stun;
  const dodge=b.move?.type==='dodge',special=b.move&&!['attack','windup','taunt','grab','dodge'].includes(b.move.type);
  if(dodge||!air||water)b.fastFall=false;
  else if(!b.launched&&!special&&down&&b.vy>=-.35&&(!(b.pressed&DOWN)||mask&AIM_DOWN))b.fastFall=true;
  // Jump launch and special moves set their velocity after the gravity step.
  if(!b.launched){
    b.vy+=.75*(b.flying&&air?.66:1)*(water?.08:1);
    if(air&&b.fastFall){
      if(thermal||inVent(g,b.x,b.y))b.vy+=.35;
      else b.vy=Math.min(22,b.vy+1.6);
    }
    if(water)swim(g,b,up,down);
    if(!water&&!special&&!dodge){
      if(b.key==='vulture'){
        if(up)b.vy=Math.max(-6,b.vy-.65);
        else if(b.vy<0)b.vy+=.3;
      }
      if(air&&up){
        const limitedFlight=hasFuel(b),power=(lift(b)+(thermal?1.2:0))*(b.nectarHover?1.5:1);
        const scale=clamp(1+(speedRatio(g,b)-1)*.55,.8,1.45);
        const overflow=80*bodyScale(b)-g.arena.origin-b.y;
        if((!limitedFlight||b.flight<flightTicks||thermal)&&power>0){
          if(overflow>0)b.vy+=.65+Math.min(4.8,overflow*.045);
          else b.vy-=power*scale;
          if(limitedFlight){
            if(!thermal)b.flight=Math.min(flightTicks,b.flight+1+(b.key==='pelican'?b.cargo*.35:0));
            const cap=b.key==='rooster'?(thermal?14.2:12.4):(thermal?9.2:6.4);
            if(overflow<=0)b.vy=Math.max(-cap,b.vy);
          }
        }
        if(b.flying&&overflow<=0)b.vy=Math.max(-11.5,b.vy-.55*scale);
        if(b.key==='phoenix'&&overflow<=0)b.vy=b.reborn?Math.max(-11.5,b.vy-.4*scale):Math.max(-8.5,b.vy);
      }
    }
    if(thermal&&b.vy>0&&!water)b.vy*=.85;
  }
  if(b.stun&&scaledCombat(g))b.vx*=air?.98:.94;
  else if(!(mask&(LEFT|RIGHT))&&!special&&!dodge){
    if(!air&&b.key==='roadrunner'&&Math.abs(b.vx)>10)b.vx*=.96;
    else b.vx*=air?.96:g.arena.ice?(b.ice?.91:.94):.8;
  }
  if(b.buffs?.Neon)b.vx=clamp(b.vx+.7*b.facing,-28,28);
  b.launched=false;
  update?.(g,b);
  b.x+=b.vx;b.y+=b.vy;
}
