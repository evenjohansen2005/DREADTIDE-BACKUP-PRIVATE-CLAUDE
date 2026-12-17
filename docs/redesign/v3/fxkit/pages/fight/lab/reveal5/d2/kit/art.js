/* REVEALKIT ART (D2): every picture the film uses, behind ONE loader per art group, so the artists' sheets swap in by manifest name.
   - the deck (chest/deck-*.png, 640x360 art px, shown at 2x)
   - the chests: round 2 ladders (chestswarm/r2a..r2d: ladder-1..7 + ladder-open-7), baked per chest TYPE with its type mark (frost, barnacles),
     each rung split at its lid seam for the open (lid + box), and silhouettes for impact frames.
   - the shared art from the artists (fight/lab/revealkit-art/<busts|seals|creatures|world>/manifest.json). The folder listing is read first,
     so a missing manifest is never a failed request. ART.has(group, name) / ART.frame(group, name, i) -> { img, sx, sy, w, h, ax, ay } or null
     (then the module draws its own simple placeholder).
   RK.ART = { load(cb), deck, chest(type, tier) -> { img, lid, box, seam, w, h, open }, has, frame, status() } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U;
  var HERE = (document.currentScript && document.currentScript.src || location.href).replace(/[^\/]*$/, '');
  var LAB = new URL('../../../', HERE).href;           // fight/lab/
  var A = RK.ART = { deck: {}, chests: {}, groups: { busts: null, seals: null, creatures: null, world: null }, log: [] };
  /* chest TYPE -> round 2 family + type mark (NOTES.md says why) */
  A.TYPES = [
    { id: 'REGULAR', fam: 'r2c', mark: null, seals: 3, sealQ: 0, luck: 1, col: '#C8D0DC', word: 'REGULAR CHEST' },
    { id: 'GOLD', fam: 'r2b', mark: 'coins', seals: 4, sealQ: 1, luck: 4, col: '#FFC440', word: 'GOLD CHEST' },
    { id: 'DIAMOND', fam: 'r2c', mark: 'frost', seals: 4, sealQ: 2, luck: 20, col: '#9EE8FF', word: 'DIAMOND CHEST' },
    { id: 'RUBY', fam: 'r2a', mark: null, seals: 5, sealQ: 2, luck: 100, col: '#FF4A6A', word: 'RUBY CHEST' },
    { id: 'DEEP-SEA', fam: 'r2c', mark: 'barnacle', seals: 5, sealQ: 3, luck: 1000, col: '#3CC8B8', word: 'DEEP-SEA CHEST' },
    { id: "KRAKEN'S", fam: 'r2d', mark: null, seals: 6, sealQ: 3, luck: 10000, col: '#19D3C5', word: "KRAKEN'S CHEST" }];
  function img(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { A.log.push('missing ' + src); res(null); }; i.src = src; }); }
  /* bake: find the box top (first row at least 70% as wide as the widest row: rays are narrower) and the seam */
  function measure(im) {
    var c = U.bake(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    var d = g.getImageData(0, 0, im.width, im.height).data, W = im.width, H = im.height, rows = [], mx = 0;
    for (var y = 0; y < H; y++) { var l = -1, r = -1; for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 128) { if (l < 0) l = x; r = x; } rows.push(r >= 0 ? r - l + 1 : 0); mx = Math.max(mx, rows[y]); }
    var top = 0; while (top < H && rows[top] < mx * 0.7) top++; var bot = H - 1; while (bot > 0 && rows[bot] === 0) bot--;
    return { top: top, bot: bot, seam: Math.round(top + (bot - top) * 0.42) };
  }
  function markOn(g, w, h, m, mark, seed) {
    var r = U.rng(seed || 7), x, y, i;
    if (mark === 'frost') { for (i = 0; i < 9; i++) { x = i % 2 ? w - 3 - Math.floor(r() * 10) : 2 + Math.floor(r() * 10); y = m.top + Math.floor(r() * (m.bot - m.top)); var L = 2 + Math.floor(r() * 5);
        for (var k = 0; k < L; k++) { g.fillStyle = k === L - 1 ? '#FFFFFF' : '#9EE8FF'; g.fillRect(x, y - k, 1, 1); g.fillStyle = '#2A6A8A'; g.fillRect(x + 1, y - k, 1, 1); } }
      g.fillStyle = 'rgba(200,240,255,0.55)'; for (i = 0; i < 14; i++) g.fillRect(Math.floor(r() * w), m.top + Math.floor(r() * 3), 1, 1); }
    if (mark === 'barnacle') { for (i = 0; i < 12; i++) { x = Math.floor(r() * (w - 4)) + 2; y = m.bot - Math.floor(r() * (m.bot - m.top) * 0.6) - 1; g.fillStyle = '#1C1410'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 3 ? '#D8D0B8' : '#9AA890'; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y, 1, 1); }
      for (i = 0; i < 3; i++) { x = 3 + Math.floor(r() * (w - 6)); g.fillStyle = '#2E8A4E'; for (var q = 0; q < 6; q++) g.fillRect(x + (q % 2), m.bot - 2 - q, 1, 1); } }
    if (mark === 'coins') { [[0.3, 0], [0.62, 1]].forEach(function (c) { var cx = Math.round(w * c[0]), cy = m.seam; g.fillStyle = '#2A1404'; g.fillRect(cx - 3, cy - 2, 6, 4); g.fillStyle = c[1] ? '#D8DCE4' : '#FFD23C'; g.fillRect(cx - 2, cy - 1, 4, 2); g.fillStyle = '#FFFFFF'; g.fillRect(cx - 2, cy - 1, 1, 1); }); }
  }
  function bakeRung(im, mark, seed) {
    var m = measure(im), w = im.width, h = im.height;
    var full = U.bake(w, h, function (g) { g.drawImage(im, 0, 0); if (mark) markOn(g, w, h, m, mark, seed); });
    var lid = U.bake(w, m.seam + 1, function (g) { g.drawImage(full, 0, 0); });
    var box = U.bake(w, h - m.seam, function (g) { g.drawImage(full, 0, -m.seam); });
    return { img: full, lid: lid, box: box, seam: m.seam, top: m.top, bot: m.bot, w: w, h: h };
  }
  A.chest = function (typeIx, tier) { var T = A.TYPES[typeIx]; var L = A.chests[T.id]; return L ? L[Math.max(0, Math.min(6, tier))] : null; };
  A.chestOpen7 = function (typeIx) { var T = A.TYPES[typeIx]; return A.chests[T.id + '_open7'] || null; };
  /* the artists' groups */
  function loadGroup(name) {
    var base = LAB + 'revealkit-art/' + name + '/';
    return fetch(base).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }).then(function (html) {
      if (!/manifest\.json/.test(html)) { A.groups[name] = null; return; }
      return fetch(base + 'manifest.json').then(function (r) { return r.json(); }).then(function (man) {
        var list = Array.isArray(man) ? man : (man.items || man.sprites || []), files = {}, G = { base: base, items: {}, n: 0 };
        list.forEach(function (it) { if (it && it.file) files[it.file] = 1; });
        return Promise.all(Object.keys(files).map(function (f) { return img(base + f).then(function (im) { files[f] = im; }); })).then(function () {
          list.forEach(function (it) { if (it && it.name && files[it.file]) { G.items[it.name] = { img: files[it.file], fw: it.frameW || files[it.file].width, fh: it.frameH || files[it.file].height, n: it.frames || 1, row: it.row || 0, col: it.col || 0, ax: it.anchor ? it.anchor[0] : 0, ay: it.anchor ? it.anchor[1] : 0, fps: it.fps || 0, x: it.x, y: it.y }; G.n++; } });
          A.groups[name] = G;
        });
      }).catch(function (e) { A.log.push(name + ' manifest: ' + e); A.groups[name] = null; });
    });
  }
  A.has = function (group, name) { var G = A.groups[group]; return !!(G && G.items[name]); };
  A.frame = function (group, name, i) { var G = A.groups[group]; if (!G) return null; var it = G.items[name]; if (!it) return null; i = ((i || 0) % it.n + it.n) % it.n;
    var sx = it.x !== undefined ? it.x + i * it.fw : (it.col + i) * it.fw, sy = it.y !== undefined ? it.y : it.row * it.fh; return { img: it.img, sx: sx, sy: sy, w: it.fw, h: it.fh, ax: it.ax, ay: it.ay, n: it.n, fps: it.fps }; };
  A.status = function () { var o = {}; Object.keys(A.groups).forEach(function (k) { o[k] = A.groups[k] ? A.groups[k].n + ' pieces' : 'placeholder'; }); return o; };
  A.reloadGroups = function () { return Promise.all(Object.keys(A.groups).map(loadGroup)); };
  A.load = function () {
    var jobs = [];
    ['sky', 'ship', 'us', 'deck'].forEach(function (k) { jobs.push(img(LAB + 'chest/deck-' + k + '.png').then(function (i) { A.deck[k] = i; })); });
    var fams = {}; A.TYPES.forEach(function (T) { fams[T.fam] = 1; });
    var famImgs = {};
    Object.keys(fams).forEach(function (f) { famImgs[f] = []; for (var n = 1; n <= 7; n++) (function (n) { jobs.push(img(LAB + 'chestswarm/' + f + '/ladder-' + n + '.png').then(function (i) { famImgs[f][n - 1] = i; })); })(n);
      jobs.push(img(LAB + 'chestswarm/' + f + '/ladder-open-7.png').then(function (i) { famImgs[f].open7 = i; })); });
    jobs.push(A.reloadGroups());
    return Promise.all(jobs).then(function () {
      A.TYPES.forEach(function (T, ti) { var L = famImgs[T.fam]; A.chests[T.id] = L.slice(0, 7).map(function (im, n) { return bakeRung(im, T.mark, 11 + ti * 7 + n); }); if (L.open7) A.chests[T.id + '_open7'] = U.bake(L.open7.width, L.open7.height, function (g) { g.drawImage(L.open7, 0, 0); }); });
    });
  };
})();
