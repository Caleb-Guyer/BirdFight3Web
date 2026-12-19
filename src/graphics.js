import { clamp } from './match.js';
const ink='#0a1226', gold='#ffde42', white='#fffdf2', hot=['#ff5040','#389cff'];
const tau=Math.PI*2;
function poly(c,fill,coords) {
  c.beginPath();c.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
  c.closePath(); c.fillStyle=fill; c.fill();
}
function circle(c,color,x,y,r,ry=r) {
  c.beginPath(); c.ellipse(x,y,r,ry,0,0,tau); c.fillStyle=color;c.fill();
}
function gradient(g,...colors) {
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function fit(canvas) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const ratio=Math.min(2,devicePixelRatio||1,2560/Math.max(w,h));
  canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
  const c=canvas.getContext('2d',{alpha:false});
  c.setTransform(ratio,0,0,ratio,0,0);
  return {c,w,h};
}
// Hand-drawn split panels and radiating print texture for the versus screen.
export function splash(canvas) {
  const {c,w,h}=fit(canvas);
  if(!w||!h)return;
  const portrait=matchMedia('(orientation:portrait)').matches;
  const s=Math.min(w,h);
  let seed=11;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  const split=portrait?[-.1,.68,.43,.48,.34,.58,1.1,.29]:[.558,-.1,.481,.485,.523,.437,.439,1.1];
  const seam=split.map((p,i)=>p*(i%2?h:w));
  for(let side=0;side<2;side++){
    const x=(portrait?(side?.71:.3):side?.745:.25)*w;
    const y=(portrait?(side?.7:.21):.415)*h;
    const radius=portrait?w*.82:Math.max(w*.38,h*.8);
    c.save();
    if(side){
      c.beginPath();c.moveTo(seam[0],seam[1]);
      for(let j=2;j<seam.length;j+=2)c.lineTo(seam[j],seam[j+1]);
      c.lineTo(w*1.2,h*1.2);c.lineTo(portrait?-w*.2:w*1.2,portrait?h*1.2:-h*.2);c.closePath();c.clip();
    }
    const stops=side?['#a7ffff','#42ceff','#1586ee','#1247bb']:['#ffed91','#ffac3b','#ff602f','#c92538'];
    c.fillStyle=gradient(c.createRadialGradient(x,y,0,x,y,radius),...stops);
    c.fillRect(0,0,w,h);
    c.save();c.translate(x,y);
    for(let i=0;i<42;i++){
      c.rotate(tau/42);
      const width=.013+random()*.069;
      poly(c,i%2?'#fffacd22':'#0d16400a',[0,0,w+h,-(w+h)*width,w+h,(w+h)*width]);
    }
    for(let i=0;i<115;i++){
      c.rotate(tau/115);
      const offset=radius*(.39+random()*.59),size=(random()*.012+.002)*s;
      poly(c,i%3?'#fffdd32b':'#010c421c',[offset,0,offset+random()*radius,-size,offset+radius*.83,size]);
    }
    c.restore();
    const spacing=Math.max(6,s*.018);
    c.fillStyle=side?'#112a8754':'#a7153247';c.beginPath();
    for(let j=0;j<=h/spacing;j++) {
      for(let i=0;i<w/spacing;i++){
        const px=(i+(j%2)*.5)*spacing,py=j*spacing;
        const factor=Math.hypot((px-x)*1.1,py-y)/radius;
        const r=spacing*.36*clamp((factor-.43)*2.6,0,1);
        if(r>.5){c.moveTo(px+r,py);c.arc(px,py,r,0,tau);}
      }
    }
    c.fill();
    for(let i=0;i<30;i++){
      const angle=random()*tau,d=radius*(.36+random()*.43);
      const sx=x+Math.cos(angle)*d,sy=y+Math.sin(angle)*d;
      c.save();c.translate(sx,sy); c.rotate(.4+random()); const v=s*(random()*.01+.005);
      poly(c,'#fff9c5a0',[-v,0,-.2*v,-.2*v,0,-1.8*v,v*.2,-v*.2,v,0,v*.2,v*.2,0,v*1.8,-v*.2,v*.2]);c.restore();
    }
    c.restore();
  }
  c.lineJoin='miter';
  for(const [width,color] of [[.05,ink],[.024,white]]){
    c.beginPath();c.moveTo(seam[0],seam[1]);
    for(let j=2;j<seam.length;j+=2)c.lineTo(seam[j],seam[j+1]);
    c.lineWidth=width*s;c.strokeStyle=color;c.stroke();
  }
  c.translate(w*.5,h*.49); const r=Math.min(w*.11,h*.201);
  for(let i=0;i<19;i++){
    c.rotate(tau/19); const d=r*(.93+.33*random());
    poly(c,ink,[0,-r*.4,d,0,0,r*.4]);
  }
  circle(c,ink,0,0,r*.8);
  for(let i=0;i<16;i++){
    c.rotate(tau/16);circle(c,i%3?ink:gold,r*(1+random()*.33),0,r*(random()*.035+.012));
  }
}

