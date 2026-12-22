// All input stays in the isolated GitHub-hosted Linux browser.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let page;
async function open(phone=false){
  page=await browser.newPage(phone?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:
    {viewport:{width:1440,height:900}});
  page.setDefaultTimeout(11000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url());});
  await page.addInitScript(()=>{
    window.pads=[];
    Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
  });
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/');
  await page.click('#closeNews');
  await page.waitForSelector('#pressStart');
}
async function shot(name){
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.allSettled([...document.querySelectorAll('#front img,dialog[open] img')].map(i=>i.decode()));
  });
  await page.screenshot({path:'studio-captures/'+name+'.png',animations:'disabled'});
}
const route=id=>'#front [data-route="'+id+'"]';
const card=id=>'.clawGrid [data-id="'+id+'"]';
const dock=i=>'.docks [data-seat="'+i+'"]';
const click=id=>page.click(id);
const key=k=>page.keyboard.press(k);
async function pads(...states){
  await page.evaluate(async states=>{
    window.pads=states.map((pressed,index)=>pressed&&({index,id:'Test '+index,connected:true,axes:[],
      buttons:Array.from({length:17},(_,i)=>({pressed:pressed.includes(i),value:+pressed.includes(i)}))}));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  },states);
}
async function fits(){
  assert.ok(await page.locator('#clawSelect').evaluate(el=>{
    const r=el.getBoundingClientRect();
    return [...el.querySelectorAll('button:not([hidden])')].every(b=>{
      const rect=b.getBoundingClientRect();
      return rect.top>=r.top-1&&rect.bottom<=r.bottom+1&&rect.left>=r.left-1&&rect.right<=r.right+1;
    });
  }));
}
try{
  await open();await shot('title');
  await key('Escape');assert.ok(await page.isVisible('#pressStart'));
  await key('Space');await page.waitForSelector('.welcome');
  assert.equal(await page.locator('.welcome li').count(),8);
  await shot('invitation');await key('Enter');
  await page.waitForSelector('#practice[open]');
  assert.equal(await page.locator('.lessonCard').count(),8);
  await click('#exitPractice');await shot('hub');
  assert.equal(await page.locator('#hubPreview img').count(),3);
  assert.equal(await page.textContent('.hubInfo strong'),'Fight');
  await page.focus(route('fight'));await key('ArrowDown');assert.equal(await page.textContent('.hubInfo strong'),'Story — The Still Sky');
  await page.reload();await page.waitForSelector('#pressStart');
  await pads([0],[]);await pads([],[]);
  await page.waitForSelector('.hubGrid');assert.equal(await page.locator('.welcome').count(),0);
  await click('#hubToggle');await shot('drawer');await click(route('settings'));
  await click('#closeSettings');await key('Escape');
  await click(route('vault'));await click('#closeVault');
  await click(route('network'));await click('#closeOnline');
  await click(route('story'));await shot('story-title');await key('Escape');
  await click(route('story'));await key('Enter');await page.waitForSelector('#home.solo');await key('Escape');
  await click(route('games'));await click(route('legacy'));await key('Escape');await key('Escape');
  await click(route('fight'));await click(route('battle'));
  await page.selectOption('#fighterCount','4');
  await click('#chooseLineup');await shot('claws');await fits();
  assert.equal(await page.locator('.clawGrid button').count(),24);
  const hands=page.locator('.clawHand.closed');
  await page.keyboard.down('Space');await page.keyboard.down('Enter');
  assert.equal(await hands.count(),2);
  await page.keyboard.down('w');await page.keyboard.down('ArrowUp');
  await page.waitForFunction(()=>[...document.querySelectorAll('.clawToken.dragging')].every(el=>
    el.querySelector('b').getBoundingClientRect().top<innerHeight*.67));
  await page.keyboard.up('ArrowUp');await page.keyboard.up('w');
  await page.keyboard.up('Space');await page.keyboard.up('Enter');
  assert.equal(await hands.count(),0);
  await key('Escape');await click('#chooseLineup');
  await pads([0],[0]);assert.equal(await hands.count(),2);
  await pads([],null);assert.equal(await hands.count(),0);
  await click(card('falcon'));await page.waitForSelector('#unlockInfo[open]');await key('Escape');
  await page.locator('.clawToken[data-seat="0"] b').dragTo(page.locator(card('turkey')));
  assert.match(await page.textContent(dock(0)),/turkey/i);
  for(const [i,name] of ['pigeon','pigeon','eagle','penguin'].entries()){
    await click(dock(i));await page.click(card(name),{position:{x:16,y:28}});
  }
  assert.equal(await page.locator('.clawToken.shared').count(),2);
  await click('#clawAdvance');await shot('stages');await fits();
  assert.equal(await page.locator('.clawGrid button').count(),48);
  await pads([],[]);await pads([0],[0]);assert.equal(await hands.count(),2);
  await pads([],[]);await click(dock(1));await click(card('main-city'));
  assert.match(await page.textContent('#selectedMap'),/rooftops/i);
  await click('#clawAdvance');await page.waitForSelector('#battle:visible');
  assert.match(await page.getAttribute('#battle','aria-label'),/rooftops/i);
  await key('Escape');await click('#menu');await click('#closeLab');
  await click(route('versus'));await page.waitForSelector('#fight:enabled');
  await click('#stage');await click('#openClaws');await click(card('main-skycliffs'));await click('#clawAdvance');
  await page.waitForSelector('#fight:enabled');await click('#hubHome');
  await page.waitForSelector('.hubGrid');await page.close();

  await open(true);await shot('title-phone');await page.tap('#pressStart');await shot('invite-phone');
  await page.tap(route('later'));await shot('hub-phone');
  await page.reload();await page.tap('#pressStart');await page.waitForSelector('.hubGrid');
  await page.tap(route('fight'));await page.tap(route('battle'));await page.tap('#chooseLineup');
  await shot('claws-phone');await fits();
  await page.tap(dock(0));await page.tap(card('pigeon'));
  await page.tap('#clawAdvance');await shot('stages-phone');await fits();
  await page.tap(card('main-city'));await page.tap('#clawSave');
  assert.equal(await page.inputValue('#eventStage'),'main-city');
  assert.match(await page.getAttribute('.labPortrait[data-slot="0"]','aria-label'),/pigeon/i);
  assert.deepEqual(errors,[]);
  console.log('Title, Academy, hub, local match, quick play, independent claws, controllers and touch passed');
}catch(e){
  console.error(errors);await shot('front-failure').catch(()=>{});throw e;
}finally{await browser.close();}
