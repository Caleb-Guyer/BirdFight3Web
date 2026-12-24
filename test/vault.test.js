import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Journal,missions,SAVE_KEY} from '../src/progress.js';
import {Match,CYCLE,TAUNT,RIGHT,DOWN,SPECIAL} from '../src/match.js';
import {SoloMatch} from '../src/solo-match.js';
import {VersusMatch} from '../src/versus-match.js';
import {TrainingMatch} from '../src/training.js';
import {fighterSlot,presets} from '../src/battles.js';
import {skins,awards,byKey,art,buy,claim,equip,packs,available,unclaimed,look,howToGet} from '../src/rewards.js';
import {birds} from '../src/catalog.js';
import {owns} from '../src/unlocks.js';
const disk=()=>({data:null,getItem(k){assert.equal(k,SAVE_KEY);return this.data;},
  setItem(k,v){assert.equal(k,SAVE_KEY);if(this.full)throw Error('no room');this.data=v;}});
const advance=(game,n,p1=()=>0,p2=()=>0)=>{for(let t=0;t<n;t++)game.step(p1(t),p2(t));};
const info=src=>{
  const data=readFileSync('assets/'+src);
  assert.equal(data.readUInt32BE(0),0x89504e47);
  return [data.readUInt32BE(16),data.readUInt32BE(20)];
};

