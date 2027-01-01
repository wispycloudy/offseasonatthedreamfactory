(function () {
  const nav = document.getElementById('article-outline');
  const button = nav.querySelector('button');
  const panel = nav.querySelector('#outline-panel');
  const list = panel.querySelector('.toc');
  const sections = [];
  for (const link of list.querySelectorAll('a[href]')) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!heading) continue;
    const depth = Number(heading.tagName.slice(1)) - 1;
    link.style.setProperty('--mark-width', Math.max(5, 16 - depth * 4) + 'px');
    sections.push({ link, heading });
  }
  if (!sections.length) return;
  nav.hidden = false;
  let active;
  function revealActive() {
    const bounds = list.getBoundingClientRect();
    const row = active.link.getBoundingClientRect();
    if (row.top < bounds.top || row.bottom > bounds.bottom) {
      list.scrollTop += row.top - bounds.top - (bounds.height - row.height) / 2;
    }
  }
  function update() {
    const offset = Math.min(120, window.innerHeight / 5);
    let current = sections[0];
    for (const section of sections) {
      if (section.heading.getBoundingClientRect().top > offset) break;
      current = section;
    }
    // Several headings near the end can share the same maximum scroll position.
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      current = sections.find(s => s.link.hash === location.hash &&
        s.heading.getBoundingClientRect().top >= 0) || sections[sections.length - 1];
    }
    if (current === active) return;
    if (active) active.link.removeAttribute('aria-current');
    active = current;
    active.link.setAttribute('aria-current', 'location');
    if (panel.inert) revealActive();
  }
  let hoverTimer;
  let entryLink;
  let pointer;
  function clearEntryLink() {
    entryLink?.classList.remove('pointer-entry');
    entryLink = null;
  }
  function setOpen(open) {
    clearTimeout(hoverTimer);
    clearEntryLink();
    if (open === !panel.inert) return;
    panel.inert = !open;
    button.setAttribute('aria-expanded', String(open));
    if (!open) revealActive();
  }
  nav.addEventListener('pointerenter', event => {
    nav.toggleAttribute('data-mouse', event.pointerType === 'mouse');
    if (event.pointerType !== 'mouse') return;
    pointer = event;
    clearTimeout(hoverTimer);
    if (panel.inert) hoverTimer = setTimeout(() => {
      setOpen(true);
      // Browsers may defer :hover until the next move after the button yields.
      const hit = document.elementFromPoint(pointer.clientX, pointer.clientY);
      if (panel.contains(hit)) {
        entryLink = hit.closest('a');
        entryLink?.classList.add('pointer-entry');
      }
    }, 75);
  });
  nav.addEventListener('pointermove', event => {
    pointer = event;
    clearEntryLink();
  });
  nav.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    clearEntryLink();
    clearTimeout(hoverTimer);
    // Only a keyboard user navigating the links should hold the panel open.
    if (!panel.inert) hoverTimer = setTimeout(() => {
      if (!panel.querySelector(':focus-visible')) setOpen(false);
    }, 180);
  });
  nav.addEventListener('focusout', event => {
    // Following a TOC link transfers focus to its heading without dismissing the menu.
    if (sections.some(({ link, heading }) => link === event.target && heading === event.relatedTarget)) return;
    if (!nav.contains(event.relatedTarget)) setOpen(false);
  });
  button.addEventListener('click', () => setOpen(panel.inert));
  list.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    const section = sections.find(s => s.link === link);
    if (section) {
      section.heading.tabIndex = -1;
      section.heading.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    if (!panel.inert && !nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (panel.contains(document.activeElement)) button.focus({ preventScroll: true });
      setOpen(false);
    }
  });
  window.addEventListener('blur', () => setOpen(false));
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      update();
    });
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('load', schedule);
  new ResizeObserver(() => {
    if (panel.inert) revealActive();
  }).observe(list);
  update();
})();
