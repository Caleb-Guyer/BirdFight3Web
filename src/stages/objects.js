export function shuffle(items,random){
  for(let i=items.length;i>1;i--){
    const j=random.nextInt(i);
    [items[i-1],items[j]]=[items[j],items[i-1]];
  }
}

export class PrisonerRush{
  constructor(x,y,direction,ownerPlayerIndex,variant,delayFrames,capacity){
    Object.assign(this,{x,y,direction,ownerPlayerIndex,variant,delayFrames});
    this.lifeFrames=390;this.hitPlayers=Array(capacity).fill(false);
  }
  active(){return this.delayFrames<=0;}
}

export class DockShipBomb{
  constructor(x,y,vx,vy,targetX,targetY,ownerPlayerIndex,targetPlayerIndex,fuse){
    Object.assign(this,{x,y,vx,vy,targetX,targetY,ownerPlayerIndex,targetPlayerIndex,fuse});
    this.launchDelayFrames=this.cannonFlashFrames=this.explosionFrames=0;
    this.fired=this.exploded=false;
  }
}

export class Snowbank{
  constructor(x,y,w,h,health){
    Object.assign(this,{x,y,w,h,health,maxHealth:health,damageFlash:0});
  }
  centerX(){return this.x+this.w*.5;}
  centerY(){return this.y+this.h*.5;}
}

export class Vine{
  constructor(baseX,baseY,length,angle,angularVelocity,ownerPlayerIndex=-1){
    Object.assign(this,{baseX,baseY,length,angle,angularVelocity,ownerPlayerIndex});
    this.temporary=ownerPlayerIndex>=0;this.detaching=false;
    this.platformW=72;this.platformH=26;
    this.updatePlatformPosition();
  }
  gripX(){return this.baseX+this.length*Math.sin(this.angle);}
  gripY(){return this.baseY+this.length*Math.cos(this.angle);}
  tipVelocityX(){return this.length*Math.cos(this.angle)*this.angularVelocity;}
  tipVelocityY(){return -this.length*Math.sin(this.angle)*this.angularVelocity;}
  tipSpeed(){return Math.abs(this.length*this.angularVelocity);}
  updatePlatformPosition(){
    this.platformX=this.gripX()-this.platformW/2;
    this.platformY=this.gripY()-this.platformH/2;
  }
  startDetaching(){
    if(this.detaching)return;
    this.detaching=true;
    this.detachedVX=this.tipVelocityX()*.26;
    this.detachedVY=this.tipVelocityY()*.18-1.8;
    this.angularVelocity+=Math.abs(this.angle)<.08?.018:Math.sign(this.angle)*.014;
  }
  updateDetaching(){
    this.baseX+=this.detachedVX;this.baseY+=this.detachedVY;
    this.detachedVY+=.55;this.detachedVX*=.988;
    this.angularVelocity*=.994;this.angle+=this.angularVelocity;
    this.updatePlatformPosition();
  }
  isFullyDetachedOffscreen(){
    return Math.max(this.baseY,this.gripY())>3220||Math.max(this.baseX,this.gripX())< -420||Math.min(this.baseX,this.gripX())>6420;
  }
}
