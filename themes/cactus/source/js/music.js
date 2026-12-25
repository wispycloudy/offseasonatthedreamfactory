(() => {
  const tracks = document.querySelectorAll('.music-track details');
  for (const track of tracks) {
    track.addEventListener('toggle', () => {
      const slot = track.querySelector('.music-player');
      if (!track.open) {
        slot.replaceChildren();
        return;
      }
      for (const other of tracks) {
        if (other !== track) other.open = false;
      }
      const frame = document.createElement('iframe');
      frame.title = track.querySelector('strong').textContent + ' player';
      frame.src = track.dataset.src;
      frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      slot.replaceChildren(frame);
    });
  }
})();
