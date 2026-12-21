import {Canvas,ColorAdjust} from '../art/canvas.js';
import {LinearGradient} from '../stages/paint.js';

export const mod=(a,b)=>((a%b)+b)%b;
export class MotionOffset{
  constructor(x,y){this.x=x;this.y=y;}
}
export const silhouette=Object.assign(new ColorAdjust(),{saturation:-1,brightness:-.88,contrast:.18});
export const Font={font:(family,weight,size)=>({family,weight,size:size??weight})};

// JavaFX proportional gradients are relative to the next shape's bounds.
// Keep their coordinates in the original 1920 × 1080 drawing space.
export class FilmCanvas extends Canvas{
  getGraphicsContext2D(){return this;}
  getWidth(){return 1920;}
  getHeight(){return 1080;}
  clearRect(...args){this.ctx.clearRect(...args);}
  rect(...args){this.ctx.rect(...args);}
  clip(){this.ctx.clip();}
  strokeRect(...args){this.ctx.strokeRect(...args);}
  save(){super.save();this.stack.push(this.fillBounds,this.strokeBounds);}
  restore(){this.strokeBounds=this.stack.pop();this.fillBounds=this.stack.pop();super.restore();}
  setFill(paint){
    this.fillBounds=paint.relative?paint:null;
    if(paint instanceof LinearGradient){
      if(!paint.relative)this.ctx.fillStyle=paint.resolve(this.ctx);
    }else super.setFill(paint);
  }
  setStroke(paint){
    this.strokeBounds=paint.relative?paint:null;
    if(paint instanceof LinearGradient){
      if(!paint.relative)this.ctx.strokeStyle=paint.resolve(this.ctx);
    }else super.setStroke(paint);
  }
  fillRect(x,y,w,h){
    if(this.fillBounds)this.ctx.fillStyle=this.fillBounds.resolve(this.ctx,x,y,w,h);
    super.fillRect(x,y,w,h);
  }
  fillRoundRect(x,y,w,h,...r){
    if(this.fillBounds)this.ctx.fillStyle=this.fillBounds.resolve(this.ctx,x,y,w,h);
    super.fillRoundRect(x,y,w,h,...r);
  }
  polygon(xs,ys,n,closed){
    if(this.fillBounds||this.strokeBounds){
      const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
      if(this.fillBounds)this.ctx.fillStyle=this.fillBounds.resolve(this.ctx,x,y,w,h);
      if(this.strokeBounds)this.ctx.strokeStyle=this.strokeBounds.resolve(this.ctx,x,y,w,h);
    }
    super.polygon(xs,ys,n,closed);
  }
  setFont(f){
    this.font=f;
    const face=f.family==='Georgia'?'Georgia, serif':f.family==='Consolas'?'Consolas, monospace':
      f.family==='Arial Black'?'"Arial Black", Barlow, sans-serif':'Arial, sans-serif';
    const weight=f.weight==='NORMAL'?400:f.family==='Arial Black'?900:f.weight==='SEMI_BOLD'?600:700;
    this.ctx.font=weight+' '+f.size+'px '+face;
  }
  fillText(text,x,y){
    // Keep long titles, reward lines and the credits inside the film frame
    // even when the OS substitutes a wider font.
    const width=this.font.family==='Georgia'&&x===1035?680:
      x===108&&y===164?510:this.ctx.textAlign==='center'?1860:this.ctx.textAlign==='right'?x:1920-x;
    this.ctx.fillText(text,x,y,Math.max(1,width));
  }
}

export class Projection{
  constructor(canvas,game){
    this.canvas=canvas;this.game=game;this.rows=new Map();
  }
  elapsedSeconds(){return this.elapsed;}
  usesRecordedVultureSilhouette(line){return /^\s*Recorded voice:/i.test(line?.text);}
  // A browser may substitute a wider serif than the desktop. Keep the
  // title above NARRATOR and the last line above the page number. Only
  // compress lines if natural wrapping would run off the printed page.
  layoutBook(){
    const {PROSE_FONT}=this.constructor;
    for(const page of this.activeBook.pages){
      this.rows.set(page.title,[page.title]);
      let width=680,paragraphs;
      do{
        paragraphs=page.paragraphs.map(text=>this.measure(text,PROSE_FONT,width));
        width*=1.06;
      }while(paragraphs.flat().length*34+(paragraphs.length-1)*20>500);
      page.paragraphs.forEach((text,i)=>this.rows.set(text,paragraphs[i]));
    }
  }
  wrap(text,font,maxWidth){
    if(!this.rows.has(text))this.rows.set(text,this.measure(text,font,maxWidth));
    return this.rows.get(text);
  }
  measure(text,font,maxWidth){
    const g=this.canvas,ctx=g.ctx;
    g.save();g.setFont(font);
    const lines=[];let line='';
    for(const word of text.split(/\s+/)){
      const candidate=line?line+' '+word:word;
      if(line&&ctx.measureText(candidate).width>maxWidth){lines.push(line);line=word;}
      else line=candidate;
    }
    if(line)lines.push(line);
    g.restore();return lines;
  }
  drawWrappedText(g,text,x,y,width,height){
    for(const line of this.wrap(text,g.getFont(),width)){
      g.fillText(line,x,y);y+=height;
    }
  }
}
