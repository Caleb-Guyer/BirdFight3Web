import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Preferences,defaults,restore,settingsKey,keyDefaults,keyMaps,padDefaults,physicalKey,promptNames,movePrompts,fpsCaps} from '../src/settings.js';
import {allocate,Controllers,padMask,tokens} from '../src/controllers.js';
import {FrameLimit} from '../src/graphics.js';
import {TrainingMatch} from '../src/training.js';
import {VersusMatch} from '../src/versus-match.js';
import {fighterSlot,presets} from '../src/battles.js';
import {Lockstep,stateCheck} from '../src/lockstep.js';
import {Recording,Playback} from '../src/replay.js';
import {LEFT,RIGHT,UP,DOWN,SPECIAL,ATTACK,TAUNT,GRAB,CYCLE,AIM_UP,AIM_DOWN} from '../src/match.js';
import {moveNotes} from '../src/guide-text.js';
import {birds} from '../src/catalog.js';

function disk(){
  const m=new Map();
  return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
}
const pad=(index,down=[],axes=[])=>({index,id:'Test '+index,connected:true,axes,
  buttons:Array.from({length:17},(_,i)=>({pressed:down.includes(i),value:Number(down.includes(i))}))});

test('independent settings storage migrates mute, round trips every display option and leaves progress alone',()=>{
  const storage=disk();storage.setItem('bf3-muted','yes');storage.setItem('profile','untouched');
  const p=new Preferences(storage);assert.equal(p.data.muted,true);
  assert.deepEqual(restore(defaults()),defaults());
  Object.assign(p.data,{music:0,sfx:87,muted:false,shake:false,particles:false,ambient:false,brightness:83,fps:144,fullscreen:true});
  assert.ok(p.save());assert.deepEqual(new Preferences(storage).data,p.data);
  assert.equal(storage.getItem('profile'),'untouched');
  const missing=new Preferences(null);
  assert.equal(missing.save(),false);
  storage.setItem(settingsKey,'{bad');
  assert.deepEqual(new Preferences(storage).data,defaults());
});

test('invalid preferences fall back safely and missing input slots cannot poison other players',()=>{
  const d=defaults();
  d.keys[2][0]=d.keys[0][0];d.pads[1].buttons[0]=['bad'];d.pads[2].buttons[1]=['b9'];d.pads[3].port='0';
  Object.assign(d,{sfx:NaN,fps:-5,music:1000,brightness:-1,muted:'false',particles:42});
  const valid=defaults();valid.pads[3].port='0';
  assert.deepEqual(restore(d),valid);
});

test('all 36 desktop keys are unique and remaps swap globally with persistent reset',()=>{
  const storage=disk(),p=new Preferences(storage);
  assert.equal(new Set(keyDefaults.flat()).size,36);
  assert.equal(physicalKey('ShiftLeft'),physicalKey('ShiftRight'));
  for(const key of ['Escape','F3','F5','F11','Tab','MetaLeft','ControlLeft','AltLeft','__proto__',''])assert.ok(!p.bindKey(0,0,key));
  assert.ok(p.bindKey(0,3,'KeyP'));
  let maps=keyMaps(new Preferences(storage).data);
  assert.equal(maps[0].KeyP,ATTACK);assert.equal(maps[3].Space,SPECIAL);
  assert.equal(maps[0].Space,undefined);assert.equal(maps[0].KeyT,undefined);
  maps=keyMaps(p.data,[true,true,false,false]);
  assert.equal(maps[0].KeyT,TAUNT);assert.equal(maps[1].Period,TAUNT);
  p.bindKey(0,8,'Period');maps=keyMaps(p.data,[true,true,false,false]);
  assert.equal(maps[0].KeyT,undefined);assert.equal(maps[1].Period,undefined);
  p.resetControls();assert.deepEqual(new Preferences(storage).data,defaults());
});

test('standard controller uses desktop stick and trigger thresholds with separate vertical aim',()=>{
  const config=defaults().pads[0];
  const expected=[UP,SPECIAL,ATTACK,CYCLE,DOWN,GRAB,DOWN,SPECIAL,TAUNT,0,0,0,AIM_UP,AIM_DOWN,LEFT,RIGHT];
  for(const [i,bit] of expected.entries())assert.equal(padMask(config,tokens(pad(0,[i]))),bit,'button '+i);
  const analog=pad(0,[],[.238,-.25]);analog.buttons[7].value=.13;
  assert.equal(padMask(config,tokens(analog)),AIM_UP|SPECIAL);
  const g=new TrainingMatch({player:'eagle'});
  for(let i=0;i<7;i++)g.step(AIM_UP);
  assert.ok(g.birds[0].floor);g.step(AIM_DOWN);
  assert.equal(g.birds[0].guarding,false);
  g.step(AIM_UP|SPECIAL);assert.equal(g.birds[0].move.type,'rise');
  g.reset();g.step(AIM_DOWN|ATTACK);assert.equal(g.birds[0].move.way,'down');
  g.reset();g.step(CYCLE);g.step(CYCLE);assert.equal(g.birds[0].taunt,1);
  for(let i=0;i<13;i++)g.step();
  g.step(CYCLE);assert.equal(g.birds[0].taunt,2);
  for(let i=0;i<14;i++)g.step(TAUNT);
  assert.ok(!g.birds[0].tauntTimer);
  g.step(TAUNT|ATTACK);
  assert.equal(g.birds[0].tauntTimer,60);assert.equal(g.birds[0].move.type,'attack');
});

