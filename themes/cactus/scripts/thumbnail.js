/**
* Thumbnail Helper
* @description Get the thumbnail url from a post
* @example
*     <%- thumbnail(post) %>
*/
hexo.extend.helper.register('thumbnail', function (post) {
    return post.cover || post.thumbnail || post.banner ||
      (post.layout === 'post' ? '/images/dusk.svg' : '');
});
