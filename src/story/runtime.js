import {Arena} from '../arena.js';
import {formation} from '../formation.js';
import {bodyScale} from '../hitboxes.js';
import {presets} from '../cpu.js';
import {objective} from '../navigation.js';
import {awaken} from '../null-rock.js';
import {anchor,bounds,position,assist,impact,duelSegment,prepareArena,updateArena} from './arena.js';
import {openFinale,coalitionTick,relayCleared} from './finale.js';

const active=b=>b.stocks>0&&!b.respawn;
const bossPhase=p=>p.objective==='boss-phases';
const timed=['hold-zone','capture','reach-exit','protect','survive'];

export function tuneStory(g,b,f){
  const t=g.tuning,level=g.run.level,player=!b.id;
  const hp=player?(g.finalCore?g.phase===4?130:120:110):f.health;
  b.stocks=1;b.cpu=player?0:presets[level];
  b.boss=!!b.side&&!!f.boss;b.reflection=!!f.reflection;
  const healthScale=player?t.hp:!b.side?t.ah:b.reflection?t.echoHp:t.eh;
  b.hp=Math.max(1,hp*healthScale);
  b.size=g.e.id==='free_the_flock'&&b.boss&&b.key==='vulture'?2.25:1;
  const {dealt,speed}=b.profile;
  if(g.finalCore&&b.boss)awaken(b);
  // Starting stamina and the healing ceiling are independent on desktop.
  b.healLimit=b.bossHealth||100;
  b.nullRoc=g.e.arenaVariant==='null-roc'&&b.boss&&b.key==='vulture';
  b.tag=player?'P1':b.title;b.buffs={};b.baseSize=b.size;
  b.baseProfile=b.profile={...b.profile,dealt:dealt*(f.power??1)*(b.side?t.ep:t.ap),speed:speed*(f.speed??1)};
  if(player)b.skinKey=g.run.skin;
}

