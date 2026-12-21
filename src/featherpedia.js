import {birds,stages} from './catalog.js';
import {arenas,companions,fighters,powers} from './vault-data.js';
import {lessons,fundamentals} from './academy.js';
import {byKey,art,howToGet,skins} from './rewards.js';
import {content,requirements} from './unlocks.js';
import {rockSkin} from './null-selector.js';
import {balanceText} from './developer.js';
import {scenes,classic} from './episodes.js';
import {missions,storySceneId} from './progress.js';

export const roster=birds.slice();
const echo=roster.splice(roster.findIndex(b=>b.key==='heisenbird'),1)[0];
roster.splice(roster.findIndex(b=>b.key==='opiumbird')+1,0,echo);
export const drillFor=key=>lessons.find(l=>l.index>=fundamentals&&l.player===key);
const birdName=key=>content(key).name;

export function featherpedia(data,done){
  const v=data.vault;
  const birds=[];
  function addBird(key,boss=false){
    const f=fighters.find(t=>t.key===key),b=content(key),drill=drillFor(key);
    const origin=boss?'beacon-crown':f.origin,base=boss?'vulture':{falcon:'eagle',heisenbird:'opiumbird'}[key];
    const id=boss?'null-rock':key;
    const badges=done.has(drill.id);
    birds.push({key:id,name:boss?'The Null Rock':b.name,unlocked:boss?v.owned.includes(rockSkin):v.birds.includes(key),
      meta:[boss?'Boss form':b.role,content('main-'+origin).name,base&&'Base • '+birdName(base),!boss&&badges&&'Academy badge'],
      picture:boss?art(byKey.get(rockSkin),'heroes'):key+'-hero.png',
      icon:boss?art(byKey.get(rockSkin)):'icons/'+key+'.png',background:'main-'+origin,
      stats:boss?[['HP','1,000'],['Size','3.60×'],['Power','1.73×'],['Speed','1.02×']]:
        [['Power',b.power],['Speed',b.speed.toFixed(1)],['Jump',b.jump],['Lift',b.lift.toFixed(2)]],
      special:boss?'Dark Flock + Eye Lasers + Vulture Henchmen + Blood Spear Rain + Void Shell phase armor':f.special,
      description:boss?'The final boss of Bird Fight 3 hides inside Null Roc’s shell. Select Vulture and enter Up, Up, Down, Down, Left, Right with that player’s controls. In an online lobby, select Vulture and type NULL.':f.profile,
      route:boss?howToGet(byKey.get(rockSkin)):requirements(key).join(' '),
      academy:!boss&&(badges?'Drill badge earned • '+drill.title:'Clear “'+drill.title+'” in Training Mode to earn a badge.'),
      companions:companions.filter(c=>c.parent===id)});
  }
  for(const b of roster){addBird(b.key);if(b.key==='vulture')addBird(b.key,true);}
  const mapEntry=m=>({key:m.key,name:m.name,unlocked:v.stages.includes(m.key),
    route:requirements(m.key).join(' '),icon:'thumbs/'+m.key+'.png',picture:m.key==='main-battlefield'?'thumbs/main-battlefield.png':'stages/'+m.key+'.jpg'});
  return {
    items:[{key:'coins',name:'Bird Coins',meta:['Currency'],inventory:balanceText(data),unlocked:true,
      icon:'vault/coin.png',picture:'vault/coin.png',description:'Spend Bird Coins on card packs in the shop.',
      route:'Win matches, complete campaigns, open packs or claim achievement rewards.'}],
    powerups:powers.map(p=>({...p,unlocked:true,meta:['Pickup'],route:p.key==='broadside'?
      'Retired. Use the lever at Broken Harbor.':'Appears as a match pickup.'})),
    birds,
    skins:skins.map(s=>({key:s.key,name:s.name,meta:[s.tier,birdName(s.bird)],
      unlocked:v.owned.includes(s.key),icon:art(s),picture:art(s,'heroes'),route:howToGet(s),
      background:'main-'+fighters.find(f=>f.key===s.bird).origin,
      description:s.description||'Classic reward skin for '+birdName(s.bird)+'. Earned by clearing a full Classic run and wearing the badge with pride.'})),
    maps:arenas.map(m=>({...mapEntry(m),meta:['Arena'],description:m.description,
      variants:stages.filter(s=>s.key.startsWith('variant-')&&'main-'+s.base===m.key).map(mapEntry)}))
  };
}

// Older saves include mission clears and active checkpoints, but no scene
// ledger. Infer only the scenes already passed on each route.
export function storyArchive({story:s,vault}){
  const entries=[],seen=new Set(s.seen),last=missions.length-1;
  const add=(index,part,name,passed)=>{
    const id=storySceneId(part,index);
    entries.push({id,index,part,name:name||scenes[id].title,unlocked:vault.developer||passed||seen.has(id),
      choices:missions[index].choices});
  };
  const cleared=s.cleared.length,first=s.runs[missions[0].id],final=s.runs[missions[last].id];
  add(0,'opening','Prologue',cleared>0||!!first&&first.part!=='opening');
  for(const [i,m] of missions.entries()){
    const run=s.runs[m.id];
    add(i,'pre','',i<cleared||!!run&&!['opening','pre'].includes(run.part));
    add(i,'post','',i<cleared||!!run&&['escape','epilogue','credits','after'].includes(run.part));
  }
  add(last,'epilogue','Epilogue',cleared>last||['credits','after'].includes(final?.part));
  add(last,'credits','Credits',cleared>last||final?.part==='after');
  add(last,'after','',cleared>last);
  return entries;
}

export function endingArchive(data){
  return roster.map(({key,name})=>({id:key,part:'ending',index:7,choices:[key],name,
    title:classic[key].ending.title,unlocked:!!data.classic.records[key]?.clears}));
}
