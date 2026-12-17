/* node sim.js [minutes=30] [runs=300] > sim.txt
   30 minutes of WANTED WATERS with the real rules (core.js: the same file the proof plays), three player types, averaged over many seeds.
   AUTO      = Wren steers every fork (0 taps). She boards the boss only when the server's dry run says she wins.
   ATTENTIVE = reads the cost on the card and overrules Wren when she is wrong; a tap is counted only when the pick differs from Wren's.
   KID       = takes the red card 7 times in 10, boards every boss on sight.
   All three buy the same upgrades (+5% attack / +5% hull, cheapest first) at every port. */
var V = require('./core.js'), K = V.K;
var MIN = +process.argv[2] || 30, RUNS = +process.argv[3] || 300;
function run(type, seed) {
  var S = V.newState(seed), r = V.rng(seed * 13 + 5), gaps = [], quiet = 0, lastNew = 0, seen = {}, first5 = null;
  while (S.t < MIN * 60) {
    if (S.ports >= K.portsToBoss) {
      var odds = V.bossOdds(S), go = type === 'kid' ? true : odds.won && (type === 'auto' ? odds.hull > 0.1 : true);
      if (go) { var res = V.boss(S, type === 'kid' ? function () { return r() < 0.5 ? 'patch' : 'press'; } : function (h) { return h < 0.6 ? 'patch' : 'press'; }, V.rng(seed + S.n * 3), false); if (type !== 'auto') S.stat.taps += 1 + (type === 'kid' ? 2 : 0); V.bossDone(S, res); V.buyAll(S); continue; }
      S.ports = K.portsToBoss - 1;   /* slip past: one more voyage, then the flagship is there again */
    }
    var f = V.fork(S), w = V.wren(S, f), side = type === 'auto' ? w : type === 'kid' ? V.kid(S, f, r) : V.thinker(S, f);
    if (side !== w) S.stat.taps++;
    var kinds = f.calm.kind + '/' + f.bold.kind; if (!seen[kinds]) { seen[kinds] = 1; lastNew = S.t; }
    var out = V.take(S, f, side);
    if (out.port) V.buyAll(S);
    if (first5 == null && S.t >= 300) first5 = S.stat.earned;
  }
  S.stat.first5 = first5; S.stat.lane = S.lane; S.stat.atkLv = S.atkLv; S.stat.hullLv = S.hullLv; S.stat.stars = S.stat.starSum / S.stat.starN; S.stat.t = S.t; S.stat.firstBoss = S.stat.bossAt[0] || null;
  return S.stat;
}
function avg(type) {
  var a = { kills: 0, earned: 0, taps: 0, sinks: 0, legs: 0, elites: 0, bossTry: 0, bossWin: 0, stars: 0, lane: 0, gold: 0, goldWon: 0, C: 0, R: 0, E: 0, L: 0, first5: 0, wrecks: 0, storms: 0, ghosts: 0, firstBoss: 0, fb: 0, t: 0 }, i, s;
  for (i = 0; i < RUNS; i++) { s = run(type, 1000 + i); a.kills += s.kills; a.earned += s.earned; a.taps += s.taps; a.sinks += s.sinks; a.legs += s.legs; a.elites += s.elites; a.bossTry += s.bossTry; a.bossWin += s.bossWin; a.stars += s.stars; a.lane += s.lane; a.gold += s.gold; a.goldWon += s.goldWon;
    a.C += s.drops.COMMON; a.R += s.drops.RARE; a.E += s.drops.EPIC; a.L += s.drops.LEGENDARY; a.first5 += s.first5; a.wrecks += s.wrecks; a.storms += s.storms; a.ghosts += s.ghosts; a.t += s.t; if (s.firstBoss) { a.firstBoss += s.firstBoss; a.fb++; } }
  for (var k in a) if (k !== 'fb' && k !== 'firstBoss') a[k] /= RUNS; a.firstBoss = a.fb ? a.firstBoss / a.fb : 0; return a;
}
function pad(s, n) { s = String(s); while (s.length < n) s = ' ' + s; return s; }
function fmt(n) { return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : n.toFixed(0); }
var T = { auto: avg('auto'), att: avg('att'), kid: avg('kid') }, rows = [
  ['forks (legs) / min', function (a) { return (a.legs / MIN).toFixed(1); }],
  ['kills in 30 min', function (a) { return a.kills.toFixed(0); }],
  ['kills / min', function (a) { return (a.kills / MIN).toFixed(1); }],
  ['WANTED / ghost / gold fights won', function (a) { return a.elites.toFixed(1); }],
  ['Beli / min, first 5 min (same build)', function (a) { return fmt(a.first5 / 5); }],
  ['  ...as a share of ATTENTIVE', function (a) { return (100 * a.first5 / T.att.first5).toFixed(0) + '%'; }],
  ['Beli / min, all 30 min (upgrades compound)', function (a) { return fmt(a.earned / MIN); }],
  ['  ...as a share of ATTENTIVE', function (a) { return (100 * a.earned / T.att.earned).toFixed(0) + '%'; }],
  ['taps / min (picks that differ from Wren)', function (a) { return (a.taps / MIN).toFixed(1); }],
  ['average WANTED stars held', function (a) { return a.stars.toFixed(2); }],
  ['times sunk (half the hold lost)', function (a) { return a.sinks.toFixed(1); }],
  ['boss fights tried / won', function (a) { return a.bossTry.toFixed(1) + ' / ' + a.bossWin.toFixed(1); }],
  ['first boss beaten at (min)', function (a) { return a.firstBoss ? (a.firstBoss / 60).toFixed(1) : 'never'; }],
  ['lane reached after 30 min', function (a) { return a.lane.toFixed(1); }],
  ['wrecks dived / storms ridden / ghost crews', function (a) { return a.wrecks.toFixed(0) + ' / ' + a.storms.toFixed(0) + ' / ' + a.ghosts.toFixed(1); }],
  ['drops: common / rare / epic / legendary', function (a) { return a.C.toFixed(1) + ' / ' + a.R.toFixed(1) + ' / ' + a.E.toFixed(2) + ' / ' + a.L.toFixed(3); }],
  ['GOLDEN WANTED seen / caught', function (a) { return a.gold.toFixed(2) + ' / ' + a.goldWon.toFixed(2); }]
];
console.log('WANTED WATERS (loop C): ' + MIN + ' minutes, ' + RUNS + ' seeds per player type, rules = core.js\n');
console.log(pad('', 44) + pad('AUTO', 16) + pad('ATTENTIVE', 16) + pad('KID', 16));
rows.forEach(function (r) { console.log(pad(r[0], 44) + pad(r[1](T.auto), 16) + pad(r[1](T.att), 16) + pad(r[1](T.kid), 16)); });
/* the ordinary minute on Auto, second by second (one seed) */
var S = V.newState(4242), t0 = 0; console.log('\nONE ORDINARY MINUTE ON AUTO (seed 4242), second by second:');
var gapMax = 0, last = 0, ev = 0;
while (S.t < 62) { var f = V.fork(S), side = V.wren(S, f), t = S.t, hull0 = S.hull, o = V.take(S, f, side), c = o.card, line = pad(t.toFixed(1), 6) + ' s  FORK  ' + f.calm.title + ' | ' + f.bold.title + '  -> Wren: ' + c.title + (c.fight ? '   ' + pad((t + K.forkSec).toFixed(1), 5) + ' s  fight ' + o.fight.n + ' rounds, ' + c.bodies + ' kill' + (c.bodies > 1 ? 's' : '') : '') + '   hull ' + hull0 + ' -> ' + (o.port ? S.hull + ' (mended)' : S.hull) + '   +' + o.pay + (o.star ? '   STAR +1' : '') + (o.drops.length ? '   DROP ' + o.drops.join(',') : '') + (o.trap ? '   AMBUSH' : '');
  console.log(line); ev += 2 + (c.fight ? o.fight.n + c.bodies : 1) + (o.star ? 1 : 0);
  if (o.port) { console.log(pad((S.t - K.portSec).toFixed(1), 6) + ' s  PORT  banked ' + o.port.banked + (o.port.cooled ? ', heat cools one star' : '') + ', hull mended'); ev += 2; } }
