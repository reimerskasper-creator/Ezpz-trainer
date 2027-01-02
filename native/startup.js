(() => {
  const capacitor = window.Capacitor;
  if (!capacitor?.isNativePlatform?.() || !capacitor.isPluginAvailable?.('EzpzStartup')) return;

  const startup = capacitor.registerPlugin('EzpzStartup');
  // Only the cold native activity calls this after the first usable WebView frame.
  const preload = file => {
    const image = new Image();
    image.src = './' + file;
    image.decode().catch(() => {});
    return image;
  };
  const word = preload('brand/ezpz-wordmark-clean.png');
  const wheel = preload('brand/ezpz-c1-swirl.png');
  const night = preload('fitness-app/forest/night.webp');
  const day = preload('fitness-app/forest/day.webp');

  window.ezpzForestLaunch = () => {
    delete window.ezpzForestLaunch;
    const nav = document.getElementById('main-nav');
    const forest = document.querySelector('.home-grove');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const w = innerWidth, h = innerHeight;
    if (!nav || document.hidden || reduced.matches || nav.hasAttribute('data-still') ||
        document.body.dataset.view !== 'home' || document.querySelector('dialog[open]') ||
        document.documentElement.classList.contains('account-locked') ||
        !word.naturalWidth || !wheel.naturalWidth || w > h) return;
    const targets = ['home','eat','sleep','progress','zone'].map(key =>
      nav.querySelector('[data-tab="'+key+'"] img'));
    if (targets.some(el => !el?.offsetWidth) || !nav.offsetHeight) return;
    const canvas = document.createElement('canvas');
    const g = canvas.getContext('2d');
    if (!g) return;
    const scale = Math.min(2,devicePixelRatio,1080/w);
    canvas.width = Math.round(w*scale);
    canvas.height = Math.round(h*scale);
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483646;pointer-events:none';
    canvas.setAttribute('aria-hidden','true');
    canvas.id = 'forest-launch';
    g.scale(scale,scale);
    const colors = ['#65ffda','#ffb119','#25c8ff','#14ffb0','#d971ff'];
    const cuts = [0,274,551,809,1069];
    const pi = Math.PI;
    const mix = (a,b,t) => a+(b-a)*t;
    const clamp = v => Math.max(0,Math.min(1,v));
    const ease = v => clamp(v)**2*(3-2*clamp(v));
    const center = el => {
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.top+r.height/2];
    };
    const actors = ['eat','sleep','train','zone'].map(key => forest?.querySelector('.grove-'+key));
    const scenic = actors.every(a=>a?.offsetWidth) && !forest.classList.contains('grove-quiet');
    const destinations = scenic ? actors.map(el=>{
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.bottom-r.width*.48];
    }) : [];
    const glow = (x,y,r,c,a) => {
      if (a<=0 || r<.1) return;
      const l=g.createRadialGradient(x,y,0,x,y,r);
      l.addColorStop(0,c); l.addColorStop(.3,c+'75'); l.addColorStop(1,c+'00');
      g.globalAlpha=clamp(a);g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);
    };
    function ray(path,q,c,a) {
      if (a<=0) return;
      const [x,y]=path(q);
      g.lineCap='round';
      for(let j=1;j<=18;j++){
        const v=j/18, p=path(clamp(q-.34*(1-v)));
        g.globalAlpha=a*v;g.strokeStyle=c;g.lineWidth=2.2*v;
        g.beginPath();g.moveTo(...path(clamp(q-.34*(1-v+1/18))));g.lineTo(...p);g.stroke();
        if(j%4===0)glow(...p,10,c,.58*a*v);
      }
      glow(x,y,16,c,a); glow(x,y,4,'#ffffff',a);
    }
    const old = targets.map(el=>el.style.opacity);
    let raf, watchdog, stopped=false;
    function finish(){
      if(stopped)return;
      delete window.ezpzStartZoom;
      stopped=true;cancelAnimationFrame(raf);clearTimeout(watchdog);
      targets.forEach((el,i)=>el.style.opacity=old[i]);
      canvas.remove();
      for(const name of ['pointerdown','keydown','pagehide','resize','visibilitychange'])
        window.removeEventListener(name,finish,true);
    }
    let start=performance.now();
    function paint(now){
      const t=(now-start)/1000;
      if(stopped || t>=2.46 || document.hidden || reduced.matches || !nav.isConnected ||
         document.body.dataset.view!=='home' || document.querySelector('dialog[open]'))return finish();
      const at=(a,b)=>ease((t-a)/(b-a));
      const bar=nav.getBoundingClientRect();
      const points=targets.map(center);
      const span=mix(168,Math.min(w*.67,345),at(0,.42));
      const y0=mix(h/2,h*.474,at(0,.42));
      const from=i=>[w/2+((cuts[i]+cuts[i+1])/2138-.5)*span,y0];
      g.clearRect(0,0,w,h);
      g.globalAlpha=1-at(1.03,1.68);g.fillStyle='#030608';g.fillRect(0,0,w,h);
      const scene=at(.25,.8)*(1-at(1.03,1.68));
      if(scenic && scene>0){
        for(const image of [night,day]){
          if(!image.naturalWidth)continue;
          const zoom=Math.max(w/image.naturalWidth,h/image.naturalHeight);
          const iw=zoom*image.naturalWidth,ih=zoom*image.naturalHeight;
          g.globalAlpha=scene*(image===night ? .64:at(.68,1.28)*.72);
          g.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);
        }
        for(let j=0;j<26;j++){
          glow(w*(.5+.45*Math.sin(j*39)),h*(.19+j*.026-.055*t),3+j%4,'#ffdf77',scene*(.5+.44*Math.sin(j+6*t)));
        }
      }
      for(let i=0;i<5;i++){
        const end=1.84+i*.092, q=at(i?1.07+.052*(i-1):1.06,end);
        const [x1,y1]=points[i], [x0,sy]=i?from(i-1):[w/2,y0];
        const c=colors[i], fade=at(end-.025,end+.105);
        targets[i].style.opacity=fade===1?old[i]:String(fade);
        if(scenic && i && t>.65 && t<1.75){
          const [dx,dy]=destinations[i-1];
          const p=at(.66+(i-1)*.05,1.24+(i-1)*.052);
          const a=at(.65,.8)*(1-at(1.36,1.75));
          ray(u=>[mix(x0,dx,u)+(i%2?-54:54)*Math.sin(pi*u),mix(sy,dy,u)+(i<=2?-60:66)*Math.sin(pi*u)],p,c,a);
          glow(dx,dy,60,c,.76*a*p**4);
        }
        const path=u=>[mix(x0,x1,u)+[-75,-29,-8,14,29][i]*Math.sin(pi*u)*w/360,mix(sy,y1,u)];
        const [x,y]=path(q);
        const size=mix(i?span*256/1069:46,targets[i].getBoundingClientRect().height*.88,q);
        const pulse=at(end-.17,end)*(1-at(end,end+.24));
        if(q>0&&q<1)ray(path,q,c,.65*Math.sin(q*pi));
        glow(x1,y1,31,c,pulse*.48);
        if(i){
          const shine=Math.exp(-(((t-.41-(i-1)*.106)/.107)**2));
          glow(x,y,size*1.22,c,(1-fade)*(.09+.55*shine+q*.17));
          g.save();g.translate(x,y+size*.55);g.scale(1,.125);
          glow(0,0,size*.67,c,.65*(1-fade));g.restore();
          const width=cuts[i]-cuts[i-1],dw=size*width/256;
          g.globalAlpha=1-fade;
          g.drawImage(word,cuts[i-1],0,width,256,x-dw/2,y-size/2,dw,size);
        }else{
          g.save();g.translate(x,y);g.rotate((q-1)*2*pi);
          g.globalAlpha=at(1.13,1.39)*(1-fade);
          g.drawImage(wheel,-size/2,-size/2,size,size);g.restore();
        }
      }
      if(t>1.8){
        const x=mix(bar.left+18,bar.right-18,clamp((t-1.8)/.47));
        const a=at(1.8,1.88)*(1-at(2.25,2.45));
        const l=g.createLinearGradient(bar.left,0,bar.right,0);
        colors.forEach((c,i)=>l.addColorStop(i/4,c));
        g.globalAlpha=a;g.fillStyle=l;g.fillRect(bar.left+18,bar.top,x-bar.left-18,2);
        glow(x,bar.top,14,'#ffffff',a);
      }
    }
    function tick(now){
      try{paint(now);if(!stopped)raf=requestAnimationFrame(tick)}
      catch(error){finish();console.warn('Launch animation skipped',error)}
    }
    for(const name of ['pointerdown','keydown','pagehide','resize','visibilitychange'])
      window.addEventListener(name,finish,true);
    document.body.append(canvas);
    // Hold the first frame until Android removes the matching cover.
    watchdog=setTimeout(finish,2900);
    try { paint(start); } catch(error) { finish(); return false; }
    if(stopped)return false;
    window.ezpzStartZoom=()=>{
      delete window.ezpzStartZoom;
      clearTimeout(watchdog);
      watchdog=setTimeout(finish,2900);
      raf=requestAnimationFrame(now=>{start=now;tick(now)});
    };
    return true;
  };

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
    if (document.body.dataset.view === 'home' && (!word.naturalWidth || !wheel.naturalWidth)) {
      await Promise.race([Promise.allSettled([word.decode(),wheel.decode()]),new Promise(resolve=>setTimeout(resolve,150))]);
    }
    await startup.ready().catch(console.error);
  }, {once: true});
})();
