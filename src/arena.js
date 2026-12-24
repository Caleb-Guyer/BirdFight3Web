import {blastZone} from './finishers.js';
import {DOWN} from './buttons.js';
import {applyDamage} from './health.js';
import {shellDamage} from './null-rock.js';
import {world} from './specials/world.js';
import {stagePhysics} from './stage-physics.js';
import {bodyScale} from './hitboxes.js';
import {encounterLayout} from './stages/encounters.js';
import {ArenaStage} from './stages/runtime.js';
import { stages } from './catalog.js';
import {JavaRandom} from './java-random.js';
import {openingSlots} from './formation.js';
import {introFrames} from './intro.js';

export const battlefield='main-battlefield';
export const covers=(p,x)=>x>=p.left && x<=p.right;
const TAU=2*Math.PI;
const abs=Math.abs;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));

// Keep the established local coordinate system for stage scripts and old
// replays. Current matches place fighters separately in world coordinates.
const anchors={
  'main-city':[[2530,1440],[3210,1220]],'main-dock':[[2350,2260],[3250,2180]],
  'main-worldseam':[[2670,2080],[3330,2080]],'main-vibrant-jungle':[[2730,1870],[3470,1930]],
  'variant-rooftop-relay':[[2870,1580],[3410,1900]],
  'variant-skybreak-spires':[[2820,2080],[3180,2080]],
  'variant-carrion-throne':[[2820,940],[3180,940]]
};
export class Arena {
  constructor(key=battlefield,seed=0,style){
    // Terrain and scenery share a Java stream separate from combat.
    const map=new JavaRandom(BigInt(seed)^0x4a9e3a706e2dn);
    const stage=encounterLayout(stages.find(s=>s.key===key),style,map);
    if(!stage)throw Error('Unknown stage '+key);
    this.data=stage;this.key=key;this.classic=key===battlefield;
    const floors=stage.surfaces.filter(([x,y,w,h])=>y>0 && h<2800 && w>0);
    const deck=floors.reduce((a,b)=>b[2]-Math.abs(b[0]+b[2]/2-3000)*.52>a[2]-Math.abs(a[0]+a[2]/2-3000)*.52?b:a);
    const mid=clamp(3000,deck[0]+deck[2]*.3,deck[0]+deck[2]*.7);
    const gap=Math.min(215,deck[2]*.112);
    const spawn=anchors[key]||[[mid-gap,deck[1]],[mid+gap,deck[1]]];
    this.origin=spawn[0][1];
    this.floors=floors.map(([x,y,w,h,...swing],i)=>({surface:stage.surfaces.indexOf(floors[i]),left:x-3000,right:x+w-3000,y:y-this.origin,
      base:x-3000,rest:y-this.origin,h,swing:swing.length?[swing[0],7*Math.PI/180,...swing.slice(2)]:null}));
    const [index,island,left,right,x,y,w]=style==='guardian'&&stage.base==='cave'?[0,false,0,6000]:
      style==='guardian'&&stage.base==='battlefield'?[0,true,0,6000]:
      style==='story-coalition'?[0,true,180,5820]:
      style==='short-crown'?[0,true,768,5232]:stagePhysics[key];
    this.island=island;this.bounds=[island?left-3000:-3000,island?right-3000:3000];
    this.water=w?{left:x-3000,right:x+w-3000,y:y-this.origin}:null;
    this.ceiling=stage.surfaces.find(([x,y,w,h])=>y===0&&h>=60&&w>=5990)?.[3];
    const mainland=this.floors.filter(p=>p.right-p.left<5990||p.h<200);
    this.main=this.floors[floors.indexOf(stage.surfaces[index])]||
      mainland.sort((a,b)=>(b.right-b.left)-(a.right-a.left))[0]||this.floors[0];
    if(!island&&key!=='variant-rooftop-relay'&&!this.floors.some(p=>p.y===2400-this.origin&&p.left<=-3000&&p.right>=3000)){
      for(const [l,r] of this.water?[[-3000,this.water.left],[this.water.right,3000]]:[[-3000,3000]]){
        if(r>l)this.floors.push({left:l,right:r,y:2400-this.origin,h:600,ground:true});
      }
    }
    this.center=(spawn[0][0]+spawn[1][0])*.5-3000;
    this.thermals=['skycliffs','vibrant-jungle','cave','ashfall-cathedral'].includes(stage.base);
    this.vents=stage.vents.map(([x,y,w])=>({x:x-3000+w/2,y:y-this.origin,w}));
    this.nectar=stage.nectar.map(([x,y,speed])=>({x:x-3000,y:y-this.origin,speed,cool:0}));
    this.moving=this.floors.filter(p=>p.swing);
    this.left=Math.max(-3000,Math.min(...this.floors.map(p=>p.left)));
    this.right=Math.min(3000,Math.max(...this.floors.map(p=>p.right)));
    this.bottom=Math.max(...this.floors.map(p=>p.y));
    this.top=Math.min(...this.floors.map(p=>p.y));
    this.ice=stage.base==='frostbite-fjord'||key==='variant-frozen-caldera';
    this.stage=new ArenaStage(this,map,style==='legacy');
    this.stage.tickOffset=style==='legacy'?0:introFrames;
    this.movePlatforms(0,[]);
    this.starts=style==='legacy'?spawn.map(([x,y])=>{
      const floor=this.floors.find(p=>p.y===y-this.origin&&covers(p,x-3000));
      return {x:Math.round((x-3000)*100)/100,y:floor.y,floor};
    }):openingSlots(this,[0,1]);
    const pickup={'main-city':[11,'NEON'],'main-skycliffs':[13,'THERMAL'],'main-vibrant-jungle':[16,'VINE']}[key];
    if(pickup)this.boost={id:pickup[0],name:pickup[1],cool:150};
  }
  surface(x,y,skip=null) {
    let best=null;
    for(const p of this.floors)if(p!==skip && covers(p,x) && p.y>=y-.01 && (!best||best.y>p.y))best=p;
    return best;
  }
  mainland(x){
    if(this.data.base!=='worldseam')return this.main;
    const distance=p=>Math.max(0,p.left-x,x-p.right);
    return this.floors.reduce((best,p)=>p.y===this.main.y&&p.right-p.left>=1000&&
      distance(p)<distance(best)?p:best,this.main);
  }
  canDrop(p){
    return !p.ground&&(p.right-p.left<5990||p.h<200)&&p!==this.mainland((p.left+p.right)/2);
  }
  landing(b,fromX,fromY){
    let first=null;
    for(const p of this.floors){
      if(b.drop&&b.skip===p||fromY>p.y+1e-6||b.y<p.y||!covers(p,b.x))continue;
      const t=b.y>fromY?clamp((p.y-fromY)/(b.y-fromY),0,1):0;
      if(covers(p,fromX+(b.x-fromX)*t)&&(!first||p.y<first.y))first=p;
    }
    const nest=b.nestFloor;
    if(nest&&!(b.last&DOWN)&&fromY<=nest.y+1e-6&&b.y>=nest.y&&covers(nest,b.x)&&
        (!first||nest.y<first.y))first=nest;
    for(const bank of this.stage.frostbiteSnowbanks){
      const p=bank.top;
      if(b.vy>=0&&fromY<=p.y+8&&b.y>=p.y&&covers(p,b.x)&&(!first||first.y>p.y))first=p;
    }
    return first;
  }
  exitZone(b) {
    // A large fighter can start its scripted nest flight beyond the blast line.
    if(b.nest)return null;
    const r=b.key?40*bodyScale(b):0,y=b.y+this.origin;
    const zone=blastZone(this,b.x,b.y,r);
    return this.data.base==='dock'&&y>=2956&&(!zone||zone==='BOTTOM')?'HARBOR':zone;
  }
  outside(b){return !!this.exitZone(b);}
  recovery(b) {
    // Prefer a reachable shelf over flying into the underside of the wide center deck.
    let best, cost=Infinity;
    for(const p of this.floors){
      const x=clamp(b.x,p.left+32,p.right-32);
      const value=abs(x-b.x)+abs(p.y-b.y)*.6+Math.max(0,b.y-p.y-380)*3;
      if(value<cost){best={x,y:p.y};cost=value;}
    }
    return best;
  }
  catchLedge(b,oldX=b.x) {
    const p=this.mainland(b.x),height=80*bodyScale(b);
    const top=b.y-height-p.y;
    if(!this.floors.includes(p)||top< -18||top>46||b.y<p.y+8||b.vy< -10||p.ground)return false;
    for(const side of [-1,1]){
      const edge=side<0?p.left:p.right,d=(b.x-edge)*side;
      if((oldX-edge)*side>=-2&&d>=-34*.35&&d<=34){
        b.x=edge+side*height*.18;b.y=p.y+height*.64;b.ledgeSide=side;b.edge=p;
        return true;
      }
    }
    return false;
  }
  movePlatforms(tick,birds){
    for(const p of this.moving){
      const [length,angle,period,offset]=p.swing;
      const phase=angle*Math.sin(TAU*(tick+offset)/period);
      const x=p.base+length*Math.sin(phase),y=p.rest+length*(Math.cos(phase)-1);
      const dx=x-p.left,dy=y-p.y;
      for(const b of birds){
        if(b.respawn||b.nest||b.nestFloor||!b.stocks)continue;
        const riding=covers(p,b.x)&&abs(b.y-p.y)<=12;
        if(b.floor===p||riding||b.edge===p&&b.ledge||
            b.hang&&this.stage.fx?.players[b.id]?.batHangPlatform?.ref===p){
          b.x+=dx;b.y+=dy;
        }
      }
      p.left=x;p.right=x+this.data.surfaces[p.surface][2];p.y=y;
    }
  }
  tick(game) {
    // Playback and headless matches skip the visible count. Carry riders
    // through the same platform path as a match that showed every frame.
    if(game.ticks===1&&this.moving.length){
      for(let t=this.stage.simTick+1;t<=this.stage.tickOffset;t++)this.movePlatforms(t,game.birds);
    }
    this.stage.before(game);
    this.movePlatforms(this.stage.simTick,game.birds);
    const boost=this.boost;
    if(!boost)return;
    if(boost.cool&&!--boost.cool){
      const start=this.starts[Math.floor(game.ticks/300)%2];
      boost.x=start.x;boost.y=start.y-54;
    }
    if(!boost.cool)for(const b of game.birds){
      if(b.respawn||b.nest||b.held||b.ledge||Math.hypot(b.x-boost.x,b.y-40-boost.y)>=71)continue;
      boost.cool=300;game.pickup(b,boost.id);
      if(boost.id===11)b.haste=195;
      else if(boost.id===16){b.buffs??={};b.buffs.Vine=480;}
      else{b.floor=null;b.double=b.canRise=true;b.flight=0;b.vy=-28;}
      game.emit('spawn',b);break;
    }
  }
  hurt(game,b,dmg,vy) {
    if(b.shock||b.invuln||b.guarding||b.nullRock&&world(game).players[b.id].nullRockInvincibilityTimer)return;
    if(b.flockGuard)dmg*=b.flockGuard;
    dmg=shellDamage(game,b,dmg);
    b.shock=52;b.stun=b.nullRock?0:18;dmg=applyDamage(game,b,dmg);b.flash=6;b.vy=vy;b.vx+=Math.sign(b.x||1)*4;b.floor=null;
    b.move=b.hopMove=null;b.jump=b.dash=b.hang=b.downed=b.tumble=b.meteor=0;
    game.emit('hit',b,{dealt:dmg,speed:13,dir:Math.sign(b.x)});
  }
}
