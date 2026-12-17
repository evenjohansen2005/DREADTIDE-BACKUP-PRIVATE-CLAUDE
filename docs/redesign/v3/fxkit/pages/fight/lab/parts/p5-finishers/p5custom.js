/* P5 FINISHERS: the custom items (own clips on the dojo engine): two MULTI-FINISHES on three low m1 enemies, two BOSS-SEGMENT finishers.
   Each registers 'p5/<id>_in', 'p5/<id>_kill', 'p5/<id>_out' and fills the same model the HUD reads (foesM, heroEv, markG, trigG, killT, deathS). */
(function () {
  'use strict';
  var E = DJ, K5 = window.P5K, W = E.W, H = E.H, K = E.K, GY = E.GY, HX = E.HX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, eo = E.eo, ei = E.ei, lerp = E.lerp, clamp = E.clamp, R = E.R, B = window.BEATS, TR = E.TRAIL;
  var txt = K5.txt, rect = K5.rect, bar = K5.bar;
  function hideAhead(f) { var v = f.visible; f.visible = function (g) { return g >= 0 && v.call(this, g); }; return f; }
  function m1(id) { if (window.M1CAST) M1CAST.install(); return E.foeH(id); }

  /* ---------------------------------------------------------------- a lead-in for N enemies (or a boss): basics cleave, one enemy hits back, hop back, trigger */
  function leadN(it, o) {
    var c = new Clip('p5in', it.name), foes = [], F = [], T0 = 420, stand = o.stand || (o.xs[0] - 46), g = T0, segs = [];
    o.xs.forEach(function (x, i) { var f = new Foe(o.hs[i], x, i * 90, 220); foes.push(f); c.foes.push(f); F.push({ max: o.max, hp0: o.hp0[i], ev: [], gev: [], x: x, noBar: o.noBar, markG: undefined }); });
    it.foesM = F; it.heroEv = []; it.hero0 = o.hero0 || 820; it.foesW = o.xs.map(function (_, i) { return i; });
    var hp = o.hp0.slice(), pos = [], tier = o.tier || K5.TIER.regular;
    function attack(g0, fi) { var wind = o.wind || tier.wind, A = g0 + wind, f = foes[fi]; segs.push({ g0: g0, A: A, fi: fi });
      if (o.groundMark) c.fx.push({ type: 'floor', g0: g0, x: stand + 4, r: 26, col: COL.redD, life: wind, back: 1 });
      c.fx.push({ type: 'glint', g0: g0 + 60, x: f.x - 8, y: GY - (f.half ? 96 : 58), s: 9, life: wind - 60, col: COL.red });
      c.hit({ posAt: function () { return { x: stand + 10, y: GY }; }, hits: [], half: false }, A, { star: o.atk >= 200 ? 16 : 8, col: COL.red, sparks: 8, sparkCols: [COL.red, COL.redD, COL.pale], kb: 0, stop: o.atk >= 200 ? 140 : 60, shake: o.atk >= 200 ? 7 : 3, dir: 'xy' });
      c.nums.push({ g0: A, x: stand - 10, y: GY - 72, v: String(o.atk || tier.atk), s: o.atk >= 200 ? 4 : 3, col: '#FF6A5A', shade: COL.redD, life: 800 });
      it.heroEv.push({ ph: 0, g: A, d: -(o.atk || tier.atk) }); return A + 280; }
    o.swings.forEach(function (sw, i) {
      if (o.atkAt === i) g = attack(g, o.atkBy || 0);
      var ct = g + 100, crit = sw.crit; pos.push({ b: g, k: sw.k || ['a', 'b', 'c'][i % 3], ct: ct, palm: sw.card });
      if (sw.card) { c.fx.push({ type: 'ring', g0: ct - 10, x: foes[0].x - 6, y: GY - 40, r0: 6, r1: 50, th: 5, col: COL.cyan, col2: COL.cyanL, life: 300 }); c.fx.push({ type: 'beam', g0: ct - 40, x0: stand + 14, x1: foes[0].x, y: GY - 34, th: 8, life: 140, cols: [COL.cyanD, COL.cyan, COL.cyanL, COL.pale] }); }
      else E.arcFx(c, ct - 22, stand + 8, GY, true, false, i % 2 === 1);
      sw.d.forEach(function (d, fi) { if (!d) return; var ctf = ct + fi * 20; hp[fi] = Math.max(1, hp[fi] - d); F[fi].ev.push({ ph: 0, g: ctf, set: hp[fi] });
        c.hit(foes[fi], ctf, { dmg: d, size: sw.card ? 3 : crit ? 3 : 2, ncol: sw.card ? COL.cyanL : COL.pale, nshade: sw.card ? COL.cyanD : crit ? COL.red : '#9AA6B8', plate: crit ? 'burst' : undefined, kb: i % 2 ? -2 : 2, stop: fi === 0 ? (sw.card ? 110 : 45) : 0, shake: sw.card ? 4 : 1, star: sw.card ? 14 : 7, sparks: 5, col: sw.card ? COL.cyanL : COL.gold, num: foes[fi].half ? [-30, 70] : [0, fi % 2 ? 10 : -4] });
        if (F[fi].markG === undefined && hp[fi] <= F[fi].max * K5.FIN_AT) F[fi].markG = ctf; });
      g += o.period || 330;
    });
    if (o.swings.length % 2) foes.forEach(function (f) { f.hits.push({ g: g, kb: -2, wd: 0 }); });   // the cleaves alternate +2 / -2: even them out
    var hopB = g + 60, HOP = 220, TRIG = it.trigLen || 620, end = hopB + HOP + TRIG;
    it.markG = F.reduce(function (m, x) { return x.markG !== undefined ? Math.min(m, x.markG) : m; }, 1e9); if (it.markG > 1e8) it.markG = hopB;
    it.trigG = hopB + HOP; it.inEnd = end; F.forEach(function (x, i) { x.hpEnd = hp[i]; });
    c.dur = end; c.best = it.markG + 200; c.keys = [150, T0 + 120, it.markG + 100, it.trigG + 200, end - 40];
    c.hero = function (g2) {
      if (g2 < T0 - 140) return E.idle(g2);
      if (g2 < T0) return { anim: 'dash', tick: 0, x: lerp(HX, stand, eo((g2 - T0 + 140) / 140)), sx: 1.3, sy: 0.88, smear: 1, ghosts: 1, trail: TR };
      for (var q = segs.length - 1; q >= 0; q--) { var sg = segs[q]; if (g2 >= sg.g0 && g2 < sg.A + 280) { if (g2 < sg.A) return { anim: 'block', tick: Math.min(3, Math.floor((g2 - sg.g0) / 150)), x: stand, trail: TR }; var a = g2 - sg.A; return { anim: 'hurt', tick: Math.min(7, Math.floor(a / 40)), x: stand - 8 * (1 - a / 280), trail: TR, mode: a < 50 ? 'tint:#FF4030:0.5' : '' }; } }
      if (g2 < hopB) { var cur = pos[0]; pos.forEach(function (p) { if (g2 >= p.b) cur = p; }); if (cur.palm) { var a2 = g2 - cur.b; return { anim: 'palm', tick: a2 < 60 ? 2 : a2 < 160 ? 4 : 6, x: stand, nw: 1, trail: COL.orange }; } return E.swing2(g2, cur.b, { kind: cur.k, ant: 50, str: 30, lunge: 8, x: stand }); }
      if (g2 < hopB + HOP) return B.hop(g2, hopB, HOP, stand, HX, 16);
      return { anim: 'crouch', tick: 0, x: HX, sx: 1.04, sy: 0.96, trail: TR };
    };
    foes.forEach(function (f, fi) { f.pose = function (g2) { for (var q = 0; q < segs.length; q++) { var sg = segs[q]; if (sg.fi !== fi) continue; if (g2 >= sg.g0 && g2 < sg.A) return { anim: 'windup', tick: Math.min(3, Math.floor((g2 - sg.g0) / ((o.wind || tier.wind) / 4))), dx: 3 }; if (g2 >= sg.A && g2 < sg.A + 280) { var a = g2 - sg.A; return { anim: 'attack', tick: Math.min(8, 3 + Math.floor(a / 40)), dx: -R((f.half ? 34 : 26) * (a < 80 ? eo(a / 80) : 1 - (a - 80) / 200)), keep: 1 }; } }
      if (o.lowPose && F[fi].markG !== undefined && g2 >= F[fi].markG + 150) return o.lowPose(g2 - F[fi].markG);
      return null; }; });
    it.targetS = K5.toScr(c, 0, 0, o.xs[0] - 4, GY - 34);
    return c;
  }
  function killFoes(it, c, hs, xs) { return xs.map(function (x, i) { var f = hideAhead(new Foe(hs[i], x, -400, 1)); c.foes.push(f); return f; }); }
  function finishModel(it, c, kgs) {   // HP of each target in the kill clip: holds, then 0 at its kill
    it.foesM.forEach(function (F, i) { if (kgs[i] !== undefined && kgs[i] !== null) { F.ev.push({ ph: 1, g: kgs[i], set: 0 }); F.killG = kgs[i]; } });
    var k0 = Math.min.apply(null, kgs.filter(function (x) { return x !== null && x !== undefined; }));
    it.killG = k0; it.killT = c.realOf(k0); it.killLen = c.realDur();
    it.deathsS = c.foes.map(function (f, i) { var g = kgs[i] === null || kgs[i] === undefined ? k0 : kgs[i], p = f.posAt(g); return K5.toScr(c, g, c.realOf(g), p.x - 4, p.y - 34); });
    it.deathS = it.deathsS[0];
  }

  /* ================================================================= MULTI 1: THREAD THE NEEDLE (three low m1 enemies, one dash, three cuts) */
  var M1IDS = ['m1_brawler', 'm1_kelp', 'm1_grunt'], MX = [140, 172, 204];
  K5.item({ id: 'needle3', name: 'THREAD THE NEEDLE', from: 'NEW (own clip) on 3 m1 enemies', rarity: 'epic', slot: 0, icon: 'sword', mark: 'multi', trig: 'auto', pay: 'triple', pay0: 300,
    cards: [['sword', K5.RAR.epic, 0], ['flame', K5.RAR.epic, 0.35], ['wave', K5.RAR.rare, 0.8], ['star', K5.RAR.legendary, 0.2]],
    idea: 'MULTI-FINISH: one cleave string leaves THREE enemies under 25 % (three FINISH words); one card dashes through all three, three cuts open 60 ms apart, three deaths, TRIPLE FINISH, three coin streams.',
    cost: 'medium: the rule "card fires when 2+ targets are low"; three death kinds already exist',
    build: function () { var it = this;
      E.def('p5', 'needle3_in', function () { return leadN(it, { xs: MX, hs: M1IDS.map(m1), hp0: [130, 120, 125], max: 220, swings: [{ d: [52, 48, 50] }, { d: [47, 51, 44] }, { d: [58, 50, 56], crit: 1 }], atkAt: 1, atkBy: 1 }); });
      E.def('p5', 'needle3_kill', function () {
        var c = new Clip('p5kill', it.name), f = killFoes(it, c, M1IDS.map(m1), MX), EX = 236, D0 = 160, D1 = 250, L0 = 330;
        c.fx.push({ type: 'speed', g0: D0, x0: 20, x1: W - 20, y0: GY - 55, y1: GY - 5, n: 12, seed: 4, life: 200 });
        var deaths = [['launch', [180, -420, 10]], ['bounce', [-120, -300, 0]], ['star', [260, -360, 12]]], kgs = [];
        f.forEach(function (fo, i) { var g0 = L0 + i * 60; c.fx.push({ type: 'line', g0: g0 - 20, x0: fo.x - 26, y0: GY - 46 + i * 4, x1: fo.x + 18, y1: GY - 14 - i * 4, w: 3, life: 220, col: COL.cyanL });
          c.hit(fo, g0, { dmg: 480, size: 2, ncol: COL.pale, nshade: COL.cyan, kb: 0, stop: i === 2 ? 120 : 50, shake: 3 + i, star: 12, sparks: 10, col: COL.cyanL, kill: 1, death: deaths[i][0], launch: deaths[i][1], num: [0, -i * 6] }); kgs.push(g0);
          B.deathFx(c, fo, g0, deaths[i][0]); });
        c.dur = L0 + 120 + 700; c.best = L0 + 125; c.keys = [80, D0 + 40, L0 - 10, L0 + 60, L0 + 125, L0 + 300, c.dur - 40];
        c.hero = function (g) { if (g < D0) return { anim: 'crouch', tick: 3, x: HX - 4 * eo(g / D0), sx: 1.08, sy: 0.92, trail: TR };
          if (g < D1) return { anim: 'dash', tick: 0, x: lerp(HX - 4, EX, eo((g - D0) / (D1 - D0))), sx: 1.4, sy: 0.85, trail: TR, smear: 1, ghosts: 1 };
          return { anim: 'flurry_c', tick: 2, x: EX, trail: TR }; };
        finishModel(it, c, kgs); return c; });
      E.def('p5', 'needle3_out', function () { return K5.outro(it, E.get('p5', 'needle3_kill')); });
    } });

  /* ================================================================= MULTI 2: DOMINO (one kick, the bodies knock each other down) */
  var DIDS = ['m1_tin', 'm1_kelp', 'm1_brawler'];
  K5.item({ id: 'domino', name: 'DOMINO KICK', from: 'NEW (own clip) on 3 m1 enemies', rarity: 'rare', slot: 1, icon: 'fist', mark: 'multi', trig: 'basic', trigLen: 140, pay: 'triple', multiWord: 'CHAIN x3', pay0: 240,
    cards: [['sword', K5.RAR.rare, 0.62], ['fist', K5.RAR.rare, 0.9], ['wave', K5.RAR.rare, 0.8], ['star', K5.RAR.legendary, 0.2]],
    idea: 'CHAIN REACTION: three low enemies in a row; a plain kick sends the first into the second into the third (each body is the next one\'s finisher): CHAIN x3, no card spent.',
    cost: 'medium: rule "a killed enemy flying into a low one kills it"; needs enemies standing in a line',
    build: function () { var it = this;
      E.def('p5', 'domino_in', function () { return leadN(it, { xs: MX, hs: DIDS.map(m1), hp0: [110, 150, 140], max: 220, swings: [{ d: [48, 51, 0] }, { d: [50, 47, 58] }, { d: [0, 55, 50] }], atkAt: 2, atkBy: 0 }); });
      E.def('p5', 'domino_kill', function () {
        var c = new Clip('p5kill', it.name), f = killFoes(it, c, DIDS.map(m1), MX), ST = 108, CT = 200, kgs = [CT, CT + 100, CT + 195];
        c.hit(f[0], kgs[0], { dmg: 64, size: 2, ncol: COL.pale, nshade: COL.gold, kb: 0, stop: 90, shake: 4, star: 12, sparks: 10, kill: 1, death: 'launch', launch: [330, -60, 14] });
        c.hit(f[1], kgs[1], { dmg: 120, size: 2, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 60, shake: 4, star: 12, sparks: 10, kill: 1, death: 'launch', launch: [340, -80, 14], num: [0, -8] });
        c.hit(f[2], kgs[2], { dmg: 240, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 140, shake: 7, dir: 'xy', star: 16, sparks: 16, kill: 1, death: 'star', launch: [380, -380, 12], num: [0, -16] });
        B.deathFx(c, f[2], kgs[2], 'star');
        c.fx.push({ type: 'dust', g0: kgs[0], x: MX[0], y: GY, n: 6, dir: 1, seed: 3, life: 320 }); c.fx.push({ type: 'speed', g0: kgs[0], x0: MX[0], x1: W, y0: GY - 45, y1: GY - 15, n: 8, seed: 5, life: 400 });
        c.dur = kgs[2] + 760; c.best = kgs[2] + 10; c.keys = [60, CT - 20, kgs[0] + 20, kgs[1] + 10, kgs[2] + 10, kgs[2] + 300, c.dur - 40];
        c.hero = function (g) { if (g < 110) return { anim: 'dash', tick: 0, x: lerp(HX, ST, eo(g / 110)), sx: 1.3, sy: 0.88, smear: 1, trail: TR }; return E.swing2(g, 110, { kind: 'c', ant: 40, str: 50, lunge: 14, x: ST }); };
        finishModel(it, c, kgs); return c; });
      E.def('p5', 'domino_out', function () { return K5.outro(it, E.get('p5', 'domino_kill')); });
    } });

  /* ================================================================= BOSSES: the big named bar under the plate, 4 segments of 1,500 */
  function bossBarFn(name, segIdx) {   // segIdx: which segment (0 = the last one, 3 = the first) the fight is in; the model's HP is HP inside that segment
    return function (D, it, ph, g, t) { var x = 330, y = 92, w = 620, h = 26, F = it.foesM[0], hpSeg = K5.foeHpAt(it, ph, g, 0), seg = 1500, base = segIdx * seg, tot = base + hpSeg, ghost = base + K5.foeHpAt(it, ph, g - 300, 0);
      var brk = ph === 1 && g >= it.killG && it.segBreak, pt = ph === 1 ? t - it.killT : ph === 2 ? it.killLen - it.killT + t : -1;
      bar(D, x, y, w, h, tot / 6000, ghost / 6000, '#E8402C', COL.redD, '#2A1420');
      for (var i = 1; i < 4; i++) rect(D, x + w * i / 4 - 3, y - 4, 6, h + 8, COL.ink);
      if (hpSeg > 0 && hpSeg <= seg * K5.FIN_AT && (Math.floor(t / 140) & 1)) rect(D, x + w * base / 6000, y, w * hpSeg / 6000, h, COL.gold);
      if (it.segBreak && pt >= 0 && pt < 900) { var u = pt / 900, px = x + w * (base + seg * 0.5) / 6000, py = y + h / 2; var fx = px + 220 * u, fy = py - 120 * Math.sin(Math.PI * u * 0.8) + 300 * u * u; rect(D, fx - 40, fy - 16, 80, 32, COL.ink); rect(D, fx - 36, fy - 12, 72, 24, Math.floor(pt / 60) & 1 ? '#FFFFFF' : COL.gold); }
      txt(D, name, x, y - 24, 36, '#FFB0A0', 'left'); var left = Math.ceil(tot / seg - 0.0001); txt(D, 'x' + Math.max(0, left), x + w + 12, y + 12, 40, '#FFF4D8', 'left'); };
  }
  K5.MARK.brk = function (D, s) { var left = clamp(1 - s.t / 2000, 0, 1), n = 12, cx = s.x, cy = s.y + 230, r = 150; for (var i = 0; i < n; i++) { var an = -Math.PI / 2 + i / n * Math.PI * 2, on = i / n < left; rect(D, cx + Math.cos(an) * r - 15, cy + Math.sin(an) * r * 0.9 - 15, 30, 30, COL.ink); rect(D, cx + Math.cos(an) * r - 10, cy + Math.sin(an) * r * 0.9 - 10, 20, 20, on ? (left < 0.3 ? COL.red : COL.gold) : '#6A6080'); } K5.txt(D, 'BREAK', s.x, s.y + 40, 64, '#FFB03C', 'center', COL.redD); };

  K5.item({ id: 'segment', name: 'SEGMENT CLEAVE', from: 'NEW (own clip) on the brasswick boss', rarity: 'legendary', slot: 3, icon: 'sword', tier: 'boss', mark: 'brk', trig: 'auto', pay: 'segment', pay0: 400, plate: 'BOSS', segBreak: 1,
    cards: [['sword', K5.RAR.rare, 0.62], ['flame', K5.RAR.epic, 0.35], ['wave', K5.RAR.rare, 0.8], ['sword', K5.RAR.legendary, 0]], fill0: 0.75,
    idea: 'BOSS SEGMENT: the boss telegraphs a slam (1.5 s, red ground mark, -250); his segment drops under 25 % -> he kneels, BREAK + a 2 s ring; the card drops a giant blade: the SEGMENT snaps off the bar and flies away; he survives, pays a segment purse.',
    cost: 'medium: segmented bar + break pose; the finisher takes the REST of the segment, never more (the boss cannot be one-shot)',
    build: function () { var it = this, BH = function () { return E.bossH('brasswick'); }, BXp = 192;
      it.bossBar = bossBarFn('BRASSWICK', 2);
      E.def('p5', 'segment_in', function () { return leadN(it, { xs: [BXp], hs: [BH()], hp0: [700], max: 1500, noBar: 1, stand: 126, tier: K5.TIER.boss, atk: 250, wind: 1500, groundMark: 1, atkAt: 1, hero0: 860,
        swings: [{ d: [55] }, { d: [48] }, { d: [236], card: 1 }], period: 360, lowPose: function (a) { return { anim: 'stagger', tick: Math.min(3, Math.floor(a / 100)), keep: 1 }; } }); });
      E.def('p5', 'segment_kill', function () {
        var c = new Clip('p5kill', it.name), f = killFoes(it, c, [BH()], [BXp])[0], J0 = 150, J1 = 470, HIT = 520;
        f.pose = function (g) { if (g < HIT) return { anim: 'stagger', tick: 3, keep: 1 }; if (g < HIT + 400) return { anim: 'stagger', tick: Math.min(3, Math.floor((g - HIT) / 100)) }; return null; };
        c.fx.push({ type: 'blade', g0: HIT - 120, x: BXp - 4, y: GY - 6, L: 120, wd: 12, fall: 120, life: 620, col: COL.cyanL, deep: COL.cyan, guard: COL.gold });
        c.hit(f, HIT, { dmg: 1500, size: 4, ncol: COL.gold, nshade: COL.orange, count: 260, countFrom: 0, kb: 8, stop: 180, shake: 9, dir: 'xy', star: 22, sparks: 20, col: COL.gold, num: [-40, 80] });
        B.boom(c, HIT, BXp, GY - 20, { r: 60, n: 18 }); c.fx.push({ type: 'crack', g0: HIT, x: BXp, n: 6, r: 34, seed: 9, life: 900, glow: COL.gold });
        c.flashes.push({ g0: HIT, dur: 50, col: '#FFE6A0', kind: 'invert' });
        c.dur = HIT + 900; c.best = HIT + 30; c.keys = [80, J0 + 120, J1 - 30, HIT, HIT + 120, HIT + 400, c.dur - 40];
        c.hero = function (g) { if (g < J0) return { anim: 'crouch', tick: 3, x: HX, sx: 1.08, sy: 0.92, trail: TR }; if (g < J1) return B.hop(g, J0, J1 - J0, HX, 150, 70); return B.land(g, J1, 150); };
        it.killG = HIT; it.foesM[0].ev.push({ ph: 1, g: HIT, set: 0 }); it.killT = c.realOf(HIT); it.killLen = c.realDur(); it.deathS = K5.toScr(c, HIT, it.killT, BXp - 4, GY - 60); it.deathsS = [it.deathS];
        return c; });
      E.def('p5', 'segment_out', function () { var o = K5.outro(it, E.get('p5', 'segment_kill')), f = new Foe(BH(), BXp + 8, -1, 1); f.pose = function (g) { return g < 500 ? { anim: 'stagger', tick: 3 - Math.min(3, Math.floor(g / 160)) } : null; }; o.foes.push(f); return o; });
    } });

  K5.item({ id: 'lastlight', name: 'LAST LIGHT', from: 'NEW (own clip) on the leviathan boss', rarity: 'mythical', slot: 3, icon: 'bolt', tier: 'boss', mark: 'brk', trig: 'ult', trigLen: 700, pay: 'boss', pay0: 1200, plate: 'BOSS',
    cards: [['sword', K5.RAR.rare, 0.62], ['flame', K5.RAR.epic, 0.35], ['wave', K5.RAR.rare, 0.8], ['bolt', K5.RAR.mythical, 0]], fill0: 0.8, outLen: 1700,
    idea: 'LAST SEGMENT: the boss on his last segment (x1) kneels at 25 %; the screen goes red, the ultimate fires a beam that chips, holds, then 9,999 and he sinks; BOSS DOWN: a coin fountain plus legendary coins.',
    cost: 'medium: the same break rule; the payout is the biggest show on the page (rare = bigger)',
    build: function () { var it = this, BH = function () { return E.bossH('leviathan'); }, BXp = 196;
      it.bossBar = bossBarFn('LEVIATHAN', 0);
      E.def('p5', 'lastlight_in', function () { return leadN(it, { xs: [BXp], hs: [BH()], hp0: [640], max: 1500, noBar: 1, stand: 128, tier: K5.TIER.boss, atk: 250, wind: 1500, groundMark: 1, atkAt: 1, hero0: 700,
        swings: [{ d: [62] }, { d: [57], crit: 0 }, { d: [180], card: 1 }], period: 360, lowPose: function (a) { return { anim: 'stagger', tick: Math.min(3, Math.floor(a / 100)), keep: 1 }; } }); });
      E.def('p5', 'lastlight_kill', function () {
        var c = new Clip('p5kill', it.name), f = killFoes(it, c, [BH()], [BXp])[0], CH = 320, BM = CH + 20, KG = BM + 360;
        f.pose = function (g) { return g < KG ? { anim: 'stagger', tick: 3, keep: g < BM } : null; };
        c.fx.push({ type: 'gather', g0: 0, x: HX + 16, y: GY - 34, r: 50, n: 40, seed: 3, life: CH, cols: [COL.gold, COL.pale] });
        c.fx.push({ type: 'beam', g0: BM, x0: HX + 14, x1: W + 10, y: GY - 34, th: 22, life: KG - BM + 200, cols: [COL.goldD, COL.orange, COL.gold, COL.pale] });
        [BM + 60, BM + 150, BM + 240].forEach(function (g, i) { c.hit(f, g, { dmg: [180, 240, 300][i], size: 2, kb: 1, stop: 0, shake: 2, star: 9, sparks: 5, num: [-20 + i * 14, 60 - i * 10] }); });
        c.hit(f, KG, { dmg: 9999, size: 5, ncol: COL.gold, nshade: COL.orange, count: 300, countFrom: 1000, kb: 0, stop: 220, shake: 10, dir: 'xy', star: 26, sparks: 24, col: COL.gold, kill: 1, death: 'sink', num: [-40, 80] });
        c.fx.push({ type: 'pillar', g0: KG, x: BXp, w: 40, h: 140, seed: 4, life: 700, cols: [COL.goldD, COL.orange, COL.gold, COL.pale] });
        c.flashes.push({ g0: KG, dur: 60, col: '#FFE6A0', kind: 'invert' }); B.boom(c, KG, BXp, GY - 30, { r: 70, n: 20, cols: [COL.gold, COL.orange] });
        c.dur = KG + 900; c.best = KG + 330; c.keys = [100, BM + 40, BM + 200, KG, KG + 120, KG + 500, c.dur - 40];
        c.hero = function (g) { var a = g - BM; return { anim: 'palm', tick: g < CH ? Math.min(2, Math.floor(g / 100)) : a < 60 ? 3 : 4, x: HX + (g > BM && g < KG ? (Math.floor(g / 33) & 1) : 0), nw: 1, trail: COL.orange, outline: g < CH && (Math.floor(g / 50) & 1) ? COL.gold : null }; };
        finishModel(it, c, [KG]); it.deathS = K5.toScr(c, KG, c.realOf(KG), BXp - 4, GY - 60); it.deathsS = [it.deathS]; return c; });
      E.def('p5', 'lastlight_out', function () { return K5.outro(it, E.get('p5', 'lastlight_kill')); });
    } });
})();
