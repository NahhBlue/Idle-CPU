/* === CANVAS: rig board — chip, component slots, data flow, users === */
import { fmt } from './state.js';

// --- LAYOUT CONSTANTS (logical pixels; the canvas is scaled to fit) ---
const W = 540, H = 680, FONT = '"Segoe UI", system-ui, sans-serif';
const ERA = ["#3dff8b", "#3dff8b", "#ffb02e", "#5ec8ff", "#c79bff"]; // chip accent per era
const COLS = [3, 4, 5, 6, 7], ROWS = [4, 5, 6, 7, 8];                  // core grid grows each era
const CHIP = { x: 150, y: 28, w: 240, h: 336 };
const SLOTS = [
  { id: "clock",   label: "CLOCK",   x: 10,  y: 28,  w: 128, h: 120, c: "#ffb02e" },
  { id: "ram",     label: "MEMORY",  x: 10,  y: 160, w: 128, h: 200, c: "#5ec8ff" },
  { id: "psu",     label: "POWER",   x: 10,  y: 372, w: 128, h: 196, c: "#ffb02e" },
  { id: "cooling", label: "COOLING", x: 402, y: 28,  w: 128, h: 300, c: "#5ec8ff" },
  { id: "uplink",  label: "UPLINK",  x: 402, y: 340, w: 128, h: 228, c: "#3dff8b" }
];
// Text shown inside an installed component slot
const VAL = {
  clock: v => v.clock.toFixed(2) + " GHZ", ram: v => "×" + v.ramMult.toFixed(2),
  psu: v => Math.round(v.watts) + "/" + Math.round(v.maxW) + " W",
  cooling: v => "−" + Math.round(v.cooling) + "°C", uplink: v => v.gbps.toFixed(1) + " GBPS"
};

// --- HELPERS ---
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const mix = (a, b, t) => Math.round(a + (b - a) * t);
// Center and size of core cell i (cells fill from the bottom row upward)
function cellPos(i, era) {
  const cols = COLS[era], rows = ROWS[era], cw = (CHIP.w - 24) / cols, ch = (CHIP.h - 24) / rows;
  return { x: CHIP.x + 12 + (i % cols + 0.5) * cw, y: CHIP.y + 12 + (rows - 1 - Math.floor(i / cols) + 0.5) * ch, w: cw - 6, h: ch - 6 };
}

