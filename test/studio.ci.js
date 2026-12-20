// Interactive checks are restricted to GitHub's isolated Linux runners.
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let page;
async function start(phone=false){
  page=await browser.newPage(phone?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:
    {viewport:{width:1440,height:900},acceptDownloads:true});
  page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url());});
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/');
  await ready();
}
async function ready(){
  await page.waitForSelector('#fight:enabled');
  await page.evaluate(()=>document.fonts.ready);
}
async function shot(name){
  await page.evaluate(()=>Promise.allSettled([...document.querySelectorAll('dialog[open] img')].map(i=>i.decode())));
  await page.screenshot({path:'studio-captures/'+name+'.png',animations:'disabled'});
  for(const el of await page.locator('.workshop[open] .workBody,#studio[open] #transport').all()){
    assert.ok(await el.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'overflow '+name);
  }
}
const key=k=>page.keyboard.press(k);
const profile=()=>page.evaluate(async()=>localStorage.getItem((await import('./src/progress.js')).SAVE_KEY));
const frame=()=>page.locator('#sessionLine').evaluate(n=>parseInt(n.textContent.split(' · ').at(-1)));
const value=()=>page.locator('#timeline').evaluate(n=>+n.value);
try{
  await start();
  const before=await profile();
  await shot('menu');
  await page.click('#openTraining');
  assert.equal(await page.locator('#train-player option').count(),8);
  assert.equal(await page.locator('#train-stage option').count(),6);
  assert.equal(await page.locator('#train-preset option').count(),7);
  await page.selectOption('#train-player','eagle');
  await page.selectOption('#train-dummy','penguin');
  await page.selectOption('#train-preset','2');
  await shot('setup');
  await page.click('#startPractice');
  await page.waitForSelector('#telemetry:visible');
  await key('F4');await key('F6');await key('F7');await key('F8');await key('F9');
  await page.waitForTimeout(200);
  const frozen=await frame();await page.waitForTimeout(170);
  assert.equal(await frame(),frozen);
  await key('F10');await page.waitForTimeout(200);assert.equal(await frame(),frozen+1);
  await key('F5');await page.waitForTimeout(150);assert.equal(await frame(),0);
  await shot('training');
  await key('Escape');await shot('pause');
  assert.match(await page.textContent('#trainingOptions'),/Mash Attack/);
  await page.click('#menu');await page.click('#drills');
  assert.equal(await page.locator('.lessonCard').count(),23);
  await shot('drills');
  await page.click('#fundamentals');
  assert.equal(await page.locator('.lessonCard').count(),8);
  await page.click('[data-lesson=ULTIMATE_FINISH]');
  await page.waitForSelector('#mission:visible');
  await key('Shift');await page.waitForSelector('#lessonNext:visible');
  await shot('academy');
  await key('Escape');await page.click('#menu');
  await page.waitForSelector('.cleared[data-lesson=ULTIMATE_FINISH]');
  await page.reload();await ready();
  assert.equal(await profile(),before);
  await page.click('#openTraining');await page.click('#fundamentals');
  await page.waitForSelector('.cleared[data-lesson=ULTIMATE_FINISH]');
  await page.click('#exitPractice');await page.click('#openHistory');
  await page.waitForSelector('.archiveEmpty');
  await page.click('#exitHistory');
  console.log('Training settings, stepping, saved badge and isolation verified');
  await page.click('#nextMode');await page.click('#nextMode');
  assert.equal(await page.textContent('#rival'),'P2');
  await page.click('#fight');await page.keyboard.down('a');
  await page.waitForSelector('#overlay:visible',{timeout:45000});
  await page.keyboard.up('a');
  assert.equal(await page.textContent('#result'),'Penguin wins!');
  await page.click('#watch');await page.waitForSelector('#studio:visible');
  await key('Space');await key('Home');await key('.');
  assert.equal(await value(),1);
  await key('ArrowRight');assert.equal(await value(),301);
  await key('ArrowLeft');assert.equal(await value(),1);
  await key('=');assert.equal(await page.textContent('#speed'),'2×');
  await key('-');await key('k');assert.ok(await value()>1);
  assert.equal(await page.locator('#marks i').count(),3);
  await key('j');assert.equal(await value(),0);
  await key('i');await key('ArrowRight');await key('o');
  await shot('studio');
  const pending=page.waitForEvent('download',{timeout:60000});
  await page.click('#exportClip');
  const file=await pending;
  const avi=await readFile(await file.path());
  assert.equal(avi.subarray(0,4).toString(),'RIFF');
  assert.equal(avi.readUInt32LE(4),avi.length-8);
  assert.equal(avi.readUInt32LE(avi.indexOf('avih')+24),150);
  const jpeg=avi.indexOf('movi')+12;
  assert.equal(avi.readUInt16BE(jpeg),0xffd8);
  const bytes=avi.subarray(jpeg,jpeg+avi.readUInt32LE(jpeg-4));
  const size=await page.evaluate(async data=>{
    const img=new Image();img.src='data:image/jpeg;base64,'+data;
    await img.decode();return [img.naturalWidth,img.naturalHeight];
  },bytes.toString('base64'));
  assert.deepEqual(size,[1280,720]);
  await key('Escape');await page.click('#menu');
  await page.reload();await ready();
  const saved=await profile();
  await page.click('#openHistory');
  await page.click('.recordDetail');await page.waitForSelector('.scoreboard');
  assert.equal(await page.locator('.scoreboard tbody tr').count(),2);
  assert.equal(await page.locator('.scoreboard .won b').textContent(),'Penguin');
  await shot('history');await page.click('#savedReplays');
  await page.click('.starReplay');await page.waitForSelector('.starReplay[aria-pressed=true]');
  await page.reload();await ready();
  await page.click('#openHistory');await page.click('#favorites');
  await page.waitForSelector('.recordCard');await shot('favorites');
  await page.click('.recordCard .goldBtn');await page.waitForSelector('#studio:visible');
  await key('Space');
  await page.locator('#timeline').evaluate(el=>{el.value=el.max-10;el.dispatchEvent(new Event('input'));});
  assert.equal(await value(),Number(await page.getAttribute('#timeline','max'))-10);
  await key('Space');
  await page.waitForFunction(()=>document.getElementById('playReplay').textContent==='Replay');
  assert.ok(await page.isVisible('#studio'));
  await page.click('#exitStudio');await page.click('.recordCard .labBtn:text-is("Delete")');
  await page.click('.deletePrompt button:last-child');await page.waitForSelector('.archiveEmpty');
  await page.reload();await ready();await page.click('#openHistory');
  await page.waitForSelector('.recordCard');
  assert.equal(await page.locator('.recordCard .goldBtn').count(),0);
  await page.click('#savedReplays');await page.waitForSelector('.archiveEmpty');
  assert.equal(await profile(),saved);
  console.log('History, playback, seeking, AVI, starring, reload, deletion and profile isolation verified');
  await start(true);
  await shot('mobile-menu');await page.tap('#openTraining');
  await shot('mobile-setup');await page.tap('#startPractice');
  await page.waitForSelector('#telemetry');await page.tap('#freezeButton');
  await page.waitForSelector('#stepButton');await page.tap('#stepButton');
  await shot('mobile-training');await page.tap('#pauseButton');
  await shot('mobile-pause');await page.tap('#menu');await page.tap('#drills');
  await shot('mobile-drills');
  assert.deepEqual(errors,[]);
} catch(error){
  if(page)await page.screenshot({path:'studio-captures/error.png'});
  console.log(errors);throw error;
} finally{await browser.close();}
