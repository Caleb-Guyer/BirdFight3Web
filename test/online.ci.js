// Real WebRTC, separate profiles, no mocked signaling or same-tab fallback.
// Never launch this interactive suite on a developer's Windows desktop.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('online-captures',{recursive:true});
const url='http://127.0.0.1:8080/BirdFight3Web/?menu=versus';
const browsers=[],pages=[],errors=[];
async function open(fragment='',phone=false){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  browsers.push(browser);
  const page=await browser.newPage(phone?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:
    {viewport:{width:1440,height:900}});
  pages.push(page);
  // Wait for the in-arena countdown on each client before sending inputs.
  await page.addInitScript(()=>{
    const draw=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(this.canvas.id==='arena'&&text==='GO!')window.sawGo=true;
      return draw.call(this,text,...args);
    };
  });
  page.setDefaultTimeout(12500);
  page.on('pageerror',err=>errors.push(err.message));
  page.on('websocket',ws=>console.log('Signaling over',new URL(ws.url()).origin));
  page.on('response',res=>{if(res.status()>=400)errors.push('Failed to load '+new URL(res.url()).pathname);});
  await page.goto(url+fragment);
  await page.waitForSelector('#fight:enabled');
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function shot(p,name){
  await p.evaluate(()=>Promise.all([...document.querySelectorAll('#net img')].map(i=>i.decode())));
  await p.screenshot({path:'online-captures/'+name+'.png',animations:'disabled'});
  if(await p.isVisible('#net'))assert.ok(await p.locator('#net').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'overflow '+name);
}
async function connected(p){
  await p.waitForSelector('#netRoom:visible, #netAlert:visible',{timeout:30000});
  assert.ok(await p.isVisible('#netRoom'),await p.innerText('#netAlert'));
}
const ready=async p=>{await p.click('#netReady');await p.waitForSelector('#netReady[aria-pressed=true]');};
const count=async(p,n)=>p.waitForFunction(n=>document.querySelectorAll('.netSlot:not(.empty)').length===n,n);
async function join(code,link=false,phone=false,unlock=false){
  const p=await open(link?'#join='+code:'',phone);
  if(unlock){
    assert.equal(await p.evaluate(async()=>{
      const {Journal}=await import('./src/progress.js');
      return new Journal(localStorage).enterCode('FEATHERDEV');
    }),'enabled');
    await p.reload();await p.waitForSelector('#fight:enabled');
  }
  if(link)assert.equal(await p.inputValue('#joinCode'),code);
  else{
    await p.click('#openOnline');
    await p.fill('#joinCode',code.toLowerCase().replace('-',''));
  }
  await p.click('#joinLobby');await connected(p);return p;
}
try{
  const host=await open();
  await shot(host,'main');
  await host.click('#openOnline');await shot(host,'entry');
  await host.fill('#joinCode','oops');await host.click('#joinLobby');
  assert.match(await host.textContent('#netAlert'),/ten characters/);
  await host.click('#createLobby');await connected(host);
  const code=await host.textContent('#roomCode');
  assert.match(code,/^[A-Z2-9]{5}-[A-Z2-9]{5}$/);
  assert.ok(await host.isDisabled('#netStart'));await shot(host,'created');
  const guest=await join(code,true,true);
  await count(host,2);
  console.log('Invite link joined a lobby between two separate Chrome processes');
  assert.ok(await guest.isHidden('#netRules'));assert.ok(await guest.isHidden('#netStart'));
  await guest.selectOption('#netBird','penguin');
  await guest.selectOption('#netVote','variant-crown-duel');
  await host.waitForFunction(()=>document.querySelectorAll('.netSlot strong')[1].textContent==='Penguin');
  await ready(host);await ready(guest);await host.waitForSelector('#netStart:enabled');
  await host.click('#netRules');await host.click('#buildRules');
  await host.fill('[aria-label="Ruleset name"]','Crown Clash');
  for(const [field,v] of Object.entries({type:1,hp:90,stocks:1,seconds:90,launch:120,damage:80,wins:2,pool:'main'}))
    await host.selectOption('#rule-'+field,String(v));
  for(const field of ['items','hazards','ultimates'])await host.uncheck('#rule-'+field);
  await host.click('.labExclude summary');await host.check('.excludeList [value="main-city"]');
  await host.click('#saveRules');await guest.waitForFunction(()=>document.getElementById('netRuleName').textContent==='Crown Clash');
  assert.equal(await guest.getAttribute('#netReady','aria-pressed'),'false');
  assert.ok(await host.isDisabled('#netStart'));
  assert.match(await guest.textContent('#netDetails'),/90 HP.*No items.*120% launch.*First to 2/);
  assert.match(await guest.textContent('#netExclude'),/Rooftops/);
  await shot(guest,'phone-lobby');await ready(guest);await ready(host);
  await host.waitForSelector('#netStart:enabled');await shot(host,'ready');
  await host.click('#netStart');await guest.waitForFunction(()=>document.getElementById('netTitle').textContent.includes('starts'));
  await guest.click('#netReady');
  await host.waitForFunction(()=>document.getElementById('netAlert').textContent.includes('cancelled'));
  await ready(guest);await ready(host);await host.click('#netStart');
  await shot(host,'countdown');
  await Promise.all([host,guest].map(p=>p.waitForSelector('#arena:visible',{timeout:24000})));
  assert.match(await guest.textContent('#netBadge'),/P2/);
  await Promise.all([host,guest].map(p=>p.waitForFunction(()=>window.sawGo)));
  await host.keyboard.press('e');await guest.tap('#touch [data-key="4"]');
  await host.waitForTimeout(450);
  await shot(host,'fight-host');await shot(guest,'fight-guest');
  await guest.keyboard.down('d');
  await Promise.all([host,guest].map(p=>p.waitForSelector('#overlay:visible',{timeout:30000})));
  await guest.keyboard.up('d');
  for(const p of [host,guest]){
    assert.equal(await p.textContent('#result'),'Eagle wins!');
    await p.waitForSelector('#watch:visible');
    assert.equal(await p.evaluate(async()=>{
      const {Archive}=await import('./src/archive.js');
      const {Playback}=await import('./src/replay.js');
      const lib=new Archive();await lib.pending;
      const r=new Playback(await lib.read(lib.replays[0].id));
      r.seek(r.length);
      return r.game.winnerName;
    }),'Eagle');
    assert.match(await p.textContent('#outcome'),/First to 2.*1 – 0/);
  }
  assert.equal(await host.textContent('#resume'),'Next round');
  assert.ok(await guest.isDisabled('#resume'));
  assert.match(await host.textContent('#earnings'),/80 Bird Coins/);
  assert.ok(await guest.isHidden('#earnings'));
  console.log('Both devices confirmed the same winner and score');
  await shot(host,'result');
  await host.click('#retry');await guest.waitForSelector('#netRoom:visible');
  const third=await join(code),fourth=await join(code,false,false,true);
  await Promise.all(pages.map(p=>count(p,4)));
  await host.click('#netTeams');await third.waitForSelector('#netTeam:visible');
  await third.selectOption('#netBird','pigeon');
  await third.waitForSelector('#netSkin:enabled');await third.selectOption('#netSkin','CITY_PIGEON');
  await fourth.selectOption('#netBird','vulture');
  await fourth.focus('#netBird');
  for(const key of 'null')await fourth.keyboard.press(key);
  await host.waitForFunction(()=>document.querySelectorAll('.netSlot strong')[3].textContent==='The Null Rock');
  await fourth.waitForFunction(()=>document.querySelectorAll('.netSlot strong')[3].textContent==='The Null Rock');
  assert.equal(await fourth.inputValue('#netSkin'),'NULL_ROCK_VULTURE');
  for(const p of pages)await ready(p);
  await host.waitForSelector('#netStart:enabled');await shot(host,'four');
  // The host and guest already saw GO in round one. Require a fresh
  // countdown on every client before exercising the four-player match.
  await Promise.all(pages.map(p=>p.evaluate(()=>{window.sawGo=false;})));
  await host.click('#netStart');
  await Promise.all(pages.map(p=>p.waitForSelector('#arena:visible',{timeout:22000})));
  await Promise.all(pages.map(p=>p.waitForFunction(()=>window.sawGo)));
  await fourth.keyboard.press('Shift');await third.keyboard.press('Space');
  await host.waitForTimeout(2800);
  // A delayed bundle temporarily replaces the seat label with "Waiting
  // for players…". Require each seat to resume before the room times out.
  await Promise.all(pages.map(async(p,i)=>{
    await p.waitForFunction(seat=>document.getElementById('netBadge').textContent==='Online · You are P'+seat,i+1);
    assert.ok(await p.isVisible('#arena'));
    assert.ok(await p.isVisible('#netBadge'));
  }));
  await shot(host,'four-fight');
  await fourth.keyboard.press('Escape');await fourth.click('#netLeave');
  await host.waitForSelector('#netRoom:visible');await count(host,3);await count(guest,3);
  assert.match(await host.textContent('#netAlert'),/player left/);
  await host.click('#closeOnline');await host.click('#netLeave');
  await guest.waitForSelector('#netEntry:visible');
  assert.match(await guest.textContent('#netAlert'),/host/i);
  console.log('Four browsers joined by code, played and handled guest and host departures');
  assert.deepEqual(errors,[]);
}catch(error){
  for(const [i,page] of pages.entries()){
    console.log('Player',i+1,await page.evaluate(()=>['netTitle','netAlert','netReadyInfo','netBadge','result'].map(id=>document.getElementById(id)?.textContent)));
    await page.screenshot({path:'online-captures/failure-'+(i+1)+'.png',animations:'disabled'});
  }
  if(errors.length)console.error(errors);
  throw error;
}finally{await Promise.all(browsers.map(b=>b.close()));}
