// Vins Cloud · Assessments — shared core
// Sign-in uses the main Vins Cloud login only (no separate test login).
// Data written to Firestore (project veera730pmoffline):
//   veeraUsers/{uid}/testResults/{auto}   one document per finished attempt (every answer included)
//   veeraUsers/{uid}/testStats/{testKey}   per-test summary: attempts, best, last, average
//   veeraUsers/{uid}                       testsTaken, lastTest*, testsAvg
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, doc, getDoc, getDocs, query, orderBy, limit,
  runTransaction, serverTimestamp, increment
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const app = getApps()[0] || initializeApp({
  apiKey: "AIzaSyCnuw9gryQYmk3SXVyJyw9piH5VpuapDj4",
  authDomain: "veera730pmoffline.firebaseapp.com",
  projectId: "veera730pmoffline",
  storageBucket: "veera730pmoffline.firebasestorage.app",
  messagingSenderId: "302438121216",
  appId: "1:302438121216:web:bb010db38d4225d656bde5"
});
export const auth = getAuth(app);
export const db = getFirestore(app);

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const testKey = (id) => id.replace(/\//g, '__');
export const fmtTime = (sec) => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, '0')}`; };
export const fmtDur = (sec) => { sec = Math.round(sec || 0); if (sec < 60) return `${sec}s`; const m = Math.floor(sec / 60); return m < 60 ? `${m}m ${sec % 60}s` : `${Math.floor(m / 60)}h ${m % 60}m`; };
export const fmtDate = (d) => d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '—';
export const PASS = 70; // pass mark, %

/* ── sign-in gate ── */
let profile = null;
export function requireUser() {
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, async (u) => {
      stop();
      if (!u) { location.replace('/login.html?next=' + encodeURIComponent(location.pathname + location.search)); return; }
      try { const s = await getDoc(doc(db, 'veeraUsers', u.uid)); profile = s.exists() ? s.data() : {}; } catch { profile = {}; }
      paintUser(u);
      resolve({ user: u, profile });
    });
  });
}

function paintUser(u) {
  const name = u.displayName || (u.email || 'Student').split('@')[0];
  const el = $('#who');
  if (!el) return;
  const photo = profile && profile.photoURL;
  el.innerHTML = `<span class="av" ${photo ? `style="background-image:url('${esc(photo)}');color:transparent"` : ''}>${esc(name.charAt(0).toUpperCase())}</span><span class="who-name">${esc(name)}</span>`;
}

/* ── top bar (same on every page) ── */
export function topbar(active) {
  const links = [['index', '/test/', 'All tests'], ['dash', '/test/dashboard.html', 'Dashboard'], ['results', '/test/results.html', 'My results']];
  return `<header class="tb"><div class="tb-in">
    <a class="brand" href="/test/"><img src="/assets/vins-cloud-logo.png" alt="">Vins Cloud <span>Assessments</span></a>
    <nav class="tb-nav">${links.map(([k, h, t]) => `<a href="${h}" class="${k === active ? 'on' : ''}">${t}</a>`).join('')}</nav>
    <div class="tb-right"><a class="tb-back" href="/dashboard.html" title="Back to Vins Cloud"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>Vins Cloud</span></a><div class="who" id="who"></div></div>
  </div></header>`;
}

/* ── toast ── */
export function toast(text, tone) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text; el.className = 'toast show ' + (tone || '');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 3600);
}

/* ── confirm dialog ── */
export function confirmBox({ title, body, ok = 'Confirm', cancel = 'Cancel' }) {
  return new Promise((resolve) => {
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="mt"><h3 id="mt">${esc(title)}</h3><p>${body}</p>
      <div class="modal-actions"><button class="btn" data-v="0">${esc(cancel)}</button><button class="btn btn-primary" data-v="1">${esc(ok)}</button></div></div>`;
    document.body.appendChild(m);
    const done = (v) => { m.remove(); resolve(v); };
    m.addEventListener('click', (e) => { if (e.target === m) done(false); const b = e.target.closest('[data-v]'); if (b) done(b.dataset.v === '1'); });
    m.querySelector('[data-v="1"]').focus();
  });
}

/* ── data ── */
let catalogCache = null;
export async function loadCatalog() {
  if (catalogCache) return catalogCache;
  const r = await fetch('/test/data/catalog.json', { cache: 'no-cache' });
  catalogCache = await r.json();
  catalogCache.byId = {};
  for (const a of catalogCache.areas) for (const t of a.tests) catalogCache.byId[t.id] = { ...t, areaName: a.name };
  return catalogCache;
}
export async function loadBank(id) {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) throw new Error('Unknown test');
  const r = await fetch(`/test/data/banks/${id}.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Test not found');
  return r.json();
}

export async function loadStats(uid) {
  const out = {};
  try { (await getDocs(collection(db, 'veeraUsers', uid, 'testStats'))).forEach((d) => { out[d.data().testId || d.id] = d.data(); }); } catch (e) { console.warn('stats', e); }
  return out;
}
export async function loadResults(uid, n = 200) {
  const out = [];
  try {
    const qs = await getDocs(query(collection(db, 'veeraUsers', uid, 'testResults'), orderBy('at', 'desc'), limit(n)));
    qs.forEach((d) => { const v = d.data(); out.push({ id: d.id, ...v, at: v.at && v.at.toDate ? v.at.toDate() : null }); });
  } catch (e) { console.warn('results', e); }
  return out;
}
export async function loadResult(uid, rid) {
  const s = await getDoc(doc(db, 'veeraUsers', uid, 'testResults', rid));
  if (!s.exists()) return null;
  const v = s.data(); return { id: s.id, ...v, at: v.at && v.at.toDate ? v.at.toDate() : null };
}

/* Save one finished attempt + update the per-test and per-student summaries. */
export async function saveAttempt(user, attempt) {
  const ref = await addDoc(collection(db, 'veeraUsers', user.uid, 'testResults'), {
    ...attempt, uid: user.uid, email: user.email || '', name: user.displayName || '', at: serverTimestamp()
  });
  const statRef = doc(db, 'veeraUsers', user.uid, 'testStats', testKey(attempt.testId));
  const userRef = doc(db, 'veeraUsers', user.uid);
  await runTransaction(db, async (tx) => {
    const s = await tx.get(statRef);
    const u = await tx.get(userRef);
    const prev = s.exists() ? s.data() : {};
    const attempts = (prev.attempts || 0) + 1;
    const avg = Math.round((((prev.avgPercent || 0) * (attempts - 1)) + attempt.percent) / attempts);
    tx.set(statRef, {
      testId: attempt.testId, title: attempt.title, area: attempt.area,
      attempts, best: Math.max(prev.best || 0, attempt.percent), last: attempt.percent, avgPercent: avg,
      passed: !!(prev.passed || attempt.passed), lastResultId: ref.id, lastAt: serverTimestamp(),
      firstAt: prev.firstAt || serverTimestamp()
    }, { merge: true });
    const ud = u.exists() ? u.data() : {};
    const taken = (ud.testsTaken || 0) + 1;
    const uAvg = Math.round((((ud.testsAvg || 0) * (taken - 1)) + attempt.percent) / taken);
    tx.set(userRef, {
      testsTaken: increment(1), testsAvg: uAvg,
      lastTestId: attempt.testId, lastTestTitle: attempt.title, lastTestPercent: attempt.percent, lastTestAt: serverTimestamp()
    }, { merge: true });
  });
  return ref.id;
}
