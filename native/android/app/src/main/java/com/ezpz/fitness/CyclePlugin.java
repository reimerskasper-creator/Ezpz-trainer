package com.ezpz.fitness;

import android.app.*;
import android.content.*;
import android.view.WindowManager;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Calendar;

@CapacitorPlugin(name="EzpzCycle")
public class CyclePlugin extends Plugin {
    @PluginMethod public void verify(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                KeyguardManager km = getContext().getSystemService(KeyguardManager.class);
                Intent intent = km.createConfirmDeviceCredentialIntent("EZPZ", "Confirm your screen lock");
                if (intent == null) { call.reject("Set a phone screen lock first."); return; }
                startActivityForResult(call, intent, "verified");
            } catch (RuntimeException ex) { call.reject("Screen lock unavailable."); }
        });
    }
    @ActivityCallback private void verified(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() == Activity.RESULT_OK) call.resolve();
        else call.reject("Cancelled");
    }
    @PluginMethod public void shield(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            int flag = WindowManager.LayoutParams.FLAG_SECURE;
            if (call.getBoolean("enabled", false)) getActivity().getWindow().addFlags(flag);
            else getActivity().getWindow().clearFlags(flag);
            call.resolve();
        });
    }
    @PluginMethod public void schedule(PluginCall call) {
        try {
            Context ctx = getContext();
            boolean on = call.getBoolean("enabled", false);
            AlarmManager alarms = ctx.getSystemService(AlarmManager.class);
            NotificationManager nm = ctx.getSystemService(NotificationManager.class);
            PendingIntent task = PendingIntent.getBroadcast(ctx, 8712, new Intent(ctx, Reminder.class),
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            alarms.cancel(task);
            nm.cancel(8712);
            if (on) {
                if (android.os.Build.VERSION.SDK_INT >= 26) {
                    nm.createNotificationChannel(new NotificationChannel("garden", "Daily pause", NotificationManager.IMPORTANCE_DEFAULT));
                    if (nm.getNotificationChannel("garden").getImportance()==0) {call.reject("Channel disabled"); return;}
                }
                Calendar time = Calendar.getInstance();
                time.set(Calendar.HOUR_OF_DAY,19);
                time.set(Calendar.MINUTE,0);
                time.set(Calendar.SECOND,0);
                if (time.getTimeInMillis() <= System.currentTimeMillis()) time.add(Calendar.DATE,1);
                alarms.setInexactRepeating(AlarmManager.RTC_WAKEUP,time.getTimeInMillis(),AlarmManager.INTERVAL_DAY,task);
            }
            call.resolve();
        } catch (RuntimeException ex) { call.reject("Reminder unavailable"); }
    }
    public static class Reminder extends BroadcastReceiver {
        @Override public void onReceive(Context ctx, Intent intent) {
            PendingIntent open = PendingIntent.getActivity(ctx,8712,new Intent(ctx,MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
            try {
                ctx.getSystemService(NotificationManager.class).notify(8712,
                    new androidx.core.app.NotificationCompat.Builder(ctx,"garden")
                    .setSmallIcon(R.mipmap.ic_launcher).setContentTitle("EZPZ Fitness")
                    .setContentText("A moment for yourself?").setAutoCancel(true).setContentIntent(open)
                    .setVisibility(Notification.VISIBILITY_PRIVATE).build());
            } catch (SecurityException ignored) { }
        }
    }
}
