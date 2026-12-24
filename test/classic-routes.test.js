import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Journal} from '../src/progress.js';
import {SoloMatch} from '../src/solo-match.js';
import {ATTACK,DOWN,SPECIAL,RIGHT} from '../src/match.js';
import {Canvas} from '../src/art/canvas.js';

const fight=(hero,index,extra={})=>new SoloMatch({mode:'classic',index,hero,intensity:5,level:'normal',
  part:'fight',phase:0,echo:0,continues:0,deaths:0,...extra},348);
const disk=()=>({raw:null,getItem(){return this.raw;},setItem(k,v){this.raw=v;}});
const tick=(g,n)=>{for(let i=0;i<n;i++)g.step();};
function clearCourse(mask=0){
  const g=fight('turkey',0);
  g.birds[0].percent=50;
  g.ko(g.foes[0]);g.freeze=0;g.step(mask);
  assert.equal(g.wave,0);assert.equal(g.route.classicTurkeyFeastDecisionFrames,210);
  return g;
}

test('Turkey can eat, decline with a fresh Block, or let the 210-frame choice expire',()=>{
  const feast=clearCourse(),p=feast.birds[0],plate=feast.route.classicHarvestPlate;
  assert.equal(plate.x-feast.route.players[0].bodyCenterX(),150);
  for(let i=0;i<60&&feast.wave===0;i++)feast.step(RIGHT);
  assert.equal(feast.wave,1);
  assert.equal(p.percent,26);assert.equal(feast.route.classicRunScore,650);
  assert.equal(feast.route.classicTurkeyStuffedFrames,300);
  feast.step();assert.equal(p.size,p.baseSize*1.12);assert.ok(p.stuffed);
  const skip=clearCourse(DOWN),b=skip.birds[0],{speed,dealt}=b.baseProfile;
  skip.step(DOWN);assert.equal(skip.wave,0);
  skip.step();skip.step(DOWN);
  assert.equal(skip.wave,1);assert.equal(b.percent,50);
  assert.equal(skip.route.classicTurkeyFamineFrames,360);assert.equal(skip.route.classicRunScore,900);
  skip.step();assert.ok(Math.abs(b.profile.speed-speed*1.16)<1e-8);assert.ok(Math.abs(b.profile.dealt-dealt*1.1)<1e-8);
  skip.route.classicTurkeyFamineFrames=1;tick(skip,2);
  assert.equal(b.profile.speed,speed);assert.equal(b.profile.dealt,dealt);
  const timer=clearCourse();tick(timer,209);assert.equal(timer.wave,0);
  timer.step();assert.equal(timer.wave,1);assert.equal(timer.route.classicRunScore,900);
  assert.equal(timer.route.classicHarvestPlate,null);
});

test('The Devourer eats offerings, loses a meal to a trap and collapses the outer tables',()=>{
  const g=fight('turkey',7),r=g.route,b=g.foes[0];
  g.ticks=330+44-g.introFrames;g.step();
  const plate=r.classicHarvestPlate;
  r.positionClassicBirdOnSurface(r.players[1],plate.x,plate.y+40,false);
  g.step();assert.equal(r.classicDevourerMeals,1);
  b.stocks=2;g.step();assert.equal(r.classicDevourerSuctionPhaseActive,true);
  r.players[0].turkeyFeastTraps.push({x:r.players[1].bodyCenterX(),y:r.players[1].bodyBottomY()});
  r.tick(0);
  assert.equal(r.classicDevourerMeals,0);assert.equal(b.stun,48);assert.equal(r.classicRunScore,1100);
  const n=g.arena.floors.length;
  b.stocks=1;g.step();assert.equal(g.arena.floors.length,n-2);
  assert.ok(r.classicDevourerFinalPhaseActive);
});

