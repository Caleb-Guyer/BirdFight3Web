import {birds,stages} from './catalog.js';
import {randomSeed} from './battles.js';
import {owns} from './unlocks.js';
import {imageFor,look} from './rewards.js';
import {TrainingMatch,behaviors} from './training.js';
import {frameData} from './training-art.js';
import {Badges,lessons,fundamentals} from './academy.js';
import {LEFT,RIGHT,UP,DOWN,AIM_UP,AIM_DOWN} from './match.js';
import {$,element,button,image,tabs,note} from './workshop.js';

const controls=['Dummy','Reset positions','Refill HP + ult','Combat boxes','Slow motion','Freeze','Step frame'];
const sections=['freePractice','fundamentals','drills'];
const directions=['Neutral','Side','Up','Down','Ultimate'];
const codes=controls.map((_,i)=>'F'+(i+4));
const touch=matchMedia('(pointer:coarse), (hover:none)').matches;
const defaults=['A','D','W','Space','Shift','R','S'];

export function setupTraining(book,storage,hooks){
  function hint(lesson){
    const buttons=hooks.buttons();
    return lesson.hint.replace(/[WS] \+ Shift|\b(A|D|W|Space|Shift|R|S)\b/g,
      key=>key==='W + Shift'?hooks.inputs()[2]:key==='S + Shift'?hooks.inputs()[3]:buttons[defaults.indexOf(key)]);
  }
  const dialog=$('practice'),body=$('practiceBody'),badges=new Badges(storage);
  let current='freePractice',active,finishAt=0,busy=false;
  const options={player:'pigeon',dummy:'pigeon',stage:'main-forest',preset:0};
  const skin=(bird,i)=>look(book.data,bird,i);
  const available=item=>owns(book.data.vault,item.key);
  const fighterIcon=(bird,i)=>image(imageFor(skin(bird,i),bird,'icons'));
  async function launch(choice,btn,guided=false){
    if(busy)return;
    busy=true;btn.disabled=true;
    note('practiceAlert','');
    const fromSetup=dialog.open;
    try{
      const {player,dummy,stage,preset}=choice;
      const skins=[skin(player,0)?.key,skin(dummy,1)?.key];
      const seed=randomSeed();
      const game=new TrainingMatch({player,dummy,stage,preset,skins,lesson:choice.id?choice:null,guided,seed});
      const images=await hooks.load(game);
      if(fromSetup?!(dialog.open&&btn.isConnected):!hooks.playing(active))return;
      if(fromSetup)dialog.close();
      if(active)book.flush(active);
      active=game;finishAt=0;
      hooks.start(game,images);
    }catch{
      const error='Could not load this session. Try again.';
      if(fromSetup)note('practiceAlert',error);else hooks.message(error);
    }finally{btn.disabled=false;busy=false;}
  }
  function field(prop,label,items,art){
    const tile=element('label','labField practiceTile');
    tile.append(element('span','labSub',label));
    const input=element('select');input.id='train-'+prop;
    for(const {key,name} of items)input.add(new Option(name,key));
    input.value=options[prop];
    const preview=element('div','practiceArt preview-'+prop);
    function change(){
      const key=input.value;
      options[prop]=prop==='preset'?Number(key):key;
      if(art)preview.replaceChildren(art(key));
      if(prop==='player')showMoves($('trainingMoves'),key);
      if(prop==='preset')preview.textContent=[
        'Stands still on stage.','Jumps every 72 frames.','Shields for 42 frames after a hit.',
        'Closes in and attacks.','Steers against knockback.','Techs on landing in hitstun.','Moves back toward center.'
      ][key];
    }
    input.onchange=change;change();
    tile.append(preview,input);return tile;
  }
  function showMoves(root,key){
    const moves=birds.find(b=>b.key===key).moves,inputs=hooks.inputs();
    root.replaceChildren(...moves.map((move,i)=>{
      const box=element('div');
      box.append(element('span','labSub',inputs[i]),element('b','',move));
      return box;
    }));
  }
  function free(){
    const head=element('div','labTitle');
    const go=button('Start training',btn=>launch(options,btn),true);go.id='startPractice';
    head.append(element('h2','','Free training'),go);
    const grid=element('div','labSettings');
    const moves=element('div','trainingMoves');moves.id='trainingMoves';
    body.append(head,grid,moves);
    const fighters=birds.filter(available);
    grid.append(field('player','Your bird',fighters,k=>fighterIcon(k,0)),field('dummy','Dummy',fighters,k=>fighterIcon(k,1)),
      field('stage','Stage',stages.filter(available),k=>image('thumbs/'+k+'.png')),
      field('preset','Behavior',behaviors.map((name,key)=>({name,key}))));
    const controlsBox=element('div','keyStrip');
    controls.forEach((name,i)=>{const box=element('span','',name);box.prepend(element('kbd','',codes[i]));controlsBox.append(box);});
    if(!touch)body.append(controlsBox);
    body.append(element('p','labNote','Practice with unlocked birds and stages. Pause to change training tools. No time limit, rewards or match history.'));
  }
  function academy(core){
    const set=core?lessons.slice(0,fundamentals):lessons.slice(fundamentals);
    // The desktop code completes the guided tutorial. Bird drills stay earned.
    const cleared=l=>core&&book.data.vault.developer||badges.done.has(l.id);
    const done=set.filter(cleared).length;
    const head=element('div','labTitle'),title=element('div');
    title.append(element('span','labSub','Training Academy  /  '+done+' of '+set.length+' cleared'),element('h2','',core?'Fundamentals':'Bird drills'));
    head.append(title);
    if(core)head.append(button('Play all eight',btn=>launch(set[0],btn,true),true));
    const grid=element('div','lessonGrid');
    for(const lesson of set){
      const tile=button('',btn=>launch(lesson,btn));
      tile.className='lessonCard';tile.dataset.lesson=lesson.id;
      const won=cleared(lesson);
      const text=element('div');
      text.append(element('span','labSub', (core?'Lesson '+(lesson.index+1):birds.find(b=>b.key===lesson.player).name)+(won?'   /   ✓ Cleared':'')),
        element('b','',lesson.title),element('span','lessonText',hint(lesson)));
      tile.append(fighterIcon(lesson.player,0),text);
      if(won)tile.classList.add('cleared');
      grid.append(tile);
    }
    body.append(head,grid);
    if(badges.local)note('practiceAlert','Badges are only saved in this tab.');
  }
  function show(id=current){
    current=id;
    note('practiceAlert','');body.replaceChildren();
    tabs(sections,id);
    if(id==='freePractice')free();else academy(id==='fundamentals');
    if(!dialog.open)dialog.showModal();
    body.scrollTop=0;
  }
  $('openTraining').onclick=()=>show('freePractice');
  $('exitPractice').onclick=()=>dialog.close();
  for(const id of sections)$(id).onclick=()=>show(id);

  function command(code){
    if(code==='F5')book.flush(active);
    const response=active.command(code);
    if(code==='F5'){finishAt=0;hooks.reset();}
    if(response)hooks.message(touch?response.replace('F10 to step','Tap Step'):response);
    if(hooks.playing(active))update(active);
    else pause(active);
  }
  function pause(g){
    const panel=$('trainingOptions');
    panel.hidden=false;
    $('result').textContent='Training paused';
    $('outcome').textContent=g.lesson?.title||g.arena.data.name;
    $('stats').textContent=g.lesson?hint(g.lesson):'No time limit  ·  Total damage '+shown(g.damage);
    $('retry').textContent=g.lesson?'Restart lesson':'Restart session';
    $('menu').textContent='Training setup';
    panel.replaceChildren(...controls.map((label,i)=>{
      const btn=button('',()=>{command(codes[i]);if(i===6)hooks.resume();});
      btn.append(element('kbd','',codes[i]),element('span','',i===0?g.behavior:i===5&&g.frozen?'Unfreeze':label));
      btn.disabled=i===0&&!!g.lesson||i===6&&!g.frozen;
      if([3,4,5].includes(i))btn.setAttribute('aria-pressed',String([g.boxes,g.slow,g.frozen][i-3]));
      return btn;
    }));
    const moves=element('div','trainingMoves');showMoves(moves,g.keys[0]);
    panel.append(moves);
  }
  function next(){
    const lesson=active.lesson,idx=lesson.index+1;
    if(idx===fundamentals||idx===lessons.length){hooks.exit();return;}
    launch(lessons[idx],$('lessonNext'),active.options.guided);
  }
  $('lessonNext').onclick=next;
  $('freezeButton').onclick=()=>command('F9');
  $('stepButton').onclick=()=>command('F10');
  function attackTiming(m){
    const bar=$('frameBar');
    bar.hidden=m?.type!=='attack';
    if(bar.hidden)return;
    const phases=[m.data.startup,m.active,m.duration-m.data.startup-m.active];
    bar.style.gridTemplateColumns=phases.map(n=>n+'fr').join(' ');
    bar.lastElementChild.style.left=m.t*100/m.duration+'%';
    for(let i=0;i<3;i++){
      const text=['Start ','Hit ','End '][i]+phases[i];
      if(bar.children[i].textContent!==text)bar.children[i].textContent=text;
    }
  }
  const shown=n=>Math.round(n*10)/10;
  function update(g){
    const [p,d]=g.birds,{lesson}=g;
    $('telemetry').hidden=false;
    note('comboLine',g.combo+' hit'+(g.combo===1?'':'s')+' · '+shown(g.comboDamage)+' damage  /  Last '+shown(g.lastDamage));
    note('sessionLine','Total '+shown(g.damage)+' · '+g.dps.toFixed(1)+' DPS · '+(g.frozen?'Frozen':g.slow?'35%':'1×')+' · '+g.frames+'f');
    note('stateLine',frameData(p)+'  /  '+frameData(d)+(g.contact?'  ·  '+g.contact:''));
    attackTiming(p.move);
    const i=p.last&(DOWN|AIM_DOWN)?3:p.last&(UP|AIM_UP)?2:p.last&(LEFT|RIGHT)?1:p.ult>=100?4:0;
    const wait=p.cooldown[directions[i].toLowerCase()];
    const move=p.move;
    if(move?.type==='attack')note('moveLine',move.data.name+' · '+Math.round(100*move.use.scale)+'% power');
    else note('moveLine',directions[i]+' · '+p.profile.moves[i]+(wait>0?' · '+Math.ceil(wait/p.profile.rate)+'f':''));
    note('freezeButton',g.frozen?'Resume':'Freeze');
    $('stepButton').hidden=!g.frozen;
    $('mission').hidden=!lesson;
    if(!lesson)return;
    if(g.complete&&!finishAt){
      badges.earn(lesson.id);finishAt=g.session+90;
      hooks.message(badges.local?'Cleared · Badge saved in this tab only':'Academy badge saved');
    }
    note('lessonTitle',lesson.title+'   '+g.goals.size+'/'+lesson.goals.length);
    note('lessonHint',g.complete?'Lesson cleared!':hint(lesson));
    const goal=s=>lesson.id==='PIGEON_DRILL'?p.profile.moves[lesson.goals.indexOf(s)]:
      s.replace(/([A-Z])/g,' $1').toLowerCase();
    note('goalLine',g.complete?'':lesson.goals.map(s=>(g.goals.has(s)?'✓ ':'○ ')+goal(s)).join('   '));
    note('lessonNext',g.complete?([fundamentals,lessons.length].includes(lesson.index+1)?'Finish':'Next lesson'):'');
    if(g.complete&&g.options.guided&&g.session>=finishAt&&!busy){finishAt=Infinity;next();}
  }
  function refreshInputs(){
    if(dialog.open){
      if($('trainingMoves'))showMoves($('trainingMoves'),options.player);
      for(const tile of body.querySelectorAll('[data-lesson]')){
        const lesson=lessons.find(l=>l.id===tile.dataset.lesson);
        tile.querySelector('.lessonText').textContent=hint(lesson);
      }
    }
    if(active&&!$('trainingOptions').hidden){
      const moves=$('trainingOptions').querySelector('.trainingMoves');
      if(moves)showMoves(moves,active.keys[0]);
      if(active.lesson)$('stats').textContent=hint(active.lesson);
    }
  }
  return {update,pause,refreshInputs,badges,academy:()=>show('fundamentals'),
    restart(){active.reset(true);finishAt=0;hooks.reset();hooks.resume();},
    leave(){active=null;show();},
    key(event){
      if(!codes.includes(event.code))return false;
      event.preventDefault();
      if(!event.repeat)command(event.code);
      return true;
    }
  };
}
