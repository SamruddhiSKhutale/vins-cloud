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
    '.vins-dash-btn{position:fixed;left:16px;top:16px;z-index:2147482000;display:inline-flex;align-items:center;gap:8px;' +
    'height:42px;padding:0 16px 0 13px;border-radius:999px;background:#ffffff;color:#1e293b;' +
    'border:1px solid rgba(15,23,42,.12);box-shadow:0 6px 18px rgba(15,23,42,.14),0 1px 3px rgba(15,23,42,.08);' +
    'font:600 14px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;' +
    'transition:transform .15s ease,box-shadow .15s ease,background .15s ease}' +
    '.vins-dash-btn:hover{transform:translateY(-1px);background:#f1f5ff;box-shadow:0 10px 24px rgba(15,23,42,.18)}' +
    '.vins-dash-btn:focus-visible{outline:3px solid #3b82f6;outline-offset:2px}' +
    '.vins-dash-btn img{flex:none;width:22px;height:22px;object-fit:contain;display:block}' +
    '@media (prefers-color-scheme:dark){.vins-dash-btn{background:#1e2433;color:#e2e8f0;border-color:rgba(255,255,255,.14)}' +
    '.vins-dash-btn:hover{background:#273046}}' +
    '@media (max-width:560px){.vins-dash-btn{left:12px;top:12px;width:44px;height:44px;padding:0;justify-content:center}' +
    '.vins-dash-btn span{display:none}}' +
    '@media print{.vins-dash-btn{display:none}}';

  function add() {
    if (document.querySelector('.vins-dash-btn')) return;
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
    document.body.appendChild(a);
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
