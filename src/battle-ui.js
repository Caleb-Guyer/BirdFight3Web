import {rockSkin,RockSelector,canSelectRock} from './null-selector.js';
import {birds,stages} from './catalog.js';
import {byKey,look,imageFor,skins} from './rewards.js';
import {lockCard} from './unlock-ui.js';
import {selection,quickLook} from './selection.js';
import {modes,formats,presets,rulesFor,summary,timeLabel,cleanName,teamName,labelFor,entrantName,fighterSlot,
  eligible,checkpointed,standings,bout,championName,roundName} from './battles.js';

const $=id=>document.getElementById(id);
const range=(min,max,step=1)=>Array.from({length:1+(max-min)/step},(_,i)=>min+i*step);
const stagesByKey=new Map(stages.map(s=>[s.key,s]));
const pic=(src,alt='')=>{const i=new Image();i.alt=alt;i.src='assets/'+src;return i;};
const face=s=>s.key?pic(imageFor(byKey.get(s.skin),s.key,'icons')):el('b','mystery','?');
function el(tag,css,...kids){
  const n=document.createElement(tag);n.className=css;n.append(...kids);return n;
}
const box=(cls,...kids)=>el('div',cls,...kids);
const line=(...kids)=>box('labRow',...kids);
const sub=t=>el('span','labSub',t);
const note=t=>el('p','labNote',t);
const title=(name,caption,...actions)=>box('labTitle',box('',sub(caption),el('h2','',name)),line(...actions));
function btn(text,action,css='labBtn',id=''){
  const b=el('button',css,text);b.onclick=action;if(id)b.id=id;return b;
}
function field(name,values,value,change,id=''){
  const sel=el('select','');sel.setAttribute('aria-label',name);if(id)sel.id=id;
  for(const item of values){
    const [key,txt]=Array.isArray(item)?item:[item,item];
    const opt=el('option','',String(txt));opt.value=key;opt.selected=String(value)===String(key);sel.append(opt);
  }
  sel.onchange=()=>change(typeof value==='number'?Number(sel.value):sel.value);
  return el('label','labField',sub(name),sel);
}
function textField(label,value,limit,change){
  const input=el('input','');input.value=value;input.maxLength=limit;input.setAttribute('aria-label',label);
  input.oninput=()=>change(input.value);
  return el('label','labField',sub(label),input);
}
const switches=[['items','Items'],['hazards','Stage hazards'],['ultimates','Ultimates'],['friendlyFire','Friendly fire'],['mutators','Mutators']];
const descriptions={
  elimination:'The winner keeps remaining stocks and damage. The losing squad sends in its next fighter.',
  relay:'The winner stays in. Each bout starts at full strength.',
  best:'Both squads rotate after every bout. Win a majority of the bouts to take the match.'
};
export function details(r){
  return summary(r)+'  •  '+(r.items?'Items every '+r.interval+'s':'No items')+'  •  Hazards '+(r.hazards?'on':'off')+
    '  •  Ultimates '+(r.ultimates?'on':'off')+'  •  '+r.damage+'% damage  •  '+r.launch+'% launch'+
    (r.wins>1?'  •  First to '+r.wins:'')+(r.mutators?'  •  Random mutator':'');
}
const controller=(name,cpu,fn)=>field(name,[[0,'Human'],...range(1,9).map(n=>[n,'CPU Lv. '+n])],cpu,fn);
const modeHelp={
  battle:'Free-for-all or teams  /  2–4 fighters',
  squad:'Flock Strike  /  Ordered teams',
  bracket:'Single elimination  /  Local tournament'
};

