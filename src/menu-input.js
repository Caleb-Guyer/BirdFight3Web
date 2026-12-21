// All focus changes stay inside the game and the topmost open dialog.
const $=id=>document.getElementById(id);
export function activeDialog(){
  return document.activeElement?.closest('dialog[open]')||
    document.querySelector('#settings[open],#confirmExit[open],#unlockInfo[open],#studio[open]')||
    [...document.querySelectorAll('dialog[open]')].at(-1);
}
function choices(root){
  return [...root.querySelectorAll('button:enabled,select:enabled,input:enabled,summary,a[href],[data-scroll-panel]')].filter(el=>
    el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
}
function setFocus(target){
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function adjust(el,sign){
  if(el.tagName==='SELECT'){
    const opts=[...el.options].filter(o=>!o.disabled);
    const i=opts.indexOf(el.selectedOptions[0]);
    if(!opts.length)return;
    el.value=opts[(i+sign+opts.length)%opts.length].value;
  }else if(el.type==='range'){
    if(sign<0)el.stepDown();else el.stepUp();
  }else return false;
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
}
export function navigate(root,action,preferred){
  const items=choices(root),current=document.activeElement;
  if(!items.length)return;
  if(!items.includes(current)){
    setFocus(items.includes(preferred)?preferred:items[0]);
    if(action==='ok'&&items.includes(preferred))preferred.click();
    return;
  }
  // Bumpers can reach every control, even two sliders or selects side by side.
  if(action==='previous'||action==='next'){
    const delta=action==='next'?1:-1;
    setFocus(items[(items.indexOf(current)+delta+items.length)%items.length]);
    return;
  }
  if(action==='ok'){
    if(current.tagName==='SELECT')adjust(current,1);else current.click();
    return;
  }
  const horizontal=action==='left'||action==='right';
  const sign=action==='up'||action==='left'?-1:1;
  if(horizontal&&adjust(current,sign))return;
  if(!horizontal&&current.hasAttribute('data-scroll-panel')){
    const start=current.scrollTop;
    current.scrollTop+=sign*current.clientHeight*.65;
    if(current.scrollTop!==start)return;
  }
  const from=current.getBoundingClientRect();
  let best,cost=Infinity;
  for(const el of items)if(el!==current){
    const to=el.getBoundingClientRect();
    const x=to.x+to.width/2-from.x-from.width/2,y=to.y+to.height/2-from.y-from.height/2;
    const forward=(horizontal?x:y)*sign,side=Math.abs(horizontal?y:x);
    if(forward<4)continue;
    const overlap=horizontal?(from.height+to.height)/2:(from.width+to.width)/2;
    const score=forward+side*.42+Math.max(0,side-overlap)*2;
    if(score<cost){cost=score;best=el;}
  }
  if(!best){
    const i=items.indexOf(current);
    best=items[(i+sign+items.length)%items.length];
  }
  setFocus(best);
}
export function menuInput(action,state,back){
  const dialog=activeDialog();
  if(dialog){
    if(action==='back'){
      if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close();
    }else if(action==='pause'){
      if(dialog.id==='cinema')$('pauseScene').click();
      else if(dialog.id==='studio')$('playReplay').click();
      else if(dialog.id==='pick')$('done').click();
    }else navigate(dialog,action);
    return;
  }
  if(action==='back'){back();return;}
  const paused=state==='pause'||state==='over';
  const first=paused?$('resume'):state==='home'?$('fight'):$('home').querySelector('[data-default]');
  if(action==='pause'){first?.click();return;}
  navigate($(paused?'overlay':'home'),action,first);
}
