(function () {
  const nav = document.getElementById('article-outline');
  const button = nav.querySelector('button');
  const panel = nav.querySelector('#outline-panel');
  const marks = button.querySelector('.outline-marks');
  const list = panel.querySelector('.toc');
  const sections = [];
  for (const link of list.querySelectorAll('a[href]')) {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!heading) continue;
    const mark = document.createElement('span');
    const width = Math.max(6, 24 - heading.tagName.slice(1) * 3) + 'px';
    mark.style.width = width;
    link.style.setProperty('--mark-width', width);
    marks.appendChild(mark);
    sections.push({ link, heading, mark });
  }
  if (!sections.length) return;
  nav.hidden = false;
  let active;
  function center(container, item) {
    const distance = item.getBoundingClientRect().top - container.getBoundingClientRect().top;
    container.scrollTop += distance - (container.clientHeight - item.offsetHeight) / 2;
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
    if (active) {
      active.link.removeAttribute('aria-current');
      active.mark.classList.remove('current');
    }
    active = current;
    active.link.setAttribute('aria-current', 'location');
    active.mark.classList.add('current');
    center(marks, active.mark);
    if (!panel.inert) center(list, active.link);
  }
  let closeTimer;
  function setOpen(open) {
    clearTimeout(closeTimer);
    if (open === !panel.inert) return;
    panel.inert = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) center(list, active.link);
  }
  nav.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setOpen(true);
  });
  nav.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !nav.querySelector(':focus-visible')) {
      closeTimer = setTimeout(() => setOpen(false), 160);
    }
  });
  nav.addEventListener('focusout', event => {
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
    setOpen(false);
  });
  document.addEventListener('click', event => {
    if (!panel.inert && !nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.inert) {
      setOpen(false);
      button.focus();
    }
  });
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
  update();
})();
