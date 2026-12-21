// Desktop Bird.aiKitProfile and the per-fighter special decisions (26bbc03).
import {bodyScale} from './hitboxes.js';
function kit(preferred,threat,burst,vertical,pressure,zoning,setup,counter,recovery,air){
  return {preferred,threat,burst,vertical,pressure,zoning,setup,counter,recovery,air};
}
export const kits={
  pigeon:kit(172,195,270,230,0.72,0.16,0.18,0.18,0.58,0.48),
  eagle:kit(216,250,430,520,0.72,0.30,0.12,0.12,0.78,0.82),
  falcon:kit(202,235,390,470,0.82,0.20,0.10,0.10,0.74,0.78),
  phoenix:kit(206,255,390,500,0.78,0.52,0.28,0.26,0.80,0.78),
  hummingbird:kit(224,215,300,560,0.62,0.74,0.48,0.12,0.92,0.98),
  turkey:kit(154,210,320,300,0.78,0.18,0.58,0.60,0.50,0.38),
  rooster:kit(184,230,330,340,0.82,0.24,0.74,0.20,0.58,0.48),
  roadrunner:kit(198,260,440,300,0.94,0.10,0.36,0.08,0.54,0.32),
  penguin:kit(196,240,360,330,0.62,0.62,0.72,0.22,0.50,0.30),
  shoebill:kit(186,240,330,350,0.58,0.22,0.38,0.88,0.52,0.36),
  mockingbird:kit(212,210,290,380,0.50,0.42,0.82,0.24,0.60,0.46),
  razorbill:kit(190,245,380,390,0.80,0.36,0.30,0.82,0.62,0.54),
  grinchhawk:kit(178,235,360,320,0.76,0.24,0.52,0.28,0.50,0.36),
  vulture:kit(230,220,300,420,0.44,0.62,0.88,0.18,0.64,0.68),
  opiumbird:kit(212,225,330,420,0.54,0.74,0.76,0.18,0.66,0.62),
  titmouse:kit(224,220,360,460,0.60,0.66,0.78,0.24,0.76,0.80),
  bat:kit(214,245,360,520,0.74,0.44,0.34,0.20,0.84,0.94),
  pelican:kit(158,215,385,340,0.72,0.20,0.62,0.16,0.56,0.42),
  heisenbird:kit(216,235,340,430,0.56,0.78,0.82,0.18,0.68,0.64),
  raven:kit(218,250,390,460,0.66,0.72,0.86,0.34,0.74,0.70),
  goose:kit(164,245,360,320,0.84,0.18,0.62,0.62,0.52,0.36),
  kiwi:kit(176,226,340,360,0.82,0.08,0.16,0.18,0.72,0.42),
  pterodactyl:kit(220,250,360,460,0.72,0.36,0.30,0.22,0.84,0.90),
};
const abs=Math.abs;
export const durability=b=>Math.max(0,(b.hp||100)-b.percent);
export const ready=b=>b.ult>=100&&!b.noUlt;
export const active=b=>!!b.move&&!['dodge','taunt','cast','build','hold'].includes(b.move.type);
export const setup=(g,b)=>!!(b.anchor||g.forts[b.id]||b.followers||b.copy||b.cargo||
  b.momentum>55||b.resource>=60||g.objects.some(x=>x.id===b.id&&x.home));
