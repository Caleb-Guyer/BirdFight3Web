import {awaken} from './null-rock.js';
import {overlaps} from './hitboxes.js';
import {world} from './specials/world.js';
import {applyBuffs,takeItem,tickBuffs} from './powerups.js';
import {Finale,spawnSupport,swarm} from './adventure/finale.js';

const callouts={
  main:{
    0:"ROOFTOP SPRINT: Neon signals boost speed.",
    1:"OLD FRIEND RUN: Thermal vents surge on the cliffs.",
    2:"CARRION SCOUT: Crow eyes watch the fight.",
    24:"LAST APPROACH: Hummingbird and Titmouse cut an air lane through the storm.",
    25:"CRACK THE CROWN: Break the shell before the giant inside can spread.",
    26:"THE NULL ROCK: the Beacon Crown splits wide for the last battle.",
    18:"MIRROR SPRINT: Twin signals bend the rooftops.",
    19:"SHARD REVERSAL: Crystal echoes distort the cave air.",
    20:"BEACON PARADOX: The light fights back."
  },
  tempest:[
    "BROKEN HARBOR: retake the lever while the pirate ship shells the bay.",
    "MARSH OATH: earn the reed-channel guide that lets the harbor chase go inland.",
    "STORM PILOT: claim the weather lane that lets Broken Harbor fight the sky back.",
    "BEACON FRAUD: reclaim the harbor distress grid from skyline decoys.",
    "CANOPY HANDOFF: smash the jungle cranes before the engine slips back to the bay.",
    "HARBOR ICE LOCK: fight back through home water under the pirate ship's shadow.",
    "NEEDLE RUN: reclaim the air lanes that let Broken Harbor aim its guns.",
    "UNDERTOW VAULT: break the tide ritual before the dreadnought makes its run.",
    "SINK THE DREADNOUGHT: turn the dock lever and the bay itself against the barge.",
    "CROWN BREACH: harbor flares mark the only safe line into the eye.",
    "FLOODLINE CHOIR: break the seers before the storm drowns every harbor below.",
    "STORMGLASS KING: finish it with Broken Harbor still holding below."
  ],
  pelican:[
    "HARBOR BLITZ: Rooftop vents surge with stormwind.",
    "JUNGLE TAG TEAM: Shared team lives. Control nectar lanes.",
    "GALE GAUNTLET: 1v3 survival. Thermal pockets now hyperactive.",
    "ABYSS LOCKDOWN: Crow swarm is active from frame one.",
    "CROWN OF THUNDER: Two-boss parliament. Team up and break the ring."
  ]
};

export function tuneAdventure(g,b,f){
  // Adventure data already includes the desktop boss difficulty adjustment.
  const stats=b.id?f:g.e.player;
  b.hp=stats?.health??100;
  b.boss=!!b.side&&f.title.startsWith('Boss:');
  b.size=b.boss&&g.run.route==='main'&&g.run.index===25?2.25:1;
  if(b.side&&g.e.finale==='united')awaken(b);
  else{
    b.profile.dealt*=stats?.powerMult??1;
    b.profile.speed*=stats?.speedMult??1;
  }
  b.tag=b.id?b.title:'P1';
}
function formation({birds,arena:a}){
  const line=(team,left,right,y)=>{
    team.forEach((b,i)=>{
      const x=left+(right-left)*(team.length===1?.5:i/(team.length-1));
      const floor=a.surface(x,y);
      Object.assign(b,{x,y:floor?.y??y,floor,vx:0,vy:0,facing:b.side?-1:1});
    });
  };
  if(a.island){
    const {left,right,y}=a.main;
    const margin=Math.max(120,Math.min(220,(right-left)*.15));
    const span=right-left-2*margin;
    const inset=margin+(birds.length<=2?span*.34:Math.min(180,span*.04));
    line(birds,left+inset,right-inset,y);
  }else line(birds,-825.6,825.6,2400-a.origin);
}

function setupCrows(g){
  const {e,run:{route,index}}=g;
  if(e.alliedCrows)return spawnSupport(g,e.crows);
  const target=world(g).players[0];
  if(route==='pelican')swarm(g,e.crows,900,4200,220,500,target);
  else if(route==='main'&&index===2)swarm(g,e.crows,900,4200,260,420,target);
  else if(route==='main'&&index===19)swarm(g,e.crows,1000,4000,260,520);
  else if(route==='tempest'&&index===3)swarm(g,e.crows,1000,0,260,240,null,1200);
  else if(route==='tempest'&&index===10)swarm(g,e.crows,1100,3800,240,260);
  else swarm(g,e.crows,900,4200,240,520);
}

