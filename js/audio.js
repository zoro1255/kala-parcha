/* KALA PARCHA - Synthesized WebAudio engine (zero external audio files) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var AudioEngine = {
    ctx: null,
    master: null,
    droneGain: null,
    muted: false,
    unlocked: false,
    area: 'bazaar',
    age: 0,
    droneOscs: [],
    tablaTimer: 0,
    tablaStep: 0,
    active: false,

    init: function (muted) {
      this.muted = !!muted;
    },

    unlock: function () {
      if (this.unlocked && this.ctx) {
        if (this.ctx.state === 'suspended') {
          try { this.ctx.resume(); } catch (e) {}
        }
        return;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.45;
        this.master.connect(this.ctx.destination);

        this.droneGain = this.ctx.createGain();
        this.droneGain.gain.value = 0.08;
        this.droneGain.connect(this.master);

        this.unlocked = true;
        this.active = true;
        this.startDrone(this.area, this.age);
      } catch (e) {
        this.ctx = null;
      }
    },

    setMuted: function (m) {
      this.muted = !!m;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.02);
      }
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
    },

    startDrone: function (area, age) {
      this.area = area || 'bazaar';
      this.age = age || 0;
      if (!this.ctx || !this.droneGain) return;
      this.stopDrone();

      // Area base pitch (tanpura-like Sa-Pa-Sa drone detuned slightly with world age)
      var roots = {
        bazaar: 110,   // A2
        sarkari: 98,   // G2
        stepwell: 82.4,// E2
        roof: 73.4     // D2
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
      this._droneFilter = filter;
    },

    update: function (dt, area, age, inCombat) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      if (area !== this.area || Math.floor(age / 20) !== Math.floor(this.age / 20)) {
        this.startDrone(area, age);
      }
      // Subtle tabla-like loop per area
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
      if (!this.ctx || !this.master) return;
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
      if (p === 1) { // Bayan bass "dha"
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, t);
        osc.frequency.exponentialRampToValueAtTime(62, t + 0.13);
        g.gain.setValueAtTime(vol * 1.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      } else if (p === 2) { // Dayan "tin"
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, t);
        osc.frequency.exponentialRampToValueAtTime(220, t + 0.06);
        g.gain.setValueAtTime(vol * 0.75, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      } else { // Accent "ta"
        osc.type = 'square';
        osc.frequency.setValueAtTime(420, t);
        osc.frequency.exponentialRampToValueAtTime(160, t + 0.045);
        g.gain.setValueAtTime(vol * 0.35, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      }
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.18);
    },

    _noise: function (dur, vol, cutoff, freqEnd) {
      if (!this.ctx || !this.master || this.muted) return;
      var sr = this.ctx.sampleRate;
      var len = Math.max(1, Math.floor(sr * dur));
      var buf = this.ctx.createBuffer(1, len, sr);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      var src = this.ctx.createBufferSource();
      src.buffer = buf;
      var f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      var t = this.ctx.currentTime;
      f.frequency.setValueAtTime(cutoff || 900, t);
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      f.Q.value = 1.4;
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      src.start(t);
    },

    _tone: function (freq, freqEnd, dur, type, vol, delay) {
      if (!this.ctx || !this.master || this.muted) return;
      var t = this.ctx.currentTime + (delay || 0);
      var osc = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
      g.gain.setValueAtTime(vol || 0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    },

    playJump: function () {
      this._tone(180, 390, 0.09, 'triangle', 0.12);
    },

    playDash: function () {
      this._noise(0.11, 0.2, 1600, 320);
      this._tone(240, 90, 0.1, 'sine', 0.1);
    },

    playSwing: function (comboStep) {
      var pitches = [720, 880, 560];
      this._noise(0.08, 0.18, pitches[comboStep % 3], 220);
    },

    playHit: function (heavy) {
      this._tone(heavy ? 140 : 190, 42, heavy ? 0.16 : 0.09, 'sawtooth', heavy ? 0.25 : 0.16);
      this._noise(heavy ? 0.12 : 0.06, heavy ? 0.26 : 0.16, heavy ? 480 : 1100, 140);
    },

    playParry: function (perfect) {
      if (!this.ctx || !this.master || this.muted) return;
      // FM metallic TING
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
      g.gain.setValueAtTime(perfect ? 0.38 : 0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(g);
      g.connect(this.master);
      carrier.start(t);
      mod.start(t);
      carrier.stop(t + 0.48);
      mod.stop(t + 0.48);
      if (perfect) {
        this._tone(2640, 2580, 0.36, 'sine', 0.16, 0.01);
        this._tone(1760, 1740, 0.28, 'triangle', 0.12, 0.02);
      }
    },

    playStamp: function () {
      this._tone(220, 68, 0.08, 'square', 0.16);
      this._noise(0.05, 0.18, 1200, 300);
    },

    playDetonate: function (stacks) {
      var pow = Math.min(stacks || 1, 8);
      // Bass thump + wet rubber-stamp squelch
      this._tone(110 + pow * 8, 28, 0.34, 'sine', 0.42);
      this._tone(180, 44, 0.24, 'sawtooth', 0.22);
      this._noise(0.28, 0.32, 680 + pow * 90, 95);
      this._tone(520, 110, 0.14, 'square', 0.12, 0.03);
    },

    playHeal: function () {
      this._tone(330, 520, 0.18, 'sine', 0.18);
      this._tone(440, 660, 0.22, 'triangle', 0.16, 0.07);
    },

    playHurt: function () {
      this._tone(150, 48, 0.2, 'sawtooth', 0.28);
      this._noise(0.14, 0.22, 420, 120);
    },

    playDangerFlash: function () {
      this._tone(680, 920, 0.09, 'square', 0.14);
      this._tone(920, 580, 0.1, 'sawtooth', 0.12, 0.06);
    },

    playBell: function (pitch) {
      var f = pitch || 587;
      this._tone(f, f * 0.99, 0.7, 'sine', 0.24);
      this._tone(f * 2.02, f * 1.98, 0.45, 'triangle', 0.12);
      this._tone(f * 3.1, f * 3.04, 0.28, 'sine', 0.06);
    },

    playBlip: function (speakerTone) {
      var f = speakerTone || 420;
      this._tone(f + (Math.random() - 0.5) * 40, f * 0.92, 0.032, 'square', 0.065);
    },

    playStationChime: function () {
      // Classic Indian station PA chime ("Yatri kripya dhyan dein...")
      this._tone(523.25, 523.25, 0.28, 'sine', 0.18, 0.0);
      this._tone(659.25, 659.25, 0.28, 'sine', 0.18, 0.2);
      this._tone(783.99, 783.99, 0.42, 'sine', 0.2, 0.4);
      this._tone(659.25, 659.25, 0.5, 'triangle', 0.14, 0.62);
    },

    playDeathGong: function () {
      this._tone(110, 82, 1.35, 'sawtooth', 0.25);
      this._tone(164, 118, 1.25, 'triangle', 0.22);
      this._tone(55, 38, 1.5, 'sine', 0.35);
      this._noise(0.85, 0.16, 360, 80);
    },

    playUpgrade: function () {
      this._tone(392, 392, 0.1, 'triangle', 0.16, 0);
      this._tone(523, 523, 0.1, 'triangle', 0.16, 0.07);
      this._tone(659, 659, 0.22, 'sine', 0.2, 0.14);
    },

    playPuzzleTick: function (ok) {
      this._tone(ok ? 540 : 190, ok ? 760 : 120, ok ? 0.1 : 0.18, ok ? 'triangle' : 'sawtooth', 0.16);
    },

    playMenuMove: function () {
      this._tone(480, 400, 0.04, 'square', 0.06);
    },

    playConnect: function () {
      this._tone(440, 660, 0.12, 'sine', 0.16);
      this._tone(660, 880, 0.16, 'sine', 0.16, 0.09);
    }
  };

  KP.audio = AudioEngine;
})(window.KP);
