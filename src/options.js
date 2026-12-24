import {$,element,button,image,note} from './workshop.js';
import {birds} from './catalog.js';
import {tips} from './selection.js';
import {moveNotes} from './guide-text.js';
import {presets,rulesFor} from './battles.js';
import {controlsPage,refreshGuide} from './control-panel.js';
import {fpsCaps,movePrompts,promptNames,actions,padActions} from './settings.js';
import {navigate} from './menu-input.js';

const pages={
  gameplay:['Gameplay','Competition and mutators','cupIcon','#ceacff'],
  controls:['Controls','Keyboard, controllers and Wii Remote','padIcon','#92ccff'],
  audio:['Audio','Music and sound effects','volume','#6bf4cd'],
  display:['Display','Brightness, effects and frame rate','monitorIcon','#64dbff'],
  network:['Network','Connection help and online lobbies','globe','#8cafff'],
  help:['Help & language','Move guide, language, updates and codes','bookIcon','#ffaae1']
};

function card(title,desc,icon,color,fn){
  const btn=button('',fn);
  btn.className='optionTile';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use=document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#'+icon);svg.append(use);
  btn.style.setProperty('--accent',color);
  btn.append(svg,element('h3','',title),element('span','',desc));
  return btn;
}

export function setupOptions(prefs,pads,hooks){
  const data=prefs.data,dialog=$('settings'),body=$('optionsBody');
  let page='',fighter=0,player=0,device=hooks.device();
  let seat=0;
  const fightGuide=()=>page==='fightMoves'||page==='fightControls';
  const inputSeat=()=>hooks.paused()?.solo?0:seat;
  const controls=controlsPage(prefs,pads,{changed(){apply();prompts();}});
  function saved(){
    const ok=page==='code'?hooks.profileSaved():prefs.saved&&(page!=='gameplay'||hooks.profileSaved());
    note('saveState',ok?'Saved on this device':page==='code'?'Save unavailable':'Changes will last only in this tab');
    $('saveState').classList.toggle('temporary',!ok);
  }
  function apply(key){
    if(key)prefs.save();
    hooks.apply(key);saved();
  }
  function close(){
    controls.cancel();dialog.close();hooks.stopPreview();hooks.clear();
  }
  function back(){
    if(controls.cancel())return;
    if(!page||fightGuide()){close();return;}
    const previous=page;
    show(page==='moves'?'roster':['roster','webNotes','english','code'].includes(page)?'help':'');
    $('option-'+previous)?.focus();
  }
  function prompts(){
    const padHints=['A Select   ·   B Back   ·   LB / RB Cycle','1 or 2 Select   ·   − Back','A or C Select   ·   B or Z Back'];
    note('controlHint',device==='pad'?padHints[data.pads[player].layout]:device==='touch'?'Tap a setting to change it':'Arrows   ·   Enter to select   ·   Esc to go back');
    const names=movePrompts(data,fightGuide()?inputSeat():player,device);
    if(page==='fightControls')bindings();
    for(const el of body.querySelectorAll('[data-move]'))el.textContent=names[el.dataset.move];
    if($('guide').open)refreshGuide(data,device,player);
  }
  function active(kind,index){
    if(kind===device&&index===player)return;
    device=kind;player=index;prompts();
  }
  function toggle(key,title,description,fn=()=>{data[key]=!data[key];apply(key);}){
    const el=button('',()=>{fn();update();});
    el.id='opt-'+key;el.className='settingRow';
    const text=element('div');
    text.append(element('b','',title),element('span','',description));
    const state=element('strong');
    el.append(text,state);
    function update(){
      const on=key==='competition'?hooks.rules().selected===1:key==='mutators'?hooks.rules().selected===2:data[key];
      state.textContent=on?'On':'Off';
      el.setAttribute('aria-pressed',String(on));
    }
    update();return el;
  }
  function range(key,title){
    const row=element('label','rangeRow'),heading=element('div','labTitle');
    const input=element('input'),output=element('output');
    input.id='opt-'+key;input.type='range';input.min=0;input.max=100;input.value=data[key];
    input.setAttribute('aria-label',title);
    output.value=input.value+'%';
    input.oninput=()=>{data[key]=input.valueAsNumber;output.value=input.value+'%';apply(key);};
    if(page==='audio')input.onchange=()=>hooks.preview(key);
    heading.append(element('b','',title),output);
    row.append(heading,input);return row;
  }
  function dashboard(){
    const grid=element('div','settingsGrid');
    for(const [key,info] of Object.entries(pages)){
      const tile=card(...info,()=>show(key));tile.id='option-'+key;grid.append(tile);
    }
    body.append(grid);
  }
  function gameplay(){
    const v=hooks.rules();
    const choose=index=>{
      hooks.preset(v.selected===index?0:index);
      show('gameplay');$(index===1?'opt-competition':'opt-mutators').focus();
    };
    const box=element('div','optionStack');
    box.append(toggle('mutators','Mutator mode','Power-Up Chaos adds faster item drops and a random battle modifier.',()=>choose(2)),
      toggle('competition','Competition mode','Play first to three on main stages with no items or hazards.',()=>choose(1)),
      element('p','labNote','Current preset · '+rulesFor(v).name+'. Turning off a mode restores '+presets[0].name+'. Suspended series keep their original rules.'));
    if(hooks.home())box.append(button('Modes & rules',()=>{close();$('battleModes').click();},true));
    body.append(box);
  }
  function audio(){
    const box=element('div','optionStack');
    box.append(range('music','Music volume'),range('sfx','Sound effects volume'),
      toggle('muted','Mute all','Keep both volume levels when audio is muted.'),
      button('Preview music',()=>hooks.preview('music')),button('Test sound',()=>hooks.preview('sfx')));
    body.append(box);
  }
  function display(){
    const grid=element('div','optionStack displayGrid');
    const fs=toggle('fullscreen','Full screen',document.fullscreenEnabled?'Remember this preference for the next fight.':'Unavailable in this browser.',()=>hooks.fullscreen(!data.fullscreen));
    fs.disabled=!document.fullscreenEnabled;
    const rate=element('label','labField settingRow');
    const cap=element('select');cap.id='opt-fps';
    for(const value of fpsCaps)cap.add(new Option(value?value+' FPS':'Uncapped',value));
    cap.value=data.fps;cap.onchange=()=>{data.fps=Number(cap.value);apply('fps');};
    rate.append(element('b','','Frame limit'),cap);
    grid.append(range('brightness','Brightness'),fs,rate,
      toggle('shake','Screen shake','Camera movement on hard hits and KOs.'),
      toggle('particles','Particles','Sparks and impact rings during fights.'),
      toggle('ambient','Ambient effects','Moving clouds and floating stage details.'),
      element('p','labNote','Your screen and browser set the maximum frame rate. Fights always simulate at 60 ticks per second. Reduced motion also turns off shake.'));
    body.append(grid);
  }
  function network(){
    const box=element('div','optionStack');
    const supported=typeof RTCPeerConnection!=='undefined';
    box.append(element('span','labSub','2–4 players · '+(supported?'WebRTC available':'WebRTC unavailable')),
      element('h3','','Play with friends'),
      element('p','labNote','Create a lobby and share its code privately. To join, enter the ten-character code or paste an invite link. Each device uses its P1 controls, even in another lobby seat.'),
      element('p','labNote','Web lobbies use peer connections. No TCP port setup is needed. For connection trouble, update both games and try a network that supports WebRTC.'));
    if(hooks.home())box.append(button('Open network play',()=>{close();$('openOnline').click();},true));
    else box.append(element('p','labNote','Open Online from the Versus screen to start a lobby.'));
    body.append(box);
  }
  function help(){
    const grid=element('div','settingsGrid helpGrid');
    for(const [key,title,desc,icon,color] of [
      ['roster','Fighter move guide','All 23 birds and their specials','bookIcon','#78f1d2'],
      ['english','Language','English · Active','globe','#ccadff'],
      ['news','What’s new','Desktop updates and trailers','feather','#ffcf66'],
      ['code','Enter Code',hooks.developer()?'Developer profile active':'Apply a code to this save','keyboard','#ffaada'],
      ['webNotes','Web notes','Version 1.0.0 and save compatibility','monitorIcon','#9ce8ff']
    ]){
      const btn=card(title,desc,icon,color,key==='news'?hooks.updates:()=>show(key));btn.id='option-'+key;grid.append(btn);
    }
    body.append(grid);
  }
  function enterCode(){
    const form=element('form','optionStack codeForm'),field=element('label','labField');
    const input=element('input'),status=element('p','labNote');
    input.id='settingsCode';input.autocomplete='off';input.spellcheck=false;input.autocapitalize='characters';
    input.setAttribute('aria-describedby','codeNote codeStatus');
    field.append(element('span','labSub','Settings code'),input);
    const hint=element('p','labNote','Codes ignore spaces, punctuation and capitalization. Unlocks are permanent for this browser save.');
    hint.id='codeNote';
    const apply=element('button','labBtn goldBtn','Apply code');
    apply.type='submit';apply.id='applyCode';
    const cancel=button('Cancel',back);cancel.type='button';
    const actions=element('div','labRow');actions.append(apply,cancel);
    status.id='codeStatus';status.setAttribute('role','status');
    form.append(field,hint,actions,status);body.append(form);
    const messages={
      unknown:'That code was not recognized. Check it and try again.',
      conflict:'Another tab changed this save. Reload before entering a code.',
      unavailable:'Could not save the unlocks. Check site storage and reload to try again.',
      invalid:'This save could not be updated. Your original progress is untouched.'
    };
    function success(fresh){
      const title=element('h3','',fresh?'Developer unlocks enabled':'Developer profile active');
      const done=button('Done',back,true);
      const summary=element('div','codeSuccess');
      summary.append(image('vault/coin.png'),element('span','labSub','Infinite Bird Coins'),title,
        element('p','labNote','All fighters, stages, skins and campaign chapters are available. You still earn badges by playing.'),done);
      summary.setAttribute('role','status');
      form.replaceWith(summary);
      done.focus({preventScroll:true});
    }
    if(hooks.developer()){success(false);return;}
    input.oninput=()=>{input.removeAttribute('aria-invalid');status.textContent='';};
    form.onsubmit=event=>{
      event.preventDefault();
      const result=hooks.enterCode(input.value);
      saved();
      if(result==='enabled'||result==='active'){success(result==='enabled');return;}
      status.textContent=messages[result];
      input.setAttribute('aria-invalid','true');input.focus();input.select();
    };
  }
  function roster(){
    const grid=element('div','guideRoster');
    for(const [i,b] of birds.entries()){
      const el=button('',()=>{fighter=i;show('moves');});
      el.id='guide-'+b.key;el.className='guideBird';
      el.append(image('icons/'+b.key+'.png'),element('span','',b.name));grid.append(el);
    }
    body.append(grid);
  }
  function moves(){
    const b=birds[fighter],head=element('div','labTitle moveHead');
    const change=n=>{fighter=(fighter+n+birds.length)%birds.length;show('moves');};
    const who=element('div');
    who.append(element('span','labSub',b.role),element('h3','',b.name));
    head.append(button('‹ Prev',()=>change(-1)),image('icons/'+b.key+'.png'),who,button('Next ›',()=>change(1)));
    body.append(head);
    moveList(b,false);
  }
  function moveList(b,rock){
    const grid=element('div','moveList');
    const notes=rock?['Call a flock to hunt your opponents.','Line up a target for the eye beam.',
      'Rise with the help of Vulture henchmen.','Send a volley of spears down on your target.',
      'Release a larger flock at full meter.']:moveNotes[b.key];
    b.moves.forEach((name,i)=>{
      const tile=element('article','movePanel');
      const input=element('strong');input.dataset.move=i;
      tile.append(element('span','labSub',['Neutral','Side','Up · Recovery','Down','Ultimate'][i]),element('b','',name),input,
        element('p','labNote',notes[i]));
      grid.append(tile);
    });
    body.append(grid,element('p','labNote',rock?'The Null Rock grows stronger as its shell breaks.':tips[b.key]));
  }
  function bindings(){
    const list=$('fightBindings'),names=promptNames(data,inputSeat(),device);
    list.replaceChildren();
    (device==='pad'?padActions:actions).forEach((action,i)=>{
      const row=element('div');
      row.append(element('span','',action),element('strong','',names[i]||'Unbound'));
      list.append(row);
    });
  }
  function fightPanel(match){
    const lineup=match.solo?match.birds.filter(b=>!b.id||b.stocks&&b.respawn!==Infinity):match.birds;
    const bird=lineup[seat],b=bird.profile;
    const head=element('div','labTitle moveHead'),who=element('div');
    const cpu=seat&&match.training?'Dummy':match.slots?.[seat]?.cpu?'CPU':'';
    const label=match.solo&&seat?bird.title+' · Base moves · P1 controls':'P'+(seat+1)+(cpu?' · '+cpu:'');
    who.append(element('span','labSub',label),element('h3','',b.name));
    function step(delta){
      const el=button(delta<0?'‹ Prev':'Next ›',()=>{
        seat=(seat+delta+lineup.length)%lineup.length;
        show(page);$(el.id).focus({preventScroll:true});
      });
      el.id=delta<0?'fightPrev':'fightNext';
      return el;
    }
    if(lineup.length>1)head.append(step(-1));
    head.append(image('icons/'+bird.key+'.png'),who);
    if(lineup.length>1)head.append(step(1));
    body.append(head);
    if(page==='fightMoves')moveList(b,bird.nullRock);
    else{
      const list=element('div','fightBindings');list.id='fightBindings';
      body.append(list,element('p','labNote','Double-tap a direction to dash. Hold a direction with Attack to charge. Block and move to roll.'),
        button('Remap controls',()=>{player=inputSeat();show('controls');}));
    }
  }
  function fightTabs(){
    const tabs=element('div','fightTabs');
    for(const [key,title] of [['fightMoves','Moves'],['fightControls','Controls'],['','Options']]){
      const tab=button(title,()=>show(key),page===key);
      tab.setAttribute('aria-pressed',String(page===key));
      tabs.append(tab);
    }
    body.append(tabs);
  }
  function show(next=''){
    if(page==='audio')hooks.stopPreview();
    page=next;controls.cancel();body.replaceChildren();
    const title=pages[page]?.[0]||{roster:'Fighter move guide',moves:'Fighter move guide',english:'Language',webNotes:'Web notes',code:'Enter Code'}[page]||'Settings';
    const match=hooks.paused();
    $('optionTitle').textContent=fightGuide()?'Paused':title;
    $('optionBack').hidden=!page||fightGuide();
    if(match&&(!page||fightGuide()))fightTabs();
    switch(page){
      case 'fightMoves':case 'fightControls':fightPanel(match);break;
      case 'controls':controls.render({device,player});break;
      case 'gameplay':gameplay();break;
      case 'audio':audio();break;
      case 'display':display();break;
      case 'network':network();break;
      case 'help':help();break;
      case 'code':enterCode();break;
      case 'roster':roster();break;
      case 'moves':moves();break;
      case 'english':body.append(element('h3','','English · Active'),element('p','labNote','Bird Fight 3 currently ships in English.'));break;
      case 'webNotes':
        for(const [heading,detail] of [
          ['Bird Fight 3 Web 1.0.0','Random reveals a fighter and an unlocked outfit when the match starts. Pause a local fight to look up moves, check your bindings or change options. Press F3 during play for match statistics.'],
          ['Training and Academy','Try all 23 bird drills. F5 resets positions and lesson steps. F6 clears stun and restores both fighters in place. Both fill your Ultimate meter.'],
          ['Specials and Ultimates','Hold Special to charge certain moves. At full meter, press Special without a direction to unleash your Ultimate. Use a direction to keep using other specials.'],
          ['Daily Challenge','Tackle five rounds with three lives. Each bird gets a new route at local midnight. Your first clear of the day earns 180 extra Bird Coins.'],
          ['Keep your progress','Your web profiles, coins and unlocks carry over in this browser. Use Profiles → Save Tools to export your progress. Replays stay on this device. The web game plays replay revisions 6 through 12.']
        ])body.append(element('h3','',heading),element('p','labNote',detail));
        break;
      default:dashboard();
    }
    prompts();saved();body.scrollTop=0;
    if(!dialog.open)dialog.showModal();
    const selected=body.querySelector('.bindingHead button[aria-pressed=true],.fightTabs button[aria-pressed=true]');
    (selected||body.querySelector('input,button:enabled')||$('optionBack')).focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault();back();};
  dialog.onkeydown=e=>{
    if(controls.keyboard(e))return;
    if(e.code.startsWith('Arrow')&&e.target.tagName==='BUTTON'){
      e.preventDefault();navigate(dialog,e.code.slice(5).toLowerCase());
    }
  };
  $('optionBack').onclick=back;$('closeSettings').onclick=close;
  for(const btn of document.querySelectorAll('.settingsButton'))btn.onclick=()=>show();
  for(const [id,target] of [['pauseMoves','fightMoves'],['pauseControls','fightControls'],['pauseSettings','']]){
    $(id).onclick=()=>{
      const match=hooks.paused();
      seat=match&&!match.solo&&!match.training&&match.birds[player]?player:0;
      show(match?target:'');
    };
  }
  $('editBindings').onclick=()=>show('controls');
  return {active,controller:events=>dialog.open&&controls.controller(events),
    live(){if(dialog.open&&page==='controls')controls.live();},
    refresh(){if(dialog.open&&page==='display'){
      const fs=$('opt-fullscreen');
      fs.setAttribute('aria-pressed',String(data.fullscreen));
      fs.lastElementChild.textContent=data.fullscreen?'On':'Off';saved();
    }},
    refreshGuide:()=>refreshGuide(data,device,player)};
}
