# KALA PARCHA

A zero-install, procedural Canvas 2D parry-action platformer set in **Patal** — a decaying, cursed-bureaucracy underworld underneath India. Play as **Jhingur**, a 14-year-old chai-tapri runner whose shadow was seized as collateral by **Kaga, the Collector**, a contract recovery crow closing a 100-year audit before **Pralaya**.

## How to Run
- **Offline (double-click):** open `index.html` directly in any modern browser. Uses classic `<script>` tags (no ES modules, no build step, no npm, no external assets).
- **Local static server:**
  ```powershell
  python -m http.server 8123 --bind 127.0.0.1
  ```
  Then open `http://127.0.0.1:8123/`.

## Controls
Mnemonic: **"J = Jab, K = Kavach (shield), L = Lunge, H = Haldi (heal)"**

| Action | Keyboard | Gamepad (Standard Mapping) |
| --- | --- | --- |
| Move | `WASD` / Arrow Keys | Left Stick / D-Pad |
| Jump | `Space` | `A` / Cross |
| Drop Through Platform | `S` / `Down` + `Space` | Down + `A` |
| Attack (Jab, 3-hit combo) | `J` | `X` / Square |
| Parry (Kavach) | `K` | `B` / Circle |
| Dash (Lunge, i-frames) | `L` | `RB` / `R1` |
| Detonate Thappa Seals | `U` | `RT` / `R2` |
| Heal (Haldi Flask) | `H` | `Y` / Triangle |
| Interact / Advance Dialogue | `E` | `A` / Cross |
| Pause / Sahayata / Debug | `Esc` | `Start` |
| Mute Audio | `M` | — |

On-screen glyphs swap automatically when a gamepad sends input. Browsers only expose connected controllers after pressing a button. Toggle the live **Gamepad Debug Overlay** inside the Pause menu (`Esc`).

## Core Mechanics
- **Core Mechanics (Upgraded):**
  - **Parry-First Combat:** White 4-point glint = parryable (`K`) for `TING!` sparks, hitstop, posture stagger, and projectile reflection. Red `!` flash = unparryable, must jump or dash (`L`).
  - **Thappa Seals (`U` Detonate):** Jabs and parries stamp glowing red carbon-copy seals on enemies. Press `U` to slam a giant `CANCELLED` / `REJECTED!` seal over scanned dry-brush ink washes.
  - **Backdated Ink:** Pressing `U` on an empty whiff backdates your file `+1 year`; detonating a max-stack seal rewinds `-1 year`.
  - **Termite / Deemak Seals:** Seals left ticking past `4.0 s` turn dark and chewed, bursting for `+35%` damage and dropping a `+15` karma **FILE SHARD**.
  - **Case-File Echoes:** Every death stamps a new **Case Number** (`KP/YYYY/####`), spawns a torn-ink **Shadow-Echo** mirroring your play habits (`parry`/`dash`/`rush`), and fast-forwards Patal by **10 years**.
- **Intro Cutscene:** 5-scene Earth → chills → crow steals shadow → culvert rift → Patal transformation (schoolboy uniform → Patal Rogue with steel chai-strainer blade).
- **Mobile & Responsive Controls:** DPR-capped (`<=2`) 16:9 scaling with `viewport-fit=cover`, portrait rotate prompt, `>=48px` DOM menus/SVG icons, floating multi-touch joystick + 3 right buttons (`JAB`/`KAV`/`JMP`) + dynamic context pill (`USE`/`STAMP`/`DASH`), teach-by-doing tutorial, and Pause settings for button size, opacity, left/right swap, and auto-hide on keyboard.
- **Decade Erosion (+10 Years Per Death) & Tatkal Fast-Forward:** Deaths and optional **Chai Tapri** skips advance Patal by `10 years` — shifting palettes, NPC generations, dialogue, enemy scaling, and physical room geometry. Caps at **Pralaya** (`100+ years`), still completable.
- **Sahayata Assists:** Zero-judgment Pause menu sliders for Parry Window (`1.0x–2.0x`) and Damage Taken (`30%–100%`).
- **Persistence:** Progress auto-saves to `localStorage` under `kala_parcha_save_v1`. Use **Reset Save** (double-confirm) in the Pause menu to start over.

## Live Demo
- **Cloudflare Pages:** https://kala-parcha.pages.dev/
- **GitHub Pages:** https://zoro1255.github.io/kala-parcha/

## Areas, Puzzles & Bosses
1. **Sunken Bazaar** (Hub): Chai Tapri #04, 3-generation Chai-wala lineage, **Jugaad Engineer** (8-node skill tree + 3 Totka slots), **Gossip Auntie**, **Rangoli Lock** (3-round directional dot puzzle → **Kalava Thread**).
2. **Sarkari Underworld**: **The Sarkari Door** ("File processing time: 30 years" — open via deaths, Tatkal skips, or the hidden **Audit Time-Skip Lever**), **Nazar Battu** on the upper shelf, **Boss 1: Gate-Inspector Yaksha** (ring the Gate Bell to stagger; unlocks **Vayu Chhalang** double jump).
3. **Stepwell Depths**: **Baoli Sluice Valves** (bell-tone hint order: `HIGH (2) → MID (1) → LOW (3)` → drains basin for **Nimbu-Mirchi**), **Diya Mirrors** (rotate all 4 brass lamps to lit), **Boss 2: Chappali, the Grievance Inspector**.
4. **Roof of the World**: Final bridge & **Boss 3: Kaga, the Collector** (mirrors your moveset; Phase 3 uses your upgrades against you; **3 endings** based on world age: `<50y` Good, `50–99y` Bittersweet, `100+y` Pralaya).

## Credits & Third-Party Assets
- **Ink & cotton-rag paper textures** (`assets/textures/ink.png`, `assets/textures/paper.jpg`): adapted from **Stray Ink** by **Ayeaka** (`https://ayeaka.itch.io/stray-ink`), licensed under **CC BY-SA 4.0** (cropped/recolored/downscaled for web performance). Adapted texture files are shared under CC BY-SA 4.0.
- All code, dialogue, WebAudio synthesis, and procedural Kalighat-ink character/world art are original to this project.

## Technical Details
- Pure HTML + CSS + vanilla JS (`index.html`, `styles.css`, `js/*.js`), classic `<script>` tags (zero build step, works offline via `file://`).
- Internal logical canvas `640×360`, DPR-capped sharp scaling (`imageSmoothingEnabled = true`) in a Kalighat-ink & woodblock handbill palette.
- Opt-in PNG sprite-sheet loader (`js/anim.js`) ready for drop-in hand-drawn sprite sheets under `assets/sprites/`.
- Fixed-timestep `60 Hz` accumulator (`dt` clamped to `0.05 s`), interpolated rendering, auto-pause on tab blur / `visibilitychange`.
- Synthesized WebAudio (`tanpura` drone, `tabla` rhythm loop, FM parry `TING`, stamp detonation bass/noise, bell tones, PA chime, dialogue blips, death gong) with voice cap and mobile suspend/resume.
