import {birds,stages} from './catalog.js';
import {presets,validRules,eligible,randomSeed,fighterSlot,standings} from './battles.js';
import {byKey} from './rewards.js';
import {Lockstep,stateCheck,checkEvery} from './lockstep.js';

// Bump whenever the wire format, tuning or simulation changes.
export const protocol='BF3W-12';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>alphabet[n%32]).join('');
export const displayCode=code=>code.slice(0,5)+'-'+code.slice(5);
export function parseCode(value){
  const code=value.trim().split('#join=').pop().toUpperCase().replace(/[\s-]/g,'');
  return code.length===10&&[...code].every(c=>alphabet.includes(c))?code:'';
}
const knownBird=new Set(birds.map(b=>b.key)),knownStage=new Set(stages.map(s=>s.key));
export const pools={all:'Random · All',main:'Random · Main',variants:'Random · Variants'};
const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
const check=ok=>{if(!ok)throw Error('Invalid multiplayer message');};
function choice(s){
  check(s&&(s.key===''||knownBird.has(s.key))&&(s.skin===''||byKey.get(s.skin)?.bird===s.key)&&
    (s.vote===''||knownStage.has(s.vote)||typeof s.vote==='string'&&Object.hasOwn(pools,s.vote))&&int(s.team,0,1));
  return {key:s.key,skin:s.skin,vote:s.vote,team:s.team};
}
function setting(r){
  check(validRules(r));
  return Object.fromEntries(Object.keys(presets[0]).map(k=>[k,r[k]]));
}
const participant=(id,p)=>({id,...choice(p),ready:false});
const pick=(list,rng)=>list[Math.floor(rng()*list.length)];
export function pickStage(players,rules,vault,rng=Math.random){
  // Each vote contributes exactly one ticket, including a random-pool vote.
  // A direct pick is owned by the voter and doesn't grant the other players a card.
  const draw=pool=>pick(eligible(vault,{...rules,pool}),rng)?.key;
  const tickets=players.map(p=>p.vote).filter(Boolean).map(v=>knownStage.has(v)?v:draw(v)).filter(Boolean);
  return tickets.length?pick(tickets,rng):draw(rules.pool);
}
export const reasons={
  full:'That lobby is full. Up to four players can join.',
  busy:'The match has already started. Try again when the host returns to the lobby.',
  version:'Your game versions differ. Everyone should reload the web game.',
  lost:'Disconnected from the host. Join again with the lobby code.',
  ended:'The host closed this lobby.',
  invalid:'Incompatible game data. Reload the game and join again.',
  dropped:'A player left. Ready up to start a new match.',
  sync:'The games went out of sync. The round was cancelled. Reload before trying again.',
  timeout:'A player stopped responding. Check the connection and ready up again.',
  assets:'A player could not load the match. Check the connection and try again.',
  empty:'No stages are available for Random. Vote for an unlocked stage or adjust the rules.',
  cancelled:'Countdown cancelled. Ready up when everyone is set.'
};

