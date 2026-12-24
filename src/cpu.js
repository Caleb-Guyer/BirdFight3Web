// Fixed-step decisions. Store observations and commitments on the fighter so
// lockstep peers and replays only need the match seed and human inputs.
import {LEFT,RIGHT,UP,DOWN,ATTACK,GRAB,SPECIAL,TAUNT,AIM_UP,AIM_DOWN,clamp} from './match.js';
import {bodyScale} from './hitboxes.js';
import {lift} from './movement.js';
import {pickupInput} from './cpu-items.js';
import {navigate,steer,fly,budget} from './navigation.js';
import {kits,active,ready,setup,threat,preferred,durability,chooseSpecial,specialInterval} from './cpu-kits.js';

const abs=Math.abs,rand=(g,n)=>g.randomIndex(n);
export const presets={easy:3,normal:5,hard:7};
export const difficulties=[26,23,20,16,13,10,7,5,3].map((reaction,i)=>{
  const raw=i/8,skill=raw**2.1;
  return {level:i+1,reaction,offense:[18,16,14,12,10,8,7,5,4][i],raw,skill,error:Math.min(1,1.05-skill)};
});
const timers=['lock','perceive','attack','special','commit','block','evade','hop','pause','retreat',
  'retreatWait','strafe','pursue','returning','pursuit','taunt','powerCommit'];
