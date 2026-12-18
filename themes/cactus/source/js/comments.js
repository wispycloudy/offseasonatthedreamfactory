const discussion = document.getElementById('comments');
const container = discussion.querySelector('#waline');
const client = 'https://unpkg.com/@waline/client@3.17.0/dist/';

async function loadComments() {
  if (!discussion.open) return;
  discussion.removeEventListener('toggle', loadComments);
  container.textContent = 'Loading comments…';
  try {
    const styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = client + 'waline.css';
    const ready = new Promise((resolve, reject) => {
      styles.onload = resolve;
      styles.onerror = reject;
    });
    document.head.append(styles);
    const [{ init }] = await Promise.all([import(client + 'waline.js'), ready]);
    container.textContent = '';
    init({
      el: container,
      serverURL: container.dataset.server,
      path: location.pathname.replace(/\/*(?:index\.html)?$/, '/'),
      lang: 'en',
      emoji: false,
      imageUploader: false,
      search: false,
      meta: ['nick', 'mail'],
      requiredMeta: [],
    });
  } catch {
    container.textContent = 'Comments could not load. Close and reopen to retry.';
    discussion.addEventListener('toggle', loadComments);
  }
}

discussion.addEventListener('toggle', loadComments);
if (location.hash === '#comments' || location.hash.startsWith('#waline-')) {
  discussion.open = true;
}
