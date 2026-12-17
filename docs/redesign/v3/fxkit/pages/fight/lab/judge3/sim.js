/* JUDGE 3 MERGED LOOP "WANTED DECK": the simulation the build must keep passing.   Run: node sim.js [minutes=30] > sim.txt
   SPINE = loop A's rules (../loopA/core.js, required read-only: hero + three mates, wave kinds, captain's call, boss with a broadside).
   GRAFT = loop C's session layer, written here: a VOYAGE is 5 waves; kills pay into the HOLD; after wave 5 ONE fork:
           PORT   = bank the hold, mend life, buy upgrades, WANTED -1 star (and the boss, when the server's trial says Auto wins)
           STAY   = WANTED +1 star (max 5), nothing banked, life is NOT mended
           each star: enemy damage +30%, gold +25% (life unchanged, so waves do not get longer).   Washed overboard (life 0 in farm) = half the hold and 2 stars lost; the bank is never touched.
           Under 30% life the red card is not offered (THE CREW REFUSES). Wren (Auto) never flies more than 2 stars (wrenCap; grows with her bond later).
   Loop A's slots are CUT (front speed and "front takes blows" are neutralised below). Loop B's bar is presentation of the same skills and is not simulated.
   Auto      = default crew (Quill, Oro, Hale), never touches anything; Wren's fork rule; the call fires itself 3 s late.
   Attentive = same crew, a thinner margin and no star cap, taps the call on a fresh wave and into the broadside. (attCrew: 1 makes him bring the island's "answers": he then earns LESS, see the last line of the table.)
   Kid       = random crew, STAYS OUT 7 times in 10 whatever the card says, taps the call at random. */
const L = require('../loopA/core.js'), K = L.K, MIN = +(process.argv[2] || 30), SEEDS = [11, 12, 13, 14, 15, 16, 17, 18];
const J = Object.assign({ starLife: 0, starDmg: 0.30, starGold: 0.25, maxStars: 5, forkSecs: 3.5, portSecs: 5, autoMargin: 0.40, attMargin: 0.22, kidStay: 0.7, sinkHold: 0.5, sinkStars: 2, wrenCap: 2, attCrew: 0, refuse: 0.30 }, process.env.J ? JSON.parse(process.env.J) : {});
L.SLOT[0].speed = 1; K.frontTakes = 0;                       /* slots cut */
const HP0 = K.foeHp, DMG0 = K.foeDmg;
function setStars(s) { K.foeHp = HP0 * (1 + J.starLife * s); K.foeDmg = DMG0 * (1 + J.starDmg * s); }
function answers(F) { const mix = F.isl.mix, ks = Object.keys(mix).filter(k => L.KIND[k].answer).sort((a, b) => mix[b] - mix[a]); const c = [L.KIND[ks[0]].answer]; c.push(ks[1] && mix[ks[1]] >= 3 ? L.KIND[ks[1]].answer : 'quill'); if (c.indexOf('hale') < 0) c.push('hale'); else c.push('oro'); return c; }

