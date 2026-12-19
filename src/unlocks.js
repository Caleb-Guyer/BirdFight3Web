import {birds,stages} from './catalog.js';
import {story} from './episodes.js';
import {awards} from './reward-catalog.js';
import {complete} from './adventure.js';

const starters=['pigeon','eagle','hummingbird','turkey','penguin','shoebill','mockingbird','razorbill'];
const openStages=['main-forest','main-city','main-skycliffs','main-vibrant-jungle','variant-crown-duel','variant-parliament-rooftops'];
export const birdCards=['bat','falcon','heisenbird','phoenix','titmouse','raven','roadrunner','rooster',
  'grinchhawk','vulture','opiumbird','pelican','goose','kiwi','pterodactyl'];
export const stageCards=['main-desert','main-cave','main-battlefield','main-dock','main-prison','main-frostbite-fjord','main-ashfall-cathedral'];
const classicRewards={
  pigeon:['variant-rooftop-relay'],
  eagle:['variant-tempest-summit'],
  falcon:['variant-peregrine-run','variant-skybreak-spires'],
  phoenix:['variant-frozen-caldera','variant-ashfall-rebirth'],
  hummingbird:['titmouse','variant-heartbloom-sanctuary'],
  turkey:['variant-harvest-tribunal'],
  rooster:['variant-dawnwatch-bastion'],
  roadrunner:['variant-redline-canyon'],
  penguin:['variant-last-ice-shelf'],
  shoebill:['variant-stillwater-marsh'],
  mockingbird:['main-resonance-hall','main-signal-spire','main-silent-amphitheater'],
  razorbill:['main-glasswind-causeway','main-worldseam','variant-obsidian-foundry'],
  grinchhawk:['main-midnight-workshop','variant-gift-vault','variant-bellkeeper-vault'],
  vulture:['main-carrion-exchange','variant-carrion-throne','variant-sorting-floor','variant-reclamation-core'],
  opiumbird:['main-oneiric-observatory','variant-waking-chamber'],
  heisenbird:['main-stormglass-refinery','variant-eye-of-the-supercell']
};
// Only these layouts inherit a base stage's lock. Classic layouts are independent.
const variants={
  'main-dock':['variant-titan-dock'],
  'main-beacon-crown':['variant-null-rock-duel','variant-null-roc-ascending','variant-void-crown']
};
const missions=story.flatMap(act=>act.missions);
const birdByKey=new Map(birds.map(b=>[b.key,b]));
const stageByKey=new Map(stages.map(s=>[s.key,s]));
export const content=key=>birdByKey.get(key)||stageByKey.get(key);
export const isBird=key=>birdByKey.has(key);
export const owns=(v,key)=>v.birds.includes(key)||v.stages.includes(key)||v.owned.includes(key);
export const newCollection=()=>({birds:[...starters],stages:[...openStages],mainBirds:[]});
const distinct=(list,has)=>Array.isArray(list)&&new Set(list).size===list.length&&list.every(has);
export function validCollection(v){
  return distinct(v.birds,key=>birdByKey.has(key))&&distinct(v.stages,key=>stageByKey.has(key))&&
    distinct(v.mainBirds,key=>birdCards.includes(key)&&v.birds.includes(key))&&
    starters.every(key=>v.birds.includes(key))&&openStages.every(key=>v.stages.includes(key));
}

function add(v,key){
  const list=isBird(key)?v.birds:v.stages;
  if(!list.includes(key))list.push(key);
}
// A new fighter card also joins Main Adventure. Story and Classic rewards
// normally affect the global roster only. Adventure recruits stay local.
export function grantCard(v,key){
  add(v,key);
  if(isBird(key)&&!v.mainBirds.includes(key))v.mainBirds.push(key);
}
const storyReward=m=>m.id==='blackout_key'?'main-prison':m.recruit;
export function restoreCollection(d){
  const v=d.vault;
  for(const m of missions.slice(0,d.story.cleared.length)){
    const key=storyReward(m);
    if(key)add(v,key);
  }
  for(const hero of Object.keys(d.classic.records)){
    for(const key of classicRewards[hero]||[])add(v,key);
  }
  if(complete('pelican',d.episodes.pelican)||complete('bat',d.episodes.bat))add(v,'bat');
  if(complete('tempest',d.adventure.tempest))add(v,'main-dock');
  if(complete('main',d.adventure.main)||d.story.cleared.length===missions.length)add(v,'main-beacon-crown');
  for(const [base,list] of Object.entries(variants))if(owns(v,base))for(const key of list)add(v,key);
  if(owns(v,'rooster')&&!v.mainBirds.includes('rooster'))v.mainBirds.push('rooster');
}
export function requirements(key){
  const hints=[];
  const base=Object.keys(variants).find(k=>variants[k].includes(key));
  if(base)return ['Unlock '+content(base).name+' to open this layout.',...requirements(base)];
  if(starters.includes(key)||openStages.includes(key))return ['Available from the start.'];
  const index=missions.findIndex(m=>storyReward(m)===key);
  if(index>=0)hints.push('Clear Story mission '+(index+1)+', '+missions[index].title+'.');
  if(key==='bat')hints.push('Finish the Pelican Episode.');
  if(key==='main-dock')hints.push('Finish Tempest Run.');
  if(key==='main-beacon-crown')hints.push('Finish Main Adventure or all 40 missions of The Still Sky.');
  for(const [hero,list] of Object.entries(classicRewards)){
    if(list.includes(key))hints.push('Clear Classic with '+content(hero).name+'.');
  }
  for(const a of awards)if(a.bird===key||a.stage===key){
    const objective=a.id===20?'Complete Main Adventure Chapter 2':a.text.replace(/\.$/,'');
    hints.push(objective+' and claim '+a.name+'.');
  }
  if(birdCards.includes(key)||stageCards.includes(key))hints.push('Find this card in a Rooftop, Skyline, Nebula or Ascendant pack.');
  return hints;
}
