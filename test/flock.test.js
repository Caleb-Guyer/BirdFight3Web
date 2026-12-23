import { drive, ash, rush, carrion } from './pilot.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Journal,SAVE_KEY,encounter} from '../src/progress.js';
import {birds} from '../src/catalog.js';
import {newVault,equip,byKey,imageFor} from '../src/rewards.js';
import {SoloMatch} from '../src/solo-match.js';
import {meter,profiles} from '../src/match.js';
import {createFlock,choices,chooseRoute,flockEncounter,offeredPerks,choosePerk,finishBattle,medal,boosts,restoreFlock} from '../src/flock.js';

const memory=()=>{
  const entries=new Map();
  return {getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
};
const run=seed=>createFlock(newVault(),'pigeon',seed);
function draft(r){
  while(r.part==='reward')assert.ok(choosePerk(r,offeredPerks(r)[0]));
}
function summit(seed,route='elite'){
  const r=run(seed);
  for(let i=0;i<7;i++){
    assert.ok(chooseRoute(r,route));finishBattle(r,true,112,2700);draft(r);
  }
  assert.deepEqual(choices(r),['boss']);assert.ok(chooseRoute(r,'boss'));return r;
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b);

// Values from the Java FlockRunState. Pick the first card in every elite draft.
test('desktop seeds match both previews, all fourteen perk shuffles and the guardian through reloads',()=>{
  const cases=[
    ['0','bat/forest','pigeon/battlefield',4,'450 312 435 253 032 145 134 210 321 052 054 514 254 135'],
    ['2','bat/city','pigeon/forest',1,'012 013 405 513 421 105 135 132 042 542 452 532 32 23'],
    ['-7','turkey/skycliffs','roadrunner/forest',4,'143 542 352 104 350 205 214 534 301 052 145 054 240 450'],
    ['-8420173532860954210','pelican/battlefield','eagle/forest',2,'412 450 054 013 324 051 215 532 345 541 145 534 143 314'],
    ['9223372036854775807','turkey/forest','roadrunner/battlefield',4,'514 321 201 421 104 453 124 453 523 350 152 350 025 520']
  ];
  for(const [seed,safe,elite,boss,sequence] of cases){
    const disk=memory();
    let j=new Journal(disk),r=j.startFlock('pigeon',seed);
    function reload(){
      const previous=r;
      j=new Journal(disk);r=j.data.flock.run;
      assert.deepEqual(r,previous);assert.equal(j.status,'saved');
    }
    for(const [key,expected] of [['safe',safe],['elite',elite]]){
      const e=flockEncounter(r,key);
      assert.equal(e.enemies[0].type+'/'+e.stage.slice(5),expected);
      assert.deepEqual(flockEncounter(r,key),e);
    }
    const offers=[];
    for(let i=0;i<8;i++){
      const route=i===7?'boss':'elite',preview=flockEncounter(r,route);
      assert.ok(j.pickFlock(route));reload();
      assert.deepEqual(encounter(r),preview);
      const m=new SoloMatch(r,12345);
      if(i===7)assert.equal(m.rushIndex,boss);
      m.birds[0].percent=47.5;m.ticks=1733;m.finish(true,'win');
      j.resolve(r,m);const first=disk.getItem(SAVE_KEY);
      j.resolve(r,m);assert.equal(disk.getItem(SAVE_KEY),first);reload();
      while(r.part==='reward'){
        const pool=offeredPerks(r);
        offers.push(pool.join(''));assert.ok(pool.every(id=>r.ranks[id]<3));
        assert.equal(j.pickFlock(6),false);assert.ok(j.pickFlock(pool[0]));reload();
      }
    }
    assert.equal(sequence,offers.join(' '));assert.equal(r.score,2421);assert.equal(r.ticks,8*1733);
    assert.equal(r.health,64.5);assert.equal(medal(r),3);assert.equal(j.data.flock.best,2421);
    assert.equal(j.data.flock.medals.pigeon,3);
  }
});

test('route restrictions, time bonuses, healing, two rests and two-pick drafts are enforced',()=>{
  const r=run(0);
  assert.deepEqual(choices(r),['safe','elite']);
  assert.equal(chooseRoute(r,'rest'),false);assert.equal(chooseRoute(r,'boss'),false);
  assert.ok(chooseRoute(r,'elite'));assert.deepEqual(choices(r),[]);
  finishBattle(r,true,30,1859);
  assert.deepEqual([r.score,r.health,r.picksRemaining],[280,36,2]);
  assert.ok(choosePerk(r,5));assert.equal(r.health,36);
  assert.equal(chooseRoute(r,'safe'),false);assert.equal(finishBattle(r,true,112,0),false);
  draft(r);assert.ok(chooseRoute(r,'safe'));finishBattle(r,true,20,4700);
  assert.equal(r.health,34);assert.equal(r.score,380);
  draft(r);const ranks=r.ranks.slice();
  assert.ok(chooseRoute(r,'rest'));assert.equal(r.health,79);
  assert.ok(chooseRoute(r,'rest'));assert.equal(r.health,112);
  assert.deepEqual(r.ranks,ranks);assert.equal(r.index,4);assert.equal(r.score,380);
  assert.equal(chooseRoute(r,'rest'),false);
  while(r.index<7){chooseRoute(r,'safe');finishBattle(r,true,160,-100);draft(r);}
  assert.deepEqual(choices(r),['boss']);assert.equal(r.score,860);assert.equal(r.ticks,6559);
  chooseRoute(r,'boss');finishBattle(r,true,41.7,18000);
  assert.deepEqual([r.part,r.score,r.health,r.ticks],['won',1252,41.7,20959]);
  assert.equal(medal(r),2);assert.deepEqual(offeredPerks(r),[]);
});

test('all unlocked fighters use one life and the authored opponent, arena, scaling and recovery cache',()=>{
  const j=new Journal(memory());
  assert.throws(()=>j.startFlock('bat',3),/Locked/);
  assert.equal(j.enterCode('FEATHERDEV'),'enabled');
  const foes=new Set(),arenas=new Set();
  for(const [i,{key}] of birds.entries()){
    const r=j.startFlock(key,BigInt(i+1)*78463498435673n);
    assert.equal(j.startFlock(key,18),null);
    for(let k=0;k<7;k++){
      for(const route of choices(r).slice(0,2)){
        const e=flockEncounter(r,route),f=e.enemies[0],elite=route==='elite';
        const copy=structuredClone(r);chooseRoute(copy,route);
        const m=new SoloMatch(copy),b=m.birds[0],o=m.foes[0];
        foes.add(o.key);arenas.add(m.arena.key);
        assert.deepEqual([b.key,b.hp,b.stocks,m.time,m.waves.length,m.friends.length],[key,112,1,7200,1,0]);
        assert.deepEqual([o.key,o.hp,o.cpu],[f.type,elite?115+10*k:80+6*k,elite?6+Math.floor(k/4):4+Math.floor(k/3)]);
        near(o.profile.speed,profiles[o.key].speed*(elite?1.06:.96));
        near(o.profile.dealt,profiles[o.key].dealt*((elite?.98:.75)+.03*k));
        assert.deepEqual(m.items.map(i=>i.kind),['heal','speed','heal']);
        m.step();assert.equal(m.remaining,r.health);
      }
      chooseRoute(r,'safe');finishBattle(r,true,57,1200);draft(r);
    }
    j.abandonFlock();
  }
  assert.equal(foes.size,8);assert.equal(arenas.size,4);
  assert.equal(j.data.flock.best,0);assert.deepEqual(j.data.flock.medals,{});
});
test('perks change real hits, hazard damage, movement, cooldowns and meter without touching other modes',()=>{
  const base=structuredClone(profiles.pigeon),r=run(2);
  chooseRoute(r,'safe');r.ranks=[3,3,3,3,3,3];
  const m=new SoloMatch(r),[b,o]=m.birds,mods=boosts(r.ranks);
  near(b.profile.speed,base.speed*1.04*1.24);near(b.profile.taken,base.taken/1.45);
  b.cooldown.special=100;m.step();near(b.cooldown.special,100-base.rate*1.45);
  b.ult=0;meter(b,10);near(b.ult,10*base.ult*1.6);
  m.hit(b,o,20,1,0,'attack');assert.equal(o.percent,Math.round(20*base.dealt*1.05*1.36*o.profile.taken));
  m.hit(o,b,30,1,0,'attack');assert.equal(b.percent,Math.round(30*o.profile.dealt*base.taken/1.45));
  const before=b.percent;m.arena.hurt(m,b,9,-12);near(b.percent-before,9*mods.taken);
  assert.deepEqual(profiles.pigeon,base);
  const classic=new SoloMatch({mode:'classic',index:0,hero:r.hero,part:'fight',intensity:5,level:'normal'});
  assert.equal(classic.birds[0].profile.rate,base.rate);assert.equal(classic.birds[0].flockGuard,undefined);
});
test('a timeout, death or ring-out ends the run even with a living ally and never awards a medal',()=>{
  for(const reason of ['timeout','death','fall']){
    const disk=memory(),j=new Journal(disk),r=summit(8);
    j.data.flock.run=r;j.save();
    const m=new SoloMatch(r),b=m.birds[0];
    assert.equal(m.friends[0].key,'bat');
    if(reason==='timeout'){m.time=1;b.percent=67;}
    if(reason==='death')b.percent=112;
    if(reason==='fall'){b.y=10000;b.floor=null;}
    m.step();assert.equal(m.winner,1);assert.equal(m.friends[0].stocks,1);
    j.resolve(r,m);assert.equal(r.part,'lost');assert.equal(r.health,reason==='timeout'?45:0);
    assert.equal(medal(r),0);assert.equal(j.data.flock.best,0);
    assert.deepEqual(new Journal(disk).data.flock.run,r);
  }
  const r=run(4);chooseRoute(r,'elite');finishBattle(r,true,NaN,900);
  assert.equal(r.part,'lost');assert.equal(r.health,0);
});

test('full seeded runs survive reloads and beat all three guardians with in-memory controls',()=>{
  for(const [seed,title,score,style] of [[8,'Titan Pelican',1593,rush],[15,'Ashen Phoenix',1603,ash],[23,'Carrion Regent',1619,carrion]]){
    const disk=memory();let j=new Journal(disk);j.startFlock('pigeon',seed);
    const prev=structuredClone(j.data);
    for(const route of ['elite','safe','safe','rest','safe','elite','safe','boss']){
      assert.ok(j.pickFlock(route));if(route==='rest')continue;
      j=new Journal(disk);const r=j.data.flock.run;
      function play(seed){
        const m=new SoloMatch(r,seed),b=m.birds[0];b.cpu=9;
        if(route==='boss'){
          assert.equal(m.foes[0].title,title);assert.equal(m.rush,false);
          assert.ok(statSync('assets/thumbs/'+m.e.stage+'.png').size>0);
          for(const enemy of [...m.foes,...m.friends]){
            const file=imageFor(byKey.get(enemy.skinKey),enemy.key,'heroes');
            assert.ok(statSync('assets/'+file).size>0);
          }
        }
        for(let frame=0;frame<10000&&m.winner===null;frame++)m.step(drive(m,b,frame,style));
        assert.equal(m.winner,0);
        if(route==='boss'&&title==='Ashen Phoenix')assert.ok(m.foes[0].reborn);
        return m;
      }
      const a=play(15),b=play(999);
      assert.deepEqual([a.ticks,a.seed,a.remaining,a.stats],[b.ticks,b.seed,b.remaining,b.stats]);
      j.flush(a);j.resolve(r,a);while(r.part==='reward')j.pickFlock(offeredPerks(r)[0]);
    }
    const {flock,...after}=new Journal(disk).data;delete prev.flock;
    assert.deepEqual(after,prev);assert.equal(flock.best,score);assert.equal(flock.medals.pigeon,3);
    assert.equal(flock.run.part,'won');
  }
});
test('Bronze, Silver and Gold are per bird, improve only on clears and survive abandonment',()=>{
  const disk=memory(),j=new Journal(disk);
  for(const [hero,score,expected] of [['eagle',1099,1],['pigeon',1100,2],['eagle',1549,2],['pigeon',1550,3],['pigeon',1099,3]]){
    const r=summit(42,'safe');r.hero=hero;r.score=score-350-32;
    j.data.flock.run=r;
    const m=new SoloMatch(r);m.birds[0].percent=80;m.ticks=3900;m.finish(true,'win');
    j.resolve(r,m);assert.equal(j.data.flock.medals[hero],expected);
  }
  const r=j.startFlock('pigeon',2);j.pickFlock('elite');finishBattle(r,true,65,40);
  j.pickFlock(offeredPerks(r)[0]);assert.ok(j.abandonFlock());assert.equal(j.abandonFlock(),false);
  const saved=new Journal(disk).data.flock;
  assert.equal(saved.run.part,'lost');assert.equal(saved.best,1550);
  assert.deepEqual(saved.medals,{pigeon:3,eagle:2});
});
test('equipment is captured at run start and survives changing wardrobe, developer activation and reloads',()=>{
  const disk=memory(),j=new Journal(disk);
  j.trade(equip,0,'eagle','SKY_KING_EAGLE');
  const r=j.startFlock('eagle',-9223372036854775808n);
  j.pickFlock('safe');j.trade(equip,0,'eagle',null);
  assert.equal(j.enterCode('FEATHERDEV'),'enabled');
  let resumed=new Journal(disk);
  assert.deepEqual(resumed.data.flock.run,r);
  assert.equal(new SoloMatch(resumed.data.flock.run).birds[0].skinKey,'SKY_KING_EAGLE');
  resumed.abandonFlock();resumed.startFlock('eagle',3);resumed.pickFlock('elite');
  resumed.trade(equip,0,'eagle','SKY_KING_EAGLE');
  assert.equal(new SoloMatch(new Journal(disk).data.flock.run).birds[0].skinKey,null);
});
test('old profiles migrate without writes and malformed checkpoints leave other progress intact',()=>{
  const disk=memory(),j=new Journal(disk);j.data.coins=177;
  j.start('classic',0,'pigeon');const old=structuredClone(j.data);delete old.flock;
  disk.setItem(SAVE_KEY,JSON.stringify(old));const migrated=new Journal(disk);
  assert.equal(disk.getItem(SAVE_KEY),JSON.stringify(old));assert.equal(migrated.data.flock.run,null);
  migrated.data.flock.best=1190;migrated.data.flock.medals={pigeon:2,eagle:19};
  const r=migrated.startFlock('eagle',3);migrated.pickFlock('safe');
  for(const bad of [{seed:'1.5'},{seed:'9223372036854775808'},{skin:'CITY_PIGEON'},{hero:'bat'},
      {part:'reward'},{part:'won'},{health:113},{path:['rest']},{path:['boss']},{ranks:[9]},{rests:3},
      {path:['safe','safe']},{score:-1},{ticks:1e10},{ranks:[1,0,0,0,0,0]},{picksRemaining:1}]){
    const d=structuredClone(migrated.data);d.flock.run={...r,...bad};disk.setItem(SAVE_KEY,JSON.stringify(d));
    const loaded=new Journal(disk);
    assert.equal(loaded.status,'saved');assert.deepEqual(loaded.data.classic,old.classic);assert.equal(loaded.data.coins,177);
    assert.deepEqual(loaded.data.flock,{version:1,run:null,best:1190,medals:{pigeon:2}});
  }
  const won=summit(8);finishBattle(won,true,75,2600);
  assert.equal(restoreFlock({version:1,run:won},newVault()).medals.pigeon,3);
});
test('stale tabs, invalid saves and disabled storage never overwrite the previous run',()=>{
  const disk=memory(),a=new Journal(disk),b=new Journal(disk);
  a.startFlock('eagle',15);a.pickFlock('safe');const before=disk.getItem(SAVE_KEY);
  b.startFlock('pigeon',8);assert.equal(b.status,'conflict');assert.equal(disk.getItem(SAVE_KEY),before);
  disk.setItem(SAVE_KEY,'{oops');
  const bad=new Journal(disk);bad.startFlock('eagle',2);
  assert.equal(bad.status,'invalid');assert.equal(disk.getItem(SAVE_KEY),'{oops');
  const temp=new Journal({getItem:()=>null,setItem:()=>{throw Error('Full');}});
  temp.startFlock('eagle');temp.pickFlock('elite');
  assert.equal(temp.status,'unavailable');assert.equal(temp.data.flock.run.part,'fight');
});
