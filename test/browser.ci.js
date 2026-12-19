// Interactive checks are confined to a remote, ephemeral GitHub Linux runner.
// Playwright creates a fresh browser profile and sends events over its protocol.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
async function open(options) {
  const page=await browser.newPage(options);
  page.on('pageerror',err=>errors.push(String(err)));
  page.on('response',res=>{if(res.status()>=400) errors.push(res.url()+': '+res.status());});
  page.setDefaultTimeout(10000);
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/');
  await page.waitForSelector('#fight:enabled');
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function capture(page,name) {
  await page.screenshot({path:'captures/'+name+'.png',animations:'disabled'});
}
try {
  const page=await open({viewport:{width:1440,height:900}});
  await capture(page,'menu');
  await page.click('header .controls');
  await capture(page,'guide');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#guide',{state:'hidden'});
  await page.waitForSelector('#fight:focus');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#arena:visible');
  await page.waitForTimeout(850);
  await capture(page,'countdown');
  await page.waitForTimeout(2150);
  await page.keyboard.down('Shift');
  await page.waitForTimeout(500);
  await page.keyboard.up('Shift');
  await page.waitForTimeout(300);
  await capture(page,'duel');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#result').textContent(),'Paused');
  await capture(page,'pause');
  await page.click('#resume');
  await page.keyboard.press('p');
  await page.click('#menu');
  await page.click('#nextMode');
  await page.click('#nextMode');
  assert.equal(await page.locator('#rival').textContent(),'P2');
  await page.setViewportSize({width:1280,height:720});
  await page.click('#fight');
  await page.waitForTimeout(3050);
  await capture(page,'local');
  await page.keyboard.down('d');
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(200);
  await page.keyboard.up('d');
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  // Hold left to walk Eagle off the stage after each respawn.
  await page.keyboard.down('a');
  await page.waitForSelector('#overlay:visible',{timeout:35000});
  await page.keyboard.up('a');
  assert.equal(await page.locator('#result').textContent(),'Penguin wins!');
  await capture(page,'finish');
  await page.click('#resume');
  await page.waitForSelector('#overlay',{state:'hidden'});
  await page.close();
  const mobile=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await capture(mobile,'mobile');
  await mobile.tap('#fight');
  await mobile.waitForTimeout(3000);
  await mobile.tap('[data-key="4"]');
  await mobile.waitForTimeout(300);
  await capture(mobile,'phone');
  await mobile.setViewportSize({width:844,height:390});
  await mobile.tap('[data-key="16"]');
  await mobile.waitForTimeout(350);
  await capture(mobile,'landscape');
  await mobile.tap('#pauseButton');
  await mobile.tap('#menu');
  await capture(mobile,'landscape-menu');
  assert.deepEqual(errors,[]);
} catch(error) {
  for(const context of browser.contexts()) for(const current of context.pages()) {
    console.log('Focused element',await current.evaluate(()=>document.activeElement?.outerHTML.slice(0,120)));
    await capture(current,'failure');
  }
  throw error;
} finally {
  if(errors.length)console.error(errors);
  await browser.close();
}
