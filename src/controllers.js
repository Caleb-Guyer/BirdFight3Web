import {bits,menuButton} from './settings.js';
import {AIM_UP,AIM_DOWN} from './match.js';

const inputBits=[...bits,AIM_UP,AIM_DOWN];
const stickDeadzone=7849/32767,menuThreshold=16000/32767,triggerThreshold=30/255;
export function tokens(pad,threshold=stickDeadzone){
  const out=new Set();
  for(let i=0;i<Math.min(pad.buttons.length,64);i++){
    const b=pad.buttons[i];
    if(b?.pressed||b?.value>(i===6||i===7?triggerThreshold:.5))out.add('b'+i);
  }
  for(let i=0;i<Math.min(pad.axes.length,16);i++){
    const value=pad.axes[i];
    if(Math.abs(value)>=threshold)out.add('x'+i+(value>0?'+':'-'));
  }
  return out;
}
export function padMask(config,down){
  const chord=config.layout!==0&&down.has('b8')&&down.has('b9');
  let mask=0;
  for(const [action,row] of config.buttons.entries()){
    if(row.some(t=>t==='chord'?chord:down.has(t)&&!(chord&&(t==='b8'||t==='b9'))))mask|=inputBits[action];
  }
  return mask;
}
function menuKeys(config,pad){
  const down=tokens(pad,menuThreshold);
  const keys=new Set();
  for(const [i,name] of ['up','down','left','right'].entries()){
    if(down.has('b'+(12+i))||down.has(['x1-','x1+','x0-','x0+'][i]))keys.add(name);
  }
  if(down.has('b0')||down.has(config.layout===1?'b1':config.layout===2?'b3':'b0'))keys.add('ok');
  if(down.has(config.layout===1?'b8':'b1')||config.layout===2&&down.has('b4'))keys.add('back');
  if(down.has(menuButton(config.layout)))keys.add('pause');
  if(!config.layout){
    if(down.has('b4'))keys.add('previous');
    if(down.has('b5'))keys.add('next');
  }
  return keys;
}

// Explicit seats reserve their port even while disconnected. Auto seats use
// the remaining pads, giving local humans priority over CPU seats.
export function allocate(config,pads,human){
  const order=[0,1,2,3].sort((a,b)=>Number(human[b])-Number(human[a]));
  const ports=config.map(p=>/^\d$/.test(p.port)?Number(p.port):null);
  const free=pads.filter(p=>!ports.includes(p.index)).map(p=>p.index);
  for(const i of order)if(config[i].port==='auto')ports[i]=free.shift()??null;
  return ports.map(port=>pads.find(p=>p.index===port)||null);
}

const empty=()=>({pad:null,down:new Set(),keys:new Set(),mask:0,muted:new Set(),repeat:0});
export class Controllers{
  constructor(settings,getPads){
    this.settings=settings;this.getPads=getPads;
    this.seats=Array.from({length:4},empty);
    this.supported=!!getPads;this.connected=[];
  }
  clear(){
    for(const s of this.seats){
      s.mask=0;
      // Do not transfer a held menu button into a newly started match.
      s.muted=new Set(s.down);
    }
  }
  poll(now,human=[true,true,true,true]){
    let pads=[];
    if(this.getPads)try{
      pads=Array.from(this.getPads()).filter(p=>p&&p.connected!==false).slice(0,4);
      this.supported=true;
    }catch{this.supported=false;}
    this.connected=pads;
    const seats=allocate(this.settings.pads,pads,human);
    return seats.map((pad,i)=>{
      const previous=this.seats[i],cfg=this.settings.pads[i];
      const changed=previous.pad?.index!==pad?.index||previous.pad?.id!==pad?.id;
      const s=changed?empty():previous;
      const down=pad?tokens(pad):new Set(),keys=pad?menuKeys(cfg,pad):new Set();
      const presses=[...down].filter(t=>!s.down.has(t));
      const nav=[...keys].filter(k=>!s.keys.has(k));
      const freshNav=nav.length>0;
      if(freshNav)s.repeat=now+350;
      else if(now>=s.repeat){
        for(const k of keys)if(['up','down','left','right'].includes(k))nav.push(k);
        s.repeat=now+110;
      }
      const active=new Set(down);
      for(const token of s.muted){
        if(down.has(token))active.delete(token);else s.muted.delete(token);
      }
      const mask=padMask(cfg,active);
      const edges=mask&~s.mask;
      this.seats[i]={pad,keys,down,mask,muted:s.muted,repeat:s.repeat};
      return {player:i,mask,edges,presses,nav,freshNav,changed,lost:changed&&!!previous.pad};
    });
  }
}