function label(c,txt,x,y,size,color=white,align='center',font='Bangers',stroke=.12){
  c.font=(font==='Bangers'?'':'italic 900 ')+size+'px '+font+',sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
  if(stroke) {
    c.lineWidth=size*stroke;c.strokeStyle=ink;c.strokeText(txt,x,y+size*.035);c.strokeText(txt,x,y);
  }
  c.fillStyle=color;c.fillText(txt,x,y);
}
function ring(c,x,y,r,width,color) {
  c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function sky(c,w,h,t,cam) {
  const horizon=h*.73;
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,h),'#285477','#73b3be','#dddcb1','#4e9693');c.fillRect(0,0,w,h);
  const x=w*.5+cam.scale*(250-cam.x*.15),y=h*.34-cam.scale*(cam.y+275)*.18;
  const R=Math.min(w,h*1.33)*.094;
  circle(c,gradient(c.createRadialGradient(x,y,0,x,y,R*3.6),'#ffd48999','#ffebbd00'),x,y,R*3.6);
  circle(c,'#ffeabc30',x,y,R*1.7);circle(c,'#fff7c2d9',x,y,R);
  for(let j=0;j<3;j++) {
    for(let i=0;i<7;i++){
      const cx=((i*w*.285+j*113+t*(6+j*2)-cam.x*.1+w*2)%(w*1.45))-w*.22;
      const cy=(.14+j*.136+Math.sin(25*i+j)*.065)*h;
      const length=w*(.065+.013*((i+j)%4));
      circle(c,'#ffffe31c',cx,cy,length,length*.11);
      circle(c,'#fffde924',cx-length*.17,cy-length*.072,length*.63,length*.152);
    }
  }
  for(let j=0;j<3;j++){
    const base=horizon+(j-1)*h*.106-cam.y*.04;
    const drift=cam.x*cam.scale*(.12+.13*j),step=w*.113;
    const ridge=[-w,h*2];
    for(let i=-10;i<=20;i++) {
      const px=i*step-drift;
      const py=base-h*(.12+.10*Math.sin(i*12.92+j*3)+.06*Math.cos(i*21.21-j));
      ridge.push(px,py);
    }
    ridge.push(w*2,h*2);
    poly(c,['#517b84','#3c686d','#30565f'][j],ridge);
  }
  c.save();c.translate(w*.245-cam.x*.2,h*.5-cam.y*.055);c.scale(w/1700,h/1000);
  poly(c,'#345c62',[-600,490,-176,56,-91,0,91,0,290,140,620,480]);
  c.fillStyle='#294b55';c.fillRect(-63,-32,126,32);c.fillRect(-16,-67,32,37);
  poly(c,'#264450',[-24,-67,0,-96,24,-67]);
  c.fillStyle='#dfc782';c.fillRect(0,-112,2,20);
  poly(c,'#eac07d',[0,-112,26,-106,0,-100]);
  for(let j=-2;j<3;j++){c.fillStyle='#a0b89b';c.fillRect(j*21-2,-24,5,10);}
  c.restore();
  c.fillStyle=gradient(c.createLinearGradient(0,h*.55,0,h),'#a1ddcb00','#6dadad77','#162f42a1');c.fillRect(0,h*.55,w,h*.45);
  for(let i=0;i<16;i++){
    const sx=(w*1.3-(i*5+t*28)% (w*1.3)+i*15-t*15)%(w*1.3);
    const sy=h*(.265+Math.sin(i*33)*.025+Math.sin(t*.31+i*.23)*.031);
    const k=w*.004, flap=k*Math.sin(t*6+i*26);
    poly(c,'#21394d88',[sx-k,sy-flap,sx,sy,sx+k,sy-flap,sx,sy+k*.4]);
  }
}
function drawBird(c,b,img,t,mode) {
  const move=b.move,kind=move?.type;
  let row=b.stun?4:!b.floor?(b.vy<0?2:5):Math.abs(b.vx)>1?1:0;
  if(b.guarding || b.held || kind==='windup'||kind==='charge') row=8;
  if(['attack','grab','hold','cast','build','slam'].includes(kind)) row=3;
  if(['rush','slide'].includes(kind)) row=6;
  if(['rise','rocket'].includes(kind)) row=7;
  if(['fall','flop','sovereign'].includes(kind))row=5;
  const frame=row===3?clamp(Math.floor(move.t*.51),0,7):Math.floor(t/(row===0?6:2.5))%8;
  c.save(); c.translate(b.x,b.y-40);
  if(b.invuln && !kind && t%8<4) c.globalAlpha=.54;
  if(b.flash>2)c.filter='brightness(2.1) saturate(.25)';
  c.scale(b.facing,1);
  if(b.stun>16)c.rotate(-Math.min(1,b.stun/42));
  c.drawImage(img,frame*400,row*400,400,400,-160,-160,320,320);
  c.restore();
  if(b.guarding) {
    circle(c,b.parry?'#fffbd988':'#7fddff4d',b.x,b.y-40,64);
    ring(c,b.x,b.y-40,64,3,b.parry?gold:'#e8ffff');
    c.beginPath();c.arc(b.x,b.y-40,68,-Math.PI/2,-Math.PI/2+tau*b.shield/60);
    c.strokeStyle=b.shield<17?'#ff6b39':hot[b.id];c.lineWidth=5;c.stroke();
  }
  if(kind==='charge'||kind==='windup') {
    const q=move.t/move.duration;
    c.fillStyle=ink;c.fillRect(b.x-44,b.y-106,88,10);
    c.fillStyle=gold;c.fillRect(b.x-42,b.y-104,84*q,6);
    for(let i=0;i<6;i++)circle(c,gold,b.x+Math.cos(t*.16+i*tau/6)*(85-28*q),b.y-40+Math.sin(t*.16+i*tau/6)*(65-16*q),2+q*3);
  }
  if(kind==='attack' && move.t>=move.startup-2 && move.t<move.startup+8) {
    c.save(); c.translate(b.x,b.y-41);c.scale(b.facing,1);
    c.rotate((move.way==='up'?-1.3:move.way==='down'?.7:0)+(move.t-move.startup)*.12);
    c.beginPath();c.arc(23,0,109,-.99,.85);c.quadraticCurveTo(163,7,82,-91);
    c.fillStyle=b.id?'#93edfff0':'#ffe26fe8'; c.fill();
    c.strokeStyle=white;c.lineWidth=3;c.stroke();c.restore();
  }
  if(kind==='aim') {
    ring(c,move.x,move.y-18,118,5,'#f6442f');ring(c,move.x,move.y-18,60,4,gold);
    circle(c, '#ffdb3d44',move.x,move.y-18,116);
    label(c,'+',move.x,move.y-20,60,white);
  }
  if(kind==='fortress') {
    for(let j=-3;j<=3;j++) crystal(c,b.x+j*46,b.y+5,36,100+Math.abs(j)*15);
  }
  const y=b.y-(b.guarding||row===2||row===7?171:145);
  const tag=b.id?(mode==='local'?'P2':'CPU'):'P1';
  c.save(); c.translate(b.x,y);
  const a=tag==='CPU'?36:26;
  poly(c,ink,[-a-2,-18,a+2,-18,a+2,19,8,19,0,30,-8,19,-a-2,19]);
  poly(c,hot[b.id],[-a,-16,a,-16,a,15,5,15,0,24,-5,15,-a,15]);
  label(c,tag,0,0,23,white,'center','Barlow',.06); c.restore();
}
function crystal(c,x,y,r,h){
  poly(c,'#9de3ff',[x-r,y,x-r*.8,y-h*.8,x-r*.1,y-h,x+r*.82,y-h*.72,x+r,y]);
  poly(c,'#428fcc',[x-r*.1,y-h,x+r*.82,y-h*.72,x+r,y,x+.18*r,y]);
  poly(c,white,[x-r,y,x-r*.8,y-h*.8,x-r*.1,y-h,x-.48*r,y-h*.67]);
  c.strokeStyle='#d7ffff'; c.lineWidth=2;c.stroke();
}
function elements(c,game,t) {
  if(game.fort){
    const f=game.fort;
    for(let j=-1;j<2;j++)crystal(c,f.x+j*26,f.y,24,100-Math.abs(j)*22);
    c.fillStyle=ink;c.fillRect(f.x-40,f.y-115,80,7); c.fillStyle='#86edff';c.fillRect(f.x-39,f.y-114,78*f.hp/64,5);
  }
  for(const s of game.shots) {
    c.save();c.translate(s.x,s.y);
    if(s.kind==='egg'){
      c.rotate(t*.14);circle(c,'#ffd064',0,0,17,13);circle(c,white,0,-2,16,11);circle(c,'#e1b862',-6,-2,3);
    }else if(s.kind==='ball'){
      circle(c,'#9ad4ee',0,0,46);circle(c,white,1,-4,42);ring(c,0,0,37,4,'#d3efff');
    }else{
      if(s.kind==='comet') {c.rotate(Math.PI);c.fillStyle='#a2e6ff55';c.fillRect(-25,-580,50,575);}
      crystal(c,0,s.r,s.r,s.r*2);
    }
    c.restore();
  }
}

