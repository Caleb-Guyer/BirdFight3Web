import {$,element as el,image,button} from './workshop.js';
import {navigate} from './menu-input.js';
import {showCard} from './unlock-ui.js';
import {content,requirements} from './unlocks.js';
import {unclaimed,earned,awards,skins} from './rewards.js';
import {balanceText} from './developer.js';
import {fighterProgress} from './fighter-records.js';
import {roster,drillFor,featherpedia,storyArchive,endingArchive} from './featherpedia.js';
import {tips,tracks} from './vault-data.js';
import {pages} from './progress.js';
import {soundtrack} from './soundtrack.js';
import {glyph,companionArt} from './vault-art.js';

const titles={fighters:'Fighter Records',awards:'Challenges',book:'Featherpedia',endings:'Classic Endings',
  movies:'Movies',recent:'Match Records',savedReplays:'Replays',sounds:'Sounds',tips:'Tips',shop:'Bird Coin Shop'};
const showcase={
  fighters:['#53baff','eagle','main-skycliffs','See lifetime stats, Classic badges and Academy drills for every fighter.'],
  awards:['#ffcf43','phoenix','main-ashfall-cathedral','Check achievement goals and claim your rewards.'],
  book:['#b499ff','mockingbird','main-resonance-hall','Explore the birds, their companions, skins, maps and pickups.'],
  endings:['#ff84a6','falcon','variant-peregrine-run','Revisit each fighter’s earned Classic ending.'],
  movies:['#52efd1','pigeon','main-beacon-crown','Return to the scenes you’ve seen in The Still Sky.'],
  recent:['#5cadef','turkey','variant-harvest-tribunal','Review your most recent results and scoreboards.'],
  savedReplays:['#c499ff','penguin','main-frostbite-fjord','Watch saved fights and edit clips in Replay Studio.'],
  sounds:['#ff9955','razorbill','main-glasswind-causeway','Listen to music from the arenas, story and boss battles.'],
  tips:['#64e6e7','hummingbird','main-vibrant-jungle','Read field notes on movement, recovery and progression.'],
  shop:['#ff8ec6','pelican','main-dock','Open card packs, browse skins and equip your favorites.']
};
function box(cls,...kids){
  const node=el('div',cls);node.append(...kids);return node;
}
function scrollPanel(cls){
  const node=box(cls);node.tabIndex=0;node.dataset.scrollPanel='';return node;
}
function options(label,rows,choose){
  const select=el('select');select.setAttribute('aria-label',label);
  for(const [key,name] of rows)select.add(new Option(name,key));
  select.onchange=()=>choose(select.value);return select;
}
function textSection(title,copy){
  return box('pediaText',el('h4','',title),el('p','',copy));
}
const focus=node=>node?.focus({preventScroll:true});
const stat=(label,value)=>box('recordStat',el('b','',value),el('small','',label));
const format=n=>n.toLocaleString();

