import { CONFIG as C } from './config.js';
import { state, load, save, fmt } from './state.js';
import * as E from './engine.js';
import { initCanvas } from './canvas.js';
import { initUI, render, showBanner } from './ui.js';
import { initDock, renderDock } from './dock.js';

// --- LIVE VIEW: one reused object, so the 60fps canvas loop allocates nothing ---
const view = { lv: {}, cost: {} };
function getView() {
  const L = E.live;
  view.era = L.era; view.cores = L.cores; view.clock = L.clock; view.ramMult = L.ramMult;
  view.watts = L.watts; view.maxW = L.maxW; view.cooling = L.cooling; view.gbps = L.gbps;
  view.speed = L.speed; view.od = L.od; view.temp = state.temp; view.rate = state.rate;
  let run = 0;
  for (const s of state.slots) if (s.run) run++;
  view.run = run; view.cap = E.queueCap();
  for (const u of C.upgrades) { view.lv[u.id] = state.levels[u.id]; view.cost[u.id] = E.upgradeCost(u.id); }
  return view;
}

// --- BOOT ---
window.addEventListener("DOMContentLoaded", () => {
  const offline = load();   // restore save, get offline summary
  E.initEngine();
  initUI();
  initDock();
  if (offline) showBanner(`Welcome back! Away ${Math.round(offline.secs / 60)} min — earned $${fmt(offline.earned)} offline.`);

  // DOM refresh is throttled to 4x per second and skipped in background tabs
  const draw = () => { if (!document.hidden) { render(); renderDock(); } };
  draw();

  // Tap the chip = compute burst, tap a component slot = buy that upgrade
  initCanvas(
    document.querySelector("#chip"),
    getView,
    () => "$" + fmt(E.clickBurst()),
    id => { E.buyUpgrade(id); draw(); }
  );

  // Simulation loop (dt is capped so background tabs don't spiral)
  let last = performance.now(), sinceDraw = 0;
  setInterval(() => {
    const now = performance.now(), dt = Math.min(5, (now - last) / 1000);
    last = now;
    E.tick(dt);
    sinceDraw += dt;
    if (sinceDraw >= 0.25) { sinceDraw = 0; draw(); }
  }, C.tickMs);

  setInterval(save, C.saveEverySec * 1000);
  window.addEventListener("beforeunload", save);
});
