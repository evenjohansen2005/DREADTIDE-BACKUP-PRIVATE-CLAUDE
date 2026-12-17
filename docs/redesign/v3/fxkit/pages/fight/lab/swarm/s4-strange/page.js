/* S4 STRANGE FRUITS page: a switcher through every item (11 skills x short / full), each looping on the deck. PLAY ALL cycles through all 22.
   window.S4P = { ready, items(), play(key), all(), seek(key, realMs), keys(key), info(key), best(key) (real ms of the item's best frame), errors() }
   ?item=<id>S|<id>F opens one item. Keys are 's4/<id>S' (short) and 's4/<id>F' (full). */
(function () {
  'use strict';
  var E = DJ, K = window.S4, RCOL = { common: '#8E9CBC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63' };
  var cur = { id: null, form: 'S', all: false };
  function keyOf(id, form) { return 's4/' + id + form; }
  function allKeys() { var o = []; K.list.forEach(function (m) { o.push(keyOf(m.id, 'S')); o.push(keyOf(m.id, 'F')); }); return o; }
  function meta(id) { return K.list.filter(function (m) { return m.id === id; })[0]; }
  function show() { var m = meta(cur.id); if (!m) return; document.getElementById('nm').textContent = m.name + (cur.form === 'F' ? ' : FULL' : '');
    var r = document.getElementById('rar'); r.textContent = m.rarity.toUpperCase() + ' . ' + (cur.all ? 'PLAYING ALL' : 'ON REPEAT'); r.style.color = RCOL[m.rarity];
    document.getElementById('idea').textContent = cur.form === 'F' ? m.ideaFull : m.idea;
    document.getElementById('bS').className = cur.form === 'S' ? 'on' : ''; document.getElementById('bF').className = cur.form === 'F' ? 'on' : ''; document.getElementById('bAll').className = cur.all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; }); }
  function play(id, form) { cur.id = id; cur.form = form || cur.form; cur.all = false; var k = keyOf(cur.id, cur.form); E.S.list = [k]; E.S.idx = 0; E.S.paused = false; E.setClip(k); show(); }
  function playAll() { cur.all = true; var l = allKeys(); E.playList(l, Math.max(0, l.indexOf(keyOf(cur.id, cur.form)))); show(); }
  E.onClip = function (c) { if (cur.all) { var p = c.variant; cur.id = p.slice(0, -1); cur.form = p.slice(-1); show(); } };
  function step(d) { var i = K.list.findIndex(function (m) { return m.id === cur.id; }); i = (i + d + K.list.length) % K.list.length; play(K.list[i].id, cur.form); }
  function fit() { var cv = document.getElementById('lab'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, (h - 4) * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  function realKey(c, g) { if (c.realKeys) return Math.round(g); var g0 = Math.floor(g), fr = g - g0, st = c.segs.filter(function (x) { return x.s === g0 && x.len === 0; })[0]; return Math.round(c.realOf(g0) + (fr && st ? fr * st.real : 0)); }
  window.S4P = { ready: false, items: function () { return K.list.map(function (m) { return { id: m.id, name: m.name, rarity: m.rarity, idea: m.idea, ideaFull: m.ideaFull, port: m.port, weak: m.weak }; }); }, keys: allKeys,
    play: function (k) { var v = k.split('/')[1]; play(v.slice(0, -1), v.slice(-1)); return true; }, all: playAll,
    seek: function (k, ms) { var sp = k.split('/'); return E.seek(k, ms); },
    keysOf: function (k) { var sp = k.split('/'), c = E.get(sp[0], sp[1]); return c.keys.map(function (g) { return realKey(c, g); }); },
    best: function (k) { var sp = k.split('/'), c = E.get(sp[0], sp[1]); return realKey(c, c.best); },
    info: function (k) { var sp = k.split('/'), c = E.get(sp[0], sp[1]); return { real: Math.round(c.realDur()), kills: c.kills.length, cutin: c.cutins.length }; },
    errors: function () { return (window.PEOPLE.errors || []).slice(); }, current: function () { return { id: cur.id, form: cur.form, all: cur.all, t: Math.round(E.S.t) }; } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit();
    document.getElementById('prev').onclick = function () { step(-1); }; document.getElementById('next').onclick = function () { step(1); };
    document.getElementById('bS').onclick = function () { play(cur.id, 'S'); }; document.getElementById('bF').onclick = function () { play(cur.id, 'F'); };
    document.getElementById('bAll').onclick = function () { if (cur.all) play(cur.id, cur.form); else playAll(); };
    var ls = document.getElementById('list'); K.list.forEach(function (m) { var b = document.createElement('button'); b.textContent = m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', RCOL[m.rarity]); b.onclick = function () { play(m.id, cur.form); }; ls.appendChild(b); });
    window.PEOPLE.ready(function () { E.boot(function () { var q = (location.search.match(/item=([a-z]+)([SF])/) || []); cur.id = q[1] && meta(q[1]) ? q[1] : K.list[0].id; cur.form = q[2] || 'S'; if (q[1]) play(cur.id, cur.form); else playAll(); window.S4P.ready = true; }); });
  });
})();
