import {awaken} from './null-rock.js';
import {isRock} from './null-selector.js';
import {decideMatch} from './sudden-death.js';
import { positionHeld } from './grabs.js';
import {Match,fighter,clamp,HZ} from './match.js';
import {applyBuffs,takeItem,tickBuffs,tickCrows,commonItems} from './powerups.js';
import {renewMutator,tickItems} from './supplies.js';
import {JavaRandom} from './java-random.js';
import {tryRebirth} from './health.js';
import {effects} from './moves.js';
import {openingSlots} from './formation.js';
import {bout,mutators,entrantName,teamName,seriesScore} from './battles.js';

const holding=b=>['hold','carry'].includes(b?.move?.type);
const heavy=b=>['rush','slide','fall','flop','sovereign','throw','dodge'].includes(b.move?.type);
const special={city:'Neon',skycliffs:'Thermal','vibrant-jungle':'Vine'};

// Local fighters share the web movement, attack and projectile systems.
// Match rules and between-bout state never alter the campaign profiles.
export class VersusMatch extends Match{
  constructor(run,legacyOpening=false,legacyItems=legacyOpening){
    const plan=bout(run,legacyOpening);
    super('local',plan.seed,plan.slots.map(s=>s.key),plan.stage,legacyOpening?'legacy':undefined);
    this.legacyOpening=legacyOpening;
    this.legacyItems=legacyItems;
    if(!legacyItems)this.simRandom=new JavaRandom(plan.seed);
    this.run=run;this.boutIndex=plan.index;this.slots=plan.slots;this.rules=run.rules;
    this.teamMode=run.teams;
    const r=this.rules,a=this.arena;
    this.mutator=r.mutators?mutators[this.randomIndex(mutators.length)]:'';
    if(this.mutator)this.addToKillFeed('MUTATOR ACTIVE: '+this.mutator);
    this.time=r.seconds*HZ;
    this.forts=this.slots.map(()=>null);
    this.feats=this.slots.map(()=>({totals:{},saved:{},eliminated:new Set()}));
    this.stats=this.slots.map(()=>({damage:0,kos:0,falls:0}));
    this.items=[];this.crows=[];
    if(legacyItems&&!r.items)a.nectar=[];
    a.stage.configure(this);
    if(legacyOpening)this.legacyStarts();
    else a.starts=openingSlots(a,this.slots.map((slot,i)=>run.teams?slot.team:i));
    this.birds=this.keys.map((key,i)=>this.spawn(i,r.stocks));
    if(plan.carry){
      const {team,stocks,percent}=plan.carry;
      Object.assign(this.birds[team],{stocks,percent});
    }
    this.names=plan.ids.map(id=>entrantName(run,id));
    this.caption=run.mode!=='battle'?plan.title:r.wins>1?seriesScore(run,plan):r.name;
  }
  legacyStarts(){
    const {arena:a,run,slots}=this;
    const order=slots.map((_,i)=>i);
    if(run.teams)order.sort((i,j)=>slots[i].team-slots[j].team);
    const starts=[...a.starts];
    for(const [pos,id] of order.entries()){
      // Spread a 3rd and 4th bird over supported parts of the same decks.
      const right=run.teams?slots[id].team:pos%2;
      const base=starts[right],p=base.floor;
      const rank=order.slice(0,pos).filter((k,i)=>(run.teams?slots[k].team:i%2)===right).length;
      const offset=rank*(right?110:-110);
      let x=clamp(base.x+offset,p.left+15,p.right-15);
      if(rank&&Math.abs(x-base.x)<80)x=clamp(base.x-offset,p.left+10,p.right-10);
      a.starts[id]={...base,x};
    }
  }
  spawn(i,stocks){
    const b=fighter(i,this.keys[i],this.arena),s=this.slots[i];
    b.side=this.teamMode?s.team:i;
    if(this.legacyOpening)b.facing=b.x>this.arena.center?-1:1;
    b.stocks=stocks;b.noUlt=!this.rules.ultimates;
    b.hp=this.rules.hp;b.stamina=!!b.hp;b.cpu=s.cpu;
    b.skinKey=s.skin||null;
    if(isRock(b.key,b.skinKey))awaken(b);
    b.tag=s.cpu?'C'+(i+1):'P'+(i+1);b.buffs={};
    if(!this.legacyItems)renewMutator(this,b.buffs);
    applyBuffs(this,b);
    return b;
  }
  get humanWin(){
    if(this.online)return this.winner!==null&&this.birds[this.localSlot].side===this.birds[this.winner].side;
    return this.winner!==null&&this.birds.some(b=>!b.cpu&&b.side===this.birds[this.winner].side);
  }
  get winnerName(){
    return this.teamMode?teamName(this.birds[this.winner].side):this.names[this.winner];
  }
  record(b,id,amount=1){
    if(b.cpu||this.online&&b.id!==this.localSlot)return;
    const totals=this.feats[b.id].totals;
    totals[id]=(totals[id]||0)+amount;
  }
  canHit(b,o){return b!==o&&(o.side!==b.side||this.rules.friendlyFire);}
  target(b,point=b,enemyOnly=false){
    const locked=this.birds[b.lock];
    if(point===b&&locked&&!locked.respawn&&((b.held&&holding(locked))||(locked.held&&holding(b))))return locked;
    let best=null,cost=Infinity;
    for(const o of this.birds){
      if(!this.canHit(b,o)||enemyOnly&&o.side===b.side)continue;
      const dx=o.x-point.x;
      const score=Math.hypot(dx,o.y-point.y)+(o.respawn?1e5:0)+(point===b&&dx*b.facing<-20?44:0);
      if(score<cost){best=o;cost=score;}
    }
    return best;
  }
  cpu(b){return super.cpu(b,this.target(b,b,true));}
  take(b,kind){takeItem(this,b,kind);}
  tickExtras(){
    if(!this.legacyItems)return tickItems(this,this.simTick);
    // Replays through revision 10 used moving, expiring items before input.
    const a=this.arena;
    tickBuffs(this);
    if(this.rules.items&&!this.overtime&&a.key!=='variant-crown-duel'&&this.simTick%(this.rules.interval*HZ)===0&&this.random()<.8){
      const list=a.floors.filter(p=>p.right-p.left>=140&&Math.abs((p.left+p.right)/2-a.center)<1650&&Math.abs(p.y)<980);
      const floor=list[Math.floor(this.random()*list.length)]||a.starts[0].floor;
      const kind=special[a.data.base];
      const item=kind&&this.random()<(kind==='Thermal'?.35:.4)?kind:commonItems[Math.floor(this.random()*commonItems.length)];
      this.items.push({kind:item,floor,life:HZ*21,u:.2+this.random()*.6});
    }
    this.items=this.items.filter(item=>{
      const f=item.floor;
      item.x=f.left+(f.right-f.left)*item.u;item.y=f.y-58;
      const owner=this.birds.find(b=>!b.respawn&&(!b.nest||this.legacyStocks)&&!b.held&&Math.hypot(b.x-item.x,b.y-42-item.y)<70);
      if(owner)this.take(owner,item.kind);
      return !owner&&--item.life>0;
    });
    tickCrows(this);
  }
  hit(b,o,damage,force,angle,type,source){
    if(!this.canHit(b,o))return;
    super.hit(b,o,damage*this.rules.damage/100,force*this.rules.launch/100,angle,type,source);
  }
  ko(b){
    if(tryRebirth(this,b))return;
    const attacker=b.lastHit&&this.birds[b.lastHit.id];
    if(attacker&&attacker.side!==b.side&&this.ticks-b.lastHit.tick<=480)this.stats[attacker.id].kos++;
    this.stats[b.id].falls++;
    super.ko(b);
  }
  respawn(b){
    const next=this.spawn(b.id,b.stocks);
    if(b.reborn){
      next.baseProfile=b.baseProfile;next.baseSize=b.baseSize;
      applyBuffs(this,next);
    }
    Object.assign(b,next,{ult:b.ult,lastHit:null,lock:null});
    if(b.nullRock&&!this.slots[b.id].name)this.names[b.id]=entrantName(this.run,bout(this.run).ids[b.id]);
  }
  control(b,mask){
    if(!b.stocks)return;
    if(b.respawn){
      if(!--b.respawn){
        this.respawn(b);
        b.y-=590;b.floor=null;b.invuln=120;
        this.emit('spawn',b);
      }
      return;
    }
    if(b.cpu&&!b.nest)mask=this.cpu(b);
    this.input(b,this.target(b),mask);
  }
  step(...masks){
    this.events.length=0;this.sounds.clear();
    if(this.winner!==null)return;
    if(this.freeze>0){this.freeze--;return;}
    this.ticks++;if(!this.overtime)this.time--;
    this.arena.tick(this);
    if(this.legacyItems)this.tickExtras();
    else tickBuffs(this);
    effects(this);
    for(const b of this.birds)this.control(b,masks[b.id]||0);
    const active=this.birds.filter(b=>!b.respawn);
    for(const b of active)if(!b.held)this.motion(b);
    if(!this.legacyItems)this.tickExtras();
    for(const b of active){
      if(b.held){
        const captor=this.birds[b.lock];
        if(!holding(captor)){b.held=0;continue;}
        positionHeld(captor,b);
      }
      for(const o of active)if(o.id>b.id&&!o.held&&!b.held&&b.floor&&b.floor===o.floor&&!heavy(b)&&!heavy(o)){
        const gap=b.nullRock||o.nullRock?40*(b.size+o.size)-17:63;
        const push=Math.max(0,gap-Math.abs(b.x-o.x))*.5*(Math.sign(b.x-o.x)||-1);
        b.x+=push;o.x-=push;
      }
    }
    const strikes=[];
    for(const b of active)if(b.move&&!holding(b)&&!b.held){
      const closest=this.target(b);
      for(const o of [closest,...active.filter(o=>o!==closest&&this.canHit(b,o))]){
        this.strike(b,o,strikes);
        if(holding(b)){b.lock=o.id;o.lock=b.id;break;}
        if(!b.move||b.move.hit)break;
      }
    }
    for(const hit of strikes)this.hit(...hit);
    this.projectiles();
    for(const b of active)if(this.arena.outside(b)||b.hp&&b.percent>=b.hp)this.ko(b);
    const left=this.birds.filter(b=>b.stocks);
    if(new Set(left.map(b=>b.side)).size<=1||(!this.overtime&&this.time<=0))this.finish();
  }
  finish(){
    decideMatch(this,(i,stocks)=>this.spawn(i,stocks));
  }
}
