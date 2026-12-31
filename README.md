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
- **Parry-First Combat:** White 4-point glint = parryable (`K`) for `TING!` sparks, hitstop, posture stagger, and projectile reflection. Red `!` flash = unparryable, must jump or dash (`L`).
- **Thappa Seals (`U` Detonate):** Jabs and parries stamp glowing red carbon-copy seals on enemies. Press `U` to slam a giant `CANCELLED` / `REJECTED!` seal for scaled burst damage, hitstop, and gore.
- **Decade Erosion (+10 Years Per Death):** Every death stamps a new **Case Number** (`KP/YYYY/####`), drops your karma on an aggressive **Shadow-Echo** corpse (defeat it to recover karma; perfect-parry it for bonus karma), and fast-forwards Patal by **10 years** — shifting palettes, NPC generations, dialogue, enemy scaling, and physical room geometry.
- **Tatkal Fast-Forward:** Voluntarily spend `+10 years` at any **Chai Tapri** checkpoint to bypass time-gated locks or hunt higher-karma aged enemies.
- **Pralaya Cap (100+ Years):** Patal enters crimson-ash **Pralaya** with tougher foes and altered final arena dialogue; the game remains completable.
- **Sahayata Assists:** Zero-judgment Pause menu sliders for Parry Window (`1.0x–2.0x`) and Damage Taken (`30%–100%`).
- **Persistence:** Progress auto-saves to `localStorage` under `kala_parcha_save_v1`. Use **Reset Save** (double-confirm) in the Pause menu to start over.

## Areas, Puzzles & Bosses
1. **Sunken Bazaar** (Hub): Chai Tapri #04, 3-generation Chai-wala lineage, **Jugaad Engineer** (8-node skill tree + 3 Totka slots), **Gossip Auntie**, **Rangoli Lock** (3-round directional dot puzzle → **Kalava Thread**).
2. **Sarkari Underworld**: **The Sarkari Door** ("File processing time: 30 years" — open via deaths, Tatkal skips, or the hidden **Audit Time-Skip Lever**), **Nazar Battu** on the upper shelf, **Boss 1: Gate-Inspector Yaksha** (ring the Gate Bell to stagger; unlocks **Vayu Chhalang** double jump).
3. **Stepwell Depths**: **Baoli Sluice Valves** (bell-tone hint order: `HIGH (2) → MID (1) → LOW (3)` → drains basin for **Nimbu-Mirchi**), **Diya Mirrors** (rotate all 4 brass lamps to lit), **Boss 2: Chappali, the Slipper Rakshasi**.
4. **Roof of the World**: Final bridge & **Boss 3: Kaga, the Collector** (mirrors your moveset; Phase 3 uses your upgrades against you; **3 endings** based on world age: `<50y` Good, `50–99y` Bittersweet, `100+y` Pralaya).

## Credits & Third-Party Assets
- **Ink & cotton-rag paper textures** (`assets/textures/ink.png`, `assets/textures/paper.jpg`): adapted from **Stray Ink** by **Ayeaka** (`https://ayeaka.itch.io/stray-ink`), licensed under **CC BY-SA 4.0** (cropped/recolored/downscaled for web performance). Adapted texture files are shared under CC BY-SA 4.0.
- All code, dialogue, WebAudio synthesis, and procedural character/world art are original to this project.

## Technical Details
- Pure HTML + CSS + vanilla JS (`index.html`, `styles.css`, `js/*.js`).
- Internal canvas resolution `640×360`, integer-scaled with `imageSmoothingEnabled = false`.
- Fixed-timestep `60 Hz` accumulator (`dt` clamped to `0.05 s`), auto-pause on tab blur.
- Synthesized WebAudio (`tanpura` drone, `tabla` rhythm loop, FM parry `TING`, stamp detonation bass/noise, bell tones, PA chime, dialogue blips, death gong).
