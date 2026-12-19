import {story,classic,rush,swift,heavy,scenes,prologue,epilogue} from './episodes.js';
export const missions=story.flatMap(act=>act.missions);
export const levels=['easy','normal','hard'];
export const SAVE_KEY='birdfight3-web.campaigns.v1';
export const modes=['story','classic','rush'];
const byId=new Map(missions.map((m,i)=>[m.id,i]));
export function encounter(run){
  if(run.mode==='story')return missions[run.index];
  if(run.mode==='rush')return rush[run.index];
  if(run.hero==='shoebill'&&run.index===3&&run.trail)return run.trail==='swift'?swift:heavy;
  return classic[run.hero].rounds[run.index];
}
export function rankFor(ticks,deaths,ex){
  return !deaths&&ticks<=510*60&&ex?'S':deaths<=1&&ticks<=630*60?'A':deaths<=2&&ticks<=780*60?'B':'C';
}
export function clock(ticks){
  const seconds=Math.max(0,Math.ceil(ticks/60));
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
export function pages(run){
  const part=run.part;
  if(part==='opening'||part==='epilogue'){
    return (part==='opening'?prologue:epilogue).map(p=>({
      art:p.illustration,title:p.title,text:p.paragraphs.join('\n\n'),
      song:part==='opening'?'music-prologue.mp3':'music-farewell.mp3'
    }));
  }
  if(part==='credits')return [{art:'first-sky',title:'The Still Sky',text:'Bird Fight 3 by Caleb Guyer\n\nThank you for playing.\n\nMusic and sounds from Bird Fight 3 • Bangers and Barlow typefaces',song:'music-credits.mp3'}];
  const e=encounter(run);
  if(part==='ending'){
    const end=classic[run.hero].ending;
    return end.beats.map((text,i)=>({title:end.title,art:'end-'+run.hero+'-'+i,
      text:i===end.beats.length-1?text+'\n\n'+end.choice:text,song:end.song}));
  }
  const scene=scenes[part==='after'?'s81_beyond_the_map':part==='pre'?e.preSceneId:e.postSceneId];
  let song=scene.musicCue;
  return scene.lines.flatMap((l,i)=>{
    if(l.when && l.when!==run.hero)return [];
    if(l.song)song=l.song;
    return [{art:scene.id+'-'+i,title:l.speaker,text:l.text,subtitle:scene.title,song}];
  });
}
const fresh=()=>({version:1,coins:0,story:{cleared:[],recruits:[],runs:{},level:'normal',last:'dead_air'},
  classic:{runs:{},records:{},last:'pigeon'},rush:{runs:{},records:{},last:'eagle'}});
const address=r=>r.mode==='story'?missions[r.index].id:r.hero;
const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
function verify(d){
  if(d?.version!==1||!bounded(d.coins,1e10)||!levels.includes(d.story.level))return false;
  const s=d.story;
  if(!byId.has(s.last)||!Array.isArray(s.cleared)||!Array.isArray(s.recruits)||
      s.cleared.some((id,i)=>missions[i]?.id!==id)||s.recruits.some(x=>!Object.hasOwn(classic,x)))return false;
  for(const mode of modes){
    const bucket=d[mode];
    if(mode!=='story'){
      if(!Object.hasOwn(classic,bucket.last))return false;
      for(const [key,r] of Object.entries(bucket.records)){
        if(!Object.hasOwn(classic,key)||!bounded(r.clears,1e8)||!bounded(r.best,1e10))return false;
        if(mode==='rush'&&!['A','B','C','S'].includes(r.rank))return false;
      }
    }
    if(!bucket.runs||Array.isArray(bucket.runs)||typeof bucket.runs!=='object')return false;
    for(const [key,r] of Object.entries(bucket.runs)){
      if(!Object.hasOwn(classic,r.hero)||r.mode!==mode||!bounded(r.index,mode==='story'?39:mode==='rush'?6:7)
        ||address(r)!==key||!levels.includes(r.level))return false;
      if(!['phase','line','elapsed','score','deaths','continues','bonus','echo'].every(f=>bounded(r[f],1e10))
        ||r.intensity<1||r.intensity>9||!Number.isFinite(r.intensity))return false;
      const e=encounter(r);
      if(mode==='story'&&(!e.choices.includes(r.hero)||r.index>s.cleared.length||r.phase>=e.phases.length))return false;
      const parts=mode==='story'?['opening','pre','fight','post','escape','epilogue','credits','after']:
        mode==='classic'?['fight','ending']:['fight'];
      if(!parts.includes(r.part))return false;
      if(r.trail!==undefined&&(!['swift','heavy'].includes(r.trail)||r.hero!=='shoebill'||mode!=='classic'))return false;
      if(r.part==='opening'&&r.index!==0||r.part==='ending'&&r.index!==7)return false;
      if(['escape','epilogue','credits','after'].includes(r.part)&&r.index!==39)return false;
      if(mode==='rush'&&r.deaths>=3||r.echo>=23)return false;
      if(!['fight','escape'].includes(r.part)&&r.line>=pages(r).length)return false;
    }
  }
  return true;
}

// A save holds stable content IDs and completed checkpoints. No graphics,
// audio, held keys or transient combat objects enter the browser's storage.
export class Journal{
  constructor(storage){
    this.data=fresh();this.status='saved';this.storage=storage;
    try{
      this.raw=storage.getItem(SAVE_KEY);
      if(this.raw!==null){
        const d=JSON.parse(this.raw);
        if(!verify(d))throw new Error('Unknown save');
        this.data=d;
      }
    }catch{this.status=this.raw?'invalid':'unavailable';}
  }
  save(){
    if(this.status!=='saved')return;
    try{
      // Do not let an older tab overwrite a more recent checkpoint.
      if(this.storage.getItem(SAVE_KEY)!==this.raw){this.status='conflict';return;}
      const next=JSON.stringify(this.data);
      this.storage.setItem(SAVE_KEY,next);this.raw=next;
    }catch{this.status='unavailable';}
  }
  start(mode,index,hero,level='normal'){
    const r={mode,index,hero,level,phase:0,echo:0,line:0,elapsed:0,score:0,deaths:0,continues:0,bonus:0,intensity:5,
      part:mode==='story'?(index===0?'opening':'pre'):'fight'};
    const key=address(r),bucket=this.data[mode];
    if(mode==='story'){
      if(index>bucket.cleared.length||!missions[index].choices.includes(hero))throw Error('Locked mission');
      bucket.level=level;
    }
    bucket.runs[key]=r;bucket.last=key;this.save();return r;
  }
  resume(r){
    this.data[r.mode].last=address(r);
    this.save();
  }
  setPart(r,part){
    r.part=part;r.line=0;this.save();
  }
  advanceScene(r){
    const next={opening:'pre',pre:'fight',post:r.index===missions.length-1?'escape':null,epilogue:'credits',credits:'after'};
    if(next[r.part]){this.setPart(r,next[r.part]);return;}
    if(r.part==='ending'){this.finishRoute(r);return;}
    const s=this.data.story,m=missions[r.index];
    delete s.runs[m.id];
    if(!s.cleared.includes(m.id)){
      s.cleared.push(m.id);this.data.coins+=50;
      if(m.recruit&&!s.recruits.includes(m.recruit))s.recruits.push(m.recruit);
      if(s.cleared.length===missions.length)this.data.coins+=500;
    }
    s.last=missions[Math.min(s.cleared.length,missions.length-1)].id;
    r.part='done';this.save();
  }
  resolve(r,match){
    if(r.part!=='fight'&&r.part!=='escape')return;
    const won=match.winner===0, e=encounter(r);
    if(r.mode==='story'){
      if(won)this.setPart(r,r.part==='escape'?'epilogue':'post');
      return;
    }
    r.elapsed+=match.ticks;
    if(r.mode==='rush'){
      if(!won){
        if(++r.deaths>=3){delete this.data.rush.runs[r.hero];r.part='out';}
      }else if(r.index===6||(r.index===5&&r.deaths>0)){
        this.finishRoute(r);return;
      }else r.index++;
    }else{
      if(!e.bonus)r.intensity=Math.min(9,Math.max(1,r.intensity+(won?.5:-.5)));
      if(!won&&!e.bonus){
        r.deaths++;r.continues++;
      }else{
        if(e.style==='harvest-defense'){
          if(won){r.bonus+=75;r.score+=5000+match.feast*25;}
        }else if(e.bonus){r.bonus+=match.count*5;r.score+=match.count*500;}
        if(won)r.score+=2000+Math.floor(Math.max(0,match.time)/6)+Math.round(match.remaining*8)+
          Math.round(r.intensity*300)+Math.max(0,3-r.deaths)*750;
        if(r.index===7){this.setPart(r,'ending');return;}
        r.index++;
      }
    }
    this.save();
  }
  finishRoute(r){
    const bucket=this.data[r.mode],prev=bucket.records[r.hero],clears=(prev?.clears||0)+1;
    if(r.mode==='classic'){
      r.final=Math.max(0,r.score-5000*r.continues);
      bucket.records[r.hero]={clears,best:Math.max(r.final,prev?.best||0)};
      this.data.coins+=100+Math.round(r.intensity*20)+r.bonus;
    }else{
      r.rank=rankFor(r.elapsed,r.deaths,r.index===6);
      const better=!prev||r.rank==='S'&&prev.rank!=='S'||prev.rank!=='S'&&r.rank<prev.rank||
        r.rank===prev.rank&&r.elapsed<prev.best;
      bucket.records[r.hero]={clears,rank:better?r.rank:prev.rank,best:better?r.elapsed:prev.best,perfect:!r.deaths||!!prev?.perfect};
      this.data.coins+=260+(r.index===6?180:0);
    }
    delete bucket.runs[r.hero];r.part='done';this.save();
  }
}
