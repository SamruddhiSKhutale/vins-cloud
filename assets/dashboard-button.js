/* Vins Cloud home mark — puts the Vins Cloud logo in every page's header so
   students can always click back to the dashboard. Include with:
   <script src="/assets/dashboard-button.js" defer></script>

   How it's placed (first match wins):
   1. The page already has its own logo link marked data-vins-home-link
      -> nothing to do.
   2. The page has a top bar (data-vins-btn-slot, .mi-top, .topbar, .back-nav)
      -> the logo is added at the start of that bar.
   3. No header at all -> the logo sits in the top-left corner and scrolls
      away with the page, like a normal header would. */
(function () {
  if (window.__vinsDashBtn) return;
  window.__vinsDashBtn = true;

  // Pages shown inside another page (analytics embedded on the dashboard,
  // the in-page sandbox) don't get their own logo.
  var framed = true;
  try { framed = window.self !== window.top; } catch (e) {}
  if (framed || /[?&]embed=1\b/.test(location.search)) return;

  var path = location.pathname.replace(/\/+$/, '').toLowerCase();
  if (/(^|\/)(dashboard)(\.html)?$/.test(path) && !/\/test\//.test(path)) return;
  // The assessment app has its own Vins Cloud header and navigation.
  if (/^\/assessment(\/|$)/.test(path)) return;
  // The test pages build their own header, whose Vins Cloud logo links home.
  if (/^\/test(\/|$)/.test(path)) return;

  var FONT = 'Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var css =
    '.vins-home{display:inline-flex;align-items:center;gap:9px;flex:none;text-decoration:none;color:inherit;' +
    'font:700 15px/1 ' + FONT + ';letter-spacing:-.01em;white-space:nowrap;border-radius:10px;' +
    'transition:opacity .15s ease}' +
    '.vins-home:hover{opacity:.82}' +
    '.vins-home:focus-visible{outline:2px solid #f97316;outline-offset:3px}' +
    '.vins-home img{flex:none;width:26px;height:26px;object-fit:contain;display:block}' +
    /* inside a page's own top bar */
    '.vins-home.in-bar{margin-right:14px}' +
    /* pages with no header: a small brand chip in the top-left corner */
    '.vins-home.in-corner{position:absolute;top:14px;left:16px;z-index:1000;height:38px;padding:0 13px 0 9px;' +
    'background:rgba(255,255,255,.88);color:#0f172a;border:1px solid rgba(15,23,42,.10);' +
    '-webkit-backdrop-filter:saturate(180%) blur(12px);backdrop-filter:saturate(180%) blur(12px);' +
    'box-shadow:0 1px 2px rgba(15,23,42,.06),0 4px 14px rgba(15,23,42,.08);font-size:14px}' +
    '.vins-home.in-corner img{width:22px;height:22px}' +
    '@media (prefers-color-scheme:dark){.vins-home.in-corner{background:rgba(24,28,40,.84);color:#f1f5f9;border-color:rgba(255,255,255,.12)}}' +
    '@media (max-width:560px){.vins-home span{display:none}.vins-home.in-corner{top:10px;left:12px;width:38px;padding:0;justify-content:center}}' +
    '@media print{.vins-home{display:none}}';

  var BAR_SELECTORS = ['[data-vins-btn-slot]', 'header.mi-top', '.topbar', '.back-nav'];

  function add() {
    if (document.querySelector('.vins-home, [data-vins-home-link]')) return;

    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var a = document.createElement('a');
    a.className = 'vins-home';
    a.href = '/dashboard';
    a.target = '_top';
    a.title = 'Vins Cloud – go to Dashboard';
    a.setAttribute('aria-label', 'Vins Cloud – go to Dashboard');
    a.setAttribute('data-vins-home-link', '');
    a.innerHTML = '<img src="/assets/vins-cloud-logo.png" alt="" width="26" height="26"><span>Vins Cloud</span>';

    var bar = null;
    for (var i = 0; i < BAR_SELECTORS.length && !bar; i++) bar = document.querySelector(BAR_SELECTORS[i]);

    if (bar) {
      a.className += ' in-bar';
      bar.insertBefore(a, bar.firstChild);
    } else {
      a.className += ' in-corner';
      document.body.appendChild(a);
    }
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
