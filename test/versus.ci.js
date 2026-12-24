// Called only from the isolated browser workflow. Each device gets a fresh profile.
import assert from 'node:assert/strict';
export async function checkVersus(open,capture){
  const page=await open({viewport:{width:1440,height:900}});
  const choose=(id,value)=>page.selectOption(id,String(value));
  const tab=mode=>page.click('#battleTabs [data-fight='+mode+']');
  async function shot(name,p=page){
    await p.locator('#labBody img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
    await capture(p,name);
    assert.ok(await p.locator('#labBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1),name+' overflow');
  }
  await page.click('#battleModes');
  await page.click('[data-slot="0"]');
  assert.equal(await page.locator('#labBody .hasLock').count(),15);
  await page.click('[data-fighter=bat]');await page.waitForSelector('#unlockInfo[open]');
  await page.click('#unlockBack');await page.click('[data-fighter=pigeon]');
  await choose('[aria-label="Skin 1"]','CITY_PIGEON');
  await tab('rules');await shot('wild-rules');
  await page.click('#buildRules');
  await page.fill('[aria-label="Ruleset name"]','Tag match');
  await choose('#rule-type',1);await choose('#rule-hp',80);await choose('#rule-stocks',1);
  await choose('#rule-wins',2);await choose('#rule-cpu',8);await choose('#rule-seconds',90);
  await page.uncheck('#rule-items');await page.uncheck('#rule-ultimates');
  assert.ok(await page.isDisabled('#rule-interval'));
  await choose('#rule-pool','main');await shot('build-rules');
  await page.click('.labExclude summary');
  await page.check('.excludeList [value=main-city]');
  await page.click('#saveRules');
  assert.equal(await page.inputValue('#ruleChoice'),'5');
  assert.equal(await page.inputValue('[aria-label="Control 2"]'),'8');
  await choose('#fighterCount',4);await choose('#teamMode','teams');
  await choose('[aria-label="Control 3"]',0);await choose('[aria-label="Control 4"]',0);
  await shot('team-battle');
  await page.click('#startEvent');await shot('team-series');
  await page.click('#playBout');await page.waitForSelector('#arena:visible');
  await page.waitForTimeout(3150);
  await page.keyboard.press('t');await page.keyboard.press('p');
  await page.waitForTimeout(250);
  assert.ok(await page.isHidden('#overlay'));
  await capture(page,'four-players');
  await page.keyboard.press('Escape');
  assert.match(await page.textContent('#stats'),/Pigeon.* HP.*Penguin.* HP/);
  await page.click('#retry');await page.keyboard.press('Escape');await page.click('#menu');
  await page.reload();await page.waitForSelector('#fight:enabled');
  await page.click('#battleModes');
  assert.equal(await page.locator('.seriesScores .labTeam').count(),2);
  assert.match(await page.textContent('#labBody'),/Tag match/);
  await page.click('#suspendEvent');
  await page.click('#openSquad');await shot('squad-setup');
  await choose('#squadSize',5);
  assert.ok(await page.isDisabled('#startEvent'));
  assert.match(await page.textContent('#labAlert'),/Unlock 2/);
  await choose('#squadSize',3);await choose('#squadFormat','best');
  await choose('#squadFormat','relay');
  await page.click('[aria-label="Move fighter 1 later"]');
  await choose('[aria-label="Team A"]',5);
  await page.click('#startEvent');await page.click('#simulateBout');await shot('squad-board');
  const next=await page.textContent('.boutPreview');
  await page.click('#suspendEvent');await page.reload();
  await page.click('#openSquad');assert.equal(await page.textContent('.boutPreview'),next);
  await page.click('#playBout');await page.waitForSelector('#arena:visible');
  await page.keyboard.press('Escape');await page.click('#menu');await page.click('#openSquad');
  for(let i=0;i<5&&await page.locator('#simulateBout').count();i++)await page.click('#simulateBout');
  await page.waitForSelector('.labChampion');await shot('squad-win');
  await tab('bracket');
  await choose('#bracketSize',4);await choose('#humanCount',0);
  await page.fill('[aria-label="Name 1"]','Birdie');await page.click('#shuffleSeeds');
  await shot('bracket-setup');await page.click('#startEvent');
  await page.click('#simulateBout');await page.click('#simulateBout');
  await shot('bracket-final');
  assert.equal(await page.locator('.roundColumn').count(),2);
  await page.click('#simulateBout');await page.waitForSelector('.labChampion');
  await page.click('#suspendEvent');
  await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    const {buy,packs,available}=await import('./src/rewards.js');
    const j=new Journal(localStorage);j.data.coins=100000;
    if(j.data.versus.runs.squad||j.data.versus.runs.bracket||!j.data.versus.runs.battle)throw Error('Wrong saved event');
    while(available(j.data.vault,packs[1]).length)if(!j.trade(buy,1,()=>.45))throw Error('Pack failed');
  });
  await page.reload();await page.click('#openSquad');
  await choose('#squadSize',5);await choose('#eventStage','main-battlefield');
  await choose('[aria-label="Team B"]',0);
  await tab('rules');await page.click('#editRules0');await choose('#rule-type',0);
  await page.click('#saveRules');await shot('squad-five');
  assert.ok(await page.locator('.labPortrait span').evaluateAll(names=>names.every(el=>el.scrollWidth<=el.clientWidth+1)));
  await page.click('#startEvent');await page.click('#playBout');await page.waitForSelector('#arena:visible');
  await page.keyboard.down('ArrowRight');
  await page.waitForSelector('#overlay:visible',{timeout:18000});await page.keyboard.up('ArrowRight');
  assert.equal(await page.textContent('#resume'),'Next bout');await page.click('#resume');
  await page.waitForSelector('.boutPreview');
  assert.match(await page.textContent('#labBody'),/Team A carries 1/);
  await shot('squad-carry');await page.click('#suspendEvent');
  await page.reload();await page.click('#openSquad');
  assert.match(await page.textContent('#labBody'),/Team A carries 1/);
  await tab('battle');assert.match(await page.textContent('#labBody'),/80 HP/);
  // A single battle can be played without replacing the paused series.
  await page.click('#newEvent');await choose('#ruleChoice',4);await page.click('#startEvent');
  await page.waitForSelector('#arena:visible');await page.keyboard.press('Escape');
  assert.match(await page.textContent('#stats'),/2 stocks/);
  await page.click('#menu');await tab('battle');await page.waitForSelector('.seriesScores');
  assert.match(await page.textContent('#labBody'),/80 HP/);
  await page.close();
  await checkCompetitive(open);

  const phone=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await phone.tap('#openSquad');await shot('squad-phone',phone);
  await phone.tap('#startEvent');await shot('squad-phone-board',phone);
  await phone.tap('[data-fight=battle]');await phone.selectOption('#fighterCount','4');
  await phone.tap('#startEvent');await phone.waitForSelector('#arena:visible');
  await phone.waitForTimeout(3050);await capture(phone,'phone-four-players');
  await phone.tap('#pauseButton');await phone.tap('#menu');
  await phone.waitForSelector('#battleLab[open]');
  await phone.setViewportSize({width:844,height:390});
  await phone.tap('[data-fight=rules]');await phone.tap('#buildRules');await shot('rules-horizontal',phone);
  await phone.close();
}

async function checkCompetitive(open){
  const page=await open({viewport:{width:1280,height:720}});
  const key=await page.evaluate(async()=>{
    const {Journal,SAVE_KEY}=await import('./src/progress.js');
    const {presets}=await import('./src/battles.js');
    const j=new Journal(localStorage);
    j.data.coins=675;
    j.data.versus.slots[0]={...presets[1],name:'Two wins',wins:2,stocks:1};
    j.data.versus.selected=5;j.save();
    return SAVE_KEY;
  });
  await page.reload();
  await page.click('#stage');await page.click('[data-choice=main-city]');
  await page.selectOption('#level','0');await page.click('#fight');
  await page.waitForSelector('#arena:visible');
  // Play both rounds with real inputs so that each tape can be verified.
  for(const first of [true,false]){
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(({key,first})=>{
      const d=JSON.parse(localStorage.getItem(key)),run=d.versus.runs.battle;
      return first?run?.history.length===1:!run;
    },{key,first},{timeout:35000});
    await page.keyboard.up('ArrowRight');
    const d=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    assert.equal(d.coins,first?675:755);
    assert.equal(d.vault.counts[12],first?0:1);
    assert.equal(d.vault.fighters.eagle?.appearances||0,first?0:1);
    if(first)assert.ok(await page.isHidden('#overlay'));
  }
  await page.waitForSelector('#overlay:visible',{timeout:20000});
  assert.match(await page.textContent('#outcome'),/2 – 0/);
  const library=await page.evaluate(async()=>{
    const {Archive}=await import('./src/archive.js');
    const {Playback}=await import('./src/replay.js');
    const a=new Archive();await a.pending;
    for(const row of a.replays){
      const p=new Playback(await a.read(row.id));p.seek(p.length);
      if(p.game.winner!==0)throw Error('Incorrect round replay');
    }
    return {history:a.history.map(r=>r.coins),replays:a.replays.map(r=>r.coins)};
  });
  assert.deepEqual(library,{history:[80],replays:[80,0]});
  await page.close();
}
