/* ─────────────────────────────────────────────────────────────
   Vins Cloud — AI Agent Companion (mouse-follower widget)
   Drop-in, self-contained: injects its own CSS + markup + logic.
   Include on any page with:  <script src="/ai-agent-widget.js"></script>
   (adjust the src path depth as needed, e.g. "../ai-agent-widget.js")
   ───────────────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────────────
   Shared CSS dialogs (ui-dialog.js)

   This widget is included on ~96 pages, which makes it the cheapest place to
   guarantee the in-page dialog helpers exist everywhere — rather than adding a
   script tag to every one of those files. The path is derived from this script's
   own src, so it resolves correctly from the root, from aws/, and from
   veeratempquest/aws/ alike.

   Deliberately placed above the touch-device bail-out below: the cursor widget
   is pointless on touch, but the dialogs are not.
   ───────────────────────────────────────────────────────────── */
(function () {
  if (window.uiAlert && window.uiConfirm) return;         // already provided by the page
  if (window.__uiDialogLoading) return;
  window.__uiDialogLoading = true;

  var me = document.currentScript;
  if (!me) {
    var all = document.querySelectorAll('script[src*="ai-agent-widget.js"]');
    me = all[all.length - 1];
  }
  var base = me && me.src ? me.src.replace(/ai-agent-widget\.js.*$/, '') : '';

  var s = document.createElement('script');
  s.src = base + 'ui-dialog.js';
  s.defer = true;
  s.onerror = function () { console.warn('ui-dialog.js failed to load from ' + s.src); };
  document.head.appendChild(s);
})();

