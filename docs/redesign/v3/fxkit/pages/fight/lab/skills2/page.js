/* SKILLS ROUND 2 page: one canvas, the twelve skills on the right; a press plays that skill on repeat; PLAY ALL cycles.
   window.K2P = { ready, items(), play(id), all(), seek(id, realMs), keysOf(id), best(id), info(id), errors(), current() }  ?item=<id> opens one. */
(function () {
  'use strict';
  var E = DJ, K = window.K2, cur = { id: null, all: false };
  function meta(id) { return K.list.filter(function (m) { return m.id === id; })[0]; }
  function show() { var m = meta(cur.id); if (!m) return; var r = K.RAR[m.rarity];
    var nm = document.getElementById('nm'); nm.textContent = m.name; nm.style.color = r.col;
    var tR = document.getElementById('tR'); tR.textContent = r.word; tR.style.color = r.col; tR.style.borderColor = r.col;
    document.getElementById('tS').textContent = m.slot; document.getElementById('tK').textContent = m.kind;
    document.getElementById('see').textContent = m.see;
    document.getElementById('sD').textContent = m.nums.dmg; document.getElementById('sH').textContent = m.nums.hits; document.getElementById('sR').textContent = m.nums.rech; document.getElementById('sW').textContent = m.nums.reach;
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; });
    document.getElementById('bAll').textContent = cur.all ? 'STOP' : 'PLAY ALL'; }
  function play(id) { cur.id = id; cur.all = false; var k = 'k2/' + id; E.S.list = [k]; E.S.idx = 0; E.S.paused = false; E.S.prev = null; E.setClip(k); show(); }
  function playAll() { cur.all = true; var l = K.list.map(function (m) { return 'k2/' + m.id; }); E.playList(l, Math.max(0, l.indexOf('k2/' + cur.id))); show(); }
  E.onClip = function (c) { if (cur.all) { cur.id = c.variant; show(); } };
  function realKey(c, g) { var g0 = Math.floor(g), fr = g - g0, st = c.segs.filter(function (x) { return x.s === g0 && x.len === 0; })[0]; return Math.round(c.realOf(g0) + (fr && st ? fr * st.real : 0)); }
  function clip(id) { return E.get('k2', id); }
  window.K2P = { ready: false, items: function () { return K.list.map(function (m) { return { id: m.id, name: m.name, rarity: m.rarity, slot: m.slot, kind: m.kind, see: m.see, nums: m.nums }; }); },
    play: function (id) { play(id); return true; }, all: playAll,
    seek: function (id, ms) { return E.seek('k2/' + id, ms); },
    keysOf: function (id) { var c = clip(id); return c.keys.map(function (g) { return realKey(c, g); }); },
    best: function (id) { var c = clip(id); return realKey(c, c.best); },
    info: function (id) { var c = clip(id); return { real: Math.round(c.realDur()), kills: c.kills.length, cutin: c.cutins.length }; },
    errors: function () { return (window.PEOPLE.errors || []).slice(); }, current: function () { return { id: cur.id, all: cur.all, t: Math.round(E.S.t) }; } };
  window.addEventListener('DOMContentLoaded', function () {
    var ls = document.getElementById('list'), last = '';
    K.list.forEach(function (m) { var grp = /legendary|mythical/.test(m.rarity) ? 'OUT OF THE BOX' : 'BASICS'; if (grp !== last) { var d = document.createElement('div'); d.className = 'gap'; d.textContent = grp; ls.appendChild(d); last = grp; }
      var b = document.createElement('button'); b.setAttribute('data-id', m.id); b.style.setProperty('--r', K.RAR[m.rarity].col); b.innerHTML = '<span class="n"></span><span class="s"></span>'; b.querySelector('.n').textContent = m.name; b.querySelector('.s').textContent = m.slot; b.onclick = function () { play(m.id); }; ls.appendChild(b); });
    document.getElementById('bAll').onclick = function () { if (cur.all) play(cur.id); else playAll(); };
    window.PEOPLE.ready(function () { if (window.M1CAST) M1CAST.install(); E.boot(function () { var q = (location.search.match(/item=([a-z0-9]+)/) || []); cur.id = q[1] && meta(q[1]) ? q[1] : K.list[0].id; play(cur.id); window.K2P.ready = true; }); });
  });
})();
