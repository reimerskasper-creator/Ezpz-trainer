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
import org.json.JSONArray;
import org.json.JSONException;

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
        JSONArray week = new JSONArray();
        if (minute >= 0) for (int day = 0; day < 7; day++) week.put(day * 1440 + minute);
        return setWeek(context, week);
    }

    static boolean setWeek(Context context, JSONArray week) {
        if (week.length() > 7 || (week.length() > 0 && !enabled(context))) return false;
        for (int i = 0; i < week.length(); i++) {
            int value = week.optInt(i, -1);
            if (value < 0 || value >= 10080) return false;
        }
        JSONArray previous = savedWeek(context);
        if (!store(context, week)) return false;
        try {
            schedule(context);
            NotificationManagerCompat.from(context).cancel(CHANNEL, ID);
            return true;
        } catch (RuntimeException error) {
            store(context, previous);
            return false;
        }
    }

    private static boolean store(Context context, JSONArray week) {
        return context.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE)
            .edit().putString("week", week.toString()).remove("minute").commit();
    }

    private static JSONArray savedWeek(Context context) {
        android.content.SharedPreferences prefs = context.getSharedPreferences(CHANNEL, Context.MODE_PRIVATE);
        String week = prefs.getString("week", null);
        if (week != null) {
            try { return new JSONArray(week); }
            catch (JSONException ignored) { return new JSONArray(); }
        }
        JSONArray legacyWeek = new JSONArray();
        int minute = prefs.getInt("minute", -1);
        if (minute >= 0) for (int day = 0; day < 7; day++) legacyWeek.put(day * 1440 + minute);
        return legacyWeek;
    }

    static void schedule(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        Intent intent = new Intent(context, WorkoutReminderReceiver.class).setAction(FIRE);
        JSONArray week = savedWeek(context);
        if (week.length() == 0) {
            alarms.cancel(PendingIntent.getBroadcast(context, ID, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            return;
        }
        Calendar now = Calendar.getInstance();
        int weekday = now.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY;
        long due = Long.MAX_VALUE;
        for (int i = 0; i < week.length(); i++) {
            int value = week.optInt(i, -1);
            if (value < 0 || value >= 10080) continue;
            Calendar candidate = (Calendar) now.clone();
            candidate.add(Calendar.DATE, (value / 1440 - weekday + 7) % 7);
            candidate.set(Calendar.HOUR_OF_DAY, value % 1440 / 60);
            candidate.set(Calendar.MINUTE, value % 60);
            candidate.set(Calendar.SECOND, 0);
            candidate.set(Calendar.MILLISECOND, 0);
            if (!candidate.after(now)) candidate.add(Calendar.DATE, 7);
            due = Math.min(due, candidate.getTimeInMillis());
        }
        if (due == Long.MAX_VALUE) return;
        intent.putExtra("due", due);
        PendingIntent alarm = PendingIntent.getBroadcast(context, ID, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, due, alarm);
    }

    static void deliver(Context context, Intent intent) {
        long delay = System.currentTimeMillis() - intent.getLongExtra("due", Long.MAX_VALUE);
        if (savedWeek(context).length() > 0 && delay >= 0 && delay < 60 * 60_000L && enabled(context)) {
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
