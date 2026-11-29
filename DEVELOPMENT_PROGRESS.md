# EZPZ Fitness 2.0 development

## Baseline

- Development branch: `ezpz-fitness-2.0`. Reference: `android-health-connect` at `bcd43f9df6bca18b40d47c6a0644aff524a1e001`. Release and merge require founder approval.
- Android app: `com.ezpz.fitness`, 1.0.203, code 204. Capacitor packages the canonical `fitness.html` and bundled assets. The published 1.0.203 APK candidate is [artifact 14779274175](https://github.com/reimerskasper-creator/Ezpz-trainer/actions/runs/45087722174/artifacts/14779274175). GitHub's comparison shows only test files changed between its source commit and the reference head. The job uploaded the signed APK and reports failure overall. Installation and full regression remain open.
- Read both handover documents, the updated reference index, all 25 images and sampled visual sequences from all three videos. November 26 governs the picker. RelaxSpace is interaction inspiration. Keep personal reference media out of the public repository.
- Baseline source checks passed for recipes, native health, wellness and Step Bank, and pillar pages. After installing Capacitor dependencies and packaging, native runtime checks passed.

## Existing workflows to preserve and audit

| Area | Existing surfaces and assets |
| --- | --- |
| App shell and Home | Onboarding, all navigation and back routes, overall and pillar rings, quick actions, collapsible and reorderable banners, personal photos and crop tools, day views and My Plan |
| Eat | Diary, date navigation, search and meal filters, 157 recipes and their mapped photos, details and portion editing, label OCR, barcode and recovery, manual and custom food, Saved/Favorites/Recent, imports and shopping |
| Sleep | Today view, manual entry, weekly stages, goal editor, history, data sources and source selection |
| Progress | History and period controls, score settings, training and exercise history, edit/delete paths, weight and units, steps and Step Bank |
| Zone | Today check-in and history, breathing and custom timing, clear/reflect activities, journal data and breathing audio |
| Trainer and plans | Trainer, library, swap/search, 164 bundled MP4 files, custom photos and workouts, rest timer and options, recap, workout chooser, exercise picker, multiple day slots, Plan Library and import/export |
| More and native | Themes and accent options, profile, account/privacy, backup/restore, Health Connect and source selection, notification settings and native file/media pickers |
| Shared controls | In-app calendars, dialogs, sheets, dropdowns, date/time controls, search and empty/error states; expand into a per-surface matrix during implementation |

## Phases

- [x] Extract and review the handover, establish the branch and record baseline checks.
- [ ] Shared design system and responsive picker. Integrate real routes, focus, category/card restoration and reduced motion.
- [ ] Pillars, Home and secondary workflows. Add applicable missing features from the full handover. Verify retention of all preexisting paths and audit every theme and component.
- [ ] Optional ghost and local insight engine with separate UI, preferences and consent-gated context interface for future conversation. No external AI integration in 2.0.
- [ ] Signed milestone APKs and final visual, accessibility, regression, upgrade, privacy, performance and device verification.

## Design refinement and feedback

| Item | Decision or open question | Verification |
| --- | --- | --- |
| Navigation | Reusable snapping card collections for Eat, Sleep, Progress and Zone. Direct quick actions and customizable Home. | Test swipe, tap, keyboard and Android Back. |
| Personal photos | Keep the meaningful region clear of rings, text and companion. Use existing saved image and crop preferences. | Compare before and after with legacy user data. |
| Theme coverage | Carry the approved visual atmosphere through every screen. Use accessible surfaces and controls in each theme. | Audit dark, light and personalized themes at phone widths. |
| Companion | One identity with context-specific appearance. Local guidance uses actual permitted data. Leave external access gated for a future phase. | Verify permissions, missing inputs, visibility and calm-session behavior. |

## Build and device work

- Existing Android workflow restores the original signing key and validates its fingerprint. Reuse signing and the app identity, and verify versionCode and certificate before upgrade testing.
- APK delivery for new milestones is pending. The current environment has no attached Android device or installed Android platform tools. Native hardware, wearable sync and upgrade/data-retention checks remain open.
