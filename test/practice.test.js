import { drive, special } from './pilot.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {birds,stages} from '../src/catalog.js';
import {fighterSlot,presets} from '../src/battles.js';
import {VersusMatch} from '../src/versus-match.js';
import {SoloMatch} from '../src/solo-match.js';
import {attackArea,frameData} from '../src/training-art.js';
import {stateCheck} from '../src/lockstep.js';
import {avi} from '../src/clip.js';
import {Badges,fundamentals} from '../src/academy.js';
import {trimLibrary} from '../src/archive.js';
import {revision} from '../src/replay.js';
import {TrainingMatch,behaviors} from '../src/training.js';
import {lessons} from '../src/academy.js';
import {LEFT,RIGHT,UP,DOWN,ATTACK,SPECIAL,GRAB} from '../src/match.js';
import {Recording,Playback} from '../src/replay.js';
import {Archive} from '../src/archive.js';
import {guidedFormation} from '../src/formation.js';
import {world} from '../src/specials/world.js';
const drill=i=>new TrainingMatch({...lessons[i],lesson:lessons[i]});
function steps(g,mask,n=1){for(let i=0;i<n;i++)g.step(mask);}
function use(g,mask=0,duration=1,wait=48){steps(g,mask|SPECIAL,duration);steps(g,0,wait);}
function reposition(g){
 // Keep the lesson running. Place both fighters back in range between attempts.
 g.command('F6');
 for(const b of g.birds)Object.assign(b,g.arena.starts[b.id],{vx:0,vy:0,facing:b.id?-1:1,percent:0,ult:0});
 guidedFormation(g);
 steps(g,0,50);
}
function approach(g){
 reposition(g);
 const [p,d]=g.birds;
 if(!g.lesson.id.endsWith('_DRILL')||p.key==='bat')return;
 for(let t=0;t<50&&d.x-p.x>82;t++)g.step(RIGHT);
 g.step(0);
}
function train(g,i){
 for(let dir of [DOWN,0,RIGHT,UP]){
   approach(g);if(i===8&&dir===DOWN)steps(g,UP,8);use(g,dir,52,dir===RIGHT&&[8,22,27].includes(i)?6:48);
 }
 approach(g);
 if(i===10){use(g,DOWN);use(g,0,50);}
 if(i===11){
   use(g,DOWN,1,55); use(g,DOWN,22);approach(g);
   use(g,0,1,15);use(g,RIGHT);
 }
 if(i===12){use(g,DOWN);use(g);}
 if(i===13){use(g,DOWN);use(g);use(g,RIGHT);}
 if(i===14){use(g,UP,52,38);steps(g,RIGHT,38);use(g,DOWN,10,60);}
 if(i===15){use(g,0,1,23);use(g,RIGHT);reposition(g);use(g,DOWN);}
 if(i===21){use(g,DOWN,1,71);use(g,DOWN);}
 if(i===22){for(let j=0;j<3;j++){steps(g,SPECIAL);steps(g,RIGHT,15);}}
 if(i===24){use(g,DOWN);use(g,RIGHT);}
 if(i===26){use(g,DOWN);use(g);steps(g,RIGHT,4);use(g,RIGHT,47);}
}

test('the eight fundamentals can be cleared through normal input',()=>{
  const sessions=Array.from({length:fundamentals},(_,i)=>drill(i));
  const [control,damage,ring,recover,block,directions,ultimate,final]=sessions;
  for(const key of [LEFT,0,RIGHT,0,RIGHT,UP])steps(control,key);
  steps(control,0,4);
  steps(damage,RIGHT,24);steps(damage,ATTACK);steps(damage,0,40);
  steps(damage,RIGHT,9);steps(damage,RIGHT|ATTACK,40);steps(damage,0,60);
  steps(ring,RIGHT|ATTACK,38);steps(ring,0,110);
  for(let t=0;t<165;t++)recover.step(t===0?RIGHT|UP:t===14?RIGHT|UP|SPECIAL:RIGHT);
  steps(block,DOWN,7);steps(block,RIGHT,7);steps(block,GRAB);steps(block,RIGHT,47);
  train(directions,5);use(ultimate);
  for(let n=0;n<900&&!final.complete;n++)final.step(drive(final,final.birds[0],n,special));
  for(const g of sessions)assert.ok(g.complete,g.lesson.title+' '+[...g.goals]);
});

test('23 unique drills are playable, with persistent badges and fixed presets',()=>{
  const storage={setItem(k,v){this.value=v;},getItem(){return this.value;}};
  const badges=new Badges(storage);
  const drills=lessons.slice(fundamentals);
  assert.deepEqual(drills.map(l=>l.player).sort(),birds.map(b=>b.key).sort());
  for(const {index,id} of drills){
    const g=drill(index);
    g.command('F4');assert.equal(g.preset,0);
    train(g,index);
    assert.ok(g.complete,id+' missing '+g.lesson.goals.filter(s=>!g.goals.has(s)));
    badges.earn(id);
  }
  assert.deepEqual(new Badges(storage).done,badges.done);
});

