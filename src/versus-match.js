import { positionHeld } from './grabs.js';
import {Match,fighter,clamp,HZ} from './match.js';
import {applyBuffs,takeItem,tickBuffs,tickCrows,useVine} from './powerups.js';
import {effects} from './moves.js';
import {bout,mutators,entrantName,teamName,seriesScore} from './battles.js';

const holding=b=>['hold','carry'].includes(b?.move?.type);
const heavy=b=>['rush','slide','fall','flop','sovereign','throw','dodge'].includes(b.move?.type);
const common=['Health','Speed','Rage','Shrink','Overcharge','Titan'];
const special={city:'Neon',skycliffs:'Thermal','vibrant-jungle':'Vine'};

// Local fighters share the web movement, attack and projectile systems.
// Match rules and between-bout state never alter the campaign profiles.
export class VersusMatch extends Match{
  constructor(run){
    const plan=bout(run);
    super('local',plan.seed,plan.slots.map(s=>s.key),plan.stage);
    this.run=run;this.boutIndex=plan.index;this.slots=plan.slots;this.rules=run.rules;
    this.teamMode=run.teams;
    const r=this.rules,a=this.arena;
    this.mutator=r.mutators?mutators[Math.floor(this.random()*mutators.length)]:'';
    this.time=r.seconds*HZ;
    this.forts=this.slots.map(()=>null);
    this.feats=this.slots.map(()=>({totals:{},saved:{},eliminated:new Set()}));
    this.stats=this.slots.map(()=>({damage:0,kos:0,falls:0}));
    this.items=[];this.crows=[];
    // Replace the introductory web pickups with the selected drop schedule.
    a.boost=null;
    if(!r.items)a.nectar=[];
    if(!r.hazards){
      for(const k of ['fields','levers','gates','vents','plates','banks','magnets'])a[k]=[];
      a.ice=false;
    }
    const order=plan.slots.map((_,i)=>i);
    if(run.teams)order.sort((i,j)=>plan.slots[i].team-plan.slots[j].team);
    const starts=[...a.starts];
    for(const [pos,id] of order.entries()){
      // Spread a 3rd and 4th bird over supported parts of the same decks.
      const right=run.teams?plan.slots[id].team:pos%2;
      const base=starts[right],p=base.floor;
      const rank=order.slice(0,pos).filter((k,i)=>(run.teams?plan.slots[k].team:i%2)===right).length;
      const offset=rank*(right?110:-110);
      let x=clamp(base.x+offset,p.left+15,p.right-15);
      if(rank&&Math.abs(x-base.x)<80)x=clamp(base.x-offset,p.left+10,p.right-10);
      a.starts[id]={...base,x};
    }
    this.birds=this.keys.map((key,i)=>this.spawn(i,r.stocks));
    if(plan.carry){
      const {team,stocks,percent}=plan.carry;
      Object.assign(this.birds[team],{stocks,percent});
    }
    this.names=plan.ids.map(id=>entrantName(run,id));
    this.caption=run.mode!=='battle'?plan.title:r.wins>1?seriesScore(run,plan):r.name;
  }
  spawn(i,stocks){
    const b=fighter(i,this.keys[i],this.arena),s=this.slots[i];
    b.side=this.teamMode?s.team:i;b.facing=b.x>this.arena.center?-1:1;
    b.stocks=stocks;b.noUlt=!this.rules.ultimates;
    b.hp=this.rules.hp;b.stamina=!!b.hp;b.cpu=s.cpu;
    b.tag=s.cpu?'C'+(i+1):'P'+(i+1);b.buffs={};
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
  cpu(b){
    const before=b.nextAI;
    const mask=super.cpu(b,this.target(b,b,true));
    if(b.nextAI!==before&&b.nextAI>this.ticks+2)b.nextAI=this.ticks+Math.round((b.nextAI-this.ticks)*(1+(5-b.cpu)*.09));
    return mask;
  }
  take(b,kind){takeItem(this,b,kind);}
  tickExtras(){
    const a=this.arena;
    tickBuffs(this);
    if(this.rules.items&&!this.overtime&&a.key!=='variant-crown-duel'&&this.ticks%(this.rules.interval*HZ)===0&&this.random()<.8){
      const list=a.floors.filter(p=>p.right-p.left>=140&&Math.abs((p.left+p.right)/2-a.center)<1650&&Math.abs(p.y)<980);
      const floor=list[Math.floor(this.random()*list.length)]||a.starts[0].floor;
      const kind=special[a.data.base];
      const item=kind&&this.random()<(kind==='Thermal'?.35:.4)?kind:common[Math.floor(this.random()*common.length)];
      this.items.push({kind:item,floor,life:HZ*21,u:.2+this.random()*.6});
    }
    this.items=this.items.filter(item=>{
      const f=item.floor;
      item.x=f.left+(f.right-f.left)*item.u;item.y=f.y-58;
      const owner=this.birds.find(b=>!b.respawn&&!b.held&&Math.hypot(b.x-item.x,b.y-42-item.y)<70);
      if(owner)this.take(owner,item.kind);
      return !owner&&--item.life>0;
    });
    tickCrows(this);
  }
  hit(b,o,damage,force,angle,type,source){
    if(!this.canHit(b,o))return;
    const before=o.percent;
    super.hit(b,o,damage*this.rules.damage/100,force*this.rules.launch/100,angle,type,source);
    this.stats[b.id].damage+=Math.max(0,Math.round(o.percent-before));
  }
  ko(b){
    const attacker=b.lastHit&&this.birds[b.lastHit.id];
    if(attacker&&attacker.side!==b.side&&this.ticks-b.lastHit.tick<=480)this.stats[attacker.id].kos++;
    this.stats[b.id].falls++;
    super.ko(b);
  }
  control(b,mask){
    if(!b.stocks)return;
    if(b.respawn){
      if(!--b.respawn){
        const next=this.spawn(b.id,b.stocks);
        Object.assign(b,next,{ult:b.ult,y:next.y-590,floor:null,invuln:120,lastHit:null,lock:null});
        this.emit('spawn',b);
      }
      return;
    }
    if(b.cpu)mask=this.cpu(b);
    useVine(this,b,mask);
    this.input(b,this.target(b),mask);
  }
  step(...masks){
    this.events.length=0;
    if(this.winner!==null)return;
    if(this.freeze>0){this.freeze--;return;}
    this.ticks++;this.time--;
    this.arena.tick(this);this.tickExtras();effects(this);
    for(const b of this.birds)this.control(b,masks[b.id]||0);
    const active=this.birds.filter(b=>!b.respawn);
    for(const b of active)if(!b.held)this.motion(b);
    for(const b of active){
      if(b.held){
        const captor=this.birds[b.lock];
        if(!holding(captor)){b.held=0;continue;}
        positionHeld(captor,b);
      }
      for(const o of active)if(o.id>b.id&&!o.held&&!b.held&&b.floor&&b.floor===o.floor&&!heavy(b)&&!heavy(o)){
        const push=Math.max(0,63-Math.abs(b.x-o.x))*.5*(Math.sign(b.x-o.x)||-1);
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
    for(const f of this.forts)if(f&&(--f.life<=0||f.hp<=0))this.breakFort(f.id);
    const contenders=this.birds.filter(b=>b.stocks);
    for(const b of active)if(this.arena.outside(b)||b.hp&&b.percent>=b.hp)this.ko(b);
    const left=contenders.filter(b=>b.stocks);
    if(new Set(left.map(b=>b.side)).size<=1||this.time<=0)this.finish(left.length?left:contenders);
  }
  finish(left){
    const groups=new Map();
    for(const b of left){
      const team=groups.get(b.side)||{birds:[],score:[0,0,0,0]};
      const p=this.stats[b.id];
      team.birds.push(b);
      team.score[0]+=b.stocks;team.score[1]+=(b.hp||0)-b.percent;team.score[2]+=p.damage;team.score[3]-=p.falls;
      groups.set(b.side,team);
    }
    let leaders=[...groups.values()];
    if(left.some(b=>b.stocks))for(let i=0;i<4&&leaders.length>1;i++){
      const high=Math.max(...leaders.map(t=>t.score[i]));
      leaders=leaders.filter(t=>t.score[i]===high);
    }
    if(leaders.length===1){
      const winner=leaders[0].birds.sort((a,b)=>b.stocks-a.stocks||a.percent-b.percent)[0];
      this.winner=winner.id;this.emit('win',winner);return;
    }
    this.overtime=true;this.time=30*HZ;
    this.shots=[];this.objects=[];this.forts.fill(null);this.items=[];this.crows=[];
    for(const b of this.birds){
      const alive=leaders.some(t=>t.birds.includes(b));
      const next=this.spawn(b.id,alive?1:0);
      this.birds[b.id]=Object.assign(next,{percent:next.hp?next.hp-1:150,respawn:alive?0:72});
    }
    this.emit('call',this.birds[0],'SUDDEN DEATH',0,-300);
  }
}
