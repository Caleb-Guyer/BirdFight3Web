// java.util.Random, shared by seeded routes, Flock Run battles and scenery.
// Give rendering its own instance so a frame never changes a combat roll.
export class JavaRandom{
  constructor(seed=0){this.setSeed(seed);}
  setSeed(seed){
    const n=BigInt(seed)^0x5deece66dn;
    this.lo=Number(n&0xffffffn);
    this.hi=Number(n>>24n&0xffffffn);
  }
  next(count){
    // Two 24-bit limbs preserve all 48 state bits without per-point BigInts.
    const v=this.lo*0xece66d+11;
    this.hi=(this.hi*0xece66d+this.lo*0x5de+Math.floor(v/16777216))&0xffffff;
    this.lo=v&0xffffff;
    return Math.floor((this.hi*16777216+this.lo)/2**(48-count));
  }
  nextDouble(){return (this.next(26)*134217728+this.next(27))/9007199254740992;}
  nextBoolean(){return this.next(1)!==0;}
  nextInt(n){
    if((n&(n-1))===0)return Math.floor(n*this.next(31)/2147483648);
    let v;
    do{v=this.next(31);}while(v-v%n+n-1>=2147483648);
    return v%n;
  }
}

export function randomInt(seed){
  const rng=new JavaRandom(seed);
  return bound=>rng.nextInt(bound);
}
