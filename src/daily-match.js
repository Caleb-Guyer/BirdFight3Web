import {ruleLabel} from './daily.js';
import {applyBuffs,takeItem,tickBuffs,tickCrows} from './powerups.js';

// Coordinates use the desktop map origin and a ground level of 2400.
const sideNectar=[[1200,1500,true],[4700,1500,true]];
const twists={
  'storm-lifts':{vents:[[900,2020,420],[2800,1980,520],[4700,2020,420]],items:[[3000,1420,'Thermal']]},
  'crow-carnival':{items:[[3000,1500,'Rage']]},
  'titan-cache':{items:[[1200,1640,'Titan'],[3000,1440,'Overcharge'],[4700,1640,'Health']]},
  'nectar-bloom':{nectar:[...sideNectar,[3000,1200,false]],items:[[3000,1640,'Speed']]},
  'vine-surge':{nectar:sideNectar,items:[[2200,1200,'Vine'],[3800,1200,'Vine']]},
  'medic-cache':{items:[[1600,1580,'Health'],[3000,1440,'Speed'],[4400,1580,'Health']]},
  'shock-drops':{items:[[2000,1580,'Titan'],[3000,1420,'Overcharge'],[4000,1580,'Titan']]},
  'overcharge-fury':{items:[[1600,1580,'Rage'],[3000,1420,'Overcharge'],[4400,1580,'Speed']]},
  'wind-rally':{vents:[[700,2040,380],[2500,1940,640],[4800,2040,380]],items:[[3000,1480,'Thermal']]},
  'rage-ritual':{items:[[1500,1580,'Rage'],[3000,1420,'Speed'],[4500,1580,'Rage']]},
  'shadow-cache':{items:[[1800,1560,'Neon'],[3000,1420,'Shrink'],[4200,1560,'Neon']]}
};
export function dailyFighter(b,f,r,cpuLevel){
  b.hp=b.id?f.health:112;
  if(b.id)b.cpu=f.cpuLevel||cpuLevel;
  else b.skinKey=r.skin;
  b.tag=b.id?b.profile.name:'P1';
  b.buffs={};
  b.profile.speed*=b.id?f.speedMult:1.04;
  b.profile.dealt*=b.id?f.powerMult:1.05;
  b.baseProfile=b.profile;
}
export function prepareDaily(m){
  const {arena:a,e}=m,t=twists[e.twist];
  m.mutator=ruleLabel(e.mutator);
  for(const b of m.birds)applyBuffs(m,b);
  // Adapt the spread to the web game's compact Battlefield island.
  const dx=a.classic?.25:1,px=x=>(x-3000)*dx,py=y=>a.classic?(y-2400)*.27:y-a.origin;
  for(const [x,y,w] of t.vents||[])a.vents.push({x:px(x+w/2),y:py(y),w:w*dx});
  for(const [x,y,speed] of t.nectar||[])a.nectar.push({x:px(x),y:py(y),speed,cool:0});
  for(const [x,y,kind] of t.items)m.items.push({x:px(x),y:py(y),kind});
  m.crows=[];
  if(e.twist==='crow-carnival')for(let i=0;i<6;i++){
    const x=px(700+m.random()*4600);
    m.crows.push({x,y:-52-m.random()*520,vx:x>0?-4:4,vy:.7,life:620});
  }
}
function suddenDeath(m){
  if(!m.overtime){
    m.overtime=true;m.goal='Sudden death • Survive the swarm';m.announce('Sudden death!');
  }
  const frames=1-m.time,seconds=frames/60;
  const interval=Math.max(8,Math.round((seconds<12?114:90)-seconds*1.6));
  if(frames!==1&&frames%interval)return;
  const count=Math.min(10,1+Math.floor(Math.max(0,seconds-8)/20));
  const live=m.birds.filter(b=>b.stocks);
  if(!live.length)return;
  for(let i=0;i<count;i++){
    const target=live[Math.floor(m.random()*live.length)];
    const speed=3.8+Math.min(8,seconds*.14)+m.random()*2;
    for(const dir of [-1,1])m.crows.push({
      x:target.x-dir*840,y:target.y-42+(m.random()-.5)*90,vx:speed*dir,vy:0,life:460
    });
  }
}
export function tickDaily(m){
  tickBuffs(m);
  if(m.time<=0)suddenDeath(m);
  m.items=m.items.filter(item=>{
    const owner=m.birds.find(b=>b.stocks&&!b.held&&Math.hypot(b.x-item.x,b.y-42-item.y)<70);
    if(owner)takeItem(m,owner,item.kind);
    return !owner;
  });
  tickCrows(m);
}