export function setupLibrary(book,api){
  const dialog=$('vaultHub'),body=$('libraryBody'),data=book.data,back=$('vaultBack');
  let page='',dispose=new AbortController(),backAction,turn;
  function screen(id,count){
    dispose.abort();dispose=new AbortController();
    page=id;turn=null;backAction=id?()=>hub(id):null;
    back.hidden=!id;
    $('vaultTitle').textContent=titles[id]||'Vault';
    $('vaultCount').textContent=count;
    body.className=id?'show-'+id:'show-hub';body.replaceChildren();body.scrollTop=0;
    api.track(null);
  }
  function close(){dispose.abort();dialog.close();body.replaceChildren();api.track(undefined);}
  function previous(){
    api.sound('click');
    if(backAction)backAction();else close();
  }
  function open(){
    dialog.showModal();api.sound('click');hub();
  }
  $('openVault').onclick=open;
  back.onclick=previous;$('closeVault').onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();previous();});
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select,input'))return;
    const dir={ArrowRight:'right',ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down'}[e.key];
    if(!dir)return;
    e.preventDefault();
    if(turn&&(dir==='left'||dir==='right'))turn(dir==='left'?-1:1);
    else navigate(dialog,dir);
  });

  function visit(id){
    api.sound('click');
    if(['recent','savedReplays','awards','shop'].includes(id)){
      const history=id==='recent'||id==='savedReplays',mode=api.mode();
      close();
      if(history)api.history.show(id);else api.shop.show(id);
      $(history?'records':'vault').addEventListener('close',()=>{
        if(mode===api.mode()&&!document.querySelector('dialog[open]')&&!$('home').hidden){
          dialog.showModal();hub(id);
        }
      },{once:true});
      return;
    }
    if(id==='fighters')records();
    if(id==='book')guide();
    if(id==='tips')notes();
    if(id==='sounds'){
      screen(id,tracks.length+' music tracks');soundtrack(body,api,dispose.signal);
    }
    if(id==='movies'||id==='endings')archive(id);
    focus(body.querySelector('button:enabled,[data-scroll-panel]'));
  }
  function hub(selected='fighters'){
    const v=data.vault,ready=unclaimed(v).length;
    const completed=awards.filter(a=>earned(v,a)).length;
    const counts={
      fighters:v.birds.length+' fighters • '+v.owned.length+' skins',
      awards:ready?ready+' rewards ready':completed+' completed',
      book:v.birds.length+' birds • '+v.stages.length+' maps',
      endings:endingArchive(data).filter(a=>a.unlocked).length+' badges earned',
      movies:storyArchive(data).filter(a=>a.unlocked).length+' scenes seen',
      recent:'Recent matches',savedReplays:'Saved matches',sounds:tracks.length+' music tracks',
      tips:tips.length+' field notes',shop:balanceText(data)+' coins'
    };
    screen('','Collection & records');
    const banner=box('vaultBanner'),menu=box('vaultLinks');
    const mural=box('vaultMural'),hero=image('eagle-hero.png'),headline=el('h3'),caption=el('p');
    banner.append(mural,hero,box('bannerText',headline,caption));
    let current='';
    function highlight(key){
      if(current===key)return;
      current=key;
      const [color,bird,stage,text]=showcase[key];
      banner.style.setProperty('--tone',color);
      mural.style.backgroundImage='url("assets/stages/'+stage+'.jpg")';
      hero.src='assets/'+bird+'-hero.png';headline.textContent=titles[key];caption.textContent=text;
    }
    for(const [key,title] of Object.entries(titles)){
      const link=el('button','vaultLink');link.dataset.vault=key;
      link.style.setProperty('--tone',showcase[key][0]);
      link.append(glyph(key),box('',el('strong','',title),el('small','',counts[key])));
      link.onclick=()=>visit(key);link.onfocus=link.onpointerenter=()=>highlight(key);menu.append(link);
    }
    body.append(banner,menu);highlight(selected);
    const active=menu.querySelector('[data-vault="'+selected+'"]');
    focus(active);active.scrollIntoView({block:'nearest'});
    api.history.counts().then(({history,replays})=>{
      if(!menu.isConnected)return;
      menu.querySelector('[data-vault=recent] small').textContent=history+' recent matches';
      menu.querySelector('[data-vault=savedReplays] small').textContent=replays+' saved';
    }).catch(()=>{});
  }

  function records(){
    screen('fighters',data.vault.birds.length+' / '+roster.length+' fighters');
    const entries=roster.map(b=>({...fighterProgress(data,skins,drillFor(b.key),api.badges,b),bird:b}));
    const grid=box('fighterCards');
    function render(order){
      grid.replaceChildren();
      const rows=entries.slice();
      if(order!=='roster')rows.sort((a,b)=>order==='rate'?
        b.wins/(b.appearances||1)-a.wins/(a.appearances||1)||b.appearances-a.appearances:b[order]-a[order]);
      for(const row of rows){
        const b=row.bird,card=el('button','fighterRecord');
        card.dataset.fighter=b.key;
        const hint=row.unlocked?'Open Classic ›':requirements(b.key)[0];
        card.title=row.unlocked?'Open '+b.name+' in Classic':requirements(b.key).join(' ');
        const tags=box('recordTags',el('span',row.classic?'clear':'',row.classic?'★ Classic':'☆ Classic'),
          el('span',row.drill?'drilled':'',row.drill?'✓ Academy':'– Academy'),
          el('span','',row.skins+'/'+row.total+' skins'));
        const head=box('recordHead',row.unlocked?image('icons/'+b.key+'.png'):glyph('lock'),
          box('',el('strong','',b.name),el('small','',hint)));
        card.classList.toggle('locked',!row.unlocked);
        card.classList.toggle('cleared',row.classic);
        card.append(head,tags,box('recordStats',stat('Wins',format(row.wins)+' / '+format(row.appearances)),stat('Rate',row.rate),
          stat('KOs',format(row.kos)),stat('Damage',format(row.damage)),stat('Arena time',row.time)));
        card.onclick=()=>{
          if(!row.unlocked){showCard(b.key);return;}
          close();api.classic(b.key);
        };
        grid.append(card);
      }
      grid.scrollTop=0;
    }
    const sort=options('Sort Fighter Records',[['roster','Roster order'],['appearances','Most appearances'],['wins','Most wins'],
      ['rate','Win rate'],['damage','Damage dealt'],['kos','Knockouts'],['frames','Arena time']],render);
    body.append(box('vaultToolbar',el('p','','Lifetime results for this profile, including CPU fighters. Select a fighter to open Classic.'),sort),grid);
    render('roster');
  }

  function notes(){
    screen('tips',tips.length+' field notes');
    const grid=scrollPanel('noteGrid');
    const names=['Recovery','Training','Adventure','Boss Rush','Classic','Blocking','Bird Coins','Featherpedia','Network play','Tournament'];
    for(const [i,tip] of tips.entries()){
      const bird=['eagle','penguin','pigeon','vulture','falcon','shoebill','pelican','mockingbird','turkey','hummingbird'][i];
      grid.append(box('fieldNote',image('icons/'+bird+'.png'),box('',el('h3','',String(i+1).padStart(2,'0')+'   /   '+names[i]),el('p','',tip))));
    }
    body.append(grid);focus(grid);
  }

  function guide(){
    screen('book','');
    const categories=featherpedia(data,api.badges);
    const strip=box('pediaTabs'),grid=box('pediaGrid'),detail=scrollPanel('pediaDetail');
    const search=el('input');search.type='search';search.placeholder='Search entries';search.setAttribute('aria-label','Search Featherpedia');
    let category,selected;
    for(const [key,title] of Object.entries({items:'Items',powerups:'Powerups',birds:'Birds',skins:'Skins',maps:'Maps'})){
      const tab=el('button','',title);tab.dataset.category=key;
      tab.onclick=()=>{search.value='';category=key;render();};
      strip.append(tab);
    }
    const choose=box('pediaList',search,grid);
    body.append(strip,box('pediaSpread',choose,detail));
    search.oninput=render;
    function render(){
      for(const tab of strip.children)tab.setAttribute('aria-pressed',String(tab.dataset.category===category));
      const all=categories[category],q=search.value.trim().toLowerCase();
      $('vaultCount').textContent=all.filter(e=>e.unlocked).length+' / '+all.length+' unlocked';
      grid.replaceChildren();detail.replaceChildren();grid.scrollTop=0;
      for(const e of all){
        if(q&&![e.name,...e.meta,...(e.variants||[]).map(a=>a.name),...(e.companions||[]).map(a=>a.name)].some(s=>s&&s.toLowerCase().includes(q)))continue;
        const tile=el('button','pediaTile');tile.dataset.entry=e.key;
        tile.append(!e.unlocked?glyph('lock'):e.icon?image(e.icon):glyph(e.key),el('span','',e.name));
        tile.classList.toggle('locked',!e.unlocked);
        tile.onclick=()=>select(e,tile,true);grid.append(tile);
        if(grid.children.length===1)select(e,tile,false);
      }
      if(!grid.children.length)grid.append(el('p','','No matching entries.'));
    }
    function select(e,tile,manual){
      selected?.setAttribute('aria-pressed','false');selected=tile;tile.setAttribute('aria-pressed','true');
      detail.replaceChildren();detail.scrollTop=0;
      backAction=()=>hub('book');
      const meta=box('pediaMeta',el('span',e.unlocked?'drilled':'',e.unlocked?'Unlocked':'Locked'));
      for(const tag of e.meta.filter(Boolean))meta.append(el('span','',tag));
      detail.append(el('h3','',e.name),meta);
      if(e.unlocked){
        const picture=box('pediaArt',e.picture?image(e.picture):glyph(e.key));
        if(e.background)picture.style.backgroundImage='linear-gradient(#06153744,#06153788),url("assets/thumbs/'+e.background+'.png")';
        if(category==='maps')picture.classList.add('arenaArt');
        detail.append(picture);
        if(e.inventory)detail.append(textSection('Owned',e.inventory));
        if(e.stats)detail.append(box('recordStats',...e.stats.map(s=>stat(...s))),textSection('Special',e.special));
        detail.append(textSection(category==='birds'||category==='skins'?'Profile':'Overview',e.description));
        if(e.academy)detail.append(textSection('Training Academy',e.academy));
      }
      detail.append(textSection('Unlock route',e.route));
      if(e.variants?.length){
        detail.append(el('h4','','Stage variants'));
        for(const v of e.variants){
          const row=box('mapLine',v.unlocked?image(v.icon):glyph('lock'),
            box('',el('strong','',v.name),el('small','',(v.unlocked?'Unlocked':'Locked')+' • '+v.route)));
          detail.append(row);
        }
      }
      if(e.unlocked&&e.companions?.length){
        const more=box('companionList');
        for(const c of e.companions){
          const entry=el('button');entry.append(companionArt(c),el('span','',c.name));
          entry.onclick=()=>{
            const restore=()=>{select(e,tile,true);focus(tile);};
            backAction=restore;
            detail.replaceChildren(button('‹ '+e.name,restore),el('h3','',c.name),
              box('pediaMeta',el('span','',c.role),el('span','',c.source)),box('pediaArt',companionArt(c)),
              textSection('Combat data',c.stats),textSection('Notes',c.description));
            detail.scrollTop=0;focus(detail.firstChild);
          };
          more.append(entry);
        }
        detail.append(el('h4','','Field notes'),more);
      }
      if(manual&&getComputedStyle(choose.parentNode).flexDirection==='column')detail.scrollIntoView({block:'nearest'});
    }
    category='items';render();
  }

  function archive(id,initial){
    const story=id==='movies',entries=story?storyArchive(data):endingArchive(data);
    const unlocked=entries.filter(e=>e.unlocked);
    screen(id,unlocked.length+' / '+entries.length+(story?' scenes':' endings'));
    const grid=unlocked.length?box('archiveGrid'):scrollPanel('archiveGrid');
    const help=story?'The Still Sky • Finish or skip a scene in Story Mode to revisit it here.':'Clear a fighter’s Classic route to watch their ending.';
    body.append(el('p','archiveHelp',help),grid);
    for(const [i,e] of entries.entries()){
      const tile=el('button','archiveTile');
      tile.dataset.scene=e.id;tile.disabled=!e.unlocked;
      const title=story?(e.part==='pre'?'Before ':e.part==='post'?'After ':'')+e.name:e.name;
      let portrait=glyph('lock');
      if(e.unlocked)portrait=image('story/'+pages({mode:story?'story':'classic',...e,hero:e.choices[0]})[0].art+'.jpg');
      tile.append(portrait,box('',el('small','',story?'Scene '+String(i+1).padStart(2,'0'):e.unlocked?e.title:'Classic ending'),el('strong','',title)));
      tile.onclick=()=>watch(e);grid.append(tile);
    }
    if(initial){
      const tile=grid.querySelector('[data-scene="'+initial+'"]');focus(tile);tile.scrollIntoView({block:'nearest'});
    }
    function watch(e){
      const run={mode:story?'story':'classic',index:e.index,part:e.part,hero:e.choices[0]};
      let line=0,list=pages(run);
      const lead=options('Scene fighter',e.choices.map(k=>[k,content(k).name]),key=>{
        run.hero=key;line=0;list=pages(run);paint();
      });
      lead.hidden=!['pre','post'].includes(e.part)||e.choices.length<2;
      const art=el('img'),copy=el('p'),headline=el('h3');
      art.alt='';
      const prev=button('‹ Back',()=>turn(-1)),next=button('Next ›',()=>turn(1),true);
      const pane=box('vaultMovie',art,box('movieText',lead,headline,copy,box('movieActions',prev,next)));
      body.replaceChildren(pane);
      backAction=()=>archive(id,e.id);
      turn=dir=>{
        if(line+dir>=list.length){backAction();return;}
        line=Math.max(0,line+dir);paint();
      };
      function paint(){
        const p=list[line];
        art.src='assets/story/'+p.art+'.jpg';headline.textContent=p.title;copy.textContent=p.text;
        prev.disabled=line===0;next.textContent=line===list.length-1?'Finish':'Next ›';
        $('vaultCount').textContent=(line+1)+' / '+list.length;
        api.track(p.song||null);copy.scrollTop=0;
      }
      paint();focus(next);
    }
  }
}
