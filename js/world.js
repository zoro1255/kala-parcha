/* KALA PARCHA - Dark side-view pixel-art world + real indoor interiors (GothicVania CC0 + custom Patal props) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  function pxRect(ctx, x, y, w, h, fill, outline) {
    ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1);
    }
  }

  function drawBrickWall(ctx, pal, wallCol, mortarCol, h) {
    ctx.fillStyle = wallCol;
    ctx.fillRect(0, 0, KP.W, h);
    ctx.fillStyle = mortarCol;
    for (var y = 0; y < h; y += 16) {
      ctx.fillRect(0, y, KP.W, 1);
      var off = ((y / 16) % 2) * 16;
      for (var x = off; x < KP.W; x += 32) {
        ctx.fillRect(x, y, 1, 16);
      }
    }
  }

  var World = {
    drawBackground: function (ctx, room, camX, t, age, pal, moonXOverride) {
      ctx.imageSmoothingEnabled = false;
      if (room.indoor) {
        this._drawInterior(ctx, room, camX, t, age, pal);
      } else {
        this._drawOutdoorSky(ctx, room, camX, t, age, pal, moonXOverride);
      }
      // Subtle pixel dust/ash flecks
      var count = age >= 100 ? 28 : (room.indoor ? 10 : (age >= 30 ? 14 : 8));
      for (var p = 0; p < count; p++) {
        var px = Math.round(((p * 97 + t * (age >= 100 ? 30 : 9)) % KP.W));
        var py = Math.round(((p * 53 + t * (age >= 100 ? 18 : 6)) % 296));
        ctx.fillStyle = age >= 100 ? '#c8282b' : (room.indoor ? 'rgba(232,216,184,0.22)' : 'rgba(232,216,184,0.32)');
        ctx.fillRect(px, py, age >= 100 ? 2 : 1, age >= 100 ? 2 : 1);
      }
      if (KP.anim) KP.anim.drawPaperGrain(ctx, KP.W, KP.H, age >= 100 ? 0.1 : 0.04);
    },

    // Real indoor rooms: NO moon, NO outdoor skyline!
    _drawInterior: function (ctx, room, camX, t, age, pal) {
      var kind = room.interiorKind || 'office';
      var wall = kind === 'stepwell' ? '#132126' : (kind === 'echo_court' ? '#1e1624' : '#1b1826');
      var mortar = kind === 'stepwell' ? '#0c1518' : '#120f1a';
      drawBrickWall(ctx, pal, wall, mortar, 300);

      var winImg = KP.anim ? KP.anim.getEnv('window') : null;
      var pilImg = KP.anim ? KP.anim.getEnv('pillar') : null;
      var altImg = KP.anim ? KP.anim.getEnv('altar') : null;
      var statImg = KP.anim ? KP.anim.getEnv('statue') : null;
      var sconcImg = KP.anim ? KP.anim.getEnv('sconce') : null;
      var colImg = KP.anim ? KP.anim.getEnv('column') : null;
      var off = Math.round(-(camX * 0.28));

      // Heavy timber/stone interior ceiling & rafters (locks room visually indoors!)
      pxRect(ctx, 0, 0, KP.W, 24, '#0f0c16');
      ctx.fillStyle = '#2a2236';
      ctx.fillRect(0, 22, KP.W, 3);
      for (var rx = (off % 80) - 80; rx < KP.W + 80; rx += 80) {
        pxRect(ctx, rx, 24, 14, 14, '#16111e');
        ctx.fillStyle = '#2e253d';
        ctx.fillRect(rx, 36, 14, 2);
      }

      if (kind === 'office') {
        // Sarkari Underworld Office Interior: arched gothic windows + iron filing cabinets + hanging brass lamps!
        if (winImg) {
          for (var wx = off + 48; wx < KP.W; wx += 240) {
            ctx.save(); ctx.globalAlpha = 0.72;
            ctx.drawImage(winImg, Math.round(wx), 52, 160, 192);
            ctx.restore();
          }
        }
        // Rows of dark olive-iron Sarkari filing cabinets lining the back wall
        var cabOff = Math.round(-(camX * 0.45));
        for (var cx = (cabOff % 96) - 48; cx < KP.W + 64; cx += 96) {
          pxRect(ctx, cx, 196, 38, 104, '#242b2e', '#0d0b14');
          for (var dr = 0; dr < 4; dr++) {
            pxRect(ctx, cx + 4, 202 + dr * 23, 30, 18, '#2d373b', '#14191c');
            ctx.fillStyle = '#c9953b';
            ctx.fillRect(cx + 15, 209 + dr * 23, 8, 3);
            ctx.fillStyle = '#d9c9b4';
            ctx.fillRect(cx + 14, 204 + dr * 23, 10, 3);
          }
        }
        // Hanging green-shaded / brass bureaucratic ceiling lamps + pixel light cones
        for (var lx = (off % 160) + 80; lx < KP.W + 80; lx += 160) {
          ctx.fillStyle = '#0e0a14'; ctx.fillRect(lx, 24, 2, 40);
          pxRect(ctx, lx - 10, 64, 22, 6, '#3b5244', '#0e0a14');
          ctx.fillStyle = '#f2d485'; ctx.fillRect(lx - 4, 70, 10, 3);
          ctx.fillStyle = age >= 100 ? 'rgba(200,40,43,0.1)' : 'rgba(242,212,133,0.09)';
          ctx.beginPath(); ctx.moveTo(lx - 10, 72); ctx.lineTo(lx + 12, 72); ctx.lineTo(lx + 44, 300); ctx.lineTo(lx - 42, 300); ctx.closePath(); ctx.fill();
        }
        // Wooden wall wainscoting along lower hall
        pxRect(ctx, 0, 260, KP.W, 40, '#1d1624');
        ctx.fillStyle = '#4a3832'; ctx.fillRect(0, 258, KP.W, 3);
      } else if (kind === 'court') {
        // Audit Gate Courtroom Interior (Yaksha): vaulted gothic arches + pillars + altar podium + sconces!
        if (winImg) {
          ctx.drawImage(winImg, 60, 44, 160, 192);
          ctx.drawImage(winImg, 420, 44, 160, 192);
        }
        if (pilImg) {
          ctx.drawImage(pilImg, 0, 24, 128, 192);
          ctx.drawImage(pilImg, 512, 24, 128, 192);
          ctx.fillStyle = '#1b1526';
          ctx.fillRect(28, 216, 72, 84);
          ctx.fillRect(540, 216, 72, 84);
        }
        if (altImg) {
          ctx.drawImage(altImg, 256, 108, 128, 192);
        }
        // Dark courtroom bench rail & crimson velvet drapery
        pxRect(ctx, 132, 258, 376, 42, '#21192b', '#0d0914');
        ctx.fillStyle = '#7a1f28';
        ctx.fillRect(160, 26, 20, 120);
        ctx.fillRect(460, 26, 20, 120);
        ctx.fillStyle = '#c9953b';
        ctx.fillRect(160, 144, 20, 3);
        ctx.fillRect(460, 144, 20, 3);
        // Flickering candle flame sprites on sconces!
        if (KP.anim) {
          KP.anim.draw(ctx, 'fx_fireball', t * 9, 170, 198, 0.52, 1);
          KP.anim.draw(ctx, 'fx_fireball', t * 9 + 1, 470, 198, 0.52, 1);
        }
      } else if (kind === 'stepwell') {
        // Subterranean Stepwell (Baoli): recessed geometric stairs + damp stone pillars + wall torches!
        var stOff = Math.round(-(camX * 0.25));
        for (var sy = 0; sy < 7; sy++) {
          var sh = 26;
          var y = 40 + sy * sh;
          pxRect(ctx, 0, y, KP.W, sh, sy % 2 === 0 ? '#162930' : '#122126');
          for (var sx = (stOff % 128) - 64; sx < KP.W + 128; sx += 128) {
            // Classic Indian stepwell criss-cross triangle stair motif!
            ctx.fillStyle = '#0c181c';
            ctx.fillRect(sx + 8, y + 6, 48, sh - 8);
            ctx.fillStyle = '#244147';
            for (var step = 0; step < 4; step++) {
              ctx.fillRect(sx + 10 + step * 8, y + 8 + step * 4, 42 - step * 10, 3);
            }
          }
        }
        if (colImg) {
          for (var k = 0; k < 5; k++) {
            var px = Math.round(off + k * 210);
            ctx.save(); ctx.globalAlpha = 0.65;
            ctx.drawImage(colImg, px, 24, 114, 276);
            ctx.restore();
          }
        }
        if (sconcImg) {
          for (var scx = off + 130; scx < KP.W; scx += 190) {
            ctx.drawImage(sconcImg, Math.round(scx), 80, 64, 192);
            if (KP.anim) {
              ctx.save(); ctx.globalAlpha = 0.85;
              KP.anim.draw(ctx, 'fx_fireball', t * 10 + scx * 0.02, Math.round(scx) + 29, 187, 0.36, 1);
              ctx.restore();
            }
          }
        }
      } else if (kind === 'substation') {
        // Power-Cut Substation interior: transformer breaker panels, coiled cables, emergency red bulb!
        for (var tx = 36; tx < KP.W; tx += 196) {
          pxRect(ctx, tx, 94, 72, 206, '#1f2830', '#0a0d12');
          pxRect(ctx, tx + 10, 112, 52, 34, '#141a21', '#384652');
          ctx.fillStyle = '#d9b54a'; ctx.fillRect(tx + 18, 124, 10, 4); ctx.fillRect(tx + 36, 124, 10, 4);
          ctx.fillStyle = '#c8282b'; ctx.fillRect(tx + 54, 116, 4, 4);
          for (var swi = 0; swi < 4; swi++) pxRect(ctx, tx + 14 + swi * 12, 166, 6, 18, '#3d4d59', '#0a0d12');
        }
        // Overhead high-voltage cables
        ctx.strokeStyle = '#0e0a14'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 44); ctx.quadraticCurveTo(320, 74, 640, 42); ctx.stroke();
        pxRect(ctx, 314, 24, 12, 14, '#3d1518', '#0e0a14');
        ctx.fillStyle = '#ff4d5a'; ctx.fillRect(317, 38, 6, 4);
      } else if (kind === 'cinema') {
        // Sangeet Talkies flooded art-deco cinema: faded velvet curtains, marquee bulbs, diagonal 35mm projector beam!
        pxRect(ctx, 0, 24, KP.W, 276, '#17101c');
        // Back wall faded velvet drapery strips
        for (var cv = 0; cv < KP.W; cv += 64) {
          pxRect(ctx, cv, 24, 28, 276, '#2b131d');
          pxRect(ctx, cv + 28, 24, 36, 276, '#1e0e17');
        }
        // Art-deco marquee bulb row along proscenium
        for (var mb = 16; mb < KP.W; mb += 28) {
          var on = Math.floor(t * 4 + mb * 0.1) % 2 === 0;
          ctx.fillStyle = on ? '#f5cf78' : '#5e4626';
          ctx.fillRect(mb, 32, 4, 4);
        }
        // Sweeping flickering 35mm projector beam across the flooded hall!
        var pAlpha = 0.08 + Math.sin(t * 17) * 0.015;
        ctx.fillStyle = age >= 100 ? 'rgba(200, 40, 43, ' + pAlpha + ')' : 'rgba(245, 224, 168, ' + pAlpha + ')';
        ctx.beginPath(); ctx.moveTo(18, 52); ctx.lineTo(640, 88); ctx.lineTo(640, 290); ctx.lineTo(18, 66); ctx.closePath(); ctx.fill();
        // Torn theater seat silhouettes along lower wall
        for (var st = 24; st < KP.W; st += 42) {
          pxRect(ctx, st, 256, 22, 44, '#361421', '#0e0a14');
          ctx.fillStyle = '#5c1f33'; ctx.fillRect(st + 2, 258, 18, 6);
        }
      } else if (kind === 'records') {
        // Towering olive-iron almirahs packed with crimson-ribbon lal bastas + flickering tubelights!
        pxRect(ctx, 0, 24, KP.W, 276, '#1a1714');
        var rOff = Math.round(-(camX * 0.35));
        for (var al = (rOff % 108) - 36; al < KP.W + 72; al += 108) {
          pxRect(ctx, al, 54, 72, 246, '#262e29', '#0e0c0a');
          for (var shf = 0; shf < 5; shf++) {
            var syR = 68 + shf * 42;
            ctx.fillStyle = '#141a16'; ctx.fillRect(al + 6, syR, 60, 32);
            // Red cloth-bound lal-basta bundles stacked on shelves!
            for (var lb = 0; lb < 4; lb++) {
              pxRect(ctx, al + 9 + lb * 14, syR + 10, 11, 22, lb % 2 === 0 ? '#7d2024' : '#b5a486', '#0e0c0a');
              ctx.fillStyle = lb % 2 === 0 ? '#efe2c6' : '#c8282b';
              ctx.fillRect(al + 9 + lb * 14, syR + 19, 11, 2);
            }
          }
        }
        // Dusty overhead fluorescent tubelights (subtle flicker!)
        for (var tb = 110; tb < KP.W; tb += 210) {
          var flick = Math.sin(t * 21 + tb) > 0.92 ? 0.45 : 1.0;
          ctx.fillStyle = 'rgba(232, 224, 178, ' + (0.9 * flick) + ')';
          ctx.fillRect(tb - 28, 34, 56, 4);
          ctx.fillStyle = 'rgba(232, 224, 178, ' + (0.08 * flick) + ')';
          ctx.beginPath(); ctx.moveTo(tb - 28, 38); ctx.lineTo(tb + 28, 38); ctx.lineTo(tb + 56, 300); ctx.lineTo(tb - 56, 300); ctx.closePath(); ctx.fill();
        }
      } else if (kind === 'train_car') {
        // Indian Railways night sleeper car interior: streaking window poles, blue-steel berths, ceiling fans!
        pxRect(ctx, 0, 24, KP.W, 276, '#1a2130');
        // Passing night railway windows with rushing lights
        var rush = Math.floor(t * 280) % 240;
        for (var tw = 24; tw < KP.W; tw += 156) {
          pxRect(ctx, tw, 76, 104, 62, '#0d111c', '#3d4d63');
          ctx.fillStyle = age >= 100 ? 'rgba(200,40,43,0.45)' : 'rgba(242,212,133,0.38)';
          var lx = tw + 104 - (rush % 104);
          ctx.fillRect(lx, 84, 10, 48);
          ctx.fillStyle = '#3d4d63';
          ctx.fillRect(tw, 104, 104, 3);
          ctx.fillRect(tw, 118, 104, 2);
          // Luggage rack strip above window
          pxRect(ctx, tw - 4, 62, 112, 5, '#4c596e', '#0e0a14');
        }
        // Lower blue-rexine paneling & brass berth numbers
        pxRect(ctx, 0, 212, KP.W, 88, '#162436');
        ctx.fillStyle = '#c9953b';
        ctx.fillRect(0, 210, KP.W, 2);
        // Overhead spinning fans
        for (var fi = 96; fi < KP.W; fi += 220) {
          ctx.fillStyle = '#0e0a14'; ctx.fillRect(fi, 24, 4, 20);
          var blade = Math.floor(t * 16) % 2 === 0 ? 22 : 12;
          ctx.fillStyle = '#475266'; ctx.fillRect(fi + 2 - blade, 44, blade * 2, 3);
        }
      } else if (kind === 'exam') {
        // Exam Hall interior: dusty chalkboard, benches, ceiling fans!
        pxRect(ctx, 136, 62, 368, 118, '#172b24', '#4e3326');
        ctx.fillStyle = 'rgba(239,226,198,0.52)';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SILENCE — STRIKE ONLY WHEN BACK TURNED', 320, 104);
        ctx.fillText('CASE: NO COPYING  |  TIME: 100 YRS', 320, 128);
        for (var dx = 64; dx < KP.W; dx += 180) {
          pxRect(ctx, dx, 252, 68, 48, '#2b2019', '#0e0a14');
          ctx.fillStyle = '#4e3326'; ctx.fillRect(dx, 250, 68, 4);
          ctx.fillStyle = '#140f0e'; ctx.fillRect(dx + 6, 22, 4, 28); ctx.fillRect(dx - 16, 48, 48, 3);
        }
      } else {
        // Echo Court Interior (Chappali): grand dark grievance court w/ statue plinths, altar & crimson banners!
        if (winImg) ctx.drawImage(winImg, 240, 36, 160, 192);
        if (statImg) {
          ctx.drawImage(statImg, 108, 108, 80, 192);
          ctx.drawImage(statImg, 452, 108, 80, 192);
        }
        if (pilImg) {
          ctx.drawImage(pilImg, -8, 24, 128, 192);
          ctx.drawImage(pilImg, 520, 24, 128, 192);
          ctx.fillStyle = '#1b1526';
          ctx.fillRect(20, 216, 72, 84);
          ctx.fillRect(548, 216, 72, 84);
        }
        if (altImg) ctx.drawImage(altImg, 256, 108, 128, 192);
        ctx.fillStyle = '#821c27';
        ctx.fillRect(202, 24, 18, 152);
        ctx.fillRect(420, 24, 18, 152);
        if (KP.anim) {
          KP.anim.draw(ctx, 'fx_fireball', t * 9, 211, 198, 0.5, 1);
          KP.anim.draw(ctx, 'fx_fireball', t * 9 + 1.5, 429, 198, 0.5, 1);
        }
      }

      // Dark bottom interior stone floor apron
      ctx.fillStyle = 'rgba(10, 7, 15, 0.35)';
      ctx.fillRect(0, 24, KP.W, 12);
    },

    // Outdoor parallax city night skyline (pixel-snapped, NO anti-aliased Bezier mush!)
    _drawOutdoorSky: function (ctx, room, camX, t, age, pal, moonXOverride) {
      var sky = ctx.createLinearGradient(0, 0, 0, 300);
      sky.addColorStop(0, pal.skyTop);
      sky.addColorStop(0.68, pal.skyBot);
      sky.addColorStop(1, pal.haze);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, KP.W, 300);

      // Crisp pixel stars
      var srng = KP.makeRng(712);
      for (var st = 0; st < 28; st++) {
        var sx = Math.floor(srng() * KP.W);
        var sy = Math.floor(srng() * 145);
        ctx.fillStyle = st % 4 === 0 ? '#e5d4b3' : '#85779c';
        ctx.fillRect(sx, sy, st % 5 === 0 ? 2 : 1, st % 5 === 0 ? 2 : 1);
      }

      // True-path crisp pixel crescent moon / Pralaya seal (shifts clear of boss HP bars!)
      var mx = Math.round(moonXOverride !== undefined ? moonXOverride : (room.bossRoom ? 548 : (328 - camX * 0.05)));
      var my = Math.round(moonXOverride !== undefined ? 58 : (room.bossRoom ? 114 : 74));
      var mR = age >= 100 ? 28 : 23;
      var mAng = 0.24 * Math.PI;
      var mCx = age >= 100 ? mR * 0.42 : -mR * 0.04;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(-0.3);
      ctx.fillStyle = age >= 100 ? '#c8282b' : KP.mixColor('#efe2c6', '#d98462', KP.clamp(age / 100, 0, 1));
      ctx.beginPath();
      ctx.arc(0, 0, mR, mAng, -mAng, false);
      ctx.quadraticCurveTo(mCx, 0, Math.cos(mAng) * mR, Math.sin(mAng) * mR);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0e0a14'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      // Far parallax pixel skyline (chhatri domes / railway viaduct arches)
      var rng = KP.makeRng(room.area === 'roof' ? 404 : 101);
      var farOff = Math.round(-(camX * 0.16) % 180);
      for (var f = -1; f < 5; f++) {
        var fx = farOff + f * 180;
        var h = 92 + Math.floor(rng() * 54);
        var w = 66 + Math.floor(rng() * 32);
        pxRect(ctx, fx, 300 - h, w, h, pal.far, '#0e0a14');
        if (room.area === 'roof') {
          pxRect(ctx, fx - 12, 300 - h - 14, 114, 14, pal.far, '#0e0a14');
        } else {
          // Stepped pixel onion dome + spire
          pxRect(ctx, fx + 10, 300 - h - 10, w - 20, 10, pal.far, '#0e0a14');
          pxRect(ctx, fx + 18, 300 - h - 20, w - 36, 10, pal.far, '#0e0a14');
          pxRect(ctx, fx + Math.floor(w / 2) - 1, 300 - h - 34, 2, 14, '#0e0a14');
        }
      }

      // Midground dark pixel buildings + arched pixel windows + sagging cables
      var midRng = KP.makeRng(88);
      var midOff = Math.round(-(camX * 0.36) % 220);
      var winCol = age >= 100 ? '#c8282b' : pal.lamp;
      for (var m = -1; m < 4; m++) {
        var bx = midOff + m * 220;
        var bw = 132 + Math.floor(midRng() * 20);
        var by = 182 + Math.floor(midRng() * 20);
        pxRect(ctx, bx, by, bw, 300 - by, pal.mid, '#0e0a14');
        // Roof parapet lip
        pxRect(ctx, bx - 2, by, bw + 4, 4, pal.tile, '#0e0a14');
        // Vertical stone shading band
        ctx.fillStyle = 'rgba(10, 6, 16, 0.35)';
        ctx.fillRect(bx + 2, by + 4, 20, 296 - by);
        // Crisp lit/dark pixel windows
        for (var k = 0; k < 3; k++) {
          var wx = bx + 18 + k * 36;
          var wy = by + 22 + (k % 2) * 8;
          pxRect(ctx, wx, wy, 12, 16, midRng() > 0.45 ? winCol : pal.tileDark, '#0e0a14');
          ctx.fillStyle = '#0e0a14';
          ctx.fillRect(wx + 5, wy, 2, 16);
          ctx.fillRect(wx, wy + 7, 12, 2);
        }
        // Pixel powerline wire
        ctx.strokeStyle = '#0e0a14'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + bw, by + 4);
        ctx.quadraticCurveTo(bx + bw + 44, by + 24 + age * 0.1, bx + 220, by + 8);
        ctx.stroke();
      }
      // Speeding catenary poles & track rails on Night Train outdoor rooms!
      if (room.area === 'train') {
        var poleOff = Math.round((t * 220) % 240);
        for (var tp = -poleOff; tp < KP.W + 240; tp += 240) {
          ctx.fillStyle = '#0c0d14';
          ctx.fillRect(tp, 16, 8, 284);
          ctx.fillRect(tp - 18, 24, 44, 5);
        }
        ctx.fillStyle = '#0c0d14';
        ctx.fillRect(0, 28, KP.W, 2);
      }
    },

    drawRoom: function (ctx, room, camX, t, save, pal, game) {
      var age = save.age;
      var INK = '#0e0a14';
      var PAPER = '#efe2c6';
      var VERM = '#c8282b';
      var BRASS = '#c9953b';
      var tileKey = room.interiorKind === 'stepwell' ? 'tileset_stepwell'
        : (room.interiorKind === 'office' ? 'tileset_office' : 'tileset_court');
      var tileImg = KP.anim ? (KP.anim.getEnv(tileKey) || KP.anim.getEnv('tileset')) : null;
      var promptTag = KP.input ? KP.input.promptTag() : '[E]';
      var bellTag = KP.input ? KP.input.bellTag() : '[J/E]';

      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      // Decorative room props
      if (room.props) {
        for (var i = 0; i < room.props.length; i++) {
          var pr = room.props[i];
          if (pr.kind === 'banner') {
            ctx.font = 'bold 8px "Courier New", monospace';
            var bw = Math.max(124, Math.ceil(ctx.measureText(pr.text).width + 18));
            var bx = Math.round(pr.x - bw / 2);
            pxRect(ctx, bx, pr.y, bw, 20, age >= 60 ? '#402226' : '#6e1e26', INK);
            ctx.strokeStyle = BRASS; ctx.lineWidth = 1;
            ctx.strokeRect(bx + 2.5, pr.y + 2.5, bw - 5, 15);
            ctx.fillStyle = PAPER;
            ctx.textAlign = 'center';
            ctx.fillText(pr.text, pr.x, pr.y + 13);
          } else if (pr.kind === 'puddle') {
            pxRect(ctx, pr.x, pr.y, pr.w, 4, pr.dried ? '#5c4b42' : '#254f5c', INK);
            if (!pr.dried) {
              ctx.fillStyle = '#5fa0ad';
              ctx.fillRect(pr.x + 8, pr.y + 1, Math.round(pr.w * 0.4), 1);
            }
          } else if (pr.kind === 'pillar') {
            var ph = pr.broken ? 124 : 184;
            var py = pr.broken ? 176 : pr.y;
            pxRect(ctx, pr.x, py, 24, ph, pal.mid, INK);
            ctx.fillStyle = pal.tileDark; ctx.fillRect(pr.x + 16, py + 2, 6, ph - 4);
            ctx.fillStyle = pal.tileTop; ctx.fillRect(pr.x, py, 24, 3);
          } else if (pr.kind === 'file_stack') {
            for (var fy = 0; fy < pr.h; fy += 8) {
              var ox = ((fy / 8) % 2 === 0 ? -1 : 1) * 2;
              pxRect(ctx, pr.x - 18 + ox, pr.y - fy - 8, 36, 8, (fy / 8) % 2 === 0 ? '#b8a88c' : '#8f7d60', INK);
            }
          }
        }
      }

      // Chai Tapri checkpoint (kept authentic to Patal!)
      if (room.tapri) {
        KP.sprites.drawChaiTapri(ctx, room.tapri.x, room.tapri.y, t, age, pal, room.area);
      }

      // Baoli stepwell water (drains as valves unlock!)
      if (typeof room.waterY === 'number' && room.waterY < 298) {
        ctx.fillStyle = age >= 50 ? 'rgba(54, 86, 72, 0.56)' : 'rgba(26, 86, 98, 0.58)';
        ctx.fillRect(160, Math.round(room.waterY), 420, 300 - Math.round(room.waterY));
        ctx.fillStyle = '#a8dcd6';
        for (var wx = 160; wx < 580; wx += 18) {
          var wob = Math.round(Math.sin(t * 3 + wx * 0.1));
          ctx.fillRect(wx, Math.round(room.waterY) + wob, 10, 2);
        }
      }

      // Crisp pixel-art solid platforms (uses GothicVania CC0 stone tiles on indoor rooms!)
      for (var s = 0; s < room.solids.length; s++) {
        var so = room.solids[s];
        if (room.indoor && tileImg && so.y >= 295) {
          for (var tx = so.x; tx < so.x + so.w; tx += 48) {
            ctx.drawImage(tileImg, 64, 168, 48, 56, tx, so.y, 48, 56);
          }
          ctx.fillStyle = pal.tileTop;
          ctx.fillRect(so.x, so.y, so.w, 2);
        } else if (room.indoor && tileImg && so.y < 295) {
          for (var px = so.x; px < so.x + so.w; px += 32) {
            var pw = Math.min(32, so.x + so.w - px);
            ctx.drawImage(tileImg, 64, 168, pw, 12, px, so.y, pw, 12);
          }
          ctx.strokeStyle = INK; ctx.lineWidth = 1;
          ctx.strokeRect(so.x + 0.5, so.y + 0.5, so.w - 1, so.h - 1);
        } else {
          pxRect(ctx, so.x, so.y, so.w, so.h, pal.tileDark, INK);
          ctx.fillStyle = pal.tile;
          ctx.fillRect(so.x + 1, so.y + 1, so.w - 2, Math.max(3, so.h - 4));
          ctx.fillStyle = pal.tileTop;
          ctx.fillRect(so.x + 1, so.y + 1, so.w - 2, 3);
          // Stone brick seams
          ctx.fillStyle = INK;
          for (var bx = so.x + 24; bx < so.x + so.w - 4; bx += 28) {
            ctx.fillRect(bx, so.y + 4, 1, Math.min(so.h - 4, 16));
          }
        }
        if (so.y < 290 && so.w >= 60) {
          ctx.fillStyle = '#2b2029';
          ctx.fillRect(so.x + 6, so.y + so.h, 3, 10);
          ctx.fillRect(so.x + so.w - 9, so.y + so.h, 3, 10);
        }
        // Builder Bhai demolition hazard warning stripes on targeted slab!
        if (so.breakable && game.boss && game.boss.bossId === 'builder_bhai' && game.boss.demoTargetSlab === so.slabId && game.boss.demoWarnTimer > 0) {
          var flash = Math.floor(t * 18) % 2 === 0;
          ctx.fillStyle = flash ? 'rgba(255, 58, 68, 0.85)' : 'rgba(242, 200, 107, 0.8)';
          for (var hx = so.x; hx < so.x + so.w; hx += 12) {
            ctx.fillRect(hx, so.y - 3, 6, so.h + 6);
          }
          ctx.fillStyle = '#fff2b2'; ctx.font = 'bold 7.5px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText('BREAK! ' + game.boss.demoWarnTimer.toFixed(1) + 's', so.x + so.w / 2, so.y - 7);
        }
        if (so.label) {
          ctx.fillStyle = PAPER;
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(so.label, so.x + so.w / 2, so.y - 4);
        }
      }

      // Arched wooden / stone doors
      for (var d = 0; d < room.doors.length; d++) {
        var dr = room.doors[d];
        var locked = dr.locked;
        if (dr.bossLock && !save.bossesDefeated[dr.bossLock] && game.boss) locked = true;
        if (dr.reqBosses) {
          for (var rb = 0; rb < dr.reqBosses.length; rb++) {
            if (!save.bossesDefeated[dr.reqBosses[rb]]) locked = true;
          }
        }
        pxRect(ctx, dr.x - 3, dr.y + 6, dr.w + 6, dr.h - 6, locked ? '#361f24' : '#3a2b36', INK);
        pxRect(ctx, dr.x + 2, dr.y, dr.w - 4, 8, locked ? '#4a292d' : '#4e3a47', INK);
        pxRect(ctx, dr.x + 4, dr.y + 8, dr.w - 8, dr.h - 8, locked ? '#150d14' : '#0f1b21');

        if (dr.sarkariDoor) {
          ctx.save();
          ctx.translate(dr.x + dr.w / 2, dr.y + 34);
          ctx.rotate(-0.14);
          ctx.strokeStyle = locked ? BRASS : '#54c788';
          ctx.lineWidth = 2;
          ctx.strokeRect(-22, -9, 44, 18);
          ctx.fillStyle = locked ? PAPER : '#9cf0bd';
          ctx.font = 'bold 6px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(age >= 60 ? 'EXPIRED!' : (locked ? '30 YR WAIT' : 'APPROVED'), 0, 2.5);
          ctx.restore();
        } else {
          pxRect(ctx, dr.x + dr.w / 2 - 3, dr.y + 2, 6, 5, locked ? VERM : BRASS, INK);
        }
        if (!(game.promptText && game.mode === 'play' && game.promptText.indexOf(dr.label) >= 0)) {
          ctx.fillStyle = locked ? '#e8958a' : PAPER;
          ctx.font = 'bold 7.5px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(dr.label, dr.x + dr.w / 2, dr.y - 6);
        }
      }

      // Yaksha brass Gate Bell (with real cooldown indicator!)
      if (room.bell) {
        var bellCooling = game.bellTimer > 0.9;
        var ringOff = game.bellTimer > 6.6 ? Math.round(Math.sin(t * 50) * 5) : 0;
        ctx.fillStyle = INK; ctx.fillRect(room.bell.x - 1, 24, 2, room.bell.y - 42);
        pxRect(ctx, room.bell.x - 8 + ringOff, room.bell.y - 18, 16, 6, bellCooling ? '#5c4b36' : BRASS, INK);
        pxRect(ctx, room.bell.x - 13 + ringOff, room.bell.y - 12, 26, 12, bellCooling ? '#5c4b36' : '#d9a44a', INK);
        pxRect(ctx, room.bell.x - 3 + ringOff, room.bell.y, 6, 5, '#3b2419', INK);
        ctx.fillStyle = bellCooling ? '#d9a48a' : PAPER;
        ctx.font = 'bold 7px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(game.bellTimer > 0 ? ('COOLING ' + Math.ceil(game.bellTimer) + 's') : ('RING ' + bellTag), room.bell.x, room.bell.y + 18);
      }

      // Rangoli lock shrine
      if (room.puzzle && room.puzzle.kind === 'rangoli') {
        var px = room.puzzle.x, py = room.puzzle.y;
        pxRect(ctx, px - 18, py - 18, 36, 18, save.puzzles.rangoliSolved ? '#1f4235' : '#421d26', INK);
        ctx.fillStyle = save.puzzles.rangoliSolved ? '#85dbad' : BRASS;
        ctx.fillRect(px - 6, py - 14, 12, 2);
        ctx.fillRect(px - 2, py - 16, 4, 14);
        ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText(save.puzzles.rangoliSolved ? 'RANGOLI OK' : ('RANGOLI ' + promptTag), px, py - 24);
      }

      // Sarkari Audit Time-Skip Lever
      if (room.puzzle && room.puzzle.kind === 'sarkari_lever') {
        var lx = room.puzzle.x, ly = room.puzzle.y;
        var pulled = save.puzzles.sarkariLeverUsed || save.age >= 30;
        pxRect(ctx, lx - 10, ly - 8, 20, 8, '#302833', INK);
        ctx.strokeStyle = '#d9c9b4'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(lx, ly - 8); ctx.lineTo(pulled ? lx + 10 : lx - 10, ly - 24); ctx.stroke();
        pxRect(ctx, (pulled ? lx + 6 : lx - 14), ly - 28, 8, 8, pulled ? '#54c788' : VERM, INK);
        ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText(pulled ? 'BACKDATED' : ('TIME LEVER ' + promptTag), lx, ly - 33);
      }

      // Flooded Cinema shortcut lever
      if (room.puzzle && room.puzzle.kind === 'cinema_lever') {
        var clx = room.puzzle.x, cly = room.puzzle.y;
        var cPulled = !!save.puzzles.cinemaShortcut;
        pxRect(ctx, clx - 10, cly - 8, 20, 8, '#302833', INK);
        ctx.strokeStyle = '#d9c9b4'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(clx, cly - 8); ctx.lineTo(cPulled ? clx + 10 : clx - 10, cly - 24); ctx.stroke();
        pxRect(ctx, (cPulled ? clx + 6 : clx - 14), cly - 28, 8, 8, cPulled ? '#54c788' : VERM, INK);
        ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText(cPulled ? 'FOYER OPEN' : ('SHORTCUT ' + promptTag), clx, cly - 33);
      }

      // Projection Booth 35mm reel switches (PART 1 -> INTERVAL -> CLIMAX)
      if (room.cinemaReels) {
        for (var cr = 0; cr < room.cinemaReels.length; cr++) {
          var rl = room.cinemaReels[cr];
          var pulledRl = (save.puzzles.cinemaReelOrder || []).indexOf(rl.id) >= 0 || save.puzzles.cinemaReelSolved;
          pxRect(ctx, rl.x - 14, rl.y - 34, 28, 28, pulledRl ? '#1f4235' : '#2e2436', INK);
          ctx.fillStyle = pulledRl ? '#85dbad' : KP.PAL.BRASS_LT;
          ctx.fillRect(rl.x - 8, rl.y - 28, 16, 16);
          ctx.fillStyle = INK;
          ctx.fillRect(rl.x - 4, rl.y - 24, 8, 8);
          ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText(pulledRl ? (rl.label + ' OK') : (rl.label + ' ' + promptTag), rl.x, rl.y - 40);
        }
      }

      // Records Room basement shortcut lever
      if (room.puzzle && room.puzzle.kind === 'records_lever') {
        var rlx = room.puzzle.x, rly = room.puzzle.y;
        var rPulled = !!save.puzzles.recordsShortcut;
        pxRect(ctx, rlx - 10, rly - 8, 20, 8, '#302833', INK);
        ctx.strokeStyle = '#d9c9b4'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(rlx, rly - 8); ctx.lineTo(rPulled ? rlx + 10 : rlx - 10, rly - 24); ctx.stroke();
        pxRect(ctx, (rPulled ? rlx + 6 : rlx - 14), rly - 28, 8, 8, rPulled ? '#54c788' : VERM, INK);
        ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText(rPulled ? 'HATCH OPEN' : ('SHORTCUT ' + promptTag), rlx, rly - 33);
      }

      // Microfilm Index filing cabinets (1950 -> 1991 -> 2026)
      if (room.recordCabinets) {
        for (var rc = 0; rc < room.recordCabinets.length; rc++) {
          var cab = room.recordCabinets[rc];
          var pulledRc = (save.puzzles.recordsIndexOrder || []).indexOf(cab.id) >= 0 || save.puzzles.recordsIndexSolved;
          pxRect(ctx, cab.x - 14, cab.y - 34, 28, 34, pulledRc ? '#1f4235' : '#2a332d', INK);
          ctx.fillStyle = pulledRc ? '#85dbad' : BRASS;
          ctx.fillRect(cab.x - 8, cab.y - 26, 16, 4);
          ctx.fillRect(cab.x - 8, cab.y - 16, 16, 4);
          ctx.fillStyle = PAPER; ctx.font = 'bold 7.5px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText(pulledRc ? (cab.label + ' OK') : (cab.label + ' ' + promptTag), cab.x, cab.y - 40);
        }
      }

      // Night Train AC Coach emergency pull-chains (3 -> 1 -> 2!)
      if (room.trainChains) {
        for (var tc = 0; tc < room.trainChains.length; tc++) {
          var ch = room.trainChains[tc];
          var pulledC = save.puzzles.trainChainOrder.indexOf(ch.id) >= 0 || save.puzzles.trainChainSolved;
          ctx.fillStyle = '#c9953b';
          ctx.fillRect(ch.x - 1, 24, 2, ch.y - (pulledC ? 40 : 54));
          pxRect(ctx, ch.x - 8, ch.y - (pulledC ? 40 : 54), 16, 10, pulledC ? '#54c788' : VERM, INK);
          ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText(pulledC ? (ch.label + ' OK') : (ch.label + ' ' + promptTag), ch.x, ch.y - 60);
        }
      }

      // Baoli brass sluice valves
      if (room.baoliValves) {
        for (var v = 0; v < room.baoliValves.length; v++) {
          var bv = room.baoliValves[v];
          var pressed = save.puzzles.baoliOrder.indexOf(bv.id) >= 0 || save.puzzles.baoliSolved;
          pxRect(ctx, bv.x - 10, bv.y - 22, 20, 22, '#24353a', INK);
          ctx.strokeStyle = pressed ? '#85dbad' : BRASS; ctx.lineWidth = 2;
          ctx.strokeRect(bv.x - 6, bv.y - 18, 12, 12);
          ctx.fillStyle = PAPER; ctx.font = 'bold 6.5px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText(pressed ? (bv.label + ' OK') : (bv.label + ' ' + promptTag), bv.x, bv.y - 26);
        }
      }

      // Diya Brass Oil Mirrors
      if (room.diyaMirrors) {
        var angles = save.puzzles.diyaAngles || [0, 1, 2, 1];
        var litCount = 0;
        for (var dm = 0; dm < room.diyaMirrors.length; dm++) {
          var m = room.diyaMirrors[dm];
          var ok = angles[dm] === 0;
          if (ok) litCount++;
          pxRect(ctx, m.x - 8, m.y - 18, 16, 18, '#382c33', INK);
          ctx.save(); ctx.translate(m.x, m.y - 26); ctx.rotate(angles[dm] * (Math.PI / 4));
          pxRect(ctx, -10, -3, 20, 6, BRASS, INK);
          ctx.restore();
          if (ok || save.puzzles.diyaSolved) {
            if (KP.anim) KP.anim.draw(ctx, 'fx_fireball', t * 10 + dm, m.x, m.y - 36, 0.52, 1);
          }
          ctx.fillStyle = ok ? '#9cf0bd' : PAPER; ctx.font = 'bold 6.5px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText(ok ? 'LIT' : ('TURN ' + promptTag), m.x, m.y - 46);
        }
        if (save.puzzles.diyaSolved || litCount === 4) {
          ctx.strokeStyle = 'rgba(242, 212, 133, 0.78)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(room.diyaMirrors[0].x, room.diyaMirrors[0].y - 34);
          for (var li = 1; li < room.diyaMirrors.length; li++) ctx.lineTo(room.diyaMirrors[li].x, room.diyaMirrors[li].y - 34);
          ctx.stroke();
        }
      }

      // Pickups (wax-sealed parcels / charms)
      if (room.pickups) {
        for (var k = 0; k < room.pickups.length; k++) {
          var pk = room.pickups[k];
          var pyy = Math.round(pk.y + Math.sin(t * 4.5 + k) * 2);
          pxRect(ctx, pk.x - 6, pyy - 6, 12, 12, pk.kind === 'totka' ? '#2d3b54' : BRASS, INK);
          pxRect(ctx, pk.x - 2, pyy - 2, 4, 4, pk.kind === 'totka' ? VERM : PAPER);
          ctx.fillStyle = PAPER; ctx.font = 'bold 7px "Courier New", monospace'; ctx.textAlign = 'center';
          ctx.fillText(pk.label + ' ' + promptTag, pk.x, pyy - 12);
        }
      }

      // NPCs
      if (room.npcs) {
        for (var n = 0; n < room.npcs.length; n++) {
          KP.sprites.drawNpc(ctx, room.npcs[n], t, age);
        }
      }

      // Contextual interact prompt (pixel tag box clamped strictly inside viewport)
      if (game.promptText && game.mode === 'play') {
        ctx.font = 'bold 8px "Courier New", monospace';
        var tw = Math.ceil(ctx.measureText(game.promptText).width + 14);
        var ppx = game.player.x + game.player.w / 2;
        var boxX = KP.clamp(Math.round(ppx - tw / 2), Math.round(camX) + 8, Math.round(camX) + KP.W - tw - 8);
        var ppy = Math.round(game.player.y - 34);
        pxRect(ctx, boxX, ppy - 12, tw, 15, 'rgba(20, 16, 29, 0.94)', BRASS);
        ctx.fillStyle = PAPER; ctx.textAlign = 'center';
        ctx.fillText(game.promptText, boxX + tw / 2, ppy - 2);
      }

      ctx.restore();
    }
  };

  KP.world = World;
})(window.KP);
