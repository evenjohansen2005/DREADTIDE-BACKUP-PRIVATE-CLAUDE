/* SECRETS: one hidden thing in each of the ten zones. It stands in plain sight, nothing says it can be tapped; a small tell every few seconds gives it away.
   Tapped (while the hook is in its zone: the caller decides that), it plays a show of about 1.2 s and stays FOUND for ever.
   0 SHALLOWS   a ship's lantern hangs under the pier. Two eyes open in its dark glass.          found: lit, the octopus that lives in it sits on top
   1 REEF       a big clam on the rock opens a crack: warm light, an eye.                       found: open, a furnished room inside, the pearl asleep in bed
   2 OPEN BLUE  an old sea mine on a chain, a grin painted on it; its fuse spits a spark.       found: no bang: a party hat, a paper blower, confetti
   3 TWILIGHT   one of the jellyfish has a pull cord with a brass knob; its bulb flickers.      found: a lit lamp, small fish round it like moths
   4 THE WRECK  a corked bottle with a ship in a storm inside; lightning flashes in it.         found: the sun is out in the bottle
   5 THE ABYSS  a drinks machine on a chain above the giant stone fingers; its light stutters.  found: lit, one can sold (an arm from below took it)
   6 THE TRENCH a small anglerfish reads a book by its own lamp and turns a page.               found: it said SHH, got a monocle, a pile of books
   7 THE VENTS  a skeleton has a bath in a pool of lava on a chimney; it sips its drink.        found: sunglasses, a rubber duck in the lava
   8 GRAVEYARD  a skeleton in a straw hat sits on the tip of a rib and fishes UPWARD.           found: he caught a small rowing boat; it still rows
   9 THE VOID   a cow floats among the stars at the bottom of the sea, chews, and says MOO.     found: a glass helmet, a milk bottle in orbit
   Use: SECRETS.draw(x, t, env)   SECRETS.tap(px, py, env) -> zone or -1   SECRETS.list
   env = { sy(wy), ZY, W, H, glow(x, px, py, size, color, alpha), hookX, hookY, found: { zone: timeFoundMs }, now }
   1 art pixel = 4 screen pixels. A secret is fixed to a WORLD point on the 4 px grid and follows the camera pixel by pixel, like the scenery. All drawing is fillRect. */
