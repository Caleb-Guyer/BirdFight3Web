// JDK 25+, from BirdFight3Web: java tools/ImportAudio.java ../BirdFight3
// Import the clip bindings and mix recipes from desktop revision 26bbc03.
// No JavaFX startup, playback, or game initialization is needed.
import com.sun.source.tree.*;
import com.sun.source.util.JavacTask;
import javax.tools.*;
import java.nio.file.*;
import java.util.*;
import java.util.regex.*;

public class ImportAudio extends ImportSpecials {
    final Map<String,String> clips=new LinkedHashMap<>();
    public static void main(String[] args)throws Exception{
        new ImportAudio().build(Path.of(args[0]).resolve("src/main"));
    }
    void build(Path main)throws Exception{
        Path dir=main.resolve("java/com/example/birdgame3");
        String game="BirdGame3";
        var bindings=Pattern.compile("(\\w+Clip) = new AudioClip\\(resourceUrl\\(p \\+ \"sfx-([a-z-]+)\\.wav\"\\)\\)").matcher(slice(dir,game,2086,2133));
        while(bindings.find())clips.put(bindings.group(1),bindings.group(2));
        if(clips.size()!=22)throw new IllegalArgumentException("Check loadSounds at the pinned revision");
        Path assets=Path.of("assets/audio");
        for(String name:clips.values()){
            String wav="sfx-"+name+".wav";
            Path from=main.resolve("resources/sounds").resolve(wav),to=assets.resolve(wav);
            if(!Files.exists(to)||Files.mismatch(from,to)!=-1)Files.copy(from,to,StandardCopyOption.REPLACE_EXISTING);
        }

        // All desktop clips ship together. Drop the null fallbacks and
        // leave mute/level handling to the browser's output bus.
        String src="class DesktopSounds {\n"+slice(dir,game,286,288)+slice(dir,game,1316,1388)+
            slice(dir,game,1521,1973)+slice(dir,game,5075,5090)+slice(dir,game,6003,6009)+
            slice(dir,game,27293,27335)+slice(dir,game,27346,27362)+
            "void normal(String type,double chargeRatio){\n"+slice(dir,"Bird",7570,7616)+"}\n"+
            "void special(String type,boolean ultimateTriggered){\n"+slice(dir,"BirdSpecialSystem",164,192)+"}\n}";
        src=src.replace("bird.type","type").replace("game.play","play")
            .replaceAll("if \\(!sfxEnabled[^\\n]*return;","")
            .replaceAll("(\\w+Clip) != null \\? \\1 : \\w+Clip","$1")
            .replaceAll("if \\(clip == null\\) clip = \\w+Clip;","")
            .replace("line.motion()","line.motion").replace("line.shot()","line.shot")
            .replace("cutscene.finale()","cutscene.finale").replace("cutscene.deathScene()","cutscene.deathScene");
        var d=new DiagnosticCollector<JavaFileObject>();
        var task=(JavacTask)ToolProvider.getSystemJavaCompiler().getTask(null,null,d,List.of("-proc:none"),null,List.of(unit("DesktopSounds",src)));
        var c=(ClassTree)task.parse().iterator().next().getTypeDecls().getFirst();
        if(!d.getDiagnostics().isEmpty())throw new IllegalArgumentException(d.getDiagnostics().toString());
        owner="DesktopSounds";
        statics.put(owner,Set.of());statics.put("Bird",Set.of());
        var out=new StringBuilder("""
            // Generated from Bird Fight 3 (26bbc03) by tools/ImportAudio.java.
            const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
            export const clips={
            """);
        clips.forEach((k,v)->out.append("  "+k+":'"+v+"',\n"));
        out.append("};\n");
        for(Tree t:c.getMembers()){
            if(t instanceof MethodTree m)funcs.add(m.getName().toString());
            if(t instanceof VariableTree f)out.append("const "+f.getName()+"="+init(f)+";\n");
        }
        // Keep the screenplay's explicit shot and motion overrides keyed to
        // original row numbers, including hero-specific lines.
        out.append("export const directions={\n");
        String scene="";
        int index=0;
        for(String row:Files.readAllLines(main.resolve("resources/story/the-still-sky-dialogue.txt"))){
            row=row.strip();
            if(row.isEmpty()||row.startsWith("#"))continue;
            if(row.startsWith("[dynamic_"))break;
            if(row.startsWith("[")){
                scene=row.substring(1,row.length()-1);index=0;continue;
            }
            String[] cols=row.split("\\|",-1);
            if(cols.length>=3&&!cols[2].isBlank()){
                out.append("  '"+scene+"-"+index+"':{shot:'"+cols[2]+"',motion:'"+cols[3]+"'},\n");
            }
            index++;
        }
        out.append("};\n");
        out.append("\nexport class DesktopSounds {\n");
        depth=1;
        for(Tree t:c.getMembers())if(t instanceof MethodTree m){
            locals.clear();
            var params=m.getParameters().stream().map(v->v.getName().toString()).toList();
            locals.addAll(params);
            out.append("  "+m.getName()+"("+String.join(", ",params)+") "+block(m.getBody())+"\n");
        }
        Files.createDirectories(Path.of("src/audio"));
        Files.writeString(Path.of("src/audio/desktop.js"),out.append("}\n"));
        System.out.println(clips.size()+" sound files, "+funcs.size()+" audio routines");
    }
    @Override String id(String n){
        if(clips.containsKey(n))return "clips."+n;
        return super.id(n);
    }
    @Override String x(Tree t){
        if(t instanceof IfTree i&&i.getCondition().toString().matches("\\(\\w+Clip != null\\)")){
            var body=(BlockTree)i.getThenStatement();
            return statements(body.getStatements()).strip();
        }
        if(t instanceof MemberSelectTree s&&s.getExpression().toString().equals("StoryCampaign.ShotStyle"))
            return "'"+s.getIdentifier()+"'";
        return super.x(t);
    }
    @Override String call(MethodInvocationTree c){
        var method=c.getMethodSelect();
        if(method instanceof MemberSelectTree s&&s.getIdentifier().contentEquals("stop"))
            return "this.stop("+x(s.getExpression())+")";
        String n=method.toString();
        if(n.equals("playManagedSfxVaried")||n.equals("playManagedSfx"))
            return "this."+(n.endsWith("Varied")?"vary":"play")+"("+join(c.getArguments())+")";
        if(funcs.contains(n))return "this."+n+"("+join(c.getArguments())+")";
        return super.call(c);
    }
}