function toss(chick,point){
  Object.assign(chick,{x:point.x-chick.width/2,y:point.y-chick.height/2,thrownFrames:12});
}
test('Veterans answer the first call, normal strikes and thrown chicks open cages, and a crest survives reload',()=>{
  const intro=fight('rooster',0);
  assert.equal(intro.route.chickMinions.length,1);
  intro.ko(intro.foes[0]);intro.freeze=0;intro.step();
  assert.equal(intro.route.chickMinions.length,2);assert.equal(intro.route.classicRunScore,500);
  const store=disk(),j=new Journal(store);
  j.enterCode('FEATHERDEV');
  const run=j.start('classic',3,'rooster');
  const g=new SoloMatch(run),r=g.route,first=r.classicRoosterCages[0];
  assert.equal(r.chickMinions.length,2);
  r.positionClassicBirdOnSurface(r.players[0],first.x,first.y+40,true);
  g.step(ATTACK);assert.equal(first.health,2);assert.equal(first.hitCooldown,16);
  for(const cage of [...r.classicRoosterCages]){
    toss(r.chickMinions[0],cage);r.tick(0);
  }
  assert.equal(r.classicRoosterCagesRescued,3);
  assert.equal(r.classicRoosterMorale,1);
  assert.equal(r.classicBonusCoins,20);
  g.finish(true,'Cleared');j.resolve(run,g);
  const restored=new Journal(store).data.classic.runs.rooster;
  assert.equal(restored.index,4);assert.equal(restored.morale,1);assert.equal(restored.bonus,20);
  const next=new SoloMatch(restored);next.step();
  assert.ok(next.route.chickMinions.every(c=>c.classicMoraleApplied===1));
});

test('Morale buffs veterans once, Dawn Guard revives only the first loss and later losses empower the hunter',()=>{
  const g=fight('rooster',4,{morale:3}),r=g.route;
  g.step();const chick=r.chickMinions[0],hunter=r.players[1];
  const speed=chick.speed,life=chick.maxLife,size=hunter.sizeMultiplier;
  assert.equal(chick.classicMoraleApplied,3);assert.equal(chick.knockbackTakenMultiplier,.72);
  g.step();assert.equal(chick.speed,speed);assert.equal(chick.maxLife,life);
  for(const other of r.chickMinions.slice(1))other.x=chick.x+800;
  const strike=()=>r.world.run(()=>hunter.attackChicks(chick.x,chick.y,5,5,120,1,{verticalLaunchScaleFor:()=>1}));
  strike();assert.ok(r.classicRoosterReviveUsed);assert.equal(chick.life,life);
  assert.equal(r.classicRoosterHunterCaptures,0);
  strike();assert.equal(r.classicRoosterHunterCaptures,1);
  assert.ok(!r.chickMinions.includes(chick));r.tick(0);assert.ok(hunter.sizeMultiplier>size);
});

test('Brood Recall prevents capture, missed recalls produce rescue cages and three bells break the eclipse',()=>{
  const saved=fight('rooster',7);saved.foes[0].stocks=2;saved.step(DOWN|SPECIAL);
  assert.ok(saved.route.classicBroodbreakerCaptureResolved);assert.equal(saved.route.chickMinions.length,3);
  const g=fight('rooster',7),r=g.route;
  g.foes[0].stocks=2;g.step();
  for(let i=1;i<90;i++)r.tick(0);
  assert.equal(r.chickMinions.length,1);assert.equal(r.classicRoosterCages.length,2);
  for(const c of [...r.classicRoosterCages]){
    assert.ok(c.shadow);toss(r.chickMinions[0],c);r.tick(0);
  }
  assert.equal(r.chickMinions.length,3);
  g.foes[0].stocks=1;r.tick(0);assert.equal(r.classicDawnBells.length,3);
  for(const bell of r.classicDawnBells){toss(r.chickMinions[0],bell);r.tick(0);}
  assert.ok(r.classicBroodbreakerEclipseBroken);assert.equal(g.foes[0].stun,42);
  assert.equal(g.foes[0].size,1.16);
});

test('Optional rift anchors persist through a continue and cannot pay twice',()=>{
  const store=disk(),j=new Journal(store),run=j.start('classic',0,'razorbill');
  j.data.coins=200;
  const g=new SoloMatch(run),r=g.route,anchor=r.classicRiftAnchors[0];
  r.positionClassicBirdOnSurface(r.players[0],anchor.x,anchor.y+40,true);g.step(ATTACK);
  assert.ok(anchor.closed);
  j.forfeitClassic(run,g);
  const saved=new Journal(store),again=saved.data.classic.runs.razorbill;
  assert.equal(again.bonus,15);assert.equal(again.seals,1);assert.equal(again.score,1500);
  saved.decideContinue(again,true);
  const retry=new SoloMatch(again);retry.step(ATTACK);
  assert.ok(retry.route.classicRiftAnchors[0].closed);assert.equal(retry.route.classicBonusCoins,0);
});

