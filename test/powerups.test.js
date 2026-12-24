import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SPECIAL,AIM_DOWN,LEFT,RIGHT,UP,profiles} from '../src/match.js';
import {VersusMatch} from '../src/versus-match.js';
import {TrainingMatch} from '../src/training.js';
import {SoloMatch} from '../src/solo-match.js';
import {fighterSlot,presets} from '../src/battles.js';
import {world} from '../src/specials/world.js';
import {takeItem,tickBuffs} from '../src/powerups.js';
import {collectSupplies,tickItems} from '../src/supplies.js';
import {pickupGoal,pickupInput} from '../src/cpu-items.js';
import {Playback,Recording} from '../src/replay.js';
import {stateCheck} from '../src/lockstep.js';

function duel(stage='main-battlefield',rules={},key='eagle',seed=31){
  return new VersusMatch({mode:'battle',teams:false,slots:[fighterSlot(key,0,0),fighterSlot('penguin',0,1)],
    history:[],rules:{...presets[0],...rules},maps:[stage],seed:(seed^0x9e3779b9)>>>0});
}
const solo=(mode,index=0,route='main')=>new SoloMatch({mode,index,hero:'pigeon',level:'normal',
  phase:0,part:'fight',intensity:5,echo:0,deaths:0,route,bracket:['pigeon','eagle']},31);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' vs '+y);
const expire=(g,n)=>{for(let i=0;i<n;i++)tickBuffs(g);};
const at=(b,kind,dx=0,dy=0)=>({kind,x:b.x+dx,y:b.y-40+dy});

test('seed 31 reproduces all four desktop drops and the first outlives 21 seconds',()=>{
  const g=duel();
  while(g.simTick<479)g.step();
  assert.equal(g.items.length,0);
  for(const tick of [480,960,1440,1920]){
    while(g.simTick<tick)g.step();
    assert.equal(g.items.length,tick/480);
  }
  assert.deepEqual(g.items.map(p=>[p.kind,Math.round(p.x+3000),Math.round(p.y+g.arena.origin)]),
    [['Shrink',3059,1855],['Health',2993,654],['Titan',2570,2015],['Titan',2822,2015]]);
  near(g.items[1].x+3000,2992.551952233417);
  near(g.items[1].y+g.arena.origin,654.2778348613441);
});

test('rolls use the simulation clock, including intro, with no random draws when disabled',()=>{
  const training=new TrainingMatch();
  assert.equal(training.introFrames,0);
  for(const g of [training,solo('story'),solo('classic'),solo('adventure'),solo('episodes',0,'pigeon'),solo('rush',2),solo('cup')]){
    g.cpu=()=>0;g.items=[];g.random=()=>.1;g.randomIndex=()=>0;
    g.ticks=478-g.introFrames;g.step();assert.equal(g.items.length,0,g.run.mode);
    g.step();assert.equal(g.items.length,1,g.run.mode);
  }
  for(const g of [duel('variant-crown-duel'),duel(undefined,{items:false}),solo('story',20)]){
    const n=g.items.length;
    g.random=()=>assert.fail('unexpected item roll');
    tickItems(g,480);assert.equal(g.items.length,n);
  }
  const rush=solo('rush');
  rush.cpu=()=>0;rush.ticks=479-rush.introFrames;rush.random=()=>.1;rush.randomIndex=()=>0;rush.step();
  assert.deepEqual(rush.items.map(p=>p.kind),['Thermal','Thermal','Thermal']);
  const g=duel(undefined,{interval:4});let attempts=0;
  g.random=()=>++attempts===1?.8:.1;
  tickItems(g,240);tickItems(g,241);assert.equal(attempts,1);
  tickItems(g,480);assert.equal(g.items.length,1);
});

test('platform sampling respects the island margins, deck motion and open-air fallback',()=>{
  const g=duel('variant-sorting-floor'),a=g.arena,p=a.moving[0];
  const surfaces=a.stage.platforms.filter(f=>f.w>=140&&f.y>120&&f.y<=2370);
  const choice=surfaces.findIndex(f=>f.ref===p);
  assert.ok(choice>=0);
  g.randomIndex=n=>n===surfaces.length?choice:0;
  g.random=()=>.5;tickItems(g,480);
  const [drop]=g.items,{x,y}=drop;
  near(x,(p.left+p.right)/2);near(y,p.y-45);
  a.movePlatforms(87,g.birds);tickItems(g,481);
  assert.notEqual(p.left+p.right,2*x);
  assert.deepEqual(g.items[0],{kind:drop.kind,x,y});
  for(const [key,left] of [['main-battlefield',2496],['main-forest',200],['main-dock',860]]){
    const m=duel(key),rolls=[.79,.72,0,0];
    m.random=()=>rolls.shift();m.randomIndex=()=>0;tickItems(m,480);
    near(m.items[0].x+3000,left);near(m.items[0].y+m.arena.origin,260);
  }
});

