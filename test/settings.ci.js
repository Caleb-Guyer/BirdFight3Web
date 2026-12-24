// Only exercise the UI inside a fresh, headless GitHub-hosted browser.
import assert from 'node:assert/strict';
import {probeAudio,checkAudio,recordEffects} from './audio.ci.js';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('settings-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const url='http://127.0.0.1:8080/BirdFight3Web/?menu=versus';
const errors=[];
let page;
async function open(phone=false){
  page=await browser.newPage(phone?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1440,height:900}});
  page.setDefaultTimeout(11000);
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url());});
  if(!phone)await page.addInitScript(()=>{
    window.pads=[];
    Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
  });
  await page.goto(url);await ready();
}
async function ready(){
  await page.waitForSelector('#fight:enabled');await page.evaluate(()=>document.fonts.ready);
}
async function shot(name){
  await page.evaluate(()=>Promise.allSettled([...document.querySelectorAll('dialog[open] img')].map(i=>i.decode())));
  await page.screenshot({path:'settings-captures/'+name+'.png',animations:'disabled'});
  if(await page.isVisible('#settings')){
    assert.ok(await page.locator('#optionsBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow in '+name);
  }
}
const key=k=>page.keyboard.press(k);
const click=id=>page.click('#'+id);
const option=name=>click('option-'+name);
const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.settings.v1')));
const setRange=(id,value)=>page.locator('#opt-'+id).evaluate((el,v)=>{
  el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
},value);
async function pad(pressed=[],axes=[],index=0){
  await page.evaluate(async([pressed,axes,index])=>{
    window.pads[index]=pressed===null?null:{index,id:'Virtual standard pad '+(index+1),mapping:'standard',connected:true,axes,
      buttons:Array.from({length:17},(_,n)=>({pressed:pressed.includes(n),value:+pressed.includes(n)}))};
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  },[pressed,axes,index]);
}
async function tap(n){await pad([n]);await pad();}
try{
  await open();await shot('menu');await probeAudio(page);
  await click('openSettings');await shot('options');
  assert.equal(await page.locator('.optionTile').count(),6);
  await option('gameplay');await click('opt-mutators');
  assert.match(await page.textContent('#optionsBody'),/Power-Up Chaos/);
  await click('opt-competition');
  assert.equal(await page.getAttribute('#opt-mutators','aria-pressed'),'false');
  await shot('gameplay');await click('opt-competition');await click('optionBack');
  await option('audio');await setRange('music',31);await setRange('sfx',73);
  await click('opt-muted');assert.equal((await stored()).muted,true);
  await checkAudio(page,true);
  await click('opt-muted');await checkAudio(page,false);await recordEffects(page);
  await shot('audio');await key('Escape');
  await option('display');await setRange('brightness',65);
  for(const id of ['shake','ambient','particles'])await click('opt-'+id);
  await page.selectOption('#opt-fps','30');await shot('display');await click('optionBack');
  await option('controls');await click('bind-3-0');await key('Enter');
  await click('bindPlayer1');assert.equal(await page.textContent('#bind-3-0'),'Space');
  await click('bindPlayer0');await click('bind-3-0');await key('F3');
  assert.match(await page.textContent('#bindingStatus'),/reserved/);
  await key('Escape');assert.equal(await page.textContent('#bind-3-0'),'Enter');
  await click('bind-3-0');await key('z');await click('bind-4-0');await key('x');
  assert.equal(await page.textContent('#bind-3-0'),'Z');await shot('keys');
  await pad();await click('device-pad');await page.waitForSelector('#padStatus');
  assert.match(await page.textContent('#padStatus'),/Virtual standard pad/);
  await click('bind-3-0');await tap(0);
  assert.equal(await page.textContent('#bind-3-0'),'A');
  assert.equal(await page.textContent('#bind-2-0'),'X');
  await click('bind-3-1');await pad([],[0,0,.91]);await pad();
  assert.equal(await page.textContent('#bind-3-1'),'Axis 2+');await shot('pad');
  await click('bind-0-0');await tap(10);
  await click('bindPlayer1');await click('bind-0-0');await tap(1);
  assert.match(await page.textContent('#bindingStatus'),/canceled/);
  await click('device-wii');await click('bindPlayer2');
  await page.selectOption('#padLayout','2');await page.selectOption('#padPort','3');
  await shot('wii');await click('closeSettings');
  await page.reload();await ready();
  const data=await stored();
  assert.deepEqual([data.music,data.sfx,data.fps,data.brightness,data.shake,data.ambient,data.particles],[31,73,30,65,false,false,false]);
  assert.deepEqual(data.pads[0].buttons[3],['b0','x2+']);assert.equal(data.pads[2].layout,2);assert.equal(data.pads[2].port,'3');
  await page.click('header .controls');
  assert.equal(await page.textContent('#guide table:first-of-type tbody tr:nth-child(3) td:nth-child(2)'),'Z');
  await pad();await tap(5);
  assert.match(await page.textContent('#guide table:first-of-type tbody tr td:nth-child(2)'),/LS/);
  await click('editBindings');assert.equal(await page.textContent('#bind-3-0'),'Z');
  await click('closeSettings');await click('closeGuide');
  await click('openSettings');await option('help');await option('roster');
  assert.equal(await page.locator('.guideBird').count(),23);await shot('roster');
  await click('guide-penguin');assert.match(await page.textContent('.moveList'),/W \+ X/);
  await shot('moves');
  await pad();await tap(1);assert.equal(await page.locator('.guideBird').count(),23);
  await tap(1);await tap(1);await tap(14);await tap(12);assert.equal(await page.evaluate(()=>document.activeElement.id),'option-controls');
  await tap(0);await page.waitForSelector('#device-pad[aria-pressed=true]');
  const focus=()=>page.evaluate(()=>document.activeElement.id);
  assert.equal(await focus(),'device-pad');
  await tap(5);assert.equal(await focus(),'device-wii');
  await tap(4);assert.equal(await focus(),'device-pad');
  // Cycle through all four players and reach both adjacent selects.
  for(let i=0;i<6;i++)await tap(5);
  assert.equal(await focus(),'padPort');
  await tap(5);assert.equal(await focus(),'padLayout');
  await tap(1);await tap(1);
  await click('openSettings');await option('network');
  await page.locator('#optionsBody button').click();await page.waitForSelector('#net[open]');await click('closeOnline');
  console.log('Verified six sections, key swapping, gamepad remapping, menus, move guide and reload');
  await click('openTraining');assert.match(await page.textContent('#trainingMoves'),/W \+ X/);
  await click('startPractice');await page.waitForSelector('#telemetry:visible');
  await key('F3');await page.waitForSelector('#diagnostics:visible');
  assert.match(await page.textContent('#diagnostics'),/DPS\s+Specials/);
  await key('F3');assert.ok(await page.isHidden('#diagnostics'));
  await key('F9');await key('Space');await key('F10');
  assert.ok(await page.isHidden('#frameBar'));
  await key('z');await key('F10');await page.waitForSelector('#frameBar');
  await key('F5');await tap(0);await key('F10');await page.waitForSelector('#frameBar');
  await key('F5');await pad([],[0,-.9]);await key('F10');
  await page.waitForFunction(()=>document.getElementById('moveLine').textContent.startsWith('Up'));
  await pad();await tap(9);await page.waitForSelector('#pauseSettings');
  await click('pauseMoves');
  assert.equal(await page.locator('.movePanel').count(),5);
  assert.match(await page.textContent('.moveHead'),/P1/);
  await click('fightNext');assert.match(await page.textContent('.moveHead'),/P2 · Dummy/);
  await click('fightNext');assert.match(await page.textContent('.moveHead'),/P1/);
  await page.locator('.fightTabs button').nth(1).click();
  assert.match(await page.textContent('#fightBindings'),/AttackZ/);
  await page.locator('.fightTabs button').last().click();
  await page.waitForSelector('#option-controls');await click('closeSettings');
  await click('pauseSettings');await option('controls');await shot('paused');
  await click('bind-4-0');await key('v');await click('closeSettings');
  assert.match(await page.textContent('#trainingOptions .trainingMoves'),/W \+ V/);
  await tap(1);await page.waitForSelector('#telemetry:visible');
  await pad(null);await page.waitForSelector('#overlay:visible');
  await click('menu');await click('exitPractice');
  await click('openSettings');await option('controls');await click('resetControls');
  await page.locator('.bindingFoot .goldBtn').click();
  const reset=await stored();
  assert.equal(reset.keys[0][3],'Space');assert.equal(reset.pads[2].layout,0);assert.equal(reset.fps,30);
  console.log('Verified remapped combat, pause, disconnect and control reset in Training');
  // A saved full-screen preference can be switched off before entering a new fight.
  await page.evaluate(()=>{const key='birdfight3-web.settings.v1',data=JSON.parse(localStorage.getItem(key));
    data.fullscreen=true;localStorage.setItem(key,JSON.stringify(data));});
  await page.reload();await ready();await click('openSettings');await option('display');
  if(await page.isEnabled('#opt-fullscreen')){
    await click('opt-fullscreen');assert.equal((await stored()).fullscreen,false);
    await click('opt-fullscreen');assert.equal((await stored()).fullscreen,true);
    await click('opt-fullscreen');assert.equal((await stored()).fullscreen,false);
  }
  await open(true);
  await shot('mobile-menu');await page.tap('#openSettings');await shot('mobile-settings');
  await page.tap('#option-controls');await shot('mobile-keys');await page.tap('#device-pad');await shot('mobile-pad');
  await page.tap('#optionBack');await page.tap('#option-display');await shot('mobile-display');
  assert.deepEqual(errors,[]);
}catch(error){
  if(page)await page.screenshot({path:'settings-captures/error.png'});
  console.log(errors);throw error;
}finally{await browser.close();}
