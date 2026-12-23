import {Canvas,Color} from './canvas.js';
import {Particle} from './cues.js';

const bronze=Color.web('#B8860B');
const colors={Health:Color.RED,Speed:Color.CYAN,Rage:Color.ORANGE,Shrink:Color.PURPLE,
  Neon:Color.MAGENTA.brighter(),Vine:Color.LIMEGREEN.brighter(),
  Thermal:Color.GOLD.brighter(),Overcharge:Color.DEEPSKYBLUE.brighter(),Titan:bronze};

// BirdGame3.drawPowerUpSprite at the desktop combat scale. The floating
// sprite moves independently of the pickup's stationary collision box.
export function drawPickups(ctx,items,time){
  ctx.save();
  const g=new Canvas(ctx);
  for(const {x,y,kind} of items){
    const color=colors[kind];
    g.save();g.translate(x,y+Math.sin(time*6)*10);g.scale(.8,.8);
    g.setFill(color.deriveColor(0,1,1,.22));g.fillOval(-44,-44,88,88);
    g.setStroke(Color.WHITE.deriveColor(0,1,1,.8));g.setLineWidth(2.2);g.strokeOval(-31,-31,62,62);
    g.setStroke(Color.WHITE);g.setLineWidth(2);
    switch(kind){
      case 'Health':
        g.setFill(Color.rgb(210,20,20));g.fillOval(-22,-22,44,44);
        g.setFill(Color.WHITE);g.fillRoundRect(-6,-16,12,32,6,6);g.fillRoundRect(-16,-6,32,12,6,6);
        break;
      case 'Speed':
        g.setFill(Color.CYAN.brighter());
        g.fillPolygon([-20,-2,-20],[-14,0,14],3);g.fillPolygon([-2,16,-2],[-14,0,14],3);
        g.strokeLine(-26,-18,-10,-18);g.strokeLine(-26,18,-10,18);
        break;
      case 'Rage':
        g.setFill(Color.ORANGERED);
        g.fillPolygon([-18,-6,-2,4,16,6,-2],[18,2,12,-14,4,0,18],7);
        g.setStroke(Color.YELLOW);g.strokeLine(-14,18,12,-8);
        break;
      case 'Shrink':
        g.setStroke(Color.MEDIUMPURPLE.brighter());g.setLineWidth(3);g.strokeOval(-18,-18,36,36);
        g.setFill(Color.MEDIUMPURPLE.brighter());
        for(let i=0;i<4;i++){g.fillPolygon([-24,-12,-12],[0,-6,6],3);g.rotate(90);}
        break;
      case 'Neon':
        g.setStroke(color);g.setLineWidth(3);
        for(let i=0;i<6;i++){g.strokeLine(0,0,22,0);g.rotate(60);}
        g.setFill(Color.CYAN);g.fillOval(-8,-8,16,16);
        break;
      case 'Vine':
        g.setStroke(color);g.setLineWidth(4);g.strokeOval(-15,-15,30,30);
        g.strokeLine(10,10,22,22);
        g.setFill(Color.FORESTGREEN);g.fillOval(18,20,10,10);
        break;
      case 'Thermal':
        g.setFill(Color.GOLD);
        g.fillPolygon([-14,0,14],[6,-16,6],3);g.fillPolygon([-10,0,10],[18,0,18],3);
        g.strokeLine(0,20,0,-22);
        break;
      case 'Overcharge':
        g.setFill(color);g.fillPolygon([-10,2,-2,12,0,4],[-18,-3,-3,18,4,4],6);
        g.strokeLine(-20,-14,-10,-14);g.strokeLine(12,14,22,14);
        break;
      case 'Titan':
        g.setFill(bronze);g.fillRoundRect(-16,-20,32,40,10,10);
        g.setStroke(Color.GOLD.brighter());g.setLineWidth(2.6);g.strokeRoundRect(-16,-20,32,40,10,10);
        g.setFill(Color.WHITE);g.fillPolygon([-3,3,3,8,0,-8,-3],[-14,-14,-2,-2,12,-2,-2],7);
        break;
    }
    g.restore();
  }
  ctx.restore();
}

// Each burst uses the particle stream so visuals cannot affect combat rolls.
const bursts={Thermal:[100,Color.GOLD,8,18,10],Overcharge:[65,Color.DEEPSKYBLUE,8,16,7],
  Titan:[80,Color.GOLDENROD,6,13,5],Neon:[80,Color.MAGENTA,10,20,8],Vine:[80,Color.LIMEGREEN,8,16,6]};
export function pickupParticles(w,b,kind,item){
  const a=w.players[b.id];
  function spray(x,y,count,color,min,range,lift){
    for(let i=0;i<count;i++){
      const angle=w.nextParticleRandom()*2*Math.PI;
      const speed=range?min+w.nextParticleRandom()*range:min;
      const tint=color===Color.MAGENTA&&w.nextParticleRandom()>=.5?Color.CYAN:color;
      w.particles.push(new Particle(x,y,Math.cos(angle)*speed,Math.sin(angle)*speed-lift,tint.brighter()));
    }
  }
  const burst=bursts[kind];
  if(burst)spray(a.x+40,a.y+40,...burst);
  const x=item?item.x+3000:a.bodyCenterX(),y=item?item.y+w.origin:a.bodyCenterY();
  spray(x,y,30,colors[kind],8,0,4);
}
