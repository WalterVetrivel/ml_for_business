/* Pre-paint theme and motion initializer (external script for strict CSP) */
(function () {
  try {
    var savedTheme = localStorage.getItem('fdp-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);

    var savedMotion = localStorage.getItem('fdp-motion');
    if (savedMotion === 'reduced') {
      document.documentElement.setAttribute('data-motion', 'reduced');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
