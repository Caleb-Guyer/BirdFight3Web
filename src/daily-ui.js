import {birds} from './catalog.js';
import {imageFor,byKey} from './rewards.js';
import {clock} from './progress.js';
import {localDay,createDaily,dailyPlan,ruleLabel,dailyWinCoins,firstClear,dailyRounds,dailyLives} from './daily.js';
import {dailyStats,blocksEnemyUltimate} from './daily-match.js';

const $=id=>document.getElementById(id);
const dateFormat=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const dateText=day=>dateFormat.format(new Date(day));
const lives=r=>(dailyLives-r.deaths)+(r.deaths===dailyLives-1?' life':' lives');
const describe=e=>ruleLabel(e.mutator)+'  •  '+ruleLabel(e.twist);
const reward=e=>dailyWinCoins(e)+' Bird Coins for a win';
const seedText=plan=>'Seed '+plan.seed;

export function dailyScreens(api,book,ui,{mount,controls,show,change}){
  const {getBird,getStage,image,el,block,note,label,heading,btn,lineup}=ui;
  const {data}=book,{daily}=data;
  let day,hero,replacing=false;
  function open(){
    day=localDay();hero=daily.last;replacing=false;
    render();
  }
  function changed(){
    if(day===localDay())return false;
    change('daily');api.error('A new day has started. Today’s route is ready.');return true;
  }
  // Refresh menus left open across midnight, including a tab returning from
  // sleep. A live battle still resolves against the day on its checkpoint.
  function checkDay(){
    if(!$('home').hidden&&!$('journey').hidden&&!document.querySelector('dialog[open]')&&
      $('journey').querySelector('[data-daily]'))changed();
  }
  window.addEventListener('focus',checkDay);
  document.addEventListener('visibilitychange',checkDay);
  setInterval(checkDay,15000);

  function status(date){
    const record=daily.days[date];
    const best=record?.best?record.best+'/'+dailyRounds+' with '+getBird(record.bestBird).name:'No rounds cleared';
    const bonus=record?.bonusBird?'Claimed by '+getBird(record.bonusBird).name:'+'+firstClear+' Bird Coins';
    return block('dailyStatus',block('',label('Today’s best'),el('b','',best)),
      block('',label('First clear'),el('b','',image('vault/coin.png'),bonus)));
  }
  function routeRow(e,i,r){
    const past=i<r.index,active=i===r.index;
    const row=btn(block('dailyThumb',image('thumbs/'+e.stage+'.png'),el('b','',past?'✓':String(i+1))),()=>{
      if(changed())return;
      const info=$('dailyPreview');
      const team=lineup([{type:r.hero,skinKey:r.skin},...e.allies],e.enemies);
      const back=btn('Back to route',()=>info.close(),'smallBtn');
      const stats=f=>{
        const {hp,cpu}=dailyStats(e,f);
        return getBird(f.type).name+' '+Math.ceil(hp)+' HP · CPU '+cpu;
      };
      info.replaceChildren(label('Round '+(i+1)+'  /  '+getStage(e.stage).name),heading(e.name),team,
        note(e.briefing),block('goal',describe(e)));
      if(e.allies.length)info.append(note('Ally  •  '+e.allies.map(stats).join('  •  ')));
      info.append(note(e.enemies.map(stats).join('  •  ')));
      if(blocksEnemyUltimate(r.hero))info.append(note('Enemy Ultimates are disabled for this fighter.'));
      info.append(label(clock(e.timerFrames)+'  •  '+reward(e)),back);
      info.showModal();back.focus();
    },'dailyRow'+(active?' current':'')+(past?' cleared':''));
    row.dataset.dailyRound=i;row.setAttribute('aria-haspopup','dialog');
    row.append(block('dailyCopy',el('strong','',e.name),
      el('span','',getStage(e.stage).name+'  ·  '+e.timerFrames/60+'s'),el('small','',describe(e))),
      block('dailyOpponents',...e.enemies.map(f=>image(imageFor(byKey.get(f.skinKey),f.type,'icons'),getBird(f.type).name))),
      el('span','dailyArrow','›'));
    return row;
  }
  function render(){
    const pending=daily.run?.day===day?daily.run:null;
    const saved=!replacing&&pending;
    const r=saved||createDaily(data.vault,hero,day),plan=dailyPlan(r);
    const skin=byKey.get(r.skin),name=getBird(r.hero).name;
    const chooser=el('select','actChoice');chooser.id='dailyBird';chooser.setAttribute('aria-label','Daily Challenge fighter');
    for(const b of birds)if(data.vault.birds.includes(b.key))chooser.add(new Option(b.name,b.key,false,b.key===hero));
    chooser.onchange=()=>{
      hero=chooser.value;render();$('dailyBird').focus({preventScroll:true});
    };
    const imageBox=block('dailyPortrait',image('thumbs/'+plan.rounds[r.index].stage+'.png'),
      image(imageFor(skin,r.hero,'heroes')),el('span','',skin?.name||name));
    const options=saved?block('dailyCheckpoint',label('Round '+(r.index+1)+' / '+dailyRounds+'  •  '+lives(r)+' left'),el('b','',plan.rounds[r.index].name)):
      block('dailyControls',chooser,btn('Skin',()=>api.wardrobe(hero),'smallBtn','dailySkin'));
    const start=btn(saved?'Continue':replacing?'Start over':'Start run',()=>{
      if(changed())return;
      show(saved||book.startDaily(hero,day));
    },'primary','begin');
    const actions=block('actions',start);
    if(saved)actions.append(btn('Restart',()=>{replacing=true;render();},'smallBtn','restartDaily'));
    if(replacing)actions.append(btn('Keep run',open,'smallBtn','keepDaily'));
    const help=replacing?'Starting over replaces this run. Your best and rewards stay saved.':
      'Five rounds. Three lives. Lose a fight and retry it with one fewer life. The route changes at local midnight.';
    const side=block('dailySide',label(dateText(day)),heading('Daily Challenge'),imageBox,options,note(help),actions);
    const title=block('dailyTitle',block('',label('Today’s route'),el('h3','',plan.name)),el('code','',seedText(plan)));
    const list=block('dailyList',...plan.rounds.map((e,i)=>routeRow(e,i,r)));
    const page=block('dailyPane',side,block('dailyRoute',title,list,status(day)));
    page.dataset.daily=day;
    controls({hero:r.hero,waves:[plan.rounds[r.index].enemies],goal:'Defeat the opposing team. Three lives across five encounters.'});
    mount(page,start,true);
  }
  function briefing(r,e,lead,action,back){
    if(changed())return;
    const plan=dailyPlan(r);
    const details=block('roundBody',label('Daily Challenge  /  Round '+(r.index+1)+' of '+dailyRounds+'  •  '+lives(r)),
      heading(e.name),note(e.briefing),block('goal',describe(e)),
      note(clock(e.timerFrames)+'  •  '+(1+e.allies.length)+' vs '+e.enemies.length+'  •  '+reward(e)+'. Survive the crow swarm if time runs out.'),
      label(plan.name+'   /   '+seedText(plan)),block('actions',action,btn('Back',back)));
    const page=block('briefing dailyBrief',lead,details);page.dataset.daily=r.day;mount(page,action,true);
  }
  function result(r,match){
    const failed=match.winner!==0,done=r.part==='done',out=r.part==='out';
    const info=done?(r.payout?'First clear! +'+firstClear+' bonus Bird Coins':'Today’s first-clear bonus was already claimed.'):
      r.index+' / '+dailyRounds+' cleared  •  '+lives(r)+' left';
    return {subtitle:done?'Daily cleared!':out?'Daily run failed':failed?'Life lost':'Round cleared!',info,
      next:out||done?'Results':failed?'Retry encounter':'Next encounter'};
  }
  function summary(r){
    const won=r.part==='done',plan=dailyPlan(r);
    const earned=plan.rounds.slice(0,r.index).reduce((sum,e)=>sum+dailyWinCoins(e),r.payout||0);
    const back=btn('Daily Challenge',()=>change('daily'),'primary','finishSolo');
    const actions=block('actions',back);
    const detail=block('confirmSolo dailyResult',label(plan.name+'  /  '+dateText(r.day)),
      heading(won?'Daily Challenge cleared':'Daily run failed'),
      lineup([{type:r.hero,skinKey:r.skin}]),note(getBird(r.hero).name+'  •  '+r.index+' / '+dailyRounds+' cleared  •  '+clock(r.elapsed)),
      label(earned+' Bird Coins earned'),status(r.day));
    if(won&&!data.vault.claimed.includes(35)){
      const prize=data.vault.owned.includes('MINT_PENGUIN')?'300 Bird Coins':'Mint Penguin';
      detail.append(note('Daily Dynasty unlocked. Claim '+prize+' in Achievements.'));
      actions.append(btn('Achievements',api.awards,'smallBtn','dailyAwards'));
    }
    detail.append(actions);mount(detail,back,true);
  }
  return {open,refresh(){if(!changed())render();},changed,briefing,result,summary,
    back(){if(replacing)open();else api.home();}};
}
