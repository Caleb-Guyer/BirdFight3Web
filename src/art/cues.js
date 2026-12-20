import {Color} from './canvas.js';

export class Particle{
  constructor(x,y,vx,vy,color){
    this.x=x;this.y=y;this.vx=vx;this.vy=vy;
    this.color=color||Color.WHITE;this.life=60;
  }
}
// Visual timers expire on the simulation clock. Recording a cue returns the
// original operand unchanged, leaving the combat timer and state hash alone.
const poses=new WeakMap();
export function poseFrames(actor,frames,how='max'){
  const t=actor.game.match.ticks,until=t+frames;
  const old=poses.get(actor)||0;
  poses.set(actor,how==='max'?Math.max(until,old):how==='min'?Math.min(until,old):until);
  return frames;
}
export function remaining(actor,t){return Math.max(0,(poses.get(actor)||0)-t);}
