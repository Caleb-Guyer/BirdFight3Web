import {clock} from './progress.js';
import {objectiveStatus} from './adventure/objectives.js';
import {boltCount,blossomCount} from './classic.js';
import {perks} from './flock.js';
import {ruleLabel} from './daily.js';
const gold='#ffdf42',mint='#6efcbf',red='#ff624c',ink='#081426',ice='#7acfff';
function box(c,x,y,w,h,fill){
  c.fillStyle=fill;c.fillRect(x,y,w,h);
}
function text(c,t,x,y,size,color='white',width=1000,align='center'){
  c.font='italic 900 '+size+'px Barlow,sans-serif';c.textAlign=align;c.textBaseline='middle';
  c.fillStyle=color;c.fillText(t,x,y,width);
}
function oval(c,x,y,r,h,color,weight=0){
  c.beginPath();c.ellipse(x,y,r,h,0,0,2*Math.PI);
  if(weight){c.strokeStyle=color;c.lineWidth=weight;c.stroke();}
  else{c.fillStyle=color;c.fill();}
}
function cave(c,m,img,cam){
  const center=Math.floor(cam.x/1800)*1800;
  for(let i=-2;i<=2;i++)c.drawImage(img,center+i*1800-900,-884,1802,1014);
  box(c,cam.x-3600,-1480,7200,2600,'#04091c69');
  box(c,cam.x-3600,0,7200,840,'#0d0b19');
  for(const p of m.arena.floors){
    const w=p.right-p.left;
    box(c,p.left,p.y,w,p.h,p.y===0?'#413046':'#825047');
    box(c,p.left,p.y,w,13,p.y===0?'#f0945c':'#ffe195');
    for(let j=0;j<w-32;j+=80)box(c,p.left+j,p.y+24,34,11,'#392438');
  }
  for(const p of m.rocks)text(c,'▲',(p.left+p.right)*.5,p.y-36,36,gold);
  box(c,m.front-3400,-1440,3554,2260,'#ef412dbb');
  for(let i=0;i<19;i++)oval(c,m.front+155,-i*67+80,22+Math.sin(i+m.ticks*.12)*16,68,'#ffae36be');
}
export function soloWorld(c,m,img,cam){
  c.save();
  const pulse=Math.sin(m.ticks*.085);
  if(m.escape)cave(c,m,img,cam);
  for(const f of m.shocks){
    box(c,f.x-88,f.y-305,176,315,f.life<=8?'#ff7144dd':'#ff332c38');
    box(c,f.x-88,f.y-6,176,10,red);
    text(c,'!',f.x,f.y-216,56,gold);
  }
  if(!m.classic&&!m.story&&!m.journey&&!m.rush&&!m.standardItems)for(const p of m.items){
    const col=p.kind==='heal'?mint:p.kind==='speed'?ice:gold;
    oval(c,p.x,p.y-47,36,36,ink);oval(c,p.x,p.y-47,33,33,col,4);
    const glyph={heal:'+',speed:'»',neon:'N',thermal:'↑','vine-grapple':'V',titan:'T',shrink:'S',rage:'!',overcharge:'⚡'};
    text(c,glyph[p.kind]||'★',p.x,p.y-49,37,col);
  }
  for(const cloud of m.pollen||[]){
    const {x,y,r}=cloud;
    oval(c,x,y,r,r,'#d265ff55');oval(c,x,y,r,r,'#efa3ff',4);
    for(let i=0;i<6;i++){
      const angle=m.ticks*.055+i*Math.PI/3;
      oval(c,x+r*.6*Math.cos(angle),y+r*.6*Math.sin(angle),r*.12,r*.12,'#ffa6df');
    }
  }
  const p=m.targetPoint;
  if(p&&!m.route?.scriptedBonus){
    const x=p.x,y=p.y;
    const col=m.contested?red:p.caption==='HOLD'?mint:gold;
    const faint=m.job?.[2]==='memory'&&m.ticks%240>85;
    if(faint)c.globalAlpha=.22;
    const zone=p.caption==='HOLD'||p.action==='safe';
    if(p.action==='flower'){
      const radius=m.job?82:74;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+m.ticks*.014;
        oval(c,x+Math.cos(a)*radius,y-40+Math.sin(a)*radius,18,18,'#ff87c5');
      }
      oval(c,x,y-40,radius,radius,'#2e354950');oval(c,x,y-40,radius,radius,gold,7);
    }else if(zone){
      box(c,x-145,y-184,290,184,col+'21');box(c,x-145,y-9,290,10,col);
      for(const u of [-145,145])box(c,x+u-3,y-187,6,187,col);
      const ratio=Math.min(1,m.charge/(m.hold||215));
      box(c,x-115,y-246,230,20,ink);box(c,x-110,y-242,220*ratio,12,col);
    }else{
      oval(c,x,y-68,60+6*pulse,69+6*pulse,col+'41');
      oval(c,x,y-68,56+6*pulse,66+6*pulse,col,8);
      if(p.action==='hit'){
        oval(c,x,y-68,30,30,red);oval(c,x,y-68,16,16,'white');
      }
    }
    const top=y-(zone?208:189)+pulse*4;
    box(c,x-80,top-21,160,42,ink);
    text(c,m.contested?'CONTESTED':p.caption,x,top,27,col,145);
  }
  c.restore();
}

