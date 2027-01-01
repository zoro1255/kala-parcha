/* KALA PARCHA - Manifest-driven pixel-art sprite sheet animation system (local clip timers + hitbox frame sync) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  // Exact pixel-measured anchors and attack hit frames for verified CC0 packs in assets/sprites/.
  // Unprovided optional sheets remain enabled: false (zero 404 console spam) and fall back to crisp pixel-art drawing.
  var SHEET_MANIFEST = {
    // Player (Jhingur) — Martial Hero 2 (CC0, LuizMelo), feet at y=128, center x=97, h~56px -> 0.72 scale (~40px tall)
    jhingur_idle:     { file: 'assets/sprites/jhingur_idle.png',     cw: 200, ch: 200, frames: 4, cols: 4, fps: 7,  loop: true,  ax: 97, ay: 128, scale: 0.72, enabled: true },
    jhingur_walk:     { file: 'assets/sprites/jhingur_walk.png',     cw: 200, ch: 200, frames: 8, cols: 8, fps: 12, loop: true,  ax: 97, ay: 128, scale: 0.72, enabled: true },
    jhingur_jump:     { file: 'assets/sprites/jhingur_jump.png',     cw: 200, ch: 200, frames: 2, cols: 2, fps: 8,  loop: false, ax: 97, ay: 128, scale: 0.72, enabled: true },
    jhingur_fall:     { file: 'assets/sprites/jhingur_fall.png',     cw: 200, ch: 200, frames: 2, cols: 2, fps: 8,  loop: false, ax: 97, ay: 128, scale: 0.72, enabled: true },
    // Attack1: f0-1 windup, f2 full slash (x=89..182), f3 recovery
    jhingur_attack:   { file: 'assets/sprites/jhingur_attack.png',   cw: 200, ch: 200, frames: 4, cols: 4, fps: 24, loop: false, ax: 97, ay: 128, scale: 0.72, hitStart: 2, hitEnd: 2, enabled: true },
    // Attack2: f0-1 windup, f2 massive overhead arc (x=90..185), f3 follow-through (x=92..164)
    jhingur_attack2:  { file: 'assets/sprites/jhingur_attack2.png',  cw: 200, ch: 200, frames: 4, cols: 4, fps: 17, loop: false, ax: 97, ay: 128, scale: 0.72, hitStart: 2, hitEnd: 3, enabled: true },
    jhingur_hurt:     { file: 'assets/sprites/jhingur_hurt.png',     cw: 200, ch: 200, frames: 3, cols: 3, fps: 15, loop: false, ax: 97, ay: 128, scale: 0.72, enabled: true },
    jhingur_death:    { file: 'assets/sprites/jhingur_death.png',    cw: 200, ch: 200, frames: 7, cols: 7, fps: 10, loop: false, ax: 97, ay: 128, scale: 0.72, enabled: true },

    // Optional drop-in overrides for custom states (keep false unless PNG exists)
    jhingur_parry:    { file: 'assets/sprites/jhingur_parry.png',    cw: 200, ch: 200, frames: 2, cols: 2, fps: 10, loop: false, ax: 97, ay: 128, scale: 0.72, enabled: false },
    jhingur_dash:     { file: 'assets/sprites/jhingur_dash.png',     cw: 200, ch: 200, frames: 2, cols: 2, fps: 12, loop: false, ax: 97, ay: 128, scale: 0.72, enabled: false },
    jhingur_detonate: { file: 'assets/sprites/jhingur_detonate.png', cw: 200, ch: 200, frames: 4, cols: 4, fps: 16, loop: false, ax: 97, ay: 128, scale: 0.72, enabled: false },
    jhingur_heal:     { file: 'assets/sprites/jhingur_heal.png',     cw: 200, ch: 200, frames: 4, cols: 4, fps: 8,  loop: false, ax: 97, ay: 128, scale: 0.72, enabled: false },
    jhingur_school:   { file: 'assets/sprites/jhingur_school.png',   cw: 96,  ch: 96,  frames: 6, cols: 6, fps: 8,  loop: true,  ax: 48, ay: 88,  scale: 0.5,  enabled: false },

    // Baoli Vetal — Monsters Creatures Fantasy Skeleton (CC0, LuizMelo), recolored to teal-ash/rust
    // Feet at y=101, center x=79, h~51px -> 0.78 scale (~40px tall). Attack: f0-5 windup, f6-7 cyan slash (x=68..147)
    enemy_vetal:        { file: 'assets/sprites/enemy_vetal.png',        cw: 150, ch: 150, frames: 4, cols: 4, fps: 7,  loop: true,  ax: 79, ay: 101, scale: 0.78, enabled: true },
    enemy_vetal_walk:   { file: 'assets/sprites/enemy_vetal_walk.png',   cw: 150, ch: 150, frames: 4, cols: 4, fps: 9,  loop: true,  ax: 79, ay: 101, scale: 0.78, enabled: true },
    enemy_vetal_attack: { file: 'assets/sprites/enemy_vetal_attack.png', cw: 150, ch: 150, frames: 8, cols: 8, fps: 12, loop: false, ax: 79, ay: 101, scale: 0.78, hitStart: 6, hitEnd: 7, enabled: true },
    enemy_vetal_guard:  { file: 'assets/sprites/enemy_vetal_guard.png',  cw: 150, ch: 150, frames: 4, cols: 4, fps: 8,  loop: true,  ax: 79, ay: 101, scale: 0.78, enabled: true },
    enemy_vetal_hurt:   { file: 'assets/sprites/enemy_vetal_hurt.png',   cw: 150, ch: 150, frames: 4, cols: 4, fps: 14, loop: false, ax: 79, ay: 101, scale: 0.78, enabled: true },
    enemy_vetal_death:  { file: 'assets/sprites/enemy_vetal_death.png',  cw: 150, ch: 150, frames: 4, cols: 4, fps: 10, loop: false, ax: 79, ay: 101, scale: 0.78, enabled: true },

    // Drop-in slots for custom bureaucratic Patal cast (pixel-art fallback active!)
    enemy_cop:          { file: 'assets/sprites/enemy_cop.png',          cw: 104, ch: 112, frames: 6, cols: 6, fps: 8,  loop: true,  ax: 52, ay: 104, scale: 0.5, enabled: false },
    enemy_clerk:        { file: 'assets/sprites/enemy_clerk.png',        cw: 104, ch: 112, frames: 6, cols: 6, fps: 8,  loop: true,  ax: 52, ay: 104, scale: 0.5, enabled: false },
    enemy_auntie:       { file: 'assets/sprites/enemy_auntie.png',       cw: 104, ch: 112, frames: 5, cols: 5, fps: 8,  loop: true,  ax: 52, ay: 104, scale: 0.5, enabled: false },
    enemy_crow:         { file: 'assets/sprites/enemy_crow.png',         cw: 96,  ch: 80,  frames: 4, cols: 4, fps: 10, loop: true,  ax: 48, ay: 56,  scale: 0.5, enabled: false },

    // Boss drop-in slots (wired inside drawBoss!)
    boss_yaksha:           { file: 'assets/sprites/boss_yaksha.png',           cw: 176, ch: 176, frames: 8,  cols: 4, fps: 8,  loop: true,  ax: 88, ay: 164, scale: 0.5, enabled: false },
    boss_yaksha_attack:    { file: 'assets/sprites/boss_yaksha_attack.png',    cw: 176, ch: 176, frames: 6,  cols: 6, fps: 12, loop: false, ax: 88, ay: 164, scale: 0.5, hitStart: 3, hitEnd: 4, enabled: false },
    boss_chappali:         { file: 'assets/sprites/boss_chappali.png',         cw: 176, ch: 176, frames: 8,  cols: 4, fps: 8,  loop: true,  ax: 88, ay: 164, scale: 0.5, enabled: false },
    boss_kaga:             { file: 'assets/sprites/boss_kaga.png',             cw: 192, ch: 192, frames: 10, cols: 5, fps: 8,  loop: true,  ax: 96, ay: 178, scale: 0.5, enabled: false },
    boss_token_serpent:    { file: 'assets/sprites/boss_token_serpent.png',    cw: 176, ch: 176, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 88, ay: 164, scale: 0.5, enabled: false },
    boss_notary_twins:     { file: 'assets/sprites/boss_notary_twins.png',     cw: 160, ch: 160, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 80, ay: 148, scale: 0.5, enabled: false },
    boss_power_lineman:    { file: 'assets/sprites/boss_power_lineman.png',    cw: 176, ch: 176, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 88, ay: 164, scale: 0.5, enabled: false },
    boss_builder_bhai:     { file: 'assets/sprites/boss_builder_bhai.png',     cw: 192, ch: 192, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 96, ay: 178, scale: 0.5, enabled: false },
    boss_exam_invigilator: { file: 'assets/sprites/boss_exam_invigilator.png', cw: 176, ch: 176, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 88, ay: 164, scale: 0.5, enabled: false },
    boss_pralaya_auditor:  { file: 'assets/sprites/boss_pralaya_auditor.png',  cw: 192, ch: 192, frames: 8,  cols: 4, fps: 8,  loop: true,  ax: 96, ay: 178, scale: 0.5, enabled: false },

    // VFX — GothicVania Church Pack (CC0, Ansimuz — art only, cropped to 7 pure flame frames!)
    fx_death:    { file: 'assets/sprites/fx_death.png',    cw: 81, ch: 66, frames: 7, cols: 7, fps: 14, loop: false, ax: 40, ay: 56, scale: 0.9, enabled: true },
    fx_fireball: { file: 'assets/sprites/fx_fireball.png', cw: 26, ch: 26, frames: 3, cols: 3, fps: 10, loop: true,  ax: 13, ay: 13, scale: 0.72, enabled: true },

    // Portraits drop-in slot
    portraits: { file: 'assets/sprites/portraits.png', cw: 128, ch: 128, frames: 16, cols: 8, fps: 8, loop: true, ax: 0, ay: 0, scale: 0.5, enabled: false }
  };

  var ENV_FILES = {
    window: 'assets/env/gothic_window.png',
    pillar: 'assets/env/gothic_pillar.png',
    altar: 'assets/env/gothic_altar.png',
    statue: 'assets/env/gothic_statue.png',
    sconce: 'assets/env/gothic_sconce.png',
    column: 'assets/env/gothic_column.png',
    tileset: 'assets/env/gothic_tileset.png',
    tileset_stepwell: 'assets/env/gothic_tileset_stepwell.png',
    tileset_office: 'assets/env/gothic_tileset_office.png',
    tileset_court: 'assets/env/gothic_tileset_court.png'
  };

  var Anim = {
    manifest: SHEET_MANIFEST,
    cache: {},
    status: {}, // key -> 'loading' | 'ready' | 'missing'
    texCache: {},
    envCache: {},
    paperTex: null,
    _tintCanvas: null,

    init: function () {
      this.tryLoadTexture('paper', 'assets/textures/paper.jpg');
      this.tryLoadTexture('ink', 'assets/textures/ink.png');
      var envKeys = Object.keys(ENV_FILES);
      for (var i = 0; i < envKeys.length; i++) {
        this._loadEnv(envKeys[i], ENV_FILES[envKeys[i]]);
      }
      // Preload enabled sprite sheets up front so frame 0 renders immediately without flicker!
      var sKeys = Object.keys(SHEET_MANIFEST);
      for (var j = 0; j < sKeys.length; j++) {
        if (SHEET_MANIFEST[sKeys[j]].enabled) this.ensureSheet(sKeys[j]);
      }
    },

    _loadEnv: function (name, url) {
      var self = this;
      var img = new Image();
      img.onload = function () { self.envCache[name] = img; };
      img.onerror = function () { self.envCache[name] = null; };
      img.src = url;
    },

    getEnv: function (name) {
      return this.envCache[name] || null;
    },

    tryLoadTexture: function (name, url, onFail) {
      var self = this;
      var img = new Image();
      img.onload = function () {
        self.texCache[name] = img;
        if (name === 'paper') self.paperTex = img;
      };
      img.onerror = function () {
        self.texCache[name] = null;
        if (onFail) onFail();
      };
      img.src = url;
    },

    enable: function (key) {
      if (SHEET_MANIFEST[key]) {
        SHEET_MANIFEST[key].enabled = true;
        delete this.status[key];
      }
    },

    disable: function (key) {
      if (SHEET_MANIFEST[key]) {
        SHEET_MANIFEST[key].enabled = false;
        delete this.status[key];
        delete this.cache[key];
      }
    },

    // Per-entity local animation clock: non-looping clips always start at frame 0!
    stepEntity: function (ent, animKey, dt) {
      if (!ent) return;
      if (ent.animKey !== animKey) {
        ent.animKey = animKey;
        ent.animTime = 0;
      } else {
        ent.animTime = (ent.animTime || 0) + (dt || 0);
      }
    },

    getFrame: function (key, localTime) {
      var s = SHEET_MANIFEST[key];
      if (!s) return { idx: 0, frac: 0, done: true };
      var raw = Math.max(0, localTime || 0) * (s.fps || 8);
      if (s.loop) {
        var idx = Math.floor(raw) % s.frames;
        return { idx: idx, frac: idx / Math.max(1, s.frames - 1), done: false };
      }
      var clamped = Math.min(s.frames - 1, Math.floor(raw));
      return {
        idx: clamped,
        frac: clamped / Math.max(1, s.frames - 1),
        done: raw >= s.frames
      };
    },

    // Sync combat hitbox to actual attack animation frame window [hitStart, hitEnd].
    isHitActive: function (key, localTime, stateTimer, totalDur) {
      var s = SHEET_MANIFEST[key];
      if (s && s.enabled && this.status[key] === 'ready' && s.hitStart !== undefined && s.hitEnd !== undefined) {
        var fr = this.getFrame(key, localTime).idx;
        return fr >= s.hitStart && fr <= s.hitEnd;
      }
      var dur = totalDur || 0.16;
      var elapsed = KP.clamp(dur - (stateTimer || 0), 0, dur);
      var frac = elapsed / dur;
      return frac >= 0.25 && frac <= 0.78;
    },

    ensureSheet: function (key) {
      var spec = SHEET_MANIFEST[key];
      if (!spec || !spec.enabled) return false;
      if (this.status[key]) return this.status[key] === 'ready';
      this.status[key] = 'loading';
      var self = this;
      var img = new Image();
      img.onload = function () {
        self.cache[key] = img;
        self.status[key] = 'ready';
      };
      img.onerror = function () {
        self.cache[key] = null;
        self.status[key] = 'missing';
      };
      img.src = spec.file;
      return false;
    },

    // Draw using entity-local animation time (ent.animTime), with optional silhouette tint color (e.g., Shadow-Echo!)
    drawEntity: function (ctx, key, ent, worldX, worldY, facing, fallbackScale, tintColor) {
      if (!key) return false;
      var s = SHEET_MANIFEST[key];
      if (!s) return false;
      var fr = this.getFrame(key, ent && ent.animTime !== undefined ? ent.animTime : 0).idx;
      return this.draw(ctx, key, fr, worldX, worldY, s.scale || fallbackScale || 0.5, facing, tintColor);
    },

    draw: function (ctx, key, frameIdx, worldX, worldY, scale, facing, tintColor) {
      if (!this.ensureSheet(key)) return false;
      var img = this.cache[key];
      var s = SHEET_MANIFEST[key];
      if (!img || !s) return false;
      var idx = s.loop
        ? (Math.floor(frameIdx) % s.frames + s.frames) % s.frames
        : Math.max(0, Math.min(s.frames - 1, Math.floor(frameIdx)));
      var col = idx % s.cols;
      var row = Math.floor(idx / s.cols);
      var sc = scale || s.scale || 0.5;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale((facing < 0 ? -1 : 1) * sc, sc);
      if (tintColor) {
        if (!this._tintCanvas) this._tintCanvas = document.createElement('canvas');
        var tc = this._tintCanvas;
        if (tc.width !== s.cw || tc.height !== s.ch) { tc.width = s.cw; tc.height = s.ch; }
        var tctx = tc.getContext('2d');
        tctx.imageSmoothingEnabled = false;
        tctx.clearRect(0, 0, s.cw, s.ch);
        tctx.globalCompositeOperation = 'source-over';
        tctx.drawImage(img, col * s.cw, row * s.ch, s.cw, s.ch, 0, 0, s.cw, s.ch);
        tctx.globalCompositeOperation = 'source-atop';
        tctx.fillStyle = tintColor;
        tctx.fillRect(0, 0, s.cw, s.ch);
        tctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(tc, -s.ax, -s.ay);
      } else {
        ctx.drawImage(img, col * s.cw, row * s.ch, s.cw, s.ch, -s.ax, -s.ay, s.cw, s.ch);
      }
      ctx.restore();
      return true;
    },

    drawInkMark: function (ctx, x, y, size, rot, alpha) {
      var img = this.texCache.ink;
      if (!img) return;
      ctx.save();
      ctx.globalAlpha = alpha !== undefined ? alpha : 0.45;
      ctx.translate(Math.round(x), Math.round(y));
      ctx.rotate(rot || 0);
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.restore();
    },

    drawPaperGrain: function (ctx, w, h, alpha) {
      if (this.paperTex) {
        ctx.save();
        ctx.globalAlpha = alpha || 0.06;
        ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(this.paperTex, 0, 0, w, h);
        ctx.restore();
        return;
      }
      if (!this._grainCanvas) {
        var gc = document.createElement('canvas');
        gc.width = 160;
        gc.height = 90;
        var gctx = gc.getContext('2d');
        var rng = KP.makeRng(9042);
        for (var i = 0; i < 180; i++) {
          gctx.fillStyle = i % 3 === 0 ? 'rgba(239,226,198,0.1)' : 'rgba(20,16,29,0.16)';
          gctx.fillRect(Math.floor(rng() * 160), Math.floor(rng() * 90), 1, 1);
        }
        this._grainCanvas = gc;
      }
      ctx.save();
      ctx.globalAlpha = alpha || 0.1;
      ctx.drawImage(this._grainCanvas, 0, 0, w, h);
      ctx.restore();
    }
  };

  KP.anim = Anim;
})(window.KP);
