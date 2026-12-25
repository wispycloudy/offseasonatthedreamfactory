const fs = require('node:fs/promises');
const path = require('node:path');
const { Parser } = require('htmlparser2');

function player(link) {
  const url = new URL(link);
  const host = url.hostname.replace(/^www\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  const query = url.searchParams;
  if (url.protocol !== 'https:') throw new Error('Use an HTTPS link');

  if (['youtube.com', 'music.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
    const id = host === 'youtu.be' ? parts[0] :
      ['shorts', 'embed', 'live'].includes(parts[0]) ? parts[1] : query.get('v');
    const list = query.get('list');
    const base = 'https://www.youtube-nocookie.com/embed/';
    if (/^[\w-]{11}$/.test(id || '')) return ['YouTube', base + id, 'https://www.youtube.com/watch?v=' + id];
    if (/^[\w-]+$/.test(list || '')) return ['YouTube', base + 'videoseries?list=' + list, 'https://www.youtube.com/playlist?list=' + list];
  }
  if (host === 'open.spotify.com') {
    if (parts[0]?.startsWith('intl-')) parts.shift();
    if (parts[0] === 'embed') parts.shift();
    const [kind, id] = parts;
    if (['track', 'playlist', 'album', 'episode', 'show', 'artist'].includes(kind) && /^[a-zA-Z0-9]+$/.test(id || '')) {
      return ['Spotify', 'https://open.spotify.com/embed/' + kind + '/' + id + '?theme=0', 'https://open.spotify.com/' + kind + '/' + id];
    }
  }
  if (['soundcloud.com', 'm.soundcloud.com'].includes(host) && parts.length >= 2) {
    const params = new URLSearchParams({
      url: 'https://soundcloud.com' + url.pathname,
      color: '#d44375', visual: 'false', show_related: 'false', show_comments: 'false'
    });
    return ['SoundCloud', 'https://w.soundcloud.com/player/?' + params, params.get('url')];
  }
  throw new Error('Use a full SoundCloud, YouTube or Spotify music URL');
}

async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response;
}

async function pageInfo(url) {
  const html = await (await request(url)).text();
  const meta = {};
  new Parser({
    onopentag(tag, attrs) {
      if (tag === 'meta') meta[attrs.property || attrs.itemprop] = attrs.content;
    }
  }).end(html);
  return {
    title: meta['og:title'], cover: meta['og:image'],
    artist: meta['og:description']?.split(' · ')[0],
    date: (meta.uploadDate || meta.datePublished || meta['music:release_date'] ||
      html.match(/"created_at":"(\d{4}-\d{2}-\d{2})/)?.[1])?.slice(0, 10)
  };
}

async function metadata(platform, url) {
  const endpoint = new URL('/oembed', url);
  endpoint.search = new URLSearchParams({ format: 'json', url });
  const [embed, page] = await Promise.all([
    request(endpoint).then(res => res.json()).catch(() => ({})),
    pageInfo(url).catch(() => ({}))
  ]);
  const artist = embed.author_name || (platform === 'Spotify' ? page.artist : '');
  let title = page.title || embed.title;
  if (!title) throw new Error('No public metadata');
  if (platform === 'SoundCloud' && artist && title.endsWith(' by ' + artist)) {
    title = title.slice(0, -artist.length - 4);
  }
  const cover = embed.thumbnail_url || page.cover;
  return { title, artist, cover, date: page.date };
}

const cacheFile = path.join(hexo.base_dir, 'music-cache.json');
let cache = {};
hexo.extend.filter.register('before_generate', async function () {
  const entries = hexo.locals.get('data').music?.tracks || [];
  if (!entries.length) return;
  try {
    cache = JSON.parse(await fs.readFile(cacheFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const pending = new Map();
  for (const entry of entries) {
    const [platform, , url] = player(typeof entry === 'string' ? entry : entry.url);
    const saved = cache[url];
    if (!saved?.title || !saved.cover || !saved.artist) pending.set(url, platform);
  }
  if (!pending.size) return;
  const jobs = [...pending];
  for (let i = 0; i < jobs.length; i += 4) {
    await Promise.all(jobs.slice(i, i + 4).map(async ([url, platform]) => {
      const saved = cache[url] || {};
      const date = saved.date || new Date().toISOString().slice(0, 10);
      try {
        const info = await metadata(platform, url);
        cache[url] = { title: info.title, artist: info.artist || saved.artist,
          cover: info.cover || saved.cover, date: info.date || date };
      } catch (error) {
        hexo.log.warn('Music: %s for %s. Will retry next build.', error.message, url);
        cache[url] = { ...saved, date };
      }
    }));
  }
  await fs.writeFile(cacheFile, JSON.stringify(cache, null, 2) + '\n');
});

hexo.extend.helper.register('musicTimeline', function (entries = []) {
  return entries.map((entry, index) => {
    try {
      if (typeof entry === 'string') entry = { url: entry };
      const [platform, embed, url] = player(entry.url);
      entry = { ...cache[url], ...entry };
      const date = entry.date instanceof Date ? entry.date.toISOString().slice(0, 10) : String(entry.date);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toISOString().slice(0, 10) !== date) {
        throw new Error('Expected a date in YYYY-MM-DD format');
      }
      const label = new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
      return { ...entry, date, label, platform, embed };
    } catch (error) {
      throw new Error('music.yml entry ' + (index + 1) + ': ' + error.message);
    }
  }).sort((a, b) => b.date.localeCompare(a.date));
});
