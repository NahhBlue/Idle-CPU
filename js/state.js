import { CONFIG as C } from './config.js';

// --- GAME STATE ---
const KEY = "idleCpuSave_v1";
let saveLocked = false; // blocks autosave after Import/Reset so it isn't overwritten

export function freshState() {
  const levels = {};
  C.upgrades.forEach(u => (levels[u.id] = u.startLv));
  return {
    cash: 0, totalEarned: 0, runEarned: 0, cycles: 0,
    levels, research: {}, racks: 0, wafers: 0, shrinks: 0,
    temp: 25, throttled: false, od: { active: 0, cd: 0 },
    slots: [], auto: false, rate: 0,
    unlocked: { research: false, dc: false, prestige: false },
    lastSeen: Date.now()
  };
}
export const state = freshState();

// Merge a saved object over defaults so new fields never go missing
export function replaceState(s) {
  const f = freshState();
  Object.assign(state, f, s, { levels: { ...f.levels, ...s.levels }, od: { ...f.od, ...s.od } });
}

// --- NUMBER FORMATTER (K, M, B, T, Qa, Qi) ---
const SUFFIX = ["", "K", "M", "B", "T", "Qa", "Qi"];
export function fmt(n) {
  if (!isFinite(n)) return "∞";
  if (n < 1000) return n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0);
  const i = Math.floor(Math.log10(n) / 3);
  if (i >= SUFFIX.length) return n.toExponential(2);
  return (n / Math.pow(1000, i)).toFixed(2) + SUFFIX[i];
}

// --- SAVE / LOAD / OFFLINE ---
export function save() {
  if (saveLocked) return;
  state.lastSeen = Date.now();
  localStorage.setItem(KEY, JSON.stringify(state));
}

// Loads a save and returns an offline summary {secs, earned} or null
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    replaceState(JSON.parse(raw));
  } catch (e) { return null; }
  const away = (Date.now() - state.lastSeen) / 1000;
  if (away < 30) return null;
  const cap = state.research.daemon ? C.offline.daemonCapSec : C.offline.capSec;
  const secs = Math.min(away, cap);
  const earned = state.rate * secs * C.offline.efficiency; // last known $/sec at reduced efficiency
  state.cash += earned; state.totalEarned += earned; state.runEarned += earned;
  return { secs, earned };
}

// --- EXPORT / IMPORT / RESET ---
export function exportSave() {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
  prompt("Save code (copied to clipboard if allowed):", code);
}
export function importSave() {
  const code = prompt("Paste your save code:");
  if (!code) return;
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    saveLocked = true;
    localStorage.setItem(KEY, JSON.stringify(data));
    location.reload();
  } catch (e) { alert("Invalid save code."); }
}
export function hardReset() {
  if (!confirm("Erase ALL progress?")) return;
  saveLocked = true;
  localStorage.removeItem(KEY);
  location.reload();
}