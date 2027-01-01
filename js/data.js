/* KALA PARCHA - World rooms, decade geometry, NPC scripts, upgrades, totkas, and bosses */
window.KP = window.KP || {};

(function (KP) {
  'use strict';

  KP.SKILLS = [
    { id: 'parryWindow', name: 'Brass Kavach Rim', max: 2, costs: [75, 160], desc: '+35ms parry window per rank.' },
    { id: 'tikaCap', name: 'Carbon Ink Pad', max: 2, costs: [80, 175], desc: '+2 max Thappa seals on foes.' },
    { id: 'detonateDmg', name: 'Heavy Red Stamp', max: 2, costs: [90, 190], desc: '+30% CANCELLED detonation burst.' },
    { id: 'dashCd', name: 'Oiled Chappal Strap', max: 1, costs: [110], desc: '-27% Lunge (dash) cooldown.' },
    { id: 'healCharges', name: 'Extra Haldi Vial', max: 2, costs: [100, 220], desc: '+1 Haldi flask charge per tapri.' },
    { id: 'karmaGain', name: 'Baksheesh Ledger', max: 1, costs: [120], desc: '+25% karma from all kills & seals.' },
    { id: 'maxHp', name: 'Iron Chai Kettle', max: 1, costs: [130], desc: '+30 max HP.' },
    { id: 'shadowSense', name: 'Torn-Edge Sense', max: 1, costs: [150], desc: '+25ms perfect parry + bonus echo karma.' }
  ];

  KP.TOTKAS = [
    { id: 'nimbu_mirchi', name: 'Nimbu-Mirchi', desc: 'Thorns reflect 18 dmg when hit or parrying.', loc: 'Stepwell Depths (Baoli basin)' },
    { id: 'nazar_battu', name: 'Nazar Battu', desc: 'Reduces unparryable red-flash damage by 35%.', loc: 'Sarkari Underworld (high shelf)' },
    { id: 'kalava', name: 'Kalava Thread', desc: '+20% karma gain from defeated enemies.', loc: 'Sunken Bazaar (Rangoli shrine)' },
    { id: 'tatkal_token', name: 'Tatkal Token', desc: '+1 bonus Thappa seal on every perfect parry.', loc: 'Tribunal (Token Queue Serpent)' },
    { id: 'duplicate_seal', name: 'Duplicate Seal', desc: 'CANCELLED blasts splash 35% dmg to other foes.', loc: 'Tribunal (Notary Twins)' },
    { id: 'fuse_wire', name: 'Fuse Wire', desc: 'Parries jolt attackers for 14 bonus spark dmg.', loc: 'Tribunal (Power-Cut Lineman)' },
    { id: 'cement_sole', name: 'Cemented Sole', desc: 'Shrugs off knockback (-45%) on incoming hits.', loc: 'Tribunal (Builder Bhai)' },
    { id: 'grace_chit', name: 'Grace-Mark Chit', desc: '5+ seal CANCELLED detonation restores +15 HP.', loc: 'Tribunal (Exam Invigilator)' },
    { id: 'pralaya_seal', name: 'Pralaya Seal', desc: 'No +1 yr ink whiff penalty; +20% stamp burst.', loc: 'Secret Audit (Pralaya 100+ YRS)' }
  ];

  KP.BOSS_NAMES = {
    yaksha: 'GATE-INSPECTOR YAKSHA',
    chappali: 'CHAPPALI, SLIPPER RAKSHASI',
    kaga: 'KAGA, THE COLLECTOR',
    token_serpent: 'TOKEN QUEUE SERPENT',
    notary_twins: 'NOTARY TWINS',
    power_lineman: 'POWER-CUT LINEMAN',
    builder_bhai: 'BUILDER BHAI',
    exam_invigilator: 'EXAM INVIGILATOR',
    pralaya_auditor: 'PRALAYA AUDITOR'
  };

  // Rooms builder — evaluated with current `save` so decade geometry physically changes!
  KP.getRoomDef = function (roomKey, save) {
    var age = save ? save.age : 0;
    var p = save ? save.puzzles : {};
    var bosses = save ? save.bossesDefeated : {};

    if (roomKey === 'bazaar:tapri') {
      var solids = [
        { x: 0, y: 300, w: 960, h: 60 },      // main ground
        { x: 240, y: 244, w: 120, h: 12 },    // awning ledge
        { x: 420, y: 210, w: 110, h: 12 },    // signboard catwalk
        { x: 590, y: 248, w: 130, h: 12 }     // stacked crates
      ];
      // True decade geometry: crumbling flyover pillar drops a walkable shortcut bridge at age >= 30!
      if (age >= 30) {
        solids.push({ x: 350, y: 162, w: 160, h: 12, label: 'FALLEN FLYOVER' });
      }
      if (age >= 60) {
        solids.push({ x: 540, y: 185, w: 90, h: 12, label: 'RUBBLE STEP' });
      }
      return {
        area: 'bazaar',
        name: age >= 100 ? 'Bazaar of Ash' : (age >= 40 ? 'Rusted Tapri Lane' : 'Sunken Bazaar — Tapri'),
        width: 960,
        solids: solids,
        tapri: { x: 125, y: 300 },
        npcs: [
          { id: 'chaiwala', name: age >= 80 ? 'Chotu III (Grandson)' : (age >= 40 ? 'Chai-wala (Elder)' : 'Chai-wala'), x: 184, y: 300 },
          { id: 'engineer', name: 'Jugaad Engineer', x: 295, y: 300 }
        ],
        doors: [
          { x: 30, y: 236, w: 42, h: 64, to: 'roof:gate', tx: 80, ty: 268, label: 'ROOF GATE', reqBosses: ['yaksha', 'chappali'] },
          { x: 902, y: 236, w: 42, h: 64, to: 'bazaar:gully', tx: 76, ty: 268, label: 'GULLY →' }
        ],
        enemies: [
          { id: 1, type: 'traffic_cop', x: 560, y: 256, patrol: [470, 740] },
          { id: 2, type: 'crow_scout', x: 760, y: 175, patrol: [620, 860] }
        ],
        props: [
          { kind: 'banner', x: 560, y: 102, text: age >= 60 ? 'SALE: 1996 PRICES' : 'TATKAL EXIT →' },
          { kind: 'puddle', x: 410, y: 298, w: 92, dried: age >= 40 },
          { kind: 'pillar', x: 382, y: 118, broken: age >= 30 }
        ],
        pickups: age >= 30 && !save.flags.secretCoupon ? [
          { id: 'coupon_bazaar', kind: 'karma', amount: 85, x: 425, y: 142, label: 'EXPIRED COUPON' }
        ] : []
      };
    }

    if (roomKey === 'bazaar:gully') {
      {
        var solidsG = [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 190, y: 238, w: 120, h: 12 },   // 62px up (clean single jump!)
          { x: 356, y: 204, w: 174, h: 12 },   // Rangoli shrine, stepable from left/right ledges!
          { x: 590, y: 238, w: 140, h: 12 }    // 62px up
        ];
        if (age >= 50) {
          solidsG.push({ x: 315, y: 158, w: 90, h: 12, label: 'WARPED BALCONY' });
        }
        return {
          area: 'bazaar',
          name: age >= 100 ? 'Ghost Gully' : 'Rangoli Gully',
          width: 960,
          solids: solidsG,
          npcs: [
            { id: 'auntie', name: 'Gossip Auntie', x: 245, y: 238 }
          ],
          doors: [
            { x: 24, y: 236, w: 42, h: 64, to: 'bazaar:tapri', tx: 860, ty: 268, label: '← TAPRI' },
            { x: 465, y: 236, w: 44, h: 64, to: 'stepwell:baoli', tx: 76, ty: 268, label: 'STEPWELL ↓' },
            { x: 785, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 82, ty: 268, label: 'TRIBUNAL' },
            { x: 900, y: 236, w: 42, h: 64, to: 'sarkari:lobby', tx: 76, ty: 268, label: 'SARKARI →' }
          ],
          enemies: [
            { id: 10, type: 'stamp_clerk', x: 430, y: 264, patrol: [330, 580] },
            { id: 11, type: 'auntie', x: 705, y: 260, patrol: [620, 820] },
            { id: 12, type: 'traffic_cop', x: 790, y: 258, patrol: [680, 870] }
          ],
          puzzle: { kind: 'rangoli', x: 442, y: 204 },
          props: [
            { kind: 'banner', x: 730, y: 112, text: 'WAITLIST: 4,09,112' }
          ],
          pickups: p.rangoliSolved && save.foundTotkas.indexOf('kalava') < 0 ? [
            { id: 'totka_kalava', kind: 'totka', totkaId: 'kalava', x: 442, y: 180, label: 'KALAVA THREAD' }
          ] : []
        };
      }
    }

    if (roomKey === 'sarkari:lobby') {
      var solidsS = [
        { x: 0, y: 300, w: 960, h: 60 },
        { x: 160, y: 242, w: 120, h: 12 },    // file cabinet
        { x: 310, y: 190, w: 120, h: 12 },    // upper shelf (lever)
        { x: 520, y: 234, w: 140, h: 12 },    // counter overhang (66px, clean single jump)
        { x: 700, y: 184, w: 140, h: 12 }     // Nazar Battu high shelf (50px from counter!)
      ];
      // Actual climbable file stack collision matching visual prop!
      if (age < 30) {
        solidsS.push({ x: 452, y: 238, w: 36, h: 12 });
      } else {
        solidsS.push({ x: 440, y: 262, w: 72, h: 12, label: 'SLUMPED FILES' });
      }
      if (age >= 60) {
        solidsS.push({ x: 645, y: 214, w: 60, h: 12, label: 'PAPER RAMP' });
      }
      var sarkariOpen = age >= 30 || p.sarkariStamped;
      return {
        area: 'sarkari',
        indoor: true,
        interiorKind: 'office',
        name: age >= 60 ? 'Ministry of Dust' : 'Sarkari Underworld — Lobby',
        width: 960,
        solids: solidsS,
        tapri: { x: 112, y: 300 },
        doors: [
          { x: 24, y: 236, w: 42, h: 64, to: 'bazaar:gully', tx: 860, ty: 268, label: '← GULLY' },
          {
            x: 882, y: 224, w: 54, h: 76, to: 'sarkari:yaksha', tx: 76, ty: 268,
            label: sarkariOpen ? 'STAMPED! →' : '30 YR WAIT',
            sarkariDoor: true,
            locked: !sarkariOpen
          }
        ],
        enemies: [
          { id: 20, type: 'stamp_clerk', x: 380, y: 264, patrol: [260, 560] },
          { id: 21, type: 'traffic_cop', x: 610, y: 258, patrol: [480, 810] },
          { id: 22, type: 'stamp_clerk', x: 760, y: 264, patrol: [620, 850] }
        ],
        puzzle: { kind: 'sarkari_lever', x: 365, y: 190 },
        props: [
          { kind: 'file_stack', x: 470, y: 300, h: age >= 30 ? 38 : 62 },
          { kind: 'banner', x: 560, y: 102, text: sarkariOpen ? 'FILE: APPROVED' : 'LUNCH BREAK TILL 2026' }
        ],
        pickups: save.foundTotkas.indexOf('nazar_battu') < 0 ? [
          { id: 'totka_nazar', kind: 'totka', totkaId: 'nazar_battu', x: 768, y: 160, label: 'NAZAR BATTU' }
        ] : []
      };
    }

    if (roomKey === 'sarkari:yaksha') {
      return {
        area: 'sarkari',
        indoor: true,
        interiorKind: 'court',
        name: 'Audit Gate — Yaksha',
        width: 640,
        bossRoom: 'yaksha',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 110, y: 234, w: 110, h: 12 },
          { x: 420, y: 234, w: 110, h: 12 }
        ],
        bell: { x: 320, y: 158 }, // Hit or press E near bell to stagger Yaksha!
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'sarkari:lobby', tx: 830, ty: 268, label: '← LOBBY', bossLock: 'yaksha' }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 320, y: 98, text: bosses.yaksha ? 'GATE PASSED' : 'TOKEN NO. 001' }
        ]
      };
    }

    if (roomKey === 'stepwell:baoli') {
      // Larger Y = lower water surface (drains 264 -> 274 -> 284 -> 296 as valves unlock!)
      var waterLevel = p.baoliSolved ? 296 : (264 + (p.baoliOrder ? p.baoliOrder.length * 10 : 0));
      var solidsB = [
        { x: 0, y: 300, w: 960, h: 60 },
        { x: 175, y: 238, w: 110, h: 12 },
        { x: 320, y: 198, w: 100, h: 12 },
        { x: 460, y: 238, w: 110, h: 12 },
        { x: 640, y: 234, w: 140, h: 12 }   // 66px up, clean single jump!
      ];
      return {
        area: 'stepwell',
        indoor: true,
        interiorKind: 'stepwell',
        name: age >= 50 ? 'Dried Baoli Depths' : 'Stepwell Depths — Baoli',
        width: 960,
        solids: solidsB,
        waterY: age >= 70 ? 298 : waterLevel,
        tapri: { x: 110, y: 300 },
        doors: [
          { x: 24, y: 236, w: 42, h: 64, to: 'bazaar:gully', tx: 465, ty: 268, label: '↑ GULLY' },
          {
            x: 890, y: 236, w: 46, h: 64, to: 'stepwell:chappali', tx: 76, ty: 268,
            label: p.diyaSolved ? 'VAULT →' : '4 LAMPS LOCKED',
            locked: !p.diyaSolved
          }
        ],
        enemies: [
          { id: 30, type: 'vetal', x: 390, y: 266, patrol: [260, 560] },
          { id: 31, type: 'crow_scout', x: 540, y: 150, patrol: [400, 740] },
          { id: 32, type: 'vetal', x: 750, y: 266, patrol: [620, 860] }
        ],
        baoliValves: [
          { id: 1, x: 230, y: 238, tone: 523, label: 'MID' },
          { id: 2, x: 370, y: 198, tone: 784, label: 'HIGH' },
          { id: 3, x: 515, y: 238, tone: 392, label: 'LOW' }
        ],
        diyaMirrors: [
          { idx: 0, x: 640, y: 280 },
          { idx: 1, x: 695, y: 234 },
          { idx: 2, x: 750, y: 234 },
          { idx: 3, x: 810, y: 280 }
        ],
        pickups: (p.baoliSolved || age >= 70) && save.foundTotkas.indexOf('nimbu_mirchi') < 0 ? [
          { id: 'totka_nimbu', kind: 'totka', totkaId: 'nimbu_mirchi', x: 370, y: 274, label: 'NIMBU-MIRCHI' }
        ] : []
      };
    }

    if (roomKey === 'stepwell:chappali') {
      return {
        area: 'stepwell',
        indoor: true,
        interiorKind: 'echo_court',
        name: 'Echo Court — Chappali',
        width: 640,
        bossRoom: 'chappali',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 96, y: 234, w: 112, h: 12 },
          { x: 432, y: 234, w: 112, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'stepwell:baoli', tx: 820, ty: 268, label: '← BAOLI', bossLock: 'chappali' }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 320, y: 98, text: bosses.chappali ? 'PASSED WITH GRACE MARKS' : 'SHOW REPORT CARD' }
        ]
      };
    }

    if (roomKey === 'roof:gate') {
      var solidsR = [
        { x: 0, y: 300, w: 840, h: 60 },
        { x: 230, y: 238, w: 120, h: 12 },
        { x: 420, y: 196, w: 130, h: 12 },
        { x: 610, y: 238, w: 110, h: 12 }
      ];
      if (age >= 100) {
        solidsR.push({ x: 340, y: 150, w: 100, h: 12, label: 'PRALAYA SHARD' });
      }
      return {
        area: 'roof',
        name: age >= 100 ? 'PRALAYA BRIDGE' : 'Roof of the World',
        width: 840,
        solids: solidsR,
        tapri: { x: 120, y: 300 },
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'bazaar:tapri', tx: 84, ty: 268, label: '← TAPRI' },
          { x: 778, y: 236, w: 42, h: 64, to: 'roof:kaga', tx: 78, ty: 268, label: 'AUDIT →' }
        ],
        enemies: [
          { id: 40, type: 'crow_scout', x: 340, y: 162, patrol: [220, 560] },
          { id: 41, type: 'vetal', x: 520, y: 264, patrol: [380, 700] },
          { id: 42, type: 'auntie', x: 670, y: 256, patrol: [540, 760] }
        ],
        props: [
          { kind: 'banner', x: 420, y: 104, text: age >= 100 ? 'AUDIT OVERDUE' : 'TATKAL EXIT →' }
        ]
      };
    }

    if (roomKey === 'roof:kaga') {
      return {
        area: 'roof',
        name: age >= 100 ? 'PRALAYA AUDIT ARENA' : 'Shadow Court — Kaga',
        width: 640,
        bossRoom: 'kaga',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 88, y: 234, w: 104, h: 12 },
          { x: 448, y: 234, w: 104, h: 12 },
          { x: 268, y: 174, w: 104, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'roof:gate', tx: 720, ty: 268, label: '← BRIDGE', bossLock: 'kaga' }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 320, y: 98, text: age >= 100 ? 'FINAL NOTICE' : 'CASE CLOSURE' }
        ]
      };
    }

    if (roomKey === 'annex:hall') {
      var auditOpen = age >= 100 || !!save.flags.secretAuditFound;
      return {
        area: 'sarkari',
        indoor: true,
        interiorKind: 'office',
        name: age >= 100 ? 'Tribunal — PRALAYA WING' : 'Supplementary Tribunal',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 210, y: 238, w: 120, h: 12 },
          { x: 410, y: 238, w: 120, h: 12 },
          { x: 610, y: 238, w: 120, h: 12 }
        ],
        tapri: { x: 112, y: 300 },
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'bazaar:gully', tx: 785, ty: 268, label: '← GULLY' },
          { x: 242, y: 174, w: 44, h: 64, to: 'annex:serpent', tx: 76, ty: 268, label: bosses.token_serpent ? 'SERPENT ✓' : 'TOKEN SERPENT' },
          { x: 444, y: 174, w: 44, h: 64, to: 'annex:twins', tx: 76, ty: 268, label: bosses.notary_twins ? 'TWINS ✓' : 'NOTARY TWINS' },
          { x: 646, y: 174, w: 44, h: 64, to: 'annex:lineman', tx: 76, ty: 268, label: bosses.power_lineman ? 'LINEMAN ✓' : 'LINEMAN' },
          { x: 342, y: 236, w: 44, h: 64, to: 'annex:builder', tx: 76, ty: 268, label: bosses.builder_bhai ? 'BUILDER ✓' : 'BUILDER BHAI' },
          { x: 546, y: 236, w: 44, h: 64, to: 'annex:invigilator', tx: 76, ty: 268, label: bosses.exam_invigilator ? 'EXAM ✓' : 'INVIGILATOR' },
          {
            x: 874, y: 224, w: 54, h: 76, to: 'annex:auditor', tx: 76, ty: 268,
            label: bosses.pralaya_auditor ? 'AUDITOR ✓' : (auditOpen ? 'AUDIT →' : 'PRALAYA [100Y]'),
            locked: !auditOpen,
            secretAuditDoor: true
          }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 480, y: 92, text: auditOpen ? 'SPECIAL AUDIT: ACTIVE' : 'SUPPLEMENTARY DOCKET WING' }
        ]
      };
    }

    if (roomKey === 'annex:serpent') {
      return {
        area: 'sarkari', indoor: true, interiorKind: 'office',
        name: 'Waitlist Hall — Serpent',
        width: 640, bossRoom: 'token_serpent',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 100, y: 236, w: 112, h: 12 },
          { x: 428, y: 236, w: 112, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 262, ty: 206, label: '← TRIBUNAL', bossLock: 'token_serpent' }
        ],
        enemies: [],
        props: [{ kind: 'banner', x: 320, y: 96, text: bosses.token_serpent ? 'QUEUE CLEARED' : 'NOW SERVING TOKEN' }]
      };
    }

    if (roomKey === 'annex:twins') {
      return {
        area: 'sarkari', indoor: true, interiorKind: 'court',
        name: 'Dual Desk — Notary Twins',
        width: 640, bossRoom: 'notary_twins',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 248, y: 228, w: 144, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 464, ty: 206, label: '← TRIBUNAL', bossLock: 'notary_twins' }
        ],
        enemies: [],
        props: [{ kind: 'banner', x: 320, y: 96, text: bosses.notary_twins ? 'DUPLICATE APPROVED' : 'DUAL SIGNATURE REQ.' }]
      };
    }

    if (roomKey === 'annex:lineman') {
      return {
        area: 'stepwell', indoor: true, interiorKind: 'substation',
        name: 'Substation — Power-Cut',
        width: 640, bossRoom: 'power_lineman',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 112, y: 236, w: 100, h: 12 },
          { x: 428, y: 236, w: 100, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 666, ty: 206, label: '← TRIBUNAL', bossLock: 'power_lineman' }
        ],
        enemies: [],
        props: [{ kind: 'banner', x: 320, y: 96, text: bosses.power_lineman ? 'POWER RESTORED' : 'LOAD SHEDDING ZONE' }]
      };
    }

    if (roomKey === 'annex:builder') {
      return {
        area: 'bazaar', indoor: false,
        name: 'Overpass — Builder Bhai',
        width: 640, bossRoom: 'builder_bhai',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 96, y: 236, w: 104, h: 12, breakable: true, slabId: 0 },
          { x: 268, y: 236, w: 104, h: 12, breakable: true, slabId: 1 },
          { x: 440, y: 236, w: 104, h: 12, breakable: true, slabId: 2 },
          { x: 256, y: 174, w: 128, h: 12, breakable: true, slabId: 3 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 364, ty: 268, label: '← TRIBUNAL', bossLock: 'builder_bhai' }
        ],
        enemies: [],
        props: [{ kind: 'banner', x: 320, y: 96, text: bosses.builder_bhai ? 'TENDER CANCELLED' : 'MEN AT DEMOLITION' }]
      };
    }

    if (roomKey === 'annex:invigilator') {
      return {
        area: 'sarkari', indoor: true, interiorKind: 'exam',
        name: 'Exam Hall — Invigilator',
        width: 640, bossRoom: 'exam_invigilator',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 104, y: 234, w: 104, h: 12 },
          { x: 432, y: 234, w: 104, h: 12 },
          { x: 268, y: 176, w: 104, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 568, ty: 268, label: '← TRIBUNAL', bossLock: 'exam_invigilator' }
        ],
        enemies: [],
        props: [{ kind: 'banner', x: 320, y: 96, text: bosses.exam_invigilator ? 'PASSED WITH GRACE' : 'EYES ON YOUR PAPER' }]
      };
    }

    if (roomKey === 'annex:auditor') {
      return {
        area: 'roof', indoor: true, interiorKind: 'court',
        name: 'SECRET — Pralaya Auditor',
        width: 640, bossRoom: 'pralaya_auditor',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 96, y: 234, w: 104, h: 12 },
          { x: 440, y: 234, w: 104, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'annex:hall', tx: 830, ty: 268, label: '← TRIBUNAL', bossLock: 'pralaya_auditor' }
        ],
        enemies: [],
        props: [{ kind: 'banner', x: 320, y: 96, text: bosses.pralaya_auditor ? 'AUDIT DISCHARGED' : 'BACKDATED INQUIRY' }]
      };
    }

    return KP.getRoomDef('bazaar:tapri', save);
  };

  // Dialogue builder: zero-plot-hole lore tying Earth's Tapri #04 lease, school uniform, tie, strainer & Haldi flask together!
  KP.getIntroDialogue = function (save) {
    var cn = KP.formatCaseNumber(save.deaths, save.age);
    return {
      chime: true,
      lines: [
        { who: 'pa', name: 'PATAL PA SYSTEM', tone: 540, text: 'Yatri kripya dhyan dein... File ' + cn + ' activated. Heir of Earth Tapri #04 arrived via culvert rift.' },
        { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Wait — my school tie wrapped my wrist? And the knocked-over chai-strainer turned into a blade?! Mom\'s turmeric flask is still in my bag!' },
        { who: 'kaga', name: 'KAGA, COLLECTOR', tone: 290, text: 'Collateral Clause, boy. Your great-grandfather mortgaged Tapri #04\'s lease for 100 years — due at sunset on your 14th birthday.' },
        { who: 'kaga', name: 'KAGA, COLLECTOR', tone: 290, text: 'Your shadow stays with me until two department seals clear: Yaksha (Audit Gate) and Chappali (Grievance Court). Every death files a 10-year TAREEKH adjournment!' }
      ]
    };
  };

  KP.getNpcDialogue = function (npcId, save) {
    var age = save.age;
    var deaths = save.deaths;
    var cn = KP.formatCaseNumber(deaths, age);

    if (npcId === 'chaiwala') {
      if (age >= 80) {
        return {
          lines: [
            { who: 'chaiwala', name: 'CHOTU III (GRANDSON)', tone: 450, text: 'Arre Jhingur! My grandpa kept Earth Tapri #04\'s reflection open through all these adjournments — and still logged Rs. 12 for your birthday chai.' },
            { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Wait — I stayed fourteen while eighty years passed here?!' },
            { who: 'chaiwala', name: 'CHOTU III (GRANDSON)', tone: 450, text: 'That\'s the TAREEKH clause: your file freezes your body, Patal eats the decades. Sip here to refill mom\'s Haldi flask, or pull Tatkal +10y.' }
          ]
        };
      }
      if (age >= 40) {
        return {
          lines: [
            { who: 'chaiwala', name: 'CHAI-WALA (ELDER)', tone: 340, text: 'This Tapri is Earth\'s mirror, beta. Every 10-year adjournment you triggered (' + deaths + ' deaths) aged me while you barely grew a scratch!' },
            { who: 'chaiwala', name: 'CHAI-WALA (ELDER)', tone: 340, text: 'Refill your Haldi flask at the kettle, or pull Tatkal +10y if Sarkari clerks keep stalling your door.' }
          ]
        };
      }
      return {
        chime: !save.flags.metChaiwala,
        lines: [
          { who: 'chaiwala', name: 'SHARMA-JI (REFLECTION)', tone: 390, text: 'Jhingur! You dove right through the culvert puddle after Kaga! Good news: your great-grandpa\'s Tapri #04 reflection anchored you here.' },
          { who: 'chaiwala', name: 'SHARMA-JI (REFLECTION)', tone: 390, text: 'Case ' + cn + ': Parry white glints with K (Kavach), dodge red flashes! Stamp Thappa seals and slam U to CANCEL — whiffing U backdates +1 year!' }
        ]
      };
    }

    if (npcId === 'engineer') {
      return {
        openShop: true,
        lines: [
          { who: 'engineer', name: 'JUGAAD ENGINEER', tone: 360, text: age >= 60 ? 'Even my goggles rusted across your adjournments, beta. Bring karma — I tune that strainer-blade and brass Kavach rim.' : 'Smart schoolbag salvage! I weld brass rims onto chai-strainers, re-ink court stamps, and tune Haldi vials. Spend karma?' }
        ]
      };
    }

    if (npcId === 'auntie') {
      save.npcMemory.auntieRoasts = (save.npcMemory.auntieRoasts || 0) + 1;
      if (!save.flags.metAuntie) {
        return {
          lines: [
            { who: 'auntie', name: 'GOSSIP AUNTIE', tone: 510, text: age >= 50 ? 'Haan bhai, still chasing your great-grandfather\'s lease? Half a century of stalled appeals down below!' : 'Arre, the schoolboy from Tapri #04! Kaga seized your shadow on the dot — every unpaid lease ends up in Chappali\'s grievance stack.' },
            { who: 'auntie', name: 'GOSSIP AUNTIE', tone: 510, text: 'The Rangoli shrine above yields a Kalava thread (+20% karma). Want the Baoli valve bell sequence?',
              choices: [
                { label: 'Yes, tell me Auntie!', result: 'baoli_hint' },
                { label: 'No, I\'ll listen myself.', result: 'auntie_snark' }
              ]
            }
          ]
        };
      }
      return {
        lines: [
          { who: 'auntie', name: 'GOSSIP AUNTIE', tone: 510, text: 'Baoli valves go HIGH → MID → LOW (2, 1, 3). And Sarkari Door clears after 30 years — adjournments, Tatkal-skip, or the upper-shelf lever!' }
        ]
      };
    }

    return null;
  };

  KP.getBossIntro = function (bossId, save) {
    var age = save.age;
    if (bossId === 'yaksha') {
      return {
        chime: true,
        lines: [
          { who: 'pa', name: 'PATAL PA SYSTEM', tone: 540, text: 'Yatri kripya dhyan dein... Collateral Heir of Tapri #04 report to Audit Gate — Inspector Yaksha.' },
          { who: 'yaksha', name: 'INSPECTOR YAKSHA', tone: 210, text: age >= 60 ? 'Sixty years of adjournments?! Termites ate half the lease! Still, no department stamp — no Roof exit!' : 'First signature required to release your shadow: Audit Gate clearance! Ring the brass gate bell if you dare interrupt my docket!' }
        ]
      };
    }
    if (bossId === 'chappali') {
      return {
        chime: true,
        lines: [
          { who: 'chappali', name: 'GRIEVANCE INSPECTOR CHAPPALI', tone: 460, text: 'Your family\'s lease appeal sat in my flooded Baoli for a century! Every rejected petition becomes a flying chappal!' },
          { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Then stamp my second clearance — I\'m deflecting every last appeal right back at you!' }
        ]
      };
    }
    if (bossId === 'token_serpent') {
      return {
        chime: true,
        lines: [
          { who: 'pa', name: 'PATAL PA SYSTEM', tone: 540, text: 'Now serving Queue Token... wait. All tickets have fused into one enraged serpent!' },
          { who: 'token_serpent', name: 'TOKEN QUEUE SERPENT', tone: 310, text: 'NO CUTTING IN LINE! Strike only the ghost slip whose NUMBER flashes on the counter — break the wrong token and go to the back!' }
        ]
      };
    }
    if (bossId === 'notary_twins') {
      return {
        chime: true,
        lines: [
          { who: 'notary_twins', name: 'NOTARY TWINS (A & B)', tone: 380, text: 'One signature means nothing, boy! Drop us BOTH within six seconds — or the other re-notarizes the whole form!' },
          { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Double-carbon stamping it is. Stay close to each other!' }
        ]
      };
    }
    if (bossId === 'power_lineman') {
      return {
        chime: true,
        lines: [
          { who: 'power_lineman', name: 'POWER-CUT LINEMAN', tone: 250, text: 'Asking for a stamped receipt? Oops — main breaker tripped! Listen for the wire hum and watch the spark glint in the dark!' },
          { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Good thing K-parry works by ear!' }
        ]
      };
    }
    if (bossId === 'builder_bhai') {
      return {
        chime: true,
        lines: [
          { who: 'builder_bhai', name: 'BUILDER BHAI', tone: 200, text: 'Flyover #404 approved in 1998, still zero pillars! Stand on my hollow slabs and I\'ll demolish the floor right under your chappals!' },
          { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Wait until the Inspector hears about this mortar!' }
        ]
      };
    }
    if (bossId === 'exam_invigilator') {
      return {
        chime: true,
        lines: [
          { who: 'exam_invigilator', name: 'EXAM INVIGILATOR', tone: 340, text: 'Eyes on your own parchment! I spot one swing while my gaze cone hits you — CAUGHT! Strike only when I turn to the blackboard!' },
          { who: 'jhingur', name: 'JHINGUR', tone: 470, text: 'Sneak behind the cone, land the backstab, clear the hall!' }
        ]
      };
    }
    if (bossId === 'pralaya_auditor') {
      return {
        chime: true,
        lines: [
          { who: 'pa', name: 'PRALAYA PA SYSTEM', tone: 480, text: 'WARNING: Unauthorized century of adjournments detected. Summoning Supreme Backdate Auditor.' },
          { who: 'pralaya_auditor', name: 'PRALAYA AUDITOR', tone: 190, text: 'You abused Backdated Ink to buy decades. Now every whiffed stamp and stale seal bounces debt straight onto YOUR forehead. Parry to rebut!' }
        ]
      };
    }
    return {
      chime: true,
      lines: [
        { who: 'pa', name: 'PATAL PA SYSTEM', tone: 540, text: 'Final boarding call for ' + (age >= 100 ? 'PRALAYA EXPRESS.' : 'EARTH CULVERT RETURN.') },
        { who: 'kaga', name: 'KAGA, COLLECTOR', tone: 270, text: age >= 100 ? 'A hundred years of adjournments — Pralaya cracks the roof! Your own rogue upgrades now guard your shadow!' : (age >= 50 ? 'Two seals cleared, half a century burned. Your great-grandfather\'s lease ends here!' : 'Under fifty years? Both seals cleared cleanly. Come claim your shadow before sunset closes on Earth!') }
      ]
    };
  };

  KP.getEndingChoiceDialogue = function (save) {
    return {
      chime: true,
      lines: [
        { who: 'kaga', name: 'KAGA, COLLECTOR', tone: 260, text: 'Kaa... you broke my stamp. Take the shadow, Jhingur. One last form before the gate stamps shut:' },
        { who: 'pa', name: 'PATAL PA SYSTEM', tone: 540, text: 'Select closure option for ' + KP.formatCaseNumber(save.deaths, save.age) + ':',
          choices: [
            { label: 'Take shadow & run home', result: 'ending_escape' },
            { label: 'Burn the audit ledger', result: 'ending_burn' }
          ]
        }
      ]
    };
  };
})(window.KP);
