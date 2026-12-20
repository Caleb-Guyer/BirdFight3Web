import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Match,profiles,RIGHT,SPECIAL,AIM_UP,AIM_DOWN} from '../src/match.js';
import {world,specialCheck} from '../src/specials/world.js';
import {drawFighters} from '../src/art/scene.js';

function duel(key,distance=84,other='eagle'){
  const g=new Match('local',867,[key,other]);
  g.birds[0].x=-distance/2;g.birds[1].x=distance/2;
  return g;
}
function step(g,n,mask=0){for(let t=0;t<n;t++)g.step(mask);}

// Desktop state after the opening frame. Some timers count down in the
// move handler, others in the following tick's shared timer pass.
const openings={
  pigeon:['pigeonCoronationTimer',96],eagle:['eagleSkySovereignTimer',90],
  falcon:['falconTerminalVelocityTimer',28],phoenix:['phoenixRebirthNovaTimer',109],
  hummingbird:['hummingFrenzyTimer',74],turkey:['turkeyHarvestTribunalTimer',156],
  rooster:['chickMinions',21],roadrunner:['roadrunnerRedlineTimer',84],
  penguin:['penguinAbsoluteZeroTimer',177],shoebill:['shoebillFinalStillnessTimer',176],
  mockingbird:['mockingbirdShadowMinions',3],razorbill:['razorbillGuillotineTimer',108],
  grinchhawk:['grinchGiftstormTimer',167],vulture:['vultureBlackSkyTimer',165],
  opiumbird:['opiumUltimateTimer',360],titmouse:['titmouseMobbingTimer',8],
  bat:['batCathedralTimer',168],pelican:['pelicanMaelstromTimer',167],
  heisenbird:['heisenUltimateTimer',300],raven:['ravenUltimateWindupTimer',30],
  goose:['gooseUltimateTimer',179],kiwi:['kiwiUltimateTimer',163],pterodactyl:['phase',4]
};

test('all 23 Ultimates enter their own sequence and connect against a nearby opponent',()=>{
  assert.deepEqual(Object.keys(openings).sort(),Object.keys(profiles).sort());
  for(const [key,[field,expected]] of Object.entries(openings)){
    const g=duel(key),[b,o]=g.birds,w=world(g),a=w.players[0];
    b.ult=100;g.step(SPECIAL);
    const value=field==='phase'?a.pterodactyl.phase:field in w?w[field].length:a[field];
    assert.equal(value,expected,key+' '+field);
    let peak=o.percent;
    for(let i=0;i<440;i++){
      g.step(i<21?SPECIAL:0);
      peak=Math.max(peak,o.percent);
    }
    assert.ok(peak>0&&Number.isFinite(peak),key);
    assert.ok(!b.move?.ultimate,key+' exits the sequence');
  }
});

test('every directional move and Ultimate has finite drawing coordinates and simulation state',()=>{
  const context=new Proxy({},{get:(_,method)=>(...args)=>{
    if(args.some(x=>x==null||typeof x==='number'&&!Number.isFinite(x)))assert.fail(method+' '+args);
  }});
  for(const key of Object.keys(profiles)){
    for(const input of [0,RIGHT,AIM_UP,AIM_DOWN,'ultimate']){
      const g=duel(key),b=g.birds[0];
      if(input==='ultimate')b.ult=100;
      for(let i=0;i<240;i++){
        g.step(i<27?SPECIAL|(typeof input==='number'?input:0):0);
        if(i%3===0)drawFighters(context,g,g.birds);
        if(i%30===0){
          const a=world(g).players[0];
          assert.ok(!Object.values(a).some(Number.isNaN),key+' '+input);
          for(const p of [...g.objects,...g.shots])assert.ok(Number.isFinite(p.x+p.y+p.vx+p.vy),key);
        }
      }
    }
  }
});

test('Egg Volley uses the desktop charge boundaries and one shared cast per volley',()=>{
  for(const [held,count] of [[1,1],[11,1],[12,2],[23,2],[24,3],[35,3],[36,4]]){
    const g=duel('eagle',760);
    step(g,held,SPECIAL);g.step();
    assert.equal(g.shots.length,count,'held '+held);
    assert.ok(g.shots.every(p=>p.use===g.birds[0].cast));
    assert.equal(g.birds[0].cooldown.neutral,52);
  }
});

