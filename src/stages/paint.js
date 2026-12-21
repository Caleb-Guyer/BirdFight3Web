import {Canvas,Color,clamp} from '../art/canvas.js';

export const by=score=>(a,b)=>score(a)-score(b);
export function minimum(values,score=v=>v){
  return values.reduce((best,v)=>best===undefined||score(v)<score(best)?v:best,undefined);
}
export function hashCode(text){
  let h=0;
  for(let i=0;i<text.length;i++)h=(Math.imul(h,31)+text.charCodeAt(i))|0;
  return h;
}
const bits=new DataView(new ArrayBuffer(8));
export function doubleBits(value){
  bits.setFloat64(0,value);
  return bits.getBigUint64(0);
}
// java.util.Random for the desktop's fixed tree shapes, constellations,
// surface details and weather. Physics uses its own independent instance.
export class SceneryRandom{
  constructor(seed=0){this.setSeed(seed);}
  setSeed(seed){
    const n=BigInt(seed)^0x5deece66dn;
    this.lo=Number(n&0xffffffn);
    this.hi=Number(n>>24n&0xffffffn);
  }
  next(count){
    // Two 24-bit limbs preserve all 48 state bits without per-point BigInts.
    const v=this.lo*0xece66d+11;
    this.hi=(this.hi*0xece66d+this.lo*0x5de+Math.floor(v/16777216))&0xffffff;
    this.lo=v&0xffffff;
    return Math.floor((this.hi*16777216+this.lo)/2**(48-count));
  }
  nextDouble(){return (this.next(26)*134217728+this.next(27))/9007199254740992;}
  nextBoolean(){return this.next(1)!==0;}
  nextInt(n){
    if((n&(n-1))===0)return Math.floor(n*this.next(31)/2147483648);
    let v;
    do{v=this.next(31);}while(v-v%n+n-1>=2147483648);
    return v%n;
  }
}

export class Stop{
  constructor(offset,color){this.offset=offset;this.color=color;}
}
export class LinearGradient{
  constructor(x,y,u,v,relative,cycle,...stops){
    Object.assign(this,{x,y,u,v,relative,stops});
  }
  color(gradient){
    for(const s of this.stops)gradient.addColorStop(s.offset,s.color.toString());
    return gradient;
  }
  resolve(ctx,x,y,w,h){
    if(!this.relative){x=y=0;w=h=1;}
    return this.color(ctx.createLinearGradient(x+w*this.x,y+h*this.y,x+w*this.u,y+h*this.v));
  }
}
export class RadialGradient extends LinearGradient{
  constructor(angle,distance,x,y,r,relative,cycle,...stops){
    super(x,y,0,0,relative,cycle,...stops);
    Object.assign(this,{angle:angle*Math.PI/180,distance,r});
  }
  resolve(ctx,x,y,w,h){
    if(!this.relative){x=y=0;w=h=1;}
    const cx=x+w*this.x,cy=y+h*this.y,r=this.r*Math.min(w,h);
    return this.color(ctx.createRadialGradient(cx+Math.cos(this.angle)*r*this.distance,cy+Math.sin(this.angle)*r*this.distance,0,cx,cy,r));
  }
}

const segment=(start,end)=>({start,end});
function city(platforms,ground,relay){
  const decks=platforms.filter(p=>p.x>=0&&p.x<6000&&p.y<ground-2&&p.w>=150).sort((a,b)=>b.y-a.y);
  const roofs=decks.filter(p=>p.w>=650),bottom=relay?3000:ground;
  const facades=[],balconyBraces=[];
  function body(roof,base){
    const y=roof.y+roof.h,inset=clamp(roof.w*.045,8,28),x=roof.x+inset,width=Math.max(44,roof.w-2*inset);
    if(base>y+8)facades.push({roof,bounds:{x,y,width,height:base-y,right:x+width,bottom:base}});
  }
  for(const r of roofs)body(r,bottom);
  for(const p of decks)if(p.w<650){
    const roof=minimum(roofs.filter(r=>Math.min(p.x+p.w,r.x+r.w)-Math.max(p.x,r.x)>=70),r=>Math.abs(r.y-p.y));
    if(!roof)continue;
    if(p.y<roof.y){body(p,relay?bottom:roof.y);continue;}
    const f=facades.find(b=>b.roof===roof)?.bounds;
    if(!f)continue;
    const inside=p.x>=roof.x-1&&p.x+p.w<=roof.x+roof.w+1,y=p.y+p.h;
    const segments=[];
    const brace=(x,u,h)=>segments.push(segment({x,y},{x:clamp(u,f.x,f.right),y:clamp(y+h,f.y,f.bottom)}));
    if(inside){
      brace(p.x+48,p.x+82,108);
      brace(p.x+p.w-48,p.x+p.w-82,108);
    }else if(p.x<roof.x)brace(p.x+34,f.x,112);
    else brace(p.x+p.w-34,f.right,112);
    balconyBraces.push({balcony:p,segments,integratedIntoFacade:inside});
  }
  return {facades,balconyBraces};
}
export const CityBuildingGeometry={create:city,createRooftopRelay:(ps,y)=>city(ps,y,true)};

