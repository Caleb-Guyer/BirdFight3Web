import {length,gaps,floorY,terrain,collapseDistance,threat} from './escape.js';
import {clamp} from '../match.js';

// The camera follows Pigeon 520 units from the left in the 1920 × 1080 view.
// Keep the same look-ahead proportion in portrait, above the touch controls.
export function frameEscape(cam,b,w,h,centerY){
  const portrait=w<h;
  cam.scale=Math.min(w/(portrait?1080:1920),h/1080);
  const span=w/cam.scale;
  const left=clamp(b.x-520*span/1920,0,Math.max(0,length-span));
  cam.x=left+span/2;
  cam.y=540-floorY+(centerY-h*(portrait?.44:.5))/cam.scale;
}

function line(c,x,y,u,v,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function polygon(c,color,...xy){
  c.fillStyle=color;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.closePath();c.fill();
}
function oval(c,color,x,y,rx,ry){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
function gradient(g,...stops){
  for(const [offset,color] of stops)g.addColorStop(offset,color);
  return g;
}
function panel(c,x,y,w,h,fill,stroke,r=8){
  c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=2;
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke();
}
const signs=[[1500,'CROWN CORE'],[7200,'FAULT GALLERY'],[13200,'OLD MIGRATION WAY'],[19000,'SURFACE BREACH']];

function tunnel(c,left,right,t){
  const exit=length-250;
  if(exit<right+1500){
    const glow=gradient(c.createRadialGradient(exit,430,0,exit,430,760*(.92+Math.sin(t*1.7)*.06)),
      [0,'#fffde7f5'],[.18,'#ffe082a8'],[.52,'#80deea30'],[1,'#80deea00']);
    oval(c,glow,exit,460,760,710);
    polygon(c,'#fff8e1d1',exit-105,85,exit+115,85,exit+420,floorY,exit-390,floorY);
  }
  for(let i=0;i<20;i++){
    const x=i*1240+left*.78-520,w=520+i%3*130,h=590-i%3*45;
    if(x<right&&x+w>left)oval(c,x+w>exit-380?'#0b0d1b55':'#0b0d1b',x+w/2,190+i%4*72+h/2,w/2,h/2);
  }
  for(let i=0;i<14;i++){
    const x=i*1760+left*.58;
    if(x<left-280||x>right+280)continue;
    c.lineWidth=18;c.strokeStyle='#57485f3b';
    c.beginPath();c.ellipse(x,525,280,355,0,-Math.PI*.93,-Math.PI*.07);c.stroke();
  }
  for(let i=0;i<46;i++){
    const x=i*520+left*.28,r=(165+i%4*48)/2;
    if(x<left-r||x>right+r)continue;
    polygon(c,'#211c2b',x-r,-10,x,135+i*47%240,x+r,-10);
  }
  for(let i=0;i<32;i++){
    const x=i*730+left*.45,dy=Math.sin(t*.35+i)*7+i%5*85;
    if(x<right&&x+310>left)line(c,x,210+dy,x+170+i%3*70,285+dy,'#7e6a852e',3);
  }
  for(let i=0;i<18;i++){
    const x=980+i*1280;
    if(x<left-260||x>right+260)continue;
    line(c,x-150,floorY,x-105,330+i%3*55,'#46515b8a',15);
    line(c,x+150,floorY,x+92,345+i%4*48,'#46515b8a',15);
    c.strokeStyle='#75838d59';c.lineWidth=5;c.beginPath();
    c.ellipse(x,387.5+i%3*35,145,117.5,0,-Math.PI*.98,-Math.PI*.02);c.stroke();
    c.fillStyle='#d6a72d61';c.fillRect(x-126,floorY-18,32,6);c.fillRect(x+92,floorY-18,32,6);
  }
  c.textAlign='center';c.font='bold 17px Consolas, monospace';c.textBaseline='alphabetic';
  for(const [x,name] of signs){
    if(x<left-300||x>right+300)continue;
    panel(c,x-135,510,270,52,'#090d15e0',x===19000?'#ffe082bb':'#607d8bbb',4);
    c.fillStyle=x===19000?'#ffe082d6':'#b0bec5d6';c.fillText(name,x,543);
  }
}

function drawFloor(c,g,left,right,pulse,bottom){
  // Draw the same grade and exact gap endpoints as the collision sampler.
  for(let x=Math.floor(left/52)*52-52;x<right+52;x+=52){
    const y=terrain(x+26),next=terrain(x+78);
    if(!Number.isFinite(y))continue;
    const end=Number.isFinite(next)?next:y;
    polygon(c,x%208?'#292330':'#302938',x,y,x+54,end,x+54,bottom,x,bottom);
    line(c,x,y,x+54,end,'#71627ac2',4);
    if(x/52%4===1){
      line(c,x+17,y+7,x+31,y+25,'#121018d6',2);
      line(c,x+31,y+25,x+24,y+43,'#121018d6',2);
    }
  }
  for(let x=Math.floor(left/840)*840+90;x<right+100;x+=840){
    const y=terrain(x);
    if(Number.isFinite(y))polygon(c,'#80deea57',x-34,y-34,x+4,y-18,x-34,y-2,x-16,y-18);
  }
  for(const [x,w] of gaps){
    if(x>right+55||x+w<left-55)continue;
    c.fillStyle='#020207';c.fillRect(x,-4,w,bottom+10);
    const mid=x+w/2,glow=gradient(c.createRadialGradient(mid,160,0,mid,160,w*.7),
      [0,'rgba(255,109,0,'+(.35+pulse*.16)+')'],[.55,'#d5000029'],[1,'#d5000000']);
    oval(c,glow,mid,205,w/2+55,150);
    line(c,x-8,4,x+35,42,'#ff8a6547',4);line(c,x+w+8,4,x+w-32,48,'#ff8a6547',4);
  }
  for(const {left:x,right:end,h,y} of g.rocks){
    if(end<left||x>right)continue;
    const w=end-x;
    const fill=gradient(c.createLinearGradient(x,y,end,0),[0,'#5e5266'],[.48,'#3b3442'],[1,'#211d29']);
    polygon(c,fill,x,0,x+w*.42,y,end,y+h*.18,x+w*.84,0);
    line(c,x+w*.42,y,x+w*.84,0,'#9a899f9e',4);
    line(c,x+w*.42,y,x+w*.55,y+h*.42,'#17131db8',3);
    line(c,x+w*.55,y+h*.42,x+w*.35,y+h*.67,'#17131db8',3);
  }
}

export function drawEscape(c,g,view,ambient,particles){
  const left=view.left-24,right=view.left+view.width/view.scale+24;
  const top=view.top-24,bottom=view.top+view.height/view.scale+24;
  const t=ambient?g.ticks/60:0,pulse=.5+.5*Math.sin(t*8);
  c.save();
  c.fillStyle=gradient(c.createLinearGradient(0,-floorY,0,1080-floorY),
    [0,'#050714'],[.58,'#171324'],[1,'#2a182a']);
  c.fillRect(left,top,right-left,bottom-top);
  c.translate(0,-floorY);
  tunnel(c,left,right,t);
  c.translate(0,floorY);
  drawFloor(c,g,left,right,pulse,bottom);
  const x=g.front;
  if(x+310>left){
    c.fillStyle=gradient(c.createLinearGradient(x-360,0,x+250,0),
      [0,'#27080be0'],[.58,'#b71c1c85'],[.82,'rgba(255,109,0,'+(.62+pulse*.18)+')'],[1,'#ff6d0000']);
    c.fillRect(left,top,x+310-left,bottom-top);
    line(c,x+18,top,x+18,bottom,'rgba(255,243,224,'+(.46+pulse*.28)+')',8+pulse*8);
    c.lineCap='round';
    for(let i=0;i<14;i++){
      const y=(i*107+t*(180+i*13))%1040-floorY;
      line(c,x+22,y,x+77+i%5*25,y-22-i%4*9,i%3?'#ff8a6594':'#fff8e194',3+i%3);
    }
  }
  if(particles)for(let i=0;i<42;i++){
    const px=(i*941+t*(65+i%5*17))%(length+900);
    if(px<left-80||px>right+80)continue;
    const py=(i*137+t*(95+i%4*24))%760-floorY,r=2.5+i%4*1.5;
    oval(c,i%5?'#b0bec538':'#ffcc8056',px,py,r,r*1.45);
  }
  const b=g.birds[0],y=b.y-40,speed=Math.abs(b.vx),dir=b.vx>=0?-1:1;
  const glow=gradient(c.createRadialGradient(b.x,y,0,b.x,y,118),
    [0,'#fff8e129'],[.48,'#80deea14'],[1,'#80deea00']);
  oval(c,glow,b.x,y,118,118);
  if(particles&&speed>3.5)for(let i=0;i<5;i++){
    const py=y-35+i*18,len=(28+i*11)*Math.min(1,speed/10.8);
    line(c,b.x+dir*48,py,b.x+dir*(48+len),py,i%2?'#80deea3d':'#e1f5fe3d',3+i*.35);
  }
  if(particles&&b.floor&&speed>1.5)for(let i=0;i<4;i++){
    const drift=(g.ticks*(5+i)+i*19)%46;
    oval(c,'#b0bec533',b.x+dir*(36+drift),b.y-5-i*5,4.5+i,2.5+i*.5);
  }
  c.restore();
}

export function shakeEscape(c,g,scale){
  const danger=clamp(1-collapseDistance(g)/780,0,1),shake=danger*danger*7*scale;
  c.translate(Math.sin(g.ticks/60/.013)*shake,Math.cos(g.ticks/60/.017)*shake*.55);
}

export function escapeHud(c,w,h,g,buttons){
  const small=w<780||h<460,portrait=w<h;
  const size=clamp(Math.min(w/74,h/42),12,25),gap=size*.55;
  // Leave room for the fixed sound, fullscreen and pause buttons.
  const x=Math.max(9,w*.028),y=portrait?60:Math.max(8,h*.042);
  const avail=w-x*2-(portrait?0:Math.max(145,w*.135));
  const width=Math.min((avail-gap)/2,size*22),height=size*(small?3.85:5.6);
  const other=x+avail-width,progress=clamp(g.birds[0].x/length,0,1);
  const heat=threat(g),hot=heat>.62,warning=heat>.78;
  c.save();
  function label(s,u,v,scale,color,align='left'){
    c.font='bold '+size*scale+'px Barlow, Arial, sans-serif';
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.fillText(s,u,v,width-2*gap);
  }
  function bar(x,ratio,color){
    const w=width-2*gap,h=size*.56;
    c.fillStyle='#263447';c.fillRect(x+gap,y+height-gap-h,w,h);
    c.fillStyle=color;c.fillRect(x+gap,y+height-gap-h,w*ratio,h);
  }
  panel(c,x,y,width,height,'#02050bdc','#80deea');
  panel(c,other,y,width,height,'#02050bdc',hot?'#ff7043':'#78909c');
  label(small?'THE LAST FLIGHT':'THE LAST FLIGHT  •  ESCAPE THE COLLAPSE',
    x+gap,y+height*.2,small?.86:.83,'#80deea');
  label('TIME  '+Math.max(0,Math.ceil(g.time/60))+'    ROUTE  '+Math.floor(progress*100)+'%',
    x+gap,y+height*.51,1,'#fff');
  bar(x,progress,gradient(c.createLinearGradient(x,0,x+width,0),[0,'#26c6da'],[1,'#ffe082']));
  const [l,r,j,a,s,grab]=buttons||[];
  const inputs=small||!l?'COLLAPSE':'MOVE '+l+'/'+r+'   FLY '+j+'   ATTACK '+a+'   SPECIAL '+s+'   GRAB '+grab;
  label(inputs,other+width-gap,y+height*.2,small?.86:.76,'#eceff1','right');
  label(warning?'THE BLAST IS CLOSING':'FULL PIGEON MOVESET ACTIVE',other+width-gap,y+height*.51,
    warning?1:.88,hot?'#ff8a65':'#b0bec5','right');
  bar(other,heat,'#ff5722');
  c.restore();
}
