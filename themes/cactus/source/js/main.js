document.addEventListener('keydown', function (event) {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey) return;
  const search = document.getElementById('search-link');
  if (!search) return;
  event.preventDefault();
  const input = document.getElementById('search-input');
  if (input) input.select();
  else search.click();
});

var sidebarToggle = document.getElementById("sidebar-toggle");
if (sidebarToggle) {
  sidebarToggle.hidden = false;
  sidebarToggle.addEventListener("click", function() {
    var collapsed = document.body.classList.toggle("sidebar-collapsed");
    var label = collapsed ? "Expand sidebar" : "Collapse sidebar";
    sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
    sidebarToggle.setAttribute("aria-label", label);
    sidebarToggle.title = label;
  });
}

/**
 * Sets up Justified Gallery.
 */
if (!!$.prototype.justifiedGallery) {
  var options = {
    rowHeight: 140,
    margins: 4,
    lastRow: "justify"
  };
  $(".article-gallery").justifiedGallery(options);
}

$(document).ready(function() {
  if ($( "#footer-post").length) {
    var lastScrollTop = 0;
    $(window).on("scroll", function() {
      var topDistance = $(window).scrollTop();

      if (topDistance > lastScrollTop){
        // downscroll -> show menu
        $("#footer-post").hide();
      } else {
        // upscroll -> hide menu
        $("#footer-post").show();
      }
      lastScrollTop = topDistance;

      // close all submenu"s on scroll
      $("#nav-footer").hide();
      $("#share-footer").hide();

      // show a "navigation" icon when close to the top of the page,
      // otherwise show a "scroll to the top" icon
      if (topDistance < 50) {
        $("#actions-footer > #top").hide();
      } else if (topDistance > 100) {
        $("#actions-footer > #top").show();
      }
    });
  }
});
