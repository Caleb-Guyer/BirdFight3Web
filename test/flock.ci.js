// Browser input stays on a GitHub-hosted Linux runner in isolated contexts.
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
const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.campaigns.v1'))?.flock);
const mode='[data-mode="flock"]';
const click=selector=>page.click(selector);
async function ready(){
  await page.waitForSelector('#fight:enabled');await page.evaluate(()=>document.fonts.ready);
}
async function open(mobile=false){
  page=await browser.newPage(mobile?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}});
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');await ready();
}
async function reload(){
  await page.reload();await ready();await click(mode);
}
async function shot(name){
  await page.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('#journey img')].map(i=>i.decode()));
    await document.fonts.ready;
  });
  await page.screenshot({path:'settings-captures/flock-'+name+'.png',animations:'disabled'});
  assert.ok(await page.evaluate(()=>{
    const j=document.querySelector('#journey'),header=document.querySelector('header');
    const buttons=[...header.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width);
    return j.scrollWidth<=j.clientWidth+1&&buttons.every((a,i)=>a.left>=0&&a.right<=innerWidth+1&&
      a.bottom<=header.getBoundingClientRect().bottom+1&&buttons.slice(i+1).every(b=>
        Math.min(a.right,b.right)<=Math.max(a.left,b.left)+1||Math.min(a.bottom,b.bottom)<=Math.max(a.top,b.top)+1));
  }),'Overflow on '+name);
}
// Drive P1 through the same player inputs as the simulation tests. Only the
// isolated page advances extra ticks per frame. Hits and outcomes are real.
async function selfPlay(style='titan'){
  await page.evaluate(async style=>{
    const {SoloMatch}=await import('./src/solo-match.js');
    const pilot=await import('./test/pilot.js');
    const step=SoloMatch.prototype.step;
    const frames=new WeakMap();
    SoloMatch.prototype.step=function(input){
      if(!this.flockRun)return step.call(this,input);
      const player=this.birds[0];player.cpu=9;
      let t=frames.get(this)||0;
      for(let frame=0;frame<12&&this.winner===null;frame++)step.call(this,pilot.drive(this,player,t++,pilot[style]));
      if(this.bossRush)window.guardianPhase=this.bossRush.phase;
      frames.set(this,t);
    };
  },style);
}
try{
  await open();await click(mode);await shot('select');
  assert.equal(await page.locator('.flockSelect .birdCard').count(),23);
  await click('.flockSelect [data-bird="bat"]');await click('#unlockBack');
  await click('.flockSelect [data-bird="eagle"]');await click('#flockSkin');
  await click('[data-skin="SKY_KING_EAGLE"]');await click('#equip');await click('#exitVault');
  await page.waitForSelector('.flockSelect .routePhoto img[src*="sky-king-eagle"]');
  await click('#begin');await shot('opening');
  assert.equal((await stored()).run.skin,'SKY_KING_EAGLE');
  assert.equal(await page.locator('[data-route="rest"]').count(),0);
  await click('[data-route="elite"]');await page.waitForSelector('#battle:visible');
  const checkpoint=await stored();
  await page.waitForTimeout(3320);await page.keyboard.press('KeyD');
  await page.keyboard.press('Escape');await page.waitForSelector('#overlay:visible');await shot('pause');
  await click('#retry');await click('#keepFlock');await click('#resume');
  await click('#pauseButton');await click('#menu');await click('#confirmFlock');
  await page.waitForSelector('#launchFlock:enabled');await shot('resume');
  await reload();assert.deepEqual(await stored(),checkpoint);
  await click('#launchFlock');await page.waitForSelector('#battle:visible');await click('#pauseButton');
  await click('#retry');await click('#confirmFlock');await page.waitForSelector('#newFlock');
  assert.equal((await stored()).run.part,'lost');assert.equal((await stored()).best,0);
  await click('#newFlock');await page.waitForSelector('#begin');
  // Use a known route to exercise every transition and verify the actual score.
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    new Journal(localStorage).startFlock('pigeon',8);
  });
  await reload();await selfPlay();
  const path=['elite','safe','safe','rest','safe','elite','safe','boss'];
  for(const [i,key] of path.entries()){
    if(i===1){
      await shot('map');await page.setViewportSize({width:844,height:390});
      await shot('landscape');await page.setViewportSize({width:1440,height:900});
    }
    if(key==='boss'){
      await shot('ascent');
      assert.match(await page.textContent('.flockWide'),/CPU 3.*Titan Rumble/);
    }
    await click('[data-route="'+key+'"]');
    if(key!=='rest'&&key!=='boss'){
      await page.waitForSelector('.flockPerk:visible');
      if(key==='elite'){
        if(i===0)await shot('draft');
        await page.locator('.flockPerk').first().click();
        if(i===0){
          const offers=await page.locator('.flockPerk').allTextContents();
          const midway=await stored();assert.equal(midway.run.picksRemaining,1);
          await reload();await selfPlay();assert.deepEqual(await stored(),midway);
          assert.deepEqual(await page.locator('.flockPerk').allTextContents(),offers);
        }
      }
      await page.locator('.flockPerk').first().click();
    }else if(key==='boss')await page.waitForSelector('.flockMedal');
    assert.equal((await stored()).run.index,i+1);
  }
  assert.equal(await page.evaluate(()=>window.guardianPhase),3);
  await shot('medal');await reload();
  assert.equal((await stored()).medals.pigeon,3);assert.equal((await stored()).best,1663);
  await click('#newFlock');assert.match(await page.textContent('.flockSelect .record'),/Gold/);
  await click('#begin');await click('#endFlock');await click('#confirmFlock');
  assert.equal((await stored()).best,1663);
  console.log('Verified Flock Run roster, skin, pausing, resume, both elite drafts, recovery, guardian and Gold after reload');
  // Play the approach in memory, then reopen the final checkpoint in the UI.
  for(const [seed,style,title,score] of [[15,'ash','Ashen Phoenix',1652],[23,'carrion','Carrion Regent & Opium Seer',1636]]){
    await page.reload();await ready();
    await page.evaluate(async({seed,style,path})=>{
      const {Journal}=await import('./src/progress.js');
      const {SoloMatch}=await import('./src/solo-match.js');
      const {offeredPerks}=await import('./src/flock.js');
      const pilot=await import('./test/pilot.js');
      const book=new Journal(localStorage),r=book.startFlock('pigeon',seed);
      for(const route of path.slice(0,-1)){
        book.pickFlock(route);
        if(route==='rest')continue;
        const m=new SoloMatch(r),player=m.birds[0];player.cpu=9;
        for(let t=0;t<10000&&m.winner===null;t++)m.step(pilot.drive(m,player,t,pilot[style]));
        if(m.winner!==0)throw Error('Lost on approach to '+style+' in encounter '+r.index);
        book.resolve(r,m);
        while(r.part==='reward')book.pickFlock(offeredPerks(r)[0]);
      }
    },{seed,style,path});
    await reload();await selfPlay(style);
    await page.waitForSelector('[data-route="boss"]');
    assert.equal(await page.textContent('.flockWide strong'),title);
    await shot(style+'-ascent');await click('[data-route="boss"]');
    await page.waitForSelector('.flockMedal');
    assert.equal(await page.evaluate(()=>window.guardianPhase),3);
    assert.equal((await stored()).run.score,score);
  }
  console.log('Verified the Ashfall Rebirth and Carrion Throne fights through all phases');
  await open(true);await page.tap(mode);await shot('mobile-select');
  await page.tap('#begin');await shot('mobile-opening');
  await page.tap('[data-route="safe"]');await page.waitForSelector('#battle:visible');
  await page.tap('#pauseButton');await page.tap('#menu');await page.tap('#confirmFlock');
  await shot('mobile-resume');
  await page.tap('#endFlock');await page.tap('#confirmFlock');
  assert.equal((await stored()).run.part,'lost');
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    new Journal(localStorage).startFlock('pigeon',8);
  });
  await reload();await selfPlay();await page.tap('[data-route="elite"]');
  await page.waitForSelector('.flockPerk:visible');await shot('mobile-draft');
  await page.locator('.flockPerk').first().tap();await page.locator('.flockPerk').first().tap();
  await shot('mobile-map');assert.equal((await stored()).run.index,1);
  await page.tap('[data-route="rest"]');assert.equal((await stored()).run.index,2);
  assert.deepEqual(errors,[]);
  console.log('Verified phone Flock Run selection, touch, resume, perks and recovery');
}catch(error){
  if(page){await page.screenshot({path:'settings-captures/flock-error.png'});console.log(errors,await stored());}
  throw error;
}finally{await browser.close();}
