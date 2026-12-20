import {makeCode} from './online.js';

// This is the only module that contacts the signaling service. Loading the
// game, opening the menu or following an invitation sends no peer traffic.
const service={secure:true};
const connectErrors={
  'peer-unavailable':'Lobby not found. Check the code and that the host is still online.',
  'unavailable-id':'That lobby code is in use. Create another lobby.',
  'browser-incompatible':'This browser cannot open WebRTC data channels.',
  'webrtc':'The browsers could not connect. Check your network or try another connection.',
  'network':'The lobby service is unreachable. Check your connection and retry.'
};
const hostId=code=>'bf3web-'+code.toLowerCase();
const maxMessage=16384;

export async function connectRoom(host,code,handlers){
  await import('./vendor/peerjs.min.js');
  if(!window.RTCPeerConnection)throw Error(connectErrors['browser-incompatible']);
  const peer=new window.peerjs.Peer(host?hostId(code):'bf3player-'+makeCode().toLowerCase(),service);
  const links=new Map();
  let closed=false,connected=false,lastId=0,retries=0;
  const timers=new Set();
  function later(fn,delay){
    const id=setTimeout(()=>{timers.delete(id);if(!closed)fn();},delay);
    timers.add(id);return id;
  }
  const timeout=later(()=>{
    if(!connected)handlers.fail(host?'Could not open a lobby. Check your connection and retry.':
      'Connection timed out. Check the invite code or try another network.');
  },22000);
  function lost(id){
    if(!links.delete(id)||closed)return;
    if(!connected&&!host)handlers.fail(connectErrors.webrtc);
    else handlers.drop(id);
  }
  function send(id,msg){
    const c=links.get(id)?.channel;
    if(!c?.open)return;
    try{
      if(c.dataChannel.bufferedAmount>256000)throw Error('Slow connection');
      c.send(JSON.stringify(msg));
    }catch{later(()=>{lost(id);c.close();},0);}
  }
  function reject(id,reason){
    const link=links.get(id);
    if(!link)return;
    send(id,{type:'end',reason});links.delete(id);
    later(()=>link.channel.close(),160);
  }
  function attach(c,id){
    if(!c||closed||c.serialization!=='raw'||!c.reliable||links.size>=7){c?.close();return;}
    const link={channel:c,last:performance.now(),packets:0,since:performance.now(),hello:false};
    links.set(id,link);
    later(()=>{if(links.has(id)&&!link.hello){lost(id);c.close();}},20000);
    c.on('open',()=>{
      if(closed||!links.has(id))return;
      link.last=performance.now();
      if(!host){connected=true;clearTimeout(timeout);handlers.open();}
    });
    c.on('data',raw=>{
      if(closed||!links.has(id))return;
      const now=performance.now();
      if(now-link.since>=1000){link.packets=0;link.since=now;}
      if(typeof raw!=='string'||raw.length>maxMessage||++link.packets>240){lost(id);c.close();return;}
      let msg;
      try{msg=JSON.parse(raw);}catch{lost(id);c.close();return;}
      link.last=now;
      if(msg?.type==='ping'){send(id,{type:'pong'});return;}
      if(msg?.type==='pong')return;
      link.hello=true;
      handlers.data(id,msg);
    });
    c.on('close',()=>lost(id));
    c.on('error',()=>{lost(id);c.close();});
  }
  peer.on('open',()=>{
    if(closed)return;
    retries=0;
    if(connected){handlers.signal(true);return;}
    if(host){connected=true;clearTimeout(timeout);handlers.open();}
    else if(!links.size)attach(peer.connect(hostId(code),{serialization:'raw',reliable:true}),0);
  });
  peer.on('connection',c=>{if(host)attach(c,++lastId);else c.close();});
  peer.on('call',call=>call.close());
  function reconnect(){
    if(!connected||closed||peer.destroyed||!peer.disconnected)return;
    handlers.signal(false);
    later(()=>{
      if(peer.disconnected&&!peer.destroyed)try{peer.reconnect();}catch{reconnect();}
    },Math.min(15000,1000*2**Math.min(4,retries++)));
  }
  peer.on('disconnected',reconnect);
  peer.on('error',e=>{
    if(closed)return;
    if(!connected)handlers.fail(connectErrors[e.type]||'Could not reach the lobby service. Please try again.');
    else if(peer.destroyed)handlers.fail('The lobby service closed the connection. Create or join a new lobby.');
  });
  const heartbeat=setInterval(()=>{
    for(const [id,link] of links){
      if(performance.now()-link.last>20000){lost(id);link.channel.close();}
      else if(link.channel.open)send(id,{type:'ping'});
    }
  },3500);
  return {send,reject,close(){
    if(closed)return;
    closed=true;clearInterval(heartbeat);
    for(const id of timers)clearTimeout(id);
    links.clear();
    // Give the ordered data channel time to deliver a final leave/end notice.
    setTimeout(()=>peer.destroy(),160);
  }};
}
