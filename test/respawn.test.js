import {test} from 'node:test';
import assert from 'node:assert/strict';
import {birds} from '../src/catalog.js';
import {SoloMatch} from '../src/solo-match.js';
import {Recording,Playback} from '../src/replay.js';
import {VersusMatch} from '../src/versus-match.js';
import {presets,fighterSlot} from '../src/battles.js';
import {world} from '../src/specials/world.js';
import {connect,useMoveName} from '../src/combat.js';
import {takeItem} from '../src/powerups.js';
import {stateCheck} from '../src/lockstep.js';
import {sceneFor} from '../src/art/scene.js';
import {GRAB,UP,RIGHT,LEFT,DOWN,ATTACK,SPECIAL} from '../src/match.js';
const play=(stage='main-battlefield',rules={},keys=['eagle','penguin'])=>new VersusMatch({
  mode:'battle',teams:false,rules:{...presets[0],...rules},slots:keys.map((key,i)=>fighterSlot(key,0,i)),
  stage,maps:[stage],seed:31,history:[]
});
const advance=(g,n,mask=0)=>{for(let i=0;i<n;i++)g.step(mask);};
function advanceLive(g,n){
  const end=g.ticks+n;
  for(let i=0;g.ticks<end&&i<n+120;i++)g.step();
  assert.equal(g.ticks,end);
}
const point=(g,b)=>[b.x+3000,b.y+g.arena.origin];
const lose=(g,ult=80)=>{
  const b=g.birds[0];
  b.x=12500;b.ult=ult;g.step();
  return b;
};

const nestPoint=(g,b)=>point(g,b.nest||b.nestFloor);
const classic=(hero,index)=>new SoloMatch({mode:'classic',hero,index,phase:0,part:'fight',
  level:'normal',intensity:5,echo:0,continues:0,deaths:0},31);

test('stock returns keep stale hits and count down Speed, Rage and Special outside hitstop',()=>{
  // Bird.update runs one last timer tick on a ring-out. A depleted Stamina
  // fighter already spent its last update before the next life begins.
  for(const [g,speed,rage,cd] of [[play(),417,357,114],
    [play('main-battlefield',{hp:150}),418,358,115],[classic('falcon',7),417,357,100]]){
    const [b]=g.birds,w=world(g),actor=w.players[0],base=b.profile.dealt;
    for(let i=0;i<3;i++)connect(b,useMoveName(g,b,'NEUTRAL_TILT'));
    takeItem(g,b,'Speed');takeItem(g,b,'Rage');
    actor.specialCooldown=180;actor.specialMaxCooldown=215;
    b.ult=80;
    if(b.hp)b.percent=b.hp;else b.x=12500;
    g.step();
    assert.notEqual(w.players[0],actor);
    const timers=()=>[b.buffs.Speed,b.buffs.Rage,w.players[0].specialCooldown];
    const frozen=timers();
    advance(g,g.freeze);
    assert.deepEqual(timers(),frozen);
    advanceLive(g,62);
    assert.deepEqual(timers(),[speed,rage,cd]);
    assert.deepEqual([b.speedBoost,b.profile.dealt,b.ult,w.players[0].specialMaxCooldown],[1.7,base*2,80,215]);
    assert.equal(useMoveName(g,b,'NEUTRAL_TILT').scale,.75);
    assert.equal(useMoveName(g,b,'UP_TILT').scale,1);
    assert.deepEqual(g.birds[1].stale,[]);
  }
});

test('all 23 birds keep fractional cooldown recovery through the lock',()=>{
  for(const {key} of birds){
    const g=play('main-battlefield',{},[key,'penguin']),w=world(g);
    Object.assign(w.players[0],{specialCooldown:180,crowSwarmCooldown:155,cooldownFraction:.47});
    const b=lose(g);
    advance(g,g.freeze+62);
    const a=w.players[0],progress=.47+63*b.profile.rate,ticks=Math.floor(progress);
    assert.deepEqual([a.specialCooldown,a.crowSwarmCooldown],[180-ticks,155-ticks],key);
    assert.ok(Math.abs(a.cooldownFraction-(progress-ticks))<1e-8,key);
  }
});

