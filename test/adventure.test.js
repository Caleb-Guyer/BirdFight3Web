import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {journeys,choices,complete} from '../src/adventure.js';
import {Journal,SAVE_KEY,missions,pages,encounter} from '../src/progress.js';
import {SoloMatch,fightPlan} from '../src/solo-match.js';
import {awards,claim,byKey,imageFor,howToGet} from '../src/rewards.js';
import {ATTACK,profiles} from '../src/match.js';
import {world} from '../src/specials/world.js';
import {collectSupplies} from '../src/supplies.js';
import {objectiveStatus} from '../src/adventure/objectives.js';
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

test('an episode partner can finish a team fight and Gale Gauntlet requires all three knockouts',()=>{
  const tag=new SoloMatch(fresh('pelican',1));
  assert.equal(tag.birds.length,4);assert.equal(tag.time,4500);assert.ok(tag.arena.nectar.length>=3);
  tag.ko(tag.birds[0]);for(let i=0;i<10;i++)tag.step();
  assert.equal(tag.winner,null);
  for(const b of tag.foes)tag.ko(b);for(let i=0;i<10;i++)tag.step();
  assert.equal(tag.winner,0);
  const siege=new SoloMatch(fresh('pelican',2));
  assert.equal(siege.foes.length,3);assert.equal(siege.friends.length,0);
  for(const b of siege.foes.slice(0,2))siege.ko(b);
  siege.step();assert.equal(siege.winner,null);assert.match(objectiveStatus(siege)[1],/1 \/ 3/);
  siege.ko(siege.foes[2]);while(siege.freeze)siege.step();
  siege.step();assert.equal(siege.winner,0);
});

test('all 51 rosters use their desktop stats, spawn surfaces, arena modifiers and objectives',()=>{
  const goals=new Set();
  for(const [key,j] of Object.entries(journeys))for(const [index,e] of j.battles.entries()){
    const g=new SoloMatch(fresh(key,index)),hero=g.birds[0];
    assert.equal(g.time,e.timerFrames);assert.equal(hero.hp,e.player?.health??100);
    assert.equal(g.items.length,e.items?.length??0);
    assert.equal(g.arena.stage.windVents.length,g.arena.data.vents.length+(e.vents?.length??0));
    assert.equal(g.arena.stage.nectarNodes.length,g.arena.data.nectar.length+(e.nectar?.length??0));
    assert.equal(g.birds.at(-1),g.foes.at(-1));
    assert.ok(g.birds.every(b=>b.floor&&b.floor.y===b.y&&b.stocks===1&&b.ult===0));
    goals.add(g.goal);
    for(const [i,f] of e.enemies.entries()){
      const b=g.foes[i];
      assert.equal(b.hp,f.health);
      assert.ok(Math.abs(b.baseProfile.dealt-profiles[b.key].dealt*f.powerMult)<.00001,f.title);
      assert.ok(Math.abs(b.baseProfile.speed-profiles[b.key].speed*f.speedMult)<.00001,f.title);
      assert.equal(b.cpu,b.boss?4:5);
    }
    g.step();assert.ok(objectiveStatus(g)[0]);
  }
  assert.equal(goals.size,51);
  const easy=new SoloMatch({...fresh('main',8),level:'easy'}),hard=new SoloMatch({...fresh('main',8),level:'hard'});
  assert.equal(easy.foes[0].cpu,2);assert.equal(hard.foes[0].cpu,6);
  assert.equal(easy.foes[0].hp,hard.foes[0].hp);
  assert.equal(new SoloMatch(fresh('main',25)).foes[0].size,2.25);
});

