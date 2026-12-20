// java.util.Random.nextInt(bound) for desktop menu and route generation.
// nextInt(2) also consumes the same high bit as Random.nextBoolean().
export function randomInt(seed){
  const mask=(1n<<48n)-1n,mult=0x5deece66dn;
  let state=(seed^mult)&mask;
  return bound=>{
    let bits;
    do{
      state=(state*mult+11n)&mask;
      bits=Number(state>>17n);
      if((bound&(bound-1))===0)return Math.floor(bound*bits/0x80000000);
    }while(bits-bits%bound+bound-1>=0x80000000);
    return bits%bound;
  };
}
