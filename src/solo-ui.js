import {birds,stages} from './catalog.js';
import {story,classic,rush,swift,heavy} from './episodes.js';
import {imageFor,look,byKey} from './rewards.js';
import {challengeNames} from './challenges.js';
import {missions,levels,encounter,clock,pages} from './progress.js';
import {fightPlan,modeNames} from './solo-match.js';
import {updateGuide} from './selection.js';

const $=id=>document.getElementById(id);
const getBird=key=>birds.find(b=>b.key===key);
const getStage=key=>stages.find(s=>s.key===key);
const image=(source,alt='')=>{const i=new Image();i.alt=alt;i.src='assets/'+source;return i;};
let profile;
function picture(key,folder='icons'){
  const i=image(imageFor(look(profile,key),key,folder));
  i.dataset.outfit=key;i.dataset.folder=folder;return i;
}
const icon=key=>picture(key);
function el(tag,css,...kids){
  const n=document.createElement(tag);
  if(css)n.className=css;
  n.append(...kids);return n;
}
const block=(css,...kids)=>el('div',css,...kids);
const note=text=>el('p','note',text);
const label=text=>el('span','eyebrow',text);
const heading=text=>el('h2','',text);
function btn(text,fn,css='smallBtn',id=''){
  const b=el('button',css,text);if(id)b.id=id;b.onclick=fn;return b;
}
function buttons(items,selected,action){
  return block('segments',...items.map(item=>{
    const b=btn(item,()=>action(item),'');b.setAttribute('aria-pressed',item===selected);return b;
  }));
}
function roster(list,key,onPick,progress){
  const grid=block('soloGrid');
  for(const type of list){
    const b=btn(icon(type),()=>onPick(type),'birdCard');
    b.append(el('span','',getBird(type).name));b.dataset.bird=type;
    if(progress?.records[type])b.append(el('i','',progress.records[type].rank||'★'));
    if(progress?.runs[type])b.append(el('b','',String(progress.runs[type].index+1)));
    b.setAttribute('aria-pressed',type===key);grid.append(b);
  }
  return grid;
}
function lineup(...squads){
  const row=block('squads');
  for(const team of squads)if(team.length){
    const group=block('squad');
    for(const b of team){
      const name=b.title||b.name||getBird(b.type).name;
      const i=b.player?icon(b.type):image(imageFor(byKey.get(b.skinKey),b.type,'icons'));i.alt=name;i.title=name;group.append(i);
    }
    if(row.childElementCount)row.append(el('b','','VS'));
    row.append(group);
  }
  return row;
}
export function setupSolo(api,book){
  const data=book.data,root=$('journey');profile=data;
  function refresh(){
    for(const img of root.querySelectorAll('img[data-outfit]')){
      const {outfit,folder}=img.dataset;
      img.src='assets/'+imageFor(look(data,outfit),outfit,folder);
    }
    const wallet=root.querySelector('.saveInfo span:last-child');
    if(wallet)wallet.textContent=data.coins.toLocaleString()+' Bird Coins';
  }
  let mode='versus',hero,mission,level,run,reading=false;
  const states={unavailable:'Storage unavailable. Progress lasts only in this tab.',
    conflict:'Another tab changed your progress. Reload to use its save. This tab has stopped saving.',
    invalid:'Saved progress could not be read. The original save is untouched. This session is temporary.'};
  function mount(view,primary,focus=false){
    reading=false;
    const status=states[book.status]||'Autosaved in this browser';
    const footer=block('saveInfo',el('span',book.status==='saved'?'':'warning',status),
      el('span','',data.coins.toLocaleString()+' Bird Coins'));
    footer.setAttribute('role','status');
    root.replaceChildren(view,footer);
    root.scrollTop=0;
    if(primary){primary.dataset.default='true';if(focus)primary.focus({preventScroll:true});}
  }
  function change(next){
    api.change(next);mode=next;reading=false;run=null;
    for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.mode===next);
    root.hidden=next==='versus';$('home').classList.toggle('solo',!root.hidden);
    if(root.hidden){root.replaceChildren();return;}
    if(Object.hasOwn(challengeNames,next)){
      run=data.vault.runs[next];
      if(!run){change('versus');api.challenges();return;}
      hero=run.hero;present();return;
    }
    hero=data[mode].last;
    if(mode==='story'){
      mission=missions.find(m=>m.id===data.story.last)||missions[0];
      hero=data.story.runs[mission.id]?.hero||mission.choices[0];
      level=data.story.runs[mission.id]?.level||data.story.level;
    }
    hub();
  }
  for(const b of $('modes').children)b.onclick=()=>change(b.dataset.mode);
  function controls(plan){
    const self=getBird(plan.hero),enemy=getBird(plan.waves[0]?.[0]?.type)||self;
    updateGuide([self,enemy],plan.goal);
  }
  function hub(){
    api.cancelLaunch();api.music(null);run=null;
    if(Object.hasOwn(challengeNames,mode)){
      change('versus');api.challenges();
    }else if(mode==='story')storyHub();
    else routeHub();
  }
  function start(){
    const i=mode==='story'?missions.indexOf(mission):0;
    run=book.start(mode,i,hero,mode==='story'?level:'normal');
    present();
  }
  function savedButton(saved){
    return btn(saved?'Continue':mode==='story'?'Begin mission':'Start run',()=>{
      if(saved){run=saved;book.resume(run);present();}
      else start();
    },'primary','begin');
  }
  function restart(){
    const back=btn('Keep progress',hub);
    mount(block('confirmSolo',heading(mode==='story'?'Restart mission?':'Restart run?'),
      note('This replaces the current checkpoint for '+(mode==='story'?mission.title:getBird(hero).name)+'. Completed missions and personal records are kept.'),
      block('actions',back,btn('Restart',start,'smallBtn danger'))),back,true);
  }
  function chooseMission(next){
    mission=next;const r=data.story.runs[next.id];
    hero=r?.hero||next.choices[0];level=r?.level||data.story.level;storyHub();
  }
  function storyHub(){
    const s=data.story,act=story.find(a=>a.missions.includes(mission)),i=missions.indexOf(mission);
    const saved=s.runs[mission.id],cleared=s.cleared.length;
    const select=el('select','actChoice');
    select.setAttribute('aria-label','Story act');
    for(const a of story){
      const opt=el('option','',a.title);opt.value=a.id;opt.selected=act===a;
      opt.disabled=missions.indexOf(a.missions[0])>cleared;select.append(opt);
    }
    select.onchange=()=>{
      const group=story.find(a=>a.id===select.value).missions;
      chooseMission(group.find(m=>missions.indexOf(m)===cleared)||group[0]);
    };
    const meter=el('progress','');meter.max=missions.length;meter.value=cleared;
    const list=block('chapters');
    for(const m of act.missions){
      const j=missions.indexOf(m);
      const item=btn(el('b','',String(j+1).padStart(2,'0')),()=>chooseMission(m),'chapter');
      item.append(el('span','',m.title),el('i','',j<cleared?'✓':j>cleared?'Locked':'›'));
      item.disabled=j>cleared;item.setAttribute('aria-pressed',j===i);list.append(item);
    }
    const side=block('actPanel',label('Story Mode   /   '+cleared+' of 40 cleared'),heading('The Still Sky'),
      meter,select,note(act.summary),list);
    if(missions.indexOf(mission)!==cleared&&cleared<missions.length)
      side.append(btn('Go to next mission',()=>chooseMission(missions[cleared]),'linkBtn'));
    const display=block('poster',image('story/'+mission.preSceneId+'-0.jpg'));
    const selectHero=btn(block('heroRow',icon(hero),el('span','',getBird(hero).name),
      el('b','',mission.choices.length>1?'Change ›':'Story pick')),storyPick,'heroPick','storyHero');
    if(mission.choices.length===1){selectHero.disabled=true;selectHero.onclick=null;}
    const call=savedButton(saved);
    const actions=block('actions',call);
    if(saved)actions.append(btn('Restart',restart));
    else if(i===0)actions.append(btn('Skip to briefing',()=>{run=book.start(mode,i,hero,level);book.setPart(run,'fight');present();}));
    const panel=block('missionPanel',display,label('Mission '+(i+1)+'   /   '+getStage(mission.stage).name),
      el('h3','',mission.title),note(mission.briefing),block('optionsRow',selectHero,buttons(levels,level,l=>{
        level=l;s.level=l;if(saved)saved.level=l;book.save();storyHub();
      })),actions);
    if(saved)panel.append(el('div','checkpoint',saved.part==='fight'?'Checkpoint • Phase '+(saved.phase+1):saved.part==='escape'?'Checkpoint • Cave escape':'Resume scene • Page '+(saved.line+1)));
    controls(fightPlan({mode,hero,index:i,phase:saved?.phase||0,part:saved?.part}));
    mount(block('storyPane',side,panel),call);
  }
  function storyPick(){
    const grid=roster(mission.choices,hero,key=>{
      hero=key;
      const r=data.story.runs[mission.id];if(r){r.hero=key;r.line=0;book.save();}
      storyHub();
    });
    mount(block('pickSolo',label(mission.title),heading('Choose your fighter'),grid,btn('Back',storyHub)));
  }
  function routeHub(){
    const s=data[mode],rushMode=mode==='rush',saved=s.runs[hero],record=s.records[hero];
    const route=classic[hero],round=saved?.index||0;
    const temp=saved||{mode,index:0,hero};
    const e=encounter(temp);
    const grid=roster(birds.map(b=>b.key),hero,key=>{
      hero=key;routeHub();
      root.querySelector('.routeDetail').scrollIntoView({block:'nearest'});
    },s);
    const title=rushMode?'Boss Rush':'Classic Mode';
    const side=block('rosterSide',label(Object.keys(s.records).length+' / 23 cleared'),heading(title),grid);
    const photo=block('routePhoto',picture(hero,'heroes'));
    const track=block('routeTrack');
    const total=rushMode?(round===6?7:6):8;
    for(let i=0;i<total;i++){
      const dot=el('i',i<round?'past':i===round?'current':'',i<round?'✓':String(i+1));track.append(dot);
    }
    const call=savedButton(saved);
    const actions=block('actions',call);
    if(saved)actions.append(btn('Restart',restart));
    const detail=block('routeDetail',photo,label(getBird(hero).name+'   /   '+(rushMode?'Boss ':'Round ')+(round+1)+' of '+total),
      el('h3','',rushMode?e.name:route.name),track,
      note(rushMode?'Six battles. Three lives. Reach the end without a loss to open the EX fight.':e.name+' • '+e.briefing),
      actions);
    if(saved)detail.append(el('div','checkpoint',rushMode?(3-saved.deaths)+' lives • '+clock(saved.elapsed):
      saved.part==='ending'?'Continue ending':saved.score.toLocaleString()+' points • Intensity '+saved.intensity.toFixed(1)));
    if(record){
      detail.append(el('div','record','Best  '+(rushMode?record.rank+' • '+clock(record.best)+(record.perfect?' • Perfect':''):record.best.toLocaleString()+' points')));
      if(!rushMode)detail.append(btn('Replay ending',()=>{run={mode,hero,index:7,part:'ending',line:0,replay:true};present();},'linkBtn'));
    }
    controls(fightPlan(temp));
    mount(block('routePane',side,detail),call);
  }
  function present(){
    if(run.part==='done'||run.part==='out'){summary();return;}
    if(run.part!=='fight'&&run.part!=='escape'){scene();return;}
    api.music(null);
    if(mode==='classic'&&run.hero==='shoebill'&&run.index===3&&!run.trail){
      const options=block('trail');
      for(const [path,e] of [['swift',swift],['heavy',heavy]]){
        const pick=btn(el('h3','',e.name),()=>{run.trail=path;book.save();present();},'path');
        pick.append(lineup(e.enemies),note(e.briefing));options.append(pick);
      }
      mount(block('confirmSolo',label('The Long Watch • Round 4'),heading('Choose the trail'),options,btn('Back',hub)));
      return;
    }
    const plan=fightPlan(run),e=encounter(run),escape=run.part==='escape';
    controls(plan);
    const stage=getStage(plan.stage),foes=plan.waves.flat();
    const lead=block('arenaLead',image((plan.stage==='main-battlefield'?'thumbs/':'stages/')+stage.key+(plan.stage==='main-battlefield'?'.png':'.jpg')),
      lineup([{type:plan.hero,player:true},...plan.allies],foes.slice(0,4)),label(escape?'The Still Sky':stage.name));
    const action=btn('Fight!',async()=>{
      action.disabled=true;action.textContent='Loading…';
      try{await api.launch(run);}
      catch{if(!action.isConnected)return;action.disabled=false;action.textContent='Retry';api.error('Could not load this encounter. Check your connection and retry.');}
    },'primary','launchSolo');
    if(escape)action.textContent='Run!';
    const extra=Object.hasOwn(challengeNames,mode)?'Round '+(run.index+1)+' of 3'+(mode==='trial'?'  /  '+(3-run.deaths)+' lives':''):mode==='story'?levels.find(l=>l===run.level):mode==='rush'?
      (3-run.deaths)+' lives  /  '+clock(run.elapsed):'Intensity '+run.intensity.toFixed(1)+'  /  '+run.score+' pts';
    const details=block('roundBody',label(modeNames[mode]+'   /   '+extra),heading(plan.title),
      note(escape?'Pigeon has 65 seconds. Keep moving and double jump over the taller rocks.':e.briefing),
      el('div','goal',plan.goal));
    if(mode==='cup')details.append(lineup(...Array.from({length:run.bracket.length/2},(_,i)=>run.bracket.slice(2*i,2*i+2).map(type=>({type})))));
    if(!escape&&e.phases)details.append(note('Phase '+(run.phase+1)+' of '+e.phases.length+' • '+(e.phases[run.phase].objective==='survive'?'Keep one life until time runs out.':'Follow the gold arrows to your objective.')));
    else if(!escape)details.append(note((plan.waves.length>1?plan.waves.length+' waves • ':'')+clock(e.timerFrames)+(e.bonus?' • Bonus round. Your run continues on timeout.':' • Knock out every rival or deplete their HP.')));
    details.append(block('actions',action,btn('Back',hub)));
    mount(block('briefing',lead,details),action,true);
  }
  function scene(){
    const list=pages(run),page=list[run.line];
    const pos=run.line+1;
    api.music(page.song);
    const next=btn(pos===list.length?'Continue':'Next ›',()=>turn(1),'primary','nextLine');
    const back=btn('‹ Back',()=>turn(-1),'smallBtn','prevLine');back.disabled=!run.line;
    const skip=btn('Skip scene',()=>turn(list.length),'linkBtn','skipScene');
    const art=block('sceneArt',image('story/'+page.art+'.jpg'));
    const bookPage=run.part==='opening'||run.part==='epilogue'||run.part==='credits';
    const kicker=page.subtitle||({opening:'Prologue',epilogue:'Epilogue',credits:'Credits',ending:'Classic ending'})[run.part];
    const body=block('sceneBody',label(kicker+'   /   '+pos+' of '+list.length),heading(page.title),
      el('p','dialogue',page.text),block('actions',back,next,skip));
    mount(block('reader'+(bookPage?' bookPage':''),art,body),next,true);
    reading=true;
    if(pos<list.length)image('story/'+list[pos].art+'.jpg');
  }
  function turn(step){
    const list=pages(run);
    if(run.line+step>=list.length){
      if(run.replay){hub();return;}
      book.advanceScene(run);present();return;
    }
    run.line=Math.max(0,run.line+step);
    if(!run.replay)book.save();
    scene();
  }
  function summary(){
    api.music(null);
    const fail=run.part==='out',storyMode=mode==='story',e=encounter(run);
    const special=Object.hasOwn(challengeNames,mode);
    const title=fail?'Run over':special?mode==='cup'?'Champion!':'Trial complete':storyMode?run.index===39?'The Still Sky complete':'Mission clear':mode==='rush'?'Rank '+run.rank:'Route complete';
    const msg=fail?'Cleared '+run.index+' encounters in '+clock(run.elapsed)+'.':
      special?'+'+run.payout+' Bird Coins'+(mode==='trial'?' • Ashen Sovereign Phoenix':' • Bracket Boss'):
      storyMode?e.title+(e.recruit?' • Recruited '+getBird(e.recruit).name:''):
      mode==='rush'?clock(run.elapsed)+' • '+run.deaths+' losses'+(run.index===6?' • EX cleared':''):
      classic[hero].name+' • '+run.final.toLocaleString()+' points';
    const next=storyMode&&run.index<39;
    const action=btn(next?'Next mission':'Return',()=>{if(special)hub();else if(next)chooseMission(missions[run.index+1]);else change(mode);},'primary','finishSolo');
    mount(block('confirmSolo',label(modeNames[mode]),heading(title),lineup([{type:hero}]),note(msg),action),action,true);
  }
  function checkpoint(match){
    run.phase=match.phase;run.echo=match.echo;
    book.save();
    if(book.status!=='saved')api.error(states[book.status]);
  }
  function resolve(match){
    if(!match.duel)book.resolve(run,match);
    const failed=match.winner!==0;
    const bonus=!!match.job;
    const lost=run.part==='out';
    if(book.status!=='saved')api.error(states[book.status]);
    const subtitle=match.duel?'Duel unlocked':lost?'Run over':failed&&bonus?'Bonus ended':failed?'Try again':match.escape?'Escaped!':'Victory!';
    let info=match.reason;
    if(mode==='trial')info+='  •  '+(3-run.deaths)+' lives';
    else if(mode==='cup')info+=failed?'  •  Eliminated':'  •  Round '+(match.run.index+1);
    else if(mode==='rush')info+='  •  '+(3-run.deaths)+' lives  •  '+clock(run.elapsed);
    else if(mode==='classic')info+=failed&&!bonus?'  •  −5,000 final score per continue':'  •  '+run.score.toLocaleString()+' points';
    else if(failed&&!match.escape)info+='  •  Phase '+(run.phase+1);
    return {subtitle,info,next:lost?'Results':failed&&!bonus?'Retry':'Continue'};
  }
  function keys(event){
    const code=event.code;
    if(event.target.tagName==='SELECT')return;
    if(code==='Escape'){event.preventDefault();if(!event.repeat)hub();return;}
    if(reading&&(code==='ArrowRight'||code==='ArrowLeft')){
      event.preventDefault();if(!event.repeat)turn(code==='ArrowRight'?1:-1);
    }
    if((code==='Space'||code==='Enter')&&document.activeElement?.tagName!=='BUTTON'){
      event.preventDefault();if(!event.repeat)root.querySelector('[data-default]')?.click();
    }
  }
  return {hub,present,keys,checkpoint,resolve,change,refresh,get mode(){return mode;}};
}
