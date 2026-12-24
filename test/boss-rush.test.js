import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SoloMatch} from '../src/solo-match.js';
import {profiles} from '../src/match.js';
import {world} from '../src/specials/world.js';
import {tickItems} from '../src/supplies.js';
import {takeItem} from '../src/powerups.js';
import {Journal,rankFor,rushTime,bestRush} from '../src/progress.js';
import {rush} from '../src/episodes.js';
import {drive,rushStyle} from './pilot.js';

const disk=()=>({raw:null,getItem(){return this.raw;},setItem(k,v){this.raw=v;}});
const run=(index,hero='pigeon')=>({mode:'rush',level:'normal',index,hero,part:'fight',
  phase:0,echo:0,deaths:0,intensity:5,elapsed:0});
function open(index,hero){
  const m=new SoloMatch(run(index,hero),8);
  m.cpu=()=>0;
  m.step();
  return m;
}
function phase(m,ratio){
  for(const b of m.foes)if(b.stocks)b.percent=b.hp*(1-ratio);
  m.freeze=0;m.step();
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
test('Boss Rush orders allies before foes and uses authored stamina, role scales, CPU and arena twists',()=>{
  const teams=[['eagle','vulture','hummingbird'],['phoenix'],['bat','pelican'],['raven','titmouse','raven'],
    ['phoenix','vulture','opiumbird'],['eagle','phoenix','vulture'],['bat','raven','raven']];
  const sizes=[[1,1.04,1.18,.98],[1,1.05],[1.35,1.02*1.35,1.22*1.35],[1,1.04,1.04,1.06],
    [1,1,1.14,1.04],[1,1.04,1,1.55],[1,1.02,1.04,1.34]];
  const times=[95,100,95,105,110,120,125];
  const drops=[['Thermal','Thermal'],['Titan','Overcharge','Titan','Overcharge'],['Health','Speed','Health'],
    ['Neon','Shrink','Neon'],['Vine','Vine'],['Titan','Overcharge','Health'],['Neon','Shrink','Neon','Overcharge']];
  for(const [i,e] of rush.entries()){
    const m=new SoloMatch(run(i),8),p=m.birds[0];
    assert.equal(m.time,times[i]*60);
    assert.equal(p.hp,112);
    assert.deepEqual(m.birds.slice(1).map(b=>b.key),teams[i]);
    assert.deepEqual(m.birds.map(b=>b.size),sizes[i]);
    assert.ok(m.birds.every(b=>b.floor&&b.y===b.floor.y&&b.stocks===1&&b.ult===0));
    for(const [slot,f] of [...(e.allies||[]),...e.enemies].entries()){
      const b=m.birds[slot+1],boss=f.title.includes('Boss:');
      assert.equal(b.skinKey,f.skinKey);
      assert.equal(b.cpu,e.cpuLevel-(boss?3:0));
      close(b.hp,f.health*(boss?.94*.72:1));
    }
    m.step();
    assert.deepEqual(m.items.map(p=>p.kind),drops[i]);
    assert.equal(m.arena.stage.windVents.length,i===0?6:m.arena.data.vents.length);
    if(i===4)assert.equal(m.arena.stage.nectarNodes.length,5);
    assert.equal(m.bossRush.phase,1);assert.ok(m.killFeed.includes(m.bossRush.current.line));
  }
  const m=open(0),v=m.foes[0];
  close(v.profile.dealt,profiles.vulture.dealt*1.34*.97*.84*1.06*1.10);
  close(v.profile.speed,profiles.vulture.speed*1.04*.98*.88*1.02*1.12);
  close(m.birds[0].profile.dealt,profiles.pigeon.dealt*1.05*1.10);
  close(open(1).birds[0].profile.dealt,profiles.pigeon.dealt*1.05*1.6);
  close(open(2).birds[0].profile.dealt,profiles.pigeon.dealt*1.05*1.4);
  for(const lead of ['penguin','roadrunner','shoebill','titmouse']){
    const g=open(6,lead);
    assert.ok(g.foes[0].noUlt);assert.ok(!g.friends.some(b=>b.noUlt));
  }
});

test('round-wide effects keep their timers, respect stronger pickups and do not add missing-health damage',()=>{
  function strike(percent){
    const m=open(1),p=m.birds[0],b=m.foes[0];
    p.percent=percent;
    m.hit(p,b,25,0,0,'pummel');
    return b.percent;
  }
  assert.ok(strike(0)>0);
  close(strike(0),strike(90));
  const m=open(6),p=m.birds[0],a=world(m).players[0];
  a.specialCooldown=250;takeItem(m,p,'Rage');
  tickItems(m,180);
  assert.ok(p.buffs.Rage>420&&p.buffs.Overcharge>300);
  close(p.profile.dealt,p.baseProfile.dealt*2);assert.equal(a.specialCooldown,250);
  takeItem(m,p,'Neon');
  assert.equal(p.buffs.Neon,180);assert.equal(p.buffs.Speed,360);
  close(p.profile.speed,p.baseProfile.speed*2.4);close(p.profile.dealt,p.baseProfile.dealt*1.35);
  takeItem(m,p,'Speed');close(p.profile.speed,p.baseProfile.speed*1.7);
  takeItem(m,p,'Overcharge');assert.equal(a.specialCooldown,0);assert.ok(p.buffs.Overcharge>300);
});

test('Skybreaker measures the entire council, divides its hit and resets only the surviving enemies',()=>{
  const m=open(0),p=m.birds[0],w=world(m),[v,h]=m.foes;
  p.percent=85;v.percent=v.hp*.50;
  m.step();assert.equal(m.bossRush.phase,1);
  w.players[0].specialCooldown=400;
  phase(m,.62);
  assert.equal(m.remaining,80);assert.equal(p.buffs.Overcharge,120);
  assert.equal(w.players[0].specialCooldown,0);assert.equal(m.friends[0].buffs.Rage,140);
  for(const b of m.foes)close(b.percent,b.hp*.38+9*w.players[b.id].incomingDamageMultiplier()*b.profile.taken);
  assert.ok(m.items.some(p=>p.kind==='Neon'&&p.x===1200));
  m.ko(v);m.freeze=0;w.players[h.id].specialCooldown=240;m.step();
  assert.equal(m.bossRush.phase,3);assert.equal(h.buffs.Rage,240);
  assert.equal(w.players[h.id].specialCooldown,0);assert.equal(v.buffs.Rage,undefined);
  assert.ok(m.arena.stage.flashAlpha>=.65);
  assert.equal(m.shocks.length,0);
});

test('rebirth is a single 100 HP floor, followed by the second flame and its supply pair',()=>{
  const m=open(1),b=m.foes[0],a=world(m).players[b.id];
  phase(m,.45);assert.equal(m.bossRush.phase,1);
  a.specialCooldown=900;
  phase(m,.44);close(b.hp-b.percent,100);assert.equal(m.freeze,0);
  assert.equal(b.buffs.Overcharge,180);assert.equal(a.specialCooldown,0);
  assert.ok(m.arena.stage.shakeIntensity>=30);assert.ok(!b.invuln);
  phase(m,.4);close(m.bossRush.ratio,.4);
  phase(m,.18);assert.equal(m.bossRush.phase,3);
  assert.deepEqual(m.items.slice(-2).map(p=>p.kind),['Health','Speed']);
  phase(m,.12);assert.equal(m.items.length,6);
  assert.equal(m.alerts.size,3);
});

test('Titan Dock removes exactly the port and starboard rigging from every collision view',()=>{
  const m=open(2),a=m.arena,w=world(m),stage=a.stage;
  const platform=a.floors.find(p=>p.right<-300&&p.y===-390);
  const p=m.birds[0];Object.assign(p,{x:(platform.left+platform.right)/2,y:platform.y,floor:platform});
  const count=n=>assert.deepEqual([a.floors.length,stage.platforms.length,w.platforms.length],[n,n,n]);
  count(10);phase(m,.68);count(7);
  assert.equal(p.floor,null);assert.ok(!a.floors.includes(platform));
  assert.equal(m.items.at(-1).kind,'Titan');assert.ok(a.floors.includes(a.main));
  phase(m,.34);count(4);assert.equal(m.foes[0].buffs.Rage,300);
  assert.equal(m.items.at(-1).kind,'Health');
  assert.equal(open(2).arena.floors.length,10);
});

test('Parliament uses the opposing edge pairs every 361 simulation ticks',()=>{
  const m=open(3),w=world(m);
  assert.deepEqual(w.crowMinions.map(c=>c.prevX),[1200,2200,3200]);
  assert.ok(w.crowMinions.every(c=>c.age===1));
  m.ticks=359-m.introFrames;m.step();assert.equal(w.crowMinions.length,3);
  m.step();
  const wave=w.crowMinions.slice(3);
  assert.ok([4,6].includes(wave.length));
  for(let i=0;i<wave.length;i+=2){
    assert.ok(wave[i].vx>0&&wave[i+1].vx<0);
    assert.equal(wave[i].owner,null);assert.equal(wave[i+1].owner,null);
  }
  assert.ok(m.killFeed.includes('MUTATOR: Crow surge wave!'));
});

test('Carrion lets a surviving ally own the rescue flight and secure a team win',()=>{
  const m=open(4),w=world(m);
  m.ko(m.birds[0]);phase(m,.58);
  assert.equal(m.winner,null);assert.equal(m.remaining,0);
  assert.equal(w.crowMinions.length,3);assert.equal(w.chickMinions.length,3);
  assert.ok([...w.crowMinions,...w.chickMinions].every(c=>c.owner===w.players[1]));
  phase(m,.18);assert.deepEqual(m.items.slice(-2).map(p=>p.kind),['Titan','Health']);
  for(const b of m.foes)m.ko(b);
  m.freeze=0;m.step();assert.equal(m.winner,0);
});

test('Null Roc and the EX Raven use separate health gates, reinforcements and final rallies',()=>{
  for(const i of [5,6]){
    const m=open(i),ex=i===6,w=world(m),b=m.foes[0],a=w.players[b.id],p=m.birds[0];
    assert.equal(b.key,ex?'raven':'vulture');assert.ok(!b.nullRock);
    assert.equal(m.arena.main.right-m.arena.main.left,ex?1000:1800);
    const gates=ex?[.82,.6,.38,.16]:[.78,.58,.34,.14];
    assert.deepEqual(m.bossRush.gates,gates);
    assert.ok(ex?p.buffs.Overcharge>=140:p.buffs.Overcharge===120);
    const damage=ex?[18,26,34]:[22,28,36];
    const share=n=>n*b.profile.taken*a.incomingDamageMultiplier();
    phase(m,gates[0]);close(b.percent,b.hp*(1-gates[0])+share(damage[0]));
    a.specialCooldown=810;
    phase(m,gates[1]);assert.equal(a.specialCooldown,0);
    assert.ok(ex?b.buffs.Rage>=420:b.buffs.Rage===360);assert.ok(m.arena.stage.flashAlpha>0);
    phase(m,gates[2]);assert.equal(w.crowMinions.length,ex?8:6);assert.equal(w.chickMinions.length,3);
    close(b.percent,b.hp*(1-gates[2])+share(damage[1]));
    p.percent=70;phase(m,gates[3]);
    assert.equal(m.remaining,ex?124:118);assert.ok(ex?p.buffs.Rage>=360:p.buffs.Rage===320);
    close(b.percent,b.hp*(1-gates[3])+share(damage[2]));
    assert.equal(m.freeze,ex?16:14);assert.equal(w.crowMinions.length,ex?20:16);
    assert.equal(w.chickMinions.length,6);assert.equal(m.items.length,13);
    assert.deepEqual(m.items.slice(-5).map(p=>p.kind),['Health','Speed','Rage','Overcharge','Titan']);
    assert.equal(m.winner,null);assert.equal(m.bossRush.phase,5);
    m.freeze=0;m.step();assert.equal(m.items.length,13);
  }
});

test('Void Sovereign uses Raven moves, with no generic shock columns or free Ultimate meter',()=>{
  const g=new SoloMatch(run(6),8),moves=new Set(),b=g.foes[0];
  for(let i=0;i<12000&&g.winner===null;i++){
    g.step(drive(g,g.birds[0],i,rushStyle(6)));
    assert.equal(g.shocks.length,0);
    if(b.lastSpecialTick===g.ticks&&b.cast)moves.add(b.cast.name);
  }
  assert.ok(moves.has('Black Quill'));assert.ok(moves.has('Nevermore'));
  assert.equal(g.winner,0);
});

test('repair stocks, EX retries and verified match payouts survive reload without paying stale results',()=>{
  const store=disk();let j=new Journal(store),r=j.start('rush',0,'eagle');
  for(let i=0;i<6;i++){
    const m=new SoloMatch(r),balance=j.data.coins;m.finish(true,'Clear');
    j.resolve(r,m,360);j.resolve(r,m,360);
    assert.equal(j.data.coins-balance,[140,120,130,140,140,140][i]);
    assert.equal(r.index,i+1);
  }
  j=new Journal(store);r=j.data.rush.runs.eagle;
  const fail=new SoloMatch(r);fail.ticks=90;
  assert.equal(j.forfeitRush(r,fail),true);assert.equal(j.forfeitRush(r,fail),false);
  assert.equal(r.deaths,1);assert.equal(r.index,6);
  j=new Journal(store);r=j.data.rush.runs.eagle;
  const m=new SoloMatch(r),balance=j.data.coins;
  m.finish(true,'EX');j.resolve(r,m,600);
  assert.equal(j.data.coins-balance,140+440);assert.equal(j.data.coins,1390);
  assert.equal(r.elapsed,6*360+90+600);
  assert.equal(r.rank,'A');assert.equal(r.payout,440);
  assert.deepEqual(new Journal(store).data.rush.records.eagle,{clears:1,rank:'A',best:r.elapsed,ex:true,perfect:false});
  const next=j.start('rush',0,'eagle'),old=new SoloMatch(next),newer=j.start('rush',0,'eagle');
  old.finish(true,'Stale');j.resolve(next,old);
  assert.equal(newer.index,0);assert.equal(j.data.coins,balance+580);
  for(let n=0;n<3;n++)assert.ok(j.forfeitRush(newer,new SoloMatch(newer),30));
  assert.equal(newer.part,'out');assert.ok(!new Journal(store).data.rush.runs.eagle);
});

test('rank takes priority over elapsed time, including at the EX time boundary',()=>{
  assert.equal(rushTime(510*60),'8:30.00');assert.equal(rushTime(90),'0:01.50');
  assert.equal(rankFor(510*60,0,true),'S');assert.equal(rankFor(510*60+1,0,true),'A');
  assert.equal(rankFor(630*60+1,0,true),'B');assert.equal(rankFor(780*60+1,2,false),'C');
  assert.equal(bestRush({eagle:{rank:'A',best:19800},bat:{rank:'S',best:20000},pigeon:{rank:'S',best:21000}})[0],'bat');
});
