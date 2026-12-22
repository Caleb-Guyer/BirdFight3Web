import {clips} from '../audio/desktop.js';
// A few Classic encounters alter the selected stage before fighters spawn.
// Always leave the shared stage catalog intact for the next match.
export function encounterLayout(stage,style){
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
const zones=[1650,3000,4350];

export function updateEncounter(stage,g){
  const stocks=stage.enemyStockCount(),player=g.birds[0],t=g.ticks,x=player.x+3000;
  switch(g.e.style){
    case 'last-sun-boss':{
      const melt=Math.min(2,3-stocks);
      if(melt>(stage.melted||0)){
        stage.removePlatforms(p=>stage.classicLastIceMeltPlatforms.slice(0,2*melt).includes(p));
        stage.melted=melt;
      }
      break;
    }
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
    case 'devourer-boss':
      if(stocks<=1&&!stage.classicDevourerFinalPhaseActive){
        stage.classicDevourerFinalPhaseActive=true;
        stage.removePlatforms(p=>p.x===720||p.x===3930);
        stage.shakeIntensity=20;
        g.sounds.vary(clips.hugewaveClip,.72,.70,.014);
      }
      break;
    case 'broodbreaker-boss':
      if(stocks<=1&&!stage.classicBroodbreakerFinalPhaseActive){
        stage.classicBroodbreakerFinalPhaseActive=true;
        stage.classicDawnBells=[[1520,1640],[3000,1260],[4480,1640]].map(([x,y])=>({x,y,lit:false}));
      }
      if(stage.classicBroodbreakerFinalPhaseActive&&!stage.classicBroodbreakerEclipseBroken){
        for(const bell of stage.classicDawnBells)if(!bell.lit){
          for(const chick of stage.fx.chickMinions){
            if(chick.owner?.web!==player||chick.thrownFrames<=0||chick.life<=0)continue;
            if(Math.hypot(chick.x+chick.width/2-bell.x,chick.y+chick.height/2-bell.y)<=165){
              bell.lit=true;
              g.sounds.vary(clips.steamAchievementClip,.56,.92+stage.classicDawnBells.filter(b=>b.lit).length*.18,.012);
              chick.followingOwner=true;chick.target=null;break;
            }
          }
        }
        if(stage.classicDawnBells.every(b=>b.lit)){
          stage.classicBroodbreakerEclipseBroken=true;
          stage.firstClassicEnemyWithStocks()?.applyStun(42);
        }
      }
      break;
    case 'long-winter-boss':
      if(stocks<=2&&!stage.blizzard){
        stage.blizzard=true;
        for(const x of [1580,4420])g.arena.vents.push({x:x-3000,y:1980-g.arena.origin,w:300});
        stage.syncNodes();
      }
      break;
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
    case 'still-king-boss':{
      const early=stocks===3,bolts=stage.classicRoadrunnerBoltCount();
      const count=Math.max(0,3-Math.floor(bolts/2));
      if(early?Math.abs(x-(900+t*5%4200))<=190:zones.some((z,i)=>i<count&&Math.abs(x-z)<=330)){
        player.vx*=early?.98:.955;
        player.momentum=Math.max(0,player.momentum-(early?.18:.55));
      }
      if(stocks===1&&(stage.collapsedRoads||0)<4&&t>=(stage.nextFall||0)){
        const ledge=stage.platforms.find(p=>p.w<800&&p.y<1900);
        if(ledge){
          stage.removePlatforms(p=>p===ledge);
          stage.collapsedRoads=(stage.collapsedRoads||0)+1;
          stage.nextFall=t+300+bolts*24;
        }
      }
      break;
    }
  }
}
