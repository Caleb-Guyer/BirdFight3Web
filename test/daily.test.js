import { drive, daily } from './pilot.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Journal,SAVE_KEY,encounter} from '../src/progress.js';
import {SoloMatch} from '../src/solo-match.js';
import {world} from '../src/specials/world.js';
import {profiles} from '../src/match.js';
import {birds} from '../src/catalog.js';
import {claim,equip,howToGet,byKey,newVault,imageFor} from '../src/rewards.js';
import {localDay,createDaily,dailyPlan,roundSeed} from '../src/daily.js';
import {templates} from '../src/daily-routes.js';

const memory=()=>({value:null,getItem(){return this.value;},setItem(key,v){assert.equal(key,SAVE_KEY);this.value=v;}});
const date='2026-12-23';
const nextDay='2026-12-24';
function finish(j,won=true){
  const r=j.data.daily.run,m=new SoloMatch(r);
  m.ticks=350;m.finish(won,'test');j.resolve(r,m);return m;
}
function clear(j,hero='pigeon',day=date){
  const r=j.startDaily(hero,day);
  for(let i=0;i<5;i++)finish(j);
  return r;
}

// Output from the desktop's seeded buildClassicRun branch using java.util.Random.
// The last field in each fight is the low 32 bits passed to the web simulation.
const vectors=[
  '2026-12-20|pigeon|start|BBB7D2B231B32263|Ghost Crown|Skirmish: Twin Talons;vibrant-jungle;overcharge-brawl;nectar-bloom;[];[hummingbird, shoebill];578958216|Wingmate: Lockstep Clash;forest;turbo-brawl;medic-cache;[turkey];[mockingbird];399573429|Rush: Lone Pack;city;rage-frenzy;crow-carnival;[];[razorbill, eagle, penguin];136320930|Gauntlet: Three-Flock Crush;skycliffs;crow-surge;overcharge-fury;[];[hummingbird, mockingbird, shoebill];2104976847|Finale: Crown Circuit;city;titan-rumble;storm-lifts;[penguin];[razorbill, turkey];1850113012',
  '2026-12-30|shoebill|all|8E6A18D3049FD796|Abyss Gauntlet|Qualifier: First Impact;prison;rage-frenzy;storm-lifts;[];[vulture];397330045|Ambush: Split-Lane Pressure;vibrant-jungle;overcharge-brawl;overcharge-fury;[];[rooster, phoenix];587068480|Lockdown: Control Lanes;stormglass-refinery;turbo-brawl;rage-ritual;[hummingbird];[goose, falcon];1024254551|Breaker: Boss Escort;worldseam;overcharge-brawl;medic-cache;[];[pigeon, penguin];1213960250|Finale: Crown Circuit;signal-spire;crow-surge;titan-cache;[pelican];[titmouse, bat];1533709825',
  '2027-01-28|pterodactyl|all|D3BE7251286F9C90|Solar Orbit|Skirmish: Twin Talons;desert;none;shadow-cache;[];[heisenbird, shoebill];996052347|Wingmate: Lockstep Clash;battlefield;turbo-brawl;nectar-bloom;[pigeon];[hummingbird];235781958|Lockdown: Control Lanes;glasswind-causeway;titan-rumble;overcharge-fury;[raven];[roadrunner, opiumbird];301771089|Gauntlet: Three-Flock Crush;prison;crow-surge;crow-carnival;[];[goose, grinchhawk, mockingbird];1688984380|Finale: Storm Crown;vibrant-jungle;titan-rumble;medic-cache;[];[falcon, pelican, bat];2006631687'
];
test('date, bird ordinal, unlock order, codename, rosters, maps, rules and round seeds match Java',()=>{
  const ids=list=>'['+list.map(f=>f.type).join(', ')+']';
  for(const expected of vectors){
    const [day,hero,pool]=expected.split('|'),j=new Journal(memory());
    if(pool==='all')j.enterCode('FEATHERDEV');
    j.data.vault.birds.reverse();j.data.vault.stages.reverse();
    const r=j.startDaily(hero,day),plan=dailyPlan(r);
    const actual=plan.rounds.map((e,index)=>[e.name,e.stage.slice(5),e.mutator,e.twist,ids(e.allies),ids(e.enemies),roundSeed({...r,index})].join(';'));
    assert.equal([day,hero,pool,plan.seed,plan.name,...actual].join('|'),expected);
    assert.deepEqual(dailyPlan(r),plan);
  }
});
test('uses local dates and turns over at local midnight including the leap day',()=>{
  assert.equal(localDay(new Date(2028,1,28,23,59,59)),'2028-02-28');
  assert.equal(localDay(new Date(2028,1,29,0,0,0)),'2028-02-29');
  assert.equal(localDay(new Date(2028,1,29,24,0,0)),'2028-03-01');
  const v=newVault();
  assert.throws(()=>createDaily(v,'pigeon','2026-02-29'));
  assert.throws(()=>createDaily(v,'bat',date));
  const first=dailyPlan(createDaily(v,'pigeon',date));
  assert.notEqual(first.seed,dailyPlan(createDaily(v,'eagle',date)).seed);
  assert.notEqual(first.seed,dailyPlan(createDaily(v,'pigeon',nextDay)).seed);
  assert.ok(first.rounds.every(e=>!e.stage.startsWith('variant-')));
  assert.equal(new Set(first.rounds.slice(0,4).map(e=>e.stage)).size,4);
  assert.notEqual(first.rounds[3].stage,first.rounds[4].stage);
});
test('all 14 templates, 11 twists, six rule sets, 23 fighters and 21 main stages launch',()=>{
  const j=new Journal(memory());j.enterCode('FEATHERDEV');
  const seen=new Set(),twists=new Set(),rules=new Set(),maps=new Set();
  const original=structuredClone(profiles);
  for(const b of birds)for(let d=1;d<=8;d++){
    const r=createDaily(j.data.vault,b.key,'2027-01-0'+d);
    const plan=dailyPlan(r);
    assert.equal(plan.rounds.length,5);
    for(const [i,e] of plan.rounds.entries()){
      r.index=i;const m=new SoloMatch(r,7);
      seen.add(e.name);twists.add(e.twist);rules.add(e.mutator);maps.add(e.stage);
      assert.equal(m.birds[0].hp,112);assert.equal(m.birds[0].key,b.key);assert.ok(m.daily);
      assert.equal(m.time,e.timerFrames);
      assert.ok(m.items.length>0);assert.ok(m.birds.every(f=>f.stocks===1));
      assert.equal(m.friends.length,e.allies.length);assert.equal(m.foes.length,e.enemies.length);
      for(const [k,f] of e.enemies.entries()){
        const o=m.foes[k];
        assert.deepEqual([o.key,o.hp,o.cpu],[f.type,f.health,Math.max(1,(f.cpuLevel||5)-Number(/boss/i.test(f.title)))]);
        assert.notEqual(o.key,b.key);
        if(f.title.startsWith('Boss: ')){
          const outfit=byKey.get(o.skinKey);assert.equal(outfit.bird,o.key);
          assert.ok(statSync('assets/'+imageFor(outfit,o.key,'skins')).size>0);
        }
      }
      if(e.name==='Finale: Storm Crown')assert.deepEqual(m.foes.map(o=>o.cpu),[4,1,1]);
      if(e.mutator==='titan-rumble')assert.ok(m.birds.every(b=>b.size===1.35));
      if(e.mutator==='overcharge-brawl')assert.equal(m.birds[0].profile.rate,b.rate*2);
      if(e.twist==='crow-carnival')assert.equal(m.crows.length,6);
      m.step();assert.ok(m.birds.every(b=>Number.isFinite(b.percent)));
    }
  }
  assert.equal(seen.size,templates.length);
  assert.deepEqual([templates.length,twists.size,rules.size,maps.size],[14,11,6,21]);
  assert.deepEqual(profiles,original);
});
test('Simulated controls beat a full daily through reloads, pays each win and awards the bonus just once',()=>{
  const disk=memory();let j=new Journal(disk);j.startDaily('pigeon',date);
  const payouts=[];
  for(let i=0;i<5;i++){
    j=new Journal(disk);
    const r=j.data.daily.run,m=new SoloMatch(r),player=m.birds[0];player.cpu=9;
    for(let frame=0;frame<16000&&m.winner===null;frame++)m.step(player.stocks?drive(m,player,frame,daily):0);
    assert.equal(m.winner,0);j.resolve(r,m);payouts.push(m.coinsWon);
    const saved=disk.value;j.resolve(r,m);assert.equal(disk.value,saved);
    assert.equal(j.data.daily.days[date].best,i+1);
  }
  assert.deepEqual(payouts,[120,130,140,140,320]);
  assert.equal(j.data.coins,850);assert.equal(j.data.daily.run,null);
  j=new Journal(disk);
  assert.deepEqual(j.data.daily.days[date],{best:5,bestBird:'pigeon',bonusBird:'pigeon'});
  assert.equal(j.data.vault.counts[35],1);assert.equal(j.data.vault.counts[24],0);
  assert.equal(j.data.vault.counts[19],0);assert.deepEqual(j.data.classic.records,{});
  assert.equal(clear(j,'mockingbird').payout,0);assert.equal(j.data.coins,1530);
  assert.equal(j.data.daily.days[date].bestBird,'pigeon');
  assert.equal(clear(j,'eagle',nextDay).payout,180);
  assert.equal(j.data.daily.days[nextDay].bonusBird,'eagle');
  assert.equal(clear(j,'eagle',date).payout,0);
  assert.deepEqual(j.trade(claim,35),[{skin:'MINT_PENGUIN'}]);
  assert.equal(new Journal(disk).trade(claim,35),null);
});
test('retries repeat the same round with one life spent and a third loss preserves the daily best',()=>{
  const disk=memory();let j=new Journal(disk);j.startDaily('eagle',date);
  finish(j);finish(j);
  const before=j.data.coins,original=encounter(j.data.daily.run),seeds=[];
  for(let i=1;i<=3;i++){
    j=new Journal(disk);const r=j.data.daily.run;
    assert.deepEqual(encounter(r),original);assert.equal(r.index,2);assert.equal(r.deaths,i-1);
    const m=finish(j,false);seeds.push(m.seed);
    assert.equal(j.data.coins,before);assert.equal(r.part,i<3?'fight':'out');
  }
  assert.equal(new Set(seeds).size,1);assert.equal(new Journal(disk).data.daily.run,null);
  j.startDaily('pigeon',date);finish(j);
  assert.deepEqual(j.data.daily.days[date],{best:2,bestBird:'eagle',bonusBird:null});
  finish(j);finish(j);assert.equal(j.data.daily.days[date].bestBird,'pigeon');
  assert.equal(j.data.daily.days[date].best,3);
});
test('the saved outfit and unlock pools stay fixed when the wardrobe and collection change',()=>{
  const disk=memory(),j=new Journal(disk);
  j.trade(equip,0,'eagle','SKY_KING_EAGLE');
  const r=j.startDaily('eagle',date),first=dailyPlan(r);
  j.trade(equip,0,'eagle',null);j.enterCode('FEATHERDEV');
  const loaded=new Journal(disk).data.daily.run;
  assert.deepEqual(dailyPlan(loaded),first);
  assert.equal(new SoloMatch(loaded).birds[0].skinKey,'SKY_KING_EAGLE');
  assert.notDeepEqual(dailyPlan(j.startDaily('eagle',date)).rounds,first.rounds);
});
test('team wins count after P1 falls, and a time limit brings on the crow swarm',()=>{
  const j=new Journal(memory()),r=j.startDaily('pigeon',date);
  finish(j);finish(j);
  const m=new SoloMatch(r);m.time=1;m.step();
  assert.ok(m.overtime);assert.equal(m.freeze,30);
  while(m.arena.stage.suddenFrames<111&&m.winner===null)m.step();
  assert.equal(world(m).crowMinions.filter(c=>!c.owner).length,2);
  m.birds[0].percent=200;m.step();assert.equal(m.winner,null);
  for(const b of m.foes)b.percent=b.hp;
  m.freeze=0;m.step();assert.equal(m.winner,0);
  j.resolve(r,m);assert.equal(r.index,3);assert.equal(m.coinsWon,140);
});
test('older 35-goal profiles keep Route Pioneer and can claim Daily Dynasty separately as duplicate coins',()=>{
  const disk=memory(),j=new Journal(disk);
  j.startFlock('eagle',12);j.data.coins=610;
  j.data.vault.counts[24]=5;j.trade(claim,24);
  const old=structuredClone(j.data);delete old.daily;old.vault.counts.pop();
  disk.value=JSON.stringify(old);
  const loaded=new Journal(disk);
  assert.equal(loaded.status,'saved');assert.equal(disk.value,JSON.stringify(old));
  assert.equal(loaded.data.vault.counts[35],0);
  assert.deepEqual(loaded.data.vault.claimed,[24]);assert.equal(loaded.data.coins,610);
  assert.deepEqual(loaded.data.flock,old.flock);
  clear(loaded);assert.deepEqual(loaded.trade(claim,35),[{coins:300}]);
  assert.deepEqual(new Journal(disk).data.vault.claimed,[24,35]);
  assert.match(howToGet(byKey.get('MINT_PENGUIN')),/Route Pioneer or Daily Dynasty/);
});
test('bad daily data and stale tabs cannot replace a claim, wallet or unrelated save',()=>{
  const disk=memory(),j=new Journal(disk);
  j.start('classic',0,'pigeon');clear(j);j.startDaily('penguin',date);
  const saved=structuredClone(j.data);
  for(const bad of [{hero:'bat'},{day:'invalid'},{part:'done'},{index:5},{deaths:3},{skin:'SKY_KING_EAGLE'},
      {birds:[]},{stages:['variant-crown-duel']},{stages:['main-city','main-city']}]){
    const copy=structuredClone(saved);
    Object.assign(copy.daily.run,bad);copy.daily.days[date].best=-5;
    disk.value=JSON.stringify(copy);const current=new Journal(disk);
    assert.equal(current.status,'saved');assert.equal(current.data.daily.run,null);
    assert.equal(current.data.coins,saved.coins);assert.deepEqual(current.data.classic,saved.classic);
    assert.equal(current.data.daily.days[date].bonusBird,'pigeon');
  }
  disk.value=JSON.stringify(saved);
  const tabA=new Journal(disk),tabB=new Journal(disk);
  finish(tabA);const newer=disk.value;clear(tabB,'pigeon',nextDay);
  assert.equal(tabB.status,'conflict');assert.equal(disk.value,newer);assert.equal(tabB.trade(claim,35),null);
  const broken=new Journal({getItem:()=>null,setItem(){throw Error('Quota exceeded');}});
  clear(broken);assert.equal(broken.status,'unavailable');assert.equal(broken.trade(claim,35),null);
});
