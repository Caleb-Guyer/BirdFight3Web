// Web equivalents of the desktop directional kits. Skill movement, contact and
// persistent objects use the same fixed ticks and damage path as normal attacks.
import { ATTACK, SPECIAL, UP, DOWN, GRAB, clamp, start, release, meter } from './match.js';
const abs=Math.abs;
const distance=(b,o)=>Math.hypot(b.x-o.x,b.y-o.y);
const heal=(b,n)=>b.percent=Math.max(0,b.percent-n);
const skill=(b,type,duration,data={})=>start(b,type,duration,{skill:true,...data});
const cast=(b,frames=13)=>skill(b,'cast',frames);
const swing=(b,damage,force,reach,extra={})=>skill(b,'sweep',21,{
  delay:5,active:6,damage,force,reach,angle:-.49,...extra});
const dash=(b,speed,duration,damage,force,extra={})=>{
  b.vx=b.facing*speed;
  return skill(b,'drive',duration,{speed,damage,force,reach:111,angle:-.45,...extra});
};
function orb(g,b,kind,speed,damage,force,extra={}) {
  const obj={use:b.cast,id:b.id,kind,x:b.x+b.facing*46,y:b.y-44,vx:b.facing*speed,vy:0,
    life:90,r:19,damage,force,age:0,angle:-.48,...extra};
  g.objects.push(obj);return obj;
}
function place(b,kind,life=370) {
  b.anchor={use:b.cast,kind,x:b.x,y:b.y,life,age:0};
  cast(b);
}
function volley(g,b,kind,n,damage,speed,spread=1.7){
  for(let i=0;i<n;i++)orb(g,b,kind,speed,damage,7,{vy:(i-(n-1)/2)*spread,x:b.x+b.facing*(45-i*22)});
}
const lift={
  pigeon:[19,15,9],falcon:[16,19,12],phoenix:[24,15,11],hummingbird:[15,25,9],
  turkey:[26,13,14],rooster:[18,15,12],roadrunner:[22,16,10],shoebill:[25,13,16],
  mockingbird:[23,15,9],razorbill:[21,16,11],grinchhawk:[25,15,14],vulture:[28,13,10],
  opiumbird:[22,15,10],titmouse:[15,23,8],bat:[20,16,11],pelican:[29,13,13],
  heisenbird:[24,14,12],raven:[22,16,11],goose:[24,15,13],kiwi:[18,20,12],pterodactyl:[18,20,12]
};
function recover(g,b,o){
  const key=b.key;
  let [frames,speed,damage]=lift[key];
  if(key==='rooster'){speed+=b.followers*2;b.followers=Math.max(0,b.followers-1);}
  if(key==='bat'&&b.hang){damage+=8;speed+=3;}
  if(key==='titmouse'&&o.mark)damage+=7;
  if(key==='raven'&&b.anchor){
    b.x=b.anchor.x;b.y=b.anchor.y;b.anchor=null;damage+=7;
  }
  if(key==='mockingbird'&&b.anchor && distance(b,b.anchor)<420)speed+=5;
  if(key==='pelican')speed-=b.cargo;
  if(b.resource>=25){b.resource-=25;damage+=5;}
  if(key==='goose'||key==='vulture')volley(g,b,key==='goose'?'flock':'crow',2,4,6,4);
  b.hang=0;b.floor=null;b.canRise=false;b.double=false;
  b.vx=b.facing*(key==='falcon'?5.5:3);b.vy=-speed;
  skill(b,'lift',frames,{speed,reach:key==='shoebill'?141:100,damage,force:12,angle:-1.3,
    pulses:key==='phoenix'?3:1});
  g.emit('lift',b);
}
function neutral(g,b,o,key,q=0) {
  const dx=(o.x-b.x)*b.facing;
  switch(key) {
    case 'pigeon':swing(b,9+q*10,8+q*7,149+q*145,{active:8+q*10});break;
    case 'eagle':case 'falcon':
      volley(g,b,'egg',1+Math.min(3,Math.floor(q*4)),key==='falcon'?5:6,key==='falcon'?15.2:13.2,key==='falcon'?1.55:.62);cast(b,13);break;
    case 'penguin':dash(b,14,24,13,12);break;
    case 'phoenix':heal(b,Math.round(q*9));swing(b,10+q*9,11+q*4,135+q*120,{radial:true,delay:2});break;
    case 'hummingbird':swing(b,4,4,145,{pulses:4,active:16,duration:26,delay:2});break;
    case 'turkey':swing(b,12+q*10,12+q*5,132+q*65,{radial:true,delay:2});break;
    case 'rooster':
      if(b.followers>=4)orb(g,b,'chick',9,6,7,{home:true});
      else b.followers++;
      cast(b);break;
    case 'roadrunner':
      swing(b,8+b.momentum*.18,7+b.momentum*.11,135+b.momentum,{delay:2,radial:true});
      b.momentum=0;break;
    case 'shoebill':skill(b,'stare',29,{damage:16,force:13,reach:800,delay:16,active:4});break;
    case 'mockingbird':
      if(b.copy && b.copy!=='mockingbird'){neutral(g,b,o,b.copy,.55);return;}
      if(dx>0&&dx<380&&abs(o.y-b.y)<165){o.vx=b.facing*17;o.stun=10;g.emit('dash',o);}
      cast(b);break;
    case 'razorbill':
      volley(g,b,'blade',2+Math.round(q*4),6,12,2);
      swing(b,7+8*q,9+4*q,132+q*75,{radial:true});break;
    case 'grinchhawk':swing(b,9,5,242,{steal:true,delay:10});break;
    case 'vulture':
      b.followers=Math.min(3,b.followers+1);b.followerUse=b.cast;
      orb(g,b,'crow',6,6,7,{home:true,life:135,vy:-5});cast(b);break;
    case 'opiumbird':case 'heisenbird':{
      const full=b.resource>=25;
      if(full)b.resource-=25;
      orb(g,b,key==='heisenbird'?'crystal':'mist',3.7,full?11:6,7,{r:full?72:50,life:138,full});
      cast(b);break;
    }
    case 'titmouse':orb(g,b,'note',12,7,6,{r:37});cast(b,10);break;
    case 'bat':orb(g,b,'echo',16,9,8,{r:26});cast(b);break;
    case 'pelican':swing(b,10,6,205,{snare:true,active:9});break;
    case 'raven':orb(g,b,'quill',14,10,7,{r:17});cast(b);break;
    case 'goose':swing(b,9+q*11,10+q*10,205+q*235,{honk:true,active:9});break;
    case 'kiwi':swing(b,4,4,142,{pulses:3,active:13,duration:22,delay:2});break;
    case 'pterodactyl':swing(b,5,15,263,{delay:8,active:7});break;
  }
}
function side(g,b,o,key,q=0){
  switch(key){
    case 'pigeon':dash(b,15,18,13,11);break;
    case 'falcon':dash(b,17+13*q,15+Math.round(9*q),12+8*q,11+q*6);break;
    case 'phoenix':orb(g,b,'fire',13,13,11,{vy:b.floor?0:4,life:45,r:26});cast(b);break;
    case 'hummingbird':dash(b,32,12,10,10);b.invuln=5;break;
    case 'turkey':dash(b,10,43,18,14,{heldRun:true});break;
    case 'rooster':{
      const stocked=b.followers>0;
      if(stocked)b.followers--;
      orb(g,b,'chick',stocked?14:7,stocked?14:5,stocked?13:5,{home:stocked});
      cast(b);break;
    }
    case 'roadrunner':dash(b,21+b.momentum*.11,22,11+b.momentum*.13,11+b.momentum*.07,{bounce:true});b.momentum=0;break;
    case 'shoebill':swing(b,21,16,242,{delay:12,duration:35});b.vx=b.facing*9;break;
    case 'mockingbird':swing(b,10+q*13,10+q*9,154+q*130,{radial:true,delay:6});break;
    case 'razorbill':dash(b,19,15,14,12,{dy:4});b.airCut=!b.floor;break;
    case 'grinchhawk':dash(b,14,24,19,15,{reach:138});break;
    case 'vulture':dash(b,13,26,10+b.followers*2,12,{dy:-1});break;
    case 'opiumbird':case 'heisenbird':{
      const fuel=b.resource>=25;
      if(fuel)b.resource-=25;
      dash(b,15,19,fuel?16:10,fuel?14:8,{fuel,brake:true});break;
    }
    case 'titmouse':dash(b,20,14,o.mark?15:9,o.mark?13:7,{brake:true});break;
    case 'bat':dash(b,21,15,b.hang?21:13,b.hang?17:11,{dy:b.hang?6:0});break;
    case 'pelican':dash(b,10+b.cargo*2,23,14+b.cargo*4,12+b.cargo*3);b.cargo=0;break;
    case 'raven':
      if(b.anchor){b.x=b.anchor.x;b.y=b.anchor.y;b.floor=null;b.anchor=null;swing(b,21,17,199,{radial:true,delay:1});}
      else {b.x+=b.facing*Math.min(260,abs(o.x-b.x)+60);b.facing*=-1;swing(b,o.mark?19:12,12,150,{radial:true,delay:1});}
      b.invuln=7;break;
    case 'goose':dash(b,12.5,20,16,14,{reach:137});break;
    case 'kiwi':dash(b,15,18,14,13);b.invuln=b.floor?10:2;break;
    case 'pterodactyl':dash(b,19,15,15,13,{reach:154,narrow:true});break;
  }
}
function down(g,b,o,key){
  switch(key){
    case 'pigeon':case 'kiwi':case 'phoenix':
      if(!b.floor){b.vy=20;skill(b,'plunge',84,{damage:16,force:13,angle:1.25,reach:95});}
      else {
        for(const vx of [-10,10])orb(g,b,key==='phoenix'?'fire':'rock',vx,14,12,{x:b.x,r:31,life:key==='phoenix'?62:37});
        swing(b,12,12,105,{radial:true});
      }
      break;
    case 'falcon':b.vy=b.floor?-11:14;b.floor=null;skill(b,'plunge',68,{damage:19,force:16,angle:1.15,reach:90,delay:6});break;
    case 'hummingbird':place(b,'nectar');break;
    case 'turkey':
      if(b.floor)place(b,'feast');
      else {b.vy=20;skill(b,'plunge',72,{damage:16,force:13,angle:1.15,reach:99});}
      break;
    case 'rooster':b.followers=Math.min(4,b.followers+g.objects.filter(p=>p.kind==='chick'&&p.id===b.id).length);
      g.objects=g.objects.filter(p=>p.kind!=='chick'||p.id!==b.id);swing(b,5+b.followers*2,9,150,{radial:true});break;
    case 'roadrunner':place(b,'road',300);break;
    case 'shoebill':case 'razorbill':skill(b,'counter',key==='shoebill'?42:24);break;
    case 'mockingbird':place(b,'lounge',550);if(distance(b,o)<330)b.copy=o.key;break;
    case 'grinchhawk':place(b,'gift');break;
    case 'vulture':place(b,'bone',112);break;
    case 'opiumbird':place(b,'lotus');break;
    case 'heisenbird':place(b,'node');break;
    case 'titmouse':
      if(b.anchor){
        if(distance(b.anchor,o)<206)g.hit(b,o,18,15,-.92,'seeds',{use:b.cast});
        g.emit('slam',b,'',b.anchor.x,b.anchor.y);b.anchor=null;cast(b);
      }else place(b,'seed');
      break;
    case 'bat':{
      const roof=g.arena.floors.filter(p=>p.left<b.x && p.right>b.x && p.y<b.y-60 && p.y>b.y-265).sort((x,y)=>y.y-x.y)[0];
      if(roof){b.hang=155;b.vx=b.vy=0;b.floor=null;b.y=roof.y+119;b.canRise=true;}
      else {b.vy=20;skill(b,'plunge',58,{damage:14,force:13,angle:.9,reach:102});}
      break;
    }
    case 'pelican':swing(b,10+b.cargo*6,12+b.cargo*3,130+55*b.cargo,{radial:true,low:true});b.cargo=0;break;
    case 'raven':place(b,'route',620);break;
    case 'goose':place(b,'nest',390);break;
    case 'pterodactyl':dash(b,10,24,0,0,{catchBird:true,dy:6});break;
  }
}

