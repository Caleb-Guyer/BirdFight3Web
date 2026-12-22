import {byKey,skins} from '../rewards.js';

// The desktop Story handoff shares Adventure's skin order. The playable
// Null Rock code belongs to fighter select, never to campaign loadouts.
const order={
  pigeon:['PREMIUM_PIGEON','CITY_PIGEON','NOIR_PIGEON','FREEMAN_PIGEON','BEACON_PIGEON','STORM_PIGEON'],
  eagle:['STOCK_PHOTO_EAGLE','SKY_KING_EAGLE'],
  titmouse:['OLD_SPARROW','CIRCUIT_TITMOUSE'],
  bat:['UMBRA_BAT','RESONANCE_BAT']
};
export function wardrobe(data,key){
  const options=order[key]||skins.filter(s=>s.bird===key&&!s.key.startsWith('CLASSIC_')).map(s=>s.key);
  const list=['CLASSIC_SKIN_'+key.toUpperCase(),...options];
  return [null,...list.filter(k=>k!=='NULL_ROCK_VULTURE'&&byKey.get(k)?.bird===key&&
    (k==='OLD_SPARROW'||data.vault.owned.includes(k)))];
}
export function missionSkin(data,run){
  return wardrobe(data,run.hero).includes(run.skin)?run.skin:null;
}