test('pickup contact uses the full box, respects slot order and handles several items at once',()=>{
  const g=duel(),[p,q]=g.birds;
  Object.assign(q,{x:p.x,y:p.y});
  g.items=[at(p,'Health',80,-80),at(p,'Speed',-80,80),at(p,'Titan',80.01)];
  p.percent=q.percent=65;
  collectSupplies(g);
  assert.deepEqual([p.percent,q.percent,p.buffs.Speed,g.items.length],[25,65,480,1]);
  p.nest={};q.held=1;
  g.items[0].x=p.x;collectSupplies(g);assert.equal(g.items.length,1);
  q.held=0;collectSupplies(g);assert.equal(q.buffs.Titan,420);
  assert.equal(g.feats[0].totals[6],2);
});

test('Overcharge leaves Vulture’s crow and Titmouse’s planted stash and reuse timer intact',()=>{
  for(const key of ['vulture','titmouse']){
    const g=duel(undefined,{},key),b=g.birds[0],w=world(g),actor=w.players[0];
    g.step(key==='vulture'?SPECIAL:AIM_DOWN|SPECIAL);
    for(let i=0;i<12;i++)g.step();
    const minion=()=>key==='vulture'?w.crowMinions[0]:actor.titmouseSeedStashes[0];
    const summoned=minion(),cd=b.cooldown,reuse=actor.titmouseStashReuseTimer;
    assert.ok(summoned);
    if(key==='titmouse')assert.ok(reuse>0);
    actor.specialCooldown=100;b.cooldown.attack=36;
    g.take(b,'Overcharge');
    assert.equal(b.cooldown,cd);assert.equal(cd.attack,36);
    assert.equal(actor.specialCooldown,0);assert.equal(actor.titmouseStashReuseTimer,reuse);
    assert.equal(b.profile.rate,profiles[key].rate);near(b.profile.dealt,profiles[key].dealt*1.35);
    assert.deepEqual([b.buffs.Rage,b.buffs.Overcharge],[260,300]);
    g.step();assert.equal(w.players[0],actor);assert.equal(minion(),summoned);
    expire(g,259);near(b.profile.dealt,profiles[key].dealt);assert.equal(b.buffs.Overcharge,40);
    g.take(b,'Rage');g.take(b,'Overcharge');near(b.profile.dealt,profiles[key].dealt*2);
    assert.equal(b.buffs.Rage,420);
  }
});

test('Neon has two timers, Thermal only assists flight and Vine grants one swing',()=>{
  const g=duel(),b=g.birds[0];
  Object.assign(b,{canRise:false,double:false,vy:3,facing:-1});
  g.take(b,'Thermal');
  assert.deepEqual([b.vy,b.double,b.canRise,b.buffs.Thermal],[3,false,false,600]);
  g.take(b,'Vine');assert.equal(b.buffs.Vine,480);
  g.take(b,'Neon');
  assert.deepEqual([b.vx,b.vy,b.double,b.canRise],[-24,-18,true,false]);
  assert.deepEqual([g.arena.stage.shakeIntensity,g.arena.stage.hitstopFrames],[20,12]);
  expire(g,180);assert.equal(b.buffs.Neon,0);
  near(b.speedBoost,2.4);near(b.profile.dealt,profiles.eagle.dealt*1.3);
  expire(g,180);near(b.speedBoost,1);near(b.profile.dealt,profiles.eagle.dealt);
  assert.equal(b.buffs.Vine,120);assert.equal(b.buffs.Thermal,240);
});

test('Shrink takes precedence over Titan, anchors the feet or airborne corner and scales damage once',()=>{
  const g=duel(undefined,{},'goose'),[b,o]=g.birds;
  const {x,y}=b;
  g.take(b,'Titan');g.take(o,'Shrink');
  near(b.size,.6);assert.equal(b.x,x);assert.equal(b.y,y);
  near(b.profile.dealt,profiles.goose.dealt*1.4);
  b.floor=null;expire(g,360);near(b.size,1.35);
  near(b.x-x,.75*40*1.16);near(b.y-y,.75*80*1.16);
  expire(g,60);near(b.size,1);near(b.profile.dealt,profiles.goose.dealt);
});

test('Health uses the mode ceiling without cutting oversized starting HP or reviving a knockout',()=>{
  const r=solo('rush'),p=r.birds[0];
  takeItem(r,p,'Health');assert.equal(r.remaining,112);
  p.percent=22;takeItem(r,p,'Health');assert.equal(r.remaining,100);
  for(const g of [solo('adventure'),solo('episodes',0,'pigeon'),r]){
    const b=g.foes[0];b.percent=b.hp-85;
    takeItem(g,b,'Health');near(b.hp-b.percent,100);
    b.percent=b.hp;takeItem(g,b,'Health');near(b.hp-b.percent,0);
  }
  const s=duel(undefined,{hp:150}),b=s.birds[0];b.percent=60;
  s.take(b,'Health');assert.equal(b.hp-b.percent,90);
});

