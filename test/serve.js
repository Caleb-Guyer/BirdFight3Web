import { createServer } from 'node:http';
import { readFile,stat } from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import { extname } from 'node:path';

const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png',
  '.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf','.mp4':'video/mp4'};
createServer(async (req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname.replace(/^\/(BirdFight3Web\/)?/,'')||'index.html';
  if(!/^(assets\/|src\/|test\/pilot\.js$|(?:style|solo|vault)\.css$|index\.html$)/.test(path)||!types[extname(path)]||path.includes('..')) {
    res.writeHead(404).end();return;
  }
  try{
    if(extname(path)==='.mp4'){
      const {size}=await stat(path);
      const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
      const start=match?Number(match[1]):0,end=match?.[2]?Math.min(size-1,Number(match[2])):size-1;
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return;}
      const headers={'Accept-Ranges':'bytes','Content-Type':'video/mp4','Content-Length':end-start+1};
      if(match)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      res.writeHead(match?206:200,headers);
      if(req.method==='HEAD')res.end();
      else await pipeline(createReadStream(path,{start,end}),res).catch(()=>res.destroy());
      return;
    }
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)],'Content-Length':data.length});
    res.end(data);
  } catch {res.writeHead(404).end();}
}).listen(8080,'127.0.0.1',()=>console.log('Bird Fight 3 at http://127.0.0.1:8080/BirdFight3Web/'));
