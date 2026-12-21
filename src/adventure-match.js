// Additional stage objects in the desktop encounter definitions share the
// stage catalog's coordinate system. The web arena is centered on its deck.
function vents(m,points){
  for(const [x,y,w] of points)m.arena.vents.push({x:x-3000+w/2,y:y-m.arena.origin,w});
}
export function prepareBattle(m){
  const {arena:a,e,foes}=m;
  vents(m,e.vents||[]);
  for(const [x,y,speed] of e.nectar||[])a.nectar.push({x:x-3000,y:y-a.origin,speed,cool:0});
  for(const [x,y,type] of e.items||[]){
    const kind=type==='health'?'heal':type;
    m.items.push({x:x-3000,y:y-a.origin+47,kind,life:e.timerFrames});
  }
  if(e.crows)m.flock(e.alliedCrows?m.birds[0]:foes[0],e.crows);
  if(e.finale==='united'){
    // Spread the original supporting cast over three rows on the left.
    const floor=a.starts[0].floor;
    for(const [i,b] of m.friends.entries()){
      b.x=Math.max(floor.left+55,a.starts[0].x-118-Math.floor(i/3)*124+(i%3)*32);
      if(i%3){b.y-=145*(i%3);b.floor=null;}
    }
    m.darkWave=220;
    foes[0].size=1.95;
  }
  if(e.finale==='stormglass')foes[0].ult=70;
}

export function useItem(m,b,kind){
  m.pickup(b,{neon:11,thermal:13,'vine-grapple':16}[kind]);
  switch(kind){
    case 'heal':b.percent=Math.max(0,b.percent-32);break;
    case 'speed':case 'neon':b.haste=195;break;
    case 'vine-grapple':b.buffs??={};b.buffs.Vine=480;break;
    case 'thermal':
      b.floor=null;b.vy=-28;b.double=b.canRise=true;
      break;
    case 'shrink':case 'titan':
      b.size=kind==='titan'?1.4:.68;b.sizeTime=240;
      if(kind==='shrink')b.haste=240;
      break;
    case 'rage':b.rage=240;break;
    case 'overcharge':b.ult=100;break;
    default:b.ult=Math.min(100,b.ult+35);
  }
  const pickup={heal:'grabbed HEALTH! +32 HP',speed:'got SPEED BOOST!',neon:'grabbed NEON BOOST! HYPERSPEED!',
    'vine-grapple':'grabbed VINE GRAPPLE! One summoned swing!',thermal:'rides a THERMAL! SOARING!',
    rage:'is ENRAGED!',titan:'entered TITAN FORM!',shrink:'SHRANK!',overcharge:'got OVERCHARGE!'};
  m.addToKillFeed(m.feedName(b)+' '+(pickup[kind]||'grabbed ULTIMATE! +35%'));
  m.emit('spawn',b);
}

const united=[
  [1,'Sky Wing',0,150,18],[.84,'Void shell'],[.78,'Ember Choir',65,180,20],
  [.66,'Void shell II'],[.62,'The Crown goes feral'],[.56,'Ground Ring',0,200,28],
  [.50,'True Null Rock',108,240],[.36,'Shadow Flock',58,220,16],
  [.24,'Divine shell'],[.16,'All Wings',74,300,36]
];
const tempest=[
  [1,'The weather forge',0,120],[.74,'Falcon opens a lane'],
  [.46,'Live supercell'],[.24,'Last pass',90,180],[.10,'One more hit']
];

function rally(m,floor,frames){
  for(const b of m.birds)if(!b.side&&b.stocks){
    b.haste=frames;b.ult=Math.min(100,b.ult+frames*.6);
    b.percent=Math.min(b.percent,Math.max(0,b.hp-floor));
  }
}
function unleash(boss,power,speed){
  boss.cooldown={};boss.stun=0;boss.ult=100;
  boss.profile.dealt*=power;boss.profile.speed*=speed;
}

// Both finales use health thresholds. Test each event once, including
// thresholds crossed by several allied hits during the same simulation tick.
export function finaleTick(m,boss){
  const ratio=1-boss.percent/boss.hp,storm=m.e.finale==='stormglass';
  const ally=m.birds.find(b=>!b.side&&b.stocks);
  const drop=(...kinds)=>kinds.forEach((kind,i)=>m.supply(kind,m.arena.center+420*(i-(kinds.length-1)/2)));
  for(const [at,name,floor,frames,damage] of storm?tempest:united){
    if(ratio>at||m.alerts.has(name))continue;
    m.alerts.add(name);m.announce(name);
    if(frames)rally(m,floor,frames);
    if(damage){boss.percent+=damage;boss.flash=9;boss.vy=-9;boss.floor=null;}
    switch(name){
      case 'Sky Wing':
        vents(m,[[1200,1880,460],[3000,1780,520],[4580,1880,460]]);
        drop('speed','thermal','neon');break;
      case 'Ember Choir':drop('heal','rage','overcharge');break;
      case 'Ground Ring':drop('titan','heal','overcharge');break;
      case 'Shadow Flock':m.flock(ally,6);break;
      case 'All Wings':m.flock(ally,10);drop('heal','speed','rage','overcharge','titan');break;
      case 'The Crown goes feral':
        unleash(boss,1.28,1.12);m.flock(boss,5);m.darkWave=170;break;
      case 'True Null Rock':
        boss.title=name;boss.ascended=true;boss.size*=1.18;unleash(boss,1.34,1.18);
        boss.invuln=220;m.emit('spawn',boss);break;
      case 'Void shell':case 'Void shell II':case 'Divine shell':
        boss.invuln=at===.84?135:at===.66?153:189;
        boss.stun=0;boss.vx*=.35;m.emit('spawn',boss);break;
      case 'Falcon opens a lane':
        vents(m,[[1700,m.arena.origin-120,240],[4300,m.arena.origin-120,240]]);
        drop('speed');m.flock(ally,2);break;
      case 'Live supercell':unleash(boss,1.12,1.06);drop('heal','overcharge');break;
      case 'Last pass':m.flock(ally,4);m.flock(boss,4);break;
      case 'One more hit':drop('titan');break;
    }
  }
  if(!storm&&--m.darkWave<=0){
    m.flock(boss,ratio<=.36?8:ratio<=.6?5:3);
    m.darkWave=ratio<=.18?120:ratio<=.36?160:ratio<=.6?210:280;
  }
}
