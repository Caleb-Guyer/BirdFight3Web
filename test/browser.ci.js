// Interactive checks are confined to a remote, ephemeral GitHub Linux runner.
// Playwright creates a fresh browser profile and sends events over its protocol.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { checkVersus } from './versus.ci.js';
import { checkAshfall } from './ashfall.ci.js';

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
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
  await page.waitForSelector('#fight:enabled');
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function checkPreviews(page){
  const count=await page.evaluate(async()=>{
    const previews=[...document.querySelectorAll('#pick[open] #cards img')];
    await Promise.all(previews.map(img=>img.decode()));
    return previews.filter(img=>img.naturalWidth>0&&img.naturalHeight>0).length;
  });
  assert.equal(count,await page.locator('#cards button').count()-1);
  await page.waitForSelector('#cards [aria-busy=true]',{state:'detached'});
}
async function capture(page,name) {
  if(name.includes('roster')||name.includes('stages'))await checkPreviews(page);
  await page.screenshot({path:'captures/'+name+'.png',animations:'disabled'});
}
// Use the game's reward path to prepare a checkpoint for the Phoenix fights.
async function earnPhoenix(page){
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {available,packs,buy}=await import('./src/rewards.js');
    const j=new Journal(localStorage),p=packs[4];
    const pool=available(j.data.vault,p).filter(o=>o.group==='bird');
    const slot=pool.findIndex(o=>o.key==='phoenix');
    j.data.coins+=p.price;
    const result=j.trade(buy,4,()=>(slot+.5)/pool.length);
    if(result[0].bird!=='phoenix')throw Error('Missing guaranteed bird');
  });
  await page.reload();
  await page.waitForSelector('#fight:enabled');
}
try {
  const page=await open({viewport:{width:1440,height:900}});
  await capture(page,'menu');
  assert.equal(await page.textContent('#stage strong'),'Big Forest');
  await page.click('#player1');
  assert.equal(await page.locator('#cards .hasLock').count(),15);
  await capture(page,'locked-roster');
  await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  await page.waitForSelector('#unlockInfo[open]');
  assert.match(await page.textContent('#unlockWays'),/Cut the Lock/);
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#fighterTitle'),'Eagle');
  await page.click('#tabs button:last-child');await page.click('[data-choice=bat]');
  await page.locator('#unlockArt').evaluate(img=>img.decode());
  assert.match(await page.textContent('#unlockWays'),/Vine Swinger/);
  await capture(page,'unlock-fighter');
  await page.click('#unlockBack');
  assert.equal(await page.textContent('#fighterTitle'),'Penguin');
  for(let i=0;i<8;i++){
    await page.click('[data-choice=random]');
    assert.equal(await page.locator('#cards .hasLock[aria-pressed=true]').count(),0);
  }
  await page.click('#cancelPick');
  await page.click('#stage');
  assert.equal(await page.locator('#cards .hasLock').count(),17);
  await capture(page,'locked-stages');
  await page.click('[data-choice=main-battlefield]');
  assert.match(await page.textContent('#unlockWays'),/Story Keeper/);
  await page.locator('#unlockArt').evaluate(img=>img.decode());
  await capture(page,'unlock-stage');
  await page.click('#unlockBack');
  await page.locator('#tabs button').last().click();
  assert.equal(await page.isDisabled('[data-choice=random]'),true);
  await page.locator('#cards button').first().focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.getAttribute('#cards :focus','data-choice'),'variant-eye-of-the-supercell');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.getAttribute('#cards :focus','data-choice'),'variant-rooftop-relay');
  await page.click('[data-choice=variant-heartbloom-sanctuary]');
  assert.match(await page.textContent('#unlockWays'),/Hummingbird/);
  await page.click('#unlockBack');await page.click('#cancelPick');
  assert.equal(await page.textContent('#stage strong'),'Big Forest');
  await page.click('#shop');await page.click('[data-page=challenges]');
  assert.equal(await page.locator('[aria-label="Tournament fighter"] option').count(),8);
  await page.click('[data-challenge=trial]');
  assert.equal(await page.textContent('#unlockTitle'),'Phoenix');
  await page.click('#unlockBack');await page.click('#exitVault');

  // Claim Battlefield, open a guaranteed fighter pack, then reload this save.
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const j=new Journal(localStorage);
    j.data.adventure.main.cleared=27;j.data.coins=5700;j.save();
  });
  await page.reload();await page.click('#achievements');
  assert.match(await page.textContent('[data-award="21"] .prizeText'),/Battlefield/);
  await page.click('[data-award="21"] button');
  await page.waitForSelector('[data-reward=main-battlefield]');
  await page.click('[data-page=shop]');await page.click('[data-pack="4"]');
  assert.equal(await page.locator('.loot[data-card=main-prison]').count(),1);
  await page.click('[data-card=phoenix]');await page.click('#unlockBack');
  await page.evaluate(async()=>Promise.all([...document.querySelectorAll('.loot img')].map(i=>i.decode())));
  await capture(page,'unlock-pack');
  await page.click('#purchase');
  const earned=await page.getAttribute('.prizes .prize:first-child','data-reward');
  assert.ok(earned&&!earned.startsWith('main-'));
  await page.evaluate(async()=>Promise.all([...document.querySelectorAll('.prize img')].map(i=>i.decode())));
  await capture(page,'unlock-reveal');
  await page.reload();await page.click('#player1');
  assert.equal(await page.locator('#cards .hasLock').count(),14);
  assert.ok(await page.locator('[data-choice="'+earned+'"]:not(.hasLock)').count());
  await page.click('#cancelPick');
  // Fill the remaining pack pool for free selection in the match checks.
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {available,packs,buy}=await import('./src/rewards.js');
    const j=new Journal(localStorage);
    if(!j.data.vault.stages.includes('main-battlefield')||j.data.coins!==0)throw Error('Unlock did not persist');
    j.data.coins=100000;
    while(available(j.data.vault,packs[1]).length)if(!j.trade(buy,1,()=>.45))throw Error('Pack failed');
  });
  await page.reload();await page.click('#stage');await page.click('[data-choice=main-battlefield]');
  await page.waitForSelector('#fight:enabled');
  assert.equal(await page.textContent('#stage strong'),'Battlefield');
  assert.equal(await page.locator('#level option').count(),10);
  for(const level of ['0','1','2','3','4','5','6','7','8','9','5']){
    await page.selectOption('#level',level);
    assert.equal(await page.inputValue('#level'),level);
    assert.equal(await page.textContent('#rival'),level==='0'?'P2':'CPU');
  }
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
  await page.keyboard.press('Escape');
  await page.click('#menu');
  await page.click('#player1');
  assert.equal(await page.locator('#cards button').count(),24);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.match(await page.locator('#fighterTitle').textContent(),/Falcon/);
  await page.click('[data-choice="phoenix"]');
  await page.click('#tabs button:last-child');
  await page.click('[data-choice="pterodactyl"]');
  await capture(page,'roster');
  await page.click('#done');
  await page.click('#stage');
  assert.equal(await page.locator('#cards button').count(),22);
  await capture(page,'stages');
  for(const [i,n] of [2,7,17].entries()){
    await page.locator('#tabs button').nth(i+1).click();
    assert.equal(await page.locator('#cards button').count(),n+1);
    await checkPreviews(page);
  }
  await page.locator('#tabs button').first().click();
  await page.click('[data-choice="main-ashfall-cathedral"]');
  await page.waitForSelector('#fight:enabled');
  assert.equal(await page.locator('#player1 .name span').innerText().then(t=>t.toLowerCase()),'phoenix');
  await capture(page,'custom');
  await page.click('header .controls');
  assert.match(await page.locator('.skills').textContent(),/Rebirth Supernova/);
  assert.match(await page.locator('.skills').textContent(),/Extinction Dive/);
  await page.keyboard.press('Escape');
  await page.click('#fight');
  await page.waitForTimeout(3100);
  await capture(page,'ashfall');
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowLeft');
  await page.keyboard.press('/');
  await page.waitForTimeout(270);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.up('Shift');
  await capture(page,'skills');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#outcome').textContent(),'Ashfall Cathedral');
  assert.match(await page.locator('#stats').textContent(),/Phoenix.*Pterodactyl/);
  await page.click('#retry');
  await page.keyboard.press('Escape');
  await page.click('#menu');
  await page.click('#player2');
  await page.click('[data-choice="phoenix"]');
  assert.equal(await page.getAttribute('[data-choice="phoenix"]','data-badge'),'P1 + P2');
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#player2 .name span'),'Pterodactyl');
  await page.click('#player2');
  await page.click('[data-choice="phoenix"]');
  await page.click('#done');
  await page.waitForSelector('#fight:enabled');
  await page.waitForSelector('#fight:focus');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#arena:visible');
  await page.keyboard.press('Escape');
  assert.match(await page.locator('#stats').textContent(),/P1 Phoenix.*P2 Phoenix/);
  await page.close();
  const mobile=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await capture(mobile,'mobile');
  await mobile.tap('#player2');
  await mobile.tap('[data-choice="titmouse"]');
  assert.match(await mobile.textContent('#unlockWays'),/Hummingbird/);
  await mobile.locator('#unlockArt').evaluate(img=>img.decode());
  assert.equal(await mobile.getAttribute('#unlockArt','src'),'assets/icons/titmouse.png');
  await capture(mobile,'unlock-mobile');
  await mobile.tap('#unlockBack');await mobile.tap('#cancelPick');
  await mobile.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const j=new Journal(localStorage),r=j.start('classic',0,'hummingbird');
    for(let i=0;i<8;i++)j.resolve(r,{winner:0,time:1200,ticks:3600,remaining:80,count:3});
    j.advanceScene(r);
  });
  await mobile.reload();await mobile.tap('#player2');
  await mobile.tap('[data-choice="titmouse"]');
  await capture(mobile,'mobile-roster');
  await mobile.tap('#done');
  await mobile.tap('#stage');
  await mobile.locator('#tabs button').last().tap();
  await capture(mobile,'mobile-stages');
  await mobile.tap('[data-choice="variant-heartbloom-sanctuary"]');
  await mobile.waitForSelector('#fight:enabled');
  await capture(mobile,'mobile-versus');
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
  await mobile.tap('#player1');
  await capture(mobile,'landscape-roster');
  await mobile.tap('[data-choice="random"]');
  await mobile.tap('#done');
  await mobile.tap('#stage');
  await capture(mobile,'landscape-stages');
  await mobile.tap('[data-choice="random"]');
  await mobile.waitForSelector('#fight:enabled');
  assert.equal(await mobile.textContent('#stage strong'),'Random');
  assert.equal(await mobile.textContent('#player1 .name span'),'Random');
  await mobile.tap('#fight');await mobile.waitForSelector('#arena:visible');
  await mobile.tap('#pauseButton');
  assert.equal(await mobile.textContent('#outcome'),'Heartbloom Sanctuary');
  assert.doesNotMatch(await mobile.textContent('#stats'),/Random/);
  await mobile.close();

  // Campaign checks run in a separate browser context with a fresh origin store.
  const solo=await open({viewport:{width:1440,height:900}});
  const soloShot=async(page,name)=>{
    await page.evaluate(async()=>{
      await Promise.all([...document.querySelectorAll('#journey img')].map(img=>img.decode()));
      await document.fonts.ready;
    });
    await capture(page,name);
  };
  const tab=(page,key)=>page.click('[data-mode="'+key+'"]');
  const disk=page=>page.evaluate(async()=>{
    const {SAVE_KEY}=await import('./src/progress.js');
    return JSON.parse(localStorage.getItem(SAVE_KEY));
  });
  await tab(solo,'story');
  assert.equal(await solo.locator('.chapter:disabled').count(),2);
  await solo.click('.segments button:first-child');
  await soloShot(solo,'story');
  await solo.click('#begin');
  await soloShot(solo,'prologue');
  await solo.keyboard.press('ArrowRight');
  const saved=await disk(solo);
  assert.equal(saved.story.runs.dead_air.line,1);
  assert.equal(saved.story.runs.dead_air.level,'easy');
  const text=await solo.textContent('.dialogue');
  await solo.reload();
  await tab(solo,'story');
  assert.equal(await solo.textContent('#begin'),'Continue');
  await solo.click('#begin');
  assert.equal(await solo.textContent('.dialogue'),text);
  await solo.click('#skipScene');
  await solo.click('#nextLine');
  await soloShot(solo,'dialogue');
  await solo.click('#skipScene');
  await soloShot(solo,'briefing');
  await solo.click('#launchSolo');
  await solo.waitForSelector('#arena:visible');
  await solo.waitForTimeout(2050);
  await solo.keyboard.down('a');
  await solo.waitForTimeout(420);
  await solo.keyboard.up('a');
  await soloShot(solo,'mission');
  await solo.keyboard.press('Escape');
  await solo.click('#menu');
  await tab(solo,'classic');
  await solo.click('[data-bird=phoenix]');
  assert.equal(await solo.textContent('#unlockTitle'),'Phoenix');
  await solo.click('#unlockBack');
  await solo.click('[data-bird=shoebill]');
  await soloShot(solo,'classic');
  await solo.click('#begin');
  await solo.click('#launchSolo');
  await solo.waitForSelector('#arena:visible');
  await solo.waitForTimeout(2280);
  await capture(solo,'classic-fight');
  await solo.keyboard.press('Escape');
  await solo.click('#menu');
  await tab(solo,'rush');
  await solo.click('[data-bird=phoenix]');
  await solo.click('#unlockBack');
  await earnPhoenix(solo);await tab(solo,'rush');
  await solo.click('[data-bird=phoenix]');
  await soloShot(solo,'rush');
  await solo.click('#begin');
  await solo.click('#launchSolo');
  await solo.waitForSelector('#arena:visible');
  await solo.waitForTimeout(2440);
  await capture(solo,'boss');
  await solo.keyboard.press('Escape');
  await solo.click('#menu');
  await solo.reload();
  const saves=await disk(solo);
  assert.equal(saves.story.runs.dead_air.part,'fight');
  assert.equal(saves.classic.runs.shoebill.index,0);
  assert.equal(saves.rush.runs.phoenix.deaths,0);
  await tab(solo,'story');
  await solo.click('#begin');
  await solo.waitForSelector('#launchSolo');
  await tab(solo,'versus');
  await solo.waitForSelector('#fight:enabled');
  await solo.close();

  const touch=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await touch.tap('[data-mode=story]');
  await soloShot(touch,'story-phone');
  await touch.tap('#begin');
  await soloShot(touch,'book-phone');
  await touch.tap('#skipScene');
  await touch.tap('#skipScene');
  await touch.tap('#launchSolo');
  await touch.waitForSelector('#arena:visible');
  await touch.waitForTimeout(2040);
  await capture(touch,'mission-phone');
  await touch.tap('#pauseButton');
  await touch.tap('#menu');
  await touch.tap('[data-mode=classic]');
  await soloShot(touch,'classic-phone');
  await touch.setViewportSize({width:844,height:390});
  await touch.tap('[data-mode=rush]');
  await soloShot(touch,'rush-landscape');
  await touch.close();

  // In a second isolated profile, load late checkpoints produced by the
  // campaign journal. Exercise restoration, art loading and the results UI.
  const late=await open({viewport:{width:1366,height:768}});
  await late.evaluate(async()=>{
    const {Journal,missions}=await import('./src/progress.js');
    const j=new Journal(localStorage);
    const win={winner:0,time:1200,ticks:3600,remaining:80,count:3};
    const c=j.start('classic',0,'eagle');
    for(let i=0;i<8;i++)j.resolve(c,win);
    const r=j.start('rush',0,'penguin');
    for(let i=0;i<6;i++)j.resolve(r,win);
    for(const [i,m] of missions.entries()){
      const s=j.start('story',i,m.choices[0]);
      j.setPart(s,'fight');j.resolve(s,win);j.advanceScene(s);
    }
  });
  await late.reload();
  await tab(late,'classic');
  await late.click('#begin');
  for(let i=0;i<5;i++)await late.click('#nextLine');
  await soloShot(late,'classic-ending');
  await late.click('#nextLine');
  await late.click('#finishSolo');
  assert.equal((await disk(late)).classic.records.eagle.clears,1);
  await tab(late,'rush');
  await late.click('#begin');
  assert.match(await late.textContent('.roundBody h2'),/Crown Of Nothing/i);
  await late.click('#launchSolo');
  await late.waitForSelector('#arena:visible');
  await late.waitForTimeout(2100);
  await capture(late,'rush-ex');
  await late.keyboard.press('Escape');
  await late.click('#menu');
  await tab(late,'story');
  await late.click('#begin');
  assert.equal(await late.textContent('#launchSolo'),'Run!');
  await late.click('#launchSolo');
  await late.waitForSelector('#arena:visible');
  await late.keyboard.down('d');
  await late.waitForTimeout(3000);
  await late.keyboard.up('d');
  await capture(late,'cave');
  await late.waitForSelector('#overlay:visible');
  assert.equal(await late.textContent('#result'),'The cave closed');
  assert.equal(await late.textContent('#stats'),'The charge overtook the tunnel.');
  assert.equal(await late.textContent('#resume'),'Retry escape');
  await late.click('#resume');
  await late.waitForSelector('#overlay',{state:'hidden'});
  assert.ok(await late.isVisible('#arena'));
  assert.equal((await disk(late)).story.runs.the_null_rock.part,'escape');
  await late.keyboard.press('Escape');
  await late.waitForSelector('#begin:visible');
  await late.close();

  // Play the two new tabs with direct browser input in their own profile.
  const trip=await open({viewport:{width:1440,height:900}});
  const fits=async page=>{
    const ok=await page.evaluate(()=>{
      const header=document.querySelector('header');
      const buttons=[...header.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width);
      return buttons.every((a,i)=>a.left>=0&&a.right<=innerWidth+1&&a.bottom<=header.getBoundingClientRect().bottom+1&&
        buttons.slice(i+1).every(b=>Math.min(a.right,b.right)<=Math.max(a.left,b.left)+1||Math.min(a.bottom,b.bottom)<=Math.max(a.top,b.top)+1));
    });
    assert.ok(ok,'Header controls overlap at '+JSON.stringify(page.viewportSize()));
  };
  await tab(trip,'adventure');
  await fits(trip);await soloShot(trip,'adventure');
  assert.equal(await trip.locator('.chapter:disabled').count(),2);
  assert.equal(await trip.locator('.actChoice option:disabled').count(),8);
  await trip.click('.segments button:first-child');
  await trip.click('#begin');
  await trip.keyboard.press('ArrowRight');
  await soloShot(trip,'beacon-intro');
  const line=await trip.textContent('.dialogue');
  assert.match(line,/Carrion Court/);
  await tab(trip,'episodes');
  await trip.click('[data-route=bat]');
  assert.match(await trip.textContent('#unlockWays'),/Pelican Episode/);
  await trip.click('#unlockBack');
  await trip.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const j=new Journal(localStorage);j.data.vault.counts[16]=8;j.save();
  });
  await trip.reload();await tab(trip,'episodes');await trip.click('#achievements');
  await trip.click('[data-award="16"] button');
  await trip.waitForSelector('[data-reward=bat]');await trip.click('#exitVault');
  await trip.waitForSelector('[data-route=bat]:not(.hasLock)');
  await trip.click('[data-route=bat]');await trip.click('#begin');
  await trip.click('#nextLine');
  await soloShot(trip,'echo-bat');
  await trip.reload();await tab(trip,'adventure');
  assert.equal(await trip.textContent('#begin'),'Continue');
  await trip.click('#begin');assert.equal(await trip.textContent('.dialogue'),line);
  await trip.click('#skipScene');await trip.click('#skipScene');
  await trip.click('#routeSkin');
  await trip.click('[data-skin=CITY_PIGEON]');await trip.click('#equip');await trip.click('#exitVault');
  await soloShot(trip,'adventure-fight');
  await trip.click('#launchSolo');await trip.waitForSelector('#arena:visible');
  await trip.waitForTimeout(2240);await trip.keyboard.down('d');await trip.waitForTimeout(350);await trip.keyboard.up('d');
  await capture(trip,'rooftop-sprint');
  await trip.keyboard.press('Escape');await trip.click('#menu');
  const current=await disk(trip);
  assert.equal(current.adventure.main.runs[0].level,'easy');
  assert.equal(current.adventure.main.runs[0].part,'fight');
  assert.equal(current.episodes.bat.runs[0].part,'pre');
  await trip.click('[data-route=tempest]');await soloShot(trip,'tempest');
  await trip.click('#begin');await trip.click('#skipScene');
  await trip.reload();await tab(trip,'adventure');
  assert.equal(await trip.getAttribute('[data-route=tempest]','aria-pressed'),'true');
  await tab(trip,'episodes');
  assert.equal(await trip.getAttribute('[data-route=bat]','aria-pressed'),'true');
  await trip.click('#begin');await trip.click('#nextLine');
  await trip.click('#launchSolo');await trip.waitForSelector('#arena:visible');
  await trip.waitForTimeout(2190);await capture(trip,'cave-whispers');
  await trip.keyboard.press('Escape');await trip.click('#menu');
  // Reach the united finale through the normal journal, including recruitment.
  await trip.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const j=new Journal(localStorage);
    for(let i=0;i<26;i++){
      const r=j.startRoute('main',i);
      j.setPart(r,'fight');j.resolve(r,{winner:0});
      while(r.part!=='done')j.advanceScene(r);
    }
  });
  await trip.reload();await tab(trip,'adventure');
  await soloShot(trip,'all-wings');
  await trip.click('#routeHero');
  await trip.click('[data-bird=eagle]');
  await trip.click('#skipToFight');await soloShot(trip,'united-lineup');
  await trip.click('#launchSolo');
  await trip.waitForSelector('#arena:visible',{timeout:25000});
  await trip.waitForTimeout(1650);await capture(trip,'united');
  await trip.waitForTimeout(3600);await capture(trip,'united-combat');
  await trip.close();

  const tripPhone=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await tripPhone.tap('[data-mode=adventure]');await fits(tripPhone);
  await soloShot(tripPhone,'adventure-phone');
  await tripPhone.tap('[data-mode=episodes]');await tripPhone.tap('[data-route=pelican]');
  assert.equal(await tripPhone.locator('.chapter:disabled').count(),4);
  await soloShot(tripPhone,'episodes-phone');
  await tripPhone.tap('#begin');await tripPhone.tap('#nextLine');
  await soloShot(tripPhone,'iron-beak-phone');
  for(const [width,height] of [[320,640],[844,390],[1024,768],[1280,720]]){
    await tripPhone.setViewportSize({width,height});
    await fits(tripPhone);
    if(width===844)await soloShot(tripPhone,'episode-wide');
  }
  await tripPhone.close();

  // Import a pre-shop profile. Story alone must never award an episode.
  // Complete the Pigeon Episode and claim its card in that same context.
  const store=await open({viewport:{width:1440,height:900}});
  const vaultShot=async(page,name)=>{
    await page.evaluate(async()=>{
      await Promise.all([...document.querySelectorAll('#vault img')].map(img=>img.decode()));
      await document.fonts.ready;
    });
    await capture(page,name);
  };
  await store.evaluate(async()=>{
    const {Journal,missions,SAVE_KEY}=await import('./src/progress.js');
    const legacy=new Journal(localStorage).data;
    delete legacy.vault;delete legacy.adventure;delete legacy.episodes;
    legacy.coins=3570;legacy.story.cleared=missions.slice(0,16).map(m=>m.id);
    legacy.classic.records.goose={clears:1,best:72100};
    localStorage.setItem(SAVE_KEY,JSON.stringify(legacy));
  });
  await store.reload();await store.click('#achievements');
  assert.equal(await store.locator('[data-award="25"] button').count(),0);
  await store.click('#exitVault');
  await store.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const j=new Journal(localStorage);
    const {awards}=await import('./src/rewards.js');
    for(const a of awards.slice(0,5))j.data.vault.counts[a.id]=a.goal;
    for(let i=0;i<4;i++){
      const r=j.startRoute('pigeon',i);
      j.setPart(r,'fight');j.resolve(r,{winner:0});
      if(i<3)j.advanceScene(r);
    }
  });
  await store.reload();await tab(store,'episodes');await soloShot(store,'episodes');
  await store.click('#begin');await store.click('#nextLine');
  await soloShot(store,'episode-complete');
  await store.click('.confirmSolo .linkBtn');
  await vaultShot(store,'achievements');
  await store.click('[data-award="25"] button');
  assert.ok((await disk(store)).vault.owned.includes('STORM_PIGEON'));
  await store.click('#vaultTabs [data-page=awards]');await store.click('#claimAll');
  assert.equal(await store.locator('.prizes .prize').count(),3);
  const claimed=await disk(store);
  await store.getByRole('button',{name:'Next ›',exact:true}).click();
  assert.match(await store.textContent('.receiptNav [role=status]'),/^2 \//);
  await store.getByRole('button',{name:'‹ Prev',exact:true}).click();
  assert.deepEqual(await disk(store),claimed);
  await store.click('#vaultTabs [data-page=shop]');
  const before=(await disk(store)).coins;
  await vaultShot(store,'shop');
  await store.click('[data-pack="0"]');
  await vaultShot(store,'offer');
  await store.click('#purchase');
  await vaultShot(store,'new-skin');
  await store.click('.prize button');
  const purchased=await disk(store);
  assert.equal(purchased.coins,before-550);
  assert.equal(purchased.vault.opened,1);
  const unlocked=purchased.vault.owned.at(-1);
  assert.ok(Object.values(purchased.vault.gear[0]).includes(unlocked));
  await store.reload();
  await store.click('#shop');
  await store.click('[data-page=skins]');
  await vaultShot(store,'skins');
  assert.equal(await store.getAttribute('[data-skin="'+unlocked+'"]','aria-pressed'),'true');
  await store.click('[data-skin=SKY_KING_EAGLE]');
  await store.click('#equip');
  await vaultShot(store,'equipped');
  await store.click('#exitVault');
  await store.waitForSelector('.portrait.left img[src*="sky-king-eagle"]');
  await store.waitForSelector('#fight:enabled');await capture(store,'king-menu');
  await store.click('#player2');
  await store.click('[data-choice=eagle]');
  await store.click('#pickSkin');
  await store.waitForSelector('#vault[open]');
  await store.click('#exitVault');
  await store.click('#done');
  await store.click('#fight');
  await store.waitForSelector('#arena:visible');
  await store.waitForTimeout(2950);
  await store.keyboard.press('t');
  await store.waitForTimeout(230);
  await capture(store,'king-mirror');
  await store.keyboard.press('Escape');
  await store.click('#menu');
  await earnPhoenix(store);
  await store.click('#shop');
  await store.click('[data-page=challenges]');
  await vaultShot(store,'challenges');
  await store.click('[data-challenge=trial]');
  await store.click('#launchSolo');
  await store.waitForSelector('#arena:visible');
  await store.waitForTimeout(2190);
  await capture(store,'trial');
  await store.keyboard.press('Escape');await store.click('#retry');
  assert.equal(await store.textContent('#retry'),'Confirm forfeit');
  await store.click('#resume');await store.keyboard.press('Escape');
  assert.equal(await store.textContent('#retry'),'Forfeit rite');
  await store.click('#menu');
  await store.click('[data-challenge=cup]');
  await soloShot(store,'tournament');
  const after=await disk(store);
  assert.equal(after.vault.runs.trial.index,0);
  assert.equal(after.vault.runs.trial.deaths,0);
  assert.equal(after.vault.runs.cup.bracket.length,8);
  assert.equal(after.coins,purchased.coins);
  assert.equal(after.story.cleared.length,16);
  await store.close();

  const pocket=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await pocket.tap('#shop');await vaultShot(pocket,'pocket-shop');
  await pocket.tap('[data-pack="4"]');
  assert.equal(await pocket.isEnabled('#purchase'),false);
  await vaultShot(pocket,'pocket-locked');
  await pocket.tap('[data-page=awards]');await vaultShot(pocket,'pocket-awards');
  await pocket.tap('[data-page=skins]');await vaultShot(pocket,'pocket-skins');
  await pocket.tap('[data-skin=CITY_PIGEON]');await pocket.tap('#equip');
  await pocket.reload();await pocket.tap('#player1');
  await pocket.tap('[data-choice=pigeon]');await pocket.tap('#pickSkin');
  assert.equal(await pocket.getAttribute('[data-skin=CITY_PIGEON]','aria-pressed'),'true');
  await pocket.tap('#exitVault');await pocket.tap('#done');
  await pocket.waitForSelector('.portrait.left img[src*="city-pigeon"]');
  await pocket.setViewportSize({width:844,height:390});
  await pocket.tap('#shop');await vaultShot(pocket,'shop-horizontal');
  await pocket.close();

  await checkAshfall(open,earnPhoenix,disk,capture);
  await checkVersus(open,capture);

  // Render every spawn with the real assets at the same aspect ratio as play.
  // Keep the full-size images short-lived and retain only the small review grids.
  const gallery=await open({viewport:{width:1440,height:810}});
  for(let batch=0;batch<4;batch++) {
    await gallery.evaluate(async batch=>{
      const {Renderer}=await import('./src/graphics.js');
      const {Match,SPECIAL,RIGHT,AIM_DOWN,AIM_UP}=await import('./src/match.js');
      const {birds,stages}=await import('./src/catalog.js');
      document.body.replaceChildren();
      const load=async src=>{
        const image=new Image();
        image.src='assets/'+src;await image.decode();return image;
      };
      for(let i=batch*12;i<Math.min(batch*12+12,stages.length);i++){
        const a=stages[i], pair=[birds[i%23],birds[(i+9)%23]];
        const m=new Match('normal',27,pair.map(b=>b.key),a.key);
        const [lHero,rHero]=await Promise.all(pair.map(b=>load(b.key+'-hero.png')));
        // Compare the full world at two simulation times without camera,
        // fighter or HUD movement masking a static or missing background.
        const board=document.createElement('canvas');
        board.width=600;board.height=300;
        const ink=board.getContext('2d',{willReadFrequently:true});
        function stageFrame(t){
          m.ticks=t-1;m.step();
          const v={left:-3000,top:-m.arena.origin,width:600,height:300,scale:.1};
          ink.save();ink.scale(.1,.1);ink.translate(3000,m.arena.origin);
          m.arena.stage.draw(ink,m,v,true,true);
          ink.restore();
          return new Uint32Array(ink.getImageData(0,0,600,300).data.buffer);
        }
        const first=stageFrame(1),later=stageFrame(311);
        if(!first.some((pixel,i)=>pixel!==later[i]))throw Error('Static stage '+a.key);
        const frame=document.createElement('canvas');
        frame.style.cssText='display:block;float:left;width:360px;height:202px';
        document.body.append(frame);
        const renderer=new Renderer(frame,{'0hero':lHero,'1hero':rHero});
        renderer.draw(m,0,0);
        const c=frame.getContext('2d');
        c.fillStyle='#051122db';c.fillRect(0,0,141,18);
        c.font='bold 12px Barlow';c.fillStyle='#fff';c.fillText(a.name,3,14);
        if(i<birds.length){
          const canvas=document.createElement('canvas');
          canvas.style.cssText=frame.style.cssText;
          const render=new Renderer(canvas,{'0hero':lHero,'1hero':rHero},{width:720,height:405});
          for(const way of [0,RIGHT,AIM_UP,AIM_DOWN,'ultimate']){
            const duel=new Match('local',27,pair.map(b=>b.key),a.key);
            const player=duel.birds[0];
            if(way==='ultimate')player.ult=100;
            render.reset();
            for(let tick=0;tick<120;tick++){
              duel.step(tick<21?SPECIAL|(way==='ultimate'?0:way):0);
              if(!tick&&!player.cast)throw Error(player.key+' failed to cast '+way);
              if(tick%12===0)render.draw(duel,12,0);
            }
          }
        }
        for(const image of new Set([lHero,rHero]))image.removeAttribute('src');
      }
    },batch);
    await capture(gallery,'arenas-'+batch);
  }
  console.log('Verified animated Canvas frames on 47 stages in Chrome.');
  console.log('Rendered 92 directional specials and 23 Ultimates with the desktop animation layers in Chrome.');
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