function run(type, seed) {
  const r = L.RNG(seed * 977), ids = L.CREW_IDS.slice(); let crew = ['quill', 'oro', 'hale'];
  if (type === 'kid') { crew = []; while (crew.length < 3) crew.push(ids.splice(Math.floor(r() * ids.length), 1)[0]); }
  setStars(0);
  const F = new L.Fight({ seed, island: 0, crew, auto: type !== 'attentive', pushBoss: false });
  if (type === 'attentive' && J.attCrew) F.setCrew(answers(F));
  let stars = 0, hold = 0, bank = 0, ups = 0, extra = 0, taps = 0, forks = 0, stays = 0, ports = 0, washed = 0, starTime = 0, lastT = 0, carry = null, hpAtStart = 1, kidDelay = 0, lostHold = 0;
  let lastNew = 0, longest = 0, lastKind = null, bossSecs = [], firstBoss = null, lastCost = 0.1, events = 0, maxStars = 0, drops = { weapon: 0, golden: 0 }, lossCards = [];
  const NEW = { nukewind: 1, sweep: 1, rare: 1, bond: 1, down: 1, call: 1, boss: 1, bosswin: 1, bossloss: 1, break: 1, nuke: 1, washed: 1, island: 1, fled: 1 };
  const now = () => F.t + extra, cost = () => K.upCost * Math.pow(K.upGrow, ups);
  const buy = () => { while (bank >= cost()) { bank -= cost(); if (ups % 2) F.lifeLv++; else F.atkLv++; ups++; } };
  const mark = () => { longest = Math.max(longest, now() - lastNew); lastNew = now(); };
  let earned = 0, limit = MIN * 60;
  while (now() < limit) {
    if (F.call >= 1) {
      if (type === 'attentive') { const b = F.boss, es = F.inRange();
        if (F.mode === 'boss' && b) { if (b.nuke > 0 && b.nuke < K.boss.nukeWind - 0.3) F.wantCall = true; else if (b.nuke <= 0 && b.nukeT > 17 && b.enter <= 0) F.wantCall = true; }
        else if (es.length >= 2 && es.every(e => e.hp > e.max * 0.6)) F.wantCall = true; else if (F.callReady > 8 && es.length) F.wantCall = true;
        if (F.wantCall) taps++; }
      else if (type === 'kid') { if (F.callReady <= K.dt * 1.5) kidDelay = r() * 6; if (F.callReady >= kidDelay && F.inRange().length) { F.wantCall = true; taps++; } }
    }
    const before = F.beli; F.step(); starTime += stars * (now() - lastT); lastT = now(); maxStars = Math.max(maxStars, stars);
    const gain = F.beli - before; if (gain > 0) { const g = gain * (F.mode === 'boss' || F.mode === 'won' ? 1 : 1 + J.starGold * stars); if (F.mode === 'boss' || F.mode === 'won') bank += g; else hold += g; earned += g; }
    for (const e of F.drain()) {
      if (type === 'auto' && seed === SEEDS[0] && now() < 100 && { wave: 1, call: 1, boss: 1, bosswin: 1, rare: 1, nukewind: 1, break: 1, island: 1 }[e.type]) TRACE.push(f1(now()).padStart(5) + ' s  ' + (e.type === 'wave' ? 'wave ' + e.n + ': ' + e.label : e.type === 'call' ? "CAPTAIN'S CALL fires (Auto, 3 s late)" : e.type === 'nukewind' ? 'boss winds up the BROADSIDE (3 s, white)' : e.type === 'break' ? 'BROKEN: boss stunned 4 s' : e.type === 'bosswin' ? 'BOSS DOWN in ' + e.secs + ' s, chest' : e.type === 'rare' ? 'RARE: ' + e.what : e.type === 'island' ? 'island ' + (e.index + 1) + ': ' + e.name : 'BOSS enters'));
      if (NEW[e.type]) mark(); if (!{ blow: 1, hit: 1, foeblow: 1, hurt: 1, guard: 1, enter: 1, dodge: 1, callready: 1, shell: 1, crew: 1 }[e.type]) events++;
      if (e.type === 'rare' && drops[e.what] !== undefined) drops[e.what]++;
      if (e.type === 'wave') { if (e.kind !== lastKind) mark(); lastKind = e.kind;
        if (e.n === 1) { if (carry !== null) F.hero.hp = Math.min(F.hero.max, carry); carry = null; hpAtStart = F.hero.hp / F.hero.max; } }
      if (e.type === 'washed') { washed++; lostHold += hold * J.sinkHold; earned -= hold * J.sinkHold; hold *= (1 - J.sinkHold); stars = Math.max(0, stars - J.sinkStars); setStars(stars); carry = null; }
      if (e.type === 'bosswin') { bossSecs.push(e.secs); if (!firstBoss) firstBoss = now() / 60; buy(); setStars(stars); if (type === 'attentive') F._newCrew = true; }
      if (e.type === 'island' && F._newCrew) { F._newCrew = false; if (J.attCrew) F.setCrew(answers(F)); }
      if (e.type === 'bossloss') { const a = L.advise({ seed: seed + forks, island: F.isl.index, crew: F.mates.map(m => m.id), atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond }); lossCards.push(a.text); if (a.crew && type !== 'auto') { F.setCrew(a.crew); taps++; } setStars(stars); }
      if (e.type === 'waveclear' && e.n === K.wavesPerIsland) {                      /* THE FORK */
        forks++; mark(); FORKT = now(); extra += J.forkSecs; const hp = F.hero.hp / F.hero.max, spent = Math.max(0.04, hpAtStart - hp); lastCost = spent;
        const expect = spent * (1 + J.starDmg), after = hp - expect;                  /* what the red card prints: "ABOUT -x% LIFE" */
        const wren = after >= J.autoMargin && stars < J.wrenCap;                     /* Wren (Auto) is careful and never flies more than wrenCap stars; her cap grows with her bond (later) */
        let stay; if (type === 'kid') stay = r() < J.kidStay && hp >= J.refuse;      /* under J.refuse life the red card is not offered: THE CREW REFUSES */ else stay = type === 'auto' ? wren : after >= J.attMargin; if (type !== 'auto' && stay !== wren) taps++;
        setStars(0); const trial = L.bossTrial({ seed: 1000 + F.isl.index, island: F.isl.index, crew: F.mates.map(m => m.id), atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond });
        if (type === 'auto' && seed === SEEDS[0] && FORKT < 100) TRACE.push(f1(FORKT).padStart(5) + ' s  FORK: life ' + Math.round(hp * 100) + '%, red card prints ABOUT -' + Math.round(expect * 100) + '% LIFE, hold ' + f0(hold) + ', ' + stars + ' star(s) -> Wren: ' + (stay && !trial.win ? 'STAY OUT' : trial.win ? 'PORT, THEN THE BOSS (trial says Auto wins)' : 'PORT'));
        if (stay && !(trial.win && type !== 'kid')) { stays++; stars = Math.min(J.maxStars, stars + 1); carry = F.hero.hp; setStars(stars); }
        else { ports++; bank += hold; hold = 0; buy(); extra += J.portSecs; stars = Math.max(0, stars - 1); carry = null;
          const t2 = L.bossTrial({ seed: 1000 + F.isl.index, island: F.isl.index, crew: F.mates.map(m => m.id), atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond });
          if (t2.win) { F.wantBoss = true; setStars(0); } else setStars(stars); }
      }
    }
  }
  setStars(0);
  return { type, bpm: earned / MIN, kills: F.kills / MIN, island: F.isl.index + 1, won: F.bossWon, lost: F.bossLost, taps: taps / MIN, forks: forks / MIN, stays, ports, washed, stars: starTime / limit, maxStars, longest, events: events / MIN, calls: F.stats.calls / MIN, bossSecs: bossSecs.length ? bossSecs.reduce((a, b) => a + b, 0) / bossSecs.length : 0, lastBoss: bossSecs.length ? bossSecs[bossSecs.length - 1] : 0, firstBoss: firstBoss || 99, weapon: drops.weapon, golden: drops.golden, ups, lostHold, card: lossCards[0] || '' };
}
const TRACE = []; let FORKT = 0; const f1 = x => x.toFixed(1), f0 = x => Math.round(x).toLocaleString('en-US');
const types = ['auto', 'attentive', 'kid'], all = {}; types.forEach(t => all[t] = SEEDS.map(s => run(t, s)));
const avg = (t, k) => all[t].reduce((a, x) => a + x[k], 0) / SEEDS.length, max = (t, k) => Math.max.apply(null, all[t].map(x => x[k]));
const pad = (s, n) => String(s).padEnd(n), f2 = x => x.toFixed(2);
console.log('JUDGE 3 "WANTED DECK" (spine: loop A core.js; graft: loop C voyage layer): ' + MIN + ' minutes, mean of ' + SEEDS.length + ' seeds\n');
console.log(pad('', 44) + types.map(t => pad(t.toUpperCase(), 14)).join(''));
[['Beli / min (banked + hold, losses out)', 'bpm', f0], ['Kills / min', 'kills', f1], ['Forks / min', 'forks', f2], ['Taps / min', 'taps', f1], ["Captain's calls / min", 'calls', f1], ['WANTED stars held (time average)', 'stars', f2], ['Highest stars reached', 'maxStars', f1], ['Times STAYED OUT', 'stays', f1], ['Ports', 'ports', f1], ['Washed overboard (half the hold)', 'washed', f1], ['Beli lost overboard, total', 'lostHold', f0],
  ['Island reached', 'island', f1], ['Bosses won', 'won', f1], ['Bosses lost (soft)', 'lost', f1], ['First boss beaten at, min', 'firstBoss', f1], ['Mean boss fight, s', 'bossSecs', f1], ['Events / min (not blows or hits)', 'events', f0], ['Upgrade levels bought', 'ups', f1], ['Numbered weapons (1/300 kill)', 'weapon', f1], ['Golden posters (1/200 kill)', 'golden', f1]]
  .forEach(([l, k, f]) => console.log(pad(l, 44) + types.map(t => pad(f(avg(t, k)), 14)).join('')));
