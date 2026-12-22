// java tools/ImportClassic.java ../BirdFight3 (JDK 25, desktop 26bbc03)
// Reuse the arena source translator for the encounter scripts and their art.
// No JavaFX application, controls, preferences or desktop windows are opened.
import com.sun.source.tree.*;
import com.sun.source.util.*;
import javax.tools.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class ImportClassic extends ImportStages {
    final Set<String> objects = new LinkedHashSet<>();
    final Map<String,Integer> lines = new HashMap<>();
    static boolean script(int line,String n){
        if(n.contains("Portrait")||n.startsWith("holdClassic")||
           n.endsWith("Wave")||n.matches("respawnMireEcho|firstClassicEnemyWithStocks|classicEnemyTeamHasStocks|onClassicStaminaBossDefeated|applyRebirthRelayRuntimeEffects"))return false;
        return line==66500||line==60666||line==73256||line==80557||line==80571||line>=61098&&line<64898||line>=65009&&line<65272||
            line>=65515&&line<66461||line==66467||line>=66476&&line<66495||
            line==67070||line==69208||line>=73320&&line<73472;
    }
    public static void main(String[] args)throws Exception{
        Path dir=Path.of(args[0]).resolve("src/main/java/com/example/birdgame3");
        String raw=Files.readString(dir.resolve("BirdGame3.java"));
        var compiler=ToolProvider.getSystemJavaCompiler();
        var imp=new ImportClassic();
        try(var fm=compiler.getStandardFileManager(null,null,java.nio.charset.StandardCharsets.UTF_8)){
            var task=(JavacTask)compiler.getTask(null,fm,null,List.of("-proc:none"),null,List.of(unit("BirdGame3",raw)));
            for(var unit:task.parse())for(var t:unit.getTypeDecls())if(t instanceof ClassTree c&&c.getSimpleName().contentEquals("BirdGame3")){
                registerVisual(c);
                statics.put("ClassicScripts",statics.get("BirdGame3"));
                statics.put("Bird",Set.of());
                for(Tree decl:c.getMembers()){
                    int line=(int)unit.getLineMap().getLineNumber(Trees.instance(task).getSourcePositions().getStartPosition(unit,decl));
                    if(decl instanceof ClassTree item&&line>=6137&&line<6364){
                        registerVisual(item);imp.objects.add(item.getSimpleName().toString());
                    }
                    if(decl instanceof VariableTree f)imp.members.put(f.getName().toString(),f);
                    if(decl instanceof MethodTree m&&m.getBody()!=null){
                        String n=m.getName().toString();
                        if(script(line,n)){imp.source.put(n,m);imp.lines.put(n,line);}
                        else imp.stubs.add(n);
                    }
                }
            }
        }
        Path out=Path.of("src/classic");Files.createDirectories(out);
        Files.writeString(out.resolve("desktop.js"),imp.build());
    }
    String method(MethodTree m){
        String n=m.getName().toString();
        locals.clear();isStatic=statics.get(owner).contains(n);
        for(var p:m.getParameters())locals.add(p.getName().toString());
        var params=m.getParameters().stream().map(v->v.getName().toString()).collect(Collectors.joining(", "));
        return "  "+(isStatic?"static ":"")+(n.equals("<init>")?"constructor":n)+"("+params+") "+block(m.getBody())+"\n";
    }
    String object(String name){
        owner=name;
        StringBuilder out=new StringBuilder("class "+name+" {\n");
        var saved=members;members=new LinkedHashMap<>();
        for(var f:types.get(name).getMembers())if(f instanceof VariableTree v){
            members.put(v.getName().toString(),v);
            out.append("  "+v.getName()+" = "+init(v)+";\n");
        }
        for(var f:types.get(name).getMembers())if(f instanceof MethodTree m)out.append(method(m));
        members=saved;return out.append("}\n").toString();
    }
    @Override String build(){
        var out=new StringBuilder("""
            // Generated from BirdGame3.java (26bbc03) by tools/ImportClassic.java.
            import {clips} from '../audio/desktop.js';
            import {Color,Glow,Font,clamp} from '../art/canvas.js';
            import {Particle} from '../art/cues.js';
            import {mod,iter,Arrays,remove,removeIf} from '../specials/support.js';
            class Platform {constructor(x,y,w,h){Object.assign(this,{x,y,w,h});}}
            class WindVent {constructor(x,y,w){Object.assign(this,{x,y,w});}}
            import {Bird,RoosterSpecials,PenguinSnowFort,GrinchhawkSpecials,ShoebillSpecials} from '../specials/desktop.js';
            import {LinearGradient,RadialGradient,Stop,minimum,by} from '../stages/paint.js';

            """);
        depth=1;
        for(String name:objects)if(!name.matches("ClassicNectarRing|ClassicBlightPollen"))out.append(object(name));
        owner="ClassicScripts";funcs.addAll(source.keySet());
        for(MethodTree m:source.values())discover(m);
        int size=-1;
        while(size!=needed.size()){
            size=needed.size();
            for(var n:List.copyOf(needed))if(statics.get(owner).contains(n))discover(members.get(n));
        }
        out.append("\nexport class ClassicScripts {\n  static MAX_COMBATANTS = 48;\n");
        locals.clear();
        for(var e:members.entrySet()){
            var n=e.getKey();if(!needed.contains(n))continue;
            isStatic=statics.get(owner).contains(n);
            if(isStatic||n.startsWith("classic")&&!n.matches("classicEncounter|classicModeActive|classicSelectedBird|classicDifficulty|classicRoundIndex|classicRun"))
                out.append("  "+(isStatic?"static ":"")+n+" = "+init(e.getValue())+";\n");
        }
        for(var e:source.entrySet()){
            try{out.append("  // BirdGame3.java "+lines.get(e.getKey())+"\n"+method(e.getValue()));}
            catch(Exception ex){throw new RuntimeException(e.getKey(),ex);}
        }
        return out.append("}\n").toString()
            .replace("javafx.scene.shape.ArcType.OPEN", "'OPEN'")
            .replace("3 - bolts / 2","3 - Math.trunc(bolts / 2)");
    }
    @Override String call(MethodInvocationTree c){
        if(c.getMethodSelect() instanceof MemberSelectTree sel){
            String n=sel.getIdentifier().toString(),obj=x(sel.getExpression());
            switch(n){
                case "allMatch":return obj+".every("+join(c.getArguments())+")";
                case "count":return obj+".length";
                case "isBlank":return "(!"+obj+".trim())";
                case "toUpperCase":return obj+".toUpperCase()";
            }
        }
        return super.call(c);
    }
    @Override String x(Tree t){
        if(t instanceof MemberSelectTree sel&&sel.getExpression().toString().matches("ClassicTwist|MatchMutator|PowerUpType"))
            return "'"+sel.getIdentifier()+"'";
        return super.x(t);
    }
}
