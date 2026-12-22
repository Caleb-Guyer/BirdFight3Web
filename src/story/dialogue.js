import {scenes} from '../episodes.js';
import {birds} from '../catalog.js';

// Dynamic sections of the-still-sky-dialogue.txt. Preserve the original
// shot and motion on each line, including when the lead is also in the cast.
const relay=[
  ['Raven','raven','The reflections have formed opposite our line. Every signature is there—even the lead.','ESTABLISHING','RISE'],
  ['Eagle','eagle','Then the lead holds center. Three wings enter from the left as three reflections enter from the right.','WIDE','IDLE'],
  ['Penguin','penguin','When a corrupted group falls, the next group descends. Every surviving wing stays in the fight.','TWO_SHOT','IDLE'],
  ['Falcon','falcon','The living line keeps growing. Any bird that falls stays down.','CLOSE','RECOIL'],
  ['The Null Rock','vulture','Every wing. Returned.','REVEAL','RISE'],
  ['Eagle','eagle','Not returned. Countered. Keep the assault moving until the right-hand line is empty.','ACTION','ATTACK']
];
const duel=[
  ['Penguin','penguin','Charge is set. Everybody clear the center.','WIDE','IDLE'],
  ['The Null Rock','vulture','No.','REVEAL','RISE'],
  ['Falcon','falcon','The floor is splitting under every flock! Move!','ACTION','RECOIL'],
  ['The Null Rock','vulture','Still.','ACTION','ATTACK'],
  ['Penguin','penguin','The breach scattered the whole line through separate evacuation tunnels. The charge is still live.','WIDE','EXIT_LEFT'],
  ['Eagle','eagle','The walls sealed between us. Only one bird is still inside its reach.','CLOSE','RECOIL'],
  ['{hero}',null,'Then stop talking and seal the door behind me.','CLOSE','RISE'],
  ['The Null Rock','vulture','Alone.','REVEAL','IDLE']
];
export function phaseScene(mission,phase,hero,stageSong){
  const lead=birds.find(b=>b.key===hero).name;
  const objective=mission.phases[phase].label;
  const common=[
    ['{hero}',null,"Checkpoint's secure. "+objective+'.','ACTION','RISE'],
    ['Crown System',null,'Combat response updated. The next containment phase is active.','REVEAL','IDLE']
  ];
  const finale=mission.id==='the_null_rock';
  const [id,title,script]=finale&&phase===2?['null_echo_relay','The Counterpart Assault',relay]:
    finale&&phase===4?['final_duel','The Last Wing',duel]:['phase_'+phase,'Phase Break: '+objective,common];
  const lines=script.map(([speaker,bird,text,shot,motion])=>speaker==='{hero}'?
    {speaker:lead,bird:hero,text,shot,motion}:{speaker,bird,text,shot,motion});
  return {id:mission.id+'_'+id,title,location:scenes[mission.preSceneId].location,
    musicCue:script===common?stageSong:'music-null-rock.mp3',lines};
}