(function () {
  var isTouch = window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (isTouch) return; // no real cursor to trail on touch devices
  return; // Robot companion removed from Vins Cloud (dialog helpers above stay active)

  // ── Inject CSS (fixed, self-contained styling — deliberately NOT tied to the
  // host page's theme tokens, since 90+ pages use wildly different color
  // schemes and inheriting them caused low-contrast/unreadable bubbles) ──
  var style = document.createElement('style');
  style.id = 'ai-agent-styles';
  style.textContent = [
    '#ai-agent-trail { position: fixed; inset: 0; pointer-events: none; z-index: 499; }',
    '#ai-agent { position: fixed; top: 0; left: 0; width: 46px; height: 46px; pointer-events: none; z-index: 500; transform: translate(-50%,-50%); will-change: transform; }',
    '#ai-agent .agent-tilt { width: 100%; height: 100%; display: block; will-change: transform; }',
    '#ai-agent .agent-body { width: 100%; height: 100%; display: block; filter: drop-shadow(0 6px 14px rgba(0,113,227,0.4)); will-change: transform; }',
    '#ai-agent .agent-bob { will-change: transform; }',
    '#ai-agent .agent-tilt { position: relative; }',
    '#ai-agent .agent-robot { position: absolute; left: 50%; top: 50%; width: 52px; height: 52px; margin: -26px 0 0 -26px; }',
    '#ai-agent .agent-eye { animation: agentBlink 3.6s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }',
    '@keyframes agentBlink { 0%,90%,100% { transform: scaleY(1); } 95% { transform: scaleY(0.12); } }',
    '#ai-agent .agent-pupil { transition: transform 0.03s linear; }',
    '#ai-agent .agent-antenna-dot { animation: agentPulseDot 1.2s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }',
    '@keyframes agentPulseDot { 0%,100% { opacity: 0.55; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.15); } }',
    '#ai-agent-bubble { position: fixed; top: 0; left: 0; max-width: 230px; background: rgba(23,23,28,0.92); backdrop-filter: saturate(180%) blur(20px); -webkit-backdrop-filter: saturate(180%) blur(20px); border: 0.5px solid rgba(255,255,255,0.14); border-radius: 14px; box-shadow: 0 2px 6px rgba(0,0,0,0.25), 0 16px 40px rgba(0,0,0,0.45), 0 0 0 0.5px rgba(0,0,0,0.2); padding: 9px 12px 10px; pointer-events: none; z-index: 501; opacity: 0; transition: opacity 0.16s ease; }',
    '#ai-agent-bubble.agent-bubble-show { opacity: 1; }',
    '#ai-agent-bubble .agent-bubble-head { font-size: 10px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: #5ab2ff; margin-bottom: 3px; }',
    '#ai-agent-bubble .agent-bubble-text { font-size: 12px; font-weight: 500; line-height: 1.45; letter-spacing: -0.05px; color: #f2f2f5; min-height: 15px; }',
    '#ai-agent-bubble .agent-dots { display: inline-flex; align-items: center; gap: 4px; padding: 2px 0; }',
    '#ai-agent-bubble .agent-dots span { width: 5px; height: 5px; border-radius: 50%; background: #5ab2ff; opacity: 0.5; animation: agentDotsBounce 1.1s infinite; }',
    '#ai-agent-bubble .agent-dots span:nth-child(2) { animation-delay: .18s; }',
    '#ai-agent-bubble .agent-dots span:nth-child(3) { animation-delay: .36s; }',
    '@keyframes agentDotsBounce { 0%,100% { transform: translateY(0); opacity: 0.4; } 50% { transform: translateY(-3px); opacity: 1; } }',
    '#ai-agent-bubble::after { content: \'\'; position: absolute; left: var(--arrow-left, 16px); bottom: -6px; width: 12px; height: 12px; background: rgba(23,23,28,0.92); border-right: 0.5px solid rgba(255,255,255,0.14); border-bottom: 0.5px solid rgba(255,255,255,0.14); transform: rotate(45deg); }',
    '#ai-agent-bubble.agent-bubble-below::after { bottom: auto; top: -6px; border-right: none; border-bottom: none; border-left: 0.5px solid rgba(255,255,255,0.14); border-top: 0.5px solid rgba(255,255,255,0.14); }'
    ,
    '#ai-agent .agent-tears { position: absolute; inset: 0; pointer-events: none; display: none; }',
    '#ai-agent.agent-crying .agent-tears { display: block; }',
    '#ai-agent .agent-tears i { position: absolute; top: 50%; width: 5px; height: 7px; background: #7cc4ff; border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; box-shadow: 0 0 4px rgba(90,178,255,0.8); opacity: 0; animation: agentTear 0.9s ease-in infinite; }',
    '#ai-agent .agent-tears i:nth-child(1) { left: 28%; --tx: -9px; }',
    '#ai-agent .agent-tears i:nth-child(2) { left: 64%; --tx: 9px; animation-delay: .45s; }',
    '#ai-agent .agent-tears i:nth-child(3) { left: 30%; --tx: -14px; animation-delay: .3s; }',
    '#ai-agent .agent-tears i:nth-child(4) { left: 62%; --tx: 14px; animation-delay: .75s; }',
    '@keyframes agentTear { 0% { opacity: 0; transform: translate(0,0) scale(.5); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--tx),30px) scale(1.1); } }',
    '#ai-agent.agent-crying .agent-tilt { animation: agentSob .45s ease-in-out infinite; }',
    '@keyframes agentSob { 0%,100% { transform: translateY(0) rotate(0); } 25% { transform: translateY(1.5px) rotate(-4deg); } 75% { transform: translateY(1.5px) rotate(4deg); } }',
    '#ai-agent .agent-cry-face, #ai-agent .agent-play-face { display: none; }',
    '#ai-agent.agent-crying .agent-cry-face, #ai-agent.agent-playing .agent-play-face { display: inline; }',
    '#ai-agent.agent-crying .agent-eye { animation: none; transform: scaleY(0.55); }',
    '.agent-heart { position: fixed; z-index: 501; pointer-events: none; font-size: 14px; line-height: 1; animation: agentHeart 1.1s ease-out forwards; }',
    '@keyframes agentHeart { 0% { opacity: 0; transform: translate(-50%,-50%) scale(.4); } 20% { opacity: 1; transform: translate(-50%,-70%) scale(1.1); } 100% { opacity: 0; transform: translate(calc(-50% + var(--dx)),-260%) scale(.8) rotate(var(--r)); } }',
    '@media (prefers-reduced-motion: reduce) { #ai-agent.agent-crying .agent-tilt, .agent-heart { animation: none; } }'
  ].join('\n');
  document.head.appendChild(style);

  function init() {
    var AGENT_WORKER_URL = 'https://twilight-bread-fbaa.cloudgcp08.workers.dev/';
    var knowledgeCache = {};

    // Trail canvas (comet particles), sits just beneath the agent
    var trailCanvas = document.createElement('canvas');
    trailCanvas.id = 'ai-agent-trail';
    document.body.appendChild(trailCanvas);
    var tctx = trailCanvas.getContext('2d');
    function resizeTrail(){ trailCanvas.width = window.innerWidth; trailCanvas.height = window.innerHeight; }
    resizeTrail();
    window.addEventListener('resize', resizeTrail);

    var agent = document.createElement('div');
    agent.id = 'ai-agent';
    agent.innerHTML =
      '<div class="agent-tilt">' +
        '<svg class="agent-body agent-bob" viewBox="0 0 46 46" xmlns="http://www.w3.org/2000/svg">' +
          '<defs>' +
            '<linearGradient id="agentGrad" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#5ab2ff"/>' +
              '<stop offset="100%" stop-color="#0071e3"/>' +
            '</linearGradient>' +
          '</defs>' +
          '<line x1="23" y1="10" x2="23" y2="3" stroke="url(#agentGrad)" stroke-width="2" stroke-linecap="round"/>' +
          '<circle class="agent-antenna-dot" cx="23" cy="3" r="2.6" fill="#5ab2ff"/>' +
          '<rect x="7" y="10" width="32" height="26" rx="12" fill="url(#agentGrad)"/>' +
          '<rect x="12" y="16" width="22" height="14" rx="7" fill="rgba(255,255,255,0.92)"/>' +
          '<ellipse class="agent-eye" cx="18.5" cy="23" rx="2.6" ry="3.2" fill="rgba(255,255,255,0.98)" stroke="rgba(0,113,227,0.25)" stroke-width="0.5"/>' +
          '<ellipse class="agent-eye" cx="27.5" cy="23" rx="2.6" ry="3.2" fill="rgba(255,255,255,0.98)" stroke="rgba(0,113,227,0.25)" stroke-width="0.5"/>' +
          '<circle class="agent-pupil" id="agent-pupil-l" cx="18.5" cy="23" r="1.3" fill="#0071e3"/>' +
          '<circle class="agent-pupil" id="agent-pupil-r" cx="27.5" cy="23" r="1.3" fill="#0071e3"/>' +
          '<path class="agent-cry-face" d="M14.5 18.6l5-1.6M31.5 18.6l-5-1.6" stroke="#0071e3" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
          '<path class="agent-cry-face" d="M19 34.4q4-3.2 8 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
          '<path class="agent-play-face" d="M18.6 32q4.4 3.4 8.8 0" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/>' +
        '</svg>' +
        '<span class="agent-tears"><i></i><i></i><i></i><i></i></span>' +
      '</div>';
    document.body.appendChild(agent);
    var tiltEl = agent.querySelector('.agent-tilt');
    var bobEl = agent.querySelector('.agent-bob');
    var pupilL = agent.querySelector('#agent-pupil-l');
    var pupilR = agent.querySelector('#agent-pupil-r');

    // ── Custom agent look ──
    // Each student picks their agent in Dashboard → Profile. The choice lives on
    // their account (veeraUsers/{uid}.agent), never in the browser; this only
    // reads it. On the dashboard the page pushes changes live through the
    // 'veera-agent-change' event instead.
    var ACCOUNT_CONFIG = {
      apiKey: "AIzaSyCnuw9gryQYmk3SXVyJyw9piH5VpuapDj4",
      authDomain: "veera730pmoffline.firebaseapp.com",
      projectId: "veera730pmoffline",
      storageBucket: "veera730pmoffline.firebasestorage.app",
      messagingSenderId: "302438121216",
      appId: "1:302438121216:web:bb010db38d4225d656bde5",
      measurementId: "G-624V2DN4F8"
    };
    var FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/12.15.0/';
    var ROBOT_SHAPES = ['rectangle', 'square', 'circle', 'hexagon'];
    var widgetScript = document.currentScript || document.querySelector('script[src*="ai-agent-widget.js"]');
    var widgetBase = widgetScript && widgetScript.src ? widgetScript.src.replace(/ai-agent-widget\.js.*$/, '') : '';
    var svgBody = agent.querySelector('.agent-body');
    var robotHost = null, robot = null, robotState = 'idle', speakTimer = null;
    var agentChoice = null, gotLiveChoice = false;

    // Stay hidden until we know which agent this student picked, so the classic
    // one never flashes before their robot. Falls back to classic after 4s.
    agent.style.visibility = 'hidden';
    function revealAgent(){ agent.style.visibility = ''; }
    setTimeout(revealAgent, 4000);

    function loadRobotAgent(){
      if (window.RobotAgent) return Promise.resolve(window.RobotAgent);
      if (!window.__robotAgentPromise) {
        window.__robotAgentPromise = new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = widgetBase + 'robot-agent.js';
          s.onload = function () { window.RobotAgent ? resolve(window.RobotAgent) : reject(new Error('robot-agent.js loaded without RobotAgent')); };
          s.onerror = function () { window.__robotAgentPromise = null; reject(new Error('robot-agent.js failed to load from ' + s.src)); };
          document.head.appendChild(s);
        });
      }
      return window.__robotAgentPromise;
    }

    function cleanChoice(c){
      c = c || {};
      return {
        kind: c.kind === 'robot' ? 'robot' : 'classic',
        shape: ROBOT_SHAPES.indexOf(c.shape) > -1 ? c.shape : 'rectangle',
        color: /^#[0-9a-f]{6}$/i.test(c.color || '') ? c.color : '#2b49a3'
      };
    }

    function applyAgent(choice){
      agentChoice = cleanChoice(choice);
      if (agentChoice.kind !== 'robot') {
        if (robotHost) robotHost.style.display = 'none';
        svgBody.style.display = '';
        revealAgent();
        return;
      }
      loadRobotAgent().then(function (lib) {
        if (agentChoice.kind !== 'robot') return;   // switched back while loading
        if (!robotHost) {
          robotHost = document.createElement('div');
          robotHost.className = 'agent-robot';
          tiltEl.appendChild(robotHost);
        }
        var props = { shape: agentChoice.shape, color: agentChoice.color, state: robotState, size: 52, floorShadow: false, 'aria-hidden': true };
        if (robot) robot.update(props); else robot = lib.mount(robotHost, props);
        robotHost.style.display = '';
        svgBody.style.display = 'none';
        revealAgent();
      }).catch(function (err) {
        console.warn('Custom agent unavailable, keeping the classic one:', err);
        revealAgent();
      });
    }

    // What the robot shows, most important first: sad while the mouse heads out
    // of the top of the window (towards closing the tab), asleep after a while
    // with no input, happy for a moment after a click, then whatever the tip
    // bubble is doing (thinking / speaking / idle).
    var SLEEP_AFTER_MS = 20000;
    var FLASH_MS = 1600;
    var talkState = 'idle', leaving = false, asleep = false;
    var flashState = 'happy', flashUntil = 0, flashTimer = null, sleepTimer = null;

    function refreshRobotState(){
      var s = leaving ? 'sad'
        : Date.now() < flashUntil ? flashState
        : asleep ? 'sleeping'
        : talkState;
      if (s === robotState) return;
      robotState = s;
      if (robot) robot.update({ state: s });
    }
    function setRobotState(s){ talkState = s; refreshRobotState(); }

    function wake(){
      clearTimeout(sleepTimer);
      sleepTimer = setTimeout(function () { asleep = true; refreshRobotState(); }, SLEEP_AFTER_MS);
      if (asleep) { asleep = false; refreshRobotState(); }
    }
    ['mousemove', 'keydown', 'scroll', 'wheel', 'pointerdown', 'touchstart'].forEach(function (ev) {
      document.addEventListener(ev, wake, { passive: true, capture: true });
    });
    wake();

    // A short reaction: happy on a click, sad when a popup is closed or a quiz
    // answer comes back wrong.
    function flash(state, ms){
      flashState = state;
      flashUntil = Date.now() + (ms || FLASH_MS);
      clearTimeout(flashTimer);
      flashTimer = setTimeout(refreshRobotState, (ms || FLASH_MS) + 50);
      refreshRobotState();
    }

    var CLOSE_SELECTOR = '[class*="close"], [id*="close"], [aria-label*="close" i], [aria-label*="dismiss" i], [title*="close" i], [data-dismiss], [data-bs-dismiss]';
    var CLOSE_WORDS = /^(✕|×|✖|x|close|cancel|later|maybe later|not now|no thanks|dismiss|skip)$/i;
    function closesPopup(e){
      var t = e.target;
      if (!(t instanceof Element) || agentOwned(t)) return false;
      if (t.closest(CLOSE_SELECTOR)) return true;
      var btn = t.closest('button, a, [role="button"]');
      if (btn && CLOSE_WORDS.test((btn.textContent || '').trim())) return true;
      /* a click on the dim backdrop itself, outside the popup's card */
      var cls = typeof t.className === 'string' ? t.className : '';
      return /overlay|backdrop/i.test(cls + ' ' + t.id) && getComputedStyle(t).position === 'fixed';
    }

    var WRONG_SELECTOR = '.wrong-ans, .wrong';
    document.addEventListener('click', function (e) {
      if (closesPopup(e)) { flash('sad', 2000); return; }
      flash('happy');
      /* quiz pages mark a wrong pick by adding .wrong / .wrong-ans as they re-render */
      var wrongBefore = document.querySelectorAll(WRONG_SELECTOR).length;
      setTimeout(function () {
        if (document.querySelectorAll(WRONG_SELECTOR).length > wrongBefore) flash('sad', 2200);
      }, 80);
    }, true);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') flash('sad', 2000);
    }, true);

    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 0) { leaving = true; refreshRobotState(); }
    });
    document.addEventListener('mousemove', function () {
      if (leaving) { leaving = false; refreshRobotState(); }
    }, { passive: true });
    window.addEventListener('beforeunload', function () { leaving = true; refreshRobotState(); });

    // Dashboard only: the agent cries whenever the mouse leaves the page and,
    // when it comes back, plays a happy loop around the cursor for a moment.
    var PLAY_PAGE = /\/dashboard(\.html)?\/?$/i.test(location.pathname);
    var crying = false, playUntil = 0, playPhase = 0, PLAY_MS = 3200;
    function heart(){
      var h = document.createElement('span');
      h.className = 'agent-heart';
      h.textContent = ['\uD83D\uDC99', '\u2728', '\uD83D\uDC96', '\u2B50'][Math.floor(Math.random() * 4)];
      h.style.left = agentX + 'px';
      h.style.top = agentY + 'px';
      h.style.setProperty('--dx', (Math.random() * 30 - 15).toFixed(0) + 'px');
      h.style.setProperty('--r', (Math.random() * 60 - 30).toFixed(0) + 'deg');
      document.body.appendChild(h);
      setTimeout(function () { h.remove(); }, 1150);
    }
    if (PLAY_PAGE) {
      document.documentElement.addEventListener('mouseleave', function () {
        crying = true; leaving = true; playUntil = 0;
        agent.classList.remove('agent-playing');
        agent.classList.add('agent-crying');
        refreshRobotState();
      });
      document.documentElement.addEventListener('mouseenter', function (e) {
        if (!crying) return;
        crying = false; leaving = false;
        agent.classList.remove('agent-crying');
        mouseX = e.clientX; mouseY = e.clientY;
        playPhase = Math.atan2(agentY - mouseY, agentX - mouseX);
        playUntil = performance.now() + PLAY_MS;
        agent.classList.add('agent-playing');
        flash('happy', PLAY_MS);
      });
    }
    function speakBriefly(){
      clearTimeout(speakTimer);
      setRobotState('speaking');
      speakTimer = setTimeout(function () { setRobotState('idle'); }, 2200);
    }

    window.addEventListener('veera-agent-change', function (e) {
      gotLiveChoice = true;
      applyAgent(e.detail);
    });

    // Read-only: reuses the page's own Firebase app for this batch if it has one,
    // otherwise starts one from the same config login.html uses, picks up the
    // session login.html established, and fetches just the `agent` field.
    function readAgentFromAccount(){
      if (window.location.protocol === 'file:') return revealAgent();
      Promise.all([
        import(FIREBASE_SDK + 'firebase-app.js'),
        import(FIREBASE_SDK + 'firebase-auth.js')
      ]).then(function (mods) {
        var appMod = mods[0], authMod = mods[1];
        var apps = appMod.getApps();
        var app = apps.filter(function (a) { return a.options && a.options.projectId === ACCOUNT_CONFIG.projectId; })[0];
        if (!app) {
          if (apps.some(function (a) { return a.name === '[DEFAULT]'; })) return revealAgent();  // page's default app is another project
          app = appMod.initializeApp(ACCOUNT_CONFIG);
        }
        var unsub = authMod.onAuthStateChanged(authMod.getAuth(app), function (user) {
          unsub();
          if (!user) return revealAgent();
          user.getIdToken().then(function (token) {
            return fetch('https://firestore.googleapis.com/v1/projects/' + ACCOUNT_CONFIG.projectId +
              '/databases/(default)/documents/veeraUsers/' + encodeURIComponent(user.uid) + '?mask.fieldPaths=agent',
              { headers: { Authorization: 'Bearer ' + token } });
          }).then(function (r) { return r.ok ? r.json() : null; })
          .then(function (docJson) {
            var f = docJson && docJson.fields && docJson.fields.agent && docJson.fields.agent.mapValue && docJson.fields.agent.mapValue.fields;
            if (gotLiveChoice) return;
            if (!f) return revealAgent();
            var str = function (k) { return f[k] && f[k].stringValue; };
            applyAgent({ kind: str('kind'), shape: str('shape'), color: str('color') });
          }).catch(function (err) { console.warn('Could not read your agent choice:', err); revealAgent(); });
        });
      }).catch(function (err) { console.warn('Could not read your agent choice:', err); revealAgent(); });
    }
    if (document.readyState === 'complete') readAgentFromAccount();
    else window.addEventListener('load', readAgentFromAccount);

    var bubble = document.createElement('div');
    bubble.id = 'ai-agent-bubble';
    bubble.innerHTML = '<div class="agent-bubble-text"></div>';
    document.body.appendChild(bubble);
    var bubbleText = bubble.querySelector('.agent-bubble-text');

    var mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    var agentX = mouseX, agentY = mouseY;
    var velX = 0, velY = 0;
    var trail = [];
    var reqToken = 0;
    var walkIntensity = 0;
    var bobPhase = 0;
    var lastTime = null;
    var pupilX = 0, pupilY = 0;

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function showThinking(){
      clearTimeout(speakTimer);
      setRobotState('thinking');
      bubbleText.innerHTML = '<span class="agent-dots"><span></span><span></span><span></span></span>';
    }

    var pageTitle = (document.title || 'this page').trim();

    function askAgent(label, fallback, cacheKey, myToken){
      var prompt = 'In one short, friendly sentence (max 18 words), explain what the "' + label +
        '" element does on a cloud/DevOps learning page titled "' + pageTitle +
        '" (part of Vins Cloud). No preamble, just the sentence.';
      fetch(AGENT_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          max_tokens: 60,
          messages: [
            { role: 'system', content: 'You are a concise, friendly onboarding guide inside a cloud engineering learning site.' },
            { role: 'user', content: prompt }
          ]
        })
      })
      .then(function(r){ if(!r.ok) throw new Error('bad status'); return r.json(); })
      .then(function(data){
        var text = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
        if (!text) throw new Error('empty');
        knowledgeCache[cacheKey] = text;
        if (myToken === reqToken) { bubbleText.textContent = text; speakBriefly(); }
      })
      .catch(function(){
        knowledgeCache[cacheKey] = fallback;
        if (myToken === reqToken) { bubbleText.textContent = fallback; speakBriefly(); }
      });
    }

    // ── Auto-detect anything hoverable/meaningful, site-wide ──
    // Event delegation so it also catches elements added dynamically
    // later (quiz options, rendered cards, etc.), not just ones
    // present at page load.
    var HOVER_SELECTOR = [
      'a[href]', 'button', 'input', 'select', 'textarea', 'label',
      '[onclick]', '[role="button"]', '[role="tab"]', '[tabindex]',
      '.card', '.option', '.quiz-option', '.nav-item', '.btn'
    ].join(', ');

    function agentOwned(el){
      return !!el.closest('#ai-agent, #ai-agent-bubble, #ai-agent-trail');
    }

    function shortLabel(str, max){
      str = (str || '').trim().replace(/\s+/g, ' ');
      if (str.length > max) str = str.slice(0, max).trim() + '…';
      return str;
    }

    // Turns a raw href like "aws-1/veeraws1.html" or "https://youtube.com/..."
    // into a clean, spoken-friendly name — never shows file paths or .html.
    function friendlyDestination(href){
      if (!href) return 'another section';
      try {
        if (/^https?:\/\//i.test(href)) {
          var host = href.replace(/^https?:\/\//i, '').split('/')[0].replace(/^www\./i, '');
          return host || 'an external site';
        }
        var clean = href.split('#')[0].split('?')[0];
        var last = clean.split('/').filter(Boolean).pop() || '';
        last = last.replace(/\.(html?|php)$/i, '').replace(/[-_]+/g, ' ').trim();
        if (!last) return 'another section';
        last = last.replace(/\w\S*/g, function(t){ return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); });
        return last;
      } catch (e) {
        return 'another section';
      }
    }

    function humanizeClassName(el){
      var GENERIC = { active:1, selected:1, show:1, shown:1, hide:1, hidden:1, disabled:1,
        focus:1, hover:1, current:1, small:1, large:1, container:1, wrapper:1, item:1 };
      var classes = (el.className && el.className.baseVal !== undefined) ? [] :
        (el.className || '').split(/\s+/).filter(Boolean);
      for (var i = 0; i < classes.length; i++) {
        var c = classes[i].toLowerCase();
        if (GENERIC[c]) continue;
        var words = c.replace(/[-_]+/g, ' ').trim();
        if (words) {
          return words.replace(/\w\S*/g, function(t){ return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); });
        }
      }
      return '';
    }

    // Some elements only carry an id (no class, no text) — e.g. a lone
    // icon/avatar div. Use it too, but skip ids that look auto-generated
    // (long hashes/numbers) since those aren't meaningful words.
    function humanizeId(el){
      var id = el.id || '';
      if (!id || id.length > 24 || /\d{4,}/.test(id)) return '';
      var words = id.replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
      if (!words) return '';
      return words.replace(/\w\S*/g, function(t){ return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); });
    }

    // Last resort: name it after its image file, e.g. "cat-mascot.png" -> "Cat Mascot".
    function labelFromImageSrc(el){
      var isImg = el.tagName && el.tagName.toLowerCase() === 'img';
      var img = isImg ? el : (el.querySelector && el.querySelector('img'));
      var src = img && img.getAttribute && img.getAttribute('src');
      if (!src) return '';
      try {
        var clean = src.split('#')[0].split('?')[0];
        var last = clean.split('/').filter(Boolean).pop() || '';
        last = last.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
        if (!last) return '';
        return last.replace(/\w\S*/g, function(t){ return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase(); });
      } catch (e) { return ''; }
    }

    function describeElement(el){
      var explicitTip = el.getAttribute('data-tip');
      var explicitLabel = el.getAttribute('data-label');
      var nestedImg = el.querySelector && el.querySelector('img[alt]');
      var nestedSvgTitle = el.querySelector && el.querySelector('svg title');
      var text = explicitLabel || el.getAttribute('aria-label') || el.getAttribute('title') ||
        el.getAttribute('placeholder') || el.getAttribute('alt') ||
        (el.textContent || '').trim() ||
        (nestedImg && nestedImg.getAttribute('alt')) ||
        (nestedSvgTitle && nestedSvgTitle.textContent) ||
        humanizeClassName(el) || humanizeId(el) || labelFromImageSrc(el) || '';
      var label = shortLabel(text, 60) || (el.tagName ? el.tagName.toLowerCase() : 'this');

      var fallback = explicitTip;
      if (!fallback) {
        var tag = el.tagName.toLowerCase();
        if (tag === 'a' && el.href) {
          fallback = 'Link — opens the ' + friendlyDestination(el.getAttribute('href')) + ' page.';
        } else if (tag === 'input' || tag === 'textarea' || tag === 'select') {
          fallback = 'Input field — enter or choose "' + label + '" here.';
        } else if (el.classList.contains('option') || el.classList.contains('quiz-option')) {
          fallback = 'A selectable answer option for this question.';
        } else if (el.classList.contains('card')) {
          fallback = 'A clickable card — tap it to open that section.';
        } else if (label && label !== tag) {
          fallback = '"' + label + '" — click to use it.';
        } else {
          fallback = 'A ' + tag + ' element here — click to see what it does.';
        }
      }
      return { label: label, fallback: fallback };
    }

    var currentHoverEl = null;
    // fetch() to an external API from a file:// page is reliably blocked by
    // CORS in most browsers, so skip the network round-trip entirely here —
    // it would just fail after a delay and fall back anyway.
    var isFileProtocol = window.location.protocol === 'file:';

    document.addEventListener('mouseover', function(e){
      var el = e.target.closest(HOVER_SELECTOR);
      if (!el || agentOwned(el) || el === currentHoverEl) return;
      currentHoverEl = el;

      reqToken++;
      var myToken = reqToken;
      var info = describeElement(el);
      var cacheKey = pageTitle + '::' + info.label;

      bubble.classList.add('agent-bubble-show');
      if (knowledgeCache[cacheKey]) {
        bubbleText.textContent = knowledgeCache[cacheKey];
        speakBriefly();
      } else if (isFileProtocol) {
        knowledgeCache[cacheKey] = info.fallback;
        bubbleText.textContent = info.fallback;
        speakBriefly();
      } else {
        showThinking();
        askAgent(info.label, info.fallback, cacheKey, myToken);
      }
    });

    document.addEventListener('mouseout', function(e){
      var el = e.target.closest(HOVER_SELECTOR);
      if (!el || el !== currentHoverEl) return;
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      currentHoverEl = null;
      reqToken++;
      bubble.classList.remove('agent-bubble-show');
      clearTimeout(speakTimer);
      setRobotState('idle');
    });

    var EASE = 0.16;
    var LAG_X = -26;
    var LAG_Y = 22;
    var MOVE_ON = 0.55;
    var MOVE_OFF = 0.12;
    var WALK_BLEND = 0.045;
    var EDGE_MARGIN = 32;

    var BOB_FREQ_IDLE = (Math.PI * 2) / 2.4;
    var BOB_FREQ_WALK = (Math.PI * 2) / 0.4;
    var BOB_AMP_IDLE = 2;
    var BOB_AMP_WALK = 4;
    var BOB_ROT_WALK = 5;

    function tick(ts){
      var dt = lastTime ? Math.min(2, (ts - lastTime) / (1000 / 60)) : 1;
      lastTime = ts;

      var offX = LAG_X, offY = LAG_Y;
      if (playUntil) {
        if (ts >= playUntil) { playUntil = 0; agent.classList.remove('agent-playing'); }
        else {
          // loop-the-loop around the cursor, with little hops and hearts
          playPhase += 0.12 * dt;
          var r = 40 + 10 * Math.sin(playPhase * 2.5);
          offX = Math.cos(playPhase) * r;
          offY = Math.sin(playPhase) * r * 0.8 - Math.abs(Math.sin(playPhase * 3)) * 8;
          if (Math.random() < 0.07 * dt) heart();
        }
      }
      var targetX = Math.min(window.innerWidth - EDGE_MARGIN, Math.max(EDGE_MARGIN, mouseX + offX));
      var targetY = Math.min(window.innerHeight - EDGE_MARGIN, Math.max(EDGE_MARGIN, mouseY + offY));

      var prevX = agentX, prevY = agentY;
      var f = 1 - Math.pow(1 - EASE, dt);
      agentX += (targetX - agentX) * f;
      agentY += (targetY - agentY) * f;
      velX = agentX - prevX;
      velY = agentY - prevY;

      var speed = Math.sqrt(velX * velX + velY * velY) / Math.max(dt, 0.0001);

      var walkTarget = walkIntensity;
      if (speed > MOVE_ON) walkTarget = 1;
      else if (speed < MOVE_OFF) walkTarget = 0;
      walkIntensity += (walkTarget - walkIntensity) * Math.min(1, WALK_BLEND * dt);

      var bank = Math.max(-10, Math.min(10, velX * 1.6 * walkIntensity));
      var stretch = Math.min(0.1, speed * 0.008) * walkIntensity;
      tiltEl.style.transform = 'rotate(' + bank + 'deg) scale(' + (1 + stretch) + ',' + (1 - stretch * 0.6) + ')';

      var freq = BOB_FREQ_IDLE + (BOB_FREQ_WALK - BOB_FREQ_IDLE) * walkIntensity;
      bobPhase += freq * (dt / 60);
      var amp = BOB_AMP_IDLE + (BOB_AMP_WALK - BOB_AMP_IDLE) * walkIntensity;
      var bobY = -amp * (0.5 - 0.5 * Math.cos(bobPhase));
      var bobRot = -BOB_ROT_WALK * walkIntensity * (0.5 - 0.5 * Math.cos(bobPhase));
      bobEl.style.transform = 'translateY(' + bobY.toFixed(2) + 'px) rotate(' + bobRot.toFixed(2) + 'deg)';

      var dx = mouseX - agentX, dy = mouseY - agentY;
      var dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      if (crying) { dx = 0; dy = 1; dist = 1; }   // look down while crying
      pupilX += ((dx / dist) * 1.1 - pupilX) * Math.min(1, 0.2 * dt);
      pupilY += ((dy / dist) * 1.1 - pupilY) * Math.min(1, 0.2 * dt);
      pupilL.setAttribute('transform', 'translate(' + pupilX.toFixed(2) + ',' + pupilY.toFixed(2) + ')');
      pupilR.setAttribute('transform', 'translate(' + pupilX.toFixed(2) + ',' + pupilY.toFixed(2) + ')');

      agent.style.transform = 'translate(' + agentX + 'px,' + agentY + 'px) translate(-50%,-50%)';

      if (bubble.classList.contains('agent-bubble-show')) {
        var VMARGIN = 10, GAP = 44, GAP_BELOW = 31, ARROW_PAD = 16;
        var bw = bubble.offsetWidth, bh = bubble.offsetHeight;
        var placeBelow = (agentY - GAP - bh) < VMARGIN;
        var bTop = placeBelow ? (agentY + GAP_BELOW) : (agentY - GAP - bh);
        bTop = Math.max(VMARGIN, Math.min(window.innerHeight - bh - VMARGIN, bTop));
        var bLeft = agentX - bw / 2;
        bLeft = Math.max(VMARGIN, Math.min(window.innerWidth - bw - VMARGIN, bLeft));
        var arrowLeft = Math.max(ARROW_PAD, Math.min(bw - ARROW_PAD, agentX - bLeft));
        bubble.style.transform = 'translate(' + bLeft + 'px,' + bTop + 'px)';
        bubble.style.setProperty('--arrow-left', arrowLeft + 'px');
        bubble.classList.toggle('agent-bubble-below', placeBelow);
      }

      if (walkIntensity > 0.05) {
        trail.push({ x: agentX, y: agentY, life: walkIntensity });
        if (trail.length > 16) trail.shift();
      }
      tctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      for (var i = 0; i < trail.length; i++) {
        var p = trail[i];
        p.life -= 0.09 * dt;
        if (p.life <= 0) continue;
        tctx.beginPath();
        tctx.arc(p.x, p.y, 2.6 * p.life, 0, Math.PI * 2);
        tctx.fillStyle = 'rgba(0,113,227,' + (p.life * 0.3) + ')';
        tctx.fill();
      }
      trail = trail.filter(function(p){ return p.life > 0; });

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


/* ─────────────────────────────────────────────────────────────
   Vins Cloud — Site-wide Activity Tracker
   Logs every page the student opens and how long they stay, to
   veeraUsers/{uid}/appUsage/history on the login project.
   Also runs the single-device login guard (see guardSession below),
   which force-signs-out this device if the account gets logged in
   elsewhere.
   Self-contained: loads its own Firebase (compat) if not present.
   Included automatically on every page that loads this widget.
   ───────────────────────────────────────────────────────────── */
(function () {
  var LOGIN_CONFIG = {
    apiKey: "AIzaSyDEL2RpEcnaUHpJjRcmBYGE5d3cT_EzMD4",
    authDomain: "veera730amonline.firebaseapp.com",
    projectId: "veera730amonline",
    storageBucket: "veera730amonline.firebasestorage.app",
    messagingSenderId: "618070147836",
    appId: "1:618070147836:web:08b9c7905ab7294aa40d79"
  };

  // ── Friendly name + category for the current page ──
  function pageInfo() {
    var path = (location.pathname || '').toLowerCase();
    var file = path.split('/').pop() || 'index.html';
    var title = (document.title || '').split('·')[0].split('|')[0].split('—')[0].trim();

    var category = 'Other';
    if (path.indexOf('/aws-devops/') > -1 || file.indexOf('test-') === 0 || file.indexOf('-test') > -1 || path.indexOf('overall-test') > -1) category = 'Tests';
    else if (path.indexOf('/aws/') > -1 || file.indexOf('aws') > -1) category = 'AWS';
    else if (path.indexOf('/devops/') > -1) category = 'DevOps';
    else if (file.indexOf('git') > -1) category = 'Git';
    else if (file.indexOf('dashboard') > -1 || file.indexOf('demo') > -1) category = 'Dashboard';
    else if (file.indexOf('analytic') > -1) category = 'Analytics';
    else if (file.indexOf('dailytask') > -1 || file.indexOf('hand-on') > -1) category = 'Tasks';
    else if (file.indexOf('note') > -1 || file.indexOf('certif') > -1 || file.indexOf('policy') > -1) category = 'Notes';

    var name = title;
    if (!name || name.length < 2) {
      name = file.replace(/\.html?$/,'').replace(/[-_]/g,' ').replace(/\b\w/g, function(c){ return c.toUpperCase(); });
    }
    return { name: name, category: category, path: path, file: file };
  }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  async function ensureFirebase() {
    if (window.firebase && window.firebase.firestore) return window.firebase;
    if (!(window.firebase && window.firebase.apps)) {
      await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
    }
    await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js');
    return window.firebase;
  }

  /* ── Single-device login guard ─────────────────────────────────────
     Kept fully separate from the usage-tracker's own app resolution
     below (which may land on a secondary app pointed at the shared
     veera730amonline project). This piece always reads the DEFAULT
     Firebase app instead — i.e. whichever per-batch login project
     (veera730amoffline, veera900offline, etc.) the host page itself
     already initialized as default, exactly the app every page's own
     auth/session code runs under.

     login.html mints a fresh session id on every successful login and
     stamps it onto veeraUsers/{uid}.activeSessionId in Firestore. This
     listens to that same doc live and force-signs this device out the
     moment it sees a session id that isn't its own — i.e. the account
     was just logged in somewhere else. Pages can override the redirect
     target by setting window.VEERA_LOGIN_PATH before this script loads;
     it defaults to 'login.html'. ───────────────────────────────────── */
  function waitForDefaultApp(fb, timeoutMs) {
    return new Promise(function (resolve) {
      var started = Date.now();
      (function poll() {
        var def = fb.apps && fb.apps.filter(function (a) { return a.name === '[DEFAULT]'; })[0];
        if (def) return resolve(def);
        if (Date.now() - started > timeoutMs) return resolve(null);
        setTimeout(poll, 200);
      })();
    });
  }

  async function guardSession(fb) {
    var defaultApp = await waitForDefaultApp(fb, 8000);
    if (!defaultApp) return; // no per-batch login app on this page — nothing to guard

    var auth = fb.auth(defaultApp);
    var db = fb.firestore(defaultApp);
    var unsub = null;

    auth.onAuthStateChanged(function (user) {
      if (unsub) { unsub(); unsub = null; }
      if (!user) return;

      var mySessionId = localStorage.getItem('veeraSessionId');
      // No local session id means this tab never went through the
      // session-stamping login flow — don't guess, just skip enforcement.
      if (!mySessionId) return;

      unsub = db.collection('veeraUsers').doc(user.uid).onSnapshot(function (snap) {
        var data = snap.data();
        if (!data || !data.activeSessionId) return;         // nothing stamped yet
        if (data.activeSessionId === mySessionId) return;    // still the active device

        if (unsub) { unsub(); unsub = null; }
        var label = data.activeDeviceLabel || 'another device';
        auth.signOut().catch(function () {}).finally(function () {
          localStorage.removeItem('veeraSessionId');
          var go = function () { window.location.href = window.VEERA_LOGIN_PATH || 'login.html'; };
          var msg = 'You were signed out because your account was logged in on ' + label + '.';
          if (typeof window.uiAlert === 'function') {
            // Wait for acknowledgement before redirecting, the way the blocking
            // alert() used to.
            window.uiAlert(msg, { title: 'Signed out', tone: 'danger', confirmText: 'Sign in again' }).then(go);
          } else {
            go();   // dialogs unavailable — do not fall back to a native popup
          }
        });
      }, function (err) {
        console.warn('sessionGuard listener error (non-fatal):', err);
      });
    });
  }

  async function start() {
    var fb;
    try { fb = await ensureFirebase(); } catch (e) { return; }
    if (!fb) return;

    guardSession(fb); // fire-and-forget — must never block/delay usage tracking below

    var app;
    try {
      app = fb.apps && fb.apps.length
        ? (fb.apps.find(function(a){ return a.options && a.options.projectId === 'veera730amonline'; }) || fb.initializeApp(LOGIN_CONFIG, 'usagetracker'))
        : fb.initializeApp(LOGIN_CONFIG);
    } catch (e) {
      try { app = fb.initializeApp(LOGIN_CONFIG, 'usagetracker2'); } catch (e2) { return; }
    }

    var auth = fb.auth(app);
    var db = fb.firestore(app);

    auth.onAuthStateChanged(function (user) {
      if (!user) return;          // only track signed-in students
      saveName(db, user);
      track(db, user);
    });
  }

  // Stamps the student's display name onto their veeraUsers doc so "Who's
  // online" (analytics.html) can show a real name instead of a placeholder
  // for anyone active anywhere on the site — not just people who've opened
  // Analytics themselves, which used to be the only page doing this write.
  function saveName(db, user) {
    var displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'User');
    if (!displayName) return;
    db.collection('veeraUsers').doc(user.uid).set({ name: displayName }, { merge: true })
      .catch(function (err) { console.warn('saveName failed (non-fatal):', err); });
  }

  function track(db, user) {
    var ref = db.collection('veeraUsers').doc(user.uid).collection('appUsage').doc('history');
    var info = pageInfo();
    var enter = Date.now();
    var saved = false;

    // Log this visit's start immediately (so "currently viewing" is live),
    // then patch the duration on leave.
    var visitId = enter + '_' + Math.random().toString(36).slice(2, 7);

    function commit(seconds, isFinal) {
      if (saved && isFinal) return;
      var entry = {
        id: visitId,
        name: info.name,
        category: info.category,
        path: info.path,
        at: enter,
        seconds: Math.max(0, Math.round(seconds))
      };
      // Read-modify-write the rolling log + totals + per-category tally.
      return db.runTransaction(function (tx) {
        return tx.get(ref).then(function (snap) {
          var d = snap.exists ? (snap.data() || {}) : {};
          var log = Array.isArray(d.log) ? d.log : [];
          var totalSeconds = d.totalSeconds || 0;
          var visits = d.visits || 0;
          var byCategory = d.byCategory || {};
          var pages = d.pages || {};

          // find existing entry for this visit (update) or append (new)
          var idx = -1;
          for (var i = log.length - 1; i >= 0; i--) { if (log[i] && log[i].id === visitId) { idx = i; break; } }
          var prevSecs = idx > -1 ? (log[idx].seconds || 0) : 0;
          var delta = entry.seconds - prevSecs;

          if (idx > -1) log[idx] = entry; else { log.push(entry); visits += 1; }
          if (log.length > 100) log = log.slice(-100);

          totalSeconds = Math.max(0, totalSeconds + delta);
          byCategory[info.category] = Math.max(0, (byCategory[info.category] || 0) + delta);
          pages[info.name] = Math.max(0, (pages[info.name] || 0) + delta);

          tx.set(ref, {
            log: log,
            totalSeconds: totalSeconds,
            visits: visits,
            byCategory: byCategory,
            pages: pages,
            lastPage: info.name,
            lastCategory: info.category,
            updatedAt: Date.now()
          }, { merge: true });
        });
      }).catch(function(){ /* best-effort */ });
    }

    // initial write (0s) so the visit registers even on very short views
    commit(0, false);

    // periodic heartbeat every 15s to persist time on long views
    var hb = setInterval(function () {
      if (document.hidden) return;
      commit((Date.now() - enter) / 1000, false);
    }, 15000);

    function finalize() {
      clearInterval(hb);
      commit((Date.now() - enter) / 1000, true);
      saved = true;
    }

    window.addEventListener('pagehide', finalize);
    window.addEventListener('beforeunload', finalize);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) commit((Date.now() - enter) / 1000, false);
    });
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();