export function useMove(g,b,o,way,ultimate){
  const key=b.key;
  if(ultimate){
    b.ult=0;b.hang=0;b.vx=b.vy=0;
    g.emit('call',b,b.profile.moves[4].toUpperCase());
    if(key==='pterodactyl'){
      b.facing=Math.sign(o.x-b.x)||b.facing;
      dash(b,17,28,0,0,{catchBird:true,ultimate:true,dy:clamp((o.y-b.y)/16,-9,9)});
    }else {
      const duration={falcon:44,roadrunner:46,phoenix:66,shoebill:70,kiwi:68}[key]||92;
      b.invuln=duration;
      skill(b,'ultimate',duration,{fixed:true,x:b.x,y:b.y,tx:o.x,ty:o.y});
    }
    return true;
  }
  if(b.cooldown[way] || (way==='up'&&!b.canRise) || (way==='side'&&key==='razorbill'&&b.airCut))return false;
  b.cooldown[way]=way==='up'?0:way==='down'?48:way==='side'?38:32;
  const charge=way==='neutral'&&['pigeon','phoenix','falcon','turkey','razorbill','goose'].includes(key)||
    way==='side'&&['mockingbird','falcon'].includes(key);
  if(charge){skill(b,'focus',way==='neutral'?48:42,{way});b.vx*=.4;}
  else if(way==='up')recover(g,b,o);
  else if(way==='side')side(g,b,o,key);
  else if(way==='down')down(g,b,o,key);
  else neutral(g,b,o,key);
  if(way!=='down')b.hang=0;
  g.emit(way==='side'?'dash':'swing',b);
  return true;
}

