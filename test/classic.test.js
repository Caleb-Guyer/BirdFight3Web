import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classic,heavy,swift} from '../src/episodes.js';
import {Journal,encounter} from '../src/progress.js';
import {SoloMatch} from '../src/solo-match.js';
import {profiles,Match,RIGHT,DOWN} from '../src/match.js';
import {scaledCombat} from '../src/combat.js';
import {bonusRewards,boltCount,redlineTick,redlineRank,needsAudition} from '../src/classic.js';
import {claim} from '../src/rewards.js';
import {world} from '../src/specials/world.js';

const disk=()=>({raw:null,getItem(){return this.raw;},setItem(k,v){this.raw=v;}});
const fight=(hero,index,extra={})=>new SoloMatch({mode:'classic',index,hero,intensity:5,level:'normal',
  part:'fight',phase:0,echo:0,continues:0,deaths:0,...extra},348);
const tick=(g,n)=>{for(let i=0;i<n&&g.winner===null;i++)g.step();};
const win=()=>({winner:0,ticks:120,time:1200,remaining:112,count:0});
const loss=()=>({...win(),winner:1});

test('184 desktop rosters include 160 Smash battles, seven stamina bosses and 20 multi-stock openings',()=>{
  let games=0,bonus=0,smash=0,mixed=0;
  const overrides=[];
  for(const [hero,route] of Object.entries(classic))for(const [index,e] of route.rounds.entries()){
    const g=fight(hero,index);
    games++;
    if(e.bonus){bonus++;continue;}
    if(scaledCombat(g)){
      smash++;assert.equal(g.birds[0].hp,0);
      if(g.foes.some(b=>b.hp)){
        mixed++;
        assert.ok(g.foes[0].staminaBoss);
      }
      for(const b of g.birds)assert.equal(!!b.hp,b.staminaBoss);
    }else{
      assert.equal(e.style,'null-rock-boss');assert.deepEqual(g.birds.map(b=>b.hp),[112,130]);
    }
    if(g.foes[0].stocks>1)overrides.push(hero+(index+1)+'x'+g.foes[0].stocks);
    for(const b of g.birds)assert.ok(b.stocks>0&&b.profile.speed>0&&b.profile.dealt>0&&b.size>0);
  }
  assert.deepEqual([games,bonus,smash,mixed],[184,23,160,7]);
  assert.deepEqual(overrides.sort(),['eagle8x2','falcon6x2','falcon8x2','phoenix6x2','phoenix8x3','hummingbird8x2',
    'turkey8x3','rooster8x3','roadrunner4x2','roadrunner8x2','penguin5x2','penguin8x3','vulture1x2',
    'bat8x2','pelican8x3','raven8x3','goose5x2','goose8x3','kiwi8x3','pterodactyl8x2'].sort());
  assert.equal(fight('vulture',1).foes.length,3);
  assert.equal(fight('pterodactyl',1).waves.length,1);
  assert.equal(fight('shoebill',3,{trail:'heavy'}).e,heavy);
  assert.equal(fight('shoebill',3,{trail:'swift'}).e,swift);
});

test('Classic rounds intensity before the boss reduction and retains fractional HP scaling',()=>{
  for(let intensity=1;intensity<=9;intensity+=.5){
    const base=Math.round(intensity),boss=Math.max(1,base-1);
    const duel=fight('pigeon',7,{intensity}),rock=duel.foes[0];
    assert.equal(rock.cpu,boss);assert.equal(world(duel).getCpuLevel(rock.id),boss);
    assert.ok(Math.abs(rock.hp-(130+5.85*(intensity-5)))<1e-9);
    assert.equal(duel.birds[0].hp,112);assert.equal(duel.birds[0].healLimit,100);
    assert.equal(fight('eagle',5,{intensity}).foes[0].cpu,boss); // Carrion Regent
    assert.equal(fight('eagle',3,{intensity}).foes[0].cpu,base); // Migration Wall
    for(const b of fight('turkey',0,{intensity}).waves.flat())assert.equal(b.cpu,base);
  }
});

test('scripted Classic bosses, choir masks and targets bypass generic CPU input',()=>{
  const scripted=['mockingbird','razorbill','grinchhawk','vulture','opiumbird','heisenbird','titmouse'];
  for(const [hero,index] of [...scripted.map(key=>[key,7]),['mockingbird',6],['pigeon',6]]){
    const g=fight(hero,index,{intensity:5.5});
    g.cpu=()=>assert.fail('generic AI ran for '+g.e.name);
    tick(g,15);
    for(const b of g.waves.flat()){
      assert.equal(world(g).getCpuLevel(b.id),6);
      assert.equal(world(g).isAI[b.id],false);
      assert.equal(g.arena.stage.isAI[b.id],false);
    }
  }
});

