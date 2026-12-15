(() => {
  'use strict';
  const hero = document.getElementById('top');
  const stories = [...hero.querySelectorAll('[data-story]')];
  const pins = hero.querySelectorAll('.pin');
  const panels = hero.querySelectorAll('[data-foot]');

  // Without JavaScript the same links go straight to the full stories.
  for (const link of hero.querySelectorAll('[data-explore]')) {
    link.href = '#island-' + link.hash.slice(1);
  }

  function showStory(id, focus) {
    const current = stories.find(el => el.dataset.story === id);
    if (!current) return;
    hero.dataset.view = id;
    for (const story of stories) story.hidden = story !== current;
    for (const panel of panels) panel.hidden = panel.dataset.foot !== id;
    for (const pin of pins) {
      const link = pin.querySelector('a');
      pin.classList.toggle('mainpin', pin.dataset.id === (id === 'home' ? 'dod' : id));
      if (pin.dataset.id === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (focus) {
      const heading = current.querySelector('h1,h2');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      hero.scrollIntoView({behavior:'instant'});
    }
  }

  function route() {
    const hash = location.hash.slice(1);
    if (hash.startsWith('island-')) {
      showStory(hash.slice(7), true);
    } else if (!hash || hash === 'top') {
      showStory('home', hash === 'top');
    } else {
      const target = document.getElementById(hash);
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
  }

  // Open before native anchor navigation, including a second click on the same URL.
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    const target = document.getElementById(link.hash.slice(1));
    if (target instanceof HTMLDetailsElement) {
      link.addEventListener('click', () => { target.open = true; });
    }
  }
  window.addEventListener('hashchange', route);
  route();

  const choices = hero.querySelectorAll('.choices button');
  for (const button of choices) {
    button.addEventListener('click', () => {
      for (const item of choices) {
        const selected = item === button;
        item.setAttribute('aria-pressed', String(selected));
        document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
      }
    });
  }

  const dialog = document.getElementById('film');
  if (!dialog.showModal) return;
  const video = dialog.querySelector('video');
  const error = dialog.querySelector('p');
  for (const link of document.querySelectorAll('[data-film]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      error.hidden = true;
      dialog.showModal();
      if (!video.src || video.error) video.src = link.href;
      video.play().catch(() => { if (video.error) error.hidden = false; });
    });
  }
  video.addEventListener('error', () => { error.hidden = false; });
  video.addEventListener('ended', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
  });
})();
