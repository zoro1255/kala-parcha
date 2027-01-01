/* KALA PARCHA - Fixed-timestep 60Hz loop, integer scaling, state orchestration */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var Game = {
    canvas: null,
    ctx: null,
    save: null,
    mode: 'title', // title | play | dialogue | tapri | shop | rangoli | pause | montage | ending
    prevMode: 'play',
    blurPaused: false,
    time: 0,
    acc: 0,
    lastTs: 0,
    hitstop: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    camX: 0,
    prevCamX: 0,
    roomKey: 'bazaar:tapri',
    room: null,
    player: null,
    enemies: [],
    boss: null,
    boss2: null,
    projectiles: [],
    particles: [],
    popups: [],
    stamps: [],
    fxAnims: [],
    promptText: '',
    bannerText: '',
    bannerTimer: 0,
    bellTimer: 0,
    menuIdx: 0,
    shopTab: 0,
    resetArmed: false,
    showPadDebug: false,
    dialogue: null,
    montage: null,
    rangoli: null,
    ending: null,
    endingGuard: 0,
    endingResetArmed: false,
    _rotatePaused: false,
    bossRush: null,
    rushSnapshot: null,

    boot: function () {
      var self = this;
      KP.game = this;
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;

      this.save = KP.loadSave();
      KP.audio.init(this.save.muted);
      KP.input.init(function () {
        KP.audio.unlock();
      });

      this.resize();
      window.addEventListener('resize', function () { self.resize(); });
      window.addEventListener('orientationchange', function () {
        setTimeout(function () { self.resize(); }, 80);
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', function () { self.resize(); });
      }
      if (KP.anim) KP.anim.init();
      if (KP.domUI) KP.domUI.init(this);
      if (KP.touch) KP.touch.init(this);

      // Auto-pause on tab blur / hidden across active & timed states; always wipe held inputs
      var onBlur = function () {
        KP.input.clearAll();
        KP.audio.setPaused(true);
        if (self.mode === 'play' || self.mode === 'rangoli' || self.mode === 'montage' || self.mode === 'cutscene' || self.mode === 'dialogue') {
          self.prevMode = self.mode;
          self.mode = 'pause';
          self.blurPaused = true;
          self.menuIdx = 0;
        }
      };
      var onFocus = function () {
        if (self.mode !== 'pause' && !self._rotatePaused) KP.audio.setPaused(false);
      };
      window.addEventListener('blur', onBlur);
      window.addEventListener('focus', onFocus);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) onBlur();
        else onFocus();
      });

      // Always start at saved checkpoint room/coords so reloading never teleports into another room's coordinates
      var startRoom = (this.save.checkpointArea || 'bazaar') + ':' + (this.save.checkpointRoom || 'tapri');
      this.loadRoom(startRoom, this.save.checkpointX, this.save.checkpointY);
      this.lastTs = performance.now();
      requestAnimationFrame(function (ts) { self.frame(ts); });
    },

    hardResetState: function () {
      this.save = KP.resetSave();
      this.player = null;
      this.boss = null;
      this.boss2 = null;
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];
      this.popups = [];
      this.stamps = [];
      this.fxAnims = [];
      this.dialogue = null;
      this.montage = null;
      this.rangoli = null;
      this.ending = null;
      this.endingGuard = 0;
      this.endingResetArmed = false;
      this._rotatePaused = false;
      this.hitstop = 0;
      this.shake = 0;
      this.shakeX = 0;
      this.shakeY = 0;
      this.bellTimer = 0;
      this.bannerTimer = 0;
      this.bannerText = '';
      this.promptText = '';
      this.menuIdx = 0;
      this.shopTab = 0;
      this.resetArmed = false;
      this.blurPaused = false;
      this.showPadDebug = false;
      this.prevMode = 'play';
      if (KP.cutscene) {
        KP.cutscene.active = false;
        KP.cutscene.onDone = null;
      }
      KP.input.clearAll();
      if (KP.touch) {
        KP.touch.tutStep = 0;
        KP.touch.tutStartX = 0;
        KP.touch.clearAll();
        KP.touch.applySettings();
      }
      KP.audio.setPaused(false);
      this.loadRoom('bazaar:tapri', 112, 268);
      this.mode = 'title';
    },

    adjustAge: function (delta, label) {
      var oldAge = this.save.age;
      this.save.age = Math.max(0, this.save.age + delta);
      var newAge = this.save.age;
      if (newAge !== oldAge) {
        if (oldAge < 30 && newAge >= 30) {
          this.save.puzzles.sarkariStamped = true;
          this.showBanner('30 YRS PASSED — SARKARI DOOR STAMPED!');
        } else if (oldAge < 100 && newAge >= 100) {
          this.showBanner('PRALAYA BEGINS (100+ YRS)!');
        } else if (label) {
          KP.combat.addPop(this, this.player.x + this.player.w / 2, this.player.y - 28, label, delta > 0 ? '#ff7d6b' : '#75fff2', 1.0);
        }
        KP.persistSave(this.save);
      }
    },

    resize: function () {
      // Sharp 16:9 scaling with devicePixelRatio capped at 2 (zero stretching, full viewport usage)
      var vv = window.visualViewport;
      var vw = vv ? vv.width : window.innerWidth;
      var vh = vv ? vv.height : window.innerHeight;
      var stage = document.getElementById('stage');
      if (stage) {
        var cs = window.getComputedStyle(stage);
        vw -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
        vh -= (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      }
      vw = Math.max(160, vw);
      vh = Math.max(120, vh);
      var scale = Math.min(vw / KP.W, vh / KP.H);
      var cssW = Math.max(160, Math.floor(KP.W * scale));
      var cssH = Math.max(90, Math.floor(KP.H * scale));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.style.width = cssW + 'px';
      this.canvas.style.height = cssH + 'px';
      this.canvas.width = Math.max(KP.W, Math.round(cssW * dpr));
      this.canvas.height = Math.max(KP.H, Math.round(cssH * dpr));
      if (this.ctx) {
        this.ctx.setTransform(this.canvas.width / KP.W, 0, 0, this.canvas.height / KP.H, 0, 0);
        this.ctx.imageSmoothingEnabled = false;
      }
      if (KP.domUI) KP.domUI.checkOrientation();
    },

    startGameFromTitle: function () {
      var self = this;
      KP.audio.unlock();
      var firstTime = !this.save.started;
      this.save.started = true;
      var cRoom = (this.save.checkpointArea || 'bazaar') + ':' + (this.save.checkpointRoom || 'tapri');
      this.loadRoom(cRoom, this.save.checkpointX, this.save.checkpointY);
      if (firstTime && !this.save.flags.introSeen && KP.cutscene) {
        this.save.flags.introSeen = true;
        KP.persistSave(this.save);
        this.mode = 'cutscene';
        KP.cutscene.start(function () {
          self.mode = 'play';
          self.startDialogue(KP.getIntroDialogue(self.save));
        });
      } else {
        this.mode = 'play';
      }
    },

    openPause: function (fromBlur) {
      if (this.mode === 'pause') return;
      this.prevMode = (this.mode === 'rangoli' || this.mode === 'montage' || this.mode === 'dialogue' || this.mode === 'cutscene') ? this.mode : 'play';
      this.mode = 'pause';
      this.blurPaused = !!fromBlur;
      this.menuIdx = 0;
      this.resetArmed = false;
      KP.input.clearAll();
      KP.audio.setPaused(true);
    },

    resumeFromPause: function () {
      this.mode = (this.prevMode === 'rangoli' || this.prevMode === 'montage' || this.prevMode === 'dialogue' || this.prevMode === 'cutscene') ? this.prevMode : 'play';
      this.blurPaused = false;
      this.resetArmed = false;
      KP.input.clearBuffers();
      if (!this._rotatePaused) KP.audio.setPaused(false);
    },

    advanceDialogueTap: function () {
      if (!this.dialogue) return;
      var dlg = this.dialogue;
      var line = dlg.lines[dlg.index];
      if (!line) return;
      if (dlg.shown < line.text.length) {
        dlg.shown = line.text.length;
        return;
      }
      if (line.choices && line.choices.length) {
        var res = line.choices[dlg.choiceIdx].result;
        if (res === 'baoli_hint') {
          this.showBanner('BAOLI ORDER: HIGH (2) → MID (1) → LOW (3)');
        } else if (res === 'auntie_snark') {
          this.showBanner('Auntie: "Still chasing unpaid leases!"');
        } else if (res === 'ending_escape' || res === 'ending_burn') {
          this.showEnding(res);
          return;
        }
      }
      dlg.index++;
      dlg.shown = 0;
      dlg.choiceIdx = 0;
      if (dlg.index >= dlg.lines.length) {
        this.dialogue = null;
        if (dlg.questStart === 'ticketLedger' && this.save.quests && this.save.quests.ticketLedger < 1) {
          this.save.quests.ticketLedger = this.save.flags.berthPassFound ? 2 : 1;
          this.showBanner('QUEST: LOST TICKET LEDGER STARTED');
          KP.persistSave(this.save);
        }
        if (dlg.questTurnIn === 'ticketLedger' && this.save.quests && this.save.quests.ticketLedger === 2) {
          this.save.quests.ticketLedger = 3;
          var bounty = this.save.age >= 100 ? 320 : (this.save.age >= 40 ? 220 : 140);
          this.addKarma(bounty);
          if (this.save.age >= 100) {
            this.save.flags.secretAuditFound = true;
            this.showBanner('QUEST DONE +' + bounty + 'K • AUDIT CHAMBER UNSEALED!');
          } else {
            this.showBanner('QUEST COMPLETE: +' + bounty + ' KARMA!');
          }
          KP.audio.playUpgrade();
          KP.persistSave(this.save);
        }
        if (dlg.questStart === 'form16a' && this.save.quests && this.save.quests.form16a < 1) {
          this.save.quests.form16a = this.save.flags.form16aFound ? 2 : 1;
          this.showBanner('QUEST: MISSING FORM 16A STARTED');
          KP.persistSave(this.save);
        }
        if (dlg.questTurnIn === 'form16a' && this.save.quests && this.save.quests.form16a === 2) {
          this.save.quests.form16a = 3;
          var fb = this.save.age >= 100 ? 350 : (this.save.age >= 40 ? 230 : 150);
          this.addKarma(fb);
          if (this.save.age >= 100) {
            this.save.flags.secretAuditFound = true;
            this.showBanner('RTI CLEARED +' + fb + 'K • AUDIT CHAMBER UNSEALED!');
          } else {
            this.showBanner('FORM 16A FILED: +' + fb + ' KARMA!');
          }
          KP.audio.playUpgrade();
          KP.persistSave(this.save);
        }
        if (dlg.questStart === 'intervalReel' && this.save.quests && this.save.quests.intervalReel < 1) {
          this.save.quests.intervalReel = this.save.flags.intervalReelFound ? 2 : 1;
          this.showBanner('QUEST: MISSING INTERVAL REEL STARTED');
          KP.persistSave(this.save);
        }
        if (dlg.questTurnIn === 'intervalReel' && this.save.quests && this.save.quests.intervalReel === 2) {
          this.save.quests.intervalReel = 3;
          var rb = this.save.age >= 100 ? 380 : (this.save.age >= 40 ? 250 : 160);
          this.addKarma(rb);
          if (this.save.age >= 100) {
            this.save.flags.secretAuditFound = true;
            this.showBanner('REEL SAVED +' + rb + 'K • AUDIT CHAMBER UNSEALED!');
          } else {
            this.showBanner('REEL RETURNED: +' + rb + ' KARMA!');
          }
          KP.audio.playUpgrade();
          KP.persistSave(this.save);
        }
        if (dlg.openShop) {
          this.mode = 'shop';
          this.menuIdx = 0;
          this.shopTab = 0;
        } else {
          this.mode = 'play';
        }
        KP.input.clearBuffers();
      }
    },

    executeTapriOption: function (idx) {
      var self = this;
      if (idx === 0) {
        this.save.checkpointArea = this.save.area;
        this.save.checkpointRoom = this.save.room;
        this.save.checkpointX = this.room.tapri.x;
        this.save.checkpointY = 268;
        this.player.maxHp = KP.calcMaxHp(this.save);
        this.player.hp = this.player.maxHp;
        this.player.haldi = KP.calcMaxHaldi(this.save);
        this.loadRoom(this.roomKey, this.room.tapri.x, 268);
        this.showBanner('RESTED — HP, HALDI & CHECKPOINT SAVED');
        KP.audio.playHeal();
        this.mode = 'play';
      } else if (idx === 1) {
        this.save.stats.tatkalSkips++;
        this.triggerAgingMontage(10, 'TATKAL FAST-FORWARD — +10 YEARS', function () {
          self.loadRoom(self.roomKey, self.room.tapri.x, 268);
          self.mode = 'play';
        });
      } else {
        this.mode = 'play';
      }
    },

    buySelectedShopItem: function () {
      var save = this.save;
      if (this.shopTab === 0) {
        var sk = KP.SKILLS[this.menuIdx];
        if (!sk) return;
        var cur = save.upgrades[sk.id] || 0;
        if (cur < sk.max) {
          var cost = sk.costs[cur];
          if (save.karma >= cost) {
            save.karma -= cost;
            save.upgrades[sk.id] = cur + 1;
            this.player.maxHp = KP.calcMaxHp(save);
            if (sk.id === 'maxHp') this.player.hp += 30;
            if (sk.id === 'healCharges') this.player.haldi = KP.calcMaxHaldi(save);
            KP.audio.playUpgrade();
            KP.persistSave(save);
          } else {
            KP.audio.playPuzzleTick(false);
          }
        }
      } else {
        var tk = KP.TOTKAS[this.menuIdx];
        if (!tk) return;
        if (save.foundTotkas.indexOf(tk.id) >= 0) {
          var idx = save.equippedTotkas.indexOf(tk.id);
          if (idx >= 0) save.equippedTotkas.splice(idx, 1);
          else if (save.equippedTotkas.length < 3) save.equippedTotkas.push(tk.id);
          KP.audio.playMenuMove();
          KP.persistSave(save);
        }
      }
    },

    handleRangoliInput: function (pick) {
      var rg = this.rangoli;
      if (!rg || rg.showing || pick < 0) return;
      KP.audio.playBell([523, 587, 659, 784][pick]);
      rg.lit = pick;
      rg.litTimer = 0.2;
      if (pick === rg.seq[rg.input.length]) {
        rg.input.push(pick);
        if (rg.input.length === rg.seq.length) {
          if (rg.round >= 2) {
            this.save.puzzles.rangoliSolved = true;
            this.addKarma(120);
            KP.audio.playUpgrade();
            this.showBanner('RANGOLI SOLVED! KALAVA THREAD APPEARED!');
            // Reveal pickup in-place so defeated enemies do NOT respawn!
            if (this.save.foundTotkas.indexOf('kalava') < 0) {
              this.room.pickups = this.room.pickups || [];
              if (!this.room.pickups.some(function (x) { return x.id === 'totka_kalava'; })) {
                this.room.pickups.push({ id: 'totka_kalava', kind: 'totka', totkaId: 'kalava', x: 442, y: 180, label: 'KALAVA THREAD' });
              }
            }
            this.mode = 'play';
            KP.input.clearBuffers();
            KP.persistSave(this.save);
          } else {
            rg.round++;
            rg.seq.push(Math.floor(Math.random() * 4));
            rg.input = [];
            rg.lit = -1;
            rg.litTimer = 0;
            rg.showing = true;
            rg.showIdx = 0;
            rg.timer = 0.55;
          }
        }
      } else {
        KP.audio.playPuzzleTick(false);
        rg.input = [];
        rg.lit = -1;
        rg.litTimer = 0;
        rg.showing = true;
        rg.showIdx = 0;
        rg.timer = 0.55;
      }
    },

    loadRoom: function (roomKey, px, py) {
      this.roomKey = roomKey;
      var parts = roomKey.split(':');
      this.save.area = parts[0];
      this.save.room = parts[1];
      this.save.unlockedRooms[roomKey] = true;
      this.room = KP.getRoomDef(roomKey, this.save);

      if (!this.player) {
        this.player = KP.combat.createPlayer(px || 112, py || 268, this.save);
      } else {
        this.player.x = px !== undefined ? px : 80;
        this.player.y = py !== undefined ? py : 268;
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.maxHp = KP.calcMaxHp(this.save);
        this.player.hp = KP.clamp(this.player.hp, 1, this.player.maxHp);
      }

      this.enemies = [];
      for (var i = 0; i < (this.room.enemies || []).length; i++) {
        this.enemies.push(KP.combat.spawnEnemy(this.room.enemies[i], this.save.age));
      }

      // Spawn aggressive Case-File Shadow-Echo corpse even if karma was 0 (+25 bounty)
      if (this.save.corpse && this.save.corpse.area + ':' + this.save.corpse.room === roomKey) {
        var ey = KP.clamp(this.save.corpse.y !== undefined ? this.save.corpse.y : 266, 120, 266);
        this.enemies.push(KP.combat.spawnEnemy({
          id: 999,
          type: 'shadow_echo',
          x: KP.clamp(this.save.corpse.x, 60, this.room.width - 80),
          y: ey,
          corpseKarma: this.save.corpse.karma,
          habits: this.save.corpse.habits
        }, this.save.age));
      }

      this.projectiles = [];
      this.particles = [];
      this.popups = [];
      this.stamps = [];
      this.fxAnims = [];
      this.boss = null;
      this.boss2 = null;
      this.player.inkDebt = 0;
      this.player.backdateCd = 0;
      this.player.graceUsedRoom = false;

      if (this.room.bossRoom && !this.save.bossesDefeated[this.room.bossRoom]) {
        if (this.room.bossRoom === 'notary_twins') {
          this.boss = KP.combat.spawnBoss('notary_twins', this.save.age, 'A');
          this.boss2 = KP.combat.spawnBoss('notary_twins', this.save.age, 'B');
        } else {
          this.boss = KP.combat.spawnBoss(this.room.bossRoom, this.save.age);
        }
        this.startDialogue(KP.getBossIntro(this.room.bossRoom, this.save));
      } else if (this.room.bossRoom === 'kaga' && (this.save.flags.pendingEnding || (this.save.bossesDefeated.kaga && !this.save.flags.endingType))) {
        // Recover final ending choice if player reloaded during Kaga's closing dialogue (supports old saves too!)
        this.save.flags.pendingEnding = true;
        this.startDialogue(KP.getEndingChoiceDialogue(this.save));
      }

      KP.input.clearBuffers();
      this.camX = KP.clamp(this.player.x - KP.W / 2, 0, Math.max(0, this.room.width - KP.W));
      this.prevCamX = this.camX;
      this.showBanner(this.room.name);
      if (!(this.bossRush && this.bossRush.active)) KP.persistSave(this.save);
    },

    BOSS_RUSH_ROOMS: [
      'sarkari:yaksha', 'stepwell:chappali', 'cinema:screen',
      'records:vault', 'train:engine', 'annex:builder',
      'annex:invigilator', 'roof:kaga', 'annex:auditor'
    ],

    startBossRush: function () {
      KP.audio.unlock();
      this.rushSnapshot = JSON.parse(JSON.stringify(this.save));
      this.bossRush = { active: true, idx: 0, timer: 0 };
      this.save = JSON.parse(JSON.stringify(this.rushSnapshot));
      this.save.bossesDefeated = {};
      this.save.age = 20;
      this.player = null;
      this.loadRoom(this.BOSS_RUSH_ROOMS[0], 80, 268);
      this.mode = 'play';
      this.dialogue = null;
      this.showBanner('BOSS RUSH 1/9 — YAKSHA!');
    },

    exitBossRush: function (cleared) {
      var elapsed = this.bossRush ? this.bossRush.timer : 0;
      if (this.rushSnapshot) {
        this.save = this.rushSnapshot;
        this.rushSnapshot = null;
      }
      this.bossRush = null;
      if (cleared) {
        this.save.flags.bossRushCleared = true;
        this.addKarma(1000);
        if (this.save.bossRushBest === null || elapsed < this.save.bossRushBest) {
          this.save.bossRushBest = +elapsed.toFixed(1);
        }
        this.showBanner('BOSS RUSH CLEARED (' + elapsed.toFixed(1) + 's)! +1000 KARMA!');
        KP.audio.playUpgrade();
      }
      KP.persistSave(this.save);
      this.loadRoom((this.save.checkpointArea || 'bazaar') + ':' + (this.save.checkpointRoom || 'tapri'), this.save.checkpointX, this.save.checkpointY);
      this.mode = 'title';
    },

    startNewGamePlus: function () {
      var old = this.save;
      var fresh = KP.createDefaultSave();
      fresh.started = true;
      fresh.ngPlus = (old.ngPlus || 0) + 1;
      fresh.karma = old.karma || 0;
      fresh.totalKarmaEarned = old.totalKarmaEarned || 0;
      fresh.doubleJump = !!old.doubleJump;
      fresh.railDash = !!old.railDash;
      fresh.doubleStamp = !!old.doubleStamp;
      fresh.reelFocus = !!old.reelFocus;
      fresh.upgrades = Object.assign(fresh.upgrades, old.upgrades || {});
      fresh.foundTotkas = (old.foundTotkas || []).slice();
      fresh.equippedTotkas = (old.equippedTotkas || []).slice();
      fresh.bossRushBest = old.bossRushBest || null;
      fresh.flags.bossRushCleared = !!(old.flags && old.flags.bossRushCleared);
      fresh.flags.introSeen = true;
      fresh.flags.touchTutDone = !!(old.flags && old.flags.touchTutDone);
      fresh.assists = Object.assign(fresh.assists, old.assists || {});
      fresh.touch = Object.assign(fresh.touch, old.touch || {});
      fresh.muted = !!old.muted;
      fresh.stats = Object.assign(fresh.stats, old.stats || {});
      this.save = fresh;
      this.player = null;
      this.ending = null;
      this.endingResetArmed = false;
      this.bossRush = null;
      KP.persistSave(this.save);
      this.loadRoom('bazaar:tapri', 112, 268);
      this.mode = 'play';
      this.showBanner('NEW GAME+ ' + this.save.ngPlus + ' — ENEMIES +30% HP!');
      KP.audio.playStationChime();
    },

    showBanner: function (text) {
      this.bannerText = text;
      this.bannerTimer = 2.1;
    },

    spawnFx: function (key, x, y, dur, scale) {
      if (this.fxAnims.length >= 12) this.fxAnims.shift();
      this.fxAnims.push({ key: key, x: x, y: y, animTime: 0, dur: dur || 0.5, scale: scale || 1.0 });
    },

    addKarma: function (amount) {
      this.save.karma += amount;
      this.save.totalKarmaEarned += amount;
    },

    startDialogue: function (dlg) {
      if (!dlg || !dlg.lines || !dlg.lines.length) return;
      this.dialogue = {
        lines: dlg.lines,
        index: 0,
        shown: 0,
        blipCount: 0,
        choiceIdx: 0,
        openShop: !!dlg.openShop,
        questStart: dlg.questStart || null,
        questTurnIn: dlg.questTurnIn || null
      };
      this.prevMode = 'play';
      this.mode = 'dialogue';
      KP.input.clearBuffers();
      if (dlg.chime) KP.audio.playStationChime();
    },

    ringBell: function () {
      if (this.bellTimer > 0) return;
      this.bellTimer = 7.5; // real cooldown so Yaksha cannot be stun-locked forever
      KP.audio.playBell(523);
      KP.combat.addPop(this, this.room.bell.x, this.room.bell.y - 12, 'DONG!', '#ffe082', 1.3);
      this.shake = 6;
      if (this.boss && this.boss.bossId === 'yaksha' && !this.boss.dead) {
        this.boss.state = 'stagger';
        this.boss.stateTimer = 2.4;
        KP.combat.applyThappa(this, this.boss, 1);
        KP.combat.addPop(this, this.boss.x + this.boss.w / 2, this.boss.y - 18, 'AUDIT INTERRUPTED!', '#75fff2', 1.15);
      }
    },

    triggerAgingMontage: function (delta, title, afterFn) {
      var oldAge = this.save.age;
      this.save.age += delta;
      var newAge = this.save.age;
      var notes = [];
      if (oldAge < 30 && newAge >= 30) {
        notes.push('Sarkari Door processing completed (30 yrs elapsed)!');
        notes.push('Bazaar flyover cracked open an upper shortcut!');
        this.save.puzzles.sarkariStamped = true;
      }
      if (oldAge < 60 && newAge >= 60) {
        notes.push('Collapsed file ramp opened path to Nazar Battu.');
        notes.push('Bazaar & Sarkari entered Rust/Ruin era.');
      }
      if (oldAge < 80 && newAge >= 80) {
        notes.push('Chotu III (Grandson) inherited the Chai Tapri!');
      }
      if (oldAge < 100 && newAge >= 100) {
        notes.push('PRALAYA BEGINS — crimson ash falls, double-danger foes!');
      }
      if (notes.length === 0) {
        notes.push('Decade palette shifted • NPC memories updated.');
        notes.push('Enemies grew tougher & drop higher karma.');
      }
      KP.audio.playDeathGong();
      this.montage = {
        title: title,
        delta: delta,
        oldAge: oldAge,
        newAge: newAge,
        caseNo: KP.formatCaseNumber(this.save.deaths, newAge),
        notes: notes,
        timer: 3.1,
        after: afterFn
      };
      this.mode = 'montage';
      KP.persistSave(this.save);
    },

    triggerPlayerDeath: function () {
      if (this.bossRush && this.bossRush.active) {
        this.showBanner('BOSS RUSH FAILED — SAVE PRESERVED');
        this.exitBossRush(false);
        return;
      }
      var self = this;
      var dropped = this.save.karma;
      var replacedOld = !!this.save.corpse && this.save.corpse.karma > 0;
      this.save.corpse = {
        area: this.save.area,
        room: this.save.room,
        x: this.player.x,
        y: this.player.y,
        karma: dropped,
        ageAtDeath: this.save.age,
        habits: Object.assign({}, this.save.flags.lastHabits)
      };
      this.save.karma = 0;
      this.save.deaths++;
      this.save.caseCount++;

      this.triggerAgingMontage(10, 'SHADOW FRACTURED — +10 YEARS', function () {
        self.loadRoom(self.save.checkpointArea + ':' + self.save.checkpointRoom, self.save.checkpointX, self.save.checkpointY);
        self.player.hp = KP.calcMaxHp(self.save);
        self.player.maxHp = self.player.hp;
        self.player.haldi = KP.calcMaxHaldi(self.save);
        self.player.state = 'idle';
        self.player.invuln = 1.2;
        if (replacedOld) {
          self.showBanner('OLD ECHO LOST • NEW ECHO SPAWNED');
        } else if (dropped > 0) {
          self.showBanner('ECHO HOLDS ' + dropped + ' KARMA');
        } else {
          self.showBanner('CASE ECHO SPAWNED (+25 BOUNTY)');
        }
        self.mode = 'play';
      });
    },

    _grantTotka: function (id, label) {
      if (this.save.foundTotkas.indexOf(id) < 0) {
        this.save.foundTotkas.push(id);
        if (this.save.equippedTotkas.length < 3) this.save.equippedTotkas.push(id);
      }
      this.showBanner(label);
    },

    onBossDefeated: function (bossId) {
      if (this.bossRush && this.bossRush.active) {
        this.bossRush.idx++;
        if (this.bossRush.idx >= this.BOSS_RUSH_ROOMS.length) {
          this.exitBossRush(true);
          return;
        }
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * 0.5));
        this.player.haldi = Math.min(KP.calcMaxHaldi(this.save), this.player.haldi + 1);
        this.save.age = this.BOSS_RUSH_ROOMS[this.bossRush.idx] === 'annex:auditor' ? 100 : 20;
        this.loadRoom(this.BOSS_RUSH_ROOMS[this.bossRush.idx], 80, 268);
        this.mode = 'play';
        this.dialogue = null;
        this.showBanner('BOSS RUSH ' + (this.bossRush.idx + 1) + '/9 — NEXT CHALLENGER!');
        return;
      }
      this.save.bossesDefeated[bossId] = true;
      var rewardKarma = {
        kaga: 400, pralaya_auditor: 500, notary_twins: 300,
        builder_bhai: 300, exam_invigilator: 290, token_serpent: 280,
        power_lineman: 280, yaksha: 220, chappali: 220
      }[bossId] || 220;
      this.addKarma(rewardKarma);
      KP.audio.playUpgrade();

      if (bossId === 'yaksha') {
        this.save.doubleJump = true;
        this.player.jumpsLeft = 1; // 1 extra air jump beyond ground/coyote jump
        this.showBanner('UNLOCKED: VAYU CHHALANG (DOUBLE JUMP)!');
      } else if (bossId === 'chappali') {
        this.showBanner('CHAPPALI STAMPED! ROOF GATE UNLOCKED!');
      } else if (bossId === 'token_serpent') {
        this.save.reelFocus = true;
        this.save.puzzles.cinemaShortcut = true;
        for (var cdS = 0; cdS < (this.room.doors || []).length; cdS++) {
          if (this.room.doors[cdS].to === 'cinema:lobby') {
            this.room.doors[cdS].locked = false;
            this.room.doors[cdS].label = '← FOYER';
          }
        }
        this._grantTotka('tatkal_token', 'UNLOCKED: REEL-FOCUS + SHORTCUT + TATKAL TOKEN!');
      } else if (bossId === 'notary_twins') {
        this.save.doubleStamp = true;
        this.save.puzzles.recordsShortcut = true;
        for (var rd = 0; rd < (this.room.doors || []).length; rd++) {
          if (this.room.doors[rd].to === 'records:counter') {
            this.room.doors[rd].locked = false;
            this.room.doors[rd].label = '← COUNTER';
          }
        }
        this._grantTotka('duplicate_seal', 'UNLOCKED: DOUBLE-STAMP + HATCH + DUPLICATE SEAL!');
      } else if (bossId === 'power_lineman') {
        this.save.railDash = true;
        this.save.puzzles.trainShortcut = true;
        for (var sd = 0; sd < (this.room.doors || []).length; sd++) {
          if (this.room.doors[sd].to === 'train:platform') {
            this.room.doors[sd].locked = false;
            this.room.doors[sd].label = '← PLATFORM 00';
          }
        }
        this._grantTotka('fuse_wire', 'UNLOCKED: RAIL-DASH + CAB SHORTCUT + FUSE WIRE!');
      } else if (bossId === 'builder_bhai') {
        this._grantTotka('cement_sole', 'REWARD: CEMENTED SOLE (-45% KB)!');
      } else if (bossId === 'exam_invigilator') {
        this._grantTotka('grace_chit', 'REWARD: GRACE-MARK CHIT (+15 HP)!');
      } else if (bossId === 'pralaya_auditor') {
        this.save.flags.pralayaClearance = true;
        this.player.inkDebt = 0;
        this._grantTotka('pralaya_seal', 'SECRET CLEARANCE: PRALAYA SEAL!');
      } else if (bossId === 'kaga') {
        this.save.flags.pendingEnding = true;
        KP.persistSave(this.save);
        this.startDialogue(KP.getEndingChoiceDialogue(this.save));
        return;
      }
      KP.persistSave(this.save);
    },

    showEnding: function (choice) {
      var age = this.save.age;
      var e;
      if (age >= 100) {
        e = {
          tag: 'ENDING C — PRALAYA (100+ YEARS)',
          title: 'CHIEF AUDITOR OF ASH',
          color: '#ff4d5a',
          lines: [
            'The railway roof crumbles into crimson paper snow.',
            'Your shadow is finally returned—wearing tiny reading glasses.',
            'Patal names Jhingur Acting Deputy Collector until 2196.',
            choice === 'ending_burn' ? 'You burn the ledger anyway. Nobody notices—it was in triplicate.' : 'You board the Pralaya Express. Chai is Rs. 9,500 a cup.'
          ]
        };
      } else if (age < 50) {
        e = {
          tag: 'ENDING A — GOOD (<50 YEARS)',
          title: 'FRESH INK, SHADOW HOME',
          color: '#75fff2',
          lines: [
            'Before the century audit could rot Patal, Jhingur stamped Kaga out!',
            'You sprint up the stairwell back to the morning chai tapri.',
            'The chai-wala blinks: "Arre, gone two minutes and you grew a scar!"',
            choice === 'ending_burn' ? 'The burned ledger rains ash-marigolds—waitlist cancelled forever!' : 'Your shadow snaps back to your heels, grumbling about knees.'
          ]
        };
      } else {
        e = {
          tag: 'ENDING B — BITTERSWEET (50-99 YEARS)',
          title: 'THE TATKAL RETURN',
          color: '#ffd46b',
          lines: [
            'You finally step home—carrying decades of dust on your chappals.',
            'The tapri still stands, run by the chai-wala\'s grandson.',
            'He hands you cutting chai for free: "Grandpa kept your seat warm."',
            choice === 'ending_burn' ? 'The burned waitlist lets three tired ghosts catch the last bus.' : 'Your shadow walks half a step behind, heavy with borrowed years.'
          ]
        };
      }
      this.ending = e;
      this.endingGuard = 1.5;
      this.endingResetArmed = false;
      this.save.flags.pendingEnding = false;
      this.save.flags.endingType = e.tag;
      this.mode = 'ending';
      KP.input.clearBuffers();
      KP.persistSave(this.save);
    },

    openMap: function () {
      this.mode = 'map';
      KP.input.clearBuffers();
      KP.audio.playMenuMove();
    },

    fastTravel: function (roomKey, tx, ty) {
      if (!this.save.unlockedRooms[roomKey]) return;
      if (this.boss && !this.boss.dead) {
        this.showBanner('CANNOT FAST TRAVEL DURING BOSS FIGHT');
        this.mode = 'play';
        return;
      }
      this.loadRoom(roomKey, tx, ty);
      this.mode = 'play';
      KP.audio.playStationChime();
    },

    findInteractPrompt: function () {
      var p = this.player;
      var px = p.x + p.w / 2;
      var py = p.y + p.h / 2;
      var rm = this.room;
      var tag = KP.input.promptTag();
      var bellTag = KP.input.bellTag();

      if (rm.tapri && Math.abs(px - rm.tapri.x) < 48 && Math.abs(py - 270) < 60) {
        return { kind: 'tapri', text: tag + ' Chai Tapri (Rest / Tatkal +10y)' };
      }
      if (rm.npcs) {
        for (var n = 0; n < rm.npcs.length; n++) {
          var npc = rm.npcs[n];
          if (KP.dist(px, py, npc.x, npc.y - 16) < 42) {
            return { kind: 'npc', obj: npc, text: tag + ' Talk: ' + npc.name };
          }
        }
      }
      if (rm.pickups) {
        for (var k = 0; k < rm.pickups.length; k++) {
          var pk = rm.pickups[k];
          if (KP.dist(px, py, pk.x, pk.y) < 38) {
            return { kind: 'pickup', obj: pk, text: tag + ' Take ' + pk.label };
          }
        }
      }
      if (rm.bell && KP.dist(px, py, rm.bell.x, rm.bell.y) < 64) {
        return { kind: 'bell', text: this.bellTimer > 0 ? ('Bell cooling ' + Math.ceil(this.bellTimer) + 's') : (bellTag + ' Ring Gate Bell!') };
      }
      if (rm.puzzle && rm.puzzle.kind === 'rangoli' && !this.save.puzzles.rangoliSolved &&
          KP.dist(px, py, rm.puzzle.x, rm.puzzle.y - 10) < 46) {
        return { kind: 'rangoli', text: tag + ' Solve Rangoli Lock' };
      }
      if (rm.puzzle && rm.puzzle.kind === 'sarkari_lever' && !this.save.puzzles.sarkariLeverUsed && this.save.age < 30 &&
          KP.dist(px, py, rm.puzzle.x, rm.puzzle.y - 12) < 44) {
        return { kind: 'lever', text: tag + ' Pull Audit Time-Skip Lever (+30 yrs)' };
      }
      if (rm.cinemaReels && !this.save.puzzles.cinemaReelSolved) {
        for (var cr = 0; cr < rm.cinemaReels.length; cr++) {
          var rl = rm.cinemaReels[cr];
          if (KP.dist(px, py, rl.x, rl.y - 20) < 42) {
            return { kind: 'reel', obj: rl, text: tag + ' Thread ' + rl.label };
          }
        }
      }
      if (rm.puzzle && rm.puzzle.kind === 'cinema_lever' && !this.save.puzzles.cinemaShortcut &&
          KP.dist(px, py, rm.puzzle.x, rm.puzzle.y - 12) < 44) {
        return { kind: 'cinema_lever', text: tag + ' Unlock Foyer Shortcut Hatch' };
      }
      if (rm.recordCabinets && !this.save.puzzles.recordsIndexSolved) {
        for (var rc = 0; rc < rm.recordCabinets.length; rc++) {
          var cab = rm.recordCabinets[rc];
          if (KP.dist(px, py, cab.x, cab.y - 20) < 42) {
            return { kind: 'cabinet', obj: cab, text: tag + ' File ' + cab.label };
          }
        }
      }
      if (rm.puzzle && rm.puzzle.kind === 'records_lever' && !this.save.puzzles.recordsShortcut &&
          KP.dist(px, py, rm.puzzle.x, rm.puzzle.y - 12) < 44) {
        return { kind: 'records_lever', text: tag + ' Unlock Counter Shortcut Hatch' };
      }
      if (rm.trainChains && !this.save.puzzles.trainChainSolved) {
        for (var tc = 0; tc < rm.trainChains.length; tc++) {
          var ch = rm.trainChains[tc];
          if (KP.dist(px, py, ch.x, ch.y - 38) < 42) {
            return { kind: 'chain', obj: ch, text: tag + ' Pull ' + ch.label };
          }
        }
      }
      if (rm.baoliValves && !this.save.puzzles.baoliSolved) {
        for (var v = 0; v < rm.baoliValves.length; v++) {
          var bv = rm.baoliValves[v];
          if (KP.dist(px, py, bv.x, bv.y - 14) < 38) {
            return { kind: 'valve', obj: bv, text: tag + ' Valve ' + bv.label + ' (' + bv.id + ')' };
          }
        }
      }
      if (rm.diyaMirrors && !this.save.puzzles.diyaSolved) {
        for (var m = 0; m < rm.diyaMirrors.length; m++) {
          var dm = rm.diyaMirrors[m];
          if (KP.dist(px, py, dm.x, dm.y - 18) < 40) {
            return { kind: 'mirror', obj: dm, text: tag + ' Rotate Brass Mirror #' + (dm.idx + 1) };
          }
        }
      }
      for (var d = 0; d < rm.doors.length; d++) {
        var dr = rm.doors[d];
        if (KP.dist(px, py, dr.x + dr.w / 2, dr.y + dr.h / 2) < 48) {
          return { kind: 'door', obj: dr, text: tag + ' ' + dr.label };
        }
      }
      return null;
    },

    handleInteract: function (hit) {
      if (!hit) return;
      var save = this.save;
      var self = this;

      if (hit.kind === 'tapri') {
        this.menuIdx = 0;
        this.mode = 'tapri';
        KP.audio.playMenuMove();
      } else if (hit.kind === 'npc') {
        var npcId = hit.obj.id;
        var dlg = KP.getNpcDialogue(npcId, save);
        if (npcId === 'chaiwala') save.flags.metChaiwala = true;
        if (npcId === 'engineer') save.flags.metEngineer = true;
        if (npcId === 'auntie') save.flags.metAuntie = true;
        if (npcId === 'station_master') save.flags.metStationMaster = true;
        if (npcId === 'babu_sharma') save.flags.metBabuSharma = true;
        if (npcId === 'projectionist') save.flags.metProjectionist = true;
        this.startDialogue(dlg);
      } else if (hit.kind === 'bell') {
        this.ringBell();
      } else if (hit.kind === 'pickup') {
        var pk = hit.obj;
        if (pk.kind === 'totka') {
          if (save.foundTotkas.indexOf(pk.totkaId) < 0) {
            save.foundTotkas.push(pk.totkaId);
            if (save.equippedTotkas.length < 3) save.equippedTotkas.push(pk.totkaId);
          }
          this.showBanner('FOUND TOTKA: ' + pk.label + '!');
        } else if (pk.kind === 'karma') {
          if (pk.flag) save.flags[pk.flag] = true;
          else save.flags.secretCoupon = true;
          this.addKarma(pk.amount);
          this.showBanner('FOUND ' + pk.label + '!');
        } else if (pk.kind === 'quest' && pk.questId === 'berthPass') {
          save.flags.berthPassFound = true;
          if (!save.quests) save.quests = { ticketLedger: 0, form16a: 0 };
          save.quests.ticketLedger = 2;
          this.showBanner('FOUND STAMPED BERTH PASS! RETURN TO RAO');
        } else if (pk.kind === 'quest' && pk.questId === 'form16a') {
          save.flags.form16aFound = true;
          if (!save.quests) save.quests = { ticketLedger: 0, form16a: 0, intervalReel: 0 };
          save.quests.form16a = 2;
          this.showBanner('FOUND FORM 16A! RETURN TO BABU SHARMA');
        } else if (pk.kind === 'quest' && pk.questId === 'intervalReel') {
          save.flags.intervalReelFound = true;
          if (!save.quests) save.quests = { ticketLedger: 0, form16a: 0, intervalReel: 0 };
          save.quests.intervalReel = 2;
          this.showBanner('FOUND 35MM REEL! RETURN TO USTAD');
        }
        KP.audio.playUpgrade();
        this.room.pickups = this.room.pickups.filter(function (x) { return x.id !== pk.id; });
        KP.persistSave(save);
      } else if (hit.kind === 'rangoli') {
        this.startRangoli();
      } else if (hit.kind === 'lever') {
        save.puzzles.sarkariLeverUsed = true;
        save.puzzles.sarkariStamped = true;
        this.triggerAgingMontage(30, 'AUDIT BACKDATED — +30 YEARS!', function () {
          self.loadRoom('sarkari:lobby', self.player.x, self.player.y);
          self.mode = 'play';
        });
      } else if (hit.kind === 'cinema_lever') {
        save.puzzles.cinemaShortcut = true;
        for (var cdl = 0; cdl < (this.room.doors || []).length; cdl++) {
          if (this.room.doors[cdl].to === 'cinema:lobby') {
            this.room.doors[cdl].locked = false;
            this.room.doors[cdl].label = '← FOYER';
          }
        }
        KP.audio.playUpgrade();
        this.showBanner('SHORTCUT HATCH TO CINEMA FOYER OPEN!');
        KP.persistSave(save);
      } else if (hit.kind === 'reel') {
        var rl = hit.obj;
        if (!save.puzzles.cinemaReelOrder) save.puzzles.cinemaReelOrder = [];
        var rlOrder = save.puzzles.cinemaReelOrder;
        var rlExp = [1, 2, 3]; // PART 1 -> INTERVAL -> CLIMAX!
        KP.audio.playBell([392, 523, 659][rl.id - 1]);
        if (rl.id === rlExp[rlOrder.length]) {
          rlOrder.push(rl.id);
          KP.combat.addPop(this, rl.x, rl.y - 46, 'LOADED! ' + rlOrder.length + '/3', '#75fff2', 1.0);
          if (rlOrder.length === 3) {
            save.puzzles.cinemaReelSolved = true;
            this.addKarma(130);
            KP.audio.playUpgrade();
            this.showBanner('REELS SYNCED! SCREEN OPEN & INTERVAL SAMOSA!');
            for (var sdC = 0; sdC < this.room.doors.length; sdC++) {
              if (this.room.doors[sdC].to === 'cinema:screen') {
                this.room.doors[sdC].locked = false;
                this.room.doors[sdC].label = 'MAIN SCREEN →';
              }
            }
            if (save.foundTotkas.indexOf('samosa_amulet') < 0) {
              this.room.pickups = this.room.pickups || [];
              if (!this.room.pickups.some(function (x) { return x.id === 'totka_samosa'; })) {
                this.room.pickups.push({ id: 'totka_samosa', kind: 'totka', totkaId: 'samosa_amulet', x: 470, y: 178, label: 'INTERVAL SAMOSA' });
              }
            }
          }
        } else {
          save.puzzles.cinemaReelOrder = [];
          KP.audio.playPuzzleTick(false);
          KP.combat.addPop(this, rl.x, rl.y - 46, 'JAMMED! (PART 1→INT→CLIMAX)', '#ff6b6b', 0.85);
        }
        KP.persistSave(save);
      } else if (hit.kind === 'records_lever') {
        save.puzzles.recordsShortcut = true;
        for (var rdL = 0; rdL < (this.room.doors || []).length; rdL++) {
          if (this.room.doors[rdL].to === 'records:counter') {
            this.room.doors[rdL].locked = false;
            this.room.doors[rdL].label = '← COUNTER';
          }
        }
        KP.audio.playUpgrade();
        this.showBanner('SHORTCUT HATCH TO RTI COUNTER #07 OPEN!');
        KP.persistSave(save);
      } else if (hit.kind === 'cabinet') {
        var cab = hit.obj;
        if (!save.puzzles.recordsIndexOrder) save.puzzles.recordsIndexOrder = [];
        var rOrder = save.puzzles.recordsIndexOrder;
        var rExp = [1, 2, 3]; // 1950 -> 1991 -> 2026!
        KP.audio.playBell([392, 523, 659][cab.id - 1]);
        if (cab.id === rExp[rOrder.length]) {
          rOrder.push(cab.id);
          KP.combat.addPop(this, cab.x, cab.y - 46, 'FILED! ' + rOrder.length + '/3', '#75fff2', 1.0);
          if (rOrder.length === 3) {
            save.puzzles.recordsIndexSolved = true;
            this.addKarma(120);
            KP.audio.playUpgrade();
            this.showBanner('INDEX 1950→1991→2026 FILED! VAULT OPEN & CARBON COPY!');
            for (var vd = 0; vd < this.room.doors.length; vd++) {
              if (this.room.doors[vd].to === 'records:vault') {
                this.room.doors[vd].locked = false;
                this.room.doors[vd].label = 'TWIN VAULT →';
              }
            }
            if (save.foundTotkas.indexOf('carbon_copy') < 0) {
              this.room.pickups = this.room.pickups || [];
              if (!this.room.pickups.some(function (x) { return x.id === 'totka_carbon'; })) {
                this.room.pickups.push({ id: 'totka_carbon', kind: 'totka', totkaId: 'carbon_copy', x: 470, y: 178, label: 'CARBON COPY' });
              }
            }
          }
        } else {
          save.puzzles.recordsIndexOrder = [];
          KP.audio.playPuzzleTick(false);
          KP.combat.addPop(this, cab.x, cab.y - 46, 'MISFILED! (1950→1991→2026)', '#ff6b6b', 0.85);
        }
        KP.persistSave(save);
      } else if (hit.kind === 'chain') {
        var ch = hit.obj;
        if (!save.puzzles.trainChainOrder) save.puzzles.trainChainOrder = [];
        var cOrder = save.puzzles.trainChainOrder;
        var cExp = [3, 1, 2]; // 3 -> 1 -> 2!
        KP.audio.playBell([392, 523, 659][ch.id - 1]);
        if (ch.id === cExp[cOrder.length]) {
          cOrder.push(ch.id);
          KP.combat.addPop(this, ch.x, ch.y - 68, 'CLICK! ' + cOrder.length + '/3', '#75fff2', 1.0);
          if (cOrder.length === 3) {
            save.puzzles.trainChainSolved = true;
            this.addKarma(110);
            KP.audio.playUpgrade();
            this.showBanner("CHAINS RELEASED! ROOF OPEN & GUARD'S WHISTLE!");
            for (var cd = 0; cd < this.room.doors.length; cd++) {
              if (this.room.doors[cd].to === 'train:roof') {
                this.room.doors[cd].locked = false;
                this.room.doors[cd].label = 'ROOF HATCH →';
              }
            }
            if (save.foundTotkas.indexOf('brass_whistle') < 0) {
              this.room.pickups = this.room.pickups || [];
              if (!this.room.pickups.some(function (x) { return x.id === 'totka_whistle'; })) {
                this.room.pickups.push({ id: 'totka_whistle', kind: 'totka', totkaId: 'brass_whistle', x: 470, y: 178, label: "GUARD'S WHISTLE" });
              }
            }
          }
        } else {
          save.puzzles.trainChainOrder = [];
          KP.audio.playPuzzleTick(false);
          KP.combat.addPop(this, ch.x, ch.y - 68, 'RESET (TRY 3 → 1 → 2)', '#ff6b6b', 0.85);
        }
        KP.persistSave(save);
      } else if (hit.kind === 'valve') {
        var bv = hit.obj;
        KP.audio.playBell(bv.tone);
        var order = save.puzzles.baoliOrder;
        var expected = [2, 1, 3]; // HIGH -> MID -> LOW
        if (bv.id === expected[order.length]) {
          order.push(bv.id);
          // Drain water visibly in-place without respawning defeated enemies!
          this.room.waterY = save.age >= 70 ? 298 : (264 + order.length * 10);
          KP.combat.addPop(this, bv.x, bv.y - 30, 'CLICK! ' + order.length + '/3', '#75fff2', 1.0);
          if (order.length === 3) {
            save.puzzles.baoliSolved = true;
            this.room.waterY = save.age >= 70 ? 298 : 296;
            this.addKarma(90);
            KP.audio.playUpgrade();
            this.showBanner('BAOLI DRAINED! NIMBU-MIRCHI REVEALED!');
            if (save.foundTotkas.indexOf('nimbu_mirchi') < 0) {
              this.room.pickups = this.room.pickups || [];
              if (!this.room.pickups.some(function (x) { return x.id === 'totka_nimbu'; })) {
                this.room.pickups.push({ id: 'totka_nimbu', kind: 'totka', totkaId: 'nimbu_mirchi', x: 370, y: 274, label: 'NIMBU-MIRCHI' });
              }
            }
          }
        } else {
          save.puzzles.baoliOrder = [];
          this.room.waterY = save.age >= 70 ? 298 : 264;
          KP.audio.playPuzzleTick(false);
          KP.combat.addPop(this, bv.x, bv.y - 30, 'RESET (TRY HIGH→MID→LOW)', '#ff6b6b', 0.85);
        }
        KP.persistSave(save);
      } else if (hit.kind === 'mirror') {
        var dm = hit.obj;
        save.puzzles.diyaAngles[dm.idx] = (save.puzzles.diyaAngles[dm.idx] + 1) % 4;
        KP.audio.playPuzzleTick(save.puzzles.diyaAngles[dm.idx] === 0);
        var allZero = save.puzzles.diyaAngles.every(function (a) { return a === 0; });
        if (allZero) {
          save.puzzles.diyaSolved = true;
          this.addKarma(90);
          KP.audio.playBell(784);
          this.showBanner('4 DIYA LAMPS LIT! VAULT OPEN!');
          // Unlock door in-place without respawning enemies
          for (var di = 0; di < this.room.doors.length; di++) {
            if (this.room.doors[di].to === 'stepwell:chappali') {
              this.room.doors[di].locked = false;
              this.room.doors[di].label = 'VAULT →';
            }
          }
        }
        KP.persistSave(save);
      } else if (hit.kind === 'door') {
        var dr = hit.obj;
        if (dr.bossLock && !save.bossesDefeated[dr.bossLock] && this.boss) {
          this.showBanner('DEFEAT ' + KP.BOSS_NAMES[dr.bossLock] + ' FIRST!');
          KP.audio.playPuzzleTick(false);
          return;
        }
        if (dr.reqBosses) {
          var missing = dr.reqBosses.filter(function (b) { return !save.bossesDefeated[b]; });
          if (missing.length > 0) {
            this.startDialogue({
              lines: [
                { who: 'pa', name: 'ROOF GATE SEAL', tone: 540, text: 'Access denied! Missing zonal stamps: ' + missing.join(' & ').toUpperCase() + '. Clear Sarkari & Stepwell bosses first.' }
              ]
            });
            return;
          }
        }
        if (dr.sarkariDoor && dr.locked) {
          this.startDialogue({
            lines: [
              { who: 'pa', name: 'SARKARI DOOR', tone: 500, text: 'File processing time: 30 YEARS. Current age: ' + save.age + ' yrs. Pull Tatkal +10y at a Tapri, die 3x, or pull the Audit Lever on the upper shelf!' }
            ]
          });
          return;
        }
        if (dr.secretAuditDoor && dr.locked) {
          this.startDialogue({
            lines: [
              { who: 'pa', name: 'SEALED AUDIT CHAMBER', tone: 480, text: 'Access sealed until PRALAYA (100+ YRS). Current age: ' + save.age + ' yrs. Reach 100 yrs via Tapri Tatkal (+10y) or deaths to confront the secret Pralaya Auditor.' }
            ]
          });
          return;
        }
        if (dr.locked) {
          this.showBanner('LOCKED: ' + dr.label);
          KP.audio.playPuzzleTick(false);
          return;
        }
        this.loadRoom(dr.to, dr.tx, dr.ty);
      }
    },

    startRangoli: function () {
      var makeSeq = function (len) {
        var arr = [];
        for (var i = 0; i < len; i++) arr.push(Math.floor(Math.random() * 4));
        return arr;
      };
      this.rangoli = {
        round: 0,
        seq: makeSeq(3),
        input: [],
        showing: true,
        showIdx: 0,
        timer: 0.45,
        lit: -1,
        litTimer: 0
      };
      this.mode = 'rangoli';
      KP.input.clearBuffers();
    },

    updateRangoli: function (dt) {
      var rg = this.rangoli;
      var inp = KP.input;
      if (inp.pressed('pause')) {
        this.mode = 'play';
        return;
      }
      if (!rg.showing && rg.litTimer > 0) {
        rg.litTimer -= dt;
        if (rg.litTimer <= 0) rg.lit = -1;
      }
      if (rg.showing) {
        rg.timer -= dt;
        if (rg.timer <= 0) {
          if (rg.lit >= 0) {
            rg.lit = -1;
            rg.timer = 0.2;
          } else if (rg.showIdx < rg.seq.length) {
            rg.lit = rg.seq[rg.showIdx++];
            KP.audio.playBell([523, 587, 659, 784][rg.lit]);
            rg.timer = 0.4;
          } else {
            rg.showing = false;
          }
        }
        return;
      }

      var pick = -1;
      if (inp.pressed('up')) pick = 0;
      else if (inp.pressed('right')) pick = 1;
      else if (inp.pressed('down')) pick = 2;
      else if (inp.pressed('left')) pick = 3;
      if (pick >= 0) this.handleRangoliInput(pick);
    },

    updateDialogue: function (dt) {
      var dlg = this.dialogue;
      var line = dlg.lines[dlg.index];
      var inp = KP.input;
      var fast = inp.held.attack || inp.held.interact || inp.held.jump;
      var speed = fast ? 110 : 32;

      if (dlg.shown < line.text.length) {
        var prev = Math.floor(dlg.shown);
        dlg.shown = Math.min(line.text.length, dlg.shown + speed * dt);
        var cur = Math.floor(dlg.shown);
        if (cur > prev && cur % 2 === 0 && line.text[cur - 1] !== ' ') {
          KP.audio.playBlip(line.tone);
        }
        return;
      }

      if (line.choices && line.choices.length) {
        if (inp.pressed('left') || inp.pressed('up')) {
          dlg.choiceIdx = (dlg.choiceIdx - 1 + line.choices.length) % line.choices.length;
          KP.audio.playMenuMove();
        }
        if (inp.pressed('right') || inp.pressed('down')) {
          dlg.choiceIdx = (dlg.choiceIdx + 1) % line.choices.length;
          KP.audio.playMenuMove();
        }
      }

      if (inp.pressed('interact') || inp.pressed('confirm') || inp.pressed('attack') || inp.pressed('jump')) {
        this.advanceDialogueTap();
      }
    },

    updateTapriMenu: function () {
      var inp = KP.input;
      if (inp.pressed('pause')) { this.mode = 'play'; KP.input.clearBuffers(); return; }
      if (inp.pressed('up')) { this.menuIdx = (this.menuIdx + 2) % 3; KP.audio.playMenuMove(); }
      if (inp.pressed('down')) { this.menuIdx = (this.menuIdx + 1) % 3; KP.audio.playMenuMove(); }
      if (inp.pressed('interact') || inp.pressed('confirm') || inp.pressed('jump')) {
        this.executeTapriOption(this.menuIdx);
        KP.input.clearBuffers();
      }
    },

    updateShop: function () {
      var inp = KP.input;
      if (inp.pressed('pause') || inp.pressed('parry')) { this.mode = 'play'; KP.input.clearBuffers(); return; }
      if (inp.pressed('left') || inp.pressed('right')) {
        this.shopTab = 1 - this.shopTab;
        this.menuIdx = 0;
        KP.audio.playMenuMove();
      }
      var maxLen = this.shopTab === 0 ? KP.SKILLS.length : KP.TOTKAS.length;
      if (inp.pressed('up')) { this.menuIdx = (this.menuIdx + maxLen - 1) % maxLen; KP.audio.playMenuMove(); }
      if (inp.pressed('down')) { this.menuIdx = (this.menuIdx + 1) % maxLen; KP.audio.playMenuMove(); }
      if (inp.pressed('interact') || inp.pressed('confirm') || inp.pressed('jump')) {
        this.buySelectedShopItem();
      }
    },

    updatePause: function () {
      var inp = KP.input;
      var save = this.save;
      var items = 7;
      if (inp.pressed('pause')) {
        this.resumeFromPause();
        return;
      }
      if (inp.pressed('up')) { this.menuIdx = (this.menuIdx + items - 1) % items; this.resetArmed = false; KP.audio.playMenuMove(); }
      if (inp.pressed('down')) { this.menuIdx = (this.menuIdx + 1) % items; this.resetArmed = false; KP.audio.playMenuMove(); }

      if (this.menuIdx === 1) {
        if (inp.pressed('right')) { save.assists.parryWindowMult = Math.min(2.0, +(save.assists.parryWindowMult + 0.2).toFixed(1)); KP.audio.playMenuMove(); KP.persistSave(save); if (KP.domUI) KP.domUI.syncPauseSliders(); }
        if (inp.pressed('left')) { save.assists.parryWindowMult = Math.max(1.0, +(save.assists.parryWindowMult - 0.2).toFixed(1)); KP.audio.playMenuMove(); KP.persistSave(save); if (KP.domUI) KP.domUI.syncPauseSliders(); }
      } else if (this.menuIdx === 2) {
        if (inp.pressed('right')) { save.assists.damageTakenMult = Math.min(1.0, +(save.assists.damageTakenMult + 0.1).toFixed(1)); KP.audio.playMenuMove(); KP.persistSave(save); if (KP.domUI) KP.domUI.syncPauseSliders(); }
        if (inp.pressed('left')) { save.assists.damageTakenMult = Math.max(0.3, +(save.assists.damageTakenMult - 0.1).toFixed(1)); KP.audio.playMenuMove(); KP.persistSave(save); if (KP.domUI) KP.domUI.syncPauseSliders(); }
      }

      if (inp.pressed('interact') || inp.pressed('confirm') || inp.pressed('jump')) {
        if (this.menuIdx === 0) {
          this.resumeFromPause();
        } else if (this.menuIdx === 3) {
          this.showPadDebug = !this.showPadDebug;
          KP.audio.playMenuMove();
        } else if (this.menuIdx === 4) {
          save.muted = KP.audio.toggleMute();
          KP.persistSave(save);
        } else if (this.menuIdx === 5) {
          if (!this.resetArmed) {
            this.resetArmed = true;
            KP.audio.playPuzzleTick(false);
          } else {
            this.hardResetState();
          }
        } else if (this.menuIdx === 6) {
          this.dialogue = null;
          this.blurPaused = false;
          this.mode = 'title';
          KP.input.clearBuffers();
          KP.audio.setPaused(false);
        }
      }
    },

    update: function (dt) {
      // Pause ALL simulation while the portrait rotate prompt is covering the screen!
      if (KP.domUI && KP.domUI.isRotateBlocking && KP.domUI.isRotateBlocking()) {
        if (!this._rotatePaused) {
          this._rotatePaused = true;
          KP.input.clearAll();
          KP.audio.setPaused(true);
        }
        return;
      } else if (this._rotatePaused) {
        this._rotatePaused = false;
        if (this.mode !== 'pause') KP.audio.setPaused(false);
      }

      this.time += dt;
      KP.input.update(dt, this.hitstop > 0);
      if (KP.touch) KP.touch.update(dt);
      if (KP.input.pressed('mute')) {
        this.save.muted = KP.audio.toggleMute();
        KP.persistSave(this.save);
      }

      if (this.bannerTimer > 0 && this.mode !== 'pause') this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bellTimer > 0 && this.mode !== 'pause') this.bellTimer = Math.max(0, this.bellTimer - dt);

      if (this.mode === 'title') {
        KP.audio.setPaused(false);
        if (KP.input.pressed('confirm') || KP.input.pressed('jump') || KP.input.pressed('interact') || KP.input.pressed('attack')) {
          this.startGameFromTitle();
        }
        return;
      }

      if (this.mode === 'montage') {
        this.montage.timer -= dt;
        if (this.montage.timer <= 0 || (this.montage.timer < 2.2 && (KP.input.pressed('confirm') || KP.input.pressed('interact')))) {
          var fn = this.montage.after;
          this.montage = null;
          if (fn) fn();
          else this.mode = 'play';
        }
        return;
      }

      if (this.mode === 'cutscene' && KP.cutscene) { KP.cutscene.update(dt); return; }
      if (this.mode === 'dialogue') { this.updateDialogue(dt); return; }
      if (this.mode === 'tapri') { this.updateTapriMenu(); return; }
      if (this.mode === 'shop') { this.updateShop(); return; }
      if (this.mode === 'rangoli') { this.updateRangoli(dt); return; }
      if (this.mode === 'map') {
        if (KP.input.pressed('map') || KP.input.pressed('pause')) {
          this.mode = 'play';
          KP.input.clearBuffers();
        }
        return;
      }
      if (this.mode === 'pause') { this.updatePause(); return; }
      if (this.mode === 'ending') {
        if (this.endingGuard > 0) {
          this.endingGuard = Math.max(0, this.endingGuard - dt);
        } else if (KP.input.pressed('confirm')) {
          // Requires explicit confirm (NOT bare Space/jump) + double-confirm to wipe save!
          if (!this.endingResetArmed) {
            this.endingResetArmed = true;
            KP.audio.playPuzzleTick(false);
          } else {
            this.hardResetState();
          }
        }
        return;
      }

      // Active gameplay mode
      if (this.bossRush && this.bossRush.active) this.bossRush.timer += dt;
      if (KP.input.pressed('map')) {
        this.openMap();
        return;
      }
      if (KP.input.pressed('pause')) {
        this.prevMode = 'play';
        this.mode = 'pause';
        this.blurPaused = false;
        this.menuIdx = 0;
        this.resetArmed = false;
        KP.audio.setPaused(true);
        return;
      }

      KP.audio.update(dt, this.room.area, this.save.age, !!(this.boss && !this.boss.dead));

      // Fixed-timestep screen shake offset (identical speed on 60Hz, 120Hz, 144Hz!)
      if (this.shake > 0.2) {
        this.shakeX = Math.round((Math.random() - 0.5) * this.shake * 2);
        this.shakeY = Math.round((Math.random() - 0.5) * this.shake * 2);
        this.shake = Math.max(0, this.shake - dt * 24);
      } else {
        this.shake = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }

      if (this.hitstop > 0) {
        this.hitstop = Math.max(0, this.hitstop - dt);
        return;
      }

      KP.combat.updatePlayer(this, dt, this.room);
      KP.combat.updateEnemies(this, dt, this.room);
      KP.combat.updateBoss(this, dt);
      KP.combat.updateProjectiles(this, dt, this.room);

      // Particles
      for (var i = this.particles.length - 1; i >= 0; i--) {
        var pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.grav) pt.vy += 580 * dt;
        if (pt.y > 300) { pt.y = 300; pt.vy *= -0.35; pt.vx *= 0.65; }
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      // Comic popups
      for (var j = this.popups.length - 1; j >= 0; j--) {
        var pop = this.popups[j];
        pop.y += pop.vy * dt;
        pop.vy *= 0.92;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(j, 1);
      }

      // Giant rubber stamps
      for (var st = this.stamps.length - 1; st >= 0; st--) {
        this.stamps[st].life -= dt;
        if (this.stamps[st].life <= 0) this.stamps.splice(st, 1);
      }

      // Pixel-art VFX strips (fx_death flame bursts, etc.)
      for (var fx = this.fxAnims.length - 1; fx >= 0; fx--) {
        this.fxAnims[fx].animTime += dt;
        if (this.fxAnims[fx].animTime >= this.fxAnims[fx].dur) this.fxAnims.splice(fx, 1);
      }

      // Camera smooth follow
      this.prevCamX = this.camX;
      var targetCam = KP.clamp(this.player.x + this.player.w / 2 - KP.W / 2, 0, Math.max(0, this.room.width - KP.W));
      this.camX = KP.lerp(this.camX, targetCam, 0.14);

      // Context prompt & interact trigger
      var hit = this.findInteractPrompt();
      this.promptText = hit ? hit.text : '';
      if (hit && KP.input.consumeBuffer('interact')) {
        this.handleInteract(hit);
      }
    },

    render: function () {
      var ctx = this.ctx;
      if (this.canvas && this.canvas.style) {
        this.canvas.style.cursor = this.mode === 'play' ? 'crosshair' : 'default';
      }
      if (ctx) {
        ctx.setTransform(this.canvas.width / KP.W, 0, 0, this.canvas.height / KP.H, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }
      var alpha = KP.clamp(this.acc / KP.FIXED_DT, 0, 1);
      var pal = KP.getPalette(this.room.area, this.save.age);

      if (this.mode === 'cutscene' && KP.cutscene) {
        KP.cutscene.render(ctx);
        if (KP.domUI) KP.domUI.render();
        return;
      }

      if (this.mode === 'title') {
        KP.ui.drawTitle(ctx, this.time, this.save);
        if (KP.domUI) KP.domUI.render();
        return;
      }

      var rCamX = KP.lerp(this.prevCamX, this.camX, alpha);
      ctx.save();
      if (this.shakeX || this.shakeY) {
        ctx.translate(this.shakeX, this.shakeY);
      }

      KP.world.drawBackground(ctx, this.room, rCamX, this.time, this.save.age, pal);
      KP.world.drawRoom(ctx, this.room, rCamX, this.time, this.save, pal, this);

      // World-space entities (interpolated positions for smooth 120/144Hz motion!)
      ctx.save();
      ctx.translate(-Math.round(rCamX), 0);

      for (var i = 0; i < this.enemies.length; i++) {
        if (!this.enemies[i].dead) {
          var en = this.enemies[i];
          var origEx = en.x, origEy = en.y;
          if (en.prevX !== undefined) {
            en.x = KP.lerp(en.prevX, en.x, alpha);
            en.y = KP.lerp(en.prevY, en.y, alpha);
          }
          KP.sprites.drawEnemy(ctx, en, this.time, this.save.age);
          en.x = origEx; en.y = origEy;
        }
      }
      if (this.boss && !this.boss.dead) {
        // Boss arena visual overlays (tether ribbon, gaze cone, token queue slips!)
        if (this.boss.bossId === 'exam_invigilator' && !this.boss.lookingAway && this.boss.state !== 'stagger') {
          var gcx = Math.round(this.boss.x + this.boss.w / 2);
          var gcy = Math.round(this.boss.y + 18);
          var gx2 = gcx + this.boss.facing * (this.boss.gazeRange || 230);
          ctx.save();
          ctx.fillStyle = 'rgba(255, 224, 122, 0.22)';
          ctx.beginPath(); ctx.moveTo(gcx, gcy); ctx.lineTo(gx2, gcy - 36); ctx.lineTo(gx2, 300); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255, 224, 122, 0.55)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.restore();
        }
        if (this.boss.bossId === 'notary_twins' && this.boss2 && !this.boss2.dead) {
          ctx.save();
          ctx.strokeStyle = (this.boss.downed || this.boss2.downed) ? '#ffe082' : '#c8282b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(Math.round(this.boss.x + this.boss.w / 2), Math.round(this.boss.y + 38));
          ctx.lineTo(Math.round(this.boss2.x + this.boss2.w / 2), Math.round(this.boss2.y + 38));
          ctx.stroke();
          ctx.restore();
        }
        var origBx = this.boss.x, origBy = this.boss.y;
        if (this.boss.prevX !== undefined) {
          this.boss.x = KP.lerp(this.boss.prevX, this.boss.x, alpha);
          this.boss.y = KP.lerp(this.boss.prevY, this.boss.y, alpha);
        }
        KP.sprites.drawBoss(ctx, this.boss, this.time, this.save.age);
        this.boss.x = origBx; this.boss.y = origBy;

        // Draw Token Queue Serpent ghost slips!
        if (this.boss.bossId === 'token_serpent' && !this.boss.queueBroken && this.boss.queueTokens) {
          for (var qd = 0; qd < this.boss.queueTokens.length; qd++) {
            var qtok = this.boss.queueTokens[qd];
            if (qtok.broken) continue;
            var isTarget = qtok.num === this.boss.targetToken;
            var qx = Math.round(qtok.x - qtok.w / 2);
            var qy = Math.round(qtok.y - qtok.h / 2);
            ctx.fillStyle = qtok.hitFlash > 0 ? '#ff684a' : (isTarget ? '#efe2c6' : 'rgba(54, 78, 86, 0.88)');
            ctx.fillRect(qx, qy, qtok.w, qtok.h);
            ctx.strokeStyle = isTarget ? '#c8282b' : '#c9953b';
            ctx.lineWidth = isTarget ? 2 : 1;
            ctx.strokeRect(qx, qy, qtok.w, qtok.h);
            ctx.fillStyle = isTarget ? '#c8282b' : '#efe2c6';
            ctx.font = 'bold 11px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('#' + qtok.num, Math.round(qtok.x), Math.round(qtok.y + 4));
          }
        }
      }
      if (this.boss2 && !this.boss2.dead) {
        var origB2x = this.boss2.x, origB2y = this.boss2.y;
        if (this.boss2.prevX !== undefined) {
          this.boss2.x = KP.lerp(this.boss2.prevX, this.boss2.x, alpha);
          this.boss2.y = KP.lerp(this.boss2.prevY, this.boss2.y, alpha);
        }
        KP.sprites.drawBoss(ctx, this.boss2, this.time, this.save.age);
        this.boss2.x = origB2x; this.boss2.y = origB2y;
      }

      var origPx = this.player.x, origPy = this.player.y;
      if (this.player.prevX !== undefined) {
        this.player.x = KP.lerp(this.player.prevX, this.player.x, alpha);
        this.player.y = KP.lerp(this.player.prevY, this.player.y, alpha);
      }
      KP.sprites.drawPlayer(ctx, this.player, this.time);
      // Pralaya Auditor: Backdated Ink Debt pips hovering above Jhingur!
      if ((this.player.inkDebt || 0) > 0) {
        var dx0 = Math.round(this.player.x + this.player.w / 2 - (this.player.inkDebt * 9) / 2);
        for (var idb = 0; idb < this.player.inkDebt; idb++) {
          ctx.fillStyle = '#c8282b'; ctx.fillRect(dx0 + idb * 9, Math.round(this.player.y - 16), 7, 7);
          ctx.fillStyle = '#efe2c6'; ctx.fillRect(dx0 + idb * 9 + 2, Math.round(this.player.y - 14), 3, 3);
        }
      }
      this.player.x = origPx; this.player.y = origPy;

      // Projectiles (hand-inked silhouettes instead of plain rectangles!)
      for (var pr = 0; pr < this.projectiles.length; pr++) {
        var proj = this.projectiles[pr];
        ctx.save();
        ctx.translate(Math.round(proj.x + proj.w / 2), Math.round(proj.y + proj.h / 2));
        ctx.strokeStyle = KP.PAL.INK;
        ctx.lineWidth = 1.6;
        if (proj.kind === 'chappal') {
          ctx.rotate(this.time * 12);
          ctx.fillStyle = proj.fromEnemy ? KP.PAL.RUST : KP.PAL.BRASS_LT;
          ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = KP.PAL.PAPER; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(-2, -3); ctx.lineTo(3, 0); ctx.lineTo(-2, 3); ctx.stroke();
        } else if (proj.kind === 'feather') {
          ctx.fillStyle = proj.fromEnemy ? '#281e24' : KP.PAL.PAPER;
          ctx.beginPath(); ctx.ellipse(0, 0, 9, 3, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (proj.kind === 'shock') {
          ctx.fillStyle = KP.PAL.VERM;
          ctx.beginPath(); ctx.moveTo(-12, 12); ctx.quadraticCurveTo(0, -18, 12, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (proj.kind === 'spark') {
          ctx.fillStyle = proj.fromEnemy ? '#75fff2' : '#ffe082';
          ctx.fillRect(-7, -3, 14, 6);
          ctx.fillRect(-3, -6, 6, 12);
        } else if (proj.kind === 'brick' || proj.kind === 'rubble') {
          ctx.fillStyle = proj.kind === 'brick' ? '#9c3e2c' : '#6e5e4d';
          ctx.fillRect(-proj.w / 2, -proj.h / 2, proj.w, proj.h); ctx.strokeRect(-proj.w / 2, -proj.h / 2, proj.w, proj.h);
        } else if (proj.kind === 'chalk') {
          ctx.fillStyle = proj.fromEnemy ? '#efe2c6' : '#75fff2';
          ctx.fillRect(-6, -2, 12, 4); ctx.strokeRect(-6, -2, 12, 4);
        } else if (proj.kind === 'debt') {
          ctx.fillStyle = proj.fromEnemy ? '#c8282b' : '#75fff2';
          ctx.fillRect(-7, -7, 14, 14); ctx.strokeStyle = '#efe2c6'; ctx.strokeRect(-7, -7, 14, 14);
        } else {
          ctx.fillStyle = proj.fromEnemy ? KP.PAL.BRASS : KP.PAL.PAPER;
          ctx.fillRect(-proj.w / 2, -proj.h / 2, proj.w, proj.h); ctx.strokeRect(-proj.w / 2, -proj.h / 2, proj.w, proj.h);
        }
        ctx.restore();
      }

      // Ink/blood droplets & gibs (crisp square pixel droplets)
      for (var k = 0; k < this.particles.length; k++) {
        var pt = this.particles[k];
        var ps = Math.max(2, Math.round(pt.size));
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - ps / 2), Math.round(pt.y - ps / 2), ps, ps);
      }

      // Animated pixel VFX bursts (GothicVania CC0 fx_death)
      if (KP.anim) {
        for (var fxi = 0; fxi < this.fxAnims.length; fxi++) {
          var fxa = this.fxAnims[fxi];
          KP.anim.drawEntity(ctx, fxa.key, fxa, fxa.x, fxa.y, 1, fxa.scale);
        }
      }

      // Giant crimson rubber-stamp detonation decals (backed by real itch.io scanned ink wash!)
      for (var s = 0; s < this.stamps.length; s++) {
        var st = this.stamps[s];
        var sAlpha = KP.clamp(st.life / st.maxLife * 1.4, 0, 1);
        if (KP.anim) KP.anim.drawInkMark(ctx, st.x, st.y, 92, -0.25, sAlpha * 0.68);
        ctx.save();
        ctx.globalAlpha = sAlpha;
        ctx.translate(Math.round(st.x), Math.round(st.y));
        ctx.rotate(-0.18);
        ctx.strokeStyle = KP.PAL.VERM;
        ctx.lineWidth = 2.6;
        ctx.strokeRect(-44, -14, 88, 28);
        ctx.fillStyle = KP.PAL.PAPER;
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(st.text, 0, 4);
        ctx.restore();
      }

      // Hand-printed comic onomatopoeia popups ("THAK!", "TING!", "DHISHUM!")
      for (var j = 0; j < this.popups.length; j++) {
        var pop = this.popups[j];
        ctx.save();
        ctx.globalAlpha = KP.clamp(pop.life / pop.maxLife * 1.5, 0, 1);
        ctx.font = 'bold ' + Math.round(10.5 * pop.scale) + 'px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = KP.PAL.INK;
        ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
        ctx.restore();
      }

      ctx.restore(); // camera

      // Power-Cut Lineman BLACKOUT darkness veil (drawn AFTER world, BEFORE glint/spark overlay!)
      if (this.boss && !this.boss.dead && this.boss.bossId === 'power_lineman' && this.boss.blackout && this.boss.flickerTimer <= 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(4, 3, 10, 0.94)';
        ctx.fillRect(0, 0, KP.W, KP.H);
        // Emergency dim glow around Jhingur so player keeps spatial footing
        var ppx = Math.round(this.player.x + this.player.w / 2 - rCamX);
        var ppy = Math.round(this.player.y + 16);
        var pg = ctx.createRadialGradient(ppx, ppy, 8, ppx, ppy, 68);
        pg.addColorStop(0, 'rgba(242, 212, 133, 0.16)');
        pg.addColorStop(1, 'rgba(4, 3, 10, 0)');
        ctx.fillStyle = pg;
        ctx.fillRect(ppx - 72, ppy - 72, 144, 144);
        // Subtle emergency floor line & player outline so footing stays fair during blackout
        ctx.fillStyle = 'rgba(117, 255, 242, 0.14)';
        ctx.fillRect(0, 300, KP.W, 2);
        KP.sprites.drawPlayer(ctx, {
          x: this.player.x - rCamX, y: this.player.y, w: this.player.w, h: this.player.h,
          vx: this.player.vx, vy: this.player.vy, facing: this.player.facing,
          onGround: this.player.onGround, state: this.player.state,
          animKey: this.player.animKey, animTime: this.player.animTime, invuln: this.player.invuln
        }, this.time);
        // Crisp parry glint / red ! drawn BRIGHT on top of blackout so player parries by glint & sound!
        var blx = Math.round(this.boss.x + this.boss.w / 2 - rCamX + this.boss.facing * 16);
        var bly = Math.round(this.boss.y - 14);
        if (this.boss.state === 'windup') {
          KP.sprites._drawTelegraph(ctx, blx, bly, this.boss.unparryable, this.time);
        }
        // Subtle live wire headlamp dot + sparks visible in the dark!
        ctx.fillStyle = '#75fff2';
        ctx.fillRect(Math.round(this.boss.x + this.boss.w / 2 - rCamX + this.boss.facing * 8), Math.round(this.boss.y + 6), 4, 4);
        for (var spk = 0; spk < this.projectiles.length; spk++) {
          var sp = this.projectiles[spk];
          ctx.fillStyle = sp.unparryable ? '#ff4d5a' : '#75fff2';
          ctx.fillRect(Math.round(sp.x - rCamX), Math.round(sp.y), sp.w, sp.h);
        }
        ctx.restore();
      }
      ctx.restore(); // shake

      KP.ui.drawHUD(ctx, this);

      if (this.mode === 'dialogue' && this.dialogue) KP.ui.drawDialogue(ctx, this.dialogue, this.time, this.save.age);
      else if (this.mode === 'rangoli') KP.ui.drawRangoli(ctx, this);
      else if (this.mode === 'montage' && this.montage) KP.ui.drawAgingMontage(ctx, this.montage);

      if (KP.domUI) KP.domUI.render();
    },

    frame: function (ts) {
      var self = this;
      var rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (rawDt > KP.MAX_FRAME_DT) rawDt = KP.MAX_FRAME_DT;
      if (rawDt < 0) rawDt = 0;

      this.acc += rawDt;
      while (this.acc >= KP.FIXED_DT) {
        this.update(KP.FIXED_DT);
        this.acc -= KP.FIXED_DT;
      }

      this.render();
      requestAnimationFrame(function (t) { self.frame(t); });
    }
  };

  window.addEventListener('DOMContentLoaded', function () {
    Game.boot();
  });
})(window.KP);