console.log(pad('Longest stretch with nothing new, s (worst seed)', 44) + '   ' + types.map(t => pad(f1(max(t, 'longest')), 14)).join(''));
const A = avg('auto', 'bpm') / avg('attentive', 'bpm'), Kd = avg('kid', 'bpm') / avg('attentive', 'bpm');
console.log('\nAuto as a share of Attentive (Beli): ' + Math.round(A * 100) + '%     Kid: ' + Math.round(Kd * 100) + '%');
console.log('First defeat cards: ' + types.map(t => t + ': ' + (all[t].map(x => x.card).filter(Boolean)[0] || 'no loss')).join('   |   '));
console.log('\nTHE FIRST 100 SECONDS ON AUTO (seed ' + SEEDS[0] + '):\n' + TRACE.join('\n'));
/* THE CHECKS THE BUILD MUST KEEP PASSING */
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
  ['Kills a minute on Auto between 9 and 22', avg('auto', 'kills') >= 9 && avg('auto', 'kills') <= 22, f1(avg('auto', 'kills'))]
];
console.log('\nCHECKS'); let fail = 0; checks.forEach(c => { if (!c[1]) fail++; console.log(' ' + (c[1] ? 'PASS' : 'FAIL') + '  ' + pad(c[0], 62) + c[2]); });
console.log('\n' + (fail ? fail + ' CHECK(S) FAIL' : 'ALL CHECKS PASS')); process.exitCode = fail ? 1 : 0;
