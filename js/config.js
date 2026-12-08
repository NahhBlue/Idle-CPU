/* === CONFIG: every number you may want to rebalance === */
export const CONFIG = {
  tickMs: 100,            // simulation step in ms
  saveEverySec: 10,       // autosave interval
  passivePerSpeed: 1,     // $/sec earned per point of speed
  cyclesPerSpeed: 0.05,   // Compute Cycles per second per point of speed
  click: { base: 1, perSpeed: 1.5 },          // manual burst = base + perSpeed * speed
  milestone: { every: 10, mult: 2 },          // 2x bonus every 10 levels
  unlocks: { researchAt: 500, dataCenterCoresLv: 8 },
  heat: { ambient: 25, perClockLoad: 12, coreHeat: 0.05, throttleAt: 95, recoverAt: 88, throttlePenalty: 0.5, followRate: 0.5 },
  power: { base: 20, perCore: 8, perClockSq: 10, brownoutPenalty: 0.6 },
  overdrive: { cooldown: 30, duration: 8, tempDrop: 40, speedMult: 2 },
  offline: { capSec: 7200, daemonCapSec: 28800, efficiency: 0.5 },
  datacenter: { baseCost: 10000, costMult: 3, rackMult: 1.35 },
  prestige: { unlockAt: 1e6, bonus: 0.25, divisor: 1e6 }, // wafers = floor(sqrt(runEarned / divisor))
  nodes: ["14nm", "7nm", "3nm", "2nm", "Quantum"],

  // cost = baseCost * costMult^(level - startLv); stat(level) = raw value shown on card
  // msOutput: true -> milestone 2x multiplies the stat; false -> multiplies compute speed instead
  upgrades: [
    { id: "cores",   name: "Cores",          startLv: 1, baseCost: 15, costMult: 1.25, unit: "cores",   msOutput: false, stat: l => l,            desc: "More parallel processing power." },
    { id: "clock",   name: "Clock Speed",    startLv: 0, baseCost: 25, costMult: 1.35,  unit: "GHz",     msOutput: false, stat: l => 1 + l * 0.25, desc: "Faster compute, more heat and watts." },
    { id: "ram",     name: "RAM & Cache",    startLv: 0, baseCost: 100, costMult: 1.65,  unit: "× pay",   msOutput: true,  stat: l => 1 + l * 0.15, desc: "Contract payout multiplier; +1 queue slot every 5 levels (max 3)." },
    { id: "cooling", name: "Cooling",        startLv: 0, baseCost: 50, costMult: 1.6,  unit: "°C cool", msOutput: true,  stat: l => 4 + l * 4,    desc: "Heat dissipation. Tier changes every 5 levels." },
    { id: "psu",     name: "Power Supply",   startLv: 0, baseCost: 60, costMult: 1.55, unit: "W max",   msOutput: true,  stat: l => 100 + l * 35, desc: "Exceeding Max W causes a 40% brownout penalty." },
    { id: "uplink",  name: "Network Uplink", startLv: 0, baseCost: 80, costMult: 1.5, unit: "Gbps",    msOutput: true,  stat: l => 0.5 + l * 0.5, desc: "Unlocks and downloads higher-tier contracts faster." }
  ],
  coolingTiers: ["Passive Heatsink", "Dual Fan", "AIO Liquid", "Custom Loop", "LN2 Sub-Zero"],

  // era starts when this run's earnings reach `at`
  eras: [
    { name: "Era 1: Hobbyist Breadboard", at: 0 },
    { name: "Era 2: Desktop Workstation", at: 2500 },
    { name: "Era 3: Enterprise Server Blade", at: 150000 },
    { name: "Era 4: Hyperscale AI Cluster", at: 2e7 },
    { name: "Era 5: Quantum Supercomputer", at: 5e9 }
    // all era's past this are all fictonal :)
    //{ name: "Era 6: Photonic Neural Mesh", at: 1.5e12 }
    //{ name: "Era 7: Zero-Point Void Matrix", at: 5e14 }
    //{ name: "Era 8: Dyson Sphere Matrioshka Brain", at: 2e17 }
    //{ name: "Era 9: Chrono-Casual Core", at: 1e20 }
    //{ name: "Final Era: Ontological Reality Engine", at: 5e30 }
  ],

  // work = cycles of compute needed, pay = base payout, ai = boosted by Tensor Units
  contracts: [
    { name: "Basic Scripts",         minGbps: 0,   minCores: 1,  work: 8,     pay: 12 },
    { name: "Web APIs",              minGbps: 1.5, minCores: 3,  work: 60,    pay: 120 },
    { name: "3D Render Frames",      minGbps: 3,   minCores: 8,  work: 400,   pay: 1000 },
    { name: "Vision Models",         minGbps: 5,   minCores: 16, work: 3000,  pay: 9000,  ai: true },
    { name: "Foundation LLM Training", minGbps: 8, minCores: 28, work: 25000, pay: 90000, ai: true }
  ],

  research: [
    { id: "hyper",     name: "Hyper-Threading", cost: 50,  desc: "2x core efficiency." },
    { id: "auto",      name: "Auto-Scheduler",  cost: 120, desc: "Unlocks Auto-Accept for contracts." },
    { id: "undervolt", name: "Undervolting",    cost: 250, desc: "-30% heat and power draw." },
    { id: "tensor",    name: "Tensor Units",    cost: 400, desc: "+150% pay on AI contracts." },
    { id: "daemon",    name: "Offline Daemon",  cost: 800, desc: "Offline earnings cap rises from 2h to 8h." }
  ]
};
