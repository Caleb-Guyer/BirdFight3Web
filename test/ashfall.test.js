import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createChallenge} from '../src/challenges.js';
import {normal} from '../src/combat.js';
import {profiles} from '../src/match.js';
import {takeItem,tickBuffs} from '../src/powerups.js';
import {Journal} from '../src/progress.js';
import {buy} from '../src/rewards.js';
import {SoloMatch} from '../src/solo-match.js';
import {collectSupplies,tickItems} from '../src/supplies.js';
import {world} from '../src/specials/world.js';
import {drawPickups} from '../src/art/pickups.js';
import {drive,special,tilt} from './pilot.js';

const match=(index,seed=8)=>new SoloMatch({...createChallenge('trial','phoenix',{birds:['phoenix']}),index},seed);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const power=b=>b.profile.dealt/profiles[b.key].dealt;
const speed=b=>b.profile.speed/profiles[b.key].speed;
const hp=b=>b.hp-b.percent;
const disk=()=>({value:null,getItem(){return this.value;},setItem(k,v){this.value=v;}});
function journal(store){
  const j=new Journal(store);
  j.data.coins=5700;
  assert.equal(j.trade(buy,4,()=>3.5/15)[0].bird,'phoenix');
  return j;
}

// Measured after the desktop roster, arena, match mode and spawn passes.
test('Ashfall fighters use the actual opening HP, CPU, positions and mutator-adjusted profiles',()=>{
  const teams=[
    [['phoenix',128,1.21,1.2096,2382.4],['falcon',118,1.166,1.232,3617.6,5,'DUNE_FALCON']],
    [['phoenix',128,1.485,1.08,1224.4],['roadrunner',104,1.35,1.18,3000,6,'MIRAGE_ROADRUNNER'],
      ['hummingbird',88,1.269,1.24,4775.6,6,'SUNFLARE_HUMMINGBIRD']],
    [['phoenix',128,1.76,1.08,2382.4],['phoenix',263.2,1.97104,1.0584,3617.6,7,'ASHEN_SOVEREIGN_PHOENIX']]
  ];
  for(const [i,team] of teams.entries()){
    const g=match(i);
    assert.equal(g.arena.key,'main-ashfall-cathedral');
    assert.equal(g.time,[85,95,110][i]*60);
    assert.equal(g.mutator,['Turbo Brawl','Overcharge Brawl','Rage Frenzy'][i]);
    assert.equal(g.e.announcer,['Pyrecaster','Ashcaller','Rebirth Oracle'][i]);
    assert.equal(g.plan.song||g.arena.data.song,i===2?'music-boss.mp3':'music-ashfall.mp3');
    assert.equal(g.birds.length,team.length);
    for(const [id,[key,health,damage,haste,x,cpu,skin]] of team.entries()){
      const b=g.birds[id];
      assert.deepEqual([b.key,b.cpu,b.skinKey],[key,cpu,skin]);
      near(hp(b),health);near(power(b),damage);near(speed(b),haste);
      near(b.x+3000,x);near(b.y+g.arena.origin,2262);
      assert.equal(b.floor,g.arena.main);
      assert.deepEqual([b.facing,b.size,b.stocks,b.ult,b.profile.rate],[1,1,1,0,profiles[key].rate]);
      assert.equal(b.boss,i===2&&id===1);
    }
  }
});