test('Tempest uses the six alternate arenas, including the working Titan Dock cannon',()=>{
  const keys=journeys.tempest.battles.map((_,i)=>new SoloMatch(fresh('tempest',i)).arena.key);
  assert.deepEqual(keys,['variant-titan-dock','main-cave','variant-skybreak-spires','variant-parliament-rooftops',
    'variant-carrion-throne','variant-titan-dock','variant-skybreak-spires','main-cave','variant-titan-dock',
    'variant-null-roc-ascending','variant-void-crown','variant-void-crown']);
  const g=new SoloMatch(fresh('tempest',8)),a=g.arena,s=a.stage;
  assert.equal(s.windVents.length,3);assert.equal(a.main.right-a.main.left,2500);
  const p=g.birds[0];
  Object.assign(p,{x:s.dockLeverX-3000,y:s.dockLeverY+40-a.origin,floor:null});
  g.step(ATTACK);
  assert.ok(s.dockLeverCooldown>0);assert.equal(s.dockShipBomb.ownerPlayerIndex,p.id);
  assert.ok(g.foes.some(b=>b.id===s.dockShipBomb.targetPlayerIndex));
  assert.match(objectiveStatus(g)[1],/Cannon locked on/);
  g.ko(g.foes[0]);assert.equal(objectiveStatus(g)[0],'Defeat Dreadnought Pelican');
});

test('Abyss Lockdown targets Pelican, the convoy gets allied crows and unowned swarms stay neutral',()=>{
  for(const [key,i,n] of [['pelican',3,7],['main',2,4]]){
    const g=new SoloMatch(fresh(key,i)),w=world(g);
    assert.equal(w.crowMinions.length,n);
    assert.ok(w.crowMinions.every(c=>!c.owner&&c.target===w.players[0]));
  }
  const m=new SoloMatch(fresh('main',24)),w=world(m);
  assert.equal(w.crowMinions.length,3);
  assert.ok(w.crowMinions.every(c=>c.owner===w.players[0]));
  const sky=world(new SoloMatch(fresh('tempest',3)));
  assert.deepEqual(sky.crowMinions.map(c=>c.x),[1000,2200,3400]);
  assert.ok(sky.crowMinions.every(c=>!c.owner&&!c.target));
});

test('both sides collect authored items and Overcharge resets the special without replacing its owner',()=>{
  const g=new SoloMatch(fresh('main',25)),p=g.birds[0],boss=g.foes[0],actor=world(g).players[boss.id];
  const place=(b,kind)=>{
    const item=g.items.find(p=>p.kind===kind);
    Object.assign(b,{x:item.x,y:item.y+42,floor:null});
  };
  p.percent=77;place(p,'Health');place(boss,'Overcharge');actor.specialCooldown=480;
  collectSupplies(g);
  assert.equal(p.percent,37);assert.equal(boss.buffs.Overcharge,300);
  assert.equal(actor.specialCooldown,0);assert.equal(boss.ult,0);assert.equal(g.items.length,2);
  g.step();assert.equal(world(g).players[boss.id],actor);
  assert.equal(boss.buffs.Overcharge,299);
});

test('Tempest Run wakes the forge, opens the lane, overloads the king and rallies the convoy once',()=>{
  const g=new SoloMatch(fresh('tempest',11)),boss=g.foes[0],n=g.arena.vents.length,w=world(g);
  const phase=hp=>{boss.percent=boss.hp*(1-hp);g.freeze=0;g.step();};
  assert.equal(encounter(g.run).title,'Battle 3: Stormglass King');
  assert.equal(boss.buffs.Overcharge,150);
  phase(1);assert.equal(g.freeze,10);assert.equal(g.birds[0].buffs.Rage,120);
  phase(.75);assert.equal(g.arena.vents.length,n);
  phase(.73);assert.equal(g.arena.vents.length,n+2);assert.equal(w.crowMinions.length,2);
  assert.equal(g.arena.stage.windVents.length,n+2);
  phase(.45);assert.equal(boss.buffs.Rage,300);assert.equal(boss.buffs.Overcharge,260);
  assert.ok(g.alerts.has('Live supercell'));
  g.birds[0].percent=79;
  phase(.23);assert.equal(g.remaining,90);assert.equal(w.chickMinions.length,3);
  assert.equal(w.crowMinions.filter(c=>c.owner).length,6);assert.equal(w.crowMinions.length,10);
  phase(.09);phase(.09);
  assert.equal(g.items.filter(p=>p.kind==='Titan').length,1);
  assert.equal(g.arena.vents.length,n+2);assert.equal(g.alerts.size,5);
  assert.equal(g.winner,null);
  g.ko(g.friends[0]);assert.equal(objectiveStatus(g)[0],'Defeat the Stormglass King');
});

