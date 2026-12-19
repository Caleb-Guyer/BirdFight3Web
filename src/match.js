// Bird Fight 3. Match coordinates are relative to the center of Battlefield's floor.
// A fighter's position is the midpoint between their feet. All times are ticks.
export const HZ = 60, LIMIT = 150 * HZ, STOCKS = 3;
export const LEFT = 1, RIGHT = 2, UP = 4, ATTACK = 8, SPECIAL = 16, DOWN = 32, GRAB = 256;
export const platforms = [
  {left:-600, right:600, y:0}, {left:-480, right:-120, y:-260},
  {left:120, right:480, y:-260}, {left:-210, right:210, y:-420}
];
export const profiles = [
  {name:'Eagle', speed:4.2, power:9, jump:19, lift:.6, dealt:1.05, taken:.95, rate:1.05, ult:1},
  {name:'Penguin', speed:3.15, power:8, jump:9, lift:0, dealt:1.1, taken:.9, rate:1.1, ult:1.05}
];
export const clamp = (v, lo, hi) => Math.min(hi,Math.max(lo,v));
const direction = mask => Number(!!(mask & RIGHT)) - Number(!!(mask & LEFT));
const covers = (p,x) => x >= p.left - 20 && x <= p.right + 20;
const surface = (x,y) => platforms.findLast(p=>covers(p,x) && p.y>=y-2);
const actions = ATTACK | SPECIAL | GRAB;
const heavy = ['rush','slide','fall','flop','sovereign','throw'];
function fighter(id) {
  const sign = id ? -1 : 1;
  return {
    id, facing:sign, x:-134.4*sign, y:0, vx:0, vy:0, floor:platforms[0],
    stocks:STOCKS, percent:0, ult:0, shield:60, guarding:false, parry:0, regen:0,
    stun:0, invuln:0, lag:0, dash:0, double:true, canRise:true, jump:0, coyote:0,
    move:null, last:0, tap:0, tapTime:0, shieldTap:0, buffer:0, bufferTime:0,
    cooldown:{}, respawn:0, flash:0, ai:0, nextAI:0, drop:0, flight:0,
    reaction:0, held:0, aim:0, ledge:0, ledgeLock:0
  };
}
function start(b, type, duration, attributes={}) {
  b.guarding=false;
  b.parry=b.jump=b.dash=0;
  b.move={type, duration, t:0, hit:false, ...attributes};
  return b.move;
}
function resetAir(b) {
  b.canRise=b.double=true;
  b.flight=0;
}
function canAct(b) {
  return !b.stun && !b.lag && !b.held && !b.move && !b.respawn && !b.ledge;
}
function release(b, lag=0) {
  b.move=null;
  b.lag=lag;
}
function meter(b,amount) {
  b.ult=Math.min(100,b.ult+amount*profiles[b.id].ult);
}
export class Match {
  constructor(mode='normal', seed=0x5b1d3) {
    this.mode=mode;
    this.seed=seed>>>0;
    this.birds=[fighter(0),fighter(1)];
    this.shots=[];
    this.fort=null;
    this.events=[];
    this.time=LIMIT;
    this.ticks=0;
    this.freeze=0;
    this.winner=null;
    this.overtime=false;
  }
  random() {
    this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  emit(kind,b,detail='',x=b.x,y=b.y-44) {
    this.events.push({kind,id:b.id,x,y,detail,facing:b.facing});
  }
  // The AI produces the same held-button mask as a human. It cannot teleport or skip recovery.
  cpu(b,o) {
    if(b.respawn) return 0;
    const dx=o.x-b.x, d=Math.abs(dx), dy=o.y-b.y;
    const toward=dx>0?RIGHT:LEFT, home=b.x>0?LEFT:RIGHT;
    const level=this.mode==='easy'?0:this.mode==='hard'?2:1;
    const away=toward===LEFT?RIGHT:LEFT;
    const nearEdge=Math.abs(b.x)>495;
    const offstage=Math.abs(b.x)>595 || b.y>30;
    if(b.held) return this.ticks%2?ATTACK:UP;
    if(b.ledge) return home|UP;
    if(offstage && !b.stun) {
      if (b.canRise && b.vy>=0 && b.y>-90) return home|UP|SPECIAL;
      if (b.double && b.vy>0) return home|UP;
      return home;
    }
    if(b.move?.type==='aim') return b.move.t<28?SPECIAL:0;
    if(b.move?.type==='charge') return b.move.t < b.aim ? SPECIAL : 0;
    if(b.move?.type==='windup') return b.move.t < b.aim ? ATTACK : 0;
    if(b.move?.type==='hold') return toward|ATTACK;
    if(b.stun) {
      b.reaction=[26,11,3][level];
      return home;
    }
    if(b.move) {
      b.reaction=[32,15,3][level];
      return nearEdge?home:toward;
    }
    if(b.reaction>0) {
      b.reaction--;
      b.nextAI=0;
      return nearEdge?home:0;
    }
    if(o.respawn) return Math.abs(b.x)>65?home:0;
    if (this.ticks<b.nextAI) {
      if(nearEdge && direction(b.ai)===Math.sign(b.x) && !b.move) return home;
      return b.ai;
    }
    const roll=this.random();
    b.nextAI=this.ticks+Math.floor(5+this.random()*7)+(2-level)*5;
    b.aim=6+Math.floor(this.random()*24);
    let mask=toward;
    if (level<2 && this.random()<(level===0?.42:.16)) {
      b.ai=nearEdge?home:0;
      return b.ai;
    }
    if (b.ult>=100 && (!b.id || d<320)) mask=SPECIAL;
    else if(o.invuln>18 && d<225) mask=nearEdge?DOWN:away;
    else if(o.move && d<160 && !b.move && b.floor && roll<.07+.105*level) mask=DOWN;
    else if(nearEdge && Math.abs(o.x)>595 && Math.sign(dx)===Math.sign(b.x)) mask=d<125?toward|ATTACK:home;
    else if(d<106 && Math.abs(dy)<94) {
      if (o.guarding || roll<.16) mask=GRAB|toward;
      else if (roll<.27 && !nearEdge) mask=away;
      else if (roll<.38) mask=UP|ATTACK;
      else if (roll<.51 && !b.cooldown.neutral) mask=SPECIAL;
      else mask=(roll>.7?toward:0)|ATTACK;
    } else if(dy<-122 && d<230) {
      mask=toward|UP;
      if(b.canRise && (d<120 || b.id)) mask|=SPECIAL;
    } else if (dy>110 && b.floor && b.floor.y<0) mask=DOWN|UP;
    else if (d>170 && d<570 && Math.abs(dy)<86 && !nearEdge) {
      if (b.id && !this.fort && !b.cooldown.down && roll<.12 && b.floor) mask=DOWN|SPECIAL;
      else if(!b.cooldown.side && (this.fort || roll<.38)) mask=toward|SPECIAL;
      else if(!b.cooldown.neutral && roll<.57 && b.facing===Math.sign(dx)) mask=SPECIAL;
      else if(roll>.94 && b.floor) mask|=UP;
    } else if(d<145 && Math.abs(dy)<115) mask=toward|ATTACK;
    else if(!b.floor && dy>125 && d<110) mask=DOWN|SPECIAL;
    if (mask & b.last & actions) { b.nextAI=this.ticks+2; mask &= ~actions; }
    b.ai=mask;
    return mask;
  }
  step(p1=0,p2=0) {
    this.events.length=0;
    if(this.winner!==null) return;
    if(this.freeze>0) { this.freeze--; return; }
    this.ticks++;
    this.time--;
    const [a,b]=this.birds;
    if(this.mode!=='local') p2=this.cpu(b,a);
    this.input(a,b,p1);
    this.input(b,a,p2);
    for(const f of this.birds) if (!f.respawn && !f.held) this.motion(f);
    for(const f of this.birds) {
      if(f.held) {
        const captor=this.birds[1-f.id];
        f.x=captor.x+captor.facing*68;
        f.y=captor.y-8;
        f.vx=f.vy=0;
        f.floor=null;
      }
    }
    if(!a.respawn && !b.respawn && !a.held && !b.held &&
       a.floor && a.floor===b.floor && Math.abs(a.x-b.x)<63 &&
       !heavy.includes(a.move?.type) && !heavy.includes(b.move?.type)) {
      const push=(63-Math.abs(a.x-b.x))*.5*(Math.sign(a.x-b.x)||-1);
      a.x-=push; b.x+=push;
    }
    // Stage both melee hits before applying them, allowing simultaneous trades.
    const strikes=[];
    for(const f of this.birds) this.strike(f,this.birds[1-f.id],strikes);
    for(const hit of strikes) this.hit(...hit);
    this.projectiles();
    if(this.fort && (--this.fort.life<=0||this.fort.hp<=0)) this.breakFort();
    for(const f of this.birds) {
      if (!f.respawn && (Math.abs(f.x)>1040 || f.y>510 || f.y<-1430)) this.ko(f);
    }
    if(a.stocks===0 || b.stocks===0 || this.time<=0) {
      const diff=a.stocks-b.stocks || Math.round(b.percent)-Math.round(a.percent);
      if(diff && (a.stocks || b.stocks)) {
        this.winner=diff>0?0:1;
        this.emit('win',this.birds[this.winner]);
      } else {
        this.overtime=true;
        this.time=30*HZ;
        this.shots=[]; this.fort=null;
        this.birds=[fighter(0),fighter(1)];
        for(const f of this.birds) { f.stocks=1; f.percent=150; }
        this.emit('call',this.birds[0],'SUDDEN DEATH',0,-300);
      }
    }
  }
  input(b,o,mask) {
    const p=profiles[b.id], dir=direction(mask), pressed=mask & ~b.last;
    const down=!!(mask&DOWN), up=!!(mask&UP);
    b.last=mask;
    if(b.respawn) {
      if(--b.respawn===0) {
        const stocks=b.stocks, ult=b.ult;
        Object.assign(b,fighter(b.id),{stocks,ult,y:-590,floor:null,invuln:120});
        this.emit('spawn',b);
      }
      return;
    }
    for(const k of ['invuln','stun','lag','parry','regen','flash','coyote','tapTime','dash','shieldTap','drop','ledgeLock','bufferTime']) if(b[k]>0)b[k]--;
    for(const k in b.cooldown) b.cooldown[k]=Math.max(0,b.cooldown[k]-p.rate);
    if(!b.bufferTime) b.buffer=0;
    if(pressed&actions) { b.buffer=pressed&actions; b.bufferTime=6; }
    if(b.held) {
      b.held-=1+(pressed?4:0);
      if(b.held<=0 || o.move?.type!=='hold') {
        b.held=0; b.invuln=12; b.vy=-7; b.vx=-o.facing*3;
        if(o.move?.type==='hold') release(o,12);
      }
      return;
    }
    if(b.ledge) {
      if((pressed & (UP|ATTACK|DOWN)) || dir===-Math.sign(b.x) || --b.ledge<=0) {
        b.ledge=0; b.ledgeLock=38; b.vx=-Math.sign(b.x)*5;
        b.vy=down?2:up?-19:-11;
        if(down) b.vx=0;
      }
      return;
    }
    if(b.stun) {b.vx+=dir*.14; return;}
    if(!b.guarding && !b.regen) b.shield=Math.min(60,b.shield+.32);
    if(b.move) {
      this.advance(b,o,mask,pressed);
      return;
    }
    if(b.lag) { b.vx*=.88; return; }
    if(b.jump && --b.jump===0) {
      b.vy=-p.jump; b.floor=null; b.coyote=0;
      this.emit('jump',b);
    }
    if(dir) b.facing=dir;
    if (b.buffer && canAct(b)) {
      const buffered=b.buffer;
      b.buffer=0;
      b.invuln=0;
      const way=down?'down':up?'up':dir?'side':'neutral';
      if(buffered&GRAB) {
        start(b,'grab',24,{way}); b.vx+=b.facing*3.2;
        this.emit('swing',b); return;
      }
      if(buffered&SPECIAL && this.special(b,o,way)) return;
      if(buffered&ATTACK) {
        if(b.floor && way!=='neutral') start(b,'windup',36,{way});
        else this.normal(b,way,0);
        return;
      }
    }
    if(down && b.floor && b.floor.y<0 && ((pressed&UP) || ((pressed&DOWN) && b.shieldTap))) {
      b.drop=12; b.guarding=false; b.floor=null; b.vy=3; b.y+=4;
      return;
    }
    if(pressed&DOWN) b.shieldTap=16;
    if((pressed&UP) && !b.jump) {
      if(b.floor || b.coyote) b.jump=3;
      else if(b.double) {
        b.double=false; b.vy=-p.jump*.75;
        this.emit('jump',b);
      }
    }
    if(down && b.floor && !b.jump && b.shield>0) {
      if(!b.guarding) b.parry=3;
      b.guarding=true; b.dash=0;
      b.shield-=.18; b.regen=40;
      if(b.shield<=0) this.breakShield(b);
    } else {b.guarding=false; b.parry=0;}
    if ((pressed&(LEFT|RIGHT)) && dir && !b.guarding) {
      if (b.tap===dir && b.tapTime && b.floor) { b.dash=12; this.emit('dash',b); }
      b.tap=dir; b.tapTime=12;
    }
    const speed=p.speed*(b.id===0 && b.y<-720?1.2:1);
    const target=b.guarding?0:dir*speed;
    b.vx=b.vx*(b.floor?.75:.9)+target*(b.floor?.45:.2);
    if(b.dash && b.floor) b.vx=b.tap*speed*2.8;
    if(!b.floor && up && b.flight<25 && p.lift) {b.vy-=p.lift; b.flight++;}
    if(!b.floor && down && b.vy>=-.35) b.vy=Math.min(21.25,b.vy+1.6);
  }
  normal(b,way,charge) {
    const quick=way==='neutral';
    const startup=(quick?4:6)+b.id;
    start(b,'attack',startup+(quick?15:21),{way,charge,startup});
    b.vx*=.72; this.emit('swing',b,charge);
  }
  special(b,o,way) {
    if(b.ult>=100) {
      b.ult=0;
      b.vx=b.vy=0;
      if(b.id===0) {
        b.floor=null; b.invuln=118;
        start(b,'aim',90,{x:o.x,y:o.y});
        this.emit('call',b,'SKY SOVEREIGN');
      } else {
        b.invuln=178;
        start(b,'fortress',178);
        this.emit('call',b,'ABSOLUTE ZERO');
      }
      return true;
    }
    if(b.cooldown[way] || (way==='up' && !b.canRise)) return false;
    if(way==='up') {
      b.vx=b.facing*(b.id?3.9:3.1);
      b.vy=b.id?-16.5:-14.4;
      b.floor=null; b.canRise=false; b.double=!!b.id;
      start(b,b.id?'rocket':'rise',b.id?24:16);
      this.emit('lift',b);
    } else if(!b.id && way==='down') {
      if(b.floor) {b.vy=-8; b.floor=null; start(b,'dive',10);}
      else start(b,'fall',120);
      b.cooldown.down=120;
      b.vx*=.55;
    } else if(!b.id || way==='neutral') {
      start(b,'charge',b.id?72:way==='side'?42:48,{way});
      b.vx*=.45;
    } else if(way==='down' && b.floor) {
      const x=clamp(b.x+b.facing*92,b.floor.left+32,b.floor.right-32);
      this.fort={x,y:b.y,hp:64,life:330};
      b.cooldown.down=62;
      start(b,'build',16);
      this.emit('ice',b,'',x,b.y-45);
    } else {
      const fort=this.fort;
      const drop=way==='down';
      const roll=!drop && b.floor && fort && Math.abs(fort.y-b.y)<26 && (fort.x-b.x)*b.facing>0 && Math.abs(fort.x-b.x)<190;
      let x=b.x+b.facing*74;
      if(roll) {x=fort.x;this.breakFort();}
      this.shots.push({kind:drop?'drop':roll?'ball':'ice',id:b.id,x:drop?b.x:x,y:b.y-45,
        vx:drop?0:b.facing*(roll?9.4:5.8),vy:drop?10:roll?-2.1:-.6,r:roll?43:31,life:156,
        damage:roll?22:drop?15:10,force:roll?14:9});
      b.cooldown[way]=drop?62:46;
      b.vx-=b.facing*1.8;
      start(b,'cast',13);
      this.emit('ice',b);
    }
    return true;
  }
  advance(b,o,mask,pressed) {
    const m=b.move;
    m.t++;
    const type=m.type;
    const dir=direction(mask);
    if(type==='windup' || type==='charge') {
      b.vx*=.76;
      if(dir) b.facing=dir;
      if(m.t>=m.duration || !(mask&(type==='charge'?SPECIAL:ATTACK))) {
        const q=m.t/m.duration;
        if(type==='windup') this.normal(b,m.way,q);
        else if(b.id) {
          start(b,'slide',30,{charge:q}); b.cooldown.neutral=32+30;
          this.emit('dash',b);
        } else if(m.way==='side') {
          start(b,'rush',(b.floor?18:16)+Math.round(q*11),{charge:q,grounded:!!b.floor});
          b.cooldown.side=48+Math.round(q*12); this.emit('dash',b);
        } else {
          const n=1+Math.min(3,Math.floor(m.t/12));
          for (let i=0;i<n;i++) {
            const s=i-(n-1)*.5;
            this.shots.push({id:0,kind:'egg',x:b.x+b.facing*(38.4-30*i),y:b.y-47+s*8,
              vx:b.facing*(13.2*(1+q*.12)-i*.15),vy:s*.62-.35,life:84,r:13,damage:5+Math.round(2*q),force:5+q*2});
          }
          start(b,'cast',16); b.cooldown.neutral=52; this.emit('swing',b);
        }
      }
      return;
    }
    if(type==='hold') {
      b.vx*=.72;
      if(!o.held) {release(b,8);return;}
      if(m.t>=18 || pressed&actions) {
        if(dir) b.facing=dir;
        o.held=0;
        o.x=b.x+b.facing*60;
        this.hit(b,o,b.id?10:12,12,(mask&UP)?-1.38:(mask&DOWN)?-.12:-.51,'throw');
        release(b,15);
      }
      return;
    }
    if(type==='aim') {
      m.x=clamp(m.x+dir*12.5,-800,800);
      m.y=clamp(m.y+((mask&DOWN?1:0)-(mask&UP?1:0))*10,-640,110);
      b.y+=(-790-b.y)*.24;
      b.vx=b.vy=0;
      if(m.t>=90 || (m.t>=12 && !(mask&SPECIAL))) {
        start(b,'sovereign',28,{x:m.x,y:m.y,fromX:b.x,fromY:b.y});
      }
      return;
    }
    if(type==='sovereign') {
      const t=(m.t/28)**2;
      b.x=m.fromX+(m.x-m.fromX)*t; b.y=m.fromY+(m.y-m.fromY)*t;
      if(m.t>=28) {
        const d=Math.hypot(o.x-b.x,o.y-b.y);
        this.emit('slam',b);
        if(d<226) this.hit(b,o,d<86?30:18,d<86?24:17,-.7,'sovereign');
        b.invuln=0;
        release(b,d<226?8:28);
      }
      return;
    }
    if(type==='fortress') {
      if(m.t>=8 && (m.t-8)%21===0 && m.t<=113) {
        const x=clamp(o.x,b.x-320,b.x+320);
        this.shots.push({id:b.id,kind:'comet',x,y:o.y-510,goal:o.y,vx:0,vy:0,r:45,life:55,damage:13,force:12});
        this.emit('ice',b);
      }
    } else if(type==='rush') {
      b.vx=b.facing*(m.grounded?13.8:12.4)*(1+.74*m.charge);
      if(!b.floor) b.vy=Math.min(1,b.vy);
    } else if(type==='slide') b.vx=b.facing*(9+10*m.charge)*(1-.35*m.t/30);
    else if(type==='rise' || type==='rocket') {
      b.vy=type==='rise'?-14.4:-16.5;
      b.vx=b.vx*.86+dir*(type==='rise'?.87:1.12);
    } else if(type==='fall' || type==='flop') {
      b.vy=type==='fall'?23:17;
      b.vx=b.vx*.88+dir*.7;
    } else if(type!=='dive') b.vx=b.vx*(b.floor?.81:.91)+(b.floor?0:dir*.38);
    if(m.t>=m.duration) {
      if(type==='dive') start(b,'fall',120);
      else if(type==='rocket') start(b,'flop',70,{hit:m.hit});
      else {
        if(heavy.includes(type)) b.vx*=.4;
        release(b,heavy.includes(type)?9:0);
      }
    }
  }
  motion(b) {
    if(b.ledge || ['aim','sovereign','fortress'].includes(b.move?.type)) return;
    const from=b.y, wasOn=b.floor;
    if(b.stun) b.vx*=.975;
    b.x+=b.vx;
    b.vy=Math.min(30,b.vy+.75);
    b.y+=b.vy;
    b.floor=null;
    if(b.vy>=0) {
      const p=surface(b.x,from);
      if(p && b.y>=p.y && from<=p.y+.01 && (!b.drop || p.y===0)) {
        b.y=p.y; b.vy=0; b.floor=p;
        resetAir(b);
        if(!wasOn) {
          if(['fall','flop'].includes(b.move?.type)) {
            start(b,'slam',18,{hit:b.move.hit}); this.emit('slam',b);
          } else if(from<p.y-4) this.emit('land',b);
          if(b.stun) b.vx*=.78;
        }
      }
    }
    if(wasOn && !b.floor && b.vy>=0) b.coyote=5;
    if(!b.floor && !b.stun && !b.ledgeLock && !b.move && b.vy>=0 &&
       Math.abs(b.x)>600 && Math.abs(b.x)<661 && b.y>=0 && b.y<90) {
      b.x=Math.sign(b.x)*635; b.y=58; b.vx=b.vy=0; b.ledge=36;
      b.invuln=22; resetAir(b);
    }
    if(this.fort && !b.id && Math.abs(b.x-this.fort.x)<70 &&
       b.y>this.fort.y-84 && b.y<this.fort.y+70 && !b.stun) {
      b.x=this.fort.x+70*(Math.sign(b.x-this.fort.x)||-b.facing);
      b.vx=0;
    }
  }
  strike(b,o,hits) {
    const m=b.move;
    if(!m || m.hit || b.respawn || b.held) return;
    const t=m.t, type=m.type;
    let reach=0,back=40,top=95,bottom=65,damage=0,force=0,angle=-.52;
    const p=profiles[b.id];
    if(type==='grab' && t>=5 && t<=9) {
      if(!o.held && !o.respawn && !o.invuln && o.move?.type!=='hold' &&
         Math.abs(o.y-b.y)<78 && (o.x-b.x)*b.facing>-20 && (o.x-b.x)*b.facing<98) {
        release(o); o.held=46; o.guarding=false; o.stun=0;
        start(b,'hold',24); this.emit('grab',b);
      }
      return;
    }
    if(type==='attack' && t>=m.startup && t<=m.startup+4) {
      const up=m.way==='up', down=m.way==='down', neutral=m.way==='neutral';
      reach=up?98:neutral?112:144; top=up?162:down?61:97; bottom=down?132:68;
      back=up?86:28;
      damage=(p.power+(neutral?0:3))*(1+.68*m.charge);
      force=(neutral?7:9)+m.charge*6;
      angle=up?-1.19:down?(b.floor?-.36:.95):-.51;
    } else if(type==='rush'||type==='slide') {
      reach=type==='slide'?103:118;
      damage=(b.id?12:14)*(1+.55*m.charge);
      force=10.5+m.charge*6; angle=-.41;
    } else if(type==='rise'||type==='rocket') {
      reach=back=96; top=138; damage=b.id?10:12; force=12; angle=-1.28;
    } else if(type==='fall'||type==='flop'||(type==='slam'&&t<4)) {
      reach=back=type==='slam'?157:92; bottom=122; damage=b.id?15:18;
      force=14; angle=type==='slam'||o.floor?-.85:1.12;
    } else return;
    if(this.fort && !b.id && Math.abs(this.fort.x-b.x)<reach+30 && Math.abs(this.fort.y-b.y)<top) {
      this.fort.hp-=damage*2.5; m.hit=true; this.emit('ice',b,'',this.fort.x,this.fort.y-42); return;
    }
    const dx=(o.x-b.x)*b.facing,dy=o.y-b.y;
    if(!o.invuln && !o.respawn && dx>=-back && dx<=reach && dy>=-top && dy<=bottom) {
      m.hit=true;
      hits.push([b,o,damage,force,angle,type]);
    }
  }
  hit(b,o,damage,force,angle,type) {
    if(o.invuln || o.respawn) return;
    const dir=Math.sign(o.x-b.x)||b.facing;
    if(o.guarding && type!=='throw') {
      if(o.parry) {
        this.emit('parry',o); meter(o,12);
        if(Math.abs(o.x-b.x)<175) { release(b); b.stun=24; b.vx=-dir*4; }
        o.invuln=9; this.freeze=5;
      } else {
        o.shield-=damage*1.18; o.regen=48; o.vx=dir*force*.38;
        this.emit('block',o);
        if(o.shield<=0) this.breakShield(o);
      }
      return;
    }
    const passive=b.id?1:b.y<-720?1.3:b.y<-320?1.1:1;
    const dealt=Math.max(1,Math.round(damage*profiles[b.id].dealt*profiles[o.id].taken*passive));
    o.percent+=dealt;
    if(!['sovereign','comet'].includes(type)) meter(b,dealt*.83);
    meter(o,dealt*.52);
    const speed=force*(.79+o.percent/104);
    o.vx=dir*speed*Math.cos(angle); o.vy=speed*Math.sin(angle);
    o.stun=Math.min(52,Math.round(5+speed*1.04));
    o.flash=6; o.held=o.jump=o.dash=o.ledge=0;
    if(o.move?.type==='hold') b.held=0;
    o.floor=null; release(o);
    this.freeze=Math.max(this.freeze,force>=13?6:force<8?2:4);
    this.emit('hit',o,{dealt,speed,dir,type});
  }
  breakShield(b) {
    b.guarding=false; b.shield=0; b.stun=75; b.vy=-12; b.regen=40;
    this.emit('break',b);
  }
  breakFort() {
    this.emit('ice',this.birds[1],'',this.fort.x,this.fort.y-38);
    this.fort=null;
  }
  projectiles() {
    this.shots=this.shots.filter(s=>{
      const b=this.birds[s.id], o=this.birds[1-s.id];
      const prev=s.y;
      if(s.kind==='comet' && s.life>40) {s.life--;return true;}
      s.x+=s.vx; s.y+=s.vy;
      s.vy+=s.kind==='egg'?.075:s.kind==='comet'?1.4:.56;
      if(this.fort && !s.id && Math.abs(s.x-this.fort.x)<s.r+40 && Math.abs(s.y-this.fort.y+42)<s.r+42) {
        this.fort.hp-=s.damage*2; this.emit('ice',b,'',s.x,s.y); return false;
      }
      if(!o.respawn && !o.invuln && Math.hypot(s.x-o.x,s.y-o.y+40)<=s.r+40) {
        this.hit(b,o,s.damage,s.force,-.52,s.kind);
        return false;
      }
      // Fortress waves target the victim's level, passing through higher perches.
      if(s.kind==='comet' && s.y+s.r>=s.goal) {
        this.emit('ice',b,'',s.x,s.goal); return false;
      }
      if(s.vy>=0 && s.kind!=='comet') {
        const p=surface(s.x,prev+s.r);
        if(p && s.y+s.r>=p.y && prev+s.r<=p.y+.01) {
          if(s.kind==='ice'||s.kind==='ball') {s.y=p.y-s.r;s.vy=0;}
          else { this.emit(s.id?'ice':'land',b,'',s.x,s.y);return false; }
        }
      }
      return --s.life>0 && Math.abs(s.x)<1150 && s.y<620;
    });
  }
  ko(b) {
    this.emit('ko',b);
    if(b.id && this.fort) this.breakFort();
    this.shots=this.shots.filter(s=>s.id!==b.id);
    b.stocks--; b.respawn=72; b.held=0; b.guarding=false;
    b.percent=0; b.ult*=.5; release(b);
    this.freeze=8;
  }
}
