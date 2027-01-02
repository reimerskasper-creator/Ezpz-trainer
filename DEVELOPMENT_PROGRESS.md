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
- [x] First shared picker implementation with existing workflow routes, keyboard controls, category/card restoration and reduced motion. Full design system and section-specific expansion remain open.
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

## 2.0.0-alpha.1 — Pillar picker foundation

- Added the photographic collection picker to Eat, Sleep, Progress and Zone. Each card opens or focuses an existing workflow, and the previous collection and card are restored when the dashboard is revisited in the same session. Home stays outside the picker.
- The picker and its assets are bundled in the existing Capacitor build. The web app caches the picker script and stylesheet.
- Verified in Chromium at 320, 390 and 430 px across dark, light and personalized Ocean appearance. The focused browser test checked all four picker mounts, card centering, keyboard navigation, opening the existing Zone reflection and Eat plan, and state restoration. Existing appearance, pillar and packaged runtime source checks passed.
- Version code 205 requests a signed build on the development branch. The build workflow and physical-device verification must confirm whether it is ready for installation.
- Open: expand the collection mappings, visually audit the entire app on all themes, test native swipe/Back and upgrade retention, add missing pillar workflows, and implement the ghost and consent-gated companion architecture.

## 2.0.0-alpha.2 — Card artwork and contrast

