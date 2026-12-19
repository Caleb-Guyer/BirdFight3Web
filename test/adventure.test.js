import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {journeys,choices,complete} from '../src/adventure.js';
import {Journal,SAVE_KEY,missions,pages,encounter} from '../src/progress.js';
import {SoloMatch,fightPlan} from '../src/solo-match.js';
import {awards,claim,byKey,imageFor,howToGet} from '../src/rewards.js';
import {birds,stages} from '../src/catalog.js';

const disk=()=>({raw:null,getItem(k){assert.equal(k,SAVE_KEY);return this.raw;},
  setItem(k,v){assert.equal(k,SAVE_KEY);this.raw=v;}});
function clear(j,key,until=journeys[key].battles.length){
  const t=j.data[journeys[key].mode][key];
  while(t.cleared<until){
    const r=j.startRoute(key,t.cleared);
    while(r.part!=='fight')j.advanceScene(r);
    j.resolve(r,{winner:0});
    while(r.part!=='done')j.advanceScene(r);
  }
}
const fresh=(key,index=0,hero=journeys[key].hero)=>({mode:journeys[key].mode,route:key,index,hero,
  level:'normal',intensity:5,phase:0,echo:0,part:'fight'});

test('all 51 desktop battles, supporting fighters and 392 Adventure lines have playable content',()=>{
  assert.deepEqual(Object.values(journeys).map(r=>[r.chapters.length,r.battles.length]),[[9,27],[4,12],[4,4],[3,3],[5,5]]);
  let lines=0;
  const seen=new Set();
  const asset=name=>{
    if(!seen.has(name))assert.ok(statSync('assets/'+name).size>1000,name);
    seen.add(name);
  };
  for(const [key,route] of Object.entries(journeys))for(const [index,e] of route.battles.entries()){
    const r=fresh(key,index),plan=fightPlan(r);
    assert.ok(e.timerFrames>0&&e.enemies.length&&e.briefing);
    assert.ok(stages.some(s=>s.key===plan.stage));
    asset(plan.stage==='main-battlefield'?'thumbs/main-battlefield.png':'stages/'+plan.stage+'.jpg');
    for(const b of [...(e.allies||[]),...e.enemies]){
      const skin=byKey.get(b.skinKey);
      assert.ok(!b.skinKey||skin?.bird===b.type,b.title);
      for(const folder of ['icons','heroes','skins'])asset(imageFor(skin,b.type,folder));
      assert.ok(b.health>0&&b.powerMult>0&&b.speedMult>0);
    }
    for(const part of ['intro','pre','win','lose','outro']){
      if(part==='intro'&&(e.battle||route.mode==='episodes'&&index)||part==='outro'&&(!e.end||route.mode==='episodes'))continue;
      const list=pages({...r,part});
      assert.ok(list.length);
      if(route.mode==='adventure')lines+=list.length;
      for(const p of list){
        assert.ok(p.text&&p.title&&p.subtitle);
        for(const type of [p.left,p.right])assert.ok(birds.some(b=>b.key===type),String(type));
      }
    }
  }
  assert.equal(lines,392);
  asset('vault/skins/true-null-rock.png');
});