test('Trial layouts combine cathedral, rite and twist objects in desktop order',()=>{
  const base=[[1460,2204,300],[2830,1950,340],[4240,2204,300]];
  const vents=[
    [...base,[1420,1970,430],[3000,1880,620],[4580,1970,430],[900,2020,420],[2800,1980,520],[4700,2020,420]],
    base,[...base,[1040,2010,360],[3000,1760,760],[4960,2010,360]]
  ];
  const loot=[
    [[3000,1160,'Thermal'],[3000,1420,'Thermal']],
    [[1700,1520,'Speed'],[4300,1520,'Health'],[2000,1580,'Titan'],[3000,1420,'Overcharge'],[4000,1580,'Titan']],
    [[1800,1500,'Rage'],[3000,1220,'Overcharge'],[4200,1500,'Health'],[1600,1580,'Rage'],[3000,1420,'Overcharge'],[4400,1580,'Speed']]
  ];
  for(let i=0;i<3;i++){
    const g=match(i),a=g.arena;
    assert.deepEqual(a.stage.windVents.map(v=>[v.x,v.y,v.w]),vents[i]);
    assert.deepEqual(g.items.map(p=>[p.x+3000,p.y+a.origin,p.kind]),loot[i]);
    assert.equal(a.stage.redFlashAlpha,i===2?.22:0);
    assert.ok(g.killFeed.some(s=>s.startsWith('ASHFALL TRIAL:')));
    assert.ok(g.killFeed.some(s=>s.startsWith('ASHFALL TRIAL TWIST:')));
    assert.equal(world(g).crowMinions.length,i===1?4:0);
  }
});

test('Thermals lift, geysers hit on the staggered impact tick, and unowned crows attack both sides',()=>{
  const g=match(0),p=g.birds[0],v=g.arena.vents[3];
  Object.assign(p,{x:v.x,y:v.y-35,floor:null});
  g.step(0);assert.equal(g.arena.stage.simTick,180);
  assert.equal(p.vy,-28);assert.equal(p.percent,0);
  const h=match(2),hero=h.birds[0];
  hero.x=1420;h.ticks=32;h.step(0);
  assert.equal(h.arena.stage.simTick,212);assert.ok(hero.stun&&hero.vy<=-22);
  assert.equal(h.feats[0].totals[31],1);
  near(hero.percent,22*profiles.phoenix.taken);
  const c=match(1),w=world(c);
  assert.deepEqual(w.crowMinions.map(b=>[b.x,b.y]),[[1180,520],[2060,420],[3940,420],[4820,520]]);
  for(const [i,crow] of w.crowMinions.entries()){
    assert.equal(crow.owner,null);assert.equal(crow.target,null);
    const victim=c.birds[i%3];
    Object.assign(crow,{x:victim.x+3000,y:c.arena.origin-40});
  }
  c.step(0);
  assert.ok(c.birds.every(b=>b.percent>0));assert.equal(w.crowMinions.length,0);
  assert.equal(c.killFeed.filter(s=>s.includes('devours')).length,4);
});

test('Contested pickups use body overlap, ordinary health caps, flight and size timers',()=>{
  const g=match(1),[p,runner,courier]=g.birds;
  p.percent=53;
  g.items=[{x:p.x+80,y:p.y-40,kind:'Health'},{x:runner.x,y:runner.y-40,kind:'Speed'}];
  collectSupplies(g);
  assert.equal(g.items.length,0);assert.equal(hp(p),100);assert.equal(g.feats[0].totals[6],1);
  near(speed(runner),1.18*1.7);assert.equal(runner.buffs.Speed,480);
  takeItem(g,courier,'Health');assert.equal(hp(courier),100);
  takeItem(g,runner,'Health');assert.equal(hp(runner),104);
  takeItem(g,p,'Titan');near(p.size,1.35);near(power(p),1.1*1.4);
  takeItem(g,runner,'Shrink');near(p.size,.6);near(courier.size,1);
  for(let i=0;i<360;i++)tickBuffs(g);
  near(p.size,1.35);
  for(let i=360;i<480;i++)tickBuffs(g);
  near(p.size,1);near(speed(runner),1.18);
  const h=match(0),hero=h.birds[0];
  h.items=[{x:hero.x,y:-40,kind:'Thermal'}];
  h.step(0);assert.equal(hero.buffs.Thermal,600);
  assert.equal(hero.vy,0);assert.equal(h.freeze,10);assert.equal(h.feats[0].totals[13],1);
  near(power(hero),1.21);
});

