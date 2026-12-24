import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stages} from '../src/catalog.js';
import {fighterSlot,presets} from '../src/battles.js';
import {advanceIntro,introLabel} from '../src/intro.js';
import {LEFT,RIGHT} from '../src/match.js';
import {VersusMatch} from '../src/versus-match.js';
import {SoloMatch} from '../src/solo-match.js';
import {TrainingMatch} from '../src/training.js';
import {lessons} from '../src/academy.js';
import {Recording,Playback,revision} from '../src/replay.js';
import {stateCheck} from '../src/lockstep.js';

function battle(stage,n=2,teams=false,seed=31){
  const slots=['eagle','penguin','pigeon','falcon'].slice(0,n).map((key,i)=>fighterSlot(key,0,i%2));
  // Undo the series seed mix so the opening uses the desktop fixture seed.
  return new VersusMatch({mode:'battle',slots,teams,stage,maps:[stage],history:[],
    rules:{...presets[0],stocks:1},seed:(seed^0x9e3779b9)>>>0});
}
const campaign=(mode,index,hero='pigeon')=>new SoloMatch({mode,index,hero,level:'normal',
  part:'fight',phase:0,echo:0,intensity:5,deaths:0});
const lineup=g=>g.birds.map(b=>[3000+b.x,g.arena.origin+b.y,b.facing]);
const swings=g=>g.arena.moving.map(p=>[p.left,p.right,p.y]);
function count(g){
  let left=g.introFrames;
  while(left)left=advanceIntro(g,left);
}

test('desktop slot order, facing, split decks and team roofs use world coordinates',()=>{
  assert.deepEqual(lineup(battle('main-forest')),[[2174.4,2400,1],[3825.6,2400,1]]);
  assert.deepEqual(lineup(battle('main-battlefield',4,true)),
    [[2613.6,2320,1],[2871.2,2320,1],[3128.8,2320,1],[3386.4,2320,1]]);
  assert.deepEqual(lineup(battle('main-dock',3)),[[1080,2260,1],[2200,2260,1],[4000,2180,1]]);
  assert.deepEqual(lineup(battle('variant-rooftop-relay',4)),
    [[550,2150,1],[1530,1880,1],[2595,1580,-1],[3620,1900,-1]]);
  assert.deepEqual(lineup(battle('variant-rooftop-relay',4,true)),
    [[250,2150,1],[1220,1880,-1],[850,2150,1],[1840,1880,-1]]);
  for(const {key} of stages)for(const n of [2,3,4]){
    const g=battle(key,n);
    for(const b of g.birds){
      if(key==='main-worldseam'&&n===3&&b.id===1){
        assert.deepEqual([b.x,b.y,b.floor],[0,0,null]);continue;
      }
      assert.ok(b.floor&&b.y===b.floor.y&&b.x>=b.floor.left&&b.x<=b.floor.right,key);
    }
  }
});

test('campaign allies take early slots while scripts keep their own entrances and stage variants',()=>{
  const story=campaign('story',0);
  assert.deepEqual([...story.birds].sort((a,b)=>a.x-b.x).map(b=>b.key),['pigeon','mockingbird','raven','falcon']);
  assert.deepEqual(lineup(campaign('classic',6,'turkey')).slice(0,3),
    [[3000,2070,1],[980,2070,1],[5020,2070,-1]]);
  assert.equal(campaign('classic',5,'penguin').arena.data.surfaces.length,6);
  const ash=campaign('rush',1),titan=campaign('rush',2);
  assert.equal(ash.arena.data.base,'cave');assert.equal(ash.arena.island,false);
  assert.equal(titan.arena.data.base,'battlefield');assert.equal(titan.arena.water,null);
  assert.deepEqual(lineup(titan),[[2052.4,1970,1],[3000,1970,1],[3947.6,1970,1]]);
});

test('the standard random stage draw uses a separate stream and old tapes keep their draw',()=>{
  const {run}=battle('main-forest');
  run.stage='';run.maps=stages.map(s=>s.key);
  const fresh=new VersusMatch(run),old=new VersusMatch(run,true);
  assert.equal(fresh.arena.key,'main-city');
  assert.deepEqual(fresh.arena.stage.cityStars,battle('main-city').arena.stage.cityStars);
  assert.equal(old.arena.key,run.maps[11]);
  assert.deepEqual(old.birds.map(b=>b.facing),[1,-1]);
  assert.equal(old.introFrames,0);
});

