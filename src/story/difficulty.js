// AdventureMissionTuning and StoryMissionController apply each mission's
// authored advantage independently to health, damage and objective timing.
const rules={
  easy:{health:.85,window:1.25},
  normal:{health:1,window:1},
  hard:{health:1.10,window:.90}
};

export function storyDifficulty({advantage,phases}){
  const difficulty={};
  for(const [level,{health,window}] of Object.entries(rules)){
    const a=advantage[level],enemy=a**-.35;
    const ticks=phases.map(({objective,targetTicks})=>{
      if(!targetTicks)return 0;
      const scale=['capture','hold-zone','reach-exit'].includes(objective)?a**.60:
        ['survive','protect'].includes(objective)?a**-.45:1;
      return Math.max(1,Math.round(targetTicks*window*scale));
    });
    // Null reflections skip the ordinary enemy health adjustment.
    difficulty[level]={ticks,hold:Math.max(30,Math.round(120*a**-.55)),
      hp:a**.85,ah:a**.65,ap:a**.35,eh:health*enemy,echoHp:enemy,ep:a**-.55};
  }
  return difficulty;
}
