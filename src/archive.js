import {revision} from './replay.js';

export function trimLibrary(history,replays){
  const newest=(a,b)=>b.date-a.date;
  const removed=history.sort(newest).splice(20);
  let recent=0;
  const expired=[];
  for(const row of replays.sort(newest)){
    if(!row.favorite&&row.revision===revision&&++recent>30)expired.push(row);
  }
  const ids=new Set(expired.map(r=>r.id));
  return {history,replays:replays.filter(r=>!ids.has(r.id)),removed,expired};
}

function openDatabase(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('birdfight3-web.match-library',1);
    req.onupgradeneeded=()=>{
      for(const name of ['history','replays','tapes'])req.result.createObjectStore(name);
    };
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(Error('Library unavailable'));
  });
}

// Metadata and binary recordings commit together. Never load all the tapes
// just to browse the library. A failed write leaves the saved copy intact.
export class Archive{
  constructor(open=openDatabase){
    this.history=[];this.replays=[];this.temporary=new Map();
    this.pending=Promise.resolve().then(open).then(db=>{this.db=db;}).catch(()=>{this.local=true;});
    this.refresh();
  }
  refresh(){return this.change({});}
  save(result,recordHistory=true){return this.change({result,recordHistory});}
  favorite(id,value){return this.change({id,value});}
  remove(id){return this.change({id,remove:true});}
  change(action){
    const update=(history,replays,store)=>{
      const {result,id,value,remove}=action;
      if(result){
        const {row,tape}=result;
        if(action.recordHistory){
          history.unshift(row);
          store?.('history').put(row,row.id);
        }
        if(tape){
          const replay={...row,favorite:false,revision:tape.revision};
          replays.unshift(replay);
          if(store){
            store('replays').put(replay,row.id);
            store('tapes').put(tape,row.id);
          }else this.temporary.set(row.id,tape);
        }
      }else if(remove){
        replays=replays.filter(r=>r.id!==id);
        store?.('replays').delete(id);store?.('tapes').delete(id);
        if(!store)this.temporary.delete(id);
      }else if(id){
        const item=replays.find(r=>r.id===id);
        if(item){item.favorite=value;store?.('replays').put(item,id);}
      }
      const list=trimLibrary(history,replays);
      for(const r of list.removed)store?.('history').delete(r.id);
      for(const r of list.expired){
        store?.('replays').delete(r.id);store?.('tapes').delete(r.id);
        if(!store)this.temporary.delete(r.id);
      }
      return list;
    };
    this.pending=this.pending.then(async()=>{
      let list;
      if(!this.local)try{
        await new Promise((resolve,reject)=>{
          const tx=this.db.transaction(['history','replays','tapes'],'readwrite');
          const store=name=>tx.objectStore(name);
          tx.oncomplete=()=>resolve();
          tx.onabort=()=>reject(tx.error);
          const history=store('history').getAll(),replays=store('replays').getAll();
          replays.onsuccess=()=>{
            try{list=update(history.result,replays.result,store);}
            catch{tx.abort();}
          };
        });
      }catch{this.local=true;}
      if(this.local)list=update(this.history,this.replays);
      this.history=list.history;this.replays=list.replays;
      return !this.local;
    });
    return this.pending;
  }
  async read(id){
    await this.pending;
    if(this.temporary.has(id))return this.temporary.get(id);
    return new Promise((resolve,reject)=>{
      const req=this.db.transaction('tapes').objectStore('tapes').get(id);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
  }
}
