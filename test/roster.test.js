import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {birds,stages} from '../src/catalog.js';
import {Match,LEFT,RIGHT,UP,DOWN,GRAB,SPECIAL,ATTACK} from '../src/match.js';
const exists=path=>assert.ok(statSync('assets/'+path).size>100,path);
const tick=(m,n,p=0,q=0)=>{for(let j=0;j<n;j++)m.step(p,q);};
test('all 23 desktop entries have their own stats, moves, portraits and atlases',()=>{
  assert.equal(new Set(birds.map(b=>b.key)).size,23);
  assert.equal(new Set(birds.map(b=>b.moves[4])).size,23);
  for(const b of birds){
    for(const path of [b.key+'.png',b.key+'-hero.png','icons/'+b.key+'.png'])exists(path);
    assert.equal(b.moves.length,5);
    assert.ok(b.power*b.speed*b.jump*b.rate*b.taken*b.dealt>0);
  }
});
test('every main stage and variant has floor-supported spawns, artwork, preview and music',()=>{
  assert.equal(stages.filter(s=>s.category==='Main').length,21);
  assert.equal(new Set(stages.map(s=>s.key)).size,47);
  for(const s of stages){
    exists('thumbs/'+s.key+'.png');exists('audio/'+s.song);
    exists(s.key==='main-battlefield'?'island.png':'stages/'+s.key+'.jpg');
    const m=new Match('local',1,['bat','kiwi'],s.key);
    for(const b of m.birds){
      assert.equal(b.floor,m.arena.surface(b.x,b.y),s.name);
      assert.ok(!m.arena.outside(b));
    }
    tick(m,44);
    assert.ok(m.birds.every(f=>f.stocks===3 && (f.floor||m.arena.thermals&&f.wind)),s.name);
  }
});
test('both slots can trigger all four specials and spend the ultimate meter for every bird',()=>{
  for(const b of birds)for(const i of [0,1])for(const way of [0,UP,DOWN,RIGHT,100]){
    const m=new Match('local',4,[b.key,b.key]),f=m.birds[i];
    if(way===100)f.ult=100;
    const mask=SPECIAL|(way===100?0:way===RIGHT&&i?LEFT:way);
    tick(m,1,i?0:mask,i?mask:0);
    assert.equal(f.lastSpecialTick,m.ticks,[b.key,i,way].join(' '));
    assert.equal(f.cast.name,b.moves[way===100?4:way===UP?2:way===DOWN?3:way===RIGHT?1:0]);
    // Frame-one impacts such as Cathedral Echo start refilling the meter.
    assert.ok(f.ult<10,b.key);
    tick(m,16,i?0:mask,i?mask:0);tick(m,220);
    for(const p of m.birds)assert.ok(Number.isFinite(p.x+p.y+p.vx+p.vy+p.ult+p.percent),b.name);
  }
});
test('reversed and mirror matches preserve fighter and projectile ownership',()=>{
  const m=new Match('local',4,['penguin','eagle']);
  m.step(DOWN|SPECIAL,SPECIAL);m.step();
  assert.equal(m.forts[0].id,0);assert.equal(m.shots[0].id,1);
  const pair=new Match('local',4,['penguin','penguin']);
  pair.step(SPECIAL|DOWN,SPECIAL|DOWN);
  assert.ok(pair.forts[0] && pair.forts[1]);pair.breakFort(1);
  assert.equal(pair.forts[0].hp,64);
});
test('Charles captures a neutral, Rooster tosses chicks, Raven returns to a route',()=>{
  const m=new Match('local',5,['mockingbird','rooster']);
  m.birds[0].x=-40;m.birds[1].x=40;
  m.step(DOWN|SPECIAL,SPECIAL);tick(m,20);
  assert.equal(m.birds[0].copy,'rooster');assert.equal(m.birds[1].followers,4);
  m.step(SPECIAL,LEFT|SPECIAL);
  assert.equal(m.birds[0].followers,2);assert.equal(m.birds[1].followers,4);
  assert.equal(m.birds[1].cast.name,'Chick Toss');
  assert.equal(m.objects[0].kind,'chick');
  const r=new Match('local',44,['raven','goose']);
  const b=r.birds[0],x=b.x;
  r.step(DOWN|SPECIAL);tick(r,40,LEFT);assert.ok(b.x<x-50);
  const before=b.x;
  r.step(DOWN|SPECIAL);assert.ok(Math.abs(b.anchor.x-before)<1);assert.ok(Math.abs(b.x-x)<10);
});
test('all arenas complete a CPU match without invalid physics',()=>{
  const masks=[LEFT,RIGHT,UP,DOWN,GRAB,SPECIAL,ATTACK,LEFT|SPECIAL,UP|SPECIAL,RIGHT|ATTACK,DOWN|SPECIAL,0];
  for(const [i,s] of stages.entries()){
    const m=new Match('normal',i+100,[birds[i%23].key,birds[(i+7)%23].key],s.key);
    // Allow for projected-KO hitstop and long Sudden Death swarms.
    for(let t=0;t<18000&&m.winner===null;t++){
      m.step(masks[(Math.floor(t/11)*7+i)%masks.length]);
      if(t%30===0) for(const f of m.birds)assert.ok(Number.isFinite(f.x+f.y+f.vx+f.vy+f.percent+f.ult),s.name);
    }
    assert.ok(m.winner===0||m.winner===1,s.name);
  }
});

