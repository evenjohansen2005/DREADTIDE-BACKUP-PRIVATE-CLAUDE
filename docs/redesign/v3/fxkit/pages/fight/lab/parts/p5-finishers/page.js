/* P5 FINISHERS page: a switcher; each item loops its three clips (lead-in, kill clip, payout). PLAY ALL cycles every item.
   window.P5 = { ready, items(), play(id), state(), all(), seek(id, ms) (ms across the three phases), len(id), phases(id), best(id), mark(id), errors() }
   ?item=<id> opens one item. */
(function () {
  'use strict';
  var E = DJ, K5 = window.P5K, RCOL = K5.RAR, cur = { id: null, all: false }, errs = [];
  window.addEventListener('error', function (e) { errs.push(String(e.message)); });
  function meta(id) { return K5.byId[id]; }
  function phases(id) { var it = K5.init(id); return it.keys.map(function (k) { var s = k.split('/'); return { key: k, real: E.get(s[0], s[1]).realDur() }; }); }
  function show() { var m = meta(cur.id); if (!m) return; document.getElementById('nm').textContent = m.name; var f = document.getElementById('from'); f.textContent = (m.from || '') + ' . ' + m.rarity.toUpperCase() + (cur.all ? ' . PLAYING ALL' : ''); f.style.color = RCOL[m.rarity];
    document.getElementById('idea').textContent = m.idea; document.getElementById('bAll').className = cur.all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; }); }
  function play(id) { cur.id = id; cur.all = false; var it = K5.init(id); E.playList(it.keys.slice(), 0); show(); return true; }
  function allList() { var l = []; K5.items.forEach(function (m) { K5.init(m.id).keys.forEach(function (k) { l.push(k); }); }); return l; }
  function playAll() { cur.all = true; var l = allList(), i = Math.max(0, l.indexOf(K5.init(cur.id).keys[0])); E.playList(l, i); show(); }
  E.onClip = function (c) { if (!cur.all) return; var k = c.clipName + '/' + c.variant; K5.items.some(function (m) { if (K5.init(m.id).keys[0] === k) { cur.id = m.id; show(); return true; } return false; }); };
  function step(d) { var i = K5.items.findIndex(function (m) { return m.id === cur.id; }); i = (i + d + K5.items.length) % K5.items.length; play(K5.items[i].id); }
  function fit() { var cv = document.getElementById('lab'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  function seek(id, ms) { var ph = phases(id), acc = 0; for (var i = 0; i < ph.length; i++) { if (ms < acc + ph[i].real || i === ph.length - 1) { E.seek(ph[i].key, Math.min(ms - acc, ph[i].real - 1), i > 0 ? ph[i - 1].key : null); return { phase: i, local: ms - acc }; } acc += ph[i].real; } }
  window.P5 = { ready: false,
    items: function () { return K5.items.map(function (m) { return { id: m.id, name: m.name, rarity: m.rarity, from: m.from, mark: m.mark, trig: m.trig, pay: m.pay, idea: m.idea, cost: m.cost, src: m.src || 'own' }; }); },
    play: play, all: playAll, seek: seek, phases: phases,
    len: function (id) { return phases(id).reduce(function (a, p) { return a + p.real; }, 0); },
    best: function (id) { var it = K5.init(id), ph = phases(id), k = it.keys[1].split('/'), c = E.get(k[0], k[1]); return Math.round(ph[0].real + c.realOf(c.best === undefined ? it.killG : c.best)); },
    mark: function (id) { var it = K5.init(id), k = it.keys[0].split('/'), c = E.get(k[0], k[1]); return Math.round(c.realOf(it.trigG + Math.min(330, (it.trigLen || 620) * 0.6))); },
    pay: function (id) { var it = K5.init(id), ph = phases(id); return Math.round(ph[0].real + it.killT + 700); },
    state: function () { var it = cur.id && K5.init(cur.id), c = E.S.clip, ph = it ? it.keys.indexOf(c.clipName + '/' + c.variant) : -1, g = c ? c.warp(E.S.t) : 0;
      return { id: cur.id, all: cur.all, phase: ['lead-in', 'kill', 'payout'][ph] || null, t: Math.round(E.S.t), heroHp: it ? K5.heroHpAt(it, ph, g) : null, foeHp: it ? it.foesM.map(function (_, i) { return K5.foeHpAt(it, ph, g, i); }) : null }; },
    errors: function () { return errs.concat(E.errors()); } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit();
    document.getElementById('prev').onclick = function () { step(-1); }; document.getElementById('next').onclick = function () { step(1); };
    document.getElementById('bAll').onclick = function () { if (cur.all) play(cur.id); else playAll(); };
    var ls = document.getElementById('list'); K5.items.forEach(function (m) { var b = document.createElement('button'); b.textContent = m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', RCOL[m.rarity]); b.onclick = function () { play(m.id); }; ls.appendChild(b); });
    window.PEOPLE.ready(function () { E.boot(function () { S2.warm(function () { var q = (location.search.match(/item=([a-z0-9]+)/) || [])[1]; cur.id = q && meta(q) ? q : K5.items[0].id; if (q) play(cur.id); else playAll(); window.P5.ready = true; }); }); });
  });
})();
