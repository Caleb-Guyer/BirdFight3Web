import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Journal,missions,levels} from '../src/progress.js';
import {SoloMatch} from '../src/solo-match.js';
import {RIGHT,LEFT,UP,ATTACK,SPECIAL} from '../src/match.js';
import {terrain,threat,collapseDistance} from '../src/story/escape.js';
import {world} from '../src/specials/world.js';
import {tickBuffs} from '../src/powerups.js';
import {wardrobe,missionSkin} from '../src/story/wardrobe.js';
import {storyArchive} from '../src/featherpedia.js';
import {shellDamage} from '../src/null-rock.js';
import {healFighter} from '../src/specials/support.js';

const store=()=>{const disk=new Map();return {getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};};
const battle=(index,phase=0,props={})=>new SoloMatch({mode:'story',index,phase,part:'fight',
  echo:0,level:'normal',hero:missions[index].choices[0],...props});
function capture(g,b=g.birds[0]){
  const p=g.targetPoint;
  Object.assign(b,{x:p.x,y:p.y,floor:p.floor});
  g.charge=g.hold-1;g.campaign.tick();
}

test('Story handoffs persist separately from equipped skins and clear only the active campaign on reset',()=>{
  const disk=store(),j=new Journal(disk),d=j.data;
  assert.equal(storyArchive(d).filter(a=>a.unlocked).length,0);
  assert.deepEqual(wardrobe(d,'pigeon'),[null,'CITY_PIGEON']);
  assert.equal(missionSkin(d,{hero:'eagle',skin:'CITY_PIGEON'}),null);
  assert.equal(missionSkin(d,{hero:'pigeon',skin:'NOIR_PIGEON'}),null);
  d.vault.owned.push('NULL_ROCK_VULTURE');
  assert.ok(!wardrobe(d,'vulture').includes('NULL_ROCK_VULTURE'));
  const r=j.start('story',0,'pigeon','hard');
  j.advanceScene(r);j.advanceScene(r);r.skin='CITY_PIGEON';r.phase=1;j.save();
  const saved=new Journal(disk).data;
  assert.equal(saved.story.runs.dead_air.skin,'CITY_PIGEON');
  assert.equal(saved.vault.gear[0].pigeon,undefined);
  assert.equal(new SoloMatch(saved.story.runs.dead_air).birds[0].skinKey,'CITY_PIGEON');
  assert.equal(storyArchive(saved).filter(a=>a.unlocked).length,2);
  j.resolve(r,{winner:0});j.advanceScene(r);
  assert.equal(j.start('story',0,'pigeon','hard').part,'pre');
  const legacy=structuredClone(d.adventure),vault=structuredClone(d.vault);
  j.resetStory();const after=new Journal(disk).data;
  assert.equal(after.coins,50);assert.deepEqual(after.vault,vault);
  assert.deepEqual(after.adventure,legacy);
  assert.deepEqual(after.story,{runs:{},seen:[],cleared:[],recruits:[],last:'dead_air',level:'hard'});
});

test('Story health matches desktop mission starts, commanders, reflections and the final duel',()=>{
  // Desktop combat harness values before the first simulation tick.
  for(const [level,lead,ally,enemy,commander,echo,rock] of [
    ['easy',69.23193652705605,78.60428443164221,135.7666365952934,301.97748218769453,100.03337752157253,600.2002651294353],
    ['normal',71.25596860901379,80.35563463393488,157.84142517380064,309.4332550037535,104.55586298485153,738.0413857754226],
    ['hard',64.12496990812657,74.13056973149831,181.33016720036312,455.57975169865716,148.55519857814502,1153.487424253832]
  ]){
    const g=battle(0,0,{level}),duel=battle(39,4,{level});
    const close=(b,hp)=>assert.ok(Math.abs(b.hp-hp)<1e-9,level+' '+b.title+' '+b.hp);
    close(g.birds[0],lead);close(g.friends[0],ally);close(g.foes[0],enemy);
    close(battle(7,0,{level}).foes[0],commander);
    close(battle(39,2,{level}).foes[0],echo);close(duel.foes[0],rock);
    assert.equal(duel.foes[0].healLimit,1000);
    const foe=g.foes[0];
    foe.percent=10;healFighter(foe,40);assert.equal(foe.percent,10);
    foe.percent=foe.hp-80;healFighter(foe,40);assert.equal(foe.hp-foe.percent,100);
  }
});

