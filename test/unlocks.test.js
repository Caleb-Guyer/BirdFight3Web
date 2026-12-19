import {test} from 'node:test';
import assert from 'node:assert/strict';
import {birds,stages} from '../src/catalog.js';
import {Journal,missions,encounter} from '../src/progress.js';
import {awards,packs,available,buy,claim,equip} from '../src/rewards.js';
import {choices,journeys} from '../src/adventure.js';
import {fightPlan} from '../src/solo-match.js';
import {birdCards,stageCards,requirements,owns} from '../src/unlocks.js';

const disk=()=>({raw:null,getItem(){return this.raw;},setItem(k,v){this.raw=v;}});
const win={winner:0,time:1200,ticks:3600,remaining:80,count:3,feast:28};
function clearClassic(j,hero){
  const r=j.start('classic',0,hero);
  for(let i=0;i<8;i++)j.resolve(r,win);
  j.advanceScene(r);
}
function allCards(j){
  j.data.coins=100000;
  while(available(j.data.vault,packs[1]).length)assert.ok(j.trade(buy,1,()=>.77));
}
test('desktop starters, locked runs, scripted exceptions and fresh tournament',()=>{
  const j=new Journal(disk()),v=j.data.vault;
  assert.deepEqual(v.birds,['pigeon','eagle','hummingbird','turkey','penguin','shoebill','mockingbird','razorbill']);
  assert.deepEqual(v.stages,['main-forest','main-city','main-skycliffs','main-vibrant-jungle','variant-crown-duel','variant-parliament-rooftops']);
  for(const item of [...birds,...stages])assert.ok(requirements(item.key).length,item.key);
  for(const key of birdCards){
    for(const mode of ['classic','rush'])assert.throws(()=>j.start(mode,0,key),/Locked fighter/);
    assert.throws(()=>j.challenge('cup',key),/Locked fighter/);
  }
  assert.throws(()=>j.challenge('trial','eagle'),/Locked fighter/);
  assert.throws(()=>j.startRoute('bat',0),/Locked episode/);
  assert.equal(j.startRoute('pelican',0).hero,'pelican');
  assert.equal(j.startRoute('tempest',0).hero,'pelican');
  assert.equal(j.startRoute('pigeon',0).hero,'pigeon');
  const cup=j.challenge('cup','eagle');
  assert.deepEqual(new Set(cup.bracket),new Set(v.birds));
  for(let i=0;i<3;i++){
    assert.ok(owns(v,encounter(cup).stage));j.resolve(cup,win);
  }
  j.data.coins=550;assert.equal(j.trade(buy,0,()=>0)[0].skin,'DUNE_FALCON');
  assert.ok(j.trade(equip,0,'falcon','DUNE_FALCON'));
  assert.throws(()=>j.start('classic',0,'falcon'),/Locked fighter/);
});

test('The Still Sky recruits only on first clear, with Blackout Key and finale stage families',()=>{
  const store=disk(),j=new Journal(store);
  const recruits={9:'roadrunner',11:'titmouse',13:'rooster',16:'bat',21:'falcon',27:'heisenbird',28:'opiumbird',
    29:'grinchhawk',30:'raven',37:'vulture'};
  const extras={33:['main-prison'],40:['main-beacon-crown','variant-null-rock-duel','variant-null-roc-ascending','variant-void-crown']};
  const expected=structuredClone(j.data.vault),announced=[];
  j.listeners.add((_,keys)=>announced.push(...keys));
  for(const [i,m] of missions.entries()){
    const r=j.start('story',i,m.choices[0]);j.setPart(r,'fight');j.resolve(r,win);
    assert.deepEqual(j.data.vault.birds,expected.birds);
    j.advanceScene(r);
    if(i===39){j.resolve(r,win);while(r.part!=='done')j.advanceScene(r);}
    if(recruits[i+1])expected.birds.push(recruits[i+1]);
    if(extras[i+1])expected.stages.push(...extras[i+1]);
    const saved=new Journal(store);
    assert.equal(saved.status,'saved');
    assert.deepEqual(saved.data.vault.birds,expected.birds,m.title);
    assert.deepEqual(saved.data.vault.stages,expected.stages,m.title);
  }
  assert.deepEqual(j.data.vault.mainBirds,['rooster']);
  assert.equal(announced.length,15);
  const replay=j.start('story',8,missions[8].choices[0]);
  j.setPart(replay,'post');j.advanceScene(replay);assert.equal(announced.length,15);
});

