import { drive, tilt, jab, special, rushStyle } from './pilot.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {story,classic,rush,scenes,prologue,epilogue,swift,heavy} from '../src/episodes.js';
import {birds,stages} from '../src/catalog.js';
import {Journal,SAVE_KEY,missions,encounter,pages,levels,rankFor} from '../src/progress.js';
import {claim} from '../src/rewards.js';
import {journeys} from '../src/adventure.js';
import {SoloMatch,fightPlan} from '../src/solo-match.js';
import {soloHud} from '../src/solo-art.js';
import {world} from '../src/specials/world.js';
import {ATTACK,UP,RIGHT,LEFT,SPECIAL,DOWN,AIM_DOWN,GRAB} from '../src/match.js';
const memory=()=>{
  const entries=new Map();
  return {getItem:k=>entries.get(k)??null,setItem:(k,v)=>entries.set(k,v)};
};
const spec=(mode,index=0,hero='pigeon',phase=0)=>({mode,index,hero,part:'fight',intensity:5,level:'normal',phase,echo:0,deaths:0});
const win={winner:0,ticks:3000,remaining:80,time:2400,count:4};
const loss={...win,winner:1};
const tick=(m,n,mask=0)=>{for(let i=0;i<n&&m.winner===null;i++)m.step(mask);};
const asset=file=>assert.ok(statSync('assets/'+file).size>1000,file);
test('Story and Classic objectives show the camera map and all seven stamina bosses show their own phase and HP',()=>{
  const labels=[];
  const c=new Proxy({},{
    get:(o,k)=>o[k]??((...args)=>{
      for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),k);
      if(k==='fillText')labels.push(args[0]);
    })
  });
  let bosses=0,maps=0;
  function check(g){
    const boss=g.foes[0]?.staminaBoss&&g.foes[0];
    if(boss){boss.percent=25;bosses++;}
    if(g.job)maps++;
    for(const [w,h] of [[1440,900],[844,390],[390,844]]){
      labels.length=0;
      const top=soloHud(c,w,h,g,w<1000,{x:0,y:-265,scale:.3});
      assert.equal(top>0,!!(g.story||g.job));
      if(boss){
        assert.ok(labels.includes(Math.ceil(boss.hp-25)+' / '+Math.round(boss.hp)+' HP'));
        assert.ok(labels.some(s=>/^(Forecast|Account|Chime|Prophecy|Division|Movement) 1 \/ 3$/.test(s)));
      }
    }
  }
  for(const b of birds)for(let i=0;i<8;i++)check(new SoloMatch(spec('classic',i,b.key),31));
  assert.equal(bosses,7);assert.equal(maps,23);
  for(const [i,m] of missions.entries())for(const phase of m.phases.keys())
    check(new SoloMatch(spec('story',i,m.choices[0],phase),31));
});
test('all authored missions, routes, bosses, dialogue frames and books are present',()=>{
  assert.equal(story.length,12);assert.equal(new Set(missions.map(m=>m.id)).size,40);
  assert.equal(Object.keys(scenes).length,81);
  assert.equal(Object.values(scenes).flatMap(s=>s.lines).length,854);
  assert.equal(new Set(missions.flatMap(m=>m.phases.map(p=>p.objective))).size,8);
  for(const s of Object.values(scenes)){
    s.lines.forEach((l,i)=>{asset('story/'+s.id+'-'+i+'.jpg');if(l.song)asset('audio/'+l.song);});
    asset('audio/'+s.musicCue);
  }
  for(const p of [...prologue,...epilogue])asset('story/'+p.illustration+'.jpg');
  for(const [index,m] of missions.entries()){
    assert.ok(m.choices.length&&scenes[m.preSceneId]&&scenes[m.postSceneId]);
    for(const hero of m.choices)for(const part of ['pre','post'])
      assert.ok(pages({...spec('story',index,hero),part}).length);
    for(const d of levels)assert.equal(m.difficulty[d].ticks.length,m.phases.length);
  }
  assert.equal(Object.keys(classic).length,23);
  for(const {key} of birds){
    const route=classic[key];assert.equal(route.rounds.length,8);assert.equal(route.rounds.filter(e=>e.bonus).length,1);
    for(const p of pages({...spec('classic',7,key),part:'ending'})){
      asset('story/'+p.art+'.jpg');asset('audio/'+p.song);
    }
  }
  assert.equal(rush.length,7);assert.equal(rush.at(-1).stage,'variant-void-crown');
  const all=[...missions,...rush,...Object.values(classic).flatMap(r=>r.rounds),swift,heavy];
  for(const e of all)assert.ok(stages.some(s=>s.key===e.stage),e.name||e.title);
});
test('Story restores the active page, choice, difficulty and phase without advancing locked missions',()=>{
  const disk=memory(),j=new Journal(disk);
  assert.throws(()=>j.start('story',1,'goose','hard'));
  assert.throws(()=>j.start('story',0,'eagle'));
  const r=j.start('story',0,'pigeon','easy');
  r.line=3;j.save();
  const restored=new Journal(disk);
  assert.deepEqual(restored.data.story.runs.dead_air,r);
  restored.advanceScene(restored.data.story.runs.dead_air);
  const a=new Journal(disk),run=a.data.story.runs.dead_air;
  assert.equal(run.part,'pre');a.advanceScene(run);assert.equal(run.part,'fight');
  run.phase=1;a.save();a.resolve(run,loss);
  assert.equal(new Journal(disk).data.story.runs.dead_air.phase,1);
  a.resolve(run,win);assert.equal(run.part,'post');a.advanceScene(run);
  assert.equal(a.data.coins,50);assert.deepEqual(a.data.story.cleared,['dead_air']);
  const h=a.start('story',1,'goose','hard');a.advanceScene(h);
  assert.deepEqual(new Journal(disk).data.story.runs.harbor_lock,h);
  const replay=a.start('story',0,'pigeon');a.setPart(replay,'post');a.advanceScene(replay);
  assert.equal(a.data.coins,50);assert.equal(a.data.story.last,'harbor_lock');
});
test('Pigeon can clear Dead Air using controls and reload at Harbor Lock',()=>{
  const disk=memory(),j=new Journal(disk),r=j.start('story',0,'pigeon');
  j.advanceScene(r);j.advanceScene(r);
  const game=new SoloMatch(r),player=game.birds[0];
  for(let i=0;i<3000&&game.winner===null;i++){
    game.step(drive(game,player,i,{...special,range:175,approach:280}));
  }
  assert.equal(game.winner,0);
  j.resolve(r,game);assert.equal(r.part,'post');j.advanceScene(r);
  const reloaded=new Journal(disk);
  assert.equal(reloaded.data.story.last,'harbor_lock');
  assert.equal(reloaded.start('story',1,'goose').part,'pre');
});
test('40 mission clears save all recruits, the escape, closing pages and credits exactly once',()=>{
  const disk=memory();
  for(const [i,m] of missions.entries()){
    const j=new Journal(disk),run=j.start('story',i,m.choices[0]);
    if(i===0)j.advanceScene(run);
    j.advanceScene(run);assert.equal(run.part,'fight');
    run.phase=m.phases.length-1;
    const match=new SoloMatch(run,31),hero=match.birds[0];
    hero.percent=hero.hp-15;
    match.campaign.advance();j.resolve(run,match);j.advanceScene(run);
    for(const id of [9,12,15,17,30,32,33])assert.equal(j.data.vault.counts[id],0,m.id+' award '+id);
    if(i===39){
      assert.equal(run.part,'escape');j.resolve(run,loss);assert.equal(run.part,'escape');
      assert.equal(new Journal(disk).data.story.runs.the_null_rock.part,'escape');
      j.resolve(run,win);
      for(const part of ['epilogue','credits','after']){
        assert.equal(run.part,part);assert.ok(pages(run).length);
        assert.equal(new Journal(disk).data.story.runs.the_null_rock.part,part);
        j.advanceScene(run);
      }
    }
    assert.equal(run.part,'done');
  }
  const j=new Journal(disk);assert.equal(j.data.story.cleared.length,40);
  assert.ok(j.data.story.recruits.includes('vulture'));assert.equal(j.data.coins,2500);
  assert.equal(j.trade(claim,34),null);assert.equal(j.data.coins,2500);
  assert.equal(j.trade(claim,'all'),null);
});
test('desktop Classic match payouts include targets, reserve two slots and reuse wave slots',()=>{
  // Original active-player counts from eight victories per default route.
  const slots={
    pigeon:'44232242',eagle:'42424242',falcon:'42424242',phoenix:'43423242',
    hummingbird:'22343222',turkey:'22322232',rooster:'44332322',roadrunner:'23222322',
    penguin:'33232322',shoebill:'42432434',mockingbird:'23332222',razorbill:'22242222',
    grinchhawk:'22323422',vulture:'24432222',opiumbird:'33234222',titmouse:'43423422',
    bat:'43244422',pelican:'44242422',heisenbird:'32242322',raven:'24424322',
    goose:'24244422',kiwi:'34234422',pterodactyl:'22423422'
  };
  const j=new Journal(memory());
  for(const {key} of birds)for(let i=0;i<8;i++){
    const g=new SoloMatch(spec('classic',i,key),31);
    g.wave=Math.max(0,g.waves.length-1);g.finish(true,'Clear');
    j.collect(g,true);j.collect(g,true);
    assert.equal(g.coinsWon,100+10*Number(slots[key][i]),key+' '+g.e.title);
  }
  assert.equal(j.data.coins,23440);
});
test('Classic saves individual runs and both trail branches, adapts, skips a missed bonus, then records the ending',()=>{
  const disk=memory(),j=new Journal(disk);
  const r=j.start('classic',0,'shoebill');
  j.data.vault.counts[16]=8;j.trade(claim,16);
  const other=j.start('classic',0,'bat'),boss=j.start('rush',0,'bat');
  j.data.coins=100;j.save();
  j.resolve(r,loss);assert.equal(r.intensity,4.5);assert.equal(r.index,0);
  assert.equal(r.part,'continue');assert.ok(j.decideContinue(r,true));assert.equal(j.data.coins,0);
  for(let i=0;i<8;i++){
    assert.equal(r.index,i);
    if(i===3){
      r.trail='heavy';assert.equal(encounter(r),heavy);
      r.trail='swift';assert.equal(encounter(r),swift);
    }
    j.resolve(r,encounter(r).bonus?loss:win);
    assert.deepEqual(new Journal(disk).data.classic.runs.shoebill,r);
  }
  assert.equal(r.part,'ending');j.advanceScene(r);
  const saved=new Journal(disk).data;
  assert.equal(saved.classic.records.shoebill.best,r.score-5000);
  assert.equal(saved.classic.runs.shoebill,undefined);
  assert.deepEqual(saved.classic.runs.bat,other);assert.deepEqual(saved.rush.runs.bat,boss);
});
test('Boss Rush requires a flawless six to open EX, tracks rank, and ends on three losses',()=>{
  const disk=memory(),j=new Journal(disk);
  let r=j.start('rush',0,'eagle');
  for(let i=0;i<6;i++)j.resolve(r,win);
  assert.equal(new Journal(disk).data.rush.runs.eagle.index,6);
  j.resolve(r,win);assert.equal(r.rank,'S');assert.equal(r.part,'done');
  r=j.start('rush',0,'eagle');j.resolve(r,loss);
  for(let i=0;i<6;i++)j.resolve(r,win);
  assert.equal(r.part,'done');assert.equal(r.rank,'A');
  r=j.start('rush',0,'eagle');
  for(let i=0;i<3;i++)j.resolve(r,loss);
  const saved=new Journal(disk).data.rush;
  assert.equal(saved.runs.eagle,undefined);assert.equal(saved.records.eagle.clears,2);
  assert.equal(saved.records.eagle.rank,'S');assert.equal(saved.records.eagle.perfect,true);
  assert.equal(rankFor(780*60,2,false),'B');assert.equal(rankFor(781*60,2,false),'C');
});
test('blocked, invalid and newer saves remain untouched and play can continue in memory',()=>{
  assert.equal(new Journal(null).status,'unavailable');
  const disk=memory(),first=new Journal(disk),second=new Journal(disk);
  first.start('story',0,'pigeon');second.start('rush',0,'eagle');assert.equal(second.status,'conflict');
  assert.ok(new Journal(disk).data.story.runs.dead_air);
  disk.setItem(SAVE_KEY,'{');
  const invalid=new Journal(disk);invalid.start('classic',0,'eagle');
  assert.equal(invalid.status,'invalid');assert.equal(disk.getItem(SAVE_KEY),'{');
  const full=new Journal({getItem:()=>null,setItem(){throw Error('Full');}});
  full.start('rush',0,'turkey');assert.equal(full.status,'unavailable');
});

