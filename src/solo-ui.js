import {storyScreens} from './story/screens.js';
import {phaseScene} from './story/dialogue.js';
import {storyArchive} from './featherpedia.js';
import {showCinema} from './cinema/player.js';
import {birds} from './catalog.js';
import {classic,rush,swift,heavy} from './episodes.js';
import {balanceText} from './developer.js';
import {classicRules,needsAudition,auditionOrder,continuePrice,boltCount,blossomCount} from './classic.js';
import {imageFor,look} from './rewards.js';
import {challengeNames} from './challenges.js';
import {ruleLabel} from './daily.js';
import {missions,levels,encounter,clock,pages,bestRush,rushTime} from './progress.js';
import {rushHints,rushRules} from './boss-rush.js';
import {fightPlan,modeNames} from './solo-match.js';
import {updateGuide} from './selection.js';
import {isJourney} from './adventure.js';
import {adventureScreens} from './adventure-ui.js';
import {battleAdvice} from './adventure/objectives.js';
import {soloElements} from './solo-elements.js';
import {flockScreens} from './flock-ui.js';
import {dailyScreens} from './daily-ui.js';

const $=id=>document.getElementById(id);
export function setupSolo(api,book){
  const data=book.data,root=$('journey');
  const ui=soloElements(data);
  const {getBird,getStage,image,picture,icon,el,block,note,label,heading,btn,buttons,roster,lineup}=ui;
  const sky=storyScreens(book,ui,{mount,choose:chooseMission,change,hub});
  const trips=adventureScreens(api,book,ui,{mount,hub,controls,show(r){run=r;present();}});
  const flock=flockScreens(api,book,ui,{mount,controls});
  const daily=dailyScreens(api,book,ui,{mount,controls,change,show(r){run=r;present();}});
  function refresh(){
    if(mode==='story'&&run?.part==='fight'){present();return;}
    if(mode==='daily'){if(run)present();else daily.refresh();return;}
    if(mode==='flock'){flock.refresh();return;}
    if(!run&&root.querySelector('.routePane,.storyPane')){hub();return;}
    if(mode==='classic'&&(run?.part==='continue'||run?.part==='fight'&&data.vault.developer)){present();return;}
    if(mode==='adventure'&&run?.part==='fight'&&root.querySelector('.briefing')){present();return;}
    if(isJourney(mode)&&run?.part==='done'){trips.summary(run);return;}
    for(const img of root.querySelectorAll('img[data-outfit]')){
      const {outfit,folder}=img.dataset;
      img.src='assets/'+imageFor(look(data,outfit),outfit,folder);
    }
    const wallet=root.querySelector('.saveInfo span:last-child');
    if(wallet)wallet.textContent=balanceText(data)+' Bird Coins';
  }
  let mode='versus',hero,mission,level,run,reading=false;
  // The desktop stopwatch includes briefings, pauses and fight hitstop.
  // Bank the open session in the save's existing 60 Hz time units on exit.
  let rushStarted=null;
  function lap(){
    const now=performance.now();
    const ticks=Math.round((now-rushStarted)*.06);
    rushStarted=now;
    return ticks;
  }
  function stopRush(){
    if(rushStarted===null)return;
    if(run?.mode==='rush'&&run.part==='fight'&&data.rush.runs[run.hero]===run){
      run.elapsed+=lap();book.save();
    }
    rushStarted=null;
  }
  const states={unavailable:'Storage unavailable. Progress lasts only in this tab.',
    conflict:'Another tab changed your progress. Reload to use its save. This tab has stopped saving.',
    invalid:'Saved progress could not be read. The original save is untouched. This session is temporary.'};
  function mount(view,primary,focus=false){
    reading=false;
    const status=states[book.status]||'Autosaved in this browser';
    const footer=block('saveInfo',el('span',book.status==='saved'?'':'warning',status),
      el('span','',balanceText(data)+' Bird Coins'));
    footer.setAttribute('role','status');
    root.replaceChildren(view,footer);
    root.scrollTop=0;
    if(primary){primary.dataset.default='true';if(focus)primary.focus({preventScroll:true});}
  }
  function change(next,selected){
    stopRush();
    api.change(next);mode=next;reading=false;run=null;
    for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.mode===next);
    root.hidden=next==='versus';$('home').classList.toggle('solo',!root.hidden);
    if(root.hidden){root.replaceChildren();return;}
    if(Object.hasOwn(challengeNames,next)){
      run=data.vault.runs[next];
      if(!run){change('versus');api.challenges();return;}
      hero=run.hero;present();return;
    }
    if(isJourney(mode)||mode==='flock'||mode==='daily'){hub();return;}
    hero=next==='classic'&&selected?selected:data[mode].last;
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
    stopRush();
    api.cancelLaunch();api.music(null);run=null;
    if(Object.hasOwn(challengeNames,mode)){
      change('versus');api.challenges();
    }else if(mode==='flock')flock.open();
    else if(mode==='daily')daily.open();
    else if(isJourney(mode))trips.hub(mode);
    else if(mode==='story')storyHub();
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
    const saved=data.story.runs[mission.id];
    controls(fightPlan({mode,hero,index:missions.indexOf(mission),phase:saved?.phase||0,part:saved?.part}));
    sky.board(mission,level,savedButton(saved),restart,gallery,storyArchive(data).some(a=>a.unlocked));
  }
  // Gallery runs never replace a checkpoint or grant a mission victory.
  function gallery(position=0,lead=hero){
    run=null;api.music(null);
    const entries=storyArchive(data).filter(a=>a.unlocked).map(({part,index,name})=>[
      part,index,(part==='pre'||part==='post'?(index+1)+' \u00b7 '+(part==='pre'?'Before':'After')+' \u00b7 ':'')+name
    ]);
    if(!entries.length){hub();return;}
    const select=el('select','actChoice'),fighter=el('select','actChoice');
    select.id='galleryScene';select.setAttribute('aria-label','Story scene');
    fighter.id='galleryBird';fighter.setAttribute('aria-label','Scene fighter');
    entries.forEach((entry,i)=>select.add(new Option(entry[2],i)));
    select.value=position;
    const poster=block('poster');
    function preview(){
      const [part,index]=entries[select.value];
      const choices=missions[index].choices;
      const which=choices.includes(fighter.value)?fighter.value:choices.includes(lead)?lead:choices[0];
      fighter.replaceChildren(...choices.map(key=>new Option(getBird(key).name,key)));
      fighter.value=which;
      fighter.hidden=part!=='pre'&&part!=='post'||choices.length===1;
      const first=pages({mode:'story',part,index,hero:which})[0];
      poster.replaceChildren(image('story/'+first.art+'.jpg'));
    }
    select.onchange=fighter.onchange=preview;preview();
    const go=btn('Watch',()=>{
      const [part,index]=entries[select.value];
      run={mode:'story',part,index,hero:fighter.value,line:0,replay:true,gallery:Number(select.value)};
      scene();
    },'primary','watchScene');
    const side=block('actPanel',label('The Still Sky   /   '+entries.length+' scenes'),heading('Chronicle'),
      select,fighter,note('Revisit a scene without changing your mission checkpoint.'),
      block('actions',go,btn('Back',hub)));
    mount(block('storyPane',side,poster),go,true);
  }
  function routeHub(){
    const s=data[mode],rushMode=mode==='rush';
    // A checkpoint from before roster locks can finish, but can't restart.
    if(!s.runs[hero]&&!data.vault.birds.includes(hero))hero=data.vault.birds[0];
    const saved=s.runs[hero],record=s.records[hero];
    const route=classic[hero],round=saved?.index||0;
    const temp=saved||{mode,index:0,hero};
    const e=encounter(temp);
    const grid=roster(birds.map(b=>b.key),hero,key=>{
      hero=key;routeHub();
      root.querySelector('.routeDetail').scrollIntoView({block:'nearest'});
    },s);
    const title=rushMode?'Boss Rush':'Classic Mode';
    const side=block('rosterSide',label(data.vault.birds.length+' / 23 unlocked   •   '+Object.keys(s.records).length+' cleared'),heading(title),grid);
    const photo=block('routePhoto',picture(hero,'heroes'));
    const track=block('routeTrack');
    const total=rushMode?(round===6?7:6):8;
    for(let i=0;i<total;i++){
      const dot=el('i',i<round?'past':i===round?'current':'',i<round?'✓':rushMode&&i===6?'EX':String(i+1));track.append(dot);
    }
    const call=savedButton(saved);
    const actions=block('actions',call);
    if(saved&&data.vault.birds.includes(hero))actions.append(btn('Restart',restart));
    else if(saved)actions.append(note('Unlock this fighter to start another run.'));
    const detail=block('routeDetail',photo,label(getBird(hero).name+'   /   '+(rushMode?'Boss ':'Round ')+(round+1)+' of '+total),
      el('h3','',rushMode?e.name:route.name),track,
      note(rushMode?(round===6?'EX route open. Defeat the Void Sovereign on Void Crown.':
        'Six battles. Three repair stocks. Reach the end without a loss to open the EX fight.'):e.name+' • '+e.briefing),
      actions);
    if(saved)detail.append(el('div','checkpoint',rushMode?'Repairs '+(3-saved.deaths)+'/3 • '+rushTime(saved.elapsed):
      saved.part==='ending'?'Continue ending':(saved.part==='continue'?'Continue pending • ':'')+
        saved.score.toLocaleString()+' points • Intensity '+saved.intensity.toFixed(1)));
    if(record){
      detail.append(el('div','record','Best  '+(rushMode?record.rank+' • '+rushTime(record.best)+
        (record.perfect?' • Perfect':record.ex?' • EX clear':' • Clear'):record.best.toLocaleString()+' points')));
      if(!rushMode)detail.append(btn('Replay ending',()=>{run={mode,hero,index:7,part:'ending',line:0,replay:true};present();},'linkBtn'));
    }
    if(rushMode){
      const best=bestRush(s.records);
      if(best)detail.append(note('Overall best • '+getBird(best[0]).name+' • '+best[1].rank+' • '+rushTime(best[1].best)));
    }
    controls(fightPlan(temp));
    mount(block('routePane',side,detail),call);
  }
  function roundPicker(){
    const field=el('label','devRound',label('Dev level select'));
    const select=el('select','actChoice');select.id='devRound';
    classic[run.hero].rounds.forEach((e,i)=>select.add(new Option((i+1)+' · '+e.name,i)));
    select.value=run.index;
    select.onchange=()=>{
      if(book.selectClassicRound(run,Number(select.value))){
        api.cancelLaunch();present();$('devRound').focus({preventScroll:true});
      }
    };
    field.append(select);return field;
  }
  function continueScreen(){
    api.music(null);
    const dev=data.vault.developer,missing=dev?0:Math.max(0,continuePrice-data.coins);
    const decide=accept=>{
      if(!book.decideContinue(run,accept)){api.error(states[book.status]||'Unable to continue.');return;}
      if(accept)present();else hub();
    };
    const pay=btn('Continue • '+continuePrice+' Bird Coins',()=>decide(true),'primary','payContinue');
    pay.disabled=!!missing||book.status!=='saved';
    const back=btn('Decide later',hub);
    const card=block('confirmSolo continueCard',label('Classic Mode • Round '+(run.index+1)+' of 8'),
      lineup([{type:run.hero,player:true}]),heading('Continue?'),
      el('h3','',encounter(run).name),block('continueStats',
        block('',label('Intensity'),el('strong','',run.intensity.toFixed(1))),
        block('',label('Score'),el('strong','',Math.max(0,run.score-5000*run.continues).toLocaleString())),
        block('',label('Continues'),el('strong','',String(run.continues)))),
      note('Retry this round for '+continuePrice+' Bird Coins. Each continue deducts 5,000 points from your final score.'),
      pay);
    if(book.status!=='saved')card.append(el('p','warning',states[book.status]));
    else if(missing)card.append(el('p','warning','You need '+missing+' more Bird Coins. Your checkpoint is saved.'));
    else if(dev)card.append(note('Infinite Bird Coins active. Your balance stays the same.'));
    card.append(block('actions',back,btn('End run',()=>decide(false),'smallBtn danger','endClassic')));
    mount(card,pay.disabled?back:pay,true);
  }
  function auditions(){
    const options=block('trail auditions');
    for(const id of auditionOrder(run).slice(run.index-1)){
      const e=classic[run.hero].rounds[id];
      const pick=btn(el('h3','',e.name),()=>{if(book.chooseAudition(run,id))present();},'path');
      pick.dataset.audition=id;pick.append(lineup(e.enemies),note(getStage(e.stage).name));options.append(pick);
    }
    const panel=block('confirmSolo',label('Charles • Round '+(run.index+1)),heading('Choose an audition'),
      note('Face each voice once. Your choice stays with this round if you continue.'),options,btn('Back',hub));
    if(data.vault.developer)panel.append(roundPicker());
    mount(panel,options.firstElementChild,true);
  }
  function classicBriefing(e,plan){
    const rules=classicRules(run),stocks=rules.player.stocks;
    const boss=rules.waves[0]?.find(b=>b.hp);
    const parts=[clock(e.timerFrames)];
    if(e.bonus)parts.push(['bonus-relay','ripple-hunt'].includes(e.style)?
      'Break the targets before the crows arrive.':'Bonus round. Your run continues on timeout.');
    else{
      parts.push(rules.smash?stocks+(stocks===1?' stock':' stocks'):rules.player.hp+' HP');
      if(plan.waves.length>1)parts.push(plan.waves.length+' waves');
      if(boss)parts.push('Defeat the boss by draining its HP'+(rules.smash?' before time runs out.':'.'));
      else parts.push('Launch rivals offstage to take their stocks.');
    }
    if(run.hero==='roadrunner')parts.push(boltCount(run)+' / 7 Redline Bolts');
    if(run.hero==='hummingbird')parts.push(blossomCount(run)+' / 7 blossoms');
    if(run.hero==='rooster')parts.push((run.morale||0)+' / 3 morale crests');
    if(run.hero==='razorbill')parts.push([1,2,4].filter(bit=>run.seals&bit).length+' / 3 rift anchors sealed');
    if(e.style==='feast-gauntlet')parts.push('Between courses, touch the plate to heal or tap Block for speed and power.');
    return note(parts.join(' • '));
  }
  function present(forfeited=false){
    if(mode==='flock'){hub();return;}
    if(mode==='daily'&&run.part!=='fight'){api.music(null);daily.summary(run);return;}
    if(run.part==='done'||run.part==='out'){summary();return;}
    if(mode==='classic'&&run.part==='continue'){continueScreen();return;}
    if(run.part!=='fight'&&run.part!=='escape'){scene();return;}
    if(mode==='rush'&&rushStarted===null)rushStarted=performance.now();
    api.music(null);
    if(mode==='classic'&&needsAudition(run)){auditions();return;}
    if(mode==='classic'&&run.hero==='shoebill'&&run.index===3&&!run.trail){
      const options=block('trail');
      for(const [path,e] of [['swift',swift],['heavy',heavy]]){
        const pick=btn(el('h3','',e.name),()=>{run.trail=path;book.save();present();},'path');
        pick.append(lineup(e.enemies),note(e.briefing));options.append(pick);
      }
      const panel=block('confirmSolo',label('The Long Watch • Round 4'),heading('Choose the trail'),options,btn('Back',hub));
      if(data.vault.developer)panel.append(roundPicker());
      mount(panel);
      return;
    }
    if(mode==='story')hero=run.hero;
    const plan=fightPlan(run),e=encounter(run),escape=run.part==='escape';
    controls(plan);
    const action=btn('Fight!',async()=>{
      if(mode==='daily'&&daily.changed())return;
      action.disabled=true;action.textContent='Loading…';
      try{await api.launch(run);}
      catch{if(!action.isConnected)return;action.disabled=false;action.textContent='Retry';api.error('Could not load this encounter. Check your connection and retry.');}
    },'primary','launchSolo');
    if(mode==='story'&&!escape){sky.handoff(run,action,present);return;}
    const stage=getStage(plan.stage),foes=plan.waves.flat();
    const player=mode==='daily'?{type:plan.hero,skinKey:run.skin}:{type:plan.hero,player:true};
    const arenaName=mode==='trial'?'Ashfall Cathedral  •  Rebirth Route':
      mode==='rush'?({1:'Ashfall Cathedral',5:'Beacon Crown'}[run.index]||stage.name):stage.name;
    const lead=block('arenaLead',image((plan.stage==='main-battlefield'?'thumbs/':'stages/')+stage.key+(plan.stage==='main-battlefield'?'.png':'.jpg')),
      lineup([player,...plan.allies],foes.slice(0,4)),label(escape?'The Still Sky':arenaName));
    if(mode==='daily'){daily.briefing(run,e,lead,action,hub);return;}
    if(escape)action.textContent='Run!';
    const extra=mode==='trial'?'Rite '+(run.index+1)+'/3  /  Lives '+(3-run.deaths)+'/3':
      isJourney(mode)?trips.subtitle(run):mode==='cup'?'Round '+(run.index+1)+' of 3':mode==='story'?levels.find(l=>l===run.level):mode==='rush'?
      (run.index===6?'EX':'Boss '+(run.index+1)+'/6')+'  /  Repairs '+(3-run.deaths)+'/3  /  '+rushTime(run.elapsed):'Intensity '+run.intensity.toFixed(1)+'  /  '+run.score+' pts';
    const details=block('roundBody',label(isJourney(mode)?extra:modeNames[mode]+'   /   '+extra),
      heading(isJourney(mode)?plan.title.replace(/^(Battle|Chapter) \d+: /,''):plan.title),
      note(escape?'You have 65 seconds. Move as soon as the tunnel opens. Double jump across gaps, attack small rocks head-on or use a Special to break any rock.':
        mode==='trial'?e.announcer+'  •  '+e.briefing:e.briefing),
      el('div','goal',plan.goal));
    if(mode==='cup')details.append(lineup(...Array.from({length:run.bracket.length/2},(_,i)=>run.bracket.slice(2*i,2*i+2).map(type=>({type})))));
    if(mode==='classic')details.append(classicBriefing(e,plan));
    else if(mode==='trial'){
      details.append(note([clock(e.timerFrames),ruleLabel(e.mutator),ruleLabel(e.twist)].join('  •  ')));
      if(forfeited){
        details.append(note('Trial Broken  •  One life spent. Return to the altar and retry this rite.'));
        action.textContent='Retry rite';
      }
    }
    else if(mode==='rush')details.append(note(clock(e.timerFrames)+'  •  '+rushRules(e)),
      note(e.announcer+'  •  '+rushHints[run.index]));
    else if(isJourney(mode))details.append(note(clock(e.timerFrames)+' • '+battleAdvice(e)));
    else if(!escape)details.append(note((plan.waves.length>1?plan.waves.length+' waves • ':'')+clock(e.timerFrames)+(e.bonus?' • Bonus round. Your run continues on timeout.':' • Knock out every rival or deplete their HP.')));
    if(isJourney(mode))details.append(trips.options(run,present));
    if(mode==='classic'&&data.vault.developer)details.append(roundPicker());
    const actions=block('actions',action,btn('Back',hub));
    if(mode==='trial')actions.append(btn('End trial',confirmEndTrial,'smallBtn danger','endTrial'));
    details.append(actions);
    mount(block('briefing',lead,details),action,true);
  }
  function confirmEndTrial(){
    api.cancelLaunch();
    const keep=btn('Keep progress',()=>present());
    const end=btn('End trial',()=>{if(book.abandonTrial(run))hub();},'smallBtn danger','confirmEndTrial');
    mount(block('confirmSolo',heading('End the Ashfall Trial?'),
      note('This clears your checkpoint at '+encounter(run).name+'. You keep your Bird Coins, unlocks and previous clears.'),
      block('actions',keep,end)),keep,true);
  }
  function scene(){
    if(!isJourney(mode)){
      const active=run;
      showCinema(active,data,{
        effects:api.effects,music:api.music,
        checkpoint:active.replay?null:index=>{
          active.line=index;book.save();
          if(book.status!=='saved')api.error(states[book.status]);
        },
        exit:active.replay?null:hub,
        finish(){
          if(active.replay){
            if(active.gallery!==undefined)gallery(active.gallery,active.hero);
            else hub();
          }else{
            book.advanceScene(active);present();
          }
        }
      });
      return;
    }
    const list=pages(run),page=list[run.line],pos=run.line+1;
    api.music(getStage(encounter(run).stage).song);
    const next=btn(pos===list.length?'Continue':'Next ›',()=>turn(1),'primary','nextLine');
    const back=btn('‹ Back',()=>turn(-1),'smallBtn','prevLine');back.disabled=!run.line;
    const skip=btn('Skip scene',()=>turn(list.length),'linkBtn','skipScene');
    const single=list.length===1;
    const body=block('sceneBody',label(single?page.subtitle:page.subtitle+'   /   '+pos+' of '+list.length),heading(page.title),
      el('p','dialogue',page.text),single?block('actions',next,btn('Chapter select',hub,'linkBtn')):block('actions',back,next,skip));
    mount(block('reader',trips.dialogue(run,page,list),body),next,true);
    reading=true;
  }
  function turn(step){
    if(run.line+step>=pages(run).length){book.advanceScene(run);present();return;}
    run.line=Math.max(0,run.line+step);
    book.save();scene();
  }
  function summary(){
    api.music(null);
    if(isJourney(mode)){trips.summary(run);return;}
    if(mode==='rush'){rushSummary();return;}
    if(mode==='trial'){trialSummary();return;}
    const fail=run.part==='out',storyMode=mode==='story',e=encounter(run);
    const special=mode==='cup';
    const title=fail?'Run over':special?'Champion!':storyMode?run.index===39?'The Still Sky complete':'Mission clear':'Route complete';
    const msg=fail?'Cleared '+run.index+' encounters in '+clock(run.elapsed)+'.':
      special?'+'+run.payout+' Bird Coins • Bracket Boss':
      storyMode?e.title+(e.recruit?' • Recruited '+getBird(e.recruit).name:''):
      classic[hero].name+' • '+run.final.toLocaleString()+' points';
    const next=storyMode&&run.index<39;
    const action=btn(next?'Next mission':'Return',()=>{if(special)hub();else if(next)chooseMission(missions[run.index+1]);else change(mode);},'primary','finishSolo');
    mount(block('confirmSolo',label(modeNames[mode]),heading(title),lineup([{type:hero}]),note(msg),action),action,true);
  }
  function trialSummary(){
    const fail=run.part==='out',action=btn('Return',hub,'primary','finishSolo');
    const card=block('confirmSolo',label('Rebirth Oracle'),
      heading(fail?'Ashfall Trial Failed':'Ashfall Trial Cleared'),
      lineup([{type:'phoenix',skinKey:fail?null:'ASHEN_SOVEREIGN_PHOENIX'}]));
    if(fail)card.append(note('The route collapsed in '+encounter(run).name+'. The cathedral stays lit, but the trial must be restarted.'));
    else card.append(note('The final flame answers Phoenix.'),
      el('div','goal','+'+run.payout+' bonus Bird Coins'),
      note(run.newSkin?'You unlocked Ashen Sovereign Phoenix.':'Ashen Sovereign Phoenix already unlocked.'));
    card.append(action);mount(card,action,true);
  }
  function rushSummary(){
    const fail=run.part==='out',ex=run.index===6;
    const action=btn('Return',()=>change('rush'),'primary','finishSolo');
    const card=block('confirmSolo',label(fail?'Stormcaster Prime':ex?'Voidcaster Prime':'Beaconcaster Prime'),
      heading(fail?'Boss Rush Failed':'Boss Rush Cleared'),lineup([{type:hero}]));
    if(fail){
      card.append(note('The route collapsed in '+rush[run.index].name+'.'),
        note(run.index+' / '+(ex?7:6)+' bosses cleared  •  '+rushTime(run.elapsed)));
    }else{
      const [key,record]=bestRush(data.rush.records);
      const clears=Object.values(data.rush.records).reduce((n,r)=>n+r.clears,0);
      card.append(el('div','goal','Rank '+run.rank+'  •  '+rushTime(run.elapsed)+'  •  +'+run.payout+' Bird Coins'),
        note(ex?(run.deaths?'EX cleared. The Void Crown has fallen.':'Perfect route. The Void Crown has fallen.'):
          'The EX gate stayed closed. Clear all six battles without a loss to open it.'),
        note((run.newRecord?'New record':'Overall best')+'  •  '+getBird(key).name+'  •  '+record.rank+'  •  '+rushTime(record.best)),
        label(clears+' total '+(clears===1?'clear':'clears')));
    }
    card.append(action);mount(card,action,true);
  }
  function rushResult(match){
    const time=rushTime(run.elapsed);
    if(run.part==='out')return {subtitle:'Boss Rush Failed',info:'No repair stocks left  •  '+time,next:'Results'};
    if(match.winner!==0)return {subtitle:'Boss Breach',info:'Repair stocks remaining '+(3-run.deaths)+'/3  •  '+time,next:'Retry boss'};
    if(run.part==='done')return {subtitle:'Boss Rush Cleared',info:'Rank '+run.rank+'  •  '+time,next:'Results'};
    if(run.index===6)return {subtitle:'EX Route Open',info:'Perfect route confirmed. The crown tears open again.',next:'Enter EX'};
    return {subtitle:'Boss Broken',info:'Advance to Boss '+(run.index+1)+'  •  '+rush[run.index].name,next:'Continue'};
  }
  function interlude(match,finish){
    const scene=phaseScene(match.e,match.phase,run.hero,match.plan.song||match.arena.data.song);
    showCinema({...run,scene,part:'phase',line:0},data,{effects:api.effects,music:api.music,finish});
  }
  function checkpoint(match){
    run.phase=match.phase;run.echo=match.echo;
    book.save();
    if(book.status!=='saved')api.error(states[book.status]);
  }
  function resolve(match){
    if(match.flockRun){book.resolve(data.flock.run,match);return;}
    book.resolve(run,match,match.rush?lap():undefined);
    const failed=match.winner!==0;
    const bonus=!!match.job;
    const lost=run.part==='out';
    if(book.status!=='saved')api.error(states[book.status]);
    if(match.rush)return rushResult(match);
    if(match.trial){
      if(lost)return {subtitle:'Ashfall Trial Failed',info:'No trial lives remaining',next:'Results'};
      if(failed)return {subtitle:'Trial Broken',info:'Lives remaining '+(3-run.deaths)+'/3',next:'Retry rite'};
      if(run.part==='done')return {subtitle:'Ashfall Trial Cleared',info:'All three rites cleared',next:'Results'};
      return {subtitle:'Rite Cleared',info:'Advance to Trial '+(run.index+1)+'  •  '+encounter(run).name,next:'Continue'};
    }
    if(mode==='daily')return daily.result(run,match);
    if(match.escape&&failed)return {subtitle:'The cave closed',info:match.reason,next:'Retry escape'};
    if(mode==='classic'&&run.part==='continue')return {subtitle:'Defeat',info:match.reason+'  •  Intensity '+run.intensity.toFixed(1),next:'Continue options'};
    const subtitle=lost?'Run over':bonus&&(failed||match.route?.expired)?'Bonus ended':failed?'Try again':match.escape?'Escaped!':'Victory!';
    let info=match.reason;
    if(mode==='cup')info+=failed?'  •  Eliminated':'  •  Round '+(match.run.index+1);
    else if(mode==='classic')info+='  •  '+run.score.toLocaleString()+' points';
    else if(isJourney(mode))info+='  •  '+trips.subtitle(run);
    else if(failed&&!match.escape)info+='  •  Phase '+(run.phase+1);
    return {subtitle,info,next:lost?'Results':failed&&!bonus&&!isJourney(mode)?'Retry':'Continue'};
  }
  function back(){
    if(mode==='flock')flock.back();
    else if(mode==='daily'&&!run)daily.back();
    else if(!run&&root.querySelector('.routePane,.storyPane'))api.home();
    else hub();
  }
  function keys(event){
    const code=event.code;
    if(event.target.tagName==='SELECT')return;
    if(code==='Escape'){event.preventDefault();if(!event.repeat)back();return;}
    if(reading&&(code==='ArrowRight'||code==='ArrowLeft')){
      event.preventDefault();if(!event.repeat)turn(code==='ArrowRight'?1:-1);
    }
    if((code==='Space'||code==='Enter')&&document.activeElement?.tagName!=='BUTTON'){
      event.preventDefault();if(!event.repeat)root.querySelector('[data-default]')?.click();
    }
  }
  return {hub,present,back,keys,interlude,checkpoint,resolve,change,refresh,
    forfeit:match=>match.daily?book.forfeitDaily(run,match):
      match.trial?book.forfeitTrial(run,match):match.rush?book.forfeitRush(run,match,lap()):book.forfeitClassic(run,match),
    confirmFlock:flock.confirm,get mode(){return mode;}};
}
