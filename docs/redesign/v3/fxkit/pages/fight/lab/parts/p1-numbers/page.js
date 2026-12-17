/* P1 NUMBERS page: a switcher through every item, each a live fight; 1 FOE / 10 FOES; PLAY ALL cycles every item for 9 s.
   window.P1 = { ready, items(), play(id, n), state(), seek(id, ms, n) (frozen, same frame every time), best(id, n) (ms of the busiest frame 1.5-9 s), errors() }
   ?item=<id>&n=10 opens one item. */
(function () {
  'use strict';
  var K = window.P1K, L = window.P1ITEMS, cur = { id: null, n: 1, all: false, allT: 0 }, KCOL = { safe: '#9FE8FF', wild: '#FF9A1F' };
  function meta(id) { return L.filter(function (m) { return m.id === id; })[0]; }
  function show() { var m = meta(cur.id); if (!m) return; document.getElementById('nm').textContent = (L.indexOf(m) + 1) + '. ' + m.name;
    var k = document.getElementById('kind'); k.textContent = m.kind.toUpperCase() + ' . ' + (cur.n > 1 ? '10 FOES' : '1 FOE') + (cur.all ? ' . PLAYING ALL' : ''); k.style.color = KCOL[m.kind];
    document.getElementById('idea').textContent = m.idea; document.getElementById('b1').className = cur.n === 1 ? 'on' : ''; document.getElementById('b10').className = cur.n > 1 ? 'on' : ''; document.getElementById('bAll').className = cur.all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; }); }
  function play(id, n) { cur.id = id; if (n) cur.n = n; K.LOOP.paused = false; K.reset(meta(id), cur.n, 7); cur.allT = performance.now(); show(); return true; }
  function step(d) { var i = L.indexOf(meta(cur.id)); i = (i + d + L.length) % L.length; play(L[i].id); }
  function fit() { var cv = document.getElementById('lab'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  function score() { var S = K.API.S(), sc = 0; S.pops.forEach(function (p) { var a = S.t - p.t0; if (a < 0) return; sc += 1 + (p.s || 2) * (p.s || 2) + (p.z || 0) * (p.z || 0) * 4; }); return sc; }
  window.P1 = { ready: false, items: function () { return L.map(function (m, i) { return { n: i + 1, id: m.id, name: m.name, kind: m.kind, idea: m.idea, cost: m.cost }; }); },
    play: play, all: function () { cur.all = true; play(cur.id || L[0].id); }, state: function () { var s = K.state(); if (s) { s.item = cur.id; s.n = cur.n; } return s; },
    seek: function (id, ms, n) { cur.id = id; cur.n = n || 1; show(); return K.seek(meta(id), cur.n, ms, 7); },
    best: function (id, n, from, to) { var m = meta(id); K.reset(m, n || 1, 7); var S = K.API.S(), bt = 0, bs = -1; from = from || 1500; to = to || 12000; while (S.t < to) { K.step(); if (S.t >= from && Math.round(S.t) % 50 < 17) { var sc = score(); if (sc > bs) { bs = sc; bt = S.t; } } } return Math.round(bt); },
    errors: function () { return (window.PEOPLE.errors || []).slice(); } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit();
    document.getElementById('prev').onclick = function () { cur.all = false; step(-1); }; document.getElementById('next').onclick = function () { cur.all = false; step(1); };
    document.getElementById('b1').onclick = function () { play(cur.id, 1); }; document.getElementById('b10').onclick = function () { play(cur.id, 10); };
    document.getElementById('bAll').onclick = function () { cur.all = !cur.all; show(); };
    var ls = document.getElementById('list'); L.forEach(function (m, i) { var b = document.createElement('button'); b.textContent = (i + 1) + ' ' + m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', KCOL[m.kind]); b.onclick = function () { cur.all = false; play(m.id); }; ls.appendChild(b); });
    setInterval(function () { if (cur.all && performance.now() - cur.allT > 9000) step(1); }, 250);
    window.PEOPLE.ready(function () { K.start(function () { var l = document.getElementById('loadw'); if (l) l.style.display = 'none'; var q = location.search.match(/item=([a-z]+)/), qn = location.search.match(/n=(\d+)/);
      cur.n = qn ? +qn[1] : 1; play(q && meta(q[1]) ? q[1] : L[0].id); window.P1.ready = true; }); });
  });
})();