- Screenshot review exposed a relative asset path error and light-theme style overrides. Fixed the image URLs and scoped photo-card and category colors to the picker. The focused test now also decodes the actual photo assets and checks light-on-photo title ink in all representative themes.
- Added the [full-app visual audit inventory](docs/ezpz-2-visual-audit.md) with the existing routes, shared and native controls, and the regression checks to use during the overhaul. The inventory tracks planned verification; individual rows still require review.
- The direct development-branch run [46305879149](https://github.com/reimerskasper-creator/Ezpz-trainer/actions/runs/46305879149) passed packaging and browser checks and stopped at signing-key restore. [Draft PR #10](https://github.com/reimerskasper-creator/Ezpz-trainer/pull/10) lets the existing pull-request workflow access the base-branch signing cache. Its first run passed the signing-key fingerprint check. Use the draft PR checks for subsequent signed milestones. The original branch stays unmerged.
- Version code 206 distinguishes the artwork-corrected APK from the earlier signed build attempt. Installation, the complete regression suite, and the final audit remain pending.

### Verified milestone build

- [Signed 2.0.0-alpha.2 APK artifact](https://github.com/reimerskasper-creator/Ezpz-trainer/actions/runs/46306207393/artifacts/15328645538) is a ZIP containing the APK. App ID `com.ezpz.fitness`, version code 206, development source `30b9e0d4f9ff3538db4d47450ce476a26ae0bb93`. [Build and test log](https://github.com/reimerskasper-creator/Ezpz-trainer/actions/runs/46306207393/job/141481994374). GitHub verified the existing signing-key fingerprint, completed Android unit tests and assembly, and uploaded the APK. Android installation and upgrade retention remain unverified.
- The run passed import contracts, packaging, and the focused picker test. Chromium touch-event verification also moved the Zone carousel to the next card at the tested widths. Verified the original Android ref still points to the baseline.
- The run failed a Trainer picker assertion in `workout-media-rule-mobile.cjs` after the upload, so the broader checks were skipped. [Baseline 1.0.203 job](https://github.com/reimerskasper-creator/Ezpz-trainer/actions/runs/45087722174/job/137410024050) failed at the corresponding assertion. Inspect the Playwright selector scope and confirm the actual Planner picker behavior before changing the test.
- Zone's existing full-page mobile test passed at 320 px. At 390 px its original activity row falls below the first viewport with the new picker above it. Keep an immediate daily check-in and activity route available without relying on the lower dashboard. Revalidate this behavior in the next Zone iteration.
- Next implementation work is the shared screen, form and modal styling, fast Zone actions and the personalized Home photo layout. Use the visual audit matrix as the checklist and the saved appearance and personal media tests as compatibility gates. Companion and missing features listed in the handover remain open.

## 2.0.0-alpha.3 — Zone pod visual refinement

- The founder confirmed the shared picker works and requested a visual pass one pillar at a time, starting with Zone. The Zone mockup now drives the full first viewport, with a centered portrait card, adjacent cards, light ribbons, a luminous outline, compact collection buttons below the cards, and the approved ghost artwork. The portrait images are crops of the supplied Zone reference with the labels and interaction rendered by the app.
- Breathing, Mindset, Calm and Reflect collections lead to existing workflows. The existing breathing engine now supports 2-1-4 and 4-7-8 presets. Cards select the intended preset, and a separate Start action begins the timer. Daily check-in is immediately available without scrolling.
- Verified mobile picker navigation, real preset and check-in opening, Zone data/backup behavior, and three representative theme/width combinations. Release signing uses the existing draft PR workflow. Version code 207 supersedes alpha.2.
- This pass covers the Zone hub and styling of its existing dialogs. The Cycle Planner, new Zone planning/recovery screens, and companion intelligence remain separate implementation work.

## 2.0.0-alpha.4 — Full-page Zone and working tools

- Zone now uses the available space between the app header and bottom navigation. The old stacked dashboard is out of the visible scroll flow. Its renderer remains available for shared activity routing and existing data.
- Dedicated screens cover daily mood/energy/stress/focus logging, today's task list and notes, check-in insights, breathing library with box breathing, stress and wind-down tools, history, and a cycle logging calendar. Reflections still use the existing editor and records. Insights use actual check-ins. Cycle marks are entered by the user.
- The focused mobile suite verifies navigation, breathing presets, saving a check-in, task completion, a cycle entry, and appearance at three widths. Existing Zone and pillar source checks passed. The prior full-page Zone test still targets the retired dashboard layout.
- Remaining from the sketches: system reminders/events, expanded journal modes, recorded sleep content, cycle predictions/settings, and richer companion insights. Dark pod styling is used inside Zone under each appearance setting.

## 2.0.0-alpha.5 — Zone atmosphere and soundscapes

- Relax & Breathe now has photographic artwork and controls, with matching Zone styling across planning, cycle, history, stress and recovery. The companion asset has a keyed transparent perimeter.
- Calm Sounds and Sleep Sounds lead to an immersive photo viewer with Ocean Waves, Quiet Forest and Soft Rain. Each sound is generated offline with Web Audio. Playback starts on tap, stops upon leaving or backgrounding, and has volume and a 5/15/30-minute stop timer.
- Mobile verification covers all three backgrounds and play/pause, plus the prior Zone workflows, at three widths. Recorded nature audio, and the remaining Cycle and companion features are still open.

## 2.0.0-alpha.6 — Cleaner full-page Zone

- Removed the marked EZPZ / More header and the duplicate Zone and Daily check-in row from the Zone hub. Its carousel fills the space above the bottom navigation. Daily Check-in remains available from a card under Mindset.
- Centered the ghost below the cards, gave adjacent cards opposing perspective, and removed the visible Previous/Next buttons and counter. Swipe, focus and arrow-key support remain available.
- Replaced the native sound timer dropdown with labeled inline choices. The focused mobile checks passed at 320, 390 and 430 pixels, including the real check-in route, timer selection, keyboard carousel navigation and playback.

## 2.0.0-alpha.7 — Icon-led Zone controls

- The approved full-screen Zone hub now uses two lightweight icon-and-label rows. The selected collection is marked by a small luminous icon and underline. Quick links have individual line icons and no boxed surfaces.
- Mobile checks passed at 320, 390 and 430 pixels, including carousel, shortcut routes, check-ins, task completion, cycle logging, and sound playback.

## 2.0.0-alpha.8 — Zone activities and planning

- Breathing and writing now use full-page Zone styling. Active breathing minimizes setup controls, and the initial duration comes from the selected method. Reflection offers Journal, Gratitude and Reflect prompts with existing save and discard handling.
- The sound viewer gives more space to the scene, groups playback and volume more compactly, and shows a live timer countdown.
- Daily Check-in has the companion, expressive mood options, tinted rating sliders and the existing notes and check-in actions.
- Plan & Organize has Today, My Plan, Tasks and Notes; a completion meter; compact task rows; and Quick Add. Reminders and events are dated items stored inside Zone. My Plan opens the existing app planner.
- Focused mobile checks passed at 320, 390 and 430 pixels, including breathing routes, writing prompts, sound playback with timer, mood and slider changes, tasks, and cycle logging.

## 2.0.0-alpha.9 — Unified Zone carousel

- The main swipe picker is the menu for Breathe, Sounds, Plan, Reflect, Cycle and Recover. Breathing presets and nature sounds have individual photo cards that open the activity directly. Stress and recovery sound links return to the Sounds deck.
- The tappable ghost opens a personal Zone Insight using real check-in and streak data. Daily Check-in lives beside it and is available in every category. Removed their legacy photo cards and the redundant shortcut row.
- Verified the six categories, direct sounds and breathing, ghost insights using a saved check-in, plan, cycle and retained navigation at three phone widths.

## 2.0.0-alpha.10 — Arriving in Zone

- Entering Zone opens a coastal welcome with the ghost, ocean sounds and breathing one tap away. The six category decks remain available. A return icon opens the welcome again, and deck positions are saved as you browse.
- Tap the ghost’s sparkle for personal Zone Insights. Daily Check-in is an icon at the upper right.
- Recover now opens two independent sessions directly from the cards. The 60-second Reset guides attention to support, sight and sound. Wind Down guides three quiet steps over two minutes. Both have a timer, next-step controls and pause/resume.
- Focused mobile checks passed at 320, 390 and 430 pixels, including the arrival, direct actions, insight and check-in routes, both sessions and returning to a remembered deck.

## 2.0.0-alpha.11 — The Zone companion’s welcome

- The ghost has a welcoming speech bubble, a subtle float and a named Insights action. Its welcome can reflect a count of real check-ins in the last seven days.
- A slow, silent rotation previews existing Zone cover photos; reduced motion shows a still composition. The welcome has one Explore Zone button and a labeled check-in control.
- Focused mobile tests passed across three widths, covering Explore, the visible Insights shortcut and the existing Zone flows.

## 2.0.0-alpha.12 — Quieter welcome and clearer previews

- The Zone welcome rotates through four captioned covers every three seconds. The still reduced-motion layout keeps the captions.
- The ghost uses a shorter message and a translucent bubble. Removed the sparkle in both contexts and kept the direct Insights link on the welcome.
- Check in appears below Explore Zone on the welcome and beside an encouraging message in the picker. Mobile tests passed at three phone widths.

## 2.0.0-alpha.13 — Zone welcome picker preview

- The welcome shows a rotating three-card preview with one featured tool from each Zone category. It shares the picker’s cover, title and description data, supports pausing, and starts still with reduced motion.
- Moved the greeting below the ghost and gave the picker reminder a speech bubble with a tail. Added distinct covers for Plan & Organize, 60-second Reset and Wind Down.

## 2.0.0-alpha.14 — Zone companion speech

- Applied the approved soft-glow speech shape to welcome and picker, adjusted the ghost position in both views, and placed the Insights and Check in links outside the speech.

## 2.0.0-alpha.15 — Zone artwork and Insights

- Added 50 rotating greetings, 50 category-specific suggestions and distinct photo covers for Daily Notes, Past Reflections, Reflection and Soft Rain.
- Rebuilt Zone Insight with recorded seven-day check-in ratings, direct comparisons where readings exist, a history shortcut and a relevant next action.

## 2.0.0-alpha.16 — On-device Zone companion

- Added 50 context-aware welcome lines and 50 Daily Check-in lines. The companion reads current goals, log totals, plan counts and the existing Step Bank ledger, and offers optional shortcuts.
- Insights can surface a relevant pillar action and compare recorded sleep and energy on two days where both exist. Check-in replies use the selected mood without reading the note.

## 2.0.0-alpha.17 — Cycle Planner

- Added a Cycle Planner hub, calendar, symptoms and mood, history, insights and settings. Preserved existing period days and notes in the same data store.
- Optional period dates use the selected cycle and period lengths and the most recent logged start. Insights describe recorded symptoms and spacing between logged starts.

## 2.0.0-alpha.18 — Cycle Planner reference design

- Restyled the hub and calendar to match the six-panel reference with a branded header, phase card, six tiles, and the companion insight.
- Added detailed phase and planning views, segmented logging and insights, trend bars, and grouped settings. Cycle context uses saved entries and optional period estimates.

## 2.0.0-alpha.19 — Cycle History and check-in companion

- Grouped history by month with expandable date cards, a clear selected state, tags, notes, and an explicit edit action.
- Added an inline companion to Symptoms & Mood. Prompts react to the selected mood and period toggle and use the selected day’s recorded context or enabled period estimate.

## 2.0.0-alpha.20 — Zone scenes and return flow

- Synchronized the welcome backdrop with the card preview and its pause and reduced-motion behavior.
- Added dedicated artwork for Clear Your Head and three breathing methods. Breathing sessions and their picture chooser use the matching covers, and Reset and Wind Down use full-screen scene treatments.
- Refined the cycle switches, returned successful cycle saves to their origin, and aligned shared return controls with Android Back and the Zone tool stack.

## 2.0.0-alpha.21 — Breathing imagery

- Fixed the breathing session style that overrode selected artwork. The scene stays visible with a soft gradient behind the controls, including while breathing. Verify the rendered image after a method change.

## 2.0.0-alpha.22 — Sharper breathing portraits and taller welcome cards

- Replaced the two low-resolution portrait covers used by 2-1-4 Breath and 4-7-8 Breath, including their full-screen session appearances.
- Gave the welcome carousel more vertical space by tightening the companion and heading area.

## 2.0.0-alpha.23 — Zone soundscapes and guided relaxation

- Restyled the custom breathing timing panel and preserved editable phase lengths and preview.
- Guided Relaxation now opens a two-minute, five-stage body scan with timed written prompts and pause, resume, and step controls.
- Replaced generated sound beds with five bundled recordings, including Forest Stream and Soft Fireplace. Credits are included in each player.
- Daily Check-in returns to its originating screen with a brief confirmation after saving.

## 2.0.0-alpha.24 — Explore Zone category carousel

- Explore Zone opens a swipeable carousel of the six categories. Choosing a category opens its existing tool carousel and retains the user’s selected tool.
- The in-app arrow and Android Back return through the tool carousel, the selected category card, and the welcome screen. Category icons remain shortcuts.

## 2.0.0-alpha.25 — Immersive Zone sessions

- Wind Down, 60-second Reset, and Guided Relaxation use scene artwork, ambient motion, and step-progress cues. Wind Down optionally plays the bundled fireplace sound.
- Added stage-driven lamp dimming, ripples, and a moving botanical light. Reduced motion keeps the scenes still.

## 2.0.0-alpha.27 — Zone History and Journaling

- Put the weekly Zone count over lotus artwork and replaced the weekday button grid with a newest-first timeline.
- Added notebook artwork behind journal prompts and tightened the writing layout.
- Removed the duplicate Plan & Organize banner while retaining its talking companion.

## 2.0.0-alpha.28 — Home actions and direct dashboards

- Fit the expanded Home overview above the three quick actions on shorter phone screens. The ring editor continues to use the full editing canvas.
- Open Eat, Sleep, and Progress directly to their existing dashboards. Zone keeps its welcome screen and swipeable collections.
- Extend the mobile picker regression check to cover Home action visibility and direct dashboard navigation.

## 2.0.0-alpha.29 — Zone carousel companion bar

- Put the ghost, rotating message, and Check in in one compact row beneath the carousel on category and tool decks.
- Let the message wrap without truncation while Check in holds its position on the right. The existing check-in and insight actions remain available.

## 2.0.0-alpha.30 — Sleep pod

- Added a Sleep-only midnight-blue hub with swipeable covers, companion, shortcuts, recorded-night totals, weekly metrics and bedtime.
- Added My Sleep, stages and trends, Sleep Planner, wind-down sessions, Sleep Sounds, data-based insights, Learn, Sleep Journal and a 30-minute Bedtime Mode. Preserved existing tracker records, source selection, manual entries and stage calculations.
- The planner can schedule a daily local Android reminder 30 minutes before bedtime. Sleep Journal entries are stored with the local app data and included in backup.
- Android version code 234. Sleep data and source regression checks passed. Chromium checks covered keyboard carousel navigation, stages, Android Back routing, Planner, Journal and Bedtime Mode at 320, 390 and 430 px. Signed-build and physical-device verification are pending.

## 2.0.0-alpha.31 — Sleep visual polish

- Restored the midnight palette in Sleep dialogs across app themes and gave Bedtime Mode full-screen moonlit artwork and icon transport controls.
- Redesigned Sleep Sounds around six photo tiles and a timed mini-player. The sound and countdown carry into Bedtime Mode.
- Organized Insights into the companion's speech bubble, observed sleep metrics, and a trend link. Added a swipeable, keyboard-accessible Sleep Tools deck.
- Android version code 235. The Zone files retain the alpha.30 baseline.

## 2.0.0-alpha.32 — My Sleep, Planner and Journal

- Added a bedroom hero and goal ring, Today/Week/Month views, consolidated facts and insight panel. Kept imported sleep, custom photos, manual entries and stage navigation.
- Redesigned the Planner controls and Journal mood/date/notes layout. The optional Planner companion reacts to the schedule and the Journal companion replies to mood and save actions locally. Journal day navigation retains in-session drafts.
- Android version code 236. Signed build and device verification pending.

## 2.0.0-alpha.33 — Approved Sleep home

- Installed the nightcap companion artwork with luminous blue edge waves and the brighter halo. Kept the strongest accents around the deck and companion message.
- Last night now opens My Sleep directly, and Next bedtime opens Planner. Existing Journal and Bedtime Mode shortcuts remain below the stats.

## 2.0.0-alpha.34 — Sleep home fidelity

- Matched the approved dashboard's default carousel position, settings icon, stronger waves and ghost halo, glow hierarchy, and uncluttered footer. Kept system insets and live sleep values.

## 2.0.0-alpha.35 — Sleep Planner, Tonight and Learn

- Replaced the Android clock input with an in-app numeric sheet. AM/PM, presets, Cancel, and Done keep changes in the draft until Save Plan.
- Split the Sleep Better carousel destination and Learn shortcut. Tonight uses the saved schedule and existing Wind Down, Bedtime Mode and Journal routes. Illustrated guides include a link to the relevant Sleep tool.

## 2.0.0-alpha.36 — Weekly Sleep Planner and screen refinements

- Apply a wake-up time to one or more weekdays. Existing wake-up times carry forward to all seven days. Tonight uses the next morning’s saved wake-up time, and enabled bedtime notifications follow the weekly schedule.
- Added the companion to Tools and Learn, expanded Journal spacing and notes, and redesigned Tonight’s bedtime hero, speech bubble and Wind Down button.

## 2.0.0-alpha.37 — Guided Evening Routine and Sleep Journal

- Evening Routine guides users through putting the day away, optionally saving one task to tomorrow in Zone, and settling in with Slow Breathing or optional rain.
- Sleep Better uses the moonlit lake artwork and a glowing nightcap companion while retaining the saved wake schedule.
- Journal adds optional 1–10 rested and morning energy ratings and supports editing earlier entries.
- Mobile Sleep and Zone browser regressions passed across three viewport and theme combinations.

## 2.0.0-alpha.38 — Sleep and Zone polish

- Added nightcap companions to Sleep Tools, Learn, Sleep Insights and the new Wind Down picker.
- Added paced breathing visuals with reduced-motion support and optional spoken cues. Android uses the system's offline English voice.
- Added ambient choices and clearer task confirmation to Evening Routine. Journal entries in Zone History open from private-by-default cards.

## 2.0.0-alpha.39 — Full guided Sleep sessions

- Added original, timed instructions adapted from the NHS, VA Whole Health and NIH NCCIH. The app links to the supporting methods and distinguishes short practices from studied programs.
- Expanded Learn with actionable tips and links to CDC, NIH and the athlete sleep consensus. Kept the Tips, Habits and Science tabs.
- Verified full cue sequences with browser speech capture, including breathing pause/resume. Added coverage for the in-app audio chooser, the Sleep Stages companion and the Planner control removal.

## 2.0.0-alpha.40 — Bedtime shortcut and breathing choices

- Added distinct Bedtime Mode tap target under the Sleep insight. Styled manual sleep entry and scoped the blue date-picker treatment to that editor.
- Added visible hours and minutes to the seven-night chart while preserving accessible full date labels.
- Reused the breathing waveform across Sleep and Zone. Audio modes remain switchable during sessions, and pausing, ending or selecting Silent stops the active cue.

## Alpha.62 Eat hub

- Branch `ezpz-fitness-2.0`, based on `74b0112`. Android version code 266.
- Eat opens with a photo carousel, chef companion, colored intake tiles, four food shortcuts, and today's meal plan. The diary, recipes, saved foods and nutrition imports use their existing flows.
- Android verification and signed delivery are tracked in the build for this commit.

## Alpha.63 Eat visual polish

- Branch `ezpz-fitness-2.0`, based on `cf0b7f8`. Android version code 267.
- Slimmer header, smaller photo carousel, chart artwork, gold and green light trails, revised shortcut and macro icons, and a gold active Eat tab.
- The Eat browser test checks that all four actions and a three-meal plan fit above navigation at 390 × 784. Visual changes reuse the existing food and plan flows.
- The Android workflow tracks full verification and signed delivery.

## Alpha.64 Chef insights and Eat artwork

- Eat follows the current diary date and uses logged entries, targets, recent items, and the meal plan to choose a chef message and its tap action.
- Deepened the emerald palette and reinstated luminous gold and green accents. Improved meal photo crops and quick-action highlights.
- Android version code 268. Signed verification is tracked by the Android workflow.

## Alpha.65 Eat destinations

- The Eat hub ends at Today's plan. Food diary, Recipes, and Food Tools have dedicated screens with the Eat palette.
- The hub's diary shortcut and calendar open the diary. Recipe shortcuts and protein suggestions open the recipe browser. Quick add opens Food Tools with recent items or favorites selected.
- Android version code 269. Signed verification is tracked by the Android workflow.

## Alpha.66 Eat Insights and cover artwork

- The chef and both Insights controls open the dedicated Eat Insights screen, with intake, a seven-day calorie chart, and a diary link.
- The five carousel covers use the approved artwork. Insights and Recipes swap shortcuts, with Food diary taking the old Tools shortcut. Food Tools stays in the carousel.
- The intake footer has a single remaining-calories label. The hub reserves space below Today's plan for the fixed navigation.
- Android version code 270. Signed verification is tracked by the Android workflow.

## Alpha.67 Eat Learn and My Cookbook

- Replaced the carousel's Nutrition Insights card with Learn. Kept the chef and Insights shortcut linked to Eat Insights.
- Added the five approved topic cards and 15 concise guides, each with a link to its source. Topic pages return to the Learn chooser.
- Renamed Food Tools to My Cookbook and applied the approved artwork. Diary now uses the compact label and notebook icon.
- Android version code 271. The Android workflow tracks signed verification.

## Alpha.68 Learn chef and meal previews

- The chef joins Learn below the topic chooser with rotating facts, a suggested topic, and a tip that reflects whether meals are planned.
- Today's plan uses larger meal photos with up to two lines for each meal name. The grid fills the available width with one, two, or three previews.
- Android version code 272. The Android workflow tracks signed verification.

## Alpha.69 Eat food-flow polish

- Larger Eat carousel and chef. Intake, food actions, and plan remain together farther down the page.
- Added a topic-specific chef shortcut to every Learn section.
- Matched Add food, meal review, and barcode scanner accents to the Eat hub. The scanner adds a short chef tip below the preview.
- Android version code 273. Signed verification is tracked by the Android workflow.
