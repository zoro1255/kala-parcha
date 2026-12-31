/* KALA PARCHA - Room rendering, parallax backgrounds, decade props & puzzles */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  function r(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  var World = {
    drawBackground: function (ctx, room, camX, t, age, pal) {
      // Sky gradient (banded pixel look)
      var bands = 12;
      for (var i = 0; i < bands; i++) {
        var frac = i / (bands - 1);
        var col = KP.mixColor(pal.skyTop, pal.skyBot, frac);
        r(ctx, 0, i * 26, KP.W, 27, col);
      }

      // Giant cracked moon / red audit seal in sky
      var mx = 490 - camX * 0.05;
      var my = 68;
      ctx.fillStyle = age >= 100 ? '#ff3344' : KP.mixColor('#ffe2a8', '#e87a5b', KP.clamp(age / 100, 0, 1));
      ctx.beginPath();
      ctx.arc(mx, my, age >= 100 ? 34 : 26, 0, Math.PI * 2);
      ctx.fill();
      // Craters / ink smudge on moon
      ctx.fillStyle = pal.skyTop;
      ctx.beginPath();
      ctx.arc(mx + 8, my - 4, age >= 100 ? 18 : 22, 0, Math.PI * 2);
      ctx.fill();

      // Far parallax silhouettes (temples, flyover pillars, domes, water towers)
      var rng = KP.makeRng(room.area === 'sarkari' ? 202 : (room.area === 'stepwell' ? 303 : (room.area === 'roof' ? 404 : 101)));
      var farOff = -(camX * 0.18) % 160;
      for (var f = -1; f < 6; f++) {
        var fx = Math.round(farOff + f * 160);
        var h = 95 + Math.floor(rng() * 65);
        r(ctx, fx, 300 - h, 52, h, pal.far);
        // Distinct dome / water tank / sarkari brutalist block
        if (room.area === 'sarkari') {
          r(ctx, fx + 8, 300 - h - 22, 36, 22, pal.far);
          for (var wy = 300 - h + 12; wy < 280; wy += 16) {
            r(ctx, fx + 10, wy, 6, 8, pal.haze);
            r(ctx, fx + 24, wy, 6, 8, (wy + f) % 32 === 0 ? pal.lamp : pal.haze);
          }
        } else if (room.area === 'stepwell') {
          // Inverted stepped geometry
          r(ctx, fx - 12, 120, 76, 18, pal.far);
          r(ctx, fx + 4, 138, 44, 18, pal.far);
          r(ctx, fx + 16, 156, 20, 144, pal.far);
        } else if (room.area === 'roof') {
          // Cracked railway bridge arches
          r(ctx, fx, 300 - h - 18, 90, 18, pal.far);
          r(ctx, fx + 12, 300 - h, 14, h, pal.far);
          r(ctx, fx + 64, 300 - h, 14, h, pal.far);
        } else {
          // Bazaar domes + tangled wire poles
          ctx.fillStyle = pal.far;
          ctx.beginPath();
          ctx.arc(fx + 26, 300 - h, 24, Math.PI, 0);
          ctx.fill();
          r(ctx, fx + 24, 300 - h - 34, 4, 12, pal.far);
          r(ctx, fx + 96, 160, 4, 140, pal.far);
          r(ctx, fx + 82, 174, 32, 3, pal.far);
        }
      }

      // Mid parallax architecture + tangled cables
      var midOff = -(camX * 0.4) % 220;
      for (var m = -1; m < 5; m++) {
        var bx = Math.round(midOff + m * 220);
        r(ctx, bx, 188, 120, 112, pal.mid);
        r(ctx, bx + 135, 214, 70, 86, pal.mid);
        // Glowing warm windows
        var winCol = age >= 100 ? '#ff4444' : pal.lamp;
        for (var wx = bx + 14; wx < bx + 100; wx += 26) {
          r(ctx, wx, 204, 12, 16, (m + wx) % 3 === 0 ? pal.tileDark : winCol);
        }
        // Overhead powerlines sagging more with age
        ctx.strokeStyle = pal.tileDark;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + 120, 188);
        ctx.quadraticCurveTo(bx + 170, 204 + age * 0.14, bx + 220, 188);
        ctx.stroke();
      }

      // Subtle atmospheric dust/ash particles across decades
      var count = age >= 100 ? 34 : (age >= 30 ? 18 : 8);
      for (var p = 0; p < count; p++) {
        var px = ((p * 97 + t * (age >= 100 ? 32 : 12)) % KP.W);
        var py = ((p * 53 + t * (age >= 100 ? 22 : 9)) % 296);
        r(ctx, px, py, age >= 100 ? 3 : 2, 2, age >= 100 ? 'rgba(255,95,75,0.65)' : 'rgba(255,232,188,0.28)');
      }

      // Low horizon haze band + subtle handbill paper texture (loads itch.io paper.png/jpg if present!)
      ctx.fillStyle = pal.haze;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(0, 240, KP.W, 60);
      ctx.globalAlpha = 1;
      if (KP.anim) KP.anim.drawPaperGrain(ctx, KP.W, KP.H, age >= 100 ? 0.16 : 0.08);
    },

    drawRoom: function (ctx, room, camX, t, save, pal, game) {
      var age = save.age;
      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      // Decorative room props behind actors
      if (room.props) {
        for (var i = 0; i < room.props.length; i++) {
          var pr = room.props[i];
          if (pr.kind === 'banner') {
            r(ctx, pr.x - 56, pr.y, 112, 18, '#1e1312');
            r(ctx, pr.x - 54, pr.y + 2, 108, 14, age >= 60 ? '#4a2924' : '#7a2520');
            ctx.fillStyle = '#ffe082';
            ctx.font = 'bold 8px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(pr.text, pr.x, pr.y + 12);
          } else if (pr.kind === 'puddle') {
            r(ctx, pr.x, pr.y, pr.w, 4, pr.dried ? '#6e5842' : '#3a7c87');
            if (pr.dried) {
              // Dried crack lines showing decade passage
              r(ctx, pr.x + 12, pr.y, 2, 4, '#241a13');
              r(ctx, pr.x + 44, pr.y, 2, 4, '#241a13');
            }
          } else if (pr.kind === 'pillar') {
            if (!pr.broken) {
              r(ctx, pr.x, pr.y, 24, 190, pal.mid);
              r(ctx, pr.x + 3, pr.y, 4, 190, pal.tileTop);
            } else {
              // Crumbling base stub (bridge fell into reachable ledge at y=162!)
              r(ctx, pr.x, 174, 24, 126, pal.mid);
              r(ctx, pr.x + 6, 162, 18, 14, pal.tile);
            }
          } else if (pr.kind === 'file_stack') {
            for (var fy = 0; fy < pr.h; fy += 8) {
              var col = (fy / 8) % 2 === 0 ? '#cfc39e' : '#a89970';
              r(ctx, pr.x - 18 + Math.sin(fy) * 2, pr.y - fy - 7, 36, 7, col);
              r(ctx, pr.x - 18, pr.y - fy - 7, 36, 1, '#5e5034');
            }
          }
        }
      }

      // Chai Tapri checkpoint
      if (room.tapri) {
        KP.sprites.drawChaiTapri(ctx, room.tapri.x, room.tapri.y, t, age, pal, room.area);
      }

      // Baoli stepwell water (drains with puzzle or decades!)
      if (typeof room.waterY === 'number' && room.waterY < 298) {
        ctx.fillStyle = age >= 50 ? 'rgba(65, 112, 96, 0.55)' : 'rgba(38, 134, 150, 0.55)';
        ctx.fillRect(160, room.waterY, 420, 300 - room.waterY);
        ctx.fillStyle = '#9cf2eb';
        for (var wx = 164; wx < 576; wx += 18) {
          r(ctx, wx + Math.sin(t * 3 + wx * 0.1) * 3, room.waterY, 10, 2, '#9cf2eb');
        }
      }

      // Solids / platforms
      for (var s = 0; s < room.solids.length; s++) {
        var so = room.solids[s];
        r(ctx, so.x, so.y, so.w, so.h, pal.tileDark);
        r(ctx, so.x, so.y, so.w, so.h - 3, pal.tile);
        r(ctx, so.x, so.y, so.w, 4, pal.tileTop);
        // Brick joints
        for (var bx = so.x + 8; bx < so.x + so.w; bx += 22) {
          r(ctx, bx, so.y + 4, 2, Math.min(so.h - 4, 12), pal.tileDark);
        }
        // Subtle label on decade-shifted bridges
        if (so.label) {
          ctx.fillStyle = '#ffe082';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(so.label, so.x + so.w / 2, so.y - 3);
        }
      }

      // Doors / portals
      for (var d = 0; d < room.doors.length; d++) {
        var dr = room.doors[d];
        var locked = dr.locked;
        if (dr.bossLock && !save.bossesDefeated[dr.bossLock] && game.boss) locked = true;
        if (dr.reqBosses) {
          for (var rb = 0; rb < dr.reqBosses.length; rb++) {
            if (!save.bossesDefeated[dr.reqBosses[rb]]) locked = true;
          }
        }
        if (dr.sarkariDoor) {
          // Giant iconic Sarkari Door! 3 states across decades
          r(ctx, dr.x - 4, dr.y - 6, dr.w + 8, dr.h + 6, '#1a120f');
          r(ctx, dr.x, dr.y, dr.w, dr.h, locked ? '#4a3d2b' : '#6e4e2a');
          r(ctx, dr.x + 4, dr.y + 4, dr.w - 8, dr.h - 8, locked ? '#2b241d' : '#1b3629');
          // Rubber stamp mark
          ctx.save();
          ctx.translate(dr.x + dr.w / 2, dr.y + 30);
          ctx.rotate(-0.18);
          ctx.strokeStyle = locked ? '#d98a3b' : '#42f59e';
          ctx.lineWidth = 2;
          ctx.strokeRect(-22, -10, 44, 20);
          ctx.fillStyle = locked ? '#ffd46b' : '#7dffc0';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(age >= 60 ? 'EXPIRED!' : (locked ? '30 YR WAIT' : 'APPROVED'), 0, 3);
          ctx.restore();
        } else {
          r(ctx, dr.x - 3, dr.y - 4, dr.w + 6, dr.h + 4, '#140c0b');
          r(ctx, dr.x, dr.y, dr.w, dr.h, locked ? '#3b2424' : '#3d2a20');
          r(ctx, dr.x + 4, dr.y + 4, dr.w - 8, dr.h - 4, locked ? '#1a0c0e' : '#0f1c1d');
          // Glowing seal dot
          r(ctx, dr.x + dr.w / 2 - 3, dr.y + 10, 6, 6, locked ? '#ff3344' : '#6bf7ea');
        }
        ctx.fillStyle = locked ? '#ff8b8b' : '#ffe082';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(dr.label, dr.x + dr.w / 2, dr.y - 10);
      }

      // Yaksha Arena Gate Bell
      if (room.bell) {
        var ringOff = game.bellTimer > 0 ? Math.sin(t * 50) * 6 : 0;
        r(ctx, room.bell.x - 1, 0, 2, room.bell.y - 18, '#2b201c');
        ctx.save();
        ctx.translate(room.bell.x, room.bell.y - 18);
        ctx.rotate(ringOff * 0.06);
        r(ctx, -12, 0, 24, 18, '#d99e32');
        r(ctx, -15, 16, 30, 5, '#ffd46b');
        r(ctx, -3, 20, 6, 6, '#7a4d18');
        ctx.restore();
        ctx.fillStyle = '#ffe082';
        ctx.font = 'bold 7px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('RING [J/E]', room.bell.x, room.bell.y + 22);
      }

      // Rangoli lock shrine
      if (room.puzzle && room.puzzle.kind === 'rangoli') {
        var px = room.puzzle.x;
        var py = room.puzzle.y;
        r(ctx, px - 18, py - 18, 36, 18, save.puzzles.rangoliSolved ? '#225943' : '#4a2135');
        ctx.strokeStyle = save.puzzles.rangoliSolved ? '#75ffd1' : '#ffd46b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py - 16);
        ctx.lineTo(px + 14, py - 9);
        ctx.lineTo(px, py - 2);
        ctx.lineTo(px - 14, py - 9);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = '#ffe082';
        ctx.font = 'bold 7px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(save.puzzles.rangoliSolved ? 'RANGOLI OK' : 'RANGOLI [E]', px, py - 24);
      }

      // Sarkari Audit Time-Skip Lever
      if (room.puzzle && room.puzzle.kind === 'sarkari_lever') {
        var lx = room.puzzle.x;
        var ly = room.puzzle.y;
        var pulled = save.puzzles.sarkariLeverUsed || save.age >= 30;
        r(ctx, lx - 10, ly - 8, 20, 8, '#3b2e26');
        r(ctx, lx - 2, ly - 24, 4, 18, '#c2bfb4');
        r(ctx, pulled ? lx + 6 : lx - 10, ly - 28, 8, 8, pulled ? '#42f59e' : '#ff3344');
        ctx.fillStyle = '#ffe082';
        ctx.font = 'bold 7px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pulled ? 'BACKDATED' : 'TIME LEVER [E]', lx, ly - 33);
      }

      // Baoli valves
      if (room.baoliValves) {
        for (var v = 0; v < room.baoliValves.length; v++) {
          var bv = room.baoliValves[v];
          var pressed = save.puzzles.baoliOrder.indexOf(bv.id) >= 0 || save.puzzles.baoliSolved;
          r(ctx, bv.x - 10, bv.y - 22, 20, 22, '#2e4042');
          ctx.strokeStyle = pressed ? '#6bf7ea' : '#f2a93b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bv.x, bv.y - 12, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ffe082';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(bv.label + ' [E]', bv.x, bv.y - 26);
        }
      }

      // Diya Mirrors (4 lamps, align all angles to 0!)
      if (room.diyaMirrors) {
        var angles = save.puzzles.diyaAngles || [0, 1, 2, 1];
        // Target beam visualization
        var litCount = 0;
        for (var dm = 0; dm < room.diyaMirrors.length; dm++) {
          var m = room.diyaMirrors[dm];
          var ok = angles[dm] === 0;
          if (ok) litCount++;
          // Pedestal
          r(ctx, m.x - 8, m.y - 18, 16, 18, '#4a3525');
          // Brass mirror tilted by state
          ctx.save();
          ctx.translate(m.x, m.y - 26);
          ctx.rotate(angles[dm] * (Math.PI / 4));
          r(ctx, -10, -3, 20, 6, '#d99e32');
          r(ctx, -8, -1, 16, 2, '#fff5cc');
          ctx.restore();
          // Flame glow if aligned
          if (ok || save.puzzles.diyaSolved) {
            ctx.fillStyle = 'rgba(255, 212, 107, 0.5)';
            ctx.beginPath();
            ctx.arc(m.x, m.y - 34, 9 + Math.sin(t * 14 + dm) * 2, 0, Math.PI * 2);
            ctx.fill();
            r(ctx, m.x - 2, m.y - 38, 4, 8, '#fff2ad');
          }
          ctx.fillStyle = ok ? '#75ffd1' : '#ffd46b';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(ok ? 'LIT' : 'TURN [E]', m.x, m.y - 45);
        }
        if (save.puzzles.diyaSolved || litCount === 4) {
          ctx.strokeStyle = 'rgba(255, 224, 130, 0.78)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(room.diyaMirrors[0].x, room.diyaMirrors[0].y - 34);
          for (var li = 1; li < room.diyaMirrors.length; li++) {
            ctx.lineTo(room.diyaMirrors[li].x, room.diyaMirrors[li].y - 34);
          }
          ctx.stroke();
        }
      }

      // Pickups (Totkas & Karma coupons)
      if (room.pickups) {
        for (var k = 0; k < room.pickups.length; k++) {
          var pk = room.pickups[k];
          var pyy = pk.y + Math.sin(t * 5 + k) * 3;
          ctx.fillStyle = pk.kind === 'totka' ? 'rgba(110, 245, 220, 0.3)' : 'rgba(255, 212, 107, 0.35)';
          ctx.beginPath();
          ctx.arc(pk.x, pyy, 13, 0, Math.PI * 2);
          ctx.fill();
          r(ctx, pk.x - 5, pyy - 5, 10, 10, pk.kind === 'totka' ? '#4ad4cc' : '#ffd46b');
          r(ctx, pk.x - 2, pyy - 2, 4, 4, '#fff');
          ctx.fillStyle = '#fff5cc';
          ctx.font = 'bold 7px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(pk.label + ' [E]', pk.x, pyy - 14);
        }
      }

      // NPCs
      if (room.npcs) {
        for (var n = 0; n < room.npcs.length; n++) {
          KP.sprites.drawNpc(ctx, room.npcs[n], t, age);
        }
      }

      // Contextual interact prompt (clamped strictly inside visible 640px viewport!)
      if (game.promptText && game.mode === 'play') {
        ctx.font = 'bold 8px "Courier New", monospace';
        var tw = Math.ceil(ctx.measureText(game.promptText).width + 12);
        var ppx = game.player.x + game.player.w / 2;
        var boxX = KP.clamp(Math.round(ppx - tw / 2), Math.round(camX) + 8, Math.round(camX) + KP.W - tw - 8);
        var ppy = Math.round(game.player.y - 16);
        r(ctx, boxX, ppy - 12, tw, 13, 'rgba(20, 12, 14, 0.94)');
        ctx.strokeStyle = '#ffd46b';
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX + 0.5, ppy - 11.5, tw - 1, 12);
        ctx.fillStyle = '#fff5d6';
        ctx.textAlign = 'center';
        ctx.fillText(game.promptText, boxX + tw / 2, ppy - 3);
      }

      ctx.restore();
    }
  };

  KP.world = World;
})(window.KP);
