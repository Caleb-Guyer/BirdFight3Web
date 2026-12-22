import {world} from '../specials/world.js';
import {CrowMinion,ChickMinion} from '../specials/desktop.js';
import {Particle} from '../art/cues.js';
import {Color} from '../art/canvas.js';
import {applyBuffs} from '../powerups.js';

const alive=b=>b.stocks&&!b.respawn&&b.percent<b.hp;
const {cos,sin,PI,max}=Math;
const stormLines=[
  "TEMPEST RUN: the weather forge wakes up around the Crown.",
  "TEMPEST RUN: Falcon cuts the eye open for one clean lane.",
  "STORMGLASS KING: the forge overloads into a live supercell.",
  "TEMPEST RUN: the convoy commits everything to the last pass.",
  "TEMPEST RUN: one more clean hit ends the route."
];
const darkLines=[
  "THE NULL ROCK: giant crows blot out the Beacon beam.",
  "THE NULL ROCK: ravens rake across the whole platform.",
  "THE NULL ROCK: void ravens split from the eclipse.",
  "THE NULL ROCK: the dark flock descends all at once."
];
const wingLines=[
  "SKY WING: Eagle, Falcon, Hummingbird, Titmouse, Bat, and Raven dive together!",
  "EMBER CHOIR: Pigeon, Phoenix, Pelican, and Penguin lock the line and burn the void back!",
  "GROUND RING: Turkey, Roadrunner, Shoebill, Grinch-Hawk, and Razorbill hammer the titan's core!",
  "SHADOW FLOCK: Rooster, Charles, Vulture, Opium Bird, and Heisenbird flood the crown!",
  "ALL WINGS: the full Bird Fight 3 roster hits at once. Finish it!"
];

export function swarm(g,n,x,w,y,h,target=null,spacing=0){
  const fx=world(g);
  fx.run(()=>{
    for(let i=0;i<n;i++){
      const cx=x+(spacing?i*spacing:g.random()*w);
      fx.crowMinions.push(new CrowMinion(cx,y+g.random()*h,target));
    }
  });
}
export function spawnSupport(g,n,chicks=false){
  const ally=g.birds.find(b=>!b.side&&alive(b));
  if(!ally)return;
  const w=world(g),owner=w.players[ally.id],s=owner.sizeMultiplier;
  const x=owner.x+40*s,y=owner.y+20*s;
  w.run(()=>{
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,d=90+i*12;
      const crow=new CrowMinion(x+cos(a)*d,y+sin(a)*d,null);
      Object.assign(crow,{owner,hasCrown:i%3===0,vx:cos(a)*4.2,vy:sin(a)*2.4-1.5});
      w.crowMinions.push(crow);
    }
    if(chicks)for(let i=0;i<3;i++){
      const chick=new ChickMinion(x+(i-1)*44*s,owner.y+48*s,i,true,owner);
      chick.x-=chick.width*.5;chick.onGround=true;
      w.chickMinions.push(chick);
    }
  });
}

// Scripted boosts extend the desktop timers without granting the full
// power of a Rage or Speed pickup. A stronger active item takes precedence.
function boost(g,b,rage,rapid,speed,power,haste){
  const t=b.buffs;
  t.power=max(t.Rage?t.power:1,power);
  t.haste=max(t.Speed?t.haste:1,haste);
  t.Rage=max(t.Rage||0,rage);
  t.Speed=max(t.Speed||0,speed);
  t.Overcharge=max(t.Overcharge||0,rapid);
  world(g).players[b.id].specialCooldown=0;
  applyBuffs(g,b);
}
function rally(g,hp,rage,rapid){
  for(const b of g.birds)if(!b.side&&alive(b)){
    if(hp){
      // Ascension can take a 100 HP lead up to 108.
      b.hp=max(b.hp,hp);
      b.percent=Math.min(b.percent,b.hp-hp);
    }
    boost(g,b,rage,rapid,180,1.16,1.14);
  }
}

