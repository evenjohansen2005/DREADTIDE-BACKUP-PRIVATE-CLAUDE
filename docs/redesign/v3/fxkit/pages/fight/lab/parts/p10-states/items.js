/* P10 STATES: the items. Every item is ONE LIVE FIGHT on the swarm deck that shows one state idea (or one two-state reaction) at work.
   Shape: { id, name, tag: safe|wild, idea, cost, stat (one line), fight: { seed, waves(n), cardEvery, tickMode, ... },
     card(F, target, n) (the captain's card; n counts cards), basicO(F, tg, crit) -> hitFoe options for basic hits, tally(F) -> [text, colour],
     onState / onKill / onReact / onWave / update / afterHurt / dmgMod / pick hooks, draw hooks back/behind/mid/front/over/hud,
     reacts: [allowed reaction keys] (omit = all), when(F) (the sheet frame rule) } */
(function () {
  'use strict';
  var K = window.P10K, E = window.DJ, COL = E.COL, R = Math.round, rect = K.rect, eo = E.eo, lerp = E.lerp, GY = K.GY, HX = K.HX, W = K.W, ST = K.ST, fmt = K.fmt;

  /* ------------------------------------------------------------ waves (dojo cast + m1 swarm cast) */
  var FOD = ['m1_tin', 'urchin', 'm1_puffer'], REG = ['m1_brawler', 'm1_kelp', 'cadet', 'smuggler', 'm1_grunt'], ELI = ['m1_quarter', 'm1_captain', 'm1_chief'], RNG = ['spitter', 'kiter', 'm1_kelp'];
  function fod(i) { return { tier: 'fodder', id: FOD[i % FOD.length] }; } function reg(i) { return { tier: 'regular', id: REG[i % REG.length] }; } function eli(i, o) { return Object.assign({ tier: 'elite', id: ELI[i % ELI.length] }, o || {}); }
  function rng(i) { return { tier: 'regular', id: RNG[i % RNG.length], ranged: true }; }
  var WAVES = {
    mix: function (n) { return [[reg(0), fod(1), reg(2), rng(0)], [reg(1), reg(3), fod(2), fod(0)], [eli(0), reg(3), rng(1)], [reg(4), fod(0), reg(0), fod(1)]][(n - 1) % 4]; },
    four: function (n) { return [[reg(0), reg(1), fod(0), reg(2)], [reg(3), fod(1), reg(4), reg(0)], [eli(1), reg(1), reg(2)]][(n - 1) % 3]; },
    melee: function (n) { return [[reg(0), reg(1), fod(0)], [eli(0), reg(2)], [reg(3), reg(4), fod(1), fod(2)], [eli(1), fod(0)]][(n - 1) % 4]; },
    horde: function (n) { var a = []; for (var i = 0; i < 7; i++) a.push(fod(i + n)); a.splice(3, 0, reg(n)); return a; },
    ranged: function (n) { return [[reg(0), rng(0), rng(1), rng(2)], [fod(0), rng(1), rng(2), reg(1)]][(n - 1) % 2]; },
    heavy: function (n) { return [[eli(0, { wind: 1300 }), reg(1)], [eli(1, { wind: 1300 }), eli(2, { wind: 1300 })], [reg(2), eli(0, { wind: 1300 }), reg(3)]][(n - 1) % 3]; },
    boss: function (n) { return n % 3 === 1 ? [reg(0), fod(1), reg(2)] : [{ tier: 'boss', id: 'brasswick', name: 'BRASSWICK' }]; }
  };

  /* ------------------------------------------------------------ card shows (small, reusable) */
  function live(F) { return F.alive().filter(function (q) { return q.state !== 'enter'; }); }
  function chest(f) { return { x: f.x - 6, y: f.y - f.top * 0.55 }; }
  function ball(F, tg, col, col2, cb, o) { o = o || {}; F.act({ anim: 'cast', tick: function (u) { return Math.min(9, R(u * 9)); }, ms: 320 }); var c = chest(tg); F.fx.push({ type: 'ball', x0: F.heroX() + 10, y0: GY - 32, x1: c.x, y1: c.y, t0: F.now, dur: o.ms || 260, col: col, col2: col2, r: o.r || 4, arc: o.arc }); F.after(o.ms || 260, function () { var t = tg.dead ? F.target() : tg; if (t) cb(t); }); }
  function wave(F, col, col2, per) { F.act({ anim: 'attack', tick: function (u) { return Math.min(9, R(u * 9)); }, ms: 320 }); F.fx.push({ type: 'wave', t0: F.now, dur: 560, col: col, col2: col2 }); live(F).forEach(function (q) { var d = R(560 * Math.max(0, (q.x - HX - 10) / (W - HX))); F.after(d, function () { if (!q.dead) per(q); }); }); }
  function bolt(F, tg, cb) { var t = tg.dead ? F.target() : tg; if (!t) return; F.act({ anim: 'cast', tick: 6, ms: 300 }); F.fx.push({ type: 'bolt', x: t.x - 4, y: t.y - t.top * 0.4, t0: F.now, dur: 300, seed: R(F.r(0, 9)) }); F.tint = { col: '#FFF4A0', a: 0.12, t0: F.now, dur: 90 }; F.after(40, function () { if (!t.dead) cb(t); }); }
  function smash(F, tg, cb) { var t = tg.dead ? F.target() : tg; if (!t) return; var dx = Math.max(0, t.x - HX - 30); F.act({ anim: 'attack', tick: function (u) { return Math.min(9, R(u * 11)); }, dx: dx, dy: -12, ms: 460, busy: true });
    F.after(230, function () { if (t.dead) return; F.fx.push({ type: 'ring', x: t.x - 4, y: GY - 2, t0: F.now, dur: 300, col: COL.pale, r: 24 }); F.burst(t.x - 4, GY, 14, [COL.dust, COL.dustD, COL.pale], 150, 500, 500, 2); F.shk(3, 220); cb(t); }); }
  function spikes(F, foes, cb) { F.act({ anim: 'cast', tick: 7, ms: 380 }); F.fx.push({ type: 'spikes', xs: foes.map(function (q) { return R(q.x - 4); }), t0: F.now, dur: 650 }); foes.forEach(function (q, i) { F.after(120 + i * 40, function () { if (!q.dead) cb(q); }); }); }
  function star(c, x, y, r, col) { c.fillStyle = col; c.fillRect(R(x - r), R(y), R(2 * r + 1), 1); c.fillRect(R(x), R(y - r), 1, R(2 * r + 1)); }
  function whenReact(name, lo, hi) { lo = lo || 70; hi = hi || 240; return function (F) { return F.lastReact && F.lastReact.name.indexOf(name) === 0 && F.now - F.lastReact.t >= lo && F.now - F.lastReact.t <= hi; }; }
  function whenWord(text, lo, hi) { lo = lo || 70; hi = hi || 240; return function (F) { return F.lastWord && F.lastWord.text.indexOf(text) === 0 && F.now - F.lastWord.t >= lo && F.now - F.lastWord.t <= hi; }; }
  function count(F, id) { return F.alive().filter(function (q) { return F.has(q, id); }).length; }
  function rx(F) { var n = 0; for (var k in F.reacts) n += F.reacts[k]; return n; }

  var L = [];
  function add(m) { L.push(m); }

  /* 1 */ add({ id: 'burn', name: 'EMBER SHOT: BURNING', tag: 'safe', stat: 'BURN 12 every 0.5 s for 4 s (96 total; elite x1, boss x1)',
    idea: 'the plain damage-over-time: a fireball sets ONE foe BURNING (word, flames on his shoulders, body flickers orange, a flame icon with a draining line under his bar) and small orange numbers tick off him twice a second. Fodder burn out on their own.',
    cost: 'low: 3 flame sprites looped over the body, one tinted copy of the foe, a small number pool',
    fight: { seed: 3, waves: WAVES.mix, cardEvery: 2600 },
    card: function (F, tg) { F.shout('EMBER SHOT', COL.orange); tg = live(F).filter(function (q) { return !F.has(q, 'burn'); }).sort(function (p, q) { return q.hp - p.hp; })[0] || tg; ball(F, tg, '#FF8A2C', '#FFE08A', function (t) { F.burst(t.x - 6, t.y - t.top * 0.55, 10, ['#FF8A2C', '#FFE08A', '#E8402C'], 120, 400); F.hitFoe(t, R(F.r(110, 140)), 'card', { elem: 'fire', apply: 'burn', col: '#FFE08A', sh: '#FF8A2C' }); }); },
    tally: function (F) { return ['BURN ' + fmt(F.tickDmg), '#FF8A2C']; },
    when: function (F) { return F.now > 3000 && F.alive().some(function (q) { return F.has(q, 'burn') && F.now - q.sts.burn.t0 > 1100 && F.now - q.sts.burn.t0 < 1300; }); } });

  /* 2 */ add({ id: 'wildfire', name: 'WILDFIRE: BURN SPREADS', tag: 'wild', stat: 'BURN 14 / 0.5 s; a burning foe that DIES lights everyone within 26 px',
    idea: 'a horde of fodder packed tight: one fireball, and every burning death throws a flame to its neighbours, so the fire WALKS down the line. Tick numbers are ONE counting number per foe (12 > 24 > 36) instead of a rain of small ones.',
    cost: 'low: the spread is one extra check on death + a hopping flame sprite',
    fight: { seed: 11, waves: WAVES.horde, cardEvery: 2800, spreadBurn: true, tickMode: 'sum', gap: 15, attackers: 2, atkEvery: 900 },
    card: function (F, tg) { F.shout('EMBER SHOT', COL.orange); ball(F, tg, '#FF8A2C', '#FFE08A', function (t) { F.hitFoe(t, 40, 'card', { elem: 'fire', apply: 'burn', applyO: { dmg: 14 }, col: '#FFE08A', sh: '#FF8A2C' }); live(F).forEach(function (q) { if (q !== t && Math.abs(q.x - t.x) < 34) F.addState(q, 'burn', { dmg: 14 }); }); }); },
    tally: function (F) { return ['SPREAD x' + (F.reacts.SPREAD || 0), '#FF8A2C']; },
    when: function (F) { return F.now > 2500 && count(F, 'burn') >= 3 && F.fx.some(function (x) { return x.type === 'hop'; }); } });

  /* 3 */ add({ id: 'chain', name: 'SOAK + LIGHTNING = CHAIN', tag: 'safe', stat: 'SOAKED 6 s (no damage); a shock on a soaked foe x2 and JUMPS to every soaked foe',
    idea: 'two cards that need each other: TIDE WAVE soaks the whole line (blue drips, a puddle, a drop icon), then STORM CALL strikes ONE foe and the bolt jumps foe to foe through the wet ones: CHAIN x4, each jump doubled.',
    cost: 'low: drip sprites + puddle, a zig-zag line sprite stretched between foes',
    fight: { seed: 5, waves: WAVES.four, cardEvery: 2400 },
    card: function (F, tg, n) { if (n % 2) { F.shout('TIDE WAVE', COL.cyan); wave(F, '#9FE8FF', COL.cyan, function (q) { F.hitFoe(q, 60, 'card', { elem: 'water', apply: 'soak' }); }); }
      else { F.shout('STORM CALL', '#FFF4A0'); bolt(F, tg, function (t) { F.hitFoe(t, 160, 'card', { elem: 'shock', base: 130, col: '#FFF4A0', sh: '#C98A1C' }); }); } },
    tally: function (F) { return ['CHAIN x' + Object.keys(F.reacts).filter(function (k) { return k.indexOf('CHAIN') === 0; }).reduce(function (a, k) { return a + F.reacts[k]; }, 0), '#FFF4A0']; },
    when: whenReact('CHAIN', 140, 260) });

  /* 4 */ add({ id: 'blaze', name: 'OIL + FIRE = BLAZE', tag: 'safe', stat: 'OILED 9 s (no damage); fire on oil = 150 + double burn, and it spreads to oiled neighbours',
    idea: 'the captain kicks a barrel down the deck: it bursts and black oil coats the line (dark sheen, a glinting slick under the feet). The next EMBER SHOT turns the first foe into a fire pillar and the blaze hops along the slick.',
    cost: 'low: barrel sprite, black slick sprite, one pillar sheet',
    fight: { seed: 8, waves: WAVES.four, cardEvery: 2500 },
    card: function (F, tg, n) { if (n % 2) { F.shout('OIL BARREL', '#B8A8D8'); F.act({ anim: 'attack', tick: 5, dx: 6, ms: 260 }); var x0 = F.heroX() + 10;
        F.fx.push({ type: 'draw', t0: F.now, dur: 520, fn: function (c, a) { var x = R(lerp(x0, W - 20, a)), rot = Math.floor(a * 16) & 1; rect(c, x - 5, GY - 10, 10, 10, COL.ink); rect(c, x - 4, GY - 9, 8, 8, '#6B4428'); rect(c, x - 4, GY - 7 + rot, 8, 1, '#3A2A1A'); rect(c, x - 4, GY - 3 - rot, 8, 1, '#3A2A1A'); } });
        live(F).forEach(function (q) { F.after(R(520 * Math.max(0, (q.x - x0) / (W - 20 - x0))), function () { if (q.dead) return; F.fx.push({ type: 'splash', x: q.x - 4, y: GY - 8, t0: F.now, dur: 400, col: '#2A2030' }); F.hitFoe(q, 30, 'card', { apply: 'oil', col: '#B8A8D8', sh: '#3A2A4A' }); }); }); }
      else { F.shout('EMBER SHOT', COL.orange); ball(F, tg, '#FF8A2C', '#FFE08A', function (t) { F.hitFoe(t, 120, 'card', { elem: 'fire', apply: 'burn', col: '#FFE08A', sh: '#FF8A2C' }); }); } },
    tally: function (F) { return ['BLAZE x' + (F.reacts.BLAZE || 0), '#FFB03C']; },
    when: whenReact('BLAZE', 120, 220) });

  /* 5 */ add({ id: 'shatter', name: 'FROST + HEAVY = SHATTER', tag: 'safe', stat: 'FROZEN 2.6 s (elite 0.75x): no attacks; a heavy hit (crit or smash) on ice = x3 and the ice breaks',
    idea: 'FROST BLOOM drives ice spikes up under the line and locks each foe in a block (they stop mid-swing: INTERRUPTED). ANCHOR SMASH and every crit on a block SHATTER it for triple damage: shards, a ring, a hit-stop.',
    cost: 'medium: an ice-block sprite per body size, a crack overlay, shard burst; freezing the pose is free',
    fight: { seed: 4, waves: WAVES.mix, cardEvery: 2200, crit: 0.22 },
    card: function (F, tg, n) { if (n % 2) { F.shout('FROST BLOOM', '#C8F4FF'); spikes(F, live(F), function (q) { F.hitFoe(q, 50, 'card', { elem: 'ice', apply: 'freeze', col: '#C8F4FF', sh: '#2A6FB0' }); }); }
      else { F.shout('ANCHOR SMASH', COL.pale); smash(F, tg, function (t) { F.hitFoe(t, 160, 'card', { heavy: true }); }); } },
    tally: function (F) { return ['SHATTER x' + (F.reacts.SHATTER || 0), '#C8F4FF']; },
    when: whenReact('SHATTER', 90, 200) });

  /* 6 */ add({ id: 'steam', name: 'FIRE ON WATER = STEAM (THEY MISS)', tag: 'wild', stat: 'fire on a soaked foe = 90 + BLINDED 3.2 s: 80% of its blows MISS',
    idea: 'a DEFENSIVE reaction: the soaked line is hit by a fan of flame and vanishes in white steam. Blinded foes swing and shoot into the cloud: MISS, MISS. The captain\'s bar stops falling for three seconds.',
    cost: 'low: steam puff sprites (4), the MISS word, one roll per enemy attack',
    fight: { seed: 6, waves: WAVES.ranged, cardEvery: 2300, attackers: 4, dmgMul: 1.6 },
    card: function (F, tg, n) { if (n % 2) { F.shout('TIDE WAVE', COL.cyan); wave(F, '#9FE8FF', COL.cyan, function (q) { F.hitFoe(q, 50, 'card', { elem: 'water', apply: 'soak' }); }); }
      else { F.shout('FLAME FAN', COL.orange); wave(F, '#FFE08A', '#FF8A2C', function (q) { F.hitFoe(q, 50, 'card', { elem: 'fire', apply: 'burn', col: '#FFE08A', sh: '#FF8A2C' }); }); } },
    tally: function (F) { return ['MISSED ' + F.log.filter(function (l) { return l.v === 'blind_miss'; }).length, '#FFF4D8']; },
    when: function (F) { var l = F.log.filter(function (x) { return x.v === 'blind_miss'; }).pop(); return l && F.now / 1000 - l.t > 0.06 && F.now / 1000 - l.t < 0.2 && count(F, 'blind') >= 2; } });

  /* 7 */ add({ id: 'bleed', name: 'BLEED: IT HURTS TO MOVE', tag: 'safe', stat: 'BLEED stacks to 5, 6 x stacks / 0.5 s; every swing the foe makes costs 15 x stacks',
    idea: 'cuts stack BLEED (x1..x5 beside the drop icon, the puddle under him grows). A bleeding foe that ATTACKS tears open: a red spurt and a bigger number (BLEEDS). Elites that swing slowly lose more than they deal.',
    cost: 'low: drop sprites + a puddle in 5 widths; the stack number is a label',
    fight: { seed: 9, waves: WAVES.melee, cardEvery: 3000, crit: 0.2 },
    basicO: function (F, tg, crit) { return F.rng() < (crit ? 1 : 0.4) ? { apply: 'bleed', applyO: { n: crit ? 2 : 1 } } : {}; },
    card: function (F, tg) { F.shout('TWIN CUTS', '#FF5A4A'); var t = tg; F.act({ anim: 'attack', tick: function (u) { return R(u * 27) % 9; }, dx: Math.max(0, t.x - HX - 26), ms: 520, busy: true });
      for (var i = 0; i < 4; i++) (function (i) { F.after(120 + i * 80, function () { if (t.dead) return; F.fx.push({ type: 'slash', x: t.x - 6, y: t.y - t.top * 0.55 + (i & 1 ? 4 : -4), t0: F.now, dur: 120, big: true, col: '#FF8070' }); F.hitFoe(t, 45, 'card', { apply: 'bleed', col: '#FFB0A0', sh: '#E8402C' }); }); })(i); },
    tally: function (F) { return ['BLED ' + fmt(F.tickDmg), '#FF5A4A']; },
    when: function (F) { return F.now > 3000 && F.alive().some(function (q) { return F.stacks(q, 'bleed') >= 4; }) && F.lastWord && F.lastWord.text === 'BLEEDS' && F.now - F.lastWord.t < 200 && F.now - F.lastWord.t > 60; } });

  /* 8 */ add({ id: 'toxin', name: 'TOXIN x10 = BURST', tag: 'wild', stat: 'every basic hit +1 POISON (3 x stacks / 0.5 s); at 10 stacks all the poison left lands at once',
    idea: 'a counter you WATCH fill: each basic hit adds a stack, bubbles rise faster, the stack number climbs on the icon and the tick number grows (one counting green number). At x10 the foe swells and the rest of the poison lands as ONE big green number: TOXIC BURST.',
    cost: 'low: bubble sprites, a stack label, one burst sheet',
    fight: { seed: 12, waves: function (n) { return [[eli(0), reg(1)], [reg(2), eli(1)], [eli(2), fod(0), reg(3)]][(n - 1) % 3]; }, cardEvery: 3000, tickMode: 'sum', atkEvery: 480 },
    basicO: function () { return { apply: 'poison' }; },
    card: function (F, tg) { F.shout('VENOM DART', COL.grnL); ball(F, tg, '#3FBF5F', '#B8F07C', function (t) { F.hitFoe(t, 90, 'card', { apply: 'poison', applyO: { n: 4 }, col: '#E8FFB0', sh: '#3FBF5F' }); }, { r: 3 }); },
    onState: function (F, e, id, s) { if (id !== 'poison' || e === F.hero || s.n < 10) return; var left = Math.max(1, Math.ceil((s.until - F.now) / 500)), dmg = left * 3 * 10 * 1.5; delete e.sts.poison;
      F.after(1, function () { if (e.dead) return; F.fx.push({ type: 'boom', x: e.x - 4, y: e.y - e.top * 0.5, t0: F.now, dur: 420, col: '#3FBF5F', col2: '#E8FFB0', r: 22 }); F.reacts['TOXIC BURST'] = (F.reacts['TOXIC BURST'] || 0) + 1; F.lastReact = { name: 'TOXIC BURST', t: F.now }; F.ev('special', 'TOXIC BURST');
        F.word('TOXIC BURST', e.x - 4, Math.max(30, e.y - e.top - 30), 10, '#D8FF7C', 1000, { sh: '#1E6A3A', react: true }); F.shk(3, 200); F.freezeUntil = F.now + 90; F.hitFoe(e, R(dmg), 'react', { col: '#E8FFB0', sh: '#3FBF5F', s: 4 }); }); },
    tally: function (F) { return ['BURST x' + (F.reacts['TOXIC BURST'] || 0), '#B8F07C']; },
    when: whenReact('TOXIC BURST', 60, 180) });

  /* 9 */ add({ id: 'weak', name: 'WAR CRY: WEAK', tag: 'safe', stat: 'WEAK 6 s: the foe deals 50% (its full blow shown struck through)',
    idea: 'a debuff you can SEE paying off: WAR CRY rings out, the foes go grey and droop (a down arrow over each). Every blow on the captain shows the full number struck through in grey and the half he takes beside it. SAVED counts up on the plate.',
    cost: 'low: a grey tinted copy, an arrow sprite, a struck-through number',
    fight: { seed: 2, waves: WAVES.heavy, cardEvery: 3200, dmgMul: 1.8, attackers: 3 },
    init: function (F) { F.mem.saved = 0; },
    card: function (F) { F.shout('WAR CRY', '#C8C8D8'); F.act({ anim: 'cast', tick: 8, ms: 420 }); F.fx.push({ type: 'draw', t0: F.now, dur: 500, fn: function (c, a) { c.fillStyle = a < 0.5 ? '#FFF4D8' : '#C8C8D8'; E.ring(c, HX + 4, GY - 30, R(10 + 150 * eo(a)), 2, 0.6, 1); E.ring(c, HX + 4, GY - 30, R(4 + 120 * eo(a)), 1, 0.6, 1); } });
      live(F).forEach(function (q, i) { F.after(100 + i * 60, function () { F.addState(q, 'weak'); }); }); },
    afterHurt: function (F, ev) { if (ev.weak) { F.mem.saved += ev.raw - ev.out; F.mem.weakT = F.now; } },
    tally: function (F) { return ['SAVED ' + fmt(F.mem.saved || 0), '#C8C8D8']; },
    when: function (F) { return F.mem.weakT && F.now - F.mem.weakT > 90 && F.now - F.mem.weakT < 220; } });

  /* 10 */ add({ id: 'stun', name: 'STUN BREAKS THE WIND-UP', tag: 'safe', stat: 'STUN 1.5 s (elite 1.1 s); a stun during a wind-up cancels the blow',
    idea: 'elites wind up slowly (the red !); the captain WAITS for the tell and drops ANCHOR SMASH on it: INTERRUPTED, stars circle the head, the blow never comes. Auto-play does it by itself: the card is held until a foe starts a wind-up.',
    cost: 'low: 3 star sprites orbiting, the stagger pose exists; the AI rule is one line',
    fight: { seed: 7, waves: WAVES.heavy, cardEvery: 99999, dmgMul: 1.4 },
    update: function (F) { var h = F.hero, w = F.alive().filter(function (q) { return q.state === 'wind' && F.now - q.wt > 250 && q.tier !== 'fodder'; })[0]; if (w && h.card > 1800 && !F.held(h) && F.now - h.castT > 600) { h.card = 0; h.castT = F.now; F.cardN++; F.shout('ANCHOR SMASH', COL.gold); smash(F, w, function (t) { F.hitFoe(t, 180, 'card', { apply: 'stun' }); }); } },
    tally: function (F) { return ['BROKEN ' + F.log.filter(function (l) { return l.v === 'interrupt'; }).length, COL.gold]; },
    when: function (F) { var l = F.log.filter(function (x) { return x.v === 'interrupt'; }).pop(); return l && F.now / 1000 - l.t > 0.25 && F.now / 1000 - l.t < 0.4; } });

  /* 11 */ add({ id: 'mark', name: 'BOUNTY MARK', tag: 'safe', stat: 'MARKED: takes x1.5 from everything; killed = x3 coins (BOUNTY)',
    idea: 'each wave the toughest foe gets a gold reticle that snaps shut on him. Hits on him turn GOLD and bigger, every attack goes to him first, and his death is a coin fountain with BOUNTY x3. A reason to care which enemy dies first.',
    cost: 'low: 4 corner-bracket sprites, a gold number style, coin burst exists',
    fight: { seed: 10, waves: WAVES.mix, cardEvery: 3000 },
    onWave: function (F) { F.after(700, function () { var a = F.alive().slice().sort(function (p, q) { return q.max - p.max || q.x - p.x; })[0]; if (a) F.addState(a, 'mark', { loud: true }); }); },
    pick: function (F, a) { return a.filter(function (q) { return F.has(q, 'mark'); })[0]; },
    card: function (F, tg) { F.shout('TIDE CUT', COL.cyan); F.after(200, function () { var t = tg.dead ? F.target() : tg; if (!t) return; F.fx.push({ type: 'big', x: t.x - 6, y: t.y - t.top * 0.55, t0: F.now, dur: 360, col: COL.gold }); F.hitFoe(t, R(F.r(220, 300)), 'card'); }); },
    tally: function (F) { return ['BOUNTY x' + (F.reacts.BOUNTY || 0), COL.gold]; },
    when: whenReact('BOUNTY', 120, 260) });

  /* 12 */ add({ id: 'curse', name: 'CONTAGIOUS CURSE', tag: 'wild', stat: 'CURSED: takes x1.25; when it dies the curse JUMPS to the nearest foe',
    idea: 'one HEX, a whole wave: a violet skull floats over the cursed foe, its body pulses violet; when it dies the skull flies to the next one (CURSE JUMPS). The player watches the skull travel down the line.',
    cost: 'low: skull sprite + its flight arc, a violet tinted copy',
    fight: { seed: 13, waves: WAVES.horde, cardEvery: 5000, gap: 15, attackers: 2 },
    card: function (F, tg) { F.shout('HEX', '#C9A0FF'); ball(F, tg, '#7A3FD0', '#C9A0FF', function (t) { F.hitFoe(t, 30, 'card', { apply: 'curse', col: '#E0C8FF', sh: '#7A3FD0' }); }, { r: 3, arc: 20 }); },
    tally: function (F) { return ['JUMPS x' + (F.reacts.JUMP || 0), '#C9A0FF']; },
    when: function (F) { var f = F.fx.filter(function (x) { return x.type === 'skull'; })[0]; return f && (F.now - f.t0) / f.dur > 0.4 && (F.now - f.t0) / f.dur < 0.6; } });

  /* 13 */ add({ id: 'slow', name: 'TAR POT: SLOWED', tag: 'safe', stat: 'SLOWED 5 s: attacks charge at half speed, wind-ups take twice as long, moves at half speed',
    idea: 'a pot of tar lands in the middle of the line: the foes stand ankle-deep in black (a clock icon over them), their idle bob halves, and a wind-up that took 0.55 s now takes 1.1 s: the captain gets two free hits inside every swing.',
    cost: 'low: tar slick sprite, clock icon; animation at half speed is free',
    fight: { seed: 14, waves: WAVES.four, cardEvery: 3600, attackers: 4, dmgMul: 1.5 },
    card: function (F, tg) { F.shout('TAR POT', '#D8B070'); var mid = live(F)[1] || tg; ball(F, mid, '#3A2A1A', '#857A92', function (t) { F.fx.push({ type: 'splash', x: t.x - 4, y: GY - 8, t0: F.now, dur: 420, col: '#2A1A0E' }); F.burst(t.x - 4, GY - 6, 14, ['#2A1A0E', '#5A3A1E'], 110, 500, 500, 2);
      live(F).forEach(function (q) { if (Math.abs(q.x - t.x) < 44) F.hitFoe(q, 40, 'card', { apply: 'slow', col: '#F0D8A0', sh: '#5A3A1E' }); }); }, { arc: 36, ms: 360, r: 5 }); },
    tally: function (F) { return ['SLOWED ' + count(F, 'slow'), '#D8B070']; },
    when: function (F) { return F.now > 3000 && F.alive().some(function (q) { return F.has(q, 'slow') && q.state === 'wind' && F.now - q.wt > 500; }) && count(F, 'slow') >= 2; } });

  /* 14 */ add({ id: 'heroburn', name: 'CAPTAIN ON FIRE (STATES ON HIM)', tag: 'safe', stat: 'powder-monkeys throw fire: the CAPTAIN burns 15 / 0.5 s; his TIDE WAVE puts himself out',
    idea: 'states go both ways: bomb throwers set the captain BURNING (flames on him, his plate bar flickers orange, the flame icon sits under his plate with its timer, red-orange tick numbers on his side). His TIDE WAVE soaks the foes AND douses him: PUT OUT; soaked, the next bomb only FIZZes.',
    cost: 'low: the same look and icon code as on enemies, pointed at the captain',
    fight: { seed: 15, waves: function (n) { var b = { tier: 'regular', id: 'm1_powder', ranged: true, shotCol: '#FF8A2C', applies: 'burn', appliesO: { dmg: 15 } }; return [[reg(0), b, Object.assign({}, b, { id: 'm1_keg' })], [b, reg(2), fod(1), Object.assign({}, b, { id: 'm1_keg' })]][(n - 1) % 2]; }, cardEvery: 4600, attackers: 4 },
    card: function (F) { F.shout('TIDE WAVE', COL.cyan); wave(F, '#9FE8FF', COL.cyan, function (q) { F.hitFoe(q, 90, 'card', { elem: 'water', apply: 'soak' }); }); F.burst(HX + 2, GY - 34, 12, ['#9FE8FF', '#FFFFFF'], 90, 500, 300, 2); F.addState(F.hero, 'soak', { ms: 1400 }); },
    tally: function (F) { return ['ON FIRE ' + fmt(F.taken), '#FF8A2C']; },
    when: function (F) { return F.has(F.hero, 'burn') && F.now - F.hero.sts.burn.t0 > 900 && F.now - F.hero.sts.burn.t0 < 1050; } });

  /* 15 */ add({ id: 'herofreeze', name: 'CAPTAIN FROZEN: BREAK OUT', tag: 'wild', stat: 'a frost thrower locks the captain 1.6 s (once per 6 s); he bursts out: 80 to every foe within 40 px',
    idea: 'the scary one, made fair: a frost bottle freezes the captain in a block (his bar turns ice-blue, his attacks stop, the card timer pauses). Cracks run up the ice in the last 0.7 s, then he BREAKS FREE with a shard burst that hurts the foes in front. Never longer than 1.6 s, never twice in 6 s.',
    cost: 'medium: hero ice block, crack overlay, the break burst; the timer pause is a flag',
    fight: { seed: 16, waves: function (n) { var fr = { tier: 'regular', id: 'm1_bottle', ranged: true, shotCol: '#9FE8FF' }; return [[reg(1), fr, reg(3)], [fod(0), fr, reg(2), fod(2)]][(n - 1) % 2]; }, cardEvery: 3800, attackers: 4 },
    afterHurt: function (F, ev) { if (ev.src && ev.src.spec.id === 'm1_bottle' && F.now - (F.mem.fz || -9e9) > 6000) { F.mem.fz = F.now; F.addState(F.hero, 'freeze', { ms: 1600, word: 'FROZEN!' }); } },
    onExpire: function (F, e, k) { if (e !== F.hero || k !== 'freeze') return; F.burst(HX + 2, GY - 20, 26, ['#C8F4FF', '#FFFFFF', '#5FD4FF'], 190, 650, 450, 2); F.fx.push({ type: 'ring', x: HX + 2, y: GY - 20, t0: F.now, dur: 320, col: '#C8F4FF', r: 40 }); F.shk(3, 200); F.freezeUntil = F.now + 80;
      F.word('BREAK FREE', HX + 4, GY - 62, 10, '#C8F4FF', 1000, { sh: '#2A6FB0', react: true }); F.reacts['BREAK FREE'] = (F.reacts['BREAK FREE'] || 0) + 1; F.lastReact = { name: 'BREAK FREE', t: F.now }; F.ev('special', 'break_free');
      F.alive().forEach(function (q, i) { if (q.state !== 'enter' && q.x - HX < 70) F.after(30 + i * 30, function () { F.hitFoe(q, 80, 'react', { col: '#C8F4FF', sh: '#2FA4C8', s: 2 }); }); }); },
    card: function (F, tg) { F.shout('TIDE CUT', COL.cyan); F.after(200, function () { var t = tg.dead ? F.target() : tg; if (!t) return; F.fx.push({ type: 'big', x: t.x - 6, y: t.y - t.top * 0.55, t0: F.now, dur: 360, col: COL.cyan }); F.hitFoe(t, R(F.r(260, 340)), 'card'); }); },
    tally: function (F) { return ['BROKE OUT x' + (F.reacts['BREAK FREE'] || 0), '#C8F4FF']; },
    when: function (F) { return F.has(F.hero, 'freeze') && F.hero.sts.freeze.until - F.now < 500 && F.hero.sts.freeze.until - F.now > 380; } });

  /* 16 */ add({ id: 'fury', name: 'CAPTAIN FURY (A GOOD STATE)', tag: 'wild', stat: 'under 70% HP the captain gets FURY 5 s: attacks x2 as fast, x1.3 damage (once per 12 s)',
    idea: 'buffs are states too, with the same word / look / icon: when he is hurt the captain flares red (embers rise off him, his swings turn red, the FURY icon drains under his plate). Danger turns into a burst of speed: the comeback is visible.',
    cost: 'low: a red tinted copy of the captain, ember sprites; one stat multiplier',
    fight: { seed: 17, waves: WAVES.melee, cardEvery: 4200, dmgMul: 2.2, attackers: 3, healWave: 0.1 },
    update: function (F) { var h = F.hero; if (h.hp < h.max * 0.7 && F.now - (F.mem.fu || -9e9) > 12000) { F.mem.fu = F.now; F.addState(h, 'fury', { word: 'FURY!' }); F.burst(HX, GY - 20, 20, ['#FF5A3C', '#FFB03C', '#FFE08A'], 140, 600, -60, 2); F.tint = { col: '#FF3A2C', a: 0.14, t0: F.now, dur: 220 }; F.ev('special', 'fury'); } },
    tally: function (F) { return F.has(F.hero, 'fury') ? ['ATTACK x2', '#FF5A3C'] : ['FURY < 70%', '#857A92']; },
    when: function (F) { return F.has(F.hero, 'fury') && F.now - F.hero.sts.fury.t0 > 700 && F.now - F.hero.atkT < 120; } });

  /* 17 */ add({ id: 'prism', name: 'ELEMENT ROULETTE', tag: 'wild', stat: 'every card is a random element (fire, water, ice, shock, oil, poison); pairs react on their own',
    idea: 'the reaction table as an AUTO-PLAY toy: cards come every 2 s in a random element (60% of the time one that fits what is already on the front foe), and whatever is already on the foes decides what happens: STEAM, MELT, BLAZE, CHAIN, DEEP FREEZE, SHATTER, FLARE. Nothing to learn; the player sees named surprises.',
    cost: 'low once the state engine exists: it is only the reaction table',
    fight: { seed: 21, waves: WAVES.four, cardEvery: 2000, crit: 0.2 },
    card: function (F, tg) { var els = ['fire', 'water', 'ice', 'shock', 'oil', 'poison', 'heavy'], el = els[Math.floor(F.rng() * 7)], PART = { soak: ['shock', 'fire', 'ice'], oil: ['fire'], freeze: ['heavy', 'fire'], poison: ['fire'] }, ks = Object.keys(tg.sts).filter(function (k) { return PART[k]; });
      if (ks.length && F.rng() < 0.6) { var pl = PART[ks[0]]; el = pl[Math.floor(F.rng() * pl.length)]; } if (el === F.mem.last) el = els[(els.indexOf(el) + 1) % 7]; F.mem.last = el;
      if (el === 'heavy') { F.shout('ANCHOR SMASH', COL.pale); smash(F, tg, function (t) { F.hitFoe(t, 140, 'card', { heavy: true }); }); }
      if (el === 'fire') { F.shout('EMBER SHOT', COL.orange); ball(F, tg, '#FF8A2C', '#FFE08A', function (t) { F.hitFoe(t, 120, 'card', { elem: 'fire', apply: 'burn', col: '#FFE08A', sh: '#FF8A2C' }); }); }
      if (el === 'water') { F.shout('TIDE WAVE', COL.cyan); wave(F, '#9FE8FF', COL.cyan, function (q) { F.hitFoe(q, 50, 'card', { elem: 'water', apply: 'soak' }); }); }
      if (el === 'ice') { F.shout('FROST BLOOM', '#C8F4FF'); spikes(F, live(F), function (q) { F.hitFoe(q, 40, 'card', { elem: 'ice', apply: 'freeze', col: '#C8F4FF', sh: '#2A6FB0' }); }); }
      if (el === 'shock') { F.shout('STORM CALL', '#FFF4A0'); bolt(F, tg, function (t) { F.hitFoe(t, 140, 'card', { elem: 'shock', base: 110, col: '#FFF4A0', sh: '#C98A1C' }); }); }
      if (el === 'oil') { F.shout('OIL BARREL', '#B8A8D8'); wave(F, '#3A2A4A', '#140C1C', function (q) { F.hitFoe(q, 30, 'card', { apply: 'oil', col: '#B8A8D8', sh: '#3A2A4A' }); }); }
      if (el === 'poison') { F.shout('VENOM CLOUD', COL.grnL); wave(F, '#B8F07C', '#3FBF5F', function (q) { F.hitFoe(q, 30, 'card', { apply: 'poison', applyO: { n: 4 }, col: '#E8FFB0', sh: '#3FBF5F' }); }); } },
    tally: function (F) { return ['REACTIONS ' + rx(F), '#FFF4D8']; },
    when: function (F) { return F.now > 4000 && F.lastReact && F.now - F.lastReact.t > 80 && F.now - F.lastReact.t < 200 && F.lastReact.name !== 'DEEP FREEZE'; } });

  /* 18 */ add({ id: 'reckoning', name: 'RECKONING: CASH IN EVERY STATE', tag: 'wild', stat: 'cards 1-3 stack BURN, POISON x5, BLEED x3 on everyone; card 4 turns all the damage still to come into one hit x1.5',
    idea: 'the payoff card: three cards paint the line with states (icons pile up under every bar), then RECKONING pulls every state off every foe at once; each foe takes ONE big gold number = everything its states still owed, x1.5. The icons fly off the bars into the number.',
    cost: 'medium: needs the state engine to know "damage still owed" (it does: ticks left x damage)',
    fight: { seed: 22, waves: WAVES.four, cardEvery: 1800 },
    card: function (F, tg, n) { var k = (n - 1) % 4;
      if (k === 0) { F.shout('FLAME FAN', COL.orange); wave(F, '#FFE08A', '#FF8A2C', function (q) { F.hitFoe(q, 30, 'card', { apply: 'burn', col: '#FFE08A', sh: '#FF8A2C' }); }); }
      if (k === 1) { F.shout('VENOM CLOUD', COL.grnL); wave(F, '#B8F07C', '#3FBF5F', function (q) { F.hitFoe(q, 30, 'card', { apply: 'poison', applyO: { n: 5 }, col: '#E8FFB0', sh: '#3FBF5F' }); }); }
      if (k === 2) { F.shout('RAZOR WIND', '#FF5A4A'); wave(F, '#FFB0A0', '#E8402C', function (q) { F.hitFoe(q, 30, 'card', { apply: 'bleed', applyO: { n: 3 }, col: '#FFB0A0', sh: '#E8402C' }); }); }
      if (k === 3) { F.shout('RECKONING', COL.gold); F.act({ anim: 'cast', tick: 8, ms: 600 }); F.tint = { col: '#FFD23C', a: 0.14, t0: F.now, dur: 300 };
        live(F).forEach(function (q, i) { F.after(180 + i * 140, function () { if (q.dead) return; var owe = 0, ks = Object.keys(q.sts); ks.forEach(function (s) { var Dd = ST[s], st = q.sts[s]; if (Dd.tick) owe += Math.ceil((st.until - F.now) / Dd.tick) * (st.dmg || Dd.dmg) * (Dd.perStack ? st.n : 1); });
          if (!owe) return; ks.forEach(function (s, j) { F.thread(q.x - 4 - 8 + j * 8, q.y - q.top - 1, { x: q.x - 6, y: q.y - q.top * 0.55 }, 4, [ST[s].col], 260); }); q.sts = {};
          F.fx.push({ type: 'ring', x: q.x - 4, y: q.y - q.top * 0.55, t0: F.now, dur: 300, col: COL.gold, r: 20 }); F.shk(2, 140); F.freezeUntil = F.now + 50;
          F.reacts.RECKONING = (F.reacts.RECKONING || 0) + 1; F.lastReact = { name: 'RECKONING', t: F.now }; F.ev('special', 'reckoning'); F.hitFoe(q, R(owe * 1.5), 'react', { col: '#FFF4D8', sh: COL.gold, s: 4 }); }); });
        F.word('RECKONING', 150, 46, 12, COL.gold, 1000, { sh: COL.goldD, react: true }); } },
    tally: function (F) { return ['CASHED x' + (F.reacts.RECKONING || 0), COL.gold]; },
    when: whenReact('RECKONING', 200, 330) });

  /* 19 */ add({ id: 'bossgauge', name: 'BOSS: CHILL METER', tag: 'safe', stat: 'a boss never freezes at once: each frost card fills CHILL +34%; at 100% FROZEN SOLID 2.2 s, x2 damage taken',
    idea: 'states on a boss as a BUILD-UP: a thin ice-blue meter under the boss bar fills with each FROST BLOOM (CHILL 34%, 68%), then the boss locks in ice: FROZEN SOLID, the meter flashes and drains, everything hits x2 (gold numbers) and his slam is cancelled. A break window the player builds himself.',
    cost: 'medium: a second thin bar under the boss bar; boss ice block (bigger sprite)',
    fight: { seed: 23, waves: WAVES.boss, cardEvery: 2400, bossRes: 1, critHeavy: false, dmgMul: 0.8, healWave: 0.35 },
    bossGauge: 'freeze', reacts: [],
    dmgMod: function (F, f) { return f.tier === 'boss' && F.has(f, 'freeze') ? 2 : 1; },
    card: function (F, tg) { F.shout('FROST BLOOM', '#C8F4FF'); spikes(F, live(F), function (q) { F.hitFoe(q, 120, 'card', { elem: 'ice', apply: 'freeze', applyO: { ms: 2200 }, col: '#C8F4FF', sh: '#2A6FB0' }); }); },
    tally: function (F) { var b = F.alive().filter(function (q) { return q.tier === 'boss'; })[0]; return b ? ['CHILL ' + Math.min(99, R(b.gauge.freeze || 0)) + '%', '#C8F4FF'] : ['BOSS NEXT', '#FF8070']; },
    when: function (F) { var b = F.alive().filter(function (q) { return q.tier === 'boss'; })[0]; return b && F.has(b, 'freeze') && F.now - b.sts.freeze.t0 > 500 && F.now - b.hitT < 100; } });

  /* 20 */ add({ id: 'doom', name: 'DOOM PREVIEW ON THE BAR', tag: 'wild', stat: 'the HP bar shows, hatched, the damage the states will still deal; a skull if they will kill',
    idea: 'a reading aid: the part of each bar that BURN + POISON + BLEED will still eat is hatched in the state colour, and when the hatch covers what is left a small skull sits on the bar: the player knows the fodder is already dead and the eye moves on.',
    cost: 'low: one extra rectangle per bar; the maths is the same as RECKONING',
    fight: { seed: 24, waves: WAVES.mix, cardEvery: 2200 },
    card: function (F, tg, n) { if (n % 2) { F.shout('FLAME FAN', COL.orange); wave(F, '#FFE08A', '#FF8A2C', function (q) { F.hitFoe(q, 40, 'card', { apply: 'burn', col: '#FFE08A', sh: '#FF8A2C' }); }); }
      else { F.shout('VENOM CLOUD', COL.grnL); wave(F, '#B8F07C', '#3FBF5F', function (q) { F.hitFoe(q, 30, 'card', { apply: 'poison', applyO: { n: 5 }, col: '#E8FFB0', sh: '#3FBF5F' }); }); } },
    front: function (F, c) { F.alive().forEach(function (q) { if (q.state === 'enter') return; var owe = 0, col = null; Object.keys(q.sts).forEach(function (s) { var Dd = ST[s], st = q.sts[s]; if (Dd.tick) { owe += Math.ceil((st.until - F.now) / Dd.tick) * (st.dmg || Dd.dmg) * (Dd.perStack ? st.n : 1); col = col || Dd.col; } }); if (!owe) return;
      var w = q.tier === 'fodder' ? 14 : q.tier === 'regular' ? 22 : q.tier === 'elite' ? 32 : 60, h = q.tier === 'fodder' ? 2 : 3, bx = R(q.x + q.kb - 5), x0 = R(bx - w / 2), y = R(q.y - q.top - 5), fr = q.hp / q.max, ow = Math.min(fr, owe / q.max), xa = x0 + R(w * (fr - ow));
      for (var i = xa; i < x0 + R(w * fr); i++) if (((i + Math.floor(F.now / 120)) % 3) !== 0) rect(c, i, y, 1, h, col);
      if (owe >= q.hp) { var sx = x0 - 7, sy = y - 2; rect(c, sx - 1, sy - 1, 7, 7, COL.ink); rect(c, sx, sy, 5, 4, COL.pale); rect(c, sx + 1, sy + 4, 3, 1, COL.pale); rect(c, sx + 1, sy + 1, 1, 1, COL.ink); rect(c, sx + 3, sy + 1, 1, 1, COL.ink); } }); },
    tally: function (F) { var n = F.alive().filter(function (q) { var owe = 0; Object.keys(q.sts).forEach(function (s) { var Dd = ST[s], st = q.sts[s]; if (Dd.tick) owe += Math.ceil((st.until - F.now) / Dd.tick) * (st.dmg || Dd.dmg) * (Dd.perStack ? st.n : 1); }); return owe >= q.hp; }).length; return ['DOOMED ' + n, COL.pale]; },
    when: function (F) { return F.now > 3000 && F.alive().some(function (q) { return Object.keys(q.sts).length >= 2; }) && F.now - F.shoutT > 700 && F.now - F.shoutT < 900; } });

  window.P10ITEMS = { list: L, WAVES: WAVES };
})();
