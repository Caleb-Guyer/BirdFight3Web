import {Cast} from './cast.js';
import {FilmCanvas} from './projection.js';
import {VictoryArt} from './desktop.js';
import {Color,clamp} from '../art/canvas.js';
import {display,FrameLimit} from '../graphics.js';
import {matchSummary,rewardSummary} from './results.js';

const art=new VictoryArt();
const $=id=>document.getElementById(id);
const bias={NULL_ROCK_VULTURE:[.02,-.04],SUNFORGE_ROOSTER:[.015,0],
  STOCK_PHOTO_EAGLE:[-.015,-.025],STOCK_PHOTO_TURKEY:[-.05,.06]};

// The JavaFX preview is painted once on its own square canvas. Keep
// the selected outfit even if the final hit interrupted a transformation.
export function drawVictoryPose(ctx,b,accent,images){
  const g=new FilmCanvas(ctx),size=760,type=b.key.toUpperCase();
  const outfit=images.outfits?.[b.id];
  const skin=b.ascended?'NULL_ROCK_VULTURE':(outfit?.bird===b.key?outfit.key:b.skinKey)||null;
  const cast=new Cast();
  cast.images=images.art||{};
  const actor=cast.createCampaignCutsceneBird(type,skin);
  actor.suppressSelectEffects=false;
  actor.trueNullRockForm=!!b.ascended;
  actor.attackAnimationTimer=actor.attackCooldown=18;
  actor.facingRight=true;
  actor.sizeMultiplier=art.cinematicVictoryScale(type,size)*cast.campaignCutsceneActorSkinScale(actor);
  const r=40*actor.sizeMultiplier,[dx,dy]=bias[skin]||[0,0];
  actor.x=size*(.5+dx)-r+art.cinematicVictoryXOffset(type,size);
  actor.y=size*(.51+dy)-r+art.cinematicVictoryYOffset(type,size);
  g.save();art.drawCinematicPoseBackplate(g,size,type,accent);g.restore();
  g.save();actor.draw(g);g.restore();
  art.drawCinematicPoseFrontFx(g,size,type,accent);
}

// JavaFX's default ease-both curve accelerates and decelerates for 20%.
function progress(t,duration){
  const x=clamp(t/duration,0,1);
  return x<.2?3.125*x*x:x>.8?1-3.125*(1-x)**2:1.25*(x-.1);
}
export function intro(t){
  return {slash:progress(t,190),slide:progress(t,260),
    pose:progress(t-260,250),zoom:progress(t-260,360),
    title:progress(t-260,210),pan:progress(t-260,330),
    panel:progress(t-1140,240),rise:progress(t-1140,320),
    buttons:progress(t-1580,220),dock:progress(t-1580,260)};
}
function drawTitle(c,s,center){
  c.textAlign=center?'center':'left';c.textBaseline='middle';
  c.shadowColor='#000e';c.shadowBlur=20;
  c.fillStyle='#fff';c.font='900 78px "Arial Black", Barlow, sans-serif';
  c.fillText(s.title,0,48,880);
  // Keep dark bird colors readable against the translucent slash.
  const light=.21*s.accent.r+.72*s.accent.g+.07*s.accent.b;
  const tint=Math.max(.12,(.7-light)/Math.max(.01,1-light));
  c.fillStyle=s.accent.interpolate(Color.WHITE,tint).toString();
  c.font='900 138px "Arial Black", Barlow, sans-serif';
  c.fillText(s.name,0,184,890);
  c.shadowBlur=0;
  const x=center?-360:0,line=c.createLinearGradient(x,0,x+720,0);
  line.addColorStop(0,String(s.accent));line.addColorStop(.5,'#ffffffd1');line.addColorStop(1,'#ffffff00');
  c.fillStyle=line;c.fillRect(x,279,720,8);
  if(s.detail){
    c.fillStyle='#eef5ff';c.font='bold 24px Consolas, monospace';
    c.fillText(s.detail,0,322,890);
  }
}

export function drawResults(renderer,s,pose,top,ms,phase){
  const {c,w,h}=renderer,g=new FilmCanvas(c),portrait=w<h;
  if(!w||!h)return;
  c.save();c.scale(w/1920,h/1080);
  art.drawCinematicResultsBackground(g,s.accent,ms/1000);
  c.restore();
  const scale=Math.min(w/1920,top/652),x=(w-1920*scale)/2;
  const textScale=portrait?Math.min(w/995,top/1060):scale;
  c.save();c.globalAlpha=phase.slash;
  c.translate((portrait?0:x)+(-180-360*(1-phase.slide))*textScale,portrait?top*.15:248*scale);
  c.scale(textScale,textScale);art.drawSlash(g,s.accent);c.restore();
  c.save();c.globalAlpha=phase.pose;
  const side=(portrait?Math.min(w*1.06,top*.87):760*scale)*(.82+.18*phase.zoom);
  c.translate((portrait?w*.5:x+1390*scale)+260*(1-phase.zoom)*textScale,portrait?top*.74:486*scale);
  c.shadowColor='#000b';c.shadowBlur=42*scale;
  c.drawImage(pose,-side/2,-side/2,side,side);c.restore();
  c.save();c.globalAlpha=phase.title;
  c.translate((portrait?w*.5:x+104*scale)-260*(1-phase.pan)*textScale,portrait?top*.055:122*scale);
  c.scale(textScale,textScale);drawTitle(c,s,portrait);c.restore();
}

