/* Floating "Dashboard" button — shown on every page so students can always
   get back to the home dashboard. Include with:
   <script src="/assets/dashboard-button.js" defer></script> */
(function () {
  if (window.__vinsDashBtn) return;
  window.__vinsDashBtn = true;

  // Pages shown inside another page (e.g. analytics embedded on the
  // dashboard, or the in-page sandbox) don't get their own button.
  var framed = true;
  try { framed = window.self !== window.top; } catch (e) {}
  if (framed || /[?&]embed=1\b/.test(location.search)) return;

  var path = location.pathname.replace(/\/+$/, '').toLowerCase();
  if (/(^|\/)(dashboard)(\.html)?$/.test(path) && !/\/test\//.test(path)) return;

  var css =
    '.vins-dash-btn{position:fixed;right:16px;top:14px;z-index:2147482000;display:inline-flex;align-items:center;gap:8px;' +
    'height:38px;padding:0 14px 0 10px;border-radius:10px;' +
    'background:rgba(255,255,255,.86);-webkit-backdrop-filter:saturate(180%) blur(14px);backdrop-filter:saturate(180%) blur(14px);' +
    'color:#0f172a;border:1px solid rgba(15,23,42,.10);' +
    'box-shadow:0 1px 2px rgba(15,23,42,.06),0 4px 14px rgba(15,23,42,.08);' +
    'font:600 13.5px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:-.005em;text-decoration:none;' +
    'transition:background .15s ease,box-shadow .15s ease,border-color .15s ease}' +
    '.vins-dash-btn:hover{background:#ffffff;border-color:rgba(249,115,22,.45);box-shadow:0 2px 4px rgba(15,23,42,.06),0 8px 20px rgba(15,23,42,.12)}' +
    '.vins-dash-btn:active{transform:translateY(1px)}' +
    '.vins-dash-btn:focus-visible{outline:2px solid #f97316;outline-offset:2px}' +
    '.vins-dash-btn img{flex:none;width:20px;height:20px;object-fit:contain;display:block}' +
    '@media (prefers-color-scheme:dark){.vins-dash-btn{background:rgba(24,28,40,.82);color:#f1f5f9;border-color:rgba(255,255,255,.12)}' +
    '.vins-dash-btn:hover{background:rgba(32,38,54,.95)}}' +
    '@media (max-width:560px){.vins-dash-btn{right:12px;top:10px;width:38px;height:38px;padding:0;justify-content:center}' +
    '.vins-dash-btn span{display:none}}' +
    '@media print{.vins-dash-btn{display:none}}' +
    /* Inline variant: sits inside a page's own top bar (next to the profile)
       instead of floating over it. */
    '.vins-dash-btn.is-inline{position:static;flex:none;height:36px;box-shadow:none;' +
    '-webkit-backdrop-filter:none;backdrop-filter:none;background:#ffffff}' +
    '@media (max-width:560px){.vins-dash-btn.is-inline{width:36px;height:36px}}';

  function add() {
    if (document.querySelector('.vins-dash-btn')) return;
    // Pages whose own Vins Cloud logo already links home don't need the button.
    if (document.querySelector('[data-vins-home-link]')) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var a = document.createElement('a');
    a.className = 'vins-dash-btn';
    a.href = '/dashboard';
    a.target = '_top';
    a.title = 'Vins Cloud – go to Dashboard';
    a.setAttribute('aria-label', 'Vins Cloud – go to Dashboard');
    a.innerHTML =
      '<img src="/assets/vins-cloud-logo.png" alt="" width="22" height="22"><span>Vins Cloud</span>';
    // Pages whose header already has a right-hand area (profile, clock…)
    // get the button placed inside it, so it never covers the profile.
    // A page can opt in with data-vins-btn-slot on any container.
    var slot = document.querySelector('[data-vins-btn-slot], .navbar-right');
    if (slot) {
      a.className += ' is-inline';
      slot.insertBefore(a, slot.firstChild);
    } else {
      document.body.appendChild(a);
    }
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
