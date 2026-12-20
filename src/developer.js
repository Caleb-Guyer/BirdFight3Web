import {birds,stages} from './catalog.js';
import {skins} from './reward-catalog.js';
import {birdCards} from './unlocks.js';
import {story} from './episodes.js';
import {journeys} from './adventure.js';

const missions=story.flatMap(act=>act.missions);
const ids=missions.map(m=>m.id);
export function isDeveloperCode(value){
  // The desktop input keeps letters and digits and ignores separators.
  return typeof value==='string'&&value.replace(/[^\p{L}\p{Nd}]/gu,'').toUpperCase()==='FEATHERDEV';
}
export const balanceText=d=>d.vault.developer?'Infinite':d.coins.toLocaleString();

function include(list,items){
  for(const item of items)if(!list.includes(item))list.push(item);
}

// Fill missing catalog entries before checking saved equipment and lineups.
// Unknown or duplicate entries still fail the regular save validation.
export function grantCatalog(v){
  include(v.birds,birds.map(b=>b.key));
  include(v.stages,stages.map(s=>s.key));
  include(v.owned,skins.map(s=>s.key));
  include(v.mainBirds,birdCards);
}

// Keep real victories separate from the completed campaign supplied for access.
export function grantCampaigns(d,first=false){
  const s=d.story;
  include(s.recruits,missions.map(m=>m.recruit).filter(Boolean));
  if(first){
    s.won=[...s.cleared];
    if(!Object.keys(s.runs).length)s.last=ids.at(-1);
  }
  s.cleared=[...ids];
  for(const [key,route] of Object.entries(journeys)){
    const t=d[route.mode][key];
    if(first){
      t.won=Array.from({length:t.cleared},(_,i)=>i);
      if(!Object.keys(t.runs).length)t.selected=route.battles.findIndex(b=>b.chapter===route.chapters.length-1);
    }
    t.cleared=route.battles.length;
  }
}

export function grantDeveloper(d){
  d.vault.developer=true;
  grantCatalog(d.vault);
  grantCampaigns(d,true);
}

function validWins(list,check){
  return Array.isArray(list)&&list.every(check)&&new Set(list).size===list.length;
}
export function validDeveloper(d){
  const v=d.vault;
  if(v.developer!==undefined&&typeof v.developer!=='boolean')return false;
  if(!v.developer)return true;
  if(!validWins(d.story.won,id=>ids.includes(id)))return false;
  return Object.entries(journeys).every(([key,route])=>
    validWins(d[route.mode][key].won,i=>Number.isInteger(i)&&i>=0&&i<route.battles.length));
}

export function recordVictory(d,run){
  if(!d.vault.developer)return;
  if(run.mode==='story')include(d.story.won,[ids[run.index]]);
  else include(d[run.mode][run.route].won,[run.index]);
}

export function earnedChapters(key,track){
  const route=journeys[key];
  return route.chapters.map((_,i)=>route.battles.every((battle,index)=>battle.chapter!==i||track.won.includes(index)));
}