export function preferred(g,b,o){
  const self=kits[b.key],enemy=kits[o.key];
  let d=self.preferred+self.zoning*42+self.setup*24-self.pressure*30+
    enemy.pressure*28+enemy.counter*18-enemy.zoning*24;
  if(enemy.setup>.60||setup(g,o))d-=22+self.pressure*18;
  if((!o.brain?.special||ready(o))&&enemy.burst>self.preferred)d+=18+enemy.pressure*18;
  if(durability(b)<36)d+=28+enemy.pressure*24;
  if(durability(o)<38&&durability(b)>32)d-=18+self.pressure*16;
  return Math.min(330,Math.max(118,d));
}
export function threat(g,b){
  const p=kits[b.key];
  return Math.min(620,(!b.brain?.special||ready(b)?Math.max(p.threat,p.burst):p.threat)+
    (active(b)?70:0)+(setup(g,b)?35:0));
}
export function specialInterval(key){
  if(key==='pigeon')return 16;
  return ['eagle','shoebill','mockingbird','razorbill','opiumbird','heisenbird','raven','goose'].includes(key)?20:26;
}
function lane(g,b,x){
  return !g.arena.island||g.arena.floors.some(p=>{
    const inset=Math.min(24*bodyScale(b),(p.right-p.left)*.18);
    return p.y>=b.y-12*bodyScale(b)&&x>=p.left+inset&&x<=p.right-inset;
  });
}
function pterodactyl(g,b,o,x,dy,dir){
  const solid=!g.arena.island&&g.arena.key!=='variant-rooftop-relay';
  function swoop(ult){
    if(b.floor?(abs(dy)>60||x>(ult?95:110)):
      dy<60||dy>350||x>250||abs(x-dy*(ult?11/20:9/16))>95)return false;
    const stop=o.x+dir*50;
    return solid||g.arena.floors.some(p=>p.y>=o.y-1&&stop>=p.left+40&&stop<=p.right-40);
  }
  if(ready(b)&&swoop(true))return 'neutral';
  if(!b.floor&&dy< -95&&x<135&&b.canRise)return 'up';
  if(!b.cooldown.down&&swoop(false))return 'down';
  const stop=b.x+dir*245;
  if(x>170&&x<285&&abs(dy)<65&&!b.cooldown.side&&(solid||
     g.arena.floors.some(p=>p.y>=b.y-1&&p.y<=b.y+300&&stop>p.left+35&&stop<p.right-35)))return 'side';
  return !ready(b)&&x<240&&abs(dy)<85&&!b.cooldown.neutral?'neutral':null;
}
// Return a direction only when this kit would attempt a special. Cooldown
// and resource checks remain authoritative in the regular input handler.
export function chooseSpecial(g,b,o,d=Math.hypot(o.x-b.x,o.y-b.y)){
  const dx=o.x-b.x,x=abs(dx),dir=dx<0?-1:1;
  const dy=o.y-b.y+40*(bodyScale(b)-bodyScale(o)),y=abs(dy);
  if(b.key==='pterodactyl')return pterodactyl(g,b,o,x,dy,dir);
  if(ready(b))return 'neutral';
  const ground=!!b.floor,above=dy< -105,below=dy>95,rise=!ground&&above&&b.canRise;
  const danger=active(o),placed=setup(g,o),hp=durability(b),low=hp<38;
  const hurt=durability(o)<42||o.stun||o.downed,lead=durability(o)-hp;
  const {side,down,neutral}=b.cooldown;
  const top=b.y+g.arena.origin-80*bodyScale(b);
  switch(b.key){
    case 'pigeon':
      if(!hurt&&!(d>85&&d<315&&y<155))return null;
      return rise?'up':d>155&&d<315&&y<155?'side':'neutral';
    case 'eagle':case 'falcon':
      if(b.key==='eagle'?
        !(top<1640&&dy>150&&d<540||d>135&&d<430&&y<160||placed):
        !(d<390&&dy> -145&&(ground||low||lead>8||hurt)))return null;
      return !ground&&dy>155?'down':above&&b.canRise?'up':d>120&&y<155?'side':'neutral';
    case 'phoenix':
      if(d>=430||!(low||y<230||lead>10||placed||hurt))return null;
      return rise?'up':d>105&&!side?'side':x<165&&(below||d<165)&&!down?'down':'neutral';
    case 'hummingbird':
      if(!(d<320&&y<230||low&&d<380||ground&&d>150&&d<560))return null;
      return rise?'up':ground&&!down&&(d>165||placed)?'down':d<220&&!side?'side':'neutral';
    case 'turkey':
      if(!(d<230&&y<150||ground&&d<360&&y<120||danger||!ground&&dy>35&&d<190))return null;
      if(!ground&&b.canRise&&(above||top>2210))return 'up';
      if(ground&&danger&&d<185&&!neutral)return 'neutral';
      return ground&&!down&&(d>155||low)?'down':d<330&&y<135&&!side?'side':'neutral';
    case 'rooster':{
      const chicks=g.objects.filter(a=>a.id===b.id&&a.kind==='chick');
      const recall=!b.followers&&!down&&chicks.length&&chicks.every(a=>Math.hypot(a.x-o.x,a.y-o.y+40)>=520);
      const throwChick=b.followers&&!side&&d>=145&&d<460&&y<210;
      const reinforce=b.followers+chicks.length<4&&!neutral&&(!b.followers||d>=260||low&&d>=180);
      if(!recall&&!throwChick&&!reinforce)return null;
      if(rise&&(b.followers||chicks.length))return 'up';
      if(recall)return 'down';
      return b.followers&&!side&&d>=145&&d<470?'side':'neutral';
    }
    case 'roadrunner':
      if(!(ground&&d<330&&y<130||low&&d<260||hurt||ground&&lead>12&&d<420))return null;
      return rise?'up':ground&&!down&&(d>170||placed)?'down':d>120&&d<430&&!side?'side':'neutral';
    case 'penguin':
      if(!(ground&&d>95&&d<400&&y<150||dy< -140&&d<520||danger||!ground&&g.arena.island&&d<420&&dy<140))return null;
      if(!ground&&(above||g.arena.island)&&b.canRise)return 'up';
      return ground&&!g.forts[b.id]&&(low||danger||d>210)&&!down?'down':d>115&&d<390&&y<150&&!side?'side':'neutral';
    case 'shoebill':
      if(!(d<155||d>140&&d<330&&y<125&&!side||ground&&d<220&&danger&&!down))return null;
      return danger&&d<205&&!down?'down':rise?'up':d>145&&d<340&&y<140&&!side?'side':'neutral';
    case 'mockingbird':
      if(!(ground&&(!b.anchor||low||placed)||b.copy&&d<330||!b.copy&&d>60&&d<275&&y<135))return null;
      if(rise)return 'up';
      if(ground&&!down&&(!b.anchor||low||!b.copy&&d<145&&Math.hypot(o.x-b.anchor.x,o.y-b.anchor.y)>182))return 'down';
      return !neutral&&(b.copy||d<235&&y<145)?'neutral':'side';
    case 'razorbill':
      if(!(d<290&&y<150||danger&&d<230&&!down||!ground&&dy> -120&&d<330))return null;
      return danger&&d<215&&!down?'down':rise?'up':d>105&&d<390&&y<165&&!side&&!b.airCut?'side':'neutral';
    case 'grinchhawk':
      if(!(d<380&&hp<120||d<210&&y<155||ground&&!b.anchor&&(d>185||placed)))return null;
      return rise?'up':d<185&&!neutral?'neutral':d>105&&d<380&&y<130&&!side?'side':ground&&!b.anchor&&(d>190||placed)?'down':'neutral';
    case 'vulture':
      if(b.skinKey==='NULL_ROCK_VULTURE'||b.reflection&&b.boss){
        return !neutral&&d<1900?['neutral','side','down',(b.henchmen??b.followers)>=3?'neutral':'up'][b.rockCycle??b.brain?.cycle??0]:null;
      }
      if(!(b.followers<7&&(d<430||low)||!b.anchor&&!down&&(d>170||low)||d<320&&!side&&hurt))return null;
      if(rise)return 'up';
      if(!b.anchor&&!down&&(low||d>195||b.followers>=4))return 'down';
      return b.followers<7&&!neutral?'neutral':d<300&&!side?'side':'neutral';
    case 'opiumbird':case 'heisenbird':{
      const heisen=b.key==='heisenbird';
      if(!(d<(heisen?350:340)&&y<(heisen?220:210)||ground&&b.resource<45||placed))return null;
      if(!ground&&below&&b.canRise)return 'up';
      if(ground&&!down&&(b.resource<42||d<180||placed))return 'down';
      if(d>135&&d<340&&!side&&(!heisen||b.resource>=18))return 'side';
      return heisen&&b.resource<20?'down':'neutral';
    }
    case 'titmouse':{
      const detonate=b.anchor&&Math.hypot(o.x-b.anchor.x,o.y-b.anchor.y-22)<132*bodyScale(b);
      if(!(d>125&&d<590||ground&&!b.anchor&&(d>135||placed)||ground&&detonate))return null;
      if(rise)return 'up';
      if(ground&&!down&&(detonate||!b.anchor&&(d>145||placed)))return 'down';
      return b.anchor&&(o.mark||d>170)?'side':'neutral';
    }
    case 'bat':
      return d<360&&(y<220||!ground||hurt)?rise?'up':!ground&&below&&!down?'down':d>130&&d<330&&!side?'side':'neutral':null;
    case 'pelican':{
      if(!(!b.cargo&&ground&&d>240&&d<560&&!danger||!b.cargo&&d<235&&y<165||
        b.cargo&&d<430&&y<210||!ground&&dy> -150&&d<330))return null;
      if(rise&&lane(g,b,b.x+b.vx*8))return 'up';
      if(!b.cargo&&ground&&d>255&&d<560&&!danger&&!down)return 'down';
      if(!b.cargo&&d<188&&y<130&&!neutral)return 'neutral';
      if(b.cargo&&!ground&&below&&x<230&&!down)return 'down';
      const safe=lane(g,b,b.x+dir*(11.8+2.8*b.cargo)*18);
      if(!side&&safe&&(b.cargo?d>108&&d<415&&y<200:d>120&&d<390&&y<190))return 'side';
      return b.cargo&&(x<260||danger)&&y<175&&!down?'down':'neutral';
    }
    case 'raven':
      if(!(d<460&&(low||y<225||placed||hurt)))return null;
      return rise?'up':ground&&!b.anchor&&(danger||low)&&!down?'down':o.mark&&b.anchor&&d>125&&!side?'side':'neutral';
    case 'goose':
      if(!(d<370&&y<175||ground&&!down&&(low||danger||placed)||!ground&&dy< -85&&b.canRise))return null;
      return rise?'up':ground&&(danger||!b.anchor)&&!down?'down':d>108&&d<370&&!side?'side':'neutral';
    case 'kiwi':
      if(!(d<350&&y<190||!ground&&(dy< -80&&b.canRise||dy>90&&!down)))return null;
      if(rise)return 'up';
      if(!down&&(!ground&&below&&x<180&&lane(g,b,b.x+b.vx*2)||ground&&danger&&d<150))return 'down';
      return d>95&&d<340&&y<145&&!side&&lane(g,b,b.x+dir*13.2*24)?'side':'neutral';
  }
  return null;
}
