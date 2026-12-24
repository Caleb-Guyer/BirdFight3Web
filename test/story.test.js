import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Journal,missions,levels} from '../src/progress.js';
import {SoloMatch} from '../src/solo-match.js';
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

test('all mission checkpoints use the authored CPU levels, tuning and stable objective surfaces',()=>{
  for(const [index,e] of missions.entries())for(const [i,p] of e.phases.entries())for(const level of levels){
    const g=battle(index,i,{level}),t=e.difficulty[level];
    assert.equal(g.goal,p.label);
    assert.equal(g.hold,t.hold);
    if(g.timed)assert.equal(g.time,t.ticks[i]);
    const base={easy:3,normal:5,hard:7}[level];
    for(const b of g.birds.slice(1))assert.equal(b.cpu,b.boss?base-1:base,e.id+' '+b.title);
    if(!g.finalCore)assert.equal(g.birds[0].hp,110*t.hp);
    if(g.targetPoint){
      const m=g.targetPoint;
      assert.ok(m.floor&&m.floor.left<m.x&&m.floor.right>m.x&&m.floor.y===m.y,e.id);
    }
  }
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