test('Classic stage awards work independently of locked base maps and all 47 stages are attainable',()=>{
  const store=disk(),j=new Journal(store);
  clearClassic(j,'hummingbird');
  assert.ok(owns(j.data.vault,'titmouse'));assert.ok(owns(j.data.vault,'variant-heartbloom-sanctuary'));
  assert.equal(owns(j.data.vault,'main-ashfall-cathedral'),false);
  clearClassic(j,'mockingbird');
  for(const k of ['main-resonance-hall','main-signal-spire','main-silent-amphitheater'])assert.ok(owns(j.data.vault,k));
  assert.equal(owns(j.data.vault,'variant-obsidian-foundry'),false);
  allCards(j);
  assert.equal(j.data.vault.birds.length,23);
  assert.ok(owns(j.data.vault,'variant-titan-dock'));
  assert.equal(owns(j.data.vault,'variant-ashfall-rebirth'),false);
  for(const {key} of birds)clearClassic(j,key);
  assert.equal(j.data.vault.stages.length,43);
  j.data.adventure.main.cleared=journeys.main.battles.length;j.save();
  const v=new Journal(store).data.vault;
  assert.deepEqual(new Set(v.stages),new Set(stages.map(s=>s.key)));
  assert.deepEqual(new Set(v.birds),new Set(birds.map(b=>b.key)));
  const legacy=new Journal(disk());
  legacy.data.classic.records.phoenix={clears:1,best:10};legacy.save();
  assert.ok(owns(legacy.data.vault,'variant-ashfall-rebirth'));
  assert.ok(!owns(legacy.data.vault,'main-ashfall-cathedral'));
});

test('Adventure recruits stay local, Tempest grants Harbor and Pelican opens Bat',()=>{
  const store=disk(),j=new Journal(store);
  const {adventure,episodes,vault}=j.data;
  adventure.main.cleared=12;adventure.tempest.cleared=11;episodes.pelican.cleared=4;
  j.save();
  assert.ok(choices('main',adventure.main,12,vault).includes('phoenix'));
  for(const key of ['bat','phoenix','falcon','pelican','main-cave','main-dock'])assert.ok(!owns(vault,key));
  assert.throws(()=>j.startRoute('bat',0));
  for(const [key,index] of [['tempest',11],['pelican',4]]){
    const r=j.startRoute(key,index);j.setPart(r,'fight');j.resolve(r,win);
  }
  for(const key of ['main-dock','variant-titan-dock','bat'])assert.ok(owns(vault,key));
  assert.equal(new Journal(store).startRoute('bat',0).hero,'bat');
});

test('claim grants the actual card once, or the desktop duplicate payout, including claim all',()=>{
  const ids=[4,16,20,21,22];
  const cards=[{bird:'heisenbird'},{bird:'bat'},{stage:'main-cave'},{stage:'main-battlefield'},{bird:'raven'}];
  for(const dupes of [false,true]){
    const store=disk(),j=new Journal(store);
    if(dupes)allCards(j);
    const balance=j.data.coins;
    for(const id of ids)j.data.vault.counts[id]=awards[id].goal;
    j.save();
    for(const card of cards)assert.equal(owns(j.data.vault,Object.values(card)[0]),dupes);
    assert.deepEqual(j.trade(claim,'all'),dupes?[300,320,320,420,340].map(coins=>({coins})):cards);
    const saved=new Journal(store);
    assert.equal(saved.data.coins,balance+(dupes?1700:0));assert.equal(saved.trade(claim,'all'),null);
    for(const card of cards)assert.ok(owns(saved.data.vault,Object.values(card)[0]));
    assert.equal(encounter(saved.challenge('cup','bat')).stage,'main-battlefield');
  }
});

