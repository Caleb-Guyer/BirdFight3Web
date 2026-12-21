// FightSetupClawState, in desktop layout units. Tokens belong to the lineup,
// not to the input holding them. One controller can set up all four slots.
const clamp=(n,end)=>Math.max(40,Math.min(end-40,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const offsets=[
  [[0,0]],
  [[-24,-16.5],[24,16.5]],
  [[-24,-22],[24,-22],[0,22]],
  [[-24,-22],[24,-22],[-24,22],[24,22]]
];

export class ClawBoard{
  constructor(docks,cards,width,height){
    this.width=width;this.height=height;
    this.cards=cards;this.docks=docks;
    this.picks=docks.map(()=>null);
    this.hands=docks.map(d=>({x:d.x,y:Math.max(40,d.y-54),holding:null}));
  }
  get busy(){return this.hands.some(h=>h.holding!==null);}
  owner(i){return this.hands.find(h=>h.holding===i);}
  move(i,dx,dy,seconds){
    const hand=this.hands[i],length=Math.hypot(dx,dy);
    if(!hand||!length)return;
    const speed=720*Math.max(0,seconds)/length;
    hand.x=clamp(hand.x+dx*speed,this.width);
    hand.y=clamp(hand.y+dy*speed,this.height);
  }
  token(i){
    const hand=this.owner(i);
    if(hand)return {x:hand.x+hand.dx,y:hand.y+hand.dy};
    const card=this.picks[i];
    if(!card)return this.docks[i];
    const sharing=this.picks.flatMap((c,j)=>c===card&&!this.owner(j)?[j]:[]);
    const [dx,dy]=offsets[sharing.length-1][sharing.indexOf(i)];
    return {x:card.x+dx,y:card.y+dy,small:sharing.length>1};
  }
  grab(i){
    const h=this.hands[i];
    if(!h||h.holding!==null)return null;
    let index=null,nearest=56;
    for(const j of this.docks.keys()){
      if(this.owner(j))continue;
      const d=distance(h,this.token(j));
      if(d<nearest||d===nearest&&(j===i||index===null)){index=j;nearest=d;}
    }
    if(index!==null){
      const center=this.token(index);
      h.holding=index;
      h.dx=center.x-h.x;h.dy=center.y-h.y;
    }
    return index;
  }
  under(i){
    const h=this.hands[i],point=h.holding===null?h:this.token(h.holding);
    let closest=null,min=Infinity;
    for(const c of this.cards){
      const d=distance(point,c);
      if(d<=.42*Math.min(c.width,c.height)&&d<min){closest=c;min=d;}
    }
    return closest;
  }
  place(i,card){
    if(this.owner(i)||card?.locked||card?.disabled)return false;
    this.picks[i]=card;
    return true;
  }
  release(i,cancel=false){
    const h=this.hands[i],slot=h.holding;
    if(slot===null)return null;
    const card=this.under(i);
    h.holding=null;
    if(cancel)return null;
    this.place(slot,card?.locked||card?.disabled?null:card);
    return {slot,card};
  }
}
