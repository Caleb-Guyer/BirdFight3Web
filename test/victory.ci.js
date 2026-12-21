import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';

// Called by the GitHub-hosted, isolated Linux browser in studio.ci.js.
export async function checkBoard(page,shot){
  await page.waitForSelector('#skipResults',{state:'hidden'});
  assert.equal(await page.locator('#placingRows tr:first-child td:nth-child(3)').textContent(),'PENGUIN');
  assert.equal(await page.locator('#placingRows tr').count(),2);
  assert.ok(await page.isVisible('#watch'));
  for(const [name,width,height] of [['results',1440,900],['results-phone',390,844],['results-landscape',844,390]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(130);await shot(name);
    for(const selector of ['#resultsBoard','#matchReward','#goalMeter','#menu','#resume','#watch']){
      const box=await page.locator(selector).boundingBox();
      assert.ok(box&&box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height+1,selector+' '+name);
    }
  }
  await page.setViewportSize({width:1440,height:900});
}

export async function inspectFinish(page){
  const screens=await page.evaluate(async()=>{
    const {Renderer}=await import('./src/graphics.js');
    const {Match}=await import('./src/match.js');
    const {sceneFor}=await import('./src/art/scene.js');
    const canvas=document.createElement('canvas'),images={art:{}};
    const r=new Renderer(canvas,images,{width:1280,height:720});
    const game=new Match('local',18);
    await Promise.all(game.birds.map(async b=>{
      const img=images[b.id+'hero']=new Image();
      img.src='assets/'+b.key+'-hero.png';await img.decode();
    }));
    const [a,b]=game.birds;
    game.step();
    game.hit(b,a,17,6,-.2,'attack');
    game.breakShield(a);
    game.addToKillFeed('Eagle PARRIED Penguin!');
    game.hit(a,b,26,9,-.3,'attack');game.projectiles();
    r.draw(game,1,0);
    const feed=canvas.toDataURL();
    game.events.length=0;
    Object.assign(b,{x:game.arena.bounds[1]+55,y:-280,percent:200,invuln:0});
    Object.assign(a,{x:b.x-166,y:b.y,floor:null});
    game.hit(a,b,42,14,-.2,'attack');game.projectiles();
    const prediction=game.events.find(e=>e.kind==='projected');
    if(!prediction||game.freeze!==14||!sceneFor(game).combatImpactEffects.some(i=>i.finisher))throw Error('Missing KO forecast');
    r.reset();
    for(const e of game.events)r.effect(e);
    if(r.shake<20||!r.flash)throw Error('Missing shake or flash');
    r.draw(game,12,0);r.draw(game,1,0);
    return {feed,'predicted-ko':canvas.toDataURL()};
  });
  for(const [name,url] of Object.entries(screens)){
    const data=Buffer.from(url.split(',')[1],'base64');
    assert.ok(data.length>10000);
    await writeFile('studio-captures/'+name+'.png',data);
  }
}
