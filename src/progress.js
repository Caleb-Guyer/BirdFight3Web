import {recordFighters,winningFighter} from './fighter-records.js';
import {missionSkin} from './story/wardrobe.js';
import {story,classic,rush,swift,heavy,scenes,prologue,epilogue} from './episodes.js';
import {classicIndex,needsAudition,auditionOrder,bankCollectibles,bonusRewards,continuePrice} from './classic.js';
import {isJourney,journeys,routePages,newRoutes,validRoutes,beginRoute,resolveRoute,turnRoute} from './adventure.js';
import {newVault,upgradeVault,validVault,reconcile,buy,claim,equip,awards,earned} from './rewards.js';
import {challengePlan,challengeNames,createChallenge,resolveChallenge} from './challenges.js';
import {newBattles,validBattles,recordBout,checkpointed,prepareRun} from './battles.js';
import {grantDeveloper,grantCatalog,grantCampaigns,isDeveloperCode,validDeveloper,recordVictory} from './developer.js';
import {newFlock,restoreFlock,createFlock,finished,flockEncounter,chooseRoute,choosePerk,finishBattle,recordFlock} from './flock.js';
import {newDaily,restoreDaily,createDaily,dailyEncounter,dailyWinCoins,resolveDaily} from './daily.js';
export const missions=story.flatMap(act=>act.missions);
export const levels=['easy','normal','hard'];
export const SAVE_KEY='birdfight3-web.campaigns.v1';
export const modes=['story','classic','rush'];
const byId=new Map(missions.map((m,i)=>[m.id,i]));
export function encounter(run){
  if(run.mode==='daily')return dailyEncounter(run);
  if(run.mode==='flock')return flockEncounter(run);
  if(isJourney(run.mode))return journeys[run.route].battles[run.index];
  if(Object.hasOwn(challengeNames,run.mode))return challengePlan(run);
  if(run.mode==='story')return missions[run.index];
  if(run.mode==='rush')return rush[run.index];
  if(run.hero==='shoebill'&&run.index===3&&run.trail)return run.trail==='swift'?swift:heavy;
  return classic[run.hero].rounds[classicIndex(run)];
}
export function rankFor(ticks,deaths,ex){
  return !deaths&&ticks<=510*60&&ex?'S':deaths<=1&&ticks<=630*60?'A':deaths<=2&&ticks<=780*60?'B':'C';
}
export function rushTime(ticks){
  const cs=Math.floor(ticks*100/60);
  return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');
}
function compareRush(a,b){
  return 'SABC'.indexOf(a.rank)-'SABC'.indexOf(b.rank)||a.best-b.best;
}
export function bestRush(records){
  return Object.entries(records).sort((a,b)=>compareRush(a[1],b[1]))[0];
}
export function clock(ticks){
  const seconds=Math.max(0,Math.ceil(ticks/60));
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
export function pages(run){
  if(isJourney(run.mode))return routePages(run);
  const part=run.part;
  if(part==='opening'||part==='epilogue'){
    return (part==='opening'?prologue:epilogue).map(p=>({
      art:p.illustration,title:p.title,text:p.paragraphs.join('\n\n'),
      song:part==='opening'?'music-prologue.mp3':'music-credits.mp3'
    }));
  }
  if(part==='credits')return [{art:'first-sky',title:'Credits: All Wings',text:'Bird Fight 3 • The Still Sky',song:'music-credits.mp3'}];
  const e=encounter(run);
  if(part==='ending'){
    const end=classic[run.hero].ending;
    return end.beats.map((text,i)=>({title:end.title,art:'end-'+run.hero+'-'+i,
      text:i===end.beats.length-1?text+'\n\n'+end.choice:text,song:end.song}));
  }
  const scene=run.scene??scenes[part==='after'?'s81_beyond_the_map':part==='pre'?e.preSceneId:e.postSceneId];
  let song=scene.musicCue;
  return scene.lines.flatMap((l,i)=>{
    if(l.when && l.when!==run.hero)return [];
    if(l.song)song=l.song;
    return [{art:scene.id+'-'+i,source:i,title:l.speaker,text:l.text,subtitle:scene.title,song}];
  });
}
const fresh=()=>({version:1,coins:0,vault:newVault(),versus:newBattles(),adventure:newRoutes('adventure'),episodes:newRoutes('episodes'),
  story:{seen:[],cleared:[],recruits:[],runs:{},level:'normal',last:'dead_air'},
  classic:{runs:{},records:{},last:'pigeon'},rush:{runs:{},records:{},last:'eagle'},flock:newFlock(),daily:newDaily()});
const address=r=>r.mode==='story'?missions[r.index].id:r.hero;
const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
export function storySceneId(part,index){
  if(part==='pre'||part==='post')return missions[index][part+'SceneId'];
  return part==='after'?'s81_beyond_the_map':part;
}
const storyIds=new Set(['opening','epilogue','credits',...Object.keys(scenes)]);
function verify(d){
  if(d?.version!==1||!bounded(d.coins,1e10)||!levels.includes(d.story.level))return false;
  if(d.guidedTutorialPromptResolved!==undefined&&typeof d.guidedTutorialPromptResolved!=='boolean')return false;
  if(!validVault(d.vault)||!validBattles(d.versus,d.vault)||!validRoutes('adventure',d.adventure,d.vault)||
    !validRoutes('episodes',d.episodes,d.vault)||!validDeveloper(d))return false;
  const s=d.story;
  if(!Array.isArray(s.seen)||s.seen.length!==new Set(s.seen).size||s.seen.some(id=>!storyIds.has(id)))return false;
  if(!byId.has(s.last)||!Array.isArray(s.cleared)||!Array.isArray(s.recruits)||
      s.cleared.some((id,i)=>missions[i]?.id!==id)||s.recruits.some(x=>!Object.hasOwn(classic,x)))return false;
  for(const mode of modes){
    const bucket=d[mode];
    if(mode!=='story'){
      if(!Object.hasOwn(classic,bucket.last))return false;
      for(const [key,r] of Object.entries(bucket.records)){
        if(!Object.hasOwn(classic,key)||!bounded(r.clears,1e8)||!bounded(r.best,1e10))return false;
        if(mode==='rush'&&(!['A','B','C','S'].includes(r.rank)||r.ex!==undefined&&typeof r.ex!=='boolean'||
          r.perfect!==undefined&&typeof r.perfect!=='boolean'))return false;
      }
    }
    if(!bucket.runs||Array.isArray(bucket.runs)||typeof bucket.runs!=='object')return false;
    for(const [key,r] of Object.entries(bucket.runs)){
      if(!Object.hasOwn(classic,r.hero)||r.mode!==mode||!bounded(r.index,mode==='story'?39:mode==='rush'?6:7)
        ||address(r)!==key||!levels.includes(r.level))return false;
      if(!['phase','line','elapsed','score','deaths','continues','bonus','echo'].every(f=>bounded(r[f],1e10))
        ||r.intensity<1||r.intensity>9||!Number.isFinite(r.intensity))return false;
      if(r.auditions!==undefined&&(mode!=='classic'||r.hero!=='mockingbird'||!Array.isArray(r.auditions)||
        r.auditions.length>r.index||new Set(r.auditions).size!==r.auditions.length||
        !r.auditions.every(id=>[1,2,3].includes(id))))return false;
      if(r.bolts!==undefined&&(mode!=='classic'||r.hero!=='roadrunner'||!bounded(r.bolts,127)))return false;
      if(r.morale!==undefined&&(mode!=='classic'||r.hero!=='rooster'||!bounded(r.morale,3)))return false;
      if(r.seals!==undefined&&(mode!=='classic'||r.hero!=='razorbill'||!bounded(r.seals,7)))return false;
      if(r.blossoms!==undefined&&(mode!=='classic'||r.hero!=='hummingbird'||!bounded(r.blossoms,127)))return false;
      const e=encounter(r);
      if(mode==='story'&&(!e.choices.includes(r.hero)||r.index>s.cleared.length||r.phase>=e.phases.length))return false;
      if(mode==='story'&&r.skin!=null&&missionSkin(d,r)!==r.skin)return false;
      const parts=mode==='story'?['opening','pre','fight','post','escape','epilogue','credits','after']:
        mode==='classic'?['fight','continue','ending']:['fight'];
      if(!parts.includes(r.part))return false;
      if(r.trail!==undefined&&(!['swift','heavy'].includes(r.trail)||r.hero!=='shoebill'||mode!=='classic'))return false;
      if(r.part==='opening'&&r.index!==0||r.part==='ending'&&r.index!==7)return false;
      if(['escape','epilogue','credits','after'].includes(r.part)&&r.index!==39)return false;
      if(mode==='rush'&&r.deaths>=3||r.echo>=23)return false;
      if(r.part==='continue'&&(r.line!==0||r.deaths===0))return false;
      if(!['fight','escape','continue'].includes(r.part)&&r.line>=pages(r).length)return false;
    }
  }
  return true;
}

// A save holds stable content IDs and completed checkpoints. No graphics,
// audio, held keys or transient combat objects enter the browser's storage.
export class Journal{
  constructor(storage){
    this.data=fresh();this.status='saved';this.storage=storage;this.listeners=new Set();
    try{
      this.raw=storage.getItem(SAVE_KEY);
      if(this.raw!==null){
        const d=JSON.parse(this.raw);
        // Upgrade the decoded copy only. An invalid save stays on disk untouched.
        if(d.vault===undefined)d.vault=newVault();
        // Daily Dynasty occupied slot 24 on the old desktop. Append it on
        // the web so Route Pioneer and all previously paid claims keep their IDs.
        if(d.vault.fighters===undefined)d.vault.fighters={};
        if(d.story.seen===undefined)d.story.seen=[];
        if(d.daily===undefined&&Array.isArray(d.vault.counts)&&d.vault.counts.length===35)d.vault.counts.push(0);
        if([1,2].includes(d.vault.version))upgradeVault(d.vault);
        for(const mode of ['adventure','episodes'])if(d[mode]===undefined)d[mode]=newRoutes(mode);
        if(d.versus===undefined)d.versus=newBattles();
        if(d.vault.developer===true)grantCatalog(d.vault);
        if(!verify(d))throw new Error('Unknown save');
        if(d.vault.developer)grantCampaigns(d);
        d.flock=restoreFlock(d.flock,d.vault);
        d.daily=restoreDaily(d.daily,d.vault);
        this.data=d;
      }
    }catch{this.status=this.raw?'invalid':'unavailable';}
    reconcile(this.data);
    this.collection=new Set([...this.data.vault.birds,...this.data.vault.stages]);
    this.unlocked=new Set(awards.filter(a=>earned(this.data.vault,a)).map(a=>a.id));
  }
  notify(){
    const fresh=awards.filter(a=>!this.unlocked.has(a.id)&&earned(this.data.vault,a));
    for(const a of fresh)this.unlocked.add(a.id);
    const {birds,stages}=this.data.vault;
    const added=[...birds,...stages].filter(key=>!this.collection.has(key));
    for(const key of added)this.collection.add(key);
    for(const fn of this.listeners)fn(fresh,added);
  }
  persist(data){
    if(this.status!=='saved')return false;
    try{
      // Do not let an older tab overwrite a more recent checkpoint.
      if(this.storage.getItem(SAVE_KEY)!==this.raw){this.status='conflict';return;}
      const next=JSON.stringify(data);
      if(next!==this.raw)this.storage.setItem(SAVE_KEY,next);
      this.raw=next;return true;
    }catch{this.status='unavailable';return false;}
  }
  save(){
    reconcile(this.data);
    this.persist(this.data);this.notify();
  }
  resolveAcademyPrompt(){
    this.data.guidedTutorialPromptResolved=true;
    this.save();
  }
  enterCode(value){
    if(!isDeveloperCode(value))return 'unknown';
    if(this.status!=='saved')return this.status;
    if(this.data.vault.developer)return 'active';
    // Commit all unlocks together. Running matches and the menus keep references
    // to their original checkpoints, so only update them after a successful write.
    const candidate=structuredClone(this.data);
    grantDeveloper(candidate);
    if(!verify(candidate))return 'invalid';
    if(!this.persist(candidate))return this.status;
    grantDeveloper(this.data);
    this.collection=new Set([...this.data.vault.birds,...this.data.vault.stages]);
    this.notify();
    return 'enabled';
  }
  selectClassicRound(r,index){
    if(!this.data.vault.developer||r?.mode!=='classic'||r.part!=='fight'||
      this.data.classic.runs[r.hero]!==r||!Number.isInteger(index))return false;
    r.index=Math.max(0,Math.min(index,classic[r.hero].rounds.length-1));
    r.deaths=0;
    if(r.hero==='shoebill'&&r.index===3)delete r.trail;
    if(r.hero==='mockingbird')delete r.auditions;
    if(r.hero==='roadrunner')r.bolts=(1<<r.index)-1;
    if(r.hero==='rooster')r.morale=Math.min(3,r.index);
    if(r.hero==='razorbill')r.seals=(1<<Math.min(3,Math.ceil(r.index/2)))-1;
    if(r.hero==='hummingbird')r.blossoms=(1<<r.index)-1;
    this.save();return true;
  }
  chooseAudition(r,id){
    if(this.data.classic.runs[r.hero]!==r||r.part!=='fight'||!needsAudition(r))return false;
    const order=auditionOrder(r);
    if(!order.slice(r.index-1).includes(id))return false;
    r.auditions=[...order.slice(0,r.index-1),id];this.save();return true;
  }
  classicAttempt(r,m){
    const a=m.run;
    return this.data.classic.runs[r.hero]===r&&r.part==='fight'&&!m.accounted&&
      (!a||a.mode==='classic'&&a.hero===r.hero&&a.index===r.index&&a.continues===r.continues&&
        a.deaths===r.deaths&&encounter(a)===encounter(r));
  }
  classicLoss(r){
    r.deaths++;r.intensity=Math.max(1,r.intensity-.5);r.part='continue';r.line=0;
    this.save();
  }
  forfeitClassic(r,m){
    if(!m.classic||m.winner!==null||!this.classicAttempt(r,m))return false;
    bankCollectibles(r,m);m.accounted=true;
    r.elapsed+=m.ticks;this.classicLoss(r);return true;
  }
  rushAttempt(r,m){
    const a=m.run;
    return this.data.rush.runs[r.hero]===r&&r.part==='fight'&&!m.accounted&&
      (!a||a.mode==='rush'&&a.hero===r.hero&&a.index===r.index&&a.deaths===r.deaths);
  }
  rushLoss(r){
    if(++r.deaths>=3){delete this.data.rush.runs[r.hero];r.part='out';}
    this.save();
  }
  forfeitRush(r,m,ticks=m.ticks){
    if(!m.rush||m.winner!==null||!this.rushAttempt(r,m))return false;
    m.accounted=true;r.elapsed+=ticks;this.rushLoss(r);return true;
  }
  // One save commits both the wallet and checkpoint. Repeated presses and
  // older tabs cannot spend another 100 coins or resume a superseded run.
  decideContinue(r,accept){
    const d=this.data,route=d.classic;
    if(r.part!=='continue'||route.runs[r.hero]!==r)return false;
    const cost=accept&&!d.vault.developer?continuePrice:0;
    if(d.coins<cost)return false;
    const runs={...route.runs};
    if(accept)runs[r.hero]={...r,part:'fight',continues:r.continues+1};
    else delete runs[r.hero];
    const next={...d,coins:d.coins-cost,classic:{...route,runs}};
    if(!this.persist(next)){this.notify();return false;}
    d.coins=next.coins;
    if(accept)Object.assign(r,runs[r.hero]);
    else delete route.runs[r.hero];
    this.notify();return true;
  }
  // Write the cost and every resulting unlock together. Storage failures
  // and stale tabs leave the live wallet and pending claims unchanged.
  trade(action,...args){
    if(![buy,claim,equip].includes(action)||this.status!=='saved')return null;
    const candidate={...this.data,vault:structuredClone(this.data.vault)};
    candidate.vault.runs=this.data.vault.runs;
    const result=action(candidate,...args);
    if(!result)return null;
    reconcile(candidate);
    if(!validVault(candidate.vault))return null;
    if(!this.persist(candidate)){this.notify();return null;}
    this.data.vault=candidate.vault;this.data.coins=candidate.coins;this.notify();
    return result;
  }
  challenge(mode,hero){
    const run=createChallenge(mode,hero,this.data.vault);
    this.data.vault.runs[mode]=run;this.save();return run;
  }
  trialAttempt(r,m){
    const a=m.run;
    // Check both the live checkpoint and its snapshot at the start of the
    // fight. Replacing a run can produce the same round and life count.
    return this.data.vault.runs.trial===r&&r.part==='fight'&&m.trial===r&&!m.accounted&&
      a?.mode==='trial'&&a.hero===r.hero&&a.index===r.index&&a.deaths===r.deaths;
  }
  forfeitTrial(r,m){
    if(m.winner!==null||!this.trialAttempt(r,m))return false;
    // A restart spends a life like a defeat, without recording a finished match.
    m.accounted=true;
    resolveChallenge(this.data,r,m);
    this.save();return true;
  }
  abandonTrial(r){
    if(this.data.vault.runs.trial!==r||r.part!=='fight')return false;
    delete this.data.vault.runs.trial;
    r.part='out';this.save();return true;
  }
  // Long-running counters use deltas. Single-match goals keep a personal
  // best. Flushing on pause or pagehide cannot count an event twice.
  collect(match,finished=false){
    if(!match.feats||match.accounted)return false;
    const counts=this.data.vault.counts;
    let changed=false;
    function add(i,n,best=false){
      const value=Math.min(awards[i].goal,best?Math.max(n,counts[i]):counts[i]+n);
      if(value!==counts[i]){counts[i]=value;changed=true;}
    }
    for(const state of match.feats){
      for(const [key,value] of Object.entries(state.totals)){
        const i=Number(key);
        if([1,3,6].includes(i))add(i,value,true);
        else add(i,value-(state.saved[i]||0));
        state.saved[i]=value;
      }
    }
    if(finished&&Number.isInteger(match.winner)){
      match.accounted=true;
      // Combat feats survive each round. A local Competitive series has
      // just one match summary, and The Still Sky pays at first clear.
      if(match.training||match.flockRun||match.seriesContinues||match.story||match.escape)return changed;
      changed=recordFighters(this.data.vault,match)||changed;
      if(match.humanWin??(match.winner===0||!match.solo&&match.mode==='local')){
        const winner=winningFighter(match),stage=match.arena.data.base;
        // A human on the winning team earns coins. Personal achievements
        // require the actual winning fighter to belong to this profile.
        if(winner&&!winner.cpu&&(!match.solo||winner.id===0)&&(!match.online||winner.id===match.localSlot)){
          const hp=winner.stocks&&winner.hp?winner.hp-winner.percent:0;
          if(hp>0&&hp<20)add(9,1);
          const id={city:12,skycliffs:15,'vibrant-jungle':17}[stage];
          if(id)add(id,1);
          if(stage==='ashfall-cathedral'){
            add(30,1);add(32,1);if(winner.key==='phoenix')add(33,1);
          }
        }
        const bonus=match.solo?({classic:60,rush:60,trial:60,adventure:40,episodes:30}[match.run.mode]??0):0;
        match.coinsWon=match.daily?dailyWinCoins(match.e):
          40+10*match.playerCount+bonus+(match.rules?.wins>1?20:0);
        this.data.coins+=match.coinsWon;changed=true;
      }
    }
    return changed;
  }
  flush(match){
    if(this.collect(match))this.save();
  }
  createBattle(config,seed){
    return this.registerBattle(prepareRun(config,this.data.vault,seed));
  }
  registerBattle(run){
    if(checkpointed(run)){this.data.versus.runs[run.mode]=run;this.save();}
    return run;
  }
  simulate(run,developerPick){
    if(!recordBout(this.data,run,null,developerPick))return false;
    this.save();return true;
  }
  versus(match){
    if(!match.solo&&match.run){
      if(!recordBout(this.data,match.run,match))return;
      this.collect(match,true);this.save();
    }else if(this.collect(match,true))this.save();
  }
  startRoute(key,index,hero,level){
    const r=beginRoute(this.data,key,index,hero,level);
    this.save();return r;
  }
  startDaily(hero,day){
    const daily=this.data.daily;
    daily.run=createDaily(this.data.vault,hero,day);daily.last=hero;
    this.save();return daily.run;
  }
  dailyAttempt(r,m){
    const a=m.run;
    return this.data.daily.run===r&&r.part==='fight'&&m.daily===r&&!m.accounted&&
      a?.mode==='daily'&&a.day===r.day&&a.index===r.index&&a.hero===r.hero&&a.deaths===r.deaths;
  }
  forfeitDaily(r,m){
    if(m.winner!==null||!this.dailyAttempt(r,m))return false;
    m.accounted=true;
    resolveDaily(this.data,r,m);
    this.save();return true;
  }
  startFlock(hero,seed){
    const flock=this.data.flock;
    if(flock.run&&!finished(flock.run))return null;
    flock.run=createFlock(this.data.vault,hero,seed);
    this.save();return flock.run;
  }
  pickFlock(choice){
    const r=this.data.flock.run;
    if(!r||!(r.part==='reward'?choosePerk(r,choice):chooseRoute(r,choice)))return false;
    this.save();return true;
  }
  abandonFlock(){
    const r=this.data.flock.run;
    if(!r||finished(r))return false;
    r.part='lost';this.save();return true;
  }
  resetStory(){
    const {level,won}=this.data.story;
    this.data.story={...fresh().story,level};
    if(this.data.vault.developer){
      this.data.story.won=won;
      grantCampaigns(this.data);
    }
    this.save();
  }
  start(mode,index,hero,level='normal'){
    if(mode!=='story'&&!this.data.vault.birds.includes(hero))throw Error('Locked fighter');
    const r={mode,index,hero,level,phase:0,echo:0,line:0,elapsed:0,score:0,deaths:0,continues:0,bonus:0,intensity:5,
      part:mode==='story'?(index===0?'opening':'pre'):'fight'};
    const key=address(r),bucket=this.data[mode];
    if(mode==='story'){
      if(index>bucket.cleared.length||!missions[index].choices.includes(hero))throw Error('Locked mission');
      if(r.part==='opening'&&bucket.seen.includes('opening'))r.part='pre';
      r.skin=null;
      bucket.level=level;
    }
    bucket.runs[key]=r;bucket.last=key;this.save();return r;
  }
  resume(r){
    if(isJourney(r.mode)){
      const bucket=this.data[r.mode],track=bucket[r.route];
      bucket.last=r.route;track.selected=r.index;track.hero=r.hero;track.level=r.level;
    }else this.data[r.mode].last=address(r);
    this.save();
  }
  setPart(r,part){
    r.part=part;r.line=0;this.save();
  }
  advanceScene(r){
    if(r.replay)return;
    if(isJourney(r.mode)){turnRoute(this.data,r);this.save();return;}
    if(r.mode==='story'){
      const id=storySceneId(r.part,r.index);
      if(storyIds.has(id)&&!this.data.story.seen.includes(id))this.data.story.seen.push(id);
    }
    const next={opening:'pre',pre:'fight',post:r.index===missions.length-1?'escape':null,epilogue:'credits',credits:'after'};
    if(next[r.part]){this.setPart(r,next[r.part]);return;}
    if(r.part==='ending'){this.finishRoute(r);return;}
    const s=this.data.story,m=missions[r.index];
    delete s.runs[m.id];
    recordVictory(this.data,r);
    if(!s.cleared.includes(m.id)){
      s.cleared.push(m.id);this.data.coins+=50;
      if(m.recruit&&!s.recruits.includes(m.recruit))s.recruits.push(m.recruit);
      if(s.cleared.length===missions.length&&!this.data.vault.claimed.includes(34)){
        this.data.coins+=awards[34].coins;
        this.data.vault.claimed.push(34);
      }
    }
    s.last=missions[Math.min(this.data.vault.developer?r.index+1:s.cleared.length,missions.length-1)].id;
    r.part='done';this.save();
  }
  resolve(r,match,rushTicks=match.ticks){
    if(r.part!=='fight'&&r.part!=='escape')return;
    if(match.accounted)return;
    if(r.mode==='classic'&&(!this.classicAttempt(r,match)||match.winner===null))return;
    if(r.mode==='rush'&&(!this.rushAttempt(r,match)||match.winner==null))return;
    if(r.mode==='trial'&&(!this.trialAttempt(r,match)||match.winner==null))return;
    if(r.mode==='daily'){
      if(!this.dailyAttempt(r,match)||match.winner==null)return;
      this.collect(match,true);
      resolveDaily(this.data,r,match);this.save();return;
    }
    if(r.mode==='flock'){
      if(r!==this.data.flock.run||match.flockCheckpoint!==r||match.winner==null||
        match.run.seed!==r.seed||match.run.index!==r.index||match.run.hero!==r.hero)return;
      this.collect(match);
      match.accounted=true;
      finishBattle(r,match.winner===0,match.remaining,match.ticks+match.arena.stage.tickOffset);
      recordFlock(this.data.flock);this.save();return;
    }
    if(isJourney(r.mode)&&this.data[r.mode][r.route].runs[r.index]!==r)return;
    this.collect(match,true);
    if(isJourney(r.mode)){
      if(match.winner===0)recordVictory(this.data,r);
      resolveRoute(this.data,r,match.winner===0);this.save();return;
    }
    if(Object.hasOwn(challengeNames,r.mode)){resolveChallenge(this.data,r,match);this.save();return;}
    const won=match.winner===0, e=encounter(r);
    if(r.mode==='story'){
      if(won)this.setPart(r,r.part==='escape'?'epilogue':'post');
      else this.save();
      return;
    }
    r.elapsed+=r.mode==='rush'?rushTicks:match.ticks;
    if(r.mode==='rush'){
      if(!won){this.rushLoss(r);return;}
      if(r.index===6||(r.index===5&&r.deaths>0)){
        this.finishRoute(r);return;
      }
      r.index++;
    }else{
      bankCollectibles(r,match);
      if(!won&&!e.bonus){this.classicLoss(r);return;}
      if(e.bonus){
        if(!match.route?.scriptedBonus){
          const {points,coins}=bonusRewards(e.style,match);
          r.bonus+=coins;r.score+=points;
        }
        if(won&&!match.route?.expired&&e.style==='redline-run')r.bolts|=64;
        if(won&&!match.route?.expired&&e.style==='nectar-dash')r.blossoms|=64;
      }else r.intensity=Math.min(9,r.intensity+.5);
      if(won)r.score+=2000+Math.floor(Math.max(0,match.time)/6)+Math.round(match.remaining*8)+
        Math.round(r.intensity*300)+Math.max(0,3-r.deaths)*750;
      if(r.index===7){this.setPart(r,'ending');return;}
      r.index++;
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
      const result={rank:r.rank,best:r.elapsed},top=bestRush(bucket.records)?.[1];
      const better=!prev||compareRush(result,prev)<0;
      r.newRecord=!top||compareRush(result,top)<0;
      bucket.records[r.hero]={clears,rank:better?r.rank:prev.rank,best:better?r.elapsed:prev.best,
        perfect:r.index===6&&!r.deaths||!!prev?.perfect,ex:r.index===6||!!prev?.ex};
      r.payout=260+(r.index===6?180:0);
      this.data.coins+=r.payout;
    }
    delete bucket.runs[r.hero];r.part='done';this.save();
  }
}
