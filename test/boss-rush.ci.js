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
    const file=name=>'studio-captures/rush-'+name+(phone?'-phone':'')+'.png';
    await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
    await page.waitForSelector('#fight:enabled');
    const result=await page.evaluate(async phone=>{
      const {SoloMatch}=await import('./src/solo-match.js');
      const {Journal}=await import('./src/progress.js');
      const {Renderer}=await import('./src/graphics.js');
      const {drive,tilt,special}=await import('./test/pilot.js');
      const canvas=document.createElement('canvas');
      const renderer=new Renderer(canvas,{art:{}},phone?{width:390,height:844}:{width:1280,height:720});
      const j=new Journal(localStorage),r=j.start('rush',0,'pigeon'),shots={},phases=[];
      for(let i=0;i<7;i++){
        const m=new SoloMatch(r,8),p=m.birds[0];
        const style={...(i===0||i===4?tilt:special),approach:i===3?540:0};
        renderer.reset();
        for(let t=0;t<24000&&m.winner===null;t++){
          m.step(drive(m,p,t,style));
          if(i===1&&m.foes[0].reborn&&!shots[7]){
            const boss=m.foes[0];
            if(boss.hp-boss.percent!==20||boss.stocks!==1||m.winner!==null||
              Math.abs(boss.size-1.05*.75)>1e-8)throw Error('Missing Phoenix fighter revival');
            renderer.draw(m,1,0);
            shots[7]=canvas.toDataURL('image/png').split(',')[1];
          }
          const capture=m.bossRush.phase>=(i<5?2:4)&&!m.freeze&&!shots[i]&&m.winner===null&&m.arena.stage.flashAlpha<.22;
          if(t===55||capture){
            renderer.draw(m,1,0);
            if(!Number.isFinite(renderer.cam.x)||!(renderer.cam.scale>0))throw Error('Invalid camera '+m.e.name);
            if(capture)shots[i]=canvas.toDataURL('image/png').split(',')[1];
          }
        }
        if(m.winner!==0)throw Error('Boss Rush loss in '+m.e.name);
        phases.push(m.bossRush.phase);
        j.resolve(r,m);
      }
      // Keep a second fighter at the EX checkpoint to exercise the actual menus.
      const next=j.start('rush',0,'eagle');
      for(let i=0;i<6;i++)j.resolve(next,{winner:0,ticks:240});
      return {shots,phases};
    },phone);
    assert.deepEqual(result.phases,[3,3,3,3,3,5,5]);
    const names=['sky','rebirth','rigging','crows','canopy','roc','ex','phoenix-20hp'];
    assert.equal(Object.keys(result.shots).length,names.length);
    for(const [i,png] of Object.entries(result.shots))await writeFile(file(names[i]),Buffer.from(png,'base64'));
    await page.reload();await page.waitForSelector('#fight:enabled');
    await click('[data-mode=rush]');
    assert.equal(await page.textContent('#begin'),'Continue');
    await click('#begin');await page.waitForSelector('#launchSolo');
    assert.match(await page.textContent('.roundBody h2'),/Crown Of Nothing/i);
    await page.evaluate(async()=>{await document.fonts.ready;});
    await page.screenshot({animations:'disabled',path:file('briefing')});
    await click('#launchSolo');await page.waitForSelector('#arena:visible');
    await page.waitForTimeout(2200);
    if(phone)await click('#pauseButton');else await page.keyboard.press('Escape');
    await click('#retry');
    assert.equal(await page.textContent('#retry'),'Confirm forfeit');
    await click('#retry');await page.waitForSelector('#launchSolo');
    assert.match(await page.textContent('.roundBody'),/Repairs 2\/3/);
    await page.reload();await page.waitForSelector('#fight:enabled');
    const rush=await page.evaluate(async()=>{
      const {Journal}=await import('./src/progress.js');
      return new Journal(localStorage).data.rush;
    });
    assert.equal(rush.runs.eagle.index,6);
    assert.equal(rush.runs.eagle.deaths,1);
    assert.ok(rush.runs.eagle.elapsed>6*240);
    assert.equal(rush.records.pigeon.rank,'S');
    assert.equal(rush.records.pigeon.perfect,true);
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Cleared the six bosses and EX, rendered the phases and resumed the EX retry on desktop and touch.');
}finally{await browser.close();}
