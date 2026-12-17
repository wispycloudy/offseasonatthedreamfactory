const { stripHTML, truncate, unescapeHTML } = require('hexo-util');

hexo.extend.helper.register('post_summary', function (post) {
  const content = post.content || '';
  const firstParagraph = content.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
  const summary = post.excerpt || post.description || (firstParagraph ? firstParagraph[1] : content);
  const text = unescapeHTML(stripHTML(summary)).replace(/\s+/g, ' ').trim();
  return truncate(text, { length: 360 });
});
