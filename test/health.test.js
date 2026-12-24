import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match,profiles,UP,DOWN,LEFT,RIGHT,AIM_UP,AIM_DOWN} from '../src/match.js';
import {SoloMatch} from '../src/solo-match.js';
import {VersusMatch} from '../src/versus-match.js';
import {TrainingMatch} from '../src/training.js';
import {fighterSlot,presets} from '../src/battles.js';
import {world} from '../src/specials/world.js';
import {finishLaunch} from '../src/combat.js';
import {integrate} from '../src/movement.js';
import {takeItem,tickBuffs} from '../src/powerups.js';
import {createFlock,chooseRoute} from '../src/flock.js';
import {newVault} from '../src/rewards.js';
import {Playback,Recording} from '../src/replay.js';
import {stateCheck} from '../src/lockstep.js';

const near=(n,want)=>assert.ok(Math.abs(n-want)<1e-8,n+' vs '+want);
const hp=b=>b.hp-b.percent;
function solo(mode,index,hero='pigeon',phase=0){
  const g=new SoloMatch({mode,index,hero,level:'normal',part:'fight',intensity:5,phase,echo:0,deaths:0});
  g.cpu=()=>0;g.step();return g;
}
function versus(stocks=1){
  return new VersusMatch({slots:[fighterSlot('phoenix'),fighterSlot('pigeon',0,1)],
    mode:'battle',teams:false,maps:['main-forest'],rules:{...presets[3],stocks},history:[],seed:12});
}
function hit(g,b,o,damage=45){
  g.hit(o,b,damage,1,0,'pummel');
}
function outside(g,b,side){
  const a=g.arena;
  Object.assign(b,{x:side==='left'?a.bounds[0]-420:side==='right'?a.bounds[1]+420:a.center,
    y:side==='bottom'?3500-a.origin:side==='water'?2956-a.origin:0,floor:null,vx:0,vy:side==='water'?2:0});
  if(side==='water')assert.equal(a.exitZone(b),'HARBOR');
  g.freeze=0;g.step();
}

test('a lethal Stamina hit triggers the desktop Phoenix form once and gives no KO credit',()=>{
  const g=versus(),[p,o]=g.birds,w=world(g),a=w.players[0],seed=g.seed;
  const base={...profiles.phoenix},feet=[p.x,p.y];
  p.percent=p.hp-3;p.stun=17;p.double=false;a.phoenixAfterburnTimer=20;
  g.hit(o,p,45,1,0,'attack');
  assert.deepEqual([p.stocks,p.hp,p.percent,p.stun,p.double,p.respawn],[1,20,0,0,true,0]);
  assert.deepEqual([p.x,p.y],feet);
  assert.equal(p.size,.75);near(p.profile.speed,base.speed*1.35);near(p.profile.dealt,base.dealt*.8);
  assert.ok(a.phoenixRebornActive);near(a.outgoingDamageMultiplier(),.85*a.outgoingSizeDamageMultiplier());
  assert.equal(a.phoenixAfterburnTimer,0);
  assert.equal(g.freeze,8);assert.equal(g.arena.stage.shakeIntensity,18);
  assert.equal(w.particles.length,70);assert.equal(g.seed,seed);
  assert.equal(g.stats[1].damage,3);assert.equal(g.stats[1].kos,0);assert.equal(g.stats[0].falls,0);
  assert.ok(g.killFeed.some(x=>x.includes('REBORN FROM THE ASHES')));
  assert.ok(!g.killFeed.some(x=>x.includes('ELIMINATED')));
  assert.deepEqual(profiles.phoenix,base);
  for(let t=0;t<8;t++)g.step();
  assert.equal(g.ticks,0);assert.equal(g.winner,null);
  hit(g,p,o);g.freeze=0;g.step();
  assert.equal(g.winner,1);assert.equal(g.stats[1].kos,1);assert.equal(p.stocks,0);
  assert.equal(g.killFeed.filter(x=>x.includes('REBORN FROM THE ASHES')).length,1);
});

