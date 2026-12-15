/* Floating "Dashboard" button — shown on every page so students can always
   get back to the home dashboard. Include with:
   <script src="/assets/dashboard-button.js" defer></script> */
(function () {
  if (window.__vinsDashBtn) return;
  window.__vinsDashBtn = true;

  var path = location.pathname.replace(/\/+$/, '').toLowerCase();
  if (/(^|\/)(dashboard)(\.html)?$/.test(path) && !/\/test\//.test(path)) return;

  var css =
    '.vins-dash-btn{position:fixed;left:16px;bottom:16px;z-index:2147482000;display:inline-flex;align-items:center;gap:8px;' +
    'height:42px;padding:0 16px 0 13px;border-radius:999px;background:#ffffff;color:#1e293b;' +
    'border:1px solid rgba(15,23,42,.12);box-shadow:0 6px 18px rgba(15,23,42,.14),0 1px 3px rgba(15,23,42,.08);' +
    'font:600 14px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;' +
    'transition:transform .15s ease,box-shadow .15s ease,background .15s ease}' +
    '.vins-dash-btn:hover{transform:translateY(-1px);background:#f1f5ff;box-shadow:0 10px 24px rgba(15,23,42,.18)}' +
    '.vins-dash-btn:focus-visible{outline:3px solid #3b82f6;outline-offset:2px}' +
    '.vins-dash-btn svg{flex:none;color:#2563eb}' +
    '@media (prefers-color-scheme:dark){.vins-dash-btn{background:#1e2433;color:#e2e8f0;border-color:rgba(255,255,255,.14)}' +
    '.vins-dash-btn:hover{background:#273046}.vins-dash-btn svg{color:#60a5fa}}' +
    '@media (max-width:560px){.vins-dash-btn{left:12px;bottom:12px;width:44px;height:44px;padding:0;justify-content:center}' +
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
    a.title = 'Go to Dashboard';
    a.setAttribute('aria-label', 'Go to Dashboard');
    a.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/>' +
      '<path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg><span>Dashboard</span>';
    document.body.appendChild(a);
  }

  if (document.body) add();
  else document.addEventListener('DOMContentLoaded', add);
})();
