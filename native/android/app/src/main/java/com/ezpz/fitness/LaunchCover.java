package com.ezpz.fitness;

import android.content.Context;
import android.animation.ValueAnimator;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RadialGradient;
import android.graphics.Shader;
import android.widget.ImageView;

/** Match the centered system artwork until the WebView can paint its first frame. */
final class LaunchCover extends ImageView {
    private final Paint halo = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint shine = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final int[] hues = {0xffffb119, 0xff25c8ff, 0xff14ffb0, 0xffd971ff};
    private final RadialGradient[] lights = new RadialGradient[4];
    private long started = -1;

    LaunchCover(Context context) {
        super(context);
        setBackgroundColor(context.getColor(R.color.launch_background));
        setClickable(true);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        setScaleType(ScaleType.CENTER);
        setImageResource(R.drawable.launch_wordmark);
    }

    void illuminate() {
        if (!ValueAnimator.areAnimatorsEnabled()) return;
        for (int i = 0; i < lights.length; i++) {
            lights[i] = new RadialGradient(0, 0, 1, hues[i], hues[i] & 0xffffff, Shader.TileMode.CLAMP);
        }
        shine.setShader(new LinearGradient(-1, 0, 1, .36f,
                new int[]{0x00ffffff, 0x66ffffff, 0x00ffffff}, null, Shader.TileMode.CLAMP));
        shine.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_ATOP));
        started = android.os.SystemClock.uptimeMillis();
        invalidate();
    }

    @Override protected void onDraw(Canvas canvas) {
        if (started < 0 || !ValueAnimator.areAnimatorsEnabled()) {
            super.onDraw(canvas);
            return;
        }
        float seconds = (android.os.SystemClock.uptimeMillis() - started) / 1000f;
        float pulse = (float) Math.pow(Math.sin(seconds * Math.PI / 1.8), 2);
        float span = getDrawable().getIntrinsicWidth() * (168f / 288f);
        float cx = getWidth() * .5f, cy = getHeight() * .5f;
        float radius = span * .32f;
        halo.setAlpha((int) (54 * pulse));
        for (int i = 0; i < lights.length; i++) {
            canvas.save();
            canvas.translate(cx + (i - 1.5f) * span / 4, cy);
            canvas.scale(radius, radius);
            halo.setShader(lights[i]);
            canvas.drawCircle(0, 0, 1, halo);
            canvas.restore();
        }
        float sweep = (seconds % 1.8f) / 1.25f;
        if (sweep < 1) {
            // Mask the moving highlight to the artwork's alpha, away from the black background.
            int layer = canvas.saveLayer(cx - span * .53f, cy - span * .16f,
                    cx + span * .53f, cy + span * .16f, null);
            super.onDraw(canvas);
            canvas.translate(cx + (sweep - .5f) * span * 1.42f, cy);
            canvas.scale(span * .13f, span * .13f);
            canvas.drawRect(-2, -2, 2, 2, shine);
            canvas.restoreToCount(layer);
        } else {
            super.onDraw(canvas);
        }
        postInvalidateOnAnimation();
    }
}
