// Only run in disposable browser contexts on the remote GitHub Linux runner.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
try{
  for(const phone of [false,true]){
    const page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:
      {viewport:{width:1366,height:768}});
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    page.setDefaultTimeout(14000);
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.campaigns.v1')));
    async function open(){
      await page.reload();
      await page.waitForSelector('#fight:enabled');
      await page.click('[data-mode=classic]');await page.click('#begin');
    }
    async function capture(name){
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.allSettled(Array.from(document.querySelectorAll('#journey img'),img=>img.decode()));
      });
      await page.screenshot({animations:'disabled',path:'studio-captures/classic-'+name+(phone?'-phone':'')+'.png'});
      if(await page.isVisible('#journey')){
        assert.ok(await page.locator('#journey').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow on '+name);
      }
    }
    await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
    await page.waitForSelector('#fight:enabled');
    const frames=await page.evaluate(async phone=>{
      const {SoloMatch}=await import('./src/solo-match.js');
      const {classic}=await import('./src/episodes.js');
      const {Renderer}=await import('./src/graphics.js');
      const {DOWN,SPECIAL}=await import('./src/buttons.js');
      const canvas=document.createElement('canvas');
      const renderer=new Renderer(canvas,{art:{}},phone?{width:390,height:844}:{width:1280,height:720});
      const shots={};
      function match(hero,index,controls={}){
        return new SoloMatch({mode:'classic',hero,index,part:'fight',phase:0,echo:0,deaths:0,
          level:'normal',intensity:5,...controls},348);
      }
      function render(g,label){
        renderer.reset();renderer.draw(g,1,0);
        if(label)shots[label]=canvas.toDataURL('image/png').split(',')[1];
      }
      const mini=match('eagle',5,{intensity:5.5}).foes[0];
      if(mini.cpu!==5)throw Error('Carrion Regent should fight at CPU level 5 at intensity 5.5');
      const t=match('turkey',0);
      t.ko(t.foes[0]);t.freeze=0;t.step();
      if(!t.route.classicTurkeyFeastDecisionActive)throw Error('Missing Turkey decision');
      render(t,'feast');
      const plate=t.route.classicHarvestPlate;
      if(Math.abs(plate.x-3000-renderer.cam.x)*renderer.cam.scale>canvas.width*.45)
        throw Error('Feast plate outside camera');
      t.step(DOWN);
      if(t.wave!==1||!t.route.classicTurkeyFamineFrames)throw Error('Famine Rush failed');
      const rescue=match('rooster',3,{morale:1});
      rescue.step();render(rescue,'rooster');
      const boss=match('rooster',7,{morale:3});
      boss.foes[0].stocks=2;boss.step(DOWN|SPECIAL);
      if(!boss.route.classicBroodbreakerCaptureResolved)throw Error('Recall failed');
      boss.foes[0].stocks=1;boss.step();
      render(boss,'bells');
      for(const hero of ['mockingbird','razorbill','grinchhawk','vulture','opiumbird','heisenbird','titmouse']){
        const g=match(hero,7);g.foes[0].percent=g.foes[0].hp*.8;
        if(g.foes[0].cpu!==5||g.arena.stage.isAI[g.foes[0].id])throw Error('Unexpected scripted CPU for '+hero);
        for(let i=0;i<142;i++)g.step();
        if(g.route.classicStaminaBossMovement()!==3)throw Error('Failed final phase for '+hero);
        render(g,hero==='mockingbird'?'boss':null);
      }
      for(const [hero,route] of Object.entries(classic)){
        const g=match(hero,route.rounds.findIndex(e=>e.bonus));g.step();render(g);
      }
      return shots;
    },phone);
    for(const [name,png] of Object.entries(frames))
      await writeFile('studio-captures/classic-'+name+(phone?'-phone':'')+'.png',Buffer.from(png,'base64'));
    await page.evaluate(async phone=>{
      const {Journal}=await import('./src/progress.js');
      const j=new Journal(localStorage);
      j.data.coins=phone?42:185;
      const r=j.start('classic',1,'mockingbird');r.score=12800;j.save();
    },phone);
    await open();
    await page.waitForSelector('[data-audition="3"]');await capture('audition');
    await page.click('[data-audition="3"]');
    await page.waitForSelector('#launchSolo');
    assert.deepEqual((await save()).classic.runs.mockingbird.auditions,[3]);
    await page.click('#launchSolo');
    await page.waitForSelector('#arena:visible');
    await page.waitForTimeout(2400);await capture('stocks');
    if(phone)await page.tap('#pauseButton');else await page.keyboard.press('Escape');
    await page.click('#retry');
    assert.equal((await save()).classic.runs.mockingbird.deaths,0);
    await page.click('#retry');
    await page.waitForSelector('#payContinue');await capture('continue');
    assert.equal((await save()).classic.runs.mockingbird.part,'continue');
    await open();await page.waitForSelector('#payContinue');
    assert.equal(await page.isDisabled('#payContinue'),phone);
    if(phone){
      await page.click('#endClassic');
      assert.equal((await save()).classic.runs.mockingbird,undefined);
      assert.equal((await save()).coins,42);
    }else{
      await page.click('#payContinue');await page.waitForSelector('#launchSolo');
      const s=await save(),r=s.classic.runs.mockingbird;
      assert.deepEqual([s.coins,r.continues,r.deaths,r.intensity,r.part],[85,1,1,4.5,'fight']);
      await open();await page.waitForSelector('#launchSolo');
      assert.equal((await save()).coins,85);
      assert.match(await page.innerText('.briefing'),/Stolen Voice/i);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Verified Charles, stocks, forfeit, reload, coin payment and end run on desktop and phone layouts.');
}finally{await browser.close();}
