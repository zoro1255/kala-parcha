/* KALA PARCHA - Clutter-free mobile touch controls (Pointer Events multi-touch, floating stick, max 3 right buttons + 1 context pill) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var Touch = {
    root: null,
    stickZone: null,
    stickBase: null,
    stickKnob: null,
    btnCluster: null,
    btnJump: null,
    btnJab: null,
    btnParry: null,
    btnDash: null,
    btnCtx: null,
    tutPill: null,
    game: null,
    visible: false,
    stickId: null,
    stickOriginX: 0,
    stickOriginY: 0,
    stickLastTap: 0,
    stickLastDir: 0,
    dashCooldownHint: 0,
    btnPointers: {},
    tutStep: 0, // 0=move, 1=action, 2=extra, 3=done
    tutStartX: 0,
    tutTimer: 0,
    ctxKind: '',

    defaultCfg: function () {
      return { size: 1.0, opacity: 0.55, swap: false, forceShow: false };
    },

    cfg: function () {
      if (!this.game || !this.game.save) return this.defaultCfg();
      if (!this.game.save.touch) this.game.save.touch = this.defaultCfg();
      return this.game.save.touch;
    },

    init: function (game) {
      var self = this;
      this.game = game;
      this.root = document.getElementById('touch-controls');
      if (!this.root) return;

      this.stickZone = document.getElementById('touch-stick-zone');
      this.stickBase = document.getElementById('touch-stick-base');
      this.stickKnob = document.getElementById('touch-stick-knob');
      this.btnCluster = document.getElementById('touch-btn-cluster');
      this.btnJump = document.getElementById('touch-jump');
      this.btnJab = document.getElementById('touch-jab');
      this.btnParry = document.getElementById('touch-parry');
      this.btnDash = document.getElementById('touch-dash');
      this.btnCtx = document.getElementById('touch-ctx');
      this.tutPill = document.getElementById('touch-tutorial');

      // Show touch controls automatically on touch pointers, hide on keyboard/gamepad
      window.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') {
          KP.input.mode = 'touch';
          KP.input.debug.mode = 'touch';
          if (KP.audio) KP.audio.unlock();
          if (self.tutStep === 0 && self.game && self.game.player && self.tutStartX === 0) {
            self.tutStartX = self.game.player.x;
          }
        }
      }, { passive: true });

      // Prevent gesture pinch-zoom / scroll on touch layer
      this.root.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
      this.root.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

      this._bindStick();
      this._bindBtn(this.btnJump, 'jump');
      this._bindBtn(this.btnJab, 'attack');
      this._bindBtn(this.btnParry, 'parry');
      this._bindBtn(this.btnDash, 'dash');
      this._bindCtx();

      // Gesture: tap top-left HP / Haldi flask area on canvas to drink Haldi (H) — TOUCH ONLY so PC mouse never switches to touch mode!
      if (game.canvas) {
        game.canvas.addEventListener('pointerdown', function (e) {
          if (e.pointerType !== 'touch') return;
          if (game.mode !== 'play') return;
          var pos = KP.domUI ? KP.domUI.toLogical(e.clientX, e.clientY) : null;
          if (!pos) return;
          if (pos.x >= 8 && pos.x <= 206 && pos.y >= 8 && pos.y <= 54) {
            KP.input.triggerTouchPulse('heal');
          } else if (game.promptText && pos.y >= game.player.y - 48 && pos.y <= game.player.y + 42 && Math.abs(pos.x - (game.player.x - game.camX)) < 90) {
            KP.input.triggerTouchPulse('interact');
          }
        });
      }

      this.tutStep = (game.save && game.save.flags && game.save.flags.touchTutDone) ? 3 : 0;
      this.applySettings();
    },

    _bindStick: function () {
      var self = this;
      if (!this.stickZone) return;

      this.stickZone.addEventListener('pointerdown', function (e) {
        if (self.game.mode !== 'play') return;
        e.preventDefault();
        if (KP.audio) KP.audio.unlock();
        KP.input.mode = 'touch';
        if (self.stickId !== null) return;
        self.stickId = e.pointerId;
        try { self.stickZone.setPointerCapture(e.pointerId); } catch (err) {}
        self.stickOriginX = e.clientX;
        self.stickOriginY = e.clientY;

        // Show floating stick right under the thumb!
        var zr = self.stickZone.getBoundingClientRect();
        self.stickBase.style.left = (e.clientX - zr.left) + 'px';
        self.stickBase.style.top = (e.clientY - zr.top) + 'px';
        self.stickBase.classList.add('active');
        self.stickKnob.style.transform = 'translate(-50%, -50%)';
        self._updateStick(e.clientX, e.clientY, true);
      });

      this.stickZone.addEventListener('pointermove', function (e) {
        if (e.pointerId !== self.stickId) return;
        e.preventDefault();
        self._updateStick(e.clientX, e.clientY, false);
      });

      var endStick = function (e) {
        if (e.pointerId !== self.stickId) return;
        self.stickId = null;
        self.stickBase.classList.remove('active');
        self.stickKnob.style.transform = 'translate(-50%, -50%)';
        KP.input.setTouchAxis(0, 0);
      };
      this.stickZone.addEventListener('pointerup', endStick);
      this.stickZone.addEventListener('pointercancel', endStick);
    },

    _updateStick: function (cx, cy, isStart) {
      var dx = cx - this.stickOriginX;
      var dy = cy - this.stickOriginY;
      var maxR = 46 * this.cfg().size;
      var dist = Math.hypot(dx, dy);
      var clamped = Math.min(dist, maxR);
      var ang = dist > 0.001 ? Math.atan2(dy, dx) : 0;
      var nx = dist > 6 ? (Math.cos(ang) * clamped) / maxR : 0;
      var ny = dist > 6 ? (Math.sin(ang) * clamped) / maxR : 0;
      this.stickKnob.style.transform = 'translate(calc(-50% + ' + Math.round(nx * maxR * 0.65) + 'px), calc(-50% + ' + Math.round(ny * maxR * 0.65) + 'px))';
      KP.input.setTouchAxis(nx, ny);

      // Quick double-tap left/right gesture triggers DASH (L)!
      if (!isStart && Math.abs(nx) > 0.85 && this.dashCooldownHint <= 0) {
        var dir = KP.sign(nx);
        var now = performance.now();
        if (this.stickLastDir === dir && (now - this.stickLastTap) < 280 && dist > maxR * 0.82) {
          KP.input.triggerTouchPulse('dash');
          this.dashCooldownHint = 0.4;
          this.stickLastTap = 0;
        }
      }
      if (isStart) {
        var nowS = performance.now();
        var zr = this.stickZone.getBoundingClientRect();
        var relDir = cx < zr.left + zr.width * 0.5 ? -1 : 1;
        if (this.stickLastDir === relDir && (nowS - this.stickLastTap) < 280) {
          KP.input.triggerTouchPulse('dash');
          this.dashCooldownHint = 0.4;
        }
        this.stickLastDir = relDir;
        this.stickLastTap = nowS;
      }
    },

    _bindBtn: function (el, action) {
      var self = this;
      if (!el) return;
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (KP.audio) KP.audio.unlock();
        KP.input.mode = 'touch';
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        self.btnPointers[e.pointerId] = action;
        el.classList.add('pressed');
        KP.input.setTouchButton(action, true);
      });
      var up = function (e) {
        var act = self.btnPointers[e.pointerId];
        if (!act) return;
        delete self.btnPointers[e.pointerId];
        el.classList.remove('pressed');
        KP.input.setTouchButton(act, false);
      };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    },

    _bindCtx: function () {
      var self = this;
      if (!this.btnCtx) return;
      this.btnCtx.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (KP.audio) KP.audio.unlock();
        KP.input.mode = 'touch';
        self.btnCtx.classList.add('pressed');
        if (self.ctxKind === 'use') KP.input.triggerTouchPulse('interact');
        else if (self.ctxKind === 'detonate') KP.input.triggerTouchPulse('detonate');
      });
      var up = function () {
        self.btnCtx.classList.remove('pressed');
      };
      this.btnCtx.addEventListener('pointerup', up);
      this.btnCtx.addEventListener('pointercancel', up);
    },

    clearAll: function () {
      this.stickId = null;
      this.btnPointers = {};
      if (this.stickBase) this.stickBase.classList.remove('active');
      [this.btnJump, this.btnJab, this.btnParry, this.btnDash, this.btnCtx].forEach(function (b) {
        if (b) b.classList.remove('pressed');
      });
      KP.input.clearTouch();
    },

    applySettings: function () {
      if (!this.root) return;
      var c = this.cfg();
      this.root.style.setProperty('--tc-scale', String(c.size || 1.0));
      this.root.style.setProperty('--tc-opacity', String(c.opacity || 0.55));
      this.root.classList.toggle('swapped', !!c.swap);
    },

    update: function (dt) {
      if (!this.root) return;
      if (this.dashCooldownHint > 0) this.dashCooldownHint = Math.max(0, this.dashCooldownHint - dt);

      var g = this.game;
      var shouldShow = g.mode === 'play' && (KP.input.mode === 'touch' || this.cfg().forceShow);
      if (shouldShow !== this.visible) {
        this.visible = shouldShow;
        this.root.classList.toggle('hidden', !shouldShow);
        if (!shouldShow) this.clearAll();
      }
      if (!shouldShow) {
        if (this.tutPill) this.tutPill.classList.add('hidden');
        return;
      }

      // Keep DASH ALWAYS visible & dedicated. Context pill shows USE or STAMP ONLY when in range!
      var canDet = !!(KP.combat && KP.combat.canDetonate && KP.combat.canDetonate(g));
      if (this.btnCtx) {
        if (g.promptText && g.promptText.indexOf('Bell cooling') < 0) {
          this.ctxKind = 'use';
          this.btnCtx.textContent = 'USE';
          this.btnCtx.className = 't-btn t-ctx ctx-use';
        } else if (canDet) {
          this.ctxKind = 'detonate';
          this.btnCtx.textContent = 'STAMP';
          this.btnCtx.className = 't-btn t-ctx ctx-stamp';
        } else {
          this.ctxKind = '';
          this.btnCtx.className = 't-btn t-ctx hidden';
        }
      }

      // Short teach-by-doing first-time tutorial
      if (this.tutStep < 3 && this.tutPill) {
        this.tutPill.classList.remove('hidden');
        if (this.tutStep === 0) {
          this.tutPill.textContent = 'Slide left thumb to move';
          if (Math.abs(g.player.x - (this.tutStartX || g.player.x)) > 28) {
            this.tutStep = 1;
          }
        } else if (this.tutStep === 1) {
          this.tutPill.textContent = 'Tap JAB to strike • JUMP to leap';
          if (KP.input.pressed('attack') || KP.input.pressed('jump')) {
            this.tutStep = 2;
            this.tutTimer = 4.5;
          }
        } else if (this.tutStep === 2) {
          this.tutPill.textContent = 'Tap KAVACH to parry • Tap HP bar to heal';
          this.tutTimer -= dt;
          if (KP.input.pressed('parry') || KP.input.pressed('heal') || this.tutTimer <= 0) {
            this.tutStep = 3;
            g.save.flags.touchTutDone = true;
            KP.persistSave(g.save);
            this.tutPill.classList.add('hidden');
          }
        }
      } else if (this.tutPill) {
        this.tutPill.classList.add('hidden');
      }
    },

    appendPauseControls: function (card, game) {
      var self = this;
      var c = this.cfg();

      var sz = document.createElement('div');
      sz.className = 'kp-slider-row';
      sz.innerHTML = '<label for="sl-tsize"><span>Touch Button Size</span><span id="lbl-tsize">' + Math.round(c.size * 100) + '%</span></label><input id="sl-tsize" type="range" min="0.8" max="1.4" step="0.1" value="' + c.size + '">';
      sz.querySelector('input').addEventListener('input', function (e) {
        c.size = parseFloat(e.target.value);
        var lbl = document.getElementById('lbl-tsize');
        if (lbl) lbl.textContent = Math.round(c.size * 100) + '%';
        self.applySettings();
        KP.persistSave(game.save);
      });
      card.appendChild(sz);

      var op = document.createElement('div');
      op.className = 'kp-slider-row';
      op.innerHTML = '<label for="sl-top"><span>Touch Opacity</span><span id="lbl-top">' + Math.round(c.opacity * 100) + '%</span></label><input id="sl-top" type="range" min="0.25" max="0.9" step="0.05" value="' + c.opacity + '">';
      op.querySelector('input').addEventListener('input', function (e) {
        c.opacity = parseFloat(e.target.value);
        var lbl = document.getElementById('lbl-top');
        if (lbl) lbl.textContent = Math.round(c.opacity * 100) + '%';
        self.applySettings();
        KP.persistSave(game.save);
      });
      card.appendChild(op);

      var sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'kp-btn center';
      sw.textContent = 'Touch Handedness: ' + (c.swap ? 'Buttons Left / Stick Right' : 'Stick Left / Buttons Right');
      sw.addEventListener('click', function () {
        c.swap = !c.swap;
        self.applySettings();
        KP.persistSave(game.save);
        KP.domUI.lastKey = '';
      });
      card.appendChild(sw);

      var fs = document.createElement('button');
      fs.type = 'button';
      fs.className = 'kp-btn center';
      fs.textContent = 'Always Show Touch Controls: ' + (c.forceShow ? 'ON' : 'AUTO');
      fs.addEventListener('click', function () {
        c.forceShow = !c.forceShow;
        if (c.forceShow) KP.input.mode = 'touch';
        KP.persistSave(game.save);
        KP.domUI.lastKey = '';
      });
      card.appendChild(fs);
    }
  };

  KP.touch = Touch;
})(window.KP);
