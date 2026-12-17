/* LOOP B simulation: node sim.js > sim.txt   (no browser; the same core.js the proof plays)
   30 minutes at three player types, plus the same minute under four loadouts. Seeds fixed: the table repeats exactly. */
var CORE = require('./core.js'), K = CORE.KNOB;
function pad(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }
function padR(s, n) { s = String(s); while (s.length < n) s += ' '; return s; }
function fmt(n) { return n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n)); }

/* ---- the three players. They differ in loadout (the decision before the fight) and in taps (during it). ---- */
function policy(kind, g, R, mem) {
  var e = g.en, i;
  if (kind === 'auto') return;
  if (kind === 'attentive') {
    /* 1. guard: one tap per white wind-up. 55% PERFECT, 35% GOOD, 10% too late (then the automatic OK guard still holds). */
    if (e && e.tele && !e.tele.grade && !mem.plan) { var r = R(); mem.plan = r < 0.55 ? 'P' : r < 0.9 ? 'G' : 'X'; }
    if (e && e.tele && !e.tele.grade && mem.plan) { var pw = e.kind === 'boss' ? K.perfectBoss : K.perfectFarm; if ((mem.plan === 'P' && e.tele.left <= pw - 0.1) || (mem.plan === 'G' && e.tele.left <= e.tele.dur - 0.3)) { g.tapGuard(); mem.plan = 'done'; } }
    if (!e || !e.tele) mem.plan = null;
    /* 2. the fruit's big move: save it when it would be wasted on a half-dead deckhand; fire it on a fresh enemy, an elite or a broken boss. */
    var need = K.ultNeed;
    if (g.ult.gauge === need - 1 && !g.ult.save && e && ((e.kind === 'mob' && e.hp < e.max * 0.6) || (e.kind === 'boss' && e.brokenFor <= 0 && e.armor < e.armorMax * 0.5))) { g.tapUlt(); }
    if (g.ult.gauge >= need && g.ult.save && !g.ult.force && e) { if ((e.kind === 'boss' && (e.brokenFor > 0.5 || g.ult.wait > 5)) || e.kind === 'elite' || (e.kind === 'mob' && e.hp > e.max * 0.8)) g.tapUlt(); }
    /* 3. boss only: when the armour is nearly gone, save the biggest skill; release it into the BREAK. */
    if (e && e.kind === 'boss') {
      var big = -1, bp = 0; for (i = 0; i < g.slots.length; i++) if (g.slots[i].s && g.slots[i].s.pct > bp) { bp = g.slots[i].s.pct; big = i; }
      var sl = g.slots[big];
      if (e.brokenFor <= 0 && e.armor < e.armorMax * 0.4 && sl.cd > 0 && sl.cd < 4 && !sl.save) g.tapSlot(big);
      if (e.brokenFor > 0.2 && sl.save) g.tapSlot(big);
    }
    return;
  }
  if (kind === 'kid') {
    /* about 20 random taps a minute: half on a random skill, a third on GUARD, the rest on the big move */
    if (R() < 20 / 600) { var x = R(); if (x < 0.5) g.tapSlot(Math.floor(R() * 4)); else if (x < 0.83) g.tapGuard(); else g.tapUlt(); }
  }
}
/* ---- 30 minutes: farm ten, meet the boss, buy the cheaper upgrade whenever it can be paid (the same rule for everyone) ---- */
function session(kind, loadout, seed, minutes) {
  var g = CORE.create({ seed: seed, loadout: CORE.LOADOUTS[loadout] }), R = CORE.rng(seed * 7 + 3), mem = {}, spent = 0, evKinds = {}, n = minutes * 600, events = 0;
  var cost = function (l) { return 300 * Math.pow(1.11, l); };
  for (var t = 0; t < n; t++) {
    policy(kind, g, R, mem); g.step();
    for (var i = 0; i < g.ev.length; i++) { var k = g.ev[i].k; if (k !== 'basic' && k !== 'blow' && k !== 'ready' && k !== 'statusEnd' && k !== 'tap') events++; evKinds[k] = 1; } g.ev.length = 0;
    for (;;) { var ca = cost(g.atkLvl), cl = cost(g.lifeLvl) * 0.8, a = ca <= cl * 1.5; var c = a ? ca : cl; if (g.beli - spent >= c) { spent += c; if (a) g.atkLvl++; else g.lifeLvl++; } else break; }
  }
  var hs = g.stat.highlights, gap = 0, last = 0, gaps = []; hs.forEach(function (h) { gap = Math.max(gap, h[0] - last); gaps.push(h[0] - last); last = h[0]; }); gaps.sort(function (a, b) { return a - b; }); MED[kind] = gaps[gaps.length >> 1]; P90[kind] = gaps[Math.floor(gaps.length * 0.9)];
  return { g: g, kind: kind, loadout: loadout, minutes: minutes, events: events, gap: gap, atkLvl: g.atkLvl, lifeLvl: g.lifeLvl };
}
function row(name, r) {
  var s = r.g.stat, m = r.minutes, dr = s.drops;
  return padR(name, 22) + pad(s.kills, 6) + pad((s.kills / m).toFixed(1), 7) + pad(fmt(r.g.beli / m), 9) + pad(r.g.island, 7) + pad(s.bossWin + '/' + (s.bossWin + s.bossLoss), 8) + pad((r.g.taps / m).toFixed(1), 7) +
    pad((s.links / m).toFixed(1), 7) + pad(s.chainMax, 6) + pad((s.ults / m).toFixed(1), 6) + pad(s.guards.PERFECT + '/' + s.guards.GOOD + '/' + s.guards.OK, 12) + pad((dr.shard || 0) + '/' + (dr.chest || 0) + '/' + (dr.goldposter || 0) + '/' + (dr.weapon || 0) + '/' + (dr.scroll || 0), 15) + pad((r.events / m).toFixed(0), 6) + pad(r.gap.toFixed(1), 7);
}
var MED = {}, P90 = {};
var HEAD = padR('', 22) + pad('kills', 6) + pad('/min', 7) + pad('Beli/min', 9) + pad('island', 7) + pad('boss W', 8) + pad('taps/m', 7) + pad('link/m', 7) + pad('chain', 6) + pad('ult/m', 6) + pad('guard P/G/OK', 12) + pad('sh/ch/gp/wp/sc', 15) + pad('ev/m', 6) + pad('gap s', 7);
var out = [];
out.push('LOOP B, THE ROTATION: simulation (core.js, ticks of 0.1 s). Run: node sim.js');
out.push('');
out.push('A. 30 MINUTES, THREE PLAYERS (farm ten, boss, the same upgrade-buying rule; mean of 5 seeds shown first, then seed 11 in full)');
out.push('   Auto      = arranged the CHAIN loadout once, then never touches the screen');
out.push('   Attentive = the same loadout, guards the white wind-ups, saves the big move and one skill for the right moment');
out.push('   Kid       = the NO ORDER loadout (skills dropped in any order) and about 20 random taps a minute');
out.push('');
var types = [['Auto', 'auto', 'chain'], ['Attentive', 'attentive', 'chain'], ['Kid', 'kid', 'noorder']], means = {};
types.forEach(function (ty) { var acc = { beli: 0, kills: 0, island: 0, taps: 0, win: 0, loss: 0, gap: 0 }; [11, 22, 33, 44, 55].forEach(function (sd) { var r = session(ty[1], ty[2], sd, 30); acc.beli += r.g.beli / 30 / 5; acc.kills += r.g.stat.kills / 30 / 5; acc.island += r.g.island / 5; acc.taps += r.g.taps / 30 / 5; acc.win += r.g.stat.bossWin / 5; acc.loss += r.g.stat.bossLoss / 5; acc.gap = Math.max(acc.gap, r.gap); }); means[ty[0]] = acc; });
out.push(padR('mean of 5 seeds', 22) + pad('kills/min', 10) + pad('Beli/min', 10) + pad('island', 8) + pad('boss won', 9) + pad('boss lost', 10) + pad('taps/min', 9) + pad('worst gap s', 12) + pad('vs Attentive (kills)', 22));
types.forEach(function (ty) { var a = means[ty[0]]; out.push(padR(ty[0], 22) + pad(a.kills.toFixed(1), 10) + pad(fmt(a.beli), 10) + pad(a.island.toFixed(1), 8) + pad(a.win.toFixed(1), 9) + pad(a.loss.toFixed(1), 10) + pad(a.taps.toFixed(1), 9) + pad(a.gap.toFixed(1), 12) + pad(Math.round(100 * a.kills / means.Attentive.kills) + '%', 22)); });
out.push('   (Beli/min over 30 minutes is dominated by how many islands were cleared, because bounties grow x1.6 an island; section B is the like-for-like farm number.)');
out.push('');
out.push(HEAD);
var full = {}; types.forEach(function (ty) { full[ty[0]] = session(ty[1], ty[2], 11, 30); out.push(row(ty[0] + ' (seed 11)', full[ty[0]])); });
out.push('   guard P/G/OK = PERFECT / GOOD / automatic OK;  sh/ch/gp/wp/sc = shards / chests / golden posters / NUMBERED weapons / skill scrolls;  ev/m = things that happen a minute (not plain blows);  gap = longest stretch without a highlight (chain of 2+, big move, mate, elite, guard, break, rare drop, boss)');
out.push('');
out.push('   gaps between highlights, seed 11: Auto median ' + MED.auto.toFixed(1) + ' s, 9 in 10 under ' + P90.auto.toFixed(1) + ' s, worst ' + full.Auto.gap.toFixed(1) + ' s (the mate alone comes every 18 s)');
out.push('   Bosses, seed 11:');
types.forEach(function (ty) { var bl = full[ty[0]].g.stat.bossLog; out.push('   ' + padR(ty[0], 10) + bl.slice(0, 14).map(function (b) { return 'i' + b.island + (b.win ? ' WIN ' + b.sec.toFixed(0) + 's ' + Math.round(b.life * 100) + '% life' : ' LOSS ' + b.sec.toFixed(0) + 's boss ' + Math.round(b.left * 100) + '%'); }).join(' | ') + (bl.length > 14 ? ' | ...' : '')); });
out.push('');
/* ---- B. like for like: 10 minutes of farm on island 1, no upgrades, no boss ---- */
function farm(kind, loadout, seed, minutes, lo) { var g = CORE.create({ seed: seed, loadout: lo || CORE.LOADOUTS[loadout], farmOnly: true }), R = CORE.rng(seed * 7 + 3), mem = {}, ev = 0; for (var t = 0; t < minutes * 600; t++) { policy(kind, g, R, mem); g.step(); for (var i = 0; i < g.ev.length; i++) { var k = g.ev[i].k; if (k !== 'basic' && k !== 'blow' && k !== 'ready' && k !== 'statusEnd' && k !== 'tap') ev++; } g.ev.length = 0; } var hs = g.stat.highlights, gap = 0, last = 0; hs.forEach(function (h) { gap = Math.max(gap, h[0] - last); last = h[0]; }); return { g: g, minutes: minutes, events: ev, gap: gap }; }
function avgFarm(kind, loadout, lo) { var b = 0, k = 0, t = 0, l = 0, u = 0, cm = 0, gp = 0, low = 1e9, ev = 0, src = {}; [1, 2, 3, 4, 5, 6].forEach(function (sd) { var r = farm(kind, loadout, sd, 10, lo), s = r.g.stat; b += r.g.bounty / 10 / 6; k += s.kills / 10 / 6; t += r.g.taps / 10 / 6; l += s.links / 10 / 6; u += s.ults / 10 / 6; cm = Math.max(cm, s.chainMax); gp = Math.max(gp, r.gap); ev += r.events / 10 / 6; for (var x in s.bySrc) src[x] = (src[x] || 0) + s.bySrc[x]; }); var tot = 0; for (var x in src) tot += src[x]; return { beli: b, kills: k, taps: t, links: l, ults: u, chainMax: cm, gap: gp, ev: ev, src: src, tot: tot }; }
out.push('B. LIKE FOR LIKE: 10 minutes of farm on island 1, no upgrades, no boss (mean of 6 seeds; Beli = bounties, lucky drops left out)');
out.push(padR('', 22) + pad('Beli/min', 9) + pad('kills/m', 8) + pad('s/kill', 7) + pad('taps/m', 7) + pad('link/m', 7) + pad('ult/m', 6) + pad('ev/m', 6) + pad('gap s', 7) + pad('of Attentive', 13));
var fb = {}; types.forEach(function (ty) { fb[ty[0]] = avgFarm(ty[1], ty[2]); });
types.forEach(function (ty) { var a = fb[ty[0]]; out.push(padR(ty[0], 22) + pad(fmt(a.beli), 9) + pad(a.kills.toFixed(1), 8) + pad((60 / a.kills).toFixed(2), 7) + pad(a.taps.toFixed(1), 7) + pad(a.links.toFixed(1), 7) + pad(a.ults.toFixed(1), 6) + pad(a.ev.toFixed(0), 6) + pad(a.gap.toFixed(1), 7) + pad(Math.round(100 * a.beli / fb.Attentive.beli) + '%', 13)); });
var km = avgFarm('kid', 'chain'); out.push(padR('Kid taps, CHAIN build', 22) + pad(fmt(km.beli), 9) + pad(km.kills.toFixed(1), 8) + pad((60 / km.kills).toFixed(2), 7) + pad(km.taps.toFixed(1), 7) + pad(km.links.toFixed(1), 7) + pad(km.ults.toFixed(1), 6) + pad(km.ev.toFixed(0), 6) + pad(km.gap.toFixed(1), 7) + pad(Math.round(100 * km.beli / fb.Attentive.beli) + '%', 13) + '   <- random taps on a good build: never below Auto by much');
out.push('');
/* ---- C. the loadout IS the minute ---- */
out.push('C. THE LOADOUT CHANGES THE MINUTE: Auto, island 1 farm, 10 minutes, 6 seeds. Same hero, same attack; only the four slots, their ORDER and the mate differ.');
out.push(padR('', 34) + pad('Beli/min', 9) + pad('s/kill', 7) + pad('link/m', 7) + pad('chain', 6) + pad('ult/m', 6) + pad('  damage from: blows / style / fruit / weapon / mate / big move / burn+bleed / carried over', 0));
var LO = CORE.LOADOUTS, variants = [['CHAIN (cut>draw>fang>demon)', LO.chain], ['NO ORDER: same four, payoffs first', { fruit: 'flame', slots: LO.noorder.slots, mate: 'pim' }], ['CHAIN with INFERNO for DEMON', { fruit: 'flame', slots: ['crosscut', 'liondraw', 'inferno', 'crossfang'], mate: 'pim' }], ['BURN (fist>inferno>fang>demon)', LO.burn], ['FROST (field>rush>lance>demon)', LO.frost], ['CHAIN without a mate', { fruit: 'flame', slots: LO.chain.slots, mate: 'none' }]];
var base = null;
variants.forEach(function (v) { var a = avgFarm('auto', null, v[1]); if (!base) base = a.beli; var s = a.src, p = function (x) { return pad(Math.round(100 * (s[x] || 0) / a.tot) + '%', 5); }; out.push(padR(v[0], 34) + pad(fmt(a.beli), 9) + pad((60 / a.kills).toFixed(2), 7) + pad(a.links.toFixed(1), 7) + pad(a.chainMax, 6) + pad(a.ults.toFixed(1), 6) + '   ' + p('basic') + p('S') + p('F') + p('W') + p('mate') + p('ult') + p('dot') + p('carry') + pad(Math.round(100 * a.beli / base) + '% of CHAIN', 16)); });
out.push('');
/* ---- D. the boss on Auto against attack level ---- */
out.push('D. BOSS 1 (island 1), 40 tries each: is it gated on presence? Win rate and seconds, by attack level (+8% each) and player');
out.push(padR('', 14) + [0, 2, 4, 6, 8].map(function (l) { return pad('atk+' + l, 16); }).join(''));
function bossTry(kind, lo, atk, seed) { var g = CORE.create({ seed: seed, loadout: CORE.LOADOUTS[lo], atkLvl: atk }), R = CORE.rng(seed * 5 + 1), mem = {}; g.onIsland = 10; g.pendingBoss = true; for (var t = 0; t < 1500; t++) { policy(kind, g, R, mem); g.step(); g.ev.length = 0; if (g.stat.bossWin || g.stat.bossLoss) break; } return { win: g.stat.bossWin > 0, log: g.stat.bossLog[0], taps: g.taps }; }
types.forEach(function (ty) { var line = padR(ty[0], 14); [0, 2, 4, 6, 8].forEach(function (l) { var w = 0, sec = 0, tp = 0; for (var s = 1; s <= 40; s++) { var r = bossTry(ty[1], ty[2], l, s * 13); if (r.win) { w++; sec += r.log.sec; } tp += r.taps; } line += pad(Math.round(100 * w / 40) + '% ' + (w ? (sec / w).toFixed(0) + 's' : '  -') + ' ' + (tp / 40).toFixed(0) + 't', 16); }); out.push(line); });
out.push('   (t = taps in the whole boss fight)');
console.log(out.join('\n'));
