/* FIGHT round three "WANTED DECK": the simulation the build must keep passing.   Run: node sim.js [minutes=30] > sim.txt
   It runs rules.js, the SAME file the page runs (Session = loop A's deck + the voyage layer). Ported from lab/judge3/sim.js; its 11 checks, plus check 12 (guard and healer at 2+ stars).
   Auto      = default crew (Quill, Oro, Hale), never touches anything: Wren's fork rule, the call fires itself 3 s late (on a boss: 1.5 s into the wind-up).
   Attentive = same crew; taps the call at his moment (a fresh wave, else just before it fires itself; on a boss 0.3 s into the wind-up); a thinner margin at the fork and no star cap.
   Kid       = random crew, STAYS OUT 7 times in 10 whatever the card says, taps the call at random.
   Knobs: K in rules.js; override from the shell: K='{"guardStars":9}' node sim.js. Players: J='{"attMargin":0.3}' node sim.js. */
const L = require('./rules.js'), K = L.K, MIN = +(process.argv[2] || 30), SEEDS = [11, 12, 13, 14, 15, 16, 17, 18];
if (process.env.K) Object.assign(K, JSON.parse(process.env.K));
const J = Object.assign({ attMargin: 0.22, kidStay: 0.7, attRead: 1.5, guardCrew: ['quill', 'tide', 'hale'] }, process.env.J ? JSON.parse(process.env.J) : {});
const QUIET = !!process.env.QUIET;
const NEW = { nukewind: 1, sweep: 1, rare: 1, bond: 1, down: 1, call: 1, boss: 1, bosswin: 1, bossloss: 1, break: 1, nuke: 1, washed: 1, island: 1, fled: 1, fork: 1, port: 1, card: 1 };
const DULL = { blow: 1, hit: 1, foeblow: 1, hurt: 1, guard: 1, enter: 1, dodge: 1, callready: 1, shell: 1, crew: 1, pick: 1, sail: 1, stay: 1, cardclosed: 1 };
const TRACE = [], f1 = x => x.toFixed(1), f0 = x => Math.round(x).toLocaleString('en-US'), f2 = x => x.toFixed(2), pad = (s, n) => String(s).padEnd(n);

