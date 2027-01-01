/* KALA PARCHA - Responsive DOM UI overlay (>=48px touch targets, mouse/touch/keyboard menus) */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var DomUI = {
    overlay: null,
    hudActions: null,
    btnMap: null,
    btnMute: null,
    btnPause: null,
    rotateOverlay: null,
    rotateDismissed: false,
    lastKey: '',

    init: function (game) {
      var self = this;
      this.game = game;
      this.overlay = document.getElementById('ui-overlay');
      this.hudActions = document.getElementById('hud-actions');
      this.btnMap = document.getElementById('btn-map');
      this.btnMute = document.getElementById('btn-mute');
      this.btnPause = document.getElementById('btn-pause');
      this.rotateOverlay = document.getElementById('rotate-overlay');

      if (this.btnMap) {
        this.btnMap.addEventListener('click', function () {
          KP.audio.unlock();
          if (game.mode === 'map') {
            game.mode = 'play';
            KP.input.clearBuffers();
          } else if (game.mode === 'play') {
            game.openMap();
          }
        });
      }

      if (this.btnMute) {
        this.btnMute.addEventListener('click', function () {
          KP.audio.unlock();
          game.save.muted = KP.audio.toggleMute();
          KP.persistSave(game.save);
          self.syncButtons();
        });
      }
      if (this.btnPause) {
        this.btnPause.addEventListener('click', function () {
          KP.audio.unlock();
          if (game.mode === 'pause') {
            game.resumeFromPause();
          } else if (game.mode === 'play' || game.mode === 'rangoli' || game.mode === 'dialogue' || game.mode === 'cutscene' || game.mode === 'montage') {
            game.openPause(false);
          }
        });
      }
      var dismiss = document.getElementById('btn-dismiss-rotate');
      if (dismiss) {
        dismiss.addEventListener('click', function () {
          self.rotateDismissed = true;
          self.checkOrientation();
        });
      }

      // Direct click/tap on Rangoli dots and canvas dialogue advance
      if (game.canvas) {
        game.canvas.addEventListener('pointerdown', function (e) {
          KP.audio.unlock();
          if (game.mode === 'rangoli' && game.rangoli && !game.rangoli.showing) {
            var pos = self.toLogical(e.clientX, e.clientY);
            var pts = [
              { x: 320, y: 132, idx: 0 },
              { x: 392, y: 192, idx: 1 },
              { x: 320, y: 252, idx: 2 },
              { x: 248, y: 192, idx: 3 }
            ];
            for (var i = 0; i < pts.length; i++) {
              if (KP.dist(pos.x, pos.y, pts[i].x, pts[i].y) < 34) {
                game.handleRangoliInput(pts[i].idx);
                return;
              }
            }
          } else if (game.mode === 'dialogue' && game.dialogue) {
            var line = game.dialogue.lines[game.dialogue.index];
            if (!line || !line.choices || game.dialogue.shown < line.text.length) {
              game.advanceDialogueTap();
            }
          } else if (game.mode === 'montage' && game.montage && game.montage.timer < 2.5) {
            game.montage.timer = 0;
          }
        });
      }

      this.syncButtons();
      this.checkOrientation();
    },

    toLogical: function (clientX, clientY) {
      var rect = this.game.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / Math.max(1, rect.width)) * KP.W,
        y: ((clientY - rect.top) / Math.max(1, rect.height)) * KP.H
      };
    },

    isRotateBlocking: function () {
      return !!(this.rotateOverlay && !this.rotateOverlay.classList.contains('hidden'));
    },

    checkOrientation: function () {
      if (!this.rotateOverlay) return;
      var vw = window.innerWidth;
      var vh = window.innerHeight;
      var narrowPortrait = vw < vh && vw <= 640 && !this.rotateDismissed;
      this.rotateOverlay.classList.toggle('hidden', !narrowPortrait);
      if (!narrowPortrait && this.game && this.game._rotatePaused) {
        this.game._rotatePaused = false;
        if (this.game.mode !== 'pause') KP.audio.setPaused(false);
      }
    },

    syncPauseSliders: function () {
      if (!this.game || !this.game.save) return;
      var g = this.game;
      var sp = document.getElementById('sl-parry');
      var lp = document.getElementById('lbl-parry');
      if (sp) sp.value = g.save.assists.parryWindowMult;
      if (lp) lp.textContent = g.save.assists.parryWindowMult.toFixed(1) + 'x';
      var sd = document.getElementById('sl-dmg');
      var ld = document.getElementById('lbl-dmg');
      if (sd) sd.value = g.save.assists.damageTakenMult;
      if (ld) ld.textContent = Math.round(g.save.assists.damageTakenMult * 100) + '%';
    },

    syncButtons: function () {
      if (this.btnMute) {
        this.btnMute.innerHTML = KP.audio.muted
          ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="22" y1="9" x2="16" y2="15"></line><line x1="16" y1="9" x2="22" y2="15"></line></svg>'
          : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.8 5.5a9 9 0 0 1 0 13"></path></svg>';
        this.btnMute.setAttribute('aria-label', KP.audio.muted ? 'Unmute audio' : 'Mute audio');
      }
      if (this.hudActions) {
        var showQuick = this.game.mode !== 'title' && this.game.mode !== 'ending' && this.game.mode !== 'montage';
        this.hudActions.classList.toggle('hidden', !showQuick);
      }
    },

    _btn: function (label, cls, onClick, badgeHtml) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'kp-btn ' + (cls || '');
      var span = document.createElement('span');
      span.textContent = label;
      b.appendChild(span);
      if (badgeHtml) {
        var bd = document.createElement('span');
        bd.className = 'kp-badge ' + (badgeHtml.cls || '');
        bd.textContent = badgeHtml.text;
        b.appendChild(bd);
      }
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        KP.audio.unlock();
        onClick();
      });
      return b;
    },

    render: function () {
      var g = this.game;
      this.syncButtons();
      if (!this.overlay) return;

      var dlgLine = (g.mode === 'dialogue' && g.dialogue) ? g.dialogue.lines[g.dialogue.index] : null;
      var dlgDone = dlgLine ? (g.dialogue.shown >= dlgLine.text.length) : false;
      // Exclude slider floats from rebuild key so dragging <input type="range"> never destroys it mid-drag!
      var touchCfg = g.save.touch || {};
      var key = [
        g.mode, g.roomKey, g.save.started, g.save.karma, g.save.age,
        g.menuIdx, g.shopTab, g.resetArmed, g.showPadDebug,
        KP.audio.muted, g.blurPaused,
        g.endingGuard > 0 ? 1 : 0, g.endingResetArmed ? 1 : 0,
        g.save.equippedTotkas.join(','), g.save.foundTotkas.join(','),
        JSON.stringify(g.save.upgrades), JSON.stringify(g.save.unlockedRooms || {}),
        JSON.stringify(g.save.quests || {}),
        g.dialogue ? (g.dialogue.index + ':' + (dlgDone ? 1 : 0) + ':' + g.dialogue.choiceIdx) : '',
        touchCfg.swap ? 1 : 0, touchCfg.forceShow ? 1 : 0,
        g.showPadDebug ? (KP.input.debug.lastAction + ':' + (KP.input.debug.connected ? 1 : 0)) : ''
      ].join('|');

      if (key === this.lastKey) return;
      this.lastKey = key;

      var ov = this.overlay;
      ov.innerHTML = '';
      ov.className = 'ui-overlay hidden';

      if (g.mode === 'cutscene' && KP.cutscene) {
        ov.className = 'ui-overlay dialogue-layer';
        var cbar = document.createElement('div');
        cbar.className = 'dialogue-actions';
        cbar.appendChild(this._btn('Next Scene ▸', 'selected', function () { KP.cutscene.advanceScene(); }));
        cbar.appendChild(this._btn('Skip Cutscene', '', function () { KP.cutscene.skip(); }));
        ov.appendChild(cbar);
        return;
      }

      if (g.mode === 'title') {
        ov.className = 'ui-overlay title-layer';
        var tRow = document.createElement('div');
        tRow.className = 'kp-row';
        tRow.style.justifyContent = 'center';
        tRow.style.pointerEvents = 'none';
        tRow.appendChild(this._btn(
          g.save.started ? ('CONTINUE' + (g.save.ngPlus > 0 ? ' (NG+' + g.save.ngPlus + ')' : '')) : 'PLAY',
          'kp-btn-primary',
          function () { g.startGameFromTitle(); }
        ));
        tRow.appendChild(this._btn(
          g.save.flags && g.save.flags.bossRushCleared ? 'BOSS RUSH ✓' : 'BOSS RUSH',
          'kp-btn',
          function () { g.startBossRush(); }
        ));
        tRow.lastChild.style.width = 'auto';
        tRow.lastChild.style.minWidth = '150px';
        tRow.lastChild.style.justifyContent = 'center';
        ov.appendChild(tRow);
        return;
      }

      if (g.mode === 'dialogue' && g.dialogue && dlgLine) {
        ov.className = 'ui-overlay dialogue-layer';
        var bar = document.createElement('div');
        bar.className = 'dialogue-actions';
        if (dlgDone && dlgLine.choices && dlgLine.choices.length) {
          dlgLine.choices.forEach(function (ch, idx) {
            bar.appendChild(DomUI._btn(
              ch.label,
              idx === g.dialogue.choiceIdx ? 'selected' : '',
              function () {
                g.dialogue.choiceIdx = idx;
                g.advanceDialogueTap();
              }
            ));
          });
        } else {
          bar.appendChild(this._btn(
            dlgDone ? 'Next ▼' : 'Skip Typing ▸',
            'kp-btn-primary',
            function () { g.advanceDialogueTap(); }
          ));
        }
        ov.appendChild(bar);
        return;
      }

      if (g.mode === 'tapri') {
        ov.className = 'ui-overlay blocking';
        var card = document.createElement('div');
        card.className = 'kp-card';
        card.innerHTML = '<h2>CHAI TAPRI CHECKPOINT</h2><div class="kp-sub">Age: ' + g.save.age + ' yrs • HP &amp; Haldi refilled on rest</div>';
        var opts = [
          { label: 'Rest & Sip Cutting Chai (Save + Refill)', fn: function () { g.executeTapriOption(0); } },
          { label: 'Tatkal Fast-Forward (+10 Years!)', fn: function () { g.executeTapriOption(1); } },
          { label: 'Leave Tapri', fn: function () { g.executeTapriOption(2); } }
        ];
        opts.forEach(function (o, i) {
          card.appendChild(DomUI._btn(o.label, 'center ' + (i === g.menuIdx ? 'selected' : ''), o.fn));
        });
        ov.appendChild(card);
        return;
      }

      if (g.mode === 'shop') {
        ov.className = 'ui-overlay blocking';
        var sc = document.createElement('div');
        sc.className = 'kp-card';
        sc.innerHTML = '<h2>JUGAAD ENGINEER</h2><div class="kp-sub">KARMA: ' + g.save.karma + '</div>';
        var tabs = document.createElement('div');
        tabs.className = 'kp-tabs';
        tabs.appendChild(this._btn('Skill Tree', g.shopTab === 0 ? 'selected' : '', function () { g.shopTab = 0; g.menuIdx = 0; DomUI.lastKey = ''; }));
        tabs.appendChild(this._btn('Totka Charms', g.shopTab === 1 ? 'selected' : '', function () { g.shopTab = 1; g.menuIdx = 0; DomUI.lastKey = ''; }));
        sc.appendChild(tabs);

        if (g.shopTab === 0) {
          KP.SKILLS.forEach(function (sk, i) {
            var cur = g.save.upgrades[sk.id] || 0;
            var maxed = cur >= sk.max;
            var cost = maxed ? 0 : sk.costs[cur];
            var badge = maxed ? { text: 'MAXED', cls: 'maxed' } : { text: cost + ' K', cls: g.save.karma >= cost ? '' : 'cost-low' };
            sc.appendChild(DomUI._btn(
              sk.name + ' [' + cur + '/' + sk.max + '] — ' + sk.desc,
              i === g.menuIdx ? 'selected' : '',
              function () { g.menuIdx = i; g.buySelectedShopItem(); },
              badge
            ));
          });
        } else {
          KP.TOTKAS.forEach(function (tk, i) {
            var found = g.save.foundTotkas.indexOf(tk.id) >= 0;
            var eq = g.save.equippedTotkas.indexOf(tk.id) >= 0;
            var badge = eq ? { text: 'EQUIPPED', cls: 'maxed' } : (found ? { text: 'EQUIP', cls: '' } : { text: 'LOCKED', cls: 'cost-low' });
            sc.appendChild(DomUI._btn(
              tk.name + ' — ' + (found ? tk.desc : tk.loc),
              i === g.menuIdx ? 'selected' : '',
              function () { g.menuIdx = i; g.buySelectedShopItem(); },
              badge
            ));
          });
        }
        sc.appendChild(this._btn('Close Shop', 'center', function () { g.mode = 'play'; KP.input.clearBuffers(); }));
        ov.appendChild(sc);
        return;
      }

      if (g.mode === 'map') {
        ov.className = 'ui-overlay blocking';
        var mc = document.createElement('div');
        mc.className = 'kp-card';
        var qTxt = (g.save.quests && g.save.quests.ticketLedger === 1) ? 'Night Mail: Find Stamped Berth Pass in Pantry'
          : ((g.save.quests && g.save.quests.ticketLedger === 2) ? 'Night Mail: Return Berth Pass to Rao!'
          : ((g.save.quests && g.save.quests.form16a === 1) ? 'RTI: Find Form 16A in Photocopy Room'
          : ((g.save.quests && g.save.quests.form16a === 2) ? 'RTI: Return Form 16A to Babu Sharma!'
          : ((g.save.quests && g.save.quests.intervalReel === 1) ? 'Talkies: Find 35mm Reel in Balcony'
          : ((g.save.quests && g.save.quests.intervalReel === 2) ? 'Talkies: Return 35mm Reel to Ustad!'
          : 'Quests: Rao • Babu Sharma • Ustad Reel-wala')))));
        mc.innerHTML = '<h2>PATAL RAILWAY MAP &amp; FAST TRAVEL</h2>' +
          '<div class="kp-sub">Age ' + g.save.age + 'Y' + (g.save.ngPlus > 0 ? (' • NG+' + g.save.ngPlus) : '') + ' • ' +
          (g.save.doubleJump ? 'DJ ✓' : 'DJ —') + ' | ' +
          (g.save.railDash ? 'RD ✓' : 'RD —') + ' | ' +
          (g.save.doubleStamp ? 'DS ✓' : 'DS —') + ' | ' +
          (g.save.reelFocus ? 'RF ✓' : 'RF —') + '</div>' +
          '<div class="kp-note">' + qTxt + '</div>';
        (KP.MAP_ROOMS || []).forEach(function (mr) {
          var seen = !!(g.save.unlockedRooms && g.save.unlockedRooms[mr.key]);
          var here = g.roomKey === mr.key;
          var bossDone = mr.boss && g.save.bossesDefeated[mr.boss];
          var badge = here ? { text: 'HERE', cls: 'maxed' }
            : (bossDone ? { text: 'CLEARED', cls: 'maxed' }
            : (seen && mr.tapri ? { text: 'FAST TRAVEL', cls: '' }
            : (seen ? { text: 'VISITED', cls: '' } : { text: 'UNSEEN', cls: 'cost-low' })));
          var btn = DomUI._btn(
            mr.area + ' — ' + (seen ? mr.label : '???'),
            here ? 'selected' : '',
            function () {
              if (seen && mr.tapri && !here) {
                g.fastTravel(mr.key, mr.tapri.tx, mr.tapri.ty);
              }
            },
            badge
          );
          if (!seen || !mr.tapri || here) btn.disabled = true;
          mc.appendChild(btn);
        });
        mc.appendChild(this._btn('Close Map (Tab / Esc)', 'center', function () { g.mode = 'play'; KP.input.clearBuffers(); }));
        ov.appendChild(mc);
        return;
      }

      if (g.mode === 'pause') {
        ov.className = 'ui-overlay blocking';
        var pc = document.createElement('div');
        pc.className = 'kp-card';
        pc.innerHTML = '<h2>' + (g.blurPaused ? 'PAUSED (TAB BLUR)' : 'PAUSED — FILE ON HOLD') + '</h2><div class="kp-note">Assists adjust difficulty freely — zero judgment.</div>';
        pc.appendChild(this._btn('Resume', 'center ' + (g.menuIdx === 0 ? 'selected' : ''), function () { g.resumeFromPause(); }));

        // Sahayata Parry slider (updates label in-place so dragging works smoothly!)
        var pr = document.createElement('div');
        pr.className = 'kp-slider-row';
        pr.innerHTML = '<label for="sl-parry"><span>Sahayata: Parry Window</span><span id="lbl-parry">' + g.save.assists.parryWindowMult.toFixed(1) + 'x</span></label><input id="sl-parry" type="range" min="1" max="2" step="0.2" value="' + g.save.assists.parryWindowMult + '">';
        pr.querySelector('input').addEventListener('input', function (e) {
          g.save.assists.parryWindowMult = parseFloat(e.target.value);
          var lbl = document.getElementById('lbl-parry');
          if (lbl) lbl.textContent = g.save.assists.parryWindowMult.toFixed(1) + 'x';
          KP.persistSave(g.save);
        });
        pc.appendChild(pr);

        // Sahayata Damage slider (updates label in-place!)
        var dr = document.createElement('div');
        dr.className = 'kp-slider-row';
        dr.innerHTML = '<label for="sl-dmg"><span>Sahayata: Damage Taken</span><span id="lbl-dmg">' + Math.round(g.save.assists.damageTakenMult * 100) + '%</span></label><input id="sl-dmg" type="range" min="0.3" max="1" step="0.1" value="' + g.save.assists.damageTakenMult + '">';
        dr.querySelector('input').addEventListener('input', function (e) {
          g.save.assists.damageTakenMult = parseFloat(e.target.value);
          var lbl = document.getElementById('lbl-dmg');
          if (lbl) lbl.textContent = Math.round(g.save.assists.damageTakenMult * 100) + '%';
          KP.persistSave(g.save);
        });
        pc.appendChild(dr);

        // Mobile touch settings hook (enabled in Phase 4)
        if (KP.touch && KP.touch.appendPauseControls) {
          KP.touch.appendPauseControls(pc, g);
        }

        pc.appendChild(this._btn(
          'Gamepad Debug Overlay: ' + (g.showPadDebug ? 'ON' : 'OFF'),
          'center ' + (g.menuIdx === 3 ? 'selected' : ''),
          function () { g.showPadDebug = !g.showPadDebug; KP.audio.playMenuMove(); }
        ));
        pc.appendChild(this._btn(
          'Audio: ' + (KP.audio.muted ? 'MUTED' : 'ON'),
          'center ' + (g.menuIdx === 4 ? 'selected' : ''),
          function () { g.save.muted = KP.audio.toggleMute(); KP.persistSave(g.save); }
        ));
        pc.appendChild(this._btn(
          g.resetArmed ? 'CONFIRM RESET SAVE?' : 'Reset Save',
          'center ' + (g.menuIdx === 5 ? 'selected' : ''),
          function () {
            if (!g.resetArmed) { g.resetArmed = true; KP.audio.playPuzzleTick(false); }
            else g.hardResetState();
          }
        ));
        pc.appendChild(this._btn('Return to Title', 'center ' + (g.menuIdx === 6 ? 'selected' : ''), function () {
          if (g.bossRush && g.bossRush.active) g.exitBossRush(false);
          g.dialogue = null;
          g.blurPaused = false;
          g.mode = 'title';
          KP.input.clearBuffers();
          KP.audio.setPaused(false);
        }));

        if (g.showPadDebug) {
          var dbg = document.createElement('div');
          var d = KP.input.debug;
          dbg.className = 'kp-note';
          dbg.textContent = 'PAD: ' + (d.connected ? 'CONNECTED #' + d.index : 'NOT CONNECTED') +
            ' | MODE: ' + d.mode.toUpperCase() +
            ' | LAST: ' + d.lastAction +
            ' | AX: ' + d.axes.map(function (a) { return a.toFixed(2); }).join(' ');
          pc.appendChild(dbg);
        }

        ov.appendChild(pc);
        return;
      }

      if (g.mode === 'ending' && g.ending) {
        ov.className = 'ui-overlay blocking';
        var ec = document.createElement('div');
        ec.className = 'kp-card';
        ec.innerHTML = '<div class="kp-sub">' + g.ending.tag + '</div><h2>' + g.ending.title + '</h2>' +
          g.ending.lines.map(function (l) { return '<div class="kp-note">' + l + '</div>'; }).join('') +
          '<div class="kp-sub">AGE ' + g.save.age + 'Y • DEATHS ' + g.save.deaths + ' • PARRIES ' + g.save.stats.parries + ' • DETONATIONS ' + g.save.stats.detonations + '</div>';
        var ngBtn = this._btn('NEW GAME+ (NG+' + ((g.save.ngPlus || 0) + 1) + ' — Keep Upgrades)', 'kp-btn-primary', function () {
          g.startNewGamePlus();
        });
        ec.appendChild(ngBtn);
        var ecBtnLabel = g.endingGuard > 0
          ? 'Please wait...'
          : (g.endingResetArmed ? 'CONFIRM NEW FILE (WIPES SAVE)?' : 'PLAY AGAIN (RESET SAVE)');
        var ecBtn = this._btn(ecBtnLabel, 'center', function () {
          if (g.endingGuard > 0) return;
          if (!g.endingResetArmed) {
            g.endingResetArmed = true;
            KP.audio.playPuzzleTick(false);
          } else {
            g.hardResetState();
          }
        });
        if (g.endingGuard > 0) ecBtn.disabled = true;
        ec.appendChild(ecBtn);
        if (g.endingGuard <= 0) {
          var hint = document.createElement('div');
          hint.className = 'kp-note';
          hint.textContent = g.endingResetArmed ? 'Press Enter or click again to wipe save and start fresh.' : 'Space will not wipe your save. Confirm twice to start a new file.';
          ec.appendChild(hint);
        }
        ov.appendChild(ec);
        return;
      }
    }
  };

  KP.domUI = DomUI;
})(window.KP);
