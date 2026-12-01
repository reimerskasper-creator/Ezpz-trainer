package com.ezpz.fitness;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Calendar;

final class BedtimeReminder {
    static final String FIRE = "com.ezpz.fitness.BEDTIME_REMINDER";
    static final String CHANNEL = "bedtime_reminder";
    private static final int ID = 234;

    static boolean enabled(Context context) {
        if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT < 26) return true;
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(new NotificationChannel(CHANNEL, "Bedtime reminders", NotificationManager.IMPORTANCE_DEFAULT));
        return manager.getNotificationChannel(CHANNEL).getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    static boolean set(Context context, int minute) {
        if (minute < -1 || minute >= 1440) return false;
        if (minute >= 0 && !enabled(context)) return false;
        int previous = savedMinute(context);
        if (!store(context, minute)) return false;
        try {
            schedule(context);
            NotificationManagerCompat.from(context).cancel(CHANNEL, ID);
            return true;
        } catch (RuntimeException error) {
            store(context, previous);
            return false;
        }
    }

    private static boolean store(Context context, int minute) {
        return context.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE)
            .edit().putInt("minute", minute).commit();
    }

    private static int savedMinute(Context context) {
        return context.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE).getInt("minute", -1);
    }

    static void schedule(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        Intent intent = new Intent(context, WorkoutReminderReceiver.class).setAction(FIRE);
        int minute = savedMinute(context);
        if (minute < 0) {
            alarms.cancel(PendingIntent.getBroadcast(context, ID, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            return;
        }
        Calendar now = Calendar.getInstance();
        Calendar next = (Calendar) now.clone();
        next.set(Calendar.HOUR_OF_DAY, minute / 60);
        next.set(Calendar.MINUTE, minute % 60);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (!next.after(now)) next.add(Calendar.DATE, 1);
        intent.putExtra("due", next.getTimeInMillis());
        PendingIntent alarm = PendingIntent.getBroadcast(context, ID, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), alarm);
    }

    static void deliver(Context context, Intent intent) {
        long delay = System.currentTimeMillis() - intent.getLongExtra("due", Long.MAX_VALUE);
        if (savedMinute(context) >= 0 && delay >= 0 && delay < 60 * 60_000L && enabled(context)) {
            Intent launch = new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent open = PendingIntent.getActivity(context, ID, launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            try {
                NotificationManagerCompat.from(context).notify(CHANNEL, ID,
                    new NotificationCompat.Builder(context, CHANNEL)
                        .setSmallIcon(R.drawable.ic_workout_reminder)
                        .setContentTitle("Time to wind down")
                        .setContentText("Your planned bedtime is coming up.")
                        .setContentIntent(open).setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                        .setAutoCancel(true).build());
            } catch (SecurityException ignored) {
                // Notification permission can change after checking it.
            }
        }
        schedule(context);
    }
}