function hud(c,w,h,match,images,touch) {
  const mobile=w<h, small=touch||mobile;
  const scale=Math.min(w/(mobile?950:1500), h/850)*1.05;
  const time=Math.ceil(match.time/60);
  const clock=Math.floor(time/60)+':'+String(time%60).padStart(2,'0');
  c.save();c.translate(w*.5,small?Math.max(70,h*.12):h*.061);c.scale(scale,scale);
  poly(c,'#08172cf0',[-86,-38,86,-38,67,36,-67,36]);
  poly(c,gold,[-69,31,69,31,64,38,-64,38]);
  label(c,clock,0,-1,52,time<=15?'#ff7050':white);
  c.restore();
  for(const b of match.birds){
    const dir=b.id?-1:1;
    const x=b.id?w-.038*w:w*.038,y=small?Math.max(76,h*.13):h-.098*h;
    c.save(); c.translate(x,y); c.scale(scale*dir,scale);
    poly(c,'#07152bea',[-12,-48,296,-48,278,50,-24,50]);
    poly(c,hot[b.id],[-17,-54,299,-54,297,-44,-19,-44]);
    poly(c,hot[b.id],[-14,-48,80,-48,61,50,-25,50]);
    c.drawImage(images[b.id+'hero'],-44,-74,144,144);
    c.fillStyle='#344354'; c.fillRect(81,30,177,11);
    c.fillStyle=b.ult>=100?white:gold;c.fillRect(81,30,177*b.ult/100,11);
    for(let i=0;i<3;i++){
      circle(c,ink,197+i*28,-24,11);
      if(i<b.stocks)circle(c,white,197+i*28,-24,8);
    }
    c.scale(dir,1);
    const align=b.id?'right':'left';
    label(c,b.id?'PENGUIN':'EAGLE',dir*87,-26,24,white,align,'Barlow',0);
    const pct=b.percent;
    label(c,pct+'%',dir*84,6,45,pct>95?'#ff6752':pct>50?'#ffb13b':white,align,'Barlow');
    if(b.ult>=100) label(c,'ULT READY',dir*235,8,17,gold,'center','Barlow');
    c.restore();
  }
}
export class Renderer {
  constructor(canvas,images) {
    this.canvas=canvas;
    this.images=images;
    this.touch=matchMedia('(pointer:coarse), (hover:none)').matches;
    this.quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.resize();
    this.reset();
  }
  resize(){Object.assign(this,fit(this.canvas));}
  reset(){
    this.cam={x:0,y:-265,scale:0};
    this.fx=[];this.call=null;this.shake=0;this.age=0;
  }
  effect(event){
    const {kind,x,y,id,detail}=event;
    if(kind==='call'||kind==='break') this.call={text:kind==='break'?'SHIELD BREAK':detail,life:60};
    const impact=['hit','ko','slam','block','ice','break','parry','spawn'].includes(kind);
    const big=kind==='ko';
    const bright=kind==='hit'||kind==='slam'||big;
    if(bright) this.shake=big?14:kind==='hit'?Math.min(11,detail.speed*.51):8;
    if(big) this.call={text:['EAGLE','PENGUIN'][id]+' KO',life:38};
    const count=big?55:impact?16:5;
    for(let j=0;j<count;j++){
      const angle=tau*(j/count+Math.random()*.1);
      const speed=(2+Math.random()*7)*(big?3:impact?1:.42);
      const life=8+Math.floor(Math.random()*(big?33:impact?15:7));
      const color=j%3===0?white:bright?(j%2?gold:'#ff5c2b'):kind==='ice'?'#6beaff':'#fff8d9';
      this.fx.push({x,y:impact?y:y+40,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle)-2,life,max:life,color,r:impact?6:4});
    }
    if(impact)this.fx.push({x,y,ring:true,life:13,max:13,color:bright?gold:white,r:big?360:kind==='slam'?172:82});
  }
  draw(game,delta,countdown) {
    const {c,w,h,cam,images}=this;
    if(!w||!h)return;
    const mobile=w<h, small=mobile||this.touch;
    const alive=game.birds.filter(b=>!b.respawn);
    const xs=alive.map(b=>b.x),ys=alive.map(b=>b.y);
    const left=Math.min(-520,...xs),right=Math.max(520,...xs);
    const top=Math.min(-420,...ys)-200,bottom=Math.max(0,...ys)+80;
    const targetScale=Math.min(w/(right-left+370),h*(small?.72:.8)/(bottom-top+100));
    const lerp=cam.scale?1-Math.exp(-delta*.13):1;
    cam.x+=((left+right)*.5-cam.x)*lerp;
    cam.y+=((top+bottom)*.5-cam.y)*lerp;
    cam.scale+=(targetScale-cam.scale)*lerp;
    this.age+=delta;
    const t=this.age/60;
    if(this.call) this.call.life-=delta;
    sky(c,w,h,t,cam);
    c.save();c.translate(w*.5,h*(mobile?.42:small?.515:.475));
    if(this.shake>.4&&!this.quiet)c.translate(Math.sin(this.age*13)*this.shake,Math.cos(this.age*19)*this.shake*.6);
    this.shake*=Math.pow(.81,delta);
    c.scale(cam.scale,cam.scale);
    c.translate(-cam.x,-cam.y);
    c.drawImage(images.island,-2900/3,-460,2900/1.5,1420/1.5);
    for(let j=0;j<42;j++) {
      const x=(j*193+t*(14+j%4))%2400-1200;
      const y=-650+(j%11)*82+Math.sin(.6*t+1.37*j)*24;
      circle(c,j%3?'#eaf5e859':'#ffe7a8a8',x,y,1.5+j%3);
    }
    elements(c,game,this.age);
    for(const b of alive) {
      if(b.floor)circle(c,'#05112161',b.x,b.y,49,8);
      if(Math.abs(b.vx)>10 || b.vy>18 || b.vy<-13) {
        for(let i=0;i<3;i++){
          const y=b.y-30-i*13;
          poly(c,i===1?(b.id?'#8af5ffe0':'#ffde4fae'):'#fff8',[b.x,y-5,b.x-b.vx*(7+i*2),y-b.vy*(7+i*2),b.x,y+6]);
        }
      }
      drawBird(c,b,images[b.id],game.ticks+countdown,game.mode);
    }
    for(const p of this.fx){
      const v=p.life/p.max;
      c.globalAlpha=v;
      if(p.ring)ring(c,p.x,p.y,p.r*(1-v)+5,5+v*5,p.color);
      else{
        poly(c,p.color,[p.x-p.r,p.y,p.x,p.y-p.r,p.x+p.vx*2,p.y+p.vy*2,p.x,p.y+p.r]);
        p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=.36*delta;
      }
      p.life-=delta;
    }
    this.fx=this.fx.filter(p=>p.life>0);
    c.restore();
    hud(c,w,h,game,images,small);
    if(countdown>0){
      const txt=countdown>32?Math.ceil((countdown-32)/44):'FIGHT!';
      const pulse=1+.15*Math.pow(((countdown-32)%44)/44,4);
      label(c,txt,w/2,h*.41,Math.min(w*.25,h*.2)*pulse,gold);
    }else if(this.call && this.call.life>0) {
      label(c,this.call.text,w/2,h*(small?.25:.18),Math.min(w*.06,h*.067),gold);
    }
  }
}
