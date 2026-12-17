/* the S2 page: every item loops on the deck. ALL = every item one after another; < > pick one (it then loops alone); SHORT / FULL = the form.
   window.S2P = { ready, items(), play(id, form), all(form), seek(id, form, ms), keys(id, form), info(id, form), errors(), fps() } */
(function () {
  'use strict';
  var E = DJ, form = 'f', idx = 0, all = true, errs = [], fr = [], lastT = 0;
  window.addEventListener('error', function (e) { errs.push(String(e.message)); });
  function key(id, fm) { return 's2/' + id + '_' + (fm || form); }
  function ids() { return S2.items.map(function (m) { return m.id; }); }
  function fit() { var v = document.getElementById('view'), cv = document.getElementById('lab'), w = v.clientWidth, h = v.clientHeight, s = Math.min(w / 1280, h / 720); cv.style.width = Math.floor(1280 * s) + 'px'; cv.style.height = Math.floor(720 * s) + 'px'; }
  function label() { var m = S2.items[idx]; if (!m) return; var n = document.getElementById('name'); n.style.setProperty('--r', S2.RAR[m.rarity].css);
    n.firstChild.textContent = m.name + '  ' + m.rarity.toUpperCase() + (form === 'f' ? '  FULL' : '  SHORT'); n.lastChild.textContent = form === 'f' ? m.full : m.idea;
    document.getElementById('num').textContent = (idx + 1) + ' / ' + S2.items.length;
    document.getElementById('fs').className = form === 's' ? 'on' : ''; document.getElementById('ff').className = form === 'f' ? 'on' : ''; document.getElementById('all').className = all ? 'on' : ''; }
  function start() { if (all) { E.playList(ids().map(function (i) { return key(i); }), idx); } else { E.playList([key(ids()[idx])], 0); } label(); }
  E.onClip = function (c) { if (all) { var i = ids().indexOf((c.variant || '').replace(/_[sf]$/, '')); if (i >= 0) { idx = i; label(); } } };
  (function tick(t) { if (lastT) { fr.push(t - lastT); if (fr.length > 120) fr.shift(); } lastT = t; requestAnimationFrame(tick); })(0);
  window.S2P = { ready: false, items: function () { return S2.items; },
    play: function (id, fm) { if (fm) form = fm; idx = Math.max(0, ids().indexOf(id)); all = false; start(); return key(id); },
    all: function (fm) { if (fm) form = fm; all = true; idx = 0; start(); },
    seek: function (id, fm, ms) { idx = Math.max(0, ids().indexOf(id)); form = fm; all = false; label(); return E.seek(key(id, fm), ms); },
    keys: function (id, fm) { return E.keys(key(id, fm)); }, info: function (id, fm) { var c = E.get('s2', id + '_' + fm); var i = E.info(key(id, fm)); i.best = c.best === undefined ? null : Math.round(c.realOf(Math.floor(c.best)) + (c.best % 1 ? (c.best % 1) * 100 : 0)); return i; },
    errors: function () { return errs.concat(E.errors()); }, fps: function () { var s = 0; fr.forEach(function (d) { s += d; }); return fr.length ? +(1000 / (s / fr.length)).toFixed(1) : 0; }, speed: function (x) { E.S.speed = x; } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () { fit();
    document.getElementById('prev').onclick = function () { idx = (idx + ids().length - 1) % ids().length; all = false; start(); };
    document.getElementById('next').onclick = function () { idx = (idx + 1) % ids().length; all = false; start(); };
    document.getElementById('fs').onclick = function () { form = 's'; start(); };
    document.getElementById('ff').onclick = function () { form = 'f'; start(); };
    document.getElementById('all').onclick = function () { all = !all; start(); };
    window.PEOPLE.ready(function () { E.boot(function () { S2.warm(function () { start(); S2P.ready = true; }); }); });
  });
})();
