import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Journal,missions,SAVE_KEY,encounter} from '../src/progress.js';
import {balanceText,isDeveloperCode} from '../src/developer.js';
import {journeys,choices,complete} from '../src/adventure.js';
import {birds,stages} from '../src/catalog.js';
import {classic} from '../src/episodes.js';
import {skins,awards,packs,buy,claim,equip,available,unclaimed} from '../src/rewards.js';
import {fighterSlot,presets,standings} from '../src/battles.js';

const disk=()=>({raw:null,writes:0,
  getItem(k){assert.equal(k,SAVE_KEY);return this.raw;},
  setItem(k,x){assert.equal(k,SAVE_KEY);if(this.full)throw Error('quota');this.raw=x;this.writes++;}
});
function activated(){
  const storage=disk(),j=new Journal(storage);
  assert.equal(j.enterCode('FEATHERDEV'),'enabled');return j;
}
const config=mode=>({mode,stage:'main-forest',teams:false,rules:presets[0],format:'elimination',
  slots:['eagle','penguin','turkey','pigeon','shoebill','razorbill'].slice(0,mode==='squad'?6:4).map(k=>fighterSlot(k))});

test('only the desktop code matches, ignoring case and separators without saving the input',()=>{
  const storage=disk(),j=new Journal(storage),before=structuredClone(j.data);
  for(const code of ['',null,false,{},'   ','  --- ..','FEATHERDEV1','feather','FEATHERDEⅤ','FEATHERDÉV','null']){
    assert.equal(j.enterCode(code),'unknown');
  }
  assert.deepEqual(j.data,before);assert.equal(storage.writes,0);
  assert.ok(isDeveloperCode('F.e-a_t /her  DEv!'));
  assert.equal(j.enterCode(' feather-dev '),'enabled');
  assert.equal(j.enterCode('FeAtHeRDeV'),'active');
  assert.equal(storage.writes,1);assert.doesNotMatch(storage.raw,/feather-?dev/i);
  assert.equal(new Journal(disk()).data.vault.developer,undefined);
});

test('permanent all-content access is separate from achievements, records and the coin ledger',()=>{
  const j=activated(),reload=new Journal(j.storage);
  assert.equal(reload.status,'saved');
  assert.deepEqual(reload.data,j.data);
  const d=reload.data,v=d.vault;
  assert.equal(balanceText(d),'Infinite');assert.equal(d.coins,0);
  for(const [items,catalog] of [[v.birds,birds],[v.stages,stages],[v.owned,skins]]){
    assert.deepEqual(new Set(items),new Set(catalog.map(s=>s.key)));
  }
  assert.equal(v.developer,true);assert.deepEqual(v.counts,awards.map(()=>0));
  assert.deepEqual(v.claimed,[]);assert.deepEqual(unclaimed(v),[]);
  assert.equal(v.cups+v.trials,0);
  assert.deepEqual(d.classic.records,{});assert.deepEqual(d.rush.records,{});
  assert.deepEqual(d.story.cleared,missions.map(m=>m.id));
  assert.ok(d.story.recruits.includes('vulture'));
  for(const [key,route] of Object.entries(journeys)){
    const track=d[route.mode][key];
    assert.ok(complete(key,track));assert.equal(track.won.length,0);
    for(const [i,b] of route.battles.entries()){
      const options=choices(key,track,i,v);
      if(b.required)assert.deepEqual(options,[b.required]);
      else if(b.allowed)assert.ok(options.every(k=>b.allowed.includes(k)));
      else if(route.mode==='adventure')assert.equal(options.length,birds.length);
      else assert.deepEqual(options,[key]);
      assert.ok(options.length>0);
    }
  }
  assert.ok(packs.every(p=>!available(v,p).length));
  assert.equal(reload.trade(buy,0),null); // Complete packs remain closed.
  assert.ok(reload.trade(equip,0,'phoenix','ASHEN_SOVEREIGN_PHOENIX'));
  assert.equal(reload.challenge('trial','phoenix').hero,'phoenix');
  assert.equal(new Journal(j.storage).data.vault.gear[0].phoenix,'ASHEN_SOVEREIGN_PHOENIX');
});

test('existing claims, equipment, saved fights, in-progress scenes and achievements survive activation',()=>{
  const storage=disk(),j=new Journal(storage);
  const v=j.data.vault;
  v.counts[0]=1;v.counts[4]=10;j.trade(claim,0);j.trade(equip,0,'pigeon','CITY_PIGEON');
  const route=j.startRoute('main',0),story=j.start('story',0,'pigeon','hard');
  const classicRun=j.start('classic',0,'eagle'),squad=j.createBattle(config('squad'));
  j.advanceScene(route);j.advanceScene(story);
  const prev=structuredClone(j.data);
  assert.equal(j.enterCode('featherdev'),'enabled');
  assert.equal(j.data.versus.runs.squad,squad);assert.equal(j.data.classic.runs.eagle,classicRun);
  assert.equal(j.data.story.runs.dead_air,story);assert.equal(j.data.adventure.main.runs[0],route);
  const restored=new Journal(storage);assert.equal(restored.status,'saved');
  for(const k of ['claimed','counts','gear','trials','cups','spent','opened'])assert.deepEqual(restored.data.vault[k],prev.vault[k]);
  for(const k of ['coins','versus','classic','rush'])assert.deepEqual(restored.data[k],prev[k]);
  assert.deepEqual(restored.data.story.runs,prev.story.runs);
  assert.deepEqual(restored.data.adventure.main.runs,prev.adventure.main.runs);
  j.setPart(route,'fight');j.resolve(route,{winner:0});
  assert.deepEqual(new Journal(storage).data.adventure.main.won,[0]);
});

