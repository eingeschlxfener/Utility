/* =========================================================
   Nova · Schul-Utility
   Alles läuft lokal im Browser – Daten liegen im localStorage.
   ========================================================= */
'use strict';

/* ---------------------------------------------------------
   Helpers
   --------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, '0');
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysUntil = (k) => Math.round((parseDay(k) - startOfDay(new Date())) / 864e5);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const toMin = (t) => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + m; };
const fromMin = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const weekdayIdx = (d = new Date()) => (d.getDay() + 6) % 7; // Mo = 0
const fmtDur = (min) => { min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return h ? `${h}h ${pad(m)}m` : `${m} min`; };
const fmtDate = (k, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => parseDay(k).toLocaleDateString('de-DE', opts);
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const DAYS_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const relTime = (ts) => {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'gerade eben';
  if (s < 3600) return `vor ${Math.floor(s / 60)} min`;
  if (s < 86400) return `vor ${Math.floor(s / 3600)} h`;
  return new Date(ts).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
};
const inDays = (n) => n === 0 ? 'heute' : n === 1 ? 'morgen' : n === -1 ? 'gestern' : n > 0 ? `in ${n} Tagen` : `vor ${-n} Tagen`;

/* ---------------------------------------------------------
   Icons (Lucide-inspiriert)
   --------------------------------------------------------- */
const ICONS = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  check: '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  note: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5z"/><path d="M15 3v6h6"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  chart: '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/>',
  pause: '<rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  skip: '<path d="m5 4 10 8-10 8zM19 5v14"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  pin: '<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4M2 6h1.9c1.5 0 2.9.9 3.6 2.2M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.5l-1.9-5.9L4 10.7l6.1-1.9z"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
const icFill = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24">${ICONS[n] || ''}</svg>`;

/* ---------------------------------------------------------
   Data / Store
   --------------------------------------------------------- */
const STORE_KEY = 'nova-data-v1';
const SUBJECT_COLORS = ['#8b5cf6', '#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1', '#14b8a6', '#eab308', '#64748b'];
const NOTE_COLORS = ['#8b5cf6', '#22d3ee', '#f43f5e', '#f59e0b', '#10b981', '#ec4899', '#64748b'];

const DEFAULT = () => ({
  v: 1,
  profile: { name: '', xp: 0, onboarded: false },
  settings: {
    theme: 'dark', accent: 'violet', sound: true, notify: false, autoStart: false,
    gradeSystem: 'notes', dailyGoal: 90, days: 5,
    pomo: { focus: 25, short: 5, long: 15, rounds: 4 },
    vol: {}, master: 0.8,
  },
  subjects: [
    { id: 'ma', name: 'Mathe', color: '#8b5cf6' },
    { id: 'de', name: 'Deutsch', color: '#f43f5e' },
    { id: 'en', name: 'Englisch', color: '#3b82f6' },
    { id: 'bio', name: 'Biologie', color: '#10b981' },
    { id: 'ge', name: 'Geschichte', color: '#f59e0b' },
    { id: 'ph', name: 'Physik', color: '#06b6d4' },
    { id: 'ch', name: 'Chemie', color: '#ec4899' },
    { id: 'ku', name: 'Kunst', color: '#84cc16' },
    { id: 'sp', name: 'Sport', color: '#f97316' },
    { id: 'inf', name: 'Informatik', color: '#6366f1' },
  ],
  timetable: {
    periods: [
      { s: '08:00', e: '08:45' }, { s: '08:50', e: '09:35' }, { s: '09:55', e: '10:40' }, { s: '10:45', e: '11:30' },
      { s: '11:50', e: '12:35' }, { s: '12:40', e: '13:25' }, { s: '14:00', e: '14:45' }, { s: '14:50', e: '15:35' },
    ],
    cells: {},
  },
  todos: [],
  exams: [],
  grades: [],
  notes: [],
  habits: [
    { id: uid(), name: '2 Liter Wasser trinken', emoji: '💧', log: {} },
    { id: uid(), name: '30 Minuten lernen', emoji: '📚', log: {} },
    { id: uid(), name: 'Bewegung / Sport', emoji: '🏃', log: {} },
    { id: uid(), name: '1h kein Handy vorm Schlafen', emoji: '📵', log: {} },
  ],
  decks: [],
  sessions: [],
  countdowns: [],
  achievements: {},
  stats: { reviews: 0, todosDone: 0, breaths: 0 },
});

function deepMerge(base, over) {
  if (Array.isArray(base) || Array.isArray(over)) return over === undefined ? base : over;
  if (base && typeof base === 'object' && over && typeof over === 'object') {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = k in base ? deepMerge(base[k], over[k]) : over[k];
    return out;
  }
  return over === undefined ? base : over;
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    return raw ? deepMerge(DEFAULT(), raw) : DEFAULT();
  } catch (e) {
    console.warn('Konnte Daten nicht laden', e);
    return DEFAULT();
  }
}
let S = load();
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { toast('Speichern fehlgeschlagen (Speicher voll?)', 'error', '⚠️'); } };

/** Speichern + Erfolge prüfen + aktuelle Ansicht neu rendern */
function commit(rerender = true) {
  save();
  checkAchievements();
  renderSide();
  if (rerender) render(true);
}

const subj = (id) => S.subjects.find((s) => s.id === id);
const subjName = (id) => subj(id)?.name || '';
const subjColor = (id) => subj(id)?.color || '#64748b';
const subjectOptions = (sel, empty = '— Kein Fach —') =>
  `<option value="">${empty}</option>` + S.subjects.map((s) => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
const subjChip = (id) => (id && subj(id) ? `<span class="chip"><span class="dot" style="background:${subjColor(id)}"></span>${esc(subjName(id))}</span>` : '');

/* ---------------------------------------------------------
   Gamification: XP, Level, Streak
   --------------------------------------------------------- */
const LEVEL_TITLES = ['Neuling', 'Lernling', 'Durchstarter', 'Wissensjäger', 'Fokus-Profi', 'Brainiac', 'Überflieger', 'Genie', 'Mastermind', 'Legende'];
function levelInfo(xp = S.profile.xp) {
  let lv = 1, need = 100, cur = xp;
  while (cur >= need) { cur -= need; lv++; need = Math.round(need * 1.18); }
  return { lv, cur, need, pct: (cur / need) * 100, title: LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, Math.floor((lv - 1) / 2))] };
}
function addXP(n, silent = false) {
  const before = levelInfo().lv;
  S.profile.xp = Math.max(0, Math.round(S.profile.xp + n));
  const after = levelInfo().lv;
  if (!silent && n > 0) toast(`+${n} XP`, 'xp', '✨', 1600);
  if (after > before) {
    setTimeout(() => { confetti(); toast(`Level ${after} erreicht! Du bist jetzt „${levelInfo().title}“`, 'xp', '🎉', 4000); sfx('level'); }, 300);
  }
}
const minutesOn = (k) => S.sessions.filter((s) => s.date === k).reduce((a, s) => a + s.minutes, 0);
const totalMinutes = () => S.sessions.reduce((a, s) => a + s.minutes, 0);
function calcStreak() {
  const days = new Set(S.sessions.filter((s) => s.minutes > 0).map((s) => s.date));
  let d = new Date(), n = 0;
  if (!days.has(dayKey(d))) d = addDays(d, -1);
  while (days.has(dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}
function bestStreak() {
  const days = [...new Set(S.sessions.map((s) => s.date))].sort();
  let best = 0, cur = 0, prev = null;
  for (const k of days) {
    cur = prev && Math.round((parseDay(k) - parseDay(prev)) / 864e5) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur); prev = k;
  }
  return best;
}
function habitStreak(h) {
  let d = new Date(), n = 0;
  if (!h.log[dayKey(d)]) d = addDays(d, -1);
  while (h.log[dayKey(d)]) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------------------------------------------------------
   Achievements
   --------------------------------------------------------- */
const ACH = [
  { id: 'first_focus', e: '🎯', n: 'Erster Fokus', d: 'Schließe deine erste Lern-Session ab', t: () => S.sessions.length >= 1 },
  { id: 'focus10', e: '⚡', n: 'Fokus-Maschine', d: '10 Lern-Sessions abgeschlossen', t: () => S.sessions.length >= 10 },
  { id: 'focus50', e: '🚀', n: 'Unaufhaltbar', d: '50 Lern-Sessions abgeschlossen', t: () => S.sessions.length >= 50 },
  { id: 'h5', e: '⏳', n: 'Fünf Stunden', d: 'Insgesamt 5 Stunden gelernt', t: () => totalMinutes() >= 300 },
  { id: 'h25', e: '🏔️', n: 'Gipfelstürmer', d: 'Insgesamt 25 Stunden gelernt', t: () => totalMinutes() >= 1500 },
  { id: 'h100', e: '🌋', n: 'Wissensvulkan', d: 'Insgesamt 100 Stunden gelernt', t: () => totalMinutes() >= 6000 },
  { id: 'goal', e: '🎉', n: 'Tagesziel', d: 'Erreiche dein Lern-Tagesziel', t: () => { const m = {}; S.sessions.forEach((s) => (m[s.date] = (m[s.date] || 0) + s.minutes)); return Object.values(m).some((v) => v >= S.settings.dailyGoal); } },
  { id: 'streak3', e: '🔥', n: 'Am Ball', d: '3 Tage in Folge gelernt', t: () => bestStreak() >= 3 },
  { id: 'streak7', e: '🌟', n: 'Wochen-Held', d: '7 Tage in Folge gelernt', t: () => bestStreak() >= 7 },
  { id: 'streak30', e: '👑', n: 'Legende', d: '30 Tage in Folge gelernt', t: () => bestStreak() >= 30 },
  { id: 'early', e: '🌅', n: 'Frühaufsteher', d: 'Eine Session vor 7 Uhr beendet', t: () => S.sessions.some((s) => new Date(s.ts).getHours() < 7) },
  { id: 'night', e: '🦉', n: 'Nachteule', d: 'Eine Session nach 22 Uhr beendet', t: () => S.sessions.some((s) => new Date(s.ts).getHours() >= 22) },
  { id: 'todo1', e: '✅', n: 'Erledigt!', d: 'Erste Aufgabe abgehakt', t: () => S.stats.todosDone >= 1 },
  { id: 'todo25', e: '📋', n: 'Produktiv', d: '25 Aufgaben erledigt', t: () => S.stats.todosDone >= 25 },
  { id: 'todo100', e: '🏆', n: 'To-do-Meister', d: '100 Aufgaben erledigt', t: () => S.stats.todosDone >= 100 },
  { id: 'tt', e: '🗓️', n: 'Durchgeplant', d: '10 Stunden im Stundenplan eingetragen', t: () => Object.keys(S.timetable.cells).length >= 10 },
  { id: 'exam', e: '📅', n: 'Vorbereitet', d: 'Erste Prüfung eingetragen', t: () => S.exams.length >= 1 },
  { id: 'grade', e: '📈', n: 'Notenbuch', d: 'Erste Note eingetragen', t: () => S.grades.length >= 1 },
  { id: 'deck', e: '🃏', n: 'Kartenspieler', d: 'Ein Deck mit mindestens 5 Karten', t: () => S.decks.some((d) => d.cards.length >= 5) },
  { id: 'rev100', e: '🧠', n: 'Gedächtnis-Profi', d: '100 Karteikarten gelernt', t: () => S.stats.reviews >= 100 },
  { id: 'notes5', e: '📝', n: 'Schreiberling', d: '5 Notizen erstellt', t: () => S.notes.length >= 5 },
  { id: 'habit7', e: '🌱', n: 'Gewohnheitstier', d: 'Eine Gewohnheit 7 Tage in Folge', t: () => S.habits.some((h) => habitStreak(h) >= 7) },
  { id: 'breath', e: '🧘', n: 'Tief durchatmen', d: 'Eine Atemübung abgeschlossen', t: () => S.stats.breaths >= 1 },
  { id: 'lv5', e: '💎', n: 'Level 5', d: 'Erreiche Level 5', t: () => levelInfo().lv >= 5 },
  { id: 'lv10', e: '🪐', n: 'Level 10', d: 'Erreiche Level 10', t: () => levelInfo().lv >= 10 },
];
function checkAchievements() {
  let changed = false;
  for (const a of ACH) {
    if (S.achievements[a.id]) continue;
    let ok = false;
    try { ok = a.t(); } catch { ok = false; }
    if (ok) {
      S.achievements[a.id] = Date.now();
      changed = true;
      setTimeout(() => { toast(`Erfolg freigeschaltet: <b>${a.n}</b>`, 'xp', a.e, 4200); confetti(80); sfx('level'); }, 500);
    }
  }
  if (changed) save();
}

/* ---------------------------------------------------------
   Motivation
   --------------------------------------------------------- */
const QUOTES = [
  ['Der beste Weg, die Zukunft vorherzusagen, ist, sie zu gestalten.', 'Peter Drucker'],
  ['Es ist nicht wenig Zeit, die wir haben, sondern viel Zeit, die wir nicht nutzen.', 'Seneca'],
  ['Erfolg ist die Summe kleiner Anstrengungen, die Tag für Tag wiederholt werden.', 'Robert Collier'],
  ['Du musst nicht großartig sein, um anzufangen. Aber du musst anfangen, um großartig zu sein.', 'Zig Ziglar'],
  ['Disziplin ist die Brücke zwischen Zielen und Erfolg.', 'Jim Rohn'],
  ['Wer immer tut, was er schon kann, bleibt immer das, was er schon ist.', 'Henry Ford'],
  ['Fehler sind Beweise dafür, dass du es versuchst.', 'Unbekannt'],
  ['Motivation bringt dich in Gang. Gewohnheit bringt dich weiter.', 'Jim Ryun'],
  ['Das Geheimnis des Vorankommens ist das Anfangen.', 'Mark Twain'],
  ['Investitionen in Wissen zahlen die besten Zinsen.', 'Benjamin Franklin'],
  ['Es scheint immer unmöglich, bis es gemacht ist.', 'Nelson Mandela'],
  ['Konzentriere dich auf Fortschritt, nicht auf Perfektion.', 'Unbekannt'],
  ['Heute ist ein guter Tag, um etwas Neues zu lernen.', 'Unbekannt'],
  ['Kleine Schritte sind auch Schritte.', 'Unbekannt'],
  ['Lernen ist wie Rudern gegen den Strom: Sobald man aufhört, treibt man zurück.', 'Laozi'],
  ['Glaube an dich selbst und alles, was du bist.', 'Christian D. Larson'],
  ['Träume nicht dein Leben, lebe deinen Traum.', 'Unbekannt'],
  ['Die Experten von morgen sind die Anfänger von heute.', 'Unbekannt'],
  ['Mach es jetzt. Manchmal wird „später“ zu „nie“.', 'Unbekannt'],
  ['Bildung ist die mächtigste Waffe, um die Welt zu verändern.', 'Nelson Mandela'],
];
const quoteOfDay = () => QUOTES[(new Date().getDate() + new Date().getMonth() * 31) % QUOTES.length];
const MOTIV_FOCUS = [
  'Du schaffst das! 💪', 'Handy weg, Fokus an. 📵', 'Jede Minute zählt. ⏱️', 'Dein zukünftiges Ich wird dir danken. 🙌',
  'Kleine Schritte, großer Fortschritt. 🚶', 'Du bist im Flow – bleib dran! 🌊', 'Disziplin schlägt Motivation. 🧠',
  'Noch ein Stück – dann Pause! ☕', 'Konzentration ist eine Superkraft. ⚡', 'Stell dir vor, wie gut sich das gleich anfühlt. ✨',
  'Nicht perfekt, aber fertig. ✅', 'Ein Thema nach dem anderen. 🎯', 'Champions trainieren, wenn keiner zuschaut. 🏆',
  'Du lernst gerade für dich – nicht für die Note. 🌱', 'Atme tief durch und mach weiter. 🫁',
];
const MOTIV_BREAK = [
  'Trink ein Glas Wasser 💧', 'Steh auf und streck dich 🧘', 'Schau 20 Sekunden aus dem Fenster 👀',
  'Kurz frische Luft schnappen 🌬️', 'Gönn dir einen Snack 🍎', 'Lockere Schultern und Nacken 💆', 'Nicht ins Handy versinken 😉',
];

/* ---------------------------------------------------------
   Audio: Effekte + Fokus-Sounds (WebAudio, keine Dateien nötig)
   --------------------------------------------------------- */
const AU = { ctx: null, master: null, playing: {} };
function actx() {
  if (!AU.ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    AU.ctx = new C();
    AU.master = AU.ctx.createGain();
    AU.master.gain.value = S.settings.master;
    AU.master.connect(AU.ctx.destination);
  }
  if (AU.ctx.state === 'suspended') AU.ctx.resume();
  return AU.ctx;
}
function tone(freq, start, dur, type = 'sine', vol = 0.25) {
  const c = actx(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g); g.connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}
function sfx(kind) {
  if (!S.settings.sound) return;
  try {
    if (kind === 'done') { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.14, 0.9, 'sine', 0.22)); }
    else if (kind === 'break') { [783.99, 659.25, 523.25].forEach((f, i) => tone(f, i * 0.16, 0.8, 'triangle', 0.2)); }
    else if (kind === 'level') { [523.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.09, 0.5, 'triangle', 0.14)); }
    else if (kind === 'tick') { tone(880, 0, 0.08, 'sine', 0.08); }
    else if (kind === 'pop') { tone(600, 0, 0.12, 'sine', 0.12); tone(900, 0.05, 0.12, 'sine', 0.1); }
  } catch {}
}

