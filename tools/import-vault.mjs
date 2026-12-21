// Run from the web repo with node tools/import-vault.mjs <desktop repo>.
import {readFileSync,writeFileSync,copyFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {birds,stages} from '../src/catalog.js';

const root=join(process.argv[2],'src/main');
const java=name=>readFileSync(join(root,'java/com/example/birdgame3',name+'.java'),'utf8').replaceAll('\r','');
const game=java('BirdGame3'),book=java('BirdBookUiSupport');
function between(src,start,end){
  const a=src.indexOf(start),b=src.indexOf(end,a+start.length);
  assert.ok(a>=0&&b>a,start);return src.slice(a+start.length,b);
}
const key=name=>name.toLowerCase().replaceAll('_','-');
const cases=section=>Object.fromEntries([...section.matchAll(/case (\w+) -> (".+");/g)].map(([,k,v])=>[key(k),JSON.parse(v)]));
const tips=[...between(game,'String[] HUB_TIPS = {','};').matchAll(/"([^"]+)"/g)].map(m=>m[1]);
const tracks=[...game.matchAll(/new VaultTrack\("([^"]+)", "([^"]+)", "([^"]+)"\)/g)].map(([,title,file,use])=>({title,file,use}));
const profiles=cases(between(book,'static String birdFunDescription','static String typeDisplayName'));
const origins={};
for(const [,keys,map] of book.matchAll(/case ([A-Z_, ]+) -> BirdGame3\.MapType\.(\w+);/g)){
  for(const type of keys.split(', '))origins[key(type)]=key(map);
}
const skills=Object.fromEntries([...game.matchAll(/^\s{8}(\w+)\("[^"]+", \d+, \d+, [\d.]+, Color\..*?, [\d.]+,\s*"([^"]+)"/gm)].map(([,k,v])=>[key(k),v]));
skills.falcon='Precision dive + sweetspot damage';
skills.heisenbird='Crystal Cloud + Blue Rush + Crystal Column + Glass Cook';
const fighters=birds.map(({key})=>({key,origin:origins[key]||'forest',profile:profiles[key],special:skills[key]}));
const powerNames=cases(between(book,'static String typeDisplayName','static String powerUpDescription'));
const powerCopy=cases(between(book,'static String powerUpDescription','};'));
const powers=Object.entries(powerNames).map(([key,name])=>({key,name,description:powerCopy[key]}));
const maps=cases(between(game,'private String mapDescription(MapType map)','};').replace('default ->','case FOREST ->'));
const arenas=[...game.matchAll(/new MapEntry\(MapType\.(\w+), "([^"]+)", mapDescription/g)]
  .map(([,base,name])=>({key:'main-'+key(base),name,description:maps[key(base)]}));
const companions=[...game.matchAll(/new BirdCompanionEntry\(\s*"([^"]+)",\s*"([^"]+)",\s*"SOURCE: ([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*Color\.[^\n]+,\s*BirdCompanionKind\.(\w+),\s*(?:CrowMinion\.VARIANT_)?(\w+),/g)]
  .map(([,name,role,source,stats,description,kind,variant])=>({
    parent:kind==='CHICK'?'rooster':source.startsWith('NULL ROCK')?'null-rock':'vulture',name,role,source,stats,description,variant
  }));
const lists={tips,tracks,fighters,powers,arenas,companions};
for(const [name,rows] of Object.entries(lists)){
  console.log(name,rows.length);
  for(const row of rows)assert.ok(Object.values(row).every(Boolean),name+' '+JSON.stringify(row));
}
assert.deepEqual(Object.values(lists).map(rows=>rows.length),[10,28,23,10,21,10]);
for(const row of arenas)assert.ok(stages.some(s=>s.key===row.key));
for(const {file} of tracks){
  const dest=join('assets/audio',file);
  if(!existsSync(dest))copyFileSync(join(root,'resources/sounds',file),dest);
}
const out=Object.entries(lists).map(([name,rows])=>'export const '+name+'=[\n  '+rows.map(r=>JSON.stringify(r)).join(',\n  ')+'\n];');
writeFileSync('src/vault-data.js','// Desktop Vault content. Regenerate with tools/import-vault.mjs.\n'+out.join('\n\n')+'\n');
