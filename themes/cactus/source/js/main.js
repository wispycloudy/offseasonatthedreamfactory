document.addEventListener('keydown', function (event) {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey) return;
  const search = document.getElementById('search-link');
  if (!search) return;
  event.preventDefault();
  const input = document.getElementById('search-input');
  if (input) input.select();
  else search.click();
});

const signupDialog = document.getElementById('subscribe-dialog');
if (signupDialog) {
  document.getElementById('subscribe-open').addEventListener('click', () => signupDialog.showModal());
  signupDialog.addEventListener('click', event => {
    if (event.target === signupDialog) signupDialog.close();
  });
}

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

