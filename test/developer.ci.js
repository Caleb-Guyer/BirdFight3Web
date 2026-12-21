// Keep browser playtests and input on an isolated headless GitHub runner.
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
async function open(phone=false){
  page=await browser.newPage(phone?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}});
  page.setDefaultTimeout(11000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
  await ready();
}
async function ready(){
  await page.waitForSelector('#fight:enabled');await page.evaluate(()=>document.fonts.ready);
}
const stored=()=>page.evaluate(()=>localStorage.getItem('birdfight3-web.campaigns.v1'));
const click=id=>page.click('#'+id);
const mode=name=>page.click('[data-mode='+name+']');
const count=selector=>page.locator(selector).count();
async function shot(name){
  await page.evaluate(()=>Promise.allSettled([...document.querySelectorAll('dialog[open] img,#journey img')].map(i=>i.decode())));
  await page.screenshot({path:'settings-captures/dev-'+name+'.png',animations:'disabled'});
  if(await page.isVisible('#settings')){
    assert.ok(await page.locator('#optionsBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow in '+name);
  }
}
try{
  await open();await mode('classic');await click('begin');
  assert.equal(await count('#devRound'),0);
  const original=await stored();
  await click('openSettings');await click('option-help');await shot('help');
  await click('option-code');await shot('code');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'settingsCode');
  await page.fill('#settingsCode','not-a-code');await page.keyboard.press('Enter');
  assert.match(await page.textContent('#codeStatus'),/not recognized/);assert.equal(await stored(),original);
  await page.keyboard.press('Escape');await click('option-code');
  await page.fill('#settingsCode',' feather-dev ');await click('applyCode');
  await page.waitForSelector('.codeSuccess');await shot('accepted');
  assert.match(await page.textContent('.codeSuccess'),/Developer unlocks enabled/);
  const save=JSON.parse(await stored());
  assert.equal(save.vault.developer,true);
  assert.deepEqual([save.vault.birds.length,save.vault.stages.length,save.vault.owned.length],[23,47,50]);
  assert.equal(save.story.cleared.length,40);assert.ok(save.vault.counts.every(n=>n===0));
  assert.deepEqual(save.classic,JSON.parse(original).classic);
  await click('closeSettings');await page.selectOption('#devRound','6');await shot('classic');
  assert.equal(JSON.parse(await stored()).classic.runs.pigeon.index,6);
  await page.reload();await ready();
  assert.equal(await page.textContent('#wallet'),'∞');
  await click('player1');assert.equal(await page.textContent('#pickCount'),'23 / 23 unlocked');await click('cancelPick');
  await click('stage');assert.equal(await page.textContent('#pickCount'),'47 / 47 unlocked');await click('cancelPick');
  await click('shop');assert.equal(await page.textContent('#funds'),'Infinite');
  await page.click('[data-pack="0"]');assert.equal(await page.isDisabled('#purchase'),true);await click('exitVault');
  await click('openSettings');await click('option-help');await click('option-code');
  assert.match(await page.textContent('.codeSuccess'),/profile active/);
  await click('closeSettings');
  await mode('classic');await click('begin');assert.equal(await page.inputValue('#devRound'),'6');
  await page.selectOption('#devRound','1');assert.equal(await page.inputValue('#devRound'),'1');
  await mode('story');await click('openGallery');const untouched=await stored();
  assert.equal(await count('#galleryScene option'),84);await page.selectOption('#galleryScene','80');
  await page.selectOption('#galleryBird','vulture');await shot('gallery');
  await click('watchScene');await click('skipScene');assert.equal(await page.inputValue('#galleryScene'),'80');
  await page.selectOption('#galleryScene','83');await click('watchScene');await click('skipScene');
  assert.equal(await stored(),untouched);
  await mode('episodes');await page.click('[data-route=bat]');
  assert.equal(await count('.chapter:enabled'),3);
  await mode('adventure');assert.equal(await count('.actChoice option:disabled'),0);
  await mode('versus');await click('openTraining');await click('fundamentals');
  assert.equal(await count('.lessonCard.cleared'),8);await click('drills');
  assert.equal(await count('.lessonCard.cleared'),0);await click('exitPractice');
  await click('openSquad');await click('startEvent');await click('advance-1');await shot('squad');
  await click('suspendEvent');await page.reload();await ready();await click('openSquad');
  assert.match(await page.textContent('#labBody'),/\(dev\)/);
  await page.click('#battleTabs [data-fight=bracket]');await page.selectOption('#bracketSize','4');
  await click('startEvent');for(let i=0;i<3;i++)await click('advance-0');
  await page.waitForSelector('.labChampion');
  assert.equal(JSON.parse(await stored()).vault.cups,0);
  console.log('Verified original developer code, unlocks, reload, gallery, Classic and local developer picks');
  await open(true);assert.equal(await page.textContent('#wallet'),'0');
  await page.tap('#openSettings');await page.tap('#option-help');await shot('mobile-help');
  await page.tap('#option-code');await shot('mobile-code');await page.fill('#settingsCode','FEATHERDEV');
  await page.tap('#applyCode');await page.waitForSelector('.codeSuccess');await shot('mobile-success');
  await page.reload();await ready();assert.equal(await page.textContent('#wallet'),'∞');
  assert.deepEqual(errors,[]);
}catch(error){
  if(page)await page.screenshot({path:'settings-captures/dev-error.png'});
  console.log(errors);throw error;
}finally{await browser.close();}
