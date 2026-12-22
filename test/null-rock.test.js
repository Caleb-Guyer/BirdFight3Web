import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stages} from '../src/catalog.js';
import {RockSelector,canSelectRock} from '../src/null-selector.js';
import {SoloMatch} from '../src/solo-match.js';
import {CrowMinion} from '../src/specials/desktop.js';
import {advanceSwarm} from '../src/sudden-death.js';
import {Recording,Playback} from '../src/replay.js';
import {stateCheck} from '../src/lockstep.js';
import {normalBox} from '../src/hitboxes.js';
import {chooseSpecial} from '../src/cpu-kits.js';
import {VersusMatch} from '../src/versus-match.js';
import {world} from '../src/specials/world.js';
import {fighterSlot,presets} from '../src/battles.js';
import {SPECIAL,RIGHT,AIM_UP,AIM_DOWN} from '../src/match.js';
const NR='NULL_ROCK_VULTURE';
function play(conf={},key='vulture',skin=NR,stage='main-battlefield',cpu=0){
 return new VersusMatch({slots:[fighterSlot(key,cpu,0,skin),fighterSlot('eagle',0,1)],mode:'battle',maps:[stage],teams:false,history:[],rules:{...presets[0],...conf},seed:378})
}

function solo(mode){
  return new SoloMatch({mode,index:0,hero:'vulture',part:'fight',level:'normal',intensity:5,phase:0,echo:0},31,NR);
}

test('both codes require the unlocked form and keep local progress per slot',()=>{
  const vault={birds:['eagle','vulture'],owned:[]},selector=new RockSelector(),chosen=[];
  assert.equal(canSelectRock(vault,'vulture'),false);
  vault.owned.push(NR);
  assert.equal(canSelectRock(vault,'eagle'),false);
  assert.ok(canSelectRock(vault,'vulture'));
  function send(i,str,allowed=true){
    for(const dir of str)selector.direction(i,dir,allowed,()=>chosen.push(i));
  }
  send(0,'UUDDLR',false);send(0,'UU');send(1,'DDLR');send(0,'LDDLR');
  assert.deepEqual(chosen,[]);
  send(0,'UUDUUD');send(1,'UUDDLR');send(0,'DLR');
  assert.deepEqual(chosen,[1,0]);
  for(const key of 'NULL')selector.letter(key,false,()=>assert.fail());
  for(const key of 'abcNuLL')selector.letter(key,true,()=>chosen.push('online'));
  assert.deepEqual(chosen,[1,0,'online']);
});

test('Vulture transforms only with the Null Rock skin and all five moves use the boss kit',()=>{
  const normal=play({},'vulture','').birds[0];
  assert.ok(!normal.nullRock);
  for(const [way,dir,cd,allies,timer] of [
    ['neutral',0,600,7],['side',RIGHT,420,0,'nullRockLaserTimer'],
    ['up',AIM_UP,600,3,'nullRockLiftTimer'],['down',AIM_DOWN,540,0,'nullRockSpearTimer'],
    ['ultimate',0,510,15]
  ]){
    const g=play(),[b]=g.birds;
    assert.equal(b.size,3.6);assert.equal(b.hp,0);assert.equal(b.bossHealth,1000);
    assert.equal(g.names[0],'The Null Rock');
    if(way==='ultimate')b.ult=100;
    g.step(SPECIAL|dir);
    const w=world(g);
    assert.equal(b.cooldown[way==='ultimate'?'neutral':way],cd);
    assert.equal(b.ult,0);
    assert.equal(w.crowMinions.length,allies);
    if(timer)assert.ok(w.players[0][timer]>0);
    for(let i=0;i<150;i++)g.step();
  }
  const cpu=play({},'vulture',NR,undefined,9);
  cpu.special(...cpu.birds,'side');
  assert.deepEqual(cpu.birds[0].cooldown,{neutral:620,side:620,up:620,down:620});
});