function noiseBuffer(type) {
  const c = actx(); const len = c.sampleRate * 4;
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'white') d[i] = w * 0.5;
      else if (type === 'pink') {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      } else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    }
  }
  return buf;
}
function loopNoise(type) {
  const c = actx(); const src = c.createBufferSource();
  src.buffer = noiseBuffer(type); src.loop = true; src.start();
  return src;
}
function filt(type, freq, q = 1) { const f = actx().createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; }

const SOUNDS = [
  { id: 'rain', e: '🌧️', n: 'Regen', d: 'Sanfter Regen am Fenster', build(out) {
      const a = loopNoise('pink'), hp = filt('highpass', 500), lp = filt('lowpass', 6000);
      const b = loopNoise('brown'), lp2 = filt('lowpass', 500); const g2 = actx().createGain(); g2.gain.value = 0.6;
      a.connect(hp).connect(lp).connect(out); b.connect(lp2).connect(g2).connect(out);
      return [a, b];
  } },
  { id: 'ocean', e: '🌊', n: 'Meer', d: 'Wellen, die kommen und gehen', build(out) {
      const c = actx(); const a = loopNoise('brown'), lp = filt('lowpass', 900); const g = c.createGain(); g.gain.value = 0.5;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 0.45;
      lfo.connect(lg).connect(g.gain); lfo.start();
      a.connect(lp).connect(g).connect(out); return [a, lfo];
  } },
  { id: 'wind', e: '🍃', n: 'Wind', d: 'Rauschender Wind im Wald', build(out) {
      const c = actx(); const a = loopNoise('pink'), bp = filt('bandpass', 600, 0.8);
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 350;
      lfo.connect(lg).connect(bp.frequency); lfo.start(); const g = c.createGain(); g.gain.value = 1.4;
      a.connect(bp).connect(g).connect(out); return [a, lfo];
  } },
  { id: 'fire', e: '🔥', n: 'Lagerfeuer', d: 'Knisterndes Feuer', build(out) {
      const c = actx(); const a = loopNoise('brown'), lp = filt('lowpass', 380); const g = c.createGain(); g.gain.value = 0.9;
      a.connect(lp).connect(g).connect(out);
      const crackle = () => {
        const n = c.createBufferSource(), len = Math.floor(c.sampleRate * 0.02), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        n.buffer = b; const hg = c.createGain(); hg.gain.value = Math.random() * 0.5 + 0.1; const hp = filt('highpass', 1500 + Math.random() * 2000);
        n.connect(hp).connect(hg).connect(out); n.start();
      };
      const iv = setInterval(() => { if (Math.random() < 0.55) crackle(); }, 90);
      return [a, { stop: () => clearInterval(iv) }];
  } },
  { id: 'white', e: '☁️', n: 'Weißes Rauschen', d: 'Blendet Geräusche aus', build(out) { const a = loopNoise('white'), g = actx().createGain(); g.gain.value = 0.35; a.connect(g).connect(out); return [a]; } },
  { id: 'pink', e: '🌸', n: 'Rosa Rauschen', d: 'Weicher als weißes Rauschen', build(out) { const a = loopNoise('pink'); a.connect(out); return [a]; } },
  { id: 'brown', e: '🟤', n: 'Braunes Rauschen', d: 'Tief & beruhigend – ideal bei ADHS', build(out) { const a = loopNoise('brown'); a.connect(out); return [a]; } },
  { id: 'binaural', e: '🧠', n: 'Binaural 40 Hz', d: 'Gamma-Beats (Kopfhörer!)', build(out) {
      const c = actx(); const m = c.createChannelMerger(2); const l = c.createOscillator(), r = c.createOscillator();
      l.frequency.value = 200; r.frequency.value = 240; const g = c.createGain(); g.gain.value = 0.18;
      l.connect(m, 0, 0); r.connect(m, 0, 1); m.connect(g).connect(out); l.start(); r.start(); return [l, r];
  } },
];
function toggleSound(id) {
  const c = actx(); if (!c) return toast('Dein Browser unterstützt kein Web-Audio', 'error', '🔇');
  if (AU.playing[id]) {
    const p = AU.playing[id];
    p.gain.gain.setTargetAtTime(0, c.currentTime, 0.15);
    setTimeout(() => { p.nodes.forEach((n) => { try { n.stop(); } catch {} }); p.gain.disconnect(); }, 600);
    delete AU.playing[id];
  } else {
    const def = SOUNDS.find((s) => s.id === id);
    const g = c.createGain(); g.gain.value = 0; g.connect(AU.master);
    const nodes = def.build(g);
    g.gain.setTargetAtTime(S.settings.vol[id] ?? 0.6, c.currentTime, 0.3);
    AU.playing[id] = { gain: g, nodes };
  }
}
function stopAllSounds() { Object.keys(AU.playing).forEach(toggleSound); }

/* ---------------------------------------------------------
   UI primitives: toast, modal, confetti
   --------------------------------------------------------- */
function toast(msg, type = 'info', emoji = 'ℹ️', ms = 2800) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="t-em">${emoji}</span><span>${msg}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
}

let modalOnClose = null;
function openModal(html, { wide = false, cls = '', onClose = null } = {}) {
  closeModal(true);
  const root = $('#modalRoot');
  root.innerHTML = `<div class="modal-back"><div class="modal ${wide ? 'wide' : ''} ${cls}" role="dialog" aria-modal="true">${html}</div></div>`;
  modalOnClose = onClose;
  const back = root.firstElementChild;
  back.addEventListener('mousedown', (e) => { if (e.target === back) closeModal(); });
  setTimeout(() => { const f = $('input:not([type=hidden]):not([type=radio]):not([type=checkbox]),textarea,select', back); f && f.focus(); }, 60);
  return back.firstElementChild;
}
function closeModal(instant = false) {
  const back = $('#modalRoot .modal-back');
  if (!back) return;
  const cb = modalOnClose; modalOnClose = null;
  if (instant) back.remove();
  else { back.classList.add('out'); setTimeout(() => back.remove(), 240); }
  cb && cb();
}

/**
 * Generisches Formular-Modal.
 * fields: [{name,label,type,value,options,placeholder,required,min,max,step,colors}]
 */
function formModal({ title, emoji = '', fields, submit = 'Speichern', onSubmit, onDelete, wide }) {
  const fieldHtml = fields.map((f) => {
    const v = f.value ?? '';
    const req = f.required ? 'required' : '';
    const attrs = `name="${f.name}" id="f_${f.name}" ${req} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.step != null ? `step="${f.step}"` : ''} placeholder="${esc(f.placeholder || '')}"`;
    let input;
    if (f.type === 'select') input = `<select class="select" ${attrs}>${f.options.map((o) => `<option value="${esc(o.v)}" ${String(o.v) === String(v) ? 'selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
    else if (f.type === 'subject') input = `<select class="select" ${attrs}>${subjectOptions(v)}</select>`;
    else if (f.type === 'textarea') input = `<textarea class="textarea" ${attrs} rows="${f.rows || 5}">${esc(v)}</textarea>`;
    else if (f.type === 'colors') input = `<div class="color-pick">${(f.colors || SUBJECT_COLORS).map((c, i) => `<label><input type="radio" name="${f.name}" value="${c}" ${c === v || (!v && i === 0) ? 'checked' : ''}><span style="--c:${c}"></span></label>`).join('')}</div>`;
    else if (f.type === 'row') return `<div class="grid g2" style="gap:12px">${f.html}</div>`;
    else if (f.type === 'html') return f.html;
    else input = `<input class="input" type="${f.type || 'text'}" value="${esc(v)}" ${attrs} autocomplete="off">`;
    return `<div class="field" ${f.half ? 'style="margin-bottom:0"' : ''}><label class="label" for="f_${f.name}">${esc(f.label)}</label>${input}</div>`;
  }).join('');
  const m = openModal(`
    <form id="modalForm" novalidate>
      <h3>${emoji ? `<span>${emoji}</span>` : ''}${esc(title)}</h3>
      ${fieldHtml}
      <div class="modal-actions">
        ${onDelete ? `<button type="button" class="btn danger left" id="mDel">${ic('trash')}Löschen</button>` : ''}
        <button type="button" class="btn ghost" data-act="closeModal">Abbrechen</button>
        <button type="submit" class="btn primary">${esc(submit)}</button>
      </div>
    </form>`, { wide });
  const form = $('#modalForm', m);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const missing = fields.find((f) => f.required && !String(form.elements[f.name]?.value || '').trim());
    if (missing) { form.elements[missing.name].focus(); form.elements[missing.name].animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    for (const k in data) if (typeof data[k] === 'string') data[k] = data[k].trim();
    if (onSubmit(data, form) !== false) closeModal();
  });
  if (onDelete) $('#mDel', m).addEventListener('click', () => { onDelete(); closeModal(); });
  return m;
}
function confirmModal(text, onYes, yes = 'Löschen') {
  const m = openModal(`<h3>🤔 Bist du sicher?</h3><p class="muted">${text}</p>
    <div class="modal-actions"><button class="btn ghost" data-act="closeModal">Abbrechen</button><button class="btn primary" id="cYes">${esc(yes)}</button></div>`);
  $('#cYes', m).addEventListener('click', () => { closeModal(); onYes(); });
}

// Konfetti
const CF = { parts: [], raf: 0 };
function confetti(n = 140) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const st = getComputedStyle(document.documentElement);
  const cols = [st.getPropertyValue('--a1').trim(), st.getPropertyValue('--a2').trim(), '#f59e0b', '#ec4899', '#22c55e', '#ffffff'];
  for (let i = 0; i < n; i++) {
    CF.parts.push({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 16 - 6, r: Math.random() * 6 + 4,
      c: rand(cols), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 0, shape: Math.random() < 0.5,
    });
  }
  if (CF.raf) return;
  const step = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    CF.parts = CF.parts.filter((p) => p.y < innerHeight + 40 && p.life < 260);
    for (const p of CF.parts) {
      p.vy += 0.38; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - p.life / 260);
      if (p.shape) ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 2.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (CF.parts.length) CF.raf = requestAnimationFrame(step); else { CF.raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  };
  CF.raf = requestAnimationFrame(step);
}

const ring = (pct, size = 64, sw = 7, label = '') => {
  const r = (size - sw) / 2, c = 2 * Math.PI * r, off = c * (1 - clamp(pct, 0, 100) / 100);
  return `<div class="ring-wrap" style="width:${size}px;height:${size}px">
    <svg class="ring" width="${size}" height="${size}"><circle class="track" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${sw}"/>
    <circle class="bar" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg>
    <div class="ring-label">${label}</div></div>`;
};
const empty = (emoji, text, btn = '') => `<div class="empty"><span class="e-emoji">${emoji}</span><div>${text}</div>${btn ? `<div class="mt-sm">${btn}</div>` : ''}</div>`;

/* ---------------------------------------------------------
   Navigation
   --------------------------------------------------------- */
const VIEWS = [
  { g: 'Start' },
  { id: 'dashboard', label: 'Übersicht', icon: 'home' },
  { g: 'Planen' },
  { id: 'timetable', label: 'Stundenplan', icon: 'calendar' },
  { id: 'todos', label: 'Aufgaben', icon: 'check' },
  { id: 'exams', label: 'Prüfungen', icon: 'file' },
  { g: 'Lernen' },
  { id: 'timer', label: 'Lern-Timer', icon: 'timer' },
  { id: 'cards', label: 'Karteikarten', icon: 'layers' },
  { id: 'grades', label: 'Noten', icon: 'cap' },
  { id: 'notes', label: 'Notizen', icon: 'note' },
  { g: 'Wohlfühlen' },
  { id: 'habits', label: 'Gewohnheiten', icon: 'flame' },
  { id: 'sounds', label: 'Fokus-Sounds', icon: 'headphones' },
  { id: 'tools', label: 'Tools', icon: 'wrench' },
  { g: 'Fortschritt' },
  { id: 'stats', label: 'Statistik', icon: 'chart' },
  { id: 'achievements', label: 'Erfolge', icon: 'trophy' },
  { id: 'settings', label: 'Einstellungen', icon: 'sliders' },
];
let current = 'dashboard';

function renderNav() {
  $('#nav').innerHTML = VIEWS.map((v) => v.g
    ? `<div class="nav-group">${v.g}</div>`
    : `<a class="nav-item ${v.id === current ? 'active' : ''}" href="#${v.id}" data-view="${v.id}">${ic(v.icon)}<span>${v.label}</span><span class="nav-badge-slot" data-badge="${v.id}"></span></a>`
  ).join('');
  renderSide();
}
function renderSide() {
  const open = S.todos.filter((t) => !t.done).length;
  const soon = S.exams.filter((e) => { const d = daysUntil(e.date); return d >= 0 && d <= 7; }).length;
  const badges = { todos: open ? `<span class="nav-badge">${open}</span>` : '', exams: soon ? `<span class="nav-badge hot">${soon}</span>` : '',
    sounds: Object.keys(AU.playing).length ? `<span class="nav-badge hot">♪</span>` : '' };
  $$('[data-badge]').forEach((el) => (el.outerHTML = `<span class="nav-badge-slot" data-badge="${el.dataset.badge}" style="margin-left:auto">${badges[el.dataset.badge] || ''}</span>`));
  $$('.nav-item').forEach((a) => a.classList.toggle('active', a.dataset.view === current));
  const L = levelInfo();
  $('#sideLevel').innerHTML = `<div class="row"><span>⚡ Level ${L.lv}</span><span class="grad-text">${esc(L.title)}</span></div>
    <div class="progress mt-sm"><i style="width:${L.pct}%"></i></div><div class="sub mt-sm">${L.cur} / ${L.need} XP · 🔥 ${calcStreak()} Tage</div>`;
  $('#sideLevel').onclick = () => go('achievements');
}

