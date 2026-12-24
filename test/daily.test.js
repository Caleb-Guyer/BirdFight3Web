import { drive, daily } from './pilot.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Journal,SAVE_KEY,encounter} from '../src/progress.js';
import {SoloMatch} from '../src/solo-match.js';
import {world} from '../src/specials/world.js';
import {profiles} from '../src/match.js';
import {normal} from '../src/combat.js';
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
// Compare the low 32 bits here and the full signed Java longs below.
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
    const actual=plan.rounds.map((e,index)=>[e.name,e.stage.slice(5),e.mutator,e.twist,ids(e.allies),ids(e.enemies),Number(BigInt.asUintN(32,roundSeed({...r,index})))].join(';'));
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
      assert.deepEqual(m.birds.slice(1).map(f=>f.key),[...e.allies,...e.enemies].map(f=>f.type));
      assert.ok(m.birds.every(f=>f.healLimit===100));
      const blocked=['roadrunner','penguin','shoebill','titmouse'].includes(r.hero);
      assert.ok(m.foes.every(f=>f.noUlt===blocked));
      assert.ok(m.items.length>0);assert.ok(m.birds.every(f=>f.stocks===1));
      assert.equal(m.friends.length,e.allies.length);assert.equal(m.foes.length,e.enemies.length);
      for(const [k,f] of e.enemies.entries()){
        const o=m.foes[k];
        assert.deepEqual([o.key,o.hp,o.cpu],[f.type,f.health*(f.title.startsWith('Boss:')?.94:1),Math.max(1,(f.cpuLevel||5)-Number(/boss/i.test(f.title)))]);
        assert.notEqual(o.key,b.key);
        if(f.title.startsWith('Boss: ')){
          const outfit=byKey.get(o.skinKey);assert.equal(outfit.bird,o.key);
          assert.ok(statSync('assets/'+imageFor(outfit,o.key,'skins')).size>0);
        }
      }
      if(e.name==='Finale: Storm Crown')assert.deepEqual(m.foes.map(o=>o.cpu),[4,1,1]);
      if(e.mutator==='titan-rumble')assert.ok(m.birds.every(b=>b.size===1.35));
      if(e.mutator==='overcharge-brawl')assert.equal(m.birds[0].profile.rate,b.rate);
      if(e.twist==='crow-carnival')assert.equal(world(m).crowMinions.length,6);
      m.step();assert.ok(m.birds.every(b=>Number.isFinite(b.percent)));
    }
  }
  assert.equal(seen.size,templates.length);
  assert.deepEqual([templates.length,twists.size,rules.size,maps.size],[14,11,6,21]);
  assert.deepEqual(profiles,original);
});
const near=(value,expected)=>assert.ok(Math.abs(value-expected)<1e-7,value+' differs from '+expected);
const opening=(r,index=0)=>{
  const m=new SoloMatch({...r,index});
  m.cpu=()=>0;
  return m;
};
const pickups=m=>m.items.map(it=>[it.x+3000,it.y+m.arena.origin,it.kind]);

test('desktop round seeds drive independent arena and combat streams, including retries',()=>{
  const r=createDaily(newVault(),'pigeon',date),m=opening(r),a=m.arena;
  assert.equal(roundSeed(r),580129086566022729n);
  assert.equal(m.random(),.7283712635305278);
  assert.deepEqual([m.introFrames,a.stage.simTick,m.time],[179,179,5280]);
  assert.ok(!a.boost);
  assert.deepEqual(m.birds.map(b=>[b.x+3000,b.y+a.origin,b.facing,b.hp,b.size]),
    [[2174.4,2400,1,112,1.35],[3825.6,2400,1,132,1.35]]);
  near(m.birds[0].profile.dealt/profiles.pigeon.dealt,1.47);
  near(m.foes[0].profile.dealt/profiles.razorbill.dealt,1.568);
  const [x,y,w]=a.data.surfaces[27];
  near(x,518.1540049788942);near(y,1650.0967708239698);near(w,208.21634538865874);
  near(a.nectar[0].x+3000,x+w/2);near(a.nectar[0].y+a.origin,y-36);
  assert.deepEqual(pickups(m),[[2000,1580,'Titan'],[3000,1420,'Overcharge'],[4000,1580,'Titan']]);
  m.step();assert.deepEqual([a.stage.simTick,m.time],[180,5279]);
  const next=opening(createDaily(newVault(),'pigeon','2026-12-20'));
  assert.notDeepEqual(next.arena.data.surfaces[27],a.data.surfaces[27]);
  assert.deepEqual(opening({...r,deaths:1}).arena.data.surfaces,a.data.surfaces);
});

test('Crown Circuit fields the ally first and applies Turbo on top of boss difficulty',()=>{
  const m=opening(createDaily(newVault(),'pigeon',date),4);
  assert.equal(m.time,6600);assert.equal(m.arena.vents.length,9);
  assert.deepEqual(m.birds.map(b=>[b.key,b.side,b.cpu,Math.round(b.hp*10)]),[
    ['pigeon',0,undefined,1120],['razorbill',0,5,1120],['turkey',1,4,1974],['eagle',1,4,1645]
  ]);
  const t=m.foes[0];
  near(t.profile.dealt/profiles.turkey.dealt,1.40844);
  near(t.profile.speed/profiles.turkey.speed,1.185408);
  assert.ok(m.birds.every(b=>b.healLimit===100&&b.facing===1));
});

