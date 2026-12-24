import {Archive} from './archive.js';
import {Recording,playableRevision} from './replay.js';
import {setupStudio} from './studio.js';
import {timeLabel,teamName} from './battles.js';
import {$,element,button,image,note,tabs} from './workshop.js';

const sections=['recent','savedReplays','favorites'];
const titles=['Match history','Saved replays','Favorites'];
const descriptions=['This profile’s last 20 matches. Versus and online fights include replays.',
  'All profiles share the latest 30 recordings plus favorites. Star a match to keep it.',
  'Starred replays stay here until you remove the star or delete them.'];
const date=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});

function scoreboard(row){
  const box=element('div','scoreboard');
  const table=element('table');
  const head=table.createTHead().insertRow();
  for(const name of ['Fighter','Damage','KOs','Falls','Stocks','Final'])head.append(element('th','',name));
  const body=table.createTBody();
  for(const f of row.fighters){
    const line=body.insertRow();
    const name=element('div','resultFighter');
    line.insertCell().append(name);
    name.append(image('icons/'+f.key+'.png'));
    const info=element('div');
    const who=f.tag+(f.team!=null?' · '+teamName(f.team):'')+(f.bird!==f.name?' · '+f.bird:'');
    info.append(element('b','',f.name),element('span','labSub',who));name.append(info);
    if(f.won)line.className='won';
    for(const stat of [f.damage,f.kos,f.falls,f.stocks,!f.stocks?'Out':f.hp==null?Math.round(f.percent)+'%':f.hp+' HP'])
      line.insertCell().textContent=stat;
  }
  box.append(table);return box;
}

export function setupHistory(hooks){
  const library=new Archive(),dialog=$('records'),body=$('recordBody');
  const {profiles}=hooks;
  profiles.readHistory=async()=>{
    if(!await library.refresh())throw Error('Match history is unavailable. Reload to try again.');
    return library.history;
  };
  let section='recent',selected,confirming,ticket=0;
  function error(text){
    if(dialog.open)note('archiveAlert',text);else hooks.message(text);
  }
  const openStudio=setupStudio({...hooks,error});
  async function watch(id,btn){
    const n=++ticket;
    btn.disabled=true;
    try{
      const tape=await library.read(id);
      if(!tape)throw Error('That recording is no longer in the library.');
      await openStudio(tape,()=>n===ticket&&btn.isConnected&&
        (btn===$('watch')?hooks.results()&&btn.dataset.id===id:dialog.open));
    }catch(e){error(e.message||'Could not open this replay.');}
    finally{btn.disabled=false;}
  }
  function render(keep=false){
    const pos=keep?body.scrollTop:0;
    const index=sections.indexOf(section);
    const recent=profiles.managed?profiles.active.history:library.history;
    const list=index===0?recent:library.replays.filter(r=>index!==2||r.favorite);
    const tapes=new Map(library.replays.map(r=>[r.id,r]));
    note('archiveAlert',library.local?'Changes are only saved in this tab. Browser storage is unavailable.':'');
    tabs(sections,section);
    const intro=element('div','labTitle');
    intro.append(element('h2','',titles[index]),element('span','labNote',descriptions[index]));
    body.replaceChildren(intro);
    if(!list.length){
      const empty=element('div','archiveEmpty');
      empty.append(image('icons/penguin.png'),element('h3','',index===2?'No favorites yet':'No matches yet'),
        element('p','labNote',index===2?'Star a replay in the Replays tab.':'Finish a Versus fight to see it here.'));
      body.append(empty);
    }
    for(const row of list){
      const tape=tapes.get(row.id),card=element('article','recordCard'),bar=element('div','recordRow');
      const open=row.id===selected;
      const detail=element('button','recordDetail');
      detail.setAttribute('aria-expanded',String(open));
      const copy=element('div');
      copy.append(element('span','labSub',row.mode+'  /  '+date.format(row.date)),
        element('b','',row.winner),
        element('span','',row.stage+'  ·  '+timeLabel(Math.floor(row.frames/60))+'  ·  '+row.fighters.length+' fighters'));
      detail.append(image('icons/'+row.fighters[0].key+'.png'),copy,element('span','recordArrow',open?'−':'+'));
      detail.onclick=()=>{selected=open?null:row.id;confirming=null;render(true);};
      bar.append(detail);
      const actions=element('div','labRow');
      if(row.coins)actions.append(element('span','coinGain','+'+row.coins.toLocaleString()+' BC'));
      if(tape){
        if(playableRevision(tape.revision))actions.append(button('Watch',btn=>watch(row.id,btn),true));
        else actions.append(element('span','labNote','Other version'));
        const star=button(tape.favorite?'★':'☆',async()=>{
          await library.favorite(row.id,!tape.favorite);render(true);
        });
        star.classList.add('starReplay');
        star.setAttribute('aria-label',tape.favorite?'Unfavorite replay':'Favorite replay');
        star.setAttribute('aria-pressed',String(tape.favorite));
        actions.append(star);
        if(index>0)actions.append(button('Delete',()=>{confirming=row.id;render(true);}));
      }
      bar.append(actions);card.append(bar);
      if(confirming===row.id&&tape){
        const ask=element('div','labRow deletePrompt');
        ask.append(element('span','','Permanently delete this replay? Match history will stay.'),
          button('Keep',()=>{confirming=null;render(true);}),
          button('Delete replay',async()=>{confirming=null;await library.remove(row.id);render(true);}));
        card.append(ask);
      }
      if(open)card.append(element('p','labNote',row.detail),scoreboard(row));
      body.append(card);
    }
    body.scrollTop=pos;
  }
  for(const id of sections)$(id).onclick=()=>{section=id;selected=confirming=null;render();};
  $('openHistory').onclick=()=>show();
  async function show(tab='recent'){
    section=tab;selected=confirming=null;dialog.showModal();
    await library.refresh();render();
  }
  $('exitHistory').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>ticket++);
  $('watch').onclick=()=>watch($('watch').dataset.id,$('watch'));
  let recording;
  return {
    show,
    async counts(){
      await library.refresh();
      return {history:(profiles.managed?profiles.active.history:library.history).length,replays:library.replays.length};
    },
    start(game){
      recording=game.training||game.flockRun||game.escape?null:new Recording(game);
      $('watch').hidden=true;$('watch').dataset.id='';
    },
    frame(game,masks){recording?.capture(game,masks);},
    finish(game,coins){
      const result=recording?.finish(game,coins);
      recording=null;
      if(!result)return;
      if(result.tape){
        $('watch').dataset.id=result.row.id;$('watch').hidden=false;
      }else if(!game.solo)error('Replay exceeded 20 minutes.');
      if(!game.seriesContinues&&profiles.managed)try{profiles.recordMatch(result.row);}
      catch{error('Could not update match history. Check storage and reload.');}
      library.save(result,!game.seriesContinues&&!profiles.managed).then(saved=>{if(!saved)error('Library changes are saved only in this tab.');});
    }
  };
}