function go(view) {
  if (!V[view]) view = 'dashboard';
  if (location.hash !== '#' + view) { history.replaceState(null, '', '#' + view); }
  current = view;
  document.body.classList.remove('menu-open');
  render(false);
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
function render(quiet = false) {
  const main = $('#main');
  const v = VIEWS.find((x) => x.id === current);
  $('#pageTitle').textContent = v ? v.label : '';
  document.title = T.running ? document.title : `${v ? v.label + ' · ' : ''}Nova`;
  main.innerHTML = `<div class="view ${quiet ? 'no-anim' : ''}">${V[current]()}</div>`;
  if (quiet) main.firstElementChild.classList.add('no-anim');
  AFTER[current]?.();
  renderSide();
  updateTimerUI();
}

/* ---------------------------------------------------------
   Timer engine
   --------------------------------------------------------- */
const T = { mode: 'focus', running: false, endAt: 0, total: 0, remaining: 0, round: 1, subject: '', custom: 45, motivIdx: 0, lastMotiv: 0 };
const MODE_LABEL = { focus: 'Fokus', short: 'Kurze Pause', long: 'Lange Pause', custom: 'Eigene Zeit' };
function modeMinutes(m = T.mode) { return m === 'custom' ? T.custom : S.settings.pomo[m]; }
function setMode(m) { T.mode = m; T.running = false; T.total = modeMinutes() * 60; T.remaining = T.total; }
setMode('focus');

function timerStart() {
  actx();
  if (T.remaining <= 0) T.remaining = T.total;
  T.running = true; T.endAt = Date.now() + T.remaining * 1000; T.lastMotiv = 0;
  sfx('tick'); updateTimerUI(true);
}
function timerPause() { T.running = false; T.remaining = Math.max(0, (T.endAt - Date.now()) / 1000); updateTimerUI(true); }
function timerToggle() { T.running ? timerPause() : timerStart(); }
function timerReset() {
  const elapsed = (T.total - (T.running ? (T.endAt - Date.now()) / 1000 : T.remaining)) / 60;
  if ((T.mode === 'focus' || T.mode === 'custom') && elapsed >= 1) {
    logSession(Math.floor(elapsed));
    toast(`${Math.floor(elapsed)} min gespeichert`, 'success', '💾');
  }
  T.running = false; T.remaining = T.total; updateTimerUI(true);
  if (current === 'timer') render(true);
}
function logSession(minutes) {
  if (minutes <= 0) return;
  S.sessions.push({ date: dayKey(), minutes, subject: T.subject, ts: Date.now() });
  const before = minutesOn(dayKey()) - minutes;
  addXP(minutes);
  if (before < S.settings.dailyGoal && before + minutes >= S.settings.dailyGoal) {
    setTimeout(() => { toast('Tagesziel erreicht! Stark! 🎯', 'xp', '🏅', 4000); confetti(200); }, 900);
  }
  commit(false);
}
function timerComplete(skipped = false) {
  T.running = false;
  const wasFocus = T.mode === 'focus' || T.mode === 'custom';
  if (wasFocus && !skipped) {
    logSession(Math.round(T.total / 60));
    sfx('done'); confetti();
    toast(rand(['Session geschafft! 🎉', 'Mega, weiter so! 🚀', 'Fokus-Level: Profi! 💪', 'Das war stark! 🔥']), 'success', '✅', 3500);
    notify('Session geschafft! 🎉', `${Math.round(T.total / 60)} Minuten Fokus. Zeit für eine Pause.`);
  } else if (!skipped) {
    sfx('break'); toast('Pause vorbei – weiter geht\'s! 💪', 'info', '⏰'); notify('Pause vorbei', 'Zurück an die Arbeit – du schaffst das!');
  }
  if (T.mode === 'focus') {
    const next = T.round % S.settings.pomo.rounds === 0 ? 'long' : 'short';
    setMode(next);
  } else if (T.mode === 'short' || T.mode === 'long') {
    if (T.mode === 'long') T.round = 1; else T.round++;
    setMode('focus');
  } else setMode('custom');
  if (S.settings.autoStart && !skipped) timerStart();
  if (current === 'timer') render(true); else updateTimerUI(true);
}
function notify(title, body) {
  if (!S.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  if (!document.hidden) return;
  try { new Notification(title, { body, icon: 'assets/icon.svg' }); } catch {}
}
function timerTick() {
  if (!T.running) return;
  T.remaining = Math.max(0, (T.endAt - Date.now()) / 1000);
  if (T.remaining <= 0) { timerComplete(); return; }
  updateTimerUI();
}
const fmtClock = (sec) => { sec = Math.ceil(sec); const m = Math.floor(sec / 60), s = sec % 60; return `${pad(m)}:${pad(s)}`; };
function updateTimerUI(force = false) {
  const txt = fmtClock(T.remaining);
  const mini = $('#miniTimer');
  const active = T.running || (T.remaining < T.total && T.remaining > 0);
  if (mini) {
    mini.hidden = !(active && current !== 'timer');
    mini.classList.toggle('paused', !T.running);
    mini.innerHTML = `<span class="dot"></span>${txt}`;
  }
  if (T.running) document.title = `${txt} · ${MODE_LABEL[T.mode]} · Nova`;
  const face = $('#tFace');
  if (!face) return;
  $('#tTime').textContent = txt;
  const bar = $('#tBar'); const c = +bar.dataset.c;
  bar.style.strokeDashoffset = c * (1 - T.remaining / T.total);
  $('.timer-card')?.classList.toggle('running', T.running);
  const pb = $('#tPlay');
  if (pb && (force || pb.dataset.state !== String(T.running))) { pb.innerHTML = icFill(T.running ? 'pause' : 'play'); pb.dataset.state = String(T.running); }
  // Motivation wechseln
  if (T.running && Date.now() - T.lastMotiv > 45000) {
    T.lastMotiv = Date.now();
    const el = $('#tMotiv');
    if (el) {
      const pct = 1 - T.remaining / T.total;
      const list = T.mode === 'short' || T.mode === 'long' ? MOTIV_BREAK : MOTIV_FOCUS;
      let msg = rand(list);
      if (T.mode !== 'short' && T.mode !== 'long') {
        if (pct > 0.85) msg = 'Endspurt! Gleich hast du es geschafft 🏁';
        else if (pct > 0.45 && pct < 0.55) msg = 'Halbzeit! Du machst das super 🙌';
      }
      el.classList.add('fade'); setTimeout(() => { el.textContent = msg; el.classList.remove('fade'); }, 400);
    }
  }
}
setInterval(timerTick, 250);

/* ---------------------------------------------------------
   Timetable helpers
   --------------------------------------------------------- */
function todaysLessons(dayIdx = weekdayIdx()) {
  const P = S.timetable.periods;
  return P.map((p, i) => ({ ...p, i, cell: S.timetable.cells[`${dayIdx}-${i}`] })).filter((x) => x.cell && x.cell.subject);
}
function currentPeriod() {
  const n = nowMin();
  return S.timetable.periods.findIndex((p) => n >= toMin(p.s) && n < toMin(p.e));
}

/* ---------------------------------------------------------
   Views
   --------------------------------------------------------- */
const V = {};
const AFTER = {};
const UI = { todoFilter: 'open', todoSort: 'smart', deck: null, study: null, gradeSubject: null, noteSearch: '', lastToggled: null, statsRange: 7 };

/* ----- Dashboard ----- */
V.dashboard = () => {
  const name = S.profile.name;
  const h = new Date().getHours();
  const greet = h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 14 ? 'Hallo' : h < 18 ? 'Guten Tag' : 'Guten Abend';
  const todayMin = minutesOn(dayKey());
  const goal = S.settings.dailyGoal;
  const pct = (todayMin / goal) * 100;
  const streak = calcStreak();
  const open = S.todos.filter((t) => !t.done);
  const dueToday = open.filter((t) => t.due && daysUntil(t.due) <= 0);
  const exams = S.exams.filter((e) => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const next = exams[0];
  const [q, qa] = quoteOfDay();
  const wd = weekdayIdx();
  const lessons = wd < S.settings.days ? todaysLessons(wd) : [];
  const cp = currentPeriod();
  const nm = nowMin();
  const L = levelInfo();
  const cds = S.countdowns.filter((c) => daysUntil(c.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const todoList = [...open].sort(todoSorter).slice(0, 5);
  const dk = dayKey();

  return `<div class="grid stagger">
    <div class="card hero">
      <div>
        <h2>${greet}${name ? `, <span class="grad-text">${esc(name)}</span>` : ''} 👋</h2>
        <div class="date">${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div class="quote">„${esc(q)}“<b>— ${esc(qa)}</b></div>
        <div class="hero-actions">
          <button class="btn primary" data-act="quickFocus">${icFill('play')}Fokus starten</button>
          <button class="btn" data-act="go" data-view="todos">${ic('check')}Aufgaben</button>
          <button class="btn" data-act="go" data-view="timetable">${ic('calendar')}Stundenplan</button>
        </div>
      </div>
      <div class="clock" id="dashClock">--:--<small>Level ${L.lv} · ${esc(L.title)}</small></div>
    </div>

    <div class="grid g4 stagger">
      <div class="card hover stat">${ring(pct, 58, 6, `${Math.min(999, Math.round(pct))}%`)}<div><div class="s-val">${fmtDur(todayMin)}</div><div class="s-lbl">Heute gelernt · Ziel ${fmtDur(goal)}</div></div></div>
      <div class="card hover stat"><div class="s-ic">🔥</div><div><div class="s-val">${streak} ${streak === 1 ? 'Tag' : 'Tage'}</div><div class="s-lbl">Lern-Streak</div></div></div>
      <div class="card hover stat" data-act="go" data-view="todos" style="cursor:pointer"><div class="s-ic">📋</div><div><div class="s-val">${open.length}</div><div class="s-lbl">Offene Aufgaben${dueToday.length ? ` · <span class="overdue">${dueToday.length} fällig</span>` : ''}</div></div></div>
      <div class="card hover stat" data-act="go" data-view="exams" style="cursor:pointer"><div class="s-ic">📅</div><div><div class="s-val">${next ? inDays(daysUntil(next.date)) : '—'}</div><div class="s-lbl">${next ? `Nächste: ${esc(next.title)}` : 'Keine Prüfung geplant'}</div></div></div>
    </div>

    <div class="grid g3 stagger">
      <div class="card">
        <div class="card-title">${ic('calendar')}Heute im Stundenplan<button class="btn sm ghost act" data-act="go" data-view="timetable">Alle</button></div>
        ${lessons.length ? lessons.map((l) => {
          const now = l.i === cp; const past = nm >= toMin(l.e);
          return `<div class="lesson ${now ? 'now' : ''} ${past ? 'past' : ''}"><div class="l-time">${l.s}<br>${l.e}</div><div class="l-bar" style="background:${subjColor(l.cell.subject)}"></div>
            <div class="grow"><div class="l-name">${esc(subjName(l.cell.subject))}</div><div class="tiny muted">${l.i + 1}. Stunde${l.cell.room ? ` · Raum ${esc(l.cell.room)}` : ''}${l.cell.teacher ? ` · ${esc(l.cell.teacher)}` : ''}</div></div></div>`;
        }).join('') : empty(wd >= S.settings.days ? '🏖️' : '🗓️', wd >= S.settings.days ? 'Wochenende! Genieß die Freizeit.' : 'Heute keine Stunden eingetragen.', wd < S.settings.days ? `<button class="btn sm" data-act="go" data-view="timetable">${ic('plus')}Stundenplan füllen</button>` : '')}
      </div>

      <div class="card">
        <div class="card-title">${ic('check')}Aufgaben<button class="btn sm ghost act" data-act="go" data-view="todos">Alle</button></div>
        <form class="quick-add" data-form="quickTodo"><input class="input" name="text" id="dashTodo" placeholder="Neue Aufgabe… ⏎" autocomplete="off"><button class="btn primary" aria-label="Hinzufügen">${ic('plus')}</button></form>
        <div class="mt">${todoList.length ? todoList.map(todoItem).join('') : empty('🎉', 'Alles erledigt!')}</div>
      </div>

      <div class="card">
        <div class="card-title">${ic('flame')}Gewohnheiten heute<button class="btn sm ghost act" data-act="go" data-view="habits">Alle</button></div>
        ${S.habits.length ? S.habits.map((hb) => `<div class="lesson" data-act="habitToggle" data-id="${hb.id}" data-day="${dk}" style="cursor:pointer">
            <span style="font-size:22px">${esc(hb.emoji)}</span><div class="grow bold">${esc(hb.name)}</div>
            <span class="check ${hb.log[dk] ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg></span></div>`).join('') : empty('🌱', 'Noch keine Gewohnheiten.')}
      </div>
    </div>

    <div class="grid g3 stagger">
      <div class="card">
        <div class="card-title">${ic('file')}Kommende Prüfungen</div>
        ${exams.length ? exams.slice(0, 4).map((e) => { const d = daysUntil(e.date); return `<div class="lesson"><div class="l-bar" style="background:${subjColor(e.subject)}"></div><div class="grow"><div class="l-name">${esc(e.title)}</div><div class="tiny muted">${esc(e.type)} · ${fmtDate(e.date)}</div></div><span class="chip ${d <= 3 ? 'prio-high' : d <= 7 ? 'prio-mid' : 'prio-low'}">${inDays(d)}</span></div>`; }).join('') : empty('😌', 'Keine Prüfungen in Sicht.', `<button class="btn sm" data-act="addExam">${ic('plus')}Prüfung eintragen</button>`)}
      </div>
      <div class="card">
        <div class="card-title">${ic('clock')}Countdowns<button class="btn sm ghost act" data-act="addCountdown">${ic('plus')}</button></div>
        ${cds.length ? cds.map((c) => `<div class="countdown-item"><span class="cd-emoji">${esc(c.emoji || '🎉')}</span><div><div class="bold">${esc(c.title)}</div><div class="tiny muted">${fmtDate(c.date)}</div></div><div class="cd-days grad-text">${daysUntil(c.date)}<div class="tiny muted">Tage</div></div></div>`).join('') : empty('⏳', 'Wie lange noch bis zu den Ferien?', `<button class="btn sm" data-act="addCountdown">${ic('plus')}Countdown</button>`)}
      </div>
      <div class="card">
        <div class="card-title">${ic('sparkle')}Schnellstart</div>
        <div class="grid g2" style="gap:10px">
          <button class="btn" data-act="quickFocus">⏱️ 25 min Fokus</button>
          <button class="btn" data-act="go" data-view="cards">🃏 Karteikarten</button>
          <button class="btn" data-act="go" data-view="sounds">🎧 Fokus-Sounds</button>
          <button class="btn" data-act="go" data-view="tools">🧘 Atemübung</button>
          <button class="btn" data-act="addNote">📝 Notiz</button>
          <button class="btn" data-act="addGradeQuick">📈 Note eintragen</button>
        </div>
        <div class="mt"><div class="row between small bold"><span>⚡ Level ${L.lv}</span><span class="muted">${L.cur}/${L.need} XP</span></div><div class="progress mt-sm"><i style="width:${L.pct}%"></i></div></div>
      </div>
    </div>
  </div>`;
};
AFTER.dashboard = () => {
  const tick = () => { const el = $('#dashClock'); if (!el) return; const d = new Date(); el.firstChild.nodeValue = `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  tick();
};
setInterval(() => { if (current === 'dashboard') { const el = $('#dashClock'); if (el) { const d = new Date(); el.firstChild.nodeValue = `${pad(d.getHours())}:${pad(d.getMinutes())}`; } } }, 5000);

/* ----- Timetable ----- */
V.timetable = () => {
  const days = S.settings.days, P = S.timetable.periods, wd = weekdayIdx(), cp = currentPeriod();
  let html = `<div class="tt" style="grid-template-columns: 74px repeat(${days}, minmax(110px, 1fr))"><div></div>`;
  for (let d = 0; d < days; d++) html += `<div class="tt-head ${d === wd ? 'today' : ''}">${DAYS[d]}</div>`;
  P.forEach((p, i) => {
    html += `<div class="tt-period" data-act="editPeriods" title="Zeiten bearbeiten"><b>${i + 1}</b>${p.s}<br>${p.e}</div>`;
    for (let d = 0; d < days; d++) {
      const c = S.timetable.cells[`${d}-${i}`];
      const s = c && subj(c.subject);
      const now = d === wd && i === cp;
      html += s
        ? `<div class="tt-cell filled ${now ? 'now' : ''}" style="--c:${s.color}" data-act="editCell" data-k="${d}-${i}"><div class="n">${esc(s.name)}</div><div class="m">${[c.room && '📍 ' + esc(c.room), c.teacher && esc(c.teacher)].filter(Boolean).join(' · ')}</div></div>`
        : `<div class="tt-cell" data-act="editCell" data-k="${d}-${i}"><div class="plus">+</div></div>`;
    }
  });
  html += '</div>';
  const filled = Object.keys(S.timetable.cells).length;
  const hours = {}; Object.values(S.timetable.cells).forEach((c) => { if (c.subject) hours[c.subject] = (hours[c.subject] || 0) + 1; });
  return `<div class="stagger">
    <div class="section-head" style="margin-top:6px"><h2>Wochenplan</h2><span class="chip">${filled} Stunden</span>
      <div class="act no-print">
        <div class="seg"><button class="${days === 5 ? 'on' : ''}" data-act="setDays" data-n="5">Mo–Fr</button><button class="${days === 6 ? 'on' : ''}" data-act="setDays" data-n="6">Mo–Sa</button></div>
        <button class="btn sm" data-act="editPeriods">${ic('clock')}Zeiten</button>
        <button class="btn sm" data-act="print">${ic('printer')}Drucken</button>
        <button class="btn sm danger" data-act="clearTimetable">${ic('trash')}Leeren</button>
      </div></div>
    <div class="card tt-wrap">${html}</div>
    <div class="section-head no-print"><h2>Fächer</h2><span class="muted small">Tippe auf ein Fach zum Bearbeiten</span><div class="act"><button class="btn sm primary" data-act="addSubject">${ic('plus')}Fach</button></div></div>
    <div class="card no-print"><div class="row wrap">${S.subjects.map((s) => `<span class="subject-chip" style="--c:${s.color}" data-act="editSubject" data-id="${s.id}"><i></i>${esc(s.name)}${hours[s.id] ? `<span class="muted tiny">${hours[s.id]}h</span>` : ''}</span>`).join('')}</div></div>
  </div>`;
};

/* ----- Timer ----- */
V.timer = () => {
  const size = 340, sw = 14, r = (size - sw) / 2, c = 2 * Math.PI * r;
  const today = S.sessions.filter((s) => s.date === dayKey()).reverse();
  const todayMin = minutesOn(dayKey());
  const P = S.settings.pomo;
  return `<div class="timer-layout stagger">
    <div class="card timer-card ${T.running ? 'running' : ''}">
      <div class="seg">${['focus', 'short', 'long', 'custom'].map((m) => `<button class="${T.mode === m ? 'on' : ''}" data-act="timerMode" data-m="${m}">${MODE_LABEL[m]}</button>`).join('')}</div>
      <div class="timer-face" id="tFace">
        <div class="glow"></div>
        <svg viewBox="0 0 ${size} ${size}"><circle class="t-track" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${sw}"/>
          <circle class="t-bar" id="tBar" data-c="${c}" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - T.remaining / T.total)}"/></svg>
        <div class="t-center">
          <div class="t-time" id="tTime">${fmtClock(T.remaining)}</div>
          <div class="t-label">${MODE_LABEL[T.mode]}${T.subject && subj(T.subject) ? ` · ${esc(subjName(T.subject))}` : ''}</div>
          <div class="t-rounds">${Array.from({ length: P.rounds }, (_, i) => `<i class="${i < ((T.round - 1) % P.rounds) + (T.mode !== 'focus' ? 1 : 0) ? 'on' : ''}"></i>`).join('')}</div>
        </div>
      </div>
      <div class="t-controls">
        <button class="icon-btn" data-act="timerReset" title="Zurücksetzen (R)">${ic('reset')}</button>
        <button class="play-btn" id="tPlay" data-act="timerToggle" title="Start/Pause (Leertaste)">${icFill(T.running ? 'pause' : 'play')}</button>
        <button class="icon-btn" data-act="timerSkip" title="Überspringen">${ic('skip')}</button>
        <button class="icon-btn" data-act="zen" title="Zen-Modus (Z)">${ic('max')}</button>
      </div>
      <div class="motiv" id="tMotiv">${T.running ? rand(T.mode === 'short' || T.mode === 'long' ? MOTIV_BREAK : MOTIV_FOCUS) : 'Bereit? Drück auf Play und leg los! 🚀'}</div>
      <div class="row wrap timer-extra mt" style="justify-content:center">
        <select class="select" style="width:auto" data-change="timerSubject">${subjectOptions(T.subject, '📚 Fach wählen (optional)')}</select>
        ${T.mode === 'custom' ? `<div class="row"><input class="input" type="number" min="1" max="240" value="${T.custom}" style="width:90px" data-change="customMin"><span class="muted small">Minuten</span></div>` : ''}
      </div>
    </div>

    <div class="timer-side grid" style="align-content:start">
      <div class="card">
        <div class="card-title">${ic('target')}Heute</div>
        <div class="row" style="gap:18px">${ring((todayMin / S.settings.dailyGoal) * 100, 84, 8, `${Math.round((todayMin / S.settings.dailyGoal) * 100)}%`)}
          <div><div class="avg-big" style="font-size:30px">${fmtDur(todayMin)}</div><div class="muted small">von ${fmtDur(S.settings.dailyGoal)} Tagesziel · ${today.length} Sessions</div></div></div>
        <div class="mt">${today.length ? today.slice(0, 6).map((s) => `<div class="session-row"><span class="chip"><span class="dot" style="background:${subjColor(s.subject)}"></span>${esc(subjName(s.subject) || 'Allgemein')}</span><span class="grow"></span><span class="bold">${s.minutes} min</span><span class="muted tiny">${new Date(s.ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span></div>`).join('') : '<div class="muted small">Noch keine Session heute – starte jetzt!</div>'}</div>
      </div>
      <div class="card">
        <div class="card-title">${ic('sliders')}Pomodoro-Einstellungen</div>
        <div class="grid g2" style="gap:12px">
          ${[['focus', 'Fokus (min)'], ['short', 'Kurze Pause'], ['long', 'Lange Pause'], ['rounds', 'Runden bis lange Pause']].map(([k, l]) => `<div><label class="label">${l}</label><input class="input" type="number" min="1" max="${k === 'rounds' ? 12 : 180}" value="${P[k]}" data-change="pomo" data-k="${k}"></div>`).join('')}
        </div>
        <div class="set-row"><div class="grow"><b>Automatisch weiter</b><span>Nächste Phase startet von selbst</span></div><label class="switch"><input type="checkbox" data-change="setting" data-k="autoStart" ${S.settings.autoStart ? 'checked' : ''}><span></span></label></div>
        <div class="row wrap mt-sm"><button class="btn sm" data-act="go" data-view="sounds">🎧 Fokus-Sounds dazu</button><span class="muted tiny">Tipp: Leertaste = Start/Pause</span></div>
      </div>
    </div>
  </div>`;
};

/* ----- Todos ----- */
const PRIO = { high: ['Hoch', 'prio-high', 0], mid: ['Mittel', 'prio-mid', 1], low: ['Niedrig', 'prio-low', 2] };
function todoSorter(a, b) {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (UI.todoSort === 'new') return b.created - a.created;
  if (UI.todoSort === 'prio') return (PRIO[a.prio]?.[2] ?? 1) - (PRIO[b.prio]?.[2] ?? 1);
  const ad = a.due || '9999', bd = b.due || '9999';
  if (ad !== bd) return ad.localeCompare(bd);
  return (PRIO[a.prio]?.[2] ?? 1) - (PRIO[b.prio]?.[2] ?? 1);
}
function todoItem(t) {
  const d = t.due ? daysUntil(t.due) : null;
  const doneSub = t.subtasks?.length ? `${t.subtasks.filter((x) => x.done).length}/${t.subtasks.length}` : '';
  return `<div class="todo ${t.done ? 'done' : ''}" data-id="${t.id}">
    <span class="check ${t.done ? 'on' : ''} ${UI.lastToggled === t.id ? 'just' : ''}" data-act="todoToggle" data-id="${t.id}" role="checkbox" aria-checked="${t.done}"><svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg></span>
    <div class="grow"><div class="t-text">${esc(t.text)}</div>
      <div class="t-meta">${t.prio && t.prio !== 'mid' ? `<span class="chip ${PRIO[t.prio][1]}">${PRIO[t.prio][0]}</span>` : ''}${subjChip(t.subject)}
      ${d !== null ? `<span class="chip ${!t.done && d < 0 ? 'prio-high' : !t.done && d === 0 ? 'prio-mid' : ''}">📅 ${inDays(d)}</span>` : ''}${doneSub ? `<span class="chip">☑ ${doneSub}</span>` : ''}</div></div>
    <div class="t-actions"><button class="icon-btn sm" data-act="editTodo" data-id="${t.id}" aria-label="Bearbeiten">${ic('edit')}</button><button class="icon-btn sm danger" data-act="delTodo" data-id="${t.id}" aria-label="Löschen">${ic('trash')}</button></div>
  </div>`;
}
V.todos = () => {
  const f = UI.todoFilter;
  const all = S.todos;
  const filters = {
    open: ['Offen', (t) => !t.done], today: ['Heute', (t) => !t.done && t.due && daysUntil(t.due) <= 0],
    week: ['Diese Woche', (t) => !t.done && t.due && daysUntil(t.due) <= 7], done: ['Erledigt', (t) => t.done], all: ['Alle', () => true],
  };
  const list = all.filter(filters[f][1]).sort(todoSorter);
  const doneN = all.filter((t) => t.done).length;
  const pct = all.length ? (doneN / all.length) * 100 : 0;
  return `<div class="stagger">
    <div class="card">
      <form data-form="addTodo" class="grid" style="grid-template-columns: 1fr auto auto auto auto; gap:10px" id="todoForm">
        <input class="input" name="text" id="todoInput" placeholder="Was musst du erledigen? z.B. Mathe S. 42 Nr. 3" autocomplete="off" required>
        <select class="select" name="subject" style="width:auto">${subjectOptions('', 'Fach')}</select>
        <select class="select" name="prio" style="width:auto"><option value="mid">Mittel</option><option value="high">Hoch 🔴</option><option value="low">Niedrig</option></select>
        <input class="input" type="date" name="due" style="width:auto">
        <button class="btn primary">${ic('plus')}Hinzufügen</button>
      </form>
    </div>
    <div class="section-head">
      <div class="seg">${Object.entries(filters).map(([k, [l, fn]]) => `<button class="${f === k ? 'on' : ''}" data-act="todoFilter" data-f="${k}">${l} <span class="muted">${all.filter(fn).length}</span></button>`).join('')}</div>
      <div class="act"><select class="select" style="width:auto;padding:8px 34px 8px 12px" data-change="todoSort"><option value="smart" ${UI.todoSort === 'smart' ? 'selected' : ''}>Nach Fälligkeit</option><option value="prio" ${UI.todoSort === 'prio' ? 'selected' : ''}>Nach Priorität</option><option value="new" ${UI.todoSort === 'new' ? 'selected' : ''}>Neueste zuerst</option></select>
      ${doneN ? `<button class="btn sm danger" data-act="clearDone">${ic('trash')}Erledigte löschen</button>` : ''}</div>
    </div>
    <div class="card" style="padding:16px 22px"><div class="row between small bold"><span>Fortschritt</span><span>${doneN} / ${all.length} erledigt</span></div><div class="progress mt-sm"><i style="width:${pct}%"></i></div></div>
    <div class="mt">${list.length ? list.map(todoItem).join('') : empty(f === 'done' ? '🫙' : '🎉', f === 'done' ? 'Noch nichts erledigt.' : 'Nichts zu tun – genieß es! (oder füg was hinzu)')}</div>
  </div>`;
};
AFTER.todos = () => { if (UI.focusTodo) { $('#todoInput')?.focus(); UI.focusTodo = false; } };

/* ----- Exams ----- */
V.exams = () => {
  const up = S.exams.filter((e) => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const past = S.exams.filter((e) => daysUntil(e.date) < 0).sort((a, b) => b.date.localeCompare(a.date));
  const urg = (d) => (d <= 2 ? 'var(--danger)' : d <= 7 ? 'var(--warn)' : 'var(--success)');
  const card = (e, isPast) => {
    const d = daysUntil(e.date);
    const studied = S.sessions.filter((s) => s.subject && s.subject === e.subject && s.date <= e.date && daysUntil(s.date) >= -21 + (isPast ? 0 : 0)).reduce((a, s) => a + s.minutes, 0);
    return `<div class="card hover exam" style="${isPast ? 'opacity:.7' : ''}">
      <div class="days" style="--u:${isPast ? 'var(--muted)' : urg(d)}"><b>${Math.abs(d)}</b><span>${isPast ? 'Tage her' : d === 1 ? 'Tag' : 'Tage'}</span></div>
      <div class="grow"><div class="e-title">${esc(e.title)}</div>
        <div class="row wrap mt-sm"><span class="chip">${esc(e.type)}</span>${subjChip(e.subject)}<span class="chip">📅 ${fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</span>${e.subject ? `<span class="chip">⏱️ ${fmtDur(studied)} gelernt</span>` : ''}</div>
        ${e.topics ? `<div class="small muted mt-sm" style="white-space:pre-wrap">${esc(e.topics)}</div>` : ''}
        <div class="row wrap mt-sm">
          ${isPast ? `<button class="btn sm primary" data-act="examGrade" data-id="${e.id}">${ic('cap')}Note eintragen</button>` : `<button class="btn sm primary" data-act="studyFor" data-id="${e.id}">${icFill('play')}Jetzt lernen</button>`}
          <button class="btn sm" data-act="editExam" data-id="${e.id}">${ic('edit')}Bearbeiten</button>
        </div></div></div>`;
  };
  return `<div class="stagger">
    <div class="section-head" style="margin-top:6px"><h2>Anstehend</h2><span class="chip">${up.length}</span><div class="act"><button class="btn primary" data-act="addExam">${ic('plus')}Prüfung eintragen</button></div></div>
    <div class="grid g2">${up.length ? up.map((e) => card(e, false)).join('') : `<div class="card span2">${empty('😎', 'Keine anstehenden Prüfungen. Trag Klausuren, Tests und Referate ein, um den Überblick zu behalten.')}</div>`}</div>
    ${past.length ? `<div class="section-head"><h2>Vergangen</h2><span class="chip">${past.length}</span></div><div class="grid g2">${past.map((e) => card(e, true)).join('')}</div>` : ''}
  </div>`;
};

/* ----- Grades ----- */
const isPoints = () => S.settings.gradeSystem === 'points';
function gradeTone(v) {
  const n = isPoints() ? (17 - v) / 3 : v; // Punkte → ungefähr Note
  return n <= 1.5 ? '#22c55e' : n <= 2.5 ? '#84cc16' : n <= 3.5 ? '#eab308' : n <= 4.5 ? '#f97316' : '#f43f5e';
}
function avgOf(list) {
  const w = list.reduce((a, g) => a + (+g.weight || 1), 0);
  return w ? list.reduce((a, g) => a + g.value * (+g.weight || 1), 0) / w : null;
}
const fmtGrade = (v) => (v == null ? '—' : isPoints() ? v.toFixed(1).replace('.', ',') : v.toFixed(2).replace('.', ','));
const GRADE_TYPES = [['Klausur', 2], ['Test', 1], ['Mündlich', 1], ['Referat', 1], ['Hausaufgabe', 0.5], ['Sonstiges', 1]];
V.grades = () => {
  const bySub = S.subjects.map((s) => ({ s, list: S.grades.filter((g) => g.subject === s.id) })).filter((x) => x.list.length);
  const subAvgs = bySub.map((x) => avgOf(x.list));
  const total = subAvgs.length ? subAvgs.reduce((a, b) => a + b, 0) / subAvgs.length : null;
  const best = bySub.length ? bySub.reduce((a, x) => { const v = avgOf(x.list); return (isPoints() ? v > a.v : v < a.v) ? { x, v } : a; }, { x: null, v: isPoints() ? -1 : 99 }) : null;
  return `<div class="stagger">
    <div class="grid g3">
      <div class="card stat"><div class="s-ic">🎓</div><div><div class="avg-big" style="color:${total != null ? gradeTone(total) : 'inherit'}">${fmtGrade(total)}</div><div class="s-lbl">Gesamtdurchschnitt</div></div></div>
      <div class="card stat"><div class="s-ic">🏅</div><div><div class="s-val">${best?.x ? esc(best.x.s.name) : '—'}</div><div class="s-lbl">Bestes Fach${best?.x ? ` · ${fmtGrade(best.v)}` : ''}</div></div></div>
      <div class="card stat"><div class="s-ic">🧾</div><div><div class="s-val">${S.grades.length}</div><div class="s-lbl">Noten eingetragen</div></div></div>
    </div>
    <div class="section-head"><h2>Fächer</h2>
      <div class="seg"><button class="${!isPoints() ? 'on' : ''}" data-act="gradeSystem" data-v="notes">Noten 1–6</button><button class="${isPoints() ? 'on' : ''}" data-act="gradeSystem" data-v="points">Punkte 0–15</button></div>
      <div class="act"><button class="btn" data-act="targetCalc">${ic('target')}Wunschnote-Rechner</button><button class="btn primary" data-act="addGrade">${ic('plus')}Note</button></div></div>
    ${bySub.length ? `<div class="grid auto">${bySub.map(({ s, list }) => { const a = avgOf(list); return `<div class="card hover subject-grade-card">
        <div class="head"><span class="subject-chip" style="--c:${s.color};cursor:default"><i></i>${esc(s.name)}</span><span class="avg" style="color:${gradeTone(a)}">${fmtGrade(a)}</span></div>
        <div class="grades-list">${list.sort((x, y) => (x.date || '').localeCompare(y.date || '')).map((g) => `<span class="grade" style="--g:${gradeTone(g.value)}" data-act="editGrade" data-id="${g.id}" title="${esc(g.type)} · Gewicht ${g.weight}${g.note ? ' · ' + esc(g.note) : ''}">${String(g.value).replace('.', ',')}${+g.weight !== 1 ? `<small>×${String(g.weight).replace('.', ',')}</small>` : ''}</span>`).join('')}
          <button class="grade" style="--g:var(--muted)" data-act="addGrade" data-sub="${s.id}">+</button></div>
        <div class="tiny muted mt-sm">${list.length} Noten · Tipp: Note antippen zum Bearbeiten</div></div>`; }).join('')}</div>`
      : `<div class="card">${empty('📊', 'Noch keine Noten. Trag deine erste Note ein und behalte deinen Schnitt im Blick!', `<button class="btn primary" data-act="addGrade">${ic('plus')}Note eintragen</button>`)}</div>`}
  </div>`;
};

/* ----- Flashcards ----- */
V.cards = () => {
  if (UI.study) return studyView();
  if (UI.deck) return deckView();
  const decks = S.decks;
  return `<div class="stagger">
    <div class="section-head" style="margin-top:6px"><h2>Deine Decks</h2><span class="chip">${decks.length}</span><div class="act"><button class="btn primary" data-act="addDeck">${ic('plus')}Neues Deck</button></div></div>
    ${decks.length ? `<div class="grid auto">${decks.map((d) => {
      const n = d.cards.length; const mastered = d.cards.filter((c) => (c.box || 1) >= 4).length;
      const boxes = [1, 2, 3, 4, 5].map((b) => d.cards.filter((c) => (c.box || 1) === b).length);
      return `<div class="card hover deck-card" data-act="openDeck" data-id="${d.id}">
        <div class="row between"><span class="deck-emoji">${esc(d.emoji || '🃏')}</span>${subjChip(d.subject)}</div>
        <h3>${esc(d.name)}</h3><div class="muted small">${n} Karten · ${mastered} gemeistert</div>
        <div class="boxes" title="Leitner-Boxen 1–5">${boxes.map((b) => `<i><b style="transform:scaleX(${n ? b / n : 0})"></b></i>`).join('')}</div>
        <div class="row mt"><button class="btn sm primary" data-act="studyDeck" data-id="${d.id}" ${n ? '' : 'disabled'}>${icFill('play')}Lernen</button></div></div>`;
    }).join('')}</div>`
      : `<div class="card">${empty('🃏', 'Erstelle dein erstes Deck – z.B. Englisch-Vokabeln oder Bio-Begriffe. Gelernt wird mit dem Leitner-System.', `<button class="btn primary" data-act="addDeck">${ic('plus')}Deck erstellen</button> <button class="btn" data-act="demoDeck">✨ Beispiel-Deck</button>`)}</div>`}
  </div>`;
};
function deckView() {
  const d = S.decks.find((x) => x.id === UI.deck);
  if (!d) { UI.deck = null; return V.cards(); }
  return `<div class="stagger">
    <div class="section-head" style="margin-top:6px"><button class="btn sm" data-act="closeDeck">${ic('back')}Zurück</button><h2>${esc(d.emoji || '🃏')} ${esc(d.name)}</h2><span class="chip">${d.cards.length} Karten</span>
      <div class="act"><button class="btn sm" data-act="editDeck" data-id="${d.id}">${ic('edit')}Deck</button><button class="btn sm" data-act="bulkCards">📋 Mehrere einfügen</button><button class="btn sm primary" data-act="studyDeck" data-id="${d.id}" ${d.cards.length ? '' : 'disabled'}>${icFill('play')}Lernen</button></div></div>
    <div class="card"><form data-form="addCard" class="grid" style="grid-template-columns:1fr 1fr auto;gap:10px">
      <input class="input" name="q" id="cardQ" placeholder="Vorderseite (Frage / Begriff)" required autocomplete="off"><input class="input" name="a" placeholder="Rückseite (Antwort)" required autocomplete="off"><button class="btn primary">${ic('plus')}</button></form></div>
    <div class="card mt">${d.cards.length ? d.cards.map((c) => `<div class="card-row"><div class="bold">${esc(c.q)}</div><div class="muted">${esc(c.a)}</div><div class="row"><span class="chip" title="Leitner-Box">📦 ${c.box || 1}</span><button class="icon-btn sm" data-act="editCard" data-id="${c.id}">${ic('edit')}</button><button class="icon-btn sm danger" data-act="delCard" data-id="${c.id}">${ic('trash')}</button></div></div>`).join('') : empty('✍️', 'Noch keine Karten. Füg oben welche hinzu!')}</div>
  </div>`;
}
AFTER.cards = () => { if (UI.focusCard) { $('#cardQ')?.focus(); UI.focusCard = false; } };
function startStudy(deckId) {
  const d = S.decks.find((x) => x.id === deckId); if (!d || !d.cards.length) return;
  const queue = shuffle(d.cards).sort((a, b) => (a.box || 1) - (b.box || 1)).slice(0, 30).map((c) => c.id);
  UI.study = { deck: deckId, queue, i: 0, flipped: false, right: 0, wrong: 0 };
  UI.deck = deckId;
  render();
}
function studyView() {
  const st = UI.study; const d = S.decks.find((x) => x.id === st.deck);
  if (!d) { UI.study = null; return V.cards(); }
  if (st.i >= st.queue.length) {
    const pct = Math.round((st.right / Math.max(1, st.right + st.wrong)) * 100);
    return `<div class="card center" style="max-width:560px;margin:20px auto;padding:40px">
      <div style="font-size:64px">${pct >= 80 ? '🏆' : pct >= 50 ? '💪' : '📚'}</div><h2 style="font-size:26px;font-weight:800;margin-top:10px">Runde geschafft!</h2>
      <p class="muted mt-sm">${st.right} gewusst · ${st.wrong} nochmal üben</p>
      <div class="row mt" style="justify-content:center">${ring(pct, 110, 10, `<span style="font-size:22px">${pct}%</span>`)}</div>
      <div class="row mt" style="justify-content:center"><button class="btn" data-act="closeStudy">Zurück zum Deck</button><button class="btn primary" data-act="studyDeck" data-id="${d.id}">${ic('reset')}Nochmal</button></div></div>`;
  }
  const c = d.cards.find((x) => x.id === st.queue[st.i]);
  if (!c) { st.i++; return studyView(); }
  return `<div class="stagger" style="max-width:680px;margin:0 auto">
    <div class="section-head" style="margin-top:6px"><button class="btn sm" data-act="closeStudy">${ic('x')}Beenden</button><h2>${esc(d.name)}</h2><span class="chip" style="margin-left:auto">${st.i + 1} / ${st.queue.length}</span></div>
    <div class="progress"><i style="width:${(st.i / st.queue.length) * 100}%"></i></div>
    <div class="flip-scene mt"><div class="flip-card ${st.flipped ? 'flipped' : ''}" id="flipCard" data-act="flip">
      <div class="flip-face front"><span class="side">FRAGE · Box ${c.box || 1}</span>${esc(c.q)}<span class="hint">Tippen oder Leertaste zum Umdrehen</span></div>
      <div class="flip-face back"><span class="side">ANTWORT</span>${esc(c.a)}</div></div></div>
    <div class="row mt" style="justify-content:center;gap:14px">
      <button class="btn lg" data-act="studyAnswer" data-ok="0" ${st.flipped ? '' : 'disabled'}>😕 Nochmal <kbd>1</kbd></button>
      <button class="btn lg primary" data-act="studyAnswer" data-ok="1" ${st.flipped ? '' : 'disabled'}>😎 Gewusst <kbd>2</kbd></button></div>
  </div>`;
}
function studyAnswer(ok) {
  const st = UI.study; const d = S.decks.find((x) => x.id === st.deck); const c = d.cards.find((x) => x.id === st.queue[st.i]);
  if (ok) { c.box = Math.min(5, (c.box || 1) + 1); st.right++; addXP(2, true); }
  else { c.box = 1; st.wrong++; }
  S.stats.reviews++;
  st.i++; st.flipped = false;
  if (st.i >= st.queue.length) { confetti(); sfx('done'); }
  commit();
}

/* ----- Notes ----- */
V.notes = () => {
  const list = [...S.notes].sort((a, b) => (b.pinned - a.pinned) || b.updated - a.updated);
  return `<div class="stagger">
    <div class="section-head" style="margin-top:6px">
      <div class="row grow" style="max-width:420px"><input class="input" placeholder="🔍 Notizen durchsuchen…" id="noteSearch" value="${esc(UI.noteSearch)}" data-input="noteSearch"></div>
      <div class="act"><button class="btn primary" data-act="addNote">${ic('plus')}Neue Notiz</button></div></div>
    ${list.length ? `<div class="notes-grid">${list.map((n) => `<div class="note" style="--nc:${n.color}" data-act="editNote" data-id="${n.id}" data-search="${esc((n.title + ' ' + n.body).toLowerCase())}">
        <h3><span>${esc(n.title || 'Ohne Titel')}</span>${n.pinned ? `<span class="pin">${ic('pin', 'ic-sm')}</span>` : ''}</h3><p>${esc(n.body)}</p><div class="n-foot">${relTime(n.updated)}</div></div>`).join('')}</div>`
      : `<div class="card">${empty('📝', 'Halte Ideen, Merksätze und Formeln fest.', `<button class="btn primary" data-act="addNote">${ic('plus')}Erste Notiz</button>`)}</div>`}
  </div>`;
};
AFTER.notes = () => filterNotes();
function filterNotes() {
  const q = UI.noteSearch.toLowerCase();
  $$('.note').forEach((n) => (n.style.display = !q || n.dataset.search.includes(q) ? '' : 'none'));
}

/* ----- Habits ----- */
V.habits = () => {
  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
  const today = dayKey();
  const rate = (h) => { let n = 0; for (let i = 0; i < 30; i++) if (h.log[dayKey(addDays(new Date(), -i))]) n++; return Math.round((n / 30) * 100); };
  const doneToday = S.habits.filter((h) => h.log[today]).length;
  return `<div class="stagger">
    <div class="grid g3">
      <div class="card stat">${ring(S.habits.length ? (doneToday / S.habits.length) * 100 : 0, 58, 6, `${doneToday}/${S.habits.length}`)}<div><div class="s-val">Heute</div><div class="s-lbl">Gewohnheiten erledigt</div></div></div>
      <div class="card stat"><div class="s-ic">🔥</div><div><div class="s-val">${Math.max(0, ...S.habits.map(habitStreak))} Tage</div><div class="s-lbl">Längster aktueller Streak</div></div></div>
      <div class="card stat"><div class="s-ic">📈</div><div><div class="s-val">${S.habits.length ? Math.round(S.habits.reduce((a, h) => a + rate(h), 0) / S.habits.length) : 0}%</div><div class="s-lbl">Ø Erfolgsquote (30 Tage)</div></div></div>
    </div>
    <div class="section-head"><h2>Tracker</h2><span class="muted small">Tippe auf einen Tag zum Abhaken</span><div class="act"><button class="btn primary" data-act="addHabit">${ic('plus')}Gewohnheit</button></div></div>
    <div class="card habits-scroll"><div>
      <div class="habit" style="padding-top:0"><div></div>${days.map((d) => `<div class="habit-head ${dayKey(d) === today ? 'today' : ''}">${DAYS_SHORT[weekdayIdx(d)]}<br>${d.getDate()}</div>`).join('')}<div class="habit-head" style="text-align:right">Streak</div></div>
      ${S.habits.length ? S.habits.map((h) => `<div class="habit"><div class="h-name" data-act="editHabit" data-id="${h.id}"><span class="em">${esc(h.emoji)}</span><span>${esc(h.name)}</span></div>
        ${days.map((d) => { const k = dayKey(d); return `<button class="h-day ${h.log[k] ? 'on' : ''}" data-act="habitToggle" data-id="${h.id}" data-day="${k}" aria-label="${k}"></button>`; }).join('')}
        <div class="h-streak">🔥 ${habitStreak(h)}<div class="tiny muted">${rate(h)}%</div></div></div>`).join('') : empty('🌱', 'Füg eine Gewohnheit hinzu, die du aufbauen willst.')}
    </div></div>
  </div>`;
};

/* ----- Sounds ----- */
V.sounds = () => `<div class="stagger">
  <div class="card row wrap" style="gap:18px"><div class="s-ic" style="font-size:28px">🎧</div><div class="grow"><div class="bold">Mische deine perfekte Lern-Atmosphäre</div><div class="muted small">Mehrere Sounds gleichzeitig möglich · alles wird live im Browser erzeugt · läuft weiter, wenn du die Seite wechselst</div></div>
    <div style="min-width:200px"><label class="label">Gesamtlautstärke</label><input type="range" min="0" max="1" step="0.01" value="${S.settings.master}" data-input="master"></div>
    <button class="btn" data-act="stopSounds">${ic('pause')}Alle stoppen</button></div>
  <div class="grid auto-sm mt">${SOUNDS.map((s) => `<div class="card hover sound ${AU.playing[s.id] ? 'on' : ''}" data-act="sound" data-id="${s.id}">
    <div class="eq"><i></i><i></i><i></i><i></i></div><span class="s-emoji">${s.e}</span><h3>${s.n}</h3><div class="muted small">${s.d}</div>
    <input type="range" min="0" max="1" step="0.01" value="${S.settings.vol[s.id] ?? 0.6}" data-input="vol" data-id="${s.id}" aria-label="Lautstärke ${s.n}"></div>`).join('')}</div>
  <div class="card mt"><div class="card-title">💡 Presets</div><div class="row wrap">
    <button class="btn" data-act="preset" data-p="rain,fire">☕ Gemütlich (Regen + Feuer)</button>
    <button class="btn" data-act="preset" data-p="ocean,wind">🏝️ Strand</button>
    <button class="btn" data-act="preset" data-p="brown">🎯 Deep Focus</button>
    <button class="btn" data-act="preset" data-p="rain,binaural">🧠 Lern-Boost</button></div></div>
</div>`;

/* ----- Tools ----- */
const BR = { on: false, phase: 0, rounds: 0, t: null };
const BR_PHASES = [['Einatmen', 1.9], ['Halten', 1.9], ['Ausatmen', 1], ['Halten', 1]];
function breathStep() {
  const c = $('#brCircle'), tx = $('#brText'), rn = $('#brRounds');
  if (!BR.on) return;
  const [label, scale] = BR_PHASES[BR.phase];
  if (c) c.style.transform = `scale(${scale})`;
  if (tx) tx.textContent = label;
  BR.t = setTimeout(() => {
    BR.phase = (BR.phase + 1) % 4;
    if (BR.phase === 0) {
      BR.rounds++;
      if (rn) rn.textContent = `${BR.rounds} Runden`;
      if (BR.rounds === 4) { S.stats.breaths++; save(); checkAchievements(); toast('Super entspannt! 🧘', 'success', '🌿'); }
    }
    breathStep();
  }, 4000);
}
function breathToggle() {
  BR.on = !BR.on; clearTimeout(BR.t);
  if (BR.on) { BR.phase = 0; BR.rounds = 0; breathStep(); }
  else { const c = $('#brCircle'); if (c) c.style.transform = 'scale(1)'; const tx = $('#brText'); if (tx) tx.textContent = 'Start'; }
  const b = $('#brBtn'); if (b) b.textContent = BR.on ? 'Stoppen' : 'Starten';
}
V.tools = () => {
  const cds = [...S.countdowns].sort((a, b) => a.date.localeCompare(b.date));
  return `<div class="grid g3 stagger">
    <div class="card">
      <div class="card-title">🧘 Box-Atmung</div><div class="muted small">4 Sek. ein – 4 halten – 4 aus – 4 halten. Hilft gegen Prüfungsstress.</div>
      <div class="breath-stage"><div class="breath-ring"></div><div class="breath-circle" id="brCircle"></div><div class="breath-text" id="brText">${BR.on ? '' : 'Start'}</div></div>
      <div class="row between"><span class="muted small" id="brRounds">${BR.rounds} Runden</span><button class="btn primary" id="brBtn" data-act="breath">${BR.on ? 'Stoppen' : 'Starten'}</button></div>
    </div>

    <div class="card">
      <div class="card-title">🎲 Zufall</div>
      <div class="row" style="justify-content:space-around;min-height:110px">
        <div class="center"><span class="dice" id="dice">🎲</span><div class="mt-sm"><button class="btn sm" data-act="rollDice">Würfeln</button></div></div>
        <div class="center"><div class="coin" id="coin">?</div><div class="mt-sm"><button class="btn sm" data-act="flipCoin">Münze</button></div></div>
      </div>
      <div class="row mt"><input class="input" type="number" id="rMin" value="1" style="width:80px"><span class="muted">bis</span><input class="input" type="number" id="rMax" value="100" style="width:90px"><button class="btn" data-act="randNum">Zahl</button></div>
      <div class="result-box mt-sm center" id="randOut" style="font-size:22px">–</div>
    </div>

    <div class="card">
      <div class="card-title">💯 Notenschlüssel</div><div class="muted small">Welche Note bei wie vielen Punkten?</div>
      <div class="row mt"><input class="input" type="number" id="nsGot" placeholder="Erreicht" min="0"><span class="muted">/</span><input class="input" type="number" id="nsMax" placeholder="Max" min="1"></div>
      <div class="result-box mt-sm" id="nsOut">Gib deine Punkte ein</div>
      <div class="tiny muted mt-sm">Schlüssel: ≥92% 1 · ≥81% 2 · ≥67% 3 · ≥50% 4 · ≥30% 5 · sonst 6</div>
    </div>

    <div class="card span2">
      <div class="card-title">👥 Gruppen & Namen-Losung</div>
      <textarea class="textarea" id="names" placeholder="Ein Name pro Zeile (oder mit Komma getrennt)" style="min-height:90px">${esc(localStorage.getItem('nova-names') || '')}</textarea>
      <div class="row wrap mt-sm"><span class="muted small">Gruppengröße</span><input class="input" type="number" id="gSize" value="3" min="1" style="width:80px"><button class="btn primary" data-act="makeGroups">${ic('shuffle')}Gruppen bilden</button><button class="btn" data-act="pickName">🎯 Wer ist dran?</button></div>
      <div class="mt" id="groupsOut"></div>
    </div>

    <div class="card">
      <div class="card-title">％ Prozentrechner</div>
      <div class="row"><input class="input" type="number" id="pA" placeholder="%" style="width:80px"><span class="muted small">% von</span><input class="input" type="number" id="pB" placeholder="Wert"></div>
      <div class="result-box mt-sm" id="pOut1">=</div>
      <div class="row mt"><input class="input" type="number" id="pC" placeholder="Teil"><span class="muted small">von</span><input class="input" type="number" id="pD" placeholder="Ganzes"></div>
      <div class="result-box mt-sm" id="pOut2">= %</div>
    </div>

    <div class="card span2">
      <div class="card-title">🔤 Wörter- & Zeichenzähler</div>
      <textarea class="textarea" id="wcText" placeholder="Text für Aufsatz, Referat oder Bewerbung hier einfügen…"></textarea>
      <div class="count-grid"><div><b id="wcW">0</b><span>Wörter</span></div><div><b id="wcC">0</b><span>Zeichen</span></div><div><b id="wcS">0</b><span>Sätze</span></div><div><b id="wcR">0 min</b><span>Lesezeit</span></div></div>
    </div>

    <div class="card">
      <div class="card-title">⏳ Countdowns<button class="btn sm primary act" data-act="addCountdown">${ic('plus')}</button></div>
      ${cds.length ? cds.map((c) => { const d = daysUntil(c.date); return `<div class="countdown-item" data-act="editCountdown" data-id="${c.id}" style="cursor:pointer"><span class="cd-emoji">${esc(c.emoji || '🎉')}</span><div><div class="bold">${esc(c.title)}</div><div class="tiny muted">${fmtDate(c.date)}</div></div><div class="cd-days ${d >= 0 ? 'grad-text' : 'muted'}">${d >= 0 ? d : '✓'}<div class="tiny muted">${d >= 0 ? 'Tage' : 'vorbei'}</div></div></div>`; }).join('') : empty('🏖️', 'Ferien, Geburtstag, Klassenfahrt…')}
    </div>
  </div>`;
};
AFTER.tools = () => {
  if (BR.on) { clearTimeout(BR.t); breathStep(); }
  const ns = () => {
    const g = +$('#nsGot').value, m = +$('#nsMax').value;
    if (!m || $('#nsGot').value === '') return ($('#nsOut').textContent = 'Gib deine Punkte ein');
    const p = (g / m) * 100; const n = p >= 92 ? 1 : p >= 81 ? 2 : p >= 67 ? 3 : p >= 50 ? 4 : p >= 30 ? 5 : 6;
    $('#nsOut').innerHTML = `<span style="color:${gradeTone(isPoints() ? 17 - n * 3 : n)};font-size:20px">Note ${n}</span> <span class="muted small">· ${p.toFixed(1).replace('.', ',')}%</span>`;
  };
  $('#nsGot').oninput = ns; $('#nsMax').oninput = ns;
  const pc = () => {
    const a = parseFloat($('#pA').value), b = parseFloat($('#pB').value), c = parseFloat($('#pC').value), d = parseFloat($('#pD').value);
    $('#pOut1').textContent = isFinite(a) && isFinite(b) ? `= ${+(a * b / 100).toFixed(4)}` : '=';
    $('#pOut2').textContent = isFinite(c) && isFinite(d) && d ? `= ${+(c / d * 100).toFixed(2)} %` : '= %';
  };
  ['pA', 'pB', 'pC', 'pD'].forEach((id) => ($('#' + id).oninput = pc));
  $('#wcText').oninput = (e) => {
    const t = e.target.value; const w = (t.trim().match(/\S+/g) || []).length;
    $('#wcW').textContent = w; $('#wcC').textContent = t.length;
    $('#wcS').textContent = (t.match(/[^.!?]+[.!?]+/g) || []).length; $('#wcR').textContent = `${Math.max(0, Math.ceil(w / 200))} min`;
  };
  $('#names').oninput = (e) => localStorage.setItem('nova-names', e.target.value);
};
const getNames = () => ($('#names')?.value || '').split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);

/* ----- Stats ----- */
V.stats = () => {
  const range = UI.statsRange;
  const days = Array.from({ length: range }, (_, i) => addDays(new Date(), i - range + 1));
  const vals = days.map((d) => minutesOn(dayKey(d)));
  const max = Math.max(60, ...vals);
  const total = totalMinutes();
  const activeDays = new Set(S.sessions.map((s) => s.date)).size;
  const bySub = {}; S.sessions.forEach((s) => (bySub[s.subject || ''] = (bySub[s.subject || ''] || 0) + s.minutes));
  const subRows = Object.entries(bySub).sort((a, b) => b[1] - a[1]);
  const subMax = Math.max(1, ...subRows.map((r) => r[1]));
  // Heatmap 18 Wochen
  const weeks = 18; const start = addDays(new Date(), -(weeks * 7 - 1) - weekdayIdx(addDays(new Date(), -(weeks * 7 - 1))));
  const cells = []; const todayK = dayKey();
  for (let i = 0; i < weeks * 7 + 7; i++) {
    const d = addDays(start, i); const k = dayKey(d);
    if (k > todayK) { if (weekdayIdx(d) === 0) break; cells.push('<i class="future"></i>'); continue; }
    const m = minutesOn(k); const l = m === 0 ? 0 : m < 25 ? 1 : m < 60 ? 2 : m < 120 ? 3 : 4;
    cells.push(`<i data-l="${l}" title="${fmtDate(k)}: ${m} min"></i>`);
  }
  const hourDist = Array(24).fill(0); S.sessions.forEach((s) => (hourDist[new Date(s.ts).getHours()] += s.minutes));
  const bestHour = hourDist.indexOf(Math.max(...hourDist));
  return `<div class="stagger">
    <div class="grid g4">
      <div class="card stat"><div class="s-ic">⏱️</div><div><div class="s-val">${fmtDur(total)}</div><div class="s-lbl">Gesamte Lernzeit</div></div></div>
      <div class="card stat"><div class="s-ic">🎯</div><div><div class="s-val">${S.sessions.length}</div><div class="s-lbl">Sessions</div></div></div>
      <div class="card stat"><div class="s-ic">🔥</div><div><div class="s-val">${bestStreak()} Tage</div><div class="s-lbl">Bester Streak</div></div></div>
      <div class="card stat"><div class="s-ic">✅</div><div><div class="s-val">${S.stats.todosDone}</div><div class="s-lbl">Aufgaben erledigt</div></div></div>
    </div>
    <div class="grid g3 mt">
      <div class="card span2"><div class="card-title">${ic('chart')}Lernzeit<div class="act seg"><button class="${range === 7 ? 'on' : ''}" data-act="statsRange" data-n="7">7 Tage</button><button class="${range === 14 ? 'on' : ''}" data-act="statsRange" data-n="14">14 Tage</button><button class="${range === 30 ? 'on' : ''}" data-act="statsRange" data-n="30">30 Tage</button></div></div>
        <div class="bars" style="gap:${range > 14 ? 4 : 12}px">${vals.map((v, i) => `<div class="b ${i === vals.length - 1 ? 'today' : ''}"><i style="height:${(v / max) * 100}%;animation-delay:${i * 0.03}s" data-v="${v} min"></i><span>${range > 14 ? (i % 3 === 0 ? days[i].getDate() : '') : DAYS_SHORT[weekdayIdx(days[i])]}</span></div>`).join('')}</div>
        <div class="row wrap mt small muted"><span>Ø ${fmtDur(vals.reduce((a, b) => a + b, 0) / range)} / Tag</span><span>·</span><span>${activeDays} aktive Tage insgesamt</span>${S.sessions.length ? `<span>·</span><span>Produktivste Uhrzeit: ${bestHour}–${bestHour + 1} Uhr</span>` : ''}</div></div>
      <div class="card"><div class="card-title">${ic('cap')}Nach Fach</div>
        ${subRows.length ? subRows.map(([id, m]) => `<div class="hbar" style="--c:${id ? subjColor(id) : 'var(--muted)'}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(subjName(id) || 'Allgemein')}</span><div class="progress"><i style="width:${(m / subMax) * 100}%"></i></div><span class="muted">${fmtDur(m)}</span></div>`).join('') : empty('📊', 'Noch keine Daten.')}</div>
    </div>
    <div class="card mt"><div class="card-title">${ic('calendar')}Aktivität (letzte ${weeks} Wochen)</div><div class="heat">${cells.join('')}</div>
      <div class="row small muted mt-sm">Weniger <span class="heat" style="display:flex;grid-auto-flow:initial"><i></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i></span> Mehr</div></div>
  </div>`;
};

/* ----- Achievements ----- */
V.achievements = () => {
  const L = levelInfo(); const got = ACH.filter((a) => S.achievements[a.id]).length;
  return `<div class="stagger">
    <div class="card level-hero"><div class="level-badge">${L.lv}</div><div class="grow">
      <div class="muted small bold">DEIN LEVEL</div><div style="font-size:28px;font-weight:800" class="grad-text">${esc(L.title)}</div>
      <div class="progress mt-sm" style="height:12px"><i style="width:${L.pct}%"></i></div>
      <div class="row between small muted mt-sm"><span>${L.cur} / ${L.need} XP bis Level ${L.lv + 1}</span><span>Gesamt: ${S.profile.xp} XP</span></div>
      <div class="tiny muted mt-sm">XP gibt's für: 1 XP pro Lernminute · 10 XP pro Aufgabe · 5 XP pro Gewohnheit · 2 XP pro gewusster Karteikarte · 5 XP pro Note</div></div></div>
    <div class="section-head"><h2>Erfolge</h2><span class="chip">${got} / ${ACH.length}</span></div>
    <div class="grid auto-sm">${ACH.map((a) => { const on = S.achievements[a.id]; return `<div class="card hover ach ${on ? 'on' : ''}"><span class="a-emoji">${a.e}</span><h3>${a.n}</h3><p>${a.d}</p>${on ? `<div class="tiny grad-text bold mt-sm">✓ ${new Date(on).toLocaleDateString('de-DE')}</div>` : '<div class="tiny muted mt-sm">🔒 Gesperrt</div>'}</div>`; }).join('')}</div>
  </div>`;
};

/* ----- Settings ----- */
const ACCENTS = { violet: ['#8b5cf6', '#22d3ee'], ocean: ['#3b82f6', '#06b6d4'], sunset: ['#f97316', '#ec4899'], mint: ['#10b981', '#a3e635'], rose: ['#f43f5e', '#a855f7'], gold: ['#f59e0b', '#ef4444'] };
V.settings = () => `<div class="grid g2 stagger">
  <div class="card"><div class="card-title">👤 Profil</div>
    <div class="field"><label class="label">Dein Name</label><input class="input" value="${esc(S.profile.name)}" data-change="name" placeholder="Wie sollen wir dich nennen?"></div>
    <div class="field"><label class="label">Tägliches Lernziel: <b>${fmtDur(S.settings.dailyGoal)}</b></label><input type="range" min="15" max="360" step="15" value="${S.settings.dailyGoal}" data-change="goal"></div>
  </div>
  <div class="card"><div class="card-title">🎨 Aussehen</div>
    <div class="set-row"><div class="grow"><b>Design</b><span>Hell, dunkel oder wie dein System</span></div><div class="seg">${[['dark', '🌙'], ['light', '☀️'], ['auto', '💻']].map(([k, l]) => `<button class="${S.settings.theme === k ? 'on' : ''}" data-act="setTheme" data-v="${k}">${l}</button>`).join('')}</div></div>
    <div class="set-row"><div class="grow"><b>Akzentfarbe</b><span>Deine Lieblingsfarben</span></div><div class="accent-pick">${Object.entries(ACCENTS).map(([k, [a, b]]) => `<button class="${S.settings.accent === k ? 'on' : ''}" style="background:linear-gradient(135deg,${a},${b})" data-act="setAccent" data-v="${k}" aria-label="${k}"></button>`).join('')}</div></div>
  </div>
  <div class="card"><div class="card-title">🔔 Sound & Benachrichtigungen</div>
    <div class="set-row"><div class="grow"><b>Soundeffekte</b><span>Töne bei Timer-Ende & Erfolgen</span></div><label class="switch"><input type="checkbox" data-change="setting" data-k="sound" ${S.settings.sound ? 'checked' : ''}><span></span></label></div>
    <div class="set-row"><div class="grow"><b>Browser-Benachrichtigungen</b><span>Wenn der Timer im Hintergrund abläuft</span></div><label class="switch"><input type="checkbox" data-change="notify" ${S.settings.notify ? 'checked' : ''}><span></span></label></div>
    <div class="set-row"><div class="grow"><b>Ton testen</b></div><button class="btn sm" data-act="testSound">🔊 Abspielen</button></div>
  </div>
  <div class="card"><div class="card-title">📚 Schule</div>
    <div class="set-row"><div class="grow"><b>Notensystem</b><span>Sek I (1–6) oder Oberstufe (0–15 Punkte)</span></div><div class="seg"><button class="${!isPoints() ? 'on' : ''}" data-act="gradeSystem" data-v="notes">1–6</button><button class="${isPoints() ? 'on' : ''}" data-act="gradeSystem" data-v="points">0–15</button></div></div>
    <div class="set-row"><div class="grow"><b>Schultage</b><span>Für den Stundenplan</span></div><div class="seg"><button class="${S.settings.days === 5 ? 'on' : ''}" data-act="setDays" data-n="5">Mo–Fr</button><button class="${S.settings.days === 6 ? 'on' : ''}" data-act="setDays" data-n="6">Mo–Sa</button></div></div>
  </div>
  <div class="card span2"><div class="card-title">💾 Daten</div>
    <p class="muted small">Alle Daten werden nur lokal in deinem Browser gespeichert – nichts landet auf einem Server. Mach ab und zu ein Backup, um nichts zu verlieren, oder um deine Daten auf ein anderes Gerät zu übertragen.</p>
    <div class="row wrap mt"><button class="btn primary" data-act="exportData">${ic('download')}Backup herunterladen</button>
      <label class="btn">${ic('upload')}Backup laden<input type="file" accept="application/json,.json" hidden data-change="importData"></label>
      <button class="btn danger" data-act="resetData">${ic('trash')}Alles zurücksetzen</button></div>
    <div class="tiny muted mt">Tastenkürzel: <kbd>Strg</kbd>+<kbd>K</kbd> Suche · <kbd>Leertaste</kbd> Timer Start/Pause · <kbd>N</kbd> Neue Aufgabe · <kbd>Z</kbd> Zen-Modus · <kbd>1</kbd>–<kbd>9</kbd> Seiten wechseln</div>
  </div>
</div>`;

/* ---------------------------------------------------------
   Modals für Datensätze
   --------------------------------------------------------- */
function todoModal(t) {
  formModal({
    title: t ? 'Aufgabe bearbeiten' : 'Neue Aufgabe', emoji: '📋',
    fields: [
      { name: 'text', label: 'Aufgabe', value: t?.text, required: true, placeholder: 'z.B. Vokabeln Unit 4 lernen' },
      { type: 'row', html: `<div class="field"><label class="label">Fach</label><select class="select" name="subject">${subjectOptions(t?.subject)}</select></div>
        <div class="field"><label class="label">Priorität</label><select class="select" name="prio">${Object.entries(PRIO).map(([k, [l]]) => `<option value="${k}" ${(t?.prio || 'mid') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>` },
      { name: 'due', label: 'Fällig am', type: 'date', value: t?.due },
      { name: 'notes', label: 'Notizen', type: 'textarea', value: t?.notes, rows: 3 },
    ],
    onSubmit: (d) => {
      if (t) Object.assign(t, d);
      else S.todos.push({ id: uid(), done: false, created: Date.now(), ...d });
      commit();
    },
    onDelete: t ? () => { S.todos = S.todos.filter((x) => x !== t); commit(); } : null,
  });
}
function examModal(e, preset = {}) {
  formModal({
    title: e ? 'Prüfung bearbeiten' : 'Neue Prüfung', emoji: '📅',
    fields: [
      { name: 'title', label: 'Titel', value: e?.title, required: true, placeholder: 'z.B. Mathe-Klausur Funktionen' },
      { type: 'row', html: `<div class="field"><label class="label">Fach</label><select class="select" name="subject">${subjectOptions(e?.subject ?? preset.subject)}</select></div>
        <div class="field"><label class="label">Art</label><select class="select" name="type">${['Klausur', 'Test', 'Referat', 'Vokabeltest', 'Mündliche Prüfung', 'Abgabe', 'Sonstiges'].map((x) => `<option ${e?.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>` },
      { name: 'date', label: 'Datum', type: 'date', value: e?.date || dayKey(addDays(new Date(), 7)), required: true },
      { name: 'topics', label: 'Themen / Lernstoff', type: 'textarea', value: e?.topics, rows: 3, placeholder: 'Was kommt dran?' },
    ],
    onSubmit: (d) => {
      if (e) Object.assign(e, d); else { S.exams.push({ id: uid(), ...d }); toast('Prüfung eingetragen – du schaffst das!', 'success', '📅'); }
      commit();
    },
    onDelete: e ? () => { S.exams = S.exams.filter((x) => x !== e); commit(); } : null,
  });
}
function gradeModal(g, preset = {}) {
  const pts = isPoints();
  const typeOpts = GRADE_TYPES.map(([t]) => `<option ${(g?.type || preset.type) === t ? 'selected' : ''}>${t}</option>`).join('');
  const m = formModal({
    title: g ? 'Note bearbeiten' : 'Note eintragen', emoji: '📈',
    fields: [
      { name: 'subject', label: 'Fach', type: 'subject', value: g?.subject ?? preset.subject, required: true },
      { type: 'row', html: `<div class="field"><label class="label">${pts ? 'Punkte (0–15)' : 'Note (1–6)'}</label><input class="input" name="value" type="number" step="${pts ? 1 : 0.1}" min="${pts ? 0 : 1}" max="${pts ? 15 : 6}" value="${g?.value ?? ''}" required placeholder="${pts ? 'z.B. 11' : 'z.B. 2,3'}"></div>
        <div class="field"><label class="label">Art</label><select class="select" name="type" id="gType">${typeOpts}</select></div>` },
      { type: 'row', html: `<div class="field"><label class="label">Gewichtung</label><input class="input" name="weight" id="gWeight" type="number" step="0.25" min="0.25" value="${g?.weight ?? preset.weight ?? 2}"></div>
        <div class="field"><label class="label">Datum</label><input class="input" type="date" name="date" value="${g?.date || dayKey()}"></div>` },
      { name: 'note', label: 'Notiz (optional)', value: g?.note, placeholder: 'z.B. Thema' },
    ],
    onSubmit: (d) => {
      if (!d.subject) { toast('Bitte ein Fach wählen', 'error', '⚠️'); return false; }
      const v = parseFloat(String(d.value).replace(',', '.'));
      if (!isFinite(v) || v < (pts ? 0 : 1) || v > (pts ? 15 : 6)) { toast(pts ? 'Punkte zwischen 0 und 15' : 'Note zwischen 1 und 6', 'error', '⚠️'); return false; }
      const obj = { ...d, value: v, weight: parseFloat(d.weight) || 1 };
      if (g) Object.assign(g, obj); else { S.grades.push({ id: uid(), ...obj }); addXP(5, true); toast('Note gespeichert', 'success', '📈'); }
      commit();
    },
    onDelete: g ? () => { S.grades = S.grades.filter((x) => x !== g); commit(); } : null,
  });
  const gt = $('#gType', m);
  if (!g && !preset.weight) $('#gWeight', m).value = GRADE_TYPES.find(([t]) => t === gt.value)?.[1] ?? 1;
  gt.addEventListener('change', () => ($('#gWeight', m).value = GRADE_TYPES.find(([t]) => t === gt.value)?.[1] ?? 1));
}
function targetCalcModal() {
  const pts = isPoints();
  const m = openModal(`<h3>🎯 Wunschnote-Rechner</h3>
    <p class="muted small">Welche Note brauchst du in der nächsten Arbeit, um deinen Wunsch-Schnitt zu erreichen?</p>
    <div class="field mt"><label class="label">Fach</label><select class="select" id="tcSub">${subjectOptions(UI.gradeSubject || S.grades[0]?.subject || '')}</select></div>
    <div class="grid g2" style="gap:12px"><div class="field"><label class="label">Wunsch-Schnitt</label><input class="input" type="number" step="0.1" id="tcTarget" value="${pts ? 12 : 2}"></div>
    <div class="field"><label class="label">Gewicht der nächsten Note</label><input class="input" type="number" step="0.25" id="tcW" value="2"></div></div>
    <div class="result-box" id="tcOut">–</div>
    <div class="modal-actions"><button class="btn primary" data-act="closeModal">Fertig</button></div>`);
  const calc = () => {
    const sub = $('#tcSub', m).value, target = parseFloat($('#tcTarget', m).value), w = parseFloat($('#tcW', m).value) || 1;
    const list = S.grades.filter((g) => g.subject === sub);
    const out = $('#tcOut', m);
    if (!sub) return (out.textContent = 'Wähle ein Fach');
    if (!list.length) return (out.innerHTML = 'Noch keine Noten in diesem Fach – jede Note ≤ Wunsch reicht 😉');
    const W = list.reduce((a, g) => a + (+g.weight || 1), 0), sum = list.reduce((a, g) => a + g.value * (+g.weight || 1), 0);
    const need = (target * (W + w) - sum) / w;
    const cur = sum / W;
    const lo = pts ? 0 : 1, hi = pts ? 15 : 6;
    let msg;
    if (pts ? need <= lo : need >= hi) msg = `✅ Schon sicher! Selbst mit ${pts ? 0 : 6} bleibst du bei ${fmtGrade((sum + (pts ? 0 : 6) * w) / (W + w))}.`;
    else if (pts ? need > hi : need < lo) msg = `😬 Leider nicht mehr mit einer Note erreichbar. Bestmöglich: ${fmtGrade((sum + (pts ? 15 : 1) * w) / (W + w))}`;
    else msg = `Du brauchst mindestens <b style="font-size:22px;color:${gradeTone(need)}">${pts ? Math.ceil(need) : (Math.floor(need * 10) / 10).toFixed(1).replace('.', ',')}</b> <span class="muted small">(aktuell ${fmtGrade(cur)})</span>`;
    out.innerHTML = msg;
  };
  ['#tcSub', '#tcTarget', '#tcW'].forEach((s) => $(s, m).addEventListener('input', calc));
  calc();
}
function subjectModal(s) {
  formModal({
    title: s ? 'Fach bearbeiten' : 'Neues Fach', emoji: '📚',
    fields: [
      { name: 'name', label: 'Name', value: s?.name, required: true, placeholder: 'z.B. Französisch' },
      { name: 'color', label: 'Farbe', type: 'colors', value: s?.color || SUBJECT_COLORS[S.subjects.length % SUBJECT_COLORS.length] },
    ],
    onSubmit: (d) => { if (s) Object.assign(s, d); else S.subjects.push({ id: uid(), ...d }); commit(); },
    onDelete: s ? () => confirmModal(`„${esc(s.name)}“ wird gelöscht und aus dem Stundenplan entfernt.`, () => {
      S.subjects = S.subjects.filter((x) => x !== s);
      for (const k in S.timetable.cells) if (S.timetable.cells[k].subject === s.id) delete S.timetable.cells[k];
      commit();
    }) : null,
  });
}
function cellModal(k) {
  const c = S.timetable.cells[k] || {};
  const [d, p] = k.split('-').map(Number); const per = S.timetable.periods[p];
  const m = formModal({
    title: `${DAYS[d]}, ${p + 1}. Stunde`, emoji: '🗓️',
    fields: [
      { name: 'subject', label: `Fach (${per.s}–${per.e})`, type: 'subject', value: c.subject },
      { type: 'html', html: `<div class="row wrap" style="margin:-6px 0 14px">${S.subjects.slice(0, 12).map((s) => `<span class="subject-chip" style="--c:${s.color};padding:5px 10px;font-size:12px" data-pick="${s.id}"><i></i>${esc(s.name)}</span>`).join('')}<span class="subject-chip" style="--c:#64748b;padding:5px 10px;font-size:12px" data-act="addSubjectFromCell" data-k="${k}">+ Fach</span></div>` },
      { type: 'row', html: `<div class="field"><label class="label">Raum</label><input class="input" name="room" value="${esc(c.room || '')}" placeholder="z.B. A204" autocomplete="off"></div>
        <div class="field"><label class="label">Lehrer:in</label><input class="input" name="teacher" value="${esc(c.teacher || '')}" placeholder="z.B. Fr. Müller" autocomplete="off"></div>` },
      { type: 'html', html: `<label class="row small" style="margin-bottom:6px;cursor:pointer"><label class="switch"><input type="checkbox" name="double"><span></span></label>Doppelstunde (auch ${p + 2}. Stunde)</label>` },
    ],
    onSubmit: (data) => {
      const val = { subject: data.subject, room: data.room, teacher: data.teacher };
      if (!data.subject) delete S.timetable.cells[k]; else S.timetable.cells[k] = val;
      if (data.double && p + 1 < S.timetable.periods.length) { if (data.subject) S.timetable.cells[`${d}-${p + 1}`] = { ...val }; else delete S.timetable.cells[`${d}-${p + 1}`]; }
      commit();
    },
    onDelete: S.timetable.cells[k] ? () => { delete S.timetable.cells[k]; commit(); } : null,
  });
  $$('[data-pick]', m).forEach((el) => el.addEventListener('click', () => { $('select[name=subject]', m).value = el.dataset.pick; $$('[data-pick]', m).forEach((x) => (x.style.outline = '')); el.style.outline = '2px solid var(--text)'; }));
}
function periodsModal() {
  const P = S.timetable.periods;
  const rows = () => P.map((p, i) => `<div class="row" style="margin-bottom:8px"><b style="width:28px">${i + 1}.</b><input class="input" type="time" name="s${i}" value="${p.s}"><span class="muted">–</span><input class="input" type="time" name="e${i}" value="${p.e}"></div>`).join('');
  const m = openModal(`<form id="perForm"><h3>⏰ Stundenzeiten</h3><div id="perRows">${rows()}</div>
    <div class="row"><button type="button" class="btn sm" id="perAdd">${ic('plus')}Stunde</button><button type="button" class="btn sm danger" id="perDel">${ic('trash')}Letzte entfernen</button></div>
    <div class="modal-actions"><button type="button" class="btn ghost" data-act="closeModal">Abbrechen</button><button class="btn primary">Speichern</button></div></form>`);
  const read = () => { const f = $('#perForm', m); P.forEach((p, i) => { p.s = f.elements['s' + i].value || p.s; p.e = f.elements['e' + i].value || p.e; }); };
  $('#perAdd', m).onclick = () => { read(); const last = P[P.length - 1]; const s = last ? toMin(last.e) + 5 : 480; P.push({ s: fromMin(s), e: fromMin(s + 45) }); $('#perRows', m).innerHTML = rows(); };
  $('#perDel', m).onclick = () => { read(); if (P.length > 1) { P.pop(); for (const k in S.timetable.cells) if (+k.split('-')[1] >= P.length) delete S.timetable.cells[k]; $('#perRows', m).innerHTML = rows(); } };
  $('#perForm', m).onsubmit = (e) => { e.preventDefault(); read(); closeModal(); commit(); toast('Zeiten gespeichert', 'success', '⏰'); };
}
function noteModal(n) {
  formModal({
    title: n ? 'Notiz bearbeiten' : 'Neue Notiz', emoji: '📝', wide: true,
    fields: [
      { name: 'title', label: 'Titel', value: n?.title, placeholder: 'Titel' },
      { name: 'body', label: 'Inhalt', type: 'textarea', value: n?.body, rows: 10, placeholder: 'Schreib los…' },
      { name: 'color', label: 'Farbe', type: 'colors', colors: NOTE_COLORS, value: n?.color },
      { type: 'html', html: `<label class="row small" style="cursor:pointer"><label class="switch"><input type="checkbox" name="pinned" ${n?.pinned ? 'checked' : ''}><span></span></label>📌 Anheften</label>` },
    ],
    onSubmit: (d) => {
      if (!d.title && !d.body) return true;
      const obj = { title: d.title, body: d.body, color: d.color, pinned: !!d.pinned, updated: Date.now() };
      if (n) Object.assign(n, obj); else S.notes.push({ id: uid(), ...obj });
      commit();
    },
    onDelete: n ? () => { S.notes = S.notes.filter((x) => x !== n); commit(); } : null,
  });
}
function habitModal(h) {
  formModal({
    title: h ? 'Gewohnheit bearbeiten' : 'Neue Gewohnheit', emoji: '🌱',
    fields: [
      { type: 'row', html: `<div class="field"><label class="label">Emoji</label><input class="input" name="emoji" value="${esc(h?.emoji || '⭐')}" maxlength="4" style="font-size:20px;text-align:center"></div>
        <div class="field"><label class="label">Name</label><input class="input" name="name" value="${esc(h?.name || '')}" required placeholder="z.B. 10 Seiten lesen"></div>` },
      { type: 'html', html: `<div class="row wrap" style="margin-bottom:10px">${['📖 Lesen', '🧘 Meditieren', '🛏️ Vor 23 Uhr schlafen', '🥦 Gesund essen', '🎸 Instrument üben', '🇬🇧 Vokabeln', '🚶 Spaziergang', '🙏 Dankbarkeit'].map((x) => `<span class="chip click" data-sugg="${x}">${x}</span>`).join('')}</div>` },
    ],
    onSubmit: (d) => {
      if (!d.name) return false;
      if (h) Object.assign(h, { name: d.name, emoji: d.emoji || '⭐' }); else S.habits.push({ id: uid(), name: d.name, emoji: d.emoji || '⭐', log: {} });
      commit();
    },
    onDelete: h ? () => { S.habits = S.habits.filter((x) => x !== h); commit(); } : null,
  });
  $$('[data-sugg]').forEach((el) => el.addEventListener('click', () => {
    const [e, ...rest] = el.dataset.sugg.split(' ');
    $('#modalForm [name=emoji]').value = e; $('#modalForm [name=name]').value = rest.join(' ');
  }));
}
function deckModal(d) {
  formModal({
    title: d ? 'Deck bearbeiten' : 'Neues Deck', emoji: '🃏',
    fields: [
      { type: 'row', html: `<div class="field"><label class="label">Emoji</label><input class="input" name="emoji" value="${esc(d?.emoji || '🃏')}" maxlength="4" style="font-size:20px;text-align:center"></div>
        <div class="field"><label class="label">Name</label><input class="input" name="name" value="${esc(d?.name || '')}" required placeholder="z.B. Englisch Unit 3"></div>` },
      { name: 'subject', label: 'Fach', type: 'subject', value: d?.subject },
    ],
    onSubmit: (x) => {
      if (!x.name) return false;
      if (d) Object.assign(d, x); else { const nd = { id: uid(), cards: [], ...x }; S.decks.push(nd); UI.deck = nd.id; UI.focusCard = true; }
      commit();
    },
    onDelete: d ? () => confirmModal(`Deck „${esc(d.name)}“ mit ${d.cards.length} Karten löschen?`, () => { S.decks = S.decks.filter((x) => x !== d); UI.deck = null; commit(); }) : null,
  });
}
function countdownModal(c) {
  formModal({
    title: c ? 'Countdown bearbeiten' : 'Neuer Countdown', emoji: '⏳',
    fields: [
      { type: 'row', html: `<div class="field"><label class="label">Emoji</label><input class="input" name="emoji" value="${esc(c?.emoji || '🏖️')}" maxlength="4" style="font-size:20px;text-align:center"></div>
        <div class="field"><label class="label">Titel</label><input class="input" name="title" value="${esc(c?.title || '')}" required placeholder="z.B. Sommerferien"></div>` },
      { name: 'date', label: 'Datum', type: 'date', value: c?.date || dayKey(addDays(new Date(), 30)), required: true },
    ],
    onSubmit: (d) => { if (c) Object.assign(c, d); else S.countdowns.push({ id: uid(), ...d }); commit(); },
    onDelete: c ? () => { S.countdowns = S.countdowns.filter((x) => x !== c); commit(); } : null,
  });
}

/* ---------------------------------------------------------
   Command palette
   --------------------------------------------------------- */
function openPalette() {
  const items = [
    ...VIEWS.filter((v) => v.id).map((v) => ({ l: v.label, k: 'Seite', icon: v.icon, run: () => go(v.id) })),
    { l: 'Fokus-Timer starten', k: 'Aktion', icon: 'play', run: () => { go('timer'); if (!T.running) timerStart(); } },
    { l: 'Neue Aufgabe', k: 'Aktion', icon: 'plus', run: () => todoModal() },
    { l: 'Neue Prüfung', k: 'Aktion', icon: 'file', run: () => examModal() },
    { l: 'Note eintragen', k: 'Aktion', icon: 'cap', run: () => gradeModal() },
    { l: 'Neue Notiz', k: 'Aktion', icon: 'note', run: () => noteModal() },
    { l: 'Neues Karteikarten-Deck', k: 'Aktion', icon: 'layers', run: () => { go('cards'); deckModal(); } },
    { l: 'Wunschnote berechnen', k: 'Aktion', icon: 'target', run: () => targetCalcModal() },
    { l: 'Theme wechseln (hell/dunkel)', k: 'Aktion', icon: 'moon', run: () => toggleTheme() },
    { l: 'Alle Sounds stoppen', k: 'Aktion', icon: 'pause', run: () => { stopAllSounds(); render(true); } },
    { l: 'Zen-Modus', k: 'Aktion', icon: 'max', run: () => { go('timer'); zen(); } },
    { l: 'Backup herunterladen', k: 'Aktion', icon: 'download', run: () => exportData() },
    ...S.todos.filter((t) => !t.done).map((t) => ({ l: t.text, k: 'Aufgabe', icon: 'check', run: () => todoModal(t) })),
    ...S.notes.map((n) => ({ l: n.title || n.body.slice(0, 40), k: 'Notiz', icon: 'note', run: () => noteModal(n) })),
    ...S.decks.map((d) => ({ l: d.name, k: 'Deck', icon: 'layers', run: () => { UI.deck = d.id; UI.study = null; go('cards'); } })),
  ];
  const m = openModal(`<div class="p-search">${ic('search')}<input id="pIn" placeholder="Suche Seiten, Aktionen, Aufgaben, Notizen…" autocomplete="off"><kbd>Esc</kbd></div><div class="p-list" id="pList"></div>`, { cls: 'palette' });
  let sel = 0, list = items;
  const draw = () => {
    $('#pList', m).innerHTML = list.slice(0, 40).map((it, i) => `<div class="p-item ${i === sel ? 'sel' : ''}" data-i="${i}">${ic(it.icon)}<span>${esc(it.l)}</span><span class="p-kind">${it.k}</span></div>`).join('') || '<div class="empty">Nichts gefunden 🤷</div>';
    $('.p-item.sel', m)?.scrollIntoView({ block: 'nearest' });
  };
  const run = (i) => { const it = list[i]; if (!it) return; closeModal(true); it.run(); };
  const inp = $('#pIn', m);
  inp.addEventListener('input', () => { const q = inp.value.toLowerCase().trim(); list = q ? items.filter((it) => it.l.toLowerCase().includes(q) || it.k.toLowerCase().includes(q)) : items; sel = 0; draw(); });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, Math.min(list.length, 40) - 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); draw(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });
  $('#pList', m).addEventListener('click', (e) => { const it = e.target.closest('.p-item'); if (it) run(+it.dataset.i); });
  draw();
}

/* ---------------------------------------------------------
   Theme
   --------------------------------------------------------- */
function applyTheme() {
  const t = S.settings.theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : S.settings.theme;
  document.documentElement.dataset.theme = t;
  document.documentElement.dataset.accent = S.settings.accent;
  $('meta[name=theme-color]').content = t === 'light' ? '#f4f4fb' : '#0a0a12';
  $('#themeBtn').innerHTML = ic(t === 'light' ? 'moon' : 'sun');
}
function toggleTheme() {
  const cur = document.documentElement.dataset.theme;
  S.settings.theme = cur === 'light' ? 'dark' : 'light';
  applyTheme(); save(); if (current === 'settings') render(true);
}
function zen() {
  const on = !document.body.classList.contains('zen');
  document.body.classList.toggle('zen', on);
  try { if (on) document.documentElement.requestFullscreen?.(); else if (document.fullscreenElement) document.exitFullscreen?.(); } catch {}
  if (on) toast('Zen-Modus · Esc zum Beenden', 'info', '🧘', 2200);
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('zen'); });

/* ---------------------------------------------------------
   Data import/export
   --------------------------------------------------------- */
function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `nova-backup-${dayKey()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Backup heruntergeladen', 'success', '💾');
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!data || typeof data !== 'object' || !data.settings) throw new Error('format');
      S = deepMerge(DEFAULT(), data); save(); applyTheme(); renderNav(); render(); toast('Backup geladen!', 'success', '✅');
    } catch { toast('Ungültige Backup-Datei', 'error', '⚠️'); }
  };
  r.readAsText(file);
}

/* ---------------------------------------------------------
   Actions (event delegation)
   --------------------------------------------------------- */
const A = {
  go: (el) => go(el.dataset.view),
  toggleMenu: () => document.body.classList.toggle('menu-open'),
  toggleTheme,
  openPalette,
  closeModal: () => closeModal(),
  print: () => window.print(),
  quickFocus: () => { setMode('focus'); go('timer'); timerStart(); },

  // Timer
  timerToggle, timerReset: () => timerReset(),
  timerSkip: () => timerComplete(true),
  timerMode: (el) => { if (T.running && !confirm('Timer läuft – wirklich wechseln?')) return; setMode(el.dataset.m); render(true); },
  zen,

  // Timetable
  editCell: (el) => cellModal(el.dataset.k),
  editPeriods: periodsModal,
  setDays: (el) => { S.settings.days = +el.dataset.n; commit(); },
  addSubject: () => subjectModal(),
  addSubjectFromCell: (el) => { const k = el.dataset.k; closeModal(true); formModal({ title: 'Neues Fach', emoji: '📚', fields: [{ name: 'name', label: 'Name', required: true }, { name: 'color', label: 'Farbe', type: 'colors', value: SUBJECT_COLORS[S.subjects.length % SUBJECT_COLORS.length] }], onSubmit: (d) => { const s = { id: uid(), ...d }; S.subjects.push(s); S.timetable.cells[k] = { ...(S.timetable.cells[k] || {}), subject: s.id }; commit(); } }); },
  editSubject: (el) => subjectModal(subj(el.dataset.id)),
  clearTimetable: () => confirmModal('Alle Einträge im Stundenplan werden gelöscht.', () => { S.timetable.cells = {}; commit(); }),

  // Todos
  todoToggle: (el) => {
    const t = S.todos.find((x) => x.id === el.dataset.id); if (!t) return;
    t.done = !t.done; t.doneAt = t.done ? Date.now() : null;
    UI.lastToggled = t.id;
    if (t.done) { S.stats.todosDone++; addXP(10, true); sfx('pop'); if (!S.todos.some((x) => !x.done)) { confetti(); toast('Alle Aufgaben erledigt! 🎉', 'success', '🏆'); } }
    else { S.stats.todosDone = Math.max(0, S.stats.todosDone - 1); addXP(-10, true); }
    commit();
    setTimeout(() => (UI.lastToggled = null), 600);
  },
  editTodo: (el) => todoModal(S.todos.find((x) => x.id === el.dataset.id)),
  delTodo: (el) => { S.todos = S.todos.filter((x) => x.id !== el.dataset.id); commit(); toast('Aufgabe gelöscht', 'info', '🗑️'); },
  todoFilter: (el) => { UI.todoFilter = el.dataset.f; render(true); },
  clearDone: () => confirmModal('Alle erledigten Aufgaben löschen?', () => { S.todos = S.todos.filter((t) => !t.done); commit(); }),

  // Exams
  addExam: () => examModal(),
  editExam: (el) => examModal(S.exams.find((x) => x.id === el.dataset.id)),
  studyFor: (el) => { const e = S.exams.find((x) => x.id === el.dataset.id); T.subject = e?.subject || ''; setMode('focus'); go('timer'); timerStart(); },
  examGrade: (el) => { const e = S.exams.find((x) => x.id === el.dataset.id); gradeModal(null, { subject: e?.subject, type: e?.type === 'Klausur' ? 'Klausur' : 'Test', weight: e?.type === 'Klausur' ? 2 : 1 }); },

  // Grades
  addGrade: (el) => gradeModal(null, { subject: el.dataset.sub }),
  addGradeQuick: () => gradeModal(),
  editGrade: (el) => gradeModal(S.grades.find((x) => x.id === el.dataset.id)),
  gradeSystem: (el) => {
    const v = el.dataset.v; if (S.settings.gradeSystem === v) return;
    const doSwitch = () => { S.settings.gradeSystem = v; commit(); };
    if (S.grades.length) confirmModal('Bestehende Noten werden nicht umgerechnet. Trotzdem wechseln?', doSwitch, 'Wechseln'); else doSwitch();
  },
  targetCalc: targetCalcModal,

  // Cards
  addDeck: () => deckModal(),
  editDeck: (el) => deckModal(S.decks.find((x) => x.id === el.dataset.id)),
  openDeck: (el, e) => { if (e.target.closest('button')) return; UI.deck = el.dataset.id; render(); },
  closeDeck: () => { UI.deck = null; render(); },
  studyDeck: (el) => startStudy(el.dataset.id),
  closeStudy: () => { UI.study = null; render(); },
  flip: () => { if (!UI.study) return; UI.study.flipped = !UI.study.flipped; $('#flipCard')?.classList.toggle('flipped', UI.study.flipped); $$('[data-act=studyAnswer]').forEach((b) => (b.disabled = !UI.study.flipped)); },
  studyAnswer: (el) => studyAnswer(el.dataset.ok === '1'),
  editCard: (el) => {
    const d = S.decks.find((x) => x.id === UI.deck); const c = d.cards.find((x) => x.id === el.dataset.id);
    formModal({ title: 'Karte bearbeiten', emoji: '🃏', fields: [{ name: 'q', label: 'Vorderseite', type: 'textarea', rows: 2, value: c.q, required: true }, { name: 'a', label: 'Rückseite', type: 'textarea', rows: 2, value: c.a, required: true }],
      onSubmit: (x) => { Object.assign(c, x); commit(); }, onDelete: () => { d.cards = d.cards.filter((y) => y !== c); commit(); } });
  },
  delCard: (el) => { const d = S.decks.find((x) => x.id === UI.deck); d.cards = d.cards.filter((c) => c.id !== el.dataset.id); commit(); },
  bulkCards: () => {
    const d = S.decks.find((x) => x.id === UI.deck);
    formModal({ title: 'Mehrere Karten einfügen', emoji: '📋', wide: true, submit: 'Importieren',
      fields: [{ name: 'txt', label: 'Eine Karte pro Zeile: Vorderseite ; Rückseite  (auch Tab oder " - " als Trenner)', type: 'textarea', rows: 10, placeholder: 'dog ; Hund\ncat ; Katze\nto achieve ; erreichen' }],
      onSubmit: (x) => {
        let n = 0;
        x.txt.split('\n').forEach((line) => { const m = line.split(/\s*;\s*|\t|\s+-\s+|\s*=\s*/); if (m.length >= 2 && m[0].trim() && m[1].trim()) { d.cards.push({ id: uid(), q: m[0].trim(), a: m.slice(1).join(' ').trim(), box: 1 }); n++; } });
        toast(`${n} Karten hinzugefügt`, 'success', '🃏'); commit();
      } });
  },
  demoDeck: () => {
    const cards = [['to achieve', 'erreichen'], ['reliable', 'zuverlässig'], ['to improve', 'verbessern'], ['although', 'obwohl'], ['knowledge', 'Wissen'], ['to suggest', 'vorschlagen'], ['environment', 'Umwelt'], ['to require', 'erfordern']];
    const d = { id: uid(), name: 'Englisch Vokabeln (Beispiel)', emoji: '🇬🇧', subject: 'en', cards: cards.map(([q, a]) => ({ id: uid(), q, a, box: 1 })) };
    S.decks.push(d); commit();
  },

  // Notes
  addNote: () => noteModal(),
  editNote: (el) => noteModal(S.notes.find((x) => x.id === el.dataset.id)),

  // Habits
  habitToggle: (el) => {
    const h = S.habits.find((x) => x.id === el.dataset.id); if (!h) return;
    const k = el.dataset.day;
    if (h.log[k]) { delete h.log[k]; addXP(-5, true); } else { h.log[k] = true; addXP(5, true); sfx('pop'); }
    commit();
  },
  addHabit: () => habitModal(),
  editHabit: (el) => habitModal(S.habits.find((x) => x.id === el.dataset.id)),

  // Sounds
  sound: (el, e) => { if (e.target.closest('input')) return; toggleSound(el.dataset.id); el.classList.toggle('on', !!AU.playing[el.dataset.id]); renderSide(); },
  stopSounds: () => { stopAllSounds(); render(true); },
  preset: (el) => { stopAllSounds(); setTimeout(() => { el.dataset.p.split(',').forEach(toggleSound); render(true); }, 650); },

  // Tools
  breath: breathToggle,
  rollDice: () => { const d = $('#dice'); d.classList.remove('rolling'); void d.offsetWidth; d.classList.add('rolling'); setTimeout(() => (d.textContent = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][Math.floor(Math.random() * 6)]), 300); },
  flipCoin: () => { const c = $('#coin'); c.classList.remove('flipping'); void c.offsetWidth; c.classList.add('flipping'); c.textContent = ''; setTimeout(() => (c.textContent = Math.random() < 0.5 ? 'KOPF' : 'ZAHL'), 800); },
  randNum: () => {
    let a = Math.ceil(+$('#rMin').value), b = Math.floor(+$('#rMax').value); if (a > b) [a, b] = [b, a];
    const out = $('#randOut'); let i = 0;
    const iv = setInterval(() => { out.textContent = Math.floor(Math.random() * (b - a + 1)) + a; if (++i > 10) clearInterval(iv); }, 50);
  },
  makeGroups: () => {
    const names = shuffle(getNames()); const size = Math.max(1, +$('#gSize').value || 2);
    if (!names.length) return toast('Erst Namen eintragen', 'info', '✍️');
    const n = Math.max(1, Math.round(names.length / size)); const groups = Array.from({ length: n }, () => []);
    names.forEach((nm, i) => groups[i % n].push(nm));
    $('#groupsOut').innerHTML = `<div class="groups">${groups.map((g, i) => `<div style="animation-delay:${i * 0.06}s"><div class="bold grad-text">Gruppe ${i + 1}</div><div class="small">${g.map(esc).join('<br>')}</div></div>`).join('')}</div>`;
  },
  pickName: () => {
    const names = getNames(); if (!names.length) return toast('Erst Namen eintragen', 'info', '✍️');
    const out = $('#groupsOut'); let i = 0;
    const iv = setInterval(() => {
      out.innerHTML = `<div class="result-box center" style="font-size:24px">${esc(rand(names))}</div>`;
      if (++i > 14) { clearInterval(iv); out.firstElementChild.innerHTML = `🎯 ${esc(rand(names))}`; confetti(50); }
    }, 70);
  },
  addCountdown: () => countdownModal(),
  editCountdown: (el) => countdownModal(S.countdowns.find((x) => x.id === el.dataset.id)),

  // Stats
  statsRange: (el) => { UI.statsRange = +el.dataset.n; render(true); },

  // Settings
  setTheme: (el) => { S.settings.theme = el.dataset.v; applyTheme(); commit(); },
  setAccent: (el) => { S.settings.accent = el.dataset.v; applyTheme(); commit(); },
  testSound: () => { const s = S.settings.sound; S.settings.sound = true; sfx('done'); S.settings.sound = s; },
  exportData,
  resetData: () => confirmModal('Wirklich <b>alle</b> Daten löschen? Das kann nicht rückgängig gemacht werden. Tipp: Lade vorher ein Backup herunter.', () => {
    localStorage.removeItem(STORE_KEY); S = DEFAULT(); save(); applyTheme(); renderNav(); go('dashboard'); onboarding();
  }, 'Alles löschen'),
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && A[el.dataset.act]) {
    if (el.tagName === 'A') e.preventDefault();
    A[el.dataset.act](el, e);
    return;
  }
  const nav = e.target.closest('.nav-item');
  if (nav) { e.preventDefault(); go(nav.dataset.view); }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f).entries());
  const kind = f.dataset.form;
  if (kind === 'addTodo' || kind === 'quickTodo') {
    const text = (d.text || '').trim(); if (!text) return;
    S.todos.push({ id: uid(), text, done: false, prio: d.prio || 'mid', subject: d.subject || '', due: d.due || '', created: Date.now() });
    if (kind === 'addTodo') UI.focusTodo = true;
    commit();
    if (kind === 'quickTodo') $('#dashTodo')?.focus();
    sfx('tick');
  } else if (kind === 'addCard') {
    const deck = S.decks.find((x) => x.id === UI.deck); if (!deck) return;
    deck.cards.push({ id: uid(), q: d.q.trim(), a: d.a.trim(), box: 1 });
    UI.focusCard = true; commit();
  }
});

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]'); if (!el) return;
  const k = el.dataset.change;
  if (k === 'timerSubject') { T.subject = el.value; render(true); }
  else if (k === 'customMin') { T.custom = clamp(+el.value || 1, 1, 240); if (!T.running) setMode('custom'); render(true); }
  else if (k === 'pomo') {
    S.settings.pomo[el.dataset.k] = clamp(+el.value || 1, 1, el.dataset.k === 'rounds' ? 12 : 180);
    if (!T.running && T.remaining === T.total) setMode(T.mode);
    commit();
  }
  else if (k === 'setting') { S.settings[el.dataset.k] = el.checked; commit(false); }
  else if (k === 'todoSort') { UI.todoSort = el.value; render(true); }
  else if (k === 'name') { S.profile.name = el.value.trim(); commit(false); toast('Gespeichert', 'success', '👤', 1400); }
  else if (k === 'goal') { S.settings.dailyGoal = +el.value; commit(); }
  else if (k === 'notify') {
    if (el.checked && 'Notification' in window) {
      Notification.requestPermission().then((p) => { S.settings.notify = p === 'granted'; if (p !== 'granted') toast('Benachrichtigungen wurden blockiert', 'error', '🔕'); commit(); });
    } else { S.settings.notify = false; commit(false); }
  }
  else if (k === 'importData') { if (el.files[0]) importData(el.files[0]); }
});

