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
        attackHitIds: {},
        attackDur: 0.16,
        animKey: 'jhingur_idle',
        animTime: 0,
        hitFlash: 0
      };
    },

    spawnEnemy: function (def, age) {
      var agedScale = age >= 100 ? 1.55 : (age >= 60 ? 1.32 : (age >= 30 ? 1.15 : 1.0));
      var baseHp = {
        traffic_cop: 68,
        stamp_clerk: 84,
        vetal: 58,
        auntie: 72,
        crow_scout: 48,
        shadow_echo: 90
      }[def.type] || 65;

      var size = {
        traffic_cop: { w: 22, h: 42 },
        stamp_clerk: { w: 24, h: 36 },
        vetal: { w: 20, h: 34 },
        auntie: { w: 22, h: 40 },
        crow_scout: { w: 24, h: 24 },
        shadow_echo: { w: 20, h: 34 }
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
        hp: Math.round(baseHp * agedScale),
        maxHp: Math.round(baseHp * agedScale),
        dmg: Math.round((def.type === 'stamp_clerk' ? 20 : 14) * agedScale),
        karma: Math.round((def.type === 'shadow_echo' ? Math.max(25, def.corpseKarma || 0) : (def.type === 'stamp_clerk' ? 38 : 28))),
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

    spawnBoss: function (bossId, age) {
      var agedScale = age >= 100 ? 1.25 : 1.0;
      var cfg = {
        yaksha: { w: 48, h: 86, hp: 380, dmg: 22, x: 460, y: 214 },
        chappali: { w: 46, h: 80, hp: 430, dmg: 20, x: 470, y: 220 },
        kaga: { w: 42, h: 84, hp: 520, dmg: 24, x: 480, y: 216 }
      }[bossId];
      return {
        bossId: bossId,
        name: KP.BOSS_NAMES[bossId],
        x: cfg.x, y: cfg.y, w: cfg.w, h: cfg.h,
        prevX: cfg.x, prevY: cfg.y,
        vx: 0, vy: 0,
        facing: -1,
        hp: Math.round(cfg.hp * agedScale),
        maxHp: Math.round(cfg.hp * agedScale),
        dmg: cfg.dmg,
        phase: 1,
        thappa: 0,
        thappaAge: 0,
        termite: false,
        kagaHealed: false,
        state: 'idle', // idle | windup | attack | recover | stagger | guard
        stateTimer: 0.9,
        moveIdx: 0,
        unparryable: false,
        attackHit: false,
        animKey: 'boss_' + bossId,
        animTime: 0,
        hitFlash: 0,
        dead: false,
        finishTimer: 0
      };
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
      if (game.boss && !game.boss.dead && game.boss.thappa > 0 &&
          KP.dist(p.x + p.w / 2, p.y, game.boss.x + game.boss.w / 2, game.boss.y) < 250) {
        targets.push({ obj: game.boss, isBoss: true });
      }
      return targets;
    },

    canDetonate: function (game) {
      return this.getDetonateTargets(game).length > 0;
    },

    detonateAll: function (game) {
      var p = game.player;
      var targets = this.getDetonateTargets(game);
      if (targets.length === 0) {
        // BACKDATED INK mechanic: whiffing CANCELLED stamps +1 year onto your overdue file!
        game.adjustAge(1, 'BACKDATED +1 YR');
        this.addPop(game, p.x + p.w / 2, p.y - 12, 'NO SEAL (+1 YR!)', '#ff7d6b', 0.9);
        KP.audio.playStamp();
        return false;
      }

      var maxT = KP.calcMaxThappa(game.save);
      var mult = 1 + (game.save.upgrades.detonateDmg || 0) * 0.30;
      var maxStacks = 0;
      var rewound = false;
      for (var k = 0; k < targets.length; k++) {
        var t = targets[k].obj;
        var s = t.thappa;
        var wasTermite = !!t.termite;
        if (s > maxStacks) maxStacks = s;
        var dmg = Math.round((20 * s + s * s * 3) * mult * (wasTermite ? 1.35 : 1.0));
        t.hp -= dmg;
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
        this.addBlood(game, tx, ty, 16 + s * 4, wasTermite ? '#d9a44a' : '#e62235', true);
        this.addStampFx(game, tx, ty - 8, wasTermite ? 'DEEMAK!' : (s >= 4 ? 'REJECTED!' : 'CANCELLED'));
        this.addPop(game, tx, t.y - 14, '-' + dmg, wasTermite ? '#ffd46b' : '#ff5964', 1.2);
        if (wasTermite) {
          game.addKarma(15);
          this.addPop(game, tx, t.y - 28, 'FILE SHARD +15', '#a8e8e0', 0.85);
        }
        if (s >= maxT && !rewound) {
          rewound = true;
          game.adjustAge(-1, 'INK REWOUND -1 YR!');
        }
        if (t.hp <= 0) {
          this.killTarget(game, t, targets[k].isBoss);
        }
      }
      game.save.stats.detonations++;
      this.hitstop(game, 0.088, 9);
      KP.audio.playDetonate(maxStacks);
      return true;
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
        // Sparks
        this.addBlood(game, p.x + p.w / 2 + p.facing * 12, p.y + 14, 12, '#fff5a6', false);

        if (attackerObj) {
          this.applyThappa(game, attackerObj, perfect ? 2 : 1);
          attackerObj.state = 'stagger';
          attackerObj.stateTimer = attackerObj.bossId ? 1.15 : 1.3;
          attackerObj.vx = -KP.sign(p.x - attackerObj.x) * 110;
          if (game.save.equippedTotkas.indexOf('nimbu_mirchi') >= 0) {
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
      p.vx = KP.sign(p.x - (srcX || p.x - p.facing)) * 165;
      p.vy = -125;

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
        p.state = 'dash';
        p.stateTimer = 0.19;
        p.dashCd = KP.calcDashCooldown(save);
        p.invuln = Math.max(p.invuln, 0.22);
        var ddir = Math.abs(inp.moveX) > 0.2 ? KP.sign(inp.moveX) : p.facing;
        p.facing = ddir;
        p.vx = ddir * DASH_SPEED;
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
        var healAmt = Math.round(p.maxHp * 0.45);
        p.hp = Math.min(p.maxHp, p.hp + healAmt);
        p.vx = 0;
        KP.audio.playHeal();
        this.addPop(game, p.x + p.w / 2, p.y - 16, '+' + healAmt + ' HALDI', '#ffe066', 1.0);
      } else if (inp.hasBuffer('attack') && p.state === 'idle') {
        inp.consumeBuffer('attack');
        p.state = 'attack';
        p.comboStep = p.comboWindow > 0 ? (p.comboStep + 1) % 3 : 0;
        p.comboWindow = 0.56;
        p.attackDur = p.comboStep === 2 ? 0.24 : 0.17;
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

        for (var e = 0; e < game.enemies.length; e++) {
          var en = game.enemies[e];
          if (en.dead || p.attackHitIds[en.id]) continue;
          if (KP.aabb(hb, en)) {
            p.attackHitIds[en.id] = true;
            // Parry-Echo / Kaga guard stance deflects frontal melee hits!
            if (en.state === 'guard' && KP.sign(en.facing) !== KP.sign(p.facing)) {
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
            this.applyThappa(game, en, 1);
            this.addBlood(game, en.x + en.w / 2, en.y + en.h / 2, p.comboStep === 2 ? 10 : 6, '#cf1d2f', p.comboStep === 2);
            this.addPop(game, en.x + en.w / 2, en.y - 6, p.comboStep === 2 ? 'THAK!' : String(dmg), '#fff2b2', p.comboStep === 2 ? 1.05 : 0.85);
            this.hitstop(game, p.comboStep === 2 ? 0.055 : 0.032, p.comboStep === 2 ? 4 : 2);
            KP.audio.playHit(p.comboStep === 2);
            if (en.hp <= 0) this.killTarget(game, en, false);
          }
        }

        if (game.boss && !game.boss.dead && !p.attackHitIds.boss && KP.aabb(hb, game.boss)) {
          p.attackHitIds.boss = true;
          if (game.boss.state === 'guard' && KP.sign(game.boss.facing) !== KP.sign(p.facing)) {
            game.boss.state = 'attack';
            game.boss.stateTimer = 0.24;
            game.boss.attackHit = false;
            KP.audio.playParry(false);
            this.addPop(game, game.boss.x + game.boss.w / 2, game.boss.y - 10, 'GUARDED!', '#ffd46b', 1.0);
          } else {
            game.boss.hp -= dmg;
            game.boss.hitFlash = 0.1;
            this.applyThappa(game, game.boss, 1);
            this.addBlood(game, game.boss.x + game.boss.w / 2, game.boss.y + game.boss.h / 2, 8, '#cf1d2f', p.comboStep === 2);
            this.addPop(game, game.boss.x + game.boss.w / 2, game.boss.y - 8, String(dmg), '#ffe082', 0.95);
            this.hitstop(game, p.comboStep === 2 ? 0.045 : 0.025, 3);
            KP.audio.playHit(p.comboStep === 2);
            if (game.boss.hp <= 0) this.killTarget(game, game.boss, true);
          }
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
                  var canRed = (e.type === 'stamp_clerk' || e.type === 'traffic_cop');
                  e.unparryable = canRed && Math.random() < 0.36;
                  e.stateTimer = e.unparryable ? 0.56 : (e.type === 'vetal' ? 0.5 : (e.type === 'shadow_echo' && e.echoMode === 'rush' ? 0.36 : 0.46));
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

    updateBoss: function (game, dt) {
      var b = game.boss;
      if (!b || b.dead) return;
      b.prevX = b.x;
      b.prevY = b.y;
      this.tickThappaDecay(b, dt);
      var p = game.player;
      if (b.hitFlash > 0) b.hitFlash -= dt;

      var hpFrac = b.hp / b.maxHp;
      if (b.bossId === 'yaksha' && hpFrac <= 0.5 && b.phase < 2) {
        b.phase = 2;
        this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: AUDIT BARRAGE!', '#ff684a', 1.25);
        KP.audio.playDangerFlash();
      } else if (b.bossId === 'chappali' && hpFrac <= 0.5 && b.phase < 2) {
        b.phase = 2;
        this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: DOUBLE SLIPPER!', '#ff684a', 1.25);
        KP.audio.playDangerFlash();
      } else if (b.bossId === 'kaga') {
        if (hpFrac <= 0.66 && b.phase < 2) {
          b.phase = 2;
          this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 2: MIRROR SHADOW', '#ff684a', 1.25);
          KP.audio.playDangerFlash();
        }
        if (hpFrac <= 0.34 && b.phase < 3) {
          b.phase = 3;
          this.addPop(game, b.x + b.w / 2, b.y - 16, 'PHASE 3: YOUR UPGRADES!', '#ff2436', 1.3);
          KP.audio.playDeathGong();
        }
        // Kaga mirrors healCharges upgrade once at <= 20% HP!
        if (b.phase >= 3 && !b.kagaHealed && hpFrac <= 0.2 && (game.save.upgrades.healCharges || 0) > 0) {
          b.kagaHealed = true;
          var healAmt = Math.round(b.maxHp * 0.14);
          b.hp = Math.min(b.maxHp, b.hp + healAmt);
          this.addPop(game, b.x + b.w / 2, b.y - 26, 'MIRROR HALDI +' + healAmt, '#ffd46b', 1.15);
          KP.audio.playHeal();
        }
      }

      var dx = (p.x + p.w / 2) - (b.x + b.w / 2);
      if (b.state !== 'attack' && b.state !== 'stagger') {
        b.facing = dx >= 0 ? 1 : -1;
      }

      if (b.state === 'stagger' || b.state === 'guard') {
        b.stateTimer -= dt;
        b.vx *= 0.85;
        if (b.stateTimer <= 0) b.state = 'idle';
      } else if (b.state === 'idle') {
        b.vx = Math.abs(dx) > 95 ? b.facing * (b.phase >= 2 ? 78 : 56) : 0;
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
            b.stateTimer = b.unparryable ? 0.62 : 0.48;
            if (b.unparryable) KP.audio.playDangerFlash();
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
          b.stateTimer = Math.max(0.45, 0.9 - b.phase * 0.14);
        }
      } else if (b.state === 'recover') {
        b.vx *= 0.82;
        b.stateTimer -= dt;
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = Math.max(0.55, 0.95 - b.phase * 0.15);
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
          // Reflected projectile hits enemies or boss!
          var hit = false;
          if (game.boss && !game.boss.dead && KP.aabb(pr, game.boss)) {
            game.boss.hp -= pr.dmg;
            game.boss.hitFlash = 0.14;
            this.applyThappa(game, game.boss, 2);
            this.addBlood(game, pr.x, pr.y, 12, '#cf1d2f', true);
            this.addPop(game, game.boss.x + game.boss.w / 2, game.boss.y - 10, '-' + pr.dmg, '#75fff2', 1.2);
            KP.audio.playHit(true);
            if (game.boss.hp <= 0) this.killTarget(game, game.boss, true);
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
