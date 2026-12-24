import {balanceText} from './developer.js';
import {navigate} from './menu-input.js';
import {tips} from './vault-data.js';

// The 1020 × 340 feather mark and number plate from the desktop title canvas.
const title=campaign=>`
  <button id="pressStart" aria-label="${campaign?'Enter The Still Sky campaign':'Bird Fight 3 — Press any button'}">
    <svg class="titleBackdrop" viewBox="0 0 1600 950" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#eeece6" d="M0 0H470L260 690 0 820Z"/>
      <path fill="#e7e4dd" d="M1600 0H1160L1375 670 1600 810Z"/>
      <path fill="#18191c" d="M0 10H1600V18H0Z"/>
    </svg>
    ${campaign?'<span class="campaignMark">The Still Sky<small>Adventure</small></span>':
      '<span class="titleVersion">BIRD FIGHT 3 / VER. 0.38.0</span>'}
    <svg class="titleMark" viewBox="0 0 1020 340" aria-hidden="true">
      <path fill="#111216" d="M8 170L148 86 185 117 66 185ZM20 243L150 194 180 225 77 261Z"/>
      <path fill="#d92332" d="M0 209L151 143 187 176 50 227ZM888 126H1010L992 280H870Z"/>
      <text x="190" y="239" textLength="652" lengthAdjust="spacingAndGlyphs" fill="#0a0b0d">BIRD FIGHT</text>
      <text x="940" y="239" text-anchor="middle" fill="white" font-size="104">3</text>
      <path fill="#111216" d="M190 308H1010V319H190Z"/><path fill="#d92332" d="M190 308H395V319H190Z"/>
    </svg>
    <span class="startRibbon"><b>PRESS ANY BUTTON</b></span>
    ${campaign?'':'<span class="titleFoot"><span id="titleProfile"></span><span>© 2026 CALEB GUYER &nbsp; • &nbsp; BIRD FIGHT 3</span></span>'}
  </button>`;

const lessons=['Movement','Normal attacks','Knockouts','Recovery','Defense + grabs','Specials','Ultimates','Practice match'];
const invitation=`
  <div class="welcome">
    <div class="welcomeTop">
      <strong>WELCOME TO BIRD FIGHT 3</strong>
      <h2>Learn to take the stage</h2>
      <p>Eight short, playable lessons teach the same movement, combat, recovery, and Ultimate rules used in every mode.</p>
    </div>
    <ol>${lessons.map((name,i)=>`<li><b>${i+1}</b>${name}</li>`).join('')}</ol>
    <div class="welcomeFoot">
      <button data-route="later">Not now</button>
      <small id="inviteHelp"></small>
      <button data-route="academy">Start Academy</button>
    </div>
  </div>`;

