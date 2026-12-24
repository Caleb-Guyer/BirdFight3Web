// Run with a JDK 25+ from BirdFight3Web:
// java tools/ImportSpecials.java ../BirdFight3
// Parse the desktop simulation with javac. Keep its combat expressions, branching,
// constants, timers and mutable state. The browser provides the engine services,
// input and presentation. Neither game needs Java or a compiler at run time.
import com.sun.source.tree.*;
import com.sun.source.util.*;
import javax.lang.model.element.Modifier;
import javax.tools.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class ImportSpecials {
    static final Map<String,ClassTree> types=new TreeMap<>();
    static final Set<String> methods=new TreeSet<>(), fields=new TreeSet<>(), roots=new TreeSet<>();
    static final Map<String,Set<String>> statics=new HashMap<>();
    static final String adapters="isVoidHeraldSkin game x y vx vy health facingRight playerIndex type sizeMultiplier isBlocking "+
        "stunTime invulnerabilityTimer grabbedTarget grabbedBy grabTimer ultMeter ultimateMeter "+
        "random speedMultiplier baseSpeedMultiplier shieldStunFrames isDashing canDoubleJump "+
        "roadrunnerMomentum specialCooldown specialMaxCooldown attackPower isOnGround isInDockWater "+
        "bodyCenterX bodyCenterY bodyBottomY bodyWidth bodyHeight combatRadius combatHalfWidth combatHalfHeight "+
        "isCombatInvulnerable usesIslandBounds findCurrentSupportPlatform hasSolidGroundFloorUnderBody "+
        "isUltimateReady canDamageTarget combatDistanceTo applyDamageTo applyUnshieldedDamageTo applyTrackedSpecialDamage "+
        "applyTrackedSpecialDamageWithoutImpact confirmSpecialHit heal applyStun applySpecialLandingLag refreshAirDodge "+
        "horizontalInputDirection facingDirection leftPressed rightPressed jumpPressed blockPressed attackPressed "+
        "specialPressed specialHeld shortName incomingSizeKnockbackMultiplier outgoingSizeKnockbackMultiplier "+
        "isNullRockForm selectDirectionalSpecialInput pterodactylCanAct pterodactylCanGrab pterodactylGrab "+
        "pterodactylTarget pterodactylAdvanceHold pterodactylRelease recordTurkeyHeavyMoveProgress "+
        "overlapsAttackArea specialJustPressed clearAerialAttackState scaledParticleCount isDodging isInHitstun isGrounded usesSmashCombatRules "+
        "applyScaledDamageTo";
    static final Set<String> external=new HashSet<>(Arrays.asList(adapters.split(" ")));
    static final Set<String> exclude=new HashSet<>(Arrays.asList((
        "write read hash copyFrom drawEffects aiInput shouldAIUse canAILunge canAISwoop "+
        "advancePresentationFrame").split(" ")));
    static final Set<String> required=new TreeSet<>();
    static final Set<String> unknown=new TreeSet<>();
    String owner;
    Map<String,VariableTree> members=new LinkedHashMap<>();
    Set<String> funcs=new HashSet<>(), locals=new HashSet<>();
    Map<String,String> variables=new HashMap<>();
    boolean isStatic;
    int depth=0;
    static String name(Tree t){return t.toString().split("<")[0].replaceAll("^.*\\.","");}
    static boolean omit(String n){
        return exclude.contains(n)||n.startsWith("draw")&&!n.equals("drawScale")||
            n.matches("triggerFlash|recordMoveKo|recordSpecialImpact|recordLeanFrame|damageClassicPenguinIcework");
    }
    static boolean adapter(String n){return external.contains(n)||n.matches("select\\w+SpecialVariant");}
    static boolean take(String n){
        return !adapter(n)&&!omit(n)&&n.matches(".*(Lounge|pelican|mockingbirdCopied|pointToSegmentDistance|Pelican|Bat|Raven|Raptor|Dive|Phoenix|Hummingbird|Turkey|Penguin|Titmouse|Egg|Heisen|Opium|Rooster|Grinch|Vulture|Goose|Pigeon|Falcon|Eagle|Shoebill|Razorbill|Roadrunner|Mockingbird|Kiwi|Special|Stash|Quill|Brittle|Coating|Stuffed|Drowsy|Afterburn|Portent|Chick|Mobbing|Trap|Scavenge|Crack|Nectar|Crow|Ambush|Wingcut|Cloak|Feast|NullRock|Sovereign|Barrage|Inferno|Ricochet|ChargeRatio|Terminal|Unkindness|LandingCue).*|isRaptor|decrementTimer");
    }
    static void register(ClassTree c){
        String type=c.getSimpleName().toString();
        if(c.getKind()==Tree.Kind.ENUM||c.getKind()==Tree.Kind.INTERFACE)return;
        types.put(type,c);
        var s=new HashSet<String>();statics.put(type,s);
        for(Tree t:c.getMembers()){
            if(t instanceof VariableTree f){
                if(f.getModifiers().getFlags().contains(Modifier.STATIC))s.add(f.getName().toString());
                if(type.equals("Bird"))fields.add(f.getName().toString());
            }
            if(t instanceof MethodTree m){
                if(m.getModifiers().getFlags().contains(Modifier.STATIC))s.add(m.getName().toString());
                if(type.equals("Bird"))methods.add(m.getName().toString());
            }
            if(t instanceof ClassTree inner&&(!type.equals("Bird")||
                inner.getSimpleName().toString().matches(".*(Raven|Pelican|BatEcho|Vulture|Penguin|Grinch|Roadrunner|Opium|Hummingbird|Turkey|Titmouse).*")))register(inner);
        }
    }
    static String slice(Path dir,String name,int start,int end)throws Exception{
        var src=Files.readAllLines(dir.resolve(name+".java"));
        return String.join("\n",src.subList(start-1,end))+"\n";
    }
    static JavaFileObject unit(String name,String src){
        return new SimpleJavaFileObject(java.net.URI.create("string:///"+name+".java"),JavaFileObject.Kind.SOURCE){
            public CharSequence getCharContent(boolean ignore){return src;}
        };
    }
    static void scan(Tree t){
        new TreeScanner<Void,Void>(){
            void include(String n){
                if(fields.contains(n)&&!adapter(n)||methods.contains(n)&&take(n))required.add(n);
            }
            public Void visitIdentifier(IdentifierTree f,Void v){include(f.getName().toString());return null;}
            public Void visitMemberSelect(MemberSelectTree f,Void v){include(f.getIdentifier().toString());return super.visitMemberSelect(f,v);}
        }.scan(t,null);
    }
    public static void main(String[] args)throws Exception{
        Path dir=Path.of(args[0]).resolve("src/main/java/com/example/birdgame3");
        JavaCompiler compiler=ToolProvider.getSystemJavaCompiler();
        try(var fm=compiler.getStandardFileManager(null,null,java.nio.charset.StandardCharsets.UTF_8)){
            var files=Files.list(dir).filter(p->p.getFileName().toString().matches("(Bird|BirdSpecialReadiness|.*Specials|ChickMinion|CrowMinion|MockingbirdShadowMinion)\\.java")).sorted().toList();
            // These ranges refer to the original 26bbc03 source. Only bring in
            // kit timers and minion simulation, including their audio cues.
            var parts=new ArrayList<JavaFileObject>();
            for(var f:fm.getJavaFileObjectsFromPaths(files)){
                if(!f.isNameCompatible("Bird",JavaFileObject.Kind.SOURCE)){parts.add(f);continue;}
                var bird=f.getCharContent(true).toString();
                parts.add(unit("Bird",bird.substring(0,bird.lastIndexOf('}'))+
                    "\nvoid tickKitTimers(double gameSpeed,int cooldownTicks){\n"+
                    slice(dir,"Bird",16003,16338)+slice(dir,"Bird",16355,16361)+slice(dir,"Bird",16371,16373)+
                    slice(dir,"Bird",16385,16423)+slice(dir,"Bird",16426,16480)+slice(dir,"Bird",16528,16586)+
                    "}\nvoid resetFlight(boolean inDockWater){\n"+slice(dir,"Bird",15570,15635)+"}\n}"));
            }
            parts.add(unit("Summons","class Summons { void updateCrows(){\n"+
                slice(dir,"BirdGame3",13152,13273)+"}\nvoid update(){\n"+slice(dir,"BirdGame3",13440,13619)+"}\n"+
                slice(dir,"BirdGame3",11278,11307)+slice(dir,"BirdGame3",12818,12884)+slice(dir,"BirdGame3",13669,13862)+slice(dir,"BirdGame3",24403,24549)+"}"));
            JavacTask task=(JavacTask)compiler.getTask(null,fm,null,List.of("-proc:none"),null,parts);
            for(var unit:task.parse())for(var t:unit.getTypeDecls())if(t instanceof ClassTree c)register(c);
        }
        for(var e:types.entrySet())if(!e.getKey().equals("Bird"))scan(e.getValue());
        for(String n:methods)if(n.matches("handle(HummingbirdNectarTraps|TurkeyFeastTraps|PhoenixAfterburn|EagleDiveImpact|BatSpecialState|BatPostMoveSpecialState|PelicanSpecialState|RavenSpecialState|RavenPostMoveSpecialState|Titan.*|VultureFeast|HummingbirdNectarCoating)|resolvePelicanKeelDiveLanding|interrupt\\w+SpecialStateOnHit|canStart\\w+Ultimate"))required.add(n);
        required.addAll(List.of("tickKitTimers","resetFlight","hummingNeedleheartInvulnerable","pelicanMaelstromFinalActive",
            "consumeHeisenBrittleBonusFrom","combatSizeRatio","incomingSizeKnockbackMultiplier","outgoingSizeKnockbackMultiplier",
            "incomingSizeDamageMultiplier","outgoingSizeDamageMultiplier","outgoingDamageMultiplier","incomingDamageMultiplier",
            "beginBatHang","findBatHangablePlatform","loungeHeal","attackLounge","attackCrows","attackChicks","attackMockingbirdShadows",
            "attackPenguinSnowForts","attackGrinchhawkPresents","handleTurkeyStuffedEffect","handleOpiumStatusEffects","handleOpiumBirdEffects","handleOpiumTraps","handleTitmouseSeedStashes",
            "ravenAccentColor","ravenShadowColor","emitBrittleShatterParticles","handleRoadrunnerSandstorm","handleRoadrunnerPaintedRoads","ensureRoosterStartingChicks"));
        int size=-1;
        while(size!=required.size()){
            size=required.size();
            for(var t:types.get("Bird").getMembers()){
                if(t instanceof VariableTree f&&required.contains(f.getName().toString()))scan(t);
                if(t instanceof MethodTree m&&required.contains(m.getName().toString()))scan(t);
            }
        }
        var js=new StringBuilder("// Generated from Bird Fight 3 by tools/ImportSpecials.java. Edit the adapter or re-import.\\n"+
            "import {feathers} from '../art/palette.js';\n"+
            "import {Color} from '../art/canvas.js';\n"+
            "import {Particle,poseFrames} from '../art/cues.js';\n"+
            "import {Actor,profileFor,Types,List,Arrays,iter,clamp,mod,ordinal,remove,removeIf,random} from './support.js';\\n");
        for(String type:types.keySet())js.append(new ImportSpecials().generate(type));
        Files.writeString(Path.of("src/specials/desktop.js"),js.toString().replace("\\n","\n"));
        System.out.println("Check external calls: "+unknown);
    }
    String generate(String type){
        owner=type;
        boolean bird=type.equals("Bird");
        var source=types.get(type);
        var out=new StringBuilder("\nexport class "+type+(bird?" extends Actor":"")+" {\n");
        var overloads=new HashMap<String,List<MethodTree>>();
        for(Tree t:source.getMembers()){
            if(t instanceof VariableTree f)members.put(f.getName().toString(),f);
            if(t instanceof MethodTree m){
                String n=m.getName().toString();
                if(bird&&!required.contains(n)||omit(n)||m.getBody()==null)continue;
                if(n.equals("<init>")&&type.endsWith("Specials"))continue;
                funcs.add(n);
                overloads.computeIfAbsent(n,k->new ArrayList<>()).add(m);
            }
        }
        depth=1;
        for(var pair:members.entrySet()){
            String n=pair.getKey();var f=pair.getValue();
            if(bird&&(!required.contains(n)||adapter(n)))continue;
            isStatic=statics.get(type).contains(n);
            variables.put(n,f.getType().toString());
            out.append("  "+(isStatic?"static ":"")+n+" = "+init(f)+";\n");
        }
        for(Tree t:source.getMembers())if(t instanceof MethodTree m){
            String n=m.getName().toString();
            if(!funcs.contains(n))continue;
            locals.clear();isStatic=statics.get(type).contains(n);
            for(var p:m.getParameters()){locals.add(p.getName().toString());variables.put(p.getName().toString(),p.getType().toString());}
            var params=m.getParameters().stream().map(v->v.getName().toString()).collect(Collectors.joining(", "));
            var all=overloads.get(n);
            String method=n.equals("<init>")?"constructor":n;
            if(all.size()>1){
                if(all.get(0)==m){
                    out.append("  "+(isStatic?"static ":"")+method+"(...args) {\n");
                    for(var other:all)out.append("    if(args.length==="+other.getParameters().size()+") return this."+method+other.getParameters().size()+"(...args);\n");
                    out.append("  }\n");
                }
                method+=m.getParameters().size();
            }
            var body=block(m.getBody());
            out.append("  "+(isStatic?"static ":"")+method+"("+params+") "+body+"\n");
        }
        if(source.getKind()==Tree.Kind.RECORD){
            var params=String.join(", ",members.keySet());
            out.append("  constructor("+params+"){Object.assign(this,{"+params+"});}\n");
        }
        return out.append("}\n").toString();
    }
    String def(String type){
        return switch(type){case "boolean"->"false";case "int","short","float","double","long","byte"->"0";default->"null";};
    }
    String init(VariableTree f){return f.getInitializer()==null?def(f.getType().toString()):x(f.getInitializer());}
    String id(String n){
        if(n.equals("HEIGHT"))return "1080";
        if(n.matches("WORLD_WIDTH|WORLD_HEIGHT|GROUND_Y|GRAVITY"))return Map.of("WORLD_WIDTH","6000","WORLD_HEIGHT","3000","GROUND_Y","2400","GRAVITY","0.75").get(n);
        if(locals.contains(n)||n.equals("this"))return n;
        if(statics.get(owner).contains(n))return owner+"."+n;
        if(members.containsKey(n)||funcs.contains(n))return "this."+n;
        if(statics.get("Bird").contains(n))return "Bird."+n;
        if(owner.equals("Bird")&&methods.contains(n)){
            if(!adapter(n)&&!omit(n))unknown.add(n);
            return "this."+n;
        }
        if(owner.equals("Summons")&&!n.equals("this")&&!n.isEmpty()&&Character.isLowerCase(n.charAt(0)))return "this."+n;
        return n;
    }
    String join(List<? extends Tree> ts){return ts.stream().map(t->x(t)).collect(Collectors.joining(", "));}
    String pad(){return "  ".repeat(depth);}
    String block(BlockTree b){
        depth++; var text=statements(b.getStatements());depth--;
        return text.isBlank()?"{}":"{\n"+text+pad()+"}";
    }
    String statements(List<? extends StatementTree> ts){
        var text=new StringBuilder();
        for(Tree t:ts){
            var val=x(t);
            if(!val.isBlank()&&!val.equals(";"))text.append(pad()+val+(t instanceof ExpressionStatementTree?";":"")+"\n");
        }
        return text.toString();
    }
    String body(Tree t){
        var s=x(t);
        if(s.isBlank()||s.equals(";"))return "{}";
        return t instanceof BlockTree?s:"{ "+s+(t instanceof ExpressionStatementTree?";":"")+" }";
    }
    String switchJS(ExpressionTree test,List<? extends CaseTree> cases,boolean expr){
        StringBuilder r=new StringBuilder(expr?"(() => { switch ":"switch ");r.append(x(test)+" {\n");
        depth++;
        for(var c:cases){
            var labels=c.getExpressions().stream().map(t->"case "+(t instanceof IdentifierTree&&t.toString().matches("[A-Z_0-9]+")&&!statics.get(owner).contains(t.toString())?"'"+t+"'":x(t))+":").collect(Collectors.joining(" "));
            r.append(pad()+(labels.isBlank()?"default:":labels)+" {\n");
            depth++;
            if(c.getBody()==null)r.append(statements(c.getStatements()));
            else{
                var stmt=c.getBody();
                String value=x(stmt);
                if(stmt instanceof ExpressionTree)r.append(pad()+"return "+value+";\n");
                else if(!value.isBlank())r.append(pad()+value+(stmt instanceof ExpressionStatementTree?";":"")+"\n");
                if(!expr)r.append(pad()+"break;\n");
            }
            depth--;r.append(pad()+"}\n");
        }
        depth--;return r.append(pad()+(expr?"} })()":"}")).toString();
    }
    String call(MethodInvocationTree call){
        var selector=call.getMethodSelect();
        String method=selector instanceof MemberSelectTree s?s.getIdentifier().toString():selector.toString();
        var args=call.getArguments();
        // Match.ko owns the fall sound for each fighter, including stamina
        // KOs from Shadow Court and Harvest Tribunal on this same tick.
        if(method.equals("playZombieFallSfx"))return "";
        if(method.equals("addToKillFeed")){
            String world=selector instanceof MemberSelectTree s?x(s.getExpression()):"this";
            return world+".match.addToKillFeed("+join(args)+")";
        }
        if(method.matches("play\\w*Sfx|playHitSound|emitCombatImpact(WithoutHitstop)?")){
            String world=selector instanceof MemberSelectTree s?x(s.getExpression()):"this";
            // Visual impacts are already handled by the web combat adapter.
            // Keep the original launch vector, damage and finisher flag for sound.
            if(method.startsWith("emitCombatImpact"))
                return world+".match.sounds.impact("+join(args.subList(4,8))+")";
            return world+".match.sounds."+method+"("+join(args)+")";
        }
        if(method.equals("receiveExternalDamage")&&owner.equals("Summons")){
            String who=locals.contains("chick")?"chick":"shadow";
            return x(selector)+"("+join(args)+", "+who+".owner, '"+who+"')";
        }
        if(selector instanceof IdentifierTree&&locals.contains(method)&&statics.get(owner).contains(method)&&!omit(method))
            return owner+"."+method+"("+join(args)+")";
        if(method.equals("shortName"))return args.isEmpty()?(selector instanceof IdentifierTree?"this.shortName()":x(selector)+"()"):x(args.get(0));
        if(method.equals("this"))return "this.constructor"+args.size()+"("+join(args)+")";
        // Preserve the existing web retarget intervals. Only particle
        // density responds to scene complexity on the web.
        if(method.equals("isLargeFightLoad"))return "false";
        if(method.equals("nextDouble")&&owner.equals("Summons"))return "random()";
        if(method.matches("distance|normalX|normalY|x|y|ground|serial|target")&&args.isEmpty()&&selector instanceof MemberSelectTree m)return x(m.getExpression())+"."+method;
        if(omit(method))return "";
        var a=join(args);
        String obj=selector instanceof MemberSelectTree s?x(s.getExpression()):"";
        if(obj.equals("Color"))return "Color."+method+"("+a+")";
        if(obj.equals("SimRng"))return "random()";
        if(obj.equals("Math"))return switch(method){
            case "clamp"->"clamp("+a+")";
            case "floorMod"->"mod("+a+")";
            case "signum"->"Math.sign("+a+")";
            case "toRadians"->"("+a+" * Math.PI / 180)";
            default->"Math."+method+"("+a+")";
        };
        if(obj.equals("Double"))return "Number."+method+"("+a+")";
        return switch(method){
            case "ordinal"->"ordinal("+obj+")";
            case "isEmpty"->"("+obj+".length === 0)";
            case "stream"->obj;
            case "anyMatch"->obj+".some("+a+")";
            case "size"->obj+".length";
            case "add"->obj+".push("+a+")";
            case "contains"->obj+".includes("+a+")";
            case "get"->obj+"["+a+"]";
            case "compare"->"("+x(args.get(0))+" - "+x(args.get(1))+")";
            case "addAll"->obj+".push(..."+a+")";
            case "removeFirst"->obj+".shift()";
            case "getFirst"->obj+"[0]";
            case "getLast"->obj+".at(-1)";
            case "clear"->obj+".splice(0)";
            case "iterator"->"iter("+obj+")";
            case "removeIf"->"removeIf("+obj+", "+a+")";
            case "remove"->args.isEmpty()?obj+".remove()":"remove("+obj+", "+a+")";
            case "equals"->"("+obj+" === "+a+")";
            case "name"->obj;
            default->x(selector)+"("+a+")";
        };
    }
    String x(Tree t){
        if(t==null)return "";
        return switch(t){
            case IdentifierTree i ->id(i.getName().toString());
            case LiteralTree l->l.getValue()==null?"null":l.getValue() instanceof String?l.toString():l.getValue().toString();
            case MemberSelectTree s->{
                if(s.toString().equals("java.util.Arrays"))yield "Arrays";
                if(s.getExpression().toString().equals("type"))yield "this.stats."+s.getIdentifier();
                if(s.getExpression().toString().endsWith(".type")&&s.getExpression() instanceof MemberSelectTree z)
                    yield x(z.getExpression())+".stats."+s.getIdentifier();
                var a=x(s.getExpression()); var b=s.getIdentifier().toString();
                if(b.equals("name")&&a.equals("copiedType"))yield "profileFor("+a+").name";
                if(b.equals("color")&&a.endsWith("Type"))yield "feathers["+a+"]";
                if(a.endsWith(".copiedType"))yield "profileFor("+a+")."+(b.equals("jumpHeight")?"jump":b);
                if(a.equals("Color"))yield "Color."+b;
                if(a.equals("BirdGame3")&&b.equals("BirdType"))yield "Types";
                if(a.equals("Types"))yield "'"+b+"'";
                if(a.endsWith("Variant")||a.endsWith("SpecialInput")||a.endsWith("MapType")||a.endsWith("Phase")||a.endsWith("DodgeType"))yield "'"+b+"'";
                if(a.equals("BirdGame3"))yield switch(b){
                    case "HEIGHT"->"1080";case "WORLD_WIDTH"->"6000";case "WORLD_HEIGHT"->"3000";case "GROUND_Y"->"2400";
                    case "CEILING_Y"->"-100";case "GRAVITY"->"0.75";case "MAX_COMBATANTS"->"48";default->b;
                };
                if(a.equals("Double"))yield switch(b){case "POSITIVE_INFINITY"->"Infinity";case "NEGATIVE_INFINITY"->"-Infinity";case "NaN"->"NaN";default->"Number."+b;};
                if(a.equals("Integer"))yield b.equals("MAX_VALUE")?"2147483647":"-2147483648";
                yield a+"."+b;
            }
            case ExpressionStatementTree e->x(e.getExpression());
            case NewClassTree n->{
                var type=name(n.getIdentifier());
                if(type.equals("ArrayList")||type.equals("LinkedList"))yield n.getArguments().isEmpty()?"[]":"List.copyOf("+join(n.getArguments())+")";
                yield "new "+type+"("+join(n.getArguments())+")";
            }
            case NewArrayTree a->{
                if(a.getInitializers()!=null)yield "["+join(a.getInitializers())+"]";
                if(a.getDimensions().size()>1)throw new RuntimeException("Nested array "+t);
                yield "Array("+join(a.getDimensions())+").fill("+def(a.getType().toString())+")";
            }
            case ParenthesizedTree p->"("+x(p.getExpression())+")";
            case ConditionalExpressionTree c->x(c.getCondition())+" ? "+x(c.getTrueExpression())+" : "+x(c.getFalseExpression());
            case TypeCastTree c->c.getType().toString().matches("int|long|byte")?"Math.trunc("+x(c.getExpression())+")":x(c.getExpression());
            case ArrayAccessTree a->x(a.getExpression())+"["+x(a.getIndex())+"]";
            case AssignmentTree a->{
                String field=x(a.getVariable()),value=x(a.getExpression());
                // Send the requested animation duration to the presentation
                // clock before max/min combines it with the combat timer.
                if(field.endsWith(".attackAnimationTimer")){
                    String who=field.substring(0,field.indexOf('.'));
                    if(a.getExpression() instanceof MethodInvocationTree fn && fn.getMethodSelect().toString().matches("Math.max|Math.min")){
                        String op=fn.getMethodSelect().toString();
                        value=op+"("+field+", poseFrames("+who+", "+x(fn.getArguments().get(1))+(op.endsWith("min")?", 'min'":"")+"))";
                    }else value="poseFrames("+who+", "+value+", 'set')";
                }
                yield field+" = "+value;
            }
            case CompoundAssignmentTree a->x(a.getVariable())+" "+op(t)+" "+x(a.getExpression());
            case MethodInvocationTree c->call(c);
            case ReturnTree r->"return"+(r.getExpression()==null?"":" "+x(r.getExpression()))+";";
            case YieldTree r->"return "+x(r.getValue())+";";
            case ContinueTree c->"continue;";
            case BreakTree c->"break;";
            case BlockTree b->block(b);
            case VariableTree v->{
                var n=v.getName().toString();
                locals.add(n);variables.put(n,v.getType().toString());
                var val=init(v);yield val.isBlank()?"":"let "+n+" = "+val+";";
            }
            case UnaryTree u->t.getKind().toString().startsWith("POST")?x(u.getExpression())+op(t):op(t)+x(u.getExpression());
            case BinaryTree b->{
                var a=x(b.getLeftOperand());var second=x(b.getRightOperand());
                // Preserve integral frame buckets. Ratios using a double cast
                // in the source (e.g. charge power) stay floating point.
                if(t.getKind()==Tree.Kind.DIVIDE&&(
                    a.equals("dmg")&&second.matches("10|12")||
                    a.equals("chargeFrames")&&second.equals("12")||
                    a.equals("bird.phoenixChargeTimer")&&second.equals("30")||
                    a.startsWith("Bird.")&&second.equals("2")||
                    second.equals("Bird.ROADRUNNER_REDLINE_STRIKE_INTERVAL")))
                    yield "Math.trunc("+a+" / "+second+")";
                yield a+" "+op(t)+" "+second;
            }
            case IfTree i->{

                var yes=body(i.getThenStatement());
                if(yes.equals("{}")&&i.getElseStatement()==null)yield "";
                yield "if "+x(i.getCondition())+" "+yes+(i.getElseStatement()==null?"":" else "+body(i.getElseStatement()));
            }
            case EnhancedForLoopTree f->{
                locals.add(f.getVariable().getName().toString());
                var b=body(f.getStatement());yield b.equals("{}")?"":"for (let "+f.getVariable().getName()+" of "+x(f.getExpression())+") "+b;
            }
            case ForLoopTree f->{
                String init=join(f.getInitializer()).replaceAll(";$","");
                var b=body(f.getStatement());
                yield b.equals("{}")?"":"for ("+init+"; "+x(f.getCondition())+"; "+join(f.getUpdate())+") "+b;
            }
            case WhileLoopTree w->"while "+x(w.getCondition())+" "+body(w.getStatement());
            case DoWhileLoopTree w->"do "+body(w.getStatement())+" while "+x(w.getCondition())+";";
            case LambdaExpressionTree l->{
                var ns=l.getParameters().stream().map(v->v.getName().toString()).toList();locals.addAll(ns);
                yield "("+String.join(", ",ns)+") => "+x(l.getBody());
            }
            case SwitchTree s->switchJS(s.getExpression(),s.getCases(),false);
            case SwitchExpressionTree s->switchJS(s.getExpression(),s.getCases(),true);
            case ThrowTree e->"throw new Error('Invalid action');";
            case TryTree r->"try "+block(r.getBlock())+" finally "+block(r.getFinallyBlock());
            default->throw new IllegalArgumentException(owner+" "+t.getKind()+" "+t.toString().substring(0,Math.min(100,t.toString().length())));
        };
    }
    String op(Tree t){
        return switch(t.getKind()){
            case MULTIPLY->"*";case DIVIDE->"/";case REMAINDER->"%";case PLUS,UNARY_PLUS->"+";case MINUS,UNARY_MINUS->"-";
            case LEFT_SHIFT->"<<";case RIGHT_SHIFT->">>";case UNSIGNED_RIGHT_SHIFT->">>>";
            case GREATER_THAN->">";case GREATER_THAN_EQUAL->">=";case LESS_THAN->"<";case LESS_THAN_EQUAL->"<=";
            case EQUAL_TO->"===";case NOT_EQUAL_TO->"!==";case OR->"|";case XOR->"^";case AND->"&";case CONDITIONAL_AND->"&&";case CONDITIONAL_OR->"||";case LOGICAL_COMPLEMENT->"!";case BITWISE_COMPLEMENT->"~";
            case POSTFIX_INCREMENT,PREFIX_INCREMENT->"++";case POSTFIX_DECREMENT,PREFIX_DECREMENT->"--";
            case PLUS_ASSIGNMENT->"+=";case MINUS_ASSIGNMENT->"-=";case MULTIPLY_ASSIGNMENT->"*=";case DIVIDE_ASSIGNMENT->"/=";case REMAINDER_ASSIGNMENT->"%=";
            case OR_ASSIGNMENT->"|=";case AND_ASSIGNMENT->"&=";case XOR_ASSIGNMENT->"^=";
            default->throw new IllegalArgumentException("op "+t);
        };
    }
}
