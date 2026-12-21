import {world} from './specials/world.js';
import {CrowMinion} from './specials/desktop.js';
import {bodyScale} from './hitboxes.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const stockHP=b=>b.stocks&&b.hp?Math.max(0,b.hp-b.percent):0;
const EPS=.001;

// MatchController ranks stocks first. Percent, damage dealt and falls only
// choose placements after an elimination, never break a Smash clock tie.
export function decideMatch(g,spawn){
  const live=g.birds.filter(b=>b.stocks);
  const teams=new Map();
  for(const b of g.birds){
    if(b.retired)continue;
    const group=teams.get(b.side)||{birds:[],stocks:0,hp:0,percent:0,damage:0,falls:0};
    group.birds.push(b);group.stocks+=b.stocks;group.hp+=stockHP(b);
    group.percent+=b.percent;group.damage+=g.stats?.[b.id]?.damage||0;group.falls+=g.stats?.[b.id]?.falls||0;
    teams.set(b.side,group);
  }
  const stamina=!!g.rules?.hp;
  const groups=[...teams.values()];
  const best=Math.max(...groups.map(t=>t.stocks));
  let leaders=groups.filter(t=>t.stocks===best);
  if(stamina){
    const hp=Math.max(...leaders.map(t=>t.hp));
    leaders=leaders.filter(t=>t.hp>=hp-EPS);
  }
  if(live.length&&leaders.length>1&&!g.overtime){
    const contenders=live.filter(b=>leaders.includes(teams.get(b.side)));
    startTiebreaker(g,contenders,spawn);
    return;
  }
  // Simultaneous final KOs use the desktop placement order.
  const group=leaders.sort((a,b)=>(stamina?b.hp-a.hp:a.percent-b.percent)||b.damage-a.damage||a.falls-b.falls)[0];
  const winner=group.birds.sort((a,b)=>b.stocks-a.stocks||(stamina?stockHP(b)-stockHP(a):a.percent-b.percent)||
    (g.stats?.[b.id]?.damage||0)-(g.stats?.[a.id]?.damage||0)||
    (g.stats?.[a.id]?.falls||0)-(g.stats?.[b.id]?.falls||0))[0];
  if(g.solo){g.finish(winner.side===0,g.overtime?'Sudden death':'Time • Most stocks');return;}
  g.winner=winner.id;g.emit('win',winner);
}

export function spawnPoint(a,size){
  const dock=a.data.base==='dock'&&a.key!=='variant-titan-dock';
  const island=a.island||['frostbite-fjord','ashfall-cathedral'].includes(a.data.base);
  return {x:dock?-1240:island?(a.main.left+a.main.right)/2:0,
    y:dock?2400-a.origin-140*size:island?a.main.y:2100-a.origin+80*size};
}
function startTiebreaker(g,contenders,spawn){
  const stage=g.arena.stage,w=world(g);
  g.arena.boost=null;g.smashTie=true;
  g.shots=[];g.objects=[];g.forts.fill(null);g.items=[];g.crows=[];
  w.crowMinions=[];w.chickMinions=[];w.mockingbirdShadowMinions=[];
  stage.piranhaHazards=[];stage.dockShipBomb=null;
  const n=contenders.length,spacing=clamp(240-n*18,130,220);
  g.birds=g.birds.map(old=>{
    const slot=contenders.indexOf(old);
    const b=spawn(old.id,slot<0?0:1);
    if(slot<0)return Object.assign(b,{retired:true,respawn:Infinity,x:-5400-old.id*240,y:4200-g.arena.origin,floor:null});
    b.percent=b.hp?b.hp-1:300;
    const s=bodyScale(b),base=spawnPoint(g.arena,s);
    const x=base.x+(slot-(n-1)/2)*spacing-40+40*s,y=base.y-140*s;
    let dx=(old.id%2?520:-520)*s;
    if(Math.abs(x+dx)>3000-40*s)dx=-dx;
    b.x=clamp(x+dx,-3000+40*s,3000-40*s);
    b.y=Math.max(60-g.arena.origin+80*s,y-340*s);
    b.nest={x,y,startX:b.x,startY:b.y,t:0};
    b.facing=x>=b.x?1:-1;b.floor=null;b.invuln=120;
    return b;
  });
  w.sync();
  startSwarm(g,true);
}