export class AdventureBattle{
  constructor(g){
    this.game=g;
    const {arena:a,e,run}=g;
    formation(g);
    for(const b of g.birds){
      b.baseSize=b.size;b.baseProfile=b.profile;b.buffs={};
      applyBuffs(g,b);
    }
    vents(g,e.vents||[]);
    for(const [x,y,speed] of e.nectar||[])a.nectar.push({x:x-3000,y:y-a.origin,speed,cool:0});
    a.stage.syncNodes();
    for(const [x,y,type] of e.items||[]){
      this.drop(x,y,type==='vine-grapple'?'Vine':type[0].toUpperCase()+type.slice(1));
    }
    if(e.crows)setupCrows(g);
    const call=callouts[run.route]?.[run.index];
    if(call)g.addToKillFeed(call);
    const shake=run.route==='tempest'?{8:18,11:24}:run.route==='main'?{25:20,26:28}:{};
    if(shake[run.index])a.stage.shakeIntensity=shake[run.index];
    if(e.finale)this.finale=new Finale(g,this);
  }
  get crows(){return world(this.game).crowMinions.length;}
  get shieldFrames(){return world(this.game).players[this.game.foes[0].id].nullRockInvincibilityTimer;}
  resetSpecial(b){world(this.game).players[b.id].specialCooldown=0;}
  get event(){return this.finale?.event;}
  drop(x,y,kind){this.game.items.push({x:x-3000,y:y-this.game.arena.origin,kind});}
  addVents(points){
    vents(this.game,points);
    this.game.arena.stage.syncNodes();
  }
  before(){
    const g=this.game;
    tickBuffs(g);
    g.items=g.items.filter(item=>{
      const box={x:item.x,y:item.y,w:40,h:40};
      const bird=g.birds.find(b=>b.stocks&&!b.respawn&&overlaps(box,b));
      if(!bird)return true;
      takeItem(g,bird,item.kind);
      return false;
    });
  }
  tick(){this.finale?.tick();}
  shell(b,phase){this.finale?.shell(b,phase);}
}

// Additional stage objects in the desktop encounter definitions share the
// stage catalog's coordinate system. The web arena is centered on its deck.
function vents(m,points){
  for(const [x,y,w] of points)m.arena.vents.push({x:x-3000+w/2,y:y-m.arena.origin,w});
}
export function prepareBattle(m){
  const {arena:a,e,foes}=m;
  vents(m,e.vents||[]);
  for(const [x,y,speed] of e.nectar||[])a.nectar.push({x:x-3000,y:y-a.origin,speed,cool:0});
  for(const [x,y,type] of e.items||[]){
    const kind=type==='health'?'heal':type;
    m.items.push({x:x-3000,y:y-a.origin+47,kind,life:e.timerFrames});
  }
  if(e.crows)m.flock(e.alliedCrows?m.birds[0]:foes[0],e.crows);
}
export function useItem(m,b,kind){
  m.pickup(b,{neon:11,thermal:13,'vine-grapple':16}[kind]);
  switch(kind){
    case 'heal':b.percent=Math.max(0,b.percent-32);break;
    case 'speed':case 'neon':b.haste=195;break;
    case 'vine-grapple':b.buffs??={};b.buffs.Vine=480;break;
    case 'thermal':
      b.floor=null;b.vy=-28;b.double=b.canRise=true;
      break;
    case 'shrink':case 'titan':
      b.size=kind==='titan'?1.4:.68;b.sizeTime=240;
      if(kind==='shrink')b.haste=240;
      break;
    case 'rage':b.rage=240;break;
    case 'overcharge':b.ult=100;break;
    default:b.ult=Math.min(100,b.ult+35);
  }
  const pickup={heal:'grabbed HEALTH! +32 HP',speed:'got SPEED BOOST!',neon:'grabbed NEON BOOST! HYPERSPEED!',
    'vine-grapple':'grabbed VINE GRAPPLE! One summoned swing!',thermal:'rides a THERMAL! SOARING!',
    rage:'is ENRAGED!',titan:'entered TITAN FORM!',shrink:'SHRANK!',overcharge:'got OVERCHARGE!'};
  m.addToKillFeed(m.feedName(b)+' '+(pickup[kind]||'grabbed ULTIMATE! +35%'));
  m.emit('spawn',b);
}
