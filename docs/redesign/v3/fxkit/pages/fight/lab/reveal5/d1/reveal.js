/* THE CHEST REVEAL, director D1 THE BLUEPRINT (brief 140, owner entries 153-185). Opus 5.5.
   Builds the five-loop blueprint (docs/atlas/brainstorms/BS-182-1..5) as written: the EYELID black screen, the BLOOD NIGHT MYTHICAL in our
   own style, tap seals, the honest settle, the omens; all seven paths. Every frame is a pure function of (plan, ms).
   window.REVEAL = { ready, play(opts), seek(ms), t(), dur(), state(), beats(), plan(), paths, opts } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round, CH, H;
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var BASE = (document.currentScript && document.currentScript.src || location.href).replace(/[^\/]*$/, '');
  var RAR = RK.RAR, RARN = RK.RARN;
  var CX = 640, GY = 640, CAPX = 214, CAPY = 668;   /* the chest's bottom-centre on the deck; the captain's feet */

  /* ======================================================================= THE SEVEN PATHS (loop 5 section B) as data */
  var PATHS = {
    1: { name: 'REGULAR, all seals hold: COMMON', type: 'REGULAR', seals: [0, 0, 0], grade: 'C' },
    2: { name: 'GOLD, climbs at S2 and S4: RARE', type: 'GOLD', seals: [0, 1, 0, 1], grade: 'B' },
    3: { name: 'DIAMOND, S1-S3 climb, honest settle: EPIC', type: 'DIAMOND', seals: [1, 1, 1, 0], grade: 'A' },
    4: { name: 'GOLD + THUNDERSTRUCK, DOUBLE at S3: LEGENDARY', type: 'GOLD', seals: [1, 1, 2, 0], grade: 'A', event: 'thunder' },
    5: { name: "KRAKEN'S: MYTHICAL", type: 'KRAKEN', seals: [2, 1, 1, 0, 1, 0], grade: 'A' },
    6: { name: "KRAKEN'S, first-ever CALAMITY", type: 'KRAKEN', seals: [2, 1, 1, 0, 1, 1], grade: 'S' },
    7: { name: 'REGULAR to MYTHICAL (the 1-in-10,000 legend)', type: 'REGULAR', seals: [2, 2, 1], grade: 'B' }
  };
  var LUCK = { REGULAR: 1, GOLD: 4, DIAMOND: 20, RUBY: 100, DEEPSEA: 1000, KRAKEN: 10000 };
  var SEALQ = { REGULAR: 0, GOLD: 1, DIAMOND: 2, RUBY: 2, DEEPSEA: 2, KRAKEN: 3 };
  /* forced outcome -> a seal sequence the chest's seals can make (doubles only where needed) */
  function sealsFor(type, rar) {
    var n = CH.SEALS[type], s = [], need = rar, i;
    for (i = 0; i < n; i++) s.push(0);
    for (i = 0; i < n && need > 0; i++) { var d = need > n - i ? 2 : 1; if (need - d < 0) d = need; s[i] = Math.min(2, d); need -= s[i]; }
    for (i = 0; i < n && need > 0; i++) { var add = Math.min(2 - s[i], need); s[i] += add; need -= add; }
    return s;
  }

  /* ======================================================================= THE BUILDER: a path -> a beat sheet */
  var OPT = { path: 1, trophy: 1, tap: 'demo', speed: 1 };
  var TAPS = {};    /* real taps: wait id -> ms */
  function build(o) {
    var type = o.type, seals = o.seals.slice(), gi = H.GL.indexOf(o.grade), fin = seals.reduce(function (a, b) { return a + b; }, 0);
    fin = Math.min(6, fin);
    var kraken = type === 'KRAKEN', D = CH.dims;
    var tl = RK.TL.build(function (b) {
      var tier = 0, luck = 1;
      b.add('CHEST', 'set', { type: type, tier: 0, vis: false });
      b.add('CAM', 'bars', { h: 0, ms: 1 }); b.add('ZONE', 'set', { zone: 'dusk', ms: 1 });
      b.mark('arrive');
      /* ---------------- 1. THE ARRIVAL: each type its own verb */
      arrival(b, type);
      b.mark('luck');
      /* ---------------- 2. THE LUCK PHASE: the counter drops in; the chest type is the first cause */
      b.add('COUNTER', 'enter', {}); b.go(380);
      luck = LUCK[type];
      var top = chestTop(type, 0);
      b.add('COUNTER', 'pop', { value: luck, cause: luck === 1 ? 'x1 ' + CH.NAMES[type] : 'x' + U.fmt(luck) + ' ' + CH.NAMES[type], from: [CX, top] });
      if (luck >= 10000) { b.add('FX', 'ring', { x: 640, y: 150, r: 700, ms: 700, col: '#B4F57A', th: 8, layer: 'screen' }, 250); b.add('CAM', 'shake', { mag: 6, ms: 400 }, 250); }
      b.go(luck === 1 ? 400 : luck >= 10000 ? 1100 : 800);
      if (o.event === 'thunder') luck = thunder(b, luck, type);
      /* ---------------- 3. THE SEALS */
      b.mark('seals');
      b.add('COUNTER', 'dock', { ms: 420 }); b.go(300);
      var n = seals.length, settled = false;
      for (var k = 0; k < n; k++) {
        var d = seals[k], last = k === n - 1, to = Math.min(6, tier + d), fast = kraken && to <= 3 && d > 0;
        /* omens: only when the coming tier is CERTAIN (the ratchet) */
        if (d > 0 && to >= 4 && tier < 4) omen(b, 'gold');
        if (d > 0 && to >= 5 && tier < 5) omen(b, 'red');
        /* the honest false ending: after an EPIC+ result the chest rests; it jolts back ONLY if a climb really comes */
        /* the honest false ending: after an EPIC+ result the chest SETTLES (it looks over); the next charge is identical whatever comes;
           only AT the resolve, if a climb really comes, the chest jolts back to life (symmetric suspense holds, measured in tools/checks.js) */
        if (k > 0) { var ls = b.lastAdded('WORDS', 'stamp'), hold = ls ? (ls.params.tier >= 4 ? 1500 : 900) : 0; b.add('WORDS', 'clear', { ms: 300 }, ls ? Math.max(0, ls.t + hold - b.t) : 0); }   /* held at least 900 ms (1,500 from LEGENDARY) */   /* the last word has been held; it leaves BEFORE the next charge (never depends on the outcome) */
        b.add('SEALS', 'ready', { k: k, prompt: k === 0 || last });
        b.wait('seal' + k, 1200);
        if (to === 6 && d > 0) b.mark('calamitySeal');
        var sm = (fast ? 240 : [260, 300, 360, 420, 500, 580, 620][tier]) + (last ? 200 : 0);
        b.mark('strain' + k);
        b.add('SEALS', 'strain', { k: k, ms: sm }); b.add('CHEST', 'strain', { ms: sm });
        b.add('COUNTER', 'stream', { t1: b.t + sm, thick: luckThick(luck), to: [CX, chestTop(type, tier) + D(type, tier).h * 0.45] });
        b.add('CAM', 'push', { px: 8 + tier * 2, dur: sm });
        b.go(sm);
        b.mark('resolve' + k);
        b.add('CAM', 'push', { px: 0, dur: 200 });
        if (d === 0) {
          b.add('SEALS', 'snap', { k: k, kind: 'exhale' }); b.add('CHEST', 'exhale', {}); b.add('CAM', 'shake', { mag: 2, ms: 120 });
          b.add('IMPACT', 'outline', { col: '#F4ECD8', ms: 100 });
          if (last) { b.add('SEALS', 'fall', {}, 60); b.go(380); }
          else { b.go(tier >= 3 ? 380 : 240); if (tier >= 3 && !settled) { b.add('CHEST', 'settle', {}); settled = true; b.go(380); } }
        } else {
          if (settled) { b.add('CHEST', 'jolt', {}); b.add('CAM', 'shake', { mag: 6, ms: 240, dir: 'v' }); b.add('IMPACT', 'outline', { col: RAR[tier], ms: 200 }); b.go(260); }
          settled = false;
          b.add('SEALS', 'snap', { k: k, kind: d === 2 ? 'double' : 'surge' });
          if (d === 2) { b.add('WORDS', 'sticker', { text: 'DOUBLE!', col: '#FFD23C', dx: 380, dy: -10 }, 120); b.add('IMPACT', 'frame', { a: RAR[tier + 1], b: '#07060E', n: 3 }); b.add('CAM', 'shake', { mag: 8, ms: 300 }); b.add('CHEST', 'tier', { n: tier + 1 }, 33); b.go(140); tier += 1; }
          var from = tier; tier = to;
          if (to === 6) calamity(b, type, last);
          else setPiece(b, type, from, to, fast, last, kraken);
          if (last) { b.add('SEALS', 'fall', {}); b.go(300); }
          else if (to >= 3) { b.add('CHEST', 'settle', {}); settled = true; b.go(380); }
        }
      }
      /* ---------------- 4. THE OPEN and the weapon */
      b.mark('open');
      b.add('COUNTER', 'hide', {}, 0);
      openBlock(b, type, tier);
      /* ---------------- 5. THE TEMPER */
      b.mark('temper');
      temperBlock(b, type, tier, gi);
      /* ---------------- 6. THE END: the hero pose, the card, EQUIP NOW / COLLECT; nothing on a timer */
      b.mark('end');
      b.add('END', 'show', { tier: tier, gi: gi, trophy: !!OPT.trophy });
      b.go(1800);
      b.mark('endHeld');
    }, { waits: TAPS, demoTap: OPT.tap === 'demo' ? 320 : undefined });
    tl.final = fin; tl.type = type; tl.gi = gi; tl.weapon = H.WEAPONS[fin];
    return tl;
  }
  function luckThick(l) { return l >= 10000 ? 6 : l >= 1000 ? 5 : l >= 100 ? 4 : l >= 20 ? 3 : l >= 4 ? 2 : 1; }
  function chestTop(type, n) { return GY - CH.dims(type, n).h; }

  /* ---------------- the arrivals */
  function arrival(b, type) {
    var t0 = b.t;
    b.add('CAM', 'bars', { h: 30, ms: 400 });
    if (type === 'REGULAR') {
      b.add('CHEST', 'fall', { ms: 520, from: -260 }); b.go(520);
      b.add('IMPACT', 'frame', { a: '#5A3A22', b: '#140C1C', n: 2 }); b.add('CAM', 'shake', { mag: 8, ms: 320, dir: 'v' }); b.add('FX', 'dust', { x: CX, y: GY, n: 12 }); b.add('CHEST', 'squash', { ms: 300 });
      b.add('SEALS', 'show', { n: 3, q: 0 }, 60);
      b.go(300); b.add('WORDS', 'banner', { text: CH.NAMES[type], col: '#D8D4E4', y: 688, ms: 1100, size: 44 }); b.go(100);
    } else if (type === 'GOLD') {
      b.add('ZONE', 'fx', { kind: 'skyglow', col: '#FFC440', ms: 1600 });
      b.add('CHEST', 'fall', { ms: 620, from: -300, streak: '#FFD23C' }); b.go(620);
      b.add('IMPACT', 'frame', { a: '#C8860E', b: '#3A1C04', n: 2 }); b.add('CAM', 'shake', { mag: 8, ms: 320, dir: 'v' }); b.add('FX', 'dust', { x: CX, y: GY, n: 12, col: '#FFE08A', col2: '#C8860E' });
      b.add('FX', 'ring', { x: CX, y: GY - 6, r: 420, ms: 520, col: '#FFD23C', th: 6, sy: 0.22 }); b.add('FX', 'coins', { x: CX, y: GY - 90, n: 3, sp: 0.5, life: 1600, seed: 9 }, 60); b.add('CHEST', 'squash', { ms: 300 });
      b.add('SEALS', 'show', { n: 4, q: 1 }, 80);
      b.go(360); b.add('WORDS', 'banner', { text: CH.NAMES[type], col: '#FFD23C', y: 688, ms: 1200, size: 48 }); b.go(200);
    } else if (type === 'DIAMOND') {
      b.add('ZONE', 'fx', { kind: 'skyglow', col: '#A8D8FF', ms: 2200 });
      b.add('CHEST', 'form', { ms: 1500 }); b.add('FX', 'crystals', { x: CX, y: GY, ms: 1500, layer: 'world' }); b.go(1500);
      b.add('IMPACT', 'frame', { a: '#A8D8FF', b: '#12244A', n: 2 }); b.add('FX', 'burst', { x: CX, y: GY - 100, n: 26, cols: ['#F0FAFF', '#A8D8FF', '#6CA8F0'], sp: 0.9, life: 700, seed: 21, s: 8 }); b.add('CAM', 'shake', { mag: 6, ms: 260 });
      b.add('SEALS', 'show', { n: 4, q: 2 }, 80);
      b.go(300); b.add('WORDS', 'banner', { text: CH.NAMES[type], col: '#A8D8FF', y: 688, ms: 1200, size: 50 }); b.go(200);
    } else if (type === 'RUBY') {
      b.add('ZONE', 'fx', { kind: 'halo', col: '#FF4A6A', ms: 2400 });
      b.add('CHEST', 'descend', { ms: 1500, from: -430 }); b.go(1500);
      b.add('FX', 'ring', { x: CX, y: GY - 6, r: 520, ms: 700, col: '#FF4A6A', th: 6, sy: 0.22 }); b.add('FX', 'ring', { x: CX, y: GY - 6, r: 360, ms: 700, col: '#FFD23C', th: 4, sy: 0.22 }, 90); b.add('CAM', 'shake', { mag: 4, ms: 200, dir: 'v' });
      b.add('SEALS', 'show', { n: 5, q: 2 }, 80);
      b.go(300); b.add('WORDS', 'banner', { text: CH.NAMES[type], col: '#FF6A86', y: 688, ms: 1200, size: 50 }); b.go(200);
    } else if (type === 'DEEPSEA') {
      b.add('ZONE', 'fx', { kind: 'spout', ms: 2400 });
      b.add('CHEST', 'spout', { ms: 1900 }); b.go(1900);
      b.add('FX', 'spray', { x: CX, y: GY - 30, ms: 900, n: 40, w: 2.6 }); b.add('CAM', 'shake', { mag: 6, ms: 260, dir: 'v' }); b.add('FX', 'ring', { x: CX, y: GY - 6, r: 560, ms: 800, col: '#8EF0E0', th: 6, sy: 0.2 });
      b.add('SEALS', 'show', { n: 5, q: 2 }, 80);
      b.go(300); b.add('WORDS', 'banner', { text: CH.NAMES[type], col: '#2EC8B0', y: 688, ms: 1200, size: 50 }); b.go(200);
    } else {   /* KRAKEN'S: the delivery (loop 3 question 7) */
      b.add('CAM', 'bars', { h: 60, ms: 600 });
      b.add('ZONE', 'set', { zone: 'night', ms: 600 }); b.add('ZONE', 'fx', { kind: 'calm', ms: 5500 });
      b.add('ACTORS', 'deliver', { ms: 5500, to: [CX, GY] });
      b.add('HERO', 'pose', { anim: 'crouch' }, 1400); b.add('HERO', 'pose', { anim: 'idle' }, 2400);
      b.add('CHEST', 'show', {}, 3900); b.add('CAM', 'shake', { mag: 2, ms: 160, dir: 'v' }, 3900); b.add('FX', 'ring', { x: CX, y: GY - 6, r: 520, ms: 900, col: '#E8DCA8', th: 6, sy: 0.2 }, 3900); b.add('FX', 'spray', { x: CX, y: GY - 10, ms: 800, n: 24, w: 2.8 }, 3900);
      b.add('SEALS', 'show', { n: 6, q: 3 }, 4100);
      b.go(5300);
      b.add('ZONE', 'set', { zone: 'dusk', ms: 600 });
      b.add('WORDS', 'banner', { text: CH.NAMES[type], col: '#DC58A6', y: 688, ms: 1400, size: 56 }); b.add('CAM', 'bars', { h: 30, ms: 500 });
      b.go(300);
    }
    b.add('CAM', 'bars', { h: 0, ms: 500 });
    return b.t - t0;
  }
  /* ---------------- THUNDERSTRUCK (his 157): slow, faster, fastest; the chest becomes a lightning chest */
  function thunder(b, luck, type) {
    b.add('ZONE', 'fx', { kind: 'thunderclouds', ms: 99999 }); b.add('IMPACT', 'flash', { col: '#2A3A6A', a: 0.35, ms: 500 }); b.go(600);
    var mul = [1.5, 2, 2], gaps = [900, 620, 0], top = chestTop(type, 0);
    for (var i = 0; i < 3; i++) {
      b.add('FX', 'bolt', { x0: CX + 40 - i * 30, y0: -10, x1: CX, y1: top + 30, ms: 240, w: 10 + i * 4, col: '#F0F6FF', glow: '#7A9CFF', seed: 50 + i });
      if (i !== 1) b.add('IMPACT', 'frame', { a: '#7A9CFF', b: '#070A1A', n: 1 }); else b.add('IMPACT', 'outline', { col: '#B4C8FF', ms: 160 }); b.add('IMPACT', 'hitstop', { ms: 80 });   /* the flash guard: two full flips per second at most from the storm */ b.add('CAM', 'shake', { mag: 6 + i * 3, ms: 260, dir: 'v' }); b.add('CHEST', 'squash', { ms: 240 });
      b.add('FX', 'burst', { x: CX, y: top + 40, n: 20, cols: ['#F0F6FF', '#7A9CFF', '#B4C8FF'], sp: 0.8, life: 500, seed: 70 + i, s: 6 }, 40);
      luck = R(luck * mul[i]);
      b.add('COUNTER', 'pop', { value: luck, cause: 'x' + mul[i] + ' THUNDERSTRUCK', from: [CX, top + 20] }, 60);
      if (i === 2) b.add('CHEST', 'aura', { kind: 'lightning' }, 60);
      b.go(gaps[i] || 900);
    }
    return luck;
  }
  /* ---------------- omens (the ratchet: params.certain is required, and true here because the result is already rolled) */
  function omen(b, kind) {
    /* each omen is its OWN cut-away shot (a12's lesson: never specks in the deck's sea strip); a hard cut at shot pace, never during an upgrade */
    if (kind === 'gold') { b.add('ZONE', 'world', { kind: 'flyingfish' }); b.add('ACTORS', 'shoal', { kind: 'gold', ms: 1, certain: true }); b.go(1500); b.add('ZONE', 'world', { kind: 'deck' }); b.add('HERO', 'pose', { anim: 'victory' }); b.add('HERO', 'pose', { anim: 'idle' }, 500); b.go(300); }
    else { b.add('ZONE', 'world', { kind: 'underhull' }); b.add('ACTORS', 'shadow', { ms: 1, certain: true }); b.go(1900); b.add('ZONE', 'world', { kind: 'deck' }); b.add('CAM', 'shake', { mag: 6, ms: 500, dir: 'v' }); b.add('HERO', 'pose', { anim: 'crouch' }); b.add('HERO', 'pose', { anim: 'idle' }, 600); b.go(400); }
  }

  /* ======================================================================= THE TIER SET PIECES (loop 3 D-F) */
  function setPiece(b, type, from, to, fast, last, kraken) {
    var t0 = b.t, top = chestTop(type, to), lockY = top + CH.dims(type, to).h * 0.5, col = RAR[to];
    if (to === 1) {   /* UNCOMMON: colour ON the object */
      b.add('CHEST', 'veins', { col: col, ms: 220 }); b.add('CHEST', 'tier', { n: 1 }, 150); b.add('IMPACT', 'outline', { col: col, ms: 160 }, 150);
      b.add('FX', 'burst', { x: CX, y: lockY, n: 16, cols: ['#E0FFE4', '#5CE06A', '#2E9A3E'], sp: 0.55, life: 600, seed: 11, s: 6 }, 200);
      b.add('CHEST', 'squash', { ms: 320 }, 300); b.add('WORDS', 'stamp', { tier: 1 }, fast ? 250 : 400); b.add('COUNTER', 'cheer', {}, 300);
      b.go(fast ? 700 : 1100);
    } else if (to === 2) {   /* RARE: light in the space (the ring wave, the first shake) */
      b.add('CHEST', 'veins', { col: col, ms: 300 }); b.add('IMPACT', 'frame', { a: '#4AA0FF', b: '#081A3A', n: 1 }, fast ? 160 : 300); b.add('CHEST', 'tier', { n: 2 }, fast ? 160 : 300); b.add('IMPACT', 'hitstop', { ms: 80 }, fast ? 160 : 300);
      b.add('CAM', 'shake', { mag: 4, ms: 260 }, fast ? 180 : 320); b.add('FX', 'ring', { x: CX, y: GY - 4, r: 900, ms: 600, col: '#84C0FF', th: 8, sy: 0.22, echo: 1 }, fast ? 190 : 330);
      b.add('FX', 'ring', { x: CX, y: lockY, r: 360, ms: 500, col: '#4AA0FF', th: 6 }, fast ? 190 : 330); b.add('IMPACT', 'flash', { col: '#4AA0FF', a: 0.3, ms: 360 }, fast ? 200 : 340);
      b.add('WORDS', 'stamp', { tier: 2 }, fast ? 300 : 500); b.add('COUNTER', 'cheer', {}, 400);
      b.go(fast ? 820 : 1500);
    } else if (to === 3) {   /* EPIC: gravity and the camera (the first punch-in) */
      var hit = fast ? 360 : 720;
      b.add('FX', 'arcs', { x: CX, y: GY, w: CH.dims(type, 2).w, h: CH.dims(type, 2).h, ms: fast ? 900 : 2200, col: '#B060FF' });
      b.add('FX', 'runes', { x: CX, y: GY - 40, r: 260, ms: fast ? 1000 : 2400, col: '#D0A0FF' });
      b.add('CHEST', 'lift', { dy: -56, ms: fast ? 300 : 500 }, fast ? 60 : 300);
      b.add('IMPACT', 'frame', { a: '#B060FF', b: '#1A0636', n: 2 }, hit); b.add('CHEST', 'tier', { n: 3 }, hit); b.add('IMPACT', 'hitstop', { ms: 120 }, hit);
      b.add('CAM', 'zoom', { z: 1.5, fx: CX, fy: GY - 200 }, hit); b.add('FX', 'speed', { x: 640, y: 380, ms: 520, col: '#D0A0FF', layer: 'screen' }, hit + 40); b.add('CAM', 'shake', { mag: 6, ms: 300 }, hit + 120);
      b.add('WORDS', 'stamp', { tier: 3 }, hit + 200); b.add('COUNTER', 'cheer', {}, hit + 200);
      if (!fast) { b.add('CUTIN', 'panel', { who: 'captain', expr: 'wow', slot: 'right', ms: 760, col: '#B060FF' }, hit + 560); }
      b.add('CAM', 'zoom', { z: 1, fx: CX, fy: GY - 200 }, fast ? hit + 420 : hit + 1300); b.add('IMPACT', 'outline', { col: '#D0A0FF', ms: 140 }, fast ? hit + 420 : hit + 1300);
      b.go(fast ? hit + 600 : hit + 1450);
    } else if (to === 4) { legendary(b, type, top, lockY, kraken); }
    else if (to === 5) { mythical(b, type, top, lockY, last); }
    return b.t - t0;
  }
  /* LEGENDARY: the whole frame and the people. Heavenly: light from ABOVE, the white-gold sunburst, coin rain, the comic page */
  function legendary(b, type, top, lockY, kraken) {
    var t0 = b.t;
    /* reaction first: the captain's face, lit gold from below, before we see the chest go gold */
    b.add('CUTIN', 'panel', { who: 'captain', expr: 'wow', light: 'goldlow', slot: 'big', ms: 640, col: '#FFD23C' });
    b.go(620);
    /* the charge: golden cracks, the camera pushes, the clouds part, god-rays from the top-left, the stream turns gold */
    b.add('CHEST', 'cracks', { col: '#FFD23C', ms: 1000 }); b.add('CAM', 'push', { px: 24, dur: 1000 });
    b.add('ZONE', 'set', { zone: 'gold', ms: 900 }); b.add('ZONE', 'fx', { kind: 'godrays', ms: 4800 }, 200);
    b.add('FX', 'motes', { x: CX, y: lockY, ms: 1100, col: '#FFD23C', n: 24, r: 520 }, 150);
    b.add('COUNTER', 'stream', { t1: b.t + 1000, thick: 5, col: '#FFE06A', to: [CX, lockY] }, 300);
    b.add('CHEST', 'tremble', { ms: 300 }, 900); b.add('IMPACT', 'hitstop', { ms: 260 }, 900);
    b.go(1160);
    /* the hit */
    b.mark('legHit');
    b.add('IMPACT', 'frame', { a: '#F2B01E', b: '#FFE680', n: 2, inv: 1 });   /* never a near-white full frame */ b.add('CHEST', 'tier', { n: 4 }); b.add('CHEST', 'lift', { dy: -70, ms: 300 });
    b.add('CAM', 'push', { px: 0, dur: 120 }); b.add('CAM', 'shake', { mag: 8, ms: 400 }, 60);
    b.add('FX', 'sunburst', { x: CX, y: lockY - 60, ms: 3000, a: '#FFD23C', b: '#FFF0A0', n: 22, core: '#FFFBE0', layer: 'back' }, 80);
    b.add('CAM', 'bars', { h: 44, ms: 260 }, 80);
    b.add('FX', 'coinrain', { ms: 2000, n: 30, layer: 'screen' }, 200);
    b.add('WORDS', 'stamp', { tier: 4 }, 260); b.add('COUNTER', 'glow', { col: '#FFD23C' }, 260); b.add('COUNTER', 'cheer', {}, 300);
    b.add('HERO', 'pose', { anim: 'victory' }, 200);
    b.go(1050);
    /* the comic page (a full cut: the chest has been seen; panels over the turning sunburst) */
    b.add('CUTIN', 'panel', { who: 'captain', expr: 'joy', light: 'goldlow', slot: 'left', ms: 1500, col: '#FFD23C' });
    b.add('CUTIN', 'panel', { who: 'brakka', expr: 'joy', light: 'goldlow', slot: 'right', ms: 1260, col: '#FFD23C' }, 240);
    b.add('CUTIN', 'panel', { who: 'tide', expr: 'wow', light: 'goldlow', slot: 'bottom', ms: 1020, col: '#FFD23C' }, 480);
    b.go(1220);
    /* back: the chest lands in golden light, crowned */
    b.add('CHEST', 'land', { ms: 400 }); b.add('CAM', 'shake', { mag: 3, ms: 160, dir: 'v' }, 380); b.add('FX', 'ring', { x: CX, y: GY - 4, r: 600, ms: 600, col: '#FFD23C', th: 6, sy: 0.22 }, 380);
    b.add('HERO', 'pose', { anim: 'idle' }, 400);
    b.go(520);
    return b.t - t0;
  }
  /* MYTHICAL: nature and the world. Blood night: gold drains, wind turns, storm, a RED MOON, the sea rises, lightning DOWN,
     the ship tilts, the kraken's red eye witnesses, faces in terror lit red from ABOVE, the counter catches fire */
  function mythical(b, type, top, lockY, last) {
    var t0 = b.t;
    b.add('COUNTER', 'glow', { col: null });
    b.add('ZONE', 'set', { zone: 'blood', ms: 900 }); b.add('CHEST', 'eye', { col: '#FF2E63' }, 300);
    b.add('ZONE', 'fx', { kind: 'storm', ms: 99999 }, 300); b.add('ZONE', 'fx', { kind: 'wind', ms: 99999 }, 600);
    b.add('CUTIN', 'panel', { who: 'captain', expr: 'terror', light: 'redtop', slot: 'big', ms: 760, col: '#FF2E63', shake: 3 }, 500);
    b.add('ZONE', 'fx', { kind: 'moon', ms: 99999 }, 1300); b.add('ZONE', 'fx', { kind: 'wall', ms: 99999 }, 1500);
    b.add('COUNTER', 'fire', {}, 1800); b.add('CHEST', 'tremble', { ms: 900 }, 1300); b.add('CAM', 'push', { px: 28, dur: 900 }, 1300);
    b.add('COUNTER', 'stream', { t1: b.t + 2100, thick: 6, col: '#FF8AA0', to: [CX, lockY] }, 1300);
    b.add('IMPACT', 'hitstop', { ms: 220 }, 1850);
    b.go(2070);
    b.mark('mythHit');
    b.add('IMPACT', 'frame', { a: '#FF2E63', b: '#07060E', n: 2, inv: 1 }); b.add('CHEST', 'tier', { n: 5 }); b.add('CAM', 'tilt', { deg: -6 }); b.add('CAM', 'push', { px: 0, dur: 100 });
    b.add('CAM', 'shake', { mag: 12, ms: 700 }, 60); b.add('CHEST', 'lift', { dy: -80, ms: 400 }); b.add('CAM', 'bars', { h: 86, ms: 300 }, 100);
    [[-260, 'a'], [300, 'b'], [40, 'c']].forEach(function (q, i) { b.add('FX', 'bolt', { x0: CX + q[0] + 80, y0: -10, x1: CX + q[0], y1: 380, ms: 300, w: 10, col: '#FFE0E8', glow: '#FF2E63', seed: 90 + i, art: 1 }, 70 + i * 50); });
    b.add('ACTORS', 'eye', { ms: last ? 3600 : 99999, col: 'red' }, 200); b.add('ACTORS', 'arms', { ms: last ? 3600 : 99999 }, 260);
    b.add('WORDS', 'stamp', { tier: 5 }, 380); b.add('CHEST', 'wings', { col: '#FF2E63' }, 400); b.add('ZONE', 'fx', { kind: 'veil', ms: last ? 3400 : 99999 }, 60);
    b.add('HERO', 'pose', { anim: 'crouch' }, 100);
    b.go(900);
    b.add('CUTIN', 'panel', { who: 'captain', expr: 'terror', light: 'redtop', slot: 'left', ms: 1300, col: '#FF2E63', tilt: -4, shake: 4 });
    b.add('CUTIN', 'panel', { who: 'brakka', expr: 'terror', light: 'redtop', slot: 'right', ms: 1100, col: '#FF2E63', tilt: 5, shake: 4 }, 200);
    b.go(1150);
    b.go(last ? 400 : 600);   /* the eye stares at the crowned, winged chest in the storm */
    return b.t - t0;
  }
  /* ======================================================================= THE BLACK SCREEN AND CALAMITY (loop 3 G, option A: the EYELID) */
  function calamity(b, type, last) {
    var t0 = b.t, lockY = R((GY - 80 - CH.dims(type, 5).h * 0.5) / 4) * 4, LX = CX;
    b.add('WORDS', 'clear', { ms: 200 });
    /* the fish FLEE; the sea goes empty and still */
    b.add('ACTORS', 'flee', { ms: 800, certain: true }); b.add('CHEST', 'tremble', { ms: 800 }); b.add('CAM', 'shake', { mag: 5, ms: 800 });
    b.go(800);
    /* THE FREEZE (a01): the world stops, drains to grey in 3 steps; only the lock burns teal; the kraken shuts its eye.
       The counter is dragged to the centre, strains (its REAL number shakes, heats, cracks) and SHATTERS: the luck was too much for this world */
    b.mark('freeze');
    b.add('IMPACT', 'hitstop', { ms: 1100 }); b.add('IMPACT', 'grey', { ms: 1100 }); b.add('CHEST', 'eye', { col: '#19D3C5' }); b.add('ACTORS', 'shut', {});
    b.add('COUNTER', 'big', { ms: 260 }); b.add('COUNTER', 'strain', {}, 200);
    b.go(980);
    b.add('COUNTER', 'shatter', {}); b.add('CAM', 'shake', { mag: 10, ms: 200 });
    b.go(132);   /* four frames later */
    b.mark('blackStart');
    b.add('CAM', 'bars', { h: 360, ms: 150, slam: 1 });
    b.add('WORDS', 'clear', { ms: 1 }, 150); b.add('ZONE', 'fxend', { kinds: ['storm', 'wall', 'moon', 'wind', 'thunderclouds', 'godrays'] }, 150); b.add('ACTORS', 'hush', {}, 150);
    b.freeze(2000);
    b.go(150);
    b.add('TRANS', 'black', { ms: 1250 }); b.add('ZONE', 'world', { kind: 'maelstrom', dx: LX - 667, dy: lockY - 347 }, 600);
    b.add('CAM', 'bars', { h: 0, ms: 1 }, 1240); b.add('CAM', 'tilt', { deg: 0 }, 600);
    b.go(1250);
    /* the quiet lamp, exactly where the lock's light died (a02/a03: one screen point for lock, pixel, eye and chest) */
    b.mark('lamp');
    b.add('TRANS', 'lamp', { ms: 300, col: '#19D3C5', y: lockY }); b.go(300);
    b.add('TRANS', 'line', { ms: 200, col: '#19D3C5', y: lockY }); b.go(200);
    b.mark('eyelid');
    b.add('TRANS', 'eyelid', { ms: 420, col: '#19D3C5', y: lockY }); b.add('CHEST', 'pos', { x: LX, y: lockY + 68, k: 0.5 });
    b.add('ZONE', 'fall', { stage: 0 }); b.go(600);
    /* the fall toward the eye, in stages hidden by foam passing over the lens; each stage a whole pixel size */
    b.add('ZONE', 'fall', { stage: 1 }); b.add('CHEST', 'pos', { x: LX, y: lockY + 68, k: 0.5 }, 60); b.go(800);
    b.add('ZONE', 'fall', { stage: 2 }); b.add('CHEST', 'pos', { x: LX, y: lockY + 102, k: 0.75 }, 60); b.go(800);
    b.add('ZONE', 'fall', { stage: 3 }); b.add('CHEST', 'pos', { x: LX, y: lockY + 136, k: 1 }, 60); b.go(700);
    /* THE ARRIVAL: the eye erupts; cut to a NEW place: the sea STANDS UP. Seen from the side, under the teal-ringed moon, a twisting
       column lifts the chest high above the maelstrom and two colossal waves curl up around it like hands; the ship is a speck below */
    b.mark('calHit');
    b.add('IMPACT', 'frame', { a: '#19D3C5', b: '#0B1026', n: 2, inv: 1 }); b.add('ZONE', 'world', { kind: 'risen' }); b.add('CHEST', 'tier', { n: 6 }); b.add('CHEST', 'pos', { x: 640, y: 420, k: 1 });
    b.add('CAM', 'shake', { mag: 12, ms: 600, dir: 'v' }, 60);
    b.add('WORDS', 'stamp', { tier: 6, y: 108 }, 160);
    b.add('COUNTER', 'reborn', {}, 900);
    b.go(2900);   /* HOLD: the peak of the whole game; the column twists, foam drips, spray hangs, the counter spills into the sea */
    b.mark('erupt');
    b.add('WORDS', 'clear', { ms: 300 }); b.add('COUNTER', 'hide', {}, 200);
    b.add('ZONE', 'world', { kind: 'lower' }); b.go(700);
    b.add('ZONE', 'world', { kind: 'deck' }); b.add('ZONE', 'set', { zone: 'abyss', ms: 1 }); b.add('ZONE', 'fx', { kind: 'tealring', ms: 99999 });
    b.add('CHEST', 'pos', { x: CX, y: GY, k: 0 }); b.add('CHEST', 'fall', { ms: 360, from: -500 });
    b.add('ACTORS', 'hush', {}); b.add('CAM', 'bars', { h: 0, ms: 1 });
    b.go(360);
    b.add('IMPACT', 'frame', { a: '#19D3C5', b: '#0B1026', n: 2 }); b.add('CAM', 'shake', { mag: 10, ms: 400, dir: 'v' }); b.add('FX', 'spray', { x: CX, y: GY - 10, ms: 1000, n: 50, w: 3 }); b.add('FX', 'ring', { x: CX, y: GY - 6, r: 800, ms: 900, col: '#8EF0E0', th: 8, sy: 0.2 }); b.add('CHEST', 'squash', { ms: 300 });
    b.go(700);
    return b.t - t0;
  }
  /* ======================================================================= THE OPEN AND THE WEAPON (loop 3 H) */
  function openBlock(b, type, n) {
    var top = chestTop(type, n), mouth = top + CH.dims(type, n).seam * 0.9, col = RAR[n];
    b.add('ZONE', 'fx', { kind: 'calm', ms: 1 });
    if (n === 5) { b.add('IMPACT', 'outline', { col: '#FF2E63', ms: 120 }); b.add('CAM', 'tilt', { deg: 0 }); b.add('ACTORS', 'hush', {}); b.add('ZONE', 'fxend', { kinds: ['wall', 'wind'], ms: 900 }); }
    if (n === 4) b.add('ZONE', 'fxend', { kinds: ['thunderclouds'], ms: 600 });
    b.add('CAM', 'bars', { h: n >= 4 ? 44 : 0, ms: 300 });
    if (n === 0) {
      b.add('CHEST', 'strain', { ms: 220 }); b.go(220);
      b.add('CHEST', 'open', { ms: 140 }); b.add('FX', 'coins', { x: CX, y: mouth, n: 5, sp: 0.5, life: 1300, seed: 4 }); b.add('FX', 'dust', { x: CX, y: mouth, n: 8, col: '#E4DCCC' }); b.add('CAM', 'shake', { mag: 3, ms: 150 });
      b.add('WEAPON', 'flip', { ms: 560, tier: 0 }, 100);
      b.add('WORDS', 'stamp', { tier: 0, y: 112 }, 260);
      b.go(760);
    } else if (n <= 3) {
      b.add('CHEST', 'strain', { ms: 300 }); b.go(300);
      b.add('CHEST', 'open', { ms: 160, light: col }); b.add('IMPACT', 'frame', { a: col, b: RK.RARD[n], n: 1 }); b.add('FX', 'pillar', { x: CX, y: mouth, ms: 1400, col: col, w: 70 + n * 14, layer: 'back' }); b.add('FX', 'coins', { x: CX, y: mouth, n: 4 + n * 2, sp: 0.62, life: 1500, seed: 5 + n });
      b.add('CAM', 'shake', { mag: 4 + n, ms: 260 });
      b.add('WEAPON', 'rise', { ms: 1300 + n * 150, tier: n, from: [CX, mouth] }, 100);
      b.go(1500 + n * 150);
    } else if (n <= 5) {
      b.add('CHEST', 'strain', { ms: 420 }); b.add('CAM', 'push', { px: 20, dur: 420 }); b.go(420);
      b.add('CAM', 'push', { px: 0, dur: 100 });
      b.add('CHEST', 'open', { ms: 120, light: col, blast: 1 }); b.add('IMPACT', 'frame', { a: col, b: RK.RARD[n], n: 2 }); b.add('CAM', 'shake', { mag: 10, ms: 400 });
      b.add('FX', 'pillar', { x: CX, y: mouth, ms: 2600, col: col, w: 130, layer: 'back' }); b.add('FX', 'coins', { x: CX, y: mouth, n: 14, sp: 0.8, life: 1800, seed: 13 });
      if (n === 5) { for (var i = 0; i < 3; i++) b.add('FX', 'bolt', { x0: CX + (i - 1) * 60, y0: -10, x1: CX, y1: mouth, ms: 260, w: 8, col: '#FFE0E8', glow: '#FF2E63', seed: 140 + i }, 200 + i * 300); }
      b.add('WEAPON', 'rise', { ms: n === 5 ? 2800 : 2500, tier: n, from: [CX, mouth], sil: true }, 120);
      b.go(n === 5 ? 3000 : 2700);
    } else {
      b.add('CHEST', 'strain', { ms: 400 }); b.go(400);
      b.add('CHEST', 'open', { ms: 300, light: '#19D3C5', blast: 1 }); b.add('IMPACT', 'frame', { a: '#19D3C5', b: '#0B1026', n: 2 }); b.add('CAM', 'shake', { mag: 8, ms: 400 });
      b.add('FX', 'spray', { x: CX, y: mouth, ms: 1600, n: 60, w: 1.2 }); b.add('FX', 'whirl', { x: CX, y: mouth - 10, ms: 3600 });
      b.add('WEAPON', 'rise', { ms: 3300, tier: 6, from: [CX, mouth], sil: true, water: true }, 200);
      b.go(3500);
    }
    b.mark('caught');
    /* the name stamps at the catch; the POWER rolls up */
    b.add('CARD', 'name', { tier: n });
    b.go(n >= 4 ? 800 : 500);
  }
  /* ======================================================================= THE TEMPER (his pick v5): its own close-up shot */
  function temperBlock(b, type, n, gi) {
    var grand = n >= 5, t0 = b.t + (grand ? 600 : 320);
    b.add('TEMPER', 'show', { tier: n, gi: gi, grand: grand, t0: t0 });
    b.add('WORDS', 'clear', { ms: 300 });
    var P = H.temperPlan(gi, grand, t0, n);
    b.at(P.tStamp);
    b.add('CAM', 'shake', { mag: [0, 0, 2, 2, 4, 8, 12][gi], ms: 260 });
    if (gi === 6) { b.add('IMPACT', 'outline', { col: '#FFF4D8', ms: 200 }); if (n === 6) b.add('FX', 'ring', { x: 640, y: 420, r: 900, ms: 1200, col: '#8EF0E0', th: 10, sy: 0.3, layer: 'screen' }); }
    b.at(P.end);
  }

  /* ======================================================================= SCENE STATE */
  function chestAt(tl, t) {
    var L = tl.all('CHEST'), s = { type: tl.type, tier: 0, vis: false, x: CX, y: GY, k: 0, dy: 0, sx: 1, sy: 1, open: 0, light: null, aura: null, eye: null, wings: null, alpha: 1, white: null, glowA: 0 };
    var lift = 0, liftFrom = 0, liftT = -1, liftMs = 1;
    for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t) break; var p = b.params, a = t - b.t;
      switch (b.action) {
        case 'set': s.type = p.type; s.tier = p.tier; s.vis = p.vis !== false; break;
        case 'show': s.vis = true; s.dy = 0; break;
        case 'hide': s.vis = false; break;
        case 'tier': s.tier = p.n; if (p.n === 6) { s.wings = null; s.eye = null; } break;
        case 'fall': s.vis = true; s.fall = { t: b.t, ms: p.ms, from: p.from, streak: p.streak }; break;
        case 'descend': s.vis = true; s.desc = { t: b.t, ms: p.ms, from: p.from }; break;
        case 'form': s.vis = true; s.form = { t: b.t, ms: p.ms }; break;
        case 'spout': s.vis = true; s.spout = { t: b.t, ms: p.ms }; break;
        case 'squash': s.squash = { t: b.t, ms: p.ms }; break;
        case 'strain': s.strain = { t: b.t, ms: p.ms }; break;
        case 'tremble': s.trem = { t: b.t, ms: p.ms }; break;
        case 'exhale': s.exh = b.t; break;
        case 'veins': s.veins = { t: b.t, ms: p.ms, col: p.col }; break;
        case 'cracks': s.cracks = { t: b.t, ms: p.ms, col: p.col }; break;
        case 'lift': liftFrom = lift; lift = p.dy; liftT = b.t; liftMs = p.ms; break;
        case 'land': liftFrom = lift; lift = 0; liftT = b.t; liftMs = p.ms; s.cracks = null; break;
        case 'settle': s.settle = b.t; break;
        case 'jolt': s.jolt = b.t; s.settle = null; break;
        case 'open': s.open = { t: b.t, ms: p.ms, light: p.light, blast: p.blast }; break;
        case 'aura': s.aura = p.kind; break;
        case 'eye': s.eye = p.col; break;
        case 'wings': s.wings = { t: b.t, col: p.col }; break;
        case 'pos': s.wings = null; s.eye = null; if (p.k === 0) { s.pos = null; } else s.pos = { x: p.x, y: p.y, k: p.k }; break;
      }
    }
    var lu = liftT < 0 ? 1 : U.clamp((t - liftT) / liftMs, 0, 1); s.lift = U.lerp(liftFrom, lift, lift < liftFrom ? U.eBack(lu, 1.2) : U.eio(lu));
    if (s.lift < 0) s.lift += R(Math.sin(t / 320) * 3);   /* floating: a slow bob */
    if (s.settle && t - s.settle < 2000) s.lift *= 1 - 0.18 * U.eio((t - s.settle) / 600);
    return s;
  }
  function heroAt(tl, t) { var p = tl.last('HERO', 'pose', t); return p ? { anim: p.params.anim, t: p.t } : { anim: 'idle', t: 0 }; }

  /* ======================================================================= DRAWING */
  var V, W, IMG = {}, TL = null, T0 = 0, live = false, seekT = null, AFTER = null, CHOICE = null;
  function zoneFx(tl, t, kind) { var L = tl.all('ZONE', 'fx'), r = null, st = -1; for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t) break; if (b.params.kind === kind) { r = t < b.t + (b.params.ms || 1000) ? { a: t - b.t, ms: b.params.ms || 1000, p: b.params } : null; st = b.t; } }
    if (r) { var E2 = tl.all('ZONE', 'fxend'); for (var j = 0; j < E2.length; j++) { var e = E2[j]; if (e.t > t) break; if (e.t >= st && e.params.kinds.indexOf(kind) >= 0) { var ea = t - e.t, fade = e.params.ms || 1; if (ea >= fade) return null; r.out = ea / fade; } } }
    return r; }
  function worldKind(tl, t) { var w = tl.last('ZONE', 'world', t); return w ? w.params.kind : 'deck'; }
  /* ---------------- the sky extras of each zone */
  var CLOUD = null;
  function clouds() {
    if (CLOUD) return CLOUD; CLOUD = [];
    for (var v = 0; v < 3; v++) { var c = U.canvas(160, 60), g = c.g, rr = U.rng(7 + v * 13);
      for (var k = 0; k < 9; k++) { var cx = 20 + rr() * 120, cy = 30 + (rr() - 0.5) * 20, r = 12 + rr() * 16; for (var y = -r; y <= r; y++) for (var x = -r * 1.6; x <= r * 1.6; x++) if ((x * x) / (r * r * 2.56) + (y * y) / (r * r) <= 1) { g.fillStyle = y < -r * 0.4 ? '#FFFFFF' : y < r * 0.3 ? '#C0C0C0' : '#808080'; g.fillRect(R(cx + x), R(cy + y), 1, 1); } }
      CLOUD.push(c); }
    return CLOUD;
  }
  function cloud(g, v, x, y, k, col, a) { var c = clouds()[v % 3], s = U.sil(c, col); g.save(); g.globalAlpha = a; g.drawImage(c, R(x), R(y), 160 * k, 60 * k); g.globalCompositeOperation = 'source-atop'; g.restore(); g.save(); g.globalAlpha = a * 0.7; g.drawImage(s, R(x), R(y), 160 * k, 60 * k); g.restore(); }
  function skyBack(g, tl, t, cam) {
    var f;
    if ((f = zoneFx(tl, t, 'skyglow'))) { var u = Math.sin(Math.PI * U.clamp(f.a / f.ms, 0, 1)); for (var i = 0; i < 4; i++) { g.fillStyle = U.rgba(f.p.col, 0.16 * u); g.fillRect(0, 0, 1280, 80 + i * 70); } }
    if ((f = zoneFx(tl, t, 'halo'))) { var hu = U.eo(f.a / 500) * (f.a > f.ms - 500 ? (f.ms - f.a) / 500 : 1); U.ring(g, CX, 120, 160 * hu, 8, 0.32, f.p.col, 0.9 * hu); U.ring(g, CX, 120, 130 * hu, 4, 0.32, '#FFD23C', 0.9 * hu); for (var s2 = 0; s2 < 10; s2++) { var an = s2 / 10 * U.PI2 + f.a / 900; U.box(g, CX + Math.cos(an) * 160 * hu - 4, 120 + Math.sin(an) * 52 * hu - 16, 8, 16, U.rgba('#FFD23C', hu), 2); } }
    if ((f = zoneFx(tl, t, 'godrays')) && !RK.ART.has('world', 'golden_rays')) { var gu = U.eo(f.a / 600) * (f.a > f.ms - 600 ? (f.ms - f.a) / 600 : 1);
      for (var r = 0; r < 6; r++) { var x0 = -200 + r * 170 + (f.a / 30) % 60, w = 60 + (r % 3) * 40; g.fillStyle = U.rgba(r % 2 ? '#FFF0B8' : '#FFD23C', 0.14 * gu); g.beginPath(); g.moveTo(x0, -10); g.lineTo(x0 + w, -10); g.lineTo(x0 + w + 520, 720); g.lineTo(x0 + 520, 720); g.closePath(); g.fill(); }
      for (var c = 0; c < 4; c++) { var part = U.eo(f.a / 1400), cx2 = c < 2 ? U.lerp(200 + c * 160, -300 + c * 60, part) : U.lerp(840 + (c - 2) * 160, 1300 + (c - 2) * 80, part); cloud(g, c, cx2, 40 + (c % 2) * 50, 2, '#FFE06A', 0.9); } }
    if ((f = zoneFx(tl, t, 'storm')) && RK.ART.has('world', 'blood_clouds_left')) { var cu2 = U.eo(f.a / 600), off = R((1 - cu2) * 640 / 2) * 2, drift = R(Math.sin(t / 1400) * 4) * 2;
      g.drawImage(RK.ART.canvas('world', 'blood_clouds_left', 0), -off + drift, 0, 1280, 720); g.drawImage(RK.ART.canvas('world', 'blood_clouds_right', 0), off - drift, 0, 1280, 720); f = null; }
    else if ((f = zoneFx(tl, t, 'thunderclouds')) || (f = zoneFx(tl, t, 'storm'))) { var su = U.eo(f.a / 900);
      for (var c2 = 0; c2 < 8; c2++) { var left = c2 % 2 === 0, base = left ? -340 + c2 * 50 : 1280 - c2 * 50 + 40, tgt = left ? -40 + c2 * 70 : 1040 - c2 * 60, x = U.lerp(base, tgt, su) + Math.sin(t / 900 + c2) * 12; cloud(g, c2, x, -20 + (c2 % 3) * 40, 2 + (c2 % 2), f.p.kind === 'storm' ? '#2A0610' : '#141C30', 0.95); } }
    if ((f = zoneFx(tl, t, 'moon')) && RK.ART.has('world', 'blood_moon_48')) { var mfr = RK.ART.frame('world', f.a < 400 ? 'blood_moon_48' : f.a < 780 ? 'blood_moon_72' : 'blood_moon_104', 0); RK.ART.draw(g, mfr, 472, 116 + R(Math.max(0, 1 - f.a / 400) * 40 / 2) * 2, 2); f = null; }
    if (f === null) {} else if ((f = zoneFx(tl, t, 'moon'))) { var mu = U.eo(f.a / 900), mr = R((40 + 30 * U.eo(f.a / 2400)) / 2) * 2, mx = 1000, my = R(U.lerp(200, 110, mu));
      for (var y = -mr; y <= mr; y += 4) for (var x2 = -mr; x2 <= mr; x2 += 4) { var q = (x2 * x2 + y * y) / (mr * mr); if (q > 1) continue; g.fillStyle = q > 0.8 ? '#7A0A24' : (x2 + y < -mr * 0.3 ? '#FF8AA0' : '#E01A50'); if (U.hash(x2 + 99, y + 77) < 0.12 && q < 0.7) g.fillStyle = '#A00E36'; g.fillRect(mx + x2, my + y, 4, 4); }
      U.glow(g, mx, my, mr * 2.4, '#FF2E63', 0.35 * mu); }
    if ((f = zoneFx(tl, t, 'tealring'))) { var tx = 1000, ty = 110; U.disc(g, tx, ty, 34, '#E8FFF9', 0.9); U.ring(g, tx, ty, 54 + Math.sin(t / 500) * 2, 4, 1, '#19D3C5', 0.9); U.ring(g, tx, ty, 64, 2, 1, '#8EF0E0', 0.5); }
    if ((f = zoneFx(tl, t, 'wall')) && RK.ART.has('world', 'blood_wall')) { var wu2 = U.eio(f.a / 900) * (1 - (f.out || 0)), tilt2 = cam && cam.tilt;
      var wfr = wu2 >= 1 && !tilt2 ? RK.ART.canvas('world', 'blood_wall_high_loop', Math.floor(t / 180) % 4) : RK.ART.canvas('world', tilt2 ? 'blood_wall_tilt' : 'blood_wall', Math.min(2, Math.floor(wu2 * 3)));
      if (wfr && wu2 > 0.05) { g.save(); if (f.out) g.globalAlpha = 1 - Math.floor(f.out * 3) / 3; g.drawImage(wfr, 0, R((1 - Math.min(1, wu2 * 3)) * 120 / 2) * 2, 1280, 720); g.restore(); } f = null; }
    if (f === null) {} else if ((f = zoneFx(tl, t, 'wall'))) { var wu = U.eio(f.a / 900) * (1 - (f.out || 0)), wt = U.lerp(320, 150, wu);
      for (var wx = 0; wx < 1280; wx += 8) { var crest = wt + Math.sin(wx / 70 + t / 500) * 18 + Math.sin(wx / 23 - t / 300) * 6; g.fillStyle = '#2A0410'; g.fillRect(wx, R(crest / 4) * 4, 8, 440 - R(crest / 4) * 4); g.fillStyle = '#7A0A24'; g.fillRect(wx, R(crest / 4) * 4, 8, 8); g.fillStyle = '#FF6A86'; if ((wx / 8 + Math.floor(t / 120)) % 5 === 0) g.fillRect(wx, R(crest / 4) * 4 - 4, 8, 4); }
      for (var band = 0; band < 3; band++) { g.fillStyle = U.rgba('#A41C30', 0.35); for (var bx = 0; bx < 1280; bx += 8) g.fillRect(bx, R((wt + 60 + band * 50 + Math.sin(bx / 50 + t / 400 + band) * 10) / 4) * 4, 8, 4); } }
    if ((f = zoneFx(tl, t, 'calm'))) { var cu = Math.min(1, f.a / 600); g.fillStyle = U.rgba('#03050C', 0.5 * cu); g.fillRect(0, 318, 1280, 120); for (var m = 0; m < 9; m++) { var sw = (Math.floor(t / 260) + m) % 3; g.fillStyle = U.rgba('#E8F0FF', (0.45 + 0.25 * (sw === 0)) * cu); g.fillRect(R((1000 - 24 + m * 3 + (sw - 1) * 6) / 2) * 2, 326 + m * 12, R((48 - m * 4) / 2) * 2, 2); } }
    if ((f = zoneFx(tl, t, 'spout'))) { var su2 = f.a / 1900, sx = 980, hgt = su2 < 0.4 ? U.eo(su2 / 0.4) * 300 : su2 < 0.85 ? 300 : 300 * (1 - (su2 - 0.85) / 0.15);
      for (var sy = 0; sy < hgt; sy += 4) { var ww = 40 + Math.sin(sy / 20 + t / 80) * 8; g.fillStyle = sy % 12 < 4 ? '#E8FFF9' : '#8EF0E0'; g.fillRect(R(sx - ww / 2 + Math.sin(sy / 30 + t / 120) * 6), 400 - sy, R(ww), 4); }
      RK.FX.drawOne(g, 'spray', { x: sx, y: 400 - hgt, ms: 600, n: 20, w: 2 }, f.a % 600); }
    if ((f = zoneFx(tl, t, 'dim'))) { var du = Math.sin(Math.PI * f.a / f.ms); g.fillStyle = U.rgba('#05010A', 0.35 * du); g.fillRect(0, 0, 1280, 440); }
  }
  function skyFront(g, tl, t) {
    var f;
    if ((f = zoneFx(tl, t, 'godrays')) && RK.ART.has('world', 'golden_rays')) { var gu = f.a < 300 ? 1 : f.a > f.ms - 400 ? 2 : 0; var rf = RK.ART.canvas('world', 'golden_rays', [0, 1, 2, 1][Math.floor(f.a / 500) % 4]); g.save(); g.globalAlpha = gu === 1 ? 0.5 : gu === 2 ? 0.5 : 1; g.drawImage(rf, 0, 0, 1280, 720); g.restore(); }
    if ((f = zoneFx(tl, t, 'storm'))) { for (var i = 0; i < 70; i++) { var x = (U.hash(i, 1) * 1400 + t * 0.9) % 1400 - 60, y = (U.hash(i, 2) * 760 + t * 1.4 * (0.8 + U.hash(i, 3) * 0.4)) % 760 - 20; g.fillStyle = U.rgba('#FFB0C0', 0.35); g.fillRect(R(x / 2) * 2, R(y / 2) * 2, 2, 14); } }
    if ((f = zoneFx(tl, t, 'wind'))) { for (var j = 0; j < 10; j++) { var wx = (U.hash(j, 5) * 1600 - t * 1.6) % 1600; if (wx < 0) wx += 1600; wx -= 160; g.fillStyle = U.rgba('#FFE0E8', 0.4); g.fillRect(R(wx), 120 + j * 52, 120, 2); } }
  }
  /* ---------------- the maelstrom seen from ABOVE (placeholder until world/maelstrom lands): navy ocean, rotating spiral arms of teal and foam,
     bioluminescent sparks swimming along the arms, the tiny ship at the edge, the chest's light in the eye; 'stage' = how far we have fallen */
  function maelstrom(g, tl, t, wp) {
    var mdx = R((wp.dx || 0) / 2) * 2, mdy = R((wp.dy || 0) / 2) * 2;
    var F = tl.all('ZONE', 'fall'), stage = 0, sT = 0; for (var i = 0; i < F.length; i++) if (F[i].t <= t) { stage = F[i].params.stage; sT = F[i].t; }
    var S = [1, 1.7, 2.8, 4.2][stage], cx = 640, cy = 380, rot = t / 1400 * (1 + stage * 0.35);
    var art = RK.ART.has('world', 'maelstrom_base');
    g.fillStyle = '#0B1026'; g.fillRect(0, 0, 1280, 720);
    if (art) {
      if (stage === 0) { g.drawImage(RK.ART.canvas('world', 'maelstrom_base', 0), mdx, mdy, 1280, 720);
        [['maelstrom_ring3', 4], ['maelstrom_ring2', 6], ['maelstrom_ring1', 10], ['maelstrom_ring0', 16]].forEach(function (q) { g.drawImage(RK.ART.canvas('world', q[0], Math.floor(t * q[1] / 1000) % 12), mdx, mdy, 1280, 720); });
        var sh = RK.ART.frame('world', 'maelstrom_ship', 6); if (sh) RK.ART.draw(g, sh, 300 + mdx, 590 + mdy, 2); }
      else g.drawImage(RK.ART.canvas('world', 'maelstrom_fall' + stage, Math.floor(t * (8 + stage * 2) / 1000) % 8), mdx, mdy, 1280, 720);
    }
    else {
      for (var ring = 0; ring < 9; ring++) { var r0 = (60 + ring * 70) * S; if (r0 > 1500) break; g.fillStyle = ring % 2 ? '#0E1836' : '#101E40'; g.beginPath(); g.ellipse(cx, cy, r0, r0 * 0.62, 0, 0, U.PI2); g.fill(); }
      for (var arm = 0; arm < 5; arm++) for (var s = 0; s < 120; s++) {
        var u = s / 120, rr = (18 + u * 640) * S, an = rot + arm * U.PI2 / 5 + u * 5.2, x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.62;
        if (x < -40 || x > 1320 || y < -40 || y > 760) continue;
        var w = R((4 + u * 14) * Math.min(2, S * 0.6) / 4) * 4 + 4; g.fillStyle = s % 9 === 0 ? '#E8FFF9' : (u < 0.15 ? '#8EF0E0' : '#19D3C5'); g.fillRect(R(x / 4) * 4, R(y / 4) * 4, w, 4);
        if (s % 5 === 0) { g.fillStyle = '#E8FFF9'; g.fillRect(R(x / 4) * 4 + 4, R(y / 4) * 4 - 4, 4, 4); }
      }
      for (var p = 0; p < 40; p++) { var pu = ((t / 3000) + p / 40) % 1, pr = (40 + (1 - pu) * 600) * S, pa = rot * 1.6 + p * 2.4 + pu * 5, px = cx + Math.cos(pa) * pr, py = cy + Math.sin(pa) * pr * 0.62; if (px > 0 && px < 1280 && py > 0 && py < 720) U.box(g, px, py, 4, 4, U.rgba('#8EF0E0', 0.9), 4); }
      /* the dark funnel at the centre and the tiny ship at the edge */
      g.fillStyle = '#03050C'; g.beginPath(); g.ellipse(cx, cy, 46 * S, 28 * S, 0, 0, U.PI2); g.fill(); U.ring(g, cx, cy, 50 * S, 4, 0.6, '#E8FFF9', 0.9);
      if (stage < 2) { var sa = rot * 0.5 + 2.2, sr = 560 * S, sx = cx + Math.cos(sa) * sr, sy = cy + Math.sin(sa) * sr * 0.62; if (sx > -20 && sx < 1300 && sy > -20 && sy < 740) { U.box(g, sx - 12, sy - 4, 24, 8, '#3A2418', 4); U.box(g, sx - 2, sy - 16, 4, 12, '#2A1A10', 2); U.box(g, sx - 8, sy - 14, 10, 8, '#E8E0D0', 2); } }
    }
    /* foam passes over the view at each stage change: it hides the step in scale */
    var fa = t - sT; if (fa >= 0 && fa < 300 && stage > 0) {   /* foam rushes over the lens and hides the step in scale */
      var u3 = fa / 300; for (var band = 0; band < 7; band++) { var by = R((band * 120 - 60 + Math.sin(band * 1.7) * 30) / 4) * 4, bx = U.lerp(1400, -1400, U.eio(u3)) + band * 90 * (band % 2 ? 1 : -1);
        for (var x4 = 0; x4 < 1500; x4 += 8) { var hh = 34 + Math.sin((x4 + band * 37) / 26) * 14 + Math.sin(x4 / 9 + band) * 4; U.box(g, bx + x4, by - hh / 2, 8, hh, band % 2 ? '#E8FFF9' : '#8EF0E0', 4); U.box(g, bx + x4, by + hh / 2 - 4, 8, 4, '#19D3C5', 4); } } }
    U.glow(g, cx + mdx, cy - 10 + mdy, 60 * Math.min(2, S), '#E8FFF9', 0.5);
  }
  /* THE CALAMITY ARRIVAL, a new place: the sea stands up (side view, night, the teal-ringed moon; a twisting column lifts the chest;
     two colossal waves curl up around it like hands; the ship a speck at the foot; spray hangs). lower = the hands set it down */
  /* LEGENDARY's omen: a gold shoal of flying fish leaps across a huge setting sun, in silhouette */
  function flyingFish(g, tl, t, a) {
    var sky = RK.ART.canvas('world', 'golden_sky', 0); if (sky) g.drawImage(sky, 0, -120, 1280, 720); else { g.fillStyle = '#E08A2A'; g.fillRect(0, 0, 1280, 720); }
    g.fillStyle = 'rgba(42,14,6,0.25)'; g.fillRect(0, 0, 1280, 720);
    var sx = 640, sy = 330; for (var k = 0; k < 4; k++) U.disc(g, sx, sy, 260 - k * 40, ['#FFB838', '#FFD23C', '#FFE680', '#FFF6C8'][k], 1);
    g.fillStyle = '#3A1606'; g.fillRect(0, 560, 1280, 160); for (var w = 0; w < 14; w++) { var off = (a * 0.05 + w * 70) % 1280; U.box(g, off, 566 + (w % 4) * 34, 60, 4, w % 2 ? '#FFD23C' : '#A44A18', 4); }
    for (var i = 0; i < 16; i++) { var st = U.hash(i, 3) * 700, u = (a - st) / 1000; if (u < 0 || u > 1) continue; var x0 = -120 + U.hash(i, 4) * 300, x1 = 1000 + U.hash(i, 5) * 400, x = U.lerp(x0, x1, u), y = 600 - Math.sin(Math.PI * u) * (330 + U.hash(i, 6) * 160), slope = Math.cos(Math.PI * u);
      var fr = RK.ART.frame('creatures', 'fish_gold_leap', slope > 0.35 ? 0 : slope < -0.35 ? 2 : 1); if (fr) { var sil = U.sil(fr.img, '#2A0E06'); g.save(); g.imageSmoothingEnabled = false; g.drawImage(sil, fr.sx, fr.sy, fr.w, fr.h, R((x - fr.ax * 4) / 4) * 4, R((y - fr.ay * 4) / 4) * 4, fr.w * 4, fr.h * 4); g.restore(); }
      if ((i + Math.floor(a / 80)) % 3 === 0) U.box(g, x - 30, y + 10, 4, 4, '#FFF6B0', 4); }
  }
  /* MYTHICAL's omen: UNDER OUR OWN HULL. The red shoal balls up in fear, the kraken's shadow (wider than the screen) glides beneath,
     and two red eyes open in the dark at us. A true promise: MYTHICAL follows. */
  function underHull(g, tl, t, a) {
    var bands = ['#0A1A30', '#071226', '#050C1A', '#030710', '#020408']; for (var i = 0; i < 5; i++) { g.fillStyle = bands[i]; g.fillRect(0, i * 144, 1280, 144); }
    for (var r2 = 0; r2 < 6; r2++) { g.fillStyle = 'rgba(140,200,230,0.07)'; var x0 = 120 + r2 * 210 + Math.sin(a / 700 + r2) * 20; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + 60, 0); g.lineTo(x0 + 220, 720); g.lineTo(x0 + 120, 720); g.closePath(); g.fill(); }
    /* our hull's belly across the top: planks, the keel */
    g.fillStyle = '#140A06'; g.beginPath(); g.moveTo(-20, 0); g.lineTo(1300, 0); g.lineTo(1300, 90); g.quadraticCurveTo(640, 230, -20, 90); g.closePath(); g.fill();
    for (var p = 0; p < 5; p++) { g.strokeStyle = p % 2 ? '#2A160C' : '#20100A'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, 20 + p * 16); g.quadraticCurveTo(640, 150 + p * 16, 1300, 20 + p * 16); g.stroke(); }
    U.box(g, 600, 168, 80, 24, '#0A0402', 4);
    /* the red shoal balls up, tighter and faster as the shadow passes */
    var fear = U.clamp(a / 1200, 0, 1), cx = 640, cy = 330;
    for (var f = 0; f < 34; f++) { var ring = 50 + (f % 4) * 34 - fear * 30, an = f * 2.4 + a / (420 - fear * 220) * (f % 2 ? 1 : -1), x = cx + Math.cos(an) * ring * 1.6, y = cy + Math.sin(an) * ring * 0.8 + (a > 1450 ? (a - 1450) * 0.6 * (f % 3 - 1) : 0);
      var fr = RK.ART.frame('creatures', 'fish_red_swim', Math.floor(a / 80 + f)); if (fr) RK.ART.draw(g, fr, R(x / 4) * 4, R(y / 4) * 4, 4, Math.sin(an) * (f % 2 ? 1 : -1) < 0); }
    /* the shadow, wider than the screen, glides beneath */
    var sh = RK.ART.frame('creatures', 'kraken_shadow', Math.floor(a / 160)); if (sh) { var sx = U.lerp(1900, 400, U.clamp(a / 1700, 0, 1)); RK.ART.draw(g, sh, R(sx / 4) * 4, 600, 4); }
    /* two red eyes open in the dark */
    if (a > 1150) { var op = U.eo((a - 1150) / 260); [[470, 610], [790, 610]].forEach(function (e) { var ry = 18 * op; for (var yy = -ry; yy <= ry; yy += 4) for (var xx = -44; xx <= 44; xx += 4) { var q = xx * xx / 1936 + yy * yy / (ry * ry + 0.1); if (q > 1) continue; g.fillStyle = Math.abs(xx) < 6 ? '#05010A' : q > 0.6 ? '#A00E36' : '#FF2E63'; g.fillRect(e[0] + xx, e[1] + yy, 4, 4); } U.glow(g, e[0], e[1], 70, '#FF2E63', 0.25 * op); }); }
  }
  var RZ = null;
  function risen(g, tl, t, b, lower) {
    /* drawn on ONE 320x180 art canvas and scaled 4x once: the whole shot shares the chest's pixel size */
    if (!RZ) RZ = U.canvas(320, 180); var c = RZ.g, a = t - b.t, dn = lower ? U.ei(a / 700) * 200 : 0, i, x, y;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    var sky = ['#04060F', '#060A1A', '#091028', '#0C1636']; for (i = 0; i < 4; i++) { c.fillStyle = sky[i]; c.fillRect(0, i * 38, 320, 38); }
    for (i = 0; i < 60; i++) { c.fillStyle = (Math.floor(t / 280) + i) % 9 === 0 ? '#E8FFF9' : '#5A6A98'; c.fillRect(R(U.hash(i, 1) * 320), R(U.hash(i, 2) * 130), 1, 1); }
    /* the moon with its teal ring */
    var mx = 160, my = 74 + dn * 0.08; c.fillStyle = 'rgba(25,211,197,0.14)'; c.beginPath(); c.arc(mx, my, 76, 0, 7); c.fill(); c.fillStyle = 'rgba(25,211,197,0.14)'; c.beginPath(); c.arc(mx, my, 66, 0, 7); c.fill();
    c.fillStyle = '#E8FFF9'; c.beginPath(); c.arc(mx, my, 56, 0, 7); c.fill(); c.fillStyle = '#C8F4EC'; c.beginPath(); c.arc(mx + 6, my + 6, 50, 0, 7); c.fill(); c.fillStyle = '#A8E4DA'; [[-30, -20, 7], [24, -30, 5], [30, 22, 8], [-36, 26, 5]].forEach(function (q) { c.fillRect(mx + q[0], my + q[1], q[2], q[2] - 2); }); c.fillStyle = '#B8E8E0'; c.fillRect(mx - 8, my - 6, 4, 3); c.fillRect(mx + 4, my + 4, 3, 3); c.fillRect(mx + 2, my - 11, 2, 2);
    c.strokeStyle = '#19D3C5'; c.lineWidth = 1; c.beginPath(); c.arc(mx, my, 61 + (Math.floor(t / 400) % 2), 0, 7); c.stroke();
    c.translate(0, -R(dn));
    /* the sea far below, its foam lines drifting, the maelstrom's rim side-on */
    c.fillStyle = '#0B1026'; c.fillRect(0, 150, 320, 240);
    for (i = 0; i < 7; i++) { var off = (t * (0.006 + i * 0.004)) % 24; c.fillStyle = i < 2 ? '#19D3C5' : '#123A50'; for (x = -24; x < 330; x += 24) c.fillRect(R(x + off + (i % 2) * 12), 152 + i * 4, 8, 1); }
    for (i = 0; i < 48; i++) { var an = i / 48 * 6.283 + t / 800; c.fillStyle = Math.sin(an) > 0 ? '#E8FFF9' : '#19D3C5'; c.fillRect(R(160 + Math.cos(an) * 132), R(152 + Math.sin(an) * 6), 4, 1); }
    /* the ship, a speck at the foot: the scale is the emotion */
    c.fillStyle = '#02030A'; c.fillRect(34, 146, 12, 3); c.fillRect(38, 136, 1, 10); c.fillRect(42, 139, 1, 7); c.fillStyle = '#1A2244'; c.fillRect(35, 138, 3, 4); c.fillRect(39, 140, 3, 3);
    /* THE HANDS: two colossal waves rise out of the sea and curl over the chest, frozen mid-curl, foam claws at the lips */
    [-1, 1].forEach(function (sd) {
      var X = function (v) { return 160 + sd * (160 - v); };   /* v measured from the left edge for the left wave; mirrored for the right */
      var outer = [[-14, 180], [-8, 128], [6, 92], [30, 62], [58, 44], [86, 40], [108, 48], [120, 60], [124, 74]], inner = [[116, 72], [108, 62], [94, 56], [78, 60], [62, 76], [52, 100], [48, 138], [54, 180]];
      c.fillStyle = '#0A3A4E'; c.beginPath(); outer.concat(inner).forEach(function (p, j) { var px = X(p[0]), py = p[1]; if (j) c.lineTo(px, py); else c.moveTo(px, py); }); c.closePath(); c.fill();
      /* bands of water flowing up the body (animated), then the light side */
      c.save(); c.clip();
      for (var k = 0; k < 9; k++) { var ph = ((t / 900) + k / 9) % 1; c.strokeStyle = k % 3 === 0 ? '#2AB8B0' : '#0E5A68'; c.lineWidth = 1; c.beginPath();
        for (var s = 0; s <= 20; s++) { var u = s / 20, ox = U.lerp(outer[0][0] + 8, 120, u) + Math.sin(u * 3 + k) * 4 - k * 5 + ph * 10, oy = U.lerp(180, 40 + k * 4, Math.pow(u, 0.8)) - Math.sin(Math.PI * u) * 12 + ph * 6; if (s) c.lineTo(X(ox), oy); else c.moveTo(X(ox), oy); } c.stroke(); }
      /* the lit back of the wave: hard bands stepping in from the outer edge (clipped to the body) */
      [[16, '#0E5A6A'], [10, '#11808A'], [6, '#19B8B0'], [2, '#8EF0E0']].forEach(function (q) { c.strokeStyle = q[1]; c.lineWidth = q[0]; c.beginPath(); outer.forEach(function (p, j) { if (j) c.lineTo(X(p[0]), p[1]); else c.moveTo(X(p[0]), p[1]); }); c.stroke(); });
      c.restore();
      /* the hollow of the curl */
      c.fillStyle = '#02101C'; c.beginPath(); [[118, 64], [104, 58], [86, 62], [74, 76], [92, 70], [110, 70]].forEach(function (p, j) { if (j) c.lineTo(X(p[0]), p[1]); else c.moveTo(X(p[0]), p[1]); }); c.closePath(); c.fill();
      /* the foam crest along the top, with claw fingers at the lip */
      c.fillStyle = '#E8FFF9'; for (var q = 3; q < outer.length - 1; q++) { var p0 = outer[q], p1 = outer[q + 1]; for (var w = 0; w <= 6; w++) { var uu = w / 6, fx = U.lerp(p0[0], p1[0], uu), fy = U.lerp(p0[1], p1[1], uu); c.fillRect(R(X(fx)) - 1, R(fy) - 1 + ((w + q + Math.floor(t / 200)) % 3 === 0 ? -1 : 0), 3, 2); } }
      for (var f = 0; f < 4; f++) { var bx = X(120 - f * 7), by = 66 + f * 3; c.fillStyle = '#E8FFF9'; c.fillRect(R(bx), by, 2, 3 + f); c.fillRect(R(bx + sd * 1), by + 3 + f, 2, 2); c.fillStyle = '#8EF0E0'; c.fillRect(R(bx - sd * 2), by + 1, 1, 2 + f); }
      for (var d = 0; d < 5; d++) { var dy2 = ((t / 6 + d * 37) % 90); c.fillStyle = '#8EF0E0'; c.fillRect(R(X(116 - d * 9)), R(70 + dy2), 1, 2); }
    });
    /* the column: the maelstrom's water twisting UP under the chest */
    for (y = 106; y < 152; y++) { var u3 = (y - 106) / 46, w2 = U.lerp(34, 58, u3) + Math.sin(y / 5 + t / 90) * 1.5, cx2 = 160 + Math.sin(y / 11 - t / 260) * 3, phs = Math.floor((y + t * 0.06 + (cx2 - 160)) / 3) % 4;
      c.fillStyle = '#04101C'; c.fillRect(R(cx2 - w2 / 2) - 1, y, R(w2) + 2, 1); c.fillStyle = ['#19D3C5', '#0E8A8C', '#E8FFF9', '#0C6C7C'][phs]; c.fillRect(R(cx2 - w2 / 2), y, R(w2), 1);
      c.fillStyle = '#0A4A56'; c.fillRect(R(cx2 + w2 / 2) - 4, y, 4, 1); }
    /* spray hanging in the air */
    for (i = 0; i < 40; i++) { var an2 = U.hash(i, 5) * 6.283, rr = 34 + U.hash(i, 6) * 70, px = 160 + Math.cos(an2) * rr, py = 78 + Math.sin(an2) * rr * 0.55 + Math.sin(t / 900 + i); c.fillStyle = i % 3 ? '#E8FFF9' : '#19D3C5'; c.fillRect(R(px), R(py), i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(RZ, 0, 0, 1280, 720);
    U.glow(g, 640, 330 - dn * 4, 180, '#19D3C5', 0.28);
    var cs2 = chestAt(tl, t); CH.draw(g, cs2.type, cs2.tier, 640, 428 + R(Math.sin(t / 500) * 2) * 2 - R(dn) * 4, {});
  }
  function columnView(g, tl, t, b) {   /* the eruption: a column of water carries the chest up into the night sky */
    var a = t - b.t, u = a / 1600; g.fillStyle = '#05081A'; g.fillRect(0, 0, 1280, 720);
    for (var i = 0; i < 60; i++) { var y = ((U.hash(i, 1) * 720) + a * 1.8) % 720; U.box(g, U.hash(i, 2) * 1280, y, 4, 4, '#E8F0FF', 2); }
    var top = U.lerp(720, 140, U.eo(u)); for (var y2 = top; y2 < 720; y2 += 4) { var w = 140 + Math.sin(y2 / 20 + a / 60) * 14; g.fillStyle = (y2 / 4) % 5 < 2 ? '#E8FFF9' : (y2 / 4) % 5 < 4 ? '#8EF0E0' : '#19D3C5'; g.fillRect(R((640 - w / 2 + Math.sin(y2 / 40 + a / 90) * 10) / 4) * 4, R(y2), R(w / 4) * 4, 4); }
    RK.FX.drawOne(g, 'spray', { x: 640, y: top, ms: 800, n: 30, w: 2.4 }, a % 800);
    return top;
  }
  /* ---------------- the chest with all its states */
  function drawChest(g, tl, t, cs, sealsToo) {
    var T = cs.type, n = cs.tier, d = CH.dims(T, n), x = cs.x, y = cs.y, k = null, sx = 1, sy = 1, dx = 0, dy = cs.lift, a;
    if (cs.pos) { x = cs.pos.x; y = cs.pos.y; k = CH.K[T] * cs.pos.k; }
    if (cs.fall && t - cs.fall.t < cs.fall.ms) { var fu = (t - cs.fall.t) / cs.fall.ms; dy += U.lerp(cs.fall.from - (GY - d.h), 0, U.ei(fu)) - 0;
      if (cs.fall.streak) for (var s = 1; s < 6; s++) { var sy2 = y + dy - d.h / 2 - s * 40; U.box(g, x - 26 + s * 4, sy2 - 20, 52 - s * 8, 30, U.rgba(cs.fall.streak, 0.5 - s * 0.08), 2); } }
    if (cs.desc && t - cs.desc.t < cs.desc.ms) dy += cs.desc.from * (1 - U.eio((t - cs.desc.t) / cs.desc.ms));
    if (cs.spout && t - cs.spout.t < cs.spout.ms) { var su = (t - cs.spout.t) / cs.spout.ms; if (su < 0.45) return null; var arc = U.eio((su - 0.45) / 0.55); x = U.lerp(980, CX, arc); dy += U.lerp(-330, 0, arc) - Math.sin(Math.PI * arc) * 80; }
    if (cs.squash && (a = t - cs.squash.t) < cs.squash.ms) { var q = a / cs.squash.ms; if (q < 0.3) { sx = 1.12; sy = 0.86; } else if (q < 0.6) { sx = 0.94; sy = 1.08; } else { sx = 1.02; sy = 0.98; } }
    if (cs.strain && (a = t - cs.strain.t) < cs.strain.ms) { var m = 1 + 2 * a / cs.strain.ms; dx += R((U.hash(Math.floor(t / 33), 61) - 0.5) * m) * 4; dy += (Math.floor(a / 66) % 2) * -4; }   /* the strain: whole-pixel shakes (no scaling, the pixel grid holds) */
    if (cs.trem && (a = t - cs.trem.t) < cs.trem.ms) { dx += R((U.hash(Math.floor(t / 33), 71) - 0.5) * 6) * 2; }
    if (cs.jolt !== undefined && (a = t - cs.jolt) < 300) dy -= 30 * Math.sin(Math.PI * a / 300);
    if (cs.form && (a = t - cs.form.t) < cs.form.ms) { var st = Math.floor(a / cs.form.ms * 4); if (st === 0) return null; g.save(); g.globalAlpha = st / 4; CH.draw(g, T, n, x + dx, y + dy, { k: k, white: st < 3 ? '#A8D8FF' : null }); g.restore(); return { x0: x - d.w / 2, y0: y + dy - d.h, w: d.w, h: d.h }; }
    /* light behind: the tier glow, wings, aura */
    var lightA = 0; if (n >= 2) lightA = (0.18 + n * 0.04) * (Math.floor(t / 420) % 2 ? 1 : 0.78); if (cs.settle && t - cs.settle < 99999) lightA *= 0.55;
    var cy = y + dy - d.h * 0.5;
    if (cs.wings) { var wa = U.eo((t - cs.wings.t) / 500); for (var side = -1; side <= 1; side += 2) for (var f = 0; f < 5; f++) { var an = -Math.PI / 2 + side * (0.6 + f * 0.28), len = (220 + f * 30) * wa, w2 = 0.09; g.fillStyle = U.rgba(f % 2 ? '#FF8AA0' : '#FF2E63', 0.55); g.beginPath(); g.moveTo(x, cy - 20); g.lineTo(x + Math.cos(an - w2) * len, cy - 20 + Math.sin(an - w2) * len); g.lineTo(x + Math.cos(an + w2) * len, cy - 20 + Math.sin(an + w2) * len); g.closePath(); g.fill(); } }
    if (lightA > 0 && !cs.pos) U.glow(g, x, cy, d.w * 0.75, RAR[n], lightA);
    if (cs.pos) U.glow(g, x, cy, d.w * 0.9, '#19D3C5', 0.5);
    var op = 0, ol = null; if (cs.open) { op = U.clamp((t - cs.open.t) / cs.open.ms, 0, 1); ol = cs.open.light; if (cs.open.blast) op = Math.min(1.8, (t - cs.open.t) / cs.open.ms); }
    var box = CH.draw(g, T, n, x + dx, y + dy, { k: k, sx: sx, sy: sy, open: op, light: ol });
    /* the lock gem as the chest's EYE: it glints in the charge, turns red at MYTHICAL */
    var gx = x + dx, gy = y + dy - d.h * 0.5;
    if (cs.eye && !op) { U.box(g, gx - 10, gy - 6, 20, 12, U.rgba(cs.eye, 0.85), 2); U.box(g, gx - 2, gy - 6, 4, 12, '#07060E', 2); }
    if (cs.veins && (a = t - cs.veins.t) < cs.veins.ms + 260) { var vu = U.clamp(a / cs.veins.ms, 0, 1), fade = a > cs.veins.ms ? 1 - (a - cs.veins.ms) / 260 : 1; g.save(); g.beginPath(); g.rect(box.x0, box.y0, box.w * vu, box.h); g.clip(); g.globalAlpha = 0.6 * fade; CH.draw(g, T, n, x + dx, y + dy, { k: k, sx: sx, sy: sy, white: cs.veins.col }); g.restore(); }
    if (cs.cracks && (a = t - cs.cracks.t) >= 0) { var cu = U.clamp(a / cs.cracks.ms, 0, 1), nC = 7; for (var c = 0; c < nC; c++) { var px = box.x0 + box.w * (0.15 + 0.7 * U.hash(c, 3)), py = box.y0 + box.h * (0.2 + 0.6 * U.hash(c, 4)), L = 8 * cu; for (var s2 = 0; s2 < L; s2++) { var nx = px + (U.hash(c, s2) - 0.5) * 18, ny = py + (U.hash(c, s2 + 9) - 0.5) * 18; U.pline(g, px, py, nx, ny, 4, cs.cracks.col); px = nx; py = ny; } } }
    if (cs.exh !== undefined && (a = t - cs.exh) < 500) { for (var e = 0; e < 8; e++) { var ea = a / 500, ex = box.x0 + box.w * (e + 0.5) / 8, ey = box.y0 + box.h * 0.45 - ea * 40; U.box(g, ex - 4, ey, 8, 8, U.rgba(RAR[n], 0.6 * (1 - ea)), 2); } }
    if (cs.aura === 'lightning') { var ph = Math.floor(t / 90); for (var ar = 0; ar < 3; ar++) { if (U.hash(ph, ar) < 0.45) continue; var ax = box.x0 + U.hash(ph, ar + 4) * box.w, ay = box.y0 + U.hash(ph, ar + 7) * box.h * 0.6, px2 = ax, py2 = ay; for (var s3 = 0; s3 < 4; s3++) { var nx2 = px2 + (U.hash(ph, s3 + ar * 5) - 0.5) * 40, ny2 = py2 + 14; U.pline(g, px2, py2, nx2, ny2, 4, s3 % 2 ? '#F0F6FF' : '#7A9CFF'); px2 = nx2; py2 = ny2; } } }
    if (sealsToo) RK.SEALS.draw(g, tl, t, { x0: box.x0, y0: box.y0, w: box.w, h: box.h, k: k || CH.K[T] }, RAR[Math.min(6, n + 1)]);
    return box;
  }
  /* ---------------- the captain (and his bust for placeholder cut-ins) */
  function drawCaptain(g, tl, t, sil) {
    var hp = heroAt(tl, t), an = hp.anim, len = H.plen(an), tk = an === 'idle' ? Math.floor(t / 110) % len : Math.min(len - 1, Math.floor((t - hp.t) / 100));
    H.cap(g, an, tk, CAPX, CAPY, 4, sil);
  }
  var BUSTS = {};
  function bust(g, who, expr, x, y, h, light) {
    var P = window.PEOPLE; if (!P || !P.loaded) return; var hnd = BUSTS[who] || (BUSTS[who] = who === 'captain' ? E().hero : P.crewmate(who));
    var k = Math.max(4, R(h / 28 / 2) * 2 - 0), sz = 28 * k; P.draw(g, hnd, R(x - sz / 2), R(y - sz + k * 3), { size: 'bust', k: k });
    /* placeholder expression marks (the artists' busts replace all of this) */
    if (expr === 'wow' || expr === 'joy') { for (var s = 0; s < 3; s++) U.box(g, x - sz * 0.42 + s * sz * 0.38, y - sz * 0.92 + (s % 2) * 16, 12, 12, '#FFF6B0', 4); }
    if (expr === 'terror') { U.box(g, x + sz * 0.34, y - sz * 0.8, 10, 18, '#A8D8FF', 2); U.box(g, x - sz * 0.42, y - sz * 0.7, 8, 14, '#A8D8FF', 2); }
  }
  function E() { return window.DJ; }
  /* ---------------- the weapon in flight (open -> hand) */
  function weaponFlight(g, tl, t) {
    var L = tl.all('WEAPON'), b = null; for (var i = 0; i < L.length; i++) if (L[i].t <= t) b = L[i]; if (!b) return null;
    var p = b.params, a = t - b.t, wid = tl.weapon.id, n = p.tier, hand = H.grip('victory', H.plen('victory') - 1), hx = CAPX + hand.dx * 4, hy = CAPY + hand.dy * 4;
    if (a >= p.ms) return { caught: true };
    if (b.action === 'flip') { var u = a / p.ms, x = U.lerp(CX, hx, U.eio(u)), y = U.lerp(GY - 140, hy - 40, u) - Math.sin(Math.PI * u) * 180; H.weapon(g, wid, R(u * 4) * 90, x, y, 4, { held: true }); return { flying: true }; }
    /* rise: up in the beam (silhouette first for LEGENDARY+), hold, ignite, plunge into the raised hand */
    var up = p.ms * 0.45, hold = p.ms * 0.25, fx = p.from[0], fy = p.from[1], topY = n >= 4 ? 170 : 260, ang, x2, y2, silc = null, aura = null;
    if (a < up) { var uu = U.eo(a / up); x2 = fx; y2 = U.lerp(fy, topY, uu); ang = n >= 4 ? 0 : R(a / 120) * 45; silc = p.sil ? '#07060E' : null; }
    else if (a < up + hold) { x2 = fx; y2 = topY + Math.sin((a - up) / 120) * 4; ang = 0; silc = p.sil && a < up + hold * 0.45 ? '#07060E' : null; if (p.sil && a >= up + hold * 0.45 && a < up + hold * 0.45 + 90) aura = ['#FFFFFF', RAR[n]]; else if (n >= 4) aura = [RAR[n]]; }
    else { var pu = U.ei((a - up - hold) / (p.ms - up - hold)); x2 = U.lerp(fx, hx, pu); y2 = U.lerp(topY, hy - 60, pu); ang = U.lerp(0, 0, pu); aura = n >= 2 ? [RAR[n]] : null; }
    if (p.water && a < up + hold) { for (var r = 0; r < 3; r++) U.ring(g, x2, y2, 60 + r * 22 + Math.sin(a / 140 + r) * 6, 6, 0.35, r % 2 ? '#8EF0E0' : '#E8FFF9', 0.85);
      if (a > up * 0.6) { var wa = U.clamp((a - up * 0.6) / 500, 0, 1); g.save(); g.globalAlpha = 0.45 * wa; H.weapon(g, wid, 0, x2, y2 - 40, 8, { held: true, sil: '#8EF0E0' }); g.restore(); } }
    if (n >= 4 && a < up + hold) U.glow(g, x2, y2, 120, RAR[n], 0.35);
    H.weapon(g, wid, ang, x2, y2, 4, { held: true, sil: silc, aura: aura });
    return { flying: true };
  }
  /* ---------------- THE TEMPER shot and THE END */
  function temperShot(g, tl, t, b) {
    var p = b.params, P = H.temperPlan(p.gi, p.grand, p.t0, p.tier), n = p.tier, wid = tl.weapon.id;
    var bg = n === 6 ? ['#06101E', '#0B1026', '#0E2A3C'] : n === 5 ? ['#12040A', '#2A0612', '#420816'] : n === 4 ? ['#2A1006', '#5E2410', '#A44A18'] : ['#140C1C', '#1E1830', '#2A2440'];
    for (var i = 0; i < 3; i++) { g.fillStyle = bg[i]; g.fillRect(0, i * 240, 1280, 240); }
    var a = t - b.t; U.glow(g, 640, 330, 520, RAR[n], 0.22);
    if (n >= 5) RK.FX.drawOne(g, 'rays', { x: 640, y: 330, ms: 99999, col: RAR[n], n: 14, len: 900 }, a);
    if (n === 6) { U.disc(g, 1040, 120, 40, '#E8FFF9', 0.9); U.ring(g, 1040, 120, 60, 4, 1, '#19D3C5', 0.9); }
    /* the captain holds it up to the light at the left, small; the blade fills the frame */
    H.cap(g, 'idle', Math.floor(t / 110) % H.plen('idle'), 150, 690, 4);
    var info = H.temperDraw(g, P, t, wid, 300, 330, 600, { spark: RAR[n], dark: false });
    /* the weapon's name and rarity at the top, the seal, the power */
    U.text(g, tl.weapon.n, 44, U.ST.cream, 640, 64, 'c');
    U.text(g, RARN[n], 30, RK.WORDS.style(n), 640, 112, 'c');
    if (t >= P.tStamp - 180) H.seal(g, P.gi, U.clamp(info.sx(P.gi), 520, 1100), 196, t, P.tStamp, 4);
    var pw = H.power(n, t >= P.tStamp ? P.gi : Math.max(0, Math.floor(H.temperAt(P, t))));
    U.text(g, 'POWER', 30, U.ST.grey, 760, 540, 'c');
    U.text(g, U.fmt(pw), 96, U.ST.cream, 760, 600, 'c', 1, 1, 1, t > P.tStamp && t < P.tStamp + 500 ? (t - P.tStamp) / 500 : null);
    /* the crew peek in from the edges at A and S after MYTHICAL+ (the world holds its breath) */
  }
  var BTN = { eq: { x: 690, y: 586, w: 330, h: 96 }, co: { x: 1044, y: 598, w: 196, h: 72 } };
  function endShot(g, tl, t, b) {
    var p = b.params, n = p.tier, gi = p.gi, a = t - b.t, wid = tl.weapon.id;
    var zn = n === 6 ? 'abyss' : n === 5 ? 'blood' : n === 4 ? 'gold' : 'dusk', z = { from: zn, to: zn, step: 3 };
    ['sky', 'ship', 'us', 'deck'].forEach(function (L) { RK.ZONE.layer(g, L, z, 0, 0, 0); });
    g.fillStyle = 'rgba(8,6,14,0.42)'; g.fillRect(0, 0, 1280, 720);
    if (n === 4 && RK.ART.has('world', 'golden_rays')) { g.save(); g.globalAlpha = 0.6; g.drawImage(RK.ART.canvas('world', 'golden_rays', [0, 1, 2, 1][Math.floor(a / 600) % 4]), 0, 0, 1280, 720); g.restore(); }
    g.fillStyle = 'rgba(8,6,14,0.55)'; g.fillRect(560, 0, 720, 720);
    /* the hero pose: big, the weapon raised, the tier's light behind; it breathes until you choose */
    var rot = a / 4000; for (var r = 0; r < 16; r++) U.wedge(g, 330, 330, rot + r * U.PI2 / 16, rot + (r + 0.45) * U.PI2 / 16, 0, 900, U.rgba(RAR[n], n >= 4 ? 0.16 : 0.09));
    U.glow(g, 330, 400, 300, RAR[n], 0.3);
    var vk = H.plen('victory') - 1, tk = a < 600 ? Math.min(vk, Math.floor(a / 100)) : vk;
    g.save(); var bob = R(Math.sin(a / 600) * 2) * 2; g.translate(0, bob);
    var o = { aura: n >= 2 ? [RAR[n]] : null, behind: true, k: 5 }; H.hold(g, wid, 'victory', tk, 330, 690, o); g.restore();
    if (n === 6) { U.disc(g, 1100, 90, 34, '#E8FFF9', 0.9); U.ring(g, 1100, 90, 54, 4, 1, '#19D3C5', 0.9); }
    for (var s = 0; s < 14; s++) { var ph = ((a / 2400) + s / 14) % 1; U.px(g, 120 + U.hash(s, 3) * 420, 700 - ph * 600, 4, U.rgba(RAR[n], 1 - ph)); }
    /* the card builds beside him */
    var cx = 900, k1 = U.eo((a - 200) / 300), k2 = U.eo((a - 450) / 300), k3 = U.eo((a - 700) / 300);
    U.text(g, RARN[n], 56, RK.WORDS.style(n), cx, 70 - (1 - k1) * 30, 'c', 1, 1, k1);
    U.text(g, tl.weapon.n, 52, U.ST.cream, cx, 136, 'c', 1, 1, k1);
    if (p.trophy && n >= 3 && a > 500) { var N = H.oneIn(n, gi), ru = U.clamp((a - 500) / 1100, 0, 1), shown = R(Math.pow(N, U.eo(ru))), land = a - 1600, bump = land > 0 && land < 240 ? -10 * Math.sin(Math.PI * land / 240) : 0;
      U.text(g, '1 in ' + U.fmt(Math.max(1, shown)), 40, { fill: [[0, '#FFFFFF'], [0.5, '#FFF4DA']], o: 3, line: '#140C1C', sh: 2, line2: RAR[n] }, cx, 188 + bump, 'c', 1, 1, U.eo((a - 500) / 200)); }
    if (a > 450) H.seal(g, gi, 690, 300, t, b.t + 650, 3);
    U.text(g, 'POWER', 30, U.ST.grey, 960, 260, 'c', 1, 1, k2);
    var pw = H.power(n, gi), pr = U.clamp((a - 500) / 900, 0, 1), pshow = R(pw * U.eo(pr) / 10) * 10, pl = a - 1400, pb = pl > 0 && pl < 240 ? -12 * Math.sin(Math.PI * pl / 240) : 0;
    U.text(g, U.fmt(pshow), 128, U.ST.cream, 960, 350 + pb, 'c', 1, 1, k2);
    var vs = R((pw / H.YOURS - 1) * 100);
    if (a > 1500) U.text(g, (vs >= 0 ? '+' : '-') + U.fmt(Math.abs(vs)) + '% vs yours', 44, vs >= 0 ? U.ST.up : U.ST.grey, 960, 440, 'c', 1, 1, U.eo((a - 1500) / 300));
    /* EQUIP NOW (big, glowing) and COLLECT (smaller) */
    if (a > 900) { var bu = U.eo((a - 900) / 300), pulse = Math.floor(a / 500) % 2;
      var e = BTN.eq; U.box(g, e.x - 6, e.y - 6 + (1 - bu) * 40, e.w + 12, e.h + 12, '#07060E', 2); U.box(g, e.x, e.y + (1 - bu) * 40, e.w, e.h, pulse ? '#6AF07A' : '#5CE06A', 2); U.box(g, e.x, e.y + e.h - 10 + (1 - bu) * 40, e.w, 10, '#2E9A3E', 2); U.box(g, e.x, e.y + (1 - bu) * 40, e.w, 8, '#B8FFB8', 2);
      U.text(g, 'EQUIP NOW', 56, { fill: [[0, '#FFFFFF']], o: 4, line: '#0B2414', sh: 3 }, e.x + e.w / 2, e.y + e.h / 2 + (1 - bu) * 40, 'c');
      var c = BTN.co; U.box(g, c.x - 6, c.y - 6 + (1 - bu) * 40, c.w + 12, c.h + 12, '#07060E', 2); U.box(g, c.x, c.y + (1 - bu) * 40, c.w, c.h, '#2A2440', 2); U.box(g, c.x, c.y + (1 - bu) * 40, c.w, 6, '#4A4468', 2);
      U.text(g, 'COLLECT', 40, U.ST.creamS, c.x + c.w / 2, c.y + c.h / 2 + (1 - bu) * 40, 'c'); }
  }
  function choiceShot(g, t) {   /* after EQUIP NOW / COLLECT: back to the deck; the afterglow stays */
    var c = CHOICE, a = t - c.t;
    drawWorldBase(g, { all: function () { return []; }, last: function () { return null; }, spans: function () { return []; } }, t);
    return a;
  }
  /* the plain deck (for after the choice) */
  function drawWorldBase(g, tl, t) {
    var z = { from: 'dusk', to: 'dusk', step: 3 };
    if (AFTER && AFTER.tier === 6) z = { from: 'abyss', to: 'abyss', step: 3 };
    RK.ZONE.layer(g, 'sky', z, 0, 0, 0); RK.AFTERGLOW.draw(g, t, 'sky'); RK.ZONE.layer(g, 'ship', z, 0, 0, 0); RK.ZONE.layer(g, 'us', z, 0, 0, 0); RK.ZONE.layer(g, 'deck', z, 0, 0, 0); RK.AFTERGLOW.draw(g, t, 'deck');
  }

  /* ======================================================================= THE FRAME */
  function frame(t) {
    var g = V, tl = TL; g.imageSmoothingEnabled = false;
    if (CHOICE) { drawChoice(g, t); return; }
    var wt = RK.TL.warp(tl, t);
    var temper = tl.last('TEMPER', 'show', t), end = tl.last('END', 'show', t);
    if (end) { endShot(g, tl, t, end); overlays(g, tl, t, true); return; }
    if (temper) { temperShot(g, tl, t, temper); overlays(g, tl, t, true); return; }
    var cam = RK.CAM.at(tl, t), imp = RK.IMPACT.at(tl, t), wk = worldKind(tl, t), cs = chestAt(tl, wt);
    var Wg = W.g; Wg.imageSmoothingEnabled = false;
    if (imp.frame) {   /* the two-tone impact frame: subjects in tone b on tone a */
      Wg.fillStyle = imp.frame.a; Wg.fillRect(0, 0, 1280, 720);
      if (wk === 'deck') drawCaptain(Wg, tl, wt, imp.frame.b);
      if (cs.vis) { var d0 = CH.dims(cs.type, cs.tier), x0 = cs.pos ? cs.pos.x : cs.x, y0 = cs.pos ? cs.pos.y : cs.y + cs.lift; CH.draw(Wg, cs.type, cs.tier, x0, y0, { white: imp.frame.b, k: cs.pos ? CH.K[cs.type] * cs.pos.k : null }); }
      RK.CAM.blit(g, W, cam);
    } else {
      if (wk === 'maelstrom') { maelstrom(Wg, tl, wt, tl.last('ZONE', 'world', t).params); if (cs.vis) drawChest(Wg, tl, wt, cs, false); RK.FX.draw(Wg, tl, wt, 'world'); }
      else if (wk === 'flyingfish' || wk === 'underhull') { var wb3 = tl.last('ZONE', 'world', t); (wk === 'flyingfish' ? flyingFish : underHull)(Wg, tl, wt, t - wb3.t); }
      else if (wk === 'risen' || wk === 'lower') { var wb2 = tl.last('ZONE', 'world', t); risen(Wg, tl, wt, wb2, wk === 'lower'); }
      else {
        var z = RK.ZONE.at(tl, t), px = cam.push, tilt = cam.tilt ? 1 : 0;
        RK.ZONE.layer(Wg, 'sky', z, tilt, 0, px * 0.6);
        skyBack(Wg, tl, wt, cam);
        if (AFTER) RK.AFTERGLOW.draw(Wg, t, 'sky');
        if (!tl.last('ACTORS', 'hush', t) || tl.last('ACTORS', 'hush', t).t < (tl.last('ACTORS', 'eye', t) || { t: -1 }).t) RK.ACTORS.draw(Wg, tl, wt, 'sea', { chest: function (x, y) { CH.draw(Wg, cs.type, 0, x, y, {}); } });
        RK.ZONE.layer(Wg, 'ship', z, tilt, -px * 0.4, px * 0.3);
        RK.ZONE.layer(Wg, 'us', z, tilt, -px * 1.2, 0);
        RK.ZONE.layer(Wg, 'deck', z, tilt, 0, 0);
        var vf = zoneFx(tl, wt, 'veil'); if (vf) { var vu = Math.min(3, Math.floor(vf.a / 90) + 1) / 3 * (vf.a > vf.ms - 600 ? (vf.ms - vf.a) / 600 : 1); Wg.fillStyle = U.rgba('#0A0006', 0.5 * vu); Wg.fillRect(0, 0, 1280, 720); RK.ACTORS.draw(Wg, tl, wt, 'eyeonly'); }
        var dl = RK.ACTORS.draw(Wg, tl, wt, 'deliver', { chest: function (x, y) { CH.draw(Wg, cs.type, 0, x, y, {}); } });
        RK.FX.draw(Wg, tl, wt, 'back');
        var wb = tl.last('WEAPON', null, wt);
        if (wb && wt - wb.t >= wb.params.ms) { var vk = H.plen('victory') - 1, ca = wt - wb.t - wb.params.ms; H.hold(Wg, tl.weapon.id, 'victory', Math.min(vk, Math.floor(ca / 90)), CAPX, CAPY, { behind: true, aura: tl.final >= 2 ? [RAR[tl.final]] : null });
          if (ca < 400) { RK.FX.drawOne(Wg, 'ring', { x: CAPX, y: CAPY - 4, r: 260, ms: 400, col: RAR[tl.final], th: 6, sy: 0.25 }, ca); } }
        else drawCaptain(Wg, tl, wt);
        if (cs.vis) drawChest(Wg, tl, wt, cs, true);
        RK.FX.draw(Wg, tl, wt, 'world');
        weaponFlight(Wg, tl, wt);
        if (!tl.last('ACTORS', 'hush', t) || tl.last('ACTORS', 'hush', t).t < (tl.last('ACTORS', 'arms', t) || { t: -1 }).t) RK.ACTORS.draw(Wg, tl, wt, 'front');
        skyFront(Wg, tl, wt);
        drawFx2(Wg, tl, wt);
      }
      RK.CAM.blit(g, W, cam);
      if (imp.flash) { g.fillStyle = U.rgba(imp.flash.col, imp.flash.a); g.fillRect(0, 0, 1280, 720); }
      var gr = tl.last('IMPACT', 'grey', t); if (gr && t - gr.t < gr.params.ms) { var gs = Math.min(3, Math.floor((t - gr.t) / 100) + 1); g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,' + (gs / 3).toFixed(2) + ')'; g.fillRect(0, 0, 1280, 720); g.restore();
        if (cs.vis) { var lp = RK.CAM.toScreen(cam, CX, GY + cs.lift - CH.dims(cs.type, cs.tier).h * 0.5); U.glow(g, lp[0], lp[1], 60, '#19D3C5', 0.7); U.box(g, lp[0] - 12, lp[1] - 12, 24, 24, '#19D3C5', 4); U.box(g, lp[0] - 4, lp[1] - 8, 8, 8, '#E8FFF9', 4); } }
      if (imp.outline && cs.vis) { var p = RK.CAM.toScreen(cam, CX, GY); g.save(); g.globalAlpha = imp.outline.a; var dd = CH.dims(cs.type, cs.tier); U.ring(g, p[0], p[1] - dd.h / 2 * cam.z, dd.w * 0.62 * cam.z, 6, 0.85, imp.outline.col, 1); g.restore(); }
    }
    overlays(g, tl, t, false, cam, cs, wk === 'flyingfish' || wk === 'underhull');
  }
  function drawFx2(g, tl, t) {   /* crystals (DIAMOND arrival) and the CALAMITY whirlpool: special FX kept in the director */
    var L = tl.all('FX', 'crystals'); L.forEach(function (b) { var a = t - b.t, ms = b.params.ms; if (a < 0 || a > ms + 300) return; var n = 12;
      for (var i = 0; i < n; i++) { var an = i / n * Math.PI, x = b.params.x + Math.cos(an) * 220 * (i % 2 ? 1 : 0.8) * -1, gh = U.clamp((a - i * 60) / 500, 0, 1) * (60 + (i % 3) * 40) * (a > ms ? 1 - (a - ms) / 300 : 1); if (gh <= 0) continue;
        g.fillStyle = '#12244A'; g.beginPath(); g.moveTo(x - 18, b.params.y); g.lineTo(x, b.params.y - gh - 8); g.lineTo(x + 18, b.params.y); g.fill(); g.fillStyle = i % 2 ? '#A8D8FF' : '#6CA8F0'; g.beginPath(); g.moveTo(x - 12, b.params.y); g.lineTo(x, b.params.y - gh); g.lineTo(x + 12, b.params.y); g.fill(); g.fillStyle = '#F0FAFF'; g.fillRect(R(x - 4), R(b.params.y - gh * 0.8), 4, R(gh * 0.5)); } });
    tl.all('FX', 'whirl').forEach(function (b) { var a = t - b.t, ms = b.params.ms; if (a < 0 || a > ms) return; var u = Math.min(1, a / 400) * (a > ms - 400 ? (ms - a) / 400 : 1);
      for (var r = 0; r < 4; r++) for (var s = 0; s < 24; s++) { var an = s / 24 * U.PI2 + a / (200 + r * 80), rr = (40 + r * 34) * u; U.box(g, b.params.x + Math.cos(an) * rr, b.params.y + Math.sin(an) * rr * 0.32, 8, 4, s % 5 ? '#19D3C5' : '#E8FFF9', 4); } });
  }
  function overlays(g, tl, t, flat, cam, cs, cut) {
    var tr = RK.TRANS.at(tl, t);
    if (!tr.black) {
      if (!flat && cam) RK.CAM.drawBars(g, cam.bars);
      RK.FX.draw(g, tl, t, 'screen');
      if (!flat && !cut) { var sTo = null; if (cs && cs.vis) { var d = CH.dims(cs.type, cs.tier); sTo = RK.CAM.toScreen(cam, CX, GY + cs.lift - d.h * 0.42); } RK.COUNTER.draw(g, tl, t, { streamTo: sTo }); }
      RK.CUTIN.draw(g, tl, t, { bust: bust });
      if (!cut) RK.WORDS.draw(g, tl, t);
      var cn = tl.last('CARD', 'name', t); if (!flat && cn) cardName(g, tl, t, cn);
    }
    if (!flat && cam && cam.bars >= 300) RK.CAM.drawBars(g, cam.bars);
    RK.TRANS.draw(g, tr, t);
  }
  /* the weapon's name stamps at the catch; its POWER rolls up beneath (then THE TEMPER decides the grade) */
  function cardName(g, tl, t, b) {
    var a = t - b.t, n = b.params.tier, sy = a < 90 ? U.lerp(1.5, 1, a / 90) : 1, sx = a < 90 ? U.lerp(0.7, 1, a / 90) : 1;
    U.text(g, tl.weapon.n, n >= 4 ? 72 : 60, U.ST.cream, 760, 210, 'c', sx, sy, 1, a > 120 && a < 620 ? (a - 120) / 500 : null);
    if (a > 160) { var pw = H.power(n, 2), u = U.clamp((a - 160) / 700, 0, 1), v = R(pw * U.eo(u) / 10) * 10, land = a - 860, bump = land > 0 && land < 200 ? -8 * Math.sin(Math.PI * land / 200) : 0;
      U.text(g, 'POWER', 26, U.ST.grey, 760, 262, 'c'); U.text(g, U.fmt(v), 64, U.ST.cream, 760, 306 + bump, 'c'); }
  }
  function drawChoice(g, t) {
    var c = CHOICE, a = t - c.t, z = { from: AFTER && AFTER.tier === 6 ? 'abyss' : 'dusk', to: AFTER && AFTER.tier === 6 ? 'abyss' : 'dusk', step: 3 };
    var Wg = W.g; RK.ZONE.layer(Wg, 'sky', z, 0, 0, 0); RK.AFTERGLOW.draw(Wg, t, 'sky'); RK.ZONE.layer(Wg, 'ship', z, 0, 0, 0); RK.ZONE.layer(Wg, 'us', z, 0, 0, 0); RK.ZONE.layer(Wg, 'deck', z, 0, 0, 0); RK.AFTERGLOW.draw(Wg, t, 'deck');
    var wid = TL.weapon.id, n = TL.final;
    if (c.kind === 'equip') { var tk = Math.floor(t / 110) % H.plen('idle'); H.hold(Wg, wid, 'idle', tk, CAPX + 60, CAPY, { aura: a < 400 && Math.floor(a / 66) % 2 ? ['#FFFFFF', RAR[n]] : null }); U.text(Wg, a < 1800 ? 'EQUIPPED' : '', 40, U.ST.up, CAPX + 60, 400 - Math.min(40, a / 20), 'c', 1, 1, a < 1800 ? 1 - Math.max(0, (a - 1300) / 500) : 0); }
    else { var tk2 = Math.floor(t / 110) % H.plen('idle'); H.cap(Wg, 'idle', tk2, CAPX + 60, CAPY, 4); var u = U.clamp(a / 700, 0, 1); if (u < 1) H.weapon(Wg, wid, R(u * 8) * 45, U.lerp(640, 1200, U.eio(u)), U.lerp(380, 660, U.eio(u)) - Math.sin(Math.PI * u) * 160, 4, { held: true });
      U.box(Wg, 1176, 636, 56, 56, '#07060E', 2); U.box(Wg, 1180, 640, 48, 48, '#5A3A22', 2); U.box(Wg, 1188, 632, 32, 12, '#8A5A34', 2); if (u >= 1 && a < 1400) RK.FX.drawOne(Wg, 'burst', { x: 1204, y: 660, n: 14, cols: [RAR[n], '#FFFFFF'], sp: 0.4, life: 500, seed: 3 }, a - 700); }
    RK.CAM.blit(g, W, { z: 1, sx: 0, sy: 0 });
    if (a < 2000 && n >= 1) { /* the counter drains back to x1 with a sigh */ }
    U.text(g, 'REPLAY: click the stage', 26, U.ST.grey, 640, 40, 'c', 1, 1, U.clamp((a - 1500) / 400, 0, 1));
  }

  /* ======================================================================= PLAY, SEEK, INPUT */
  var curOpts = null;
  function now() { return seekT !== null ? seekT : (performance.now() - T0) * OPT.speed; }
  function loop() { if (!live) return; var t = now(); try { frame(t); } catch (e) { ERR.push(String(e && e.stack || e)); } requestAnimationFrame(loop); }
  function optsOf(o) {
    o = o || {}; var base = PATHS[o.path || OPT.path] || PATHS[1], r = {};
    r.type = o.type || base.type; r.grade = o.grade || base.grade; r.event = o.event !== undefined ? o.event : base.event;
    r.seals = o.seals ? o.seals.slice() : (o.rarity !== undefined ? sealsFor(r.type, o.rarity) : (o.type && o.type !== base.type ? sealsFor(r.type, base.seals.reduce(function (a, b) { return a + b; }, 0)) : base.seals.slice()));
    var n = CH.SEALS[r.type]; while (r.seals.length < n) r.seals.push(0); r.seals.length = n;
    return r;
  }
  function play(o, keepTaps) {
    if (!keepTaps) TAPS = {}; CHOICE = null; if (o && o.path) OPT.path = o.path; ['trophy', 'tap', 'speed'].forEach(function (k) { if (o && o[k] !== undefined) OPT[k] = o[k]; });
    curOpts = optsOf(o); TL = build(curOpts); window.REVEAL.tl = TL; seekT = null; T0 = performance.now(); live = true; requestAnimationFrame(loop);
    if (window.onRevealPlay) window.onRevealPlay(curOpts, TL);
    return TL.T;
  }
  function tap() {
    if (!TL) return; var t = now();
    if (CHOICE) { play(Object.assign({}, curOpts)); return; }
    var end = TL.last('END', 'show', t);
    if (end) { var p = mouse; if (inBtn(p, BTN.eq)) choose('equip', t); else if (inBtn(p, BTN.co)) choose('collect', t); return; }
    if (TL.frozen(t)) return;                         /* the black screen owns you */
    var w = TL.waitAt(t); if (!w) return;
    TAPS[w.id] = Math.max(60, R(t - w.t0)); TL = build(curOpts); window.REVEAL.tl = TL;   /* the rest of the film moves up to the tap */
  }
  function choose(kind, t) { CHOICE = { kind: kind, t: t }; AFTER = { tier: TL.final }; RK.AFTERGLOW.set(TL.final >= 4 ? TL.final : -1, t); }
  var mouse = [0, 0];
  function inBtn(p, b) { return p[0] >= b.x && p[0] <= b.x + b.w && p[1] >= b.y && p[1] <= b.y + b.h; }
  function skip() { if (!TL) return; var m = TL.marks.end; T0 = performance.now() - (m + 1600) / OPT.speed; seekT = null; }

  window.REVEAL = {
    ready: false, paths: PATHS, opts: OPT, errors: function () { return ERR.slice(); },
    play: function (o) { return play(o); },
    seek: function (ms) { live = false; seekT = ms; try { frame(ms); } catch (e) { ERR.push(String(e && e.stack || e)); } return TL.T; },
    resume: function () { if (seekT !== null) { T0 = performance.now() - seekT / OPT.speed; seekT = null; live = true; requestAnimationFrame(loop); } },
    t: function () { return now(); }, dur: function () { return TL ? TL.T : 0; },
    state: function () { var t = now(); return { t: t, T: TL.T, marks: TL.marks, final: TL.final, type: TL.type, grade: H.GL[TL.gi], weapon: TL.weapon.n, frozen: TL.frozen(t), wait: TL.waitAt(t), presence: RK.ACTORS.presence(TL, t), seals: RK.SEALS.count(TL, t), warnings: TL.warnings, opts: curOpts }; },
    beats: function () { return TL.table(); }, plan: function () { return TL; },
    tap: tap, skip: skip, choose: function (k) { choose(k, now()); }, build: function (o) { return build(optsOf(o)); }, sealsFor: function (ty, r) { return sealsFor(ty, r); }
  };
  /* ======================================================================= BOOT */
  function boot() {
    var cv = document.getElementById('view'); V = cv.getContext('2d'); V.imageSmoothingEnabled = false; W = U.canvas(1280, 720);
    cv.addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(); mouse = [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height]; tap(); });
    window.addEventListener('keydown', function (e) { if (e.code === 'Space') { tap(); e.preventDefault(); } });
    CH = RK.CHEST; H = RK.HERO;
    var ims = {}, ps = ['sky', 'ship', 'us', 'deck'].map(function (k) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ims[k] = im; ok(); }; im.onerror = function () { no(new Error('deck ' + k)); }; im.src = BASE + 'art/deck-' + k + '.png'; }); });
    ps.push(CH.load(BASE + 'art/chests/')); ps.push(RK.ART.load(BASE + '../../revealkit-art/')); ps.push(U.fontReady);
    ps.push(new Promise(function (ok) { window.PEOPLE.ready(function () { var DJ = window.DJ; if (DJ.ready) ok(); else DJ.boot ? DJ.boot(ok) : ok(); }); }));
    Promise.all(ps).then(function () {
      return null;   /* no M4.warm(): it rasterises every weapon at every angle (~20 s); the seven weapons used here rasterise on first use (a13's lesson) */
    }).then(function () {
      RK.ZONE.bake(ims); CH.bake(); H.init();
      var ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
      window.REVEAL.ready = true;
      var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ''); });
      if (q.trophy !== undefined) OPT.trophy = +q.trophy; if (q.tap) OPT.tap = q.tap;
      if (window.onRevealReady) window.onRevealReady();
      if (!/nostart/.test(location.search)) play({ path: +q.path || 6 });
    }).catch(function (e) { ERR.push('boot: ' + (e && e.message || e)); });
    /* the artists' folders: look again every 60 s and swap their art in by name */
    setInterval(function () { RK.ART.load(BASE + '../../revealkit-art/'); }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
