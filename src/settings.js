import {LEFT,RIGHT,UP,ATTACK,SPECIAL,GRAB,DOWN,CYCLE,TAUNT} from './match.js';

export const settingsKey='birdfight3-web.settings.v1';
export const actions=['Left','Right','Jump','Attack','Special','Grab','Block / fast fall','Cycle taunt','Taunt'];
export const bits=[LEFT,RIGHT,UP,ATTACK,SPECIAL,GRAB,DOWN,CYCLE,TAUNT];
export const fpsCaps=[30,60,90,120,144,0];
export const keyDefaults=[
  ['KeyA','KeyD','KeyW','Space','Shift','KeyR','KeyS','KeyQ','KeyE'],
  ['ArrowLeft','ArrowRight','ArrowUp','Enter','Slash','Backspace','ArrowDown','Numpad1','Numpad4'],
  ['KeyF','KeyH','KeyT','KeyY','KeyU','KeyN','KeyG','Numpad2','Numpad5'],
  ['KeyJ','KeyL','KeyI','KeyO','KeyP','Semicolon','KeyK','Numpad3','Numpad6']
];
export const layouts=['Standard','Sideways','Nunchuk'];
export const padActions=[...actions,'Aim up','Aim down'];
export const padDefaults=[
  [['x0-','b14'],['x0+','b15'],['b0'],['b2'],['b1','b7'],['b5'],['b4','b6'],['b3'],['b8'],['x1-','b12'],['x1+','b13']],
  [['b14'],['b15'],['b0','b12'],['b1'],['b2'],['b9'],['b13'],['b8'],['chord'],['x1-'],['x1+']],
  [['x0-','b14'],['x0+','b15'],['b3','b12'],['b0'],['b1'],['b9'],['b4','b13'],['b8'],['chord'],['x1-'],['x1+']]
];
const names={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Slash:'/',Semicolon:';',Period:'.',Comma:',',
  Quote:"'",Backquote:'`',Minus:'-',Equal:'=',Backslash:'\\',BracketLeft:'[',BracketRight:']',CapsLock:'Caps Lock'};
export const physicalKey=code=>code==='ShiftLeft'||code==='ShiftRight'?'Shift':code;
export const keyName=code=>names[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ');
export const keyOK=key=>typeof key==='string'&&(/^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal|Enter|Equal)|F([12]|1[3-9]|2[0-4])|Space|Enter|Backspace|Shift|PageUp|PageDown|Home|End|Insert|Delete|IntlBackslash|IntlRo|IntlYen)$/.test(key)||Object.hasOwn(names,key));
export const tokenOK=t=>typeof t==='string'&&/^(b([0-9]|[1-5][0-9]|6[0-3])|x(\d|1[0-5])[+-]|chord)$/.test(t);
export const menuButton=layout=>layout?'b16':'b9';
export const padName=(token,layout=0)=>{
  if(!token)return 'Add';
  if(token==='chord')return '+ and −';
  const standard=['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','Home'];
  const buttons=layout===1?['2','1','Skill','Button 3']:layout===2?['A','B','Button 2','C','Z']:[];
  if(layout){buttons[8]='−';buttons[9]='+';}
  const axes={'x0-':'Stick ←','x0+':'Stick →','x1-':'Stick ↑','x1+':'Stick ↓'};
  if(token[0]==='x')return axes[token]||'Axis '+token.slice(1);
  const i=Number(token.slice(1));
  return buttons[i]||standard[i]||'Button '+i;
};
const freshPad=()=>({port:'auto',layout:0,buttons:structuredClone(padDefaults[0])});
export function defaults(){
  return {music:100,sfx:100,muted:false,brightness:50,fullscreen:false,shake:true,particles:true,ambient:true,
    fps:60,keys:structuredClone(keyDefaults),pads:Array.from({length:4},freshPad)};
}
const percent=v=>Number.isInteger(v)&&v>=0&&v<=100;
const unique=list=>new Set(list).size===list.length;
function validPad(p){
  return p&&['auto','off','0','1','2','3'].includes(p.port)&&[0,1,2].includes(p.layout)&&
    Array.isArray(p.buttons)&&p.buttons.length===padActions.length&&p.buttons.every((pair,i)=>
      Array.isArray(pair)&&pair.length>=1&&pair.length<=2&&pair.every(t=>tokenOK(t)&&t!==menuButton(p.layout)&&
        (t!=='chord'||p.layout&&i===8)))&&unique(p.buttons.flat());
}

