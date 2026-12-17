(function () {
  const year = document.getElementById('reading-year');
  if (year) {
    year.addEventListener('change', function () {
      document.querySelectorAll('.reading-chart').forEach(chart => {
        chart.hidden = chart.dataset.year !== year.value;
      });
    });
  }

  const quotes = document.querySelectorAll('.favorites figure');
  if (quotes.length < 2) return;
  let current = Math.floor(Math.random() * quotes.length);
  function showQuote() {
    quotes.forEach((quote, i) => { quote.hidden = i !== current; });
  }
  showQuote();
  document.getElementById('another-quote').addEventListener('click', function () {
    current = (current + 1 + Math.floor(Math.random() * (quotes.length - 1))) % quotes.length;
    showQuote();
  });
})();
