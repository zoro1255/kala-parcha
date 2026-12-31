/* KALA PARCHA - Procedural pixel-art sprite & portrait renderer (640x360 crisp) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  function r(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Shared helper for crisp inked pixel silhouettes
  function outlineRect(ctx, x, y, w, h, fill, border) {
    r(ctx, x - 1, y - 1, w + 2, h + 2, border || '#120b09');
    r(ctx, x, y, w, h, fill);
  }

  var Sprites = {
    // Earth Schoolboy form (used in Act 1 cutscene: white shirt, navy shorts, red striped tie, school bag, normal shadow!)
    drawSchoolboy: function (ctx, cx, by, facing, pose, t, hasShadow) {
      if (KP.anim && KP.anim.draw(ctx, 'jhingur_school', t * 8, cx, by, 0.5, facing)) return;
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(by));
      ctx.scale(facing, 1);

      if (hasShadow) {
        ctx.fillStyle = 'rgba(20, 14, 16, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      var run = pose === 'run' ? Math.sin(t * 20) : 0;
      var bob = pose === 'run' ? -Math.abs(run) * 3 : (pose === 'drink' ? 8 : Math.sin(t * 4) * 1);
      var lean = pose === 'run' ? 0.22 : (pose === 'shock' ? -0.14 : 0);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Canvas school shoes + navy socks
      var lA = run * 9;
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 2;
      ctx.fillStyle = '#c47b4c'; // legs
      ctx.fillRect(-5 + lA * 0.6, -12 + (pose === 'drink' ? 4 : 0), 4, 11);
      ctx.fillRect(2 - lA * 0.6, -12 + (pose === 'drink' ? 4 : 0), 4, 11);
      ctx.fillStyle = '#efe2c6'; // white canvas shoes
      ctx.fillRect(-6 + lA * 0.6, -3, 7, 3);
      ctx.fillRect(1 - lA * 0.6, -3, 7, 3);
      ctx.strokeRect(-6 + lA * 0.6, -3, 7, 3);
      ctx.strokeRect(1 - lA * 0.6, -3, 7, 3);

      ctx.save();
      ctx.rotate(lean);

      // School bag strapped when running!
      if (pose === 'run') {
        ctx.fillStyle = '#283d4a';
        ctx.strokeStyle = '#171110';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-17, -27 + bob, 11, 17, 2) : ctx.rect(-17, -27 + bob, 11, 17);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c8282b';
        ctx.fillRect(-16, -21 + bob, 9, 3);
      }

      // Navy school shorts (2-tone cel shading)
      ctx.fillStyle = '#1f2d42';
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -19 + bob); ctx.lineTo(7, -19 + bob);
      ctx.lineTo(8, -10 + bob); ctx.lineTo(-8, -10 + bob);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Crisp white half-sleeve school shirt
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath();
      ctx.moveTo(-7, -30 + bob); ctx.lineTo(7, -30 + bob);
      ctx.lineTo(8, -18 + bob); ctx.lineTo(-8, -18 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#cfc3aa'; // cel shadow side
      ctx.fillRect(-7, -30 + bob, 5, 11);
      ctx.stroke();

      // Red striped school tie (flutters when running!)
      ctx.fillStyle = '#c8282b';
      ctx.beginPath();
      if (pose === 'run') {
        ctx.moveTo(2, -29 + bob); ctx.lineTo(-14, -27 + bob + Math.sin(t * 20) * 3); ctx.lineTo(-10, -24 + bob);
      } else {
        ctx.moveTo(2, -29 + bob); ctx.lineTo(5, -29 + bob); ctx.lineTo(4, -20 + bob); ctx.lineTo(1, -21 + bob);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#171110'; ctx.lineWidth = 1; ctx.stroke();

      // Head + neat-ish schoolboy hair w/ cowlick
      ctx.fillStyle = '#c47b4c';
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(1, -37 + bob, 7.5, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#171110';
      ctx.beginPath();
      ctx.moveTo(-7, -38 + bob);
      ctx.quadraticCurveTo(-2, -48 + bob, 8, -41 + bob);
      ctx.lineTo(9, -37 + bob);
      ctx.lineTo(-6, -36 + bob);
      ctx.closePath();
      ctx.fill();
      // Cowlick spike
      ctx.beginPath(); ctx.moveTo(2, -44 + bob); ctx.lineTo(7, -49 + bob); ctx.lineTo(6, -42 + bob); ctx.fill();
      // Eye
      ctx.fillStyle = '#fff8ea';
      ctx.fillRect(3, -38 + bob, 3, 2.5);
      ctx.fillStyle = '#171110';
      ctx.fillRect(4.5, -38 + bob, 1.5, 2.5);

      // Glass of cutting chai when drinking!
      if (pose === 'drink') {
        ctx.fillStyle = '#d98f32';
        ctx.fillRect(9, -35 + bob, 5, 7);
        ctx.strokeStyle = '#171110'; ctx.lineWidth = 1;
        ctx.strokeRect(9, -35 + bob, 5, 7);
        // Steam
        ctx.fillStyle = 'rgba(255,248,225,0.6)';
        ctx.fillRect(10, -39 - ((t * 14) % 8), 2, 3);
      }

      ctx.restore();
      ctx.restore();
    },

    // Draw Jhingur (Patal Rogue form): Kalighat brushwork silhouette, varying-weight lampblack ink,
    // 2-tone cel shading, slate-indigo gamcha cloak-scarf, burnt rust vest, curved chai-strainer blade, ripped-paper void!
    // Automatically draws drop-in PNG from assets/sprites/jhingur_*.png if present!
    drawPlayer: function (ctx, p, t) {
      var cx = Math.round(p.x + p.w / 2);
      var by = Math.round(p.y + p.h);

      // Try drop-in PNG sprite sheet first (zero code change art pipeline!)
      if (KP.anim) {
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
      // Jagged ripped-paper shadow void with vermilion stamp edge tick (stolen shadow!)
      if (p.onGround) {
        var gapPulse = Math.sin(t * 6) * 0.12 + 0.88;
        ctx.fillStyle = 'rgba(239, 226, 198, ' + (0.28 * gapPulse) + ')';
        ctx.beginPath();
        ctx.moveTo(cx - 12, by); ctx.lineTo(cx - 5, by - 3); ctx.lineTo(cx + 4, by - 1);
        ctx.lineTo(cx + 12, by - 2); ctx.lineTo(cx + 8, by + 2); ctx.lineTo(cx - 8, by + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#c8282b';
        ctx.fillRect(cx - 11, by - 1, 3, 1.5);
        ctx.fillRect(cx + 8, by - 1, 2.5, 1.5);
      }

      if (p.invuln > 0 && Math.floor(t * 24) % 2 === 0 && p.state !== 'dash') {
        ctx.globalAlpha = 0.45;
      }

      ctx.translate(cx, by);
      ctx.scale(p.facing, 1);

      var moving = Math.abs(p.vx) > 15 && p.onGround;
      var runCycle = moving ? Math.sin(t * 17) : 0;
      var breathe = moving ? Math.abs(runCycle) * -2.2 : Math.sin(t * 5) * 0.9;
      var lean = p.state === 'dash' ? 0.36 : (moving ? 0.16 : (p.state === 'attack' ? 0.2 : 0.04));

      // Dash ink smear trail
      if (p.state === 'dash') {
        ctx.fillStyle = 'rgba(40, 61, 74, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-4, -28); ctx.lineTo(-28, -22); ctx.lineTo(-22, -4); ctx.lineTo(-2, -6);
        ctx.closePath();
        ctx.fill();
      }

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Flowing asymmetrical slate-indigo gamcha scarf with cloth lag
      var lag = moving ? -8 : 0;
      var sw1 = Math.sin(t * 11 + p.x * 0.05) * 3.5;
      var sw2 = Math.sin(t * 11 + p.x * 0.05 - 0.9) * 5.2;
      ctx.fillStyle = '#283d4a';
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-3, -24 + breathe);
      ctx.quadraticCurveTo(-13 + lag * 0.4, -25 + breathe + sw1, -24 + lag, -19 + breathe + sw2);
      ctx.lineTo(-21 + lag, -14 + breathe + sw2);
      ctx.quadraticCurveTo(-11 + lag * 0.4, -20 + breathe + sw1, -3, -19 + breathe);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Strained curved chai-strainer blade slung behind shoulder when idle/walking
      if (p.state !== 'attack' && p.state !== 'parry' && p.state !== 'detonate') {
        ctx.save();
        ctx.translate(-2, -18 + breathe);
        ctx.rotate(-0.68);
        // Handle + strainer bowl pommel
        ctx.strokeStyle = '#171110'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke();
        ctx.fillStyle = '#d6cfc0';
        ctx.beginPath(); ctx.arc(-16, 0, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Curved blade tip
        ctx.fillStyle = '#efe2c6';
        ctx.beginPath(); ctx.moveTo(4, -2); ctx.quadraticCurveTo(18, -5, 22, 1); ctx.lineTo(6, 2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Vermilion school-tie kalava hilt wrap!
        ctx.fillStyle = '#c8282b';
        ctx.fillRect(-3, -2.5, 5, 5);
        ctx.restore();
      }

      // Legs (patched indigo trousers, 2-tone cel shading, rubber chappals)
      var lA = runCycle * 6.5;
      ctx.strokeStyle = '#171110'; ctx.lineWidth = 2.2;
      // Back leg
      ctx.fillStyle = '#18252e';
      ctx.beginPath();
      ctx.moveTo(-3, -13); ctx.lineTo(-5 - lA, -2); ctx.lineTo(0 - lA, -2); ctx.lineTo(2, -13);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Front leg
      ctx.fillStyle = '#283d4a';
      ctx.beginPath();
      ctx.moveTo(-1, -13); ctx.lineTo(1 + lA, -2); ctx.lineTo(6 + lA, -2); ctx.lineTo(4, -13);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Patch detail + worn chappals
      ctx.fillStyle = '#b4a387';
      ctx.fillRect(1 + lA * 0.6, -7, 3, 2.5);
      ctx.fillStyle = '#a64626';
      ctx.fillRect(-6 - lA, -2.5, 6.5, 2.5);
      ctx.fillRect(0 + lA, -2.5, 6.5, 2.5);

      ctx.save();
      ctx.rotate(lean);

      // Torso: torn white school kurta inner + burnt-rust rogue waistcoat wrap (2-tone cel)
      ctx.fillStyle = '#ddd0b6';
      ctx.strokeStyle = '#171110'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-7, -23 + breathe); ctx.lineTo(6, -24 + breathe);
      ctx.lineTo(8, -11 + breathe); ctx.lineTo(-8, -11 + breathe);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b4a387'; // cel shadow
      ctx.fillRect(-7, -22 + breathe, 4, 11);
      ctx.stroke();

      // Burnt rust sleeveless vest wrap (asymmetric)
      ctx.fillStyle = '#a64626';
      ctx.beginPath();
      ctx.moveTo(-7, -23 + breathe); ctx.lineTo(6, -23 + breathe);
      ctx.lineTo(5, -14 + breathe); ctx.lineTo(-7, -13 + breathe);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6f2a16'; // cel shadow fold
      ctx.fillRect(-6, -22 + breathe, 3, 8);
      // Crimson school-tie wrist kalava thread!
      ctx.fillStyle = '#c8282b';
      ctx.fillRect(5, -15 + breathe, 3.5, 2.5);

      // Slate scarf collar wrap (rogue hood-scarf!)
      ctx.fillStyle = '#283d4a';
      ctx.beginPath();
      ctx.ellipse(0, -24 + breathe, 8, 3.8, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Head: expressive Kalighat contour, warm sienna skin + windblown ink hair
      ctx.fillStyle = '#c47b4c';
      ctx.beginPath(); ctx.ellipse(1, -32 + breathe, 6.5, 6.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8e4e2d'; // chin/back shadow cel
      ctx.beginPath(); ctx.arc(-2, -31 + breathe, 4.5, 0.8, 3.8); ctx.fill();
      ctx.stroke();
      // Sweeping lampblack hair + dynamic cowlick
      ctx.fillStyle = '#171110';
      ctx.beginPath();
      ctx.moveTo(-6.5, -32 + breathe);
      ctx.quadraticCurveTo(-5, -42 + breathe, 4, -39 + breathe);
      ctx.quadraticCurveTo(9, -37 + breathe, 8, -32 + breathe);
      ctx.lineTo(-2, -34 + breathe);
      ctx.closePath(); ctx.fill();
      // Curved cowlick lag
      ctx.beginPath();
      ctx.moveTo(1, -38 + breathe);
      ctx.quadraticCurveTo(6 - lag * 0.25, -44 + breathe, 9 - lag * 0.2, -38 + breathe);
      ctx.fill();
      // Sharp determined eye
      ctx.fillStyle = '#efe2c6';
      ctx.fillRect(2.5, -33 + breathe, 3, 2.2);
      ctx.fillStyle = '#171110';
      ctx.fillRect(4, -33 + breathe, 1.5, 2.2);

      // Combat Weapon States (brush-stroke smear arcs!)
      if (p.state === 'attack') {
        var step = p.comboStep % 3;
        ctx.strokeStyle = step === 2 ? '#c8282b' : '#efe2c6';
        ctx.lineWidth = step === 2 ? 6 : 4;
        ctx.beginPath();
        if (step === 0) ctx.arc(6, -18 + breathe, 24, -0.7, 0.5);
        else if (step === 1) ctx.arc(6, -16 + breathe, 26, -1.2, 0.15);
        else ctx.arc(8, -19 + breathe, 30, -0.9, 0.65);
        ctx.stroke();
        ctx.strokeStyle = '#ffd46b';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (p.state === 'parry') {
        // Raised Kavach brass-rimmed chai-strainer arc
        ctx.strokeStyle = '#f7fff8'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(5, -20 + breathe, 14, -1.0, 1.0); ctx.stroke();
        ctx.strokeStyle = '#ffd46b'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(3, -20 + breathe, 12, -0.9, 0.9); ctx.stroke();
      } else if (p.state === 'detonate') {
        ctx.fillStyle = '#c8282b'; ctx.strokeStyle = '#efe2c6'; ctx.lineWidth = 2;
        ctx.fillRect(8, -28 + breathe, 13, 13);
        ctx.strokeRect(8, -28 + breathe, 13, 13);
      }

      if (p.state === 'heal') {
        ctx.strokeStyle = '#ffd452'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -18 + breathe, 15 + Math.sin(t * 20) * 2, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.restore();
      ctx.restore();
    },

    drawThappaMarks: function (ctx, x, y, count, maxCount, t, termite) {
      if (count <= 0) return;
      var totalW = count * 7 - 1;
      var startX = Math.round(x - totalW / 2);
      var my = Math.round(y - 8 + Math.sin(t * 8) * 1.5);
      for (var i = 0; i < count; i++) {
        var mx = startX + i * 7;
        r(ctx, mx, my, 6, 6, termite ? '#0c0806' : '#1a0709');
        r(ctx, mx + 1, my + 1, 4, 4, termite ? '#5e4326' : (i >= 3 ? '#ff3344' : '#ff5e47'));
        r(ctx, mx + 2, my + 2, 2, 2, termite ? '#ffd46b' : '#ffe082');
      }
      if (termite || count >= maxCount) {
        ctx.strokeStyle = termite ? '#ff9f43' : '#ffe082';
        ctx.lineWidth = 1;
        ctx.strokeRect(startX - 1.5, my - 1.5, totalW + 3, 9);
      }
    },

    drawEnemy: function (ctx, e, t, age) {
      ctx.save();
      var cx = Math.round(e.x + e.w / 2);
      var by = Math.round(e.y + e.h);
      var aged = age >= 40;
      var pralaya = age >= 100;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(cx - Math.floor(e.w / 2), by - 1, e.w, 3);

      // Flash white on hit
      var hitFlash = e.hitFlash > 0;
      ctx.translate(cx, by);
      ctx.scale(e.facing, 1);

      var bob = Math.sin(t * 6 + e.id) * 1.5;

      if (e.type === 'traffic_cop') {
        var uni = hitFlash ? '#fff' : (pralaya ? '#59423a' : (aged ? '#706b4e' : '#9c8b5e'));
        outlineRect(ctx, -7, -12, 5, 11, '#262124');
        outlineRect(ctx, 2, -12, 5, 11, '#262124');
        outlineRect(ctx, -9, -28 + bob, 18, 17, uni);
        r(ctx, -9, -20 + bob, 18, 2, '#241a16'); // belt
        r(ctx, -2, -21 + bob, 4, 4, '#ffd46b'); // brass buckle
        // Head (asura green-blue/dusty + horns + khaki helmet)
        outlineRect(ctx, -7, -39 + bob, 14, 12, hitFlash ? '#fff' : (aged ? '#5d7a64' : '#3d8f72'));
        outlineRect(ctx, -9, -43 + bob, 18, 5, hitFlash ? '#fff' : '#d6c37a'); // helmet
        r(ctx, -10, -47 + bob, 3, 5, '#e8dcc0'); // horn L
        r(ctx, 7, -47 + bob, 3, 5, '#e8dcc0');   // horn R
        r(ctx, 2, -35 + bob, 3, 2, '#ff3333');   // glowing eye
        // Mustache
        r(ctx, -1, -31 + bob, 8, 2, aged ? '#d9d4c7' : '#1b1414');
        // Stop-sign baton
        var swing = e.state === 'attack' ? 14 : (e.state === 'windup' ? -12 : 0);
        ctx.save();
        ctx.translate(8, -22 + bob);
        ctx.rotate(swing * 0.08);
        r(ctx, 0, -14, 3, 20, '#2e2420');
        outlineRect(ctx, -4, -22, 11, 9, '#d62828');
        r(ctx, -2, -19, 7, 3, '#fff3dc');
        ctx.restore();
      } else if (e.type === 'stamp_clerk') {
        var shirt = hitFlash ? '#fff' : (aged ? '#8c7e65' : '#b8b2a1');
        // Hunched clerk desk-coat
        outlineRect(ctx, -10, -24 + bob, 20, 23, shirt);
        r(ctx, -3, -23 + bob, 6, 18, '#6e4e35'); // vest/tie
        // Head + giant spectacles + bald patch
        outlineRect(ctx, -7, -34 + bob, 14, 11, hitFlash ? '#fff' : (pralaya ? '#a16b62' : '#c98a63'));
        r(ctx, -7, -35 + bob, 5, 3, aged ? '#d9d9d9' : '#26201e');
        outlineRect(ctx, 0, -31 + bob, 6, 4, '#fff8d6'); // glasses
        r(ctx, 2, -30 + bob, 2, 2, '#1f1614');
        // Huge rubber stamp hammer
        var lift = e.state === 'windup' ? -14 : (e.state === 'attack' ? 10 : -2);
        r(ctx, 8, -22 + bob + lift, 3, 18, '#4a2b1a');
        outlineRect(ctx, 4, -29 + bob + lift, 12, 8, '#7a3520');
        r(ctx, 4, -22 + bob + lift, 12, 3, '#e62235'); // red ink pad!
      } else if (e.type === 'vetal') {
        var skin = hitFlash ? '#fff' : (aged ? '#5d736e' : '#7ea8a0');
        var crouch = e.state === 'windup' ? 4 : 0;
        outlineRect(ctx, -7, -22 + bob + crouch, 14, 15, '#2b242e');
        outlineRect(ctx, -6, -33 + bob + crouch, 12, 12, skin);
        r(ctx, -8, -36 + bob + crouch, 3, 6, '#1f1a24'); // pointed ears
        r(ctx, 5, -36 + bob + crouch, 3, 6, '#1f1a24');
        r(ctx, 2, -29 + bob + crouch, 3, 2, '#ff2e4c');
        r(ctx, 1, -24 + bob + crouch, 5, 2, '#f5eedc'); // fangs
        // Claws
        r(ctx, 7, -19 + bob + crouch, 8, 2, '#e8e0cf');
        r(ctx, 6, -15 + bob + crouch, 7, 2, '#e8e0cf');
        outlineRect(ctx, -5, -9, 3, 8, skin);
        outlineRect(ctx, 2, -9, 3, 8, skin);
      } else if (e.type === 'auntie') {
        var saree = hitFlash ? '#fff' : (pralaya ? '#7a1f36' : (aged ? '#9c4e63' : '#cf3860'));
        outlineRect(ctx, -10, -28 + bob, 20, 27, saree);
        r(ctx, -10, -24 + bob, 20, 3, '#ffd46b'); // gold zari border
        r(ctx, -10, -5 + bob, 20, 3, '#ffd46b');
        outlineRect(ctx, -6, -39 + bob, 12, 11, hitFlash ? '#fff' : '#b8764f');
        // Huge bun + glasses
        outlineRect(ctx, -11, -41 + bob, 7, 7, aged ? '#d6d4cf' : '#1b1416');
        r(ctx, -6, -41 + bob, 12, 3, aged ? '#d6d4cf' : '#1b1416');
        r(ctx, 1, -35 + bob, 5, 3, '#fff9db');
        r(ctx, 3, -34 + bob, 2, 1, '#1a0f0e');
        // Threatening raised chappal
        var chUp = e.state === 'windup' ? -6 : 0;
        outlineRect(ctx, 7, -28 + bob + chUp, 9, 4, '#f0a64d');
        r(ctx, 8, -28 + bob + chUp, 2, 4, '#8c3b1b');
      } else if (e.type === 'crow_scout') {
        var wing = Math.sin(t * 16 + e.id) * 6;
        // Flying crow scout with clipboard badge
        outlineRect(ctx, -10, -18 + bob, 18, 10, hitFlash ? '#fff' : '#18141c');
        // Wings
        r(ctx, -14, -22 + bob + wing, 14, 5, hitFlash ? '#fff' : '#261e2e');
        r(ctx, 0, -24 + bob - wing, 12, 4, hitFlash ? '#fff' : '#30253b');
        // Beak + brass ID tag
        r(ctx, 8, -16 + bob, 6, 3, '#f2a93b');
        r(ctx, 3, -16 + bob, 2, 2, '#ff3344');
        r(ctx, -2, -11 + bob, 5, 4, '#ffd46b'); // badge
      } else if (e.type === 'shadow_echo') {
        // Your own decaying Shadow-Echo corpse!
        ctx.globalAlpha = 0.85 + Math.sin(t * 10) * 0.1;
        r(ctx, -7, -22 + bob, 14, 21, '#09060a');
        r(ctx, -6, -34 + bob, 12, 11, '#09060a');
        r(ctx, -15, -21 + bob + Math.sin(t * 12) * 3, 10, 3, '#a833ff'); // corrupted scarf
        r(ctx, 2, -30 + bob, 2, 2, '#ffca4f'); // amber hollow eye
        r(ctx, 7, -20 + bob, 14, 3, '#ff4d6d'); // mirrored blade
      }

      // Guard stance shield visual for Parry-Echo
      if (e.state === 'guard') {
        r(ctx, 8, -28 + bob, 4, 20, '#ffffff');
        r(ctx, 11, -25 + bob, 2, 14, '#75fff2');
      }

      // Telegraph! WHITE glint = parryable, RED flash = unparryable (must jump/dash!)
      if (e.state === 'windup') {
        if (e.unparryable) {
          var rp = 8 + Math.sin(t * 36) * 4;
          ctx.fillStyle = 'rgba(255, 34, 52, 0.45)';
          ctx.beginPath();
          ctx.arc(8, -32 + bob, rp + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff2233';
          r(ctx, 6, -42 + bob, 4, 14, '#ff1a2c');
          r(ctx, 6, -25 + bob, 4, 4, '#fff');
        } else {
          // Crisp 4-point white parry glint
          var gp = 6 + Math.sin(t * 32) * 2;
          r(ctx, 8 - gp, -30 + bob, gp * 2, 2, '#ffffff');
          r(ctx, 7, -30 + bob - gp, 2, gp * 2, '#ffffff');
          r(ctx, 6, -31 + bob, 4, 4, '#94fff5');
        }
      }

      ctx.restore();

      // HP bar (compact) + Thappa seals
      if (e.type !== 'shadow_echo' || e.hp < e.maxHp) {
        var bw = Math.max(20, e.w + 4);
        var bx = Math.round(e.x + e.w / 2 - bw / 2);
        var byy = Math.round(e.y - 5);
        r(ctx, bx - 1, byy - 1, bw + 2, 5, '#120b09');
        r(ctx, bx, byy, bw, 3, '#3b1e1e');
        r(ctx, bx, byy, bw * KP.clamp(e.hp / e.maxHp, 0, 1), 3, e.type === 'shadow_echo' ? '#b64eff' : '#e63946');
      }
      Sprites.drawThappaMarks(ctx, e.x + e.w / 2, e.y - 6, e.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, e.termite);
      if (e.type === 'shadow_echo' && e.echoMode) {
        ctx.fillStyle = '#d991ff';
        ctx.font = 'bold 6px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(e.echoMode.toUpperCase() + ' ECHO', Math.round(e.x + e.w / 2), Math.round(e.y - 16));
      }
    },

    drawBoss: function (ctx, b, t, age) {
      ctx.save();
      var cx = Math.round(b.x + b.w / 2);
      var by = Math.round(b.y + b.h);
      var hitFlash = b.hitFlash > 0;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(cx - b.w / 2, by - 2, b.w, 4);

      ctx.translate(cx, by);
      ctx.scale(b.facing, 1);
      var bob = Math.sin(t * 4.5) * 2;
      var p2 = b.phase >= 2;
      var p3 = b.phase >= 3;

      if (b.bossId === 'yaksha') {
        // Gate-Inspector Yaksha: huge horned green-bronze bureaucrat with ledger-blade & giant stamp
        outlineRect(ctx, -18, -22, 14, 21, '#262124');
        outlineRect(ctx, 4, -22, 14, 21, '#262124');
        outlineRect(ctx, -24, -62 + bob, 48, 42, hitFlash ? '#fff' : (p2 ? '#594230' : '#7a7048'));
        r(ctx, -24, -40 + bob, 48, 4, '#211714'); // heavy belt
        r(ctx, -6, -42 + bob, 12, 8, '#ffd46b'); // huge brass badge
        r(ctx, -27, -62 + bob, 10, 8, '#f2c14e'); // epaulet L
        r(ctx, 17, -62 + bob, 10, 8, '#f2c14e');  // epaulet R
        outlineRect(ctx, -16, -84 + bob, 32, 24, hitFlash ? '#fff' : (p2 ? '#3d6b57' : '#3a8068'));
        // Horns + inspector cap
        outlineRect(ctx, -22, -88 + bob, 44, 7, '#2f3d33');
        r(ctx, -20, -104 + bob, 6, 18, '#e8dcc0');
        r(ctx, 14, -104 + bob, 6, 18, '#e8dcc0');
        r(ctx, 4, -76 + bob, 6, 4, p2 ? '#ff2436' : '#ffe082');
        r(ctx, -10, -76 + bob, 6, 4, p2 ? '#ff2436' : '#ffe082');
        // Ledger-sword
        var rot = b.state === 'windup' ? -0.9 : (b.state === 'attack' ? 0.65 : -0.15);
        ctx.save();
        ctx.translate(22, -46 + bob);
        ctx.rotate(rot);
        outlineRect(ctx, -2, -42, 10, 48, b.unparryable ? '#e62235' : '#d6c29c');
        r(ctx, 0, -40, 2, 44, '#8c2323');
        ctx.restore();
      } else if (b.bossId === 'chappali') {
        // Chappali, the Slipper Rakshasi
        outlineRect(ctx, -24, -58 + bob, 48, 56, hitFlash ? '#fff' : (p2 ? '#8f1b38' : '#c92a55'));
        r(ctx, -24, -52 + bob, 48, 5, '#ffd46b');
        r(ctx, -24, -12 + bob, 48, 5, '#ffd46b');
        outlineRect(ctx, -16, -80 + bob, 32, 24, hitFlash ? '#fff' : '#a6623e');
        // Towering hair bun + curlers/slipper halo in P2
        outlineRect(ctx, -26, -88 + bob, 16, 16, '#1a1216');
        r(ctx, -14, -84 + bob, 28, 6, '#1a1216');
        r(ctx, -6, -74 + bob, 4, 4, '#fff');
        r(ctx, 6, -74 + bob, 4, 4, '#fff');
        r(ctx, -5, -73 + bob, 2, 3, '#ff1a2e');
        r(ctx, 7, -73 + bob, 2, 3, '#ff1a2e');
        r(ctx, -4, -64 + bob, 12, 3, '#1f0d10'); // fierce frown
        // Orbiting giant golden chappals
        var nCh = p2 ? 4 : 2;
        for (var c = 0; c < nCh; c++) {
          var ang = t * (p2 ? 3.4 : 2.1) + c * (Math.PI * 2 / nCh);
          var ox = Math.cos(ang) * 34;
          var oy = -48 + Math.sin(ang) * 18;
          outlineRect(ctx, ox - 7, oy - 3, 14, 6, c % 2 === 0 ? '#f0a64d' : '#ff4d6d');
        }
      } else if (b.bossId === 'kaga') {
        // Kaga, the Collector — tall crow-bureaucrat wearing Jhingur's stolen shadow!
        var cloakCol = hitFlash ? '#fff' : (p3 ? '#07040a' : '#120c18');
        // Stolen shadow antlers in Phase 3
        if (p3) {
          r(ctx, -24, -104 + bob, 6, 30, '#ff2442');
          r(ctx, 18, -104 + bob, 6, 30, '#ff2442');
          r(ctx, -32, -96 + bob, 12, 4, '#ff734a');
          r(ctx, 20, -96 + bob, 12, 4, '#ff734a');
        }
        // Tattered shadow wings
        var flap = Math.sin(t * (p2 ? 9 : 5)) * 10;
        outlineRect(ctx, -38, -68 + bob + flap * 0.5, 22, 36, '#1c1226');
        outlineRect(ctx, 16, -68 + bob - flap * 0.5, 22, 36, '#1c1226');
        // Trench coat stitched from Jhingur's shadow
        outlineRect(ctx, -18, -64 + bob, 36, 60, cloakCol);
        r(ctx, -18, -32 + bob, 36, 3, '#ff4d4d'); // stolen red tape sash
        if (age >= 100) {
          r(ctx, -14, -56 + bob, 28, 3, '#ff2436');
        }
        // Crow skull head + brass monocle + long sharp beak
        outlineRect(ctx, -12, -84 + bob, 24, 20, hitFlash ? '#fff' : '#191421');
        r(ctx, 12, -76 + bob, 18, 6, '#e39e3d'); // beak
        r(ctx, 12, -71 + bob, 12, 2, '#9c621b');
        outlineRect(ctx, 2, -80 + bob, 7, 7, '#ffe082'); // monocle
        r(ctx, 4, -78 + bob, 3, 3, p3 ? '#ff1a2c' : '#ff4d4d');
        // Floating Case-file seals orbiting
        for (var s = 0; s < (p3 ? 5 : 3); s++) {
          var sa = t * 2.5 + s * 2.1;
          r(ctx, Math.cos(sa) * 32 - 3, -50 + Math.sin(sa) * 14, 7, 7, s % 2 ? '#e62235' : '#4ad4cc');
        }
      }

      // Telegraph!
      if (b.state === 'windup') {
        if (b.unparryable) {
          ctx.fillStyle = 'rgba(255, 20, 40, 0.42)';
          ctx.beginPath();
          ctx.arc(0, -68 + bob, 18 + Math.sin(t * 36) * 5, 0, Math.PI * 2);
          ctx.fill();
          r(ctx, -3, -86 + bob, 6, 22, '#ff1a2e');
          r(ctx, -3, -59 + bob, 6, 6, '#fff');
        } else {
          var bg = 12 + Math.sin(t * 30) * 3;
          r(ctx, 14 - bg, -62 + bob, bg * 2, 3, '#fff');
          r(ctx, 13, -62 + bob - bg, 3, bg * 2, '#fff');
          r(ctx, 11, -64 + bob, 7, 7, '#75fff2');
        }
      }

      // Guard stance for Kaga mirroring Parry Window upgrade
      if (b.state === 'guard') {
        r(ctx, 20, -68 + bob, 5, 42, '#fff');
        r(ctx, 24, -62 + bob, 3, 30, '#75fff2');
      }

      // Stagger stars
      if (b.state === 'stagger') {
        for (var k = 0; k < 3; k++) {
          var sx = Math.cos(t * 7 + k * 2.1) * 18;
          r(ctx, sx - 2, -96 + bob, 5, 5, '#ffe082');
        }
      }

      ctx.restore();
      Sprites.drawThappaMarks(ctx, b.x + b.w / 2, b.y - 10, b.thappa, KP.calcMaxThappa(KP.game ? KP.game.save : { upgrades: {} }), t, b.termite);
    },

    drawNpc: function (ctx, npc, t, age) {
      ctx.save();
      var cx = Math.round(npc.x);
      var by = Math.round(npc.y);
      var bob = Math.sin(t * 3 + cx * 0.1) * 1;
      ctx.translate(cx, by);

      if (npc.id === 'chaiwala') {
        var isGrandson = age >= 80;
        var isOld = age >= 45 && !isGrandson;
        outlineRect(ctx, -7, -26 + bob, 14, 24, isGrandson ? '#38969e' : (isOld ? '#a6967a' : '#d6b88d'));
        r(ctx, -7, -18 + bob, 14, 10, '#f2e8d5'); // apron
        outlineRect(ctx, -6, -37 + bob, 12, 11, isGrandson ? '#bf7b50' : '#a86942');
        r(ctx, -6, -39 + bob, 12, 4, isOld ? '#d9d7d0' : '#1b1414'); // hair
        if (!isGrandson) r(ctx, -4, -30 + bob, 8, 2, isOld ? '#d9d7d0' : '#1b1414'); // mustache
        r(ctx, 2, -33 + bob, 2, 2, '#1a1110');
        // Holding steaming brass kettle
        r(ctx, 8, -22 + bob, 6, 6, '#e0a943');
        r(ctx, 11, -24 - Math.floor((t * 8) % 6), 2, 3, 'rgba(255,248,225,0.6)');
      } else if (npc.id === 'engineer') {
        outlineRect(ctx, -8, -26 + bob, 16, 24, age >= 60 ? '#4d4642' : '#3d5a6e');
        r(ctx, -6, -24 + bob, 12, 8, '#d97c2b'); // safety vest
        outlineRect(ctx, -6, -37 + bob, 12, 11, '#b8764f');
        // Huge glowing welding goggles
        outlineRect(ctx, -7, -36 + bob, 14, 5, '#2b2421');
        r(ctx, -5, -35 + bob, 4, 3, '#6bf7ea');
        r(ctx, 1, -35 + bob, 4, 3, '#ffd46b');
        // Wrench
        r(ctx, 9, -24 + bob, 3, 14, '#c2c0bc');
        r(ctx, 7, -26 + bob, 7, 3, '#c2c0bc');
      } else if (npc.id === 'auntie') {
        outlineRect(ctx, -9, -27 + bob, 18, 25, age >= 60 ? '#6e3045' : '#bf2c5d');
        r(ctx, -9, -22 + bob, 18, 3, '#ffd46b');
        outlineRect(ctx, -6, -38 + bob, 12, 11, '#ad6d47');
        outlineRect(ctx, -10, -40 + bob, 6, 6, age >= 50 ? '#dcdad5' : '#1b1416');
        r(ctx, -5, -40 + bob, 11, 3, age >= 50 ? '#dcdad5' : '#1b1416');
        r(ctx, 0, -34 + bob, 6, 3, '#fff'); // judgmental glasses
        r(ctx, 9, -22 + bob, 5, 10, '#d14338'); // chai thermos
      }
      ctx.restore();
    },

    drawChaiTapri: function (ctx, x, y, t, age, pal, area) {
      // Iconic roadside Chai Tapri checkpoint stall (ages across decades!)
      ctx.save();
      var cx = Math.round(x);
      var by = Math.round(y);
      var decay = age >= 60 ? 2 : (age >= 30 ? 1 : 0);
      var areaSigns = { bazaar: 'TAPRI #04', sarkari: 'CANTEEN B-12', stepwell: 'BAOLI CHAI', roof: 'LAST STOP' };
      var sign = area === 'bazaar' ? (age >= 80 ? 'CHAI GEN-3' : (age >= 40 ? 'SHARMA CHAI' : 'TAPRI #04')) : (areaSigns[area] || 'TAPRI #04');

      // Bamboo/iron posts
      r(ctx, cx - 34, by - 58, 4, 58, decay === 2 ? '#3d302a' : '#5e3d28');
      r(ctx, cx + 30, by - 58, 4, 58, decay === 2 ? '#3d302a' : '#5e3d28');
      // Corrugated tin awning (sags with age)
      ctx.fillStyle = decay === 2 ? '#4d2b24' : (decay === 1 ? '#6e4e35' : '#b8502e');
      ctx.fillRect(cx - 42, by - 64, 84, 9 + decay * 2);
      ctx.fillStyle = '#ffd46b';
      ctx.fillRect(cx - 42, by - 55, 84, 2);
      // Signage board
      outlineRect(ctx, cx - 28, by - 76, 56, 12, '#1e1614', '#ffd46b');
      ctx.fillStyle = decay === 2 ? '#d97654' : '#ffe082';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(sign, cx, by - 67);
      // Hanging warm filament bulb
      var bulbGlow = 0.25 + Math.sin(t * 7) * 0.08;
      ctx.fillStyle = 'rgba(255, 212, 107, ' + bulbGlow + ')';
      ctx.beginPath();
      ctx.arc(cx, by - 46, 22, 0, Math.PI * 2);
      ctx.fill();
      r(ctx, cx - 1, by - 55, 2, 7, '#222');
      r(ctx, cx - 2, by - 48, 4, 4, '#fff2ad');
      // Counter table & simmering stove
      outlineRect(ctx, cx - 28, by - 22, 56, 22, decay === 2 ? '#3b2c25' : '#633d28');
      r(ctx, cx - 26, by - 22, 52, 4, '#8f623d');
      // Copper kettle + steam
      r(ctx, cx - 16, by - 31, 12, 9, '#d98f32');
      r(ctx, cx - 14, by - 33, 8, 2, '#ffd46b');
      for (var i = 0; i < 3; i++) {
        var sy = by - 35 - ((t * 18 + i * 9) % 20);
        var sx = cx - 11 + Math.sin(t * 4 + i * 2) * 3;
        ctx.fillStyle = 'rgba(255, 244, 224, ' + (0.55 - (by - 35 - sy) / 38) + ')';
        ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
      }
      // Rack of cutting chai glasses
      r(ctx, cx + 6, by - 28, 4, 6, '#e8d7bd');
      r(ctx, cx + 12, by - 28, 4, 6, '#e8d7bd');
      r(ctx, cx + 18, by - 28, 4, 6, '#e8d7bd');
      // Marigold/bunting garland (wilts with decades)
      var garCol = decay === 2 ? '#6e493a' : (decay === 1 ? '#b87635' : '#f29f24');
      for (var g = -34; g <= 34; g += 8) {
        r(ctx, cx + g, by - 53 + Math.round(Math.abs(g) * 0.08), 4, 4, garCol);
      }
      ctx.restore();
    },

    // Chunky 64x64 PS1/PS2 style pixel portrait with 2-frame mouth flap
    drawPortrait: function (ctx, who, x, y, size, talking, t, age) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      var sc = size / 64;
      ctx.scale(sc, sc);
      var mouthOpen = talking && (Math.floor(t * 12) % 2 === 0);

      // Dark PS1 dithery backdrop
      r(ctx, 0, 0, 64, 64, '#1c1317');
      for (var yy = 0; yy < 64; yy += 4) {
        for (var xx = (yy % 8 === 0 ? 0 : 2); xx < 64; xx += 4) {
          r(ctx, xx, yy, 2, 2, '#281b21');
        }
      }

      if (who === 'jhingur') {
        r(ctx, 14, 44, 36, 20, '#c95c2b');
        r(ctx, 22, 44, 20, 20, '#d9cbb2');
        r(ctx, 12, 38, 40, 10, '#38b5af');
        r(ctx, 18, 16, 28, 26, '#c78356');
        r(ctx, 14, 8, 36, 12, '#1b1419');
        r(ctx, 24, 4, 14, 6, '#1b1419');
        r(ctx, 24, 24, 6, 5, '#fff5e6');
        r(ctx, 36, 24, 6, 5, '#fff5e6');
        r(ctx, 26, 25, 3, 4, '#160d0c');
        r(ctx, 38, 25, 3, 4, '#160d0c');
        r(ctx, 27, 35, 10, mouthOpen ? 5 : 2, '#4a181c');
      } else if (who === 'chaiwala') {
        var gs = age >= 80;
        var old = age >= 45 && !gs;
        r(ctx, 12, 44, 40, 20, gs ? '#38969e' : '#b89f78');
        r(ctx, 18, 16, 28, 28, '#a86942');
        r(ctx, 14, 10, 36, 10, old ? '#d9d7d0' : '#1b1414');
        r(ctx, 23, 24, 5, 5, '#fff');
        r(ctx, 36, 24, 5, 5, '#fff');
        r(ctx, 25, 25, 2, 3, '#111');
        r(ctx, 38, 25, 2, 3, '#111');
        if (!gs) r(ctx, 20, 31, 24, 4, old ? '#d9d7d0' : '#1b1414');
        r(ctx, 27, 37, 10, mouthOpen ? 5 : 2, '#3d1515');
      } else if (who === 'engineer') {
        r(ctx, 12, 44, 40, 20, '#3d5a6e');
        r(ctx, 20, 44, 24, 20, '#d97c2b');
        r(ctx, 18, 16, 28, 28, '#b8764f');
        r(ctx, 12, 18, 40, 14, '#241e1c');
        r(ctx, 16, 20, 12, 10, '#6bf7ea');
        r(ctx, 36, 20, 12, 10, '#ffd46b');
        r(ctx, 26, 36, 12, mouthOpen ? 6 : 2, '#3b1515');
      } else if (who === 'auntie' || who === 'chappali') {
        var boss = who === 'chappali';
        r(ctx, 10, 44, 44, 20, boss ? '#a61c45' : '#bf2c5d');
        r(ctx, 14, 16, 36, 28, boss ? '#944f32' : '#ad6d47');
        r(ctx, 4, 10, 16, 16, age >= 50 && !boss ? '#dcdad5' : '#1b1416');
        r(ctx, 14, 10, 36, 10, age >= 50 && !boss ? '#dcdad5' : '#1b1416');
        r(ctx, 20, 24, 9, 6, boss ? '#ff2233' : '#fff8d6');
        r(ctx, 35, 24, 9, 6, boss ? '#ff2233' : '#fff8d6');
        r(ctx, 24, 36, 16, mouthOpen ? 6 : 3, '#3b0e14');
      } else if (who === 'yaksha') {
        r(ctx, 10, 44, 44, 20, '#7a7048');
        r(ctx, 14, 18, 36, 28, '#3a8068');
        r(ctx, 8, 2, 10, 20, '#e8dcc0');
        r(ctx, 46, 2, 10, 20, '#e8dcc0');
        r(ctx, 10, 12, 44, 10, '#2f3d33');
        r(ctx, 20, 26, 8, 6, '#ffe082');
        r(ctx, 36, 26, 8, 6, '#ffe082');
        r(ctx, 22, 36, 20, mouthOpen ? 6 : 2, '#1f0d0f');
      } else if (who === 'kaga') {
        r(ctx, 8, 44, 48, 20, '#120c18');
        r(ctx, 18, 12, 28, 34, '#1b1424');
        r(ctx, 40, 26, 22, 8, '#e39e3d');
        r(ctx, 28, 20, 12, 12, '#ffe082');
        r(ctx, 32, 24, 4, 4, '#ff2436');
        r(ctx, 18, 36, 22, mouthOpen ? 6 : 2, '#401218');
      } else { // PA megaphone speaker
        r(ctx, 16, 20, 20, 24, '#8c887d');
        r(ctx, 34, 12, 18, 40, '#c2bfb4');
        r(ctx, 50, 24, 6, 16, mouthOpen ? '#ffd46b' : '#5e5b52');
      }

      // Subtle scanlines on portrait
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (var s = 0; s < 64; s += 2) {
        ctx.fillRect(0, s, 64, 1);
      }
      ctx.restore();
    }
  };

  KP.sprites = Sprites;
})(window.KP);