test('F5 starts fresh lesson steps with full meters and F6 clears motion, stuns and nests in place',()=>{
 const g=drill(10);
 assert.equal(g.birds[0].resource,132);
 use(g,DOWN);assert.equal(g.birds[0].resource,140);assert.ok(g.goals.has('territory'));
 g.command('F5');
 assert.deepEqual([...g.goals],[]);assert.equal(g.birds[0].resource,132);
 assert.ok(g.birds.every(b=>b.ult===100));
 const [p,d]=g.birds;
 g.ko(d);assert.ok(d.nest);
 const x=d.x,y=d.y;
 Object.assign(p,{vx:24,vy:-23,stun:18,ult:0});
 g.command('F6');
 assert.equal(d.x,x);assert.equal(d.y,y);
 for(const b of g.birds){
   assert.equal(b.ult,100);
   assert.ok(!b.nest&&!b.invuln&&!b.respawn&&!b.vx&&!b.vy&&!b.stun&&!b.move);
 }
 const f=new TrainingMatch();f.command('F5');assert.ok(f.birds.every(b=>b.ult===100));
});
test('Academy checks hit, charge, airborne and setup conditions at the moment of impact',()=>{
 const p=drill(8);approach(p);use(p);
 assert.ok(p.goals.has('burst'));
 approach(p);use(p,DOWN);assert.ok(!p.goals.has('downHit'));
 const goose=drill(10);approach(goose);use(goose,0,52);
 assert.ok(!goose.goals.has('honk'));
 const bat=drill(14);bat.birds[1].x+=950;use(bat);
 assert.ok(bat.goals.has('echo'));assert.equal(bat.damage,0);
 const v=drill(16),w=world(v),[a,d]=w.players;
 w.recordTrainingVultureCrowHit(a,d);assert.ok(!v.goals.has('followup'));
 v.mark('bone');a.vultureGlideTimer=1;v.drillHit(a,d);assert.ok(v.goals.has('followup'));
 const r=drill(27);r.birds[1].x+=950;use(r,0,48);
 assert.equal(r.damage,0);assert.ok(!r.goals.has('storm'));
});
test('unlimited practice, dummy presets, refill, frame tools and no competitive feats',()=>{
  const g=new TrainingMatch({stage:'main-battlefield'});
  assert.equal(behaviors.length,7);
  const [p,d]=g.birds;
  assert.equal(g.dummyInput(d),0);
  g.command('F4');g.step();assert.ok(d.jump);assert.equal(g.jumpWait,72);
  g.command('F4');g.hit(p,d,12,7,-.3,'attack');
  assert.equal(g.block,42);assert.equal(g.combo,1);assert.equal(g.damage,g.lastDamage);
  d.stun=0;assert.equal(g.dummyInput(d),DOWN);
  g.command('F4');d.x=p.x+95;assert.ok(g.dummyInput(d)&ATTACK);
  g.command('F4');d.stun=10;d.vx=7;assert.equal(g.dummyInput(d),LEFT);
  g.command('F4');d.floor=null;d.y=-1;d.vy=2;g.motion(d);assert.equal(d.stun,0);assert.ok(d.invuln);
  g.command('F4');d.x=90;assert.equal(g.dummyInput(d),LEFT);
  g.command('F4');assert.equal(g.behavior,'Idle');
  g.command('F6');assert.ok(g.birds.every(b=>b.ult===100&&!b.percent));
  g.command('F7');g.command('F8');g.command('F9');
  const total=g.damage;
  g.command('F5');
  assert.equal(g.damage,total);assert.equal(g.lastDamage,0);
  assert.ok(g.boxes&&g.slow&&g.frozen);
  for(let i=0;i<8;i++)g.command('F10');
  assert.equal(g.steps,6);g.command('F9');assert.equal(g.steps,0);
  for(let i=0;i<5;i++){g.ko(g.birds[1]);steps(g,0,95);}
  assert.equal(g.winner,null);assert.equal(g.birds[1].stocks,1);
  assert.ok(g.feats.every(f=>!Object.keys(f.totals).length));
  assert.equal(new Recording(g).finish(g,0),null);
});
test('startup, active range and combo timeout follow combat ticks',()=>{
  const g=new TrainingMatch();
  const [p,d]=g.birds;
  g.step(ATTACK);
  assert.match(frameData(p),/Startup/);assert.equal(attackArea(p),null);
  steps(g,0,p.move.startup);assert.deepEqual(attackArea(p),[91,129,117,35]);
  g.hit(p,d,10,6,-.5,'attack');g.hit(p,d,10,6,-.5,'attack');
  assert.equal(g.combo,2);assert.equal(g.comboDamage,g.damage);
  steps(g,0,100);assert.equal(g.combo,0);assert.ok(g.damage>0);
});
test('all stages can run free practice with each dummy behavior',()=>{
  for(const stage of stages){
    const g=new TrainingMatch({player:'eagle',dummy:'penguin',stage:stage.key});
    for(const preset of behaviors){
      assert.equal(g.behavior,preset);steps(g,0,75);g.command('F4');
      assert.ok(g.birds.every(b=>Number.isFinite(b.x+b.y)),stage.key);
    }
  }
});

