(function () {
  const input = document.getElementById('search-input');
  const results = document.getElementById('search-result');
  const status = document.getElementById('search-status');
  let entries;

  function parse(entry) {
    const template = document.createElement('template');
    template.innerHTML = entry.querySelector('content')?.textContent || '';
    template.content.querySelectorAll('script,style,[data-footnote-backref]').forEach(node => node.remove());
    template.content.querySelectorAll('p,li,br,h1,h2,h3,h4,h5,h6').forEach(node => node.after(' '));
    const content = template.content.textContent.replace(/\s+/g, ' ').trim();
    const title = entry.querySelector('title').textContent || 'Untitled';
    const tags = Array.from(entry.querySelectorAll('tag,category'), tag => '#' + tag.textContent.trim());
    const url = new URL(entry.querySelector('url').textContent, location.href);
    return { title, content, url, text: [title, ...tags, content].join(' ').toLowerCase() };
  }

  function render() {
    results.replaceChildren();
    const query = input.value.trim().toLowerCase();
    if (!query) {
      status.textContent = '';
      return;
    }
    if (!entries) return;
    const terms = query.split(/\s+/);
    const matches = entries.filter(item => terms.every(term => item.text.includes(term)));
    matches.sort((a, b) => Number(b.title.toLowerCase().includes(query)) - Number(a.title.toLowerCase().includes(query)));
    status.textContent = matches.length ? matches.length + (matches.length === 1 ? ' result' : ' results') : status.dataset.empty;
    const list = document.createElement('ul');
    list.className = 'search-result-list';
    for (const item of matches) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'search-result-title';
      link.href = item.url.href;
      link.textContent = item.title;
      row.append(link);
      const excerpt = document.createElement('p');
      excerpt.className = 'search-result';
      const text = item.content;
      const lower = text.toLowerCase();
      const index = terms.map(term => lower.indexOf(term)).find(i => i >= 0) ?? 0;
      const start = Math.max(0, index - 48);
      const end = start + 175;
      const snippet = text.slice(start, end);
      const needle = terms.find(term => snippet.toLowerCase().includes(term));
      if (start) excerpt.append('…');
      if (needle) {
        const at = snippet.toLowerCase().indexOf(needle);
        const mark = document.createElement('mark');
        mark.textContent = snippet.slice(at, at + needle.length);
        excerpt.append(snippet.slice(0, at), mark, snippet.slice(at + needle.length));
      } else excerpt.append(snippet);
      if (end < text.length) excerpt.append('…');
      row.append(excerpt);
      list.append(row);
    }
    results.append(list);
  }

  input.addEventListener('input', render);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') results.querySelector('a')?.click();
  });
  fetch(input.dataset.index).then(response => {
    if (!response.ok) throw new Error('Search index unavailable');
    return response.text();
  }).then(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (!doc.querySelector('search')) throw new Error('Invalid search index');
    const path = url => url.pathname.replace(/index\.html$/, '');
    entries = Array.from(doc.querySelectorAll('entry'), parse)
      .filter(item => item.url.origin === location.origin && path(item.url) !== path(location));
    render();
  }).catch(() => {
    status.textContent = 'Could not load the search index. Reload to try again.';
  });
})();
