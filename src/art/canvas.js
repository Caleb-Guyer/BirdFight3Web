// Canvas equivalents of the JavaFX primitives used by the fighter artwork.
// Colors are stored unpremultiplied. deriveColor operates on HSB, as in FX.
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const unit=v=>clamp(v,0,1),palette=new Map();
export class Color{
  constructor(r,g,b,a=1){this.r=unit(r);this.g=unit(g);this.b=unit(b);this.a=unit(a);}
  static hsb(h,s,b,a=1){return Color.RED.deriveColor(h,s,b,a);}
  static gray(v,a){return new Color(v,v,v,a);}
  static rgb(r,g,b,a){return new Color(r/255,g/255,b/255,a);}
  static web(hex,a=1){
    let c=palette.get(hex);
    if(!c){
      const n=parseInt(hex.slice(1),16);
      c=Color.rgb(n>>16,(n>>8)&255,n&255);
      palette.set(hex,c);
    }
    return a===1?c:new Color(c.r,c.g,c.b,a);
  }
  deriveColor(shift,sat,brightness,alpha){
    const {r,g,b,a}=this;
    if(!shift&&sat===1&&brightness===1)return new Color(r,g,b,a*alpha);
    const max=Math.max(r,g,b),delta=max-Math.min(r,g,b);
    let h=0;
    if(delta)h=max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta;
    h=((h+shift/60)%6+6)%6;
    const v=unit((!max&&brightness>1?.05:max)*brightness);
    const s=max?unit(delta/max*sat):0;
    const channel=offset=>{
      const k=(offset+h)%6;
      return v*(1-s*Math.max(0,Math.min(k,4-k,1)));
    };
    return new Color(channel(5),channel(3),channel(1),a*alpha);
  }
  brighter(){return this.deriveColor(0,1,1/.7,1);}
  darker(){return this.deriveColor(0,1,.7,1);}
  interpolate(o,t){
    t=unit(t);
    return new Color(this.r+(o.r-this.r)*t,this.g+(o.g-this.g)*t,this.b+(o.b-this.b)*t,this.a+(o.a-this.a)*t);
  }
  toString(){
    return this.css??='rgba('+Math.round(this.r*255)+','+Math.round(this.g*255)+','+Math.round(this.b*255)+','+this.a+')';
  }
}
for(const [name,value] of Object.entries({
  GRAY:'808080',DARKRED:'8b0000',DEEPSKYBLUE:'00bfff',GOLDENROD:'daa520',GREENYELLOW:'adff2f',LIGHTGRAY:'d3d3d3',
  AQUA:'00ffff',BLACK:'000000',CRIMSON:'dc143c',CYAN:'00ffff',DARKGRAY:'a9a9a9',DEEPPINK:'ff1493',
  FORESTGREEN:'228b22',GOLD:'ffd700',HOTPINK:'ff69b4',LIME:'00ff00',LIMEGREEN:'32cd32',MAGENTA:'ff00ff',
  MEDIUMPURPLE:'9370db',ORANGE:'ffa500',ORANGERED:'ff4500',PINK:'ffc0cb',PURPLE:'800080',RED:'ff0000',
  SADDLEBROWN:'8b4513',WHITE:'ffffff',YELLOW:'ffff00'
}))Color[name]=Color.web('#'+value);
Color.TRANSPARENT=Color.gray(0,0);

export class Glow{constructor(level){this.level=level;}}
export class DropShadow{constructor(radius,color){this.radius=radius;this.color=color;}}
export class ColorAdjust{
  saturation=0;
  brightness=0;
  contrast=0;
  setSaturation(s){this.saturation=s;}
  setBrightness(b){this.brightness=b;}
  setContrast(c){this.contrast=c;}
  // Mockingbird summons can draw hundreds of paths per frame. Apply the
  // CSS color matrix to the solid paints instead of allocating a filtered
  // canvas layer for each path. Preserve the original coverage and alpha.
  paint(c){
    const y=.213*c.r+.715*c.g+.072*c.b;
    const channel=v=>(v+this.saturation*(v-y))*(1+this.brightness)*(1+this.contrast)-.5*this.contrast;
    return new Color(channel(c.r),channel(c.g),channel(c.b),c.a);
  }
}
export const Font={font:(family,weight,size)=>({size:size??weight,family})};

