// Browser checks run only on a hosted Linux runner with a fresh profile.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
  for(const phone of [false,true]){
    const page=await browser.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:
      {viewport:{width:1366,height:768}});
    const errors=[];
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    page.setDefaultTimeout(18000);
    const click=selector=>phone?page.tap(selector):page.click(selector);
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('birdfight3-web.campaigns.v1')));
    async function shot(name){
      await page.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all(Array.from(document.querySelectorAll('#journey img'),img=>img.decode()));
      });
      await page.screenshot({animations:'disabled',path:'studio-captures/story-'+name+(phone?'-phone':'')+'.png'});
      if(await page.isVisible('#journey'))
        assert.ok(await page.locator('#journey').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow on '+name);
    }
    async function open(){
      await page.reload();
      await page.waitForSelector('#fight:enabled');
      await click('[data-mode=story]');
    }
    await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
    await page.waitForSelector('#fight:enabled');
    await click('[data-mode=story]');
    assert.equal(await page.locator('.actNode:disabled').count(),11);
    assert.equal(await page.isDisabled('#openGallery'),true);
    await shot('board');
    await click('#begin');await click('#skipScene');await click('#skipScene');
    await click('#changeSkin');
    assert.equal((await saved()).story.runs.dead_air.skin,'CITY_PIGEON');
    await shot('wardrobe');
    await open();await click('#openGallery');
    assert.equal(await page.locator('#galleryScene option').count(),2);
    await click('.storyPane .actions .smallBtn');await click('#begin');
    assert.match(await page.textContent('.wardrobeName'),/City/i);
    await page.evaluate(async()=>{
      const {Journal,missions}=await import('./src/progress.js');
      const j=new Journal(localStorage);
      j.data.story.cleared=missions.slice(0,39).map(m=>m.id);
      const r=j.start('story',39,'eagle','easy');j.setPart(r,'fight');
    });
    await open();assert.equal(await page.locator('.actNode:disabled').count(),0);
    await click('.actNode:nth-of-type(2)');assert.equal(await page.locator('.chapter:enabled').count()>0,true);
    await click('.actNode:last-child');await shot('final-board');
    await click('#begin');await click('#storyHero [data-bird=pigeon]');await click('#changeSkin');
    assert.equal((await saved()).story.runs.the_null_rock.skin,'CITY_PIGEON');
    await shot('choices');
    assert.ok(await page.locator('#launchSolo').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
    // Supply a one-tick setup at the end of each objective. Leave the game
    // loop, actual transitions, checkpoint writer and cinema controls intact.
    await page.evaluate(async()=>{
      const {SoloMatch}=await import('./src/solo-match.js');
      const original=SoloMatch.prototype.step;
      SoloMatch.prototype.step=function(...input){
        window.testBattle=this;
        if(window.completeObjective&&!this.freeze){
          if(this.targetPoint){
            const {x,y,floor}=this.targetPoint;
            Object.assign(this.birds[0],{x,y,floor,vx:0,vy:0});
            this.charge=this.hold-1;
          }else if(this.phase===2)for(const b of this.foes)b.percent=b.hp;
          if(this.count===this.total-1||this.phase===2&&this.assault===8)window.completeObjective=false;
        }
        return original.apply(this,input);
      };
    });
    await click('#launchSolo');await page.waitForFunction(()=>window.testBattle?.ticks>=3);
    await shot('coalition');
    for(const [i,name] of ['phase','relay','charge','duel'].entries()){
      await page.evaluate(()=>window.completeObjective=true);
      await page.waitForSelector('#cinema[data-part=phase]');
      await page.waitForTimeout(350);
      const ticks=await page.evaluate(()=>window.testBattle.ticks);
      assert.equal((await saved()).story.runs.the_null_rock.phase,i+1);
      assert.equal(await page.locator('.filmFallback').count(),0);
      await shot(name);
      assert.equal(await page.evaluate(()=>window.testBattle.ticks),ticks);
      await click('#skipScene');
      await page.waitForFunction(t=>window.testBattle.ticks>t+3,ticks);
      if(i===1)await shot('echoes');
    }
    await shot('boss');
    const duel=await page.evaluate(()=>{
      const {nullRock,cpu,hp}=window.testBattle.foes[0];
      return {nullRock,cpu,hp};
    });
    assert.equal(duel.nullRock,true);
    assert.equal(duel.cpu,2);
    assert.ok(Math.abs(duel.hp-600.2002651294353)<1e-9);
    await open();await click('#begin');
    assert.match(await page.textContent('.skySelection .note'),/Phase 5/);
    assert.equal((await saved()).story.runs.the_null_rock.skin,'CITY_PIGEON');
    await page.evaluate(async()=>{
      const {Journal}=await import('./src/progress.js');
      const j=new Journal(localStorage);
      j.setPart(j.data.story.runs.the_null_rock,'escape');
    });
    await open();await click('#begin');
    await page.evaluate(async()=>{
      const {SoloMatch}=await import('./src/solo-match.js');
      const step=SoloMatch.prototype.step;
      SoloMatch.prototype.step=function(...inputs){
        window.flight=this;
        if(!this.ticks){
          window.startPose=[this.introFrames,this.time,this.birds[0].x];
          this.ticks=180;this.time-=180;
        }
        if(window.finishEscape)this.birds[0].x=22040;
        else if(this.ticks>180)return;
        return step.apply(this,inputs);
      };
    });
    await click('#launchSolo');
    await page.waitForFunction(()=>window.flight?.ticks===181);
    assert.deepEqual(await page.evaluate(()=>window.startPose),[0,3900,560]);
    await shot('blast-warning');
    await page.evaluate(()=>window.finishEscape=true);
    await page.waitForSelector('#cinema[data-part=epilogue]');
    assert.equal((await saved()).story.runs.the_null_rock.part,'epilogue');
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log('Verified the Story board, wardrobe, phase movies, echo waves, duel and reload on desktop and phone.');
}finally{await browser.close();}