test('Forest, Cave and Jungle consume desktop map rolls without changing the shared stage catalog',()=>{
  for(const [key,first,n,expected] of [
    ['main-forest',18,25,[5619.586106992287,1199.8227519958727,331.9311756609035,30]],
    ['main-cave',9,20,[510,535.5325614995716,280,34]],
    ['main-vibrant-jungle',27,12,[537.4639073799485,1633.5676303999116,213.19311756609034,38]]
  ]){
    const catalog=stages.find(s=>s.key===key),before=structuredClone(catalog);
    const g=battle(key),a=g.arena.data,b=battle(key,2,false,32).arena.data;
    assert.equal(g.seed,31);
    assert.deepEqual(a.surfaces[first],expected);
    assert.deepEqual(a,battle(key,4,true).arena.data);
    assert.equal(a.surfaces.filter((p,i)=>p.some((v,j)=>v!==b.surfaces[i][j])).length,n);
    if(key==='main-vibrant-jungle'){
      const [x,y,w]=expected;
      assert.deepEqual(a.nectar[0],[x+w/2,y-36,true]);
      assert.deepEqual(a.nectar.slice(-3),before.nectar.slice(-3));
    }
    assert.deepEqual(catalog,before);
  }
});

test('the 3-2-1 lock advances swinging platforms, then GO accepts input for the first time on tick 180',()=>{
  const g=battle('variant-sorting-floor'),start=swings(g),initial=lineup(g),time=g.time;
  const labels=[];
  let remaining=g.introFrames;
  while(remaining>0){
    labels.push(introLabel(g,remaining));
    remaining=advanceIntro(g,remaining);
  }
  labels.push(introLabel(g,remaining));
  assert.deepEqual(labels,['3','2','1'].flatMap(n=>Array(60).fill(n)));
  assert.equal(g.arena.stage.simTick,179);assert.notDeepEqual(swings(g),start);
  assert.deepEqual(lineup(g),initial);assert.deepEqual([g.ticks,g.time,g.items.length],[0,time,0]);
  g.step(RIGHT);
  assert.equal(g.arena.stage.simTick,180);assert.equal(g.time,time-1);assert.ok(g.birds[0].vx>0);
  for(let i=0;i<40;i++){assert.equal(introLabel(g,0),'GO!');g.step();}
  assert.equal(introLabel(g,0),'');
  const m=battle('main-forest');m.random=()=>0;
  for(let i=0;i<300;i++)m.step();
  assert.equal(m.items.length,0);m.step();
  assert.equal(m.simTick,480);assert.equal(m.items.length,1);
});

test('Training bypasses the intro and restores the guided spawn and generated map on reset',()=>{
  function drill(id){
    const lesson=lessons.find(l=>l.id===id);
    return new TrainingMatch({...lesson,lesson,seed:9876});
  }
  const g=drill('RECOVERY_AND_LEDGE');
  assert.deepEqual(lineup(g),[[2664,2560,1],[3220,2320,1]]);
  assert.equal(g.birds[0].floor,null);assert.equal(introLabel(g,0),'');
  g.step();assert.equal(g.arena.stage.simTick,1);
  const bat=drill('BAT_DRILL'),initial=lineup(bat),layout=bat.arena.data.surfaces;
  assert.deepEqual(initial,[[3425,2039,1],[3475,2400,1]]);
  bat.step(RIGHT);bat.reset();
  assert.deepEqual(lineup(bat),initial);assert.deepEqual(bat.arena.data.surfaces,layout);
});

test('seeking a new recording reconstructs the same seeded terrain and pre-fight platform motion',()=>{
  for(const key of ['main-forest','main-cave','main-vibrant-jungle','variant-sorting-floor']){
    const g=battle(key),r=new Recording(g);
    count(g);g.step(LEFT);r.capture(g,[LEFT,0]);
    const first=stateCheck(g),initial=swings(g);
    while(g.winner===null&&r.frames<800){g.step(LEFT);r.capture(g,[LEFT,0]);}
    assert.equal(g.winner,1);
    const {tape}=r.finish(g,0);assert.equal(tape.revision,revision);
    const p=new Playback(tape);p.seek(p.length);p.seek(1);
    assert.deepEqual(p.game.arena.data.surfaces,g.arena.data.surfaces);
    assert.deepEqual(swings(p.game),initial);assert.equal(stateCheck(p.game),first);
    p.seek(p.length);assert.equal(stateCheck(p.game),stateCheck(g));
  }
});