test('bird cards join Main Adventure within battle restrictions, even after reload',()=>{
  const store=disk(),j=new Journal(store);
  assert.deepEqual(packs[0].options.filter(o=>['bird','stage'].includes(o.group)),[]);
  for(const [i,p] of packs.slice(1).entries()){
    for(const [group,keys,weight] of [['bird',birdCards,[6,8,10,1][i]],['stage',stageCards,[4,6,6,8][i]]]){
      const options=p.options.filter(o=>o.group===group);
      assert.deepEqual(options.map(o=>o.key),keys);
      assert.ok(options.every(o=>o.weight===weight));
    }
  }
  allCards(j);
  const v=j.data.vault;
  assert.deepEqual(new Set(v.mainBirds),new Set(birdCards));
  const first=j.startRoute('main',0,'kiwi');
  assert.equal(new Journal(store).data.adventure.main.runs[0].hero,'kiwi');
  assert.deepEqual(choices('tempest',j.data.adventure.tempest,0,v),['pelican']);
  assert.deepEqual(choices('main',j.data.adventure.main,1,v),['pigeon']);
  assert.ok(!choices('main',j.data.adventure.main,2,v).includes('kiwi'));
  j.setPart(first,'fight');j.resolve(first,win);j.advanceScene(first);
  j.data.adventure.main.cleared=26;
  const r=j.startRoute('main',26,'pterodactyl');
  assert.equal(fightPlan(r).allies.length,20);
  assert.equal(new Journal(store).status,'saved');
});

test('old paid claims and finished routes are credited once without unlocking unrelated fighters',()=>{
  const store=disk(),d=new Journal(store).data;
  d.vault.birds.push('goose');
  const legacy=new Journal(store);legacy.data=d;
  legacy.start('rush',0,'goose');
  d.coins=1234;d.vault.version=2;
  for(const key of ['birds','stages','mainBirds'])delete d.vault[key];
  d.vault.claimed=[4,16,20,21,22];
  for(const id of d.vault.claimed)d.vault.counts[id]=awards[id].goal;
  d.story.cleared=missions.slice(0,9).map(m=>m.id);
  d.classic.records.pigeon={best:180,clears:1};
  d.adventure.tempest.cleared=12;
  store.raw=JSON.stringify(d);
  const j=new Journal(store),v=j.data.vault;
  assert.equal(j.status,'saved');assert.equal(v.version,3);
  for(const k of ['roadrunner','heisenbird','bat','raven','main-cave','main-battlefield','variant-rooftop-relay','variant-titan-dock'])assert.ok(owns(v,k),k);
  for(const k of ['goose','phoenix','variant-tempest-summit'])assert.ok(!owns(v,k));
  assert.throws(()=>j.start('rush',0,'goose'));
  j.resume(j.data.rush.runs.goose);
  assert.equal(j.trade(claim,21),null);
  const again=new Journal(store);
  assert.equal(again.data.coins,1234);assert.deepEqual(again.data.vault,v);
});

test('invalid collections and failed writes cannot spend coins, unlock content or overwrite storage',()=>{
  const store=disk(),j=new Journal(store);
  j.data.coins=8000;j.data.vault.counts[16]=8;j.save();
  const original=store.raw;
  store.setItem=()=>{throw Error('full');};
  for(const action of [x=>x.trade(buy,4,()=>0),x=>x.trade(claim,16)]){
    const copy=new Journal(store);assert.equal(action(copy),null);
    assert.deepEqual(copy.data,j.data);assert.equal(store.raw,original);
  }
  for(const corrupt of [v=>delete v.birds,v=>v.birds.push('unknown'),v=>v.birds.push('eagle'),
    v=>v.stages.push('main-fake'),v=>v.stages.pop(),v=>v.mainBirds.push('falcon'),v=>v.version=4]){
    const d=JSON.parse(original);corrupt(d.vault);store.raw=JSON.stringify(d);
    const copy=new Journal(store);assert.equal(copy.status,'invalid');copy.save();assert.equal(store.raw,JSON.stringify(d));
  }
});
