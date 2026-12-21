import test from 'node:test';
import assert from 'node:assert/strict';
import {ProfileStore,profileKey,readSave} from '../src/profiles.js';
import {Journal,SAVE_KEY} from '../src/progress.js';
import {Badges,lessons} from '../src/academy.js';
import {Preferences} from '../src/settings.js';
import {Archive} from '../src/archive.js';
import {resultRow,revision} from '../src/replay.js';
import {SoloMatch} from '../src/solo-match.js';

function setup(){
  const items=new Map(),disk={
    getItem:key=>items.get(key)??null,
    setItem(key,value){if(this.full)throw Error('quota');items.set(key,value);}
  };
  const shelf={
    copies:[],async list(){return this.copies;},
    async add(reason,save){if(this.full)throw Error('backup failed');this.copies.unshift({reason,save:structuredClone(save)});}
  };
  const history=[];
  const load=()=>{
    const store=new ProfileStore(disk,shelf);
    store.readHistory=async()=>history;
    return store;
  };
  return {disk,shelf,load,history};
}
function match(){
  const game=new SoloMatch({mode:'classic',level:'normal',hero:'pigeon',index:0,intensity:5,part:'fight'});
  game.winner=0;return resultRow(game,50,3600);
}

test('first edit preserves the original browser save, badges, history, settings and active runs',async()=>{
  const {disk,shelf,load,history}=setup();
  const j=new Journal(disk);
  j.data.coins=508;
  j.start('classic',0,'pigeon');
  j.startFlock('eagle',44);j.startDaily('eagle','2026-12-23');
  new Badges(disk).earn(lessons[2].id);
  disk.setItem('bf3-muted','yes');
  history.push(match());
  const store=load();
  await store.backup('Startup');await load().backup('Startup');
  assert.equal(shelf.copies.length,1);
  assert.equal(disk.getItem(profileKey),null);
  const original=await store.snapshot();
  assert.equal(original.profiles[0].name,'Profile 1');
  assert.equal(original.profiles[0].progress.coins,508);
  assert.deepEqual(original.profiles[0].history,history);
  await store.edit('create',null,'  Piper  ');
  const second=load();
  assert.equal(second.active.name,'Piper');
  assert.equal(new Journal(second).data.coins,0);
  assert.equal(new Badges(second).done.size,0);
  assert.deepEqual(second.active.history,[]);
  const prefs=new Preferences(second);
  assert.equal(prefs.data.muted,true);
  prefs.data.music=22;
  assert.equal(prefs.bindKey(0,1,'KeyG'),true);
  assert.equal(new Journal(second).enterCode('FEATHERDEV'),'enabled');
  new Badges(second).earn(lessons[4].id);
  await second.edit('switch','first');
  const first=load();
  assert.deepEqual(new Journal(first).data,original.profiles[0].progress);
  assert.deepEqual([...new Badges(first).done],[lessons[2].id]);
  assert.deepEqual(first.active.history,history);
  assert.deepEqual(new Preferences(first).data,prefs.data);
  assert.equal(first.data.profiles[1].progress.vault.developer,true);
  assert.deepEqual(first.data.profiles[1].badges,[lessons[4].id]);
});

test('names, reset, active deletion and the last profile guard survive reloads',async()=>{
  const {load,shelf}=setup(),s=load();
  await s.edit('rename','first','b'.repeat(54));
  assert.equal(s.active.name,'b'.repeat(40));
  await s.edit('create',null,'  ');
  const {name,id,created}=s.active;
  assert.equal(name,'Profile 2');
  const j=new Journal(s);j.data.coins=75;j.save();
  new Badges(s).earn(lessons[0].id);
  s.recordMatch(match());
  await s.edit('reset',id);
  const next=load().active;
  assert.deepEqual({id:next.id,name:next.name,created:next.created},{id,name,created});
  assert.equal(next.progress.coins,0);
  assert.deepEqual(next.history,[]);assert.deepEqual(next.badges,[]);
  assert.equal(shelf.copies[0].reason,'Before reset');
  assert.equal(shelf.copies[0].save.profiles[1].progress.coins,75);
  await s.edit('delete',id);
  assert.equal(load().active.id,'first');
  await assert.rejects(s.edit('delete','first'),/at least one/);
  assert.equal(shelf.copies.length,2);
  assert.equal(shelf.copies[0].reason,'Before delete');
});

