import {Journal,SAVE_KEY} from './progress.js';
import {settingsKey,Preferences,restore} from './settings.js';
import {lessons,saveKey as badgeKey} from './academy.js';
import {birds} from './catalog.js';
import {BackupShelf} from './backups.js';

export const profileKey='birdfight3-web.profiles.v1';
const format='BirdFight3Web',version=1;
const localKeys=[SAVE_KEY,badgeKey,settingsKey,'bf3-muted'];
const empty={getItem:()=>null};
const unique=items=>new Set(items).size===items.length;
const date=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
const text=s=>typeof s==='string'&&s.length>0;
const activeOf=save=>save.profiles.find(p=>p.id===save.active);
function nameFor(value,number){
  return Array.from(value.trim()).slice(0,40).join('').trim()||'Profile '+number;
}
function freshProfile(id,name){
  const now=Date.now();
  return {id,name,created:now,updated:now,progress:new Journal(empty).data,badges:[],history:[]};
}
function same(a,b){
  if(a===b)return true;
  return !!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&
    Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
function validHistory(rows){
  return Array.isArray(rows)&&rows.length<=20&&rows.every(r=>
    text(r.id)&&date(r.date)&&[r.mode,r.stage,r.winner].every(text)&&typeof r.detail==='string'&&
    Number.isSafeInteger(r.frames)&&r.frames>=0&&Number.isSafeInteger(r.coins)&&
    Array.isArray(r.fighters)&&r.fighters.length&&r.fighters.every(f=>
      birds.some(b=>b.key===f.key)&&[f.name,f.tag,f.bird].every(text)&&typeof f.won==='boolean'&&
      [f.stocks,f.percent,f.damage,f.kos,f.falls].every(Number.isFinite)&&
      (f.team==null||Number.isSafeInteger(f.team))&&(f.hp==null||Number.isFinite(f.hp))))&&
    unique(rows.map(r=>r.id));
}
function validProfile(p){
  if(!text(p.id)||!text(p.name)||p.name!==nameFor(p.name,1)||!date(p.created)||!date(p.updated)||
    !Array.isArray(p.badges)||!unique(p.badges)||!p.badges.every(id=>lessons.some(l=>l.id===id))||
    !validHistory(p.history))return false;
  const book=new Journal({getItem:()=>JSON.stringify(p.progress)});
  // A file must include every mode. The ordinary single-save reader can
  // recover missing fields, which would silently lose data during import.
  return book.status==='saved'&&Object.keys(book.data).every(k=>Object.hasOwn(p.progress,k))&&
    same(book.data.daily,p.progress.daily)&&same(book.data.flock,p.progress.flock);
}
export function readSave(raw){
  try{
    const data=JSON.parse(raw);
    if(data.format===format&&data.version===version&&Array.isArray(data.profiles)&&
      data.profiles.every(validProfile)&&unique(data.profiles.map(p=>p.id))&&activeOf(data)&&
      same(data.settings,restore(data.settings)))return data;
  }catch{}
  throw Error('Invalid or unsupported Bird Fight 3 Web save. Choose a complete web export.');
}

// Until the first profile edit, keep using the existing keys and match library.
// Promotion and all later writes replace one key, never a partially switched save.
export class ProfileStore{
  constructor(disk,shelf=new BackupShelf()){
    this.disk=disk;this.shelf=shelf;
    this.first=freshProfile('first','Profile 1');
    try{
      this.raw=disk.getItem(profileKey);
      if(this.raw!==null)this.data=readSave(this.raw);
      else this.baseline=this.legacyKeys();
    }catch(e){this.failure=e;}
  }
  get managed(){return !!this.data;}
  get active(){return this.data?activeOf(this.data):this.first;}
  legacyKeys(){return JSON.stringify(localKeys.map(key=>this.disk.getItem(key)));}
  check(){
    if(this.failure)throw this.failure;
    if(this.disk.getItem(profileKey)!==this.raw||(!this.managed&&this.baseline!==this.legacyKeys()))
      throw Error('Your save changed in another tab. Reload before continuing.');
  }
  getItem(key){
    this.check();
    if(!this.managed)return this.disk.getItem(key);
    if(key===settingsKey)return JSON.stringify(this.data.settings);
    if(key===SAVE_KEY)return JSON.stringify(this.active.progress);
    if(key===badgeKey)return JSON.stringify(this.active.badges);
    return null;
  }
  setItem(key,raw){
    this.check();
    if(!this.managed){
      this.disk.setItem(key,raw);
      this.baseline=this.legacyKeys();
      return;
    }
    const value=JSON.parse(raw);
    if(key===settingsKey)this.commit({...this.data,settings:value});
    else if(key===SAVE_KEY)this.update({progress:value});
    else if(key===badgeKey)this.update({badges:value});
    else throw Error('Unknown save key.');
  }
  update(fields){
    const profiles=this.data.profiles.map(p=>p===this.active?{...p,...fields,updated:Date.now()}:p);
    this.commit({...this.data,profiles});
  }
  recordMatch(row){
    this.update({history:[row,...this.active.history].slice(0,20)});
  }
  commit(save){
    this.check();
    const raw=JSON.stringify(save);
    this.disk.setItem(profileKey,raw);
    this.raw=raw;this.data=save;
  }
  async snapshot(){
    this.check();
    if(this.managed)return structuredClone(this.data);
    const history=await this.readHistory();
    this.check();
    const book=new Journal(this.disk),prefs=new Preferences(this.disk);
    if(book.status!=='saved'||!prefs.saved)throw Error('Could not read the original save. It has been left untouched.');
    const badges=JSON.parse(this.disk.getItem(badgeKey)??'[]');
    const first={...this.first,progress:book.data,badges,history};
    return readSave(JSON.stringify({format,version,active:first.id,profiles:[first],settings:prefs.data}));
  }
  async backup(reason){
    const save=await this.snapshot();
    if(reason==='Startup'){
      // Avoid filling the history by reloading the game with no changes.
      const latest=(await this.shelf.list())[0]?.save;
      if(!this.managed){
        if(!this.disk.getItem(SAVE_KEY)&&!this.disk.getItem(settingsKey)&&!save.profiles[0].badges.length&&!save.profiles[0].history.length)return;
        if(latest?.active==='first'){
          const {created,updated}=latest.profiles[0];
          Object.assign(save.profiles[0],{created,updated});
        }
      }
      if(same(save,latest))return;
    }
    await this.shelf.add(reason,save);
  }
  async edit(action,id,value=''){
    const before=await this.snapshot(),next=structuredClone(before);
    const list=next.profiles,index=list.findIndex(p=>p.id===id),target=list[index];
    if(!target&&action!=='create')throw Error('Unknown profile.');
    if(action==='create'){
      const profile=freshProfile(crypto.randomUUID(),nameFor(value,list.length+1));
      list.push(profile);next.active=profile.id;
    }else if(action==='switch'){
      next.active=id;target.updated=Date.now();
    }else if(action==='rename'){
      target.name=nameFor(value,index+1);
    }else if(action==='reset'){
      list[index]={...freshProfile(id,target.name),created:target.created};
    }else if(action==='delete'){
      if(list.length===1)throw Error('Keep at least one profile.');
      list.splice(index,1);
      if(id===next.active)next.active=list[0].id;
    }else throw Error('Unknown profile action.');
    if(action==='reset'||action==='delete')await this.shelf.add('Before '+action,before);
    this.commit(next);
  }
  async replace(raw,action){
    const next=readSave(raw);
    const before=await this.snapshot();
    await this.shelf.add('Before '+action,before);
    this.commit(next);
  }
}
