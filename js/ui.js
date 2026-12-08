import { CONFIG as C } from './config.js';
import { state, fmt, exportSave, importSave, hardReset } from './state.js';
import * as E from './engine.js';

// --- HELPERS ---
const $ = s => document.querySelector(s);
const el = (tag, cls, html = "") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const q = (c, k) => c.querySelector(`[data-k="${k}"]`);
const pct = (i, v) => (i.style.width = Math.max(0, Math.min(100, v)) + "%");

// --- TELEMETRY METRIC DEFINITIONS ---
const metrics = [
  { label: "Clock", val: () => E.live.clock.toFixed(2) + " GHz", pct: () => E.live.clock / 8 * 100 },
  { label: "Cores", val: () => E.live.cores, pct: () => E.live.cores / 64 * 100 },
  { label: "Temp", val: () => state.temp.toFixed(1) + " °C", pct: () => state.temp, hot: () => state.temp >= C.heat.throttleAt - 10 },
  { label: "Power", val: () => `${fmt(E.live.watts)} / ${fmt(E.live.maxW)} W`, pct: () => E.live.watts / E.live.maxW * 100, hot: () => E.live.brown },
  { label: "Uplink", val: () => E.live.gbps.toFixed(1) + " Gbps", pct: () => E.live.gbps / 20 * 100 },
  { label: "$/sec", val: () => "$" + fmt(state.rate), pct: () => Math.log10(1 + state.rate) / 12 * 100 }
];
const upCards = {}, resCards = {}, slotEls = [];
const tabs = ["hardware", "research", "datacenter", "prestige"];
let dc, pr;

export function showBanner(msg) {
  const b = $("#banner");
  b.hidden = false;
  b.innerHTML = `<span>${msg}</span>`;
  const x = el("button", "btn small", "Dismiss");
  x.onclick = () => (b.hidden = true);
  b.append(x);
}

// --- BUILD DOM ONCE (buttons are never rebuilt, so clicks always land) ---
export function initUI() {
  metrics.forEach(m => { m.row = el("div", "metric", `<div class="row"><span>${m.label}</span><b></b></div><div class="bar"><i></i></div>`); $("#metrics").append(m.row); });

  C.upgrades.forEach(u => {
    const c = el("div", "card", `<div class="row"><b>${u.name}</b><span data-k="lv"></span></div><div class="muted">${u.desc}</div>
      <div class="stat" data-k="stat"></div><div class="bar ms"><i data-k="msbar"></i></div><div class="muted" data-k="ms"></div><button class="btn"></button>`);
    c.querySelector("button").onclick = () => { E.buyUpgrade(u.id); render(); };
    upCards[u.id] = c; $("#panel-hardware .body").append(c);
  });

  C.research.forEach(r => {
    const c = el("div", "card", `<div class="row"><b>${r.name}</b><span class="muted">${fmt(r.cost)} cycles</span></div><div class="muted">${r.desc}</div><button class="btn"></button>`);
    c.querySelector("button").onclick = () => { E.buyResearch(r.id); render(); };
    resCards[r.id] = c; $("#panel-research .body").append(c);
  });

  dc = el("div", "card", `<div data-k="info"></div><button class="btn"></button>`);
  dc.querySelector("button").onclick = () => { E.buyRack(); render(); };
  $("#panel-datacenter .body").append(dc);

  pr = el("div", "card", `<div data-k="info"></div><button class="btn"></button>`);
  pr.querySelector("button").onclick = () => { if (confirm("Die Shrink: reset cash, hardware and era for Silicon Wafers?")) { E.doPrestige(); rebuildSlots(); render(); } };
  $("#panel-prestige .body").append(pr);

  rebuildSlots();
  $("#chip").addEventListener("dragstart", e => e.preventDefault());
  $("#tabs").onclick = e => { if (e.target.dataset.tab) showTab(e.target.dataset.tab); };
  $("#od").onclick = () => E.activateOverdrive();
  $("#auto").onchange = e => (state.auto = e.target.checked);
  $("#btn-export").onclick = exportSave;
  $("#btn-import").onclick = importSave;
  $("#btn-reset").onclick = hardReset;
  $("#auto").checked = state.auto;
}

