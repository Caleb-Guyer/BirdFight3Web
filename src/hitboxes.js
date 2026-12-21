// Coordinates use the midpoint between a fighter's feet and half-extents.
// Keep collision, stage interactions and Training overlays in the same space.
export function bodyScale(b){
  return (b.size||1)*({pelican:1.20,goose:1.16,kiwi:1.08}[b.key]||1);
}
export function normalBox(b,m=b.move){
  const s=bodyScale(b),p=m.data;
  const box={x:b.x+p.x*b.facing*s,y:b.y+(p.y-40)*s,
    w:p.width*s*(1+.16*m.charge),h:p.height*s*(1+.12*m.charge)};
  if(b.nullRock){
    box.x+=b.facing*58*s*.88;box.y-=60*s*.08;
    box.w*=.86;box.h*=.88;
  }
  return box;
}
export function grabBox(b){
  const s=bodyScale(b);
  return {x:b.x+26*b.facing*s,y:b.y-40*s,w:50*s,h:44*s};
}
export function overlaps(box,o){
  const r=40*bodyScale(o);
  const x=o.nullRock?58*bodyScale(o):r,y=o.nullRock?60*bodyScale(o):r;
  return Math.abs(o.x-box.x)<=box.w+x&&Math.abs(o.y-r-box.y)<=box.h+y;
}
