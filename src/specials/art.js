import {Bird,OpiumSpecials} from './desktop.js';
import {currentActor} from './world.js';

// Draw in desktop world coordinates. Read the actual path endpoints, field
// centers, projectiles and timers so hitstop and replay pauses freeze them.
const gold='#ffdf55',ice='#75eeff',rose='#fe598a',violet='#c097ff',fire='#ff8b35';
const tau=Math.PI*2;
export function drawSpecial(c,game,b,color){
  const a=currentActor(game,b);
  if(!a)return;
  const x=a.bodyCenterX(),y=a.bodyCenterY(),t=game.ticks;
  c.save();c.translate(-3000,-game.arena.origin);
  c.lineCap='round';
  const line=(x1,y1,x2,y2,paint,width=5)=>{
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=width;c.strokeStyle=paint;c.stroke();
  };
  const halo=(cx,cy,r,paint,aspect=1)=>{
    c.beginPath();c.ellipse(cx,cy,r,r*aspect,0,0,tau);
    c.fillStyle=paint+'20';c.fill();
    c.strokeStyle=paint+'bb';c.lineWidth=4;c.stroke();
  };
  const shard=(cx,cy,angle,size,paint)=>{
    c.save();c.translate(cx,cy);c.rotate(angle);
    c.beginPath();c.moveTo(size,0);c.lineTo(-size*.4,size*.36);c.lineTo(-size,0);c.lineTo(-size*.4,-size*.36);c.closePath();
    c.fillStyle=paint;c.fill();line(-size*.55,0,size*.55,0,'#ffffff',2);c.restore();
  };
  const vortex=(cx,cy,r,paint,aspect=1,count=13)=>{
    halo(cx,cy,r,paint,aspect);
    for(let i=0;i<count;i++){
      const angle=t*.063+i*tau/count,dist=r*(.9+.08*Math.sin(i+t*.17));
      shard(cx+Math.cos(angle)*dist,cy+Math.sin(angle)*dist*aspect,angle+1.57,Math.min(23,r*.16),i%2?paint:'#fffbdd');
    }
  };
  const beam=(prefix,paint,width=12,from='Start',to='End')=>{
    const x1=a[prefix+from+'X'],y1=a[prefix+from+'Y'],x2=a[prefix+to+'X'],y2=a[prefix+to+'Y'];
    if(!x1||!x2)return;
    line(x1,y1,x2,y2,paint+'60',width*2.1);line(x1,y1,x2,y2,paint,width);line(x1,y1,x2,y2,'#fffcee',width*.32);
  };
  if(a.pigeonCoronationActive){
    const q=1-a.pigeonCoronationTimer/Bird.PIGEON_SEED_WAVE_FRAMES;
    const r=Bird.PIGEON_SEED_WAVE_START_RADIUS+(Bird.PIGEON_SEED_WAVE_MAX_RADIUS-Bird.PIGEON_SEED_WAVE_START_RADIUS)*q*q*(3-2*q);
    vortex(a.pigeonCoronationX,a.pigeonCoronationY,r,gold,1,36);
  }
  if(a.falconTerminalVelocityActive)beam('falconTerminalVelocity',fire,a.falconTerminalVelocityStriking?48:5);
  if(a.phoenixRebirthNovaTimer)vortex(x,y,115+140*Math.sin(Math.PI*a.phoenixRebirthNovaTimer/Bird.PHOENIX_REBIRTH_NOVA_TOTAL_FRAMES),fire);
  if(a.phoenixAfterburnTimer||a.phoenixSpiralTimer)vortex(x,y,96,fire,.8);
  if(a.phoenixLavaTimer)halo(a.phoenixLavaX,a.phoenixLavaY,156,fire,.25);
  if(a.hummingFrenzyTimer)beam('hummingFrenzyLast',rose,17);
  if(a.hummingNeedleComboCount)for(let j=0;j<a.hummingNeedleComboCount;j++)shard(x-10+20*j,y-70,-.9,12,rose);
  if(a.turkeyHarvestTribunalTimer)vortex(a.turkeyHarvestTribunalX,a.turkeyHarvestTribunalY,280,fire,.7);
  if(a.turkeyGobbleArmorTimer)halo(x,y,73,gold);
  if(a.roadrunnerRedlineTimer)beam('roadrunnerRedlineLast',rose,28);
  if(a.shoebillFinalStillnessTimer){
    beam('shoebillFinalStillnessBeam',rose,a.shoebillFinalStillnessBeamResolved?56:5,'Start','Target');
    halo(a.shoebillFinalStillnessBeamTargetX,a.shoebillFinalStillnessBeamTargetY,54,rose);
  }
  if(a.razorbillGuillotineTimer||a.razorbillGuillotineWakeTimer)beam('razorbillGuillotineLast',ice,24);
  if(a.razorbillStormTimer)vortex(x,y,111,ice,.86,7);
  if(a.grinchSleighActive||a.grinchGiftstormTimer){
    const sx=a.grinchSleighActive?a.grinchSleighX:a.grinchGiftstormSleighX;
    const sy=a.grinchSleighActive?a.grinchSleighY:a.grinchGiftstormSleighY;
    line(sx-70,sy-14,sx+70,sy-14,'#bd233e',32);
    line(sx-84,sy+12,sx+84,sy+12,gold,8);line(sx+84,sy+12,sx+106,sy-18,gold,8);
    if(a.grinchGiftstormDropFxTimer)line(sx,sy,a.grinchGiftstormLastDropX,a.grinchGiftstormLastDropY,'#fddb6480',7);
  }
  if(a.vultureBlackSkyTimer)vortex(x,y,215,violet,.85,9);
  if(a.leanTimer)halo(x,y,a.type==='HEISENBIRD'?250:330,a.type==='HEISENBIRD'?ice:violet);
  if(a.opiumUltimateTimer)vortex(a.opiumUltimateCloudX,a.opiumUltimateCloudY,315,violet);
  if(a.heisenUltimateTimer||a.heisenUltimateVolleyTimer){
    for(let i=0;i<Bird.HEISEN_ULTIMATE_SHARD_COUNT;i++){
      if(a.heisenUltimateShardSpent[i])continue;
      if(a.heisenUltimateShardLaunched[i])shard(a.heisenUltimateShardX[i],a.heisenUltimateShardY[i],
        Math.atan2(a.heisenUltimateShardVY[i],a.heisenUltimateShardVX[i]),33,ice);
      else shard(OpiumSpecials.heisenUltimateOrbitX(a,i,x,t),OpiumSpecials.heisenUltimateOrbitY(a,i,y,t),
        OpiumSpecials.heisenUltimateOrbitAngle(i,t),24,ice);
    }
  }
  for(const node of a.titmouseMobbingNodes)halo(node.x,node.y,42,gold);
  if(a.batEchoTimer){
    beam('batEchoFx',violet,12,'Start','Mid');
    if(a.batEchoFxBounced)beam('batEchoFx',rose,17,'Mid','End');
  }
  if(a.batCathedralTimer)vortex(x,y,125+(t%24)*7,violet);
  if(a.pelicanMaelstromTimer||a.pelicanMaelstromGeyserFxTimer)vortex(a.pelicanMaelstromX,a.pelicanMaelstromY,240,ice,.72);
  if(a.ravenSideTimer)beam('ravenSide',violet);
  for(const p of a.ravenGroundPortents)halo(p.x,p.y,46,violet,.46);
  for(const p of a.ravenUltimatePortals)vortex(p.x,p.y,p.radius,violet,.76,6);
  for(const r of a.ravenUltimateRoutes)line(r.startX,r.startY,r.endX,r.endY,'#ca94ffa8',18);
  if(a.gooseHonkTimer)halo(x+90*b.facing,y,48+3*a.gooseHonkHoldFrames,gold,.76);
  if(a.gooseUltimateTimer)vortex(x,y,194,gold,.82);
  if(a.kiwiUltimateTimer||a.kiwiBurrowGrounded&&a.kiwiBurrowTimer)vortex(x,y+35,138,fire,.35);
  if(a.pterodactyl.ultimate)line(x,y,x-b.vx*8,y-b.vy*8,rose+'88',35);
  if(a.pterodactyl.phase===1)for(let j=0;j<3;j++)line(x,y+j*34-34,x+214*b.facing,y+j*26-48,ice+'a8',7);
  if(a.nullRockLaserTimer)line(x,y,a.nullRockLaserTargetX,a.nullRockLaserTargetY,rose,a.nullRockLaserFired?29:5);
  if(b.move?.ultimate)halo(x,y,71+4*Math.sin(t*.33),color);
  c.restore();
}
