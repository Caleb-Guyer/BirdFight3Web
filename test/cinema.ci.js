import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {endings} from '../src/cinema/desktop.js';
import {SAVE_KEY} from '../src/progress.js';

assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
let page;
const click=s=>page.click(s);
const press=k=>page.keyboard.press(k);
const saved=()=>page.evaluate(key=>localStorage.getItem(key),SAVE_KEY);
const ready=()=>page.waitForSelector('#fight:enabled');
const movie=part=>page.waitForSelector('#cinema[open][data-part="'+part+'"]');
const music=(file,loop=true)=>page.waitForFunction(([file,loop])=>window.players.some(a=>
  !a.paused&&a.loop===loop&&a.currentSrc.endsWith('/'+file)&&a.currentTime>0),[file,loop]);
const silence=()=>page.waitForFunction(()=>window.players.every(a=>!a.src.includes('music-')||a.paused));
async function open(phone=false){
  page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}});
  page.setDefaultTimeout(14000);
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  await page.addInitScript(()=>{
    window.players=[];
    window.Audio=new Proxy(Audio,{construct(type,args){
      const a=Reflect.construct(type,args);window.players.push(a);return a;
    }});
  });
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');await ready();
}
async function shot(name){
  await page.screenshot({path:'studio-captures/cinema-'+name+'.png'});
  const overflow=await page.evaluate(()=>[...document.querySelectorAll('#cinema,.filmBar,.filmButtons')]
    .filter(el=>el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2).map(el=>el.className||el.id));
  assert.deepEqual(overflow,[],name);
  assert.equal(await page.locator('.filmFallback').count(),0);
}
const frame=()=>page.locator('#cinema canvas').evaluate(c=>c.toDataURL('image/jpeg',.4));
try{
  await open();await click('[data-mode=story]');await click('#begin');await movie('opening');
  await music('music-prologue.mp3');await shot('opening');
  await press('m');await press('ArrowRight');await page.waitForTimeout(330);await shot('curl');
  await page.waitForTimeout(650);await click('#leaveScene');await silence();
  await click('#begin');await movie('opening');assert.equal(await page.getAttribute('#cinema','data-line'),'1');
  await click('#skipScene');await movie('pre');await music('music-city.mp3');
  await press('m');await page.waitForTimeout(400);
  const a=await frame();await page.waitForTimeout(270);assert.notEqual(await frame(),a);
  await press('p');await silence();const still=await frame();
  await page.waitForTimeout(250);assert.equal(await frame(),still);
  await press('p');await music('music-city.mp3');await press('ArrowRight');await page.waitForTimeout(900);
  await shot('dialogue');await click('#leaveScene');
  assert.equal(JSON.parse(await saved()).story.runs.dead_air.line,1);
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {classic}=await import('./src/episodes.js');
    const j=new Journal(localStorage);
    if(j.enterCode('FEATHERDEV')!=='enabled')throw Error('Could not prepare movie gallery');
    for(const k of Object.keys(classic))j.data.classic.records[k]={clears:1,best:220};
    const r=j.start('story',39,'pigeon');j.setPart(r,'epilogue');
  });
  await page.reload();await ready();
  await click('[data-mode=story]');await click('#begin');await movie('epilogue');
  await music('music-credits.mp3');
  await page.waitForFunction(()=>window.players.some(a=>a.currentSrc.endsWith('music-credits.mp3')&&a.currentTime>2));
  await click('#skipScene');await movie('credits');await music('music-credits.mp3',false);
  assert.ok(await page.evaluate(()=>window.players.some(a=>a.currentSrc.endsWith('music-credits.mp3')&&a.currentTime<2)));
  await click('#skipScene');await movie('after');await music('music-boss.mp3');
  await click('#skipScene');await page.waitForSelector('#finishSolo');
  assert.ok(JSON.parse(await saved()).story.seen.includes('s81_beyond_the_map'));
  const before=await saved();
  await click('#openVault');await click('[data-vault=movies]');
  await click('[data-scene=s03_harbor_alarm]');await movie('pre');
  await page.selectOption('#cinema select','goose');await music('music-dock.mp3');
  await page.waitForTimeout(800);await shot('vault');await press('Escape');
  await click('[data-scene=epilogue]');await music('music-credits.mp3');await shot('epilogue');await click('#skipScene');
  await click('[data-scene=credits]');await movie('credits');await music('music-credits.mp3',false);
  await shot('credits');await click('#skipScene');await click('#vaultBack');
  await click('[data-vault=endings]');
  for(const [key,e] of Object.entries(endings)){
    await click('[data-scene="'+key.toLowerCase()+'"]');await movie('ending');
    await music(e.musicCue);
    assert.equal(await page.textContent('#cinema .dialogue'),e.beats[0].narration);
    if(['ROADRUNNER','EAGLE','PENGUIN'].includes(key)){
      await page.waitForTimeout(820);await shot(key.toLowerCase());
      const image=await frame();await page.waitForTimeout(220);assert.notEqual(await frame(),image);
    }
    await click('#skipScene');await silence();
  }
  assert.equal(await saved(),before);
  // Use the real renderer with a deterministic timestamp to review every
  // ending in a single contact sheet. No menu or campaign is modified.
  const gallery=await page.evaluate(async()=>{
    const {Film}=await import('./src/cinema/film.js');
    const {endings}=await import('./src/cinema/desktop.js');
    const c=document.createElement('canvas'),sheet=document.createElement('canvas');
    c.width=480;c.height=270;sheet.width=1920;sheet.height=1620;
    const ctx=c.getContext('2d'),all=sheet.getContext('2d');
    let n=0;
    for(const key of Object.keys(endings)){
      const f=new Film({mode:'classic',index:7,hero:key.toLowerCase(),part:'ending',line:4,replay:true},ctx);
      f.tick(3.3);f.draw();all.drawImage(c,n%4*480,Math.floor(n/4)*270);n++;
    }
    const credits=new Film({mode:'story',index:39,hero:'pigeon',part:'credits',line:0,replay:true},ctx);
    credits.tick(19);credits.draw();all.drawImage(c,1440,1350);
    return sheet.toDataURL().split(',')[1];
  });
  await writeFile('studio-captures/cinema-grid.png',Buffer.from(gallery,'base64'));
  const books=await page.evaluate(async()=>{
    const {Film}=await import('./src/cinema/film.js');
    const sheet=document.createElement('canvas'),c=document.createElement('canvas');
    c.width=400;c.height=225;sheet.width=1600;sheet.height=1125;
    const ctx=c.getContext('2d'),all=sheet.getContext('2d');
    let n=0;
    for(const part of ['opening','epilogue']){
      const f=new Film({mode:'story',index:part==='opening'?0:39,hero:'pigeon',part,replay:true},ctx);
      const text=ctx.fillText.bind(ctx);
      ctx.fillText=(s,x,y,width)=>{
        if(x===1035&&(y>885||y>302&&y<365))throw Error('Book text does not fit '+s);
        text(s,x,y,width);
      };
      while(!f.ended){
        f.tick(1.4);f.draw();all.drawImage(c,n%4*400,Math.floor(n/4)*225);
        f.next();n++;
      }
      ctx.fillText=text;
    }
    return sheet.toDataURL().split(',')[1];
  });
  await writeFile('studio-captures/cinema-books.png',Buffer.from(books,'base64'));
  await page.close();await open(true);
  await page.tap('[data-mode=story]');await page.tap('#begin');await movie('opening');await shot('phone-book');
  await page.tap('#skipScene');await movie('pre');await page.waitForTimeout(860);await shot('phone');
  await page.tap('#nextLine');await page.tap('#nextLine');await page.waitForTimeout(860);await shot('phone-text');
  await page.setViewportSize({width:844,height:390});await shot('landscape');
  assert.deepEqual(errors,[]);
  console.log('Verified campaign checkpoints, motion, music, credits, phone controls and all 23 Vault endings.');
}catch(e){
  console.log(errors);
  await page.screenshot({path:'studio-captures/cinema-failure.png'});
  throw e;
}finally{await browser.close();}
