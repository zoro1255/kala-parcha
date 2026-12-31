/* KALA PARCHA - Core constants, math, RNG, palettes, and versioned save state */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  KP.W = 640;
  KP.H = 360;
  KP.FIXED_DT = 1 / 60;
  KP.MAX_FRAME_DT = 0.05;
  KP.SAVE_KEY = 'kala_parcha_save_v1';
  KP.SAVE_VERSION = 1;

  KP.clamp = function (v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  };

  KP.lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  KP.sign = function (v) {
    return v < 0 ? -1 : (v > 0 ? 1 : 0);
  };

  KP.aabb = function (a, b) {
    return a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y;
  };

  KP.dist = function (x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Deterministic PRNG for pixel textures, props, particles
  KP.makeRng = function (seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  KP.hexToRgb = function (hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) {
      h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    }
    var n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };

  KP.rgbToHex = function (r, g, b) {
    var rr = KP.clamp(Math.round(r), 0, 255).toString(16);
    var gg = KP.clamp(Math.round(g), 0, 255).toString(16);
    var bb = KP.clamp(Math.round(b), 0, 255).toString(16);
    return '#' + (rr.length < 2 ? '0' + rr : rr) +
      (gg.length < 2 ? '0' + gg : gg) +
      (bb.length < 2 ? '0' + bb : bb);
  };

  KP.mixColor = function (c1, c2, t) {
    var a = KP.hexToRgb(c1);
    var b = KP.hexToRgb(c2);
    return KP.rgbToHex(
      KP.lerp(a.r, b.r, t),
      KP.lerp(a.g, b.g, t),
      KP.lerp(a.b, b.b, t)
    );
  };

  // Decade-reactive palettes per area. Pralaya (>=100y) shifts toward bruised ash/crimson.
  KP.AREA_PALETTES = {
    bazaar: {
      early: {
        skyTop: '#24172b', skyBot: '#6a332e', haze: '#a6573b',
        far: '#342029', mid: '#4e2929', tileTop: '#9c623d', tile: '#543326',
        tileDark: '#2c1914', accent: '#f2a93b', lamp: '#ffd46b', blood: '#b81d2c'
      },
      mid: {
        skyTop: '#1d1c22', skyBot: '#564331', haze: '#7e6c4e',
        far: '#2a2623', mid: '#3f352a', tileTop: '#7a6345', tile: '#423528',
        tileDark: '#201a14', accent: '#d9b25f', lamp: '#f0cc75', blood: '#9f1a24'
      },
      late: {
        skyTop: '#151218', skyBot: '#462626', haze: '#683a34',
        far: '#23191d', mid: '#312221', tileTop: '#5e453b', tile: '#2f2320',
        tileDark: '#16100f', accent: '#c95b45', lamp: '#e88b5a', blood: '#cf1c2f'
      }
    },
    sarkari: {
      early: {
        skyTop: '#182422', skyBot: '#394f42', haze: '#5d735e',
        far: '#202d28', mid: '#2c3d35', tileTop: '#7d8062', tile: '#424638',
        tileDark: '#1d221c', accent: '#d9c47c', lamp: '#e7f09a', blood: '#a81c2c'
      },
      mid: {
        skyTop: '#1e1c16', skyBot: '#4d4129', haze: '#756442',
        far: '#2a251c', mid: '#3d3424', tileTop: '#7d6e4c', tile: '#423928',
        tileDark: '#1e1a12', accent: '#d4a348', lamp: '#f2c86b', blood: '#b01c28'
      },
      late: {
        skyTop: '#1c1114', skyBot: '#472522', haze: '#6f3d32',
        far: '#281918', mid: '#3a2420', tileTop: '#6e4c3b', tile: '#36231d',
        tileDark: '#170f0c', accent: '#d45a3b', lamp: '#eb8f57', blood: '#d41b2c'
      }
    },
    stepwell: {
      early: {
        skyTop: '#0d1b29', skyBot: '#1d4452', haze: '#35747b',
        far: '#142a35', mid: '#1f3e46', tileTop: '#56807c', tile: '#2b4748',
        tileDark: '#122225', accent: '#7cd4c8', lamp: '#ffd984', blood: '#b82538'
      },
      mid: {
        skyTop: '#111d21', skyBot: '#294842', haze: '#4d7362',
        far: '#192b28', mid: '#263d35', tileTop: '#617a62', tile: '#324438',
        tileDark: '#14201b', accent: '#9cc476', lamp: '#f2cc70', blood: '#a6202e'
      },
      late: {
        skyTop: '#18141a', skyBot: '#3e2d31', haze: '#634848',
        far: '#241c20', mid: '#332829', tileTop: '#695750', tile: '#362d2a',
        tileDark: '#171211', accent: '#c97c5b', lamp: '#e8a86b', blood: '#d42230'
      }
    },
    roof: {
      early: {
        skyTop: '#161129', skyBot: '#5c2d42', haze: '#a6504b',
        far: '#28192f', mid: '#3d2236', tileTop: '#8f5d52', tile: '#4a2f2e',
        tileDark: '#211316', accent: '#f7c15c', lamp: '#ffe28f', blood: '#cc1f34'
      },
      mid: {
        skyTop: '#140f1c', skyBot: '#4c2128', haze: '#8a3936',
        far: '#23151e', mid: '#361c22', tileTop: '#7c483d', tile: '#3e2321',
        tileDark: '#1a0e0e', accent: '#e88b45', lamp: '#ffbf69', blood: '#d91e2e'
      },
      late: {
        skyTop: '#0d060a', skyBot: '#4d0f18', haze: '#9c2228',
        far: '#1c090e', mid: '#2e0f14', tileTop: '#6b2a2b', tile: '#361517',
        tileDark: '#140708', accent: '#ff5245', lamp: '#ff966b', blood: '#ff2436'
      }
    }
  };

  KP.getPalette = function (areaId, age) {
    var set = KP.AREA_PALETTES[areaId] || KP.AREA_PALETTES.bazaar;
    var a = KP.clamp(age || 0, 0, 120);
    if (a <= 40) {
      var t1 = a / 40;
      return KP.blendPalette(set.early, set.mid, t1);
    }
    var t2 = KP.clamp((a - 40) / 60, 0, 1);
    return KP.blendPalette(set.mid, set.late, t2);
  };

  KP.blendPalette = function (p1, p2, t) {
    var out = {};
    var keys = Object.keys(p1);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      out[k] = KP.mixColor(p1[k], p2[k], t);
    }
    return out;
  };

  KP.getAgeTier = function (age) {
    if (age >= 100) return 'pralaya';
    if (age >= 60) return 'late';
    if (age >= 30) return 'mid';
    return 'early';
  };

  KP.getEraLabel = function (age) {
    if (age >= 100) return 'PRALAYA';
    if (age >= 70) return 'RUIN ERA';
    if (age >= 40) return 'RUST ERA';
    if (age >= 20) return 'DUST ERA';
    return 'NEW FILE';
  };

  KP.formatCaseNumber = function (deaths, age) {
    var yr = 1996 + Math.floor(age);
    var num = String(1042 + deaths * 137 + age * 3).padStart(4, '0');
    return 'KP/' + yr + '/' + num;
  };

  KP.createDefaultSave = function () {
    return {
      version: KP.SAVE_VERSION,
      started: false,
      age: 0,
      deaths: 0,
      caseCount: 1,
      karma: 0,
      totalKarmaEarned: 0,
      area: 'bazaar',
      room: 'tapri',
      checkpointArea: 'bazaar',
      checkpointRoom: 'tapri',
      checkpointX: 112,
      checkpointY: 268,
      doubleJump: false,
      upgrades: {
        parryWindow: 0,   // max 2 (+35ms each)
        tikaCap: 0,       // max 2 (+2 max thappa seals)
        detonateDmg: 0,   // max 2 (+30% burst)
        dashCd: 0,        // max 1 (-25% dash cooldown)
        healCharges: 0,   // max 2 (+1 haldi charge)
        karmaGain: 0,     // max 1 (+25% karma)
        maxHp: 0,         // max 1 (+30 max HP)
        shadowSense: 0    // max 1 (wider perfect-parry window + echo bonus)
      },
      foundTotkas: [],    // ['nimbu_mirchi', 'nazar_battu', 'kalava']
      equippedTotkas: [], // max 3
      bossesDefeated: {}, // { yaksha: true, chappali: true, kaga: true }
      puzzles: {
        sarkariStamped: false,
        sarkariLeverUsed: false,
        baoliSolved: false,
        baoliOrder: [],
        rangoliSolved: false,
        rangoliRound: 0,
        diyaSolved: false,
        diyaAngles: [0, 1, 2, 1]
      },
      flags: {
        metChaiwala: false,
        metEngineer: false,
        metAuntie: false,
        introSeen: false,
        touchTutDone: false,
        yakshaBellRung: false,
        endingChoice: null,
        endingType: null,
        secretCoupon: false,
        lastHabits: { attacks: 0, parries: 0, dashes: 0 }
      },
      // Corpse shadow-echo left after death
      corpse: null, // { area, room, x, y, karma, ageAtDeath, habits }
      unlockedRooms: { 'bazaar:tapri': true },
      assists: {
        parryWindowMult: 1.0, // 1.0 .. 2.0
        damageTakenMult: 1.0  // 0.3 .. 1.0
      },
      muted: false,
      touch: { size: 1.0, opacity: 0.55, swap: false, forceShow: false },
      npcMemory: {
        chaiDeathsSeen: 0,
        engineerDebt: 0,
        auntieRoasts: 0
      },
      stats: {
        parries: 0,
        detonations: 0,
        enemiesSlain: 0,
        echoesParried: 0,
        tatkalSkips: 0
      }
    };
  };

  KP.loadSave = function () {
    try {
      var raw = window.localStorage.getItem(KP.SAVE_KEY);
      if (!raw) return KP.createDefaultSave();
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== KP.SAVE_VERSION) return KP.createDefaultSave();
      return KP.mergeDeep(KP.createDefaultSave(), parsed);
    } catch (e) {
      return KP.createDefaultSave();
    }
  };

  KP.mergeDeep = function (base, over) {
    if (!over || typeof over !== 'object') return base;
    var keys = Object.keys(over);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) &&
          over[k] && typeof over[k] === 'object' && !Array.isArray(over[k])) {
        base[k] = KP.mergeDeep(base[k], over[k]);
      } else {
        base[k] = over[k];
      }
    }
    return base;
  };

  KP.persistSave = function (save) {
    try {
      window.localStorage.setItem(KP.SAVE_KEY, JSON.stringify(save));
      return true;
    } catch (e) {
      return false;
    }
  };

  KP.resetSave = function () {
    try {
      window.localStorage.removeItem(KP.SAVE_KEY);
    } catch (e) {
      // ignore storage errors on restricted file:// contexts
    }
    return KP.createDefaultSave();
  };

  // Helper stat calculators driven by upgrades + totkas + assists
  KP.calcMaxHp = function (save) {
    return 100 + (save.upgrades.maxHp || 0) * 30;
  };

  KP.calcMaxHaldi = function (save) {
    return 3 + (save.upgrades.healCharges || 0);
  };

  KP.calcMaxThappa = function (save) {
    return 5 + (save.upgrades.tikaCap || 0) * 2;
  };

  KP.calcParryWindow = function (save) {
    // Base ~155 ms (upgradable + Sahayata assist slider)
    var base = 0.155 + (save.upgrades.parryWindow || 0) * 0.035 + (save.upgrades.shadowSense || 0) * 0.025;
    var mult = (save.assists && save.assists.parryWindowMult) ? save.assists.parryWindowMult : 1.0;
    return base * mult;
  };

  KP.calcDashCooldown = function (save) {
    return (save.upgrades.dashCd || 0) > 0 ? 0.38 : 0.52;
  };

  KP.calcKarmaMult = function (save) {
    var m = 1.0;
    if ((save.upgrades.karmaGain || 0) > 0) m += 0.25;
    if (save.equippedTotkas.indexOf('kalava') >= 0) m += 0.20;
    // Aged world increases risk & reward!
    if (save.age >= 100) m *= 1.6;
    else if (save.age >= 60) m *= 1.35;
    else if (save.age >= 30) m *= 1.15;
    return m;
  };
})(window.KP);
