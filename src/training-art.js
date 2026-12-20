import { normalBox, bodyScale, grabBox } from './hitboxes.js';
import { normalActive } from './combat.js';
// Ranges are in fighter-origin coordinates, as in Match.strike and skillContact.
export function attackArea(b){
  const m=b.move;
  if(!m||b.held||m.hit)return null;
  const {t,type}=m;
  if(normalActive(m)||type==='grab'&&t===4){
    const {x,y,w,h}=type==='grab'?grabBox(b):normalBox(b);
    const offset=(x-b.x)*b.facing;
    return [w-offset,w+offset,h+b.y-y,h+y-b.y];
  }
  if(m.skill){
    const age=t-(m.delay||0);
    if(!(m.damage||m.catchBird)||age<0||age>=(m.active||m.duration))return null;
    const radial=m.radial||type==='lift'||type==='plunge';
    const h=radial?(m.low?202:Math.max(145,m.reach)):m.narrow?56:m.honk?148:92;
    return [radial?m.reach:28,m.reach,h,h];
  }
  if(type==='rush'||type==='slide')return [40,type==='slide'?103:118,95,65];
  if(type==='rise'||type==='rocket')return [96,96,138,65];
  if(type==='fall'||type==='flop')return [92,92,95,122];
  if(type==='slam'&&t<4)return [157,157,95,122];
  return null;
}

export function trainingArt(c,g,alive){
  c.save();c.lineWidth=4;
  function box(color,x,y,w,h){
    c.fillStyle=color+'38';c.strokeStyle=color;
    c.fillRect(x,y,w,h);c.strokeRect(x,y,w,h);
  }
  function line(color,x,y,dx,dy){
    c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
  }
  for(const b of alive){
    const color=b.invuln?'#ffe659':b.guarding?'#86f4ff':'#58ffb7';
    const r=40*bodyScale(b);
    box(color,b.x-r,b.y-2*r,r*2,r*2);
    const area=attackArea(b);
    if(area){
      const [back,reach,top,below]=area;
      box(b.move.type==='grab'||b.move.catchBird?'#ef94ff':'#ff6159',
        b.x-(b.facing>0?back:reach),b.y-top,reach+back,top+below);
    }
    if(b.held)line('#ee8aff',b.x,b.y-44,g.target(b).x-b.x,g.target(b).y-b.y);
    if(!b.floor&&!g.arena.surface(b.x,b.y)){
      const deck=g.arena.starts[b.id].floor;
      line('#81dcff',b.x,b.y,Math.max(deck.left,Math.min(deck.right,b.x))-b.x,deck.y-b.y);
    }
  }
  for(const s of [...g.shots,...g.objects]){
    c.strokeStyle='#ff6159';c.beginPath();c.arc(s.x,s.y,s.r||20,0,Math.PI*2);c.stroke();
  }
  const v=g.launch;
  if(v&&g.session-v.tick<90)line('#fff04d',v.x,v.y,v.vx*13,v.vy*13);
  c.restore();
}

export function frameData(b){
  const m=b.move;
  if(b.respawn)return 'Respawn';
  if(b.held)return 'Grabbed';
  if(b.downed)return 'Down '+b.downed+'f';
  if(b.shieldStun)return 'Shield stun '+b.shieldStun+'f';
  if(b.parry)return 'Parry '+b.parry+'f';
  if(b.tech)return 'Tech window '+b.tech+'f';
  if(b.stun)return 'Stun '+b.stun+'f';
  if(b.lag)return 'Recovery '+b.lag+'f';
  if(m?.type==='dodge')return m.kind+' '+(b.invuln?'invulnerable ':'')+m.t+'/'+m.duration+'f';
  if(!m&&b.tumble)return (b.meteor?'Meteor ':'Tumble ')+b.tumble+'f';
  if(!m)return b.ledge?'Ledge':b.guarding?'Shield '+Math.ceil(b.shield):b.dash?'Dash':b.floor?'Grounded':'Airborne';
  const start=m.startup??(m.type==='grab'?4:m.delay);
  const phase=start==null?m.type:m.t<start?'Startup':attackArea(b)?'Active':'Recovery';
  return phase+' '+m.t+'/'+m.duration+'f';
}