test('every CPU can navigate from spawn and land a hit on an idle opponent on each layout',()=>{
  for(const [i,s] of stages.entries())for(const cpu of birds){
    const m=new Match('normal',56+i,['eagle',cpu.key],s.key);
    let hit=false;
    for(let t=0;t<1650&&!hit;t++){
      m.step();
      // Stage damage alone does not count as reaching the player.
      hit=m.events.some(e=>e.id===0 && e.kind==='hit' && e.detail.type);
    }
    assert.ok(hit,cpu.name+' on '+s.name);
  }
});
test('wind, magnets, launch plates, portals and presses follow stage-specific cycles',()=>{
  const setup=key=>new Match('local',7,['pigeon','eagle'],key);
  const wind=setup('main-glasswind-causeway');
  wind.ticks=299-wind.introFrames;wind.step();assert.equal(wind.arena.gust,1);assert.equal(wind.birds[0].vx,0);
  wind.ticks=359-wind.introFrames;wind.step();assert.equal(wind.arena.gust,2);assert.ok(wind.birds[0].vx>0);
  wind.ticks=839-wind.introFrames;wind.step();assert.equal(wind.arena.gust,-2);assert.ok(wind.birds[0].vx<0);
  const mag=setup('main-carrion-exchange');
  mag.ticks=289-mag.introFrames;mag.step();assert.ok(mag.birds[0].vx>0&&mag.birds[1].vx<0);
  const plate=setup('main-resonance-hall'),b=plate.birds[0];
  b.x=0;tick(plate,37);assert.ok(b.floor);plate.step();assert.ok(!b.floor&&b.vy<0);
  const gate=setup('main-worldseam'),p=gate.birds[0];
  p.x=-1550;gate.step();assert.equal(p.x,1550+165);assert.ok(p.portal);
  const press=setup('variant-obsidian-foundry'),v=press.birds[0];
  v.x=0;press.ticks=360+178-press.introFrames;press.step();assert.equal(v.percent,0);
  press.step();assert.equal(v.percent,8*v.profile.taken);assert.ok(v.vy<0);
});
test('a rider follows a swinging platform and snowbanks break independently',()=>{
  const m=new Match('local',7,['pigeon','bat'],'variant-sorting-floor');
  const p=m.arena.moving[0],b=m.birds[0];
  Object.assign(b,{floor:p,x:(p.left+p.right)/2,y:p.y});
  tick(m,40);assert.notEqual(p.left,p.base);assert.equal(b.floor,p);
  assert.ok(Math.abs(b.x-(p.left+p.right)/2)<.01);
  const snow=new Match('local',7,['pigeon','bat'],'main-frostbite-fjord');
  const banks=snow.arena.banks;
  snow.birds[0].x=-164;
  for(let i=0;i<8;i++){
    assert.equal(banks[1].hp,54-i*7);
    snow.step(ATTACK);tick(snow,38);
  }
  assert.ok(banks[1].hp<=0 && banks[0].hp>0 && banks[2].hp>0);
});
