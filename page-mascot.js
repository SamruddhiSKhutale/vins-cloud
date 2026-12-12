// Interaction logic adapted from page-mascot by Kamran Ahmed (MIT).
// Artwork is pinned to upstream commit 76a44ed9180063bf4852b9dd724b656f4a828ac7.
(function () {
  'use strict';

  const DIRECTIONS = [
    'up-left', 'up', 'up-right',
    'left', 'center', 'right',
    'down-left', 'down', 'down-right'
  ];
  const REACTIONS = [
    'blink', 'heart', 'sparkle',
    'surprised', 'wink', 'bashful',
    'sleepy', 'dizzy', 'delighted'
  ];
  const CLOCKWISE = [
    'right', 'down-right', 'down', 'down-left',
    'left', 'up-left', 'up', 'up-right'
  ];
  const MASCOTS = [
    'afro', 'astronaut', 'bald', 'ballerina', 'bear', 'beard', 'builder',
    'bunny', 'cap', 'cat', 'chef', 'clockwork', 'crt', 'cube', 'deer', 'dino',
    'drone', 'fox', 'fox-ink', 'fox-paper', 'fox-pixel', 'fox-riso', 'fox-sketch',
    'frog', 'gearbot', 'glasses', 'grandpa', 'granny', 'hamster', 'hedgehog',
    'hijabi', 'kamran', 'knight', 'koala', 'lantern', 'mouse', 'nurse', 'otter',
    'owl', 'panda', 'penguin', 'pirate', 'postbot', 'pug', 'raccoon', 'radio',
    'redpanda', 'rocket', 'scientist', 'scout', 'sheep', 'sikh', 'skater', 'sloth',
    'tiger', 'toaster', 'tv', 'wizard'
  ];
  const ASSET_BASE = 'https://cdn.jsdelivr.net/gh/nilbuild/page-mascot@76a44ed9180063bf4852b9dd724b656f4a828ac7/public/mascots';
  const SECTOR = (Math.PI * 2) / CLOCKWISE.length;
  const HYSTERESIS = 0.12;
  const DEAD_ZONE = 70;
  const PAYOFFS = ['heart', 'sparkle', 'delighted'];

  const button = document.getElementById('daily-mascot');
  const squash = button && button.querySelector('.mascot-squash');
  const directionLayer = button && button.querySelector('.mascot-directions');
  const reactionLayer = button && button.querySelector('.mascot-reactions');
  if (!button || !squash || !directionLayer || !reactionLayer) return;

  let currentMascot = '';
  let sector = -1;
  let pointer = null;
  let boopCount = 0;
  let lastBoopAt = 0;
  let timers = [];

  const cellPosition = (index) =>
    `${(index % 3) * 50}% ${Math.floor(index / 3) * 50}%`;

  const showDirection = (name) => {
    directionLayer.style.backgroundPosition = cellPosition(DIRECTIONS.indexOf(name));
  };

  const showReaction = (name) => {
    reactionLayer.style.backgroundPosition = cellPosition(REACTIONS.indexOf(name));
    directionLayer.style.opacity = '0';
    reactionLayer.style.opacity = '1';
  };

  const clearReaction = () => {
    directionLayer.style.opacity = '1';
    reactionLayer.style.opacity = '0';
  };

  const showMascot = (mascot) => {
    if (!MASCOTS.includes(mascot)) return false;
    currentMascot = mascot;
    directionLayer.style.backgroundImage = `url("${ASSET_BASE}/${mascot}-directions.webp")`;
    reactionLayer.style.backgroundImage = `url("${ASSET_BASE}/${mascot}-reactions.webp")`;
    const readableName = mascot.replace(/-/g, ' ');
    button.setAttribute('aria-label', `Boop the ${readableName} mascot`);
    button.title = `Your 12-hour mascot: ${readableName}`;
    return true;
  };

  // Authentication code supplies the Firestore-backed account assignment.
  window.CloudInitMascot = Object.freeze({
    names: Object.freeze(MASCOTS.slice()),
    show: showMascot,
    current: () => currentMascot
  });

  const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
  const aim = () => {
    if (!pointer) return;
    const box = button.getBoundingClientRect();
    const dx = pointer.x - (box.left + box.width / 2);
    const dy = pointer.y - (box.top + box.height / 2);

    if (Math.hypot(dx, dy) < DEAD_ZONE) {
      sector = -1;
      showDirection('center');
      return;
    }

    const angle = Math.atan2(dy, dx);
    if (
      sector !== -1 &&
      Math.abs(wrap(angle - sector * SECTOR)) < SECTOR / 2 + HYSTERESIS
    ) return;

    sector = (Math.round(angle / SECTOR) + CLOCKWISE.length) % CLOCKWISE.length;
    showDirection(CLOCKWISE[sector]);
  };

  const later = (delay, callback) => {
    timers.push(window.setTimeout(callback, delay));
  };

  const boop = () => {
    timers.forEach(window.clearTimeout);
    timers = [];
    const now = Date.now();
    boopCount = now - lastBoopAt < 1600 ? boopCount + 1 : 1;
    lastBoopAt = now;

    if (boopCount >= 4) {
      boopCount = 0;
      showReaction('dizzy');
      later(1100, clearReaction);
    } else {
      const payoffIndex = boopCount - 1;
      showReaction('blink');
      later(120, () => showReaction(PAYOFFS[payoffIndex % PAYOFFS.length]));
      later(560, clearReaction);
    }

    if (
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      typeof squash.animate === 'function'
    ) {
      squash.animate([
        { transform: 'scale(1, 1)', easing: 'ease-in' },
        { transform: 'scale(1.10, 0.86)', offset: 0.18, easing: 'ease-out' },
        { transform: 'scale(0.95, 1.08)', offset: 0.45, easing: 'ease-in-out' },
        { transform: 'scale(1.03, 0.97)', offset: 0.72, easing: 'ease-in-out' },
        { transform: 'scale(1, 1)' }
      ], { duration: 420, easing: 'linear' });
    }
  };

  showDirection('center');
  reactionLayer.style.backgroundPosition = cellPosition(REACTIONS.indexOf('blink'));
  const PRE_LOGIN_MASCOT_KEY = 'veeraPreLoginMascotV1';
  const PRE_LOGIN_MASCOT_DURATION_MS = 12 * 60 * 60 * 1000;
  let preLoginMascot = '';
  let preLoginRotationTimer = 0;
  let accountMascotShown = false;

  const pickNextMascot = (previous) => {
    let randomValue = Math.floor(Math.random() * 0x100000000);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const values = new Uint32Array(1);
      window.crypto.getRandomValues(values);
      randomValue = values[0];
    }
    let index = randomValue % MASCOTS.length;
    if (MASCOTS.length > 1 && MASCOTS[index] === previous) {
      index = (index + 1) % MASCOTS.length;
    }
    return MASCOTS[index];
  };

  const readPreLoginAssignment = () => {
    try {
      const assignment = JSON.parse(window.localStorage.getItem(PRE_LOGIN_MASCOT_KEY));
      if (
        assignment &&
        MASCOTS.includes(assignment.mascot) &&
        Number.isFinite(assignment.expiresAt)
      ) return assignment;
    } catch (error) {
      // Storage may be unavailable in privacy-restricted browsers.
    }
    return null;
  };

  const savePreLoginAssignment = (assignment) => {
    try {
      window.localStorage.setItem(PRE_LOGIN_MASCOT_KEY, JSON.stringify(assignment));
    } catch (error) {
      // The in-memory timer still rotates the mascot for this open page.
    }
  };

  const schedulePreLoginRotation = (expiresAt) => {
    window.clearTimeout(preLoginRotationTimer);
    const delay = Math.max(1, expiresAt - Date.now());
    preLoginRotationTimer = window.setTimeout(syncPreLoginMascot, delay);
  };

  function syncPreLoginMascot() {
    if (accountMascotShown) return;
    const now = Date.now();
    const assignment = readPreLoginAssignment();
    let mascot = assignment && assignment.mascot;
    let expiresAt = assignment && assignment.expiresAt;

    if (!mascot || expiresAt <= now) {
      mascot = pickNextMascot(mascot || preLoginMascot);
      expiresAt = now + PRE_LOGIN_MASCOT_DURATION_MS;
      savePreLoginAssignment({ mascot, expiresAt });
    }

    preLoginMascot = mascot;
    showMascot(mascot);
    schedulePreLoginRotation(expiresAt);
  }

  // Authentication takes permanent control for the remainder of this page.
  window.CloudInitMascot = Object.freeze({
    names: window.CloudInitMascot.names,
    show: (mascot) => {
      accountMascotShown = true;
      window.clearTimeout(preLoginRotationTimer);
      return showMascot(mascot);
    },
    current: () => currentMascot
  });

  syncPreLoginMascot();
  window.addEventListener('storage', (event) => {
    if (event.key === PRE_LOGIN_MASCOT_KEY) syncPreLoginMascot();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncPreLoginMascot();
  });
  button.addEventListener('click', boop);

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      aim();
    }, { passive: true });
    window.addEventListener('scroll', aim, { passive: true });
  }
}());
