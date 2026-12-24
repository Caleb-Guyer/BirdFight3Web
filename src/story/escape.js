// CaveEscapeSequence uses the center of Pigeon's feet for floor sampling.
// Convert the desktop's absolute heights to offsets from the tunnel floor.
import {AIM_DOWN,AIM_UP,ATTACK,DOWN,UP,LEFT,RIGHT,TAUNT,CYCLE,clamp,release,resetAir} from '../match.js';
import {horizontal,integrate} from '../movement.js';
import {landing} from '../defense.js';
import {effects,tickSpecial,postMove} from '../moves.js';
import {world} from '../specials/world.js';
import {PigeonSpecials} from '../specials/desktop.js';

export const length=22400,floorY=805,limit=65*60;
const exit=length-360;
export const gaps=[[2460,280],[4680,390],[7270,300],[10120,470],[13240,350],[16280,430],[19380,520]];
const rocks=[[1540,100,120],[3270,145,175],[3980,90,110],[5820,170,210],[6680,110,135],
  [8460,190,235],[9310,120,150],[11180,200,245],[12240,110,135],[14580,175,210],[15500,105,130],
  [17620,220,255],[18610,120,145],[20780,185,225]];
const frontAt=ticks=>Math.max(-450,ticks*6.15-900);
export const collapseDistance=g=>g.birds[0].x-(g.front+155);
export const threat=g=>clamp(1-collapseDistance(g)/1100,0,1);

export function terrain(x){
  if(gaps.some(([start,width])=>x>start&&x<start+width))return NaN;
  if(x>8800&&x<9800)return -(x-8800)*.12;
  if(x>=9800&&x<10700)return -120+(x-9800)*.133;
  return 0;
}

export function buildCave(g){
  const a=g.arena,b=g.birds[0];
  a.stage.tickOffset=0;
  a.origin=floorY;a.ceiling=0;a.left=0;a.right=length;a.bottom=0;a.top=20-floorY;
  a.vents=[];a.moving=[];a.nectar=[];a.floors=[];
  let left=0;
  for(const [start,w] of [...gaps,[length,0]]){
    a.floors.push({left,right:start,y:0,h:460,ground:true});
    left=start+w;
  }
  a.main=a.floors[0];
  g.rocks=rocks.map(([x,w,h])=>({left:x,right:x+w,y:-h,h,ground:true}));
  a.floors.push(...g.rocks);
  Object.assign(b,{x:520+40,y:0,vx:0,vy:0,facing:1,floor:a.main});
  g.time=limit;g.front=frontAt(0);
  g.targetPoint={x:exit,y:0,caption:'EXIT'};
  g.goal='Escape the collapsing cave';
}

function floorAt(g,x){
  const ground=terrain(x);
  const rock=g.rocks.find(r=>x>=r.left&&x<=r.right);
  if(rock&&(!Number.isFinite(ground)||rock.y<ground))return rock;
  if(!Number.isFinite(ground))return null;
  const p=g.arena.floors.find(f=>f.left<=x&&x<=f.right);
  return ground===0?p:{...p,y:ground};
}
function support(g,b){
  const floor=floorAt(g,b.x);
  // Bird.isOnGround uses a five-unit tolerance before the feet cross.
  return floor&&Math.abs(b.y-floor.y)<=5?floor:null;
}