(function () {
  'use strict';
  function hs(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function L(a, b, k) { return a + (b - a) * k; }
  /* the tell: 0 most of the time; once every `per` ms it rises to 1 and falls again over `dur` ms */
  function pulse(t, per, dur, off) { var c = ((t + (off || 0)) % per + per) % per; return c < dur ? Math.sin(c / dur * Math.PI) : 0; }
  function phase(t, per, dur, off) { var c = ((t + (off || 0)) % per + per) % per; return c < dur ? c / dur : -1; }      /* 0..1 inside the window, -1 outside */
  var FONT = { Z: '111001010100111', M: '101111111101101', O: '111101101101111', S: '111100111001111', H: '101101111101101', '!': '010010010000010' };
  /* a pen whose origin is a screen point; all its arguments are ART pixels (rounded, so everything stays on the 4 px grid of its origin) */
  function pen(x, ox, oy, env) { ox = Math.round(ox); oy = Math.round(oy);
    var p = function (c, ax, ay, aw, ah) { x.fillStyle = c; x.fillRect(ox + Math.round(ax) * 4, oy + Math.round(ay) * 4, Math.round(aw === undefined ? 1 : aw) * 4, Math.round(ah === undefined ? 1 : ah) * 4); };
    p.x = x;
    p.a = function (v) { x.globalAlpha = cl(v); };
    p.ell = function (c, cx, cy, rx, ry) { for (var j = -ry; j <= ry; j++) { var hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - j * j / ((ry + .5) * (ry + .5))))); p(c, cx - hw, cy + j, hw * 2 + 1, 1); } };
    p.glow = function (ax, ay, size, col, a) { if (a > 0 && env.glow) env.glow(x, ox + ax * 4 + 2, oy + ay * 4 + 2, size, col, Math.min(1, a)); };
    p.txt = function (c, s, ax, ay) { for (var i = 0; i < s.length; i++) { var f = FONT[s[i]]; if (f) for (var k = 0; k < 15; k++) if (f[k] === '1') p(c, ax + i * 4 + k % 3, ay + Math.floor(k / 3)); } };
    p.line = function (c, x0, y0, x1, y1) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), k; for (k = 0; k <= n; k++) p(c, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); };
    return p; }
  function bubbles(p, t, n, ax, ay, rise, spread, per, col) { for (var i = 0; i < n; i++) { var b = ((t / per + i / n) % 1 + 1) % 1; p.a(1 - b); p(col || '#DFFBFF', ax + Math.sin(b * 7 + i * 2) * spread, ay - b * rise, 1, 1); } p.a(1); }
  function chain(p, ax, y0, y1, c0, c1) { for (var i = 0; y0 + i * 2 < y1; i++) p(i % 2 ? c1 : c0, ax + (i % 2 ? 0 : -1), y0 + i * 2, i % 2 ? 1 : 3, 2); }
  function burst(p, ph, ms, ax, ay, r, c0, c1) { if (ph < 0 || ph >= ms) return; var k = ph / ms, i; for (i = 0; i < 10; i++) { p.a(1 - k); p(i % 2 ? c0 : c1, ax + Math.cos(i * .63) * k * r, ay + Math.sin(i * .63) * k * r * .7, 1, 1); } p.a(1); }
  /* every f(p, t, ph, e): p = pen at the secret's middle; ph = -1 not found, else ms since it was found; e = { dx, dy: unit vector to the hook } */

  // ---------- 0 SHALLOWS: somebody lives in the lamp ----------
  function lamp(p, t, ph, e) {
    var sw = Math.round(Math.sin(t / 1100) * 1.4), i, lit = ph < 0 ? 0 : cl((ph - 300) / 200), tl = ph < 0 ? pulse(t, 4700, 1500) : 0, X, out = ph < 0 ? 0 : cl((ph - 450) / 550), O = '#FF6A9E', O2 = '#C83A72', M0 = '#1A2430', M1 = '#3E4E62', M2 = '#7A92AC', ex = e.dx > .25 ? 1 : 0, ey = e.dy > .25 ? 1 : 0;
    for (i = -25; i < -11; i++) p(i % 2 ? '#C89A5A' : '#8A6232', Math.round(sw * (i + 25) / 14), i, 1, 1);      /* the rope, up to the water line */
    X = sw; if (lit) p.glow(X, 0, 320 + Math.sin(t / 130) * 14 + (ph < 1200 ? (1 - ph / 1200) * 300 : 0), '#FFD24A', .9 * lit);
    p(M0, X - 1, -12, 3, 1); p(M0, X - 3, -11, 7, 1); p(M1, X - 5, -10, 11, 2); p(M2, X - 5, -10, 11, 1); p(M0, X - 7, -8, 15, 1);
    p(lit ? '#FFE9A0' : '#0C5468', X - 6, -7, 13, 13); p(lit ? '#FFF8D8' : '#1A7A8C', X - 5, -7, 2, 13); if (!lit) p('#0A4050', X + 3, -7, 3, 13);
    if (!lit) { /* the tenant, folded up in the dark; at the tell two eyes open and look at the hook */
      var up = tl > .25 ? 1 : 0; p('#7A2E56', X - 4, 2 - up, 9, 4 + up); p('#9A3E6C', X - 4, 2 - up, 8, 1); p('#7A2E56', X - 5, 5, 11, 1);
      if (up) { p('#FFFFFF', X - 4, 2, 3, 2); p('#FFFFFF', X + 2, 2, 3, 2); p('#12060A', X - 3 + ex, 2 + ey, 1, 1); p('#12060A', X + 3 + ex, 2 + ey, 1, 1); if (tl > .8) p.glow(X, 3, 80, '#FFFFFF', .35); } else { p('#4A1A36', X - 4, 3, 3, 1); p('#4A1A36', X + 2, 3, 3, 1); } }
    p(M0, X - 7, -7, 1, 13); p(M0, X + 7, -7, 1, 13); p(M0, X, -7, 1, 13); p(M0, X - 6, -1, 13, 1);      /* the bars */
    p(M1, X - 7, 6, 15, 2); p(M2, X - 7, 6, 15, 1); p(M0, X - 5, 8, 11, 1); p(M0, X - 2, 9, 5, 1);
    if (!lit) { p('#2E9E6E', X - 7, 7, 2, 1); p('#2E9E6E', X - 6, 8, 1, 2 + Math.round(Math.sin(t / 700))); p('#2E9E6E', X + 5, 8, 1, 2); p('#E8F4F0', X + 4, -10, 2, 1); p('#E8F4F0', X - 6, 6, 1, 1); }      /* weed and barnacles: it has hung here a long time */
    if (ph >= 0 && ph < 320) { p(O, X - 3, 2, 2, 2); p(O, X - 1, 0 - Math.round(ph / 160), 1, 3); p('#FFF6A8', X - 1 + (Math.floor(ph / 50) % 2), -2 - Math.round(ph / 160), 1, 1); }      /* an arm reaches for the wick */
    burst(p, ph - 300, 500, X, 0, 16, '#FFF6A8', '#FFB02A');
    if (lit) { var fl = Math.floor(t / 110) % 3; p('#FF8A1E', X - 2, 1, 4, 4); p('#FFD24A', X - 1 + (fl === 1 ? 1 : 0), -2 - (fl === 2 ? 1 : 0), 2, 4); p('#FFFFFF', X, 2, 1, 2);
      for (i = 0; i < 3; i++) { var a = t / (700 + i * 160) + i * 2.1, fx = X + Math.cos(a) * (12 + i * 2), fy = 1 + Math.sin(a) * 6 + Math.sin(a * 2.3) * 2, d = Math.sin(a) > 0 ? -1 : 1; p('#0A3A56', fx, fy, 2, 1); p('#0A3A56', fx - d, fy - (Math.floor(t / 160) % 2), 1, 1); } }      /* small fish come to the light like moths */
    if (out > 0) { /* found: the octopus sits on the cap and holds the rope */ var hy = -10 - Math.round(out * 7), wv = Math.round(pulse(t, 3600, 1200) * Math.sin(t / 110) * 1.5);
      p(O2, X - 3, hy, 7, 6); p(O, X - 3, hy, 6, 5); p(O, X - 2, hy - 1, 5, 1); p('#FFFFFF', X - 2, hy + 1, 2, 2); p('#FFFFFF', X + 1, hy + 1, 2, 2); p('#12060A', X - 2 + ex, hy + 2, 1, 1); p('#12060A', X + 1 + ex, hy + 2, 1, 1);
      if (out >= 1) { p(O, X - 5, hy + 5, 3, 2); p(O, X - 6, hy + 7, 1, 2); p(O, X + 3, hy + 5, 3, 2); p(O, X + 5, hy + 7, 1, 2); p(O2, X - 1, hy + 6, 1, 1); p(O2, X + 1, hy + 6, 1, 1); p(O, X + 4, hy + 1, 2, 1); p(O, X + 6, hy - wv, 1, 2); p(O, X + 7, hy - 2 - wv, 1, 2); } }
  }

  // ---------- 1 REEF: the clam with a room inside ----------
  function clam(p, t, ph, e) {
    var tl = ph < 0 ? pulse(t, 5600, 1400) : 0, op = ph < 0 ? Math.round(tl * 2.4) : Math.round(L(0, 12, cl(ph / 500)) + (ph > 500 && ph < 900 ? Math.sin((ph - 500) / 400 * Math.PI) * 2 : 0)), i, S0 = '#7A3A8A', S1 = '#C86AC0', S2 = '#FFB0E8';
    function shell(Y, top) { for (i = 0; i < 7; i++) { var w = [10, 16, 20, 22, 24, 24, 24][top ? i : 6 - i]; p(i === (top ? 0 : 6) ? (top ? S2 : S0) : S1, -w / 2, Y + i, w, 1); }
      for (i = -4; i <= 4; i++) { var xx = i * 2.6; p(top ? S2 : S0, xx, Y + (top ? 1 + Math.abs(i) * .7 : 0), 1, top ? 6 - Math.abs(i) * .7 : 5 - Math.abs(i) * .6); } if (top) { p(S0, -12, Y + 6, 24, 1); for (i = -5; i <= 5; i++) p(S1, i * 2.2, Y + 7, 1, 1); } else p(S2, -12, Y, 24, 1); }
    if (op > 0) { p.glow(0, 0, 150 + op * 26 + (ph >= 0 && ph < 1200 ? (1 - ph / 1200) * 260 : 0), '#FFD890', ph < 0 ? .7 * tl : .9); p('#3A1630', -11, 1 - op, 22, op + 1);
      if (op > 5) { p('#FFE2A8', -10, 2 - op, 20, op - 1); p('#F0C078', -10, 2 - op, 20, 1); p('#E89AB8', -10, -1, 20, 2);
        p('#5A8AD8', 3, -6, 6, 3); p('#FFFFFF', 3, -6, 2, 3); p('#8A5A2A', 2, -3, 8, 1); p('#8A5A2A', 2, -3, 1, 2); p('#8A5A2A', 9, -3, 1, 2);      /* a bed with a blue blanket */
        p('#FFFFFF', 4, -8, 3, 2); p('#12060A', 5, -7, 1, 1);      /* the pearl sleeps in it */
        p('#8A5A2A', -7, -4, 1, 3); p('#FF8A1E', -8, -6, 3, 2); p('#FFF6A8', -7, -5 - (Math.floor(t / 300) % 2 ? 0 : 0), 1, 1);      /* a lamp */
        p('#8A5A2A', -3, -9, 4, 4); p('#6ED8F0', -2, -8, 2, 2);      /* a picture of the sea */
        if (ph > 900) { var z = (t / 1400) % 1; p.a(1 - z); p.txt('#5A3A6E', 'Z', 7 + z * 3, -14 - z * 6); p.a(1); } }
      else { p('#FFE2A8', -9, 1 - op, 18, op); p('#FFFFFF', -2, 1 - op, 3, Math.min(2, op)); if (op > 1) p('#12060A', -1 + (e.dx > 0 ? 1 : 0), 0, 1, 1); } }
    shell(-7 - op, true); shell(1, false); p('#4A1E5A', -12, 8, 24, 1);
    burst(p, ph, 700, 0, -8, 22, '#FFF6C8', '#FFFFFF');
  }

  // ---------- 2 OPEN BLUE: the mine that wants a party ----------
  function mine(p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1400) * 1.5), Y = bob, i, tl = ph < 0 ? phase(t, 4600, 800) : -1, I0 = '#1E2E3E', I1 = '#3E566E', I2 = '#7A9AB4', k = ph < 0 ? -1 : cl(ph / 1200), CO = ['#FF5A78', '#FFD24A', '#6EF0C8', '#7AA8FF', '#FFFFFF'], ex = Math.round(e.dx), ey = Math.round(e.dy * .6);
    for (i = 0; i < 24; i++) { p.a(i < 12 ? 1 : 1 - (i - 12) / 12); p(i % 2 ? I1 : I0, (i % 2 ? 0 : -1) + Math.sin(t / 1400 + i * .2) * (i / 16), Y + 10 + i * 2, i % 2 ? 1 : 3, 2); } p.a(1);      /* the chain goes down into the blue */
    for (i = 0; i < 8; i++) { var a = i / 8 * 6.283 + .4; p(I0, Math.cos(a) * 11 - 1, Y + Math.sin(a) * 11 - 1, 3, 3); p(I2, Math.cos(a) * 11 - 1, Y + Math.sin(a) * 11 - 1, 2, 1); }      /* the horns */
    p.ell(I0, 0, Y, 10, 10); p.ell(I1, -1, Y - 1, 9, 9); p.ell(I2, -4, Y - 5, 2, 2); p('#B03A2A', 5, Y + 5, 2, 2); p('#B03A2A', -7, Y + 2, 1, 2); p('#2E8E6E', 6, Y - 6, 2, 1);      /* iron, rust, a bit of weed */
    p('#FFFFFF', -5, Y - 3, 3, 3); p('#FFFFFF', 2, Y - 3, 3, 3); p('#12060A', -4 + ex, Y - 2 + ey, 1, 1); p('#12060A', 3 + ex, Y - 2 + ey, 1, 1);      /* painted eyes; they follow the hook all the same */
    p('#FFFFFF', -6, Y + 3, 12, 3); p('#B01E3C', -6, Y + 2, 12, 1); p('#B01E3C', -6, Y + 6, 12, 1); for (i = 0; i < 6; i++) p('#12060A', -6 + i * 2 + 1, Y + 3 + (i % 2 ? 0 : 2), 1, 1);      /* the painted grin */
    if (ph < 0 || ph < 300) { var burn = ph < 0 ? 0 : Math.round(ph / 300 * 4); if (burn < 3) p('#8A6232', 0, Y - 13, 1, 3 - burn); if (burn < 1) p('#8A6232', 1, Y - 15, 1, 2);
      if (tl >= 0 || ph >= 0) { var f = Math.floor((tl >= 0 ? tl : ph / 300) * 8) % 2, fy = Y - 17 + burn; p('#FFF6A8', 1 + f, fy, 1, 1); p('#FFB02A', f * 2, fy + 1 - f, 1, 1); p('#FFFFFF', 2 - f, fy - 1 + f, 1, 1); p.glow(1, fy + 1, 90, '#FFD24A', .9); } }      /* the fuse spits a spark; tapped, it burns down */
    if (ph >= 300) { /* no bang: a party */ var kk = cl((ph - 300) / 900), toot = ph < 1500 ? cl((ph - 400) / 300) * (ph > 1100 ? cl((1500 - ph) / 300) : 1) : pulse(t, 4200, 1100), n = Math.round(toot * 9), hop = ph < 700 ? Math.round(Math.sin((ph - 300) / 400 * Math.PI) * 4) : 0;
      if (ph < 800) p.glow(0, Y - 8, 420, '#FFFFFF', 1 - (ph - 300) / 500);
      p('#FF5A78', -3, Y - 13 - hop, 7, 3); p('#FFD24A', -2, Y - 16 - hop, 5, 3); p('#FF5A78', -1, Y - 19 - hop, 3, 3); p('#FFFFFF', 0, Y - 21 - hop, 1, 2); p('#FFD24A', -3, Y - 11 - hop, 7, 1);      /* a party hat */
      for (i = 0; i < n; i++) p(i % 2 ? '#FFD24A' : '#FF5A78', -7 - i, Y + 4 - (i > 5 ? i - 5 : 0), 1, 2); if (n) p('#FFFFFF', -7 - n, Y + 3 - (n > 5 ? n - 5 : 0), 1, 3);      /* a paper blower rolls out of the grin */
      for (i = 0; i < 28; i++) { var a2 = hs(i, 1) * 6.283, d = kk * (16 + hs(i, 2) * 26), fall = kk < 1 ? kk * kk * 6 : 6 + (((t / 9000 + hs(i, 3)) % 1) * 34 - 12); p.a(kk < 1 ? 1 : .85); p(CO[i % 5], Math.cos(a2) * d + Math.sin(t / 700 + i) * 2, Y - 8 + Math.sin(a2) * d * .7 + fall, 1, (i % 3) ? 1 : 2); } p.a(1); }      /* confetti that never quite lands */
  }

  // ---------- 3 TWILIGHT: the jellyfish with a switch ----------
  function jelly(p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1600) * 2), Y = bob, i, j, tl = ph < 0 ? phase(t, 4800, 700) : -1, fl = tl >= 0 && (Math.floor(tl * 7) % 2 === 0), on = ph >= 0 && ph > 420, pull = ph >= 0 && ph < 420 ? Math.round(Math.sin(ph / 420 * Math.PI) * 4) : 0, lit = on || fl, J0 = '#6A3AA8', J1 = '#A87AE8', J2 = '#E0C8FF', sw = Math.sin(t / 700) * (tl >= 0 ? 2.5 : 1), w = [8, 12, 16, 18, 20, 22, 22, 22, 24, 24, 24];
    if (lit) p.glow(0, Y + 2, on ? 340 + Math.sin(t / 300) * 12 + (ph < 1200 ? (1 - ph / 1200) * 320 : 0) : 160, '#FFE08A', on ? .95 : .7);
    if (on) { for (i = 0; i < 10; i++) { p.a(.15 - i * .014); p('#FFE08A', -10 - i * 1.3, Y + 5 + i * 3, 21 + i * 2.6, 3); } p.a(1); }      /* the light falls down in a cone */
    for (i = 0; i < 5; i++) { var tx = [-8, -5, 7, 4, -2][i], ln = [10, 15, 12, 8, 6][i]; for (j = 0; j < ln; j++) p(j % 3 === 2 ? J0 : J1, tx + Math.round(Math.sin(t / 800 + j * .5 + i) * (j / ln) * 2), Y + 5 + j, 1, 1); }
    for (i = 0; i < 17 + pull; i++) p(i % 2 ? '#F4EAD0' : '#C8B890', 1 + Math.round(sw * i / 17), Y + 5 + i, 1, 1); p('#B8862A', Math.round(sw), Y + 22 + pull, 3, 3); p('#FFE08A', Math.round(sw), Y + 22 + pull, 2, 1);      /* the cord and its brass knob */
    for (i = 0; i < 11; i++) p(lit ? (i < 2 ? '#FFFFFF' : i < 7 ? '#FFF2B8' : '#FFD86A') : (i < 2 ? J2 : i < 7 ? J1 : J0), -w[i] / 2, Y - 7 + i, w[i], 1);
    for (i = -5; i <= 5; i++) p(lit ? '#FFB02A' : J0, i * 2 - .5, Y + 4, 1, 2); p(lit ? '#FFFFFF' : J2, -8, Y - 4, 2, 4); p(lit ? '#FFFFFF' : J2, -5, Y - 6, 4, 1);
    if (ph >= 0 && ph < 420) p('#FFFFFF', Math.round(sw) + 3, Y + 22 + pull, 2, 1);
    if (on) for (i = 0; i < 4; i++) { var a = t / (800 + i * 130) + i * 1.7, fx = Math.cos(a) * (15 + i * 2), fy = Y + 12 + Math.sin(a) * 5 + i; p('#2A1E5A', fx, fy, 2, 1); p('#2A1E5A', fx + (Math.sin(a) > 0 ? 2 : -1), fy - (Math.floor(t / 150 + i) % 2), 1, 1); }      /* small fish come to the light like moths */
  }

  // ---------- 4 THE WRECK: the storm in a bottle ----------
  function storm(p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1700) * 2), Y = bob, i, x = p.x, sun = ph < 0 ? 0 : cl((ph - 500) / 500), tl = ph < 0 ? phase(t, 4400, 560) : (ph < 500 ? ph / 500 : -1), fl = tl >= 0 && (tl < .28 || (tl > .5 && tl < .72)), G = '#8AE8D8', rk = Math.round(Math.sin(t / (sun ? 900 : 260)) * (sun ? 1 : 1.5)), sx = sun ? Math.round(Math.sin(t / 2600) * 5) : 0;
    if (sun) p.glow(-2, Y, 300 + Math.sin(t / 600) * 10 + (ph < 1400 ? (1 - ph / 1400) * 300 : 0), '#FFE08A', .8 * sun); if (fl) p.glow(-2, Y, 360, '#DCEBFF', .95);
    p(sun ? '#6ED0F0' : fl ? '#C8DCF8' : '#1A2A4A', -15, Y - 7, 28, 14);      /* inside: the sky */
    if (sun) { p('#A8E8F8', -15, Y - 1, 28, 3); p('#FFE08A', 7, Y - 6, 4, 4); p('#FFFFFF', 8, Y - 5, 2, 2); p('#FFE08A', 5, Y - 4, 1, 1); p('#FFE08A', 8, Y - 1, 1, 1); p('#FFE08A', 6, Y - 2, 1, 1); p('#FFFFFF', -12, Y - 5, 5, 1); p('#FFFFFF', -11, Y - 6, 3, 1); }
    else { for (i = 0; i < 6; i++) p(fl ? '#8A9AB8' : '#3A4662', -14 + i * 4.4 + Math.sin(t / 900 + i), Y - 7 + (i % 2), 6, 3 + (i % 2)); for (i = 0; i < 9; i++) { var r = ((t / 400 + hs(i, 1)) % 1); p('#8AB8E8', -13 + hs(i, 2) * 25 - r * 2, Y - 3 + r * 6, 1, 1); } }
    for (i = 0; i < 14; i++) p(sun ? '#2A8AD8' : '#12366A', -15 + i * 2, Y + 4 + (Math.sin(t / (sun ? 500 : 190) + i * 1.3) > 0 ? 0 : 1), 2, 3); p(sun ? '#1A6AB8' : '#0A2248', -15, Y + 6, 28, 1);
    var hx = -4 + sx, hy = Y + 2 + (rk > 0 ? 1 : 0); p('#6A3A1A', hx - 3, hy + 1, 8, 2); p('#A8622A', hx - 4, hy, 10, 1); p('#6A3A1A', hx, hy - 6, 1, 6); p('#F4EAD0', hx + 1, hy - 5, 3, 4); p('#F4EAD0', hx - 3, hy - 4, 3, 3); p('#B01E3C', hx, hy - 7, 2, 1);      /* the ship */
    if (fl) { p('#FFFFFF', 3, Y - 5, 2, 2); p('#FFFFFF', 4, Y - 3, 2, 2); p('#FFFFFF', 3, Y - 1, 2, 2); p('#FFFFFF', 4, Y + 1, 2, 3); p('#FFF6A8', 6, Y - 3, 1, 1); p('#FFF6A8', 2, Y - 1, 1, 1); }      /* the lightning */
    x.globalAlpha = .16; p('#DFFBFF', -16, Y - 8, 30, 16); x.globalAlpha = 1;      /* the glass */
    p(G, -15, Y - 9, 28, 1); p(G, -15, Y + 7, 28, 1); p(G, -16, Y - 8, 1, 15); p(G, 13, Y - 8, 1, 4); p(G, 13, Y + 3, 1, 4); p(G, 14, Y - 5, 1, 2); p(G, 14, Y + 2, 1, 2); p(G, 15, Y - 4, 6, 1); p(G, 15, Y + 3, 6, 1); x.globalAlpha = .3; p('#DFFBFF', 15, Y - 3, 6, 6); x.globalAlpha = 1;
    p('#FFFFFF', -13, Y - 7, 8, 1); p('#FFFFFF', -14, Y - 6, 1, 4); p('#FFFFFF', -3, Y - 7, 2, 1);
    p('#8A5A2A', 21, Y - 4, 4, 8); p('#C89A5A', 21, Y - 4, 4, 2); p('#5E3A16', 24, Y - 3, 1, 6);      /* the cork */
    p('#F4EAD0', 16, Y + 4, 3, 4); p('#B01E3C', 17, Y + 5, 1, 1);      /* a tag on the neck */
    burst(p, ph - 300, 900, -2, Y, 30, '#FFF6C8', '#FFFFFF');
  }

  // ---------- 5 THE ABYSS: the drinks machine ----------
  function machine(p, t, ph, e) {
    var sw = Math.round(Math.sin(t / 2100) * 1.5), X = sw, i, j, tl = ph < 0 ? phase(t, 5200, 800) : -1, fl = tl >= 0 && (Math.floor(tl * 9) % 3 !== 1), on = ph >= 0 ? (ph < 300 ? Math.floor(ph / 60) % 2 === 0 : true) : fl, B0 = '#122A3A', B1 = '#2A566E', B2 = '#5A9AB4', CAN = ['#FF5A78', '#FFD24A', '#6EF0C8', '#7AA8FF'];
    chain(p, Math.round(sw * .5), -40, -17, '#16283A', '#3E6078');
    if (on) p.glow(X - 2, -5, ph >= 0 ? 330 + Math.sin(t / 400) * 10 + (ph < 1200 ? (1 - ph / 1200) * 260 : 0) : 210, '#8CF0FF', .85);
    p(B0, X - 10, -17, 21, 34); p(B1, X - 10, -17, 20, 33); p(B2, X - 10, -17, 20, 1); p(B2, X - 10, -17, 1, 33); p(B0, X - 8, 13, 16, 1);
    p(on ? '#DFFBFF' : '#0A1A26', X - 8, -14, 12, 18);      /* the window */
    for (j = 0; j < 4; j++) { p(on ? '#5A9AB4' : '#16303E', X - 8, -10 + j * 4.5, 12, 1); for (i = 0; i < 4; i++) { if (ph >= 250 && j === 1 && i === 2) continue; var c = CAN[(i + j * 3) % 4]; p(on ? c : '#1E3E50', X - 7 + i * 3, -13 + j * 4.5, 2, 3); if (on) p('#FFFFFF', X - 7 + i * 3, -13 + j * 4.5, 1, 1); } }
    p(B0, X + 6, -14, 3, 9); p(on ? '#FF3C6E' : '#3A1622', X + 7, -13, 1, 1); p(on ? '#7CF29A' : '#16303E', X + 7, -11, 1, 1); p('#06101A', X + 7, -8, 1, 2);      /* the buttons and the coin slot */
    p('#06101A', X - 7, 7, 14, 4); p(B2, X - 7, 7, 14, 1);      /* the tray */
    p('#2E8E6E', X - 10, -18, 4, 1); p('#2E8E6E', X - 9, -19, 1, 1); p('#2E8E6E', X + 5, -18, 3, 1); p('#4A8098', X + 8, 2, 2, 2); p('#4A8098', X - 10, 10, 2, 3); for (i = 0; i < 4; i++) p('#1E6A5A', X + 9 + Math.round(Math.sin(t / 800 + i * .6) * (i * .4)), 16 + i, 1, 1);
    if (ph >= 0) { var k = cl((ph - 250) / 350), cy = L(-8, 8, k * k), arm = ph < 600 ? 0 : ph < 1400 ? cl((ph - 600) / 400) : ph < 2100 ? 1 - cl((ph - 1500) / 500) : 0, top = 26 - Math.round(17 * arm);
      if (ph > 250 && ph < 1500) { p('#FFD24A', X - 1, cy, 3, 2); p('#FFFFFF', X - 1, cy, 1, 1); } else if (ph >= 1500 && arm > 0) { p('#FFD24A', X + 1, top - 2, 3, 2); p('#FFFFFF', X + 1, top - 2, 1, 1); }
      /* an arm comes up from below and takes the can */ if (arm > 0) for (i = 26; i >= top; i--) { var ax = X + 1 + Math.round(Math.sin(i * .5 + t / 200) * 1.2); p('#8A4AC8', ax, i, 2, 1); p('#C89AF0', ax, i, 1, 1); }
      if (ph > 1200) { p(Math.floor(t / 500) % 2 ? '#FF3C6E' : '#7A1226', X - 6, 14, 1, 1); p('#7CF29A', X - 4, 14, 1, 1); } }
  }

  // ---------- 6 THE TRENCH: the angler who reads ----------
  function reader(p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1500) * 1.5), Y = bob, i, tl = ph < 0 ? phase(t, 5000, 500) : (ph < 1300 ? -1 : phase(t, 3800, 500)), look = ph >= 0 && ph < 1200, F0 = '#120A22', F1 = '#34205A', F2 = '#6A4A9A';
    p.glow(-11, Y + 1, (150 + Math.sin(t / 300) * 8) * (ph >= 0 ? 1.6 : 1) + (look ? (1 - ph / 1200) * 240 : 0), '#FFE08A', ph >= 0 ? .85 : .55);
    if (ph >= 0) for (i = 0; i < 4; i++) { p(['#B01E3C', '#2A6AD8', '#2E8E6E', '#B8862A'][i], -1 + (i % 2), Y + 13 + i * 2, 9, 2); p('#F4EAD0', 7 + (i % 2), Y + 13 + i * 2, 1, 2); }      /* found: it has brought the rest of its books */
    p.ell(F0, 4, Y, 9, 8); p.ell(F1, 3, Y - 1, 8, 7); p(F2, -2, Y - 7, 7, 1); p(F0, 12, Y - 2, 3, 5); p(F1, 14, Y - 5, 3, 4); p(F1, 14, Y + 2, 3, 4); p(F0, 16, Y - 1, 1, 3);      /* body and tail */
    p(F0, 1, Y - 10, 1, 3); p(F0, -1, Y - 12, 2, 2); p(F0, -4, Y - 13, 3, 1); p(F0, -7, Y - 12, 3, 1); p(F0, -9, Y - 11, 2, 1); p(F0, -10, Y - 10, 1, 3);      /* the rod on its head bends forward over the book */
    p('#FFF6A8', -11, Y - 7, 3, 3); p('#FFFFFF', -10, Y - 6, 1, 1);
    p('#FFFFFF', -4, Y - 4, 4, 4); p('#12060A', look ? -3 : -4 + (Math.floor(t / 500) % 3 === 2 ? 1 : 0), look ? Y - 3 : Y - 2, 2, 2);      /* its eye goes along the lines */
    if (ph >= 300) { p('#FFD24A', -5, Y - 5, 6, 1); p('#FFD24A', -5, Y - 5, 1, 6); p('#FFD24A', 0, Y - 5, 1, 6); p('#FFD24A', -5, Y, 6, 1); p('#FFD24A', 1, Y - 3, 3, 1); p('#FFD24A', -3, Y + 1, 1, 3); }      /* a monocle on a chain */
    p('#F4EAD0', -4, Y + 3, 2, 1); p('#F4EAD0', -2, Y + 4, 2, 1); p('#F4EAD0', 0, Y + 3, 1, 1);
    p(F2, -3, Y + 6, 4, 2); p(F2, -6, Y + 7, 3, 1);      /* a fin holds the book */
    p('#B01E3C', -16, Y + 4, 13, 5); p('#F4EAD0', -15, Y + 3, 5, 5); p('#F4EAD0', -9, Y + 3, 5, 5); p('#C8B890', -10, Y + 3, 1, 5); for (i = 0; i < 3; i++) { p('#8A7A5A', -14, Y + 4 + i * 1.4, 3, 1); p('#8A7A5A', -8, Y + 4 + i * 1.4, 3, 1); }
    if (tl >= 0) { var pw = Math.max(1, Math.round(Math.abs(Math.cos(tl * Math.PI)) * 5)); p('#FFFFFF', tl < .5 ? -9 : -10 - pw + 1, Y + 2 - Math.round(Math.sin(tl * Math.PI) * 2), pw, 5); }      /* a page turns */
    if (look) { p.a(ph > 900 ? (1200 - ph) / 300 : ph / 120); p('#F4EAD0', -30, Y - 16, 15, 9); p('#F4EAD0', -18, Y - 8, 2, 2); p('#F4EAD0', -16, Y - 6, 1, 1); p.txt('#12060A', 'SHH', -28, Y - 14); p.a(1); }
  }

  // ---------- 7 THE VENTS: the hot bath ----------
  var RK0 = '#12070A', RK1 = '#2C100C', RK2 = '#6A2A16', H0 = '#FF5A1E', H1 = '#FFB02A', H2 = '#FFF0A8', BN0 = '#5A7A74', BN1 = '#B8D8CC', BN2 = '#F4FFF8';
  /* a chimney of black rock that comes up out of the dark below; its top is at art y = top */
  function chimney(p, top, w, hgt) { var i; for (i = 0; i < hgt; i++) { var ww = w + Math.round(i * .25 + hs(i, 3) * 2), k = i / hgt; if (k > .55 && hs(i, 7) < (k - .55) * 2.2) continue; p.a(k > .5 ? 1 - (k - .5) * 1.6 : 1); p(RK1, -ww / 2, top + i, ww, 1); p(RK2, -ww / 2, top + i, 1, 1); p(RK0, ww / 2 - 2, top + i, 2, 1); if (hs(i, 9) < .3) p('#8A2410', -ww / 2 + 2 + hs(i, 4) * (ww - 5), top + i, 1, 2); } p.a(1); }
  function bath(p, t, ph, e) {
    var i, tl = ph < 0 ? pulse(t, 5200, 1700) : (ph < 1200 ? Math.sin(cl(ph / 900) * Math.PI) : pulse(t, 4200, 1500)), up = Math.round(tl * (ph >= 0 && ph < 1200 ? 8 : 5)), cool = ph >= 600, lk = e.dx > .2 ? 1 : 0, bobd = Math.round(Math.sin(t / 500) * .6);
    p.glow(0, 3, 300 + Math.sin(t / 350) * 16 + (ph >= 0 && ph < 1200 ? (1 - ph / 1200) * 260 : 0), H0, .75);
    chimney(p, 6, 30, 70);
    p(RK2, -17, 2, 35, 1); p(RK1, -18, 3, 37, 4); p(RK0, -18, 6, 37, 1); p(RK1, -17, 1, 3, 2); p(RK1, 14, 1, 4, 2); p(RK2, -17, 1, 3, 1);      /* the rim */
    for (i = 0; i < 14; i++) p(Math.floor(t / 160 + i * 1.7) % 5 === 0 ? H2 : (i + Math.floor(t / 400)) % 3 ? H1 : H0, -14 + i * 2, 2 + ((i + Math.floor(t / 300)) % 4 === 0 ? 1 : 0), 2, 2);      /* the lava */
    p(BN1, -1, -2, 1, 4); p(BN1, -3, -1, 5, 1); p(BN1, -3, 1, 5, 1); p(BN0, -3, 0, 1, 1); p(BN0, 1, 0, 1, 1);      /* ribs */
    p(BN1, -9, 0, 6, 1); p(BN1, -11, 0, 2, 2); p(BN2, -9, 0, 3, 1);      /* the arm that rests on the rim */
    var gx = 9 - Math.round(tl * 5), gy = -1 - up; p(BN1, 2, 0, 3, 1); p.line(BN1, 4, 0, gx - 1, gy + 2); p(BN1, gx - 1, gy + 1, 2, 2);      /* the arm with the drink */
    p('#DFFBFF', gx, gy - 3, 3, 1); p('#DFFBFF', gx, gy - 2, 3, 2); p('#7CF29A', gx, gy - 2, 3, 1); p('#DFFBFF', gx + 1, gy, 1, 2); p('#DFFBFF', gx, gy + 2, 3, 1); p('#FF3C6E', gx + 2, gy - 6, 3, 1); p('#FF3C6E', gx + 1, gy - 5, 5, 1); p('#8A5A2A', gx + 3, gy - 4, 1, 2);      /* a glass with a paper parasol */
    var sx = -3 + lk, sy0 = -10; p(BN1, sx, sy0, 7, 6); p(BN2, sx, sy0, 7, 1); p(BN2, sx, sy0, 1, 5); p(BN0, sx + 6, sy0 + 1, 1, 5); p(BN1, sx + 1, sy0 + 6, 5, 2); p(RK0, sx + 2, sy0 + 6, 1, 1); p(RK0, sx + 4, sy0 + 6, 1, 1);      /* the skull turns to the hook */
    if (cool) { p('#05030A', sx, sy0 + 2, 7, 2); p('#05030A', sx + 1, sy0 + 4, 2, 1); p('#05030A', sx + 4, sy0 + 4, 2, 1); p('#5A6C9A', sx + 1, sy0 + 2, 1, 1); p('#5A6C9A', sx + 4, sy0 + 2, 1, 1); }      /* found: sunglasses */
    else { p(RK0, sx + 1, sy0 + 2, 2, 2); p(RK0, sx + 4, sy0 + 2, 2, 2); p(H1, sx + 1 + lk, sy0 + 3, 1, 1); p(H1, sx + 4 + lk, sy0 + 3, 1, 1); p(RK0, sx + 3, sy0 + 4, 1, 1); }
    p('#F4FAFF', sx - 1, sy0 - 3, 9, 3); p('#7AA8FF', sx - 1, sy0 - 2, 9, 1); p('#F4FAFF', sx + 1, sy0 - 4, 5, 1); p('#C8D8E8', sx + 7, sy0 - 1, 2, 3);      /* the towel on its head */
    if (ph >= 600) { var dk = cl((ph - 600) / 400), dx = -11 + Math.round(Math.sin(t / 1600) * 2), dy = bobd - Math.round((1 - dk) * (1 - dk) * 22); p('#FFD83A', dx, -1 + dy, 5, 3); p('#FFD83A', dx - 1, -3 + dy, 3, 3); p('#FF8A1E', dx - 3, -2 + dy, 2, 1); p('#12060A', dx, -2 + dy, 1, 1); p('#FFEE8A', dx + 1, -1 + dy, 3, 1); }      /* found: a rubber duck drops into the lava and swims */
    for (i = 0; i < 5; i++) { var s = ((t / 2600 + i / 5) % 1); p.a((1 - s) * .5); p('#F4EAD0', -10 + i * 5 + Math.sin(s * 5 + i) * 2, -6 - s * 18, 1 + (s > .5 ? 1 : 0), 1 + (s > .5 ? 1 : 0)); } p.a(1);      /* steam */
    burst(p, ph, 1100, gx + 1, gy - 3, 14, H2, '#FFFFFF');
  }

  // ---------- 8 THE GRAVEYARD: the fisherman who fishes up ----------
  function fisher(p, t, ph, e) {
    var i, tl = ph < 0 ? phase(t, 5200, 1100) : -1, jerk = tl >= 0 ? (tl % .5 < .2 ? 2 : 0) : 0, lk = e.dx > 0 ? 1 : 0, k = ph < 0 ? 0 : cl(ph / 1000), pull = ph >= 0 && ph < 1000 ? Math.sin(k * Math.PI) : 0, sw = Math.sin(t / 700), tx = -13 + Math.round(pull * 2), ty = -22 + Math.round(pull * 5), fy = -46 - jerk + Math.round(Math.sin(t / 900)), by = ph < 0 ? 0 : Math.round(L(-96, -9, k * k)) + (k >= 1 ? Math.round(Math.sin(t / 600)) : 0);
    p.glow(0, -4, 170 + (ph >= 0 && ph < 1200 ? (1 - ph / 1200) * 220 : 0), '#8CFFE0', ph >= 0 ? .35 : .22);
    for (i = (ph < 0 ? fy + 3 : Math.min(by + 2, ty)); i < (ph < 0 ? ty : Math.max(by + 2, ty)); i++) p('#DFFBFF', tx, i, 1, 1);      /* the line: up and away */
    if (ph < 0) { for (i = 0; i < 26; i++) { p.a(1 - i / 26); if (i % 3 !== 2) p('#DFFBFF', tx, fy - 2 - i * 2, 1, 2); } } else if (k < 1) { for (i = 0; i < 20; i++) { p.a(1 - i / 20); p('#DFFBFF', tx, by - 2 - i * 2, 1, 2); } } p.a(1);
    if (ph < 0) { p('#FF3C6E', tx - 1, fy - 2, 3, 2); p('#FFFFFF', tx - 1, fy, 3, 2); p('#12060A', tx, fy - 3, 1, 1); if (jerk) { p('#DFFBFF', tx - 4, fy - 1, 2, 1); p('#DFFBFF', tx + 3, fy - 1, 2, 1); } }      /* the float; it twitches */
    else { /* what he caught: a small rowing boat, and it still rows */ var ox = Math.round(Math.sin(t / 260) * 2); p('#6A3A1A', tx - 5, by + 4, 11, 1); p('#A8622A', tx - 6, by + 2, 13, 2); p('#C88A48', tx - 6, by + 2, 13, 1); p('#6A3A1A', tx - 4, by + 5, 9, 1); p('#F4EAD0', tx - 8 - ox, by + 3 + Math.abs(ox), 3, 1); p('#F4EAD0', tx + 6 + ox, by + 3 + Math.abs(ox), 3, 1); p('#DFFBFF', tx, by, 1, 2); }
    p.line('#C89A5A', 3, 1, tx, ty); p.line('#C89A5A', 3, 2, tx + 4, ty + 6);      /* the rod */
    var lg = Math.round(sw); p(BN1, 0, 8, 6, 1); p(BN1, 5 + (lg > 0 ? 1 : 0), 9, 1, 6); p(BN1, 5 + (lg > 0 ? 1 : 0), 15, 2, 1); p(BN1, 1, 9, 4, 1); p(BN1, 3 - (lg > 0 ? 1 : 0), 10, 1, 5); p(BN1, 3 - (lg > 0 ? 1 : 0), 15, 2, 1);      /* his legs dangle */
    p(BN1, -1, 6, 3, 2); p(BN1, 0, -2, 1, 8); p(BN1, -2, 0, 5, 1); p(BN1, -2, 2, 5, 1); p(BN1, -2, 4, 4, 1); p(BN0, -2, 1, 1, 1); p(BN0, 2, 1, 1, 1);
    p(BN1, 1, 0, 3, 1); p(BN1, 3, 0, 1, 3); p(BN2, 3, 1, 2, 2);
    var sx = -3 + lk; p(BN1, sx, -9, 7, 6); p(BN2, sx, -9, 7, 1); p(BN0, sx + 6, -8, 1, 5); p(BN1, sx + 1, -3, 5, 1); p('#04141A', sx + 1 + lk, -7, 2, 2); p('#04141A', sx + 4 + lk, -7, 2, 2); p('#8CFFE0', sx + 2, -6, 1, 1); p('#8CFFE0', sx + 5, -6, 1, 1); p('#04141A', sx + 2, -3, 1, 1); p('#04141A', sx + 4, -3, 1, 1);
    var ht = ph >= 1000 ? Math.round(pulse(t, 4000, 900) * 3) : 0; p('#E0B84A', sx - 3, -10 - ht, 13, 1); p('#C89A2A', sx - 1, -13 - ht, 9, 3); p('#FFE08A', sx - 1, -13 - ht, 9, 1); p('#B01E3C', sx - 1, -11 - ht, 9, 1);      /* the straw hat; found: he lifts it to you now and then */
    if (ph >= 0 && ph < 1100) { p.a(1 - ph / 1100); p.txt('#FFFFFF', '!', sx + 10, -18); p.a(1); bubbles(p, ph * 3, 6, tx, by, 16, 5, 1500); }
  }

  // ---------- 9 THE VOID: the cow at the end of the sea ----------
  function cow(p, t, ph, e) {
    var i, k = ph < 0 ? -1 : ph / 1200, jump = k >= 0 && k < 1 ? Math.sin(k * Math.PI) * 14 : 0, bob = Math.round(Math.sin(t / 1700) * 2 - jump), Y = bob, tl = ph < 0 ? phase(t, 5600, 1500) : -1, ch = Math.floor(t / 320) % 2, tw = Math.round(Math.sin(t / (tl >= 0 ? 130 : 600)) * 2), lg = Math.round(Math.sin(t / (k >= 0 && k < 1 ? 90 : 900))), W = '#F4F4F8', Wd = '#B8B8D0', Kk = '#1A1626', Pk = '#FF9AB0', hel = ph >= 300;
    p.glow(0, Y, 260 + (k >= 0 && k < 1 ? (1 - k) * 300 : 0), '#C9B8FF', hel ? .5 : .3);
    if (hel) { for (i = 0; i < 16; i++) { var a = t / 1500 + i / 16 * 6.283; if (i % 4 === 0) continue; p.a(Math.sin(a) > 0 ? .9 : .35); p(i % 3 ? '#C9B8FF' : '#FFFFFF', Math.cos(a) * 22, Y + 1 + Math.sin(a) * 6, 1, 1); } p.a(1); }      /* found: a ring of stars round her */
    p(W, 9, Y - 4, 2, 1); p(W, 11, Y - 4 + (tw > 0 ? 1 : 0), 1, 3); p(W, 12 + (tw > 0 ? 1 : 0), Y - 1 + (tw > 0 ? 1 : 0), 1, 3); p(Kk, 12 + tw, Y + 2, 2, 2);      /* the tail */
    p(Wd, -6, Y + 4, 2, 5 + (lg > 0 ? 1 : 0)); p(Kk, -6, Y + 8 + (lg > 0 ? 1 : 0), 2, 2); p(W, -3, Y + 4, 2, 5 - (lg > 0 ? 1 : 0)); p(Kk, -3, Y + 8 - (lg > 0 ? 1 : 0), 2, 2); p(Wd, 4, Y + 4, 2, 5 - (lg > 0 ? 1 : 0)); p(Kk, 4, Y + 8 - (lg > 0 ? 1 : 0), 2, 2); p(W, 7, Y + 4, 2, 5 + (lg > 0 ? 1 : 0)); p(Kk, 7, Y + 8 + (lg > 0 ? 1 : 0), 2, 2);
    p(W, -8, Y - 5, 18, 9); p(W, -7, Y - 6, 16, 1); p(Wd, -7, Y + 4, 16, 1); p(Wd, 9, Y - 4, 1, 8); p(Kk, -3, Y - 6, 5, 4); p(Kk, -2, Y - 2, 3, 1); p(Kk, 4, Y - 1, 4, 4); p(Kk, 5, Y - 2, 2, 1); p(Kk, -8, Y, 2, 3); p(Pk, 0, Y + 4, 4, 2); p(Pk, 1, Y + 6, 1, 1); p(Pk, 3, Y + 6, 1, 1);
    var hx = -15, hy = Y - 8; p(W, hx, hy, 7, 7); p(Kk, hx + 4, hy, 3, 3); p(Pk, hx - 1, hy + 4, 6, 3); p('#C8607A', hx, hy + 5, 1, 1); p('#C8607A', hx + 3, hy + 5, 1, 1); if (ch) p(Pk, hx, hy + 7, 4, 1); p('#F4EAD0', hx, hy - 2, 1, 2); p('#F4EAD0', hx + 5, hy - 2, 1, 2); p(Kk, hx + 6, hy - 1, 2, 2); p(Wd, hx - 2, hy, 2, 2);      /* the head; she chews */
    p('#FFFFFF', hx + 1, hy + 1, 2, 2); p(Kk, hx + 1 + (e.dx > 0 ? 1 : 0), hy + 1 + (e.dy > 0 ? 1 : 0), 1, 1);
    p('#B01E3C', hx + 5, hy + 6, 3, 1); p('#FFD24A', hx + 5, hy + 7, 2, 2); if (tl >= 0 && tl < .3) p('#FFFFFF', hx + 5, hy + 7, 1, 1);      /* the bell */
    if (hel) { p.a(.2); p('#DFFBFF', hx - 3, hy - 4, 12, 13); p.a(1); p('#DFFBFF', hx - 2, hy - 5, 10, 1); p('#DFFBFF', hx - 3, hy - 4, 1, 12); p('#DFFBFF', hx + 8, hy - 4, 1, 12); p('#DFFBFF', hx - 2, hy + 8, 10, 1); p('#FFFFFF', hx - 1, hy - 3, 1, 4); p('#8A93A6', hx - 3, hy + 9, 12, 1); }      /* found: a glass helmet */
    if ((tl >= .15 && tl < .9) || (k >= 0 && k < .8)) { p.a(tl > .7 ? (.9 - tl) * 5 : k > .6 ? (.8 - k) * 5 : 1); p.txt('#FFFFFF', 'MOO', hx - 10, hy - 13 - Math.round((tl >= 0 ? tl : k) * 4)); p.a(1); }
    burst(p, ph, 1200, 0, Y, 30, '#FFD24A', '#FFFFFF');
    if (k >= 1) { var ma = t / 1100; p('#FFFFFF', Math.cos(ma) * 24 - 1, Y - 12 + Math.sin(ma) * 4, 3, 4); p('#DFFBFF', Math.cos(ma) * 24, Y - 14 + Math.sin(ma) * 4, 1, 2); p('#7AA8FF', Math.cos(ma) * 24 - 1, Y - 10 + Math.sin(ma) * 4, 3, 1); }      /* a milk bottle goes round her */
  }

  /* where each one is: the middle, in world pixels (x: screen x; y: under the water line), on the 4 px grid. r: how near a tap must be (screen pixels). top/bot: how far its art reaches above / below the middle. */
  var LIST = [
    { z: 0, name: 'SOMEBODY LIVES IN THE LAMP', x: 228, y: 100, r: 64, top: 110, bot: 60, f: lamp },
    { z: 1, name: 'THE CLAM WITH A ROOM INSIDE', x: 316, y: 648, r: 68, top: 110, bot: 50, f: clam },
    { z: 2, name: 'THE MINE THAT WANTS A PARTY', x: 892, y: 1392, r: 68, top: 110, bot: 250, f: mine },
    { z: 3, name: 'THE JELLYFISH WITH A SWITCH', x: 872, y: 1828, r: 68, top: 60, bot: 190, f: jelly },
    { z: 4, name: 'THE STORM IN A BOTTLE', x: 868, y: 2700, r: 72, top: 130, bot: 130, f: storm },
    { z: 5, name: 'THE DRINKS MACHINE', x: 468, y: 3424, r: 72, top: 170, bot: 120, f: machine },
    { z: 6, name: 'THE ANGLER WHO READS', x: 332, y: 4640, r: 68, top: 90, bot: 100, f: reader },
    { z: 7, name: 'THE HOT BATH', x: 884, y: 5328, r: 68, top: 110, bot: 320, f: bath },
    { z: 8, name: 'THE FISHERMAN WHO FISHES UP', x: 484, y: 5852, r: 64, top: 440, bot: 80, f: fisher },
    { z: 9, name: 'THE COW AT THE END OF THE SEA', x: 332, y: 6540, r: 68, top: 180, bot: 90, f: cow }];
  function since(env, z, t) { var f = env.found, v = f ? f[z] : undefined; if (v === undefined || v === null || v === false) return -1; if (v === true) return 1e9; var d = (env.now === undefined ? t : env.now) - v; return d < 0 ? 1e9 : d; }      /* a time found that lies in the future (a saved game, another clock) counts as found long ago */
  window.SECRETS = {
    draw: function (x, t, env) { var i, H = env.H || 720; x.save(); x.globalAlpha = 1;
      for (i = 0; i < LIST.length; i++) { var s = LIST[i], py = env.sy(s.y); if (py + s.bot + 160 < 0 || py - s.top - 160 > H) continue;      /* off screen (160 px of room for its glow): one sy() and nothing else */
        var dx = (env.hookX === undefined ? 640 : env.hookX) - s.x, dy = (env.hookY === undefined ? 360 : env.hookY) - py, dl = Math.hypot(dx, dy) || 1;
        s.f(pen(x, s.x, py, env), t, since(env, s.z, t), { dx: dx / dl, dy: dy / dl }); x.globalAlpha = 1; }
      x.restore(); },
    tap: function (px, py, env) { var i, best = -1, bd = 1e9; for (i = 0; i < LIST.length; i++) { var s = LIST[i]; if (since(env, s.z, env.now || 0) >= 0) continue; var sy = env.sy(s.y); if (sy < -40 || sy > (env.H || 720) + 40) continue; var d = Math.hypot(px - s.x, py - sy); if (d <= s.r && d < bd) { bd = d; best = s.z; } } return best; },
    list: LIST.map(function (s) { return { z: s.z, name: s.name, x: s.x, y: s.y, r: s.r }; }),
    lab: { tellAt: [700, 500, 300, 250, 200, 200, 150, 800, 400, 600] }      /* for the lab's stills only: a time (ms) at which each tell shows */
  };
})();
