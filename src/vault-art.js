import {Canvas} from './art/canvas.js';
import {Scene} from './art/desktop.js';
import {CrowMinion} from './specials/desktop.js';
import {seeded} from './specials/support.js';

const paths={
  fighters:'M4 21v-6h5v6M10 21V9h5v12M16 21V4h5v17M2 21h21',
  awards:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v1q0 6 5 6m9-7h4v1q0 6-5 6m-4 2v6m-5 1h10',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 1m8 0 2-1',
  endings:'m12 2 3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  movies:'M3 4h18v16H3ZM7 4v16M17 4v16M3 8h4m-4 4h4m-4 4h4m10-8h4m-4 4h4m-4 4h4M10 9l4 3-4 3z',
  recent:'M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2',
  savedReplays:'M10 8l6 4-6 4zM22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0',
  sounds:'M9 17V5l12-3v13M9 9l12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m12-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  tips:'M3 20 18 5M6 17Q6 5 16 3l6-1-2 8-6 2 3 1q-4 5-11 4',
  shop:'M3 8h18l-1 13H4zM8 11V7a4 4 0 0 1 8 0v4',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  speed:'M6 4l7 8-7 8m8-16 7 8-7 8',
  rage:'M12 22C4 22 1 14 8 8l1 5q5-4 3-11c14 10 9 20 0 20z',
  shrink:'M3 3l7 7H4m6 0V4m11 17-7-7h6m-6 0v6',
  neon:'M3 5h7l4 4-4 6H3l4-5zM13 5h4l5 5-6 9h-5l6-9z',
  thermal:'M4 19q5-3 1-8T6 3m5 18q5-3 1-9t1-10m5 17q5-3 1-8t1-8',
  'vine-grapple':'M3 21Q6 5 20 4M6 13Q0 12 3 4q7 1 3 9m3-3q7-1 8 6-8 3-8-6',
  overcharge:'m14 2-11 12h8l-1 8 11-13h-8z',
  titan:'M3 10V3h7m11 7V3h-7M3 14v7h7m11-7v7h-7M8 16V8h8v8z',
  broadside:'M4 13 18 4l4 6-15 6M13 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0m0 2 6 1'
};
const tones=['#ff6278','#48e9fb','#ff993d','#ca92ff','#ff61e5','#ffce34','#92eb66','#40bfff','#e9ae51','#ffb865'];
export function glyph(key){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  const path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',paths[key]);svg.append(path);
  const tone=tones[Object.keys(paths).indexOf(key)-Object.keys(paths).indexOf('health')];
  if(tone)svg.style.color=tone;
  return svg;
}

// Render the actual desktop companions in isolation. Never draw from a live
// match or consume its RNG while the player is inspecting a field note.
export function companionArt(entry){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=220;
  const c=canvas.getContext('2d'),g=new Canvas(c);
  const scene=new Scene({arena:{origin:0},ticks:30});
  c.translate(160,110);
  if(entry.parent==='rooster'){
    c.scale(3.8,3.8);
    scene.drawChickMinion(g,{x:-19,y:-19,width:38,height:38,vx:1,age:1,owner:null,variant:Number(entry.variant)});
  }else{
    const variant=CrowMinion['VARIANT_'+entry.variant]??CrowMinion.VARIANT_ALLIED_CROW;
    const crow=seeded({random:()=>.7},()=>new CrowMinion(0,0,null).withVariant(variant));
    const scale=3.8/crow.drawScale();c.scale(scale,scale);
    scene.drawCrowMinion(g,crow);
  }
  return canvas;
}
