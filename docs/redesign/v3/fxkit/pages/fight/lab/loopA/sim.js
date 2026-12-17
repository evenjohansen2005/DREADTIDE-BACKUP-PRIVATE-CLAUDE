/* LOOP A simulation: 30 minutes, three player types, the SAME rules file the proof plays (core.js). Run: node sim.js > sim.txt
   Auto      = never touches anything: the default line-up (Quill, Oro, Hale), the captain's call fires itself, upgrades are bought (one button in the real game).
   Kid       = a random line-up of three, taps the call at a random moment when it is lit (or Auto fires it first), presses the ONE button on a defeat card.
   Attentive = reads the island forecast, brings the two answers + the gold mate, fires the call on a full fresh wave and into the boss's nuke, follows the defeat card.
   All three buy the cheapest upgrade the moment they can afford it, so the difference is line-up and the call only. */
const L = require('./core.js'), K = L.K, MIN = +(process.argv[2] || 30), SEEDS = [11, 12, 13, 14, 15, 16];
const NEW = { nukewind: 1, sweep: 1, rare: 1, bond: 1, down: 1, call: 1, boss: 1, bosswin: 1, bossloss: 1, break: 1, nuke: 1, washed: 1, island: 1, fled: 1 };   /* beats outside the 8-second wave rhythm */
const ROUTINE = { blow: 1, hit: 1, foeblow: 1, hurt: 1, guard: 1, enter: 1, dodge: 1, callready: 1, shell: 1, crew: 1, up: 1 };

function farmCrew(F) { const mix = F.isl.mix, ks = Object.keys(mix).filter(k => L.KIND[k].answer).sort((a, b) => mix[b] - mix[a]); const c = [L.KIND[ks[0]].answer]; if (ks[1] && mix[ks[1]] >= 3) c.push(L.KIND[ks[1]].answer); else c.push('quill'); c.push('wren');
  c.sort((a, b) => ord(a) - ord(b)); return c; }
function ord(id) { return id === 'tide' ? 0 : id === 'quill' ? 1 : id === 'hale' || id === 'wren' ? 9 : 5; }   /* guard in front, healer and gold in the rear */

