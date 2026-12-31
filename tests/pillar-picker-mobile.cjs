const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '..');
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg'};
const server = http.createServer(async (request, response) => {
  try {
    const file = path.join(root, new URL(request.url, 'http://localhost').pathname);
    const content = await readFile(file);
    response.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'}).end(content);
  } catch {
    response.writeHead(404).end();
  }
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({executablePath: process.env.EZPZ_TEST_CHROMIUM});
  try {
    const themes = [[320, 'dark', 'emerald'], [390, 'light', 'emerald'], [430, 'dark', 'ocean']];
    for (const [width, mode, accent] of themes) {
      const page = await browser.newPage({viewport: {width, height: width === 320 ? 650 : 760}, reducedMotion: 'reduce', hasTouch: true, isMobile: true});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(appearance => {
        localStorage.setItem('ezpz-fitness-pilot-1', JSON.stringify({
          profile: {goal: 'maintain', level: 'Beginner', equipment: 'home', days: 3, age: 35, weight: 80, height: 180, sex: 'male'},
          logs: [], weights: [], foodLog: [], workoutLayoutVersion: 2, hiitLayoutVersion: 3, appAppearance: appearance
        }));
      }, {mode, accent});
      await page.goto('http://127.0.0.1:' + server.address().port + '/fitness.html');
      await page.waitForFunction(() => document.documentElement.dataset.appAccent && document.querySelector('link[href$="pillar-picker.css"]')?.sheet);
      assert.equal(await page.locator('.pillar-picker').count(), 0, 'Home is a dashboard');
      const picker = page.locator('.pillar-picker');
      await page.locator('.ring-canvas').waitFor();
      await page.waitForFunction(() => {
        const actions = document.querySelector('.overview-actions').getBoundingClientRect();
        const overall = document.querySelector('[data-ring-id=overall] strong').getBoundingClientRect();
        const training = document.querySelector('[data-ring-id=train] .habit-ring').getBoundingClientRect();
        return actions.bottom < document.querySelector('nav.nav').getBoundingClientRect().top &&
          overall.bottom <= training.top;
      });
      assert.equal(await page.locator('.home-week-card').getAttribute('data-folded'), 'false');
      for (const label of ['Choose workout', 'My plan', 'Log food']) {
        assert(await page.locator('.overview-actions').getByRole('button', {name: label, exact: true}).isVisible());
      }
      await page.setViewportSize({width, height: 850});
      for (const [pillar, dashboard] of Object.entries({
        eat: '.eat-photo-banner',
        sleep: '.sleep-pod',
        progress: '.habit-progress-heading'
      })) {
        await page.locator('[data-tab="' + pillar + '"]').click();
        await page.locator(dashboard).waitFor();
        assert.equal(await picker.count(), 0, pillar + ' opens directly to its dashboard');
      }
      await page.locator('[data-tab="zone"]').click();
      await picker.waitFor();
      assert.equal(await picker.getAttribute('data-pillar'), 'zone');
      const track = picker.locator('.pillar-picker-track');
      assert.equal(await page.locator('body > header.row').isVisible(),false);
      assert.equal(await picker.getByRole('button',{name:'Previous'}).count(),0);
      assert(await picker.getByRole('heading',{name:'Take a moment'}).isVisible());
      assert.equal(await track.isVisible(),false);
      assert(await picker.locator('.zone-arrival-bubble').textContent());
      assert.equal(await picker.locator('.zone-arrival-preview .zone-arrival-card').count(),18);
      const featured = picker.locator('.zone-arrival-card.is-featured');
      assert.deepEqual(await featured.locator('small').allTextContents(),['Reflect','Breathe','Sounds','Plan','Cycle','Recover']);
      assert.deepEqual(await featured.locator('strong').allTextContents(),['Find your Zone','Box Breathing','Ocean Waves','Plan & Organize','Cycle Planner','Wind Down']);
      assert.equal(await featured.locator('img').evaluateAll(async images => (await Promise.all(images.map(image => image.decode().then(() => true, () => false)))).every(Boolean)), true);
      assert(await picker.locator('.zone-arrival-greeting .zone-speech').isVisible());
      assert.equal(await picker.locator('.zone-speech button').count(), 0);
      const companionCopy = await picker.locator('.zone-arrival-companion-row').evaluate(row => Array.from(row.children).map(child => child.className));
      assert.deepEqual(companionCopy,['zone-arrival-companion','zone-arrival-greeting']);
      const arrival = picker.locator('.zone-arrival');
      assert(await arrival.getByRole('button',{name:/Find your Zone/}).isVisible());
      assert(await picker.locator('.zone-arrival-companion .ghost-next-icon').isVisible());
      assert.equal(await picker.locator('.zone-pod-companion-action span').count(),0);
      await picker.getByRole('button',{name:'View insights',exact:true}).click();
      const journey=page.locator('#zoneJourney[open]');
      assert.equal(await journey.locator('.days7 button').count(),7);
      await page.evaluate(()=>window.ezpzAndroidBack());
      await page.evaluate(() => {
        const dates = [...zonePageData().days].sort();
        state.sleepLog = {[dates[2]]:390,[dates[6]]:450};
        state.zonePod = {checkins:{
          [dates[2]]:{Energy:6,Stress:3,Focus:6},
          [dates[6]]:{Energy:7,Stress:8,Focus:7}
        }};
      });
      await picker.getByRole('button',{name:'View insights',exact:true}).click();
      assert.equal(await journey.locator('.metric').count(),3);
      assert.match(await journey.innerText(),/Avg 6.5/);
      await page.keyboard.press('Escape');
      await page.evaluate(() => { state.zonePod = {}; state.sleepLog = {}; });
      await picker.getByRole('button',{name:'View insights',exact:true}).click();

      await page.keyboard.press('Escape');
      await picker.getByRole('button',{name:'Explore Zone',exact:true}).click();
      assert(await track.isVisible());
      const deckMessage = picker.locator('.zone-deck-message');
      assert(await deckMessage.isVisible());
      // Hidden companions must release their grid column on both Zone decks.
      await deckMessage.evaluate(message => {
        const root = document.documentElement, hidden = root.classList.contains('no-companion');
        const button = message.nextElementSibling, nodes = [...button.childNodes], old = message.textContent;
        try {
          for (const off of [true, false]) {
            root.classList.toggle('no-companion', off);
            for (const label of ['Find your Zone','Continue · 1/3','Continue · 2/3','✓ Reflected today']) {
              button.replaceChildren(label, ...nodes.filter(n => n.nodeType === 1));
              for (const text of ['What would feel good right now?', 'Give yourself a quiet breath.']) {
                message.textContent = text;
                const m = message.getBoundingClientRect(), b = button.getBoundingClientRect();
                if (m.width < (off ? 100 : 60) || m.right > b.left || b.right > innerWidth || b.height < 44 ||
                    message.scrollWidth > message.clientWidth + 1 || m.height > 140)
                  throw Error(JSON.stringify({off,label,text,m,b}));
              }
            }
          }
        } finally {
          root.classList.toggle('no-companion', hidden);
          message.textContent = old;
          button.replaceChildren(...nodes);
        }
      });
      const messageLayouts = await deckMessage.evaluate(message => {
        const original = message.textContent;
        const bar = message.closest('.zone-deck-bar');
        const checkIn = bar.querySelector('.zone-deck-checkin');
        function layout(text) {
          message.textContent = text;
          const range = document.createRange();
          range.selectNodeContents(message);
          const textBounds = range.getBoundingClientRect();
          const buttonBounds = checkIn.getBoundingClientRect();
          const barBounds = bar.getBoundingClientRect();
          return {
            lines: range.getClientRects().length,
            buttonLeft: buttonBounds.left,
            buttonRight: buttonBounds.right,
            fits: textBounds.right < buttonBounds.left &&
              textBounds.bottom <= barBounds.bottom &&
              buttonBounds.right <= barBounds.right &&
              buttonBounds.height >= 44
          };
        }
        const layouts = [layout('Hey, you.'), layout('Take a breath. How are you feeling today?'),
          layout('Take a breath and notice how your body feels before you choose what to do next.')];
        message.textContent = original;
        return layouts;
      });
      assert.equal(messageLayouts[0].lines, 1);
      assert(messageLayouts[1].lines > 1);
      assert(messageLayouts[2].lines >= messageLayouts[1].lines);
      for (const layout of messageLayouts) {
        assert(layout.fits, JSON.stringify(layout));
        assert.equal(layout.buttonLeft, messageLayouts[0].buttonLeft);
        assert.equal(layout.buttonRight, messageLayouts[0].buttonRight);
      }
      const centered = picker.locator('.is-centered');
      assert.equal(await track.getByRole('button').count(),6);
      assert.match(await centered.innerText(), /^Reflect/);
      await track.press('ArrowRight');
      assert.match(await centered.innerText(), /^Breathe/);
      await track.press('ArrowRight');
      assert.match(await centered.innerText(), /^Sounds/);
      await centered.click();
      assert.match(await centered.innerText(), /Ocean Waves/);
      await page.evaluate(() => window.ezpzAndroidBack());
      assert.match(await centered.innerText(), /^Sounds/);
      await track.press('ArrowLeft');
      await centered.click();

      assert.match(await centered.innerText(), /Box Breathing/);
      await centered.click();
      const dialog = page.locator('#zone-activity-dialog[open]');
      await dialog.waitFor();
      assert.match(await dialog.locator('[data-breath-method-menu]').innerText(), /Box breathing/);
      const visibleCover = () => dialog.evaluate(async el => {
        const background = getComputedStyle(el).backgroundImage;
        const url = background.match(/url\("([^"]+)"\)/)?.[1];
        const image = new Image();
        image.src = url;
        await image.decode();
        return url;
      });
      assert.match(await visibleCover(), /zone-breath-box\.jpg/);
      await page.evaluate(() => window.ezpzAndroidBack());
      await dialog.waitFor({state:'detached'});
      await picker.getByRole('button',{name:'Back to Zone categories'}).click();
      assert.match(await centered.innerText(), /^Breathe/);
      await picker.getByRole('button',{name:'Back to Zone welcome'}).click();
      assert(await arrival.isVisible());
      await picker.getByRole('button',{name:'Explore Zone',exact:true}).click();
      await centered.click();
      await centered.click();
      await dialog.waitFor();
      await dialog.locator('[data-breath-method-menu]').click();
      const methods = page.locator('#zone-method-list');
      assert.equal(await methods.locator('button[data-breath-method] img').count(),5);
      await page.evaluate(() => window.ezpzAndroidBack());
      await methods.waitFor({state:'detached'});
      await dialog.locator('[data-breath-method-menu]').click();
      await methods.locator('[data-breath-method="sigh"]').click();
      await methods.waitFor({state:'detached'});
      assert.match(await visibleCover(), /zone-breath-sigh\.jpg/);
      await page.evaluate(()=>{
        window.zoneAudioPlays = [];
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function(){
          if (!this.src.endsWith('.m4a')) return play.call(this);
          window.zoneAudioPlays.push({path:this.src,loop:this.loop});
          window.zoneTestAudio=this;
          return Promise.resolve();
        };
      });
      const expectRecording = async file=>{
        const media = await page.evaluate(()=>window.zoneAudioPlays.at(-1));
        assert(media.path.endsWith('/'+file+'.m4a'),media.path);
        assert.equal(media.loop,true);
        assert.equal(await page.locator('dialog[open]').count(),1);
      };
      assert.equal(await dialog.getByRole('radio',{name:'Voice',exact:true}).isChecked(),true);
      await dialog.getByRole('button',{name:'Start breathing'}).click();
      await expectRecording('cyclic-sighing');
      assert.equal(await dialog.locator('.zone-breath-circle').isVisible(),false);
      assert.equal(await dialog.locator('.zone-breath-help').textContent(),'Follow the recording at your own pace.');
      await dialog.getByRole('button',{name:'Stop',exact:true}).click();
      await dialog.locator('[data-breath-method-menu]').click();
      await methods.locator('[data-breath-method="slow"]').click();
      await dialog.getByRole('button',{name:'Start breathing'}).click();
      await expectRecording('slow-paced');
      for (const [time,phase] of [[.5,'Follow the recording'],[1.5,'Breathe in'],[4.2,'Breathe out'],[7.5,'Breathe in'],[11.2,'Breathe out'],[.5,'Follow the recording']]) {
        await page.evaluate(time=>Object.defineProperty(window.zoneTestAudio,'currentTime',{configurable:true,value:time}),time);
        await page.waitForFunction(phase=>document.querySelector('[data-breath-phase]').textContent===phase,phase);
      }
      await dialog.getByRole('button',{name:'Stop',exact:true}).click();
      await dialog.locator('[data-breath-method-menu]').click();
      await methods.locator('[data-breath-method="sigh"]').click();
      await dialog.getByRole('radio',{name:'Breath sounds'}).check();
      assert(await dialog.locator('.zone-breath-circle').isVisible());
      await dialog.getByRole('radio',{name:'Silent'}).check();
      assert(await dialog.locator('.zone-breath-circle').isVisible());
      assert.match(await visibleCover(), /zone-breath-sigh\.jpg/);
      await dialog.getByRole('button', {name: 'Close activity'}).click();
      await track.press('ArrowRight');
      await picker.locator('.is-centered').click();
      await dialog.waitFor();
      assert.match(await dialog.locator('[data-breath-method-menu]').innerText(), /4-7-8 breathing/);
      await dialog.getByRole('button', {name: 'Close activity'}).click();
      await picker.getByRole('button',{name:/Find your Zone/}).click();
      const tool = page.locator('dialog.zone-tool[open]');
      if(width===390)await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#zoneJourney main.question')].map(el=>{const img=new Image();img.src=el.style.getPropertyValue('--lookout').slice(4,-1).replaceAll('"','');return img.decode()}))});
      if(width===390)await page.screenshot({path:'test-results/plan-zone-start.jpg'});
      for(const title of ['Zone in','Zone out','Reflect & accept']){
        assert.equal((await journey.locator('.phase').textContent()).slice(3),title);
        if(width===390&&title==='Zone out'){
          await page.evaluate(async()=>{const img=new Image();img.src='./fitness-app/forest/lookout-1.webp';await img.decode()});
          await page.screenshot({path:'test-results/plan-zone-perspective.jpg'});
        }
        await journey.locator('[data-z=next]').click();
      }
      assert.equal(await journey.locator('header strong').innerText(),'Reflection complete');
      if(width===390){await page.waitForTimeout(2600);await page.screenshot({path:'test-results/plan-zone-done.jpg'})}
      await journey.locator('[data-z=exit]').click();
      assert.match(await picker.locator('.zone-deck-checkin').innerText(),/Reflected today/);
      assert.equal(await page.locator('.zone-dashboard').isVisible(),false);
      assert.equal(await picker.locator('.zone-pod-shortcuts').count(),0);
      const categories = await picker.locator('[data-collection]').allTextContents();
      assert.deepEqual(categories.map(label=>label.slice(1)),['Reflect','Breathe','Sounds','Plan','Cycle','Recover']);
      await picker.getByRole('button',{name:'Ask the ghost for Zone Insights'}).click();
      await journey.locator('.metric').first().waitFor();
      if(width===390)await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#zoneJourney .art')].map(el=>{const img=new Image();img.src=el.style.getPropertyValue('--pic').slice(4,-1).replaceAll('"','');return img.decode()}))});
      if(width===390)await page.screenshot({path:'test-results/plan-zone-insights.jpg'});
      await page.keyboard.press('Escape');
      await picker.locator('.pillar-picker-card').filter({hasText:'Custom Breath'}).click();
      const custom = dialog.locator('#zone-custom-timing');
      await custom.getByRole('spinbutton',{name:'Inhale in seconds',exact:true}).fill('5');
      await custom.getByRole('button',{name:'Preview one cycle'}).click();
      assert(await dialog.getByRole('button',{name:'Stop preview'}).isVisible());
      await dialog.getByRole('button',{name:'Close activity'}).click();
      await picker.getByRole('button',{name:'Sounds',exact:true}).click();
      for (const [index,name] of ['Ocean Waves','Quiet Forest','Soft Rain','Forest Stream','Soft Fireplace'].entries()) {
        if (index) await track.press('ArrowRight');
        await picker.locator('.is-centered').filter({hasText:name}).click();
        assert(await tool.getByRole('heading',{name}).isVisible());
        await tool.locator('.zone-scene-image').evaluate(async element=>{
          const url=getComputedStyle(element).backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
          const photo=new Image();
          photo.src=url;
          await photo.decode();
        });
        if(name==='Ocean Waves') {
          assert.equal(await tool.locator('select').count(),0);
          await tool.getByText('15 min',{exact:true}).click();
          assert(await tool.getByRole('radio',{name:'15 min'}).isChecked());
        }
        await tool.getByRole('button',{name:'Play sound'}).click();
        await tool.getByRole('button',{name:'Pause sound'}).waitFor();
        if(name==='Ocean Waves') assert.match(await tool.locator('[data-zone-sound-countdown]').innerText(),/left/);
        await tool.getByRole('button',{name:'Pause sound'}).click();
        await tool.getByRole('button',{name:'Play sound'}).waitFor();
        await tool.getByRole('button',{name:'Back to Zone'}).click();
      }
      await picker.getByRole('button',{name:'Breathe',exact:true}).click();
      await picker.locator('.pillar-picker-card').filter({hasText:'Guided Relaxation'}).click();
      assert(await tool.getByRole('heading',{name:'Guided Relaxation',exact:true}).isVisible());
      await tool.locator('.zone-routine-art img').evaluate(img=>img.decode());
      await tool.getByRole('button',{name:'Start session'}).click();
      await expectRecording('guided-relaxation');
      await tool.getByRole('button',{name:'Stop',exact:true}).click();
      await tool.getByRole('button',{name:'Back to Zone'}).click();
      await picker.getByRole('button',{name:'Plan',exact:true}).click();
      await picker.locator('.is-centered').filter({hasText:'Plan & Organize'}).click();
      if(width===390)await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#zoneJourney .art')].map(el=>{const img=new Image();img.src=el.style.getPropertyValue('--pic').slice(4,-1).replaceAll('"','');return img.decode()}))});
      if(width===390)await page.screenshot({path:'test-results/plan-zone-empty.jpg'});
      await journey.locator('[data-z=add]').click();
      const timeField=journey.locator('#taskTime'),sheet=page.locator('dialog.zoneClock[open]');
      for(const theme of [{mode:'light',accent:'emerald'},{mode:'dark',accent:'lavender'},{mode:'dark',accent:'emerald'}]){
        await page.evaluate(t=>applyAppAppearance(t),theme);
        await timeField.click();
        assert.equal(await sheet.locator('.wheel .pick').count(),2);
        assert(await sheet.locator('.pick').first().evaluate(el=>getComputedStyle(el).color==='rgb(255, 255, 255)'));
        assert(await sheet.locator("[data-z=mode]").evaluate(el=>getComputedStyle(el).color==="rgb(255, 255, 255)"));
        if(width===390)await page.screenshot({path:'test-results/plan-time-'+theme.mode+theme.accent+'.jpg'});
        await sheet.locator('[data-z=cancel]').click();
      }
      await page.evaluate(t=>applyAppAppearance(t),{mode,accent});
      await timeField.click();await sheet.locator('[data-z=mode]').click();
      await sheet.locator('input').first().fill('23');await sheet.locator('input').last().fill('59');
      await sheet.locator('[data-z=set]').click();assert.equal(await timeField.innerText(),'23:59');
      await timeField.click();await sheet.locator('[data-z=clear]').click();assert.equal(await timeField.evaluate(el=>el.value),'');
      await journey.locator('[data-z=repeat]').click();
      assert.equal(await page.locator('.zChoice .current').innerText(),'Never');
      await page.locator('.zChoice [data-z=cancel]').click();
      await journey.locator('#taskTitle').fill('Evening walk');
      await journey.locator('[data-z=saveTask]').click();
      if(width===390)await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#zoneJourney .art')].map(el=>{const img=new Image();img.src=el.style.getPropertyValue('--pic').slice(4,-1).replaceAll('"','');return img.decode()}))});
      if(width===390)await page.screenshot({path:'test-results/plan-zone-tasks.jpg'});
      await journey.locator('.tick').first().click();
      assert.match(await journey.innerText(),/1 of 1/);
      await page.keyboard.press('Escape');
      await picker.getByRole('button',{name:'Cycle',exact:true}).click();
      await picker.locator('.is-centered').filter({hasText:'Cycle Planner'}).click();
      await tool.getByRole('button',{name:'Symptoms & Mood'}).click();
      await tool.getByRole('checkbox',{name:'Period day'}).check();
      await tool.getByRole('checkbox',{name:'Cramps'}).check();
      await tool.getByRole('button',{name:'Save Cycle Entry'}).click();
      assert.equal(await tool.locator('[data-pod-feedback]').textContent(),'✓ Cycle entry saved');
      await tool.getByRole('button',{name:'Cycle Calendar'}).click();
      assert.equal(await tool.locator('.zone-cycle-grid .cycle-period').count(),1);
      await tool.getByRole('button',{name:'Back to Zone'}).click();
      await tool.getByRole('button',{name:'History & Trends',exact:true}).click();
      const historyCard = tool.locator('.cycle-history-card[open]');
      assert(await historyCard.getByText('Period day',{exact:true}).isVisible());
      assert(await historyCard.getByText('Cramps',{exact:true}).isVisible());
      await historyCard.getByRole('button',{name:'Edit entry'}).click();
      assert(await tool.getByRole('checkbox',{name:'Cramps'}).isChecked());
      assert.match(await tool.locator('[data-cycle-coach]').textContent(),/logging a period day/);
      await tool.locator('label:has(input[name=mood][value="4"])').click();
      assert.match(await tool.locator('[data-cycle-coach]').textContent(),/Period day.*glad you checked in/);
      await page.evaluate(() => window.ezpzAndroidBack());
      assert(await tool.getByRole('heading',{name:'Cycle History'}).isVisible());
      await tool.getByRole('button',{name:'Back to Zone'}).click();
      await page.keyboard.press('Escape');
      await picker.getByRole('button',{name:'Recover',exact:true}).click();
      for (const [i,title] of ['60-second Reset','Wind Down'].entries()) {
        if(i) await track.press('ArrowRight');
        await picker.locator('.is-centered').filter({hasText:title}).click();
        await tool.getByRole('heading',{name:title,exact:true}).waitFor();
        const photo = tool.locator('.zone-routine-art img');
        await photo.evaluate(img=>img.decode());
        assert.equal(await photo.evaluate(img=>getComputedStyle(img).animationName),'none');
        if (title==='Wind Down') {
          assert.equal(await tool.locator('[data-shared-wind-down]').count(),0);
          const fire=tool.getByRole('checkbox',{name:'Soft Fireplace'});
          assert.equal(await fire.isChecked(),false);
          await fire.check();assert(await fire.isChecked());await fire.uncheck();
          if(width===390)await page.screenshot({path:'test-results/home-appearance-recover.jpg'});
        }
        await page.emulateMedia({reducedMotion:'no-preference'});
        await tool.getByRole('button',{name:'Start session'}).click();
        assert.equal(await photo.evaluate(img=>getComputedStyle(img).animationPlayState),'running');
        if (title==='60-second Reset') {
          await expectRecording('quick-reset');
          await tool.getByRole('button',{name:'Stop',exact:true}).click();
          assert.equal(await photo.evaluate(img=>getComputedStyle(img).animationPlayState),'paused');
          await page.emulateMedia({reducedMotion:'reduce'});
          await tool.getByRole('button',{name:'Back to Zone'}).click();
          continue;
        }
        await tool.getByRole('button',{name:'Pause',exact:true}).click();
        assert(await tool.getByRole('button',{name:'Resume',exact:true}).isVisible());
        assert.equal(await photo.evaluate(img=>getComputedStyle(img).animationPlayState),'paused');
        await page.emulateMedia({reducedMotion:'reduce'});
        for(let step=0;step<3;step++) await tool.getByRole('button',{name:'Next step'}).click();
        assert.match(await tool.locator('[data-routine-step]').innerText(),/Session complete/);
        await tool.locator('[data-routine-toggle]').click();
      }
      await picker.getByRole('button',{name:'Breathe', exact:true}).click();
      const selectedIndex = await picker.locator('.is-centered').evaluate(card => [...card.parentElement.children].indexOf(card));
      for(let index=0;index<selectedIndex;index++) await track.press('ArrowLeft');
      const cards = picker.locator('.pillar-picker-card');
      assert(await cards.count() >= 2);
      for (const card of await cards.all()) {
        const appearance = await card.evaluate(async element => {
          const style = getComputedStyle(element);
          const url = style.backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
          const photo = new Image();
          photo.src = url;
          await photo.decode();
          return {ink: style.color, width: photo.naturalWidth};
        });
        assert.equal(appearance.ink, 'rgb(255, 255, 255)');
        assert(appearance.width > 0);
      }
      await track.press('ArrowRight');
      await cards.nth(1).and(picker.locator('.is-centered')).waitFor();
      const geometry = await cards.nth(1).evaluate(card => {
        const track = card.parentElement.getBoundingClientRect();
        const bounds = card.getBoundingClientRect();
        return {center: (bounds.left + bounds.right - track.left - track.right) / 2, width: track.width, window: innerWidth};
      });
      assert(Math.abs(geometry.center) <= 2, JSON.stringify(geometry));
      assert(geometry.width <= geometry.window);
      assert.equal(await page.locator('html').getAttribute('data-app-mode'), mode);
      await picker.getByRole('button', {name: 'Reflect', exact: true}).click();
      await picker.locator('.pillar-picker-track').press('ArrowRight');
      await picker.locator('.is-centered').filter({hasText:'My Journal'}).click();
      const readable=async selector=>journey.locator(selector).first().evaluate(el=>getComputedStyle(el).color.match(/\d+/g).slice(0,3).every(v=>Number(v)>180));
      assert(await readable('.tiles span'));
      if(width===390)await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('#zoneJourney .art')].map(el=>{const img=new Image();img.src=el.style.getPropertyValue('--pic').slice(4,-1).replaceAll('"','');return img.decode()}))});
      if(width===390)await page.screenshot({path:'test-results/plan-zone-journal.jpg'});
      await journey.locator('[data-z="new:thanks"]').click();
      assert.match(await journey.innerText(),/appreciate/);
      await journey.locator('[data-z=cancel]').click();
      await journey.locator('[data-z=back]').click();
      await page.locator('[data-tab="eat"]').click();
      await page.locator('.eat-photo-banner').waitFor();
      assert.equal(await picker.count(), 0);
      await page.locator('[data-tab="zone"]').click();
      assert(await picker.getByRole('heading',{name:'Take a moment'}).isVisible());
      await picker.getByRole('button',{name:'Explore Zone',exact:true}).click();
      await picker.getByRole('button',{name:'Reflect',exact:true}).click();
      assert.match(await picker.locator('.is-centered').innerText(), /My Journal/);
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS: expanded Home actions, direct pillar dashboards, Zone picker, centered cards, keyboard browsing, real routes, restored collection and card, and three mobile theme combinations.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => server.close());
