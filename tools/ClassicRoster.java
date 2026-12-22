package com.example.birdgame3;

import static com.example.birdgame3.BirdGame3.*;
import java.io.*;
import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;
import java.util.prefs.AbstractPreferences;

// Use the desktop balance lab setup with in-memory preferences. No UI or input.
class ClassicRoster {
    static class Scratch extends AbstractPreferences {
        Scratch(Scratch parent,String name){super(parent,name);}
        protected String getSpi(String key){return null;}
        protected void putSpi(String key,String value){}
        protected void removeSpi(String key){}
        protected void removeNodeSpi(){}
        protected String[] keysSpi(){return new String[0];}
        protected String[] childrenNamesSpi(){return new String[0];}
        protected AbstractPreferences childSpi(String name){return new Scratch(this,name);}
        protected void syncSpi(){}
        protected void flushSpi(){}
    }
    static BirdGame3 game;
    static Field field(Class<?> c,String name)throws Exception {
        Field f=c.getDeclaredField(name);
        f.setAccessible(true);
        return f;
    }
    static Object call(String name,Object... args)throws Exception {
        for(Method m:BirdGame3.class.getDeclaredMethods())if(m.getName().equals(name)&&m.getParameterCount()==args.length){
            m.setAccessible(true);
            return m.invoke(game,args);
        }
        throw new NoSuchMethodException(name);
    }
    static void nextWave(BirdType type, ClassicEncounter stage,int index)throws Exception {
        String label=switch(type){
            case PENGUIN -> "PenguinSiege";
            case ROADRUNNER -> "RoadrunnerPursuit";
            case SHOEBILL -> "ShoebillMarsh";
            case MOCKINGBIRD -> "Charles";
            case GRINCHHAWK -> "Grinch";
            case PELICAN -> "PelicanBoarding";
            case OPIUMBIRD -> "Opium";
            case HEISENBIRD -> "Heisen";
            case TURKEY -> "Turkey";
            case VULTURE -> "Vulture";
            case RAZORBILL -> "Razorbill";
            case TITMOUSE -> "Titmouse";
            default -> throw new IllegalArgumentException(type.name());
        };
        field(BirdGame3.class,"classic"+label+"WaveIndex").setInt(game,index);
        if(type==BirdType.TURKEY){
            call("spawnTurkeyClassicWave",stage.waves[index],stage.style==ClassicEncounterStyle.HARVEST_DEFENSE);
        }else{
            String method=switch(type){
                case PENGUIN -> "spawnPenguinClassicSiegeWave";
                case ROADRUNNER -> "spawnRoadrunnerClassicWave";
                case SHOEBILL, PELICAN -> "spawn"+label+"Wave";
                case GRINCHHAWK -> "spawnGrinchHawkClassicWave";
                default -> "spawn"+label+"ClassicWave";
            };
            call(method,(Object)stage.waves[index]);
        }
    }
    static void output(PrintWriter out, BirdType type,int round, double level,boolean heavy)throws Exception {
        ClassicEncounter e=game.harnessPrepareClassicEncounter(type,round,level,5,91,43);
        if(heavy){
            e=(ClassicEncounter)call("buildShoebillHeavyTrailEncounter");
            field(BirdGame3.class,"classicEncounter").set(game,e);
            Arrays.fill(game.players,null);
            call("setupClassicEncounterRoster",e);
            Arrays.fill(game.scores,1);
            call("applyClassicEncounterStockOverrides");
        }
        Field ultimate=field(Bird.class,"ultimateEnabled");
        for(int wave=0;wave<(e.waves==null?1:e.waves.length);wave++){
            if(wave>0)nextWave(type,e,wave);
            for(int i=0;i<game.players.length;i++){
                Bird b=game.players[i];
                if(b==null||wave>0&&game.getEffectiveTeam(i)!=2)continue;
                out.printf(Locale.ROOT,"%s\t%d\t%s\t%d\t%s\t%s\t%d\t%s\t%d\t%s\t%s\t%s\t%s\t%s\t%s\t%s%n",
                    type,round,e.name,wave,level,game.usesSmashCombatRules(),game.getEffectiveTeam(i),b.type,
                    game.scores[i],b.health,b.baseSizeMultiplier,b.basePowerMultiplier,b.baseSpeedMultiplier,
                    ultimate.getBoolean(b),b.smashDamagePercent(),game.isClassicStaminaBoss(b));
            }
        }
    }
    public static void main(String[] args)throws Exception {
        game=new BirdGame3(new Scratch(null,""));
        BirdStats.reload(Path.of(args[0]));
        try(PrintWriter out=new PrintWriter("classic.tsv",java.nio.charset.StandardCharsets.UTF_8)){
            for(BirdType t:BirdType.values())for(int i=0;i<8;i++){
                for(double level:new double[]{1,5,9}){
                    output(out,t,i,level,false);
                    if(t==BirdType.SHOEBILL&&i==3)output(out,t,i,level,true);
                }
            }
        }
    }
}
