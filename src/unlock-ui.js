import {content,isBird,requirements} from './unlocks.js';

const $=id=>document.getElementById(id);
export const cardArt=(key,large=false)=>isBird(key)?large?key+'-hero.png':'icons/'+key+'.png':'thumbs/'+key+'.png';

export function showCard(key,owned=false){
  const dialog=$('unlockInfo'),bird=isBird(key);
  $('unlockTitle').textContent=content(key).name;
  $('unlockStatus').textContent=(owned?'Unlocked':'Locked')+'  /  '+(bird?'Fighter':'Stage');
  $('unlockArt').src='assets/'+cardArt(key,true);
  $('unlockArt').classList.toggle('arena',!bird);
  $('unlockWays').replaceChildren(...requirements(key).map(text=>{
    const item=document.createElement('li');item.textContent=text;return item;
  }));
  dialog.showModal();
}

// Locked cards stay focusable so keyboard and touch users can read the guide.
export function lockCard(button,key){
  button.classList.add('hasLock');
  button.setAttribute('aria-label',content(key).name+' locked. View unlock requirements');
  button.setAttribute('aria-haspopup','dialog');
  button.append($('lockIcon').content.cloneNode(true));
  button.onclick=()=>showCard(key);
}