test('reborn Phoenix keeps its base tuning after buffs, actor refresh and a later Stamina stock',()=>{
  const g=versus(2),[p,o]=g.birds;
  takeItem(g,p,'Titan');takeItem(g,p,'Speed');p.percent=p.hp-1;hit(g,p,o);
  const speed=profiles.phoenix.speed*1.35;
  assert.equal(p.size,.75);near(p.profile.speed,speed);
  p.buffs.Titan=p.buffs.Speed=1;tickBuffs(g);near(p.profile.speed,speed);near(p.size,.75);
  p.percent=16;takeItem(g,p,'Health');assert.equal(hp(p),4); // Stamina keeps its own HP counter.
  Object.assign(p,{floor:null,y:-200,vy:-16,last:UP});
  integrate(g,p);near(p.vy,-11.5);
  hit(g,p,o,100);g.freeze=0;g.step();
  assert.equal(p.stocks,1);
  for(let i=0;i<82;i++)g.step();
  assert.ok(world(g).players[0].phoenixRebornActive);
  near(p.profile.speed,speed);near(p.size,.75);
  assert.equal(hp(p),g.rules.hp);
  p.invuln=0;p.percent=p.hp-3;hit(g,p,o);g.freeze=0;g.step();
  assert.equal(p.stocks,0);assert.equal(g.winner,1);
  assert.equal(versus().birds[0].size,1);
});

test('boss recovery at 44% and the lethal hit revival are independent, including a one-hit phase skip',()=>{
  for(const skip of [false,true]){
    const g=solo('rush',1),boss=g.foes[0],p=g.birds[0];
    if(!skip){
      boss.percent=boss.hp*.56;g.step();
      near(hp(boss),100);assert.ok(!boss.reborn);
      boss.percent=boss.hp-3;
    }
    hit(g,boss,p,500);g.freeze=0;g.step();
    assert.ok(boss.reborn);assert.equal(g.winner,null);
    near(hp(boss),skip?100:20);assert.ok(boss.percent>=0);
    assert.equal(g.bossRush.phase,3);
    takeItem(g,boss,'Health');near(hp(boss),skip?100:20);
    hit(g,boss,p,500);g.freeze=0;g.step();
    assert.equal(g.winner,0);
  }
});

test('trial hazards and Story allies can revive while a defeated reflection stays gone',()=>{
  const g=solo('trial',0,'phoenix'),p=g.birds[0];
  p.percent=p.hp-3;
  g.arena.stage.players[0].receiveExternalDamage(45);
  assert.equal(hp(p),20);assert.ok(p.reborn);assert.equal(g.winner,null);
  const s=solo('story',16,'pigeon'),ally=s.friends.find(b=>b.key==='phoenix');
  ally.percent=ally.hp-1;s.arena.hurt(s,ally,45,-10);
  assert.equal(hp(ally),20);assert.ok(ally.reborn);
  const relay=solo('story',39,'goose',2);
  for(const b of relay.foes)relay.ko(b);
  relay.freeze=0;relay.step();
  const enemy=relay.foes.find(b=>b.key==='phoenix');
  enemy.percent=enemy.hp-1;enemy.invuln=0;hit(relay,enemy,relay.birds[0]);
  relay.freeze=0;relay.step();
  assert.equal(enemy.stocks,0);assert.ok(!enemy.reborn);
});

test('HP arena exits cost 50 HP and restore control without awarding KOs for environmental deaths',()=>{
  const g=solo('rush',0),b=g.birds[0],o=g.foes[0];
  b.lastHit={id:o.id,tick:g.ticks};b.double=false;
  outside(g,b,'left');
  assert.deepEqual([b.stocks,hp(b),b.respawn,b.double,b.vx,b.vy],[1,62,0,true,0,0]);
  assert.equal(g.stats[o.id].kos,0);assert.equal(g.stats[0].falls,0);
  assert.ok(!g.arena.outside(b));assert.equal(g.winner,null);
  outside(g,b,'bottom');
  assert.equal(hp(b),12);assert.equal(g.stats[0].falls,1);assert.equal(g.feats[0].totals[7],1);
  outside(g,b,'right');
  assert.equal(b.stocks,0);assert.equal(g.stats[o.id].kos,0);
  assert.equal(g.winner,null); // An ally can finish this fight.
  const f=createFlock(newVault(),'pigeon',2);chooseRoute(f,'safe');
  const m=new SoloMatch(f);m.cpu=()=>0;outside(m,m.birds[0],'right');
  assert.equal(m.remaining,62);assert.equal(m.winner,null);
});

test('HP boundaries stop ordinary travel and push high fighters down with chip damage',()=>{
  const g=solo('rush',0),b=g.birds[0];
  b.x=g.arena.bounds[0]+10;b.vx=-4;g.step();
  near(b.x,g.arena.bounds[0]+90);assert.equal(hp(b),112);
  Object.assign(b,{x:0,y:-200-g.arena.origin,vy:-40,floor:null});
  g.step();near(b.percent,.85);near(b.y+g.arena.origin,-20);assert.ok(b.vy>0);
  assert.equal(b.stocks,1);
});

