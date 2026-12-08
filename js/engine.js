import { CONFIG as C } from './config.js';
import { state } from './state.js';

// --- DERIVED VALUES (recomputed every tick) ---
export const live = {};
const upg = id => C.upgrades.find(u => u.id === id);
export const milestone = lv => Math.pow(C.milestone.mult, Math.floor(lv / C.milestone.every));
export const statAt = (id, lv) => { const u = upg(id); return u.msOutput ? u.stat(lv) * milestone(lv) : u.stat(lv); };
export const upgradeCost = id => { const u = upg(id); return Math.floor(u.baseCost * Math.pow(u.costMult, state.levels[id] - u.startLv)); };
export const prestigeMult = () => 1 + C.prestige.bonus * state.wafers;
export const dcMult = () => Math.pow(C.datacenter.rackMult, state.racks);
export const rackCost = () => Math.floor(C.datacenter.baseCost * Math.pow(C.datacenter.costMult, state.racks));
export const queueCap = () => 1 + Math.min(2, Math.floor(state.levels.ram / 5));
export const eraIndex = () => { let e = 0; C.eras.forEach((x, i) => { if (state.runEarned >= x.at) e = i; }); return e; };

export function derive() {
  const L = state.levels, R = state.research;
  const clock = statAt("clock", L.clock), cores = L.cores;
  const uv = R.undervolt ? 0.7 : 1;
  const coreEff = cores * milestone(L.cores) * (R.hyper ? 2 : 1);
  const watts = (C.power.base + cores * C.power.perCore + clock * clock * C.power.perClockSq) * uv;
  const maxW = statAt("psu", L.psu);
  const brown = watts > maxW, od = state.od.active > 0;
  // speed = cores * clock * milestones * penalties * prestige * racks
  const speed = coreEff * clock * milestone(L.clock)
    * (state.throttled ? C.heat.throttlePenalty : 1)
    * (brown ? C.power.brownoutPenalty : 1)
    * (od ? C.overdrive.speedMult : 1) * prestigeMult() * dcMult();
  const cooling = statAt("cooling", L.cooling);
  // target temp = ambient + clock * load * 12 (scaled by cores) - cooling
  const heatTarget = Math.max(15, C.heat.ambient + clock * C.heat.perClockLoad * (1 + cores * C.heat.coreHeat) * uv - cooling);
  Object.assign(live, { clock, cores, watts, maxW, brown, od, speed, cooling, heatTarget,
    gbps: statAt("uplink", L.uplink), ramMult: statAt("ram", L.ram), era: eraIndex() });
}

// --- EARNING ---
let gained = 0; // income this tick (feeds the $/sec readout)
function earn(x, counts = true) {
  state.cash += x; state.totalEarned += x; state.runEarned += x;
  if (counts) gained += x;
}

// --- CONTRACTS ---
export const payout = t => t.pay * live.ramMult * (t.ai && state.research.tensor ? 2.5 : 1) * prestigeMult();
function unlockedTiers() {
  let n = 0;
  while (n < C.contracts.length && C.contracts[n].minGbps <= live.gbps && C.contracts[n].minCores <= live.cores) n++;
  return Math.max(1, n);
}
function newOffer() {
  const n = unlockedTiers();
  const tier = Math.random() < 0.5 ? n - 1 : Math.floor(Math.random() * n);
  return { tier, prog: 0, run: false };
}
const running = () => state.slots.filter(s => s.run).length;
export function acceptContract(i) {
  const s = state.slots[i];
  if (s && !s.run && running() < queueCap()) s.run = true;
}
export function initEngine() {
  derive();
  while (state.slots.length < 3) state.slots.push(newOffer());
}

// --- MAIN TICK ---
export function tick(dt) {
  gained = 0;
  const o = state.od;
  o.active = Math.max(0, o.active - dt);
  o.cd = Math.max(0, o.cd - dt);
  derive();
  earn(live.speed * C.passivePerSpeed * dt);
  state.cycles += live.speed * C.cyclesPerSpeed * dt;
  state.slots.forEach((s, i) => {
    if (!s.run) {
      if (state.auto && state.research.auto && running() < queueCap()) s.run = true;
      return;
    }
    const t = C.contracts[s.tier];
    s.prog += live.speed * (0.5 + live.gbps * 0.5) * dt; // uplink speeds up downloads
    if (s.prog >= t.work) { earn(payout(t)); state.cycles += t.work * 0.02; state.slots[i] = newOffer(); }
  });
  // temperature drifts toward target; hysteresis on throttle
  state.temp += (live.heatTarget - state.temp) * Math.min(1, dt * C.heat.followRate);
  if (state.temp >= C.heat.throttleAt) state.throttled = true;
  else if (state.temp <= C.heat.recoverAt) state.throttled = false;
  state.rate += (gained / dt - state.rate) * Math.min(1, dt * 0.5);
  const u = state.unlocked;
  u.research = u.research || state.totalEarned >= C.unlocks.researchAt;
  u.dc = u.dc || state.levels.cores >= C.unlocks.dataCenterCoresLv;
  u.prestige = u.prestige || state.totalEarned >= C.prestige.unlockAt;
}

// --- PLAYER ACTIONS ---
export function clickBurst() {
  const v = C.click.base + C.click.perSpeed * live.speed;
  earn(v, false);
  return v;
}
export function buyUpgrade(id) {
  const c = upgradeCost(id);
  if (state.cash >= c) { state.cash -= c; state.levels[id]++; derive(); }
}
export function buyRack() {
  const c = rackCost();
  if (state.cash >= c) { state.cash -= c; state.racks++; derive(); }
}
export function buyResearch(id) {
  const n = C.research.find(r => r.id === id);
  if (!state.research[id] && state.cycles >= n.cost) { state.cycles -= n.cost; state.research[id] = true; derive(); }
}
export function activateOverdrive() {
  const o = state.od;
  if (o.cd > 0) return;
  o.active = C.overdrive.duration; o.cd = C.overdrive.cooldown;
  state.temp = Math.max(20, state.temp - C.overdrive.tempDrop);
}

// --- PRESTIGE (Die Shrink) ---
export const prestigeGain = () => Math.floor(Math.sqrt(state.runEarned / C.prestige.divisor));
export function doPrestige() {
  const g = prestigeGain();
  if (g < 1) return false;
  const f = {};
  C.upgrades.forEach(u => (f[u.id] = u.startLv));
  Object.assign(state, { cash: 0, runEarned: 0, levels: f, racks: 0, temp: 25, throttled: false,
    od: { active: 0, cd: 0 }, wafers: state.wafers + g, shrinks: state.shrinks + 1, slots: [] });
  initEngine();
  return true;
}