export class StoryBattle{
  constructor(g){
    this.g=g;
    const phases=g.e.phases;
    // BirdGame3.applyCampaignMissionArenaModifiers uses the full authored
    // route, even when a new attempt starts from a later checkpoint.
    g.time=Math.max(150*60,90*60+phases.reduce((sum,p)=>sum+p.targetTicks,0));
    const reserve=!bossPhase(phases[g.phase])&&phases.slice(g.phase+1).some(bossPhase);
    if(reserve)for(const b of g.foes)if(b.boss){b.reserved=true;b.respawn=Infinity;}
    formation(g);
    prepareArena(g);
    this.open();
  }
  open(){
    const g=this.g,p=g.e.phases[g.phase];
    g.goal=p.label;g.objective=p.objective;g.total=Math.max(1,p.targetCount);
    g.phaseTime=g.count=g.charge=0;g.contested=false;g.hold=g.tuning.hold;
    g.timed=timed.includes(p.objective)&&p.targetTicks>0;
    g.phaseLimit=g.timed?g.tuning.ticks[g.phase]:Infinity;
    if(g.finalCore)openFinale(g);
    if(bossPhase(p))this.release();
    this.marker();
  }
  release(){
    const g=this.g,{left,right}=bounds(g.arena);
    const reserve=g.foes.filter(b=>b.reserved);
    if(!reserve.length)return;
    for(const b of reserve){
      b.reserved=false;b.respawn=0;
      position(g.arena,b,g.arena.island?left+.7*(right-left):1200);
      g.emit('spawn',b);g.emit('call',b,b.title+' enters');
    }
    g.addToKillFeed(reserve.length===1?'BOSS ENTERS: the commander takes the field.':
      'BOSSES ENTER: the commanders take the field.');
    impact(g,18,.62,.76,.02);
  }
  marker(){
    const g=this.g,{left,right}=bounds(g.arena),exit=g.objective==='reach-exit';
    g.targetPoint=null;
    if(!exit&&!['capture','hold-zone'].includes(g.objective))return;
    const desired=exit?right-180:left+(right-left)*(g.total===1?.5:.24+.52*g.count/(g.total-1));
    g.targetPoint={...anchor(g.arena,desired),action:'touch',caption:exit?'EXIT':'HOLD'};
  }
  input(b,o){
    const g=this.g;
    if(b.frontline===false)return 0;
    if(o!==g.ghost)return g.cpu(b,o);
    if(b.side||!g.targetPoint||b.held||b.stun)return 0;
    if(b.ledge)return g.cpu(b,g.targetPoint);
    return objective(g,b,g.targetPoint)??0;
  }
  before(){
    const g=this.g;
    updateArena(g);
    if(g.finalCore)coalitionTick(g);
  }
  tick(){
    const g=this.g,m=g.targetPoint,p=g.objective;
    const allies=[g.birds[0],...g.friends].filter(active);
    if(!allies.length){g.finish(false,'The allied flock was defeated');return;}
    const enemies=g.foes.filter(b=>!b.reserved),gone=!enemies.some(active);
    if(g.finalCore&&g.phase===2){
      if(gone&&relayCleared(g))this.advance();
      return;
    }
    if(p==='protect'&&g.friends.length&&!g.friends.some(active)){
      g.finish(false,'Your protected flock fell');return;
    }
    if(p==='survive'){if(g.phaseTime>=g.phaseLimit)this.advance();return;}
    if(p==='protect'&&g.phaseTime>=g.phaseLimit||p==='gauntlet'&&gone||p==='elimination'&&gone){
      this.advance();return;
    }
    if(m){
      const nearby=(b,r)=>active(b)&&Math.abs(b.x-m.x)<=r&&Math.abs(b.y-40*bodyScale(b)-m.y+110)<=210;
      const inside=allies.some(b=>nearby(b,145));
      if(p==='reach-exit'&&inside){this.advance();return;}
      if(g.phaseTime>g.phaseLimit){g.finish(false,'Objective timed out');return;}
      if(p!=='reach-exit'){
        g.contested=enemies.some(b=>nearby(b,175));
        if(inside&&!g.contested)g.charge++;
        else if(!inside)g.charge=Math.max(0,g.charge-1);
        if(g.charge>=g.hold){
          g.charge=0;g.count++;g.emit('spawn',allies[0],'',m.x,m.y-70);
          if(g.count>=g.total){this.advance();return;}
          this.marker();
        }
      }
    }
    if(p==='boss-phases'){
      const boss=enemies.reduce((best,b)=>!best||b.hp>best.hp?b:best,null);
      if(!boss||!active(boss)){this.advance();return;}
      const segment=Math.min(g.total-1,Math.floor(boss.percent/boss.hp*g.total));
      if(segment>g.count){
        g.count=segment;
        if(g.finalCore)duelSegment(g,boss,segment);
        else{
          g.addToKillFeed('BOSS PHASE '+(segment+1)+': the Crown changes its attack pattern.');
          g.arena.stage.shakeIntensity=Math.max(g.arena.stage.shakeIntensity,14+segment*3);
        }
      }
      if(g.count>=Math.max(1,g.total-1)&&g.e.phases.slice(g.phase+1).some(bossPhase)){
        this.advance();return;
      }
    }
    // A withheld commander has never entered combat. It cannot trigger
    // early completion of a capture phase on an otherwise empty map.
    if(enemies.length&&gone)this.advance();
  }
  advance(){
    const g=this.g;
    if(g.phase===g.e.phases.length-1){g.finish(true,'Mission complete');return;}
    if(g.finalCore&&g.phase===3&&!active(g.birds[0])){g.finish(false,'The last wing fell');return;}
    if(g.e.phases[g.phase].checkpoint)g.checkpoint++;
    g.phase++;g.echo=0;
    if(g.finalCore&&g.phase===4)this.duel();
    this.open();assist(g,true);
    g.addToKillFeed('CHECKPOINT: '+g.goal);
    g.phaseBeat=g.phase;
  }
  duel(){
    const g=this.g,p=g.birds[0];
    g.plan={...g.plan,stage:'variant-null-rock-duel',allies:[],waves:[g.e.enemies]};
    // The duel clears existing summons, but the mission's swarm keeps aging.
    const elapsed=g.arena.stage.suddenFrames;
    g.arena=new Arena(g.plan.stage,g.seed);
    g.arena.stage.suddenFrames=elapsed;
    g.birds=[p];g.friends=[];g.forts=[null];g.stats.length=1;
    g.items=[];g.objects=[];g.shots=[];g.shocks=[];
    p.percent=Math.min(p.percent,p.hp*.28);
    Object.assign(p,{held:0,move:null,lock:null,stun:0,ledge:0,edge:null,hang:0,launched:false,skip:null,projectedKo:null});
    g.waves=[[g.add(g.e.enemies[0],1,0)]];
    g.keys=g.birds.map(b=>b.key);
    g.addToKillFeed('FINAL DUEL: The charge is live. Defeat The Null Rock directly.');
    impact(g,34,.92,.56);
  }
}
