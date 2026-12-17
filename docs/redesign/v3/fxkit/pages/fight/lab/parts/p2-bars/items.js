/* P2 BARS: the bar painters and the 20 items. Every painter takes (F, X, ent, x, y) with x = the centre over the head, y = just above the head,
   in world px (1 px = 5 px at 1280 x 720). ent is any fighter of kit.js: { hp, max, trail, trailFrom, lastHitT, shield, shieldMax, guard, guardMax,
   stun, stunMax, stagUntil, finish, tier, segs, seg, segFinish }. Plugging one into a fight page = give your fighters those fields and call the painter. */
(function () {
  'use strict';
  var K = window.P2K, E = window.DJ, COL = E.COL, R = Math.round, rect = K.rect, txt = K.txt, digits = E.digits, eo = E.eo, lerp = E.lerp, GY = K.GY, HX = K.HX, W = K.W;
  var RED = { fill: '#E8402C', hi: '#FF8070', back: '#2A0C14', trail: '#FFD23C' }, GRN = { fill: '#3FBF5F', hi: '#B8F07C', back: '#0E2A18', trail: '#E8402C' };

  /* the basic bar: x = centre. o = { pal, frame, white (show the fresh chunk white for 90 ms), noTrail, ticks (px between tick marks), hiRow } */
  function hbar(F, c, x, y, w, h, e, o) {
    o = o || {}; var pal = o.pal || RED, x0 = R(x - w / 2), fr = Math.max(0, e.hp / e.max), tr = Math.max(fr, Math.min(1, e.trail / e.max)), now = F.now;
    rect(c, x0 - 1, y - 1, w + 2, h + 2, o.frame || COL.ink);
    rect(c, x0, y, w, h, pal.back);
    if (!o.noTrail) rect(c, x0, y, R(w * tr), h, pal.trail);
    if (o.white !== false && now - e.lastHitT < 90 && e.trailFrom !== undefined) rect(c, x0 + R(w * fr), y, R(w * (Math.min(1, e.trailFrom / e.max) - fr)), h, '#FFF4D8');
    rect(c, x0, y, R(w * fr), h, pal.fill);
    if (h >= 3) rect(c, x0, y, R(w * fr), 1, pal.hi);
    if (o.ticks) for (var t = o.ticks; t < w; t += o.ticks) rect(c, x0 + R(t), y + (h > 3 ? 1 : 0), 1, h - (h > 3 ? 1 : 0), 'rgba(20,12,28,0.55)');
    return x0;
  }
  function tierW(f) { return f.tier === 'fodder' ? 12 : f.tier === 'regular' ? 20 : f.tier === 'elite' ? 30 : 40; }
  function plainFoe(F, c, f, x, y) { hbar(F, c, x, y, tierW(f), f.tier === 'fodder' ? 2 : 3, f); }
  function heroHead(F, c, hp, o) { o = o || {}; var h = F.hero; hbar(F, c, hp.x + 2, GY - K.topOf(E.hero) - 6, o.w || 26, o.h || 3, h, { pal: GRN, ticks: o.ticks }); if (h.shield > 0) shieldRow(F, c, hp.x + 2, GY - K.topOf(E.hero) - 9, o.w || 26, h); }
  function shieldRow(F, c, x, y, w, e) { var x0 = R(x - w / 2), sw = R(w * e.shield / e.shieldMax); rect(c, x0 - 1, y - 1, sw + 2, 3, COL.ink); rect(c, x0, y, sw, 1, '#9FE8FF'); rect(c, x0, y + 1, sw, 1, '#2FA4C8'); for (var i = 4; i < sw; i += 5) rect(c, x0 + i, y, 1, 2, '#1B4E8A'); if (F.now - (e.shieldHitT || -9e9) < 90) rect(c, x0, y, sw, 2, '#FFFFFF'); }
  function bossTop(F, c, b, o) {
    o = o || {}; var x0 = o.x0 || 66, w = o.w || 150, y = o.y || 20, h = o.h || 6;
    // face plate
    if (!o.noFace) { rect(c, x0 - 25, y - 14, 22, 22, COL.ink); rect(c, x0 - 24, y - 13, 20, 20, '#5A0A18'); if (!K._bust) { var bc = document.createElement('canvas'); bc.width = 28; bc.height = 28; PEOPLE.draw(bc.getContext('2d'), PEOPLE.boss('brasswick'), 0, 0, { size: 'bust' }); K._bust = bc; } c.drawImage(K._bust, 4, 6, 20, 20, x0 - 24, y - 13, 20, 20); }
    hbar(F, c, x0 + w / 2, y, w, h, b, { ticks: o.ticks });
    return { x0: x0, w: w, y: y, h: h };
  }
  function bossOf(F) { return F.foes.filter(function (f) { return f.tier === 'boss'; })[0]; }
  function fmt(n) { n = Math.max(0, Math.round(n)); return n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000 + 1000).slice(1) : String(n); }

  /* ------------------------------------------------------------ waves (sprite ids from the dojo + the m1 swarm cast) */
  var FOD = ['m1_tin', 'urchin', 'm1_puffer', 'm1_tin', 'urchin'], REG = ['m1_brawler', 'm1_kelp', 'cadet', 'smuggler', 'm1_grunt'], ELI = ['m1_quarter', 'm1_captain', 'm1_chief'];
  function fod(i) { return { tier: 'fodder', id: FOD[i % FOD.length] }; } function reg(i) { return { tier: 'regular', id: REG[i % REG.length] }; } function eli(i) { return { tier: 'elite', id: ELI[i % ELI.length] }; }
  var WAVES = {
    mix: function (n) { return [[fod(0), fod(1), reg(0)], [reg(1), reg(2), fod(2)], [reg(3), eli(0), fod(3)], [fod(0), reg(4), reg(0), fod(1)]][(n - 1) % 4]; },
    regs: function (n) { return [[reg(0), reg(1)], [reg(2), eli(0)], [reg(3), reg(4), fod(0)], [eli(1), reg(1)]][(n - 1) % 4]; },
    horde: function (n) { var a = []; for (var i = 0; i < 7; i++) a.push(fod(i + n)); a.push(reg(n)); return a; },
    elite: function (n) { return [[eli(n), reg(n)], [eli(n + 1), fod(0), fod(1)]][(n - 1) % 2]; },
    boss: function (n) { return n % 2 ? [{ tier: 'boss', id: 'brasswick', name: 'BRASSWICK' }] : [fod(0), fod(1), reg(0)]; },
    bossOnly: function () { return [{ tier: 'boss', id: 'brasswick', name: 'BRASSWICK' }]; },
    shield: function (n) { return [[{ tier: 'regular', id: 'm1_hatch', shield: 150, hp: 220 }, reg(0), fod(1)], [{ tier: 'regular', id: 'm1_hatch', shield: 150 }, { tier: 'elite', id: 'm1_quarter', shield: 300, guard: 0 }]][(n - 1) % 2]; },
    hero: function (n) { return [[reg(0), reg(1), fod(0)], [reg(2), eli(0)], [reg(3), reg(4), reg(0)]][(n - 1) % 3]; }
  };

  var L = [];
  function add(m) { L.push(m); }

  /* 1 */ add({ id: 'pips', when: function (F) { return F.parts.length > 2 && F.alive().length >= 5; }, name: 'FODDER PIPS', tag: 'safe', idea: 'small foes show HITS LEFT as pips, not a bar: a 60 HP crab = 2 pips; each basic hit knocks one pip off and it falls to the deck.',
    cost: 'low: 1-5 tiny square images per foe; a pip falling = one moving image', best: 6600,
    fight: { seed: 11, waves: WAVES.horde, cleave: 3 },
    foeBar: function (F, c, f, x, y) {
      var per = f.tier === 'elite' ? 150 : 50, N = Math.min(6, Math.ceil(f.max / per)), n = Math.max(0, Math.ceil(f.hp / per - 1e-6));
      if (f.pipN === undefined) f.pipN = N; if (n < f.pipN) { for (var k = n; k < f.pipN; k++) F.parts.push({ x: x - N * 2 + k * 4, y: y, vx: 30 + k * 10, vy: -90, col: '#FF8070', t0: F.now, life: 700, g: 500, s: 2, floor: f.y }); f.pipN = n; }
      var x0 = R(x - N * 2); for (var i = 0; i < N; i++) { rect(c, x0 + i * 4 - 1, y - 1, 5, 5, COL.ink); rect(c, x0 + i * 4, y, 3, 3, i < n ? '#E8402C' : '#2A0C14'); if (i < n) rect(c, x0 + i * 4, y, 3, 1, '#FF8070'); }
    }, heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 2 */ add({ id: 'ladder', when: function (F) { return F.alive().some(function (f) { return f.tier === 'elite' && f.guard < f.guardMax && f.guard > 0; }) && F.alive().length >= 2; }, name: 'TIER LADDER', tag: 'safe', idea: 'the bar itself says how dangerous a foe is: fodder a thin line, regular a framed bar, elite a long bar in a violet frame with a grey GUARD row and a skull.',
    cost: 'low: 3 bar frames x 2 fill images, scaled in X only', best: 15300,
    fight: { seed: 12, waves: WAVES.mix },
    foeBar: function (F, c, f, x, y) {
      if (f.tier === 'fodder') { hbar(F, c, x, y + 1, 10, 1, f, { noTrail: true }); return; }
      if (f.tier === 'regular') { hbar(F, c, x, y, 20, 3, f); return; }
      var x0 = hbar(F, c, x, y, 32, 4, f, { frame: '#7A3FD0' }); rect(c, x0 - 2, y - 2, 36, 1, '#C9A0FF');
      if (f.guardMax) { rect(c, x0, y - 4, 32, 2, COL.ink); rect(c, x0, y - 4, R(32 * f.guard / f.guardMax), 2, '#C8C8D8'); }
      rect(c, x0 - 8, y - 2, 6, 7, COL.ink); rect(c, x0 - 7, y - 1, 4, 3, '#C9A0FF'); rect(c, x0 - 6, y + 2, 2, 2, '#C9A0FF'); rect(c, x0 - 6, y, 1, 1, COL.ink); rect(c, x0 - 4, y, 1, 1, COL.ink);
    }, heroBar: function (F, c, hp) { heroHead(F, c, hp); },
    onWave: function (F) { F.alive().forEach(function (f) { if (f.tier === 'elite') F.later.push({ t: F.now + 500, fn: function () { F.word('ELITE', f.x - 4, f.y - f.top - 12, 8, '#C9A0FF', 1000); } }); }); } });

  /* 3 */ add({ id: 'ghost', when: function (F) { return F.alive().some(function (f) { return f.trail - f.hp > f.max * 0.3; }); }, name: 'GHOST TRAIL', tag: 'safe', idea: 'the lost chunk flashes white, then stays YELLOW and drains 0.45 s after the LAST hit: a fast combo builds one long yellow chunk you can read as "that whole string did this".',
    cost: 'low: two stacked bars, the back one tweened', best: 8000,
    fight: { seed: 13, waves: WAVES.regs, trailHold: 550, trailRate: 0.5 },
    foeBar: function (F, c, f, x, y) { hbar(F, c, x, y, f.tier === 'elite' ? 34 : f.tier === 'fodder' ? 14 : 26, f.tier === 'fodder' ? 2 : 4, f); },
    heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 4 */ add({ id: 'chunks', when: function (F) { return F.parts.length > 14; }, name: 'CHUNK BREAK', tag: 'wild', idea: 'damage is physical: the lost piece of the bar breaks into red bricks that fall onto the deck and bounce; a card hit rains a whole handful.',
    cost: 'medium: up to ~20 small brick images per hit for 0.8 s (pool them)', best: 4400,
    fight: { seed: 14, waves: WAVES.regs, trailRate: 3 },
    foeBar: function (F, c, f, x, y) { f.barX = x; f.barY = y; hbar(F, c, x, y, 28, 4, f, { noTrail: true, white: false }); },
    onDamage: function (F, f, info) { if (!info.toHp) return; f.barX = R(f.x + f.kb - 5); f.barY = R(f.y - f.top - 4); var w = 28, x0 = f.barX - w / 2, a = f.hp / f.max, b = Math.min(1, (f.hp + info.toHp) / f.max), n = Math.max(1, R((b - a) * w)); for (var i = 0; i < n; i++) for (var j = 0; j < 2; j++) F.parts.push({ x: x0 + a * w + i, y: f.barY + j * 2, vx: F.r(-20, 70), vy: F.r(-110, -30), col: j ? '#E8402C' : '#FF8070', t0: F.now, life: 900, g: 520, s: 2, floor: f.y - 1 }); },
    heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 5 */ add({ id: 'guard', when: function (F) { return F.alive().some(function (f) { return f.tier === 'elite' && F.now < f.stagUntil && F.now - f.breakT > 250 && F.now - f.lastHitT < 120; }); }, name: 'GUARD SHELL', tag: 'safe', idea: 'an elite wears 4 steel PLATES over its bar. Hits on plates go "clang" (small grey numbers, only 15% gets through); each plate pops off; the last one = BREAK!: 3 s of stagger, every hit x2 in orange. Plates bolt back on.',
    cost: 'medium: 4 plate images + 1 popping plate, bar frame swap for the BREAK state', best: 10600,
    fight: { seed: 15, waves: WAVES.elite },
    foeBar: function (F, c, f, x, y) {
      if (!f.guardMax) { plainFoe(F, c, f, x, y); return; }
      var brk = F.now < f.stagUntil, x0 = hbar(F, c, x, y, 32, 4, f, { frame: brk && (Math.floor(F.now / 120) & 1) ? '#FF8A2C' : COL.ink }), q = f.guardMax / 4, n = Math.ceil(f.guard / q - 1e-6);
      if (f.plN === undefined) f.plN = 4; if (n < f.plN) { for (var k = n; k < f.plN; k++) F.parts.push({ x: x0 + k * 8 + 2, y: y - 5, vx: 40 + k * 15, vy: -130, col: '#C8C8D8', t0: F.now, life: 800, g: 450, s: 3, floor: f.y - 1 }); f.plN = n; } if (n > f.plN) f.plN = n;
      for (var i = 0; i < 4; i++) { var px = x0 + i * 8; if (i < n) { rect(c, px - 1, y - 6, 8, 5, COL.ink); rect(c, px, y - 5, 6, 3, '#8E9CBC'); rect(c, px, y - 5, 6, 1, '#E0E6F0'); rect(c, px + 1, y - 4, 1, 1, COL.ink); rect(c, px + 4, y - 4, 1, 1, COL.ink); } else rect(c, px, y - 3, 6, 1, 'rgba(142,156,188,0.35)'); }
      if (brk) { digits(c, 'x2', x0 + 40, y - 2, 1, '#FFD0A0', COL.orange, true); }
    }, heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 6 */ add({ id: 'bossseg', when: function (F) { return F.alive().some(function (f) { return f.segFinish > F.now && F.now - f.segT > 300; }); }, name: 'BOSS SEGMENTS', tag: 'safe', idea: 'the boss bar under the plate: face, NAME, 4 segments. Crossing a notch = the boss staggers 2 s and that notch blinks GOLD "FINISH": a card fired inside the window is a segment finisher (+800, coins).',
    cost: 'low: one long bar, 3 notch images, a face crop; the gold window is one blinking image', best: 9300,
    fight: { seed: 16, waves: WAVES.bossOnly, cardWait: true, cardEvery: 4000 },
    hud: function (F, D) { var b = bossOf(F); if (b) txt(b.name, 66, 17, 7, '#FFB0A0', 'left'); },
    over: function (F, c) {
      var b = bossOf(F); if (!b) return; var g = bossTop(F, c, b, {}), seg = g.w / b.segs;
      for (var i = 1; i < b.segs; i++) { var nx = R(g.x0 + i * seg); rect(c, nx - 1, g.y - 2, 2, g.h + 4, COL.ink); rect(c, nx, g.y - 3, 1, 1, '#FFD23C'); }
      for (i = b.seg; i < b.segs; i++) { var sx = R(g.x0 + i * seg); rect(c, sx + 2, g.y + 2, 3, 1, COL.ink); rect(c, sx + 5, g.y + 3, 3, 1, COL.ink); }
      if (b.segFinish && F.now < b.segFinish && (Math.floor(F.now / 110) & 1)) { var bx = R(g.x0 + b.seg * seg); rect(c, bx - 3, g.y - 3, 6, g.h + 6, COL.gold); }
      digits(c, b.seg + '', g.x0 + g.w + 8, g.y, 1, '#FFF4D8', COL.gold, true);
    },
    onSeg: function (F, b) { F.word('FINISH', 66 + b.seg * 150 / b.segs, 38, 8, COL.gold, 1600); },
    heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 7 */ add({ id: 'layers', when: function (F) { return F.words.some(function (w) { return w.text[0] === 'x' && F.now - w.t0 > 150 && F.now - w.t0 < 320; }); }, name: 'STACKED LAYERS', tag: 'safe', idea: 'the boss bar never looks empty: 4 coloured LAYERS stacked (violet > gold > orange > red) with a big "x3" beside it, like their raid bosses. Each layer drained = the colour peels off with a puff.',
    cost: 'low: one bar, 4 fill colours, a counter', best: 12000,
    fight: { seed: 17, waves: WAVES.bossOnly },
    hud: function (F, D) { var b = bossOf(F); if (!b) return; txt(b.name, 66, 17, 7, '#FFB0A0', 'left'); txt(fmt(b.hp), 216, 17, 7, '#FFF4D8', 'right'); },
    over: function (F, c) {
      var b = bossOf(F); if (!b) return; var cols = ['#E8402C', '#FF8A2C', '#FFD23C', '#A64DFF'], per = b.max / 4, Ln = Math.max(0, Math.ceil(b.hp / per - 1e-6) - 1), x0 = 66, w = 150, y = 20, h = 6;
      bossTop(F, c, b, {}); rect(c, x0, y, w, h, Ln > 0 ? cols[Ln - 1] : '#2A0C14');
      var fr = (b.hp - Ln * per) / per, tr = Math.min(1, Math.max(fr, (b.trail - Ln * per) / per)); rect(c, x0, y, R(w * tr), h, '#FFF4D8'); rect(c, x0, y, R(w * fr), h, cols[Ln]); rect(c, x0, y, R(w * fr), 1, 'rgba(255,255,255,0.45)');
      digits(c, 'x' + (Ln + 1), x0 + w + 12, y - 3, 2, '#FFF4D8', cols[Ln], true);
    },
    update: function (F) { var b = bossOf(F); if (!b || b.dead) return; var cols = ['#E8402C', '#FF8A2C', '#FFD23C', '#A64DFF'], Ln = Math.max(0, Math.ceil(b.hp / (b.max / 4) - 1e-6) - 1); if (b.lay === undefined) b.lay = Ln; if (Ln < b.lay) { b.lay = Ln; F.burst(70, 23, 16, [cols[Ln + 1], '#FFF4D8'], 120, 600, 300, 2); F.word('x' + (Ln + 1), 228, 36, 10, cols[Ln], 900); } },
    heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 8 */ add({ id: 'stagger', when: function (F) { return F.alive().some(function (f) { return F.now < f.stagUntil && F.now - f.stunT > 500 && F.now - f.lastHitT < 120; }); }, name: 'STAGGER METER', tag: 'safe', idea: 'under the boss bar a YELLOW break meter fills from hits (basic +4, crit +9, card +26) and slowly drains if you stop. Full = STAGGER!: the boss kneels 3 s and takes x2 (orange numbers) while the meter counts down.',
    cost: 'low: a second thin bar with 10 ticks; numbers recoloured', best: 14200,
    fight: { seed: 18, waves: WAVES.bossOnly, stun: true },
    hud: function (F, D) { var b = bossOf(F); if (!b) return; txt(b.name, 66, 17, 7, '#FFB0A0', 'left'); if (F.now < b.stagUntil) txt('x2', 224, 32, 8, '#FFD23C', 'left'); },
    over: function (F, c) {
      var b = bossOf(F); if (!b) return; bossTop(F, c, b, {}); var x0 = 66, w = 150, y = 28, st = F.now < b.stagUntil, fr = st ? (b.stagUntil - F.now) / 3000 : b.stun / b.stunMax;
      rect(c, x0 - 1, y - 1, w + 2, 5, COL.ink); rect(c, x0, y, w, 3, '#3A2A08'); rect(c, x0, y, R(w * fr), 3, st ? (Math.floor(F.now / 100) & 1 ? '#FFF4D8' : '#FFD23C') : '#FFD23C'); rect(c, x0, y, R(w * fr), 1, '#FFF4D8');
      for (var i = 1; i < 10; i++) rect(c, x0 + R(i * w / 10), y, 1, 3, 'rgba(20,12,28,0.6)');
      rect(c, x0 - 8, y - 1, 5, 5, COL.ink); rect(c, x0 - 7, y, 3, 3, '#FFD23C');
    },
    number: function (F, f, info, nx, ny) { if (info.kind === 'card') F.num(nx, ny - 4, info.amt, 3, info.stag ? '#FFD0A0' : '#C8F4FF', info.stag ? COL.orange : '#5FD4FF'); else F.num(nx, ny, info.amt, info.stag ? 3 : 2, info.stag ? '#FFD0A0' : COL.pale, info.stag ? COL.orange : COL.gold); },
    heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 9 */ add({ id: 'shield', when: function (F) { return F.hero.shield > 0 && F.alive().some(function (f) { return f.shield > 0 && f.shield < f.shieldMax; }); }, name: 'SHIELD LAYER', tag: 'safe', idea: 'a blue SHIELD row sits ON TOP of the red bar (hatch bearers carry 150): hits on it show blue numbers, it shatters into blue shards with "SHIELD BROKEN". Every second card gives the captain the same blue row over his bar.',
    cost: 'low: one segmented blue bar + a shard burst', best: 9100,
    fight: { seed: 19, waves: WAVES.shield, cardShield: true, dmgMul: 1.4 },
    foeBar: function (F, c, f, x, y) { hbar(F, c, x, y, f.tier === 'elite' ? 32 : f.tier === 'fodder' ? 12 : 24, 3, f); if (f.shield > 0) shieldRow(F, c, x, y - 3, f.tier === 'elite' ? 32 : 24, f); },
    heroBar: function (F, c, hp) { heroHead(F, c, hp, { w: 28 }); } });

  /* 10 */ add({ id: 'finish', when: function (F) { return F.alive().some(function (f) { return f.finish && F.now - f.finishT > 400; }); }, name: 'FINISH MARK', tag: 'safe', idea: 'at 25% the bar turns GOLD with moving stripes, a gold arrow bobs over the foe and he kneels. The card waits for it (manual-style): the finisher kills with a huge gold number and 3x coins.',
    cost: 'low: a gold striped bar (2 frames), an arrow image; the kill clip is p5/p6\'s job', best: 7300,
    fight: { seed: 20, waves: WAVES.regs, cardWait: true, cardEvery: 3500 },
    foeBar: function (F, c, f, x, y) {
      var w = f.tier === 'elite' ? 32 : f.tier === 'fodder' ? 12 : 24, h = f.tier === 'fodder' ? 2 : 4;
      if (!f.finish) { hbar(F, c, x, y, w, h, f); return; }
      var x0 = R(x - w / 2); rect(c, x0 - 2, y - 2, w + 4, h + 4, Math.floor(F.now / 150) & 1 ? COL.gold : COL.ink); rect(c, x0, y, w, h, '#3A2A08');
      var fw = R(w * f.hp / f.max); rect(c, x0, y, fw, h, COL.gold); for (var i = -h; i < fw; i += 4) { var sx = i + (Math.floor(F.now / 60) % 4); for (var k = 0; k < h; k++) if (sx + k >= 0 && sx + k < fw) rect(c, x0 + sx + k, y + h - 1 - k, 1, 1, '#FFF4D8'); }
      var ay = y - 9 + R(2 * Math.sin(F.now / 120)); rect(c, x - 3, ay, 7, 2, COL.ink); rect(c, x - 2, ay + 2, 5, 2, COL.ink); rect(c, x - 1, ay + 4, 3, 2, COL.ink); rect(c, x - 2, ay, 5, 1, COL.gold); rect(c, x - 1, ay + 2, 3, 2, COL.gold); rect(c, x, ay + 4, 1, 1, COL.gold);
    },
    hud: function (F, D) { F.alive().forEach(function (f) { if (f.finish) txt('FINISH', f.x - 4, f.y - f.top - 16, 6, COL.gold); }); },
    heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 11 */ add({ id: 'caphead', when: function (F) { return F.hero.trail - F.hero.hp > 70 && F.alive().length >= 2; }, name: 'CAPTAIN: OVER HEAD', tag: 'safe', idea: 'the captain\'s bar rides over his head like the foes\' but GREEN, wider, with a tick every 100 HP and his number; red trail for what he just lost, a green fill for heals.',
    cost: 'low: the same bar, green; ticks are one repeated image', best: 7700,
    fight: { seed: 21, waves: WAVES.hero, dmgMul: 2.4, healWave: 0.2 },
    foeBar: function (F, c, f, x, y) { plainFoe(F, c, f, x, y); },
    heroBar: function (F, c, hp) { var h = F.hero, y = GY - K.topOf(E.hero) - 8; hbar(F, c, hp.x + 2, y, 34, 4, h, { pal: GRN, ticks: 34 * 100 / h.max }); digits(c, String(R(h.hp)), hp.x - 22, y - 1, 1, '#FFF4D8', COL.grn, true); if (F.now - h.gainT < 700) rect(c, hp.x - 15, y - 2, 34, 1, COL.grnL); } });

  /* 12 */ add({ id: 'capcards', when: function (F) { return F.now - F.hero.lastHitT < 100 && F.hero.hp < 900 && F.alive().length >= 2; }, name: 'CAPTAIN: BY THE CARDS', tag: 'safe', idea: 'the captain\'s big bar sits at the bottom next to his four cards (where the thumb is), with a heart and "740 / 1000"; it shakes and flashes red when he is hit. No bar over his head.',
    cost: 'low: HUD bar + 4 card frames; must be planned with the card row', best: 9500,
    fight: { seed: 22, waves: WAVES.hero, dmgMul: 2.2, healWave: 0.2 },
    foeBar: function (F, c, f, x, y) { plainFoe(F, c, f, x, y); },
    over: function (F, c) {
      var h = F.hero, hit = F.now - h.lastHitT < 160, j = hit ? ((Math.floor(F.now / 40) & 1) ? 1 : -1) : 0, ce = F.o.cardEvery || 4500;
      rect(c, 0, 128, W, 16, 'rgba(10,8,24,0.55)');
      var x0 = 30 + j; hbar(F, c, x0 + 36, 136, 72, 5, h, { pal: GRN, frame: hit ? '#E8402C' : COL.ink, ticks: 72 * 100 / h.max });
      rect(c, x0 - 9, 133, 7, 6, COL.ink); rect(c, x0 - 8, 134, 2, 2, '#E8402C'); rect(c, x0 - 5, 134, 2, 2, '#E8402C'); rect(c, x0 - 8, 136, 5, 1, '#E8402C'); rect(c, x0 - 7, 137, 3, 1, '#E8402C'); rect(c, x0 - 6, 138, 1, 1, '#E8402C');
      var icons = ['#5FD4FF', '#FF8A2C', '#3FBF5F', '#FFD23C'];
      for (var i = 0; i < 4; i++) { var cx = 120 + i * 17, on = i === F.cardN % 4, fr = on ? Math.min(1, h.card / ce) : 1; rect(c, cx - 1, 128, 16, 15, COL.ink); rect(c, cx, 129, 14, 13, '#131C40'); rect(c, cx, 129 + R(13 * (1 - fr)), 14, R(13 * fr), on ? '#24336A' : '#1E2A5A'); E.disc(c, cx + 7, 135, 3, 1); c.fillStyle = icons[i]; E.disc(c, cx + 7, 135, 3, 1); rect(c, cx - 1, 128, 16, 1, on && fr >= 1 ? COL.gold : '#24336A'); }
    },
    hud: function (F, D) { var h = F.hero; txt(R(h.hp) + ' / ' + h.max, 66, 133, 6, F.now - h.lastHitT < 160 ? '#FFB0A0' : '#FFF4D8'); } });

  /* 13 */ add({ id: 'capplate', when: function (F) { return F.now - F.hero.lastHitT < 120 && F.hero.hp < 900; }, name: 'CAPTAIN: ON THE PLATE', tag: 'safe', idea: 'top-left a portrait plate like their hero cards: his face, LV, a green bar and the number. When he is hit the face jolts and goes red for a blink, so you look up and see who is hurting.',
    cost: 'low: a bust image, a bar, a red overlay frame', best: 7700,
    fight: { seed: 23, waves: WAVES.hero, dmgMul: 2.2, healWave: 0.2 },
    foeBar: function (F, c, f, x, y) { plainFoe(F, c, f, x, y); },
    over: function (F, c) {
      var h = F.hero, hit = F.now - h.lastHitT < 200, j = hit ? ((Math.floor(F.now / 40) & 1) ? 1 : -1) : 0;
      if (!K._hb) { var bc = document.createElement('canvas'); bc.width = 28; bc.height = 28; PEOPLE.draw(bc.getContext('2d'), E.hero, 0, 0, { size: 'bust' }); K._hb = bc; }
      rect(c, 3, 3, 82, 26, 'rgba(10,8,24,0.75)'); rect(c, 4 + j, 4, 24, 24, COL.ink); rect(c, 5 + j, 5, 22, 22, '#1E4E8A'); c.drawImage(K._hb, 3, 3, 22, 22, 5 + j, 5, 22, 22);
      if (hit) { c.fillStyle = 'rgba(232,64,44,0.45)'; c.fillRect(5 + j, 5, 22, 22); }
      hbar(F, c, 56, 19, 52, 5, h, { pal: GRN, frame: hit ? '#E8402C' : COL.ink, ticks: 52 * 100 / h.max });
    },
    hud: function (F, D) { var h = F.hero; txt('LV 12', 31, 14, 6, COL.gold, 'left'); txt(String(R(h.hp)), 82, 14, 6, '#FFF4D8', 'right'); } });

  /* 14 */ add({ id: 'lowhp', when: function (F) { return F.hero.hp < F.hero.max * 0.25 && (F.now % 1300) > 320 && (F.now % 1300) < 500 && F.alive().length >= 2; }, name: 'LOW HP, CALM', tag: 'safe', idea: 'below 30% NOTHING flashes full-screen: his bar beats once every 1.3 s (a red frame pulse), he breathes out a puff, a thin dark-red edge glows on HIS side only. At 15% SECOND WIND refills the bar with a gold sweep.',
    cost: 'low: bar frame pulse, 2 puff images, one edge image; no sound loop', best: 5200,
    fight: { seed: 24, waves: WAVES.hero, heroStart: 340, dmgMul: 1.6, healWave: 0.04, reSecondWind: 14000 },
    foeBar: function (F, c, f, x, y) { plainFoe(F, c, f, x, y); },
    heroBar: function (F, c, hp) {
      var h = F.hero, low = h.hp < h.max * 0.3, ph = (F.now % 1300) / 1300, beat = low && ph < 0.12, y = GY - K.topOf(E.hero) - 8, w = 30;
      if (low) { rect(c, R(hp.x + 2 - w / 2) - 2, y - 2, w + 4, 8, beat ? '#E8402C' : '#7A1622'); }
      hbar(F, c, hp.x + 2, y, w, 4, h, { pal: GRN });
      if (F.now - h.swT < 900) { var u = (F.now - h.swT) / 900, sx = R(hp.x + 2 - w / 2 + w * u); rect(c, sx - 2, y - 2, 3, 8, COL.gold); }
      if (low && ph > 0.2 && ph < 0.6) { var a = (ph - 0.2) / 0.4, px = hp.x + 10 + a * 8, py = GY - 46 - a * 4; c.fillStyle = 'rgba(232,240,255,' + (0.8 - a * 0.6).toFixed(2) + ')'; c.fillRect(R(px), R(py), 2 + R(a * 2), 2); c.fillRect(R(px) + 3, R(py) - 2, 1, 1); }
    },
    over: function (F, c) { var h = F.hero; if (h.hp >= h.max * 0.3) return; var ph = (F.now % 1300) / 1300, k = ph < 0.15 ? 0.55 : 0.3; c.fillStyle = 'rgba(122,22,34,' + k + ')'; c.fillRect(0, 0, 3, K.H); c.fillStyle = 'rgba(122,22,34,' + (k * 0.5) + ')'; c.fillRect(3, 0, 3, K.H); } });

  /* 15 */ add({ id: 'wavebar', when: function (F) { return F.roster && F.roster.filter(function (f) { return f.dead; }).length >= 3 && F.alive().length >= 4; }, name: 'WAVE BAR', tag: 'wild', idea: 'with 9 foes on screen, ONE bar under the plate holds the whole wave\'s HP plus a skull per foe (struck out as they die). Over heads only a 1 px sliver appears once a foe is hurt: the crowd stays clean.',
    cost: 'low: 1 bar + up to 10 skull icons; tiny head slivers', best: 5000,
    fight: { seed: 25, waves: WAVES.horde, cleave: 3 },
    foeBar: function (F, c, f, x, y) { if (f.hp < f.max && !f.dead) hbar(F, c, x, y + 2, 10, 1, f, { noTrail: true, white: false, frame: 'rgba(20,12,28,0.6)' }); },
    over: function (F, c) {
      var fs = F.roster || [], tot = 0, hp = 0, tr = 0; fs.forEach(function (f) { tot += f.max; hp += f.dead ? 0 : f.hp; tr += f.dead ? Math.max(0, f.trail * (F.now - f.deadT < 450 ? 1 : 0)) : f.trail; }); if (!tot) return;
      var e = { hp: hp, max: tot, trail: Math.max(hp, tr), lastHitT: -9e9 }; hbar(F, c, W / 2, 18, 110, 4, e);
      fs.forEach(function (f, i) { var sx = W / 2 - fs.length * 3.5 + i * 7, sy = 25, dead = f.dead; rect(c, sx - 1, sy - 1, 6, 6, COL.ink); rect(c, sx, sy, 4, 3, dead ? '#3A3040' : '#F0E6C8'); rect(c, sx + 1, sy + 3, 2, 1, dead ? '#3A3040' : '#F0E6C8'); if (!dead) { rect(c, sx + 1, sy + 1, 1, 1, COL.ink); rect(c, sx + 3, sy + 1, 1, 1, COL.ink); } else rect(c, sx - 1, sy + 2, 6, 1, '#E8402C'); });
    }, heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 16 */ add({ id: 'focus', when: function (F) { return F.alive().length >= 3 && F.target() && F.target().hp < F.target().max * 0.7 && F.target().state === 'idle'; }, name: 'TARGET FOCUS', tag: 'wild', idea: 'only the foe the captain is hitting gets the big bar, its number and four gold corner brackets; the rest show a 6 px grey sliver. When it dies the brackets SLIDE to the next one.',
    cost: 'low: 4 corner images tweened, one big + small bar', best: 6100,
    fight: { seed: 26, waves: WAVES.mix },
    foeBar: function (F, c, f, x, y) { var t = F.target(); if (f === t) return; hbar(F, c, x, y + 1, 8, 1, f, { pal: { fill: '#8E9CBC', hi: '#8E9CBC', back: '#2A2A3A', trail: '#8E9CBC' }, noTrail: true, white: false }); },
    mid: function (F, c) {
      var t = F.target(); if (!t) return; var tx = t.x + t.kb - 5, ty = t.y - t.top - 4;
      if (F.fx0 === undefined) { F.fx0 = tx; F.fy0 = ty; } F.fx0 += (tx - F.fx0) * 0.25; F.fy0 += (ty - F.fy0) * 0.25; var x = R(F.fx0), y = R(F.fy0), w = 24, h = t.top + 8;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var cx = x + d[0] * (w / 2 + 2), cy = y + 4 + (d[1] > 0 ? h : -2); rect(c, cx - (d[0] > 0 ? 4 : 0), cy, 5, 1, COL.gold); rect(c, cx, cy - (d[1] > 0 ? 4 : 0), 1, 5, COL.gold); });
      hbar(F, c, x, y - 2, 30, 4, t); digits(c, String(R(t.hp)), x + 24, y - 3, 1, '#FFF4D8', COL.red, true);
    }, heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 17 */ add({ id: 'floor', when: function (F) { return F.alive().length >= 2 && F.alive().filter(function (f) { return f.hp < f.max * 0.8; }).length >= 1 && F.now - F.hero.lastHitT > 300; }, name: 'FLOOR BAR', tag: 'wild', idea: 'no bar over any head: each fighter\'s HP is drawn ON THE DECK under his feet where the shadow would be. Skills and heads are never covered; the eye already looks at the feet for wind-ups.',
    cost: 'low: bars drawn under the figure layer; breaks if feet are hidden', best: 8500,
    fight: { seed: 27, waves: WAVES.mix }, noShadow: true, tellY: 12,
    back: function (F, c) {
      F.foes.forEach(function (f) { if (f.dead) return; var w = f.tier === 'fodder' ? 16 : f.tier === 'regular' ? 24 : 34; hbar(F, c, f.x - 4 + f.kb, f.y + 1, w, 3, f, { frame: COL.ink, pal: f.finish ? { fill: COL.gold, hi: '#FFF4D8', back: '#2A0C14', trail: '#FFF4D8' } : RED }); });
      var h = F.hero; hbar(F, c, HX + 1, GY + 1, 28, 3, h, { pal: GRN, frame: COL.ink });
    } });

  /* 18 */ add({ id: 'inbar', update: function (F) { F.foes.forEach(function (f) { if (f.disp === undefined) f.disp = f.hp; f.disp += (f.hp - f.disp) * 0.16; if (Math.abs(f.hp - f.disp) < 1) f.disp = f.hp; }); }, when: function (F) { return F.alive().some(function (f) { return f.disp !== undefined && f.disp - f.hp > 25; }) && F.alive().length >= 2; }, name: 'NUMBER IN THE BAR', tag: 'safe', idea: 'a fat bar with the HP number printed inside it that ROLLS down as he is hit (164 ... 120 ... 98): kids read the number, not the length. Fodder get none.',
    cost: 'low: bar + a number label; the roll is a tween', best: 6400,
    fight: { seed: 28, waves: WAVES.regs },
    foeBar: function (F, c, f, x, y) {
      if (f.tier === 'fodder') { hbar(F, c, x, y + 2, 12, 2, f); return; } if (f.disp === undefined) f.disp = f.hp;
      var w = f.tier === 'elite' ? 36 : 28; hbar(F, c, x, y - 4, w, 7, f); var s = String(R(f.disp)); digits(c, s, x, y - 3, 1, '#FFF4D8', '#C8C8D8', true);
    }, heroBar: function (F, c, hp) { var h = F.hero, y = GY - K.topOf(E.hero) - 12; hbar(F, c, hp.x + 2, y, 30, 7, h, { pal: GRN }); digits(c, String(R(h.hp)), hp.x + 2, y + 1, 1, '#FFF4D8', '#C8C8D8', true); } });

  /* 19 */ add({ id: 'hitsleft', when: function (F) { return F.alive().length >= 3 && F.alive().some(function (f) { return f.hp <= 50; }); }, name: 'HITS LEFT BADGE', tag: 'wild', idea: 'over each foe a small shield badge with ONE number: how many of the captain\'s basic hits it still needs (3 ... 2 ... 1). At 1 the badge turns gold. A child can count down with it.',
    cost: 'low: a badge image + a number; the count is hp / average basic hit', best: 6300,
    fight: { seed: 29, waves: WAVES.mix },
    foeBar: function (F, c, f, x, y) {
      var n = Math.max(1, Math.ceil(f.hp / 50)), s = n > 99 ? '99' : String(n), last = n === 1, w = s.length * 4 + 5;
      rect(c, x - w / 2 - 1, y - 8, w + 2, 10, COL.ink); rect(c, x - w / 2, y - 7, w, 8, last ? COL.gold : '#3A1E6C'); rect(c, x - 2, y + 1, 5, 2, COL.ink); rect(c, x - 1, y + 1, 3, 1, last ? COL.gold : '#3A1E6C');
      digits(c, s, x + 1, y - 5, 1, last ? COL.ink : '#FFF4D8', last ? COL.ink : '#C9A0FF', true); hbar(F, c, x, y + 4, 14, 1, f, { noTrail: true, white: false });
    }, heroBar: function (F, c, hp) { heroHead(F, c, hp); } });

  /* 20 */ add({ id: 'fade', when: function (F) { return F.alive().length >= 2 && F.alive().some(function (f) { return f.lastHitT < 0; }) && F.alive().some(function (f) { return f.lastHitT > 0 && f.hp < f.max; }); }, name: 'BARS ONLY WHEN HURT', tag: 'wild', idea: 'a calm deck: fodder and regulars show NO bar until they are first hit; it fades out 2 s after the last hit. Elites and the boss always show theirs, so "a bar on screen" itself means danger.',
    cost: 'low: bar alpha tween (Roblox: BackgroundTransparency)', best: 4200,
    fight: { seed: 30, waves: WAVES.mix },
    foeBar: function (F, c, f, x, y) {
      var a = f.tier === 'elite' ? 1 : f.lastHitT < 0 ? 0 : Math.max(0, Math.min(1, 1 - (F.now - f.lastHitT - 2000) / 400)); if (a <= 0) return; c.save(); c.globalAlpha = a; plainFoe(F, c, f, x, y); c.restore();
    }, heroBar: function (F, c, hp) { var h = F.hero; if (h.hp < h.max || F.now - h.lastHitT < 2400) heroHead(F, c, hp); } });

  window.P2ITEMS = { list: L, hbar: hbar, heroHead: heroHead, shieldRow: shieldRow, bossTop: bossTop, WAVES: WAVES, RED: RED, GRN: GRN };
})();