// This class is independent of the browser transport. IDs come from the
// host's connections, never from an input or a selection sent by a guest.
export class Room{
  constructor({host,selection,vault,rules,io}){
    this.host=host;this.vault=vault;this.io=io;
    this.id=host?0:null;this.phase=host?'lobby':'connecting';
    this.selection=choice(selection);
    this.rules=setting(rules);this.teams=false;
    this.players=host?[participant(0,selection)]:[];
    this.revision=0;this.round=0;this.rolls=new Map();
    this.notice='';this.history=[];this.checks=new Map();
  }
  get index(){return this.players.findIndex(p=>p.id===this.id);}
  get me(){return this.players[this.index];}
  get ready(){return this.players.length>=2&&this.players.every(p=>p.ready)&&
    (!this.teams||new Set(this.players.map(p=>p.team)).size===2);}
  get form(){return this.pending||this.me;}
  get counting(){return this.phase==='countdown';}
  get playing(){return this.phase==='play'||this.phase==='finishing';}
  broadcast(msg){
    for(const p of this.players)if(p.id!==0)this.io.send(p.id,msg);
  }
  join(){this.io.send(0,{type:'hello',protocol,selection:this.selection});}
  update(){
    for(const p of this.players)if(p.id!==0)this.io.send(p.id,{type:'lobby',protocol,id:p.id,
      revision:this.revision,players:this.players,rules:this.rules,teams:this.teams,notice:this.notice});
    this.io.view();
  }
  configure(rules,teams){
    if(!this.host||this.phase!=='lobby')return;
    this.rules=setting(rules);this.teams=teams;
    this.revision++;
    this.notice='';
    this.players.forEach(p=>p.ready=false);
    this.update();
  }
  local(msg){
    if(this.host)this.fromPlayer(0,msg);
    else this.io.send(0,msg);
  }
  select(next){
    if(this.phase!=='lobby')return;
    const value=choice({...this.form,...next});
    check((!value.key||this.vault.birds.includes(value.key))&&(!value.skin||this.vault.owned.includes(value.skin))&&
      (!knownStage.has(value.vote)||this.vault.stages.includes(value.vote)));
    if(!this.host)this.pending=value;
    this.local({type:'pick',value});
  }
  toggle(){
    if(!this.me||this.phase!=='lobby'&&!this.counting)return;
    const ready=!this.me.ready;
    this.local({type:'ready',ready,revision:this.revision,bird:this.form.key||pick(this.vault.birds,Math.random)});
  }
  enter(id,m){
    if(m.type!=='hello'||m.protocol!==protocol)return this.io.reject(id,'version');
    if(this.phase!=='lobby')return this.io.reject(id,'busy');
    if(this.players.length>=4)return this.io.reject(id,'full');
    const p=participant(id,m.selection);p.team=this.players.length%2;
    this.players.push(p);this.notice='';this.update();
  }
  drop(id){
    if(this.phase==='closed')return;
    if(!this.host){this.close('lost');return;}
    if(!this.players.some(p=>p.id===id))return;
    this.players=this.players.filter(p=>p.id!==id);this.rolls.delete(id);
    this.reset('dropped');
  }
  reset(notice=''){
    if(!this.host||this.phase==='closed')return;
    this.clearMatch();
    this.players.forEach(p=>p.ready=false);this.revision++;
    this.notice=notice;this.update();
  }
  clearMatch(){
    this.phase='lobby';this.history=[];this.run=null;this.lock=null;this.checks.clear();
    this.io.home();
  }
  close(reason){
    if(this.phase==='closed')return;
    this.phase='closed';
    if(this.host)this.broadcast({type:'end',reason:'ended'});
    else if(this.id!==null)this.io.send(0,{type:'leave'});
    this.io.exit(reason);
  }
  receive(id,m){
    if(this.phase==='closed')return;
    try{
      check(m&&typeof m.type==='string');
      if(this.host)this.fromPlayer(id,m);
      else if(id===0)this.fromHost(m);
    }catch{
      if(this.host){this.io.reject(id,'invalid');this.drop(id);}
      else this.close('invalid');
    }
  }
  fromPlayer(id,m){
    const slot=this.players.findIndex(p=>p.id===id);
    if(slot<0)return this.enter(id,m);
    const p=this.players[slot];
    if(m.type==='leave'){this.drop(id);this.io.reject(id,'ended');return;}
    if(m.type==='pick'&&(this.phase==='lobby'||this.counting)){
      Object.assign(p,choice(m.value),{ready:false});
      if(this.counting)this.reset('cancelled');
      else{this.notice='';this.update();}
    }else if(m.type==='ready'&&(this.phase==='lobby'||this.counting)){
      if(m.revision!==this.revision)return;
      check(typeof m.ready==='boolean'&&knownBird.has(m.bird));
      if(p.key&&m.bird!==p.key)return;
      p.ready=m.ready;this.rolls.set(id,m.bird);
      if(this.counting&&!p.ready)this.reset('cancelled');
      else if(!this.counting){this.notice='';this.update();}
    }else if(m.round===this.round){
      if(m.type==='loaded'&&this.counting){
        this.loaded.add(id);
        this.pulse();
      }else if(m.type==='failed'&&this.counting)this.reset('assets');
      else if(m.type==='input'&&this.phase==='play')this.record(slot,m.tick,m.mask);
      else if(m.type==='check'&&this.playing)this.compare(id,m);
    }
  }
  fromHost(m){
    if(m.type==='end'){this.close(Object.hasOwn(reasons,m.reason)?m.reason:'lost');return;}
    if(m.type==='lobby'){
      check(m.protocol===protocol&&int(m.id,1,1e9)&&(this.id===null||this.id===m.id)&&int(m.revision,0,1e9)&&
        typeof m.teams==='boolean'&&Array.isArray(m.players)&&int(m.players.length,2,4)&&m.players[0].id===0);
      const players=m.players.map(p=>{
        check(int(p.id,0,1e9)&&typeof p.ready==='boolean');
        return {...participant(p.id,p),ready:p.ready};
      });
      check(new Set(players.map(p=>p.id)).size===players.length&&players.some(p=>p.id===m.id));
      if(this.phase!=='lobby')this.clearMatch();
      this.id=m.id;this.players=players;this.revision=m.revision;
      if(this.pending&&Object.keys(this.pending).every(key=>this.pending[key]===this.me[key]))this.pending=null;
      this.rules=setting(m.rules);this.teams=m.teams;
      this.notice=Object.hasOwn(reasons,m.notice)?m.notice:'';
      this.io.view();return;
    }
    if(m.type==='prepare'){
      check(this.ready&&(this.phase==='lobby'||this.phase==='results')&&int(m.round,this.round+1,1e9));
      this.prepare(m);return;
    }
    if(m.round!==this.round)return;
    if(m.type==='count'&&this.counting&&int(m.left,0,5)){this.left=m.left;this.io.view();}
    if(m.type==='go'&&this.counting){check(this.artReady);this.play();}
    if(m.type==='frame'&&this.phase==='play')this.lock.bundle(m.tick,m.masks);
    if(m.type==='result'&&this.phase==='finishing'){
      check(this.localResult===m.winner);this.complete();
    }
  }
  start(){
    if(!this.host||!this.ready||this.phase!=='lobby'&&this.phase!=='results')return;
    if(this.phase==='results'&&standings(this.run).champion!==null)return;
    const stage=pickStage(this.players,this.rules,this.vault);
    if(!stage){this.notice='empty';this.update();return;}
    const keys=this.players.map(p=>p.key||this.rolls.get(p.id));
    const msg={type:'prepare',round:this.round+1,keys,stage,seed:randomSeed()};
    this.broadcast(msg);this.prepare(msg);
  }
  prepare(m){
    check(int(m.seed,0,4294967295)&&knownStage.has(m.stage)&&Array.isArray(m.keys)&&m.keys.length===this.players.length);
    const slots=this.players.map((p,i)=>{
      const key=m.keys[i];check(knownBird.has(key)&&(!p.key||p.key===key));
      if(i===this.index)check(this.vault.birds.includes(key)&&(!p.skin||this.vault.owned.includes(p.skin)));
      return fighterSlot(key,0,p.team,p.skin);
    });
    this.run={mode:'battle',stage:m.stage,maps:[m.stage],rules:this.rules,teams:this.teams,slots,
      seed:m.seed,history:this.history};
    check(standings(this.run).champion===null);
    this.round=m.round;this.phase='countdown';this.left=5;this.loaded=new Set();
    this.artReady=false;this.notice='';this.startTime=this.io.now();
    this.io.home();this.io.view();
    this.io.load(this.run,this.index,this.round);
  }
  assets(round,success){
    if(!this.counting||round!==this.round)return;
    this.artReady=success;
    this.local({type:success?'loaded':'failed',round});
  }
  pulse(){
    const now=this.io.now();
    if(this.counting&&this.host){
      const elapsed=now-this.startTime;
      if(elapsed>35000){this.reset('assets');return;}
      const left=Math.max(0,5-Math.floor(elapsed/1000));
      if(left!==this.left){
        this.left=left;this.broadcast({type:'count',round:this.round,left});this.io.view();
      }
      if(!left&&this.loaded.size===this.players.length){
        this.broadcast({type:'go',round:this.round});this.play();
      }
    }
    if(this.playing&&now-this.progress>(this.host?14000:19000)){
      if(this.host)this.reset('timeout');
      else this.close('timeout');
    }
  }
  play(){
    this.lock=new Lockstep(this.players.length,this.index);
    this.phase='play';this.progress=this.io.now();this.localResult=null;
    this.checks.clear();this.io.play(this.run,this.index);
  }
  record(slot,tick,mask){
    const masks=this.lock.accept(slot,tick,mask);
    if(masks)this.broadcast({type:'frame',tick,masks,round:this.round});
  }
  next(read){
    if(this.phase!=='play')return null;
    const masks=this.lock.next(read,(tick,mask)=>{
      if(this.host)this.record(0,tick,mask);
      else this.io.send(0,{type:'input',tick,mask,round:this.round});
    });
    if(masks)this.progress=this.io.now();
    return masks;
  }
  afterStep(game){
    const tick=this.lock.tick,done=game.winner!==null;
    if(!done&&tick%checkEvery)return;
    if(done){this.phase='finishing';this.localResult=game.winner;}
    this.local({type:'check',round:this.round,tick,winner:game.winner,value:stateCheck(game)});
  }
  compare(id,m){
    check(int(m.tick,this.lock.tick-32,this.lock.tick+32)&&typeof m.value==='string'&&m.value.length<12000&&
      (m.winner===null?m.tick%checkEvery===0:int(m.winner,0,this.players.length-1)));
    const entry=this.checks.get(m.tick)||{value:m.value,winner:m.winner,ids:new Set()};
    if(entry.value!==m.value||entry.winner!==m.winner){this.reset('sync');return;}
    entry.ids.add(id);this.checks.set(m.tick,entry);
    if(entry.ids.size===this.players.length){
      this.checks.delete(m.tick);
      if(entry.winner!==null&&this.phase==='finishing'){
        this.broadcast({type:'result',round:this.round,winner:entry.winner});
        this.complete();
      }
    }
  }
  complete(){
    this.phase='results';
    this.history.push({winner:this.localResult});
    this.io.result();
  }
}
