// Vins Cloud · MCQ tests
// 1) Uses the main Vins Cloud sign-in (no separate test login). Not signed in -> main login, then back here.
// 2) When a test finishes (the page's showScore()), saves the result to Firestore:
//      veeraUsers/{uid}/testResults/{auto id}  - one document per finished test
//      veeraUsers/{uid}                         - testsTaken, last test summary
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, doc, setDoc, serverTimestamp, increment
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const app = getApps()[0] || initializeApp({
  apiKey: "AIzaSyCnuw9gryQYmk3SXVyJyw9piH5VpuapDj4",
  authDomain: "veera730pmoffline.firebaseapp.com",
  projectId: "veera730pmoffline",
  storageBucket: "veera730pmoffline.firebasestorage.app",
  messagingSenderId: "302438121216",
  appId: "1:302438121216:web:bb010db38d4225d656bde5"
});
const auth = getAuth(app);
const db = getFirestore(app);

let user = null;
const startedAt = Date.now();

/* ── sign-in gate: the main Vins Cloud login is the only login ── */
const ready = new Promise((resolve) => {
  onAuthStateChanged(auth, (u) => {
    user = u || null;
    if (!user) {
      location.replace('/login.html?next=' + encodeURIComponent(location.pathname));
      return;
    }
    document.documentElement.classList.add('vins-signed-in');
    resolve(user);
  });
});

/* ── small status note ── */
function note(text, ok) {
  let el = document.getElementById('vins-test-note');
  if (!el) {
    el = document.createElement('div');
    el.id = 'vins-test-note';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.className = ok ? 'ok show' : 'err show';
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 4500);
}

/* ── which test is this? ── */
function testInfo() {
  const path = location.pathname.replace(/^\/test\//, '').replace(/\.html$/, '').replace(/\/$/, '') || 'index';
  const category = path.includes('/') ? path.split('/')[0] : 'general';
  const title = (document.title || path).split(/\s[|—·-]\s/)[0].trim();
  return { testId: path, category, title };
}

/* Page scripts keep `score` and `questions` as top-level variables; read them safely. */
function readScore() {
  let s = null, total = null;
  try { s = (0, eval)('typeof score !== "undefined" ? score : null'); } catch { s = null; }
  try { total = (0, eval)('typeof questions !== "undefined" && questions ? questions.length : null'); } catch { total = null; }
  return { score: typeof s === 'number' ? s : null, total: typeof total === 'number' ? total : null };
}

let saving = false, saved = false;
async function saveResult() {
  if (saving || saved) return;
  const { score, total } = readScore();
  if (score === null || !total) return;
  saving = true;
  try {
    const u = await ready;
    const info = testInfo();
    const percent = Math.round((score / total) * 100);
    const result = {
      ...info,
      score, total, percent,
      durationSec: Math.round((Date.now() - startedAt) / 1000),
      uid: u.uid,
      email: u.email || '',
      name: u.displayName || '',
      at: serverTimestamp()
    };
    await addDoc(collection(db, 'veeraUsers', u.uid, 'testResults'), result);
    await setDoc(doc(db, 'veeraUsers', u.uid), {
      testsTaken: increment(1),
      lastTestId: info.testId,
      lastTestTitle: info.title,
      lastTestPercent: percent,
      lastTestAt: serverTimestamp()
    }, { merge: true });
    saved = true;
    note('Result saved to your Vins Cloud account · ' + score + ' / ' + total + ' (' + percent + '%)', true);
  } catch (e) {
    console.error('Could not save test result:', e);
    note('Could not save your result. Please check your connection.', false);
  } finally {
    saving = false;
  }
}

/* ── hook the page's own finish step ── */
if (typeof window.showScore === 'function') {
  const original = window.showScore;
  window.showScore = function () {
    const out = original.apply(this, arguments);
    saveResult();
    return out;
  };
}
// Retrying a test starts a fresh attempt.
if (typeof window.retryQuiz === 'function') {
  const originalRetry = window.retryQuiz;
  window.retryQuiz = function () { saved = false; return originalRetry.apply(this, arguments); };
}
