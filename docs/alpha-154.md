# Alpha 154 · Android build 359

Branch ezpz-fitness-2.0, based on 1459ebd. Progress groups food and workouts by date once per synchronous render. Results expire even if rendering fails.

Direct WHOOP sessions take precedence over matching Health Connect intervals. Distinct sessions remain visible. Identical WHOOP period starts share one Step Bank credit. Reject stale Health Connect revisions before range replacement, and refuse workout overflow before truncation.

Local checks cover wellness, native health fixtures, home, date navigation and plans. Android CI builds the update. On device, check repeated imports, a second same-day workout and Step Bank after a provider correction. No new permissions.
