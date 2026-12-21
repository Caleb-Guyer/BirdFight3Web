import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Match,profiles,ATTACK,SPECIAL,AIM_UP,AIM_DOWN,RIGHT,UP} from '../src/match.js';
import {SoloMatch} from '../src/solo-match.js';
import {VersusMatch} from '../src/versus-match.js';
import {prepareRun,fighterSlot,presets} from '../src/battles.js';
import {scenes} from '../src/episodes.js';
import {normal} from '../src/combat.js';
import {block} from '../src/defense.js';
import {clips,DesktopSounds} from '../src/audio/desktop.js';
import {SoundCues,direction,tableaux} from '../src/audio/cues.js';
import {EffectPlayer} from '../src/audio/player.js';

const duel=(key='pigeon',enemy='eagle')=>new Match('local',87,[key,enemy]);
const names=cues=>cues.commands.filter(c=>!c.stop).map(c=>c.clip);
const heard=g=>names(g.sounds);
function valid(cues){
  for(const c of cues.commands){
    assert.ok(Object.values(clips).includes(c.clip),String(c.clip));
    if(c.stop)continue;
    assert.ok(c.volume>0&&c.volume<=1&&c.rate>0&&Number.isFinite(c.rate),JSON.stringify(c));
    assert.ok(c.spread===undefined||c.spread>=0);
    assert.ok(Number.isInteger(c.priority));
  }
}

test('the 22 gameplay WAVs match the original resources at desktop 26bbc03',()=>{
  const hash=createHash('sha256'),files=new Set(Object.values(clips));
  assert.equal(files.size,22);
  for(const name of [...files].sort()){
    const bytes=readFileSync(new URL('../assets/audio/sfx-'+name+'.wav',import.meta.url));
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WAVE');
    hash.update(bytes);
  }
  assert.equal(hash.digest('hex'),'d26c5512ce03993cdb8370961c1f74d6c398dfa8b96175f927e33e7818bf4b03');
});

test('all 23 birds use their own normal attack mix at startup and full charge',()=>{
  const groups={
    'whoosh':['pigeon','raven','rooster','grinchhawk','opiumbird'],
    'swing-heavy':['eagle','turkey','shoebill','goose','kiwi','vulture','pelican'],
    'swing-light':['falcon','hummingbird','roadrunner','mockingbird','razorbill','titmouse','bat'],
    'whoosh sizzle':['phoenix'],'whoosh shatter':['penguin'],'swing-light shatter':['heisenbird'],
    'thwump':['pterodactyl']
  };
  assert.deepEqual(Object.values(groups).flat().sort(),Object.keys(profiles).sort());
  for(const [mix,keys] of Object.entries(groups))for(const key of keys){
    const g=duel(key);g.step(ATTACK);
    assert.equal(heard(g).join(' '),mix,key);
    valid(g.sounds);
    const charged=duel(key);
    normal(charged,charged.birds[0],g.birds[0].move.variant,60);
    valid(charged.sounds);
    const expected=new SoundCues();
    expected.normal(key.toUpperCase(),1);
    assert.deepEqual(charged.sounds.commands,expected.commands,key);
    if(key!=='pterodactyl')assert.notDeepEqual(charged.sounds.commands,g.sounds.commands,key);
  }
});

test('92 directional special openings and 23 Ultimates use desktop layers, including shared fallbacks',()=>{
  const ultimate={
    pigeon:'sizzle bigwave whoosh',phoenix:'rebirth-nova',hummingbird:'whoosh shatter bigwave hit',
    turkey:'bigwave shatter whoosh hit',rooster:'bigwave whoosh hit',roadrunner:'whoosh bigwave shatter hit',
    penguin:'bigwave shatter hit',shoebill:'shatter bigwave hit whoosh',mockingbird:'shatter bigwave whoosh hit',
    razorbill:'bigwave shatter whoosh hit',grinchhawk:'bigwave shatter whoosh hit',
    vulture:'bigwave shatter whoosh hit',pelican:'bigwave shatter whoosh hit',goose:'sizzle impact-light'
  };
  for(const key of Object.keys(profiles)){
    for(const way of [0,RIGHT,AIM_UP,AIM_DOWN]){
      const g=duel(key);g.step(SPECIAL|way);valid(g.sounds);
      assert.equal(heard(g)[0],key==='razorbill'?'shatter':'sizzle',key+' '+way);
    }
    const g=duel(key);g.birds[0].ult=100;g.step(SPECIAL);valid(g.sounds);
    assert.equal(heard(g).join(' '),ultimate[key]||'sizzle',key);
  }
});

test('feather release and Goose honk are delayed, and frozen frames never replay them',()=>{
  for(const [key,frame,clip] of [['pigeon',5,'whoosh'],['goose',8,'bigwave']]){
    const g=duel(key);
    for(let t=1;t<=frame;t++){
      g.step(t<=4?SPECIAL:0);
      assert.equal(heard(g).includes(clip),t===frame,key+' '+t);
    }
    g.freeze=2;g.step();assert.deepEqual(heard(g),[]);
  }
});