function run(type, seed, o) {
  o = o || {}; const r = L.RNG(seed * 977), ids = L.CREW_IDS.slice(); let crew = (o.crew || L.DEFAULT_CREW).slice();
  if (type === 'kid') { crew = []; while (crew.length < 3) crew.push(ids.splice(Math.floor(r() * ids.length), 1)[0]); }
  const S = new L.Session({ seed, crew }), F = S.F, limit = MIN * 60, trace = type === 'auto' && seed === SEEDS[0] && !o.crew;
  let taps = 0, lastNew = 0, longest = 0, lastKind = null, events = 0, kidDelay = 0, forkAt = 0, drops = { weapon: 0, golden: 0 }, starSecs2 = 0;
  const mark = () => { longest = Math.max(longest, S.t - lastNew); lastNew = S.t; };
  while (S.t < limit) {
    /* inputs */
    if (S.mode === 'deck' && F.call >= 1 && type !== 'auto') {
      const b = F.boss, es = F.inRange(); let want = false;
      if (type === 'attentive') {
        if (F.mode === 'boss' && b) { if (b.nuke > 0 && b.nuke < K.boss.nukeWind - 0.3) want = true; else if (b.nuke <= 0 && b.nukeT > 17 && b.enter <= 0 && b.stun <= 0) want = true; }
        else if (es.length >= 2 && es.every(e => e.hp > e.max * 0.6)) want = true; else if (F.callReady >= K.callAutoDelay - 0.25 && es.length) want = true; }
      else { if (F.callReady <= K.dt * 1.5) kidDelay = r() * 6; if (F.callReady >= kidDelay && es.length) want = true; }
      if (want && S.call()) taps++;
    }
    if (S.mode === 'fork' && !S.fork.pick && type !== 'auto' && K.forkSecs - S.fork.left >= J.attRead) {
      const f = S.fork; let pick;
      if (f.gold) pick = 'gold';
      else if (type === 'kid') pick = (r() < J.kidStay && !f.refused) ? 'stay' : 'port';
      else pick = f.boss ? 'port' : (f.after >= J.attMargin && !f.refused) ? 'stay' : 'port';
      if (pick !== f.wren) { if (S.pickFork(pick)) taps++; } else f.pick = f.wren;      /* agreeing with Wren needs no tap */
    }
    if (S.mode === 'card' && type !== 'auto' && S.card.kind !== 'levels') { S.pressCard(); taps++; }      /* the sim never takes the prototype's free levels */
    S.step(); if (S.stars >= 2) starSecs2 += K.dt;
    for (const e of S.drain()) {
      if (trace && S.t < 100 && { wave: 1, call: 1, boss: 1, bosswin: 1, rare: 1, nukewind: 1, break: 1, island: 1, fork: 1, port: 1, stay: 1 }[e.type]) TRACE.push(f1(S.t).padStart(5) + ' s  ' + (e.type === 'wave' ? 'wave ' + e.n + ': ' + e.label : e.type === 'call' ? "CAPTAIN'S CALL fires (Auto, 3 s late)" : e.type === 'nukewind' ? 'boss winds up the BROADSIDE (3 s, white)' : e.type === 'break' ? 'BROKEN: boss stunned 4 s' : e.type === 'bosswin' ? 'BOSS DOWN in ' + e.secs + ' s, chest' : e.type === 'rare' ? 'RARE: ' + e.what : e.type === 'island' ? 'island ' + (e.index + 1) + ': ' + e.name
        : e.type === 'fork' ? 'FORK: life ' + Math.round(e.fork.hp * 100) + '%, red card prints ' + (e.fork.sink ? 'WOULD SINK YOU!' : 'ABOUT -' + Math.round(e.fork.expect * 100) + '% LIFE') + ', hold ' + f0(e.fork.hold) + ', ' + e.fork.stars + ' star(s) -> Wren: ' + (e.fork.boss ? 'PORT, THEN THE BOSS (trial says Auto wins)' : e.fork.wren.toUpperCase()) : e.type === 'port' ? 'PORT: banked ' + f0(e.port.banked) + ', +' + e.port.atk + ' attack, +' + e.port.life + ' life levels' : e.type === 'stay' ? 'STAY OUT: ' + e.stars + ' star(s)' : 'BOSS enters'));
      if (NEW[e.type]) mark(); if (!DULL[e.type]) events++;
      if (e.type === 'rare' && drops[e.what] !== undefined) drops[e.what]++;
      if (e.type === 'wave') { if (e.kind !== lastKind) mark(); lastKind = e.kind; }
    }
  }
  const st = S.stats, bs = st.bossSecs;
  return { type, bpm: (S.earned - S.jackpot) / MIN, jack: S.jackpot / MIN, goldCards: st.golden, kills: F.kills / MIN, island: F.isl.index + 1, won: F.bossWon, lost: F.bossLost, taps: taps / MIN, forks: st.forks / MIN, stays: st.stays, ports: st.ports, washed: st.washed, stars: st.starTime / limit, maxStars: st.maxStars, longest, events: events / MIN, calls: F.stats.calls / MIN, links: F.stats.links / MIN,
    bossSecs: bs.length ? bs.reduce((a, b) => a + b, 0) / bs.length : 0, firstBoss: st.firstBoss || 99, weapon: drops.weapon, golden: drops.golden, ups: S.ups, lostHold: st.lostHold, card: st.cards[0] || '', share2: starSecs2 / limit };
}
const types = ['auto', 'attentive', 'kid'], all = {}; types.forEach(t => all[t] = SEEDS.map(s => run(t, s)));
const avgOf = (a, k) => a.reduce((x, y) => x + y[k], 0) / a.length, avg = (t, k) => avgOf(all[t], k), max = (t, k) => Math.max.apply(null, all[t].map(x => x[k]));
/* check 12: the same attentive player with a GUARD and the HEALER (default: Quill, Tide, Hale) against the default crew (Quill, Oro, Hale) */
const guard = SEEDS.map(s => run('attentive', s, { crew: J.guardCrew }));
console.log('FIGHT round three "WANTED DECK" (rules.js = the page\'s rules): ' + MIN + ' minutes, mean of ' + SEEDS.length + ' seeds\n');
console.log(pad('', 44) + types.map(t => pad(t.toUpperCase(), 14)).join(''));
[['Beli / min (banked + hold, losses out)', 'bpm', f0], ['Kills / min', 'kills', f1], ['Forks / min', 'forks', f2], ['Taps / min', 'taps', f1], ["Captain's calls / min", 'calls', f1], ['LINKs / min', 'links', f1], ['WANTED stars held (time average)', 'stars', f2], ['Highest stars reached', 'maxStars', f1], ['Times STAYED OUT', 'stays', f1], ['Ports', 'ports', f1], ['Washed overboard (half the hold)', 'washed', f1], ['Beli lost overboard, total', 'lostHold', f0],
  ['Island reached', 'island', f1], ['Bosses won', 'won', f1], ['Bosses lost (soft)', 'lost', f1], ['First boss beaten at, min', 'firstBoss', f1], ['Mean boss fight, s', 'bossSecs', f1], ['Events / min (not blows or hits)', 'events', f0], ['Upgrade levels bought', 'ups', f1], ['Numbered weapons (1/300 kill)', 'weapon', f1], ['Golden posters (1/200 kill)', 'golden', f1], ['GOLDEN WANTED cards (1/40 fork)', 'goldCards', f2], ['  their Beli / min (NOT in the first row)', 'jack', f0]]
  .forEach(([l, k, f]) => console.log(pad(l, 44) + types.map(t => pad(f(avg(t, k)), 14)).join('')));
