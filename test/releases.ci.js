// Media and navigation checks only run in isolated headless Chrome on CI.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const url='http://127.0.0.1:8080/BirdFight3Web/';
const errors=[];
let page;
const click=selector=>page.click(selector);
const key=k=>page.keyboard.press(k);
const film=(root,id)=>root+' [data-trailer="'+id+'"]';
async function open(phone=false){
  page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:
    {viewport:{width:1440,height:900}});
  page.setDefaultTimeout(14000);
  page.on('pageerror',err=>{console.error(err.stack);errors.push(err.message);});
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url());});
  await page.addInitScript(()=>{
    window.files=[];
    const observer=new PerformanceObserver(entries=>{
      for(const e of entries.getEntries())if(e.name.endsWith('.mp4'))window.files.push(e.name);
    });
    observer.observe({type:'resource',buffered:true});
    window.pads=[];Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads});
  });
  await page.goto(url);await page.waitForSelector('#updateNews[open]');
  await page.evaluate(()=>document.fonts.ready);
}
async function shot(id){
  await page.screenshot({animations:'disabled',path:'studio-captures/'+id+'.png'});
}
async function pad(key){
  await page.evaluate(async n=>{
    for(const pressed of [false,true,false]){
      window.pads=[{id:'Menus',index:0,connected:true,axes:[0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:pressed&&i===n,value:Number(pressed&&i===n)}))}];
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }
  },key);
}
async function playing(duration){
  await page.waitForFunction(d=>{
    const v=document.getElementById('trailerVideo');
    return v.videoWidth===1280&&v.videoHeight===720&&Math.abs(v.duration-d)<.1&&!v.paused&&v.currentTime>.12;
  },duration);
}
async function seek(n){
  await page.locator('#trailerProgress').evaluate((el,value)=>{
    el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
  },n);
  await page.waitForFunction(()=>document.getElementById('trailerVideo').readyState>=2&&!document.getElementById('trailerVideo').seeking);
}
async function sample(){
  return page.locator('video').evaluate(v=>{
    const canvas=document.createElement('canvas');canvas.width=96;canvas.height=54;
    const g=canvas.getContext('2d');g.drawImage(v,0,0,96,54);
    return g.getImageData(0,0,96,54).data.reduce((sum,x)=>sum+x,0);
  });
}
async function fits(){
  assert.ok(await page.locator('#updateNews button').evaluateAll(nodes=>nodes.every(el=>{
    const b=el.getBoundingClientRect();
    return b.width>0&&b.height>0&&b.top>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1;
  })));
}
try{
  await open();
  assert.equal(await page.textContent('#newsTitle'),'REBIRTH UPDATE');
  assert.equal(await page.locator('#newsHighlights li').count(),5);
  await fits();await shot('rebirth');
  await key('ArrowLeft');
  assert.equal(await page.textContent('#newsTitle'),'POWER-UP CHAOS');
  assert.equal(await page.locator('#newsHighlights li').count(),4);
  await shot('chaos');await pad(15);
  assert.equal(await page.textContent('#newsTitle'),'REBIRTH UPDATE');
  assert.deepEqual(await page.evaluate(()=>window.files),[]);
  await click(film('#updateNews','sunscorch'));await playing(79);
  await key('p');assert.ok(await page.locator('video').evaluate(v=>v.paused));
  await seek(2);const first=await sample();
  await shot('sunscorch-controls');await key('h');
  assert.ok(await page.isHidden('#trailerChrome'));
  await seek(7);assert.notEqual(first,await sample());await shot('sunscorch');
  await key('h');await key('ArrowRight');await page.waitForFunction(()=>document.querySelector('video').currentTime>11.9);
  await key('r');await playing(79);
  assert.ok(await page.locator('video').evaluate(v=>v.currentTime<3));
  await pad(9);assert.ok(await page.locator('video').evaluate(v=>v.paused));
  await pad(0);await playing(79);await pad(1);
  assert.ok(await page.isVisible('#updateNews'));
  assert.equal(await page.getAttribute('video','src'),null);
  await click('#closeNews');await page.waitForSelector('#updateNews',{state:'hidden'});
  await page.reload();await page.waitForSelector('#pressStart');
  assert.ok(await page.isHidden('#updateNews'));
  await key('Enter');await click('[data-route=later]');
  await click('#hubToggle');await click('[data-route=settings]');await click('#option-help');await click('#option-news');
  assert.equal(await page.textContent('#closeNews'),'Back to settings');
  await click('#newsPrevious');await key('Escape');
  assert.ok(await page.isVisible('#option-news'));await click('#closeSettings');
  await key('Escape');await click('[data-route=vault]');await click('[data-vault=book]');
  await click('[data-category=maps]');await click(film('.pediaTools','sunscorch'));
  await playing(79);await key('Escape');
  assert.equal(await page.getAttribute('[data-category=maps]','aria-pressed'),'true');
  await click('#vaultBack');await click('[data-vault=movies]');await shot('trailers-vault');
  await click(film('#libraryBody','release'));await playing(109);
  await click('#playTrailer');await seek(34);await shot('release-controls');
  await click('#trailerMute');assert.ok(await page.locator('video').evaluate(v=>v.muted));
  await seek(108.6);await click('#playTrailer');
  await page.waitForFunction(()=>document.querySelector('video').ended);
  await click('#replayTrailer');await playing(109);await click('#closeTrailer');
  assert.ok(await page.isVisible('.show-movies'));
  await page.close();

  await open(true);await fits();await shot('rebirth-phone');
  await page.tap(film('#newsMovies','release'));await playing(109);
  await page.tap('#playTrailer');await seek(7.5);await shot('release-phone');
  await page.tap('#hideTrailer');await page.tap('video');assert.ok(await page.isVisible('#trailerChrome'));
  await page.tap('#closeTrailer');await page.tap('#closeNews');await page.tap('#pressStart');
  await page.tap('[data-route=later]');await page.tap('[data-route=vault]');await page.tap('[data-vault=book]');
  await page.tap(film('.pediaTools','sunscorch'));await playing(79);await page.tap('#closeTrailer');
  await page.setViewportSize({width:844,height:390});await page.reload();
  await page.tap('#pressStart');await page.tap('#hubToggle');
  await page.tap('[data-route=settings]');await page.tap('#option-help');await page.tap('#option-news');
  await fits();await shot('rebirth-wide');
  assert.deepEqual(errors,[]);
  console.log('Verified update history, both trailer decoders, transport, controller, Vault and phone playback.');
}catch(error){
  console.error(errors);await shot('release-failure').catch(()=>{});throw error;
}finally{await browser.close();}