test('all 184 Classic rounds, 7 bosses and Story phases accept gameplay with finite deterministic physics',()=>{
  const plans=[];
  for(const {key} of birds)for(let i=0;i<8;i++)plans.push(spec('classic',i,key));
  for(const [i,m] of missions.entries())for(const phase of m.phases.keys())plans.push(spec('story',i,m.choices[0],phase));
  for(const i of rush.keys())plans.push(spec('rush',i));
  const pattern=[RIGHT,ATTACK,UP,LEFT,SPECIAL,0,RIGHT|SPECIAL,ATTACK|LEFT,0];
  for(const [i,r] of plans.entries()){
    const m=new SoloMatch(r,i);
    if(m.plan.song)asset('audio/'+m.plan.song);
    if(m.job)assert.ok(m.goal);
    for(let t=0;t<600&&m.winner===null;t++){
      m.step(pattern[Math.floor(t/9)%pattern.length]);
      for(const b of m.birds)assert.ok(Number.isFinite(b.x+b.y+b.hp+b.vy+b.percent+b.profile.dealt),m.plan.title);
    }
  }
});
test('all 23 bonus courses can be cleared with player controls alone',()=>{
  for(const {key} of birds){
    const index=classic[key].rounds.findIndex(e=>e.bonus);
    const m=new SoloMatch(spec('classic',index,key)),p=m.birds[0];
    for(let i=0;i<7200&&m.winner===null;i++){
      let mask=0;
      const pt=m.targetPoint,pulse=m.ticks%3;
      if(pt){
        const dx=pt.x-p.x;
        if(Math.abs(dx)>64)mask=dx>0?RIGHT:LEFT;
        if(pt.y<p.y-60&&m.ticks%37<18)mask|=UP;
        // Jump over the split deck on Worldseam.
        if(p.floor&&key==='razorbill'&&Math.abs(dx)>180&&p.x*pt.x<0&&Math.abs(p.x)<350)mask|=UP;
        if(Math.abs(dx)<85&&Math.abs(p.y-pt.y)<110){
          switch(pt.action){
            case 'hit':mask=pulse?ATTACK:0;break;
            case 'command':mask=pulse?SPECIAL|[0,RIGHT,UP,DOWN][m.count]:0;break;
            case 'fort':mask=pulse?SPECIAL|DOWN:0;break;
            case 'slide':mask=pulse?SPECIAL:0;break;
          }
        }
      }else{
        const dx=m.target(p).x-p.x,dir=dx>0?RIGHT:LEFT;
        mask=Math.abs(dx)>130?dir:pulse?dir|ATTACK|SPECIAL:0;
      }
      if(pt&&m.arena.thermals&&!(mask&UP))mask|=AIM_DOWN;
      if(pt&&p.y>pt.y+120&&p.floor||p.jump)mask|=UP;
      if(pt&&p.y>pt.y+120&&!p.floor&&p.vy>0&&p.canRise)mask|=UP|SPECIAL;
      if(pt?.action==='flower'){
        // Steer ahead of the bird's inertia. Release jump before landing
        // so the next input can take off or drop through a higher petal.
        const dx=pt.x-p.x-5*p.vx,dy=p.y-pt.y+p.vy*8;
        mask=dx>13?RIGHT:dx<-13?LEFT:0;
        if(dy>0&&(p.y>pt.y||p.vy<0)||p.jump)mask|=UP;
        if(p.floor&&p.y<pt.y-82)mask|=UP|DOWN;
        if(p.floor&&!p.jump&&(p.last&UP))mask&=~UP;
      }
      // Track the moving fighter and strike each actual target until it breaks.
      // Shoebill chains Marsh Lift and an air dodge to reach the high shelf.
      // Goose needs a run-up for its diagonal ascent.
      if(pt&&m.job[2]==='hit'&&(key!=='pelican'||m.count===1)){
        const dx=pt.x-p.x-4*p.vx,dy=p.y-pt.y;
        mask=dx>16?RIGHT:dx<-16?LEFT:0;
        if((key==='goose'||key==='shoebill')&&dy>105&&Math.abs(dx)<230&&i%60===10)mask|=SPECIAL;
        if(dy>68||p.jump)mask|=UP;
        if(dy>75&&!p.floor&&p.vy>=-1)mask|=p.double?UP:UP|SPECIAL;
        if((p.floor||p.double&&p.vy>=-3)&&p.last&UP&&!p.jump)mask&=~UP;
        if(dy< -85&&p.floor&&!(p.last&UP))mask|=UP|DOWN;
        if(Math.abs(pt.x-p.x)<118&&Math.abs(dy)<117&&pulse)mask|=ATTACK;
      }
      if(pt&&key==='rooster'){
        if(p.floor&&(p.last&UP)&&!p.jump)mask&=~UP;
        if(m.count===2&&Math.abs(pt.x-p.x)<230&&pulse)mask=UP|SPECIAL;
      }
      if(key==='turkey'){
        // Defend from the table. Chasing raiders off the edge costs the stock.
        const dx=m.arena.center-p.x,enemy=m.target(p);
        mask=Math.abs(dx)>75?dx>0?RIGHT:LEFT:Math.abs(enemy.x-p.x)<170?(pulse?ATTACK|SPECIAL:0):0;
        if(p.y>100&&p.canRise)mask|=UP|SPECIAL;
      }
      // Take off before the rooftop gaps. A fall now returns the bird to
      // the desktop recovery point well behind the next target.
      if((key==='pelican'||key==='pigeon')&&
          (m.count===1&&p.x>-1350&&p.x<180||m.count===2&&p.x>650&&p.x<1350)){
        mask=RIGHT|UP;
        if(p.floor&&(p.last&UP)&&!p.jump)mask&=~UP;
        if(!p.floor&&p.canRise&&p.vy>-3)mask|=SPECIAL;
      }
      if(key==='shoebill'&&m.count===1&&p.x<-300&&p.y>-845){
        mask=RIGHT;
        if(p.x>-1090)mask|=UP;
        if(p.x>-845&&p.canRise)mask|=SPECIAL;
        if(!p.canRise&&p.airDodge&&p.vy>=-2&&!p.move)mask=UP|DOWN;
      }
      if(key==='goose'&&pt&&Math.abs(pt.x-p.x)<500&&p.y-pt.y>85){
        const sign=m.count===2?-1:1;
        const diff=(pt.x-p.x)*sign;
        const go=sign===1?RIGHT:LEFT,back=sign===1?LEFT:RIGHT;
        mask=diff<235?back:go;
        if(p.floor&&diff>210||p.jump)mask=go|UP;
        if(!p.floor&&p.vy>=-2&&p.canRise)mask=go|UP|SPECIAL;
        if(p.move?.type==='lift')mask=go;
      }
      m.step(mask);
    }
    assert.equal(m.winner,0,key+' • '+m.goal);
    if(m.route.scriptedBonus){
      assert.ok(m.route.classicRunScore>0,key);
      assert.ok(m.route.classicBonusCoins>0,key);
    }
  }
});
test('a raider takes one bite and retires until the next scheduled pair',()=>{
  const m=new SoloMatch(spec('classic',6,'turkey'));
  const raider=m.foes[0];raider.x=m.arena.center;raider.y=0;
  m.defend();m.defend();
  assert.equal(m.feast,85);assert.equal(raider.stocks,0);
  m.ko(m.foes[1]);m.ticks=719-m.introFrames;m.defend();assert.equal(m.wave,0);
  m.ticks=720-m.introFrames;m.defend();assert.equal(m.wave,1);
  assert.ok(m.foes[0].x<0&&m.foes[1].x>0);
});
test('Parliament summons scout crows and a single reinforcement wave at 60% HP',()=>{
  const m=new SoloMatch(spec('rush',3,'eagle'));
  m.step();
  assert.equal(world(m).crowMinions.length,3);
  for(const b of m.foes)b.percent=b.hp*.43;
  m.step();m.step();
  assert.equal(world(m).crowMinions.length,7);
  assert.ok(m.items.some(p=>p.kind==='Health'));
  for(const b of m.foes){
    const defense=world(m).players[b.id].incomingDamageMultiplier();
    assert.equal(b.percent,b.hp*.43+10*defense*b.profile.taken);
  }
});
test('occupying vents advances the checkpoint, contested vents stall, and reaching the exit wins',()=>{
  const m=new SoloMatch(spec('story')),p=m.birds[0];
  m.cpu=()=>0;
  const place=(b,pt)=>{b.x=pt.x;b.y=pt.y;b.floor=m.arena.surface(b.x,b.y);};
  place(p,m.targetPoint);place(m.foes[0],m.targetPoint);tick(m,15);
  assert.ok(m.contested);assert.equal(m.charge,0);
  for(const [i,b] of [...m.foes,...m.friends].entries())place(b,{x:500+100*i,y:m.arena.main.y});
  for(let i=0;i<3;i++){
    place(p,m.targetPoint);
    for(let t=0;t<240&&m.count===i&&!m.phase;t++)m.step();
  }
  assert.equal(m.phase,1);assert.equal(m.checkpoint,1);place(p,m.targetPoint);m.step();
  assert.equal(m.winner,0);
});
test('protect, survival, battle waves, timed failures and boss triggers resolve independently',()=>{
  const protect=new SoloMatch(spec('story',2,'falcon'));protect.ko(protect.friends[0]);tick(protect,9);
  assert.equal(protect.winner,1);
  const survive=new SoloMatch(spec('story',1,'pelican',1));survive.phaseTime=survive.phaseLimit-1;survive.step();assert.equal(survive.winner,0);
  const failed=new SoloMatch(spec('story'));failed.phaseTime=failed.phaseLimit-1;failed.step();assert.equal(failed.winner,null);
  failed.step();assert.equal(failed.winner,1);
  const wave=new SoloMatch(spec('classic',0,'turkey'));
  for(const f of wave.foes)wave.ko(f);tick(wave,9);assert.equal(wave.wave,0);
  wave.step(DOWN);assert.equal(wave.wave,1);
  const ash=new SoloMatch(spec('rush',1)),phoenix=ash.foes[0];
  phoenix.percent=phoenix.hp-30;ash.step();assert.equal(phoenix.hp-phoenix.percent,100);
  phoenix.percent=phoenix.hp-30;ash.step();assert.equal(phoenix.hp-phoenix.percent,30);
});
// Navigate capture objectives and fight through the same controls as P1.
function playEncounter(m,style=tilt){
  const player=m.birds[0];
  for(let t=0;t<24000&&m.winner===null;t++){
    const pt=m.targetPoint,dx=pt?pt.x-player.x:0,dir=dx<0?LEFT:RIGHT;
    let mask;
    if(style.hunt)mask=drive(m,player,t,style);
    else if(pt&&m.objective==='reach-exit')mask=dir|(player.floor&&t%40<4?UP:0);
    else if(pt&&m.objective==='capture'&&Math.abs(dx)>60)mask=dir;
    else if(pt&&m.objective==='capture'&&Math.abs(m.target(player).x-player.x)>=130)mask=0;
    else mask=drive(m,player,t,style);
    if(pt&&pt.y<player.y-90&&t%40<12)mask|=UP;
    if(pt&&!player.floor&&player.y>70)mask=dir|UP|SPECIAL;
    if(style.ledge){
      const o=m.target(player),gap=o.x-player.x;
      if(player.floor&&!player.move&&!player.stun&&Math.abs(gap)>230&&Math.abs(o.y-player.y)<180&&player.x<0)
        mask=player.x>-2190?LEFT:Math.abs(gap)<550?(gap>0?RIGHT:LEFT)|SPECIAL:0;
      if(Math.abs(gap)<104&&player.floor&&player.facing===Math.sign(gap)&&!(player.last&GRAB)&&!player.cooldown.grab)mask=GRAB;
      if(player.move?.type==='hold')mask=LEFT;
    }
    m.step(mask);
  }
  assert.notEqual(m.winner,null);
  return m;
}
test('play both Adventure routes and all three Episodes through saved victories with simulated P1 inputs',()=>{
  const storage=memory();
  for(const key of ['main','tempest','pigeon','pelican','bat']){
    const route=journeys[key];
    for(const [i,e] of route.battles.entries()){
      let journal=new Journal(storage);
      let run=journal.startRoute(key,i,undefined,route.mode==='adventure'?'easy':'normal');
      while(run.part!=='fight')journal.advanceScene(run);
      const before=journal.data.coins;
      for(let seed=31;seed<=48;seed++){
        journal=new Journal(storage);
        assert.equal(journal.status,'saved');
        run=journal.data[route.mode][key].runs[i];
        // Rush Harbor Razorbill. Stay back against the cliff opponents.
        const style=key==='tempest'&&i===0?{...special,range:110,approach:490}:
          key==='tempest'&&i===5?{smash:true,range:110,approach:540}:
          key==='pelican'&&i===2?{...jab,range:145,approach:490}:
          key==='main'&&i===13?{smash:true,range:240,approach:0}:
          key==='pigeon'&&i===2?{range:245,approach:0}:[tilt,jab,special][seed%3];
        const match=playEncounter(new SoloMatch(run,seed),style);
        journal.resolve(run,match);
        if(match.winner===0){
          const bonus=route.mode==='episodes'?30:40;
          assert.equal(journal.data.coins,before+40+match.birds.length*10+bonus);
          break;
        }
        assert.equal(journal.data.coins,before);
        assert.equal(run.part,'lose');
        journal.advanceScene(run);
      }
      assert.equal(run.part,'win',key+' • '+e.title);
      assert.equal(new Journal(storage).data[route.mode][key].cleared,i+1);
      while(run.part!=='done')journal.advanceScene(run);
    }
  }
});
test('the first 39 Story missions can be cleared on Easy with the initial lead for each',()=>{
  // Hunt the defenders on Needle Route. Use charged strikes against
  // armored commanders and bait Raven to the edge for a backward throw.
  const plans={
    0:[13,{...jab,ledge:true,range:110,approach:600}],
    6:[297,special],
    8:[8,{...special,approach:0}],
    9:[14,{smash:true,charge:12,range:145,approach:0,hunt:true}],
    22:[13,{...jab,range:175,approach:0}],
    26:[13,{smash:true,charge:27,range:145,approach:0}],
    28:[3,tilt],
    29:[13,{...jab,range:110,approach:0}],
    32:[9,{smash:true,range:145,approach:0}],
    36:[9,{smash:true,range:145,approach:0}]
  };
  for(const [index,mission] of missions.slice(0,-1).entries()){
    let won=false;
    const run={...spec('story',index,mission.choices[0]),level:'easy'};
    for(let attempt=0;attempt<5&&!won;attempt++){
      const [seed,style]=index===32&&run.phase?[9,{smash:true,range:145,approach:0}]:
        attempt&&plans[index]?plans[index]:[8+attempt,[tilt,jab,special][attempt%3]];
      const m=playEncounter(new SoloMatch(run,seed),style);
      if(m.checkpoint)run.phase=m.phase;
      won=m.winner===0;
    }
    assert.ok(won,mission.title);
  }
});
test('a full Pigeon Boss Rush run reaches EX and saves the personal record',()=>{
  const storage=memory();
  new Journal(storage).start('rush',0,'pigeon');
  for(let index=0;index<7;index++){
    const j=new Journal(storage),run=j.data.rush.runs.pigeon;
    assert.equal(run.index,index);
    const style=rushStyle(index);
    const m=playEncounter(new SoloMatch(run,8),style);
    assert.equal(m.winner,0,m.plan.title);
    assert.equal(m.bossRush.phase,m.bossRush.events.length,m.plan.title);
    j.resolve(run,m);
  }
  const progress=new Journal(storage).data.rush;
  assert.ok(progress.records.pigeon.perfect);
  assert.ok(progress.records.pigeon.best>0);
  assert.equal(progress.runs.pigeon,undefined);
});
test('play through The Null Rock on Easy, reloading each checkpoint after defeat',()=>{
  const storage=memory(),start=new Journal(storage);
  start.data.story.cleared=missions.slice(0,-1).map(m=>m.id);
  const initial=start.start('story',39,'eagle','easy');
  start.setPart(initial,'fight');
  const echoes=new Set();
  for(let attempt=0;attempt<12;attempt++){
    const j=new Journal(storage),run=j.data.story.runs.the_null_rock;
    assert.equal(j.status,'saved');
    const m=new SoloMatch(run,7+attempt),player=m.birds[0];
    for(let i=0;i<35000&&m.winner===null;i++){
      const marker=m.targetPoint,dx=(marker||m.target(player)).x-player.x;
      const dir=dx>0?RIGHT:LEFT;
      let input=marker?(Math.abs(dx)>66?dir:0):drive(m,player,i);
      if(marker&&player.y>85)input=UP|SPECIAL;
      const previous=m.checkpoint;
      m.step(input);
      if(m.phase===2)for(const echo of m.foes)echoes.add(echo.key);
      if(m.checkpoint!==previous){
        run.phase=m.phase;run.echo=m.echo;j.save();
      }
    }
    assert.notEqual(m.winner,null);
    j.resolve(run,m);
    if(run.part==='post')break;
  }
  assert.equal(echoes.size,23);
  assert.equal(new Journal(storage).data.story.runs.the_null_rock.part,'post');
});
test('the reflection relay, duel, and playable escape run all reach their exits',()=>{
  const m=new SoloMatch(spec('story',39,'goose',2));
  for(let i=0;i<23;i+=3){
    assert.deepEqual(m.foes.map(b=>b.key),birds.slice(i,i+3).map(b=>b.key));
    for(const b of m.foes)m.ko(b);
    tick(m,9);
  }
  assert.equal(m.phase,3);assert.equal(m.foes.length,0);
  const duel=new SoloMatch(spec('story',39,'goose',4));assert.equal(duel.arena.key,'variant-null-rock-duel');
  const race=new SoloMatch({...spec('story',39,'goose'),part:'escape'}),p=race.birds[0];
  let jump=0;
  for(let i=0;i<3900&&race.winner===null;i++){
    const stone=race.rocks.find(r=>r.left>=p.x);
    const floor=race.arena.floors.find(r=>r.y===0&&r.left<=p.x&&r.right>=p.x);
    if(p.floor&&Math.min((stone?.left??90000)-p.x,(floor?.right??90000)-p.x)<155&&!p.jump)jump=i+3;
    const extra=!p.floor&&p.double&&p.vy>=4&&!(p.last&UP)&&p.y<0;
    const recover=!floor&&!p.floor&&!p.double&&p.canRise&&p.vy>4&&p.y> -115;
    race.step(RIGHT|(i<jump||extra?UP:0)|(recover?UP|SPECIAL:0));
  }
  // Same input tape through all 3,139 desktop CaveEscapeSequence ticks.
  assert.equal(race.winner,0);assert.equal(race.ticks,3139);
  assert.ok(Math.abs(p.x-22042.957)<.001);
});
