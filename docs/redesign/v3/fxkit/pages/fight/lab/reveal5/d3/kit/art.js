/* REVEALKIT ART (d3): ONE loader for the shared art (brief 138) in fight/lab/revealkit-art/<busts|seals|creatures|world>/.
   Each folder has manifest.json = [{ name, file, frameW, frameH, frames, row, anchor, fps, note }]. Until a piece lands, every module draws
   its own simple PLACEHOLDER; the loader re-reads the manifests every 15 s, so the artists' art swaps in by itself as it lands.
   RK.ART.get(group, name)    -> the entry with exactly that name (loaded), or null
   RK.ART.find(group, words)  -> the first manifest entry whose name contains every word (case-insensitive), with .img loaded, or null
   RK.ART.frame(e, i)         -> [sx, sy, sw, sh] of frame i in its sheet
   RK.ART.draw(g, e, i, x, y, k, o)   draws frame i with its anchor at (x, y), k = scale (o.flip, o.alpha)
   RK.ART.status()            -> { busts: n, seals: n, creatures: n, world: n } pieces loaded (for the HUD and the notes) */
(function () {
  'use strict';
  var RK = window.RK;
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var BASE = new URL('../../../revealkit-art/', SRC).href;
  var GROUPS = ['busts', 'seals', 'creatures', 'world'], DATA = {}, IMGS = {};
  GROUPS.forEach(function (g) { DATA[g] = []; });
  function load(g) {
    return fetch(BASE + g + '/manifest.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (list) {
      if (!Array.isArray(list)) list = list.pieces || list.items || [];
      list.forEach(function (e) {
        var key = g + '/' + e.file; if (!IMGS[key]) { var im = new Image(); im.src = BASE + g + '/' + e.file; IMGS[key] = im; }
        e.img = IMGS[key]; e.group = g;
      });
      DATA[g] = list;
      return Promise.all(list.map(function (e) { return e.img.complete ? 0 : new Promise(function (r) { e.img.addEventListener('load', r); e.img.addEventListener('error', r); }); }));
    }).catch(function () { /* not there yet: placeholders */ });
  }
  function poll() { return Promise.all(GROUPS.map(load)); }
  var ready = poll();
  setInterval(poll, 15000);
  function find(group, words) {
    var L = DATA[group] || []; words = words.map(function (w) { return w.toLowerCase(); });
    for (var i = 0; i < L.length; i++) { var n = String(L[i].name).toLowerCase(); if (words.every(function (w) { return n.indexOf(w) >= 0; }) && L[i].img && L[i].img.complete && L[i].img.naturalWidth) return L[i]; }
    return null;
  }
  function frame(e, i) { var fw = e.frameW || e.img.naturalWidth, fh = e.frameH || e.img.naturalHeight, n = e.frames || 1; i = ((i % n) + n) % n; return [((e.col || 0) + i) * fw, (e.row || 0) * fh, fw, fh]; }
  /* exact name */
  function get(group, name) { var L = DATA[group] || []; for (var i = 0; i < L.length; i++) if (L[i].name === name && L[i].img && L[i].img.complete && L[i].img.naturalWidth) return L[i]; return null; }
  function draw(g, e, i, x, y, k, o) {
    o = o || {}; var f = frame(e, i), an = e.anchor || [f[2] / 2, f[3]]; k = k || 1;
    g.save(); g.imageSmoothingEnabled = false; if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    if (o.flip) { g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); g.drawImage(e.img, f[0], f[1], f[2], f[3], -Math.round(an[0] * k), -Math.round(an[1] * k), f[2] * k, f[3] * k); }
    else g.drawImage(e.img, f[0], f[1], f[2], f[3], Math.round(x - an[0] * k), Math.round(y - an[1] * k), f[2] * k, f[3] * k);
    g.restore();
  }
  function status() { var o = {}; GROUPS.forEach(function (g) { o[g] = (DATA[g] || []).filter(function (e) { return e.img && e.img.naturalWidth; }).length; }); return o; }
  RK.ART = { get: get, ready: ready, poll: poll, find: find, frame: frame, draw: draw, status: status, DATA: DATA };
})();