function walls(g,b,actor,oldX,oldY){
  const half=actor.bodyWidth()/2,height=actor.bodyHeight();
  const left=50+half,right=length-left,top=20+height-floorY;
  if(b.x<left){b.x=left;b.vx=Math.max(0,b.vx);}
  if(b.x>right){b.x=right;b.vx=Math.min(0,b.vx);}
  if(b.y<top){b.y=top;b.vy=Math.max(0,b.vy);}
  const floor=floorAt(g,b.x),airborne=!b.floor;
  b.floor=null;
  if(floor&&b.vy>=0&&b.y>=floor.y&&oldY<=floor.y+8){
    const speed=b.vy;
    b.y=floor.y;b.vy=0;b.floor=floor;
    resetAir(b);
    if(airborne){
      landing(g,b,speed);
      if(oldY<floor.y-4)g.emit('land',b);
    }
  }
  postMove(g,b,oldX,oldY);
  // Side collisions happen after landing. Standing on top never breaks a rock.
  const special=PigeonSpecials.active(actor);
  const attack=b.move?.type==='attack'||b.move?.type==='grab'&&b.move.t<7;
  for(const r of g.rocks){
    if(b.x+half<=r.left||b.x-half>=r.right||b.y<=r.y||b.y-height>=0)continue;
    const w=r.right-r.left;
    const front=b.facing>0?b.x<=r.left+w*.58:b.x>=r.left+w*.42;
    if(special||attack&&w<=145&&front){
      g.rocks=g.rocks.filter(p=>p!==r);
      g.arena.floors=g.arena.floors.filter(p=>p!==r);
      b.vx*=.72;g.sounds.playCampaignCaveRockBreakCue();
      continue;
    }
    if(oldX+half<=r.left+10&&b.vx>=0){b.x=r.left-half;b.vx=0;}
    else if(oldX-half>=r.right-10&&b.vx<=0){b.x=r.right+half;b.vx=0;}
    else if(oldY>r.y+8){
      const pushLeft=b.x<r.left+w*.5;
      b.x=pushLeft?r.left-half:r.right+half;
      b.vx=pushLeft?Math.min(0,b.vx):Math.max(0,b.vx);
    }
  }
}

export function stepEscape(g,mask){
  if(g.ticks===1)g.sounds.playCampaignCaveCollapseCue();
  const b=g.birds[0],oldX=b.x,oldY=b.y;
  b.floor=support(g,b);
  effects(g);
  if(mask&ATTACK){
    if(mask&DOWN)mask|=AIM_DOWN;
    else if(mask&UP)mask|=AIM_UP;
  }
  const actor=world(g).players[0],previous=b.move;
  // Bird.update expires attack timers before checking movement. A held
  // direction can resume running on the first free tick after a rush.
  if(previous?.skill&&!PigeonSpecials.active(actor)||
     previous?.type==='attack'&&previous.t+1>=previous.duration)release(b);
  const speed=b.vx;
  g.input(b,g.ghost,mask&~(TAUNT|CYCLE));
  if(b.move?.skill){
    // Flutter sets its launch velocity after gravity. On subsequent ticks
    // Bird.handleHorizontalMovement applies drag before the kit steers.
    if(b.move===previous)b.vx*=b.floor?.82:.96;
    else if(actor.pigeonFlutterTimer>0)b.launched=true;
    if(!(mask&(LEFT|RIGHT)))b.vx*=b.floor?.80:.96;
  }
  // Grounded attacks and grabs take a movement step before their lock.
  // This lets a tilt connect even when starting flush against a rock.
  if(b.floor&&(b.move?.type==='windup'||b.move?.type==='grab'||
      b.move?.type==='attack'&&b.move!==previous&&b.move.variant!=='DASH_ATTACK')){
    b.vx=speed;
    horizontal(g,b,Number(!!(mask&RIGHT))-Number(!!(mask&LEFT)));
    b.vx*=.38;
  }
  integrate(g,b,tickSpecial);
  walls(g,b,actor,oldX,oldY);
  b.floor=support(g,b);
  g.front=frontAt(g.ticks);
  let failure;
  if(collapseDistance(g)<0)failure='The charge overtook the tunnel.';
  else if(b.y+floorY-actor.bodyHeight()>1080+180)failure='Pigeon fell beneath the escape route.';
  else if(g.time<=0)failure='The tunnel sealed before Pigeon escaped.';
  if(failure){
    g.sounds.playCampaignCaveCollapseCue();
    g.finish(false,failure);
  }else if(b.x>=exit)g.finish(true,'The sky opens');
}
