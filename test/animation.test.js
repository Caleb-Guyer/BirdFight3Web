import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {Match,profiles,ATTACK,RIGHT,SPECIAL,AIM_DOWN,DOWN,UP} from '../src/match.js';
import {normal} from '../src/combat.js';
import {normals} from '../src/normal-data.js';
import {skins} from '../src/reward-catalog.js';
import {specialCheck} from '../src/specials/world.js';
import {sceneFor,drawFighters} from '../src/art/scene.js';
import {fighterImages} from '../src/art/images.js';
import {Canvas,Color,ColorAdjust} from '../src/art/canvas.js';

function duel(key,other='eagle'){
  const game=new Match('local',7283,[key,other]);
  game.birds[0].x=-56;game.birds[1].x=56;
  return game;
}
function step(g,n,input=0){
  for(let i=0;i<n;i++)g.step(input);
}
// Check all drawing arguments, including coordinates buried inside polygon
// arrays, the color alpha channel, and the frame offsets for photographs.
function render(g,images={},record=false){
  let stack=0,draws=0;
  const commands=[];
  const check=(...args)=>{
    for(const v of args)if(v==null||typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&/NaN|undefined/.test(v))
      assert.fail('Invalid graphics argument in '+g.keys+' '+args);
  };
  const ctx=new Proxy({},{
    set(o,k,v){check(v);if(record)commands.push([k,v]);o[k]=v;return true;},
    get(o,k){
      if(k in o)return o[k];
      return (...args)=>{
        check(...args);
        if(k==='save')stack++;
        if(k==='restore'&&--stack<0)assert.fail('Unbalanced restore');
        if(k==='fill'||k==='stroke'||k==='drawImage')draws++;
        if(record)commands.push([k,...args]);
      };
    }
  });
  drawFighters(ctx,g,g.birds,images,true,true,{width:1280,height:720,left:-640,top:-400,scale:1});
  assert.equal(stack,0);assert.ok(draws>0);
  return commands;
}

test('all 345 normal attacks follow their authored startup, active and recovery timelines',()=>{
  let n=0;
  for(const key of Object.keys(profiles)){
    for(const variant of Object.keys(normals[key])){
      const g=duel(key),[b,o]=g.birds;
      o.x=600;
      if(variant.endsWith('_AIR')){b.floor=null;b.y=-800;}
      normal(g,b,variant,variant.endsWith('_SMASH')?40:0);
      const m=b.move;
      for(let i=1;i<=m.startup+m.active;i++){
        g.step();
        if(![1,m.startup,m.startup+m.active].includes(i))continue;
        const view=sceneFor(g).players[0];
        // With one recovery frame the simulation has already released the
        // attack at this boundary. Its pose blends back toward idle.
        if(i===m.duration){
          assert.equal(view.currentDisplayedAttackVariant(),null);
          assert.equal(view.animationState,'IDLE');render(g);continue;
        }
        assert.equal(view.currentDisplayedAttackVariant(),variant,key);
        assert.equal(view.currentNormalAttackPhase(),i===1?'STARTUP':i===m.startup?'ACTIVE':'RECOVERY',key+' '+variant);
        assert.ok(Object.values(view.displayPose).every(Number.isFinite));
        render(g);
      }
      n++;
    }
  }
  assert.equal(n,345);
});

test('every costume draws its attack, including optional sheets and photo frames',async()=>{
  const art=await fighterImages(skins,async file=>{
    assert.ok(statSync(new URL('../assets/'+file,import.meta.url)).size>0);
    return {file,width:640,height:1440};
  });
  assert.equal(Object.keys(art).length,8);
  assert.deepEqual(await fighterImages([null,skins[0]],()=>assert.fail('Unneeded file')), {});
  for(const s of skins){
    const g=duel(s.bird),b=g.birds[0],images={outfits:[s],art};
    render(g,images);
    normal(g,b,'SIDE_SMASH',33);step(g,5);
    const calls=render(g,images,true);
    const frame=calls.find(c=>c[0]==='drawImage');
    if(s.key==='PREMIUM_PIGEON')assert.deepEqual(frame.slice(1,6),[art.premium,480,640,160,160]);
    if(s.key==='STOCK_PHOTO_EAGLE')assert.equal(frame[1],art.eagleAttack);
    if(s.key==='STOCK_PHOTO_TURKEY')assert.equal(frame[1],art.turkeyAttack);
    assert.equal(sceneFor(g).players[0].appliedSkinKey,s.key);
  }
});

