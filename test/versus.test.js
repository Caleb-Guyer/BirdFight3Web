import {test} from 'node:test';
import assert from 'node:assert/strict';
import {birds,stages} from '../src/catalog.js';
import {Journal} from '../src/progress.js';
import {buy,packs,available,claim,skins} from '../src/rewards.js';
import {presets,rulesFor,validRules,eligible,fighterSlot,prepareRun,bout,standings,seedOrder,mutators,seriesScore,championName} from '../src/battles.js';
import {VersusMatch} from '../src/versus-match.js';
import {MatchStats} from '../src/diagnostics.js';
import {world} from '../src/specials/world.js';
import {HZ,LEFT,RIGHT,UP,SPECIAL,meter} from '../src/match.js';

const disk=()=>({raw:null,getItem(){return this.raw;},setItem(k,v){this.raw=v;}});
const keys=['eagle','penguin','turkey','pigeon','hummingbird','shoebill','razorbill','mockingbird'];
const everyone={birds:birds.map(b=>b.key),stages:stages.map(s=>s.key),owned:[]};
function config(mode='battle',n=2,rules=presets[0],cpu=0){
  const squad=mode==='squad';
  const slots=Array.from({length:n},(_,i)=>fighterSlot(keys[i]||'',cpu,squad?Number(i>=n/2):i%2));
  return {mode,slots,stage:'main-forest',teams:false,format:'elimination',rules};
}
const play=(c,seed=404)=>new VersusMatch(prepareRun(c,everyone,seed));
function win(j,run,id=0,props={}){
  const m=new VersusMatch(run);
  Object.assign(m.birds[id],props);
  for(const b of m.birds)if(b.side!==m.birds[id].side){b.stocks=1;b.y=m.arena.bottom+1200;b.floor=null;}
  m.step();
  assert.equal(m.winner,id);
  j.versus(m);
  return m;
}
test('desktop presets and limits, selected custom slot and the existing wallet survive migration',()=>{
  assert.deepEqual(presets.map(r=>[r.stocks,r.seconds,r.items,r.interval,r.hazards,r.launch,r.damage,r.wins,r.cpu,r.pool,r.mutators,r.hp]),[
    [3,150,true,8,true,100,100,1,5,'all',false,0],
    [3,120,false,8,false,100,100,3,7,'main',false,0],
    [3,150,true,4,true,110,110,1,6,'all',true,0],
    [1,150,true,8,true,100,100,1,5,'all',false,150],
    [2,120,true,8,true,200,150,1,5,'all',false,0]
  ]);
  const d=disk(),j=new Journal(d);
  j.data.coins=255;delete j.data.versus;j.save();
  const other=new Journal(d),v=other.data.versus;
  assert.equal(other.status,'saved');assert.equal(v.slots.length,3);
  v.selected=7;
  const r={...presets[2],name:'One more round',stocks:5,seconds:600,interval:20,hp:500,friendlyFire:true,
    ultimates:false,damage:50,launch:200,wins:5,cpu:9,pool:'variants',excluded:['variant-crown-duel']};
  assert.ok(validRules(r));v.slots[2]=r;other.save();
  const after=new Journal(d);
  assert.deepEqual(rulesFor(after.data.versus),r);
  assert.equal(after.data.coins,255);
  for(const change of [{hp:555},{seconds:45},{interval:21},{cpu:0},{wins:6},{stocks:0},{damage:51},{launch:201},
    {pool:'unused'},{mutators:1},{excluded:['bad-map']},{name:'a'.repeat(25)}])assert.equal(validRules({...r,...change}),false);
});
test('random stage filtering, direct picks, locks and invalid outfits',()=>{
  const j=new Journal(disk()),v=j.data.vault;
  const r={...presets[0],pool:'variants',excluded:['variant-crown-duel']};
  assert.deepEqual(eligible(v,r).map(s=>s.key),['variant-parliament-rooftops']);
  const c=config('battle',2,r);
  c.stage='';assert.equal(bout(j.createBattle(c)).stage,'variant-parliament-rooftops');
  r.excluded.push('variant-parliament-rooftops');
  assert.throws(()=>j.createBattle(c),/eligible/);
  c.stage='variant-crown-duel';assert.equal(bout(j.createBattle(c)).stage,c.stage);
  c.stage='main-battlefield';assert.throws(()=>j.createBattle(c),/unlocked stage/);
  c.stage='main-forest';c.slots[0].key='phoenix';assert.throws(()=>j.createBattle(c),/unlocked fighters/);
  c.slots[0]=fighterSlot('eagle',1,0,'unknown');assert.throws(()=>j.createBattle(c),/owned skin/);
});
test('Random resolves the desktop roster and costume stream once per launch, respecting locks',()=>{
  const all={...everyone,owned:skins.map(s=>s.key)};
  const c={...config('battle',4),slots:[0,1,2,3].map(()=>fighterSlot()),stage:''};
  const rolled=prepareRun(c,all,7919);
  assert.deepEqual(rolled.slots.map(s=>[s.key,s.skin]),[
    ['raven','CLASSIC_SKIN_RAVEN'],['penguin','CLASSIC_SKIN_PENGUIN'],
    ['mockingbird','CLASSIC_SKIN_MOCKINGBIRD'],['phoenix','']
  ]);
  assert.ok(prepareRun(c,all,47514).slots.some(s=>s.skin==='UMBRA_BAT'));
  assert.deepEqual(rolled.randomSlots,[true,true,true,true]);
  assert.ok(c.slots.every(s=>!s.key));
  const restricted={...everyone,birds:['vulture'],owned:['NULL_ROCK_VULTURE']};
  const stage=stages.find(s=>s.key==='variant-heartbloom-sanctuary');
  restricted.stages=[stage.key,'main-forest'];c.stageCategory=stage.category;
  const r=prepareRun(c,restricted,7919);
  assert.deepEqual(r.maps,[stage.key]);
  assert.ok(r.slots.every(s=>s.key==='vulture'&&!s.skin));
  assert.deepEqual(bout(r).slots,r.slots);
});

