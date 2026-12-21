import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Room,makeCode,parseCode,displayCode,protocol,pickStage} from '../src/online.js';
import {Lockstep,delay,stateCheck} from '../src/lockstep.js';
import {Journal} from '../src/progress.js';
import {presets,standings} from '../src/battles.js';
import {VersusMatch} from '../src/versus-match.js';
import {LEFT,RIGHT,UP,ATTACK,SPECIAL,TAUNT} from '../src/match.js';

function fixture(count=2,rules=presets[0]){
  const clients=[],packets=[],rejects=[];
  let time=0;
  const advance=ms=>{time+=ms;for(const c of clients)c.room.pulse();};
  function pump(){
    let n=0;
    while(packets.length){
      const {from,to,m}=packets.shift();
      if(++n>5000)throw Error('Feedback loop');
      clients[to].room.receive(from,m);
    }
  }
  function add(id){
    const disk={getItem(){return this.saved||null;},setItem(k,v){this.saved=v;}};
    const j=new Journal(disk);
    const c={j,disk,art:true,results:0};
    const io={
      now:()=>time,view(){},home(){c.game=null;},
      send(to,msg){packets.push({from:id,to,m:JSON.parse(JSON.stringify(msg))});},
      exit(reason){c.reason=reason;},reject(who,why){rejects.push([who,why]);},
      load(run,slot,round){if(c.art)c.room.assets(round,true);},
      play(run,slot){c.game=new VersusMatch(run);c.game.online=true;c.game.localSlot=slot;},
      result(){c.results++;j.collect(c.game,true);j.save();}
    };
    c.room=new Room({host:!id,selection:{key:['eagle','penguin','turkey','pigeon'][id]||'eagle',skin:'',team:0,vote:''},
      vault:j.data.vault,rules,io});
    clients.push(c);if(id)c.room.join();pump();return c;
  }
  for(let id=0;id<count;id++)add(id);
  const host=clients[0].room;
  const ready=()=>{for(const c of clients)if(!c.room.me.ready)c.room.toggle();pump();};
  const begin=()=>{ready();host.start();pump();advance(5000);pump();};
  function step(read=()=>0,lag=false){
    for(const [i,c] of clients.entries()){
      if(c.room.phase!=='play')continue;
      const masks=c.room.next(()=>read(i,c.room.lock.sampled));
      if(!masks)continue;
      c.game.step(...masks);c.room.afterStep(c.game);
    }
    if(!lag)pump();
  }
  return {clients,host,guest:clients[1]?.room,packets,rejects,advance,pump,add,ready,begin,step};
}

