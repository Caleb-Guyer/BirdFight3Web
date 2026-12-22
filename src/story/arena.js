import {clamp} from '../match.js';
import {applyBuffs,takeItem,tickBuffs} from '../powerups.js';
import {world} from '../specials/world.js';
import {clips} from '../audio/desktop.js';

// Mission data uses desktop world coordinates. Fighter and floor positions
// on the web are relative to the stage's spawn deck.
const variants={
  stillness:['STILL ZONES: The Crown has stopped the natural wind.',[[1350,2040,430],[4650,2040,430]]],
  'crown-occupied':['CROWN OCCUPATION: Break the marked relays.',[],[[1800,1680,'Speed'],[4200,1680,'Overcharge']]],
  evacuation:['EVACUATION: Keep the protected lane open.',[],[[3000,1680,'Health']]],
  carrion:['CARRION TERRITORY: Flock signals distort the arena.',[],[[2100,1620,'Rage'],[3900,1620,'Shrink']]],
  'anchor-assault':['ANCHOR ASSAULT: Coalition strikes are inbound.',[[1200,1960,500],[3000,1780,600],[4800,1960,500]]],
  'null-roc':['NULL ROC: Break three pylons before attacking the copied flock-mind.',[],
    [[1700,1520,'Health'],[3000,1360,'Overcharge'],[4300,1520,'Speed']]],
  'null-rock':['THE NULL ROCK: Every flock has room to enter the living core.',[[1150,1880,520],[3000,1660,640],[4850,1880,520]],
    [[1500,1500,'Health'],[3000,1280,'Overcharge'],[4500,1500,'Rage']]]
};
function vents(a,list,replace=false){
  if(replace){a.vents=[];a.stage.windVents=[];}
  for(const [x,y,w] of list)a.vents.push({x:x-3000+w/2,y:y-a.origin,w});
  a.stage.syncNodes();
}
function drop(g,x,y,kind){
  g.items.push({x:x-3000,y:y-g.arena.origin,kind});
}
export function assist(g,checkpoint=false){
  if(g.run.level!=='easy')return;
  const bridge=g.e.arenaVariant==='crown-duel';
  drop(g,3000,checkpoint?1750:bridge?g.arena.origin+g.arena.main.y-80:1780,'Health');
  if(!checkpoint)g.addToKillFeed('EASY ASSIST: An extra phase-health pickup is active.');
}
export function prepareArena(g){
  const variant=g.e.arenaVariant;
  if(g.finalCore&&g.phase===4)g.addToKillFeed('FINAL DUEL: The Null Rock has entered the arena.');
  else if(variants[variant]){
    const [message,air,items=[]]=variants[variant];
    g.addToKillFeed(message);vents(g.arena,air);
    for(const item of items)drop(g,...item);
  }
  assist(g);
}
export function updateArena(g){
  tickBuffs(g);
  g.items=g.items.filter(p=>{
    const owner=g.birds.find(b=>b.stocks&&!b.respawn&&!b.held&&Math.hypot(b.x-p.x,b.y-42-p.y)<70);
    if(owner)takeItem(g,owner,p.kind);
    return !owner;
  });
  if(g.e.arenaVariant==='crown-duel')commandBridge(g);
}
export function impact(g,shake,volume,pitch,spread=.014){
  const stage=g.arena.stage;
  stage.shakeIntensity=Math.max(stage.shakeIntensity,shake);
  g.sounds.vary(clips.hugewaveClip,volume,pitch,spread);
}
export function boost(g,b,charge,rage=0){
  const actor=world(g).players[b.id];
  if(actor){
    actor.specialCooldown=0;
    if(b.nullRock)actor.crowSwarmCooldown=0;
  }
  for(const k of Object.keys(b.cooldown))b.cooldown[k]=0;
  b.buffs.Overcharge=Math.max(b.buffs.Overcharge||0,charge);
  b.buffs.Rage=Math.max(b.buffs.Rage||0,rage);
  applyBuffs(g,b);
}
function commandBridge(g){
  const b=g.foes.find(b=>b.key==='eagle'&&b.stocks);
  if(!b)return;
  const n=clamp(Math.floor(b.percent/b.hp*4),0,3);
  if(n<=(b.commandStage??-1))return;
  b.commandStage=n;
  const a=g.arena,{battlefieldIslandX:x,battlefieldIslandY:y,battlefieldIslandW:w}=a.stage;
  if(!n){
    a.stage.shakeIntensity=Math.max(a.stage.shakeIntensity,8);
    g.addToKillFeed('DUEL: Eagle has sealed the command bridge.');return;
  }
  if(n===1)vents(a,[[x+170,y-120,330],[x+w-500,y-120,330]],true);
  if(n===2)vents(a,[[x+80,y-130,390],[x+w/2-165,y-180,430],[x+w-410,y-130,390]],true);
  if(n>1){
    const p=b.commandProfile??=b.baseProfile;
    b.baseProfile={...p,dealt:p.dealt*(n===2?1.08:1.15),speed:p.speed*(n===2?1.06:1.1)};
  }
  boost(g,b,[0,100,180,260][n],[0,0,160,300][n]);
  g.addToKillFeed(['','EAGLE: Command crosswinds released.','EAGLE: The bridge is still mine.',
    'FINAL COMMAND: Eagle abandons restraint.'][n]);
  impact(g,8+n*6,[0,.58,.70,.82][n],[0,.82,.68,.56][n],[0,.018,.016,.014][n]);
}
export function duelSegment(g,b,n){
  boost(g,b,[0,180,210,270,360][n],[0,0,220,300,420][n]);
  const a=g.arena,{battlefieldIslandX:x,battlefieldIslandY:y,battlefieldIslandW:w}=a.stage;
  if(n===2)vents(a,[[x+260,y-170,330],[x+w-590,y-170,330]],true);
  if(n===3)vents(a,[[x+w/2-270,y-330,540]],true);
  if(n>=4)vents(a,[],true);
  g.addToKillFeed(['','NULL ROCK PHASE II: The broken shell starts hunting.',
    'NULL ROCK PHASE III: The cavern starts breathing with it.',
    'NULL ROCK PHASE IV: The living meteor tears free.',
    'FINAL PHASE: No flock. No shield. Finish it.'][n]);
  impact(g,18+n*5,.74+Math.min(.16,n*.035),.68-Math.min(.18,n*.035));
}
export function bounds(a){
  if(!a.island)return {left:-3000,right:3000,y:2400-a.origin};
  const s=a.stage,left=s.battlefieldIslandX-3000;
  return {left,right:left+s.battlefieldIslandW,y:s.battlefieldIslandY-a.origin};
}
export function anchor(a,desired){
  const {left,right,y}=bounds(a);
  let best={x:desired,y},cost=Infinity;
  for(const p of a.floors){
    const w=p.right-p.left;
    if(w<180||p.h<=0||p.y+a.origin<80||p.y+a.origin>2580||p.swing)continue;
    const inset=clamp(w*.12,36,110);
    const min=Math.max(left,p.left+inset),max=Math.min(right,p.right-inset);
    if(max-min<80)continue;
    const x=clamp(desired,min,max),score=Math.abs(x-desired)+Math.abs(p.y-y)*.30;
    if(score<cost){cost=score;best={x,y:p.y,floor:p};}
  }
  return best;
}
export function position(a,b,x){
  const p=anchor(a,x);
  Object.assign(b,p,{floor:p.floor||a.surface(p.x,p.y),vx:0,vy:0,facing:b.side?-1:1});
}
