/* P12 CREW IN COMBAT page: one live fight per item; < > switch, ALL cycles every item for 12 s. ?item=<id> opens one; &clean=1 hides the lab controls; tap the fight = next.
   window.P12CREW (also window.P12) = { ready, items(), play(id), state(), seek(id, ms), best(id), resume(), log(), errors() } */
(function () {
  'use strict';
  var K = window.P12K, L = window.P12ITEMS.list, cur = null, all = false, allT = 0, paused = false, last = 0, acc = 0;
  function meta(id) { return L.filter(function (m) { return m.id === id; })[0]; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function show() { var i = L.indexOf(cur); document.getElementById('nm').textContent = (i + 1) + '. ' + cur.name + (cur.tag === 'wild' ? '  (WILD)' : ''); document.getElementById('idea').innerHTML = '<b>' + esc(cur.stat) + '</b><br>' + esc(cur.idea); document.getElementById('bAll').className = all ? 'on' : ''; }
  function play(id) { cur = meta(id) || L[0]; K.start(cur); paused = false; acc = 0; allT = 0; show(); return true; }
  function step(d) { var i = (L.indexOf(cur) + d + L.length) % L.length; play(L[i].id); }
  function fit() { var cv = document.getElementById('lab'), w = window.innerWidth, h = window.innerHeight, cw = Math.min(w, h * 16 / 9); cv.style.width = Math.floor(cw) + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; cv.style.left = Math.floor((w - cw) / 2) + 'px'; cv.style.top = Math.floor((h - cw * 9 / 16) / 2) + 'px'; }
  function loop(now) { var dt = last ? Math.min(100, now - last) : 16; last = now;
    if (cur && !paused) { acc += dt; while (acc >= K.STEP) { K.tick(); acc -= K.STEP; } if (all) { allT += dt; if (allT > 14000) step(1); } }
    if (cur) K.draw(); requestAnimationFrame(loop); }
  var api = window.P12CREW = window.P12 = { ready: false,
    items: function () { return L.map(function (m, i) { return { n: i + 1, id: m.id, name: m.name, tag: m.tag, stat: m.stat, idea: m.idea, cost: m.cost }; }); },
    play: function (id) { all = false; return play(id); },
    all: function () { all = true; play(L[0].id); },
    seek: function (id, ms) { all = false; play(id); K.step(ms); paused = true; K.draw(); return K.F.now; },
    best: function (id) { var m = meta(id); if (m._best) return m._best; m._best = 6000; if (m.when) { K.start(m); for (var t = 0; t < 60000; t += K.STEP) { K.tick(); if (m.when(K.F)) { m._best = Math.round(K.F.now); break; } } } play(m.id); return m._best; },
    resume: function () { paused = false; },
    state: function () { var F = K.F; return { id: cur.id, t: Math.round(F.now), wave: F.wave, coins: F.coins, crewDmg: Math.round(F.crewDmg), crewKills: F.crewKills, crewHealed: Math.round(F.crewHealed), taken: Math.round(F.taken), specs: F.specs, hero: { hp: Math.round(F.hero.hp), max: F.hero.max }, mates: F.mates.map(function (m) { return { id: m.id, hp: Math.round(m.hp), max: m.max, state: m.state, dmg: Math.round(m.dmg), kills: m.kills, lvl: m.lvl }; }), foes: F.foes.filter(function (f) { return !f.dead; }).map(function (f) { return { tier: f.tier, hp: Math.round(f.hp), max: f.max }; }) }; },
    log: function () { return K.F.log.slice(); },
    errors: function () { return (window.PEOPLE.errors || []).slice(); } };
  function warm(done) {
    var jobs = [], P = window.PEOPLE, ids = ['m1_tin', 'urchin', 'm1_puffer', 'm1_brawler', 'm1_kelp', 'cadet', 'smuggler', 'm1_grunt', 'm1_quarter', 'm1_captain', 'm1_chief', 'spitter', 'kiter'], an = ['idle', 'walkin', 'hit', 'windup', 'attack', 'tumble', 'stagger', 'hurt_air'];
    ids.forEach(function (id) { var h = DJ.foeH(id); an.forEach(function (a) { for (var i = 0; i < P.len(h, a); i++) jobs.push(['f', h, a, i]); }); });
    var b = DJ.bossH('brasswick'); ['idle', 'walkin', 'hit', 'windup', 'attack', 'stagger', 'defeated'].forEach(function (a) { for (var i = 0; i < P.len(b, a); i++) jobs.push(['f', b, a, i]); });
    ['idle', 'attack', 'cast', 'hit', 'crouch'].forEach(function (a) { for (var i = 0; i < P.len(DJ.hero, a); i++) jobs.push(['h', DJ.hero, a, i]); });
    ['brakka', 'wren'].forEach(function (id) { var h = DJ.mateH(id); ['idle', 'attack', 'cast', 'dash', 'hit'].forEach(function (a) { for (var i = 0; i < P.len(h, a); i++) jobs.push(['m', h, a, i]); }); });
    ['oro', 'quill', 'hale', 'pim', 'tide', 'brakka', 'wren', 'sorrel'].forEach(function (id) { var h = DJ.mateH(id); ['idle', 'cast'].forEach(function (a) { for (var i = 0; i < P.len(h, a); i++) jobs.push(['half', id, a, i]); }); });
    var i = 0, bar = document.getElementById('load'), lw = document.getElementById('loadw'); lw.style.display = 'block';
    (function stp() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++];
        if (j[0] === 'f') DJ.spr(j[1], j[2], j[3], true, '', '', 0); else if (j[0] === 'h') DJ.spr(j[1], j[2], j[3], false, DJ.TRAIL, '', 0); else if (j[0] === 'm') DJ.spr(j[1], j[2], j[3], false, DJ.MATE_TRAIL, '', 0); else K.mspr(j[1], j[2], j[3], false, ''); }
      bar.style.width = (100 * i / jobs.length) + '%'; if (i < jobs.length) setTimeout(stp, 0); else { lw.style.display = 'none'; done(); } })();
  }
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit(); if (/clean=1/.test(location.search)) document.body.className = 'clean';
    document.getElementById('prev').onclick = function () { all = false; step(-1); }; document.getElementById('next').onclick = function () { all = false; step(1); };
    document.getElementById('bAll').onclick = function () { all = !all; allT = 0; show(); };
    document.getElementById('lab').onclick = function () { all = false; step(1); };
    window.PEOPLE.ready(function () { M1CAST.install(); DJ.boot(function () { K.boot(document.getElementById('lab')); warm(function () { var q = (location.search.match(/item=([a-z0-9]+)/) || []); play(q[1] || L[0].id); if (!q[1] && !/clean=1/.test(location.search)) all = true; show(); api.ready = true; requestAnimationFrame(loop); }); }); });
  });
})();
