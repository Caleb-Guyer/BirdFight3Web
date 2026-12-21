import {Bird,Scene} from '../art/desktop.js';
import {Bird as State} from '../specials/desktop.js';
import {profileFor} from '../specials/support.js';
import {skins} from '../reward-catalog.js';
import {creditsRoster} from './desktop.js';

// The desktop actors are preview birds. They take absolute drawing sizes and
// positions, independent of collision modifiers, AI, HUD and match timers.
class Actor extends Bird{
  sizeMultiplier=1;
  roadrunnerMomentumFxTimer=0;
  resetCutsceneVisualPose(){this.displayPose=null;}
  setBaseMultipliers(size){this.sizeMultiplier=size;}
}
const extent={
  NULL_ROCK_VULTURE:1/2.1,SKY_KING_EAGLE:1.08/1.12,ECLIPSE_MOCKINGBIRD:1.12/1.18,
  VOID_HERALD_RAVEN:1/1.14,CITY_PIGEON:1/1.15,FREEMAN_PIGEON:1/1.15,
  PREMIUM_PIGEON:1.18,STOCK_PHOTO_EAGLE:1.46/1.74,STOCK_PHOTO_TURKEY:1.75/1.92
};
export const scrapbook=new Map(creditsRoster.map(type=>{
  const key=type.toLowerCase();
  return [type,[{key:null,name:profileFor(key).name+' — Base'},...skins.filter(s=>s.bird===key)]];
}));

export class Cast extends Scene{
  constructor(effects){
    super({ticks:0,arena:{origin:0},birds:[]});
    this.effects=effects;
    this.actors=new Map();
    this.images={};
  }
  campaignCutsceneActorSkinScale(actor){return extent[actor.appliedSkinKey]??1;}
  playClassicEndingTableauCue(tableau){this.effects?.cue('playClassicEndingTableauCue',tableau);}
  createCampaignCutsceneBird(type,skin){
    const id=type+'-'+(skin||'');
    if(this.actors.has(id))return this.actors.get(id);
    const key=type.toLowerCase(),profile=profileFor(key);
    const b={key,profile,id:0,stocks:1,percent:0,ult:0,stun:0,x:0,y:0,vx:0,vy:0,facing:1,
      speedBoost:1,momentum:0,shield:100,parry:0,downed:0,lag:0,invuln:0,last:0};
    const actor=new Actor(this,b,new State(this,b));
    actor.suppressSelectEffects=true;
    actor.outfit(skin);
    actor.noise=1;actor.resetCutsceneVisualPose();
    this.actors.set(id,actor);
    return actor;
  }
}
