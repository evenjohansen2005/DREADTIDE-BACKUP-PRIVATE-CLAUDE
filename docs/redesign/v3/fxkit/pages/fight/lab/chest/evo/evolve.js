/* THE EVOLVE PAGE (brief 104). 24 chests; click = like; BREED = children of the liked (crossover + mutation, 3 fresh randoms); RANDOM; UNDO; SEEDS;
   4x loupe on hover; EXPORT / IMPORT keys; everything in localStorage. ?sheet=N[&seeds=k1,k2] = the headless contact-sheet mode used by sheet.js. */
(function () {
  'use strict';
  var GN = window.GENOME, CG = window.CHESTGEN, LS = 'evo-chests-v1';
  var BIG = CG.mode === 'big', COLS = BIG ? 4 : 6, ROWS = BIG ? 6 : 4, TW = BIG ? 310 : 204, TH = BIG ? 300 : 152, GAP = 8;   /* round 2: the big chests at fight size (2 px grid), 4 x 6, the page scrolls */
  var LS2 = BIG ? 3 : 4, LW = BIG ? 648 : 352, LH = BIG ? 552 : 320;   /* the loupe: 3x (big) / 4x (v1) */

  /* a deck tile: night sea behind, oak deck planks under the chest; every block on the 2-px grid */
  function tile(ctx, x, y, w, h, floorY) {
    ctx.fillStyle = '#0b1424'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#101d33'; ctx.fillRect(x, y + Math.round(h * 0.35 / 2) * 2, w, floorY - y - Math.round(h * 0.35 / 2) * 2);
    ctx.fillStyle = '#16304a'; ctx.fillRect(x, floorY - 26, w, 10);
    for (var wx = x + 6; wx < x + w - 8; wx += 22) { ctx.fillStyle = '#2a5a78'; ctx.fillRect(wx + ((wx / 22) % 2 ? 6 : 0), floorY - 24, 6, 2); }
    ctx.fillStyle = '#3a2414'; ctx.fillRect(x, floorY - 16, w, 4);   // the rail
    ctx.fillStyle = '#7a4a28'; ctx.fillRect(x, floorY - 12, w, 2);
    var py = floorY - 2;
    ctx.fillStyle = '#a46a3a'; ctx.fillRect(x, py, w, 2);
    for (var r = 0; py + 2 + r * 8 < y + h; r++) { var yy = py + 2 + r * 8; ctx.fillStyle = r % 2 ? '#5e3a20' : '#6b4426'; ctx.fillRect(x, yy, w, 8); ctx.fillStyle = '#2e1c10'; ctx.fillRect(x, yy + 6, w, 2);
      for (var jx = x + (r % 2 ? 30 : 70); jx < x + w; jx += 96) ctx.fillRect(jx, yy, 2, 6); }
  }

  /* ---------- sheet mode (sheet.js) ---------- */
  var Q = new URLSearchParams(location.search);
  if (Q.has('sheet')) {
    document.getElementById('bar').style.display = 'none'; document.getElementById('grid').style.display = 'none';
    var n = parseInt(Q.get('sheet'), 10) || 96, seeds = (Q.get('seeds') || '').split(',').map(GN.parse).filter(Boolean), r = GN.rng(parseInt(Q.get('rs') || '7', 10)), list = [];
    var big = CG.mode === 'big', MIN = parseInt(Q.get('min') || '0', 10), tried = 0, dropped = [];
    function sc(g) { var B = CG.bake(g); return B.metrics.score == null ? 100 : B.metrics.score; }
    if (seeds.length && Q.has('exact')) list = seeds.slice(0, n);
    else { var seen = {}; while (list.length < n && tried < n * 60) { var batch = seeds.length ? breed(seeds, n, r, 0) : [GN.random(r)];   /* the filter: draw until n pass MIN (or give up) */
        for (var bI = 0; bI < batch.length && list.length < n; bI++) { var g0 = batch[bI], k0 = GN.key(g0); if (seen[k0]) continue; seen[k0] = 1; tried++; if (sc(g0) >= MIN) list.push(g0); else dropped.push(sc(g0)); } } }
    if (!Q.has('exact')) list.sort(function (a, b) { return sc(b) - sc(a); });
    var SW = big ? 360 : 208, SH = big ? 380 : 180, PR = big ? 6 : 8, cv = document.getElementById('sheet'); cv.style.display = 'block'; cv.width = SW * PR; cv.height = SH * Math.ceil(list.length / PR);
    var ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    document.fonts.load('16px jersey25').then(function () {
      var metrics = [];
      list.forEach(function (g, k) { var tx = (k % PR) * SW, ty = Math.floor(k / PR) * SH, fy = ty + SH - 40;
        tile(ctx, tx + 2, ty + 2, SW - 4, SH - 4, fy); CG.idle(ctx, g, tx + SW / 2, fy, 2, 0.9);
        var B = CG.bake(g), m = B.metrics;
        ctx.fillStyle = '#05030a'; ctx.fillRect(tx + 2, ty + SH - 24, SW - 4, 22); ctx.font = (big ? '18px' : '15px') + ' jersey25'; ctx.textAlign = 'center';
        ctx.fillStyle = m.score == null ? '#f4ead2' : m.score >= 75 ? '#5CE06A' : m.score >= 60 ? '#FFD23C' : '#FF2E63';
        ctx.fillText((k + 1) + '  ' + GN.key(g) + (m.score == null ? '' : '   ' + m.score), tx + SW / 2, ty + SH - 8);
        metrics.push({ i: k + 1, key: GN.key(g), score: m.score, m: m, bbox: B.bbox, body: B.body, genes: B.D, origin: { x: tx + SW / 2 - B.FX * 2, y: fy - B.FY * 2 } }); });
      window.SHEET_DONE = { chests: metrics, tried: tried, passed: list.length, dropped: dropped.length, min: MIN, mode: CG.mode };
    });
    return;
  }

  /* ---------- breeding ---------- */
  /* BREED (round 3: NOVELTY): one BIG mutation (strength 0.5) per parent; crossover + mutation children; 4 of 24 fresh randoms;
     no single ornament or band style on more than 40% of the generation (the coral-antler collapse of gen 2). */
  function breed(parents, n, r, fresh) {
    fresh = Math.round(n * 4 / 24); var out = [], seen = {}, cnt = {}, cap = Math.floor(n * 0.4);
    function feats(g) { var f = {}; [g.o1, g.o2, g.o3].forEach(function (o) { if (o) f['o' + o] = 1; }); if (g.bandN) f['b' + g.band] = 1; return Object.keys(f); }
    function push(g, force) { var k = GN.key(g); if (seen[k]) return false; var fs = feats(g); if (!force && fs.some(function (x) { return (cnt[x] || 0) >= cap; })) return false;
      seen[k] = 1; out.push(g); fs.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); return true; }
    parents.forEach(function (p) { for (var t = 0; t < 25 && out.length < n - fresh; t++) if (push(GN.mutate(p, r, 0.5))) break; });
    var guard = 0;
    while (out.length < n - fresh && guard++ < n * 80) {
      if (parents.length >= 2) { var a = parents[Math.floor(r() * parents.length)], b = parents[Math.floor(r() * parents.length)], tries = 0; while (b === a && tries++ < 5) b = parents[Math.floor(r() * parents.length)];
        push(GN.mutate(GN.cross(a, b, r), r, 0.12)); }
      else if (parents.length === 1) push(GN.mutate(parents[0], r, 0.22));
      else push(GN.random(r));
    }
    guard = 0; while (out.length < n && guard++ < n * 200) push(GN.random(r));
    while (out.length < n) push(GN.random(r), true);
    return out;
  }


  /* ---------- state ---------- */
  var S;
  try { S = JSON.parse(localStorage.getItem(LS)); } catch (e) { S = null; }
  if (!S || !S.gens || !S.gens.length) S = { gens: [GN.seeds.concat(randKeys(18))], liked: [] };
  function randKeys(n) { var o = []; for (var i = 0; i < n; i++) o.push(GN.key(GN.random())); return o; }
  function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } }
  function cur() { return S.gens[S.gens.length - 1].map(GN.parse); }
  function push(keys) { S.gens.push(keys); S.liked = []; if (S.gens.length > 60) S.gens.shift(); save(); ui(); }

  if (BIG) { document.documentElement.style.overflowY = 'auto'; document.body.style.overflowY = 'auto'; var bar0 = document.getElementById('bar'); bar0.style.position = 'fixed'; bar0.style.zIndex = 5;
    var gr0 = document.getElementById('grid'); gr0.height = ROWS * (TH + GAP) - GAP; gr0.style.paddingBottom = '8px'; var lp0 = document.getElementById('loupe'); lp0.width = LW; lp0.height = LH; lp0.style.position = 'fixed'; lp0.style.zIndex = 6; document.getElementById('zoom').textContent = '3x'; }
  var $ = function (id) { return document.getElementById(id); }, grid = $('grid'), gx = grid.getContext('2d'), loupe = $('loupe'), lx = loupe.getContext('2d'), zoom = false, hover = -1;
  function ui() { $('gen').textContent = 'GEN ' + S.gens.length; $('likes').textContent = S.liked.length + ' ♥'; $('undo').disabled = S.gens.length < 2; $('zoom').className = zoom ? 'on' : ''; }
  function tileXY(i) { return [(i % COLS) * (TW + GAP), Math.floor(i / COLS) * (TH + GAP)]; }

  $('breed').onclick = function () { var L = cur().filter(function (g, i) { return S.liked.indexOf(i) >= 0; }); if (!L.length) { flash('breed'); return; } push(breed(L, 24, Math.random, 4).map(GN.key)); };
  $('rand').onclick = function () { push(randKeys(24)); };
  $('seeds').onclick = function () { push(breed(GN.seeds.map(GN.parse), 24, Math.random, 0).map(GN.key)); };
  $('undo').onclick = function () { if (S.gens.length > 1) { S.gens.pop(); S.liked = []; save(); ui(); } };
  $('zoom').onclick = function () { zoom = !zoom; ui(); if (!zoom) loupe.style.display = 'none'; };
  var mode = 'exp';
  $('exp').onclick = function () { mode = 'exp'; var g = S.gens[S.gens.length - 1], keys = S.liked.length ? S.liked.map(function (i) { return g[i]; }) : g; $('mh').textContent = S.liked.length ? 'EXPORT: ' + keys.length + ' LIKED' : 'EXPORT: ALL 24 (NONE LIKED)'; $('ta').value = keys.join('\n'); $('mok').textContent = 'COPY'; $('modal').style.display = 'flex'; $('ta').select(); };
  $('imp').onclick = function () { mode = 'imp'; $('mh').textContent = 'IMPORT: PASTE KEYS'; $('ta').value = ''; $('mok').textContent = 'BREED FROM THESE'; $('modal').style.display = 'flex'; $('ta').focus(); };
  $('mx').onclick = function () { $('modal').style.display = 'none'; };
  $('mok').onclick = function () {
    if (mode === 'exp') { $('ta').select(); try { navigator.clipboard.writeText($('ta').value); } catch (e) { document.execCommand && document.execCommand('copy'); } $('modal').style.display = 'none'; return; }
    var ks = $('ta').value.split(/[\s,;]+/).map(GN.parse).filter(Boolean); if (!ks.length) { $('mh').textContent = 'NO VALID KEYS'; return; }
    $('modal').style.display = 'none'; push(breed(ks, 24, Math.random, 4).map(GN.key));
  };
  function flash(id) { var b = $(id); b.style.outline = '4px solid #FF2E63'; setTimeout(function () { b.style.outline = ''; }, 300); }

  function hit(e) { var R = grid.getBoundingClientRect(), x = e.clientX - R.left, y = e.clientY - R.top, c = Math.floor(x / (TW + GAP)), r = Math.floor(y / (TH + GAP));
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS || x - c * (TW + GAP) > TW || y - r * (TH + GAP) > TH) return -1; return r * COLS + c; }
  grid.addEventListener('click', function (e) { var i = hit(e); if (i < 0) return; var k = S.liked.indexOf(i); if (k >= 0) S.liked.splice(k, 1); else S.liked.push(i); save(); ui(); });
  grid.addEventListener('mousemove', function (e) { hover = hit(e); if (!zoom || hover < 0) { loupe.style.display = 'none'; return; }
    var p = tileXY(hover), lxp = BIG ? (p[0] >= 620 ? 8 : 1280 - LW - 16) : 8 + p[0] + (p[0] > 640 ? -356 : TW + 4), lyp = BIG ? 80 : 80 + Math.min(p[1], 632 - 320); loupe.style.left = lxp + 'px'; loupe.style.top = lyp + 'px'; loupe.style.display = 'block'; });
  grid.addEventListener('mouseleave', function () { hover = -1; loupe.style.display = 'none'; });

  function frame(ts) {
    var t = ts / 1000, gs = cur();
    gx.clearRect(0, 0, grid.width, grid.height); gx.imageSmoothingEnabled = false;
    gs.forEach(function (g, i) { if (!g) return; var p = tileXY(i), fy = p[1] + TH - (BIG ? 26 : 22);
      gx.save(); gx.beginPath(); gx.rect(p[0], p[1], TW, TH); gx.clip();
      tile(gx, p[0], p[1], TW, TH, fy); CG.idle(gx, g, p[0] + TW / 2, fy, 2, t + i * 0.37); gx.restore();
      var liked = S.liked.indexOf(i) >= 0;
      if (liked) { gx.fillStyle = '#FFD23C'; gx.fillRect(p[0], p[1], TW, 4); gx.fillRect(p[0], p[1] + TH - 4, TW, 4); gx.fillRect(p[0], p[1], 4, TH); gx.fillRect(p[0] + TW - 4, p[1], 4, TH);
        gx.fillStyle = '#a05a08'; gx.fillRect(p[0] + 4, p[1] + 4, TW - 8, 2); gx.fillStyle = '#FFD23C'; gx.fillRect(p[0] + 8, p[1] + 8, 24, 24); gx.fillStyle = '#2a1202'; gx.font = '24px jersey25'; gx.textAlign = 'center'; gx.fillText('♥', p[0] + 20, p[1] + 28); }
      else if (i === hover) { gx.fillStyle = 'rgba(255,244,220,0.5)'; gx.fillRect(p[0], p[1], TW, 2); gx.fillRect(p[0], p[1] + TH - 2, TW, 2); gx.fillRect(p[0], p[1], 2, TH); gx.fillRect(p[0] + TW - 2, p[1], 2, TH); } });
    if (zoom && hover >= 0 && gs[hover]) { lx.imageSmoothingEnabled = false; tile(lx, 0, 0, LW, LH, LH - 24); CG.idle(lx, gs[hover], LW / 2, LH - 24, LS2, t + hover * 0.37); }
    requestAnimationFrame(frame);
  }
  document.fonts.load('24px jersey25').then(function () { ui(); requestAnimationFrame(frame); });
  window.EVO = { state: function () { return S; }, breed: breed };
})();
