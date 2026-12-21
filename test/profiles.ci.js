// Input is delivered only to isolated browsers on GitHub's Linux runners.
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('settings-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let page;
const url='http://127.0.0.1:8080/BirdFight3Web/?menu=versus';
const button=name=>page.locator('#profiles button').filter({hasText:new RegExp('^'+name+'$','i')});
const click=name=>button(name).click();
const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.profiles.v1')));
async function ready(){
  await page.waitForSelector('#fight:enabled');
  await page.evaluate(()=>document.fonts.ready);
}
async function start(phone=false){
  page=await browser.newPage({acceptDownloads:true,...(phone?
    {isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}})});
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url());});
  await page.goto(url);await ready();
}
async function profiles(){
  await page.click('#openProfiles');
  await page.waitForSelector('.profileCard');
}
async function tools(){
  await profiles();await click('Save Tools');
  await page.waitForSelector('#profiles:not([aria-busy]) #profileBody .labSub');
}
async function reloadWith(action){
  await Promise.all([page.waitForEvent('load'),click(action)]);await ready();
}
async function shot(name){
  await page.evaluate(()=>Promise.allSettled([...document.querySelectorAll('dialog[open] img')].map(i=>i.decode())));
  await page.screenshot({path:'settings-captures/'+name+'.png',animations:'disabled'});
  assert.ok(await page.locator('#profileBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'overflow '+name);
}
try{
  await start();
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {Badges,lessons}=await import('./src/academy.js');
    const {Preferences}=await import('./src/settings.js');
    const {Archive}=await import('./src/archive.js');
    const {SoloMatch}=await import('./src/solo-match.js');
    const {resultRow}=await import('./src/replay.js');
    const book=new Journal(localStorage);book.data.coins=721;book.start('classic',0,'pigeon');
    new Badges(localStorage).earn(lessons[0].id);
    const prefs=new Preferences(localStorage);prefs.data.sfx=14;prefs.save();
    const game=new SoloMatch(book.data.classic.runs.pigeon);game.winner=0;
    if(!await new Archive().save({row:resultRow(game,30,1210)}))throw Error('Could not seed match');
  });
  await page.reload();await ready();await tools();
  assert.equal(await stored(),null);
  assert.match(await page.locator('.backupCard').textContent(),/Startup/);
  await click('Profiles');
  assert.equal(await button('Delete').isDisabled(),true);
  await click('Rename');await page.fill('.profilePrompt input','Sky');await click('Save name');
  await click('New profile');await page.fill('.profilePrompt input','Robin');
  await reloadWith('Create and play');
  assert.equal(await page.textContent('#profileName'),'Robin');
  assert.equal(await page.textContent('#wallet'),'0');
  const data=await stored();
  assert.equal(data.profiles[0].badges.length,1);assert.equal(data.profiles[0].history.length,1);
  assert.equal(data.profiles[1].history.length,0);assert.equal(data.settings.sfx,14);
  await page.click('#openHistory');await page.waitForSelector('.archiveEmpty');await page.click('#exitHistory');
  await profiles();await shot('profiles');await reloadWith('Switch');
  assert.equal(await page.textContent('#wallet'),'721');
  await page.click('#openHistory');await page.waitForSelector('.recordCard');await page.click('#exitHistory');
  await tools();
  await click('Back up now');await page.waitForSelector('#profileAlert:visible');
  await shot('save-tools');
  const [file]=await Promise.all([page.waitForEvent('download'),click('Export save')]);
  const buffer=await readFile(await file.path());
  assert.deepEqual(JSON.parse(buffer),await stored());
  await click('Profiles');
  const reset=()=>page.locator('.profileCard.current button').filter({hasText:'Reset'}).click();
  await reset();await page.keyboard.press('Escape');await page.waitForSelector('.profileCard');
  assert.equal((await stored()).profiles[0].progress.coins,721);
  await reset();await reloadWith('Reset profile');
  assert.equal(await page.textContent('#wallet'),'0');
  await tools();
  await page.locator('.backupCard').filter({hasText:'Before reset'}).locator('button').filter({hasText:'Restore'}).click();
  await reloadWith('Restore save');
  assert.equal(await page.textContent('#wallet'),'721');
  await profiles();
  await page.locator('.profileCard.current button').filter({hasText:'Delete'}).click();
  await reloadWith('Delete profile');
  assert.equal(await page.textContent('#profileName'),'Robin');
  await tools();
  const send=async buffer=>{
    const [picker]=await Promise.all([page.waitForEvent('filechooser'),click('Import save')]);
    await picker.setFiles({name:'save.json',mimeType:'application/json',buffer});
  };
  await send(Buffer.from('{}'));await page.waitForSelector('#profileAlert:visible');
  assert.match(await page.textContent('#profileAlert'),/unsupported/);
  assert.equal((await stored()).profiles.length,1);
  await send(buffer);await reloadWith('Import save');
  assert.equal(await page.textContent('#profileName'),'Sky');
  assert.equal(await page.textContent('#wallet'),'721');
  await tools();
  for(let i=0;i<13;i++){
    await click('Back up now');
    await page.waitForSelector('#profiles:not([aria-busy]) #profileAlert:visible');
  }
  assert.equal(await page.locator('.backupCard').count(),12);
  assert.equal(await page.locator('.backupCard').filter({hasText:'Manual'}).count(),12);
  const [copy]=await Promise.all([page.waitForEvent('download'),button('Download').first().click()]);
  assert.deepEqual(JSON.parse(await readFile(await copy.path())),await stored());
  await button('Delete').first().click();await click('Delete backup');
  await page.waitForFunction(()=>document.querySelectorAll('.backupCard').length===11);
  await start(true);await page.tap('#openProfiles');await click('Save Tools');await send(buffer);
  await page.waitForSelector('.profilePrompt');await shot('import-phone');await reloadWith('Import save');
  assert.equal(await page.textContent('#wallet'),'721');
  await profiles();await shot('profiles-phone');
  await page.setViewportSize({width:320,height:568});await shot('profiles-small');
  assert.deepEqual(errors,[]);
  console.log('Profiles, local backups, migration and web save transfer passed.');
}catch(e){
  if(page)await page.screenshot({path:'settings-captures/profiles-error.png'});
  throw e;
}finally{await browser.close();}
