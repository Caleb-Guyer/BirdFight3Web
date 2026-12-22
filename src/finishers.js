import {bodyScale} from './hitboxes.js';

// Desktop blast checks use the upper left of the body. Web coordinates
// are centered at the feet. Keep the actual and projected lines identical.
export function blastZone(arena,x,y,r){
  if(x-r<arena.bounds[0]-300)return 'LEFT';
  if(x-r>arena.bounds[1]+300)return 'RIGHT';
  const top=y+arena.origin-2*r;
  if(top< -320)return 'TOP';
  if(top>3300)return 'BOTTOM';
  return null;
}

export function predictKo(arena,b){
  let {x,y,vx,vy}=b;
  if(Math.hypot(vx,vy)<19)return null;
  const ground=arena.island===false&&arena.key!=='variant-rooftop-relay'?2400-arena.origin:Infinity;
  const r=40*bodyScale(b),horizon=Math.min(90,Math.max(12,Math.ceil(b.stun)+8));
  for(let frames=1;frames<=horizon;frames++){
    const bottom=y;
    x+=vx;y+=vy;
    const zone=blastZone(arena,x,y,r);
    if(zone)return {zone,frames};
    if(vy>=0&&((bottom<=ground+2&&y>=ground)||
       arena.floors.some(p=>x+r>p.left&&x-r<p.right&&bottom<=p.y+2&&y>=p.y)))return null;
    vy+=.75;vx*=.98;
  }
  return null;
}

export function projectLaunch(game,b,speed,scaled,extra){
  const alive=b.stocks&&!b.respawn&&!b.staminaBoss&&(!b.hp||b.percent+extra<b.hp);
  const ko=b.projectedKo=scaled&&alive?predictKo(game.arena,b):null;
  if(!ko)return;
  game.emit('projected',b,{...ko,vx:b.vx,vy:b.vy,speed},b.x,b.y-40*bodyScale(b));
  game.sounds.playHitSound(38+speed*.35);
  // Existing tapes contain one input per frame, including hitstop.
  if(game.projectedHitstop)game.freeze=Math.min(25,Math.max(14,game.freeze));
}

export function stockLoss(game,b,attacker){
  if(game.training&&b.id)return;
  const left=b.stocks-1,stock=left<=0?'OUT OF STOCKS!':left===1?'1 stock left.':left+' stocks left.';
  const arena=game.arena,name=game.feedName(b);
  if(!arena.outside(b)){
    game.addToKillFeed(name+' ran out of stamina! '+stock);
    return;
  }
  const zone=blastZone(arena,b.x,b.y,40*bodyScale(b));
  const where=zone==='LEFT'?'off the left side':zone==='RIGHT'?'off the right side':zone==='TOP'?'off the top':
    arena.data.base==='dock'?'in the harbor':arena.island?'into the lower blast zone':'off the bottom';
  const credited=attacker&&attacker!==b&&game.ticks-b.lastHit.tick<=480;
  game.addToKillFeed((credited?game.feedName(attacker)+" KO'd "+name:name+' blasted out')+' '+where+'! '+stock);
}
