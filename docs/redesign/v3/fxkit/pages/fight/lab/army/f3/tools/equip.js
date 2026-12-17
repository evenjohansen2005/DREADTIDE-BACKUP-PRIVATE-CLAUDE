/* equip.js (f3): injected into the REAL game page at capture time only (no game file is edited). The captain is given the THE GREAT WAVE
   (army/f3/art/greatwave.png, w1's CALAMITY weapon) through the game's own ?wpn adapter (slice2/wpn.js): name, card picture and the held raster
   are swapped; grip, pose, swing and smear stay the game's. */
(function () {
  var IMG = new Image(); IMG.src = '/fxkit/pages/fight/lab/army/f3/art/greatwave.png'; var GX = 12, GY = 53, TILT = -18, CACHE = {};
  function rot(ang, flip, col) {
    var key = Math.round(ang * 4) + (flip ? 'f' : '') + (col || ''); if (CACHE[key]) return CACHE[key];
    var S = 160, c = document.createElement('canvas'); c.width = S; c.height = S; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.translate(S / 2, S / 2); g.rotate((ang + (flip ? -TILT : TILT)) * Math.PI / 180); if (flip) g.scale(-1, 1); g.drawImage(IMG, -GX, -GY);
    if (col) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, S, S); }
    /* re-threshold alpha so the rotated sprite stays hard-edged */
    var d = g.getImageData(0, 0, S, S), a = d.data; for (var i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0);
    var mid = new Int32Array(S * S); for (var j = 0; j < S * S; j++) mid[j] = a[j * 4 + 3] ? 0 : -1;
    return (CACHE[key] = { c: c, ox: S / 2, oy: S / 2, S: S, mid: mid, prims: [{}] });
  }
  function ours(def) { return def && def.id && String(def.id).indexOf('starforge') === 0 && IMG.complete && IMG.width; }
  function patchM4() { var M4 = window.M4; if (!M4 || M4.__f3) return; M4.__f3 = 1; var r0 = M4.raster, s0 = M4.silW;
    M4.raster = function (def, ang, a, b, flip) { return ours(def) ? rot(ang, flip) : r0.apply(this, arguments); };
    M4.silW = function (def, ang, a, b, flip, col) { return ours(def) ? rot(ang, flip, col || '#FFFFFF') : s0.apply(this, arguments); }; }
  function card() { var cv = document.createElement('canvas'); cv.width = 140; cv.height = 72; var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    /* the card picture: THE GREAT WAVE at 2 px per art px across a CALAMITY band (navy, teal light, foam sparks), bright enough to read at a glance */
    g.fillStyle = '#05070F'; g.fillRect(0, 0, 140, 72); var bands = ['#0B1026', '#0E2A44', '#12506A', '#16808A', '#12506A', '#0E2A44', '#0B1026'];
    for (var i = 0; i < 52; i++) { g.fillStyle = bands[Math.min(6, Math.floor(i / 52 * 7))]; g.fillRect(0, 10 + i, 140, 1); }
    g.fillStyle = '#19D3C5'; g.fillRect(0, 10, 140, 1); g.fillRect(0, 61, 140, 1);
    g.fillStyle = '#E8FFF9'; [[12, 20], [30, 50], [118, 18], [128, 47], [96, 56], [52, 16]].forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); });
    g.save(); g.translate(72, 38); g.rotate(68 * Math.PI / 180); g.scale(2, 2); g.drawImage(IMG, -15, -29); g.restore(); return cv; }
  var w0; Object.defineProperty(window, 'WPN', { configurable: true, get: function () { return w0; }, set: function (w) { w0 = w; if (!w) return; patchM4();
    w.name = 'THE GREAT WAVE'; w.word = 'WAVE'; w.rarity = 'calamity'; w.col = '#19D3C5';
    var warm0 = w.warm; w.warm = function (done) { var r = warm0.apply(this, arguments); function setPic() { if (!IMG.complete) return setTimeout(setPic, 30); var cv = card(); w.picCanvas = cv; w.pic = cv.toDataURL(); var im = new Image(); im.src = w.pic; w.img = im; } setPic(); return r; }; } });
})();
