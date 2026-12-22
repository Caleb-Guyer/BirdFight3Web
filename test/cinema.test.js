import {drawVictoryPose,drawResults,intro} from '../src/cinema/victory.js';
import {feathers} from '../src/art/palette.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Film} from '../src/cinema/film.js';
import {endings,creditsRoster} from '../src/cinema/desktop.js';
import {skins} from '../src/rewards.js';
import {storyArchive,endingArchive} from '../src/featherpedia.js';
import {Journal,missions,pages} from '../src/progress.js';
import {classic,scenes} from '../src/episodes.js';
import {direction,tableaux} from '../src/audio/cues.js';
import {phaseScene} from '../src/story/dialogue.js';

const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const data=new Journal(store()).data;
const stories=storyArchive(data).map(e=>({mode:'story',...e,hero:e.choices[0],replay:true}));
const routes=endingArchive(data).map(e=>({mode:'classic',...e,hero:e.choices[0],replay:true}));

// Validate every coordinate and paint sent to Canvas, including nested bird
// artwork and gradients. No window, audio device or OS input is needed.
function canvas(){
  let depth=0,draws=0;
  const check=(...args)=>{
    for(const v of args)if(v==null||typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&/NaN|undefined/.test(v))
      assert.fail('Invalid drawing value '+args);
  };
  const ctx=new Proxy({canvas:{width:1600,height:900},measureText:s=>({width:s.length*15})},{
    set(o,k,v){check(v);o[k]=v;return true;},
    get(o,k){
      if(k in o)return o[k];
      if(k==='createLinearGradient'||k==='createRadialGradient')return (...args)=>{check(...args);return {addColorStop:check};};
      return (...args)=>{
        check(...args);
        if(k==='save')depth++;
        if(k==='restore'&&--depth<0)assert.fail('Unbalanced restore');
        if(k==='fill'||k==='stroke'||k==='fillRect'||k==='drawImage')draws++;
      };
    }
  });
  function frame(f){
    draws=0;f.draw();assert.equal(depth,0);assert.ok(draws>0);
  }
  return {ctx,frame};
}
test('dynamic phase scenes animate the mission lead, relay and last wing in the campaign player',()=>{
  const {ctx,frame}=canvas();
  for(const [index,m] of missions.entries())for(let phase=1;phase<m.phases.length;phase++){
    const hero=index===39?'mockingbird':m.choices[0];
    const scene=phaseScene(m,phase,hero,'music-city.mp3');
    const special=index===39&&[2,4].includes(phase);
    assert.equal(scene.lines.length,special?phase===2?6:8:2);
    const film=new Film({mode:'story',part:'phase',hero,index,scene},ctx);
    assert.equal(film.current.song,special?'music-null-rock.mp3':'music-city.mp3');
    if(!special)assert.equal(film.player.lines[0].bird,hero.toUpperCase());
    if(special&&phase===4)assert.equal(film.player.lines[6].speaker,'Charles');
    for(const line of scene.lines){
      assert.equal(film.player.lines[film.index].shot,line.shot);
      film.tick(.25);frame(film);film.next();
    }
    assert.ok(film.ended);
  }
});
test('all 81 Story scripts retain their original camera and actor cues for every legal lead',()=>{
  const {ctx,frame}=canvas(),seen=new Set(),films=new Set();
  for(const r of stories.filter(e=>scenes[e.id]))for(const hero of r.choices){
    const film=new Film({...r,hero},ctx);
    films.add(r.id);
    const scene=scenes[r.id];let song=scene.musicCue;
    for(const [i,line] of film.script.entries()){
      const original=scene.lines[line.source];
      const visual=film.player.lines[i];
      song=original.song||song;
      assert.equal(line.song,song);assert.ok(existsSync('assets/audio/'+song));
      assert.equal(line.text,original.text);assert.ok(!original.when||original.when===hero);
      assert.deepEqual({shot:visual.shot,motion:visual.motion},direction(scene,line.source));
      assert.equal(film.index,i);assert.equal(film.current,line);
      film.tick(.29);frame(film);
      if(!seen.has(line.art)){film.tick(1.36);frame(film);}
      seen.add(line.art);film.next();
    }
    assert.ok(film.ended);
  }
  assert.equal(films.size,81);
  assert.equal(seen.size,Object.values(scenes).flatMap(s=>s.lines).length);
});
test('all 23 six-beat endings animate, with the matching narration, music, bosses and tableau sounds',()=>{
  const {ctx,frame}=canvas();
  assert.equal(routes.length,23);
  for(const r of routes){
    const original=endings[r.hero.toUpperCase()],cues=[];
    const f=new Film(r,ctx,{effects:{cue:(name,kind)=>cues.push(kind)}});
    assert.equal(f.player.boss.type,original.defeatedBoss);
    assert.equal(f.player.cinematic.routeRecord,null);
    assert.equal(f.title,classic[r.hero].ending.title);
    assert.ok(existsSync('assets/audio/'+original.musicCue));
    for(const [i,beat] of original.beats.entries()){
      assert.equal(beat.tableau,tableaux[i]);assert.equal(f.index,i);
      assert.equal(f.duration,i===5?7.2:6.2);
      assert.equal(f.current.song,original.musicCue);
      assert.equal(beat.narration,classic[r.hero].ending.beats[i]);
      for(const dt of [.43,2.48,2.99]){f.tick(dt);frame(f);}
      f.tick(f.duration-f.elapsed+.001);
    }
    assert.ok(f.ended);
    assert.deepEqual(cues,cues.length===1?tableaux.slice(0,1):tableaux);
    if(r.hero==='roadrunner')assert.equal(cues.length,1);
    if(r.hero==='eagle')assert.equal(cues.length,6);
  }
  for(const skin of skins){
    const f=new Film(routes.find(r=>r.hero===skin.bird),ctx,{skin:skin.key});
    f.tick(1.5);frame(f);assert.equal(f.player.narrator.appliedSkinKey,skin.key);
  }
});
test('opening and closing books turn over 720ms and pause with their text clock',()=>{
  const {ctx,frame}=canvas();
  for(const r of stories.filter(e=>['opening','epilogue'].includes(e.part))){
    const sounds=[],f=new Film(r,ctx,{effects:{cue:key=>sounds.push(key)}});
    assert.equal(f.script.length,10);
    assert.equal(f.current.song,r.part==='opening'?'music-prologue.mp3':'music-credits.mp3');
    for(let i=0;i<10;i++){
      assert.equal(f.index,i);frame(f);
      assert.ok(f.duration>=10&&f.duration<=22);
      f.tick(f.duration+.01);
      if(i===9)break;
      assert.equal(f.player.pageIndex,i);assert.ok(f.player.turning);
      f.tick(.36);frame(f);f.paused=true;f.tick(10);assert.equal(f.elapsed,.36);
      f.paused=false;f.tick(.37);assert.equal(f.player.pageIndex,i+1);
      assert.ok(!f.player.turning);
    }
    assert.ok(f.ended);assert.deepEqual(sounds,Array(9).fill('playCampaignProloguePageTurnCue'));
  }
});
test('the full 76-second credits animate all scrapbook fighters and finish once',()=>{
  const {ctx,frame}=canvas();let ends=0;
  const f=new Film(stories.find(e=>e.part==='credits'),ctx,{finish:()=>ends++});
  assert.equal(f.current.song,'music-credits.mp3');
  for(let i=0;i<76;i++){frame(f);f.tick(1);}
  assert.equal(creditsRoster.length,21);
  assert.deepEqual(new Set([...f.cast.actors.values()].map(a=>a.type)),new Set(creditsRoster));
  f.next();f.finish();assert.equal(ends,1);
});
test('manual reading, auto timing, saved checkpoints and Vault replay keep separate progress',()=>{
  const mem=store(),j=new Journal(mem),{ctx}=canvas();
  const r=j.start('story',0,'pigeon');j.advanceScene(r);
  const f=new Film(r,ctx,{line:f=>{r.line=f.index;j.save();},finish:()=>j.advanceScene(r)});
  f.manual=true;f.tick(31);assert.equal(f.index,0);
  f.next();assert.equal(new Journal(mem).data.story.runs[missions[0].id].line,1);
  f.next(-1);f.manual=false;f.tick(f.duration-.02);assert.equal(f.index,0);
  f.tick(.04);assert.equal(f.index,1);f.finish();f.finish();assert.equal(r.part,'fight');
  const c=j.start('classic',0,'eagle');c.index=7;c.score=14000;c.continues=1;j.setPart(c,'ending');
  const ending=new Film(c,ctx,{finish:()=>j.advanceScene(c)});
  assert.match(ending.player.cinematic.routeRecord,/TEMPEST SUMMIT UNLOCKED.*SCORE 9,000/);
  ending.finish();ending.finish();assert.equal(j.data.classic.records.eagle.clears,1);
  const before=structuredClone(j.data);
  for(const e of [...storyArchive(j.data),...endingArchive(j.data)].filter(e=>e.unlocked)){
    const run={...e,hero:e.choices[0],mode:e.part==='ending'?'classic':'story',replay:true};
    const replay=new Film(run,ctx,{finish:()=>j.advanceScene(run)});
    assert.equal(replay.script.length,pages(run).length);replay.next();replay.finish();
  }
  assert.deepEqual(j.data,before);
});

test('cinematic victory paints every base fighter, all skins and both screen orientations',()=>{
  for(const type of creditsRoster){
    const key=type.toLowerCase(),accent=feathers[type],{ctx,frame}=canvas();
    const s={name:type,title:'PLAYER 1 WINS',detail:'',accent};
    for(const skinKey of [null,...skins.filter(s=>s.bird===key).map(s=>s.key)]){
      frame({draw:()=>drawVictoryPose(ctx,{key,skinKey,id:0},accent,{})});
    }
    for(const [w,h] of [[1440,900],[390,844]]){
      frame({draw:()=>drawResults({c:ctx,w,h},s,{},h*.58,2000,intro(2000))});
    }
  }
});
test('desktop slash, title, pose, standings and buttons reveal in sequence',()=>{
  assert.equal(intro(0).slash,0);
  assert.equal(intro(260).slide,1);assert.equal(intro(260).pose,0);
  assert.equal(intro(620).zoom,1);assert.equal(intro(620).pan,1);
  assert.equal(intro(1140).panel,0);assert.equal(intro(1460).rise,1);
  assert.equal(intro(1580).buttons,0);assert.ok(Object.values(intro(1840)).every(n=>n===1));
});
