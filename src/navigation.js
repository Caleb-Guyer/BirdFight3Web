// Recovery and pursuit budgets from Bird.java. All distances are world units.
import {LEFT,RIGHT,UP,DOWN,SPECIAL,ATTACK,AIM_DOWN,clamp} from './match.js';
import {lift,hasFuel,flightTicks,inWater,inVent} from './movement.js';
import {kits,durability} from './cpu-kits.js';
import {bodyScale} from './hitboxes.js';

export const steer=dx=>dx<0?LEFT:dx>0?RIGHT:0;
const abs=Math.abs;
const gap=(p,x)=>Math.max(0,p.left-x,x-p.right);
const freshJump=b=>b.last&UP?0:UP;
// The desktop planner estimates reachable shelves from jump strength,
// available lift and the bird's unspent recovery options.
export function climbReach(b){
  const power=lift(b);
  let h=b.profile.jump*17.5+(power>0?90+power*190:0);
  if(b.canRise)h+=({pigeon:150,penguin:210,roadrunner:145,shoebill:165,razorbill:160,
    goose:170,kiwi:190,opiumbird:160,heisenbird:160,bat:150,pterodactyl:150,vulture:145}[b.key]||0);
  if(b.key==='pigeon'&&b.double)h+=115;
  if(hasFuel(b)&&b.flight<flightTicks&&b.key!=='pigeon')h+=b.key==='goose'?45:55;
  if(b.flying||b.key==='titmouse'||b.key==='hummingbird')h+=95;
  if(b.key==='vulture'&&!b.floor)h+=80+Math.max(0,-b.vy)*12;
  return clamp(h,180,760);
}
const upSpecial=b=>b.canRise&&!b.cooldown.up&&!(b.last&SPECIAL)&&
  (b.key!=='rooster'||b.followers)?UP|SPECIAL:0;
