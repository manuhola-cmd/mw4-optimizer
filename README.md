# Dialed In

Free guide to get your gaming PC dialed in, based on the hardware you actually have.

- **Your PC** (helps every game): Windows 10/11, graphics and chipset drivers, BIOS (EXPO/XMP, Resizable BAR, updates by brand), internet (double NAT, UPnP, QoS by provider and router), a before-you-play checklist, and an opt-in Advanced tab.
- **Game settings**: Call of Duty (MW4 / Warzone) with FPS estimates calibrated on real tests. Fortnite, Battlefield 6 and Arc Raiders in beta.

Live: https://manuhola-cmd.github.io/mw4-optimizer/

Made by Sofrito. Found something wrong? DM me on Discord: `manuhola.`

## How it's built

Plain HTML, CSS and JavaScript. No build step, no framework, no tracking besides a cookieless visit counter (GoatCounter). Everything you type stays in your browser.

```
index.html            page layout
css/style.css         styles
js/i18n.js            English / Spanish text
js/data/hardware.js   GPU, CPU and chipset lists
js/hardware.js        board parsing, CPU helpers, game registry
js/pc.js              "Your PC" tabs
js/games/cod.js       Call of Duty (calibrated)
js/games/beta.js      shared helpers for beta games
js/games/*.js         one file per game
js/app.js             state, form, rendering
```

To add a game, copy one of the beta game files, register it in `GAMES`, and add a `<script>` tag in `index.html`.

Formatting: `prettier --write .`