// 38 frames flying back, then 24 locked to the nest. Keep the return
// independent of motion, CPU decisions and held buttons on the previous life.
export function returnToNest(b,mask){
  const r=b.nest;
  if(!r)return false;
  const u=Math.min(1,r.t/38),k=(1-u)**3;
  b.x=r.x+(r.startX-r.x)*k;
  b.y=r.y+(r.startY-r.y)*k-Math.sin(u*Math.PI)*88*bodyScale(b);
  b.vx=b.vy=b.stun=0;b.last=mask;b.double=true;
  if(++r.t>=62)b.nest=null;
  return true;
}

export function startSwarm(g,smash=false){
  if(g.overtime)return;
  g.overtime=true;g.time=0;
  const stage=g.arena.stage;
  stage.suddenFrames=0;
  stage.shakeIntensity=Math.max(stage.shakeIntensity,smash?20:40);
  g.freeze=Math.max(g.freeze,smash?12:30);
  if(smash){
    const stamina=!!g.rules?.hp;
    g.addToKillFeed(stamina?'TIME! Stocks and stamina tied.':'TIME! Stocks tied.');
    g.addToKillFeed('SUDDEN DEATH! 1 stock '+(stamina?'and 1 HP':'at 300%')+'. The crows are coming.');
  }else g.addToKillFeed('SUDDEN DEATH! A MURDER OF CROWS DESCENDS!');
  g.sounds.playHugewaveSfx();
  g.emit('call',g.birds.find(b=>b.stocks)||g.birds[0],'SUDDEN DEATH',0,-300);
  if(g.solo)g.goal=smash?'Sudden death • 1 stock at 300%':'Sudden death • Survive the swarm';
  advanceSwarm(g);
}

// Both desktop overtime modes use frame modulo the *current* interval.
// The first wave therefore moves earlier as the interval decays.
export function advanceSwarm(g){
  const stage=g.arena.stage,frame=++stage.suddenFrames,t=frame/60;
  const period=Math.max(8,Math.round((t<12?114:90)-t*1.6));
  if(frame%period)return;
  const dock=stage.selectedMap==='DOCK';
  const maxY=dock?Math.min(2200,stage.dockWaterY-140):2200;
  const ramp=Math.max(0,t-8),mult=1+Math.min(.95,t*.016);
  const count=Math.min(10,1+Math.floor(ramp/20));
  const heavy=t<24?0:Math.min(3,1+Math.floor((t-24)/18));
  const w=world(g);
  const pair=(edge,v,variant,life,scale)=>{
    const y=200+g.random()*Math.max(80,maxY-200);
    for(const dir of [1,-1]){
      const crow=w.run(()=>new CrowMinion(dir>0?-edge:6000+edge,y,null)).withVariant(variant)
        .withSpeedMultiplier(scale).withOverflowProtectionFrames(720);
      crow.life=Math.max(crow.life,life);
      crow.vx=dir*(v+g.random()*1.8);crow.vy=(g.random()-.5)*4.2;
      w.crowMinions.push(crow);
    }
  };
  for(let i=0;i<count;i++)pair(100,(3.8+Math.min(8,t*.14))*mult,
    CrowMinion.VARIANT_MURDER_CROW,2+Math.min(2,Math.floor(t/30)),mult);
  for(let i=0;i<heavy;i++){
    const variant=t>=52&&i===0?CrowMinion.VARIANT_VOID_RAVEN:
      (i+Math.floor(g.random()*2))%2?CrowMinion.VARIANT_RAVEN:CrowMinion.VARIANT_GIANT_CROW;
    pair(140,(4.6+Math.min(9.6,t*.17))*(mult+.08),variant,0,mult+.08);
  }
  if(dock&&stage.dockWaterW>0)stage.suddenDeath(t);
  stage.shakeIntensity=Math.max(stage.shakeIntensity,15);
}
