// Per-match observations live outside simulation state, replays and online hashes.
export const diagnostics=new WeakMap();
export class MatchStats{
  constructor(game){
    this.moves=new Map();
    this.landed=new WeakSet();
    this.players=new WeakMap();
    this.next=0;this.frames=0;this.draw=0;this.update=0;
    diagnostics.set(game,this);
  }
  player(b){
    if(!this.players.has(b))this.players.set(b,{specials:0,hits:0,damage:0});
    return this.players.get(b);
  }
  row(b,use){
    const name='P'+(b.id+1)+' '+use.name;
    if(!this.moves.has(name))this.moves.set(name,{name,casts:0,hits:0,damage:0});
    return this.moves.get(name);
  }
  cast(b,use,special){
    if(!use)return;
    this.row(b,use).casts++;
    if(special)this.player(b).specials++;
  }
  hit(b,use,dealt,special){
    if(!use||dealt<=0)return;
    const row=this.row(b,use);
    row.damage+=dealt;
    if(special)this.player(b).damage+=dealt;
    if(this.landed.has(use))return;
    this.landed.add(use);row.hits++;
    if(special)this.player(b).hits++;
  }
  lines(game,effects){
    const sec=Math.max(1,(game.session||game.ticks)/60);
    const lines=['F3  •  '+game.arena.data.name+'  /  '+game.ticks+' ticks  /  '+(this.fps||0)+' FPS',
      'Update '+this.update.toFixed(1)+' ms    Draw '+this.draw.toFixed(1)+' ms    FX '+effects+
      '    Items '+(game.items?.length||0)+'    Crows '+(game.crows?.length||0)];
    const cell=(v,n=6)=>String(v).padStart(n);
    lines.push('Fighter'.padEnd(17)+'   DPS   Specials   Hit%   Sp.Dmg   KO  Falls');
    for(const b of game.birds){
      if(!b.stocks&&b.id>0&&game.solo)continue;
      const s=game.stats[b.id],p=this.player(b);
      const name='P'+(b.id+1)+' '+(b.title||b.profile.name);
      lines.push(name.slice(0,17).padEnd(17)+cell((s.damage/sec).toFixed(1))+cell(p.specials,11)+
        cell(p.specials?Math.round(100*p.hits/p.specials)+'%':'–',7)+cell(Math.round(p.damage),9)+cell(s.kos,5)+cell(s.falls,7));
    }
    const rows=[...this.moves.values()].sort((a,b)=>b.damage-a.damage).slice(0,7);
    if(rows.length)lines.push('Top moves'.padEnd(39)+'Hits / Uses    Damage');
    for(const r of rows)lines.push(r.name.slice(0,36).padEnd(36)+cell(r.hits)+' / '+cell(r.casts,5)+cell(r.damage.toFixed(1),10));
    return lines.join('\n');
  }
  frame(panel,game,renderer,now,drew,update,draw){
    if(drew){this.frames++;this.draw=draw;}
    this.update=update;
    if(now<this.next)return;
    if(this.last)this.fps=Math.round(this.frames*1000/(now-this.last));
    this.frames=0;this.last=now;this.next=now+300;
    panel.textContent=this.lines(game,renderer.fx.length);
  }
}
