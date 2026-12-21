import {VersusMatch} from './versus-match.js';
import {fighterSlot,presets} from './battles.js';
import {LEFT,RIGHT,UP,DOWN,ATTACK,SPECIAL,HZ} from './match.js';

export const behaviors=['Idle','Jump','Block After Hit','Mash Attack','Survival DI','Auto Tech','Recover To Stage'];
const travel=dx=>dx<0?LEFT:RIGHT;
const offDeck=(b,p)=>b.x<p.left||b.x>p.right;
const charging=m=>m?.type==='charge'||m?.type==='focus';

export class TrainingMatch extends VersusMatch{
  constructor(options={}){
    const {lesson,player='pigeon',dummy='pigeon',stage='main-forest',preset=0,skins=[]}=options;
    const slots=[fighterSlot(player,0,0,skins[0]),fighterSlot(dummy,0,1,skins[1])];
    super({mode:'battle',teams:false,rules:{...presets[0],items:false,stocks:1},slots,
      stage,maps:[stage],history:[],seed:12345});
    this.training=true;this.options=options;this.lesson=lesson;
    this.time=Infinity;this.preset=preset;this.block=0;this.jumpWait=0;
    this.slow=false;this.frozen=false;this.boxes=false;this.steps=0;
    this.frames=0;this.session=0;this.damage=0;this.combo=0;this.comboDamage=0;this.lastDamage=0;
    this.contact='';this.lastTick=-Infinity;this.launch=null;
    this.goals=new Set();this.complete=false;this.offTicks=0;this.retry=false;
    const [p,d]=this.birds;
    this.names=[p.profile.name,d.profile.name];
    if(lesson?.id==='OPIUM_DRILL'||lesson?.id==='HEISEN_DRILL')p.resource=0;
    d.tag='CPU';
    if(lesson){
      if(lesson.id==='ULTIMATE_FINISH')p.ult=100;
      if(lesson.id==='RECOVERY_AND_LEDGE')Object.assign(p,{x:p.floor.left-126,y:p.floor.y+35,floor:null});
      if(lesson.id==='RING_OUT'){p.x=350;d.x=460;}
      if(lesson.id==='DEFENSE_AND_PUNISH'){p.x=-60;d.x=60;}
      if(lesson.id.endsWith('_DRILL')){p.x=-46;d.x=46;}
      // Bat Cave has a low ceiling above the west platform. Hang and
      // Wingcut can connect here without first launching the target.
      if(lesson.id==='BAT_DRILL'){
        const floor=this.arena.floors.find(f=>f.left<=-1770&&f.right>=-1678&&f.y===-420);
        if(floor){
          Object.assign(p,{x:-1770,y:floor.y,floor});
          Object.assign(d,{x:-1678,y:floor.y,floor});
        }
      }
    }
  }
  get dps(){return this.damage*HZ/Math.max(1,this.session);}
  get behavior(){return behaviors[this.preset];}
  record(){} // No feats, coins, unlocks or match results during practice.
  finish(){}
  reset(restart=false){
    const {damage,session,preset,slow,frozen,boxes,goals,complete}=this;
    Object.assign(this,new TrainingMatch(this.options),{preset,slow,frozen,boxes});
    if(!restart)Object.assign(this,{damage,session,goals,complete});
  }
  refill(){
    for(const b of this.birds)Object.assign(b,{percent:0,ult:100,shield:60,regen:0,cooldown:{},
      canRise:true,double:true,slow:0,mark:0,brittle:0,airDodge:true,dodgeWait:0,
      shieldWait:0,dodgeDecay:0,dodgeStale:0,stale:[]});
    this.combo=this.comboDamage=this.block=this.steps=0;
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
    const ult=b.ult>=100&&way==='neutral'&&!b.noUlt,ambush=!!b.hang,warp=!!b.anchor&&!!o.mark,copy=!!b.copy;
    const fuel=b.resource>=25;
    if(!super.special(b,o,way))return false;
    if(b.id||!this.lesson)return true;
    if(ult){if(way==='neutral')this.mark('ultimate');return true;}
    this.mark(way);
    if(b.move)Object.assign(b.move,{specialWay:way,ambush,warp,fuel});
    if(way==='neutral'){
      if(b.key==='vulture')this.mark('summon');
      if(copy)this.mark('mimic');
      if(fuel)this.mark('cloud');
    }
    if(b.move?.type==='counter')this.mark('counter');
    if(this.forts[0])this.mark('fort');
    if(this.shots.some(s=>s.kind==='ball'))this.mark('ball');
    return true;
  }
  advance(b,o,mask,pressed){
    const m=b.move;
    super.advance(b,o,mask,pressed);
    if(!b.id&&this.lesson&&b.move&&b.move!==m){
      b.move.specialWay=m.specialWay;
      if(charging(m)){
        b.move.heldCharge=m.t/m.duration;
        if(m.way==='neutral')this.mark(b.key==='phoenix'?'halo':'storm');
      }
    }
  }
  motion(b){
    const old=b.floor,m=b.move;
    if(b.id&&this.preset===5&&!old&&(b.stun||b.tumble))b.tech=10;
    super.motion(b);
    if(!old&&b.floor){
      if(b.id&&this.preset===5&&b.stun){
        b.vx=b.stun=0;b.invuln=14;this.emit('call',b,'TECH');
      }
      if(m?.specialWay&&b.move&&b.move!==m)b.move.specialWay=m.specialWay;
    }
  }
  hit(b,o,damage,force,angle,type,source){
    const m=source?.m||b.move,marked=o.mark,brittle=o.brittle,old=o.percent,index=this.events.length;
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
    if(type==='attack')this.mark(m?.charge>=.25?'charged':!m?.charge?'quick':'');
    if(type==='throw')this.mark(m?.type==='carry'?'toss':'throw');
    if(['egg','note','seeds','crystal','echo','quill'].includes(type))this.mark(type);
    if(type==='rock')this.mark('downHit');
    if(type==='fire')this.mark(m?.specialWay==='down'?'downHit':'fire');
    if(type==='crow'&&this.goals.has('bone'))this.mark('crow');
    if((type==='mist'&&this.goals.has('cloud'))||(type==='drive'&&m?.fuel))this.mark('fueled');
    if(type==='drive'&&brittle)this.mark('shatter');
    if(m?.specialWay&&type===m.type){
      this.mark(m.specialWay+'Hit');
      if(m.heldCharge>=.25&&m.specialWay==='neutral')this.mark('peck');
      if(m.honk&&m.heldCharge===1&&b.anchor?.kind==='nest'&&Math.hypot(b.x-b.anchor.x,b.y-b.anchor.y)<145)this.mark('honk');
      if(m.ambush)this.mark('ambush');
      if(m.warp&&m.specialWay!=='down')this.mark('warp');
      if(m.pulses&&m.lastWave===m.pulses-1)this.mark('finisher');
      if(['side','up'].includes(m.specialWay)){
        if(marked)this.mark('route');
        if(this.goals.has('mimic'))this.mark('routeHit');
      }
    }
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
    const [p,d]=this.birds,resource=p.resource;
    if(this.freeze){super.step();return;}
    this.session++;
    if(this.session-this.lastTick>90)this.combo=this.comboDamage=0;
    if(this.jumpWait)this.jumpWait--;
    super.step(mask,this.dummyInput(d));
    d.tag='CPU';
    if(!this.lesson||this.complete)return;
    if(mask&LEFT)this.mark('left');
    if(mask&RIGHT)this.mark('right');
    for(const e of this.events)if(!e.id){
      if(e.kind==='jump'||e.kind==='dash')this.mark(e.kind);
      if(e.kind==='grab')this.mark(p.move?.type==='carry'?'snatch':'grab');
    }
    const platform=this.arena.starts[0].floor;
    if(p.floor===platform&&p.x>=platform.left+16)this.mark('recover');
    this.offTicks=offDeck(d,platform)&&d.lastHit?this.offTicks+1:0;
    if(this.offTicks>=12)this.mark('launch');
    if(p.anchor)this.mark(p.anchor.kind==='route'?'routePlaced':p.anchor.kind);
    if(p.resource>resource)this.mark('refuel');
    if(p.hang)this.mark('hang');
    if(p.copy)this.mark('copy');
    if(p.cargo)this.mark('cargo');
    if(p.momentum>=35)this.mark('momentum');
    this.complete=this.goals.size===this.lesson.goals.length;
  }
}
