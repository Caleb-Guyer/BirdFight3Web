import {bodyScale} from './hitboxes.js';
import {drawFighters,finishArt} from './art/scene.js';
import {drawPickups} from './art/pickups.js';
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
function drawTag(c,b,mode){
  if(b.hp&&!b.stamina)return;
  const y=b.y-(b.guarding||Math.abs(b.vy)>2?171:145)*Math.max(1,b.size||1);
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
    const title=b.hp?b.title:b.title.split(': ').at(-1);
    const name=(b.id?title:'P1')+(b.hp?'':' ×'+b.stocks);
    const width=Math.max(57,Math.min(180,name.length*12+16));
    let y=b.y-(b.guarding||Math.abs(b.vy)>2?171:145)*Math.max(1,b.size||1)-(b.boss?32:0);
    if(b.skinKey==='NULL_ROCK_VULTURE')y=b.y-((b.size||1)*136+34);
    for(const p of placed){
      if(Math.abs(b.x-p.x)<(p.width+width)/2+5&&Math.abs(y-p.y)<46)y=p.y-46;
    }
    placed.push({x:b.x,y,width});
    placed.sort((a,b)=>b.y-a.y);
    c.fillStyle=ink;c.fillRect(b.x-width/2,y-20,width,41);
    label(c,name,b.x,y-6,Math.min(22,260/name.length),color,'center','Barlow',0);
    c.fillStyle=color;c.fillRect(b.x-width/2+3,y+10,(width-6)*(b.hp?Math.max(0,1-b.percent/b.hp):Math.min(1,b.percent/300)),7);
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
function stagePickup(c,a,t){
  if(a.boost&&!a.boost.cool){
    const {x,y,id,name}=a.boost,color=id===11?'#ff87ee':id===13?'#69d6ff':'#77f28a';
    circle(c,ink,x,y,39);ring(c,x,y,34+Math.sin(t*4)*3,5,color);
    label(c,id===11?'»':id===13?'↑':'V',x,y,43,color,'center','Barlow',0);
    c.fillStyle=ink;c.fillRect(x-55,y-79,110,30);
    label(c,name,x,y-64,21,color,'center','Barlow',0);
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
  if(game.standardItems)drawPickups(c,game.items,t);
  else for(const item of game.items||[]){
    const hue={Health:'#ff674a',Speed:'#37e8ff',Rage:'#ff8122',Shrink:'#d972ff',Titan:gold,
      Neon:'#ff81d4',Overcharge:'#3ecaff',Thermal:'#ffab35',Vine:'#68f99b'}[item.kind];
    const y=item.y+6*Math.sin(t*5);
    circle(c,ink,item.x,y,35);ring(c,item.x,y,33,5,hue);
    label(c,item.kind==='Health'?'+':item.kind[0],item.x,y,47,hue);
    label(c,item.kind.toUpperCase(),item.x,y-53,23,white,'center','Barlow');
  }
  for(const p of game.objects)if(!p.desktop)drawEffect(c,p,t,tint(game.birds[p.id]));
  for(const b of game.birds){
    if(b.respawn||!(b.resource||b.cargo||b.momentum))continue;
    const {x,y}=b;
    c.fillStyle=ink;c.fillRect(x-42,y+9,84,9);c.fillStyle=tint(b);
    c.fillRect(x-40,y+11,.8*(b.resource||b.cargo*33||b.momentum),5);
  }
}

// The desktop companion feed keeps six wrapped entries, newest first.
// Use the free edge of the main playfield and clear the touch HUD.
export function matchFeed(c,w,h,game,small){
  const portrait=w<h,compact=small||w<690||h<520;
  const size=Math.max(10,Math.min(21,w/72,h/46)),line=Math.ceil(size*1.2);
  const beside=game.training&&portrait;
  const x=Math.round(beside?w*.58:Math.max(8,w*.02)),width=Math.min(w*(beside?.34:portrait?.43:.26),size*20);
  let y=portrait?game.solo?Math.max(190,h*.117+103):112+Math.ceil(game.birds.length/2)*Math.min(105,w*.18):
    compact?small?Math.min(157,74+h*.16):86:Math.max(62,h*.09);
  if(portrait&&(game.campaign||game.journey||game.rush||game.flockRun))y=h*.56;
  if(game.training&&!beside){
    // Leave the live telemetry and practice controls unobscured.
    const hud=c.canvas.ownerDocument?.getElementById('telemetry');
    if(hud&&!hud.hidden)y=Math.max(y,hud.getBoundingClientRect().bottom+6);
  }
  const limit=h*(compact?.71:.75);
  c.save();
  c.textAlign='left';c.textBaseline='middle';
  c.font='900 '+size+'px Barlow, "Arial Black", sans-serif';
  for(const [i,message] of game.killFeed.entries()){
    const lines=[];
    let current='';
    for(let word of message.split(/\s+/)){
      if(current&&c.measureText(current+' '+word).width>width){lines.push(current);current='';}
      while(word.length>1&&c.measureText(word).width>width){
        let k=word.length-1;
        while(k>1&&c.measureText(word.slice(0,k)).width>width)k--;
        lines.push(word.slice(0,k));word=word.slice(k);
      }
      current=current?current+' '+word:word;
    }
    if(current)lines.push(current);
    const height=lines.length*line+size*.6;
    if(y+height>limit)break;
    c.globalAlpha=Math.max(.3,1-i/6);
    const end=x+Math.max(...lines.map(text=>c.measureText(text).width))+size*2;
    poly(c,'#051222df',[x,y,end+6,y,end,y+height,x,y+height]);
    c.fillStyle=i?'#a7cfef':'#ffda54';c.fillRect(x,y,3,height);
    c.fillStyle='#fff';
    lines.forEach((text,j)=>c.fillText(text,x+size*.75,y+size*.3+(j+.5)*line));
    y+=height+4;
  }
  c.restore();
}

function battleHud(c,w,h,match,images,touch){
  const {birds,rules}=match;
  const small=touch||w<h,portrait=w<h,n=birds.length,cols=portrait?2:n;
  const seconds=Math.ceil(match.time/60);
  const clock=match.training?'Training':match.overtime?'∞':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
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
    const rowGap=portrait&&birds.slice(0,cols).some(f=>f.nullRock)?144:110;
    const y=small?cy+size*1.38+(52+row*rowGap)*scale:h-68*scale;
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
    const value=b.hp?Math.ceil(Math.max(0,b.hp-b.percent))+' HP':Math.round(b.percent)+'%';
    const color=b.hp?(b.percent>b.hp*.7?'#ff694d':'#7bffbb'):b.percent>95?'#ff7253':white;
    label(c,b.stocks?value:'OUT',-50,12,36,color,'left');
    const tag=(match.teamMode?(b.side?'B  ':'A  '):'')+b.tag;
    label(c,tag,128,-19,19,b.id===match.localSlot?gold:white,'right','Barlow',0);
    label(c,b.ult>=100?'ULT!':match.training&&match.lesson?.id!=='FINAL_PRACTICE'?'∞':'× '+b.stocks,122,12,25,gold,'right','Barlow',0);
    if(b.nullRock&&b.stocks){
      const barY=small?55:-82;
      poly(c,'#0b102ae8',[-144,barY,144,barY,139,barY+26,-144,barY+26]);
      for(const [i,way] of ['neutral','side','up','down'].entries()){
        const seconds=Math.ceil((b.cooldown[way]||0)/b.profile.rate/60);
        const status=seconds&&!(i===0&&b.ult>=100&&!b.noUlt)?seconds+'s':'OK';
        label(c,['N','S','U','D'][i]+' '+status,-105+i*70,barY+13,16,status==='OK'?'#79ffe1':gold,'center','Barlow',0);
      }
    }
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
  const clock=match.overtime?'∞':Math.floor(time/60)+':'+String(time%60).padStart(2,'0');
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
    const pct=Math.round(b.percent);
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
    this.nextBurst=0;this.flash=null;this.fx=[];this.call=null;this.shake=0;this.age=0;this.stageTick=-1;
  }
  effect(event){
    const {kind,x,y,id,detail}=event;
    if(kind==='projected'){
      if(display.shake&&!this.quiet)this.shake=Math.max(20,this.shake);
      if(display.particles&&!this.quiet)this.flash={life:14,alpha:Math.min(.92,Math.max(.72,.68+detail.speed/160))};
      return;
    }
    if(kind==='call'||kind==='break') this.call={text:kind==='break'?'SHIELD BREAK':detail,life:60};
    const impact=['ko','slam','block','break','parry','spawn'].includes(kind);
    const big=kind==='ko';
    const bright=kind==='hit'||kind==='slam'||big;
    if(bright&&display.shake) this.shake=Math.max(this.shake,big?14:kind==='hit'?Math.min(11,detail.speed*.51):8);
    if(big) this.call={text:(this.images.names?.[id]||'Player '+(id+1)).toUpperCase()+' KO',life:38};
    if(!display.particles||kind==='hit'||kind==='swing'||kind==='ice')return;
    const count=big?55:impact?16:5;
    for(let j=0;j<count;j++){
      const angle=tau*(j/count+Math.random()*.1);
      const speed=(2+Math.random()*7)*(big?3:impact?1:.42);
      const life=8+Math.floor(Math.random()*(big?33:impact?15:7));
      const color=j%3===0?white:bright?(j%2?gold:'#ff5c2b'):'#fff8d9';
      this.fx.push({x,y:impact?y:y+40,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle)-2,life,max:life,color,r:impact?6:4});
    }
    if(impact)this.fx.push({x,y,ring:true,life:13,max:13,color:bright?gold:white,r:big?360:kind==='slam'?172:82});
  }
  present(now,game,delta,countdown=0,force=false){
    const elapsed=this.clock.take(now,delta,display.fps,force);
    if(elapsed!==null)this.draw(game,elapsed,countdown);
  }
  celebrate(game,winner,ms,delta){
    // Tick only presentation. No further simulation, inputs or rewards.
    const frames=ms*60/1000,slow=frames<=32?delta*.35:delta;
    if(display.particles&&winner&&!winner.respawn&&!game.online&&ms>=(this.nextBurst||0)){
      this.nextBurst=ms+50;
      for(let i=0;i<15;i++){
        const angle=Math.random()*tau,power=6+Math.random()*16;
        this.fx.push({x:winner.x,y:winner.y-40*bodyScale(winner),vx:Math.cos(angle)*power,vy:Math.sin(angle)*power-7,
          life:60,max:60,color:'#ffd700f2',r:5});
      }
    }
    finishArt(game,slow);
    this.draw(game,slow,0,{winner,delta});
  }
  draw(game,delta,countdown,finish) {
    const {c,w,h,cam,images}=this;
    if(!w||!h)return;
    const mobile=w<h, small=mobile||this.touch;
    const alive=game.birds.filter(b=>!b.respawn);
    // In portrait the coalition can span more than 5,000 world units.
    // Follow P1 and nearby fighters, keeping the direction to the next
    // objective visible in the HUD. Spectators see the whole battle.
    const lead=game.birds[0];
    const coalition=game.finalCore&&game.phase<4||game.e?.finale==='united';
    const focusGroup=mobile&&coalition&&!lead.respawn?
      alive.filter(b=>Math.abs(b.x-lead.x)<850):alive;
    const xs=focusGroup.map(b=>b.x),ys=focusGroup.map(b=>b.y);
    if(focusGroup!==alive){
      const goal=game.targetPoint||game.target(lead);
      if(goal&&goal!==game.ghost){
        xs.push(lead.x+clamp(goal.x-lead.x,-850,850));
        ys.push(goal.y);
      }
    }
    if(!finish)game.route?.frame(xs,ys,mobile);
    const a=game.arena;
    const focusX=xs.length?(Math.min(...xs)+Math.max(...xs))/2:a.center;
    const focusY=ys.length?(Math.min(...ys)+Math.max(...ys))/2:0;
    const cx=game.escape?focusX+301:a.classic?0:focusX,cy=game.escape?0:a.classic?0:focusY;
    const left=Math.min(cx-520,...xs),right=Math.max(cx+520,...xs);
    const giants=alive.filter(b=>b.nullRock);
    const top=Math.min(cy-620,...ys.map(y=>y-200),...giants.map(b=>b.y-b.size*178));
    const bottom=Math.max(cy,...ys,...giants.map(b=>b.y+44*b.size))+80;
    const targetScale=Math.min(w/(right-left+370),h*(small?.72:.8)/(bottom-top+100));
    const lerp=cam.scale?1-Math.exp(-delta*.13):1;
    const focus=finish?.winner;
    if(focus&&!focus.respawn){
      const zoom=1.05*Math.max(w/1920,h/1080);
      cam.scale+=(zoom-cam.scale)*(cam.scale?1-.94**finish.delta:1);
      const width=Math.min(3000,w*.5/cam.scale),height=Math.min(1500,h*.5/cam.scale);
      const ease=1-.9**finish.delta;
      cam.x+=(clamp(focus.x,width-3000,3000-width)-cam.x)*ease;
      cam.y+=(clamp(focus.y-40*bodyScale(focus),height-a.origin,3000-height-a.origin)-cam.y)*ease;
    }else{
      cam.x+=((left+right)*.5-cam.x)*lerp;
      cam.y+=((top+bottom)*.5-cam.y)*lerp;
      cam.scale+=(targetScale-cam.scale)*lerp;
    }
    this.age+=delta;
    const t=this.age/60;
    if(this.call) this.call.life-=delta;
    const centerY=h*(mobile?.42:small?.515:.475);
    c.save();c.translate(w*.5,centerY);
    if(this.stageTick!==game.ticks){
      this.stageTick=game.ticks;
      if(display.shake&&!this.quiet)this.shake=Math.max(this.shake,a.stage.shakeIntensity);
    }
    if(display.shake&&this.shake>.4&&!this.quiet)c.translate(Math.sin(this.age*13)*this.shake,Math.cos(this.age*19)*this.shake*.6);
    this.shake*=Math.pow(.81,delta);
    c.scale(cam.scale,cam.scale);
    c.translate(-cam.x,-cam.y);
    const viewport={left:cam.x-w*.5/cam.scale,top:cam.y-centerY/cam.scale,width:w,height:h,scale:cam.scale};
    if(!game.escape){
      a.stage.draw(c,game,viewport,display.ambient&&!this.quiet,display.particles&&!this.quiet);
      stagePickup(c,a,t);
    }
    if(game.solo)soloWorld(c,game,images.island,cam);
    powers(c,game,t);
    // Draw P1 last so a teammate cannot hide the player.
    const order=game.solo?alive.slice().reverse():alive;
    for(const b of order)if(b.floor)circle(c,'#05112161',b.x,b.y,49,8);
    drawFighters(c,game,order,images,display.particles,display.particles&&!this.quiet,viewport);
    // Solo already draws a stacked nameplate for each fighter, including
    // Classic fighters that use percentage instead of a stamina bar.
    if(!game.solo)for(const b of order)drawTag(c,b,game.mode);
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
    if(display.particles&&!this.quiet){
      const f=this.flash,t=f?14-f.life:0;
      const whiteFlash=Math.max(a.stage.flashAlpha||0,f?f.alpha*.89**t:0);
      const redFlash=Math.max(a.stage.redFlashAlpha||0,f?f.alpha*.55*.86**t:0);
      for(const [alpha,color] of [[whiteFlash,'#fff'],[redFlash,'#ff2110']]){
        if(alpha>.005){c.save();c.globalAlpha=alpha;c.fillStyle=color;c.fillRect(0,0,w,h);c.restore();}
      }
    }
    if(this.flash&&(this.flash.life-=delta)<=0)this.flash=null;
    if(finish)return;
    if(game.solo)soloHud(c,w,h,game,small,cam);
    else hud(c,w,h,game,images,small);
    if(countdown<=0&&game.killFeed?.length)matchFeed(c,w,h,game,small);
    if(countdown>0||game.introFrames&&game.ticks<40){
      const count=game.introFrames?countdown:countdown-32,period=game.introFrames?60:44;
      const txt=count>0?Math.ceil(count/period):'FIGHT!';
      const pulse=1+.15*Math.pow((count%period)/period,4);
      label(c,txt,w/2,h*.41,Math.min(w*.25,h*.2)*pulse,gold);
    }else if(this.call && this.call.life>0) {
      label(c,this.call.text,w/2,h*(small?.25:.18),Math.min(w*.06,h*.067,1.45*w/this.call.text.length),gold);
    }
  }
}