test('a held confirm cannot leak into a fight and navigation repeats only directions',()=>{
  let port=pad(0,[0]);
  const input=new Controllers(defaults(),()=>[port]);
  assert.deepEqual(input.poll(0)[0].nav,['ok']);input.clear();
  assert.equal(input.poll(50)[0].mask,0);assert.deepEqual(input.poll(400)[0].nav,[]);
  port=pad(0);input.poll(500);port=pad(0,[0]);assert.equal(input.poll(550)[0].edges,UP);
  assert.equal(input.poll(566)[0].edges,0);
  port=pad(0,[],[.7]);assert.deepEqual(input.poll(600)[0].nav,['right']);
  assert.deepEqual(input.poll(700)[0].nav,[]);assert.deepEqual(input.poll(999)[0].nav,['right']);
  port=null;const lost=input.poll(1200)[0];assert.ok(lost.lost);assert.equal(lost.mask,0);
  const denied=new Controllers(defaults(),()=>{throw Error('denied');});
  assert.ok(denied.poll(10).every(s=>!s.mask));assert.equal(denied.supported,false);
});

test('bumper presses can step through menus while preserving block and grab in combat',()=>{
  let port=pad(0,[4]);
  const input=new Controllers(defaults(),()=>[port]);
  const [lb]=input.poll(0);
  assert.deepEqual(lb.nav,['previous']);assert.equal(lb.mask,DOWN);
  assert.deepEqual(input.poll(500)[0].nav,[]);
  port=pad(0,[5]);
  const [rb]=input.poll(600);
  assert.deepEqual(rb.nav,['next']);assert.equal(rb.mask,GRAB);
  input.settings.pads[0].layout=2;
  port=pad(0,[4]);
  assert.deepEqual(input.poll(700)[0].nav,['back']);
});

test('explicit ports swap across four seats and auto assignment prefers human slots',()=>{
  const p=new Preferences(disk());
  const list=[0,1,2,3].map(i=>pad(i,[i]));
  const input=new Controllers(p.data,()=>list);
  assert.deepEqual(input.poll(0).map(e=>e.mask),[UP,SPECIAL,ATTACK,CYCLE]);
  p.setPort(0,'3');p.setPort(1,'1');p.setPort(0,'1');
  assert.deepEqual(input.poll(1).map(e=>e.mask),[SPECIAL,CYCLE,UP,ATTACK]);
  p.setPort(1,'off');assert.equal(input.poll(2)[1].mask,0);
  assert.deepEqual(allocate(defaults().pads,[list[2]],[false,true,true,true]).map(x=>x?.index),[undefined,2,undefined,undefined]);
  assert.deepEqual(new Preferences(p.storage).data,p.data);
});

test('per-seat gamepad swaps, alternate axes, Wii adapter layouts and prompts survive reload',()=>{
  const p=new Preferences(disk());
  assert.ok(p.bindButton(1,3,0,'b0'));assert.ok(p.bindButton(1,3,1,'x2+'));
  assert.ok(!p.bindButton(1,3,1,'b9'));
  assert.equal(padMask(p.data.pads[1],tokens(pad(0,[2]))),UP);
  assert.equal(padMask(p.data.pads[1],tokens(pad(0,[],[0,0,.9]))),ATTACK);
  assert.deepEqual(p.data.pads[0].buttons,padDefaults[0]);
  for(const layout of [1,2]){
    p.setLayout(2,layout);
    assert.equal(padMask(p.data.pads[2],tokens(pad(0,[8,9]))),TAUNT);
    assert.equal(padMask(p.data.pads[2],tokens(pad(0,[layout===1?0:3]))),UP);
    assert.deepEqual(new Preferences(p.storage).data,p.data);
  }
  p.bindKey(3,4,'KeyZ');
  assert.match(movePrompts(p.data,3,'keys')[2],/I \+ Z/);
  assert.equal(promptNames(p.data,1,'pad')[3],'A / Axis 2+');
  assert.equal(promptNames(p.data,1,'touch')[4],'Skill');
  p.resetControls();assert.deepEqual(p.data,defaults());
});

test('lockstep and saved tapes carry aim and taunt buttons without weakening mask validation',()=>{
  const lock=new Lockstep(2,0);
  for(const n of [128,512,8192,-1,2**32,Infinity,1.5])assert.throws(()=>lock.accept(0,9,n));
  const mask=AIM_UP|SPECIAL|CYCLE;
  assert.deepEqual(lock.next(()=>mask,(tick,input)=>lock.accept(0,tick,input)),[0,0]);
  assert.deepEqual(lock.accept(1,9,AIM_DOWN),[mask,AIM_DOWN]);
  const g=new VersusMatch({slots:[fighterSlot('eagle'),fighterSlot('penguin')],mode:'battle',maps:['main-battlefield'],
    teams:false,history:[],rules:{...presets[0],stocks:1},seed:125});
  const rec=new Recording(g);
  for(let t=0;t<3000&&g.winner===null;t++){
    const values=[t===1?mask:t===95?TAUNT:0,RIGHT|AIM_DOWN];
    g.step(...values);rec.capture(g,values);
  }
  const {tape}=rec.finish(g,0),r=new Playback(tape);
  assert.equal(tape.inputs[2],mask);r.seek(r.length);assert.equal(stateCheck(g),stateCheck(r.game));
});

test('all display limits preserve elapsed time while capping presentation only',()=>{
  for(const rate of fpsCaps){
    const clock=new FrameLimit();let count=0,total=0;
    for(let i=0;i<240;i++){
      const d=clock.take(i*1000/240,.25,rate);
      if(d!==null){count++;total+=d;}
    }
    assert.equal(count,rate||240);
    assert.equal(total+clock.delta,60);
    assert.notEqual(clock.take(999,0,rate,true),null);
  }
  assert.ok(birds.every(b=>moveNotes[b.key].length===b.moves.length));
});
