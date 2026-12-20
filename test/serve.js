import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png',
  '.jpg':'image/jpeg','.wav':'audio/wav','.mp3':'audio/mpeg','.ttf':'font/ttf'};
createServer(async (req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname.replace(/^\/(BirdFight3Web\/)?/,'')||'index.html';
  if(!/^(assets\/|src\/|test\/pilot\.js$|(?:style|solo|vault)\.css$|index\.html$)/.test(path)||!types[extname(path)]||path.includes('..')) {
    res.writeHead(404).end();return;
  }
  try{
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':types[extname(path)],'Content-Length':data.length});
    res.end(data);
  } catch {res.writeHead(404).end();}
}).listen(8080,'127.0.0.1',()=>console.log('Bird Fight 3 at http://127.0.0.1:8080/BirdFight3Web/'));
