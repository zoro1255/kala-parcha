# KALA PARCHA — Design Document

## 1. Identity & Narrative Hook
- **Title:** KALA PARCHA ("The Black Slip / Summons")
- **Protagonist:** Jhingur, 14-year-old chai-tapri runner (literally stripped of his ground shadow, drawn with a flickering tear gap).
- **Twist:** Kaga is not a petty thief — he is a **Contract Recovery Agent** seizing expired shadows to close a century-old audit before **Pralaya**. Every death stamps a new **Case Number** onto Jhingur's Debt Ledger while NPCs remember prior deaths, grow old, or pass the tapri down to their grandchildren.
- **Tone:** Dark-comic parallel India — pixel gore, rubber-stamp onomatopoeia (`THAK!`, `DHISHUM!`, `TING!`, `CANCELLED`), cursed bureaucracy, English sprinkled with Hindi. Zero real religious figures or politicians.

## 2. Core Pillars & Enhancements
- **Six-Button Accessibility + Mastery:** 100 ms coyote time, 120 ms action/jump buffering, zero-ms tap latching, forgiving checkpoints, and non-judgmental **Sahayata** assist sliders paired with tight parry timing and red-flash dodges.
- **Thappa Seals:** Replaces generic internal-damage stacks with carbon-copy office seals detonated by a crimson `CANCELLED` / `REJECTED!` rubber stamp.
- **Aggressive Shadow-Echo:** Dying spawns a decaying Shadow-Echo holding dropped karma; defeating recovers 100%, perfect-parrying awards bonus karma (+40, or +80 with *Torn-Edge Sense*).
- **Tatkal Fast-Forward:** Optional `+10 yrs` skip at any Chai Tapri lets players treat time as a strategic tool rather than forcing fake deaths.
- **True Decade Geometry:** Physical platforms open or collapse across decades (`FALLEN FLYOVER` at 30y, `RUBBLE STEP` at 60y, `WARPED BALCONY` at 50y, `SLUMPED FILES` at 30y, `PAPER RAMP` at 60y, dried puddles, drained Baoli at 70y, `PRALAYA SHARD` at 100y).

## 3. Architecture
All modules live under global `window.KP` using classic `<script>` tags (`file://` and HTTP compatible):
- `js/core.js`: constants, RNG, palette interpolation per area/decade, versioned `localStorage` save (`kala_parcha_save_v1`), stat calculators.
- `js/audio.js`: synthesized WebAudio engine (area tanpura drone, tabla loop, FM parry, stamp thump, bells, PA chime, blips, death gong).
- `js/input.js`: unified Keyboard + Standard Gamepad polling (0.2 deadzone, hot-plug toasts, auto glyph swap, tap-latching, live debug snapshot).
- `js/sprites.js`: procedural pixel-art renderer for Jhingur, 5 enemy archetypes (+ Shadow-Echo), 3 multi-phase bosses, 3 aging NPCs, Chai Tapri, and 64×64 PS1/PS2 portraits with 2-frame mouth flap.
- `js/data.js`: 4 areas / 8 interconnected rooms with decade-reactive geometry, 8 skill-tree nodes, 3 totka charms, and age-reactive scripts.
- `js/world.js`: parallax pixel backdrops, era dust/ash particles, doors, props, Baoli valves, Diya mirrors, Rangoli shrine, Gate Bell, and clamped interact prompts.
- `js/combat.js`: player/enemy/boss state machines, parry/reflect, Thappa detonation, hitstop, shake, blood/gibs, and floating comic popups.
- `js/ui.js`: title screen, Railway Ticket HUD, PS1 dialogue box, Tapri menu, Jugaad Engineer shop, Rangoli overlay, Pause + side-by-side Gamepad Debug Overlay, Aging Montage, and 3 Endings.
- `js/main.js`: fixed-timestep `60 Hz` accumulator, integer-scaled `640×360` rendering, auto-pause on tab blur.

## 4. Progression Graph
`bazaar:tapri` ↔ `bazaar:gully` ↔ `sarkari:lobby` ↔ `sarkari:yaksha` (Double Jump)
`bazaar:gully` ↔ `stepwell:baoli` ↔ `stepwell:chappali`
`bazaar:tapri` (requires Yaksha + Chappali) ↔ `roof:gate` ↔ `roof:kaga` (Choice + 3 Endings)

## 5. Endings
- **Good (`<50 yrs`):** *Fresh Ink, Shadow Home*
- **Bittersweet (`50–99 yrs`):** *The Tatkal Return*
- **Pralaya (`≥100 yrs`):** *Chief Auditor of Ash*