test('Smash has no HP cutoff, preserves sealed Ultimates across stocks, and starts handicaps only once',()=>{
  const g=fight('falcon',7),[p,b]=g.birds;
  assert.equal(b.percent,125);assert.equal(b.noUlt,true);
  p.percent=350;g.step();assert.equal(p.stocks,3);assert.equal(g.remaining,112);
  const speed=b.profile.speed;
  b.x=12000;g.step();assert.equal(b.stocks,1);
  tick(g,81);assert.equal(b.respawn,0);assert.equal(b.percent,132);assert.equal(b.noUlt,true);
  assert.ok(Math.abs(b.profile.speed-speed*1.08/1.04)<1e-6);assert.equal(b.cpu,4);
  g.ko(b);g.freeze=0;g.step();assert.equal(g.winner,0);
});

test('mixed bosses return from ring-outs, scale by intensity, and must run out of health before timeout',()=>{
  for(const hero of ['mockingbird','razorbill','grinchhawk','vulture','opiumbird','heisenbird','titmouse']){
    const g=fight(hero,7),b=g.foes[0],hard=fight(hero,7,{intensity:9}).foes[0];
    assert.ok(Math.abs(hard.hp-b.hp*1.18)<1e-5);
    assert.equal(hard.cpu,9);assert.ok(b.staminaBoss);
    b.percent=70;b.x=9000;g.ko(b);
    assert.equal(b.x,g.arena.center);assert.equal(b.percent,70);assert.equal(g.stats[b.id].falls,0);
    b.percent=b.hp;g.step();assert.equal(g.winner,0,hero);
    const timed=fight(hero,7);timed.time=1;timed.step();assert.equal(timed.winner,1);
  }
  const duel=fight('pigeon',7);duel.time=1;duel.step();assert.ok(duel.overtime&&!duel.smashTie);
});

test('teams outlive their leader and sudden death ignores future waves',()=>{
  const team=fight('pigeon',1);
  team.ko(team.birds[0]);team.freeze=0;team.step();assert.equal(team.winner,null);
  for(const b of team.foes)team.ko(b);
  team.freeze=0;team.step();assert.equal(team.winner,0);assert.equal(team.remaining,0);
  const g=fight('turkey',0),p=g.birds[0];
  g.ko(g.foes[0]);g.freeze=0;g.step();assert.ok(g.route.classicTurkeyFeastDecisionActive);
  g.step(DOWN);assert.equal(g.wave,1);assert.equal(g.foes[0].stocks,2);
  p.stocks=2;g.time=1;g.step();
  assert.equal(g.smashTie,true);assert.equal(g.waves[2][0].stocks,0);
  assert.equal(g.foes[0].percent,300);assert.equal(g.foes[0].noUlt,true);
  const boss=fight('eagle',7);boss.time=1;boss.step();assert.equal(boss.winner,0);
});

test('shared twists, base power and route healing survive stock and wave changes',()=>{
  const turbo=fight('pigeon',1),p=turbo.birds[0];
  assert.equal(p.profile.speed,profiles.pigeon.speed*1.1648);
  assert.deepEqual(turbo.items.map(i=>i.kind),['Thermal']);
  const titan=fight('pigeon',2);
  assert.equal(titan.birds[0].size,1.35);assert.equal(titan.foes[0].size,1.35*titan.foes[0].baseSize);
  assert.deepEqual(titan.items.map(i=>i.kind),['Health','Speed','Health']);
  const opium=fight('opiumbird',5);opium.birds[0].percent=87;
  opium.ko(opium.foes[0]);opium.freeze=0;opium.step();
  assert.equal(opium.wave,1);assert.equal(opium.birds[0].percent,0);assert.equal(opium.birds[0].stocks,2);
  const g=fight('penguin',5);
  assert.equal(g.e.style,'iceworks-siege');
  g.birds[0].percent=70;g.ko(g.foes[0]);g.freeze=0;g.step();
  assert.equal(g.birds[0].percent,48);
});

