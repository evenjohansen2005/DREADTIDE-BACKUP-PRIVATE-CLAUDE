/* P11 NUMBERS MODEL page: scenario switcher, knob sliders, the 100-run results, and the live preview.
   window.P11 = { ready, items(), play(id), state(), monte(id), snap(id) (fast-forwards the preview to the item's telling moment), set(path, value), cfg(), errors() }
   ?item=<id> opens one scenario. */
(function () {
  'use strict';
  var S = window.P11S, V = window.P11V, cur = { id: null, cfg: null, agg: null, tab: 'HERO' }, ERR = [];
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  function get(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function put(o, p, v) { var ks = p.split('.'), l = ks.pop(); ks.reduce(function (a, k) { return a[k]; }, o)[l] = v; }
  var pc = function (v) { return Math.round(v * 100) + '%'; }, s1 = function (v) { return (+v).toFixed(1); }, s2 = function (v) { return (+v).toFixed(2); }, n0 = function (v) { return String(Math.round(v)); };
  /* the knobs: [path, label, min, max, step, format, cap path] */
  var KN = {
    HERO: [['hero.hpX', 'HP x (of 1,000)', 0.3, 60, 0.1, s1], ['hero.power', 'DAMAGE x', 0.2, 300, 0.1, s1], ['hero.aint', 'SWING EVERY s', 0.2, 2, 0.05, s2], ['hero.crit', 'CRIT', 0, 0.9, 0.01, pc, 'caps.crit'], ['hero.critX', 'CRIT x', 1, 4, 0.1, s1],
      ['hero.cleave', 'BASIC HITS N', 1, 6, 1, n0], ['hero.cardPow', 'CARD DAMAGE x', 0.1, 3, 0.05, s2], ['hero.cardSpeed', 'CARD SPEED x', 0.3, 3, 0.05, s2], ['hero.regen', 'REGEN HP/s', 0, 50, 1, n0]],
    DEFENCE: [['def.dodge', 'DODGE', 0, 0.6, 0.01, pc, 'caps.dodge'], ['def.block', 'BLOCK', 0, 0.7, 0.01, pc, 'caps.block'], ['def.blockCut', 'BLOCK CUTS', 0, 1, 0.05, pc], ['def.parry', 'PARRY', 0, 0.3, 0.01, pc, 'caps.parry'],
      ['def.armour', 'ARMOUR (flat)', 0, 60, 1, n0], ['def.armourPct', 'ARMOUR %', 0, 0.9, 0.01, pc, 'caps.armourPct'], ['def.lifesteal', 'LIFESTEAL', 0, 0.3, 0.01, pc, 'caps.lifesteal'], ['def.shield', 'SHIELD per card', 0, 500, 10, n0],
      ['def.thorns', 'THORNS', 0, 1, 0.05, pc], ['def.secondWind', 'SECOND WIND', 0, 1, 1, n0], ['def.crewSave', 'CREW SAVE', 0, 0.4, 0.01, pc, 'caps.crewSave'], ['crew.n', 'CREW ON DECK', 0, 3, 1, n0], ['crew.hp', 'MATE HP', 50, 3000, 50, n0], ['crew.aggro', 'BLOWS TO CREW', 0, 1, 0.05, pc]],
    ENEMIES: [['foe.fodder.hp', 'FODDER HP', 10, 400, 5, n0], ['foe.fodder.dmg', 'FODDER HIT', 0, 60, 1, n0], ['foe.regular.hp', 'REGULAR HP', 50, 1500, 10, n0], ['foe.regular.dmg', 'REGULAR HIT', 0, 150, 1, n0], ['foe.regular.int', 'REGULAR EVERY s', 0.4, 4, 0.1, s1], ['foe.regular.wu', 'WIND-UP s', 0.1, 1.5, 0.05, s2],
      ['foe.elite.hp', 'ELITE HP', 100, 5000, 50, n0], ['foe.elite.dmg', 'ELITE HIT', 0, 300, 5, n0], ['foe.elite.guard', 'ELITE GUARD', 0, 1, 0.05, pc]],
    BOSS: [['foe.boss.hp', 'BOSS HP', 500, 30000, 100, n0], ['foe.boss.segs', 'SEGMENTS', 1, 8, 1, n0], ['foe.boss.dmg', 'BOSS HIT', 0, 150, 1, n0], ['foe.boss.big', 'BIG BLOW', 0, 1000, 10, n0], ['foe.boss.bigEvery', 'BIG EVERY s', 3, 30, 0.5, s1], ['foe.boss.bigWu', 'TELEGRAPH s', 0.3, 3, 0.1, s1],
      ['foe.boss.enrageAt', 'ENRAGE AT s', 0, 180, 5, n0], ['finish.at', 'FINISH BELOW', 0.05, 0.5, 0.01, pc], ['finish.window', 'FINISH WINDOW s', 0.5, 5, 0.1, s1], ['finish.mode', 'FINISH: card/hold/free', 0, 2, 1, n0]],
    WAVES: [['wave.start', 'FIRST WAVE', 1, 200, 1, n0], ['wave.waves', 'WAVES IN A RUN', 1, 40, 1, n0], ['wave.bossEvery', 'BOSS EVERY', 0, 10, 1, n0], ['wave.fodder', 'FODDER / WAVE', 0, 14, 1, n0], ['wave.regular', 'REGULARS / WAVE', 0, 8, 1, n0], ['wave.front', 'AT ONCE', 1, 8, 1, n0],
      ['wave.hpScale', 'HP GROWTH / WAVE', 1, 1.3, 0.005, s2], ['wave.dmgScale', 'HIT GROWTH / WAVE', 1, 1.3, 0.005, s2], ['wave.healBetween', 'HEAL BETWEEN', 0, 1, 0.05, pc]]
  };
  var TARGET = { fodder: '0.6', regular: '2.5', elite: '8', boss: '30-45' };
  function $(id) { return document.getElementById(id); }

  function compute() { var t0 = performance.now(); cur.agg = NM.monte(cur.cfg, 100, 7); cur.ms = Math.round(performance.now() - t0); V.agg = cur.agg; showRes(); }
  function play(id, keepCfg) {
    var s = S.byId(id) || S.list[0]; cur.id = s.id; if (!keepCfg) cur.cfg = NM.copy(s.cfg);
    compute(); V.start(s, cur.cfg, 1); showList(); showKnobs(); return true;
  }
  var deb = null;
  function setK(path, v) { put(cur.cfg, path, v); clearTimeout(deb); deb = setTimeout(function () { compute(); V.start(S.byId(cur.id), cur.cfg, 1); }, 160); }

  function showList() {
    var l = $('list'); l.innerHTML = '';
    S.list.forEach(function (s, i) { var b = document.createElement('button'); b.textContent = (i + 1) + '. ' + s.name; b.className = s.id === cur.id ? 'on' : ''; b.onclick = function () { play(s.id); }; l.appendChild(b); });
    var s = S.byId(cur.id); $('nm').textContent = s.name; $('ask').textContent = s.ask; $('idea').textContent = s.idea;
  }
  function showKnobs() {
    var t = $('tabs'); t.innerHTML = ''; Object.keys(KN).forEach(function (k) { var b = document.createElement('button'); b.textContent = k; b.className = k === cur.tab ? 'on' : ''; b.onclick = function () { cur.tab = k; showKnobs(); }; t.appendChild(b); });
    var box = $('knobs'); box.innerHTML = '';
    KN[cur.tab].forEach(function (k) {
      var v = get(cur.cfg, k[0]); if (v == null) v = 0; var mx = Math.max(k[3], v);
      var row = document.createElement('label'), nm = document.createElement('span'), val = document.createElement('b'), r = document.createElement('input');
      r.type = 'range'; r.min = k[2]; r.max = mx; r.step = k[4]; r.value = v; nm.textContent = k[1];
      function lab(x) { var cap = k[6] ? get(cur.cfg, k[6]) : null; val.textContent = k[5](x) + (cap != null && x > cap ? ' (CAP ' + k[5](cap) + ')' : ''); val.className = cap != null && x > cap ? 'cap' : ''; }
      lab(v); r.oninput = function () { var x = +r.value; lab(x); setK(k[0], x); };
      row.appendChild(nm); row.appendChild(val); row.appendChild(r); box.appendChild(row);
    });
  }
  function f1(x) { return x == null ? '-' : x.toFixed(1); }
  function showRes() {
    var A = cur.agg, vc = V.VC[A.verdict.word];
    $('verdict').innerHTML = '<b style="color:' + vc + '">' + A.verdict.word + '</b> ' + A.verdict.why.join(' . ');
    $('tTTK').innerHTML = NM.TIERS.map(function (t) { var v = A.ttk[t]; return '<div><i>' + t.toUpperCase() + '</i><b>' + (v == null ? '-' : f1(v) + 's') + '</b><s>' + TARGET[t] + '</s></div>'; }).join('');
    $('tHP').innerHTML = '<div><i>WAVE END</i><b>' + (A.waveEnd == null ? '-' : pc(A.waveEnd)) + '</b><s>70-90</s></div><div><i>BOSS END</i><b>' + (A.bossEnd == null ? '-' : pc(A.bossEnd)) + '</b><s>30-50</s></div><div><i>LOWEST</i><b>' + pc(A.minHp) + '</b><s>avg/run</s></div>';
    var dw = Object.keys(A.deathWaves).map(function (w) { return 'w' + w + ' ' + A.deathWaves[w]; }).join(', ');
    $('tDie').innerHTML = '<b class="big" style="color:' + (A.deaths ? '#FF8A7A' : '#B8F07C') + '">' + A.deaths + '</b><i>DEATHS IN 100 RUNS</i><s>' + (dw || 'none') + '</s>';
    $('tFin').innerHTML = '<div><i>FINISH /MIN</i><b>' + f1(A.finishPerMin) + '</b></div><div><i>USED</i><b>' + (A.finishUsed == null ? '-' : pc(A.finishUsed)) + '</b></div><div><i>PAYOFF /MIN</i><b>' + f1(A.payPerMin) + '</b></div><div><i>DULL GAP</i><b>' + f1(A.maxGap) + 's</b></div>';
    var pr = Object.keys(A.procs).filter(function (k) { return k !== 'ARMOUR' && k !== 'SHIELD HIT'; }).sort(function (a, b) { return A.procs[b] - A.procs[a]; }).map(function (k) { return k + ' ' + f1(A.procs[k]); });
    $('procs').textContent = (pr.length ? 'PER MINUTE: ' + pr.join(' . ') : 'no defence procs') + ' . kill spread ' + f1(A.spread) + 's . 100 runs in ' + cur.ms + ' ms';
    /* the wave strip: HP at the end of every wave (bar), deaths (red), boss waves (red frame) */
    var c = $('strip'), g = c.getContext('2d'), n = A.perWave.length, w = c.width, h = c.height; g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
    var bw = Math.max(4, Math.floor((w - 20) / Math.max(1, n)) - 4);
    A.perWave.forEach(function (P, i) {
      var x = 10 + i * (bw + 4), hp = P.end == null ? 0 : P.end, mn = P.min || 0, bh = h - 40;
      g.fillStyle = '#131C40'; g.fillRect(x, 6, bw, bh);
      g.fillStyle = hp > 0.6 ? '#5FD46A' : hp > 0.3 ? '#FFB03C' : '#FF5A3A'; g.fillRect(x, 6 + bh - Math.round(bh * hp), bw, Math.round(bh * hp));
      g.fillStyle = '#FFFFFF'; g.fillRect(x, 6 + bh - Math.round(bh * mn), bw, 2);
      if (P.boss) { g.strokeStyle = '#FF3A2A'; g.lineWidth = 3; g.strokeRect(x - 1, 5, bw + 2, bh + 2); }
      if (P.died) { g.fillStyle = '#FF2E63'; g.fillRect(x, 6, bw, Math.min(bh, 4 + P.died * 2)); }
      g.fillStyle = '#C9D6F0'; g.font = "16px 'Jersey 25', monospace"; g.textAlign = 'center'; if (n <= 16 || i % 2 === 0) g.fillText(String(P.n), x + bw / 2, h - 18);
      if (P.died) { g.fillStyle = '#FF8A9A'; g.fillText(P.died + 'x', x + bw / 2, h - 2); }
    });
  }
  function fit() {
    var w = window.innerWidth, h = window.innerHeight, phone = w < 1000 || h < 520, cv = $('lab');
    document.body.className = phone ? 'phone' : '';
    if (phone) { var cw = Math.min(w - 150, Math.floor(h * 16 / 9)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
    else { var cw2 = Math.min(w - 470, Math.floor((h - 285) * 16 / 9)); cv.style.width = cw2 + 'px'; cv.style.height = Math.floor(cw2 * 9 / 16) + 'px'; $('res').style.width = cw2 + 'px'; }
  }
  var last = 0;
  function loop(now) { var dt = last ? Math.min(50, now - last) : 16; last = now; if (!cur.paused) V.frame(dt * (cur.speed || 1)); V.render(); requestAnimationFrame(loop); }
  function step(d) { var i = S.list.findIndex(function (s) { return s.id === cur.id; }); i = (i + d + S.list.length) % S.list.length; play(S.list[i].id); }

  window.P11 = { ready: false, sim: NM,
    items: function () { return S.list.map(function (s) { return { id: s.id, name: s.name, idea: s.idea, ask: s.ask, show: s.show }; }); },
    play: function (id) { cur.paused = false; return play(id); },
    state: function () { var F = V.fight, A = cur.agg; return { id: cur.id, t: +V.t.toFixed(2), wave: F && F.wave, phase: F && F.phase, hero: F && { hp: Math.round(F.hero.hp), max: F.hero.max }, foes: F ? F.foes.map(function (f) { return { tier: f.tier, hp: Math.round(f.hp), max: f.max, eng: f.eng, win: f.win > 0 }; }) : [], verdict: A && A.verdict.word, deaths: A && A.deaths }; },
    monte: function (id, n) { var s = S.byId(id); var A = NM.monte(s.cfg, n || 100, 7); return { verdict: A.verdict, deaths: A.deaths, ttk: A.ttk, waveEnd: A.waveEnd, bossEnd: A.bossEnd, finishUsed: A.finishUsed, maxGap: A.maxGap }; },
    snap: function (id) { play(id); cur.paused = true; var s = S.byId(id), hit = null, seed = 1; for (; seed <= 8 && !hit; seed++) { V.start(s, cur.cfg, seed); hit = V.ff(70, s.best); } V.render(); return { hit: !!hit, t: +V.t.toFixed(2), seed: seed - 1 }; },
    resume: function () { cur.paused = false; },
    set: function (path, v) { put(cur.cfg, path, v); compute(); V.start(S.byId(cur.id), cur.cfg, 1); showKnobs(); return cur.agg.verdict; },
    cfg: function () { return NM.copy(cur.cfg); }, errors: function () { return ERR.concat((window.PEOPLE && window.PEOPLE.errors) || []); } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit(); V.init();
    $('prev').onclick = function () { step(-1); }; $('next').onclick = function () { step(1); };
    $('spd').onclick = function () { cur.speed = cur.speed === 2 ? 4 : cur.speed === 4 ? 1 : 2; $('spd').textContent = 'x' + (cur.speed || 1); };
    $('rst').onclick = function () { play(cur.id); };
    window.PEOPLE.ready(function () { if (window.M1CAST) M1CAST.install(); DJ.boot(function () { var q = (location.search.match(/item=([a-z]+)/) || []); play(q[1] && S.byId(q[1]) ? q[1] : 'calm'); window.P11.ready = true; requestAnimationFrame(loop); }); });
  });
})();