export function budget(b,p){
  const a=Math.max(0,p.y-b.y+40*bodyScale(b)),r=Math.max(0,-b.vy);
  const fuel=Math.max(0,1-b.flight/flightTicks);
  let x=8;
  switch(b.key){
    case 'hummingbird':x=360+.18*a+10*r;break;
    case 'eagle':case 'falcon':case 'phoenix':case 'bat':case 'pterodactyl':x=240+.14*a+7*r;break;
    case 'titmouse':case 'opiumbird':case 'heisenbird':case 'raven':x=210+.12*a+6*r;break;
    case 'vulture':x=40+18*r+.16*Math.max(a-80,0)+(b.last&UP?55:0);break;
    case 'pigeon':x=70+70*fuel+(b.double?35:0)+.06*a;break;
    case 'penguin':x=b.canRise?105+.08*a:10;break;
    case 'roadrunner':x=b.move?.type==='ultimate'?170+.12*a+6*r:50+.04*a+2.4*r;break;
    case 'shoebill':case 'mockingbird':case 'razorbill':x=95+.07*a+4*r;break;
    default:if(hasFuel(b))x=55+55*fuel+.05*a;
  }
  x=clamp(x,0,Math.max(120,(p.right-p.left)*.42));
  let depth=60+x*.75;
  if(b.key==='hummingbird')depth+=120;
  if(hasFuel(b))depth=b.key==='pigeon'?140+90*fuel+(b.double?35:0):110+70*fuel;
  if(b.key==='penguin')depth=b.canRise?180+.08*a:70;
  if(b.key==='roadrunner')depth=b.move?.type==='ultimate'?190+.10*Math.max(0,a-30):88+.04*Math.max(0,a-30);
  if(b.key==='vulture')depth=85+(b.floor?0:12*r)+.10*Math.max(0,a-80)+(b.last&UP?55:0);
  return {x,depth:clamp(depth,60,520)};
}
// Depth, horizontal overshoot and downward speed that warrant spending up special.
const rise={
  penguin:[55,14,1.2],pigeon:[82,10,2.2],turkey:[115,18,2.4],rooster:[92,14,2],
  roadrunner:[90,34,3.5],shoebill:[96,16,2.1],mockingbird:[92,16,2],razorbill:[92,16,2],
  titmouse:[92,16,2],kiwi:[92,16,2],grinchhawk:[108,18,2.2],bat:[88,16,2],pterodactyl:[88,16,2],
  opiumbird:[96,16,2],heisenbird:[96,16,2],goose:[105,18,2.2],eagle:[108,20,2.4],
  falcon:[108,20,2.4],phoenix:[102,18,2.2],pelican:[102,18,2.2],vulture:[104,18,2.2],raven:[112,20,2.4]
};
function recover(g,b,p,urgent){
  const s=b.brain,{x,y}=g.arena.recovery(b);
  const inset=clamp(budget(b,p).x*.22,18,85);
  const dx=(g.arena.island&&p.y===y?clamp(b.x,p.left+inset,p.right-inset):x)-b.x;
  const home=steer(dx);
  const depth=b.y-y,dist=gap(p,b.x);
  if(urgent)s.returning=Math.max(s.returning||0,depth>0||dist>budget(b,p).x?40:26);
  if(b.move||b.lag)return home;
  if(b.coyote||b.key==='pigeon'&&b.double&&b.vy>=0)return home|freshJump(b);
  const [low,wide,fall]=rise[b.key]||[110,20,2];
  if(depth>low||dist&&(abs(dx)>wide||dx*b.vx<0||b.vy>fall||b.ice&&depth>10)){
    const up=upSpecial(b);
    if(up&&(!b.double||b.key!=='pigeon')&&(b.vy>=0||depth>low))return home|up;
  }
  return home|(depth> -95||b.vy>0&&abs(dx)>45?UP:0);
}
function edgePlay(g,b,o,level,p){
  const s=b.brain,k=kits[b.key],risk=budget(b,p),reach=gap(p,o.x);
  if(!reach||o.floor||o.respawn||s.returning||o.y<p.y-220||b.stun||s.hurt){
    s.pursuit=0;return null;
  }
  const canReturn=b.canRise||b.key==='pigeon'&&b.double||lift(b)>0&&(!hasFuel(b)||b.flight<flightTicks);
  if(level>=6&&k.recovery>=.58&&(k.air>=.42||k.pressure>=.72)&&canReturn&&durability(b)>=38&&
     reach<=clamp(.72*risk.x,105,230)&&o.y-p.y<=clamp(.62*risk.depth,95,220)&&
     !s.pursuit&&b.floor===p&&abs(b.x-o.x)<320)s.pursuit=Math.min(81,54+(level-6)*9);
  if(s.pursuit&&canReturn&&gap(p,b.x)<=risk.x&&b.y-p.y<=risk.depth)
    return steer(o.x-b.x)|(b.floor&&o.y<b.y?freshJump(b):0);
  if(level>=4&&b.floor===p){
    const dx=clamp(o.x,p.left+48,p.right-48)-b.x;
    return abs(dx)>22?steer(dx):0;
  }
  return null;
}
// Separate allies stacked above a lower target, or change route after
// 105 ticks without gaining at least 48 units on that target.
function unstick(g,b,o,dx,dy){
  const s=b.brain,d=Math.hypot(dx,dy);
  if(s.route!==o.id||dy<=260||d<=360){
    s.route=o.id;s.best=d;s.stalled=s.stacked=s.escape=0;return;
  }
  if(!s.escape){
    if(d<s.best-48){s.stalled=0;s.best=d;}
    else s.stalled++;
    const overlap=g.birds.some(f=>f!==b&&f.cpu&&f.side===b.side&&!f.respawn&&f.stocks&&
      abs(f.x-b.x)<65.6*Math.max(bodyScale(b),bodyScale(f))&&abs(f.y-b.y)<108*Math.max(bodyScale(b),bodyScale(f)));
    s.stacked=overlap?s.stacked+1:0;
    if(s.stalled<105&&s.stacked<24)return;
    const dir=abs(dx)>160?Math.sign(dx):b.id%2?1:-1;
    s.escapeDir=steer(g.arena.surface(b.x+dir*280,b.y)?dir:-dir);
    s.escape=48;s.stalled=s.stacked=s.pursue=s.strafe=s.pause=0;
  }
  if(!--s.escape)s.best=d;
  return s.escapeDir|(b.floor?0:AIM_DOWN);
}
export function objective(g,b,point){
  const dx=point.x-b.x,dy=point.y-b.y;
  if(abs(dx)<=95&&abs(dy+40*bodyScale(b)-110)<=185)return;
  const dir=abs(dx)>32?steer(dx):0;
  const edge=b.floor&&(dx>0?b.floor.right-b.x:b.x-b.floor.left)<145;
  const stuck=abs(dx)>180&&abs(b.vx)<.45&&(g.ticks+b.id*17)%42===0;
  if(b.jump)return dir|UP;
  if(b.floor){
    if(dy>190&&g.arena.canDrop(b.floor)&&g.arena.surface(b.x,b.y+1))return dir|AIM_DOWN|freshJump(b);
    return dir|(edge||stuck||dy< -150?freshJump(b):0);
  }
  if(b.vy>=0&&dy< -150){
    if(b.key==='pigeon'&&b.double)return dir|freshJump(b);
    if(upSpecial(b))return dir|upSpecial(b);
  }
  return dir|(fly(g,b,dy)?UP:dy>190?AIM_DOWN:0);
}
// A forced route takes precedence over combat. When in striking range the
// caller can still attack while approaching, jumping or guarding a ledge.
export function navigate(g,b,o,level){
  const a=g.arena,s=b.brain,p=a.mainland(b.x),dx=o.x-b.x,dy=o.y-b.y;
  const d=abs(dx),toward=steer(dx),floor=b.floor;
  if(b.hang)return {force:toward|(b.last&UP?0:UP)};
  if(b.ice&&floor&&dy< -65&&a.water&&d<170&&upSpecial(b))return {force:toward|upSpecial(b)};
  if(b.key==='pelican'&&floor&&dy< -390&&d<300&&!b.jump)
    return {force:toward|freshJump(b)};
  if(b.key==='pelican'&&!floor&&o.floor&&gap(o.floor,b.x)>80&&gap(o.floor,b.x)<460&&
     dy> -100&&dy<200&&b.flight<flightTicks){
    if(dy>70&&!b.cooldown.side&&!(b.last&SPECIAL))return {force:toward|SPECIAL};
    return {force:toward|(b.vy>-6.4?UP:0)};
  }
  if(b.key==='pelican'&&!floor&&dy< -110&&d<300&&b.flight<flightTicks)
    return {force:(d>24?toward:0)|(b.vy>=-6.4?UP:0)};
  if(b.key==='pelican'&&o.floor&&!floor&&a.island&&dy>-300&&dy<300&&
     !a.surface(b.x,b.y)&&gap(o.floor,b.x)<350&&b.flight<flightTicks)
    return {force:toward|(b.vy>=-6.4?UP:0)};
  if(b.key==='roadrunner'&&!floor&&dy< -170&&b.vy>=-1&&d<210&&upSpecial(b))
    return {force:toward|upSpecial(b)};
  if(inWater(g,b))return {force:toward|UP};
  if(floor){s.returning=0;s.pursuit=0;}
  if(!b.move&&floor&&!b.lag&&a.banks.some(w=>w.hp>0&&(w.x-b.x)*dx>0&&abs(w.x-b.x)<Math.min(d,w.w/2+90)))
    return {force:toward|(b.last&ATTACK?0:ATTACK)};
  if(!b.move&&dy>100&&inVent(g,b.x,b.y))return {force:toward|AIM_DOWN};
  if(g.story&&!b.side&&b.id&&g.targetPoint&&(floor||a.surface(b.x,b.y))){
    const assist=objective(g,b,g.targetPoint);
    if(assist!==undefined)return {force:assist};
  }
  if(!b.move&&!b.lag&&!b.jump){
    if(b.ice&&floor&&d<180&&dy< -150&&dy> -Math.min(540,24*16.5)&&upSpecial(b))return {force:toward|upSpecial(b)};
    if(b.key==='roadrunner'&&abs(dy)>150&&abs(b.vx)>=8&&dx*b.vx>0&&d<clamp(35+abs(b.vx)*3.2,60,145))
      return {force:steer(-dx)};
    const escape=unstick(g,b,o,dx,dy);
    if(escape!==undefined&&(floor||a.surface(b.x,b.y)))return {force:escape};
  }
  const target=o.respawn?null:o.floor;
  // An airborne target can be well beyond a grounded fighter's reach.
  // Follow the lower updraft instead of jumping directly below the target.
  if(!target&&!o.respawn&&floor&&!b.move&&b.profile.jump<13&&dy< -Math.max(550,climbReach(b))&&a.thermals&&g.rules?.hazards!==false){
    const vent=a.vents.find(v=>v.y<b.y&&b.y-v.y<climbReach(b)+140&&
      abs(v.x-b.x)<700&&v.x>=floor.left&&v.x<=floor.right);
    if(vent){
      const offset=vent.x-b.x;
      return {force:abs(offset)>vent.w*.12?steer(offset):b.jump?UP:upSpecial(b)||freshJump(b)};
    }
  }
  if(b.drop&&target&&dy>95&&a.surface(b.x,b.y,b.skip))
    return {force:(d>36?toward:0)|AIM_DOWN};
  if(!a.classic&&target&&target!==floor){
    if(b.key==='bat'&&!floor&&dy< -75&&d<590)return {force:toward|UP};
    // Climb via a nearby shelf when even a rising special cannot bridge
    // the height difference from street level. Keep steering until landing.
    // A bottom blast can return the CPU below all the rooftops.
    const belowDeck=b.nestFloor&&dy< -250&&!a.surface(b.x,b.y);
    if(floor&&(dy< -520||belowDeck)&&!b.move){
      let cost=Infinity;
      const reach=climbReach(b);
      for(const [i,shelf] of a.floors.entries()){
        const height=b.y-shelf.y;
        if(height<100||height>(belowDeck?240:680)||shelf.y<o.y-60)continue;
        const weight=gap(shelf,b.x)+gap(shelf,o.x)*.5-height*.18+(height>reach?2000:0);
        if(weight<cost){s.shelf=i;cost=weight;}
      }
    }
    if(s.shelf!=null){
      const shelf=a.floors[s.shelf];
      if(!shelf||floor===shelf||dy> -130||shelf.y<o.y-60)s.shelf=null;
      else{
        const offset=clamp(b.x,shelf.left+45,shelf.right-45)-b.x;
        const align=abs(offset)>4?steer(offset):0;
        if(b.move||b.lag)return {mask:align};
        if(floor)return {force:align|(abs(offset)<240?b.jump?UP:freshJump(b):0)};
        // Use the available lift before the recovery special on high
        // branches. A short jump alone can leave the CPU below the lip.
        if(hasFuel(b)&&b.flight<flightTicks&&b.y>shelf.y&&b.vy>=-6.4&&b.vy<0&&lift(b)>0)
          return {force:align|UP};
        if(b.vy>=-1&&b.y>shelf.y&&upSpecial(b))return {force:align|upSpecial(b)};
        return {mask:align|(b.y>shelf.y&&!hasFuel(b)?UP:0)};
      }
    }
    const edge=clamp(b.x,target.left+24,target.right-24),dist=abs(edge-b.x);
    const dir=dist>2?steer(edge-b.x):toward;
    if(!floor&&a.island&&dy>=480&&dist<690&&!a.surface(b.x,b.y)&&!b.canRise)return {force:dir};
    if(floor&&!b.move&&!b.lag&&dist>35&&abs(dy)<465){
      const run=dx<0?b.x-floor.left:floor.right-b.x;
      if(run<55&&dist<790)return {force:toward|(b.jump?UP:freshJump(b))};
      if(d>160)return {mask:toward};
    }
    if(!floor&&dist>2&&dist<690&&dy> -410&&dy<480){
      if(b.move||b.lag)return {mask:dir};
      if(b.vy<0)return {mask:dir|(dy<90&&!hasFuel(b)?UP:0)};
      // Reset on the floating dock before attempting the longer flight.
      if(b.ice&&a.water&&dist>370&&dy>0&&a.surface(b.x,b.y)?.y-b.y<225)return {force:dir};
      if(dy>80&&dist<b.profile.speed*1.7*Math.sqrt(2*dy/.75))
        return a.island&&!a.surface(b.x,b.y)?{force:dir}:{mask:dir};
      if(b.key==='pigeon'&&b.double)return {force:dir|freshJump(b)};
      if(dy<74&&upSpecial(b))return {force:dir|upSpecial(b)};
      return {mask:dir|(b.flying||lift(b)>0?UP:0)};
    }
  }
  const edge=a.island?edgePlay(g,b,o,level,p):null;
  if(edge!==null)return {mask:edge};
  if(!floor){
    const floorBelow=a.surface(b.x,b.y,b.skip);
    const inset=clamp(budget(b,p).x*.22,18,85);
    if(!floorBelow||s.returning&&(b.x<p.left+inset||b.x>p.right-inset))
      return {force:recover(g,b,p,!floorBelow)};
    // Keep the landing lane until touchdown. Abandoning it as soon as
    // the feet clear the lip can send an exhausted bird back out to sea.
    if(a.island&&s.returning&&floorBelow===p)return {force:0};
    s.returning=0;
  }
  if(o.respawn)return {mask:abs(b.x-a.center)>65?steer(a.center-b.x):0};
  if(!b.move&&!b.lag&&!b.jump){
    if(floor&&dy>105&&a.canDrop(floor)&&a.surface(b.x,b.y+1)&&d<360)
      return {force:AIM_DOWN|freshJump(b)};
    if(target!==floor&&dy< -148&&d<Math.max(240,kits[b.key].vertical)&&!a.classic){
      const align=d>44?toward:0;
      if(floor)return {force:align|freshJump(b)};
      if(b.vy<0)return {mask:align|(hasFuel(b)?0:UP)};
      if(b.key==='pigeon'&&b.double)return {force:align|freshJump(b)};
      if(upSpecial(b))return {force:align|upSpecial(b)};
      return {mask:align|UP};
    }
  }
  return {};
}
export function fly(g,b,dy){
  const p=g.arena.mainland(b.x);
  const ceiling=Math.max(140,g.arena.origin+p.y-820)-(b.key==='hummingbird'?140:b.flying?60:0);
  return !b.floor&&dy<180&&b.y+g.arena.origin>ceiling&&(lift(b)>0||b.flying||b.key==='vulture')&&
    !(hasFuel(b)&&b.vy< -6.4)&&!(b.key==='phoenix'&&b.vy< -8.5);
}