function target(g,b,other){
  if(g.birds.length===2||b.held||b.move?.type==='hold'||b.move?.type==='carry')return other;
  const s=b.brain,k=kits[b.key],hp=durability(b);
  let best=other,high=-Infinity,last,prev;
  for(const o of g.birds){
    if(o.side===b.side||!o.stocks||o.respawn)continue;
    const d=Math.hypot(o.x-b.x,o.y-b.y),enemy=kits[o.key];
    let v=3000/(1+d)+(100-durability(o))*1.8+(!o.brain?.special?40:0)+(o.id===0?15:0)
      +(o.move&&d<260?12:0)+(ready(o)?32:0)+(setup(g,o)?22+k.pressure*18:0)
      +(active(o)?d<enemy.threat?26:10:0)-(hp<36&&d<threat(g,o)?38:0)
      +(enemy.recovery<.55&&o.y>b.y+85&&k.pressure>.55?18:0)
      -(enemy.zoning>.60&&d>k.burst*.85&&k.pressure<.55?14:0)
      +Math.max(0,55-durability(o))*.42-abs(o.y-b.y)*(lift(b)>0?.025:.055);
    if(!o.floor&&!g.arena.surface(o.x,o.y))v-=k.recovery<.55?95:30;
    if(o.id===s.target){
      v+=18+Math.min(22,s.lock*.45);
      last=o;prev=v;
    }
    if(v>high){high=v;best=o;}
  }
  return last&&prev>=high-(s.lock?18:8)?last:best;
}
function perceive(g,b,o,q){
  const s=b.brain,changed=s.target!==o.id;
  if(changed){
    s.target=o.id;s.lock=42+rand(g,28);s.warn=-1;
    s.attack=Math.max(s.attack||0,q.reaction);
    s.commit=s.pursuit=0;
  }else s.lock=Math.max(12,s.lock);
  if(!s.perceive||changed){
    const noise=5+30*q.error,track=.38+.60*q.raw;
    s.x=o.x+(g.random()-.5)*noise;s.y=o.y+(g.random()-.5)*noise;
    s.vx=o.vx*track;s.vy=o.vy*track;
    s.perceive=q.reaction+rand(g,4);
  }
}
// Directional influence is sampled on impact. Tech inputs still have to
// arrive through the ordinary input path before the next surface contact.
export function influenceMask(g,b,level){
  const p=g.arena.mainland(b.x),dx=(p.left+p.right)/2-b.x,dy=p.y-b.y+40*bodyScale(b);
  if(level<=2)return 0;
  const speed=Math.hypot(b.vx,b.vy);
  if(level<5||!speed)return steer(dx);
  const sign=Math.sign(b.vx*dy-b.vy*dx)||1;
  const x=-b.vy*sign/speed,y=b.vx*sign/speed,t=level>=7?.18:.52;
  return (abs(x)>t?steer(x):0)|(abs(y)>t?y<0?AIM_UP:AIM_DOWN:0);
}
function survival(g,b,level){
  const a=g.arena,p=a.mainland(b.x),home=steer((p.left+p.right)/2-b.x);
  if(level>=5&&!b.floor){
    const n=level>=8?6:level>=6?4:3;
    let {x,y,vx,vy}=b;
    for(let i=0;i<n;i++){
      const prev=y;
      x+=vx;y+=vy;vy+=.75;vx*=.98;
      const wall=a.banks.some(w=>w.hp>0&&abs(w.x-x)<w.w/2+40&&y>w.y-w.h);
      if(vy>=7&&a.surface(x,prev)?.y<=y||abs(vx)>6.5&&wall||
         vy< -6.5&&y+a.origin-80*bodyScale(b)<=a.ceiling)
        return home|(!b.tech&&!(b.last&DOWN)?DOWN:0);
    }
  }
  return influenceMask(g,b,level);
}
function danger(g,b,o,q,dx,dy){
  const s=b.brain,p=kits[o.key],x=abs(dx),y=abs(dy);
  if(s.evade||b.jump||b.move||b.lag)return;
  const incoming=active(o)&&x<threat(g,o)*.82&&y<Math.max(120,p.vertical*.34)||
    ready(o)&&p.burst>340&&x<p.burst*.7&&y<190||
    ['fall','dive','flop'].includes(o.move?.type)&&x<({turkey:340,eagle:430,falcon:370}[o.key]||0)||
    o.ice&&abs(o.vx)>14&&x<380||o.key==='titmouse'&&active(o)&&x<420;
  if(!incoming){s.warn=-1;return;}
  if(s.warn<0)s.warn=q.reaction+rand(g,4);
  if(s.warn-->0)return;
  s.evade=16+rand(g,10);
  if(g.random()>=.18+.62*q.raw)return;
  if(b.floor&&g.random()<.42){s.block=7+rand(g,7);return DOWN;}
  if(b.floor&&!s.hop){s.hop=16;return steer(-dx)|UP;}
  if(!b.floor&&b.airDodge&&!b.dodgeWait)return steer(-dx)|DOWN;
}
function occupied(g,b,o,q,d,toward){
  const m=b.move;
  if(m.type==='hold'){
    if(m.lock>1)return 0;
    if(o.held>16&&o.percent<80&&o.held%Math.max(8,16-q.level)===0&&q.skill>=.18)return ATTACK;
    if(o.percent<32)return (b.id+Math.round(o.percent))%2?UP:DOWN;
    return b.x>=0?RIGHT:LEFT;
  }
  if(m.type==='aim')return m.t<28?SPECIAL:0;
  if(m.type==='carry')return toward|UP;
  if(b.key==='grinchhawk'&&m.way==='side'&&!m.ultimate&&m.t>6&&
     (d<145||b.vx*(o.x-b.x)<0||!g.arena.surface(b.x+b.vx*5,b.y)))return UP|toward;
  if(m.type==='charge'||m.type==='focus'){
    if(m.way==='side'&&(b.key==='eagle'||b.key==='falcon'))return toward|(m.t<clamp(d/14,5,30)?SPECIAL:0);
    if(m.way==='down'&&b.key==='titmouse')return b.anchor?SPECIAL|AIM_DOWN:0;
    if(b.key==='goose')return d>225&&!active(o)?SPECIAL:0;
    return m.t<(b.key==='mockingbird'?38:clamp(d/14,5,30))?SPECIAL:0;
  }
  if(m.type==='windup')return 0;
}
function legacyPickup(g,b,o,d,ideal){
  let best,score=Infinity;
  const hp=durability(b);
  for(const item of g.items){
    const heal=item.kind==='Health',dx=abs(item.x-b.x),dy=item.y-b.y+40*bodyScale(b);
    const dist=Math.hypot(dx,dy);
    if(dist>(hp<25?650:480)||abs(dy)>(lift(b)>0||!b.floor?520:320))continue;
    if(g.arena.island){
      const p=g.arena.mainland(b.x),risk=budget(b,p);
      if(Math.max(p.left-item.x,item.x-p.right)>Math.max(24,risk.x*.55)||item.y>p.y+risk.depth*.9)continue;
    }
    const onRoute=dist+Math.hypot(item.x-o.x,item.y-o.y+40*bodyScale(o))<=d*1.25;
    if(!onRoute&&!(dist<260&&dx<abs(o.x-b.x)+140))continue;
    const immediate=dx<110&&abs(dy)<220||dx<105&&dy>90&&dy<360;
    if(!immediate&&!(heal&&hp<72)&&(durability(o)<35&&hp>30||d<=ideal*2.1))continue;
    const cost=dist*(heal&&hp<35?.30:1);
    if(cost<score){best=item;score=cost;}
  }
  return best;
}
function movement(g,b,o,q,ideal,d,dx,dy){
  const s=b.brain,p=kits[b.key],hp=durability(b),item=g.legacyItems&&legacyPickup(g,b,o,d,ideal);
  const lead=clamp(d/120,2,10)*(.86+p.pressure*.28+p.air*.16)*(q.level<=2?.55:1);
  const x=s.x+s.vx*lead;
  if(!s.retreatWait&&(hp<20||hp<28&&durability(o)-hp>32)&&(g.legacyItems||!g.items?.some(p=>p.kind==='Health'))){
    s.retreat=90+rand(g,45);s.retreatWait=s.retreat+150;
  }
  if(!s.pursue&&d<270&&g.random()<.02*(.35+.65*q.skill))s.pursue=18+rand(g,30);
  if(!s.pause&&d>160&&b.floor&&g.random()<.008+.02*q.error)s.pause=6+rand(g,10+Math.floor(q.error*10));
  let goal;
  if(item)goal=item.x;
  else if(s.retreat)goal=b.x-Math.sign(dx)*190;
  else if(s.pursue||d>ideal*1.25)goal=x;
  else if(d<ideal*.65)goal=x+(s.commit?(g.random()<.5?-65:65):-Math.sign(dx)*95);
  else{
    const offset=s.commit?Math.max(62,.55*ideal):Math.max(86,.72*ideal);
    if(!s.strafe){
      if(abs(x+s.dir*offset-b.x)<55){s.dir=-s.dir;s.strafe=26+rand(g,24);}
      else s.strafe=18+rand(g,18);
    }
    goal=x+s.dir*offset;
  }
  if(g.arena.island&&!s.pursuit){
    const p=g.arena.mainland(b.x);
    if(b.floor===p||!b.floor&&g.arena.surface(b.x,b.y)===p){
      const inset=clamp(budget(b,p).x*.22,18,85);
      goal=clamp(goal,p.left+inset,p.right-inset);
    }
  }
  let dir=abs(goal-b.x)>35?steer(goal-b.x):0;
  if(s.pause||q.level<=2&&g.random()<(q.level===1?.45:.25))dir=0;
  s.idle=!dir&&d>130?s.idle+1:0;
  if(s.idle>24)dir=steer(dx);
  if(b.floor&&g.arena.island&&dir){
    const sign=dir===LEFT?-1:1;
    if(!g.arena.surface(b.x+sign*Math.max(65,abs(b.vx)*6),b.y))dir=steer(-sign);
  }
  if(b.jump)return dir|UP;
  if(!b.floor)return dir|(fly(g,b,dy)?UP:dy>140&&abs(dx)<120?AIM_DOWN:0);
  if(!s.hop&&!(b.last&UP)&&(dy< -120&&abs(dx)<p.vertical||dy< -200&&abs(dx)<Math.max(220,p.vertical*.48)||
      item&&item.y<b.y-120&&abs(item.x-b.x)<180)&&g.random()<.35+.65*q.skill){
    s.hop=14;return dir|UP;
  }
  return dir;
}
function offense(g,b,o,q,d,dx,dy,ideal){
  const s=b.brain,k=kits[b.key],toward=steer(dx);
  s.attack=q.offense+rand(g,4);
  if(b.floor&&o.floor&&!b.cooldown.grab&&abs(dx)<96+40*bodyScale(o)&&abs(dy)<44&&
    (o.guarding&&q.level>=3||q.level>=6&&q.skill>=.35&&g.random()<.22+q.skill*.18))return toward|GRAB;
  const normal=(s.commit?.88:.72)*(.38+.52*q.skill)*(.86+.22*k.pressure)*
    (b.key==='pigeon'?1.25:1)*(q.level===1?.04:q.level===2?.35:1);
  if(!b.cooldown.attack&&d<clamp(ideal*(.82+k.pressure*.14),132,230)&&
     abs(dy+s.vy*2)<115&&g.random()<normal){
    b.facing=Math.sign(dx)||b.facing;
    return ATTACK|(dy< -65?AIM_UP:dy>65?AIM_DOWN:abs(dx)>68?toward:0);
  }
  if(!s.special&&!(b.last&SPECIAL)){
    let chance=clamp((.25+.75*q.skill)*(.88+.08*k.pressure+.08*k.zoning+.10*k.setup)+
      (active(o)&&k.counter>.30?k.counter*.12:0),.04,.98);
    if(b.nullRock)chance=Math.max(.10+.48*q.skill,ready(b)?.72:0);
    else if(ready(b))chance=Math.max(chance,.94);
    if(g.random()<chance){
      const way=chooseSpecial(g,b,o);
      // Check the landing area of an outward rush. Projectile and stationary
      // specials can still be used from the lip without leaving the platform.
      const rush=way==='side'&&!b.nullRock&&!['phoenix','rooster','mockingbird','penguin'].includes(b.key);
      if(rush&&g.arena.island&&!s.pursuit){
        const dir=Math.sign(o.x-b.x)||b.facing;
        const end=b.key==='raven'&&b.anchor?b.anchor.x:b.x+dir*k.burst;
        if(!g.arena.surface(end,b.y)&&(!b.canRise||b.y>g.arena.mainland(b.x).y-95))return;
      }
      if(way){
        b.facing=Math.sign(o.x-b.x)||b.facing;
        s.special=specialInterval(b.key);s.cycle=(s.cycle+1)%4;
        return SPECIAL|(way==='up'?UP:way==='down'?AIM_DOWN:way==='side'?steer(b.facing):0);
      }
    }
  }
  if(!s.taunt&&b.floor&&d>520&&durability(b)>durability(o)+35&&g.random()<.004){
    s.taunt=420;return TAUNT;
  }
}
export function cpuInput(g,b,other){
  if(b.respawn||!other)return 0;
  const level=b.cpu||presets[g.mode]||5,q=difficulties[level-1];
  const s=b.brain??={dir:b.facing,idle:0,cycle:0,percent:b.percent};
  for(const key of timers)if(s[key]>0)s[key]--;
  const o=target(g,b,other);
  const toward=steer(o.x-b.x),away=steer(b.x-o.x),distance=Math.hypot(o.x-b.x,o.y-b.y);
  s.hurt=s.percent<b.percent;s.percent=b.percent;
  if(s.hurt&&distance<300&&level>1)s.commit=42+rand(g,20);
  if(b.held)return [ATTACK,UP,SPECIAL,GRAB,DOWN,LEFT,RIGHT][(b.held+b.id)%7];
  if(b.downed){
    if(level<=2||b.downed>(level>=8?29:level>=5?24:14))return 0;
    return [distance<165?ATTACK:DOWN,UP,away,DOWN][(Math.floor(g.ticks/12)+3*b.id+level)%4];
  }
  if(b.ledge)return (b.ledgeSide>0?LEFT:RIGHT)|UP;
  if(b.stun||b.tumble&&b.vy>5&&!b.floor){
    s.block=0;return survival(g,b,level);
  }
  if(b.move){
    const mask=occupied(g,b,o,q,distance,toward);
    if(mask!==undefined)return mask;
  }
  const route=navigate(g,b,o,level);
  if(route.force!==undefined)return route.force;
  if(!g.legacyItems&&g.items?.length&&!b.move&&!b.lag&&!b.jump&&!s.block){
    const pickup=pickupInput(g,b,o.respawn?null:o);
    if(pickup!==undefined)return pickup;
  }
  if(b.move||b.lag||o.respawn)return route.mask??(b.floor?0:toward);
  if(b.jump)return (route.mask??toward)|UP;
  perceive(g,b,o,q);
  if(s.block&&b.floor)return DOWN;
  if(level===1&&g.random()<.22)return 0;
  const dx=s.x-b.x,dy=s.y-b.y,d=Math.hypot(dx,dy),ideal=preferred(g,b,o);
  if(!s.commit&&level>1&&d<240&&g.random()<.012*(.4+.6*q.skill))s.commit=36+rand(g,26);
  const evade=danger(g,b,o,q,dx,dy);
  if(evade!==undefined)return evade;
  if(!s.attack){
    const action=offense(g,b,o,q,d,dx,dy,ideal);
    if(action!==undefined)return action;
  }
  return route.mask??movement(g,b,o,q,ideal,d,dx,dy);
}
