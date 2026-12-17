function parseQuotes(text) {
  return String(text || '').split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'))
    .map(line => line.split('|').map(part => part.trim()));
}

hexo.extend.helper.register('readingLog', function (data) {
  const source = data.reading || {};
  const quotes = parseQuotes(source.quotes);

  const iso = value => value instanceof Date ? value.toISOString().slice(0, 10) : String(value || '');
  const books = (source.books || []).map(book => ({
    ...book, published: iso(book.published), started: iso(book.started), finished: iso(book.finished)
  })).sort((a, b) => (b.finished || '9999').localeCompare(a.finished || '9999'));

  const years = {};
  for (const [key, value] of Object.entries(source.minutes || {})) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)) {
      throw new Error('Check reading.yml: expected YYYY-MM, got ' + key);
    }
    const parts = /^(\d+)\s*,\s*([0-5]?\d)$/.exec(String(value).trim());
    const minutes = parts ? Number(parts[1]) * 60 + Number(parts[2]) : value;
    if (!Number.isSafeInteger(minutes) || minutes < 0) {
      throw new Error('Check reading.yml: expected hours, minutes (e.g. 06, 52) or total minutes for ' + key);
    }
    const [year, month] = key.split('-');
    if (!years[year]) years[year] = Array(12).fill(0);
    years[year][Number(month) - 1] = minutes;
  }
  const charts = Object.keys(years).sort().reverse().map(year => {
    const values = years[year];
    const total = values.reduce((sum, n) => sum + n, 0);
    const ceiling = Math.max(1, Math.ceil(Math.max(...values) / 60));
    return { year, values, total, ceiling };
  });
  return { books, charts, quotes };
});
