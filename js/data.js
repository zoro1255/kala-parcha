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
    { id: 'shadowSense', name: 'Torn-Edge Sense', max: 1, costs: [150], desc: '+25ms perfect parry + bonus echo karma.' },
    { id: 'railGrip', name: 'Brass Coupler Strap', max: 2, costs: [135, 240], desc: '+15% dash speed & air-dash distance.' },
    { id: 'chainSense', name: 'Pocket Timetable', max: 1, costs: [145], desc: '+120ms red-flash unparryable warning.' },
    { id: 'redTapeResist', name: 'RTI Application', max: 1, costs: [165], desc: '-20% ink whiff cooldown + +15% karma.' },
    { id: 'intervalHeal', name: 'Masala Samosa Pack', max: 1, costs: [175], desc: 'Haldi flasks heal +15% extra max HP.' }
  ];

  KP.TOTKAS = [
    { id: 'nimbu_mirchi', name: 'Nimbu-Mirchi', desc: 'Thorns reflect 18 dmg when hit or parrying.', loc: 'Stepwell Depths (Baoli basin)' },
    { id: 'nazar_battu', name: 'Nazar Battu', desc: 'Reduces unparryable red-flash damage by 35%.', loc: 'Sarkari Underworld (high shelf)' },
    { id: 'kalava', name: 'Kalava Thread', desc: '+20% karma gain from defeated enemies.', loc: 'Sunken Bazaar (Rangoli shrine)' },
    { id: 'tatkal_token', name: 'Tatkal Token', desc: '+1 bonus Thappa seal on every perfect parry.', loc: 'Tribunal (Token Queue Serpent)' },
    { id: 'duplicate_seal', name: 'Duplicate Seal', desc: 'CANCELLED blasts splash 35% dmg to other foes.', loc: 'Tribunal (Notary Twins)' },
    { id: 'fuse_wire', name: 'Fuse Wire', desc: 'Parries jolt attackers for 14 bonus spark dmg.', loc: 'Night Train Engine (Power-Cut Lineman)' },
    { id: 'cement_sole', name: 'Cemented Sole', desc: 'Shrugs off knockback (-45%) on incoming hits.', loc: 'Tribunal (Builder Bhai)' },
    { id: 'grace_chit', name: 'Grace-Mark Chit', desc: '5+ seal CANCELLED detonation restores +15 HP.', loc: 'Tribunal (Exam Invigilator)' },
    { id: 'pralaya_seal', name: 'Pralaya Seal', desc: 'No +1 yr ink whiff penalty; +20% stamp burst.', loc: 'Secret Audit (Pralaya 100+ YRS)' },
    { id: 'brass_whistle', name: "Guard's Whistle", desc: 'Faster jab recovery (-18% attack duration).', loc: 'Night Train (AC Coach pull-chains)' },
    { id: 'carbon_copy', name: 'Carbon Copy', desc: '3rd-hit combo finishers deal +20% bonus dmg.', loc: 'Records Room (1950→1991→2026 index)' },
    { id: 'samosa_amulet', name: 'Interval Samosa', desc: '+1 extra Haldi flask charge per Tapri.', loc: 'Flooded Cinema (35mm reels 1→2→3)' }
  ];

  KP.MAP_ROOMS = [
    { key: 'bazaar:tapri', area: 'Sunken Bazaar', label: 'Tapri #04', tapri: { tx: 125, ty: 268 } },
    { key: 'bazaar:gully', area: 'Sunken Bazaar', label: 'Rangoli Gully' },
    { key: 'sarkari:lobby', area: 'Sarkari Underworld', label: 'Office Lobby', tapri: { tx: 112, ty: 268 } },
    { key: 'sarkari:yaksha', area: 'Sarkari Underworld', label: 'Audit Gate (Yaksha)', boss: 'yaksha' },
    { key: 'stepwell:baoli', area: 'Stepwell Depths', label: 'Baoli Depths', tapri: { tx: 110, ty: 268 } },
    { key: 'stepwell:chappali', area: 'Stepwell Depths', label: 'Echo Court (Chappali)', boss: 'chappali' },
    { key: 'train:platform', area: 'Night Train', label: 'Platform 00', tapri: { tx: 132, ty: 268 } },
    { key: 'train:sleeper', area: 'Night Train', label: 'Sleeper Coach S-4' },
    { key: 'train:pantry', area: 'Night Train', label: 'Pantry Car' },
    { key: 'train:ac', area: 'Night Train', label: 'AC Blackout Coach' },
    { key: 'train:roof', area: 'Night Train', label: 'Coupled Roof Run' },
    { key: 'train:engine', area: 'Night Train', label: 'Engine Cab (Lineman)', boss: 'power_lineman' },
    { key: 'records:counter', area: 'Records Room', label: 'RTI Counter #07', tapri: { tx: 118, ty: 268 } },
    { key: 'records:stacks', area: 'Records Room', label: 'Lal-Basta Stacks' },
    { key: 'records:xerox', area: 'Records Room', label: 'Photocopy Room' },
    { key: 'records:microfilm', area: 'Records Room', label: 'Microfilm Index' },
    { key: 'records:basement', area: 'Records Room', label: 'Rusted Almirah Pit' },
    { key: 'records:vault', area: 'Records Room', label: 'Twin Vault (Notaries)', boss: 'notary_twins' },
    { key: 'cinema:lobby', area: 'Flooded Cinema', label: 'Sangeet Talkies Foyer', tapri: { tx: 118, ty: 268 } },
    { key: 'cinema:stalls', area: 'Flooded Cinema', label: 'Flooded Lower Stalls' },
    { key: 'cinema:balcony', area: 'Flooded Cinema', label: 'Dress Circle Balcony' },
    { key: 'cinema:booth', area: 'Flooded Cinema', label: 'Projection Booth' },
    { key: 'cinema:pit', area: 'Flooded Cinema', label: 'Orchestra Sump' },
    { key: 'cinema:screen', area: 'Flooded Cinema', label: 'Main Screen (Serpent)', boss: 'token_serpent' },
    { key: 'annex:hall', area: 'Tribunal', label: 'Tribunal Wing', tapri: { tx: 112, ty: 268 } },
    { key: 'annex:builder', area: 'Tribunal', label: 'Builder Bhai', boss: 'builder_bhai' },
    { key: 'annex:invigilator', area: 'Tribunal', label: 'Exam Invigilator', boss: 'exam_invigilator' },
    { key: 'annex:auditor', area: 'Tribunal', label: 'Pralaya Auditor (Secret)', boss: 'pralaya_auditor' },
    { key: 'roof:gate', area: 'Roof', label: 'Roof Bridge', tapri: { tx: 120, ty: 268 } },
    { key: 'roof:kaga', area: 'Roof', label: 'Shadow Court (Kaga)', boss: 'kaga' }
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
          { x: 778, y: 236, w: 44, h: 64, to: 'train:platform', tx: 82, ty: 268, label: 'PLATFORM 00' },
          { x: 902, y: 236, w: 42, h: 64, to: 'bazaar:gully', tx: 76, ty: 268, label: 'GULLY →' }
        ],
        enemies: [
          { id: 1, type: 'traffic_cop', x: 560, y: 256, patrol: [470, 740] },
          { id: 2, type: 'crow_scout', x: 760, y: 175, patrol: [620, 860] }
        ],
        props: [
          { kind: 'banner', x: 560, y: 102, text: age >= 100 ? 'GEN-3 CHAI  •  RS. 9,500' : (age >= 40 ? "SHARMA-JI: 'BETA KAL AANA'" : 'CHAI + PARLE-G: RS. 10 • NO UDHAR') },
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
            { kind: 'banner', x: 700, y: 108, text: age >= 60 ? 'NO PARKING • PUNCTURE GUARANTEE' : 'WAITLIST: 4,09,112 • CHAPPAL ZONE' }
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
          { x: 654, y: 236, w: 44, h: 64, to: 'records:counter', tx: 78, ty: 268, label: 'RECORDS →' },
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
          { kind: 'banner', x: 560, y: 102, text: sarkariOpen ? 'AADHAAR + PAN OK — APPROVED' : 'LUNCH BREAK: 1:00–4:30 PM' }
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
          { kind: 'banner', x: 320, y: 98, text: bosses.yaksha ? 'GATE PASSED — SERVER BACK' : 'TOKEN 001 • SERVER DOWN' }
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
          { x: 582, y: 236, w: 44, h: 64, to: 'cinema:lobby', tx: 78, ty: 268, label: 'TALKIES →' },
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
          { x: 242, y: 174, w: 44, h: 64, to: 'cinema:screen', tx: 76, ty: 268, label: bosses.token_serpent ? 'SERPENT ✓' : 'CINEMA SCREEN' },
          { x: 444, y: 174, w: 44, h: 64, to: 'records:vault', tx: 76, ty: 268, label: bosses.notary_twins ? 'TWINS ✓' : 'RECORDS VAULT' },
          { x: 646, y: 174, w: 44, h: 64, to: 'train:engine', tx: 76, ty: 268, label: bosses.power_lineman ? 'LINEMAN ✓' : 'TRAIN ENGINE' },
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
      return KP.getRoomDef('cinema:screen', save);
    }

    // ==================== PHASE 4 — AREA 3: FLOODED CINEMA (6 rooms) ====================
    if (roomKey === 'cinema:lobby') {
      return {
        area: 'cinema',
        indoor: true,
        interiorKind: 'cinema',
        name: age >= 100 ? 'Sangeet Talkies — Ash Reel' : 'Flooded Cinema — Foyer',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 300, y: 238, w: 140, h: 12 },
          { x: 520, y: 204, w: 140, h: 12 }
        ],
        tapri: { x: 118, y: 300 },
        npcs: [
          { id: 'projectionist', name: age >= 80 ? 'Ustad Reel-wala (Shade)' : 'Ustad Reel-wala', x: 224, y: 300 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'stepwell:baoli', tx: 582, ty: 268, label: '← BAOLI' },
          {
            x: 564, y: 140, w: 46, h: 64, to: 'cinema:screen', tx: 520, ty: 268,
            label: p.cinemaShortcut ? 'SCREEN SHORTCUT' : 'SEALED DOOR',
            locked: !p.cinemaShortcut
          },
          { x: 892, y: 236, w: 46, h: 64, to: 'cinema:stalls', tx: 78, ty: 268, label: 'STALLS →' }
        ],
        enemies: [
          { id: 80, type: 'ticket_scalper', x: 690, y: 258, patrol: [520, 840] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'SANGEET TALKIES • EST. 1984 • NO SMOKING' }
        ]
      };
    }

    if (roomKey === 'cinema:stalls') {
      return {
        area: 'cinema',
        indoor: true,
        interiorKind: 'cinema',
        name: 'Lower Stalls (Flooded)',
        width: 960,
        waterY: age >= 90 ? 294 : 272,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 238, w: 120, h: 12, label: 'ROW D' },
          { x: 350, y: 196, w: 140, h: 12, label: 'DRY AISLE' },
          { x: 560, y: 238, w: 130, h: 12, label: 'ROW B' },
          { x: 740, y: 196, w: 110, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'cinema:lobby', tx: 852, ty: 268, label: '← FOYER' },
          { x: 454, y: 236, w: 46, h: 64, to: 'cinema:pit', tx: 78, ty: 268, label: 'SUMP ↓' },
          { x: 896, y: 236, w: 44, h: 64, to: 'cinema:balcony', tx: 78, ty: 268, label: 'BALCONY →' }
        ],
        enemies: [
          { id: 81, type: 'ticket_scalper', x: 320, y: 258, patrol: [160, 520] },
          { id: 82, type: 'crow_scout', x: 540, y: 148, patrol: [340, 740] },
          { id: 83, type: 'ticket_scalper', x: 740, y: 258, patrol: [560, 860] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'STALLS RS. 20 • HOUSEFULL • BLACK BANNED' }
        ]
      };
    }

    if (roomKey === 'cinema:balcony') {
      return {
        area: 'cinema',
        indoor: true,
        interiorKind: 'cinema',
        name: 'Dress Circle Balcony',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 236, w: 130, h: 12 },
          { x: 380, y: 196, w: 180, h: 12, label: 'BOX SEATS' },
          { x: 630, y: 236, w: 130, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'cinema:stalls', tx: 856, ty: 268, label: '← STALLS' },
          { x: 894, y: 236, w: 46, h: 64, to: 'cinema:booth', tx: 78, ty: 268, label: 'BOOTH →' }
        ],
        enemies: [
          { id: 84, type: 'ticket_scalper', x: 450, y: 258, patrol: [260, 640] },
          { id: 85, type: 'auntie', x: 740, y: 260, patrol: [580, 850] }
        ],
        pickups: !save.flags.intervalReelFound ? [
          { id: 'quest_interval_reel', kind: 'quest', questId: 'intervalReel', x: 470, y: 172, label: '35MM INTERVAL REEL' }
        ] : [],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'INTERVAL: SAMOSA RS. 15 • CHAI RS. 10' }
        ]
      };
    }

    if (roomKey === 'cinema:booth') {
      return {
        area: 'cinema',
        indoor: true,
        interiorKind: 'cinema',
        name: 'Projection Booth — 35mm',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 236, w: 120, h: 12 },
          { x: 400, y: 204, w: 140, h: 12 },
          { x: 630, y: 236, w: 120, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'cinema:balcony', tx: 852, ty: 268, label: '← BALCONY' },
          {
            x: 892, y: 236, w: 46, h: 64, to: 'cinema:screen', tx: 76, ty: 268,
            label: p.cinemaReelSolved ? 'MAIN SCREEN →' : 'REELS LOCKED',
            locked: !p.cinemaReelSolved
          }
        ],
        cinemaReels: [
          { id: 1, x: 240, y: 236, label: 'PART 1' },
          { id: 2, x: 470, y: 204, label: 'INTERVAL' },
          { id: 3, x: 690, y: 236, label: 'CLIMAX' }
        ],
        enemies: [
          { id: 86, type: 'ticket_scalper', x: 380, y: 258, patrol: [220, 620] },
          { id: 87, type: 'vetal', x: 760, y: 266, patrol: [620, 860] }
        ],
        pickups: p.cinemaReelSolved && save.foundTotkas.indexOf('samosa_amulet') < 0 ? [
          { id: 'totka_samosa', kind: 'totka', totkaId: 'samosa_amulet', x: 470, y: 178, label: 'INTERVAL SAMOSA' }
        ] : [],
        props: [
          { kind: 'banner', x: 480, y: 92, text: p.cinemaReelSolved ? 'PROJECTOR ROLLING!' : 'SYNC REELS: PART 1 → INTERVAL → CLIMAX' }
        ]
      };
    }

    if (roomKey === 'cinema:pit') {
      return {
        area: 'cinema',
        indoor: true,
        interiorKind: 'cinema',
        name: 'Orchestra Sump',
        width: 720,
        waterY: age >= 90 ? 295 : 276,
        solids: [
          { x: 0, y: 300, w: 720, h: 60 },
          { x: 180, y: 236, w: 120, h: 12 },
          { x: 380, y: 200, w: 150, h: 12, label: 'FDFS STASH' }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'cinema:stalls', tx: 454, ty: 268, label: '↑ STALLS' },
          {
            x: 648, y: 236, w: 46, h: 64, to: 'cinema:lobby', tx: 564, ty: 172,
            label: p.cinemaShortcut ? '← FOYER' : 'SHORTCUT [USE LEVER]',
            locked: !p.cinemaShortcut
          }
        ],
        puzzle: { kind: 'cinema_lever', x: 560, y: 300 },
        enemies: [
          { id: 88, type: 'vetal', x: 310, y: 266, patrol: [180, 520] }
        ],
        pickups: !save.flags.cinemaStashFound ? [
          { id: 'stash_fdfs', kind: 'karma', amount: 140, flag: 'cinemaStashFound', x: 455, y: 176, label: '1996 FDFS TICKET (+140K)' }
        ] : [],
        props: [
          { kind: 'banner', x: 360, y: 94, text: 'FIRST DAY FIRST SHOW • 1996' }
        ]
      };
    }

    if (roomKey === 'cinema:screen') {
      return {
        area: 'cinema',
        indoor: true,
        interiorKind: 'cinema',
        name: 'Main Screen — Queue Serpent',
        width: 640,
        bossRoom: 'token_serpent',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 100, y: 236, w: 112, h: 12 },
          { x: 428, y: 236, w: 112, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'cinema:booth', tx: 852, ty: 268, label: '← BOOTH', bossLock: 'token_serpent' },
          {
            x: 566, y: 236, w: 46, h: 64, to: 'cinema:lobby', tx: 564, ty: 172,
            label: p.cinemaShortcut ? '← FOYER' : 'HATCH [LOCKED]',
            locked: !p.cinemaShortcut,
            bossLock: 'token_serpent'
          }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 320, y: 96, text: bosses.token_serpent ? 'SHOW OVER • REEL-FOCUS!' : 'NOW SERVING TOKEN • MOBILE OFF' }
        ]
      };
    }

    if (roomKey === 'annex:twins') {
      return KP.getRoomDef('records:vault', save);
    }

    // ==================== PHASE 4 — AREA 1: NIGHT TRAIN (6 rooms) ====================
    if (roomKey === 'train:platform') {
      return {
        area: 'train',
        name: age >= 100 ? 'Platform 00 — Ghost Mail' : 'Night Train — Platform 00',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 260, y: 238, w: 150, h: 12 },
          { x: 520, y: 204, w: 120, h: 12 }
        ],
        tapri: { x: 132, y: 300 },
        npcs: [
          { id: 'station_master', name: age >= 80 ? 'Station Master (Shade)' : 'Station Master Rao', x: 224, y: 300 }
        ],
        doors: [
          { x: 24, y: 236, w: 42, h: 64, to: 'bazaar:tapri', tx: 778, ty: 268, label: '← TAPRI' },
          {
            x: 558, y: 140, w: 44, h: 64, to: 'train:engine', tx: 520, ty: 268,
            label: p.trainShortcut ? 'CAB SHORTCUT' : 'LOCKED HATCH',
            locked: !p.trainShortcut
          },
          { x: 896, y: 236, w: 46, h: 64, to: 'train:sleeper', tx: 76, ty: 268, label: 'COACH S-4 →' }
        ],
        enemies: [
          { id: 50, type: 'tt_inspector', x: 640, y: 258, patrol: [480, 840] },
          { id: 51, type: 'crow_scout', x: 760, y: 168, patrol: [540, 860] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 98, text: age >= 100 ? '00:00 PRALAYA EXPRESS' : '00:00 TATKAL MAIL • RAC-99' }
        ]
      };
    }

    if (roomKey === 'train:sleeper') {
      return {
        area: 'train',
        indoor: true,
        interiorKind: 'train_car',
        name: 'Sleeper Coach S-4',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 238, w: 120, h: 12, label: 'LOWER BERTH' },
          { x: 350, y: 186, w: 120, h: 12, label: 'MIDDLE BERTH' },
          { x: 540, y: 238, w: 120, h: 12, label: 'BERTH 42' },
          { x: 710, y: 186, w: 120, h: 12, label: 'UPPER RACK' }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'train:platform', tx: 856, ty: 268, label: '← PLATFORM' },
          { x: 896, y: 236, w: 44, h: 64, to: 'train:pantry', tx: 76, ty: 268, label: 'PANTRY →' }
        ],
        enemies: [
          { id: 52, type: 'tt_inspector', x: 340, y: 258, patrol: [200, 560] },
          { id: 53, type: 'stamp_clerk', x: 640, y: 264, patrol: [500, 820] },
          { id: 54, type: 'tt_inspector', x: 760, y: 144, patrol: [710, 820] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 94, text: 'SIDE LOWER CLAIMED • NO STANDING' }
        ]
      };
    }

    if (roomKey === 'train:pantry') {
      return {
        area: 'train',
        indoor: true,
        interiorKind: 'train_car',
        name: 'Pantry Car — Kettles',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 160, y: 238, w: 120, h: 12 },
          { x: 330, y: 204, w: 180, h: 12, label: 'GALLEY COUNTER' },
          { x: 560, y: 238, w: 120, h: 12 },
          { x: 720, y: 196, w: 110, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'train:sleeper', tx: 856, ty: 268, label: '← SLEEPER' },
          { x: 896, y: 236, w: 44, h: 64, to: 'train:ac', tx: 76, ty: 268, label: 'AC COACH →' }
        ],
        enemies: [
          { id: 55, type: 'auntie', x: 410, y: 260, patrol: [260, 560] },
          { id: 56, type: 'tt_inspector', x: 690, y: 258, patrol: [540, 840] },
          { id: 57, type: 'crow_scout', x: 540, y: 146, patrol: [300, 780] }
        ],
        pickups: !save.flags.berthPassFound ? [
          { id: 'quest_berth_pass', kind: 'quest', questId: 'berthPass', x: 420, y: 180, label: 'STAMPED BERTH PASS' }
        ] : [],
        props: [
          { kind: 'banner', x: 480, y: 94, text: 'VEG BIRYANI = PULAO • CUTLET RS. 30' }
        ]
      };
    }

    if (roomKey === 'train:ac') {
      return {
        area: 'train',
        indoor: true,
        interiorKind: 'train_car',
        name: 'AC First-Class — Blackout',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 236, w: 120, h: 12 },
          { x: 400, y: 204, w: 140, h: 12 },
          { x: 630, y: 236, w: 120, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'train:pantry', tx: 856, ty: 268, label: '← PANTRY' },
          {
            x: 894, y: 236, w: 46, h: 64, to: 'train:roof', tx: 76, ty: 268,
            label: p.trainChainSolved ? 'ROOF HATCH →' : 'CHAIN LOCKED',
            locked: !p.trainChainSolved
          }
        ],
        trainChains: [
          { id: 1, x: 240, y: 236, label: 'CHAIN 1' },
          { id: 2, x: 470, y: 204, label: 'CHAIN 2' },
          { id: 3, x: 690, y: 236, label: 'CHAIN 3' }
        ],
        enemies: [
          { id: 58, type: 'tt_inspector', x: 380, y: 258, patrol: [220, 620] },
          { id: 59, type: 'vetal', x: 760, y: 266, patrol: [620, 860] }
        ],
        pickups: p.trainChainSolved && save.foundTotkas.indexOf('brass_whistle') < 0 ? [
          { id: 'totka_whistle', kind: 'totka', totkaId: 'brass_whistle', x: 470, y: 178, label: "GUARD'S WHISTLE" }
        ] : [],
        props: [
          { kind: 'banner', x: 480, y: 92, text: p.trainChainSolved ? 'EMERGENCY STOP RELEASED' : 'AC 16°C (BLANKET GAYAB) • 3→1→2' }
        ]
      };
    }

    if (roomKey === 'train:roof') {
      return {
        area: 'train',
        indoor: false,
        name: 'Coupled Roof Run',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 238, w: 150, h: 12, label: 'CAR A ROOF' },
          { x: 400, y: 218, w: 150, h: 12, label: 'CAR B ROOF' },
          { x: 630, y: 238, w: 160, h: 12, label: 'LOCO TENDER' }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'train:ac', tx: 854, ty: 268, label: '← AC COACH' },
          { x: 896, y: 236, w: 44, h: 64, to: 'train:engine', tx: 76, ty: 268, label: 'ENGINE CAB →' }
        ],
        enemies: [
          { id: 60, type: 'crow_scout', x: 320, y: 168, patrol: [140, 560] },
          { id: 61, type: 'tt_inspector', x: 510, y: 176, patrol: [400, 540] },
          { id: 62, type: 'crow_scout', x: 740, y: 162, patrol: [560, 880] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'MIND THE OVERHEAD WIRE!' }
        ]
      };
    }

    if (roomKey === 'train:engine') {
      return {
        area: 'train',
        indoor: true,
        interiorKind: 'substation',
        name: 'Engine Cab — Power-Cut',
        width: 640,
        bossRoom: 'power_lineman',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 112, y: 236, w: 100, h: 12 },
          { x: 428, y: 236, w: 100, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'train:roof', tx: 856, ty: 268, label: '← ROOF', bossLock: 'power_lineman' },
          {
            x: 566, y: 236, w: 46, h: 64, to: 'train:platform', tx: 558, ty: 172,
            label: p.trainShortcut ? '← PLATFORM 00' : 'SHORTCUT [LOCKED]',
            locked: !p.trainShortcut,
            bossLock: 'power_lineman'
          }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 320, y: 96, text: bosses.power_lineman ? 'POWER & RAIL-DASH RESTORED' : 'LOAD SHEDDING CAB' }
        ]
      };
    }

    if (roomKey === 'annex:lineman') {
      return KP.getRoomDef('train:engine', save);
    }

    // ==================== PHASE 4 — AREA 2: RECORDS ROOM (6 rooms) ====================
    if (roomKey === 'records:counter') {
      return {
        area: 'records',
        indoor: true,
        interiorKind: 'records',
        name: age >= 100 ? 'RTI Counter #07 — Ash File' : 'Records — RTI Counter #07',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 300, y: 238, w: 140, h: 12 },
          { x: 520, y: 204, w: 140, h: 12 }
        ],
        tapri: { x: 118, y: 300 },
        npcs: [
          { id: 'babu_sharma', name: age >= 80 ? 'Babu Sharma (Retd. Ghost)' : 'Babu Sharma', x: 224, y: 300 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'sarkari:lobby', tx: 654, ty: 268, label: '← LOBBY' },
          {
            x: 564, y: 140, w: 46, h: 64, to: 'records:vault', tx: 520, ty: 268,
            label: p.recordsShortcut ? 'VAULT SHORTCUT' : 'SEALED HATCH',
            locked: !p.recordsShortcut
          },
          { x: 892, y: 236, w: 46, h: 64, to: 'records:stacks', tx: 78, ty: 268, label: 'LAL BASTAS →' }
        ],
        enemies: [
          { id: 70, type: 'redtape_ghost', x: 690, y: 258, patrol: [520, 840] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'XEROX RS. 2 • GAZETTED ATTESTATION REQ.' }
        ]
      };
    }

    if (roomKey === 'records:stacks') {
      return {
        area: 'records',
        indoor: true,
        interiorKind: 'records',
        name: 'Lal-Basta Stacks',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 238, w: 120, h: 12, label: 'ALMIRAH A-1' },
          { x: 350, y: 188, w: 140, h: 12, label: 'SEC. 420 FILES' },
          { x: 560, y: 238, w: 130, h: 12, label: 'ALMIRAH B-9' },
          { x: 740, y: 196, w: 110, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'records:counter', tx: 852, ty: 268, label: '← RTI COUNTER' },
          { x: 454, y: 236, w: 46, h: 64, to: 'records:basement', tx: 78, ty: 268, label: 'BASEMENT ↓' },
          { x: 896, y: 236, w: 44, h: 64, to: 'records:xerox', tx: 78, ty: 268, label: 'XEROX →' }
        ],
        enemies: [
          { id: 71, type: 'redtape_ghost', x: 300, y: 258, patrol: [160, 520] },
          { id: 72, type: 'stamp_clerk', x: 650, y: 264, patrol: [520, 820] },
          { id: 73, type: 'redtape_ghost', x: 780, y: 154, patrol: [740, 840] }
        ],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'LAL BASTA ARCHIVE • DO NOT BEND' }
        ]
      };
    }

    if (roomKey === 'records:xerox') {
      return {
        area: 'records',
        indoor: true,
        interiorKind: 'records',
        name: 'Photocopy & Stamp Room',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 190, y: 236, w: 120, h: 12 },
          { x: 380, y: 200, w: 170, h: 12, label: 'XEROX COUNTER' },
          { x: 630, y: 236, w: 130, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'records:stacks', tx: 856, ty: 268, label: '← STACKS' },
          { x: 894, y: 236, w: 46, h: 64, to: 'records:microfilm', tx: 78, ty: 268, label: 'INDEX →' }
        ],
        enemies: [
          { id: 74, type: 'redtape_ghost', x: 440, y: 258, patrol: [260, 620] },
          { id: 75, type: 'auntie', x: 740, y: 260, patrol: [580, 850] }
        ],
        pickups: !save.flags.form16aFound ? [
          { id: 'quest_form16a', kind: 'quest', questId: 'form16a', x: 465, y: 176, label: 'FORM 16A (ATTESTED)' }
        ] : [],
        props: [
          { kind: 'banner', x: 480, y: 92, text: 'TONER LOW • BRING OWN STAPLE PIN' }
        ]
      };
    }

    if (roomKey === 'records:microfilm') {
      return {
        area: 'records',
        indoor: true,
        interiorKind: 'records',
        name: 'Microfilm Index — 1950–2026',
        width: 960,
        solids: [
          { x: 0, y: 300, w: 960, h: 60 },
          { x: 180, y: 236, w: 120, h: 12 },
          { x: 400, y: 204, w: 140, h: 12 },
          { x: 630, y: 236, w: 120, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'records:xerox', tx: 852, ty: 268, label: '← XEROX' },
          {
            x: 892, y: 236, w: 46, h: 64, to: 'records:vault', tx: 76, ty: 268,
            label: p.recordsIndexSolved ? 'TWIN VAULT →' : 'INDEX LOCKED',
            locked: !p.recordsIndexSolved
          }
        ],
        recordCabinets: [
          { id: 1, x: 240, y: 236, label: '1950' },
          { id: 2, x: 470, y: 204, label: '1991' },
          { id: 3, x: 690, y: 236, label: '2026' }
        ],
        enemies: [
          { id: 76, type: 'redtape_ghost', x: 380, y: 258, patrol: [220, 620] },
          { id: 77, type: 'vetal', x: 760, y: 266, patrol: [620, 860] }
        ],
        pickups: p.recordsIndexSolved && save.foundTotkas.indexOf('carbon_copy') < 0 ? [
          { id: 'totka_carbon', kind: 'totka', totkaId: 'carbon_copy', x: 470, y: 178, label: 'CARBON COPY' }
        ] : [],
        props: [
          { kind: 'banner', x: 480, y: 92, text: p.recordsIndexSolved ? 'INDEX APPROVED — VAULT OPEN' : 'FILE ORDER: 1950 → 1991 → 2026' }
        ]
      };
    }

    if (roomKey === 'records:basement') {
      return {
        area: 'records',
        indoor: true,
        interiorKind: 'records',
        name: 'Rusted Almirah Pit',
        width: 720,
        solids: [
          { x: 0, y: 300, w: 720, h: 60 },
          { x: 180, y: 236, w: 120, h: 12 },
          { x: 380, y: 200, w: 150, h: 12, label: '1996 STASH' }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'records:stacks', tx: 454, ty: 268, label: '↑ STACKS' },
          {
            x: 648, y: 236, w: 46, h: 64, to: 'records:counter', tx: 564, ty: 172,
            label: p.recordsShortcut ? '← COUNTER' : 'SHORTCUT [USE LEVER]',
            locked: !p.recordsShortcut
          }
        ],
        puzzle: { kind: 'records_lever', x: 560, y: 300 },
        enemies: [
          { id: 78, type: 'vetal', x: 310, y: 266, patrol: [180, 520] }
        ],
        pickups: !save.flags.recordsStashFound ? [
          { id: 'stash_nokia', kind: 'karma', amount: 125, flag: 'recordsStashFound', x: 455, y: 176, label: '1996 BILL (+125K)' }
        ] : [],
        props: [
          { kind: 'banner', x: 360, y: 94, text: 'FOUND: NOKIA BILL & SHARMA-JI PEN' }
        ]
      };
    }

    if (roomKey === 'records:vault') {
      return {
        area: 'records',
        indoor: true,
        interiorKind: 'court',
        name: 'Twin Vault — Notary Twins',
        width: 640,
        bossRoom: 'notary_twins',
        solids: [
          { x: 0, y: 300, w: 640, h: 60 },
          { x: 248, y: 228, w: 144, h: 12 }
        ],
        doors: [
          { x: 22, y: 236, w: 42, h: 64, to: 'records:microfilm', tx: 852, ty: 268, label: '← INDEX', bossLock: 'notary_twins' },
          {
            x: 566, y: 236, w: 46, h: 64, to: 'records:counter', tx: 564, ty: 172,
            label: p.recordsShortcut ? '← COUNTER' : 'HATCH [LOCKED]',
            locked: !p.recordsShortcut,
            bossLock: 'notary_twins'
          }
        ],
        enemies: [],
        props: [
          { kind: 'banner', x: 320, y: 96, text: bosses.notary_twins ? 'DUPLICATE APPROVED • DOUBLE-STAMP!' : 'NO BLUE INK • DUAL SIGNATURE REQ.' }
        ]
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
          { who: 'chaiwala', name: 'SHARMA-JI (REFLECTION)', tone: 390, text: 'Jhingur! You dove right through the culvert puddle after Kaga! Good news: great-grandpa\'s Tapri #04 reflection stayed open — cutting chai & Parle-G still Rs. 10!' },
          { who: 'chaiwala', name: 'SHARMA-JI (REFLECTION)', tone: 390, text: 'Case ' + cn + ': Parry white glints with K/RMB (Kavach), dodge red flashes! Stamp Thappa seals and hit U/MMB to CANCEL — whiffing U backdates +1 year!' }
        ]
      };
    }

    if (npcId === 'engineer') {
      return {
        openShop: true,
        lines: [
          { who: 'engineer', name: 'JUGAAD ENGINEER', tone: 360, text: age >= 60 ? 'Even my Fevicol dried up across your adjournments, beta! Bring karma — I tune chai-strainers, brass rims & railway straps.' : 'Solid schoolbag salvage! A rubber band, some Fevicol, and pure jugaad — I upgrade Kavach rims, court stamps & Haldi vials. Spend karma?' }
        ]
      };
    }

    if (npcId === 'auntie') {
      save.npcMemory.auntieRoasts = (save.npcMemory.auntieRoasts || 0) + 1;
      if (!save.flags.metAuntie) {
        return {
          lines: [
            { who: 'auntie', name: 'GOSSIP AUNTIE', tone: 510, text: age >= 50 ? 'Haan bhai, Sharma-ji\'s son cleared UPSC at 21 — you\'re still in Patal chasing a chai lease!' : 'Arre, the schoolboy from Tapri #04! Sharma-ji\'s son already got a government quarter and you\'re losing shadows to crows?' },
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
          { who: 'auntie', name: 'GOSSIP AUNTIE', tone: 510, text: 'Baoli valves go HIGH → MID → LOW (2, 1, 3). And Records Room files go 1950 → 1991 → 2026. Don\'t tell everyone I sent a WhatsApp forward!' }
        ]
      };
    }

    if (npcId === 'projectionist') {
      var qr = save.quests ? save.quests.intervalReel : 0;
      if (qr === 2) {
        return {
          questTurnIn: 'intervalReel',
          lines: [
            { who: 'projectionist', name: age >= 80 ? 'USTAD REEL-WALA (SHADE)' : 'USTAD REEL-WALA', tone: 350,
              text: age >= 100
                ? 'One hundred years of Interval! The samosas fossilized, yet you brought the 35mm reel! Take 380 karma — and I\'ll unseal the Pralaya Auditor!'
                : (age >= 40
                  ? 'Half a century since the morning show stopped! Take 250 karma for saving the reel!'
                  : 'First-day print intact! Take 160 karma — thread the booth reels PART 1 → INTERVAL → CLIMAX to reach the Main Screen!') }
          ]
        };
      }
      if (qr >= 3) {
        return {
          lines: [
            { who: 'projectionist', name: age >= 80 ? 'USTAD REEL-WALA (SHADE)' : 'USTAD REEL-WALA', tone: 350,
              text: age >= 100 ? 'Pralaya Auditor waiting in Tribunal right wing. Break his debt with perfect parries!' : 'Beat the Token Queue Serpent on the Main Screen to unlock Reel-Focus (+parry window & heal on perfect parry!).' }
          ]
        };
      }
      return {
        questStart: 'intervalReel',
        lines: [
          { who: 'projectionist', name: age >= 80 ? 'USTAD REEL-WALA (SHADE)' : 'USTAD REEL-WALA', tone: 350,
            text: age >= 40 ? 'Black-ticket scalpers flooded the stalls decades ago! Retrieve the 35mm Interval Reel from the Balcony for a bigger late-show bounty.' : 'Monsoon broke the matinee! Bring back the 35mm Interval Reel from Dress Circle Balcony (Booth order: PART 1 → INTERVAL → CLIMAX).' }
        ]
      };
    }

    if (npcId === 'babu_sharma') {
      var qf = save.quests ? save.quests.form16a : 0;
      if (qf === 2) {
        return {
          questTurnIn: 'form16a',
          lines: [
            { who: 'babu_sharma', name: age >= 80 ? 'BABU SHARMA (RETD.)' : 'BABU SHARMA', tone: 310,
              text: age >= 100
                ? 'A century later and the office printer finally stopped saying PC LOAD LETTER! Take 350 karma — and I\'ll unseal the secret Pralaya Audit chamber in the Tribunal!'
                : (age >= 40
                  ? 'Two Pay Commissions passed while you walked from the Xerox Room! Still, Form 16A is attested — take 230 karma.'
                  : 'Proper photocopy AND attested! Rare sight. Take 150 karma — sort Microfilm Index 1950 → 1991 → 2026 to open the Twin Vault!') }
          ]
        };
      }
      if (qf >= 3) {
        return {
          lines: [
            { who: 'babu_sharma', name: age >= 80 ? 'BABU SHARMA (RETD.)' : 'BABU SHARMA', tone: 310,
              text: age >= 100 ? 'Pralaya RTI cleared! Go confront the Auditor in the Tribunal right wing.' : 'Remember: Vault hatch opens once both Notary Twins drop within 6 seconds!' }
          ]
        };
      }
      return {
        questStart: 'form16a',
        lines: [
          { who: 'babu_sharma', name: age >= 80 ? 'BABU SHARMA (RETD.)' : 'BABU SHARMA', tone: 310,
            text: age >= 40 ? 'Lunch break just ended... forty years ago! Fetch my attested Form 16A from the Photocopy Room — late files pay bigger karma.' : 'Without attested Form 16A, nothing moves! Grab it from the Photocopy Room (Microfilm Index order: 1950 → 1991 → 2026).' }
        ]
      };
    }

    if (npcId === 'station_master') {
      var q = save.quests ? save.quests.ticketLedger : 0;
      if (q === 2) {
        return {
          questTurnIn: 'ticketLedger',
          lines: [
            { who: 'station_master', name: age >= 80 ? 'STATION MASTER (SHADE)' : 'STATION MASTER RAO', tone: 320,
              text: age >= 100
                ? 'A century overdue and you STILL brought the Stamped Berth Pass! Take 320 karma — and I\'ll unseal the Pralaya Audit chamber in the Tribunal!'
                : (age >= 40
                  ? 'Forty years late, beta... still, my ledger accepts valid ink! Take 220 karma for your trouble.'
                  : 'Right on time! Stamped Berth Pass logged. Here is 140 karma — pull emergency chains 3 → 1 → 2 inside the AC Coach!') }
          ]
        };
      }
      if (q >= 3) {
        return {
          lines: [
            { who: 'station_master', name: age >= 80 ? 'STATION MASTER (SHADE)' : 'STATION MASTER RAO', tone: 320,
              text: age >= 100 ? 'Pralaya Express boarding never stops. Check the Tribunal right wing — the Auditor awaits!' : 'Engine Cab shortcut unlocked once Power-Cut Lineman yields. Mind the glare in the dark!' }
          ]
        };
      }
      return {
        questStart: 'ticketLedger',
        lines: [
          { who: 'station_master', name: age >= 80 ? 'STATION MASTER (SHADE)' : 'STATION MASTER RAO', tone: 320,
            text: age >= 40 ? 'You missed the 1996 Night Mail by decades! Bring my Stamped Berth Pass from the Pantry Car — the older your file, the higher the late-fee bounty.' : 'Ticket Examiner TTEs locked the AC Coach. Bring my Stamped Berth Pass from the Pantry Car for a bounty! (Chain order: 3 → 1 → 2.)' }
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