// HubPresentationModel destinations, in desktop dashboard order.
const destinations={
  fight:['Fight','Versus battles','Local battles and custom rules.','main-battlefield','pigeon eagle roadrunner'],
  story:['Story','The Still Sky','Continue the main story campaign.','main-beacon-crown','pigeon raven','Story — The Still Sky'],
  games:['Games & More','Extras & challenges','Arcade routes and focused challenges.','variant-void-crown','phoenix hummingbird shoebill'],
  vault:['Vault','Collection & records','Explore your collection and battle history.','main-battlefield','penguin raven turkey','The Vault'],
  network:['Network Play','Network matches','Host or join local and Internet matches.','main-city','pigeon eagle falcon'],
  shop:['Shop','','Spend Bird Coins on unlocks and cosmetics.','main-city','hummingbird'],
  settings:['Settings','','Tune how the game looks and controls.','main-battlefield',''],
  profiles:['Profiles','','Switch or manage save profiles.','main-beacon-crown','pigeon eagle hummingbird'],
  exit:['Exit','','Return to the title screen.','main-battlefield','kiwi']
};
const icons={
  fight:'<path d="M9 8l21 5 50 54-13 13-54-50zM91 8L70 13 20 67l13 13 54-50z"/><path d="M8 56l36 36m12 0 36-36M9 91l18-18m46 0 18 18"/>',
  story:'<circle cx="50" cy="50" r="42" fill="none"/><path d="M74 19L59 58 26 81 41 42Z"/><circle cx="50" cy="50" r="5" fill="none"/>',
  games:'<path fill="none" d="M30 18H9Q9 55 39 55M70 18H91Q91 55 61 55M50 59V85M30 89H70"/><path d="M26 10H74Q74 62 50 62T26 10Z"/>',
  vault:'<rect x="12" y="8" width="76" height="84" rx="9" fill="none"/><path d="M15 53H85M30 67H68V76H30Z"/><circle cx="36" cy="32" r="10"/><path d="M58 40Q56 22 75 20Q74 36 58 40Z"/>',
  network:'<path fill="none" d="M50 14L12 76H88ZM50 14V56L12 76M50 56L88 76"/><circle cx="50" cy="14" r="9"/><circle cx="12" cy="76" r="9"/><circle cx="88" cy="76" r="9"/>',
  shop:'<path d="M16 44H84V90H16ZM10 34L23 8H77L90 34Z"/>',
  settings:'<use href="#gear" stroke-width="2" width="100" height="100" fill="none"/>',
  profiles:'<circle cx="50" cy="28" r="19"/><path d="M12 88Q12 56 50 56T88 88Z"/>',
  exit:'<path d="M45 14H15V86H45M42 50H92L69 27M92 50L69 73" fill="none"/>'
};
const emblem=key=>`<svg viewBox="0 0 100 100" aria-hidden="true">${icons[key]}</svg>`;
const menus={
  fight:[
    ['battle','Bird Battle','Set the rules for a local battle.','eagle'],
    ['squad','Flock Strike','Squad Strike with ordered three- or five-bird flocks.','goose'],
    ['bracket','Roost Bracket','Build and play a local elimination bracket.','rooster'],
    ['rules','Wild Rules','Create unusual battles with stamina and mutators.','bat'],
    ['versus','Quick Versus','Jump straight to a two-bird match.','penguin']
  ],
  games:[
    ['classic','Classic Mode','Eight-round character routes and rewards.','eagle'],
    ['challenges','Ashfall Trial','A three-rite Phoenix challenge.','phoenix'],
    ['rush','Boss Rush','Fight the boss roster back to back.','vulture'],
    ['legacy','Legacy Stories','Replay the original adventures and episodes.','pigeon'],
    ['training','Training','Practice movement and combat.','kiwi'],
    ['flock','Flock Run','Build a perk loadout across eight encounters.','roadrunner'],
    ['daily','Daily Challenge','Take on today’s five rounds.','falcon'],
    ['academy','Academy','Learn the fundamentals in eight lessons.','hummingbird']
  ],
  legacy:[
    ['adventure','Adventure','Play the original adventure.','pigeon'],
    ['episodes','Bird Episodes','Follow individual fighters.','raven']
  ]
};
const entries=Object.entries(destinations);
function hub(){
  const card=([key,[name,caption]])=>`<button data-route="${key}">${emblem(key)}
    <span>${caption?`<small>${caption}</small>`:''}${name}</span></button>`;
  return `<div class="roostTip"><b>Roost tip</b><span>${tips[Math.floor(Math.random()*tips.length)]}</span></div>
    <div class="hubArea">
      <div class="hubGrid">${entries.slice(0,5).map(card).join('')}</div>
      <div class="hubDisc" aria-hidden="true"><div id="hubPreview"></div></div>
      <button id="hubToggle" data-route="drawer" aria-label="Utility menu" aria-controls="hubDrawer" aria-expanded="false">‹</button>
      <div id="hubDrawer" inert>${entries.slice(5).map(card).join('')}</div>
    </div>
    <div class="hubInfo" aria-live="polite"><strong></strong><span></span></div>`;
}
function submenu(page){
  const label=page==='legacy'?'Legacy Stories':destinations[page][0];
  return `<div class="hubSub">
    <div><h2>${label}</h2><button data-route="back">‹ Back</button></div>
    <div class="hubModes">${menus[page].map(([route,name,help,bird])=>
      `<button data-route="${route}"><img src="assets/icons/${bird}.png" alt=""><span><strong>${name}</strong>${help}</span></button>`).join('')}</div>
  </div>`;
}
const exitPrompt=`<div class="returnTitle"><h2>Return to the title screen?</h2>
  <button data-route="back">Cancel</button><button data-route="title">Exit</button></div>`;