function run(type, seed) {
  const r = L.RNG(seed * 977), ids = L.CREW_IDS.slice();
  let crew = ['quill', 'oro', 'hale'];
  if (type === 'kid') { crew = []; while (crew.length < 3) { const x = ids.splice(Math.floor(r() * ids.length), 1)[0]; crew.push(x); } }
  const F = new L.Fight({ seed, island: 0, crew, auto: type !== 'attentive', pushBoss: 'ready' });
  let ups = 0, taps = 0, swaps = 0, kidDelay = 0, evN = 0, lastNew = 0, longest = 0, lastKind = null, moves = 0, events = {}, bossSecs = [], advice = [], bossCrew = null, firstLoss = null, minHp = 1, kindsSeen = {};
  const cost = () => K.upCost * Math.pow(K.upGrow, ups), buy = () => { while (F.beli - F.spent >= cost()) { F.spent += cost(); if (ups % 2) F.lifeLv++; else F.atkLv++; ups++; } };
  F.spent = 0; if (type === 'attentive') { crew = farmCrew(F); F.setCrew(crew); swaps++; }
  for (let n = 0; n < MIN * 600; n++) {
    /* inputs */
    if (F.call >= 1) {
      if (type === 'attentive') { const b = F.boss, es = F.inRange();
        if (F.mode === 'boss' && b) { if (b.nuke > 0 && b.nuke < K.boss.nukeWind - 0.3) F.wantCall = true; else if (b.nuke <= 0 && b.nukeT > 17 && b.enter <= 0) F.wantCall = true; }
        else if (es.length >= Math.min(3, es.length + F.queue.length) && es.length >= 2 && es.every(e => e.hp > e.max * 0.6)) F.wantCall = true; else if (F.callReady > 8 && es.length) F.wantCall = true;
        if (F.wantCall) taps++; }
      else if (type === 'kid') { if (F.callReady <= K.dt * 1.5) kidDelay = r() * 6; if (F.callReady >= kidDelay && F.inRange().length) { F.wantCall = true; taps++; } }
    }
    F.step();
    for (const e of F.drain()) {
      events[e.type] = (events[e.type] || 0) + 1; if (!ROUTINE[e.type]) evN++;
      let isNew = NEW[e.type]; if (e.type === 'wave') { if (e.kind !== lastKind) isNew = 1; lastKind = e.kind; kindsSeen[e.kind] = 1; }
      if (isNew) { longest = Math.max(longest, e.t - lastNew); lastNew = e.t; }
      if (e.type === 'hurt') minHp = Math.min(minHp, Math.max(0, F.hero.hp / F.hero.max));
      if (e.type === 'waveclear' || e.type === 'bosswin') buy();
      if (e.type === 'bosswin') { bossSecs.push(e.secs); if (type === 'attentive') { }
      }
      if (e.type === 'waveclear' && e.n === K.wavesPerIsland && type === 'attentive') {          /* the thinking player tries his boss line-ups (the server's trial is the READY gauge on the plate) and goes early at 85%: his timed calls cover the rest */
        const cands = [['quill', 'oro', 'hale'], ['tide', 'quill', 'hale'], ['quill', 'oro', 'pim'], ['quill', 'brakka', 'pim'], ['tide', 'oro', 'hale']]; let best = null;
        cands.forEach(c => { const t = L.bossTrial({ seed: 1000 + F.isl.index, island: F.isl.index, crew: c, atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond }); if (!best || t.left < best.t.left) best = { c, t }; });
        if (best.t.win || best.t.left < 0.15) { F.setCrew(best.c); swaps++; F.wantBoss = true; } }
      if ((e.type === 'island' || e.type === 'bossloss') && type === 'attentive') { const c = farmCrew(F); if (c.join() !== F.mates.map(m => m.id).join()) { F.setCrew(c); swaps++; } }
      if (e.type === 'bossloss') { buy(); if (!firstLoss) firstLoss = { t: e.t, island: F.isl.index, left: e.bossLeft, why: e.why };
        if (type === 'kid') { const a = L.advise({ seed: seed + n, island: F.isl.index, crew: F.mates.map(m => m.id), atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond }); advice.push(a.text); if (a.crew) { F.setCrew(a.crew); swaps++; taps++; } } }
    }
  }
  const d = F.stats.drops, tot = Object.values(F.stats.dmg).reduce((a, b) => a + b, 0), crewDmg = tot - (F.stats.dmg.hero || 0);
  return { type, kills: F.kills, beli: F.beli, bpm: F.beli / MIN, island: F.isl.index + 1, won: F.bossWon, lost: F.bossLost, taps: taps / MIN, swaps, calls: F.stats.calls, evpm: evN / MIN, longest, bossSecs: bossSecs.length ? bossSecs.reduce((a, b) => a + b, 0) / bossSecs.length : 0,
    weapon: d.weapon, golden: d.golden, scroll: d.scroll, rich: d.richGot + '/' + d.rich, stow: d.stowaway, legend: d.legend, chest: d.chest, downs: F.stats.downs, crewShare: crewDmg / tot, levels: ups, advice, firstLoss, washed: events.washed || 0, bonds: Object.values(F.bond).reduce((a, b) => a + b, 0), crew: F.mates.map(m => m.id).join(' '), moves: (events.move || 0) / MIN, killsPm: F.kills / MIN, kinds: Object.keys(kindsSeen).length };
}
const pad = (s, n) => String(s).padEnd(n), f0 = x => Math.round(x).toLocaleString('en-US'), f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const types = ['auto', 'kid', 'attentive'], all = {}; types.forEach(t => all[t] = SEEDS.map(s => run(t, s)));
const avg = (t, k) => all[t].reduce((a, r) => a + r[k], 0) / SEEDS.length, col = 16;
console.log('LOOP A "THE CREW FIGHTS": ' + MIN + ' minutes, mean of ' + SEEDS.length + ' seeds (' + SEEDS.join(', ') + '), rules = core.js\n');
console.log(pad('', 34) + types.map(t => pad(t.toUpperCase(), col)).join(''));
const rows = [['Kills', 'kills', f0], ['Kills / min', 'killsPm', f1], ['Beli total', 'beli', f0], ['Beli / min', 'bpm', f0], ['Island reached (1 = first)', 'island', f1], ['Bosses won', 'won', f1], ['Bosses lost (soft)', 'lost', f1], ['Mean boss fight, s (wins)', 'bossSecs', f1], ['Washed back in farm', 'washed', f1],
  ['Taps / min (call + defeat card)', 'taps', f1], ["Captain's calls fired", 'calls', f1], ['Line-up changes', 'swaps', f1], ['Crew moves / min', 'moves', f1], ['Crew share of damage', 'crewShare', x => Math.round(x * 100) + '%'], ['Mates knocked down', 'downs', f1],
  ['Beats / min (not blows or hits)', 'evpm', f1], ['Longest stretch, nothing new, s', 'longest', f1], ['Upgrade levels bought', 'levels', f1], ['Bond levels gained', 'bonds', f1],
  ['Drops: NUMBERED WEAPON (1/300 kill)', 'weapon', f1], ['Drops: golden poster (1/200 kill)', 'golden', f1], ['Drops: move scroll (1/25 wave)', 'scroll', f1], ['Drops: boss chest', 'chest', f1], ['Drops: legendary (1/200 chest)', 'legend', f1], ['Stowaway captain seen (1/200 wave)', 'stow', f1]];
