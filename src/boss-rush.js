import {ruleLabel} from './daily.js';
import {prepareTwist} from './daily-match.js';
import {applyBuffs} from './powerups.js';
import {world} from './specials/world.js';
import {CrowMinion} from './specials/desktop.js';
import {alive,formation,collectSupplies,flockHit,boost,rally,spawnSupport,swarm} from './solo-support.js';

// The roster in episodes.js holds the raw ClassicFighter values. The desktop
// applies boss easing only to named bosses, then scales each role separately.
const scales={
  'Ally: Sky King':[1.04,1.04,1.06],
  'Boss: Canopy Vulture':[1.18,1.06,1.02],
  'Elite: Sunflare Courier':[0.98,1.03,1.08],
  'Boss: Ashen Phoenix':[1.05,1.03,1.01],
  'Ally: Umbra Bat':[1.02,1.04,1.05],
  'Boss: Titan Pelican':[1.22,1.04,0.96],
  'Ally: Night Raven':[1.04,1.05,1.06],
  'Boss: Old Sparrow':[1.04,1.03,1.01],
  'Boss: Void Raven':[1.06,1.04,1.05],
  'Boss: Carrion Regent':[1.14,1.05,1.01],
  'Boss: Opium Seer':[1.04,1.04,1.04],
  'Boss: Null Roc':[1.55,1.08,1.00],
  'EX Boss: Void Sovereign':[1.34,1.12,1.08]
};
const noEnemyUltimate=['roadrunner','penguin','shoebill','titmouse'];
export function tuneRush(g,b,f){
  const [size,power,speed]=scales[f.title]??[1,1,1];
  b.boss=!!b.side&&f.title.includes('Boss:');
  b.hp=b.id?f.health*(b.boss?.94*.72:1):112;
  b.size=size;
  b.profile.dealt*=(b.id?f.powerMult:1.05)*(b.boss?.97*.84:1)*power;
  b.profile.speed*=(b.id?f.speedMult:1.04)*(b.boss?.98*.88:1)*speed;
  if(g.e.mutator==='turbo-brawl'){
    b.profile.dealt*=1.10;b.profile.speed*=1.12;
  }
  if(b.id)b.cpu=Math.max(1,(f.cpuLevel||g.e.cpuLevel)-(b.boss?3:0));
  b.noUlt=!!b.side&&noEnemyUltimate.includes(g.run.hero);
  b.tag=b.id?b.title:'P1';
}

const arenas=[
  "SKYBREAK SPIRES: three wind lanes cut the summit apart.",
  "ASHFALL CATHEDRAL: the nave burns around a rebirth altar.",
  "TITAN DOCK: an armored dreadnought divides the open harbor.",
  "PARLIAMENT TOWERS: exposed bridges divide three neon towers.",
  "CARRION THRONE: canopy vines hang under a live crown.",
  "NULL ROC ARENA: climb the shattered Crown as the world falls away.",
  "VOID CROWN: the battlefield narrows into a sovereign's altar."
];
export const objectives=[
  'Split the council and defeat both flyers',
  'Break through Ashen Phoenix’s rebirth',
  'Defeat Titan Pelican as the rigging falls',
  'Defeat Old Sparrow and Void Raven',
  'Break the alliance of the regent and seer',
  'Bring down Null Roc with the flock',
  'Defeat the Void Sovereign on Void Crown'
];
export const rushHints=[
  'Watch the gold marks on the team HP bar. Sky King rallies your side at the first mark.',
  'Phoenix rekindles once at 44% HP. Save a heavy hit for the second flame.',
  'Move to the center. The left rigging falls at 68% HP and the right at 34%.',
  'Crows fly in from both sides every six seconds. Watch the edges.',
  'At 58% team HP, Nova Phoenix calls in crows and chicks to fight beside you.',
  'Hold on until 14% HP. All Wings heals surviving allies and sends in the flock.',
  'Night Wing joins the attack at 38% HP. Reach 16% for one last rally.'
];
export function rushRules(e){
  return [e.mutator==='none'?null:ruleLabel(e.mutator),ruleLabel(e.twist)].filter(Boolean).join('  •  ');
}

