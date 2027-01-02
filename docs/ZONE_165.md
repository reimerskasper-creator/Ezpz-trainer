# Zone 2.0 · Android 2.0.0-alpha.165

Branch ezpz-fitness-2.0 based on 4813b23. The approved three-step check-in now records partial credit in zonePod.journeys and completed days in zoneLog. Saved personal writing is in zonePod.writing. Journal also reads earlier check-in notes, day notes and zoneSpace entries in place. New entries bypass the old 200-entry cap. Storage capacity still depends on the device. Cycle notes remain separate.

The planner schedules the next reminder per series through the existing Android alarm receiver. Test the notification permission, tapping a reminder, reboot, time changes and repeat delivery on a physical phone. Android may defer alarms in idle mode.

Local Home and wellness checks passed. Android and mobile regression checks run on the branch PR. Use the signed debug APK from the Android workflow on the same signing lineage. Verify the app on device before wider distribution.