function populate(summary,reward,book){
  $('placingTitle').textContent=summary.heading;
  $('placingMode').textContent=summary.context;
  $('placingRows').replaceChildren(...summary.rows.map(r=>{
    const row=document.createElement('tr');
    if(r.won)row.className='victor';
    for(const value of [r.place,r.owner,r.fighter,r.kos,r.falls]){
      const cell=row.insertCell();cell.textContent=value;
    }
    row.cells[2].style.color=r.accent.interpolate(Color.WHITE,.37).toString();
    return row;
  }));
  $('matchReward').textContent=reward.coins;
  const pending=reward.pending===0?'No rewards waiting':reward.pending+(reward.pending===1?' reward ready':' rewards ready');
  $('matchBalance').textContent='Balance  '+reward.balance+'  ·  '+pending;
  $('matchGoal').textContent=reward.goal?'Next goal  '+reward.goal.title:'All challenges complete';
  $('goalValue').textContent=reward.goal?.text||'';
  $('goalMeter').hidden=!reward.goal;
  $('goalMeter').value=reward.goal?.ratio||0;
  $('resultsInfo').textContent=[book.status!=='saved'?'Saved in this tab only':'',
    $('outcome').textContent==='Match over'?'':$('outcome').textContent,$('stats').textContent].filter(Boolean).join('  ·  ');
}

export function showVictory(game,renderer,book,coins,onReveal){
  const s=matchSummary(game),overlay=$('overlay'),panel=$('resultsBoard'),dock=overlay.querySelector('.modal');
  const skip=$('skipResults'),pose=document.createElement('canvas');
  if(!game.flockRun){
    pose.width=pose.height=760;
    drawVictoryPose(pose.getContext('2d'),s.hero,s.accent,renderer.images);
    populate(s,rewardSummary(book.data,coins),book);
  }
  const limit=new FrameLimit(),delay=game.online?1500:1000*100/60;
  let handle,ready=false,started=false,last=performance.now(),origin=last;
  if(renderer.quiet)origin-=delay+1840;
  overlay.classList.add('victory');
  skip.hidden=false;dock.inert=true;dock.style.visibility='hidden';panel.hidden=true;
  skip.focus({preventScroll:true});
  function draw(now,force=false){
    const elapsed=now-origin,ms=elapsed-delay;
    const delta=limit.take(now,Math.min(6,Math.max(0,now-last)*.06),display.fps,force);
    last=now;
    if(delta===null)return;
    if(ms<0){
      renderer.celebrate(game,s.winner,elapsed,delta);
      return;
    }
    if(!started){
      started=true;
      // Flock Run goes directly from the field to the next encounter or medal.
      if(game.flockRun){onReveal();return;}
      onReveal(s.music);
      panel.hidden=false;
    }
    const phase=intro(ms);
    drawResults(renderer,s,pose,panel.offsetTop,renderer.quiet||!display.ambient?0:ms,phase);
    panel.style.opacity=phase.panel;
    panel.style.transform='translateY('+(1-phase.rise)*17.59+'vh)';
    dock.style.opacity=phase.buttons;
    dock.style.transform='translateY('+(1-phase.dock)*7.4+'vh)';
    if(phase.buttons)dock.style.visibility='visible';
    if(!ready&&ms>=1840){
      ready=true;dock.inert=false;skip.hidden=true;
      if(!document.querySelector('dialog[open]'))$($('resume').disabled?'menu':'resume').focus({preventScroll:true});
    }
  }
  function frame(now){
    if(!document.querySelector('dialog[open]'))draw(now);
    if(!(game.flockRun&&started)&&(!ready||display.ambient&&!renderer.quiet))handle=requestAnimationFrame(frame);
  }
  function advance(){
    if(ready)return false;
    origin=performance.now()-delay-1841;
    draw(performance.now(),true);
    return true;
  }
  skip.onclick=advance;
  frame(last);
  return {advance,resize:()=>draw(performance.now(),true),stop(){
    cancelAnimationFrame(handle);
    overlay.classList.remove('victory');
    skip.hidden=panel.hidden=true;skip.onclick=null;
    dock.inert=false;
    for(const name of ['transform','opacity','visibility'])dock.style.removeProperty(name);
  }};
}