// Each ultimate runs a fixed sequence, with no render-clock or audio dependency.
function ultimate(g,b,o,m){
  const t=m.t, key=b.key, end=t===m.duration-1;
  const near=distance(b,o), dir=Math.sign(o.x-b.x)||b.facing;
  const strike=(damage,force,angle=-.62)=>g.hit(b,o,damage,force,angle,'ultimate',{use:b.cast});
  const summon=(kind,vx,dy,damage,force)=>orb(g,b,kind,0,damage,force,{
    x:o.x-vx*25,y:o.y-44-dy*25,vx,vy:dy,life:60,r:28});
  const inward=(radius,pull)=>{
    if(near<radius&&!o.invuln&&!o.held){o.vx-=dir*pull;o.vx=clamp(o.vx,-12,12);o.slow=12;}
  };
  switch(key){
    case 'pigeon':
      if(t%7===2)for(let j=-2;j<=2;j++)orb(g,b,'seed',0,8,10,{x:m.x+j*122,y:m.y+60,vx:j*2,vy:-11,life:89,r:24,angle:-1.24});
      b.y=Math.max(m.y-340,b.y-5);
      if(end&&near<505)strike(18,17,-1.26);
      break;
    case 'falcon':case 'roadrunner':{
      if(t===1){b.facing=dir;m.catchX=o.x;m.catchY=o.y;}
      if(t>9 && !m.caught) {
        b.x+=b.facing*(key==='falcon'?34:27);
        if(key==='falcon')b.y+=clamp(m.catchY-b.y,-16,16);
        if(near<126&&!o.invuln){m.caught=true;strike(8,2);g.emit('dash',b);}
      }
      if(m.caught && !o.invuln){o.x=b.x+b.facing*70;o.y=b.y;o.vx=o.vy=0;o.stun=3;}
      if(end && m.caught)strike(26,23);
      if(!m.caught&&t>=32){b.invuln=0;release(b,20);}
      break;
    }
    case 'phoenix':
      if(t===25){heal(b,28);g.emit('spawn',b);}
      if(t===47){g.emit('slam',b);if(near<485)strike(32,23);}
      break;
    case 'hummingbird':case 'razorbill':case 'bat':case 'raven':case 'kiwi':{
      const seq=key==='kiwi'?16:21;
      if(t%seq===5){
        const sign=Math.floor(t/seq)%2?1:-1;
        const range=key==='raven'&&o.mark?1200:key==='kiwi'?430:760;
        if(near<range){
          b.x=o.x+sign*90;b.y=key==='kiwi'?m.y:o.y;b.facing=-sign;
          g.emit('dash',b);if(abs(o.y-b.y)<175)strike(5,3);
          if(key==='razorbill')orb(g,b,'blade',14,4,3,{life:40});
        }
      }
      if(end&&near<335){g.emit('slam',b);strike(key==='raven'&&o.mark?27:20,21);}
      break;
    }
    case 'turkey':case 'pelican':case 'opiumbird':case 'heisenbird':{
      const radius=key==='pelican'?585:key==='turkey'?525:625;
      if(t<78)inward(radius,key==='pelican'?3:1.9);
      if(t===45 && near<radius){o.slow=125;strike(9,3);if(key==='heisenbird')o.brittle=135;}
      if(t===82 && near<radius){g.emit('slam',b);strike(25,22,key==='pelican'?-1.16:-.57);}
      break;
    }
    case 'shoebill':
      if(t===42){g.emit('slam',b);if(abs(o.y-m.ty)<138&&abs(o.x-m.x)<1350)strike(35,24);}
      break;
    case 'grinchhawk':
      if(t%12===1 && t<60)summon('gift',0,17,7,6);
      if(t===64)orb(g,b,'sleigh',0,25,21,{vx:dir*24,x:b.x-dir*160,y:o.y-40,r:85});
      break;
    case 'mockingbird':case 'rooster':case 'titmouse':case 'goose':case 'vulture':{
      const kinds={mockingbird:'shadow',rooster:'chick',titmouse:'swift',goose:'flock',vulture:'crow'};
      const gap={mockingbird:26,rooster:7,titmouse:11,goose:13,vulture:10}[key];
      if(t%gap===1 && t<76){
        const index=Math.floor(t/gap), last=t+gap>=76;
        const vx=(key==='goose'?dir:index%2?-1:1)*14;
        const dy=key==='goose'?0:index%2?5:-5;
        summon(kinds[key],vx,dy,last?20:key==='mockingbird'?12:5,last?20:5);
      }
      break;
    }
  }
}
export function advanceMove(g,b,o,m,mask,pressed,dir){
  const {type,t,duration}=m;
  if(type==='focus'){
    b.vx*=.69;if(dir)b.facing=dir;
    if(t>=duration||!(mask&SPECIAL)){
      const q=t/duration;
      if(m.way==='neutral')neutral(g,b,o,b.key,q);else side(g,b,o,b.key,q);
      b.cooldown[m.way]=35+12*q;g.emit('swing',b);
    }
    return;
  }
  if(type==='drive'){
    b.vx=m.speed*b.facing;
    if(!b.floor && m.dy!==undefined)b.vy=m.dy;
    if(m.bounce&&t===13)b.facing*=-1;
    if(m.heldRun&&t>=11&&!(mask&SPECIAL)){release(b,8);b.vx*=.3;return;}
  }else if(type==='lift'){
    b.vx=b.vx*.82+dir*(b.key==='bat'?1.8:1.25);
    b.vy=-m.speed;
    if(b.key==='pelican' && (mask&DOWN)&&t>7){
      skill(b,'plunge',76,{damage:20,force:16,angle:1,reach:118});return;
    }
  }else if(type==='plunge'){
    if(t>=(m.delay||0))b.vy=22;
    b.vx=b.vx*.85+dir*.64;
  }else if(type==='carry'){
    if(!o.held){release(b,12);return;}
    if(m.ultimate){
      b.vy=t<12?-12:25;
      if(t>=12 && b.floor){
        o.held=0;g.hit(b,o,33,24,-.91,'ultimate',{use:b.cast});g.emit('slam',b);release(b,15);return;
      }
    }else{
      b.vy=-5.5;b.vx=dir*4.2;
      if(t>4 && (!(mask&SPECIAL)||pressed&(ATTACK|GRAB)||t>=duration)){
        if(dir)b.facing=dir;
        o.held=0;o.x=b.x+b.facing*68;
        g.hit(b,o,13,14,mask&UP?-1.3:mask&DOWN?1.17:-.51,'throw',{use:b.cast});release(b,12);return;
      }
    }
  }else if(type==='ultimate')ultimate(g,b,o,m);
  else if(type==='counter'&&t>9 && !(mask&SPECIAL)){release(b,11);return;}
  else b.vx*=.8;
  if(b.move===m && t>=duration) {
    if(type==='drive')b.vx*=.3;
    if(type==='carry')o.held=0;
    if(type==='ultimate'){b.floor=null;b.vx=0;b.vy=0;}
    release(b,type==='drive'?9:type==='ultimate'?12:4);
  }
}
export function skillContact(g,b,o,m,hits) {
  if(!m.damage&&!m.catchBird)return;
  const dx=(o.x-b.x)*b.facing,dy=o.y-b.y;
  const age=m.t-(m.delay||0), pulses=m.pulses||1;
  if(age<0||age>=(m.active||m.duration))return;
  const wave=Math.floor(age/((m.active||m.duration)/pulses));
  if(m.lastWave===wave)return;
  const fort=g.forts[o.id];
  if(fort && abs(fort.x-b.x)<m.reach && abs(fort.y-b.y)<102){
    fort.hp-=(m.damage||7)*2; m.lastWave=wave;g.emit('ice',b,'',fort.x,fort.y-30);return;
  }
  if(o.invuln||o.respawn||o.held)return;
  if(m.type==='stare' && o.facing!==b.facing)return;
  if(m.radial||m.type==='lift'||m.type==='plunge'){
    if(abs(dx)>m.reach||abs(dy)>(m.low?202:Math.max(145,m.reach)))return;
  }else if(dx<-28||dx>m.reach||abs(dy)>(m.narrow?56:m.honk?148:92))return;
  m.lastWave=wave;
  if(m.catchBird){
    release(o);o.jump=o.downed=o.ledge=o.shieldStun=o.tumble=0;o.hopMove=o.ledgeAction=o.edge=null;
    o.lock=b.id;b.lock=o.id;o.held=m.ultimate?120:56;o.stun=0;o.guarding=false;
    b.vx*=.1;b.vy=-9;b.floor=null;
    skill(b,'carry',m.ultimate?80:42,{ultimate:m.ultimate});
    g.emit('grab',b);return;
  }
  const finisher=pulses>1 && wave===pulses-1;
  const scale=m.honk?clamp(1.25-dx/(m.reach*1.28),.39,1):1;
  const damage=finisher?m.damage+6:pulses>1?Math.min(m.damage,5):m.damage;
  const force=finisher?14:pulses>1?3:m.force;
  hits.push([b,o,damage*scale,force*scale,m.angle??-.55,m.type,{use:b.cast}]);
}
export function onLand(g,b) {
  b.airCut=false;
  if(b.move?.type==='plunge'){
    if(b.key==='turkey')g.record(b,3);
    const struck=b.move.lastWave!==undefined;
    swing(b,16,14,162,{radial:true,delay:0,active:4,hit:struck,landedPlunge:true});
    g.emit('slam',b);
  }
}
export function deflect(g,b,o,type) {
  if(type==='throw'||type==='counter'||type==='ultimate')return false;
  const nest=o.anchor?.kind==='nest'&&distance(o.anchor,o)<145&&!o.anchor.used;
  if(o.move?.type!=='counter' && !nest && !(o.key==='turkey'&&o.move?.type==='focus'&&o.move.t<17))return false;
  if(nest)o.anchor.used=true;
  o.invuln=10;release(o,6);g.emit('parry',o);
  if(distance(b,o)<310)g.hit(o,b,o.key==='shoebill'?20:15,15,-.6,'counter',{use:nest?o.anchor.use:o.cast});
  return true;
}
export function onDamage(g,b,o,type) {
  const m=b.move;
  if(type==='note'||type==='quill')o.mark=300;
  if(type==='mist'||type==='feast'||type==='nectar')o.slow=140;
  if(type==='crystal')o.brittle=160;
  if(o.brittle&&type==='drive'){o.brittle=0;o.percent+=11;}
  if(!m?.skill)return;
  if(b.key==='pelican'&&(type==='plunge'||m.landedPlunge&&type==='sweep'))g.record(b,18);
  if(m.steal)heal(b,10);
  if(m.snare)b.cargo=Math.min(3,b.cargo+1);
  if(m.brake){m.duration=m.t+1;b.vx*=.2;if(m.fuel)b.resource+=17;}
  if(type==='plunge'&&b.key==='bat'){b.vy=-15;b.canRise=true;release(b);}
  if(m.type==='stare')o.slow=126;
}
export function effects(g){
  for(const b of g.birds){
    if(b.respawn)continue;
    const o=g.target(b);
    for(const k of ['slow','mark','brittle'])if(b[k])b[k]--;
    if(b.key==='roadrunner')b.momentum=clamp(b.momentum+(abs(b.vx)>6?1.25:-.65),0,100);
    if(b.key==='vulture'&&b.followers&&g.ticks%136===0)orb(g,b,'crow',7,5,6,{home:true,vy:-4,use:b.followerUse});
    const a=b.anchor;
    if(!a)continue;
    a.age++;
    if(--a.life<=0){b.anchor=null;continue;}
    const d=distance(o,a),owner=distance(b,a);
    if(a.kind==='lounge'&&d<182)b.copy=o.key;
    if(a.kind==='lounge'&&owner<182&&a.age%24===0&&b.percent>0){
      const n=Math.min(2,b.percent);heal(b,n);g.record(b,5,Math.round(n*10));
    }
    if(a.kind==='lotus'&&owner<156)g.record(b,4);
    if(a.kind==='road'&&owner<240){b.momentum=100;b.haste=28;}
    if((a.kind==='lotus'||a.kind==='node')&&owner<156)b.resource=Math.min(100,b.resource+1.9);
    if(a.kind==='bone'&&a.age===62){
      for(let i=0;i<1+b.followers;i++)orb(g,b,'crow',0,8,11,{use:a.use,x:a.x+i*40,y:a.y-175,home:true,vy:5});
    }
    if(a.age>16 && !o.invuln && !o.respawn && d<96 && ['feast','nectar','gift'].includes(a.kind)){
      g.hit(b,o,a.kind==='gift'?19:10,12,-1.1,a.kind,{use:a.use});
      if(a.kind==='nectar')b.haste=120;
      g.emit('slam',b,'',a.x,a.y);b.anchor=null;
    }
  }
  g.objects=g.objects.filter(p=>{
    const b=g.birds[p.id],o=g.target(b,p);
    if(p.home){
      p.vx=clamp(p.vx+Math.sign(o.x-p.x)*.48,-11,11);
      p.vy=clamp(p.vy+Math.sign(o.y-40-p.y)*.46,-8,8);
    }
    p.age++;p.x+=p.vx;p.y+=p.vy;
    const fort=g.forts[o.id];
    if(fort&&abs(p.x-fort.x)<p.r+36&&abs(p.y-fort.y+42)<p.r+44){
      fort.hp-=p.damage*2;g.emit('ice',b);return false;
    }
    if(!o.invuln && !o.respawn && Math.hypot(o.x-p.x,o.y-40-p.y)<=p.r+39){
      g.hit(b,o,p.damage,p.force,p.angle,p.kind,{use:p.use});
      return false;
    }
    return p.age<p.life && !g.arena.outside(p);
  });
}
