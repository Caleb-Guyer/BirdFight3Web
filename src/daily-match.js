import {takeItem,tickBuffs,tickCrows} from './powerups.js';

// Coordinates use the desktop map origin and a ground level of 2400.
const sideNectar=[[1200,1500,true],[4700,1500,true]];
const twists={
  'storm-lifts':{vents:[[900,2020,420],[2800,1980,520],[4700,2020,420]],items:[[3000,1420,'Thermal']]},
  'crow-carnival':{items:[[3000,1500,'Rage']]},
  'titan-cache':{items:[[1200,1640,'Titan'],[3000,1440,'Overcharge'],[4700,1640,'Health']]},
  'nectar-bloom':{nectar:[sideNectar[0],[3000,1200,false],sideNectar[1]],items:[[3000,1640,'Speed']]},
  'vine-surge':{nectar:sideNectar,items:[[2200,1200,'Vine'],[3800,1200,'Vine']]},
  'medic-cache':{items:[[1600,1580,'Health'],[3000,1440,'Speed'],[4400,1580,'Health']]},
  'shock-drops':{items:[[2000,1580,'Titan'],[3000,1420,'Overcharge'],[4000,1580,'Titan']]},
  'overcharge-fury':{items:[[1600,1580,'Rage'],[3000,1420,'Overcharge'],[4400,1580,'Speed']]},
  'wind-rally':{vents:[[700,2040,380],[2500,1940,640],[4800,2040,380]],items:[[3000,1480,'Thermal']]},
  'rage-ritual':{items:[[1500,1580,'Rage'],[3000,1420,'Speed'],[4500,1580,'Rage']]},
  'shadow-cache':{items:[[1800,1560,'Neon'],[3000,1420,'Shrink'],[4200,1560,'Neon']]}
};
export const blocksEnemyUltimate=hero=>['roadrunner','penguin','shoebill','titmouse'].includes(hero);

// Only named bosses get desktop easing. An escort and a CPU 1 elite keep
// their own statistics even if the encounter itself is a boss fight.
export function dailyStats(e,f){
  const boss=f.title.startsWith('Boss:');
  return {boss,hp:f.health*(boss?.94:1),cpu:Math.max(1,(f.cpuLevel||e.cpuLevel)-(boss?1:0)),
    power:f.powerMult*(boss?.97:1),speed:f.speedMult*(boss?.98:1)};
}
export function dailyFighter(g,b,f){
  const turbo=g.e.mutator==='turbo-brawl';
  const stats=b.id?dailyStats(g.e,f):{hp:112,power:1.05,speed:1.04,boss:false};
  b.hp=stats.hp;b.healLimit=100;b.size=1;b.boss=stats.boss;
  if(b.id)b.cpu=stats.cpu;
  else b.skinKey=g.run.skin;
  b.noUlt=!!b.side&&blocksEnemyUltimate(g.run.hero);
  b.tag=b.id?b.title:'P1';
  b.profile.speed*=stats.speed*(turbo?1.12:1);
  b.profile.dealt*=stats.power*(turbo?1.10:1);
}
// Daily uses the same shared encounter twists as Classic. Fighter-specific
// Classic twists have their own stage logic instead of a pickup layout.
export function prepareTwist(m,extra){
  const {arena:a,e}=m;
  m.crows=[];
  // Daily and Flock Run keep the full spread on the short island.
  const compact=a.classic&&!m.standardItems,dx=compact?.25:1;
  const px=x=>(x-3000)*dx,py=y=>compact?(y-2400)*.27:y-a.origin;
  if(m.classic&&e.name==='No Free Lunch'){
    for(const [x,y,kind] of [[1150,1880,'Health'],[2250,1640,'Speed'],[3350,1780,'Health'],[4650,1880,'Speed']])
      m.items.push({x:px(x),y:py(y),kind});
  }
  for(const t of [extra,twists[e.twist]]){
    if(!t)continue;
    for(const [x,y,w] of t.vents||[])a.vents.push({x:px(x+w/2),y:py(y),w:w*dx});
    for(const [x,y,speed] of t.nectar||[])a.nectar.push({x:px(x),y:py(y),speed,cool:0});
    for(const [x,y,kind] of t.items)m.items.push({x:px(x),y:py(y),kind});
  }
  if(!m.daily&&e.twist==='crow-carnival')for(let i=0;i<6;i++){
    const x=px(700+m.random()*4600);
    m.crows.push({x,y:-52-m.random()*520,vx:x>0?-4:4,vy:.7,life:620});
  }
}
export function tickTwist(m){
  tickBuffs(m);
  m.items=m.items.filter(item=>{
    const owner=m.birds.find(b=>b.stocks&&!b.respawn&&!b.nest&&!b.held&&Math.hypot(b.x-item.x,b.y-42-item.y)<70);
    if(owner)takeItem(m,owner,item.kind);
    return !owner;
  });
  tickCrows(m);
}
