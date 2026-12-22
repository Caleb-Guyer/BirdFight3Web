import {direction} from '../audio/cues.js';
import {scenes,prologue,epilogue} from '../episodes.js';
import {pages,storySceneId} from '../progress.js';
import {clamp} from '../art/canvas.js';
import {Cast,scrapbook} from './cast.js';
import {FilmCanvas} from './projection.js';
import {StoryCutscenePlayer,StorybookProloguePlayer,ClassicEndingPlayer,StillSkyCreditsPlayer,endings} from './desktop.js';

const enumName=name=>name.toUpperCase().replaceAll('-','_');
const routeRewards={
  pigeon:'Rooftop Relay',eagle:'Tempest Summit',falcon:'Peregrine Run',phoenix:'Frozen Caldera',
  hummingbird:'Heartbloom Sanctuary',turkey:'Harvest Tribunal',rooster:'Dawnwatch Bastion',
  roadrunner:'Redline Canyon',penguin:'Last Ice Shelf',shoebill:'Stillwater Marsh',
  mockingbird:'Resonance Hall + Signal Spire + Silent Amphitheater',razorbill:'Glasswind Causeway + The Worldseam',
  grinchhawk:'Midnight Workshop',vulture:'Carrion Exchange',opiumbird:'Oneiric Observatory',
  heisenbird:'Stormglass Refinery + Eye of the Supercell'
};
// Display the upcoming award. The journal alone grants it on finishing or
// skipping the ending. A Vault or route replay never creates a new award.
function routeRecord(r){
  if(r.replay)return null;
  const map=routeRewards[r.hero],coins=100+Math.round(r.intensity*20)+r.bonus;
  return 'ROUTE BADGE EARNED'+(map?'  |  '+map.toUpperCase()+' UNLOCKED':'')+
    '  |  BIRD COINS +'+coins+'  |  SCORE '+Math.max(0,r.score-5000*r.continues).toLocaleString('en-US');
}
function storybook(opening){
  return {
    header:opening?'PROLOGUE':'EPILOGUE',
    subtitle:opening?'Narrated from the records of the Cave Archive':'Recorded after the Crown fell',
    pages:(opening?prologue:epilogue).map(p=>({...p,illustration:enumName(p.illustration)}))
  };
}

// No timers, input, DOM or storage here. One playback clock serves the
// campaign, the two galleries and deterministic frame captures.
export class Film{
  time=0;
  elapsed=0;
  paused=false;
  manual=false;
  ended=false;
  constructor(run,ctx,{skin,effects,line,finish}={}){
    this.script=pages(run);
    this.book=run.part==='opening'||run.part==='epilogue';
    this.credits=run.part==='credits';
    this.ending=run.part==='ending';
    this.automaticOnly=this.credits||this.ending;
    this.onLine=line;this.onFinish=finish;
    const cast=this.cast=new Cast(effects),canvas=new FilmCanvas(ctx);
    if(this.book){
      const p=this.player=new StorybookProloguePlayer(canvas,cast);
      p.activeBook=storybook(run.part==='opening');p.layoutBook();
      this.title=p.activeBook.header;
    }else if(this.credits){
      this.player=new StillSkyCreditsPlayer(canvas,cast);
      this.player.skins=scrapbook;
      this.title=this.script[0].title;
    }else if(this.ending){
      const p=this.player=new ClassicEndingPlayer(canvas,cast);
      p.flock=[];
      p.cinematic={...endings[enumName(run.hero)],routeRecord:routeRecord(run)};
      p.prepareActors(skin);
      this.title=p.cinematic.title;
    }else{
      const p=this.player=new StoryCutscenePlayer(canvas,cast);
      const scene=run.scene??scenes[storySceneId(run.part,run.index)];
      p.scene={...scene,location:enumName(scene.location)};
      p.lines=this.script.map(({source})=>{
        const l=scene.lines[source];
        return {...direction(scene,source),...l,bird:l.bird?enumName(l.bird):null};
      });
      p.actors=new Map();p.actorOnLeft=new Map();p.selectedBird=enumName(run.hero);
      p.prepareActors(skin);
      this.title=scene.title;
    }
    this.select(run.line||0);
  }
  select(index){
    const p=this.player,previous=this.index;
    this.index=index;this.elapsed=0;
    const line=this.current=this.script[index];
    if(this.book){
      p.turning=previous!==undefined&&previous!==index&&!this.paused;
      p.targetPageIndex=index;
      p.pageIndex=p.turning?previous:index;
      p.turnStartNanos=this.now;
      if(previous!==undefined)this.cast.effects?.cue('playCampaignProloguePageTurnCue');
      this.duration=clamp(5+line.text.trim().split(/\s+/).length*.15,10,22);
    }else if(this.credits){
      this.duration=StillSkyCreditsPlayer.DURATION_SECONDS;
    }else if(this.ending){
      p.beatIndex=index;this.paused=false;
      this.duration=p.currentBeat().durationSeconds;p.presentBeat();
    }else{
      p.lineIndex=index;
      this.duration=clamp(2+line.text.length*.038,2.8,7.2);
      this.cast.effects?.cue('playCampaignCutsceneCue',p.scene,p.lines[index]);
    }
    this.onLine?.(this);
  }
  get now(){return 1e9*(1+this.time);}
  next(step=1){
    if(this.ended)return;
    const target=this.index+step;
    if(target>=this.script.length)this.finish();
    else if(target>=0)this.select(target);
  }
  finish(){
    if(this.ended)return;
    this.ended=true;this.onFinish?.();
  }
  tick(seconds){
    if(this.paused||this.ended)return;
    this.time+=seconds;this.elapsed+=seconds;
    const p=this.player;
    if(p.turning){
      const length=StorybookProloguePlayer.TURN_DURATION_NANOS/1e9;
      if(this.elapsed<length)return;
      this.elapsed-=length;p.pageIndex=p.targetPageIndex;p.turning=false;
    }
    if(!this.manual&&this.elapsed>=this.duration)this.next();
  }
  draw(){
    if(this.ended)return;
    const p=this.player,g=p.canvas,ctx=g.ctx;
    p.elapsed=this.elapsed;
    this.cast.match.ticks=Math.floor(this.time*60);
    ctx.setTransform(ctx.canvas.width/1920,0,0,ctx.canvas.height/1080,0,0);
    p.render(this.credits?this.time:this.now);
  }
}
