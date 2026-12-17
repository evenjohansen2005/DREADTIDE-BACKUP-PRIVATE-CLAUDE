/* THE SLICE, FIGHT half (contract: SPEC.md in this folder). Canvas #fight: the world, the fighters, small bars over heads,
   damage numbers and deck words. No buttons, plates, counters or card art here: that is hud.js, which reads window.SLICE.
   Built on: the dojo engine (window.DJ), the swarm lanes s1-s3, the m1 enemy cast and the SPLIT kit (parts/p6-splitter):
   a card plays its swarm clip IN PLACE on the live enemies with the real damage numbers. Live loop after core2/f.
   Nothing outside this folder is edited. */
(function () {
  'use strict';
  /* ------------------------------------------------------------ knobs (every number in one place) */
  var KN = {
    scale: 2, hxS: 400, gyS: 500, heroX: 92,          // ONE whole scale (captain 58 art px x2 = 116 px); captain's feet at stage x 400, y 500 (art x 92, y 126 = the clips' own coordinates)
    slots3: [272, 317, 362], slots2: [292, 342], slots1: [292], gap: 45, bossX: 351, walk: 0.24, feet: [0, -2, 1], waveSpd: 0.55,   // enemies' feet at stage x 760/850/940 (three), 800/900 (two); boss at 900
    crewX: [42, -0.5], crewY: 123,                                                                                    // crew feet at stage x 300 and 215, 6 px higher than his
    heroHp: 1000, swingEvery: 700, baseDmg: [40, 60], crit: 0.20, critMul: 2, critSize: 1.4, critStop: 70, sweep: 0.5, sweep2: 0.7, lvDmg: 0.10, lvHp: 0.10, lastStand: 1.5,
    dashMs: 180, slashMs: 120, slashHit: 40, retMs: 260, hitStop: 40, reach: 60,                                      // captain's basic attack: dash to 30 px in front of the target, slash, back
    tellMs: 300, sprintMs: 220, strikeMs: 90, hopMs: 300, hopH: 16, foeReach: 40, toCrew: 0.25,                       // a regular's melee: tell on his spot, sprint, strike, hop back in an arc
    waves: { a: ['m1_swinger', 'm1_gunner', 'm1_hatch'], b: ['m1_keg', 'm1_brawler', 'm1_gunner'], elite: ['m1_hatch', 'm1_brawler'] },   // wave 2: MELEE, GUN, LOB; wave 3 brings the REACH man; wave 4 = elite + LOB + REACH
    gaps: { NEAR: 200, MID: 280, FAR: 360 }, gap0: 'MID', gapMs: 400, gapFront: [26, 26], dashMax: 300,   // rest gap presets (stage px, captain's front edge to the nearest enemy's front edge); keys 1/2/3
    range: { captain: 'MELEE', wren: 'GUN', sorrel: 'LOB', m1_powder: 'MELEE', m1_flounder: 'MELEE', m1_puffer: 'MELEE', m1_swinger: 'MELEE', m1_keg: 'MELEE', m1_gunner: 'GUN', m1_hatch: 'LOB', m1_brawler: 'REACH', m1_chief: 'MELEE', warden: 'MELEE' },   // the four attack ranges
    gunAim: 250, gunFly: 80, lobFly: 450, lobTell: 300, reachTell: 300, reachOut: 140, reachIn: 260, reachHold: 60,
    shotMs: 260, lobMs: 300, dodge: 0.25, dodgeMs: 380, dodgePx: 12, heal: 55, healEvery: 8000, numJoin: 500, clipDash: 200,
    crewEvery: 1500, crewDmg: [26, 34], healWave: 0.10, secondWind: 0.15, secondWindTo: 0.5, pushedMs: 1500,
    tier: {
      fodder: { hp: 60, dmg: 12, tell: 250, dash: 150, gap: [1500, 2100], coin: 3, xp: 5, ids: ['m1_powder', 'm1_flounder', 'm1_puffer'] },
      regular: { hp: 220, dmg: 25, tell: 300, dash: 220, gap: [900, 1300], coin: 6, xp: 12, ids: ['m1_swinger', 'm1_keg', 'm1_gunner', 'm1_brawler', 'm1_hatch'], ranged: { m1_gunner: 1 } },
      elite: { hp: 300, dmg: 60, tell: 550, dash: 250, gap: [1300, 1800], coin: 20, xp: 40, ids: ['m1_chief'] },
      boss: { hp: 5400, dmg: 95, tell: 400, dash: 250, gap: [1300, 1800], coin: 0, xp: 80, ids: ['warden'] }
    },
    waveHp: 0.15, seaMul: 1.25, finishOne: 0.25, finishAll: 0.35,
    bossSegs: 3, breakAt: [0.5, 0.62, 0.62], crewHp: 220, crewShare: 0.4, openMul: 1.5, stageSpd: [1, 0.75, 0.6], throwDmg: 80, ultBoss: 0.4,
    /* the Warden (warden.js): SWING = dmg (shared with a mate), THROW = throwDmg, SLAM = blowDmg of our max HP, REACH SLAM = throwDmg on each of its two contacts */
    wPx: 930, wStride: 120, wReach: 44, wGap: [500, 900], wFirst: 300, wKb: 0.4, wHd: 118, wLists: [['swing', 'throw'], ['reach', 'swing', 'throw'], ['slam', 'swing', 'reach', 'throw']],
    wDeaths: ['death', 'death2'], wChest: { death: 1100, death2: 1900 },
    breakMs: 2500, blowWind: 1500, blowDmg: 0.35, blowDelay: 600, segCoin: 40, bossCoin: 150, rewardMs: 2600,
    autoDelay: 1200, charge0: 0.4, stopHit: 60, stopFin: 120, clipTailHit: 380, clipTailKill: 650,
    xpMax0: 60, xpGrow: 1.6, clearCoin: 10, chestMs: 2600,
    bossName: 'THE HARBOUR WARDEN'
  };
  var CARD = {   // power = damage of the HIT form on the target; the KILL form is at least double and never less than the target's HP
    keel: { range: 'MELEE', name: 'KEEL BREAKER', word: 'KEEL', clip: 's1/keelS', spread: 'splash', pct: 0.5, power: 150, sec: 4, fx: 142 },
    smoke: { range: 'REACH', name: 'SMOKE FAN', word: 'SMOKE', clip: 's2/smokefan_s', spread: 'chain', pct: 0.6, power: 130, sec: 7, fx: 142 },
    moon: { range: 'REACH', name: 'MOONWELL', word: 'MOON', clip: 's1/moonwellS', spread: 'all', pct: 0.8, power: 120, sec: 10, fx: 142 },
    sky: { range: 'LOB', name: 'SKYFIRE SALUTE', word: 'SKYFIRE', clip: 's2/skyfire_s', spread: 'all', pct: 1, power: 600, sec: 25, fx: 142, ult: 1 },
    snuff: { range: 'MELEE', name: 'LANTERN SNUFF', word: 'SNUFF', clip: 's1/lanternS', spread: 'pierce', pct: 0.7, power: 160, sec: 10, fx: 142 },
    wire: { range: 'REACH', name: 'LIVE WIRE', word: 'WIRE', clip: 's3/wireS', spread: 'chain', pct: 0.7, power: 160, sec: 10, fx: 166 },
    beacon: { range: 'REACH', name: 'LIGHTHOUSE', word: 'BEACON', clip: 's3/lighthouseS', spread: 'pierce', pct: 0.7, power: 170, sec: 10, fx: 166 },
    forge: { range: 'REACH', name: 'FORGE FLOOR', word: 'FORGE', clip: 's3/forgeS', spread: 'all', pct: 0.8, power: 150, sec: 10, fx: 162 }
  };
  var SLOTN = ['WEAPON', 'STYLE', 'FRUIT', 'ULTIMATE'];
  var DAWN = { sky: '#3A2A5A', sky2: '#7A4A6A', sky3: '#D88A5A', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };

  var E = window.DJ, P = null, COL = null;
  var view = document.getElementById('fight'), V = view.getContext('2d');
  var KK = KN.scale, OX = 0, OY = 0, so0 = [0, 0];   // art px -> stage px: x * KK + OX (OX/OY carry the shake; whole numbers)
  var wl = document.createElement('canvas'); wl.width = 660; wl.height = 380; var WL = wl.getContext('2d'); WL.imageSmoothingEnabled = false;   // the static deck only (low-res)
  var cpc = document.createElement('canvas'); cpc.width = 256; cpc.height = 144; var CP = cpc.getContext('2d'); CP.imageSmoothingEnabled = false;   // a skill clip, read back at 1:1 art px
  var LOG = [], ERR = [], LIS = {}, FAST = 1, FT = [], BOSSONLY = /[?&]boss=1/.test(location.search);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }   // ease-out cubic
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }                         // ease-in cubic
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function eback(u) { u = clamp(u, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); }   // overshoot then settle
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function emit(n, d) { (LIS[n] || []).forEach(function (f) { try { f(d || {}); } catch (e) { ERR.push('listener ' + n + ': ' + e); } }); }
  function log(e, v) { LOG.push({ t: Math.round(S.g / 10) / 100, e: e, v: v }); if (LOG.length > 4000) LOG.splice(0, 1000); }

  function mkCard(slot, key) { var d = CARD[key]; return { slot: slot, key: key, name: d.name, word: d.word, d: d, charge: KN.charge0, ready: false, finish: false, queued: false, isNew: false, newT: 0, readyAt: 0 }; }
  var S = {
    started: false, gap: null, gapName: KN.gap0, gapMoving: false, g: 0, stop: 0, speed: 1, auto: true, waveMode: 'together', held: false,
    phase: 'fight', phaseEnd: 0, sea: 1, palSea: 1, wave: 0, best: 0, coins: 0, lv: 1, xp: 0, xpMax: KN.xpMax0, goal: 'BEAT THE BOSS',
    hero: { hp: KN.heroHp, max: KN.heroHp, gh: KN.heroHp, ghT: 0, lastStand: false, act: null, cd: 0, swingN: 0, hurtT: -9999, num: null, x: KN.heroX, bx: KN.heroX, dodgeT: -9999, healT: -9999, healFrom: 0, healTo: 0, healNext: KN.healEvery, hnum: null, word2: null },
    foes: [], fx: [], cracks: [], nums: [], tracers: [], waves: [], timers: [], shake: { amp: 0, t: 0, ms: 0 }, hword: null, flash: null,
    clip: null, boss: null, atk: null, atkFree: 0, nextAt: 0, waveLive: false, swUsed: false, pushT: 0,
    chest: null, land: [], rage: 1, rageV: 1, nearNext: 0, warmT: -99999, stat: { minFight: 1, minBoss: 1 }, cnt: { heal: 0, dodge: 0, crit: 0 },
    crew: [{ id: 'wren', x: KN.crewX[0], bx: KN.crewX[0], y: KN.crewY, cd: 800, shot: -9999, hp: KN.crewHp, max: KN.crewHp, down: false, hopT: -9999, hurtT: -9999, num: null, ph: 1.7, lob: false }, { id: 'sorrel', x: KN.crewX[1], bx: KN.crewX[1], y: KN.crewY, cd: 1500, shot: -9999, hp: KN.crewHp, max: KN.crewHp, down: false, hopT: -9999, hurtT: -9999, num: null, ph: 3.9, lob: true, healer: true }], mate: null,
    shots: [], bolts: [], scorch: [], storm: 0, farBolt: -9999, farNext: 0, farX: 230, gust: -9999, brace: 0, edge: null, deathN: 0
  };
  var cards = [mkCard('WEAPON', 'keel'), mkCard('STYLE', 'smoke'), mkCard('FRUIT', 'moon'), mkCard('ULTIMATE', 'sky')];

  /* ------------------------------------------------------------ camera: the world is drawn in the clips' own coordinates (hero home x 92, feet y 126) */
  /* one whole scale, no camera moves. Art (x, y) -> stage (OX + x * KK, OY + y * KK); OX = 400 - 92 * 2 = 216, OY = 500 - 126 * 2 = 248 (+ shake) */
  /* the rest gap: our spots shift left and theirs right by the same amount (eased over 400 ms when the preset changes) */
  function gapOffOf(n) { var base = (KN.slots3[0] - KN.gapFront[1]) - (KN.heroX + KN.gapFront[0]); return (KN.gaps[n] / KN.scale - base) / 2; }
  function gapOff() { var g = S.gap; if (!g) return gapOffOf(KN.gap0); var u = (S.g - g.t) / KN.gapMs; if (u >= 1) { S.gapMoving = false; return g.to; } return g.from + (g.to - g.from) * eio(u); }
  function HX() { return KN.heroX - gapOff(); }   // the captain's home spot (art x)
  var OX0 = KN.hxS - KN.heroX * KK, OY0 = KN.gyS - 126 * KK;
  function cam() { var wx0 = Math.floor(-OX0 / KK) - 2, wy0 = Math.floor(-OY0 / KK) - 2; return { k: KK, wx0: wx0, wy0: wy0, lw: Math.ceil(1280 / KK) + 6, lh: Math.ceil(720 / KK) + 6 }; }
  function toS(wx, wy) { return { x: OX0 + wx * KK, y: OY0 + wy * KK }; }
  function rightEdge() { return (1280 - OX0) / KK; }
  /* smooth drawing: a sprite frame (its own 200x150 canvas, feet at 100,130) drawn straight onto the stage canvas, scaled by the whole scale,
     placed at a whole STAGE pixel (not a whole art pixel): art stays crisp, motion moves in 1 px steps instead of 2 */
  function sx(x) { return Math.round(OX + x * KK); } function sy(y) { return Math.round(OY + y * KK); }
  function sfig(h, o) {
    var X0 = sx(o.x), Y0 = sy(o.y === undefined ? 126 : o.y) + (o.bob || 0), img;
    if (o.alpha !== undefined) V.globalAlpha = o.alpha;
    if (o.outline) { img = E.spr(h, o.anim, o.tick, o.flip, o.trail, 'fill:' + o.outline, o.nw); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { put(img, X0 + d[0] * KK, Y0 + d[1] * KK, o); }); }
    img = E.spr(h, o.anim, o.tick, o.flip, o.trail, o.mode || '', o.nw); put(img, X0, Y0, o);
    V.globalAlpha = 1; V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function put(img, X0, Y0, o) { var a = o.sx || 1, b = o.sy || 1;
    if (o.rot) { V.setTransform(KK, 0, 0, KK, X0, Y0); V.translate(0, -28); V.rotate(o.rot); V.scale(a, b); V.drawImage(img, -100, -102); }
    else { V.setTransform(KK * a, 0, 0, KK * b, X0, Y0); V.drawImage(img, -100, -130); } }
  /* draw art-px shapes (fillRect, the engine's FX painters) around a moving point: the point lands on a whole stage pixel */
  function atArt(x, y, fn) { var X0 = sx(x), Y0 = sy(y); V.setTransform(KK, 0, 0, KK, X0, Y0); fn(V); V.setTransform(1, 0, 0, 1, 0, 0); }
  function artT() { V.setTransform(KK, 0, 0, KK, OX, OY); }
  /* where a figure's pixels really are (for bars over heads and the measured gap) */
  var BBC = {};
  function bbox(h, anim, tick, flip) { var key = h.id + (h.half ? 'H' : '') + anim + tick + (flip ? 1 : 0); if (BBC[key]) return BBC[key];
    var c = E.spr(h, anim, tick, flip, undefined, ''), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, t = 999, l = 999, r = -1, y, x;
    for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 60) { if (y < t) t = y; if (x < l) l = x; if (x > r) r = x; }
    return (BBC[key] = { top: 130 - t, l: l - 100, r: r - 100 }); }
  function headOf(f) { if (!f.hd) { try { f.hd = bbox(f.h, 'idle', 0, true).top; } catch (e) { f.hd = 60; } } return f.hd; }
  function slotsFor(n) { return n >= 3 ? KN.slots3 : n === 2 ? KN.slots2 : KN.slots1; }
  function lastSlot() { return KN.slots3[2] + gapOff(); }
  function pal() { return S.palSea % 2 === 1 ? 'night' : 'slicedawn'; }

  /* the dojo deck, tiled wider than a clip (same painter as the engine's own background, so a pasted clip has no edge) */
  function drawBg(c, x0, x1, y0, y1, name) {
    var p = E.PAL[name] || E.PAL.deck, i, x, w = x1 - x0;
    c.fillStyle = p.sky; c.fillRect(x0, y0, w, y1 - y0);
    c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20);
    var t0 = Math.floor((x0 + 12) / 280) - 1, t1 = Math.ceil((x1 + 12) / 280) + 1, tile;
    for (tile = t0; tile <= t1; tile++) { var bx = tile * 280 - 12;
      c.fillStyle = p.seaL; for (i = 0; i < 30; i++) c.fillRect(bx + (i * 37) % 280, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      c.fillStyle = p.star; for (i = 0; i < 18; i++) c.fillRect(bx + (i * 71 + 13) % 280, -6 + (i * 17) % 40, 1, 1); }
    skyLife(c, p, x0, x1);
    var sto = S.storm; if (sto > 0.01) { c.fillStyle = 'rgba(8,10,28,' + (0.45 * sto).toFixed(3) + ')'; c.fillRect(x0, y0, w, 86 - y0);
      c.fillStyle = mix(p.sky, '#05060F', 0.45); var shf = Math.round((1 - sto) * 300); for (i = 0; i < 10; i++) { var sx2 = -30 + i * 42 + shf + Math.round(Math.sin(S.g / 1900 + i) * 3), sy2 = 30 + (i % 3) * 5; c.fillRect(sx2, sy2, 54, 9); c.fillRect(sx2 + 8, sy2 - 4, 32, 5); c.fillRect(sx2 + 4, sy2 + 9, 40, 2); }
      if (S.g - S.farBolt < 120) { c.fillStyle = '#AFC0F0'; var lx = S.farX, ly = 44; for (i = 0; i < 7; i++) { c.fillRect(lx, ly, 1, 6); ly += 6; lx += ((i * 7 + S.farX) % 3) - 1; } } }   // far lightning: weather only, never damage
    c.fillStyle = p.rail; c.fillRect(x0, 100, w, 6);
    c.fillStyle = p.post; for (x = Math.floor((x0 + 12) / 22) * 22 - 12; x < x1; x += 22) c.fillRect(x, 92, 3, 10);
    c.fillStyle = p.railL; c.fillRect(x0, 92, w, 2);
    c.fillStyle = p.under; c.fillRect(x0, 106, w, 12);
    c.fillStyle = p.deck; c.fillRect(x0, 118, w, y1 - 118); c.fillStyle = p.deckL; c.fillRect(x0, 118, w, 2);
    c.fillStyle = p.deckD; for (i = 0; i < 8; i++) c.fillRect(x0, 124 + i * 7, w, 1);
    for (tile = t0; tile <= t1; tile++) for (i = 0; i < 50; i++) c.fillRect(tile * 280 - 12 + (i * 53) % 280, 124 + (i % 8) * 7, 1, 7);
  }

  /* life in the sky, all low contrast so numbers stay readable: drifting clouds, a moon between the captain and the first enemy, two far ships */
  var MIXC = {};
  function mix(a, b, u) { var k = a + b + u; if (MIXC[k]) return MIXC[k]; var A = hex(a), B = hex(b); return (MIXC[k] = 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'); }
  function skyLife(c, p, x0, x1) {
    var i, q, cl = mix(p.sky2, p.sky3, 0.55), t = S.g * 0.0022;
    for (i = 0; i < 5; i++) { var cx = ((i * 97 + t * (1 + (i % 3) * 0.4)) % 460) - 80, cy = 40 + (i * 7) % 16, cw = 26 + (i * 11) % 22; if (cx + cw < x0 || cx > x1) continue;
      c.fillStyle = cl; c.fillRect(Math.round(cx), cy, cw, 3); c.fillRect(Math.round(cx) + 5, cy - 2, cw - 12, 2); c.fillRect(Math.round(cx) + 3, cy + 3, cw - 9, 1); }
    c.fillStyle = mix(p.sky2, p.star, 0.75); for (q = -6; q <= 6; q++) { var hw = Math.round(Math.sqrt(49 - q * q)); c.fillRect(127 - hw, 52 + q, hw * 2, 1); }   // the moon
    c.fillStyle = mix(p.sky2, p.star, 0.5); c.fillRect(124, 49, 3, 2); c.fillRect(129, 54, 2, 2); c.fillRect(123, 55, 2, 1);
    var sh = mix(p.sea, p.rail, 0.7), sl = mix(p.sky3, p.rail, 0.45);
    [[268, 1], [18, 0.7]].forEach(function (d) { var bx = d[0] + Math.round(Math.sin(S.g / 2600 + d[0]) * 1), k = d[1];   // far ships on the horizon
      c.fillStyle = sh; c.fillRect(bx, 86 - Math.round(4 * k), Math.round(22 * k), Math.round(4 * k)); c.fillRect(bx + Math.round(10 * k), 86 - Math.round(20 * k), 1, Math.round(16 * k));
      c.fillStyle = sl; c.fillRect(bx + Math.round(3 * k), 86 - Math.round(18 * k), Math.round(6 * k), Math.round(12 * k)); c.fillRect(bx + Math.round(12 * k), 86 - Math.round(16 * k), Math.round(6 * k), Math.round(10 * k)); });
  }

  /* ------------------------------------------------------------ small helpers: fx, numbers, words, loot */
  function fx(o) { o.born = S.g; o.life = o.life || 300; S.fx.push(o); }
  function star(x, y, L, col) { fx({ type: 'star', x: x, y: y, L: L, col: col || COL.gold, life: 140 }); fx({ type: 'parts', x: x, y: y, n: 7, seed: (S.g | 0) + 7, spd: [90, 220], ang: [-1.6, 0.6], grav: 500, life: 280, cols: [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 }); }
  function crack(x, r, glow) { S.cracks.push({ type: 'crack', x: x, y: 126, r: r, n: 6, seed: (S.g | 0) % 997 + 3, col: COL.woodD, glow: glow, born: S.g, life: 5000 }); if (S.cracks.length > 8) S.cracks.shift(); }
  function shake(a, ms) { var s = S.shake, left = s.ms ? s.amp * (1 - (S.g - s.t) / s.ms) : 0; if (a >= left) S.shake = { amp: a, t: S.g, ms: ms || a * 40 + 80 }; }
  function heroWord(s, col, dur) { S.hword = { s: s, col: col || '#FFF4D8', born: S.g, dur: dur || 900 }; }
  function addNum(t, d, o) {   // ONE counting number per target: blows closer than 500 ms add up
    o = o || {}; var n = t.num;
    if (!n || S.g - n.last > KN.numJoin || (o.big && !n.big)) { n = t.num = { v: 0, born: S.g, last: S.g, size: 0, col: '#FFF4D8', t: t, hero: !!o.hero, big: !!o.big, crit: false }; var hp0 = hitPoint(t, o); n.px = hp0.x; n.py = hp0.y; S.nums.push(n); }
    n.v += d; n.last = S.g; n.bump = S.g; n.size = Math.max(n.size, o.scale || (o.big ? 2 : o.crit ? KN.critSize : 1)); if (o.red) { n.col = '#FF5A4A'; n.size = 0.75; } if (o.big) n.col = '#FFD23C'; else if (o.crit) { n.col = '#FFD23C'; n.crit = true; } if (o.hero) n.col = '#FF5A4A';
  }
  function hitPoint(t, o) {   // where a number is born: on the body of the one hit (art px)
    if (o && o.hero) return { x: HX() + 2, y: 126 - 34 };
    if (t.tier) return { x: t.x - (t.off || 0) + (t.kb || 0) - 4, y: 126 + (t.dy || 0) - (t.hop || 0) - headOf(t) * 0.62 };
    return { x: t.x + 2, y: (t.y || KN.crewY) - 32 };
  }
  function coin(n, wx, wy) { S.coins += n; var p = toS(wx, wy); emit('coin', { n: n, x: Math.round(clamp(p.x, 40, 1240)), y: Math.round(clamp(p.y, 110, 500)) });
    fx({ type: 'parts', x: wx, y: wy, n: Math.min(14, 4 + n), seed: (S.g | 0) + n, spd: [60, 200], ang: [-2.6, -0.5], grav: 520, life: 420, cols: [COL.gold, COL.goldD, COL.pale], streak: 0, size: 2 }); }
  function addXp(n) { S.xp += n; while (S.xp >= S.xpMax) { S.xp -= S.xpMax; S.xpMax = Math.round(S.xpMax * KN.xpGrow); S.lv++; var h = S.hero; h.max = Math.round(h.max * (1 + KN.lvHp)); h.hp = h.max; h.gh = h.max;
      S.flash = { col: '255,210,60', born: S.g, ms: 300 }; fx({ type: 'ring', x: HX(), y: 126, r0: 4, r1: 40, th: 3, sq: 0.3, col: COL.gold, life: 380 }); emit('levelup', { lv: S.lv }); log('special', 'levelup'); } }
  function after(ms, fn) { S.timers.push({ at: S.g + ms, fn: fn }); }

  /* ------------------------------------------------------------ enemies */
  function Foe(id, tier, x) {
    var T = KN.tier[tier]; this.id = id; this.tier = tier; this.T = T; this.h = tier === 'boss' ? E.bossH('brasswick') : E.foeH(id);   // the boss's sprite handle only feeds the clip kit's layout; it is never drawn (the Warden rig is)
    var wi = (S.wave - 1) % 5, mul = (tier === 'boss' || tier === 'elite' || wi === 3 ? (tier === 'regular' ? 0.6 : 1) : 1 + KN.waveHp * wi) * Math.pow(KN.seaMul, S.sea - 1);   // +15% a wave; the elite wave's own men are not scaled (the elite is the weight)
    this.max = Math.round(T.hp * mul); this.hp = this.max; this.gh = this.max; this.ghT = 0; this.dmg = Math.round(T.dmg * Math.pow(KN.seaMul, S.sea - 1));
    this.x = x; this.tx = x; this.bx = x; this.st = 'walk'; this.age = 0; this.windCd = rnd(300, 900); this.hitT = -9999; this.kb = 0; this.kbA = 0; this.kbT = -9999; this.ph = Math.random() * 6.28; this.dead = null; this.finish = false; this.num = null; this.head = tier === 'boss' ? 104 : 64; this.off = 0; this.hop = 0; this.dy = 0; this.ranged = !!(T.ranged && T.ranged[id]); if (tier === 'boss') this.hd = KN.wHd;
  }
  function alive() { return S.foes.filter(function (f) { return !f.dead && f.st !== 'leave'; }); }
  function atSlot(f) { return Math.abs(f.x - f.tx) < 0.5 && f.tx <= lastSlot() + 0.5; }
  function inReach() { var brk = S.boss && S.boss.breakOpen; return alive().filter(function (f) { return f.x <= lastSlot() + 14 && !(f.tier === 'boss' && (brk || f.st === 'enter' || f.st === 'roar')); }); }   // a broken boss is left for the finisher; nobody attacks during his entrance or his stage change   // a broken boss is left for the finisher
  function spawnWave() {
    var idx = (S.wave - 1) % 5, re = rightEdge() + 16, list;
    S.waveLive = true; emit('wave', { n: S.wave }); log('wave', S.wave); reviveCrew();
    if (idx === 4) {
      var f = new Foe('warden', 'boss', KN.bossX + gapOff()); f.st = 'enter'; f.tx = f.x; f.mt0 = S.g; S.foes.push(f); S.phase = 'boss';
      S.boss = { foe: f, name: KN.bossName, seg: 0, breakOpen: false, breakT: 0, breakStart: 0, moveN: 0, t0: S.g }; S.stat.minBoss = 1;
      W.reset(); W.setStage(1); W.aim({ x: wX(f), y: 500, railTop: 398, deckTop: 440 }); W.play('enter', S.g);   // he drops from the moored ship's rail onto our deck
      emit('boss_in', { name: KN.bossName }); log('boss_in', KN.bossName); return;
    }
    var F3 = KN.tier.fodder.ids, WV = KN.waves, a = S.sea === 1 ? 0 : Math.floor(Math.random() * 3);
    if (idx === 0) list = [['fodder', F3[0]], ['fodder', F3[1]], ['fodder', F3[2]]];   // every sea opens on easy prey: a kill inside 2 s of the reward
    else if (idx === 3) list = [['elite', 'm1_chief']].concat(WV.elite.map(function (id) { return ['regular', id]; }));
    else list = WV[idx === 1 ? 'a' : 'b'].map(function (id, i) { return ['regular', WV[idx === 1 ? 'a' : 'b'][(i + a) % 3]]; });   // each wave of three: different ranges
    list.forEach(function (d, i) { S.foes.push(new Foe(d[1], d[0], re + i * KN.gap)); });
    if (S.wave === 1 && S.g < 50) {   // the hook: one enemy is already at the captain's blade, the swing is in the air
      var a0 = S.foes[S.foes.length - 3], b0 = S.foes[S.foes.length - 2], c0 = S.foes[S.foes.length - 1];
      a0.x = a0.tx = KN.slots3[0]; a0.st = 'idle'; b0.x = 400; c0.x = 450; S.hero.act = { k: 'atk', t: 60, kind: 'c', hit: false, crit: true, tg: a0, cx: a0.x - KN.reach }; S.hero.cd = KN.swingEvery;
    }
  }
  function computeFinish() {
    var r = inReach(), allLow = S.waveMode === 'together' && r.length > 0 && r.every(function (f) { return f.hp <= f.max * KN.finishAll; });
    S.foes.forEach(function (f) { if (f.dead) { f.finish = false; return; } if (f.tier === 'boss') { f.finish = !!(S.boss && S.boss.breakOpen); return; } f.finish = f.hp <= f.max * KN.finishOne || (allLow && r.indexOf(f) >= 0); });
  }
  function winder() { var w = null, wu = -1; S.foes.forEach(function (f) { if (f.dead) return; var u = -1, big = false;
      if (f.tier === 'boss') return;   // the Warden draws his own warnings (the slam's red zone, the reach's dotted arc)
      if (f.st === 'wind' && f.rg === 'MELEE') u = clamp(f.age / f.tellMs, 0, 1); else if (f.st === 'dash') u = 1;
      if (u < 0) return; if (big) u += 2; if (u > wu) { wu = u; w = { f: f, u: clamp(big ? u - 2 : u, 0, 1), big: big }; } }); return w; }
  function front() { var a = alive(); return a.length ? a[0] : null; }
  function finishExists() { var f = front(); return !!(f && f.finish && atSlot(f)); }

  function segFloor() { var b = S.boss; return b ? Math.round(b.foe.max * (1 - (b.seg + 1) / KN.bossSegs)) : 0; }
  function dmgFoe(f, d, o) {
    o = o || {}; d = Math.max(1, Math.round(d));
    if (f.tier === 'boss' && f.open) d = Math.round(d * KN.openMul);   // he is open after his own attack has landed
    if (f.tier === 'boss' && S.boss) { var fl = segFloor() + 1; if (f.hp - d < fl) d = Math.max(0, f.hp - fl); if (d <= 0) { f.hitT = S.g; return; } }
    f.hp = Math.max(0, f.hp - d); f.hitT = S.g; f.ghT = S.g; f.kbA = (o.crit ? 7 : o.crew ? 2 : 4) * (f.tier === 'boss' ? (f.st === 'atk' ? 0 : KN.wKb) : 1); f.kbT = S.g; addNum(f, d, o); log('hit', d);
    if (f.tier === 'boss' && o.crit) bossHurt(f);   // HURT on crits (and card hits); a basic hit only flashes his parts white
    if (!o.crew) star(f.x - f.off - 14, 126 - (f.tier === 'boss' ? 56 : 32), o.crit ? 11 : 6, o.crit ? COL.gold : COL.pale); else fx({ type: 'star', x: f.x - f.off - 14, y: 126 - 34, L: 4, col: COL.pale, life: 90 });
    if (f.hp <= 0) killFoe(f, { fin: false });
  }
  function killFoe(f, o) {
    f.hp = 0; f.dead = { t: S.g, vx: 200 + rnd(0, 120), vy: -280 - rnd(0, 80), inClip: !!o.inClip }; if (S.atk === f) S.atk = null;
    var p = toS(f.bx, 126 - 30); emit('kill', { x: Math.round(p.x), y: Math.round(p.y), finisher: !!o.fin }); log('kill', f.id + (o.fin ? ' finisher' : ''));
    if (f.T.coin) coin(f.T.coin * (o.fin ? 2 : 1), f.bx, 126 - 30); addXp(f.T.xp);
    if (!o.inClip) star(f.x - 4, 126 - 30, 12, COL.pale);
  }

  function kbOf(f) { var a = S.g - f.kbT; if (a < 0 || a > 420) return 0; return f.kbA * (a < 70 ? eo(a / 70) : 1 - eio((a - 70) / 350)); }   // knocked back fast, decelerating; drifts home
  function busy(f) { return /wind|dash|strike|shoot|cast|reach/.test(f.st); }   // one attacker at a time: the next may start his tell while the first hops back
  function heroFree() { var h = S.hero; return !h.act && !h.ret && S.g - h.dodgeT > KN.dodgeMs && !S.clip; }
  function foeUpdate(f, dt) {
    f.age += dt; f.kb = kbOf(f);
    if (S.g - f.ghT > 240) f.gh += (f.hp - f.gh) * Math.min(1, dt / 140);
    if (f.dead) return;
    if (f.st === 'leave') { f.x += dt * 0.3; return; }
    if (f.tier === 'boss') { bossAI(f, dt); return; }
    if (f.st === 'idle' || f.st === 'walk') {
      var dist = Math.abs(f.x - f.tx);
      if (dist > 0.3) { f.st = 'walk'; var sp = KN.walk * dt * clamp(dist / 18, 0.22, 1); f.x = f.x > f.tx ? Math.max(f.tx, f.x - sp) : Math.min(f.tx, f.x + sp);   // he walks in and slows into his spot
        if (Math.abs(f.x - f.tx) <= 0.3) { f.x = f.tx; f.st = 'idle'; f.age = 0; } }
      else if (f.st === 'walk') { f.x = f.tx; f.st = 'idle'; f.age = 0; }
    }
    f.bx = f.x - f.tx > 24 ? f.x : f.tx;   // bars and numbers sit over the slot
    if (f.st === 'stagger') return;
    if (f.st === 'idle' && atSlot(f) && S.phase !== 'pushed') { f.windCd -= dt;
      if (f.windCd <= 0 && S.g >= S.atkFree && !S.clip && !S.held && !S.solo && !S.foes.some(function (o) { return o !== f && !o.dead && busy(o); })) { var rg = rangeOf(f);
        f.st = 'wind'; f.age = 0; S.atkFree = S.g + 250; f.atkN = (f.atkN || 0) + 1; f.skill = f.tier === 'regular' && (rg === 'MELEE' || rg === 'GUN') && f.atkN % 3 === 2; f.rg = rg;
        f.tellMs = rg === 'GUN' ? KN.gunAim : rg === 'LOB' ? KN.lobTell : rg === 'REACH' ? KN.reachTell : (f.tier === 'regular' ? KN.tellMs : f.T.tell); if (f.skill) f.tellMs += 220;
        f.tgt = rg === 'GUN' ? pickTarget(0.35) : rg === 'LOB' ? pickTarget(0.5) : rg === 'REACH' ? pickTarget(0.3) : null; if (S.holdOn === rg) { S.held = true; S.holdOn = null; S.solo = f; } } return; }
    var T = f.T;
    if (f.st === 'wind') { if (f.age >= f.tellMs) { f.struck = false;
        if (f.rg === 'GUN') { f.st = 'shoot'; f.age = 0; f.shots = f.skill ? 2 : 1; gunShot(f, f.tgt, f.dmg * (f.skill ? 0.7 : 1), f.x - 22, 126 - 34); }                 // GUN: aimed with a red sight line, a tracer crosses in 80 ms
        else if (f.rg === 'LOB') { f.st = 'cast'; f.age = 0; lobShot(f.tgt, f.dmg * 1.1, f.x - 12, 126 - 44, COL.woodL); }                                                 // LOB: a bomb on an arc, its shadow on the deck
        else if (f.rg === 'REACH') { if (!f.tgt && !heroFree()) return; f.st = 'reach'; f.age = 0; f.rt = f.tgt; }                                                       // REACH: the chain crosses the gap, he stays home
        else { var c = f.tier !== 'elite' && !S.solo && Math.random() < KN.toCrew ? pickTarget(1) : null;   // MELEE: he runs at the captain, or at a crew mate
          if (!c && !heroFree()) return;   // the captain is busy: the tell holds (the glint keeps blinking)
          f.tgtC = c; f.cx = (c ? c.x : HX()) + KN.foeReach + (f.tier === 'elite' ? 6 : 0); f.st = 'dash'; f.age = 0;
          f.dashMs = clamp((f.x - f.cx) / (KN.slots3[0] - KN.heroX - KN.foeReach) * (f.tier === 'regular' ? KN.sprintMs : T.dash), 90, KN.dashMax);   // same speed at every gap; never over 300 ms
          fx({ type: 'dust', x: f.x + 6, y: 126, n: 7, dir: 1, seed: (S.g | 0) % 97, life: 320 }); } } return; }
    if (f.st === 'dash') { var u = Math.min(1, f.age / f.dashMs); f.off = (f.x - f.cx) * ei(u); if (f.skill && f.id === 'm1_keg') f.hop = Math.sin(u * Math.PI) * 20;      // the sprint: eases in, snaps onto him
      if (u > 0.3 && !f.dust2) { f.dust2 = true; fx({ type: 'dust', x: f.x - f.off + 8, y: 126, n: 5, dir: 1, seed: 21, life: 260 }); }
      if (u >= 1) { f.st = 'strike'; f.age = 0; f.hop = 0; f.dust2 = false; var d = f.dmg; S.stop = Math.max(S.stop, KN.hitStop);
        if (f.skill && f.id === 'm1_keg') { d *= 1.4; fx({ type: 'ring', x: f.cx - 6, y: 126, r0: 4, r1: 26, th: 2, sq: 0.3, col: COL.dust, life: 260 }); shake(3, 160); }
        if (f.skill && f.id === 'm1_swinger') { d *= 0.6; after(120, function () { if (S.phase !== 'pushed' && !S.clip) meleeHit(f, f.dmg * 0.6); }); fx({ type: 'arc', x: f.cx - 16, y: 126 - 30, r: 16, a0: 2.0, a1: 4.3, th: 4, life: 220, col: '#FF8A5A', edge: '#FFFFFF', deep: '#7A1622' }); }   // swinger: a two-cut spin
        fx({ type: 'arc', x: f.cx - 20, y: 126 - 30, r: 14, a0: 2.2, a1: 4.1, th: 4, life: 200, col: '#FF5A4A', edge: '#FFE0C0', deep: '#7A1622' });
        meleeHit(f, f.tier === 'elite' && !f.tgtC ? share(d) : d); } return; }
    if (f.st === 'strike') { if (f.age >= KN.strikeMs) { f.st = 'back'; f.age = 0; } return; }
    if (f.st === 'back') { var v = Math.min(1, f.age / KN.hopMs); f.off = (f.x - f.cx) * (1 - eo(v)); f.hop = Math.sin(v * Math.PI) * KN.hopH; if (v >= 1) { f.off = 0; f.hop = 0; f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); fx({ type: 'dust', x: f.x, y: 126, n: 4, dir: -1, seed: 3, life: 240 }); } return; }   // hop back in an arc, slowing into his spot
    if (f.st === 'reach') { if (reachStep(f, f.dmg * 1.1, f.x - 16, 126 - 30)) { f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); } return; }
    if (f.st === 'cast') { if (f.age >= 420) { f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); } return; }
    if (f.st === 'shoot') { if (f.shots > 1 && f.age >= 200 && !f.struck) { f.struck = true; gunShot(f, f.tgt, f.dmg * 0.7, f.x - 22, 126 - 34); }
      if (f.age >= KN.gunFly + 260 + (f.shots > 1 ? 200 : 0)) { f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); } }
  }
  function rangeOf(f) { return KN.range[f.id] || 'MELEE'; }
  /* ---- the four ranges' shots, shared by both sides. A target is a foe (ours hit them), a crew mate, or null = the captain */
  function tgtPos(t) { if (!t) return { x: HX() + 6, y: 126 - 32, gy: 126 }; if (t.tier) return { x: t.x - t.off - 6, y: 126 - 32 + (t.dy || 0), gy: 126 + (t.dy || 0) }; return { x: t.x + 8, y: KN.crewY - 30, gy: KN.crewY }; }
  function landOn(t, d, foeSide, knock) {   // damage on arrival
    if (foeSide) { if (t && !t.dead && t.st !== 'leave') dmgFoe(t, d, { crew: true }); return; }
    if (t && !t.down) { hurtCrew(t, d); return; } hurtHero(d, {}); if (knock) S.hero.knockT = S.g;
  }
  function gunShot(src, t, d, x0, y0, foeSide) {   // flintlock: muzzle flash, a tracer that crosses in 80 ms, a puff and a small knock
    var p = tgtPos(t); fx({ type: 'star', x: x0, y: y0, L: 8, col: COL.fire, life: 100 }); fx({ type: 'puff', x: x0, y: y0, r: 4, col: COL.smokeL, life: 220 });
    S.shots.push({ kind: 'tracer', x0: x0, y0: y0, x1: p.x, y1: p.y, born: S.g, dur: KN.gunFly, col: foeSide ? '#FFF4A0' : COL.fire, hit: function () { landOn(t, d, foeSide, true); var q = tgtPos(t); fx({ type: 'puff', x: q.x, y: q.y, r: 6, col: COL.smokeL, life: 260 }); fx({ type: 'star', x: q.x, y: q.y, L: 5, col: COL.fire, life: 90 }); } });
  }
  function lobShot(t, d, x0, y0, col, foeSide) {   // a bomb or bolt on an arc over 450 ms; its shadow runs along the deck to where it lands; a small blast
    var p = tgtPos(t); S.shots.push({ kind: 'lob', x0: x0, y0: y0, x1: p.x, y1: p.gy - 6, gy0: 126, gy1: p.gy, born: S.g, dur: KN.lobFly, arc: 56, col: col, shadow: 1, foeSide: !!foeSide,
      hit: function () { landOn(t, d, foeSide); var q = tgtPos(t); fx({ type: 'ring', x: q.x, y: q.gy, r0: 3, r1: 22, th: 2, sq: 0.35, col: COL.fire, life: 280 }); fx({ type: 'parts', x: q.x, y: q.gy - 6, n: 10, seed: (S.g | 0) % 77, spd: [60, 180], ang: [-2.8, -0.3], grav: 520, life: 340, cols: [COL.fire, COL.orange, COL.smokeL], streak: 0.02, size: 1 }); fx({ type: 'star', x: q.x, y: q.gy - 8, L: 7, col: COL.fire, life: 110 }); shake(2, 120); } });
  }
  function reachStep(f, d, hx, hy) {   // REACH: out in 140 ms (ease-out), hit, hold, back in 260 ms (ease-in). Returns true when done.
    var a = f.age, O = KN.reachOut, Hd = KN.reachHold, I = KN.reachIn, t = f.rt && !f.rt.down ? f.rt : null, p = tgtPos(t);
    f.chain = { x0: hx, y0: hy, x1: p.x + 4, y1: p.y + 4, u: a < O ? eo(a / O) : a < O + Hd ? 1 : 1 - ei((a - O - Hd) / I), boss: f.tier === 'boss' };
    if (a >= O && !f.struck) { f.struck = true; S.stop = Math.max(S.stop, KN.hitStop); if (!t && Math.random() < KN.dodge) dodge(); else landOn(t, d, false, true); fx({ type: 'star', x: p.x, y: p.y, L: 8, col: COL.pale, life: 110 }); }
    if (a >= O + Hd + I) { f.chain = null; return true; } return false;
  }
  function meleeHit(f, d) {   // the blow lands: on a crew mate, or on the captain (who may dodge it)
    var c = f.tgtC && !f.tgtC.down ? f.tgtC : null;
    if (c) { hurtCrew(c, d); star(c.x + 10, KN.crewY - 34, 7, COL.red); return; }
    if (Math.random() < KN.dodge) { dodge(); return; }
    hurtHero(d, {});
  }
  function dodge() { var h = S.hero; h.dodgeT = S.g; h.word2 = { s: 'DODGE', born: S.g, col: '#D8DCEA' }; S.cnt.dodge++; log('fb', 'dodge'); fx({ type: 'dust', x: HX() - 4, y: 126, n: 5, dir: -1, seed: 17, life: 260 }); }

  /* ---- crew: they have HP, they fall before the captain, they come back with the next wave */
  function standing() { return S.crew.filter(function (c) { return !c.down; }); }
  function pickTarget(p) { var st = standing(); return st.length && Math.random() < p ? pick(st) : null; }
  function hurtCrew(c, d) {   // returns what he could not take
    d = Math.round(d); if (c.down || d <= 0) return d; var take = Math.min(c.hp, d); c.hp -= take; c.hurtT = S.g; c.kbT = S.g; addNum(c, take, { red: true }); log('crewhurt', take);
    if (c.hp <= 0) { c.down = true; c.downT = S.g; log('special', 'crew_down'); emit('crewdown', { id: c.id }); fx({ type: 'star', x: c.x, y: KN.crewY - 20, L: 8, col: COL.red, life: 140 });
      if (!standing().length && !S.hero.lastStand && S.phase !== 'pushed') { S.hero.lastStand = true; emit('laststand'); log('special', 'last_stand'); heroWord('LAST STAND', '#FFD23C', 1400); S.flash = { col: '255,210,60', born: S.g, ms: 350 }; fx({ type: 'ring', x: HX(), y: 126, r0: 6, r1: 60, th: 3, sq: 0.3, col: COL.gold, life: 420 }); } }
    return d - take;
  }
  function share(d) { var st = standing(); if (!st.length) return d; var part = Math.round(d * KN.crewShare); return d - part + hurtCrew(st[st.length - 1], part); }   // a heavy blow is shared with a standing mate
  function reviveCrew() { S.crew.forEach(function (c) { if (c.down) { c.down = false; c.hopT = S.g; } c.hp = c.max; }); S.mate = null; S.hero.lastStand = false; }
  /* ---- the boss's moves. Each: a held tell, the strike, a recovery where he is open (x1.5 damage) */
  function bolt(x) { S.bolts.push({ x: x, born: S.g }); S.scorch.push({ x: x, born: S.g }); if (S.scorch.length > 5) S.scorch.shift(); S.flash = { col: '220,230,255', born: S.g, ms: 180 }; }
  /* ---- the boss: THE HARBOUR WARDEN (warden.js, a parts rig). The rig runs on the game clock S.g; damage lands on each move's contact frame */
  var W = window.WARDEN;
  function stX(ax) { return OX0 + ax * KK; }                         // art x -> stage x (no shake)
  function wX(f) { return stX(f.x + (f.kb || 0)); }                   // his feet on the stage
  function bossHurt(f) { if (f.st !== 'idle' || !W || W.busy(S.g) || S.g - (f.hurtAt || -9999) < 260) return; f.hurtAt = S.g; W.play('hurt', S.g); }
  /* A target's BODY CENTRE (screen px): home = where the declared target stands (aiming), live = where he is drawn now (the landing check) */
  function bodyC(who, live) {
    if (!who) { var hp = live ? heroPose() : null, b = bbox(E.hero, 'idle', 0, false), x = hp ? hp.x : HX(), y = hp && hp.y !== undefined ? hp.y : 126; return { x: stX(x) + (b.l + b.r) / 2 * KK, y: OY0 + y * KK - b.top * KK / 2 }; }
    var b2 = bbox(E.mateH(who.id), 'idle', 0, false); return { x: stX(who.x) + (b2.l + b2.r) / 2 * KK, y: OY0 + who.y * KK - b2.top * KK / 2 };
  }
  function feetX(who) { return who ? stX(who.x) : stX(HX()); }
  function aimObj(f) {   // the move's strike points, from the declared targets' live spots (called at the tell and every step: a GAP change carries the landing)
    var o = { x: stX(f.x), y: 500 }, T = f.tgts, cap = bodyC(null);
    if (f.move === 'swing') { o.land = cap; o.stride = KN.wStride; }
    else if (f.move === 'throw') o.tg = bodyC(T[0]);
    else if (f.move === 'reach') { var c = T[0] ? bodyC(T[0]) : { x: cap.x - 90, y: 500 }; o.reach = { x: c.x, y: c.y, cap: cap }; }
    else if (f.move === 'slam') { var xs = T.slice(1).map(function (m) { return bodyC(m).x; }), lo = Math.min.apply(null, [cap.x].concat(xs)); o.slam = { x: cap.x, y: cap.y, crew: xs }; o.zone = { x: (lo + cap.x) / 2, rx: (cap.x - lo) / 2 + 70 }; }
    return o;
  }
  function bossMove(f, mv) {
    var sea = Math.pow(KN.seaMul, S.sea - 1), st = standing(), tg = null, hits = [];
    f.move = mv; log('bmove', mv);
    /* every attack has a declared target, chosen here (the tell starts now) */
    if (mv === 'swing') { f.tgts = [null]; hits = [function () { hurtHero(share(f.dmg), {}); }]; }
    else if (mv === 'throw') { tg = pickTarget(0.35); f.tgts = [tg]; hits = [function () { var d = KN.throwDmg * sea; if (tg && !tg.down) hurtCrew(tg, d); else hurtHero(d, {}); }]; }
    else if (mv === 'reach') { var c = st.length ? (st.filter(function (m) { return m.id === 'wren'; })[0] || st[0]) : null; f.tgts = [c, null];   // lands behind the captain IN a mate, drags back THROUGH the captain
      hits = [function () { if (c && !c.down) hurtCrew(c, KN.throwDmg * sea); }, function () { hurtHero(KN.throwDmg * sea, {}); }]; }
    else if (mv === 'slam') { f.tgts = [null].concat(st); hits = [slamLand].concat(st.map(function (m) { return function () { if (!m.down) hurtCrew(m, KN.throwDmg * sea * 0.5); }; })); }   // the anchor comes down IN the captain; its shock ring runs on through the mates
    W.aim(aimObj(f)); var ct = W.contacts(mv);
    f.cts = ct.map(function (t, i) { return { t: t, i: i, fn: hits[i], who: f.tgts[i], anchor: !(mv === 'slam' && i > 0) && !(mv === 'reach' && i === 0 && !f.tgts[0]) }; });
    f.marks = mv === 'slam' ? [] : f.cts.filter(function (c) { return c.anchor; }).map(function (c) { return { who: c.who, c: c }; });
    W.play(mv, S.g); f.st = 'atk'; f.mt0 = S.g; f.c0 = ct[0]; f.cEnd = ct[ct.length - 1]; f.mdur = W.durOf(mv); f.open = false;
    if (S.holdOn === 'B:' + mv) { S.held = true; S.holdOn = null; S.solo = f; }
  }
  function bossContact(f, c) {   // the damage frame: freeze the rig on the exact contact time and record how far the anchor's crown is from the target's body
    c.done = true; var T = f.mt0 + c.t; S.stop = Math.max(S.stop, KN.hitStop + 30); f.freezeT = T;
    if (c.anchor) { var cr = W.crownAt(T, stX(f.x), 500), bc = bodyC(c.who, true), d = Math.hypot(cr.x - bc.x, cr.y - bc.y); S.land.push({ move: f.move, who: c.who ? c.who.id : 'captain', d: Math.round(d * 10) / 10 }); log('land', Math.round(d * 10) / 10); }
    else if (f.move === 'slam') { log('ring', c.who ? c.who.id : ''); }
    shake(f.move === 'slam' && c.i === 0 ? 6 : 3, 200);
    c.fn();
  }
  function bossAI(f, dt) {
    var b = S.boss; if (!b) return; var spd = KN.stageSpd[Math.min(2, b.seg)], a = S.g - f.mt0;
    f.x = f.tx; f.bx = f.tx; f.off = W ? -W.strideNow(S.g) / KK : 0;   // the stride of his SWING carries the bar, the numbers and the captain's target with him
    if (f.st === 'enter') {
      if (a >= 700 && !f.landed) { f.landed = true; S.stop = Math.max(S.stop, 90); S.brace = S.g + 520; log('special', 'boss_land');
        fx({ type: 'ring', x: f.x - 2, y: 126, r0: 6, r1: 56, th: 3, sq: 0.3, col: COL.dust, life: 380 }); }
      if (a >= 1200) { f.st = 'idle'; f.age = 0; f.windCd = KN.wFirst; } return; }
    if (f.st === 'roar') {   // the stage change: his STAGE move, 1.0 s, nobody attacks
      if (!f.roared && a >= 150) { f.roared = true; S.gust = S.g; S.brace = S.g + 650; emit('boss_stage', { stage: b.seg }); log('special', 'stage_' + (b.seg + 1));
        fx({ type: 'parts', x: f.x - 4, y: 132, n: 18, seed: 31, spd: [80, 260], ang: [-3.0, -0.1], grav: 520, life: 520, cols: [COL.red, COL.gold, COL.pale], streak: 0.02, size: 2 }); }   // his bar's segment shatters
      if (a >= 1000) { f.st = 'idle'; f.age = 0; f.windCd = 200; f.roared = false; } return; }
    if (f.st === 'stagger') return;
    if (f.st === 'idle') { f.windCd -= dt; if (f.windCd <= 0 && S.phase !== 'pushed' && !S.hero.act && !S.hero.ret && !S.clip && !(S.held || (S.solo && S.solo !== f))) {   // he waits until the captain is home: the declared target stands on its spot var list = KN.wLists[Math.min(2, b.seg)], mv = b.force || list[b.moveN++ % list.length]; b.force = null; bossMove(f, mv); } return; }
    if (f.st === 'atk') {
      W.retarget(aimObj(f), S.g); var ct = W.contactsNow(S.g); f.cts.forEach(function (c, i) { if (!c.done && ct[i] !== undefined) c.t = ct[i]; });   // the landing follows the live target
      f.cts.forEach(function (c) { if (!c.done && a >= c.t) bossContact(f, c); }); f.open = a >= f.cEnd;
      if (a >= f.mdur) { f.st = 'idle'; f.age = 0; f.open = false; f.windCd = rnd(KN.wGap[0], KN.wGap[1]) * spd; } }
  }
  function slamLand() {   // the slam's shock ring reaches us: a crew mate who jumped in takes it first; what he cannot take reaches the captain
    var h = S.hero, d = Math.round(h.max * KN.blowDmg); if (S.boss) S.boss.slammed = true;
    hurtHero(d, { blow: true });
    S.stop = Math.max(S.stop, 160); fx({ type: 'ring', x: HX() + 10, y: 126, r0: 6, r1: 60, th: 3, sq: 0.3, col: COL.pale, life: 420 });
  }
  function foePose(f) {
    var a = f.age, h = f.h, len = function (an) { return Math.max(1, P.len(h, an)); };
    if (f.dead) { var s = (S.g - f.dead.t) / 1000; return { anim: 'hit', tick: 2, x: f.x + f.dead.vx * s, y: Math.min(126, 126 + f.dead.vy * s + 0.5 * 1500 * s * s), rot: 0.6 * s * 6 }; }
    var x = f.x + f.kb - f.off, y = 126 + f.dy - f.hop, hitA = S.g - f.hitT;
    if (f.st === 'leave') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, y: y, flip: false };
    if (f.st === 'walk') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, y: y };
    if (f.st === 'stagger') return { anim: 'stagger', tick: Math.floor(a / 120) % len('stagger'), x: x + (Math.floor(a / 90) & 1), y: y };
    if (f.st === 'blow') { var ub = clamp(a / KN.blowWind, 0, 1); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(ub * 2 * len('windup'))), x: x + 6 * ub + (a > 600 ? (Math.floor(a / 45) & 1) : 0), y: y, sx: 1 + 0.08 * ub, sy: 1 - 0.06 * ub }; }
    if (f.st === 'dash') return { anim: 'walkin', tick: Math.floor(a / 35) % len('walkin'), x: x, y: y, sx: 1.12, sy: 0.92 };
    if (f.st === 'strike' || f.st === 'shoot' || f.st === 'cast') return { anim: 'attack', tick: Math.min(len('attack') - 1, 3 + Math.floor(a / 40)), x: x, y: y };
    if (f.st === 'back') return { anim: 'walkin', tick: 1, x: x, y: y, sx: 0.96, sy: 1.04 };
    // a hit: white flash, then a recoil (drawFoe)
    if (f.st === 'wind') { var u = clamp(a / f.tellMs, 0, 1), lb = eo(u); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(u * len('windup'))), x: x + 5 * lb, y: y, sx: 1 + 0.05 * lb, sy: 1 - 0.05 * lb, rot: 0.06 * lb }; }   // the tell: he leans back (the glint is drawn on top)
    var bob = Math.round(Math.sin(S.g / 520 + f.ph) * 1.5);   // nobody is a statue: a 1-2 px breath at his own phase
    if (f.finish && f.tier !== 'boss') return { anim: 'stagger', tick: Math.floor(S.g / 260) % len('stagger'), x: x, y: y, bob: bob };   // a low enemy pants and sways: no word needed
    return { anim: 'idle', tick: Math.floor(S.g / 100 + f.ph) % 8, x: x, y: y, bob: bob };
  }

  /* ------------------------------------------------------------ the captain */
  var KINDS = ['a', 'b', 'c', 'd'];
  function lvMul() { return (1 + KN.lvDmg * (S.lv - 1)) * (S.hero.lastStand ? KN.lastStand : 1); }
  function heroUpdate(dt) {
    var h = S.hero, a = h.act; h.cd -= dt;
    if (S.g - h.ghT > 240) h.gh += (h.hp - h.gh) * Math.min(1, dt / 140);
    if (a) { a.t += dt;
      if (a.k === 'atk') { var D = a.D || KN.dashMs; if (!a.hit && a.t >= D + KN.slashHit) { a.hit = true; basicHit(a); } if (a.t >= D + KN.slashMs + KN.retMs) h.act = null; }
      else if (a.k === 'punish') { if (!a.hit && a.t >= 360) { a.hit = true; punishLand(); } if (a.t >= 760) h.act = null; } }
    var r = inReach(), incoming = S.foes.some(function (f) { return !f.dead && ((!f.tgtC && (f.st === 'dash' || f.st === 'strike')) || (f.st === 'reach' && !f.rt) || (f.st === 'wind' && f.rg === 'REACH' && !f.tgt) || (f.tier === 'boss' && f.st === 'atk' && S.g - f.mt0 < f.cEnd + 80)); });   // the captain holds his spot while the Warden's blow is coming
    if (h.ret && S.g - h.ret.t >= KN.clipDash) h.ret = null;
    if (!h.act && !h.ret && !(S.solo && S.solo !== 'captain') && h.cd <= 0 && r.length && !incoming && S.g - h.dodgeT > KN.dodgeMs && r[0].st !== 'walk' && Math.abs(r[0].x - r[0].tx) < 8) {
      var tg = r[0]; h.act = { k: 'atk', t: 0, kind: KINDS[h.swingN++ % 4], hit: false, crit: Math.random() < KN.crit, tg: tg, cx: tg.tier === 'boss' ? tg.x - tg.off - KN.wReach : tg.x - KN.reach - (tg.tier === 'elite' ? 4 : 0) }; h.cd = KN.swingEvery;
      var D0 = KN.slots3[0] - KN.reach - KN.heroX; h.act.D = clamp((h.act.cx - HX()) / D0 * KN.dashMs, 80, KN.dashMax);   // same speed at every gap; never over 300 ms
      fx({ type: 'dust', x: HX() - 6, y: 126, n: 5, dir: -1, seed: (S.g | 0) % 89, life: 260 }); if (S.holdOn === 'captain') { S.held = true; S.holdOn = null; S.solo = 'captain'; } log('atk', tg.id); }
  }
  function basicHit(a) {   // the slash lands on his target; in a crowd the cut flies on and grazes the men behind
    var r = inReach(); if (!r.length) return; var tg = a.tg && !a.tg.dead && r.indexOf(a.tg) >= 0 ? a.tg : r[0], rest = S.waveMode === 'together' ? r.filter(function (f) { return f !== tg; }) : [];
    var base = rnd(KN.baseDmg[0], KN.baseDmg[1]) * lvMul() * (a.crit ? KN.critMul : 1);
    dmgFoe(tg, base, { crit: a.crit }); S.stop = Math.max(S.stop, a.crit ? KN.critStop : KN.hitStop);
    if (a.crit) { shake(3, 160); S.cnt.crit++; log('fb', 'crit'); }
    if (rest.length) S.waves.push({ x: a.cx + 26, tg: rest, i: 0, base: base * (rest.length === 1 ? KN.sweep2 : KN.sweep), crit: a.crit, born: S.g });
  }
  function wavesUpdate(dt) {
    S.waves.forEach(function (w) { w.x += KN.waveSpd * dt;
      while (w.i < w.tg.length && (w.tg[w.i].dead || w.x >= w.tg[w.i].x - w.tg[w.i].off - 14)) { var f = w.tg[w.i++]; if (f.dead || f.st === 'leave') continue; dmgFoe(f, w.base, { crit: w.crit }); } });
    S.waves = S.waves.filter(function (w) { return w.i < w.tg.length && w.x < rightEdge(); });
  }
  function punishLand() {   // the captain's own finisher on a broken boss when no card answered the break
    var b = S.boss; if (!b || b.foe.dead) return; var f = b.foe, rem = f.hp - segFloor();
    f.hitT = S.g; f.ghT = S.g; addNum(f, Math.max(1, rem), { big: true }); log('hit', rem); log('special', 'punish');
    shake(9, 380); S.stop = Math.max(S.stop, KN.stopFin); crack(f.x - 10, 40, COL.gold); fx({ type: 'ring', x: f.x - 10, y: 126, r0: 4, r1: 46, th: 3, sq: 0.3, col: COL.pale, life: 320 }); star(f.x - 8, 126 - 50, 20, COL.gold);
    segFinish(false);
  }
  function heroPose() {
    var h = S.hero, a = h.act;
    if (S.phase === 'pushed') { var u = clamp((S.g - S.pushT) / KN.pushedMs, 0, 1); return { anim: 'stagger', tick: Math.floor(S.g / 120) % 4, x: HX() - Math.round(22 * Math.sin(u * Math.PI)) }; }
    if (a && a.k === 'atk') { var t = a.t, D = a.D || KN.dashMs, SL = KN.slashMs, home = HX(), nd = Math.max(1, P.len(E.hero, 'dash'));
      if (t < D) { var ud = t / D, xd = home + (a.cx - home) * ei(ud); if (ud < 0.35) return { anim: 'crouch', tick: 3, x: xd, sx: 1.06, sy: 0.94, trail: E.TRAIL };   // he coils, then dives in
        return { anim: 'dash', tick: ud < 0.7 ? 0 : nd - 1, x: xd, sx: 1 + 0.12 * ud, sy: 1 - 0.06 * ud, trail: E.TRAIL }; }   // the dash: eases in, snaps onto the target
      if (t < D + SL) return E.swing2(t - D, 0, { kind: a.kind, x: a.cx, lunge: 6, ant: 14, str: 26 });                                                                                     // the slash (hit at 40 ms)
      var ur = (t - D - SL) / KN.retMs; return { anim: 'jump', tick: ur < 0.7 ? 2 : 3, x: a.cx + (home - a.cx) * eo(ur), y: 126 - Math.sin(clamp(ur, 0, 1) * Math.PI) * 9, trail: E.TRAIL }; }   // back home, slowing in
    if (a && a.k === 'punish') { var t = a.t, tx = (S.boss ? S.boss.foe.x - S.boss.foe.off : KN.bossX) - 60;
      if (t < 90) return { anim: 'crouch', tick: 0, x: HX() - 2, sx: 1.08, sy: 0.92 };
      if (t < 300) { var u1 = (t - 90) / 210; return { anim: 'jump', tick: 1, x: HX() + (tx - HX()) * eio(u1), y: 126 - Math.sin(u1 * Math.PI * 0.6) * 46 }; }
      if (t < 360) return { anim: 'downslash', tick: 1, x: tx, y: 126 - 46 * (1 - (t - 300) / 60), smear: 1 };
      if (t < 560) return { anim: 'downslash', tick: 3, x: tx, y: 126 };
      var u2 = (t - 560) / 200; return { anim: 'jump', tick: 2, x: tx + (HX() - tx) * eo(u2), y: 126 - Math.sin(u2 * Math.PI) * 14 }; }
    var da = S.g - h.dodgeT; if (da >= 0 && da < KN.dodgeMs) { var ug = da / KN.dodgeMs, off = KN.dodgePx * (ug < 0.35 ? eo(ug / 0.35) : 1 - eio((ug - 0.35) / 0.65)); return { anim: 'crouch', tick: 0, x: HX() - off, sx: 1.04, sy: 0.96, dodge: 1 }; }   // he slides back 24 px and returns
    // a hit: white flash, then a recoil (drawHero)
    if (S.clip && S.clip.pre > 0) { var up = 1 - S.clip.pre / KN.clipDash, np = Math.max(1, P.len(E.hero, 'dash')); return { anim: up < 0.3 ? 'crouch' : 'dash', tick: up < 0.3 ? 3 : Math.min(np - 1, Math.floor(up * np)), x: HX() + (92 + S.clip.dx - HX()) * ei(up), sx: 1 + 0.1 * up, sy: 1 - 0.06 * up, trail: E.TRAIL }; }   // into the gap for a skill
    if (h.ret) { var ra = (S.g - h.ret.t) / KN.clipDash; if (ra < 1) return { anim: 'jump', tick: 2, x: h.ret.x + (HX() - h.ret.x) * eo(ra), y: 126 - Math.sin(ra * Math.PI) * 8, trail: E.TRAIL }; h.ret = null; }
    if (S.g < S.brace || S.g - S.gust < 600) return { anim: 'crouch', tick: 0, x: HX() - 3, sx: 1.06, sy: 0.94 };   // he braces
    var ip = E.idle(S.g, HX()); ip.bob = Math.round(Math.sin(S.g / 540) * 1.5); return ip;
  }
  function hurtHero(d, o) {
    var h = S.hero; d = Math.round(d); h.hp = Math.max(0, h.hp - d); h.hurtT = S.g; h.ghT = S.g; emit('hurt', { dmg: d }); log('hurt', d);
    var f0 = d / h.max, bigH = f0 >= 0.12, midH = f0 >= 0.05;   // the ladder: a bigger loss = bigger number, harder shake, a freeze, a red edge
    h.bx = HX(); addNum(h, d, { hero: true, scale: bigH ? 1.7 : midH ? 1.25 : 1 }); h.hnum = null; shake(bigH ? 7 : midH ? 4 : 2, bigH ? 320 : 180); if (bigH) S.stop = Math.max(S.stop, 110); else if (midH) S.stop = Math.max(S.stop, 40);
    S.edge = { born: S.g, a: bigH ? 0.55 : midH ? 0.3 : 0.14 }; star(HX() + 6, 126 - 34, bigH ? 12 : 6, COL.red);
    var fr = h.hp / h.max; if (S.phase === 'boss') S.stat.minBoss = Math.min(S.stat.minBoss, fr); else S.stat.minFight = Math.min(S.stat.minFight, fr);
    if (h.hp <= h.max * KN.secondWind) {
      if (!S.swUsed) { S.swUsed = true; h.hp = Math.round(h.max * KN.secondWindTo); S.flash = { col: '124,255,176', born: S.g, ms: 350 }; emit('secondwind'); log('special', 'second_wind'); heroWord('SECOND WIND', '#7CFFB0', 1300);
        fx({ type: 'ring', x: HX(), y: 126, r0: 4, r1: 50, th: 3, sq: 0.3, col: '#7CFFB0', life: 420 }); }
      else if (h.hp <= 0) pushed();
    }
  }
  function pushed() {
    if (S.phase === 'pushed') return;
    S.phase = 'pushed'; S.phaseEnd = S.g + KN.pushedMs; S.pushT = S.g; emit('pushed'); log('special', 'pushed');
    S.foes.forEach(function (f) { if (!f.dead) { f.st = 'leave'; f.off = 0; f.hop = 0; } }); S.waves = []; S.boss = null; S.atk = null; S.hero.act = null; S.hero.lastStand = false; S.nextAt = 0; S.waveLive = false; S.mate = null; S.shots = [];
  }

  /* ------------------------------------------------------------ the boss: three segments, a break after each, one big blow */
  function bossUpdate() {
    var b = S.boss; if (!b) return; var f = b.foe; if (f.dead) return;
    var seg = f.max / KN.bossSegs, fl = segFloor();
    if (!b.breakOpen && f.landed && (b.seg < 2 || b.slammed) && f.hp <= fl + seg * KN.breakAt[Math.min(2, b.seg)] && f.st === 'idle') {
      b.breakOpen = true; b.breakT = S.g + KN.breakMs; b.breakStart = S.g; f.st = 'stagger'; f.age = 0; f.hop = 0; W.play('kneel', S.g);   // he goes down on one knee for the window
      emit('boss_break', { seg: b.seg }); log('special', 'break'); S.stop = Math.max(S.stop, 100); shake(7, 300); crack(f.x - f.off - 4, 30);
      fx({ type: 'parts', x: f.x - f.off - 6, y: 126 - 60, n: 16, seed: 11, spd: [120, 300], ang: [-3.1, 0.1], grav: 300, life: 420, cols: ['#C8F4FF', COL.pale, '#7FD8FF'], streak: 0.03, size: 2 });
    }
    if (b.breakOpen && S.g >= b.breakT && !S.hero.act && !S.clip) { S.hero.act = { k: 'punish', t: 0, hit: false }; S.hero.cd = 900; }   // no card came: the captain ends it himself (the last stage too: then the Warden's own death plays)
  }
  function segFinish(inClip) {
    var b = S.boss; if (!b) return; var f = b.foe; f.hp = segFloor(); b.seg++; b.breakOpen = false; if (b.seg < KN.bossSegs) { f.st = 'roar'; f.age = 0; f.mt0 = S.g; f.roared = false; f.hop = 0; b.moveN = 0; W.play('stage', S.g); }   // stage 3 opens on the slam; it cannot break before the slam has landed
    log('payoff', 'segment'); coin(KN.segCoin, f.x - 6, 126 - 60); fx({ type: 'ring', x: f.x - 6, y: 126 - 50, r0: 6, r1: 54, th: 3, sq: 1, col: COL.gold, life: 360 });
    if (b.seg >= KN.bossSegs) bossDie(inClip);
  }
  function bossDie(inClip) {
    var b = S.boss, f = b.foe, wx = f.x - 4, kind = KN.wDeaths[S.deathN++ % KN.wDeaths.length], dl = KN.wChest[kind]; f.hp = 0; f.dead = { t: S.g, vx: 150, vy: -360, inClip: false, kind: kind }; if (S.atk === f) S.atk = null;
    W.play(kind, S.g); log('special', 'death_' + kind); log('bossmin', Math.round(S.stat.minBoss * 1000) / 1000); if (S.holdOn === 'B:death') { S.held = true; S.holdOn = null; }   // cut apart / over the rail, alternating
    var p = toS(wx, 126 - 60); emit('kill', { x: Math.round(p.x), y: Math.round(p.y), finisher: true }); log('kill', 'boss finisher'); emit('boss_dead', {}); log('boss_dead', b.name); log('bosslen', Math.round((S.g - b.t0) / 100) / 10);
    S.hero.lastStand = false; S.boss = null; S.best = Math.max(S.best, S.wave); emit('cleared', { n: S.wave });
    var each = Math.round(KN.bossCoin / 10); for (var i = 0; i < 10; i++) (function (i) { after(dl + 620 + i * 70, function () { coin(each, wx - 18 + ((i * 7) % 9) - 4, 126 - 22); }); })(i);
    addXp(KN.tier.boss.xp); emit('reward', { coins: KN.bossCoin, xp: KN.tier.boss.xp }); log('reward', KN.bossCoin);
    S.chest = { x: wx - 18, born: S.g + dl }; if (S.goal === 'BEAT THE BOSS') S.goal = 'REACH WAVE 10';   // the reward: a chest drops, pops open, coins burst out, XP
    S.phase = 'reward'; S.phaseEnd = S.g + KN.rewardMs; S.sea++; S.swUsed = false; S.waveLive = false; S.nextAt = S.g + 300;
    if (BOSSONLY) { S.wave += 4; S.nextAt = S.g + dl + KN.chestMs; }   // ?boss=1: the next fight is the next boss
    shake(10, 500); S.flash = { col: '255,244,216', born: S.g, ms: 300 };
  }

  /* ------------------------------------------------------------ crew: two small mates at the rail, a pot-shot every 1.5 s */
  function crewUpdate(dt) {
    S.crew.forEach(function (c) { c.cd -= dt; if (c.down || (S.mate && S.mate.c === c)) { c.aim = null; return; }
      var dmg = function () { return rnd(KN.crewDmg[0], KN.crewDmg[1]) * (1 + KN.lvDmg * (S.lv - 1)); }, rg = KN.range[c.id];
      if (c.aim) { var tg = c.aim.t; if (tg.dead || tg.st === 'leave') { c.aim = null; return; }
        if (S.g - c.aim.born >= (rg === 'GUN' ? KN.gunAim : 200)) { c.aim = null; c.shot = S.g;
          if (rg === 'GUN') gunShot(c, tg, dmg(), c.x + 22, c.y - 34, true); else lobShot(tg, dmg(), c.x + 10, c.y - 46, COL.gold, true); }
        return; }
      if (c.cd > 0 || S.solo) return; var r = inReach().filter(atSlot); if (!r.length) { c.cd = 200; return; }
      var t = r[0]; if (S.waveMode === 'together') r.forEach(function (f) { if (f.hp > t.hp) t = f; });
      c.cd = KN.crewEvery + rnd(-150, 150); c.aim = { t: t, born: S.g }; if (S.holdOn === 'crew' + rg) { S.held = true; S.holdOn = null; } });   // GUN: a 250 ms aim with a sight line; LOB: a 200 ms wind-up
    healTick(dt);
    if (S.mate && S.g - S.mate.hitAt > 500 && !S.mate.c.down) S.mate = null;
  }
  function healTick(dt) {   // a crew mate patches the captain up: +55 every 8 s (green number, a green tick along his bar, small pluses)
    var h = S.hero, c = S.crew.filter(function (m) { return m.healer && !m.down; })[0]; h.healNext -= dt; if (h.healNext > 0 || !c || S.phase === 'pushed') return;
    if (h.num && S.g - h.num.last < KN.numJoin) { h.healNext = 150; return; }   // one number over him at a time
    h.healNext = KN.healEvery; h.healFrom = h.hp; h.hp = Math.min(h.max, h.hp + KN.heal); h.healTo = h.hp; h.gh = Math.max(h.gh, h.hp); h.healT = S.g; h.hnum = { v: KN.heal, born: S.g }; c.healT = S.g;
    S.cnt.heal++; log('fb', 'heal'); fx({ type: 'ring', x: HX(), y: 126, r0: 3, r1: 22, th: 1, sq: 0.3, col: '#7CFFB0', life: 360 }); fx({ type: 'ring', x: c.x + 2, y: c.y - 30, r0: 2, r1: 12, th: 1, sq: 1, col: '#7CFFB0', life: 300 });
  }
  function matePose(c) {   // a mate jumps in front of the slam and is knocked flat
    var m = S.mate, t = S.g - m.born, hit = m.hitAt - m.born, tx = HX() + 30;
    if (S.g < m.hitAt) { var u = clamp(t / Math.max(1, hit - 120), 0, 1); return { anim: 'jump', tick: 1, x: c.x + (tx - c.x) * eio(u), y: KN.crewY + 3 * u - Math.sin(u * Math.PI) * 26 }; }
    var a = S.g - m.hitAt, v = clamp(a / 350, 0, 1); return { anim: 'hit', tick: 2, x: tx + (c.x - 4 - tx) * eo(v), y: (v < 1 ? 126 - Math.sin(v * Math.PI) * 18 : KN.crewY), rot: -1.5 * v };
  }

  /* ------------------------------------------------------------ cards: a swarm clip played in place by the SPLIT kit, real numbers on the live bars */
  function chargeCards(dt) { cards.forEach(function (c) { if (c.charge < 1) { c.charge = Math.min(1, c.charge + dt / 1000 / c.d.sec); if (c.charge >= 1) { c.ready = true; c.readyAt = S.g; } }
    if (c.isNew) { c.newT -= dt; if (c.newT <= 0) c.isNew = false; } }); }
  function cardFlags() { var boss = !!(S.boss && front() === S.boss.foe && atSlot(S.boss.foe)); cards.forEach(function (c) { c.finish = c.ready && !!(S.boss && S.boss.breakOpen && boss); }); }
  function canFire() {
    if (S.clip || S.stop > 0 || !S.started) return false; if (S.phase === 'pushed') return false;
    var a = alive(); if (!a.length) return false; if (S.hero.act || S.hero.ret || S.g - S.hero.dodgeT < KN.dodgeMs) return false;   // he is home and still before a skill starts
    for (var i = 0; i < Math.min(3, a.length); i++) { if (!atSlot(a[i]) && a[i].tier !== 'boss') return false; if (/dash|strike|back|shoot|cast|atk|enter|roar/.test(a[i].st)) return false; }
    return true;
  }
  function autoCards() {
    if (!canFire()) return; var i, c, fin = finishExists(), b = S.boss;
    for (i = 0; i < 4; i++) if (cards[i].queued && cards[i].ready) { fire(i); return; }
    if (!S.auto) return;
    for (i = 0; i < 4; i++) { c = cards[i]; if (!c.ready) continue;
      if (c.d.ult) { var big = b && (b.breakOpen || (b.foe.hp - segFloor()) >= b.foe.max / KN.bossSegs * 0.5); if (!(fin || big)) continue; if (fin || S.g - c.readyAt >= KN.autoDelay) { fire(i); return; } continue; }
      if (fin || S.g - c.readyAt >= KN.autoDelay) { fire(i); return; } }
  }
  function tap(i) {
    var c = cards[i]; if (!c) return 'queued';
    if (c.ready && canFire()) { fire(i); return 'fired'; }
    c.queued = true; emit('queued', { i: i, ready: c.ready }); return 'queued';   // no tap is refused: an uncharged card fires the moment it is full
  }
  var DUMMY = document.createElement('canvas').getContext('2d');
  function fire(i) {
    var c = i >= 0 ? cards[i] : null, d = c ? c.d : { clip: 's1/keelS', fx: 142, spread: 'single', pct: 0, power: 1, name: '' }, a = alive(), tg = a[0], b = S.boss && S.boss.foe === tg ? S.boss : null, clipKey = d.clip, clipFx = d.fx, spread = d.spread, death = false;
    var kill = !!(b ? b.breakOpen : (d.ult || tg.finish)), mode, power, bossFin = false, pw = d.power * lvMul();
    if (b) { var rem = tg.hp - segFloor();
      if (kill) { bossFin = true; mode = 'hit'; power = Math.max(1, rem); }   // the card ends the segment; on the last one the Warden's own death plays after the clip
      else { mode = 'hit'; power = Math.max(1, Math.min(d.ult ? Math.max(pw, tg.max / KN.bossSegs * KN.ultBoss) : pw, rem - 1)); } }
    else if (kill) { mode = 'kill'; power = Math.max(pw * 2, tg.hp); }
    else { mode = 'hit'; power = pw; }
    power = Math.round(power);
    /* the clip plays where they stand: its whole frame is moved so its own enemy spot lands on the target's real spot (CX = whole art px) */
    var tgX = Math.round(tg.x - tg.off), CX = tgX - clipFx, others = a.slice(1).filter(function (f) { return f.x - CX < 250; }), opt = { mode: mode, power: power, spread: spread, pct: d.pct, bars: false, tag: false, hero: { hp: S.hero.hp, max: S.hero.max },
      target: { id: 'recruit', hp: Math.max(1, Math.round(tg.hp)), max: tg.max, tier: tg.tier === 'fodder' ? 'fodder' : tg.tier === 'regular' ? 'regular' : 'elite' },
      crowd: others.map(function (f) { return { id: 'recruit', hp: Math.max(1, Math.round(f.hp)), max: f.max, tier: f.tier === 'fodder' ? 'fodder' : f.tier === 'elite' ? 'elite' : 'regular', x: f.x - CX, row: 0 }; }) };
    var plan = window.SPLIT.build(clipKey, opt), cl = plan.clip, list = [tg].concat(others);
    plan.enemies.forEach(function (e, q) { if (list[q] && list[q].tier === 'boss') e.foe.visible = function () { return false; };   // the clip never draws a boss figure: the live Warden rig stands there
      if (list[q]) { e.foe.h = list[q].h; if (list[q].h.half) e.foe.half = true; if (q > 0 && list[q].dy) (function (dy) { e.foe.lift = function () { return dy; }; })(list[q].dy); } });
    /* the clip keeps its figures and effects; its own numbers, name band, camera, counters and the kit's plates are taken out: the live bars and numbers are ours */
    cl.nums = []; cl.shouts = []; cl.words = []; cl.cutins = []; cl.count = null; cl.coins = null; cl.cam = null; cl.bg = function () { return pal(); };
    var op = cl.paint; cl.paint = function (X, g, t, layer, ox, oy) { if (layer === 'hud') return; if (op) op.call(cl, X, g, t, layer, ox, oy);
      if (layer === 'bg') { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#FF00FF'; X.fillRect(0, 0, 256, 144); X.restore(); } };   // the clip's own stage is painted in a key colour and cut out: our backdrop shows through
    var lastG = 0, dieG = 0; plan.enemies.forEach(function (e) { e.ev.forEach(function (v) { lastG = Math.max(lastG, v.g); }); if (e.dies) dieG = Math.max(dieG, e.dieG); });
    var rd = cl.realDur(), end = Math.min(rd, Math.max(cl.realOf(lastG) + KN.clipTailHit, dieG ? cl.realOf(dieG) + KN.clipTailKill : 0));
    for (; end < rd; end += 30) { var hp = cl.hero(cl.warp(end)); if (!hp || (Math.abs((hp.x === undefined ? 92 : hp.x) - 92) <= 4 && (hp.y === undefined || hp.y >= 124))) break; }
    end = Math.min(rd, end);
    if (c) { c.charge = 0; c.ready = false; c.queued = false; c.finish = false; }
    S.hero.act = null; S.waves = [];   // a wind-up that was running is not cancelled: it lands after the clip
    S.clip = { plan: plan, c: cl, t: 0, end: end, dx: CX, pre: KN.clipDash, card: i, form: kill ? 'kill' : 'hit', fin: kill, boss: b, bossFin: bossFin, segDone: false, death: death, dieT: -1,
      list: plan.enemies.map(function (e, q) { return { e: e, f: list[q], idx: 0, dead: false }; }) };
    E.S.paused = true; E.S.list = [plan.key]; E.S.idx = 0; E.S.prev = null; E.S.clip = null; E.S.t = 0;
    if (c) { emit('card', { i: i, form: kill ? 'kill' : 'hit' }); log('card', c.word + ' ' + (kill ? 'kill' : 'hit')); heroWord(c.name, kill ? '#FFD23C' : '#C8F4FF', 800); } else log('special', 'captain_finisher');
    if (death) log('special', 'death_' + clipKey);
  }
  function clipStep() {
    var k = S.clip, cl = k.c, g = cl.warp(k.t), fl = k.boss ? segFloor() : 0;
    k.list.forEach(function (it) { var e = it.e, f = it.f; if (!f) return;
      while (it.idx < e.ev.length && e.ev[it.idx].g <= g) { var v = e.ev[it.idx++], shown = v.shown || v.dmg; if (f.dead) continue;
        f.hp = k.boss && f === k.boss.foe ? Math.max(fl, v.after) : Math.max(e.dies ? 0 : 1, v.after); f.hitT = S.g; f.ghT = S.g;
        addNum(f, shown, { big: k.fin && e.i === 0 }); log('hit', shown); if (f.tier === 'boss') bossHurt(f);
        if (shown >= k.plan.power * 0.3) S.stop = Math.max(S.stop, KN.stopHit); }
      if (e.dies && !it.dead && g >= e.dieG) { it.dead = true; S.stop = Math.max(S.stop, k.death ? 170 : KN.stopFin); if (k.death) k.dieT = k.t;
        if (k.boss && f === k.boss.foe) { if (!k.segDone) { k.segDone = true; segFinish(true); } }
        else if (!f.dead) killFoe(f, { fin: true, inClip: true }); } });
    if (k.t >= k.end) clipDone();
  }
  function clipDone() {
    var k = S.clip, plan = k.plan, res = window.SPLIT.after(plan), gEnd = k.c.warp(k.end);
    k.list.forEach(function (it) { var f = it.f, r = res[it.e.i]; if (!f || f.dead) return;
      if (k.boss && f === k.boss.foe) return;
      if (r.dead) { killFoe(f, { fin: true, inClip: true }); return; }
      f.hp = Math.max(1, Math.min(f.hp, r.hp)); var p = it.e.foe.posAt(gEnd); if (p && isFinite(p.x)) f.x = clamp(p.x + k.dx, HX() + 50, rightEdge() - 10); if (f.st !== 'wind') { f.st = 'idle'; f.age = 0; } });
    if (k.bossFin && !k.segDone && S.boss) { k.segDone = true; segFinish(true); }
    try { var uid = plan.key.split('/')[1]; if (E.DEFS.p6) delete E.DEFS.p6[uid]; delete window.SPLIT.plans[plan.key]; } catch (e) { /* the kit keeps its plan */ }
    S.hero.ret = { t: S.g, x: 92 + k.dx };   // he comes back from the gap (200 ms, ease-out)
    E.S.clip = null; S.clip = null; S.hero.act = null; S.hero.cd = 350; S.atk = null;
  }

  /* ------------------------------------------------------------ one step of the game (dt in game ms, at most 33) */
  function step(dt) {
    if (S.stop > 0) { S.stop -= dt; return; }
    S.g += dt;
    if (S.timers.length) { var due = S.timers.filter(function (t) { return t.at <= S.g; }); if (due.length) { S.timers = S.timers.filter(function (t) { return t.at > S.g; }); due.forEach(function (t) { t.fn(); }); } }
    if (S.clip && S.clip.pre > 0) { S.clip.pre -= dt; return; }   // he dashes into the gap first (the world holds its breath for 200 ms)
    if (S.clip) { var kc = S.clip; kc.t += dt * (kc.death && kc.dieT >= 0 && kc.t - kc.dieT < 100 ? 0.22 : 1); clipStep(); return; }   // the boss's last frame hangs in slow motion
    if (S.palSea !== S.sea) { S.palSea = S.sea; S.flash = { col: '255,244,216', born: S.g, ms: 400 }; }
    var wdt = dt;
    var stT = S.boss && !S.boss.foe.dead ? 1 : 0; S.storm = S.storm < stT ? Math.min(stT, S.storm + dt / 1200) : Math.max(stT, S.storm - dt / 1500);   // the storm front comes with the boss and clears as he dies
    if (S.storm > 0.6 && S.g >= S.farNext) { S.farBolt = S.g; S.farX = 150 + Math.floor(Math.random() * 120); S.farNext = S.g + rnd(2600, 5200); }
    if (S.shots.length && S.phase !== 'pushed') S.shots = S.shots.filter(function (q) { if (S.g - q.born >= q.dur) { q.hit(); return false; } return true; });
    if (S.phase === 'pushed') {
      S.foes.forEach(function (f) { foeUpdate(f, dt); }); S.foes = S.foes.filter(function (f) { return f.st === 'leave' ? f.x < rightEdge() + 40 : !f.dead || S.g - f.dead.t < 900; });
      if (S.g >= S.phaseEnd) { S.foes = []; S.hero.hp = S.hero.max; S.hero.gh = S.hero.max; S.phase = 'fight'; spawnWave(); }
      return;
    }
    if (S.phase === 'reward' && S.g >= S.phaseEnd) S.phase = S.boss ? 'boss' : 'fight';
    chargeCards(wdt);
    var a = alive(), sl = slotsFor(a.filter(function (f) { return f.st !== 'leave'; }).length), mv = S.gapMoving, go = gapOff();
    a.forEach(function (f, i) { if (f.st !== 'leave') { var old = f.tx, nt = (f.tier === 'boss' ? KN.bossX : i < sl.length ? sl[i] : sl[sl.length - 1] + KN.gap * (i - sl.length + 1)) + go; f.tx = nt;
      if (mv && f.st !== 'walk' && Math.abs(f.x - old) < 0.5) f.x = nt;   // a gap preset change carries him with it (eased)
      f.dy = f.tier === 'boss' ? 0 : KN.feet[i % 3]; } });
    S.crew.forEach(function (c, i) { c.x = c.bx = KN.crewX[i] - go; });
    heroUpdate(wdt); wavesUpdate(wdt); S.foes.forEach(function (f) { foeUpdate(f, wdt); }); crewUpdate(wdt); bossUpdate();
    S.foes = S.foes.filter(function (f) { return !f.dead || S.g - f.dead.t < (f.tier === 'boss' ? 2300 : 900); });
    a = alive();
    if (!a.length && S.waveLive && S.phase !== 'boss') { S.waveLive = false; S.best = Math.max(S.best, S.wave); emit('cleared', { n: S.wave }); log('payoff', 'cleared'); coin(KN.clearCoin, KN.slots3[0], 126 - 30);
      var h = S.hero; h.hp = Math.min(h.max, h.hp + Math.round(h.max * KN.healWave)); S.nextAt = S.g + 250; }
    if (S.nextAt && S.g >= S.nextAt) { S.nextAt = 0; S.wave++; spawnWave(); }
    computeFinish(); cardFlags(); autoCards();
  }

  /* ------------------------------------------------------------ drawing */
  function shakeOff() { var s = S.shake, a = S.g - s.t; if (!s.ms || a > s.ms) return [0, 0]; var fall = 1 - a / s.ms, i = Math.floor(a / 33), k = KK; return [Math.round(s.amp * fall * (i & 1 ? -1 : 1)) * k / 2, Math.round(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)) * k / 2]; }
  function shadow(x, w, y) { var X0 = sx(x), Y0 = sy(y === undefined ? 126 : y); V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = 'rgba(10,6,14,0.42)'; V.fillRect(X0 - w, Y0 + 1, 2 * w, 4); V.fillRect(X0 - w + 6, Y0 + 5, 2 * w - 12, 2); }
  /* a clip may darken or flash its whole frame (Skyfire's nightfall, Lantern Snuff's blackout). Two pixels of the drawn clip (sky, deck) against
     the plain palette give that veil's colour and strength; the same veil goes over the world around the clip, so no box shows. */
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var LABX = null;
  function clipVeil() {
    try { LABX = LABX || document.getElementById('lab').getContext('2d'); var p = E.PAL[pal()], b1 = hex(p.sky), b2 = hex(p.under), sa = 0.45 * S.storm; b1 = [b1[0] * (1 - sa) + 8 * sa, b1[1] * (1 - sa) + 10 * sa, b1[2] * (1 - sa) + 28 * sa]; var d1 = LABX.getImageData(4, 50, 1, 1).data, d2 = LABX.getImageData(4, 561, 1, 1).data, num = 0, den = 0, q;
      for (q = 0; q < 3; q++) { num += (d1[q] - d2[q]) * (b1[q] - b2[q]); den += (b1[q] - b2[q]) * (b1[q] - b2[q]); }
      var keep = clamp(num / den, 0, 1), a = 1 - keep; if (a < 0.08) return null; var o = [];
      for (q = 0; q < 3; q++) o.push(Math.round(clamp(((d1[q] - b1[q] * keep) + (d2[q] - b2[q] * keep)) / 2 / a, 0, 255)));
      return 'rgba(' + o.join(',') + ',' + a.toFixed(2) + ')'; } catch (e) { return null; }
  }
  /* ------------------------------------------------------------ the backdrop (fix round): warm dusk, an enemy ship moored alongside, our own mast and sail,
     a wide warm deck. Drawn ONCE into art-px canvases (640 x 360 = the stage at x2); the animated bits (lanterns, flag, clouds, far ships, gulls) per frame.
     Stage landmarks: horizon y 310, enemy hull y 330 to the rail, rail y 400-440, feet y 500. The strip y 240-300 (bars, numbers) holds only sky, masts and thin rigging. */
  var BD = null, BDC = { sky: '#2A1E44', sky1: '#3E2652', sky2: '#5E3062', sky3: '#8A4468', sky4: '#B0606C', hor: '#C87A6A', sea: '#4A3058', seaL: '#9A5A68', glint: '#C88A6A',
    hull: '#3A2220', hullD: '#2A1818', hullL: '#5A3424', mast: '#2E1C18', sail: '#BFA88A', sailD: '#9A8468', sailR: '#8A3A34', rig: '#2A1A1A',
    rail: '#6A4228', railD: '#3E2616', post: '#54341E', deck: '#8E5E38', deckL: '#A06C42', deckD: '#70462A', seam: '#5E3A22', cloud: '#7A4468', cloud2: '#94566E', far: '#5A3654' };
  function bdCanvas() { var c = document.createElement('canvas'); c.width = 640; c.height = 360; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c: c, g: g }; }
  function rectsDither(g, col, x, y, w, h, lv) { g.fillStyle = col; for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) if (lv >= 1 || ((xx + yy) & 1) === 0) g.fillRect(xx, yy, 1, 1); }
  function buildBackdrop() {
    var C = BDC, i, x, y, sky = bdCanvas(), g = sky.g;
    /* sky: purple top to an orange-pink horizon, in pixel bands with a dithered seam between them */
    var bands = [[0, C.sky], [52, C.sky1], [84, C.sky2], [112, C.sky3], [134, C.sky4], [148, C.hor]], prev = null;
    bands.forEach(function (b, k) { var y1 = k + 1 < bands.length ? bands[k + 1][0] : 156; g.fillStyle = b[1]; g.fillRect(0, b[0], 640, y1 - b[0]); if (prev) rectsDither(g, prev, 0, b[0], 640, 2, 0.5); prev = b[1]; });
    g.fillStyle = '#E8D0C0'; for (i = 0; i < 26; i++) g.fillRect((i * 97 + 31) % 640, 4 + (i * 23) % 40, 1, 1);                         // a few early stars
    g.fillStyle = C.sea; g.fillRect(0, 155, 640, 65); g.fillStyle = C.seaL; g.fillRect(0, 155, 640, 1);
    g.fillStyle = C.glint; for (i = 0; i < 40; i++) g.fillRect((i * 53) % 640, 158 + (i * 7) % 44, 4 + (i % 4) * 3, 1);                // sun glints on the water
    /* the enemy ship, moored alongside behind the rail: x 280-640 */
    var sh = bdCanvas(); g = sh.g;
    g.fillStyle = C.rig; [[380, 55], [540, 58]].forEach(function (m) { for (i = 0; i < 4; i++) { pl(g, m[0], m[1] + 4, 286 + i * 22 + (m[0] - 380) * 0.4, 166, 1); pl(g, m[0], m[1] + 4, m[0] + 60 + i * 18, 166, 1); } });   // rigging, thin
    g.fillStyle = C.mast; g.fillRect(378, 52, 5, 116); g.fillRect(538, 56, 5, 112); g.fillRect(376, 50, 9, 3); g.fillRect(536, 54, 9, 3);          // masts to stage y 110
    [[380, 68, 46], [380, 98, 40], [540, 72, 40], [540, 100, 34]].forEach(function (y) { g.fillStyle = C.mast; g.fillRect(y[0] - y[2], y[1], y[2] * 2 + 4, 2); });   // yards
    [[380, 68, 46], [540, 100, 34]].forEach(function (y) { g.fillStyle = C.sailD; g.fillRect(y[0] - y[2] + 2, y[1] + 2, y[2] * 2, 4); g.fillStyle = C.sail; for (x = y[0] - y[2] + 2; x < y[0] + y[2] + 2; x += 7) g.fillRect(x, y[1] + 2, 5, 3); });   // furled sails
    [[380, 98, 40, 112], [540, 72, 40, 114]].forEach(function (y, k) { for (var yy = y[1] + 2; yy < y[3]; yy++) { var w = y[2] - (yy - y[1]) * 0.12; g.fillStyle = yy > y[3] - 3 ? C.sailD : C.sail; g.fillRect(Math.round(y[0] - w + 2), yy, Math.round(w * 2), 1); }   // half-set sails (end above stage y 230)
      g.fillStyle = C.sailR; for (var yy2 = y[1] + 6; yy2 < y[3] - 2; yy2++) { var w2 = y[2] - (yy2 - y[1]) * 0.12; g.fillRect(Math.round(y[0] - w2 * 0.35 + 2), yy2, Math.round(w2 * 0.22), 1); g.fillRect(Math.round(y[0] + w2 * 0.2 + 2), yy2, Math.round(w2 * 0.22), 1); } });
    g.fillStyle = C.hullD; g.fillRect(286, 163, 354, 3); g.fillStyle = C.hull; g.fillRect(282, 165, 358, 48); g.fillStyle = C.hullL; g.fillRect(282, 166, 358, 2); g.fillRect(282, 182, 358, 1);   // the hull, from stage y 330 down to the rail
    g.fillStyle = C.hullD; for (y = 171; y < 205; y += 5) g.fillRect(282, y, 358, 1); for (i = 0; i < 6; i++) { g.fillRect(318 + i * 54, 186, 10, 8); }   // planks, gun ports (the lanterns glow in them)
    g.fillStyle = C.hullD; g.fillRect(276, 167, 8, 38); g.fillStyle = C.hullL; g.fillRect(278, 168, 2, 30);   // the bow
    /* our side x 0-260: a mast base, a big sail edge from the top-left corner, a rope ladder */
    var us = bdCanvas(); g = us.g;
    g.fillStyle = C.sailD; for (y = 46; y < 116; y++) { var ww = Math.round(170 * (1 - (y - 46) / 70)); g.fillRect(0, y, ww + 2, 1); }
    g.fillStyle = C.sail; for (y = 46; y < 114; y++) { var w3 = Math.round(166 * (1 - (y - 46) / 70)); g.fillRect(0, y, w3, 1); }
    g.fillStyle = C.sailD; for (y = 50; y < 110; y += 9) g.fillRect(0, y, Math.round(150 * (1 - (y - 46) / 70)), 1);
    g.fillStyle = C.mast; g.fillRect(56, 46, 9, 160); g.fillStyle = '#4A2E22'; g.fillRect(58, 46, 2, 160); g.fillStyle = C.mast; g.fillRect(48, 196, 25, 6);   // our mast base
    g.fillStyle = C.rig; g.fillRect(98, 46, 1, 156); g.fillRect(106, 46, 1, 156); for (y = 52; y < 200; y += 7) g.fillRect(98, y, 9, 1);   // a rope ladder
    pl(g, 65, 46, 250, 90, 1); g.fillRect(234, 90, 1, 6);   // a stay with a lantern hanging from it
    /* the rail across the whole stage, then the deck */
    var dk = bdCanvas(); g = dk.g;
    g.fillStyle = C.railD; g.fillRect(0, 199, 640, 3); g.fillStyle = C.rail; g.fillRect(0, 200, 640, 3);
    g.fillStyle = C.post; for (x = 4; x < 640; x += 22) { g.fillRect(x, 203, 4, 9); } g.fillStyle = C.railD; g.fillRect(0, 212, 640, 8); g.fillStyle = C.post; g.fillRect(0, 212, 640, 1);
    g.fillStyle = C.deck; g.fillRect(0, 220, 640, 140); g.fillStyle = C.railD; g.fillRect(0, 220, 640, 2);
    var rows = [222, 229, 237, 246, 256, 267, 279, 292, 306, 321, 337], r;   // wide planks, wider toward us
    for (r = 0; r < rows.length; r++) { var ry = rows[r], rh = (rows[r + 1] || 360) - ry; g.fillStyle = C.seam; g.fillRect(0, ry, 640, 1); g.fillStyle = C.deckL; g.fillRect(0, ry + 1, 640, 1);
      g.fillStyle = C.seam; for (x = (r * 37) % 60; x < 640; x += 60 + (r % 3) * 14) g.fillRect(x, ry + 1, 1, rh - 1);
      g.fillStyle = C.deckD; for (i = 0; i < 14; i++) g.fillRect((i * 47 + r * 19) % 640, ry + 2 + (i % Math.max(1, rh - 3)), 6 + (i % 3) * 4, 1); }   // grain
    props(g);
    BD = { sky: sky.c, ship: sh.c, us: us.c, deck: dk.c, gull: 0, gullAt: 6000 };
  }
  function pl(g, x0, y0, x1, y1, w) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w); }
  function props(g) {   // barrels, crates, a coil of rope: only at the far edges, never in the gap
    function barrel(x, y) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, 16, 22); g.fillStyle = '#6E4428'; g.fillRect(x, y, 14, 20); g.fillStyle = '#86562F'; g.fillRect(x + 3, y, 4, 20); g.fillStyle = '#3A2416'; g.fillRect(x, y + 4, 14, 2); g.fillRect(x, y + 14, 14, 2); }
    function crate(x, y, s) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#8A6236'; g.fillRect(x, y, s, s); g.fillStyle = '#5E3E20'; g.fillRect(x, y, s, 2); g.fillRect(x, y + s - 2, s, 2); pl(g, x + 1, y + 2, x + s - 2, y + s - 3, 1); pl(g, x + s - 2, y + 2, x + 1, y + s - 3, 1); }
    function rope(x, y) { g.fillStyle = BDC.railD; g.fillRect(x - 1, y - 1, 22, 8); g.fillStyle = '#B09468'; g.fillRect(x, y, 20, 6); g.fillStyle = '#8A7050'; for (var i = 0; i < 3; i++) g.fillRect(x + 2 + i * 6, y + 1, 4, 1); g.fillRect(x + 4, y + 4, 12, 1); }
    crate(2, 212, 20); barrel(6, 226); crate(24, 228, 16); rope(30, 246);
    crate(606, 210, 22); barrel(590, 226); barrel(620, 230); rope(596, 252);
  }
  function lanternGlow(x, y, k) {   // a warm light that flickers (stage px)
    var f = 0.75 + 0.25 * Math.sin(S.g / 90 + k * 1.7) * Math.sin(S.g / 37 + k), r = 10 + 3 * f;
    V.fillStyle = 'rgba(255,176,90,' + (0.18 * f).toFixed(3) + ')'; V.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); V.fillStyle = 'rgba(255,196,110,' + (0.25 * f).toFixed(3) + ')'; V.fillRect(x - r, y - r, r * 2, r * 2);
    V.fillStyle = '#2A1810'; V.fillRect(x - 5, y - 7, 10, 14); V.fillStyle = f > 0.8 ? '#FFD890' : '#F0B060'; V.fillRect(x - 3, y - 5, 6, 10);
  }
  function drawBackdrop(inClip) {
    if (!BD) buildBackdrop(); var t = S.g, i, sx0 = so0[0], sy0 = so0[1];
    V.setTransform(1, 0, 0, 1, 0, 0); V.drawImage(BD.sky, 0, 0, 640, 360, sx0, sy0, 1280, 720);
    /* far layer: clouds and ships on the horizon drift slowly (1 px steps) */
    V.fillStyle = BDC.cloud; for (i = 0; i < 6; i++) { var cx = ((i * 260 + t * (0.006 + (i % 3) * 0.003)) % 1600) - 200, cy = 120 + (i * 37) % 90, cw = 90 + (i * 41) % 80; V.fillStyle = i % 2 ? BDC.cloud : BDC.cloud2; V.fillRect(Math.round(cx), cy, cw, 6); V.fillRect(Math.round(cx) + 14, cy - 6, cw - 34, 6); V.fillRect(Math.round(cx) + 8, cy + 6, cw - 22, 2); }
    V.fillStyle = BDC.far; [[180, 1], [430, 0.7], [70, 0.55]].forEach(function (d, k) { var bx = Math.round(d[0] + Math.sin(t / 4000 + k) * 6 + t * 0.0015 * (k + 1) % 40), s = d[1]; V.fillRect(bx, 310 - Math.round(8 * s), Math.round(44 * s), Math.round(8 * s)); V.fillRect(bx + Math.round(20 * s), 310 - Math.round(40 * s), 2, Math.round(32 * s)); V.fillRect(bx + Math.round(6 * s), 310 - Math.round(36 * s), Math.round(12 * s), Math.round(22 * s)); V.fillRect(bx + Math.round(24 * s), 310 - Math.round(32 * s), Math.round(12 * s), Math.round(18 * s)); });
    if (t >= BD.gullAt) { BD.gull = t; BD.gullAt = t + rnd(8000, 12000); BD.gy = 150 + Math.random() * 70; BD.gd = Math.random() < 0.5 ? 1 : -1; }   // a gull crosses every 8-12 s
    var ga = t - BD.gull; if (BD.gull && ga < 7000) { var gx = BD.gd > 0 ? -40 + ga * 0.2 : 1320 - ga * 0.2, gy = BD.gy + Math.sin(ga / 500) * 8, up = Math.floor(ga / 140) & 1; V.fillStyle = '#E8D8D0'; V.fillRect(Math.round(gx) - 1, Math.round(gy), 4, 2); V.fillStyle = '#2A1E2A'; V.fillRect(Math.round(gx) - 8, Math.round(gy) + (up ? -4 : 2), 8, 2); V.fillRect(Math.round(gx) + 3, Math.round(gy) + (up ? -4 : 2), 8, 2); }
    /* the moored ship rocks a little; our mast and sail stand still */
    var bob = Math.round(Math.sin(t / 1500) * 2);
    V.drawImage(BD.ship, 0, 0, 640, 360, sx0, sy0 + bob, 1280, 720); V.drawImage(BD.us, 0, 0, 640, 360, sx0, sy0, 1280, 720);
    var fx0 = 760 + sx0, fy0 = 104 + sy0 + bob; for (i = 0; i < 18; i++) { var wv = Math.round(Math.sin(t / 160 - i * 0.6) * 3 * (i / 18)); V.fillStyle = (Math.floor(i / 3) & 1) ? '#7A2A28' : '#2A1A1A'; if (i < 16 || (i + Math.floor(t / 200)) % 3) V.fillRect(fx0 + 4 + i * 2, fy0 + wv, 2, 14 - (i > 13 ? (i - 13) * 2 : 0)); }   // a tattered flag that waves
    for (i = 0; i < 6; i++) lanternGlow(sx0 + 646 + i * 108, sy0 + bob + 380, i);   // warm lights in the gun ports (below stage y 300)
    lanternGlow(sx0 + 136, sy0 + 200, 7); lanternGlow(sx0 + 469, sy0 + 196, 8);   // our two lanterns (above the calm strip)
    if (!inClip) drawWarden(bossFoe(), 'back');   // DEATH 2: what has gone over the rail is drawn behind it
    V.drawImage(BD.deck, 0, 0, 640, 360, sx0, sy0, 1280, 720);
    var st = S.storm; if (st > 0.01) { V.fillStyle = 'rgba(8,10,28,' + (0.45 * st).toFixed(3) + ')'; V.fillRect(0, 0, 1280, 400); }   // the boss's storm front darkens the sky
    /* marks on the deck (cracks, scorch) */
    S.cracks = S.cracks.filter(function (f) { return S.g - f.born < f.life; }); S.scorch = S.scorch.filter(function (q) { return S.g - q.born < 4000; });
    if (!inClip) { artT(); S.cracks.forEach(function (f) { var a = S.g - f.born; E.FXT.crack(V, f, a, a / f.life, S.g); });
      S.scorch.forEach(function (q) { var al = 0.6 * (1 - (S.g - q.born) / 4000); V.fillStyle = 'rgba(12,6,8,' + al.toFixed(2) + ')'; V.fillRect(q.x - 10, 127, 20, 2); V.fillRect(q.x - 7, 129, 14, 1); V.fillRect(q.x - 6, 126, 12, 1); }); V.setTransform(1, 0, 0, 1, 0, 0); }
  }
  /* a skill clip is painted over a key colour (magenta); here it is cut out so our backdrop shows through. A clip that darkens its whole frame
     leaves the key darkened: that veil is read from the corner pixel and laid over the whole stage, the clip's own copy of it is cut out with the key */
  function keyClip() {
    var im = CP.getImageData(0, 0, 256, 144), d = im.data, r0 = d[0], g0 = d[1], b0 = d[2], veil = null, i;
    if (!(r0 === 255 && g0 === 0 && b0 === 255) && Math.min(r0, b0) - g0 >= 20) { var a = clamp(1 - (Math.min(r0, b0) - g0) / 255, 0, 1); if (a > 0.06) veil = 'rgba(' + Math.round(clamp((r0 - 255 * (1 - a)) / a, 0, 255)) + ',' + Math.round(clamp(g0 / a, 0, 255)) + ',' + Math.round(clamp((b0 - 255 * (1 - a)) / a, 0, 255)) + ',' + a.toFixed(2) + ')'; }
    for (i = 0; i < d.length; i += 4) { var r = d[i], g = d[i + 1], b = d[i + 2];
      if (r === r0 && g === g0 && b === b0) { d[i + 3] = 0; continue; }
      if (g + 80 <= Math.min(r, b)) { var al = clamp(1 - (Math.min(r, b) - g) / 255, 0, 1); if (al < 0.04) { d[i + 3] = 0; continue; } d[i] = clamp((r - 255 * (1 - al)) / al, 0, 255); d[i + 1] = clamp(g / al, 0, 255); d[i + 2] = clamp((b - 255 * (1 - al)) / al, 0, 255); d[i + 3] = Math.round(al * 255); } }   // a shadow or veil over the key
    CP.putImageData(im, 0, 0); return veil;
  }
  function marks() {   // ground marks: where a lob lands, the bell's mark, the slam's red zone
    artT(); var X = V, blink = Math.floor(S.g / 80) & 1;
    S.shots.forEach(function (q) { if (q.mark && blink) { X.fillStyle = '#E8402C'; X.fillRect(Math.round(q.x1 - 8), (q.gy1 || 126) + 1, 16, 1); X.fillRect(Math.round(q.x1 - 5), (q.gy1 || 126) + 3, 10, 1); } });
    var bf2 = S.boss && S.boss.foe; if (bf2 && bf2.st === 'atk' && bf2.marks) { var ab = S.g - bf2.mt0; V.setTransform(1, 0, 0, 1, OX - OX0, OY - OY0);   // the warning: a red ellipse on the deck UNDER each declared target, filling until its contact
      bf2.marks.forEach(function (mk) { if (mk.c.done) return; var u = clamp(ab / Math.max(1, mk.c.t), 0, 1), cx = feetX(mk.who), w = 45;
        V.fillStyle = 'rgba(232,40,44,' + (0.12 + 0.38 * u).toFixed(3) + ')'; V.beginPath(); V.ellipse(cx, 501, w, 7, 0, 0, Math.PI * 2); V.fill();
        V.fillStyle = 'rgba(255,90,70,' + (0.25 + 0.5 * u).toFixed(3) + ')'; V.beginPath(); V.ellipse(cx, 501, w * u, 7 * u, 0, 0, Math.PI * 2); V.fill();
        V.strokeStyle = blink ? '#FF4A3A' : '#7A1622'; V.lineWidth = 2; V.beginPath(); V.ellipse(cx, 501, w, 7, 0, 0, Math.PI * 2); V.stroke(); });
      artT(); }
    var wf = winder(); if (wf) { var big = wf.big, u = wf.u, w = big ? 44 + 30 * u : 30 + 10 * u;
      X.fillStyle = blink ? '#E8402C' : '#7A1622'; if (big) X.fillRect(Math.round(KN.crewX[1] - gapOff() - 12), 126, Math.round(HX() - KN.crewX[1] + gapOff() + 40), 3 + Math.round(3 * u)); else X.fillRect(Math.round(HX() - w / 2), 126, Math.round(w), 2 + Math.round(u)); }
    V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function line(x0, y0, x1, y1, w, col) { V.setTransform(1, 0, 0, 1, 0, 0); V.strokeStyle = col; V.lineWidth = w; V.lineCap = 'butt'; V.beginPath(); V.moveTo(OX + x0 * KK, OY + y0 * KK); V.lineTo(OX + x1 * KK, OY + y1 * KK); V.stroke(); }
  function drawShots() {
    S.shots.forEach(function (q) { var u = clamp((S.g - q.born) / q.dur, 0, 1);
      if (q.kind === 'tracer') {   // a hot streak, head and tail both move
        var h = u, t0 = Math.max(0, u - 0.45); line(q.x0 + (q.x1 - q.x0) * t0, q.y0 + (q.y1 - q.y0) * t0, q.x0 + (q.x1 - q.x0) * h, q.y0 + (q.y1 - q.y0) * h, 4, 'rgba(20,12,28,0.7)');
        line(q.x0 + (q.x1 - q.x0) * t0, q.y0 + (q.y1 - q.y0) * t0, q.x0 + (q.x1 - q.x0) * h, q.y0 + (q.y1 - q.y0) * h, 2, q.col); return; }
      var x = q.x0 + (q.x1 - q.x0) * u, y = q.y0 + (q.y1 - q.y0) * u - Math.sin(u * Math.PI) * (q.arc || 0);
      if (q.kind === 'wave') { atArt(x + 12, 126 - 10, function (X) { E.FXT.arc(X, { x: 0, y: 0, r: 12, a0: 2.2, a1: 4.1, th: 4, life: 400, col: '#FF5A4A', edge: '#FFE0C0', deep: '#7A1622' }, 70, 0.2); }); return; }
      if (q.shadow) { var gy = q.gy0 + (q.gy1 - q.gy0) * u, hgt = gy - y, sw = Math.round(3 + 5 * clamp(1 - hgt / 70, 0, 1));   // the shadow on the deck runs to where it lands
        atArt(x, gy, function (X) { X.fillStyle = 'rgba(10,6,14,0.5)'; X.fillRect(-sw, 0, sw * 2, 2); X.fillRect(-sw + 2, 2, sw * 2 - 4, 1); }); }
      var spin = Math.floor(S.g / 60) & 1, pos = function (v) { return { x: q.x0 + (q.x1 - q.x0) * v, y: q.y0 + (q.y1 - q.y0) * v - Math.sin(v * Math.PI) * (q.arc || 0) }; };
      for (var k = 3; k >= 1; k--) { var pv = pos(Math.max(0, u - k * 0.06)); atArt(pv.x, pv.y, function (X) { X.fillStyle = 'rgba(200,190,210,' + (0.5 - k * 0.12).toFixed(2) + ')'; X.fillRect(-2, -2, 4, 4); }); }   // a smoke trail
      atArt(x, y, function (X) { X.fillStyle = COL.ink; X.fillRect(-5, -4, 10, 9); X.fillRect(-4, -5, 8, 11); X.fillStyle = q.foeSide ? '#5A4A30' : '#3A3448'; X.fillRect(-4, -4, 8, 8); X.fillStyle = q.foeSide ? COL.gold : '#6A6080'; X.fillRect(-3, -3, 3, 2); X.fillStyle = COL.woodL; X.fillRect(0, -7, 1, 3); X.fillStyle = spin ? '#FFF4A0' : COL.fire; X.fillRect(spin ? 0 : -1, -9, 2, 2); });   // a bomb with a lit fuse
    });
  }
  function drawAims() {   // GUN: a thin red sight line across the gap while he aims
    S.foes.forEach(function (f) { if (f.dead || f.st !== 'wind' || f.rg !== 'GUN') return; var p = tgtPos(f.tgt && !f.tgt.down ? f.tgt : null), al = 0.35 + 0.45 * clamp(f.age / f.tellMs, 0, 1) * ((Math.floor(S.g / 50) & 1) ? 1 : 0.6);
      line(f.x - 22, 126 - 34, p.x, p.y, 2, 'rgba(255,60,50,' + al.toFixed(2) + ')'); atArt(f.x - 22, 126 - 34, function (X) { X.fillStyle = '#FF5A4A'; X.fillRect(-1, -1, 2, 2); }); });
    S.crew.forEach(function (c) { if (!c.aim || KN.range[c.id] !== 'GUN' || S.clip) return; var p = tgtPos(c.aim.t), al = 0.3 + 0.4 * clamp((S.g - c.aim.born) / KN.gunAim, 0, 1); line(c.x + 22, c.y - 34, p.x, p.y, 1, 'rgba(255,230,140,' + al.toFixed(2) + ')'); });
    S.foes.forEach(function (f) { var ch = f.chain; if (!ch || f.dead) return;   // REACH: a chain (the boss: his weapon on a chain) stretched across the gap
      var top = ch.y0; S.foes.forEach(function (o) { if (o !== f && !o.dead && o.x < f.x && o.x > ch.x1) top = Math.min(top, 126 + (o.dy || 0) - headOf(o) - 10); });   // arc 20 px over his own allies' heads
      var cy = 2 * Math.min(top, ch.y0) - (ch.y0 + ch.y1) / 2, cx = (ch.x0 + ch.x1) / 2, B = function (v) { var w = 1 - v; return { x: w * w * ch.x0 + 2 * w * v * cx + v * v * ch.x1, y: w * w * ch.y0 + 2 * w * v * cy + v * v * ch.y1 }; };
      var tip = B(ch.u), x1 = tip.x, y1 = tip.y, n = Math.max(2, Math.round(Math.abs(x1 - ch.x0) / 2.5) + Math.round(Math.abs(cy - ch.y0) / 3));
      for (var i = 0; i <= n; i++) { var bp = B(ch.u * i / n), lx = bp.x, ly = bp.y;
        (function (odd) { atArt(lx, ly, function (X) { X.fillStyle = COL.ink; if (odd) X.fillRect(-3, -2, 6, 4); else X.fillRect(-2, -3, 4, 6); X.fillStyle = ch.boss ? COL.gold : '#C8D0E0'; if (odd) X.fillRect(-2, -1, 4, 2); else X.fillRect(-1, -2, 2, 4); }); })(i & 1); }
      atArt(x1, y1, function (X) { X.fillStyle = COL.ink; X.fillRect(-7, -6, 13, 12); X.fillStyle = ch.boss ? COL.gold : '#D8DCEA'; X.fillRect(-6, -5, 11, 10); X.fillStyle = COL.ink; X.fillRect(-3, -2, 5, 4); X.fillStyle = COL.pale; X.fillRect(-6, -5, 4, 2); if (ch.boss) { X.fillStyle = COL.ink; X.fillRect(-7, -1, 2, 2); } }); });
    S.foes.forEach(function (f) { if (f.dead || f.st !== 'wind' || f.rg !== 'MELEE') return; var u = f.age / f.tellMs; if (u < 0.35) return;   // the glint on his blade
      atArt(f.x + 4 * eo(u) - 18, 126 - 44 + (f.dy || 0), function (X) { E.FXT.star(X, { x: 0, y: 0, L: 6, col: COL.pale, life: 140 }, Math.floor(S.g) % 140); }); });
  }
  function drawCrew() {
    S.crew.forEach(function (m, i) { var h = E.mateH(m.id), sa = S.g - m.shot, ca = S.g - m.hurtT, md = ca >= 0 && ca < 60 ? 'fill:#FFFFFF' : S.g - (m.healT || -9999) < 220 ? 'tint:#7CFFB0:0.4' : '', rc = ca >= 60 && ca < 150 ? -1.5 : 0;
      if (S.mate && S.mate.c === m) { var p = matePose(m); shadow(p.x, 14, KN.crewY); sfig(h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, rot: p.rot }); return; }
      if (m.down) { sfig(h, { anim: 'hit', tick: 2, x: m.x - 4, y: m.y, rot: -1.5 }); return; }   // knocked flat until the next wave
      var pushedNow = S.phase === 'pushed', px = m.x + rc, hu = (S.g - m.hopT) / 320, py = m.y - (hu >= 0 && hu < 1 ? Math.sin(hu * Math.PI) * 7 : 0), braced = S.g < S.brace || S.g - S.gust < 600;
      if (pushedNow) { var u = clamp((S.g - S.pushT) / KN.pushedMs, 0, 1); px = m.x + (i ? 8 : 16) * Math.sin(u * Math.PI); }
      shadow(px, 16, m.y); var bob = Math.round(Math.sin(S.g / 560 + m.ph) * 1.5);
      if (m.aim && !S.clip) sfig(h, { anim: 'attack', tick: 1, x: px - 1, y: py, mode: md, sx: KN.range[m.id] === 'LOB' ? 0.97 : 1, sy: KN.range[m.id] === 'LOB' ? 1.03 : 1 });   // aiming / winding up
      else if (sa >= 0 && sa < 320 && !S.clip) sfig(h, { anim: 'attack', tick: Math.min(P.len(h, 'attack') - 1, 2 + Math.floor(sa / 45)), x: px - 2 * Math.sin(clamp(sa / 160, 0, 1) * Math.PI), y: py, mode: md });   // the kick of the shot / the throw
      else sfig(h, { anim: pushedNow ? 'walkin' : 'idle', tick: Math.floor(S.g / (pushedNow ? 70 : 110) + i * 3) % 8, x: px, y: py, sx: braced ? 1.04 : 1, sy: braced ? 0.94 : 1, mode: md, bob: bob }); });
  }
  function bossFoe() { for (var i = 0; i < S.foes.length; i++) if (S.foes[i].tier === 'boss') return S.foes[i]; return null; }
  function drawWarden(f, layer) {   // the Warden rig on the full 1280x720 canvas at his feet (fractional positions; shake included)
    if (!W || !W.ready || !f) return; var X0 = OX + (f.x + (f.st === 'atk' ? 0 : f.kb || 0)) * KK, Y0 = OY + 126 * KK;
    if (f.st === 'leave') X0 = OX + f.x * KK;
    if (f.freezeT && S.stop <= 0) f.freezeT = 0; var T = f.freezeT && S.stop > 0 ? f.freezeT : S.g;   // in the hit-stop the rig shows the exact contact frame
    W.draw(V, X0, Y0, T, { layer: layer, white: !f.dead && S.g - f.hitT >= 0 && S.g - f.hitT < 60 });
    V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function drawFoe(f) {
    if (f.tier === 'boss') { if (!f.dead && !(f.st === 'enter' && S.g - f.mt0 < 700)) shadow(f.x + f.kb - f.off - 2, 46, 126); drawWarden(f, 'body'); return; }
    var p = foePose(f), mode = '', ha = S.g - f.hitT, white = false;
    if (f.dead) { if (S.g - f.dead.t < 60) white = true; }   // dying: a white flash, then his death with no tint
    else if (ha >= 0 && ha < 60) white = true;                // a hit: 60 ms pure white,
    else if (ha >= 60 && ha < 150) { p.x += 1.5; p.sx = (p.sx || 1) * 0.94; }   // then 90 ms of recoil (3 px back, 94% wide)
    var outl = null;
    if (f.dead && !white) { mode = ''; outl = null; } if (white) { mode = 'fill:#FFFFFF'; outl = null; }
    if (!f.dead) shadow(f.x + f.kb - f.off - 2, 22, 126 + (f.dy || 0));
    sfig(f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip === undefined ? true : p.flip, sx: p.sx, sy: p.sy, rot: p.rot, mode: mode, outline: outl, bob: p.bob });
  }
  function drawHero() {
    var hp = heroPose(), h = S.hero; shadow(hp.x, 22);
    if (hp.dodge) { var du = (S.g - h.dodgeT) / KN.dodgeMs; sfig(E.hero, { anim: 'idle', tick: 0, x: HX(), y: 126, mode: 'fill:#9AA4B8', alpha: 0.5 * (1 - du) }); }   // the grey after-image where the blow fell
    var ha = S.g - h.hurtT, hm = ha >= 0 && ha < 60 ? 'fill:#FFFFFF' : S.g - h.healT < 200 ? 'tint:#7CFFB0:0.35' : '';
    if (ha >= 60 && ha < 150) { hp.x -= 1.5; hp.sx = (hp.sx || 1) * 0.94; }   // recoil
    sfig(E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, sx: hp.sx, sy: hp.sy, flip: hp.flip, trail: hp.trail || E.TRAIL, mode: hm, bob: hp.bob, outline: h.lastStand && (Math.floor(S.g / 160) & 1) ? '#FFD23C' : h.lastStand ? '#FF9A1F' : null });
  }
  function bounceOut(u) { var n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984375; }
  function drawChest() {   // the boss's reward: a chest drops, bounces, pops open, coins burst out of it
    var c = S.chest; if (!c) return; var a = S.g - c.born; if (a < 0) return; if (a > KN.chestMs) { S.chest = null; return; }
    var u = clamp(a / 420, 0, 1), y = 126 - 80 * (1 - bounceOut(u)), lu = clamp((a - 600) / 180, 0, 1), open = a >= 600, fade = clamp((KN.chestMs - a) / 400, 0, 1), ra = clamp((a - 600) / 1500, 0, 1);
    V.globalAlpha = fade; shadow(c.x, 22);
    atArt(c.x, y, function (X) {
      if (open) { X.fillStyle = 'rgba(255,226,122,' + (0.45 * (1 - ra)).toFixed(2) + ')'; X.fillRect(-7, -70, 14, 56); X.fillRect(-12, -40, 24, 26); X.fillStyle = 'rgba(255,244,200,' + (0.5 * (1 - ra)).toFixed(2) + ')'; X.fillRect(-3, -60, 6, 46); }
      X.fillStyle = COL.ink; X.fillRect(-12, -14, 24, 14); X.fillStyle = '#7A4A22'; X.fillRect(-11, -13, 22, 12); X.fillStyle = '#9A6430'; X.fillRect(-11, -13, 22, 2);
      X.fillStyle = COL.gold; X.fillRect(-11, -8, 22, 2); X.fillRect(-7, -13, 2, 12); X.fillRect(5, -13, 2, 12); X.fillStyle = COL.goldD; X.fillRect(-2, -11, 4, 5);
      if (open) { X.fillStyle = '#FFF4A0'; X.fillRect(-10, -15, 20, 2); var ly = -14 - 10 * eback(lu); X.fillStyle = COL.ink; X.fillRect(-12, ly - 8, 24, 8); X.fillStyle = '#9A6430'; X.fillRect(-11, ly - 7, 22, 6); X.fillStyle = COL.gold; X.fillRect(-11, ly - 2, 22, 1); X.fillRect(-7, ly - 7, 2, 6); X.fillRect(5, ly - 7, 2, 6); }
      else { X.fillStyle = COL.ink; X.fillRect(-12, -21, 24, 8); X.fillStyle = '#9A6430'; X.fillRect(-11, -20, 22, 6); X.fillStyle = COL.gold; X.fillRect(-11, -15, 22, 1); X.fillRect(-7, -20, 2, 6); X.fillRect(5, -20, 2, 6); X.fillRect(-2, -16, 4, 4); }
    }); V.globalAlpha = 1;
  }
  function weather() {
    artT(); var X = V, q, st = S.storm, c = cam();
    if (st > 0.05) { X.fillStyle = 'rgba(170,195,235,' + (0.34 * st).toFixed(2) + ')'; for (q = 0; q < 80; q++) { var rx = c.wx0 + c.lw - ((q * 53 + S.g * 0.16) % (c.lw + 30)), ry = c.wy0 + ((q * 37 + S.g * 0.42) % (c.lh)); X.fillRect(rx, ry, 1, 4); X.fillRect(rx - 1, ry + 4, 1, 2); } }   // rain, low contrast (fractional: moves in 1 px steps)
    S.bolts = S.bolts.filter(function (b) { return S.g - b.born < 170; });
    S.bolts.forEach(function (b) { var ly = c.wy0, lx = b.x + 14; while (ly < 126) { var nx = b.x + (((ly * 7 + b.x) % 9) - 4) * (126 - ly > 12 ? 1 : 0), ny = Math.min(126, ly + 9); X.fillStyle = '#FFF4A0'; X.fillRect(Math.min(lx, nx) - 1, ly, Math.abs(nx - lx) + 3, 2); X.fillRect(nx - 1, ly, 3, ny - ly); X.fillStyle = '#FFFFFF'; X.fillRect(nx, ly, 1, ny - ly); lx = nx; ly = ny; } X.fillStyle = '#FFFFFF'; X.fillRect(b.x - 5, 125, 11, 2); });   // lightning on the deck: only with his slam or a stage change
    var ga = S.g - S.gust; if (ga >= 0 && ga < 600) { X.fillStyle = 'rgba(255,244,216,0.55)'; for (q = 0; q < 12; q++) { var gx = 400 - ga * 0.55 - q * 19 + (q % 3) * 40, gy = 62 + (q * 23) % 60; X.fillRect(gx, gy, 16 + (q % 4) * 5, 1); } }   // his roar pushes a wind across the deck
    V.setTransform(1, 0, 0, 1, 0, 0);
  }
  function txt(s, x, y, size, col, align) {
    V.setTransform(1, 0, 0, 1, 0, 0); V.font = Math.round(size) + "px 'Jersey 25', monospace"; V.textAlign = align || 'center'; V.textBaseline = 'middle';
    V.lineJoin = 'round'; V.lineWidth = Math.max(5, size / 6); V.strokeStyle = '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y);
  }
  function bar(x, y, w, h, u, gu, col, back, edge) {
    V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = '#140C1C'; V.fillRect(x - 3, y - 3, w + 6, h + 6); V.fillStyle = back; V.fillRect(x, y, w, h);
    V.fillStyle = '#FFF4D8'; V.fillRect(x, y, Math.round(w * clamp(gu, 0, 1)), h);
    V.fillStyle = col; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), h); V.fillStyle = edge; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), Math.max(2, Math.round(h / 4)));
  }
  function barGeo(f) { var w = 64, h = 10; if (f.tier === 'fodder') w = 50; if (f.tier === 'elite') { w = 84; h = 12; }
    if (f.tier === 'boss') { w = 130; h = 14; } var cx = sx(f.bx - 2), top = sy(126 - headOf(f)) - 20 - h;
    return { x: Math.round(cx - w / 2), y: Math.round(Math.max(100, top)), w: w, h: h, cx: cx }; }
  function heroBar() { var w = 64; return { x: sx(HX() - 1) - w / 2, y: sy(126 - bbox(E.hero, 'idle', 0, false).top) - 30, w: w, h: 10 }; }
  function overheads() {
    var re = rightEdge() - 6, blink = Math.floor(S.g / 130) & 1, b = S.boss;
    S.foes.forEach(function (f) { if (f.dead || f.st === 'leave' || f.bx > re) return; var g = barGeo(f), low = f.finish, brk = f.tier === 'boss' && low;
      if (f.tier === 'elite') { V.fillStyle = '#FFD23C'; V.fillRect(g.x - 6, g.y - 6, g.w + 12, g.h + 12); V.fillStyle = '#7A3FD0'; V.fillRect(g.x - 4, g.y - 4, g.w + 8, g.h + 8); }   // the elite's plate: gold and violet
      bar(g.x, g.y, g.w, g.h, f.hp / f.max, f.gh / f.max, brk ? (blink ? '#FFD23C' : '#FFF4A0') : low ? (blink ? '#FF9A8A' : '#E8402C') : '#E8402C', '#3A0A12', brk ? '#FFFFFF' : low && blink ? '#FFFFFF' : '#FF8A70');
      if (f.tier === 'boss') { V.fillStyle = '#140C1C'; for (var q = 1; q < KN.bossSegs; q++) V.fillRect(g.x + Math.round(g.w * q / KN.bossSegs) - 2, g.y, 4, g.h); } });
    if (b && b.breakOpen && !S.clip && !b.foe.dead) { var bg = barGeo(b.foe); txt('BREAK', bg.cx, bg.y - 26, 36, blink ? '#FFFFFF' : '#FFD23C'); }
    S.crew.forEach(function (m) { if (m.down) return; var top = sy(m.y - 58) - 24, cw = 50, cx = sx(m.x); bar(Math.round(cx - cw / 2), top, cw, 7, m.hp / m.max, m.hp / m.max, '#4ADE6A', '#123A24', '#B8F07C'); });   // a bar over every head
    var h = S.hero, hb = heroBar();
    bar(hb.x, hb.y, hb.w, hb.h, h.hp / h.max, h.gh / h.max, h.lastStand ? '#FFD23C' : '#4ADE6A', '#123A24', h.lastStand ? '#FFF4A0' : '#B8F07C');
    var ha = S.g - h.healT; if (ha >= 0 && ha < 800) { var x0 = hb.x + Math.round(hb.w * h.healFrom / h.max), x1 = hb.x + Math.round(hb.w * h.healTo / h.max), al = 1 - ha / 800;   // the green tick along his bar
      V.fillStyle = 'rgba(200,255,216,' + al.toFixed(2) + ')'; V.fillRect(x0, hb.y - 2, Math.max(2, x1 - x0), hb.h + 4); V.fillStyle = 'rgba(255,255,255,' + al.toFixed(2) + ')'; V.fillRect(x0 + Math.round((x1 - x0) * eo(ha / 300)) - 1, hb.y - 4, 2, hb.h + 8); }
    if (!S.clip) S.foes.forEach(function (f) { var bt = f.tier === 'boss' && f.st === 'atk' && S.g - f.mt0 < f.c0; if (f.dead || !(f.st === 'wind' || bt)) return; var g = barGeo(f), a = bt ? S.g - f.mt0 : f.age, big = f.tier === 'boss' && f.move === 'slam';   // intent: a small "!" over the ATTACKER's head during his tell
      txt('!', g.cx, g.y - 18 - 4 * eo(a / 120), (big ? 52 : 34) * (a < 90 ? eback(a / 90) : 1), (Math.floor(S.g / 90) & 1) ? '#FF4A3A' : '#FFE0C0'); });
    var hw = S.hword; if (hw) { var a = S.g - hw.born; if (a >= hw.dur) S.hword = null; else if (!(a > hw.dur - 150 && (Math.floor(a / 45) & 1))) { var sc = a < 120 ? eback(a / 120) : 1; txt(hw.s, hb.x + hb.w / 2, Math.max(110, hb.y - 60), 30 * Math.max(0.3, sc), hw.col); } }   // a skill's name, high over him
    var w2 = h.word2; if (w2) { var a2 = S.g - w2.born; if (a2 > 650) h.word2 = null; else txt(w2.s, hb.x + hb.w / 2 - 6 * eo(a2 / 300), hb.y - 20 - 10 * eo(a2 / 650), 22 * (a2 < 100 ? eback(a2 / 100) : 1), w2.col); }   // DODGE, small, above him
  }
  function numbers() {   // born on the body, pops to 130% in 60 ms, settles, rises 28 px over 500 ms, fades in the last 150 ms; a sum-up bumps it again
    S.nums = S.nums.filter(function (n) { return S.g < n.last + 500 && S.g < n.born + 2000; });
    S.nums.forEach(function (n) { var a = S.g - n.born, ba = S.g - n.bump, end = Math.min(n.last + 500, n.born + 2000), al = clamp((end - S.g) / 150, 0, 1);
      var sc = ba < 60 ? 0.6 + 0.7 * eo(ba / 60) : ba < 160 ? 1.3 - 0.3 * eo((ba - 60) / 100) : 1, size = 30 * n.size * sc, rise = 28 * eo(Math.min(a, 500) / 500);
      var x = OX0 + n.px * KK, y = OY0 + n.py * KK - rise; V.globalAlpha = al;
      txt((n.hero || (n.t && !n.t.tier) ? '-' : '') + n.v, clamp(x, 40, 1240), Math.max(104, y), size, n.col);
      if (n.crit) txt('CRIT', clamp(x, 40, 1240), Math.max(104, y) - size * 0.72, 18 * Math.min(1, sc), '#FFE27A');
      V.globalAlpha = 1; });
    var h = S.hero, hn = h.hnum; if (hn) { var ha = S.g - hn.born; if (ha > 900) h.hnum = null; else { var hx = OX0 + HX() * KK, hy = OY0 + (126 - 34) * KK - 34 * eo(ha / 700), hs = ha < 60 ? 0.6 + 0.7 * eo(ha / 60) : ha < 160 ? 1.3 - 0.3 * eo((ha - 60) / 100) : 1;   // +55 rising from his body, green, with small pluses
      V.globalAlpha = clamp((900 - ha) / 150, 0, 1); txt('+' + hn.v, hx, hy, 30 * hs, '#7CFFB0');
      V.fillStyle = '#7CFFB0'; for (var i = 0; i < 7; i++) { var pa = ha - i * 60; if (pa < 0 || pa > 650) continue; var px = sx(HX()) + ((i * 37) % 64) - 32, py = 492 - ((i * 23) % 50) - pa * 0.11; V.globalAlpha = 1 - pa / 650; V.fillRect(px - 4, py - 1, 8, 2); V.fillRect(px - 1, py - 4, 2, 8); } V.globalAlpha = 1; } }
  }
  function render() {
    var so = shakeOff(), bf = bossFoe(); if (bf && W) { var ws = W.shakeNow(S.g); so = [so[0] + ws[0], so[1] + ws[1]]; } OX = OX0 + so[0]; OY = OY0 + so[1]; so0 = so;
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    var inClip = !!(S.clip && S.clip.pre <= 0);
    drawBackdrop(inClip);
    if (!inClip) {
      marks(); drawWarden(bf, 'under'); drawCrew();
      S.foes.slice().reverse().forEach(function (f) { if (f.dead && f.dead.inClip) return; drawFoe(f); });
      drawHero(); drawChest();
      S.waves.forEach(function (w) { atArt(w.x - 12, 126 - 30, function (X) { E.FXT.arc(X, { x: 0, y: 0, r: w.crit ? 18 : 14, a0: -1.15, a1: 1.15, th: w.crit ? 7 : 5, life: 400, col: w.crit ? '#FFD23C' : '#5FD4FF', edge: '#FFFFFF', deep: w.crit ? '#7A1622' : '#2A6FB0' }, 70, 0.2); }); });
      drawAims(); drawShots();
      S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; }); artT(); S.fx.forEach(function (f) { var a = S.g - f.born, fn = E.FXT[f.type]; if (fn) fn(V, f, a, a / f.life, S.g); }); V.setTransform(1, 0, 0, 1, 0, 0);
      drawWarden(bf, 'over');   // his thrown anchor and chain, dust, slashes: over our fighters
    } else {
      S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; });
      if (bf) { drawWarden(bf, 'under'); drawFoe(bf); drawWarden(bf, 'over'); }   // the live Warden stands in the clip's enemy spot (the clip draws no boss); the clip's effects go over him
      var k = S.clip; E.S.t = k.t; E.S.clip = k.c; E.draw(); E.S.clip = null;
      CP.clearRect(0, 0, 256, 144); CP.drawImage(document.getElementById('lab'), 0, 0, 1280, 720, 0, 0, 256, 144); var veil = keyClip(); if (veil) { V.setTransform(1, 0, 0, 1, 0, 0); V.fillStyle = veil; V.fillRect(0, 0, 1280, 720); }   // the clip, read back at 1:1 art px (the engine draws it 5x), pasted at our whole scale
      V.drawImage(cpc, 0, 0, 256, 144, OX + k.dx * KK, OY, 256 * KK, 144 * KK);
      var inC = k.list.map(function (it) { return it.f; });
      S.foes.slice().reverse().forEach(function (f) { if (f === bf || inC.indexOf(f) >= 0 || (f.dead && f.dead.inClip) || f.x - k.dx < 250) return; drawFoe(f); });
      drawCrew();
    }
    weather();
    var fl = S.flash; if (fl) { var fa = S.g - fl.born; if (fa >= fl.ms) S.flash = null; else { V.fillStyle = 'rgba(' + fl.col + ',' + (0.32 * (1 - fa / fl.ms)).toFixed(2) + ')'; V.fillRect(0, 0, 1280, 720); } }
    var ed = S.edge; if (ed) { var ea = S.g - ed.born; if (ea >= 380) S.edge = null; else { var al = ed.a * (1 - ea / 380); for (var q = 0; q < 4; q++) { V.fillStyle = 'rgba(232,40,30,' + (al * (1 - q / 4) * 0.5).toFixed(3) + ')'; var m = 14 + q * 14; V.fillRect(0, 92, m, 424); V.fillRect(1280 - m, 92, m, 424); V.fillRect(0, 92, 1280, m * 0.6); V.fillRect(0, 516 - m * 0.6, 1280, m * 0.6); } } }   // the red edge: how hard he was hit
    if (bf && W && W.greyNow(S.g)) { GREY.getContext('2d').drawImage(view, 0, 0); V.setTransform(1, 0, 0, 1, 0, 0); V.filter = 'saturate(40%)'; V.drawImage(GREY, 0, 0); V.filter = 'none'; }   // DEATH: the freeze drains the world to 40%
    overheads(); numbers();
  }
  var GREY = document.createElement('canvas'); GREY.width = 1280; GREY.height = 720;
  /* the measured rest gap: the captain's front pixel to the nearest enemy's front pixel (idle frames), stage px */
  function measureGap() { var a = alive().filter(function (f) { return f.tier !== 'boss'; }); if (!a.length) return null; var f = a.reduce(function (m, o) { return o.x < m.x ? o : m; });
    var hr = sx(HX()) + bbox(E.hero, 'idle', 0, false).r * KK + KK, fl = sx(f.x) + bbox(f.h, 'idle', 0, true).l * KK; return { gap: fl - hr, heroFront: hr, foeFront: fl, foe: f.id, heroFeet: sx(HX()), foeFeet: sx(f.x) }; }

  /* ------------------------------------------------------------ the contract */
  function state() {
    var h = S.hero, b = S.boss;
    return { t: Math.round(S.g) / 1000, phase: S.phase, sea: S.sea, wave: Math.max(1, S.wave), bossIn: (5 - (Math.max(1, S.wave) % 5)) % 5, best: S.best, coins: S.coins, lv: S.lv, xp: S.xp, xpMax: S.xpMax,
      hero: { hp: Math.round(h.hp), max: h.max, lastStand: !!h.lastStand }, auto: S.auto, speed: S.speed, gap: S.gapName, waveMode: S.waveMode,
      cards: cards.map(function (c) { return { slot: c.slot, name: c.name, word: c.word, key: c.key, charge: c.charge, ready: c.ready, finish: !!c.finish, queued: c.queued, isNew: c.isNew }; }),
      boss: b ? { name: b.name, hp: Math.round(b.foe.hp), max: b.foe.max, segs: KN.bossSegs, seg: b.seg, breakOpen: b.breakOpen } : null,
      goal: S.goal, clip: S.clip && S.clip.card >= 0 ? { card: S.clip.card } : null };
  }
  function setGap(n) { if (!KN.gaps[n]) return false; var cur = gapOff(); S.gap = { from: cur, to: gapOffOf(n), t: S.g }; S.gapName = n; S.gapMoving = true; log('special', 'gap_' + n); return true; }
  var SL = window.SLICE = {
    ready: false, insets: { top: 92, bottom: 204 }, knobs: KN,
    state: state, tap: tap, setGap: setGap,
    setAuto: function (b) { S.auto = !!b; }, setSpeed: function (n) { S.speed = n === 2 ? 2 : 1; }, setWaveMode: function (s) { S.waveMode = s === 'drip' ? 'drip' : 'together'; },
    on: function (n, f) { (LIS[n] = LIS[n] || []).push(f); }, log: function () { return LOG.slice(); },
    secondsLeft: function (i) { var c = cards[i]; return c ? Math.max(0, (1 - c.charge) * c.d.sec) : 0; },
    test: {
      hurt: function (n) { hurtHero(n, {}); },
      secondwind: function () { S.swUsed = false; hurtHero(Math.max(1, S.hero.hp - Math.round(S.hero.max * 0.1)), {}); },
      pushed: function () { S.swUsed = true; S.hero.hp = 0; pushed(); },
      coins: function (n) { coin(n, KN.slots3[0], 126 - 40); }, fast: function (k) { FAST = Math.max(0.1, k); },
      boss: function () { var b = S.boss; return b ? { st: b.foe.st, move: b.foe.move, seg: b.seg, brk: b.breakOpen, hp: b.foe.hp } : null; }, crew: function () { return S.crew.map(function (c) { return { hp: c.hp, down: c.down }; }); }, clipInfo: function () { return S.clip ? { death: S.clip.death, t: S.clip.t, dieT: S.clip.dieT, end: S.clip.end } : null; },
      jump: function (w) { if (S.clip) return false; S.foes = []; S.boss = null; S.atk = null; S.phase = 'fight'; S.wave = Math.max(0, w - 1); S.sea = 1 + Math.floor((w - 1) / 5); S.waveLive = false; S.nextAt = S.g + 1; return true; },
      errors: function () { return ERR.slice(); }, gap: function () { return measureGap(); }, counts: function () { return { heal: S.cnt.heal, dodge: S.cnt.dodge, crit: S.cnt.crit }; },
      gapNow: function (n) { if (!KN.gaps[n]) return null; var to = gapOffOf(n); S.gap = { from: to, to: to, t: S.g - KN.gapMs - 1 }; S.gapName = n; S.gapMoving = true; S.stop = 0; step(0.01); S.gapMoving = false; render(); return measureGap(); },   // a preset at once (pictures only)
      hold: function (b) { S.held = !!b; if (!b) S.solo = null; },   /* while a strip is taken, only its actor starts a move (S.solo) */ held: function () { return S.held; }, holdOn: function (k) { S.holdOn = k; S.held = false; },   // freeze the game the moment a wind-up of that range starts ('MELEE', 'GUN', 'LOB', 'REACH', 'captain', 'crewGUN', 'crewLOB')
      adv: function (ms) { var n = Math.round(ms / (50 / 3)), i; for (i = 0; i < n; i++) step(ms / n); render(); return S.g; },   // step the frozen game by exactly ms (for frame strips)
      rest: function () { var a = alive(); return !S.clip && a.length >= 3 && a.every(function (f) { return f.st === 'idle' && atSlot(f) && f.tier !== 'boss'; }) && !S.gapMoving; },
      calm: function () { var h = S.hero; h.act = null; h.ret = null; h.dodgeT = -9999; h.hurtT = -9999; S.stop = 0; S.hword = null; h.word2 = null; h.hnum = null; S.foes.forEach(function (f) { f.hitT = -9999; f.chain = null; }); S.shots = []; S.waves = []; S.fx = []; S.nums = []; S.crew.forEach(function (c) { c.aim = null; c.shot = -9999; }); S.foes.forEach(function (f) { f.kbT = -9999; f.kb = 0; }); render(); },   // a picture at rest: in-flight shots, sparks and numbers are cleared (positions are the live ones)
      bossNext: function (mv) { if (S.boss) S.boss.force = mv; },   // the Warden's next move (strips only)
      warden: function () { var f = bossFoe(); return { move: W && W.move(S.g), st: f && f.st, x: f ? wX(f) : null, pieces: W ? W.deathPieces() : 0, errors: W ? W.errors() : [] }; },
      bossRest: function () { var b = S.boss; return !!(b && !S.clip && !S.hero.act && !S.hero.ret && b.foe.st === 'idle' && atSlot(b.foe) && b.foe.landed && !S.shots.length && !S.foes.some(function (f) { return f !== b.foe && !f.dead; })); },
      atkState: function () { return S.foes.filter(function (f) { return !f.dead; }).map(function (f) { return { id: f.id, rg: rangeOf(f), st: f.st, age: Math.round(f.age) }; }); }, stats: function () { return { minFight: S.stat.minFight, minBoss: S.stat.minBoss, fps: fps(), frameMax: FT.length ? Math.max.apply(null, FT) : 0 }; },
      resetStats: function () { S.stat = { minFight: 1, minBoss: 1 }; FT = []; }, foes: function () { return S.foes.map(function (f) { return { id: f.id, tier: f.tier, hp: f.hp, max: f.max, x: f.x, st: f.st, dead: !!f.dead, finish: f.finish }; }); }
    }
  };
  function fps() { if (FT.length < 5) return 0; var s = 0; FT.forEach(function (v) { s += v; }); return Math.round(10000 / (s / FT.length)) / 10; }

  /* ------------------------------------------------------------ boot: the fight runs as soon as the sprites exist; no stand-in scene */
  var last = 0;
  function frame(now) {
    var dtR = last ? now - last : 16; last = now; FT.push(dtR); if (FT.length > 600) FT.shift(); dtR = Math.min(120, dtR);
    try { var total = S.held ? 0 : dtR * S.speed * FAST, n = 0; while (total > 0.01 && n++ < 40 && !S.held) { var st = Math.min(33, total); step(st); total -= st; } render(); }
    catch (e) { ERR.push(String(e && e.stack || e)); if (ERR.length <= 3) console.error(e); S.stop = 0; if (S.clip) { try { E.S.clip = null; S.clip = null; } catch (e2) { /* keep running */ } } }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { last = 0; });
  function warm() {
    var jobs = [], ids = [];
    ['fodder', 'regular', 'elite'].forEach(function (t) { KN.tier[t].ids.forEach(function (id) { ids.push(E.foeH(id)); }); }); 
    ids.forEach(function (h) { ['walkin', 'idle', 'hit', 'windup', 'attack', 'stagger'].forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, true]); }); });
    S.crew.forEach(function (m) { var h = E.mateH(m.id); ['idle', 'attack'].forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, false]); }); });
    var i = 0; (function go() { var t0 = performance.now(); try { while (i < jobs.length && performance.now() - t0 < 6) { var j = jobs[i++]; E.spr(j[0], j[1], j[2], j[3], undefined, ''); } } catch (e) { i = jobs.length; } if (i < jobs.length) setTimeout(go, 40); })();
  }
  addEventListener('keydown', function (e) { var n = { '1': 'NEAR', '2': 'MID', '3': 'FAR' }[e.key]; if (n) setGap(n); });   // the gap presets (test control)
  function start() {
    COL = E.COL; E.PAL.slicedawn = DAWN; S.started = true; S.wave = 1;
    if (BOSSONLY) { S.wave = 5; addXp(KN.xpMax0); }   // ?boss=1: straight to the boss wave, with the level a normal run has there (2)
    try { spawnWave(); } catch (e) { ERR.push('spawn: ' + (e && e.stack || e)); console.error(e); } SL.ready = true;
    if (document.fonts && document.fonts.load) { try { document.fonts.load("40px 'Jersey 25'"); } catch (e) { /* the fallback font draws */ } }
    requestAnimationFrame(frame); setTimeout(warm, 300);
  }
  window.PEOPLE.ready(function () { P = window.PEOPLE; try { if (window.M1CAST) window.M1CAST.install(); } catch (e) { ERR.push('m1: ' + e); } E.boot(function () {}); start(); });
})();
