/* KALA PARCHA - Manifest-driven drop-in PNG sprite sheet animation system */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  // Drop hand-drawn transparent PNG sheets into assets/sprites/ matching these exact names & grids.
  // When a PNG is absent (e.g., offline prototype or before art drop-in), KP.anim seamlessly returns false
  // so the upgraded procedural Kalighat-ink renderer draws the frame instead — ZERO code changes needed!
  var SHEET_MANIFEST = {
    jhingur_idle:     { file: 'assets/sprites/jhingur_idle.png',     cw: 96,  ch: 96,  frames: 4,  cols: 4, fps: 6,  loop: true,  ax: 48, ay: 88 },
    jhingur_walk:     { file: 'assets/sprites/jhingur_walk.png',     cw: 96,  ch: 96,  frames: 6,  cols: 6, fps: 10, loop: true,  ax: 48, ay: 88 },
    jhingur_jump:     { file: 'assets/sprites/jhingur_jump.png',     cw: 96,  ch: 96,  frames: 3,  cols: 3, fps: 8,  loop: false, ax: 48, ay: 88 },
    jhingur_attack:   { file: 'assets/sprites/jhingur_attack.png',   cw: 128, ch: 96,  frames: 6,  cols: 6, fps: 14, loop: false, ax: 48, ay: 88 },
    jhingur_parry:    { file: 'assets/sprites/jhingur_parry.png',    cw: 96,  ch: 96,  frames: 2,  cols: 2, fps: 10, loop: false, ax: 48, ay: 88 },
    jhingur_dash:     { file: 'assets/sprites/jhingur_dash.png',     cw: 112, ch: 96,  frames: 2,  cols: 2, fps: 12, loop: false, ax: 56, ay: 88 },
    jhingur_detonate: { file: 'assets/sprites/jhingur_detonate.png', cw: 112, ch: 96,  frames: 3,  cols: 3, fps: 12, loop: false, ax: 48, ay: 88 },
    jhingur_heal:     { file: 'assets/sprites/jhingur_heal.png',     cw: 96,  ch: 96,  frames: 3,  cols: 3, fps: 6,  loop: false, ax: 48, ay: 88 },
    jhingur_hurt:     { file: 'assets/sprites/jhingur_hurt.png',     cw: 96,  ch: 96,  frames: 2,  cols: 2, fps: 8,  loop: false, ax: 48, ay: 88 },
    jhingur_school:   { file: 'assets/sprites/jhingur_school.png',   cw: 96,  ch: 96,  frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 48, ay: 88 },
    enemy_cop:        { file: 'assets/sprites/enemy_cop.png',        cw: 104, ch: 112, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 52, ay: 104 },
    enemy_clerk:      { file: 'assets/sprites/enemy_clerk.png',      cw: 104, ch: 112, frames: 6,  cols: 6, fps: 8,  loop: true,  ax: 52, ay: 104 },
    enemy_vetal:      { file: 'assets/sprites/enemy_vetal.png',      cw: 96,  ch: 96,  frames: 6,  cols: 6, fps: 10, loop: true,  ax: 48, ay: 88 },
    enemy_auntie:     { file: 'assets/sprites/enemy_auntie.png',     cw: 104, ch: 112, frames: 5,  cols: 5, fps: 8,  loop: true,  ax: 52, ay: 104 },
    enemy_crow:       { file: 'assets/sprites/enemy_crow.png',       cw: 96,  ch: 80,  frames: 4,  cols: 4, fps: 10, loop: true,  ax: 48, ay: 56 },
    boss_yaksha:      { file: 'assets/sprites/boss_yaksha.png',      cw: 176, ch: 176, frames: 8,  cols: 4, fps: 8,  loop: true,  ax: 88, ay: 164 },
    boss_chappali:    { file: 'assets/sprites/boss_chappali.png',    cw: 176, ch: 176, frames: 8,  cols: 4, fps: 8,  loop: true,  ax: 88, ay: 164 },
    boss_kaga:        { file: 'assets/sprites/boss_kaga.png',        cw: 192, ch: 192, frames: 10, cols: 5, fps: 8,  loop: true,  ax: 96, ay: 178 },
    portraits:        { file: 'assets/sprites/portraits.png',        cw: 128, ch: 128, frames: 16, cols: 8, fps: 8,  loop: true,  ax: 0,  ay: 0 }
  };

  var Anim = {
    manifest: SHEET_MANIFEST,
    cache: {},
    status: {}, // key -> 'loading' | 'ready' | 'missing'
    texCache: {},
    paperTex: null,

    // Optional real paper/ink texture hook (loaded cleanly if user drops assets/textures/paper.png or .jpg)
    init: function () {
      this.tryLoadTexture('paper', 'assets/textures/paper.jpg');
      this.tryLoadTexture('ink', 'assets/textures/ink.png');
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

    // Optional enabled flag prevents 404 console noise when PNGs are not yet placed in assets/sprites/.
    // Drop a PNG matching SHEET_MANIFEST into assets/sprites/ and set spec.enabled = true (or call KP.anim.enable('jhingur_idle')).
    enable: function (key) {
      if (SHEET_MANIFEST[key]) {
        SHEET_MANIFEST[key].enabled = true;
        delete this.status[key];
      }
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

    // Draw a sprite sheet frame centered on anchor (worldX, worldY). Returns true if drawn, false to fall back.
    draw: function (ctx, key, frameIdx, worldX, worldY, scale, facing) {
      if (!this.ensureSheet(key)) return false;
      var img = this.cache[key];
      var s = SHEET_MANIFEST[key];
      if (!img || !s) return false;
      var idx = s.loop
        ? (Math.floor(frameIdx) % s.frames + s.frames) % s.frames
        : Math.max(0, Math.min(s.frames - 1, Math.floor(frameIdx)));
      var col = idx % s.cols;
      var row = Math.floor(idx / s.cols);
      var sc = scale || 0.5;

      ctx.save();
      ctx.translate(Math.round(worldX), Math.round(worldY));
      ctx.scale((facing < 0 ? -1 : 1) * sc, sc);
      ctx.drawImage(img, col * s.cw, row * s.ch, s.cw, s.ch, -s.ax, -s.ay, s.cw, s.ch);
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
        ctx.globalAlpha = alpha || 0.08;
        ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(this.paperTex, 0, 0, w, h);
        ctx.restore();
        return;
      }
      // Subtle handbill fiber flecks fallback (cached once offscreen for zero per-frame cost!)
      if (!this._grainCanvas) {
        var gc = document.createElement('canvas');
        gc.width = 160;
        gc.height = 90;
        var gctx = gc.getContext('2d');
        var rng = KP.makeRng(9042);
        for (var i = 0; i < 180; i++) {
          gctx.fillStyle = i % 3 === 0 ? 'rgba(239,226,198,0.14)' : 'rgba(23,17,16,0.18)';
          gctx.fillRect(Math.floor(rng() * 160), Math.floor(rng() * 90), 1 + (i % 2), 1);
        }
        this._grainCanvas = gc;
      }
      ctx.save();
      ctx.globalAlpha = alpha || 0.14;
      ctx.drawImage(this._grainCanvas, 0, 0, w, h);
      ctx.restore();
    }
  };

  KP.anim = Anim;
})(window.KP);