test('retained cooldown blocks Long Peck, while expired buffs stop affecting the new stock',()=>{
  const g=play('main-battlefield',{},['pigeon','penguin']),[b]=g.birds,base=b.profile.dealt;
  g.take(b,'Speed');g.take(b,'Rage');
  b.buffs.Speed=40;b.buffs.Rage=65;
  world(g).players[0].specialCooldown=180;
  lose(g);advance(g,g.freeze+62);
  assert.deepEqual([b.speedBoost,b.profile.dealt,b.cooldown.neutral],[1,base*2,105]);
  const before=stateCheck(g);
  b.buffs.Rage++;
  assert.notEqual(stateCheck(g),before);
  b.buffs.Rage--;
  g.step(SPECIAL);assert.equal(b.move,null);
  g.step();assert.equal(b.profile.dealt,base);
  advance(g,90);g.step(SPECIAL);
  assert.equal(b.move.type,'charge');
});

test('a stock clears active casts, minions and directional reuse, then resumes passive abilities',()=>{
  for(const key of ['rooster','vulture']){
    const g=play('main-battlefield',{},[key,'penguin']),w=world(g);
    g.step(key==='vulture'?SPECIAL:0);g.step();
    if(key==='vulture')assert.ok(w.crowMinions.length&&g.birds[0].cooldown.neutral);
    else assert.equal(w.chickMinions.length,3);
    const b=lose(g);
    assert.deepEqual([b.cast,b.move,b.cooldown.neutral,w.crowMinions.length,w.chickMinions.length],
      [null,null,undefined,0,0]);
    advance(g,g.freeze+62);
    assert.equal(w.chickMinions.length,0);
    g.step();assert.equal(w.chickMinions.length,key==='rooster'?3:0);
  }
});

test('Shrink skips protected fighters individually during flight, lock, nest and invulnerable moves',()=>{
  const g=play('main-battlefield',{},['eagle','penguin','pigeon']),[b,o,other]=g.birds;
  lose(g);advance(g,g.freeze);
  for(const elapsed of [0,38,32]){
    advance(g,elapsed);g.take(o,'Shrink');
    assert.equal(b.buffs.Shrink,undefined);assert.equal(b.size,1);
    assert.equal(other.buffs.Shrink,360);
  }
  assert.equal(b.invuln,50);
  g.step(DOWN);assert.equal(b.invuln,0);
  const a=world(g).players[0];
  a.eagleSkySovereignActive=true;g.take(o,'Shrink');
  assert.equal(b.buffs.Shrink,undefined);
  a.eagleSkySovereignActive=false;g.take(o,'Shrink');
  assert.equal(b.buffs.Shrink,360);assert.ok(b.size<1);
});

test('the same stock rules apply to contenders entering Sudden Death',()=>{
  for(const g of [play(),classic('vulture',0)]){
    const [b]=g.birds;
    takeItem(g,b,'Rage');b.stale=['Peck'];b.ult=72;
    world(g).players[0].specialCooldown=180;
    g.time=1;g.step();
    const p=g.birds[0];
    assert.ok(g.smashTie&&p.nest);
    assert.deepEqual([p.stocks,p.percent,p.stale,p.buffs.Rage,p.ult],[1,300,['Peck'],419,72]);
    assert.ok(world(g).players[0].specialCooldown>0);
  }
});

test('replay seeks keep revision 8 resets and revision 9 stale hits separate',()=>{
  for(const revision of [8,9]){
    const g=new VersusMatch(play('main-battlefield',{},['pigeon','penguin']).run,true),recording=new Recording(g);
    g.legacyStockState=revision===8;
    for(let i=0;i<1200&&g.winner===null;i++){
      const mask=i<28?SPECIAL:i<54?0:LEFT;
      g.step(mask);recording.capture(g,[mask,0]);
    }
    const {tape}=recording.finish(g,0);
    const replay=new Playback({...tape,revision});
    replay.seek(replay.length);
    replay.seek(tape.markers[0]+1);
    const [p,o]=replay.game.birds;
    assert.deepEqual(p.stale,revision===8?[]:['Long Peck']);
    replay.game.take(o,'Shrink');
    assert.equal(!!p.buffs.Shrink,revision===8);
    replay.seek(0);replay.seek(replay.length);
  }
});