test('contacts, parries, guard breaks, clanks, jumping and blast-zone KOs are distinct',()=>{
  const g=duel(),[b,o]=g.birds;
  b.x=-30;o.x=30;g.step(ATTACK);g.step();g.step();
  assert.deepEqual(heard(g),['impact-light']);
  g.sounds.clear();o.parry=1;block(g,b,o,10,10,1);
  o.guarding=true;o.shield=25;block(g,b,o,32,10,1);
  assert.deepEqual(heard(g),['shield-parry','shield-block','shield-break']);
  const clank=duel('pigeon','pigeon');
  clank.birds[0].x=-45;clank.birds[1].x=45;
  clank.step(ATTACK,ATTACK);clank.step();clank.step();
  assert.deepEqual(heard(clank),['attack-clank']);
  const m=duel();m.step(UP);m.step(UP);m.step(UP);assert.deepEqual(heard(m),['whoosh']);
  m.birds[0].x=100000;m.step();
  assert.deepEqual(heard(m),['fallwhistle','impact-heavy','launch-tail']);
  const cues=new SoundCues();
  cues.impact(1,0,7);cues.impact(1,0,8);cues.impact(20,0,23);
  assert.deepEqual(names(cues),['impact-light','impact-medium','impact-heavy','launch-tail']);
});

test('Shadow Court and Harvest Tribunal play one fall whistle for a stamina KO',()=>{
  for(const bird of ['mockingbird','turkey']){
    const stage='main-battlefield',birds=[bird,'eagle'];
    const slots=birds.map((key,i)=>fighterSlot(key,0,i));
    const g=new VersusMatch(prepareRun({mode:'battle',slots,stage,teams:false,format:'elimination',
      rules:presets.find(p=>p.hp)},{birds,stages:[stage],owned:[]},87));
    const [a,b]=g.birds;
    a.x=-42;b.x=42;b.percent=b.hp-1;a.ult=100;
    const sounds=[];
    for(let t=0;t<210&&g.winner===null;t++){
      g.step(t?0:SPECIAL);sounds.push(...heard(g));
    }
    assert.equal(g.winner,0,bird);
    assert.equal(sounds.filter(name=>name==='fallwhistle').length,1,bird);
  }
});

test('cinematics, bonus objectives and cave rocks use the original screen and collision cues',()=>{
  const cues=new SoundCues();
  let lines=0;
  for(const scene of Object.values(scenes))for(let i=0;i<scene.lines.length;i++){
    cues.clear();cues.playCampaignCutsceneCue(scene,direction(scene,i));lines++;
    valid(cues);assert.ok(names(cues).length);
    if(scene.id==='s44_old_sparrow_death'&&i===8)assert.deepEqual(names(cues),['fallwhistle']);
  }
  assert.equal(lines,854);
  for(const t of tableaux){
    cues.clear();cues.playClassicEndingTableauCue(t);valid(cues);assert.ok(names(cues).length);
  }
  cues.clear();cues.playClassicNectarRingSfx(1,8);cues.playClassicNectarRingSfx(8,8);
  assert.ok(cues.commands[2].rate>cues.commands[0].rate);
  const g=new SoloMatch({mode:'story',index:39,hero:'pigeon',part:'escape',level:'normal',phase:0,echo:0});
  g.step();assert.deepEqual(heard(g),['boom','bigwave']);
  const r=g.rocks[0];g.birds[0].x=r.left-20;g.step(ATTACK);
  assert.deepEqual(heard(g),['whoosh','shatter','hit']);
  assert.ok(!g.rocks.includes(r)&&!g.arena.floors.includes(r));
  g.step();assert.deepEqual(heard(g),[]);
});

test('every imported sound routine resolves its clip and numeric arguments',()=>{
  const cues=new SoundCues();
  for(const name of Object.getOwnPropertyNames(DesktopSounds.prototype)){
    if(!name.startsWith('play')||name==='playClassicEndingTableauCue')continue;
    cues.clear();cues[name](1,1,1);valid(cues);assert.ok(names(cues).length,name);
  }
});

test('independent voices respect stops, priority, pending decodes and the saved SFX volume',async()=>{
  const player=new EffectPlayer(),created=[];
  const node=()=>({gain:{},playbackRate:{},connect(to){return to;},disconnect(){},
    start(){created.push(this);},stop(){this.onended();}});
  player.bus=node();
  player.context={state:'running',createGain:node,createBufferSource:node};
  for(const clip of Object.values(clips))player.buffers.set(clip,{clip});
  player.setVolume(.25);assert.equal(player.bus.gain.value,.25);
  player.cue('playShieldBreakSfx');player.cue('playShieldBreakSfx');
  assert.equal(player.voices.size,2);
  assert.ok(created.every(s=>Math.abs(s.playbackRate.value-.96)<=.018));
  player.cue('playButtonClick');player.cue('playButtonClick');
  assert.equal(player.voices.size,3);
  assert.equal(created.at(-1).playbackRate.value,1);
  player.stop('click');assert.equal(player.voices.size,2);
  for(let i=0;i<30;i++)player.cue('playShieldBreakSfx');
  const n=created.length;player.cue('playButtonClick');assert.equal(created.length,n);
  player.stop();player.buffers.set('click',Promise.resolve({clip:'click'}));
  player.cue('playButtonClick');player.setVolume(0);player.setVolume(1);
  await Promise.resolve();
  assert.equal(created.length,n);assert.equal(player.voices.size,0);
  player.setVolume(0);player.cue('playRebirthNovaSfx');assert.equal(created.length,n);
});
