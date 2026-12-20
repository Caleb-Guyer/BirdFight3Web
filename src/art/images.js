// Most of the roster is drawn directly. The only sheet and photographs
// needed during combat are loaded on demand with the selected outfits.
const files={
  PREMIUM_PIGEON:{premium:'pigeon-premium_pigeon'},
  STOCK_PHOTO_EAGLE:{eagleIdle:'eagle',eagleFlap:'eagle_flap',eagleAttack:'eagle_attack'},
  STOCK_PHOTO_TURKEY:{turkeyIdle:'idle-turkey',turkeyAttack:'turkey-attack',turkeyFlap:'turkey_flap',stuffing:'stuffing'}
};
export async function fighterImages(outfits,load){
  const selected=Object.assign({},...outfits.map(s=>files[s?.key]));
  const pairs=await Promise.all(Object.entries(selected).map(async ([id,file])=>[id,await load('art/'+file+'.png')]));
  return Object.fromEntries(pairs);
}