test('restore and web import replace every profile and settings with an undo backup',async()=>{
  const {load,shelf}=setup(),s=load();
  await s.edit('create',null,'Robin');
  const journal=new Journal(s);journal.data.coins=537;journal.save();
  const p=new Preferences(s);p.data.music=18;p.save();
  await s.backup('Manual');
  const exported=JSON.stringify(shelf.copies[0].save);
  await s.edit('delete','first');p.data.music=25;p.save();
  const before=await s.snapshot();
  await s.replace(exported,'restore');
  assert.deepEqual(shelf.copies[0],{reason:'Before restore',save:before});
  assert.equal(load().active.progress.coins,537);
  assert.equal(new Preferences(load()).data.music,18);
  const other=setup();
  await other.load().replace(exported,'import');
  assert.equal(other.shelf.copies[0].reason,'Before import');
  assert.deepEqual(await other.load().snapshot(),readSave(exported));
});

test('bad imports never create a safety copy or replace an existing save',async()=>{
  const {load,disk,shelf}=setup(),s=load();
  await s.edit('create',null,'Gull');
  s.recordMatch(match());
  const raw=disk.getItem(profileKey);
  for(const damage of [
    d=>d.version=4,d=>d.active='unknown',d=>d.profiles=[],d=>d.profiles[1].id='first',
    d=>d.profiles[1].name=' ',d=>d.profiles[0].progress.coins=-1,d=>delete d.profiles[0].progress.episodes,
    d=>d.profiles[1].badges=['x'],d=>d.profiles[1].history[0].fighters[0].key='../bad',
    d=>d.profiles[1].progress.flock.run={},d=>d.profiles[0].progress.daily.version=5,
    d=>d.settings.keys[0][0]='Bogus',d=>d.settings.music=-5
  ]){
    const draft=JSON.parse(raw);damage(draft);
    await assert.rejects(s.replace(JSON.stringify(draft),'import'),/unsupported/,String(damage));
  }
  await assert.rejects(s.replace('{','import'),/unsupported/);
  assert.equal(disk.getItem(profileKey),raw);assert.equal(shelf.copies.length,0);
});

test('full storage, failed backups and stale tabs cannot overwrite progress',async()=>{
  const {load,disk,shelf}=setup(),legacy=load(),s=load();
  disk.full=true;
  await assert.rejects(s.edit('create'),/quota/);
  assert.equal(s.managed,false);
  disk.full=false;
  await s.edit('create');
  await assert.rejects(legacy.edit('rename','first','Conflict'),/another tab/);
  const old=load(),j=new Journal(old);
  shelf.full=true;
  await assert.rejects(s.edit('delete','first'),/backup failed/);
  assert.equal(load().data.profiles.length,2);
  shelf.full=false;
  const raw=disk.getItem(profileKey);
  disk.full=true;
  await assert.rejects(s.edit('reset','first'),/quota/);
  assert.equal(disk.getItem(profileKey),raw);
  disk.full=false;
  await s.edit('switch','first');
  j.data.coins=984;j.save();
  assert.notEqual(j.status,'saved');
  assert.equal(new Journal(load()).data.coins,0);
  await assert.rejects(old.backup('Manual'),/another tab/);
  assert.equal(new Preferences(old).save(),false);
});

test('history follows the active profile while replay tapes and favorites stay shared',async()=>{
  const s=setup().load();
  await s.edit('create');
  const archive=new Archive(async()=>{throw Error('memory only');});
  const row=match();
  for(let i=0;i<22;i++)s.recordMatch({...row,id:String(i)});
  assert.equal(s.active.history.length,20);
  assert.equal(s.active.history.at(-1).id,'2');
  const tape={revision};
  await archive.save({row,tape},false);await archive.favorite(row.id,true);
  await s.edit('switch','first');
  assert.deepEqual(s.active.history,[]);
  assert.deepEqual(archive.history,[]);
  assert.equal(archive.replays[0].favorite,true);
  assert.equal(await archive.read(row.id),tape);
});

test('a first-round Daily loss keeps every profile loadable with its remaining attempts',async()=>{
  const {load}=setup(),s=load();
  await s.edit('create');
  const j=new Journal(s),run=j.startDaily('pigeon','2026-12-23'),game=new SoloMatch(run);
  game.ticks=350;game.finish(false,'test');j.resolve(run,game);
  const reloaded=load();
  assert.equal(reloaded.failure,undefined);
  assert.equal(new Journal(reloaded).data.daily.run.deaths,1);
  assert.equal(readSave(JSON.stringify(await reloaded.snapshot())).profiles.length,2);
});

test('unreadable legacy data is never silently replaced by an empty profile',async()=>{
  const {load,disk}=setup();
  disk.setItem(SAVE_KEY,'bad data');
  await assert.rejects(load().edit('create'),/untouched/);
  assert.equal(disk.getItem(SAVE_KEY),'bad data');
  assert.equal(disk.getItem(profileKey),null);
  const blocked=new ProfileStore(undefined);
  assert.equal(new Journal(blocked).status,'unavailable');
  assert.equal(new Preferences(blocked).save(),false);
});
