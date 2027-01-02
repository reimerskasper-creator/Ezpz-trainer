# Alpha 146 · Android code 351

Branch `ezpz-fitness-2.0`, based on `16f47441`. The primary and round launchers use the same rainbow companion. The existing Android launch wordmark and sweep stay centered. Native reveal waits for Home or account entry, with the existing independent timeout. The web account shield no longer duplicates the logo. The navigation uses a tab-colored selection highlight and a reduced-motion alternative.

Home and recap checks passed locally. The Android workflow tests sign-in, returning Home during a pending sync and the absence of the old Home icon shadow. Verify the cold start on a physical Samsung and compare masked icons on the launcher. Deliver the signed test APK as a direct full filename under android-delivery/.