const wings=[
  {name:'Sky Wing',hp:0,rage:150,rapid:120,hit:18,vx:1,vy:12,stun:18,colors:['#FFE082','#00FFFF'],
    drops:[[1700,1500,'Speed'],[3000,1320,'Thermal'],[4300,1500,'Neon']]},
  {name:'Ember Choir',hp:65,rage:180,rapid:120,hit:20,vx:.4,vy:10,stun:22,colors:['#FFCA28','#FF4500'],
    drops:[[2000,1640,'Health'],[3000,1420,'Rage'],[4000,1640,'Overcharge']]},
  {name:'Ground Ring',hp:0,rage:200,rapid:140,hit:28,vx:.2,vy:18,stun:28,colors:['#FF7043','#FFFFFF'],
    drops:[[1800,1580,'Titan'],[3000,1280,'Health'],[4200,1580,'Overcharge']]},
  {name:'Shadow Flock',hp:58,rage:220,rapid:180,hit:16,vx:.3,vy:0,stun:24,colors:['#AB47BC','#29B6F6'],crows:6,drops:[]},
  {name:'All Wings',hp:74,rage:300,rapid:240,hit:36,vx:0,vy:24,stun:36,colors:['#FFF176','#80DEEA'],crows:10,
    drops:[[1600,1520,'Health'],[2400,1420,'Speed'],[3000,1220,'Rage'],[3600,1420,'Overcharge'],[4400,1520,'Titan']]}
];

