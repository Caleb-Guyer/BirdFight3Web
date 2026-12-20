export const $=id=>document.getElementById(id);
export function element(tag,cls='',text=''){
  const el=document.createElement(tag);
  el.className=cls;el.textContent=text;
  return el;
}
export function button(label,action,primary=false){
  const el=element('button','labBtn'+(primary?' goldBtn':''),label);
  el.onclick=()=>action(el);return el;
}
export function image(src){
  const el=element('img');
  el.alt='';el.src='assets/'+src;return el;
}
export function tabs(ids,current){
  for(const id of ids)$(id).setAttribute('aria-pressed',String(id===current));
}
export function note(id,text){
  const el=$(id);
  el.hidden=!text;
  if(el.textContent!==text)el.textContent=text;
}