test('Beak Lunge respects startup, tuned damage, velocity, hitstun and the full reuse timer',()=>{
  const g=duel('pterodactyl',80),[b,o]=g.birds;
  g.step(SPECIAL|RIGHT);
  assert.equal(b.cooldown.side,80);
  step(g,5);assert.equal(o.percent,0);
  g.step();
  const damage=12*b.profile.dealt*o.profile.taken;
  assert.equal(o.percent,damage);
  const scale=1+(damage/115)**1.18+damage/55;
  assert.ok(Math.abs(o.vx-14*scale*1.08*.98)<1e-8);
  assert.ok(Math.abs(o.vy-(-7*scale+.75))<1e-8);
  assert.equal(o.stun,15);
  step(g,45);assert.ok(!b.move&&b.cooldown.side>0);
  assert.equal(g.special(b,o,'side'),false);
  step(g,40);assert.equal(g.special(b,o,'side'),true);
});

test('recovery, independent cooldowns, traps and active minions participate in lockstep',()=>{
  const g=duel('penguin',380),[p,o]=g.birds;
  g.step(SPECIAL|AIM_DOWN);g.step();g.step(SPECIAL|RIGHT);
  assert.equal(g.shots[0].kind,'ball');assert.equal(g.fort,null);
  assert.equal(p.cooldown.side,46);assert.equal(p.cooldown.down,60);
  assert.equal(g.special(p,o,'side'),false);
  assert.equal(g.special(p,o,'up'),true);
  const c=duel('rooster'),w=world(c);
  c.step();const before=specialCheck(c);
  w.chickMinions[0].attackCooldown++;
  assert.notEqual(specialCheck(c),before);
  const h=duel('titmouse');h.step(SPECIAL|AIM_DOWN);h.step();
  const prior=specialCheck(h);
  world(h).players[0].titmouseSeedStashes[0].lifeFrames--;
  assert.notEqual(specialCheck(h),prior);
});

test('Statue Counter and Counter Cut absorb the incoming strike and return damage',()=>{
  for(const key of ['shoebill','razorbill']){
    const g=duel(key),[b,o]=g.birds;
    g.step(SPECIAL|AIM_DOWN);g.hit(o,b,14,5,-.7,'attack');
    step(g,22);
    assert.equal(b.percent,0);assert.ok(o.percent>0&&b.cooldown.down>0);
  }
});

test('Forest Lounge can capture and use each other bird’s neutral',()=>{
  for(const other of Object.keys(profiles).filter(k=>k!=='mockingbird')){
    const g=duel('mockingbird',80,other),b=g.birds[0];
    g.step(SPECIAL|AIM_DOWN);step(g,5);
    assert.equal(b.copy,other);
    g.step(SPECIAL);assert.equal(b.cast.name,'Mimic',other);
    step(g,36,SPECIAL);step(g,142);
    assert.ok(Number.isFinite(b.x+b.y+b.percent),other);
  }
});

test('regular chicks charge Rooster, swarm hits and crow contact leave both meters alone',()=>{
  for(const swarm of [false,true]){
    const g=duel('rooster'),[b,o]=g.birds;
    if(swarm)b.ult=100;
    g.step(swarm?SPECIAL:SPECIAL|RIGHT);
    for(let i=0;i<60&&!o.percent;i++)g.step();
    assert.equal(o.percent,2*o.profile.taken);
    assert.equal(b.ult,swarm?0:o.percent*.35*b.profile.ult);
    assert.equal(o.ult,0);
  }
  const g=duel('vulture'),[b,o]=g.birds,w=world(g);
  w.run(()=>w.players[1].receiveOwnedMinionDamage(10,w.players[0]));
  assert.equal(o.percent,10*b.profile.dealt*o.profile.taken);
  assert.equal(b.ult,0);assert.equal(o.ult,0);
});