test('F3 tracks successful casts, multi-hit damage and accuracy without modifying replay state',()=>{
  const g=play(config()),ref=play(config());
  const stats=new MatchStats(g);
  for(const game of [g,ref]){
    const [b,o]=game.birds;
    assert.ok(game.special(b,o,'neutral'));
    for(let i=0;i<2;i++){
      const before=o.percent;
      game.hit(b,o,10,1,0,'special',{native:true,use:b.cast});
      assert.ok(o.percent>before);
      if(game===g)assert.equal(stats.moves.get('P1 Egg Volley').damage,o.percent);
    }
    for(let i=0;i<90;i++)game.step(0,0);
  }
  const row=stats.moves.get('P1 Egg Volley');
  assert.equal(row.casts,1);assert.equal(row.hits,1);
  assert.match(stats.lines(g,0),/P1 Egg Volley/);
  assert.deepEqual(g.stats,ref.stats);
  assert.deepEqual(g.birds,ref.birds);
  assert.deepEqual(Object.keys(g),Object.keys(ref));
});

test('four local controls, teams, friendly fire and the ultimate switch',()=>{
  const c=config('battle',4,{...presets[0],ultimates:false});
  c.teams=true;
  const m=play(c),[a,b,x,y]=m.birds;
  assert.deepEqual(m.birds.map(b=>b.tag),['P1','P2','P3','P4']);
  assert.deepEqual(m.birds.map(b=>b.side),[0,1,0,1]);
  assert.equal(new Set(m.birds.map(b=>b.x)).size,4);
  m.step(LEFT,RIGHT,UP,SPECIAL);
  assert.deepEqual(m.birds.map(b=>b.last),[LEFT,RIGHT,UP,SPECIAL]);
  assert.ok(x.jump>0&&y.move);
  for(let i=0;i<4;i++)m.step();
  assert.ok(x.vy<0);
  meter(a,1000);assert.equal(a.ult,0);
  m.hit(a,x,12,10,-.5,'attack');assert.equal(x.percent,0);
  m.hit(a,b,12,10,-.5,'attack');assert.ok(b.percent>0);
  m.rules.friendlyFire=true;m.hit(a,x,12,10,-.5,'attack');assert.ok(x.percent>0);
  assert.equal(m.stats[0].damage,b.percent+x.percent);
  c.slots.forEach(s=>s.team=0);
  assert.throws(()=>play(c),/each team/);
});
test('stock, stamina, launch, damage and sudden death affect live play',()=>{
  const base=play(config()),storm=play(config('battle',2,presets[4]));
  for(const m of [base,storm])m.hit(...m.birds,20,10,-.4,'attack');
  assert.ok(storm.birds[1].percent>base.birds[1].percent);
  assert.ok(storm.birds[1].vx>base.birds[1].vx*2);
  assert.equal(storm.time,120*HZ);
  const m=play(config('battle',3,presets[3]));
  m.time=1;m.birds[2].percent=50;m.step();
  assert.equal(m.winner,null);assert.equal(m.overtime,true);
  assert.deepEqual(m.birds.map(b=>b.stocks),[1,1,0]);
  assert.deepEqual(m.birds.filter(b=>b.stocks).map(b=>b.hp-b.percent),[1,1]);
  assert.equal(m.freeze,12);
  while(m.birds[0].invuln)m.step();
  m.hit(m.birds[0],m.birds[1],12,9,-.5,'attack');
  while(m.freeze)m.step();
  m.step();
  assert.equal(m.winner,0);assert.equal(m.stats[0].kos,1);assert.equal(m.stats[1].falls,1);
  const tied=play(config('battle',4));
  tied.time=1;tied.stats[2].damage=9;tied.step();
  assert.equal(tied.winner,null);assert.ok(tied.overtime);
});
test('items, stage hazards and all five mutators operate independently',()=>{
  const c=config('battle',2,presets[1]);c.stage='main-signal-spire';
  const quiet=play(c);assert.equal(quiet.arena.fields.length,0);
  quiet.ticks=480-quiet.introFrames;quiet.random=()=>0;quiet.tickExtras();assert.equal(quiet.items.length,0);
  c.rules=presets[2];const seen=new Set();
  for(let seed=0;seed<100000;seed+=863){
    const m=play(c,seed),b=m.birds[0];seen.add(m.mutator);
    assert.ok(m.arena.fields.length);
    m.ticks=361-m.introFrames;m.tickExtras();
    assert.equal(world(m).crowMinions.length>0,m.mutator==='Crow Surge');
    if(m.mutator==='Titan Rumble')assert.ok(b.size>1);
    if(m.mutator==='Turbo Brawl')assert.ok(b.profile.speed>quiet.birds[0].profile.speed);
    if(m.mutator==='Overcharge Brawl'){
      assert.ok(b.buffs.Overcharge>300);
      assert.equal(b.profile.rate,quiet.birds[0].profile.rate);
    }
    if(m.mutator==='Rage Frenzy')assert.ok(b.profile.dealt>quiet.birds[0].profile.dealt);
  }
  assert.deepEqual(seen,new Set(mutators));
  const m=play(c);m.random=()=>0;m.ticks=4*HZ-1-m.introFrames;m.tickExtras();assert.equal(m.items.length,0);
  m.ticks++;m.tickExtras();assert.equal(m.items.length,1);
  const [a,b]=m.birds;
  a.percent=72;m.take(a,'Health');assert.equal(a.percent,32);
  m.take(a,'Shrink');assert.ok(b.size<1);
  const vy=a.vy;m.take(a,'Thermal');assert.equal(a.vy,vy);assert.equal(a.buffs.Thermal,600);
  for(const kind of ['Vine','Neon','Rage','Speed','Titan','Overcharge']){m.take(a,kind);assert.ok(a.buffs[kind]);}
});
test('a team series resumes with the same map and controller assignments and pays once',()=>{
  const d=disk(),j=new Journal(d),c=config('battle',4,{...presets[1],wins:2});
  c.stage='';c.teams=true;c.slots[2].cpu=9;
  const r=j.createBattle(c,22);
  const m=win(j,r);j.versus(m);assert.equal(j.data.coins,0);
  assert.ok(m.seriesContinues);assert.deepEqual(j.data.vault.fighters,{});
  assert.deepEqual(standings(r).wins.slice(0,2),[1,0]);
  assert.match(seriesScore(r),/1 – 0/);
  const again=new Journal(d),next=again.data.versus.runs.battle;
  assert.deepEqual(bout(next),bout(r));
  win(again,next,1);win(again,next);
  assert.equal(standings(next).champion,0);
  assert.equal(new Journal(d).data.versus.runs.battle,undefined);
  assert.equal(again.data.coins,100);
  const quick=again.createBattle(config());const fight=win(again,quick);again.versus(fight);
  assert.equal(again.data.coins,160);
});
test('Competitive saves every round, but settles only the clincher after a sweep or comeback',()=>{
  for(const order of [[0,0,0],[0,0,1,1,1]]){
    const d=disk(),c=config('battle',2,presets[1]);
    c.stage='main-city';c.slots[1].cpu=7;
    let j=new Journal(d),r=j.createBattle(c,31);
    for(const [i,id] of order.entries()){
      const g=new VersusMatch(r),a=g.birds[id],b=g.birds[1-id];
      g.hit(a,b,4,1,0,'attack');
      b.x=10000;b.stocks=1;g.ko(b);g.finish();
      j.versus(g);j.versus(g);j.flush(g);
      const more=i<order.length-1;
      assert.equal(g.seriesContinues,more);
      j=new Journal(d);assert.equal(j.status,'saved');r=j.data.versus.runs.battle;
      assert.deepEqual(j.data.vault.counts.slice(0,3),[1,1,1]);
      if(more){
        assert.equal(r.history.length,i+1);assert.equal(j.data.coins,0);
        assert.equal(j.data.vault.counts[12],0);assert.deepEqual(j.data.vault.fighters,{});
      }else{
        assert.equal(r,undefined);assert.equal(j.data.coins,id?0:80);
        assert.equal(j.data.vault.counts[12],id?0:1);
        const f=j.data.vault.fighters.eagle;
        assert.deepEqual([f.appearances,f.wins,f.kos],[1,1-id,1-id]);
        assert.ok(g.caption.endsWith(id?'2 – 3':'3 – 0'));
      }
    }
  }
});
test('an existing paid round, earned rewards and owned cards survive resuming a series',()=>{
  const d=disk(),j=new Journal(d),c=config('battle',2,presets[1]);
  c.stage='main-city';c.slots[1].cpu=7;
  const run=j.createBattle(c,31),v=j.data.vault;
  run.history.push({winner:0,simulated:false,stocks:2,percent:15,kos:3,damage:200});
  v.counts[12]=1;v.counts[30]=v.counts[33]=1;
  j.data.coins=8080;j.trade(claim,33);
  const saved=structuredClone(j.data),again=new Journal(d),r=again.data.versus.runs.battle;
  assert.deepEqual(again.data,saved);
  const stale=new VersusMatch(r);stale.winner=0;
  win(again,r);again.versus(stale);
  assert.equal(again.data.coins,8080);assert.equal(again.data.vault.counts[12],1);
  win(again,r);
  const loaded=new Journal(d);
  assert.equal(loaded.data.coins,8160);assert.equal(loaded.data.vault.counts[12],2);
  assert.ok(loaded.data.vault.owned.includes('NOVA_PHOENIX'));
  assert.equal(loaded.trade(claim,33),null);
  assert.deepEqual(loaded.trade(claim,30),[{coins:250}]);
});
test('a CPU or remote teammate can win coins for a local player without earning personal awards',()=>{
  for(const online of [false,true]){
    const j=new Journal(disk()),c=config('battle',4,presets[3]);
    c.teams=true;c.stage='main-city';c.slots[2].cpu=online?0:8;
    const g=new VersusMatch(j.createBattle(c,23));
    g.online=online;g.localSlot=0;g.winner=2;
    g.birds[0].stocks=0;g.birds[2].percent=135;
    if(online)j.collect(g,true);else j.versus(g);
    assert.equal(j.data.coins,80);
    assert.equal(j.data.vault.counts[12],0);assert.equal(j.data.vault.counts[9],0);
  }
});
test('mirror series and bracket champions identify the winning slot',()=>{
  for(const [mode,n,name] of [['battle',4,'P3 Eagle'],['bracket',8,'#3 Eagle']]){
    const c=config(mode,n,presets[1]);
    c.slots[2].key='eagle';
    const run=prepareRun(c,everyone);
    assert.equal(championName(run,2),name);
  }
});
test('3v3 and 5v5 require distinct unlocked picks, including Random',()=>{
  const d=disk(),j=new Journal(d),c=config('squad',10);
  assert.throws(()=>j.createBattle(c),/Unlock 2/);
  j.data.coins=100000;
  while(available(j.data.vault,packs[1]).length)j.trade(buy,1,()=>.42);
  const run=j.createBattle(c,117);
  assert.equal(new Set(run.slots.map(s=>s.key)).size,10);
  assert.deepEqual(new Journal(d).data.versus.runs.squad,run);
  c.slots[9].key=c.slots[1].key;assert.throws(()=>j.createBattle(c),/only appear once/);
  const short=config('squad',6);
  short.slots[2].cpu=4;assert.throws(()=>j.createBattle(short),/controller/);
});
test('Elimination carries stocks and damage through a reload, Relay refreshes the winner',()=>{
  for(const format of ['elimination','relay'])for(const hp of [0,150]){
    const d=disk(),j=new Journal(d),c=config('squad',6,{...presets[1],hp});
    c.format=format;
    const run=j.createBattle(c);
    assert.equal(run.rules.wins,1);assert.equal(c.rules.wins,3);assert.equal(j.simulate(run),false);
    win(j,run,1,{percent:68,stocks:2});
    const again=new Journal(d),r=again.data.versus.runs.squad;
    assert.deepEqual(bout(r).ids,[1,3]);
    const survivor=new VersusMatch(r).birds[1];
    assert.equal(survivor.stocks,format==='relay'?3:2);assert.equal(survivor.percent,format==='relay'?0:68);
    win(again,r,0);win(again,r,0);const last=win(again,r,0);again.versus(last);
    assert.equal(standings(r).champion,0);assert.equal(again.data.coins,4*60+190);
    assert.equal(new Journal(d).data.versus.runs.squad,undefined);
  }
});
test('Squad Strike uses independent desktop draws and preserves legacy saved series',()=>{
  const d=disk(),j=new Journal(d),c=config('squad',6,presets[0],5);
  c.format='relay';c.stage='';
  const draft=prepareRun({...c,slots:c.slots.map(s=>({...s,key:''}))},everyone,7919);
  assert.deepEqual(draft.slots.map(s=>s.key),['hummingbird','kiwi','razorbill','turkey','mockingbird','rooster']);
  const r=j.createBattle(c,7919);
  assert.equal(r.desktopDraws,true);
  const legacy=structuredClone(r);delete legacy.desktopDraws;
  j.data.versus.runs.squad=legacy;j.save();
  assert.deepEqual(bout(new Journal(d).data.versus.runs.squad),bout(legacy));
  j.data.versus.runs.squad=r;
  r.maps=everyone.stages.slice();
  for(const [map,side] of [[32,0],[21,1],[23,0]]){
    const b=bout(r);
    assert.equal(b.stage,stages[map].key);
    assert.ok(j.simulate(r));
    assert.equal(r.history.at(-1).winner,b.ids[side]);
  }
});

