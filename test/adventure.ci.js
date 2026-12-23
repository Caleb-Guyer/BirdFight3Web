// Exercise the real canvas and menus in isolated GitHub-hosted Chrome contexts.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
  for(const phone of [false,true]){
    const page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:
      {viewport:{width:1366,height:768}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    page.setDefaultTimeout(18000);
    const click=selector=>phone?page.tap(selector):page.click(selector);
    const file=name=>'studio-captures/adventure-'+name+(phone?'-phone':'')+'.png';
    await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
    await page.waitForSelector('#fight:enabled');
    const result=await page.evaluate(async phone=>{
      const {SoloMatch}=await import('./src/solo-match.js');
      const {journeys}=await import('./src/adventure.js');
      const {Renderer}=await import('./src/graphics.js');
      const {drive,jab}=await import('./test/pilot.js');
      const canvas=document.createElement('canvas');
      const renderer=new Renderer(canvas,{art:{}},phone?{width:390,height:844}:{width:1280,height:720});
      const shots={},wins=[];
      let scenes=0;
      function render(m,label){
        renderer.reset();renderer.draw(m,1,0);
        if(!Number.isFinite(renderer.cam.x)||!(renderer.cam.scale>0))throw Error('Invalid camera '+m.e.title);
        if(label)shots[label]=canvas.toDataURL('image/png').split(',')[1];
      }
      for(const [route,j] of Object.entries(journeys))for(const [index,e] of j.battles.entries()){
        const run={route,index,mode:j.mode,hero:j.hero,level:j.mode==='adventure'?'easy':'normal',part:'fight',
          intensity:5,phase:0,echo:0};
        // Use fights that reach every threshold before a possible ring-out.
        const m=new SoloMatch(run,e.finale==='stormglass'?35:31),p=m.birds[0];
        if(!e.finale){
          for(let i=0;i<14;i++)m.step();
          render(m,({'pelican4':'duo','main25':'shell','tempest8':'harbor','pelican3':'swarm'})[route+index]);
        }else{
          const trigger=e.finale==='united'?'True Null Rock':'Live supercell';
          let seen=0;
          for(let i=0;i<24000&&m.winner===null;i++){
            m.step(drive(m,p,i,jab));
            if(i===50)render(m,route+'-entry');
            if(m.alerts.has(trigger)&&!m.freeze&&++seen===12)render(m,route==='main'?'core':'king');
          }
          if(m.winner!==0||!m.alerts.has(trigger)||!m.alerts.has(route==='main'?'All Wings':'One more hit'))
            throw Error('Finale failed '+route+' '+[...m.alerts].join(', '));
          wins.push(route);
        }
        scenes++;
      }
      return {scenes,wins,shots};
    },phone);
    assert.equal(result.scenes,51);assert.deepEqual(result.wins,['main','tempest']);
    assert.ok(result.shots.core&&result.shots.king);
    for(const [name,png] of Object.entries(result.shots))await writeFile(file(name),Buffer.from(png,'base64'));
    await page.evaluate(async()=>{
      const {Journal}=await import('./src/progress.js');
      const j=new Journal(localStorage);
      j.data.episodes.pelican.cleared=4;
      const run=j.startRoute('pelican',4);
      j.setPart(run,'fight');j.save();
    });
    await page.reload();await page.waitForSelector('#fight:enabled');
    await click('[data-mode=episodes]');await click('#begin');
    await page.waitForSelector('#launchSolo');
    assert.match(await page.innerText('.briefing .goal'),/Storm Vulture and Opium Seer/);
    await page.evaluate(async()=>{await document.fonts.ready;});
    await page.screenshot({animations:'disabled',path:file('briefing')});
    await click('#launchSolo');await page.waitForSelector('#arena:visible');
    await page.waitForTimeout(2200);
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Rendered all 51 battles, cleared both finales and resumed Crown of Thunder at both viewport sizes.');
}finally{await browser.close();}