// at is the fraction of the entire enemy team's starting HP remaining.
// A hit is shared between living targets before individual defenses apply.
const phases=[
  [
    {at:1,name:'Storm vents',line:"SKYBREAKER: storm vents flare across the summit.",drops:[[3020,1290,'Thermal']]},
    {at:.62,name:'Sky King rally',line:"SKYBREAKER: Sky King forces an opening in the gale.",
      rally:[80,140,120],drops:[[1780,1460,'Speed'],[4200,1460,'Neon']],hit:[18,'#FFE082','#00FFFF']},
    {at:.28,name:'Last dive',line:"SKYBREAKER: the council goes all-in on the last dive.",flash:.65,
      apply(g,b,enemies){for(const enemy of enemies)boost(g,enemy,240,0,0,1,1);}}
  ],
  [
    {at:1,name:'Open flame',line:"ASHFALL: the cathedral starts in open flame.",drops:[[3000,1080,'Overcharge']]},
    {at:.44,name:'Phoenix • Rebirth',line:"ASHEN PHOENIX: REBIRTH TRIGGERED.",flash:.78,shake:30,
      apply(g,b){
        // A single heavy hit can trigger the fighter revival before this
        // scripted health floor. Both effects are spent in that case.
        b.hp=Math.max(b.hp,100);
        b.percent=Math.min(b.percent,b.hp-100);
        boost(g,b,180,180,0,1,1);
        g.emit('spawn',b);
      }},
    {at:.18,name:'Second flame',line:"ASHFALL: the second life burns hotter.",
      apply(g,b){boost(g,b,1,0,1,1.06,1.02,false);},drops:[[2100,1540,'Health'],[3900,1540,'Speed']]}
  ],
  [
    {at:1,name:'First slam',line:"TITAN DOCK: chains groan under the first slam."},
    {at:.68,name:'Port rigging down',line:"TITAN DOCK: port rigging snaps loose.",rigging:'port',shake:28,drops:[[2650,1540,'Titan']]},
    {at:.34,name:'Starboard rigging down',line:"TITAN DOCK: starboard rigging goes under.",rigging:'starboard',flash:.72,
      apply(g,b){boost(g,b,300,0,0,1,1);},drops:[[3350,1540,'Health']]}
  ],
  [
    {at:1,name:'Scout crows',line:"PARLIAMENT: the rooftops flood with scout crows.",apply(g){swarm(g,3,1200,0,260,220,null,1000);}},
    {at:.60,name:'Smoke lanes',line:"PARLIAMENT: smoke lanes close and the city turns hostile.",
      apply(g){swarm(g,4,900,4200,220,320);},drops:[[3000,1240,'Health']],hit:[20,'#B39DDB','#80CBC4']},
    {at:.18,name:'Rooftop takeover',line:"PARLIAMENT: the surviving boss takes full control of the roofline.",drops:[[3000,1500,'Neon']],
      apply(g,b,enemies){for(const enemy of enemies)boost(g,enemy,180,0,0,1,1,false);}}
  ],
  [
    {at:1,name:'Canopy awake',line:"CARRION THRONE: the crown wakes the whole canopy."},
    {at:.58,name:'Nova breaks the fog',line:"CARRION THRONE: Nova Phoenix cracks the fog line.",
      rally:[90,180,120],support:3,hit:[24,'#FFB74D','#4FC3F7'],drops:[[3000,1420,'Health']]},
    {at:.18,name:'Hardened crown',line:"CARRION THRONE: the regent hardens the crown for the kill.",flash:.68,
      drops:[[2100,1280,'Titan'],[3900,1280,'Health']]}
  ],
  [
    {at:1,name:'Crown opens',line:"NULL ROC: the crown opens and the route turns cinematic.",rally:[96,150,120],shake:26},
    {at:.78,name:'Sky Wing',line:"SKY WING: the flock punches a hole through the first phase.",
      rally:[0,180,140],drops:[[1700,1500,'Speed'],[3000,1280,'Thermal'],[4300,1500,'Neon']],hit:[22,'#FFE082','#00FFFF']},
    {at:.58,name:'Feral crown',line:"NULL ROC: the crown goes feral.",flash:.82,
      apply(g,b){boost(g,b,360,0,1,1.14,1.04);}},
    {at:.34,name:'Shadow Flock',line:"SHADOW FLOCK: crows, chicks, and the ground wing all converge.",
      support:6,drops:[[2100,1500,'Titan'],[3900,1500,'Overcharge']],hit:[28,'#FFAB91','#CE93D8']},
    {at:.14,name:'All Wings',line:"ALL WINGS: every surviving bird lands the finishing pass.",
      rally:[118,320,240],support:10,shake:48,freeze:14,hit:[36,'#FFF176','#80DEEA'],
      drops:[[1600,1480,'Health'],[2400,1380,'Speed'],[3000,1220,'Rage'],[3600,1380,'Overcharge'],[4400,1480,'Titan']]}
  ],
  [
    {at:1,name:'Dead eclipse',line:"VOID CROWN: the sovereign takes the field under a dead eclipse.",rally:[100,180,140],drops:[[3000,1140,'Overcharge']]},
    {at:.82,name:'First shell cracked',line:"VOID CROWN: the first shell cracks.",
      drops:[[1900,1480,'Neon'],[4100,1480,'Neon']],hit:[18,'#B39DDB','#FFF176']},
    {at:.60,name:'Void acceleration',line:"VOID CROWN: the sovereign accelerates.",flash:.88,
      apply(g,b){boost(g,b,420,0,1,1.15,1.05);}},
    {at:.38,name:'Night Wing',line:"VOID CROWN: Umbra Bat and Night Raven reopen the route.",
      support:8,drops:[[2200,1420,'Health'],[3800,1420,'Titan']],hit:[26,'#CE93D8','#90CAF9']},
    {at:.16,name:'Perfect route',line:"VOID CROWN: the perfect route reaches its true finish.",
      rally:[124,360,260],support:12,shake:56,freeze:16,hit:[34,'#FFF59D','#B39DDB'],
      drops:[[1600,1480,'Health'],[2400,1360,'Speed'],[3000,1200,'Rage'],[3600,1360,'Overcharge'],[4400,1480,'Titan']]}
  ]
];