// Whole-mission clocks captured from the desktop Story harness, in campaign order.
const missionSeconds=[170,166,150,172,158,150,155,150,150,164,168,166,150,170,150,150,174,166,163,164,
  150,176,150,150,150,150,150,150,160,150,150,178,165,168,198,170,150,150,150,232];

test('all mission checkpoints use the authored CPU levels, tuning and stable objective surfaces',()=>{
  for(const [index,e] of missions.entries())for(const [i,p] of e.phases.entries())for(const level of levels){
    const g=battle(index,i,{level}),t=e.difficulty[level];
    assert.equal(g.goal,p.label);
    assert.equal(g.hold,t.hold);
    assert.equal(g.phaseLimit,g.timed?t.ticks[i]:Infinity);
    assert.equal(g.time,60*missionSeconds[index],e.id);
    const base={easy:3,normal:5,hard:7}[level];
    for(const b of g.birds.slice(1))assert.equal(b.cpu,b.boss?base-1:base,e.id+' '+b.title);
    if(!g.finalCore)assert.equal(g.birds[0].hp,110*t.hp);
    if(g.targetPoint){
      const m=g.targetPoint;
      assert.ok(m.floor&&m.floor.left<m.x&&m.floor.right>m.x&&m.floor.y===m.y,e.id);
    }
  }
});

test('Story keeps the mission clock across objectives and refills it on a checkpoint retry',()=>{
  const g=battle(0);
  g.step();
  assert.equal(g.time,170*60-1);
  g.freeze=1;g.step();assert.equal(g.time,170*60-1);assert.equal(g.phaseTime,1);
  g.time=450;g.phaseTime=g.phaseLimit;
  capture(g);capture(g);capture(g);
  assert.equal(g.phase,1);assert.equal(g.time,450);assert.equal(g.phaseTime,0);
  assert.equal(g.phaseLimit,g.tuning.ticks[1]);
  const retry=battle(0,1);
  assert.equal(retry.time,170*60);assert.equal(retry.phaseTime,0);
});

test('Stone Judgment starts a hazard swarm at 150 seconds, retaining teams, HP and the objective',()=>{
  const g=battle(missions.findIndex(m=>m.id==='stone_judgment')),w=world(g);
  g.cpu=()=>0;
  const goal=g.goal,roster=g.birds.map(b=>[b.hp,b.stocks]);
  assert.equal(g.time,9000);assert.equal(g.phaseLimit,Infinity);
  g.time=2;g.step();assert.equal(g.overtime,false);
  g.step();assert.equal(g.overtime,true);assert.equal(g.time,0);assert.equal(g.freeze,30);
  assert.equal(g.goal,goal);assert.equal(g.winner,null);
  assert.deepEqual(g.birds.map(b=>[b.hp,b.stocks]),roster);
  assert.equal(g.arena.stage.suddenFrames,1);
  const kills=g.killFeed.length;
  for(let i=0;i<30;i++)g.step();
  assert.equal(g.arena.stage.suddenFrames,1);
  for(let i=0;i<109;i++)g.step();
  assert.equal(w.crowMinions.length,0);g.step();assert.equal(w.crowMinions.length,2);
  assert.deepEqual(w.crowMinions.map(c=>c.x),[-100,6100]);
  g.step();assert.ok(w.crowMinions[0].x> -100&&w.crowMinions[1].x<6100);
  assert.equal(g.killFeed.length,kills);
  assert.equal(g.time,0);
  for(const enemy of g.foes)g.ko(enemy);
  g.campaign.tick();assert.equal(g.winner,0);
});

