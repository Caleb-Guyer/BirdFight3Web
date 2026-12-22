import test from 'node:test';
import assert from 'node:assert/strict';
import {openSync,readSync,closeSync,readFileSync} from 'node:fs';
import {updates} from '../src/updates.js';
import {clock,trailers,updateSounds} from '../src/trailers.js';
import {Preferences,defaults,restore} from '../src/settings.js';
import {ProfileStore,readSave} from '../src/profiles.js';

test('the desktop splash history has both keyed backgrounds and all nine highlights',()=>{
  assert.deepEqual(updates.map(u=>[u.key,u.highlights.length]),[['REBIRTH_UPDATE',5],['POWER_UP_CHAOS_LAUNCH',4]]);
  for(const item of updates){
    const art=readFileSync('assets/updates/'+item.key+'.png');
    assert.equal(art.readUInt32BE(16),1920);assert.equal(art.readUInt32BE(20),1080);
  }
});

test('the dismissed update key is global, optional in old backups, and does not resolve Academy',async()=>{
  const values=new Map();
  const load=()=>{
    const store=new ProfileStore({getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)},
      {add:async()=>{},list:async()=>[]});
    store.readHistory=async()=>[];
    return store;
  };
  const old=await load().snapshot();
  assert.deepEqual(readSave(JSON.stringify(old)).settings,defaults());
  const prefs=new Preferences(load());
  prefs.data.lastSeenUpdateSplashKey=updates[0].key;
  assert.equal(prefs.save(),true);
  await load().edit('create',null,'Sparrow');
  assert.equal(new Preferences(load()).data.lastSeenUpdateSplashKey,updates[0].key);
  const backup=readSave(JSON.stringify(await load().snapshot()));
  assert.ok(backup.profiles.every(p=>!p.progress.guidedTutorialPromptResolved));
  assert.deepEqual(restore({lastSeenUpdateSplashKey:42}),defaults());
});

test('both H.264 trailers carry stereo AAC sound and a front-loaded MP4 index',()=>{
  for(const id of Object.keys(trailers)){
    const fd=openSync('assets/trailers/'+id+'.mp4','r');
    try{
      const head=Buffer.alloc(256*1024);
      readSync(fd,head,0,head.length,0);
      const index=head.indexOf('moov'),media=head.indexOf('mdat');
      assert.ok(index>0&&index<media);
      for(const name of ['avc1','mp4a','vide','soun'])assert.ok(head.indexOf(name,index)<media&&head.indexOf(name,index)>0);
      const header=head.indexOf('mvhd')+4;
      assert.equal(head.readUInt32BE(header+16)/head.readUInt32BE(header+12),trailers[id].duration);
      const audio=head.indexOf('mp4a',index);
      assert.equal(head.readUInt16BE(audio+20),2);
    }finally{closeSync(fd);}
  }
  assert.equal(clock(trailers.sunscorch.duration),'1:19');
  assert.equal(clock(trailers.release.duration),'1:49');
});

test('Sunscorch uses media time for distinct cuts, simultaneous impacts and the final sting',()=>{
  const clips=(from,to)=>updateSounds(from,to).commands.filter(c=>!c.stop).map(c=>c.clip);
  assert.deepEqual(clips(-1,0),['sizzle']);
  assert.deepEqual(clips(1.04,1.05),['impact-heavy']);
  assert.deepEqual(clips(1.05,1.15),[]);
  assert.ok(clips(45,45.15).includes('thwump'));
  assert.ok(clips(45,45.15).includes('impact-heavy'));
  assert.deepEqual(clips(51.4,51.46),['shatter']);
  assert.deepEqual(clips(78.7,79),['achievement']);
  assert.deepEqual(clips(79,0),[]);
  const timeline=Array.from({length:4741},(_,i)=>clips((i-1)/60,i/60)).flat();
  assert.deepEqual(timeline,clips(-1,79));
});
