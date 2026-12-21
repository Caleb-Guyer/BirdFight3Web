import {DesktopSounds,clips,directions} from './desktop.js';

// StoryCampaignContent.directedShot and directedMotion. Use the original
// line number so selecting another hero never shifts authored directions.
export function direction(scene,index){
  const override=directions[scene.id+'-'+index];
  if(override)return override;
  const {speaker,text}=scene.lines[index];
  const seen=new Set(scene.lines.slice(0,index).map(l=>l.speaker));
  const first=!seen.has(speaker);
  const shot=!index?'ESTABLISHING':/look out|move!|get down|incoming|break the|cut the/i.test(text)?'ACTION':
    /the truth|i know|it was |is gone|is awake/i.test(text)?'REVEAL':
      first?'WIDE':index%4===3?'CLOSE':index%5===4?'PAN':'TWO_SHOT';
  const motion=first?(seen.size%2?'ENTER_RIGHT':'ENTER_LEFT'):shot==='ACTION'?'ATTACK':'IDLE';
  return {shot,motion};
}

export const tableaux=['BOSS_AFTERMATH','CROWN_DISCOVERY','DECISION','CROWN_TRANSFORMATION','CHANGED_WORLD','FINAL_PORTRAIT'];

// One tick of sound instructions. Only the output device varies pitch and
// gain, so playback, seeking and headless simulation have identical inputs.
export class SoundCues extends DesktopSounds {
  commands=[];
  clear(){this.commands.length=0;}
  stop(clip){this.commands.push({clip,stop:true});}
  play(clip,volume){this.commands.push({clip,volume,rate:1,priority:0});}
  vary(clip,volume,rate,spread,priority=0){
    this.commands.push({clip,volume,rate,spread,priority});
  }
  // Web Classic bosses share a warning clock. Use the matching desktop
  // attack sequence and phase-dependent pitch on each telegraph.
  classicWarning(style,phase,wave){
    const next=length=>(wave+1)%length;
    switch(style){
      case 'hollow-maestro-boss':this.vary(clips.hugewaveClip,.46,.72+next(3)*.12,0);break;
      case 'bellkeeper-boss':this.vary(clips.hugewaveClip,.38,.68+next(phase+2)*.13,0);break;
      case 'debt-engine-boss':this.vary(clips.hugewaveClip,.40,.60+next(phase+2)*.12,0);break;
      case 'opium-still-king-boss':this.vary(clips.hugewaveClip,.42,.64+next(phase>=2?3:2)*.13,0);break;
      case 'heisen-blue-sky-engine-boss':this.vary(clips.hugewaveClip,.43,.70+(wave%(phase+2))*.10,0);break;
      case 'titmouse-old-owl-boss':this.vary(clips.swingClip,.34,.58+(wave%4)*.09,0);break;
      case 'seamreaver-boss':this.vary(clips.hugewaveClip,.34,1.04+next(3)*.10,0);break;
    }
  }
  impact(vx,vy,damage,finisher=false){
    if(damage>0)this.playCombatImpactSfx(finisher?Math.max(42,damage):damage,Math.hypot(vx,vy),finisher);
  }
}
