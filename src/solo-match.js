import {awaken} from './null-rock.js';
import {isRock} from './null-selector.js';
import {startSwarm,decideMatch} from './sudden-death.js';
import {clips} from './audio/desktop.js';
import {presets} from './cpu.js';
import { normalActive } from './combat.js';
import { positionHeld } from './grabs.js';
import { Match, fighter, clamp, LEFT, RIGHT, UP, DOWN, ATTACK, SPECIAL } from './match.js';
import { effects } from './moves.js';
import { birds } from './catalog.js';
import { encounter } from './progress.js';
import { classicRules, tuneClassic, nextClassicWave, classicCourse, hummingbirdTick, redlineTick, redlineRank } from './classic.js';
import {bodyScale} from './hitboxes.js';
import { isJourney } from './adventure.js';
import { prepareBattle, useItem, finaleTick } from './adventure-match.js';
import { challengeNames } from './challenges.js';
import { combatSeed, prepareFighter } from './flock.js';
import { roundSeed, ruleLabel } from './daily.js';
import { dailyFighter, prepareDaily, prepareTwist, tickTwist } from './daily-match.js';
import { applyBuffs } from './powerups.js';

const abs=Math.abs;
const distance=(b,p)=>Math.hypot(b.x-p.x,b.y-p.y);
const held=m=>['carry','hold'].includes(m?.type);
const living=b=>b.stocks>0;
const active=b=>living(b)&&!b.respawn;
const obstacle=(x,y,width,h)=>({left:x,right:x+width,y,h});
const gaps=[[2460,280],[4680,390],[7270,300],[10120,470],[13240,350],[16280,430],[19380,520]];
const rocks=[[1540,100,120],[3270,145,175],[3980,90,110],[5820,170,210],[6680,110,135],
  [8460,190,235],[9310,120,150],[11180,200,245],[12240,110,135],[14580,175,210],[15500,105,130],
  [17620,220,255],[18610,120,145],[20780,185,225]];
const jobs={
  'bonus-relay':[3,'Break the targets','hit'],
  'nectar-dash':[12,'Fly through the flower gates','touch'],
  'harvest-defense':[4,'Guard the feast against four waves','defend'],
  'dawn-muster':[4,'Follow the special commands','command'],
  'redline-run':[1,'Race to the canyon finish','finish'],
  'ice-architect':[7,'Build ramps, strike targets and slide','ice'],
  'ripple-hunt':[3,'Hit the rising marsh targets','hit'],
  'perfect-pitch':[4,'Strike the bells in order','bells'],
  'between-lines':[5,'Dodge the cuts, break the anchor','lanes'],
  'quiet-vault':[4,'Break three seals and reach the chimney','extract'],
  'final-inventory':[8,'Break seven locks and reach the lift','extract'],
  'opium-lucid-dash':[13,'Collect the fragments and touch the bell','touch'],
  'heisen-calibration':[7,'Touch the numbered regulators','touch'],
  'titmouse-memory-cache':[7,'Remember and collect the hidden caches','memory']
};
const rushEvents=[
  [[.62,'Sky King • Rally'],[.28,'Council • Last dive']],
  [[.44,'Phoenix • Rebirth'],[.18,'Second flame']],
  [[.68,'Port rigging down'],[.34,'Starboard rigging down']],
  [[.6,'Smoke lanes'],[.18,'Rooftop takeover']],
  [[.58,'Nova • Clear the fog'],[.18,'Carrion • Hardened crown']],
  [[.78,'Sky wing'],[.58,'Null Roc • Enraged'],[.34,'Shadow flock'],[.14,'All wings']],
  [[.82,'First shell broken'],[.6,'Void acceleration'],[.38,'Night wing'],[.16,'Perfect storm']]
];
export function encounterRoster(e){
  if(e.bonus && e.style!=='harvest-defense')return [];
  if(e.waves?.length)return e.waves;
  return e.enemies?.length?[e.enemies]:[];
}
const identity=(e,i)=>e.boss||/Boss:|^Giant:/.test(e.title)||i===0&&e.health>=200;
const nullCore='the_null_rock';
const commands=['Call • Neutral + Special','Toss • Side + Special','Lift • Up + Special','Recall • Down + Special'];
export const modeNames={adventure:'Adventure',episodes:'Episodes',story:'Story Mode',classic:'Classic Mode',rush:'Boss Rush',flock:'Flock Run',daily:'Daily Challenge',...challengeNames};
export function fightPlan(run){
  const e=encounter(run);
  if(run.part==='escape')return {title:'Cave escape',stage:'main-cave',song:'music-escape.mp3',
    goal:'Run right and jump over the gaps before the tunnel collapses.',hero:'pigeon',allies:[],waves:[]};
  const stage=e.id===nullCore&&run.phase===4?'variant-null-rock-duel':e.stage;
  const bossSong={'seamreaver-boss':'razorbill-seamreaver','bellkeeper-boss':'grinch-bellkeeper','debt-engine-boss':'vulture-debt-engine'}[e.style];
  const song=e.id===nullCore||e.finale==='united'?'music-null-rock.mp3':bossSong?'music-'+bossSong+'.mp3':
    run.mode==='rush'||e.bossFight?'music-boss.mp3':null;
  const goal=run.mode==='daily'?e.name:run.mode==='flock'?e.name+' • Defeat '+e.enemies[0].title.replace(/^.*?: /,'')+(e.enemies.length>1?' and the Seer':''):
    e.bonus?jobs[e.style][1]:e.phases?.[run.phase].label||'Defeat the opposing flock';
  const allies=e.finale==='united'?e.allies.filter(b=>b.type!==run.hero).slice(0,20):e.allies||[];
  const teams=encounterRoster(e);
  const waves=run.mode==='classic'?teams.map(team=>team.slice(0,3)):teams;
  return {title:e.title||e.name,goal,hero:run.hero,stage,song,waves,allies};
}

