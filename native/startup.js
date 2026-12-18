(() => {
  const capacitor = window.Capacitor;
  if (!capacitor?.isNativePlatform?.() || !capacitor.isPluginAvailable?.('EzpzStartup')) return;

  const startup = capacitor.registerPlugin('EzpzStartup');
  document.addEventListener('DOMContentLoaded', async () => {
    // DOMContentLoaded may precede either the saved dashboard or the login dialog.
    // Wait only for the local surface, never for a sync to finish. MainActivity
    // retains its independent five-second recovery timeout.
    const visibleSurface = () => !document.documentElement.classList.contains('account-locked')
      || document.querySelector('#account-entry[open]');
    if (!visibleSurface()) {
      await new Promise(resolve => {
        const observer = new MutationObserver(() => { if (visibleSurface()) finish(); });
        const finish = () => { observer.disconnect(); clearTimeout(timeout); resolve(); };
        const timeout = setTimeout(finish, 4500);
        observer.observe(document.documentElement, {
          attributes:true, attributeFilter:['class','open'], childList:true, subtree:true
        });
      });
    }
    try {
      // The saved Home photo is a CSS background, so DOM readiness alone cannot tell
      // us whether it has decoded. Other photos and tracker sync can finish afterward.
      const hero = document.querySelector('body[data-view="home"] .home-week-card');
      const background = hero && getComputedStyle(hero).backgroundImage;
      const source = background && background.match(/url\("([^"]+)"\)/)?.[1];
      if (source) {
        const photo = new Image();
        photo.src = source;
        await photo.decode();
      }
    } catch {
      // Home has its own fallback background for a missing or invalid photo.
    }
    let sleepChrome;
    const syncChrome = () => {
      const next = document.body.dataset.view === 'sleep';
      if (next === sleepChrome) return;
      sleepChrome = next;
      startup.setSleepChrome({enabled:next}).catch(console.error);
    };
    new MutationObserver(syncChrome).observe(document.body,{attributes:true,attributeFilter:['data-view']});
    syncChrome();
    await startup.ready().catch(console.error);
  }, {once: true});
})();