console.log('events in that minute (forks, picks, blows, kills, stars, port): ' + ev + '; longest stretch between two forks: ' + (K.forkSec + 13 * K.roundSec + K.payoutSec).toFixed(1) + ' s at worst (a 13-round fight), ' + (K.forkSec + 8 * K.roundSec + K.payoutSec).toFixed(1) + ' s typical');
/* the boss on Auto at the level a player has when it first appears */
console.log('\nBOSS 1 (three decks), dry run at different builds:');
[0, 4, 8, 12, 16].forEach(function (lv) { var B = V.newState(1); B.atkLv = lv; B.atk = Math.round(100 * Math.pow(1.05, lv)); B.hullLv = Math.floor(lv / 2); B.hullMax = Math.round(1000 * Math.pow(1.05, B.hullLv)); [0, 3].forEach(function (st) { B.stars = st; var o = V.bossOdds(B), b = V.boss(B, function (h) { return h < 0.6 ? 'patch' : 'press'; }, null, true); console.log('  attack lv ' + pad(lv, 2) + ', hull lv ' + pad(B.hullLv, 2) + ', ' + st + ' stars: ' + (o.won ? 'WIN, hull left ' + Math.round(o.hull * 100) + '%, ' + b.sec.toFixed(0) + ' s' : 'LOSS on deck ' + o.deck + ' (' + Math.round(o.left * 100) + '% of it left); honest next step: +' + V.gap(B) + ' attack levels')); }); });