test('CPUs score type, distance and contested routes, commit to pickups and break off in close combat',()=>{
  const g=duel('main-forest'),[b,o]=g.birds;
  b.brain={commit:0};b.x=0;o.x=900;
  const shrink=at(b,'Shrink',120),charge=at(b,'Overcharge',210);
  g.items=[shrink,charge];
  assert.equal(pickupGoal(g,b,o).item,charge);
  assert.equal(pickupInput(g,b,o),RIGHT);assert.equal(b.brain.powerCommit,30);
  o.x=315;assert.equal(pickupGoal(g,b,o).item,shrink);
  b.brain.commit=20;
  g.items=[at(b,'Speed',-95)];
  assert.equal(pickupInput(g,b,o),LEFT);assert.equal(b.brain.powerCommit,44);
  o.x=70;assert.equal(pickupInput(g,b,o),undefined);assert.equal(b.brain.powerCommit,0);
  b.hp=100;b.percent=80;o.x=1100;
  g.items=[at(b,'Rage',90),at(b,'Health',620)];
  assert.equal(pickupGoal(g,b,o).item.kind,'Health');
  b.percent=60;assert.equal(pickupGoal(g,b,o).item.kind,'Rage');
});

test('CPUs in solo routes compete for Health and reject unsafe detours below an island',()=>{
  for(const g of [solo('story'),solo('adventure'),solo('episodes',0,'pigeon'),solo('rush')]){
    const b=g.foes[0],o=g.birds[0];
    Object.assign(b,{x:0,y:0,brain:{},percent:b.hp-25});o.x=700;o.y=0;
    g.items=[at(b,'Health',170)];
    assert.equal(pickupInput(g,b,o),RIGHT,g.run.mode);
  }
  const g=duel(),[b,o]=g.birds;
  b.x=-440;o.x=480;b.brain={};
  g.items=[at(b,'Speed',0,340)];
  assert.equal(pickupInput(g,b,o),undefined);
  const p=g.arena.floors.find(p=>p.y===-260);
  assert.ok(p);Object.assign(b,{x:p.left+55,y:p.y,floor:p});
  g.items=[at(b,'Rage',0,145)];
  assert.equal(pickupInput(g,b,o),LEFT);
  g.items=[at(b,'Speed',60,-205)];
  assert.ok(pickupInput(g,b,o)&UP);
});

test('Crow Surge reproduces desktop pair formation, first movement, contact and expiry',()=>{
  const g=duel(undefined,{items:false}),w=world(g);
  g.mutator='Crow Surge';g.ticks=359-g.introFrames;g.step();
  assert.equal(w.crowMinions.length,0);
  g.step();
  const wave=w.crowMinions;
  assert.equal(g.crows.length,0);
  assert.deepEqual(wave.map(c=>c.prevX),[-120,6120,-120,6120,-120,6120]);
  assert.deepEqual(wave.map(c=>Math.round(c.prevY)),[1241,1241,1523,1523,2256,2256]);
  assert.deepEqual(wave.map(c=>c.target.playerIndex),[0,1,0,1,0,1]);
  assert.ok(wave.every(c=>c.age===1&&!c.owner));
  near(wave[0].x,-116.8725297794257);near(wave[0].vy,-.6774437389340805);
  assert.equal(g.arena.stage.shakeIntensity,12);
  assert.ok(g.killFeed.includes('MUTATOR: Crow surge wave!'));
  const b=w.players[0];
  Object.assign(wave[0],{x:b.bodyCenterX()+10,y:b.bodyCenterY()});
  wave[1].age=1800;
  g.step();near(g.birds[0].percent,3.8);near(b.vy,-7);
  assert.equal(wave.length,4);
});

test('Pigeon Classic starts with six neutral crows and adds an edge wave on tick 361',()=>{
  const g=solo('classic',3),w=world(g);
  assert.equal(g.mutator,'Crow Surge');assert.equal(w.crowMinions.length,6);
  assert.ok(w.crowMinions.every(c=>c.x>=700&&c.x<5300&&c.y>=240&&c.y<760));
  g.ticks=360-g.introFrames;g.step();
  assert.ok([4,6].includes(w.crowMinions.filter(c=>c.prevX===-120||c.prevX===6120).length));
});

test('revision 10 retains its item stream and revision 11 replays Crow Surge after backward seeks',()=>{
  for(const legacy of [true,false]){
    const run=duel(undefined,{stocks:1,mutators:!legacy},'eagle',legacy?31:2).run;
    const g=new VersusMatch(run,false,legacy),record=new Recording(g);
    for(let i=0;i<1400&&g.winner===null;i++){
      const masks=[i<420?0:LEFT,0];g.step(...masks);record.capture(g,masks);
    }
    assert.notEqual(g.winner,null);
    const {tape}=record.finish(g,0);
    if(legacy)tape.revision=10;
    const playback=new Playback(tape);
    playback.seek(playback.length);playback.seek(301);
    const m=playback.game;
    if(legacy){
      assert.equal(m.items[0].kind,'Health');assert.equal(m.items[0].life,1259);
      near(Math.round(m.items[0].x+3000),3227);
    }else{
      assert.equal(m.mutator,'Crow Surge');assert.ok(world(m).crowMinions.length>=4);
    }
    playback.seek(playback.length);assert.equal(stateCheck(playback.game),stateCheck(g));
  }
});
