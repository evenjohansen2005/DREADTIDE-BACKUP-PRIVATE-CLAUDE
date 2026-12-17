/* M3 HERO LOOKS page: a switcher through every item, each looping on the deck. PLAY ALL cycles through all.
   window.M3P = { ready, items(), keys(), play(key), all(), seek(key, realMs), keysOf(key), info(key), best(key), errors() }. ?item=<id> opens one. Keys are 'm3/<id>'. */
(function () {
  'use strict';
  var E = DJ, K = window.M3, CATN = { outfit: 'OUTFITS', aura: 'AURAS AND TRAILS', finish: 'SKILL FINISHES', equip: 'PUTTING IT ON' };
  var cur = { id: null, all: false };
  function keyOf(id) { return 'm3/' + id; }
  function allKeys() { return K.list.map(function (m) { return keyOf(m.id); }); }
  function meta(id) { return K.list.filter(function (m) { return m.id === id; })[0]; }
  function show() { var m = meta(cur.id); if (!m) return; document.getElementById('nm').textContent = m.name;
    var r = document.getElementById('rar'); r.textContent = CATN[m.cat] + ' . ' + m.rarity.toUpperCase() + ' . ' + (cur.all ? 'PLAYING ALL' : 'ON REPEAT'); r.style.color = K.RARC[m.rarity] || '#DCE6FF';
    var p = document.getElementById('pay'); p.className = m.pay; p.textContent = m.pay === 'robux' ? 'ROBUX' : 'EARNED';
    document.getElementById('idea').textContent = m.idea; document.getElementById('bAll').className = cur.all ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; }); }
  function play(id) { cur.id = id; cur.all = false; var k = keyOf(id); E.S.list = [k]; E.S.idx = 0; E.S.paused = false; E.setClip(k); show(); }
  function playAll() { cur.all = true; var l = allKeys(); E.playList(l, Math.max(0, l.indexOf(keyOf(cur.id)))); show(); }
  E.onClip = function (c) { if (cur.all) { cur.id = c.variant; show(); } };
  function step(d) { var i = K.list.findIndex(function (m) { return m.id === cur.id; }); i = (i + d + K.list.length) % K.list.length; play(K.list[i].id); }
  function fit() { var cv = document.getElementById('lab'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  function realKey(c, g) { var g0 = Math.floor(g), fr = g - g0, st = c.segs.filter(function (x) { return x.s === g0 && x.len === 0; })[0]; return Math.round(c.realOf(g0) + (fr && st ? fr * st.real : 0)); }
  function clip(k) { var sp = k.split('/'); return E.get(sp[0], sp[1]); }
  window.M3P = { ready: false, items: function () { return K.list.map(function (m) { return { id: m.id, name: m.name, cat: m.cat, rarity: m.rarity, pay: m.pay, idea: m.idea, port: m.port, weak: m.weak }; }); }, keys: allKeys,
    play: function (k) { play(k.split('/')[1]); return true; }, all: playAll,
    seek: function (k, ms) { return E.seek(k, ms); },
    keysOf: function (k) { var c = clip(k); return c.keys.map(function (g) { return realKey(c, g); }); },
    best: function (k) { var c = clip(k); return realKey(c, c.best); },
    info: function (k) { var c = clip(k); return { real: Math.round(c.realDur()), kills: c.kills.length }; },
    errors: function () { return (window.PEOPLE.errors || []).slice(); }, current: function () { return { id: cur.id, all: cur.all, t: Math.round(E.S.t) }; } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit();
    document.getElementById('prev').onclick = function () { step(-1); }; document.getElementById('next').onclick = function () { step(1); };
    document.getElementById('bAll').onclick = function () { if (cur.all) play(cur.id); else playAll(); };
    var ls = document.getElementById('list'), last = null; K.list.forEach(function (m) { if (m.cat !== last) { last = m.cat; var h = document.createElement('div'); h.className = 'fam'; h.textContent = CATN[m.cat]; ls.appendChild(h); }
      var b = document.createElement('button'); b.textContent = m.name.toLowerCase(); b.setAttribute('data-id', m.id); b.style.setProperty('--r', K.RARC[m.rarity] || '#8E9CBC'); b.onclick = function () { play(m.id); }; ls.appendChild(b); });
    window.PEOPLE.ready(function () { window.M3I.add(); E.boot(function () { var q = (location.search.match(/item=([a-z0-9_]+)/) || []); cur.id = q[1] && meta(q[1]) ? q[1] : K.list[0].id; if (q[1]) play(cur.id); else playAll(); window.M3P.ready = true; }); });
  });
})();
