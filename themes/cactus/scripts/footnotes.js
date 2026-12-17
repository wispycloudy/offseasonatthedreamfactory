const footnotes = require('marked-footnote');

hexo.extend.filter.register('marked:use', function (use) {
  use(footnotes());
});
