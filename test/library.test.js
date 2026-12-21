import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {Journal,SAVE_KEY,missions,pages} from '../src/progress.js';
import {ProfileStore,readSave} from '../src/profiles.js';
import {Badges} from '../src/academy.js';
import {SoloMatch} from '../src/solo-match.js';
import {VersusMatch} from '../src/versus-match.js';
import {fighterSlot,presets} from '../src/battles.js';
import {arenaTime,fighterProgress} from '../src/fighter-records.js';
import {roster,drillFor,featherpedia,storyArchive,endingArchive} from '../src/featherpedia.js';
import {skins} from '../src/rewards.js';
import {tips,tracks,companions} from '../src/vault-data.js';
import {stages} from '../src/catalog.js';

function disk(){
  const memory=new Map();
  return {getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
}
function battle(book,keys=['pigeon','eagle'],teams=false){
  const slots=keys.map((key,i)=>fighterSlot(key,i?5:0,i%2));
  return new VersusMatch(book.createBattle({mode:'battle',teams,stage:'main-forest',slots,rules:presets[0]},123));
}
const fresh=()=>new Journal(disk());
test('Fighter Records count each slot and a single winner, even for mirrors, CPUs and team matches',()=>{
  const storage=disk(),j=new Journal(storage);
  const g=battle(j,['eagle','pigeon','eagle','turkey'],true);
  g.ticks=3681;g.stats[0].damage=150;g.stats[2].damage=37;g.stats[2].kos=2;
  j.flush(g);assert.deepEqual(j.data.vault.fighters,{});
  g.winner=2;
  j.versus(g);j.versus(g);j.flush(g);
  const {fighters}=new Journal(storage).data.vault;
  assert.deepEqual(fighters.eagle,{appearances:2,wins:1,damage:187,kos:2,frames:7362});
  assert.equal(fighters.pigeon.wins,0);assert.equal(fighters.turkey.appearances,1);
  assert.equal(arenaTime(fighters.eagle.frames),'2m 2s');
  assert.equal(arenaTime(223200),'1h 2m');
});
test('online loss with no reward persists and records outlive recent history',()=>{
  const storage=disk(),j=new Journal(storage);
  for(let i=0;i<28;i++){
    const g=battle(j);g.online=true;g.localSlot=0;g.winner=1;g.ticks=60;
    assert.ok(j.collect(g,true));assert.ok(!j.collect(g,true));j.save();
  }
  const next=new Journal(storage);
  assert.equal(next.data.coins,0);
  assert.equal(next.data.vault.fighters.pigeon.appearances,28);
  assert.equal(next.data.vault.fighters.eagle.wins,28);
});
test('Classic counts played rounds, skipping reservists, Story, Adventure, episodes, Training and Flock Run',()=>{
  const j=fresh(),r=j.start('classic',0,'pigeon'),g=new SoloMatch(r);
  g.ticks=945;g.winner=0;g.birds.at(-1).wave=1;
  j.resolve(r,g);j.resolve(r,g);
  assert.equal(j.data.vault.fighters.pigeon.wins,1);
  assert.equal(j.data.vault.fighters.titmouse.appearances,2);
  for(const flag of ['training','story','journey','flockRun']){
    const m=battle(j);m[flag]=true;m.winner=0;j.collect(m,true);
  }
  assert.equal(j.data.vault.fighters.pigeon.appearances,1);
});
test('records, Academy badges and Classic clears are profile-specific, backed up and validated on import',async()=>{
  const memory=disk(),store=()=>new ProfileStore(memory,{add:async()=>{}});
  const first=store();first.readHistory=async()=>[];
  const j=new Journal(first);
  const g=battle(j);g.winner=0;g.ticks=4092;j.versus(g);
  j.data.classic.records.pigeon={clears:1,best:45};j.save();
  new Badges(first).earn('PIGEON_DRILL');
  const raw=await first.snapshot(),restored=readSave(JSON.stringify(raw));
  assert.equal(restored.profiles[0].progress.vault.fighters.pigeon.frames,4092);
  await first.edit('create',null,'Test Two');
  const second=store(),two=new Journal(second);
  assert.deepEqual(two.data.vault.fighters,{});
  assert.equal(two.enterCode('FEATHERDEV'),'enabled');
  const row=(data,storage)=>fighterProgress(data,skins,drillFor('pigeon'),new Badges(storage).done,roster[0]);
  const b=row(two.data,second);assert.ok(!b.drill&&!b.classic);assert.equal(b.total,b.skins);assert.equal(b.rate,'—');
  await second.edit('switch','first');
  const original=store(),a=row(new Journal(original).data,original);
  assert.equal(a.rate,'100%');assert.ok(a.classic&&a.drill);
  const old=raw.profiles[0].progress;
  old.vault.fighters.pigeon.wins=2;assert.throws(()=>readSave(JSON.stringify(raw)));
  old.vault.fighters={unrecognized:{}};assert.throws(()=>readSave(JSON.stringify(raw)));
  delete old.vault.fighters;delete old.story.seen;
  assert.ok(readSave(JSON.stringify(raw)));
  memory.setItem(SAVE_KEY,JSON.stringify(old));
  assert.deepEqual(new Journal(memory).data.vault.fighters,{});
});
test('Featherpedia lists desktop categories, companion profiles and all unlock routes without granting content',()=>{
  const j=fresh(),snapshot=structuredClone(j.data);
  const p=featherpedia(j.data,new Set(['PIGEON_DRILL']));
  assert.deepEqual(Object.values(p).map(l=>l.length),[1,10,24,50,21]);
  assert.equal(p.birds.filter(b=>b.unlocked).length,8);
  assert.equal(p.birds[0].academy,'Drill badge earned • Pigeon Rooftop Routes');
  assert.equal(p.birds.find(b=>b.key==='null-rock').unlocked,false);
  assert.equal(p.birds.flatMap(b=>b.companions).length,10);assert.equal(companions.length,10);
  assert.deepEqual(p.maps.flatMap(m=>[m.key,...m.variants.map(v=>v.key)]).sort(),stages.map(s=>s.key).sort());
  const all=Object.values(p).flat();
  for(const e of all){
    assert.ok(e.route&&e.description,e.key);
    for(const v of [e,...e.variants||[]]){
      assert.ok(v.route,v.key);
      for(const src of [v.icon,v.picture,v.background&&'thumbs/'+v.background+'.png'])if(src)assert.ok(existsSync('assets/'+src),src);
    }
  }
  assert.deepEqual(snapshot,j.data);
  j.enterCode('FEATHERDEV');
  assert.ok(Object.values(featherpedia(j.data,new Set())).flat().every(e=>e.unlocked));
});
test('the scene archive follows completed pages, existing clears and earned Classic badges',()=>{
  const storage=disk(),j=new Journal(storage);
  assert.equal(storyArchive(j.data).filter(s=>s.unlocked).length,0);
  const r=j.start('story',0,missions[0].choices[0]);j.advanceScene(r);j.advanceScene(r);
  const reloaded=new Journal(storage);
  assert.deepEqual(reloaded.data.story.seen,['opening',missions[0].preSceneId]);
  assert.equal(storyArchive(reloaded.data).filter(s=>s.unlocked).length,2);
  j.data.story.cleared=[missions[0].id];j.data.story.seen=[];
  assert.equal(storyArchive(j.data).filter(s=>s.unlocked).length,3);
  j.enterCode('FEATHERDEV');assert.equal(endingArchive(j.data).filter(e=>e.unlocked).length,0);
  j.data.classic.records.eagle={clears:1,best:33};
  assert.equal(endingArchive(j.data).find(e=>e.unlocked).id,'eagle');
  const entries=[...storyArchive(j.data),...endingArchive(j.data)];
  assert.equal(entries.length,107);
  for(const e of entries){
    const list=pages({...e,hero:e.choices[0],mode:e.part==='ending'?'classic':'story'});
    assert.ok(list.length>0);
    for(const p of list)assert.ok(existsSync('assets/story/'+p.art+'.jpg'));
  }
});
test('all ten field notes, the 28 credited music tracks, menu theme and stage artwork ship locally',()=>{
  assert.equal(new Set(tips).size,10);assert.equal(new Set(tracks.map(t=>t.file)).size,28);
  assert.equal(tracks[0].file,'music-menu.mp3');assert.equal(tracks.at(-1).title,'Victory');
  for(const t of tracks)assert.ok(t.title&&t.use&&statSync('assets/audio/'+t.file).size>10000);
  for(const [,stage] of readFileSync('src/library.js','utf8').matchAll(/'(main-[\w-]+|variant-[\w-]+)'/g)){
    assert.ok(existsSync('assets/stages/'+stage+'.jpg'),stage);
  }
});