test('pending continues persist, cost exactly 100, and cannot charge twice or accept stale losses',()=>{
  const d=disk();let j=new Journal(d),r=j.start('classic',0,'pigeon');
  j.data.coins=99;
  const m=new SoloMatch(r);m.winner=1;
  j.resolve(r,m);assert.equal(r.deaths,1);assert.equal(r.continues,0);
  assert.equal(r.intensity,4.5);assert.equal(r.part,'continue');assert.equal(j.decideContinue(r,true),false);
  j.data.coins++;j.save();
  const stale=new Journal(d);
  j=new Journal(d);r=j.data.classic.runs.pigeon;assert.equal(r.part,'continue');
  assert.ok(j.decideContinue(r,true));assert.equal(j.data.coins,0);assert.equal(r.continues,1);
  assert.equal(j.decideContinue(r,true),false);
  assert.equal(stale.decideContinue(stale.data.classic.runs.pigeon,true),false);
  assert.equal(stale.data.coins,100);assert.equal(stale.status,'conflict');
  j.resolve(r,{...loss(),run:m.run});assert.equal(r.part,'fight');
  assert.deepEqual(new Journal(d).data.classic.runs.pigeon,r);
  const w=new SoloMatch(r);w.winner=0;w.time=720;w.birds[0].percent=205;
  j.resolve(r,w);assert.equal(r.score,2000+120+896+1500+1500);
});

test('forfeit, failed storage, end run and developer wallet protect other checkpoints',()=>{
  const d=disk(),j=new Journal(d),r=j.start('classic',0,'eagle'),other=j.start('classic',1,'turkey');
  j.data.coins=125;
  const m=new SoloMatch(r);
  assert.ok(j.forfeitClassic(r,m));assert.equal(j.forfeitClassic(r,m),false);
  assert.equal(r.deaths,1);assert.equal(r.intensity,4.5);assert.equal(r.part,'continue');
  const broken=new Journal({getItem:()=>d.raw,setItem(){throw Error('quota');}});
  assert.equal(broken.decideContinue(broken.data.classic.runs.eagle,true),false);
  assert.equal(broken.data.coins,125);assert.equal(broken.data.classic.runs.eagle.part,'continue');
  assert.ok(j.decideContinue(r,false));
  const copy=new Journal(d);assert.equal(copy.data.classic.runs.eagle,undefined);
  assert.deepEqual(copy.data.classic.runs.turkey,other);assert.equal(copy.data.coins,125);
  assert.equal(j.enterCode('FEATHERDEV'),'enabled');
  j.resolve(other,loss());assert.ok(j.decideContinue(other,true));
  assert.equal(j.data.coins,125);assert.equal(other.continues,1);
});

test('Charles auditions can be reordered once each and keep their place across a paid retry and reload',()=>{
  const d=disk(),j=new Journal(d),r=j.start('classic',1,'mockingbird');j.data.coins=100;
  assert.ok(needsAudition(r));assert.ok(j.chooseAudition(r,3));
  assert.equal(encounter(r).name,'Stolen Voice');assert.equal(j.chooseAudition(r,2),false);
  j.resolve(r,loss());assert.ok(j.decideContinue(r,true));
  assert.equal(encounter(new Journal(d).data.classic.runs.mockingbird).name,'Stolen Voice');
  j.resolve(r,win());assert.equal(j.chooseAudition(r,3),false);assert.ok(j.chooseAudition(r,1));
  j.resolve(r,win());assert.ok(j.chooseAudition(r,2));assert.deepEqual(r.auditions,[3,1,2]);
  assert.equal(new SoloMatch(r).e.name,'Manufactured Voice');
  j.resolve(r,win());assert.equal(encounter(r).name,'The Understudies');
  const bad=JSON.parse(d.raw);bad.classic.runs.mockingbird.auditions=[1,1];d.raw=JSON.stringify(bad);
  assert.equal(new Journal(d).status,'invalid');
});

test('Redline Bolts survive a loss and retry without duplicate payment, then weaken the Still King',()=>{
  const d=disk(),j=new Journal(d);j.enterCode('FEATHERDEV');
  const r=j.start('classic',0,'roadrunner');
  const g=new SoloMatch(r),b=g.birds[0];b.momentum=80;
  for(let n=0;n<419;n++)redlineTick(g,b);
  assert.equal(boltCount(g.run),0);redlineTick(g,b);assert.equal(boltCount(g.run),1);
  j.forfeitClassic(r,g);assert.equal(r.bonus,15);assert.equal(r.score,1750);
  assert.equal(new Journal(d).data.classic.runs.roadrunner.bolts,1);
  j.decideContinue(r,true);j.resolve(r,{...win(),run:{...r}});assert.equal(r.bonus,15);
  const king=fight('roadrunner',7,{bolts:127});king.foes[0].stocks=1;king.step();
  const stage=king.arena.stage;
  assert.equal(stage.classicRoadrunnerBoltCount(),7);assert.equal(stage.nextFall,king.simTick+300+24*7);
  assert.equal(redlineRank(42*60),'S');assert.equal(redlineRank(25*60),'A');assert.equal(redlineRank(1499),'B');
  const course=fight('roadrunner',6);
  for(let i=0;i<900&&course.winner===null;i++)course.step(RIGHT);
  assert.equal(course.winner,0);assert.equal(course.checkpoints,4);
});