test('boss attack reach follows facing and CPU specials respect the shared timer',()=>{
  const g=play({},'vulture',NR,undefined,8),[b,o]=g.birds;
  const m={data:{x:0,y:0,width:120,height:100},charge:0};
  for(const facing of [-1,1]){
    b.facing=facing;
    const box=normalBox(b,m);
    assert.equal(box.x,b.x+facing*58*b.size*.88);
    assert.equal(box.y,b.y-40*b.size-60*b.size*.08);
    assert.equal(box.w,120*b.size*.86);assert.equal(box.h,100*b.size*.88);
  }
  assert.equal(chooseSpecial(g,b,o),'neutral');
  g.special(b,o,'neutral');
  assert.equal(chooseSpecial(g,b,o),null);
  b.cooldown={};assert.equal(chooseSpecial(g,b,o),'side');
  b.rockCycle=3;b.henchmen=3;assert.equal(chooseSpecial(g,b,o),'neutral');
});

test('Void Shell gates incoming HP damage, summons reinforcements and ascends at 500 HP',()=>{
  const g=solo('rush'),[b]=g.birds,[o]=g.foes,w=world(g),actor=w.players[0],power=b.profile.dealt;
  assert.equal(b.hp,1000);
  for(const [hp,ticks,count] of [[840,135,2],[660,153,6],[500,220,11],[240,189,16]]){
    actor.nullRockInvincibilityTimer=0;
    g.hit(o,b,1200,1,-.5,'attack');
    assert.equal(actor.nullRockInvincibilityTimer,ticks);
    g.hit(o,b,1200,1,-.5,'attack');
    assert.equal(b.hp-b.percent,hp);assert.equal(b.stun,0);
    assert.equal(w.crowMinions.length,count);
    assert.equal(b.ascended,hp<=500);
  }
  assert.equal(b.title,'True Null Rock');assert.equal(b.size,3.6*1.18);
  assert.equal(b.profile.dealt,power*1.34);
  const v=play({hp:500}),[p,a]=v.birds;
  assert.equal(p.hp,500);
  v.hit(a,p,1000,1,-.5,'attack');
  assert.equal(p.hp-p.percent,240);assert.equal(p.rockPhase,4);
  assert.equal(p.ascended,false);
});

test('Null Rock resists shrink and returns from the void, while side ring-outs still count',()=>{
  const g=play(),[b]=g.birds;
  g.take(g.birds[1],'Shrink');assert.equal(b.size,3.6);assert.ok(!b.buffs.Shrink);
  b.floor=null;b.y=g.arena.main.y+300;g.step();
  assert.ok(b.recovering);assert.equal(b.rockShell,72);
  for(let i=0;i<48;i++)g.step();
  assert.ok(!b.recovering);assert.equal(b.stocks,3);assert.ok(b.floor);
  b.x=g.arena.bounds[1]+620;g.step();
  assert.equal(b.stocks,2);
});

test('Smash ignores percent and previous hits at time, clears summons and flies back on every stage',()=>{
  for(const {key} of stages){
    const g=play({hazards:false,items:false},'vulture',NR,key);
    g.stats[1].damage=450;g.birds[0].percent=240;
    g.special(...g.birds,'neutral');assert.equal(world(g).crowMinions.length,7);
    g.freeze=0;g.time=1;g.step();
    assert.equal(g.winner,null,key);assert.equal(g.freeze,12,key);
    assert.equal(world(g).crowMinions.length,0,key);
    assert.ok(g.sounds.commands.some(c=>c.clip==='bigwave'));
    assert.ok(g.birds.every(b=>b.stocks===1&&b.percent===300&&b.nest),key);
    for(let i=0;i<74;i++)g.step();
    assert.equal(g.winner,null,key);assert.equal(g.time,0,key);
    assert.ok(g.birds.every(b=>b.stocks===1&&b.invuln&&!b.nest),key);
  }
});