const rad=Math.PI/180;
export class Canvas{
  constructor(ctx,light=true){
    this.ctx=ctx;this.light=light;
    this.font={size:14};this.stack=[];this.glow=0;
    this.setLineCap('SQUARE');this.setLineJoin('MITER');
  }
  save(){this.ctx.save();this.stack.push(this.font,this.glow,this.adjust);}
  restore(){this.ctx.restore();this.adjust=this.stack.pop();this.glow=this.stack.pop();this.font=this.stack.pop();}
  translate(x,y){this.ctx.translate(x,y);}
  rotate(degrees){this.ctx.rotate(degrees*rad);}
  scale(x,y){this.ctx.scale(x,y);}
  setLineWidth(w){this.ctx.lineWidth=w;}
  setLineCap(cap){this.ctx.lineCap=cap.toLowerCase();}
  setLineJoin(join){this.ctx.lineJoin=join.toLowerCase();}
  setLineDashes(...dashes){this.ctx.setLineDash(dashes);}
  setGlobalAlpha(a){this.ctx.globalAlpha=unit(a);}
  setStroke(c){this.ctx.strokeStyle=(this.adjust?this.adjust.paint(c):c).toString();}
  setFill(c){this.ctx.fillStyle=(this.adjust?this.adjust.paint(c):c).toString();}
  setEffect(fx){
    const c=this.ctx;
    this.adjust=fx instanceof ColorAdjust?fx:null;
    this.glow=0;
    if(fx instanceof Glow&&this.light){
      this.glow=fx.level;
      c.shadowBlur=2+fx.level*5;
    }else if(fx instanceof DropShadow){
      c.shadowColor=fx.color.toString();c.shadowBlur=fx.radius;
    }else{
      c.shadowBlur=0;c.shadowColor='transparent';
    }
  }
  setFont(f){this.font=f;this.ctx.font='bold '+f.size+'px '+(f.family==='Consolas'?'monospace':'Barlow, sans-serif');}
  getFont(){return this.font;}
  setTextAlign(align){this.ctx.textAlign=align.toLowerCase();}
  fillText(text,x,y){this.ctx.fillText(text,x,y);}
  strokeText(text,x,y){this.ctx.strokeText(text,x,y);}
  drawImage(...args){this.ctx.drawImage(...args);}
  beginPath(){this.ctx.beginPath();}
  moveTo(x,y){this.ctx.moveTo(x,y);}
  lineTo(x,y){this.ctx.lineTo(x,y);}
  quadraticCurveTo(...args){this.ctx.quadraticCurveTo(...args);}
  bezierCurveTo(...args){this.ctx.bezierCurveTo(...args);}
  closePath(){this.ctx.closePath();}
  fill(){if(this.glow)this.ctx.shadowColor=this.ctx.fillStyle;this.ctx.fill();}
  stroke(){if(this.glow)this.ctx.shadowColor=this.ctx.strokeStyle;this.ctx.stroke();}
  strokeLine(x,y,u,v){this.beginPath();this.moveTo(x,y);this.lineTo(u,v);this.stroke();}
  fillRect(x,y,w,h){if(this.glow)this.ctx.shadowColor=this.ctx.fillStyle;this.ctx.fillRect(x,y,w,h);}
  strokeRect(x,y,w,h){this.ctx.strokeRect(x,y,w,h);}
  round(x,y,w,h,aw,ah){
    this.beginPath();
    const rx=Math.min(Math.abs(aw),w)/2,ry=Math.min(Math.abs(ah),h)/2;
    this.moveTo(x+rx,y);this.lineTo(x+w-rx,y);
    this.quadraticCurveTo(x+w,y,x+w,y+ry);this.lineTo(x+w,y+h-ry);
    this.quadraticCurveTo(x+w,y+h,x+w-rx,y+h);this.lineTo(x+rx,y+h);
    this.quadraticCurveTo(x,y+h,x,y+h-ry);this.lineTo(x,y+ry);
    this.quadraticCurveTo(x,y,x+rx,y);this.closePath();
  }
  fillRoundRect(...args){this.round(...args);this.fill();}
  strokeRoundRect(...args){this.round(...args);this.stroke();}
  polygon(xs,ys,n,closed){
    this.beginPath();this.moveTo(xs[0],ys[0]);
    for(let i=1;i<n;i++)this.lineTo(xs[i],ys[i]);
    if(closed)this.closePath();
  }
  fillPolygon(x,y,n){this.polygon(x,y,n,true);this.fill();}
  strokePolygon(x,y,n){this.polygon(x,y,n,true);this.stroke();}
  strokePolyline(x,y,n){this.polygon(x,y,n,false);this.stroke();}
  // JavaFX uses a bounding box, degrees and positive counterclockwise arcs.
  arc(x,y,w,h,start=0,length=360,kind='OPEN'){
    this.beginPath();
    if(w<=0||h<=0)return;
    const cx=x+w/2,cy=y+h/2;
    if(kind==='ROUND')this.moveTo(cx,cy);
    this.ctx.ellipse(cx,cy,w/2,h/2,0,-start*rad,-(start+length)*rad,length>0);
    if(kind!=='OPEN')this.closePath();
  }
  fillOval(...args){this.arc(...args);this.fill();}
  strokeOval(...args){this.arc(...args);this.stroke();}
  strokeArc(...args){this.arc(...args);this.stroke();}
  fillArc(...args){this.arc(...args);this.fill();}
}
