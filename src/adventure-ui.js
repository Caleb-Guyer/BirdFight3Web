import {lockCard} from './unlock-ui.js';
import {journeys,routeModes,choices,complete} from './adventure.js';
import {encounter,levels} from './progress.js';
import {fightPlan} from './solo-match.js';
import {byKey,imageFor,awards} from './rewards.js';

const episodeAwards={pigeon:25,bat:26,pelican:27};
const strip=text=>text.replace(/^(Chapter|Battle) \d+: /,'');
const speakerSkins={
  'Old Sparrow':'OLD_SPARROW','Volt Titmouse':'CIRCUIT_TITMOUSE',
  'Echo Pigeon':'BEACON_PIGEON','Beacon Echo':'BEACON_PIGEON',
  'Null Roc':'TIDE_VULTURE','The Null Rock':'NULL_ROCK_VULTURE'
};

export function adventureScreens(api,book,ui,solo){
  const {getBird,getStage,image,picture,icon,el,block,note,label,heading,btn,buttons,roster}=ui;
  const {data}=book;
  function stageArt(key){
    return image(key==='main-battlefield'?'thumbs/'+key+'.png':'stages/'+key+'.jpg');
  }
  function portrait(key,skin){
    return image(imageFor(byKey.get(skin),key,'heroes'),getBird(key).name);
  }
  function dialogue(r,page,lines){
    const e=encounter(r);
    function actor(side){
      const key=page[side];
      const named=lines.find(l=>l.side===side&&l[side]===key&&speakerSkins[l.title]);
      const beacon=r.route==='main'&&(e.chapter>4||e.chapter===4&&r.part==='outro');
      const skin=named?speakerSkins[named.title]:key==='hummingbird'?'CLASSIC_SKIN_HUMMINGBIRD':
        key==='pigeon'&&beacon?'BEACON_PIGEON':null;
      const pic=portrait(key,skin);
      pic.className='cast '+side+(r.mode==='adventure'&&page.side!==side?' listening':'');
      return pic;
    }
    return block('duo cutscene',stageArt(e.stage),actor('left'),actor('right'));
  }
  function preview(r){
    const e=encounter(r),enemy=e.enemies.at(-1);
    const lead=picture(r.hero,'heroes'),foe=portrait(enemy.type,enemy.skinKey);
    lead.className='cast left';foe.className='cast right';
    return block('duo preview',stageArt(e.stage),lead,foe,el('b','','VS'));
  }
  function subtitle(r){
    const e=encounter(r),route=journeys[r.route];
    return r.mode==='episodes'?route.label+' • Chapter '+(r.index+1)+' of '+route.battles.length:
      route.label+' • Ch. '+(e.chapter+1)+' • Battle '+(e.battle+1);
  }
  function options(r,returnTo){
    const t=data[r.mode][r.route],allowed=choices(r.route,t,r.index,data.vault);
    function update(hero,level){
      api.cancelLaunch();
      t.hero=r.hero=hero;t.level=r.level=level;
      book.save();returnTo();
    }
    function pick(){
      api.cancelLaunch();
      const grid=roster(allowed,r.hero,key=>update(key,r.level));
      solo.mount(block('pickSolo',label(subtitle(r)),heading('Choose your fighter'),grid,btn('Back',returnTo)));
    }
    const fighter=btn(block('heroRow',icon(r.hero),el('span','',getBird(r.hero).name),
      el('b','',allowed.length>1?'Change ›':'Fixed')),pick,'heroPick','routeHero');
    fighter.disabled=allowed.length===1;
    const row=block('optionsRow routeOptions',block('heroRow',fighter,btn('Skin',()=>api.wardrobe(r.hero),'smallBtn','routeSkin')));
    if(r.mode==='adventure')row.append(buttons(levels,r.level,level=>update(r.hero,level)));
    return row;
  }
  function open(r){
    if(data[r.mode][r.route].runs[r.index]){book.resume(r);solo.show(r);}
    else solo.show(book.startRoute(r.route,r.index,r.hero,r.level));
  }
  function selected(mode,key,index){
    const t=data[mode][key],allowed=choices(key,t,index,data.vault);
    return t.runs[index]||{mode,route:key,index,hero:allowed.includes(t.hero)?t.hero:allowed[0],level:t.level};
  }
  function hub(mode){
    const bucket=data[mode],batLocked=!data.vault.birds.includes('bat');
    const key=bucket.last==='bat'&&batLocked?'pigeon':bucket.last;
    const route=journeys[key],t=bucket[key],i=t.selected;
    const r=selected(mode,key,i),e=encounter(r),chapter=route.chapters[e.chapter];
    const episode=mode==='episodes',total=route.battles.length;
    function choose(k,index){
      bucket.last=k;if(index!==undefined)bucket[k].selected=index;
      book.save();hub(mode);
    }
    const tabs=block('routeTabs');
    for(const k of routeModes[mode]){
      const a=journeys[k],done=complete(k,bucket[k]);
      const tab=btn(image('icons/'+a.hero+'.png'),()=>choose(k),'');
      tab.append(el('span','',a.label+(done?' ✓':'')));tab.dataset.route=k;
      if(k==='bat'&&batLocked)lockCard(tab,k);
      tab.setAttribute('aria-pressed',k===key);tabs.append(tab);
    }
    const meter=el('progress','');meter.max=total;meter.value=t.cleared;
    const tally=t.cleared+' of '+total+(episode?' chapters':' battles')+' cleared';
    meter.setAttribute('aria-label',tally);
    const side=block('actPanel',tabs,label((episode?'Episode '+(routeModes.episodes.indexOf(key)+1):'Adventure')+'   /   '+tally),
      heading(route.title),meter);
    if(!episode){
      const select=el('select','actChoice');
      select.setAttribute('aria-label','Adventure chapter');
      for(const [c,ch] of route.chapters.entries()){
        const first=route.battles.findIndex(b=>b.chapter===c),last=first+ch.battles.length-1;
        const opt=el('option','',ch.title+(last<t.cleared?'  ✓':''));
        opt.disabled=first>t.cleared;opt.selected=c===e.chapter;
        opt.value=t.cleared>=first&&t.cleared<=last?t.cleared:first;select.append(opt);
      }
      select.onchange=()=>choose(key,Number(select.value));
      side.append(select,note(chapter.summary));
    }
    const list=block('chapters');
    for(const [j,b] of route.battles.entries()){
      if(!episode&&b.chapter!==e.chapter)continue;
      const row=btn(el('b','',String((episode?j:b.battle)+1).padStart(2,'0')),()=>choose(key,j),'chapter');
      row.append(el('span','',strip(b.title)),el('i','',j<t.cleared?'✓':j>t.cleared?'Locked':'›'));
      row.dataset.battle=j;row.disabled=j>t.cleared;row.setAttribute('aria-pressed',i===j);list.append(row);
    }
    side.append(list);
    if(i!==t.cleared&&t.cleared<total)side.append(btn(episode?'Next chapter ›':'Next battle ›',()=>choose(key,t.cleared),'linkBtn'));
    const plan=fightPlan(r),foes=e.enemies.length;
    const title=t.runs[i]?'Continue':i<t.cleared?'Replay':episode&&!i?'Start episode':!e.battle?'Start chapter':'Start battle';
    const go=btn(title,()=>open(r),'primary','begin');
    const panel=block('missionPanel',preview(r),label(getStage(e.stage).name+'   /   '+(1+plan.allies.length)+' vs '+foes),
      el('h3','',strip(e.title)),note(e.briefing));
    const finished=r.part==='win'||r.part==='outro';
    if(!finished)panel.append(options(r,()=>hub(mode)));
    const actions=block('actions',go);
    if(!finished&&r.part!=='fight')actions.append(btn('Skip to fight',()=>{
      const run=t.runs[i]||book.startRoute(key,i,r.hero,r.level);
      book.setPart(run,'fight');solo.show(run);
    },'linkBtn','skipToFight'));
    panel.append(actions);
    if(r.part){
      const state={intro:'Introduction',win:'Victory',lose:'Defeat',outro:'Chapter ending',pre:'Briefing',fight:'Fight ready'};
      panel.append(el('div','checkpoint',state[r.part]+(r.part==='fight'?'':'  •  Line '+(r.line+1))));
    }else if(episode){
      const a=awards[episodeAwards[key]];
      panel.append(el('div','checkpoint',image('vault/awards/'+a.id+'.png'),a.name+'  •  '+byKey.get(a.skin).name+(key==='pelican'?'  •  Unlocks Bat':'')));
    }else if(e.recruit&&i>=t.cleared)panel.append(el('div','checkpoint','Victory recruits '+getBird(e.recruit).name));
    solo.controls(plan);
    solo.mount(block('storyPane adventurePane',side,panel),go);
  }
  function summary(r){
    const route=journeys[r.route],e=encounter(r),episode=r.mode==='episodes',last=r.index===route.battles.length-1;
    const title=r.repeat?'Replay complete':last?episode?'Episode complete':route.label+' complete':
      episode||e.end?'Chapter clear':'Battle clear';
    const next=!last&&!r.repeat;
    const go=btn(next?episode||e.end?'Next chapter':'Next battle':'Return',()=>{
      if(!next){solo.hub();return;}
      open(selected(r.mode,r.route,r.index+1));
    },'primary','finishSolo');
    const actions=block('actions',go);
    if(next)actions.append(btn('Chapter select',solo.hub));
    const screen=block('confirmSolo',label(route.title),heading(title));
    if(!r.repeat){
      if(e.recruit)screen.append(block('heroRow',icon(e.recruit),note(getBird(e.recruit).name+' joined your flock.')));
      const skin=last?{main:'NULL_ROCK_VULTURE',tempest:'IRONCLAD_PELICAN',pigeon:'NOIR_PIGEON'}[r.route]:
        r.route==='main'&&e.chapter===4&&e.end?'BEACON_PIGEON':null;
      if(skin)screen.append(block('heroRow',image(imageFor(byKey.get(skin),null,'icons')),note(byKey.get(skin).name+' is in your wardrobe.')));
      if(last&&r.route==='pelican')screen.append(block('heroRow',icon('bat'),note('Bat and the Bat Episode are available.')));
      const award=last?episodeAwards[r.route]??(r.route==='main'?21:null):
        r.route==='main'&&e.chapter===1&&e.end?20:null;
      if(award&&!data.vault.claimed.includes(award))screen.append(btn('Claim '+awards[award].name+' in Achievements ›',api.awards,'linkBtn'));
    }
    if(next)screen.append(note('Up next • '+strip(route.battles[r.index+1].title)));
    screen.append(actions);solo.mount(screen,go,true);
  }
  return {hub,options,dialogue,summary,subtitle};
}
