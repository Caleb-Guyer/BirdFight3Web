import {Color} from './canvas.js';
// BirdType declaration order and colors from the desktop roster.
export const feathers=Object.fromEntries(Object.entries({
  PIGEON:'d3d3d3',EAGLE:'8b0000',FALCON:'b05f37',PHOENIX:'ff4500',HUMMINGBIRD:'00ff00',
  TURKEY:'8b4513',ROOSTER:'be3c28',ROADRUNNER:'b87333',PENGUIN:'000000',SHOEBILL:'483d8b',
  MOCKINGBIRD:'9370db',RAZORBILL:'4b0082',GRINCHHAWK:'669900',VULTURE:'2d1937',
  OPIUMBIRD:'8a2be2',TITMOUSE:'708090',BAT:'372355',PELICAN:'f5dcb4',HEISENBIRD:'d7d1c5',
  RAVEN:'1c1f26',GOOSE:'687456',KIWI:'66503a',PTERODACTYL:'7b5642'
}).map(([k,v])=>[k,Color.web('#'+v)]));
const order=Object.keys(feathers);
export const ordinal=key=>order.indexOf(key);