test('shadow copies shade solid paints without leaking their effect onto other fighters',()=>{
  const ctx={save(){},restore(){}},g=new Canvas(ctx);
  const shade=new ColorAdjust(),paint=Color.rgb(255,230,215,.64);
  shade.setSaturation(-1);shade.setBrightness(-.62);shade.setContrast(.72);
  g.save();g.setEffect(shade);
  g.setFill(paint);g.setStroke(paint);
  const gray=Math.round(255*((.213+.715*230/255+.072*215/255)*.38*1.72-.36));
  assert.equal(ctx.fillStyle,'rgba('+[gray,gray,gray,.64]+')');
  assert.equal(ctx.strokeStyle,ctx.fillStyle);
  assert.ok(!('filter' in ctx));
  g.restore();g.setFill(paint);
  assert.equal(ctx.fillStyle,paint.toString());
});

test('hitstop and repeated paints freeze the pose, particles and visual clock',()=>{
  const g=duel('mockingbird');
  g.birds[0].ult=100;g.step(SPECIAL);
  assert.ok(g.freeze>0);
  const s=sceneFor(g),clock=s.players[0].animationGlobalFrame;
  const before=specialCheck(g),first=render(g,{},true);
  assert.ok(s.particles.length>0);
  g.step();assert.equal(s.players[0].animationGlobalFrame,clock);
  assert.deepEqual(render(g,{},true),first);
  assert.equal(specialCheck(g),before);
  step(g,g.freeze+1);assert.equal(s.players[0].animationGlobalFrame,clock+1);
});

test('paint cadence leaves gameplay, special particles and blended poses unchanged',()=>{
  for(const key of ['rooster','raven','phoenix','penguin','grinchhawk','shoebill','pterodactyl']){
    const a=duel(key),b=duel(key);
    render(a);
    a.birds[0].ult=b.birds[0].ult=100;
    for(let t=0;t<215;t++){
      const input=t<30?SPECIAL:t===175?SPECIAL|AIM_DOWN:0;
      a.step(input);b.step(input);
      if(t%3===0)render(a);
    }
    assert.equal(specialCheck(a),specialCheck(b),key);
    assert.equal(a.seed,b.seed);
    assert.deepEqual(sceneFor(a).players[0].displayPose,sceneFor(b).players[0].displayPose);
    assert.deepEqual(sceneFor(a).particles,sceneFor(b).particles);
  }
});

test('charge, shield, launch trails, ring-outs and new stocks reset on simulation ticks',()=>{
  const g=duel('bat'),[b]=g.birds;
  step(g,19,RIGHT|ATTACK);render(g);
  const scene=sceneFor(g),original=scene.players[0];
  assert.ok(original.attackChargeFrames>0&&scene.particles.length>0);
  const h=duel('eagle');
  step(h,5,DOWN);render(h);
  assert.equal(sceneFor(h).players[0].animationState,'SHIELD');
  b.floor=null;b.y=-100;b.move=null;b.vx=24;b.tumble=30;b.stun=20;
  g.step();assert.ok(scene.launchTrailEffects.length);render(g);
  b.x=g.arena.bounds[1]+500;g.step();
  assert.equal(scene.blastZoneKoEffects[0].side,'RIGHT');
  render(g);step(g,96,UP);
  assert.notEqual(scene.players[0],original);
  assert.equal(scene.blastZoneKoEffects.length,0);
});