document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]'); if (!el) return;
  const k = el.dataset.input;
  if (k === 'noteSearch') { UI.noteSearch = el.value; filterNotes(); }
  else if (k === 'master') { S.settings.master = +el.value; if (AU.master) AU.master.gain.value = +el.value; save(); }
  else if (k === 'vol') {
    S.settings.vol[el.dataset.id] = +el.value; save();
    const p = AU.playing[el.dataset.id]; if (p) p.gain.gain.setTargetAtTime(+el.value, AU.ctx.currentTime, 0.05);
  }
});

document.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); return; }
  if (e.key === 'Escape') {
    if ($('#modalRoot .modal-back')) closeModal();
    else if (document.body.classList.contains('zen')) zen();
    else document.body.classList.remove('menu-open');
    return;
  }
  if (typing || $('#modalRoot .modal-back') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (current === 'cards' && UI.study) {
    if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); A.flip(); return; }
    if (UI.study.flipped && (e.key === '1' || e.key === '2')) { studyAnswer(e.key === '2'); return; }
  }
  if (e.code === 'Space' && current === 'timer') { e.preventDefault(); timerToggle(); return; }
  if (e.key.toLowerCase() === 'r' && current === 'timer') { timerReset(); return; }
  if (e.key.toLowerCase() === 'z' && current === 'timer') { zen(); return; }
  if (e.key.toLowerCase() === 'n') { e.preventDefault(); todoModal(); return; }
  if (/^[1-9]$/.test(e.key)) { const ids = VIEWS.filter((v) => v.id).map((v) => v.id); const id = ids[+e.key - 1]; if (id) go(id); }
});

