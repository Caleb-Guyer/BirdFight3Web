export const rockSkin='NULL_ROCK_VULTURE';
export const rockMoves=['Dark Flock','Eye Lasers','Vulture Henchmen','Blood Spear Rain','Ultimate Dark Flock'];
export const isRock=(key,skin)=>key==='vulture'&&skin===rockSkin;
export const rockBird=bird=>({...bird,name:'The Null Rock',skinKey:rockSkin,moves:rockMoves});
export const canSelectRock=(vault,key)=>key==='vulture'&&vault.birds.includes(key)&&vault.owned.includes(rockSkin);

// Local progress belongs to a locked, non-random slot. A wrong direction
// restarts at one if it is also the first input of the sequence.
const sequence='UUDDLR';
export class RockSelector{
  progress=new Map();
  letters='';
  reset(){this.progress.clear();this.letters='';}
  direction(slot,dir,eligible,select){
    if(!eligible){this.progress.delete(slot);return false;}
    if(!dir)return false;
    const index=this.progress.get(slot)||0;
    const next=sequence[index]===dir?index+1:dir==='U'?1:0;
    if(next===sequence.length){this.progress.delete(slot);select();}
    else this.progress.set(slot,next);
    return index>0||next>0;
  }
  letter(key,eligible,select){
    if(!eligible){this.letters='';return false;}
    if(!/^[a-z]$/i.test(key))return false;
    this.letters=(this.letters+key.toUpperCase()).slice(-4);
    if(this.letters!=='NULL')return false;
    this.letters='';select();return true;
  }
}
