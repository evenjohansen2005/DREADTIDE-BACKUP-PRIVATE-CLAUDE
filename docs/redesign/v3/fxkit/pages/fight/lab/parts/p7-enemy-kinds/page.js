/* P7 ENEMY KINDS page: a switcher; every item is a LIVE fight that loops its waves. PLAY ALL cycles every item for 12 s.
   Tap an enemy: FOCUS (gold arrow; the captain's blows and the card go there). MANUAL: the card waits for your tap.
   window.P7_ENEMY_KINDS (= window.P7) = { ready, items(), play(id), state(), seek(id, ms), best(id), all(), manual(bool), errors() }. ?item=<id> opens one. */
(function () {
  'use strict';
  var K7 = window.P7K, L = window.P7I, LOOKCOL = { safe: '#3FBF5F', wild: '#FF6FA8' };
  var cur = null, world = null, all = false, allT = 0, manual = false, D = null, acc = 0, last = 0, errs = [];
  window.addEventListener('error', function (e) { errs.push(String(e.message)); });
  function meta(id) { return L.filter(function (m) { return m.id === id; })[0]; }
  function show() { if (!cur) return; document.getElementById('nm').textContent = (L.indexOf(cur) + 1) + '. ' + cur.name;
    var r = document.getElementById('rar'); r.textContent = cur.look.toUpperCase() + ' . ' + (all ? 'PLAYING ALL' : 'LIVE'); r.style.color = LOOKCOL[cur.look];
    document.getElementById('idea').textContent = cur.idea + '  COST: ' + cur.cost; document.getElementById('bAll').className = all ? 'on' : ''; document.getElementById('bMan').textContent = manual ? 'MANUAL' : 'AUTO'; document.getElementById('bMan').className = manual ? 'on' : '';
    [].forEach.call(document.querySelectorAll('#list button'), function (b) { b.className = b.getAttribute('data-id') === cur.id ? 'on' : ''; }); }
  function play(id) { cur = meta(id) || L[0]; world = new K7.World(cur, manual); acc = 0; allT = 0; show(); return true; }
  function state() { if (!world) return null; var w = world; return { item: cur.id, t: Math.round(w.t / 100) / 10, wave: w.waveN, hero: Math.round(w.hero.hp), taken: w.taken, dealt: w.dealt, healed: w.healed, kills: w.kills, coins: w.coinN, marks: w.marks,
    foes: w.alive().map(function (f) { return { id: f.id, tier: f.tier, icon: f.icon || null, hp: Math.round(f.hp), max: f.max, guard: f.guard, st: f.st }; }) }; }
  function frame(now) { var dt = last ? Math.min(50, now - last) : 16; last = now;
    if (world) { acc += dt; while (acc >= K7.STEP) { world.step(K7.STEP); acc -= K7.STEP; } K7.render(world, D);
      if (all) { allT += dt; if (allT > 12000) { var i = (L.indexOf(cur) + 1) % L.length; play(L[i].id); all = true; show(); } }
      if (Math.floor(now / 500) !== Math.floor((now - dt) / 500)) { var s = state(); document.getElementById('num').textContent = 'wave ' + s.wave + ' . captain ' + s.hero + ' HP . taken ' + s.taken + ' . dealt ' + s.dealt + (s.healed ? ' . healed ' + s.healed : '') + ' . kills ' + s.kills + ' . coins ' + s.coins; } }
    requestAnimationFrame(frame); }
  function fit() { var cv = document.getElementById('stage'), w = window.innerWidth, h = window.innerHeight, side = w < 1000 ? 150 : 330, cw = Math.min(w - side, h * 16 / 9); cw = Math.max(160, Math.floor(cw)); cv.style.width = cw + 'px'; cv.style.height = Math.floor(cw * 9 / 16) + 'px'; }
  function step(d) { all = false; var i = (L.indexOf(cur) + d + L.length) % L.length; play(L[i].id); }
  function bestOf(id) { var m = meta(id), w = new K7.World(m, false), lim = 24000; while (w.rt < lim && w.marks[m.bestMark] === undefined) w.step(K7.STEP); return w.marks[m.bestMark] !== undefined ? w.marks[m.bestMark] + (m.bestDelay || 0) : 7000; }
  window.P7 = window.P7_ENEMY_KINDS = { ready: false,
    items: function () { return L.map(function (m) { return { id: m.id, name: m.name, look: m.look, idea: m.idea, cost: m.cost, kinds: m.kinds }; }); },
    play: function (id) { all = false; return play(id); }, state: state,
    all: function () { all = true; if (!cur) play(L[0].id); show(); },
    manual: function (b) { manual = !!b; if (world) world.manual = manual; show(); },
    seek: function (id, ms) { all = false; cur = meta(id); world = new K7.World(cur, manual); while (world.rt < ms) world.step(K7.STEP); K7.render(world, D); show(); return state(); },
    world: function () { return world; }, best: bestOf, errors: function () { return errs.concat((window.PEOPLE && window.PEOPLE.errors) || []); } };
  window.addEventListener('resize', fit);
  window.addEventListener('DOMContentLoaded', function () {
    fit(); D = document.getElementById('stage').getContext('2d'); D.imageSmoothingEnabled = false; D.fillStyle = '#1B2350'; D.fillRect(0, 0, 1280, 720);
    document.getElementById('prev').onclick = function () { step(-1); }; document.getElementById('next').onclick = function () { step(1); };
    document.getElementById('bAll').onclick = function () { if (all) { all = false; show(); } else window.P7.all(); };
    document.getElementById('bRe').onclick = function () { all = false; play(cur.id); };
    document.getElementById('bMan').onclick = function () { window.P7.manual(!manual); };
    document.getElementById('stage').addEventListener('pointerdown', function (e) { if (!world) return; var r = e.target.getBoundingClientRect(); K7.click(world, (e.clientX - r.left) * 1280 / r.width - 1, (e.clientY - r.top) * 720 / r.height); });
    var ls = document.getElementById('list'); L.forEach(function (m, i) { var b = document.createElement('button'); b.textContent = (i + 1) + '. ' + m.name; b.setAttribute('data-id', m.id); b.style.setProperty('--r', LOOKCOL[m.look]); b.onclick = function () { window.P7.play(m.id); }; ls.appendChild(b); });
    K7.boot(function () { var ids = []; L.forEach(function (m) { m.kinds.forEach(function (k) { if (ids.indexOf(k) < 0) ids.push(k); }); });
      var bar = document.getElementById('load'), n = 0; (function next() { if (n >= ids.length) { document.getElementById('loadw').style.display = 'none'; var q = (location.search.match(/item=([a-z0-9]+)/) || [])[1]; if (q && meta(q)) play(q); else { play(L[0].id); window.P7.all(); } window.P7.ready = true; requestAnimationFrame(frame); return; }
        K7.warm([ids[n++]], function () { bar.style.width = (100 * n / ids.length) + '%'; next(); }); })(); });
  });
})();