test('reload grants new catalog content without reopening packs or granting campaign badges',()=>{
  const {storage}=activated(),d=JSON.parse(storage.raw),v=d.vault;
  v.birds=v.birds.filter(k=>k!=='roadrunner');
  v.gear[0].raven='VOID_HERALD_RAVEN';
  v.stages=v.stages.filter(k=>k!=='variant-dawnwatch-bastion');v.owned=v.owned.filter(k=>k!=='VOID_HERALD_RAVEN');
  d.story.cleared.pop();d.adventure.main.cleared=26;d.episodes.pelican.cleared=4;
  storage.raw=JSON.stringify(d);
  const j=new Journal(storage);
  assert.equal(j.status,'saved');assert.equal(j.data.vault.owned.length,skins.length);
  assert.ok(j.data.vault.birds.includes('roadrunner'));assert.ok(j.data.vault.stages.includes('variant-dawnwatch-bastion'));
  assert.equal(j.data.story.cleared.length,missions.length);assert.equal(j.data.adventure.main.cleared,27);
  assert.equal(j.data.episodes.pelican.cleared,5);
  j.save();assert.deepEqual(new Journal(storage).data.vault.counts,awards.map(()=>0));
});

test('earning real campaign badges after the code counts only distinct wins, including prior clears',()=>{
  const storage=disk(),j=new Journal(storage);
  function beat(key,index){
    const r=j.startRoute(key,index);
    j.setPart(r,'fight');j.resolve(r,{winner:0});
    while(r.part!=='done')j.advanceScene(r);
  }
  beat('pigeon',0);beat('main',0);j.enterCode('FEATHERDEV');
  const counts=j.data.vault.counts;
  for(const n of [3,2,2,0])beat('pigeon',n);
  assert.equal(counts[25],0);beat('pigeon',1);assert.equal(counts[25],1);
  for(const n of [3,5,4])beat('main',n);
  assert.equal(counts[20],1);assert.equal(counts[21],1);
  for(const n of [1,1,0]){
    const r=j.start('story',n,missions[n].choices[0]);j.setPart(r,'post');j.advanceScene(r);
  }
  const reload=new Journal(storage);assert.equal(reload.status,'saved');
  assert.equal(reload.data.vault.counts[34],2);
  assert.deepEqual(unclaimed(reload.data.vault).map(a=>a.id),[20,25]);
  assert.equal(reload.trade(claim,'all').length,2);assert.equal(balanceText(reload.data),'Infinite');
});

test('failure, corruption and competing tabs never activate or overwrite the active profile',()=>{
  const storage=disk(),j=new Journal(storage);j.save();
  const saved=storage.raw,before=structuredClone(j.data);
  storage.full=true;assert.equal(j.enterCode('FEATHERDEV'),'unavailable');
  assert.equal(storage.raw,saved);assert.deepEqual(j.data,before);
  storage.full=false;
  const stale=new Journal(storage),newer=new Journal(storage);
  newer.data.coins=700;newer.save();
  assert.equal(stale.enterCode('FEATHERDEV'),'conflict');
  assert.deepEqual(stale.data,before);assert.equal(new Journal(storage).data.coins,700);
  const dev=activated().data;
  for(const bad of ['{',JSON.stringify({...dev,vault:{...dev.vault,developer:'yes'}}),
    JSON.stringify({...dev,story:{...dev.story,won:['unknown']}})]){
    storage.raw=bad;const broken=new Journal(storage);
    assert.equal(broken.enterCode('FEATHERDEV'),'invalid');
    assert.equal(storage.raw,bad);assert.equal(broken.data.vault.developer,undefined);
  }
});

test('Classic developer round selection saves forward and backward jumps in the active route only',()=>{
  const j=new Journal(disk()),r=j.start('classic',0,'pigeon');
  assert.equal(j.selectClassicRound(r,3),false);
  j.enterCode('FEATHERDEV');r.deaths=2;r.score=420;
  for(const [request,index] of [[3,3],[1,1],[999,7],[-1,0]]){
    assert.ok(j.selectClassicRound(r,request));assert.equal(r.deaths,0);assert.equal(r.score,420);
    const copy=new Journal(j.storage);
    assert.equal(encounter(copy.data.classic.runs.pigeon),classic.pigeon.rounds[index]);
  }
  assert.equal(j.selectClassicRound(j.start('rush',0,'eagle'),5),false);
  assert.equal(j.selectClassicRound({...r},2),false);
  assert.deepEqual(j.data.classic.records,{});
});

test('local developer picks suspend and resume without turning simulated finals into championships',()=>{
  for(const mode of ['squad','bracket']){
    const j=new Journal(disk()),run=j.createBattle(config(mode));
    assert.equal(j.simulate(run,0),false);j.enterCode('FEATHERDEV');
    assert.equal(j.simulate(run,2),false);assert.equal(j.simulate(run),false);
    assert.ok(j.simulate(run,0));assert.equal(standings(run).carry,null);
    const reload=new Journal(j.storage),copy=reload.data.versus.runs[mode];
    assert.equal(reload.status,'saved');assert.equal(copy.history[0].developer,true);
    while(standings(copy).champion===null)assert.ok(reload.simulate(copy,0));
    assert.equal(reload.data.vault.cups,0);assert.equal(reload.data.vault.counts[29],0);
    assert.equal(reload.data.versus.runs[mode],undefined);
    assert.equal(reload.simulate(copy,0),false);
  }
  const dev=activated();assert.equal(dev.simulate(dev.createBattle(config('battle')),0),false);
});
