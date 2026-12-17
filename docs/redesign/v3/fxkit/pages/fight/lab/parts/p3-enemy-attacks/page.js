/* P3 ENEMY ATTACKS page: one live fight per item. window.P3 = { ready, items, play(id), state(), seek(id, ms), all(), errors() }.
   ?item=<id> opens one item; PLAY ALL cycles every item for 9 s each. */
(function () {
  'use strict';
  var K3 = window.P3K, L = window.P3ITEMS, E = window.DJ, D, wc, X, world = null, cur = null, all = false, allT = 0, acc = 0, last = 0, paused = false, ERR = [];
  var BEST = { cutlass: ['hurt', -150, 25], club: ['hurt', 70, 60], thrown: ['hurt', -200, 20], shot: ['hurt', -250, 45], charge: ['hurt', -500, 80], bomb: ['hurt', -300, 120], grab: ['special', 500, 'grab'], slam: ['hurt', -350, 250], volley: ['hurt', 250, 7], ladder: ['hurt', 80, 250], horde: ['hurt', 100, 8, 3], atb: ['hurt', -200, 25], flank: ['hurt', 80, 35], anchor: ['special', 180, 'pull'], cannon: ['hurt', -250, 150], string: ['hurt', 60, 30], shock: ['hurt', 100, 45], intent: ['hurt', -300, 60], redwind: ['hurt', -300, 50] };
  var LOOKCOL = { safe: '#3E8BFF', wild: '#FF9A1F' };
  function meta(id) { return L.filter(function (m) { return m.id === id; })[0]; }
  function render() { if (!world) return; world.drawWorld(X); D.imageSmoothingEnabled = false; D.drawImage(wc, 0, 0, 1280, 720); world.drawHud(D); }
  function show() { var m = cur; if (!m) return; document.getElementById('nm').textContent = (L.indexOf(m) + 1) + '. ' + m.name;
    var r = document.getElementById('rar'); r.textContent = m.look.toUpperCase() + ' . ' + (all ? 'PLAYING ALL' : 'LIVE'); r.style.color = LOOKCOL[m.look];
    document.getElementById('idea').textContent = m.idea;
    document.getElementById('bAll').className = all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === m.id ? 'on' : ''; }); }
  function play(id) { var m = meta(id); if (!m) return false; cur = m; world = new K3.World(m); acc = 0; paused = false; show(); return true; }
  function step(d) { var i = L.indexOf(cur); play(L[(i + d + L.length) % L.length].id); }
  function frame(now) { var dt = last ? Math.min(100, now - last) : 16; last = now;
    if (world && !paused) { acc += dt; var n = 0; while (acc >= K3.STEP && n < 8) { world.step(); acc -= K3.STEP; n++; } if (n >= 8) acc = 0;
      if (all) { allT += dt; if (allT > 9000) { allT = 0; step(1); } } }
    try { render(); } catch (e) { ERR.push(String(e && e.stack || e)); }
    if (world && Math.floor(now / 500) !== Math.floor((now - dt) / 500)) { var s = state(); document.getElementById('num').textContent = 'taken ' + s.taken + ' in ' + s.t + ' s (' + s.takenPer10 + ' per 10 s) . dealt ' + s.dealt + ' . kills ' + s.kills; }
    requestAnimationFrame(frame); }
  function state() { if (!world) return null; var hr = world.hero, t = world.t / 1000; return { id: cur.id, t: +t.toFixed(1), hero: { hp: Math.round(hr.hp), max: hr.max, st: hr.st, x: Math.round(hr.x) }, foes: world.alive().map(function (f) { return { id: f.id, hp: Math.round(f.hp), max: f.max, st: f.st, tier: f.tier }; }), taken: world.taken, takenPer10: t > 0 ? Math.round(world.taken / t * 10) : 0, dealt: world.dealt, kills: world.kills, coins: world.coins, log: world.log.slice(-40) }; }
  function fit() { var cv = document.getElementById('stage'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  window.P3 = { ready: false, items: L.map(function (m) { return { id: m.id, name: m.name, look: m.look, idea: m.idea, cost: m.cost }; }), play: play, state: state,
    all: function () { all = true; allT = 0; show(); },
    seek: function (id, ms) { play(id); paused = true; var n = Math.round(ms / K3.STEP); for (var i = 0; i < n; i++) world.step(); render(); return state(); },
    best: function (id) { var b = BEST[id] || ['hurt', 60, 1, 1]; play(id); paused = true; var hit = null, n = 0, i;
      for (i = 0; i < 16000 / K3.STEP && !hit; i++) { var l0 = world.log.length; world.step(); for (var j = l0; j < world.log.length; j++) { var e = world.log[j]; if (e.t > 1.0 && e.e === b[0] && (typeof e.v !== 'number' || e.v >= b[2])) { if (typeof e.v === 'string' && b[2] !== e.v && b[0] === 'special') continue; n++; if (n >= (b[3] || 1)) { hit = world.t; break; } } } }
      return hit === null ? 3000 : Math.max(0, Math.round(hit + b[1])); },
    resume: function () { paused = false; }, errors: function () { return ERR.concat((window.PEOPLE.errors || []).slice()); } };
  window.P3_ENEMY_ATTACKS = window.P3;
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit(); D = document.getElementById('stage').getContext('2d'); D.imageSmoothingEnabled = false; D.fillStyle = '#1B2350'; D.fillRect(0, 0, 1280, 720);
    wc = document.createElement('canvas'); wc.width = K3.W; wc.height = K3.H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    document.getElementById('prev').onclick = function () { all = false; step(-1); }; document.getElementById('next').onclick = function () { all = false; step(1); };
    document.getElementById('bAll').onclick = function () { if (all) { all = false; show(); } else window.P3.all(); };
    document.getElementById('bRe').onclick = function () { play(cur.id); };
    var ls = document.getElementById('list'); L.forEach(function (m, i) { var b = document.createElement('button'); b.textContent = (i + 1) + '. ' + m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', LOOKCOL[m.look]); b.onclick = function () { all = false; play(m.id); }; ls.appendChild(b); });
    K3.boot(function () { var q = (location.search.match(/item=([a-z]+)/) || [])[1]; if (q && meta(q)) play(q); else { play(L[0].id); window.P3.all(); } window.P3.ready = true; requestAnimationFrame(frame); });
  });
})();
