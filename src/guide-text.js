// In the same order as the four directional inputs and neutral Ultimate.
const rise='Rise through opponents. Land or grab a ledge to recover the move.';
const drop='Dive in the air or send a shock wave both ways on the ground.';
const counter='Time the stance just before an incoming hit to counterattack.';
const ambush='Strike from alternating sides, then launch nearby rivals.';
const draw='Pull nearby rivals in and slow them before the finishing blast.';
const swarm='Call in a wave of allies. The final pass deals the heaviest hit.';
export const moveNotes={
  pigeon:['Hold for a longer, stronger peck.','Rush straight ahead and launch on contact.',rise,drop,'Climb inside a rising wave of seeds.'],
  eagle:['Hold to launch more eggs.','Hold to extend your rush and increase its power.',rise,'Dive from above and slam into the floor.','Steer the target, then dive from the sky.'],
  falcon:['Charge a tight spread of fast eggs.','Charge for more speed and reach.',rise,'Plunge into a heavy landing.','Catch a rival in a high-speed pass and launch them.'],
  phoenix:['Charge to heal and expand the ring of fire.','Shoot a fireball. Aim down from the air.','Rise with a series of spinning hits.',drop,'Recover health, then blast everyone nearby.'],
  hummingbird:['Land three separate jabs within the combo window to launch the rival.','Dash with brief protection at the start.',rise,'A triggered trap grants a burst of speed.',ambush],
  turkey:['Charge an area hit. The opening frames can counter.','Hold to keep charging forward.',rise,'Plant a trap on the ground or dive from the air.',draw],
  rooster:['Call another chick into formation.','Toss a chick at a rival.','Spend a chick for extra height.','Recall the brood for a close-range attack.',swarm],
  roadrunner:['Spend momentum on a close-range blast.','Rush forward, then ricochet back.',rise,'Lay a strip of road to refill momentum.','Sweep along the ground and carry a rival into a finisher.'],
  penguin:['Charge a long sliding tackle.','Shoot ice or push a nearby fort into a snowball.','Rocket up, then flop onto the stage.','Build a fort or drop ice from the air.','Shower the arena with ice from above.'],
  shoebill:['Catch an opponent facing away and slow them.','Step into a heavy, long-reaching thrust.',rise,counter,'Track the target with the beam, then fire along its path.'],
  mockingbird:['Use the neutral special captured by your lounge.','Charge a sweeping microphone strike.','Launch higher near the lounge.','Place a lounge near an opponent to copy their neutral.','Summon shadows to attack the opponent.'],
  razorbill:['Hold to release more blades.','Skim forward. Land before using it again in the air.',rise,counter,ambush],
  grinchhawk:['Reach out and steal health on contact.','Ride a sleigh. Press Jump or Shield to dismount.',rise,'Leave a surprise for anyone who comes close.','Rain down gifts before a final sleigh pass.'],
  vulture:['Add to your flock of homing crows.','A larger flock strengthens your glide.','Rise with a pair of crows.','Place bait to call crows in after a delay.',swarm],
  opiumbird:['Spend fuel on a larger cloud.','A fueled dash hits harder and can refund fuel.','Spend fuel for extra recovery damage.','Stay near the patch to refuel.',draw],
  titmouse:['Mark the opponent with a note.','A mark powers up this dash.','Catch marked enemies for bonus damage.','Tap to stash seeds. Hold down and Special for 18 frames to detonate the stashes.',swarm],
  bat:['Bounce a lance of sound off a surface. The reflected hit is stronger.','Launch a stronger ambush from a ceiling.','Rise faster from a ceiling hang.','Stall and dive. Hold Jump under a platform to hang and set up an ambush.',ambush],
  pelican:['Catch a rival to load cargo.','Spend cargo for a stronger, faster rush.','Climb with less cargo for more height.','Tap to load one cargo or hold for a full pouch. Use again to dump it.',draw],
  heisenbird:['Apply Brittle with a crystal cloud.','Shatter Brittle with a dash.','Spend fuel for extra recovery damage.','Place a node and stay nearby to refuel.',draw],
  raven:['Mark a rival with a quill.','Warp to your anchor or cross behind your target.','Return to your anchor and strike upward.','Leave a decoy that marks enemies. Use down again to swap positions.','Mark an opponent to improve pursuit and the finisher.'],
  goose:['Hold to extend the honk and build power. Nest Guard builds territory.','Barge through rivals.','Call your flock as you rise.','Set a nest to counter the next nearby hit.',swarm],
  kiwi:['Stay close for the last hit of the sequence.','Rush forward with protection at the start.',rise,drop,'Stampede back and forth at ground level.'],
  pterodactyl:['Send a rival flying with a sweeping gust.','Lunge forward in a narrow line.',rise,'Carry your opponent, then release to throw.','Catch a rival and drive them into the ground.']
};
