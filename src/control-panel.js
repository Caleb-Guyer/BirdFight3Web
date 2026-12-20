import {$,element,button,note} from './workshop.js';
import {actions,padActions,keyName,padName,layouts,menuButton,physicalKey,promptNames} from './settings.js';

function picker(text,id,options,value,change){
  const label=element('label','labField');
  const select=element('select');select.id=id;
  for(const [k,name] of options)select.add(new Option(name,k));
  select.value=value;select.onchange=()=>change(select.value);
  label.append(element('span','labSub',text),select);return label;
}

export function refreshGuide(data,device,player){
  const rows=document.querySelector('#guide table tbody').rows;
  for(let i=0;i<4;i++){
    const [left,right,jump,attack,special,grab,block,cycle,taunt]=promptNames(data,i,device==='pad'?'pad':'keys');
    const pair=device==='pad'?left+'  ·  '+right:left+' '+right;
    for(const [j,v] of [pair,jump,attack,special,block,grab,cycle,taunt].entries())rows[j].cells[i+1].textContent=v;
  }
  $('pauseHelp').firstElementChild.textContent=device==='pad'?(data.pads[player].layout?'Home':'Menu / Start'):'Esc';
}

export function controlsPage(prefs,pads,hooks){
  const data=prefs.data;
  let device='keys',player=0,capture=null;
  const body=$('optionsBody');
  function status(text){
    const el=$('bindingStatus');
    if(el&&el.textContent!==text)el.textContent=text;
  }
  function cancel(){
    if(!capture)return false;
    const btn=capture.btn;
    btn.classList.remove('listening');btn.textContent=capture.old;
    capture=null;status('Remapping canceled.');return true;
  }
  function redraw(id,message=''){
    const top=body.scrollTop;
    capture=null;
    hooks.changed();
    render();
    body.scrollTop=top;
    $(id)?.focus({preventScroll:true});
    if(message)status(message);
  }
  function listen(btn,action,which){
    if(capture?.btn===btn){cancel();return;}
    cancel();
    capture={action,which,btn,old:btn.textContent};
    btn.classList.add('listening');btn.textContent=device==='keys'?'Press key…':'Press input…';
    status('P'+(player+1)+' · '+padActions[action]+'  /  '+(device==='keys'?'Press a key. Esc cancels.':'Press a button or tilt a stick. Esc or the pause button cancels.'));
  }
  function keyboard(event){
    if(!capture)return false;
    event.preventDefault();
    if(event.repeat)return true;
    const key=physicalKey(event.code);
    if(key==='Escape'){cancel();return true;}
    if(device!=='keys')return true;
    const {action,btn}=capture;
    if(event.metaKey||event.ctrlKey||event.altKey||!prefs.bindKey(player,action,key)){
      status('That key is reserved or unavailable. Press another key or Esc.');return true;
    }
    redraw(btn.id,actions[action]+' is now '+keyName(key)+'.');
    return true;
  }
  function controller(events){
    if(!capture)return false;
    const e=events[player];
    if(device==='keys'){
      if(events.some(ev=>ev.nav.includes('back')))cancel();
      return true;
    }
    // A second controller can cancel a capture for a disconnected seat.
    if(events.some(ev=>ev.nav.includes('pause')||ev!==e&&ev.nav.includes('back'))){cancel();return true;}
    const token=e.presses[0];
    if(!token||token===menuButton(data.pads[player].layout))return true;
    const {action,which,btn}=capture;
    if(!prefs.bindButton(player,action,which,token)){
      status('That input is already in use. Choose a different input or replace the main binding.');
      return true;
    }
    redraw(btn.id,padActions[action]+' is now '+padName(token,data.pads[player].layout)+'.');
    return true;
  }
  function live(){
    if(!$('padStatus'))return;
    const seat=pads.seats[player],p=data.pads[player];
    const text=!pads.supported?'Gamepad access is unavailable. Keyboard and touch still work.':
      p.port==='off'?'Controller input is off for this player.':
      seat.pad?'Port '+(seat.pad.index+1)+' · '+seat.pad.id+(seat.pad.mapping==='standard'?'':'  ·  Check the button mapping'):
      'Waiting for a controller. Connect it to your device and press a button.';
    note('padStatus',text);
    for(const el of body.querySelectorAll('[data-token]')){
      const t=el.dataset.token;
      el.classList.toggle('pressedNow',t==='chord'?seat.down.has('b8')&&seat.down.has('b9'):seat.down.has(t));
    }
  }
  function render(start){
    if(start){
      player=start.player;device=start.device==='pad'?(data.pads[player].layout?'wii':'pad'):'keys';
    }
    capture=null;body.replaceChildren();
    const head=element('div','bindingHead'),types=element('div','labRow'),players=element('div','labRow');
    for(const [key,title] of [['keys','Keyboard'],['pad','Controller'],['wii','Wii Remote']]){
      const tab=button(title,btn=>{device=key;redraw(btn.id);},device===key);
      tab.id='device-'+key;tab.setAttribute('aria-pressed',device===key);types.append(tab);
    }
    for(let i=0;i<4;i++){
      const tab=button('P'+(i+1),btn=>{player=i;redraw(btn.id);},player===i);
      tab.id='bindPlayer'+i;tab.setAttribute('aria-pressed',i===player);players.append(tab);
    }
    head.append(types,players);body.append(head);
    const p=data.pads[player];
    const controls=element('div','deviceFields');
    if(device!=='keys'){
      const ports=[['auto','Automatic'],['off','Disabled'],...Array.from({length:4},(_,i)=>[i,'Port '+(i+1)])];
      controls.append(picker('Controller','padPort',ports,p.port,v=>{prefs.setPort(player,v);redraw('padPort');}));
      controls.append(picker('Wii Remote mode','padLayout',layouts.map((s,i)=>[i,i?s:'Off · Standard pad']),p.layout,v=>{
        prefs.setLayout(player,Number(v));redraw('padLayout','Loaded the default '+layouts[v]+' controls for P'+(player+1)+'.');
      }));
      const state=element('span','labNote');state.id='padStatus';controls.append(state);
      body.append(controls);
      if(device==='wii'||p.layout)body.append(element('p','labNote',
        'Use a gamepad adapter for Sideways or Nunchuk. Choose the mode, then match each button to your adapter. Map shake or twist to a button. Press + and − together to taunt. Home pauses.'));
      else body.append(element('p','labNote','In menus, use the stick or D-pad to move, A to select and B to go back. LB and RB cycle through controls. Menu pauses a fight.'));
    }
    const info=element('p','labNote',device==='keys'?
      'Choose an action and press a key. A key used by another action swaps places, even across players.':
      'Choose a binding, then press a button or tilt a stick. The current inputs light up here.');
    info.id='bindingStatus';info.setAttribute('role','status');body.append(info);
    const grid=element('div','bindingGrid');
    const names=device==='keys'?actions:padActions;
    for(const [action,name] of names.entries()){
      const row=element('div','bindRow');row.append(element('span','',name));
      const pair=device==='keys'?[data.keys[player][action]]:p.buttons[action];
      const count=device==='keys'||pair[0]==='chord'?1:2;
      for(let which=0;which<count;which++){
        const token=pair[which],text=device==='keys'?keyName(token):padName(token,p.layout);
        const btn=button(text,el=>listen(el,action,which));
        btn.id='bind-'+action+'-'+which;
        btn.setAttribute('aria-label','P'+(player+1)+' '+name+(which?' alternate':'')+' · '+text);
        btn.disabled=token==='chord';
        if(device!=='keys'&&token)btn.dataset.token=token;
        if(!token)btn.classList.add('addBinding');
        row.append(btn);
        if(which&&token){
          const remove=button('×',()=>{pair.pop();prefs.save();redraw(btn.id);});
          remove.setAttribute('aria-label','Remove alternate '+name);row.append(remove);
        }
      }
      grid.append(row);
    }
    body.append(grid);
    const footer=element('div','labRow bindingFoot');
    if(device!=='keys'){
      const reset=button('Reset P'+(player+1)+' pad',()=>{prefs.setLayout(player,p.layout);redraw('device-'+device,'Controller bindings restored.');});
      footer.append(reset);
    }
    const reset=button('Reset controls',()=>{
      const yes=button('Restore defaults',()=>{prefs.resetControls();redraw('resetControls','Restored keyboard and controller defaults.');},true);
      footer.replaceChildren(element('span','','Reset all four players?'),yes,button('Cancel',()=>redraw('resetControls')));
      footer.lastElementChild.focus();
    });
    reset.id='resetControls';footer.append(reset);body.append(footer);live();
  }
  return {render,live,keyboard,controller,cancel,get listening(){return !!capture;}};
}
