import {SoundCues} from './audio/cues.js';
import {clips} from './audio/desktop.js';

export const trailers={
  sunscorch:{title:'Sunscorch Update',duration:79,volume:.45},
  release:{title:'Full Release',duration:109,volume:.65}
};

export const clock=seconds=>{
  const t=Math.max(0,Math.floor(seconds));
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
};

// The release master has a finished stereo mix. Sunscorch uses the original
// desert music bed, with the live desktop sound triggers tied to video time.
const cues=[
  [0,'playJalapenoSfx'],[1.05,'playHitSound',28],
  [4.5,'playMatchIntroCountSfx'],[10,'playSwingSfx'],[14.5,'cut',1.12],
  [19,'playMatchIntroCountSfx'],[24.5,'cut',1.16],
  [29.5,'playJalapenoSfx'],[30.75,'playHitSound',24],
  [35.5,'playRoadrunnerRedlineExecutionSfx'],[35.5,'playHugewaveSfx'],
  [36.95,'playSwingSfx'],[38.55,'playSwingSfx'],
  [45.15,'playButterSfx'],[45.15,'playHitSound',32],
  [51.45,'playVaseBreakingSfx'],[55,'playHugewaveSfx'],
  [61,'playJalapenoSfx'],[63,'playHitSound',22],
  [66,'playMatchIntroGoSfx'],[78.8,'playAchievementSfx']
];

export function updateSounds(from,to){
  const sounds=new SoundCues();
  for(const [time,method,value] of cues){
    if(time<=from||time>to)continue;
    if(method==='cut')sounds.play(clips.buttonClickClip,.9*value);
    else sounds[method](value);
  }
  return sounds;
}
