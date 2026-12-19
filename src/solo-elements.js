import {lockCard} from './unlock-ui.js';
import {birds,stages} from './catalog.js';
import {imageFor,look,byKey} from './rewards.js';

export function soloElements(profile){
  const getBird=key=>birds.find(b=>b.key===key);
  const getStage=key=>stages.find(s=>s.key===key);
  const image=(source,alt='')=>{const i=new Image();i.alt=alt;i.src='assets/'+source;return i;};
  function picture(key,folder='icons'){
    const i=image(imageFor(look(profile,key),key,folder));
    i.dataset.outfit=key;i.dataset.folder=folder;return i;
  }
  const icon=key=>picture(key);
  function el(tag,css,...kids){
    const n=document.createElement(tag);
    if(css)n.className=css;
    n.append(...kids);return n;
  }
  const block=(css,...kids)=>el('div',css,...kids);
  const note=text=>el('p','note',text);
  const label=text=>el('span','eyebrow',text);
  const heading=text=>el('h2','',text);
  function btn(text,fn,css='smallBtn',id=''){
    const b=el('button',css,text);if(id)b.id=id;b.onclick=fn;return b;
  }
  function buttons(items,selected,action){
    return block('segments',...items.map(item=>{
      const b=btn(item,()=>action(item),'');b.setAttribute('aria-pressed',item===selected);return b;
    }));
  }
  function roster(list,key,onPick,progress){
    const grid=block('soloGrid');
    for(const type of list){
      const b=btn(icon(type),()=>onPick(type),'birdCard');
      b.append(el('span','',getBird(type).name));b.dataset.bird=type;
      if(progress?.records[type])b.append(el('i','',progress.records[type].rank||'★'));
      if(progress?.runs[type])b.append(el('b','',String(progress.runs[type].index+1)));
      if(progress&&!profile.vault.birds.includes(type)&&!progress.runs[type])lockCard(b,type);
      b.setAttribute('aria-pressed',type===key);grid.append(b);
    }
    return grid;
  }
  function lineup(...squads){
    const row=block('squads');
    for(const team of squads)if(team.length){
      const group=block('squad');
      for(const b of team){
        const name=b.title||b.name||getBird(b.type).name;
        const i=b.player?icon(b.type):image(imageFor(byKey.get(b.skinKey),b.type,'icons'));i.alt=name;i.title=name;group.append(i);
      }
      if(row.childElementCount)row.append(el('b','','VS'));
      row.append(group);
    }
    return row;
  }
  return {getBird,getStage,image,picture,icon,el,block,note,label,heading,btn,buttons,roster,lineup};
}
