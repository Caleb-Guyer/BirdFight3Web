// Desktop team encounters share formations, pickups and attacks by the flock.
import {overlaps} from './hitboxes.js';
import {world} from './specials/world.js';
import {CrowMinion,ChickMinion,RoosterSpecials} from './specials/desktop.js';
import {Particle} from './art/cues.js';
import {Color} from './art/canvas.js';
import {applyBuffs,commonItems,takeItem,tickBuffs} from './powerups.js';
import {ruleLabel} from './daily.js';
import {prepareTwist} from './daily-match.js';

export const alive=b=>b.stocks&&!b.respawn&&b.percent<b.hp;
const {cos,sin,PI,max}=Math;
// On Worldseam the two banks share one spawn span. Prison's outer
// platform extends past the playfield, and Dock spans both piers.
function dailyDeck(a){
  if(a.key==='main-prison')return {left:-3000,right:3000,y:a.main.y};
  const s=a.stage,left=s.battlefieldIslandX-3000;
  return {left,right:left+s.battlefieldIslandW,y:s.battlefieldIslandY-a.origin};
}
export function formation({birds,arena:a,daily}){
  const line=(team,left,right,y)=>{
    team.forEach((b,i)=>{
      const x=left+(right-left)*(team.length===1?.5:i/(team.length-1));
      const floor=a.surface(x,y);
      Object.assign(b,{x,y:floor?.y??y,floor,vx:0,vy:0,facing:b.side?-1:1});
    });
  };
  if(daily&&a.key==='main-dock'){
    const left=Math.ceil(birds.length/2);
    line(birds.slice(0,left),-1920,-800,2260-a.origin);
    line(birds.slice(left),400,1600,2180-a.origin);
  }else if(daily&&a.key==='main-desert'){
    line(birds,-844.8,844.8,2400-a.origin);
  }else if(a.island){
    const {left,right,y}=daily?dailyDeck(a):a.main;
    const margin=Math.max(120,Math.min(220,(right-left)*.15));
    const span=right-left-2*margin;
    const inset=margin+(birds.length<=2?span*.34:Math.min(180,span*.04));
    line(birds,left+inset,right-inset,y);
  }else line(birds,-825.6,825.6,2400-a.origin);
}

// MatchController renews these effects every frame, even while a stronger
// pickup is active. Only the initial Overcharge resets the special cooldown.
function renewMutator(g,t){
  const duration=120*60*2;
  const rapid=g.mutator==='Overcharge Brawl';
  if(rapid)t.Overcharge=max(t.Overcharge||0,duration);
  if(rapid||g.mutator==='Rage Frenzy'){
    t.power=Math.max(t.Rage?t.power:1,rapid?1.35:1.6);
    t.Rage=max(t.Rage||0,duration);
  }
  if(g.mutator==='Titan Rumble')t.Titan=max(t.Titan||0,duration);
}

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
  if(g.standardItems){
    // MatchController counts through the intro. The first playable frame is
    // tick 180, with a full fight timer and both teams facing right.
    const a=g.arena;
    a.stage.tickOffset=3*60-1;
    a.stage.simTick=a.stage.tickOffset;
    a.boost=null;
    if(g.flockRun||g.daily)g.introFrames=a.stage.tickOffset;
    for(const b of g.birds)b.facing=1;
  }
  prepareTwist(g,extra);
  if(g.daily&&g.e.twist==='crow-carnival')swarm(g,6,700,4600,240,520);
  g.arena.stage.syncNodes();
}

export function collectSupplies(g){
  if(g.rush||g.standardItems)for(const b of g.birds)renewMutator(g,b.buffs);
  tickBuffs(g);
  g.items=g.items.filter(item=>{
    const box={x:item.x,y:item.y,w:40,h:40};
    const bird=g.birds.find(b=>b.stocks&&!b.respawn&&overlaps(box,b));
    if(!bird)return true;
    takeItem(g,bird,item.kind,item);
    return false;
  });
}

function dropPoint(g){
  const a=g.arena,bounded=a.island||a.key==='main-dock';
  const {left,right}=g.daily?dailyDeck(a):a.main;
  const margin=Math.min(140,Math.max(80,(right-left)*.08));
  const lo=bounded?left+margin:-2800,hi=bounded?right-margin:2800;
  if(g.random()<.72){
    const tops=a.floors.filter(p=>(!bounded||p.right>=lo&&p.left<=hi)&&p.right-p.left>=140&&
      p.y+a.origin<=2370&&p.y+a.origin>120);
    if(tops.length){
      const p=tops[g.randomIndex(tops.length)];
      const x=p.left+40+g.random()*(p.right-p.left-80);
      return {x:bounded?Math.max(lo,Math.min(hi,x)):x,y:Math.max(120-a.origin,p.y-45)};
    }
  }
  return {x:lo+g.random()*(hi-lo),y:260+g.random()*1880-a.origin};
}

function dropKind(g){
  const map=g.arena.data.base;
  if(map==='skycliffs'&&g.random()<.35)return 'Thermal';
  if(map==='city'&&g.random()<.4)return 'Neon';
  if(map==='vibrant-jungle'&&g.random()<.4)return 'Vine';
  return commonItems[g.randomIndex(commonItems.length)];
}

export function crowSurge(g){
  const w=world(g);
  w.run(()=>{
    const pairs=2+g.randomIndex(2);
    for(let i=0;i<pairs;i++){
      const y=220+g.random()*2100;
      for(const side of [-1,1]){
        const crow=new CrowMinion(side<0?-120:6120,y,null);
        crow.vx=-side*(4.5+g.random()*2);crow.vy=(g.random()-.5)*3.5;
        w.crowMinions.push(crow);
      }
    }
  });
  g.addToKillFeed('MUTATOR: Crow surge wave!');
  g.arena.stage.shakeIntensity=Math.max(g.arena.stage.shakeIntensity,12);
}

export function tickItems(g){
  if(g.daily&&g.mutator==='Crow Surge'&&g.arena.stage.simTick%361===0)crowSurge(g);
  collectSupplies(g);
  if(g.arena.stage.simTick%480===0&&g.random()<.8){
    g.items.push({...dropPoint(g),kind:dropKind(g)});
  }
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
