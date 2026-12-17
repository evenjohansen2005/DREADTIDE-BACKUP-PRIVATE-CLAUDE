/* PICK SHEETS (brief 070): five tabs, one tile per item of five finished part lanes, a star per tile, a pick list with COPY.
   Live previews are iframes of each lane's own page (`?item=<id>&clean=1`); at most 4 run at once (a pool of 4 per tab, re-aimed with the
   lane's own play(id)); every other tile shows its still cut from the lane's sheet.png. Paused iframes get their requestAnimationFrame held.
   Clicking a tile plays it large (896 x 504) in one more iframe per lane; while it is open the grid pool is paused (1 live).
   window.PICKS = { ready, tab(n), tiles(), picks(), live(), text(), frameErrors } for shoot.js. Nothing is stored (memory only). */
(function () {
  'use strict';
  var BASE = '../parts/', MAX = 4, PW = 295, PH = 166;
  var LANES = [
    { key: 'p1', tab: 'DAMAGE NUMBERS', dir: 'p1-numbers', api: 'P1', s: { x0: 10, dx: 490, y0: 50, dy: 310, w: 480, h: 270, W: 1970, H: 1910 } },
    { key: 'p3', tab: 'ENEMY ATTACKS', dir: 'p3-enemy-attacks', api: 'P3', s: { x0: 8, dx: 488, y0: 8, dy: 308, w: 480, h: 270, W: 1960, H: 1548 } },
    { key: 'p4', tab: 'DEFENCE: HEAL / DODGE / SHIELD', dir: 'p4-defence', api: 'P4DEFENCE', s: { x0: 6, dx: 518, y0: 32, dy: 320, w: 512, h: 288, W: 2078, H: 1926 } },
    { key: 'p5', tab: 'FINISHERS AND DEATHS', dir: 'p5-finishers', api: 'P5', s: { x0: 6, dx: 486, y0: 6, dy: 304, w: 480, h: 270, W: 1950, H: 1526 } },
    { key: 'p10', tab: 'STATUS WORDS', dir: 'p10-states', api: 'P10STATES', s: { x0: 6, dx: 518, y0: 32, dy: 320, w: 512, h: 288, W: 2078, H: 1606 } }];
  var DATA = window.PICK_ITEMS || {}, CSS = '#side,#ctl,#idea,#loadw{display:none!important}#app{display:block!important}' +
    'canvas{width:100vw!important;height:100vh!important;left:0!important;top:0!important}html,body{background:#1B2350!important}';
  var cur = -1, tiles = [], pool = [], big = {}, bigOpen = null, hover = null, stars = [], frameErrors = [], schedT = 0;
  var $ = function (id) { return document.getElementById(id); };
  function laneUrl(L, id) { return BASE + L.dir + '/index.html?item=' + id + '&clean=1'; }
  function api(fr, L) { try { return fr.contentWindow && fr.contentWindow[L.api]; } catch (e) { return null; } }
  // hold or release one iframe's animation loop (the lanes all call the global requestAnimationFrame every frame)
  function hook(fr, tag) {
    var w = fr.contentWindow; if (!w || w.__pick) return; var orig = w.requestAnimationFrame.bind(w), q = [];
    w.__pick = { paused: false, q: q, orig: orig, frames: 0 };
    w.requestAnimationFrame = function (cb) { if (w.__pick.paused) { q.push(cb); return 0; } w.__pick.frames++; return orig(cb); };
    w.addEventListener('error', function (e) { frameErrors.push(tag + ': ' + e.message); });
    var st = w.document.createElement('style'); st.textContent = CSS; w.document.head.appendChild(st);
  }
  function setPaused(fr, p) { var w; try { w = fr.contentWindow; } catch (e) { return; } if (!w || !w.__pick) return; w.__pick.paused = p;
    if (!p && w.__pick.q.length) { var q = w.__pick.q.splice(0); q.forEach(function (cb) { w.__pick.orig(cb); }); } }
  function running(fr) { try { var w = fr.contentWindow; return !!(w && w.__pick && !w.__pick.paused && fr.__ready); } catch (e) { return false; } }
  function makeFrame(L, id, cls, parent, tag, onReady) {
    var fr = document.createElement('iframe'); fr.className = cls; fr.setAttribute('scrolling', 'no'); fr.__ready = false; fr.__id = id; fr.__L = L;
    fr.addEventListener('load', function () { if (fr.src === 'about:blank' || !fr.contentWindow) return; hook(fr, tag);
      var tries = 0; (function wait() { var a = api(fr, L); if (a && a.ready) { fr.__ready = true; if (fr.__id !== id) a.play(fr.__id); onReady(fr); } else if (++tries < 600) setTimeout(wait, 100); else frameErrors.push(tag + ': not ready after 60 s'); })(); });
    fr.src = laneUrl(L, id); parent.appendChild(fr); return fr;
  }
  function aim(fr, L, id) { fr.__id = id; if (fr.__ready) { var a = api(fr, L); if (a) a.play(id); } }

  // ---------- tabs and tiles
  function buildTabs() { LANES.forEach(function (L, i) { var d = DATA[L.key] || { items: [], left: [] }, b = document.createElement('button');
    b.innerHTML = L.tab + ' <small>' + d.items.length + '</small>'; b.onclick = function () { tab(i + 1); }; $('tabs').appendChild(b); }); }
  function still(el, L, idx) { var s = L.s, k = PW / s.w, col = idx % 4, row = Math.floor(idx / 4);
    el.style.backgroundImage = 'url(' + BASE + L.dir + '/sheet.png)'; el.style.backgroundSize = Math.round(s.W * k) + 'px ' + Math.round(s.H * k) + 'px';
    el.style.backgroundPosition = (-(s.x0 + col * s.dx) * k) + 'px ' + (-(s.y0 + row * s.dy) * k) + 'px'; }
  function isStar(lk, id) { return stars.some(function (p) { return p.lane === lk && p.id === id; }); }
  function tab(n) {
    var i = n - 1; if (i === cur || !LANES[i]) return; closeBig(); cur = i; var L = LANES[i], d = DATA[L.key] || { items: [] };
    [].forEach.call($('tabs').children, function (b, j) { b.className = j === i ? 'on' : ''; });
    pool.forEach(function (p) { p.fr.src = 'about:blank'; p.fr.remove(); }); pool = []; hover = null;
    var box = $('tiles'); box.innerHTML = ''; $('grid').scrollTop = 0; tiles = [];
    d.items.forEach(function (it) {
      var t = document.createElement('div'); t.className = 'tile' + (isStar(L.key, it.id) ? ' starred' : ''); t.setAttribute('data-id', it.id);
      t.innerHTML = '<div class="hd"><div class="nm"><i>' + (it.idx + 1) + '.</i> ' + esc(it.name) + '</div><button class="star' + (isStar(L.key, it.id) ? ' on' : '') + '">&#9733;</button></div><div class="pv"></div><div class="tag">STILL</div>';
      still(t.querySelector('.pv'), L, it.idx);
      t.querySelector('.star').onclick = function (e) { e.stopPropagation(); toggle(L, it); };
      t.onclick = function () { openBig(L, it); };
      t.onmouseenter = function () { hover = t; sched(); }; t.onmouseleave = function () { if (hover === t) hover = null; sched(); };
      t.__it = it; box.appendChild(t); tiles.push(t); });
    sched();
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // ---------- the 4 live slots: hovered tile first, then the tiles fully in view, top to bottom
  function sched() { clearTimeout(schedT); schedT = setTimeout(assign, 120); }
  function assign() {
    if (cur < 0) return; var L = LANES[cur], g = $('grid'), gr = g.getBoundingClientRect(), want = [];
    if (hover) want.push(hover);
    tiles.forEach(function (t) { var r = t.querySelector('.pv').getBoundingClientRect(); if (r.top >= gr.top - 2 && r.bottom <= gr.bottom + 2 && want.indexOf(t) < 0) want.push(t); });
    want = bigOpen ? [] : want.slice(0, MAX);
    var free = pool.filter(function (p) { return want.indexOf(p.tile) < 0; });
    want.forEach(function (t) { if (pool.some(function (p) { return p.tile === t; })) return; var p = free.shift();
      if (!p && pool.length < MAX) { p = { tile: null, fr: makeFrame(L, t.__it.id, 'live', $('tiles'), L.key + ' tile', function (fr) { var q = pool.filter(function (x) { return x.fr === fr; })[0]; if (q) show(q); }) }; pool.push(p); }
      if (!p) return; p.tile = t; place(p); aim(p.fr, L, t.__it.id); show(p); });
    free.forEach(function (p) { p.tile = null; setPaused(p.fr, true); p.fr.classList.remove('show'); });
    tiles.forEach(function (t) { var on = pool.some(function (p) { return p.tile === t && p.fr.__ready; }); var tg = t.querySelector('.tag'); tg.textContent = on ? 'LIVE' : 'STILL'; tg.className = 'tag' + (on ? ' on' : ''); });
  }
  function place(p) { var pv = p.tile.querySelector('.pv'), br = $('tiles').getBoundingClientRect(), r = pv.getBoundingClientRect();
    p.fr.style.left = (r.left - br.left) + 'px'; p.fr.style.top = (r.top - br.top) + 'px'; }
  function show(p) { if (!p.tile || !p.fr.__ready || bigOpen) return; setPaused(p.fr, false); p.fr.classList.add('show');
    var tg = p.tile.querySelector('.tag'); tg.textContent = 'LIVE'; tg.className = 'tag on'; }
  // ---------- large view (one iframe per lane, kept and paused when closed)
  function openBig(L, it) {
    bigOpen = { L: L, it: it }; pool.forEach(function (p) { setPaused(p.fr, true); });
    $('bignm').textContent = it.name; $('biglane').textContent = L.tab + ' . item ' + (it.idx + 1); $('bigstar').className = 'star' + (isStar(L.key, it.id) ? ' on' : '');
    Object.keys(big).forEach(function (k) { if (k !== L.key) { setPaused(big[k], true); big[k].classList.remove('show'); } });
    var fr = big[L.key]; $('big').className = 'open'; $('bigload').style.display = 'block';
    if (!fr) { fr = big[L.key] = makeFrame(L, it.id, '', $('bigwrap'), L.key + ' large', function (f) { if (bigOpen && bigOpen.L === L) { setPaused(f, false); f.classList.add('show'); $('bigload').style.display = 'none'; } }); }
    else { aim(fr, L, it.id); if (fr.__ready) { setPaused(fr, false); fr.classList.add('show'); $('bigload').style.display = 'none'; } }
  }
  function closeBig() { if (!bigOpen) return; var fr = big[bigOpen.L.key]; if (fr) { setPaused(fr, true); fr.classList.remove('show'); } bigOpen = null; $('big').className = ''; assign(); }
  // ---------- picks (memory only)
  function toggle(L, it) {
    var i = stars.findIndex(function (p) { return p.lane === L.key && p.id === it.id; });
    if (i >= 0) stars.splice(i, 1); else stars.push({ lane: L.key, laneName: L.tab, id: it.id, name: it.name, n: it.idx + 1 });
    tiles.forEach(function (t) { if (t.__it.id === it.id && LANES[cur] === L) { var on = isStar(L.key, it.id); t.className = 'tile' + (on ? ' starred' : ''); t.querySelector('.star').className = 'star' + (on ? ' on' : ''); } });
    if (bigOpen && bigOpen.it.id === it.id && bigOpen.L === L) $('bigstar').className = 'star' + (isStar(L.key, it.id) ? ' on' : '');
    bar();
  }
  function text() { return stars.map(function (p) { return p.laneName + ' (' + p.lane + '): ' + p.n + '. ' + p.name + ' [' + p.id + ']'; }).join('\n'); }
  function bar() { $('pcount').textContent = 'YOUR PICKS: ' + stars.length; $('plist').textContent = stars.length ? stars.map(function (p) { return p.name; }).join(' . ') : 'Star a tile to pick it.'; }
  function copy() {
    var t = text(), done = function () { $('copy').textContent = 'COPIED'; setTimeout(function () { $('copy').textContent = 'COPY'; }, 1200); };
    function fallback() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.left = '-2000px'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) { } a.remove(); done(); }
    try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback(); } catch (e) { fallback(); }
  }
  window.PICKS = { ready: false, tab: function (n) { tab(n); }, frameErrors: frameErrors, text: text,
    tiles: function () { return tiles.map(function (t) { return t.__it.id; }); },
    picks: function () { return stars.slice(); },
    live: function () { var n = pool.filter(function (p) { return running(p.fr); }).length; Object.keys(big).forEach(function (k) { if (running(big[k])) n++; }); return n; },
    laneErrors: function () { var out = []; pool.concat(Object.keys(big).map(function (k) { return { fr: big[k] }; })).forEach(function (p) { var a = api(p.fr, p.fr.__L); try { if (a && a.errors) out = out.concat(a.errors()); } catch (e) { } }); return out; },
    lanes: LANES };
  window.addEventListener('DOMContentLoaded', function () {
    buildTabs(); bar();
    $('grid').addEventListener('scroll', sched); $('copy').onclick = copy; $('back').onclick = closeBig;
    $('bigstar').onclick = function () { if (bigOpen) toggle(bigOpen.L, bigOpen.it); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeBig(); });
    tab(1); window.PICKS.ready = true;
  });
})();
