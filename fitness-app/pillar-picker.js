(() => {
  'use strict';

  const pillar = {
    title: 'Zone', dashboard: '.zone-dashboard',
    groups: {
      Reflect: [
        ['Find your Zone','Zone in, step back and reflect','zv4.webp','checkin','zone'],
        ['My Journal','Your notes, reflections and insights','zv5.webp','journal','zone']
      ],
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
        ['Plan & Organize', 'See today’s tasks and events', 'zv6.webp', 'plan', 'zone']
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
    const head=document.createElement('div');
    head.className='z-head';
    head.innerHTML='<button type="button" aria-label="Home"><img src="./brand/ezpz-c1-lockup.png" alt=""></button><strong><img src="./brand/pillar-zone-clean.png" alt="">Zone</strong><button type="button" aria-label="More">⚙</button>';
    head.firstElementChild.onclick=()=>document.querySelector('body>header .header-home-logo')?.click();
    head.lastElementChild.onclick=()=>document.querySelector('body>header .header-more')?.click();
    const dots=document.createElement('div');
    dots.className='z-dots';
    dots.setAttribute('aria-hidden','true');
    const track = document.createElement('div');
    track.className = 'pillar-picker-track';
    track.setAttribute('role', 'group');
    let browsingCategories = true;
    const categoryDescriptions = {
      Breathe:'Find your rhythm',
      Sounds:'Listen to a calming soundscape',
      Plan:'Organize your day',
      Reflect:'Make room for your thoughts',
      Cycle:'Visit your garden',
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
    const arrivalButton=button('‹','zone-hub-icon zone-arrival-icon',showCategories);
    const deck=document.createElement('div');
    deck.className='z-panel';
    const ghost=button('','z-friend',()=>window.openZonePod('insights'));
    ghost.setAttribute('aria-label','View Zone insights');
    const bar=document.createElement('div');
    const reminder=document.createElement('p');
    const checkIn=button('','zone-deck-checkin',()=>window.openZonePod('checkin'));
    const update=()=>{
      const label=ZoneJourney.label();
      checkIn.textContent=label==='Find your Zone'?'Start reflection':label;
      deck.classList.toggle('complete',label.includes('Reflected'));
    };
    update();
    new MutationObserver(()=>deck.classList.toggle('complete',checkIn.textContent.includes('Reflected'))).observe(checkIn,{childList:true});
    bar.append(reminder,checkIn);
    if(window.zoneCompanion?.welcome()?.action==='stress'){
      const reset=button('Try a reset','z-reset',()=>{reset.remove();reminder.hidden=false;window.zoneCompanion.open('stress')});
      reminder.hidden=true;bar.prepend(reset);
    }
    const next=button('↻','z-next',()=>{
      EzpzCoach.nextTap();
      const group=browsingCategories?Object.keys(pillar.groups)[currentIndex()]:collection.group;
      const lines=suggestions[group],index=suggestionIndexes.get(group)??0;
      reminder.textContent=lines[index];suggestionIndexes.set(group,(index+1)%lines.length);
      reminder.hidden=false;
    });
    next.setAttribute('aria-label','Another thought');
    const portrait=document.createElement('section');portrait.append(ghost,next);
    deck.append(portrait,bar);
    section.append(head,track,dots,deck,arrivalButton);
    root.querySelector(pillar.dashboard).hidden = true;

    function select(index) {
      const position=browsingCategories?index:Object.keys(pillar.groups).indexOf(collection.group);
      ghost.style.setProperty('--pose',(position%3*50)+'% '+(position>2?100:0)+'%');
      if(browsingCategories)reminder.textContent=['Ready for a quiet moment?','Take a breath with me.','What would you like to hear?','What’s on your mind?','A moment for yourself.','Ready to unwind?'][index];
      dots.replaceChildren(...Array.from(track.children,(_,i)=>{
        const dot=document.createElement('i');dot.classList.toggle('on',i===index);return dot;
      }));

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

    function makeCard(name, detail, filename, onClick, breathMethod) {
      const control = button(name, 'pillar-picker-card', onClick);
      if (breathMethod) control.dataset.zonePodBreath = breathMethod;
      const photo = new URL((browsingCategories?'./fitness-app/':'./home-images/') + filename, document.baseURI);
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
      arrivalButton.hidden=browsingCategories;
      head.firstElementChild.style.visibility=browsingCategories?'visible':'hidden';
      arrivalButton.setAttribute('aria-label',backLabel);
      arrivalButton.title = backLabel;
      track.setAttribute('aria-label',trackLabel+'. Swipe or use the arrow keys to browse.');
    }

    function showCategories() {
      browsingCategories = true;

      showZoneTrack('Zone categories','Zone categories');
      reminder.textContent = 'What would feel good right now?';
      track.replaceChildren(...Object.entries(pillar.groups).map(([group,cards],index)=>
        makeCard(group==='Cycle'?'My Cycle':group,categoryDescriptions[group], 'zone-cover-'+index+'.webp',()=>{
          collection.categoryIndex = index;
          if(cards.length===1){center(index);activate(cards[0]);return}
          showGroup(group);
          track.focus({preventScroll:true});
        })));
      center(currentIndex());
      track.focus({preventScroll:true});
    }

    function showGroup(group) {
      browsingCategories=false;
      showZoneTrack('Back to Zone categories',group+' tools');
      collection.group=group;
      track.replaceChildren(...pillar.groups[group].map(card=>
        makeCard(card[0],card[1],card[2],()=>{
          if (card[4] !== 'breath') activate(card);
        },card[4] === 'breath' ? card[3] : null)));
      center(currentIndex());
    }

    root.prepend(section);
    showCategories();
    requestAnimationFrame(fitZone);
  }

  // Mount again whenever the app redraws the Zone dashboard.
  new MutationObserver(mount).observe(root, {childList: true});
  mount();
})();
