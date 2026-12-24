import {bodyScale} from './hitboxes.js';

// BirdGame3.positionBattlefieldSpawns works in world coordinates. Subtract
// the arena origin once, at the midpoint between the fighter's feet.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const center=(i,n,l,r)=>n===1?(l+r)/2:l+(r-l)/(n-1)*i;

function point(a,x,y,right=true){
  x=Math.round((x-3000)*1e9)/1e9;y-=a.origin;
  // A split deck can leave a fighter in the air. Don't snap to the next
  // platform below the authored spawn or to a platform across the gap.
  const floor=a.floors.find(p=>p.y===y&&x>=p.left&&x<=p.right)??null;
  return {x,y,floor,facing:right?1:-1};
}

function rooftops(a,sides){
  const roofs=a.stage.platforms.filter(p=>p.signText&&p.w>=560).sort((p,q)=>p.x-q.x);
  if(sides.length<2||sides.length>roofs.length)return;
  const teams=new Map();
  sides.forEach((side,i)=>{
    if(!teams.has(side))teams.set(side,[]);
    teams.get(side).push(i);
  });
  if(teams.size>=2&&teams.size<sides.length){
    const slots=[];
    let index=0;
    for(const team of teams.values()){
      const {x,y,w}=roofs[index],margin=Math.min(110,w*.16);
      team.forEach((slot,i)=>{
        slots[slot]=point(a,center(i,team.length,x+margin,x+w-margin),y,index<teams.size*.5);
      });
      index++;
    }
    return slots;
  }
  return sides.map((_,i)=>point(a,roofs[i].x+roofs[i].w/2,roofs[i].y,i<(sides.length-1)*.5));
}

export function deckBounds(a){
  const s=a.stage,left=s.battlefieldIslandX-3000;
  return {left,right:left+s.battlefieldIslandW};
}

export function openingSlots(a,sides){
  const n=sides.length,s=a.stage;
  if(a.key==='variant-rooftop-relay'){
    const slots=rooftops(a,sides);
    if(slots)return slots;
  }
  if(a.key==='main-dock'){
    const left=Math.ceil(n/2);
    return sides.map((_,i)=>i<left?point(a,center(i,left,1080,2200),2260):
      point(a,center(i-left,n-left,3400,4600),2180));
  }
  const island=a.island||a.key==='variant-rooftop-relay';
  let l=a.key==='main-desert'?360:420,r=6000-l,y=2400;
  if(island){
    // The playfield spans multiple platforms on Harvest Tribunal and
    // Worldseam. Prison's platform extends beyond both world edges.
    const x=s.battlefieldIslandX,w=s.battlefieldIslandW;
    const margin=clamp(w*.15,120,220);
    l=x+margin;r=x+w-margin;y=s.battlefieldIslandY;
  }
  const span=r-l,inset=island&&n>2?Math.min(180,span*.04):clamp(span*.34,140,span*.45);
  return sides.map((_,i)=>point(a,center(i,n,l+inset,r-inset),y));
}

// Desktop allocates ally slots before opponents. Preserve the web IDs for
// targeting, save data and scripts, and place only the initial active wave.
export function formation(g){
  const roster=[g.birds[0],...g.friends,...g.foes].filter(b=>!b.reserved);
  const slots=openingSlots(g.arena,roster.map(b=>b.side));
  roster.forEach((b,i)=>Object.assign(b,slots[i],{vx:0,vy:0}));
}

// Guided lessons override the regular Training formation after map generation.
const lessonOffsets={
  STAGE_CONTROL:[-240,240],DAMAGE_AND_CHARGE:[-160,120],ROADRUNNER_DRILL:[-230,150],
  DEFENSE_AND_PUNISH:[-90,90],GRABS_AND_THROWS:[-74,74],FINAL_PRACTICE:[-210,210],
  BAT_DRILL:[-110,20]
};
export function guidedFormation({arena:a,birds:[player,dummy],lesson:{id}}){
  let primary,hang,rank=-Infinity,hangRank=-Infinity;
  for(const p of a.stage.platforms){
    if(p.w<=0||a.key==='main-cave'&&p.y<=1&&p.h>=60&&p.w>=5990)continue;
    const dx=Math.abs(p.x+p.w/2-3000),score=p.w*1.8-dx*.18-p.y*.02;
    if(score>rank){rank=score;primary=p;}
    if(id!=='BAT_DRILL'||p.w<240||p.y<=1||p.y>=2220)continue;
    const perch=p.w-dx*.34-Math.abs(p.y-1900)*.2;
    if(perch>hangRank){hangRank=perch;hang=p;}
  }
  if(!primary)return;
  const {x,y,w}=primary,mid=x+w/2;
  const [l,r]=lessonOffsets[id]||[-150,130];
  let px=mid+l,dx=mid+r,py=y;
  if(hang){
    px=hang.x+hang.w/2-35;dx=px+50;
    py=hang.y+hang.h+4+80*bodyScale(player);
  }else if(id==='RECOVERY_AND_LEDGE'){
    px=x+w*.22;py=y+160+80*bodyScale(player);dx=mid+220;
  }else if(id==='RING_OUT'){
    px=x+w-220;dx=x+w-80;
  }
  Object.assign(player,point(a,px,py,px<=dx));
  Object.assign(dummy,point(a,dx,y,dx>px));
}
