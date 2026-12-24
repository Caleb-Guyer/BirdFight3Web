import {test} from 'node:test';
import assert from 'node:assert/strict';
import {birds} from '../src/catalog.js';
import {SoloMatch} from '../src/solo-match.js';
import {Recording,Playback} from '../src/replay.js';
import {VersusMatch} from '../src/versus-match.js';
import {presets,fighterSlot} from '../src/battles.js';
import {world} from '../src/specials/world.js';
import {sceneFor} from '../src/art/scene.js';
import {GRAB,UP,RIGHT,LEFT,DOWN,ATTACK,SPECIAL} from '../src/match.js';
const play=(stage='main-battlefield',rules={},keys=['eagle','penguin'])=>new VersusMatch({
  mode:'battle',teams:false,rules:{...presets[0],...rules},slots:keys.map((key,i)=>fighterSlot(key,0,i)),
  stage,maps:[stage],seed:31,history:[]
});
const advance=(g,n,mask=0)=>{for(let i=0;i<n;i++)g.step(mask);};
const point=(g,b)=>[b.x+3000,b.y+g.arena.origin];
const lose=(g,ult=80)=>{
  const b=g.birds[0];
  b.x=12500;b.ult=ult;g.step();
  return b;
};

const nestPoint=(g,b)=>point(g,b.nest||b.nestFloor);
const classic=(hero,index)=>new SoloMatch({mode:'classic',hero,index,phase:0,part:'fight',
  level:'normal',intensity:5,echo:0,continues:0,deaths:0},31);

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
  advance(g,g.freeze+62);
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
