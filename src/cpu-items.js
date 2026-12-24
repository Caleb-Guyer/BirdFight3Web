import {UP,SPECIAL,clamp} from './match.js';
import {bodyScale} from './hitboxes.js';
import {lift} from './movement.js';
import {budget,steer} from './navigation.js';
import {durability,preferred,threat} from './cpu-kits.js';
import {currentActor} from './specials/world.js';

const values={Rage:96,Neon:95,Speed:82,Thermal:74,Shrink:66,Vine:88,Overcharge:102,Titan:92,Broadside:90};
// Bird.getScore uses health, not the damage-based durability estimate that
// drives retreats in Smash. AI coordinates here are the body's upper left.
const hp=b=>b.hp?Math.max(0,b.hp-b.percent):b.bossHealth||100;
function origin(b){
  const r=40*bodyScale(b);
  return {x:b.x-r,y:b.y-2*r,r};
}
const distance=(a,p)=>Math.hypot(p.x-a.x-40,p.y-a.y-40);

export function pickupGoal(g,b,o){
  const a=g.arena,me=origin(b),enemy=o&&origin(o),health=hp(b);
  const range=enemy?Math.hypot(enemy.x-me.x,enemy.y-me.y):Infinity;
  const main=a.island&&a.mainland(b.x),risk=main&&budget(b,main);
  let best,high=-Infinity;
  for(const p of g.items){
    const dx=Math.abs(p.x-me.x-40),dy=p.y-me.y-40,d=Math.hypot(dx,dy);
    const immediate=dx<110&&Math.abs(dy)<220||dx<105&&dy>90&&dy<360;
    const rival=enemy?distance(enemy,p):0;
    let convenient=d<=(health<25?650:480)&&Math.abs(dy)<=(lift(b)>0||!b.floor?520:320);
    convenient&&=enemy?d+rival<=range*1.25||d<260&&dx<Math.abs(enemy.x-me.x)+140:
      dx<260&&Math.abs(dy)<260;
    if(!convenient&&!immediate)continue;

    // A pickup directly below a platform calls for walking off its nearer edge.
    let goal=p.x;
    if(dy>90&&dx<120){
      const floor=a.floors.find(f=>b.x>=f.left&&b.x<=f.right&&Math.abs(b.y-f.y)<=10);
      if(floor){
        const l=clamp(floor.left-25-me.r,-2880,2880),r=clamp(floor.right+25-me.r,-2880,2880);
        goal=Math.abs(l-p.x)<=Math.abs(r-p.x)?l:r;
      }
    }
    if(main){
      const left=Math.max(a.bounds[0]+20,main.left-me.r-risk.x);
      const right=Math.min(a.bounds[1]-2*me.r-20,main.right-me.r+risk.x);
      const safe=clamp(goal,left,right);
      convenient&&=Math.abs(safe-goal)<=Math.max(24,risk.x*.55)&&p.y<=main.y+risk.depth*.9;
      goal=safe;
    }
    if(!convenient&&!immediate)continue;
    let score=(p.kind==='Health'?(100-health)*26+140:values[p.kind])/(1+d/320);
    if(enemy&&rival<d*.75)score*=.6;
    if(score>high){high=score;best={item:p,goal,immediate,convenient,range};}
  }
  return best;
}

// Called after recovery and other forced inputs. A committed pickup replaces
// ordinary strafing, hesitation and attacks, until a rival closes the gap.
export function pickupInput(g,b,o){
  const s=b.brain,pick=pickupGoal(g,b,o);
  if(!pick)return;
  const {item,goal,immediate,convenient,range}=pick,ideal=o?preferred(g,b,o):0;
  const low=durability(b),health=hp(b);
  const retreat=o&&!s.retreatWait&&!s.commit&&(low<20||low<28&&durability(o)>low+32)&&
    range<Math.max(220,threat(g,o)*.8)&&!g.items.some(p=>p.kind==='Health');
  const priority=item.kind==='Health'&&health<72||!o||!(hp(o)<35&&health>30)&&range>ideal*2.1;
  if(immediate||convenient&&priority&&!s.commit)s.powerCommit=Math.max(s.powerCommit||0,immediate?44:30);
  if(!s.powerCommit||retreat)return;
  if(!convenient||range<ideal*.85){s.powerCommit=0;return;}

  s.pause=s.retreat=s.idle=0;
  const me=origin(b),dx=item.x-me.x-40,dy=me.y+40-item.y;
  b.facing=dx>0?1:-1;
  let dir=Math.abs(goal-me.x)>35?steer(goal-me.x):0;
  if(g.arena.island&&dir){
    const p=g.arena.mainland(b.x),r=budget(b,p);
    const x=b.x+Math.sign(goal-me.x)*Math.max(18,b.profile.speed*4);
    if(x<p.left-r.x||x>p.right+r.x)dir=0;
  }
  if(b.floor&&b.key==='penguin'&&b.canRise&&!currentActor(g,b)?.specialCooldown&&
      Math.abs(item.x-b.x)<180&&item.y<b.y-me.r-150&&item.y>b.y-me.r-540&&item.y<me.y-180)
    return dir|UP|SPECIAL;
  if(b.floor&&!s.hop&&Math.abs(dx)<140&&dy>160&&dy<320){
    s.hop=14;return dir|UP;
  }
  return dir;
}
