/* P1 NUMBERS (parts lane, brief 063): the kit. A LIVE fight on the swarm deck (real captain from the builder, real m1 swarm enemies
   added at run time by ../../swarm/m1-enemies/m1_cast.js, nothing there edited) with HP on both sides, and a damage pop-up engine.
   Drawing helpers come from the dojo engine (DJ.fig, DJ.FXT painters); the fight itself is a fixed-step simulation (60 steps/s),
   so P1K.seek(ms) gives the same frame every time (used for the sheets).
   Numbers are knobs, from brainstorm 31: hero 1,000 HP, basic 40-60 every 0.6 s, card 250-600, crit x2 at 15%,
   fodder 60 HP (8 dmg / 1.4 s), regular 220 (25 / 1.6 s), elite 900 (60 / 2.4 s, wind-up 0.8 s), boss 6,000 (250, wind-up 1.5 s).

   THE POP-UP API (what a fight page needs; it does not depend on the sim):
     P1K.txt(X, str, cx, y, s, col, shade, o)   pixel text centred on cx, top at y, whole-number scale s; o = {ow (outline px), ink}
     P1K.width(str, s)                            width in art px
     P1K.fmt(n) / P1K.short(n)                    12,345 / 12.3K
     pops: { x, y, t0, life, draw(X, p, a) }      a pop is an object with its own painter; A.pop(p) adds it, A.slot(key, make) reuses a live one */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, GY = 126, COL = E.COL, R = Math.round, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, rngF = E.rng;
  var STEP = 1000 / 60;

  /* ------------------------------------------------------------ the 3 x 5 pixel font (digits from the dojo, letters added) */
  var G = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
    '+': '000010111010000', '-': '000000111000000', 'x': '000101010101000', ',': '000000000010100', '.': '000000000000010', '!': '010010010000010', '%': '101001010100101', '>': '100010001010100', '/': '001001010100100', ':': '000010000010000', '?': '111001010000010', ' ': '000000000000000',
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101',
    N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111' };
  function width(str, s) { return str.length * 4 * s - s; }
  function txt(X, str, cx, y, s, col, shade, o) {
    o = o || {}; str = String(str).toUpperCase(); s = Math.max(1, R(s)); var w = width(str, s), x = R(cx - w / 2), ow = o.ow === undefined ? (s >= 3 ? 2 : 1) : o.ow, i, r, q, b;
    y = R(y);
    if (ow) { X.fillStyle = o.ink || COL.ink; for (i = 0; i < str.length; i++) { b = G[str[i]]; if (!b) continue; for (r = 0; r < 5; r++) for (q = 0; q < 3; q++) if (b[r * 3 + q] === '1') X.fillRect(x + i * 4 * s + q * s - ow, y + r * s - ow, s + 2 * ow, s + 2 * ow + (o.drop || 0)); } }
    for (i = 0; i < str.length; i++) { b = G[str[i]]; if (!b) continue; for (r = 0; r < 5; r++) for (q = 0; q < 3; q++) if (b[r * 3 + q] === '1') { X.fillStyle = (r >= 3 && shade) ? shade : (o.top && r === 0 ? o.top : col); X.fillRect(x + i * 4 * s + q * s, y + r * s, s, s); } }
    return w;
  }
  function fmt(n) { n = Math.round(n); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function short(n) { n = Math.round(n); if (n < 10000) return fmt(n); if (n < 1e6) return (n / 1000).toFixed(n < 1e5 ? 1 : 0).replace('.0', '') + 'K'; return (n / 1e6).toFixed(1).replace('.0', '') + 'M'; }

  /* ------------------------------------------------------------ tiers */
  var TIER = {
    fod: { hp: 60, dmg: 8, every: 1400, wind: 300, ids: ['m1_grunt', 'm1_tin', 'm1_kelp', 'm1_hermit'], bar: 12 },
    reg: { hp: 220, dmg: 25, every: 1600, wind: 500, ids: ['m1_brawler', 'm1_swinger', 'm1_netter', 'm1_eel', 'm1_dancer'], bar: 18 },
    eli: { hp: 900, dmg: 60, every: 2400, wind: 800, ids: ['m1_quarter', 'm1_chief'], bar: 26, elite: 1 },
    boss: { hp: 6000, dmg: 250, every: 5200, wind: 1500, ids: ['brasswick'], bar: 0, boss: 1 } };
  var ELC = { fire: { col: '#FFB03C', shade: '#E8402C', dk: '#7A1622', word: 'FIRE' }, ice: { col: '#C8F4FF', shade: '#5FD4FF', dk: '#2A6FB0', word: 'ICE' }, bolt: { col: '#FFF06A', shade: '#FFC21C', dk: '#7A5A08', word: 'BOLT' },
    poison: { col: '#B8F07C', shade: '#3FBF5F', dk: '#1E6A3A', word: 'VENOM' }, water: { col: '#9FE8FF', shade: '#2FA4C8', dk: '#1B4E8A', word: 'TIDE' }, steel: { col: '#FFF4D8', shade: '#C9A0FF', dk: '#3A1E6C', word: 'SKILL' } };

  /* ------------------------------------------------------------ figures */
  var HANDLES = {}, TOPS = {};
  var HALF = false;   // 10 foes: every figure is drawn at half size (the dojo's own halving, as its bosses), so a crowd fits the lane
  function halfOf(h) { var c = {}; for (var k in h) c[k] = h[k]; c.half = true; c.id = h.id + 'h'; return c; }
  function handle(id, half) { if (half === undefined) half = HALF; if (id === 'brasswick') half = false; var key = id + (half ? 'H' : ''); if (HANDLES[key]) return HANDLES[key]; var h = id === 'brasswick' ? E.bossH('brasswick') : E.foeH(id); if (half) h = halfOf(h); HANDLES[key] = h; return h; }
  function heroH(half) { if (half === undefined) half = HALF; if (!half) return E.hero; return HANDLES.heroH || (HANDLES.heroH = halfOf(E.hero)); }
  function hTop() { return headTop(heroH()); }
  function headTop(h) { var k = h.id; if (TOPS[k] !== undefined) return TOPS[k]; var c = E.spr(h, 'idle', 0, true, '', '', 0), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, top = 130;
    for (var y = 0; y < 150 && top === 130; y++) for (var x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 100) { top = y; break; } TOPS[k] = 130 - top; return TOPS[k]; }
  function alen(h, an) { return Math.max(1, window.PEOPLE.len(h, an) || 1); }

  /* ------------------------------------------------------------ background: the swarm deck (dojo palette 'deck') + mast, moon, lanterns */
  var BG = null;
  function bg() {
    if (BG) return BG; var p = E.PAL.deck, c = document.createElement('canvas'); c.width = W; c.height = H; var b = c.getContext('2d'), i, o = GY - 150;
    b.fillStyle = p.sky; b.fillRect(0, 0, W, H); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, W, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, W, 22);
    b.fillStyle = p.star; for (i = 0; i < 22; i++) b.fillRect((i * 71 + 13) % W, 6 + (i * 17) % 44, 1, 1);
    b.fillStyle = '#FFF4D8'; E.disc(b, 214, 22, 10, 1); b.fillStyle = '#E0CFA0'; E.disc(b, 210, 19, 2, 1); E.disc(b, 218, 25, 2, 1);
    b.fillStyle = '#141A44'; for (var x = 146; x < W; x++) { var hh = R(5 + 4 * Math.sin((x - 146) * 0.045) + 2 * Math.sin(x * 0.17)); if (hh > 0) b.fillRect(x, 98 + o - hh + 12, 1, hh); }
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, W, 20); b.fillStyle = p.seaL; for (i = 0; i < 30; i++) b.fillRect((i * 37) % W, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = '#4A2E1A'; b.fillRect(15, 0, 6, 100); b.fillStyle = '#7A4E2C'; b.fillRect(16, 0, 1, 100); b.fillStyle = '#4A2E1A'; b.fillRect(0, 11, 52, 3);
    for (x = 0; x < 48; x++) { var bot = R(58 + 4 * Math.sin(x / 48 * Math.PI)); b.fillStyle = x > 40 ? '#A8946C' : (x % 12 === 6 ? '#8C7A58' : '#D8C8A0'); b.fillRect(x, 14, 1, bot - 14); b.fillStyle = '#A8946C'; b.fillRect(x, bot - 3, 1, 3); }
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, W, 6); b.fillStyle = p.post; for (i = 0; i < W; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, W, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, W, 12); b.fillStyle = p.deck; b.fillRect(0, 142 + o, W, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, W, 2);
    b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, W, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % W, 148 + o + (i % 8) * 7, 1, 7);
    [44, 150, 236].forEach(function (lx) { b.fillStyle = COL.ink; b.fillRect(lx, 90 + o + 24, 1, 3); b.fillRect(lx - 3, 92 + o + 24, 7, 7); b.fillStyle = COL.fire; b.fillRect(lx - 2, 93 + o + 24, 5, 5); b.fillStyle = COL.pale; b.fillRect(lx - 1, 94 + o + 24, 3, 2); });
    BG = c; return c;
  }

  /* ------------------------------------------------------------ the fight */
  var S = null, ITEM = null;
  var HX = 58;
  function slotX(i, n) { if (n <= 1) return 128; if (n <= 3) return 116 + i * 30; return 104 + i * 14; }
  function slotY(i, n) { return n > 3 ? (i & 1 ? -5 : 0) : 0; }
  function reset(item, n, seed) {
    ITEM = item; HALF = n > 3; var p = {}, k, d = { n: n, cardEvery: 3200, crit: 0.15, flurry: 0, flurryDmg: [14, 24], cleave: n > 3 ? 2 : 1, aoe: n > 3, scale: 1, dodge: 0, block: 0, miss: 0, parry: 0, lifesteal: 0, regen: 0, elements: ['steel'], tiers: null, attackers: 3, speed: 600, finish: 0.25, cardFinish: true, foeDmgK: 1 };
    for (k in d) p[k] = d[k]; var ip = item.params ? item.params(n) : {}; for (k in ip) p[k] = ip[k];
    S = { t: 0, p: p, rng: rngF(seed || 7), hero: { hp: 1000 * p.scale, max: 1000 * p.scale, swingT: -9999, castT: -9999, hurtT: -9999, dodgeT: -9999, nextSwing: 500, nextCard: p.firstCard || 1800, cardI: 0 },
      foes: [], pops: [], fx: [], shake: [], kills: 0, streak: 0, streakT: -9999, coins: 0, coinShow: 0, total: 0, waveKills: 0, wave: 1, spawnI: 0, ev: [], dmgDealt: 0, dmgTaken: 0, words: [], log: { hits: 0, kills: 0, hurts: 0, heals: 0, pops: 0, maxPops: 0 } };
    for (var i = 0; i < n; i++) spawn(i, -i * 40 - 1);
    if (item.init) item.init(S, API);
  }
  function tierOf(i) { var t = S.p.tiers; if (t) return t[i % t.length]; return S.p.n > 3 ? (i % 4 === 3 ? 'reg' : 'fod') : 'reg'; }
  function spawn(slot, delay) {
    var tn = tierOf(S.spawnI), T = TIER[tn], ids = T.ids, id = ids[S.spawnI % ids.length], h = handle(id); S.spawnI++;
    var hp = T.hp * S.p.scale * (S.p.hpK || 1);
    var f = { slot: slot, tier: tn, T: T, id: id, h: h, hp: hp, max: hp, x: W + 30, tx: slotX(slot, S.p.n), yo: slotY(slot, S.p.n), enterT: S.t + Math.max(0, delay || 0), state: 'walk', hitT: -9999, nextAtk: 0, windT: 0, atkT: -9999, dead: false, deadT: 0, top: headTop(h), ghost: hp, ghostT: 0, seed: S.spawnI * 13 };
    if (T.boss) { f.tx = 168; f.top = 64; }
    f.nextAtk = f.enterT + 900 + S.rng() * T.every; S.foes.push(f); return f;
  }
  function alive() { return S.foes.filter(function (f) { return !f.dead && S.t >= f.enterT && f.state !== 'walk'; }); }
  function front() { var a = alive(); a.sort(function (a1, b1) { return a1.x - b1.x; }); return a; }
  function headY(f) { return GY + f.yo - f.top; }
  function emit(ev) { ev.t = S.t; if (ITEM.on) ITEM.on(ev, API); else BASE.on(ev, API); if (ev.k === 'hit') S.log.hits++; }

  function damage(f, dmg, o) {
    o = o || {}; if (f.dead) return; var before = f.hp, real = Math.round(dmg); f.hp -= real; f.hitT = S.t; f.kb = o.kb || (o.card ? 5 : 2);
    var kill = f.hp <= 0, over = kill ? real - before : 0; S.dmgDealt += real; S.total += real;
    var ev = { k: 'hit', f: f, dmg: real, crit: !!o.crit, card: !!o.card, el: o.el || null, kill: kill, over: over, before: before, fin: !!o.fin, multi: o.multi || null, group: o.group || null, x: f.x - 4, y: headY(f) + 10 };
    fx({ type: 'star', x: ev.x + (S.rng() - 0.5) * 6, y: ev.y + 4 + (S.rng() - 0.5) * 6, L: o.card ? 12 : o.crit ? 10 : 6, col: o.card ? (ELC[o.el] || ELC.steel).shade : o.crit ? COL.orange : COL.gold, life: o.card ? 160 : 110 });
    if (S.p.lifesteal && !o.card) { var hv = Math.max(1, Math.round(real * S.p.lifesteal)); if (S.hero.hp < S.hero.max) { S.hero.hp = Math.min(S.hero.max, S.hero.hp + hv); emit({ k: 'heal', v: hv, from: f, x: HX, y: GY - hTop() + 4 }); S.log.heals++; } }
    emit(ev);
    if (kill) { f.dead = true; f.deadT = S.t; f.state = 'dead'; f.vx = 90 + S.rng() * 80 + (o.card ? 60 : 0); f.vy = -(140 + S.rng() * 90); S.kills++; S.waveKills++;
      S.streak = S.t - S.streakT < 2600 ? S.streak + 1 : 1; S.streakT = S.t; S.log.kills++;
      var pay = Math.round((f.T.elite ? 40 : f.T.boss ? 400 : f.tier === 'reg' ? 8 : 3) * (o.fin ? 3 : 1)); S.coins += pay;
      emit({ k: 'kill', f: f, streak: S.streak, pay: pay, fin: !!o.fin, over: over, x: ev.x, y: ev.y });
      if (S.waveKills >= (S.p.waveSize || 12)) { S.waveKills = 0; S.wave++; emit({ k: 'wave', wave: S.wave }); }
      var sl = f.slot, n = S.p.n; setTimeoutSim(function () { spawn(sl, 0); }, n > 3 ? 700 + S.rng() * 600 : 650); }
  }
  var TIMERS = [];
  function setTimeoutSim(fn, ms) { TIMERS.push({ t: S.t + ms, fn: fn }); }
  function fx(f) { f.t0 = S.t; f.seed = f.seed || Math.floor(S.rng() * 1e6); S.fx.push(f); }
  function rint(a, b) { return Math.round(a + (b - a) * S.rng()); }

  function heroStep() {
    var h = S.hero, p = S.p, t = S.t, tgt;
    if (t >= h.nextSwing) {
      var fr = front(); if (fr.length) { h.swingT = t; h.nextSwing = t + p.speed; tgt = fr[0];
        fx({ type: 'arc', x: tgt.x - 2, y: GY + tgt.yo - 2, r: HALF ? 12 : 20, a0: -2.1, a1: 0.7, th: HALF ? 3 : 5, life: 130 });
        if (p.flurry) { var nh = typeof p.flurry === 'function' ? p.flurry(S.rng) : p.flurry, id = 'm' + t; h.nextSwing = t + Math.max(p.speed, nh * 70 + 500);
          for (var j = 0; j < nh; j++) (function (j) { setTimeoutSim(function () { var fr2 = front(); var f2 = fr2.indexOf(tgt) >= 0 ? tgt : fr2[0]; if (!f2) return; var cr = S.rng() < p.crit; damage(f2, rint(p.flurryDmg[0], p.flurryDmg[1]) * p.scale * (cr ? 2 : 1), { crit: cr, multi: { i: j, n: nh, id: id + f2.slot }, kb: 1 }); if (j % 2 === 0) fx({ type: 'arc', x: f2.x - 2, y: GY + f2.yo - 2, r: 16 + (j % 3) * 3, a0: j % 2 ? -0.5 : -2.4, a1: j % 2 ? 2 : 0.4, th: 3, life: 90 }); }, 150 + j * 75); })(j);
        } else setTimeoutSim(function () { var fr2 = front().slice(0, p.cleave); fr2.forEach(function (f2, i) { if (i === 0 && S.rng() < p.miss) { emit({ k: 'miss', f: f2, x: f2.x - 4, y: headY(f2) + 10 }); return; } var cr = S.rng() < p.crit; damage(f2, rint(40, 60) * p.scale * (cr ? 2 : 1) * (i ? 0.6 : 1), { crit: cr }); }); }, 150);
      }
    }
    if (t >= h.nextCard && p.cardEvery) {
      var fr3 = front(); if (fr3.length) { var low = fr3.filter(function (f) { return f.hp / f.max < p.finish && f.tier !== 'fod'; });
        if (p.waitFinish && !low.length && t - h.nextCard < p.waitFinish) return;   // like MANUAL: hold the card until something can be finished (max waitFinish ms)
        h.castT = t; h.nextCard = t + p.cardEvery; var el = p.elements[h.cardI++ % p.elements.length];
        var targets = low.length && p.cardFinish ? [low[0]] : (p.aoe ? fr3.slice(0, 6) : [fr3[0]]), fin = !!(low.length && p.cardFinish);
        emit({ k: 'card', el: el, fin: fin, x: targets[0].x, y: headY(targets[0]) });
        targets.forEach(function (f) { cardFx(el, f, fin); });
        setTimeoutSim(function () { targets.forEach(function (f) { if (f.dead) return; var d = rint(250, 600) * p.scale * (p.cardK || 1); if (fin) d = Math.max(d, f.hp + rint(40, 300) * p.scale); damage(f, d, { card: true, el: el, fin: fin, kb: 6, group: { id: 'g' + Math.round(t), n: targets.length, x: targets.reduce(function (q, f2) { return q + f2.x; }, 0) / targets.length - 4 } }); }); shakeAdd(fin ? 3 : 2, 220); }, 260);
      }
    }
    if (p.regen && t % 1000 < STEP && h.hp < h.max) { var rv = Math.min(h.max - h.hp, p.regen); h.hp += rv; emit({ k: 'heal', v: rv, regen: true, x: HX, y: GY - hTop() + 4 }); }
  }
  function cardFx(el, f, fin) {
    var x = f.x - 4, c = ELC[el] || ELC.steel;
    if (el === 'bolt') fx({ type: 'bolt', x: x, y: GY + f.yo - 10, life: 300, w: 3, deep: c.dk, col: c.col });
    else if (el === 'fire') fx({ type: 'pillar', x: x, h: 70, w: 12, life: 420, base: GY + f.yo, cols: ['#7A1622', '#E8402C', '#FF8A2C', '#FFD23C'] });
    else if (el === 'ice') fx({ type: 'pillar', x: x, h: 50, w: 10, life: 420, base: GY + f.yo, cols: ['#2A6FB0', '#5FD4FF', '#C8F4FF', '#FFFFFF'] });
    else if (el === 'poison') fx({ type: 'puff', x: x, y: GY + f.yo - 20, n: 14, r: 18, life: 500, cols: ['#3FBF5F', '#B8F07C', '#1E6A3A'] });
    else if (el === 'water') fx({ type: 'pillar', x: x, h: 60, w: 11, life: 420, base: GY + f.yo, cols: ['#1B4E8A', '#2FA4C8', '#9FE8FF', '#FFFFFF'] });
    else fx({ type: 'line', x0: x - 26, y0: GY + f.yo - 44, x1: x + 18, y1: GY + f.yo + 2, w: fin ? 5 : 3, life: 260, col: COL.pale });
    fx({ type: 'ring', x: x, y: GY + f.yo - 20, r0: 4, r1: fin ? 34 : 24, th: 3, life: 260, col: c.shade });
  }
  function shakeAdd(a, d) { S.shake.push({ t: S.t, a: a, d: d }); }

  function foeStep(f) {
    var t = S.t, p = S.p, h = S.hero;
    if (f.dead) return;
    if (t < f.enterT) return;
    if (f.state === 'walk') { f.x -= 2.4 * (f.T.boss ? 0.6 : 1); if (f.x <= f.tx) { f.x = f.tx; f.state = 'idle'; } return; }
    if (f.ghostT < f.hitT) { f.ghostHold = t + 260; f.ghostT = f.hitT; }
    if (t > (f.ghostHold || 0)) f.ghost = Math.max(f.hp, f.ghost - f.max * 0.012);
    var idx = front().indexOf(f); if (idx < 0 || idx >= p.attackers) { f.nextAtk = Math.max(f.nextAtk, t + 400); return; }
    if (f.state === 'idle' && t >= f.nextAtk) { f.state = 'wind'; f.windT = t; emit({ k: 'wind', f: f }); }
    if (f.state === 'wind' && t - f.windT >= f.T.wind) { f.state = 'idle'; f.atkT = t; f.nextAtk = t + f.T.every * (0.85 + S.rng() * 0.3); enemyHits(f); }
  }
  function enemyHits(f) {
    var p = S.p, h = S.hero, dmg = Math.round(f.T.dmg * p.scale * p.foeDmgK * (0.85 + S.rng() * 0.3)), r = S.rng();
    var ev = { k: 'hurt', f: f, dmg: dmg, x: HX, y: GY - hTop() + 4, big: f.T.boss || f.T.elite };
    if (r < p.dodge) { h.dodgeT = S.t; emit({ k: 'dodge', f: f, x: HX, y: GY - hTop() + 4 }); return; }
    if (r < p.dodge + p.parry) { emit({ k: 'parry', f: f, x: HX, y: GY - hTop() + 4 }); damage(f, dmg * 2, { kb: 6 }); return; }
    if (r < p.dodge + p.parry + p.block) { ev.blocked = dmg; ev.dmg = Math.round(dmg / 2); ev.k = 'block'; }
    h.hp -= ev.dmg; h.hurtT = S.t; S.dmgTaken += ev.dmg; S.log.hurts++;
    fx({ type: 'star', x: HX + 6, y: GY - hTop() / 2, L: ev.big ? 12 : 6, col: COL.red, life: 120 });
    if (ev.big) shakeAdd(f.T.boss ? 4 : 2, 260);
    emit(ev);
    if (h.hp < h.max * 0.15) { var v = h.max - h.hp; h.hp = h.max; emit({ k: 'heal', v: v, big: true, word: 'SECOND WIND', x: HX, y: GY - hTop() + 4 }); S.log.heals++; }
  }
  function step() {
    S.t += STEP; var i;
    for (i = 0; i < TIMERS.length; i++) if (TIMERS[i].t <= S.t) { var tm = TIMERS[i]; TIMERS.splice(i--, 1); tm.fn(); }
    heroStep(); S.foes.forEach(foeStep);
    S.foes = S.foes.filter(function (f) { return !f.dead || S.t - f.deadT < 1400; });
    S.pops = S.pops.filter(function (p) { return S.t - p.t0 < p.life && !p.gone; });
    S.fx = S.fx.filter(function (f) { return S.t - f.t0 < (f.life || 300); });
    S.coinShow += (S.coins - S.coinShow) * 0.15; if (Math.abs(S.coins - S.coinShow) < 0.5) S.coinShow = S.coins;
    if (ITEM.step) ITEM.step(S, API);
    S.log.maxPops = Math.max(S.log.maxPops, S.pops.length);
  }

  /* ------------------------------------------------------------ drawing */
  var X = null, D = null, wc = null;
  function draw() {
    if (!S) return;
    var ox = 0, oy = 0; S.shake.forEach(function (s) { var a = S.t - s.t; if (a >= 0 && a < s.d) { var k = 1 - a / s.d; ox += R(s.a * k * k * ((Math.floor(a / 33) & 1) ? -1 : 1)); } });
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(bg(), ox, oy); X.setTransform(1, 0, 0, 1, ox, oy);
    if (ITEM.under) ITEM.under(X, S, API);
    var fs = S.foes.slice().sort(function (a, b) { return a.yo - b.yo || b.x - a.x; });
    fs.forEach(function (f) { if (S.t < f.enterT || f.dead) return; X.fillStyle = 'rgba(10,6,20,0.45)'; X.fillRect(R(f.x - 10 - (f.T.boss ? 10 : 0)), GY + f.yo - 1, f.T.boss ? 40 : 20, 2); });
    X.fillStyle = 'rgba(10,6,20,0.45)'; X.fillRect(HX - 10, GY - 1, 20, 2);
    fs.forEach(drawFoe);
    drawHero();
    S.fx.forEach(function (f) { var a = S.t - f.t0, fn = E.FXT[f.type]; if (fn) fn(X, f, a, a / (f.life || 300), S.t); });
    fs.forEach(function (f) { if (!f.dead && S.t >= f.enterT) (ITEM.bar || bar)(X, f, S, API); });
    heroBar(X);
    if (ITEM.hud) ITEM.hud(X, S, API); else coinHud(X);
    S.pops.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); }).forEach(function (p) { var a = S.t - p.t0; if (a >= 0) p.draw(X, p, a, S); });
    if (ITEM.over) ITEM.over(X, S, API);
    X.setTransform(1, 0, 0, 1, 0, 0);
    D.drawImage(wc, 0, 0, W * 5, H * 5);
    if (ITEM.hi) ITEM.hi(D, S, API);
  }
  function drawFoe(f) {
    if (S.t < f.enterT) return; var t = S.t, anim = 'idle', tick = Math.floor((t / 100 + f.seed)) % 8, mode = '', x = f.x, y = GY + f.yo, rot = 0;
    if (f.state === 'walk') { anim = 'walkin'; tick = Math.floor(t / 60) & 3; }
    if (f.dead) { var a = (t - f.deadT) / 1000; x = f.x + f.vx * a; y = GY + f.yo + f.vy * a + 0.5 * 600 * a * a; anim = 'tumble'; tick = Math.floor(a * 20) & 3; if (y > H + 40 || x > W + 50) return;
      if (a < 0.08) { anim = 'hurt_air'; tick = 0; } }
    else if (t - f.hitT < 380) { anim = f.T.boss ? 'stagger' : 'hit'; tick = Math.min(3, 1 + Math.floor((t - f.hitT) / 100)); x += (f.kb || 2) * eo((t - f.hitT) / 90) * (1 - (t - f.hitT) / 380); if (t - f.hitT < 70) mode = 'tint:#FF5A2C:0.55'; }
    else if (f.state === 'wind') { var u = (t - f.windT) / f.T.wind; anim = 'windup'; tick = Math.min(alen(f.h, 'windup') - 1, Math.floor(u * alen(f.h, 'windup'))); if (u > 0.6 && (Math.floor(t / 60) & 1)) mode = 'tint:#FF2E2E:0.35'; }
    else if (t - f.atkT < 300) { anim = 'attack'; tick = Math.min(alen(f.h, 'attack') - 1, Math.floor((t - f.atkT) / 300 * alen(f.h, 'attack'))); x -= 6 * Math.sin(Math.PI * (t - f.atkT) / 300); }
    if (f.T.elite && !f.dead) { X.fillStyle = 'rgba(122,63,208,0.35)'; E.disc(X, f.x, y - 1, 3, 1); X.fillRect(R(f.x - 14), y - 2, 28, 3); }
    E.fig(X, f.h, { anim: anim, tick: tick, x: x, y: y, flip: true, mode: mode, rot: rot });
  }
  function drawHero() {
    var h = S.hero, t = S.t, anim = 'idle', tick = Math.floor(t / 100) % 8, x = HX, mode = '';
    var HH = heroH();
    if (t - h.castT < 420) { anim = 'cast'; tick = Math.min(alen(HH, 'cast') - 1, Math.floor((t - h.castT) / 420 * alen(HH, 'cast'))); }
    else if (t - h.swingT < 330) { anim = 'attack'; tick = Math.min(alen(HH, 'attack') - 1, Math.floor((t - h.swingT) / 330 * alen(HH, 'attack'))); }
    if (t - h.hurtT < 200) { anim = 'hit'; tick = 1 + Math.floor((t - h.hurtT) / 70); x -= 2; if (t - h.hurtT < 60) mode = 'tint:#FF3A2C:0.5'; }
    if (t - h.dodgeT < 300) { var u = (t - h.dodgeT) / 300, dx = -14 * Math.sin(Math.PI * u); E.fig(X, HH, { anim: 'dash', tick: 1, x: HX + dx * 0.5, mode: 'ghost:#5FD4FF:0.5', trail: E.TRAIL }); x = HX + dx; anim = 'dash'; tick = 1; }
    E.fig(X, HH, { anim: anim, tick: tick, x: x, mode: mode, trail: E.TRAIL });
  }
  /* small enemy bar over the head: dark frame, white ghost trail, red fill. Bosses get a wide named bar at the top. */
  function bar(X, f) {
    if (f.T.boss) return bossBar(X, f);
    var w = f.T.bar, x = R(f.x - 4 - w / 2), y = headY(f) - 6, u = clamp(f.hp / f.max, 0, 1), g = clamp(f.ghost / f.max, 0, 1);
    X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, w + 2, 4); X.fillStyle = '#3A1020'; X.fillRect(x, y, w, 2);
    X.fillStyle = COL.pale; X.fillRect(x, y, R(w * g), 2); X.fillStyle = f.T.elite ? '#C9A0FF' : COL.red; X.fillRect(x, y, Math.max(u > 0 ? 1 : 0, R(w * u)), 2);
    if (u < S.p.finish && f.tier !== 'fod' && (Math.floor(S.t / 160) & 1)) { X.fillStyle = COL.gold; X.fillRect(x - 1, y - 1, w + 2, 1); X.fillRect(x - 1, y + 2, w + 2, 1); }
  }
  function bossBar(X, f) { var w = 120, x = 68, y = 8, u = clamp(f.hp / f.max, 0, 1), g = clamp(f.ghost / f.max, 0, 1);
    X.fillStyle = COL.ink; X.fillRect(x - 2, y - 2, w + 4, 8); X.fillStyle = '#3A1020'; X.fillRect(x, y, w, 4); X.fillStyle = COL.pale; X.fillRect(x, y, R(w * g), 4); X.fillStyle = COL.red; X.fillRect(x, y, R(w * u), 4); X.fillStyle = '#FF8070'; X.fillRect(x, y, R(w * u), 1);
    X.fillStyle = COL.ink; for (var i = 1; i < 4; i++) X.fillRect(x + R(w * i / 4), y, 1, 4); txt(X, 'BRASSWICK', 128, y + 7, 1, '#FF8070', null); }
  function heroBar(X) {
    var h = S.hero, u = clamp(h.hp / h.max, 0, 1), x = HX - 11, y = GY - hTop() - 6, w = 22;
    X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, w + 2, 4); X.fillStyle = '#1E3A20'; X.fillRect(x, y, w, 2); X.fillStyle = COL.grn; X.fillRect(x, y, R(w * u), 2);
    // the big one by the cards (bottom left plate)
    var bx = 6, by = 132, bw = 70; X.fillStyle = COL.ink; X.fillRect(bx - 2, by - 2, bw + 4, 9); X.fillStyle = '#1E3A20'; X.fillRect(bx, by, bw, 5);
    X.fillStyle = S.t - h.hurtT < 120 ? COL.pale : COL.grn; X.fillRect(bx, by, R(bw * u), 5); X.fillStyle = COL.grnL; X.fillRect(bx, by, R(bw * u), 1);
    txt(X, fmt(Math.max(0, h.hp)), bx + bw + 4 + width(fmt(Math.max(0, h.hp)), 1) / 2, by, 1, COL.pale, null);
  }
  function coinHud(X) { X.fillStyle = COL.ink; X.fillRect(219, 3, 9, 9); X.fillStyle = COL.goldD; X.fillRect(220, 4, 7, 7); X.fillStyle = COL.gold; X.fillRect(220, 4, 6, 6); X.fillStyle = COL.pale; X.fillRect(221, 5, 2, 2);
    var s = fmt(S.coinShow); txt(X, s, 231 + width(s, 1) / 2, 5, 1, COL.gold, null); }

  /* ------------------------------------------------------------ the BASE pop-ups (every item falls back to these) */
  function rise(p, a, d) { return p.y - (d === undefined ? 10 : d) * eo(a / 360); }
  function blinkOut(p, a) { return a > p.life - 140 && (Math.floor(a / 45) & 1); }
  var BASE = { on: function (ev, A) {
    if (ev.k === 'hit') { var s = ev.card ? 2 : ev.crit ? 2 : 1, col = ev.card ? (ELC[ev.el] || ELC.steel).col : ev.crit ? COL.gold : COL.pale, sh = ev.card ? (ELC[ev.el] || ELC.steel).shade : ev.crit ? COL.orange : '#C8C0B0';
      A.pop({ x: ev.x + A.jit(5), y: ev.y - 6, life: ev.card ? 800 : 560, v: A.fmt(ev.dmg) + (ev.crit ? '!' : ''), s: s, col: col, sh: sh, draw: A.styles.rise }); }
    if (ev.k === 'hurt' || ev.k === 'block') A.pop({ x: ev.x - 12 + A.jit(4), y: ev.y - 4, life: 600, v: '-' + ev.dmg, s: ev.big ? 2 : 1, col: '#FF6A50', sh: COL.redD, draw: A.styles.rise });
    if (ev.k === 'heal') A.pop({ x: ev.x - 14, y: ev.y - 10, life: 700, v: '+' + ev.v, s: ev.big ? 2 : 1, col: COL.grnL, sh: COL.grn, draw: A.styles.rise });
    if (ev.k === 'miss') A.pop({ x: ev.x, y: ev.y - 4, life: 500, v: 'MISS', s: 1, col: '#B8B0C8', sh: null, draw: A.styles.rise });
    if (ev.k === 'dodge') A.pop({ x: ev.x - 10, y: ev.y - 6, life: 520, v: 'DODGE', s: 1, col: COL.cyanL, sh: COL.cyan, draw: A.styles.rise });
    if (ev.k === 'parry') A.pop({ x: ev.x, y: ev.y - 6, life: 600, v: 'PARRY', s: 2, col: COL.gold, sh: COL.orange, draw: A.styles.rise });
  } };
  var STY = {
    rise: function (X, p, a) { if (blinkOut(p, a)) return; txt(X, p.v, p.x, rise(p, a), p.s, p.col, p.sh); },
    flat: function (X, p, a) { if (blinkOut(p, a)) return; txt(X, p.v, p.x, p.y, p.s, p.col, p.sh); } };

  /* ------------------------------------------------------------ the API items use */
  var API = { txt: txt, width: width, fmt: fmt, short: short, ELC: ELC, COL: COL, TIER: TIER, eo: eo, ei: ei, lerp: lerp, clamp: clamp, R: R, base: BASE, styles: STY, rise: rise, blinkOut: blinkOut, bar: bar, coinHud: coinHud, fx: fx, shake: shakeAdd, W: W, H: H, GY: GY, HX: HX, headY: headY,
    pop: function (p) { p.t0 = S.t + (p.delay || 0); p.life = p.life || 600; S.pops.push(p); S.log.pops++; return p; },
    slot: function (key, make) { for (var i = 0; i < S.pops.length; i++) if (S.pops[i].key === key && !S.pops[i].gone) return S.pops[i]; var p = make(); p.key = key; return API.pop(p); },
    damage: function (f, d, o) { damage(f, d, o); }, glyphs: G, cardFx: cardFx,
    jit: function (n) { return (S.rng() - 0.5) * 2 * n; }, rnd: function () { return S.rng(); }, later: setTimeoutSim, S: function () { return S; } };

  /* ------------------------------------------------------------ loop */
  var LOOP = { speed: 1, paused: false, last: 0, acc: 0 };
  function frame(now) { var dt = LOOP.last ? Math.min(100, now - LOOP.last) : 16; LOOP.last = now;
    if (S && !LOOP.paused) { LOOP.acc += dt * LOOP.speed; var n = 0; while (LOOP.acc >= STEP && n < 8) { step(); LOOP.acc -= STEP; n++; } if (n >= 8) LOOP.acc = 0; }
    try { draw(); } catch (e) { (window.PEOPLE.errors || []).push('p1 draw: ' + e.message); }
    requestAnimationFrame(frame); }
  function start(cb) {
    window.M1CAST.install();
    E.boot(function () {
      D = document.getElementById('lab').getContext('2d'); D.imageSmoothingEnabled = false;
      wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
      Object.keys(TIER).forEach(function (k) { TIER[k].ids.forEach(function (id) { [false, true].forEach(function (hf) { var h = handle(id, hf); headTop(h); ['idle', 'hit', 'windup', 'attack', 'walkin', 'tumble'].forEach(function (an) { for (var i = 0; i < alen(h, an); i++) E.spr(h, an, i, true, '', '', 0); }); }); }); });
      [false, true].forEach(function (hf) { var h = heroH(hf); headTop(h); ['idle', 'attack', 'cast', 'hit', 'dash'].forEach(function (an) { for (var i = 0; i < alen(h, an); i++) E.spr(h, an, i, false, E.TRAIL, '', 0); }); });
      requestAnimationFrame(frame); cb && cb(); });
  }
  window.P1K = { start: start, reset: function (item, n, seed) { TIMERS = []; reset(item, n, seed); LOOP.acc = 0; }, step: step, draw: draw, LOOP: LOOP, API: API, txt: txt, width: width, fmt: fmt, short: short, TIER: TIER, ELC: ELC,
    seek: function (item, n, ms, seed) { TIMERS = []; reset(item, n, seed); while (S.t < ms) step(); LOOP.paused = true; draw(); return S.t; },
    state: function () { if (!S) return null; return { t: Math.round(S.t), heroHp: S.hero.hp, foes: S.foes.filter(function (f) { return !f.dead; }).map(function (f) { return { tier: f.tier, hp: Math.round(f.hp), max: f.max }; }), pops: S.pops.length, kills: S.kills, coins: S.coins, dealt: S.dmgDealt, taken: S.dmgTaken, log: S.log }; } };
})();
