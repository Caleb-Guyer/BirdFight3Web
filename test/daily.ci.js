// Run all browser input in fresh profiles on a separate, headless GitHub VM.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('settings-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let page;
const mode='[data-mode=daily]';
const click=selector=>page.click(selector);
const disk=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.campaigns.v1')));
const fixed=iso=>page.clock.setFixedTime(new Date(iso));
async function ready(){
  await page.waitForSelector('#fight:enabled');await page.evaluate(()=>document.fonts.ready);
}
async function open(mobile=false){
  page=await browser.newPage({timezoneId:'America/Chicago',isMobile:mobile,hasTouch:mobile,
    viewport:mobile?{width:390,height:844}:{width:1440,height:900}});
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await fixed('2026-12-24T05:55:00Z');
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');await ready();
}
async function reload(){
  await page.reload();await ready();await click(mode);
}
async function shot(name){
  await page.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('#journey img,dialog[open] img')].map(i=>i.decode()));
    await document.fonts.ready;
  });
  await page.screenshot({path:'settings-captures/daily-'+name+'.png',animations:'disabled'});
  assert.ok(await page.evaluate(()=>{
    const j=document.querySelector('#journey'),header=document.querySelector('header');
    const buttons=[...header.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width);
    return j.scrollWidth<=j.clientWidth+1&&buttons.every((a,i)=>a.left>=0&&a.right<=innerWidth+1&&
      a.bottom<=header.getBoundingClientRect().bottom+1&&buttons.slice(i+1).every(b=>
        Math.min(a.right,b.right)<=Math.max(a.left,b.left)+1||Math.min(a.bottom,b.bottom)<=Math.max(a.top,b.top)+1));
  }),'Overflow on '+name);
}
// Batch player inputs only in this test page. Combat resolves every hit,
// reward and save through the running game.
async function selfPlay(passive=false){
  await page.evaluate(async passive=>{
    const {SoloMatch}=await import('./src/solo-match.js');
    const {drive,daily}=await import('./test/pilot.js');
    const {LEFT}=await import('./src/match.js');
    const step=SoloMatch.prototype.step;
    const frames=new WeakMap();
    SoloMatch.prototype.step=function(input){
      if(!this.daily)return step.call(this,input);
      const player=this.birds[0];player.cpu=9;
      let t=frames.get(this)||0;
      for(let i=0;i<15&&this.winner===null;i++){
        const mask=passive?LEFT:player.stocks?drive(this,player,t,daily):0;
        step.call(this,mask);t++;
      }
      frames.set(this,t);
    };
  },passive);
}
async function fight(){
  await click('#launchSolo');await page.waitForSelector('#overlay:visible');
  return page.textContent('#result');
}
try{
  await open();await click('#shop');await click('[data-page=challenges]');
  await shot('challenges');await click('[data-challenge=daily]');await shot('route');
  assert.equal(await page.getAttribute('.dailyPane','data-daily'),'2026-12-23');
  assert.equal(await page.locator('#dailyBird option').count(),8);
  assert.match(await page.textContent('.dailyTitle'),/Ghost Circuit.*9CDD41EFB392AFA2/);
  assert.equal(await page.locator('.dailyRow').count(),5);
  await click('[data-daily-round="4"]');await shot('preview');
  const preview=await page.textContent('#dailyPreview');
  assert.match(preview,/Crown Circuit/);assert.match(preview,/Turkey 198 HP · CPU 4/);
  assert.match(preview,/140 Bird Coins for a win/);await page.keyboard.press('Escape');
  await page.selectOption('#dailyBird','eagle');assert.doesNotMatch(await page.textContent('.dailyTitle'),/9CDD41EFB392AFA2/);
  await click('#dailySkin');await click('[data-skin=SKY_KING_EAGLE]');await click('#equip');await click('#exitVault');
  await page.waitForSelector('.dailyPortrait img[src*="sky-king-eagle"]');
  await click('#begin');await click('#launchSolo');await page.waitForSelector('#battle:visible');
  await page.waitForTimeout(3300);await page.keyboard.press('d');await page.keyboard.press('Escape');
  await page.waitForSelector('#overlay:visible');await click('#retry');
  assert.equal(await page.textContent('#retry'),'Confirm forfeit');assert.equal((await disk()).daily.run.deaths,0);
  await click('#retry');await page.waitForSelector('#launchSolo');
  assert.equal((await disk()).daily.run.deaths,1);
  await click('#launchSolo');await page.waitForSelector('#battle:visible');await page.keyboard.press('Escape');
  await page.waitForSelector('#overlay:visible');await click('#menu');
  const saved=(await disk()).daily.run;
  assert.equal(saved.skin,'SKY_KING_EAGLE');assert.equal(saved.deaths,1);
  await reload();await shot('resume');assert.deepEqual((await disk()).daily.run,saved);
  await click('#restartDaily');await click('#keepDaily');assert.deepEqual((await disk()).daily.run,saved);
  await click('#restartDaily');await page.selectOption('#dailyBird','pigeon');await click('#begin');
  await shot('briefing');await selfPlay();
  for(let round=0;round<5;round++){
    console.log('Playing daily round',round+1);
    const title=await fight();assert.equal(title,round===4?'Daily cleared!':'Round cleared!');
    const d=await disk();assert.equal(d.daily.days['2026-12-23'].best,round+1);
    if(round===1){
      await reload();await shot('progress');assert.equal((await disk()).daily.run.index,2);
      await selfPlay();await click('#begin');
    }else await click('#resume');
  }
  await shot('clear');assert.equal((await disk()).coins,850);
  assert.match(await page.textContent('.dailyResult'),/850 Bird Coins earned/);
  assert.equal((await disk()).daily.days['2026-12-23'].bonusBird,'pigeon');
  await click('#dailyAwards');await shot('award');await click('[data-award="35"] button');
  await click('#exitVault');await reload();
  assert.ok((await disk()).vault.owned.includes('MINT_PENGUIN'));
  assert.match(await page.textContent('.dailyStatus'),/Claimed by Pigeon/);
  await fixed('2026-12-24T06:00:01Z');
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForSelector('[data-daily="2026-12-24"]');
  assert.match(await page.textContent('.dailyStatus'),/180 Bird Coins/);await shot('midnight');
  assert.equal((await disk()).coins,850);
  console.log('Verified daily preview, unlocks, checkpoint, all five fights, 850 coins, Daily Dynasty and local midnight');
  await open(true);await page.tap(mode);await shot('phone');
  await page.setViewportSize({width:320,height:640});await shot('narrow');
  await page.setViewportSize({width:844,height:390});await shot('landscape');
  await page.setViewportSize({width:390,height:844});
  // Move left without attacking to spend all three lives on the same encounter.
  await fixed('2026-12-20T18:00:00Z');await reload();
  await page.selectOption('#dailyBird','shoebill');await page.tap('#begin');await selfPlay(true);
  for(let loss=1;loss<=3;loss++){
    const title=await fight();assert.equal(title,loss===3?'Daily run failed':'Life lost');
    if(loss===1){
      await reload();assert.equal((await disk()).daily.run.deaths,1);await shot('phone-retry');
      await page.tap('#begin');await selfPlay(true);
    }else await page.tap('#resume');
  }
  assert.equal((await disk()).daily.run,null);assert.equal((await disk()).coins,0);
  await shot('phone-loss');assert.deepEqual(errors,[]);
  console.log('Verified daily phone layout, touch, retry persistence and three-life elimination');
}catch(error){
  console.error(error,errors);
  if(page){
    try{
      await page.screenshot({path:'settings-captures/daily-error.png'});
      console.log((await disk())?.daily);
    }catch(captureError){console.error('Daily diagnostic capture failed',captureError);}
  }
  throw error;
}finally{await browser.close();}
