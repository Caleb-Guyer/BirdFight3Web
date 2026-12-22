import {validRecords} from './fighter-records.js';
import {awards,skins} from './reward-catalog.js';
import {chapterCount,complete} from './adventure.js';
import {birds} from './catalog.js';
import {earnedChapters} from './developer.js';
import {newCollection,validCollection,restoreCollection,birdCards,stageCards,grantCard,owns,isBird} from './unlocks.js';
export {awards,skins};
export const byKey=new Map(skins.map(s=>[s.key,s]));
const keys=new Set(birds.map(b=>b.key));
export const art=(s,folder='icons')=>'vault/'+folder+'/'+s.key.toLowerCase().replaceAll('_','-')+'.png';
export function look(data,key,slot=0){
  const s=byKey.get(data?.vault?.gear[slot]?.[key]);
  return s?.bird===key?s:null;
}
export function imageFor(s,key,folder){
  if(s)return art(s,folder);
  return (folder==='icons'?'icons/':'')+key+(folder==='heroes'?'-hero':'')+'.png';
}
const pools={
  bird:birdCards,stage:stageCards,
  common:['DUNE_FALCON','SUNFLARE_HUMMINGBIRD'],
  uncommon:['MINT_PENGUIN','GLACIER_SHOEBILL'],
  rare:['CITY_PIGEON','CIRCUIT_TITMOUSE','TIDE_VULTURE','FREEMAN_PIGEON','PREMIUM_PIGEON','STOCK_PHOTO_EAGLE','STOCK_PHOTO_TURKEY'],
  epic:['NOIR_PIGEON','SKY_KING_EAGLE','PRISM_RAZORBILL','ECLIPSE_MOCKINGBIRD','MIRAGE_ROADRUNNER'],
  legendary:['NOVA_PHOENIX','AURORA_PELICAN','UMBRA_BAT','SUNFORGE_ROOSTER','LORE_ACCURATE_HUMMINGBIRD','VOID_HERALD_RAVEN'],
  classic:skins.filter(s=>s.tier==='Classic').map(s=>s.key)
};
function pack(name,price,count,weights,coins,feature,color){
  const options=Object.entries(weights).flatMap(([group,weight])=>pools[group].map(key=>({key,weight,group})));
  return {name,price,count,options,coins,feature:byKey.get(feature),color};
}
export const packs=[
  pack('Street',550,1,{common:16,uncommon:10},[[100,30],[160,18]],'DUNE_FALCON','#92d1ff'),
  pack('Rooftop',1100,2,{bird:6,common:12,uncommon:10,rare:8,stage:4},[[180,22],[260,14],[100,8]],'CIRCUIT_TITMOUSE','#59f2bf'),
  pack('Skyline',2100,2,{bird:8,rare:10,epic:8,classic:4,stage:6},[[260,18],[420,12],[100,10]],'PRISM_RAZORBILL','#55acff'),
  pack('Nebula',3400,3,{bird:10,epic:10,legendary:8,classic:5,stage:6},[[420,12],[700,8],[100,12]],'VOID_HERALD_RAVEN','#ca96ff'),
  pack('Ascendant',5700,3,{bird:1,epic:10,legendary:10,classic:6,stage:8},[[600,10],[900,6],[100,12]],'NOVA_PHOENIX','#ffce44')
];
export function newVault(){
  return {version:3,fighters:{},...newCollection(),owned:skins.filter(s=>s.starter).map(s=>s.key),gear:[{},{}],counts:awards.map(()=>0),claimed:[],
    spent:0,opened:0,trials:0,cups:0,runs:{}};
}
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e11;
const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
// The shop's first release counted Still Sky missions for these medals.
// Keep paid claims, wallet and owned outfits. Never convert Story progress
// into an Adventure or Episode clear.
const previousGoals={20:16,21:30,25:1,26:14,27:6};
export function upgradeVault(v){
  if(![1,2].includes(v.version)||!validVault(v,v.version))throw Error('Invalid old wallet');
  if(v.version===1)for(const id of Object.keys(previousGoals).map(Number)){
    v.counts[id]=v.claimed.includes(id)?awards[id].goal:0;
  }
  Object.assign(v,newCollection(),{version:3});
  // Older web builds substituted coins for these cards. Honor those paid
  // claims once, without clawing back coins or reopening a claim.
  for(const id of v.claimed){
    const a=awards[id];
    if(a.bird||a.stage)grantCard(v,a.bird||a.stage);
  }
}
export function validVault(v,version=3){
  const goal=i=>version===1&&previousGoals[i]||awards[i].goal;
  if(v?.version!==version||version===3&&!validCollection(v)||![v.spent,v.opened,v.trials,v.cups].every(valid)||!obj(v.runs))return false;
  if(v.fighters!==undefined&&!validRecords(v.fighters))return false;
  if(!Array.isArray(v.owned)||!v.owned.every(key=>byKey.has(key))||new Set(v.owned).size!==v.owned.length)return false;
  if(!Array.isArray(v.gear)||v.gear.length!==2||!v.gear.every(m=>obj(m)&&Object.entries(m).every(
    ([bird,key])=>v.owned.includes(key)&&byKey.get(key).bird===bird)))return false;
  if(!Array.isArray(v.counts)||v.counts.length!==awards.length||!v.counts.every((n,i)=>valid(n)&&n<=goal(i)))return false;
  if(!Array.isArray(v.claimed)||!v.claimed.every(i=>valid(i)&&awards[i]&&v.counts[i]===goal(i))||new Set(v.claimed).size!==v.claimed.length)return false;
  for(const [k,r] of Object.entries(v.runs)){
    if(!['trial','cup'].includes(k)||r.mode!==k||!keys.has(r.hero)||r.part!=='fight'||!valid(r.index)||r.index>2||
      !valid(r.deaths)||r.deaths>2||r.level!=='normal'||r.intensity!==5||!valid(r.elapsed))return false;
    if(k==='trial'&&r.hero!=='phoenix')return false;
    if(k==='cup'&&(r.opener!==undefined&&!['main-forest','main-battlefield'].includes(r.opener)||
      !Array.isArray(r.bracket)||r.bracket.length!==8>>r.index||r.bracket[0]!==r.hero||
      !r.bracket.every(b=>keys.has(b))||new Set(r.bracket).size!==r.bracket.length))return false;
  }
  return true;
}
export const earned=(v,a)=>v.counts[a.id]>=a.goal;
export const canClaim=(v,a)=>earned(v,a)&&!v.claimed.includes(a.id);
export const unclaimed=v=>awards.filter(a=>canClaim(v,a));
export const available=(v,p)=>p.options.filter(o=>!owns(v,o.key));
export const awardKey=a=>a.bird||a.stage||a.skin;
function give(v,key){
  if(byKey.has(key)){grant(v,key);return {skin:key};}
  grantCard(v,key);
  return isBird(key)?{bird:key}:{stage:key};
}
export const classicKey=bird=>bird==='eagle'?'SKY_KING_EAGLE':bird==='pigeon'?'NOIR_PIGEON':'CLASSIC_SKIN_'+bird.toUpperCase();
function grant(v,key){
  if(byKey.has(key)&&!v.owned.includes(key))v.owned.push(key);
}
export function reconcile(d){
  restoreCollection(d);
  const v=d.vault,story=d.story.cleared.length,clears=Object.keys(d.classic.records),boss=Object.values(d.rush.records);
  const progress=(i,n)=>v.counts[i]=Math.max(v.counts[i],Math.min(awards[i].goal,n));
  for(const s of skins)if(s.starter)grant(v,s.key);
  for(const key of clears)grant(v,classicKey(key));
  const chapters=chapterCount('main',d.adventure.main);
  if(chapters>=5)grant(v,'BEACON_PIGEON');
  if(story===40||complete('main',d.adventure.main))grant(v,'NULL_ROCK_VULTURE');
  if(complete('tempest',d.adventure.tempest))grant(v,'IRONCLAD_PELICAN');
  if(complete('pigeon',d.episodes.pigeon))grant(v,'NOIR_PIGEON');
  // Sky King Eagle is also included in the desktop starting wardrobe.
  if(complete('pelican',d.episodes.pelican))grant(v,'SKY_KING_EAGLE');
  if(v.trials)grant(v,'ASHEN_SOVEREIGN_PHOENIX');
  for(const i of [19,24,28])progress(i,clears.length);
  const won=v.developer?earnedChapters('main',d.adventure.main):null;
  progress(20,+(won?won[1]:chapters>=2));progress(21,won?won.filter(Boolean).length:chapters);
  for(const [index,key] of ['pigeon','bat','pelican'].entries()){
    const track=d.episodes[key];
    progress(25+index,+(v.developer?earnedChapters(key,track).every(Boolean):complete(key,track)));
  }
  progress(34,v.developer?d.story.won.length:story);
  // Every web release has paid the finale bonus immediately. Older saves
  // may lack its receipt. Developer access alone never paid this reward.
  if(!v.developer&&story===40&&!v.claimed.includes(34))v.claimed.push(34);
  progress(22,boss.length);
  progress(23,+boss.some(b=>b.ex||b.perfect||b.rank==='S'));
  progress(29,v.cups);
  progress(35,+Object.values(d.daily?.days||{}).some(day=>day.bonusBird));
}
export function howToGet(s){
  const hints=[];
  if(s.starter)return 'Available from the start.';
  if(s.key===classicKey(s.bird))hints.push('Clear Classic with '+birds.find(b=>b.key===s.bird).name+'.');
  if(s.key==='NOIR_PIGEON')hints.push('Complete the Pigeon Episode.');
  if(s.key==='BEACON_PIGEON')hints.push('Complete Main Adventure Chapter 5, Signal of the Beacon.');
  if(s.key==='NULL_ROCK_VULTURE')hints.push('Complete Main Adventure Chapter 9, Sky of All Wings, or finish The Still Sky.');
  if(s.key==='IRONCLAD_PELICAN')hints.push('Finish Tempest Run.');
  if(s.key==='ASHEN_SOVEREIGN_PHOENIX')hints.push('Clear the Ashfall Trial in Challenges.');
  const rewards=awards.filter(a=>a.skin===s.key);
  if(rewards.length)hints.push('Claim '+rewards.map(a=>a.name).join(' or ')+'.');
  const sources=packs.filter(p=>p.options.some(o=>o.key===s.key));
  if(sources.length)hints.push('Found in '+sources.map(p=>p.name).join(', ')+ (sources.length===1?' pack.':' packs.'));
  return hints.join(' ');
}
function weighted(rows,rng){
  let roll=rng()*rows.reduce((sum,[,weight])=>sum+weight,0);
  for(const [value,weight] of rows)if((roll-=weight)<0)return value;
  return rows.at(-1)[0];
}
export function buy(d,packId,rng=Math.random){
  const p=packs[packId],v=d.vault;
  if(!p||!Number.isInteger(packId)||!v.developer&&d.coins<p.price||!available(v,p).length)return null;
  if(!v.developer){d.coins-=p.price;v.spent+=p.price;}
  v.opened++;
  const rewards=[];
  for(let i=0;i<p.count;i++){
    let choices=available(v,p);
    const guaranteed=p.name==='Ascendant'&&i===0;
    if(guaranteed){
      const group=choices.some(o=>o.group==='bird')?'bird':'legendary';
      choices=choices.filter(o=>o.group===group);
    }else if(p.name==='Ascendant')choices=choices.filter(o=>o.group!=='bird');
    if(choices.length){
      const key=weighted(choices.map(o=>[o.key,o.weight]),rng);
      rewards.push(give(v,key));
    }else{
      const coins=guaranteed?300:weighted(p.coins,rng);
      d.coins+=coins;rewards.push({coins});
    }
  }
  return rewards;
}
export function claim(d,id){
  const v=d.vault,rewards=[];
  for(const a of unclaimed(v)){
    if(id!=='all'&&id!==a.id)continue;
    v.claimed.push(a.id);
    const key=awardKey(a);
    if(key&&!owns(v,key))rewards.push(give(v,key));
    else{d.coins+=a.coins;rewards.push({coins:a.coins});}
  }
  return rewards.length?rewards:null;
}
export function equip(d,slot,bird,key){
  const v=d.vault;
  if(![0,1].includes(slot)||!keys.has(bird))return false;
  if(!key)delete v.gear[slot][bird];
  else if(v.owned.includes(key)&&byKey.get(key).bird===bird)v.gear[slot][bird]=key;
  else return false;
  return true;
}
