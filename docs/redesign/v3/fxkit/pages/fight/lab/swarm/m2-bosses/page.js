/* M2 BOSSES page: a switcher through every boss, each looping on the deck (entrance -> name -> telegraph -> trick -> counter -> break).
   window.M2P = { ready, items(), play(id), all(), seek(id, ms), keys(id), best(id), info(id), errors(), current() }. ?item=<id> opens one; ?t=<ms> freezes. */
(function () {
  'use strict';
  var cur = { id: null, all: false, t0: performance.now(), frozen: null }, cv, oc, errs = [];
  window.addEventListener('error', function (e) { errs.push(String(e.message)); });
  function B() { return M2.get(cur.id); }
  function show() { var b = B(); if (!b) return; document.getElementById('nm').textContent = b.name; document.getElementById('rar').textContent = (cur.all ? 'PLAYING ALL' : 'ON REPEAT') + ' . ' + (b.place || '');
    document.getElementById('idea').textContent = b.idea; [].forEach.call(document.querySelectorAll('#list button'), function (x) { x.className = x.getAttribute('data-id') === cur.id ? 'on' : ''; });
    document.getElementById('bAll').className = cur.all ? 'on' : ''; }
  function play(id, keepAll) { cur.id = id; cur.t0 = performance.now(); cur.frozen = null; if (!keepAll) cur.all = false; show(); }
  function step(d) { var i = M2.list.findIndex(function (b) { return b.id === cur.id; }); i = (i + d + M2.list.length) % M2.list.length; play(M2.list[i].id, cur.all); }
  function jump(k) { var b = B(); if (!b) return; cur.t0 = performance.now() - (b.keys[k] || 0); cur.frozen = null; }
  function frame() { var b = B(); if (b) { var t = cur.frozen !== null ? cur.frozen : (performance.now() - cur.t0); if (t >= b.dur) { if (cur.all && cur.frozen === null) { step(1); t = 0; } else { cur.t0 += b.dur * Math.floor(t / b.dur); t = t % b.dur; } }
      try { M2.render(b, t, oc); } catch (e) { errs.push(b.id + ': ' + e); console.error(e); } } requestAnimationFrame(frame); }
  function fit() { var w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  window.M2P = { ready: false, items: function () { return M2.list.map(function (b) { return { id: b.id, name: b.name, place: b.place, idea: b.idea, weak: b.weak, port: b.port, dur: b.dur, keys: b.keys, best: b.best }; }); },
    play: function (id) { play(id); return true; }, all: function () { cur.all = true; play(cur.id || M2.list[0].id, true); },
    seek: function (id, ms) { cur.id = id; cur.frozen = ms; show(); var b = B(); M2.render(b, ms, oc); return true; },
    keys: function (id) { return M2.get(id).keys; }, best: function (id) { return M2.get(id).best; }, info: function (id) { var b = M2.get(id); return { real: b.dur }; },
    errors: function () { return errs.concat(M2.errors, (window.PEOPLE && PEOPLE.errors) || []); }, current: function () { return { id: cur.id, all: cur.all }; } };
  window.addEventListener('resize', function () { fit(); });
  window.addEventListener('DOMContentLoaded', function () {
    cv = document.getElementById('lab'); oc = cv.getContext('2d'); fit();
    document.getElementById('prev').onclick = function () { step(-1); }; document.getElementById('next').onclick = function () { step(1); };
    document.getElementById('bAll').onclick = function () { if (cur.all) { cur.all = false; show(); } else window.M2P.all(); };
    ['enter', 'tell', 'trick', 'brk'].forEach(function (k) { document.getElementById('j_' + k).onclick = function () { jump(k); }; });
    var ls = document.getElementById('list'); M2.list.forEach(function (b) { var x = document.createElement('button'); x.textContent = b.name; x.setAttribute('data-id', b.id); x.onclick = function () { play(b.id); }; ls.appendChild(x); });
    var go = function () { M2.boot(function () { var q = (location.search.match(/item=([a-z0-9_]+)/) || [])[1], tq = (location.search.match(/[?&]t=(\d+)/) || [])[1];
      if (q && M2.get(q)) play(q); else { cur.id = M2.list[0].id; window.M2P.all(); } if (tq) cur.frozen = +tq; window.M2P.ready = true; requestAnimationFrame(frame); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
  });
})();
