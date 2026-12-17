/* THE PAGE'S FRAME IN PIXEL ART (owner, 2026-12-14: "tons of variations on the general look like the bottom bar").
   Buttons and plates are small pixel pictures stretched as nine-slice frames (Roblox: ImageLabel, ScaleType Slice, ResampleMode Pixelated),
   the dock is a tiled wood picture. A look is a set of class names on #stage: ?ui=px+pf+dock in the address picks one; UI.DEFAULT is the chosen one. */
(function () {
  'use strict';
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // a 16 x 16 frame: stepped corners, a dark line, an optional trim line, a light top edge, a darker lip at the bottom (the button's thickness)
  function frame(o) {
    var n = 16, c = cv(n, n), x = c.getContext('2d'), ring = [], X, Y, i, lip = o.lip === undefined ? 2 : o.lip;
    function inside(a, b) { return a >= 0 && b >= 0 && a < n && b < n && Math.min(a, n - 1 - a) + Math.min(b, n - 1 - b) >= 2; }
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) ring[Y * n + X] = inside(X, Y) ? 99 : -1;
    for (i = 0; i < 3; i++) for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) if (ring[Y * n + X] === 99 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var a = X + d[0], b = Y + d[1]; return !inside(a, b) ? i === 0 : ring[b * n + a] === i - 1; })) ring[Y * n + X] = i;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var r = ring[Y * n + X]; if (r < 0) continue; var t = o.trim ? 2 : 1;
      x.fillStyle = r === 0 ? o.line : (o.trim && r === 1) ? o.trim : (Y === t) ? o.hi : (Y >= n - t - lip) ? o.lo : o.face; x.fillRect(X, Y, 1, 1); }
    return 'url(' + c.toDataURL() + ')';
  }
  function hsh(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  // the dock: planks seen from the front, 320 x 46 art pixels
  function wood(dark, rope) {
    var w = 320, h = 46, c = cv(w, h), x = c.getContext('2d'), X, Y, p;
    for (p = 0; p < 4; p++) { var y0 = 3 + p * 11, base = ['#8A5A30', '#7C4F29', '#86562E', '#744A26'][p];
      x.fillStyle = base; x.fillRect(0, y0, w, 11); x.fillStyle = '#A8733E'; x.fillRect(0, y0, w, 1); x.fillStyle = '#4A2C14'; x.fillRect(0, y0 + 10, w, 1);
      for (X = 0; X < w; X++) { if (hsh(X, p) > .9) { x.fillStyle = '#6A4222'; x.fillRect(X, y0 + 2 + Math.floor(hsh(X, p + 9) * 7), 3 + Math.floor(hsh(X, p + 5) * 9), 1); } }
      for (X = Math.floor(hsh(p, 77) * 60); X < w; X += 70 + Math.floor(hsh(X, p + 3) * 30)) { x.fillStyle = '#4A2C14'; x.fillRect(X, y0, 1, 11); x.fillStyle = '#2A1808'; x.fillRect(X + 3, y0 + 3, 2, 2); x.fillRect(X - 4, y0 + 3, 2, 2); } }
    x.fillStyle = '#C08A4C'; x.fillRect(0, 0, w, 2); x.fillStyle = '#5A3618'; x.fillRect(0, 2, w, 1); if (rope) for (X = 0; X < w; X++) { x.fillStyle = (X % 4 < 2) ? '#E8D2A0' : '#B89860'; x.fillRect(X, 1, 1, 2); x.fillStyle = '#6A5430'; x.fillRect(X, 3, 1, 1); if (X % 4 === 0) { x.fillStyle = '#8A7040'; x.fillRect(X, 1, 1, 1); } }
    if (dark) { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8E7C8E'; x.fillRect(0, 0, w, h); }
    return 'url(' + c.toDataURL() + ')';
  }
  function snow() { var w = 320, c = cv(w, 5), x = c.getContext('2d'), X; for (X = 0; X < w; X++) { var t = 1 + Math.round(hsh(Math.floor(X / 5), 3) * 1.4), d = hsh(Math.floor(X / 9), 8) > .7 ? 1 : 0; x.fillStyle = '#F4FAFF'; x.fillRect(X, 2 - t + 1, 1, t + 1 + d); x.fillStyle = '#B8D0EA'; x.fillRect(X, 3 + d, 1, 1); }
    return 'url(' + c.toDataURL() + ')';
  }
  var V = {
    '--f-plate': frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }),
    '--f-dark': frame({ line: '#05070F', hi: '#24336A', face: '#131C40', lo: '#0A1024' }),
    '--f-sign': frame({ line: '#2A1808', trim: '#C08A4C', hi: '#A8733E', face: '#7C4F29', lo: '#5A3618' }),
    '--f-cast': frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }),
    '--f-off': frame({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 3 }),
    '--f-hook': frame({ line: '#06381A', trim: '#FFFFFF', hi: '#D8FFE2', face: '#4BE07A', lo: '#18A84C', lip: 3 }),
    '--f-buy': frame({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }),
    '--f-red': frame({ line: '#3A0612', trim: '#FFFFFF', hi: '#FF8AA4', face: '#FF3C6E', lo: '#B81A44', lip: 3 }),
    '--wood': wood(), '--wood-dark': wood(1), '--wood-rope': wood(0, 1), '--wood-dark-rope': wood(1, 1), '--snow': snow()
  };
  var st = document.documentElement.style; Object.keys(V).forEach(function (k) { st.setProperty(k, V[k]); });
  var UI = window.UI = { DEFAULT: 'px pf dock rope hero', frame: frame };
  UI.set = function (names) { var s = document.getElementById('stage'); s.className = s.className.replace(/\bui-\S+/g, '').trim(); names.split(/[ +,]+/).forEach(function (n) { if (n && n !== 'navy') s.classList.add('ui-' + n); }); UI.now = names; };
  var m = /[?&]ui=([^&]*)/.exec(location.search); UI.set(m ? decodeURIComponent(m[1]) : UI.DEFAULT);
})();
