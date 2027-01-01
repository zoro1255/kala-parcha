/* KALA PARCHA - Synthesized WebAudio engine (zero external files, pooled noise, compressor, mobile-safe) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var AudioEngine = {
    ctx: null,
    master: null,
    compressor: null,
    droneGain: null,
    droneFilter: null,
    noiseBuf: null,
    muted: false,
    paused: false,
    unlocked: false,
    area: 'bazaar',
    age: 0,
    droneOscs: [],
    tablaTimer: 0,
    tablaStep: 0,
    lastSfxTime: {},
    activeVoices: 0,
    MAX_VOICES: 10,

    init: function (muted) {
      this.muted = !!muted;
    },

    _buildNoiseBuffer: function () {
      if (!this.ctx || this.noiseBuf) return;
      var sr = this.ctx.sampleRate;
      var len = Math.max(1, sr);
      var buf = this.ctx.createBuffer(1, len, sr);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    },

    _ensureRunning: function () {
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        var self = this;
        try {
          var p = this.ctx.resume();
          if (p && p.then) {
            p.then(function () {
              if (self.ctx && self.ctx.state === 'running' && !self.paused) {
                self.unlocked = true;
                self._updateDroneLevel();
                if (self.droneOscs.length === 0) self.startDrone(self.area, self.age);
              }
            }).catch(function () {});
          }
        } catch (e) {}
        return false;
      }
      return this.ctx.state === 'running';
    },

    unlock: function () {
      var self = this;
      if (this.ctx) {
        this._ensureRunning();
        if (this.ctx.state === 'running') {
          this.unlocked = true;
          this._updateDroneLevel();
          if (this.droneOscs.length === 0) this.startDrone(this.area, this.age);
        }
        return;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -10;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 8;
        this.compressor.attack.value = 0.004;
        this.compressor.release.value = 0.12;
        this.compressor.connect(this.ctx.destination);

        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.45;
        this.master.connect(this.compressor);

        this.droneGain = this.ctx.createGain();
        this.droneGain.gain.value = (this.muted || this.paused) ? 0 : 0.075;
        this.droneGain.connect(this.master);

        this._buildNoiseBuffer();
        if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
          try {
            var rp = this.ctx.resume();
            if (rp && rp.then) {
              rp.then(function () {
                if (self.ctx && self.ctx.state === 'running' && !self.paused) {
                  self.unlocked = true;
                  self._updateDroneLevel();
                  if (self.droneOscs.length === 0) self.startDrone(self.area, self.age);
                }
              }).catch(function () {});
            }
          } catch (e) {}
        }
        this.unlocked = this.ctx.state === 'running';
        this.startDrone(this.area, this.age);
      } catch (e) {
        this.ctx = null;
        this.unlocked = false;
      }
    },

    _updateDroneLevel: function () {
      if (!this.droneGain || !this.ctx) return;
      var target = (this.muted || this.paused) ? 0 : 0.075;
      try {
        this.droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
      } catch (e) {}
    },

    setPaused: function (p) {
      this.paused = !!p;
      this._updateDroneLevel();
      if (this.paused && this.ctx && this.ctx.state === 'running') {
        try {
          var s = this.ctx.suspend();
          if (s && s.catch) s.catch(function () {});
        } catch (e) {}
      } else if (!this.paused && this.ctx) {
        this._ensureRunning();
      }
    },

    setMuted: function (m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.02);
      }
      this._updateDroneLevel();
    },

    toggleMute: function () {
      this.setMuted(!this.muted);
      return this.muted;
    },

    stopDrone: function () {
      for (var i = 0; i < this.droneOscs.length; i++) {
        try {
          this.droneOscs[i].stop();
          this.droneOscs[i].disconnect();
        } catch (e) {}
      }
      this.droneOscs = [];
      if (this.droneFilter) {
        try { this.droneFilter.disconnect(); } catch (e) {}
        this.droneFilter = null;
      }
    },

    startDrone: function (area, age) {
      this.area = area || 'bazaar';
      this.age = age || 0;
      if (!this.ctx || !this.droneGain) return;
      this.stopDrone();

      var roots = {
        bazaar: 110,
        sarkari: 98,
        stepwell: 82.4,
        roof: 73.4
      };
      var root = roots[this.area] || 110;
      var ageDetune = Math.min(this.age * 0.25, 22);
      var ratios = [1, 1.498, 2, 0.5];
      var types = ['sawtooth', 'triangle', 'triangle', 'sine'];
      var now = this.ctx.currentTime;

      var filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.area === 'stepwell' ? 320 : 440, now);
      filter.Q.value = 3.5;
      filter.connect(this.droneGain);
      this.droneFilter = filter;

      for (var i = 0; i < ratios.length; i++) {
        var osc = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        osc.type = types[i];
        osc.frequency.setValueAtTime(root * ratios[i], now);
        osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * (3 + ageDetune * 0.5), now);
        g.gain.value = i === 0 ? 0.22 : (i === 1 ? 0.14 : 0.08);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        this.droneOscs.push(osc);
      }
    },

    _canPlay: function (key, minGapMs) {
      if (!this.ctx || this.muted || this.paused) return false;
      if (!this._ensureRunning()) return false;
      if (this.activeVoices >= this.MAX_VOICES) return false;
      var now = performance.now();
      if (minGapMs && this.lastSfxTime[key] && (now - this.lastSfxTime[key]) < minGapMs) {
        return false;
      }
      this.lastSfxTime[key] = now;
      return true;
    },

    _trackVoice: function (node, extras) {
      var self = this;
      this.activeVoices++;
      var done = false;
      var release = function () {
        if (done) return;
        done = true;
        self.activeVoices = Math.max(0, self.activeVoices - 1);
        try { node.disconnect(); } catch (e) {}
        if (extras) {
          for (var i = 0; i < extras.length; i++) {
            try { extras[i].disconnect(); } catch (e) {}
          }
        }
      };
      node.onended = release;
      return release;
    },

    update: function (dt, area, age, inCombat) {
      if (!this.ctx || this.muted || this.paused || this.ctx.state !== 'running') return;
      this.unlocked = true;
      if (area !== this.area || Math.floor(age / 20) !== Math.floor(this.age / 20)) {
        this.startDrone(area, age);
      }
      var bpm = inCombat ? 124 : (area === 'roof' ? 108 : (area === 'stepwell' ? 76 : 92));
      if (age >= 100) bpm += 14;
      var stepDur = 60 / bpm / 2;
      this.tablaTimer += dt;
      if (this.tablaTimer >= stepDur) {
        this.tablaTimer -= stepDur;
        this._playTablaStep(this.tablaStep % 8, area, inCombat);
        this.tablaStep++;
      }
    },

    _playTablaStep: function (step, area, inCombat) {
      if (!this._canPlay('tabla', 60)) return;
      var patterns = {
        bazaar:   [1, 0, 2, 0, 3, 2, 0, 2],
        sarkari:  [1, 0, 0, 2, 1, 0, 3, 0],
        stepwell: [1, 0, 0, 0, 2, 0, 0, 3],
        roof:     [1, 2, 1, 0, 3, 2, 1, 3]
      };
      var p = (patterns[area] || patterns.bazaar)[step];
      if (!p) return;
      var t = this.ctx.currentTime;
      var vol = inCombat ? 0.12 : 0.055;
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      if (p === 1) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, t);
        osc.frequency.exponentialRampToValueAtTime(62, t + 0.13);
        g.gain.setValueAtTime(vol * 1.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      } else if (p === 2) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);
        g.gain.setValueAtTime(vol * 0.75, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(420, t);
        osc.frequency.exponentialRampToValueAtTime(160, t + 0.045);
        g.gain.setValueAtTime(vol * 0.35, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      }
      osc.connect(g);
      g.connect(this.master);
      var rel = this._trackVoice(osc, [g]);
      try {
        osc.start(t);
        osc.stop(t + 0.18);
      } catch (e) { rel(); }
    },

    _noise: function (dur, vol, cutoff, freqEnd) {
      if (!this.ctx || !this.master || this.muted || this.paused) return;
      if (!this.noiseBuf) this._buildNoiseBuffer();
      if (!this.noiseBuf || this.activeVoices >= this.MAX_VOICES) return;
      var src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      var f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      var t = this.ctx.currentTime;
      f.frequency.setValueAtTime(cutoff || 900, t);
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
      f.Q.value = 1.4;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      var rel = this._trackVoice(src, [f, g]);
      var offset = Math.random() * Math.max(0.01, this.noiseBuf.duration - dur);
      try {
        src.start(t, offset, dur);
      } catch (e) { rel(); }
    },

    _tone: function (freq, freqEnd, dur, type, vol, delay) {
      if (!this.ctx || !this.master || this.muted || this.paused) return;
      if (this.activeVoices >= this.MAX_VOICES) return;
      var t = this.ctx.currentTime + (delay || 0);
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, freq), t);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
      g.gain.setValueAtTime(vol || 0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      var rel = this._trackVoice(osc, [g]);
      try {
        osc.start(t);
        osc.stop(t + dur + 0.02);
      } catch (e) { rel(); }
    },

    playJump: function () {
      if (!this._canPlay('jump', 50)) return;
      this._tone(180, 390, 0.09, 'triangle', 0.12);
    },

    playDash: function () {
      if (!this._canPlay('dash', 60)) return;
      this._noise(0.11, 0.2, 1600, 320);
      this._tone(240, 90, 0.1, 'sine', 0.1);
    },

    playSwing: function (comboStep) {
      if (!this._canPlay('swing', 45)) return;
      var pitches = [720, 880, 560];
      this._noise(0.08, 0.18, pitches[comboStep % 3], 220);
    },

    playHit: function (heavy) {
      if (!this._canPlay('hit', 45)) return;
      this._tone(heavy ? 140 : 190, 42, heavy ? 0.16 : 0.09, 'sawtooth', heavy ? 0.25 : 0.16);
      this._noise(heavy ? 0.12 : 0.06, heavy ? 0.26 : 0.16, heavy ? 480 : 1100, 140);
    },

    playParry: function (perfect) {
      if (!this._canPlay('parry', 55)) return;
      var t = this.ctx.currentTime;
      var carrier = this.ctx.createOscillator();
      var mod = this.ctx.createOscillator();
      var modGain = this.ctx.createGain();
      var g = this.ctx.createGain();
      carrier.type = 'sine';
      mod.type = 'square';
      var base = perfect ? 1320 : 880;
      carrier.frequency.setValueAtTime(base, t);
      carrier.frequency.exponentialRampToValueAtTime(base * 0.96, t + 0.42);
      mod.frequency.setValueAtTime(base * 2.41, t);
      modGain.gain.setValueAtTime(perfect ? 900 : 420, t);
      modGain.gain.exponentialRampToValueAtTime(12, t + 0.34);
      g.gain.setValueAtTime(perfect ? 0.34 : 0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(g);
      g.connect(this.master);
      var rel = this._trackVoice(carrier, [mod, modGain, g]);
      try {
        carrier.start(t);
        mod.start(t);
        carrier.stop(t + 0.48);
        mod.stop(t + 0.48);
      } catch (e) { rel(); }
      if (perfect) {
        this._tone(2640, 2580, 0.34, 'sine', 0.14, 0.01);
      }
    },

    playStamp: function () {
      if (!this._canPlay('stamp', 40)) return;
      this._tone(220, 68, 0.08, 'square', 0.16);
      this._noise(0.05, 0.16, 1200, 300);
    },

    playDetonate: function (stacks) {
      if (!this._canPlay('det', 65)) return;
      var pow = Math.min(stacks || 1, 8);
      this._tone(110 + pow * 8, 28, 0.34, 'sine', 0.38);
      this._tone(180, 44, 0.24, 'sawtooth', 0.2);
      this._noise(0.26, 0.28, 680 + pow * 90, 95);
      this._tone(520, 110, 0.14, 'square', 0.1, 0.03);
    },

    playHeal: function () {
      if (!this._canPlay('heal', 80)) return;
      this._tone(330, 520, 0.18, 'sine', 0.18);
      this._tone(440, 660, 0.22, 'triangle', 0.15, 0.07);
    },

    playHurt: function () {
      if (!this._canPlay('hurt', 60)) return;
      this._tone(150, 48, 0.2, 'sawtooth', 0.26);
      this._noise(0.14, 0.2, 420, 120);
    },

    playDangerFlash: function () {
      if (!this._canPlay('danger', 120)) return;
      this._tone(680, 920, 0.09, 'square', 0.14);
      this._tone(920, 580, 0.1, 'sawtooth', 0.12, 0.06);
    },

    playBell: function (pitch) {
      if (!this._canPlay('bell', 90)) return;
      var f = pitch || 587;
      this._tone(f, f * 0.99, 0.65, 'sine', 0.22);
      this._tone(f * 2.02, f * 1.98, 0.42, 'triangle', 0.11);
    },

    playBlip: function (speakerTone) {
      if (!this._canPlay('blip', 38)) return;
      var f = speakerTone || 420;
      this._tone(f + (Math.random() - 0.5) * 40, f * 0.92, 0.032, 'square', 0.06);
    },

    playStationChime: function () {
      if (!this._canPlay('chime', 300)) return;
      this._tone(523.25, 523.25, 0.26, 'sine', 0.16, 0.0);
      this._tone(659.25, 659.25, 0.26, 'sine', 0.16, 0.19);
      this._tone(783.99, 783.99, 0.38, 'sine', 0.18, 0.38);
    },

    playDeathGong: function () {
      if (!this._canPlay('gong', 300)) return;
      this._tone(110, 82, 1.3, 'sawtooth', 0.24);
      this._tone(55, 38, 1.45, 'sine', 0.32);
      this._noise(0.75, 0.14, 360, 80);
    },

    playUpgrade: function () {
      if (!this._canPlay('upg', 100)) return;
      this._tone(392, 392, 0.1, 'triangle', 0.15, 0);
      this._tone(523, 523, 0.1, 'triangle', 0.15, 0.07);
      this._tone(659, 659, 0.22, 'sine', 0.18, 0.14);
    },

    playPuzzleTick: function (ok) {
      if (!this._canPlay('tick', 50)) return;
      this._tone(ok ? 540 : 190, ok ? 760 : 120, ok ? 0.1 : 0.18, ok ? 'triangle' : 'sawtooth', 0.15);
    },

    playMenuMove: function () {
      if (!this._canPlay('menu', 35)) return;
      this._tone(480, 400, 0.04, 'square', 0.055);
    },

    playConnect: function () {
      if (!this._canPlay('conn', 150)) return;
      this._tone(440, 660, 0.12, 'sine', 0.15);
      this._tone(660, 880, 0.16, 'sine', 0.15, 0.09);
    },

    // Phase 3 boss audio cues (blackout parry timing, wrong token/cheating buzzer, concrete demolition)
    playLinemanCue: function (unparryable) {
      if (!this._canPlay('lineman', 140)) return;
      if (unparryable) {
        this._tone(160, 82, 0.24, 'sawtooth', 0.24);
        this._noise(0.18, 0.22, 620, 180);
      } else {
        this._tone(1180, 1520, 0.08, 'sine', 0.2);
        this._noise(0.06, 0.14, 2400, 1200);
      }
    },

    playBuzzer: function () {
      if (!this._canPlay('buzz', 120)) return;
      this._tone(185, 130, 0.18, 'square', 0.16);
      this._tone(145, 110, 0.18, 'sawtooth', 0.12, 0.06);
    },

    playDemolish: function () {
      if (!this._canPlay('demo', 160)) return;
      this._tone(110, 34, 0.36, 'sawtooth', 0.28);
      this._noise(0.32, 0.3, 420, 85);
    }
  };

  KP.audio = AudioEngine;
})(window.KP);