rows.forEach(([label, k, f]) => console.log(pad(label, 34) + types.map(t => pad(f(avg(t, k)), col)).join('')));
console.log('\nAuto as a share of Attentive: Beli ' + Math.round(100 * avg('auto', 'beli') / avg('attentive', 'beli')) + '%, kills ' + Math.round(100 * avg('auto', 'kills') / avg('attentive', 'kills')) + '%, islands ' + f1(avg('auto', 'island')) + ' of ' + f1(avg('attentive', 'island')));
console.log('Kid as a share of Attentive:  Beli ' + Math.round(100 * avg('kid', 'beli') / avg('attentive', 'beli')) + '%, kills ' + Math.round(100 * avg('kid', 'kills') / avg('attentive', 'kills')) + '%');
console.log('\nPer seed (Beli / island / bosses won-lost / final line-up):');
types.forEach(t => console.log(' ' + pad(t, 10) + all[t].map(r => f0(r.beli) + ' / ' + r.island + ' / ' + r.won + '-' + r.lost + ' / ' + r.crew).join('   |   ')));
console.log('\nGold carriers caught / seen: ' + types.map(t => t + ' ' + all[t].map(r => r.rich).join(' ')).join('   '));
console.log('\nFirst boss loss and the defeat card (seed ' + SEEDS[0] + '):');
types.forEach(t => { const r = all[t][0]; console.log(' ' + pad(t, 10) + (r.firstLoss ? 'at ' + f0(r.firstLoss.t) + ' s, island ' + (r.firstLoss.island + 1) + ', boss had ' + Math.round(r.firstLoss.left * 100) + '% left (' + r.firstLoss.why + ')' + (r.advice[0] ? '  ->  card: "' + r.advice[0] + '"' : (t === 'auto' ? '  ->  (Auto does not read the card)' : '  ->  went early at 85% ready, by choice; he picks his own boss line-up')) : 'no loss')); });

/* farm only, same level, same island: what the line-up alone changes (5 minutes, 4 seeds) */
console.log('\nLINE-UP ALONE, farm only, 5 min x 4 seeds, Beli/min and kills/min:');
function farm(isl, crew, lv) { let b = 0, k = 0, w = 0; [7, 8, 9, 10].forEach(sd => { const F = new L.Fight({ seed: sd, island: isl, crew, atkLv: lv, lifeLv: lv, pushBoss: false }); for (let n = 0; n < 3000; n++) F.step(); b += F.beli / 20; k += F.kills / 20; w += F.drain().filter(e => e.type === 'washed').length; }); return f0(b) + ' Beli, ' + f1(k) + ' kills' + (w ? ', washed back ' + w + 'x' : ''); }
[[0, 0], [1, 8], [2, 15]].forEach(([isl, lv]) => { const I = L.island(isl), F = { isl: I }, ans = farmCrew(F); console.log(' ' + pad(I.name, 16) + pad('default quill oro hale:', 24) + pad(farm(isl, ['quill', 'oro', 'hale'], lv), 30) + pad('answers ' + ans.join(' ') + ':', 30) + pad(farm(isl, ans, lv), 30) + 'no answers hale tide brakka: ' + farm(isl, ['hale', 'tide', 'brakka'], lv)); });