test('Timed courses pay only earned objectives and Seam Warden wins on time',()=>{
  const store=disk(),j=new Journal(store);j.enterCode('FEATHERDEV');
  for(const hero of ['hummingbird','roadrunner','grinchhawk','vulture','opiumbird','titmouse','heisenbird']){
    const run=j.start('classic',6,hero),g=new SoloMatch(run);
    g.time=1;g.step();
    assert.equal(g.winner,0,hero);
    assert.ok(g.count<g.total);assert.ok(g.route.expired);
    if(hero==='roadrunner')assert.equal(g.route.classicRoadrunnerRunRank,'C');
    j.resolve(run,g);j.resolve(run,g);
    assert.equal(run.index,7);
    assert.equal(run.bonus,g.route.classicBonusCoins);
    assert.equal((run.bolts|run.blossoms)&64,0);
    assert.ok(run.score>0);
  }
  for(const [hero,index] of [['mockingbird',5],['razorbill',5],['razorbill',6],['penguin',6]]){
    const g=fight(hero,index);g.time=1;g.step();
    assert.equal(g.winner,1,hero);assert.equal(g.overtime,false);
  }
});

test('Rooftop falls cost HP, relay targets persist into sudden death and objective stocks can run out',()=>{
  const g=fight('pigeon',6),p=g.birds[0];p.y=5000;g.ko(p);assert.equal(p.percent,50);
  tick(g,31);assert.equal(p.percent,50);
  g.time=1;g.step();assert.ok(g.overtime);assert.equal(g.winner,null);
  for(const target of g.foes)target.percent=target.hp;
  g.freeze=0;g.step();
  assert.equal(g.winner,0);assert.equal(g.route.classicBonusCoins,75);
  assert.equal(g.route.classicRunScore,7500);
  const defense=fight('turkey',6);defense.ko(defense.birds[0]);defense.freeze=0;defense.step();
  assert.equal(defense.winner,1);
});

const bosses=[
  ['mockingbird','MaestroNotes','CharlesBossReversalTimer',60,42],
  ['razorbill','SeamShards','SeamreaverGuardTimer',60,58],
  ['grinchhawk','BellkeeperProjectiles','BellkeeperReversalTimer',60,48],
  ['vulture','DebtProjectiles','DebtEngineReversalTimer',140,50],
  ['opiumbird','OpiumForecastProjectiles'],
  ['titmouse','OldOwlProjectiles','OldOwlReversalTimer',140,46],
  ['heisenbird','BlueSkyProjectiles','BlueSkyReversalTimer',200,48]
];
test('Stamina bosses guard or reverse close hits and the Still King protects three certainty seals',()=>{
  for(const [hero,,timer,damage,frames] of bosses){
    const g=fight(hero,7),r=g.route,[p,b]=g.birds;
    g.step();Object.assign(b,{x:p.x+80,y:p.y,invuln:0});
    const scale=()=>r.classicStaminaBossIncomingDamageScale(r.players[1]),before=scale();
    if(timer){
      g.hit(p,b,damage,2,.7,'attack',{native:true,dealt:0});
      assert.equal(r['classic'+timer],frames,hero);
      assert.ok(scale()<before,hero);
    }else{
      assert.equal(before,.1);
      for(const seal of r.classicOpiumCertaintySeals){
        r.positionClassicBirdOnSurface(r.players[0],seal.x,seal.y+40,true);
        r.tick(ATTACK);for(let i=0;i<10;i++)r.tick(0);
      }
      assert.equal(scale(),1.18);
    }
  }
});

test('All seven stamina fights render their own projectiles and attack through all three movements',()=>{
  const ctx=new Proxy({measureText(){return {width:90};}},{get:(o,k)=>o[k]??((...args)=>{
    for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),k);
  })});
  const canvas=new Canvas(ctx,true);
  for(const [hero,shots] of bosses){
    const g=fight(hero,7),r=g.route,[p,b]=g.birds;
    g.cpu=()=>0;
    for(const [i,damage] of [0,.5,.8].entries()){
      b.percent=b.hp*damage;
      const seen=new Set();
      for(let t=0;t<380;t++){
        Object.assign(p,{x:g.arena.center,y:g.arena.main.y,floor:g.arena.main,percent:0,stun:0,invuln:0});
        g.freeze=0;g.step();
        for(const shot of r['classic'+shots])if(shot.phase===i)seen.add(shot);
        if(t%20===0){canvas.save();r.draw(canvas);r.drawActor(canvas,b);canvas.restore();}
      }
      assert.equal(r.classicStaminaBossMovement(),i+1,hero);
      assert.ok(seen.size,hero+' '+i);
      assert.equal(g.shocks.length,0);
    }
  }
});
