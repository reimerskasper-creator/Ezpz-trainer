(() => {
  'use strict';

  // Each card points to the existing workflow that owns its records and navigation.
  const pillars = {
    eat: {
      title: 'Eat', dashboard: '.eat-photo-banner',
      groups: {
        Overview: [
          ['Food diary', 'See your meals and daily targets', 'nutrition.jpg', '[data-home-diary]'],
          ['Recipes', 'Browse meals and ingredients', 'progress-calories.jpg', '#recipe-search'],
          ['Log food', 'Search, scan or enter a food', 'nutrition.jpg', 'custom-food', 'route']
        ],
        Plan: [
          ['Meal plan', 'See meals scheduled for the day', 'planning.jpg', '.eat-planner', 'click'],
          ['Shopping list', 'Review your ingredients', 'nutrition.jpg', 'shopping', 'route']
        ],
        Tools: [
          ['Nutrition targets', 'Review calories and macros', 'progress-calories.jpg', 'nutrition-targets', 'route'],
          ['Find a food', 'Open the food logging tools', 'nutrition.jpg', 'custom-food', 'route']
        ]
      }
    },
    sleep: {
      title: 'Sleep', dashboard: '.sleep-overview',
      groups: {
        Overview: [
          ['Your sleep', 'See recorded time and your goal', 'sleep-bedroom.jpg', '.sleep-overview'],
          ['Sleep history', 'Review weekly sleep patterns', 'sleep-evening.jpg', '[data-sleep-period]']
        ],
        Tools: [
          ['Manual entry', 'Add or edit your sleep', 'sleep-evening.jpg', '[data-open-sleep-editor]', 'click'],
          ['Wind down', 'Open Zone relaxation activities', 'zone-shore.jpg', 'zone', 'route']
        ]
      }
    },
    progress: {
      title: 'Progress', dashboard: '.habit-progress-heading',
      groups: {
        Overview: [
          ['Overall progress', 'Explore your recorded trends', 'progress-overall.jpg', '[data-trend-category="overall"]', 'click'],
          ['Daily steps', 'Review your movement and Step Bank', 'progress-steps.jpg', 'movement', 'route']
        ],
        Training: [
          ['Training trends', 'Review workout consistency', 'progress-training.jpg', '[data-trend-category="training"]', 'click'],
          ['Workout history', 'See your recorded sessions', 'trainer-gym-equipment.jpg', 'workout-history', 'route']
        ],
        Trends: [
          ['Nutrition', 'Explore food intake over time', 'progress-calories.jpg', '[data-trend-category="calories"]', 'click'],
          ['Sleep', 'Explore your sleep trends', 'progress-sleep.jpg', '[data-trend-category="sleep"]', 'click'],
          ['Zone', 'Review your recorded check-ins', 'progress-zone.jpg', '[data-trend-category="zone"]', 'click']
        ]
      }
    },
    zone: {
      title: 'Zone', dashboard: '.zone-dashboard',
      groups: {
        Breathe: [
          ['Box Breathing', 'Inhale, hold, exhale, hold', 'zone-shore.jpg', 'box', 'breath'],
          ['2-1-4 Breath', 'A gentle, steady rhythm', 'zone-pod-gentle.jpg', 'gentle', 'breath'],
          ['4-7-8 Breath', 'A longer exhale', 'zone-pod-long-exhale.jpg', 'fourSevenEight', 'breath'],
          ['Resonance Breathing', 'Breathe in and out slowly', 'zone-woodland.jpg', 'slow', 'breath'],
          ['Cyclic Sighing', 'Two inhales followed by a slow exhale', 'zone-sunlit-coast.jpg', 'sigh', 'breath'],
          ['Custom Breath', 'Choose your own rhythm', 'zone-pod-custom.jpg', 'custom', 'breath'],
          ['Guided Relaxation', 'A quiet wind-down routine', 'zone-botanical.jpg', 'winddown', 'zone']
        ],
        Sounds: [
          ['Ocean Waves', 'Rolling surf on the coast', 'zone-sunlit-coast.jpg', 'scene-beach', 'zone'],
          ['Quiet Forest', 'Leaves, wind and distant birds', 'zone-woodland.jpg', 'scene-forest', 'zone'],
          ['Soft Rain', 'Steady rainfall and soft drops', 'zone-glass-leaves.jpg', 'scene-rain', 'zone']
        ],
        Plan: [
          ['Plan & Organize', 'See today’s tasks and events', 'zone-plan-checklist.jpg', 'plan', 'zone'],
          ['Daily Notes', 'Save what matters today', 'quiet-reading.jpg', 'notes', 'zone']
        ],
        Reflect: [
          ['Reflection', 'Make time to write', 'zone-writing.jpg', '[data-zone-activity="reflect"]', 'click'],
          ['Clear Your Head', 'Write what’s on your mind', 'zone-woodland.jpg', '[data-zone-activity="clear"]', 'click'],
          ['Past reflections', 'Revisit journal entries and Zone moments', 'quiet-reading.jpg', 'history', 'zone']
        ],
        Cycle: [
          ['Cycle Planner', 'Log and review your cycle', 'zone-lotus-hero.jpg', 'cycle', 'zone']
        ],
        Recover: [
          ['60-second Reset', 'A guided grounding session', 'zone-grounding-stone.jpg', 'stress', 'zone'],
          ['Wind Down', 'A two-minute guided session', 'zone-wind-down.jpg', 'recover', 'zone']
        ]
      }
    }
  };

  const root = document.getElementById('screen');
  const positions = new Map();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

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
    if (action === 'route') {
      tab = target;
      render();
      window.scrollTo(0, 0);
      return;
    }
    const control = root.querySelector(target);
    if (!control) return;
    if (action === 'click') {
      control.click();
      return;
    }
    const disclosure = control.closest('details');
    if (disclosure) disclosure.open = true;
    if (control.matches('input, button, a')) control.focus({preventScroll: true});
    control.scrollIntoView({block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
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
    const key = document.body.dataset.view;
    const pillar = pillars[key];
    if (!pillar || !root.querySelector(pillar.dashboard) || root.querySelector(':scope > .pillar-picker')) return;

    const isZone = key === 'zone';
    const collection = positions.get(key) || {group: Object.keys(pillar.groups)[0], cards: isZone ? {Breathe: 1} : {}};
    positions.set(key, collection);
    const section = document.createElement('section');
    section.className = 'pillar-picker';
    section.dataset.pillar = key;
    section.setAttribute('aria-label', pillar.title + ' collections');
    const heading = document.createElement('h2');
    heading.textContent = pillar.title;
    const categories = document.createElement('div');
    categories.className = 'pillar-picker-categories';
    categories.setAttribute('role', 'group');
    categories.setAttribute('aria-label', 'Collections');
    const track = document.createElement('div');
    track.className = 'pillar-picker-track';
    track.setAttribute('role', 'group');
    track.setAttribute('aria-label', 'Cards');
    const controls = document.createElement('div');
    controls.className = 'pillar-picker-controls';
    const previous = button('Previous', 'pillar-picker-step', () => step(-1));
    const next = button('Next', 'pillar-picker-step', () => step(1));
    const position = document.createElement('span');
    position.setAttribute('aria-live', 'polite');
    controls.append(previous, position, next);
    let welcome, deck, arrivalButton;
    if (isZone) {
      track.tabIndex = 0;
      track.setAttribute('aria-label', 'Zone cards. Swipe or use the arrow keys to browse.');
      track.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      });
      function makeCompanion(className) {
        const control = button('', className, () => window.openZonePod('insights'));
        control.setAttribute('aria-label', 'Ask the ghost for Zone Insights');
        const ghost = document.createElement('img');
        ghost.src = './brand/zone-companion.webp';
        ghost.alt = '';
        control.append(ghost);
        return control;
      }

      function makeCheckIn(className) {
        const checkIn = button('Check in', className, () => window.openZonePod('checkin'));
        checkIn.setAttribute('aria-label', 'Daily Check-in');
        return checkIn;
      }
      arrivalButton = button('⌂', 'zone-hub-icon zone-arrival-icon', showArrival);
      arrivalButton.setAttribute('aria-label', 'Back to Zone welcome');
      arrivalButton.title = 'Zone welcome';
      deck = document.createElement('div');
      deck.className = 'zone-pod-deck';
      const encouragement = document.createElement('div');
      encouragement.className = 'zone-deck-encouragement';
      const reminder = document.createElement('p');
      reminder.className = 'zone-speech zone-speech-side';
      reminder.textContent = 'A little time for yourself counts.';
      encouragement.append(reminder, makeCheckIn('zone-deck-checkin'));
      deck.append(makeCompanion('zone-pod-companion-action'), encouragement);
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
      covers.forEach((_, index) => {
        const frame = document.createElement('div');
        frame.className = 'zone-arrival-frame';
        frame.style.setProperty('--zone-cover-delay', (index * 3 - 0.45) + 's');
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
        pausePreview.textContent = paused ? '▶' : 'Ⅱ';
        pausePreview.setAttribute('aria-label', paused ? 'Play Zone previews' : 'Pause Zone previews');
      });
      pausePreview.setAttribute('aria-label', 'Pause Zone previews');
      const greeting = document.createElement('div');
      greeting.className = 'zone-arrival-greeting';
      const message = document.createElement('p');
      message.className = 'zone-arrival-bubble zone-speech zone-speech-up';
      const recent = zonePageData().days.filter(day => state.zonePod?.checkins?.[day]).length;
      message.textContent = recent
        ? 'Hey, good to see you again.'
        : 'Hey, glad you’re here.';
      const insights = button('View insights', 'zone-arrival-insights', () => window.openZonePod('insights'));
      greeting.append(message, insights);
      const choices = document.createElement('div');
      choices.className = 'zone-arrival-choices';
      const explore = button('Explore Zone', 'zone-arrival-primary', () => {
        showGroup(collection.group);
        track.focus({preventScroll:true});
      });
      choices.append(explore, makeCheckIn('zone-arrival-checkin'));
      copy.append(makeCompanion('zone-arrival-companion'), greeting, title, choices);
      welcome.append(preview, pausePreview, copy);
      section.append(welcome, track, deck, arrivalButton, categories);
      root.querySelector(pillar.dashboard).hidden = true;
    } else {
      section.append(heading, categories, track, controls);
    }

    function select(index) {
      const cards = [...track.children];
      collection.cards[collection.group] = index;
      cards.forEach((card, i) => {
        card.classList.toggle('is-centered', i === index);
        if (isZone) card.dataset.side = i < index ? 'left' : i > index ? 'right' : 'center';
      });
      previous.disabled = index === 0;
      next.disabled = index === cards.length - 1;
      position.textContent = (index + 1) + ' / ' + cards.length;
    }

    function center(index, smooth = false) {
      const card = track.children[index];
      if (!card) return;
      const offset = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
      track.scrollTo({left: offset, behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant'});
      select(index);
    }

    function step(delta) {
      center((collection.cards[collection.group] || 0) + delta, true);
    }

    track.addEventListener('scroll', () => {
      const midpoint = track.scrollLeft + track.clientWidth / 2;
      const cards = [...track.children];
      const distance = card => Math.abs(card.offsetLeft + card.offsetWidth / 2 - midpoint);
      const index = cards.reduce((closest, card, i) => distance(card) < distance(cards[closest]) ? i : closest, 0);
      if (index !== collection.cards[collection.group]) select(index);
    }, {passive: true});

    function showArrival() {
      track.hidden = true;
      deck.hidden = true;
      arrivalButton.hidden = true;
      welcome.hidden = false;
      for (const category of categories.children) category.setAttribute('aria-pressed','false');
    }

    function showGroup(group) {
      if (isZone) {
        track.hidden = false;
        deck.hidden = false;
        arrivalButton.hidden = false;
        welcome.hidden = true;
      }
      collection.group = group;
      const index = collection.cards[group] || 0;
      for (const category of categories.children) {
        category.setAttribute('aria-pressed', String(category.dataset.collection === group));
      }
      track.replaceChildren(...pillar.groups[group].map(card => {
        const control = button(card[0], 'pillar-picker-card', () => {
          if (card[4] !== 'breath') activate(card);
        });
        if (card[4] === 'breath') control.dataset.zonePodBreath = card[3];
        const photo = new URL('./home-images/' + card[2], document.baseURI);
        control.style.setProperty('--picker-photo', 'url("' + photo.href + '")');
        const description = document.createElement('span');
        description.textContent = card[1];
        control.append(description);
        if (isZone) {
          const play = document.createElement('i');
          play.className = 'zone-pod-play';
          play.setAttribute('aria-hidden', 'true');

          control.append(play);
        }
        return control;
      }));
      center(index);
    }

    const symbols = {Breathe:'♧', Sounds:'♫', Plan:'☷', Reflect:'✎', Cycle:'⟳', Recover:'☾'};
    for (const group of Object.keys(pillar.groups)) {
      const category = button(group, 'pillar-picker-category', () => showGroup(group));
      category.dataset.collection = group;
      if (isZone) {
        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = symbols[group];
        category.prepend(icon);
      }
      categories.append(category);
    }
    root.prepend(section);
    if (isZone) {
      showArrival();
      requestAnimationFrame(fitZone);
    } else showGroup(collection.group);
  }

  // The app also redraws individual dashboards for date and filter changes.
  new MutationObserver(mount).observe(root, {childList: true});
  mount();
})();
