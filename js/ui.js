/* KALA PARCHA - Unified Vintage Indian Handbill UI (no neon boxes, no generic mono chrome) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  function handbillBox(ctx, x, y, w, h, fill, outer, seed) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = fill || 'rgba(20, 16, 29, 0.94)';
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    ctx.strokeStyle = outer || KP.PAL.BRASS;
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x) + 1, Math.round(y) + 1, Math.round(w) - 2, Math.round(h) - 2);
    ctx.strokeStyle = 'rgba(200, 40, 43, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x) + 3.5, Math.round(y) + 3.5, Math.round(w) - 7, Math.round(h) - 7);
    ctx.restore();
  }

  var UI = {
    drawTitle: function (ctx, t, save) {
      var pal = KP.getPalette('bazaar', save.age || 0);
      KP.world.drawBackground(ctx, { area: 'bazaar', width: 640 }, t * 6, t, save.age || 0, pal, 578);
      if (KP.anim) KP.anim.drawInkMark(ctx, 492, 232, 118, -0.32, 0.22);
      KP.sprites.drawChaiTapri(ctx, 130, 300, t, save.age || 0, pal, 'bazaar');
      ctx.fillStyle = pal.tileDark; ctx.fillRect(0, 300, 640, 60);
      ctx.fillStyle = pal.tileTop; ctx.fillRect(0, 300, 640, 4);

      KP.sprites.drawPlayer(ctx, { x: 222, y: 268, w: 18, h: 32, vx: 0, vy: 0, facing: 1, onGround: true, state: 'idle', animKey: 'jhingur_idle', animTime: t, invuln: 0 }, t);
      KP.sprites.drawBoss(ctx, { bossId: 'kaga', x: 470, y: 216, w: 42, h: 84, facing: -1, phase: 1, state: 'idle', animKey: 'boss_kaga', animTime: t, hitFlash: 0, thappa: 0 }, t, 0);

      // Aged handbill poster title card (real woodblock aesthetic!)
      handbillBox(ctx, 132, 22, 376, 114, 'rgba(239, 226, 198, 0.96)', '#171110', 11);
      ctx.save();
      ctx.translate(490, 117);
      ctx.rotate(-0.18);
      ctx.strokeStyle = 'rgba(200, 40, 43, 0.72)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(200, 40, 43, 0.78)'; ctx.font = 'bold 5.8px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('1996', 0, 2.2);
      ctx.restore();
      ctx.textAlign = 'center';
      ctx.fillStyle = KP.PAL.VERM;
      ctx.font = 'bold 9.5px Georgia, serif';
      ctx.fillText('FILE ' + KP.formatCaseNumber(save.deaths, save.age) + '  •  SHADOW SEIZED AS COLLATERAL', 320, 44);
      ctx.fillStyle = KP.PAL.INK;
      ctx.font = 'bold 36px Georgia, serif';
      ctx.fillText('KALA PARCHA', 320, 84);
      ctx.strokeStyle = KP.PAL.VERM; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(178, 93); ctx.lineTo(462, 93); ctx.stroke();
      ctx.fillStyle = '#4a2924';
      ctx.font = 'italic 11px Georgia, serif';
      ctx.fillText('Tapri #04  •  Stolen Shadow  •  Ten Years Per Adjournment', 320, 111);
      ctx.fillStyle = '#283d4a';
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText('JHINGUR   |   Parry & Stamp Action', 320, 127);

      // Compact hand-inked control strip (keeps sky and rooftops open)
      handbillBox(ctx, 92, 148, 456, 40, 'rgba(23, 17, 16, 0.88)', KP.PAL.BRASS, 22);
      ctx.fillStyle = KP.PAL.PAPER;
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText('J/LMB Jab  •  K/RMB Parry  •  U/MMB Stamp  •  L/Shift Dash  •  H Haldi', 320, 165);
      ctx.fillStyle = KP.PAL.BRASS_LT;
      ctx.font = '8.5px "Trebuchet MS", sans-serif';
      ctx.fillText('WASD/Arrows Move  •  Space Jump  •  E Use  •  Tab Map  •  Esc Pause  •  M Mute', 320, 180);

      if (KP.input.padConnected) {
        ctx.fillStyle = KP.PAL.PAPER;
        ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
        ctx.fillText('Controller ready — press A or Start', 320, 212);
      }

      // Subtle CC BY-SA 4.0 attribution line
      ctx.fillStyle = 'rgba(239, 226, 198, 0.52)';
      ctx.font = '7.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Ink/paper textures: Stray Ink by Ayeaka (CC BY-SA 4.0)', 10, 352);
    },

    drawHUD: function (ctx, game) {
      var p = game.player;
      var save = game.save;
      var inp = KP.input;

      // Top-left: Railway Ticket stub HUD
      handbillBox(ctx, 8, 8, 198, 44, 'rgba(23, 17, 16, 0.9)', KP.PAL.BRASS, 33);
      ctx.textAlign = 'left';
      ctx.fillStyle = KP.PAL.PAPER;
      ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
      ctx.fillText('HP ' + p.hp + '/' + p.maxHp, 16, 20);
      ctx.fillStyle = '#331c1a'; ctx.fillRect(16, 24, 114, 7);
      ctx.fillStyle = p.hp < p.maxHp * 0.3 ? KP.PAL.VERM : '#b83c36';
      ctx.fillRect(16, 24, 114 * KP.clamp(p.hp / p.maxHp, 0, 1), 7);
      ctx.strokeStyle = KP.PAL.INK; ctx.lineWidth = 1; ctx.strokeRect(16, 24, 114, 7);

      // Haldi vials
      for (var h = 0; h < KP.calcMaxHaldi(save); h++) {
        ctx.fillStyle = h < p.haldi ? KP.PAL.BRASS_LT : '#332722';
        ctx.fillRect(138 + h * 11, 21, 7, 9);
        ctx.fillStyle = KP.PAL.KHADI; ctx.fillRect(140 + h * 11, 19, 3, 2);
      }
      ctx.fillStyle = KP.PAL.BRASS_LT;
      ctx.font = 'bold 8px "Trebuchet MS", sans-serif';
      ctx.fillText('KARMA ' + save.karma, 16, 42);
      if (save.foundTotkas.length > 0) {
        var tCodes = {
          nimbu_mirchi: 'NM', nazar_battu: 'NB', kalava: 'KL',
          tatkal_token: 'TT', duplicate_seal: 'DS', fuse_wire: 'FW',
          cement_sole: 'CS', grace_chit: 'GC', pralaya_seal: 'PS',
          brass_whistle: 'BW', carbon_copy: 'CC', samosa_amulet: 'SA'
        };
        for (var tk = 0; tk < 3; tk++) {
          var eq = save.equippedTotkas[tk];
          if (!eq) continue;
          ctx.fillStyle = KP.PAL.INDIGO; ctx.fillRect(138 + tk * 19, 34, 16, 10);
          ctx.fillStyle = KP.PAL.PAPER; ctx.font = 'bold 6.5px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(tCodes[eq] || eq[0].toUpperCase(), 146 + tk * 19, 41.5);
        }
      }

      // Top-right: File Age stamp (shifted left of Map/Mute/Pause SVG icons!)
      var isPralaya = save.age >= 100;
      handbillBox(ctx, 306, 8, 168, 38, isPralaya ? 'rgba(68, 16, 18, 0.94)' : 'rgba(20, 16, 29, 0.92)', isPralaya ? KP.PAL.VERM : KP.PAL.BRASS, 44);
      ctx.textAlign = 'right';
      ctx.fillStyle = isPralaya ? '#f2a49c' : KP.PAL.PAPER;
      ctx.font = 'bold 10px Georgia, serif';
      ctx.fillText('AGE ' + save.age + 'Y  [' + KP.getEraLabel(save.age) + ']', 466, 23);
      ctx.fillStyle = KP.PAL.OCHRE;
      ctx.font = '8px "Trebuchet MS", sans-serif';
      var rTitle = (game.bossRush && game.bossRush.active)
        ? ('RUSH ' + (game.bossRush.idx + 1) + '/9 • ' + game.bossRush.timer.toFixed(1) + 's')
        : ((save.ngPlus > 0 ? ('NG+' + save.ngPlus + ' • ') : '') + game.room.name);
      ctx.fillText(rTitle.slice(0, 28), 466, 36);

      // Compact keyboard/mouse/gamepad strip (hidden in touch mode / non-play states)
      if (game.mode === 'play' && inp.mode !== 'touch') {
        ctx.fillStyle = 'rgba(23, 17, 16, 0.82)';
        ctx.fillRect(8, 338, 624, 16);
        ctx.textAlign = 'left';
        ctx.fillStyle = KP.PAL.KHADI;
        ctx.font = 'bold 7.6px "Trebuchet MS", sans-serif';
        ctx.fillText(
          inp.glyph('attack') + ': Jab   ' +
          inp.glyph('parry') + ': Parry   ' +
          inp.glyph('dash') + ': Dash   ' +
          inp.glyph('detonate') + ': Stamp   ' +
          inp.glyph('heal') + ': Haldi   ' +
          inp.glyph('interact') + ': Use   ' +
          inp.glyph('map') + ': Map   ' +
          inp.glyph('pause') + ': Pause',
          14, 349
        );
      }

      // Boss HP bar(s): supports paired dual bars for Notary Twins & Token Queue callout!
      if (game.boss && !game.boss.dead) {
        if (game.boss2 && !game.boss2.dead && game.boss.isTwin) {
          handbillBox(ctx, 44, 58, 266, 28, 'rgba(23, 12, 12, 0.92)', KP.PAL.VERM, 55);
          handbillBox(ctx, 330, 58, 266, 28, 'rgba(23, 12, 12, 0.92)', KP.PAL.BRASS, 56);
          ctx.textAlign = 'center'; ctx.fillStyle = KP.PAL.PAPER; ctx.font = 'bold 8.5px Georgia, serif';
          ctx.fillText(game.boss.downed ? ('NOTARY A — REVIVE ' + Math.ceil(game.boss.reviveTimer) + 's') : ('NOTARY A (SEAL)  •  P' + game.boss.phase), 177, 70);
          ctx.fillText(game.boss2.downed ? ('NOTARY B — REVIVE ' + Math.ceil(game.boss2.reviveTimer) + 's') : ('NOTARY B (STAMP)  •  P' + game.boss2.phase), 463, 70);
          ctx.fillStyle = '#381515'; ctx.fillRect(54, 74, 246, 6); ctx.fillRect(340, 74, 246, 6);
          ctx.fillStyle = game.boss.downed ? KP.PAL.BRASS_LT : KP.PAL.VERM;
          ctx.fillRect(54, 74, 246 * KP.clamp(game.boss.hp / game.boss.maxHp, 0, 1), 6);
          ctx.fillStyle = game.boss2.downed ? KP.PAL.BRASS_LT : '#4a8ec2';
          ctx.fillRect(340, 74, 246 * KP.clamp(game.boss2.hp / game.boss2.maxHp, 0, 1), 6);
        } else {
          handbillBox(ctx, 118, 60, 404, 28, 'rgba(23, 12, 12, 0.92)', KP.PAL.VERM, 55);
          ctx.textAlign = 'center';
          ctx.fillStyle = KP.PAL.PAPER;
          ctx.font = 'bold 9.5px Georgia, serif';
          var bExtra = game.boss.bossId === 'token_serpent' ? ('  •  NOW SERVING #' + game.boss.targetToken)
            : (game.boss.bossId === 'exam_invigilator' ? (game.boss.lookingAway ? '  •  LOOKING AWAY!' : '  •  WATCHING')
            : (game.boss.bossId === 'pralaya_auditor' ? ('  •  YOUR DEBT: ' + (p.inkDebt || 0) + '/5') : ''));
          ctx.fillText(game.boss.name + '  —  P' + game.boss.phase + bExtra, 320, 72);
          ctx.fillStyle = '#381515'; ctx.fillRect(130, 76, 380, 6);
          ctx.fillStyle = KP.PAL.VERM;
          ctx.fillRect(130, 76, 380 * KP.clamp(game.boss.hp / game.boss.maxHp, 0, 1), 6);
        }
      }

      // Room banner toast (clear of boss HP bar/bell)
      if (game.bannerTimer > 0 && !(game.boss && !game.boss.dead && game.mode === 'dialogue')) {
        var bTop = game.boss && !game.boss.dead ? 186 : 96;
        ctx.globalAlpha = KP.clamp(game.bannerTimer, 0, 1);
        handbillBox(ctx, 190, bTop, 260, 32, 'rgba(23, 17, 16, 0.92)', KP.PAL.BRASS, 66);
        ctx.textAlign = 'center';
        ctx.fillStyle = KP.PAL.PAPER;
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText(game.bannerText, 320, bTop + 20);
        ctx.globalAlpha = 1;
      }

      // Gamepad hot-plug toast
      if (inp.toast) {
        handbillBox(ctx, 430, 324, 200, 26, 'rgba(23, 17, 16, 0.94)', KP.PAL.BRASS, 77);
        ctx.textAlign = 'center';
        ctx.fillStyle = KP.PAL.PAPER;
        ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
        ctx.fillText(inp.toast.text, 530, 340);
      }

      if (game.showPadDebug && game.mode === 'play') {
        this.drawPadDebug(ctx, 412, 58);
      }
    },

    drawPadDebug: function (ctx, dx, dy) {
      var ox = dx !== undefined ? dx : 412;
      var oy = dy !== undefined ? dy : 58;
      var d = KP.input.debug;
      handbillBox(ctx, ox, oy, 220, 112, 'rgba(23, 17, 16, 0.94)', KP.PAL.OCHRE, 88);
      ctx.textAlign = 'left';
      ctx.fillStyle = KP.PAL.BRASS_LT;
      ctx.font = 'bold 8px "Trebuchet MS", sans-serif';
      ctx.fillText('GAMEPAD DEBUG', ox + 10, oy + 15);
      ctx.fillStyle = d.connected ? '#9cf0bd' : '#e8958a';
      ctx.fillText('STATE: ' + (d.connected ? 'CONNECTED #' + d.index : 'NOT CONNECTED'), ox + 10, oy + 27);
      ctx.fillStyle = KP.PAL.PAPER;
      ctx.fillText('MODE: ' + d.mode.toUpperCase() + '  LAST: ' + d.lastAction, ox + 10, oy + 39);
      ctx.fillText('ID: ' + String(d.id).slice(0, 26), ox + 10, oy + 51);
      ctx.fillText('AX: ' + d.axes.map(function (a) { return a.toFixed(2); }).join(' '), ox + 10, oy + 63);
      var pressed = [];
      for (var i = 0; i < d.buttons.length; i++) if (d.buttons[i].pressed) pressed.push(i);
      ctx.fillStyle = KP.PAL.BRASS_LT;
      ctx.fillText('BTN: ' + (pressed.length ? pressed.join(',') : 'none'), ox + 10, oy + 76);
      ctx.fillStyle = KP.PAL.OCHRE;
      ctx.font = '7px "Trebuchet MS", sans-serif';
      ctx.fillText('Press any button to reveal controller.', ox + 10, oy + 92);
      ctx.fillText('Deadzone: 0.20 | Toggle in Pause menu.', ox + 10, oy + 103);
    },

    drawDialogue: function (ctx, dlg, t, age) {
      var line = dlg.lines[dlg.index];
      if (!line) return;
      var bx = 22, by = 208, bw = 596, bh = 92;
      handbillBox(ctx, bx, by, bw, bh, 'rgba(23, 17, 16, 0.985)', KP.PAL.BRASS, 99);
      var talking = dlg.shown < line.text.length;
      ctx.strokeStyle = KP.PAL.BRASS; ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + 11.5, by + 11.5, 65, 65);
      KP.sprites.drawPortrait(ctx, line.who, bx + 12, by + 12, 64, talking, t, age);

      // Vermilion wax-seal nameplate tab
      ctx.fillStyle = '#7a1f22';
      KP.ink.wobbleRectPath(ctx, bx + 86, by - 11, 196, 17, 101, 0.6);
      ctx.fill(); ctx.strokeStyle = KP.PAL.BRASS; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = KP.PAL.PAPER;
      ctx.font = 'bold 9px Georgia, serif';
      ctx.fillText(line.name, bx + 94, by + 1);

      // Pre-wrapped typewriter text (zero jumping!)
      ctx.font = '11px "Trebuchet MS", sans-serif';
      var fullWords = line.text.split(' ');
      var lines = [];
      var curRow = '';
      for (var i = 0; i < fullWords.length; i++) {
        var test = curRow ? curRow + ' ' + fullWords[i] : fullWords[i];
        if (ctx.measureText(test).width > 490) { lines.push(curRow); curRow = fullWords[i]; }
        else curRow = test;
      }
      if (curRow) lines.push(curRow);
      var remain = Math.floor(dlg.shown);
      var y = by + 28;
      ctx.fillStyle = KP.PAL.PAPER;
      for (var li = 0; li < lines.length && remain > 0; li++) {
        ctx.fillText(lines[li].slice(0, remain), bx + 88, y);
        remain -= lines[li].length + 1;
        y += 16;
      }
    },

    drawRangoli: function (ctx, game) {
      var rg = game.rangoli;
      handbillBox(ctx, 180, 56, 280, 248, 'rgba(23, 17, 16, 0.96)', KP.PAL.BRASS, 111);
      ctx.textAlign = 'center';
      ctx.fillStyle = KP.PAL.PAPER;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('RANGOLI LOCK — Round ' + (rg.round + 1) + '/3', 320, 80);
      ctx.fillStyle = KP.PAL.OCHRE;
      ctx.font = '8.5px "Trebuchet MS", sans-serif';
      ctx.fillText(rg.showing ? 'Watch the chalk dots...' : 'Repeat with W/D/S/A, Arrows, or tap', 320, 96);

      var pts = [
        { x: 320, y: 132, lbl: '▲ W', col: KP.PAL.VERM },
        { x: 392, y: 192, lbl: '▶ D', col: KP.PAL.BRASS },
        { x: 320, y: 252, lbl: '▼ S', col: KP.PAL.INDIGO },
        { x: 248, y: 192, lbl: '◀ A', col: KP.PAL.RUST }
      ];
      ctx.strokeStyle = 'rgba(239, 226, 198, 0.32)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y); ctx.lineTo(pts[3].x, pts[3].y); ctx.closePath(); ctx.stroke();

      for (var i = 0; i < 4; i++) {
        var lit = rg.lit === i;
        ctx.fillStyle = lit ? KP.PAL.PAPER : pts[i].col;
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, lit ? 22 : 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = KP.PAL.INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = lit ? KP.PAL.INK : KP.PAL.PAPER;
        ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
        ctx.fillText(pts[i].lbl, pts[i].x, pts[i].y + 3);
      }
      ctx.fillStyle = KP.PAL.OCHRE; ctx.font = '8px "Trebuchet MS", sans-serif';
      ctx.fillText('Input: ' + rg.input.length + '/' + rg.seq.length + '  •  Esc to cancel', 320, 290);
    },

    drawAgingMontage: function (ctx, m) {
      ctx.fillStyle = 'rgba(18, 11, 10, 0.94)'; ctx.fillRect(0, 0, KP.W, KP.H);
      handbillBox(ctx, 108, 66, 424, 228, 'rgba(239, 226, 198, 0.96)', KP.PAL.INK, 122);
      if (KP.anim) KP.anim.drawInkMark(ctx, 320, 152, 130, -0.18, 0.25);
      ctx.textAlign = 'center';
      ctx.fillStyle = KP.PAL.VERM;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(m.title || 'CASE STAMPED — +' + m.delta + ' YEARS', 320, 102);

      ctx.save(); ctx.translate(320, 148); ctx.rotate(-0.08);
      ctx.strokeStyle = KP.PAL.VERM; ctx.lineWidth = 3;
      ctx.strokeRect(-124, -22, 248, 44);
      ctx.fillStyle = KP.PAL.INK;
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(m.oldAge + ' YRS  →  ' + m.newAge + ' YRS', 0, -2);
      ctx.fillStyle = KP.PAL.VERM;
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText('CASE ' + m.caseNo + '  •  ' + KP.getEraLabel(m.newAge), 0, 14);
      ctx.restore();

      ctx.fillStyle = '#2e211b';
      ctx.font = '10px "Trebuchet MS", sans-serif';
      for (var i = 0; i < m.notes.length; i++) {
        ctx.fillText('— ' + m.notes[i], 320, 208 + i * 18);
      }
      ctx.fillStyle = '#6e4e35';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.fillText('Filing adjournment...', 320, 274);
    }
  };

  KP.ui = UI;
})(window.KP);
