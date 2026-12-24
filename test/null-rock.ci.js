import {chromium} from 'playwright-core';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

assert.equal(process.env.GITHUB_ACTIONS,'true');
assert.equal(process.env.RUNNER_ENVIRONMENT,'github-hosted');
assert.equal(process.platform,'linux');
await mkdir('studio-captures',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(12000);
try{
  await page.goto('http://127.0.0.1:8080/BirdFight3Web/?menu=versus');
  await page.waitForSelector('#fight:enabled');
  assert.equal(await page.evaluate(async()=>{
    const {Journal}=await import('./src/progress.js');
    return new Journal(localStorage).enterCode('FEATHERDEV');
  }),'enabled');
  await page.reload();await page.waitForSelector('#fight:enabled');
  for(const [id,keys] of [['1','wwssad'],['2',['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight']]]){
    await page.click('#player'+id);
    await page.click('#cards [data-choice=vulture]');
    assert.equal(await page.textContent('#fighterTitle'),'Vulture');
    for(const key of keys)await page.keyboard.press(key);
    assert.equal(await page.textContent('#fighterTitle'),'The Null Rock');
    await page.click('#done');await page.waitForSelector('#fight:enabled');
    assert.equal(await page.textContent('#player'+id+' .name span'),'The Null Rock');
  }
  await page.click('#battleModes');await page.click('[data-slot="0"]');
  await page.click('[data-fighter=vulture]');
  for(const key of 'wwssad')await page.keyboard.press(key);
  assert.equal(await page.inputValue('[aria-label="Skin 1"]'),'NULL_ROCK_VULTURE');

  const images=await page.evaluate(async()=>{
    const {VersusMatch}=await import('./src/versus-match.js');
    const {fighterSlot,presets}=await import('./src/battles.js');
    const {Renderer}=await import('./src/graphics.js');
    const {byKey,imageFor}=await import('./src/rewards.js');
    const {world}=await import('./src/specials/world.js');
    const {SPECIAL,RIGHT,AIM_UP,AIM_DOWN}=await import('./src/match.js');
    const skin='NULL_ROCK_VULTURE';
    const slots=[fighterSlot('vulture',0,0,skin),fighterSlot('eagle',0,1)];
    const make=()=>new VersusMatch({slots,mode:'battle',maps:['main-battlefield'],teams:false,
      history:[],rules:{...presets[0],items:false,hazards:false},seed:378});
    const canvas=document.createElement('canvas');
    const outfits=[byKey.get(skin),null],assets={art:{},outfits};
    await Promise.all(slots.map(async({key},i)=>{
      const img=new Image();img.src='assets/'+imageFor(outfits[i],key,'heroes');
      await img.decode();assets[i+'hero']=img;
    }));
    await document.fonts.ready;
    const renderer=new Renderer(canvas,assets,{width:1280,height:720});
    const frames={};
    function snap(g,key){
      renderer.reset();assets.names=g.names;
      for(const event of g.events)renderer.effect(event);
      renderer.draw(g,1,0);
      if(key)frames[key]=canvas.toDataURL().split(',')[1];
    }
    for(const dir of [0,RIGHT,AIM_UP,AIM_DOWN,'ultimate']){
      const g=make();
      if(dir==='ultimate')g.birds[0].ult=100;
      g.step(SPECIAL|(dir==='ultimate'?0:dir));
      for(let i=0;i<105;i++){
        if(i%7===0)snap(g,i===35&&dir===RIGHT?'null-rock':'');
        g.step();
      }
    }
    const h=make(),[boss,foe]=h.birds;
    boss.hp=1000;
    for(let i=0;i<3;i++){
      world(h).players[0].nullRockInvincibilityTimer=0;
      h.hit(foe,boss,1200,1,-.5,'attack');
    }
    if(!boss.ascended)throw Error('Ascension failed');
    for(let i=0;i<55;i++)h.step();
    snap(h,'true-null-rock');
    const stock=make(),bird=stock.birds[1];
    bird.ult=83;bird.x=12500;stock.step();
    while(stock.freeze)stock.step();
    for(let i=0;i<63;i++){
      stock.step(0,SPECIAL);
      if(i===16)snap(stock,'stock-flight');
      if(i===37)snap(stock,'stock-landing');
    }
    if(!bird.nestFloor||bird.invuln!==57||bird.ult!==83)throw Error('Stock return or protection failed');
    snap(stock,'stock-nest');
    for(let i=0;i<20;i++)stock.step(0,RIGHT);
    if(bird.nestFloor||bird.invuln)throw Error('Nest survived departure');
    snap(stock);
    const game=make();game.time=1;game.step();snap(game);
    for(let i=0;i<56;i++)game.step();
    if(!game.birds[0].nest)throw Error('Nest flight ended early');
    snap(game,'sudden-death');
    for(let i=0;i<400;i++)game.step();
    game.arena.stage.suddenFrames=3119;game.step();
    const visible=()=>world(game).crowMinions.filter(c=>Math.abs(c.x-3000)<700&&c.y>1590&&c.y<2370);
    for(let i=0;i<550&&visible().length<5;i++)game.step();
    if(visible().length<5)throw Error('Swarm did not reach the stage');
    snap(game,'sudden-swarm');
    return frames;
  });
  for(const [name,base64] of Object.entries(images)){
    const data=Buffer.from(base64,'base64');
    assert.ok(data.length>25000,name);
    await writeFile('studio-captures/'+name+'.png',data);
  }
  assert.equal(Object.keys(images).length,7);
  assert.deepEqual(errors,[]);
  console.log('Both local codes, advanced selection, all Null Rock moves, ascension, stock returns, Sudden Death nests and swarm rendered.');
}catch(error){
  console.error(errors);
  await page.screenshot({path:'studio-captures/null-rock-error.png'});
  throw error;
}finally{await browser.close();}