// --- STATIC LAYER: redrawn only when levels, cores or era change ---
function drawStatic(g, v) {
  g.clearRect(0, 0, W, H);
  g.strokeStyle = "rgba(61,255,139,.05)"; g.lineWidth = 1; g.beginPath();
  for (let x = 0; x <= W; x += 30) { g.moveTo(x, 0); g.lineTo(x, H); }
  for (let y = 0; y <= H; y += 30) { g.moveTo(0, y); g.lineTo(W, y); }
  g.stroke();

  // component slots: dashed + price when locked, solid + live value when installed
  g.textAlign = "center";
  SLOTS.forEach(s => {
    const lv = v.lv[s.id], on = lv > 0 || s.id === "clock", cx = s.x + s.w / 2;
    g.setLineDash(on ? [] : [6, 5]); g.strokeStyle = on ? s.c : "#34443f"; g.lineWidth = on ? 2 : 1.5;
    g.fillStyle = on ? "rgba(255,255,255,.03)" : "rgba(255,255,255,.012)";
    rr(g, s.x, s.y, s.w, s.h, 12); g.fill(); g.stroke(); g.setLineDash([]);
    g.font = "800 13px " + FONT;
    if (on) {
      g.fillStyle = s.c; g.fillText(s.label, cx, s.y + 24);
      g.fillStyle = "#7f948e"; g.font = "700 11px " + FONT; g.fillText("LV " + lv, cx, s.y + 41);
      g.fillStyle = "#e4f0ea"; g.font = "800 16px " + FONT; g.fillText(VAL[s.id](v), cx, s.y + s.h - 16);
    } else {
      g.fillStyle = "#8a9a96"; g.fillText("🔒 " + s.label, cx, s.y + s.h / 2 - 4);
      g.fillStyle = "#3dff8b"; g.fillText("$" + fmt(v.cost[s.id]), cx, s.y + s.h / 2 + 16);
    }
  });

  // chip body, empty (dashed) core cells and the next-core "+" marker
  const cap = COLS[v.era] * ROWS[v.era];
  rr(g, CHIP.x, CHIP.y, CHIP.w, CHIP.h, 14); g.fillStyle = "#0a1311"; g.fill();
  g.strokeStyle = "#4b5d59"; g.lineWidth = 2; g.stroke();
  g.setLineDash([4, 4]); g.strokeStyle = "#233431"; g.lineWidth = 1;
  for (let i = v.cores; i < cap; i++) { const c = cellPos(i, v.era); rr(g, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 6); g.stroke(); }
  g.setLineDash([]);
  if (v.cores < cap) { const n = cellPos(v.cores, v.era); g.fillStyle = "#5d726c"; g.font = "700 22px " + FONT; g.fillText("+", n.x, n.y + 8); }
  g.fillStyle = "#ffb02e"; g.font = "800 13px " + FONT; g.fillText(v.cores + " CORES", CHIP.x + CHIP.w / 2, CHIP.y - 9);

  // power bus, contract queue hopper and users bar outlines
  g.strokeStyle = "#4b5d59"; g.lineWidth = 1.5; rr(g, 150, 380, 240, 24, 8); g.stroke();
  g.fillStyle = "#7f948e"; g.font = "700 11px " + FONT; g.fillText("CONTRACT QUEUE", 270, 428);
  rr(g, 190, 442, 160, 110, 10); g.stroke();
  g.strokeStyle = "#2f6fb0"; g.fillStyle = "rgba(94,200,255,.06)"; rr(g, 10, 590, 520, 56, 14); g.fill(); g.stroke();
  g.textAlign = "left"; g.fillStyle = "#5ec8ff"; g.font = "800 16px " + FONT; g.fillText("USERS", 28, 625);
}

