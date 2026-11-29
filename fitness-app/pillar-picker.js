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
        Breathing: [
          ['Breathe In', 'Slow paced breathing', 'zone-woodland.jpg', 'slow', 'breath'],
          ['2-1-4 Breath', 'A gentle, steady rhythm', 'zone-pod-gentle.jpg', 'gentle', 'breath'],
          ['4-7-8 Breath', 'A longer exhale', 'zone-pod-long-exhale.jpg', 'fourSevenEight', 'breath'],
          ['Custom Breath', 'Choose your own rhythm', 'zone-pod-custom.jpg', 'custom', 'breath']
        ],
        Mindset: [
          ['Zone insights', 'See patterns in your check-ins', 'zone-botanical.jpg', 'insights', 'zone'],
          ['Daily check-in', 'Log mood, energy, stress and focus', 'zone-lotus-hero.jpg', 'checkin', 'zone'],
          ['Clear your head', 'Write what’s on your mind', 'zone-woodland.jpg', '[data-zone-activity="clear"]', 'click']
        ],
        Calm: [
          ['Slow breathing', 'Wind down at your own pace', 'zone-shore.jpg', 'slow', 'breath'],
          ['Cyclic sighing', 'Try a five-minute breathing session', 'zone-sunlit-coast.jpg', 'sigh', 'breath'],
          ['Stress control', 'Find a quick reset', 'zone-glass-leaves.jpg', 'stress', 'zone'],
          ['Recover & Sleep', 'Open your wind-down tools', 'sleep-evening.jpg', 'recover', 'zone'],
          ['Calm Sounds', 'Listen with a full-screen nature scene', 'zone-sunlit-coast.jpg', 'sounds', 'zone']
        ],
        Reflect: [
          ['Reflection', 'Make time to write', 'zone-writing.jpg', '[data-zone-activity="reflect"]', 'click'],
          ['Past reflections', 'Revisit your journal entries', 'quiet-reading.jpg', 'history', 'zone']
        ]
      }
    }
  };

  const zoneShortcutIcons = {
    library: 'M3 8c3 0 3-3 6-3s3 3 6 3 3-3 6-3M3 12h18M3 16c3 0 3 3 6 3s3-3 6-3 3 3 6 3',
    plan: 'M9 5H6a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 14l2.5 2.5L16 11',
    cycle: 'M19 8a8 8 0 0 0-13-2L4 8m0-5v5h5m-4 8a8 8 0 0 0 13 2l2-2m0 5v-5h-5',
    history: 'M3 12a9 9 0 1 1 3 7M3 7v5h5m4-5v6l4 2'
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

  function zoneShortcutIcon(page) {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('zone-shortcut-icon');
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', zoneShortcutIcons[page]);
    svg.append(path);
    return svg;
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
    const collection = positions.get(key) || {group: Object.keys(pillar.groups)[0], cards: isZone ? {Breathing: 1} : {}};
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
    if (isZone) {
      track.tabIndex = 0;
      track.setAttribute('aria-label', 'Zone cards. Swipe or use the arrow keys to browse.');
      track.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      });
      const deck = document.createElement('div');
      deck.className = 'zone-pod-deck';
      const ghost = document.createElement('img');
      ghost.className = 'zone-pod-ghost';
      ghost.src = './brand/zone-companion.webp';
      ghost.alt = '';
      deck.append(ghost);
      const shortcuts = document.createElement('div');
      shortcuts.className = 'zone-pod-shortcuts';
      for (const [page, label] of [['library','Relax & Breathe'],['plan','Plan & Organize'],['cycle','Cycle Planner'],['history','History']]) {
        const shortcut = button(label, 'zone-pod-link', () => window.openZonePod(page));
        shortcut.prepend(zoneShortcutIcon(page));
        shortcuts.append(shortcut);
      }
      section.append(track, deck, categories, shortcuts);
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

    function showGroup(group) {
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

    const symbols = {Breathing: '♧', Mindset: '✿', Calm: '❋', Reflect: '✎'};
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
    if (isZone) requestAnimationFrame(fitZone);
    showGroup(collection.group);
  }

  // The app also redraws individual dashboards for date and filter changes.
  new MutationObserver(mount).observe(root, {childList: true});
  mount();
})();
