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

export async function exportClip(tape,images,start,end,signal,progress){
  if(start<0||start>=end||end-start>3600)throw Error('Choose a clip between one frame and 60 seconds.');
  const r=new Playback(tape);
  // Chrome can defer HTMLCanvasElement.toBlob until it considers the
  // page idle. Prefer an offscreen surface and keep a browser fallback.
  const offscreen=typeof OffscreenCanvas==='function'&&OffscreenCanvas.prototype.convertToBlob;
  const canvas=offscreen?new OffscreenCanvas(width,height):document.createElement('canvas');
  const jpeg=()=>offscreen?canvas.convertToBlob({type:'image/jpeg',quality:.82}):
    new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82));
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
    const frame=await jpeg();
    if(frame?.type!=='image/jpeg')throw Error('This browser cannot encode JPEG frames.');
    frames.push(frame);
    progress(Math.round(100*(r.frame-start)/(end-start)));
  }
  signal.throwIfAborted();
  return avi(frames);
}
