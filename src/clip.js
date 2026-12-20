// Silent Motion JPEG AVI. Keep JPEG blobs separate so even a long clip
// does not require a second contiguous copy of all the encoded frames.
import {Playback} from './replay.js';
import {Renderer} from './graphics.js';

const width=1280,height=720,fps=30;
const u32=(...words)=>{
  const bytes=new Uint8Array(4*words.length),view=new DataView(bytes.buffer);
  words.forEach((n,i)=>view.setUint32(i*4,n,true));
  return bytes;
};
const chunk=(tag,...data)=>{
  const body=new Blob(data);
  return new Blob([tag,u32(body.size),body,body.size%2?new Uint8Array(1):'']);
};
export function avi(frames){
  const count=frames.length,largest=Math.max(...frames.map(f=>f.size));
  const avih=chunk('avih',u32(Math.round(1e6/fps),largest*fps,0,16,count,0,1,largest,width,height,0,0,0,0));
  const strh=chunk('strh','vidsMJPG',u32(0,0,0,1,fps,0,count,largest,-1,0,0,width+height*65536));
  const strf=chunk('strf',u32(40,width,height,1+(24<<16)),'MJPG',u32(width*height*3,0,0,0,0));
  const header=chunk('LIST','hdrl',avih,chunk('LIST','strl',strh,strf));
  const chunks=[],index=[];
  let offset=4; // Relative to the movi list type.
  for(const f of frames){
    const c=chunk('00dc',f);
    chunks.push(c);index.push('00dc',u32(16,offset,f.size));offset+=c.size;
  }
  const file=chunk('RIFF','AVI ',header,chunk('LIST','movi',...chunks),chunk('idx1',...index));
  return new Blob([file],{type:'video/x-msvideo'});
}

// A separate asynchronous toBlob request per frame can wait for hundreds
// of browser idle periods. Encode one frame at a time and yield by elapsed
// time instead. The temporary base64 string lives for just this frame.
function encodeFrame(canvas){
  const url=canvas.toDataURL('image/jpeg',.82);
  const prefix='data:image/jpeg;base64,';
  if(!url.startsWith(prefix))throw Error('This browser cannot encode JPEG frames.');
  const encoded=url.slice(prefix.length);
  if(Uint8Array.fromBase64)return new Blob([Uint8Array.fromBase64(encoded)]);
  const data=atob(encoded),bytes=new Uint8Array(data.length);
  for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i);
  return new Blob([bytes]);
}

export async function exportClip(tape,images,start,end,signal,progress){
  if(start<0||start>=end||end-start>3600)throw Error('Choose a clip between one frame and 60 seconds.');
  const r=new Playback(tape);
  const canvas=document.createElement('canvas');
  let lastYield=performance.now();
  const renderer=new Renderer(canvas,images,{width,height});
  const frames=[];
  r.seek(start);renderer.age=start;
  for(let f=start;f<end;f+=2){
    signal.throwIfAborted();
    for(let i=0;i<2&&r.frame<end;i++){
      r.advance();
      for(const e of r.game.events)renderer.effect(e);
    }
    renderer.draw(r.game,2,0);
    frames.push(encodeFrame(canvas));
    if(performance.now()-lastYield>=16){
      progress(Math.round(100*(r.frame-start)/(end-start)));
      await new Promise(resolve=>requestAnimationFrame(resolve));
      lastYield=performance.now();
    }
  }
  signal.throwIfAborted();
  return avi(frames);
}