test('invite links, ambiguity-free codes and malformed entries',()=>{
  const codes=new Set(Array.from({length:128},makeCode));
  assert.equal(codes.size,128);
  for(const c of codes){
    assert.equal(parseCode('https://example.org/game/#join='+displayCode(c)),c);
    assert.equal(parseCode(' '+displayCode(c).toLowerCase()+' '),c);
  }
  for(const bad of ['AB','0OIL1ABCDE','javascript:alert(1)','AAA-AAA-AAA-AAA'])assert.equal(parseCode(bad),'');
});
test('the host verifies the version, handshake, seats and ready flags before launch',()=>{
  const f=fixture(1);
  f.host.toggle();f.host.start();assert.equal(f.host.phase,'lobby');
  f.host.receive(54,{type:'hello',protocol:'old'});assert.deepEqual(f.rejects.pop(),[54,'version']);
  f.host.receive(35,{type:'hello',protocol,selection:{key:'no-bird'}});assert.deepEqual(f.rejects.pop(),[35,'invalid']);
  for(let i=1;i<=4;i++)f.add(i);
  assert.deepEqual(f.rejects.pop(),[4,'full']);
  assert.equal(f.host.players.length,4);assert.equal(f.clients[3].room.index,3);
  assert.equal(f.host.ready,false);
});
test('guests can change only their own unlocked bird, skin, team and vote',()=>{
  const {host,guest,pump,ready}=fixture();
  assert.throws(()=>guest.select({key:'phoenix'}));
  assert.throws(()=>guest.select({skin:'CITY_PIGEON'}));
  assert.throws(()=>guest.select({vote:'main-battlefield'}));
  guest.select({key:'pigeon'});guest.select({skin:'CITY_PIGEON'});guest.select({vote:'main-city'});guest.toggle();pump();
  assert.equal(guest.me.skin,'CITY_PIGEON');assert.equal(guest.me.ready,true);
  assert.deepEqual(host.players,guest.players);assert.equal(host.me.key,'eagle');
  guest.configure(presets[3],true);assert.equal(guest.rules.hp,0);
  ready();assert.equal(host.ready,true);
  host.configure({...presets[1],excluded:['main-city'],hp:300,friendlyFire:true},true);pump();
  assert.deepEqual(host.rules,guest.rules);assert.ok(guest.teams);
  assert.ok(host.players.every(p=>!p.ready));
  guest.select({team:0});pump();ready();assert.equal(host.ready,false);
  guest.select({team:1});pump();ready();assert.ok(host.ready);
  host.start();pump();assert.equal(host.counting,true);
  guest.toggle();pump();assert.equal(host.phase,'lobby');assert.ok(!host.ready);
});
test('a guest can bring the unlocked Null Rock into a synchronized Sudden Death match',()=>{
  const {clients,host,guest,pump,begin,step}=fixture();
  const skin='NULL_ROCK_VULTURE';
  guest.vault.birds.push('vulture');
  guest.select({key:'vulture'});pump();
  assert.throws(()=>guest.select({skin}));
  guest.vault.owned.push(skin);
  guest.select({skin});pump();
  assert.equal(host.players[1].skin,skin);
  assert.ok(!host.vault.owned.includes(skin));
  begin();
  for(const client of clients){
    assert.ok(client.game.birds[1].nullRock);
    client.game.time=60;
  }
  for(let i=0;i<250;i++)step(slot=>i===0&&slot===1?SPECIAL:0);
  const [a,b]=clients;
  assert.ok(a.game.overtime&&a.game.arena.stage.suddenFrames>111);
  assert.equal(stateCheck(a.game),stateCheck(b.game));
  assert.equal(host.phase,'play');assert.equal(guest.phase,'play');
});
test('stage lottery weights repeated votes, filters random choices and honors a direct pick',()=>{
  const {host}=fixture(),r={...presets[0],pool:'variants',excluded:['variant-crown-duel']};
  assert.equal(pickStage([{vote:''}],r,host.vault),'variant-parliament-rooftops');
  assert.equal(pickStage([{vote:'variants'}],r,host.vault),'variant-parliament-rooftops');
  assert.equal(pickStage([{vote:'variant-crown-duel'}],r,host.vault),'variant-crown-duel');
  const votes=['main-forest','main-city','main-city'].map(vote=>({vote}));
  assert.equal(pickStage(votes,r,host.vault,()=>.38),'main-city');
  assert.equal(pickStage(votes,r,host.vault,()=>.15),'main-forest');
  host.configure({...r,excluded:host.vault.stages},false);
  assert.equal(pickStage([{vote:''}],host.rules,host.vault),undefined);
});
test('countdown waits for every asset and a new round ignores stale acknowledgements',()=>{
  const f=fixture();f.clients[1].art=false;f.begin();
  assert.ok(f.host.counting);assert.equal(f.host.left,0);
  f.guest.assets(0,true);f.pump();assert.ok(f.host.counting);
  f.guest.assets(1,false);f.pump();assert.equal(f.host.phase,'lobby');assert.equal(f.guest.notice,'assets');
  f.begin();f.guest.assets(1,true);f.pump();assert.ok(f.host.counting);
  f.guest.assets(2,true);f.pump();assert.equal(f.host.phase,'play');
  assert.equal(f.guest.phase,'play');f.advance(15000);f.pump();assert.equal(f.guest.notice,'timeout');
});
test('eight neutral ticks, once-only sampling while stalled and bounded remote input',()=>{
  const host=new Lockstep(2,0);
  let reads=0;
  const next=()=>host.next(()=>{reads++;return RIGHT;},(tick,value)=>host.accept(0,tick,value));
  for(let i=0;i<delay;i++)assert.deepEqual(next(),[0,0]);
  assert.equal(next(),null);assert.equal(next(),null);assert.equal(reads,delay+1);
  assert.throws(()=>host.accept(1,999,1));assert.throws(()=>host.accept(1,9,128));
  assert.throws(()=>host.accept(2,9,1));assert.throws(()=>host.accept(1,9,-1));
  host.accept(1,9,LEFT);assert.deepEqual(next(),[RIGHT,LEFT]);assert.equal(reads,9);
  assert.throws(()=>host.accept(1,9,LEFT));
  const guest=new Lockstep(2,1);assert.throws(()=>guest.bundle(9,[1,1]));
  assert.throws(()=>guest.accept(0,9,1));
});
test('four independent simulations converge under lag, freezes, custom rules and teams',()=>{
  const f=fixture(4);
  f.host.configure({...presets[2],stocks:5,seconds:600,hp:400,damage:70,launch:60},true);f.pump();
  f.host.select({vote:'main-forest'});f.pump();f.begin();
  const read=(i,t)=>((t%180<90)===(i%2===0)?RIGHT:LEFT)|(t%35===3?UP:0)|(t%24<6?ATTACK:0)|(t%80<20?SPECIAL:0);
  for(let i=0;i<1300;i++){
    f.step(read,true);
    if(i%3===2)f.pump();
  }
  f.pump();
  for(const c of f.clients)assert.equal(c.room.phase,'play');
  const goal=Math.max(...f.clients.map(c=>c.room.lock.tick));
  assert.ok(goal>700);
  for(const c of f.clients)while(c.room.lock.tick<goal){
    const masks=c.room.next(()=>read(c.room.index,c.room.lock.sampled));
    assert.ok(masks);c.game.step(...masks);c.room.afterStep(c.game);f.pump();
  }
  assert.equal(new Set(f.clients.map(c=>stateCheck(c.game))).size,1);
  assert.ok(f.clients[0].game.stats.some(b=>b.damage>0));
});
test('first-to-two confirms each result on both devices, paying only the local winner',()=>{
  const f=fixture(2,{...presets[1],wins:2,stocks:1});
  f.host.select({vote:'main-forest'});f.pump();
  for(let round=0;round<2;round++){
    f.begin();
    for(let i=0;i<900&&f.host.phase!=='results';i++)f.step((id,t)=>id?RIGHT:t===10?TAUNT:0);
    for(const c of f.clients){
      assert.equal(c.room.phase,'results');
      assert.equal(c.results,round+1);
      assert.equal(standings(c.room.run).champion,round?0:null);
      assert.equal(c.j.data.coins,c.room.host?80*(round+1):0);
      assert.deepEqual(new Journal(c.disk).data.versus.runs,{});
    }
  }
  assert.equal(f.clients[1].game.feats[0].totals[8],undefined);
  f.host.start();assert.equal(f.host.phase,'results');
  f.host.reset();f.pump();
  assert.equal(f.guest.phase,'lobby');assert.equal(f.guest.history.length,0);
});
test('desync or loss of a player returns the lobby safely without a forged result',()=>{
  const f=fixture(3);f.begin();
  f.clients[1].game.birds[0].percent=9;
  for(let i=0;i<135;i++)f.step();
  assert.equal(f.host.notice,'sync');assert.ok(f.clients.every(c=>!c.results&&!c.j.data.coins));
  f.begin();f.host.drop(1);f.pump();assert.equal(f.host.phase,'lobby');
  assert.equal(f.clients[2].room.index,1);assert.equal(f.clients[2].room.me.key,'turkey');
  f.host.close();f.pump();assert.equal(f.clients[2].reason,'ended');
});
test('a malformed slot message drops only its sender and stale inputs cannot control a new game',()=>{
  const f=fixture(3);f.begin();
  f.host.receive(1,{type:'input',round:f.host.round-1,tick:9,mask:512});
  assert.ok(f.host.playing);
  f.host.receive(1,{type:'input',round:f.host.round,tick:9,mask:512});
  assert.deepEqual(f.rejects.pop(),[1,'invalid']);assert.equal(f.host.players.length,2);
  f.pump();assert.equal(f.clients[2].room.phase,'lobby');
});
