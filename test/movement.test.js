import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match,LEFT,RIGHT,UP,DOWN,ATTACK,SPECIAL,AIM_DOWN} from '../src/match.js';
import {birds,stages} from '../src/catalog.js';
import {altitudeBonus,inWater,flightTicks,inVent} from '../src/movement.js';
import {difficulties,influenceMask} from '../src/cpu.js';
import {kits,preferred,chooseSpecial} from '../src/cpu-kits.js';
import {budget} from '../src/navigation.js';
import {SoloMatch} from '../src/solo-match.js';
import {VersusMatch} from '../src/versus-match.js';
import {fighterSlot,presets,prepareRun} from '../src/battles.js';
import {stateCheck} from '../src/lockstep.js';

function pair(key='eagle',stage='main-battlefield'){
  return new Match('local',42,[key,'penguin'],stage);
}
const tick=(m,n,mask=0)=>{for(let i=0;i<n;i++)m.step(mask);};
const airborne=(b,y,vy=0)=>Object.assign(b,{floor:null,y,vy});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' versus '+b);

test('60 Hz horizontal acceleration, neutral friction, dash reversal and air drag',()=>{
  const m=pair(),b=m.birds[0];
  m.step(RIGHT);near(b.vx,4.2*.45);
  m.step();near(b.vx,4.2*.45*.75*.8);
  m.step(RIGHT);near(b.vx,4.2*2.8);assert.equal(b.dash,12);
  m.step(LEFT);near(b.vx,-4.2*2.8);assert.equal(b.dashWait,8);
  airborne(b,-100);b.vx=0;b.dash=0;
  m.step(RIGHT);near(b.vx,4.2*.20);near(b.vy,.75);
  m.step();near(b.vx,4.2*.20*.90*.96);
});
test('jump startup, short hops, coyote time and buffered landings',()=>{
  for(const held of [true,false]){
    const m=pair(),b=m.birds[0];
    m.step(UP);assert.equal(b.jump,2);
    m.step(held?UP:0);assert.equal(b.y,0);
    m.step(held?UP:0);near(b.y,-19*(held?1:.65));
    assert.equal(b.vy,b.y);assert.equal(b.jumpBuffer,0);
  }
  const m=pair(),b=m.birds[0];
  b.x=-599;m.step(LEFT);assert.equal(b.coyote,6);
  tick(m,4);m.step(UP);near(b.vy,-19);assert.equal(b.coyote,0);
  const other=pair(),a=other.birds[0];
  airborne(a,-12,3);other.step(UP);assert.equal(a.jumpBuffer,7);
  tick(other,6,UP);assert.ok(a.y<0&&a.vy<0);assert.equal(a.jumpBuffer,0);
});
test('only Pigeon has a second jump and it resets on landing',()=>{
  for(const {key} of birds){
    const m=pair(key),b=m.birds[0];airborne(b,-170,1);
    m.step(UP);
    assert.equal(m.events.some(e=>e.kind==='jump'),key==='pigeon',key);
    if(key!=='pigeon')continue;
    near(b.vy,-.75*b.profile.jump);assert.equal(b.double,false);
    m.step();m.step(UP);assert.ok(!m.events.some(e=>e.kind==='jump'));
    tick(m,100);assert.ok(b.floor&&b.double);
  }
});
test('gliding, finite lift, cargo, sustained flight, altitude and fast fall',()=>{
  const m=pair('pigeon'),b=m.birds[0];
  airborne(b,-165);b.double=false;tick(m,flightTicks,UP);
  assert.equal(b.flight,34);near(b.vy,-.05*34);m.step(UP);near(b.vy,-.05*34+.75);
  const p=pair('pelican'),cargo=p.birds[0];cargo.cargo=2;
  airborne(cargo,-170);p.step(UP);near(cargo.flight,1.7);
  for(const key of ['bat','pterodactyl']){
    const f=pair(key),a=f.birds[0];airborne(a,-220);a.x=540; // Clear the overhead perches that Bat can latch onto.
    tick(f,40,UP);near(a.vy,-11.5);assert.equal(a.flight,0);
  }
  const e=pair(),a=e.birds[0];airborne(a,-900);
  near(altitudeBonus(e,a),1.3);e.step(AIM_DOWN);near(a.vy,2.35);
  tick(e,10);near(a.vy,22);assert.ok(a.fastFall);
});
test('Roadrunner builds, retains, then loses momentum. Penguin accelerates on ice',()=>{
  const m=pair('roadrunner','main-forest'),b=m.birds[0];b.x=-1300;
  tick(m,65,RIGHT);assert.ok(b.momentum>30&&b.vx>9);
  b.vx=0;const high=b.momentum;tick(m,48);near(b.momentum,high);
  m.step();assert.ok(b.momentum<high);
  const ice=pair('penguin','main-frostbite-fjord');ice.step(LEFT);
  near(ice.birds[0].vx,-3.15*1.08*.45*1.08);
});
test('authored boundaries, vent activation, swimming and split mainland selection',()=>{
  const m=pair(),b=m.birds[0];
  assert.deepEqual(m.arena.bounds,[-1440,1440]);
  b.x=1780;assert.equal(m.arena.outside(b),false);b.x++;assert.ok(m.arena.outside(b));
  const seam=pair('eagle','main-worldseam').arena;
  assert.notEqual(seam.mainland(-1400),seam.mainland(1400));
  for(const [stage,enabled] of [['main-city',false],['main-skycliffs',true],['variant-titan-dock',false]]){
    const g=pair('pigeon',stage),v=g.arena.vents[0];
    assert.equal(inVent(g,v.x,v.y),enabled);
  }
  const dock=pair('eagle','main-dock'),p=dock.birds[0];
  p.x=0;airborne(p,dock.arena.water.y+60);
  assert.ok(inWater(dock,p));dock.step(UP);assert.ok(p.vy<=-12.4);
});
test('all nine CPU levels refresh observations and decide attacks on their own schedules',()=>{
  assert.deepEqual(difficulties.map(q=>q.reaction),[26,23,20,16,13,10,7,5,3]);
  assert.deepEqual(difficulties.map(q=>q.offense),[18,16,14,12,10,8,7,5,4]);
  const histories=new Set();
  for(const {level,reaction,offense,skill} of difficulties){
    near(skill,((level-1)/8)**2.1);
    const m=new Match('normal',12),[a,b]=m.birds;b.cpu=level;
    m.step();const s=b.brain;
    assert.equal(s.attack,reaction);assert.ok(s.perceive>=reaction&&s.perceive<reaction+4);
    const x=s.x;a.x-=180;
    m.step();assert.equal(s.x,x);assert.equal(s.attack,reaction-1);
    s.attack=0;m.step();assert.ok(s.attack>=offense&&s.attack<offense+4);
    const inputs=[];
    for(let t=0;t<260;t++){m.step();inputs.push(b.last);}
    histories.add(inputs.join(','));
  }
  assert.equal(histories.size,9);
});
test('the 23 kits distinguish spacing, counters, setups, flight budgets and ultimate priority',()=>{
  assert.deepEqual(Object.keys(kits).sort(),birds.map(b=>b.key).sort());
  const m=pair('shoebill'),[b,o]=m.birds;o.x=b.x+120;o.move={type:'attack'};
  assert.equal(chooseSpecial(m,b,o),'down');
  o.move=null;assert.notEqual(chooseSpecial(m,b,o),'down');
  b.ult=100;assert.equal(chooseSpecial(m,b,o),'neutral');
  const r=pair('rooster'),[hen,target]=r.birds;
  assert.equal(chooseSpecial(r,hen,target),'side');hen.followers=0;
  assert.equal(chooseSpecial(r,hen,target),'neutral');
  const eagle=pair(),[e,p]=eagle.birds;
  const ideal=preferred(eagle,e,p);e.percent=80;assert.ok(preferred(eagle,e,p)>ideal);
  assert.ok(budget(e,e.floor).x>budget(p,p.floor).x);
  p.canRise=false;assert.equal(budget(p,p.floor).x,10);
});
test('high level CPUs predict ground techs, steer launches and choose wake-up attacks',()=>{
  const m=pair(),[a,b]=m.birds;
  b.cpu=9;airborne(b,-27,8);b.vx=3;b.stun=6;
  assert.ok(m.cpu(b,a)&DOWN);assert.ok(influenceMask(m,b,9));
  b.cpu=2;assert.equal(m.cpu(b,a),0);
  b.stun=0;b.downed=27;b.x=a.x+85;
  assert.equal(m.cpu(b,a),0);b.cpu=9;
  assert.equal(m.cpu(b,a),ATTACK);
});
test('a recovering CPU clears the ledge before starting another outward rush',()=>{
  const m=pair(),[a,b]=m.birds;
  a.cpu=9;b.x=592;airborne(a, -120,3);a.x=661;a.canRise=false;
  const initial=m.cpu(a,b);
  assert.ok(initial&LEFT);assert.ok(a.brain.returning);
  a.x=460;a.vy=6;
  assert.equal(m.cpu(a,b),0);
  tick(m,18);
  assert.ok(a.floor&&a.canRise);
  m.cpu(a,b);assert.equal(a.brain.returning,0);
});
test('campaign difficulty, rounded Classic intensity and Boss Rush reductions',()=>{
  const run={mode:'story',index:0,hero:'pigeon',phase:0,part:'fight',echo:0};
  for(const [level,cpu] of [['easy',3],['normal',5],['hard',7]])
    assert.ok(new SoloMatch({...run,level}).foes.every(b=>b.cpu===cpu));
  const classic=new SoloMatch({...run,mode:'classic',hero:'eagle',intensity:6.5});
  assert.deepEqual(classic.foes.map(b=>b.cpu),[7,7,7]);
  const rush=new SoloMatch({...run,mode:'rush'});
  assert.deepEqual(rush.foes.map(b=>b.cpu),[3,6]);
});
test('CPUs cross split decks, climb reachable shelves and leave ceiling hangs',()=>{
  for(const [key,stage,level] of [
    ['kiwi','main-worldseam',9],['grinchhawk','main-worldseam',1],['penguin','main-dock',1],
    ['goose','main-city',8],['heisenbird','main-city',9],['opiumbird','main-city',9],
    ['bat','variant-tempest-summit',9]
  ]){
    const m=new Match('normal',56+stages.findIndex(s=>s.key===stage),['eagle',key],stage);
    m.birds[1].cpu=level;
    let hit=false;
    for(let t=0;t<75*60&&!hit;t++){
      m.step();hit=m.events.some(e=>e.id===0&&e.kind==='hit'&&e.detail.type);
    }
    assert.ok(hit,key+' on '+stage);
  }
});
test('team CPUs target rivals only and their private state is included in lockstep checks',()=>{
  const slots=['eagle','pigeon','rooster','penguin'].map((key,i)=>fighterSlot(key,i?3*i:0,i%2));
  const all={birds:birds.map(b=>b.key),stages:stages.map(s=>s.key),owned:[]};
  const plan=prepareRun({mode:'battle',slots,teams:true,stage:'main-battlefield',rules:presets[0]},all,500);
  const a=new VersusMatch(plan),b=new VersusMatch(structuredClone(plan));
  a.step();b.step();
  for(const f of a.birds.slice(1))assert.notEqual(a.birds[f.brain.target].side,f.side);
  a.birds[1].brain.perceive++;assert.notEqual(stateCheck(a),stateCheck(b));a.birds[1].brain.perceive--;
  for(let i=0;i<1200;i++){a.step(i%100===0?SPECIAL:0);b.step(i%100===0?SPECIAL:0);}
  assert.equal(stateCheck(a),stateCheck(b));
});
