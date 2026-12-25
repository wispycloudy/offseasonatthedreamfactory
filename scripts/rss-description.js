const { Parser } = require('htmlparser2');

function plainExcerpt(html) {
  const blocks = new Set(['p', 'div', 'br', 'li', 'pre', 'blockquote', 'tr', 'td',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
  let text = '';
  let hidden = false;
  new Parser({
    onopentag(tag) {
      if (tag === 'script' || tag === 'style') hidden = true;
      if (blocks.has(tag)) text += ' ';
    },
    ontext(value) {
      if (!hidden) text += value;
    },
    onclosetag(tag) {
      if (tag === 'script' || tag === 'style') hidden = false;
      if (blocks.has(tag)) text += ' ';
    }
  }).end(html || '');
  return Array.from(text.trim().replace(/\s+/g, ' ')).slice(0, 200).join('').trimEnd();
}

// Only change the posts passed to hexo-generator-feed, preserving Hexo's getters.
const rss = hexo.extend.generator.get('rss2');
if (rss) {
  hexo.extend.generator.register('rss2', function (locals) {
    const items = locals.posts.map(post => {
      const description = String(post.description ?? '').trim() ||
        String(post.subtitle ?? '').trim() || plainExcerpt(post.content) || post.title;
      return Object.create(post, { description: { value: description, enumerable: true } });
    });
    const posts = new locals.posts.constructor(items);
    return rss.call(this, { ...locals, posts });
  });
}