test('island voids and deep water are lethal, with Phoenix and Nectar Dash exceptions',()=>{
  for(const [mode,index,zone] of [['rush',2,'bottom'],['story',1,'water']]){
    const g=solo(mode,index),b=g.birds[0];
    outside(g,b,zone);assert.equal(b.stocks,0);
    const m=solo(mode,index,'phoenix'),p=m.birds[0];
    outside(m,p,zone);assert.equal(hp(p),20);assert.equal(p.stocks,1);
    assert.equal(m.winner,null);assert.ok(!m.arena.outside(p));
    outside(m,p,zone);assert.equal(p.stocks,0);
  }
  const h=solo('classic',6,'hummingbird'),b=h.birds[0];
  b.percent=b.hp-5;outside(h,b,'bottom');assert.equal(b.percent,0);assert.equal(b.stocks,1);
  for(const g of [versus(),new Match('local',1,['phoenix','eagle'])]){
    const p=g.birds[0],stocks=p.stocks;outside(g,p,'right');
    assert.equal(p.stocks,stocks-1);assert.ok(!p.reborn);
  }
});

test('Smash DI keeps launch rotation when the full-body offset hits a deck, wall or ceiling',()=>{
  const g=new Match('local'),b=g.birds[0];
  function launch(x,y,held,pressed=held){
    Object.assign(b,{x,y,last:held,pressed,vx:14,vy:-4,floor:null});
    finishLaunch(g,b,9);return [b.x,b.y];
  }
  const p={left:-120,right:120,y:0,h:30};
  g.arena.floors=[p];
  assert.deepEqual(launch(0,0,DOWN),[0,0]);const vy=b.vy;
  assert.deepEqual(launch(0,0,0),[0,0]);assert.ok(b.vy<vy);
  assert.deepEqual(launch(-161,20,RIGHT|AIM_DOWN),[-161,20]);
  assert.deepEqual(launch(161,20,LEFT),[161,20]);
  assert.deepEqual(launch(0,110,AIM_UP),[0,110]);
  assert.deepEqual(launch(0,0,RIGHT|DOWN,RIGHT),[7,0]);
  assert.deepEqual(launch(0,-30,UP,0),[0,-30]);
  assert.deepEqual(launch(0,-7,DOWN),[0,0]); // touching is legal
  p.y=180;assert.deepEqual(launch(0,0,DOWN),[0,7]);
  b.size=1.5;assert.deepEqual(launch(178,195,LEFT),[178,195]);
  g.arena.ceiling=80;const below=200-g.arena.origin;
  assert.deepEqual(launch(0,below,UP),[0,below]);
  const training=new TrainingMatch({stage:'main-battlefield',preset:4}),d=training.birds[1];
  Object.assign(d,{x:0,y:training.arena.main.y-4,vx:12,vy:3,floor:null});
  finishLaunch(training,d,10);near(d.y,training.arena.main.y-4);
});

test('Stamina replay seeks preserve Phoenix revival and revision 6 follows the previous simulation',()=>{
  const run={mode:'battle',teams:false,slots:[fighterSlot('eagle',8,0),fighterSlot('phoenix',6,1)],
    maps:['main-forest'],history:[],rules:{...presets[3],hp:50,seconds:45},seed:2};
  const g=new VersusMatch(run),recording=new Recording(g);
  for(let t=0;t<5000&&g.winner===null;t++){g.step();recording.capture(g,[0,0]);}
  assert.ok(g.birds[1].reborn);
  const {tape}=recording.finish(g,0),play=new Playback(tape);
  play.seek(play.length);play.seek(0);play.seek(play.length);
  assert.equal(stateCheck(play.game),stateCheck(g));
  // Recorded with c41ff87. Both CPUs use zero external input.
  const old=new Playback({...tape,revision:6,inputs:new Uint16Array(628*2),markers:[628]});
  old.seek(627);
  assert.ok(!old.game.birds[1].reborn);assert.equal(old.game.winner,null);
  old.game.step();assert.equal(old.game.winner,0);assert.equal(old.game.ticks,583);
  assert.deepEqual(old.game.stats.map(b=>b.damage),[51,16]);
});
