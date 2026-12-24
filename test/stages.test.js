import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SoloMatch} from '../src/solo-match.js';
import {VersusMatch} from '../src/versus-match.js';
import {prepareRun,fighterSlot,presets} from '../src/battles.js';
import {stateCheck} from '../src/lockstep.js';
import {Playback,revision} from '../src/replay.js';
import {createHash} from 'node:crypto';
import {stages} from '../src/catalog.js';
import {Match,ATTACK,SPECIAL,RIGHT,UP} from '../src/match.js';
function frame(g,ambient=true){
  const a=g.arena,s=a.stage,hash=createHash('sha256');
  let count=0,depth=0;
  const inspect=(...args)=>{
    const text=args.join(',');
    if(/NaN|undefined|Infinity/.test(text)||args.some(v=>v===undefined))throw Error(a.key+' at '+g.ticks+' '+text);
    hash.update(text);
  };
  const ctx=new Proxy({},{
    get(o,k){
      if(k in o)return o[k];
      return (...args)=>{
        if(k==='save')depth++;
        if(k==='restore'&&--depth<0)throw Error(a.key+' unbalanced save');
        inspect(k,...args);
        if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop:inspect};
        if(k==='fill'||k==='stroke'||k==='fillRect')count++;
      };
    },
    set(o,k,v){inspect(k,v);o[k]=v;return true;}
  });
  s.draw(ctx,g,{left:-3000,top:-a.origin,width:6000,height:3000,scale:1},ambient,ambient);
  if(depth||count<20)throw Error(a.key+' blank or unbalanced');
  return hash.digest('hex');
}


