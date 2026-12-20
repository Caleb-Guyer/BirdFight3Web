// java tools/ImportVisuals.java ../BirdFight3  (JDK 25, desktop 26bbc03)
// Translate the reachable JavaFX drawing and animation methods with the same
// javac AST reader used by ImportSpecials. The output only reads combat state.
import com.sun.source.tree.*;
import com.sun.source.util.*;
import javax.lang.model.element.Modifier;
import javax.tools.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;
import java.util.regex.*;

public class ImportVisuals extends ImportSpecials {
    static Set<String> names(String list){return new HashSet<>(Arrays.asList(list.split(" ")));}
    static final Set<String> records=names("AttackVisualPose HeadPose BirdVisualProfile AnimationKeyframe AnimationClip VisualFeatureBounds VisualFeatureCircle");
    static final Set<String> renderRoots=names("draw drawWorldObjects updateAnimationState updateDisplayPose emitAttackChargeParticles");
    static final Set<String> sceneRoots=names("drawCrowMinion drawChickMinion drawVultureHenchman drawMockingbirdShadowMinion "+
        "drawLaunchTrailEffects drawCombatImpactEffects drawBlastZoneKoEffects drawShoebillFinalStillnessScreenDrain classicSkinPrimaryColor classicSkinAccentColor");
    static final Set<String> ignored=names("recordVisualBodyPart recordVisualBeak resetVisualFeatureProbe drawSpriteBody drawClassicBonusTarget");
    static final Set<String> runtime=names("isOnGround isInDockWater isDodging isUltimateReady isNullRockForm "+
        "isGroundAttackPending isChargingAttack activeNormalAttackTimeline currentNormalAttackPhase "+
        "isCombatInvulnerable jumpPressed attackPressed blockPressed leftPressed rightPressed "+
        "bodyCenterX bodyCenterY bodyBottomY bodyWidth bodyHeight combatHalfWidth combatHalfHeight "+
        "horizontalInputDirection facingDirection selectDirectionalSpecialInput "+
        "stuffingImage photoEagleAttackImage photoEagleIdleImage photoEagleFlapImage "+
        "photoTurkeyAttackImage photoTurkeyFlapImage photoTurkeyIdleImage firstAvailableImage");
    static final Set<String> live=names("x y vx vy sizeMultiplier game health isBlocking facingRight stunTime playerIndex "+
        "type shieldStunFrames grabbedTarget grabbedBy speedMultiplier baseSpeedMultiplier canDoubleJump random name parryWindowFrames knockdownTimer landingLagTimer roadrunnerMomentum isMirageSkin shieldHoldVisual loungeDamageFlash rageTimer");
    static final Set<String> simulation=new HashSet<>(), components=new HashSet<>(), usedClasses=new TreeSet<>();
    static final Map<String,String> campaign=new HashMap<>();
    Set<String> needed=new TreeSet<>();
    Map<String,MethodTree> source=new LinkedHashMap<>();
    boolean bird,scene;
    static void registerVisual(ClassTree c){
        String type=c.getSimpleName().toString();
        types.put(type,c);
        statics.put(type,new HashSet<>());
        for(Tree t:c.getMembers()){
            if(t instanceof VariableTree f){
                if(f.getModifiers().getFlags().contains(Modifier.STATIC))statics.get(type).add(f.getName().toString());
                if(records.contains(type))components.add(f.getName().toString());
            }else if(t instanceof MethodTree m&&m.getModifiers().getFlags().contains(Modifier.STATIC))
                statics.get(type).add(m.getName().toString());
            else if(t instanceof ClassTree inner&&records.contains(inner.getSimpleName().toString()))registerVisual(inner);
        }
    }
    public static void main(String[] args)throws Exception{
        Path dir=Path.of(args[0]).resolve("src/main/java/com/example/birdgame3");
        String simJS=Files.readString(Path.of("src/specials/desktop.js"));
        var sim=Pattern.compile("(?m)^  (\\w+) = ").matcher(simJS.split("export class Bird extends Actor")[1].split("export class")[0]);
        while(sim.find())simulation.add(sim.group(1));
        JavaCompiler compiler=ToolProvider.getSystemJavaCompiler();
        try(var fm=compiler.getStandardFileManager(null,null,java.nio.charset.StandardCharsets.UTF_8)){
            String game=Files.readString(dir.resolve("BirdGame3.java"));
            var tokens=Pattern.compile("String (\\w+_SKIN) = (\"[^\"]+\")").matcher(game);
            while(tokens.find())campaign.put(tokens.group(1),tokens.group(2));
            var parts=new ArrayList<JavaFileObject>();
            // Only Premium Pigeon ships a sheet. Keep its frame clock and
            // image selection in the adapter, with the vector body as fallback.
            var src=Files.readString(dir.resolve("Bird.java")).replace("\r","");
            src=src.substring(0,src.indexOf("BirdSpriteSheet spriteSheet ="))+
                "if (this.drawPremiumSheet(g, drawSize, attackPose)) { "+
                src.substring(src.indexOf("drawCampaignFactionSkin(g, drawSize);",src.indexOf("BirdSpriteSheet spriteSheet =")));
            // The web HUD ages confirmations on fixed ticks, not on repaints.
            src=src.replace(slice(dir,"Bird",36454,36458).trim(),"");
            src=src.replace("if (loungeDamageFlash > 0) loungeDamageFlash--;","");
            parts.add(unit("Bird",src));
            parts.add(unit("Scene","class Scene {\n"+
                slice(dir,"BirdGame3",24550,24839)+slice(dir,"BirdGame3",25050,25384)
                .replaceAll("(?s)Bird preview = new Bird\\(0\\.0, shadow\\.copiedType,.*?preview.draw\\(g\\);","this.drawShadow(g,shadow,size);")+
                slice(dir,"BirdGame3",14784,14985)+slice(dir,"BirdGame3",18267,18305)+slice(dir,"BirdGame3",54363,54415)+"}"));
            parts.add(unit("OtherArt","class OtherArt {"+slice(dir,"KiwiSpecials",463,550)+"\n"+
                "}"));
            var task=(JavacTask)compiler.getTask(null,fm,null,List.of("-proc:none"),null,parts);
            for(var unit:task.parse())for(var t:unit.getTypeDecls())if(t instanceof ClassTree c)registerVisual(c);
        }
        StringBuilder body=new StringBuilder();
        for(String type:List.of("VisualFeatureBounds","VisualFeatureCircle","AnimationClip","AnimationKeyframe","AttackVisualPose","BirdVisualProfile","HeadPose","OtherArt","Scene","Bird"))
            body.append(new ImportVisuals().generate(type));
        String header="// Generated from Bird Fight 3 (26bbc03) by tools/ImportVisuals.java.\n"+
            "import {Particle} from './cues.js';\n"+
            "import {Color,Glow,DropShadow,ColorAdjust,Font,clamp} from './canvas.js';\n"+
            "import {FighterView,SceneView,feathers,ordinal} from './view.js';\n"+
            "import {"+String.join(",",usedClasses)+"} from '../specials/desktop.js';\n";
        Files.createDirectories(Path.of("src/art"));
        Files.writeString(Path.of("src/art/desktop.js"),header+body);
    }
    void discover(Tree node){
        new TreeScanner<Void,Void>(){
            public Void visitMethodInvocation(MethodInvocationTree c,Void v){
                String name=c.getMethodSelect().toString();
                if(source.containsKey(name)&&!runtime.contains(name)&&!ignored.contains(name))funcs.add(name);
                return super.visitMethodInvocation(c,v);
            }
            public Void visitIdentifier(IdentifierTree n,Void v){
                String k=n.toString();
                if(members.containsKey(k)&&!k.startsWith("lastVisual"))needed.add(k);
                return null;
            }
            public Void visitMemberSelect(MemberSelectTree n,Void v){
                if(n.getExpression().toString().matches("this|Bird")&&members.containsKey(n.getIdentifier().toString()))
                    needed.add(n.getIdentifier().toString());
                return super.visitMemberSelect(n,v);
            }
        }.scan(node,null);
    }
    String generate(String type){
        owner=type;bird=type.equals("Bird");scene=type.equals("Scene");
        var tree=types.get(type);
        for(Tree t:tree.getMembers()){
            if(t instanceof VariableTree f)members.put(f.getName().toString(),f);
            if(t instanceof MethodTree m&&m.getBody()!=null&& !m.getName().toString().equals("<init>")){
                String n=m.getName().toString();
                source.put(n,m);
            }
        }
        if(bird){
            funcs.addAll(renderRoots);
            needed.addAll(names("KIWI_BURROW_FRAMES ULTIMATE_FX_FRAMES SPECIAL_HIT_CONFIRM_FRAMES lastVisualEye lastVisualHeadBounds"));
        }
        else if(scene)funcs.addAll(sceneRoots);
        else if(!type.startsWith("VisualFeature"))funcs.addAll(source.keySet());
        if(records.contains(type))needed.addAll(members.keySet());
        int size=-1;
        while(size!=needed.size()+funcs.size()){
            size=needed.size()+funcs.size();
            for(var n:List.copyOf(funcs))discover(Objects.requireNonNull(source.get(n),n));
            for(var n:List.copyOf(needed))discover(members.get(n));
        }

        var out=new StringBuilder("\nexport class "+type+(bird?" extends FighterView":scene?" extends SceneView":"")+" {\n");
        if(records.contains(type)){
            String params=String.join(", ",members.keySet());
            out.append("  constructor("+params.replace("keys","...keys")+"){Object.assign(this,{"+params+"});}\n");
        }else for(var e:members.entrySet()){
            String n=e.getKey();
            if(!needed.contains(n)||bird&&live.contains(n))continue;
            isStatic=statics.get(type).contains(n);
            if(bird&&!isStatic&&simulation.contains(n)&&!n.equals("attackAnimationTimer")){
                out.append("  get "+n+"(){return this.source."+n+";}\n");
                continue;
            }
            out.append("  "+(isStatic?"static ":"")+n+" = "+init(e.getValue())+";\n");
        }
        depth=1;
        for(var e:source.entrySet()){
            var n=e.getKey();var m=e.getValue();
            if(!funcs.contains(n))continue;
            locals.clear();isStatic=statics.get(type).contains(n);
            for(var p:m.getParameters())locals.add(p.getName().toString());
            var params=m.getParameters().stream().map(v->v.getName().toString()).collect(Collectors.joining(", "));
            String translated=block(m.getBody());
            if(n.startsWith("draw"))translated=translated.replace("this.game.particles.push(","this.game.decorations.push(");
            out.append("  "+(isStatic?"static ":"")+n+"("+params+") "+translated+"\n");
        }
        System.out.println(owner+": "+funcs.size()+" methods");
        return out.append("}\n").toString();
    }
    @Override String id(String n){
        if(locals.contains(n))return n;
        if(n.equals("BirdSpecialReadiness")||n.endsWith("Specials")||n.equals("CrowMinion"))usedClasses.add(n);
        if(runtime.contains(n))return "this."+n;
        if(scene&&n.equals("BLAST_ZONE_KO_EFFECT_FRAMES"))return "72";
        if(scene&&n.matches("launchTrailEffects|blastZoneKoEffects|zoom|WIDTH|HEIGHT|camX|camY|shakeIntensity|activeShoebillFinalStillnessBird|combatImpactEffects|particleEffectsEnabled|isWorldRectOutsideCamera|simTick"))return "this."+n;
        return super.id(n);
    }
    @Override String block(BlockTree b){
        var saved=locals;locals=new HashSet<>(saved);
        String s=super.block(b);locals=saved;return s;
    }
    @Override String call(MethodInvocationTree c){
        var sel=c.getMethodSelect();var args=c.getArguments();
        String m=sel instanceof MemberSelectTree s?s.getIdentifier().toString():sel.toString();
        if(ignored.contains(m))return "";
        String obj=sel instanceof MemberSelectTree s?s.getExpression().toString():"";
        if(owner.equals("Bird")&&obj.endsWith("Specials")&&!m.matches("trailColor|sandColor|warmDustColor|drawEffects")&&
            !args.isEmpty()&&args.get(0).toString().equals("this")){
            // The read-only queries for targets, terrain and resources must
            // see the same world and actor identities as the special itself.
            String rest=args.size()==1?"":", "+join(args.subList(1,args.size()));
            return x(sel)+"(this.source"+rest+")";
        }
        if(m.equals("active")&&owner.equals("OtherArt"))return "KiwiSpecials.active("+join(args)+")";
        if(obj.equals("String")&&m.equals("valueOf")||obj.equals("Integer")&&m.equals("toString"))return "String("+join(args)+")";
        if(m.equals("drawStandardVectorEye")){
            var a=new ArrayList<>(args.stream().map(this::x).toList());
            if(a.size()==7)a.add(4,"Color.WHITE");
            if(a.size()==8)a.add("0");
            if(a.size()==9)a.add("this.facingRight");
            return "this."+m+"("+String.join(", ",a)+")";
        }
        if(m.equals("drawVectorEyeGlint")&&args.size()==5)return "this."+m+"("+join(args)+", this.facingRight)";
        if(m.equals("emitAttackChargeParticles"))return "this.emitAttackChargeParticles()";
        if(obj.equals("System"))return m.equals("nanoTime")?"(this.animationTimeMillis()*1e6)":"this.animationTimeMillis()";
        if(obj.equals("Math")&&m.equals("toDegrees"))return "("+join(args)+" * 180 / Math.PI)";
        if(obj.equals("Math")&&m.equals("random"))return "this.artRandom()";
        if(obj.equals("BirdGame3")&&m.equals("isCampaignFactionSkinKey"))return "(this.appliedSkinKey?.startsWith('CAMPAIGN_') === true)";
        if(m.equals("drawEffects"))return "OtherArt."+m+"("+join(args)+")";
        if(m.matches("ordinal"))return "ordinal("+x(((MemberSelectTree)sel).getExpression())+")";
        if(sel instanceof MemberSelectTree s&&args.isEmpty()&&
            (components.contains(m)||m.matches("activeStartFrame|activeEndFrame|startupFrames|activeFrames|recoveryFrames|length|getWidth|getHeight|getSize")))
            return x(s.getExpression())+"."+switch(m){case "getWidth"->"width";case "getHeight"->"height";case "getSize"->"size";default->m;};
        if(obj.equals("Color")||m.matches("deriveColor|brighter|darker|draw.*|getFont|interpolate"))return x(sel)+"("+join(args)+")";
        return super.call(c);
    }
    @Override String x(Tree t){
        if(t instanceof VariableTree v){
            var n=v.getName().toString();
            String init=init(v);locals.add(n);
            return "let "+n+" = "+init+";";
        }
        if(t instanceof BinaryTree b&&t.getKind()==Tree.Kind.DIVIDE&&b.getLeftOperand().toString().equals("mockingbirdUncaptureTimer"))return "Math.trunc("+super.x(t)+")";
        if(t instanceof AssignmentTree a&&a.getVariable().toString().startsWith("lastVisual")&&!a.getVariable().toString().matches("lastVisualHeadBounds|lastVisualEye"))return "";
        if(t instanceof MemberSelectTree s){
            String expr=s.getExpression().toString(),n=s.getIdentifier().toString();
            if(expr.endsWith("StrokeLineCap"))return "'"+n+"'";
            if(expr.equals("Color"))return "Color."+n;
            if(expr.matches("BlastZoneSide|BirdAnimationState|BirdVisualProfileStyle|NormalAttackPhase|StrokeLineCap|.*StrokeLineJoin|ArcType|TextAlignment|FontWeight|BirdType|BirdGame3.BirdType"))
                return "'"+n+"'";
            if(expr.equals("BirdGame3")&&campaign.containsKey(n))return campaign.get(n);
            if(n.equals("color")&&expr.matches(".*[tT]ype"))return "feathers["+x(s.getExpression())+"]";
            if(expr.equals("type")&&n.equals("speed"))return "this.web.profile.speed";
        }
        return super.x(t);
    }
}
