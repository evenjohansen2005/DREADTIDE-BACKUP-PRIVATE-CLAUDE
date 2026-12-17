/* P6 SPLITTER (brief 063, parts lane p6): the engine part. window.SPLIT plays ANY swarm skill clip (s1-s6, or any DJ.def clip)
   against LIVE enemies that have HP, as a HIT (they survive, hurt, react) or as a KILL (the clip's own death), with any number of enemies
   standing where the fight puts them. Built on the dojo engine (../../dojo/engine.js), loaded, never edited; the swarm lanes are loaded, never edited.

   HOW IT WORKS (no clip is rewritten by hand):
   1. build: the clip's own builder (DJ.DEFS[lane][variant]) is run fresh while Clip.prototype.hit, BEATS.deathFx and DJ.foeH are wrapped for that
      one call, so the kit learns every hit (foe, game ms, shown damage, kill?), every piece a death leaves, and can swap the foe's sprite.
   2. damage: the clip's shown numbers are only WEIGHTS. The fight says how much the card deals (power); each hit gets power x its share,
      and every number the clip shows is rewritten to the fight's number (count-ups too).
   3. HIT: the death is taken off (death, kill mark, shards/halves/coin pieces of that death); after the old kill moment the foe settles:
      falls back to the deck if he was in the air, staggers (hit pose 300 ms), stands. KILL: the clip is kept; the bar empties exactly on its kill hit.
   4. crowd: other enemies are real engine foes added to the clip, so they get the engine's own hit pose, white flash, knockback and death kinds.
      How the skill reaches them is one word: single | cleave | splash | pierce | chain | all (+ pct). They die when their HP runs out.
   5. bars: every enemy has an HP bar (fodder / regular / elite sizes), a ghost trail, FINISH at 25% or less; the captain has a bar over his head
      and a plate bar. Drawn in the 'hud' layer, following shake, camera zoom and the shift.
   6. shift: the clip's strike slot is DJ.FX+6. If the fight's target stands elsewhere (targetX), the whole action layer is shifted to it
      (the deck background stays still; crowd foes are compensated so they stay where the fight put them).

   API (all pure functions of game time, like the engine):
     SPLIT.analyze(key)              -> { key, real, hits, dmg, kills, foes, deaths, flags, asHit, needs }   (key = 's1/keelF', 's2/smokefan_f', ...)
     SPLIT.build(key, opt)           -> plan { key, clip, mode, enemies[], hero, power, overkill, killed, real }   (registers the clip as 'p6/<uid>')
     SPLIT.play(key, opt)            -> plan, and the engine loops that clip (DJ.S.list = [plan.key])
     SPLIT.hpAt(plan, i, g)          -> HP of enemy i at game ms g;  SPLIT.after(plan) -> HP of every enemy after the clip (the fight's new state)
     SPLIT.layout(n, o)              -> x positions for n enemies right of the slot (two rows when the deck is full)
     SPLIT.TIERS                     -> { fodder, regular, elite } HP / bar width / attack (brainstorm 31 numbers; knobs)
   opt = { mode: 'hit' | 'kill' | 'auto', power: 420, target: { id, hp, max, tier }, crowd: [{ id, hp, max, tier, x?, row? }],
           spread: 'single' | 'cleave' | 'splash' | 'pierce' | 'chain' | 'all', pct: 0.4, crowdDeath: 'same' | 'launch' | 'pop' | 'shatter' | 'split' | 'bounce' | 'sink',
           hero: { hp, max }, counter: true (a survivor hits back after a HIT), targetX: 190 (shift), bars: true, tag: true, crit: 0.15 } */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, K = E.K, COL = E.COL, Clip = E.Clip, Foe = E.Foe, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS;
  var SLOT = FX + 6;
  var TIERS = {
    fodder: { hp: 60, bar: 12, atk: 8, word: '' },
    regular: { hp: 220, bar: 16, atk: 25, word: '' },
    elite: { hp: 900, bar: 24, atk: 60, word: 'ELITE' }
  };
  var CS = { bg: '#140C1C', back: '#3A1E2A', red: '#E8402C', redL: '#FF7A5A', redD: '#7A1622', ghost: '#FFF4D8', gold: '#FFD23C', goldD: '#C98A1C', grn: '#3FBF5F', grnL: '#B8F07C', grnD: '#1E6A3A', vio: '#C9A0FF' };

  /* ------------------------------------------------------------ a fresh clip with its hit log */
  function raw(key, ids) {
    var sp = key.split('/'), fn = E.DEFS[sp[0]] && E.DEFS[sp[0]][sp[1]];
    if (!fn) throw new Error('SPLIT: no clip ' + key);
    var log = [], ph = Clip.prototype.hit, pd = B.deathFx, pf = E.foeH, seen = {}, order = [];
    Clip.prototype.hit = function (foe, g, o) { var n0 = this.nums.length, f0 = this.fx.length, d0 = foe.death; ph.call(this, foe, g, o); log.push({ c: this, foe: foe, g: g, dmg: +(o && o.dmg) || 0, kill: !!(o && o.kill) && !d0, o: o || {}, nums: this.nums.slice(n0), fx: this.fx.slice(f0) }); };
    B.deathFx = function (c, f) { var f0 = c.fx.length; var r = pd.apply(this, arguments); c.fx.slice(f0).forEach(function (x) { x._death = f; }); return r; };
    if (ids) E.foeH = function (id) { if (!(id in seen)) { seen[id] = order.length; order.push(id); } var m = ids[seen[id]]; return pf(m || id); };
    var c;
    try { c = fn(); } finally { Clip.prototype.hit = ph; B.deathFx = pd; E.foeH = pf; }
    return { c: c, log: log.filter(function (l) { return l.c === c; }), src: key };
  }

  /* ------------------------------------------------------------ analysis of one clip (for the table) */
  function analyze(key) {
    var r = raw(key), c = r.c, f0 = c.foes[0], hits = r.log.filter(function (l) { return l.foe === f0; });
    var killHit = hits.filter(function (l) { return l.kill; })[0], kG = killHit ? killHit.g : null;
    var flags = {
      foes: c.foes.length,
      own: c.foes.some(function (f) { return f.visible !== Foe.prototype.visible; }),
      path: c.foes.some(function (f) { return f.posAt !== Foe.prototype.posAt; }),
      lift: c.foes.some(function (f) { return !!f.lift; }),
      pose: c.foes.some(function (f) { return !!f.pose; }),
      timeline: !!c.realKeys,
      deathFx: c.fx.filter(function (x) { return x._death; }).length,
      loose: c.nums.length - r.log.reduce(function (s, l) { return s + l.nums.length; }, 0),
      afterKill: kG === null ? 0 : hits.filter(function (l) { return l.g > kG; }).length,
      boss: c.foes.some(function (f) { return f.half; })
    };
    var deaths = c.foes.map(function (f) { return f.death ? f.death.kind : null; });
    var dmgHits = hits.filter(function (l) { return l.dmg > 0; }).length, before = kG === null ? hits.length : hits.filter(function (l) { return l.g < kG; }).length;
    var needs = [], asHit = 'yes';
    if (!hits.length) { asHit = 'no'; needs.push('no hit on the foe through Clip.hit (the clip draws its own blow)'); }
    if (before === 0 && hits.length) { asHit = 'weak'; needs.push('one blow = the kill: as a HIT it is a single stagger'); }
    if (flags.own) { if (asHit === 'yes') asHit = 'fix'; needs.push('the skill draws the foe itself for a while (T.own): hide/return needs a hand check'); }
    if (flags.timeline) needs.push('time runs backwards (piecewise timeline): the bar refills in the rewind');
    if (kG !== null && flags.path) needs.push('foe path after the kill is frozen; checked by eye');
    if (deaths.filter(Boolean).length > 1) needs.push(deaths.filter(Boolean).length + ' foes in the clip: maps to a crowd of ' + c.foes.length);
    if (kG === null) needs.push('no kill in the clip: the kit adds a launch death on the last hit');
    // settle check: where is the foe at the end with its death taken away?
    if (kG !== null) { var keep = f0.death; f0.death = null; var p = f0.posAt(Math.min(c.dur, kG)); f0.death = keep; if (p.x < HX + 10 || p.x > W - 8) { if (asHit === 'yes') asHit = 'fix'; needs.push('at the kill moment the foe is off his spot (x ' + R(p.x) + '): settles back by kit'); } }
    return { key: key, name: c.cap || c.name, real: Math.round(c.realDur()), hits: hits.length, dmgHits: dmgHits, before: before, dmg: hits.reduce(function (s, l) { return s + l.dmg; }, 0), kills: c.kills.length, killG: kG, deaths: deaths, flags: flags, asHit: asHit, asKill: kG !== null ? 'yes' : 'added', needs: needs };
  }

  /* ------------------------------------------------------------ crowd layout: right of the slot, two rows when full */
  function layout(n, o) { o = o || {}; var x0 = (o.from || SLOT) + (o.gap || 27), gap = o.gap || 27, out = [], maxX = W - 12, perRow = Math.max(1, Math.floor((maxX - x0) / gap) + 1);
    for (var i = 0; i < n; i++) { var row = i < perRow ? 0 : 1, k = row ? i - perRow : i; out.push({ x: row ? x0 + gap / 2 + k * gap - gap : x0 + k * gap, row: row }); }
    return out; }

  /* ------------------------------------------------------------ fx: a chain arc and a small word */
  E.FXT.p6arc = function (X, f, a, u) { var rr = E.rng(f.seed + Math.floor(a / 33)), n = 6, pts = [[f.x0, f.y0]], i; for (i = 1; i < n; i++) pts.push([lerp(f.x0, f.x1, i / n) + (rr() - 0.5) * 4, lerp(f.y0, f.y1, i / n) + (rr() - 0.5) * 10]); pts.push([f.x1, f.y1]);
    var w = a < 60 ? 2 : 1, lv = u > 0.7 ? 0.5 : 1; for (i = 0; i < n; i++) { X.fillStyle = f.deep || COL.cyanD; E.pline(X, pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, w + 1, lv); } for (i = 0; i < n; i++) { X.fillStyle = f.col || COL.cyanL; E.pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, lv); } };

  /* ------------------------------------------------------------ build */
  var UID = 0, PLANS = {};
  function tierOf(e) { return TIERS[e.tier] || (e.max >= 600 ? TIERS.elite : e.max <= 90 ? TIERS.fodder : TIERS.regular); }
  function build(key, opt) {
    opt = opt || {};
    var tgt = Object.assign({ id: 'cadet', tier: 'elite' }, opt.target || {}); if (!tgt.max) tgt.max = (TIERS[tgt.tier] || TIERS.regular).hp; if (tgt.hp === undefined) tgt.hp = tgt.max;
    var power = opt.power || 420, mode = opt.mode || 'auto'; if (mode === 'auto') mode = power >= tgt.hp ? 'kill' : 'hit';
    var spread = opt.spread || 'single', pct = opt.pct === undefined ? ({ single: 0, cleave: 0.5, splash: 0.4, pierce: 0.7, chain: 0.6, all: 0.8 })[spread] : opt.pct;
    var crowd = (opt.crowd || []).map(function (e) { var o = Object.assign({ id: 'recruit', tier: 'regular' }, e); if (!o.max) o.max = (TIERS[o.tier] || TIERS.regular).hp; if (o.hp === undefined) o.hp = o.max; return o; });
    var ens = [tgt].concat(crowd), r = raw(key, ens.map(function (e) { return e.id; })), c = r.c, log = r.log, cf = c.foes.slice();
    var dx = opt.targetX === undefined ? 0 : R(opt.targetX - (cf[0] ? cf[0].x : SLOT));
    var killG0 = {}; cf.forEach(function (f, i) { killG0[i] = f.death ? f.death.g : null; });
    var deathKind = cf[0] && cf[0].death ? cf[0].death.kind : 'launch';
    // free spots for the crowd that is not in the clip
    var extra = ens.slice(cf.length), lay = layout(extra.length, { from: Math.max.apply(null, cf.map(function (f) { return f.x; }).concat([SLOT])) });
    var foes = [];
    ens.forEach(function (e, i) { var f;
      if (i < cf.length) { f = cf[i]; f.h = E.foeH(e.id); e.inClip = true; }
      else { var L0 = lay[i - cf.length], x = e.x !== undefined ? e.x : L0.x, row = e.row !== undefined ? e.row : L0.row; f = new Foe(E.foeH(e.id), x - dx, -99999, 200); if (row) { f.lift = function () { return -6; }; f.row = 1; } e.inClip = false; e.x = x; }
      e.foe = f; e.i = i; e.ev = []; e.tier = e.tier || (tierOf(e) === TIERS.elite ? 'elite' : tierOf(e) === TIERS.fodder ? 'fodder' : 'regular'); foes.push(f); });
    // the crowd stands still while the action layer is shifted
    if (dx) extra.forEach(function (e) { var p0 = e.foe.posAt.bind(e.foe); e.foe.posAt = function (g) { var p = p0(g); return { x: p.x, y: p.y, rot: p.rot }; }; });
    // back row first (drawn behind), then the clip's foes, then the front-row crowd
    var back = extra.filter(function (e) { return e.foe.row; }).map(function (e) { return e.foe; }), front = extra.filter(function (e) { return !e.foe.row; }).map(function (e) { return e.foe; });
    c.foes = back.concat(cf, front);

    /* ---------- damage: the clip's numbers are weights */
    var tHits = log.filter(function (l) { return l.foe === cf[0]; }).sort(function (a, b) { return a.g - b.g; });
    /* weights are flattened (dmg^0.6): a clip that shows 12 + 14 + 9999 still gives every blow a felt share */
    var wMax = tHits.reduce(function (m, l) { return Math.max(m, l.dmg > 0 ? Math.pow(l.dmg, opt.flat === undefined ? 0.6 : opt.flat) : 0); }, 0);
    /* a blow the clip shows without a number still takes a share (15% of the biggest weight): the bar ticks on every contact */
    function wt(d) { return d > 0 ? Math.max(Math.pow(d, opt.flat === undefined ? 0.6 : opt.flat), wMax * 0.15) : wMax * 0.15; }
    var Wt = tHits.reduce(function (s, l) { return s + wt(l.dmg); }, 0), useEq = Wt <= 0, k = useEq ? power / Math.max(1, tHits.length) : power / Wt, raw0 = tHits.reduce(function (s, l) { return s + l.dmg; }, 0), kRaw = raw0 > 0 ? power / raw0 : 1;
    function scaled(l) { return Math.max(1, R(useEq ? k : wt(l.dmg) * k)); }
    var rr = E.rng(key.length * 97 + power);
    log.forEach(function (l) { var i = cf.indexOf(l.foe); if (i < 0 || i >= ens.length) return;  var d = scaled(l), crit = opt.crit && l.dmg > 0 && rr() < opt.crit;
      if (crit) d *= 2; ens[i].ev.push({ g: l.g, dmg: d, src: 'clip', l: l, crit: crit }); });
    // numbers the clip pushed outside hit(): rescale numeric ones (totals)
    var inLog = []; log.forEach(function (l) { inLog = inLog.concat(l.nums); });
    c.nums.forEach(function (n) { if (inLog.indexOf(n) >= 0) return; if (/^[\d,]+$/.test(n.v)) { var v = Math.max(1, R(+n.v.replace(/,/g, '') * kRaw)); n.v = String(v); if (n.to !== undefined) n.to = v; if (n.from) n.from = R(n.from * kRaw); } });

    /* ---------- spread to the crowd that is not in the clip */
    var tx = cf[0] ? cf[0].x : SLOT, others = extra.slice().sort(function (a, b) { return Math.abs(a.x - tx) - Math.abs(b.x - tx); });
    var chainI = 0, bigCut = Wt * 0.12;
    tHits.forEach(function (l, j) { if (!others.length) return; var d0 = scaled(l), g = l.g;
      if (spread === 'cleave') { var e1 = others[0]; e1.ev.push({ g: g + 40, dmg: Math.max(1, R(d0 * pct)), src: 'cleave' }); }
      if (spread === 'splash' && (useEq || wt(l.dmg) >= bigCut)) others.forEach(function (e) { var dd = Math.abs(e.x - tx); if (dd <= 70) e.ev.push({ g: g + 20 + R(dd * 0.6), dmg: Math.max(1, R(d0 * pct * (1 - dd / 140))), src: 'splash' }); });
      if (spread === 'pierce') others.filter(function (e) { return e.x > tx; }).sort(function (a, b) { return a.x - b.x; }).forEach(function (e, rk) { e.ev.push({ g: g + 25 * (rk + 1), dmg: Math.max(1, R(d0 * Math.pow(pct, rk + 1))), src: 'pierce' }); });
      if (spread === 'chain') { var alive = others; var e2 = alive[chainI % alive.length]; chainI++; e2.ev.push({ g: g + 70, dmg: Math.max(1, R(d0 * pct)), src: 'chain', from: cf[0] }); }
      if (spread === 'all') others.forEach(function (e) { e.ev.push({ g: g + R(Math.abs(e.x - tx) * 1.2), dmg: Math.max(1, R(d0 * pct)), src: 'all' }); });
    });

    /* ---------- HP through time, deaths */
    var plan = { key: null, src: key, clip: c, mode: mode, power: power, spread: spread, pct: pct, enemies: ens, dx: dx, hero: Object.assign({ hp: 820, max: 1000 }, opt.hero || {}), opt: opt, overkill: 0, killed: 0, executed: false, words: [] };
    ens.forEach(function (e) {
      e.ev.sort(function (a, b) { return a.g - b.g; });
      var hp = e.hp, isT = e.i === 0, clipKill = e.inClip ? killG0[e.i] : null, wantDie, dieG = null, kept = [];
      // a clip foe dies on its own kill hit: the target if mode is kill, a clip co-foe if his HP runs out by then
      if (e.inClip) { var tot = 0; e.ev.forEach(function (v) { if (clipKill === null || v.g <= clipKill) tot += v.dmg; }); wantDie = isT ? mode === 'kill' : tot >= hp; }
      for (var q = 0; q < e.ev.length; q++) { var v = e.ev[q]; if (hp <= 0) break;
        if (e.inClip && wantDie && clipKill !== null) {
          if (v.g < clipKill) { if (hp - v.dmg < 1) { v.shown = v.dmg; hp = Math.max(1, Math.min(hp, R(e.max * 0.04))); v.held = true; } else hp -= v.dmg; }
          else if (v.g === clipKill && v.l && v.l.kill) { if (v.dmg < hp) { v.dmg = hp; plan.executed = isT || plan.executed; } else if (isT) plan.overkill = v.dmg - hp; hp = 0; dieG = v.g; }
          else hp -= v.dmg;
        } else if (e.inClip && wantDie && clipKill === null) { hp -= v.dmg; if (q === e.ev.length - 1 && hp > 0) { v.dmg += hp; hp = 0; } if (hp <= 0) { hp = 0; dieG = v.g; } }
        else if (e.inClip) { hp -= v.dmg; if (hp < 1) { hp = 1; v.held = true; } }
        else { hp -= v.dmg; if (hp <= 0) { if (isT) plan.overkill = -hp; hp = 0; dieG = v.g; } }
        v.after = hp; kept.push(v); }
      e.ev = kept; e.hpEnd = hp; e.dieG = dieG; e.dies = dieG !== null; if (e.dies) plan.killed++;
    });

    /* ---------- apply to the clip */
    var kinds = ['launch', 'bounce', 'pop'];
    ens.forEach(function (e, idx) { var f = e.foe;
      if (e.inClip) {
        var cum = 0; e.ev.forEach(function (v) { cum += v.dmg; if (!v.l) return; v.l.nums.forEach(function (n) { n.v = String(n.count ? cum : v.dmg); if (n.count) { n.to = cum; n.from = 0; } if (v.crit && !n.plate) { n.plate = 'burst'; n.s = Math.max(n.s, 3); } }); });
        var kG = killG0[e.i];
        if (e.dies && kG === null && e.dieG !== null) { f.death = { g: e.dieG, vx: 260, vy: -300, spin: 9, kind: 'launch' }; c.kills.push(e.dieG); }
        if (!e.dies && kG !== null) unkill(c, f, kG);
      } else {
        e.ev.forEach(function (v, j) { var p = f.posAt(v.g), x = p.x + dx, top = p.y - 64;
          f.hits.push({ g: v.g, kb: v.src === 'chain' ? 2 : 3, wd: 40 });
          c.fx.push({ type: 'star', g0: v.g, x: p.x - 6, y: p.y - 30, L: v.src === 'all' ? 7 : 5, col: v.src === 'chain' ? COL.cyanL : COL.gold, life: 100 });
          c.fx.push({ type: 'parts', g0: v.g, x: p.x - 6, y: p.y - 30, n: 4, seed: v.g + idx * 13, spd: [80, 160], ang: [-1.6, 0.6], grav: 500, life: 220, cols: [COL.gold, COL.pale], streak: 0.03, size: 1 });
          if (v.src === 'chain' && v.from) { var fp = v.from.posAt(v.g); c.fx.push({ type: 'p6arc', g0: v.g - 40, x0: fp.x - 6, y0: fp.y - 34, x1: p.x - 6, y1: p.y - 34, seed: v.g, life: 160 }); }
        });
        /* crowd numbers: blows closer than 260 ms are ONE number that counts up (no stacks of 1s) */
        var grp = []; e.ev.forEach(function (v) { var G = grp[grp.length - 1]; if (G && v.g - G.g1 < 260) { G.g1 = v.g; G.sum += v.dmg; } else grp.push({ g0: v.g, g1: v.g, sum: v.dmg }); });
        grp.forEach(function (G, j) { var p = f.posAt(G.g0), top = p.y - 64, span = G.g1 - G.g0;
          c.nums.push({ g0: G.g0, x: p.x + 2, y: Math.max(8, top + 24 - (j % 2) * 8 - (idx % 3) * 12 + (f.row ? 6 : 0)), v: String(G.sum), s: 2, col: COL.pale, shade: COL.smokeL, life: span + 560, count: span > 0 ? span + 1 : 0, from: 0, to: G.sum }); });
        if (e.dies) { var kd = opt.crowdDeath === 'same' || !opt.crowdDeath ? deathKind : opt.crowdDeath, vx = 200 + (idx % 3) * 60;
          if (kd === 'star' && e.foe.row) kd = 'launch';
          f.death = { g: e.dieG, vx: vx, vy: -300 - (idx % 2) * 80, spin: 9, kind: kd };
          if (kd === 'shatter' || kd === 'split') f.death.hold = 80;
          try { B.deathFx(c, f, e.dieG, kd, {}); } catch (err) { f.death.kind = kinds[idx % 3]; }
          c.kills.push(e.dieG); }
      }
    });

    /* ---------- a survivor hits back (HIT mode, not on piecewise-time clips) */
    var tE = ens[0];
    if (opt.counter && !tE.dies && !c.realKeys && cf[0]) {
      var D0 = c.dur, at = tierOf(tE).atk, fT = cf[0], gW = D0 + 60, gS = gW + 420, gH = gS + 90, hp0 = c.hero, pose0 = fT.pose;
      var px0 = fT.posAt(D0).x, reach = Math.max(0, px0 - (HX + 26));
      fT.pose = function (g) { if (g >= gW && g < gS) return { anim: 'windup', tick: Math.min(3, Math.floor((g - gW) / 110)), keep: 1, dx: R(4 * Math.sin((g - gW) / 30)) * ((g - gW) > 300 ? 1 : 0) };
        if (g >= gS && g < gS + 260) { var a = g - gS, u = a < 90 ? eo(a / 90) : 1 - ei((a - 90) / 170); return { anim: 'attack', tick: Math.min(5, 2 + Math.floor(a / 60)), keep: 1, dx: -R(reach * u) }; }
        return pose0 ? pose0(g) : null; };
      c.hero = function (g) { var p = hp0(g); if (g < D0) return p; var pe = hp0(D0 - 1) || {}; p = E.idle(g); p.h = pe.h; p.trail = pe.trail; if (g >= gH && g < gH + 260) { var a2 = g - gH; p = { anim: 'hit', tick: a2 < 120 ? 1 : 2, x: HX - R(4 * (1 - a2 / 260)), h: p.h, trail: p.trail, mode: a2 < 50 ? 'tint:#FF5A2C:0.55' : '' }; } return p; };
      c.fx.push({ type: 'star', g0: gH, x: HX + 4, y: GY - 34, L: 8, col: COL.red, life: 120 });
      c.shakes.push({ g: gH, amp: 3, dur: 160, dir: 'x' });
      c.nums.push({ g0: gH, x: HX - 14, y: GY - 74, v: String(at), s: 3, col: '#FF7A5A', shade: COL.redD, life: 620 });
      plan.heroHit = { g: gH, dmg: at };
      c.dur = gH + 420;
    }
    // bars, tag, shift
    hud(plan);
    var uid = 'x' + (++UID); E.def('p6', uid, function () { return c; }); E.get('p6', uid); plan.key = 'p6/' + uid; PLANS[plan.key] = plan;
    plan.real = Math.round(c.realDur());
    return plan;
  }

  /* take the death away from a clip foe; he settles after the old kill moment */
  function unkill(c, f, kG) {
    var d = f.death; f.death = null; c.kills = c.kills.filter(function (g) { return g !== kG; });
    c.fx = c.fx.filter(function (x) { if (x._death === f) return false; if (x.g0 >= kG - 10 && (x.type === 'shards' || x.type === 'halves' || /coin/i.test(x.type))) return false; return true; });
    if (c.coins) c.coins = null;
    var p0 = f.posAt.bind(f), v0 = f.visible.bind(f), q0 = f.pose;
    var pk = p0(kG), sx = clamp(pk.x, HX + 30, W - 16), push = d && d.vx < 0 ? -6 : 8;
    f.posAt = function (g) { if (g < kG) return p0(g); var a = g - kG, y = pk.y < GY ? lerp(pk.y, GY, ei(Math.min(1, a / 240))) : GY; return { x: lerp(pk.x, sx + push, eo(Math.min(1, a / 200))), y: y, rot: 0 }; };
    f.visible = function (g) { if (g >= kG) return true; return v0(g); };
    f.pose = function (g) { if (g >= kG) { var a = g - kG; if (a < 320) return { anim: a < 200 ? 'hit' : 'stagger', tick: a < 100 ? 1 : 2, keep: a >= 200 }; if (a < 520) return { anim: 'getup', tick: Math.min(3, Math.floor((a - 320) / 50)), keep: 1 }; return null; } return q0 ? q0(g) : null; };
    f.unkilled = kG;
  }

  /* ------------------------------------------------------------ HP at a game time */
  function hpAt(plan, i, g) { var e = plan.enemies[i], hp = e.hp; for (var q = 0; q < e.ev.length; q++) { if (e.ev[q].g > g) break; hp = e.ev[q].after; } return hp; }
  function lastEv(e, g) { var L0 = null; for (var q = 0; q < e.ev.length; q++) { if (e.ev[q].g > g) break; L0 = e.ev[q]; } return L0; }
  function after(plan) { return plan.enemies.map(function (e) { return { id: e.id, hp: e.hpEnd, max: e.max, dead: e.dies }; }); }

  /* ------------------------------------------------------------ the HUD painter (bars, captain, tag) + the shift */
  function shakeAt(c, t) { var ox = 0, oy = 0; c.shakes.forEach(function (s) { var ra = t - c.realOf(s.g); if (ra < 0 || ra >= s.dur) return; var fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * fall * (idx & 1 ? -1 : 1) * E.S.shake); if (s.dir === 'xy') oy += R(s.amp * 0.6 * fall * fall * ((idx >> 1) & 1 ? 1 : -1) * E.S.shake); }); return { ox: ox, oy: oy }; }
  function hud(plan) {
    var c = plan.clip, own = c.paint, dx = plan.dx, cam0 = c.cam, armed = 0;
    if (dx && cam0) c.cam = function (g, t) { var q = cam0(g, t); return q ? { z: q.z, x: q.x + dx, y: q.y } : q; };
    c.paint = function (X, g, t, layer, ox, oy) {
      if (dx && layer === 'bg') { patch(X); X._p6arm = dx; }
      if (own) own(X, g, t, layer, ox, oy);
      if (layer === 'hud') drawHud(plan, X, g, t);
    };
  }
  function patch(X) { if (X._p6) return; X._p6 = 1; var st = X.setTransform; X.setTransform = function (a, b, c2, d, e, f) { if (this._p6arm) { var s = this._p6arm; this._p6arm = 0; return st.call(this, a, b, c2, d, (e || 0) + s, f); } return st.call(this, a, b, c2, d, e, f); }; }
  function mapper(plan, g, t) { var c = plan.clip, sh = shakeAt(c, t), cam = c.cam ? c.cam(g, t) : null, z = 1, sx0 = 0, sy0 = 0;
    if (cam && cam.z > 1) { z = cam.z; var sw = W / z, shh = H / z; sx0 = R(clamp(cam.x - sw / 2, 0, W - sw)); sy0 = R(clamp(cam.y - shh / 2, 0, H - shh)); }
    return function (x, y) { return { x: (x + plan.dx + sh.ox - sx0) * z * K, y: (y + sh.oy - sy0) * z * K, z: z }; }; }
  function rect(D, x, y, w, h, col) { D.fillStyle = col; D.fillRect(R(x), R(y), R(w), R(h)); }
  function txt(D, s, x, y, size, col, al) { D.font = size + "px 'Jersey 25', monospace"; D.textAlign = al || 'center'; D.textBaseline = 'middle'; D.fillStyle = CS.bg; [[-3, 0], [3, 0], [0, -3], [0, 3], [3, 3]].forEach(function (d) { D.fillText(s, x + d[0], y + d[1]); }); D.fillStyle = col; D.fillText(s, x, y); }
  function drawHud(plan, D, g, t) {
    var c = plan.clip, M = mapper(plan, g, t), opt = plan.opt;
    D.save(); D.imageSmoothingEnabled = false;
    var cst = c.stopAt(t), cutNow = cst && cst.st && cst.st.kind === 'cutin';
    if (opt.bars !== false && !cutNow) plan.enemies.forEach(function (e) { var f = e.foe; if (!f.visible(g)) return; if (e.dies && g >= e.dieG + 60) return;
      var p = f.posAt(g), tr = tierOf(e), hp = hpAt(plan, e.i, g), le = lastEv(e, g), gh = hp;
      if (le) { var from = le.after + le.dmg; if (le.held) from = Math.max(le.after, hpAt(plan, e.i, le.g - 1)); gh = lerp(Math.min(e.max, from), hp, ei(clamp((g - le.g - 160) / 280, 0, 1))); }
      var bw = tr.bar * K, bh = (e.tier === 'elite' ? 4 : 3) * K, s = M(p.x - 6, p.y - (e.foe.half ? 104 : 66)), x0 = R(s.x - bw / 2 / 1) , y0 = R(s.y);
      if (e.foe.row) y0 += 0;
      var low = hp > 0 && hp / e.max <= 0.25, blink = low && (Math.floor(t / 120) & 1);
      rect(D, x0 - 5, y0 - 5, bw + 10, bh + 10, CS.bg);
      rect(D, x0, y0, bw, bh, CS.back);
      rect(D, x0, y0, bw * clamp(gh / e.max, 0, 1), bh, CS.ghost);
      rect(D, x0, y0, bw * clamp(hp / e.max, 0, 1), bh, blink ? CS.gold : low ? CS.goldD : CS.red);
      rect(D, x0, y0, bw * clamp(hp / e.max, 0, 1), 5, blink ? '#FFF4D8' : low ? CS.gold : CS.redL);
      if (e.tier === 'elite') { for (var q = 1; q < 4; q++) rect(D, x0 + R(bw * q / 4) - 2, y0, 5, bh, CS.bg); rect(D, x0 - 20, y0 - 5, 15, bh + 10, CS.bg); rect(D, x0 - 15, y0, 5, bh, CS.vio); }
      if (e.i === 0) txt(D, String(Math.max(0, R(hp))), x0 + bw + 14, y0 + bh / 2 - 2, 28, low ? CS.gold : '#FFF4D8', 'left');
      if (low && e.i === 0) txt(D, 'FINISH', s.x, y0 - 22, 30, blink ? CS.gold : '#FFF4D8');
    });
    // the captain: a small bar over his head and the plate bar
    var hero = c.hero(g), hp = plan.hero.hp, hh = plan.heroHit, hg = hp;
    if (hh && g >= hh.g) { hp = Math.max(1, plan.hero.hp - hh.dmg); hg = lerp(plan.hero.hp, hp, ei(clamp((g - hh.g - 160) / 280, 0, 1))); }
    if (hero && !hero.hide) { var hs = M(hero.x - 6, (hero.y === undefined ? GY : hero.y) - 66), w2 = 20 * K, x2 = R(hs.x - w2 / 2), y2 = R(hs.y);
      rect(D, x2 - 5, y2 - 5, w2 + 10, 25, CS.bg); rect(D, x2, y2, w2, 15, CS.grnD); rect(D, x2, y2, w2 * hg / plan.hero.max, 15, CS.ghost); rect(D, x2, y2, w2 * hp / plan.hero.max, 15, CS.grn); rect(D, x2, y2, w2 * hp / plan.hero.max, 5, CS.grnL); }
    var PX = 24, PY = 656, PW = 330, PH = 30;
    rect(D, PX - 6, PY - 6, PW + 12, PH + 12, CS.bg); rect(D, PX, PY, PW, PH, CS.grnD); rect(D, PX, PY, PW * hg / plan.hero.max, PH, CS.ghost); rect(D, PX, PY, PW * hp / plan.hero.max, PH, CS.grn); rect(D, PX, PY, PW * hp / plan.hero.max, 7, CS.grnL);
    txt(D, R(hp) + ' / ' + plan.hero.max, PX + PW / 2, PY + PH / 2 - 2, 30, '#FFF4D8');
    if (opt.tag !== false) { var kill = plan.mode === 'kill', tw = 110, TX = PX + PW + 20; rect(D, TX - 4, PY - 6, tw + 8, PH + 12, CS.bg); rect(D, TX, PY, tw, PH, kill ? '#7A1622' : '#1E4E8A'); txt(D, kill ? 'KILL' : 'HIT', TX + tw / 2, PY + PH / 2 - 2, 34, kill ? CS.gold : '#C8F4FF'); }
    if (plan.overkill > 0 && plan.enemies[0].dies) { var oa = g - plan.enemies[0].dieG; if (oa >= 80 && oa < 900 && !(oa > 760 && (Math.floor(oa / 40) & 1))) { var os = M(plan.enemies[0].foe.posAt(plan.enemies[0].dieG).x - 6, GY - 14); txt(D, 'OVERKILL +' + plan.overkill, clamp(os.x, 200, 1080), clamp(os.y, 60, 600), 34, '#FF9A1F'); } }
    D.restore();
  }

  /* ------------------------------------------------------------ play */
  function play(key, opt) { var plan = build(key, opt); E.S.list = [plan.key]; E.S.idx = 0; E.S.paused = false; E.setClip(plan.key); return plan; }

  window.SPLIT = { TIERS: TIERS, SLOT: SLOT, analyze: analyze, build: build, play: play, hpAt: hpAt, after: after, layout: layout, raw: raw, plans: PLANS };
})();
