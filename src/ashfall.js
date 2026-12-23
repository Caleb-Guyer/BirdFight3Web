import {ruleLabel} from './daily.js';
import {prepareEncounter,collectSupplies} from './solo-support.js';
import {world} from './specials/world.js';
import {CrowMinion} from './specials/desktop.js';
import {commonItems} from './powerups.js';

// These additions go on top of the cathedral itself, before the shared twist.
// Vents use the left edge, pickups and crow sentries use their centers.
const rites=[
  {line:'geyser rite vents are overcharged.',
    vents:[[1420,1970,430],[3000,1880,620],[4580,1970,430]],
    items:[[3000,1160,'Thermal']]},
  {line:'cinder sentries cut through the smoke lanes.',
    crows:[[1180,520],[2060,420],[3940,420],[4820,520]],
    items:[[1700,1520,'Speed'],[4300,1520,'Health']]},
  {line:'the altar opens for the final rebirth.',flash:.22,
    vents:[[1040,2010,360],[3000,1760,760],[4960,2010,360]],
    items:[[1800,1500,'Rage'],[3000,1220,'Overcharge'],[4200,1500,'Health']]}
];

export function tuneTrial(g,b,f){
  const boss=b.side&&g.e.bossFight,turbo=g.e.mutator==='turbo-brawl';
  b.boss=!!boss;
  b.hp=b.id?f.health*(boss?.94:1):128;
  b.healLimit=100;
  b.size=1;
  b.profile.dealt*=(b.id?f.powerMult:1.10)*(boss?.97:1)*(turbo?1.10:1);
  b.profile.speed*=(b.id?f.speedMult:1.08)*(boss?.98:1)*(turbo?1.12:1);
  if(b.id)b.cpu=g.e.cpuLevel-(boss?1:0);
  b.tag=b.id?b.title:'P1';
}

export function prepareTrial(g){
  const rite=rites[g.run.index],stage=g.arena.stage;
  prepareEncounter(g,rite);
  for(const b of g.birds)b.facing=1;
  if(rite.crows){
    const w=world(g);
    w.run(()=>{
      for(const [x,y] of rite.crows)w.crowMinions.push(new CrowMinion(x,y,null));
    });
  }
  if(rite.flash)stage.redFlashAlpha=Math.max(stage.redFlashAlpha,rite.flash);
  // The desktop advances the hazard clock during its countdown. The first
  // playable frame is simulation tick 180, with a full match timer.
  stage.tickOffset=3*60-1;
  stage.simTick=stage.tickOffset;
  g.addToKillFeed('ASHFALL TRIAL: '+rite.line);
  g.addToKillFeed('ASHFALL TRIAL TWIST: '+ruleLabel(g.e.twist));
  g.addToKillFeed('CLASSIC MUTATOR: '+g.mutator);
}

function dropPoint(g){
  const a=g.arena,{left,right}=a.main;
  const margin=Math.min(140,Math.max(80,(right-left)*.08)),lo=left+margin,hi=right-margin;
  if(g.random()<.72){
    const tops=a.floors.filter(p=>p.right>=lo&&p.left<=hi&&p.right-p.left>=140&&
      p.y+a.origin<=2370&&p.y+a.origin>120);
    if(tops.length){
      const p=tops[Math.floor(g.random()*tops.length)];
      const x=p.left+40+g.random()*(p.right-p.left-80);
      return {x:Math.max(lo,Math.min(hi,x)),y:Math.max(120-a.origin,p.y-45)};
    }
  }
  return {x:lo+g.random()*(hi-lo),y:260+g.random()*1880-a.origin};
}

export function tickTrial(g){
  collectSupplies(g);
  if(g.arena.stage.simTick%480===0&&g.random()<.8){
    const point=dropPoint(g);
    g.items.push({...point,kind:commonItems[Math.floor(g.random()*commonItems.length)]});
  }
}
