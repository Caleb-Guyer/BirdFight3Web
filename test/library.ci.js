import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {tracks} from '../src/vault-data.js';

assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let page;
const click=selector=>page.click(selector);
const tab=name=>click('[data-vault="'+name+'"]');
const back=()=>click('#vaultBack');
const count=q=>page.locator(q).count();
const ready=()=>page.waitForSelector('#fight:enabled');
async function open(phone=false){
  page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}});
  page.setDefaultTimeout(12000);
  page.on('pageerror',error=>{errors.push(error.message);console.log(error.stack);});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await page.addInitScript(()=>{
    // Retain references to the game's actual audio elements for playback checks.
    window.audioElements=[];
    window.Audio=new Proxy(Audio,{construct(type,args){
      const el=Reflect.construct(type,args);window.audioElements.push(el);return el;
    }});
  });
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');await ready();
}
async function shot(name){
  await page.evaluate(()=>Promise.all([...document.querySelectorAll('#vaultHub img')].map(img=>img.decode())));
  await page.screenshot({path:'studio-captures/vault-'+name+'.png',animations:'disabled'});
  const overflow=await page.evaluate(()=>[...document.querySelectorAll('#vaultHub,#libraryBody,.vaultLinks,.fighterCards,.soundRoom,.soundList,.pediaGrid,.pediaDetail')]
    .filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className));
  assert.deepEqual(overflow,[],name);
  const clipped=await page.locator('.fighterRecord,.archiveTile').evaluateAll(els=>els.filter(el=>
    el.scrollHeight>el.clientHeight+2||el.querySelector('.recordStats')?.getBoundingClientRect().bottom>el.getBoundingClientRect().bottom+1
  ).map(el=>el.textContent.slice(0,25)));
  assert.deepEqual(clipped,[],name+' vertical clipping');
}
try{
  await open();await click('#openVault');await shot('home');
  assert.equal(await count('.vaultLink'),10);
  await tab('fighters');assert.equal(await count('.fighterRecord'),23);
  await click('.fighterRecord[data-fighter=bat]');await page.waitForSelector('#unlockInfo[open]');await click('#unlockBack');
  await back();await tab('book');
  for(const [cat,n] of [['items',1],['powerups',10],['birds',24],['skins',50],['maps',21]]){
    await click('[data-category='+cat+']');
    assert.equal(await count('.pediaTile'),n);
  }
  await click('[data-entry=main-beacon-crown]');
  // Three inherited layouts plus Rooster’s independently earned Classic layout.
  assert.equal(await count('.mapLine'),4);assert.equal(await count('.pediaArt'),0);
  assert.match(await page.textContent('.mapLine:last-child'),/Dawnwatch Bastion.*Rooster/);
  assert.match(await page.textContent('.mapLine'),/Unlock Beacon Crown/);
  await page.keyboard.press('Escape');await tab('tips');assert.equal(await count('.fieldNote'),10);await shot('notes');await back();
  for(const [target,exit] of [['shop','exitVault'],['awards','exitVault'],['recent','exitHistory'],['savedReplays','exitHistory']]){
    await tab(target);await click('#'+exit);await page.waitForSelector('#vaultHub[open]');
  }
  await click('#closeVault');
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {SoloMatch}=await import('./src/solo-match.js');
    const {Badges}=await import('./src/academy.js');
    const j=new Journal(localStorage);
    const r=j.start('classic',0,'pigeon'),g=new SoloMatch(r);
    g.stats[0].kos=3;g.stats[0].damage=210;g.ticks=3900;g.winner=0;j.resolve(r,g);
    j.data.classic.records.eagle={clears:1,best:220};j.save();
    new Badges(localStorage).earn('PIGEON_DRILL');
    if(j.enterCode('FEATHERDEV')!=='enabled')throw Error('fixture unlock failed');
  });
  await page.reload();await ready();await click('#openVault');await tab('fighters');
  await shot('records');
  assert.match(await page.textContent('.fighterRecord[data-fighter=pigeon]'),/1m 5s/);
  assert.equal(await count('.fighterRecord .drilled'),1);
  assert.equal(await count('.fighterRecord.cleared'),1);
  await click('.fighterRecord[data-fighter=eagle]');
  assert.match(await page.textContent('.routeDetail'),/Eagle/i);
  await click('#openVault');await tab('book');await click('[data-category=birds]');
  for(const [bird,n] of [['rooster',3],['vulture',2],['null-rock',5]]){
    await click('[data-entry='+bird+']');
    assert.equal(await count('.companionList button'),n);
    for(let i=0;i<n;i++){
      await page.locator('.companionList button').nth(i).click();
      assert.match(await page.textContent('.pediaDetail'),/Combat data/);
      await back();
    }
  }
  await shot('book');
  await page.fill('.pediaList input','Void Raven');assert.equal(await count('.pediaTile'),1);
  await back();
  const saved=()=>page.evaluate(()=>localStorage.getItem('birdfight3-web.campaigns.v1'));
  const before=await saved();
  for(const id of ['movies','endings']){
    await tab(id);assert.equal(await count('.archiveTile:enabled'),id==='movies'?84:1);
    await shot(id);await click('.archiveTile:enabled');await page.waitForSelector('#cinema[open]');
    await page.keyboard.press('ArrowRight');await page.keyboard.press('Escape');await back();
  }
  assert.equal(await saved(),before);
  await tab('sounds');
  assert.equal(await count('.trackRow'),28);
  for(const [i,track] of tracks.entries()){
    await click('[data-track="'+i+'"]');
    await page.waitForFunction(file=>window.audioElements.some(a=>a.currentSrc.endsWith('/'+file)&&
      !a.paused&&a.loop&&a.currentTime>0&&a.duration>0),track.file);
    assert.equal(await page.textContent('.soundPlayer h3'),track.title);
    if(i===2)await shot('sounds');
  }
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  await page.waitForFunction(()=>window.audioElements.every(a=>!a.src.includes('/music-')||a.paused));
  await page.getByRole('button',{name:'Menu theme',exact:true}).click();
  assert.equal(await page.textContent('.soundPlayer h3'),'Central Hub');
  await back();await page.waitForFunction(()=>window.audioElements.every(a=>!a.src.includes('/music-')||a.paused));
  await page.close();
  await open(true);await page.tap('#openVault');await shot('phone');
  await tab('book');await click('[data-category=birds]');await shot('phone-book');await back();
  await tab('sounds');await shot('phone-sounds');await back();await tab('fighters');await shot('phone-records');
  await back();await tab('tips');await page.keyboard.press('ArrowDown');
  assert.ok(await page.locator('.noteGrid').evaluate(el=>el.scrollTop>0));
  assert.deepEqual(errors,[]);
  console.log('Vault navigation, galleries, lifetime records, all companions, mobile views and 28 looping tracks verified.');
}catch(e){
  await page.screenshot({path:'studio-captures/vault-failure.png'});
  console.log(await page.evaluate(()=>[document.getElementById('vaultTitle').textContent,document.querySelector('dialog[open]')?.id,document.querySelector('.soundPlayer')?.textContent]));
  console.error(errors);throw e;
}finally{await browser.close();}
