// Original Academy order and lineups. The instructions use the web kits
// and their actual inputs. Each goal is credited by the practice simulation.
export const fundamentals=8;
export const lessons=[
  ['STAGE_CONTROL','Stage Control','pigeon','pigeon','main-battlefield',0,
    'left right jump dash','Move with A and D, jump with W, then double-tap a direction on the ground to dash.'],
  ['DAMAGE_AND_CHARGE','Damage And Charge','pigeon','pigeon','main-battlefield',0,
    'quick charged twoHits','Use a quick Space attack and charge an attack by holding a direction and Space. Land two hits.'],
  ['RING_OUT','Ring Out','eagle','pigeon','main-battlefield',0,
    'launch','Charge a side attack and launch the dummy past the edge for 12 frames or score a KO.'],
  ['RECOVERY_AND_LEDGE','Recovery And Ledge','penguin','pigeon','main-battlefield',0,
    'recover','Steer right, jump with W and use W + Shift to get back on the main platform.'],
  ['DEFENSE_AND_PUNISH','Defense, Grab, And Punish','eagle','pigeon','main-battlefield',3,
    'block punish grab throw','Hold S to shield a hit. Press R up close to grab. Tap Space to pummel or hold a direction to throw.'],
  ['DIRECTIONAL_SPECIALS','Directional Specials','eagle','pigeon','main-battlefield',0,
    'neutral side up down','Use Shift alone, then with a side, up and down. Land before another up special.'],
  ['ULTIMATE_FINISH','Ultimate Finish','eagle','pigeon','main-battlefield',0,
    'ultimate','With a full meter, press Shift without a direction to unleash your ultimate.'],
  ['FINAL_PRACTICE','Final Practice Match','pigeon','eagle','main-battlefield',3,
    'win','Win a one-stock fight. Launch Eagle through a blast zone without falling first.'],
  ['PIGEON_DRILL','Pigeon Rooftop Routes','pigeon','eagle','main-battlefield',0,
    'burst sideHit upHit downHit','Land Long Peck, Street Rush and Fire-Escape Flutter. Jump, then use S + Shift to hit with Rooftop Breaker.'],
  ['EAGLE_DRILL','Eagle Air Superiority','eagle','pigeon','main-battlefield',0,
    'egg sideHit upHit downHit','Land Egg Volley, Charged Talon Rush, Skyrise and Heavenfall.'],
  ['GOOSE_DRILL','Goose Territory Claim','goose','pigeon','main-battlefield',0,
    'nest territory honk','Place Nest Guard to fill territory. Fully charge and land an empowered Threatening Honk.'],
  ['TITMOUSE_DRILL','Titmouse Routes','titmouse','pigeon','main-battlefield',0,
    'note route stash seeds','Mark with Scold Chorus and hit a marked target with a special. Place Seed Stash, then detonate it on the dummy.'],
  ['OPIUM_DRILL','Opium Resource Flow','opiumbird','pigeon','main-battlefield',0,
    'lotus refuel cloud fueled','Plant Lotus Patch and stand in it to refuel. Cast a fueled Lean Cloud and land a fueled special.'],
  ['HEISEN_DRILL','Heisen Brittle Setup','heisenbird','pigeon','main-battlefield',0,
    'node refuel crystal shatter','Use Glass Cook and refuel by the node. Apply Brittle with Crystal Cloud and shatter it with Blue Rush.'],
  ['BAT_DRILL','Bat Ambush Routes','bat','pigeon','main-cave',0,
    'echo hang ambush','Activate Echo Lance. Fly under a platform, hold jump to hang and land an ambush special.'],
  ['RAVEN_DRILL','Raven Route Payoff','raven','pigeon','main-battlefield',0,
    'routePlaced quill route warp','Place Nevermore, mark with Black Quill and land an empowered side special or a lift snapped to your anchor.'],
  ['VULTURE_DRILL','Vulture Flock Trap','vulture','pigeon','main-battlefield',0,
    'summon bone followup','Summon crows and place Bone Offering. Then hit with a crow, Glide, Thermal or Black Sky.'],
  ['FALCON_DRILL','Falcon Precision Chain','falcon','pigeon','main-battlefield',0,
    'egg sideHit upHit downHit','Hit with Egg Scatter, Charged Razor Rush, Jet Climb and Meteor Strike.'],
  ['PHOENIX_DRILL','Phoenix Fire Flow','phoenix','pigeon','main-battlefield',0,
    'halo fire upHit downHit','Release Cinder Halo. Land Snap Fire, Firespin and Faultfire. Use down in the air.'],
  ['ROADRUNNER_DRILL','Roadrunner Momentum Route','roadrunner','pigeon','main-battlefield',0,
    'momentum neutralHit road followup','Build 35% momentum, land Beep-Beep Blitz, use Painted Road and hit with Canyon Ricochet.'],
  ['ROOSTER_DRILL','Rooster Brood Command','rooster','pigeon','main-battlefield',0,
    'neutral side up down','Call a chick, toss it, lift with the brood and recall formation.'],
  ['PELICAN_DRILL','Pelican Cargo Routes','pelican','pigeon','main-battlefield',0,
    'cargo sideHit up downHit','Load cargo with Pouch Snare or down special. Use down again for Bilge Dump, hit Breakwater Run and use Thermal Sail.'],
  ['HUMMINGBIRD_DRILL','Hummingbird Needle Route','hummingbird','pigeon','main-battlefield',0,
    'needle finisher sideHit nectar','Land a three-hit Needle Barrage combo, hit with Flash Sip and set a Nectar Trap.'],
  ['TURKEY_DRILL','Turkey Feast Pressure','turkey','pigeon','main-battlefield',0,
    'feast neutralHit sideHit upHit','Place Feast Trap on the ground. Hit with Gobble Guard, Stampede and Panic Flap.'],
  ['PENGUIN_DRILL','Penguin Fort Routes','penguin','pigeon','main-battlefield',0,
    'fort ball neutralHit upHit','Build Snow Fort. Use side special next to it to roll a snowball. Land Belly Slide and Rocket Flop.'],
  ['SHOEBILL_DRILL','Shoebill Stance Control','shoebill','pigeon','main-battlefield',0,
    'neutral sideHit upHit counter','Use Death Stare, land Heavy Bill Thrust and Marsh Lift, then enter Statue Counter.'],
  ['MOCKINGBIRD_DRILL','Mockingbird Lounge Route','mockingbird','pigeon','main-battlefield',0,
    'lounge copy mimic routeHit','Set Forest Lounge near the dummy, capture and use its neutral, then land a side or up special.'],
  ['RAZORBILL_DRILL','Razorbill Razor Sequence','razorbill','pigeon','main-battlefield',0,
    'storm sideHit upHit counter','Land Razor Storm, Skimming Razor and Cliff Shear, then use Counter Cut.'],
  ['GRINCHHAWK_DRILL','Grinch-Hawk Gift Route','grinchhawk','pigeon','main-battlefield',0,
    'neutralHit sideHit upHit gift','Hit Heart Snatch, Sleigh Crash and Chimney Flap, then place Fake Present.'],
  ['KIWI_DRILL','Kiwi Groundwork','kiwi','pigeon','main-forest',0,
    'neutral side up down','Use Rapid Probe, Burrow Charge, Spring Kick and Earth Stomp.'],
  ['PTERODACTYL_DRILL','Pterodactyl Sky Control','pterodactyl','pigeon','main-battlefield',0,
    'neutral side up down snatch toss','Use all four specials. Catch the dummy with Sky Snatch and release Shift to throw.']
].map(([id,title,player,dummy,stage,preset,goals,hint],index)=>({
  id,title,player,dummy,stage,preset,goals:goals.split(' '),hint,index
}));

export const saveKey='birdfight3-web.academy.v1';
export class Badges{
  constructor(storage){
    this.storage=storage;this.done=new Set();
    try{
      const saved=JSON.parse(storage.getItem(saveKey)||'[]');
      for(const lesson of lessons)if(saved.includes(lesson.id))this.done.add(lesson.id);
    }catch{this.local=true;}
  }
  earn(id){
    this.done.add(id);
    try{this.storage.setItem(saveKey,JSON.stringify([...this.done]));}
    catch{this.local=true;}
  }
}
