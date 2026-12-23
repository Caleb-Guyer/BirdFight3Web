import {tuning,heavyTuning} from './classic-data.js';
import {bodyScale} from './hitboxes.js';

export const continuePrice=100;

// Charles swaps the chosen audition with the next scheduled one. Older saves
// that already passed an audition keep their original encounter order.
export function auditionOrder(run){
  const order=[1,2,3];
  for(const [i,id] of (run.auditions||[]).entries()){
    const other=order.indexOf(id);
    [order[i],order[other]]=[order[other],order[i]];
  }
  return order;
}
export const needsAudition=r=>r.hero==='mockingbird'&&r.index>=1&&r.index<=3&&(r.auditions?.length||0)<r.index;
export function classicIndex(r){
  return r.hero==='mockingbird'&&r.index>=1&&r.index<=3?auditionOrder(r)[r.index-1]:r.index;
}
export function classicRules(r){
  if(r.hero==='shoebill'&&r.index===3&&r.trail==='heavy')return heavyTuning;
  return tuning[r.hero][classicIndex(r)];
}

export function tuneClassic(g,b){
  const c=g.classic,level=g.run.intensity??5;
  const f=b.side?c.waves[b.wave][b.order]:b.id?c.allies[b.order-1]:c.player;
  const delta=b.side?level-5:0;
  b.hp=f.hp?f.hp*(1+.045*delta):0;
  b.staminaBoss=c.smash&&!!f.hp;
  b.classicTarget=!!b.side&&g.job?.[2]==='hit';
  if(b.hp&&(!b.side||b.classicTarget))b.healLimit=100;
  // These slots have a difficulty level, but never run the generic fighter AI.
  b.classicScripted=!!b.side&&(b.staminaBoss||b.classicTarget||g.e.style==='choir-mask-gauntlet');
  b.stocks=b.initialStocks=f.stocks;
  b.size=f.size||1;b.percent=f.percent||0;b.noUlt=!!f.noUlt;
  b.profile.dealt*=f.power*(f.fixed?1:1+.015*delta);
  b.profile.speed*=f.speed;
  if(b.id)b.cpu=Math.round(level);
}

const healing={
  'iceworks-siege':22,'marsh-gauntlet':60,'charles-understudies':44,'choir-mask-gauntlet':18,
  'seam-warden-gauntlet':40,'razorbill-splinters':18,'grinch-guard-gauntlet':18,
  'vulture-auction-gauntlet':32,'vulture-false-flock':28,'pelican-boarding-gauntlet':28
};
export function nextClassicWave(g,hero){
  const {style,name}=g.e;
  let amount=healing[style]||0;
  if(name==='Off the Line')amount=30;
  if(name==='All Wings Answer')amount=16;
  if(style==='heisen-batch-gauntlet')amount=name==='Hostile Takeover'?24:name==='Stress Test'?22:14;
  if(style==='opium-forecast-gauntlet'){
    amount=g.run.index===5?1000:14;
    if(g.run.index===5&&g.wave===1)hero.stocks=Math.max(hero.stocks,2);
  }
  hero.percent=Math.max(0,hero.percent-amount);
}

const collected=mask=>((mask||0).toString(2).match(/1/g)||[]).length;
export const boltCount=run=>collected(run.bolts);
export const blossomCount=run=>collected(run.blossoms);
// Original body-center positions, in desktop coordinates.
const gates=[
  [[1250,1780],[2850,1380],[4600,1720]],
  [[1100,1550],[3000,1040],[4820,1580]],
  [[1160,1620],[3040,1180],[4750,1680]],
  [[1200,1720],[3000,1220],[4740,1720]],
  [[1100,1580],[3000,750],[4850,1580]],
  [[1280,1750],[3000,1300],[4680,1750]],
  [[800,1680],[1180,1320],[1620,1680],[2020,1100],[2430,1550],[2820,880],
    [3200,1440],[3610,1100],[4020,1680],[4410,1250],[4830,1580],[5230,1220]]
];
function flowerMarker(g){
  const [x,y]=gates[g.run.index][g.count];
  g.targetPoint={x:x-3000,y:y-g.arena.origin+40*bodyScale(g.birds[0]),action:'flower',caption:'GATE '+(g.count+1)};
}
export function classicCourse(g,b){
  const a=g.arena,r=g.run;
  if(g.e.style==='redline-run'){
    b.x=330+40*bodyScale(b)-3000;b.y=a.main.y;b.floor=a.main;
    g.targetPoint={x:2500,y:a.main.y,action:'finish',caption:'FINISH'};
    return;
  }
  if(r.hero!=='hummingbird')return;
  g.pollen=[];
  if(r.index===7){
    a.vents=[850,1520,2180,2850,3520,4180,4850].slice(0,blossomCount(r))
      .map((x,i)=>({x:x+130-3000,y:2070-i%2*150-a.origin,w:260}));
    return;
  }
  if(r.index<6&&r.blossoms&(1<<r.index))return;
  if(r.index===6){
    b.x=520+40*bodyScale(b)-3000;b.y=1780+80*bodyScale(b)-a.origin;b.floor=null;
  }
  g.total=gates[r.index].length;flowerMarker(g);
}