test('objective deadlines keep working during the swarm, including the Null Rock arena change',()=>{
  const g=battle(0);
  g.time=1;g.step();g.freeze=0;g.phaseTime=g.phaseLimit;
  g.step();assert.equal(g.reason,'Objective timed out');
  const survive=battle(1,1);
  survive.time=1;survive.step();assert.equal(survive.winner,null);
  survive.freeze=0;survive.phaseTime=survive.phaseLimit-1;survive.step();
  assert.equal(survive.winner,0);
  const duel=battle(39,3);
  duel.time=1;duel.step();duel.freeze=0;duel.arena.stage.suddenFrames=1520;
  capture(duel);capture(duel);
  assert.equal(duel.phase,4);assert.equal(duel.time,0);assert.equal(duel.overtime,true);
  assert.equal(duel.arena.stage.suddenFrames,1520);
});

const flight=()=>battle(39,0,{part:'escape',hero:'goose'});
const step=(g,n,mask=0)=>{for(let i=0;i<n;i++)g.step(mask);};
test('The Last Flight starts immediately, with the original Pigeon position, movement and blast warning',()=>{
  const g=flight(),p=g.birds[0];
  assert.deepEqual([g.introFrames,g.time,p.key,p.x,p.y,p.facing],[0,3900,'pigeon',560,0,1]);
  assert.equal(g.rocks.length,14);assert.equal(g.campaign,undefined);
  assert.equal(g.arena.origin,805);assert.equal(g.front,-450);
  step(g,45);assert.equal(p.x,560);
  step(g,128);assert.ok(threat(g)>.78);assert.ok(collapseDistance(g)>0);
  step(g,39);assert.equal(g.winner,null);
  g.step();assert.equal(g.ticks,213);assert.equal(g.reason,'The charge overtook the tunnel.');
  const moving=flight();moving.step(RIGHT);
  assert.equal(moving.birds[0].x,561.755);assert.equal(moving.time,3899);
  step(moving,59,RIGHT);assert.ok(Math.abs(moving.birds[0].x-960.14)<.001);
  const jump=flight();step(jump,12,UP|RIGHT);
  assert.ok(jump.birds[0].x>590&&jump.birds[0].y< -40);
});

test('the tunnel samples the ramp, gap edges, cave ceiling and the top of the bird on a fall',()=>{
  assert.equal(terrain(2460),0);assert.ok(Number.isNaN(terrain(2461)));assert.equal(terrain(2740),0);
  assert.equal(terrain(9300),-60);assert.equal(terrain(9800),-120);
  assert.equal(terrain(9900),-106.7);assert.ok(Number.isNaN(terrain(10400)));
  const g=flight(),p=g.birds[0];
  Object.assign(p,{x:89,y:-712,vy:-6,floor:null});g.step(LEFT);
  assert.deepEqual([p.x,p.y,p.vx,p.vy],[90,-705,0,0]);
  Object.assign(p,{x:2560,y:534.25,vy:0});g.step();
  assert.equal(p.y,535);assert.equal(g.winner,null);
  g.step();assert.equal(g.reason,'Pigeon fell beneath the escape route.');
  const gap=flight();gap.birds[0].x=2420;step(gap,46,RIGHT);
  assert.equal(gap.winner,1);assert.equal(gap.ticks,46);
});

