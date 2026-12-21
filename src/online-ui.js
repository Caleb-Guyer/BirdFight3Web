import {rockSkin,isRock,RockSelector,canSelectRock} from './null-selector.js';
import {birds,stages} from './catalog.js';
import {skins,byKey,look,imageFor} from './rewards.js';
import {rulesFor,standings,teamName} from './battles.js';
import {details} from './battle-ui.js';
import {Room,parseCode,makeCode,displayCode,reasons,pools} from './online.js';
import {connectRoom} from './peer-room.js';
import {selection} from './selection.js';

const $=id=>document.getElementById(id);
const label=(id,text)=>$(id).textContent=text;
const birdName=key=>birds.find(b=>b.key===key)?.name||'Random';
const stageName=key=>stages.find(s=>s.key===key)?.name||pools[key]||'No stage vote';
function options(id,list,value){
  const select=$(id);
  const stamp=JSON.stringify(list);
  if(select.stamp!==stamp){
    select.replaceChildren(...list.map(([key,name])=>new Option(name,key)));
    select.stamp=stamp;
  }
  select.value=value;
}
function card(player,i,room){
  const item=document.createElement('div');
  item.className='netSlot';
  if(!player){
    item.classList.add('empty');item.textContent='P'+(i+1)+'  ·  Open';return item;
  }
  const mine=room.index===i;
  item.classList.toggle('mine',mine);
  item.dataset.seat=room.teams?player.team:i;
  const add=(tag,text,cls='')=>{
    const n=document.createElement(tag);n.className=cls;n.textContent=text;item.append(n);return n;
  };
  const hero=add('div','','netPortrait');
  const bird=room.counting?room.run.slots[i]:player;
  if(bird.key){
    const img=new Image();img.alt='';img.src='assets/'+imageFor(byKey.get(bird.skin),bird.key,'icons');
    hero.append(img);
  }else{
    const mark=document.createElement('b');mark.textContent='?';hero.append(mark);
  }
  add('em','P'+(i+1)+(mine?' · You':'')+(i===0?' · Host':''));
  add('strong',isRock(bird.key,bird.skin)?'The Null Rock':birdName(bird.key));
  add('small',stageName(player.vote));
  add('span',(room.teams?teamName(player.team)+' · ':'')+(player.ready?'Ready':'Not ready'),'labSub'+(player.ready?' lit':''));
  return item;
}
export function setupOnline(book,lab,api){
  const dialog=$('net'),exit=$('confirmExit');
  let room,wire,code,preset,attempt=0,prepared,timer;
  const visible=()=>{if(!dialog.open){dialog.showModal();dialog.scrollTop=0;}};
  function show(id){
    for(const page of ['netEntry','netWait','netRoom'])$(page).hidden=page!==id;
    dialog.classList.toggle('inRoom',id==='netRoom');
    visible();
  }
  function alert(text){
    label('netAlert',text||'');$('netAlert').hidden=!text;
  }
  function entry(error=''){
    label('netTitle','Play online');label('netKicker','Online · 2–4 players');
    $('closeOnline').setAttribute('aria-label','Close online play');
    alert(error);show('netEntry');
  }
  function cleanup(){
    attempt++;clearInterval(timer);wire?.close();
    wire=null;room=null;prepared=null;
    if(exit.open)exit.close();
    if($('battleLab').open)$('battleLab').close();
    $('netBadge').hidden=true;
    api.home();
  }
  function finish(reason){
    cleanup();
    if(reason)entry(reasons[reason]||reason);
    else dialog.close();
  }
  function view(){
    if(!room?.me)return;
    const {host,me,form,players,rules,teams,counting,ready,index}=room;
    const vault=book.data.vault;
    show('netRoom');
    label('netKicker',(host?'Host':'Guest')+' · P'+(index+1)+' · '+players.length+' / 4 players');
    label('netTitle',counting?(room.left?'Match starts in '+room.left:'Loading fighters…'):'Online lobby');
    $('closeOnline').setAttribute('aria-label',host?'End lobby':'Leave lobby');
    label('roomCode',displayCode(code));
    $('netSlots').replaceChildren(...Array.from({length:4},(_,i)=>card(players[i],i,room)));
    options('netBird',[...birds.filter(b=>vault.birds.includes(b.key)).map(b=>[b.key,b.name]),['','Random']],form.key);
    const looks=skins.filter(s=>s.bird===form.key&&vault.owned.includes(s.key));
    options('netSkin',[['','Original'],...looks.map(s=>[s.key,s.name])],form.skin);
    options('netVote',[['','No vote'],...Object.entries(pools),
      ...stages.filter(s=>vault.stages.includes(s.key)).map(s=>[s.key,s.name])],form.vote);
    $('netTeamLabel').hidden=!teams;$('netTeam').value=form.team;
    for(const id of ['netBird','netVote','netTeam','netRules','netTeams'])$(id).disabled=counting;
    $('netSkin').disabled=counting||!looks.length;
    for(const id of ['netStart','netRules','netTeams'])$(id).hidden=!host;
    label('netTeams',teams?'Free-for-all':'Enable teams');
    label('netFormat',(teams?'Teams':'Free-for-all')+'  /  '+(host?'Your rules':'Host rules'));
    label('netRuleName',rules.name);
    label('netDetails',details(rules)+'  •  '+(rules.friendlyFire?'Friendly fire on':'Friendly fire off')+
      '  •  '+pools[rules.pool]+(rules.wins===1?'  •  Single match':''));
    $('netExclude').hidden=!rules.excluded.length;
    $('netExclude').querySelector('summary').textContent=rules.excluded.length+' excluded from random picks';
    $('netExclude').querySelector('p').textContent=rules.excluded.map(stageName).join(' · ');
    const needsTeam=teams&&new Set(players.map(p=>p.team)).size===1;
    const info=counting?stageName(room.run.stage)+'  ·  '+(room.artReady?'Loaded':'Loading…'):
      players.length<2?'Invite a friend to start':needsTeam?'Each team needs a player':
      ready?(host?'Everyone is ready':'Waiting for the host to start'):players.filter(p=>p.ready).length+' of '+players.length+' ready';
    label('netReadyInfo',info);
    $('netReady').setAttribute('aria-pressed',me.ready);
    label('netReady',counting?'Cancel countdown':me.ready?'Unready':'Ready up');
    $('netStart').disabled=!ready||counting;$('netStart').hidden=!host||counting;
    alert(reasons[room.notice]);
    if(counting){
      if(exit.open)exit.close();
      dialog.scrollTop=0;
    }
  }
  async function connect(host){
    if(room)return;
    code=host?makeCode():parseCode($('joinCode').value);
    if(!code){alert('Enter the ten characters from the host’s code, or paste an invite link.');$('joinCode').focus();return;}
    const token=++attempt;
    preset=book.data.versus.selected;
    const key=selection.pair[0].key;
    const initial={key,skin:look(book.data,key)?.key||'',vote:'',team:0};
    const now=()=>performance.now();
    const io={
      now,view,exit:finish,
      send:(id,msg)=>wire?.send(id,msg),reject:(id,why)=>wire?.reject(id,why),
      home(){
        prepared=null;
        if(exit.open)exit.close();
        if($('guide').open)$('guide').close();
        api.home();
      },
      async load(run,index,round){
        try{
          const art=await api.load(run,index);
          if(token!==attempt||!room.counting||room.round!==round)return;
          prepared=art;room.assets(round,true);
          if(room?.counting)view();
        }catch{if(token===attempt)room.assets(round,false);}
      },
      play(){
        if(exit.open)exit.close();
        dialog.close();api.play(prepared);
        $('netBadge').hidden=false;
        label('netBadge','Online · You are P'+(room.index+1));
      },
      result(){
        if(exit.open)exit.close();
        $('netBadge').hidden=true;
        api.result(room.host,standings(room.run).champion!==null);
      }
    };
    room=new Room({host,selection:initial,vault:book.data.vault,rules:rulesFor(book.data.versus),io});
    alert('');show('netWait');
    $('manualCopy').hidden=true;
    label('netSignal','');label('netTitle',host?'Creating lobby':'Joining lobby');
    label('netWaitText',host?'Opening your lobby…':'Connecting to '+displayCode(code)+'…');
    const active=fn=>(...args)=>{if(token===attempt)fn(...args);};
    timer=setInterval(active(()=>{
      if(room.phase==='connecting'&&now()-began>26000){finish('timeout');return;}
      if(room.counting&&!room.host&&now()-room.startTime>42000){finish('timeout');return;}
      if(room.playing){
        const waiting=room.phase==='finishing'?'Checking result…':now()-room.progress>700?'Waiting for players…':'';
        label('netBadge',waiting||'Online · You are P'+(room.index+1));
      }
      room.pulse();
    }),200);
    const began=now();
    try{
      const link=await connectRoom(host,code,{
        open:active(()=>{if(host)view();else room.join();}),
        data:active((id,msg)=>room.receive(id,msg)),drop:active(id=>room.drop(id)),
        signal:active(up=>label('netSignal',up?'':'Reconnecting to lobby service…')),
        fail:active(finish)
      });
      if(token!==attempt)link.close();else wire=link;
    }catch{if(token===attempt)finish('Could not open WebRTC. Update your browser or check your connection.');}
  }
  async function copy(button,text){
    const old=button.id==='copyInvite'?'Copy invite link':'Copy code';
    try{
      await navigator.clipboard.writeText(text);
      $('manualCopy').hidden=true;button.textContent='Copied!';
      setTimeout(()=>button.textContent=old,1600);
    }catch{
      const input=$('manualCopy');input.hidden=false;input.value=text;input.select();
    }
  }
  function ask(){
    if(!room){dialog.close();return;}
    if(!room.me){finish();return;}
    const host=room.host;
    label('exitQuestion',host?'End lobby?':'Leave lobby?');
    label('exitReason',host?'Everyone will disconnect. A fight in progress will end without a result.':
      'You’ll disconnect. If a fight is in progress, the other players will return to the lobby.');
    label('netLeave',host?'End lobby':'Leave');
    if(!exit.open)exit.showModal();
    $('netStay').focus();
  }
  $('openOnline').onclick=()=>{api.click();entry();};
  $('closeOnline').onclick=ask;
  dialog.addEventListener('cancel',e=>{e.preventDefault();ask();});
  $('netStay').onclick=()=>exit.close();
  $('netLeave').onclick=()=>room?.close();
  $('cancelConnect').onclick=()=>finish('Connection cancelled.');
  $('createLobby').onclick=()=>connect(true);
  $('netJoinCard').onsubmit=e=>{e.preventDefault();connect(false);};
  $('netCopy').onclick=e=>copy(e.currentTarget,displayCode(code));
  $('copyInvite').onclick=e=>{
    const link=new URL(location.href);link.hash='join='+displayCode(code);
    copy(e.currentTarget,link.href);
  };
  const secret=new RockSelector();
  dialog.addEventListener('close',()=>secret.reset());
  dialog.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea')||exit.open)return;
    const enabled=room?.phase==='lobby'&&!room.counting&&!$('netRoom').hidden&&
      canSelectRock(book.data.vault,room.form.key)&&room.form.skin!==rockSkin;
    if(enabled&&/^[nul]$/i.test(e.key))e.preventDefault();
    if(secret.letter(e.key,enabled,()=>{
      room.select({skin:rockSkin});
      if(!room.host)view(); // Show the pending skin while the host confirms the choice.
      api.click();
    }))e.stopPropagation();
  },true);
  $('netBird').onchange=e=>{
    secret.reset();
    const key=e.target.value;
    room.select({key,skin:look(book.data,key)?.key||''});
  };
  $('netSkin').onchange=e=>room.select({skin:e.target.value});
  $('netVote').onchange=e=>room.select({vote:e.target.value});
  $('netTeam').onchange=e=>room.select({team:+e.target.value});
  $('netTeams').onclick=()=>room.configure(room.rules,!room.teams);
  $('netRules').onclick=()=>lab.network(preset,i=>{
    if(!room?.host||room.phase!=='lobby')return;
    preset=i;room.configure(rulesFor(book.data.versus,i),room.teams);
  });
  $('netReady').onclick=()=>room.toggle();
  $('netStart').onclick=()=>room.start();
  if(location.hash.startsWith('#join=')){
    const invite=parseCode(location.hash);
    $('joinCode').value=invite?displayCode(invite):'';
    entry(invite?'':'That invite is incomplete. Ask the host for a new link.');
    if(invite)$('joinLobby').focus();
    history.replaceState(null,'',location.pathname+location.search);
  }
  window.addEventListener('pagehide',()=>room?.close());
  return {
    ask,
    next:read=>room?.next(read),
    afterStep:game=>room?.afterStep(game),
    advance(){
      if(!room?.host||room.phase!=='results')return;
      if(standings(room.run).champion===null)room.start();
      else room.reset();
    },
    lobby(){if(room?.host)room.reset();}
  };
}