// Stamina combat shares move execution, AI, collisions, projectiles and input
// with Versus. IDs stay stable across stocks, captures and successive waves.
export class SoloMatch extends Match {
  constructor(run,seed=31,skin=null){
    const plan=fightPlan(run),e=encounter(run);
    const flockRun=run.mode==='flock',daily=run.mode==='daily';
    super(run.level,daily?roundSeed(run):flockRun?combatSeed(run):seed,[plan.hero],plan.stage,run.mode==='classic'?e.style:undefined);
    this.daily=daily;
    this.solo=true;this.run={...run};this.plan=plan;this.e=e;
    this.classic=run.mode==='classic'?classicRules(run):null;
    this.journey=isJourney(run.mode);
    this.story=run.mode==='story';this.rush=run.mode==='rush';this.escape=run.part==='escape';
    this.flockRun=flockRun;this.rushIndex=this.rush?run.index:e.rushIndex;
    this.finalCore=e.id===nullCore&&!this.escape;
    this.tuning=e.difficulty?.[run.level];
    this.phase=run.phase;this.echo=run.echo;this.checkpoint=0;this.phaseTime=0;
    this.goal=plan.goal;this.count=0;this.total=0;this.charge=0;this.targetPoint=null;
    this.warningIndex=0;
    this.wave=0;this.alerts=new Set();this.shocks=[];this.items=[];this.reason='';
    this.time=e.timerFrames||180*60;this.job=e.bonus?jobs[e.style]:null;
    this.ghost={id:-1,respawn:1,stocks:0,x:this.arena.center+400,y:0,invuln:1,key:'pigeon',vx:0,vy:0};
    this.birds=[];this.forts=[];this.stats=[];
    const user=this.add({type:plan.hero},0,0);
    this.waves=plan.waves.map((team,k)=>team.map((f,i)=>this.add(f,1,i,k)));
    this.friends=plan.allies.map((f,i)=>this.add(f,0,i+1));
    this.keys=this.birds.map(b=>b.key);
    if(this.escape){this.buildCave();return;}
    if(isRock(user.key,flockRun||daily?user.skinKey:skin)){
      awaken(user);user.title=user.profile.name;
      if(!flockRun&&!daily&&!this.classic?.smash)user.hp=user.bossHealth;
    }
    if(this.story)this.openPhase();
    else if(this.job){
      this.total=this.job[0];this.feast=100;
      if(!['nectar-dash','redline-run'].includes(e.style))this.setMarker();
      if(this.job[2]==='defend')this.positionRaiders();
    }
    if(this.rush){
      if([0,1,6].includes(run.index))this.supply(run.index===0?'speed':'ult',this.arena.center);
      if(run.index===3)this.flock(this.foes[0],3);
      if(run.index>=5)for(const b of this.friends){b.haste=150;b.ult=90;}
    }
    if(daily){prepareDaily(this);return;}
    if(this.classic){
      this.mutator=ruleLabel(e.mutator);
      for(const b of this.birds){
        b.tag=b.id?b.title:'P1';b.buffs={};b.baseSize=b.size;b.baseProfile=b.profile;
        applyBuffs(this,b);
      }
      prepareTwist(this);classicCourse(this,user);return;
    }
    if(this.rush||this.e.bossFight&&!this.classic)for(const b of this.foes)if(b.boss)b.ult=24;
    if(this.e.mutator==='overcharge-brawl')for(const b of this.birds)if(!b.noUlt)b.ult=65;
    if(this.journey||flockRun)prepareBattle(this);
    if(this.story&&run.level==='easy'){
      this.supply('heal',user.x+320);
      this.addToKillFeed('EASY ASSIST: An extra phase-health pickup is active.');
    }
  }
  add(f,side,order,wave=0){
    const id=this.birds.length,e=this.e,t=this.tuning,user=id===0;
    const b=fighter(id,f.type,this.arena,side);
    const boss=!!side&&(identity(f,order)||this.rush&&order===0);
    const easy=this.run.level==='easy', hard=this.run.level==='hard';
    let stamina=user?(this.story?(easy?215:hard?145:175)*clamp(t.hp,.9,1.55):this.rush?195:145):side?
      f.health*(this.story?clamp(t.eh,.66,1.14)*(easy?.75:hard?1.1:1):this.rush?.72:1):
      f.health*(this.story?clamp(t.ah,.8,1.4):1);
    let force=user?1.16:side?(f.power||f.powerMult)*(this.story?clamp(t.ep,.68,1.2)*(easy?.48:hard?.84:.65):
      this.rush?.71:.68):.76*(f.power||f.powerMult)*clamp(t?.ap||1,.8,1.3);
    if(this.journey){
      // Preserve encounter-relative stamina and power on the web combat scale.
      if(user){
        stamina=(e.player?.health||100)*(easy?1.85:hard?1.2:1.45);
        force*=e.player?.powerMult||1;
      }else if(side)force*=easy?.72:hard?1.15:1;
    }
    const size=boss?1.34:e.style==='miniature-flock'&&side?.76:e.mutator==='titan-rumble'?1.14:1;
    const lives=user?(this.story?(easy?3:hard?1:2):e.stocks||1):1;
    Object.assign(b,{hp:Math.round(stamina),stocks:lives,boss,size,wave,order,skinKey:f.skinKey,
      title:(f.name||f.title||b.profile.name).replace(/^(EX Boss|Ally|Elite|Boss|Giant): /,''),
      profile:{...b.profile}});
    if(this.classic)tuneClassic(this,b);
    else if(this.daily)dailyFighter(b,f,this.run,e.cpuLevel);
    else if(this.flockRun)prepareFighter(b,f,this.run,e.cpuLevel);
    else{
      b.profile.dealt*=force;
      b.profile.speed*=(f.speed||f.speedMult||1)*(this.rush&&side?.88:1)*(e.mutator==='turbo-brawl'?1.12:1);
    }
    if(!user&&!this.classic){
      const base=this.story||this.journey?presets[this.run.level]||5:b.cpu||f.cpuLevel||e.cpuLevel||5;
      const bossName=/boss/i.test(f.name||f.title);
      b.cpu=clamp(base-(bossName?(this.rush?3:1):0),1,9);
    }
    const p=b.floor;
    b.x=clamp(b.x+(side?1:-1)*order*141,p.left+16,p.right-16);
    if(wave>0)b.respawn=Infinity;
    this.birds.push(b);this.forts.push(null);this.stats.push({damage:0,kos:0,falls:0});
    return b;
  }
  get foes(){return this.waves[this.wave]||[];}
  get remaining(){
    const b=this.birds[0];
    if(this.classic&&!b.stocks)return 0;
    return this.classic&&!b.hp?112:Math.max(0,b.hp-b.percent);
  }
  target(b,point=b){
    if(point===b&&b.lock!=null){
      const other=this.birds[b.lock];
      if(active(other)&&((b.held&&held(other.move))||(held(b.move)&&other.held)))return other;
    }
    let target=this.ghost,score=Infinity;
    for(const o of this.birds)if(o.side!==b.side&&active(o)){
      const dx=o.x-point.x;
      const cost=abs(dx)+abs(o.y-point.y)*1.13+(point===b&&dx*b.facing<-20?38:0);
      if(cost<score){target=o;score=cost;}
    }
    return target;
  }
  respawn(b){
    const fresh=fighter(b.id,b.key,this.arena,b.side);
    const {profile,title,order,hp,stocks,size,wave,boss,ult}=b;
    const percent=b.respawn===Infinity&&this.classic?b.percent:0;
    Object.assign(b,fresh,{profile,title,order,hp,stocks,size,wave,boss,ult,percent,lock:null,
      floor:null,y:fresh.y-260,invuln:99});
    if(this.classic){b.buffs={};applyBuffs(this,b);}
  }
  ko(b){
    if(b.respawn)return;
    if(b.staminaBoss&&b.percent<b.hp){
      Object.assign(b,{x:this.arena.center,y:this.arena.main.y-140,vx:0,vy:0,floor:null,
        double:true,canRise:true,projectedKo:null});
      return;
    }
    const by=b.lastHit&&this.birds[b.lastHit.id];
    if(by&&by.side!==b.side&&this.ticks-b.lastHit.tick<=480)this.stats[by.id].kos++;
    this.stats[b.id].falls++;
    if(this.job&&!b.id){
      b.stocks=1;b.percent=0;b.respawn=30;this.emit('spawn',b);return;
    }
    if(this.story&&this.e.phases[this.phase].objective==='survive'&&b.side)b.stocks=2;
    super.ko(b);
    if(!b.stocks)b.respawn=Infinity;
    else if(this.classic&&b.side&&b.boss){
      const name=this.e.style==='phoenix-rebirth'?'Phoenix • Rebirth':b.title+' • '+b.stocks+(b.stocks===1?' stock left':' stocks left');
      this.alerts.add(name);this.announce(name);
    }
  }
  hit(b,o,damage,force,angle,type,source){
    if(o===this.ghost||b.side===o.side)return;
    if(b.rage)damage*=1.35;
    if(b.sizeTime&&b.size>1){damage*=1.18;force*=1.2;}
    if(this.e.finale==='united'&&o.boss&&b.id)force*=.52;
    if(b.hp&&!this.daily&&this.e.mutator==='rage-frenzy')damage*=1+.38*b.percent/b.hp;
    const before=o.percent;
    super.hit(b,o,damage,this.classic?force:force*(o.boss?.75:.91),angle,type,source);
    this.stats[b.id].damage+=Math.max(0,Math.round(o.percent-before));
  }
  announce(text){this.addToKillFeed(text);this.emit('call',this.birds[0],text);}
  finish(won,reason){
    this.winner=won?0:1;this.reason=reason;
    if(won)this.emit('win',this.birds[0]);
  }
  // Locate markers on stable decks, never on phantom or swinging surfaces.
  anchor(ratio){
    const a=this.arena;
    const span=Math.min(1350,(a.right-a.left)*.41);
    const x=a.center+span*(ratio*2-1);
    let best,cost=Infinity;
    for(const p of a.floors){
      if(p.swing||p.right-p.left<95)continue;
      const ux=clamp(x,p.left+45,p.right-45);
      const d=abs(ux-x)+abs(p.y)*.77;
      if(d<cost){best={x:ux,y:p.y};cost=d;}
    }
    return best;
  }
  supply(kind,x){
    const p=this.anchor(.5+(x-this.arena.center)/2700);
    this.items.push({...p,kind,life:600});
  }
  openPhase(){
    const p=this.e.phases[this.phase],t=this.tuning;
    this.count=0;this.charge=0;this.phaseTime=0;
    this.goal=p.label;this.objective=p.objective;this.total=Math.max(1,p.targetCount);
    const timed=['hold-zone','capture','reach-exit','protect','survive'].includes(this.objective);
    this.time=timed?t.ticks[this.phase]:this.finalCore?240*60:180*60;
    this.hold=Math.max(30,Math.round(t.hold*(this.run.level==='easy'?.67:.85)));
    if(this.finalCore){
      if(this.phase===2){
        this.count=this.echo;
        this.reflection();
      }else if(this.phase<4){
        this.foes[0].invuln=99999;
        this.foes[0].stun=99999;
      }else {
        const b=this.foes[0];
        this.respawn(b);b.invuln=24;b.hp=Math.round(b.hp*.64);
      }
    }
    this.setMarker();
  }
  reflection(){
    const old=this.foes[0],i=old.id;
    const b=fighter(i,birds[this.count%birds.length].key,this.arena,1);
    Object.assign(b,{cpu:old.cpu,hp:32,stocks:1,size:.91,wave:this.wave,order:0,title:'Echo '+(this.count+1),invuln:18,reflection:true,
      profile:{...b.profile,dealt:b.profile.dealt*.45}});
    this.birds[i]=b;this.foes[0]=b;
  }
  advancePhase(){
    if(this.phase===this.e.phases.length-1){this.finish(true,'Mission complete');return;}
    const checkpoint=this.e.phases[this.phase].checkpoint;
    if(this.finalCore&&this.phase===2){
      const core=this.e.enemies[0];
      this.birds.pop();this.forts.pop();this.foes[0]=this.add(core,1,0);
    }
    this.phase++;this.echo=0;
    if(this.finalCore&&this.phase===4){
      // The duel has its own arena. The UI loads it from this checkpoint.
      this.sounds.vary(clips.hugewaveClip,.92,.56,.014);
      this.checkpoint++;this.duel=true;this.finish(true,'The final duel');return;
    }
    this.openPhase();
    if(checkpoint)this.checkpoint++;
    this.announce('Phase '+(this.phase+1));
  }
  setMarker(){
    const n=this.count,total=this.total,kind=this.job?.[2];
    this.targetPoint=null;
    let ratio,action='touch',caption;
    if(this.story){
      if(this.objective==='reach-exit'){ratio=.92;caption='EXIT';}
      else if(['capture','hold-zone'].includes(this.objective)){
        ratio=total===1?.5:.16+.68*n/(total-1);caption='HOLD';
      }else return;
    }else{
      if(kind==='defend'||n>=total)return;
      ratio=[.39,.65,.22,.82,.5,.13,.72,.33,.53][n%9];
      action=kind;
      if(kind==='hit'||kind==='bells'||kind==='extract')action=kind==='extract'&&n===total-1?'touch':'hit';
      if(kind==='bells')ratio=[.14,.38,.62,.86][[0,2,1,3][n]];
      if(kind==='command'){this.goal=commands[n];ratio=.5;}
      if(kind==='lanes'){
        ratio=[.3,.66,.43,.76,.5][n];action=n===4?'hit':'safe';
        this.goal=action==='safe'?'Shelter in the lit lane':'Strike the anchor';
      }
      if(kind==='ice')action=n<3?'fort':n<6?'hit':'slide';
      if(kind==='memory')action='touch';
      caption=({touch:'GO',safe:'SAFE',hit:'HIT',fort:'FORT',slide:'SLIDE',command:'SKILL'})[action];
    }
    this.targetPoint={...this.anchor(ratio),action,caption};
  }
  storyTick(){
    const p=this.objective,m=this.targetPoint,user=this.birds[0];
    const coreLocked=this.finalCore&&this.phase<4&&this.phase!==2;
    const gone=this.foes.every(b=>!living(b));
    const allies=[user,...this.friends].filter(active);
    if(p==='protect'&&this.friends.length&&!this.friends.some(living)){
      this.finish(false,'Your protected flock fell');return;
    }
    if(this.finalCore&&this.phase===2&&gone){
      this.count++;
      user.percent=Math.max(0,user.percent-16);
      if(this.count>=this.total){this.advancePhase();return;}
      this.echo=this.count;this.checkpoint++;this.reflection();
      this.sounds.vary(clips.hugewaveClip,.78,.66,.014);
      return;
    }
    if(p==='survive'||p==='protect'){
      if(this.time<=0||(gone&&p==='protect'))this.advancePhase();
      return;
    }
    // A boss objective ends when the lead falls, even if its escorts survive.
    if(p==='boss-phases'&&this.foes.length){
      const boss=this.foes.reduce((a,b)=>a.hp>=b.hp?a:b);
      if(!living(boss)){this.advancePhase();return;}
    }
    if(gone&&!coreLocked){this.advancePhase();return;}
    if(m){
      const nearby=(b,r)=>active(b)&&abs(b.x-m.x)<=r&&abs(b.y-m.y)<132;
      const inside=allies.some(b=>nearby(b,145));
      this.contested=!coreLocked&&this.foes.some(b=>nearby(b,175));
      if(inside&&p==='reach-exit'){this.advancePhase();return;}
      if(inside&&!this.contested)this.charge++;
      else if(!inside)this.charge=Math.max(0,this.charge-1);
      if(this.charge>=this.hold){
        this.charge=0;this.count++;this.emit('spawn',user,'',m.x,m.y-70);
        if(this.count>=this.total){this.advancePhase();return;}
        this.setMarker();
      }
    }
    if(this.time<=0)this.finish(false,'Objective timed out');
  }
  positionRaiders(){
    for(const [i,b] of this.foes.entries()){
      const x=i===0?this.arena.left+260:this.arena.right-260;
      const floor=this.arena.surface(x,0);
      Object.assign(b,{x,floor,y:floor.y,invuln:0,facing:i===0?1:-1});
    }
  }
  defend(){
    // A raider that reaches the feast retires immediately. Each new pair
    // enters from opposite edges at the desktop twelve-second intervals.
    for(const f of this.foes)if(active(f)&&Math.hypot(f.x-this.arena.center,f.y+32)<=145){
      this.feast=Math.max(0,this.feast-15);this.ko(f);
      this.announce('Harvest • '+this.feast+'%');
    }
    if(!this.feast){this.finish(false,'The feast fell');return;}
    const cleared=this.foes.every(b=>!living(b));
    if(this.time<=0||cleared&&this.wave===this.total-1){
      this.sounds.vary(clips.steamAchievementClip,.55,1.18,.015);
      this.count=this.total;this.finish(true,'Feast protected • '+this.feast+'%');return;
    }
    if(cleared&&this.ticks>=(this.wave+1)*720){
      this.count=++this.wave;
      for(const b of this.foes)this.respawn(b);
      this.positionRaiders();this.announce('Wave '+(this.wave+1));
    }
  }
  bonusTick(mask){
    const user=this.birds[0],m=this.targetPoint,n=this.count;
    if(this.e.style==='redline-run'){
      if(user.x+40*bodyScale(user)>=2499){
        this.count=1;this.bonusSound('finish');this.finish(true,'Redline Run • Rank '+redlineRank(this.time));
      }else if(this.time<=0)this.finish(false,'Bonus time up');
      return;
    }
    if(active(user)&&m){
      const near=distance(user,m)<(m.action==='hit'?165:125);
      const hit=normalActive(user.move);
      const dir=mask&DOWN?3:mask&UP?2:mask&(LEFT|RIGHT)?1:0;
      let done=false;
      switch(m.action){
        case 'hit':done=near&&hit&&this.lastStrike!==user.move;break;
        case 'slide':done=near&&user.move?.type==='slide';break;
        case 'fort':done=near&&this.forts[0]&&this.lastFort!==this.forts[0];break;
        case 'command':done=!!(mask&SPECIAL)&&dir===n&&user.lastSpecialTick===this.ticks;break;
        case 'safe':
          if(++this.charge>=215){
            if(!near){this.sounds.vary(clips.hugewaveClip,.36,1.22,0);this.shakeLane=true;user.percent+=12;this.charge=0;this.announce('Missed • Try again');}
            else done=true;
          }
          break;
        default:done=near;
      }
      if(done){
        this.lastStrike=user.move;this.lastFort=this.forts[0];this.charge=0;
        if(m.action==='fort')this.breakFort(user.id);
        this.count++;this.emit('spawn',user,'',m.x,m.y-45);
        this.bonusSound(m.action);
        if(this.count===this.total){this.finish(true,'Bonus complete');return;}
        this.setMarker();
      }
    }
    if(this.time<=0)this.finish(false,'Bonus time up');
  }
  bonusSound(action){
    const n=this.count,total=this.total;
    switch(this.e.style){
      case 'nectar-dash':case 'dawn-muster':case 'perfect-pitch':
      case 'heisen-calibration':case 'titmouse-memory-cache':
        this.sounds.playClassicNectarRingSfx(n,total);
        if(n===total&&this.e.style==='heisen-calibration')this.sounds.vary(clips.hugewaveClip,.44,1.24,0);
        if(n===total&&this.e.style==='titmouse-memory-cache')this.sounds.vary(clips.hugewaveClip,.42,1.30,0);
        break;
      case 'ice-architect':
        if(action==='hit')this.sounds.playClassicNectarRingSfx(n-3,3);
        break;
      case 'quiet-vault':case 'final-inventory':
        if(n<total)this.sounds.playClassicNectarRingSfx(n,total-1);
        break;
      case 'opium-lucid-dash':
        if(n<total)this.sounds.playClassicNectarRingSfx(n,total-1);
        else this.sounds.vary(clips.hugewaveClip,.42,1.32,0);
        break;
      case 'between-lines':this.sounds.playClassicNectarRingSfx(Math.min(n,4),4);break;
      case 'redline-run':
        if(n===total)this.sounds.playClassicNectarRingSfx(7,7);
        else if(n>1)this.sounds.vary(clips.steamAchievementClip,.50,1.32,.014);
        break;
    }
  }
  flock(owner,count){
    if(!owner)return;
    for(let i=0;i<count;i++){
      const dir=i%2?-1:1;
      this.objects.push({id:owner.id,kind:'crow',x:owner.x+dir*(335+i*64),y:owner.y-300-17*i,
        vx:-dir*4,vy:4,home:true,life:170,r:19,damage:4,force:4,age:0,angle:-.48});
    }
  }
  rushEvent(text,boss){
    const hero=this.birds[0],allies=this.friends.filter(active),enemies=this.foes.filter(active);
    const damage={'Sky King • Rally':18,'Smoke lanes':20,'Nova • Clear the fog':24,'Sky wing':22,
      'Shadow flock':28,'All wings':36,'First shell broken':18,'Night wing':26,'Perfect storm':34}[text];
    if(damage)this.sounds.playHitSound(damage/enemies.length);
    if(damage)for(const b of enemies){
      b.percent+=damage/enemies.length;b.flash=8;
    }
    const crows={'Nova • Clear the fog':3,'Shadow flock':6,'All wings':10,'Night wing':8,'Perfect storm':12}[text];
    if(crows)this.flock(allies[0],crows);
    if(text==='Smoke lanes')this.flock(boss,4);
    if(/Sky King|Nova|Sky wing|All wings|Perfect storm/.test(text))for(const b of allies){
      b.haste=180;b.ult=100;b.percent=Math.max(0,b.percent-80);
    }
    if(/Second flame|Smoke lanes|Nova|Starboard|Hardened crown|Night wing|All wings|Perfect storm/.test(text))
      this.supply('heal',hero.x+240*hero.facing);
    if(/Sky King|Sky wing|Second flame|All wings|Perfect storm/.test(text))
      this.supply('speed',hero.x-320*hero.facing);
    if(/First shell|takeover|Port rigging|Shadow flock|All wings|Perfect storm/.test(text))
      this.supply('ult',this.arena.center);
    if(/Last dive|takeover|Starboard/.test(text))for(const b of enemies){
      b.haste=210;b.cooldown={};
    }
  }
  challenge(){
    const hero=this.birds[0],boss=this.foes.find(b=>b.boss&&active(b));
    const guardian=this.rushIndex!==undefined;
    const period=guardian?205:this.finalCore?163:270;
    const danger=this.finalCore||guardian||boss&&this.e.style!=='blightwing-boss'||
      !this.classic&&['shock-drops','storm-crown','crow-carnival','rage-ritual'].includes(this.e.twist);
    if(danger&&this.ticks%period===period-85&&active(hero)){
      if(boss)this.sounds.classicWarning(this.e.style,Math.min(2,this.alerts.size),this.warningIndex++);
      const many=this.finalCore||this.rushIndex===6||this.e.twist==='shock-drops';
      for(const dx of many?[-340,0,340]:[0])this.shocks.push({x:hero.x+dx,y:hero.y,life:85});
    }
    this.shocks=this.shocks.filter(s=>{
      if(--s.life===8)for(const b of [hero,...this.friends]){
        if(active(b)&&abs(b.x-s.x)<88&&abs(b.y-s.y)<180)this.arena.hurt(this,b,9,-12);
      }
      return s.life>0;
    });
    if(this.ticks%450===300&&!this.job&&!this.flockRun&&!this.classic){
      const kind=this.e.twist==='medic-cache'||this.ticks%900===300?'heal':'ult';
      this.supply(kind,hero.x+220*hero.facing);
    }
    if(hero.sizeTime&&!--hero.sizeTime)hero.size=1;
    if(hero.rage)hero.rage--;
    if(!this.classic)this.items=this.items.filter(p=>{
      if(active(hero)&&distance(hero,p)<94){useItem(this,hero,p.kind);return false;}
      return --p.life>0;
    });
    if(!boss||this.classic&&!boss.hp||this.finalCore&&this.phase!==4)return;
    if(this.e.finale){finaleTick(this,boss);return;}
    const live=this.foes.reduce((n,b)=>n+(living(b)?Math.max(0,b.hp-b.percent):0),0);
    const ratio=live/this.foes.reduce((n,b)=>n+b.hp,0);
    const rebirth=this.e.style==='phoenix-rebirth';
    const segments=this.story&&this.objective==='boss-phases'?this.total:3;
    const table=guardian?rushEvents[this.rushIndex]:Array.from({length:segments-1},(_,i)=>
      [1-(i+1)/segments,rebirth&&i===0?'Phoenix • Rebirth':'Boss phase '+(i+2)]);
    for(const [threshold,text] of table){
      if(ratio>threshold||this.alerts.has(text))continue;
      this.alerts.add(text);this.announce(text);
      if(this.e.stage==='variant-crown-duel'){
        const [volume,rate,spread]=[[.58,.82,.018],[.70,.68,.016],[.82,.56,.014]][this.alerts.size-1]??[];
        if(volume)this.sounds.vary(clips.hugewaveClip,volume,rate,spread);
      }
      if(this.finalCore){
        const stage=this.alerts.size;
        this.sounds.vary(clips.hugewaveClip,.74+Math.min(.16,stage*.035),.68-Math.min(.18,stage*.035),.014);
      }
      if(guardian)this.rushEvent(text,boss);
      boss.cooldown={};if(!boss.noUlt)boss.ult=Math.min(100,boss.ult+34);
      if(text.includes('Rebirth')){
        boss.percent=Math.max(0,boss.hp-100);boss.invuln=55;this.emit('spawn',boss);
      }else if(text.includes('rigging')){
        const stage=this.arena.stage,port=text.startsWith('Port');
        stage.removePlatforms(p=>p.y<stage.battlefieldIslandY+140&&(port?p.x+p.w<=2740:p.x>=3260));
        this.emit('slam',boss);
      }else if(/wing|Sky King|Nova/i.test(text)){
        for(const f of [hero,...this.friends]){f.ult=Math.min(100,f.ult+39);f.percent=Math.max(0,f.percent-15);}
      }else{
        boss.profile.dealt*=1.09;boss.haste=146;
        if(text==='Smoke lanes'||text==='Void acceleration'){
          boss.x=hero.x-hero.facing*165;boss.y=hero.y-62;boss.floor=null;
        }
      }
    }
  }
  buildCave(){
    const a=this.arena,b=this.birds[0];
    a.floors=[];a.left=0;a.right=22400;a.bottom=0;a.top=-850;
    a.vents=[];a.moving=[];a.nectar=[];a.fields=[];a.banks=[];
    let x=0;
    for(const [start,w] of [...gaps,[22400,0]]){
      a.floors.push(obstacle(x,0,start-x,460));x=start+w;
    }
    this.rocks=rocks.map(([x,w,h])=>obstacle(x,-h,w,h));a.floors.push(...this.rocks);
    b.x=460;b.y=0;b.floor=a.floors[0];this.time=3900;this.front=-450;
    this.targetPoint={x:22040,y:0,caption:'EXIT'};this.goal='Escape the collapsing cave';
  }
  caveTick(){
    const b=this.birds[0];
    this.front=Math.max(-450,this.ticks*6.15-900);
    for(const r of this.rocks)if(b.x>r.left-22&&b.x<r.right+15&&b.y>r.y+6&&b.y<=0){
      // CaveEscapeSequence lets a special break any rock. Normal attacks
      // only break smaller rocks while approaching their front face.
      const width=r.right-r.left;
      const front=b.facing>0?b.x<=r.left+width*.58:b.x>=r.left+width*.42;
      if(b.move?.skill||(b.move?.type==='attack'&&width<=145&&front)){
        this.rocks=this.rocks.filter(p=>p!==r);
        this.arena.floors=this.arena.floors.filter(p=>p!==r);
        b.vx*=.72;this.sounds.playCampaignCaveRockBreakCue();continue;
      }
      b.x=b.vx>=0?r.left-22:r.right+15;b.vx=0;
    }
    if(b.x>=22040)this.finish(true,'The sky opens');
    else if(b.x<this.front+155||b.y>435||this.time<=0){
      this.sounds.playCampaignCaveCollapseCue();
      this.finish(false,'The tunnel collapsed');
    }
  }
  step(input=0){
    this.events.length=0;this.sounds.clear();
    if(this.winner!==null)return;
    if(this.freeze>0){this.freeze--;return;}
    this.ticks++;this.phaseTime++;if(!this.overtime)this.time--;
    if(this.escape&&this.ticks===1)this.sounds.playCampaignCaveCollapseCue();
    if(this.finalCore&&this.phaseTime===1&&this.phase<4){
      this.sounds.vary(clips.hugewaveClip,.64+this.phase*.07,.72-this.phase*.06,.018);
    }
    if(this.flockRun&&this.time<=0){this.finish(false,'Time up');return;}
    this.arena.tick(this);
    if(this.daily||this.classic)tickTwist(this);
    effects(this);
    const hero=this.birds[0];
    const coreLocked=this.finalCore&&this.phase<4&&this.phase!==2;
    for(const b of this.birds){
      if(!living(b)||b.wave!==this.wave&&b.side)continue;
      if(b.respawn){if(!--b.respawn)this.respawn(b);continue;}
      if(b.side&&coreLocked)continue;
      const o=this.target(b);
      let mask=input;
      if(b.id){
        mask=b.nest||o===this.ghost?0:this.cpu(b,o);
        if(b.side&&this.job&&this.job[2]==='defend'&&abs(b.x-this.arena.center)>154&&distance(b,hero)>125)
          mask=b.x>this.arena.center?LEFT:RIGHT;
      }
      this.input(b,o,mask);
    }
    for(const b of this.birds)if(active(b)&&!b.held&&!(coreLocked&&b.side))this.motion(b);
    if(this.escape){this.caveTick();return;}
    const live=this.birds.filter(active);
    for(const b of live){
      if(b.held){
        const captor=this.target(b);
        positionHeld(captor,b);
      }
      if(!b.floor||b.held||b.move?.kind==='roll'||b.side&&coreLocked)continue;
      for(const o of live)if(o.id>b.id&&o.floor===b.floor&&!o.held&&o.move?.kind!=='roll'&&!(coreLocked&&o.side)){
        const overlap=(b.side===o.side?43:61)-abs(b.x-o.x);
        if(overlap>0){
          const amount=(Math.sign(b.x-o.x)||-1)*overlap*.5;b.x+=amount;o.x-=amount;
        }
      }
    }
    const strikes=[];
    for(const b of live){
      if(coreLocked&&b.side)continue;
      const o=this.target(b);
      if(o===this.ghost)continue;
      this.strike(b,o,strikes);
      if(b.move?.type==='attack')for(const other of live){
        if(other!==o&&other.side!==b.side)this.strike(b,other,strikes);
      }
      if(held(b.move)&&o.held){b.lock=o.id;o.lock=b.id;}
    }
    for(const strike of strikes)this.hit(...strike);
    this.projectiles();
    if(this.classic&&redlineTick(this,hero))this.sounds.vary(clips.steamAchievementClip,.50,1.32,.014);
    if(this.classic&&this.run.hero==='hummingbird'&&!this.smashTie){
      hummingbirdTick(this,hero);
      if(this.winner!==null)return;
    }
    if(this.flockRun&&(hero.percent>=hero.hp||this.arena.outside(hero))){
      this.ko(hero);this.finish(false,'Out of stamina');return;
    }
    if(!this.daily&&!this.smashTie)this.challenge();
    for(const b of live)if((b.hp&&b.percent>=b.hp)||this.arena.outside(b))this.ko(b);
    if(this.smashTie){
      if(new Set(this.birds.filter(living).map(b=>b.side)).size<=1)decideMatch(this);
      return;
    }
    if(!living(hero)){
      if(this.classic?.smash&&!this.job&&!this.birds.some(living)){decideMatch(this);return;}
      if(!(this.journey||this.daily||this.classic?.smash)||!this.friends.some(living)){
        this.finish(false,this.classic?.smash?'Out of stocks':'Out of stamina');return;
      }
      this.goal='Your allies are still fighting';
    }
    if(this.job?.[2]==='defend'){this.defend();return;}
    if(this.wave+1<this.waves.length&&this.foes.every(b=>!living(b))){
      this.wave++;
      for(const b of this.foes)this.respawn(b);
      this.announce('Wave '+(this.wave+1));
      if(this.classic)nextClassicWave(this,hero);else hero.percent=Math.max(0,hero.percent-18);
    }
    if(this.story)this.storyTick();
    else if(this.job){if(this.e.style!=='nectar-dash')this.bonusTick(input);}
    else if(this.foes.every(b=>!living(b)))this.finish(true,'Opponent defeated');
    else if(this.time<=0&&!this.overtime){
      if(!this.classic?.smash)startSwarm(this);
      else if(this.foes.some(b=>b.staminaBoss))this.finish(false,'Time up');
      else{
        // Only the current wave has entered this Classic round.
        for(const b of this.birds)if(b.side&&b.wave!==this.wave)b.stocks=0;
        decideMatch(this,(i,stocks)=>{
          const b=this.birds[i],fresh=fighter(i,b.key,this.arena,b.side);
          const {profile,size,cpu,skinKey}=b;
          return Object.assign(b,fresh,{stocks,profile,size,cpu,skinKey,hp:0});
        });
      }
    }
  }
}