test('every Bird Book skin has an unlock path, a full sheet and both previews',()=>{
  assert.equal(byKey.size,50);assert.equal(awards.length,36);
  assert.deepEqual(info('vault/coin.png'),[144,144]);
  for(const s of skins){
    assert.ok(birds.some(b=>b.key===s.bird));assert.ok(howToGet(s),s.key);
    assert.ok(s.extent>0&&s.extent<=1);
    assert.deepEqual(info(art(s)),[176,136]);
    assert.deepEqual(info(art(s,'heroes')),[700,700]);
    assert.deepEqual(info(art(s,'skins')),[304*8,304*9]);
  }
  for(const [i,a] of awards.entries()){
    assert.equal(a.id,i);assert.ok(a.coins>=100);
    if(a.skin)assert.ok(byKey.has(a.skin));
    assert.deepEqual(info('vault/awards/'+a.id+'.png'),[144,144]);
  }
});
test('legacy wallet, in-progress runs and records survive the shop upgrade with retroactive rewards',()=>{
  const d=disk(),old=new Journal(d);
  old.data.vault.birds.push('goose'); // The original web roster was unrestricted.
  const r=old.start('classic',0,'goose');r.index=3;
  const data=old.data;
  data.coins=1537;delete data.vault;
  data.story.cleared=missions.map(m=>m.id);
  data.classic.records.penguin={clears:1,best:50000};
  data.rush.records.bat={clears:2,best:21000,rank:'A',perfect:true};
  d.data=JSON.stringify(data);
  const j=new Journal(d);
  assert.equal(j.data.coins,1537);
  assert.deepEqual(j.data.classic.runs.goose,r);
  const v=j.data.vault;
  for(const key of ['CITY_PIGEON','OLD_SPARROW','SKY_KING_EAGLE','CLASSIC_SKIN_PENGUIN','NULL_ROCK_VULTURE'])
    assert.ok(v.owned.includes(key),key);
  assert.ok(unclaimed(v).some(a=>a.id===23));
  assert.ok(v.claimed.includes(34)); // The campaign already paid this bonus before the shop existed.
  assert.equal(j.trade(claim,34),null);
  assert.ok(!v.owned.includes('BEACON_PIGEON'));
  for(const i of [20,21,25,26,27])assert.equal(v.counts[i],0);
  assert.deepEqual(j.trade(claim,'all'),[{coins:200},{coins:340},{skin:'TIDE_VULTURE'}]);
  const loaded=new Journal(d);
  assert.equal(loaded.status,'saved');assert.equal(loaded.trade(claim,'all'),null);
  assert.equal(loaded.data.coins,j.data.coins);assert.deepEqual(loaded.data.classic.runs.goose,r);
  assert.ok(loaded.data.vault.owned.includes('TIDE_VULTURE'));
});
test('all five packs use their price, slot count and pool, exhaust once and never duplicate a card',()=>{
  for(const [i,p] of packs.entries()){
    const d=disk(),j=new Journal(d);
    assert.equal(j.trade(buy,i),null);j.data.coins=200000;
    const seen=new Set(p.options.filter(o=>owns(j.data.vault,o.key)).map(o=>o.key));
    let spent=0,bonus=0;
    while(available(j.data.vault,p).length){
      const rewards=j.trade(buy,i,()=>.82);
      assert.equal(rewards.length,p.count);spent+=p.price;
      if(i===4){
        if(p.options.some(o=>o.group==='bird'&&!seen.has(o.key)))assert.ok(rewards[0].bird);
        else if(p.options.some(o=>o.group==='legendary'&&!seen.has(o.key)))assert.equal(byKey.get(rewards[0].skin).tier,'Legendary');
        else assert.deepEqual(rewards[0],{coins:300});
        assert.ok(rewards.slice(1).every(o=>!o.bird));
      }
      for(const item of rewards){
        const key=item.skin||item.bird||item.stage;
        if(key){
          assert.ok(p.options.some(o=>o.key===key));assert.ok(!seen.has(key));seen.add(key);
          assert.ok(owns(j.data.vault,key));
        }else{
          if(i===4&&item===rewards[0])assert.equal(item.coins,300);
          else{
            assert.ok(available(j.data.vault,p).every(o=>i===4&&o.group==='bird'));
            assert.ok(p.coins.some(([n])=>n===item.coins));
          }
          bonus+=item.coins;
        }
      }
    }
    assert.equal(j.trade(buy,i),null);
    const loaded=new Journal(d);
    assert.equal(loaded.data.coins,200000-spent+bonus);assert.equal(loaded.data.vault.spent,spent);
    assert.equal(seen.size,p.options.length);assert.equal(loaded.status,'saved');
    assert.deepEqual(loaded.data.vault,j.data.vault);
  }
});
test('equipped skins are independent per side, can revert, and cannot bypass ownership or species',()=>{
  const d=disk(),j=new Journal(d);
  assert.equal(j.trade(equip,0,'pigeon','NOIR_PIGEON'),null);
  assert.equal(j.trade(equip,1,'turkey','CITY_PIGEON'),null);
  assert.ok(j.trade(equip,0,'pigeon','CITY_PIGEON'));
  assert.ok(j.trade(equip,1,'eagle','SKY_KING_EAGLE'));
  const saved=new Journal(d);
  assert.equal(look(saved.data,'pigeon').name,'City Pigeon');assert.equal(look(saved.data,'pigeon',1),null);
  assert.equal(look(saved.data,'eagle',1).name,'Sky King Eagle');assert.ok(saved.trade(equip,0,'pigeon',null));
  assert.equal(look(new Journal(d).data,'pigeon'),null);
});
test('storage errors, invalid unlocks and stale tabs never spend or claim anything',()=>{
  const d=disk(),j=new Journal(d);j.data.coins=550;j.data.vault.counts[0]=1;j.save();
  const old=d.data,stale=new Journal(d);d.full=true;
  assert.equal(j.trade(buy,0),null);assert.equal(j.data.coins,550);assert.equal(j.data.vault.opened,0);
  assert.equal(d.data,old);assert.equal(j.status,'unavailable');
  d.full=false;const active=new Journal(d);active.trade(buy,0);
  assert.equal(stale.trade(claim,0),null);assert.equal(stale.status,'conflict');
  assert.deepEqual(stale.data.vault.claimed,[]);assert.equal(new Journal(d).data.coins,0);
  const malformed=JSON.parse(d.data);malformed.vault.gear[1].bat='CITY_PIGEON';d.data=JSON.stringify(malformed);
  const invalid=new Journal(d);assert.equal(invalid.status,'invalid');assert.equal(invalid.trade(buy,1),null);
  assert.equal(d.data,JSON.stringify(malformed));
});
test('wins, ring-outs, same-match stats and cumulative counters are counted exactly once for humans',()=>{
  const d=disk(),j=new Journal(d);
  const m=new Match('local',42,['turkey','mockingbird'],'main-battlefield');
  advance(m,400,i=>i%140===0?SPECIAL|RIGHT:0);
  j.flush(m);assert.equal(j.data.vault.counts[3],3);
  for(let i=0;i<3;i++){
    const [a,b]=m.birds;
    b.invuln=0;b.respawn=0;
    m.hit(a,b,5,7,-.35,'attack');b.y=3400-m.arena.origin;m.ko(b);
  }
  m.winner=0;j.versus(m);j.versus(m);assert.equal(j.data.coins,60);
  const v=j.data.vault;
  assert.deepEqual(v.counts.slice(0,4),[1,3,1,3]);assert.equal(v.counts[7],3);
  const t=new Match('local');advance(t,650,i=>i%65===0?TAUNT:0);
  j.flush(t);assert.equal(v.counts[8],0);
  t.step(CYCLE);advance(t,240,()=>TAUNT);
  j.flush(t);j.flush(t);assert.equal(v.counts[8],4);
  advance(t,360,()=>TAUNT);j.flush(t);
  const loaded=new Journal(d);
  assert.equal(loaded.data.vault.counts[8],10);
  assert.deepEqual(loaded.trade(claim,8),[{skin:'FREEMAN_PIGEON'}]);
  const cpu=new Match('hard');cpu.winner=1;cpu.record(cpu.birds[1],18,15);loaded.versus(cpu);
  assert.equal(loaded.data.coins,60);assert.equal(loaded.data.vault.counts[18],0);
});
test('Training and Flock Run retain eligible human actions without granting match payouts or dummy KOs',()=>{
  const d=disk(),j=new Journal(d),g=new TrainingMatch();
  g.step(CYCLE);
  const times=[];
  for(let i=2;i<=540;i++){
    const before=g.feats[0].totals[8];g.step(TAUNT);
    if(g.feats[0].totals[8]!==before)times.push(i);
  }
  assert.deepEqual(times,[16,76,136,196,256,316,376,436,496]);
  const [p,dummy]=g.birds;
  g.hit(p,dummy,8,2,0,'attack');dummy.x=10000;g.ko(dummy);
  g.record(p,7);g.record(p,31);g.record(dummy,8);j.flush(g);j.flush(g);
  const v=j.data.vault;
  assert.equal(v.counts[8],9);assert.equal(g.stats[0].kos,0);
  for(const id of [0,1,2,7,31])assert.equal(v.counts[id],0);
  j.startFlock('pigeon',31);j.pickFlock('safe');
  const r=j.data.flock.run,f=new SoloMatch(r);
  f.step(CYCLE);advance(f,15,()=>TAUNT);f.finish(true,'Clear');j.resolve(r,f);
  const saved=new Journal(d);
  assert.equal(saved.data.vault.counts[8],10);
  assert.equal(saved.data.coins,0);assert.deepEqual(saved.data.vault.fighters,{});
});
test('stage pickups, character-specific effects and duplicate reward conversion',()=>{
  const j=new Journal(disk());
  for(const [key,id] of [['city',11],['skycliffs',13],['vibrant-jungle',16]]){
    const m=new VersusMatch({slots:[fighterSlot('eagle'),fighterSlot('pigeon',0,1)],
      mode:'battle',teams:false,maps:['main-'+key],rules:presets[0],history:[],seed:2});
    m.random=()=>0;
    m.ticks=479-m.introFrames;m.step();
    const b=m.birds[0],item=m.items[0];
    Object.assign(b,{x:item.x,y:item.y+40,floor:null,vx:0,vy:0});
    m.step();j.flush(m);
    assert.equal(j.data.vault.counts[id],1,key);
  }
  const g=new Match('local',3,['mockingbird','opiumbird']);
  g.birds[0].percent=40;
  advance(g,210,t=>t===0?DOWN|SPECIAL:0,t=>t===0?SPECIAL:0);
  j.flush(g);assert.ok(j.data.vault.counts[4]>0);assert.equal(j.data.vault.counts[5],0);
  const h=new SoloMatch({mode:'trial',hero:'mockingbird',index:0,level:'normal',part:'fight'});
  h.cpu=()=>0;h.birds[0].percent=40;
  advance(h,210,t=>t===0?DOWN|SPECIAL:0);
  j.flush(h);assert.ok(j.data.vault.counts[5]>0);
  j.data.vault.counts[15]=5;
  assert.deepEqual(j.trade(claim,15),[{coins:320}]);
});
test('tournament and Ashfall Trial runs stay separate, resume and grant their clear rewards',()=>{
  const d=disk();let j=new Journal(d);
  assert.throws(()=>j.challenge('trial','phoenix'),/Locked/);
  j.data.coins=5700;assert.equal(j.trade(buy,4,()=>3.5/15)[0].bird,'phoenix');
  j.challenge('trial','phoenix');j.challenge('cup','eagle');
  for(const mode of ['trial','cup']){
    for(let i=0;i<3;i++){
      j=new Journal(d);assert.equal(j.status,'saved');
      const r=j.data.vault.runs[mode];assert.equal(r.index,i);
      if(mode==='cup')assert.equal(r.bracket.length,8>>i);
      const m=new SoloMatch(r);m.winner=0;j.resolve(r,m);
      const balance=j.data.coins;j.resolve(r,m);assert.equal(j.data.coins,balance);
    }
  }
  j=new Journal(d);assert.ok(j.data.vault.owned.includes('ASHEN_SOVEREIGN_PHOENIX'));
  assert.equal(j.data.vault.cups,1);assert.equal(j.data.vault.counts[29],1);
  const trial=j.challenge('trial','phoenix');
  for(let i=0;i<3;i++){const m=new SoloMatch(trial);m.winner=1;j.resolve(trial,m);}
  assert.equal(trial.part,'out');assert.equal(new Journal(d).data.vault.runs.trial,undefined);
});
