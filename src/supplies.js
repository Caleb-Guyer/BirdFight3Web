// MatchController runs the same simulation for scripted supplies and random drops.
import {overlaps} from './hitboxes.js';
import {world} from './specials/world.js';
import {CrowMinion} from './specials/desktop.js';
import {commonItems,takeItem} from './powerups.js';
import {deckBounds} from './formation.js';

// MatchController renews these effects every frame, even while a stronger
// pickup is active. Only the initial Overcharge resets the special cooldown.
export function renewMutator(g,t){
  const duration=120*60*2;
  const rapid=g.mutator==='Overcharge Brawl';
  if(rapid)t.Overcharge=Math.max(t.Overcharge||0,duration);
  if(rapid||g.mutator==='Rage Frenzy'){
    t.power=Math.max(t.Rage?t.power??2:1,rapid?1.35:1.6);
    t.Rage=Math.max(t.Rage||0,duration);
  }
  if(g.mutator==='Titan Rumble')t.Titan=Math.max(t.Titan||0,duration);
}

// Players check for pickups in slot order, then in insertion order. Resizing
// from one pickup can change which other items overlap on the same frame.
export function collectSupplies(g){
  if(!g.items.length)return;
  for(const b of g.birds){
    if(!b.stocks||b.respawn||b.nest||b.held||b.classicTarget||b.hp&&b.percent>=b.hp)continue;
    for(let i=0;i<g.items.length;){
      const item=g.items[i];
      if(!overlaps({x:item.x,y:item.y,w:40,h:40},b)){i++;continue;}
      takeItem(g,b,item.kind,item);
      g.items.splice(i,1);
    }
  }
}

// Sample a moving platform's current position once. A pickup stays at that
// world point until collected or the encounter explicitly clears the board.
function dropPoint(g){
  const a=g.arena,{platforms}=a.stage,{left,right}=deckBounds(a);
  const bounded=(a.island||a.data.base==='dock')&&right>left;
  let lo=-2800,hi=2800;
  if(bounded){
    const margin=Math.min(140,Math.max(80,(right-left)*.08));
    lo=left+margin;hi=right-margin;
    if(hi<=lo){lo=left;hi=right;}
  }
  if(platforms.length&&g.random()<.72){
    const tops=platforms.filter(p=>p.w>=140&&p.y<=2370&&p.y>120&&
      (!bounded||p.x+p.w-3000>=lo&&p.x-3000<=hi));
    if(tops.length){
      const p=tops[g.randomIndex(tops.length)];
      const x=p.x+40+g.random()*(p.w-80)-3000;
      return {x:bounded?Math.max(lo,Math.min(hi,x)):x,y:Math.max(120,p.y-45)-a.origin};
    }
  }
  return {x:lo+g.random()*Math.max(1,hi-lo),y:260+g.random()*1880-a.origin};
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

export function tickItems(g,tick=g.arena.stage.simTick){
  collectSupplies(g);
  if(tick<=0)return;
  if(g.mutator==='Crow Surge'&&tick%361===0)crowSurge(g);
  else if(g.mutator)for(const b of g.birds)renewMutator(g,b.buffs);
  if(g.arena.key==='variant-crown-duel'||g.e?.arenaVariant==='crown-duel'||g.rules&&!g.rules.items)return;
  const interval=g.rules?g.rules.interval*60:480;
  if(tick%interval===0&&g.random()<.8)g.items.push({...dropPoint(g),kind:dropKind(g)});
}
