import {clips} from '../audio/desktop.js';

// Map generation in setupMatchArenaGeometry and setupVibrantJungleArena.
// Replace only the randomized platforms, preserving desktop insertion order
// for platform selection and keeping the shared catalog immutable.
const orchids=[
  [520,1640,220],[1040,1280,190],[1540,840,210],[2140,1680,180],
  [2480,1150,240],[2980,690,220],[3360,1420,200],[3860,940,230],
  [4320,1640,200],[4680,1220,210],[5180,860,220],[5460,1540,180]
];
function dailyLayout(stage,map){
  const roll=()=>map.nextDouble();
  switch(stage.key){
    case 'main-forest':{
      const surfaces=stage.surfaces.slice(0,-25);
      for(let i=0;i<25;i++)surfaces.push([300+roll()*5400,800+roll()*1400,200+roll()*400,30]);
      return {...stage,surfaces};
    }
    case 'main-cave':{
      const surfaces=stage.surfaces.slice(0,-20);
      for(const x of [650,1300,2050,2800,3550,4300,5050,5650])surfaces.push([x-140,240+roll()*300,280,34]);
      for(let i=0;i<12;i++)surfaces.push([260+i*470+roll()*120,500+roll()*1500,220+roll()*180,30]);
      return {...stage,surfaces};
    }
    case 'main-vibrant-jungle':{
      const surfaces=stage.surfaces.slice(),nectar=[];
      orchids.forEach(([x,y,w],i)=>{
        x+=(roll()-.5)*36;y+=(roll()-.5)*30;w+=(roll()-.5)*40;
        surfaces[27+i]=[x,y,w,38];
        if(i%3!==1)nectar.push([x+w/2,y-36,i%2===0]);
      });
      nectar.push(...stage.nectar.slice(-3));
      return {...stage,surfaces,nectar};
    }
    default:return stage;
  }
}

// Some solo encounters alter the selected stage before fighters spawn.
// Always leave the shared stage catalog intact for the next match.
export function encounterLayout(stage,style,map){
  if(style==='daily')return dailyLayout(stage,map);
  // Flock Run keeps the guardian platforms but selects the original base map
  // for collisions, environmental hazards, and the scenery behind them.
  if(style==='flock-guardian'){
    if(stage.key==='variant-ashfall-rebirth')return {...stage,base:'cave'};
    if(stage.key==='variant-titan-dock')return {...stage,base:'battlefield'};
  }
  if(style==='adventure-crown')return {...stage,surfaces:[
    [2070,2280,1860,86],[2190,2070,420,46],[3390,2070,420,46],
    [2720,1870,560,52],[2430,1630,280,38],[3290,1630,280,38]
  ]};
  if(style==='story-coalition')return {...stage,vents:[],surfaces:[
    [180,2290,5640,112],...[420,1640,2860,4080].map(x=>[x,1975,920,46]),
    [1030,1650,1080,48],[2460,1570,1080,48],[3890,1650,1080,48],[2410,1250,1180,52]
  ]};
  if(style==='still-king-boss')return {...stage,
    surfaces:[[900,2060,4200,112],[420,2225,520,64],[5060,2225,520,64],
      [1250,1700,650,48],[2130,1430,620,46],[3250,1430,620,46],[4100,1700,650,48]],
    vents:[[560,2195,250],[5190,2195,250]]};
  if(style==='redline-run')return {...stage,vents:[]};
  if(style==='bonus-relay'&&stage.key==='main-ashfall-cathedral')return {...stage,
    surfaces:[...stage.surfaces,[1820,1652,320,32],[2840,1562,320,32],[3860,1652,320,32]]};
  return stage;
}

const checkpoints=[1250,2350,3600,4650];

export function updateEncounter(stage,g){
  const player=g.birds[0],t=g.ticks,x=player.x+3000;
  switch(g.e.style){
    case 'blightwing-boss':{
      if(t%420===0&&!stage.classicClosedHeartbloomPetal){
        const petal=stage.platforms[(t/420)%stage.platforms.length];
        stage.classicClosedHeartbloomPetal=petal;
        stage.closedSupport=stage.fx.platforms.find(p=>p.ref===petal.ref);
        stage.removePlatforms(p=>p===petal);
      }else if(t%420===150&&stage.classicClosedHeartbloomPetal){
        const petal=stage.classicClosedHeartbloomPetal,index=petal.ref.surface;
        stage.platforms.splice(index,0,petal);
        g.arena.floors.splice(index,0,petal.ref);
        stage.fx.platforms.splice(index,0,stage.closedSupport);
        stage.classicClosedHeartbloomPetal=stage.closedSupport=null;
      }
      break;
    }
    case 'bonus-relay':
      if(g.arena.key==='main-ashfall-cathedral'&&t%900===0){
        const ledge=[1820,3860,2840][t/900-1];
        stage.removePlatforms(p=>p.x===ledge&&p.w===320);
      }
      break;
    case 'redline-run':
      if(player.y+stage.origin-40>2580){
        Object.assign(player,{x:Math.max(420,stage.classicRoadrunnerCheckpointX-90)-3000,y:g.arena.main.y,
          vx:4.5,vy:0,facing:1,floor:g.arena.main});
      }
      for(const mark of checkpoints)if(x>=mark&&stage.classicRoadrunnerCheckpointX<mark){
        stage.classicRoadrunnerCheckpointX=mark;
        g.checkpoints=(g.checkpoints||0)+1;
        g.sounds.vary(clips.swingClip,.34,1.42,.014);
        stage.removePlatforms(p=>p.w<800&&p.x+p.w<mark-420);
      }
      if((x>=1700&&x<=2050||x>=3850&&x<=4180)&&stage.players[0].horizontalInputDirection()>0)
        player.vx=Math.min(17.5,player.vx+.22);
      if(Math.abs(x-(850+t*7%4500))<105&&stage.players[0].bodyCenterY()>1350){
        player.vx=Math.min(18,player.vx+.28);player.vy=Math.min(player.vy,-5.8);player.floor=null;
      }
      break;
  }
}