window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (v && v !== current && V[v]) { current = v; render(); } });
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => S.settings.theme === 'auto' && applyTheme());
// Bei Tageswechsel/Stundenwechsel Dashboard & Stundenplan aktualisieren
let lastMinuteKey = '';
setInterval(() => {
  const k = `${dayKey()}-${currentPeriod()}`;
  if (k !== lastMinuteKey) { if (lastMinuteKey && (current === 'dashboard' || current === 'timetable') && !$('#modalRoot .modal-back') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render(true); lastMinuteKey = k; }
}, 20000);

/* ---------------------------------------------------------
   Onboarding
   --------------------------------------------------------- */
function onboarding() {
  if (S.profile.onboarded) return;
  const m = openModal(`<div class="center"><div class="logo" style="width:72px;height:72px;border-radius:22px;margin:0 auto 16px;animation:float2 4s ease-in-out infinite"><svg viewBox="0 0 24 24" style="width:34px;height:34px"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg></div>
    <h3 style="justify-content:center;font-size:24px">Willkommen bei Nova ✨</h3>
    <p class="muted">Deine All-in-One-App für die Schule: Stundenplan, Lern-Timer, Aufgaben, Noten, Karteikarten, Fokus-Sounds und vieles mehr.</p></div>
    <form id="obForm" class="mt"><div class="field"><label class="label">Wie heißt du?</label><input class="input" name="name" placeholder="Dein Vorname" autocomplete="given-name"></div>
    <div class="field"><label class="label">Notensystem</label><div class="seg" style="width:100%"><button type="button" class="on" data-gs="notes" style="flex:1">Noten 1–6</button><button type="button" data-gs="points" style="flex:1">Punkte 0–15</button></div></div>
    <div class="modal-actions"><button class="btn primary block lg">Los geht's 🚀</button></div></form>`);
  let gs = 'notes';
  $$('[data-gs]', m).forEach((b) => b.addEventListener('click', () => { gs = b.dataset.gs; $$('[data-gs]', m).forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#obForm', m).addEventListener('submit', (e) => {
    e.preventDefault();
    S.profile.name = e.target.elements.name.value.trim(); S.settings.gradeSystem = gs; S.profile.onboarded = true;
    closeModal(); commit(); confetti();
    toast(`Schön, dass du da bist${S.profile.name ? ', ' + esc(S.profile.name) : ''}! 🎉`, 'success', '👋', 3500);
  });
}

/* ---------------------------------------------------------
   Init
   --------------------------------------------------------- */
function init() {
  // Gradient für Fortschrittsringe
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a1)"/><stop offset="1" style="stop-color:var(--a2)"/></linearGradient></defs></svg>`);
  $('[data-act=toggleMenu]').innerHTML = ic('menu');
  $('.cmd-ic').innerHTML = ic('search', 'ic-sm');
  $('#scrim').addEventListener('click', () => document.body.classList.remove('menu-open'));
  applyTheme();
  const v = location.hash.slice(1);
  current = V[v] ? v : 'dashboard';
  renderNav();
  render();
  checkAchievements();
  setTimeout(onboarding, 400);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
window.addEventListener('beforeunload', (e) => { if (T.running) { e.preventDefault(); e.returnValue = ''; } });
init();