const heard=g=>g.sounds.commands.filter(c=>!c.stop).map(c=>c.clip);
const duel=key=>new Match('local',87,['pigeon','eagle'],key);
const tick=(g,t)=>{for(let i=0;i<t;i++)g.step();};
function place(g,x,y,i=0){
  const b=g.birds[i];
  b.x=x-3000;b.y=y-g.arena.origin;b.vx=b.vy=0;
  b.floor=g.arena.floors.find(p=>p.y===b.y&&b.x>=p.left&&b.x<=p.right)||null;
  return b;
}
function versus(stage,rules=presets[0]){
  const birds=['pigeon','eagle'],slots=birds.map((k,i)=>fighterSlot(k,0,i));
  return new VersusMatch(prepareRun({mode:'battle',slots,stage,teams:false,format:'elimination',rules},
    {birds,stages:[stage],owned:[]},87));
}
test('all 47 stage paintings animate and repaint deterministically without advancing gameplay',()=>{
  assert.equal(stages.length,47);
  for(const {key} of stages){
    const m=duel(key),s=m.arena.stage;
    m.step();
    const sounds=structuredClone(m.sounds.commands);
    const start=frame(m),seed=m.seed,check=s.check();
    assert.equal(frame(m),start,key);
    frame(m,false);
    assert.deepEqual(m.sounds.commands,sounds,key);
    assert.equal(s.check(),check,key);assert.equal(m.seed,seed,key);
    m.ticks=310-m.introFrames;m.step();
    assert.notEqual(frame(m),start,key);
    const off=versus(key,presets[1]);
    off.ticks=342-off.introFrames;off.step();frame(off);
    assert.equal(off.arena.stage.enabled,false);
    assert.deepEqual(heard(off),[],key);
  }
});
test('Dock cannon tracks its target during lock-on, fires, explodes and reloads on both decks',()=>{
  for(const [key,x,y] of [['main-dock',2050,1550],['variant-titan-dock',3000,950]]){
    const m=duel(key),s=m.arena.stage;
    const puller=place(m,x,y),target=m.birds[1];
    m.step(ATTACK);
    const bomb=s.dockShipBomb;
    assert.equal(s.dockLeverCooldown,900);assert.equal(bomb.launchDelayFrames,71);
    assert.equal(bomb.targetPlayerIndex,1);assert.equal(bomb.fired,false);
    const lock=bomb.targetX;target.x+=22;m.step();
    assert.equal(bomb.targetX,lock+22);frame(m);
    tick(m,69);assert.equal(bomb.fired,false);
    assert.deepEqual(heard(m),[]);
    m.step();assert.equal(bomb.fired,true);frame(m);
    assert.deepEqual(heard(m),['boom']);
    for(let i=0;i<100&&!bomb.exploded;i++)m.step();
    assert.ok(bomb.exploded&&m.freeze===10);frame(m);
    assert.ok(target.percent>18&&target.stun>0&&puller.ult>0);
    assert.equal(puller.percent,0);tick(m,28);assert.equal(s.dockShipBomb,null);
    assert.ok(s.dockLeverCooldown>0);
  }
});
test('only a fresh Attack or Special operates a lever and Prison staggers four runners from either side',()=>{
  for(const i of [0,1]){
    const m=duel('main-prison'),s=m.arena.stage;
    const key=i?ATTACK:SPECIAL;
    m.step(key);
    place(m,i?4740:1260,2250);m.step(key);
    assert.equal(s.prisonerRushes.length,0);
    m.step();place(m,i?4740:1260,2250);m.step(key);
    assert.deepEqual(heard(m).slice(-2),['shatter','whoosh']);
    assert.deepEqual(s.prisonerRushes.map(r=>r.delayFrames),[0,8,17,26]);
    assert.equal(s.prisonLeverCooldowns[i],720);assert.equal(s.prisonLeverCooldowns[1-i],0);
    tick(m,30);frame(m);
    assert.ok(s.prisonerRushes.every(r=>r.active()&&r.direction===(i?-1:1)));
    const rushSounds=[];
    for(let t=0;t<215;t++){m.step();rushSounds.push(...heard(m));}
    assert.ok(rushSounds.includes('thwump'));
    assert.equal(m.birds[0].percent,0);assert.ok(m.birds[1].percent>0);
    tick(m,190);assert.equal(s.prisonerRushes.length,0);
  }
});
test('City bursts, nectar and swing grips share the stage clock with the fighter',()=>{
  const city=duel('main-city'),a=city.arena;
  city.ticks=359-city.introFrames;city.step();
  assert.equal(a.vents.filter(v=>v.cool).length,0);
  place(city,2400,1440);city.step();
  assert.equal(a.vents.filter(v=>v.cool===119).length,2);
  assert.ok(city.birds[0].vy<0);tick(city,119);
  assert.ok(a.vents.every(v=>!v.cool));
  const m=duel('main-vibrant-jungle'),b=m.birds[0];
  for(const speed of [1,0]){
    const n=m.arena.nectar.find(n=>n.speed===speed);
    place(m,n.x+3000,n.y+m.arena.origin+40);m.step();
    assert.ok(n.cool);
  }
  assert.equal(b.nectarSpeed,299);assert.equal(b.nectarBoost,1.2);assert.equal(b.nectarHover,300);
  const vine=m.arena.stage.swingingVines[0];
  place(m,vine.gripX(),vine.platformY);
  m.step();assert.equal(b.vine,vine);assert.equal(b.vineFrames,1);
  m.step(RIGHT);assert.equal(b.x,vine.gripX()-3000);
  m.step(UP);assert.equal(b.vine,null);assert.ok(Math.abs(b.vx)>=4.5);
});
test('Vine Grapple catches a nearby underside and falls away after launch',()=>{
  const m=duel('main-battlefield'),s=m.arena.stage;
  const b=place(m,3000,m.arena.origin-130);b.buffs={Vine:455};
  m.step(SPECIAL);
  assert.ok(b.vine?.temporary);assert.equal(b.buffs.Vine,0);
  assert.equal(b.cooldown.neutral,34);frame(m);
  m.step(UP);assert.equal(b.vine,null);assert.ok(s.swingingVines[0].detaching);
  tick(m,110);assert.equal(s.swingingVines.length,0);
});
test('Geyser Rider checks survival at impact, independent of updrafts and landing',()=>{
  const m=duel('main-ashfall-cathedral'),s=m.arena.stage;
  const b=place(m,1580,2262);
  m.ticks=360+84-m.introFrames;m.step();assert.equal(b.percent,0);frame(m,false);
  m.step();assert.ok(b.vy<0);assert.equal(b.percent,0);
  m.ticks=360+91-m.introFrames;place(m,1580,2262);m.step();frame(m);
  assert.deepEqual(heard(m),['boom']);
  assert.equal(b.percent,22*b.profile.taken);assert.ok(b.stun&&s.flashAlpha>0);
  assert.equal(m.feats[0].totals[31],1);
  assert.ok(s.particles.length>0);tick(m,160);assert.equal(m.feats[0].totals[31],1);
  const fatal=duel('main-ashfall-cathedral'),victim=place(fatal,1580,2262);
  victim.hp=1;fatal.ticks=360+91-fatal.introFrames;fatal.step();
  assert.ok(victim.percent>=victim.hp);assert.equal(fatal.feats[0].totals[31],undefined);
});
test('live wires only hit their lane during the live window, with a separate cooldown per fighter',()=>{
  for(const [key,x,t,dmg] of [['main-signal-spire',3000,150,9],['main-stormglass-refinery',1350,168,8],['variant-eye-of-the-supercell',1350,168,8]]){
    const m=duel(key),a=m.arena,lane=a.fields[0],y=a.origin+lane.y+40;
    assert.equal(lane.state(t-1),'WARNING');assert.equal(lane.state(t),'LIVE');
    const cycle=key==='main-signal-spire'?240:238;m.ticks=cycle+(cycle===240?89:109)-m.introFrames;m.step();
    assert.deepEqual(heard(m),['fighter-ready']);
    const b=place(m,x,y);m.ticks=cycle+t-2-m.introFrames;m.step();assert.equal(b.percent,0);frame(m);
    m.step();frame(m,false);assert.equal(b.percent,dmg*b.profile.taken);assert.ok(b.vy<0&&b.stun>0);
    assert.ok(heard(m).includes('hit'));
    place(m,x,y);m.step();assert.equal(b.percent,dmg*b.profile.taken);
    assert.ok(!heard(m).includes('hit'));
  }
});
test('seam crossings, foundry presses and Carrion magnets only sound on contact',()=>{
  for(const [key,tick,x,sound] of [['main-worldseam',1,1450,'achievement'],
    ['variant-obsidian-foundry',300,1500,'bigwave'],['main-carrion-exchange',290,1450,'hit']]){
    const m=duel(key);
    place(m,x,m.arena.origin);m.ticks=Math.max(0,tick-1-m.introFrames);m.step();
    assert.deepEqual(heard(m),[sound],key);
    m.step();assert.deepEqual(heard(m),[],key);
    const off=versus(key,presets[1]);
    place(off,x,off.arena.origin);off.ticks=Math.max(0,tick-1-off.introFrames);off.step();
    assert.deepEqual(heard(off),[],key);
  }
});
test('Competitive disables hazardous interactions and retains swinging terrain',()=>{
  const m=versus('main-prison',presets[1]);
  place(m,1260,2250);m.step(ATTACK);assert.equal(m.arena.stage.prisonerRushes.length,0);
  const gate=versus('main-worldseam',presets[1]);
  const b=place(gate,1450,2080);gate.step();assert.equal(b.x,-1550);
  const trays=versus('variant-sorting-floor',presets[1]);
  const tray=trays.arena.moving[0],x=tray.left;
  tick(trays,40);assert.notEqual(tray.left,x);
  assert.equal(versus('main-frostbite-fjord',presets[1]).arena.stage.frostbiteSnowbanks.length,0);
});
test('a Frostbite bank supports landings until an ice shot shatters it',()=>{
  const m=duel('main-frostbite-fjord'),s=m.arena.stage;
  const b=place(m,3000,2199);tick(m,5);
  assert.ok(b.floor.bank);const top=b.y;
  assert.ok(s.fx.hitFrostbiteSnowbankWithIce(3000,2238,10,1,true));
  m.step();assert.ok(!b.floor&&b.y>top);
  assert.deepEqual(m.arena.banks.map(b=>b.hp),[42,0,48]);
  assert.equal(s.frostbiteSnowbanks.length,2);frame(m);
});
test('sudden death sends piranhas into the water and the bite has a cooldown',()=>{
  const g=duel('main-dock'),s=g.arena.stage;
  g.overtime=true;tick(g,132);assert.equal(s.piranhaHazards.length,1);
  const p=s.piranhaHazards[0];
  p.retargetCooldown=0;
  const b=place(g,p.x,p.y+40);
  g.step();assert.ok(b.percent>0&&p.biteCooldown>0);
  const damage=b.percent;g.step();assert.equal(b.percent,damage);frame(g);
  assert.ok(Number.isFinite(s.check()));
});
test('airborne jetstreams accelerate a dive while the stillness field damps launch velocity',()=>{
  const g=duel('variant-peregrine-run'),b=place(g,3000,1200);
  g.step(RIGHT);
  const vx=b.vx;g.arena.stage.applyPeregrineRunJetstreams();
  assert.equal(b.vx,vx+.26);
  const m=duel('main-silent-amphitheater');m.step();
  const p=place(m,3000,1790);Object.assign(p,{vx:10,vy:-10,stun:23});
  m.arena.stage.applySilentAmphitheaterStillnessField();
  assert.equal(p.vx,10*.987);assert.equal(p.vy,-10*.994);
});
test('replay seeks reconstruct moving platforms, city bursts, active magnets and vines',()=>{
  for(const key of ['variant-sorting-floor','main-city','main-vibrant-jungle']){
    const g=versus(key),run=structuredClone(g.run),inputs=new Uint16Array(810);
    for(let i=0;i<405;i++){
      const mask=inputs[2*i]=i%80<4?UP:0;
      g.step(mask,0);
    }
    const replay=new Playback({revision,run,inputs,markers:[],end:stateCheck(g)});
    replay.seek(311);const picture=frame(replay.game);
    replay.seek(400);replay.seek(15);replay.seek(311);
    assert.equal(frame(replay.game),picture,key);
    replay.seek(405);assert.equal(stateCheck(replay.game),stateCheck(g),key);
  }
});
test('playing and seeking a tape reproduce cue timing without consuming gameplay randomness',()=>{
  const g=versus('main-stormglass-refinery'),run=structuredClone(g.run),inputs=new Uint16Array(300);
  const cues=[];
  for(let i=0;i<150;i++){
    inputs[2*i]=i===0?SPECIAL:i===52?ATTACK:0;
    g.step(inputs[2*i],0);cues.push([...g.sounds.commands]);
  }
  const p=new Playback({revision,run,inputs,markers:[],end:stateCheck(g)});
  for(const start of [0,70,8]){
    p.seek(start);
    while(p.advance())assert.deepEqual(p.game.sounds.commands,cues[p.frame-1]);
    assert.equal(stateCheck(p.game),stateCheck(g));
  }
});
test('the online checksum sees actors, grips and levers but ignores painting',()=>{
  for(const key of ['main-dock','main-prison','main-vibrant-jungle','variant-sorting-floor']){
    const a=versus(key),b=versus(key);
    for(let i=0;i<140;i++){a.step();b.step();if(i%22===0)frame(b);}
    assert.equal(stateCheck(a),stateCheck(b),key);
    b.sounds.playRebirthNovaSfx();
    assert.equal(stateCheck(a),stateCheck(b),key);
    const s=b.arena.stage;
    if(s.swingingVines.length)s.swingingVines[0].angle+=.1;
    else if(b.arena.moving.length)b.arena.moving[0].left+=2;
    else if(key==='main-dock')s.dockLeverCooldown++;
    else s.prisonLeverHeld[1]=true;
    assert.notEqual(stateCheck(a),stateCheck(b),key);
  }
});
test('Classic arena changes affect collisions, special moves and artwork together',()=>{
  const battle=hero=>new SoloMatch({mode:'classic',index:7,hero,intensity:5,phase:0},12);
  for(const hero of ['penguin','hummingbird','turkey','rooster','phoenix','roadrunner']){
    const m=battle(hero),a=m.arena,s=a.stage,boss=m.foes[0],n=a.floors.length;
    boss.stocks=1;m.ticks=419-m.introFrames;m.step();frame(m);
    if(hero==='rooster')assert.equal(s.classicDawnBells.length,3);
    else if(hero==='phoenix')assert.equal(a.vents.length,5);
    else{
      const count=n-({penguin:4,turkey:2,hummingbird:1,roadrunner:1})[hero];
      assert.equal(a.floors.length,count,hero);assert.equal(s.fx.platforms.length,count,hero);
      if(hero==='hummingbird'){
        m.ticks=569-m.introFrames;m.step();assert.equal(a.floors.length,n);assert.equal(s.classicClosedHeartbloomPetal,null);
      }
    }
  }
});