test('chapter selection, forced leads, recruits, difficulty, loss, replay and line restoration stay local to each route',()=>{
  const store=disk();let j=new Journal(store);
  assert.throws(()=>j.startRoute('main',1));
  assert.throws(()=>j.startRoute('main',0,'bat'));
  assert.throws(()=>j.startRoute('bat',0,'pelican'));
  let r=j.startRoute('main',0,'pigeon','hard');r.line=2;j.save();
  const line=pages(r)[2].text;
  clear(j,'tempest',2);
  assert.throws(()=>j.startRoute('bat',0),/Locked episode/);
  clear(j,'pelican');
  j.startRoute('bat',0);j.startRoute('pelican',0);
  j=new Journal(store);
  assert.equal(j.status,'saved');assert.equal(j.data.adventure.last,'tempest');
  assert.equal(j.data.episodes.last,'pelican');
  assert.equal(j.data.episodes.bat.runs[0].part,'intro');
  const main=j.data.adventure.main;
  r=main.runs[0];assert.equal(pages(r)[r.line].text,line);assert.equal(r.level,'hard');
  j.resume(r);j.advanceScene(r);j.advanceScene(r);
  const match=new SoloMatch(r);match.winner=1;j.resolve(r,match);
  assert.equal(main.cleared,0);assert.equal(r.part,'lose');
  assert.equal(new Journal(store).data.adventure.main.runs[0].part,'lose');
  j.advanceScene(r);assert.equal(r.part,'fight');
  const win=new SoloMatch(r);win.winner=0;
  j.resolve(r,win);j.resolve(r,win);
  assert.equal(j.data.coins,100);assert.equal(main.cleared,1);
  assert.deepEqual(choices('main',main,1),['pigeon']);
  assert.throws(()=>j.startRoute('main',1,'hummingbird'));
  clear(j,'main',2);
  assert.deepEqual(choices('main',main,2),['pigeon','hummingbird','eagle']);
  assert.deepEqual(choices('tempest',j.data.adventure.tempest,2),['pelican','razorbill','shoebill']);
  const current=j.startRoute('main',2,'eagle');
  const replay=j.startRoute('main',0,'hummingbird');
  j.setPart(replay,'fight');j.resolve(replay,{winner:0});j.advanceScene(replay);
  assert.ok(replay.repeat);assert.equal(main.cleared,2);
  assert.deepEqual(new Journal(store).data.adventure.main.runs[2],current);
  j.setPart(current,'fight');j.resolve(current,{winner:0});j.advanceScene(current);
  assert.equal(current.part,'outro');
  assert.equal(new Journal(store).data.adventure.main.cleared,3);
});

test('Main Adventure chapter badges and automatic skins use actual chapter completions',()=>{
  const store=disk(),j=new Journal(store),v=j.data.vault;
  clear(j,'tempest');
  assert.ok(v.owned.includes('IRONCLAD_PELICAN'));
  assert.equal(v.counts[27],0);assert.equal(v.counts[21],0);
  clear(j,'main',5);assert.equal(v.counts[20],0);assert.equal(v.counts[21],1);
  clear(j,'main',6);assert.deepEqual(j.trade(claim,20),[{stage:'main-cave'}]);
  clear(j,'main',14);assert.ok(!j.data.vault.owned.includes('BEACON_PIGEON'));
  clear(j,'main',15);assert.ok(j.data.vault.owned.includes('BEACON_PIGEON'));
  clear(j,'main',26);assert.equal(j.trade(claim,21),null);
  assert.ok(!j.data.vault.owned.includes('NULL_ROCK_VULTURE'));
  clear(j,'main');assert.deepEqual(j.trade(claim,21),[{stage:'main-battlefield'}]);
  clear(j,'pelican');assert.deepEqual(j.trade(claim,27),[{coins:400}]);
  const saved=new Journal(store);
  assert.ok(complete('main',saved.data.adventure.main));
  assert.ok(saved.data.vault.owned.includes('NULL_ROCK_VULTURE'));
  assert.equal(saved.data.vault.counts[34],0);
  assert.equal(saved.trade(claim,27),null);
});

test('each episode pays only its own claim, with separate Noir and Ironclad unlock paths',()=>{
  const store=disk(),j=new Journal(store);
  for(const [key,id,skin] of [['pelican',27,'IRONCLAD_PELICAN'],['bat',26,'RESONANCE_BAT'],['pigeon',25,'STORM_PIGEON']]){
    clear(j,key,journeys[key].battles.length-1);
    assert.equal(j.trade(claim,id),null);
    clear(j,key);
    assert.equal(j.data.vault.counts[id],1);
    assert.equal(j.data.vault.owned.includes('NOIR_PIGEON'),key==='pigeon');
    assert.ok(!j.data.vault.owned.includes(skin));
    assert.deepEqual(j.trade(claim,id),[{skin}]);
    assert.equal(new Journal(store).trade(claim,id),null);
    assert.match(awards[id].text,/Episode/);
  }
  assert.match(howToGet(byKey.get('NOIR_PIGEON')),/Pigeon Episode/);
  assert.match(howToGet(byKey.get('BEACON_PIGEON')),/Chapter 5/);
  assert.match(howToGet(byKey.get('NULL_ROCK_VULTURE')),/Chapter 9/);
  assert.match(howToGet(byKey.get('IRONCLAD_PELICAN')),/Tempest Run/);
});

