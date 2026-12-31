(() => {
  'use strict';
  const root = document.documentElement;
  const id = document.body.dataset.story;
  const menu = document.querySelector('.settings');
  const trigger = menu.querySelector('summary');
  const key = 'stories-place-' + id;
  const save = (name,value) => {
    try { localStorage.setItem(name, value); } catch {}
  };
  if (!id && location.hash) {
    // Older shared links used a fragment instead of a story page.
    const link = [...document.querySelectorAll('li a')].find(a =>
      a.getAttribute('href') === './' + location.hash.slice(1) + '/');
    if (link) { location.replace(link.href); return; }
  }

  let size = Math.round((Number(root.style.getPropertyValue('--scale')) || 1) * 100);
  function sync() {
    document.title = document.querySelector('h1 [lang="' + root.lang + '"]').textContent;
    for (const b of menu.querySelectorAll('[data-language]'))
      b.setAttribute('aria-pressed', b.dataset.language === root.lang);
    for (const b of menu.querySelectorAll('[data-mode]'))
      b.setAttribute('aria-pressed', b.dataset.mode === (root.dataset.mode || 'system'));
    if (id) {
      menu.querySelector('output').textContent = size + '%';
      menu.querySelector('[data-step="-1"]').disabled = size <= 85;
      menu.querySelector('[data-step="1"]').disabled = size >= 150;
    }
  }
  sync();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const place = position();
    closePanel(false);
    applyPreferences();
    size = Math.round((Number(root.style.getPropertyValue('--scale')) || 1) * 100);
    sync();
    restore(place);
  });
  function paragraphs() {
    return document.querySelectorAll('.prose > [lang="' + root.lang + '"] p');
  }
  // Corresponding paragraphs have the same index in all three languages.
  function position() {
    if (!id || scrollY < 60) return null;
    const ps = paragraphs();
    let lo = 0, hi = ps.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ps[mid].getBoundingClientRect().bottom < 0) lo = mid + 1;
      else hi = mid;
    }
    const rect = ps[lo].getBoundingClientRect();
    if (lo === 0 && rect.top > 0) return null;
    return [lo, Math.max(0, -rect.top / rect.height)];
  }
  function restore(place) {
    if (!place) return;
    const p = paragraphs()[place[0]];
    if (p) {
      const box = p.getBoundingClientRect();
      window.scrollBy(0, box.top + box.height * place[1]);
    }
  }
  function closePanel(returnFocus) {
    menu.open = false;
    if (returnFocus) trigger.focus({preventScroll:true});
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) closePanel(true);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) closePanel(false);
    else menu.classList.remove('away');
  });
  menu.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) {
      if (event.target.closest('.start')) closePanel(true);
      return;
    }
    const {language,mode,step} = button.dataset;
    const place = position();
    if (language) {
      root.lang = language;
      save('stories-language', language);
    }
    if (mode) {
      root.dataset.mode = mode;
      save('stories-theme', mode);
    }
    if (step !== undefined) {
      size = step === '0' ? 100 : Math.max(85, Math.min(150, size + Number(step)*5));
      root.style.setProperty('--scale', size / 100);
      save('stories-scale', size);
    }
    sync();
    if (language || step !== undefined) restore(place);
  });
  document.addEventListener('click', event => {
    if (menu.contains(event.target)) return;
    if (menu.open) { closePanel(false); return; }
    if (id && event.target.closest('article') && !window.getSelection()?.toString()) {
      menu.classList.toggle('away');
    }
  });
  if (!id) return;
  const remember = () => save(key, JSON.stringify(position()));
  if (!location.hash) {
    try { restore(JSON.parse(localStorage.getItem(key))); } catch {}
  }
  let last = scrollY, timer;
  window.addEventListener('scroll', () => {
    const y = Math.max(scrollY,0);
    if (y < 30 || menu.open) menu.classList.remove('away');
    else if (Math.abs(y-last) > 6) {
      if (y > last && trigger.matches(':focus:not(:focus-visible)')) trigger.blur();
      menu.classList.toggle('away', y > last);
    }
    if (Math.abs(y-last) > 6 || y < 30) last = y;
    clearTimeout(timer);
    timer = setTimeout(remember, 250);
  }, {passive:true});
  window.addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') remember();
  });
  for (const link of document.querySelectorAll('a[href="#top"]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      window.scrollTo(0,0);
      remember();
    });
  }
})();
