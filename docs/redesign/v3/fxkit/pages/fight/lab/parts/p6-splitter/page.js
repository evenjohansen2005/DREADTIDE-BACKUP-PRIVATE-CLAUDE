/* P6 SPLITTER page: 20 swarm clips, each playable as HIT or KILL against 1, 3, 5 or 8 live enemies with HP bars (m1 swarm enemies),
   the captain with his bar, numbers rescaled to the fight's numbers (brainstorm 31: card 420, elite 900, regular 220, fodder 60).
   window.P6 (= window.P6SPLITTER) = { ready, items(), play(id, mode, n), state(), all(), seek(ms), plan() }.  ?item=<id>&mode=hit|kill&n=0|2|4|7 */
(function () {
  'use strict';
  var E = DJ, S = window.SPLIT;
  var RCOL = { single: '#8E9CBC', cleave: '#3E8BFF', splash: '#FF9A1F', pierce: '#5FD4FF', chain: '#A64DFF', all: '#FF2E63' };
  // crowd pools by family (m1 swarm enemies); tiers for the crowd in order
  var FAM = {
    tar: ['m1_brawler', 'm1_powder', 'm1_hatch', 'm1_swinger', 'm1_gunner', 'm1_keg', 'm1_brawler'],
    brine: ['m1_kelp', 'm1_bottle', 'm1_barnacle', 'm1_anchor', 'm1_netter', 'm1_diver', 'm1_kelp'],
    tick: ['m1_tin', 'm1_dancer', 'm1_cuckoo', 'm1_furnace', 'm1_tin', 'm1_cuckoo', 'm1_dancer'],
    gill: ['m1_grunt', 'm1_puffer', 'm1_flounder', 'm1_eel', 'm1_hermit', 'm1_angler', 'm1_grunt']
  };
  var ELITE = { tar: 'm1_quarter', brine: 'm1_captain', tick: 'm1_regulator', gill: 'm1_chief' };
  var TIER_ROT = ['regular', 'fodder', 'regular', 'fodder', 'regular', 'regular', 'fodder'];
  /* items: clip key, how it reaches the crowd, family, default crowd size, the idea, cost to put on a fight page */
  var ITEMS = [
    { id: 'keel', key: 's1/keelF', name: 'KEEL BREAKER', spread: 'splash', fam: 'tar', n: 2, idea: 'heavy slam: the plank catapult is the hit; neighbours eat 40% of the slam', cost: 'zero: clip as is + spread splash' },
    { id: 'lantern', key: 's1/lanternF', name: 'LANTERN SNUFF', spread: 'pierce', fam: 'brine', n: 4, idea: 'one line in the dark cuts the whole queue: 70%, 49%, 34% down the line', cost: 'zero; the lanterns stay on the dress' },
    { id: 'moon', key: 's1/moonwellF', name: 'MOONWELL', spread: 'all', fam: 'tick', n: 4, idea: 'the moon halves fall on everyone: a ripple of hits by distance', cost: 'zero' },
    { id: 'needle', key: 's1/needleF', name: 'NEEDLEPOINT', spread: 'chain', fam: 'gill', n: 2, idea: '8 pokes: each star hops a cyan arc to the next foe (chain, 60%)', cost: 'zero; the chain arc is the kit fx p6arc' },
    { id: 'seeker', key: 's1/ribbonF', name: 'TIDE RIBBON: SEEKER', spread: 'single', fam: 'tar', n: 4, seek: 1, idea: 'the card picks the LOW one in the back: the whole action layer shifts onto him (targetX)', cost: 'targetX option; the hero is drawn shifted (reads as a dash in)' },
    { id: 'fan', key: 's2/smokefan_f', name: 'SMOKE FAN', spread: 'chain', fam: 'brine', n: 4, idea: '6 shots fan out: each shot rotates to the next foe, the last lights the smoke on the target', cost: 'zero' },
    { id: 'drum', key: 's2/drumroll_s', name: 'DRUMROLL KNUCKLES', spread: 'cleave', fam: 'tick', n: 2, idea: '14 punches = 14 bar ticks on the target, the nearest foe takes 50% of each', cost: 'zero; 14 numbers is noisy (p1 counting number wanted)' },
    { id: 'bowl', key: 's2/barrelbowl_s', name: 'BARREL BOWL', spread: 'single', fam: 'tar', n: 2, idea: 'a clip with 3 foes of its own: the crowd is mapped ONTO them (pins fly three ways)', cost: 'clip foes take the crowd ids by order' },
    { id: 'fist', key: 's2/powderfist_f', name: 'POWDER FIST', spread: 'splash', fam: 'gill', n: 2, idea: 'every knuckle blast splashes the queue; third blast knocks back', cost: 'zero' },
    { id: 'forge', key: 's3/forgeF', name: 'FORGE FLOOR', spread: 'all', fam: 'tar', n: 7, idea: 'the deck is the weapon: everyone on it burns, 8 enemies, two rows', cost: 'zero; two rows from SPLIT.layout' },
    { id: 'light', key: 's3/lighthouseF', name: 'LIGHTHOUSE', spread: 'pierce', fam: 'brine', n: 4, idea: 'the beam goes through the line', cost: 'zero' },
    { id: 'wire', key: 's3/wireF', name: 'LIVE WIRE', spread: 'chain', fam: 'tick', n: 4, idea: 'storm: the puddle fuse jumps foe to foe', cost: 'zero' },
    { id: 'pack', key: 's5/packF', name: 'WOLF PACK', spread: 'chain', fam: 'gill', n: 4, idea: 'five wolves: each bite on the target sends one wolf-hop to the queue', cost: 'zero' },
    { id: 'whale', key: 's5/whaleF', name: 'WHALE FALL', spread: 'all', fam: 'brine', n: 4, idea: 'mass: the whale lands on the target, the wave reaches the line', cost: 'zero' },
    { id: 'squid', key: 's5/squidF', name: 'INK SQUID', spread: 'splash', fam: 'tick', n: 2, idea: 'ink bursts splash the near foes', cost: 'zero' },
    { id: 'kraken', key: 's5/krakenF', name: 'KRAKEN GRIP', spread: 'cleave', fam: 'gill', n: 2, idea: 'the foe is carried off by the arms; as a HIT he is dropped back on his spot', cost: 'settle: kit drops him back (off-spot at the kill moment)' },
    { id: 'dice', key: 's4/diceS', name: 'LOADED PIP', spread: 'single', fam: 'tar', n: 2, idea: 'the die rolls the hit count: 5 hits, one target, the queue waits', cost: 'zero' },
    { id: 'spring', key: 's4/springS', name: 'BACKSPRING', spread: 'single', fam: 'brine', n: 0, idea: 'time runs back: the bar REFILLS in the rewind, then the replay takes it all', cost: 'pure-of-time bars give this for free; may confuse' },
    { id: 'chimera', key: 's5/chimeraS', name: 'CHIMERA SHIFT', spread: 'splash', fam: 'tick', n: 4, idea: 'crab, bird, whale: each form a splash on the queue', cost: 'zero' },
    { id: 'day', key: 's6/dayS', name: 'FULL DAY', spread: 'all', fam: 'gill', n: 4, idea: 'a whole day passes on everyone at once: one blow for all', cost: 'one blow = kill clip; as HIT it is one big stagger' }
  ];
  var cur = { id: ITEMS[0].id, mode: 'hit', n: null, all: false, plan: null };
  function item(id) { return ITEMS.filter(function (m) { return m.id === id; })[0]; }
  /* the fight's numbers for one item, mode and crowd size */
  function setup(m, mode, n) {
    var crowd = [], pool = FAM[m.fam], kill = mode === 'kill';
    for (var i = 0; i < n; i++) { var tier = TIER_ROT[i % TIER_ROT.length], max = S.TIERS[tier].hp;
      // HIT: crowd full; KILL: the crowd is worn down (some at FINISH) so the same card can take several
      var hp = kill ? (tier === 'fodder' ? 40 : [110, 60, 150, 90][i % 4]) : max;
      crowd.push({ id: pool[i % pool.length], tier: tier, max: max, hp: hp }); }
    var tgt = { id: ELITE[m.fam], tier: 'elite', max: 900, hp: kill ? 180 : 900 };
    var o = { mode: mode, power: 420, target: tgt, crowd: crowd, spread: m.spread, hero: { hp: kill ? 640 : 820, max: 1000 }, counter: !kill, crowdDeath: 'same', crit: 0 };
    if (m.seek && n >= 2) {   // the low one is in the crowd: swap him in as the target, shift onto his spot
      var L = S.layout(n), j = n - 1; o.target = { id: crowd[j].id, tier: 'regular', max: 220, hp: kill ? 40 : 220 }; crowd[j] = { id: ELITE[m.fam], tier: 'elite', max: 900, hp: 900, x: S.SLOT, row: 0 };
      o.targetX = L[j].x; o.crowd = crowd; o.target.x = L[j].x; }
    return o;
  }
  function label() {
    var m = item(cur.id), p = cur.plan; if (!m || !p) return;
    document.getElementById('nm').textContent = m.name;
    document.getElementById('rar').textContent = m.key + ' . ' + m.spread.toUpperCase() + (cur.all ? ' . PLAYING ALL' : '');
    var t = p.enemies[0], dead = p.enemies.filter(function (e) { return e.dies; }).length;
    document.getElementById('res').textContent = t.hp + ' > ' + t.hpEnd + (dead ? '  .  ' + dead + ' DOWN' : '') + (p.overkill ? '  .  +' + p.overkill : '');
    document.getElementById('idea').textContent = m.idea;
    document.getElementById('bH').className = cur.mode === 'hit' ? 'on' : ''; document.getElementById('bK').className = cur.mode === 'kill' ? 'on' : ''; document.getElementById('bAll').className = cur.all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#crowd button'), function (b) { b.className = +b.getAttribute('data-n') === cur.n ? 'on' : ''; });
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; });
  }
  var BUILT = {};
  function planFor(id, mode, n) { var k = id + '|' + mode + '|' + n; if (!BUILT[k]) { var m = item(id); BUILT[k] = S.build(m.key, setup(m, mode, n)); } return BUILT[k]; }
  function play(id, mode, n) { var m = item(id); if (!m) return false; cur.id = id; cur.mode = mode || cur.mode; cur.n = n === undefined || n === null ? m.n : n; cur.all = false;
    var p = planFor(cur.id, cur.mode, cur.n); cur.plan = p; E.S.list = [p.key]; E.S.idx = 0; E.S.paused = false; E.setClip(p.key); label(); return true; }
  function allKeys() { var o = [], back = {}; ITEMS.forEach(function (m) { ['hit', 'kill'].forEach(function (md) { var p = planFor(m.id, md, m.n); o.push(p.key); back[p.key] = [m.id, md, m.n]; }); }); return { keys: o, back: back }; }
  function playAll() { var A = allKeys(); cur.all = true; E.onClip = function (c) { var b = A.back['p6/' + c.variant]; if (b && cur.all) { cur.id = b[0]; cur.mode = b[1]; cur.n = b[2]; cur.plan = planFor(b[0], b[1], b[2]); label(); } }; E.playList(A.keys, 0); }
  function step(d) { var i = ITEMS.indexOf(item(cur.id)); i = (i + d + ITEMS.length) % ITEMS.length; play(ITEMS[i].id, cur.mode, null); }
  function fit() { var cv = document.getElementById('lab'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  var API = window.P6 = window.P6SPLITTER = { ready: false,
    items: function () { return ITEMS.map(function (m) { return { id: m.id, key: m.key, name: m.name, spread: m.spread, n: m.n, idea: m.idea, cost: m.cost }; }); },
    play: play, all: playAll,
    state: function () { var p = cur.plan; return { id: cur.id, mode: cur.mode, n: cur.n, t: Math.round(E.S.t), real: p ? p.real : 0, key: p ? p.key : null, target: p ? { hp: p.enemies[0].hp, end: p.enemies[0].hpEnd, dies: p.enemies[0].dies } : null, killed: p ? p.killed : 0, overkill: p ? p.overkill : 0, after: p ? S.after(p) : null }; },
    plan: function () { return cur.plan; },
    seek: function (ms) { E.S.paused = true; E.S.t = ms; E.draw(); },
    best: function () { var p = cur.plan, e = p.enemies[0], c = p.clip, g = e.dies ? e.dieG + 60 : (e.ev.length ? e.ev[e.ev.length - 1].g + 90 : c.dur / 2); return Math.round(c.realOf(Math.floor(g)) + 20); },
    errors: function () { return (window.PEOPLE.errors || []).slice(); } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit();
    document.getElementById('prev').onclick = function () { step(-1); }; document.getElementById('next').onclick = function () { step(1); };
    document.getElementById('bH').onclick = function () { play(cur.id, 'hit', cur.n); }; document.getElementById('bK').onclick = function () { play(cur.id, 'kill', cur.n); };
    [].forEach.call(document.querySelectorAll('#crowd button'), function (b) { b.onclick = function () { play(cur.id, cur.mode, +b.getAttribute('data-n')); }; });
    document.getElementById('bAll').onclick = function () { if (cur.all) play(cur.id, cur.mode, cur.n); else playAll(); };
    var ls = document.getElementById('list'); ITEMS.forEach(function (m) { var b = document.createElement('button'); b.textContent = m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', RCOL[m.spread]); b.onclick = function () { play(m.id, cur.mode, null); }; ls.appendChild(b); });
    window.PEOPLE.ready(function () { if (window.M1CAST) M1CAST.install(); E.boot(function () { var q = location.search, mi = (q.match(/item=([a-z]+)/) || [])[1], md = (q.match(/mode=(hit|kill)/) || [])[1], mn = (q.match(/n=(\d)/) || [])[1];
      play(mi && item(mi) ? mi : ITEMS[0].id, md || 'hit', mn !== undefined ? +mn : null); API.ready = true; }); });
  });
})();