function bridge(deck){
  const arc=(x,y,u,v,x1,y1,n)=>Array.from({length:n+1},(_,i)=>{
    const t=i/n,a=1-t;
    return {x:a*a*x+2*t*a*u+t*t*x1,y:a*a*y+2*t*a*v+t*t*y1};
  });
  const outer=arc(240,1430,650,1165,1140,410,12),main=arc(1140,410,1950,1035,3000,1035,16);
  const reflect=points=>points.map(({x,y})=>({x:6000-x,y})).reverse();
  const cableSpans=[outer,main,reflect(main),reflect(outer)],hangers=[],lowerTruss=[];
  for(const span of cableSpans){
    const step=span.length===13?3:2;
    for(let i=step;i<span.length-1;i+=step){
      const point=span[i];
      if(point.x>=560&&point.x<=5440)hangers.push(segment(point,{x:point.x,y:deck}));
    }
  }
  for(let i=0;i<=16;i++){
    const x=690+i*4620/16,y=deck+70,next=x+4620/16;
    lowerTruss.push(segment({x,y},{x,y:y+205}));
    if(i<16)for(const y1 of [y,y+205])for(const y2 of [y,y+205])
      lowerTruss.push(segment({x,y:y1},{x:next,y:y2}));
  }
  return {cableSpans,hangers,lowerTruss,allowedOpenEndpoints:[outer[0],cableSpans[3].at(-1)]};
}
export const GlasswindCausewayGeometry={
  MIRROR_AXIS_X:3000,LEFT_TOWER_X:1140,RIGHT_TOWER_X:4860,TOWER_CABLE_Y:410,
  LEFT_DECK_X:560,RIGHT_DECK_X:5440,create:bridge
};

// JavaFX proportional gradients are resolved against the next shape. Avoid
// rasterizing scenery outside the camera, while still consuming its seeds.
export class StageCanvas extends Canvas{
  constructor(ctx,light,bounds){
    super(ctx,light);
    this.bounds=bounds;this.states=[];this.transformed=false;
    this.paint=Color.BLACK;this.ink=Color.BLACK;
  }
  save(){super.save();this.states.push(this.transformed,this.paint,this.ink);}
  restore(){super.restore();this.ink=this.states.pop();this.paint=this.states.pop();this.transformed=this.states.pop();}
  translate(x,y){this.transformed=true;super.translate(x,y);}
  rotate(a){this.transformed=true;super.rotate(a);}
  scale(x,y){this.transformed=true;super.scale(x,y);}
  setFill(c){this.paint=c;}
  setStroke(c){this.ink=c;}
  show(x,y,w,h){
    if(this.transformed)return true;
    const b=this.bounds;
    return x+w>=b.left&&y+h>=b.top&&x<=b.right&&y<=b.bottom;
  }
  brush(x=0,y=0,w=6000,h=3000){
    const c=this.paint;
    this.ctx.fillStyle=c instanceof LinearGradient?c.resolve(this.ctx,x,y,w,h):c.toString();
  }
  pen(){this.ctx.strokeStyle=this.ink.toString();}
  stroke(){this.pen();super.stroke();}
  fill(){this.brush();super.fill();}
  fillText(...args){this.brush();super.fillText(...args);}
  strokeText(...args){this.pen();super.strokeText(...args);}
  strokeLine(x,y,u,v){
    if(this.show(Math.min(x,u),Math.min(y,v),Math.abs(u-x),Math.abs(v-y)))super.strokeLine(x,y,u,v);
  }
  fillRect(x,y,w,h){
    if(!this.show(x,y,w,h))return;
    this.brush(x,y,w,h);super.fillRect(x,y,w,h);
  }
  strokeRect(x,y,w,h){if(this.show(x,y,w,h)){this.pen();this.ctx.strokeRect(x,y,w,h);}}
  fillRoundRect(x,y,w,h,a,b){
    if(!this.show(x,y,w,h))return;
    this.brush(x,y,w,h);this.round(x,y,w,h,a,b);super.fill();
  }
  strokeRoundRect(x,y,w,h,a,b){if(this.show(x,y,w,h))super.strokeRoundRect(x,y,w,h,a,b);}
  fillOval(x,y,w,h){
    if(!this.show(x,y,w,h))return;
    this.brush(x,y,w,h);this.arc(x,y,w,h);super.fill();
  }
  strokeOval(x,y,w,h){if(this.show(x,y,w,h))super.strokeOval(x,y,w,h);}
  fillPolygon(xs,ys,n){
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
    if(!this.show(x,y,w,h))return;
    this.brush(x,y,w,h);this.polygon(xs,ys,n,true);super.fill();
  }
}
