/* KALA PARCHA - Animated Earth -> Chills -> Crow Theft -> Rift -> Patal Transformation Cutscene */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  var SCENES = [
    { start: 0.0,  end: 4.5,  tag: 'EARTH — 6:42 PM',  text: 'Evening, Jhingur\'s 14th birthday. Sharma-ji\'s Tapri #04 by the culvert. One last cutting chai before heading home.' },
    { start: 4.5,  end: 8.2,  tag: 'EARTH — THE CHILL', text: 'He set the empty glass down and stood up — a sudden, freezing chill crawled straight up his spine.' },
    { start: 8.2,  end: 12.6, tag: 'EARTH — THE THEFT', text: 'A black crow plunged off the wire, peeled Jhingur\'s shadow off the asphalt — "Collateral for the 100-year Tapri lease!"' },
    { start: 12.6, end: 17.0, tag: 'EARTH — THE RIFT',  text: 'He bolted after it, knocking over Sharma-ji\'s steel chai-strainer. One step through the cracked culvert puddle, Earth tore open.' },
    { start: 17.0, end: 23.0, tag: 'PATAL — OTHER WORLD', text: 'Below Earth lies Patal, where unpaid debts rot into decades. His school uniform tore into rogue gear — clear Yaksha & Chappali to reclaim your shadow!' }
  ];

  var Cutscene = {
    active: false,
    time: 0,
    total: 23.0,
    lastSceneIdx: -1,
    onDone: null,

    start: function (onDone) {
      this.active = true;
      this.time = 0;
      this.lastSceneIdx = -1;
      this.onDone = onDone || null;
      KP.input.clearBuffers();
      if (KP.audio) KP.audio.playStationChime();
    },

    skip: function () {
      if (!this.active) return;
      this.active = false;
      var fn = this.onDone;
      this.onDone = null;
      if (fn) fn();
    },

    advanceScene: function () {
      if (!this.active) return;
      var idx = this.sceneIndex();
      if (idx + 1 >= SCENES.length) {
        this.skip();
      } else {
        this.time = SCENES[idx + 1].start + 0.01;
      }
    },

    sceneIndex: function () {
      for (var i = 0; i < SCENES.length; i++) {
        if (this.time < SCENES[i].end) return i;
      }
      return SCENES.length - 1;
    },

    update: function (dt) {
      if (!this.active) return;
      this.time += dt;
      var idx = this.sceneIndex();
      if (idx !== this.lastSceneIdx) {
        this.lastSceneIdx = idx;
        if (KP.audio) {
          if (idx === 1) KP.audio.playDangerFlash();      // sudden chill
          else if (idx === 2) KP.audio.playDeathGong();   // crow steals shadow
          else if (idx === 3) KP.audio.playDash();        // chase + rift tear
          else if (idx === 4) KP.audio.playBell(392);     // Patal reveal
        }
      }
      if (KP.input.pressed('pause')) {
        this.skip();
        return;
      }
      if (KP.input.pressed('interact') || KP.input.pressed('confirm') || KP.input.pressed('attack') || KP.input.pressed('jump')) {
        this.advanceScene();
        return;
      }
      if (this.time >= this.total) {
        this.skip();
      }
    },

    render: function (ctx) {
      if (!this.active) return;
      var t = this.time;
      var idx = this.sceneIndex();
      var sc = SCENES[idx];

      ctx.save();
      if (idx <= 2) {
        this._drawEarthTapri(ctx, t, idx);
      } else if (idx === 3) {
        this._drawEarthChaseRift(ctx, t - sc.start, sc.end - sc.start);
      } else {
        this._drawPatalReveal(ctx, t - sc.start, sc.end - sc.start);
      }

      // Subtle paper grain texture (loads itch.io/drop-in paper.png if present!)
      if (KP.anim) KP.anim.drawPaperGrain(ctx, KP.W, KP.H, idx === 4 ? 0.14 : 0.08);

      // Cinematic widescreen bars + handbill caption box
      ctx.fillStyle = '#120b0a';
      ctx.fillRect(0, 0, KP.W, 24);
      ctx.fillRect(0, KP.H - 66, KP.W, 66);

      ctx.strokeStyle = idx === 4 ? '#c8282b' : '#d9a44a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, KP.H - 66);
      ctx.lineTo(KP.W, KP.H - 66);
      ctx.stroke();

      // Tag badge
      ctx.fillStyle = idx === 4 ? '#c8282b' : '#283d4a';
      ctx.fillRect(20, KP.H - 80, 174, 18);
      ctx.fillStyle = '#efe2c6';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(sc.tag, 28, KP.H - 68);

      // Wrapped caption text
      ctx.fillStyle = '#efe2c6';
      ctx.font = '11px "Trebuchet MS", sans-serif';
      this._wrapText(ctx, sc.text, 22, KP.H - 44, 596, 15);

      ctx.fillStyle = '#c9953b';
      ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText((idx + 1) + '/' + SCENES.length + '  •  E / Tap: Next', KP.W - 18, KP.H - 12);
      ctx.restore();
    },

    _wrapText: function (ctx, text, x, y, maxW, lh) {
      var words = text.split(' ');
      var line = '';
      var cy = y;
      for (var i = 0; i < words.length; i++) {
        var test = line ? line + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line, x, cy);
          line = words[i];
          cy += lh;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, x, cy);
    },

    _drawEarthTapri: function (ctx, t, idx) {
      var cold = idx === 1 ? KP.clamp((t - 4.5) / 1.4, 0, 1) : (idx === 2 ? 0.65 : 0);
      // Warm Earth dusk sky shifting cold cyan when chills hit!
      var top = KP.mixColor('#2f3554', '#162530', cold);
      var mid = KP.mixColor('#a85942', '#314f5c', cold);
      var bot = KP.mixColor('#efc07b', '#6d8e94', cold);
      var g = ctx.createLinearGradient(0, 0, 0, 294);
      g.addColorStop(0, top);
      g.addColorStop(0.55, mid);
      g.addColorStop(1, bot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, KP.W, 294);

      // Soft warm sun setting behind rooftop water tank
      if (cold < 0.7) {
        ctx.fillStyle = 'rgba(255, 224, 152, ' + (0.9 - cold) + ')';
        ctx.beginPath();
        ctx.arc(470, 168, 36, 0, Math.PI * 2);
        ctx.fill();
      }

      // Earth town silhouettes (hand-inked wobbly colony rooftops, water tank, parked scooter!)
      var roofs = [
        [0, 198, 120, 96, 11],
        [150, 178, 140, 116, 22],
        [360, 190, 160, 104, 33],
        [540, 172, 110, 122, 44]
      ];
      ctx.fillStyle = KP.mixColor('#3d2b2b', '#1c262d', cold);
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 1.6;
      for (var ri = 0; ri < roofs.length; ri++) {
        var rf = roofs[ri];
        KP.ink.wobbleRectPath(ctx, rf[0], rf[1], rf[2], rf[3], rf[4], 1.5);
        ctx.fill(); ctx.stroke();
        KP.ink.hatch(ctx, rf[0] + 4, rf[1] + 6, 22, rf[3] - 10, 7, '#171110', 0.22);
      }
      // Concrete water tank on stilts (ribbed tank contour)
      KP.ink.wobbleRectPath(ctx, 425, 134, 46, 26, 55, 1.0); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(239,226,198,0.16)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(427, 142); ctx.lineTo(469, 142); ctx.moveTo(427, 151); ctx.lineTo(469, 151); ctx.stroke();
      ctx.fillStyle = KP.mixColor('#3d2b2b', '#1c262d', cold); ctx.strokeStyle = '#171110'; ctx.lineWidth = 1.6;
      ctx.fillRect(430, 160, 5, 32); ctx.strokeRect(430, 160, 5, 32);
      ctx.fillRect(461, 160, 5, 32); ctx.strokeRect(461, 160, 5, 32);
      // Warm hand-inked arched/shuttered apartment windows
      ctx.fillStyle = cold > 0.4 ? '#8db7bd' : '#eed088';
      for (var wx = 166; wx < 275; wx += 28) {
        ctx.fillRect(wx, 196, 12, 16); ctx.strokeRect(wx, 196, 12, 16);
        ctx.fillRect(wx + 210, 206, 12, 16); ctx.strokeRect(wx + 210, 206, 12, 16);
      }

      // Swaying powerlines
      ctx.strokeStyle = '#171110';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 104);
      ctx.quadraticCurveTo(320, 140 + Math.sin(t * 2) * 3, 640, 98);
      ctx.stroke();

      // Ordinary black crow perched on wire (scene 0-1), swooping in scene 2!
      if (idx <= 1) {
        this._drawCrow(ctx, 456, 118, 0.72, false, t);
      }

      // Asphalt lane + sidewalk
      ctx.fillStyle = '#2d2424';
      ctx.fillRect(0, 266, KP.W, 44);
      ctx.fillStyle = '#5e4b3c';
      ctx.fillRect(0, 262, KP.W, 6);

      // Sharma-ji's warm Earth Tapri #04
      KP.sprites.drawChaiTapri(ctx, 132, 264, t, 0, { tile: '#543326', tileTop: '#9c623d', tileDark: '#2c1914', lamp: '#ffd46b' }, 'bazaar');

      // Parked scooter silhouette right side (curved fender, saddle, headlamp)
      ctx.fillStyle = '#1e191d'; ctx.strokeStyle = '#171110'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(542, 258, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(582, 258, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(532, 253); ctx.quadraticCurveTo(536, 238, 554, 240);
      ctx.lineTo(568, 248); ctx.quadraticCurveTo(575, 236, 581, 224);
      ctx.lineTo(586, 224); ctx.quadraticCurveTo(584, 242, 591, 251);
      ctx.lineTo(572, 256); ctx.lineTo(552, 256); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#33292d'; ctx.beginPath(); ctx.ellipse(547, 238, 12, 4, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#efe2c6'; ctx.beginPath(); ctx.arc(579, 226, 3, 0, Math.PI * 2); ctx.fill();

      // Wooden tea bench + Jhingur's heavy school bag resting beside him
      ctx.fillStyle = '#633c24';
      ctx.fillRect(262, 250, 74, 6); ctx.strokeRect(262, 250, 74, 6);
      ctx.fillRect(270, 256, 6, 10); ctx.fillRect(322, 256, 6, 10);
      // School bag (curved flap + red stripe + mother's turmeric thermos peek!)
      ctx.fillStyle = '#283d4a';
      ctx.beginPath(); ctx.moveTo(265, 250); ctx.lineTo(266, 230); ctx.quadraticCurveTo(276, 224, 286, 230); ctx.lineTo(287, 250); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8282b'; ctx.fillRect(266, 235, 20, 3.5);
      ctx.fillStyle = '#1f2d38'; ctx.beginPath(); ctx.moveTo(266, 229); ctx.quadraticCurveTo(276, 237, 286, 229); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e5be6a'; ctx.beginPath(); ctx.arc(282, 224, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Streetlamp flicker during chills
      var lampFlicker = cold > 0.25 && Math.floor(t * 14) % 3 === 0;
      ctx.fillStyle = '#1a1414';
      ctx.fillRect(370, 122, 5, 144);
      ctx.fillRect(346, 122, 28, 5);
      if (!lampFlicker) {
        ctx.fillStyle = cold > 0.35 ? 'rgba(130, 214, 224, 0.22)' : 'rgba(255, 220, 128, 0.24)';
        ctx.beginPath();
        ctx.moveTo(352, 127);
        ctx.lineTo(250, 268);
        ctx.lineTo(440, 268);
        ctx.closePath();
        ctx.fill();
      }

      // Schoolboy Jhingur!
      if (idx === 0) {
        // Seated drinking cutting chai!
        KP.sprites.drawSchoolboy(ctx, 304, 254, 1, 'drink', t, true);
      } else if (idx === 1) {
        // Stands up and shivers with cold chills!
        var shiv = Math.sin(t * 52) * (cold > 0.2 ? 2.5 : 0.8);
        KP.sprites.drawSchoolboy(ctx, 306 + shiv, 264, 1, 'chill', t, true);
        // Cold breath puff
        ctx.fillStyle = 'rgba(218, 244, 248, 0.65)';
        var bp = (t * 28) % 24;
        ctx.beginPath();
        ctx.arc(320 + bp, 216 - bp * 0.3, 4 + bp * 0.12, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Scene 2: Crow rips Jhingur's shadow straight off the asphalt!
        var p = KP.clamp((t - 8.2) / 4.2, 0, 1);
        var crowX = KP.lerp(456, 336, Math.min(1, p * 2.1));
        var crowY = KP.lerp(118, 232, Math.min(1, p * 2.1));
        if (p > 0.52) {
          crowX = KP.lerp(336, 560, (p - 0.52) * 2.1);
          crowY = KP.lerp(232, 128, (p - 0.52) * 2.1);
        }
        // Normal shadow peeled up as a black fluttering strip!
        var hasShadow = p < 0.48;
        KP.sprites.drawSchoolboy(ctx, 306, 264, 1, 'shock', t, hasShadow);
        if (p >= 0.45) {
          // Jagged cream ripped-paper void left on asphalt!
          ctx.fillStyle = '#efe2c6';
          ctx.beginPath();
          ctx.moveTo(286, 264); ctx.lineTo(298, 260); ctx.lineTo(312, 265);
          ctx.lineTo(328, 261); ctx.lineTo(334, 266); ctx.lineTo(310, 269); ctx.lineTo(288, 268);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#c8282b';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Stolen black shadow trailing in Kaga's talons!
          ctx.fillStyle = '#09060a';
          ctx.beginPath();
          ctx.moveTo(crowX - 4, crowY + 12);
          ctx.quadraticCurveTo(crowX - 24, crowY + 34, crowX - 42, crowY + 18 + Math.sin(t * 20) * 6);
          ctx.lineTo(crowX - 18, crowY + 10);
          ctx.closePath();
          ctx.fill();
        }
        this._drawCrow(ctx, crowX, crowY, 1.35, true, t);
        if (p > 0.42 && p < 0.85) {
          ctx.save();
          ctx.translate(322, 166);
          ctx.rotate(-0.12);
          ctx.fillStyle = 'rgba(239, 226, 198, 0.88)';
          ctx.strokeStyle = '#c8282b'; ctx.lineWidth = 2.4;
          ctx.fillRect(-32, -15, 64, 28);
          ctx.strokeRect(-32, -15, 64, 28);
          ctx.fillStyle = '#c8282b';
          ctx.font = 'bold 19px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('RIP!', 0, 6);
          ctx.restore();
        }
      }
    },

    _drawEarthChaseRift: function (ctx, lt, dur) {
      var p = KP.clamp(lt / dur, 0, 1);
      // Scrolling Earth lane speeding toward glowing culvert shadow-rift
      var g = ctx.createLinearGradient(0, 0, 0, 294);
      g.addColorStop(0, '#18222c');
      g.addColorStop(1, '#4a3531');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, KP.W, 294);

      var scroll = lt * 260;
      ctx.fillStyle = '#241a1a';
      ctx.strokeStyle = '#171110'; ctx.lineWidth = 1.6;
      for (var i = 0; i < 6; i++) {
        var bx = ((i * 150 - scroll) % 900 + 900) % 900 - 120;
        var bh = 112 + (i % 2) * 20;
        KP.ink.wobbleRectPath(ctx, bx, 266 - bh, 86, bh, 300 + i * 7, 1.4);
        ctx.fill(); ctx.stroke();
        KP.ink.hatch(ctx, bx + 4, 272 - bh, 18, bh - 8, 7, '#171110', 0.25);
      }
      ctx.fillStyle = '#2b2020';
      ctx.fillRect(0, 266, KP.W, 44);

      // Glowing culvert shadow-rift tearing Earth open on the right!
      var riftX = KP.lerp(560, 320, Math.pow(p, 1.6));
      var riftW = 36 + p * p * 360;
      ctx.fillStyle = '#efe2c6';
      ctx.beginPath();
      ctx.moveTo(riftX - riftW * 0.4, 24);
      ctx.lineTo(riftX + riftW * 0.6, 24);
      ctx.lineTo(riftX + riftW * 0.4, 294);
      ctx.lineTo(riftX - riftW * 0.6, 294);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1b0d14';
      ctx.beginPath();
      ctx.moveTo(riftX - riftW * 0.34, 24);
      ctx.lineTo(riftX + riftW * 0.54, 24);
      ctx.lineTo(riftX + riftW * 0.34, 294);
      ctx.lineTo(riftX - riftW * 0.54, 294);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c8282b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Schoolboy Jhingur running full tilt with tumbling chai-strainer!
      var jx = KP.lerp(130, 340, p);
      KP.sprites.drawSchoolboy(ctx, jx, 264, 1, 'run', lt, false);
      // Knocked-over steel chai-strainer spinning right ahead of him!
      ctx.save();
      ctx.translate(jx + 34, 224 + Math.sin(lt * 12) * 12);
      ctx.rotate(lt * 9);
      ctx.strokeStyle = '#171110'; ctx.lineWidth = 1.5;
      ctx.fillStyle = '#d8d2c4';
      ctx.fillRect(-10, -2, 20, 4); ctx.strokeRect(-10, -2, 20, 4);
      ctx.beginPath(); ctx.arc(11, 0, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(23,17,16,0.5)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(15, -2); ctx.moveTo(7, 2); ctx.lineTo(15, 2);
      ctx.moveTo(9, -5); ctx.lineTo(9, 5); ctx.moveTo(13, -5); ctx.lineTo(13, 5); ctx.stroke();
      ctx.restore();

      // Crow ahead diving into rift (bolder real scanned dry-brush ink wash!)
      if (KP.anim) KP.anim.drawInkMark(ctx, KP.lerp(360, 520, p), 184, 150, -0.22 + p * 0.4, 0.78);
      this._drawCrow(ctx, KP.lerp(420, 560, p), 184 + Math.sin(lt * 10) * 16, 1.35, true, lt);
    },

    _drawPatalReveal: function (ctx, lt, dur) {
      var p = KP.clamp(lt / dur, 0, 1);
      // Grand panning reveal of Patal — vintage dark handbill underworld!
      var pal = KP.getPalette('bazaar', 0);
      KP.world.drawBackground(ctx, { area: 'bazaar', width: 960 }, p * 120, lt, 0, pal);

      // Floor + crooked Tapri #04 reflection
      ctx.fillStyle = '#2c1914';
      ctx.fillRect(0, 258, KP.W, 60);
      ctx.fillStyle = '#9c623d';
      ctx.fillRect(0, 258, KP.W, 4);
      KP.sprites.drawChaiTapri(ctx, 130, 258, lt, 0, pal, 'bazaar');

      // Drifting crimson-stamped summons slips across Patal sky
      for (var s = 0; s < 10; s++) {
        var sx = ((s * 97 + lt * 45) % 660) - 20;
        var sy = 60 + ((s * 53 + Math.sin(lt * 3 + s) * 20) % 160);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(lt + s);
        ctx.fillStyle = '#efe2c6';
        ctx.fillRect(-6, -8, 12, 16);
        ctx.fillStyle = '#c8282b';
        ctx.fillRect(-4, -2, 8, 4);
        ctx.restore();
      }

      // Kaga perched ominously on the right rooftop watching Jhingur transform
      KP.sprites.drawBoss(ctx, { bossId: 'kaga', x: 472, y: 174, w: 42, h: 84, facing: -1, phase: 1, state: 'idle', hitFlash: 0, thappa: 0 }, lt, 0);

      // Transformation flash at p = 0.36..0.52 (schoolboy uniform -> Patal Rogue!)
      var jx = 290;
      if (p < 0.42) {
        KP.sprites.drawSchoolboy(ctx, jx, 258, 1, 'chill', lt, false);
      } else {
        KP.sprites.drawPlayer(ctx, {
          x: jx - 9, y: 226, w: 18, h: 32, vx: 0, vy: 0,
          facing: 1, onGround: true, state: 'idle', animKey: 'jhingur_idle', animTime: lt, invuln: 0
        }, lt);
      }
      if (p > 0.32 && p < 0.56) {
        var flash = Math.sin(((p - 0.32) / 0.24) * Math.PI);
        ctx.save();
        ctx.globalAlpha = flash * 0.85;
        ctx.fillStyle = '#efe2c6';
        ctx.beginPath();
        ctx.arc(jx, 232, 42 * flash + 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c8282b';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
        if (p > 0.40 && p < 0.54) {
          ctx.fillStyle = '#c8282b';
          ctx.font = 'bold 15px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('PATAL ROGUE!', jx, 180);
        }
      }
    },

    _drawCrow: function (ctx, x, y, sc, fierce, t) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(sc, sc);
      var flap = fierce ? Math.sin(t * 22) * 14 : Math.sin(t * 3) * 1.5;
      ctx.fillStyle = '#140f17';
      // Body silhouette (organic curve, not a box)
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 9, -0.15, 0, Math.PI * 2);
      ctx.fill();
      // Sweeping inked wings
      ctx.beginPath();
      ctx.moveTo(-4, -3);
      ctx.quadraticCurveTo(-22, -18 + flap, -34, -4 + flap * 0.7);
      ctx.quadraticCurveTo(-18, 4, -4, 4);
      ctx.fill();
      if (fierce) {
        ctx.beginPath();
        ctx.moveTo(4, -3);
        ctx.quadraticCurveTo(22, -20 - flap, 32, -8 - flap * 0.6);
        ctx.quadraticCurveTo(16, 4, 4, 4);
        ctx.fill();
      }
      // Head + sharp beak + crimson eye
      ctx.beginPath(); ctx.arc(11, -7, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d99838';
      ctx.beginPath(); ctx.moveTo(16, -9); ctx.lineTo(28, -5); ctx.lineTo(16, -3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = fierce ? '#c8282b' : '#fff5cc';
      ctx.beginPath(); ctx.arc(13, -8, fierce ? 2.2 : 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  };

  KP.cutscene = Cutscene;
})(window.KP);
