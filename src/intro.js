// The desktop decrements the overlay before testing the input lock.
// Tick 180 is both the first playable update and the first GO frame.
const second=60,goFrames=40;
export const introFrames=3*second-1;

export function introLabel(game,remaining=game.introFrames){
  if(!game.introFrames)return '';
  if(!game.ticks)return String(1+Math.floor(remaining/second));
  return game.ticks<=goFrames?'GO!':'';
}

// Only the stage clock and swinging platforms advance during the countdown.
// No fighter updates, match timer, replay inputs, pickups or hazard attacks.
export function advanceIntro(game,remaining){
  const a=game.arena;
  a.stage.simTick=game.introFrames-remaining+1;
  a.movePlatforms(a.stage.simTick,game.birds);
  return remaining-1;
}
