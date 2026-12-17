/* WANTED WATERS (loop C): the whole fight as ONE pure rule set. No drawing, no clock, no DOM.
   The same file runs in node (sim.js) and in the browser (proof/proof.js), and it is written the way the server would run it:
   state in, a choice in ('calm' | 'bold'), a log out. Nothing here depends on WHEN the player tapped. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.VOYAGE = f(); })(this, function () {
  'use strict';
  var K = {
    legs: 5,                      // forks per voyage, then the port
    forkSec: 3.6, roundSec: 0.6, payoutSec: 1.1, portSec: 5.5, noFightSec: 3.0, towSec: 5.0,
    starMax: 5, starPay: 0.25, starFoe: 0.18, bossStar: 0.06,
    portsToBoss: 5,
    laneFoe: 1.45, lanePay: 1.8, heavyP: 0.12, heavyX: 2.4,
    thinkMargin: 1.25, thinkReserve: 0.5, wrenBoldHull: 0.90, wrenMaxCost: 0.50,           // Wren (level 1) only takes the BOLD card with at least this much hull, and never on a storm or a ghost crew
    upAtk: 0.05, upHull: 0.05, upBase: 2500, upGrow: 1.17,
    gold: 1 / 150, daily: 1 / 20, bodyDrop: 1 / 40, wantedDrop: 0.15,
    chest: [['COMMON', 0.80, 1], ['RARE', 0.17, 3], ['EPIC', 0.027, 12], ['LEGENDARY', 0.003, 80]]
  };
  /* the build: five real skills (Skills.lua: Triple Blade Art + a fruit) and three crew jobs (Crew.lua passives) */
  var BUILD = {
    atk: 100, hull: 1000, crit: 0.10,
    skills: [
      { n: 'TWIN SLASH', tag: 'BASIC', pct: 115, cd: 0, src: 'style' },
      { n: 'CROSS CUT', tag: 'PRESSURE', pct: 135, cd: 3, fx: 'EXPOSED', src: 'style' },
      { n: 'LION DRAW', tag: 'BURST', pct: 190, cd: 5, vs: 'EXPOSED', bonus: 0.30, src: 'style' },
      { n: 'DETONATE', tag: 'BURST', pct: 170, cd: 4, src: 'fruit' }
    ],
    crew: ['wren', 'oro', 'hale']
  };
  var LANES = [
    { name: 'BRASSGATE REACH', mooks: ['recruit', 'cadet', 'taxsgt'], elites: ['fencer', 'officer'], wreck: ['skeleton', 'stitched'], boss: 'brasswick', bossName: 'WARDEN BRASSWICK' },
    { name: 'STORM REEF', mooks: ['lancer', 'spitter', 'urchin'], elites: ['tidemonk', 'carapace'], wreck: ['eel', 'seasnake'], boss: 'leviathan', bossName: 'THE LEVIATHAN' },
    { name: 'FOGBANK', mooks: ['smuggler', 'juggler', 'ropedancer'], elites: ['lampcharm', 'firebreath'], wreck: ['wraith', 'skeleton'], boss: 'brasswick', bossName: 'THE FOG ADMIRAL' },
    { name: 'IRON ARMADA', mooks: ['bruiser', 'raider', 'windup'], elites: ['mate', 'gladiator'], wreck: ['reaper', 'wraith'], boss: 'leviathan', bossName: 'THE IRON KING' }
  ];
  var NAMES = ['IRON', 'RED', 'ONE-EYE', 'MAD', 'SILENT', 'LUCKY', 'SALT', 'BLACK', 'OLD', 'QUICK'], NAMES2 = ['MARLO', 'VESK', 'DUNN', 'ORRA', 'PIKE', 'TALLOW', 'BRINE', 'KESS', 'HOLT', 'RUE'];
  var GHOSTS = ['xX_Kraken_Xx', 'CaptainMila09', 'saltydog77', 'N0VA_sails', 'lil_anchor', 'TidePrince'];

  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function lane(S) { return LANES[(S.lane - 1) % LANES.length]; }
  function foeMul(S, calm) { return Math.pow(K.laneFoe, S.lane - 1) * (calm ? 1 : 1 + K.starFoe * S.stars); }   /* the stars bring hunters to the BOLD cards only: a calm card is always calm */
  function payMul(S) { return Math.pow(K.lanePay, S.lane - 1) * (1 + K.starPay * S.stars) * (S.crew.indexOf('wren') >= 0 ? 1.08 : 1); }

  function newState(seed, build) {
    build = build || BUILD;
    return { seed: seed, n: 0, lane: 1, ports: 0, leg: 0, voyage: 1, hullMax: build.hull, hull: build.hull, atk: build.atk, crit: build.crit, skills: build.skills, crew: build.crew.slice(),
      stars: 0, starThisVoyage: false, x2: false, hold: 0, beli: 0, bounty: 0, atkLv: 0, hullLv: 0, bossesBeaten: 0, t: 0,
      stat: { kills: 0, legs: 0, sinks: 0, taps: 0, earned: 0, drops: { COMMON: 0, RARE: 0, EPIC: 0, LEGENDARY: 0 }, gold: 0, goldWon: 0, elites: 0, bossTry: 0, bossWin: 0, bossAt: [], starSum: 0, starN: 0, wrecks: 0, storms: 0, ghosts: 0 } };
  }

  /* THE FORK: two cards, made by the server from (seed, counter). The left one is CALM, the right one is BOLD. */
  function card(S, kind, r) {
    var L = lane(S), fm = foeMul(S, kind === 'PATROL' || kind === 'GOLD' || kind === 'DAILY'), pm = payMul(S), c = { kind: kind, star: 0, bodies: 0, pool: 0, dmg: 0, pay: 0, fight: true };
    if (kind === 'PATROL') { c.title = 'PATROL'; c.foes = [pick(r, L.mooks), pick(r, L.mooks), pick(r, L.mooks)]; c.bodies = 3; c.pool = 1900 * fm; c.dmg = 13 * fm; c.pay = 900 * pm; c.line = '3 ' + 'TOLL BOATS'; }
    else if (kind === 'WANTED') { c.title = 'WANTED'; c.foes = [pick(r, L.mooks), pick(r, L.mooks), pick(r, L.elites)]; c.bodies = 3; c.pool = 2800 * fm; c.dmg = 36 * fm; c.pay = 4500 * pm; c.star = 1; c.who = pick(r, NAMES) + ' ' + pick(r, NAMES2); c.dropP = K.wantedDrop; }
    else if (kind === 'GOLD') { c.title = 'GOLDEN WANTED'; c.foes = [pick(r, L.elites)]; c.bodies = 1; c.pool = 3900 * fm; c.dmg = 34 * fm; c.pay = 4500 * 20 * pm / (1 + K.starPay * S.stars); c.star = 1; c.who = 'KING ' + pick(r, NAMES2); c.dropP = 1; c.gold = true; }
    else if (kind === 'DAILY') { c.title = "TODAY'S POSTER"; c.foes = [pick(r, L.elites)]; c.bodies = 1; c.pool = 3000 * fm; c.dmg = 31 * fm; c.pay = 4500 * 3 * pm / (1 + K.starPay * S.stars); c.star = 1; c.who = pick(r, NAMES) + ' ' + pick(r, NAMES2); c.dropP = 0.5; c.daily = true; }
    else if (kind === 'GHOST') { c.title = 'GHOST CREW'; c.foes = ['wraith', 'reaper']; c.bodies = 2; c.pool = 3100 * fm; c.dmg = 27 * fm; c.pay = 6500 * pm; c.star = 1; c.who = pick(r, GHOSTS); c.dropP = 0.2; c.ghost = true; }
    else if (kind === 'STORM') { c.title = 'STORM'; c.fight = false; c.flat = 0.15; c.pay = 0; c.x2 = true; }
    else if (kind === 'RAFT') { c.title = 'REPAIR RAFT'; c.fight = false; c.heal = 0.25; }
    else if (kind === 'WRECK') { c.title = 'WRECK'; c.fight = false; c.chest = true; c.pay = 700 * pm; }
    return c;
  }
  function fork(S) {
    var r = rng(S.seed * 7919 + S.n * 104729 + 17), a = r(), b = r(), calm, bold;
    calm = a < 0.15 && S.hull < S.hullMax * 0.9 ? 'RAFT' : a < 0.32 ? 'WRECK' : 'PATROL';
    bold = b < K.gold ? 'GOLD' : b < K.gold + K.daily ? 'DAILY' : b < 0.24 ? 'STORM' : b < 0.36 && S.lane + S.ports > 1 ? 'GHOST' : 'WANTED';
    var f = { calm: card(S, calm, r), bold: card(S, bold, r), legsLeft: K.legs - S.leg - 1 };
    f.calm.cost = estimate(S, f.calm); f.bold.cost = estimate(S, f.bold);
    return f;
  }

  /* ONE ENCOUNTER, round by round (a round = one row of the server log; the client plays it at 0.6 s a round).
     The boarding party is ONE life pool with N bodies (a body falls each time the pool crosses 1/N): one CombatResolver enemy with phases. */
  function fight(S, c, r, mean, o) {
    o = o || {}; var pool = c.pool, pool0 = c.pool, hull = o.hull != null ? o.hull : S.hull, rounds = [], cd = S.skills.map(function () { return 0; }), exposed = o.exposed ? 99 : 0, alive = c.bodies, has = function (id) { return S.crew.indexOf(id) >= 0; }, n = 0, atk = S.atk * (o.atkMul || 1), bell = 0;
    var open = has('oro') ? Math.round(pool0 * 0.15) : 0; pool -= open;
    while (pool > 0 && hull > 0 && n < 60) {
      n++; var row = { r: n, crew: [] };
      /* the hero: the server's Auto picks the best ready skill (a BURST waits for EXPOSED if CROSS CUT is one round away) */
      var best = 0, i, s;
      for (i = 0; i < S.skills.length; i++) { s = S.skills[i]; if (cd[i] > 0) continue; var v = s.pct * (s.vs && exposed > 0 ? 1 + s.bonus : 1) + (s.fx && exposed <= 0 ? 60 : 0); if (v > (S.skills[best].pct * (cd[best] > 0 ? 0 : 1) * (S.skills[best].vs && exposed > 0 ? 1 + S.skills[best].bonus : 1) + (S.skills[best].fx && exposed <= 0 && cd[best] <= 0 ? 60 : 0))) best = i; }
      s = S.skills[best]; var crit = mean ? false : r() < S.crit + (has('pim') ? 0.06 : 0), d = atk * s.pct / 100 * (exposed > 0 ? 1.2 : 1) * (s.vs && exposed > 0 ? 1 + s.bonus : 1) * (crit ? 2 : mean ? 1 + S.crit : 1);
      var broke = false; if (c.bell && bell >= c.bell - 1 && s.tag === 'BURST') { broke = true; bell = -1; }
      d = Math.round(d); pool -= d; row.hero = { skill: s.n, tag: s.tag, src: s.src, dmg: d, crit: crit, combo: !!(s.vs && exposed > 0), broke: broke };
      for (i = 0; i < cd.length; i++) if (cd[i] > 0) cd[i] -= has('brakka') ? 2 : 1; cd[best] = s.cd;
      if (exposed > 0) exposed--; if (s.fx === 'EXPOSED') { exposed = Math.max(exposed, 3); row.hero.fx = 'EXPOSED'; }
      if (has('oro') && n % 4 === 0) { var od = Math.round(atk * 1.2); pool -= od; row.crew.push({ id: 'oro', what: 'CANNON', v: od }); }
      var left = Math.max(0, Math.ceil(alive * 0 + c.bodies * Math.max(0, pool) / pool0 - 1e-9)); row.kills = alive - left; alive = left;
      /* the party hits the hull */
      if (pool > 0) { var heavy = !mean && r() < K.heavyP, hd = c.dmg * (0.4 + 0.6 * alive / c.bodies) * (mean ? 1 + K.heavyP * (K.heavyX - 1) : (0.7 + 0.6 * r()) * (heavy ? K.heavyX : 1)); if (heavy) row.heavy = true; if (c.bell) { bell++; if (bell >= c.bell) { hd += c.bellDmg; row.bell = true; bell = 0; } else if (bell === c.bell - 1) row.bellWarn = true; } hd = Math.round(hd); hull -= hd; row.foe = hd; }
      if (has('hale') && hull > 0) { var heal = Math.round(S.hullMax * 0.004); hull = Math.min(o.cap || S.hullMax, hull + heal); row.crew.push({ id: 'hale', what: 'MEND', v: heal }); }
      row.pool = Math.max(0, pool); row.hull = Math.max(0, hull); rounds.push(row);
    }
    return { rounds: rounds, open: open, won: pool <= 0 && hull > 0, hull: Math.max(0, Math.round(hull)), n: n };
  }
  /* what a card will cost, as the server's dry run with average dice. This number is printed ON the card. */
  function estimate(S, c) {
    if (!c.fight) return c.flat ? Math.round(S.hullMax * c.flat) : c.heal ? -Math.round(Math.min(S.hullMax - S.hull, S.hullMax * c.heal)) : 0;
    var f = fight(S, c, null, true, { hull: 1e9, cap: 1e12 }); return Math.max(0, Math.round(1e9 - f.hull));
  }
  function chestRoll(r) { var x = r(), acc = 0, i; for (i = 0; i < K.chest.length; i++) { acc += K.chest[i][1]; if (x < acc) return K.chest[i]; } return K.chest[0]; }

  /* TAKE A CARD. Returns everything the client needs to play it back. Changes S. */
  function take(S, f, side) {
    var c = f[side], r = rng(S.seed * 31337 + S.n * 7 + (side === 'bold' ? 3 : 1)), out = { card: c, side: side, pay: 0, drops: [], sunk: false, sec: 0 }, pm0 = payMul(S);
    S.n++; S.leg++; S.stat.legs++; S.stat.starSum += S.stars; S.stat.starN++;
    if (c.kind === 'STORM') { S.hull -= Math.round(S.hullMax * c.flat); S.stat.storms++; out.sec = K.noFightSec; if (S.hull <= 0) { S.hull = 0; out.sunk = true; } else { S.x2 = true; out.x2set = true; } }
    else if (c.kind === 'RAFT') { out.heal = Math.min(S.hullMax - S.hull, Math.round(S.hullMax * c.heal)); S.hull += out.heal; out.sec = K.noFightSec; }
    else if (c.kind === 'WRECK') { S.stat.wrecks++; out.sec = K.noFightSec; var ch = chestRoll(r); out.chest = ch[0]; out.pay = Math.round(c.pay * ch[2] * (0.8 + 0.4 * r())); S.stat.drops[ch[0]]++; if (ch[0] !== 'COMMON') out.drops.push(ch[0]); }
    else { var ft = fight(S, c, r, false); out.fight = ft; out.sec = ft.n * K.roundSec; S.hull = ft.hull;
      if (c.gold) S.stat.gold++;
      if (ft.won) { out.pay = Math.round(c.pay); S.stat.kills += c.bodies; if (c.kind !== 'PATROL') S.stat.elites++; if (c.gold) S.stat.goldWon++; if (c.kind === 'GHOST') S.stat.ghosts++;
        var i, p = c.dropP || 0; if (c.kind === 'PATROL') for (i = 0; i < c.bodies; i++) if (r() < K.bodyDrop) { var d1 = chestRoll(r); out.drops.push(d1[0]); S.stat.drops[d1[0]]++; }
        if (p && r() < p) { var d2 = c.gold ? K.chest[3] : c.daily ? K.chest[2] : chestRoll(r); if (d2[0] === 'COMMON') d2 = K.chest[1]; out.drops.push(d2[0]); S.stat.drops[d2[0]]++; }
        if (c.star) gainStar(S, out); }
      else out.sunk = true; }
    out.sec += K.forkSec + K.payoutSec;
    if (out.sunk) { S.stat.sinks++; out.lostHold = Math.floor(S.hold / 2); S.hold -= out.lostHold; out.lostStars = S.stars; S.stars = 0; out.sec += K.towSec; S.t += out.sec; port(S, out, true); return out; }
    if (out.pay > 0 && S.x2) { out.pay *= 2; out.doubled = true; S.x2 = false; }
    S.hold += out.pay; S.t += out.sec;
    if (S.leg >= K.legs) port(S, out, false);
    return out;
  }
  function gainStar(S, out) { S.starThisVoyage = true; if (S.stars < K.starMax) { S.stars++; out.star = 1; } }
  /* THE PORT: the hold is banked (it can never be lost after this), the hull is made whole, the heat cools one star if nobody was hunted. */
  function port(S, out, towed) {
    out.port = { banked: S.hold, towed: towed }; S.beli += S.hold; S.bounty += S.hold; S.stat.earned += S.hold; S.hold = 0; S.hull = S.hullMax; S.leg = 0; S.voyage++;
    if (!towed) { S.ports++; S.t += K.portSec; if (!S.starThisVoyage && S.stars > 0) { S.stars--; out.port.cooled = true; } }
    S.starThisVoyage = false; out.port.bossReady = S.ports >= K.portsToBoss;
  }
  /* WREN STEERS (this is Auto, and it is also what sails while the player is away). Level 1: careful. */
  function wren(S, f) {
    var b = f.bold; if (b.kind === 'STORM' || b.kind === 'GHOST') return 'calm';   /* she never rides a storm and never hunts a ghost crew */
    if (b.gold || b.daily) return b.cost * 1.2 < S.hull ? 'bold' : 'calm';   /* a rare poster: she rings the bell and goes if the ship can take it */
    return S.hull >= S.hullMax * K.wrenBoldHull && b.cost < S.hullMax * K.wrenMaxCost ? 'bold' : 'calm';
  }
  /* a thinking player: reads the cost on the card, spends the hull before the port mends it for free, keeps the stars alive */
  function thinker(S, f) {
    var b = f.bold, c = f.calm, last = f.legsLeft === 0, after = S.hull - b.cost * K.thinkMargin - (last ? 0 : Math.max(0, c.cost) * K.thinkReserve * f.legsLeft);
    if (b.gold || b.daily) return b.cost * 1.1 < S.hull ? 'bold' : 'calm';
    if (after <= 0) return 'calm';
    if (b.kind === 'STORM') return !S.x2 && after > S.hullMax * 0.25 ? 'bold' : 'calm';      /* a storm doubles the NEXT reward: worth it with hull to spare */
    if (c.kind === 'RAFT' && S.hull < S.hullMax * 0.4 && !last) return 'calm';
    return 'bold';
  }
  /* a careless kid: the red card is shiny (70%), otherwise whatever Wren does */
  function kid(S, f, r) { return r() < 0.7 ? 'bold' : wren(S, f); }

  /* THE BOSS: a boarding action in three decks, the hull carried through; between decks ONE order (two cards). Full hull at the start; each star is +6% damage. */
  function bossDecks(S) { var m = Math.pow(K.laneFoe, S.lane - 1); return [
    { name: 'THE GUN DECK', bodies: 3, pool: 2300 * m, dmg: 22 * m, foes: lane(S).mooks },
    { name: 'THE GUARD', bodies: 2, pool: 2700 * m, dmg: 30 * m, foes: lane(S).elites },
    { name: lane(S).bossName, bodies: 1, pool: 5200 * m, dmg: 34 * m, bell: 6, bellDmg: 110 * m, boss: true }]; }
  function boss(S, orders, r, mean) {
    var decks = bossDecks(S), hull = S.hullMax, log = [], i, expo = false, am = 1 + K.bossStar * S.stars, sec = 4;
    for (i = 0; i < decks.length; i++) {
      var f = fight(S, decks[i], r, mean, { hull: hull, exposed: expo, atkMul: am }); hull = f.hull; sec += f.n * K.roundSec; log.push({ deck: decks[i], fight: f });
      if (!f.won) return { won: false, log: log, deck: i + 1, left: f.rounds[f.rounds.length - 1].pool / decks[i].pool, sec: sec, hull: 0 };
      if (i < 2) { var o = typeof orders === 'function' ? orders(hull / S.hullMax, i) : orders[i]; expo = o === 'press'; if (o === 'patch') hull = Math.min(S.hullMax, hull + S.hullMax * 0.2); log[i].order = o; sec += 3; }
    }
    return { won: true, log: log, sec: sec, hull: hull };
  }
  function bossOdds(S) { var b = boss(S, function (h) { return h < 0.6 ? 'patch' : 'press'; }, null, true); return { won: b.won, hull: b.hull / S.hullMax, deck: b.deck, left: b.left }; }
  /* the honest next step after a loss: how much more attack would have won (found by trying, not by guessing) */
  function gap(S) { var a0 = S.atk, k; for (k = 0; k < 60; k++) { if (boss(S, function (h) { return h < 0.6 ? 'patch' : 'press'; }, null, true).won) break; S.atk *= 1 + K.upAtk; } S.atk = a0; return k; }
  function upPrice(S) { return Math.round(K.upBase * Math.pow(K.upGrow, S.atkLv + S.hullLv)); }
  function buyAll(S) { var n = 0; while (S.beli >= upPrice(S)) { S.beli -= upPrice(S); if (S.atkLv <= S.hullLv * 2) { S.atkLv++; S.atk = Math.round(BUILD.atk * Math.pow(1 + K.upAtk, S.atkLv)); } else { S.hullLv++; S.hullMax = Math.round(BUILD.hull * Math.pow(1 + K.upHull, S.hullLv)); S.hull = S.hullMax; } n++; } return n; }
  function bossDone(S, res) { S.stat.bossTry++; S.t += res.sec + 6; if (res.won) { S.stat.bossWin++; S.stat.bossAt.push(Math.round(S.t)); S.bossesBeaten++; var pay = Math.round(20000 * Math.pow(K.lanePay, S.lane - 1)); S.beli += pay; S.bounty += pay; S.stat.earned += pay; S.lane++; S.ports = 0; S.stat.kills += 6; return pay; } S.ports = K.portsToBoss - 2; if (S.stars > 0) S.stars--; return 0; }

  return { K: K, BUILD: BUILD, LANES: LANES, rng: rng, newState: newState, fork: fork, take: take, wren: wren, thinker: thinker, kid: kid, estimate: estimate, fight: fight, boss: boss, bossOdds: bossOdds, bossDecks: bossDecks, bossDone: bossDone, gap: gap, upPrice: upPrice, buyAll: buyAll, payMul: payMul, lane: lane };
});
