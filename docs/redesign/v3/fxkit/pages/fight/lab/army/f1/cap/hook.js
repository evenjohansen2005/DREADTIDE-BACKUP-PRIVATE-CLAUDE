/* f1 capture hook (injected by cap.js with addInitScript ONLY; no game file is changed): with ?wpn=spyglass the real game's m4 adapter
   draws whatever M4.raster/M4.silW return for 'spyglass*'. We return the w1 WHALER'S HARPOON sprite (art/harpoon.png) instead, rotated natively
   (nearest, hard alpha) about its grip, and rename the item, so the real game shows the new weapon in the captain's hand and on the WEAPON card. */
(function () {
  var SRC = window.__HARPOON_SRC, SC = window.__HARPOON_SCALE || 1, GX = 11, GY = 57, img = new Image(), ok = false; img.onload = function () { ok = true; }; img.src = SRC;
  var CACHE = {};
  function mk(def, ang, flip, col) {
    var k = (def.k || 1.35) / 1.35 * SC; if (/_card/.test(def.id)) k = (def.k || 1.35) / 1.35 * SC;
    var key = def.id + '|' + Math.round(ang) + '|' + (flip ? 1 : 0) + '|' + (col || '') + '|' + k.toFixed(3); if (CACHE[key]) return CACHE[key];
    var w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
    var src = document.createElement('canvas'); src.width = w; src.height = h; var sg = src.getContext('2d'); sg.imageSmoothingEnabled = false; if (ok) sg.drawImage(img, 0, 0, w, h);
    var gx = GX * k, gy = GY * k, rad = Math.ceil(Math.hypot(Math.max(gx, w - gx), Math.max(gy, h - gy))) + 2, S = rad * 2 + 1;
    var c = document.createElement('canvas'); c.width = S; c.height = S; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.translate(rad + 0.5, rad + 0.5); if (flip) g.scale(-1, 1); g.rotate(ang * Math.PI / 180); g.drawImage(src, Math.round(-gx), Math.round(-gy));
    var id = g.getImageData(0, 0, S, S), d = id.data; for (var i = 3; i < d.length; i += 4) d[i] = d[i] >= 128 ? 255 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(id, 0, 0);
    if (col) { g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, S, S); }
    return (CACHE[key] = { c: c, ox: rad, oy: rad, S: S, mid: null, prims: [] });
  }
  function hookM4(m) {
    var rs, ss, it, wp;
    Object.defineProperty(m, 'weapon', { configurable: true, get: function () { return wp; }, set: function (f) { wp = function (meta) { if (meta && meta.id === 'spyglass') meta.name = "WHALER'S HARPOON"; return f.apply(this, arguments); }; } });
    Object.defineProperty(m, 'raster', { configurable: true, get: function () { return rs; }, set: function (f) { rs = function (def, ang, s, fr, flip) { if (def && /^spyglass/.test(def.id)) return mk(def, ang, flip); return f.apply(this, arguments); }; } });
    Object.defineProperty(m, 'silW', { configurable: true, get: function () { return ss; }, set: function (f) { ss = function (def, ang, s, fr, flip, col) { if (def && /^spyglass/.test(def.id)) return mk(def, ang, flip, col); return f.apply(this, arguments); }; } });
    Object.defineProperty(m, 'item', { configurable: true, get: function () { return it; }, set: function (f) { it = function (meta) { if (meta && meta.id === 'spyglass') { meta.name = "WHALER'S HARPOON"; meta.len = 55; } return f.apply(this, arguments); }; } });
  }
  var M; Object.defineProperty(window, 'M4', { configurable: true, get: function () { return M; }, set: function (v) { M = v; hookM4(v); } });
})();
