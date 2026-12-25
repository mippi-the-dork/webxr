# Wreckoning UI / UX Rework — Handoff Document

**Last updated:** 2026-12-25  
**Repo / Game path:** `h:\GitHub\webxr\car-survivors\`  
**Active branch:** `main` (uncommitted working-tree changes below)  
**Safety backup branch on GitHub:** `origin/backup/wreckoning-pre-ui-rework` (points to commit `6d7f444` — pre-rework state)

---

## 1. Non-Negotiable Constraints (from User)
1. **Do NOT change the live 3D map/car convoy background** (`demoScene(now)` in `main.mjs`).
2. **Do NOT change the in-game HUD** (`#build` dials, `<header>`, `<footer>`).
3. **Reuse existing assets:** SVG icons (`icon()` from `hud.mjs`), logos (`W_Logo.svg`, `Wreckoning_Logo.svg`, `images/Profile_Vehicle_Logos/*.png`), vehicle preview renders (`images/Profile_Preview_Images/wreckoning-*.png`), `renderUnlockBoard`, and `renderEnemyGuide`.
4. **Reference mockup:** `c:\Users\mippi\Downloads\Wreckoning_Interactive_Mockup.html` (inspiration for UX/flow, NOT a 1:1 port).
5. **Keep the game working after every edit** (incremental, safe changes).

---

## 2. Current Working-Tree Changes (Uncommitted)

| File | Status | Purpose |
|---|---|---|
| `car-survivors/menu-arc.mjs` | New | Reusable semi-circle arc carousel with **keyed DOM node reuse** so CSS `transform`/`opacity`/`filter` transitions smoothly glide on click, mouse wheel, `PREV [W]`/`NEXT [S]`, and `W`/`S`/arrows. |
| `car-survivors/menu-ui.css` | New | Scoped main-menu design system (`#title` / `.at-title`): obsidian/amber/bone palette, chamfered dossier glass panels, arc carousel, top-left brand header, top-right status chips, bottom-left dock, Vehicle Select summary bars & 36-stat toggle, Stage Select centered briefing hero, custom Options sliders/switches, segmented pills, Garage rank pips, 2-col How to Play grid, Title splash screen, amber `:focus-visible` outlines, screen-enter animations. |
| `car-survivors/overlays-ui.css` | New | Scoped overlay design system harmonizing `#upgrades` (Level-Up), `#reward` (Salvage Crate), `#pause-overlay`, `#performance` (Run Report), and `.wk-confirm-dialog` with the menu aesthetic. Leaves `#build`, `<header>`, `<footer>` untouched. |
| `car-survivors/menu-controller.mjs` | New | Drives all main menu screens: `title`, `home`, `vehicles` (also handles legacy `play`), `stages`, `garage`, `unlocks`, `journal`, `help`, `options`. Includes chamfered in-game confirm modal (`showConfirmModal`), dynamic Vehicle Select CTA, Garage affordable dots, Home quick-arm chip, `Save Data` under `Options`, `Combat & Evolutions` tab under `How to Play`, and `Restore Defaults` only on `Options → Audio`. |
| `car-survivors/index.html` | Modified | Links `menu-ui.css?v=7` and `overlays-ui.css?v=1`; bumps `main.mjs?v=115`; adds `#menu-screen-heading`, `#menu-screen-sub`, `#menu-topbar-right`, `#menu-dock-left` inside `#title`; expands `#pause-overlay` with `Resume run`, `Restart`, `Audio`, and `Main menu`. |
| `car-survivors/main.mjs` | Modified | Imports & instantiates `createMenuController` with audio/navigation callbacks; `renderMenu()` delegates to `menuUI.render()` (note: legacy unreachable code below `return;` in `renderMenu()` can be cleaned up later if desired); `showMenu(initialTab)` defaults to `'title'` on boot or `'home'` when an active run exists; wires `#pause-restart`, `#pause-audio`, `#pause-menu`; adds `Enter`/`Space` dismiss for `#reward` Salvage Crate; defaults `unlockFilter.category` to `'vehicle'`. |
| `car-survivors/upgrade-panel.mjs` | Modified | Adds keyboard shortcuts: `1`–`4` to pick upgrade card, `R` to reroll, `Esc` to cancel banish mode, and auto-focuses first card. |
| `car-survivors/unlock-board.mjs` | Modified | Fixed `Survive NaN minutes in one run` bug when `item.unlock` is a stage ID string (now shows `Win 1 run on <Stage Name>` / `0 / 1 win`). |

### Current Cache-Buster Versions (`car-survivors/index.html`)
- `style.css?v=104`
- `menu-ui.css?v=7`
- `overlays-ui.css?v=1`
- `main.mjs?v=115`

*(Bump these whenever editing the corresponding CSS/JS file so the browser loads fresh assets.)*

---

## 3. Specific Start Screen Specs (Already Applied — Verify Visually!)
The user explicitly requested:
- Remove `W_Logo.svg` above the wordmark on the start screen. **Done.**
- Remove `"Highway Combat // Vehicular Roguelite"` tagline. **Done.**
- Move `Wreckoning_Logo.svg` **left by `0.415%` of viewport width** (`0.415vw`) to visually center it. **Done.**
- Move `Wreckoning_Logo.svg` **up by `175px`**, keeping `PRESS ANY BUTTON TO START` in its original vertical position. **Done** (`position: fixed; left: 50%; top: 50%; transform: translate(calc(-50% - 0.415vw), calc(-50% - 175px));`).
- Back button on Main Menu (`home`) returns to the Start Screen (`title`). **Done.**

