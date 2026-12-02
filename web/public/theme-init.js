/* Runs before first paint: restores theme and language without a flash.
   External file, not inline, because the edge CSP allows script-src 'self'. */
(function () {
  var root = document.documentElement;
  try {
    var theme = localStorage.getItem('omega.theme');
    if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
    var lang = localStorage.getItem('omega.lang');
    if (lang === 'en' || lang === 'uk') {
      root.dataset.lang = lang;
      root.lang = lang;
    }
  } catch (error) {
    /* Storage can be blocked; defaults from the HTML still apply. */
  }
})();
