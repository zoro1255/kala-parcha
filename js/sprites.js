/* KALA PARCHA - Unified dark side-view pixel-art sprite renderer + CC0 PNG sheet integration */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  // Shared dark side-view pixel palette (harmonized with Martial Hero 2 & GothicVania stone tones)
  var INK = '#0e0a14';
  var PAPER = '#efe2c6';
  var VERM = '#c8282b';
  var BRASS = '#c9953b';
  var BRASS_LT = '#e5be6a';
  var RUST = '#9c3e2c';
  var RUST_DK = '#66241b';
  var INDIGO = '#283554';
  var INDIGO_DK = '#182036';
  var KHADI = '#c9bca3';
  var KHADI_DK = '#998971';
  var SKIN = '#ba744b';
  var SKIN_DK = '#824729';
  var ASURA = '#496966';
  var ASURA_DK = '#2d4242';
  var OCHRE = '#9e895c';
  var OCHRE_DK = '#6e5e3d';
  var GLINT = '#f7f3e6';

  KP.PAL = {
    INK: INK, PAPER: PAPER, VERM: VERM, BRASS: BRASS, BRASS_LT: BRASS_LT,
    RUST: RUST, RUST_DK: RUST_DK, INDIGO: INDIGO, INDIGO_DK: INDIGO_DK,
    KHADI: KHADI, KHADI_DK: KHADI_DK, SKIN: SKIN, SKIN_DK: SKIN_DK,
    ASURA: ASURA, ASURA_DK: ASURA_DK, OCHRE: OCHRE, OCHRE_DK: OCHRE_DK, GLINT: GLINT
  };

  function px(ctx, x, y, w, h, fill, outline) {
    ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    if (outline) {
      ctx.fillStyle = outline;
      var rx = Math.round(x), ry = Math.round(y), rw = Math.round(w), rh = Math.round(h);
      ctx.fillRect(rx - 1, ry, 1, rh);
      ctx.fillRect(rx + rw, ry, 1, rh);
      ctx.fillRect(rx, ry - 1, rw, 1);
      ctx.fillRect(rx, ry + rh, rw, 1);
    }
  }

  function softShadow(ctx, cx, by, rx) {
    ctx.fillStyle = 'rgba(10, 6, 16, 0.5)';
    ctx.fillRect(Math.round(cx - rx), Math.round(by - 2), Math.round(rx * 2), 4);
  }

  function wobbleLine(ctx, x1, y1, x2, y2) {
    ctx.moveTo(Math.round(x1), Math.round(y1));
    ctx.lineTo(Math.round(x2), Math.round(y2));
  }
  function wobbleRectPath(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    ctx.closePath();
  }
  function hatch(ctx, x, y, w, h, step, color, alpha) {
    if (w <= 0 || h <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha !== undefined ? alpha : 0.2;
    ctx.fillStyle = color || INK;
    for (var py = Math.round(y); py < y + h; py += 4) {
      for (var pxX = Math.round(x) + ((py / 4) % 2) * 4; pxX < x + w; pxX += (step || 8)) {
        ctx.fillRect(pxX, py, 2, 1);
      }
    }
    ctx.restore();
  }

  KP.ink = { wobbleLine: wobbleLine, wobbleRectPath: wobbleRectPath, hatch: hatch, softShadow: softShadow };

  function drawStolenShadowVoid(ctx, cx, by, t) {
    var pulse = Math.floor(t * 4) % 2 === 0;
    ctx.fillStyle = pulse ? 'rgba(239,226,198,0.22)' : 'rgba(239,226,198,0.14)';
    ctx.fillRect(Math.round(cx - 9), Math.round(by - 1), 18, 2);
    ctx.fillStyle = 'rgba(200,40,43,0.65)';
    ctx.fillRect(Math.round(cx - 10), Math.round(by - 1), 1, 1);
    ctx.fillRect(Math.round(cx + 9), Math.round(by - 1), 1, 1);
  }

  var Sprites = {
    // Earth Schoolboy form (Cutscene Scenes 1-4, crisp pixel art!)
    drawSchoolboy: function (ctx, cx, by, facing, pose, t, hasShadow) {
      if (KP.anim && KP.anim.draw(ctx, 'jhingur_school', t * 8, cx, by, 0.5, facing)) return;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(cx), Math.round(by));
      ctx.scale(facing, 1);

      if (hasShadow) softShadow(ctx, 0, 0, 12);
      else drawStolenShadowVoid(ctx, 0, 0, t);

      var run = pose === 'run' ? Math.round(Math.sin(t * 18) * 5) : 0;
      var bob = pose === 'run' ? -Math.abs(Math.round(Math.sin(t * 18) * 2)) : (pose === 'drink' ? 6 : 0);

      // Legs + white school shoes
      px(ctx, -4 - run, -12 + bob, 4, 10, SKIN_DK, INK);
      px(ctx, 1 + run, -12 + bob, 4, 10, SKIN, INK);
      px(ctx, -5 - run, -3, 6, 3, PAPER, INK);
      px(ctx, 0 + run, -3, 6, 3, PAPER, INK);

      if (pose === 'run') {
        px(ctx, -16, -27 + bob, 10, 16, INDIGO, INK);
        px(ctx, -15, -21 + bob, 8, 3, VERM);
      }
      // Navy shorts
      px(ctx, -7, -18 + bob, 14, 8, '#1b273d', INK);
      px(ctx, -7, -18 + bob, 4, 8, '#111829');
      // White shirt + red tie
      px(ctx, -7, -30 + bob, 14, 12, PAPER, INK);
      px(ctx, -7, -30 + bob, 4, 12, KHADI_DK);
      if (pose === 'run') {
        px(ctx, -12, -26 + bob, 14, 3, VERM, INK);
      } else {
        px(ctx, 2, -28 + bob, 3, 9, VERM, INK);
      }
      // Head + schoolboy hair
      px(ctx, -6, -42 + bob, 13, 12, SKIN, INK);
      px(ctx, -7, -45 + bob, 15, 6, INK);
      px(ctx, 4, -47 + bob, 4, 3, INK);
      px(ctx, 3, -38 + bob, 3, 3, PAPER);
      px(ctx, 5, -38 + bob, 1, 3, INK);
      if (pose === 'drink') {
        px(ctx, 8, -36 + bob, 5, 6, BRASS, INK);
        ctx.fillStyle = 'rgba(239,226,198,0.65)';
        ctx.fillRect(10, -42 + bob - Math.floor((t * 8) % 5), 2, 4);
      }
      ctx.restore();
    },

    // Jhingur (Patal Rogue): Martial Hero 2 CC0 sprite sheets using local ent.animTime!
    drawPlayer: function (ctx, p, t, tintShadow) {
      var cx = Math.round(p.x + p.w / 2);
      var by = Math.round(p.y + p.h);

      if (!tintShadow && p.onGround) {
        drawStolenShadowVoid(ctx, cx, by, t);
      }

      if (KP.anim) {
        var key = p.animKey;
        if (!key) {
          key = p.state === 'attack' ? (p.comboStep === 2 ? 'jhingur_attack2' : 'jhingur_attack')
            : (p.state === 'hurt' ? 'jhingur_hurt'
            : (!p.onGround ? (p.vy > 40 ? 'jhingur_fall' : 'jhingur_jump')
            : (Math.abs(p.vx) > 15 ? 'jhingur_walk' : 'jhingur_idle')));
        }
        // Fallback enabled sheet for custom states without separate PNGs
        var useKey = (KP.anim.manifest[key] && KP.anim.manifest[key].enabled) ? key
          : (!p.onGround ? (p.vy > 40 ? 'jhingur_fall' : 'jhingur_jump')
          : (Math.abs(p.vx) > 15 ? 'jhingur_walk' : 'jhingur_idle'));

        ctx.save();
        if (p.invuln > 0 && Math.floor(t * 24) % 2 === 0 && p.state !== 'dash' && !tintShadow) {
          ctx.globalAlpha = 0.48;
        }
        // Dash ghost trail!
        if (p.state === 'dash') {
          KP.anim.drawEntity(ctx, useKey, p, cx - p.facing * 12, by, p.facing, 0.72, tintShadow ? '#3b1520' : '#2f2247');
        }
        var drew = KP.anim.drawEntity(ctx, useKey, p, cx, by, p.facing, 0.72, tintShadow ? '#1c0c14' : null);
        // Add crisp pixel FX overlays for Parry / Heal / Detonate on top of Martial Hero 2!
        if (drew) {
          if (p.state === 'parry') {
            ctx.fillStyle = GLINT;
            var pxX = cx + p.facing * 14;
            ctx.fillRect(pxX - 1, by - 36, 3, 28);
            ctx.fillStyle = BRASS_LT;
            ctx.fillRect(pxX - 3, by - 30, 2, 16);
          } else if (p.state === 'detonate') {
            px(ctx, cx + p.facing * 14 - 5, by - 30, 10, 10, VERM, PAPER);
          } else if (p.state === 'heal') {
            ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 2;
            ctx.strokeRect(cx - 12, by - 38 + Math.round(Math.sin(t * 16)), 24, 34);
          }
          ctx.restore();
          return;
        }
        ctx.restore();
      }

      // Minimal pixel fallback (only if PNGs fail to load)
      ctx.save();
      ctx.translate(cx, by);
      ctx.scale(p.facing, 1);
      px(ctx, -6, -13, 5, 11, INDIGO_DK, INK);
      px(ctx, 1, -13, 5, 11, INDIGO, INK);
      px(ctx, -7, -25, 14, 13, RUST, INK);
      px(ctx, -8, -26, 16, 4, INDIGO, INK);
      px(ctx, -6, -37, 12, 11, SKIN, INK);
      px(ctx, -7, -40, 14, 5, INK);
      px(ctx, 2, -33, 3, 2, PAPER);
      ctx.restore();
    },

    // Crisp pixel Thappa / Deemak seal pips
    drawThappaMarks: function (ctx, x, y, count, maxCount, t, termite) {
      if (count <= 0) return;
      var totalW = count * 8 - 1;
      var startX = Math.round(x - totalW / 2);
      var my = Math.round(y - 9 + Math.round(Math.sin(t * 7)));
      for (var i = 0; i < count; i++) {
        var mx = startX + i * 8;
        px(ctx, mx, my, 6, 6, termite ? '#2b2016' : VERM, INK);
        px(ctx, mx + 2, my + 2, 2, 2, termite ? BRASS_LT : PAPER);
      }
      if (termite || count >= maxCount) {
        ctx.strokeStyle = termite ? BRASS_LT : PAPER;
        ctx.lineWidth = 1;
        ctx.strokeRect(startX - 1.5, my - 1.5, totalW + 3, 9);
      }
    },

    // Unified Enemies: wires KP.anim.drawEntity FIRST (Baoli Vetal uses recolored CC0 Skeleton sheets!)
    drawEnemy: function (ctx, e, t, age) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      var cx = Math.round(e.x + e.w / 2);
      var by = Math.round(e.y + e.h);
      var aged = age >= 40;
      var pralaya = age >= 100;
      var hf = e.hitFlash > 0;
      var bob = Math.round(Math.sin(t * 6 + e.id));

      softShadow(ctx, cx, by, Math.round(e.w * 0.52));

      // Try sprite sheet FIRST for EVERY enemy type!
      if (KP.anim && e.type !== 'shadow_echo') {
        var tryKey = e.animKey || ('enemy_' + (e.type === 'traffic_cop' ? 'cop' : (e.type === 'stamp_clerk' ? 'clerk' : (e.type === 'crow_scout' ? 'crow' : e.type))));
        if (KP.anim.manifest[tryKey] && KP.anim.manifest[tryKey].enabled) {
          var drew = KP.anim.drawEntity(ctx, tryKey, e, cx, by, e.facing, 0.78, hf ? '#efe2c6' : null);
          if (drew) {
            // Draw parryable / unparryable telegraph above sheet sprite!
            if (e.state === 'windup') {
              this._drawTelegraph(ctx, cx + e.facing * 10, e.y - 8, e.unparryable, t);
            }
            ctx.restore();
            this._drawEnemyHud(ctx, e, t);
            return;
          }
        }
      }

      // Shadow-Echo uses actual Martial Hero 2 darkened silhouette!
      if (e.type === 'shadow_echo') {
        var echoState = e.state === 'guard' ? 'parry' : (e.state === 'attack' ? 'attack' : 'idle');
        var echoPose = {
          x: e.x, y: e.y, w: e.w, h: e.h, vx: e.vx, vy: e.vy, facing: e.facing,
          onGround: true, state: echoState,
          animKey: e.state === 'attack' ? 'jhingur_attack' : (Math.abs(e.vx) > 10 ? 'jhingur_walk' : 'jhingur_idle'),
          animTime: e.animTime || t,
          invuln: 0
        };
        ctx.save(); ctx.globalAlpha = 0.88;
        Sprites.drawPlayer(ctx, echoPose, t, true);
        ctx.restore();
        if (e.state === 'guard') {
          ctx.fillStyle = GLINT; ctx.fillRect(cx + e.facing * 12, e.y + 4, 3, 24);
        }
        if (e.state === 'windup') this._drawTelegraph(ctx, cx + e.facing * 10, e.y - 8, e.unparryable, t);
        ctx.restore();
        this._drawEnemyHud(ctx, e, t);
        return;
      }

      // Custom dark side-view pixel-art Patal cast (Cops, Clerks, Aunties, Crow Scouts!)
      ctx.save();
      ctx.translate(cx, by);
      ctx.scale(e.facing, 1);

      if (e.type === 'traffic_cop') {
        var coat = hf ? PAPER : (pralaya ? '#523836' : (aged ? '#6e634b' : '#857653'));
        px(ctx, -8, -14, 6, 13, '#211c24', INK);
        px(ctx, 2, -14, 6, 13, '#211c24', INK);
        px(ctx, -10, -30 + bob, 20, 16, coat, INK);
        px(ctx, -10, -30 + bob, 5, 16, '#4d4433');
        // Sam Browne belt + brass buckle
        ctx.fillStyle = '#291c1a'; ctx.fillRect(-9, -29 + bob, 18, 3);
        px(ctx, -2, -21 + bob, 5, 4, BRASS, INK);
        // Asura face + pith helmet + horns + mustache
        px(ctx, -8, -42 + bob, 16, 12, hf ? PAPER : (aged ? '#546159' : ASURA), INK);
        px(ctx, -11, -46 + bob, 22, 5, aged ? '#a39b8a' : '#c9b478', INK);
        px(ctx, -12, -52 + bob, 4, 6, PAPER, INK);
        px(ctx, 8, -52 + bob, 4, 6, PAPER, INK);
        px(ctx, -2, -34 + bob, 10, 4, aged ? KHADI : INK);
        px(ctx, 2, -39 + bob, 4, 2, VERM);
        // Octagonal STOP baton
        var sw = e.state === 'attack' ? 8 : (e.state === 'windup' ? -10 : 0);
        px(ctx, 10, -36 + bob + sw, 3, 20, '#2e2629', INK);
        px(ctx, 6, -46 + bob + sw, 11, 10, VERM, INK);
        ctx.fillStyle = PAPER; ctx.fillRect(8, -42 + bob + sw, 7, 2);
      } else if (e.type === 'stamp_clerk') {
        var shirt = hf ? PAPER : (aged ? '#7d7261' : KHADI);
        px(ctx, -10, -28 + bob, 20, 26, shirt, INK);
        px(ctx, -10, -28 + bob, 5, 26, KHADI_DK);
        px(ctx, 1, -26 + bob, 4, 14, RUST, INK);
        px(ctx, -4, -39 + bob, 14, 12, hf ? PAPER : (pralaya ? '#8f5d57' : SKIN), INK);
        px(ctx, -6, -41 + bob, 12, 4, aged ? KHADI : INK);
        px(ctx, 3, -36 + bob, 5, 4, PAPER, INK);
        px(ctx, 5, -35 + bob, 2, 2, INK);
        // Heavy wooden stamp hammer dripping vermilion
        var lift = e.state === 'windup' ? -12 : (e.state === 'attack' ? 8 : -2);
        px(ctx, 11, -24 + lift, 3, 18, '#362624', INK);
        px(ctx, 6, -32 + lift, 13, 9, RUST_DK, INK);
        ctx.fillStyle = VERM; ctx.fillRect(6, -24 + lift, 13, 3);
      } else if (e.type === 'auntie') {
        var saree = hf ? PAPER : (pralaya ? '#591d28' : (aged ? '#782c38' : '#8f2636'));
        px(ctx, -10, -27 + bob, 20, 26, saree, INK);
        px(ctx, -10, -27 + bob, 5, 26, '#5c1824');
        // Ochre pallu border
        ctx.fillStyle = BRASS;
        ctx.fillRect(-8, -25 + bob, 16, 2);
        ctx.fillRect(5, -24 + bob, 3, 22);
        px(ctx, -7, -39 + bob, 14, 12, hf ? PAPER : SKIN, INK);
        px(ctx, -12, -41 + bob, 7, 7, aged ? KHADI : INK, INK);
        px(ctx, -7, -42 + bob, 14, 4, aged ? KHADI : INK);
        px(ctx, 2, -36 + bob, 5, 4, PAPER, INK);
        px(ctx, 4, -35 + bob, 2, 2, INK);
        // Raised chappal
        var chUp = e.state === 'windup' ? -7 : 0;
        px(ctx, 9, -27 + bob + chUp, 11, 5, RUST, INK);
      } else if (e.type === 'crow_scout') {
        // Multi-step feathered pixel-art Patal crow with brass courier tag!
        var wUp = Math.round(Math.sin(t * 16 + e.id) * 6);
        var crowBody = hf ? PAPER : '#1c1528';
        var crowWing = hf ? PAPER : '#2b223d';
        var crowHi = hf ? PAPER : '#433659';
        // Tail feathers
        px(ctx, -18, -14 + bob, 9, 3, crowBody, INK);
        px(ctx, -20, -12 + bob, 7, 2, crowWing, INK);
        // Back wing (layered feather steps!)
        px(ctx, -8, -22 + bob - wUp, 14, 5, crowWing, INK);
        px(ctx, -4, -26 + bob - wUp, 8, 4, crowHi, INK);
        px(ctx, -12, -20 + bob - wUp, 6, 3, crowBody, INK);
        // Rounded torso
        px(ctx, -9, -18 + bob, 18, 9, crowBody, INK);
        px(ctx, -6, -20 + bob, 12, 3, crowHi);
        // Head + crest
        px(ctx, 5, -22 + bob, 9, 9, crowBody, INK);
        px(ctx, 3, -24 + bob, 4, 2, crowHi, INK);
        // Curved hooked brass beak + glowing crimson eye
        px(ctx, 13, -19 + bob, 6, 3, BRASS, INK);
        px(ctx, 17, -17 + bob, 3, 2, '#9e7229', INK);
        ctx.fillStyle = VERM; ctx.fillRect(10, -19 + bob, 2, 2);
        // Front flapping wing (stepped dark plumage)
        px(ctx, -10, -16 + bob + wUp, 14, 5, crowWing, INK);
        px(ctx, -14, -14 + bob + wUp, 6, 4, crowBody, INK);
        px(ctx, -6, -12 + bob + wUp, 6, 3, crowHi);
        // Dangling brass postal tag
        ctx.fillStyle = '#998971'; ctx.fillRect(1, -9 + bob, 1, 3);
        px(ctx, -1, -6 + bob, 5, 4, BRASS_LT, INK);
        ctx.fillStyle = VERM; ctx.fillRect(1, -5 + bob, 1, 2);
      } else if (e.type === 'tt_inspector') {
        // Railway TTE Ticket Examiner: dark navy railway coat, peaked cap, hole-punch lantern!
        var tCoat = hf ? PAPER : (aged ? '#243040' : '#1b2b4a');
        px(ctx, -8, -14, 6, 13, '#171822', INK);
        px(ctx, 2, -14, 6, 13, '#171822', INK);
        px(ctx, -10, -30 + bob, 20, 17, tCoat, INK);
        px(ctx, -10, -30 + bob, 5, 17, '#111a2e');
        ctx.fillStyle = BRASS;
        ctx.fillRect(-1, -28 + bob, 3, 13); // brass button row
        px(ctx, 3, -24 + bob, 5, 4, BRASS_LT, INK); // TTE badge
        px(ctx, -7, -42 + bob, 14, 12, hf ? PAPER : SKIN, INK);
        px(ctx, -10, -47 + bob, 20, 6, '#141e33', INK); // peaked railway cap
        px(ctx, -6, -45 + bob, 12, 2, VERM);
        px(ctx, 2, -39 + bob, 4, 2, BRASS_LT); // glowing stern eye
        px(ctx, -1, -34 + bob, 9, 3, aged ? KHADI : INK);
        // Heavy iron ticket hole-punch & glowing signal lantern
        var punchSw = e.state === 'attack' ? 9 : (e.state === 'windup' ? -9 : 0);
        px(ctx, 10, -30 + bob + punchSw, 10, 7, '#6b656e', INK);
        px(ctx, 14, -27 + bob + punchSw, 4, 4, BRASS_LT);
      } else if (e.type === 'redtape_ghost') {
        // Babu-Bhoot: dusty khaki file-wraith wrapped in whipping crimson lal-basta ribbon!
        var fl = Math.round(Math.sin(t * 7 + e.id) * 3);
        px(ctx, -10, -38 + bob + fl, 20, 32, hf ? PAPER : '#b8a88c', INK);
        px(ctx, -12, -10 + bob + fl, 8, 8, '#8f7d60', INK);
        px(ctx, -2, -8 + bob + fl, 8, 8, '#8f7d60', INK);
        px(ctx, 6, -11 + bob + fl, 8, 8, '#8f7d60', INK);
        // Crimson ribbon wrap & trailing whip
        ctx.fillStyle = VERM;
        ctx.fillRect(-10, -24 + bob + fl, 20, 4);
        ctx.fillRect(-2, -38 + bob + fl, 4, 28);
        var whip = e.state === 'attack' ? 14 : (e.state === 'windup' ? -6 : 4);
        px(ctx, 10, -24 + bob + fl, whip, 3, VERM, INK);
        px(ctx, -6, -34 + bob + fl, 4, 4, INK);
        px(ctx, 3, -34 + bob + fl, 4, 4, INK);
        px(ctx, -4, -33 + bob + fl, 2, 2, VERM);
        px(ctx, 5, -33 + bob + fl, 2, 2, VERM);
      } else if (e.type === 'ticket_scalper') {
        // Black-Ticket Bhai: slick dark maroon blazer, sunglasses, raised fan of torn 35mm tickets!
        var scCoat = hf ? PAPER : (aged ? '#3d1c26' : '#5e1e2e');
        px(ctx, -7, -14, 5, 13, '#1a1722', INK);
        px(ctx, 2, -14, 5, 13, '#1a1722', INK);
        px(ctx, -9, -30 + bob, 18, 17, scCoat, INK);
        px(ctx, -3, -29 + bob, 6, 13, PAPER); // open collar shirt
        px(ctx, -6, -41 + bob, 12, 11, hf ? PAPER : SKIN, INK);
        px(ctx, -7, -45 + bob, 14, 5, INK); // slicked hair
        px(ctx, 1, -38 + bob, 7, 3, '#12101a', BRASS); // sunglasses
        // Fan of torn tickets
        var tkSw = e.state === 'attack' ? 10 : (e.state === 'windup' ? -8 : 0);
        px(ctx, 9, -28 + bob + tkSw, 9, 5, PAPER, INK);
        ctx.fillStyle = VERM; ctx.fillRect(11, -26 + bob + tkSw, 5, 2);
      }

      ctx.restore();
      if (e.state === 'windup') this._drawTelegraph(ctx, cx + e.facing * 10, e.y - 8, e.unparryable, t);
      ctx.restore();
      this._drawEnemyHud(ctx, e, t);
    },

    _drawTelegraph: function (ctx, x, y, unparryable, t) {
      if (unparryable) {
        px(ctx, x - 3, y - 14, 6, 12, VERM, INK);
        px(ctx, x - 3, y, 6, 4, VERM, INK);
      } else {
        var gp = Math.floor(t * 16) % 2 === 0 ? 7 : 5;
        ctx.fillStyle = GLINT;
        ctx.fillRect(Math.round(x - gp), Math.round(y), gp * 2 + 1, 2);
        ctx.fillRect(Math.round(x), Math.round(y - gp), 2, gp * 2 + 1);
      }
    },

    _drawEnemyHud: function (ctx, e, t) {
      if (e.type !== 'shadow_echo' || e.hp < e.maxHp) {
        var bw = Math.max(22, e.w + 4);
        var bx = Math.round(e.x + e.w / 2 - bw / 2);
        var byy = Math.round(e.y - 7);
        px(ctx, bx, byy, bw, 3, '#332024', INK);
        ctx.fillStyle = e.type === 'shadow_echo' ? BRASS : VERM;
        ctx.fillRect(bx, byy, Math.round(bw * KP.clamp(e.hp / e.maxHp, 0, 1)), 3);
      }
      Sprites.drawThappaMarks(ctx, e.x + e.w / 2, e.y - 8, e.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, e.termite);
      if (e.type === 'shadow_echo' && e.echoMode) {
        ctx.fillStyle = PAPER;
        ctx.font = 'bold 6.5px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(e.echoMode.toUpperCase() + ' ECHO', Math.round(e.x + e.w / 2), Math.round(e.y - 17));
      }
    },

    // Bosses: wired to KP.anim.drawEntity FIRST, with crisp dark pixel-art fallback for Yaksha, Chappali, Kaga!
    drawBoss: function (ctx, b, t, age) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      var cx = Math.round(b.x + b.w / 2);
      var by = Math.round(b.y + b.h);
      var hf = b.hitFlash > 0;
      var bob = Math.round(Math.sin(t * 4.2) * 2);
      var p2 = b.phase >= 2;
      var p3 = b.phase >= 3;

      softShadow(ctx, cx, by, Math.round(b.w * 0.58));

      // Check boss sprite sheet slots FIRST!
      if (KP.anim) {
        var bKey = b.animKey || ('boss_' + b.bossId);
        if (KP.anim.manifest[bKey] && KP.anim.manifest[bKey].enabled) {
          if (KP.anim.drawEntity(ctx, bKey, b, cx, by, b.facing, 0.72, hf ? '#efe2c6' : null)) {
            if (b.state === 'windup') this._drawTelegraph(ctx, cx + b.facing * 16, b.y - 14, b.unparryable, t);
            ctx.restore();
            Sprites.drawThappaMarks(ctx, cx, b.y - 12, b.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, b.termite);
            return;
          }
        }
      }

      ctx.translate(cx, by);
      ctx.scale(b.facing, 1);

      if (b.bossId === 'yaksha') {
        px(ctx, -20, -24, 14, 23, '#211c24', INK);
        px(ctx, 6, -24, 14, 23, '#211c24', INK);
        px(ctx, -26, -64 + bob, 52, 42, hf ? PAPER : (p2 ? '#59362e' : '#6b5e42'), INK);
        px(ctx, -26, -64 + bob, 14, 42, '#423828');
        // Red sash & brass badge
        ctx.fillStyle = VERM;
        ctx.fillRect(-24, -56 + bob, 12, 32);
        px(ctx, -10, -44 + bob, 10, 10, BRASS, INK);
        // Head + visor cap + bull horns
        px(ctx, -18, -88 + bob, 36, 26, hf ? PAPER : ASURA, INK);
        px(ctx, -24, -96 + bob, 48, 10, '#273633', INK);
        px(ctx, -30, -108 + bob, 8, 16, PAPER, INK);
        px(ctx, 22, -108 + bob, 8, 16, PAPER, INK);
        px(ctx, -10, -78 + bob, 6, 4, p2 ? VERM : BRASS_LT);
        px(ctx, 4, -78 + bob, 6, 4, p2 ? VERM : BRASS_LT);
        // Curved brass ledger blade
        var lift = b.state === 'windup' ? -18 : (b.state === 'attack' ? 14 : 0);
        px(ctx, 22, -74 + bob + lift, 8, 42, b.unparryable ? VERM : KHADI, INK);
        px(ctx, 18, -32 + bob + lift, 16, 6, BRASS, INK);
      } else if (b.bossId === 'chappali') {
        px(ctx, -26, -58 + bob, 52, 57, hf ? PAPER : (p2 ? '#611926' : '#8c2233'), INK);
        px(ctx, -26, -58 + bob, 14, 57, '#4d131d');
        ctx.fillStyle = BRASS; ctx.fillRect(-24, -54 + bob, 48, 4); ctx.fillRect(14, -52 + bob, 4, 50);
        px(ctx, -16, -86 + bob, 32, 28, hf ? PAPER : SKIN, INK);
        px(ctx, -28, -90 + bob, 16, 16, INK, INK);
        px(ctx, -16, -90 + bob, 32, 8, INK);
        px(ctx, -2, -80 + bob, 4, 4, VERM);
        px(ctx, -10, -74 + bob, 7, 5, PAPER, INK);
        px(ctx, 3, -74 + bob, 7, 5, PAPER, INK);
        px(ctx, -8, -73 + bob, 3, 3, VERM);
        px(ctx, 5, -73 + bob, 3, 3, VERM);
        var nCh = p2 ? 4 : 2;
        for (var c = 0; c < nCh; c++) {
          var ang = t * (p2 ? 3.2 : 2.0) + c * (Math.PI * 2 / nCh);
          px(ctx, Math.round(Math.cos(ang) * 38) - 7, -48 + Math.round(Math.sin(ang) * 18), 14, 6, c % 2 === 0 ? BRASS : RUST, INK);
        }
      } else if (b.bossId === 'kaga') {
        // Multi-step feathered crow bureaucrat wearing Jhingur's stolen shadow!
        if (p3) {
          px(ctx, -22, -100 + bob, 6, 14, VERM, INK); px(ctx, -30, -110 + bob, 8, 12, VERM, INK);
          px(ctx, 16, -100 + bob, 6, 14, VERM, INK); px(ctx, 22, -110 + bob, 8, 12, VERM, INK);
        }
        var flap = Math.round(Math.sin(t * (p2 ? 8 : 4.5)) * 8);
        // Sweeping stepped feathered wings (3 layers per side)
        px(ctx, -36, -64 + bob + flap, 20, 14, '#241b2e', INK);
        px(ctx, -46, -54 + bob + flap, 14, 16, '#1c1524', INK);
        px(ctx, -50, -40 + bob + flap, 10, 12, '#302540', INK);
        px(ctx, -28, -50 + bob + flap, 12, 16, '#302540');

        px(ctx, 16, -64 + bob - flap, 20, 14, '#241b2e', INK);
        px(ctx, 32, -54 + bob - flap, 14, 16, '#1c1524', INK);
        px(ctx, 40, -40 + bob - flap, 10, 12, '#302540', INK);
        px(ctx, 16, -50 + bob - flap, 12, 16, '#302540');

        // Tapered trench coat stitched from stolen shadow + tattered hem steps
        px(ctx, -16, -64 + bob, 32, 34, hf ? PAPER : '#16101c', INK);
        px(ctx, -20, -32 + bob, 40, 26, hf ? PAPER : '#16101c', INK);
        px(ctx, -22, -8 + bob, 10, 7, '#16101c', INK);
        px(ctx, -8, -8 + bob, 14, 7, '#16101c', INK);
        px(ctx, 10, -8 + bob, 12, 7, '#16101c', INK);
        // Coat lapels + red audit sash + brass buckle
        px(ctx, -14, -62 + bob, 8, 22, '#281f33');
        px(ctx, 6, -62 + bob, 8, 22, '#281f33');
        ctx.fillStyle = VERM; ctx.fillRect(-19, -34 + bob, 38, 5);
        px(ctx, -3, -35 + bob, 6, 7, BRASS, INK);
        // Crow head + ruffled crest + curved stepped brass beak + glowing monocle
        px(ctx, -11, -86 + bob, 22, 22, hf ? PAPER : '#1c1524', INK);
        px(ctx, -15, -90 + bob, 8, 6, '#2b223d', INK);
        px(ctx, -6, -92 + bob, 10, 6, '#352a4a', INK);
        px(ctx, 10, -81 + bob, 16, 6, BRASS, INK);
        px(ctx, 24, -77 + bob, 6, 5, '#9e7229', INK);
        px(ctx, 11, -75 + bob, 12, 3, '#78561e', INK);
        px(ctx, 1, -82 + bob, 8, 8, PAPER, BRASS_LT);
        px(ctx, 4, -80 + bob, 3, 4, VERM);
        // Court slips orbiting
        for (var s = 0; s < (p3 ? 5 : 3); s++) {
          var sa = t * 2.2 + s * 2.1;
          px(ctx, Math.round(Math.cos(sa) * 34) - 4, -50 + Math.round(Math.sin(sa) * 14), 8, 10, PAPER, INK);
          ctx.fillStyle = VERM; ctx.fillRect(Math.round(Math.cos(sa) * 34) - 2, -46 + Math.round(Math.sin(sa) * 14), 4, 3);
        }
      } else if (b.bossId === 'token_serpent') {
        // Multi-segment spectral queue serpent clutching token slips!
        var coil = Math.round(Math.sin(t * 5) * 4);
        px(ctx, -28, -22 + bob, 56, 20, '#2a3842', INK);
        px(ctx, -22, -40 + bob + coil, 44, 22, '#354b54', INK);
        px(ctx, -16, -64 + bob, 34, 26, hf ? PAPER : '#415d66', INK);
        // Ghost eyes & brass token jaw
        px(ctx, -8, -58 + bob, 6, 5, BRASS_LT, INK);
        px(ctx, 6, -58 + bob, 6, 5, BRASS_LT, INK);
        px(ctx, -6, -56 + bob, 3, 3, VERM);
        px(ctx, 8, -56 + bob, 3, 3, VERM);
        px(ctx, -14, -42 + bob, 28, 6, BRASS, INK);
        px(ctx, -10, -39 + bob, 20, 3, INK);
        // Crown ticket stub
        px(ctx, -10, -76 + bob, 20, 12, PAPER, INK);
        ctx.save();
        ctx.scale(b.facing, 1); // keep token number unmirrored!
        ctx.fillStyle = VERM;
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('#' + (b.targetToken || 1), 0, -67 + bob);
        ctx.restore();
      } else if (b.bossId === 'notary_twins') {
        var isB = b.twinRole === 'B';
        var robe = hf ? PAPER : (b.downed ? '#382a33' : (isB ? '#243a4d' : '#5e222e'));
        var kn = b.downed ? 18 : 0;
        px(ctx, -14, -50 + bob + kn, 28, 48 - Math.floor(kn * 0.6), robe, INK);
        ctx.fillStyle = BRASS; ctx.fillRect(-12, -32 + bob + kn, 24, 3);
        px(ctx, -12, -70 + bob + kn, 24, 22, hf ? PAPER : SKIN, INK);
        px(ctx, -14, -76 + bob + kn, 28, 8, isB ? '#1d2b38' : '#3d151d', INK);
        // Spectacles / brass badge
        px(ctx, -8, -63 + bob + kn, 6, 5, PAPER, INK);
        px(ctx, 2, -63 + bob + kn, 6, 5, PAPER, INK);
        px(ctx, -6, -61 + bob + kn, 2, 2, b.downed ? '#6e5e3d' : INK);
        px(ctx, 4, -61 + bob + kn, 2, 2, b.downed ? '#6e5e3d' : INK);
        // Heavy twin stamp / seal mace
        var swN = b.state === 'windup' ? -12 : (b.state === 'attack' ? 10 : 0);
        px(ctx, 16, -46 + bob + kn + swN, 12, 22, isB ? BRASS : VERM, INK);
        ctx.save();
        ctx.scale(b.facing, 1); // keep twin letter & countdown unmirrored!
        ctx.fillStyle = PAPER;
        ctx.font = 'bold 7px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isB ? 'B' : 'A', 0, -38 + bob + kn);
        if (b.downed) {
          ctx.fillStyle = BRASS_LT;
          ctx.font = 'bold 8px "Courier New", monospace';
          ctx.fillText('REVIVE ' + Math.ceil(b.reviveTimer) + 's', 0, -82 + bob + kn);
        }
        ctx.restore();
      } else if (b.bossId === 'power_lineman') {
        // Heavy yellow-ochre helmeted utility lineman carrying crackling breaker pole!
        px(ctx, -16, -24, 12, 22, '#1f232c', INK);
        px(ctx, 4, -24, 12, 22, '#1f232c', INK);
        px(ctx, -20, -60 + bob, 40, 38, hf ? PAPER : '#2b3b4a', INK);
        // High-vis reflective vest stripes
        ctx.fillStyle = '#d9b54a';
        ctx.fillRect(-19, -46 + bob, 38, 4);
        ctx.fillRect(-14, -59 + bob, 4, 34);
        ctx.fillRect(10, -59 + bob, 4, 34);
        // Head + insulated hardhat + headlamp
        px(ctx, -13, -78 + bob, 26, 20, hf ? PAPER : SKIN, INK);
        px(ctx, -16, -86 + bob, 32, 10, '#c9953b', INK);
        px(ctx, 10, -83 + bob, 6, 5, '#9cf2eb', INK);
        px(ctx, 2, -71 + bob, 5, 3, INK);
        // Live wire pole
        var pLift = b.state === 'windup' ? -14 : (b.state === 'attack' ? 12 : 0);
        px(ctx, 18, -74 + bob + pLift, 5, 58, '#4a3d33', INK);
        px(ctx, 14, -80 + bob + pLift, 13, 8, '#75fff2', INK);
      } else if (b.bossId === 'builder_bhai') {
        // Sculpted chunky contractor foreman w/ riveted sledgehammer, tool belt, boots & hardhat!
        var hSw = b.state === 'windup' ? -18 : (b.state === 'attack' ? 14 : -2);
        // Heavy boots + shin guards
        px(ctx, -20, -10, 16, 9, '#1f1a18', INK);
        px(ctx, 4, -10, 16, 9, '#1f1a18', INK);
        px(ctx, -18, -24, 13, 14, '#362d26', INK);
        px(ctx, 5, -24, 13, 14, '#362d26', INK);
        px(ctx, -17, -18, 11, 4, '#594a3d'); // knee pads
        px(ctx, 6, -18, 11, 4, '#594a3d');
        // Torso + cel-shaded denim/brick apron + suspenders + brass buckle belt
        px(ctx, -26, -62 + bob, 52, 40, hf ? PAPER : '#7a4429', INK);
        px(ctx, -26, -62 + bob, 13, 40, '#4f2918'); // left shadow plane
        px(ctx, 18, -60 + bob, 6, 36, '#9c5a37'); // right rim highlight
        px(ctx, -12, -62 + bob, 24, 38, '#b8a98c', INK); // canvas mason apron
        px(ctx, -12, -62 + bob, 5, 38, '#8a7c63');
        px(ctx, -16, -62 + bob, 5, 16, '#c9953b'); // left suspender
        px(ctx, 11, -62 + bob, 5, 16, '#c9953b');  // right suspender
        px(ctx, -26, -30 + bob, 52, 6, '#2b1c15', INK); // leather tool belt
        px(ctx, -5, -31 + bob, 10, 8, BRASS, INK);
        px(ctx, -22, -26 + bob, 9, 10, '#473022', INK); // nail pouch
        // Shoulders & cuffed forearms
        px(ctx, -32, -58 + bob, 9, 18, '#59301c', INK);
        px(ctx, 23, -58 + bob, 10, 18, '#8a4c2f', INK);
        px(ctx, 23, -46 + bob + Math.round(hSw * 0.25), 11, 9, SKIN, INK); // gripping fist
        // Head + ears + thick brows + handlebar mustache
        px(ctx, -19, -78 + bob, 4, 8, SKIN_DK, INK);
        px(ctx, 15, -78 + bob, 4, 8, SKIN, INK);
        px(ctx, -15, -84 + bob, 30, 22, hf ? PAPER : SKIN, INK);
        px(ctx, -15, -84 + bob, 7, 22, SKIN_DK);
        px(ctx, -10, -77 + bob, 8, 3, INK); px(ctx, 3, -77 + bob, 8, 3, INK); // stern brows
        px(ctx, -8, -73 + bob, 4, 3, PAPER); px(ctx, 5, -73 + bob, 4, 3, PAPER);
        px(ctx, -6, -72 + bob, 2, 2, INK); px(ctx, 7, -72 + bob, 2, 2, INK);
        px(ctx, -2, -72 + bob, 4, 5, SKIN_DK); // nose bridge
        px(ctx, -11, -67 + bob, 22, 4, INK); // mustache
        px(ctx, -13, -65 + bob, 5, 4, INK); px(ctx, 8, -65 + bob, 5, 4, INK);
        // Sculpted domed yellow safety helmet + wide brim + reflective ridge
        px(ctx, -21, -87 + bob, 42, 5, '#c97e1c', INK);
        px(ctx, -17, -94 + bob, 34, 8, '#e39e2b', INK);
        px(ctx, -12, -98 + bob, 24, 5, '#f2be49', INK);
        px(ctx, -4, -99 + bob, 8, 12, '#ffe082'); // center ridge
        // Heavy riveted iron sledgehammer
        px(ctx, 26, -74 + bob + hSw, 5, 48, '#4d3121', INK);
        px(ctx, 13, -90 + bob + hSw, 32, 18, b.unparryable ? VERM : '#4d4642', INK);
        px(ctx, 13, -90 + bob + hSw, 32, 4, b.unparryable ? '#ff7d6b' : '#7a706b'); // bevel top
        px(ctx, 13, -75 + bob + hSw, 32, 3, '#2b2624');
        ctx.fillStyle = BRASS;
        ctx.fillRect(16, -86 + bob + hSw, 3, 3);
        ctx.fillRect(39, -86 + bob + hSw, 3, 3);
        ctx.fillRect(16, -79 + bob + hSw, 3, 3);
        ctx.fillRect(39, -79 + bob + hSw, 3, 3);
      } else if (b.bossId === 'exam_invigilator') {
        // Stern buttoned-up invigilator with spectacles, chalk & meter ruler!
        px(ctx, -12, -20, 9, 18, '#1b1d26', INK);
        px(ctx, 3, -20, 9, 18, '#1b1d26', INK);
        px(ctx, -18, -58 + bob, 36, 38, hf ? PAPER : '#8f8470', INK);
        px(ctx, -4, -56 + bob, 8, 22, '#4a2424', INK);
        px(ctx, -12, -78 + bob, 24, 22, hf ? PAPER : SKIN, INK);
        px(ctx, -14, -84 + bob, 28, 8, '#363230', INK);
        px(ctx, -8, -71 + bob, 7, 5, b.lookingAway ? '#9cf0bd' : '#ffea80', INK);
        px(ctx, 2, -71 + bob, 7, 5, b.lookingAway ? '#9cf0bd' : '#ffea80', INK);
        px(ctx, 16, -54 + bob, 4, 38, BRASS, INK);
        px(ctx, -18, -52 + bob, 10, 12, PAPER, INK);
        if (b.lookingAway) {
          ctx.scale(b.facing, 1); // keep text unmirrored!
          ctx.fillStyle = '#9cf0bd';
          ctx.font = 'bold 7.5px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('BACKSTAB!', 0, -92 + bob);
          ctx.scale(b.facing, 1);
        }
      } else if (b.bossId === 'pralaya_auditor') {
        // Tall crimson-ink hooded wraith auditing your file decades!
        var flt = Math.round(Math.sin(t * 6) * 4);
        px(ctx, -22, -74 + bob + flt, 44, 70, hf ? PAPER : '#1c0c14', INK);
        px(ctx, -26, -34 + bob + flt, 12, 30, '#36111c', INK);
        px(ctx, 14, -34 + bob + flt, 12, 30, '#36111c', INK);
        ctx.fillStyle = VERM;
        ctx.fillRect(-14, -68 + bob + flt, 28, 6);
        ctx.fillRect(-3, -62 + bob + flt, 6, 48);
        // Hollow ledger mask
        px(ctx, -14, -92 + bob + flt, 28, 24, hf ? PAPER : '#d9c9b4', INK);
        px(ctx, -10, -86 + bob + flt, 6, 8, VERM);
        px(ctx, 4, -86 + bob + flt, 6, 8, VERM);
        px(ctx, -6, -74 + bob + flt, 12, 3, INK);
        // Orbiting crimson backdated seals
        for (var os = 0; os < (p3 ? 5 : 3); os++) {
          var oa = t * 2.5 + os * (Math.PI * 2 / (p3 ? 5 : 3));
          px(ctx, Math.round(Math.cos(oa) * 34) - 5, -52 + Math.round(Math.sin(oa) * 16), 10, 10, VERM, PAPER);
        }
      }

      if (b.state === 'guard') {
        ctx.fillStyle = GLINT; ctx.fillRect(20, -72 + bob, 4, 48);
      }
      if (b.state === 'stagger') {
        for (var k = 0; k < 3; k++) {
          px(ctx, Math.round(Math.cos(t * 7 + k * 2.1) * 18) - 2, -102 + bob, 4, 4, BRASS_LT, INK);
        }
      }
      ctx.restore();
      if (b.state === 'windup') this._drawTelegraph(ctx, cx + b.facing * 16, b.y - 14, b.unparryable, t);
      Sprites.drawThappaMarks(ctx, cx, b.y - 12, b.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, b.termite);
    },

    // Custom pixel-art Patal NPCs (Chai-wala, Jugaad Engineer, Gossip Auntie)
    drawNpc: function (ctx, npc, t, age) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      var cx = Math.round(npc.x);
      var by = Math.round(npc.y);
      var bob = Math.round(Math.sin(t * 3 + cx * 0.1));
      softShadow(ctx, cx, by, 11);
      ctx.translate(cx, by);

      if (npc.id === 'chaiwala') {
        var gs = age >= 80; var old = age >= 45 && !gs;
        px(ctx, -9, -26 + bob, 18, 25, gs ? INDIGO : (old ? OCHRE : KHADI), INK);
        px(ctx, -6, -24 + bob, 9, 22, PAPER);
        px(ctx, -9, -26 + bob, 5, 16, RUST, INK);
        px(ctx, -6, -38 + bob, 13, 12, SKIN, INK);
        px(ctx, -7, -41 + bob, 15, 5, old ? KHADI : INK);
        if (!gs) px(ctx, -3, -31 + bob, 10, 3, old ? KHADI : INK);
        px(ctx, 2, -36 + bob, 2, 2, INK);
        px(ctx, 10, -21 + bob, 8, 7, BRASS, INK);
        ctx.fillStyle = 'rgba(239,226,198,0.6)';
        ctx.fillRect(13, -28 + bob - Math.floor((t * 8) % 6), 2, 4);
      } else if (npc.id === 'engineer') {
        px(ctx, -8, -14, 7, 13, age >= 60 ? '#4d4642' : INDIGO, INK);
        px(ctx, 1, -14, 7, 13, age >= 60 ? '#4d4642' : INDIGO, INK);
        px(ctx, -9, -27 + bob, 18, 14, RUST, INK);
        px(ctx, -6, -39 + bob, 13, 12, SKIN, INK);
        px(ctx, -7, -42 + bob, 15, 5, OCHRE, INK);
        px(ctx, -13, -39 + bob, 6, 4, OCHRE, INK);
        px(ctx, -5, -36 + bob, 5, 5, BRASS, INK);
        px(ctx, 2, -36 + bob, 5, 5, PAPER, INK);
        px(ctx, 10, -30 + bob, 3, 16, KHADI, INK);
        px(ctx, 8, -33 + bob, 7, 4, KHADI, INK);
      } else if (npc.id === 'auntie') {
        px(ctx, -9, -26 + bob, 18, 25, age >= 60 ? '#662b38' : '#8f2636', INK);
        ctx.fillStyle = BRASS; ctx.fillRect(-7, -24 + bob, 14, 2); ctx.fillRect(4, -22 + bob, 2, 20);
        px(ctx, -6, -38 + bob, 12, 12, SKIN, INK);
        px(ctx, -10, -40 + bob, 6, 6, age >= 50 ? KHADI : INK, INK);
        px(ctx, 9, -22 + bob, 5, 9, RUST, INK);
      } else if (npc.id === 'station_master') {
        px(ctx, -8, -14, 7, 13, '#1a2230', INK);
        px(ctx, 1, -14, 7, 13, '#1a2230', INK);
        px(ctx, -9, -28 + bob, 18, 15, age >= 80 ? '#3a4a54' : KHADI, INK);
        ctx.fillStyle = VERM; ctx.fillRect(-2, -26 + bob, 4, 10);
        px(ctx, -6, -40 + bob, 13, 12, age >= 80 ? '#9ab0ad' : SKIN, INK);
        px(ctx, -10, -45 + bob, 20, 6, '#1c283d', INK);
        ctx.fillStyle = VERM; ctx.fillRect(-8, -42 + bob, 16, 2);
        px(ctx, 10, -24 + bob, 6, 10, '#2e2b24', INK);
        px(ctx, 11, -21 + bob, 4, 5, age >= 100 ? VERM : '#9cf0bd');
      } else if (npc.id === 'babu_sharma') {
        px(ctx, -8, -14, 7, 13, '#332d27', INK);
        px(ctx, 1, -14, 7, 13, '#332d27', INK);
        px(ctx, -9, -27 + bob, 18, 14, age >= 80 ? '#7d7261' : KHADI, INK);
        px(ctx, -2, -26 + bob, 4, 12, '#6e5e3d');
        px(ctx, -6, -39 + bob, 13, 12, SKIN, INK);
        px(ctx, -7, -42 + bob, 15, 5, age >= 45 ? KHADI : INK);
        px(ctx, -2, -35 + bob, 5, 4, PAPER, INK);
        px(ctx, 3, -35 + bob, 5, 4, PAPER, INK);
        px(ctx, 0, -34 + bob, 2, 2, INK);
        px(ctx, 10, -26 + bob, 9, 11, VERM, INK); // red lal-basta folder!
        ctx.fillStyle = PAPER; ctx.fillRect(12, -23 + bob, 5, 2);
      } else if (npc.id === 'projectionist') {
        px(ctx, -8, -14, 7, 13, '#26202b', INK);
        px(ctx, 1, -14, 7, 13, '#26202b', INK);
        px(ctx, -9, -28 + bob, 18, 15, '#593b2e', INK);
        px(ctx, -6, -40 + bob, 13, 12, age >= 80 ? '#9ab0ad' : SKIN, INK);
        px(ctx, -7, -43 + bob, 15, 5, age >= 45 ? KHADI : INK);
        px(ctx, -5, -36 + bob, 5, 5, BRASS_LT, INK); // projector lens loupe
        px(ctx, 2, -36 + bob, 5, 5, PAPER, INK);
        px(ctx, 10, -32 + bob, 10, 10, '#2e2b36', BRASS); // 35mm film reel!
        px(ctx, 13, -29 + bob, 4, 4, INK);
      }
      ctx.restore();
    },

    // Crisp pixel-art Chai Tapri #04 (kept 100% authentic!)
    drawChaiTapri: function (ctx, x, y, t, age, pal, area) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      var cx = Math.round(x);
      var by = Math.round(y);
      var decay = age >= 60 ? 2 : (age >= 30 ? 1 : 0);
      var areaSigns = { bazaar: 'TAPRI #04', sarkari: 'CANTEEN B-12', stepwell: 'BAOLI CHAI', roof: 'LAST STOP' };
      var sign = area === 'bazaar' ? (age >= 80 ? 'CHAI GEN-3' : (age >= 40 ? 'SHARMA CHAI' : 'TAPRI #04')) : (areaSigns[area] || 'TAPRI #04');

      // Bamboo posts
      px(ctx, cx - 35, by - 58, 4, 58, '#36231d', INK);
      px(ctx, cx + 31, by - 58, 4, 58, '#36231d', INK);
      // Corrugated tin awning
      px(ctx, cx - 44, by - 60 + decay, 88, 10, decay === 2 ? '#452828' : (decay === 1 ? '#5e4334' : RUST), INK);
      // Signboard
      px(ctx, cx - 33, by - 79, 66, 16, '#1c1524', BRASS);
      ctx.fillStyle = decay === 2 ? '#d98f6c' : PAPER;
      ctx.font = 'bold 7.5px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sign, cx, by - 68);
      // Warm lantern cone + pixel bulb
      ctx.fillStyle = 'rgba(229,190,106,0.12)';
      ctx.beginPath(); ctx.moveTo(cx - 4, by - 48); ctx.lineTo(cx - 32, by); ctx.lineTo(cx + 32, by); ctx.lineTo(cx + 4, by - 48); ctx.closePath(); ctx.fill();
      px(ctx, cx - 2, by - 48, 5, 5, '#fff0b8', INK);
      // Counter table
      px(ctx, cx - 30, by - 22, 60, 22, decay === 2 ? '#302524' : '#4e3326', INK);
      ctx.fillStyle = '#75503b'; ctx.fillRect(cx - 29, by - 21, 58, 4);
      // Brass kettle + steam
      px(ctx, cx - 18, by - 30, 12, 8, BRASS, INK);
      ctx.fillStyle = 'rgba(239,226,198,0.6)';
      ctx.fillRect(cx - 14, by - 36 - Math.floor((t * 10) % 10), 2, 5);
      ctx.fillRect(cx - 9, by - 34 - Math.floor((t * 12 + 5) % 10), 2, 4);
      // Cutting-chai glasses
      px(ctx, cx + 6, by - 28, 4, 6, KHADI, INK);
      px(ctx, cx + 13, by - 28, 4, 6, KHADI, INK);
      px(ctx, cx + 20, by - 27, 4, 5, KHADI, INK);
      // Marigold garland pixels
      ctx.fillStyle = decay === 2 ? '#614238' : (decay === 1 ? '#b07235' : '#d99124');
      for (var g = -34; g <= 34; g += 8) {
        ctx.fillRect(cx + g, by - 49 + (g % 16 === 0 ? 1 : 0), 4, 4);
      }
      ctx.restore();
    },

    // Crisp pixel-art Portraits (matches dark side-view pixel-art world!)
    drawPortrait: function (ctx, who, x, y, size, talking, t, age) {
      if (KP.anim) {
        var idxMap = { jhingur: 0, chaiwala: 1, engineer: 2, auntie: 3, yaksha: 4, chappali: 5, kaga: 6, pa: 7 };
        if (idxMap[who] !== undefined && KP.anim.manifest.portraits && KP.anim.manifest.portraits.enabled) {
          var sp = idxMap[who];
          var mouth = talking && (Math.floor(t * 12) % 2 === 0) ? 1 : 0;
          if (KP.anim.draw(ctx, 'portraits', sp + mouth * 8, x, y, size / 128, 1)) return;
        }
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(size / 64, size / 64);
      var mO = talking && (Math.floor(t * 12) % 2 === 0);

      px(ctx, 0, 0, 64, 64, '#1b1526');
      hatch(ctx, 0, 0, 64, 64, 8, '#2d243b', 0.5);

      if (who === 'jhingur') {
        px(ctx, 8, 46, 48, 18, INDIGO, INK);
        px(ctx, 18, 48, 28, 16, '#8c222e', INK);
        px(ctx, 18, 16, 28, 28, SKIN, INK);
        px(ctx, 18, 16, 8, 28, SKIN_DK);
        px(ctx, 16, 10, 32, 12, '#14101d');
        px(ctx, 28, 6, 14, 6, '#14101d');
        // Crimson Oni half-mask echo for Martial Hero 2 Jhingur!
        px(ctx, 20, 26, 24, 16, VERM, INK);
        px(ctx, 22, 22, 6, 4, PAPER); px(ctx, 36, 22, 6, 4, PAPER);
        px(ctx, 23, 28, 6, 4, PAPER); px(ctx, 35, 28, 6, 4, PAPER);
        px(ctx, 26, 29, 2, 3, INK); px(ctx, 38, 29, 2, 3, INK);
        if (mO) px(ctx, 28, 36, 8, 4, '#240b0e');
      } else if (who === 'chaiwala') {
        var gs = age >= 80; var old = age >= 45 && !gs;
        px(ctx, 6, 46, 52, 18, gs ? INDIGO : (old ? OCHRE : KHADI), INK);
        px(ctx, 10, 46, 12, 18, RUST, INK);
        px(ctx, 18, 14, 28, 30, SKIN, INK);
        px(ctx, 18, 14, 8, 30, SKIN_DK);
        px(ctx, 16, 10, 32, 10, old ? KHADI : INK);
        px(ctx, 22, 24, 6, 4, PAPER); px(ctx, 36, 24, 6, 4, PAPER);
        px(ctx, 24, 25, 2, 3, INK); px(ctx, 38, 25, 2, 3, INK);
        if (!gs) px(ctx, 18, 34, 28, 5, old ? KHADI : INK);
        px(ctx, 28, 40, 8, mO ? 4 : 2, '#3b1518');
      } else if (who === 'engineer') {
        px(ctx, 6, 46, 52, 18, INDIGO, INK);
        px(ctx, 16, 48, 32, 16, RUST, INK);
        px(ctx, 18, 16, 28, 28, SKIN, INK);
        px(ctx, 16, 10, 32, 10, OCHRE, INK);
        px(ctx, 8, 16, 8, 6, OCHRE, INK);
        px(ctx, 19, 23, 10, 10, BRASS, INK);
        px(ctx, 35, 23, 10, 10, PAPER, INK);
        px(ctx, 39, 26, 4, 4, INK);
        px(ctx, 28, 38, 8, mO ? 4 : 2, '#3b1518');
      } else if (who === 'auntie' || who === 'chappali') {
        var boss = who === 'chappali';
        px(ctx, 6, 46, 52, 18, boss ? '#7a1a26' : '#8f2636', INK);
        ctx.fillStyle = BRASS; ctx.fillRect(10, 48, 44, 4);
        px(ctx, 18, 16, 28, 28, SKIN, INK);
        px(ctx, 8, 12, 14, 14, age >= 50 && !boss ? KHADI : INK, INK);
        px(ctx, 16, 10, 32, 10, age >= 50 && !boss ? KHADI : INK);
        px(ctx, 30, 21, 4, 4, VERM);
        px(ctx, 21, 26, 8, 5, boss ? '#f2a49c' : PAPER, INK);
        px(ctx, 35, 26, 8, 5, boss ? '#f2a49c' : PAPER, INK);
        px(ctx, 24, 27, 3, 3, boss ? VERM : INK);
        px(ctx, 38, 27, 3, 3, boss ? VERM : INK);
        px(ctx, 27, 38, 10, mO ? 5 : 2, '#3b0e14');
      } else if (who === 'yaksha') {
        px(ctx, 4, 46, 56, 18, '#665940', INK);
        px(ctx, 16, 46, 12, 18, VERM, INK);
        px(ctx, 16, 16, 32, 28, ASURA, INK);
        px(ctx, 10, 10, 44, 10, '#273633', INK);
        px(ctx, 4, 2, 10, 18, PAPER, INK);
        px(ctx, 50, 2, 10, 18, PAPER, INK);
        px(ctx, 21, 26, 7, 5, BRASS_LT, INK);
        px(ctx, 36, 26, 7, 5, BRASS_LT, INK);
        px(ctx, 16, 35, 32, 5, INK);
        px(ctx, 26, 40, 12, mO ? 4 : 2, '#1f0d0f');
      } else if (who === 'kaga') {
        px(ctx, 4, 46, 56, 18, '#16101c', INK);
        px(ctx, 14, 14, 26, 30, '#1c1524', INK);
        px(ctx, 12, 8, 16, 8, '#1c1524');
        px(ctx, 38, 24, 22, 10, BRASS, INK);
        if (mO) px(ctx, 38, 34, 16, 5, '#8c6326', INK);
        px(ctx, 26, 22, 10, 10, PAPER, BRASS_LT);
        px(ctx, 30, 25, 4, 4, VERM);
      } else if (who === 'token_serpent') {
        px(ctx, 8, 44, 48, 20, '#2a3842', INK);
        px(ctx, 14, 16, 36, 30, '#415d66', INK);
        px(ctx, 20, 6, 24, 12, PAPER, INK);
        ctx.fillStyle = VERM; ctx.font = 'bold 9px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.fillText('#?', 32, 15);
        px(ctx, 20, 26, 8, 6, BRASS_LT, INK); px(ctx, 36, 26, 8, 6, BRASS_LT, INK);
        px(ctx, 22, 28, 4, 3, VERM); px(ctx, 38, 28, 4, 3, VERM);
        px(ctx, 20, 38, 24, mO ? 5 : 2, INK);
      } else if (who === 'notary_twins') {
        px(ctx, 6, 26, 24, 38, '#5e222e', INK); px(ctx, 34, 26, 24, 38, '#243a4d', INK);
        px(ctx, 10, 14, 18, 18, SKIN, INK); px(ctx, 36, 14, 18, 18, SKIN, INK);
        px(ctx, 14, 21, 5, 4, PAPER, INK); px(ctx, 40, 21, 5, 4, PAPER, INK);
        px(ctx, 12, 28, 10, mO ? 3 : 1, INK); px(ctx, 38, 28, 10, mO ? 3 : 1, INK);
      } else if (who === 'power_lineman') {
        px(ctx, 6, 46, 52, 18, '#2b3b4a', INK);
        px(ctx, 16, 18, 32, 28, SKIN, INK);
        px(ctx, 10, 8, 44, 12, '#c9953b', INK);
        px(ctx, 26, 10, 12, 8, '#75fff2', INK);
        px(ctx, 22, 28, 6, 4, INK); px(ctx, 36, 28, 6, 4, INK);
        px(ctx, 26, 38, 12, mO ? 4 : 2, '#241414');
      } else if (who === 'builder_bhai') {
        px(ctx, 4, 46, 56, 18, '#7a482c', INK);
        px(ctx, 14, 16, 36, 30, SKIN, INK);
        px(ctx, 10, 6, 44, 12, '#d99124', INK);
        px(ctx, 20, 26, 7, 4, INK); px(ctx, 37, 26, 7, 4, INK);
        px(ctx, 16, 34, 32, 6, INK);
        px(ctx, 26, 42, 12, mO ? 4 : 1, '#3b1518');
      } else if (who === 'exam_invigilator') {
        px(ctx, 8, 46, 48, 18, '#8f8470', INK);
        px(ctx, 16, 16, 32, 28, SKIN, INK);
        px(ctx, 14, 10, 36, 8, '#363230', INK);
        px(ctx, 19, 25, 10, 7, '#ffea80', INK); px(ctx, 35, 25, 10, 7, '#ffea80', INK);
        px(ctx, 26, 38, 12, mO ? 4 : 2, '#241414');
      } else if (who === 'pralaya_auditor') {
        px(ctx, 6, 44, 52, 20, '#1c0c14', INK);
        px(ctx, 14, 12, 36, 34, '#d9c9b4', VERM);
        px(ctx, 20, 22, 8, 10, VERM); px(ctx, 36, 22, 8, 10, VERM);
        px(ctx, 24, 38, 16, mO ? 5 : 2, INK);
      } else if (who === 'station_master') {
        px(ctx, 6, 46, 52, 18, age >= 80 ? '#3a4a54' : KHADI, INK);
        px(ctx, 28, 46, 8, 18, VERM);
        px(ctx, 16, 18, 32, 28, age >= 80 ? '#9ab0ad' : SKIN, INK);
        px(ctx, 10, 8, 44, 11, '#1c283d', INK);
        ctx.fillStyle = VERM; ctx.fillRect(10, 15, 44, 3);
        px(ctx, 22, 27, 6, 4, PAPER, INK); px(ctx, 36, 27, 6, 4, PAPER, INK);
        px(ctx, 24, 28, 2, 2, INK); px(ctx, 38, 28, 2, 2, INK);
        px(ctx, 26, 38, 12, mO ? 4 : 2, '#3b1518');
      } else if (who === 'babu_sharma') {
        px(ctx, 6, 46, 52, 18, age >= 80 ? '#7d7261' : KHADI, INK);
        px(ctx, 28, 46, 8, 18, '#6e5e3d');
        px(ctx, 16, 16, 32, 30, SKIN, INK);
        px(ctx, 14, 10, 36, 10, age >= 45 ? KHADI : INK);
        px(ctx, 20, 24, 10, 8, PAPER, INK); px(ctx, 34, 24, 10, 8, PAPER, INK);
        px(ctx, 24, 26, 3, 4, INK); px(ctx, 38, 26, 3, 4, INK);
        px(ctx, 26, 38, 12, mO ? 4 : 2, '#3b1518');
      } else if (who === 'projectionist') {
        px(ctx, 6, 46, 52, 18, '#593b2e', INK);
        px(ctx, 16, 16, 32, 30, age >= 80 ? '#9ab0ad' : SKIN, INK);
        px(ctx, 14, 10, 36, 10, age >= 45 ? KHADI : INK);
        px(ctx, 18, 23, 12, 10, BRASS_LT, INK); px(ctx, 35, 25, 10, 7, PAPER, INK);
        px(ctx, 38, 27, 4, 4, INK);
        px(ctx, 26, 38, 12, mO ? 4 : 2, '#3b1518');
      } else {
        px(ctx, 12, 34, 6, 20, '#362c38', INK);
        px(ctx, 16, 22, 28, 20, KHADI_DK, INK);
        px(ctx, 42, 12, 8, 40, '#5e4c42', INK);
        if (mO) {
          ctx.fillStyle = BRASS_LT;
          ctx.fillRect(54, 22, 3, 20);
          ctx.fillRect(59, 18, 2, 28);
        }
      }
      ctx.restore();
    }
  };

  KP.sprites = Sprites;
})(window.KP);