test('previous Story stand-ins cannot buy a new claim and paid rewards are kept without paying twice',()=>{
  const store=disk(),old=new Journal(store).data;
  delete old.adventure;delete old.episodes;
  old.coins=2701;old.story.cleared=missions.map(m=>m.id);
  const v=old.vault;v.version=1;
  Object.assign(v.counts,{20:16,21:30,25:1,26:14,27:6});
  v.claimed.push(21,25);v.owned.push('BEACON_PIGEON','STORM_PIGEON');v.gear[0].pigeon='STORM_PIGEON';
  store.raw=JSON.stringify(old);
  const j=new Journal(store);
  assert.equal(j.status,'saved');assert.equal(j.data.coins,2701);
  assert.equal(j.data.adventure.main.cleared,0);
  assert.equal(j.data.vault.counts[21],9);
  for(const id of [20,26,27])assert.equal(j.data.vault.counts[id],0);
  assert.equal(j.trade(claim,26),null);
  clear(j,'pigeon');clear(j,'bat');
  assert.equal(j.trade(claim,25),null);
  assert.deepEqual(j.trade(claim,26),[{skin:'RESONANCE_BAT'}]);
  const next=new Journal(store);
  assert.equal(next.data.vault.version,3);
  assert.ok(next.data.vault.stages.includes('main-battlefield'));
  assert.ok(next.data.vault.owned.includes('BEACON_PIGEON'));
  assert.equal(next.data.vault.gear[0].pigeon,'STORM_PIGEON');
  assert.equal(next.data.coins,2701);
  assert.equal(next.data.vault.counts[34],40);
});

test('impossible route or legacy achievement checkpoints leave storage untouched',()=>{
  const store=disk(),j=new Journal(store);j.startRoute('main',0);
  const raw=store.raw;
  for(const change of [d=>d.adventure.main.cleared=28,d=>d.adventure.main.runs[0].line=55,
    d=>d.episodes.bat.hero='eagle',d=>d.episodes.last='main',d=>d.adventure.main.runs[0].part='win',
    d=>{d.vault.version=1;d.vault.counts[26]=15;}]){
    const data=JSON.parse(raw);change(data);
    store.raw=JSON.stringify(data);
    const read=new Journal(store);assert.equal(read.status,'invalid');
    read.save();assert.equal(store.raw,JSON.stringify(data));
  }
});

test('team battles, arena additions and both scripted finales follow the roster and health thresholds',()=>{
  const tag=new SoloMatch(fresh('pelican',1));
  assert.equal(tag.birds.length,4);assert.equal(tag.time,4500);assert.ok(tag.arena.nectar.length>=3);
  tag.ko(tag.birds[0]);for(let i=0;i<10;i++)tag.step();
  assert.equal(tag.winner,null);
  for(const b of tag.foes)tag.ko(b);for(let i=0;i<10;i++)tag.step();
  assert.equal(tag.winner,0);
  const siege=new SoloMatch(fresh('pelican',2));
  assert.equal(siege.foes.length,3);assert.equal(siege.friends.length,0);
  assert.equal(new SoloMatch(fresh('pelican',3)).objects.length,7);
  const m=new SoloMatch(fresh('main',26,'bat'));
  assert.equal(m.friends.length,20);assert.equal(new Set(m.birds.filter(b=>!b.side).map(b=>b.key)).size,21);
  assert.equal(m.foes[0].hp,1000);
  m.foes[0].percent=505;m.challenge();assert.equal(m.foes[0].title,'True Null Rock');
  assert.equal(m.foes[0].ascended,true);
  const power=m.foes[0].profile.dealt;m.challenge();assert.equal(m.foes[0].profile.dealt,power);
  const storm=new SoloMatch(fresh('tempest',11)),n=storm.arena.vents.length;
  storm.foes[0].percent=storm.foes[0].hp*.8;storm.challenge();storm.challenge();
  assert.ok(storm.alerts.has('Live supercell'));assert.equal(storm.arena.vents.length,n+2);
  assert.equal(encounter(storm.run).title,'Battle 3: Stormglass King');
});
