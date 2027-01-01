/* KALA PARCHA - Unified Kalighat-ink & woodblock handbill room/background renderer */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var World = {
    drawBackground: function (ctx, room, camX, t, age, pal, moonXOverride) {
      var INK = KP.PAL.INK;
      var PAPER = KP.PAL.PAPER;
      var VERM = KP.PAL.VERM;

      // Soft painted sky wash (no harsh digital stripes)
      var sky = ctx.createLinearGradient(0, 0, 0, 300);
      sky.addColorStop(0, pal.skyTop);
      sky.addColorStop(0.68, pal.skyBot);
      sky.addColorStop(1, pal.haze);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, KP.W, 300);

      // Hand-inked true-path crescent moon / Pralaya red audit seal (100% transparent to sky gradient!)
      var mx = moonXOverride !== undefined ? moonXOverride : (328 - camX * 0.05);
      var my = moonXOverride !== undefined ? 58 : 74;
      var mR = age >= 100 ? 30 : 25;
      var mAng = 0.24 * Math.PI;
      var mCx = age >= 100 ? mR * 0.42 : -mR * 0.04;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(-0.3);
      ctx.fillStyle = age >= 100 ? VERM : KP.mixColor(PAPER, '#d98462', KP.clamp(age / 100, 0, 1));
      ctx.beginPath();
      ctx.arc(0, 0, mR, mAng, -mAng, false);
      ctx.quadraticCurveTo(mCx, 0, Math.cos(mAng) * mR, Math.sin(mAng) * mR);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
      // Subtle Kalighat brush shading inside moon belly
      ctx.strokeStyle = age >= 100 ? 'rgba(23,17,16,0.35)' : 'rgba(125,105,68,0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, mR - 4.5, 0.55 * Math.PI, 1.45 * Math.PI, false);
      ctx.stroke();
      ctx.restore();

      // Far parallax hand-drawn silhouettes (varying irregular domes, cracked towers, chhatris)
      var rng = KP.makeRng(room.area === 'sarkari' ? 202 : (room.area === 'stepwell' ? 303 : (room.area === 'roof' ? 404 : 101)));
      var farOff = -(camX * 0.16) % 190;
      ctx.fillStyle = pal.far;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      for (var f = -1; f < 5; f++) {
        var fx = Math.round(farOff + f * 190);
        var h = 92 + Math.floor(rng() * 58);
        var w = 58 + Math.floor(rng() * 34);
        ctx.beginPath();
        KP.ink.wobbleLine(ctx, fx, 300, fx + 2, 300 - h, 500 + f * 7, 1.5);
        ctx.lineTo(fx + w, 300 - h + (rng() - 0.5) * 10);
        ctx.lineTo(fx + w + 4, 300);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        if (room.area === 'sarkari') {
          ctx.beginPath();
          ctx.moveTo(fx + 10, 300 - h); ctx.lineTo(fx + 10, 300 - h - 18); ctx.lineTo(fx + w - 12, 300 - h - 14); ctx.lineTo(fx + w - 10, 300 - h);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (room.area === 'stepwell') {
          ctx.beginPath();
          ctx.moveTo(fx - 10, 128); ctx.lineTo(fx + 74, 134); ctx.lineTo(fx + 52, 166); ctx.lineTo(fx + 12, 162); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (room.area === 'roof') {
          // Cracked railway bridge viaduct arches
          ctx.fillStyle = pal.far;
          ctx.fillRect(fx, 300 - h - 16, 108, 16);
          ctx.fillStyle = pal.skyBot;
          ctx.beginPath(); ctx.arc(fx + 54, 300 - h, 26, Math.PI, 0); ctx.fill();
          ctx.fillStyle = pal.far;
        } else {
          // Irregular onion/chhatri dome + spire
          ctx.beginPath();
          ctx.moveTo(fx + 6, 300 - h);
          ctx.quadraticCurveTo(fx + w * 0.5, 300 - h - 42, fx + w - 6, 300 - h);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(fx + w * 0.5, 300 - h - 30); ctx.lineTo(fx + w * 0.5, 300 - h - 44); ctx.stroke();
        }
      }

      // Midground painted buildings + hand-drawn cracked plaster + irregular shuttered windows
      var midRng = KP.makeRng(88);
      var midOff = -(camX * 0.36) % 240;
      for (var m = -1; m < 4; m++) {
        var bx = Math.round(midOff + m * 240);
        var bw = 132 + Math.floor(midRng() * 20);
        var by = 180 + Math.floor(midRng() * 20);
        ctx.fillStyle = pal.mid;
        KP.ink.wobbleRectPath(ctx, bx, by, bw, 300 - by, 90 + m * 11, 1.8);
        ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        KP.ink.hatch(ctx, bx + 4, by + 6, 26, 300 - by - 8, 7, INK, 0.22);

        // Irregular hand-inked arched windows (some lit, some boarded up!)
        var winCol = age >= 100 ? VERM : pal.lamp;
        for (var k = 0; k < 3; k++) {
          var wx = bx + 18 + k * 36 + Math.floor((midRng() - 0.5) * 6);
          var wy = by + 22 + (k % 2) * 8;
          ctx.fillStyle = midRng() > 0.45 ? winCol : pal.tileDark;
          ctx.beginPath();
          ctx.moveTo(wx, wy + 18); ctx.lineTo(wx, wy + 6);
          ctx.quadraticCurveTo(wx + 6, wy - 2, wx + 12, wy + 6);
          ctx.lineTo(wx + 12, wy + 18); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
        }

        // Sagging tangled catenary powerlines
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx + bw, by + 4);
        ctx.quadraticCurveTo(bx + bw + 52, by + 26 + age * 0.14, bx + 240, by + 10);
        ctx.stroke();
      }

      // Subtle drifting ash/paper dust flecks
      var count = age >= 100 ? 28 : (age >= 30 ? 14 : 7);
      for (var p = 0; p < count; p++) {
        var px = ((p * 97 + t * (age >= 100 ? 30 : 11)) % KP.W);
        var py = ((p * 53 + t * (age >= 100 ? 20 : 8)) % 296);
        ctx.fillStyle = age >= 100 ? 'rgba(200,40,43,0.6)' : 'rgba(239,226,198,0.28)';
        ctx.fillRect(Math.round(px), Math.round(py), age >= 100 ? 3 : 2, 2);
      }

      // Real itch.io cotton-rag paper texture pass over background!
      if (KP.anim) KP.anim.drawPaperGrain(ctx, KP.W, KP.H, age >= 100 ? 0.16 : 0.09);
    },

    drawRoom: function (ctx, room, camX, t, save, pal, game) {
      var age = save.age;
      var INK = KP.PAL.INK;
      var PAPER = KP.PAL.PAPER;
      var VERM = KP.PAL.VERM;
      var BRASS = KP.PAL.BRASS;

      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      // Decorative room props
      if (room.props) {
        for (var i = 0; i < room.props.length; i++) {
          var pr = room.props[i];
          if (pr.kind === 'banner') {
            ctx.save();
            ctx.translate(pr.x, pr.y + 9);
            ctx.rotate(-0.02);
            ctx.fillStyle = age >= 60 ? '#4a2924' : '#7a2520';
            KP.ink.wobbleRectPath(ctx, -60, -10, 120, 20, 200 + i, 1.1);
            ctx.fill();
            ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
            ctx.strokeStyle = BRASS; ctx.lineWidth = 0.8; ctx.strokeRect(-56, -7, 112, 14);
            ctx.fillStyle = PAPER;
            ctx.font = 'bold 8.5px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText(pr.text, 0, 3);
            ctx.restore();
          } else if (pr.kind === 'puddle') {
            ctx.fillStyle = pr.dried ? '#6e5842' : '#2f5f66';
            ctx.beginPath(); ctx.ellipse(pr.x + pr.w / 2, pr.y + 1, pr.w / 2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
            if (pr.dried) {
              ctx.beginPath(); KP.ink.wobbleLine(ctx, pr.x + 14, pr.y, pr.x + 68, pr.y + 2, 19, 1.5); ctx.stroke();
            }
          } else if (pr.kind === 'pillar') {
            ctx.fillStyle = pal.mid;
            if (!pr.broken) {
              KP.ink.wobbleRectPath(ctx, pr.x, pr.y, 24, 184, 55, 1.4);
              ctx.fill();
              ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
              KP.ink.hatch(ctx, pr.x + 14, pr.y + 6, 8, 172, 6, INK, 0.28);
            } else {
              ctx.beginPath();
              ctx.moveTo(pr.x, 300); ctx.lineTo(pr.x + 2, 178); ctx.lineTo(pr.x + 10, 166);
              ctx.lineTo(pr.x + 24, 174); ctx.lineTo(pr.x + 26, 300); ctx.closePath();
              ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
            }
          } else if (pr.kind === 'file_stack') {
            for (var fy = 0; fy < pr.h; fy += 8) {
              ctx.fillStyle = (fy / 8) % 2 === 0 ? KP.PAL.KHADI : KP.PAL.OCHRE;
              var ox = Math.sin(fy * 0.4) * 2.5;
              KP.ink.wobbleRectPath(ctx, pr.x - 18 + ox, pr.y - fy - 8, 36, 8, 300 + fy, 0.7);
              ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
            }
          }
        }
      }

      // Chai Tapri checkpoint
      if (room.tapri) {
        KP.sprites.drawChaiTapri(ctx, room.tapri.x, room.tapri.y, t, age, pal, room.area);
      }

      // Baoli stepwell water (painterly ink ripples)
      if (typeof room.waterY === 'number' && room.waterY < 298) {
        ctx.fillStyle = age >= 50 ? 'rgba(65, 92, 78, 0.56)' : 'rgba(38, 92, 102, 0.58)';
        ctx.fillRect(160, room.waterY, 420, 300 - room.waterY);
        ctx.strokeStyle = 'rgba(239, 226, 198, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (var wx = 160; wx <= 580; wx += 14) {
          var wy = room.waterY + Math.sin(t * 2.6 + wx * 0.08) * 1.5;
          if (wx === 160) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // Hand-inked wooden/stone platforms with diagonal timber braces!
      for (var s = 0; s < room.solids.length; s++) {
        var so = room.solids[s];
        ctx.fillStyle = pal.tileDark;
        KP.ink.wobbleRectPath(ctx, so.x, so.y, so.w, so.h, 700 + s * 13, so.y >= 295 ? 0.8 : 1.0);
        ctx.fill();
        ctx.fillStyle = pal.tile;
        ctx.fillRect(so.x, so.y, so.w, Math.max(4, so.h - 3));
        ctx.fillStyle = pal.tileTop;
        ctx.fillRect(so.x, so.y, so.w, 3.5);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        KP.ink.wobbleRectPath(ctx, so.x, so.y, so.w, so.h, 700 + s * 13, so.y >= 295 ? 0.8 : 1.0);
        ctx.stroke();
        KP.ink.hatch(ctx, so.x + 2, so.y + 5, so.w - 4, Math.min(so.h - 6, 16), 10, INK, 0.25);

        // Diagonal wooden support braces on elevated catwalks
        if (so.y < 290 && so.w >= 60) {
          ctx.strokeStyle = '#3b2419'; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(so.x + 10, so.y + so.h); ctx.lineTo(so.x + 2, so.y + so.h + 12);
          ctx.moveTo(so.x + so.w - 10, so.y + so.h); ctx.lineTo(so.x + so.w - 2, so.y + so.h + 12);
          ctx.stroke();
        }
        if (so.label) {
          ctx.fillStyle = PAPER;
          ctx.font = 'bold 7.5px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(so.label, so.x + so.w / 2, so.y - 4);
        }
      }

      // Doors / arched hand-drawn portals
      for (var d = 0; d < room.doors.length; d++) {
        var dr = room.doors[d];
        var locked = dr.locked;
        if (dr.bossLock && !save.bossesDefeated[dr.bossLock] && game.boss) locked = true;
        if (dr.reqBosses) {
          for (var rb = 0; rb < dr.reqBosses.length; rb++) {
            if (!save.bossesDefeated[dr.reqBosses[rb]]) locked = true;
          }
        }
        ctx.save();
        ctx.fillStyle = locked ? '#3b2420' : '#4a3122';
        // Arched wooden doorway silhouette (no plain box!)
        ctx.beginPath();
        ctx.moveTo(dr.x - 3, dr.y + dr.h); ctx.lineTo(dr.x - 3, dr.y + 18);
        ctx.quadraticCurveTo(dr.x + dr.w / 2, dr.y - 10, dr.x + dr.w + 3, dr.y + 18);
        ctx.lineTo(dr.x + dr.w + 3, dr.y + dr.h); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();

        ctx.fillStyle = locked ? '#1c1212' : '#121d1d';
        ctx.beginPath();
        ctx.moveTo(dr.x + 4, dr.y + dr.h); ctx.lineTo(dr.x + 4, dr.y + 20);
        ctx.quadraticCurveTo(dr.x + dr.w / 2, dr.y - 2, dr.x + dr.w - 4, dr.y + 20);
        ctx.lineTo(dr.x + dr.w - 4, dr.y + dr.h); ctx.closePath();
        ctx.fill();

        if (dr.sarkariDoor) {
          ctx.save();
          ctx.translate(dr.x + dr.w / 2, dr.y + 34);
          ctx.rotate(-0.14);
          ctx.strokeStyle = locked ? BRASS : '#54c788';
          ctx.lineWidth = 2;
          ctx.strokeRect(-22, -9, 44, 18);
          ctx.fillStyle = locked ? PAPER : '#9cf0bd';
          ctx.font = 'bold 6.5px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(age >= 60 ? 'EXPIRED!' : (locked ? '30 YR WAIT' : 'APPROVED'), 0, 2.5);
          ctx.restore();
        } else {
          // Wax seal dot on arch keystone
          ctx.fillStyle = locked ? VERM : BRASS;
          ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + 12, 4, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = locked ? '#e8958a' : PAPER;
        ctx.font = 'bold 8px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(dr.label, dr.x + dr.w / 2, dr.y - 10);
      }

      // Yaksha brass Gate Bell (shows cooldown state so stun-lock is impossible!)
      if (room.bell) {
        var bellCooling = game.bellTimer > 0.9;
        var ringOff = game.bellTimer > 6.6 ? Math.sin(t * 50) * 6 : 0;
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(room.bell.x, 0); ctx.lineTo(room.bell.x, room.bell.y - 18); ctx.stroke();
        ctx.save();
        ctx.translate(room.bell.x, room.bell.y - 18);
        ctx.rotate(ringOff * 0.06);
        ctx.fillStyle = bellCooling ? '#6e583a' : BRASS;
        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, -4, 8, 0);
        ctx.lineTo(15, 20); ctx.lineTo(-15, 20); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#5c3c16'; ctx.beginPath(); ctx.arc(0, 22, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = bellCooling ? '#d9a48a' : PAPER; ctx.font = 'bold 7.5px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText(game.bellTimer > 0 ? ('COOLING ' + Math.ceil(game.bellTimer) + 's') : ('RING ' + KP.input.bellTag()), room.bell.x, room.bell.y + 20);
      }

      // Rangoli lock shrine
      if (room.puzzle && room.puzzle.kind === 'rangoli') {
        var px = room.puzzle.x, py = room.puzzle.y;
        ctx.fillStyle = save.puzzles.rangoliSolved ? '#224a38' : '#4a2126';
        KP.ink.wobbleRectPath(ctx, px - 18, py - 18, 36, 18, 412, 1); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = save.puzzles.rangoliSolved ? '#85dbad' : BRASS; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(px, py - 15); ctx.lineTo(px + 13, py - 9); ctx.lineTo(px, py - 3); ctx.lineTo(px - 13, py - 9); ctx.closePath(); ctx.stroke();
        ctx.fillStyle = PAPER; ctx.font = 'bold 7.5px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText(save.puzzles.rangoliSolved ? 'RANGOLI OK' : ('RANGOLI ' + KP.input.promptTag()), px, py - 24);
      }

      // Sarkari Audit Time-Skip Lever
      if (room.puzzle && room.puzzle.kind === 'sarkari_lever') {
        var lx = room.puzzle.x, ly = room.puzzle.y;
        var pulled = save.puzzles.sarkariLeverUsed || save.age >= 30;
        ctx.fillStyle = '#3b2e26'; ctx.fillRect(lx - 10, ly - 8, 20, 8);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(lx - 10, ly - 8, 20, 8);
        ctx.strokeStyle = KP.PAL.KHADI; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(lx, ly - 8); ctx.lineTo(pulled ? lx + 10 : lx - 10, ly - 24); ctx.stroke();
        ctx.fillStyle = pulled ? '#54c788' : VERM;
        ctx.beginPath(); ctx.arc(pulled ? lx + 10 : lx - 10, ly - 24, 5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = PAPER; ctx.font = 'bold 7.5px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText(pulled ? 'BACKDATED' : ('TIME LEVER ' + KP.input.promptTag()), lx, ly - 33);
      }

      // Baoli brass sluice valves
      if (room.baoliValves) {
        for (var v = 0; v < room.baoliValves.length; v++) {
          var bv = room.baoliValves[v];
          var pressed = save.puzzles.baoliOrder.indexOf(bv.id) >= 0 || save.puzzles.baoliSolved;
          ctx.fillStyle = '#2e4042'; ctx.fillRect(bv.x - 10, bv.y - 22, 20, 22);
          ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(bv.x - 10, bv.y - 22, 20, 22);
          ctx.strokeStyle = pressed ? '#85dbad' : BRASS; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(bv.x, bv.y - 12, 7.5, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = PAPER; ctx.font = 'bold 7px Georgia, serif'; ctx.textAlign = 'center';
          ctx.fillText(pressed ? (bv.label + ' OK') : (bv.label + ' ' + KP.input.promptTag()), bv.x, bv.y - 26);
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
          ctx.fillStyle = '#4a3525'; ctx.fillRect(m.x - 8, m.y - 18, 16, 18);
          ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(m.x - 8, m.y - 18, 16, 18);
          ctx.save(); ctx.translate(m.x, m.y - 26); ctx.rotate(angles[dm] * (Math.PI / 4));
          ctx.fillStyle = BRASS; ctx.fillRect(-10, -3, 20, 6); ctx.strokeRect(-10, -3, 20, 6);
          ctx.restore();
          if (ok || save.puzzles.diyaSolved) {
            ctx.fillStyle = '#fff0b8';
            ctx.beginPath(); ctx.moveTo(m.x, m.y - 42 + Math.sin(t * 14 + dm)); ctx.quadraticCurveTo(m.x + 4, m.y - 34, m.x, m.y - 30); ctx.quadraticCurveTo(m.x - 4, m.y - 34, m.x, m.y - 42); ctx.fill();
          }
          ctx.fillStyle = ok ? '#9cf0bd' : PAPER; ctx.font = 'bold 7px Georgia, serif'; ctx.textAlign = 'center';
          ctx.fillText(ok ? 'LIT' : ('TURN ' + KP.input.promptTag()), m.x, m.y - 46);
        }
        if (save.puzzles.diyaSolved || litCount === 4) {
          ctx.strokeStyle = 'rgba(239, 226, 198, 0.78)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(room.diyaMirrors[0].x, room.diyaMirrors[0].y - 34);
          for (var li = 1; li < room.diyaMirrors.length; li++) ctx.lineTo(room.diyaMirrors[li].x, room.diyaMirrors[li].y - 34);
          ctx.stroke();
        }
      }

      // Pickups (wax-sealed parcels / charms)
      if (room.pickups) {
        for (var k = 0; k < room.pickups.length; k++) {
          var pk = room.pickups[k];
          var pyy = pk.y + Math.sin(t * 4.5 + k) * 2.5;
          ctx.fillStyle = pk.kind === 'totka' ? KP.PAL.INDIGO : BRASS;
          ctx.beginPath(); ctx.arc(pk.x, pyy, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.fillStyle = pk.kind === 'totka' ? VERM : PAPER;
          ctx.fillRect(pk.x - 2, pyy - 2, 4, 4);
          ctx.fillStyle = PAPER; ctx.font = 'bold 7.5px Georgia, serif'; ctx.textAlign = 'center';
          ctx.fillText(pk.label + ' ' + KP.input.promptTag(), pk.x, pyy - 12);
        }
      }

      // NPCs
      if (room.npcs) {
        for (var n = 0; n < room.npcs.length; n++) {
          KP.sprites.drawNpc(ctx, room.npcs[n], t, age);
        }
      }

      // Contextual interact prompt (handbill slip tag, clamped strictly inside viewport)
      if (game.promptText && game.mode === 'play') {
        ctx.font = 'bold 8.5px Georgia, serif';
        var tw = Math.ceil(ctx.measureText(game.promptText).width + 14);
        var ppx = game.player.x + game.player.w / 2;
        var boxX = KP.clamp(Math.round(ppx - tw / 2), Math.round(camX) + 8, Math.round(camX) + KP.W - tw - 8);
        var ppy = Math.round(game.player.y - 16);
        ctx.fillStyle = 'rgba(23, 17, 16, 0.92)';
        KP.ink.wobbleRectPath(ctx, boxX, ppy - 13, tw, 15, 91, 0.6);
        ctx.fill();
        ctx.strokeStyle = BRASS; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = PAPER; ctx.textAlign = 'center';
        ctx.fillText(game.promptText, boxX + tw / 2, ppy - 3);
      }

      ctx.restore();
    }
  };

  KP.world = World;
})(window.KP);
