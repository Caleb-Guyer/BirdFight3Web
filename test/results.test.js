import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Recording,Playback} from '../src/replay.js';
import {Journal} from '../src/progress.js';
import {predictKo} from '../src/finishers.js';
import {stateCheck} from '../src/lockstep.js';
import {birds,stages} from '../src/catalog.js';
import {presets,fighterSlot,prepareRun} from '../src/battles.js';
import {VersusMatch} from '../src/versus-match.js';
import {Match,SPECIAL,TAUNT} from '../src/match.js';
import {matchSummary,rewardSummary} from '../src/cinema/results.js';
import {finishArt,sceneFor} from '../src/art/scene.js';
import {battlefield} from '../src/arena.js';
function battle(teams=false,seed=12,rules=presets[0]){
 const slots=['eagle','penguin','goose','pigeon'].slice(0,teams?4:2).map((key,i)=>fighterSlot(key,i%2?5:0,i%2));
 const available={birds:birds.map(b=>b.key),stages:stages.map(s=>s.key),owned:[]};
 return new VersusMatch(prepareRun({mode:'battle',slots,stage:battlefield,teams,format:'elimination',rules},available,seed));
}


test('the six-entry feed persists by event, with original combat, specials, item and stock wording',()=>{
  const g=battle(),[a,b]=g.birds;
  const before=stateCheck(g);
  for(let i=0;i<10;i++)g.addToKillFeed(String(i));
  g.addToKillFeed('  ');
  assert.deepEqual(g.killFeed,['9','8','7','6','5','4']);
  assert.equal(stateCheck(g),before);
  g.hit(a,b,26,14,-.52,'attack');
  assert.equal(g.killFeed[0],'Eagle SMASHED Penguin! -25 HP');
  g.take(b,'Health');
  assert.equal(g.killFeed[0],'Penguin grabbed HEALTH! +40 HP');
  g.breakShield(b);
  assert.equal(g.killFeed[0],"Penguin'S SHIELD BROKE!");
  b.x=2200;g.ko(b);
  assert.equal(g.killFeed[0],"Eagle KO'd Penguin off the right side! 2 stocks left.");
  b.x=-2200;b.lastHit={id:0,tick:g.ticks-481};g.ko(b);
  assert.equal(g.killFeed[0],"Penguin blasted out off the left side! 1 stock left.");
  const m=new Match('local',12,['bat','penguin']);m.step(SPECIAL);
  assert.equal(m.killFeed[0],'Bat FIRED ECHO LANCE!');
  m.step();assert.equal(m.killFeed[0],'Bat FIRED ECHO LANCE!');
});

test('prediction uses the top left of the body, exact blast lines, speed floor, grace and ground contacts',()=>{
  const arena={bounds:[-100,100],origin:0,floors:[]};
  const project=(x,y,vx,vy,stun=0)=>predictKo(arena,{key:'eagle',x,y,vx,vy,stun});
  assert.deepEqual(project(-345,0,-19,0),{zone:'LEFT',frames:1});
  assert.equal(project(-345,0,-18.99,0),null);
  assert.deepEqual(project(420,0,20,0),{zone:'RIGHT',frames:2});
  assert.deepEqual(project(0,-220,0,-20),{zone:'TOP',frames:2});
  assert.deepEqual(project(0,3360,0,20),{zone:'BOTTOM',frames:2});
  assert.equal(project(0,0,20,0),null);
  assert.deepEqual(project(0,0,20,0,30),{zone:'RIGHT',frames:29});
  arena.floors=[{left:112,right:210,y:16}];
  assert.equal(project(0,0,20,0,30),null);
});

