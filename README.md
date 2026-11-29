# Dialed In

A free guide to get more FPS out of your PC, based on the hardware you actually have.

- **1 · Your PC** (helps every game): Windows 10/11 settings, graphics and chipset drivers, BIOS (EXPO/XMP, Resizable BAR, BIOS updates by brand), internet (double NAT, UPnP, QoS by provider and router), a before-you-play checklist, and an opt-in Advanced tab (automatic GPU tuning, Ryzen Curve Optimizer) at your own risk.
- **2 · Game settings**: the best-looking settings that still hold your FPS target. Call of Duty (MW4 / Warzone) with FPS estimates; Fortnite, Battlefield 6 and Arc Raiders in Beta (settings by tier, no FPS estimate yet).

Includes step-by-step help to find your specs (motherboard, chipset, RAM speed, Windows, disk), plus one PowerShell command that shows them all.

Made by Sofrito (WOLF Pack).

Live: https://manuhola-cmd.github.io/mw4-optimizer/

## Code layout
- `index.html` – page and styles
- `js/i18n.js` – English/Spanish text
- `js/hardware.js` – GPU/CPU lists, motherboard/chipset detection, game registry
- `js/pc.js` – "Your PC" section (Windows, drivers, BIOS, internet, checklist)
- `js/games/cod.js` – Call of Duty module (one file per game)
- `js/games/beta.js` – shared helpers for Beta games; `fortnite.js`, `bf6.js`, `arc.js`
- `js/app.js` – form, rendering, "What's new"