---

## 4. Verification Status
- `node --check` passed on: `menu-arc.mjs`, `menu-controller.mjs`, `main.mjs`, `upgrade-panel.mjs`, `unlock-board.mjs`.
- All ESM named imports in `menu-arc.mjs` and `menu-controller.mjs` were verified against their target modules.
- **Pre-existing unrelated failure:** `node --test car-survivors/test.mjs` fails in `test-enemy-balance.mjs:70` (`pursuitSpeed` assertion). This existed before the UI rework.
- **Needs fresh visual verification:** The latest pass (`menu-ui.css?v=7`, `overlays-ui.css?v=1`, `main.mjs?v=115`) has **not** yet been screenshot-verified by the user or a browser.

---

## 5. Remaining Work & Recommended Next Steps (Prioritized)

### P0 — Verify & Tune Latest Build
1. Hard-refresh `car-survivors/index.html` via local server and inspect screenshots of:
   - **Title screen** (`Wreckoning_Logo.svg` offset `-0.415vw, -175px` vs `PRESS ANY BUTTON TO START` positioning at 1080p, 1440p, and 1280×720).
   - **Main Menu (`home`)** — quick-arm chip (`RIG / STAGE / RUNS / WINS / BEST`) doesn't overlap `CONFIRM` or `RESUME RUN`.
   - **Vehicle Select** — summary bars, `ALL 36 STATS` expanded view (check text fit inside 3×12 cells at 1280×720), dynamic CTA button states (`SELECT VEHICLE`, `BUY · X SCRAP`, `NEED X SCRAP`, `LOCKED`).
   - **Stage Select** — centered sector briefing hero + threat bar.
   - **Garage** — rank pip bars, affordable dots on category arc, `Refund All` custom confirm modal.
   - **Unlocks** — segmented status pills (`ALL`, `READY`, `LOCKED`, `DONE`), `Dead End Drive` showing `Win 1 run on Training Circuit` instead of `NaN`.
   - **Journal** — `Equipment` collapsible `▸ Compatible Weapons (N)` summary.
   - **How to Play** — `Basics`, `Combat & Evolutions`, `Enemy Field Guide`.
   - **Options** — `Audio` (sliders, switches, preview pills + equalizer, `Restore Defaults` only visible here), `Controls`, `Save Data`.
   - **In-game overlays** — `#upgrades` (Level-Up + `1–4`/`R`/`Esc` + banish red tint), `#reward` (Salvage Crate + `Enter`/`Space`), `#pause-overlay` (4-button hub), `#performance` (Run Report).

### P1 — Remaining "Website Feel" & Immersion Polish
1. **Replace `window.confirm()` on the in-game `#restart` button** (`main.mjs` line 78) with a shared chamfered confirm modal (also reachable from `#pause-restart`).
2. **Replace the native `<select>` in `run-report.mjs`** (`Sort by: Total damage`) with chamfered segmented sort pills.
3. **Salvage Crate (`#reward`) polish** — Currently plain `<p class="reward-item">` lines. Add real icons, evolution accent glow for `shownReward.advanced`, and subtle entrance animation.
4. **Run Report (`run-report.mjs`) reward icons & next-affordability hint** — Show icons next to unlocked vehicles/weapons/evolutions, and optionally highlight if the player can now afford a Garage upgrade or vehicle.
5. **Unlocks `All` category dividers** — When `All` is selected, consider subtle section headers (Vehicles / Stages / Rules / Weapons / Evolutions / Challenges / Garage) or keep default `Vehicles` tab as-is.
6. **Tuck dev-only buttons (`2D`, `Perf`) behind Pause or keep unobtrusive** (only if user wants to touch `<header>` — **ask first**, since user asked not to change the in-game HUD).

### P2 — Nice-to-Haves & Cleanup
1. **Gamepad / controller navigation** (`navigator.getGamepads()`) for menu arc (`D-pad / stick` → step, `A` → confirm, `B` → back).
2. **Keyboard focus trap** inside `#upgrades`, `#reward`, `#audio-settings`, and `.wk-confirm-backdrop`.
3. **Clean up unreachable legacy code** inside `renderMenu()` in `main.mjs` (everything after `menuUI.render(); return;`) once the user confirms they're happy with the new UI.
4. **Also fix legacy `main.mjs` line 242** dead branch (`m.unlock/60`) if cleaning up legacy `renderMenu()`.
5. **Stage preview switching bug check:** Verify whether changing stage in `Stage Select` immediately updates `demoScene(now)`'s 3D road behind the menu (it keys off `profile.stage`, so unlocked stages should switch live — locked stages won't unless previewed separately).
6. **Git commit / push** — Once the user approves the reworked UI, commit all changes on `main` (the backup branch `origin/backup/wreckoning-pre-ui-rework` is already pushed and safe).

---

## 6. Quick Verification Commands (PowerShell)
```powershell
# Syntax check all modified JS modules
node --check h:\GitHub\webxr\car-survivors\menu-arc.mjs; node --check h:\GitHub\webxr\car-survivors\menu-controller.mjs; node --check h:\GitHub\webxr\car-survivors\main.mjs; node --check h:\GitHub\webxr\car-survivors\upgrade-panel.mjs; node --check h:\GitHub\webxr\car-survivors\unlock-board.mjs

# Git status
git status -s
```