export function setupBattles(book,api){
  const lab=$('battleLab'),body=$('labBody'),prefs=book.data.versus;
  const vault=()=>book.data.vault;
  const unlocked=()=>birds.filter(b=>vault().birds.includes(b.key)).map(b=>b.key);
  const drafts={},secret=new RockSelector();
  function direction(i,dir){
    const slot=view==='setup'&&config?.mode==='battle'&&config.slots[i];
    return secret.direction(i,dir,slot&&slot.skin!==rockSkin&&canSelectRock(vault(),slot.key),()=>{
      slot.skin=rockSkin;api.click();setup();
    });
  }
  let page='battle',view='setup',config,returnTo='battle';
  const back=fn=>btn('‹ Back',fn);
  function error(message){
    $('labAlert').hidden=!message;$('labAlert').textContent=message||'';
  }
  function render(...views){
    error(book.status==='saved'?'':'Saving unavailable. Changes last only in this tab.');
    for(const tab of $('battleTabs').children){
      tab.setAttribute('aria-pressed',tab.dataset.fight===page);
      tab.classList.toggle('resumeDot',!!prefs.runs[tab.dataset.fight]);
    }
    body.replaceChildren(...views);body.scrollTop=0;
    if(!lab.open)lab.showModal();
    body.focus({preventScroll:true});
  }
  function refresh(){
    const pending=Object.keys(prefs.runs).length;
    $('battleModes').classList.toggle('resumeDot',!!pending);
    $('openSquad').classList.toggle('resumeDot',!!prefs.runs.squad);
  }
  function fresh(mode){
    const squad=mode==='squad',battle=mode==='battle',pool=unlocked();
    const slots=battle?selection.pair.map((b,i)=>fighterSlot(b.key,i?api.cpu():0,i,quickLook(b,i)?.key)):
      squad?[0,1].flatMap(team=>[0,1,2].map(i=>fighterSlot(pool[team*5+i],team?5:0,team))):
        range(0,7).map(i=>fighterSlot('',i<2?0:5));
    return {mode,slots,teams:false,stage:battle?selection.stage.key:'',format:'elimination',preset:battle?prefs.selected:1};
  }
  function show(mode){
    api.click();
    if(mode==='rules'){returnTo=page==='rules'?returnTo:page;rulesHub();return;}
    page=mode;config=drafts[mode]??=fresh(mode);
    if(prefs.runs[mode])board(prefs.runs[mode]);
    else setup();
  }
  function open(mode){
    delete drafts.battle;
    if(mode==='rules'){
      page='battle';config=drafts.battle=fresh('battle');
    }
    show(mode);
  }
  function applyPreset(i){
    config.preset=i;
    if(config.online){
      config.online(i);return;
    }
    if(config.mode==='battle'){
      prefs.selected=i;
      const r=rulesFor(prefs);
      for(const s of config.slots)if(s.cpu)s.cpu=r.cpu;
      book.save();api.rules(r);
    }
  }
  function settings(){
    const {mode,slots,teams,preset,stage}=config;
    const rule=rulesFor(prefs,preset),all=[...presets,...prefs.slots];
    const isBattle=mode==='battle',squad=mode==='squad';
    const fields=box('labSettings');
    if(isBattle){
      fields.append(field('Fighters',[2,3,4],slots.length,n=>{
        while(slots.length<n)slots.push(fighterSlot(unlocked().find(k=>!slots.some(s=>s.key===k)),rule.cpu,slots.length%2));
        slots.length=n;setup();
      },'fighterCount'),field('Battle type',[['ffa','Free-for-all'],['teams','Teams']],teams?'teams':'ffa',v=>{
        config.teams=v==='teams';setup();
      },'teamMode'));
    }else if(squad){
      fields.append(field('Squad size',[[3,'3 vs 3'],[5,'5 vs 5']],slots.length/2,n=>{
        const each=slots.length/2;
        const keep=[slots.slice(0,Math.min(n,each)),slots.slice(each,each+n)];
        const pool=unlocked().filter(key=>!slots.some(s=>s.key===key));
        for(const [team,list] of keep.entries())while(list.length<n)list.push(fighterSlot(pool.shift(),list[0].cpu,team));
        config.slots=keep.flat();setup();
      },'squadSize'),field('Format',Object.entries(formats),config.format,v=>{config.format=v;setup();},'squadFormat'));
    }else{
      const humans=slots.filter(s=>!s.cpu).length;
      fields.append(field('Entrants',[4,8,16],slots.length,n=>{
        while(slots.length<n)slots.push(fighterSlot('',5));
        slots.length=n;setup();
      },'bracketSize'),field('Humans',range(0,slots.length),humans,n=>{
        slots.forEach((s,i)=>s.cpu=i<n?0:s.cpu||5);setup();
      },'humanCount'));
    }
    const fixed=stages.filter(s=>vault().stages.includes(s.key)&&(isBattle||s.key.startsWith('main-')));
    fields.append(field('Ruleset',all.map((r,i)=>[i,(i>=5?'★ ':'')+r.name]).filter(([i])=>isBattle||i<3||i>=5),
      preset,i=>{applyPreset(i);setup();},'ruleChoice'),
      field('Stage',[['','Random · '+eligible(vault(),rule).length],...fixed.map(s=>[s.key,s.name])],
        stage,v=>{config.stage=v;setup();},'eventStage'));
    return fields;
  }
  function editFighter(i){
    view='fighter';
    const s=config.slots[i],grid=box('labBirds');
    const used=new Set(config.mode==='squad'?config.slots.filter(o=>o!==s).map(o=>o.key):[]);
    const choose=key=>{
      if(s.key!==key){s.key=key;s.skin=key?look(book.data,key,i%2)?.key||'':'';}
      setup();
    };
    for(const b of [...birds,{key:'',name:'Random'}]){
      const tile=btn(face({key:b.key}),()=>choose(b.key),'birdCard');
      tile.append(el('span','',b.name));tile.dataset.fighter=b.key||'random';
      tile.setAttribute('aria-pressed',b.key===s.key);
      if(b.key&&!vault().birds.includes(b.key))lockCard(tile,b.key);
      else if(b.key&&used.has(b.key)){tile.disabled=true;tile.lastChild.textContent='In squad';}
      grid.append(tile);
    }
    render(title('Choose a fighter',modes[page]+'  /  Slot '+(i+1),back(setup)),grid);
  }
  function card(s,i){
    const {slots,mode}=config,bracket=mode==='bracket',squad=mode==='squad';
    const team=i<slots.length/2?0:1;
    const number=squad?i%(slots.length/2)+1:i+1;
    const tag=bracket?'Seed '+number:squad?'#'+number:(s.cpu?'C':'P')+number;
    const tile=btn(face(s),()=>editFighter(i),'labPortrait');
    tile.dataset.slot=i;tile.setAttribute('aria-label','Change fighter '+(i+1)+', '+labelFor(s));
    tile.append(el('span','',labelFor({...s,name:''})),el('i','',tag));
    const wrap=box('labSlot',tile);
    wrap.dataset.side=squad?team:config.teams?s.team:i%4;
    const ss=skins.filter(k=>k.bird===s.key&&vault().owned.includes(k.key));
    const outfit=field('Skin '+(i+1),[['','Original'],...ss.map(k=>[k.key,k.name])],s.skin,key=>{
      secret.progress.delete(i);s.skin=key;tile.firstChild.replaceWith(face(s));
      tile.querySelector('span').textContent=labelFor({...s,name:''});
      tile.setAttribute('aria-label','Change fighter '+(i+1)+', '+labelFor(s));
    });
    outfit.querySelector('select').disabled=!ss.length;
    if(bracket){
      const name=textField('Name '+number,s.name,32,v=>s.name=cleanName(v,32));
      name.querySelector('input').placeholder='Name '+number;
      wrap.append(name);
    }
    wrap.append(outfit);
    if(!squad)wrap.append(controller('Control '+(i+1),s.cpu,n=>{s.cpu=n;setup();}));
    if(config.teams)wrap.append(field('Team '+(i+1),[[0,'Team A'],[1,'Team B']],s.team,n=>{s.team=n;setup();}));
    if(squad||bracket){
      const arrows=line();
      for(const dir of [-1,1]){
        const b=btn(dir<0?'‹':'›',()=>{
          [slots[i],slots[i+dir]]=[slots[i+dir],slots[i]];setup();
        });
        b.disabled=number+dir<1||number+dir>(squad?slots.length/2:slots.length);
        b.setAttribute('aria-label','Move fighter '+(i+1)+(dir<0?' earlier':' later'));
        arrows.append(b);
      }
      wrap.append(arrows);
    }
    return wrap;
  }
  function setup(){
    if(config.online){lab.close();return;}
    secret.reset();page=config.mode;view='setup';
    const {mode,slots,format,preset}=config,squad=mode==='squad',bracket=mode==='bracket';
    const r={...rulesFor(prefs,preset)};if(mode!=='battle')r.wins=1;
    const header=title(modes[mode],modeHelp[mode],btn('Match rules ›',()=>{returnTo=page;rulesHub();}));
    if(bracket)header.lastChild.prepend(btn('Shuffle seeds',()=>{
      for(let i=slots.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]];
      }
      setup();
    },'labBtn','shuffleSeeds'));
    const groups=box(squad?'labSquads':'labFighters');
    if(squad)for(const team of [0,1]){
      const start=team*slots.length/2,list=slots.slice(start,start+slots.length/2);
      const row=box('labFighters',...list.map((s,i)=>card(s,start+i)));
      row.style.setProperty('--num',list.length);
      groups.append(box('labTeam',line(sub(teamName(team)),controller(teamName(team),list[0].cpu,n=>{
        list.forEach(s=>s.cpu=n);setup();
      })),row));
    }else{
      groups.classList.toggle('bracketSlots',bracket);
      groups.style.setProperty('--num',Math.min(slots.length,bracket?8:4));
      groups.append(...slots.map(card));
    }
    const start=btn(squad?'Start squad':bracket?'Build bracket':r.wins>1?'Start series':'Fight!',()=>launch(r),'primary','startEvent');
    const hint=squad?descriptions[format]:bracket?'Set the seed order, names and fighters. CPU duels can be watched or simulated.':
      'Choose any mix of local players and CPUs. Touch controls the first human bird.';
    const actions=line(start);
    if(mode==='battle'){
      const choose=btn('Character select ›',()=>api.claws(config,r,(lineup,stage,fight)=>{
        config.slots=lineup;config.stage=stage;
        setup();
        if(fight)launch(r);
      }),'labBtn','chooseLineup');
      actions.prepend(choose);
    }
    if(prefs.runs[mode])actions.prepend(btn('Keep saved run',()=>board(prefs.runs[mode])));
    const footer=box('labFoot',note(hint),actions);
    render(header,settings(),note(details(r)),groups,footer);
    if(squad&&slots.length>vault().birds.length){
      start.disabled=true;error('5 vs 5 needs ten distinct fighters. Unlock '+(10-vault().birds.length)+' more or choose 3 vs 3.');
    }
  }
  function launch(rules){
    if(prefs.runs[page]&&(page!=='battle'||rules.wins>1)&&view!=='replace'){
      view='replace';
      render(title('Replace saved run?',modes[page]),note('Starting over will replace the previous checkpoint for this mode.'),
        line(btn('Keep playing',()=>board(prefs.runs[page])),btn('Replace run',()=>launch(rules))));
      return;
    }
    try{
      const active=book.createBattle({...config,rules});
      refresh();
      if(checkpointed(active))board(active);else play(active);
    }catch(e){error(e.message);}
  }
  async function play(run){
    const go=$('playBout')||$('startEvent');
    go.disabled=true;go.textContent='Loading…';
    try{await api.launch(run,go);}
    catch{if(go.isConnected){go.disabled=false;go.textContent='Retry';error('Could not load this match. Try again.');}}
  }

  function rulesHub(){
    page='rules';view='rules';
    const grid=box('presetGrid');
    const copy=[
      'Three stocks, items and stage hazards.',
      'First to three. No items or stage hazards.',
      'One random mutator per match and frequent drops.',
      'Drain the other side’s HP or score a ring-out.',
      'Double launch force with 150% damage.'
    ];
    for(const [i,r] of [...presets,...prefs.slots].entries()){
      const custom=i>=5,event=!config.online&&config.mode!=='battle';
      const use=btn('Use rules',()=>{
        if(event&&!custom&&i>=3){
          editRules(0,i);return;
        }
        applyPreset(i);setup();
      });
      use.dataset.preset=i;
      use.textContent=event&&!custom&&i>=3?'Copy to custom':config.preset===i?'Selected ›':'Use rules';
      const actions=line(use);
      if(custom)actions.append(btn('Edit',()=>editRules(i-5,i),'labBtn','editRules'+(i-5)));
      const tile=box('presetTile',sub(custom?'Custom '+(i-4):i===4?'Wild Rules':i===3?'Stamina Clash':'Bird Battle'),
        el('h3','',r.name),el('strong','',summary(r)),note(copy[i]||details(r).split('  •  ').slice(1).join('  •  ')),actions);
      tile.dataset.selected=config.preset===i;grid.append(tile);
    }
    render(title(config.online?'Match rules':'Wild Rules',config.online?'Online  /  Host settings':'Rulesets  /  '+modes[returnTo],back(setup),btn('Build-a-Brawl',()=>editRules(Math.max(0,config.preset-5),config.preset),'labBtn goldBtn','buildRules')),
      note(config.online?'Changes apply to everyone in this lobby. Each player must ready up again.':config.mode==='battle'?'Choose a preset or save your own rules in one of three slots.':
        'Each bout is a single match. Use a custom slot for Stamina or Launchstorm.'),grid);
  }
  function editRules(slot,source){
    const r=structuredClone(rulesFor(prefs,source));
    if(source<5)r.name=prefs.slots[slot].name;
    const options=box('ruleFields');
    const number=(name,key,low,high,step=1,format=n=>n)=>field(name,range(low,high,step).map(n=>[n,format(n)]),
      r[key],v=>r[key]=v,'rule-'+key);
    const use=field('Rule type',[[0,'Stock'],[1,'Stamina']],Number(!!r.hp),v=>{
      r.hp=v?r.hp||150:0;$('rule-hp').disabled=!v;$('rule-hp').value=r.hp||150;
    },'rule-type');
    const hp=number('Health','hp',50,500,10,n=>n+' HP');
    const frequency=number('Item frequency','interval',4,20,2,n=>n+' seconds');
    const pct=n=>n+'%';
    options.append(field('Save slot',prefs.slots.map((s,i)=>[i,(i+1)+' · '+s.name]),slot,i=>slot=i,'rule-slot'),
      textField('Ruleset name',r.name,24,v=>r.name=v),use,number('Stocks','stocks',1,5),hp,
      number('Time limit','seconds',60,600,30,timeLabel),number('Match format','wins',1,5,1,n=>n===1?'Single match':'First to '+n),
      number('Default CPU','cpu',1,9),number('Launch rate','launch',50,200,10,pct),number('Damage rate','damage',50,200,10,pct),
      frequency,field('Random stages',[['all','All stages'],['main','Main stages'],['variants','Variants']],r.pool,v=>{r.pool=v;count();},'rule-pool'));
    const switchesRow=box('labChecks');
    for(const [key,text] of switches){
      const input=el('input','');input.type='checkbox';input.checked=r[key];input.id='rule-'+key;
      input.onchange=()=>{r[key]=input.checked;$('rule-interval').disabled=!r.items;};
      switchesRow.append(el('label','',input,text));
    }
    const exclusions=el('details','labExclude'),info=el('summary',''),choices=box('excludeList');
    const count=()=>info.textContent='Stage exclusions  ·  '+r.excluded.length+' excluded  /  '+eligible(vault(),r).length+' available for Random';
    count();
    for(const stage of stages){
      const check=el('input','');check.type='checkbox';check.checked=r.excluded.includes(stage.key);
      check.value=stage.key;check.onchange=()=>{
        r.excluded=r.excluded.filter(k=>k!==stage.key);if(check.checked)r.excluded.push(stage.key);count();
      };
      choices.append(el('label','',check,stage.name));
    }
    exclusions.append(info,note('Check stages to exclude them from random picks. You can still select an unlocked stage directly.'),choices);
    const save=btn('Save & use',()=>{
      r.name=cleanName(r.name)||'Custom Rules';
      prefs.slots[slot]=r;
      applyPreset(slot+5);
      if(config.mode!=='battle'){
        book.save();if(prefs.selected===slot+5)api.rules(r);
      }
      setup();
    },'primary','saveRules');
    view='editor';
    render(title('Build-a-Brawl','Wild Rules  /  Ruleset creator',back(rulesHub)),options,switchesRow,exclusions,
      box('labFoot',note('Mutators randomly select Rage Frenzy, Titan Rumble, Overcharge Brawl, Crow Surge or Turbo Brawl.'),save));
    $('rule-hp').disabled=!r.hp;$('rule-hp').value=r.hp||150;
    $('rule-interval').disabled=!r.items;
  }
  function bracketView(run,b){
    const view=box('bracketView');
    for(const [index,ids] of b.rounds.entries()){
      const col=box('roundColumn',sub(roundName(ids.length)));
      const start=run.slots.length-ids.length;
      for(let i=0;i<ids.length;i+=2){
        const pair=box('seedPair'),result=run.history[start+i/2];
        if(!result&&index===b.rounds.length-1&&ids[i]===b.ids[0])pair.classList.add('upNext');
        for(const id of ids.slice(i,i+2)){
          const s=run.slots[id],won=result?.winner===id;
          const row=box('seedLine'+(won?' won':result?' lost':''),sub(id+1),face(s),el('b','',labelFor(s)),sub(won?'✓':s.cpu?'C'+s.cpu:'H'));
          pair.append(row);
        }
        col.append(pair);
      }
      view.append(col);
    }
    return view;
  }
  function squadView(run,b){
    const size=run.slots.length/2,best=run.format==='best',panel=box('labSquads');
    for(const team of [0,1]){
      const row=box('labFighters');row.style.setProperty('--num',size);
      for(let i=0;i<size;i++){
        const id=team*size+i,s=run.slots[id],past=i<b.out[team],next=b.ids.includes(id);
        const item=box('labSlot stand'+(next?' upNext':''),face(s),el('b','',labelFor(s)),
          sub(past?best&&run.history[i].winner===id?'Won':'Out':next?'Next':'#'+(i+1)));
        item.dataset.side=team;
        if(past)item.classList.add('lost');row.append(item);
      }
      const tally=best?b.wins[team]+' wins':(size-b.out[team])+' left';
      panel.append(box('labTeam',sub(teamName(team)+'  /  '+tally),row));
    }
    return panel;
  }
  function board(run){
    page=run.mode;view='board';
    config=drafts[page]??=fresh(page);
    const b=standings(run),done=b.champion!==null,slots=run.slots,bracket=page==='bracket',squad=page==='squad';
    const actions=line(btn(done?'New setup':'Start fresh',()=>{
      config=drafts[page]??=fresh(page);setup();
    },'labBtn','newEvent'),btn(done?'Done':'Suspend & exit',()=>lab.close(),'labBtn','suspendEvent'));
    const caption=done?'Champion':squad?formats[run.format]+'  /  '+slots.length/2+' vs '+slots.length/2:
      bracket?slots.length+' entrants':'First to '+run.rules.wins;
    const header=title(done?championName(run,b.champion)+' wins!':modes[page],caption,...actions.children);
    const total=key=>run.history.reduce((n,h)=>n+h[key],0);
    const summary=note(run.rules.name+'  •  '+details(run.rules));
    const list=[header,summary];
    if(done){
      const id=squad?b.champion*slots.length/2:run.teams?slots.findIndex(s=>s.team===b.champion):b.champion;
      const reward=slots[id].cpu?0:squad?100+slots.length*15:bracket&&!run.history.at(-1).developer?75+slots.length*20:0;
      list.push(box('labChampion',face(slots[id]),box('',sub('Event complete'),
        el('h3','',run.history.length+' matches  ·  '+total('kos')+' KOs'),
        note(total('damage')+' damage  •  '+total('simulated')+' simulated'+(reward?'  •  +'+reward+' Bird Coins':'')))));
    }else{
      const next=bout(run),stage=stagesByKey.get(next.stage);
      const fight=btn(next.slots.every(s=>s.cpu)?'Watch':'Fight!',()=>play(run),'primary','playBout');
      const controls=line(fight);
      if((squad||bracket)&&next.slots.every(s=>s.cpu)){
        controls.prepend(btn('Simulate',()=>{if(book.simulate(run))board(run);},'labBtn','simulateBout'));
      }
      const preview=box('boutPreview',pic('thumbs/'+stage.key+'.png'),box('',sub(b.title+'  /  '+stage.name),
        el('h3','',next.ids.map(id=>entrantName(run,id)).join(' vs ')),
        note(next.slots.map((s,i)=>(s.cpu?'CPU Lv. '+s.cpu:'P'+(i+1))+' · '+labelFor(s)).join('   /   '))),controls);
      list.push(preview);
      if(vault().developer&&(squad||bracket)){
        const choose=side=>{if(book.simulate(run,side))board(run);};
        const picks=next.ids.map((id,side)=>btn(squad?teamName(side)+' wins':'Advance '+entrantName(run,id),
          ()=>choose(side),'labBtn devChoice','advance-'+side));
        list.push(line(sub('Developer'),...picks));
      }
      if(b.carry)list.push(note(teamName(b.carry.team)+' carries '+b.carry.stocks+(b.carry.stocks===1?' stock and ':' stocks and ')+
        (run.rules.hp?(run.rules.hp-b.carry.percent)+' HP':b.carry.percent+'% damage')+' into the next bout.'));
    }
    if(bracket)list.push(bracketView(run,b));
    else if(squad)list.push(squadView(run,b));
    else{
      const rows=box('seriesScores');
      for(let i=0;i<(run.teams?2:slots.length);i++){
        const group=run.teams?slots.filter(s=>s.team===i):[slots[i]];
        rows.append(box('labTeam',line(...group.map(face)),sub(championName(run,i)),el('h3','',b.wins[i]+' / '+run.rules.wins)));
      }
      list.push(rows);
    }
    if(run.history.length)list.push(note('Winners  •  '+run.history.map(h=>entrantName(run,h.winner)+(h.developer?' (dev)':h.simulated?' (sim)':'')).join('  /  ')));
    render(...list);refresh();
  }
  for(const tab of $('battleTabs').children)tab.onclick=()=>show(tab.dataset.fight);
  $('closeLab').onclick=()=>lab.close();
  $('battleModes').onclick=()=>open('battle');
  $('openSquad').onclick=()=>open('squad');
  lab.addEventListener('cancel',e=>{
    if(view==='editor'){e.preventDefault();rulesHub();}
    else if(['fighter','replace','rules'].includes(view)){e.preventDefault();setup();}
  });
  refresh();
  lab.addEventListener('close',()=>{$('battleTabs').hidden=false;});
  function network(preset,online){
    config={mode:'online',preset,online};
    $('battleTabs').hidden=true;
    rulesHub();
  }
  return {open,board,refresh,network,direction,setup(){config=drafts.battle??=fresh('battle');setup();}};
}
