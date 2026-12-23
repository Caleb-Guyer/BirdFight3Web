import { drive, ash, titan, carrion } from './pilot.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Journal,SAVE_KEY,encounter} from '../src/progress.js';
import {birds} from '../src/catalog.js';
import {newVault,equip,byKey,imageFor} from '../src/rewards.js';
import {SoloMatch} from '../src/solo-match.js';
import {meter,profiles,SPECIAL} from '../src/match.js';
import {world} from '../src/specials/world.js';
import {takeItem} from '../src/powerups.js';
import {tickItems} from '../src/solo-support.js';
import {createFlock,choices,chooseRoute,flockEncounter,offeredPerks,choosePerk,finishBattle,medal,boosts,restoreFlock} from '../src/flock.js';

const memory=()=>{
  const entries=new Map();
  return {getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
};
const run=seed=>createFlock(newVault(),'pigeon',seed);
function draft(r){
  while(r.part==='reward')assert.ok(choosePerk(r,offeredPerks(r)[0]));
}
function summit(seed,route='elite'){
  const r=run(seed);
  for(let i=0;i<7;i++){
    assert.ok(chooseRoute(r,route));finishBattle(r,true,112,2700);draft(r);
  }
  assert.deepEqual(choices(r),['boss']);assert.ok(chooseRoute(r,'boss'));return r;
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b);

// Values from the Java FlockRunState. Pick the first card in every elite draft.
test('desktop seeds match both previews, all fourteen perk shuffles and the guardian through reloads',()=>{
  const cases=[
    ['0','bat/forest','pigeon/battlefield',4,'450 312 435 253 032 145 134 210 321 052 054 514 254 135'],
    ['2','bat/city','pigeon/forest',1,'012 013 405 513 421 105 135 132 042 542 452 532 32 23'],
    ['-7','turkey/skycliffs','roadrunner/forest',4,'143 542 352 104 350 205 214 534 301 052 145 054 240 450'],
    ['-8420173532860954210','pelican/battlefield','eagle/forest',2,'412 450 054 013 324 051 215 532 345 541 145 534 143 314'],
    ['9223372036854775807','turkey/forest','roadrunner/battlefield',4,'514 321 201 421 104 453 124 453 523 350 152 350 025 520']
  ];
  for(const [seed,safe,elite,boss,sequence] of cases){
    const disk=memory();
    let j=new Journal(disk),r=j.startFlock('pigeon',seed);
    function reload(){
      const previous=r;
      j=new Journal(disk);r=j.data.flock.run;
      assert.deepEqual(r,previous);assert.equal(j.status,'saved');
    }
    for(const [key,expected] of [['safe',safe],['elite',elite]]){
      const e=flockEncounter(r,key);
      assert.equal(e.enemies[0].type+'/'+e.stage.slice(5),expected);
      assert.deepEqual(flockEncounter(r,key),e);
    }
    const offers=[];
    for(let i=0;i<8;i++){
      const route=i===7?'boss':'elite',preview=flockEncounter(r,route);
      assert.ok(j.pickFlock(route));reload();
      assert.deepEqual(encounter(r),preview);
      const m=new SoloMatch(r,12345);
      if(i===7)assert.equal(m.rushIndex,boss);
      m.birds[0].percent=47.5;m.ticks=1733;m.finish(true,'win');
      j.resolve(r,m);const first=disk.getItem(SAVE_KEY);
      j.resolve(r,m);assert.equal(disk.getItem(SAVE_KEY),first);reload();
      while(r.part==='reward'){
        const pool=offeredPerks(r);
        offers.push(pool.join(''));assert.ok(pool.every(id=>r.ranks[id]<3));
        assert.equal(j.pickFlock(6),false);assert.ok(j.pickFlock(pool[0]));reload();
      }
    }
    assert.equal(sequence,offers.join(' '));assert.equal(r.score,2397);assert.equal(r.ticks,8*(1733+179));
    assert.equal(r.health,64.5);assert.equal(medal(r),3);assert.equal(j.data.flock.best,2397);
    assert.equal(j.data.flock.medals.pigeon,3);
  }
});

test('route restrictions, time bonuses, healing, two rests and two-pick drafts are enforced',()=>{
  const r=run(0);
  assert.deepEqual(choices(r),['safe','elite']);
  assert.equal(chooseRoute(r,'rest'),false);assert.equal(chooseRoute(r,'boss'),false);
  assert.ok(chooseRoute(r,'elite'));assert.deepEqual(choices(r),[]);
  finishBattle(r,true,30,1859);
  assert.deepEqual([r.score,r.health,r.picksRemaining],[280,36,2]);
  assert.ok(choosePerk(r,5));assert.equal(r.health,36);
  assert.equal(chooseRoute(r,'safe'),false);assert.equal(finishBattle(r,true,112,0),false);
  draft(r);assert.ok(chooseRoute(r,'safe'));finishBattle(r,true,20,4700);
  assert.equal(r.health,34);assert.equal(r.score,380);
  draft(r);const ranks=r.ranks.slice();
  assert.ok(chooseRoute(r,'rest'));assert.equal(r.health,79);
  assert.ok(chooseRoute(r,'rest'));assert.equal(r.health,112);
  assert.deepEqual(r.ranks,ranks);assert.equal(r.index,4);assert.equal(r.score,380);
  assert.equal(chooseRoute(r,'rest'),false);
  while(r.index<7){chooseRoute(r,'safe');finishBattle(r,true,160,-100);draft(r);}
  assert.deepEqual(choices(r),['boss']);assert.equal(r.score,860);assert.equal(r.ticks,6559);
  chooseRoute(r,'boss');finishBattle(r,true,41.7,18000);
  assert.deepEqual([r.part,r.score,r.health,r.ticks],['won',1252,41.7,20959]);
  assert.equal(medal(r),2);assert.deepEqual(offeredPerks(r),[]);
});

test('all unlocked fighters use one life and the authored opponent, arena, scaling and recovery cache',()=>{
  const j=new Journal(memory());
  assert.throws(()=>j.startFlock('bat',3),/Locked/);
  assert.equal(j.enterCode('FEATHERDEV'),'enabled');
  const foes=new Set(),arenas=new Set();
  for(const [i,{key}] of birds.entries()){
    const r=j.startFlock(key,BigInt(i+1)*78463498435673n);
    assert.equal(j.startFlock(key,18),null);
    for(let k=0;k<7;k++){
      for(const route of choices(r).slice(0,2)){
        const e=flockEncounter(r,route),f=e.enemies[0],elite=route==='elite';
        const copy=structuredClone(r);chooseRoute(copy,route);
        const m=new SoloMatch(copy),b=m.birds[0],o=m.foes[0];
        foes.add(o.key);arenas.add(m.arena.key);
        assert.deepEqual([b.key,b.hp,b.stocks,m.time,m.waves.length,m.friends.length],[key,112,1,7200,1,0]);
        assert.deepEqual([o.key,o.hp,o.cpu],[f.type,elite?115+10*k:80+6*k,elite?6+Math.floor(k/4):4+Math.floor(k/3)]);
        near(o.profile.speed,profiles[o.key].speed*(elite?1.06:.96));
        near(o.profile.dealt,profiles[o.key].dealt*((elite?.98:.75)+.03*k));
        assert.deepEqual(m.items.map(i=>i.kind),['Health','Speed','Health']);
        m.step();assert.equal(m.remaining,r.health);
      }
      chooseRoute(r,'safe');finishBattle(r,true,57,1200);draft(r);
    }
    j.abandonFlock();
  }
  assert.equal(foes.size,8);assert.equal(arenas.size,4);
  assert.equal(j.data.flock.best,0);assert.deepEqual(j.data.flock.medals,{});
});
test('perks change real hits, hazard damage, movement, cooldowns and meter without touching other modes',()=>{
  const base=structuredClone(profiles.pigeon),r=run(2);
  chooseRoute(r,'safe');r.ranks=[3,3,3,3,3,3];
  const m=new SoloMatch(r),[b,o]=m.birds,mods=boosts(r.ranks);
  near(b.profile.speed,base.speed*1.04*1.24);near(b.profile.taken,base.taken/1.45);
  b.cooldown.special=100;m.step();near(b.cooldown.special,100-base.rate*1.45);
  b.ult=0;meter(b,10);near(b.ult,10*base.ult*1.6);
  m.hit(b,o,20,1,0,'attack');assert.equal(o.percent,Math.round(20*base.dealt*1.05*1.36*o.profile.taken));
  m.hit(o,b,30,1,0,'attack');assert.equal(b.percent,Math.round(30*o.profile.dealt*base.taken/1.45));
  const before=b.percent;m.arena.hurt(m,b,9,-12);near(b.percent-before,9*mods.taken);
  assert.deepEqual(profiles.pigeon,base);
  const classic=new SoloMatch({mode:'classic',index:0,hero:r.hero,part:'fight',intensity:5,level:'normal'});
  assert.equal(classic.birds[0].profile.rate,base.rate);assert.equal(classic.birds[0].flockGuard,undefined);
});
// Desktop harness openings use the chosen guardian, independent of the route
// index. Keep each test free of player/CPU inputs unless explicitly driven.
function guardian(seed){
  const m=new SoloMatch(summit(seed,'safe'));
  m.cpu=()=>0;
  return m;
}
function phase(m,ratio){
  for(const b of m.foes)if(b.stocks)b.percent=b.hp*(1-ratio);
  m.freeze=0;m.step();
}
const drops=m=>m.items.map(p=>[p.x+3000,p.y+m.arena.origin,p.kind]);

test('the ascent uses the original guardian roster, team order, boss easing and mutator',()=>{
  for(const [seed,map,seconds,team,hp,cpu,size,x,y,mutator] of [
    [2,'CAVE',100,['Pigeon','Ashen Phoenix'],[112,162.432],[3],[1,1.05],[2174.4,3825.6],2400,'Rage Frenzy'],
    [4,'BATTLEFIELD',95,['Pigeon','Umbra Bat','Titan Pelican'],[112,112,203.04],[6,3],
      [1.35,1.377,1.647],[2052.4,3000,3947.6],1970,'Titan Rumble'],
    [0,'VIBRANT_JUNGLE',110,['Pigeon','Nova Phoenix','Carrion Regent','Opium Seer'],[112,126,169.2,134.0064],
      [7,4,4],[1,1,1.14,1.04],[2174.4,2724.8,3275.2,3825.6],2400,'Overcharge Brawl']
  ]){
    const m=guardian(seed),a=m.arena;
    assert.equal(m.time,seconds*60);assert.equal(m.mutator,mutator);
    assert.deepEqual(m.birds.map(b=>b.title),team);
    assert.deepEqual(m.birds.slice(1).map(b=>b.cpu),cpu);
    assert.equal(a.stage.selectedMap,map);
    for(const [i,b] of m.birds.entries()){
      near(b.hp,hp[i]);near(b.size,size[i]);near(b.x+3000,x[i]);near(b.y+a.origin,y);
      assert.equal(b.facing,1);assert.equal(b.ult,0);
      near(b.profile.dealt,b.baseProfile.dealt*({2:1.6,4:1.4,0:1.35})[seed]);
      near(b.profile.rate,b.baseProfile.rate);
    }
    m.step();
    assert.equal(m.bossRush.phase,1);assert.equal(m.time,seconds*60-1);
    assert.match(m.bossRush.hud()[1],/Flock Run 8\/8/);
    assert.ok(a.stage.bossRushModeActive&&!m.rush);
    assert.equal(a.stage.simTick,180);
    assert.ok(m.killFeed.includes(m.bossRush.current.line));
  }
  for(const hero of ['roadrunner','penguin','shoebill','titmouse']){
    const r=summit(0);r.hero=hero;
    const m=new SoloMatch(r);
    assert.ok(m.foes.every(b=>b.boss&&!b.noUlt));
  }
});

test('Ashfall opens with shock drops and updrafts, one scripted rebirth and a separate 20 HP revival',()=>{
  const m=guardian(2),b=m.foes[0],p=m.birds[0],a=m.arena,v=a.vents[0];
  assert.equal(a.island,false);assert.equal(a.vents.length,3);assert.deepEqual(a.fields,[]);
  assert.ok(p.floor.ground);
  Object.assign(p,{x:v.x,y:v.y-35,floor:null});
  m.step();assert.equal(p.vy,-28);
  assert.deepEqual(drops(m),[[2000,1580,'Titan'],[3000,1420,'Overcharge'],[4000,1580,'Titan'],[3000,1080,'Overcharge']]);
  phase(m,.45);assert.equal(m.bossRush.phase,1);
  const actor=world(m).players[b.id];actor.specialCooldown=910;
  phase(m,.44);near(b.hp-b.percent,100);
  assert.equal(actor.specialCooldown,0);assert.equal(b.buffs.Overcharge,180);
  assert.ok(!b.reborn&&!b.invuln&&a.stage.shakeIntensity>=30);
  phase(m,.40);near(m.bossRush.ratio,.40);
  phase(m,.18);assert.deepEqual(drops(m).slice(-2),[[2100,1540,'Health'],[3900,1540,'Speed']]);
  assert.equal(m.shocks.length,0);
  phase(m,0);assert.equal(b.hp-b.percent,20);assert.ok(b.reborn);
  assert.equal(m.winner,null);assert.equal(m.items.length,6);
  phase(m,0);assert.equal(m.winner,0);
});

test('Titan Dock uses the island, releases standing fighters and removes both sets of rigging once',()=>{
  const m=guardian(4),a=m.arena,s=a.stage,p=m.birds[0],b=m.foes[0];
  assert.equal(a.water,null);assert.ok(a.island&&!a.thermals);
  m.step();
  const w=world(m),platform=a.floors.find(f=>f.right<-300&&f.y===-390);
  Object.assign(p,{x:(platform.left+platform.right)/2,y:platform.y,floor:platform});
  const count=n=>assert.deepEqual([a.floors.length,s.platforms.length,w.platforms.length],[n,n,n]);
  phase(m,.69);count(10);
  phase(m,.68);count(7);assert.equal(p.floor,null);
  assert.ok(!a.floors.includes(platform));assert.ok(s.shakeIntensity>=28);
  w.players[b.id].specialCooldown=120;
  phase(m,.34);count(4);assert.equal(b.buffs.Rage,300);
  assert.equal(w.players[b.id].specialCooldown,0);
  phase(m,.12);count(4);
  assert.deepEqual(drops(m).slice(3),[[2650,1540,'Titan'],[3350,1540,'Health']]);
  assert.equal(guardian(4).arena.floors.length,10);
});

test('Carrion gates use shared HP, rally both allies and send one owned flight against both enemies',()=>{
  const m=guardian(0),a=m.arena,[p,nova,regent,seer]=m.birds;
  assert.deepEqual([a.nectar.length,a.stage.swingingVines.length,a.vents.length],[5,3,2]);
  assert.deepEqual(drops(m),[[2200,1200,'Vine'],[3800,1200,'Vine']]);
  p.percent=80;nova.percent=60;regent.percent=regent.hp*.7;
  m.step();assert.equal(m.bossRush.phase,1);
  const w=world(m);w.players[0].specialCooldown=100;
  phase(m,.58);assert.equal(m.bossRush.phase,2);
  for(const b of [p,nova]){
    near(b.hp-b.percent,90);assert.equal(b.buffs.Speed,180);
    assert.equal(w.players[b.id].specialCooldown,0);
  }
  assert.deepEqual([w.crowMinions.length,w.chickMinions.length],[3,3]);
  assert.ok([...w.crowMinions,...w.chickMinions].every(c=>c.owner===w.players[0]));
  for(const b of [regent,seer]){
    const incoming=w.players[b.id].incomingDamageMultiplier();
    near(b.percent,b.hp*.42+12*incoming*b.profile.taken);
  }
  phase(m,.18);assert.equal(m.bossRush.phase,3);
  assert.deepEqual(drops(m).slice(2),[[3000,1420,'Health'],[2100,1280,'Titan'],[3900,1280,'Health']]);
  m.ko(regent);m.freeze=0;m.step();assert.equal(m.winner,null);
  m.ko(seer);m.freeze=0;m.step();assert.equal(m.winner,0);
});

test('the count-in affects scoring and hazard time once, freezes and stale checkpoints do not',()=>{
  const disk=memory(),j=new Journal(disk);
  j.startFlock('pigeon',5);j.pickFlock('safe');
  const r=j.data.flock.run,m=new SoloMatch(r);
  assert.deepEqual(drops(m),[[1600,1580,'Health'],[3000,1440,'Speed'],[4400,1580,'Health']]);
  near(m.birds[0].x,-134.4);near(m.foes[0].x,134.4);
  m.freeze=3;for(let i=0;i<3;i++)m.step();
  assert.equal(m.ticks,0);assert.equal(m.time,7200);
  m.foes[0].percent=m.foes[0].hp;m.step();
  const other=new SoloMatch(structuredClone(r));other.finish(true,'win');
  j.resolve(r,other);assert.equal(r.index,0);
  j.resolve(r,m);j.resolve(r,m);
  assert.equal(r.score,157);assert.equal(r.ticks,180);
  assert.deepEqual(new Journal(disk).data.flock.run,r);
});

test('simulation rolls match java.util.Random even when two seeds share their low 32 bits',()=>{
  for(const [seed,...expected] of [
    [2,.8221849872077425,3,.12175405768411796,5],
    [4294967298,.7222856958215058,5,.49310720338675995,5],
    [-1,.17790457969266826,2,.4304366508176244,4]
  ]){
    const r=run(seed);chooseRoute(r,'safe');
    const m=new SoloMatch(r);
    assert.deepEqual([m.random(),m.randomIndex(6),m.random(),m.randomIndex(7)],expected);
    m.step();assert.equal(m.arena.stage.rng,m.simRandom);
    assert.notEqual(m.arena.stage.renderRandom,m.simRandom);
  }
});

test('random supplies respect the original stage pools, platform preference, and 480-tick clock',()=>{
  for(const [seed,kind] of [[0,'Rage'],[1,'Thermal'],[2,'Neon'],[5,'Rage'],[null,'Vine']]){
    const r=run(seed??0);chooseRoute(r,'safe');
    const m=seed===null?guardian(0):new SoloMatch(r),a=m.arena;
    assert.ok(!a.boost);
    const rolls=[.80,.79,.9,0,.5,kind==='Rage'?.34:.32];
    m.random=()=>rolls.shift();
    m.randomIndex=n=>Math.floor(m.random()*n);
    a.stage.simTick=479;tickItems(m);assert.equal(rolls.length,6);
    a.stage.simTick++;tickItems(m);assert.equal(rolls.length,5);
    a.stage.simTick=960;tickItems(m);assert.equal(rolls.length,0);
    assert.deepEqual(drops(m).at(-1),[seed===5?2496:200,1200,kind]);
    rolls.push(.4,.4,0,.5,.85,0);a.stage.simTick=1440;tickItems(m);
    const item=m.items.at(-1);
    assert.ok(a.floors.some(f=>item.y===f.y-45&&item.x>=f.left&&item.x<=f.right));
  }
});

test('both teams contest caches, and Neon and Vine use their own timers and impact effects',()=>{
  const r=run(2);chooseRoute(r,'elite');
  const m=new SoloMatch(r),[p,b]=m.birds;
  m.cpu=()=>0;p.percent=18;b.percent=25;
  m.items=[p,b].map(o=>({x:o.x,y:o.y-40,kind:'Health'}));
  m.step();assert.equal(m.items.length,0);near(m.remaining,112);near(b.hp-b.percent,100);
  takeItem(m,p,'Neon');
  assert.deepEqual([p.buffs.Neon,p.buffs.Speed,p.buffs.Rage,p.vx,p.vy],[180,360,360,24,-18]);
  near(p.profile.speed,p.baseProfile.speed*2.4);near(p.profile.dealt,p.baseProfile.dealt*1.3);
  assert.equal(m.arena.stage.hitstopFrames,12);assert.ok(p.double);
  const g=guardian(0),hero=g.birds[0];g.step();
  takeItem(g,hero,'Vine');assert.equal(hero.buffs.Vine,480);
  assert.equal(g.arena.stage.hitstopFrames,10);
  g.freeze=0;g.step();assert.equal(hero.buffs.Vine,479);
  Object.assign(hero,{x:0,y:340,floor:null});
  g.step(SPECIAL);assert.equal(hero.buffs.Vine,0);assert.ok(hero.vine);
});

test('a timeout, death or ring-out ends the run even with a living ally and never awards a medal',()=>{
  for(const reason of ['timeout','death','fall']){
    const disk=memory(),j=new Journal(disk),r=summit(8);
    j.data.flock.run=r;j.save();
    const m=new SoloMatch(r),b=m.birds[0];
    assert.equal(m.friends[0].key,'bat');
    if(reason==='timeout'){m.time=1;b.percent=67;}
    if(reason==='death')b.percent=112;
    if(reason==='fall'){b.y=10000;b.floor=null;}
    m.step();assert.equal(m.winner,1);assert.equal(m.friends[0].stocks,1);
    j.resolve(r,m);assert.equal(r.part,'lost');assert.equal(r.health,reason==='timeout'?45:0);
    assert.equal(medal(r),0);assert.equal(j.data.flock.best,0);
    assert.deepEqual(new Journal(disk).data.flock.run,r);
  }
  const r=run(4);chooseRoute(r,'elite');finishBattle(r,true,NaN,900);
  assert.equal(r.part,'lost');assert.equal(r.health,0);
});

test('full seeded runs survive reloads and beat all three guardians with in-memory controls',()=>{
  for(const [seed,title,score,style] of [[8,'Titan Pelican',1663,titan],[15,'Ashen Phoenix',1652,ash],[23,'Carrion Regent',1636,carrion]]){
    const disk=memory();let j=new Journal(disk);j.startFlock('pigeon',seed);
    const prev=structuredClone(j.data);
    for(const route of ['elite','safe','safe','rest','safe','elite','safe','boss']){
      assert.ok(j.pickFlock(route));if(route==='rest')continue;
      j=new Journal(disk);const r=j.data.flock.run;
      function play(seed){
        const m=new SoloMatch(r,seed),b=m.birds[0];b.cpu=9;
        if(route==='boss'){
          assert.equal(m.foes[0].title,title);assert.equal(m.rush,false);
          assert.ok(statSync('assets/thumbs/'+m.e.stage+'.png').size>0);
          for(const enemy of [...m.foes,...m.friends]){
            const file=imageFor(byKey.get(enemy.skinKey),enemy.key,'heroes');
            assert.ok(statSync('assets/'+file).size>0);
          }
        }
        for(let frame=0;frame<10000&&m.winner===null;frame++)m.step(drive(m,b,frame,style));
        assert.equal(m.winner,0);
        if(route==='boss')assert.equal(m.bossRush.phase,3);
        if(route==='boss'&&title==='Ashen Phoenix')assert.ok(m.foes[0].reborn);
        return m;
      }
      const a=play(15),b=play(999);
      assert.deepEqual([a.ticks,a.simRandom,a.remaining,a.stats],[b.ticks,b.simRandom,b.remaining,b.stats]);
      j.flush(a);j.resolve(r,a);while(r.part==='reward')j.pickFlock(offeredPerks(r)[0]);
    }
    const {flock,...after}=new Journal(disk).data;delete prev.flock;
    assert.deepEqual(after,prev);assert.equal(flock.best,score);assert.equal(flock.medals.pigeon,3);
    assert.equal(flock.run.part,'won');
  }
});
test('Bronze, Silver and Gold are per bird, improve only on clears and survive abandonment',()=>{
  const disk=memory(),j=new Journal(disk);
  for(const [hero,score,expected] of [['eagle',1099,1],['pigeon',1100,2],['eagle',1549,2],['pigeon',1550,3],['pigeon',1099,3]]){
    const r=summit(42,'safe');r.hero=hero;r.score=score-350-32;
    j.data.flock.run=r;
    const m=new SoloMatch(r);m.birds[0].percent=80;m.ticks=3900;m.finish(true,'win');
    j.resolve(r,m);assert.equal(j.data.flock.medals[hero],expected);
  }
  const r=j.startFlock('pigeon',2);j.pickFlock('elite');finishBattle(r,true,65,40);
  j.pickFlock(offeredPerks(r)[0]);assert.ok(j.abandonFlock());assert.equal(j.abandonFlock(),false);
  const saved=new Journal(disk).data.flock;
  assert.equal(saved.run.part,'lost');assert.equal(saved.best,1550);
  assert.deepEqual(saved.medals,{pigeon:3,eagle:2});
});
test('equipment is captured at run start and survives changing wardrobe, developer activation and reloads',()=>{
  const disk=memory(),j=new Journal(disk);
  j.trade(equip,0,'eagle','SKY_KING_EAGLE');
  const r=j.startFlock('eagle',-9223372036854775808n);
  j.pickFlock('safe');j.trade(equip,0,'eagle',null);
  assert.equal(j.enterCode('FEATHERDEV'),'enabled');
  let resumed=new Journal(disk);
  assert.deepEqual(resumed.data.flock.run,r);
  assert.equal(new SoloMatch(resumed.data.flock.run).birds[0].skinKey,'SKY_KING_EAGLE');
  resumed.abandonFlock();resumed.startFlock('eagle',3);resumed.pickFlock('elite');
  resumed.trade(equip,0,'eagle','SKY_KING_EAGLE');
  assert.equal(new SoloMatch(new Journal(disk).data.flock.run).birds[0].skinKey,null);
});
test('old profiles migrate without writes and malformed checkpoints leave other progress intact',()=>{
  const disk=memory(),j=new Journal(disk);j.data.coins=177;
  j.start('classic',0,'pigeon');const old=structuredClone(j.data);delete old.flock;
  disk.setItem(SAVE_KEY,JSON.stringify(old));const migrated=new Journal(disk);
  assert.equal(disk.getItem(SAVE_KEY),JSON.stringify(old));assert.equal(migrated.data.flock.run,null);
  migrated.data.flock.best=1190;migrated.data.flock.medals={pigeon:2,eagle:19};
  const r=migrated.startFlock('eagle',3);migrated.pickFlock('safe');
  for(const bad of [{seed:'1.5'},{seed:'9223372036854775808'},{skin:'CITY_PIGEON'},{hero:'bat'},
      {part:'reward'},{part:'won'},{health:113},{path:['rest']},{path:['boss']},{ranks:[9]},{rests:3},
      {path:['safe','safe']},{score:-1},{ticks:1e10},{ranks:[1,0,0,0,0,0]},{picksRemaining:1}]){
    const d=structuredClone(migrated.data);d.flock.run={...r,...bad};disk.setItem(SAVE_KEY,JSON.stringify(d));
    const loaded=new Journal(disk);
    assert.equal(loaded.status,'saved');assert.deepEqual(loaded.data.classic,old.classic);assert.equal(loaded.data.coins,177);
    assert.deepEqual(loaded.data.flock,{version:1,run:null,best:1190,medals:{pigeon:2}});
  }
  const won=summit(8);finishBattle(won,true,75,2600);
  assert.equal(restoreFlock({version:1,run:won},newVault()).medals.pigeon,3);
});
test('stale tabs, invalid saves and disabled storage never overwrite the previous run',()=>{
  const disk=memory(),a=new Journal(disk),b=new Journal(disk);
  a.startFlock('eagle',15);a.pickFlock('safe');const before=disk.getItem(SAVE_KEY);
  b.startFlock('pigeon',8);assert.equal(b.status,'conflict');assert.equal(disk.getItem(SAVE_KEY),before);
  disk.setItem(SAVE_KEY,'{oops');
  const bad=new Journal(disk);bad.startFlock('eagle',2);
  assert.equal(bad.status,'invalid');assert.equal(disk.getItem(SAVE_KEY),'{oops');
  const temp=new Journal({getItem:()=>null,setItem:()=>{throw Error('Full');}});
  temp.startFlock('eagle');temp.pickFlock('elite');
  assert.equal(temp.status,'unavailable');assert.equal(temp.data.flock.run.part,'fight');
});
