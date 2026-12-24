import {birds} from './catalog.js';
import {skins,awards,art,byKey,look,howToGet,earned,canClaim,unclaimed,packs,available,buy,claim,equip,awardKey} from './rewards.js';
import {content,isBird,owns} from './unlocks.js';
import {cardArt,showCard} from './unlock-ui.js';
import {challengeNames} from './challenges.js';
import {localDay,firstClear} from './daily.js';
import {balanceText} from './developer.js';
const $=id=>document.getElementById(id);
const birdName=key=>birds.find(b=>b.key===key).name;
const tone={Common:'#92d1ff',Uncommon:'#59f2bf',Rare:'#55acff',Epic:'#ca96ff',Legendary:'#ffce44',Unique:'#ff9164',Classic:'#ff8099'};
const fmt=n=>n.toLocaleString();
function node(tag,css,...kids){
  const el=document.createElement(tag);el.className=css;el.append(...kids);return el;
}
const block=(css,...kids)=>node('div',css,...kids);
const heading=text=>node('h2','',text);
const note=text=>node('p','vaultNote',text);
const small=text=>node('span','vaultLabel',text);
const pic=(src,alt='')=>{const el=new Image();el.src='assets/'+src;el.alt=alt;el.draggable=false;return el;};
const coin=()=>pic('vault/coin.png');
function button(css,fn,...kids){
  const b=node('button',css,...kids);b.onclick=fn;return b;
}
function filter(name,options,current,fn){
  const select=node('select','vaultSelect');select.setAttribute('aria-label',name);
  for(const [id,text] of options){
    const opt=node('option','',text);opt.value=id;opt.selected=id===current;select.append(opt);
  }
  select.onchange=()=>fn(select.value);
  return select;
}
const birdOptions=birds.map(b=>[b.key,b.name]);
function portrait(s,large=false){
  const face=block('skinArt',pic(art(s,large?'heroes':'icons'),s.name));
  face.style.setProperty('--tone',tone[s.tier]);return face;
}
function preview(key,large=false){
  const s=byKey.get(key);
  if(s)return portrait(s,large);
  return block(isBird(key)?'skinArt':'skinArt stageArt',pic(cardArt(key,large),content(key).name));
}
function wrapper(p){
  const pack=block('wrapper',small(p.count+(p.count===1?' card':' cards')),
    pic(art(p.feature,'heroes')),node('strong','',p.name),node('b','','PACK'));
  pack.style.setProperty('--tone',p.color);return pack;
}
const warnings={
  unavailable:'Browser storage is unavailable. Purchases and claims are disabled. Progress is temporary.',
  conflict:'A newer save exists in another tab. Reload to use it. The purchase and claim buttons are disabled.',
  invalid:'This save could not be read. The original is untouched. Purchases and claims are disabled.'
};
export function setupVault(book,api){
  const data=book.data,dialog=$('vault'),body=$('vaultBody'),tabs=$('vaultTabs');
  const wallet=()=>data.vault;
  const blocked=()=>book.status!=='saved';
  let page='shop',slot=0,bird='all',owned='all',category='All',focusBird=null,dirty=false,toastTimer,cupHero='eagle';
  const notices=[],knownSkins=new Set(wallet().owned);
  function nextNotice(){
    const toast=$('toast');
    if(!notices.length){toast.hidden=true;toastTimer=null;return;}
    const [src,label,name]=notices.shift();
    toast.replaceChildren(pic(src),block('',small(label),node('strong','',name)));
    toast.hidden=false;
    toastTimer=setTimeout(nextNotice,notices.length?2200:3400);
  }
  function update(newAwards=[],added=[]){
    const balance=balanceText(data);
    $('wallet').textContent=wallet().developer?'∞':balance;
    $('shop').setAttribute('aria-label','Shop, '+balance+' Bird Coins');
    $('funds').textContent=balance;
    const pending=unclaimed(wallet()).length;
    $('pending').hidden=!pending;$('pending').textContent=String(pending);
    $('achievements').setAttribute('aria-label','Achievements'+(pending?', '+pending+' rewards ready':''));
    $('vaultAlert').hidden=!blocked();$('vaultAlert').textContent=warnings[book.status]||'';
    const outfits=wallet().owned.filter(k=>!knownSkins.has(k));
    for(const key of outfits)knownSkins.add(key);
    if(!dialog.open){
      for(const key of added)notices.push([cardArt(key),isBird(key)?'Fighter unlocked':'Stage unlocked',content(key).name]);
      if(!wallet().developer)for(const key of outfits){
        const skin=byKey.get(key);
        notices.push([art(skin),'Skin unlocked',skin.name]);
      }
      for(const a of newAwards)notices.push(['vault/awards/'+a.id+'.png','Achievement unlocked',a.name]);
    }
    if(!toastTimer&&notices.length){
      nextNotice();
      api.sound('win');
    }
  }
  book.listeners.add(update);update();
  function render(...els){
    for(const tab of tabs.children){
      tab.setAttribute('aria-pressed',tab.dataset.page===page);
      tab.hidden=!!focusBird&&tab.dataset.page!=='skins';
    }
    body.replaceChildren(...els);body.scrollTop=0;
    if(dialog.open)body.focus({preventScroll:true});
  }
  body.tabIndex=-1;
  const top=(title,subtitle,...actions)=>block('vaultTop',block('',small(subtitle),heading(title)),block('vaultActions',...actions));
  const back=fn=>button('vBtn',fn,'‹ Back');
  function show(next){
    page=next;update();
    ({shop,skins:wardrobe,awards:achievements,challenges})[page]();
    if(!dialog.open)dialog.showModal();
  }
  function trade(fn,...args){
    const result=book.trade(fn,...args);
    if(!result){show(page);return null;}
    dirty=true;return result;
  }
  function shop(){
    const grid=block('shelves');
    packs.forEach((p,i)=>{
      const count=available(wallet(),p).length;
      const b=button('packSlot',()=>packInfo(i),wrapper(p),
        block('price',coin(),fmt(p.price)),small(count?count+' unowned':'Complete'),
        node('span','vBtn','View pack'));
      b.dataset.pack=i;b.setAttribute('aria-label',p.name+' Pack, '+fmt(p.price)+' Bird Coins');
      grid.append(b);
    });
    render(top('Card packs','Bird Coin Shop',button('vBtn',()=>show('awards'),'Earn coins ›')),grid,
      block('storeFoot',note('Win matches or claim achievements for Bird Coins. Street has skins. Larger packs also include fighters and stages.'),
        button('vBtn',()=>show('skins'),wallet().owned.length+' / '+skins.length+' skins ›')));
  }
  function packInfo(i){
    const p=packs[i],v=wallet(),count=available(v,p).length;
    const price=button('vBtn gold',()=>{
      const rewards=trade(buy,i);
      if(rewards)reveal(p.name+' Pack',rewards,shop);
    },coin(),'Open for '+fmt(p.price));
    price.id='purchase';price.disabled=blocked()||!count||!v.developer&&data.coins<p.price;
    const hint=!count?'Collection complete':v.developer?'Infinite Bird Coins':data.coins<p.price?fmt(p.price-data.coins)+' more Bird Coins needed':
      'Balance after purchase  •  '+fmt(data.coins-p.price);
    const buyPanel=block('buyPanel',wrapper(p),price,note(hint));
    const grid=block('lootGrid');
    for(const o of p.options){
      const key=o.key,s=byKey.get(key),has=owns(v,key),name=(s||content(key)).name;
      const type=s?.tier||(isBird(key)?'Fighter':'Stage');
      const tile=button('loot'+(has?' has':''),()=>s?skinDetail(s,()=>packInfo(i)):showCard(key,has),
        preview(key),node('b','',name),small(type));
      tile.title=name+(has?' • Owned':' • '+type);
      tile.dataset.card=key;grid.append(tile);
    }
    const rules=p.name==='Ascendant'?'The first card gives a new fighter, then a Legendary skin if you own every fighter, then 300 coins if you own both sets. The other two cards draw skins or stages.':
      p.count===1?'Draw one new skin.':'Draw distinct fighters, stages or skins you don’t own.';
    const extra=p.count===1?'':' Empty slots pay '+p.coins.map(([n])=>n).sort((a,b)=>a-b).join(' / ')+' coins.';
    render(top(p.name+' Pack',p.count+(p.count===1?' card':' cards')+'  /  '+count+' unowned',back(shop)),
      block('offer',buyPanel,block('offerPool',note(rules+extra),grid)));
  }
  function reveal(title,rewards,done){
    api.sound('win');
    const cards=[],row=block('prizes');
    for(const r of rewards){
      if(r.coins){
        cards.push(block('prize coinPrize',small('Currency'),coin(),node('h3','','+'+fmt(r.coins)+' Bird Coins')));
        continue;
      }
      if(r.bird||r.stage){
        const key=r.bird||r.stage;
        const card=block('prize',small(r.bird?'Fighter unlocked':'Stage unlocked'),preview(key,true),
          node('h3','',content(key).name),note(key==='main-dock'?'Includes Titan Dock':r.bird?'Also joins Main Adventure':'Available in Versus'));
        card.dataset.reward=key;cards.push(card);continue;
      }
      const s=byKey.get(r.skin);
      const equipNow=button('vBtn gold',()=>{
        if(!trade(equip,0,s.bird,s.key))return;
        equipNow.textContent='Equipped • P1';equipNow.disabled=true;api.sound('click');
      },'Equip for P1');
      const card=block('prize',small(s.tier+'  /  '+birdName(s.bird)),portrait(s,true),node('h3','',s.name),equipNow);
      card.dataset.reward=s.key;cards.push(card);
    }
    // Transactions have already been saved. Paging only moves the original
    // cards, so going back also preserves any Equip buttons just used.
    let index=0;
    const pages=Math.ceil(cards.length/3);
    const prev=button('vBtn',()=>showPage(index-1),'‹ Prev');
    const next=button('vBtn',()=>showPage(index+1),'Next ›');
    const counter=small('');counter.setAttribute('role','status');
    const nav=block('vCenter receiptNav');
    if(pages>1)nav.append(prev,counter,next);
    const finish=button('vBtn gold',done,'Done');nav.append(finish);
    function showPage(n){
      const previousFocus=document.activeElement;
      index=n;prev.disabled=!n;next.disabled=n===pages-1;
      counter.textContent=(n+1)+' / '+pages;
      row.replaceChildren(...cards.slice(n*3,n*3+3));
      if(previousFocus===prev&&prev.disabled||previousFocus===next&&next.disabled)
        (next.disabled?finish:next).focus({preventScroll:true});
      body.scrollTop=0;
    }
    render(top(title,'Added to your collection'),row,nav);
    showPage(0);
  }
  function wardrobe(){
    const player=filter('Equip for',[['0','Player 1'],['1','P2 / CPU']],String(slot),v=>{slot=Number(v);wardrobe();});
    const choose=filter('Bird',[['all','All birds'],...birdOptions],bird,v=>{bird=v;wardrobe();});
    const status=filter('Show skins',[['all','All skins'],['owned','Owned'],['locked','Locked']],owned,v=>{owned=v;wardrobe();});
    const filters=focusBird?[button('vBtn',()=>dialog.close(),'Done')]:[player,choose,status];
    const v=wallet(),grid=block('skinGrid');
    const visible=skins.filter(s=>(bird==='all'||s.bird===bird)&&(owned==='all'||(owned==='owned')===v.owned.includes(s.key)));
    visible.sort((a,b)=>Number(v.owned.includes(b.key))-Number(v.owned.includes(a.key))||a.name.localeCompare(b.name));
    if(bird!=='all'&&owned!=='locked'){
      const worn=!look(data,bird,slot);
      const reset=button('skinSlot original',()=>{if(trade(equip,slot,bird,null))wardrobe();},
        block('skinArt',pic('icons/'+bird+'.png')),node('b','','Original'),small(worn?'Equipped':'Use original'));
      reset.disabled=worn||blocked();reset.setAttribute('aria-pressed',worn);grid.append(reset);
    }
    for(const s of visible){
      const has=v.owned.includes(s.key),worn=look(data,s.bird,slot)===s;
      const b=button('skinSlot'+(has?'':' locked'),()=>skinDetail(s,wardrobe),
        portrait(s),node('b','',s.name),small(worn?'✓ Equipped':has?s.tier:'Locked  /  '+s.tier));
      b.dataset.skin=s.key;b.setAttribute('aria-pressed',worn);
      b.style.setProperty('--tone',tone[s.tier]);grid.append(b);
    }
    if(!grid.children.length)grid.append(note('No skins match these filters.'));
    render(top(bird==='all'?'Skins':birdName(bird),'P'+(slot+1)+'  /  '+v.owned.length+' of 50 owned',...filters),grid);
  }
  function skinDetail(s,goBack){
    const has=wallet().owned.includes(s.key),worn=look(data,s.bird,slot)===s;
    const side=block('skinNotes',small(s.tier+'   /   '+birdName(s.bird)),heading(s.name),
      note(s.description||'Classic reward for '+birdName(s.bird)+'.'),note(howToGet(s)));
    if(!owns(wallet(),s.bird))side.append(button('jumpLink',()=>showCard(s.bird),'How to unlock '+birdName(s.bird)+' ›'));
    if(has){
      const act=button('vBtn gold',()=>{
        if(!trade(equip,slot,s.bird,worn?null:s.key))return;
        api.sound('click');skinDetail(s,goBack);
      },worn?'Use original':'Equip for P'+(slot+1));
      act.id='equip';act.disabled=blocked();
      side.append(block('vaultActions',act,button('vBtn',goBack,'Done')));
      if(worn)side.append(small('✓ Equipped for P'+(slot+1)));
    }else if(!focusBird){
      if(s.key==='ASHEN_SOVEREIGN_PHOENIX')side.append(button('vBtn gold',()=>show('challenges'),'Ashfall Trial ›'));
      else if(awards.some(a=>a.skin===s.key))side.append(button('vBtn',()=>{category='All';show('awards');},'Achievements ›'));
      if(packs.some(p=>p.options.some(o=>o.key===s.key)))side.append(button('vBtn',()=>show('shop'),'Browse packs ›'));
    }
    render(block('vaultActions',back(goBack),small(has?'Owned':'Locked')),block('skinView',portrait(s,true),side));
  }
  function achievements(){
    const v=wallet(),ready=unclaimed(v);
    const select=filter('Achievement category',['All','Ready','Combat','Bird','Maps','Modes','Story'].map(c=>[c,c]),category,v=>{category=v;achievements();});
    const all=button('vBtn gold',()=>{
      const results=trade(claim,'all');
      if(results)reveal('Rewards claimed',results,achievements);
    },'Claim all ('+ready.length+')');
    all.id='claimAll';all.disabled=blocked()||!ready.length;
    const list=block('achList');
    const entries=awards.filter(a=>category==='All'||category===a.category||category==='Ready'&&canClaim(v,a));
    entries.sort((a,b)=>Number(canClaim(v,b))-Number(canClaim(v,a))||Number(earned(v,a))-Number(earned(v,b)));
    for(const a of entries){
      const complete=earned(v,a),pending=canClaim(v,a);
      const card=block('badge'+(pending?' ready':complete?' paid':''),pic('vault/awards/'+a.id+'.png'));
      card.dataset.award=a.id;
      const info=block('badgeInfo',node('h3','',a.name),note(a.text));
      const progress=node('progress','');progress.max=a.goal;progress.value=v.counts[a.id];
      progress.setAttribute('aria-label',a.name);
      if(!complete){
        const divisor=a.id===4?60:a.id===5?10:1;
        const value=Math.floor(v.counts[a.id]/divisor)+' / '+a.goal/divisor+(a.id===4?' s':a.id===5?' HP':'');
        info.append(block('meter',progress,node('b','',value)));
      }
      if(!complete&&a.id===29)info.append(button('jumpLink',()=>show('challenges'),'Enter tournament ›'));
      if(!complete&&a.id===35)info.append(button('jumpLink',openDaily,'Daily Challenge ›'));
      const key=awardKey(a),s=byKey.get(key);
      const prize=key&&!owns(v,key)?block('prizeText',pic(s?art(s):cardArt(key)),(s||content(key)).name):
        block('prizeText',coin(),fmt(a.coins));
      const state=block('badgeStatus');
      if(pending){
        const take=button('vBtn gold',()=>{
          const result=trade(claim,a.id);
          if(result)reveal(a.name,result,achievements);
        },'Claim');
        take.disabled=blocked();state.append(prize,take);
      }else if(complete)state.append(small('✓ Claimed'));
      else state.append(prize);
      card.append(info,state);list.append(card);
    }
    if(!entries.length)list.append(note('All earned rewards have been claimed.'));
    render(top('Achievements',awards.filter(a=>earned(v,a)).length+' / '+awards.length+' earned',select,all),list);
  }
  function openDaily(){
    dialog.close();api.change('daily');
  }
  function challenges(){
    const grid=block('challengeGrid');
    const day=localDay(),record=data.daily.days[day],r=data.daily.run;
    const goDaily=button('vBtn gold',openDaily,r?.day===day?'Continue':'View route');
    goDaily.dataset.challenge='daily';
    grid.append(block('challengeTile dailyTile',pic('vault/awards/35.png'),
      block('challengeText',small(record?.bonusBird?'Bonus claimed by '+birdName(record.bonusBird):'First clear  +'+firstClear+' Bird Coins'),
        node('h3','','Daily Challenge'),note('Five fights and three lives. Each bird gets a new route at local midnight.')),
      goDaily));
    for(const mode of ['trial','cup']){
      const r=wallet().runs[mode],trial=mode==='trial';
      const hero=r?.hero||(trial?'phoenix':cupHero);
      const banner=trial?portrait(byKey.get('ASHEN_SOVEREIGN_PHOENIX'),true):block('skinArt',pic('vault/awards/29.png'));
      const panel=block('challengeTile',banner,block('challengeText',
        small(r?'Round '+(r.index+1)+' / 3 • '+(trial?'Lives '+(3-r.deaths)+'/3':birdName(hero)):trial?wallet().trials+' clears':wallet().cups+' titles'),
        node('h3','',challengeNames[mode]),
        note(trial?'Win three rites with Phoenix in three lives. '+(wallet().trials?'Each repeat clear earns 160 bonus Bird Coins.':'Your first clear unlocks Ashen Sovereign Phoenix and 650 bonus Bird Coins.'):
          'Choose a bird and win three rounds of an eight-bird knockout bracket to earn Bracket Boss.')));
      const actions=block('vaultActions');
      const locked=trial&&!r&&!owns(wallet(),'phoenix');
      if(!r&&!trial)actions.append(filter('Tournament fighter',birdOptions.filter(([k])=>owns(wallet(),k)),cupHero,key=>{cupHero=key;challenges();}));
      const launch=()=>{
        if(locked){showCard('phoenix');return;}
        if(!r)book.challenge(mode,hero);
        dialog.close();api.change(mode);
      };
      const go=button('vBtn gold',launch,locked?'Unlock Phoenix ›':r?'Continue':'Enter');go.dataset.challenge=mode;
      actions.append(go);panel.lastChild.append(actions);grid.append(panel);
    }
    render(top('Challenges','Special rewards'),grid);
  }
  function open(pageName){
    focusBird=null;bird='all';owned='all';slot=0;category='All';
    api.sound('click');show(pageName);
  }
  for(const tab of tabs.children)tab.onclick=()=>{api.sound('click');show(tab.dataset.page);};
  $('exitVault').onclick=()=>dialog.close();
  $('shop').onclick=()=>open('shop');
  $('achievements').onclick=()=>open('awards');
  dialog.addEventListener('close',()=>{
    if(dirty)api.refresh();
    if(focusBird)focusBird();
    focusBird=null;dirty=false;body.replaceChildren();
  });
  return {show:open,wardrobe(key,player,refresh){
    focusBird=refresh;bird=key;slot=player;owned='all';show('skins');
  }};
}
