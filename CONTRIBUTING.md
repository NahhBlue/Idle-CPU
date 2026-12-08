# Contributing

Thanks for helping with Idle CPU!

## Codespaces
Prefer not to install anything? Click **Code → Codespaces → Create codespace** on the repo page, or use the badge in the README. The game starts automatically in the preview pane.

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/NahhBlue/Idle-CPU)

## Setup

No install or build step is needed. Serve the folder and open it in a browser:

```bash
python -m http.server 8000
```

## Guidelines

- Keep it dependency-free: vanilla HTML, CSS and ES6 modules only.
- Use 2-space indentation and keep the section banner comments.
- Put balance numbers in `js/config.js`, not inside the logic files.
- If you change the save format, bump the key in `js/state.js` (`idleCpuSave_v1` to `v2`).
- Add a line to `CHANGELOG.md` under **Unreleased**.

## Before opening a pull request

Play for a few minutes and check: clicking the chip, buying upgrades, Overdrive, contracts, Export / Import / Reset, and a reload to confirm saving works.