test('Battlefield follows the desktop arc, landing burst, lock and total protection clock',()=>{
  const g=play(),b=lose(g),o=g.birds[1];
  assert.deepEqual([b.stocks,b.percent,b.ult,b.invuln,b.respawn],[2,0,80,120,0]);
  assert.deepEqual([g.freeze,g.arena.stage.shakeIntensity],[6,18]);
  assert.deepEqual(point(g,b),[2480,1840]);
  const held=RIGHT|ATTACK|SPECIAL|GRAB|UP;
  advance(g,g.freeze,held);
  assert.equal(b.nest.t,0);
  advance(g,20,held);
  assert.deepEqual(point(g,b),[2935,2049.5]);
  const view=sceneFor(g).players[0];
  assert.equal(view.animationState,'IDLE');
  assert.deepEqual([view.respawnReturnTimer,view.respawnNestLockTimer],[18,24]);
  assert.deepEqual(view.respawnNestPlatform,{x:2910,y:2180,w:180,h:28});
  g.hit(o,b,45,20,-.6,'attack');
  advance(g,18,held);
  assert.deepEqual(point(g,b),[3000,2180]);
  assert.equal(world(g).particles.length,26);
  assert.deepEqual([view.respawnReturnTimer,view.respawnNestLockTimer,b.invuln],[0,24,82]);
  assert.equal(view.animationState,'IDLE');
  advance(g,23,held);
  assert.equal(view.respawnNestLockTimer,1);
  assert.equal(b.floor,null);
  g.step(held);
  assert.deepEqual([b.percent,b.ult,b.invuln,b.last,b.move,b.buffer],[0,80,58,held,null,0]);
  assert.ok(!b.nest&&b.nestFloor&&b.floor===b.nestFloor);
  assert.equal(view.respawnNestLockTimer,0);
  assert.equal(view.respawnInvulnerabilityTimer,58);
  const other={...o,x:b.x,y:b.y+1};
  assert.notEqual(g.arena.landing(other,b.x,b.y-1),b.floor);
  advance(g,57);
  assert.equal(b.invuln,1);
  assert.equal(b.y,b.floor.y);
  g.hit(o,b,45,20,-.6,'attack');
  assert.equal(b.percent,0);
  g.step();
  assert.equal(view.respawnNestPlatform,null);
  assert.ok(!b.invuln&&!b.nestFloor&&!b.floor&&b.y> -140);
  g.hit(o,b,45,20,-.6,'attack');
  assert.ok(b.percent>0);
});

test('protection blocks special and stage targeting before a dive can push the bird off its nest',()=>{
  const g=play('main-battlefield',{},['penguin','eagle']),b=lose(g);
  advance(g,g.freeze+66);
  const w=world(g),[target,eagle]=w.players,stage=g.arena.stage;
  const canTarget=()=>[w.canDamage(eagle,target),stage.canDamage(stage.players[1],stage.players[0])];
  assert.deepEqual(canTarget(),[false,false]);
  w.run(()=>eagle.processDiveImpact());
  assert.deepEqual([b.vx,b.vy,b.percent],[0,0,0]);
  advance(g,g.freeze);g.step(DOWN);
  assert.deepEqual(canTarget(),[true,true]);
  w.run(()=>eagle.processDiveImpact());
  assert.ok(b.vy<0);
});

test('leaving by jump, block or walking ends protection, attacking in place keeps it',()=>{
  for(const [mask,frames] of [[UP,5],[DOWN,1],[RIGHT,20],[ATTACK,1],[GRAB,1]]){
    const g=play(),b=lose(g);
    advance(g,g.freeze+62);advance(g,frames,mask);
    if(mask===ATTACK||mask===GRAB){
      assert.ok(b.move&&b.floor===b.nestFloor&&b.invuln===57);
    }else{
      assert.ok(!b.nestFloor&&!b.invuln&&!b.floor);
      assert.equal(b.vy<0,mask===UP);
    }
  }
});

