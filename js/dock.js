import { state, fmt } from './state.js';
import * as E from './engine.js';

// --- QUICK-BUY DOCK: Cores / Clock / Rack, always one tap away ---
const ITEMS = [
  { id: "cores", label: "CORES" },
  { id: "clock", label: "CLOCK" },
  { id: "rack",  label: "+ RACK" }
];
const cards = {};

export function initDock() {
  const root = document.getElementById("dock");
  ITEMS.forEach(it => {
    const c = document.createElement("div");
    c.className = "dcard";
    c.innerHTML = `<div class="dl">${it.label}</div><div class="dv"></div><button class="btn"></button>`;
    c.querySelector("button").onclick = () => (it.id === "rack" ? E.buyRack() : E.buyUpgrade(it.id));
    cards[it.id] = { el: c, dv: c.querySelector(".dv"), btn: c.querySelector("button"), key: "" };
    root.append(c);
  });
}

// Only touches the DOM when something actually changed
function set(card, html, text, disabled) {
  const key = html + "|" + text + "|" + disabled;
  if (card.key === key) return;
  card.key = key;
  card.dv.innerHTML = html;
  card.btn.textContent = text;
  card.btn.disabled = disabled;
}

export function renderDock() {
  ["cores", "clock"].forEach(id => {
    const lv = state.levels[id], cost = E.upgradeCost(id), d = id === "clock" ? 2 : 0;
    set(cards[id], `${E.statAt(id, lv).toFixed(d)} → <b>${E.statAt(id, lv + 1).toFixed(d)}</b>`, "$" + fmt(cost), state.cash < cost);
  });
  const cost = E.rackCost();
  set(cards.rack, state.unlocked.dc ? `${state.racks} → <b>${state.racks + 1}</b>` : "🔒 Cores Lv. 8",
    "$" + fmt(cost), !state.unlocked.dc || state.cash < cost);
}
