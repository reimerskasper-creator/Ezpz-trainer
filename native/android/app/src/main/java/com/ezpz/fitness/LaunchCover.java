package com.ezpz.fitness;

import android.content.Context;
import android.widget.ImageView;

/** Match the centered system artwork until the WebView can paint its first frame. */
final class LaunchCover extends ImageView {
    LaunchCover(Context context) {
        super(context);
        setBackgroundColor(context.getColor(R.color.launch_background));
        setClickable(true);
        setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        setScaleType(ScaleType.CENTER);
        setImageResource(R.drawable.launch_wordmark);
    }
}