function crowSurge(g){
  const w=world(g);
  w.run(()=>{
    const pairs=2+Math.floor(g.random()*2);
    for(let i=0;i<pairs;i++){
      const y=220+g.random()*2100;
      for(const side of [-1,1]){
        const crow=new CrowMinion(side<0?-120:6120,y,null);
        crow.vx=-side*(4.5+g.random()*2);crow.vy=(g.random()-.5)*3.5;
        w.crowMinions.push(crow);
      }
    }
  });
  g.addToKillFeed('MUTATOR: Crow surge wave!');
  g.arena.stage.shakeIntensity=Math.max(g.arena.stage.shakeIntensity,12);
}

// MatchController renews these effects every frame, even while a stronger
// pickup is active. Only the initial Overcharge resets the special cooldown.
function renewMutator(g,t){
  const duration=120*60*2;
  const rapid=g.mutator==='Overcharge Brawl';
  if(rapid)t.Overcharge=duration;
  if(rapid||g.mutator==='Rage Frenzy'){
    t.power=Math.max(t.Rage?t.power:1,rapid?1.35:1.6);
    t.Rage=duration;
  }
  if(g.mutator==='Titan Rumble')t.Titan=duration;
}

export class BossRushBattle{
  constructor(g){
    this.game=g;
    this.events=phases[g.run.index];
    this.phase=0;
    this.maxHealth=g.foes.reduce((total,b)=>total+b.hp,0);
    this.gates=this.events.slice(1).map(e=>e.at);
    g.mutator=ruleLabel(g.e.mutator);
    for(const b of g.birds){
      b.buffs={};b.baseSize=b.size;b.baseProfile=b.profile;
      renewMutator(g,b.buffs);
      applyBuffs(g,b);
    }
    formation(g);
    prepareTwist(g);
    g.arena.stage.syncNodes();
    g.addToKillFeed(arenas[g.run.index]);
    g.addToKillFeed('BOSS RUSH TWIST: '+ruleLabel(g.e.twist));
    if(g.e.mutator!=='none')g.addToKillFeed('CLASSIC MUTATOR: '+g.mutator);
  }
  get ratio(){
    const hp=this.game.foes.reduce((sum,b)=>sum+(alive(b)?b.hp-b.percent:0),0);
    return Math.min(1,hp/this.maxHealth);
  }
  get current(){return this.events[Math.max(0,this.phase-1)];}
  hud(){
    const g=this.game;
    const round=g.run.index===6?'EX':'Boss '+(g.run.index+1)+'/6';
    const status=g.birds[0].stocks?this.current.name:'Allies fighting';
    return [round+'  •  '+status+'  •  '+Math.ceil(100*this.ratio)+'% HP',rushRules(g.e)];
  }
  before(){
    const g=this.game;
    for(const b of g.birds)renewMutator(g,b.buffs);
    collectSupplies(g);
  }
  tick(){
    const g=this.game,ratio=this.ratio;
    // Evaluate one HP snapshot per frame. A rally may cross another gate
    // or restore HP, but a spent event never triggers a second time.
    while(this.phase<this.events.length&&ratio<=this.events[this.phase].at+1e-10){
      this.trigger(this.events[this.phase++]);
    }
    if(g.mutator==='Crow Surge'&&g.ticks%361===0)crowSurge(g);
    g.arena.stage.bossRatio=this.ratio;
  }
  trigger(event){
    const g=this.game,a=g.arena,s=a.stage,enemies=g.foes.filter(alive);
    const lead=enemies[0]||g.foes[0];
    g.alerts.add(event.name);
    g.addToKillFeed(event.line);
    if(event.rigging){
      const cut=s.battlefieldIslandX+s.battlefieldIslandW/2;
      s.removePlatforms(p=>p.y<s.battlefieldIslandY+140&&
        (event.rigging==='port'?p.x+p.w<=cut-260:p.x>=cut+260));
    }
    if(lead.stocks)event.apply?.(g,lead,enemies);
    if(event.rally)rally(g,...event.rally);
    if(event.support)spawnSupport(g,event.support,true);
    for(const [x,y,kind] of event.drops||[])g.items.push({x:x-3000,y:y-a.origin,kind});
    if(event.hit&&enemies.length){
      const [damage,...colors]=event.hit;
      for(const b of enemies)flockHit(g,b,damage/enemies.length,colors);
    }
    s.shakeIntensity=Math.max(s.shakeIntensity,event.shake||0);
    s.flashAlpha=Math.max(s.flashAlpha,event.flash||0);
    g.freeze=Math.max(g.freeze,event.freeze||0);
  }
}
