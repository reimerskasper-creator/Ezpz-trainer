(() => {
  'use strict';

  const pillar = {
    title: 'Zone', dashboard: '.zone-dashboard',
    groups: {
      Breathe: [
        ['Box Breathing', 'Inhale, hold, exhale, hold', 'zone-breath-box.jpg', 'box', 'breath'],
        ['4-7-8 Breath', 'A longer exhale', 'zone-pod-long-exhale.jpg', 'fourSevenEight', 'breath'],
        ['Resonance Breathing', 'Breathe in and out slowly', 'zone-breath-resonance.jpg', 'slow', 'breath'],
        ['Cyclic Sighing', 'Two inhales followed by a slow exhale', 'zone-breath-sigh.jpg', 'sigh', 'breath'],
        ['Custom Breath', 'Choose your own rhythm', 'zone-pod-custom.jpg', 'custom', 'breath'],
        ['Guided Relaxation', 'A two-minute guided body scan', 'zone-botanical.jpg', 'winddown', 'zone']
      ],
      Sounds: [
        ['Ocean Waves', 'Rolling surf on the coast', 'zone-sunlit-coast.jpg', 'scene-beach', 'zone'],
        ['Quiet Forest', 'Leaves, wind and distant birds', 'zone-woodland.jpg', 'scene-forest', 'zone'],
        ['Soft Rain', 'Steady rainfall and soft drops', 'zone-soft-rain.jpg', 'scene-rain', 'zone'],
        ['Forest Stream', 'Water running over smooth stones', 'zone-stream.jpg', 'scene-stream', 'zone'],
        ['Soft Fireplace', 'Gentle crackles and glowing embers', 'zone-fire.jpg', 'scene-fire', 'zone']
      ],
      Plan: [
        ['Plan & Organize', 'See today’s tasks and events', 'zone-plan-checklist.jpg', 'plan', 'zone'],
        ['Daily Notes', 'Save what matters today', 'zone-daily-notes.jpg', 'notes', 'zone']
      ],
      Reflect: [
        ['Reflection', 'Make time to write', 'zone-reflection-journal.jpg', '[data-zone-activity="reflect"]', 'click'],
        ['Clear Your Head', 'Write what’s on your mind', 'zone-clear-notebook.jpg', '[data-zone-activity="clear"]', 'click'],
        ['Past reflections', 'Revisit journal entries and Zone moments', 'zone-past-reflections.jpg', 'history', 'zone']
      ],
      Cycle: [
        ['Cycle Planner', 'Log and review your cycle', 'zone-lotus-hero.jpg', 'cycle', 'zone']
      ],
      Recover: [
        ['60-second Reset', 'A guided grounding session', 'zone-grounding-stone.jpg', 'stress', 'zone'],
        ['Wind Down', 'A two-minute guided session', 'zone-wind-down.jpg', 'recover', 'zone']
      ]
    }
  };

  const root = document.getElementById('screen');
  const collection = {group: Object.keys(pillar.groups)[0], cards: {}};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const greetings = [
    "Hey, glad you’re here.",
    "Good to see you again.",
    "Come on in. Take a breath.",
    "You made it. Get comfortable.",
    "Hey, you. How’s today going?",
    "There you are. Welcome in.",
    "Hi again. Take your time.",
    "I’m glad you stopped by.",
    "Come sit for a minute.",
    "How about a quiet moment?",
    "Welcome back. Make yourself at home.",
    "Hey, let’s slow things down.",
    "Hi. Settle in whenever you’re ready.",
    "Good to have you here.",
    "A little quiet sounds nice, right?",
    "Hey, how are you feeling?",
    "Come on in. I’ll keep you company.",
    "I saved you a quiet spot.",
    "Hey. There’s room to breathe here.",
    "Nice to see you. Get cozy.",
    "Welcome in. How’s your day?",
    "Take a seat if you like.",
    "Hi again. I’m hanging out here.",
    "Fancy a little break?",
    "Hey, let’s take it easy.",
    "Good to see you. How’s life?",
    "You’re here. Let the day settle.",
    "Welcome in. Stay a while.",
    "Hey, ready for a pause?",
    "Make yourself comfy. I’m here.",
    "Glad you’re here. Let’s slow down.",
    "Hey, what would feel good today?",
    "Hi there. Pick whatever feels right.",
    "Need a minute? Come on in.",
    "Hey, I’m happy to see you.",
    "Welcome back to your quiet spot.",
    "Come in. Unclench those shoulders.",
    "Hey, let’s make a little room.",
    "Hi again. Got a moment?",
    "You found me. Take your time.",
    "Hey, let’s catch our breath.",
    "Glad you’re here. How’s your energy?",
    "Come in. The day can wait a minute.",
    "Hi. There’s a spot for you here.",
    "Back for a breather? Welcome in.",
    "Hey, make yourself at home.",
    "Good to see you. Take a minute.",
    "Welcome in. Start wherever you like.",
    "Hey, I’m right here with you.",
    "Hi again. Let’s take a moment."
  ];
  const suggestions = {
    "Breathe": [
      "Want a steady rhythm?",
      "Try one comfortable breath.",
      "See how a slow exhale feels.",
      "Pick a pace that feels easy.",
      "A minute of breathing is enough.",
      "Let your shoulders settle first.",
      "Start with a rhythm you know.",
      "Want to set your own pace?",
      "Give yourself a quiet breath."
    ],
    "Sounds": [
      "Want a little background sound?",
      "Let a sound play while you settle.",
      "Try a low volume to start.",
      "Pick a scene you’d like to sit in.",
      "Let the sound fill a quiet moment.",
      "Set a timer if you want it to fade out.",
      "Listen for one small detail.",
      "Try a sound while you rest your eyes.",
      "Give yourself a minute to listen."
    ],
    "Plan": [
      "What’s one thing worth doing today?",
      "Get one task out of your head.",
      "Give tomorrow one easy starting point.",
      "Write down the thing you keep remembering.",
      "Put small tasks together if it helps.",
      "What can wait until tomorrow?",
      "Capture an idea before it slips away.",
      "Pick one thing to finish first."
    ],
    "Reflect": [
      "Start with one honest sentence.",
      "What went a little better today?",
      "Write down something you want to remember.",
      "What’s been on your mind lately?",
      "See what mattered to you last time.",
      "What would you tell a friend about today?",
      "Name one thing you’re glad you did.",
      "Give a thought somewhere to land."
    ],
    "Cycle": [
      "Log how today felt, if you’d like.",
      "A brief note can help you remember later.",
      "Take a look at the days you’ve recorded.",
      "Give yourself a moment to notice how you feel.",
      "Want to add a note to today?",
      "Record a change you’d like to remember.",
      "Pick a day to revisit a note.",
      "A short entry is plenty."
    ],
    "Recover": [
      "Feel what’s supporting you right now.",
      "Try giving your shoulders a little room.",
      "Notice one sound around you.",
      "Settle into a comfortable spot.",
      "A reset can be as short as a minute.",
      "Let your hands rest for a moment.",
      "Get cozy before you start.",
      "Give yourself a little room to wind down."
    ]
  };
  let greetingIndex = Math.floor(Math.random() * greetings.length);
  const suggestionIndexes = new Map();
  
  function button(label, className, handler) {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = label;
    element.addEventListener('click', handler);
    return element;
  }

  function activate([, , , target, action]) {
    if (action === 'zone') {
      window.openZonePod(target);
      return;
    }
    if (action === 'click') root.querySelector(target)?.click();
  }

  function fitZone() {
    const pod = root.querySelector(':scope > [data-pillar="zone"]');
    const nav = document.querySelector('nav.nav');
    if (!pod || !nav) return;
    const pageTop = pod.getBoundingClientRect().top + window.scrollY;
    pod.style.setProperty('--zone-pod-height', Math.max(400, nav.getBoundingClientRect().top - pageTop) + 'px');
  }
  window.addEventListener('resize', fitZone);

  function mount() {
    if (document.body.dataset.view !== 'zone' || !root.querySelector(pillar.dashboard) ||
        root.querySelector(':scope > .pillar-picker')) return;

    const section = document.createElement('section');
    section.className = 'pillar-picker';
    section.dataset.pillar = 'zone';
    section.setAttribute('aria-label', pillar.title + ' collections');
    const categories = document.createElement('div');
    categories.className = 'pillar-picker-categories';
    categories.setAttribute('role', 'group');
    categories.setAttribute('aria-label', 'Collections');
    const track = document.createElement('div');
    track.className = 'pillar-picker-track';
    track.setAttribute('role', 'group');
    let welcome, deck, arrivalButton, reminder, message, companionShortcut, companionAction;
    let browsingCategories = false;
    let toolsFromCategories = false;
    const categoryDescriptions = {
      Breathe:'Find a breathing rhythm that feels right',
      Sounds:'Listen to a calming soundscape',
      Plan:'Organize your day and jot down notes',
      Reflect:'Make room for what’s on your mind',
      Cycle:'Track your cycle, symptoms, and mood',
      Recover:'Reset or wind down at your pace'
    };
    const currentIndex = () => (browsingCategories ? collection.categoryIndex : collection.cards[collection.group]) || 0;
    track.tabIndex = 0;
    track.setAttribute('aria-label', 'Zone cards. Swipe or use the arrow keys to browse.');
    track.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    });
    function makeCompanion(className) {
      const arrival=className==='zone-arrival-companion';
      const control = button('', className, () => arrival?nextArrivalThought():window.openZonePod('insights'));
      control.setAttribute('aria-label', arrival?'Another thought':'Ask the ghost for Zone Insights');
      if(arrival)control.setAttribute('data-ghost-next','');
      const ghost = document.createElement('img');
      ghost.src = './brand/lotus/zone-companion.webp';
      ghost.alt = '';
      control.append(ghost);
      if(arrival)control.insertAdjacentHTML('beforeend',EzpzCoach.nextMarkup());
      return control;
    }

    function makeCheckIn(className) {
      const saved=!!state.zonePod?.checkins?.[foodDate()];
      const checkIn = button(saved?'✓ Checked in  ✎':'Check in', className, () => window.openZonePod('checkin'));
      checkIn.setAttribute('aria-label', saved?'Edit Daily Check-in':'Daily Check-in');
      return checkIn;
    }
    arrivalButton = button('⌂', 'zone-hub-icon zone-arrival-icon', () => {
      if (!browsingCategories && toolsFromCategories) showCategories();
      else {
        showArrival();
        welcome.querySelector('.zone-arrival-primary').focus({preventScroll:true});
      }
    });
    arrivalButton.setAttribute('aria-label', 'Back to Zone welcome');
    arrivalButton.title = 'Zone welcome';
    deck = document.createElement('div');
    deck.className = 'zone-pod-deck';
    const bar = document.createElement('div');
    bar.className = 'zone-deck-bar';
    reminder = document.createElement('p');
    reminder.className = 'zone-deck-message';
    const checkIn = makeCheckIn('zone-deck-checkin');
    const chevron = document.createElement('span');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '›';
    checkIn.append(chevron);
    bar.append(reminder, checkIn);
    deck.append(makeCompanion('zone-pod-companion-action'), bar);
    welcome = document.createElement('section');
    welcome.className = 'zone-arrival';
    const copy = document.createElement('div');
    copy.className = 'zone-arrival-copy';
    const title = document.createElement('h2');
    title.textContent = 'Take a moment';
    const preview = document.createElement('div');
    preview.className = 'zone-arrival-preview';
    preview.setAttribute('aria-hidden', 'true');
    const covers = Object.entries(pillar.groups).map(([group, cards]) => [group, cards[group === 'Recover' ? 1 : 0]]);
    const scenery = document.createElement('div');
    scenery.className = 'zone-arrival-scenery';
    scenery.setAttribute('aria-hidden','true');
    covers.forEach(([, coverCard], index) => {
      const frame = document.createElement('div');
      frame.className = 'zone-arrival-frame';
      frame.style.setProperty('--zone-cover-delay', (index * 3 - 0.45) + 's');
      const backdrop = document.createElement('div');
      backdrop.className = 'zone-arrival-backdrop';
      backdrop.style.setProperty('--zone-cover-delay', (index * 3 - 0.45) + 's');
      backdrop.style.backgroundImage = 'url("' + new URL('./home-images/' + coverCard[2],document.baseURI).href + '")';
      scenery.append(backdrop);
      for (const offset of [-1, 0, 1]) {
        const [group, [name, detail, filename]] = covers[(index + offset + covers.length) % covers.length];
        const card = document.createElement('figure');
        card.className = offset === 0 ? 'zone-arrival-card is-featured' : 'zone-arrival-card';
        const cover = document.createElement('img');
        cover.src = './home-images/' + filename;
        cover.alt = '';
        const caption = document.createElement('figcaption');
        const category = document.createElement('small');
        category.textContent = group;
        const label = document.createElement('strong');
        label.textContent = name;
        const description = document.createElement('span');
        description.textContent = detail;
        caption.append(category, label, description);
        card.append(cover, caption);
        frame.append(card);
      }
      preview.append(frame);
    });
    const pausePreview = button('Ⅱ', 'zone-arrival-pause', () => {
      const paused = preview.classList.toggle('is-paused');
      scenery.classList.toggle('is-paused',paused);
      pausePreview.textContent = paused ? '▶' : 'Ⅱ';
      pausePreview.setAttribute('aria-label', paused ? 'Play Zone previews' : 'Pause Zone previews');
    });
    pausePreview.setAttribute('aria-label', 'Pause Zone previews');
    const greeting = document.createElement('div');
    greeting.className = 'zone-arrival-greeting';
    message = document.createElement('p');
    message.className = 'zone-arrival-bubble zone-speech zone-speech-side';
    message.setAttribute('aria-live','polite');
    const insights = button('View insights', 'zone-arrival-insights', () => window.openZonePod('insights'));
    companionShortcut = button('', 'zone-arrival-insights', () => companionAction==='insights'?window.openZonePod('insights'):window.zoneCompanion?.open(companionAction));
    greeting.append(message, companionShortcut, insights);
    const choices = document.createElement('div');
    choices.className = 'zone-arrival-choices';
    const explore = button('Explore Zone', 'zone-arrival-primary', () => {
      showCategories();
    });
    choices.append(explore, makeCheckIn('zone-arrival-checkin'));
    const description = document.createElement('p');
    description.className = 'zone-arrival-description';
    description.textContent = 'Breathe, unwind, or make a little space for yourself.';
    const companionRow = document.createElement('div');
    companionRow.className = 'zone-arrival-companion-row';
    companionRow.append(makeCompanion('zone-arrival-companion'), greeting);
    copy.append(companionRow, title, description, choices);
    welcome.append(scenery, preview, pausePreview, copy);
    section.append(welcome, track, deck, arrivalButton, categories);
    root.querySelector(pillar.dashboard).hidden = true;

    function select(index) {
      const cards = [...track.children];
      if (!browsingCategories && cards[index]?.dataset.side !== 'center') {
        const group = collection.group;
        const lines = suggestions[group];
        const next = suggestionIndexes.get(group) ?? Math.floor(Math.random() * lines.length);
        reminder.textContent = lines[next];
        suggestionIndexes.set(group, (next + 1) % lines.length);
      }
      if (browsingCategories) collection.categoryIndex = index;
      else collection.cards[collection.group] = index;
      cards.forEach((card, i) => {
        card.classList.toggle('is-centered', i === index);
        card.dataset.side = i < index ? 'left' : i > index ? 'right' : 'center';
      });
    }

    function center(index, smooth = false) {
      const card = track.children[index];
      if (!card) return;
      const offset = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
      track.scrollTo({left: offset, behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant'});
      select(index);
    }

    function step(delta) {
      center(currentIndex() + delta, true);
    }

    track.addEventListener('scroll', () => {
      if (track.hidden || !track.children.length) return;
      const midpoint = track.scrollLeft + track.clientWidth / 2;
      const cards = [...track.children];
      const distance = card => Math.abs(card.offsetLeft + card.offsetWidth / 2 - midpoint);
      const index = cards.reduce((closest, card, i) => distance(card) < distance(cards[closest]) ? i : closest, 0);
      if (index !== currentIndex()) select(index);
    }, {passive: true});

    function announceArrival(observation) {
      companionAction=observation?.action;
      companionShortcut.hidden=!observation;
      companionShortcut.textContent=observation?.label||'';
      message.textContent=observation?.text||greetings[greetingIndex];
    }

    function nextArrivalThought(){
      EzpzCoach.nextTap();
      const options=[
        {action:'recover',label:'Wind down',text:EzpzCoach.say('zone.sound')},
        {action:'checkin',label:'Check in',text:EzpzCoach.say('zone.reflect')},
        {action:'insights',label:'See your week',text:'Want to look back at how the week felt?'}
      ];
      announceArrival(options[(options.findIndex(row=>row.action===companionAction)+1)%options.length]);
    }

    function showArrival() {
      browsingCategories = false;
      toolsFromCategories = false;
      track.hidden = true;
      deck.hidden = true;
      arrivalButton.hidden = true;
      const observation = window.zoneCompanion?.welcome();
      announceArrival(observation);
      greetingIndex = (greetingIndex + 1) % greetings.length;
      welcome.hidden = false;
      categories.hidden = true;
      for (const category of categories.children) category.setAttribute('aria-pressed','false');
    }

    function makeCard(name, detail, filename, onClick, breathMethod) {
      const control = button(name, 'pillar-picker-card', onClick);
      if (breathMethod) control.dataset.zonePodBreath = breathMethod;
      const photo = new URL('./home-images/' + filename, document.baseURI);
      control.style.setProperty('--picker-photo', 'url("' + photo.href + '")');
      const description = document.createElement('span');
      description.textContent = detail;
      control.append(description);
      const icon = document.createElement('i');
      icon.className = 'zone-pod-play';
      icon.setAttribute('aria-hidden', 'true');
      if (browsingCategories) icon.classList.add('zone-pod-category-arrow');
      control.append(icon);
      return control;
    }

    function showZoneTrack(backLabel, trackLabel) {
      track.hidden = false;
      deck.hidden = false;
      arrivalButton.hidden = false;
      welcome.hidden = true;
      categories.hidden = false;
      arrivalButton.textContent = backLabel === 'Back to Zone categories' ? '‹' : '⌂';
      arrivalButton.setAttribute('aria-label',backLabel);
      arrivalButton.title = backLabel;
      track.setAttribute('aria-label',trackLabel+'. Swipe or use the arrow keys to browse.');
    }

    function showCategories() {
      browsingCategories = true;
      toolsFromCategories = false;
      showZoneTrack('Back to Zone welcome','Zone categories');
      reminder.textContent = 'What would feel good right now?';
      for (const category of categories.children) category.setAttribute('aria-pressed','false');
      track.replaceChildren(...Object.entries(pillar.groups).map(([group,cards],index)=>
        makeCard(group,categoryDescriptions[group],cards[group==='Recover'?1:0][2],()=>{
          collection.categoryIndex = index;
          showGroup(group,true);
          track.focus({preventScroll:true});
        })));
      center(currentIndex());
      track.focus({preventScroll:true});
    }

    function showGroup(group, fromCategories = browsingCategories || toolsFromCategories) {
      browsingCategories = false;
      toolsFromCategories = fromCategories;
      showZoneTrack(fromCategories?'Back to Zone categories':'Back to Zone welcome',group+' tools');
      collection.group = group;
      for (const category of categories.children) {
        category.setAttribute('aria-pressed', String(category.dataset.collection === group));
      }
      track.replaceChildren(...pillar.groups[group].map(card=>
        makeCard(card[0],card[1],card[2],()=>{
          if (card[4] !== 'breath') activate(card);
        },card[4] === 'breath' ? card[3] : null)));
      center(currentIndex());
    }

    const symbols = {Breathe:'♧', Sounds:'♫', Plan:'☷', Reflect:'✎', Cycle:'⟳', Recover:'☾'};
    for (const group of Object.keys(pillar.groups)) {
      const category = button(group, 'pillar-picker-category', () => {
        if (browsingCategories || toolsFromCategories) collection.categoryIndex = Object.keys(pillar.groups).indexOf(group);
        showGroup(group);
      });
      category.dataset.collection = group;
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = symbols[group];
      category.prepend(icon);
      categories.append(category);
    }
    root.prepend(section);
    showArrival();
    requestAnimationFrame(fitZone);
  }

  // Mount again whenever the app redraws the Zone dashboard.
  new MutationObserver(mount).observe(root, {childList: true});
  mount();
})();