/* ─────────────────────────────────────────────────────────────
   Vins Cloud — Live Presence
   Explicit "who's on the site right now" tracking, separate from the
   usage-history tracker above. Writes into the SAME shared task-tracker
   project every batch's analytics.html already reads (submissions,
   points, batches, etc.), instead of the per-batch login project, so
   presence is consistent across all batches rather than depending on
   each batch's own auth project matching up.

   On arrival: adds liveUsers/{uid}. A heartbeat keeps it fresh while the
   tab is open. On a clean close/navigate-away: deletes it. Anything not
   refreshed in ~50s is treated as offline by the reader (analytics.html),
   as a safety net for crashes/force-closes that never fire a close event.
   ───────────────────────────────────────────────────────────── */
(function () {
  var TASK_TRACKER_CONFIG = {
    apiKey: "AIzaSyAE3mBpbQ0be_I7baVrVMT0ppTfvEPB38I",
    authDomain: "student-task-tracker-c892a.firebaseapp.com",
    projectId: "student-task-tracker-c892a",
    storageBucket: "student-task-tracker-c892a.firebasestorage.app",
    messagingSenderId: "270942651958",
    appId: "1:270942651958:web:5114d65ea5bcbf613d7a97"
  };
  var HEARTBEAT_MS = 20000;

  function waitForDefaultApp(fb, timeoutMs) {
    return new Promise(function (resolve) {
      var started = Date.now();
      (function poll() {
        var def = fb.apps && fb.apps.filter(function (a) { return a.name === '[DEFAULT]'; })[0];
        if (def) return resolve(def);
        if (Date.now() - started > timeoutMs) return resolve(null);
        setTimeout(poll, 200);
      })();
    });
  }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  async function ensureFirebase() {
    if (window.firebase && window.firebase.firestore) return window.firebase;
    if (!(window.firebase && window.firebase.apps)) {
      await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
    }
    await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js');
    return window.firebase;
  }

  function goLive(taskDb, user) {
    var displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'Student');
    var ref = taskDb.collection('liveUsers').doc(user.uid);

    function beat() {
      ref.set({ uid: user.uid, name: displayName, page: pageLabel(), lastActive: Date.now() }, { merge: true })
        .catch(function () { /* best-effort */ });
    }
    function pageLabel() {
      return (document.title || '').split('·')[0].split('|')[0].split('—')[0].trim() || location.pathname;
    }
    function goOffline() {
      clearInterval(hb);
      ref.delete().catch(function () { /* best-effort */ });
    }

    beat();
    var hb = setInterval(function () { if (!document.hidden) beat(); }, HEARTBEAT_MS);
    window.addEventListener('pagehide', goOffline);
    window.addEventListener('beforeunload', goOffline);
  }

  async function start() {
    var fb;
    try { fb = await ensureFirebase(); } catch (e) { return; }
    if (!fb) return;

    var defaultApp = await waitForDefaultApp(fb, 8000);
    if (!defaultApp) return; // no per-batch login app on this page — nothing to report presence for

    var auth = fb.auth(defaultApp);

    var taskApp;
    try {
      taskApp = (fb.apps || []).filter(function (a) { return a.options && a.options.projectId === 'student-task-tracker-c892a'; })[0]
        || fb.initializeApp(TASK_TRACKER_CONFIG, 'livepresence');
    } catch (e) {
      try { taskApp = fb.initializeApp(TASK_TRACKER_CONFIG, 'livepresence2'); } catch (e2) { return; }
    }
    var taskDb = fb.firestore(taskApp);

    auth.onAuthStateChanged(function (user) {
      if (!user) return;
      goLive(taskDb, user);
    });
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
