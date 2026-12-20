import {normalBox} from '../src/hitboxes.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match,LEFT,RIGHT,UP,DOWN,AIM_UP,AIM_DOWN,ATTACK,GRAB,SPECIAL} from '../src/match.js';
import {birds} from '../src/catalog.js';
import {normals,variants} from '../src/normal-data.js';
import {grabs} from '../src/grab-data.js';
import {normal,normalActive,connect,useMoveName} from '../src/combat.js';
import {attackArea} from '../src/training-art.js';
import {TrainingMatch} from '../src/training.js';
import {VersusMatch} from '../src/versus-match.js';
import {fighterSlot,presets} from '../src/battles.js';
import {stateCheck} from '../src/lockstep.js';

function pair(distance=400,key='eagle',other='penguin'){
  const g=new Match('local',123,[key,other]);
  g.birds[0].x=-distance/2;g.birds[1].x=distance/2;
  return g;
}
function step(g,n,a=0,b=0){
  for(let i=0;i<n;i++)g.step(a,b);
}
function air(b,y=-180,vy=0){
  Object.assign(b,{floor:null,y,vy});
}
function versus(keys){
  const slots=keys.map((key,i)=>fighterSlot(key,0,i));
  return new VersusMatch({mode:'battle',teams:false,rules:{...presets[0],items:false},slots,
    stage:'main-battlefield',maps:['main-battlefield'],history:[],seed:12345});
}

