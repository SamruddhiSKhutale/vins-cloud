/*
 * Motion Primitives Static Adapter
 * Interaction patterns adapted from https://github.com/ibelick/motion-primitives
 * Copyright (c) 2024 ibelick — MIT License; see MOTION_PRIMITIVES_LICENSE.txt.
 *
 * Tuned to Emil Kowalski's design-engineering rules: content reveals once on
 * first view, buttons give press feedback only, and nothing decorative chases
 * the cursor or loops forever.
 */
(function () {
  'use strict';

  if (window.__motionPrimitivesStatic) return;
  window.__motionPrimitivesStatic = true;

  var root = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var enhanced = new WeakSet();
  var revealObserver = null;
  var mutationFrame = 0;
  var queuedRoots = new Set();
  var pointerFrame = 0;
  var pointerEvent = null;
  var activeSurface = null;
  var scrollFrame = 0;
  var progress = null;
  var startedAt = 0;
  // Content rendered after this window (next quiz question, re-drawn lists)
  // appears instantly: re-animating something users see dozens of times
  // makes the page feel slow.
  var REVEAL_WINDOW_MS = 1500;

  var REVEAL_SELECTOR = [
    'h1', 'h2',
    'main > section', 'main > article',
    'body > section', 'body > article',
    '.hero', '.hero-content', '.section-header', '.page-header',
    '.card', '.q-card', '.question-card', '.feature-card', '.tool-card',
    '.game-card', '.stat-card', '.pricing-card', '.result-card',
    '.panel', '.tile', '.step', '.feature',
    '[class$="-card"]', '[class$="-panel"]', '[class$="-tile"]'
  ].join(',');

  var SURFACE_SELECTOR = [
    '.card', '.q-card', '.question-card', '.feature-card', '.tool-card',
    '.game-card', '.stat-card', '.pricing-card', '.result-card',
    '.panel', '.tile', '.feature',
    '[class$="-card"]', '[class$="-panel"]', '[class$="-tile"]'
  ].join(',');

  // Quiz answers and question-number chips are clickable divs: they get press
  // feedback like buttons, not the hover lift of a card.
  var PRESSABLE_SELECTOR = [
    'button:not(:disabled)',
    '.option', '.nav-item',
    '[role="button"]:not([aria-disabled="true"])',
    'a.btn', 'a.button', 'a[class*="-btn"]', 'a[class*="_btn"]',
    'input[type="button"]', 'input[type="submit"]'
  ].join(',');

  function isIgnored(element) {
    return !element ||
      element.nodeType !== 1 ||
      element.closest('[data-motion-ignore], .mp-no-motion') ||
      element.matches('script, style, link, meta, noscript, template');
  }

  function collect(scope, selector) {
    var items = [];
    if (scope.nodeType === 1 && scope.matches(selector)) items.push(scope);
    if (scope.querySelectorAll) {
      Array.prototype.push.apply(items, scope.querySelectorAll(selector));
    }
    return items;
  }

  function readAccent() {
    var styles = window.getComputedStyle(document.body || root);
    var names = ['--accent', '--primary', '--brand', '--color-primary', '--accent-color'];
    for (var i = 0; i < names.length; i += 1) {
      var value = styles.getPropertyValue(names[i]).trim();
      if (value && value.indexOf('gradient') === -1) {
        root.style.setProperty('--mp-accent', value);
        return;
      }
    }
  }

  function markVisible(element) {
    element.classList.add('mp-in-view');
  }

  function registerReveal(element, index) {
    if (isIgnored(element) || enhanced.has(element)) return;
    enhanced.add(element);
    element.classList.add('mp-reveal');
    if (element.matches('h1, h2')) element.classList.add('mp-heading-reveal');
    var stagger = Math.min(index % 7, 6);
    if (stagger) element.classList.add('mp-stagger-' + stagger);

    if (reduceQuery.matches || !revealObserver) {
      markVisible(element);
    } else {
      revealObserver.observe(element);
    }
  }

  function addEffectLayer(element, className) {
    if (element.querySelector(':scope > .' + className)) return;
    var layer = document.createElement('span');
    layer.className = className;
    layer.setAttribute('aria-hidden', 'true');
    element.insertBefore(layer, element.firstChild);
  }

  function registerSurface(element) {
    if (isIgnored(element) || element.matches('button, input, select, textarea, a')) return;
    if (element.classList.contains('mp-surface')) return;
    element.classList.add('mp-surface', 'mp-spotlight-surface');
    addEffectLayer(element, 'mp-spotlight-layer');
  }

  function registerPressable(element) {
    if (isIgnored(element)) return;
    element.classList.add('mp-pressable');
  }

  function enhance(scope) {
    if (!scope || (scope.nodeType !== 1 && scope.nodeType !== 9)) return;
    if (performance.now() - startedAt < REVEAL_WINDOW_MS) {
      collect(scope, REVEAL_SELECTOR).slice(0, 220).forEach(registerReveal);
    }
    collect(scope, SURFACE_SELECTOR).slice(0, 140).forEach(registerSurface);
    collect(scope, PRESSABLE_SELECTOR).slice(0, 180).forEach(registerPressable);
  }

  function setupObserver() {
    if (!reduceQuery.matches && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          markVisible(entry.target);
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    }
  }

  function flushMutations() {
    mutationFrame = 0;
    queuedRoots.forEach(enhance);
    queuedRoots.clear();
  }

  function queueEnhancement(node) {
    if (!node || node.nodeType !== 1) return;
    queuedRoots.add(node);
    if (!mutationFrame) mutationFrame = window.requestAnimationFrame(flushMutations);
  }

  function setupMutationObserver() {
    if (!('MutationObserver' in window) || !document.body) return;
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        Array.prototype.forEach.call(record.addedNodes, queueEnhancement);
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  function setupChrome() {
    progress = document.createElement('div');
    progress.className = 'mp-scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);
  }

  function updateScrollProgress() {
    scrollFrame = 0;
    if (!progress) return;
    var scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var value = scrollable ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progress.style.setProperty('--mp-scroll', value.toFixed(4));
  }

  function requestScrollUpdate() {
    if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollProgress);
  }

  function updatePointerEffects() {
    pointerFrame = 0;
    if (!pointerEvent || reduceQuery.matches || !finePointer.matches) return;
    var event = pointerEvent;

    var surface = event.target.closest && event.target.closest('.mp-spotlight-surface');
    if (surface !== activeSurface) {
      if (activeSurface) activeSurface.classList.remove('mp-spotlight-active');
      activeSurface = surface;
      if (activeSurface) activeSurface.classList.add('mp-spotlight-active');
    }
    if (surface) {
      // Set on the layer, not the card, so the card's children don't restyle
      var layer = surface.querySelector(':scope > .mp-spotlight-layer');
      if (layer) {
        var surfaceBox = surface.getBoundingClientRect();
        layer.style.setProperty('--mp-spot-x', (event.clientX - surfaceBox.left) + 'px');
        layer.style.setProperty('--mp-spot-y', (event.clientY - surfaceBox.top) + 'px');
      }
    }
  }

  function setupPointerEffects() {
    if (!finePointer.matches) return;
    document.addEventListener('pointermove', function (event) {
      pointerEvent = event;
      if (!pointerFrame) pointerFrame = window.requestAnimationFrame(updatePointerEffects);
    }, { passive: true });

    document.addEventListener('pointerout', function (event) {
      if (activeSurface && !activeSurface.contains(event.relatedTarget)) {
        activeSurface.classList.remove('mp-spotlight-active');
        activeSurface = null;
      }
    }, { passive: true });
  }

  function handleReducedMotion() {
    if (!reduceQuery.matches) return;
    document.querySelectorAll('.mp-reveal').forEach(markVisible);
    if (activeSurface) activeSurface.classList.remove('mp-spotlight-active');
  }

  function start() {
    if (!document.body) return;
    startedAt = performance.now();
    root.setAttribute('data-mp-ready', '');
    readAccent();
    setupObserver();
    setupChrome();
    enhance(document);
    setupMutationObserver();
    setupPointerEffects();
    updateScrollProgress();

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });
    window.addEventListener('pageshow', requestScrollUpdate, { passive: true });
    if (typeof reduceQuery.addEventListener === 'function') {
      reduceQuery.addEventListener('change', handleReducedMotion);
    }

    window.MotionPrimitivesStatic = Object.freeze({
      enhance: enhance,
      refreshProgress: updateScrollProgress
    });
    document.dispatchEvent(new CustomEvent('motion-primitives:ready'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
}());
