import {stagePhysics} from './stage-physics.js';
import {bodyScale} from './hitboxes.js';
import { normalBox } from './hitboxes.js';
import { stages } from './catalog.js';

export const battlefield='main-battlefield';
export const covers=(p,x)=>x>=p.left && x<=p.right;
const TAU=2*Math.PI;
const abs=Math.abs;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));

// Spawn on the principal fighting surface. Traversal courses use the middle
// section of their route, and split decks start the two players on opposite sides.
const starts={
  'main-city':[[2530,1440],[3210,1220]],'main-dock':[[2350,2260],[3250,2180]],
  'main-worldseam':[[2670,2080],[3330,2080]],'main-vibrant-jungle':[[2730,1870],[3470,1930]],
  'variant-rooftop-relay':[[2870,1580],[3410,1900]],
  'variant-skybreak-spires':[[2820,2080],[3180,2080]],
  'variant-carrion-throne':[[2820,940],[3180,940]]
};
export class Arena {
  constructor(key=battlefield){
    const stage=stages.find(s=>s.key===key);
    if(!stage)throw Error('Unknown stage '+key);
    this.data=stage;this.key=key;this.classic=key===battlefield;
    const floors=stage.surfaces.filter(([x,y,w,h])=>y>0 && h<2800 && w>0);
    const deck=floors.reduce((a,b)=>b[2]-Math.abs(b[0]+b[2]/2-3000)*.52>a[2]-Math.abs(a[0]+a[2]/2-3000)*.52?b:a);
    const mid=clamp(3000,deck[0]+deck[2]*.3,deck[0]+deck[2]*.7);
    const gap=Math.min(215,deck[2]*.112);
    const spawn=starts[key]||[[mid-gap,deck[1]],[mid+gap,deck[1]]];
    this.origin=spawn[0][1];
    this.floors=floors.map(([x,y,w,h,...swing])=>({left:x-3000,right:x+w-3000,y:y-this.origin,
      base:x-3000,rest:y-this.origin,h,swing:swing.length?swing:null}));
    const [index,island,left,right,x,y,w]=stagePhysics[key];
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
    this.starts=spawn.map(([x,y])=>{
      const floor=this.floors.find(p=>p.y===y-this.origin && covers(p,x-3000));
      if(!floor)throw Error('Missing spawn support '+key);
      return {x:Math.round((x-3000)*100)/100,y:floor.y,floor};
    });
    this.center=(this.starts[0].x+this.starts[1].x)*.5;
    this.thermals=['skycliffs','vibrant-jungle','cave','ashfall-cathedral'].includes(stage.base);
    this.vents=stage.vents.map(([x,y,w])=>({x:x-3000+w/2,y:y-this.origin,w}));
    this.nectar=stage.nectar.map(([x,y,speed])=>({x:x-3000,y:y-this.origin,speed,cool:0}));
    for(const [x,y,length] of stage.vines) {
      const p={left:x-3036,right:x-2964,y:y+length-this.origin,base:x-3036,rest:y+length-this.origin,
        h:26,swing:[length,.42,216,Math.round(x)%216],vine:true};
      this.floors.push(p);
    }
    this.moving=this.floors.filter(p=>p.swing);
    this.left=Math.max(-3000,Math.min(...this.floors.map(p=>p.left)));
    this.right=Math.min(3000,Math.max(...this.floors.map(p=>p.right)));
    this.bottom=Math.max(...this.floors.map(p=>p.y));
    this.top=Math.min(...this.floors.map(p=>p.y));
    this.ice=stage.base==='frostbite-fjord'||key==='variant-frozen-caldera';
    this.fields=[]; this.levers=[];this.hazards=[];
    const field=(kind,x,y,w,h,delay,period,warning,live)=>{
      this.fields.push({kind,x:x-3000,y:y-this.origin,w,h,delay,period,warning,live,phase:-1});
    };
    if(key==='main-signal-spire') [1060,1510,1930].forEach((y,i)=>field('shock',3000,y,4640,44,90+80*i,240,60,42));
    if(stage.base==='stormglass-refinery') [1350,3000,4555].forEach((x,i)=>{
      const offset=key==='variant-eye-of-the-supercell'?28:0;
      field('shock',x,(i===1?1330:1640)-offset,[1180,1680,1370][i],48,110+72*i,238,58,38);
    });
    if(key==='main-ashfall-cathedral'||key==='variant-ashfall-rebirth') [1580,3000,4420].forEach((x,i)=>{
      const h=i===1?830:700;
      field('fire',x,(key==='main-ashfall-cathedral'?(i===1?2012:2262):2100)-h/2,i===1?356:284,h,110+i*100,300,64,40);
    });
    if(key==='main-midnight-workshop')for(const x of [2050,3950])field('press',x,1300,290,1740,280,420,60,28);
    if(key==='variant-obsidian-foundry') [1500,3000,4500].forEach((x,i)=>
      field('press',x,this.origin-105,410,390,228-120*i,360,72,26));
    this.gust=0;this.magnet=0;
    this.magnets=stage.base==='carrion-exchange'&&key!=='variant-reclamation-core'?[-1550,0,1550]:[];
    if(key==='main-dock')this.levers.push({x:1250,y:1420-this.origin,cool:0});
    if(key==='main-prison')for(const x of [-1740,1740])this.levers.push({x,y:0,cool:0});
    this.plates=key==='main-resonance-hall'?[-1620,0,1620]:[];
    this.gates=key==='main-worldseam'?[-1550,1550]:[];
    const pickup={'main-city':[11,'NEON'],'main-skycliffs':[13,'THERMAL'],'main-vibrant-jungle':[16,'VINE']}[key];
    if(pickup)this.boost={id:pickup[0],name:pickup[1],cool:150};
    this.banks=key==='main-frostbite-fjord'?[
      {x:-1295,w:190,h:66,hp:42},{x:-5,w:250,h:76,hp:54},{x:1230,w:220,h:68,hp:48}
    ]:[];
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
    return first;
  }
  outside(b) {
    const r=b.key?40*bodyScale(b):0,y=b.y+this.origin;
    return b.x-r<this.bounds[0]-300||b.x-r>this.bounds[1]+300||
      y-2*r>3300||y-2*r< -320||this.data.base==='dock'&&y>=2956;
  }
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
    if(top< -18||top>46||b.y<p.y+8||b.vy< -10||p.ground)return false;
    for(const side of [-1,1]){
      const edge=side<0?p.left:p.right,d=(b.x-edge)*side;
      if((oldX-edge)*side>=-2&&d>=-34*.35&&d<=34){
        b.x=edge+side*height*.18;b.y=p.y+height*.64;b.ledgeSide=side;b.edge=p;
        return true;
      }
    }
    return false;
  }
  tick(game) {
    const hazards=game.rules?.hazards!==false;
    if(hazards&&this.key==='main-glasswind-causeway'){
      const phase=game.ticks%480;
      this.gust=(Math.floor(game.ticks/480)%2?-1:1)*(phase<300||phase>=440?0:phase<360?1:2);
    }
    if(hazards&&this.magnets.length){
      const phase=game.ticks%360;
      this.magnet=phase<218||phase>=326?0:phase<290?1:2;
    }
    for(const p of this.moving){
      const [length,angle,period,offset]=p.swing;
      const phase=angle*Math.sin(TAU*(game.ticks+offset)/period);
      const dx=p.base+length*Math.sin(phase)-p.left,dy=p.rest+length*(Math.cos(phase)-1)-p.y;
      p.left+=dx;p.right+=dx;p.y+=dy;
      for(const b of game.birds)if(b.floor===p){b.x+=dx;b.y+=dy;}
    }
    for(const n of [...this.nectar,...this.levers])if(n.cool)n.cool--;
    if(this.boost&&this.boost.cool&&!--this.boost.cool){
      const start=this.starts[Math.floor(game.ticks/300)%2];
      this.boost.x=start.x;this.boost.y=start.y-54;
    }
    if(hazards)for(const f of this.fields){
      const dt=game.ticks-f.delay;
      f.phase=dt<0?-1:dt%f.period;
    }
    for(const h of this.hazards){
      h.life--;h.x+=h.vx;h.y+=h.vy;
    }
    this.hazards=this.hazards.filter(h=>h.life>0);
    for(const b of game.birds){
      if(b.respawn||b.held||b.ledge)continue;
      const o=game.target(b);
      for(const k of ['wind','portal','shock','haste','plateWait'])if(b[k])b[k]--;
      const boost=this.boost;
      if(boost&&!boost.cool&&Math.hypot(b.x-boost.x,b.y-40-boost.y)<71){
        boost.cool=300;game.pickup(b,boost.id);
        if(boost.id===11)b.haste=195;
        else{
          b.floor=null;b.double=b.canRise=true;b.flight=0;
          b.vy=boost.id===13?-28:-17;
          if(boost.id===16)b.vx=b.facing*14;
        }
        game.emit('spawn',b);
      }
      for(const n of this.nectar)if(!n.cool && Math.hypot(b.x-n.x,b.y-40-n.y)<64) {
        n.cool=370;game.pickup(b);
        if(n.speed)b.haste=195;
        else {b.flight=0;b.canRise=b.double=true;b.percent=Math.max(0,b.percent-10);}
        game.emit('spawn',b);
      }
      if(!hazards)continue;
      if(this.gates.length && !b.portal && ((abs(b.x)-1550)/125)**2+((b.y+80)/210)**2<=1) {
        b.x=-Math.sign(b.x)*1385;b.y=clamp(b.y,-227,67);b.portal=42;b.floor=null;
        game.emit('lift',b);
      }
      if(this.key==='main-silent-amphitheater' && b.stun && (b.x/570)**2+((b.y+330)/390)**2<=1){
        b.vx*=.987;if(b.vy<0)b.vy*=.994;
      }
      if(abs(this.gust)===2 && b.y<=110) {
        const exposure=b.floor?.36:.84+.3*clamp((40-b.y)/900,0,1);
        b.vx=clamp(b.vx+this.gust*.07*exposure,-15.5,15.5);
      }
      if(this.magnet===2 && b.y<=120){
        for(const x of this.magnets)if(abs(x-b.x)<=700){
          b.vx=clamp(b.vx+clamp((x-b.x)*.0028,-1.55,1.55),-18,18);
          b.vy=Math.max(-16,b.vy-.08);
          if(!b.plateWait && abs(x-b.x)<125){
            b.stun=Math.max(5,b.stun);b.plateWait=24;
          }
        }
      }
      if(this.key==='variant-peregrine-run' && !b.floor){
        const y=b.y-40+this.origin,x=b.x+3000;
        const lane=(y>=1580&&((x>=900&&x<=2140)||(x>=3780&&x<=5200)))||
          (y>=950&&y<=1640&&abs(b.x)<=1200);
        const dir=Number(!!(b.last&2))-Number(!!(b.last&1));
        if(lane&&dir&&dir*b.vx>=0)b.vx=clamp(b.vx+dir*.26,-17.5,17.5);
      }
      if(this.key==='main-midnight-workshop' && b.floor && abs(b.y)<3 && abs(b.x)>120)b.x-=Math.sign(b.x)*1.15;
      if(this.plates.length && b.floor && b.y===0 && !b.plateWait && this.plates.some(x=>abs(x-b.x)<=155)){
        b.plate=(b.plate||0)+1;
        if(b.plate>=38){b.plate=0;b.plateWait=110;b.vy=-13.6;b.floor=null;b.double=true; game.emit('lift',b);}
      }else b.plate=0;
      for(const f of this.fields)if(f.phase>=f.warning && f.phase<f.warning+f.live &&
        abs(b.x-f.x)<f.w/2+23 && abs(b.y-40-f.y)<f.h/2+30){
        const damage=this.key==='variant-obsidian-foundry'||this.data.base==='stormglass-refinery'?8:9;
        if(f.kind==='fire'&&this.data.base==='ashfall-cathedral'&&!b.shock&&!b.invuln&&!b.guarding)b.geyser=true;
        this.hurt(game,b,damage,f.kind==='fire'?-24:f.kind==='press'?-8:-11);
      }
      for(const bank of this.banks)if(bank.hp>0 && b.y>=-bank.h && b.y<72){
        const dx=bank.x-b.x, edge=bank.w/2+32;
        if(b.move?.type==='attack'&&b.move.t===b.move.startup){
          const box=normalBox(b);
          if(abs(bank.x-box.x)<bank.w/2+box.w&&abs(bank.h/2+box.y)<bank.h/2+box.h)
            bank.hp-=b.profile.power*2;
        }
        if(abs(dx)<edge){
          if(b.stun||['rush','slide','drive'].includes(b.move?.type))bank.hp=0;
          else if(bank.hp>0){b.x=bank.x-edge*(Math.sign(dx)||1);b.vx=0;}
        }
        if(bank.hp<=0)game.emit('ice',b,'',bank.x,-32);
      }
      for(const lever of this.levers)if(!lever.cool && abs(b.x-lever.x)<96 && abs(b.y-lever.y)<88 && (b.last&32)){
        lever.cool=720;
        if(this.key==='main-dock')this.hazards.push({x:o.x,y:o.y-720,life:78,vx:0,vy:10,owner:b.id});
        else for(let i=0;i<4;i++)this.hazards.push({x:lever.x+Math.sign(lever.x)*155*i,y:-42,life:425,vx:-Math.sign(lever.x)*11,vy:0,owner:b.id});
        game.emit('dash',b);
      }
      for(const h of this.hazards)if(h.owner!==b.id&&(!game.canHit||game.canHit(game.birds[h.owner],b))&&abs(h.x-b.x)<80&&abs(h.y-b.y+40)<84) this.hurt(game,b,h.vy?20:8,-17);
    }
  }
  hurt(game,b,dmg,vy) {
    if(b.shock||b.invuln||b.guarding)return;
    if(b.flockGuard)dmg*=b.flockGuard;
    b.shock=52;b.stun=18;b.percent+=dmg;b.flash=6;b.vy=vy;b.vx+=Math.sign(b.x||1)*4;b.floor=null;
    b.move=b.hopMove=null;b.jump=b.dash=b.hang=b.downed=b.tumble=b.meteor=0;
    game.emit('hit',b,{dealt:dmg,speed:13,dir:Math.sign(b.x)});
  }
}
