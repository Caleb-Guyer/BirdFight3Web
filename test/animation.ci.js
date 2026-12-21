import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

// Runs inside the isolated Chrome session from studio.ci.js. Check rasterized
// output as well as the drawing commands covered by the in-memory tests.
export async function inspectAnimation(page){
  const {attacks,ultimates,normalCount,skinCount}=await page.evaluate(async()=>{
    const {Match,profiles,SPECIAL}=await import('./src/match.js');
    const {normal}=await import('./src/combat.js');
    const {normals}=await import('./src/normal-data.js');
    const {skins}=await import('./src/reward-catalog.js');
    const {drawFighters}=await import('./src/art/scene.js');
    const {fighterImages}=await import('./src/art/images.js');
    const art=await fighterImages(skins,async file=>{
      const img=new Image();
      img.src='assets/'+file;await img.decode();return img;
    });
    const samples={
      pigeon:49,eagle:76,falcon:34,phoenix:56,hummingbird:45,turkey:84,rooster:50,roadrunner:40,
      penguin:119,shoebill:157,mockingbird:68,razorbill:68,grinchhawk:140,vulture:76,opiumbird:119,
      titmouse:79,bat:131,pelican:98,heisenbird:158,raven:103,goose:103,kiwi:129,pterodactyl:46
    };
    function sheet(cols,rows){
      const canvas=document.createElement('canvas');
      canvas.width=240*cols;canvas.height=220*rows;
      return canvas.getContext('2d',{willReadFrequently:true});
    }
    const frame=sheet(1,1),attacks=sheet(6,4),ultimates=sheet(6,4);
    function sample(key,variant,outfit=null){
      const g=new Match('local',466,[key,'eagle']),[b,o]=g.birds;
      const ult=variant==='ultimate',scale=ult?.42:.79;
      b.x=-55;o.x=ult?55:600;
      if(outfit)b.skinKey=outfit.key;
      if(variant.endsWith('_AIR')){b.floor=null;b.y=-800;}
      if(ult)b.ult=100;
      else normal(g,b,variant,variant.endsWith('_SMASH')?40:0);
      const tick=ult?samples[key]:b.move.startup;
      for(let i=0;i<tick;i++)g.step(ult&&i<26?SPECIAL:0);
      frame.clearRect(0,0,240,220);
      frame.save();
      frame.translate(ult?120:95,110+40*scale);frame.scale(scale,scale);frame.translate(-b.x,-b.y);
      drawFighters(frame,g,[b],{art,outfits:[outfit]});
      frame.restore();
      const rgba=frame.getImageData(0,0,240,220).data;
      let pixels=0;
      for(let i=3;i<rgba.length;i+=4)if(rgba[i])pixels++;
      if(pixels<100)throw Error('Empty frame for '+(outfit?.key||key)+' '+variant+' at '+tick);
    }
    function add(ctx,i,key){
      const x=i%6*240,y=Math.floor(i/6)*220;
      ctx.fillStyle=i%2?'#416383':'#344766';ctx.fillRect(x,y,240,220);
      ctx.drawImage(frame.canvas,x,y);
      ctx.fillStyle='#fff';ctx.font='bold 16px Barlow,sans-serif';ctx.fillText(key,x+10,y+21);
    }
    let normalCount=0;
    for(const [i,key] of Object.keys(profiles).entries()){
      for(const variant of Object.keys(normals[key])){
        sample(key,variant);normalCount++;
        if(variant==='SIDE_SMASH')add(attacks,i,key);
      }
      sample(key,'ultimate');add(ultimates,i,key);
    }
    for(const skin of skins)sample(skin.bird,'SIDE_SMASH',skin);
    return {attacks:attacks.canvas.toDataURL(),ultimates:ultimates.canvas.toDataURL(),normalCount,skinCount:skins.length};
  });
  assert.equal(normalCount,345);assert.equal(skinCount,50);
  for(const [file,url] of Object.entries({attacks,ultimates}))
    await writeFile('studio-captures/'+file+'.png',Buffer.from(url.split(',')[1],'base64'));
  console.log('Rendered 345 normal attacks, 23 Ultimates and 50 outfits in Chrome.');
}