// --- MAIN ENTRY ---
export function initCanvas(cv, getView, onBurst, onSlot) {
  const dpr = Math.min(2, window.devicePixelRatio || 1); // cap resolution to keep phones fast
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d");
  const sc = document.createElement("canvas"); sc.width = W * dpr; sc.height = H * dpr;
  const sg = sc.getContext("2d");
  const pops = [], parts = [];
  let fan = 0, last = performance.now(), key = "";

  // Tap a slot = buy it; tap the chip = compute burst with a floating popup
  cv.addEventListener("pointerdown", e => {
    const r = cv.getBoundingClientRect(), p = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    const slot = SLOTS.find(s => inRect(p, s));
    if (slot) return onSlot(slot.id);
    if (inRect(p, CHIP)) pops.push({ x: p.x, y: p.y, t: 0, text: onBurst() });
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const v = getView(), col = ERA[v.era], t = Math.max(0, Math.min(1, (v.temp - 30) / 65)); // t: 0 cool .. 1 hot
    const heat = `${mix(61, 255, t)},${mix(255, 77, t)},${mix(139, 109, t)}`;

    // rebuild the cached static layer only when something visible changed
    const k = [v.era, v.cores, Object.values(v.lv).join(), Math.round(v.watts), v.gbps].join("|");
    if (k !== key) { key = k; sg.setTransform(dpr, 0, 0, dpr, 0, 0); drawStatic(sg, v); }

    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    // heat aura: green -> red
    const a = g.createRadialGradient(270, 196, 40, 270, 196, 300);
    a.addColorStop(0, `rgba(${heat},${0.1 + 0.3 * t})`); a.addColorStop(1, `rgba(${heat},0)`);
    g.fillStyle = a; g.fillRect(0, 0, W, H);
    g.drawImage(sc, 0, 0, W, H);

    // lit cores pulse; chip border shows temperature (cyan while overdriving)
    const cap = COLS[v.era] * ROWS[v.era], lit = Math.min(cap, v.cores);
    g.fillStyle = col;
    for (let i = 0; i < lit; i++) {
      const c = cellPos(i, v.era); g.globalAlpha = 0.5 + 0.35 * Math.sin(now / 300 + i);
      rr(g, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 6); g.fill();
    }
    g.globalAlpha = 1;
    g.save(); g.shadowColor = v.od ? "#5ec8ff" : `rgb(${heat})`; g.shadowBlur = 10 + v.era * 3;
    g.strokeStyle = v.od ? "#5ec8ff" : `rgb(${heat})`; g.lineWidth = 2.5; rr(g, CHIP.x, CHIP.y, CHIP.w, CHIP.h, 14); g.stroke(); g.restore();

    // data packets rise from the bus into lit cores (orange = payout data)
    if (lit && parts.length < 36 && Math.random() < Math.min(0.9, 0.15 + Math.log10(1 + v.speed) * 0.15)) {
      const c = cellPos(Math.floor(Math.random() * lit), v.era);
      parts.push({ x: c.x, y0: 380, y1: c.y, t: 0, hot: Math.random() < 0.3 });
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt * 1.2;
      if (p.t >= 1) { parts.splice(i, 1); continue; }
      g.fillStyle = p.hot ? "#ffb02e" : col; g.globalAlpha = 1 - p.t * 0.5;
      g.beginPath(); g.ellipse(p.x, p.y0 + (p.y1 - p.y0) * p.t, 2.5, 5, 0, 0, 7); g.fill();
    }
    g.globalAlpha = 1;

    // power bus fill (red when browned out), queue dots and users readout
    g.fillStyle = v.watts > v.maxW ? "#ff4d6d" : "#ffb02e"; rr(g, 154, 384, 232 * Math.min(1, v.watts / v.maxW), 16, 5); g.fill();
    const on = Math.round(v.run / v.cap * 8);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i < on ? "#e4f0ea" : "#1c2927";
      g.beginPath(); g.arc(235 + (i % 2) * 70, 468 + Math.floor(i / 2) * 22, 9, 0, 7); g.fill();
    }
    g.textAlign = "center"; g.fillStyle = "#e4f0ea"; g.font = "800 13px " + FONT; g.fillText(`${v.run} / ${v.cap} RUNNING`, 270, 574);
    g.textAlign = "right"; g.fillStyle = "#5ec8ff"; g.font = "800 28px " + FONT; g.fillText("$" + fmt(v.rate) + "/S", 514, 630);

    // clock waveform speeds up with GHz
    g.strokeStyle = "#ffb02e"; g.lineWidth = 2; g.beginPath();
    for (let x = 26; x <= 122; x += 3) { const y = 84 + Math.sin(x / 9 + now / 180 * v.clock) * 12; x === 26 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();

    // cooling fans spin faster as the chip heats up (second fan from Era 4)
    if (v.lv.cooling > 0) {
      fan += dt * (2 + t * 24);
      for (let n = 0; n < (v.era >= 3 ? 2 : 1); n++) {
        g.save(); g.translate(466, 130 + n * 100); g.rotate(n ? -fan : fan);
        g.strokeStyle = "#34443f"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.fillStyle = "#5ec8ff";
        for (let b = 0; b < 4; b++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(20, 0, 18, 7, 0, 0, 7); g.fill(); }
        g.restore();
      }
    }

    // floating +$ popups
    g.textAlign = "center"; g.font = "800 18px " + FONT; g.fillStyle = "#3dff8b";
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i]; p.t += dt;
      if (p.t > 1) { pops.splice(i, 1); continue; }
      g.globalAlpha = 1 - p.t; g.fillText("+" + p.text, p.x, p.y - p.t * 50);
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
