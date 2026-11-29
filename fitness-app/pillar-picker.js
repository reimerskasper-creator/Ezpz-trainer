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
          ['Guided breathing', 'Follow a breathing rhythm', 'zone-breathe.jpg', '[data-zone-activity="breathe"]', 'click'],
          ['Clear your head', 'Take a short reset', 'zone-woodland.jpg', '[data-zone-activity="clear"]', 'click']
        ],
        Reflect: [
          ['Reflection', 'Make time to write', 'zone-writing.jpg', '[data-zone-activity="reflect"]', 'click'],
          ['Past reflections', 'Revisit your journal entries', 'quiet-reading.jpg', '.zone-reflections']
        ],
        'Check-in': [
          ['Your moments', 'Review your weekly check-ins', 'zone-lotus-hero.jpg', '.zone-week'],
          ['Recent check-ins', 'Browse previous entries', 'zone-botanical.jpg', '.zone-recent-moments']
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

  function mount() {
    const key = document.body.dataset.view;
    const pillar = pillars[key];
    if (!pillar || !root.querySelector(pillar.dashboard) || root.querySelector(':scope > .pillar-picker')) return;

    const collection = positions.get(key) || {group: Object.keys(pillar.groups)[0], cards: {}};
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
    section.append(heading, categories, track, controls);

    function select(index) {
      const cards = [...track.children];
      collection.cards[collection.group] = index;
      cards.forEach((card, i) => card.classList.toggle('is-centered', i === index));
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
        category.setAttribute('aria-pressed', String(category.textContent === group));
      }
      track.replaceChildren(...pillar.groups[group].map(card => {
        const control = button(card[0], 'pillar-picker-card', () => activate(card));
        const photo = new URL('./home-images/' + card[2], document.baseURI);
        control.style.setProperty('--picker-photo', 'url("' + photo.href + '")');
        const description = document.createElement('span');
        description.textContent = card[1];
        control.append(description);
        return control;
      }));
      center(index);
    }

    for (const group of Object.keys(pillar.groups)) {
      categories.append(button(group, 'pillar-picker-category', () => showGroup(group)));
    }
    root.prepend(section);
    showGroup(collection.group);
  }

  // The app also redraws individual dashboards for date and filter changes.
  new MutationObserver(mount).observe(root, {childList: true});
  mount();
})();
