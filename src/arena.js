import { stages } from './catalog.js';

export const battlefield='main-battlefield';
export const covers=(p,x)=>x>=p.left-20 && x<=p.right+20;
const TAU=2*Math.PI;
const abs=Math.abs;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const center=p=>(p.left+p.right)/2;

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
    this.starts=spawn.map(([x,y])=>{
      const floor=this.floors.find(p=>p.y===y-this.origin && covers(p,x-3000));
      if(!floor)throw Error('Missing spawn support '+key);
      return {x:Math.round((x-3000)*100)/100,y:floor.y,floor};
    });
    this.center=(this.starts[0].x+this.starts[1].x)*.5;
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
    if(stage.base==='stormglass-refinery') [1350,3000,4555].forEach((x,i)=>field('shock',x,i===1?1330:1640,[1180,1680,1370][i],48,110+72*i,238,58,38));
    if(key==='main-ashfall-cathedral'||key==='variant-ashfall-rebirth') [1580,3000,4420].forEach((x,i)=>{
      const h=i===1?830:700;
      field('fire',x,(key==='main-ashfall-cathedral'?(i===1?2012:2262):2100)-h/2,i===1?356:284,h,110+i*100,300,64,40);
    });
    if(key==='main-midnight-workshop'||key==='variant-obsidian-foundry'){
      const obs=key==='variant-obsidian-foundry';
      (obs?[1500,3000,4500]:[2050,3950]).forEach((x,i)=>field('press',x,1880,220,480,100+i*92,282,58,27));
    }
    if(key==='main-dock')this.levers.push({x:1250,y:1420-this.origin,cool:0});
    if(key==='main-prison')for(const x of [-1740,1740])this.levers.push({x,y:0,cool:0});
    this.plates=key==='main-resonance-hall'?[-1300,0,1300]:[];
    this.gates=key==='main-worldseam'?[-1550,1550]:[];
    this.banks=key==='main-frostbite-fjord'?[-1220,1220].map(x=>({x,hp:38})): [];
  }
  surface(x,y,skip=null) {
    let best=null;
    for(const p of this.floors)if(p!==skip && covers(p,x) && p.y>=y-.01 && (!best||best.y>p.y))best=p;
    return best;
  }
  outside(b) {
    const margin=this.classic?440:345;
    return b.x<this.left-margin||b.x>this.right+margin||b.y>this.bottom+510||b.y<Math.min(-1430,this.top-530);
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
  catchLedge(b) {
    for(const p of this.floors) {
      if(b.y<p.y || b.y>p.y+89 || p.swing)continue;
      for(const side of [-1,1]){
        const edge=side<0?p.left:p.right;
        if((b.x-edge)*side>19 && (b.x-edge)*side<61 && !this.surface(b.x,p.y)) {
          b.x=edge+side*35;b.y=p.y+58;b.ledgeSide=side;
          return true;
        }
      }
    }
    return false;
  }
  tick(game) {
    for(const p of this.moving){
      const [length,angle,period,offset]=p.swing;
      const phase=angle*Math.sin(TAU*(game.ticks+offset)/period);
      const dx=p.base+length*Math.sin(phase)-p.left,dy=p.rest+length*(Math.cos(phase)-1)-p.y;
      p.left+=dx;p.right+=dx;p.y+=dy;
      for(const b of game.birds)if(b.floor===p){b.x+=dx;b.y+=dy;}
    }
    for(const n of [...this.nectar,...this.levers])if(n.cool)n.cool--;
    for(const f of this.fields){
      const dt=game.ticks-f.delay;
      f.phase=dt<0?-1:dt%f.period;
    }
    for(const h of this.hazards){
      h.life--;h.x+=h.vx;h.y+=h.vy;
    }
    this.hazards=this.hazards.filter(h=>h.life>0);
    for(const b of game.birds){
      if(b.respawn||b.held||b.ledge)continue;
      const o=game.birds[1-b.id];
      for(const k of ['wind','portal','shock','haste','plateWait'])if(b[k])b[k]--;
      for(const v of this.vents)if(abs(b.x-v.x)<v.w/2 && abs(b.y-v.y)<85 && !b.wind && b.vy<-1) {
        b.wind=62;b.vy=Math.min(b.vy,-27);b.double=true;b.canRise=true;game.emit('lift',b);
      }
      for(const n of this.nectar)if(!n.cool && Math.hypot(b.x-n.x,b.y-40-n.y)<64) {
        n.cool=370;
        if(n.speed)b.haste=195;
        else {b.flight=0;b.canRise=b.double=true;b.percent=Math.max(0,b.percent-10);}
        game.emit('spawn',b);
      }
      if(this.gates.length && !b.portal && abs(abs(b.x)-1550)<125 && abs(b.y-40+120)<210) {
        b.x=-b.x;b.portal=48; b.floor=null;
        game.emit('lift',b);
      }
      if(this.key==='main-silent-amphitheater' && b.stun && abs(b.x)<420)b.vx*=.965;
      if(this.key==='main-midnight-workshop' && b.floor && abs(b.y)<3 && abs(b.x)>120)b.x-=Math.sign(b.x)*1.15;
      if(this.plates.length && b.floor && b.y===0 && !b.plateWait && this.plates.some(x=>abs(x-b.x)<105)){
        b.plate=(b.plate||0)+1;
        if(b.plate>=42){b.plate=0;b.plateWait=110;b.vy=-31;b.floor=null;b.double=true; game.emit('lift',b);}
      }else b.plate=0;
      for(const f of this.fields)if(f.phase>=f.warning && f.phase<f.warning+f.live &&
        abs(b.x-f.x)<f.w/2+23 && abs(b.y-40-f.y)<f.h/2+30){
        this.hurt(game,b,f.kind==='press'?14:9,f.kind==='fire'?-24:-15);
      }
      for(const bank of this.banks)if(bank.hp>0&&abs(b.x-bank.x)<85&&b.y>-80){
        if(b.stun || b.move?.type==='rush' || b.move?.type==='slide' || b.move?.type==='drive')bank.hp=0;
        else if(b.move?.type==='attack')bank.hp-=9;
        if(bank.hp<=0)game.emit('ice',b);
        else b.x=bank.x+85*(Math.sign(b.x-bank.x)||1);
      }
      for(const lever of this.levers)if(!lever.cool && abs(b.x-lever.x)<96 && abs(b.y-lever.y)<88 && (b.last&32)){
        lever.cool=720;
        if(this.key==='main-dock')this.hazards.push({x:o.x,y:o.y-720,life:78,vx:0,vy:10,owner:b.id});
        else for(let i=0;i<4;i++)this.hazards.push({x:lever.x+Math.sign(lever.x)*155*i,y:-42,life:425,vx:-Math.sign(lever.x)*11,vy:0,owner:b.id});
        game.emit('dash',b);
      }
      for(const h of this.hazards)if(h.owner!==b.id&&abs(h.x-b.x)<80&&abs(h.y-b.y+40)<84) this.hurt(game,b,h.vy?20:8,-17);
    }
  }
  hurt(game,b,dmg,vy) {
    if(b.shock||b.invuln||b.guarding)return;
    b.shock=52;b.stun=18;b.percent+=dmg;b.flash=6;b.vy=vy;b.vx+=Math.sign(b.x||1)*4;b.floor=null;
    b.move=null; b.jump=b.dash=0;
    game.emit('hit',b,{dealt:dmg,speed:13,dir:Math.sign(b.x)});
  }
}