export function restore(raw){
  const d=defaults();
  if(!raw||typeof raw!=='object')return d;
  for(const k of ['music','sfx','brightness'])if(percent(raw[k]))d[k]=raw[k];
  for(const k of ['shake','particles','ambient','fullscreen','muted'])if(typeof raw[k]==='boolean')d[k]=raw[k];
  // Older saves and backup exports predate the shared update acknowledgment.
  if(typeof raw.lastSeenUpdateSplashKey==='string'&&/^[A-Z0-9_]{1,80}$/.test(raw.lastSeenUpdateSplashKey))
    d.lastSeenUpdateSplashKey=raw.lastSeenUpdateSplashKey;
  if(fpsCaps.includes(raw.fps))d.fps=raw.fps;
  const keys=raw.keys;
  if(Array.isArray(keys)&&keys.length===4&&keys.every(row=>Array.isArray(row)&&row.length===actions.length&&row.every(keyOK))&&unique(keys.flat()))
    d.keys=structuredClone(keys);
  const used=new Set();
  for(let i=0;i<4;i++){
    const p=raw.pads?.[i];
    if(!validPad(p))continue;
    if(used.has(p.port))continue;
    if(!isNaN(Number(p.port)))used.add(p.port);
    d.pads[i]={layout:p.layout,port:p.port,buttons:structuredClone(p.buttons)};
  }
  return d;
}

export class Preferences{
  constructor(storage){
    this.storage=storage;
    this.data=defaults();
    try{
      const raw=storage.getItem(settingsKey);
      if(raw)this.data=restore(JSON.parse(raw));
      else this.data.muted=storage.getItem('bf3-muted')==='yes';
      this.saved=true;
    }catch{this.saved=false;}
  }
  save(){
    try{this.storage.setItem(settingsKey,JSON.stringify(this.data));this.saved=true;}
    catch{this.saved=false;}
    return this.saved;
  }
  bindKey(player,action,key){
    if(!keyOK(key))return false;
    const rows=this.data.keys,previous=rows[player][action];
    for(const row of rows){
      const index=row.indexOf(key);
      if(index!==-1)row[index]=previous;
    }
    rows[player][action]=key;
    this.save();return true;
  }
  bindButton(player,action,which,token){
    const p=this.data.pads[player],rows=p.buttons;
    if(!tokenOK(token)||token==='chord'||token===menuButton(p.layout))return false;
    const old=rows[action][which];
    if(old==='chord')return false;
    if(rows[action].includes(token))return old===token;
    for(const pair of rows){
      const i=pair.indexOf(token);
      if(i<0)continue;
      if(old)pair[i]=old;
      else if(pair.length>1)pair.splice(i,1);
      else return false;
    }
    rows[action][which]=token;
    this.save();return true;
  }
  setPort(player,port){
    const pads=this.data.pads;
    const other=pads.find(p=>p.port===port);
    if(other&&port!=='auto'&&port!=='off')other.port=pads[player].port;
    pads[player].port=port;this.save();
  }
  setLayout(player,layout){
    const p=this.data.pads[player];
    p.layout=layout;p.buttons=structuredClone(padDefaults[layout]);this.save();
  }
  resetControls(){
    const {keys,pads}=defaults();
    Object.assign(this.data,{keys,pads});this.save();
  }
}

// The original web shortcuts remain aliases only when they cannot steal a
// human player's remapped action. Physical key codes are layout-independent.
export function keyMaps(data,human=[true,true,true,true]){
  const maps=data.keys.map(row=>Object.fromEntries(row.map((k,i)=>[k,bits[i]])));
  const used=key=>maps.some((row,i)=>human[i]&&row[key]);
  if(!used('KeyT')&&maps[0].KeyE===TAUNT)maps[0].KeyT=TAUNT;
  if(!used('Period')&&maps[1].Numpad4===TAUNT)maps[1].Period=TAUNT;
  return maps;
}

export function promptNames(data,index,device){
  if(device==='touch')return ['←','→','↑','Hit','Skill','Grab','↓','Cycle','Taunt'];
  const pad=data.pads[index];
  if(device==='pad')return pad.buttons.map(row=>row.map(t=>padName(t,pad.layout)).join(' / '));
  return data.keys[index].map(keyName);
}
export function movePrompts(data,index,device){
  const [left,right,jump,,special,,block,,,up,down]=promptNames(data,index,device);
  return [special,left+' or '+right+' + '+special,(up||jump)+' + '+special,(down||block)+' + '+special,'Full meter + '+special];
}