test('Stamina considers HP after stocks, and final simultaneous KOs use placement order',()=>{
  for(const [diff,tie] of [[.002,false],[.0009,true]]){
    const g=play({hp:300});
    g.birds[0].percent=diff;g.time=1;g.step();
    assert.equal(g.overtime,tie);
    if(tie)assert.ok(g.birds.every(b=>b.hp-b.percent===1&&b.stocks===1));
    else assert.equal(g.winner,1);
  }
  const h=play({hp:300});h.birds[0].percent=280;h.birds[1].stocks=2;h.time=1;h.step();
  assert.equal(h.winner,0);
  const v=play({stocks:1});
  v.birds[0].percent=40;v.stats[0].damage=500;
  for(const b of v.birds)b.x=5700;
  v.step();assert.equal(v.winner,1);
});

test('team stock totals take priority and only surviving teammates return to the nest',()=>{
  function teams(hp=0){
    const slots=['pigeon','eagle','penguin','turkey'].map((k,i)=>fighterSlot(k,0,i>>1));
    const g=new VersusMatch({...play({hp}).run,slots,teams:true});
    g.time=1;
    for(const [i,b] of g.birds.entries())b.stocks=[0,3,1,2][i];
    g.birds[0].respawn=72;
    return g;
  }
  const g=teams();
  g.birds[1].percent=87;g.step();
  assert.ok(g.smashTie);
  assert.deepEqual(g.birds.map(b=>b.stocks),[0,1,1,1]);
  const h=teams(300);h.step();assert.equal(h.birds[h.winner].side,1);
  const t=teams(300);t.birds[2].percent=100;t.birds[3].percent=200;t.step();
  assert.ok(t.smashTie);assert.deepEqual(t.birds.map(b=>b.stocks),[0,1,1,1]);
  assert.ok(t.birds.slice(1).every(b=>b.hp-b.percent===1));
});

test('the first neutral pair can hit either fighter and later waves add giants, ravens and void ravens',()=>{
  const g=play({},'penguin','');g.time=1;g.step();
  const stage=g.arena.stage,w=world(g);
  while(stage.suddenFrames<110)g.step();
  assert.equal(w.crowMinions.length,0);g.step();assert.equal(w.crowMinions.length,2);
  const [b]=g.birds,[c]=w.crowMinions;
  assert.equal(c.owner,null);b.invuln=0;c.x=b.x+3000;c.y=b.y+g.arena.origin-40;
  g.step();assert.ok(b.percent>300);assert.ok(!b.lastHit);
  for(const [frame,count] of [[1479,4],[3120,10],[4200,14]]){
    const before=w.crowMinions.length;
    stage.suddenFrames=frame-1;advanceSwarm(g);
    const fresh=w.crowMinions.slice(before);
    assert.equal(fresh.length,count);
    assert.equal(fresh.some(a=>a.variant===CrowMinion.VARIANT_VOID_RAVEN),frame>=3120);
  }
});

test('Classic ties reset to Smash while Boss Rush keeps its live combatants and health',()=>{
  const g=solo('classic');assert.equal(g.birds[0].hp,0);g.time=1;g.step();
  assert.ok(g.smashTie);assert.ok(g.birds.every(b=>!b.hp&&b.percent===300));
  const h=solo('rush'),[b]=h.birds;b.percent=19;h.time=1;h.step();
  assert.ok(h.overtime);assert.ok(!h.smashTie);assert.equal(h.freeze,30);
  assert.equal(h.birds[0],b);assert.equal(b.hp-b.percent,981);
});

test('a recorded Null Rock match plays through the nest return, escalating swarm and final KO',()=>{
  const g=play({seconds:1,hazards:false,items:false}),rec=new Recording(g);
  for(let i=0;i<6500&&g.winner===null;i++){
    const input=[i===0?RIGHT|SPECIAL:0,0];
    g.step(...input);rec.capture(g,input);
  }
  assert.ok(g.overtime&&g.arena.stage.suddenFrames>1800);
  assert.notEqual(g.winner,null);
  const r=new Playback(structuredClone(rec.finish(g,1).tape));
  r.seek(61);assert.ok(r.game.birds[0].nest&&r.game.birds[0].nullRock);
  r.seek(r.length);assert.equal(stateCheck(r.game),stateCheck(g));
});