test('Beacon Crown widens for the original cast and the full Null Rock shell sequence',()=>{
  const shell=new SoloMatch(fresh('main',25));
  const g=new SoloMatch(fresh('main',26,'bat')),w=world(g),b=g.foes[0],actor=w.players[b.id];
  assert.equal(shell.arena.floors.length,6);assert.equal(shell.arena.main.right-shell.arena.main.left,1860);
  assert.equal(g.arena.main.right-g.arena.main.left,2920);
  assert.equal(g.friends.length,20);assert.equal(new Set(g.birds.filter(b=>!b.side).map(b=>b.key)).size,21);
  assert.equal(b.hp,1000);assert.equal(b.size,3.6);assert.ok(b.nullRock);
  g.step();assert.equal(g.freeze,14);assert.equal(g.adventure.event,'Sky Wing');
  assert.equal(g.stats[0].damage,17);assert.equal(g.items.length,8);
  const hit=()=>{
    actor.nullRockInvincibilityTimer=0;
    g.arena.stage.players[b.id].receiveExternalDamage(2000,null);
  };
  for(const [i,hp] of [840,660,500,240].entries()){
    hit();assert.equal(b.hp-b.percent,hp);assert.equal(b.rockPhase,i+1);
    assert.equal(actor.nullRockInvincibilityTimer,[135,153,220,189][i]);
    if(i===2)assert.match(objectiveStatus(g)[0],/Divine shell.*3\.7s/);
    assert.equal(g.arena.stage.players[b.id].receiveExternalDamage(100,null),0);
    assert.equal(b.ascended,i>=2);
    if(i===2)assert.equal(g.remaining,108);
    g.freeze=0;g.step();
  }
  assert.equal(b.title,'True Null Rock');assert.equal(b.size,3.6*1.18);
  actor.nullRockInvincibilityTimer=0;
  assert.equal(objectiveStatus(g)[0],'Strike the exposed core');
  const reinforcements=()=>w.chickMinions.filter(c=>c.owner===w.players[0]).length;
  assert.equal(reinforcements(),3);
  b.percent=855;g.freeze=0;g.step();
  assert.equal(reinforcements(),6);assert.equal(g.freeze,16);
  assert.deepEqual([...g.alerts],['Beacon Crown','Sky Wing','Ember Choir','True Null Rock',
    'The Crown goes feral','Ground Ring','Shadow Flock','All Wings']);
  hit();g.freeze=0;g.step();assert.equal(g.winner,0);
});

test('dark waves cycle through giant crows, ravens, void ravens and the mixed flock',()=>{
  const g=new SoloMatch(fresh('main',26)),w=world(g),b=g.foes[0],f=g.adventure.finale;
  g.step();assert.equal(f.cooldown,219);
  for(const variants of [[2,2,2,2],[3,3,3,3,3,3,3],[4,4,4,4,4],[2,2,3,3,3,4,4]]){
    const n=w.crowMinions.length;
    f.cooldown=1;f.tick();
    assert.equal(f.cooldown,280);
    assert.deepEqual(w.crowMinions.slice(n).map(c=>c.variant),variants);
    assert.ok(w.crowMinions.slice(n).every(c=>c.owner===w.players[b.id]));
  }
});

test('first clears, replays and returning to the last line preserve the correct endings',()=>{
  const store=disk(),j=new Journal(store);
  for(const key of ['pigeon','pelican','bat','tempest','main']){
    const end=journeys[key].battles.length-1;
    clear(j,key,end);
    const r=j.startRoute(key,end);
    j.setPart(r,'fight');j.resolve(r,{winner:0});
    if(r.mode==='episodes')assert.match(pages(r)[0].text,/achievement reward/);
    else{j.advanceScene(r);assert.equal(r.part,'outro');}
    r.line=pages(r).length-1;j.save();
    const resumed=new Journal(store).data[r.mode][key].runs[end];
    assert.equal(pages(resumed)[resumed.line].text,pages(r).at(-1).text);
    j.advanceScene(r);
    const replay=j.startRoute(key,end);j.setPart(replay,'fight');j.resolve(replay,{winner:0});
    if(r.mode==='episodes')assert.match(pages(replay)[0].text,/already complete/);
    j.advanceScene(replay);assert.equal(replay.part,'done');
  }
});
