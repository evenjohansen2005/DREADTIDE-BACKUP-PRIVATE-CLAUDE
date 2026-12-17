/* P8 BOSS page: one live boss fight per item. window.P8 (also window.P8_BOSS) = { ready, items, play(id), state(), seek(id, ms), best(id), all(), errors() }.
   ?item=<id> opens one item; PLAY ALL cycles every item for 14 s each. */
(function () {
  'use strict';
  var K8 = window.P8K, L = window.P8ITEMS, D, off, world = null, cur = null, all = false, allT = 0, acc = 0, last = 0, paused = false, ERR = [];
  var LOOKCOL = { safe: '#3E8BFF', wild: '#FF9A1F' };
  function meta(id) { return L.filter(function (m) { return m.id === id; })[0]; }
  function render() { if (world) world.render(D, off); }
  function show() { var m = cur; if (!m) return; document.getElementById('nm').textContent = (L.indexOf(m) + 1) + '. ' + m.name;
    var r = document.getElementById('rar'); r.textContent = m.look.toUpperCase() + ' . ' + K8.BOSS[m.boss].name + ' . ' + (all ? 'PLAYING ALL' : 'LIVE'); r.style.color = LOOKCOL[m.look];
    document.getElementById('idea').textContent = m.idea; document.getElementById('bAll').className = all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === m.id ? 'on' : ''; }); }
  function play(id) { var m = meta(id); if (!m) return false; cur = m; world = new K8.World(m); acc = 0; paused = false; show(); return true; }
  function step(d) { var i = L.indexOf(cur); play(L[(i + d + L.length) % L.length].id); }
  function frame(now) { var dt = last ? Math.min(100, now - last) : 16; last = now;
    if (world && !paused) { acc += dt; var n = 0; while (acc >= K8.STEP && n < 8) { try { world.step(); } catch (e) { ERR.push(String(e && e.stack || e)); } acc -= K8.STEP; n++; } if (n >= 8) acc = 0;
      if (all) { allT += dt; if (allT > 14000) { allT = 0; step(1); } } }
    try { render(); } catch (e) { ERR.push(String(e && e.stack || e)); }
    if (world && Math.floor(now / 500) !== Math.floor((now - dt) / 500)) { var s = state(); document.getElementById('num').textContent = 'boss ' + s.boss.hp + '/' + s.boss.max + ' (' + s.boss.st + ') . captain ' + s.hero.hp + ' . taken ' + s.taken + ' . dealt ' + s.dealt + ' . kills ' + s.kills; }
    requestAnimationFrame(frame); }
  function state() { if (!world) return null; var b = world.boss, h = world.hero; return { id: cur.id, t: +(world.t / 1000).toFixed(1), ft: +(world.ft / 1000).toFixed(1), fights: world.fights,
    boss: { hp: Math.round(b.hp), max: b.max, st: b.st, seg: world.segOf(b.hp), phase: b.phase, enraged: b.enraged, shield: b.shield }, hero: { hp: Math.round(h.hp), max: h.max, cards: h.cards.map(function (c) { return +c.v.toFixed(2); }) },
    taken: world.taken, dealt: world.dealt, kills: world.log.filter(function (e) { return e.e === 'boss_dead'; }).length, coins: world.coins, log: world.log.slice(-60) }; }
  function fit() { var cv = document.getElementById('stage'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  function match(e, b) { if (b[0] !== e.e) return false; if (b[1] === null || b[1] === undefined) return true; return typeof e.v === 'string' ? e.v.indexOf(b[1]) === 0 : e.v >= b[1]; }
  window.P8 = { ready: false, items: L.map(function (m) { return { id: m.id, name: m.name, look: m.look, boss: m.boss, idea: m.idea, cost: m.cost }; }), play: play, state: state,
    all: function () { all = true; allT = 0; show(); },
    seek: function (id, ms) { play(id); paused = true; var n = Math.round(ms / K8.STEP); for (var i = 0; i < n; i++) world.step(); render(); return state(); },
    best: function (id) { var m = meta(id), b = m.best; if (b[0] === 't') return b[1]; play(id); paused = true; var hit = null;
      for (var i = 0; i < 90000 / K8.STEP && hit === null; i++) { var l0 = world.log.length; world.step(); for (var j = l0; j < world.log.length; j++) if (match(world.log[j], b)) { hit = (i + 1) * K8.STEP; break; } }
      return hit === null ? 5000 : Math.max(0, Math.round(hit + b[2])); },
    resume: function () { paused = false; }, log: function () { return world ? world.log.slice() : []; }, errors: function () { return ERR.concat((window.PEOPLE.errors || []).slice(), window.M2.errors || []); } };
  window.P8_BOSS = window.P8;
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit(); D = document.getElementById('stage').getContext('2d'); D.imageSmoothingEnabled = false; D.fillStyle = '#1B2350'; D.fillRect(0, 0, 1280, 720);
    off = document.createElement('canvas'); off.width = 1280; off.height = 720;
    document.getElementById('prev').onclick = function () { all = false; step(-1); }; document.getElementById('next').onclick = function () { all = false; step(1); };
    document.getElementById('bAll').onclick = function () { if (all) { all = false; show(); } else window.P8.all(); };
    document.getElementById('bRe').onclick = function () { play(cur.id); };
    var ls = document.getElementById('list'); L.forEach(function (m, i) { var b = document.createElement('button'); b.textContent = (i + 1) + '. ' + m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', LOOKCOL[m.look]); b.onclick = function () { all = false; play(m.id); }; ls.appendChild(b); });
    var go = function () { K8.boot(function () { var q = (location.search.match(/item=([a-z]+)/) || [])[1]; if (q && meta(q)) play(q); else { play(L[0].id); window.P8.all(); } window.P8.ready = true; requestAnimationFrame(frame); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
  });
})();
