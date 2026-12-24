import {VersusMatch} from './versus-match.js';
import {guidedFormation} from './formation.js';
import {world} from './specials/world.js';
import {Bird} from './specials/desktop.js';
import {drillFrame,drillHit} from './drills.js';
import {fighterSlot,presets} from './battles.js';
import {LEFT,RIGHT,UP,DOWN,ATTACK,SPECIAL,HZ} from './match.js';

export const behaviors=['Idle','Jump','Block After Hit','Mash Attack','Survival DI','Auto Tech','Recover To Stage'];
const travel=dx=>dx<0?LEFT:RIGHT;
const offDeck=(b,p)=>b.x<p.left-40||b.x>p.right+40||!b.floor&&b.y>p.y+30;

export class TrainingMatch extends VersusMatch{
  constructor(options={}){
    const {lesson,player='pigeon',dummy='pigeon',stage='main-forest',preset=0,skins=[]}=options;
    const slots=[fighterSlot(player,0,0,skins[0]),fighterSlot(dummy,0,1,skins[1])];
    super({mode:'battle',teams:false,rules:{...presets[0],stocks:1},slots,
      stage,maps:[stage],history:[],seed:options.seed??12345});
    this.training=true;this.options=options;this.lesson=lesson;
    this.arena.stage.tickOffset=0;
    this.time=Infinity;this.preset=preset;this.block=0;this.jumpWait=0;
    this.slow=false;this.frozen=false;this.boxes=false;this.steps=0;
    this.frames=0;this.session=0;this.damage=0;this.combo=0;this.comboDamage=0;this.lastDamage=0;
    this.contact='';this.lastTick=-Infinity;this.launch=null;
    this.goals=new Set();this.complete=false;this.offTicks=0;this.retry=false;
    const [p,d]=this.birds;
    this.names=[p.profile.name,d.profile.name];
    this.previousResource=null;this.lessonHits=0;
    this.prepareResources();
    d.tag='CPU';
    if(lesson)guidedFormation(this);
  }
  prepareResources(){
    const p=this.birds[0];
    switch(this.lesson?.id){
      case 'ULTIMATE_FINISH':p.ult=100;break;
      case 'GOOSE_DRILL':p.resource=Bird.GOOSE_TERRITORY_MAX-8;break;
      case 'OPIUM_DRILL':case 'HEISEN_DRILL':p.resource=0;break;
    }
  }
  get dps(){return this.damage*HZ/Math.max(1,this.session);}
  get behavior(){return behaviors[this.preset];}
  record(b,id,amount){
    // Desktop excludes dummy KOs, falls and geyser survival from practice.
    if(b.id||id<=2||id===7||id===31)return;
    super.record(b,id,amount);
  }
  finish(){}
  reset(restart=false){
    const {damage,session,preset,slow,frozen,boxes}=this;
    Object.assign(this,new TrainingMatch(this.options),{preset,slow,frozen,boxes});
    if(!restart)Object.assign(this,{damage,session});
    for(const b of this.birds)b.ult=100;
  }
  refill(){
    // Rebuild the combat state in place, retaining the fighters' positions
    // and the lesson's progress. The new cooldown objects reset both kits.
    for(const b of this.birds){
      const {id,x,y,facing,floor,tag}=b,fresh=this.spawn(id,1);
      for(const k of Object.keys(b))if(!Object.hasOwn(fresh,k))delete b[k];
      Object.assign(b,fresh,{x,y,facing,floor,tag,ult:100});
    }
    this.prepareResources();
    world(this).sync();
    this.shots=[];this.objects=[];this.forts=[null,null];
    this.combo=this.comboDamage=this.block=this.steps=this.freeze=0;
    this.contact='';this.launch=null;
  }
  command(key){
    const feedback=this.applyCommand(key);
    const message={
      F4:this.lesson?'DUMMY PRESET LOCKED DURING ACADEMY':'DUMMY PRESET: '+this.behavior.toUpperCase(),
      F5:'TRAINING RESET',F6:'HEALTH + ULTIMATE REFILLED',
      F7:'COMBAT BOXES: '+(this.boxes?'ON':'OFF'),F8:'SLOW MOTION: '+(this.slow?'ON':'OFF'),
      F9:this.frozen?'TRAINING FROZEN':'TRAINING UNFROZEN',F10:this.frozen?'':'FREEZE TRAINING FIRST (F9)'
    }[key];
    if(message)this.addToKillFeed(message);
    return feedback;
  }
  applyCommand(key){
    switch(key){
      case 'F4':
        if(this.lesson)return 'The lesson sets the dummy behavior.';
        this.preset=(this.preset+1)%behaviors.length;
        this.jumpWait=this.block=0;return this.behavior;
      case 'F5':this.reset();return 'Positions reset';
      case 'F6':this.refill();return 'Health, shield and ultimate refilled';
      case 'F7':this.boxes=!this.boxes;return 'Combat boxes '+(this.boxes?'on':'off');
      case 'F8':this.slow=!this.slow;return this.slow?'Slow motion · 35%':'Normal speed';
      case 'F9':this.frozen=!this.frozen;this.steps=0;return this.frozen?'Frozen · F10 to step':'Running';
      case 'F10':
        if(!this.frozen)return 'Freeze with F9 before stepping.';
        this.steps=Math.min(6,this.steps+1);return '';
    }
  }
  dummyInput(b){
    const p=this.birds[0],dx=p.x-b.x,dy=p.y-b.y;
    const home=this.arena.center-b.x,here=b.floor||this.arena.surface(b.x,b.y);
    if(b.respawn||b.held)return 0;
    if(!b.move&&!b.stun)b.facing=Math.sign(dx)||b.facing;
    if(b.ledge)return UP|travel(home);
    if(b.stun)return this.preset===4?travel(-b.vx||home):0;
    if(!here){
      if(b.vy>0&&!(b.last&UP)){
        if(b.key==='pigeon'&&b.double||b.flying)return UP|travel(home);
        if(b.canRise)return UP|SPECIAL|travel(home);
      }
      return travel(home);
    }
    switch(this.preset){
      case 1:
        if(!this.jumpWait&&b.floor){this.jumpWait=72;return UP;}
        break;
      case 2:if(this.block>0){this.block--;return DOWN;}break;
      case 3:{
        const move=Math.abs(dx)>105||dx*b.facing<0?travel(dx):0;
        const up=dy<-100&&b.floor?UP:0;
        return move|up|(Math.abs(dx)<170&&Math.abs(dy)<130&&!(b.last&ATTACK)?ATTACK:0);
      }
      case 6:
        if(Math.abs(home)>48)return travel(home);
        break;
    }
    return 0;
  }
  mark(id){
    if(this.lesson?.goals.includes(id))this.goals.add(id);
  }
  special(b,o,way){
    const ultimate=b.ult>=100&&way==='neutral'&&!b.noUlt,copy=b.copy;
    if(!super.special(b,o,way))return false;
    if(b.id||!this.lesson)return true;
    if(ultimate){this.mark('ultimate');return true;}
    if(b.key!=='rooster'||way==='neutral')this.mark(way);
    if(way==='neutral'){
      if(b.key==='vulture')this.mark('summon');
      if(b.key==='bat')this.mark('echo');
      if(copy)this.mark('mimic');
    }
    return true;
  }
  drillHit(a,target){drillHit(this,a,target);}
  motion(b){
    const old=b.floor;
    if(b.id&&this.preset===5&&!old&&(b.stun||b.tumble))b.tech=10;
    super.motion(b);
    if(!old&&b.floor){
      if(b.id&&this.preset===5&&b.stun){
        b.vx=b.stun=0;b.invuln=14;this.emit('call',b,'TECH');
      }
    }
  }
  hit(b,o,damage,force,angle,type,source){
    const m=source?.m||b.move,old=o.percent,index=this.events.length;
    super.hit(b,o,damage,force,angle,type,source);
    const defense=this.events.slice(index).find(e=>e.kind==='block'||e.kind==='parry');
    if(defense){
      if(o.id===0)this.mark('block');
      const lag=b.stun||b.lag||(b.move?b.move.duration-b.move.t:0);
      this.contact=(o.id?'Dummy ':'P1 ')+defense.kind+' · attacker −'+lag+'f';
    }
    const dealt=o.percent-old;
    if(b.id||dealt<=0)return;
    this.damage+=dealt;this.lastDamage=dealt;
    this.combo++;this.comboDamage+=dealt;this.lastTick=this.session;
    this.block=42;
    this.contact=type+' · '+o.stun+'f stun';
    this.launch={x:o.x,y:o.y-44,vx:o.vx,vy:o.vy,tick:this.session};
    if(!this.lesson)return;
    if(this.goals.has('block'))this.mark('punish');
    this.lessonHits++;
    if(this.lessonHits>=2)this.mark('twoHits');
    if(type==='throw')this.mark(m?.type==='carry'?'toss':'throw');
  }
  ko(b){
    if(this.lesson?.id==='RING_OUT'&&b.id&&b.lastHit?.id===0)this.mark('launch');
    if(this.lesson?.id==='FINAL_PRACTICE'&&b.id&&!this.retry)this.mark('win');
    if(this.lesson&&!b.id)this.retry=true;
    b.stocks=2;
    super.ko(b);
  }
  step(mask=0){
    if(this.retry)this.reset();
    this.frames++;
    const [p,d]=this.birds;
    if(this.freeze){super.step();return;}
    this.session++;
    if(this.session-this.lastTick>90)this.combo=this.comboDamage=0;
    if(this.jumpWait)this.jumpWait--;
    super.step(mask,this.dummyInput(d));
    d.tag='CPU';
    if(!this.lesson||this.complete)return;
    if(mask&LEFT)this.mark('left');
    if(mask&RIGHT)this.mark('right');
    if((mask&UP)||!p.floor)this.mark('jump');
    if(Math.abs(p.vx)>=Math.max(7,p.profile.speed*1.8))this.mark('dash');
    for(const e of this.events)if(!e.id){
      if(e.kind==='dash')this.mark('dash');
      if(e.kind==='grab')this.mark(p.move?.type==='carry'?'snatch':'grab');
      if(e.kind==='swing'&&typeof e.detail==='number')this.mark(e.detail>0?'charged':'quick');
    }
    const platform=this.arena.starts[0].floor||this.arena.main;
    if(p.floor&&p.x>=platform.left&&p.x<=platform.right)this.mark('recover');
    this.offTicks=offDeck(d,platform)?this.offTicks+1:0;
    if(this.offTicks>=12)this.mark('launch');
    if(this.lesson.id.endsWith('_DRILL'))drillFrame(this,...world(this).players);
    this.complete=this.goals.size===this.lesson.goals.length;
  }
}