function play(config={}){
  const game=new VersusMatch({slots:[fighterSlot('penguin'),fighterSlot('eagle',5,1)],mode:'battle',
    maps:['main-battlefield'],teams:false,history:[],rules:{...presets[0],seconds:35},seed:378,...config});
  const recording=new Recording(game);
  for(let i=0;i<15000&&game.winner===null;i++){
    const masks=[i<45?RIGHT:i<54?ATTACK:i%5===0?SPECIAL:LEFT,i%70===0?ATTACK:RIGHT];
    game.step(...masks);recording.capture(game,masks);
  }
  assert.notEqual(game.winner,null);
  return {game,recording};
}
test('seeded playback is independent of the live series through hit freeze, KOs and seeking',()=>{
  const {game,recording}=play();
  const result=recording.finish(game,42);
  game.run.history.push({winner:game.winner});
  const {row,tape}=structuredClone(result),r=new Playback(tape);
  assert.equal(row.coins,42);assert.ok(row.fighters[0].won);
  assert.equal(row.fighters[0].name,game.winnerName);assert.equal(tape.run.history.length,0);
  assert.ok(tape.markers.length>0);assert.equal(r.marker(1),tape.markers[0]);
  r.seek(120);const sample=stateCheck(r.game);
  r.seek(r.length);assert.equal(stateCheck(game),stateCheck(r.game));
  r.seek(120);assert.equal(stateCheck(r.game),sample);
  r.seek(-20);assert.equal(r.frame,0);r.seek(Infinity);assert.equal(r.advance(),false);
  assert.throws(()=>new Playback({...tape,revision:0}),/different version/);
  assert.throws(()=>new Playback({...tape,inputs:[]}),/incomplete/);
  assert.throws(()=>new Playback({...tape,end:'wrong'}).seek(r.length),/out of sync/);
});

test('teams, CPU mutators, online input bundles, bracket and squad carry replay independently',()=>{
  const slots=['goose','penguin','raven','kiwi'].map((key,i)=>fighterSlot(key,i<2?0:5,i%2));
  for(const config of [
    {slots,teams:true,rules:{...presets[2],seconds:15}},
    {slots:slots.slice(0,2),online:true},
    {slots,mode:'bracket',history:[{winner:0}]},
    {slots,mode:'squad',format:'elimination',history:[{winner:0,stocks:2,percent:50}]}
  ]){
    const {game,recording}=play(config);
    if(config.online)game.online=true;
    const result=recording.finish(game,0);
    if(config.online)assert.match(result.row.mode,/Online/);
    const r=new Playback(result.tape);
    r.seek(r.length);assert.equal(stateCheck(game),stateCheck(r.game));
    assert.ok(!r.game.online);
  }
});
test('campaign rounds have stats, no replay, and no history for an abandoned round',()=>{
  const game=new SoloMatch({mode:'classic',level:'normal',hero:'pigeon',index:0,intensity:5,part:'fight'});
  const rec=new Recording(game);
  assert.equal(rec.finish(game,0),null);
  const [p,d]=game.birds;
  game.hit(p,d,30,8,-.1,'attack');game.ko(d);game.finish(true,'Clear');
  const {row,tape}=rec.finish(game,18);
  assert.equal(tape,null);assert.equal(row.winner,'Victory');
  assert.equal(row.fighters[0].kos,1);assert.ok(row.fighters[0].damage>0);
  assert.equal(row.fighters.find(f=>f.name===d.title).falls,1);
});
test('history and replay pruning are independent and protect favorites and older formats',async()=>{
  const lib=new Archive(()=>Promise.reject(Error('unavailable')));
  for(let n=0;n<=31;n++){
    await lib.save({row:{date:n,id:String(n)},tape:{revision}});
    if(n===0)await lib.favorite('0',true);
  }
  assert.ok(lib.local);assert.equal(lib.replays.length,31);assert.equal(lib.history.length,20);
  assert.ok(lib.replays.at(-1).favorite);
  assert.equal(lib.temporary.has('1'),false);assert.deepEqual(await lib.read('0'),{revision});
  const pinned={date:-1,revision:0,id:'other'};
  const merged=trimLibrary([],lib.replays.concat(pinned));
  assert.equal(merged.replays.length,32);
  await lib.favorite('0',false);assert.equal(lib.replays.length,30);
  await lib.remove('31');assert.equal(lib.temporary.has('31'),false);
  assert.equal(lib.history[0].id,'31');
});
test('silent AVI includes aligned Motion JPEG frames and a seekable keyframe index',async()=>{
  const blob=avi([new Blob(['abc']),new Blob(['1234'])]);
  const bytes=Buffer.from(await blob.arrayBuffer());
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.readUInt32LE(4),blob.size-8);
  assert.equal(bytes.readUInt32LE(bytes.indexOf('avih')+8+16),2);
  const idx=bytes.indexOf('idx1'),start=bytes.indexOf('movi');
  assert.equal(bytes.readUInt32LE(idx+16),4);
  assert.equal(bytes.readUInt32LE(idx+32),16);
  assert.equal(idx-start,28);
});