test('Shared pickup sprites and collection effects leave the combat seed and item positions intact',()=>{
  const g=match(0),w=world(g),seed=g.seed;
  const items=['Speed','Health','Rage','Titan','Thermal','Shrink','Overcharge','Neon','Vine'].map((kind,i)=>({kind,x:100*i,y:-125}));
  const initial=structuredClone(items);
  let depth=0,paint=0;
  const ctx=new Proxy({},{
    get(o,k){return (...args)=>{
      if(k==='save')depth++;
      if(k==='restore')depth--;
      if(k==='fill'||k==='stroke')paint++;
      if(k==='ellipse')assert.equal(typeof args.pop(),'boolean');
      assert.ok(args.every(Number.isFinite));
    };}
  });
  drawPickups(ctx,items,1);
  assert.equal(depth,0);assert.ok(paint>=items.length*3);assert.deepEqual(items,initial);
  for(const item of items)takeItem(g,g.birds[0],item.kind,item);
  assert.equal(w.particles.length,items.length*30+80+100+65+80+80);assert.equal(g.seed,seed);
  assert.ok(w.particles.every(p=>[p.x,p.y,p.vx,p.vy].every(Number.isFinite)));
});

test('Overcharge shortens normals once, keeps special cooldowns and resets them on pickup',()=>{
  const g=match(1),p=g.birds[0],a=world(g).players[0];
  a.specialCooldown=40;
  normal(g,p,'SIDE_SMASH',30);
  const wait=Math.max(10,Math.round(p.move.data.cooldown*.62))+9;
  assert.equal(p.cooldown.attack,wait);g.step(0);
  near(p.cooldown.attack,wait-profiles.phoenix.rate);
  assert.equal(a.specialCooldown,39);assert.equal(p.ult,0);
  takeItem(g,p,'Overcharge');
  assert.equal(a.specialCooldown,0);near(p.cooldown.attack,wait-profiles.phoenix.rate);
  assert.ok(p.buffs.Overcharge>14000&&p.buffs.Rage>14000);
  const h=match(0),x=h.birds[0];
  takeItem(h,x,'Overcharge');
  near(power(x),1.21*1.35);
  for(let i=0;i<260;i++)tickBuffs(h);
  assert.equal(x.buffs.Overcharge,40);near(power(x),1.21);
});

test('Ashen Mirror has sustained Rage, independent lethal revivals and no scripted Phoenix phase',()=>{
  const g=match(2),[p,boss]=g.birds;
  boss.percent=boss.hp*.8;
  g.ticks=299;g.step(0);
  near(hp(boss),263.2*.2);assert.equal(g.alerts.size,0);assert.equal(g.shocks.length,0);
  assert.equal(g.items.length,6);near(power(boss),1.97104);
  takeItem(g,p,'Rage');takeItem(g,p,'Overcharge');
  near(power(p),2.2);collectSupplies(g);near(power(p),2.2);
  for(const b of [p,boss]){
    b.percent=b.hp-1;
    g.arena.stage.players[b.id].receiveExternalDamage(30);
    assert.ok(b.reborn);near(hp(b),20);near(b.size,.75);assert.equal(b.stocks,1);
    near(power(b),(b.id?1.97104:1.76)*.8);near(speed(b),(b.id?1.0584:1.08)*1.35);
    b.percent=3;takeItem(g,b,'Health');near(hp(b),20);
  }
  g.freeze=0;g.step(0);assert.equal(g.winner,null);
  boss.percent=20;g.step(0);assert.equal(g.winner,0);
});

test('Normal drops use the 480-tick chance and island bounds, and a timeout starts the crow swarm',()=>{
  const g=match(0),s=g.arena.stage,rolls=[.8,.79,.1,0,0,.99,.1,.9,.5,0,0];
  g.random=()=>rolls.shift();
  g.randomIndex=n=>Math.floor(g.random()*n);
  s.simTick=479;tickItems(g);assert.equal(rolls.length,11);
  s.simTick++;tickItems(g);assert.equal(g.items.length,2);
  s.simTick=960;tickItems(g);
  assert.deepEqual(g.items.at(-1),{x:-2010,y:-45,kind:'Titan'});
  s.simTick=1440;tickItems(g);
  assert.deepEqual(g.items.at(-1),{x:0,y:260-g.arena.origin,kind:'Health'});
  const c=match(1);c.time=1;c.step(0);
  assert.ok(c.overtime);assert.equal(c.winner,null);assert.equal(c.shocks.length,0);
  assert.ok(c.killFeed[0].includes('SUDDEN DEATH'));
});

