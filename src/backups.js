// Keep the backup ring outside localStorage so it doesn't compete with saves
// for the small synchronous storage quota. Pruning and appending commit together.
export const backupLimit=12;

export class BackupShelf{
  async open(){
    if(!this.db)this.db=new Promise((resolve,reject)=>{
      const req=indexedDB.open('birdfight3-web.backups',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('copies',{keyPath:'id',autoIncrement:true});
      req.onsuccess=()=>resolve(req.result);
      req.onblocked=req.onerror=()=>reject(Error('Could not open backup storage.'));
    });
    return this.db;
  }
  async access(mode,work){
    const db=await this.open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('copies',mode),store=tx.objectStore('copies');
      tx.onabort=()=>reject(tx.error||Error('Could not save a backup.'));
      const req=work(store);
      tx.oncomplete=()=>resolve(req.result);
    });
  }
  async list(){
    return (await this.access('readonly',store=>store.getAll())).reverse();
  }
  remove(id){return this.access('readwrite',store=>store.delete(id));}
  add(reason,save){
    return this.access('readwrite',store=>{
      const added=store.add({reason,created:Date.now(),save});
      const keys=store.getAllKeys();
      keys.onsuccess=()=>{
        for(const id of keys.result.slice(0,-backupLimit))store.delete(id);
      };
      return added;
    });
  }
}