export function hummingbirdTick(g,b){
  if(b.respawn||!b.stocks)return;
  const t=g.ticks,r=g.run,gate=g.targetPoint,dash=r.index===6;
  if(gate&&Math.hypot(gate.x-b.x,gate.y-b.y)<=(dash?82:74)){
    g.count++;
    g.sounds.playClassicNectarRingSfx(g.count,g.total);
    if(g.count===g.total){
      g.targetPoint=null;r.blossoms|=1<<r.index;
      g.announce('Blossom banked! • +'+(dash?75:15)+' Bird Coins');
      if(dash){g.finish(true,'Hundred-Flower Dash complete');return;}
    }else flowerMarker(g);
  }
  if(dash){if(g.time<=0)g.route.timeout();return;}
  const y=b.y-bodyScale(b)*40;
  if(r.index===4&&g.targetPoint&&t%240===0){
    g.pollen.push({x:g.targetPoint.x,y:g.targetPoint.y-bodyScale(b)*40,vx:0,vy:0,life:135,r:115});
  }
  if(r.index===7){
    const boss=g.foes[0],by=boss.y-bodyScale(boss)*40,dx=b.x-boss.x,dy=y-by;
    if(!boss.respawn&&t%165===0){
      const d=Math.max(1,Math.hypot(dx,dy));
      for(const spread of [-.9,0,.9])g.pollen.push({x:boss.x,y:by,
        vx:(dx*7.2-dy*spread)/d,vy:(dy*7.2+dx*spread)/d,life:180,r:44});
    }
    if(!boss.respawn&&!boss.floor&&t%330>=115&&t%330<=138){
      boss.vx=Math.max(-14,Math.min(14,dx*.035));boss.vy=Math.max(10.5,boss.vy);
    }
  }
  if(g.pollenCooldown)g.pollenCooldown--;
  g.pollen=g.pollen.filter(p=>{
    p.x+=p.vx;p.y+=p.vy;
    if(--p.life<=0)return false;
    if(g.pollenCooldown||Math.hypot(b.x-p.x,y-p.y)>p.r)return true;
    if(!b.invuln)b.percent+=p.vx===0?3:7;
    b.vx=Math.max(-18,Math.min(18,b.vx+(b.x>=p.x?4.2:-4.2)));
    b.vy=Math.min(b.vy,-4.5);b.floor=null;b.stun=Math.max(b.stun,10);
    g.pollenCooldown=28;return false;
  });
}
export function redlineTick(g,b){
  const r=g.run;
  if(r.hero!=='roadrunner'||r.index>=6||r.bolts&(1<<r.index)||!b.stocks||b.respawn)return;
  const damage=g.stats[0].damage;
  const gain=Math.min(36,Math.max(0,damage-(g.lastDamage||0))*1.8);
  g.lastDamage=damage;
  const fast=b.momentum>=120*.64||Math.abs(b.vx)>=10.5;
  g.redline=Math.max(0,Math.min(420,(g.redline||0)+(fast?1+(b.cooldown.attack?.35:0)+gain:-.62)));
  if(g.redline>=420){
    r.bolts|=1<<r.index;
    g.announce('Redline Bolt banked! • +15 Bird Coins');
    return true;
  }
}

export function bankCollectibles(r,match){
  const route=match.route;
  if(route){
    r.score+=route.classicRunScore;r.bonus+=route.classicBonusCoins;
    if(r.hero==='rooster')r.morale=route.classicRoosterMorale;
    if(r.hero==='razorbill')r.seals=route.classicRazorbillSeals.reduce((n,on,i)=>on?n|1<<i:n,0);
  }
  if(r.index>=6)return;
  const bit=1<<r.index;
  if(r.hero==='hummingbird'&&!(r.blossoms&bit)){
    r.score+=350*(match.count||0);
    if(match.run?.blossoms&bit){r.blossoms|=bit;r.bonus+=15;r.score+=1500;}
  }
  if(r.hero==='roadrunner'&&!(r.bolts&bit)&&match.run?.bolts&bit){
    r.bolts|=bit;r.bonus+=15;r.score+=1750;
  }
}

export const redlineRank=time=>time>=42*60?'S':time>=25*60?'A':'B';
// Per-objective rewards survive a timeout. Completion rewards require a win.
// All Bird Coins earned here are paid when the route is cleared.
export function bonusRewards(style,m){
  const n=m.count||0,won=m.winner===0&&!m.route?.expired;
  let points=0,coins=0;
  function earn(c,p){coins+=c;points+=p;}
  function finish(c=75,p=5000){if(won)earn(c,p);}
  switch(style){
    case 'bonus-relay':case 'ripple-hunt':earn(25*n,2500*n);break;
    case 'ice-architect':earn(0,800*Math.max(0,Math.min(3,n-3))+(n>=6?1500:0));finish(50,4000);break;
    case 'perfect-pitch':earn(0,600*n);finish();break;
    case 'quiet-vault':finish();break;
    case 'final-inventory':finish(85,5500);break;
    case 'opium-lucid-dash':{
      const fragments=Math.min(n,12);earn(4*fragments,260*fragments);finish(52,4200);break;
    }
    case 'heisen-calibration':earn(7*n,420*n);finish(51,4200);break;
    case 'titmouse-memory-cache':earn(9*n,520*n);finish(37,4200);break;
    case 'harvest-defense':finish(75,5000+(m.feast||0)*25);break;
    case 'dawn-muster':earn(0,1000*n);finish();break;
    case 'between-lines':earn(0,500*Math.min(4,n));finish();break;
    case 'nectar-dash':earn(0,350*n);finish();break;
    case 'redline-run':
      earn(0,350*(m.checkpoints||0));
      if(redlineRank(m.time)==='S')finish(75,6000);else finish(50,4000);
      break;
  }
  return {points,coins};
}