export function setupFront(book,storage,api){
  const root=document.getElementById('front'),home=document.getElementById('home');
  const find=selector=>root.querySelector(selector);
  const focus=id=>find('[data-route="'+id+'"]')?.focus({preventScroll:true});
  let page,preview,expanded=false;
  const titleCard=()=>page==='title'||page==='story';
  function highlight(to){
    if(page!=='hub'||!destinations[to]||preview===to)return;
    preview=to;
    const [name,caption,help,stage,birds,heading=name]=destinations[to];
    const view=find('#hubPreview');
    view.dataset.mode=to;
    view.style.backgroundImage='url(assets/thumbs/'+stage+'.png)';
    view.innerHTML=`<div>${birds?birds.split(' ').map(b=>`<img src="assets/icons/${b}.png" alt="">`).join(''):emblem(to)}</div>
      <span></span><strong>${to==='story'?caption:heading}</strong>`;
    view.querySelector('span').textContent=storage.active.name;
    find('.hubInfo strong').textContent=heading;
    find('.hubInfo span').textContent=help;
    for(const b of root.querySelectorAll('[data-route]'))b.classList.toggle('highlight',b.dataset.route===to);
  }
  function hints(){
    if(page==='invite')find('#inviteHelp').textContent=api.device()==='pad'?'Confirm  /  Back to skip':
      api.device()==='touch'?'Also in Games & More':'Enter to select  /  Esc to skip';
  }
  function show(next='hub',target){
    page=next;preview=null;expanded=false;
    root.dataset.page=page;root.hidden=false;home.hidden=true;
    root.innerHTML=titleCard()?title(page==='story'):page==='invite'?invitation:page==='hub'?hub():page==='exit'?exitPrompt:submenu(page);
    if(page==='title'){
      const name=storage.active.name.toUpperCase();
      find('#titleProfile').textContent=(name.startsWith('PROFILE ')?name:'PROFILE  '+name)+'   •   '+balanceText(book.data)+' BIRD COINS';
    }
    if(titleCard())find('#pressStart').focus({preventScroll:true});
    else{
      hints();
      const first=target||({invite:'academy',hub:'fight',exit:'back'})[page]||menus[page][0][0];
      highlight(first);focus(first);
    }
    api.audio();
  }
  function drawer(open){
    expanded=open;
    const toggle=find('#hubToggle');
    toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'›':'‹';
    find('#hubDrawer').inert=!open;
    find('.hubArea').classList.toggle('expanded',open);
    focus(open?'shop':'network');
  }
  function back(){
    if(page==='invite')choose('later');
    else if(page==='hub'&&expanded)drawer(false);
    else if(page==='hub')show('title');
    else if(page==='legacy')show('games','legacy');
    else if(page!=='title')show('hub',page==='exit'?'fight':page);
  }
  function choose(to){
    api.sound();
    if(page==='story'){api.open('story');return;}
    if(page==='title'){show(book.data.guidedTutorialPromptResolved?'hub':'invite');return;}
    if(page==='invite'){
      book.resolveAcademyPrompt();
      if(book.status!=='saved')api.warn('Your Academy choice is only saved in this tab.');
      show();
      if(to==='academy')api.open(to);
      return;
    }
    if(to==='back')back();
    else if(to==='drawer')drawer(!expanded);
    else if(menus[to]||to==='exit'||to==='title'||to==='story')show(to);
    else api.open(to);
  }
  function action(key){
    if(key==='back'&&page!=='title'){back();return;}
    if(titleCard()){choose();return;}
    if(key==='pause')key='ok';
    if(page==='hub'){
      if(expanded&&key==='left'){drawer(false);return;}
      if(!expanded&&key==='right'&&['games','vault','network'].includes(preview)){drawer(true);return;}
      if(expanded&&key==='right')return;
    }
    navigate(expanded?find('#hubDrawer'):root,key);
  }
  root.onclick=e=>{
    const button=e.target.closest('button');
    if(button)choose(button.dataset.route);
  };
  root.addEventListener('focusin',e=>highlight(e.target.dataset.route));
  root.onpointerover=e=>{
    const button=e.target.closest('[data-route]');
    if(page==='hub'&&button&&e.pointerType==='mouse'&&destinations[button.dataset.route]){
      button.focus({preventScroll:true});
    }
  };
  return {
    show,hints,action,
    get visible(){return !root.hidden;},
    get title(){return titleCard();},
    hide(){root.hidden=true;home.hidden=false;},
    key(e){
      const code=e.code;
      if(titleCard()){
        if(code==='Escape'){e.preventDefault();if(!e.repeat)back();return;}
        if(!['ShiftLeft','ShiftRight','F11','CapsLock','Tab','AltLeft','AltRight','MetaLeft','MetaRight','ControlLeft','ControlRight'].includes(code)){
          e.preventDefault();if(!e.repeat)choose();
        }
        return;
      }
      const key=({ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',
        KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Escape:'back',Enter:'ok',Space:'ok'})[code];
      if(key){e.preventDefault();if(!e.repeat||key.length>2&&key!=='back')action(key);}
    }
  };
}
