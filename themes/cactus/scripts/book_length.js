// Count the site once per generation, including when running Hexo in watch mode.
let cached;
hexo.on('generateBefore', () => { cached = undefined; });

hexo.extend.helper.register('bookLength', function (site) {
  if (cached) return cached;
  const books = Object.entries(site.data.book_lengths || {})
    .filter(([, words]) => Number.isInteger(words) && words > 0)
    .sort((a, b) => a[1] - b[1]);
  if (!books.length) return null;

  // hexo-wordcount returns a number below 1000 and rounded strings like "12.3k" above it.
  const count = this.totalcount(site);
  const words = typeof count === 'number' ? count : Math.round(parseFloat(count) * 1000);
  const next = books.findIndex(([, length]) => length > words);
  const [title, length] = books[next === -1 ? books.length - 1 : next];
  const ratio = words / length;
  cached = {
    count, title, length, words,
    reached: next > 0 ? books[next - 1][0] : null,
    comparison: next === -1
      ? '≈ ' + Number(ratio.toFixed(2)) + '× the length of'
      : (words && ratio < 0.001 ? '<0.1' : Math.min(99.9, Number((ratio * 100).toFixed(1)))) + '% of the length of'
  };
  return cached;
});
