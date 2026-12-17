/* REVEALKIT / ART: one loader per shared art group (fight/lab/revealkit-art/<busts|seals|creatures|world>/manifest.json, brief 138).
   D1 THE BLUEPRINT, brief 140. The directors never draw these themselves except as PLACEHOLDERS: every caller asks
   RK.ART.frame(group, name, i) and gets null until the artists' piece exists; then it gets { img, sx, sy, w, h, ax, ay, n, fps }.
   RK.ART.load(base) -> Promise (missing folders/manifests are fine: the placeholders stay);  RK.ART.has(group, name);  RK.ART.list(group)
   RK.ART.used() -> which names were asked for and which were found (for the report). */
(function () {
  'use strict';
  var RK = window.RK, A = RK.ART = {};
  var GROUPS = ['busts', 'seals', 'creatures', 'world'], M = {}, IMG = {}, asked = {};
  A.load = function (base) {
    return Promise.all(GROUPS.map(function (gname) {
      return fetch(base + gname + '/manifest.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (list) {
        M[gname] = {}; var ps = [];
        (Array.isArray(list) ? list : (list.pieces || [])).forEach(function (p) {
          M[gname][p.name] = p; var f = base + gname + '/' + p.file;
          if (!IMG[f]) ps.push(new Promise(function (ok) { var im = new Image(); im.onload = function () { IMG[f] = im; ok(); }; im.onerror = function () { ok(); }; im.src = f; }));
          p._f = f;
        });
        return Promise.all(ps);
      }).catch(function () { M[gname] = M[gname] || {}; });
    }));
  };
  A.frame = function (gname, name, i) {
    var key = gname + '/' + name; asked[key] = asked[key] || false;
    var p = M[gname] && M[gname][name]; if (!p) return null; var im = IMG[p._f]; if (!im) return null;
    asked[key] = true; var n = p.frames || 1, k = ((i || 0) % n + n) % n, w = p.frameW || im.width, h = p.frameH || im.height, row = p.row || 0;
    return { img: im, sx: (p.col !== undefined ? p.col : p.startFrame || p.col0 || 0) * w + k * w, sy: row * h, w: w, h: h, ax: p.anchor ? p.anchor[0] : w / 2, ay: p.anchor ? p.anchor[1] : h, n: n, fps: p.fps || 0, p: p };
  };
  /* a whole-frame image (world layers): the frame as its own canvas, cached, for drawing at 2x like the deck layers */
  var FC = {};
  A.canvas = function (gname, name, i) { var f = A.frame(gname, name, i); if (!f) return null; var key = gname + name + '|' + f.sx + ',' + f.sy; if (FC[key]) return FC[key]; var c = document.createElement('canvas'); c.width = f.w; c.height = f.h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f.img, f.sx, f.sy, f.w, f.h, 0, 0, f.w, f.h); return (FC[key] = c); };
  A.has = function (gname, name) { return !!(M[gname] && M[gname][name] && IMG[M[gname][name]._f]); };
  A.list = function (gname) { return Object.keys(M[gname] || {}); };
  A.used = function () { return JSON.parse(JSON.stringify(asked)); };
  /* draw a frame with its anchor at (x, y), k screen px per art px */
  A.draw = function (g, f, x, y, k, flip) {
    if (!f) return false; k = k || 2; g.save(); g.imageSmoothingEnabled = false;
    if (flip) { g.translate(Math.round(x), 0); g.scale(-1, 1); x = 0; }
    g.drawImage(f.img, f.sx, f.sy, f.w, f.h, Math.round(x - f.ax * k), Math.round(y - f.ay * k), f.w * k, f.h * k); g.restore(); return true;
  };
})();