test('Forfeit charges a single life, saves the same rite and clears only the exhausted Trial',()=>{
  const store=disk();let j=journal(store),r=j.challenge('trial','phoenix');
  j.challenge('cup','eagle');
  const win=new SoloMatch(r);win.finish(true,'Win');j.resolve(r,win);
  const amount=j.data.coins,stats=structuredClone(j.data.vault.fighters);
  const m=new SoloMatch(r),stale=new SoloMatch(r);
  m.ticks=73;j.resolve(r,m);assert.equal(r.deaths,0);
  assert.ok(j.forfeitTrial(r,m));assert.equal(j.forfeitTrial(r,m),false);
  stale.finish(true,'Stale');j.resolve(r,stale);
  assert.equal(r.index,1);assert.equal(r.deaths,1);assert.equal(r.elapsed,73);
  j=new Journal(store);r=j.data.vault.runs.trial;
  assert.equal(j.status,'saved');assert.equal(r.deaths,1);assert.equal(r.index,1);
  const retry=new SoloMatch(r);
  assert.equal(retry.remaining,128);assert.equal(retry.time,5700);assert.equal(world(retry).crowMinions.length,4);
  assert.ok(j.forfeitTrial(r,retry));assert.ok(j.forfeitTrial(r,new SoloMatch(r)));
  assert.equal(r.part,'out');assert.equal(r.deaths,3);
  j=new Journal(store);const v=j.data.vault;
  assert.equal(v.runs.trial,undefined);assert.equal(v.runs.cup.index,0);
  assert.equal(v.trials,0);assert.equal(j.data.coins,amount);assert.deepEqual(v.fighters,stats);
  const fresh=j.challenge('trial','phoenix'),old=new SoloMatch(fresh);
  assert.equal(fresh.index+fresh.deaths,0);
  assert.ok(j.abandonTrial(fresh));assert.equal(j.forfeitTrial(fresh,old),false);
  assert.equal(new Journal(store).data.vault.runs.trial,undefined);
  const replacement=j.challenge('trial','phoenix');
  assert.equal(j.forfeitTrial(replacement,old),false);
  old.finish(true,'Stale');j.resolve(replacement,old);
  assert.equal(replacement.index+replacement.deaths,0);assert.equal(j.data.coins,amount);
});

test('A full input-driven Trial saves each win, grants the skin once and pays the repeat bonus',()=>{
  const store=disk();let j=journal(store);
  j.challenge('trial','phoenix');
  const start=j.data.coins;
  for(let i=0;i<3;i++){
    j=new Journal(store);
    const r=j.data.vault.runs.trial,m=new SoloMatch(r,8),p=m.birds[0];
    const style={...(i===1?special:tilt),approach:0};
    for(let t=0;t<12000&&m.winner===null;t++)m.step(drive(m,p,t,style));
    assert.equal(m.winner,0,m.e.name);assert.equal(m.shocks.length,0);
    assert.equal(m.alerts.size,0);
    if(i===2)assert.ok(p.reborn&&m.foes[0].reborn);
    assert.equal(j.forfeitTrial(r,m),false);j.resolve(r,m);j.resolve(r,m);
    if(i===2){assert.equal(r.payout,650);assert.ok(r.newSkin);}
  }
  j=new Journal(store);assert.equal(j.data.coins-start,120+130+120+650);
  const r=j.challenge('trial','phoenix');
  for(let i=0;i<3;i++){
    const m=new SoloMatch(r);m.finish(true,'Win');j.resolve(r,m);
  }
  assert.equal(r.payout,160);assert.equal(r.newSkin,false);
  const v=new Journal(store).data.vault;
  assert.equal(v.trials,2);assert.equal(v.runs.trial,undefined);
  assert.equal(v.owned.filter(k=>k==='ASHEN_SOVEREIGN_PHOENIX').length,1);
});
