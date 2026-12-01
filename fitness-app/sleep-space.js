(() => {
  const renderSleepRecords = sleepPage;
  const cards = [
    ['wind', 'Wind Down', 'zone-wind-down.jpg', 'moon'],
    ['tools', 'Sleep Tools', 'zone-soft-rain.jpg', 'wind'],
    ['learn', 'Sleep Better', 'sleep-bedroom.jpg', 'moon'],
    ['insights', 'Your Insights', 'zone-sunlit-coast.jpg', 'chart'],
    ['plan', 'Sleep Plan', 'method-sleep.jpg', 'calendar']
  ];
  const shortcuts = [
    ['detail', 'Overview', 'bed'], ['tools', 'Tools', 'wind'], ['plan', 'Plan', 'calendar'],
    ['insights', 'Insights', 'chart'], ['learn', 'Learn', 'book']
  ];
  const labels = {
    detail:'My Sleep', stages:'Sleep Stages', plan:'Sleep Planner', wind:'Wind Down',
    tools:'Sleep Tools', sounds:'Sleep Sounds', insights:'Your Sleep Insights', learn:'Sleep Better',
    journal:'Sleep Journal', bedtime:'Bedtime Mode', routine:'Wind Down'
  };
  const paths = {
    bed:'M3 18v-7m18 7v-7M3 15h18M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 11h18M8 11V9h3v2m2 0V9h3v2',
    moon:'M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z',
    calendar:'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5',
    gear:'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8Zm0-5v2m0 14v2M3 12h2m14 0h2M6 6l1.5 1.5m9 9L18 18M6 18l1.5-1.5m9-9L18 6',
    wind:'M3 8h11a2 2 0 1 0-2-2M3 12h16a2 2 0 1 1-2 2M4 16h7a2 2 0 1 1-2 2',
    chart:'M5 20v-5m5 5V11m5 9V7m5 13V3',
    book:'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14',
    back:'m15 5-7 7 7 7',
    sparkle:'m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z'
  };
  const sounds = [
    ['rain','Rain','zone-soft-rain.jpg','Nature'],
    ['beach','Ocean','zone-shore.jpg','Nature'],
    ['forest','Forest','zone-woodland.jpg','Nature'],
    ['fire','Campfire','zone-fire.jpg','Ambient'],
    ['noise','White Noise','sleep-evening.jpg','White Noise'],
    ['stream','Forest Stream','zone-stream.jpg','Nature']
  ];
  const routines = {
    evening:['Evening Routine','zone-wind-down.jpg',600,['Dim the lights and put away anything you can leave until tomorrow.','Set out what you’ll need in the morning.','Sit comfortably and let the room settle into quiet.']],
    relaxation:['Guided Relaxation','zone-shore.jpg',120,['Settle into a comfortable position.','Let your shoulders drop and soften your hands.','Let your breathing find its own pace.']],
    body:['Body Scan','zone-grounding-stone.jpg',180,['Notice the weight of your feet and legs.','Move your attention slowly through your torso and arms.','Soften your jaw and notice your whole body at rest.']],
    meditation:['Sleep Meditation','sleep-evening.jpg',180,['Let your eyes rest.','Notice one breath at a time.','When your attention wanders, gently come back to the next breath.']],
    breathe:['Slow Breathing','zone-breath-resonance.jpg',120,['Breathe in comfortably, then let the breath out slowly.','Keep the breath gentle and even.','Return to your natural rhythm whenever you’re ready.']]
  };
  const learn = [
    ['Tips','Build a bedtime routine','zone-wind-down.jpg','Pick a short sequence you can repeat. Start by dimming the lights, setting out what you need for morning, and doing something quiet.'],
    ['Tips','Make the room ready','sleep-bedroom.jpg','Set up the room so it feels quiet, dark and comfortable before you get into bed.'],
    ['Habits','Keep a familiar rhythm','sleep-evening.jpg','Try choosing a regular wake-up time. Use your sleep goal to work backward to a bedtime you can keep.'],
    ['Habits','Notice what affects your sleep','quiet-reading.jpg','Use the Sleep Journal to record how you felt and anything that stood out that evening. Look for patterns over several nights.'],
    ['Science','Sleep and performance','trainer-gym.jpg','Look at sleep and training over several days. One night is a small part of the picture.'],
    ['Science','Understanding sleep stages','method-sleep.jpg','Wearables estimate sleep stages. Compare trends over time and check which stages your source actually shared.']
  ];
  const factors = ['Stress','Training','Caffeine','Late meal','Screen time','Other'];
  const moods = ['Great','Good','Okay','Poor','Bad'];
  const glyph = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
  const button = (page, label, icon, extra='') => '<button type="button" data-sleep-view="'+page+'" '+extra+'>'+(icon?glyph(icon):'')+'<span>'+label+'</span></button>';
  const photo = file => ' style="--sleep-photo:url(../home-images/'+file+')"';
  const duration = minutes => sleepDuration(minutes).trim();
  const formatClock = value => new Date('2000-01-01T'+value).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
  const validTime = time => typeof time==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  const preferences = () => state.sleepSpace || {};
  const showGhost = () => preferences().ghost !== false;
  const nativeReminders = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.EzpzWorkoutReminder : null;
  const ghost = () => showGhost() ? '<img src="./brand/zone-companion.webp" class="sleep-pod-ghost" alt="">' : '';
  let activeCard = 2;
  let recordView;
  let panel, stack = [], opener, journalDate, soundFilter = 'All', learnFilter = 'Tips', routineId = 'evening';
  let timer = null, tick, audio, noiseContext, noiseSource, selectedSound = 0;

  function snapshot() {
    const today = foodDate();
    const date = validPlanDate(sleepSelectedDate) && sleepSelectedDate <= today ? sleepSelectedDate : today;
    const log = effectiveSleepLog();
    const minutes = log[date];
    const week = sleepPageData(today,'week');
    const goal = cleanSleepGoal(state.sleepGoal);
    const prior = sleepPageData(datePlus(date,-1),'week');
    let insight = 'Log a few nights to see how your sleep changes over time.';
    if (minutes !== undefined && prior.recorded >= 2) {
      const delta = minutes - Math.round(prior.value);
      insight = delta ? 'You slept '+Math.abs(delta)+' min '+(delta>0?'longer':'less')+' than your previous 7-day average.' : 'You matched your previous 7-day average.';
    } else if (minutes !== undefined) {
      insight = minutes >= goal ? 'You reached your sleep goal.' : 'Your last recorded night was '+(goal-minutes)+' min below your goal.';
    }
    return {date,minutes,week,goal,insight,record:selectedWellnessRecord('sleep',date)};
  }

  function bedtimeFor(goal, wake = preferences().wake) {
    if (!validTime(wake)) return '';
    const [hour, minute] = wake.split(':').map(Number);
    const time = (hour*60+minute-goal+1440)%1440;
    return [Math.floor(time/60),time%60].map(n=>String(n).padStart(2,'0')).join(':');
  }

  function positionDeck(deck, smooth=false) {
    const card = deck.children[activeCard];
    if (!card) return;
    deck.scrollTo({left:card.offsetLeft - (deck.clientWidth-card.offsetWidth)/2,behavior:smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  }

  function mountDeck(deck) {
    const select = () => {
      const center = deck.scrollLeft + deck.clientWidth/2;
      const children = [...deck.children];
      activeCard = children.reduce((closest,card,index) =>
        Math.abs(center-card.offsetLeft-card.offsetWidth/2) < Math.abs(center-children[closest].offsetLeft-children[closest].offsetWidth/2) ? index : closest,0);
      children.forEach((card,index)=>{
        card.classList.toggle('is-centered',index===activeCard);
        card.classList.toggle('is-before',index<activeCard);
        card.classList.toggle('is-after',index>activeCard);
      });
    };
    positionDeck(deck);
    select();
    deck.addEventListener('scroll', select, {passive:true});
    deck.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      activeCard = Math.max(0,Math.min(cards.length-1,activeCard+(event.key==='ArrowRight'?1:-1)));
      positionDeck(deck,true);
      deck.children[activeCard].focus({preventScroll:true});
    });
  }

  sleepPage = function () {
    const reopen = panel?.isConnected && panel.open && stack.length && ['detail','stages'].includes(stack.at(-1));
    const currentStack = reopen ? stack.slice() : [];
    stopTimer();
    panel?.remove();
    panel = null;
    renderSleepRecords();
    const root = screen.querySelector('.sleep-dashboard');
    if (!root) return;
    recordView = root;
    const {date,minutes,week,goal,insight,record} = snapshot();
    const bedtime = bedtimeFor(goal);
    const source = record ? (nativeTrackerApps[record.source] || wellnessSourceLabel(record.source)) : '';
    root.insertAdjacentHTML('beforebegin','<section class="sleep-pod"><div class="sleep-pod-heading"><h2>'+pillarTitle('sleep','Sleep')+'</h2>'+
      button('detail','Calendar','calendar','aria-label="Sleep calendar" data-sleep-calendar')+button('plan','Settings','gear','aria-label="Sleep settings"')+'</div>'+
      '<div class="sleep-pod-deck" role="group" aria-label="Explore Sleep">'+cards.map(([id,label,file,icon],index)=>
        '<button type="button" class="sleep-pod-cover'+(activeCard===index?' is-centered':'')+'" data-sleep-view="'+id+'"'+photo(file)+'>'+glyph(icon)+'<strong>'+label+'</strong></button>').join('')+'</div>'+
      (showGhost()?'<div class="sleep-pod-companion">'+ghost()+'</div>':'')+
      '<div class="sleep-pod-shortcuts" role="group" aria-label="Sleep shortcuts">'+shortcuts.map(([id,label,icon])=>button(id,label,icon)).join('')+'</div>'+
      '<button type="button" class="sleep-pod-last" data-sleep-view="detail"><span><small>'+(date===foodDate()?'Last night':safe(planDayLabel(date)))+'</small><strong>'+
      (minutes===undefined?'No sleep logged':duration(minutes))+'</strong><small>Goal '+duration(goal)+(source?' · '+safe(source):'')+'</small></span>'+
      restGoalRing(minutes,goal,'#67dbff')+'</button>'+
      '<div class="sleep-pod-grid"><button type="button" data-sleep-view="insights">'+glyph('sparkle')+'<span><strong>Sleep insight</strong><small>'+insight+'</small></span></button>'+
      '<button type="button" data-sleep-view="plan">'+glyph('bed')+'<span><strong>Next bedtime</strong><small>'+(bedtime?formatClock(bedtime):'Set a wake-up time')+'</small></span></button></div>'+
      '<div class="sleep-pod-metrics">'+restMetric('Weekly average',week.value===null?'—':duration(Math.round(week.value)))+restMetric('Nights goal met',week.met+'/7')+
      restMetric('Nights recorded',String(week.recorded))+restMetric('Sleep goal',duration(goal))+'</div>'+
      '<div class="sleep-pod-links">'+button('journal','Sleep Journal','book')+button('bedtime','Bedtime Mode','moon')+'</div></section>');
    const deck = screen.querySelector('.sleep-pod-deck');
    const bedroom = root.querySelector('.rest-photo-heading');
    if (bedroom?.style.backgroundImage) {
      const cover = deck.querySelector('[data-sleep-view="learn"]');
      cover.style.backgroundImage = 'linear-gradient(transparent 22%,#061532e8),'+bedroom.style.backgroundImage;
      cover.style.backgroundPosition = 'center, '+bedroom.style.backgroundPosition;
      cover.style.backgroundSize = 'cover, '+bedroom.style.backgroundSize;
    }
    const editor = root.querySelector('#sleep-editor');
    if (editor) {
      editor.classList.add('sleep-pod-editor');
      root.before(editor);
    }
    root.remove();
    mountDeck(deck);
    if (reopen) open(currentStack[0],null,currentStack);
  };

  function trackerContent(page) {
    const root = recordView;
    const copy = document.createElement('div');
    copy.className = 'rest-dashboard sleep-dashboard sleep-overview sleep-pod-records';
    const selectors = page==='stages' ? ['.sleep-overview-date','#sleep-import-detail','.rest-trend-card','.rest-collapse'] :
      ['.sleep-overview-date','.sleep-summary-hero','.sleep-manual-actions','.sleep-action-message','.sleep-overview-sync'];
    for (const selector of selectors) {
      const node = root.querySelector(selector)?.cloneNode(true);
      if (node) {
        copy.append(node);
      }
    }
    if (page==='detail') {
      copy.querySelector('.rest-photo-heading')?.remove();
      copy.querySelector('.sleep-summary-hero')?.insertAdjacentHTML('afterend',button('stages','Sleep stages & trends','chart'));
    }
    copy.querySelector('.sleep-overview-date')?.insertAdjacentHTML('afterend','<label class="sleep-pod-calendar">Choose a night <input type="date" value="'+snapshot().date+'" max="'+foodDate()+'" data-sleep-date-picker></label>');
    return copy.outerHTML;
  }

  function planContent() {
    const goal = cleanSleepGoal(state.sleepGoal);
    const wake = validTime(preferences().wake) ? preferences().wake : '';
    const reminder = nativeReminders() ?
      '<label>Bedtime reminder <input type="checkbox" name="reminder" '+(preferences().reminder===true?'checked':'')+'></label><small>Remind me 30 minutes before bedtime.</small>' : '';
    return '<form class="sleep-pod-form" data-sleep-form="plan"><p>Set your wake-up time and sleep goal to find your bedtime.</p>'+
      '<label>Sleep goal <span class="sleep-goal-inputs"><input name="hours" aria-label="Goal hours" type="number" min="1" max="24" value="'+Math.floor(goal/60)+'" required> hr <input name="minutes" aria-label="Goal minutes" type="number" min="0" max="59" value="'+goal%60+'" required> min</span></label>'+
      '<label>Wake-up time <input type="time" name="wake" value="'+wake+'" required></label>'+
      '<div class="sleep-pod-row">Recommended bedtime <output>'+ (wake?formatClock(bedtimeFor(goal,wake)):'—')+'</output></div>'+
      reminder+'<label>Sleep companion <input type="checkbox" name="ghost" '+(showGhost()?'checked':'')+'></label>'+
      '<button class="sleep-pod-save" type="submit">Save Plan</button><p role="status"></p></form>';
  }

  function journalContent() {
    const entry = preferences().journal?.[journalDate] || {};
    return '<form class="sleep-pod-form" data-sleep-form="journal"><label>Night <input type="date" value="'+journalDate+'" max="'+foodDate()+'" data-sleep-journal-date></label>'+
      '<fieldset><legend>How was your sleep?</legend><div class="sleep-pod-moods">'+moods.map((m,i)=>
        '<label><input type="radio" name="mood" value="'+m+'" required '+(entry.mood===m?'checked':'')+'><span>'+['😄','🙂','😐','😕','😣'][i]+'<small>'+m+'</small></span></label>').join('')+'</div></fieldset>'+
      '<fieldset><legend>What might have affected your sleep?</legend><div class="sleep-pod-segments">'+factors.map(f=>
        '<label><input type="checkbox" name="factor" value="'+f+'" '+(Array.isArray(entry.factors)&&entry.factors.includes(f)?'checked':'')+'><span>'+f+'</span></label>').join('')+'</div></fieldset>'+
      '<label class="sleep-pod-notes">Notes (optional)<textarea name="notes" rows="4" maxlength="300">'+safe(entry.notes)+'</textarea></label>'+
      '<button class="sleep-pod-save" type="submit">Save Entry</button><p role="status"></p></form>';
  }

  function row(title, subtitle, file, attrs) {
    return '<button type="button" class="sleep-pod-item" '+attrs+'><img src="./home-images/'+file+'" alt=""><span><strong>'+title+'</strong><small>'+subtitle+'</small></span><span aria-hidden="true">›</span></button>';
  }

  function insightsContent() {
    const {insight,week,goal} = snapshot();
    const lastWeek = sleepPageData(datePlus(foodDate(),-7),'week');
    const trend = week.recorded>=2&&lastWeek.recorded>=2 ? Math.round(week.value-lastWeek.value) : null;
    return '<div class="sleep-pod-insight">'+ghost()+'<p>'+insight+'</p></div><section class="sleep-pod-metrics">'+
      restMetric('Weekly average',week.value===null?'—':duration(Math.round(week.value)))+restMetric('Nights recorded',String(week.recorded))+
      restMetric('Nights goal met',week.met+'/7')+restMetric('Sleep goal',duration(goal))+'</section>'+
      (trend===null?'':'<p class="sleep-pod-row">Weekly average vs. previous week <strong>'+(trend>0?'+':'')+trend+' min</strong></p>')+
      button('stages','Explore stages and trends','chart');
  }

  function filters(items, active, key) {
    return '<div class="sleep-pod-segments">'+items.map(item=>'<button type="button" data-sleep-filter="'+key+'" data-value="'+item+'" aria-pressed="'+(active===item)+'">'+item+'</button>').join('')+'</div>';
  }

  function soundsContent() {
    return filters(['All','Nature','White Noise','Ambient'],soundFilter,'sounds')+'<div class="sleep-sound-grid">'+sounds.map(([id,title,file,group],index)=>
      soundFilter==='All'||group===soundFilter?'<button type="button" data-sleep-sound="'+index+'" aria-pressed="'+(selectedSound===index)+'"'+photo(file)+'>'+title+'</button>':'').join('')+'</div>'+
      '<div class="sleep-pod-row"><strong>'+sounds[selectedSound][1]+'</strong><button type="button" data-sleep-action="toggle">Play</button></div>'+
      button('bedtime','Open Bedtime Mode','moon')+'<p class="sleep-player-status" role="status"></p>';
  }

  function sessionContent(page) {
    const isBedtime = page==='bedtime';
    const [,file,seconds,prompts] = isBedtime ? [null,sounds[selectedSound][2],1800,[]] : routines[routineId];
    return '<section class="sleep-pod-session"'+photo(file)+'><p data-sleep-prompt>'+(isBedtime?sounds[selectedSound][1]:prompts[0])+'</p>'+
      '<strong data-sleep-clock>'+clock(seconds)+'</strong><div class="sleep-pod-player">'+
      (isBedtime?'<button type="button" data-sleep-action="previous" aria-label="Previous sound">‹</button>':'')+
      '<button type="button" data-sleep-action="toggle">Start</button>'+
      (isBedtime?'<button type="button" data-sleep-action="next" aria-label="Next sound">›</button>':'')+
      '</div><button type="button" data-sleep-action="end">End</button><p class="sleep-player-status" role="status"></p></section>';
  }

  function content(page) {
    switch (page) {
      case 'detail': case 'stages': return trackerContent(page);
      case 'plan': return planContent();
      case 'journal': return journalContent();
      case 'insights': return insightsContent();
      case 'sounds': return soundsContent();
      case 'bedtime': case 'routine': return sessionContent(page);
      case 'wind': return '<div class="sleep-pod-banner"'+photo('zone-wind-down.jpg')+'></div>'+
        Object.entries(routines).filter(([id])=>id!=='breathe').map(([id,[title,file,seconds]])=>
          row(title,seconds/60+' min',file,'data-sleep-routine="'+id+'"')).join('');
      case 'tools': return row('Sleep Sounds','Nature, white noise and ambient sound','zone-soft-rain.jpg','data-sleep-view="sounds"')+
        row('Slow Breathing','A two-minute pause','zone-breath-resonance.jpg','data-sleep-routine="breathe"')+
        row('Wind Down','Evening routines and relaxation','zone-wind-down.jpg','data-sleep-view="wind"')+
        row('Bedtime Mode','A quiet 30-minute player','sleep-evening.jpg','data-sleep-view="bedtime"')+
        row('Sleep Journal','Record how you slept','quiet-reading.jpg','data-sleep-view="journal"');
      case 'learn': return filters(['Tips','Habits','Science'],learnFilter,'learn')+
        learn.filter(([group])=>group===learnFilter).map(([,title,file,body])=>'<details class="sleep-pod-article"><summary><img src="./home-images/'+file+'" alt="">'+title+'</summary><p>'+body+'</p></details>').join('');
    }
  }

  function paint() {
    const editor = screen.querySelector('#sleep-editor');
    const page = stack.at(-1);
    const title = page==='routine'?routines[routineId][0]:labels[page];
    panel.dataset.sleepScreen = page;
    panel.innerHTML = '<header><button type="button" data-sleep-action="back" aria-label="Back">'+glyph('back')+'</button><h2 id="sleep-pod-title">'+title+'</h2></header><div class="sleep-pod-panel-body">'+content(page)+'</div>';
    if (editor) panel.append(editor);
    panel.scrollTop = 0;
    updateTimer();
  }

  function open(page, trigger, history=[page]) {
    if (!Object.hasOwn(labels,page)) return;
    stack = history;
    opener = trigger;
    journalDate = foodDate();
    panel = document.createElement('dialog');
    panel.className = 'sleep-pod-panel';
    panel.setAttribute('aria-labelledby','sleep-pod-title');
    screen.append(panel);
    panel.addEventListener('cancel',event=>{event.preventDefault();back()});
    panel.addEventListener('close',()=>{if (!panel?.open) stopTimer()});
    paint();
    panel.showModal();
  }

  function back() {
    stopTimer();
    if (stack.length>1) {
      stack.pop();
      paint();
      panel.querySelector('[data-sleep-action="back"]').focus();
      return;
    }
    const editor = panel.querySelector('#sleep-editor');
    if (editor) screen.append(editor);
    panel.close();
    panel.remove();
    panel = null;
    stack = [];
    const fallback = screen.querySelector('.sleep-pod-last');
    (opener?.isConnected?opener:fallback)?.focus({preventScroll:true});
  }

  function clock(seconds) {
    return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  }

  function stopAudio() {
    if (audio) { audio.pause(); audio = null; }
    if (noiseSource) { noiseSource.stop(); noiseSource = null; }
    if (noiseContext) { noiseContext.close().catch(()=>{}); noiseContext = null; }
  }

  function stopTimer() {
    clearInterval(tick);
    tick = null;
    stopAudio();
    timer = null;
  }

  async function playAudio() {
    const id = sounds[selectedSound][0];
    if (id!=='noise') {
      audio = new Audio('./fitness-app/zone-audio/'+id+'.ogg');
      audio.loop = true;
      audio.volume = 0.35;
      await audio.play();
      return;
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    noiseContext = new Context();
    const buffer = noiseContext.createBuffer(1,noiseContext.sampleRate*2,noiseContext.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = (Math.random()*2-1)*0.11;
    noiseSource = noiseContext.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;
    noiseSource.connect(noiseContext.destination);
    noiseSource.start();
    await noiseContext.resume();
  }

  function updateTimer() {
    const control = panel?.querySelector('[data-sleep-action="toggle"]');
    if (!control) return;
    const page = stack.at(-1);
    const total = page==='routine'?routines[routineId][2]:1800;
    const remaining = timer ? Math.max(0,Math.ceil((timer.active?timer.end-Date.now():timer.left)/1000)) : total;
    const clockDisplay = panel.querySelector('[data-sleep-clock]');
    if (clockDisplay) clockDisplay.textContent = clock(remaining);
    if (page==='routine') {
      const prompts = routines[routineId][3];
      panel.querySelector('[data-sleep-prompt]').textContent = prompts[Math.min(prompts.length-1,Math.floor((total-remaining)*prompts.length/total))];
    }
    if (timer?.active && remaining===0) {
      stopTimer();
      panel.querySelector('.sleep-player-status').textContent = 'Session complete.';
      control.textContent = 'Restart';
      return;
    }
    control.textContent = timer?.active?'Pause':timer?'Resume':page==='sounds'?'Play':'Start';
  }

  async function toggleTimer() {
    const page = stack.at(-1);
    if (timer?.active) {
      timer.left = Math.max(0,timer.end-Date.now());
      timer.active = false;
      clearInterval(tick);
      stopAudio();
      updateTimer();
      return;
    }
    if (!timer) timer = {left:(page==='routine'?routines[routineId][2]:1800)*1000};
    timer.end = Date.now()+timer.left;
    timer.active = true;
    const running = timer;
    panel.querySelector('.sleep-player-status').textContent = '';
    tick = setInterval(updateTimer,240);
    updateTimer();
    if (page!=='routine') {
      try { await playAudio(); }
      catch {
        if (timer!==running || !running.active) return;
        stopTimer();
        updateTimer();
        panel.querySelector('.sleep-player-status').textContent = 'Sound could not start. Tap Play to try again.';
      }
    }
  }

  document.addEventListener('click',event=>{
    const target = event.target.closest('button');
    if (!target) return;
    const page = target.dataset.sleepView;
    if (page) {
      if (panel?.open) { stopTimer(); stack.push(page); paint(); }
      else open(page,target);
      if (target.hasAttribute('data-sleep-calendar')) panel.querySelector('[data-sleep-date-picker]')?.focus();
      return;
    }
    if (!panel?.open || !panel.contains(target)) return;
    if (target.hasAttribute('data-sleep-routine')) {
      stopTimer();
      routineId = target.dataset.sleepRoutine;
      stack.push('routine');
      paint();
    }
    if (target.hasAttribute('data-sleep-filter')) {
      if (target.dataset.sleepFilter==='learn') learnFilter = target.dataset.value;
      else soundFilter = target.dataset.value;
      paint();
      [...panel.querySelectorAll('[data-sleep-filter]')].find(item=>item.dataset.value===target.dataset.value)?.focus();
    }
    if (target.hasAttribute('data-sleep-sound')) {
      stopTimer();
      selectedSound = Number(target.dataset.sleepSound);
      paint();
      toggleTimer();
    }
    const action = target.dataset.sleepAction;
    if (action==='back'||action==='end') back();
    if (action==='toggle') toggleTimer();
    if (action==='previous'||action==='next') {
      const wasPlaying = timer?.active;
      stopTimer();
      selectedSound = (selectedSound+sounds.length+(action==='next'?1:-1))%sounds.length;
      paint();
      if (wasPlaying) toggleTimer();
    }
  });

  document.addEventListener('change',event=>{
    const control = event.target;
    if (control.hasAttribute('data-sleep-date-picker') && validPlanDate(control.value) && control.value<=foodDate()) {
      sleepSelectedDate = control.value;
      sleepActionMessage = '';
      sleepPage();
    }
    if (control.hasAttribute('data-sleep-journal-date') && validPlanDate(control.value) && control.value<=foodDate()) {
      journalDate = control.value;
      paint();
    }
  });

  document.addEventListener('input',event=>{
    const form = event.target.closest('[data-sleep-form="plan"]');
    if (!form) return;
    const goal = Number(form.hours.value)*60+Number(form.minutes.value);
    const bedtime = cleanSleepGoal(goal)===goal?bedtimeFor(goal,form.wake.value):'';
    form.querySelector('output').textContent = bedtime?formatClock(bedtime):'—';
  });

  document.addEventListener('submit',async event=>{
    const form = event.target;
    const kind = form.dataset.sleepForm;
    if (!kind) return;
    event.preventDefault();
    const values = new FormData(form);
    if (kind==='journal') {
      const mood = values.get('mood');
      if (!moods.includes(mood)) return;
      const entry = {mood,factors:values.getAll('factor').filter(f=>factors.includes(f)),notes:String(values.get('notes')).trim().slice(0,300)};
      if (updateCollection('sleepSpace',{...preferences(),journal:{...preferences().journal,[journalDate]:entry}})) form.querySelector('[role="status"]').textContent = 'Entry saved.';
      return;
    }
    const goal = Number(values.get('hours'))*60+Number(values.get('minutes'));
    const wake = values.get('wake');
    if (cleanSleepGoal(goal)!==goal || !validTime(wake)) {
      form.querySelector('[role="status"]').textContent = 'Enter a sleep goal from 1 to 24 hours and a wake-up time.';
      return;
    }
    const oldGoal = state.sleepGoal;
    const previous = preferences();
    const reminder = values.has('reminder');
    const native = nativeReminders();
    const saveButton = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');
    saveButton.disabled = true;
    const alarmMinute = (minutes, wakeTime) => {
      const [hour, minute] = bedtimeFor(minutes,wakeTime).split(':').map(Number);
      return (hour*60+minute+1410)%1440;
    };
    const changeReminder = native && (reminder || previous.reminder===true);
    try {
      if (changeReminder) {
        if (reminder && !(await native.enableBedtime()).enabled) {
          status.textContent = 'Allow bedtime notifications in Android settings to enable the reminder.';
          return;
        }
        if (!form.isConnected) return;
        await native.setBedtime({minute:reminder?alarmMinute(goal,wake):-1});
      }
      if (!form.isConnected && !changeReminder) return;
      state.sleepGoal = goal;
      if (!updateCollection('sleepSpace',{...previous,wake,ghost:values.has('ghost'),reminder:native?reminder:previous.reminder})) {
        state.sleepGoal = oldGoal;
        if (changeReminder) await native.setBedtime({minute:previous.reminder===true&&validTime(previous.wake)?alarmMinute(cleanSleepGoal(oldGoal),previous.wake):-1});
        return;
      }
    } catch {
      status.textContent = 'Could not update the bedtime reminder. Try again.';
      return;
    } finally {
      saveButton.disabled = false;
    }
    while (panel?.open) back();
    sleepPage();
    screen.querySelector('.sleep-pod-heading [data-sleep-view="plan"]')?.focus({preventScroll:true});
  });
})();
