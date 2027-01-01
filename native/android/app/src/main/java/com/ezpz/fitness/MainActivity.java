package com.ezpz.fitness;

import android.animation.ValueAnimator;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private LaunchCover launchCover;
    private WebView startupWebView;
    private final Runnable startupTimeout = this::revealApp;
    private boolean revealingApp;
    private boolean splashExited;
    private boolean appReady;
    private boolean coldStart;
    private int previousAccessibility;

    @Override public void onCreate(Bundle savedInstanceState) {
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        registerPlugin(HealthConnectPlugin.class);
        registerPlugin(BackupPlugin.class);
        registerPlugin(CookbookPlugin.class);
        registerPlugin(LabelReaderPlugin.class);
        registerPlugin(AccountPlugin.class);
        registerPlugin(MembershipPlugin.class);
        registerPlugin(StartupPlugin.class);
        registerPlugin(CyclePlugin.class);
        registerPlugin(WorkoutAudioPlugin.class);
        registerPlugin(WorkoutReminderPlugin.class);
        super.onCreate(savedInstanceState);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        setSleepChrome(false);
        if (getBridge() == null) return;

        startupWebView = getBridge().getWebView();
        startupWebView.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob) -> updateNavigationOverlap());
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                startupWebView.evaluateJavascript("window.ezpzAndroidBack?.()", null);
            }
        });
        startupWebView.setBackgroundColor(getColor(R.color.launch_background));
        previousAccessibility = startupWebView.getImportantForAccessibility();
        startupWebView.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        coldStart = savedInstanceState == null;
        launchCover = new LaunchCover(this);
        addContentView(launchCover, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        splash.setOnExitAnimationListener(provider -> {
            provider.remove();
            splashExited = true;
            if (coldStart && launchCover != null && !revealingApp) launchCover.illuminate();
            revealWhenReady();
        });
        // A broken WebView or a missing asset must not leave the launch screen up forever.
        launchCover.postDelayed(startupTimeout, 5000);
    }

    void setSleepChrome(boolean enabled) {
        int color = enabled ? Color.rgb(6, 24, 43) : Color.rgb(8, 45, 34);
        EdgeToEdge.enable(this, SystemBarStyle.dark(color), SystemBarStyle.dark(color));
        getWindow().setBackgroundDrawable(new ColorDrawable(color));
        if (startupWebView != null) startupWebView.setBackgroundColor(color);
    }

    // The WebView may already be inset. Report only the part behind Android navigation.
    private void updateNavigationOverlap() {
        if (startupWebView == null || isDestroyed() || !startupWebView.isLaidOut()) return;
        WindowInsetsCompat insets = ViewCompat.getRootWindowInsets(startupWebView);
        if (insets == null) return;
        int bar = insets.getInsets(WindowInsetsCompat.Type.navigationBars()).bottom;
        int[] location = new int[2];
        startupWebView.getLocationInWindow(location);
        int gap = getWindow().getDecorView().getHeight() - location[1] - startupWebView.getHeight();
        int overlap = Math.max(0, bar - Math.max(0, gap));
        startupWebView.evaluateJavascript("document.documentElement.style.setProperty('--diary-nav-overlap',(" +
                overlap + "/window.devicePixelRatio)+'px')", null);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) updateNavigationOverlap();
    }

    void onStartupReady() {
        updateNavigationOverlap();
        if (launchCover == null || revealingApp) return;
        startupWebView.postVisualStateCallback(0, new WebView.VisualStateCallback() {
            @Override public void onComplete(long requestId) {
                appReady = true;
                revealWhenReady();
            }
        });
    }

    private void revealWhenReady() {
        if (splashExited && appReady && launchCover != null && !revealingApp) {
            if (coldStart && ValueAnimator.areAnimatorsEnabled()) {
                coldStart = false;
                startupWebView.evaluateJavascript("window.ezpzForestLaunch?.()", result -> {
                    if (launchCover == null || revealingApp) return;
                    if (!"true".equals(result)) {
                        revealApp();
                        return;
                    }
                    // Only uncover a painted, stationary logo. Never blend two different sizes.
                    startupWebView.postVisualStateCallback(1, new WebView.VisualStateCallback() {
                        @Override public void onComplete(long requestId) {
                            if (launchCover == null || revealingApp) return;
                            revealingApp = true;
                            removeLaunchCover();
                            startupWebView.evaluateJavascript("window.ezpzStartZoom?.();void 0", null);
                        }
                    });
                });
            } else {
                revealApp();
            }
        }
    }

    private void revealApp() {
        if (launchCover == null || revealingApp) return;
        revealingApp = true;
        launchCover.removeCallbacks(startupTimeout);
        if (!ValueAnimator.areAnimatorsEnabled()) {
            removeLaunchCover();
            return;
        }
        launchCover.animate().alpha(0f).setDuration(105).withEndAction(this::removeLaunchCover);
    }

    private void removeLaunchCover() {
        if (launchCover == null) return;
        launchCover.removeCallbacks(startupTimeout);
        launchCover.animate().cancel();
        ((ViewGroup) launchCover.getParent()).removeView(launchCover);
        launchCover = null;
        startupWebView.setImportantForAccessibility(previousAccessibility);
    }

    @Override public void onDestroy() {
        removeLaunchCover();
        super.onDestroy();
    }
}