test('stock credit expires on tick 240 for stats, feed, First Blood and Annihilator',()=>{
  for(const age of [0,239,240,241,300,480,481]){
    const g=battle(),[a,b]=g.birds;
    g.hit(a,b,8,3,0,'attack');g.ticks+=age;
    b.x=10000;g.ko(b);
    const earned=Number(age<240);
    assert.equal(b.stocks,2);
    assert.equal(g.stats[1].falls,1);assert.equal(g.stats[0].kos,earned);
    assert.equal(g.killFeed[0].includes("KO'd"),!!earned);
    for(const id of [0,1,2])assert.equal(g.feats[0].totals[id]||0,earned);
  }
});
test('Annihilator counts repeated KOs per fighter, including earlier stocks in a team match',()=>{
  const g=battle(true),[a,b,c]=g.birds;
  for(let i=1;i<=3;i++){
    b.lastHit={id:a.id,tick:g.ticks};b.x=10000;g.ko(b);
    assert.equal(g.stats[0].kos,i);assert.equal(!!g.feats[0].totals[2],i===3);
  }
  assert.equal(g.feats[0].totals[1],3);
  assert.deepEqual(g.feats[c.id].totals,{});
  c.lastHit={id:c.id,tick:g.ticks};c.x=10000;g.ko(c);
  assert.equal(g.stats[c.id].kos,0);
  assert.match(g.killFeed[0],/blasted out/);
});
test('revision 11 restores the old taunt and hit-credit window on every replay seek',()=>{
  const g=battle(false,8,presets[4]),r=new Recording(g);
  g.legacyCredit=true;
  while(g.winner===null&&r.frames<3000){
    const input=[r.frames?0:TAUNT,0];
    g.step(...input);r.capture(g,input);
  }
  const {tape}=r.finish(g,0),p=new Playback({...tape,revision:11});
  p.seek(p.length);p.seek(1);
  assert.equal(p.game.birds[0].move.type,'taunt');
  const b=p.game.birds[1];b.lastHit={id:0,tick:p.game.ticks-480};
  b.x=10000;p.game.ko(b);
  assert.equal(p.game.stats[0].kos,1);
  p.seek(0);p.seek(p.length);assert.equal(stateCheck(p.game),tape.end);
});
test('red finisher uses the launch vector and hitstop without deducting a stock',()=>{
  const g=battle(),[b,o]=g.birds;g.step();
  o.x=g.arena.bounds[1]+180;o.y=-270;o.percent=130;
  g.hit(b,o,26,14,-.52,'attack');g.projectiles();
  const e=g.events.find(e=>e.kind==='projected'),scene=sceneFor(g);
  const burst=scene.combatImpactEffects.find(i=>i.finisher);
  assert.equal(e.detail.zone,'RIGHT');assert.ok(e.detail.frames>0);
  assert.equal(g.freeze,14);assert.equal(o.stocks,3);assert.equal(g.winner,null);
  assert.equal(burst.life,33);assert.equal(burst.maxLife,34);assert.equal(String(burst.accent),'rgba(255,23,68,1)');
  assert.equal(burst.damage,32+.28*Math.hypot(o.vx,o.vy));
  const tick=g.ticks;
  for(let i=0;i<14;i++)g.step();
  assert.equal(g.ticks,tick);
  // A subsequent recovery cancels the danger without undoing a KO.
  o.vx=o.vy=0;o.x=0;o.y=-10;g.step();assert.equal(o.stocks,3);
  const before=stateCheck(g);
  finishArt(g,.35);finishArt(g,1);assert.equal(stateCheck(g),before);
});

test('saved launch hitstop survives playback and seeking without changing old tapes',()=>{
  for(const use of [true,false]){
    const g=battle(false,8,presets[4]),r=new Recording(g);
    g.projectedHitstop=use;
    let first=0;
    while(g.winner===null&&r.frames<3000){
      g.step();r.capture(g,[]);
      if(!first&&g.events.some(e=>e.kind==='projected'))first=r.frames;
    }
    assert.ok(first);
    const {tape}=r.finish(g,0);
    if(!use)delete tape.projectedHitstop;
    const p=new Playback(tape);p.seek(p.length);
    assert.deepEqual(p.game.killFeed,g.killFeed);
    p.seek(first);assert.equal(p.game.freeze,use?14:6);
    p.seek(p.length);assert.equal(stateCheck(p.game),stateCheck(g));
  }
});

test('victory honors a winning team MVP, campaign checkpoint, ordered rows, balance and claims',()=>{
  const g=battle(true);g.winner=1;g.stats[1].kos=4;
  const s=matchSummary(g);
  assert.equal(s.title,'TEAM B WINS');assert.equal(s.name,'PENGUIN MVP');
  assert.equal(s.rows[0].kos,4);assert.equal(s.rows.filter(r=>r.won).length,2);
  Object.assign(g,{story:true,solo:true,teamMode:false,plan:{title:'Still Sky'},wave:0});
  g.birds.forEach(b=>b.wave=0);
  const lost=matchSummary(g);
  assert.equal(lost.title,'MISSION FAILED');assert.equal(lost.hero.id,0);
  assert.equal(lost.detail,'CHECKPOINT READY');assert.equal(lost.music,'music-defeat.wav');
  const d=new Journal({getItem:()=>null,setItem(){}}).data;d.vault.counts[0]=1;
  const reward=rewardSummary(d,115);
  assert.equal(reward.coins,'+115 Bird Coins');assert.equal(reward.pending,1);
  assert.equal(reward.balance,d.coins.toLocaleString());assert.ok(reward.goal);
});