function rebuildSlots() {
  $("#contracts").innerHTML = ""; slotEls.length = 0;
  state.slots.forEach((_, i) => {
    const c = el("div", "card", `<div class="row"><b data-k="name"></b><span class="ok" data-k="pay"></span></div><div class="bar"><i data-k="bar"></i></div><button class="btn"></button>`);
    c.querySelector("button").onclick = () => { E.acceptContract(i); render(); };
    slotEls.push(c); $("#contracts").append(c);
  });
}

function showTab(name) {
  tabs.forEach(t => { $("#panel-" + t).hidden = t !== name; document.querySelector(`[data-tab="${t}"]`).classList.toggle("active", t === name); });
}

// --- RENDER (runs every tick) ---
export function render() {
  const L = E.live, U = state.unlocked;
  $("#cash").textContent = fmt(state.cash); $("#cycles").textContent = fmt(state.cycles); $("#wafers").textContent = state.wafers;

  metrics.forEach(m => {
    m.row.querySelector("b").textContent = m.val();
    pct(m.row.querySelector("i"), m.pct());
    m.row.classList.toggle("hot", !!(m.hot && m.hot()));
  });
  $("#alerts").innerHTML = (state.throttled ? '<span class="warn">⚠ THERMAL THROTTLE −50%</span>' : "") +
    (L.brown ? '<span class="warn">⚠ BROWNOUT −40%</span>' : "") + (L.od ? '<span class="ok">⚡ OVERDRIVE ×2</span>' : "");

  // era title + progress to next era
  cont e = Math.min(L.era, C.eras.length - 1);
  cont cur = C.eras[e], nxt = C.eras[e + 1];
  #("#era-title").textContent = cur.name;

  let progress = 1--;
  if (nxt) {
    const start = Math.max(cur.at, 1);
    const erned = Math.max(state.runEarned, start);
    progress = (Math.log10(earned) - Math.log10(start)) / (Math.log10(nxy.at) - Math.log10(start)) * 100
  }

  pct($("#era-bar"), Math.max(0, Math.min(100, progress)));
  #("#era-next").textContent = nxt ? 'Next era at $${fmt(nxt.at)} earned this run' : "Maximum era reached";
  
  // Old code pre era's 6-10
//  const e = L.era, cur = C.eras[e], nxt = C.eras[e + 1];
//  $("#era-title").textContent = cur.name;
//  pct($("#era-bar"), nxt ? (state.runEarned - cur.at) / (nxt.at - cur.at) * 100 : 100);
//  $("#era-next").textContent = nxt ? `Next era at $${fmt(nxt.at)} earned this run` : "Maximum era reached";

  // overdrive button
  const od = $("#od"), o = state.od;
  od.disabled = o.cd > 0;
  od.textContent = o.active > 0 ? `⚡ OVERDRIVE ${o.active.toFixed(1)}s` : o.cd > 0 ? `Cooldown ${Math.ceil(o.cd)}s` : "Liquid Coolant Flush / Overdrive";

  // contracts
  const full = state.slots.filter(s => s.run).length >= E.queueCap();
  state.slots.forEach((s, i) => {
    const c = slotEls[i], t = C.contracts[s.tier];
    q(c, "name").textContent = t.name; q(c, "pay").textContent = "$" + fmt(E.payout(t));
    pct(q(c, "bar"), s.prog / t.work * 100);
    const b = c.querySelector("button");
    b.textContent = s.run ? "Running…" : full ? "Queue full" : "Accept";
    b.disabled = s.run || full;
  });
  const next = C.contracts[Math.min(C.contracts.length - 1, E.live ? C.contracts.findIndex(t => t.minGbps > L.gbps || t.minCores > L.cores) : 0)];
  const all = C.contracts.every(t => t.minGbps <= L.gbps && t.minCores <= L.cores);
  $("#contract-next").textContent = all ? `All tiers unlocked · queue ${E.queueCap()}` : `Next: ${next.name} needs ${next.minGbps} Gbps & ${next.minCores} cores · queue ${E.queueCap()}`;
  const auto = $("#auto"); auto.disabled = !state.research.auto; auto.checked = state.auto && !auto.disabled;

  // hardware cards
  C.upgrades.forEach(u => {
    const c = upCards[u.id], lv = state.levels[u.id], cost = E.upgradeCost(u.id);
    const cur = E.statAt(u.id, lv), nx = E.statAt(u.id, lv + 1);
    q(c, "lv").textContent = "Lv. " + lv;
    q(c, "stat").textContent = `${fmt(cur)} → ${fmt(nx)} ${u.unit}` + (u.id === "cooling" ? ` · ${C.coolingTiers[Math.min(4, Math.floor(lv / 5))]}` : "");
    pct(q(c, "msbar"), (lv % C.milestone.every) / C.milestone.every * 100);
    q(c, "ms").textContent = `Milestone ×${E.milestone(lv)} active · next 2× at Lv. ${(Math.floor(lv / C.milestone.every) + 1) * C.milestone.every}`;
    const b = c.querySelector("button"); b.textContent = `Upgrade · $${fmt(cost)}`; b.disabled = state.cash < cost;
  });

  // research cards
  C.research.forEach(r => {
    const b = resCards[r.id].querySelector("button"), has = state.research[r.id];
    b.textContent = has ? "✔ Researched" : "Research"; b.disabled = has || state.cycles < r.cost;
  });

  // data center
  q(dc, "info").innerHTML = `<b>Server Racks: ${state.racks}</b><br><span class="stat">Global speed ×${fmt(E.dcMult())}</span><div class="muted">Each rack multiplies output by ×${C.datacenter.rackMult}.</div>`;
  const rb = dc.querySelector("button"); rb.textContent = `Buy Rack · $${fmt(E.rackCost())}`; rb.disabled = state.cash < E.rackCost();

  // prestige
  const gain = E.prestigeGain(), n = C.nodes;
  q(pr, "info").innerHTML = `<b>Die Shrink: ${n[Math.min(state.shrinks, 4)]} → ${n[Math.min(state.shrinks + 1, 4)]}</b><br>
    <span class="stat">Wafers: ${state.wafers} (×${E.prestigeMult().toFixed(2)} speed & pay)</span>
    <div class="muted">Resets cash, hardware and era. Research is kept. Shrinking now gives +${gain} wafers.</div>`;
  const pb = pr.querySelector("button"); pb.textContent = gain > 0 ? `Die Shrink (+${gain} Wafers)` : "Earn more to shrink"; pb.disabled = gain < 1;

  // tab locks with exact requirements
  const locks = {
    research: [U.research, `Requires $${fmt(C.unlocks.researchAt)} total earned (${fmt(state.totalEarned)})`],
    datacenter: [U.dc, `Requires Cores Lv. ${C.unlocks.dataCenterCoresLv} (now Lv. ${state.levels.cores})`],
    prestige: [U.prestige, `Requires $${fmt(C.prestige.unlockAt)} lifetime earned (${fmt(state.totalEarned)})`]
  };
  Object.keys(locks).forEach(k => {
    const [ok, msg] = locks[k], p = $("#panel-" + k), t = document.querySelector(`[data-tab="${k}"]`);
    p.querySelector(".lock").hidden = ok; p.querySelector(".lock").textContent = "🔒 " + msg;
    p.querySelector(".body").hidden = !ok; t.classList.toggle("locked", !ok);
  });
}
