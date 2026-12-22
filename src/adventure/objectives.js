// The goals describe the authored fights. Stage interactions give an
// advantage, while the last surviving fighter or team wins the battle.
const orders={
  main:[
    'Outfly Neon Hummingbird on the rooftops',
    'Win Eagle’s trust above the cliffs',
    'Drive off the Carrion Scout and dodge the crows',
    'Defeat Night Bat to enter the vault',
    'Break through Razorwing’s ambush',
    'Recover the Echo Shard from the lieutenant',
    'Intercept Storm Falcon before the shard escapes',
    'Stop the Shard Thief at the lower spires',
    'Defeat the Vulture Regent on the upper spires',
    'Break past the Gate Shoebill',
    'Fight through the Fog Priest’s illusions',
    'Awaken the Beacon by defeating Ashen Phoenix',
    'Silence the Crystal Echo’s false signal',
    'Stop the Signal Cutter from severing the relay',
    'Protect the Beacon from the Carrion Regent',
    'Recover the relay shard from Volt Titmouse',
    'Win the oath duel against Iron Turkey',
    'Defeat Titan Pelican to take the keeper’s oath',
    'Beat Echo Pigeon in the rooftop mirror duel',
    'Defeat Echo Shard amid the cave swarm',
    'Defeat Old Sparrow and free the light',
    'Intercept the Harbinger Raven',
    'Break through the Remnant Warden',
    'Defeat Void Raven to share the Beacon',
    'Hold the storm gate with Sky King',
    'Crack Null Roc’s armor with Eagle and Phoenix',
    'Unite the flock and destroy The Null Rock'
  ],
  tempest:[
    'Seize the cannon lane and defeat Harbor Razorbill',
    'Win the reed channels from Mire Shoebill',
    'Beat Gale Falcon in the weather lane',
    'Silence the false harbor distress signal',
    'Stop the handoff with Harbor Razorbill',
    'Defeat Penguin to open the frozen cargo lane',
    'Intercept the courier above the relay needles',
    'Break the Undertow Seer’s ritual',
    'Sink the dreadnought and defeat its escort',
    'Break through Crown Raven’s screen',
    'Silence the Floodline Seer',
    'Defeat the Stormglass King with Gale Falcon'
  ],
  pigeon:['Defend your rooftop against the courier','Survive Iron Turkey’s slams and win the duel',
    'Outmaneuver Cliff Razorbill','Defeat Canopy Vulture and end the ring'],
  bat:['Defeat Stone Shoebill in the cavern','Outfly Tunnel Titmouse','Dethrone Abyss Vulture'],
  pelican:['Catch the courier in the storm vents','Defeat both bruisers with Echo Bat',
    'Break all three enforcers in the thermal lanes','Defeat the Swarm Warden amid seven crows',
    'Bring down Storm Vulture and Opium Seer']
};

export const objectiveFor=run=>orders[run.route][run.index];
export function battleAdvice(e){
  if(e.finale==='united')return 'Four shells protect the core. Regroup with the flock during each shield.';
  if(e.finale==='stormglass')return 'Watch for Falcon’s vents and the convoy’s last pass. The King grows stronger below 46% HP.';
  if(e.stage==='variant-titan-dock')return 'Press Attack or Special by the top lever to aim the ship’s cannon.';
  if(e.allies?.length)return 'Your allies can finish the fight if you fall.';
  if(e.crows)return 'Crows can be knocked away. Defeat the rival to clear the fight.';
  if(e.enemies.length>1)return 'One life. Defeat all '+e.enemies.length+' opponents.';
  return 'One life. Win by knockout or drain your rival’s HP.';
}

export function objectiveStatus(g){
  const stage=g.arena.stage,playing=!!g.birds[0].stocks;
  const rivals=g.foes.filter(b=>b.stocks>0),left=rivals.length,team=g.friends.filter(b=>b.stocks>0).length;
  let goal=g.goal;
  if(playing&&left===1&&g.foes.length>1)
    goal='Defeat '+rivals[0].title.replace(/^(Enemy|Rival): /,'');
  else if(playing&&left&&g.friends.length&&!team)
    goal='Defeat '+rivals.map(b=>b.title.replace(/^(Enemy|Rival): /,'')).join(' and ');
  if(g.e.finale==='united'){
    const boss=g.foes[0],shield=g.adventure.shieldFrames;
    if(playing){
      if(shield>0)goal=(boss.ascended?'Divine shell':'Void shell')+'  •  Dodge for '+(Math.ceil(shield/6)/10).toFixed(1)+'s';
      else goal=boss.ascended?'Strike the exposed core':'Break through the armor';
    }
    return [goal,'Allies airborne '+team+' / '+g.friends.length+'  •  '+g.adventure.event];
  }
  if(g.e.finale==='stormglass')return [playing&&!team?'Defeat the Stormglass King':goal,g.adventure.event];
  if(g.arena.data.base==='dock'){
    const tip=stage.dockShipBomb?(stage.dockShipBomb.fired?'Cannonball in flight':'Cannon locked on'):
      stage.dockLeverCooldown>0?'Cannon reloading '+Math.ceil(stage.dockLeverCooldown/60)+'s':'Top lever • Attack or Special';
    return [goal,tip+(g.foes.length>1?'  •  '+left+(left===1?' enemy':' enemies'):'')];
  }
  if(g.foes.length>1){
    const target=g.run.route==='pelican'&&g.run.index===4?'Bosses':'Opponents';
    return [goal,target+' left '+left+' / '+g.foes.length+
      (g.friends.length?'  •  Team '+(team+Number(playing))+' / '+(1+g.friends.length):'')];
  }
  if(g.run.route==='pelican'&&g.run.index===3){
    const count=g.adventure.crows;
    return [playing?'Defeat the Swarm Warden':goal,'Abyss Lockdown  •  '+count+(count===1?' crow':' crows')];
  }
  if(g.friends.length)return [goal,'Allies airborne '+team+' / '+g.friends.length];
  return [goal,null];
}
