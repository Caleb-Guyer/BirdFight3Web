import {story} from '../episodes.js';
import {missions,levels} from '../progress.js';
import {byKey,imageFor} from '../rewards.js';
import {wardrobe,missionSkin} from './wardrobe.js';

const two=n=>String(n).padStart(2,'0');
const short=act=>act.title.replace(/^Act [IVX]+: /,'');
const column=i=>Math.floor(i/4)%2?3-i%4:i%4;

export function storyScreens(book,ui,{mount,choose,change,hub}){
  const {getBird,getStage,image,el,block,note,label,heading,btn,buttons,roster}=ui;
  function legacy(){
    const back=btn('Mission board',hub);
    mount(block('confirmSolo',label('Original adventures'),heading('Legacy Tales'),
      btn('Adventure Mode',()=>change('adventure'),'primary'),btn('Bird episodes',()=>change('episodes')),back),back,true);
  }
  function reset(){
    const keep=btn('Keep progress',hub);
    const begin=btn('Start new story',()=>{book.resetStory();change('story');},'smallBtn danger','confirmStory');
    mount(block('confirmSolo',label('The Still Sky'),heading('Start a new story?'),
      note('Erase Story checkpoints, mission progress and Chronicle history for this profile? Your coins, collection, achievements and other modes stay intact.'),
      block('actions',keep,begin)),keep,true);
  }
  function map(act){
    const s=book.data.story;
    const chart=block('actMap');
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 400 300');svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');chart.append(svg);
    let previous;
    story.forEach((a,i)=>{
      const col=column(i),row=Math.floor(i/4),x=col*100+50,y=row*100+28;
      const count=a.missions.filter(m=>s.cleared.includes(m.id)).length;
      const locked=missions.indexOf(a.missions[0])>s.cleared.length;
      if(previous){
        const line=document.createElementNS(ns,'path');
        // Turn outside the labels at the two bends in the trail.
        const turn=col===0?-54:54;
        line.setAttribute('d','M'+previous.x+' '+previous.y+(row===previous.row?' L':
          ' C'+(x+turn)+' '+previous.y+' '+(x+turn)+' '+y+' ')+x+' '+y);
        if(!locked)line.classList.add('open');svg.append(line);
      }
      previous={x,y,row};
      const node=btn(el('b','',two(i+1)),()=>choose(a.missions[count]||a.missions[0]),'actNode');
      node.style.gridColumn=col+1;node.style.gridRow=row+1;
      node.disabled=locked;node.title=a.title+' — '+a.summary;
      node.setAttribute('aria-pressed',act===a);
      node.setAttribute('aria-label',a.title+', '+(locked?'Locked':count+' of '+a.missions.length+' cleared'));
      if(count===a.missions.length)node.classList.add('cleared');
      node.append(el('span','',short(a)),el('small','',locked?'Locked':count+' / '+a.missions.length));
      chart.append(node);
    });
    return chart;
  }
  function board(mission,level,call,restart,gallery,unlocked){
    const s=book.data.story,cleared=s.cleared.length;
    const act=story.find(a=>a.missions.includes(mission)),i=missions.indexOf(mission),saved=s.runs[mission.id];
    const progress=el('progress','');progress.max=missions.length;progress.value=cleared;
    progress.setAttribute('aria-label','Campaign progress');
    const top=block('skyHeader',block('',label('Definitive campaign  /  Single player'),heading('The Still Sky')),
      block('skyProgress',label(cleared+' / '+missions.length+' missions cleared'),progress));
    const list=block('missionList');
    for(const m of act.missions){
      const n=missions.indexOf(m);
      const item=btn(el('b','',two(n+1)),()=>choose(m),'chapter');
      item.append(el('span','',m.title),el('i','',n<cleared?'✓':n>cleared?'Locked':'›'));
      item.disabled=n>cleared;item.setAttribute('aria-pressed',mission===m);
      list.append(item);
    }
    const chart=block('skyChart',label('Mission board'),map(act),
      block('actCaption',label(act.title),note(act.summary)),list);
    const goals=el('ol','skyGoals');
    for(const [j,p] of mission.phases.entries()){
      const li=el('li','',p.label);
      if(saved?.part==='fight'&&j===saved.phase)li.setAttribute('aria-current','step');
      goals.append(li);
    }
    const actions=block('actions',call);
    if(saved)actions.append(btn('Restart',restart));
    else call.textContent=i<cleared?'Replay mission':i?'Continue':'Begin story';
    if(i!==cleared&&cleared<missions.length)actions.append(btn('Next mission',()=>choose(missions[cleared]),'linkBtn'));
    const dossier=block('skyDossier',block('skyArt',image('story/'+mission.preSceneId+'-0.jpg')),
      label('Mission '+two(i+1)+'  /  '+getStage(mission.stage).name),el('h3','',mission.title),
      note(mission.briefing),goals);
    if(saved)dossier.append(el('div','checkpoint',saved.part==='fight'?'Checkpoint • Phase '+(saved.phase+1)+
      (saved.echo?' • '+saved.echo+' echoes defeated':''):saved.part==='escape'?'Checkpoint • Cave escape':'Resume scene • Page '+(saved.line+1)));
    dossier.append(actions);
    const chronicle=btn('Chronicle',()=>gallery(),'smallBtn','openGallery');
    chronicle.disabled=!unlocked;
    if(!unlocked)chronicle.title='Finish a scene to unlock Chronicle playback';
    const rail=block('skyRail',buttons(levels,level,l=>{
      s.level=l;if(saved)saved.level=l;book.save();choose(mission);
    }),chronicle,btn('Legacy Tales',legacy),btn('New Story',reset,'smallBtn danger','newStory'));
    mount(block('storyPane skyBoard',top,dossier,chart,rail),call);
  }
  function handoff(run,action,redraw){
    const m=missions[run.index],bird=getBird(run.hero);
    const options=wardrobe(book.data,run.hero),skin=missionSkin(book.data,run),outfit=byKey.get(skin);
    const title=m.choices.length===1?'Story handoff':m.finalBoss?'All wings in':'Choose the bird in this scene';
    const changeSkin=btn('Change skin',()=>{
      run.skin=options[(options.indexOf(skin)+1)%options.length];
      book.save();redraw();document.getElementById('changeSkin').focus({preventScroll:true});
    },'smallBtn','changeSkin');
    changeSkin.disabled=options.length<=1;
    const portrait=block('skyPortrait',image(imageFor(outfit,run.hero,'heroes'),bird.name),
      el('h3','',bird.name),el('span','wardrobeName',outfit?.name||'Default'),changeSkin);
    const side=block('skySelection',label('Mission '+two(run.index+1)+'  /  '+m.title),heading(title),
      note(getStage(m.finalBoss&&run.phase===4?'variant-null-rock-duel':m.stage).name+'  •  '+run.level+'  •  Phase '+(run.phase+1)+' / '+m.phases.length),
      el('div','goal',m.phases[run.phase].label));
    if(m.choices.length>1){
      const grid=roster(m.choices,run.hero,key=>{
        if(key===run.hero)return;
        run.hero=key;run.skin=null;book.save();redraw();
        document.querySelector('#storyHero [aria-pressed=true]')?.focus({preventScroll:true});
      });
      grid.id='storyHero';
      if(m.choices.length>12)grid.classList.add('coalitionRoster');
      const selected=grid.querySelector('[aria-pressed=true] img');
      selected.removeAttribute('data-outfit');
      selected.src='assets/'+imageFor(outfit,run.hero,'icons');
      side.append(grid);
    }else side.append(note(m.briefing));
    action.textContent='Deploy';
    side.append(block('actions',action,btn('Mission board',hub)));
    mount(block('briefing skyHandoff',portrait,side),action,true);
  }
  return {board,handoff};
}
