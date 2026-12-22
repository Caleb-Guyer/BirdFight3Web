import {routes} from './adventure-data.js';

export const routeModes={adventure:['main','tempest'],episodes:['pigeon','bat','pelican']};
export const isJourney=mode=>Object.hasOwn(routeModes,mode);
export const journeys={};
for(const [key,route] of Object.entries(routes)){
  const battles=route.chapters.flatMap((chapter,c)=>chapter.battles.map((battle,b)=>({
    ...battle,chapter:c,battle:b,end:b===chapter.battles.length-1
  })));
  journeys[key]={...route,battles};
}
export function newRoutes(mode){
  const bucket={last:routeModes[mode][0]};
  for(const key of routeModes[mode]){
    bucket[key]={cleared:0,selected:0,hero:journeys[key].hero,level:'normal',runs:{}};
  }
  return bucket;
}
export const chapterCount=(key,track)=>journeys[key].battles.slice(0,track.cleared).filter(b=>b.end).length;
export const complete=(key,track)=>track.cleared===journeys[key].battles.length;

// A route's recruits follow from its uninterrupted sequence of wins. Replays
// can use the current flock, subject to the original battle restrictions.
function flock(key,track,vault){
  const route=journeys[key],cards=key==='main'&&vault?vault.mainBirds:[];
  if(vault?.developer&&route.mode==='adventure')return [route.hero,...vault.birds.filter(b=>b!==route.hero)];
  const recruits=route.battles.slice(0,track.cleared).map(b=>b.recruit).filter(Boolean);
  return [...new Set([route.hero,...recruits,...cards])];
}
export function choices(key,track,index,vault){
  const e=journeys[key].battles[index];
  if(e.required)return [e.required];
  return flock(key,track,vault).filter(bird=>!e.allowed||e.allowed.includes(bird));
}
export function routePages(r){
  const route=journeys[r.route],e=route.battles[r.index],chapter=route.chapters[e.chapter];
  const narration=(subtitle,text)=>[{left:r.hero,right:e.enemies.at(-1).type,title:'Narrator',subtitle,text}];
  if(r.mode==='episodes'){
    if(r.part==='intro')return narration('Episode briefing',route.opening);
    if(r.part==='lose')return narration('Defeat','You were knocked out in '+e.title+'.');
    if(r.part==='win'){
      const next=route.battles[r.index+1];
      if(r.repeat)return narration('Replay Complete',next?'Chapter clear. Choose another unlocked chapter or return to episodes.':
        'Chapter clear. Episode is already complete, so this was a replay victory.');
      return next?narration('Victory','You won the duel.\nNext chapter: '+next.title+' ('+next.enemies.map(b=>b.title).join(' & ')+').'):
        narration('Episode Complete','Episode clear. A new achievement reward is now waiting in Achievements.');
    }
  }
  const subtitle={intro:chapter.title,pre:e.title,win:'Victory',lose:'Defeat',outro:'Chapter complete'}[r.part];
  const lines=r.part==='intro'||r.part==='outro'?chapter[r.part]:e[r.part];
  return lines.map(line=>({...line,subtitle}));
}
const number=(v,limit)=>Number.isInteger(v)&&v>=0&&v<=limit;
const levelOK=(mode,l)=>l==='normal'||mode==='adventure'&&['easy','hard'].includes(l);
export function validRoutes(mode,bucket,vault){
  if(!routeModes[mode].includes(bucket?.last))return false;
  for(const key of routeModes[mode]){
    const t=bucket[key],route=journeys[key],max=route.battles.length;
    if(!number(t?.cleared,max)||!number(t.selected,Math.min(max-1,t.cleared))||
       !levelOK(mode,t.level)||!flock(key,t,vault).includes(t.hero)||
       !t.runs||Array.isArray(t.runs)||typeof t.runs!=='object')return false;
    for(const [id,r] of Object.entries(t.runs)){
      if(r?.route!==key||r.mode!==mode||String(r.index)!==id||!number(r.index,Math.min(t.cleared,max-1))||
        !levelOK(mode,r.level)||!choices(key,t,r.index,vault).includes(r.hero)||r.phase!==0||r.echo!==0||r.intensity!==5)return false;
      const e=route.battles[r.index],won=r.part==='win'||r.part==='outro';
      if(!['intro','pre','fight','win','lose','outro'].includes(r.part)||typeof r.repeat!=='boolean'||
        (r.repeat||won?r.index>=t.cleared:r.index!==t.cleared&&!vault?.developer))return false;
      if(r.part==='intro'&&(e.battle!==0||mode==='episodes'&&r.index!==0)||
        r.part==='outro'&&(!e.end||mode!=='adventure')||
        !number(r.line,r.part==='fight'?0:routePages(r).length-1))return false;
    }
  }
  return true;
}

export function beginRoute(data,key,index,hero,level){
  if(!Object.hasOwn(journeys,key))throw Error('Unknown route');
  const route=journeys[key],mode=route.mode,bucket=data[mode],t=bucket[key];
  if(!number(index,Math.min(t.cleared,route.battles.length-1)))throw Error('Locked battle');
  if(key==='bat'&&!data.vault.birds.includes('bat'))throw Error('Locked episode');
  const allowed=choices(key,t,index,data.vault);
  hero??=allowed.includes(t.hero)?t.hero:allowed[0];level??=t.level;
  if(!allowed.includes(hero)||!levelOK(mode,level))throw Error('Invalid fighter or difficulty');
  const intro=mode==='episodes'?index===0:route.battles[index].battle===0;
  const r={mode,route:key,index,hero,level,part:intro?'intro':'pre',line:0,repeat:index<t.cleared,
    phase:0,echo:0,intensity:5};
  bucket.last=key;t.selected=index;t.hero=hero;t.level=level;t.runs[index]=r;
  return r;
}
export function resolveRoute(data,r,won){
  const track=data[r.mode][r.route];
  if(won&&r.index===track.cleared)track.cleared++;
  r.part=won?'win':'lose';r.line=0;
}
export function turnRoute(data,r){
  const track=data[r.mode][r.route],route=journeys[r.route],e=route.battles[r.index];
  const next={intro:'pre',pre:'fight',lose:'fight',win:!r.repeat&&e.end&&r.mode==='adventure'?'outro':null};
  r.line=0;r.part=next[r.part]||'done';
  if(r.part==='done'){
    delete track.runs[r.index];
    track.selected=r.repeat?r.index:Math.min(r.index+1,route.battles.length-1);
  }
}
