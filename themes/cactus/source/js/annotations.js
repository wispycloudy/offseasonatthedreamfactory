(function () {
  const progress = document.getElementById('reading-progress');
  if (progress) {
    const article = document.querySelector('article.h-entry');
    function update() {
      const bounds = article.getBoundingClientRect();
      const start = bounds.top + window.scrollY;
      const distance = Math.min(start + bounds.height, document.documentElement.scrollHeight) - innerHeight;
      const fraction = distance <= 0 ? 1 : Math.min(1, Math.max(0, scrollY / distance));
      progress.style.transform = 'scaleX(' + fraction + ')';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    new ResizeObserver(update).observe(article);
    update();
  }

  const refs = document.querySelectorAll('main [data-footnote-ref]');
  if (!refs.length) return;
  const preview = document.createElement('div');
  preview.id = 'note-preview';
  preview.hidden = true;
  preview.setAttribute('role', 'tooltip');
  document.body.append(preview);
  let active;
  function hide() {
    if (active) active.setAttribute('aria-describedby', 'footnote-label');
    active = null;
    preview.hidden = true;
  }
  function show(ref) {
    const note = document.getElementById(decodeURIComponent(ref.hash.slice(1)));
    if (!note) return;
    hide();
    active = ref;
    const copy = note.cloneNode(true);
    copy.querySelectorAll('[data-footnote-backref]').forEach(node => node.remove());
    preview.textContent = copy.textContent.trim();
    preview.hidden = false;
    ref.setAttribute('aria-describedby', preview.id);
    const rect = ref.getBoundingClientRect();
    const left = rect.left - preview.offsetWidth / 2;
    preview.style.left = Math.max(12, Math.min(innerWidth - preview.offsetWidth - 20, left)) + 'px';
    preview.style.top = (rect.top > preview.offsetHeight + 20
      ? rect.top - preview.offsetHeight - 8 : rect.bottom + 8) + 'px';
  }
  refs.forEach(ref => {
    ref.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(ref); });
    ref.addEventListener('pointerleave', hide);
    ref.addEventListener('focus', () => show(ref));
    ref.addEventListener('blur', hide);
    ref.addEventListener('click', hide);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