test('split piers, prison bounds, the narrow Crown and island caches use desktop coordinates',()=>{
  const j=new Journal(memory());j.enterCode('FEATHERDEV');
  const at=(hero,i)=>opening(createDaily(j.data.vault,hero,'2027-01-01'),i);
  const dock=at('eagle',0);
  assert.deepEqual(dock.birds.map(b=>[b.x+3000,b.y+dock.arena.origin]),[[1640,2260],[4000,2180]]);
  const prison=at('penguin',4);
  assert.deepEqual(prison.birds.map(b=>Math.round(b.x+3000)),[400,2133,3867,5600]);
  assert.deepEqual(prison.foes.map(b=>[b.hp,b.cpu,b.noUlt]),[[188,4,true],[80,1,true],[72,1,true]]);
  const crown=at('rooster',3);
  near(crown.birds[0].x+3000,2346.8);near(crown.foes.at(-1).x+3000,3653.2);
  assert.ok(world(crown).chickMinions.length>0);
  assert.deepEqual(pickups(at('titmouse',1)),[[2000,1580,'Titan'],[3000,1420,'Overcharge'],[4000,1580,'Titan']]);
  const seam=at('pigeon',2);
  near(seam.birds[0].x+3000,1086.4);near(seam.birds.at(-1).x+3000,4913.6);
  near(at('turkey',4).arena.data.surfaces.at(-1)[0],5493.393457217215);
});

test('Crow Carnival attackers can hit a bird and Crow Surge sends pairs on tick 361',()=>{
  const r=createDaily(newVault(),'pigeon',date),m=opening(r,3),w=world(m);
  assert.equal(roundSeed({...r,index:3}),-3486798744625158130n);
  near(m.arena.data.surfaces.at(-1)[0],1728.3742298329119);
  assert.equal(w.crowMinions.length,6);
  const c=w.crowMinions[0];
  near(c.x,1128.4166837573018);near(c.y,647.2360727539032);
  near(c.vx,-1.9808594790201899);near(c.vy,.373894351798973);
  assert.equal(m.random(),.5208499741826729);
  Object.assign(c,{x:m.birds[0].x+3000,y:m.arena.origin-40});m.step();
  assert.ok(m.birds[0].percent>0);assert.equal(w.crowMinions.length,5);
  const retry=opening(r,3),crows=world(retry).crowMinions;
  retry.ticks=180;retry.step();assert.equal(crows.length,6);
  retry.step();assert.equal(retry.arena.stage.simTick,361);
  assert.equal(retry.shocks.length,0);
  assert.deepEqual(crows.slice(6).map(c=>c.prevX),[-120,6120,-120,6120,-120,6120]);
  assert.ok(crows.slice(6).every(c=>!c.owner&&c.age===1&&c.target&&Math.sign(c.vx)===-Math.sign(c.prevX)));
});

test('Overcharge shortens normals, resets specials once, and regular supplies are contested',()=>{
  const m=opening(createDaily(newVault(),'pigeon','2026-12-20')),b=m.birds[0],p=world(m).players[0];
  p.specialCooldown=80;m.ticks=300;m.random=()=>0;m.randomIndex=()=>0;
  m.step();assert.equal(m.arena.stage.simTick,480);assert.equal(p.specialCooldown,79);
  assert.deepEqual(pickups(m).at(-1),[300,415,'Vine']);
  assert.equal(b.buffs.power,1.35);assert.equal(b.buffs.Overcharge,14400);
  m.items=[{kind:'Overcharge',x:b.x,y:b.y-40}];m.step();assert.equal(p.specialCooldown,0);
  normal(m,b,'SIDE_TILT');assert.equal(b.cooldown.attack,12);
  const ordinary=opening(createDaily(newVault(),'pigeon',date)),o=ordinary.foes[0];
  normal(ordinary,ordinary.birds[0],'SIDE_TILT');assert.equal(ordinary.birds[0].cooldown.attack,19);
  for(const [before,after] of [[0,0],[37,32],[95,55]]){
    o.percent=before;ordinary.items=[{kind:'Health',x:o.x,y:o.y-40}];ordinary.step();
    assert.equal(ordinary.items.length,0);assert.equal(o.percent,after);
  }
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
test('forfeiting spends one life and stale results cannot alter a replacement or a retry',()=>{
  const disk=memory();let j=new Journal(disk);
  const old=j.startDaily('pigeon',date),stale=new SoloMatch(old);
  const current=j.startDaily('pigeon',date);
  assert.equal(j.forfeitDaily(current,stale),false);
  stale.finish(true,'test');j.resolve(old,stale);j.resolve(current,stale);
  assert.equal(j.data.coins,0);assert.equal(current.index,0);
  finish(j);
  for(let loss=1;loss<=3;loss++){
    j=new Journal(disk);
    const r=j.data.daily.run,attempt=new SoloMatch(r),duplicate=new SoloMatch(r);
    attempt.ticks=80;j.resolve(r,attempt);assert.equal(r.deaths,loss-1);
    assert.ok(j.forfeitDaily(r,attempt));assert.equal(j.forfeitDaily(r,attempt),false);
    duplicate.finish(true,'test');j.resolve(r,duplicate);
    assert.equal(r.deaths,loss);assert.equal(r.elapsed,350+loss*80);
    assert.equal(r.part,loss<3?'fight':'out');assert.equal(j.data.coins,120);
  }
  const saved=new Journal(disk).data.daily;
  assert.equal(saved.run,null);assert.deepEqual(saved.days[date],{best:1,bestBird:'pigeon',bonusBird:null});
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