console.log(pad('Longest stretch with nothing new, s (worst seed)', 44) + '   ' + types.map(t => pad(f1(max(t, 'longest')), 14)).join(''));
const A = avg('auto', 'bpm') / avg('attentive', 'bpm'), Kd = avg('kid', 'bpm') / avg('attentive', 'bpm');
console.log('\nAuto as a share of Attentive (Beli): ' + Math.round(A * 100) + '%     Kid: ' + Math.round(Kd * 100) + '%');
console.log('First defeat cards: ' + types.map(t => t + ': ' + (all[t].map(x => x.card).filter(Boolean)[0] || 'no loss')).join('   |   '));
console.log('\nCHECK 12, attentive player, ' + J.guardCrew.join(' + ') + ' against the default crew:   Beli / min ' + f0(avgOf(guard, 'bpm')) + ' against ' + f0(avg('attentive', 'bpm')) + '   stars held ' + f2(avgOf(guard, 'stars')) + ' against ' + f2(avg('attentive', 'stars')) + '   washed ' + f1(avgOf(guard, 'washed')) + ' against ' + f1(avg('attentive', 'washed')) + '   time at 2+ stars ' + Math.round(avgOf(guard, 'share2') * 100) + '%');
if (!QUIET) console.log('\nTHE FIRST 100 SECONDS ON AUTO (seed ' + SEEDS[0] + '):\n' + TRACE.join('\n'));
const checks = [
  ['Auto earns 70 to 85% of Attentive', A >= 0.70 && A <= 0.85, Math.round(A * 100) + '%'],
  ['Kid earns at least 50% of Attentive', Kd >= 0.5, Math.round(Kd * 100) + '%'],
  ['Kid (red 7 times in 10) is washed overboard at most once per 5 minutes', avg('kid', 'washed') <= MIN / 5, f1(avg('kid', 'washed')) + ' in ' + MIN + ' min'],
  ['Auto is washed overboard at most once per 30 minutes', avg('auto', 'washed') <= MIN / 30, f1(avg('auto', 'washed'))],
  ['Attentive holds more stars than Auto, Auto holds at least 1', avg('attentive', 'stars') > avg('auto', 'stars') && avg('auto', 'stars') >= 1, f2(avg('attentive', 'stars')) + ' vs ' + f2(avg('auto', 'stars'))],
  ['Attentive taps at most 8 a minute', avg('attentive', 'taps') <= 8, f1(avg('attentive', 'taps'))],
  ['Attentive is washed overboard sometimes (the risk is real): 0.5 to 4 times', avg('attentive', 'washed') >= 0.5 && avg('attentive', 'washed') <= 4, f1(avg('attentive', 'washed'))],
  ['Auto beats boss 1 inside 6 minutes with no input', avg('auto', 'firstBoss') <= 6, f1(avg('auto', 'firstBoss')) + ' min'],
  ['Auto loses at most 1 boss in 30 minutes', avg('auto', 'lost') <= 1, f1(avg('auto', 'lost'))],
  ['Longest stretch with nothing new under 20 s, Auto, every seed', max('auto', 'longest') < 20, f1(max('auto', 'longest')) + ' s'],
  ['Kills a minute on Auto between 9 and 22', avg('auto', 'kills') >= 9 && avg('auto', 'kills') <= 22, f1(avg('auto', 'kills'))],
  ['12. Guard + healer crew out-earns the default crew at 2+ stars', avgOf(guard, 'bpm') > avg('attentive', 'bpm') && avgOf(guard, 'stars') >= 2, f0(avgOf(guard, 'bpm')) + ' vs ' + f0(avg('attentive', 'bpm')) + ', ' + f2(avgOf(guard, 'stars')) + ' stars']
];
console.log('\nCHECKS'); let fail = 0; checks.forEach(c => { if (!c[1]) fail++; console.log(' ' + (c[1] ? 'PASS' : 'FAIL') + '  ' + pad(c[0], 76) + c[2]); });
console.log('\n' + (fail ? fail + ' CHECK(S) FAIL' : 'ALL CHECKS PASS')); process.exitCode = fail ? 1 : 0;
/* APPENDIX: the server's boss trial (default crew, full life) and one defeat card */
if (!QUIET) { console.log('\nBOSS TRIALS (bossTrial, default crew):');
  [[0, 0], [0, 8], [0, 24], [1, 4], [1, 6], [1, 8], [1, 12]].forEach(([isl, lv]) => { const t = L.bossTrial({ seed: 1000 + isl, island: isl, crew: L.DEFAULT_CREW, atkLv: lv, lifeLv: lv, bond: {} }); console.log('  boss ' + (isl + 1) + ', levels +' + lv + ': ' + (t.win ? 'WIN ' : 'LOSS') + ' ' + f1(t.secs) + ' s, boss left ' + Math.round(t.left * 100) + '%'); });
  const a = L.advise({ seed: 1001, island: 1, crew: L.DEFAULT_CREW, atkLv: 4, lifeLv: 4, bond: {} }), a2 = L.advise({ seed: 1001, island: 1, crew: L.DEFAULT_CREW, atkLv: 4, lifeLv: 4, bond: {} }, L.DEFAULT_CREW);
  console.log('  defeat card, boss 2 at +4 levels, all eight mates owned: ' + a.text + '   [' + a.button + ']'); console.log('  the same with only the default three owned: ' + a2.text + '   [' + a2.button + ']'); }
