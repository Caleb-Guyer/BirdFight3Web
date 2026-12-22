package com.example.birdgame3;

import java.awt.image.BufferedImage;
import java.io.*;
import java.util.prefs.AbstractPreferences;
import javax.imageio.ImageIO;
import javafx.animation.AnimationTimer;
import javafx.application.Platform;
import javafx.scene.SnapshotParameters;
import javafx.scene.canvas.Canvas;
import javafx.scene.image.PixelFormat;
import javafx.scene.image.WritableImage;
import javafx.scene.paint.Color;
import javafx.scene.transform.Scale;

// This helper only runs against the temporary source copy made by import-updates.mjs.
// It never launches Application.start, creates a Stage or opens the player's preferences.
public final class HeadlessUpdates {
    static long now = 60_000_000_000L;

    public static void main(String[] args) {
        if (!"Monocle".equals(System.getProperty("glass.platform"))
                || !"Headless".equals(System.getProperty("monocle.platform"))) {
            throw new IllegalStateException("The exporter requires headless Monocle");
        }
        Platform.startup(() -> Platform.runLater(() -> {
            int result = 0;
            try {
                new BirdGame3(new Scratch(null, "")).exportUpdateArt();
            } catch (Throwable error) {
                error.printStackTrace();
                result = 1;
            }
            System.exit(result);
        }));
    }

    static void save(Canvas canvas, String key) throws IOException {
        WritableImage image = canvas.snapshot(null, null);
        int w=(int)image.getWidth(), h=(int)image.getHeight();
        int[] pixels = new int[w*h];
        image.getPixelReader().getPixels(0,0,w,h,PixelFormat.getIntArgbInstance(),pixels,0,w);
        BufferedImage png = new BufferedImage(w,h,BufferedImage.TYPE_INT_RGB);
        png.setRGB(0,0,w,h,pixels,0,w);
        ImageIO.write(png,"png",new File(key+".png"));
    }

    static void film(Canvas canvas, AnimationTimer timer, double seconds) throws Exception {
        final int w=1280,h=720;
        final int frames=(int)(seconds*60);
        SnapshotParameters params = new SnapshotParameters();
        params.setTransform(new Scale(w/canvas.getWidth(),h/canvas.getHeight()));
        params.setFill(Color.web("#090C10"));
        WritableImage image = new WritableImage(w,h);
        byte[] pixels = new byte[w*h*4];
        boolean sample = Boolean.getBoolean("preview");
        Process encoder = new ProcessBuilder(System.getProperty("encoder"),"-loglevel","error","-n",
            "-f","rawvideo","-pixel_format","bgra","-s","1280x720","-r","60","-i","pipe:0",
            "-i",System.getProperty("desert"),"-t",Double.toString(seconds),
            "-filter_threads","2","-pix_fmt","yuv420p","-c:v","libx264","-threads","3",
            "-crf","20","-preset","fast","-g","120","-c:a","aac","-b:a","192k",
            "-af","atrim=end=78.8,apad","-movflags","+faststart",
            sample?"sample.mp4":"sunscorch.mp4").redirectError(ProcessBuilder.Redirect.INHERIT).start();
        try (OutputStream output=encoder.getOutputStream()) {
            for (int i=0;i<frames;i++) {
                now=60_000_000_000L+i*1_000_000_000L/60;
                timer.handle(now);
                if (sample && i%60!=0) {
                    canvas.getGraphicsContext2D().clearRect(0,0,canvas.getWidth(),canvas.getHeight());
                    continue;
                }
                canvas.snapshot(params,image);
                image.getPixelReader().getPixels(0,0,w,h,PixelFormat.getByteBgraInstance(),pixels,0,w*4);
                output.write(pixels);
                if (i%300==0) System.out.println("Sunscorch frame "+i+" / "+frames);
            }
        }
        if (encoder.waitFor()!=0) throw new IOException("Video encoder failed");
    }

    private static final class Scratch extends AbstractPreferences {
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
}
