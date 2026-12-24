// Desktop team encounters share formations, pickups and attacks by the flock.
import {renewMutator} from './supplies.js';
import {world} from './specials/world.js';
import {CrowMinion,ChickMinion,RoosterSpecials} from './specials/desktop.js';
import {Particle} from './art/cues.js';
import {Color} from './art/canvas.js';
import {applyBuffs} from './powerups.js';
import {ruleLabel} from './daily.js';
import {prepareTwist} from './daily-match.js';
import {formation} from './formation.js';

export const alive=b=>b.stocks&&!b.respawn&&b.percent<b.hp;
const {cos,sin,PI,max}=Math;

export function prepareEncounter(g,extra){
  g.mutator=ruleLabel(g.e.mutator);
  if(g.daily&&g.run.hero==='rooster'){
    // Rooster's followers are created at his roster position before Titan
    // Rumble changes size and before the team moves to the starting line.
    Object.assign(g.birds[0],{x:940-3000,y:2280-g.arena.origin,floor:null,facing:1});
    const w=world(g);
    w.run(()=>RoosterSpecials.ensureStartingChicks(w.players[0]));
  }
  for(const b of g.birds){
    b.buffs={};b.baseSize=b.size;b.baseProfile=b.profile;
    renewMutator(g,b.buffs);
    applyBuffs(g,b);
  }
  formation(g);
  // The intro counts toward both drop and wave timing.
  g.arena.stage.simTick=g.arena.stage.tickOffset;
  prepareTwist(g,extra);
  if(g.e.twist==='crow-carnival')swarm(g,6,700,4600,240,520);
  g.arena.stage.syncNodes();
}

export function swarm(g,n,x,w,y,h,target=null,spacing=0){
  const fx=world(g);
  fx.run(()=>{
    for(let i=0;i<n;i++){
      const cx=x+(spacing?i*spacing:g.random()*w);
      fx.crowMinions.push(new CrowMinion(cx,y+g.random()*h,target));
    }
  });
}
export function spawnSupport(g,n,chicks=false){
  const ally=g.birds.find(b=>!b.side&&alive(b));
  if(!ally)return;
  const w=world(g),owner=w.players[ally.id],s=owner.sizeMultiplier;
  const x=owner.x+40*s,y=owner.y+20*s;
  w.run(()=>{
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,d=90+i*12;
      const crow=new CrowMinion(x+cos(a)*d,y+sin(a)*d,null);
      Object.assign(crow,{owner,hasCrown:i%3===0,vx:cos(a)*4.2,vy:sin(a)*2.4-1.5});
      w.crowMinions.push(crow);
    }
    if(chicks)for(let i=0;i<3;i++){
      const chick=new ChickMinion(x+(i-1)*44*s,owner.y+48*s,i,true,owner);
      chick.x-=chick.width*.5;chick.onGround=true;
      w.chickMinions.push(chick);
    }
  });
}

// Scripted boosts extend the desktop timers without granting the full
// power of a Rage or Speed pickup. A stronger active item takes precedence.
export function boost(g,b,rage,rapid,speed,power,haste,reset=true){
  const t=b.buffs;
  t.power=max(t.Rage?t.power:1,power);
  t.haste=max(t.Speed?t.haste:1,haste);
  t.Rage=max(t.Rage||0,rage);
  t.Speed=max(t.Speed||0,speed);
  t.Overcharge=max(t.Overcharge||0,rapid);
  if(reset)world(g).players[b.id].specialCooldown=0;
  applyBuffs(g,b);
}
export function rally(g,hp,rage,rapid){
  for(const b of g.birds)if(!b.side&&alive(b)){
    if(hp){
      // Ascension can take a 100 HP lead up to 108.
      b.hp=max(b.hp,hp);
      b.percent=Math.min(b.percent,b.hp-hp);
    }
    boost(g,b,rage,rapid,180,1.16,1.14);
  }
}

export function burst(g,b,colors,n=72){
  const w=world(g),actor=w.players[b.id],x=actor.bodyCenterX(),y=actor.bodyCenterY();
  const palette=colors.map(c=>Color.web(c).deriveColor(0,1,1,.82));
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,s=n===72?5+w.nextParticleRandom()*14:4+w.nextParticleRandom()*9;
    w.particles.push(new Particle(x,y,cos(a)*s,sin(a)*s-(n===72?5:3.5),palette[i%2]));
  }
}

export function flockHit(g,b,hit,colors){
  const stage=g.arena.stage;
  const dealt=stage.players[b.id].receiveExternalDamage(hit,null);
  if(!dealt)return;
  g.stats[0].damage+=Math.round(dealt);
  g.sounds.playHitSound(dealt);
  stage.flashAlpha=max(stage.flashAlpha,Math.min(1,.35+dealt/55));
  burst(g,b,colors);
}
