/* KALA PARCHA - Title screen, diegetic Railway Ticket HUD, PS1 dialogue, Shop, Pause, Endings */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  function r(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function doubleBox(ctx, x, y, w, h, fill, outer, inner) {
    r(ctx, x, y, w, h, fill || 'rgba(18, 12, 16, 0.94)');
    ctx.strokeStyle = outer || '#ffd46b';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(x) + 1, Math.round(y) + 1, Math.round(w) - 2, Math.round(h) - 2);
    ctx.strokeStyle = inner || '#8c5338';
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x) + 4.5, Math.round(y) + 4.5, Math.round(w) - 9, Math.round(h) - 9);
  }

  var UI = {
    drawTitle: function (ctx, t, save) {
      var pal = KP.getPalette('bazaar', save.age || 0);
      // Dramatic background scene
      KP.world.drawBackground(ctx, { area: 'bazaar', width: 640 }, t * 8, t, save.age || 0, pal);
      KP.sprites.drawChaiTapri(ctx, 130, 300, t, save.age || 0, pal, 'bazaar');
      r(ctx, 0, 300, 640, 60, pal.tileDark);
      r(ctx, 0, 300, 640, 4, pal.tileTop);

      // Jhingur standing heroically without his shadow
      KP.sprites.drawPlayer(ctx, { x: 225, y: 268, w: 18, h: 32, vx: 0, vy: 0, facing: 1, onGround: true, state: 'idle', invuln: 0 }, t);
      // Crow thief silhouette perched on right
      KP.sprites.drawBoss(ctx, { bossId: 'kaga', x: 472, y: 216, w: 42, h: 84, facing: -1, phase: 1, state: 'idle', hitFlash: 0, thappa: 0 }, t, 0);

      // Title plate
      doubleBox(ctx, 130, 26, 380, 108, 'rgba(18, 10, 14, 0.88)', '#ffd46b', '#cf3842');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#cf3842';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText('FILE NO. ' + KP.formatCaseNumber(save.deaths, save.age) + '  •  STATUS: SHADOW MISSING', 320, 45);
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 34px "Courier New", monospace';
      ctx.fillText('KALA PARCHA', 320, 82);
      ctx.fillStyle = '#6bf7ea';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('Stolen Shadow • Sarkari Underworld • +10 Years Per Death', 320, 102);
      ctx.fillStyle = '#f2b880';
      ctx.font = '9px "Courier New", monospace';
      ctx.fillText('Protagonist: JHINGUR   |   Parry-Action × Decade Erosion', 320, 120);

      // Mnemonic controls box (generous padding so nothing clips border)
      doubleBox(ctx, 48, 148, 544, 52, 'rgba(14, 9, 12, 0.9)', '#6bf7ea', '#355c5a');
      ctx.fillStyle = '#fff5cc';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('J = Jab   K = Kavach (shield)   L = Lunge   H = Haldi (heal)', 320, 170);
      ctx.fillStyle = '#f2c14e';
      ctx.font = '9px "Courier New", monospace';
      ctx.fillText('U = Detonate Thappa   SPACE = Jump   E = Interact   ESC = Pause   M = Mute', 320, 188);

      // Start prompt
      var pulse = Math.sin(t * 5) > -0.2;
      if (pulse) {
        r(ctx, 210, 216, 220, 28, '#cf2a36');
        ctx.strokeStyle = '#ffe59c';
        ctx.lineWidth = 2;
        ctx.strokeRect(211, 217, 218, 26);
        ctx.fillStyle = '#fff8dc';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.fillText(save.started ? 'PRESS [ENTER] TO CONTINUE' : 'PRESS [ENTER] TO PLAY', 320, 234);
      }

      if (KP.input.padConnected) {
        ctx.fillStyle = '#75fff2';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText('GAMEPAD READY: Press [A] / [START]', 320, 260);
      }
    },

    drawHUD: function (ctx, game) {
      var p = game.player;
      var save = game.save;
      var inp = KP.input;

      // Top-left: Punched Railway Ticket HUD
      doubleBox(ctx, 8, 8, 214, 52, 'rgba(20, 14, 16, 0.88)', '#d9a44a', '#5e3c24');
      // HP bar
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffe082';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('JHINGUR HP ' + p.hp + '/' + p.maxHp, 16, 21);
      r(ctx, 16, 24, 128, 8, '#381519');
      r(ctx, 16, 24, 128 * KP.clamp(p.hp / p.maxHp, 0, 1), 8, p.hp < p.maxHp * 0.3 ? '#ff2436' : '#e6424f');
      // Haldi flasks
      for (var h = 0; h < KP.calcMaxHaldi(save); h++) {
        r(ctx, 152 + h * 12, 22, 8, 10, h < p.haldi ? '#ffd452' : '#3a2c24');
        r(ctx, 154 + h * 12, 20, 4, 2, '#f2e8d5');
      }
      ctx.fillStyle = '#f2d492';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('KARMA ' + save.karma + '   ' + (save.doubleJump ? '[2x JUMP]' : ''), 16, 44);
      // Equipped totkas tiny badges (distinct 2-letter codes!)
      var tCodes = { nimbu_mirchi: 'NM', nazar_battu: 'NB', kalava: 'KL' };
      for (var tk = 0; tk < 3; tk++) {
        var eq = save.equippedTotkas[tk];
        r(ctx, 152 + tk * 18, 37, 15, 9, eq ? '#38b5af' : '#2a201e');
        if (eq) {
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 6px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(tCodes[eq] || eq[0].toUpperCase(), 159.5 + tk * 18, 44);
        }
      }

      // Top-right: World Age & Case Stamp
      var isPralaya = save.age >= 100;
      doubleBox(ctx, 456, 8, 176, 44, isPralaya ? 'rgba(60, 10, 16, 0.92)' : 'rgba(20, 14, 16, 0.88)', isPralaya ? '#ff3344' : '#f2a93b', '#5e3c24');
      ctx.textAlign = 'right';
      ctx.fillStyle = isPralaya ? '#ff6b72' : '#ffe082';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('AGE: ' + save.age + ' YRS  [' + KP.getEraLabel(save.age) + ']', 624, 24);
      ctx.fillStyle = '#a8e8e0';
      ctx.font = '8px "Courier New", monospace';
      ctx.fillText(game.room.name + '  |  D:' + save.deaths, 624, 38);

      // Compact live glyph strip — only shown during active gameplay so it never peeks behind modals/dialogue!
      if (game.mode === 'play') {
        r(ctx, 8, 338, 456, 16, 'rgba(14, 10, 12, 0.82)');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffe59c';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.fillText(
          inp.glyph('attack') + ':Jab  ' +
          inp.glyph('parry') + ':Parry  ' +
          inp.glyph('dash') + ':Dash  ' +
          inp.glyph('detonate') + ':Detonate  ' +
          inp.glyph('heal') + ':Haldi  ' +
          inp.glyph('interact') + ':Use  ' +
          inp.glyph('pause') + ':Pause  ' +
          inp.glyph('mute') + ':Mute',
          14, 349
        );
      }

      // Boss HP bar
      if (game.boss && !game.boss.dead) {
        doubleBox(ctx, 118, 60, 404, 28, 'rgba(22, 8, 12, 0.9)', '#ff5964', '#ffd46b');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe59c';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText(game.boss.name + '  (P' + game.boss.phase + ')', 320, 72);
        r(ctx, 130, 76, 380, 6, '#3b1218');
        r(ctx, 130, 76, 380 * KP.clamp(game.boss.hp / game.boss.maxHp, 0, 1), 6, '#ff2e4c');
      }

      // Room banner toast (hidden during active boss dialogue so it never collides with Boss HP bar / Gate Bell)
      if (game.bannerTimer > 0 && !(game.boss && !game.boss.dead && game.mode === 'dialogue')) {
        var bTop = game.boss && !game.boss.dead ? 186 : 96;
        ctx.globalAlpha = KP.clamp(game.bannerTimer, 0, 1);
        doubleBox(ctx, 190, bTop, 260, 32, 'rgba(18, 10, 14, 0.9)', '#ffd46b', '#cf3842');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff5cc';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText(game.bannerText, 320, bTop + 20);
        ctx.globalAlpha = 1;
      }

      // Audio mute indicator
      if (KP.audio.muted) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ff6b6b';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.fillText('[MUTED]', 630, 349);
      }

      // Gamepad hot-plug toast
      if (inp.toast) {
        doubleBox(ctx, 430, 324, 200, 26, 'rgba(14, 34, 32, 0.94)', '#75fff2', '#2d827a');
        ctx.textAlign = 'center';
        ctx.fillStyle = '#d9fffb';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText(inp.toast.text, 530, 340);
      }

      // Optional live Gamepad Debug Overlay (drawn only during play; pause draws it side-by-side)
      if (game.showPadDebug && game.mode === 'play') {
        this.drawPadDebug(ctx, 412, 58);
      }
    },

    drawPadDebug: function (ctx, dx, dy) {
      var ox = dx !== undefined ? dx : 412;
      var oy = dy !== undefined ? dy : 58;
      var d = KP.input.debug;
      doubleBox(ctx, ox, oy, 220, 112, 'rgba(8, 14, 18, 0.94)', '#75fff2', '#2f6d69');
      ctx.textAlign = 'left';
      ctx.fillStyle = '#75fff2';
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.fillText('GAMEPAD DEBUG OVERLAY', ox + 10, oy + 15);
      ctx.fillStyle = d.connected ? '#7dffb2' : '#ff9c9c';
      ctx.fillText('STATE: ' + (d.connected ? 'CONNECTED #' + d.index : 'NOT CONNECTED'), ox + 10, oy + 27);
      ctx.fillStyle = '#ddd';
      ctx.fillText('MODE: ' + d.mode.toUpperCase() + '  LAST: ' + d.lastAction, ox + 10, oy + 39);
      ctx.fillText('ID: ' + String(d.id).slice(0, 26), ox + 10, oy + 51);
      ctx.fillText('AX: ' + d.axes.map(function (a) { return a.toFixed(2); }).join(' '), ox + 10, oy + 63);
      var pressed = [];
      for (var i = 0; i < d.buttons.length; i++) {
        if (d.buttons[i].pressed) pressed.push(i);
      }
      ctx.fillStyle = '#ffe082';
      ctx.fillText('BTN: ' + (pressed.length ? pressed.join(',') : 'none'), ox + 10, oy + 76);
      ctx.fillStyle = '#aaa';
      ctx.font = '7px "Courier New", monospace';
      ctx.fillText('Browser reveals pad on first button press.', ox + 10, oy + 92);
      ctx.fillText('Deadzone: 0.20 | Toggle in Pause menu.', ox + 10, oy + 103);
    },

    drawDialogue: function (ctx, dlg, t, age) {
      var line = dlg.lines[dlg.index];
      if (!line) return;
      var bx = 22, by = 258, bw = 596, bh = 90;
      doubleBox(ctx, bx, by, bw, bh, 'rgba(14, 10, 14, 0.96)', '#ffd46b', '#8c3b32');
      // 64x64 PS1/PS2 portrait
      var talking = dlg.shown < line.text.length;
      ctx.strokeStyle = '#ffd46b';
      ctx.strokeRect(bx + 11.5, by + 12.5, 65, 65);
      KP.sprites.drawPortrait(ctx, line.who, bx + 12, by + 13, 64, talking, t, age);

      // Name plate tab
      r(ctx, bx + 86, by - 11, 180, 17, '#8c2328');
      ctx.strokeStyle = '#ffd46b';
      ctx.strokeRect(bx + 86.5, by - 10.5, 179, 16);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff5cc';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText(line.name, bx + 94, by + 1);

      // Pre-wrap FULL line text first so words never jump lines mid-typewriter!
      ctx.font = '11px "Courier New", monospace';
      var fullWords = line.text.split(' ');
      var lines = [];
      var curRow = '';
      for (var i = 0; i < fullWords.length; i++) {
        var test = curRow ? curRow + ' ' + fullWords[i] : fullWords[i];
        if (ctx.measureText(test).width > 490) {
          lines.push(curRow);
          curRow = fullWords[i];
        } else {
          curRow = test;
        }
      }
      if (curRow) lines.push(curRow);

      var remain = Math.floor(dlg.shown);
      var y = by + 28;
      ctx.fillStyle = '#fff8e6';
      for (var li = 0; li < lines.length && remain > 0; li++) {
        var slice = lines[li].slice(0, remain);
        ctx.fillText(slice, bx + 88, y);
        remain -= lines[li].length + 1;
        y += 15;
      }

      // Choices or blinking ▼
      if (!talking) {
        if (line.choices && line.choices.length) {
          for (var c = 0; c < line.choices.length; c++) {
            var sel = c === dlg.choiceIdx;
            r(ctx, bx + 88 + c * 240, by + 62, 224, 18, sel ? '#cf2a36' : '#261a20');
            ctx.fillStyle = sel ? '#fff8dc' : '#ddd';
            ctx.font = 'bold 9px "Courier New", monospace';
            ctx.fillText((sel ? '▶ ' : '  ') + line.choices[c].label, bx + 94 + c * 240, by + 74);
          }
        } else if (Math.sin(t * 7) > -0.1) {
          ctx.fillStyle = '#ffd46b';
          ctx.font = 'bold 12px "Courier New", monospace';
          ctx.textAlign = 'right';
          ctx.fillText('▼', bx + bw - 14, by + bh - 12);
        }
      }
    },

    drawTapriMenu: function (ctx, game) {
      doubleBox(ctx, 180, 96, 280, 148, 'rgba(18, 12, 14, 0.96)', '#ffd46b', '#cf3842');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText('CHAI TAPRI CHECKPOINT', 320, 120);
      ctx.fillStyle = '#a8e8e0';
      ctx.font = '9px "Courier New", monospace';
      ctx.fillText('Age: ' + game.save.age + ' yrs  |  Haldi & HP refilled on rest', 320, 136);

      var opts = [
        'Rest & Sip Cutting Chai (Save + Refill)',
        'Tatkal Fast-Forward (+10 Years!)',
        'Leave Tapri'
      ];
      for (var i = 0; i < opts.length; i++) {
        var sel = i === game.menuIdx;
        r(ctx, 198, 152 + i * 26, 244, 20, sel ? '#cf2a36' : '#291c1e');
        ctx.fillStyle = sel ? '#fff8dc' : '#e0d6c5';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText((sel ? '▶ ' : '') + opts[i], 320, 165 + i * 26);
      }
    },

    drawShop: function (ctx, game) {
      var save = game.save;
      doubleBox(ctx, 78, 34, 484, 290, 'rgba(14, 12, 16, 0.96)', '#ffd46b', '#38b5af');
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText('JUGAAD ENGINEER — ' + (game.shopTab === 0 ? 'SKILL TREE' : 'TOTKA CHARMS'), 96, 56);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#75fff2';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('KARMA: ' + save.karma, 544, 56);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bbb';
      ctx.font = '8px "Courier New", monospace';
      ctx.fillText('[←/→] Switch Tab   [↑/↓] Select   [E/ENTER] Buy/Equip   [ESC] Exit', 320, 72);

      if (game.shopTab === 0) {
        for (var i = 0; i < KP.SKILLS.length; i++) {
          var sk = KP.SKILLS[i];
          var cur = save.upgrades[sk.id] || 0;
          var maxed = cur >= sk.max;
          var cost = maxed ? 0 : sk.costs[cur];
          var sel = i === game.menuIdx;
          var yy = 86 + i * 26;
          r(ctx, 94, yy, 452, 22, sel ? '#3d1e26' : '#1f181c');
          if (sel) {
            ctx.strokeStyle = '#ffd46b';
            ctx.strokeRect(94.5, yy + 0.5, 451, 21);
          }
          ctx.textAlign = 'left';
          ctx.fillStyle = maxed ? '#7dffb2' : '#fff5cc';
          ctx.font = 'bold 9px "Courier New", monospace';
          ctx.fillText((sel ? '▶ ' : '  ') + sk.name + ' [' + cur + '/' + sk.max + ']', 102, yy + 14);
          ctx.fillStyle = '#ccc';
          ctx.font = '8px "Courier New", monospace';
          ctx.fillText(sk.desc, 272, yy + 14);
          ctx.textAlign = 'right';
          ctx.fillStyle = maxed ? '#7dffb2' : (save.karma >= cost ? '#ffd46b' : '#ff6b6b');
          ctx.font = 'bold 9px "Courier New", monospace';
          ctx.fillText(maxed ? 'MAXED' : cost + ' K', 536, yy + 14);
        }
      } else {
        for (var t = 0; t < KP.TOTKAS.length; t++) {
          var tk = KP.TOTKAS[t];
          var found = save.foundTotkas.indexOf(tk.id) >= 0;
          var eq = save.equippedTotkas.indexOf(tk.id) >= 0;
          var selT = t === game.menuIdx;
          var yT = 96 + t * 52;
          r(ctx, 98, yT, 444, 42, selT ? '#1e3836' : '#1b171c');
          if (selT) {
            ctx.strokeStyle = '#75fff2';
            ctx.strokeRect(98.5, yT + 0.5, 443, 41);
          }
          ctx.textAlign = 'left';
          ctx.fillStyle = found ? '#fff5cc' : '#888';
          ctx.font = 'bold 10px "Courier New", monospace';
          ctx.fillText((selT ? '▶ ' : '  ') + tk.name + (eq ? ' [EQUIPPED]' : (found ? ' [FOUND]' : ' [LOCKED]')), 108, yT + 17);
          ctx.fillStyle = '#ccc';
          ctx.font = '8px "Courier New", monospace';
          ctx.fillText(found ? tk.desc : 'Location: ' + tk.loc, 108, yT + 31);
        }
      }
    },

    drawRangoli: function (ctx, game) {
      var rg = game.rangoli;
      doubleBox(ctx, 180, 56, 280, 248, 'rgba(18, 10, 22, 0.96)', '#ffd46b', '#cf3860');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText('RANGOLI LOCK — ROUND ' + (rg.round + 1) + '/3', 320, 80);
      ctx.fillStyle = '#a8e8e0';
      ctx.font = '8px "Courier New", monospace';
      ctx.fillText(rg.showing ? 'WATCH THE DOTS...' : 'REPEAT WITH [W/D/S/A] OR ARROWS', 320, 96);

      // 4 diamond dots: 0=UP, 1=RIGHT, 2=DOWN, 3=LEFT
      var pts = [
        { x: 320, y: 132, lbl: '▲ W', col: '#ff5e78' },
        { x: 392, y: 192, lbl: '▶ D', col: '#ffd46b' },
        { x: 320, y: 252, lbl: '▼ S', col: '#6bf7ea' },
        { x: 248, y: 192, lbl: '◀ A', col: '#b875ff' }
      ];
      ctx.strokeStyle = 'rgba(255,212,107,0.3)';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.closePath();
      ctx.stroke();

      for (var i = 0; i < 4; i++) {
        var lit = rg.lit === i;
        ctx.fillStyle = lit ? '#ffffff' : pts[i].col;
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, lit ? 22 : 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#120b0f';
        ctx.font = 'bold 8px "Courier New", monospace';
        ctx.fillText(pts[i].lbl, pts[i].x, pts[i].y + 3);
      }
      ctx.fillStyle = '#ccc';
      ctx.font = '8px "Courier New", monospace';
      ctx.fillText('Input: ' + rg.input.length + '/' + rg.seq.length + '   [ESC] Cancel', 320, 290);
    },

    drawPause: function (ctx, game) {
      r(ctx, 0, 0, KP.W, KP.H, 'rgba(8, 5, 8, 0.72)');
      var sideBySide = game.showPadDebug;
      var px = sideBySide ? 20 : 134;
      var pw = sideBySide ? 368 : 372;
      var cx = px + pw / 2;
      doubleBox(ctx, px, 48, pw, 264, 'rgba(18, 12, 16, 0.96)', '#ffd46b', '#cf3842');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText(game.blurPaused ? 'PAUSED (TAB BLUR)' : 'PAUSED — FILE ON HOLD', cx, 74);

      var save = game.save;
      var items = [
        'Resume',
        'Sahayata Parry Window: ' + save.assists.parryWindowMult.toFixed(1) + 'x  [←/→]',
        'Sahayata Damage Taken: ' + Math.round(save.assists.damageTakenMult * 100) + '%  [←/→]',
        'Gamepad Debug Overlay: ' + (game.showPadDebug ? 'ON' : 'OFF'),
        'Audio: ' + (KP.audio.muted ? 'MUTED' : 'ON'),
        game.resetArmed ? 'CONFIRM RESET SAVE? [E/ENTER]' : 'Reset Save',
        'Return to Title'
      ];
      for (var i = 0; i < items.length; i++) {
        var sel = i === game.menuIdx;
        var yy = 94 + i * 27;
        r(ctx, px + 20, yy, pw - 40, 22, sel ? '#cf2a36' : '#261b1e');
        ctx.fillStyle = sel ? '#fff8dc' : '#e0d6c5';
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.fillText((sel ? '▶ ' : '') + items[i], cx, yy + 14);
      }
      ctx.fillStyle = '#999';
      ctx.font = '8px "Courier New", monospace';
      ctx.fillText('Assists adjust difficulty freely — zero judgment.', cx, 296);

      if (game.showPadDebug) {
        this.drawPadDebug(ctx, 402, 58);
      }
    },

    drawAgingMontage: function (ctx, m) {
      r(ctx, 0, 0, KP.W, KP.H, 'rgba(12, 6, 8, 0.92)');
      doubleBox(ctx, 108, 66, 424, 228, 'rgba(24, 14, 16, 0.98)', '#ff4d5a', '#ffd46b');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff5964';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(m.title || 'CASE STAMPED — WORLD AGED +' + m.delta + ' YEARS', 320, 102);

      // Slammed rubber-stamp effect
      ctx.save();
      ctx.translate(320, 148);
      ctx.rotate(-0.08);
      ctx.strokeStyle = '#ff2e44';
      ctx.lineWidth = 3;
      ctx.strokeRect(-124, -22, 248, 44);
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText(m.oldAge + ' YRS  →  ' + m.newAge + ' YRS', 0, -2);
      ctx.fillStyle = '#ff858d';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText('CASE ' + m.caseNo + '  •  ' + KP.getEraLabel(m.newAge), 0, 14);
      ctx.restore();

      ctx.fillStyle = '#f2e8d5';
      ctx.font = '9px "Courier New", monospace';
      for (var i = 0; i < m.notes.length; i++) {
        ctx.fillText('• ' + m.notes[i], 320, 206 + i * 18);
      }
      ctx.fillStyle = '#ffd46b';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText('Continuing...', 320, 274);
    },

    drawEnding: function (ctx, game) {
      var e = game.ending;
      r(ctx, 0, 0, KP.W, KP.H, '#0d080c');
      doubleBox(ctx, 74, 42, 492, 276, 'rgba(20, 12, 16, 0.96)', e.color, '#ffd46b');
      ctx.textAlign = 'center';
      ctx.fillStyle = e.color;
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText(e.tag, 320, 74);
      ctx.fillStyle = '#fff5cc';
      ctx.font = 'bold 22px "Courier New", monospace';
      ctx.fillText(e.title, 320, 106);

      ctx.fillStyle = '#e8dcc8';
      ctx.font = '10px "Courier New", monospace';
      for (var i = 0; i < e.lines.length; i++) {
        ctx.fillText(e.lines[i], 320, 144 + i * 18);
      }
      ctx.fillStyle = '#75fff2';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.fillText('AGE: ' + game.save.age + ' YRS | DEATHS: ' + game.save.deaths + ' | PARRIES: ' + game.save.stats.parries + ' | CANCELS: ' + game.save.stats.detonations, 320, 252);
      ctx.fillStyle = '#ffd46b';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText('PRESS [ENTER] TO PLAY AGAIN (NEW FILE)', 320, 288);
    }
  };

  KP.ui = UI;
})(window.KP);
