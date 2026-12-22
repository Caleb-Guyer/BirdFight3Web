import {birds} from '../catalog.js';
import {clamp} from '../match.js';
import {world} from '../specials/world.js';
import {CrowMinion} from '../specials/desktop.js';
import {boost,impact,position} from './arena.js';

const messages=[
  'NULL ROCK: Break the roosts that command its shadow flock.',
  'ALL WINGS: Hold the center while every signature joins the counter-pulse.',
  'CORRUPTED FLOCK: Every stolen reflection is falling from the void.',
  'FINAL CHARGE: Reach the exposed cavern heart and arm the breach.'
];
const width=3,waves=Math.ceil(birds.length/width);

export function coalition(mission,hero){
  return mission.choices.filter(type=>type!==hero).map(type=>({type,health:118,power:.28,speed:1.04}));
}

function rotate(g){
  const window=Math.floor(g.ticks/300);
  if(g.frontline===window)return;
  g.frontline=window;
  const n=g.friends.length;
  g.friends.forEach((b,i)=>b.frontline=(i+n-window*4%n)%n<4);
  g.addToKillFeed('FRONTLINE ROTATION '+(window+1)+': four coalition signatures are live.');
}

export function openFinale(g){
  const a=g.arena,p=g.birds[0];
  if(g.phase===4){
    position(a,p,-1020);p.vx=-14;p.vy=-4;p.floor=null;
    position(a,g.foes[0],760);
    return;
  }
  g.shadowWave=0;g.frontline=-1;
  const w=world(g);w.crowMinions.length=0;
  g.addToKillFeed(messages[g.phase]);
  a.stage.shakeIntensity=Math.max(a.stage.shakeIntensity,18+g.phase*5);
  if(g.phase!==2){rotate(g);return;}
  for(const b of [p,...g.friends]){
    // The counter-pulse restores the whole coalition once, before the
    // first assault. Losses during the relay itself are permanent.
    if(!b.stocks){b.stocks=1;b.respawn=0;b.percent=b.hp;}
    b.percent=Math.min(b.percent,b.hp*.30);
    if(!b.id)position(a,b,a.main.left+(a.main.right-a.main.left)*.43);
    else {b.reserve=true;b.respawn=Infinity;b.frontline=false;}
  }
  g.addToKillFeed('COUNTERPART ASSAULT: reinforcements await beyond the arena.');
  // Older saves may be in the middle of a trio. Resume at the first
  // undefeated reflection and deploy the reinforcements due by this wave.
  g.count=g.echo;g.assault=Math.floor(g.echo/width);
  deploy(g,true);
}

function deploy(g,resuming=false){
  const a=g.arena,p=g.birds[0],n=g.assault;
  const center=clamp(p.stocks?p.x:0,a.main.left+1050,a.main.right-1050);
  function enter(b,i,dir){
    Object.assign(b,{reserve:false,respawn:0,frontline:true,floor:null,facing:dir,
      x:center-dir*(720+115*i),y:a.main.y-150-54*i,vx:dir*(17+1.4*i),vy:-7+i*1.2});
  }
  const reserves=g.friends.filter(b=>b.reserve&&b.stocks);
  let add=0;
  for(let i=resuming?0:n;i<=n;i++)add+=Math.min(width,Math.ceil((reserves.length-add)/(waves-i)));
  reserves.slice(0,add).forEach((b,i)=>{
    if(i<width)enter(b,i,1);
    else{
      b.reserve=false;b.respawn=0;b.frontline=true;
      position(a,b,center-200-(i-3)*90);
    }
  });
  for(let i=g.echo;i<Math.min((n+1)*width,birds.length);i++){
    const {key,name}=birds[i],index=g.foes.length;
    const b=g.add({type:key,name:'Null '+name,reflection:true,health:170,power:1.08,speed:1.06},1,index);
    enter(b,index,-1);g.foes.push(b);
  }
  g.assault++;g.keys=g.birds.map(b=>b.key);world(g).sync();
  g.addToKillFeed('ASSAULT '+g.assault+'/'+waves+': '+add+' allies • '+g.foes.length+' reflections');
  impact(g,24,.78,.66);
}

// The three reflection slots are recycled only after the group falls.
// Keep the coalition's health, cooldowns and eliminated slots unchanged.
export function relayCleared(g){
  g.echo+=g.foes.length;g.count=g.echo;
  const base=g.friends.length+1;
  for(const list of [g.birds,g.stats,g.keys,g.forts])list.length=base;
  g.foes.length=0;
  for(const b of g.birds)if(b.lock>=base){b.lock=null;b.held=0;}
  world(g).sync();
  if(g.echo>=birds.length)return true;
  g.checkpoint++;deploy(g);
  return false;
}

export function coalitionTick(g){
  if(g.phase===2||g.phase===4)return;
  rotate(g);
  if(g.ticks%75===0){
    const b=g.friends[(g.ticks/75-1)%g.friends.length];
    if(b?.stocks){
      b.frontline=true;boost(g,b,90);
      g.addToKillFeed('SIGNATURE ASSIST: '+b.title+' enters with a charged special.');
    }
  }
  const w=world(g),k=g.phase;
  if(g.ticks%Math.max(210,430-k*70)||w.crowMinions.length>=12)return;
  for(let i=0;i<2+k;i++){
    const x=600+(g.shadowWave*977+i*1381)%4800,y=260+(g.shadowWave+i)%4*150;
    const variant=k>=2&&i===0?CrowMinion.VARIANT_GIANT_CROW:CrowMinion.VARIANT_VOID_RAVEN;
    const crow=w.run(()=>new CrowMinion(x,y,w.players[0])).withVariant(variant).withSpeedMultiplier(1.02+k*.08);
    w.crowMinions.push(crow);
  }
  g.addToKillFeed('THE NULL ROCK CALLS SHADOW WING '+(++g.shadowWave)+'.');
}
