package com.ezpz.fitness;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.*;
import android.view.View;
import android.view.animation.LinearInterpolator;
import java.io.IOException;
import java.io.InputStream;

/** One cold-start pass. The first frame continues the system splash swirl. */
final class LaunchCover extends View {
    private final Bitmap forest, wheel, word;
    private final Paint brush = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final RectF bounds = new RectF();
    private final Rect src = new Rect();
    private final Path curve = new Path();
    private final int[] colors = {0xffffbe1d,0xff00dfff,0xff28ffaf,0xffcf74ff};
    private final float[] angles = {-2.35f,-.78f,2.35f,.78f};
    private final Shader halo = new RadialGradient(0,0,1,0xffabffeb,0x00abffeb,Shader.TileMode.CLAMP);
    private final Shader beam = new LinearGradient(-115,0,115,0,
        new int[]{0x0012ffb1,0x4512ffb1,0x88aaffdd,0xf0ffffff,0x88aaffdd,0x4512ffb1,0x0012ffb1},
        new float[]{0,.40f,.485f,.5f,.515f,.60f,1},Shader.TileMode.CLAMP);
    private ValueAnimator sweep;
    private float time = -1;

    LaunchCover(Context context) {
        super(context);
        setBackgroundColor(context.getColor(R.color.launch_background));
        setClickable(true);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        wheel = asset("brand/ezpz-c1-swirl.png");
        word = asset("brand/ezpz-c1-lockup.png");
        forest = asset("fitness-app/forest/night.webp");
    }

    private Bitmap asset(String file) {
        try (InputStream in = getContext().getAssets().open("public/" + file)) {
            return BitmapFactory.decodeStream(in);
        } catch (IOException unavailable) { return null; }
    }

    void startSweep(Runnable onFinished) {
        if (!ValueAnimator.areAnimatorsEnabled() || wheel == null || word == null) {
            time = 1.5f;
            invalidate();
            return;
        }
        sweep = ValueAnimator.ofFloat(0,1.5f);
        sweep.setDuration(1500);
        sweep.setInterpolator(new LinearInterpolator());
        sweep.addUpdateListener(animation -> {
            time = (float) animation.getAnimatedValue();
            invalidate();
        });
        sweep.addListener(new AnimatorListenerAdapter() {
            @Override public void onAnimationEnd(Animator animation) {
                sweep = null;
                onFinished.run();
            }
        });
        sweep.start();
    }

    boolean isSweeping() { return sweep != null && sweep.isRunning(); }

    private static float smooth(float x) {
        x = Math.max(0,Math.min(1,x));
        return x*x*(3-2*x);
    }
    private float phase(float start,float end) { return smooth((time-start)/(end-start)); }

    private void glow(Canvas c,float x,float y,float radius,float alpha) {
        c.save();
        c.translate(x,y);
        c.scale(radius,radius);
        brush.setShader(halo);
        brush.setAlpha(Math.round(255*alpha));
        c.drawCircle(0,0,1,brush);
        brush.setShader(null);
        c.restore();
    }

    private void trails(Canvas c) {
        float fade = 1-phase(.37f,.61f);
        if (fade <= 0) return;
        float k = Math.min(1,time/.56f);
        brush.setStyle(Paint.Style.STROKE);
        brush.setStrokeCap(Paint.Cap.ROUND);
        for (int i=0;i<4;i++) {
            float x=0,y=0;
            curve.rewind();
            for (int n=0;n<=40;n++) {
                float u=Math.max(0,k-.74f*(1-n/40f));
                double a=angles[i]+.16*Math.sin(5*u)+.5*u*u;
                float radius=435*(1-u)+74;
                x=430+radius*(float)Math.cos(a);
                y=850+radius*(1.32f-.32f*u)*(float)Math.sin(a);
                if(n==0) curve.moveTo(x,y); else curve.lineTo(x,y);
            }
            brush.setColor(colors[i]);
            for (int layer=0;layer<3;layer++) {
                brush.setStrokeWidth(layer==0?38:layer==1?12:3);
                brush.setAlpha(Math.round(fade*(layer==0?18:layer==1?60:245)));
                c.drawPath(curve,brush);
            }
            brush.setStyle(Paint.Style.FILL);
            glow(c,x,y,38,fade*.8f);
            glow(c,x,y,10,fade);
            brush.setStyle(Paint.Style.STROKE);
        }
        brush.setStyle(Paint.Style.FILL);
    }

    @Override protected void onDraw(Canvas c) {
        super.onDraw(c);
        float w=getWidth(),h=getHeight(),scale=Math.min(w,h)/860f;
        if (scale<=0) return;
        if (forest!=null && time>=0 && time<1.22f) {
            float cover=Math.max(w/forest.getWidth(),h/forest.getHeight());
            float dx=(w-forest.getWidth()*cover)/2,dy=(h-forest.getHeight()*cover)/2;
            bounds.set(dx,dy,w-dx,h-dy);
            brush.setAlpha(Math.round(97*phase(0,.14f)*(1-phase(.44f,1.22f))));
            c.drawBitmap(forest,null,bounds,brush);
        }
        c.save();
        c.translate(w/2,h/2);
        c.scale(scale,scale);
        c.translate(-430,-850);
        if(time>=0) trails(c);
        float move=phase(.54f,1.02f),x=430-250*move;
        float size=227-76*move;
        // Dim the OS icon while the four trails meet.
        float alpha=1-.86f*phase(0,.18f)*(1-phase(.27f,.5f));
        glow(c,x,850,265,.09f+.34f*phase(.26f,.45f)*(1-phase(.46f,.74f)));
        if(wheel!=null) {
            c.save();
            c.rotate(-65*phase(0,.20f)*(1-phase(.20f,.69f)),x,850);
            bounds.set(x-size/2,850-size/2,x+size/2,850+size/2);
            brush.setAlpha(Math.round(alpha*255));
            c.drawBitmap(wheel,null,bounds,brush);
            c.restore();
        }
        float beamX=-170+1220*(time-.71f)/.69f;
        if(word!=null) {
            for (int i=0;i<4;i++) {
                float left=278+i*129;
                int offset=315+i*190;
                src.set(offset,6,offset+179,185);
                float show=smooth((beamX-left+166)/230);
                float top=768+8*(1-show);
                bounds.set(left,top,left+118,top+118);
                brush.setAlpha(Math.round(show*255));
                c.drawBitmap(word,src,bounds,brush);
            }
            src.set(315,196,1063,296);
            bounds.set(275,878,778,945);
            brush.setAlpha(Math.round(255*phase(1.12f,1.43f)));
            c.drawBitmap(word,src,bounds,brush);
        }
        if (time>.71f && time<1.4f) {
            c.save();
            c.translate(beamX,848);
            c.rotate(38);
            brush.setShader(beam);
            brush.setAlpha(Math.round(255*phase(.71f,.82f)*(1-phase(1.25f,1.40f))));
            c.drawOval(-115,-320,115,320,brush);
            brush.setShader(null);
            c.restore();
        }
        c.restore();
    }

    @Override protected void onDetachedFromWindow() {
        if (sweep != null) {
            sweep.removeAllListeners();
            sweep.cancel();
        }
        super.onDetachedFromWindow();
    }
}
