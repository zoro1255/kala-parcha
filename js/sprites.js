/* KALA PARCHA - Unified Kalighat Patachitra x Woodblock Handbill Art Engine */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  // Shared hand-inked palette (limited, grounded, single vermilion stamp accent!)
  var INK = '#171110';
  var PAPER = '#efe2c6';
  var VERM = '#c8282b';
  var BRASS = '#c9953b';
  var BRASS_LT = '#e5be6a';
  var RUST = '#a64626';
  var RUST_DK = '#6e2a16';
  var INDIGO = '#283d4a';
  var INDIGO_DK = '#17252e';
  var KHADI = '#ddd0b6';
  var KHADI_DK = '#b3a184';
  var SKIN = '#c47b4c';
  var SKIN_DK = '#8c4c2a';
  var ASURA = '#4e6f63';
  var ASURA_DK = '#2f453e';
  var OCHRE = '#b59c6b';
  var OCHRE_DK = '#7d6944';
  var GLINT = '#f7f3e6'; // crisp paper-white strictly for parryable read

  KP.PAL = {
    INK: INK, PAPER: PAPER, VERM: VERM, BRASS: BRASS, BRASS_LT: BRASS_LT,
    RUST: RUST, RUST_DK: RUST_DK, INDIGO: INDIGO, INDIGO_DK: INDIGO_DK,
    KHADI: KHADI, KHADI_DK: KHADI_DK, SKIN: SKIN, SKIN_DK: SKIN_DK,
    ASURA: ASURA, ASURA_DK: ASURA_DK, OCHRE: OCHRE, OCHRE_DK: OCHRE_DK, GLINT: GLINT
  };

  // Hand-drawn wobbly ink line/rect helper (deterministic seed = zero frame-buzz!)
  function wobbleLine(ctx, x1, y1, x2, y2, seed, amp) {
    var rng = KP.makeRng(seed);
    var a = amp !== undefined ? amp : 1.1;
    var segs = Math.max(2, Math.round(KP.dist(x1, y1, x2, y2) / 18));
    ctx.moveTo(x1, y1);
    for (var i = 1; i <= segs; i++) {
      var t = i / segs;
      var px = KP.lerp(x1, x2, t) + (i < segs ? (rng() - 0.5) * a * 2 : 0);
      var py = KP.lerp(y1, y2, t) + (i < segs ? (rng() - 0.5) * a * 2 : 0);
      ctx.lineTo(px, py);
    }
  }

  function wobbleRectPath(ctx, x, y, w, h, seed, amp) {
    var a = amp !== undefined ? amp : 1.2;
    var rng = KP.makeRng(seed);
    var j = function () { return (rng() - 0.5) * a * 2; };
    ctx.beginPath();
    ctx.moveTo(x + j(), y + j());
    ctx.quadraticCurveTo(x + w * 0.5, y + j(), x + w + j(), y + j());
    ctx.quadraticCurveTo(x + w + j(), y + h * 0.5, x + w + j(), y + h + j());
    ctx.quadraticCurveTo(x + w * 0.5, y + h + j(), x + j(), y + h + j());
    ctx.quadraticCurveTo(x + j(), y + h * 0.5, x + j(), y + j());
    ctx.closePath();
  }

  function hatch(ctx, x, y, w, h, step, color, alpha) {
    if (w <= 0 || h <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.globalAlpha = alpha !== undefined ? alpha : 0.25;
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (var i = -h; i < w; i += (step || 6)) {
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i + h, y + h);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Soft ink-ground shadow ellipse (no sterile rectangle shadow)
  function softShadow(ctx, cx, by, rx, ry) {
    ctx.save();
    ctx.fillStyle = 'rgba(23, 17, 16, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, by, rx, ry || 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  KP.ink = {
    wobbleLine: wobbleLine,
    wobbleRectPath: wobbleRectPath,
    hatch: hatch,
    softShadow: softShadow
  };

  function setupBrush(ctx, lw) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw || 2.1;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  }

  function drawStolenShadowVoid(ctx, cx, by, t) {
    var pulse = Math.sin(t * 5) * 0.08 + 0.92;
    ctx.save();
    ctx.fillStyle = 'rgba(239, 226, 198, ' + (0.34 * pulse) + ')';
    ctx.beginPath();
    ctx.moveTo(cx - 12, by);
    ctx.lineTo(cx - 5, by - 3);
    ctx.lineTo(cx + 3, by - 1);
    ctx.lineTo(cx + 12, by - 2.5);
    ctx.lineTo(cx + 8, by + 2.5);
    ctx.lineTo(cx - 7, by + 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.fillStyle = VERM;
    ctx.fillRect(cx - 11, by - 1, 3, 1.5);
    ctx.fillRect(cx + 8, by - 1, 2.5, 1.5);
    ctx.restore();
  }

  var Sprites = {
    // Earth Schoolboy form (Cutscene Scenes 1-4)
    drawSchoolboy: function (ctx, cx, by, facing, pose, t, hasShadow) {
      if (KP.anim && KP.anim.draw(ctx, 'jhingur_school', t * 8, cx, by, 0.5, facing)) return;
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(by));
      ctx.scale(facing, 1);

      if (hasShadow) softShadow(ctx, 0, 0, 15, 3.5);
      else drawStolenShadowVoid(ctx, 0, 0, t);

      var run = pose === 'run' ? Math.sin(t * 20) : 0;
      var bob = pose === 'run' ? -Math.abs(run) * 3 : (pose === 'drink' ? 8 : Math.sin(t * 4) * 0.9);
      var lean = pose === 'run' ? 0.22 : (pose === 'shock' ? -0.14 : 0);
      setupBrush(ctx, 2.0);

      // Legs + white canvas school shoes
      var lA = run * 7;
      ctx.fillStyle = SKIN_DK;
      ctx.beginPath(); ctx.moveTo(-4, -12 + bob * 0.4); ctx.lineTo(-5 - lA * 0.6, -2); ctx.lineTo(-1 - lA * 0.6, -2); ctx.lineTo(0, -12 + bob * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = SKIN;
      ctx.beginPath(); ctx.moveTo(0, -12 + bob * 0.4); ctx.lineTo(1 + lA * 0.6, -2); ctx.lineTo(5 + lA * 0.6, -2); ctx.lineTo(4, -12 + bob * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAPER;
      ctx.beginPath(); ctx.ellipse(-2 - lA * 0.6, -1.5, 4.5, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4 + lA * 0.6, -1.5, 4.5, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.save();
      ctx.rotate(lean);

      if (pose === 'run') {
        ctx.fillStyle = INDIGO;
        wobbleRectPath(ctx, -17, -27 + bob, 11, 17, 17, 0.8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = VERM;
        ctx.fillRect(-16, -21 + bob, 9, 3);
      }

      // Navy shorts (2-tone cel)
      ctx.fillStyle = '#1f2d42';
      ctx.beginPath(); ctx.moveTo(-7, -19 + bob); ctx.lineTo(7, -19 + bob); ctx.lineTo(8, -10 + bob); ctx.lineTo(-8, -10 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#131d2c'; ctx.fillRect(-7, -19 + bob, 4, 9); ctx.stroke();

      // White school shirt
      ctx.fillStyle = PAPER;
      ctx.beginPath(); ctx.moveTo(-7, -30 + bob); ctx.lineTo(7, -30 + bob); ctx.lineTo(8, -18 + bob); ctx.lineTo(-8, -18 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = KHADI_DK; ctx.fillRect(-7, -30 + bob, 4.5, 11); ctx.stroke();

      // Red striped school tie
      ctx.fillStyle = VERM;
      ctx.beginPath();
      if (pose === 'run') {
        ctx.moveTo(2, -29 + bob); ctx.lineTo(-14, -27 + bob + Math.sin(t * 20) * 3); ctx.lineTo(-10, -24 + bob);
      } else {
        ctx.moveTo(2, -29 + bob); ctx.lineTo(5, -29 + bob); ctx.lineTo(4, -20 + bob); ctx.lineTo(1, -21 + bob);
      }
      ctx.closePath(); ctx.fill(); setupBrush(ctx, 1.0); ctx.stroke();

      // Head + schoolboy hair
      setupBrush(ctx, 2.0);
      ctx.fillStyle = SKIN;
      ctx.beginPath(); ctx.ellipse(1, -37 + bob, 7.2, 7.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(-6.5, -38 + bob); ctx.quadraticCurveTo(-2, -48 + bob, 8, -41 + bob); ctx.lineTo(9, -37 + bob); ctx.lineTo(-6, -36 + bob); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(2, -44 + bob); ctx.lineTo(7, -49 + bob); ctx.lineTo(6, -42 + bob); ctx.fill();
      ctx.fillStyle = PAPER; ctx.fillRect(3, -38 + bob, 3, 2.4);
      ctx.fillStyle = INK; ctx.fillRect(4.5, -38 + bob, 1.4, 2.4);

      if (pose === 'drink') {
        ctx.fillStyle = BRASS;
        ctx.fillRect(9, -35 + bob, 5, 7);
        setupBrush(ctx, 1.0); ctx.strokeRect(9, -35 + bob, 5, 7);
        ctx.strokeStyle = 'rgba(239,226,198,0.65)';
        ctx.beginPath(); ctx.moveTo(11, -37 + bob); ctx.quadraticCurveTo(13, -43 + bob, 10, -47 + bob); ctx.stroke();
      }

      ctx.restore();
      ctx.restore();
    },

    // Unified Kalighat-ink Patal Rogue Jhingur
    drawPlayer: function (ctx, p, t, tintShadow) {
      var cx = Math.round(p.x + p.w / 2);
      var by = Math.round(p.y + p.h);

      if (!tintShadow && KP.anim) {
        var sheetKey = p.state === 'attack' ? 'jhingur_attack'
          : (p.state === 'parry' ? 'jhingur_parry'
          : (p.state === 'dash' ? 'jhingur_dash'
          : (p.state === 'detonate' ? 'jhingur_detonate'
          : (p.state === 'heal' ? 'jhingur_heal'
          : (p.state === 'hurt' ? 'jhingur_hurt'
          : (!p.onGround ? 'jhingur_jump'
          : (Math.abs(p.vx) > 15 ? 'jhingur_walk' : 'jhingur_idle')))))));
        var spec = KP.anim.manifest[sheetKey];
        if (spec && KP.anim.draw(ctx, sheetKey, t * spec.fps, cx, by, 0.5, p.facing)) return;
      }

      ctx.save();
      if (!tintShadow && p.onGround) {
        drawStolenShadowVoid(ctx, cx, by, t);
      }
      if (p.invuln > 0 && Math.floor(t * 24) % 2 === 0 && p.state !== 'dash') {
        ctx.globalAlpha = 0.48;
      }

      ctx.translate(cx, by);
      ctx.scale(p.facing, 1);

      var moving = Math.abs(p.vx) > 15 && p.onGround;
      var runCycle = moving ? Math.sin(t * 17) : 0;
      var breathe = moving ? Math.abs(runCycle) * -2.2 : Math.sin(t * 5) * 0.9;
      var lean = p.state === 'dash' ? 0.34 : (moving ? 0.16 : (p.state === 'attack' ? 0.2 : 0.04));

      if (p.state === 'dash') {
        ctx.fillStyle = tintShadow ? 'rgba(130, 50, 75, 0.45)' : 'rgba(40, 61, 74, 0.52)';
        ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(-28, -22); ctx.lineTo(-22, -4); ctx.lineTo(-2, -6); ctx.closePath(); ctx.fill();
      }

      setupBrush(ctx, 2.2);

      // Flowing gamcha scarf with cloth lag
      var lag = moving ? -8 : 0;
      var sw1 = Math.sin(t * 11 + p.x * 0.05) * 3.5;
      var sw2 = Math.sin(t * 11 + p.x * 0.05 - 0.9) * 5.2;
      ctx.fillStyle = tintShadow ? '#2a151c' : INDIGO;
      ctx.beginPath();
      ctx.moveTo(-3, -24 + breathe);
      ctx.quadraticCurveTo(-13 + lag * 0.4, -25 + breathe + sw1, -24 + lag, -19 + breathe + sw2);
      ctx.lineTo(-21 + lag, -14 + breathe + sw2);
      ctx.quadraticCurveTo(-11 + lag * 0.4, -20 + breathe + sw1, -3, -19 + breathe);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Strainer blade slung high across shoulder (reads cleanly as tea-strainer weapon)
      if (p.state !== 'attack' && p.state !== 'parry' && p.state !== 'detonate') {
        ctx.save();
        ctx.translate(-3, -23 + breathe);
        ctx.rotate(-0.88);
        ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(13, 0); ctx.stroke();
        ctx.fillStyle = tintShadow ? '#594245' : '#d6cfc0';
        ctx.beginPath(); ctx.arc(14, 0, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke();
        if (!tintShadow) {
          ctx.strokeStyle = 'rgba(23,17,16,0.45)'; ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(18, -2); ctx.moveTo(10, 2); ctx.lineTo(18, 2);
          ctx.moveTo(12, -4); ctx.lineTo(12, 4); ctx.moveTo(16, -4); ctx.lineTo(16, 4); ctx.stroke();
        }
        ctx.fillStyle = VERM; ctx.fillRect(-10, -2.5, 5, 5);
        ctx.restore();
      }

      // Legs
      var lA = runCycle * 6.5;
      setupBrush(ctx, 2.2);
      ctx.fillStyle = tintShadow ? '#100a0e' : INDIGO_DK;
      ctx.beginPath(); ctx.moveTo(-3, -13); ctx.lineTo(-5 - lA, -2); ctx.lineTo(0 - lA, -2); ctx.lineTo(2, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = tintShadow ? '#1a1016' : INDIGO;
      ctx.beginPath(); ctx.moveTo(-1, -13); ctx.lineTo(1 + lA, -2); ctx.lineTo(6 + lA, -2); ctx.lineTo(4, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (!tintShadow) {
        ctx.fillStyle = KHADI_DK; ctx.fillRect(1 + lA * 0.6, -7, 3, 2.5);
        ctx.fillStyle = RUST; ctx.fillRect(-6 - lA, -2.5, 6.5, 2.5); ctx.fillRect(0 + lA, -2.5, 6.5, 2.5);
      }

      ctx.save();
      ctx.rotate(lean);

      // Torso (frayed kurta inner + rust rogue vest)
      ctx.fillStyle = tintShadow ? '#140c12' : KHADI;
      ctx.beginPath(); ctx.moveTo(-7, -23 + breathe); ctx.lineTo(6, -24 + breathe); ctx.lineTo(8, -11 + breathe); ctx.lineTo(-8, -11 + breathe); ctx.closePath(); ctx.fill();
      if (!tintShadow) { ctx.fillStyle = KHADI_DK; ctx.fillRect(-7, -22 + breathe, 4, 11); }
      ctx.stroke();

      ctx.fillStyle = tintShadow ? '#241118' : RUST;
      ctx.beginPath(); ctx.moveTo(-7, -23 + breathe); ctx.lineTo(6, -23 + breathe); ctx.lineTo(5, -14 + breathe); ctx.lineTo(-7, -13 + breathe); ctx.closePath(); ctx.fill();
      if (!tintShadow) { ctx.fillStyle = RUST_DK; ctx.fillRect(-6, -22 + breathe, 3, 8); }
      ctx.stroke();
      ctx.fillStyle = tintShadow ? VERM : VERM;
      ctx.fillRect(5, -15 + breathe, 3.5, 2.5);

      ctx.fillStyle = tintShadow ? '#1b0d14' : INDIGO;
      ctx.beginPath(); ctx.ellipse(0, -24 + breathe, 8, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Head + windblown hair
      ctx.fillStyle = tintShadow ? '#120b10' : SKIN;
      ctx.beginPath(); ctx.ellipse(1, -32 + breathe, 6.5, 6.8, 0, 0, Math.PI * 2); ctx.fill();
      if (!tintShadow) { ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(-2, -31 + breathe, 4.2, 0.8, 3.8); ctx.fill(); }
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-6.5, -32 + breathe); ctx.quadraticCurveTo(-5, -42 + breathe, 4, -39 + breathe);
      ctx.quadraticCurveTo(9, -37 + breathe, 8, -32 + breathe); ctx.lineTo(-2, -34 + breathe); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(1, -38 + breathe); ctx.quadraticCurveTo(6 - lag * 0.25, -44 + breathe, 9 - lag * 0.2, -38 + breathe); ctx.fill();
      ctx.fillStyle = tintShadow ? BRASS_LT : PAPER; ctx.fillRect(2.5, -33 + breathe, 3, 2.2);
      if (!tintShadow) { ctx.fillStyle = INK; ctx.fillRect(4, -33 + breathe, 1.5, 2.2); }

      // Combat brush-stroke smear arcs
      if (p.state === 'attack') {
        var step = p.comboStep % 3;
        ctx.strokeStyle = step === 2 ? VERM : PAPER;
        ctx.lineWidth = step === 2 ? 6 : 4;
        ctx.beginPath();
        if (step === 0) ctx.arc(6, -18 + breathe, 24, -0.7, 0.5);
        else if (step === 1) ctx.arc(6, -16 + breathe, 26, -1.2, 0.15);
        else ctx.arc(8, -19 + breathe, 30, -0.9, 0.65);
        ctx.stroke();
        ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 1.6; ctx.stroke();
      } else if (p.state === 'parry') {
        ctx.strokeStyle = GLINT; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(5, -20 + breathe, 14, -1.0, 1.0); ctx.stroke();
        ctx.strokeStyle = BRASS; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(3, -20 + breathe, 12, -0.9, 0.9); ctx.stroke();
      } else if (p.state === 'detonate') {
        ctx.fillStyle = VERM; ctx.strokeStyle = PAPER; ctx.lineWidth = 1.8;
        ctx.beginPath(); wobbleRectPath(ctx, 8, -28 + breathe, 13, 13, 77, 1); ctx.fill(); ctx.stroke();
      }
      if (p.state === 'heal') {
        ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -18 + breathe, 15 + Math.sin(t * 20) * 2, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.restore();
      ctx.restore();
    },

    // Thappa / Deemak wax-and-ink seal pips
    drawThappaMarks: function (ctx, x, y, count, maxCount, t, termite) {
      if (count <= 0) return;
      var totalW = count * 8 - 1;
      var startX = Math.round(x - totalW / 2);
      var my = Math.round(y - 9 + Math.sin(t * 7) * 1.2);
      for (var i = 0; i < count; i++) {
        var mx = startX + i * 8;
        ctx.save();
        ctx.translate(mx + 3.5, my + 3.5);
        ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.14);
        ctx.fillStyle = termite ? '#2b2016' : VERM;
        ctx.strokeStyle = INK; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = termite ? BRASS_LT : PAPER;
        ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
        ctx.restore();
      }
      if (termite || count >= maxCount) {
        ctx.strokeStyle = termite ? BRASS_LT : PAPER;
        ctx.lineWidth = 1;
        ctx.strokeRect(startX - 1.5, my - 1.5, totalW + 3, 10);
      }
    },

    // Unified Kalighat-ink enemies!
    drawEnemy: function (ctx, e, t, age) {
      ctx.save();
      var cx = Math.round(e.x + e.w / 2);
      var by = Math.round(e.y + e.h);
      var aged = age >= 40;
      var pralaya = age >= 100;
      var hf = e.hitFlash > 0;
      var bob = Math.sin(t * 5.5 + e.id) * 1.4;

      softShadow(ctx, cx, by, e.w * 0.52, 3);

      ctx.translate(cx, by);
      ctx.scale(e.facing, 1);
      setupBrush(ctx, 2.1);

      if (e.type === 'traffic_cop') {
        var coat = hf ? PAPER : (pralaya ? '#5b3f36' : (aged ? '#7c7050' : '#948358'));
        // Wide legs
        ctx.fillStyle = '#2d2624';
        ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-9, -1); ctx.lineTo(-3, -1); ctx.lineTo(-2, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -14); ctx.lineTo(3, -1); ctx.lineTo(9, -1); ctx.lineTo(7, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Slouched barrel torso (asymmetric)
        ctx.fillStyle = coat;
        ctx.beginPath(); ctx.moveTo(-11, -30 + bob); ctx.quadraticCurveTo(-2, -33 + bob, 11, -29 + bob); ctx.lineTo(9, -13 + bob); ctx.lineTo(-10, -13 + bob); ctx.closePath(); ctx.fill();
        ctx.stroke();
        hatch(ctx, -9, -28 + bob, 7, 14, 4, INK, 0.25);
        // Sam Browne belt + brass buckle
        ctx.strokeStyle = '#33221c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-9, -29 + bob); ctx.lineTo(8, -16 + bob); ctx.stroke();
        setupBrush(ctx, 2.1);
        ctx.fillStyle = BRASS; ctx.fillRect(-3, -21 + bob, 5, 4); ctx.strokeRect(-3, -21 + bob, 5, 4);
        // Asura head + curved bull horns + pith helmet + walrus mustache
        ctx.fillStyle = hf ? PAPER : (aged ? '#5d6b5e' : ASURA);
        ctx.beginPath(); ctx.ellipse(0, -37 + bob, 8.5, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = aged ? '#c2b9a5' : '#d8c584';
        ctx.beginPath(); ctx.moveTo(-11, -41 + bob); ctx.quadraticCurveTo(0, -50 + bob, 11, -41 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER; // curved horns
        ctx.beginPath(); ctx.moveTo(-8, -42 + bob); ctx.quadraticCurveTo(-15, -49 + bob, -10, -52 + bob); ctx.quadraticCurveTo(-10, -47 + bob, -6, -43 + bob); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, -42 + bob); ctx.quadraticCurveTo(15, -49 + bob, 10, -52 + bob); ctx.quadraticCurveTo(10, -47 + bob, 6, -43 + bob); ctx.fill(); ctx.stroke();
        // Mustache + fierce eye
        ctx.fillStyle = aged ? KHADI : INK;
        ctx.beginPath(); ctx.moveTo(-2, -33 + bob); ctx.quadraticCurveTo(6, -34 + bob, 10, -29 + bob); ctx.quadraticCurveTo(4, -30 + bob, -2, -31 + bob); ctx.fill();
        ctx.fillStyle = VERM; ctx.fillRect(2, -38 + bob, 3, 2);
        // Octagonal STOP baton
        var sw = e.state === 'attack' ? 0.9 : (e.state === 'windup' ? -0.95 : -0.15);
        ctx.save(); ctx.translate(9, -24 + bob); ctx.rotate(sw);
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -18); ctx.stroke();
        ctx.fillStyle = VERM; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, -22, 6, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.fillRect(-3.5, -23, 7, 2);
        ctx.restore();
      } else if (e.type === 'stamp_clerk') {
        var shirt = hf ? PAPER : (aged ? '#8c7e65' : KHADI);
        // Hunched babu silhouette
        ctx.fillStyle = shirt;
        ctx.beginPath(); ctx.moveTo(-12, -2 + bob * 0.2); ctx.quadraticCurveTo(-13, -27 + bob, 2, -29 + bob);
        ctx.quadraticCurveTo(12, -26 + bob, 10, -2 + bob * 0.2); ctx.closePath(); ctx.fill();
        ctx.stroke();
        hatch(ctx, -10, -24 + bob, 8, 20, 4, INK, 0.22);
        // Hanging crooked tie
        ctx.fillStyle = RUST;
        ctx.beginPath(); ctx.moveTo(2, -26 + bob); ctx.lineTo(5, -26 + bob); ctx.lineTo(4, -10 + bob); ctx.lineTo(0, -12 + bob); ctx.closePath(); ctx.fill();
        // Head + spectacles
        ctx.fillStyle = hf ? PAPER : (pralaya ? '#9e6b62' : SKIN);
        ctx.beginPath(); ctx.ellipse(3, -34 + bob, 7.5, 6.8, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = aged ? KHADI : INK;
        ctx.beginPath(); ctx.arc(-1, -37 + bob, 5, Math.PI * 0.6, Math.PI * 1.9); ctx.fill();
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(6, -34 + bob, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.fillRect(6, -35 + bob, 1.8, 1.8);
        // Heavy wooden stamp hammer dripping vermilion ink
        var lift = e.state === 'windup' ? -13 : (e.state === 'attack' ? 9 : -2);
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(10, -8 + lift); ctx.lineTo(10, -26 + lift); ctx.stroke();
        ctx.fillStyle = RUST_DK; ctx.lineWidth = 1.8;
        ctx.beginPath(); wobbleRectPath(ctx, 4, -34 + lift, 13, 9, 44, 0.8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = VERM; ctx.fillRect(4, -26 + lift, 13, 3);
      } else if (e.type === 'vetal') {
        var skin = hf ? PAPER : (aged ? '#586962' : ASURA);
        var cr = e.state === 'windup' ? 5 : 0;
        // Wiry arched beast-imp silhouette
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.moveTo(-9, -12 + cr); ctx.quadraticCurveTo(-8, -28 + cr, 4, -26 + cr);
        ctx.quadraticCurveTo(10, -20 + cr, 6, -9 + cr); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Loin cloth wrap
        ctx.fillStyle = RUST; ctx.fillRect(-6, -15 + cr, 11, 5); ctx.strokeRect(-6, -15 + cr, 11, 5);
        // Bent legs
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.moveTo(-5, -10 + cr); ctx.lineTo(-8, -1); ctx.lineTo(-3, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -10 + cr); ctx.lineTo(6, -1); ctx.lineTo(9, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Head + pointed bat ears + fangs
        ctx.beginPath(); ctx.ellipse(4, -30 + bob + cr, 6.5, 6, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-1, -34 + bob + cr); ctx.lineTo(-7, -42 + bob + cr); ctx.lineTo(2, -36 + bob + cr); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(6, -34 + bob + cr); ctx.lineTo(10, -42 + bob + cr); ctx.lineTo(9, -32 + bob + cr); ctx.fill(); ctx.stroke();
        ctx.fillStyle = VERM; ctx.fillRect(6, -31 + bob + cr, 2.5, 2);
        // Curving claws
        ctx.strokeStyle = PAPER; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(9, -20 + cr); ctx.quadraticCurveTo(17, -18 + cr, 19, -13 + cr); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, -16 + cr); ctx.quadraticCurveTo(15, -14 + cr, 17, -9 + cr); ctx.stroke();
      } else if (e.type === 'auntie') {
        var saree = hf ? PAPER : (pralaya ? '#5e1d26' : (aged ? '#84343e' : '#9c2d3a'));
        // Sculptural hand-draped Kalighat saree bell silhouette
        ctx.fillStyle = saree;
        ctx.beginPath(); ctx.moveTo(-8, -28 + bob); ctx.quadraticCurveTo(-13, -12, -11, -1);
        ctx.lineTo(11, -1); ctx.quadraticCurveTo(12, -16, 8, -28 + bob); ctx.closePath(); ctx.fill();
        ctx.stroke();
        hatch(ctx, -9, -24 + bob, 7, 21, 4, INK, 0.22);
        // Ochre pallu border sweep
        ctx.strokeStyle = BRASS; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-8, -26 + bob); ctx.quadraticCurveTo(2, -15 + bob, 10, -4); ctx.stroke();
        setupBrush(ctx, 2.1);
        // Head + tight hair bun + glasses
        ctx.fillStyle = hf ? PAPER : SKIN;
        ctx.beginPath(); ctx.ellipse(0, -35 + bob, 6.8, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = aged ? KHADI : INK;
        ctx.beginPath(); ctx.arc(-7, -37 + bob, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -38 + bob, 6.5, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(4, -35 + bob, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.fillRect(4, -36 + bob, 1.5, 1.5);
        // Raised worn leather chappal
        var chUp = e.state === 'windup' ? -7 : 0;
        ctx.save(); ctx.translate(9, -26 + bob + chUp); ctx.rotate(e.state === 'windup' ? -0.6 : 0.1);
        ctx.fillStyle = RUST; ctx.beginPath(); ctx.ellipse(2, 0, 6.5, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (e.type === 'crow_scout') {
        var wing = Math.sin(t * 16 + e.id) * 8;
        ctx.fillStyle = hf ? PAPER : '#1c1518';
        ctx.beginPath(); ctx.ellipse(0, -14 + bob, 11, 6.5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Sweeping brush wings
        ctx.beginPath(); ctx.moveTo(-2, -16 + bob); ctx.quadraticCurveTo(-18, -28 + bob + wing, -26, -12 + bob + wing * 0.7); ctx.quadraticCurveTo(-12, -10 + bob, -2, -12 + bob); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -17 + bob); ctx.quadraticCurveTo(14, -30 + bob - wing, 22, -16 + bob - wing * 0.6); ctx.quadraticCurveTo(10, -11 + bob, 2, -13 + bob); ctx.fill(); ctx.stroke();
        // Hooked beak + twine brass tag
        ctx.fillStyle = BRASS;
        ctx.beginPath(); ctx.moveTo(9, -16 + bob); ctx.lineTo(18, -14 + bob); ctx.lineTo(9, -11 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = VERM; ctx.fillRect(5, -16 + bob, 2, 2);
        ctx.fillStyle = BRASS_LT; ctx.fillRect(-3, -8 + bob, 5, 4); ctx.strokeRect(-3, -8 + bob, 5, 4);
      } else if (e.type === 'shadow_echo') {
        // Real torn-ink mirror of Jhingur's Patal Rogue silhouette!
        ctx.restore();
        var echoPose = { x: e.x, y: e.y, w: e.w, h: e.h, vx: e.vx, vy: e.vy, facing: e.facing, onGround: true, state: e.state === 'guard' ? 'parry' : (e.state === 'attack' ? 'attack' : 'idle'), comboStep: 1, invuln: 0 };
        ctx.save();
        ctx.globalAlpha = 0.85;
        Sprites.drawPlayer(ctx, echoPose, t, true);
        ctx.restore();
        ctx.save();
        ctx.translate(cx, by);
        ctx.scale(e.facing, 1);
      }

      if (e.state === 'guard') {
        ctx.strokeStyle = GLINT; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(7, -20 + bob, 14, -1.0, 1.0); ctx.stroke();
      }

      // Telegraph! Paper-white 4-point glint = parryable, vermilion ! = unparryable dodge
      if (e.state === 'windup') {
        if (e.unparryable) {
          ctx.fillStyle = VERM;
          ctx.beginPath(); ctx.moveTo(6, -50 + bob); ctx.lineTo(12, -50 + bob); ctx.lineTo(10, -34 + bob); ctx.lineTo(8, -34 + bob); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(9, -29 + bob, 3, 0, Math.PI * 2); ctx.fill();
        } else {
          var gp = 7 + Math.sin(t * 32) * 2;
          ctx.fillStyle = GLINT;
          ctx.beginPath();
          ctx.moveTo(9, -32 + bob - gp); ctx.lineTo(11, -32 + bob - 2); ctx.lineTo(9 + gp, -32 + bob);
          ctx.lineTo(11, -32 + bob + 2); ctx.lineTo(9, -32 + bob + gp); ctx.lineTo(7, -32 + bob + 2);
          ctx.lineTo(9 - gp, -32 + bob); ctx.lineTo(7, -32 + bob - 2); ctx.closePath(); ctx.fill();
        }
      }

      ctx.restore();

      // Compact hand-inked HP bar
      if (e.type !== 'shadow_echo' || e.hp < e.maxHp) {
        var bw = Math.max(22, e.w + 4);
        var bx = Math.round(e.x + e.w / 2 - bw / 2);
        var byy = Math.round(e.y - 6);
        ctx.fillStyle = INK; ctx.fillRect(bx - 1, byy - 1, bw + 2, 5);
        ctx.fillStyle = '#3a221f'; ctx.fillRect(bx, byy, bw, 3);
        ctx.fillStyle = e.type === 'shadow_echo' ? BRASS : VERM;
        ctx.fillRect(bx, byy, bw * KP.clamp(e.hp / e.maxHp, 0, 1), 3);
      }
      Sprites.drawThappaMarks(ctx, e.x + e.w / 2, e.y - 7, e.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, e.termite);
      if (e.type === 'shadow_echo' && e.echoMode) {
        ctx.fillStyle = PAPER;
        ctx.font = 'bold 7px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(e.echoMode.toUpperCase() + ' ECHO', Math.round(e.x + e.w / 2), Math.round(e.y - 17));
      }
    },

    // Monumental Kalighat-ink Bosses!
    drawBoss: function (ctx, b, t, age) {
      ctx.save();
      var cx = Math.round(b.x + b.w / 2);
      var by = Math.round(b.y + b.h);
      var hf = b.hitFlash > 0;
      var bob = Math.sin(t * 4.2) * 2;
      var p2 = b.phase >= 2;
      var p3 = b.phase >= 3;

      softShadow(ctx, cx, by, b.w * 0.58, 4.5);
      ctx.translate(cx, by);
      ctx.scale(b.facing, 1);
      setupBrush(ctx, 2.8);

      if (b.bossId === 'yaksha') {
        // Towering curved-horn Gate-Inspector
        ctx.fillStyle = '#29221f';
        ctx.beginPath(); ctx.moveTo(-19, -24); ctx.lineTo(-22, -1); ctx.lineTo(-6, -1); ctx.lineTo(-4, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, -24); ctx.lineTo(6, -1); ctx.lineTo(22, -1); ctx.lineTo(19, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Greatcoat shoulders
        ctx.fillStyle = hf ? PAPER : (p2 ? '#5e3c2c' : '#7b6c46');
        ctx.beginPath(); ctx.moveTo(-28, -62 + bob); ctx.quadraticCurveTo(0, -68 + bob, 28, -60 + bob);
        ctx.lineTo(22, -18 + bob); ctx.lineTo(-24, -18 + bob); ctx.closePath(); ctx.fill();
        ctx.stroke();
        hatch(ctx, -23, -58 + bob, 17, 37, 5, INK, 0.28);
        // Brass badge & sash
        ctx.fillStyle = VERM;
        ctx.beginPath(); ctx.moveTo(-24, -56 + bob); ctx.lineTo(16, -24 + bob); ctx.lineTo(10, -18 + bob); ctx.lineTo(-26, -48 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(-4, -39 + bob, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Head + sweeping bull horns + visor cap
        ctx.fillStyle = hf ? PAPER : ASURA;
        ctx.beginPath(); ctx.ellipse(0, -76 + bob, 18, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2d3933';
        ctx.beginPath(); ctx.moveTo(-24, -84 + bob); ctx.quadraticCurveTo(0, -96 + bob, 24, -84 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.moveTo(-16, -86 + bob); ctx.quadraticCurveTo(-30, -104 + bob, -18, -110 + bob); ctx.quadraticCurveTo(-18, -96 + bob, -10, -87 + bob); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(16, -86 + bob); ctx.quadraticCurveTo(30, -104 + bob, 18, -110 + bob); ctx.quadraticCurveTo(18, -96 + bob, 10, -87 + bob); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p2 ? VERM : BRASS_LT;
        ctx.beginPath(); ctx.arc(-7, -75 + bob, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8, -75 + bob, 3, 0, Math.PI * 2); ctx.fill();
        // Curved brass ledger-blade
        var rot = b.state === 'windup' ? -0.9 : (b.state === 'attack' ? 0.65 : -0.18);
        ctx.save(); ctx.translate(22, -46 + bob); ctx.rotate(rot);
        ctx.fillStyle = b.unparryable ? VERM : KHADI;
        ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-4, -44); ctx.quadraticCurveTo(4, -56, 10, -38); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (b.bossId === 'chappali') {
        // Grievance Inspector Chappali — dramatic Kalighat draped goddess-rakshasi!
        ctx.fillStyle = hf ? PAPER : (p2 ? '#6e1922' : '#9c2531');
        ctx.beginPath(); ctx.moveTo(-20, -60 + bob); ctx.quadraticCurveTo(-34, -30, -28, -1);
        ctx.lineTo(28, -1); ctx.quadraticCurveTo(34, -30, 20, -60 + bob); ctx.closePath(); ctx.fill();
        ctx.stroke();
        hatch(ctx, -24, -52 + bob, 14, 46, 5, INK, 0.25);
        ctx.strokeStyle = BRASS; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(-18, -56 + bob); ctx.quadraticCurveTo(0, -32 + bob, 26, -8); ctx.stroke();
        setupBrush(ctx, 2.8);
        ctx.fillStyle = hf ? PAPER : SKIN;
        ctx.beginPath(); ctx.ellipse(0, -72 + bob, 16, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Asymmetric grand hair bun + arched Kalighat brows
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(-18, -80 + bob, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, -78 + bob, 15, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.ellipse(-6, -71 + bob, 4.5, 3, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(7, -71 + bob, 4.5, 3, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = VERM;
        ctx.beginPath(); ctx.arc(-6, -71 + bob, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(7, -71 + bob, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(1, -78 + bob, 2.4, 0, Math.PI * 2); ctx.fill(); // bindi stamp
        // Orbiting stamped leather chappals
        var nCh = p2 ? 4 : 2;
        for (var c = 0; c < nCh; c++) {
          var ang = t * (p2 ? 3.2 : 2.0) + c * (Math.PI * 2 / nCh);
          var ox = Math.cos(ang) * 38;
          var oy = -48 + Math.sin(ang) * 18;
          ctx.save(); ctx.translate(ox, oy); ctx.rotate(ang);
          ctx.fillStyle = c % 2 === 0 ? BRASS : RUST;
          ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      } else if (b.bossId === 'kaga') {
        // Towering Crow-Bureaucrat wearing Jhingur's stolen shadow!
        var cloak = hf ? PAPER : (p3 ? '#0e090c' : '#181116');
        if (p3) {
          // Ink-antler branches
          ctx.strokeStyle = VERM; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(-8, -86 + bob); ctx.quadraticCurveTo(-28, -104 + bob, -34, -118 + bob); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(8, -86 + bob); ctx.quadraticCurveTo(28, -104 + bob, 34, -118 + bob); ctx.stroke();
          setupBrush(ctx, 2.8);
        }
        var flap = Math.sin(t * (p2 ? 8 : 4.5)) * 12;
        // Sweeping feathered brush wings
        ctx.fillStyle = '#241a21';
        ctx.beginPath(); ctx.moveTo(-12, -62 + bob); ctx.quadraticCurveTo(-46, -84 + bob + flap, -52, -32 + bob + flap * 0.5); ctx.quadraticCurveTo(-28, -22 + bob, -12, -36 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(12, -62 + bob); ctx.quadraticCurveTo(46, -84 + bob - flap, 52, -32 + bob - flap * 0.5); ctx.quadraticCurveTo(28, -22 + bob, 12, -36 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Trench coat silhouette stitched from stolen shadow
        ctx.fillStyle = cloak;
        ctx.beginPath(); ctx.moveTo(-18, -64 + bob); ctx.quadraticCurveTo(0, -70 + bob, 18, -64 + bob); ctx.lineTo(24, -1); ctx.lineTo(-22, -1); ctx.closePath(); ctx.fill();
        ctx.stroke();
        hatch(ctx, -17, -56 + bob, 14, 52, 5, '#4f363f', 0.35);
        ctx.strokeStyle = VERM; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-18, -32 + bob); ctx.lineTo(20, -28 + bob); ctx.stroke();
        setupBrush(ctx, 2.8);
        // Crow head + curved beak + brass monocle
        ctx.fillStyle = hf ? PAPER : '#1c151c';
        ctx.beginPath(); ctx.ellipse(0, -76 + bob, 13, 12, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = BRASS;
        ctx.beginPath(); ctx.moveTo(10, -79 + bob); ctx.quadraticCurveTo(28, -76 + bob, 32, -67 + bob); ctx.lineTo(10, -70 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(5, -77 + bob, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(6, -77 + bob, 2.2, 0, Math.PI * 2); ctx.fill();
        // Orbiting stamped court slips
        for (var s = 0; s < (p3 ? 5 : 3); s++) {
          var sa = t * 2.2 + s * 2.1;
          ctx.save(); ctx.translate(Math.cos(sa) * 34, -50 + Math.sin(sa) * 14); ctx.rotate(sa * 0.6);
          ctx.fillStyle = PAPER; ctx.fillRect(-4, -5, 8, 10);
          ctx.fillStyle = VERM; ctx.fillRect(-3, -1, 6, 3);
          ctx.restore();
        }
      }

      if (b.state === 'guard') {
        ctx.strokeStyle = GLINT; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(12, -48 + bob, 26, -1.0, 1.0); ctx.stroke();
      }

      if (b.state === 'windup') {
        if (b.unparryable) {
          ctx.fillStyle = VERM;
          ctx.beginPath(); ctx.moveTo(-4, -108 + bob); ctx.lineTo(4, -108 + bob); ctx.lineTo(2, -88 + bob); ctx.lineTo(-2, -88 + bob); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(0, -82 + bob, 4, 0, Math.PI * 2); ctx.fill();
        } else {
          var bg = 13 + Math.sin(t * 30) * 3;
          ctx.fillStyle = GLINT;
          ctx.beginPath();
          ctx.moveTo(14, -66 + bob - bg); ctx.lineTo(17, -66 + bob - 3); ctx.lineTo(14 + bg, -66 + bob);
          ctx.lineTo(17, -66 + bob + 3); ctx.lineTo(14, -66 + bob + bg); ctx.lineTo(11, -66 + bob + 3);
          ctx.lineTo(14 - bg, -66 + bob); ctx.lineTo(11, -66 + bob - 3); ctx.closePath(); ctx.fill();
        }
      }

      if (b.state === 'stagger') {
        for (var k = 0; k < 3; k++) {
          var sx = Math.cos(t * 7 + k * 2.1) * 18;
          ctx.fillStyle = BRASS_LT; ctx.beginPath(); ctx.arc(sx, -104 + bob, 3, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.restore();
      Sprites.drawThappaMarks(ctx, b.x + b.w / 2, b.y - 12, b.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, b.termite);
    },

    // Unified Kalighat-ink NPCs
    drawNpc: function (ctx, npc, t, age) {
      ctx.save();
      var cx = Math.round(npc.x);
      var by = Math.round(npc.y);
      var bob = Math.sin(t * 3 + cx * 0.1) * 1;
      softShadow(ctx, cx, by, 12, 3);
      ctx.translate(cx, by);
      setupBrush(ctx, 2.0);

      if (npc.id === 'chaiwala') {
        var gs = age >= 80;
        var old = age >= 45 && !gs;
        // Flared Kalighat kurta & draped cloth shoulder towel
        ctx.fillStyle = gs ? INDIGO : (old ? OCHRE : KHADI);
        ctx.beginPath(); ctx.moveTo(-7, -25 + bob); ctx.quadraticCurveTo(-12, -14 + bob, -12, -1);
        ctx.lineTo(11, -1); ctx.quadraticCurveTo(13, -15 + bob, 9, -25 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.moveTo(-6, -24 + bob); ctx.quadraticCurveTo(-3, -10 + bob, -7, -2); ctx.lineTo(3, -2); ctx.quadraticCurveTo(6, -12 + bob, 1, -24 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Gamcha/towel draped across left shoulder
        ctx.fillStyle = RUST;
        ctx.beginPath(); ctx.moveTo(-8, -25 + bob); ctx.lineTo(-2, -25 + bob); ctx.lineTo(-5, -10 + bob); ctx.lineTo(-10, -11 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.ellipse(0, -33 + bob, 6.8, 6.2, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = old ? KHADI : INK;
        ctx.beginPath(); ctx.arc(0, -35 + bob, 6.8, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
        if (!gs) {
          ctx.beginPath(); ctx.moveTo(-5, -30 + bob); ctx.quadraticCurveTo(2, -33 + bob, 8, -28 + bob); ctx.lineWidth = 2.2; ctx.strokeStyle = old ? KHADI : INK; ctx.stroke();
          setupBrush(ctx, 2.0);
        }
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(2.5, -34 + bob, 1.1, 0, Math.PI * 2); ctx.fill();
        // Arm pouring brass kettle + steam curl
        ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(6, -21 + bob); ctx.lineTo(11, -18 + bob); ctx.stroke();
        setupBrush(ctx, 1.8);
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.ellipse(14, -18 + bob, 5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(239,226,198,0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(15, -23 + bob); ctx.quadraticCurveTo(18, -29 + bob - ((t * 8) % 6), 14, -35 + bob - ((t * 8) % 6)); ctx.stroke();
      } else if (npc.id === 'engineer') {
        // Asymmetric mechanic tunic + belt + wide utility trousers
        ctx.fillStyle = age >= 60 ? '#4d4642' : INDIGO;
        ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-10, -1); ctx.lineTo(-1, -1); ctx.lineTo(1, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(2, -1); ctx.lineTo(10, -1); ctx.lineTo(8, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = RUST;
        ctx.beginPath(); ctx.moveTo(-8, -26 + bob); ctx.quadraticCurveTo(0, -29 + bob, 9, -25 + bob); ctx.lineTo(9, -12 + bob); ctx.lineTo(-9, -12 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#33221c'; ctx.fillRect(-9, -14 + bob, 18, 2.5);
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.ellipse(0, -33 + bob, 6.6, 6.2, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Bandana wrap with knotted trailing tail + brass goggles
        ctx.fillStyle = OCHRE; ctx.beginPath(); ctx.arc(0, -36 + bob, 6.9, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-6, -36 + bob); ctx.lineTo(-13, -32 + bob + Math.sin(t * 7) * 1.5); ctx.lineTo(-9, -29 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(-2, -33 + bob, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(4, -33 + bob, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Angled forearm holding curved steel wrench
        ctx.save(); ctx.translate(9, -22 + bob); ctx.rotate(-0.28 + Math.sin(t * 3) * 0.08);
        ctx.strokeStyle = KHADI; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -10); ctx.stroke();
        ctx.fillStyle = KHADI; ctx.beginPath(); ctx.arc(0, -12, 4, 0.5, Math.PI * 2 - 0.5); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (npc.id === 'auntie') {
        ctx.fillStyle = age >= 60 ? '#6e303a' : '#9c2d3a';
        ctx.beginPath(); ctx.moveTo(-8, -26 + bob); ctx.quadraticCurveTo(-13, -12, -10, -1); ctx.lineTo(10, -1); ctx.quadraticCurveTo(12, -16, 8, -26 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -24 + bob); ctx.quadraticCurveTo(2, -14, 9, -4); ctx.stroke();
        setupBrush(ctx, 2.0);
        ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(0, -33 + bob, 6.2, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = age >= 50 ? KHADI : INK; ctx.beginPath(); ctx.arc(-6, -35 + bob, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.fillRect(1, -34 + bob, 4, 2.5);
        ctx.fillStyle = RUST; ctx.fillRect(9, -22 + bob, 5, 9); ctx.strokeRect(9, -22 + bob, 5, 9);
      }
      ctx.restore();
    },

    // Hand-inked sagging Chai Tapri stall (handbill serif sign!)
    drawChaiTapri: function (ctx, x, y, t, age, pal, area) {
      ctx.save();
      var cx = Math.round(x);
      var by = Math.round(y);
      var decay = age >= 60 ? 2 : (age >= 30 ? 1 : 0);
      var areaSigns = { bazaar: 'TAPRI #04', sarkari: 'CANTEEN B-12', stepwell: 'BAOLI CHAI', roof: 'LAST STOP' };
      var sign = area === 'bazaar' ? (age >= 80 ? 'CHAI GEN-3' : (age >= 40 ? 'SHARMA CHAI' : 'TAPRI #04')) : (areaSigns[area] || 'TAPRI #04');
      setupBrush(ctx, 2.0);

      // Slight crooked bamboo posts
      ctx.strokeStyle = '#3b2419'; ctx.lineWidth = 4.5;
      ctx.beginPath(); wobbleLine(ctx, cx - 34, by, cx - 32 - decay, by - 58, 12, 1.2); ctx.stroke();
      ctx.beginPath(); wobbleLine(ctx, cx + 31, by, cx + 33 + decay, by - 58, 22, 1.2); ctx.stroke();

      // Sagging corrugated tin awning
      ctx.fillStyle = decay === 2 ? '#4d2b24' : (decay === 1 ? '#6e4e35' : RUST);
      setupBrush(ctx, 2.0);
      ctx.beginPath();
      ctx.moveTo(cx - 44, by - 56);
      ctx.quadraticCurveTo(cx, by - 64 + decay * 3, cx + 44, by - 55 + decay);
      ctx.lineTo(cx + 42, by - 48 + decay);
      ctx.quadraticCurveTo(cx, by - 54 + decay * 3, cx - 42, by - 49);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Hand-painted weathered woodblock sign
      ctx.fillStyle = '#241815';
      wobbleRectPath(ctx, cx - 31, by - 77, 62, 15, 31, 0.9);
      ctx.fill();
      ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = decay === 2 ? '#d98f6c' : PAPER;
      ctx.font = 'bold 8px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(sign, cx, by - 66);

      // Subtle warm lantern cone (NO gaudy neon circle)
      ctx.fillStyle = 'rgba(229, 190, 106, ' + (0.14 + Math.sin(t * 5) * 0.03) + ')';
      ctx.beginPath(); ctx.moveTo(cx - 4, by - 48); ctx.lineTo(cx - 30, by); ctx.lineTo(cx + 30, by); ctx.lineTo(cx + 4, by - 48); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, by - 52); ctx.lineTo(cx, by - 45); ctx.stroke();
      ctx.fillStyle = '#fff0b8'; ctx.beginPath(); ctx.arc(cx, by - 43, 3.2, 0, Math.PI * 2); ctx.fill();

      // Wooden counter table
      ctx.fillStyle = decay === 2 ? '#3b2c25' : '#5e3b26';
      wobbleRectPath(ctx, cx - 29, by - 22, 58, 22, 41, 0.9);
      ctx.fill();
      setupBrush(ctx, 2.0); ctx.stroke();
      hatch(ctx, cx - 27, by - 18, 52, 16, 6, INK, 0.25);
      ctx.fillStyle = '#8a5d3b'; ctx.fillRect(cx - 28, by - 22, 56, 4);

      // Brass kettle + steam curl
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.ellipse(cx - 12, by - 26, 6.5, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(239, 226, 198, 0.52)'; ctx.lineWidth = 1.2;
      for (var i = 0; i < 2; i++) {
        var sy = ((t * 14 + i * 10) % 18);
        ctx.beginPath(); ctx.moveTo(cx - 12 + i * 4, by - 31); ctx.quadraticCurveTo(cx - 9 + i * 4, by - 36 - sy * 0.5, cx - 14 + i * 4, by - 38 - sy); ctx.stroke();
      }
      // Tilted cutting-chai glasses
      ctx.fillStyle = KHADI;
      ctx.fillRect(cx + 6, by - 28, 4, 6); ctx.fillRect(cx + 12, by - 28, 4, 6); ctx.fillRect(cx + 18, by - 27, 4, 5);
      // Drooping marigold garland
      ctx.fillStyle = decay === 2 ? '#6e493a' : (decay === 1 ? '#b87635' : '#d98f24');
      for (var g = -34; g <= 34; g += 8) {
        ctx.beginPath(); ctx.arc(cx + g, by - 47 + Math.sin(g * 0.12) * 2, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    },

    // Unified Kalighat-ink woodblock Portraits (NO blocky stacked rectangles!)
    drawPortrait: function (ctx, who, x, y, size, talking, t, age) {
      if (KP.anim) {
        var idxMap = { jhingur: 0, chaiwala: 1, engineer: 2, auntie: 3, yaksha: 4, chappali: 5, kaga: 6, pa: 7 };
        var sp = idxMap[who] !== undefined ? idxMap[who] : 7;
        var mouth = talking && (Math.floor(t * 12) % 2 === 0) ? 1 : 0;
        if (KP.anim.draw(ctx, 'portraits', sp + mouth * 8, x, y, size / 128, 1)) return;
      }

      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      var sc = size / 64;
      ctx.scale(sc, sc);
      var mouthOpen = talking && (Math.floor(t * 12) % 2 === 0);

      // Aged handbill paper portrait background with subtle crosshatch corner
      ctx.fillStyle = '#241918';
      ctx.fillRect(0, 0, 64, 64);
      hatch(ctx, 0, 0, 64, 64, 6, '#3d2824', 0.4);
      setupBrush(ctx, 2.0);

      if (who === 'jhingur') {
        // Rogue tunic + flowing indigo gamcha scarf + neck shadow
        ctx.fillStyle = RUST; ctx.beginPath(); ctx.moveTo(6, 64); ctx.quadraticCurveTo(32, 42, 58, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = RUST_DK; ctx.beginPath(); ctx.moveTo(10, 64); ctx.quadraticCurveTo(22, 52, 26, 64); ctx.closePath(); ctx.fill();
        ctx.fillStyle = SKIN_DK; ctx.fillRect(28, 40, 8, 9);
        ctx.fillStyle = INDIGO;
        ctx.beginPath(); ctx.moveTo(12, 52); ctx.quadraticCurveTo(32, 40, 52, 52); ctx.quadraticCurveTo(48, 59, 32, 54); ctx.quadraticCurveTo(16, 59, 12, 52); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Ears + contoured teenage face + warm cheek shade
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.ellipse(19, 29, 3, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(45, 29, 3, 4.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(32, 29, 13, 14.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(24, 31, 7.8, 1.0, 3.7); ctx.fill();
        // Windswept Kalighat hair tufts
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.moveTo(17, 26); ctx.quadraticCurveTo(22, 6, 40, 9); ctx.quadraticCurveTo(48, 12, 47, 26); ctx.quadraticCurveTo(34, 15, 17, 26); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(28, 11); ctx.quadraticCurveTo(39, 1, 45, 12); ctx.quadraticCurveTo(38, 9, 32, 14); ctx.closePath(); ctx.fill();
        // Determined brows + almond eyes + catchlights + nose bridge
        ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(21.5, 23.5); ctx.quadraticCurveTo(26, 21.5, 29.5, 24); ctx.moveTo(34.5, 24); ctx.quadraticCurveTo(38, 21.5, 42.5, 23.5); ctx.stroke();
        setupBrush(ctx, 1.2);
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.ellipse(25.5, 28, 3.6, 2.4, -0.04, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(38.5, 28, 3.6, 2.4, 0.04, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(26.2, 28, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(38.8, 28, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.fillRect(26.6, 26.8, 1, 1); ctx.fillRect(39.2, 26.8, 1, 1);
        ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(32, 27); ctx.quadraticCurveTo(34, 32, 31, 34); ctx.stroke();
        ctx.fillStyle = '#4a181c'; ctx.beginPath(); ctx.ellipse(32, 38.5, 4.2, mouthOpen ? 3.5 : 1.3, 0, 0, Math.PI * 2); ctx.fill();
      } else if (who === 'chaiwala') {
        var gs = age >= 80; var old = age >= 45 && !gs;
        ctx.fillStyle = gs ? INDIGO : (old ? OCHRE : KHADI);
        ctx.beginPath(); ctx.moveTo(4, 64); ctx.quadraticCurveTo(32, 42, 60, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Gamcha shoulder cloth + kurta placket
        ctx.fillStyle = RUST; ctx.beginPath(); ctx.moveTo(10, 56); ctx.lineTo(22, 47); ctx.lineTo(20, 64); ctx.lineTo(8, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN_DK; ctx.fillRect(28, 42, 8, 9);
        // Ears + curved head silhouette
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.ellipse(18, 29, 3.2, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(46, 29, 3.2, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(32, 29, 13.5, 15.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(24, 31, 8.5, 1.0, 3.7); ctx.fill();
        // Hair + brow arches + almond eyes + nose bridge
        ctx.fillStyle = old ? KHADI : INK;
        ctx.beginPath(); ctx.moveTo(18, 24); ctx.quadraticCurveTo(22, 8, 32, 9); ctx.quadraticCurveTo(44, 9, 46, 24); ctx.quadraticCurveTo(32, 16, 18, 24); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = old ? KHADI : INK; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(21, 23); ctx.quadraticCurveTo(26, 20, 29, 23); ctx.moveTo(35, 23); ctx.quadraticCurveTo(39, 20, 43, 23); ctx.stroke();
        setupBrush(ctx, 1.2);
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.ellipse(25.5, 27, 3.8, 2.3, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(38.5, 27, 3.8, 2.3, 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(26, 27, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(38, 27, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(32, 27); ctx.quadraticCurveTo(34, 32, 31, 34); ctx.stroke();
        if (!gs) {
          ctx.fillStyle = old ? KHADI : INK;
          ctx.beginPath(); ctx.moveTo(19, 36); ctx.quadraticCurveTo(26, 32, 32, 35); ctx.quadraticCurveTo(38, 32, 45, 36);
          ctx.quadraticCurveTo(41, 40, 32, 37.5); ctx.quadraticCurveTo(23, 40, 19, 36); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#4a181c'; ctx.beginPath(); ctx.ellipse(32, 40.5, 4.2, mouthOpen ? 3.2 : 1.1, 0, 0, Math.PI * 2); ctx.fill();
      } else if (who === 'engineer') {
        // Mechanic tunic + rust vest strap + neck shadow
        ctx.fillStyle = INDIGO; ctx.beginPath(); ctx.moveTo(6, 64); ctx.quadraticCurveTo(32, 42, 58, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = RUST; ctx.beginPath(); ctx.moveTo(14, 64); ctx.quadraticCurveTo(32, 47, 50, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN_DK; ctx.fillRect(28, 42, 8, 8);
        // Ears + contoured face + cheek smudge
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.ellipse(18, 30, 3, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(46, 30, 3, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(32, 30, 13.5, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(24, 31, 8, 1.0, 3.7); ctx.fill();
        // Knotted ochre bandana + trailing tie
        ctx.fillStyle = OCHRE;
        ctx.beginPath(); ctx.moveTo(17, 24); ctx.quadraticCurveTo(22, 8, 43, 12); ctx.quadraticCurveTo(47, 16, 47, 24); ctx.quadraticCurveTo(32, 18, 17, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(16, 20); ctx.lineTo(8, 28); ctx.lineTo(14, 31); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Brass strap + welder goggles (brass lens left, clear almond eye right)
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(18, 26); ctx.lineTo(46, 26); ctx.stroke();
        setupBrush(ctx, 1.6);
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(25, 26.5, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(239,226,198,0.65)'; ctx.beginPath(); ctx.ellipse(23.5, 24.5, 2.2, 1.2, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(39.5, 26.5, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(40, 26.5, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(32, 28); ctx.quadraticCurveTo(34, 33, 31, 35); ctx.stroke();
        ctx.fillStyle = 'rgba(23,17,16,0.28)'; ctx.beginPath(); ctx.ellipse(24, 36, 3.2, 1.8, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3b1515'; ctx.beginPath(); ctx.ellipse(32, 39.5, 4.6, mouthOpen ? 3.8 : 1.4, 0, 0, Math.PI * 2); ctx.fill();
      } else if (who === 'auntie' || who === 'chappali') {
        var boss = who === 'chappali';
        ctx.fillStyle = boss ? '#8a1e29' : '#9c2d3a'; ctx.beginPath(); ctx.moveTo(4, 64); ctx.quadraticCurveTo(32, 40, 60, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Draped saree border + brass/ochre pallu
        ctx.strokeStyle = BRASS; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(10, 60); ctx.quadraticCurveTo(30, 47, 52, 62); ctx.stroke();
        setupBrush(ctx, 2.0);
        ctx.fillStyle = SKIN_DK; ctx.fillRect(28, 41, 8, 8);
        // Side bun with brass hairpin + contoured head
        ctx.fillStyle = age >= 50 && !boss ? KHADI : INK;
        ctx.beginPath(); ctx.arc(14, 21, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = BRASS; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(8, 13); ctx.lineTo(20, 27); ctx.stroke();
        setupBrush(ctx, 2.0);
        ctx.fillStyle = SKIN;
        ctx.beginPath(); ctx.ellipse(46, 30, 2.8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(32, 30, 13.5, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SKIN_DK; ctx.beginPath(); ctx.arc(24, 31, 8, 1.0, 3.7); ctx.fill();
        ctx.fillStyle = age >= 50 && !boss ? KHADI : INK;
        ctx.beginPath(); ctx.moveTo(18, 25); ctx.quadraticCurveTo(22, 8, 32, 9); ctx.quadraticCurveTo(44, 9, 46, 25); ctx.quadraticCurveTo(32, 16, 18, 25); ctx.closePath(); ctx.fill();
        // Bindi + sharp Kalighat arched brows + kohl almond eyes
        ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(32, 22, boss ? 2.6 : 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.moveTo(20, 25); ctx.quadraticCurveTo(25, boss ? 20 : 21.5, 30, boss ? 25.5 : 24);
        ctx.moveTo(34, boss ? 25.5 : 24); ctx.quadraticCurveTo(39, boss ? 20 : 21.5, 44, 25); ctx.stroke();
        setupBrush(ctx, 1.4);
        ctx.fillStyle = boss ? '#f2a49c' : PAPER;
        ctx.beginPath(); ctx.ellipse(25, 29, 4.1, 2.4, boss ? 0.14 : -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(39, 29, 4.1, 2.4, boss ? -0.14 : 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = boss ? VERM : INK;
        ctx.beginPath(); ctx.arc(25.5, 29, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(38.5, 29, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(32, 28); ctx.quadraticCurveTo(34, 33, 31, 35); ctx.stroke();
        if (boss) {
          ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(34.5, 34, 2.4, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = '#3b0e14'; ctx.beginPath(); ctx.ellipse(32, 39.5, 5.2, mouthOpen ? 4 : 1.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (who === 'yaksha') {
        // Uniformed greatcoat shoulders + vermilion sash + brass badge
        ctx.fillStyle = '#706240'; ctx.beginPath(); ctx.moveTo(3, 64); ctx.quadraticCurveTo(32, 41, 61, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = VERM; ctx.beginPath(); ctx.moveTo(12, 64); ctx.lineTo(28, 46); ctx.lineTo(35, 48); ctx.lineTo(21, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(41, 56, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Contoured asura jaw + ridges on sweeping bull horns
        ctx.fillStyle = ASURA;
        ctx.beginPath(); ctx.ellipse(32, 32, 15, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ASURA_DK; ctx.beginPath(); ctx.arc(23, 34, 8.5, 1.0, 3.7); ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.moveTo(18, 22); ctx.quadraticCurveTo(5, 8, 15, 3); ctx.quadraticCurveTo(18, 16, 22, 22); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(46, 22); ctx.quadraticCurveTo(59, 8, 49, 3); ctx.quadraticCurveTo(46, 16, 42, 22); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(23,17,16,0.35)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(12, 15); ctx.lineTo(17, 13); ctx.moveTo(11, 10); ctx.lineTo(16, 9);
        ctx.moveTo(52, 15); ctx.lineTo(47, 13); ctx.moveTo(53, 10); ctx.lineTo(48, 9); ctx.stroke();
        setupBrush(ctx, 2.0);
        // Visor cap + crest
        ctx.fillStyle = '#2d3933'; ctx.beginPath(); ctx.moveTo(12, 21); ctx.quadraticCurveTo(32, 9, 52, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(32, 15, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Fierce brows + amber slit eyes + walrus mustache
        ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(19, 25); ctx.lineTo(29, 29); ctx.moveTo(45, 25); ctx.lineTo(35, 29); ctx.stroke();
        ctx.fillStyle = BRASS_LT;
        ctx.beginPath(); ctx.ellipse(25, 30.5, 3.6, 2.1, 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(39, 30.5, 3.6, 2.1, -0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.fillRect(24.5, 29.5, 1.4, 2.4); ctx.fillRect(38.5, 29.5, 1.4, 2.4);
        ctx.beginPath(); ctx.moveTo(18, 38); ctx.quadraticCurveTo(32, 33, 46, 38); ctx.quadraticCurveTo(40, 44, 32, 40); ctx.quadraticCurveTo(24, 44, 18, 38); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#1f0d0f'; ctx.beginPath(); ctx.ellipse(32, 43, 6.2, mouthOpen ? 3.2 : 1.0, 0, 0, Math.PI * 2); ctx.fill();
      } else if (who === 'kaga') {
        // Stolen-shadow cloak + tucked crimson court slip
        ctx.fillStyle = '#140f12'; ctx.beginPath(); ctx.moveTo(3, 64); ctx.quadraticCurveTo(32, 41, 61, 64); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.save(); ctx.translate(18, 54); ctx.rotate(-0.22); ctx.fillRect(-5, -7, 10, 13); ctx.strokeRect(-5, -7, 10, 13); ctx.fillStyle = VERM; ctx.fillRect(-4, -2, 8, 3); ctx.restore();
        // Ruffled crown feather crest + head
        ctx.fillStyle = '#1c151c';
        ctx.beginPath(); ctx.moveTo(18, 18); ctx.lineTo(10, 11); ctx.lineTo(22, 14); ctx.lineTo(20, 6); ctx.lineTo(30, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(27, 29, 13, 15, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Curved brass-rimmed beak (lower mandible animates on talking!)
        ctx.fillStyle = BRASS;
        ctx.beginPath(); ctx.moveTo(34, 24); ctx.quadraticCurveTo(54, 26, 60, 36); ctx.lineTo(35, 32); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8c6326';
        ctx.beginPath(); ctx.moveTo(34, 32); ctx.lineTo(52, mouthOpen ? 40 : 35); ctx.lineTo(34, mouthOpen ? 39 : 36); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Brass monocle + thin chain + crimson pupil
        ctx.strokeStyle = BRASS; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(28, 31); ctx.quadraticCurveTo(22, 42, 24, 52); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(31, 25.5, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = VERM; ctx.beginPath(); ctx.arc(32, 25.5, 2.5, 0, Math.PI * 2); ctx.fill();
      } else { // Vintage PA horn megaphone with mounting bracket & rivets
        ctx.fillStyle = '#3d3028'; ctx.fillRect(10, 36, 6, 20); ctx.strokeRect(10, 36, 6, 20);
        ctx.fillStyle = KHADI_DK;
        ctx.beginPath(); ctx.moveTo(14, 26); ctx.lineTo(44, 11); ctx.lineTo(44, 53); ctx.lineTo(14, 38); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5e4b3c'; ctx.beginPath(); ctx.ellipse(44, 32, 6, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#241815'; ctx.beginPath(); ctx.ellipse(44, 32, 3.2, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(19, 32, 1.5, 0, Math.PI * 2); ctx.fill();
        if (mouthOpen) {
          ctx.strokeStyle = BRASS_LT; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(50, 32, 7, -0.7, 0.7); ctx.stroke();
          ctx.beginPath(); ctx.arc(53, 32, 11, -0.6, 0.6); ctx.stroke();
        }
      }

      ctx.restore();
    }
  };

  KP.sprites = Sprites;
})(window.KP);
