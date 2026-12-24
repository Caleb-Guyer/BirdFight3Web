import {VersusMatch} from './versus-match.js';
import {modes,formats,summary} from './battles.js';
import {modeNames} from './solo-match.js';
import {stateCheck} from './lockstep.js';
import {HZ,clamp} from './match.js';

// This revision identifies simulation and input compatibility, independent
// of the profile and IndexedDB schema. Keep incompatible favorites visible.
export const revision=12;
export const playableRevision=n=>Number.isInteger(n)&&n>=6&&n<=revision;
const maxFrames=20*60*HZ;

export function resultRow(game,coins,frames){
  const {solo,online,run,teamMode,winner}=game;
  const side=solo?winner:game.birds[winner].side;
  const fighters=game.birds.filter(b=>!solo||b.wave<=game.wave).map(b=>{
    const hp=b.hp?b.stocks?Math.max(0,b.hp-b.percent):0:null;
    return {key:b.key,name:solo?b.title:game.names[b.id],bird:b.profile.name,
      tag:solo?(b.side?'Rival':b.id?'Ally':'P1'):b.tag,team:teamMode?b.side:null,
      won:b.side===side,stocks:b.stocks,percent:b.percent,hp,...game.stats[b.id]};
  }).sort((a,b)=>b.won-a.won||b.stocks-a.stocks||(b.hp??-b.percent)-(a.hp??-a.percent)||b.damage-a.damage);
  const detail=solo?[game.plan.title,run.level,run.intensity?'Intensity '+run.intensity:'',game.reason]:
    [teamMode?'Teams':run.mode==='battle'?'Free-for-all':'',formats[run.format],game.caption,summary(game.rules),game.mutator];
  return {id:crypto.randomUUID(),date:Date.now(),mode:(online?'Online · ':'')+(solo?modeNames[run.mode]:modes[run.mode]),
    detail:detail.filter(Boolean).join(' · '),stage:game.arena.data.name,coins,frames,fighters,
    winner:solo?winner===0?'Victory':'Defeat':game.winnerName+' wins'};
}

// Capture only masks actually consumed by the simulation, including hit
// freeze. Clone the starting bracket/series before the result advances it.
export class Recording{
  constructor(game){
    this.frames=0;this.markers=[];
    if(!game.solo&&!game.training){
      this.run=structuredClone(game.run);
      this.size=game.birds.length;
      this.inputs=new Uint16Array(this.size*HZ*30);
    }
  }
  capture(game,masks){
    const offset=this.frames++*this.size;
    if(!this.inputs)return;
    if(this.frames>maxFrames){this.inputs=null;return;}
    if(offset===this.inputs.length){
      const larger=new Uint16Array(Math.min(offset*2,this.size*maxFrames));
      larger.set(this.inputs);this.inputs=larger;
    }
    for(let i=0;i<this.size;i++)this.inputs[offset+i]=masks[i]||0;
    if(game.events.some(e=>e.kind==='ko'))this.markers.push(this.frames);
  }
  finish(game,coins){
    if(game.winner===null||game.training)return null;
    const row=resultRow(game,coins,this.frames);
    const tape=this.inputs&&this.frames?{revision,projectedHitstop:game.projectedHitstop,run:this.run,markers:this.markers,end:stateCheck(game),
      inputs:this.inputs.slice(0,this.frames*this.size)}:null;
    return {row,tape};
  }
}

export class Playback{
  constructor(tape){
    if(!playableRevision(tape?.revision))throw Error('This replay needs a different version of Bird Fight 3 Web.');
    this.tape=tape;
    this.reset();
    const n=tape.inputs?.length/this.size;
    if(!(tape.inputs instanceof Uint16Array)||!Number.isInteger(n)||n<1||n>maxFrames||
      !Array.isArray(tape.markers)||tape.markers.some(i=>!Number.isInteger(i)||i<1||i>n))
      throw Error('The replay data is incomplete.');
    this.length=n;
  }
  reset(){
    this.game=new VersusMatch(structuredClone(this.tape.run),this.tape.revision<10,this.tape.revision<11);
    // Recreate the original launch offsets and Stamina outcomes on every seek.
    this.game.legacyCombat=this.tape.revision===6;
    this.game.legacyStocks=this.tape.revision<8;
    this.game.legacyStockState=this.tape.revision<9;
    this.game.legacyCredit=this.tape.revision<12;
    this.game.projectedHitstop=this.tape.projectedHitstop===true;
    this.size=this.game.birds.length;
    this.frame=0;
  }
  advance(){
    if(this.frame===this.length)return false;
    const i=this.frame++*this.size;
    this.game.step(...this.tape.inputs.subarray(i,i+this.size));
    if(this.frame===this.length?stateCheck(this.game)!==this.tape.end:this.game.winner!==null)
      throw Error('The replay fell out of sync with the saved match.');
    return true;
  }
  seek(frame){
    const target=clamp(Math.round(frame),0,this.length);
    if(target<this.frame)this.reset();
    while(this.frame<target)this.advance();
  }
  marker(direction){
    const marks=this.tape.markers;
    return direction>0?marks.find(n=>n>this.frame)??this.length:marks.findLast(n=>n<this.frame)??0;
  }
}
