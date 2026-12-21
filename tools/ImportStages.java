// java tools/ImportStages.java ../BirdFight3  (JDK 25, desktop 26bbc03)
// Extract the same arena switch, reachability graph and simulation methods
// used by BirdGame3. Parse source only. No JavaFX runtime or profile access.
import com.sun.source.tree.*;
import com.sun.source.util.*;
import javax.tools.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class ImportStages extends ImportVisuals {
    static final Set<String> entry=names("paint drawClassicRoadrunnerRouteFeatures drawStageCaptureBackdrop hazards environment resolveFrostbiteSnowbankCollision "+
        "damageFrostbiteSnowbanks hitFrostbiteSnowbankWithIce isStandingOnFrostbiteSnowbank");
    static final Set<String> bridges=names("versusStageHazardsEnabled isAttackPressed isSpecialPressed isLeftPressed isRightPressed "+
        "isJumpPressed usesDamageScaledKnockback displayedDamageForBird canDamage nextParticleRandom scaledParticleBurstCount "+
        "recordAshfallGeyserSurvivalAchievement battlefieldSpawnCenterX isWorldRectOutsideCamera isBeaconCrownBattlefieldContext "+
        "isClassicStillKingArena isClassicBlightwingEncounter isNullRockCampaign isNullRockDuelPhase enemyStockCount longWinterThawProgress beaconCrownBossHealthRatio "+
        "firstClassicEnemyWithStocks classicRoadrunnerBoltCount");
    static final Set<String> props=names("x y width height bottom right start end bounds roof balcony segments facades balconyBraces integratedIntoFacade "+
        "hangers cableSpans deckRail lowerTruss allowedOpenEndpoints cablePoints");
    final Set<String> stubs=new TreeSet<>();
    static List<String> game;
    static String range(int start,int end){return String.join("\n",game.subList(start-1,end))+"\n";}
    public static void main(String[] args)throws Exception{
        Path dir=Path.of(args[0]).resolve("src/main/java/com/example/birdgame3");
        game=Files.readAllLines(dir.resolve("BirdGame3.java"));
        String raw=String.join("\n",game);
        // The other parts of drawGame and updateWorldFixed deal with fighters,
        // items, camera, HUD and match resolution. Those stay in the web engine.
        String add="\nvoid paint(GraphicsContext g, boolean ambientFx){\n"+range(15008,15089)+
            "if (classicModeActive) {\n"+range(65463,65470)+range(66451,66457)+range(15093,15093)+"}\n"+
            range(15106,15108)+range(15132,15147)+"}\n"+
            "void hazards(){\n"+range(72928,72935)+"}\n"+
            "void environment(){\n"+range(13120,13146)+range(13275,13438)+range(13621,13625)+range(13628,13658)+"}\n";
        raw=raw.substring(0,raw.lastIndexOf('}'))+add+"}";
        raw=raw.replace("bank.damageFlash--;",""); // aged on ticks instead of paints
        raw=raw.replace("king == null ? 3 : Math.max(0, scores[king.playerIndex])","enemyStockCount()");
        JavaCompiler compiler=ToolProvider.getSystemJavaCompiler();
        var imp=new ImportStages();
        try(var fm=compiler.getStandardFileManager(null,null,java.nio.charset.StandardCharsets.UTF_8)){
            var task=(JavacTask)compiler.getTask(null,fm,null,List.of("-proc:none"),null,List.of(unit("BirdGame3",raw)));
            for(var unit:task.parse())for(var t:unit.getTypeDecls())if(t instanceof ClassTree c&&c.getSimpleName().contentEquals("BirdGame3")){
                registerVisual(c);
                statics.put("Stage",statics.get("BirdGame3"));
                statics.put("Bird",Set.of());
                for(Tree decl:c.getMembers()){
                    if(decl instanceof VariableTree f)imp.members.put(f.getName().toString(),f);
                    if(decl instanceof MethodTree m&&m.getBody()!=null){
                        String n=m.getName().toString();
                        long line=unit.getLineMap().getLineNumber(Trees.instance(task).getSourcePositions().getStartPosition(unit,m));
                        if(!bridges.contains(n)&&(entry.contains(n)||line>=13863&&line<14539||line>=15206&&line<24403||
                           line>=24840&&line<25050||line>=64898&&line<65009||line>=67385&&line<68822||
                           line>=72966&&line<73256||line>=76382&&line<76533||line>=76931&&line<77004)){
                            imp.source.put(n,m);
                        }else imp.stubs.add(n);
                    }
                }
            }
        }
        Path out=Path.of("src/stages");
        Files.createDirectories(out);
        Files.writeString(out.resolve("desktop.js"),imp.build());
    }
    String build(){
        owner="Stage";funcs.addAll(entry);needed.add("MAX_COMBATANTS");
        int size=-1;
        while(size!=needed.size()+funcs.size()){
            size=needed.size()+funcs.size();
            for(var n:List.copyOf(funcs))discover(Objects.requireNonNull(source.get(n),n));
            for(var n:List.copyOf(needed))if(statics.get(owner).contains(n))discover(members.get(n));
        }
        var body=new StringBuilder("""
            // Generated from Bird Fight 3 (26bbc03) by tools/ImportStages.java.
            import {clips} from '../audio/desktop.js';
            import {Color,Glow,Font,clamp} from '../art/canvas.js';
            import {Particle} from '../art/cues.js';
            import {mod,iter,Arrays} from '../specials/support.js';
            import {LinearGradient,RadialGradient,Stop,CityBuildingGeometry,GlasswindCausewayGeometry,by,minimum,hashCode,doubleBits} from './paint.js';
            import {PrisonerRush,DockShipBomb,shuffle} from './objects.js';

            export class Stage {
            """);
        for(var e:members.entrySet()){
            var n=e.getKey();
            if(!needed.contains(n))continue;
            isStatic=statics.get(owner).contains(n);
            var f=e.getValue();
            if(n.equals("WIDTH")||n.equals("HEIGHT"))continue;
            if(isStatic||f.getType().toString().matches("int\\[\\]|boolean\\[\\]|double\\[\\]|int|double|long|boolean")){
                body.append("  "+(isStatic?"static ":"")+n+" = "+init(f)+";\n");
            }
        }
        depth=1;
        for(var e:source.entrySet()){
            var n=e.getKey();var m=e.getValue();
            if(!funcs.contains(n))continue;
            locals.clear();isStatic=statics.get(owner).contains(n);
            for(var p:m.getParameters())locals.add(p.getName().toString());
            var params=m.getParameters().stream().map(v->(v.toString().contains("...")?"...":"")+v.getName()).collect(Collectors.joining(", "));
            body.append("  "+(isStatic?"static ":"")+n+"("+params+") "+block(m.getBody())+"\n");
        }
        System.out.println("Stage methods: "+funcs.size());
        // Disable danger signals alongside the corresponding damage in
        // competitive matches. Decorative machinery and solid decks remain.
        return body.append("}\n").toString()
            .replace("g.setLineDashes(null)","g.setLineDashes()")
            .replace("target.receiveExternalDamage(Stage.PRISON_RUSH_DAMAGE)","target.receiveExternalDamage(Stage.PRISON_RUSH_DAMAGE, owner)")
            .replace("other.receiveExternalDamage(18 + falloff * 30)","other.receiveExternalDamage(18 + falloff * 30, owner)")
            .replace("let cycle = mod(Math.trunc(this.simTick),","let cycle = !this.enabled ? 0 : mod(Math.trunc(this.simTick),")
            .replace("let state = Stage.signalPowerLineState(","let state = !this.enabled ? 'DORMANT' : Stage.signalPowerLineState(")
            .replace("let state = Stage.stormglassArcState(","let state = !this.enabled ? 'DORMANT' : Stage.stormglassArcState(")
            .replace("let phase = this.obsidianPressPhase(","let phase = !this.enabled ? 0 : this.obsidianPressPhase(")
            .replace("let gustWarning = this.","let gustWarning = this.enabled && this.")
            .replace("let gustActive = this.","let gustActive = this.enabled && this.")
            .replace("this.drawAshfallEruptionColumns(g,", "if (this.enabled) this.drawAshfallEruptionColumns(g,")
            .replace("let leverBaseY = this.dockLeverY + 26;", "if (this.enabled) {\n    let leverBaseY = this.dockLeverY + 26;")
            .replace("this.dockLeverY - 24);","this.dockLeverY - 24);\n    }")
            .replace("this.drawTitanDockLever(g);","if (this.enabled) this.drawTitanDockLever(g);")
            .replace("let gateX = side < 0 ? Stage.WORLDSEAM_LEFT_GATE_X", "if (!this.enabled) continue;\n      let gateX = side < 0 ? Stage.WORLDSEAM_LEFT_GATE_X")
            .replace("this.drawPrisonLever(g,", "if (this.enabled) this.drawPrisonLever(g,");
    }
    @Override String id(String n){
        if(locals.contains(n)||n.equals("this"))return n;
        if(n.matches("WIDTH|HEIGHT"))return "this."+n;
        if(stubs.contains(n)&&!funcs.contains(n)){
            if(!bridges.contains(n)&&!members.containsKey(n))System.out.println("external: "+n);
            return "this."+n;
        }
        return super.id(n);
    }
    @Override String x(Tree t){
        if(t instanceof MemberSelectTree s){
            var a=s.getExpression().toString();var n=s.getIdentifier().toString();
            if(a.matches("CycleMethod|MapType|MapVariant|SignalPowerLineState|StormglassArcState|ClassicEncounterStyle|ArcType|TextAlignment|FontWeight|StrokeLineCap"))
                return "'"+n+"'";
            if(a.equals("Integer"))return "Number."+n;
        }
        return super.x(t);
    }
    @Override String call(MethodInvocationTree c){
        var sel=c.getMethodSelect();var args=c.getArguments();
        String m=sel instanceof MemberSelectTree s?s.getIdentifier().toString():sel.toString();
        if(m.equals("addToKillFeed"))return "this.match.addToKillFeed("+join(args)+")";
        if(m.equals("playManagedSfxVaried"))
            return "this.match.sounds.vary(clips."+args.getFirst()+", "+join(args.subList(1,args.size()))+")";
        if(m.equals("playCherrybombSfx"))return "this.match.sounds.playCherrybombSfx()";
        String obj=sel instanceof MemberSelectTree s?s.getExpression().toString():"";
        if(m.equals("setLineDashes")&&args.toString().equals("null"))return "g.setLineDashes()";
        if(m.equals("hashCode"))return "hashCode("+obj+")";
        if(m.equals("getOpacity"))return obj+".a";
        if(m.equals("toUpperCase"))return obj+".toUpperCase()";
        if(m.equals("isBlank"))return "(!"+obj+".trim())";
        if(m.equals("copySign"))return "("+x(args.get(0))+" * (("+x(args.get(1))+") < 0 ? -1 : 1))";
        if(obj.equals("System"))return m.equals("nanoTime")?"(this.seconds * 1e9)":"(this.seconds * 1000)";
        if(obj.equals("SimRng"))return "this.random.nextDouble()";
        if(obj.equals("Collections"))return "shuffle("+join(args)+")";
        if(m.equals("doubleToLongBits"))return "doubleBits("+join(args)+")";
        if(sel instanceof MemberSelectTree z){
            if(props.contains(m)&&args.isEmpty())return x(z.getExpression())+"."+m;
            switch(m){
                case "toList":return x(z.getExpression());
                case "subList":return x(z.getExpression())+".slice("+join(args)+")";
                case "comparingDouble":return join(args);
                case "sorted":return x(z.getExpression())+".slice().sort(by("+join(args)+"))";
                case "findFirst":return x(z.getExpression())+"[0]";
                case "min":if(!obj.equals("Math"))return "minimum("+x(z.getExpression())+(args.isEmpty()?"":", "+join(args))+")";break;
                case "mapToDouble":return x(z.getExpression())+".map("+join(args)+")";
                case "orElse":return "("+x(z.getExpression())+" ?? "+join(args)+")";
            }
        }
        return super.call(c);
    }
}
