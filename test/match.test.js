import test from 'node:test';
import assert from 'node:assert/strict';
import {Arena} from '../src/arena.js';
import {Match, LEFT, RIGHT, UP, DOWN, ATTACK, GRAB, SPECIAL, LIMIT} from '../src/match.js';
function run(m,n,mask=0,p2=0){for(let i=0;i<n;i++)m.step(mask,p2);}
function pair(distance=86) {
  const m=new Match('local');
  m.birds[0].x=-distance/2;m.birds[1].x=distance/2;
  return m;
}
test('Battlefield uses the desktop spawn centers and four top surfaces',()=>{
  const m=new Match();
  assert.equal(m.time,9000);
  assert.deepEqual(m.birds.map(b=>b.x),[-134.4,134.4]);
  assert.deepEqual(new Arena().floors.map(p=>[p.left,p.right,p.y]),[[-600,600,0],[-480,-120,-260],[120,480,-260],[-210,210,-420]]);
});
test('rising through a perch, landing on it, and dropping through it',()=>{
  const m=pair(560), b=m.birds[0];
  run(m,6,UP);run(m,74);
  assert.equal(b.floor,m.arena.floors[1]);assert.equal(b.y,-260);
  m.step(0);m.step(UP|DOWN);run(m,45);
  assert.equal(b.floor,m.arena.floors[0]);
});
test('Eagle can dash, glide and spend recovery only once until landing',()=>{
  const m=pair(),b=m.birds[0];
  m.step(LEFT);m.step();m.step(LEFT);
  assert.equal(b.dash,12);
  run(m,5,UP);m.step();m.step(UP);
  assert.equal(m.events.some(e=>e.kind==='jump'),false);
  m.step(UP|SPECIAL);assert.equal(b.move.type,'rise');
  run(m,19);m.step(UP|SPECIAL);
  assert.equal(b.canRise,false);assert.equal(b.move,null);
  run(m,140);assert.ok(b.canRise && b.double);
});
test('charging eggs creates four projectiles and the volley connects',()=>{
  const m=pair(420);
  run(m,43,SPECIAL);m.step();
  assert.equal(m.shots.length,4);
  run(m,60);
  assert.ok(m.birds[1].percent>=6);
});
test('ground attack charges and interrupts an unshielded target',()=>{
  const m=pair(); run(m,66,ATTACK|RIGHT);run(m,8);
  assert.equal(m.birds[0].move.variant,'SIDE_SMASH');assert.equal(m.birds[0].move.charge,1);
  assert.equal(m.birds[1].percent,13);
  assert.ok(m.birds[1].stun>0);
});
test('a timed shield release parries a strike, an early shield absorbs it, a grab beats both',()=>{
  const m=pair();
  m.step(ATTACK,DOWN);run(m,2,0,DOWN);m.step();
  assert.equal(m.birds[1].percent,0);assert.ok(m.birds[0].stun>0);
  const s=pair();run(s,6,ATTACK,DOWN);
  assert.equal(s.birds[1].percent,0);assert.ok(s.birds[1].shield<55);
  const g=pair();run(g,6,GRAB,DOWN);run(g,24,RIGHT,DOWN);
  assert.ok(g.birds[1].percent>0);assert.equal(g.birds[1].held,0);
});
test('Penguin builds a fort and rolls it into a snowball',()=>{
  const m=pair(480);m.step(0,LEFT);m.step(0,SPECIAL|DOWN);assert.equal(m.fort.hp,64);
  run(m,20);m.step(0,LEFT|SPECIAL);assert.equal(m.fort,null);
  assert.equal(m.shots[0].kind,'ball');
  run(m,58);assert.ok(m.birds[0].percent>=20);
});
test('both ultimates consume their meters and can hit',()=>{
  for(const id of [0,1]){
    const m=pair(280);m.birds[id].ult=100;
    m.step(id?0:SPECIAL,id?SPECIAL:0);
    assert.equal(m.birds[id].ult,0);
    run(m,110);
    assert.ok(m.birds[1-id].percent>0);
  }
});
test('hitstop freezes the match clock, stock loss respawns and final KO ends play',()=>{
  const m=pair();
  m.freeze=4;run(m,4,ATTACK);assert.equal(m.time,LIMIT);
  for(let i=2;i>=0;i--){
    m.birds[1].x=m.arena.bounds[1]+360;m.step();assert.equal(m.birds[1].stocks,i);
    if(i) {run(m,80);assert.ok(m.birds[1].invuln);}
  }
  assert.equal(m.winner,0);const ticks=m.ticks;run(m,30);assert.equal(m.ticks,ticks);
});
test('tied stocks ignore damage and sudden death has no second time limit',()=>{
  const m=pair();m.time=1;m.birds[0].percent=86;m.step();
  assert.equal(m.overtime,true);assert.equal(m.birds[1].stocks,1);
  assert.equal(m.birds[0].percent,300);
  for(let i=0;i<160;i++)m.step();
  assert.equal(m.time,0);assert.equal(m.winner,null);
  m.birds[0].x=m.arena.bounds[1]+600;m.step();assert.equal(m.winner,1);
});
test('seeded matches reproduce results with in-memory inputs on all CPU levels',()=>{
  function trace(mode){
    const m=new Match(mode,7611);
    const log=[];
    for(let i=0; i<LIMIT+2000 && m.winner===null; i++){
      const [a,b]=m.birds;
      m.step((i%36<12?ATTACK:0)|(a.x>b.x?LEFT:RIGHT));
      for(const f of m.birds)assert.ok(Number.isFinite(f.x+f.y+f.vy+f.vx));
      if(i%120===0)log.push(m.birds.map(f=>[f.x,f.y,f.percent,f.stocks]));
    }
    assert.notEqual(m.winner,null);
    return log;
  }
  for(const mode of ['easy','normal','hard']) assert.deepEqual(trace(mode),trace(mode));
});
