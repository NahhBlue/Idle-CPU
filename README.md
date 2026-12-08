# IDLE CPU

**Evolve a single microchip into a quantum supercomputer.**

A cyber-industrial idle tycoon game built with vanilla HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

[![Play](https://img.shields.io/badge/▶_PLAY_NOW-00f0ff?style=for-the-badge&labelColor=0b0e14)](https://nahhblue.github.io/Idle-CPU/)

![Vanilla JS](https://img.shields.io/badge/JavaScript-ES6_modules-ffaa00?labelColor=0b0e14)
![Dependencies](https://img.shields.io/badge/dependencies-0-00ff88?labelColor=0b0e14)
![License](https://img.shields.io/badge/license-MIT-00f0ff?labelColor=0b0e14)

<!-- Add a screenshot or GIF here: ![Idle CPU gameplay](docs/screenshot.png) -->

</div>

---

## About

You start with a hobbyist breadboard and a single core. Click the chip, buy upgrades, take on client contracts, and keep the silicon from melting. Push far enough and you can die-shrink your way through 14nm, 7nm, 3nm, 2nm and finally Quantum.

## Features

- **5 hardware eras:** Hobbyist Breadboard, Desktop Workstation, Enterprise Server Blade, Hyperscale AI Cluster and Quantum Supercomputer. The canvas chip gets more complex and glows differently each era.
- **Live hardware visualizer:** glowing cores, data packets, spinning fans and a heat aura that shifts from cyan to red.
- **6 hardware upgrades:** Cores, Clock Speed, RAM & Cache, Cooling, Power Supply and Network Uplink, all with exponential costs.
- **Milestone bonuses:** every 10 levels on an upgrade grants a permanent 2x bonus for that component.
- **Thermal and power management:** hit 95°C and you throttle; exceed your PSU's wattage and you brown out.
- **Overdrive ability:** a coolant flush that drops temperature by 40°C and doubles speed for 8 seconds (30s cooldown).
- **5 contract tiers:** from Basic Scripts to Foundation LLM Training, unlocked by cores and network uplink.
- **Research Lab:** spend Compute Cycles on Hyper-Threading, Auto-Scheduler, Undervolting, Tensor Units and Offline Daemon.
- **Data Center:** buy server racks for multiplicative output.
- **Prestige (Die Shrink):** reset for Silicon Wafers, each giving a permanent +25% speed and payout.
- **Saves and offline progress:** autosaves every 10 seconds, with Export / Import / Hard Reset.

## Progression

| Unlock | Requirement |
| --- | --- |
| Research Lab | $500 total earned |
| Data Center | Cores Lv. 8 |
| Prestige (Die Shrink) | $1,000,000 lifetime earned |

## Play

**Online:** https://nahhblue.github.io/Idle-CPU/

**Locally:** ES modules don't load from `file://`, so serve the folder with any static server:

```bash
git clone https://github.com/USERNAME/REPO.git
cd REPO
python -m http.server 8000
```

Then open http://localhost:8000.

## Project structure

```
.
├── index.html          # Page layout and module entry
├── css/
│   ├── theme.css       # Colors, fonts, base dark mode
│   └── layout.css      # Grid, cards, bars, buttons, tabs
└── js/
    ├── config.js       # All balance numbers (edit this to rebalance)
    ├── state.js        # Game state, number formatting, save/load, offline
    ├── engine.js       # Simulation loop, purchases, heat, contracts, prestige
    ├── canvas.js       # Hardware visualizer
    ├── ui.js           # DOM rendering and event handling
    └── main.js         # Entry point
```

## Balancing the game

Every cost, multiplier, era threshold, heat value, contract tier and research node lives in [`js/config.js`](js/config.js). Change a number, refresh, and play.

## Saves

Progress is stored in your browser's `localStorage`, so it is per browser and per URL. To move a save to another browser or domain, use **Export** and then **Import**.

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Released under the [MIT License](LICENSE).
