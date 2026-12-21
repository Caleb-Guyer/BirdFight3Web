import test from 'node:test';
import assert from 'node:assert/strict';
import {ClawBoard} from '../src/claws.js';
import {Journal,SAVE_KEY} from '../src/progress.js';
import {ProfileStore,readSave} from '../src/profiles.js';

test('the Academy invitation survives backups, is per profile and accepts pre-invitation saves',async()=>{
  const items=new Map(),disk={getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v)};
  const load=()=>{
    const store=new ProfileStore(disk,{add:async()=>{},list:async()=>[]});
    store.readHistory=async()=>[];
    return store;
  };
  const old=new Journal(disk);
  old.data.coins=734;old.save();
  const first=new Journal(load());
  assert.equal(first.data.guidedTutorialPromptResolved,undefined);
  first.resolveAcademyPrompt();
  assert.equal(new Journal(load()).data.guidedTutorialPromptResolved,true);
  await load().edit('create',null,'Finch');
  const second=new Journal(load());
  assert.equal(second.data.guidedTutorialPromptResolved,undefined);
  second.resolveAcademyPrompt();
  await load().edit('switch','first');
  const save=readSave(JSON.stringify(await load().snapshot()));
  assert.ok(save.profiles.every(p=>p.progress.guidedTutorialPromptResolved));
  assert.equal(new Journal(load()).data.coins,734);
  save.profiles[0].progress.guidedTutorialPromptResolved='true';
  assert.throws(()=>readSave(JSON.stringify(save)));
  assert.ok(items.has(SAVE_KEY));
});

test('a storage failure keeps the choice in this session and preserves the original save',()=>{
  const store={getItem:()=>null,setItem(){throw Error('full');}};
  const book=new Journal(store);
  book.resolveAcademyPrompt();
  assert.equal(book.status,'unavailable');
  assert.equal(book.data.guidedTutorialPromptResolved,true);
  assert.equal(new Journal(store).data.guidedTutorialPromptResolved,undefined);
});

const layout=()=>new ClawBoard([200,600,1000,1400].map(x=>({x,y:800})),
  [200,600,1000,1400].map(x=>({x,y:300,width:140,height:100,locked:x===1000,disabled:x===1400})),1600,950);

test('claws move independently, at desktop speed diagonally and within 40 units of each edge',()=>{
  const b=layout();
  assert.equal(b.hands[0].y,746);
  b.move(0,1,-1,.5);
  assert.ok(Math.abs(Math.hypot(b.hands[0].x-200,b.hands[0].y-746)-360)<1e-7);
  assert.equal(b.hands[1].x,600);
  b.move(1,-1,1,5);
  assert.equal(b.hands[1].x,40);assert.equal(b.hands[1].y,910);
  b.move(2,1,-1,5);
  assert.equal(b.hands[2].x,1560);assert.equal(b.hands[2].y,40);
});

test('four grabs preserve offsets, exclude duplicate owners and restore interrupted choices',()=>{
  const b=layout();
  for(let i=0;i<4;i++)assert.equal(b.grab(i),i);
  b.move(0,0,-1,500/720);
  assert.equal(b.token(0).y,300);
  assert.equal(b.release(0).card,b.cards[0]);
  assert.ok(b.busy);
  b.move(0,1,0,400/720);b.move(0,0,1,500/720);
  assert.equal(b.grab(0),null);
  b.release(1,true);
  assert.equal(b.grab(0),1);
  for(const i of [0,2,3])b.release(i,true);
  assert.equal(b.busy,false);
  Object.assign(b.hands[0],b.token(0));b.grab(0);b.move(0,1,0,.8);
  b.release(0,true);assert.equal(b.picks[0],b.cards[0]);
});

test('drops snap at 42% of the shorter side, reject locks and disabled random, and share a tile',()=>{
  const b=layout();
  for(const [x,accepted] of [[242,true],[243,false],[1000,false],[1400,false]]){
    Object.assign(b.hands[0],b.token(0));
    b.grab(0);Object.assign(b.hands[0],{x,y:300});b.release(0);
    assert.equal(!!b.picks[0],accepted);
  }
  for(let i=0;i<4;i++)b.place(i,b.cards[1]);
  assert.deepEqual(b.token(0),{x:576,y:278,small:true});
  assert.deepEqual(b.token(3),{x:624,y:322,small:true});
  Object.assign(b.hands[1],b.token(2));
  assert.equal(b.grab(1),2);
  assert.equal(b.place(2,b.cards[0]),false);
});
