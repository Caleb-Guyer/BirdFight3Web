import assert from 'node:assert/strict';

// Called only from browser.ci.js on the isolated GitHub-hosted Linux runner.
export async function checkAshfall(open,earnPhoenix,disk,capture){
  const page=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await earnPhoenix(page);
  const enter=async()=>{
    await page.tap('#shop');await page.tap('[data-page=challenges]');
    await page.tap('[data-challenge=trial]');
    await page.waitForSelector('#launchSolo');
  };
  await enter();
  assert.match(await page.textContent('.roundBody'),/Turbo Brawl.*Storm Lifts/);
  await page.tap('#endTrial');
  assert.match(await page.textContent('.confirmSolo'),/Keep progress/);
  await page.tap('#confirmEndTrial');
  assert.equal((await disk(page)).vault.runs.trial,undefined);
  // Play the first two rites through the input masks, leaving the last
  // checkpoint on disk for testing the actual pause and reload controls.
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {SoloMatch}=await import('./src/solo-match.js');
    const {Renderer}=await import('./src/graphics.js');
    const {drive,special,tilt}=await import('./test/pilot.js');
    const renderer=new Renderer(document.createElement('canvas'),{art:{}},{width:390,height:844});
    const j=new Journal(localStorage),r=j.challenge('trial','phoenix');
    for(const strategy of [tilt,special]){
      const m=new SoloMatch(r,8),style={...strategy,approach:0};
      renderer.reset();
      for(let t=0;t<12000&&m.winner===null;t++){
        m.step(drive(m,m.birds[0],t,style));
        if(t===55||t===400)renderer.draw(m,1,0);
      }
      if(m.winner!==0)throw Error('Failed to reach Ashen Mirror from '+m.e.name);
      j.resolve(r,m);
    }
  });
  await page.reload();await page.waitForSelector('#fight:enabled');
  const before=await disk(page);
  await enter();
  assert.match(await page.textContent('.roundBody'),/Ashen Mirror.*Rage Frenzy.*Overcharge Fury/);
  await capture(page,'ashfall-mirror-briefing');
  for(let life=3;life>0;life--){
    await page.tap('#launchSolo');await page.waitForSelector('#arena:visible');
    if(life===3){
      await page.waitForTimeout(2150);await capture(page,'ashfall-mirror');
      await page.tap('#pauseButton');await page.tap('#retry');
      await page.tap('#resume');
      assert.equal((await disk(page)).vault.runs.trial.deaths,0);
    }
    await page.tap('#pauseButton');
    assert.equal(await page.textContent('#retry'),'Forfeit rite');
    await page.tap('#retry');
    assert.equal(await page.textContent('#retry'),'Confirm forfeit');
    if(life===1){
      assert.match(await page.textContent('#stats'),/last life/);
      await capture(page,'ashfall-last-life');
    }
    await page.tap('#retry');
    if(life>1){
      await page.waitForSelector('#launchSolo');
      assert.ok((await page.textContent('.roundBody')).includes('Lives '+(life-1)+'/3'));
      const r=(await disk(page)).vault.runs.trial;
      assert.equal(r.index,2);assert.equal(r.deaths,4-life);
      await page.reload();await page.waitForSelector('#fight:enabled');await enter();
    }
  }
  await page.waitForSelector('#finishSolo');
  assert.match(await page.textContent('.confirmSolo'),/Ashfall Trial Failed/);
  const after=await disk(page);
  assert.equal(after.vault.runs.trial,undefined);
  assert.equal(after.vault.trials,0);assert.equal(after.coins,before.coins);
  await page.close();
  console.log('Verified Ashfall combat, touch forfeits, reloads and last-life failure.');
}
