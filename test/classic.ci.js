// Only run in disposable browser contexts on the remote GitHub Linux runner.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
try{
  for(const phone of [false,true]){
    const page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:
      {viewport:{width:1366,height:768}});
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    page.setDefaultTimeout(14000);
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.campaigns.v1')));
    async function open(){
      await page.reload();
      await page.waitForSelector('#fight:enabled');
      await page.click('[data-mode=classic]');await page.click('#begin');
    }
    async function capture(name){
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.allSettled(Array.from(document.querySelectorAll('#journey img'),img=>img.decode()));
      });
      await page.screenshot({animations:'disabled',path:'studio-captures/classic-'+name+(phone?'-phone':'')+'.png'});
      if(await page.isVisible('#journey')){
        assert.ok(await page.locator('#journey').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow on '+name);
      }
    }
    await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
    await page.waitForSelector('#fight:enabled');
    await page.evaluate(async phone=>{
      const {Journal}=await import('./src/progress.js');
      const j=new Journal(localStorage);
      j.data.coins=phone?42:185;
      const r=j.start('classic',1,'mockingbird');r.score=12800;j.save();
    },phone);
    await open();
    await page.waitForSelector('[data-audition="3"]');await capture('audition');
    await page.click('[data-audition="3"]');
    await page.waitForSelector('#launchSolo');
    assert.deepEqual((await save()).classic.runs.mockingbird.auditions,[3]);
    await page.click('#launchSolo');
    await page.waitForSelector('#arena:visible');
    await page.waitForTimeout(2400);await capture('stocks');
    if(phone)await page.tap('#pauseButton');else await page.keyboard.press('Escape');
    await page.click('#retry');
    assert.equal((await save()).classic.runs.mockingbird.deaths,0);
    await page.click('#retry');
    await page.waitForSelector('#payContinue');await capture('continue');
    assert.equal((await save()).classic.runs.mockingbird.part,'continue');
    await open();await page.waitForSelector('#payContinue');
    assert.equal(await page.isDisabled('#payContinue'),phone);
    if(phone){
      await page.click('#endClassic');
      assert.equal((await save()).classic.runs.mockingbird,undefined);
      assert.equal((await save()).coins,42);
    }else{
      await page.click('#payContinue');await page.waitForSelector('#launchSolo');
      const s=await save(),r=s.classic.runs.mockingbird;
      assert.deepEqual([s.coins,r.continues,r.deaths,r.intensity,r.part],[85,1,1,4.5,'fight']);
      await open();await page.waitForSelector('#launchSolo');
      assert.equal((await save()).coins,85);
      assert.match(await page.innerText('.briefing'),/Stolen Voice/i);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Verified Charles, stocks, forfeit, reload, coin payment and end run on desktop and phone layouts.');
}finally{await browser.close();}