test('all birds keep their Ultimate charge, and held special cannot spend it during the return',()=>{
  for(const {key} of birds){
    const g=play('main-battlefield',{},[key,'penguin']),b=lose(g,100);
    advance(g,g.freeze+63,SPECIAL);
    assert.deepEqual([b.ult,b.move,b.invuln],[100,null,57],key);
    // Bat and Goose can earn charge back from a hit on the activation tick.
    g.birds[1].invuln=5;
    g.step();g.step(SPECIAL);
    assert.equal(b.ult,0,key);
  }
});

test('stock locations use exit zone, slot, body size and the original arena geometry',()=>{
  const slots=['eagle','penguin','pelican','goose'];
  const g=play('main-city',{},slots),[a,b,c,d]=g.birds;
  a.x=12500;b.y=c.y=3600-g.arena.origin;d.y=-1800-g.arena.origin;
  g.step();
  assert.deepEqual(g.birds.map(b=>nestPoint(g,b)),[[2040,1940],[1840,2040],[2648,2028],[3846.4,1930.4]]);
  assert.deepEqual(point(g,b),[2360,1700]);
  const dock=play('main-dock'),[harbor,side]=dock.birds;
  harbor.y=3000-dock.arena.origin;side.x=-12500;dock.step();
  assert.deepEqual(nestPoint(dock,harbor),[1760,2120]);
  assert.deepEqual(nestPoint(dock,side),[2640,1940]);
  const banks=play('main-worldseam');
  assert.deepEqual(nestPoint(banks,lose(banks)),[3000,1940]);
  const pair=play();
  pair.birds.forEach(b=>b.x=12500);pair.step();
  advance(pair,pair.freeze+63);
  assert.deepEqual(pair.birds.map(b=>point(pair,b)),[[3000,2180],[3000,2180]]);
  assert.notEqual(pair.birds[0].floor,pair.birds[1].floor);
});

test('Stamina refills HP for a surviving stock and never spawns an eliminated fighter',()=>{
  const g=play('main-city',{...presets[3],stocks:2}),[b]=g.birds;
  b.ult=81;b.percent=b.hp;g.step();
  assert.deepEqual([b.stocks,b.hp-b.percent,b.ult,g.stats[0].falls],[1,150,81,1]);
  assert.deepEqual([g.freeze,g.arena.stage.shakeIntensity],[5,14]);
  assert.deepEqual(nestPoint(g,b),[2040,1940]);
  advance(g,g.freeze+120);
  b.percent=b.hp;g.step();
  assert.deepEqual([b.stocks,g.winner,g.stats[0].falls],[0,1,2]);
  assert.ok(!b.nest&&!b.nestFloor);
});

test('Classic uses the encounter deck and preserves meters through stock loss and a tie',()=>{
  const g=classic('falcon',7),b=lose(g);
  assert.deepEqual(point(g,b),[2480,1570]);
  advanceLive(g,62);
  assert.deepEqual(point(g,b),[3000,1910]);
  assert.deepEqual([b.invuln,b.ult],[58,80]);
  const beacon=classic('penguin',5);
  assert.deepEqual(nestPoint(beacon,lose(beacon)),[3000,2140]);
  for(const t of [classic('vulture',0),play('variant-rooftop-relay')]){
    t.birds[0].ult=74;t.time=1;t.step();
    assert.ok(t.smashTie&&t.birds[0].nest);
    assert.equal(t.birds[0].ult,74);
    if(!t.solo)assert.deepEqual(nestPoint(t,t.birds[0]),[448,2010]);
  }
});

test('seeking repeats the nest return, while previous replays keep delayed drops',()=>{
  const g=play(),recording=new Recording(g);
  for(let t=0;t<1200&&g.winner===null;t++){
    g.step(LEFT,0);recording.capture(g,[LEFT,0]);
  }
  const {tape}=recording.finish(g,0),p=new Playback(tape);
  assert.equal(tape.markers.length,3);
  p.seek(p.length);
  const first=tape.markers[0];
  p.seek(first+78);assert.ok(p.game.birds[0].nestFloor);
  p.seek(first+13);assert.equal(p.game.birds[0].nest.t,7);
  p.seek(p.length);assert.equal(p.game.winner,1);
  for(const revision of [6,7]){
    const old=new Playback({...tape,revision});
    old.seek(first+13);
    assert.equal(old.game.birds[0].respawn,67);
    assert.ok(!old.game.birds[0].nest);
  }
});