function burst(g,b,colors,n=72){
  const w=world(g),actor=w.players[b.id],x=actor.bodyCenterX(),y=actor.bodyCenterY();
  const palette=colors.map(c=>Color.web(c).deriveColor(0,1,1,.82));
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,s=n===72?5+w.nextParticleRandom()*14:4+w.nextParticleRandom()*9;
    w.particles.push(new Particle(x,y,cos(a)*s,sin(a)*s-(n===72?5:3.5),palette[i%2]));
  }
}
export class Finale{
  constructor(g,battle){
    this.g=g;this.battle=battle;this.boss=g.foes[0];
    this.y=g.arena.main.y+g.arena.origin;
    this.united=g.e.finale==='united';
    this.wave=0;this.cooldown=220;
    this.event=this.united?'Beacon Crown':'Stormglass King';
    if(this.united){
      for(const b of g.friends)boost(g,b,160,120,220,1.08,1.10);
      boost(g,this.boss,1,0,1,1.08,1.04);
    }else boost(g,this.boss,0,150,0,1,1);
  }
  cue(name,line,shake=0,freeze=0,flash=0){
    this.event=name;this.g.alerts.add(name);
    this.g.addToKillFeed(line);
    const stage=this.g.arena.stage;
    stage.shakeIntensity=max(stage.shakeIntensity,shake);
    stage.flashAlpha=max(stage.flashAlpha,flash);
    this.g.freeze=max(this.g.freeze,freeze);
  }
  tick(){
    const {g,boss:b}=this;
    if(!alive(b))return;
    const ratio=(b.hp-b.percent)/b.hp;
    if(!this.united)return this.storm(ratio);
    if(!g.alerts.has('Beacon Crown')){
      this.cue('Beacon Crown','BEACON CROWN: every bird answers the call.',28,14);
      rally(g,0,120,90);
      this.wing(0);
    }
    if(ratio<=.78)this.wing(1);
    if(ratio<=.62&&!g.alerts.has('The Crown goes feral')){
      this.cue('The Crown goes feral','THE NULL ROCK: THE CROWN GOES FERAL.',36,0,.85);
      boost(g,b,420,0,1,1.28,1.12);
      this.darkWave(ratio);this.cooldown=170;
    }
    if(ratio<=.56)this.wing(2);
    if(ratio<=.36)this.wing(3);
    if(ratio<=.16)this.wing(4);
    if(--this.cooldown<=0){
      this.darkWave(ratio);
      this.cooldown=ratio<=.18?120:ratio<=.36?160:ratio<=.60?210:280;
    }
  }
  storm(ratio){
    const {g,battle:a,boss:b,y}=this;
    if(!g.alerts.has('Weather forge')){
      this.cue('Weather forge',stormLines[0],18,10);
      rally(g,0,120,90);
    }
    if(ratio<=.74&&!g.alerts.has('Falcon opens a lane')){
      this.cue('Falcon opens a lane',stormLines[1],0,0,.55);
      a.addVents([[1700,y-120,240],[4300,y-120,240]]);
      a.drop(3000,y-760,'Speed');
      spawnSupport(g,2);
    }
    if(ratio<=.46&&!g.alerts.has('Live supercell')){
      this.cue('Live supercell',stormLines[2],28);
      boost(g,b,300,260,1,1.12,1.06);
      a.drop(2200,y-820,'Health');a.drop(3800,y-820,'Overcharge');
    }
    if(ratio<=.24&&!g.alerts.has('Last pass')){
      this.cue('Last pass',stormLines[3]);
      rally(g,90,180,140);
      spawnSupport(g,4,true);swarm(g,4,900,4200,220,280);
    }
    if(ratio<=.10&&!g.alerts.has('One more hit')){
      this.cue('One more hit',stormLines[4],0,8,.78);
      a.drop(3000,y-940,'Titan');
    }
  }
  wing(i){
    const {g,boss:b,battle}=this,e=wings[i],stage=g.arena.stage;
    if(g.alerts.has(e.name)||!alive(b))return;
    this.cue(e.name,wingLines[i],i===4?55:i===2?42:0,i===4?16:0);
    rally(g,e.hp,e.rage,e.rapid);
    if(!i)battle.addVents([[1200,1880,460],[3000,1780,520],[4580,1880,460]]);
    if(e.crows)spawnSupport(g,e.crows,true);
    for(const drop of e.drops)battle.drop(...drop);
    b.vx*=e.vx;b.vy-=e.vy;if(b.vy<0)b.floor=null;
    world(g).players[b.id].applyStun(e.stun);
    const dealt=stage.players[b.id].receiveExternalDamage(e.hit,null);
    if(!dealt)return;
    g.stats[0].damage+=Math.round(dealt);
    g.sounds.playHitSound(dealt);
    stage.flashAlpha=max(stage.flashAlpha,Math.min(1,.35+dealt/55));
    burst(g,b,e.colors);
  }
  shell(b,phase){
    if(b!==this.boss)return;
    this.g.addToKillFeed([
      'THE NULL ROCK hardens into a void shell.',
      'THE NULL ROCK sheds another layer and calls heavier wings.',
      'THE NULL ROCK tears the air open for raven shadows.',
      'THE NULL ROCK enters its last shell and refuses to fall.'
    ][phase]);
    burst(this.g,b,['#FFCDD2','#80DEEA'],42);
    if(phase===2){
      this.cue('True Null Rock','TRUE NULL ROCK: the divine core opens.');
      rally(this.g,108,240,200);
    }
  }
  darkWave(ratio){
    const {g,boss,y}=this,w=world(g),wave=this.wave++,phase=wave%4;
    const giant=CrowMinion.VARIANT_GIANT_CROW,raven=CrowMinion.VARIANT_RAVEN,voidRaven=CrowMinion.VARIANT_VOID_RAVEN;
    const send=(variant,n,offset,left)=>w.summonDarkForceWing(w.players[boss.id],variant,n,y-offset,left);
    g.addToKillFeed(darkLines[phase]);
    w.run(()=>{
      switch(phase){
        case 0:
          send(giant,ratio<.45?3:2,520,true);send(giant,ratio<.45?3:2,320,false);break;
        case 1:
          send(raven,ratio<.35?5:4,320,true);send(raven,ratio<.35?4:3,120,false);break;
        case 2:
          send(voidRaven,ratio<.30?4:3,560,true);send(voidRaven,ratio<.30?3:2,450,false);break;
        default:
          send(giant,2,520,false);send(raven,ratio<.28?5:3,320,true);send(voidRaven,ratio<.42?3:2,120,false);
      }
    });
    if(ratio<.26)spawnSupport(g,4);
    const stage=g.arena.stage;
    stage.shakeIntensity=max(stage.shakeIntensity,ratio<.28?24:16);
  }
}
