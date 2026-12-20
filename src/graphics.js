import { normalBox } from './hitboxes.js';
import { normalActive } from './combat.js';
import { shieldScale } from './defense.js';
import {trainingArt} from './training-art.js';
import { clamp } from './match.js';
import { soloHud,soloWorld } from './solo-art.js';
const ink='#0a1226', gold='#ffde42', white='#fffdf2', hot=['#ff5040','#389cff','#149f76','#aa5eee'];
const tau=Math.PI*2;
export const display={fps:60,shake:true,ambient:true,particles:true};

// Accumulate visual time across skipped draws. Input, lockstep bundles and
// simulation ticks keep running independently of the display limit.
export class FrameLimit{
  reset(){this.next=0;this.delta=0;this.rate=undefined;}
  constructor(){this.reset();}
  take(now,delta,rate,force=false){
    this.delta+=delta;
    if(rate!==this.rate){this.next=0;this.rate=rate;}
    if(rate&&!force&&now+.5<this.next)return null;
    const duration=rate?1000/rate:0;
    this.next=(this.next&&now-this.next<duration?this.next:now)+duration;
    const elapsed=this.delta;this.delta=0;return elapsed;
  }
}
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
function fit(canvas,fixed) {
  const w=fixed?.width??canvas.clientWidth,h=fixed?.height??canvas.clientHeight;
  const ratio=fixed?1:Math.min(2,devicePixelRatio||1,2560/Math.max(w,h));
  canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
  const c=canvas.getContext('2d',fixed?{alpha:false,willReadFrequently:true}:{alpha:false});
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
  if(display.ambient)for(let j=0;j<3;j++) {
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
function drawBird(c,b,img,t,mode,outfit) {
  const move=b.move,kind=move?.type;
  let row=b.stun?4:!b.floor?(b.vy<=0?2:5):Math.abs(b.vx)>1?1:0;
  if(b.guarding || b.held || kind==='windup'||kind==='charge'||kind==='focus'||kind==='counter') row=8;
  if(['attack','grab','hold','cast','build','slam','sweep','stare','carry'].includes(kind)) row=3;
  if(['rush','slide','drive'].includes(kind)) row=6;
  if(['rise','rocket','lift'].includes(kind)) row=7;
  if(['fall','flop','sovereign','plunge'].includes(kind))row=5;
  if(kind==='dodge')row=move.kind==='air'?2:8;
  if(b.downed||b.tumble)row=4;
  const frame=kind==='attack'?Math.min(7,Math.floor(8*move.t/move.duration)):
    row===3?clamp(Math.floor(move.t*.51),0,7):Math.floor(t/(row===0?6:2.5))%8;
  const height=outfit?.key==='NULL_ROCK_VULTURE'?51*(b.size||1):40;
  c.save(); c.translate(b.x,b.y-height);
  if(b.invuln&&(!kind||kind==='dodge')&&t%8<4)c.globalAlpha=.54;
  if(kind==='dodge'){
    const phase=move.t/move.duration;
    if(move.kind==='roll')c.rotate(move.x*tau*phase);
    else if(move.kind==='spot'){c.translate(0,21*Math.sin(phase*Math.PI));c.scale(1,.72);}
    else c.rotate(.52*b.facing*Math.sin(phase*Math.PI));
    if(b.invuln){c.globalAlpha=.6;ring(c,0,0,60,4,'#a4f3ff');}
  }
  if(b.downed){c.translate(0,12);c.rotate(b.facing*1.4);}
  else if(b.tumble)c.rotate(b.facing*(b.tumble%24)*tau/24);
  if(kind==='attack'&&move.variant==='BACK_AIR')c.scale(-1,1);
  if(b.flash>2)c.filter='brightness(2.1) saturate(.25)';
  if(kind==='taunt'){
    const q= Math.sin(move.t*Math.PI/44);
    if(move.variant===2){c.translate(15*b.facing*q,-6*q);c.rotate(b.facing*.36*q);}
    else if(move.variant===3){c.scale(q>.5?-1:1,1);c.translate(0,9*q);c.rotate(.28*Math.sin(move.t*.7)*q);}
    else{c.translate(0,-30*q);c.rotate(.25*q*Math.sin(move.t*.35));}
  }
  const scale=(b.size||1)/(outfit?.extent||b.profile.extent);
  c.scale(b.facing*scale,scale);
  if(b.hang)c.rotate(Math.PI);
  if(b.stun>16)c.rotate(-Math.min(1,b.stun/42));
  if(b.reflection&&img.width<1000){
    c.filter='hue-rotate(215deg) saturate(1.5)';
    c.drawImage(img,-85,-66,170,132);
  }else{
    const n=outfit?img.width/8:400;
    c.drawImage(img,frame*n,row*n,n,n,-160,-160,320,320);
  }
  c.restore();
  if(b.guarding||b.parry) {
    const r=b.parry?68:64*shieldScale(b)*(b.size||1);
    circle(c,b.parry?'#fffbd988':'#7fddff4d',b.x,b.y-40,r);
    ring(c,b.x,b.y-40,r,3,b.parry?gold:'#e8ffff');
    c.beginPath();c.arc(b.x,b.y-40,r+4,-Math.PI/2,-Math.PI/2+tau*b.shield/60);
    c.strokeStyle=b.shield<17?'#ff6b39':hot[b.side];c.lineWidth=5;c.stroke();
  }
  if(kind==='charge'||kind==='windup'||kind==='focus') {
    const q=kind==='windup'?Math.max(0,(move.t-5)/60):move.t/move.duration;
    c.fillStyle=ink;c.fillRect(b.x-44,b.y-106,88,10);
    c.fillStyle=gold;c.fillRect(b.x-42,b.y-104,84*q,6);
    for(let i=0;i<6;i++)circle(c,gold,b.x+Math.cos(t*.16+i*tau/6)*(85-28*q),b.y-40+Math.sin(t*.16+i*tau/6)*(65-16*q),2+q*3);
  }
  if(normalActive(move)){
    const {x,y,w,h}=normalBox(b),phase=(move.t-move.startup+.5)/move.active;
    const radial=['DOWN_SMASH','NEUTRAL_AIR','GETUP_ATTACK'].includes(move.variant);
    const angle=move.way==='up'?-Math.PI/2:move.way==='down'?Math.PI/2:move.variant==='BACK_AIR'?Math.PI:0;
    c.save();c.translate(x,y);c.scale(w*b.facing/110,h/110);c.rotate(angle+(phase-.5)*(radial?tau:1));
    c.beginPath();c.arc(0,0,108,-1,1);c.quadraticCurveTo(125,0,58,-91);
    c.fillStyle=b.id?'#93edfff0':'#ffe26fe8';c.fill();c.strokeStyle=white;c.lineWidth=3;c.stroke();
    if(radial){c.rotate(Math.PI);c.beginPath();c.arc(0,0,98,-1.3,.7);c.lineWidth=9;c.stroke();}
    c.restore();
  }
  if(kind==='aim') {
    ring(c,move.x,move.y-18,118,5,'#f6442f');ring(c,move.x,move.y-18,60,4,gold);
    circle(c, '#ffdb3d44',move.x,move.y-18,116);
    label(c,'+',move.x,move.y-20,60,white);
  }
  if(kind==='fortress') {
    for(let j=-3;j<=3;j++) crystal(c,b.x+j*46,b.y+5,36,100+Math.abs(j)*15);
  }
  const y=b.y-(b.guarding||row===2||row===7?171:145)*Math.max(1,b.size||1);
  if(b.hp&&!b.stamina)return;
  const tag=b.tag||(b.id?(mode==='local'?'P2':'CPU'):'P1');
  c.save(); c.translate(b.x,y);
  const a=tag==='CPU'?36:26;
  poly(c,ink,[-a-2,-18,a+2,-18,a+2,19,8,19,0,30,-8,19,-a-2,19]);
  poly(c,hot[b.side],[-a,-16,a,-16,a,15,5,15,0,24,-5,15,-a,15]);
  label(c,tag,0,0,23,white,'center','Barlow',.06); c.restore();
}
// Keep the player's marker closest to their bird. Stack neighboring labels
// above it, even when a whole team is fighting on one spot.
function flockLabels(c,alive){
  const placed=[];
  for(const b of alive){
    const color=b.side?'#ff6651':b.id?'#6dcaff':'#68f4be';
    const name=b.id?b.title:'P1';
    const width=Math.max(57,Math.min(180,name.length*12+16));
    let y=b.y-(b.guarding||Math.abs(b.vy)>2?171:145)-(b.boss?32:0);
    if(b.skinKey==='NULL_ROCK_VULTURE')y=b.y-((b.size||1)*136+34);
    for(const p of placed){
      if(Math.abs(b.x-p.x)<(p.width+width)/2+5&&Math.abs(y-p.y)<46)y=p.y-46;
    }
    placed.push({x:b.x,y,width});
    placed.sort((a,b)=>b.y-a.y);
    c.fillStyle=ink;c.fillRect(b.x-width/2,y-20,width,41);
    label(c,name,b.x,y-6,Math.min(22,260/name.length),color,'center','Barlow',0);
    c.fillStyle=color;c.fillRect(b.x-width/2+3,y+10,(width-6)*Math.max(0,1-b.percent/b.hp),7);
  }
}
function crystal(c,x,y,r,h){
  poly(c,'#9de3ff',[x-r,y,x-r*.8,y-h*.8,x-r*.1,y-h,x+r*.82,y-h*.72,x+r,y]);
  poly(c,'#428fcc',[x-r*.1,y-h,x+r*.82,y-h*.72,x+r,y,x+.18*r,y]);
  poly(c,white,[x-r,y,x-r*.8,y-h*.8,x-r*.1,y-h,x-.48*r,y-h*.67]);
  c.strokeStyle='#d7ffff'; c.lineWidth=2;c.stroke();
}
const colors={
  falcon:'#ff8a43',phoenix:'#ff5939',pigeon:'#e1efff',hummingbird:'#7bff75',turkey:'#ffab49',
  rooster:'#ffda37',shoebill:'#d7e6e6',grinchhawk:'#bfef61',opiumbird:'#de80ff',titmouse:'#ffd486',
  mockingbird:'#daafff',bat:'#b589ff',razorbill:'#c0faff',heisenbird:'#41cafa',kiwi:'#ffce90',
  pelican:'#6edaff',raven:'#ac94ff',goose:'#9ff3bb',pterodactyl:'#ffa66c',vulture:'#cb96fa'
};
const tint=b=>colors[b.key]||(b.ice?'#82ebff':gold);
function segment(c,color,x,y,X,Y,width=4){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function terrain(c,a,t) {
  for(const p of a.moving){
    const [length]=p.swing,x=(p.left+p.right)/2;
    segment(c,p.vine?'#619d54':'#e5b668',p.base+(p.right-p.left)/2,p.rest-length,x,p.y,7);
    if(p.vine){
      for(let j=1;j<6;j++){
        const a=j/6,dx=j%2?12:-12;
        circle(c,j%2?'#9fcc58':'#548241',p.base+36+(x-p.base-36)*a+dx,p.rest-length+(p.y-p.rest+length)*a,18,8);
      }
    }else{
      c.fillStyle='#27353f';c.fillRect(p.left,p.y,p.right-p.left,p.h);
      c.lineWidth=6;c.strokeStyle='#aa8860';c.strokeRect(p.left,p.y,p.right-p.left,p.h);
      for(let u=p.left+45;u<p.right;u+=75)circle(c,'#8a9caa',u,p.y+p.h*.55,10);
    }
    segment(c,ink,p.left,p.y+5,p.right,p.y+5,14);
    segment(c,p.vine?'#bfea79':'#ffce56',p.left,p.y,p.right,p.y,6);
  }
  for(const v of a.vents) {
    for(let j=0;j<3;j++){
      const phase=(t*1.1+j/3)%1;
      const y=v.y-32-130*phase,w=Math.min(40,v.w*.24);
      c.globalAlpha=(1-phase)*.77;
      poly(c,'#daffff',[v.x-w,y,v.x,y-20,v.x+w,y,v.x,y-8]);
    }
    c.globalAlpha=1;
  }
  if(a.boost&&!a.boost.cool){
    const {x,y,id,name}=a.boost,color=id===11?'#ff87ee':id===13?'#69d6ff':'#77f28a';
    circle(c,ink,x,y,39);ring(c,x,y,34+Math.sin(t*4)*3,5,color);
    label(c,id===11?'»':id===13?'↑':'V',x,y,43,color,'center','Barlow',0);
    c.fillStyle=ink;c.fillRect(x-55,y-79,110,30);
    label(c,name,x,y-64,21,color,'center','Barlow',0);
  }
  for(const n of a.nectar)if(!n.cool){
    const color=n.speed?gold:'#83ffcb';
    circle(c,color+'44',n.x,n.y,36);ring(c,n.x,n.y,24+Math.sin(t*4)*4,3,color);
    circle(c,white,n.x,n.y,7);
  }
  for(const f of a.fields) {
    if(f.phase<0||f.phase>=f.warning+f.live)continue;
    const live=f.phase>=f.warning;
    const x=f.x-f.w/2,y=f.y-f.h/2,color=live?(f.kind==='shock'?'#55e4ff':'#ff6321'):'#ffd553';
    c.fillStyle=color+(live?'77':'31');c.fillRect(x,y,f.w,f.h);
    c.setLineDash(live?[]:[16,10]);c.strokeStyle=color;c.lineWidth=4;c.strokeRect(x,y,f.w,f.h);c.setLineDash([]);
    if(live && f.kind==='shock'){
      for(let i=0;i<40;i++)segment(c,white,x+f.w*i/40,f.y+Math.cos(i*7+t*39)*15,x+f.w*(i+1)/40,f.y+Math.cos((i+1)*7+t*39)*15,6);
    }else if(live && f.kind==='press'){
      c.fillStyle='#302e48';c.fillRect(x,y,f.w,f.h-26);
      for(let u=x;u<x+f.w-42;u+=44)poly(c,gold,[u,y+f.h-50,u+22,y+f.h-50,u+44,y+f.h-22,u+22,y+f.h-22]);
    }else if(live)for(let i=0;i<9;i++){
      const fx=x+(i+.5)*f.w/9;
      poly(c,i%2?'#ffb131':'#ff7627',[fx-24,y+f.h,fx,y+92*Math.sin(t*24+i)+102,fx+24,y+f.h]);
    }else label(c,'!',f.x,Math.min(f.y+f.h/2-50,f.y+665),56,gold);
  }
  if(a.gust){
    const dir=Math.sign(a.gust),active=Math.abs(a.gust)===2;
    const color=active?'#bffbffb8':'#ffe06e99';
    for(let i=0;i<72;i++){
      const x=dir*((i*379+t*(active?940:70))%6000-3000);
      const y=-(i*197%840)-40;
      if(active)segment(c,color,x-dir*105,y,x,y,2);
      poly(c,color,[x,y,x-dir*16,y-7,x-dir*11,y,x-dir*16,y+7]);
    }
  }
  if(a.magnet)for(const x of a.magnets){
    const color=a.magnet===2?'#82fff2':'#ffc245';
    for(let i=0;i<10;i++){
      const dx=((t*(a.magnet===2?620:100)+i*51)%480)+33;
      const y=-68-(i*153%540);
      for(const dir of [-1,1]){
        const px=x+dir*(525-dx);
        poly(c,color,[px,y,px+dir*26,y-12,px+dir*18,y,px+dir*26,y+12]);
      }
    }
    segment(c,color+'99',x,-690,x,-35,3);
    ring(c,x,-80,55+12*Math.sin(t*15),5,color);
  }
  for(const x of a.gates){
    circle(c,'#8aacff44',x,-120,119,200);
    c.beginPath();c.ellipse(x,-120,112+6*Math.sin(t*5),196,.05,0,tau);c.strokeStyle='#a6faff';c.lineWidth=6;c.stroke();
  }
  for(const x of a.plates)segment(c,gold,x-155,-5,x+155,-5,7);
  for(const l of a.levers)if(!l.cool){
    circle(c,'#101d30dd',l.x,l.y-124,25);label(c,'↓',l.x,l.y-127,34,gold,'center','Barlow',0);
  }
  for(const p of a.hazards) {
    circle(c,ink,p.x,p.y,38);ring(c,p.x,p.y,36,5,'#ff7948');
    label(c,p.vy?'!':p.vx>0?'»':'«',p.x,p.y,47,white);
  }
  for(const p of a.banks)if(p.hp>0){
    const r=p.w/2;
    circle(c,'#91c8e8',p.x,-p.h*.36,r,p.h*.46);
    circle(c,'#e4f5ff',p.x,-p.h*.44,r*.98,p.h*.43);
    for(let j=-1;j<2;j++)circle(c,white,p.x+r*.48*j,-p.h*(j?.48:.65),r*.45,p.h*.35);
    if(p.hp<32)poly(c,'#69a2c7',[p.x,-p.h,p.x+16,-35,p.x+4,-34,p.x+13,-4,p.x-15,-42,p.x,-45]);
  }
}
function drawEffect(c,e,t,color){
  const {x,y,kind}=e;
  const r=e.r||24;
  c.save(); c.translate(x,y);
  if(['chick','flock','swift','shadow','crow'].includes(kind)){
    const body=kind==='chick'?gold:kind==='flock'?white:kind==='swift'?'#a9cbe7':'#191229';
    const side=e.vx<0?-1:1;
    c.scale(side,1);
    const wing=Math.sin(t*18+x)*21;
    poly(c,body,[-9,0,-30,-21+wing,6,-10,20,-30+wing,11,0]);
    circle(c,body,0,0,22,16);circle(c,body,12,-9,11);
    poly(c,'#ff9536',[21,-12,36,-8,21,-3]);circle(c,kind==='crow'?gold:ink,14,-11,3);
  }else if(kind==='gift'||kind==='sleigh'){
    c.fillStyle='#da3648';c.fillRect(-r,-r,r*2,r*2);c.fillStyle=gold;
    c.fillRect(-r*.18,-r,r*.36,2*r);c.fillRect(-r,-.55*r,2*r,r*.25);
    ring(c,0,-r,r*.37,4,gold);
  }else if(kind==='rock'||kind==='crystal')crystal(c,0,r,r*.78,2*r);
  else if(kind==='fire'||kind==='mist'){
    for(let i=0;i<5;i++)circle(c,color+'96',Math.cos(t*5+i*1.3)*r*.47,Math.sin(t*5+i*1.3)*r*.47,r*.7);
    circle(c,kind==='fire'?gold:'#ebc0ff',0,0,r*.5);
  }else if(kind==='egg'){
    c.rotate(t*12);circle(c,gold,0,0,17,13);circle(c,white,0,-2,16,11);
  }else if(kind==='note'||kind==='echo'){
    for(let i=1;i<=3;i++)ring(c,0,0,i*r*.45,4,color);
  }else{
    c.rotate(kind==='blade'?t*14:Math.atan2(e.vy,e.vx));
    poly(c,color,[-r*2,0,0,-r*.62,r*1.7,0,0,r*.62]);
    segment(c,white,-r,0,r*1.65,0,3);
  }
  c.restore();
}
function powers(c,game,t){
  for(const crow of game.crows||[])drawEffect(c,{...crow,kind:'crow'},t,ink);
  for(const item of game.items||[]){
    const hue={Health:'#ff674a',Speed:'#37e8ff',Rage:'#ff8122',Shrink:'#d972ff',Titan:gold,
      Neon:'#ff81d4',Overcharge:'#3ecaff',Thermal:'#ffab35',Vine:'#68f99b'}[item.kind];
    const y=item.y+6*Math.sin(t*5);
    circle(c,ink,item.x,y,35);ring(c,item.x,y,33,5,hue);
    label(c,item.kind==='Health'?'+':item.kind[0],item.x,y,47,hue);
    label(c,item.kind.toUpperCase(),item.x,y-53,23,white,'center','Barlow');
  }
  for(const p of game.objects)drawEffect(c,p,t,tint(game.birds[p.id]));
  for(const b of game.birds){
    if(b.respawn)continue;
    const {x,y,move:m,anchor:a}=b,color=tint(b);
    if(a){
      const rx=a.kind==='road'?240:a.kind==='nest'||a.kind==='node'||a.kind==='lotus'?139:65;
      circle(c,color+'55',a.x,a.y-3,rx,14);
      segment(c,color,a.x-rx,a.y-4,a.x+rx,a.y-4,5);
      if(a.kind==='gift')drawEffect(c,{...a,y:a.y-28},t,color);
      else if(a.kind==='node')crystal(c,a.x,a.y,26,66);
      else if(a.kind!=='road') {
        const icons={nest:'N',seed:'S',bone:'B',feast:'F',nectar:'+',route:'R',lounge:'M',lotus:'+'};
        circle(c,ink,a.x,a.y-40,22);ring(c,a.x,a.y-40,24,3,color);
        label(c,icons[a.kind]||'+',a.x,a.y-39,25,color);
      }
    }
    for(let i=0;i<b.followers;i++)drawEffect(c,{x:x-(i+1)*42*b.facing,y:y-45+Math.sin(5*t+i)*14,kind:b.key==='rooster'?'chick':'crow',vx:b.facing},t,color);
    if(b.resource||b.cargo||b.momentum){
      c.fillStyle=ink;c.fillRect(x-42,y+9,84,9);c.fillStyle=color;
      c.fillRect(x-40,y+11,.8*(b.resource||b.cargo*33||b.momentum),5);
    }
    if(b.mark||b.brittle||b.slow)ring(c,x,y-40,65+Math.sin(t*10)*4,3,b.mark?gold:b.brittle?'#67e2ff':'#d9a6ff');
    if(!m?.skill)continue;
    if(m.type==='counter')ring(c,x,y-40,76,7,gold);
    if(['lift','drive','plunge'].includes(m.type)){
      circle(c,color+'55',x,y-40,78);
      for(let i=0;i<4;i++)segment(c,color,x-40+i*22,y-25-i*7,x-40+i*22-b.vx*7,y-25-i*7-b.vy*6,5);
    }
    if(m.type==='sweep'||m.type==='stare'){
      const active=m.t>=m.delay;
      if(m.t>m.delay+m.active+3)continue;
      c.save();c.translate(x,y-45);c.scale(b.facing,1);
      c.globalAlpha=active?.72:.27;
      if(m.radial){circle(c,color+'55',0,0,m.reach);ring(c,0,0,m.reach,6,color);}
      else {
        poly(c,color+'78',[0,0,m.reach,-69,m.reach+10,0,m.reach,68]);
        segment(c,active?white:color,24,-1,m.reach,0,active?7:4);
      }
      c.restore();
    }
    if(m.type==='ultimate'){
      const r=90+Math.sin(m.t/m.duration*Math.PI)*340;
      circle(c,color+'32',x,y-42,r);ring(c,x,y-42,r,6,color);
      if(b.key==='shoebill')segment(c,m.t>40?white:'#ff6565',x-1350,m.ty-40,x+1350,m.ty-40,m.t>40?61:4);
      for(let j=0;j<12;j++){
        const angle=t*7+j*Math.PI/6;
        circle(c,j%2?color:gold,x+Math.cos(angle)*r,y-42+Math.sin(angle)*r,8);
      }
    }
  }
}
function elements(c,game,t) {
  for(const f of game.forts)if(f){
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

function battleHud(c,w,h,match,images,touch){
  const {birds,rules}=match;
  const small=touch||w<h,portrait=w<h,n=birds.length,cols=portrait?2:n;
  const seconds=Math.ceil(match.time/60);
  const clock=match.training?'Training':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  const scale=Math.min((w*.96)/(cols*324),h/(small?720:790),1.55);
  const cy=portrait?71:small?24:Math.max(37,h*.062);
  const size=Math.min(portrait?26:small?27:50,h*.071);
  const caption=match.training?match.behavior:match.overtime?'Sudden death':match.mutator||match.caption;
  c.save();
  c.translate(w/2,cy);c.scale(size/48,size/48);
  poly(c,'#07152bf0',[-162,-35,162,-35,138,58,-138,58]);
  poly(c,gold,[-140,54,140,54,137,60,-137,60]);
  label(c,clock,0,-5,48,seconds<=15?'#ff7050':white);
  label(c,caption.toUpperCase(),0,33,Math.min(22,375/caption.length),gold,'center','Barlow',0);
  c.restore();
  for(const b of birds){
    const team=hot[b.side],row=Math.floor(b.id/cols);
    const dx=(w*.96-cols*302*scale)/(cols-1);
    const x=w*.02+151*scale+(b.id%cols)*(302*scale+dx);
    const y=small?cy+size*1.38+(52+row*110)*scale:h-68*scale;
    c.save();c.translate(x,y);c.scale(scale,scale);
    if(!b.stocks)c.globalAlpha=.6;
    poly(c,'#07152bf2',[-142,-44,151,-44,139,46,-151,46]);
    poly(c,team,[-142,-50,152,-50,151,-41,-143,-41]);
    poly(c,team,[-142,-44,-64,-44,-78,45,-151,45]);
    c.drawImage(images[b.id+'hero'],-166,-58,118,118);
    const full=match.names[b.id].toUpperCase();
    const title=full.length>14?full.slice(0,13)+'…':full;
    c.font='italic 900 23px Barlow,sans-serif';
    const width=match.teamMode?122:144;
    const points=23*Math.min(1,width/Math.max(1,c.measureText(title).width));
    label(c,title,-50,-21,points,white,'left','Barlow',0);
    const value=b.hp?Math.max(0,b.hp-b.percent)+' HP':Math.round(b.percent)+'%';
    const color=b.hp?(b.percent>b.hp*.7?'#ff694d':'#7bffbb'):b.percent>95?'#ff7253':white;
    label(c,b.stocks?value:'OUT',-50,12,36,color,'left');
    const tag=(match.teamMode?(b.side?'B  ':'A  '):'')+b.tag;
    label(c,tag,128,-19,19,b.id===match.localSlot?gold:white,'right','Barlow',0);
    label(c,b.ult>=100?'ULT!':match.training&&match.lesson?.id!=='FINAL_PRACTICE'?'∞':'× '+b.stocks,122,12,25,gold,'right','Barlow',0);
    if(rules.ultimates){
      c.fillStyle='#344354';c.fillRect(-50,33,172,7);
      c.fillStyle=b.ult>=100?white:gold;c.fillRect(-50,33,172*b.ult/100,7);
    }
    c.restore();
  }
}
function hud(c,w,h,match,images,touch) {
  if(match.rules)return battleHud(c,w,h,match,images,touch);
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
    poly(c,hot[b.side],[-17,-54,299,-54,297,-44,-19,-44]);
    poly(c,hot[b.side],[-14,-48,80,-48,61,50,-25,50]);
    c.drawImage(images[b.id+'hero'],-44,-74,144,144);
    c.fillStyle='#344354'; c.fillRect(81,30,177,11);
    c.fillStyle=b.ult>=100?white:gold;c.fillRect(81,30,177*b.ult/100,11);
    const long=b.profile.name.length>8;
    for(let i=0;i<3;i++){
      const u=long?271:197+i*28, v=long?i*23-21:-24;
      circle(c,ink,u,v,11);
      if(i<b.stocks)circle(c,white,u,v,8);
    }
    c.scale(dir,1);
    const align=b.id?'right':'left';
    const title=b.profile.name.toUpperCase();
    label(c,title,dir*84,-25,Math.min(24,(long?278:161)/title.length),white,align,'Barlow',0);
    const pct=b.percent;
    label(c,pct+'%',dir*84,6,45,pct>95?'#ff6752':pct>50?'#ffb13b':white,align,'Barlow');
    if(b.ult>=100) label(c,long?'ULT!':'ULT READY',dir*(long?227:235),8,17,gold,'center','Barlow');
    c.restore();
  }
}
export class Renderer {
  constructor(canvas,images,fixed) {
    this.fixed=fixed;
    this.canvas=canvas;
    this.images=images;
    this.touch=!fixed&&matchMedia('(pointer:coarse), (hover:none)').matches;
    this.quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.resize();
    this.reset();
  }
  resize(){
    Object.assign(this,fit(this.canvas,this.fixed));
    // Frozen practice and paused replays have zero simulation delta.
    // Reframe on the very next draw, even before playback resumes.
    if(this.cam)this.cam.scale=0;
  }
  reset(){
    this.clock=new FrameLimit();
    this.cam={x:0,y:-265,scale:0};
    this.fx=[];this.call=null;this.shake=0;this.age=0;
  }
  effect(event){
    const {kind,x,y,id,detail}=event;
    if(kind==='call'||kind==='break') this.call={text:kind==='break'?'SHIELD BREAK':detail,life:60};
    const impact=['hit','ko','slam','block','ice','break','parry','spawn'].includes(kind);
    const big=kind==='ko';
    const bright=kind==='hit'||kind==='slam'||big;
    if(bright&&display.shake) this.shake=big?14:kind==='hit'?Math.min(11,detail.speed*.51):8;
    if(big) this.call={text:this.images.names[id].toUpperCase()+' KO',life:38};
    if(!display.particles)return;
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
  present(now,game,delta,countdown=0,force=false){
    const elapsed=this.clock.take(now,delta,display.fps,force);
    if(elapsed!==null)this.draw(game,elapsed,countdown);
  }
  draw(game,delta,countdown) {
    const {c,w,h,cam,images}=this;
    if(!w||!h)return;
    const mobile=w<h, small=mobile||this.touch;
    const alive=game.birds.filter(b=>!b.respawn);
    const xs=alive.map(b=>b.x),ys=alive.map(b=>b.y);
    const a=game.arena;
    const focusX=xs.length?(Math.min(...xs)+Math.max(...xs))/2:a.center;
    const focusY=ys.length?(Math.min(...ys)+Math.max(...ys))/2:0;
    const cx=game.escape?focusX+301:a.classic?0:focusX,cy=game.escape?0:a.classic?0:focusY;
    const left=Math.min(cx-520,...xs),right=Math.max(cx+520,...xs);
    const top=Math.min(cy-420,...ys)-200,bottom=Math.max(cy,...ys)+80;
    const targetScale=Math.min(w/(right-left+370),h*(small?.72:.8)/(bottom-top+100));
    const lerp=cam.scale?1-Math.exp(-delta*.13):1;
    cam.x+=((left+right)*.5-cam.x)*lerp;
    cam.y+=((top+bottom)*.5-cam.y)*lerp;
    cam.scale+=(targetScale-cam.scale)*lerp;
    this.age+=delta;
    const t=this.age/60;
    if(this.call) this.call.life-=delta;
    if(a.classic)sky(c,w,h,t,cam);
    else {
      c.fillStyle=gradient(c.createLinearGradient(0,0,0,h),'#0f1c34','#253144','#071120');
      c.fillRect(0,0,w,h);
    }
    c.save();c.translate(w*.5,h*(mobile?.42:small?.515:.475));
    if(display.shake&&this.shake>.4&&!this.quiet)c.translate(Math.sin(this.age*13)*this.shake,Math.cos(this.age*19)*this.shake*.6);
    this.shake*=Math.pow(.81,delta);
    c.scale(cam.scale,cam.scale);
    c.translate(-cam.x,-cam.y);
    if(a.classic)c.drawImage(images.island,-2900/3,-460,2900/1.5,1420/1.5);
    else if(!game.escape){
      c.drawImage(images.island,-3000,-187.5-a.origin,6000,3375);
      terrain(c,a,t);
    }
    if(display.ambient)for(let j=0;j<42;j++) {
      const x=(j*193+t*(14+j%4))%2400-1200;
      const y=-650+(j%11)*82+Math.sin(.6*t+1.37*j)*24;
      circle(c,j%3?'#eaf5e859':'#ffe7a8a8',x,y,1.5+j%3);
    }
    if(game.solo)soloWorld(c,game,images.island,cam);
    elements(c,game,this.age);
    powers(c,game,t);
    // Draw P1 last so a teammate cannot hide the player.
    for(const b of game.solo?alive.slice().reverse():alive) {
      if(b.floor)circle(c,'#05112161',b.x,b.y,49,8);
      if(Math.abs(b.vx)>10 || b.vy>18 || b.vy<-13) {
        for(let i=0;i<3;i++){
          const y=b.y-30-i*13;
          poly(c,i===1?(b.id?'#8af5ffe0':'#ffde4fae'):'#fff8',[b.x,y-5,b.x-b.vx*(7+i*2),y-b.vy*(7+i*2),b.x,y+6]);
        }
      }
      const outfit=!b.reflection&&images.outfits?.[b.id];
      const sprite=game.solo?(b.ascended&&images.sheets.ascended)||images.sheets[outfit?.key||b.key]:images[b.id];
      drawBird(c,b,sprite,game.ticks+countdown,game.mode,outfit);
    }
    if(game.boxes)trainingArt(c,game,alive);
    if(game.solo)flockLabels(c,alive.length>8?alive.filter(b=>!b.id||b.side):alive);
    if(!display.particles)this.fx.length=0;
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
    if(game.solo)soloHud(c,w,h,game,small,cam);
    else hud(c,w,h,game,images,small);
    if(countdown>0){
      const txt=countdown>32?Math.ceil((countdown-32)/44):'FIGHT!';
      const pulse=1+.15*Math.pow(((countdown-32)%44)/44,4);
      label(c,txt,w/2,h*.41,Math.min(w*.25,h*.2)*pulse,gold);
    }else if(this.call && this.call.life>0) {
      label(c,this.call.text,w/2,h*(small?.25:.18),Math.min(w*.06,h*.067,1.45*w/this.call.text.length),gold);
    }
  }
}