export function soloHud(c,w,h,m,touch,cam){
  const player=m.birds[0],target=m.target(player),spectator=(m.story||m.journey||m.daily||m.classic||m.rush)&&!player.stocks;
  const compact=touch||w<690||h<520,portrait=w<h;
  const size=Math.min(22,Math.max(12,Math.min(w/66,h/41)));
  const y=compact?(portrait?Math.max(86,h*.117):57):h-55;
  const width=Math.min(340,w*(portrait?.426:.305)),margin=w*.029;
  const head=portrait?Math.max(145,y+57):compact?19:34;
  c.save();
  function health(b,left){
    if(b.id<0||!b.hp&&!m.classic?.smash&&!m.smashTie)return;
    const smash=!b.hp;
    const x=left?margin:w-margin-width,color=left?mint:red;
    const value=smash?Math.round(b.percent):Math.max(0,Math.ceil(b.hp-b.percent));
    const bar=compact?9:13;
    box(c,x,y-size*1.28,width,size*2.42,'#06132bea');
    box(c,x+6,y+1,width-12,bar,'#364465');
    box(c,x+6,y+1,(width-12)*(smash?Math.min(1,value/300):value/b.hp),bar,color);
    if(!left&&m.journey&&m.e.finale){
      const gates=b.nullRock?[.84,.66,.50,.24]:[.74,.46,.24,.10];
      for(const f of gates)box(c,x+5+(width-12)*f,y,2,bar+2,value/b.hp>f?'#fff7b7':ink);
    }
    const stocks=smash?' ×'+b.stocks:'';
    text(c,(left?'P1  ':'')+b.title.toUpperCase()+stocks,x+7,y-size*.66,size,color,width*.68,'left');
    text(c,value+(smash?'%':' HP'),x+width-7,y-size*.66,size,'white',width*.25,'right');
    if(left&&!b.noUlt){
      box(c,x+6,y+bar+3,(width-12)*b.ult/100,4,gold);
      if(b.ult>=100)text(c,'ULT READY',x+width*.69,y+bar*.56,11,ink,width*.55);
    }
  }
  if(!spectator)health(player,true);health(target,false);
  const mw=Math.min(w*(portrait?.93:compact?.4:.59),760),mh=size*2.9;
  const cy=head+size*.33;
  box(c,(w-mw)/2,cy-mh/2,mw,mh,'#07132bec');
  const time=m.overtime?'Sudden death':m.time===Infinity?'Untimed':clock(m.time);
  let detail=m.escape?Math.min(100,Math.floor(player.x*100/22040))+'%':
    m.targetPoint&&m.total?'Target '+(m.count+1)+' / '+m.total:
    m.waves.length>1?'Wave '+(m.wave+1)+' / '+m.waves.length:
    m.journey?'Ch. '+(m.e.chapter+1)+(m.run.mode==='adventure'?' • Battle '+(m.e.battle+1):''):
    m.story?'Phase '+(m.phase+1)+' / '+m.e.phases.length:
    ['trial','cup'].includes(m.run.mode)?'Round '+(m.run.index+1)+'/3':
    m.flockRun?'Flock Run '+(m.run.index+1)+'/8 • '+m.run.score+' pts':
    m.daily?'Daily '+(m.run.index+1)+'/5':'Round '+(m.run.index+1)+'/8';
  if(m.job?.[2]==='defend'&&!m.foes.some(b=>b.stocks>0))
    detail='Next wave in '+Math.ceil(((m.wave+1)*720-m.ticks)/60)+'s';
  if(m.objective==='boss-phases')detail='Boss phase '+(m.count+1)+' / '+m.total;
  if(m.finalCore&&m.phase===2)detail='Assault '+m.assault+' / 8  •  '+(m.echo+m.foes.filter(b=>!b.stocks).length)+' / '+m.total+' echoes';
  if(m.job?.[2]==='bells')detail='1 · 3 · 2 · 4';
  if(m.e.style==='redline-run')detail=(m.checkpoints||0)+' / 4 checkpoints';
  if(m.classic&&m.run.hero==='hummingbird'){
    detail=(m.targetPoint?'Gate '+(m.count+1)+' / '+m.total+' • ':'')+blossomCount(m.run)+' / 7 blossoms';
  }
  if(m.classic&&m.run.hero==='roadrunner'&&!m.job){
    const bolts=boltCount(m.run)+' / 7 bolts';
    const ready=m.run.bolts&(1<<m.run.index);
    detail=m.run.index===7?bolts:bolts+' • Redline '+(ready?100:Math.floor((m.redline||0)/4.2))+'%';
  }
  const [goal,info]=m.journey?objectiveStatus(m):m.bossRush?.hud()??m.route?.hud()??[];
  let objective=m.trial?m.plan.title+'  •  '+m.mutator:goal||m.goal;
  if(m.campaign){
    const progress=m.objective==='survive'||m.objective==='protect'?m.phaseTime/m.tuning.ticks[m.phase]:
      m.objective==='capture'||m.objective==='hold-zone'?(m.count+m.charge/m.hold)/m.total:null;
    objective=(m.phase+1)+'/'+m.e.phases.length+'   '+m.goal+(progress===null?'':'   '+Math.round(progress*100)+'%');
    if(m.contested)detail='Contested • '+detail;
  }
  text(c,objective,w*.5,cy-size*.55,size,'white',mw-15);
  if(info)detail=info;
  const lives=m.rush||m.daily||m.run.mode==='trial'?3-m.run.deaths:player.stocks;
  const suffix=m.trial?'   •   Lives '+lives+'/3':m.rush?'   •   Repairs '+lives+'/3':m.journey&&info?'':spectator?'   •   '+m.friends.filter(b=>b.stocks).length+' left':m.job||m.escape?'':m.story?
    (m.friends.length?'   •   '+m.friends.filter(b=>b.stocks&&!b.respawn).length+' allies':''):'   •   '+lives+(lives===1?' life':' lives');
  text(c,time+'   •   '+detail+suffix,w*.5,cy+size*.56,size*.93,m.time<600?red:gold,mw-16);
  if(m.bossRush){
    // Health thresholds belong to the whole enemy team, not the current target.
    const x=(w-mw)/2,base=cy+mh/2,bar=compact?5:7,ratio=m.bossRush.ratio;
    box(c,x,base,mw,bar,'#354263');
    box(c,x,base,mw*ratio,bar,m.run.index===6?'#c785ff':red);
    for(const [i,f] of m.bossRush.gates.entries())
      box(c,x+mw*f-1,base-1,2,bar+2,i+1<m.bossRush.phase?ink:'#ffef9b');
  }
  if(m.daily||m.flockRun&&m.run.ranks.some(Boolean)){
    const active=m.daily?[m.mutator==='None'?null:m.mutator,ruleLabel(m.e.twist)].filter(Boolean):
      perks.flatMap(({name},i)=>m.run.ranks[i]?[name+' '+m.run.ranks[i]]:[]);
    const n=compact?3:6,top=cy+mh/2+(m.bossRush?7:0),line=Math.max(14,size);
    for(let i=0;i<active.length;i+=n){
      const y=top+line*i/n;
      box(c,(w-mw)/2,y,mw,line,'#07132be0');
      text(c,active.slice(i,i+n).join('  ·  '),w/2,y+line/2,line*.76,ice,mw-12);
    }
  }
  const markers=m.e.finale==='united'&&!spectator&&target.id>=0?[target]:
    m.targetPoint?[m.targetPoint]:(m.route?.landmarks()??[]).map(a=>({x:a.x-3000}));
  const shown=new Set();
  for(const p of markers){
    if(m.job?.[2]==='memory'&&!m.route?.classicTitmouseMemoryRevealFrames)continue;
    const dx=p.x-player.x,screen=(p.x-cam.x)*cam.scale+w/2;
    if(screen<w*.085||screen>w*.915||m.escape){
      const x=w*(dx<0?.068:.932),y=h*.41;
      if(shown.has(x))continue;
      shown.add(x);
      oval(c,x,y,Math.max(size*1.6,19),Math.max(size*1.6,19),ink);
      c.fillStyle=gold;c.beginPath();const sign=dx<0?-1:1;
      c.moveTo(x+sign*size,y);c.lineTo(x-sign*size*.55,y-size*.81);c.lineTo(x-sign*size*.55,y+size*.81);c.fill();
    }
  }
  c.restore();
}