test('only neutral Special spends a full meter across all 23 kits',()=>{
  for(const {key} of birds){
    for(const aim of [UP,RIGHT,DOWN,AIM_DOWN,AIM_UP,0]){
      const g=versus([key,'pigeon']),b=g.birds[0];
      b.ult=100;
      g.step(aim|SPECIAL,0);
      if(aim)assert.equal(b.ult,100,key+' aim '+aim);
      else assert.ok(b.ult<10,key+' neutral must spend the meter before any opening hit');
      assert.equal(b.cast.name,b.profile.moves[!aim?4:aim===RIGHT?1:aim&(UP|AIM_UP)?2:3]);
      if(aim===UP)assert.ok(b.vy<0||b.move?.type==='lift',key);
    }
  }
});
test('buffered recovery keeps the original direction, even with full meter',()=>{
  const g=pair(),b=g.birds[0];b.ult=100;b.lag=3;
  g.step(UP|SPECIAL);step(g,2);
  assert.equal(b.move.type,'rise');assert.equal(b.ult,100);
  const h=pair(),p=h.birds[0];p.ult=100;p.noUlt=true;
  h.step(SPECIAL);assert.equal(p.move.type,'charge');assert.equal(p.ult,100);
});
test('all 345 authored attacks expose the same active ticks and box in practice and combat',()=>{
  assert.equal(variants.length,15);assert.equal(birds.length,23);
  for(const {key} of birds)for(const variant of variants){
    const g=pair(600,key),b=g.birds[0],p=normals[key][variant];
    normal(g,b,variant);
    const m=b.move;
    assert.equal(m.duration,p.startup+p.active+p.recovery);
    assert.equal(m.use.name,p.name);
    assert.ok(p.width>0&&p.height>0&&p.active>0&&p.startup>0&&p.cooldown>0);
    let active=0;
    for(let t=0;t<=m.duration;t++){
      m.t=t;
      const live=t>p.startup&&t<=p.startup+p.active;
      assert.equal(normalActive(m),live);
      assert.equal(!!attackArea(b),live);
      if(live)active++;
    }
    assert.equal(active,p.active);
    const box=normalBox(b);b.facing=-1;
    assert.ok(Math.abs(normalBox(b).x+box.x-2*b.x)<1e-10);
    assert.equal(normalBox(b).y,box.y);
  }
});
test('tap, hold, automatic full charge and dash have distinct windows',()=>{
  for(const [aim,way] of [[LEFT,'SIDE'],[AIM_UP,'UP'],[DOWN,'DOWN']]){
    for(const n of [1,6,7,65,66]){
      const g=pair(),b=g.birds[0];
      step(g,n,aim|ATTACK);
      if(n<66)g.step();
      const m=b.move;
      assert.equal(m.variant,way+(n<7?'_TILT':'_SMASH'));
      assert.equal(m.charge,Math.max(0,Math.min(60,n-6))/60);
      assert.equal(b.cooldown.attack,m.data.cooldown+Math.round(18*m.charge));
    }
  }
  const g=pair(),b=g.birds[0];g.step(LEFT);g.step();g.step(LEFT);g.step(ATTACK|LEFT);
  assert.equal(b.move.variant,'DASH_ATTACK');assert.ok(b.vx<=-10);
  const h=pair();h.step(UP);h.step(UP|ATTACK);h.step();
  assert.equal(h.birds[0].move.variant,'UP_TILT');
});
test('short hops, five aerial directions, landing lag and auto-cancel windows',()=>{
  for(const [aim,variant] of [[0,'NEUTRAL_AIR'],[RIGHT,'FORWARD_AIR'],[LEFT,'BACK_AIR'],[AIM_UP,'UP_AIR'],[DOWN,'DOWN_AIR']]){
    const g=pair(),b=g.birds[0];air(b);
    g.step(ATTACK|aim);assert.equal(b.move.variant,variant);
    assert.equal(b.facing,1);
  }
  const g=pair(),b=g.birds[0];g.step(UP|ATTACK);step(g,3);
  assert.equal(b.move.variant,'NEUTRAL_AIR');assert.equal(b.vy,-b.profile.jump*.65+.75);
  for(const t of [1,4,11]){
    const h=pair(),p=h.birds[0];air(p,-1,3);normal(h,p,'NEUTRAL_AIR');
    p.move.t=t;h.motion(p);
    assert.equal(p.move,null);assert.equal(p.lag,t===4?9:0);
  }
});
test('sweet spots, directional influence and down-air meteors change the launch',()=>{
  function strike(distance,mask=0){
    const g=pair(distance),[p,d]=g.birds;normal(g,p,'SIDE_SMASH',60);step(g,p.move.startup,0,mask);return d;
  }
  const inner=strike(90),outer=strike(200);
  assert.ok(outer.percent>inner.percent);assert.ok(outer.vx>inner.vx);
  assert.ok(strike(200,AIM_UP).vy<outer.vy);
  const g=pair(45),[b,o]=g.birds;air(b,-260);air(o,-135);o.percent=130;
  g.step(DOWN|ATTACK);step(g,b.move.startup);
  assert.ok(o.vy>=10);assert.equal(o.meteor,42);assert.ok(o.tumble>0);
});
test('active attacks hit each enemy once, clank on the ground and trade in the air',()=>{
  const g=versus(['eagle','pigeon','kiwi']),[b,x,y]=g.birds;
  [b.x,x.x,y.x]=[-90,-15,65];
  g.step(ATTACK);step(g,9);
  assert.ok(x.percent&&y.percent);assert.equal(b.stale.length,1);
  assert.deepEqual([...b.move.targets].sort(),[1,2]);
  for(const aerial of [false,true]){
    const h=pair(85,'eagle','eagle'),[a,d]=h.birds;
    if(aerial){air(a);air(d);}
    h.step(ATTACK,ATTACK);step(h,a.move.startup);
    if(aerial)assert.ok(a.percent&&d.percent);
    else {assert.equal(a.percent+d.percent,0);assert.equal(a.lag,9);assert.equal(d.lag,9);}
  }
});
test('staling weights the last nine connections, counts shields and ignores misses',()=>{
  const g=pair(95),[b,d]=g.birds;
  g.step(ATTACK,DOWN);step(g,b.move.startup,0,DOWN);
  assert.equal(d.percent,0);assert.equal(b.stale.length,1);
  const name=b.stale[0],fresh=useMoveName(g,b,name);
  assert.equal(fresh.scale,.91);connect(b,fresh);connect(b,fresh);
  assert.equal(b.stale.length,2);
  for(let i=0;i<8;i++)connect(b,useMoveName(g,b,name));
  assert.equal(b.stale.length,9);assert.equal(useMoveName(g,b,name).scale,.55);
  for(let i=0;i<9;i++)connect(b,useMoveName(g,b,'other'));
  assert.equal(useMoveName(g,b,name).scale,1);
  const h=pair();h.step(ATTACK);step(h,30);assert.deepEqual(h.birds[0].stale,[]);
});
test('a volley shares one use and a delayed projectile keeps its original stale multiplier',()=>{
  const g=pair(530),[b,o]=g.birds;
  step(g,38,SPECIAL);g.step();
  const first=g.shots[0].use;
  assert.equal(g.shots.length,4);assert.ok(g.shots.every(s=>s.use===first));
  b.cast=useMoveName(g,b,'new cast');
  step(g,72);
  assert.ok(o.percent>0);assert.deepEqual(b.stale,['Egg Volley']);
  assert.equal(first.committed,true);
  assert.equal(b.cast.committed,false);
});
test('spot dodge and roll require a held shield and have finite startup and protection',()=>{
  for(const [button,kind,duration,delay,window] of [[GRAB,'spot',18,2,10],[RIGHT,'roll',24,3,14]]){
    const g=pair(95),b=g.birds[0];g.step(DOWN);g.step(DOWN|button);
    assert.equal(b.move.kind,kind);assert.equal(b.move.duration,duration);
    step(g,delay-1);assert.equal(b.invuln,0);
    g.step();assert.equal(b.invuln,window);step(g,window);assert.equal(b.invuln,0);
    step(g,duration-window-delay);assert.equal(b.move,null);assert.equal(b.dodgeStale,1);
    if(kind==='roll')assert.ok(b.x>g.birds[1].x);
    step(g,b.dodgeWait);g.step(DOWN);g.step(DOWN|GRAB);
    assert.equal(b.move.duration,20);assert.equal(b.move.window,9);assert.equal(b.dodgeWait,30);
    step(g,120);assert.equal(b.dodgeStale,1);step(g,90);assert.equal(b.dodgeStale,0);
  }
});
test('one air dodge per flight, normalized diagonals and ten frames of landing lag',()=>{
  const g=pair(),b=g.birds[0];air(b,-530);
  g.step(RIGHT|DOWN|AIM_UP);
  assert.equal(b.move.kind,'air');assert.equal(b.airDodge,false);
  assert.ok(Math.abs(Math.hypot(b.move.x,b.move.y)-8.6)<.001);
  step(g,30);g.step(DOWN);assert.equal(b.move,null);assert.equal(b.airDodge,false);
  air(b,-1,3);g.motion(b);assert.equal(b.airDodge,true);
  air(b,-3,5);g.step();air(b,-1,3);b.last=0;g.step(DOWN);
  assert.equal(b.lag,10);assert.equal(b.move,null);assert.equal(b.airDodge,true);
});
function impact(mask=0){
  const g=pair(),b=g.birds[0];air(b,-4,9);b.stun=8;b.tumble=35;g.step(mask);return g;
}
test('buffered tech chooses spot or roll, missed tech gives 34 frames and four get-up options',()=>{
  for(const [dir,kind] of [[0,'spot'],[RIGHT,'roll']]){
    const g=impact(DOWN|dir),b=g.birds[0];
    assert.equal(b.move.kind,kind);assert.equal(b.downed+b.stun+b.tumble,0);
    assert.ok(g.events.some(e=>e.detail==='TECH'));
  }
  for(const [mask,kind] of [[0,'spot'],[ATTACK,'GETUP_ATTACK'],[RIGHT,'roll'],[UP,'jump'],[DOWN,'spot']]){
    const g=impact(),b=g.birds[0];assert.equal(b.downed,34);
    step(g,mask?1:34,mask);
    assert.equal(b.downed,0);assert.equal(b.dodgeStale,0);
    assert.equal(b.move?.kind||b.move?.variant||(b.jump?'jump':''),kind);
    if(mask===ATTACK)assert.equal(b.invuln,8);
  }
});
test('jab locks stop after two hits and a third hit launches',()=>{
  const g=impact(),[b,o]=g.birds;o.x=b.x+87;
  for(let i=0;i<3;i++){
    normal(g,o,'NEUTRAL');o.move.t=o.move.startup;
    const hits=[];g.strike(o,b,hits);g.hit(...hits[0]);
    if(i<2){assert.ok(b.downed);assert.equal(b.locks,i+1);assert.equal(b.vy,0);}
    else {assert.equal(b.downed,0);assert.ok(b.vy<0);}
  }
});
test('wall and ceiling techs require a buffered shield during launch',()=>{
  for(const wall of [true,false])for(const tech of [true,false]){
    const g=pair(),b=g.birds[0];g.arena.floors=[{left:0,right:300,y:-260,h:80}];
    b.x=wall?-43:125;air(b,wall?-190:-94,wall?0:-10);b.vx=wall?12:0;
    b.tumble=22;b.stun=8;b.tech=tech?5:0;g.motion(b);
    if(tech){assert.equal(b.stun,0);assert.equal(b.invuln,12);assert.equal(wall?b.vx:b.vy,0);}
    else assert.ok(wall?b.vx<0:b.vy>0);
  }
});
test('a ledge grab starts vulnerable, then allows a timed ledge attack',()=>{
  const g=pair(),b=g.birds[0];b.x=-630;air(b,65,2);
  g.step();assert.equal(b.ledge,180);assert.equal(b.invuln,0);
  g.step();assert.equal(b.invuln,0);g.step();assert.equal(b.invuln,18);
  step(g,16,ATTACK);assert.equal(b.ledge,0);assert.equal(b.move.variant,'LEDGE_ATTACK');
  assert.ok(b.floor);assert.equal(b.facing,1);assert.equal(b.ledgeLock,24);
});
test('every grab kit can pummel and throw in four directions, with a finite escape window',()=>{
  for(const {key} of birds)for(const [button,way] of [[LEFT,'back'],[RIGHT,'forward'],[UP,'up'],[DOWN,'down']]){
    const g=pair(86,key),[b,o]=g.birds;
    step(g,5,GRAB,DOWN);assert.equal(b.move.type,'hold',key);
    step(g,7);g.step(ATTACK);assert.ok(o.held&&o.percent>0,key);
    const before=o.percent;
    assert.equal(b.stale[0],grabs[key].pummel[1]);
    step(g,16,button);
    assert.ok(o.percent>before);assert.equal(o.held,0);assert.equal(b.stale[0],grabs[key][way][4]);
    assert.equal(Math.sign(o.vx),way==='back'?-1:1);
  }
  const h=pair(86);step(h,5,GRAB);step(h,40);assert.equal(h.birds[1].held,0);assert.equal(h.birds[1].percent,0);
  const k=pair(86);step(k,5,GRAB);for(let i=0;i<6;i++)k.step(0,i%2?ATTACK|UP:DOWN|GRAB);
  assert.equal(k.birds[1].held,0);assert.equal(k.birds[1].percent,0);
});
test('auto-tech and refill use combat state, and lockstep compares defensive timers and staling',()=>{
  const g=new TrainingMatch({preset:5}),[p,d]=g.birds;
  air(d,-4,9);d.stun=6;d.tumble=22;g.motion(d);
  assert.equal(d.move.kind,'spot');assert.equal(d.downed,0);
  const a=stateCheck(g);p.dodgeWait=5;assert.notEqual(a,stateCheck(g));
  const b=stateCheck(g);p.stale.push('Test');assert.notEqual(b,stateCheck(g));
  g.refill();assert.equal(p.dodgeWait,0);assert.deepEqual(p.stale,[]);
});