test('rocks stop both edges of the body, support landings and break on a facing tilt or a real Special',()=>{
  const g=flight(),p=g.birds[0],r=g.rocks[0];
  p.x=1500;step(g,4,RIGHT);assert.equal(p.x,1500);assert.equal(p.vx,0);
  g.step(RIGHT|ATTACK);assert.equal(g.rocks.length,14);
  g.step(RIGHT);assert.equal(g.rocks.length,13);assert.ok(!g.arena.floors.includes(r));
  assert.ok(Math.abs(p.vx-.480168)<.00001);
  const reverse=flight(),q=reverse.birds[0];
  q.x=1680;reverse.step(LEFT);assert.equal(q.x,1680);assert.equal(q.vx,0);
  Object.assign(q,{x:1580,y:-125,vy:7,floor:null});reverse.step();
  assert.equal(q.y,-120);assert.equal(q.floor,reverse.rocks[0]);
  const big=flight(),b=big.birds[0];
  b.x=5780;big.step(RIGHT|ATTACK);step(big,15,RIGHT);
  assert.equal(b.x,5780);assert.equal(big.rocks.length,14);
  big.step(RIGHT|SPECIAL);assert.ok(world(big).players[0].pigeonRushTimer>0);
  assert.equal(big.rocks.length,13);assert.equal(b.x,5800);
  assert.ok(Math.abs(b.vx-14.4)<1e-9);
});

test('blast, fall and timeout precede the exit and a retry starts with intact terrain',()=>{
  const over=flight();over.birds[0].x=22040;over.ticks=3899;over.time=1;over.step();
  assert.equal(over.reason,'The charge overtook the tunnel.');
  const late=flight();late.birds[0].x=22040;late.time=1;late.step();
  assert.equal(late.reason,'The tunnel sealed before Pigeon escaped.');
  const fall=flight();Object.assign(fall.birds[0],{x:22040,y:536});fall.time=1;fall.step();
  assert.equal(fall.reason,'Pigeon fell beneath the escape route.');
  const retry=new SoloMatch(over.run,over.seed);
  assert.deepEqual([retry.birds[0].x,retry.time,retry.rocks.length,retry.front],[560,3900,14,-450]);
  retry.birds[0].x=22040;retry.step();assert.equal(retry.winner,0);
});

test('ten withheld commanders enter only on the boss phase, including Null Roc after the pylons',()=>{
  let total=0;
  for(const i of missions.keys()){
    const g=battle(i),boss=g.foes.find(b=>b.reserved);
    if(!boss)continue;
    total++;
    assert.equal(boss.respawn,Infinity);assert.notEqual(g.target(g.birds[0]),boss);
    g.campaign.tick();assert.equal(g.phase,0);
    for(const b of g.foes)if(b!==boss)g.ko(b);
    if(g.foes.length===1){
      while(g.targetPoint)capture(g);
    }else g.campaign.tick();
    assert.equal(g.objective,'boss-phases',g.e.id);
    assert.equal(boss.respawn,0);assert.equal(g.phaseBeat,1);assert.equal(g.checkpoint,1);
    assert.equal(boss.cpu,4);assert.equal(world(g).getCpuLevel(boss.id),4);
    assert.ok(g.arena.stage.shakeIntensity>=18);assert.equal(g.target(g.birds[0]),boss);
    assert.ok(!battle(i,1).foes.some(b=>b.reserved));
    if(i===36)assert.equal(boss.size,2.25);
    if(i===38)assert.ok(boss.nullRoc&&!boss.nullRock);
  }
  assert.equal(total,10);
});

test('a surviving ally can finish the mission, contests freeze progress, empty objectives decay',()=>{
  const g=battle(0),b=g.friends[0],o=g.foes[0],p=g.targetPoint;
  g.ko(g.birds[0]);g.charge=18;
  b.x=o.x=p.x;b.y=o.y=p.y;
  g.campaign.tick();assert.equal(g.charge,18);assert.equal(g.contested,true);
  b.y-=400;g.campaign.tick();assert.equal(g.charge,17);
  o.x=1500;capture(g,b);assert.equal(g.count,1);
  capture(g,b);capture(g,b);assert.equal(g.objective,'reach-exit');
  capture(g,b);assert.equal(g.winner,0);
  const protect=battle(2);protect.ko(protect.friends[0]);protect.campaign.tick();
  assert.equal(protect.winner,1);
  const survive=battle(1,1);
  for(const enemy of survive.foes)survive.ko(enemy);
  survive.step();assert.equal(survive.winner,null);assert.ok(survive.foes.every(b=>!b.stocks));
});