test('three flower rings bank a single saved blossom and the sanctuary grows one vent per blossom',()=>{
  const d=disk(),j=new Journal(d),r=j.start('classic',0,'hummingbird');
  j.data.coins=100;
  const g=new SoloMatch(r);
  for(let i=0;i<3;i++){
    const {x,y}=g.targetPoint;Object.assign(g.birds[0],{x,y,vx:0,vy:0,floor:null});
    g.step();assert.equal(g.count,i+1);
  }
  assert.equal(g.targetPoint,null);
  j.forfeitClassic(r,g);assert.equal(r.bonus,15);assert.equal(r.score,2550);
  j.decideContinue(r,true);
  const retry=new SoloMatch(new Journal(d).data.classic.runs.hummingbird);
  assert.equal(retry.targetPoint,null);assert.equal(retry.run.blossoms,1);
  const boss=fight('hummingbird',7,{blossoms:127});boss.ticks=164;boss.step();
  assert.equal(boss.arena.vents.length,7);assert.equal(boss.arena.stage.windVents.length,7);
  assert.equal(boss.pollen.length,3);assert.equal(fight('hummingbird',7).arena.vents.length,0);
});

test('all 14 bonus payouts, partial objectives, and final deductions use desktop points and coins',()=>{
  const values={'bonus-relay':[3,75,7500],'ripple-hunt':[3,75,7500],'dawn-muster':[4,75,9000],
    'ice-architect':[7,50,7900],'perfect-pitch':[4,75,7400],'quiet-vault':[4,75,5000],
    'final-inventory':[8,85,5500],'opium-lucid-dash':[13,100,7320],'heisen-calibration':[7,100,7140],
    'titmouse-memory-cache':[7,100,7840],'harvest-defense':[4,75,7125],'between-lines':[5,75,7000],
    'nectar-dash':[12,75,9200],'redline-run':[1,75,7400]};
  for(const [style,[count,coins,points]] of Object.entries(values)){
    assert.deepEqual(bonusRewards(style,{count,feast:85,winner:0,time:2700,checkpoints:4}),{coins,points},style);
  }
  const d=disk(),j=new Journal(d),r=j.start('classic',6,'pigeon');
  j.resolve(r,{...loss(),count:1});
  assert.equal(r.score,2500);assert.equal(r.bonus,25);assert.equal(r.intensity,5);
  assert.equal(r.index,7);assert.equal(r.part,'fight');assert.equal(r.deaths,0);
  j.data.coins=100;j.resolve(r,loss());j.decideContinue(r,true);
  j.resolve(r,win());assert.equal(r.part,'ending');j.advanceScene(r);
  const saved=new Journal(d);assert.equal(saved.data.coins,225);
  assert.equal(saved.data.classic.records.pigeon.best,r.score-5000);
});

test('Clutch God uses live HP only and Crown Unbroken accepts an EX clear after an EX loss',()=>{
  for(const [hp,damage,expected] of [[150,100,0],[100,88,1],[100,80,0],[100,100,0],[0,180,0]]){
    const j=new Journal(disk()),m=new Match('local',7,['eagle','pigeon']);
    Object.assign(m.birds[0],{hp,stocks:1,percent:damage});m.winner=0;j.collect(m,true);
    assert.equal(j.data.vault.counts[9],expected,hp+' HP, '+damage+' damage');
  }
  const d=disk(),j=new Journal(d),r=j.start('rush',0,'eagle');
  for(let i=0;i<6;i++)j.resolve(r,win());
  j.resolve(r,loss());j.resolve(r,win());
  const saved=new Journal(d),record=saved.data.rush.records.eagle;
  assert.ok(record.ex&&!record.perfect);assert.equal(record.rank,'A');assert.equal(saved.data.vault.counts[23],1);
  assert.ok(saved.trade(claim,23));assert.equal(new Journal(d).trade(claim,23),null);
});
