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

  // Unified dark side-view pixel-art palettes (matches Martial Hero 2 & GothicVania stone tones!)
  KP.AREA_PALETTES = {
    cinema: {
      early: {
        skyTop: '#0d0c1a', skyBot: '#21152b', haze: '#3b1e33',
        far: '#141021', mid: '#21172b', tileTop: '#7a4f5e', tile: '#33212c',
        tileDark: '#140c12', accent: '#e0a848', lamp: '#f5cf78', blood: '#c8282b'
      },
      mid: {
        skyTop: '#0d0c16', skyBot: '#241a24', haze: '#42282d',
        far: '#16111a', mid: '#241a21', tileTop: '#6e5252', tile: '#302326',
        tileDark: '#140e12', accent: '#d99140', lamp: '#e6b868', blood: '#c8242e'
      },
      late: {
        skyTop: '#0c060c', skyBot: '#33121a', haze: '#5c1f24',
        far: '#170a0f', mid: '#261217', tileTop: '#632e33', tile: '#2b161b',
        tileDark: '#12080b', accent: '#e8483c', lamp: '#eb8860', blood: '#e82032'
      }
    },
    records: {
      early: {
        skyTop: '#111014', skyBot: '#211c1a', haze: '#382f26',
        far: '#1a1714', mid: '#26211c', tileTop: '#75684d', tile: '#383026',
        tileDark: '#171412', accent: '#c83430', lamp: '#e8d48c', blood: '#c8282b'
      },
      mid: {
        skyTop: '#120e12', skyBot: '#29201c', haze: '#453328',
        far: '#1c1614', mid: '#29201b', tileTop: '#6e5c45', tile: '#332822',
        tileDark: '#161110', accent: '#c96f3a', lamp: '#e6be70', blood: '#c8242e'
      },
      late: {
        skyTop: '#110a0d', skyBot: '#331719', haze: '#592324',
        far: '#1d1012', mid: '#291518', tileTop: '#613835', tile: '#2b191b',
        tileDark: '#130b0d', accent: '#e03e38', lamp: '#eb8860', blood: '#e82032'
      }
    },
    train: {
      early: {
        skyTop: '#0d101c', skyBot: '#1d273b', haze: '#334054',
        far: '#121826', mid: '#1b2436', tileTop: '#6b788a', tile: '#2f3a4d',
        tileDark: '#141924', accent: '#d9a44a', lamp: '#f5d480', blood: '#c8282b'
      },
      mid: {
        skyTop: '#0d0e17', skyBot: '#24232e', haze: '#423836',
        far: '#14151f', mid: '#212029', tileTop: '#696256', tile: '#302c2b',
        tileDark: '#141214', accent: '#c98e40', lamp: '#e6b86a', blood: '#c8242e'
      },
      late: {
        skyTop: '#0c0812', skyBot: '#2e161d', haze: '#542328',
        far: '#140c12', mid: '#21131a', tileTop: '#5e3838', tile: '#291a1d',
        tileDark: '#120a0d', accent: '#e0503e', lamp: '#eb885e', blood: '#e82032'
      }
    },
    bazaar: {
      early: {
        skyTop: '#14101d', skyBot: '#322038', haze: '#542c3b',
        far: '#1c1526', mid: '#261c33', tileTop: '#6c5a7a', tile: '#362d47',
        tileDark: '#1b1526', accent: '#c9953b', lamp: '#f2c86b', blood: '#c8282b'
      },
      mid: {
        skyTop: '#13111c', skyBot: '#2f262e', haze: '#523b3b',
        far: '#1c1821', mid: '#2a222b', tileTop: '#68594f', tile: '#362d2b',
        tileDark: '#181417', accent: '#c99f52', lamp: '#e6c273', blood: '#b8222a'
      },
      late: {
        skyTop: '#100c14', skyBot: '#361920', haze: '#59272b',
        far: '#1a1117', mid: '#26171c', tileTop: '#593b3b', tile: '#2b1d20',
        tileDark: '#140c10', accent: '#c84b3e', lamp: '#e0845c', blood: '#d42030'
      }
    },
    sarkari: {
      early: {
        skyTop: '#12121d', skyBot: '#1f2630', haze: '#2d3740',
        far: '#161a24', mid: '#202633', tileTop: '#596370', tile: '#2c3340',
        tileDark: '#151922', accent: '#c9b46e', lamp: '#e6de96', blood: '#b82633'
      },
      mid: {
        skyTop: '#14121a', skyBot: '#2b2626', haze: '#453b32',
        far: '#1a171c', mid: '#292424', tileTop: '#665b4d', tile: '#332d27',
        tileDark: '#171414', accent: '#c99a44', lamp: '#e6be6c', blood: '#be222c'
      },
      late: {
        skyTop: '#140c12', skyBot: '#331c1e', haze: '#522929',
        far: '#1e1214', mid: '#2c1b1c', tileTop: '#5c413a', tile: '#2e1f1e',
        tileDark: '#140d0d', accent: '#c84f3a', lamp: '#e08256', blood: '#d42030'
      }
    },
    stepwell: {
      early: {
        skyTop: '#0d131f', skyBot: '#162c38', haze: '#234a54',
        far: '#121e29', mid: '#1a2e38', tileTop: '#4c6e73', tile: '#233840',
        tileDark: '#0f1b21', accent: '#75b8b4', lamp: '#f0c878', blood: '#b82633'
      },
      mid: {
        skyTop: '#0e141c', skyBot: '#1d3333', haze: '#2e4f49',
        far: '#131f21', mid: '#1d2e2d', tileTop: '#51695e', tile: '#263631',
        tileDark: '#101a18', accent: '#8cb37a', lamp: '#e6be6c', blood: '#b02430'
      },
      late: {
        skyTop: '#120f17', skyBot: '#2e2228', haze: '#473338',
        far: '#1c151a', mid: '#291f24', tileTop: '#594847', tile: '#2d2424',
        tileDark: '#140f10', accent: '#c87054', lamp: '#e09e66', blood: '#d42030'
      }
    },
    roof: {
      early: {
        skyTop: '#120e1e', skyBot: '#381e36', haze: '#612d3d',
        far: '#1d1429', mid: '#2b1c36', tileTop: '#705166', tile: '#362638',
        tileDark: '#170f1a', accent: '#e0ae52', lamp: '#f5cf80', blood: '#cc2436'
      },
      mid: {
        skyTop: '#100c18', skyBot: '#361924', haze: '#5c262c',
        far: '#1a111a', mid: '#281820', tileTop: '#664042', tile: '#301d22',
        tileDark: '#140b0e', accent: '#d97c45', lamp: '#f0b266', blood: '#d92232'
      },
      late: {
        skyTop: '#0b060c', skyBot: '#3b0e18', haze: '#6b1c24',
        far: '#16080e', mid: '#240d14', tileTop: '#5e2428', tile: '#2e1217',
        tileDark: '#120608', accent: '#e8483c', lamp: '#f28c64', blood: '#f02436'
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
      railDash: false,
      doubleStamp: false,
      reelFocus: false,
      ngPlus: 0,
      bossRushBest: null,
      upgrades: {
        parryWindow: 0,   // max 2 (+35ms each)
        tikaCap: 0,       // max 2 (+2 max thappa seals)
        detonateDmg: 0,   // max 2 (+30% burst)
        dashCd: 0,        // max 1 (-25% dash cooldown)
        healCharges: 0,   // max 2 (+1 haldi charge)
        karmaGain: 0,     // max 1 (+25% karma)
        maxHp: 0,         // max 1 (+30 max HP)
        shadowSense: 0,   // max 1 (wider perfect-parry window + echo bonus)
        railGrip: 0,      // max 2 (+15% dash speed/reach)
        chainSense: 0,    // max 1 (earlier telegraph warning sound/duration)
        redTapeResist: 0, // max 1 (-20% whiff cooldown + +15% karma gain)
        intervalHeal: 0   // max 1 (+15% Haldi healing potency)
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
        diyaAngles: [0, 1, 2, 1],
        trainChainSolved: false,
        trainChainOrder: [],
        trainShortcut: false,
        recordsIndexSolved: false,
        recordsIndexOrder: [],
        recordsShortcut: false,
        cinemaReelSolved: false,
        cinemaReelOrder: [],
        cinemaShortcut: false
      },
      quests: {
        ticketLedger: 0, // 0=unstarted, 1=active, 2=hasPass, 3=turnedIn
        form16a: 0,      // 0=unstarted, 1=active, 2=hasForm, 3=turnedIn
        intervalReel: 0  // 0=unstarted, 1=active, 2=hasReel, 3=turnedIn
      },
      flags: {
        metChaiwala: false,
        metEngineer: false,
        metAuntie: false,
        metStationMaster: false,
        metBabuSharma: false,
        metProjectionist: false,
        introSeen: false,
        touchTutDone: false,
        yakshaBellRung: false,
        endingChoice: null,
        endingType: null,
        secretCoupon: false,
        secretAuditFound: false,
        pralayaClearance: false,
        berthPassFound: false,
        form16aFound: false,
        recordsStashFound: false,
        intervalReelFound: false,
        cinemaStashFound: false,
        bossRushCleared: false,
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
    return 3 + (save.upgrades.healCharges || 0) + (save.equippedTotkas.indexOf('samosa_amulet') >= 0 ? 1 : 0);
  };

  KP.calcMaxThappa = function (save) {
    return 5 + (save.upgrades.tikaCap || 0) * 2;
  };

  KP.calcParryWindow = function (save) {
    // Base ~155 ms (upgradable + Reel-Focus + Sahayata assist slider)
    var base = 0.155 + (save.upgrades.parryWindow || 0) * 0.035 + (save.upgrades.shadowSense || 0) * 0.025 + (save.reelFocus ? 0.03 : 0);
    var mult = (save.assists && save.assists.parryWindowMult) ? save.assists.parryWindowMult : 1.0;
    return base * mult;
  };

  KP.calcDashCooldown = function (save) {
    var cd = (save.upgrades.dashCd || 0) > 0 ? 0.38 : 0.52;
    if (save.railDash) cd -= 0.06;
    return Math.max(0.28, cd);
  };

  KP.calcKarmaMult = function (save) {
    var m = 1.0;
    if ((save.upgrades.karmaGain || 0) > 0) m += 0.25;
    if ((save.upgrades.redTapeResist || 0) > 0) m += 0.15;
    if (save.equippedTotkas.indexOf('kalava') >= 0) m += 0.20;
    // Aged world increases risk & reward!
    if (save.age >= 100) m *= 1.6;
    else if (save.age >= 60) m *= 1.35;
    else if (save.age >= 30) m *= 1.15;
    return m;
  };
})(window.KP);