test('command bridge crosswinds and Eagle rage latch at 75, 50 and 25 percent',()=>{
  const g=battle(20),b=g.foes[0];
  for(const [i,charge] of [100,180,260].entries()){
    b.percent=b.hp*(i+1)/4;g.campaign.before();g.campaign.tick();
    assert.equal(g.count,i+1);assert.equal(g.arena.vents.length,i?3:2);
    assert.equal(b.buffs.Overcharge,charge);assert.equal(b.buffs.Rage,[0,160,300][i]);
    tickBuffs(g);g.campaign.before();assert.equal(b.buffs.Overcharge,charge-1);
  }
});

test('the coalition rotates, takes signature assists and faces timed shadow wings',()=>{
  const g=battle(39);
  assert.equal(g.birds.length,21);assert.equal(g.foes.length,0);
  assert.equal(g.arena.main.right-g.arena.main.left,5640);
  assert.equal(g.arena.floors.length,9);
  assert.equal(g.friends.filter(b=>b.frontline).length,4);
  g.ticks=75;g.campaign.before();assert.equal(g.friends[0].buffs.Overcharge,90);
  g.ticks=300;g.campaign.before();assert.equal(g.friends[0].frontline,false);
  g.ticks=430;g.campaign.before();assert.equal(world(g).crowMinions.length,2);
  for(let i=0;i<4;i++)capture(g);
  assert.equal(g.phase,1);assert.equal(world(g).crowMinions.length,0);
  g.ko(g.friends[1]);
  for(let i=0;i<6;i++)capture(g);
  assert.equal(g.friends[1].stocks,1);assert.equal(g.friends[1].percent,g.friends[1].hp*.3);
  assert.equal(g.assault,1);assert.equal(g.foes.length,3);
  assert.equal(g.friends.filter(b=>!b.reserve).length,3);
  const ally=g.friends[0];
  g.ko(ally);g.ko(g.foes[0]);g.ko(g.foes[1]);g.campaign.tick();
  assert.equal(g.assault,1);g.ko(g.foes[2]);g.campaign.tick();
  assert.equal(g.assault,2);assert.equal(g.echo,3);assert.equal(ally.stocks,0);
  assert.equal(g.friends.filter(b=>!b.reserve).length,6);
  assert.deepEqual(g.foes.map(b=>b.key),battle(39,2,{echo:3}).foes.map(b=>b.key));
  assert.deepEqual(battle(39,2,{echo:22}).foes.map(b=>b.key),['pterodactyl']);
});

test('the cavern charge carries the lead into a live solo duel with five stages and the Null Rock kit',()=>{
  const g=battle(39,3),p=g.birds[0];p.percent=.8*p.hp;
  capture(g);capture(g);
  assert.equal(g.phaseBeat,4);assert.equal(g.winner,null);assert.equal(g.birds.length,2);
  assert.equal(g.birds[0],p);assert.equal(g.arena.key,'variant-null-rock-duel');
  assert.equal(p.percent,.28*p.hp);assert.equal(p.x,-1020);
  const b=g.foes[0];assert.equal(b.x,760);assert.ok(b.nullRock);assert.equal(b.hp,1200*g.tuning.eh);
  assert.equal(b.cpu,4);
  g.step();assert.equal(world(g).players.length,2);
  for(const [i,n] of [0,2,1,0].entries()){
    b.percent=b.hp*((i+1)*.20+.001);g.campaign.tick();
    assert.equal(g.count,i+1);assert.equal(g.arena.vents.length,n);
    assert.equal(b.buffs.Overcharge,[180,210,270,360][i]);
  }
  const fresh=battle(39,4),boss=fresh.foes[0];
  assert.ok(shellDamage(fresh,boss,boss.hp)<boss.hp);
  g.ko(b);g.campaign.tick();assert.equal(g.winner,0);
});
