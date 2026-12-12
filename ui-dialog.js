/* ============================================================================
   ui-dialog.js — in-page replacements for window.alert / window.confirm
   ============================================================================
   Native dialogs are jarring: they are chrome-styled rather than ours, they
   block the whole tab, they cannot be themed, and on some browsers they show
   the page's origin. These replacements are styled to match the platform, are
   non-blocking, and are keyboard and screen-reader accessible.

   API — both return a Promise, so callers must await or .then():

     uiAlert(message, opts)    -> Promise<void>       resolves when dismissed
     uiConfirm(message, opts)  -> Promise<boolean>    true = confirmed
     uiToast(message, opts)    -> void                brief, non-blocking note

   opts: { title, confirmText, cancelText, tone: 'default'|'danger'|'success' }

   IMPORTANT for callers: window.confirm() was synchronous, so any call site
   shaped like `if (!confirm(...)) return;` has to be restructured into the
   promise. Search for uiConfirm to see how each was converted.

   Self-contained: injects its own styles, needs no markup in the host page, and
   works standalone (no GSAP, no framework, no build step).
   ========================================================================== */
(function () {
  "use strict";

  if (window.uiAlert && window.uiConfirm) return;   // already loaded

  var STYLE_ID = "ui-dialog-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css = [
      /* Backdrop */
      '.uid-backdrop{position:fixed;inset:0;z-index:2147483000;display:flex;',
      'align-items:center;justify-content:center;padding:20px;',
      'background:rgba(4,4,10,0.62);backdrop-filter:blur(10px);',
      '-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity .18s ease;}',
      '.uid-backdrop.uid-open{opacity:1;}',

      /* Card */
      '.uid-card{width:100%;max-width:400px;border-radius:20px;padding:26px 24px 20px;',
      'background:linear-gradient(180deg,rgba(28,28,38,0.96),rgba(16,16,24,0.97));',
      'border:0.5px solid rgba(255,255,255,0.14);',
      'box-shadow:0 30px 80px -20px rgba(0,0,0,0.9);',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,system-ui,sans-serif;',
      'color:#f4f2fc;text-align:center;',
      'transform:translateY(10px) scale(.97);transition:transform .2s cubic-bezier(.2,.8,.2,1);}',
      '.uid-backdrop.uid-open .uid-card{transform:translateY(0) scale(1);}',

      /* Icon */
      '.uid-ico{width:46px;height:46px;border-radius:50%;margin:0 auto 14px;',
      'display:flex;align-items:center;justify-content:center;font-size:22px;line-height:1;',
      'background:rgba(53,224,255,0.12);border:0.5px solid rgba(53,224,255,0.3);}',
      '.uid-danger .uid-ico{background:rgba(255,93,108,0.12);border-color:rgba(255,93,108,0.32);}',
      '.uid-success .uid-ico{background:rgba(47,224,147,0.12);border-color:rgba(47,224,147,0.32);}',

      /* Text */
      '.uid-title{font-size:17px;font-weight:650;letter-spacing:-0.01em;margin:0 0 7px;}',
      '.uid-msg{font-size:13.6px;line-height:1.6;color:#a9a7c8;margin:0;white-space:pre-line;}',

      /* Buttons */
      '.uid-actions{display:flex;gap:9px;margin-top:22px;}',
      '.uid-btn{flex:1;font:inherit;font-size:13.5px;font-weight:600;padding:11px 16px;',
      'border-radius:11px;cursor:pointer;border:0.5px solid rgba(255,255,255,0.14);',
      'background:rgba(255,255,255,0.06);color:#f4f2fc;',
      'transition:opacity .18s ease,transform .18s ease;}',
      '.uid-btn:hover{opacity:.86;}.uid-btn:active{transform:scale(.975);}',
      '.uid-btn:focus-visible{outline:2px solid #35e0ff;outline-offset:2px;}',
      '.uid-btn-primary{background:linear-gradient(135deg,#9a5cff,#7c4dff);border-color:transparent;color:#fff;}',
      '.uid-danger .uid-btn-primary{background:linear-gradient(135deg,#ff5d6c,#e03e4d);}',
      '.uid-success .uid-btn-primary{background:linear-gradient(135deg,#2fe093,#12b877);color:#04231a;}',

      /* Toast */
      '.uid-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,18px);',
      'z-index:2147483001;max-width:min(90vw,420px);padding:12px 20px;border-radius:999px;',
      'background:rgba(14,14,22,0.95);border:0.5px solid rgba(255,255,255,0.16);',
      'backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);',
      'box-shadow:0 18px 50px -14px rgba(0,0,0,0.85);',
      'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,system-ui,sans-serif;',
      'font-size:13.2px;font-weight:550;color:#f4f2fc;text-align:center;',
      'opacity:0;transition:opacity .22s ease,transform .22s cubic-bezier(.2,.8,.2,1);}',
      '.uid-toast.uid-open{opacity:1;transform:translate(-50%,0);}',

      /* Respect reduced motion */
      '@media (prefers-reduced-motion:reduce){',
      '.uid-backdrop,.uid-card,.uid-toast{transition-duration:.001s !important;}}'
    ].join("");

    var el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = css;
    document.head.appendChild(el);
  }

  var FOCUSABLE = 'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])';

  /* Core builder. `kind` is "alert" or "confirm". */
  function open(kind, message, opts) {
    opts = opts || {};
    injectStyles();

    var tone = opts.tone || (kind === "confirm" ? "danger" : "default");
    var icon = opts.icon || (tone === "danger" ? "!" : tone === "success" ? "\u2713" : "i");
    var title = opts.title || (kind === "confirm" ? "Are you sure?" : "Heads up");

    // Where focus was, so it can be handed back on close.
    var previouslyFocused = document.activeElement;

    var backdrop = document.createElement("div");
    backdrop.className = "uid-backdrop uid-" + tone;

    var card = document.createElement("div");
    card.className = "uid-card";
    card.setAttribute("role", kind === "confirm" ? "alertdialog" : "dialog");
    card.setAttribute("aria-modal", "true");

    var titleId = "uid-t-" + Date.now();
    var msgId = "uid-m-" + Date.now();
    card.setAttribute("aria-labelledby", titleId);
    card.setAttribute("aria-describedby", msgId);

    var ico = document.createElement("div");
    ico.className = "uid-ico";
    ico.setAttribute("aria-hidden", "true");
    ico.textContent = icon;

    var h = document.createElement("p");
    h.className = "uid-title";
    h.id = titleId;
    h.textContent = title;

    var m = document.createElement("p");
    m.className = "uid-msg";
    m.id = msgId;
    m.textContent = String(message == null ? "" : message);

    var actions = document.createElement("div");
    actions.className = "uid-actions";

    var cancelBtn = null;
    if (kind === "confirm") {
      cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "uid-btn";
      cancelBtn.textContent = opts.cancelText || "Cancel";
      actions.appendChild(cancelBtn);
    }

    var okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "uid-btn uid-btn-primary";
    okBtn.textContent = opts.confirmText || (kind === "confirm" ? "Confirm" : "OK");
    actions.appendChild(okBtn);

    card.appendChild(ico);
    card.appendChild(h);
    card.appendChild(m);
    card.appendChild(actions);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);

    // Commit the closed state synchronously (reading offsetHeight forces a
    // reflow), then flip to open so the transition still animates. Deliberately
    // not requestAnimationFrame: that is throttled in background tabs, which
    // could leave the dialog invisible while still trapping focus.
    void backdrop.offsetHeight;
    backdrop.classList.add("uid-open");

    return new Promise(function (resolve) {
      var done = false;

      function close(result) {
        if (done) return;
        done = true;
        document.removeEventListener("keydown", onKey, true);
        backdrop.classList.remove("uid-open");
        var remove = function () { if (backdrop.parentNode) backdrop.remove(); };
        setTimeout(remove, 200);
        // Hand focus back to whatever opened the dialog.
        if (previouslyFocused && typeof previouslyFocused.focus === "function") {
          try { previouslyFocused.focus(); } catch (e) {}
        }
        resolve(result);
      }

      function onKey(e) {
        if (e.key === "Escape") {
          e.preventDefault(); e.stopPropagation();
          close(kind === "confirm" ? false : undefined);
        } else if (e.key === "Enter" && document.activeElement !== cancelBtn) {
          e.preventDefault(); e.stopPropagation();
          close(kind === "confirm" ? true : undefined);
        } else if (e.key === "Tab") {
          // Keep focus inside the dialog.
          var f = card.querySelectorAll(FOCUSABLE);
          if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }

      okBtn.addEventListener("click", function () { close(kind === "confirm" ? true : undefined); });
      if (cancelBtn) cancelBtn.addEventListener("click", function () { close(false); });
      // Clicking the backdrop cancels, matching the platform's other modals.
      backdrop.addEventListener("mousedown", function (e) {
        if (e.target === backdrop) close(kind === "confirm" ? false : undefined);
      });
      document.addEventListener("keydown", onKey, true);

      // Focus the safe option: Cancel for destructive confirms, OK otherwise.
      (cancelBtn || okBtn).focus();
    });
  }

  window.uiAlert = function (message, opts) { return open("alert", message, opts); };
  window.uiConfirm = function (message, opts) { return open("confirm", message, opts); };

  window.uiToast = function (message, opts) {
    opts = opts || {};
    injectStyles();
    var t = document.createElement("div");
    t.className = "uid-toast";
    t.setAttribute("role", "status");
    t.setAttribute("aria-live", "polite");
    t.textContent = String(message == null ? "" : message);
    document.body.appendChild(t);
    void t.offsetHeight;                 // see note above re: rAF throttling
    t.classList.add("uid-open");
    setTimeout(function () {
      t.classList.remove("uid-open");
      setTimeout(function () { if (t.parentNode) t.remove(); }, 250);
    }, opts.duration || 3200);
  };
})();
