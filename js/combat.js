/* KALA PARCHA - Parry-first combat, Thappa seals, Shadow-Echo, Boss AI, Gore & Feel */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var GRAVITY = 960;
  var PLAYER_SPEED = 170;
  var JUMP_VEL = -388; // exact 60Hz Euler apex ~75px so all 66px platforms are cleanly reachable without magnet snap
  var DASH_SPEED = 365;
  var MAX_PARTICLES = 160;
  var MAX_POPUPS = 40;
  var MAX_STAMPS = 16;
  var MAX_PROJECTILES = 48;
  var TERMITE_AGE = 4.0; // seconds before a Thappa seal dries into a Black Termite (Deemak) seal!

  var Combat = {
    createPlayer: function (x, y, save) {
      return {
        x: x, y: y, w: 18, h: 32,
        prevX: x, prevY: y,
        vx: 0, vy: 0,
        facing: 1,
        onGround: false,
        coyote: 0,
        dropTimer: 0,
        jumpsLeft: save.doubleJump ? 1 : 0, // extra air jumps only (ground/coyote jump is separate)
        hp: KP.calcMaxHp(save),
        maxHp: KP.calcMaxHp(save),
        haldi: KP.calcMaxHaldi(save),
        state: 'idle', // idle | attack | parry | dash | detonate | heal | hurt
        stateTimer: 0,
        comboStep: 0,
        comboWindow: 0,
        dashCd: 0,
        parryCd: 0,
        parryActive: 0,
        invuln: 0,
        backdateCd: 0,
        inkDebt: 0,
        graceUsedRoom: false,
        attackHitIds: {},
        attackDur: 0.16,
        animKey: 'jhingur_idle',
        animTime: 0,
        hitFlash: 0
      };
    },

    spawnEnemy: function (def, age) {
      var agedScale = age >= 100 ? 1.55 : (age >= 60 ? 1.32 : (age >= 30 ? 1.15 : 1.0));
      var ngHp = 1 + ((KP.game && KP.game.save && KP.game.save.ngPlus) || 0) * 0.3;
      var ngDmg = 1 + ((KP.game && KP.game.save && KP.game.save.ngPlus) || 0) * 0.2;
      var baseHp = {
        traffic_cop: 68,
        stamp_clerk: 84,
        vetal: 58,
        auntie: 72,
        crow_scout: 48,
        shadow_echo: 90,
        tt_inspector: 76,
        redtape_ghost: 80,
        ticket_scalper: 70
      }[def.type] || 65;

      var size = {
        traffic_cop: { w: 22, h: 42 },
        stamp_clerk: { w: 24, h: 36 },
        vetal: { w: 20, h: 34 },
        auntie: { w: 22, h: 40 },
        crow_scout: { w: 24, h: 24 },
        shadow_echo: { w: 20, h: 34 },
        tt_inspector: { w: 22, h: 42 },
        redtape_ghost: { w: 24, h: 42 },
        ticket_scalper: { w: 20, h: 40 }
      }[def.type] || { w: 22, h: 38 };

      var echoMode = null;
      if (def.type === 'shadow_echo') {
        var h = def.habits || { attacks: 0, parries: 0, dashes: 0 };
        if (h.parries >= 2 && h.parries >= h.attacks * 0.4) echoMode = 'parry';
        else if (h.dashes >= 4 && h.dashes >= h.attacks * 0.4) echoMode = 'dash';
        else echoMode = 'rush';
      }

      return {
        id: def.id,
        type: def.type,
        echoMode: echoMode,
        x: def.x, y: def.y, w: size.w, h: size.h,
        prevX: def.x, prevY: def.y,
        homeX: def.x, homeY: def.y,
        patrol: def.patrol || [def.x - 90, def.x + 90],
        vx: 0, vy: 0,
        facing: -1,
        hp: Math.round(baseHp * agedScale * ngHp),
        maxHp: Math.round(baseHp * agedScale * ngHp),
        dmg: Math.round((def.type === 'stamp_clerk' ? 20 : 14) * agedScale * ngDmg),
        karma: Math.round((def.type === 'shadow_echo' ? Math.max(25, def.corpseKarma || 0) : (def.type === 'stamp_clerk' || def.type === 'redtape_ghost' ? 38 : (def.type === 'tt_inspector' ? 36 : 28)))),
        corpseKarma: def.corpseKarma || 0,
        thappa: 0,
        thappaAge: 0,
        termite: false,
        guardTimer: 0,
        state: 'patrol', // patrol | chase | windup | attack | recover | stagger | guard
        stateTimer: 0.4 + Math.random() * 0.5,
        attackCd: 0.6 + Math.random() * 0.6,
        unparryable: false,
        attackHit: false,
        animKey: def.type === 'vetal' ? 'enemy_vetal' : '',
        animTime: 0,
        hitFlash: 0,
        dead: false,
        habits: def.habits || null
      };
    },

    spawnBoss: function (bossId, age, twinRole) {
      var agedScale = (age >= 100 && bossId !== 'pralaya_auditor') ? 1.2 : 1.0;
      var ngHp = 1 + ((KP.game && KP.game.save && KP.game.save.ngPlus) || 0) * 0.3;
      var ngDmg = 1 + ((KP.game && KP.game.save && KP.game.save.ngPlus) || 0) * 0.2;
      var cfg = {
        yaksha:           { w: 48, h: 86, hp: 950,  dmg: 22, x: 460, y: 214 },
        chappali:         { w: 46, h: 80, hp: 1050, dmg: 20, x: 470, y: 220 },
        kaga:             { w: 42, h: 84, hp: 1300, dmg: 24, x: 480, y: 216 },
        token_serpent:    { w: 50, h: 72, hp: 950,  dmg: 18, x: 470, y: 228 },
        notary_twins:     { w: 38, h: 74, hp: 580,  dmg: 17, x: twinRole === 'B' ? 510 : 395, y: 226 },
        power_lineman:    { w: 44, h: 82, hp: 950,  dmg: 20, x: 468, y: 218 },
        builder_bhai:     { w: 54, h: 86, hp: 1050, dmg: 22, x: 460, y: 214 },
        exam_invigilator: { w: 40, h: 80, hp: 1000, dmg: 18, x: 468, y: 220 },
        pralaya_auditor:  { w: 48, h: 88, hp: 1250, dmg: 22, x: 470, y: 212 }
      }[bossId];
      var b = {
        bossId: bossId,
        name: bossId === 'notary_twins' ? (twinRole === 'B' ? 'NOTARY B (STAMP)' : 'NOTARY A (SEAL)') : KP.BOSS_NAMES[bossId],
        isTwin: bossId === 'notary_twins',
        twinRole: twinRole || null,
        downed: false,
        reviveTimer: 0,
        dualStaggerCd: 0,
        x: cfg.x, y: cfg.y, w: cfg.w, h: cfg.h,
        prevX: cfg.x, prevY: cfg.y,
        vx: 0, vy: 0,
        facing: -1,
        hp: Math.round(cfg.hp * agedScale * ngHp),
        maxHp: Math.round(cfg.hp * agedScale * ngHp),
        dmg: Math.round(cfg.dmg * ngDmg),
        phase: 1,
        thappa: 0,
        thappaAge: 0,
        termite: false,
        kagaHealed: false,
        // Token Queue Serpent state
        queueTokens: [],
        targetToken: 1,
        queueBroken: false,
        queueRespawnTimer: 0,
        // Power-Cut Lineman state
        blackout: false,
        blackoutTimer: 4.5,
        flickerTimer: 0,
        // Builder Bhai state
        demoTargetSlab: -1,
        demoWarnTimer: 0,
        rebuildTimer: 0,
        // Exam Invigilator state
        lookingAway: false,
        gazeTimer: 2.8,
        gazeRange: 230,
        caughtCd: 0,
        // Pralaya Auditor state
        siphonTimer: 5.0,
        state: 'idle', // idle | windup | attack | recover | stagger | guard
        stateTimer: twinRole === 'B' ? 1.4 : 0.9,
        moveIdx: twinRole === 'B' ? 1 : 0,
        unparryable: false,
        attackHit: false,
        animKey: 'boss_' + bossId,
        animTime: 0,
        hitFlash: 0,
        dead: false,
        finishTimer: 0
      };
      if (bossId === 'token_serpent') {
        this.resetQueueTokens(b, 4);
      }
      return b;
    },

    resetQueueTokens: function (b, count) {
      var n = count || (b.phase >= 3 ? 5 : 4);
      var xs = n === 5 ? [145, 232, 320, 408, 495] : [170, 270, 370, 470];
      var nums = [];
      for (var i = 1; i <= n; i++) nums.push(i);
      // Deterministic Fisher-Yates shuffle
      for (var s = nums.length - 1; s > 0; s--) {
        var j = Math.floor(Math.random() * (s + 1));
        var tmp = nums[s]; nums[s] = nums[j]; nums[j] = tmp;
      }
      b.queueTokens = [];
      for (var k = 0; k < n; k++) {
        b.queueTokens.push({
          num: nums[k],
          x: xs[k],
          y: 236 + (k % 2 === 0 ? -18 : 6),
          w: 24,
          h: 28,
          broken: false,
          hitFlash: 0
        });
      }
      b.targetToken = nums[Math.floor(Math.random() * nums.length)];
      b.queueBroken = false;
      b.queueRespawnTimer = 0;
    },

    getActiveBosses: function (game) {
      var list = [];
      if (game.boss && !game.boss.dead) list.push(game.boss);
      if (game.boss2 && !game.boss2.dead) list.push(game.boss2);
      return list;
    },

    playerInGaze: function (b, p) {
      if (!b || b.bossId !== 'exam_invigilator' || b.lookingAway || b.state === 'stagger') return false;
      var bcx = b.x + b.w / 2;
      var pcx = p.x + p.w / 2;
      var rel = pcx - bcx;
      if (b.facing > 0 && rel < -8) return false;
      if (b.facing < 0 && rel > 8) return false;
      return Math.abs(rel) <= (b.gazeRange || 230) && Math.abs((p.y + p.h) - (b.y + b.h)) < 145;
    },

    addBlood: function (game, x, y, count, color, gibs) {
      var col = color || '#cf1d2f';
      for (var i = 0; i < count; i++) {
        if (game.particles.length >= MAX_PARTICLES) game.particles.shift();
        var ang = Math.random() * Math.PI * 2;
        var spd = 65 + Math.random() * 195;
        game.particles.push({
          x: x, y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 85,
          size: gibs && i % 4 === 0 ? 5 : (2 + Math.floor(Math.random() * 2)),
          color: gibs && i % 4 === 0 ? '#78101c' : col,
          life: 0.35 + Math.random() * 0.45,
          maxLife: 0.8,
          grav: true
        });
      }
    },

    addPop: function (game, x, y, text, color, scale) {
      var py = y;
      // Nudge upward if overlapping an existing popup so stacked stamps/damage numbers stay legible
      for (var pass = 0; pass < 4; pass++) {
        var hit = false;
        for (var i = 0; i < game.popups.length; i++) {
          var ep = game.popups[i];
          if (Math.abs(ep.x - x) < 74 && Math.abs(ep.y - py) < 13) {
            py -= 13;
            hit = true;
            break;
          }
        }
        if (!hit) break;
      }
      if (game.popups.length >= MAX_POPUPS) game.popups.shift();
      game.popups.push({
        x: x, y: py, vy: -38,
        text: text,
        color: color || '#efe2c6',
        scale: scale || 1,
        life: 0.72, maxLife: 0.72
      });
    },

    addStampFx: function (game, x, y, text) {
      if (game.stamps.length >= MAX_STAMPS) game.stamps.shift();
      game.stamps.push({ x: x, y: y, text: text || 'CANCELLED', life: 0.65, maxLife: 0.65 });
      if (game.spawnFx) game.spawnFx('fx_death', x, y + 20, 0.5, 0.9);
    },

    hitstop: function (game, sec, shake) {
      game.hitstop = Math.max(game.hitstop, sec);
      game.shake = Math.max(game.shake, shake || 4);
    },

    applyThappa: function (game, target, amount) {
      var maxT = KP.calcMaxThappa(game.save);
      var before = target.thappa;
      if (before === 0) {
        target.thappaAge = 0;
        target.termite = false;
      }
      target.thappa = Math.min(maxT, target.thappa + amount);
      if (target.thappa > before && KP.audio) KP.audio.playStamp();
    },

    tickThappaDecay: function (target, dt) {
      if (target.thappa > 0 && !target.termite) {
        target.thappaAge = (target.thappaAge || 0) + dt;
        if (target.thappaAge >= TERMITE_AGE) {
          target.termite = true;
        }
      }
    },

    getDetonateTargets: function (game) {
      var p = game.player;
      var targets = [];
      if (!p) return targets;
      for (var i = 0; i < game.enemies.length; i++) {
        var e = game.enemies[i];
        if (!e.dead && e.thappa > 0 && KP.dist(p.x + p.w / 2, p.y, e.x + e.w / 2, e.y) < 190) {
          targets.push({ obj: e, isBoss: false });
        }
      }
      var bosses = this.getActiveBosses(game);
      for (var bi = 0; bi < bosses.length; bi++) {
        var b = bosses[bi];
        if (b.thappa > 0 && !b.downed && KP.dist(p.x + p.w / 2, p.y, b.x + b.w / 2, b.y) < 250) {
          targets.push({ obj: b, isBoss: true });
        }
      }
      return targets;
    },

    canDetonate: function (game) {
      return this.getDetonateTargets(game).length > 0;
    },

    detonateAll: function (game) {
      var p = game.player;
      var targets = this.getDetonateTargets(game);
      var fightingAuditor = !!(game.boss && !game.boss.dead && game.boss.bossId === 'pralaya_auditor');
      var hasPralayaSeal = game.save.equippedTotkas.indexOf('pralaya_seal') >= 0;
      if (targets.length === 0) {
        if (p.backdateCd > 0) {
          this.addPop(game, p.x + p.w / 2, p.y - 12, 'INK DRYING ' + Math.ceil(p.backdateCd) + 's', '#d9a48a', 0.85);
          return false;
        }
        if (hasPralayaSeal && !fightingAuditor) {
          p.backdateCd = 0.8;
          this.addPop(game, p.x + p.w / 2, p.y - 12, 'NO SEAL (SHIELDED)', '#75fff2', 0.85);
          return false;
        }
        // Otherwise: set backdateCd (3.0s, -20% with RTI Application!) and add +1 yr (+2 yrs vs Pralaya Auditor!)
        p.backdateCd = (game.save.upgrades.redTapeResist || 0) > 0 ? 2.4 : 3.0;
        if (fightingAuditor) {
          game.adjustAge(2, 'AUDIT WHIFF +2 YR!');
          this.addInkDebt(game, 1, 'BACKDATED ON YOU!');
          game.projectiles.push({
            kind: 'debt', fromEnemy: true, owner: game.boss,
            x: game.boss.x + game.boss.w / 2, y: game.boss.y + 30,
            w: 14, h: 14,
            vx: KP.sign(p.x - game.boss.x) * 235, vy: 0,
            dmg: 14, unparryable: false, life: 2.2
          });
          if (KP.audio.playBuzzer) KP.audio.playBuzzer();
        } else {
          game.adjustAge(1, 'BACKDATED +1 YR');
          this.addPop(game, p.x + p.w / 2, p.y - 12, 'NO SEAL (+1 YR!)', '#ff7d6b', 0.9);
          KP.audio.playStamp();
        }
        return false;
      }

      var maxT = KP.calcMaxThappa(game.save);
      var mult = (1 + (game.save.upgrades.detonateDmg || 0) * 0.30) * (hasPralayaSeal ? 1.20 : 1.0);
      var hasDup = game.save.equippedTotkas.indexOf('duplicate_seal') >= 0;
      var hasGrace = game.save.equippedTotkas.indexOf('grace_chit') >= 0;
      var maxStacks = 0;
      var rewound = false;
      var splashTotal = 0;
      var primaryRefs = [];
      for (var k = 0; k < targets.length; k++) {
        var t = targets[k].obj;
        primaryRefs.push(t);
        var s = t.thappa;
        var wasTermite = !!t.termite;
        if (s > maxStacks) maxStacks = s;
        // Rebalanced burst: 5-stack base = 60 dmg (75 w/ Deemak, 96 w/ max Heavy Red Stamp) instead of 175-280!
        var dmg = Math.round((8 * s + s * s * 0.8) * mult * (wasTermite ? 1.25 : 1.0));
        t.hp -= dmg;
        splashTotal = Math.max(splashTotal, Math.round(dmg * 0.35));
        t.thappa = 0;
        t.thappaAge = 0;
        t.termite = false;
        t.hitFlash = 0.2;
        if (!targets[k].isBoss || t.state !== 'attack') {
          t.state = 'stagger';
          t.stateTimer = targets[k].isBoss ? 1.15 : 0.9;
        }
        var tx = t.x + t.w / 2;
        var ty = t.y + t.h / 2;
        this.addBlood(game, tx, ty, 16 + s * 3, wasTermite ? '#d9a44a' : '#e62235', true);
        this.addStampFx(game, tx, ty - 8, wasTermite ? 'DEEMAK!' : (s >= 4 ? 'REJECTED!' : 'CANCELLED'));
        this.addPop(game, tx, t.y - 14, '-' + dmg, wasTermite ? '#ffd46b' : '#ff5964', 1.2);
        if (wasTermite) {
          game.addKarma(15);
          this.addPop(game, tx, t.y - 28, 'FILE SHARD +15', '#a8e8e0', 0.85);
        }
        if (s >= maxT && !rewound) {
          rewound = true;
          if (fightingAuditor) {
            p.inkDebt = 0;
            game.adjustAge(-3, 'AUDIT REVERSED -3Y!');
            this.addPop(game, p.x + p.w / 2, p.y - 40, 'DEBT CLEARED!', '#75fff2', 1.1);
          } else {
            game.adjustAge(-1, 'INK REWOUND -1 YR!');
          }
        }
        if (s >= 5 && hasGrace && !p.graceUsedRoom) {
          p.graceUsedRoom = true;
          p.hp = Math.min(p.maxHp, p.hp + 15);
          this.addPop(game, p.x + p.w / 2, p.y - 24, '+15 GRACE HP', '#9cf0bd', 0.95);
        }
        if (t.hp <= 0) {
          this.killTarget(game, t, targets[k].isBoss);
        }
      }
      // Duplicate Seal Totka: splash 35% blast damage to nearby non-primary foes/twins!
      if (hasDup && splashTotal > 0) {
        var others = [];
        for (var oe = 0; oe < game.enemies.length; oe++) {
          if (!game.enemies[oe].dead && primaryRefs.indexOf(game.enemies[oe]) < 0) others.push({ obj: game.enemies[oe], isBoss: false });
        }
        var obs = this.getActiveBosses(game);
        for (var ob = 0; ob < obs.length; ob++) {
          if (!obs[ob].downed && primaryRefs.indexOf(obs[ob]) < 0) others.push({ obj: obs[ob], isBoss: true });
        }
        for (var oi = 0; oi < others.length; oi++) {
          var ot = others[oi].obj;
          if (KP.dist(p.x, p.y, ot.x, ot.y) < 340) {
            ot.hp -= splashTotal;
            ot.hitFlash = 0.14;
            this.addPop(game, ot.x + ot.w / 2, ot.y - 10, '-' + splashTotal + ' DUP', '#ffd46b', 0.9);
            if (ot.hp <= 0) this.killTarget(game, ot, others[oi].isBoss);
          }
        }
      }
      game.save.stats.detonations++;
      this.hitstop(game, 0.088, 9);
      KP.audio.playDetonate(maxStacks);
      return true;
    },

    addInkDebt: function (game, amount, label) {
      var p = game.player;
      p.inkDebt = Math.min(5, (p.inkDebt || 0) + amount);
      if (label) this.addPop(game, p.x + p.w / 2, p.y - 30, label, '#ff4d5a', 0.95);
      if (p.inkDebt >= 5) {
        p.inkDebt = 0;
        game.adjustAge(5, 'STATUTE EXPIRED +5Y!');
        this.addStampFx(game, p.x + p.w / 2, p.y, 'OVERDUE!');
        this.damagePlayer(game, 22, game.boss ? game.boss.x : p.x, true, game.boss);
      }
    },

    damagePlayer: function (game, amount, srcX, unparryable, attackerObj) {
      var p = game.player;
      if (p.invuln > 0 || p.state === 'dash') return false;

      // Perfect Parry check!
      if (!unparryable && p.parryActive > 0) {
        var perfect = p.parryActive > KP.calcParryWindow(game.save) * 0.25;
        game.save.stats.parries++;
        game.save.flags.lastHabits.parries++;
        p.invuln = 0.24;
        p.parryCd = 0.08;
        this.hitstop(game, perfect ? 0.085 : 0.055, perfect ? 6 : 3);
        KP.audio.playParry(perfect);
        this.addPop(game, p.x + p.w / 2, p.y - 16, perfect ? 'TING! PERFECT!' : 'THAK!', perfect ? '#75fff2' : '#ffe082', perfect ? 1.2 : 1);
        if (perfect && game.save.reelFocus && p.hp < p.maxHp) {
          p.hp = Math.min(p.maxHp, p.hp + 6);
          this.addPop(game, p.x + p.w / 2, p.y - 34, '+6 FOCUS', '#9cf0bd', 0.85);
        }
        // Sparks
        this.addBlood(game, p.x + p.w / 2 + p.facing * 12, p.y + 14, 12, '#fff5a6', false);

        if (attackerObj) {
          var bonusSeal = (perfect && game.save.equippedTotkas.indexOf('tatkal_token') >= 0) ? 1 : 0;
          this.applyThappa(game, attackerObj, (perfect ? 2 : 1) + bonusSeal);
          attackerObj.state = 'stagger';
          attackerObj.stateTimer = attackerObj.bossId ? (attackerObj.bossId === 'power_lineman' ? 2.4 : 1.35) : 1.3;
          attackerObj.vx = -KP.sign(p.x - attackerObj.x) * 110;
          // Power-Cut Lineman parry restores emergency bulb flicker!
          if (attackerObj.bossId === 'power_lineman') {
            attackerObj.flickerTimer = 2.4;
            this.addPop(game, attackerObj.x + attackerObj.w / 2, attackerObj.y - 22, 'BULB FLICKER!', '#ffe082', 1.0);
          }
          // Pralaya Auditor perfect parry clears -1 Ink Debt!
          if (attackerObj.bossId === 'pralaya_auditor' && perfect && p.inkDebt > 0) {
            p.inkDebt--;
            this.addPop(game, p.x + p.w / 2, p.y - 28, 'REBUTTAL (-1 DEBT)', '#75fff2', 1.0);
          }
          if (game.save.equippedTotkas.indexOf('fuse_wire') >= 0) {
            attackerObj.hp -= 14;
            this.addPop(game, attackerObj.x + attackerObj.w / 2, attackerObj.y - 18, '-14 SPARK', '#75fff2', 0.85);
            if (attackerObj.hp <= 0) this.killTarget(game, attackerObj, !!attackerObj.bossId);
          }
          if (game.save.equippedTotkas.indexOf('nimbu_mirchi') >= 0 && !attackerObj.dead && !attackerObj.downed) {
            attackerObj.hp -= 18;
            this.addPop(game, attackerObj.x + attackerObj.w / 2, attackerObj.y - 6, '-18 MIRCHI', '#80ff9f', 0.85);
            if (attackerObj.hp <= 0) this.killTarget(game, attackerObj, !!attackerObj.bossId);
          }
          if (attackerObj.type === 'shadow_echo' && perfect) {
            var bonus = (game.save.upgrades.shadowSense || 0) > 0 ? 80 : 40;
            game.addKarma(bonus);
            game.save.stats.echoesParried++;
            this.addPop(game, p.x + p.w / 2, p.y - 28, '+' + bonus + ' ECHO!', '#d991ff', 1.0);
          }
        }
        return false;
      }

      // Apply damage reduction from Nazar Battu (for unparryable) + Sahayata assist slider
      var finalDmg = amount * (game.save.assists.damageTakenMult || 1.0);
      if (unparryable && game.save.equippedTotkas.indexOf('nazar_battu') >= 0) {
        finalDmg *= 0.65;
      }
      finalDmg = Math.max(2, Math.round(finalDmg));
      p.hp -= finalDmg;
      p.invuln = 0.72;
      p.hitFlash = 0.2;
      p.state = 'hurt';
      p.stateTimer = 0.2;
      var kbMult = game.save.equippedTotkas.indexOf('cement_sole') >= 0 ? 0.55 : 1.0;
      p.vx = KP.sign(p.x - (srcX || p.x - p.facing)) * 165 * kbMult;
      p.vy = -125 * kbMult;

      // Nimbu-Mirchi thorns reflect on hurt ONLY if player survived (avoids same-frame death+victory race!)
      if (p.hp > 0 && attackerObj && game.save.equippedTotkas.indexOf('nimbu_mirchi') >= 0) {
        attackerObj.hp -= 18;
        if (attackerObj.hp <= 0) this.killTarget(game, attackerObj, !!attackerObj.bossId);
      }

      this.addBlood(game, p.x + p.w / 2, p.y + 14, 14, '#e61c2e', false);
      this.addPop(game, p.x + p.w / 2, p.y - 10, '-' + finalDmg, '#ff4d5a', 1.0);
      this.hitstop(game, 0.06, 7);
      KP.audio.playHurt();

      if (p.hp <= 0) {
        p.hp = 0;
        game.triggerPlayerDeath();
      }
      return true;
    },

    killTarget: function (game, t, isBoss) {
      if (t.dead) return;
      // Notary Twins must BOTH be downed within 6.0s before either permanently dies!
      if (isBoss && t.isTwin) {
        var other = (t === game.boss) ? game.boss2 : game.boss;
        if (!t.downed) {
          t.downed = true;
          t.hp = 0;
          t.thappa = 0;
          t.state = 'stagger';
          t.reviveTimer = 6.0;
          this.addStampFx(game, t.x + t.w / 2, t.y + t.h / 2, 'SEALED!');
          this.addPop(game, t.x + t.w / 2, t.y - 16, 'SEAL TWIN ' + (other && other.twinRole ? other.twinRole : '') + ' IN 6s!', '#ffd46b', 1.05);
          KP.audio.playBell(660);
        }
        if (other && !other.downed) {
          return; // wait for twin!
        }
        // Both twins downed together — permanent dual victory!
        if (game.boss) game.boss.dead = true;
        if (game.boss2) game.boss2.dead = true;
        game.projectiles = [];
        this.addBlood(game, t.x + t.w / 2, t.y + t.h / 2, 42, '#cf1d2f', true);
        if (game.spawnFx) game.spawnFx('fx_death', t.x + t.w / 2, t.y + t.h, 0.52, 1.5);
        this.addPop(game, 320, 148, 'DUAL SEALED!', '#75fff2', 1.45);
        if (game.player && game.player.hp <= 0) return;
        game.onBossDefeated('notary_twins');
        return;
      }

      t.dead = true;
      var tx = t.x + t.w / 2;
      var ty = t.y + t.h / 2;
      this.addBlood(game, tx, ty, isBoss ? 48 : 22, '#cf1d2f', true);
      if (game.spawnFx) game.spawnFx('fx_death', tx, t.y + t.h, 0.52, isBoss ? 1.55 : 1.0);
      this.addPop(game, tx, ty - 14, isBoss ? 'STAMPED!' : 'DHISHUM!', '#ffe082', isBoss ? 1.4 : 1.0);

      if (isBoss) {
        // Clear leftover enemy/boss projectiles so they cannot kill the player after victory
        game.projectiles = [];
        if (game.player && game.player.hp <= 0) return;
        game.onBossDefeated(t.bossId);
      } else {
        game.save.stats.enemiesSlain++;
        if (t.type === 'shadow_echo') {
          var rec = Math.max(25, t.corpseKarma || 0);
          game.addKarma(rec);
          game.save.corpse = null;
          this.addPop(game, tx, ty - 28, 'ECHO CLEARED +' + rec, '#c98aff', 1.15);
          KP.persistSave(game.save);
        } else {
          var gain = Math.round(t.karma * KP.calcKarmaMult(game.save));
          game.addKarma(gain);
          this.addPop(game, tx, ty - 28, '+' + gain + ' KARMA', '#ffd46b', 0.9);
        }
      }
    },

    updatePlayer: function (game, dt, room) {
      var p = game.player;
      p.prevX = p.x;
      p.prevY = p.y;
      var inp = KP.input;
      var save = game.save;

      if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
      if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
      if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
      if (p.parryCd > 0) p.parryCd = Math.max(0, p.parryCd - dt);
      if (p.parryActive > 0) p.parryActive = Math.max(0, p.parryActive - dt);
      if (p.backdateCd > 0) p.backdateCd = Math.max(0, p.backdateCd - dt);
      if (p.comboWindow > 0) p.comboWindow = Math.max(0, p.comboWindow - dt);
      if (p.coyote > 0) p.coyote = Math.max(0, p.coyote - dt);
      if (p.dropTimer > 0) p.dropTimer = Math.max(0, p.dropTimer - dt);

      if (p.state !== 'idle') {
        p.stateTimer -= dt;
        if (p.stateTimer <= 0) {
          p.state = 'idle';
        }
      }

      // Allow instant Parry/Dash cancels out of normal attacks!
      // Only consume input buffer once the action can actually run.
      var canAction = p.state === 'idle' || p.state === 'attack';

      if (inp.hasBuffer('dash') && p.dashCd <= 0 && p.state !== 'hurt') {
        inp.consumeBuffer('dash');
        var gripMult = 1 + (save.upgrades.railGrip || 0) * 0.15;
        var railBoost = save.railDash ? 1.25 : 1.0;
        p.state = 'dash';
        p.stateTimer = save.railDash ? 0.25 : 0.19;
        p.dashCd = KP.calcDashCooldown(save);
        p.invuln = Math.max(p.invuln, save.railDash ? 0.28 : 0.22);
        var ddir = Math.abs(inp.moveX) > 0.2 ? KP.sign(inp.moveX) : p.facing;
        p.facing = ddir;
        p.vx = ddir * DASH_SPEED * gripMult * railBoost;
        p.vy = 0;
        save.flags.lastHabits.dashes++;
        KP.audio.playDash();
      } else if (inp.hasBuffer('parry') && p.parryCd <= 0 && canAction) {
        inp.consumeBuffer('parry');
        p.state = 'parry';
        var pw = KP.calcParryWindow(save);
        p.parryActive = pw;
        p.stateTimer = Math.max(0.22, pw);
        p.parryCd = 0.26;
        p.vx *= 0.25;
      } else if (inp.hasBuffer('detonate') && canAction) {
        inp.consumeBuffer('detonate');
        p.state = 'detonate';
        p.stateTimer = 0.2;
        this.detonateAll(game);
      } else if (inp.hasBuffer('heal') && p.state === 'idle' && p.haldi > 0 && p.hp < p.maxHp) {
        inp.consumeBuffer('heal');
        p.haldi--;
        p.state = 'heal';
        p.stateTimer = 0.34;
        var healAmt = Math.round(p.maxHp * (0.45 + ((save.upgrades.intervalHeal || 0) > 0 ? 0.15 : 0)));
        p.hp = Math.min(p.maxHp, p.hp + healAmt);
        p.vx = 0;
        KP.audio.playHeal();
        this.addPop(game, p.x + p.w / 2, p.y - 16, '+' + healAmt + ' HALDI', '#ffe066', 1.0);
      } else if (inp.hasBuffer('attack') && p.state === 'idle') {
        inp.consumeBuffer('attack');
        p.state = 'attack';
        p.comboStep = p.comboWindow > 0 ? (p.comboStep + 1) % 3 : 0;
        p.comboWindow = 0.56;
        var whistleMult = save.equippedTotkas.indexOf('brass_whistle') >= 0 ? 0.82 : 1.0;
        p.attackDur = (p.comboStep === 2 ? 0.24 : 0.17) * whistleMult;
        p.stateTimer = p.attackDur;
        p.attackHitIds = {};
        p.vx = p.facing * 55;
        save.flags.lastHabits.attacks++;
        KP.audio.playSwing(p.comboStep);
        // Check Yaksha bell strike (generous jump reach)
        if (room.bell && KP.dist(p.x + p.w / 2 + p.facing * 18, p.y + 8, room.bell.x, room.bell.y) < 78) {
          game.ringBell();
        }
      }

      // Movement & Jump (with 100ms coyote time + 120ms input buffer + stepwell water wading)
      var inWater = (typeof room.waterY === 'number' && room.waterY < 296 && p.x + p.w > 160 && p.x < 580 && p.y + p.h >= room.waterY + 4);
      if (p.state !== 'dash' && p.state !== 'hurt' && p.state !== 'heal') {
        var mx = Math.abs(inp.moveX) > 0.18 ? inp.moveX : 0;
        var speedMult = (p.state === 'attack' ? 0.38 : 1.0) * (inWater ? 0.8 : 1.0);
        var targetVx = mx * PLAYER_SPEED * speedMult;
        p.vx = KP.lerp(p.vx, targetVx, p.onGround ? 0.34 : 0.18);
        if (Math.abs(mx) > 0.2 && p.state !== 'attack' && p.state !== 'parry') {
          p.facing = KP.sign(mx);
        }
        if (inWater && Math.abs(p.vx) > 25 && Math.random() < 0.22) {
          this.addBlood(game, p.x + p.w / 2, room.waterY, 1, '#9cf2eb', false);
        }
      }

      if (p.state !== 'dash' && inp.held.down && p.onGround && p.y + p.h < 292 && inp.hasBuffer('jump')) {
        inp.consumeBuffer('jump');
        p.dropTimer = 0.22;
        p.onGround = false;
        p.vy = 60;
      } else if (p.state !== 'dash' && inp.hasBuffer('jump')) {
        if (p.coyote > 0 || p.onGround) {
          inp.consumeBuffer('jump');
          p.vy = JUMP_VEL;
          p.onGround = false;
          p.coyote = 0;
          p.jumpsLeft = save.doubleJump ? 1 : 0;
          KP.audio.playJump();
        } else if (p.jumpsLeft > 0) {
          inp.consumeBuffer('jump');
          p.vy = JUMP_VEL * 0.92;
          p.jumpsLeft--;
          KP.audio.playJump();
          this.addBlood(game, p.x + p.w / 2, p.y + p.h, 6, '#75fff2', false);
        }
      }

      // Variable jump height cut
      if (!inp.held.jump && p.vy < -140) {
        p.vy *= 0.72;
      }

      if (p.state !== 'dash') {
        p.vy = Math.min(540, p.vy + GRAVITY * dt);
      }

      // Integrate + one-way / ground solid collision
      p.x += p.vx * dt;
      p.x = KP.clamp(p.x, 8, room.width - p.w - 8);

      var prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      var wasGround = p.onGround;
      p.onGround = false;

      for (var s = 0; s < room.solids.length; s++) {
        var so = room.solids[s];
        var isMainGround = so.y >= 295;
        if (p.x + p.w > so.x + 2 && p.x < so.x + so.w - 2) {
          // True swept top crossing (no 8px upward-magnet snap!)
          if (p.vy >= 0 && prevBottom <= so.y + 2 && p.y + p.h >= so.y && (isMainGround || p.dropTimer <= 0)) {
            p.y = so.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.jumpsLeft = save.doubleJump ? 1 : 0;
          }
        }
      }
      if (wasGround && !p.onGround && p.vy >= 0) {
        p.coyote = 0.1; // 100ms coyote time
      }

      // Advance player local animation clip timer BEFORE hitbox-frame check!
      var pAnimKey = p.state === 'attack' ? (p.comboStep === 2 ? 'jhingur_attack2' : 'jhingur_attack')
        : (p.state === 'hurt' ? 'jhingur_hurt'
        : (p.state === 'parry' ? 'jhingur_parry'
        : (p.state === 'dash' ? 'jhingur_dash'
        : (p.state === 'detonate' ? 'jhingur_detonate'
        : (p.state === 'heal' ? 'jhingur_heal'
        : (!p.onGround ? (p.vy > 40 ? 'jhingur_fall' : 'jhingur_jump')
        : (Math.abs(p.vx) > 15 ? 'jhingur_walk' : 'jhingur_idle')))))));
      if (KP.anim) KP.anim.stepEntity(p, pAnimKey, dt);

      // Active attack hitbox synced directly to sprite attack slash frames (Attack1 f2, Attack2 f2..f3)!
      var atkActive = p.state === 'attack' && (!KP.anim || KP.anim.isHitActive(pAnimKey, p.animTime, p.stateTimer, p.attackDur || 0.17));
      if (atkActive) {
        var range = p.comboStep === 2 ? 62 : 56;
        var hb = {
          x: p.facing > 0 ? p.x + p.w - 4 : p.x - range + 4,
          y: p.comboStep === 2 ? p.y - 12 : p.y - 4,
          w: range,
          h: p.comboStep === 2 ? 44 : 36
        };
        var dmg = p.comboStep === 2 ? 26 : 16;
        if (p.comboStep === 2 && save.equippedTotkas.indexOf('carbon_copy') >= 0) dmg = Math.round(dmg * 1.2);
        var comboSeal = (p.comboStep === 2 && save.doubleStamp) ? 2 : 1;

        for (var e = 0; e < game.enemies.length; e++) {
          var en = game.enemies[e];
          if (en.dead || p.attackHitIds[en.id]) continue;
          if (KP.aabb(hb, en)) {
            p.attackHitIds[en.id] = true;
            // Parry-Echo guard stance deflects frontal melee hits (handles rel === 0 safely!)
            var eRel = (p.x + p.w / 2) - (en.x + en.w / 2);
            var eInFront = eRel === 0 || KP.sign(eRel) === KP.sign(en.facing);
            if (en.state === 'guard' && eInFront) {
              en.state = 'attack';
              en.stateTimer = 0.22;
              en.attackHit = false;
              KP.audio.playParry(false);
              this.addPop(game, en.x + en.w / 2, en.y - 10, 'COUNTER!', '#ffd46b', 0.95);
              continue;
            }
            en.hp -= dmg;
            en.hitFlash = 0.12;
            en.vx = p.facing * (p.comboStep === 2 ? 140 : 65);
            this.applyThappa(game, en, comboSeal);
            this.addBlood(game, en.x + en.w / 2, en.y + en.h / 2, p.comboStep === 2 ? 10 : 6, '#cf1d2f', p.comboStep === 2);
            this.addPop(game, en.x + en.w / 2, en.y - 6, p.comboStep === 2 ? 'THAK!' : String(dmg), '#fff2b2', p.comboStep === 2 ? 1.05 : 0.85);
            this.hitstop(game, p.comboStep === 2 ? 0.055 : 0.032, p.comboStep === 2 ? 4 : 2);
            KP.audio.playHit(p.comboStep === 2);
            if (en.hp <= 0) this.killTarget(game, en, false);
          }
        }

        // Token Queue Serpent segments check FIRST!
        if (game.boss && !game.boss.dead && game.boss.bossId === 'token_serpent' && !game.boss.queueBroken) {
          var sb = game.boss;
          for (var qi = 0; qi < sb.queueTokens.length; qi++) {
            var qt = sb.queueTokens[qi];
            if (qt.broken || p.attackHitIds['tok_' + qi]) continue;
            var qBox = { x: qt.x - qt.w / 2, y: qt.y - qt.h / 2, w: qt.w, h: qt.h };
            if (KP.aabb(hb, qBox)) {
              p.attackHitIds['tok_' + qi] = true;
              if (qt.num === sb.targetToken) {
                this.breakCalledToken(game, sb, qt);
              } else {
                // Wrong token penalized with buzzer + mini parryable ticket!
                qt.hitFlash = 0.25;
                if (KP.audio.playBuzzer) KP.audio.playBuzzer();
                this.addPop(game, qt.x, qt.y - 20, 'WRONG! NEED #' + sb.targetToken, '#ff684a', 1.0);
                game.projectiles.push({
                  kind: 'token', fromEnemy: true, owner: sb,
                  x: qt.x, y: qt.y, w: 14, h: 10,
                  vx: KP.sign(p.x - qt.x) * 210, vy: 0,
                  dmg: 12, unparryable: false, life: 2.0
                });
              }
            }
          }
        }

        // Hit active bosses (supports Notary Twins dual-boss bodies!)
        var bossesHit = this.getActiveBosses(game);
        for (var bh = 0; bh < bossesHit.length; bh++) {
          var tb = bossesHit[bh];
          var hitKey = tb === game.boss2 ? 'boss2' : 'boss';
          if (tb.downed || p.attackHitIds[hitKey] || !KP.aabb(hb, tb)) continue;
          p.attackHitIds[hitKey] = true;
          // Fixed Kaga guard facing edge case (dx === 0 still guarded!)
          var bRel = (p.x + p.w / 2) - (tb.x + tb.w / 2);
          var bInFront = bRel === 0 || KP.sign(bRel) === KP.sign(tb.facing);
          if (tb.state === 'guard' && bInFront) {
            tb.state = 'attack';
            tb.stateTimer = 0.24;
            tb.attackHit = false;
            KP.audio.playParry(false);
            this.addPop(game, tb.x + tb.w / 2, tb.y - 10, 'GUARDED!', '#ffd46b', 1.0);
            continue;
          }
          // Exam Invigilator gaze punish vs backstab!
          if (tb.bossId === 'exam_invigilator' && this.playerInGaze(tb, p)) {
            if (KP.audio.playBuzzer) KP.audio.playBuzzer();
            this.addStampFx(game, p.x + p.w / 2, p.y - 6, 'CHEATING!');
            this.addPop(game, tb.x + tb.w / 2, tb.y - 16, 'CAUGHT IN GAZE!', '#ff4d5a', 1.15);
            if (tb.caughtCd <= 0) {
              tb.caughtCd = 0.85;
              this.damagePlayer(game, 14, tb.x + tb.w / 2, true, tb);
            }
            continue;
          }

          var bDmg = dmg;
          if (tb.bossId === 'exam_invigilator' && tb.lookingAway) {
            bDmg = Math.round(dmg * 1.35);
            this.applyThappa(game, tb, comboSeal);
            this.addPop(game, tb.x + tb.w / 2, tb.y - 22, 'BACKSTAB!', '#75fff2', 1.05);
          } else if (tb.bossId === 'token_serpent' && !tb.queueBroken && tb.state !== 'stagger') {
            bDmg = Math.max(3, Math.round(dmg * 0.25));
          } else if (tb.state !== 'stagger') {
            // Rebalance: bosses resist raw non-stagger spam (0.35x) so parries & mechanics matter!
            bDmg = Math.max(4, Math.round(dmg * 0.35));
          }
          tb.hp -= bDmg;
          tb.hitFlash = 0.1;
          this.applyThappa(game, tb, comboSeal);
          this.addBlood(game, tb.x + tb.w / 2, tb.y + tb.h / 2, 8, '#cf1d2f', p.comboStep === 2);
          this.addPop(game, tb.x + tb.w / 2, tb.y - 8, String(bDmg), tb.state === 'stagger' ? '#75fff2' : '#ffe082', 0.95);
          this.hitstop(game, p.comboStep === 2 ? 0.045 : 0.025, 3);
          KP.audio.playHit(p.comboStep === 2);
          if (tb.hp <= 0) this.killTarget(game, tb, true);
        }
      }
    },

    updateEnemies: function (game, dt, room) {
      var p = game.player;
      for (var i = 0; i < game.enemies.length; i++) {
        var e = game.enemies[i];
        if (e.dead) continue;
        e.prevX = e.x;
        e.prevY = e.y;
        this.tickThappaDecay(e, dt);
        if (e.hitFlash > 0) e.hitFlash -= dt;
        if (e.attackCd > 0) e.attackCd -= dt;
        if (e.guardTimer > 0) e.guardTimer -= dt;

        var dx = (p.x + p.w / 2) - (e.x + e.w / 2);
        var dist = Math.abs(dx);
        var dy = Math.abs((p.y + p.h / 2) - (e.y + e.h / 2));

        if (e.state === 'stagger') {
          e.stateTimer -= dt;
          e.vx *= 0.85;
          if (e.stateTimer <= 0) e.state = 'chase';
        } else if (e.state === 'guard') {
          e.vx *= 0.7;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) e.state = 'chase';
        } else if (e.state === 'windup') {
          e.vx *= 0.7;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.state = 'attack';
            e.stateTimer = e.type === 'crow_scout' ? 0.3 : 0.2;
            e.attackHit = false;
            if (e.type === 'auntie') {
              // Throw parryable flying chappal!
              game.projectiles.push({
                kind: 'chappal',
                fromEnemy: true,
                owner: e,
                x: e.x + e.w / 2, y: e.y + 14,
                w: 14, h: 7,
                vx: e.facing * 235, vy: 0,
                dmg: e.dmg,
                unparryable: false,
                life: 2.2
              });
              KP.audio.playSwing(1);
            } else {
              var echoSpeed = (e.type === 'shadow_echo' && e.echoMode === 'dash') ? 320 : ((e.type === 'vetal' || e.type === 'shadow_echo') ? 235 : (e.unparryable ? 210 : 120));
              e.vx = e.facing * echoSpeed;
              if (e.type === 'crow_scout') e.vy = 130;
              KP.audio.playSwing(2);
            }
          }
        } else if (e.state === 'attack') {
          e.stateTimer -= dt;
          var eAtkActive = e.type !== 'vetal' || !KP.anim || KP.anim.isHitActive('enemy_vetal_attack', e.animTime, e.stateTimer, 0.22);
          if (!e.attackHit && e.type !== 'auntie' && eAtkActive) {
            var reach = e.type === 'vetal'
              ? { x: e.facing > 0 ? e.x + 2 : e.x - 36, y: e.y - 4, w: e.w + 34, h: e.h + 4 }
              : { x: e.x - 8, y: e.y, w: e.w + 16, h: e.h };
            if (KP.aabb(reach, p)) {
              e.attackHit = true;
              this.damagePlayer(game, e.dmg, e.x + e.w / 2, e.unparryable, e);
            }
          }
          if (e.stateTimer <= 0) {
            e.state = 'recover';
            e.stateTimer = 0.48;
            e.attackCd = 1.05 + Math.random() * 0.6;
          }
        } else if (e.state === 'recover') {
          e.vx *= 0.8;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) e.state = 'chase';
        } else {
          // Patrol / Chase
          var aggro = e.type === 'shadow_echo' ? 320 : 230;
          if (dist < aggro && dy < 140) {
            e.facing = dx >= 0 ? 1 : -1;
            var prefDist = e.type === 'auntie' ? 145 : (e.type === 'crow_scout' ? 95 : 44);
            if (dist > prefDist) {
              var chaseSpd = (e.type === 'shadow_echo' && e.echoMode === 'dash') ? 132 : ((e.type === 'vetal' || e.type === 'shadow_echo') ? 105 : 68);
              e.vx = e.facing * chaseSpd;
            } else {
              e.vx = 0;
              if (e.attackCd <= 0) {
                // Case-File Echoes react to the player's saved combat habits!
                if (e.type === 'shadow_echo' && e.echoMode === 'parry' && e.guardTimer <= 0 && Math.random() < 0.45) {
                  e.state = 'guard';
                  e.stateTimer = 0.65;
                  e.guardTimer = 2.0;
                  e.attackCd = 0.8;
                } else {
                  e.state = 'windup';
                  var canRed = (e.type === 'stamp_clerk' || e.type === 'traffic_cop' || e.type === 'tt_inspector' || e.type === 'redtape_ghost' || e.type === 'ticket_scalper');
                  e.unparryable = canRed && Math.random() < 0.36;
                  var extraWarn = (e.unparryable && (game.save.upgrades.chainSense || 0) > 0) ? 0.12 : 0;
                  e.stateTimer = (e.unparryable ? 0.56 : (e.type === 'vetal' ? 0.5 : (e.type === 'shadow_echo' && e.echoMode === 'rush' ? 0.36 : (e.type === 'tt_inspector' ? 0.42 : 0.46)))) + extraWarn;
                  if (e.unparryable) KP.audio.playDangerFlash();
                }
              }
            }
          } else {
            e.vx = e.facing * 36;
            if (e.x < e.patrol[0]) e.facing = 1;
            if (e.x > e.patrol[1]) e.facing = -1;
          }
        }

        // Advance per-enemy local animation timer! (Vetal holds attack clip continuously across windup f0..5 -> swing f6..7)
        if (KP.anim) {
          var eKey;
          if (e.type === 'vetal') {
            eKey = (e.state === 'windup' || e.state === 'attack') ? 'enemy_vetal_attack'
              : (e.state === 'guard' ? 'enemy_vetal_guard'
              : (e.state === 'stagger' || e.hitFlash > 0 ? 'enemy_vetal_hurt'
              : (Math.abs(e.vx) > 8 ? 'enemy_vetal_walk' : 'enemy_vetal')));
          } else {
            eKey = 'enemy_' + (e.type === 'traffic_cop' ? 'cop' : (e.type === 'stamp_clerk' ? 'clerk' : (e.type === 'crow_scout' ? 'crow' : e.type)));
          }
          KP.anim.stepEntity(e, eKey, dt);
        }

        e.x += e.vx * dt;
        e.x = KP.clamp(e.x, 12, room.width - e.w - 12);
        if (e.type === 'crow_scout') {
          var targetY = e.state === 'attack' ? p.y : e.homeY + Math.sin(game.time * 4 + e.id) * 14;
          e.y = KP.lerp(e.y, targetY, 0.06);
        } else {
          var prevEB = e.y + e.h;
          e.vy = Math.min(500, e.vy + GRAVITY * dt);
          e.y += e.vy * dt;
          for (var es = 0; es < room.solids.length; es++) {
            var eso = room.solids[es];
            if (e.x + e.w > eso.x + 2 && e.x < eso.x + eso.w - 2) {
              if (e.vy >= 0 && prevEB <= eso.y + 4 && e.y + e.h >= eso.y) {
                e.y = eso.y - e.h;
                e.vy = 0;
              }
            }
          }
          if (e.y + e.h >= 300) {
            e.y = 300 - e.h;
            e.vy = 0;
          }
        }
      }
    },

    breakCalledToken: function (game, sb, qt) {
      qt.broken = true;
      sb.queueBroken = true;
      sb.queueRespawnTimer = 4.2;
      sb.state = 'stagger';
      sb.stateTimer = 2.6;
      sb.hp -= 28;
      this.applyThappa(game, sb, 2);
      this.addBlood(game, qt.x, qt.y, 16, '#75fff2', false);
      this.addStampFx(game, qt.x, qt.y - 8, 'SERVED #' + qt.num);
      this.addPop(game, sb.x + sb.w / 2, sb.y - 18, 'QUEUE BROKEN! -28', '#75fff2', 1.15);
      KP.audio.playParry(true);
      this.hitstop(game, 0.075, 6);
      if (sb.hp <= 0) this.killTarget(game, sb, true);
    },

    updateBoss: function (game, dt) {
      var bosses = this.getActiveBosses(game);
      if (bosses.length === 0) return;
      for (var i = 0; i < bosses.length; i++) {
        this._updateOneBoss(game, bosses[i], dt);
      }
      // Bonus: simultaneous stagger on Notary Twins awards bonus seals!
      if (game.boss && game.boss2 && !game.boss.dead && !game.boss2.dead &&
          !game.boss.downed && !game.boss2.downed &&
          game.boss.state === 'stagger' && game.boss2.state === 'stagger' &&
          game.boss.dualStaggerCd <= 0) {
        game.boss.dualStaggerCd = 4.5;
        this.applyThappa(game, game.boss, 1);
        this.applyThappa(game, game.boss2, 1);
        this.addPop(game, 320, 145, 'DUAL STAGGER! +1 SEAL EACH', '#ffd46b', 1.1);
      }
    },

    _updateOneBoss: function (game, b, dt) {
      if (!b || b.dead) return;
      b.prevX = b.x;
      b.prevY = b.y;
      if (b.hitFlash > 0) b.hitFlash -= dt;
      if (b.dualStaggerCd > 0) b.dualStaggerCd -= dt;
      if (b.caughtCd > 0) b.caughtCd -= dt;

      // Notary Twin downed countdown / revive!
      if (b.isTwin && b.downed) {
        b.reviveTimer -= dt;
        if (b.reviveTimer <= 0) {
          b.downed = false;
          b.hp = Math.round(b.maxHp * 0.4);
          b.state = 'idle';
          b.stateTimer = 0.8;
          this.addPop(game, b.x + b.w / 2, b.y - 16, 'RE-NOTARIZED! 40% HP', '#ff684a', 1.1);
          KP.audio.playStamp();
        }
        return;
      }

      this.tickThappaDecay(b, dt);
      var p = game.player;
      var hpFrac = b.hp / b.maxHp;

      // Phase transitions for all 9 bosses!
      if (b.bossId === 'yaksha' && hpFrac <= 0.5 && b.phase < 2) {
        b.phase = 2;
        this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: AUDIT BARRAGE!', '#ff684a', 1.25);
        KP.audio.playDangerFlash();
      } else if (b.bossId === 'chappali' && hpFrac <= 0.5 && b.phase < 2) {
        b.phase = 2;
        this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: DOUBLE SLIPPER!', '#ff684a', 1.25);
        KP.audio.playDangerFlash();
      } else if (b.bossId === 'kaga') {
        if (hpFrac <= 0.66 && b.phase < 2) { b.phase = 2; this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: MIRROR SHADOW', '#ff684a', 1.25); KP.audio.playDangerFlash(); }
        if (hpFrac <= 0.34 && b.phase < 3) { b.phase = 3; this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 3: YOUR UPGRADES!', '#ff2436', 1.3); KP.audio.playDeathGong(); }
        if (b.phase >= 3 && !b.kagaHealed && hpFrac <= 0.2 && (game.save.upgrades.healCharges || 0) > 0) {
          b.kagaHealed = true;
          var healAmt = Math.round(b.maxHp * 0.14);
          b.hp = Math.min(b.maxHp, b.hp + healAmt);
          this.addPop(game, b.x + b.w / 2, b.y - 26, 'MIRROR HALDI +' + healAmt, '#ffd46b', 1.15);
          KP.audio.playHeal();
        }
      } else if (b.bossId === 'token_serpent' || b.bossId === 'power_lineman' || b.bossId === 'builder_bhai' || b.bossId === 'exam_invigilator' || b.bossId === 'pralaya_auditor') {
        if (hpFrac <= 0.66 && b.phase < 2) {
          b.phase = 2;
          this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2 ESCALATION!', '#ff684a', 1.2);
          KP.audio.playDangerFlash();
        }
        if (hpFrac <= 0.33 && b.phase < 3) {
          b.phase = 3;
          this.addPop(game, b.x + b.w / 2, b.y - 16, b.bossId === 'exam_invigilator' ? 'LAST 5 MINUTES!' : 'PHASE 3: FINAL NOTICE!', '#ff2436', 1.28);
          KP.audio.playDeathGong();
          if (b.bossId === 'pralaya_auditor') this.addInkDebt(game, 1, 'FINAL AUDIT DEBT +1');
        }
      } else if (b.bossId === 'notary_twins') {
        var otherTwin = b === game.boss ? game.boss2 : game.boss;
        var comb = otherTwin ? ((b.hp + otherTwin.hp) / (b.maxHp + otherTwin.maxHp)) : hpFrac;
        if (otherTwin && otherTwin.downed) b.phase = 3;
        else if (comb <= 0.6 && b.phase < 2) {
          b.phase = 2;
          this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: CROSS-STAMP!', '#ff684a', 1.2);
          KP.audio.playDangerFlash();
        }
      }

      // Unique per-frame boss mechanics!
      if (b.bossId === 'token_serpent') {
        for (var qk = 0; qk < b.queueTokens.length; qk++) {
          var tok = b.queueTokens[qk];
          if (tok.hitFlash > 0) tok.hitFlash -= dt;
          tok.y = 228 + Math.sin(game.time * 2.4 + qk * 1.1) * 18;
        }
        if (b.queueBroken) {
          b.queueRespawnTimer -= dt;
          if (b.queueRespawnTimer <= 0) {
            this.resetQueueTokens(b, b.phase >= 3 ? 5 : 4);
            this.addPop(game, 320, 126, 'NEW QUEUE! NOW SERVING #' + b.targetToken, '#ffd46b', 1.05);
          }
        }
      } else if (b.bossId === 'power_lineman') {
        if (b.flickerTimer > 0) b.flickerTimer = Math.max(0, b.flickerTimer - dt);
        b.blackoutTimer -= dt;
        if (b.blackoutTimer <= 0) {
          b.blackout = !b.blackout;
          b.blackoutTimer = b.blackout ? (5.8 + b.phase * 0.9) : Math.max(3.6, 6.2 - b.phase * 0.6);
          if (b.blackout) {
            this.addPop(game, 320, 128, 'POWER CUT! PARRY BY GLINT & SOUND', '#75fff2', 1.05);
            if (KP.audio.playLinemanCue) KP.audio.playLinemanCue(true);
          } else {
            this.addPop(game, 320, 128, 'POWER RESTORED', '#ffe082', 1.0);
          }
        }
      } else if (b.bossId === 'builder_bhai') {
        var room = game.room;
        if (b.demoWarnTimer > 0) {
          b.demoWarnTimer -= dt;
          if (b.demoWarnTimer <= 0 && b.demoTargetSlab >= 0) {
            for (var si = room.solids.length - 1; si >= 0; si--) {
              var sld = room.solids[si];
              if (sld.breakable && sld.slabId === b.demoTargetSlab) {
                room.solids.splice(si, 1);
                this.addBlood(game, sld.x + sld.w / 2, sld.y, 24, '#8f7d60', true);
                this.addStampFx(game, sld.x + sld.w / 2, sld.y - 6, 'DEMOLISHED!');
                game.shake = 10;
                if (KP.audio.playDemolish) KP.audio.playDemolish();
                // Spawn falling concrete chunks!
                for (var dr = 0; dr < 3; dr++) {
                  game.projectiles.push({
                    kind: 'rubble', fromEnemy: true, owner: b,
                    x: sld.x + 16 + dr * 32, y: sld.y,
                    w: 14, h: 12, vx: (dr - 1) * 32, vy: 85,
                    dmg: 14, unparryable: true, life: 2.0
                  });
                }
                break;
              }
            }
            b.demoTargetSlab = -1;
          }
        }
        var breakCount = room.solids.filter(function (s) { return s.breakable; }).length;
        if (breakCount <= 1) {
          b.rebuildTimer += dt;
          if (b.rebuildTimer >= 10.0) {
            b.rebuildTimer = 0;
            room.solids.push({ x: 96, y: 236, w: 104, h: 12, breakable: true, slabId: 0, label: 'TEMP SLAB' });
            room.solids.push({ x: 440, y: 236, w: 104, h: 12, breakable: true, slabId: 2, label: 'TEMP SLAB' });
            this.addPop(game, 320, 150, 'TENDER PASSED: SLABS REBUILT!', '#ffd46b', 1.05);
          }
        } else {
          b.rebuildTimer = 0;
        }
      } else if (b.bossId === 'exam_invigilator') {
        b.gazeTimer -= dt;
        if (b.gazeTimer <= 0) {
          b.lookingAway = !b.lookingAway;
          b.gazeTimer = b.lookingAway
            ? Math.max(1.8, 2.7 - b.phase * 0.25)
            : Math.max(1.9, 3.0 - b.phase * 0.3);
          this.addPop(game, b.x + b.w / 2, b.y - 20, b.lookingAway ? 'LOOKING AWAY — STRIKE!' : 'WATCHING!', b.lookingAway ? '#9cf0bd' : '#ff684a', 1.0);
          KP.audio.playMenuMove();
        }
      } else if (b.bossId === 'pralaya_auditor') {
        b.siphonTimer -= dt;
        if (b.siphonTimer <= 0) {
          b.siphonTimer = Math.max(4.0, 6.2 - b.phase * 0.7);
          if (b.termite || b.thappa >= 3) {
            b.thappa = Math.max(0, b.thappa - 1);
            if (b.thappa === 0) b.termite = false;
            this.addInkDebt(game, 1, 'SEAL BACKDATED TO YOU!');
            KP.audio.playStamp();
          }
        }
      }

      var dx = (p.x + p.w / 2) - (b.x + b.w / 2);
      if (b.state !== 'attack' && b.state !== 'stagger' && b.bossId !== 'exam_invigilator') {
        b.facing = dx >= 0 ? 1 : -1;
      } else if (b.bossId === 'exam_invigilator' && b.state !== 'attack' && b.state !== 'stagger') {
        // Face toward player when watching; turn back to board when lookingAway!
        var toward = dx >= 0 ? 1 : -1;
        b.facing = b.lookingAway ? -toward : toward;
      }

      if (b.state === 'stagger' || b.state === 'guard') {
        b.stateTimer -= dt;
        b.vx *= 0.85;
        if (b.stateTimer <= 0) b.state = 'idle';
      } else if (b.state === 'idle') {
        b.vx = Math.abs(dx) > (b.bossId === 'exam_invigilator' ? 140 : 95) ? (dx >= 0 ? 1 : -1) * (b.phase >= 2 ? 78 : 56) : 0;
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
          if (b.bossId === 'kaga' && b.phase >= 3 && (game.save.upgrades.parryWindow || 0) > 0 && Math.random() < 0.35) {
            b.state = 'guard';
            b.stateTimer = 0.6;
          } else {
            b.state = 'windup';
            b.attackHit = false;
            b.moveIdx = (b.moveIdx + 1) % 3;
            b.unparryable = (b.moveIdx === 2);
            var bWarnExtra = (b.unparryable && (game.save.upgrades.chainSense || 0) > 0) ? 0.12 : 0;
            b.stateTimer = (b.unparryable ? 0.66 : 0.54) + bWarnExtra;
            if (b.bossId === 'power_lineman' && KP.audio.playLinemanCue) {
              KP.audio.playLinemanCue(b.unparryable);
            } else if (b.unparryable) {
              KP.audio.playDangerFlash();
            }
            if (b.bossId === 'builder_bhai' && b.moveIdx === 2 && b.demoWarnTimer <= 0) {
              var slabs = game.room.solids.filter(function (s) { return s.breakable; });
              if (slabs.length > 0) {
                var target = slabs[Math.floor(Math.random() * slabs.length)];
                b.demoTargetSlab = target.slabId;
                b.demoWarnTimer = 1.45;
                this.addPop(game, target.x + target.w / 2, target.y - 16, 'DEMOLITION!', '#ff4d5a', 1.15);
              }
            }
          }
        }
      } else if (b.state === 'windup') {
        b.vx *= 0.72;
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
          b.state = 'attack';
          b.stateTimer = 0.28;
          this.fireBossAttack(game, b);
        }
      } else if (b.state === 'attack') {
        b.stateTimer -= dt;
        if (!b.attackHit && KP.aabb({ x: b.x - 10, y: b.y, w: b.w + 20, h: b.h }, p)) {
          b.attackHit = true;
          this.damagePlayer(game, b.dmg, b.x + b.w / 2, b.unparryable, b);
        }
        if (b.stateTimer <= 0) {
          b.state = 'recover';
          b.stateTimer = Math.max(0.65, 1.1 - b.phase * 0.14);
        }
      } else if (b.state === 'recover') {
        b.vx *= 0.82;
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = Math.max(0.7, 1.15 - b.phase * 0.14);
        }
      }

      b.x += b.vx * dt;
      b.x = KP.clamp(b.x, 40, 600 - b.w);
      b.vy = Math.min(500, b.vy + GRAVITY * dt);
      b.y += b.vy * dt;
      if (b.y + b.h >= 300) {
        b.y = 300 - b.h;
        b.vy = 0;
      }
      if (KP.anim) {
        var bKey = b.state === 'attack' || b.state === 'windup' ? ('boss_' + b.bossId + '_attack') : ('boss_' + b.bossId);
        KP.anim.stepEntity(b, bKey, dt);
      }
    },

    fireBossAttack: function (game, b) {
      var bx = b.x + b.w / 2;
      if (b.bossId === 'yaksha') {
        if (b.moveIdx === 2) {
          // Red-flash stamp slam shockwave!
          this.addStampFx(game, bx, 286, 'STAMPED!');
          game.shake = 8;
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx - 10, y: 274, w: 22, h: 26, vx: -200, vy: 0, dmg: 20, unparryable: true, life: 1.8 });
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx - 10, y: 274, w: 22, h: 26, vx: 200, vy: 0, dmg: 20, unparryable: true, life: 1.8 });
          KP.audio.playDetonate(2);
        } else if (b.phase >= 2 && b.moveIdx === 1) {
          // Parryable stamp-missile barrage
          for (var s = -1; s <= 1; s++) {
            game.projectiles.push({ kind: 'stamp', fromEnemy: true, owner: b, x: bx, y: b.y + 38 + s * 16, w: 16, h: 10, vx: b.facing * (215 + Math.abs(s) * 20), vy: 0, dmg: 16, unparryable: false, life: 2.2 });
          }
          KP.audio.playStamp();
        } else {
          b.vx = b.facing * 260;
          KP.audio.playSwing(2);
        }
      } else if (b.bossId === 'chappali') {
        if (b.moveIdx === 2) {
          // Red-flash rejected-appeal shockwave (must jump!)
          this.addPop(game, bx, b.y - 10, 'APPEAL REJECTED!', '#ff5964', 1.0);
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 28, h: 28, vx: -225, vy: 0, dmg: 20, unparryable: true, life: 2.0 });
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 28, h: 28, vx: 225, vy: 0, dmg: 20, unparryable: true, life: 2.0 });
          KP.audio.playDangerFlash();
        } else {
          // Flying slipper volley (double in phase 2!)
          var n = b.phase >= 2 ? 2 : 1;
          for (var c = 0; c < n; c++) {
            game.projectiles.push({ kind: 'chappal', fromEnemy: true, owner: b, x: bx, y: b.y + 28 + c * 24, w: 16, h: 8, vx: b.facing * (240 + c * 40), vy: 0, dmg: 15, unparryable: false, life: 2.4 });
          }
          KP.audio.playSwing(0);
        }
      } else if (b.bossId === 'kaga') {
        var dashBoost = (b.phase >= 3 && (game.save.upgrades.dashCd || 0) > 0) ? 75 : 0;
        var senseLeap = (b.phase >= 3 && (game.save.upgrades.shadowSense || 0) > 0) ? -140 : 0;
        if (b.moveIdx === 2) {
          this.addStampFx(game, bx + b.facing * 45, 250, 'AUDIT!');
          b.vx = b.facing * (290 + dashBoost);
          if (senseLeap) b.vy = senseLeap;
          if (b.phase >= 3 && (game.save.upgrades.detonateDmg || 0) > 0) {
            game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 22, h: 28, vx: b.facing * 265, vy: 0, dmg: 24, unparryable: true, life: 2.0 });
          }
          KP.audio.playDetonate(3);
        } else {
          var count = b.phase >= 3 ? 3 : (b.phase >= 2 ? 2 : 1);
          if ((game.save.upgrades.tikaCap || 0) > 0 && b.phase >= 3) count++;
          for (var f = 0; f < count; f++) {
            game.projectiles.push({ kind: 'feather', fromEnemy: true, owner: b, x: bx, y: b.y + 24 + f * 16, w: 14, h: 8, vx: b.facing * (235 + f * 22), vy: 0, dmg: 16, unparryable: false, life: 2.4 });
          }
          b.vx = b.facing * (185 + dashBoost * 0.5);
          KP.audio.playSwing(1);
        }
      } else if (b.bossId === 'token_serpent') {
        if (b.moveIdx === 2) {
          this.addStampFx(game, bx, 286, 'QUEUE JUMP!');
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx - 10, y: 274, w: 22, h: 26, vx: -195, vy: 0, dmg: 18, unparryable: true, life: 1.9 });
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx - 10, y: 274, w: 22, h: 26, vx: 195, vy: 0, dmg: 18, unparryable: true, life: 1.9 });
          KP.audio.playDetonate(2);
        } else {
          var tc = b.phase >= 2 ? 2 : 1;
          for (var tk = 0; tk < tc; tk++) {
            game.projectiles.push({ kind: 'token', fromEnemy: true, owner: b, x: bx, y: b.y + 22 + tk * 20, w: 14, h: 10, vx: b.facing * (215 + tk * 25), vy: 0, dmg: 14, unparryable: false, life: 2.3 });
          }
          b.vx = b.facing * 170;
          KP.audio.playStamp();
        }
      } else if (b.bossId === 'notary_twins') {
        if (b.moveIdx === 2) {
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 274, w: 22, h: 26, vx: b.facing * 210, vy: 0, dmg: 18, unparryable: true, life: 1.8 });
          KP.audio.playDangerFlash();
        } else {
          game.projectiles.push({ kind: 'stamp', fromEnemy: true, owner: b, x: bx, y: b.y + 34, w: 15, h: 10, vx: b.facing * (b.phase >= 2 ? 245 : 210), vy: 0, dmg: 15, unparryable: false, life: 2.2 });
          b.vx = b.facing * (b.phase >= 3 ? 250 : 190);
          KP.audio.playSwing(1);
        }
      } else if (b.bossId === 'power_lineman') {
        if (b.moveIdx === 2) {
          this.addStampFx(game, bx, 286, 'HIGH VOLT!');
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx - 10, y: 274, w: 24, h: 26, vx: -205, vy: 0, dmg: 20, unparryable: true, life: 1.8 });
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx - 10, y: 274, w: 24, h: 26, vx: 205, vy: 0, dmg: 20, unparryable: true, life: 1.8 });
          KP.audio.playDemolish();
        } else {
          var sc = b.phase >= 2 ? 2 : 1;
          for (var sp = 0; sp < sc; sp++) {
            game.projectiles.push({ kind: 'spark', fromEnemy: true, owner: b, x: bx, y: b.y + 28 + sp * 18, w: 14, h: 10, vx: b.facing * (245 + sp * 28), vy: 0, dmg: 16, unparryable: false, life: 2.2 });
          }
          b.vx = b.facing * 235;
          if (KP.audio.playLinemanCue) KP.audio.playLinemanCue(false);
        }
      } else if (b.bossId === 'builder_bhai') {
        if (b.moveIdx === 2) {
          this.addStampFx(game, bx, 286, 'BULLDOZE!');
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 26, h: 28, vx: -200, vy: 0, dmg: 20, unparryable: true, life: 1.9 });
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 26, h: 28, vx: 200, vy: 0, dmg: 20, unparryable: true, life: 1.9 });
          KP.audio.playDemolish();
        } else {
          var bc = b.phase >= 3 ? 2 : 1;
          for (var br = 0; br < bc; br++) {
            game.projectiles.push({ kind: 'brick', fromEnemy: true, owner: b, x: bx, y: b.y + 26 + br * 20, w: 16, h: 9, vx: b.facing * (220 + br * 30), vy: 0, dmg: 16, unparryable: false, life: 2.2 });
          }
          b.vx = b.facing * 205;
          KP.audio.playSwing(2);
        }
      } else if (b.bossId === 'exam_invigilator') {
        if (b.moveIdx === 2) {
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 274, w: 24, h: 26, vx: b.facing * 220, vy: 0, dmg: 18, unparryable: true, life: 1.8 });
          KP.audio.playDangerFlash();
        } else {
          game.projectiles.push({ kind: 'chalk', fromEnemy: true, owner: b, x: bx, y: b.y + 30, w: 12, h: 6, vx: b.facing * (245 + b.phase * 15), vy: 0, dmg: 14, unparryable: false, life: 2.2 });
          KP.audio.playSwing(0);
        }
      } else if (b.bossId === 'pralaya_auditor') {
        if (b.moveIdx === 2) {
          this.addStampFx(game, bx, 284, 'AUDIT!');
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 24, h: 28, vx: -225, vy: 0, dmg: 22, unparryable: true, life: 2.0 });
          game.projectiles.push({ kind: 'shock', fromEnemy: true, owner: b, x: bx, y: 272, w: 24, h: 28, vx: 225, vy: 0, dmg: 22, unparryable: true, life: 2.0 });
          KP.audio.playDetonate(3);
        } else {
          var dc = b.phase >= 2 ? 2 : 1;
          for (var di = 0; di < dc; di++) {
            game.projectiles.push({ kind: 'debt', fromEnemy: true, owner: b, x: bx, y: b.y + 24 + di * 22, w: 14, h: 14, vx: b.facing * (230 + di * 26), vy: 0, dmg: 16, unparryable: false, life: 2.4 });
          }
          b.vx = b.facing * 205;
          KP.audio.playSwing(1);
        }
      }
    },

    updateProjectiles: function (game, dt, room) {
      if (game.projectiles.length > MAX_PROJECTILES) {
        game.projectiles.splice(0, game.projectiles.length - MAX_PROJECTILES);
      }
      var p = game.player;
      for (var i = game.projectiles.length - 1; i >= 0; i--) {
        var pr = game.projectiles[i];
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.life -= dt;
        if (pr.life <= 0 || pr.x < -30 || pr.x > room.width + 30) {
          game.projectiles.splice(i, 1);
          continue;
        }
        if (pr.fromEnemy) {
          if (KP.aabb(pr, p)) {
            if (!pr.unparryable && p.parryActive > 0) {
              // Reflect projectile back at the sender!
              pr.fromEnemy = false;
              pr.vx = -pr.vx * 1.4;
              pr.dmg = Math.round(pr.dmg * 2.2);
              game.save.stats.parries++;
              this.hitstop(game, 0.065, 5);
              KP.audio.playParry(true);
              this.addPop(game, pr.x, pr.y - 10, 'REFLECT!', '#75fff2', 1.15);
            } else {
              this.damagePlayer(game, pr.dmg, pr.x, pr.unparryable, pr.owner);
              game.projectiles.splice(i, 1);
            }
          }
        } else {
          // Reflected projectile hits enemies or ANY active boss (incl. Notary Twins & Token Serpent's called token)!
          var hit = false;
          if (game.boss && !game.boss.dead && game.boss.bossId === 'token_serpent' && !game.boss.queueBroken) {
            for (var rq = 0; rq < game.boss.queueTokens.length; rq++) {
              var rqt = game.boss.queueTokens[rq];
              if (!rqt.broken && rqt.num === game.boss.targetToken &&
                  KP.aabb(pr, { x: rqt.x - rqt.w / 2, y: rqt.y - rqt.h / 2, w: rqt.w, h: rqt.h })) {
                this.breakCalledToken(game, game.boss, rqt);
                hit = true;
                break;
              }
            }
          }
          var pBosses = this.getActiveBosses(game);
          for (var pb = 0; !hit && pb < pBosses.length; pb++) {
            var rb = pBosses[pb];
            if (rb.downed || !KP.aabb(pr, rb)) continue;
            rb.hp -= pr.dmg;
            rb.hitFlash = 0.14;
            this.applyThappa(game, rb, 2);
            this.addBlood(game, pr.x, pr.y, 12, '#cf1d2f', true);
            this.addPop(game, rb.x + rb.w / 2, rb.y - 10, '-' + pr.dmg, '#75fff2', 1.2);
            KP.audio.playHit(true);
            if (rb.hp <= 0) this.killTarget(game, rb, true);
            hit = true;
          }
          for (var e = 0; !hit && e < game.enemies.length; e++) {
            var en = game.enemies[e];
            if (!en.dead && KP.aabb(pr, en)) {
              en.hp -= pr.dmg;
              en.hitFlash = 0.14;
              this.applyThappa(game, en, 2);
              this.addBlood(game, pr.x, pr.y, 10, '#cf1d2f', false);
              if (en.hp <= 0) this.killTarget(game, en, false);
              hit = true;
            }
          }
          if (hit) game.projectiles.splice(i, 1);
        }
      }
    }
  };

  KP.combat = Combat;
})(window.KP);
