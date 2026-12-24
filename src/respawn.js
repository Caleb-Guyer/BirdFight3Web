import {bodyScale} from './hitboxes.js';
import {Color} from './art/canvas.js';
import {Particle} from './art/cues.js';

export const flightFrames=38,lockFrames=24;
const protectionFrames=120;

// Translate the desktop's top-left spawn coordinates to the midpoint of
// the feet, relative to the web arena origin. Worldseam spans both banks.
export function battlefieldPoint(g,s){
  const a=g.arena,stage=a.stage;
  if(a.island||a.key==='variant-rooftop-relay'){
    // Classic uses the short Beacon Crown deck, twelve units lower.
    const y=g.classic&&a.key==='main-beacon-crown'?2280:stage.battlefieldIslandY;
    return {x:stage.battlefieldIslandX+stage.battlefieldIslandW/2-3000,y:y-a.origin};
  }
  if(a.data.base==='dock')return {x:1760-3000,y:2400-140*s-a.origin};
  return {x:0,y:2100+80*s-a.origin};
}

export function stockPoint(g,b,zone){
  const a=g.arena,s=bodyScale(b);
  if(a.island||zone==='HARBOR')return battlefieldPoint(g,s);
  const bottom=zone==='BOTTOM';
  const left=bottom?1000+b.id*800:2000+b.id*600;
  return {x:left+40*s-3000,y:(bottom?2100:2000)+80*s-a.origin};
}

export function beginReturn(g,b,point){
  const s=bodyScale(b),x=point.x,y=point.y-140*s,limit=3000-40*s;
  let dx=(b.id%2?520:-520)*s;
  if(Math.abs(x+dx)>limit)dx=-dx;
  b.x=Math.max(-limit,Math.min(limit,x+dx));
  b.y=Math.max(60-g.arena.origin+80*s,y-340*s);
  b.nest={x,y,startX:b.x,startY:b.y,t:0};
  b.facing=x>=b.x?1:-1;b.floor=b.nestFloor=null;
  b.vx=b.vy=0;b.invuln=protectionFrames;
}

function landingBurst(g,b,s){
  const w=g.arena.stage.fx,count=w.scaledParticleBurstCount(26);
  for(let i=0;i<count;i++){
    const angle=Math.PI*(1+w.nextParticleRandom()),speed=1.2+3.6*w.nextParticleRandom();
    const x=b.x+3000+(w.nextParticleRandom()-.5)*56*s;
    const y=b.y+g.arena.origin+(w.nextParticleRandom()-.5)*10*s;
    const color=Color.web(i%3===0?'#FFF8E1':'#BCAAA4');
    w.particles.push(new Particle(x,y,Math.cos(angle)*speed,Math.sin(angle)*speed-.5,
      color.deriveColor(0,1,1,.72)));
  }
}

// Consume held input throughout the arc and lock, without queuing a move.
export function returnToNest(g,b,mask){
  const r=b.nest;
  if(!r)return false;
  const s=bodyScale(b),u=Math.min(1,r.t/flightFrames),k=(1-u)**3;
  b.x=r.x+(r.startX-r.x)*k;
  b.y=r.y+(r.startY-r.y)*k-Math.sin(u*Math.PI)*88*s;
  b.vx=b.vy=b.stun=0;b.last=mask;b.double=true;
  r.t++;
  if(g.legacyStocks){
    // Revisions 6 and 7 only used a nest for the Sudden Death intro.
    if(r.t>=flightFrames+lockFrames)b.nest=null;
    return true;
  }
  b.invuln=protectionFrames-r.t;
  if(r.t>=flightFrames){
    b.x=r.x;b.y=r.y;
    if(r.t===flightFrames)landingBurst(g,b,s);
  }
  return true;
}

// Each fighter gets a private, one-way platform. Never add it to shared
// stage geometry or let another fighter stand on it.
export function finishReturn(b){
  const r=b.nest;
  if(r.t===flightFrames+lockFrames){
    const s=bodyScale(b);
    b.floor=b.nestFloor={...r,left:r.x-90*s,right:r.x+90*s,h:28*s};
    b.nest=null;
  }
}

export function leaveNest(b){
  if(b.floor===b.nestFloor)b.floor=null;
  b.nestFloor=null;b.invuln=0;
}
