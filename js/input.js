/* KALA PARCHA - Unified Keyboard + Gamepad input with 120ms buffering & live debug state */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var BUFFER_SEC = 0.12;
  var DEADZONE = 0.2;

  var KEY_MAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    Space: 'jump',
    KeyJ: 'attack',
    KeyK: 'parry',
    KeyL: 'dash',
    ShiftLeft: 'dash', ShiftRight: 'dash',
    KeyU: 'detonate',
    KeyH: 'heal',
    KeyE: 'interact',
    Tab: 'map',
    Enter: 'confirm',
    Escape: 'pause',
    KeyM: 'mute'
  };

  // Standard Gamepad mapping indices
  // 0:A/Cross, 1:B/Circle, 2:X/Square, 3:Y/Triangle, 4:LB/L1, 5:RB/R1, 7:RT/R2, 9:Start, 12-15:D-pad
  var PAD_MAP = {
    jump: 0,
    parry: 1,
    attack: 2,
    heal: 3,
    interact: 4,
    dash: 5,
    detonate: 7,
    confirm: 0,
    pause: 9,
    up: 12,
    down: 13,
    left: 14,
    right: 15
  };

  var ACTIONS = [
    'left', 'right', 'up', 'down',
    'jump', 'attack', 'parry', 'dash', 'detonate', 'heal',
    'interact', 'map', 'confirm', 'pause', 'mute'
  ];

  var Input = {
    mode: 'keyboard', // 'keyboard' | 'gamepad' | 'touch'
    keysDown: {},
    pendingPress: {},
    mouseHeld: {},
    mousePending: {},
    mouseAimX: null,
    mouseCanvasX: null,
    mouseCanvasY: null,
    touchAxis: { x: 0, y: 0 },
    touchHeld: {},
    touchPending: {},
    held: {},
    prevHeld: {},
    justPressed: {},
    buffers: {},
    moveX: 0,
    moveY: 0,
    padConnected: false,
    padIndex: -1,
    padId: '',
    toast: null, // { text, timer }
    debug: {
      connected: false,
      id: 'None detected',
      index: -1,
      axes: [0, 0, 0, 0],
      buttons: [],
      mode: 'keyboard',
      lastAction: 'none'
    },
    _onFirstGesture: null,

    init: function (onFirstGesture) {
      var self = this;
      this._onFirstGesture = onFirstGesture || null;
      for (var i = 0; i < ACTIONS.length; i++) {
        this.held[ACTIONS[i]] = false;
        this.prevHeld[ACTIONS[i]] = false;
        this.justPressed[ACTIONS[i]] = false;
        this.buffers[ACTIONS[i]] = 0;
      }

      window.addEventListener('keydown', function (e) {
        if (self._onFirstGesture) self._onFirstGesture();
        var act = KEY_MAP[e.code];
        if (act) {
          if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].indexOf(e.code) >= 0) {
            e.preventDefault();
          }
          self.keysDown[e.code] = true;
          if (!e.repeat) {
            self.pendingPress[act] = true;
          }
          self.mode = 'keyboard';
          self.debug.mode = 'keyboard';
        }
      }, { passive: false });

      window.addEventListener('keyup', function (e) {
        self.keysDown[e.code] = false;
      });

      window.addEventListener('blur', function () {
        self.clearAll();
      });

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) self.clearAll();
      });

      window.addEventListener('pointerdown', function () {
        if (self._onFirstGesture) self._onFirstGesture();
      });
      window.addEventListener('touchend', function () {
        if (self._onFirstGesture) self._onFirstGesture();
      }, { passive: true });

      // PC & Laptop Mouse Controls (LMB Jab toward cursor, RMB Parry, MMB/Wheel Stamp when sealed!)
      window.addEventListener('mousemove', function (e) {
        var g = KP.game;
        if (!g || !g.canvas) return;
        var rect = g.canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        self.mouseCanvasX = ((e.clientX - rect.left) / rect.width) * KP.W;
        self.mouseCanvasY = ((e.clientY - rect.top) / rect.height) * KP.H;
        self.mouseAimX = self.mouseCanvasX + (g.camX || 0);
      }, { passive: true });

      window.addEventListener('contextmenu', function (e) {
        var g = KP.game;
        if (g && e.target === g.canvas && g.mode === 'play') e.preventDefault();
      });

      window.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') return;
        var g = KP.game;
        if (!g || e.target !== g.canvas || g.mode !== 'play') return;
        if (self._onFirstGesture) self._onFirstGesture();
        var rect = g.canvas.getBoundingClientRect();
        var lx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * KP.W;
        var ly = ((e.clientY - rect.top) / Math.max(1, rect.height)) * KP.H;
        self.mouseCanvasX = lx;
        self.mouseCanvasY = ly;
        self.mouseAimX = lx + (g.camX || 0);
        // Let top-left HP/Haldi click heal (do not also jab!)
        if (e.button === 0 && lx >= 8 && lx <= 206 && ly >= 8 && ly <= 54) {
          self.mousePending.heal = true;
          return;
        }
        // Let direct click near interact prompt box trigger interact!
        if (e.button === 0 && g.promptText && g.player &&
            Math.abs(lx - (g.player.x + g.player.w / 2 - (g.camX || 0))) < 58 &&
            ly >= g.player.y - 54 && ly <= g.player.y + 4) {
          self.mousePending.interact = true;
          return;
        }
        if (e.button === 0) {
          if (g.player && g.player.state !== 'attack') {
            g.player.facing = (self.mouseAimX >= g.player.x + g.player.w / 2) ? 1 : -1;
          }
          self.mouseHeld.attack = true;
          self.mousePending.attack = true;
          self.mode = 'keyboard';
        } else if (e.button === 2) {
          self.mouseHeld.parry = true;
          self.mousePending.parry = true;
          self.mode = 'keyboard';
        } else if (e.button === 1) {
          e.preventDefault();
          self.mousePending.detonate = true;
          self.mode = 'keyboard';
        }
      });

      window.addEventListener('pointerup', function (e) {
        if (e.button === 0) self.mouseHeld.attack = false;
        if (e.button === 2) self.mouseHeld.parry = false;
      });

      window.addEventListener('wheel', function (e) {
        var g = KP.game;
        if (!g || e.target !== g.canvas || g.mode !== 'play') return;
        // Safety: wheel triggers Stamp ONLY when a sealed target is in range (no accidental trackpad +1y whiff!)
        if (KP.combat && KP.combat.canDetonate && KP.combat.canDetonate(g)) {
          e.preventDefault();
          self.mousePending.detonate = true;
        }
      }, { passive: false });

      window.addEventListener('gamepadconnected', function (e) {
        self.padConnected = true;
        self.padIndex = e.gamepad.index;
        self.padId = e.gamepad.id || 'Standard Gamepad';
        self.mode = 'gamepad';
        self.showToast('Controller connected');
        if (KP.audio) KP.audio.playConnect();
      });

      window.addEventListener('gamepaddisconnected', function (e) {
        if (e.gamepad.index === self.padIndex) {
          self.padConnected = false;
          self.padIndex = -1;
          self.padId = '';
          self.mode = 'keyboard';
          self.showToast('Controller disconnected');
        }
      });
    },

    showToast: function (text) {
      this.toast = { text: text, timer: 2.6 };
    },

    clearTouch: function () {
      this.touchAxis = { x: 0, y: 0 };
      this.touchHeld = {};
      this.touchPending = {};
    },

    setTouchAxis: function (x, y) {
      this.touchAxis.x = x;
      this.touchAxis.y = y;
    },

    setTouchButton: function (action, isDown) {
      this.touchHeld[action] = !!isDown;
      if (isDown) {
        this.touchPending[action] = true;
        this.mode = 'touch';
        this.debug.mode = 'touch';
      }
    },

    triggerTouchPulse: function (action) {
      this.touchPending[action] = true;
      this.mode = 'touch';
      this.debug.mode = 'touch';
    },

    clearAll: function () {
      this.keysDown = {};
      this.pendingPress = {};
      this.mouseHeld = {};
      this.mousePending = {};
      this.clearTouch();
      this.moveX = 0;
      this.moveY = 0;
      for (var i = 0; i < ACTIONS.length; i++) {
        this.held[ACTIONS[i]] = false;
        this.prevHeld[ACTIONS[i]] = false;
        this.justPressed[ACTIONS[i]] = false;
        this.buffers[ACTIONS[i]] = 0;
      }
    },

    clearBuffers: function () {
      for (var i = 0; i < ACTIONS.length; i++) {
        this.buffers[ACTIONS[i]] = 0;
        this.pendingPress[ACTIONS[i]] = false;
      }
      this.mousePending = {};
      this.touchPending = {};
    },

    // Call once per fixed simulation step. Pass freezeBuffers=true during hitstop.
    update: function (dt, freezeBuffers) {
      if (this.toast) {
        this.toast.timer -= dt;
        if (this.toast.timer <= 0) this.toast = null;
      }

      var cur = {};
      for (var i = 0; i < ACTIONS.length; i++) {
        cur[ACTIONS[i]] = false;
      }

      // Keyboard state
      var kCodes = Object.keys(this.keysDown);
      for (var j = 0; j < kCodes.length; j++) {
        if (!this.keysDown[kCodes[j]]) continue;
        var act = KEY_MAP[kCodes[j]];
        if (act) cur[act] = true;
      }
      // Guarantee instantaneous 0ms key taps are captured on the next fixed tick
      var pKeys = Object.keys(this.pendingPress);
      var latched = {};
      for (var pk = 0; pk < pKeys.length; pk++) {
        var pa = pKeys[pk];
        if (this.pendingPress[pa]) {
          latched[pa] = true;
          this.pendingPress[pa] = false;
        }
      }

      // Merge mouse buttons & pending clicks
      var mHeldKeys = Object.keys(this.mouseHeld);
      for (var mh = 0; mh < mHeldKeys.length; mh++) {
        if (this.mouseHeld[mHeldKeys[mh]]) cur[mHeldKeys[mh]] = true;
      }
      var mPendKeys = Object.keys(this.mousePending);
      for (var mp = 0; mp < mPendKeys.length; mp++) {
        var ma = mPendKeys[mp];
        if (this.mousePending[ma]) {
          latched[ma] = true;
          this.mousePending[ma] = false;
        }
      }

      // Merge touch buttons & pending pulses
      var tHeldKeys = Object.keys(this.touchHeld);
      for (var th = 0; th < tHeldKeys.length; th++) {
        if (this.touchHeld[tHeldKeys[th]]) cur[tHeldKeys[th]] = true;
      }
      var tPendKeys = Object.keys(this.touchPending);
      for (var tp = 0; tp < tPendKeys.length; tp++) {
        var ta = tPendKeys[tp];
        if (this.touchPending[ta]) {
          latched[ta] = true;
          this.touchPending[ta] = false;
        }
      }

      var kx = (cur.right ? 1 : 0) - (cur.left ? 1 : 0);
      var ky = (cur.down ? 1 : 0) - (cur.up ? 1 : 0);
      var tx = Math.abs(this.touchAxis.x) > DEADZONE ? this.touchAxis.x : 0;
      var ty = Math.abs(this.touchAxis.y) > DEADZONE ? this.touchAxis.y : 0;
      if (tx < -DEADZONE) cur.left = true;
      if (tx > DEADZONE) cur.right = true;
      if (ty < -DEADZONE) cur.up = true;
      if (ty > DEADZONE) cur.down = true;

      // Gamepad polling (browser exposes pad after a button press)
      var pad = null;
      if (navigator.getGamepads) {
        var pads = navigator.getGamepads();
        if (pads) {
          if (this.padIndex >= 0 && pads[this.padIndex] && pads[this.padIndex].connected) {
            pad = pads[this.padIndex];
          } else {
            for (var p = 0; p < pads.length; p++) {
              if (pads[p] && pads[p].connected) {
                pad = pads[p];
                if (!this.padConnected) {
                  this.padConnected = true;
                  this.padIndex = pad.index;
                  this.padId = pad.id || 'Standard Gamepad';
                  this.showToast('Controller connected');
                  if (KP.audio) KP.audio.playConnect();
                }
                break;
              }
            }
          }
        }
      }

      var gx = 0;
      var gy = 0;
      if (pad) {
        var ax0 = pad.axes && pad.axes.length > 0 ? pad.axes[0] : 0;
        var ax1 = pad.axes && pad.axes.length > 1 ? pad.axes[1] : 0;
        var ax2 = pad.axes && pad.axes.length > 2 ? pad.axes[2] : 0;
        var ax3 = pad.axes && pad.axes.length > 3 ? pad.axes[3] : 0;

        if (Math.abs(ax0) > DEADZONE) gx = ax0;
        if (Math.abs(ax1) > DEADZONE) gy = ax1;

        var padUsed = Math.abs(gx) > 0 || Math.abs(gy) > 0;
        var btns = [];
        for (var b = 0; b < pad.buttons.length; b++) {
          var bt = pad.buttons[b];
          var val = typeof bt === 'object' ? (bt.value || (bt.pressed ? 1 : 0)) : 0;
          var pressed = typeof bt === 'object' ? (bt.pressed || val > 0.35) : false;
          btns.push({ pressed: pressed, value: val });
          if (pressed) padUsed = true;
        }

        if (padUsed) {
          this.mode = 'gamepad';
          if (this._onFirstGesture) this._onFirstGesture();
        }

        var mapKeys = Object.keys(PAD_MAP);
        for (var m = 0; m < mapKeys.length; m++) {
          var a = mapKeys[m];
          var idx = PAD_MAP[a];
          if (btns[idx] && btns[idx].pressed) {
            cur[a] = true;
          }
        }
        if (gx < -DEADZONE) cur.left = true;
        if (gx > DEADZONE) cur.right = true;
        if (gy < -DEADZONE) cur.up = true;
        if (gy > DEADZONE) cur.down = true;

        this.debug = {
          connected: true,
          id: pad.id || 'Standard Gamepad',
          index: pad.index,
          axes: [ax0, ax1, ax2, ax3],
          buttons: btns,
          mode: this.mode,
          lastAction: this.debug.lastAction
        };
      } else {
        this.debug.connected = false;
        this.debug.id = 'None detected';
        this.debug.index = -1;
        this.debug.axes = [0, 0, 0, 0];
        this.debug.buttons = [];
        this.debug.mode = this.mode;
      }

      this.moveX = Math.abs(gx) > Math.max(Math.abs(kx), Math.abs(tx)) ? gx : (Math.abs(tx) > Math.abs(kx) ? tx : kx);
      this.moveY = Math.abs(gy) > Math.max(Math.abs(ky), Math.abs(ty)) ? gy : (Math.abs(ty) > Math.abs(ky) ? ty : ky);

      for (var k = 0; k < ACTIONS.length; k++) {
        var name = ACTIONS[k];
        this.prevHeld[name] = this.held[name];
        this.held[name] = cur[name];
        this.justPressed[name] = (cur[name] && !this.prevHeld[name]) || !!latched[name];
        if (this.justPressed[name]) {
          this.buffers[name] = BUFFER_SEC;
          this.debug.lastAction = name;
        } else if (!freezeBuffers && this.buffers[name] > 0) {
          this.buffers[name] = Math.max(0, this.buffers[name] - dt);
        }
      }
    },

    pressed: function (action) {
      return !!this.justPressed[action];
    },

    hasBuffer: function (action) {
      return this.buffers[action] > 0;
    },

    consumeBuffer: function (action) {
      if (this.buffers[action] > 0) {
        this.buffers[action] = 0;
        return true;
      }
      return false;
    },

    promptTag: function () {
      if (this.mode === 'touch') return 'TAP';
      if (this.mode === 'gamepad') return '[LB]';
      return '[E]';
    },

    bellTag: function () {
      if (this.mode === 'touch') return 'TAP';
      if (this.mode === 'gamepad') return '[LB/X]';
      return '[J/E]';
    },

    glyph: function (action) {
      var kb = {
        jump: 'SPACE', attack: 'J/LMB', parry: 'K/RMB', dash: 'L/SHIFT',
        detonate: 'U/MMB', heal: 'H', interact: 'E', map: 'TAB', pause: 'ESC', mute: 'M'
      };
      var gp = {
        jump: 'A', attack: 'X', parry: 'B', dash: 'RB',
        detonate: 'RT', heal: 'Y', interact: 'LB', map: 'SELECT', pause: 'START', mute: 'M'
      };
      return this.mode === 'gamepad' ? (gp[action] || action) : (kb[action] || action);
    }
  };

  KP.input = Input;
})(window.KP);
