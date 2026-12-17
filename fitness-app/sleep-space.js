(() => {
  const renderSleepRecords = sleepPage;
  const cards = [
    ['wind', 'Wind Down', 'zone-wind-down.jpg', 'moon'],
    ['tools', 'Sleep Tools', 'zone-soft-rain.jpg', 'wind'],
    ['tonight', 'Sleep Better', 'sleep-bedroom.jpg', 'moon'],
    ['insights', 'Your Insights', 'zone-sunlit-coast.jpg', 'chart'],
    ['plan', 'Sleep Plan', 'method-sleep.jpg', 'calendar']
  ];
  const shortcuts = [
    ['tools', 'Tools', 'wind'], ['plan', 'Plan', 'calendar'],
    ['insights', 'Insights', 'chart'], ['learn', 'Learn', 'book']
  ];
  const labels = {
    detail:'My Sleep', stages:'Sleep Stages', plan:'Sleep Planner', wind:'Wind Down',
    tools:'Sleep Tools', sounds:'Sleep Sounds', insights:'Your Sleep Insights', learn:'Learn', tonight:'Sleep Better', guide:'Learn',
    journal:'Sleep Journal', bedtime:'Bedtime Mode', evening:'Evening Routine', routine:'Wind Down'
  };
  const paths = {
    bed:'M3 18v-7m18 7v-7M3 15h18M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 11h18M8 11V9h3v2m2 0V9h3v2',
    moon:'M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z',
    calendar:'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5',
    gear:'M10 3h4l.7 2.7 2 .9 2.5-.9 2 3.4-2 1.9v2l2 1.9-2 3.4-2.5-.9-2 .9L14 21h-4l-.7-2.7-2-.9-2.5.9-2-3.4 2-1.9v-2l-2-1.9 2-3.4 2.5.9 2-.9L10 3Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    wind:'M3 8h11a2 2 0 1 0-2-2M3 12h16a2 2 0 1 1-2 2M4 16h7a2 2 0 1 1-2 2',
    chart:'M5 20v-5m5 5V11m5 9V7m5 13V3',
    book:'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14',
    play:'m9 5 11 7-11 7Z',
    pause:'M9 5v14m6-14v14',
    previous:'M5 5v14m14-14L8 12l11 7Z',
    next:'M19 5v14M5 5l11 7-11 7Z',
    wave:'M3 11v2m3-5v8m3-11v14m3-17v20m3-17v14m3-11v8m3-5v2',
    clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2',
    target:'M20 12a8 8 0 1 1-8-8m4 8a4 4 0 1 1-4-4m0 4 8-8m-3 0v3h3',
    recorded:'M4 6h16v15H4zM4 10h16M8 3v5m8-5v5m-7 8 2 2 4-4',
    check:'m5 12 4 4L19 6',
    back:'m15 5-7 7 7 7',
    sparkle:'m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z'
  };
  const sounds = [
    ['rain','Rain','zone-soft-rain.jpg','Nature'],
    ['beach','Ocean','zone-shore.jpg','Nature'],
    ['forest','Forest','zone-woodland.jpg','Nature'],
    ['fire','Campfire','zone-fire.jpg','Ambient'],
    ['noise','White Noise','sleep-evening.jpg','White Noise'],
    ['stream','Night Ambience','sleep-moon-lake.webp','Ambient']
  ];
  const sources = {
    breathing:['NHS · Breathing exercises for stress','https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/'],
    relaxation:['NIH NCCIH · Relaxation techniques','https://www.nccih.nih.gov/health/relaxation-techniques-what-you-need-to-know'],
    body:['VA Whole Health · Body scan','https://www.va.gov/wholehealthlibrary/passport/chapter-4.asp'],
    mindfulness:['NIH NCCIH · Mindfulness evidence','https://www.nccih.nih.gov/health/meditation-and-mindfulness-effectiveness-and-safety'],
    room:['NIH NHLBI · Healthy sleep habits','https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits'],
    habits:['CDC · About Sleep','https://www.cdc.gov/sleep/about/'],
    athlete:['British Journal of Sports Medicine · Athlete sleep consensus','https://pubmed.ncbi.nlm.nih.gov/33144349/'],
    stages:['NIH NHLBI · Sleep phases and stages','https://www.nhlbi.nih.gov/health/sleep/stages-of-sleep'],
    evidence:['NIH NCCIH · Approaches for sleep disorders','https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches']
  };
  // Cue times leave space for each instruction and for quiet practice at a slow speech rate.
  const routines = {
    relaxation:['Guided Relaxation','zone-shore.jpg',120,[
      [0,'Let the surface beneath you take your weight. Rest your hands wherever they feel comfortable. You can soften your gaze or close your eyes.'],
      [17,'If it feels comfortable, curl your fingers just a little. Hold that gentle tension for a moment.'],
      [28,'Let your fingers uncurl. Feel the difference between holding on and letting your hands rest.'],
      [43,'Lift your shoulders a tiny amount, or simply notice where they are. After a moment, let them drop.'],
      [60,'Let your jaw rest with a little space between your teeth. Give the muscles around your eyes a chance to soften.'],
      [76,'Notice one area that feels a little easier. Stay with it as you take two ordinary breaths.'],
      [93,'Let your whole body settle again. If any area still feels tense, it can be there while you rest.'],
      [104,'The practice is ending. Let your breathing carry on by itself, and stay comfortable for as long as you like.']
    ],'relaxation'],
    body:['Body Scan','zone-grounding-stone.jpg',180,[
      [0,'Find a position you can rest in. Feel the contact between your body and the surface underneath you. Let your breath set its own pace.'],
      [18,'Bring attention to your toes and the soles of your feet. You might notice warmth, pressure, or very little at all.'],
      [37,'Move your attention up through your calves and thighs. Notice the weight of your legs and where they are supported.'],
      [56,'Feel your hips and lower back. If a spot feels uncomfortable, you can shift position or return to the feeling of your feet.'],
      [75,'Notice the small movement of your belly or chest as you breathe. Let the next breath happen on its own.'],
      [94,'Bring attention to your fingertips and palms, then travel slowly up your arms toward your shoulders.'],
      [113,'Notice the back of your neck, your jaw, and the space around your eyes. Let each sensation be just as it is.'],
      [134,'Let your attention widen to include your whole body. Feel the weight of it, and the places where it meets the bed or chair.'],
      [154,'If your thoughts drift, gently return to one point of contact. Stay there for the next few breaths.'],
      [170,'That completes the scan. Feel free to stay still and let your attention rest.']
    ],'body'],
    meditation:['Sleep Meditation','sleep-evening.jpg',180,[
      [0,'Get comfortable and let your eyes rest, open or closed. For the next few minutes, give yourself time to settle.'],
      [19,'Choose one small thing to pay attention to. You might feel the air at your nose, or your body resting against the bed.'],
      [38,'Follow that sensation for a moment. Feel how it changes, and let each new breath arrive in its own time.'],
      [57,'If a thought comes up, you can quietly notice, thinking. When you’re ready, return to the sensation you chose.'],
      [76,'Try that again with the next distraction. Notice it, then bring your attention back as gently as you can.'],
      [95,'If the breath feels hard to follow, use the weight of your body instead. Spend a few moments feeling where it’s supported.'],
      [115,'Let sounds come and go in the background. Each time your attention wanders, return to your point of contact or your breath.'],
      [135,'Give yourself a few quiet moments here. You can let the practice become simpler with each breath.'],
      [156,'Let go of the effort to focus. Feel the bed or chair underneath you and take your time.'],
      [170,'This practice is ending. You can stay right here and rest.']
    ],'mindfulness'],
    breathe:['Slow Breathing','zone-breath-resonance.jpg',120,[
      [0,'Settle comfortably. Let your breathing stay easy. Follow my pace if it feels comfortable, or use your own.']
    ],'breathing']
  };
  const learn = [
    [['Tips','Habits'],'Build a bedtime routine','zone-wind-down.jpg','A simple sequence to end the day.',
      ['Choose a repeatable cue to start winding down, like dimming one lamp or changing into comfortable clothes.',
       'Try putting away screens at least 30 minutes before bed. Use that time for a quiet activity you enjoy.',
       'Start with one or two steps you can repeat. Use Evening Routine to try them tonight.'],['habits'],'wind','Open Wind Down'],
    [['Tips','Habits'],'Make the room ready','sleep-bedroom.jpg','Make your room easier to settle into.',
      ['Try a cool, dark and quiet room. If light slips in, try curtains or an eye mask.',
       'Silence alerts you can safely leave until morning. Set up your alarm before changing your phone settings.',
       'Change one thing at a time and use the Journal to note which setup feels most comfortable.'],['room'],'sounds','Open Sleep Sounds'],
    [['Tips','Science'],'Sleep & performance','trainer-gym.jpg','Look for patterns in training and rest.',
      ['Look at your typical sleep across a week. A training session can feel different for many reasons, including training load and scheduling.',
       'On early training days, work backward from your alarm and protect enough time for sleep.',
       'Notice whether a change helps you feel more alert during training. Sleep needs vary among athletes.'],['athlete'],'insights','View Sleep Insights'],
    [['Tips','Habits'],'Food & sleep','nutrition.jpg','Notice how evening habits feel.',
      ['Try moving your last caffeinated drink earlier in the day. The CDC advises avoiding caffeine in the afternoon or evening.',
       'Allow time between a large meal and bedtime, and avoid alcohol close to bed.',
       'Use your Journal to track one change at a time, such as when you last had caffeine.'],['habits'],'journal','Open Sleep Journal'],
    [['Habits'],'Keep a familiar rhythm','sleep-evening.jpg','Work backward from your wake-up time.',
      ['Aim for a consistent bedtime and wake-up time. Enter the actual times you need for each day in the Planner.',
       'Set the bedtime reminder if a familiar cue helps you make time to wind down.',
       'Review your plan after a week and adjust it to fit work, training, or family commitments.'],['habits'],'plan','Open Sleep Planner'],
    [['Science'],'Understanding sleep stages','method-sleep.jpg','Read the stages your tracker shares.',
      ['A night includes cycles of REM and non-REM sleep. Deep non-REM sleep is generally more common earlier in the night, with more REM later.',
       'Use your wearable’s stage estimates to look at broad patterns over several nights. In a sleep study, stages are classified using signals including brain activity and eye movements.',
       'If a night is missing stage data, look at what your sleep source did share and how you felt the next morning.'],['stages'],'stages','View Sleep Stages'],
    [['Science'],'What guided wind-down can do','zone-shore.jpg','How to interpret the relaxation and mindfulness evidence.',
      ['Try a short relaxation or mindfulness practice as a way to wind down and notice how it feels.',
       'Research on longer or repeated programs does not establish the same effects for a short app session.',
       'If difficulty falling or staying asleep keeps affecting your day, discuss it with a health professional. Cognitive behavioral therapy for insomnia is an evidence-based treatment.'],['relaxation','mindfulness','evidence'],'wind','Open Wind Down']
  ];
  let selectedGuide = 0;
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
  let activeCard = 1;
  let recordView;
  let evening = null, windCard = 0;
  let voiceEnabled = true, lastVoiceCue, breathMode = 'voice', lastBreathSound;
  const breathAudio = window.ezpzBreathAudio;
  const breathPlayer = breathAudio.createSound();
  const sleepVoice = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.EzpzWorkoutAudio : null;

  function silenceGuidance() {
    if (lastVoiceCue === undefined) return;
    lastVoiceCue = undefined;
    breathAudio.stopVoice();
  }

  function guideWithVoice(cue, message) {
    if (document.hidden || lastVoiceCue === cue) return;
    lastVoiceCue = cue;
    const status = panel?.querySelector('[data-sleep-voice-status]');
    const report = available => {
      if (status?.isConnected && lastVoiceCue === cue) {
        status.textContent = available ? '' : 'Voice guidance is unavailable. Follow the on-screen cues or choose breath sounds when available.';
      }
    };
    breathAudio.speak(message).then(report).catch(()=>report(false));
  }

  function stopBreathSounds() {
    lastBreathSound = undefined;
    breathPlayer.stop();
  }

  async function enableBreathSounds() {
    try {
      await breathPlayer.enable();
      if (breathMode==='breath' && timer?.active && routineId==='breathe') {lastBreathSound=undefined;updateTimer()}
    } catch {
      const status = panel?.querySelector('[data-sleep-voice-status]');
      if (status && breathMode==='breath') status.textContent = 'Could not play breathing sounds.';
    }
  }

  function voiceSwitch() {
    return '<label class="sleep-plan-switch sleep-evening-rain">'+glyph('wave')+
      '<span>Voice guidance</span><input type="checkbox" role="switch" data-sleep-voice '+(voiceEnabled?'checked':'')+'></label><small data-sleep-voice-status role="status"></small>';
  }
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

  const wakeDays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  function wakeSchedule(plan = preferences()) {
    return wakeDays.map((_,i)=>{
      const time = Array.isArray(plan.wakeByDay)?plan.wakeByDay[i]:plan.wake;
      return validTime(time)?time:'';
    });
  }

  const tomorrowIndex = () => (new Date().getDay()+1)%7;
  const nextWake = () => wakeSchedule()[tomorrowIndex()];
  const draftWakeSchedule = form => wakeSchedule({wakeByDay:JSON.parse(form.wakeByDay.value)});

  function reminderTimes(goal, schedule) {
    return [...new Set(schedule.flatMap((wake,day)=>{
      if (!wake) return [];
      const [hour,minute] = wake.split(':').map(Number);
      return [(day*1440+hour*60+minute-goal-30+10080)%10080];
    }))];
  }

  function bedtimeFor(goal, wake = nextWake()) {
    if (!validTime(wake)) return '';
    const [hour, minute] = wake.split(':').map(Number);
    const time = (hour*60+minute-goal+1440)%1440;
    return [Math.floor(time/60),time%60].map(n=>String(n).padStart(2,'0')).join(':');
  }

  function scheduledBedtime(now){
    const schedule=wakeSchedule(),goal=cleanSleepGoal(state.sleepGoal),candidates=[];
    for(const offset of [0,1,2]){
      const wake=new Date(now);
      wake.setDate(wake.getDate()+offset);
      const time=schedule[wake.getDay()];
      if(!time)continue;
      const [hour,minute]=time.split(':').map(Number);
      wake.setHours(hour,minute-goal,0,0);
      if(wake-now>=-15*60000)candidates.push(wake);
    }
    const date=candidates.sort((a,b)=>a-b)[0];
    return date?{date,label:date.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}:null;
  }
  window.EzpzSleepCompanion={
    bedtime:scheduledBedtime,
    open(page){tab='sleep';render();open(page,screen.querySelector('.sleep-pod-message'))}
  };

  let toolCard = 0;

  function mountDeck(deck, index, setIndex) {
    const children = [...deck.children];
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const centerOn = (index, smooth=false) => {
      const card = children[index];
      deck.scrollTo({left:card.offsetLeft-(deck.clientWidth-card.offsetWidth)/2,
        behavior:smooth&&!reducedMotion.matches?'smooth':'instant'});
    };
    const select = () => {
      const center = deck.scrollLeft + deck.clientWidth/2;
      const distance = card => Math.abs(center-card.offsetLeft-card.offsetWidth/2);
      index = children.reduce((closest,card,i)=>distance(card)<distance(children[closest])?i:closest,0);
      setIndex(index);
      children.forEach((card,i)=>{
        card.classList.toggle('is-centered',i===index);
        card.classList.toggle('is-before',i<index);
        card.classList.toggle('is-after',i>index);
      });
    };
    centerOn(index);
    select();
    deck.addEventListener('scroll',select,{passive:true});
    deck.addEventListener('focusin',event=>{
      const focused = children.indexOf(event.target);
      if (focused>=0 && focused!==index) centerOn(focused);
    });
    deck.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const next = Math.max(0,Math.min(children.length-1,index+(event.key==='ArrowRight'?1:-1)));
      centerOn(next,true);
      children[next].focus({preventScroll:true});
    });
  }

  function sleepHomeSummary({date,minutes,week,goal,insight,record}) {
    const wake = nextWake();
    const bedtime = bedtimeFor(goal,wake);
    const source = record ? (nativeTrackerApps[record.source] || wellnessSourceLabel(record.source)) : '';
    const companion = showGhost();
    const live = companion&&date===foodDate()?EzpzCoach.today():null;
    const suggestPlan=live?.sleep&&!live.short&&!wake;
    const time=live&&!EzpzCoach.offered('home.bedtime')&&EzpzCoach.windDown(new Date());
    if(time)EzpzCoach.offer('home.bedtime');
    const message=time?EzpzCoach.say('home.bedtime',{time}):live?EzpzCoach.sleepTip(live,Boolean(wake)):insight;
    const messageAction=time?'bedtime':suggestPlan?'plan':live?.short&&live.trained?'bedtime':'insights';
    const tiles = [
      ['bed','Weekly avg',week.value===null?'—':duration(Math.round(week.value))],
      ['target','Goal met',week.met+'/7'],
      ['recorded','Recorded',String(week.recorded)],
      ['moon','Sleep goal',duration(goal)]
    ];
    return '<div class="sleep-pod-shortcuts '+(companion?'':'without-companion')+'" role="group" aria-label="Sleep shortcuts">'+
      shortcuts.map(([id,label,icon],i)=>(i===2&&companion?
        '<button type="button" class="sleep-pod-companion" data-ghost-next data-sleep-next aria-label="Another thought"><img class="sleep-pod-ghost" src="./brand/sleep-nightcap.webp" alt="">'+EzpzCoach.nextMarkup()+'</button>':'')+
        button(id,label,icon)).join('')+'</div>'+
      '<button type="button" class="sleep-pod-message'+(companion?' has-companion':'')+'" data-sleep-view="'+messageAction+'">'+glyph('sparkle')+'<span aria-live="polite">'+safe(message)+'</span></button>'+
      '<button type="button" class="sleep-home-bedtime-mode" data-sleep-view="bedtime">'+glyph('moon')+
      '<strong>Bedtime Mode</strong><small>30 min</small><span aria-hidden="true">›</span></button>'+
      '<div class="sleep-pod-summary"><button type="button" class="sleep-pod-last" data-sleep-view="detail"><span><small>'+
      (date===foodDate()?'Last night':safe(planDayLabel(date)))+'</small><strong>'+
      (minutes===undefined?'No sleep logged':duration(minutes))+'</strong><small>Goal '+duration(goal)+(source?' · '+safe(source):'')+'</small></span>'+
      restGoalRing(minutes,goal,'#67dbff')+'</button>'+
      '<button type="button" class="sleep-pod-bedtime" data-sleep-view="plan"><small>'+glyph('bed')+'Next bedtime</small>'+
      '<strong>'+(bedtime?formatClock(bedtime):'Set bedtime')+'</strong><small>'+(bedtime?'Wake '+formatClock(wake):'Choose a wake-up time')+'</small></button></div>'+
      '<div class="sleep-pod-metrics sleep-home-metrics">'+tiles.map(([icon,label,value])=>
        '<div>'+glyph(icon)+'<strong>'+value+'</strong><small>'+label+'</small></div>').join('')+'</div>';
  }

  sleepPage = function () {
    const reopen = panel?.isConnected && panel.open && stack.length && ['detail','stages'].includes(stack.at(-1));
    const currentStack = reopen ? stack.slice() : [];
    stopTimer();
    closeEvening();
    panel?.remove();
    panel = null;
    renderSleepRecords();
    const root = screen.querySelector('.sleep-dashboard');
    if (!root) return;
    recordView = root;
    root.insertAdjacentHTML('beforebegin','<section class="sleep-pod"><div class="sleep-pod-heading"><h2>'+pillarTitle('sleep','Sleep')+'</h2>'+
      button('detail','Calendar','calendar','aria-label="Sleep calendar" data-sleep-calendar')+button('plan','Settings','gear','aria-label="Sleep settings"')+'</div>'+
      '<div class="sleep-pod-deck" role="group" aria-label="Explore Sleep">'+cards.map(([id,label,file,icon],index)=>
        '<button type="button" class="sleep-pod-cover'+(activeCard===index?' is-centered':'')+'" data-sleep-view="'+id+'"'+photo(file)+'>'+glyph(icon)+'<strong>'+label+'</strong></button>').join('')+'</div>'+
      sleepHomeSummary(snapshot())+
      '<div class="sleep-pod-footer-wave" aria-hidden="true"></div></section>');
    const deck = screen.querySelector('.sleep-pod-deck');
    const bedroom = root.querySelector('.rest-photo-heading');
    if (bedroom?.style.backgroundImage) {
      const cover = deck.querySelector('[data-sleep-view="tonight"]');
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
    mountDeck(deck,activeCard,index=>{activeCard=index});
    if (reopen) open(currentStack[0],null,currentStack);
  };

  function dateBar(date, journal=false) {
    const attr = journal?'data-journal-shift':'data-sleep-day';
    const field = journal?'data-sleep-journal-date':'data-sleep-date-picker';
    const name = journal?'Journal night':'Choose a night';
    return '<div class="sleep-date-pill"><button type="button" '+attr+'="-1" aria-label="Previous night">‹</button>'+
      '<label><span aria-hidden="true">'+safe(planDayLabel(date))+'</span><input type="date" '+field+' aria-label="'+name+'" value="'+date+'" max="'+foodDate()+'"></label>'+
      '<button type="button" '+attr+'="1" aria-label="Next night" '+(date>=foodDate()?'disabled':'')+'>›</button></div>';
  }

  let detailPeriod = 'today';
  const journalDrafts = new Map();

  function mySleepContent() {
    const {date,minutes,goal,record,insight} = snapshot();
    const totals = detailPeriod==='today'?null:sleepPageData(date,detailPeriod);
    const average = totals?.value==null?undefined:Math.round(totals.value);
    const amount = totals?average:minutes;
    const detailRow = (icon,label,value) => '<div>'+glyph(icon)+'<span>'+label+'</span><strong>'+value+'</strong></div>';
    const percent = amount===undefined?'—':Math.round(amount/goal*100)+'%';
    const time = amount===undefined?'—':duration(amount);
    const inBed = record?.inBedMinutes===undefined?'—':duration(record.inBedMinutes);
    const source = record ? (nativeTrackerApps[record.source] || wellnessSourceLabel(record.source)) : '';
    const picture = recordView.querySelector('.rest-photo-heading')?.style;
    const original = recordView.querySelector('.sleep-summary-hero');
    return '<div class="sleep-my-record">'+filters(['Today','Week','Month'],detailPeriod[0].toUpperCase()+detailPeriod.slice(1),'detail')+
      '<section class="sleep-my-hero"'+(picture?.backgroundImage?' style="'+safe(picture.cssText)+'"':'')+'>'+
      (original?.querySelector('[data-progress-background]')?.outerHTML||'')+restGoalRing(amount,goal,'#78e3ff')+'</section>'+
      '<div class="sleep-my-facts">'+detailRow('clock',totals?'Average asleep':'Time asleep',time)+
      (totals?detailRow('calendar','Recorded nights',String(totals.recorded)):inBed==='—'?'':detailRow('bed','In bed',inBed))+
      detailRow('moon','Sleep goal',percent+' · '+duration(goal))+
      '<button type="button" data-sleep-view="stages" aria-label="Sleep stages &amp; trends">'+glyph('chart')+'<span>Sleep stages</span><strong>View ›</strong></button></div>'+
      '<div class="sleep-my-insight">'+glyph('sparkle')+'<p>'+(totals?
        (totals.recorded?totals.met+' of '+totals.recorded+' recorded nights reached your goal.':'No nights recorded in this period.'):insight)+'</p></div>'+
      dateBar(date)+(source?'<small class="sleep-my-source">'+safe(record.source==='manual'?'Manual entry':'Synced from '+source)+'</small>':'')+
      ['.sleep-tracker-restore','.sleep-manual-actions','.sleep-action-message','.sleep-overview-sync'].map(selector=>recordView.querySelector(selector)?.outerHTML||'').join('')+'</div>';
  }

  const sourceLink = key => {
    const [label,url] = sources[key];
    return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+safe(label)+'</a>';
  };

  function trackerContent(page) {
    if (page==='detail') return mySleepContent();
    const copy = document.createElement('div');
    copy.className = 'rest-dashboard sleep-dashboard sleep-overview sleep-pod-records';
    for (const selector of ['.sleep-overview-date','#sleep-import-detail','.rest-trend-card','.rest-collapse']) {
      const node = recordView.querySelector(selector)?.cloneNode(true);
      if (node) copy.append(node);
    }
    copy.querySelector('.sleep-overview-date')?.insertAdjacentHTML('afterend','<label class="sleep-pod-calendar">Choose a night <input type="date" value="'+snapshot().date+'" max="'+foodDate()+'" data-sleep-date-picker></label>');
    return sleepyCompanion('A night has a rhythm of its own. See how yours changes over time.')+copy.outerHTML;
  }

  function planMessage(wake, bedtime) {
    return bedtime ? 'Wake-up at '+formatClock(wake)+'? Let’s put bedtime on the calendar at '+formatClock(bedtime)+'. Future you can send us a high five.' :
      'Pick a wake-up time and I’ll do the bedtime math. You get to keep the pillow.';
  }

  function companion(message, variant) {
    return '<div class="sleep-form-companion sleep-form-companion--'+variant+'" '+(showGhost()?'':'hidden')+'><img src="./brand/zone-companion.webp" class="sleep-pod-ghost" alt="">'+
      '<p data-sleep-companion-line aria-live="polite">'+safe(message)+'</p></div>';
  }

  function planContent() {
    const goal = cleanSleepGoal(state.sleepGoal);
    const wake = nextWake();
    const bedtime = bedtimeFor(goal,wake);
    const reminder = nativeReminders() ? '<label class="sleep-plan-switch">'+glyph('calendar')+
      '<span>Bedtime reminder<small>Notify me 30 minutes before bed</small></span><input type="checkbox" role="switch" name="reminder" '+(preferences().reminder===true?'checked':'')+'></label>' : '';
    return '<form class="sleep-pod-form sleep-plan-form" data-sleep-form="plan"><p class="sleep-screen-intro">Plan a sleep schedule you can stick with.</p>'+
      companion(planMessage(wake,bedtime),'plan')+
      '<input type="hidden" name="wakeByDay" value="'+safe(JSON.stringify(wakeSchedule()))+'"><input type="hidden" name="hours" value="'+Math.floor(goal/60)+'"><input type="hidden" name="minutes" value="'+goal%60+'">'+
      '<button type="button" class="sleep-plan-row" data-plan-picker="goal">'+glyph('bed')+'<span>Sleep goal</span><strong>'+duration(goal)+'</strong><span aria-hidden="true">›</span></button>'+
      '<button type="button" class="sleep-plan-row" data-plan-picker="wake">'+glyph('clock')+'<span>Wake-up time<small data-wake-day-label>'+wakeDays[tomorrowIndex()]+' morning</small></span><strong>'+(wake?formatClock(wake):'Set time')+'</strong><span aria-hidden="true">›</span></button>'+
      '<div class="sleep-pod-row sleep-plan-row sleep-plan-bedtime">'+glyph('moon')+'<span>Recommended bedtime<small data-sleep-goal-summary>For '+duration(goal)+' of sleep</small></span><output>'+(bedtime?formatClock(bedtime):'—')+'</output></div>'+
      reminder+
      '<button class="sleep-pod-save" type="submit">Save Plan</button><p role="status"></p></form>';
  }

  function updatePlanPreview(form) {
    const goal = Number(form.hours.value)*60+Number(form.minutes.value);
    const wake = draftWakeSchedule(form)[tomorrowIndex()];
    const valid = cleanSleepGoal(goal)===goal;
    const bedtime = valid?bedtimeFor(goal,wake):'';
    form.querySelector('output').textContent = bedtime?formatClock(bedtime):'—';
    form.querySelector('[data-sleep-goal-summary]').textContent = valid?'For '+duration(goal)+' of sleep':'Enter a valid sleep goal';
    form.querySelector('[data-plan-picker="goal"] strong').textContent = duration(goal);
    form.querySelector('[data-plan-picker="wake"] strong').textContent = wake?formatClock(wake):'Set time';
    const companion = form.querySelector('.sleep-form-companion');
    companion.querySelector('p').textContent = planMessage(wake,bedtime);
  }

  function openPlanPicker(trigger) {
    const planner = trigger.closest('form');
    const isWake = trigger.dataset.planPicker==='wake';
    const schedule = draftWakeSchedule(planner);
    const displayedTime = schedule[tomorrowIndex()] || schedule.find(Boolean) || '06:00';
    const [hour, minute] = displayedTime.split(':').map(Number);
    const days = isWake?'<fieldset class="sleep-wake-days"><legend>Apply time to</legend>'+wakeDays.map((day,i)=>
      '<label><input type="checkbox" name="weekday" value="'+i+'" aria-label="'+day+'" '+
      (!schedule.some(Boolean)||schedule[i]===displayedTime?'checked':'')+'><span>'+day.slice(0,2)+'</span>'+
      '<small>'+ (schedule[i]?formatClock(schedule[i]):'—')+'</small></label>').join('')+'</fieldset>':'';
    const fields = '<div class="sleep-picker-fields"><label>Hour<input name="hour" type="text" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" required value="'+
      (isWake?(hour%12||12):planner.hours.value)+'"></label><span aria-hidden="true">'+(isWake?':':'h')+
      '</span><label>Minute<input name="minute" type="text" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" required value="'+
      String(isWake?minute:planner.minutes.value).padStart(2,'0')+'"></label></div>';
    const choices = isWake ? '<div class="sleep-picker-options">'+['AM','PM'].map((label,i)=>
      '<label><input type="radio" name="period" value="'+i+'" '+(i===Number(hour>=12)?'checked':'')+'><span>'+label+'</span></label>').join('')+'</div>' :
      '<div class="sleep-picker-options">'+[420,450,480,510].map(value=>'<button type="button" data-goal-minutes="'+value+'">'+duration(value)+'</button>').join('')+'</div>';
    const sheet = document.createElement('dialog');
    sheet.className = 'sleep-picker-sheet';
    sheet.setAttribute('aria-labelledby','sleep-picker-title');
    sheet.innerHTML = '<form><h3 id="sleep-picker-title">'+(isWake?'Wake-up time':'Sleep goal')+'</h3>'+days+fields+choices+
      '<p role="alert"></p><div class="sleep-picker-actions"><button type="button" data-picker-cancel autofocus>Cancel</button><button type="submit">Done</button></div></form>';
    const form = sheet.querySelector('form');
    sheet.addEventListener('close',()=>{sheet.remove();trigger.focus()},{once:true});
    sheet.querySelector('[data-picker-cancel]').addEventListener('click',()=>sheet.close());
    sheet.addEventListener('click',event=>{
      const preset = event.target.closest('[data-goal-minutes]');
      if (!preset) return;
      const value = Number(preset.dataset.goalMinutes);
      form.hour.value = Math.floor(value/60);
      form.minute.value = String(value%60).padStart(2,'0');
      form.querySelector('[role="alert"]').textContent = '';
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const h = Number(form.hour.value);
      const m = Number(form.minute.value);
      if (h<1||h>(isWake?12:24)||m>59||(!isWake&&h===24&&m!==0)) {
        form.querySelector('[role="alert"]').textContent = isWake?'Enter an hour from 1–12 and minutes from 00–59.':'Enter a goal from 1 to 24 hours.';
        return;
      }
      if (isWake) {
        const selected = new FormData(form).getAll('weekday').map(Number);
        if (!selected.length) {
          form.querySelector('[role="alert"]').textContent = 'Choose at least one day.';
          return;
        }
        const time = String(h%12+12*Number(form.period.value)).padStart(2,'0')+':'+String(m).padStart(2,'0');
        selected.forEach(day=>{schedule[day]=time});
        planner.wakeByDay.value = JSON.stringify(schedule);
      } else {
        planner.hours.value = h;
        planner.minutes.value = m;
      }
      updatePlanPreview(planner);
      sheet.close();
    });
    panel.append(sheet);
    sheet.showModal();
  }

  const journalReplies = {
    Great:['Look at you, fully charged. What helped? Let’s give it an encore.','Gold star for the pillow crew. Anything you’d repeat tonight?'],
    Good:['Solid night. What’s one thing from yesterday you’d keep?','A good night gets a tiny ghost high five. What worked for you?'],
    Okay:['A so-so night still counts. Anything you’d try a little differently tonight?','Some nights are just… nights. One small adjustment is plenty.'],
    Poor:['That sounds rough. Go easy on yourself today. What would make tonight a little easier?','Low battery days happen. Pick one gentle thing you can do for yourself today.'],
    Bad:['Oof. I’m here with you. You can keep this check-in short and take today one step at a time.','That was a hard night. We can start small today. A few words here are plenty.']
  };
  function journalMessage(mood) {
    const replies = journalReplies[mood];
    return replies ? replies[Number(journalDate.slice(-2))%replies.length] : 'Good morning. How did last night feel?';
  }

  const morningRatings = [['rested','How rested do you feel?'],['energy','Morning energy']];
  const hasRating = value => Number.isInteger(value) && value>=0 && value<=10;

  function journalValue(form) {
    const values = new FormData(form);
    const entry = {mood:values.get('mood'),factors:values.getAll('factor').filter(f=>factors.includes(f)),notes:String(values.get('notes')).slice(0,300)};
    for (const [key] of morningRatings) {
      const input = form.elements[key];
      if (input.dataset.rated==='true') entry[key] = Number(input.value);
    }
    return entry;
  }

  function morningContent(entry) {
    return '<fieldset class="sleep-morning"><legend>This morning <small>(optional)</small></legend>'+
      morningRatings.map(([key,label])=>{
        const rated = hasRating(entry[key]);
        const value = rated?entry[key]:5;
        return '<div class="sleep-journal-rating"><label><span>'+label+'</span><output>'+ (rated?value+'/10':'—')+'</output>'+
          '<input type="range" min="0" max="10" name="'+key+'" value="'+value+'" aria-label="'+label+'" data-journal-rating data-rated="'+rated+'"'+
          ' aria-valuetext="'+(rated?value+' out of 10':'Not rated')+'" style="--sleep-rating:'+value*10+'%"></label>'+
          '<button type="button" data-clear-rating="'+key+'" aria-label="Clear '+label.replace('?','')+'" '+(rated?'':'hidden')+'>Clear</button></div>';
      }).join('')+'</fieldset>';
  }

  function setJournalRating(input, rated) {
    const group = input.closest('.sleep-journal-rating');
    input.dataset.rated = String(rated);
    input.style.setProperty('--sleep-rating',Number(input.value)*10+'%');
    input.setAttribute('aria-valuetext',rated?input.value+' out of 10':'Not rated');
    group.querySelector('output').textContent = rated?input.value+'/10':'—';
    group.querySelector('[data-clear-rating]').hidden = !rated;
  }

  function journalContent() {
    const entry = journalDrafts.get(journalDate) || preferences().journal?.[journalDate] || {};
    const notes = String(entry.notes??'').slice(0,300);
    const faces = ['😄','🙂','😐','😣','😞'];
    return '<form class="sleep-pod-form sleep-journal-form" data-sleep-form="journal">'+dateBar(journalDate,true)+
      companion(journalMessage(entry.mood),'journal')+
      '<fieldset><legend>How was your sleep?</legend><div class="sleep-pod-moods">'+moods.map((m,i)=>
        '<label><input type="radio" name="mood" value="'+m+'" required '+(entry.mood===m?'checked':'')+'><span><i aria-hidden="true">'+faces[i]+'</i><small>'+m+'</small></span></label>').join('')+'</div></fieldset>'+
      morningContent(entry)+
      '<fieldset><legend>What stood out?</legend><div class="sleep-pod-segments">'+factors.map(f=>
        '<label><input type="checkbox" name="factor" value="'+f+'" '+(Array.isArray(entry.factors)&&entry.factors.includes(f)?'checked':'')+'><span>'+f+'</span></label>').join('')+'</div></fieldset>'+
      '<label class="sleep-pod-notes">Notes (optional)<textarea name="notes" rows="2" maxlength="300" placeholder="Anything you want to remember?">'+safe(notes)+'</textarea><small data-sleep-note-count>'+notes.length+' / 300</small></label>'+
      '<button class="sleep-pod-save" type="submit">Save Entry</button><p role="status"></p></form>';
  }

  function row(title, subtitle, file, attrs) {
    return '<button type="button" class="sleep-pod-item" '+attrs+'><img src="./home-images/'+file+'" alt=""><span><strong>'+title+'</strong><small>'+subtitle+'</small></span><span aria-hidden="true">›</span></button>';
  }

  function insightsContent() {
    const {date,minutes,insight,week,goal,record} = snapshot();
    const baseline = sleepPageData(datePlus(date,-1),'week');
    const priorWeek = sleepPageData(datePlus(foodDate(),-7),'week');
    const delta = minutes!==undefined&&baseline.recorded>=2 ? minutes-Math.round(baseline.value) : null;
    const trend = week.recorded>=2&&priorWeek.recorded>=2 ? Math.round(week.value-priorWeek.value) : null;
    const signed = value => (value>0?'+':value<0?'−':'')+Math.abs(value)+' min';
    const facts = [
      ['bed',delta===null?(minutes===undefined?'No sleep recorded for this night':duration(minutes)+' asleep'):signed(delta)+' vs. your prior 7-day average'],
      ['check',week.met+' of '+week.recorded+' recorded nights met your '+duration(goal)+' goal'],
      ['moon',record?.remMinutes!==undefined?'REM sleep · '+duration(record.remMinutes):'Stage details depend on what your tracker shares']
    ];
    const max = Math.max(goal,...week.points.map(point=>point.value??0),1);
    const chart = '<div class="sleep-insights-week">'+week.points.map(({date,value})=>{
      const day = new Date(date+'T12:00:00');
      const short = day.toLocaleDateString(undefined,{weekday:'short'});
      const full = day.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});
      return '<div><span class="sleep-insights-duration" aria-hidden="true">'+(value===null?'—':duration(value))+
        '</span><span class="sleep-insights-bar" role="img" aria-label="'+safe(full+': '+(value===null?'No entry':duration(value)))+
        '"><i style="--sleep-bar:'+((value??0)/max*100)+'%"></i></span><small aria-hidden="true">'+safe(short)+'</small></div>';
    }).join('')+'</div>';
    return '<div class="sleep-insights-companion">'+(showGhost()?sleepyCompanion(insight):'<p>'+safe(insight)+'</p>')+'</div>'+
      '<section class="sleep-insights-card"><h3>Key insights</h3><ul>'+facts.map(([icon,text])=>'<li>'+glyph(icon)+'<span>'+text+'</span></li>').join('')+'</ul></section>'+
      '<section class="sleep-insights-card"><h3>Your trends</h3><button type="button" class="sleep-trend-link" data-sleep-view="stages">'+glyph('chart')+
      '<span><strong>Sleep duration</strong><small>'+(trend===null?'Weekly average':'Compared with last week')+'</small></span>'+
      '<strong>'+(trend===null?(week.value===null?'—':duration(Math.round(week.value))):signed(trend))+'</strong><span aria-hidden="true">›</span></button></section>'+
      '<section class="sleep-insights-card"><h3>Last seven nights</h3>'+chart+'</section>';
  }

  function filters(items, active, key) {
    return '<div class="sleep-pod-segments">'+items.map(item=>'<button type="button" data-sleep-filter="'+key+'" data-value="'+item+'" aria-pressed="'+(active===item)+'">'+item+'</button>').join('')+'</div>';
  }

  function transport(label, action, icon) {
    return '<button type="button" data-sleep-action="'+action+'" aria-label="'+label+'">'+glyph(icon)+'</button>';
  }

  function soundsContent() {
    const [,title,file] = sounds[selectedSound];
    return '<p class="sleep-screen-intro">Calming audio to help you relax, focus, or fall asleep.</p>'+
      filters(['All','Nature','White Noise','Ambient'],soundFilter,'sounds')+'<div class="sleep-sound-grid">'+sounds.map(([id,label,cover,group],index)=>
      soundFilter==='All'||group===soundFilter?'<button type="button" data-sleep-sound="'+index+'" aria-pressed="'+(selectedSound===index)+'"'+photo(cover)+'>'+(id==='noise'?glyph('wave'):'')+'<span>'+label+'</span></button>':'').join('')+'</div>'+
      '<section class="sleep-sound-player" aria-label="Sound player"'+photo(file)+'><span class="sleep-sound-thumb"'+photo(file)+'></span><div class="sleep-sound-meta"><div><strong>'+title+
      '</strong><span data-sleep-clock>30:00</span></div><progress max="1800" value="0" aria-label="Time played"></progress></div>'+
      transport('Play','toggle','play')+'</section>'+
      button('bedtime','Open Bedtime Mode','moon')+'<p class="sleep-player-status" role="status"></p>';
  }

  const eveningSteps = [
    ['Settle the room','zone-wind-down.jpg','Dim the lights and put your phone on Do Not Disturb.','Dim the lights and let the day clock out. Small steps count.'],
    ['Set up tomorrow','zone-clear-notebook.jpg','What’s one thing you want to remember tomorrow?','Morning you says thanks.'],
    ['Slow down','sleep-moon-lake.webp','Take a few easy breaths.','You can call it a night.']
  ];

  function sleepyCompanion(message) {
    if (!showGhost()) return '';
    return '<div class="sleep-tonight-ghost"><span class="sleep-nightcap-scene"><img src="./brand/sleep-nightcap.webp" alt=""></span><p>'+safe(message)+'</p></div>';
  }

  function eveningContent() {
    const {step, checks, draft, saved} = evening;
    const [title,image,prompt,line] = eveningSteps[step];
    const progress = '<ol class="sleep-evening-progress" aria-label="Routine steps">'+eveningSteps.map(([label],i)=>
      '<li '+(i===step?'aria-current="step"':'')+'><span aria-hidden="true">'+(i<step?'✓':i+1)+'</span><small>'+label+'</small></li>').join('')+'</ol>';
    const actions = step===0?'<div class="sleep-evening-checklist">'+['Dim the lights','Turn on Do Not Disturb'].map((label,i)=>
      '<label><input type="checkbox" data-evening-check="'+i+'" '+(checks[i]?'checked':'')+'>'+label+'</label>').join('')+'</div>':
      step===1?(saved?'<p class="sleep-evening-saved" role="status">'+glyph('check')+'<span><strong>'+safe(saved)+'</strong><small>Added to tomorrow</small></span></p>':
        '<form data-evening-task><input name="title" aria-label="Tomorrow’s task" placeholder="Pack gym clothes" maxlength="120" value="'+safe(draft)+'" required>'+
        '<p role="alert"></p><button type="submit" class="sleep-evening-primary">Add to tomorrow</button></form>'):
      '<button type="button" class="sleep-evening-breathe" data-sleep-routine="breathe">'+glyph('wind')+'<span>Start Slow Breathing</span></button>';
    const next = step===1?(saved?'Continue to Slow down':'Skip'):step===2?'Finish routine':'Next step';
    const nudge = saved&&step===1?'Saved to tomorrow in your Zone planner. You can leave it there for tonight.':line;
    return progress+'<img class="sleep-evening-photo" src="./home-images/'+image+'" alt="">'+
      '<section class="sleep-evening-card"><h3 tabindex="-1">'+title+'</h3>'+
      (saved&&step===1?'':'<p>'+prompt+'</p>')+actions+sleepyCompanion(nudge)+'</section>'+
      '<button type="button" class="'+(step===1&&!saved?'sleep-evening-secondary':'sleep-evening-primary')+'" data-evening-next>'+next+'</button>'+
      '<div class="sleep-evening-exit">'+(step>0?'<button type="button" data-evening-previous>Previous step</button>':'')+
      '<button type="button" data-evening-end>End routine</button></div>';
  }

  function closeEvening() {
    silenceGuidance();
    evening = null;
  }

  function moveEvening(step) {
    evening.step = step;
    paint();
    panel.querySelector('.sleep-evening-card h3').focus();
  }

  function sessionContent(page) {
    if (page==='bedtime') {
      return '<section class="sleep-bedtime"><p class="sleep-screen-intro">A quiet screen to help you wind down.</p><div class="sleep-bedtime-controls">'+
        '<strong data-sleep-clock>30:00</strong><p>'+sounds[selectedSound][1]+' · Sleep</p><div class="sleep-pod-player">'+
        transport('Previous sound','previous','previous')+transport('Start','toggle','play')+transport('Next sound','next','next')+
        '</div><button type="button" data-sleep-action="end">End</button><p class="sleep-player-status" role="status"></p></div></section>';
    }
    const [,file,seconds,cues,source] = routines[routineId];
    const motion = routineId==='breathe'?'<div class="sleep-breath-scene" aria-hidden="true"><i></i><i></i><i></i></div>':'';
    return '<section class="sleep-pod-session"'+photo(file)+'>'+motion+'<p data-sleep-prompt>' +safe(cues[0][1])+'</p><strong data-sleep-clock>'+clock(seconds)+'</strong>'+
      '<div class="sleep-pod-player"><button type="button" data-sleep-action="toggle">Start</button></div>'+(motion ? breathAudio.choices(breathMode)+'<small data-sleep-voice-status role="status"></small>' : voiceSwitch())+
      '<button type="button" data-sleep-action="end">End</button><p class="sleep-player-status" role="status"></p>'+
      '<details class="sleep-routine-source"><summary>About this practice</summary><p>Short guided practice adapted from '+sourceLink(source)+'.</p></details></section>';
  }

  function toolsContent() {
    const tools = [
      ['sounds','Sleep Sounds','Nature, white noise and ambient sound','zone-soft-rain.jpg','wind'],
      ['breathe','Slow Breathing','A two-minute pause','zone-breath-resonance.jpg','sparkle'],
      ['wind','Wind Down','Evening routines and relaxation','zone-wind-down.jpg','moon'],
      ['bedtime','Bedtime Mode','A quiet 30-minute player','sleep-moon-lake.webp','bed'],
      ['journal','Sleep Journal','Record how you slept','quiet-reading.jpg','book']
    ];
    return '<div class="sleep-pod-deck sleep-tools-deck" role="group" aria-label="Browse Sleep Tools">'+
      tools.map(([id,title,description,file,icon])=>
        '<button type="button" class="sleep-pod-cover"'+photo(file)+(id==='breathe'?' data-sleep-routine="breathe"':' data-sleep-view="'+id+'"')+'>'+
        glyph(icon)+'<strong>'+title+'</strong><small>'+description+'</small></button>').join('')+'</div>'+
      '<div class="sleep-tools-index" role="group" aria-label="Choose a card">'+tools.map(([,title,,,icon],index)=>
        '<button type="button" data-sleep-tool-index="'+index+'" aria-pressed="false">'+glyph(icon)+'<span>'+title+'</span></button>').join('')+'</div>'+
      sleepyCompanion('Pick what feels right tonight. A little wind-down goes a long way.');
  }

  function windContent() {
    const activities = [['evening','Evening Routine','Three steps at your own pace','zone-wind-down.jpg'],
      ...Object.entries(routines).filter(([id])=>id!=='breathe').map(([id,[title,file,seconds]])=>[id,title,seconds/60+' min · Voice guided',file])];
    return '<div class="sleep-pod-deck sleep-tools-deck sleep-wind-deck" role="group" aria-label="Browse Wind Down activities">'+
      activities.map(([id,title,description,file])=>'<button type="button" class="sleep-pod-cover"'+photo(file)+
        ' data-sleep-routine="'+id+'">'+glyph(id==='evening'?'moon':'sparkle')+'<strong>'+title+'</strong><small>'+description+'</small></button>').join('')+'</div>'+
      '<div class="sleep-tools-index sleep-wind-index" role="group" aria-label="Choose an activity">'+activities.map(([,title],index)=>
        '<button type="button" data-sleep-tool-index="'+index+'" aria-pressed="false"><span>'+title+'</span></button>').join('')+'</div>'+
      sleepyCompanion('Pick a way to wind down. I’ve got the pillow covered.');
  }

  function tonightContent() {
    const bedtime = bedtimeFor(cleanSleepGoal(state.sleepGoal));
    return '<section class="sleep-tonight-hero"><div><small>'+glyph('moon')+' Tonight</small><strong>'+
      (bedtime?formatClock(bedtime):'Set your bedtime')+'</strong>'+
      (bedtime?'<small>Planned bedtime · Wake '+formatClock(nextWake())+'</small>':button('plan','Open Planner','calendar'))+'</div></section>'+
      sleepyCompanion('Ready to wind down?')+
      '<button type="button" class="sleep-tonight-start" data-sleep-routine="evening">'+glyph('moon')+'<span>Start Wind Down</span></button>'+
      row('Bedtime Mode','A quiet 30-minute player','sleep-moon-lake.webp','data-sleep-view="bedtime"')+
      row('Sleep Journal','Record how you slept','zone-clear-notebook.jpg','data-sleep-view="journal"');
  }

  function learnContent() {
    return filters(['Tips','Habits','Science'],learnFilter,'learn')+learn.map(([groups,title,file,subtitle],i)=>
      groups.includes(learnFilter)?row(title,subtitle,file,'data-sleep-guide="'+i+'"'):'').join('')+
      sleepyCompanion(({Tips:'Pick one tip to try tonight. Small steps count.',Habits:'Pick something you can repeat. Keep it easy.',Science:'Curious about your sleep data? Start with the stages your tracker shares.'})[learnFilter]);
  }

  function guideContent() {
    const [,,file,,steps,refs,route,label] = learn[selectedGuide];
    return '<article class="sleep-guide"><img src="./home-images/'+file+'" alt=""><h3>What you can try</h3><ul>'+
      steps.map(step=>'<li>'+safe(step)+'</li>').join('')+'</ul>'+button(route,label,'book')+
      '<section class="sleep-guide-sources"><h3>Sources</h3><ul>'+
      refs.map(ref=>'<li>'+sourceLink(ref)+'</li>').join('')+'</ul></section></article>';
  }

  function content(page) {
    switch (page) {
      case 'detail': case 'stages': return trackerContent(page);
      case 'plan': return planContent();
      case 'journal': return journalContent();
      case 'insights': return insightsContent();
      case 'sounds': return soundsContent();
      case 'bedtime': case 'routine': return sessionContent(page);
      case 'evening': return eveningContent();
      case 'wind': return windContent();
      case 'tools': return toolsContent();
      case 'tonight': return tonightContent();
      case 'learn': return learnContent();
      case 'guide': return guideContent();
    }
  }

  function paint() {
    const editor = screen.querySelector('#sleep-editor');
    const page = stack.at(-1);
    const title = page==='routine'?routines[routineId][0]:page==='guide'?learn[selectedGuide][1]:labels[page];
    panel.dataset.sleepScreen = page;
    panel.innerHTML = '<header><button type="button" data-sleep-action="back" aria-label="Back">'+glyph('back')+'</button><h2 id="sleep-pod-title">'+title+'</h2></header><div class="sleep-pod-panel-body">'+content(page)+'</div>';
    if (editor) panel.append(editor);
    panel.scrollTop = 0;
    updateTimer();
    if (panel.open) mountTools();
  }

  function mountTools() {
    const deck = panel.querySelector('.sleep-tools-deck');
    if (!deck) return;
    const indexButtons = [...panel.querySelectorAll('[data-sleep-tool-index]')];
    const isWind = deck.classList.contains('sleep-wind-deck');
    mountDeck(deck,isWind?windCard:toolCard,index=>{
      if (isWind) windCard = index;
      else toolCard = index;
      indexButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    });
    indexButtons.forEach((button,i)=>button.addEventListener('click',()=>{
      const card = deck.children[i];
      deck.scrollTo({left:card.offsetLeft-(deck.clientWidth-card.offsetWidth)/2,
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }));
  }

  document.addEventListener('click',event=>{
    const next=event.target.closest('[data-sleep-next]');
    if(!next)return;
    const bubble=screen.querySelector('.sleep-pod-message');
    if(!bubble)return;
    EzpzCoach.nextTap();
    const choices=[
      ['insights',EzpzCoach.say('sleep.alt'),'View Sleep Insights'],
      ['plan',EzpzCoach.say('sleep.wake'),'Open Sleep Plan'],
      ['bedtime','There’s a quiet 30 minutes here if you’d like to wind down.','Open Bedtime Mode']
    ];
    if(!nextWake())choices[1][1]='Set a wake-up time to see when to wind down.';
    const [page,text,label]=choices[(choices.findIndex(row=>row[0]===bubble.dataset.sleepView)+1)%choices.length];
    bubble.dataset.sleepView=page;
    bubble.querySelector('span').textContent=text;
    bubble.setAttribute('aria-label',text+' '+label);
  });

  function open(page, trigger, history=[page]) {
    if (!Object.hasOwn(labels,page)) return;
    stack = history;
    opener = trigger;
    journalDate = foodDate();
    journalDrafts.clear();
    panel = document.createElement('dialog');
    panel.className = 'sleep-pod-panel';
    panel.setAttribute('aria-labelledby','sleep-pod-title');
    screen.append(panel);
    panel.addEventListener('cancel',event=>{event.preventDefault();back()});
    panel.addEventListener('close',()=>{if (!panel?.open) {stopTimer();closeEvening()}});
    paint();
    panel.showModal();
    mountTools();
  }

  window.openWeekSleep=()=>{
   detailPeriod='today';
   open('detail',screen.querySelector('.sleep-pod-last'));
   panel.dataset.week='true';
  };
  window.openEzpzWindDown = trigger => {
    if (!panel?.open) open('wind',trigger);
  };

  function back(leaveEvening=false) {
    if (stack.at(-1)==='evening') {
      if (!leaveEvening && evening.step>0) {moveEvening(evening.step-1);return;}
      closeEvening();
    }
    if (!(stack.at(-1)==='bedtime' && stack.at(-2)==='sounds')) stopTimer();
    if (stack.length>1) {
      stack.pop();
      paint();
      panel.querySelector('[data-sleep-action="back"]').focus();
      return;
    }
    const editor = panel.querySelector('#sleep-editor');
    if (editor) screen.append(editor);
    const weekly=typeof weekReturn!=="undefined"&&weekReturn?.row==='sleep';
    panel.close();
    panel.remove();
    panel = null;
    stack = [];
    if(weekly){returnToWeek();return}
    const fallback = screen.querySelector('.sleep-pod-last');
    (opener?.isConnected?opener:fallback)?.focus({preventScroll:true});
  }

  function clock(seconds) {
    return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  }

  const routineRecording = breathAudio.createRecording();

  function syncRoutineRecording() {
    routineRecording.stop();
    if (timer?.active && stack.at(-1)==='routine' && breathAudio.tracks[routineId] &&
        (routineId==='breathe' ? breathMode==='voice' : voiceEnabled)) {
      routineRecording.play(routineId,panel.querySelector('.sleep-player-status'));
    }
  }

  let playbackGeneration = 0;
  function stopAudio() {
    playbackGeneration++;
    routineRecording.stop();
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); audio = null; }
    if (noiseSource) { noiseSource.stop(); noiseSource = null; }
    if (noiseContext) { noiseContext.close().catch(()=>{}); noiseContext = null; }
  }

  function keepGuidedScreenOn(active) {
    sleepVoice()?.setSleepScreenOn({active}).catch(()=>{});
  }

  function stopTimer() {
    if (timer?.guided) keepGuidedScreenOn(false);
    stopBreathSounds();
    breathPlayer.close();
    silenceGuidance();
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
    if (clockDisplay) {
      const recorded = page==='routine' && breathAudio.tracks[routineId] && (routineId==='breathe'?breathMode==='voice':voiceEnabled);
      clockDisplay.textContent = clock(recorded && timer?.active ? Math.floor(routineRecording.position) : remaining);
    }
    const progress = panel.querySelector('progress');
    if (progress) progress.value = total-remaining;
    const label = (label,icon) => {
      if (!control.hasAttribute('aria-label')) {
        control.textContent = label;
        return;
      }
      if (control.getAttribute('aria-label')===label) return;
      control.setAttribute('aria-label',label);
      control.innerHTML = glyph(icon);
    };
    if (page==='routine') {
      const cues = routines[routineId][3];
      const elapsed = total-remaining;
      const section = control.closest('.sleep-pod-session');
      const guidedBreathing = routineId==='breathe' && breathMode==='voice';
      const recordedFrame = guidedBreathing && timer?.active
        ? breathAudio.phaseAt(breathAudio.recordedCues.breathe,routineRecording.position,routineRecording.duration)
        : null;
      const breathTime = elapsed-15;
      const pacing = routineId==='breathe' && !guidedBreathing && timer && breathTime>=0 && elapsed<105;
      const phase = pacing ? (breathTime%10<4?'in':'out') : '';
      const cue = pacing ? 'breath-'+(Math.floor(breathTime/10)*2+Number(phase==='out')) : cues.findLastIndex(([at])=>elapsed>=at);
      let message = pacing ? (phase==='in'?'Breathe in gently.':'Breathe out slowly.') : cues[cue][1];
      const closing = routineId==='breathe' && elapsed>=105;
      if (recordedFrame) message = recordedFrame.label==='Follow the recording'?'Follow the recording at your own pace.':recordedFrame.label;
      else if (closing) message = 'Let your breath return to its own rhythm. Stay here and rest for a moment.';
      section.dataset.breathPhase = recordedFrame?.phase || phase;
      section.classList.toggle('is-recorded-breath',Boolean(recordedFrame));
      if(recordedFrame)section.style.setProperty('--recorded-breath-scale',.8+(recordedFrame.scale-.82)*(.26/.18));
      section.classList.toggle('is-playing',Boolean(timer?.active));
      const prompt = panel.querySelector('[data-sleep-prompt]');
      if (prompt.textContent!==message) prompt.textContent = message;
      if (timer?.active && remaining>0) {
        const breathing = routineId==='breathe';
        if (!breathAudio.tracks[routineId] && (breathing ? breathMode==='voice' : voiceEnabled)) guideWithVoice(closing?'breath-close':cue,message);
        if (breathing && breathMode==='breath' && phase && lastBreathSound!==cue) {
          const phaseOffset = Math.max(0,(total*1000-(timer.end-Date.now()))/1000-15)%10;
          lastBreathSound = cue;
          breathPlayer.play(phase==='in'?'Breathe in':'Breathe out',phase==='in'?4:6,Math.max(0,phaseOffset-(phase==='in'?0:4)),105-elapsed);
        }
      }
    }
    if (timer?.active && remaining===0 && !(page==='routine' && breathAudio.tracks[routineId] && (routineId==='breathe'?breathMode==='voice':voiceEnabled))) {
      stopTimer();
      panel.querySelector('.sleep-player-status').textContent = 'Session complete.';
      control.closest('.sleep-pod-session')?.classList.remove('is-playing');
      label('Restart','play');
      return;
    }
    label(timer?.active?(page==='routine'&&breathAudio.tracks[routineId]&&(routineId==='breathe'?breathMode==='voice':voiceEnabled)?'Stop':'Pause'):timer?'Resume':page==='sounds'?'Play':'Start',timer?.active?'pause':'play');
  }

  async function toggleTimer() {
    const page = stack.at(-1);
    if (timer?.active) {
      if (page==='routine' && breathAudio.tracks[routineId] && (routineId==='breathe'?breathMode==='voice':voiceEnabled)) {
        stopTimer();
        updateTimer();
        return;
      }
      timer.left = Math.max(0,timer.end-Date.now());
      timer.active = false;
      if (timer.guided) keepGuidedScreenOn(false);
      silenceGuidance();
      stopBreathSounds();
      clearInterval(tick);
      stopAudio();
      updateTimer();
      return;
    }
    if (!timer) timer = {left:(page==='routine'?routines[routineId][2]:1800)*1000,guided:page==='routine'};
    if (timer.guided) keepGuidedScreenOn(true);
    timer.end = Date.now()+timer.left;
    timer.active = true;
    const running = timer;
    panel.querySelector('.sleep-player-status').textContent = '';
    tick = setInterval(updateTimer,page==='routine'&&routineId==='breathe'?80:240);
    if (page==='routine' && routineId==='breathe' && breathMode==='breath') enableBreathSounds();
    syncRoutineRecording();
    updateTimer();
    if (page!=='routine') {
      const generation = ++playbackGeneration;
      try { await playAudio(); }
      catch {
        if (generation!==playbackGeneration || timer!==running || !running.active) return;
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
      if (panel?.open) {
        if (!(stack.at(-1)==='sounds' && page==='bedtime')) stopTimer();
        stack.push(page);
        paint();
      }
      else open(page,target);
      if (target.hasAttribute('data-sleep-calendar')) panel.querySelector('[data-sleep-date-picker]')?.focus();
      return;
    }
    if (!panel?.open || !panel.contains(target)) return;
    if (target.hasAttribute('data-clear-rating')) {
      const input = target.closest('.sleep-journal-rating').querySelector('input');
      input.value = 5;
      setJournalRating(input,false);
      input.focus();
      return;
    }
    if (stack.at(-1)==='evening') {
      if (target.hasAttribute('data-evening-end')) {back(true);return;}
      if (target.hasAttribute('data-evening-previous')) {moveEvening(evening.step-1);return;}
      if (target.hasAttribute('data-evening-next')) {
        if (evening.step===2) back(true);
        else moveEvening(evening.step+1);
        return;
      }
    }
    if (target.hasAttribute('data-plan-picker')) {openPlanPicker(target);return;}
    if (target.hasAttribute('data-sleep-guide')) {
      selectedGuide = Number(target.dataset.sleepGuide);
      stack.push('guide');
      paint();
      panel.querySelector('[data-sleep-action="back"]').focus();
      return;
    }
    if (target.hasAttribute('data-journal-shift')) {
      const date = datePlus(journalDate,Number(target.dataset.journalShift));
      if (validPlanDate(date) && date<=foodDate()) {
        journalDrafts.set(journalDate,journalValue(target.closest('form')));
        journalDate = date;
        paint();
        (panel.querySelector('[data-journal-shift="'+target.dataset.journalShift+'"]:not(:disabled)') ||
          panel.querySelector('[data-sleep-journal-date]'))?.focus();
      }
      return;
    }
    if (target.hasAttribute('data-sleep-routine')) {
      stopTimer();
      if (target.dataset.sleepRoutine==='evening') {
        closeEvening();
        evening = {step:0,checks:[false,false],draft:'',saved:''};
        stack.push('evening');
      } else {
        routineId = target.dataset.sleepRoutine;
        stack.push('routine');
      }
      paint();
      panel.querySelector(stack.at(-1)==='evening'?'.sleep-evening-card h3':'[data-sleep-action="back"]').focus();
    }
    if (target.hasAttribute('data-sleep-filter')) {
      if (target.dataset.sleepFilter==='detail') {
        detailPeriod = target.dataset.value.toLowerCase();
        if (detailPeriod==='today' && snapshot().date!==foodDate()) {
          sleepSelectedDate = foodDate();
          sleepPage();
          panel?.querySelector('[data-value="Today"]')?.focus();
          return;
        }
      } else if (target.dataset.sleepFilter==='learn') learnFilter = target.dataset.value;
      else {
        soundFilter = target.dataset.value;
        if (!timer && soundFilter!=='All' && sounds[selectedSound][3]!==soundFilter) {
          selectedSound = sounds.findIndex(sound=>sound[3]===soundFilter);
        }
      }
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
    if (action==='end') stopTimer();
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

  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) return;
    if (timer?.guided && timer.active) toggleTimer();
    else silenceGuidance();
  });

  document.addEventListener('change',event=>{
    const control = event.target;
    if (control.name==='breath-audio' && panel?.contains(control)) {
      silenceGuidance();
      stopBreathSounds();
      const wasRecording = breathMode==='voice';
      breathMode = control.value;
      if (timer?.active && wasRecording!==(breathMode==='voice')) {
        timer.left = routines.breathe[2]*1000;
        timer.end = Date.now()+timer.left;
      }
      syncRoutineRecording();
      panel.querySelector('[data-sleep-voice-status]').textContent = '';
      if (breathMode==='breath') enableBreathSounds();
      else updateTimer();
      return;
    }
    if (evening && control.hasAttribute('data-evening-check')) evening.checks[Number(control.dataset.eveningCheck)] = control.checked;
    if (control.hasAttribute('data-sleep-voice')) {
      voiceEnabled = control.checked;
      syncRoutineRecording();
      if (!voiceEnabled) {
        silenceGuidance();
        panel.querySelector('[data-sleep-voice-status]').textContent = '';
      }
      return;
    }
    if (control.hasAttribute('data-sleep-date-picker') && validPlanDate(control.value) && control.value<=foodDate()) {
      sleepSelectedDate = control.value;
      sleepActionMessage = '';
      sleepPage();
    }
    if (control.hasAttribute('data-sleep-journal-date') && validPlanDate(control.value) && control.value<=foodDate()) {
      journalDrafts.set(journalDate,journalValue(control.closest('form')));
      journalDate = control.value;
      paint();
    }
  });

  document.addEventListener('pointerup',event=>{
    if (event.target.matches('[data-journal-rating]')) setJournalRating(event.target,true);
  });

  document.addEventListener('input',event=>{
    if (evening && event.target.closest('[data-evening-task]')) evening.draft = event.target.value;
    const form = event.target.closest('[data-sleep-form]');
    if (!form) return;
    if (form.dataset.sleepForm==='journal') {
      if (event.target.hasAttribute('data-journal-rating')) setJournalRating(event.target,true);
      if (event.target.name==='mood') {
        const line = form.querySelector('[data-sleep-companion-line]');
        if (line) line.textContent = journalMessage(event.target.value);
      }
      if (event.target.name==='notes') form.querySelector('[data-sleep-note-count]').textContent = event.target.value.length+' / 300';
      return;
    }
    updatePlanPreview(form);
  });

  document.addEventListener('submit',async event=>{
    const form = event.target;
    if (form.hasAttribute('data-evening-task') && evening && stack.at(-1)==='evening') {
      event.preventDefault();
      if (evening.saved) return;
      const title = form.elements.title.value.trim();
      const status = form.querySelector('[role="alert"]');
      if (!title) {status.textContent = 'Enter one thing you want to remember.';return;}
      if (!window.ezpzAddZoneTask?.(title,datePlus(foodDate(),1))) {
        status.textContent = 'Couldn’t save the task. You can try again or skip.';
        return;
      }
      evening.saved = title;
      moveEvening(1);
      return;
    }
    const kind = form.dataset.sleepForm;
    if (!kind) return;
    event.preventDefault();
    const values = new FormData(form);
    if (kind==='journal') {
      const entry = journalValue(form);
      if (!moods.includes(entry.mood)) return;
      entry.notes = entry.notes.trim();
      if (updateCollection('sleepSpace',{...preferences(),journal:{...preferences().journal,[journalDate]:entry}})) {
        journalDrafts.delete(journalDate);
        form.querySelector('[role="status"]').textContent = 'Entry saved.';
        const line = form.querySelector('[data-sleep-companion-line]');
        if (line) line.textContent = ['Great','Good'].includes(entry.mood)?
          'Saved. Future you has a little clue about what worked.' :
          'Saved. Checking in was enough. Take today at your own pace.';
      }
      return;
    }
    const goal = Number(values.get('hours'))*60+Number(values.get('minutes'));
    const schedule = draftWakeSchedule(form);
    if (cleanSleepGoal(goal)!==goal || !schedule.some(Boolean)) {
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
    const changeReminder = native && (reminder || previous.reminder===true);
    try {
      if (changeReminder) {
        if (reminder && !(await native.enableBedtime()).enabled) {
          status.textContent = 'Allow bedtime notifications in Android settings to enable the reminder.';
          return;
        }
        if (!form.isConnected) return;
        await native.setBedtime({weekMinutes:reminder?reminderTimes(goal,schedule):[]});
      }
      if (!form.isConnected && !changeReminder) return;
      state.sleepGoal = goal;
      if (!updateCollection('sleepSpace',{...previous,wake:schedule[tomorrowIndex()]||schedule.find(Boolean),wakeByDay:schedule,reminder:native?reminder:previous.reminder})) {
        state.sleepGoal = oldGoal;
        if (changeReminder) await native.setBedtime({weekMinutes:previous.reminder===true?reminderTimes(cleanSleepGoal(oldGoal),wakeSchedule(previous)):[]});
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

// Keep source selection in Sleep's own dialog, even above the nested manual editor.
(()=>{
 function askNight(title,message,action,commit){
  if(document.querySelector('.night-question[open]'))return;
  const sheet=document.createElement('dialog');
  sheet.id='sleep-source-confirm';sheet.className='night-question';sheet.setAttribute('aria-labelledby','night-question-title');
  sheet.innerHTML='<h2 id="night-question-title"></h2><p></p><form method="dialog"><button value="cancel" autofocus>Cancel</button><button value="yes"></button></form>';
  sheet.querySelector('h2').textContent=title;sheet.querySelector('p').textContent=message;
  sheet.querySelector('[value=yes]').textContent=action;
  sheet.addEventListener('close',()=>{sheet.remove();if(sheet.returnValue==='yes')commit()},{once:true});
  document.body.append(sheet);sheet.showModal();
 }
 document.addEventListener('submit',e=>{
  const form=e.target;if(form.id!=='sleep-form')return;
  const f=new FormData(form),date=f.get('date'),record=selectedWellnessRecord('sleep',date);
  if(!record||record.source==='manual')return;
  e.preventDefault();e.stopImmediatePropagation();
  askNight('Use manual sleep?',planDayLabel(date)+' · '+f.get('hours')+'h '+f.get('minutes')+'m. Your '+wellnessSourceLabel(record.source)+' record will stay saved. You can switch back anytime.','Use manual entry',()=>{
   if(!form.isConnected)return;
   if(!saveSleep(date,f.get('hours'),f.get('minutes'),f.get('goalHours'),f.get('goalMinutes'))){
    form.querySelector('#sleep-error').textContent='Could not save. Check your sleep and goal times and try again.';return;
   }
   tab='home';render();window.scrollTo(0,0);
  });
 },true);
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-delete-manual-sleep]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  const date=b.dataset.deleteManualSleep;
  askNight('Delete manual sleep?',planDayLabel(date)+' · Any available tracker record will be shown again.','Delete entry',()=>{
   if(!b.isConnected)return;
   if(deleteManualSleep(date)){
    const selected=selectedWellnessRecord('sleep',date);
    sleepActionMessage='Manual entry deleted.'+(selected?' Showing '+wellnessSourceLabel(selected.source)+'.':'');
    sleepSelectedDate=date;
   }else sleepActionMessage='Could not delete the entry. Your saved records were kept.';
   sleepPage();
  });
 },true);
})();