test('Best of rotates both sides and ends at a majority, CPU duels support watching and simulation',()=>{
  const d=disk(),j=new Journal(d);
  const c=config('squad',6,presets[1],5);c.format='best';
  const r=j.createBattle(c);
  win(j,r,1);
  assert.deepEqual(bout(r).ids,[1,4]);
  win(j,r,1);assert.equal(standings(r).champion,1);assert.equal(j.data.coins,0);
  const next=j.createBattle(c);assert.ok(j.simulate(next));assert.equal(next.history[0].simulated,true);
  const again=new Journal(d),saved=again.data.versus.runs.squad;
  assert.deepEqual(bout(saved),bout(next));
  while(again.simulate(saved)){}
  assert.ok([2,3].includes(saved.history.length));assert.equal(again.data.coins,0);
});
test('seeded brackets advance winners across all rounds and award Bracket Boss once',()=>{
  assert.deepEqual(seedOrder(8),[0,7,3,4,1,6,2,5]);
  for(const n of [4,8,16]){
    const d=disk(),j=new Journal(d),c=config('bracket',n);
    c.slots[0].name='First seed';
    const r=j.createBattle(c);win(j,r);
    const again=new Journal(d),saved=again.data.versus.runs.bracket;
    let m;
    while(standings(saved).champion===null)m=win(again,saved);
    again.versus(m);
    assert.equal(saved.history.length,n-1);
    assert.equal(standings(saved).champion,0);
    assert.equal(again.data.coins,60*(n-1)+75+n*20);
    const end=new Journal(d);
    assert.equal(end.data.vault.counts[29],1);assert.equal(end.data.vault.cups,1);
    assert.equal(end.data.versus.runs.bracket,undefined);
  }
});
test('stale matches and corrupt checkpoints cannot overwrite or pay a run',()=>{
  const d=disk(),j=new Journal(d),c=config('squad',6);
  const old=j.createBattle(c),replacement=j.createBattle(c);
  win(j,old);assert.equal(old.history.length,0);assert.equal(j.data.coins,0);
  win(j,replacement);
  const bad=JSON.parse(d.raw);bad.versus.runs.squad.history[0].winner=2;
  const backup=d.raw=JSON.stringify(bad);
  const reload=new Journal(d);
  assert.equal(reload.status,'invalid');reload.save();assert.equal(d.raw,backup);
});
test('four CPU fighters complete matches on all 47 maps with all 23 birds in rotation',()=>{
  for(const [i,s] of stages.entries()){
    const c=config('battle',4,{...presets[i%5],seconds:60});
    c.stage=s.key;c.teams=i%2===0;
    c.slots.forEach((x,k)=>{x.key=birds[(4*i+k)%birds.length].key;x.cpu=3+2*k;});
    const m=play(c,9178+i);
    for(let n=0;n<9000&&m.winner===null;n++)m.step();
    assert.notEqual(m.winner,null,s.key);
    assert.ok(m.birds.every(b=>[b.x,b.y,b.vx,b.vy,b.percent,b.ult].every(Number.isFinite)),s.key);
  }
});
