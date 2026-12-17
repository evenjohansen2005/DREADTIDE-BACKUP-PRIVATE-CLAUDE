/* THE JUICE KIT (brief 103, Opus 5.5 helper, 2026-12-15). Built once, reused by every reveal. window.JUICE.
   Everything is a PURE FUNCTION OF TIME (no hidden state): a page builds a timeline of events once, then asks it, every frame, "what is the
   camera / shake / flash / dim at ms t?". That makes a frame dump exact (hero.html?t=ms) and REPLAY free.

   const TL = JUICE.timeline();
     TL.cam(at, dur, { s, x, y }, ease)   camera move: s = screen px per art px (LAND on whole numbers 2, 3, 4: the 2-px grid stays clean);
                                           x, y = the world point (art px) at the screen centre. ease: 'io' (default), 'o', 'i', 'back', 'snap'.
     TL.hitstop(at, ms)                    freeze: TL.since(t, t0) does not advance inside [at, at + ms]
     TL.slowmo(at, factor, ms)             world time runs at factor inside [at, at + ms]
     TL.shake(at, px, decay)               screen shake: px amplitude (screen px), exponential decay (ms), deterministic noise
     TL.flash(at, col, ms, a)              coloured full-screen flash (never white: rule 10); TL.flashCount(t0, t1) to audit <= 3 per second
     TL.dim(at, dur, to)                   focus dim of everything but the focal object (0..1)
   Reads: TL.camAt(t), TL.shakeAt(t) -> { x, y }, TL.flashAt(t) -> [{ col, a }], TL.dimAt(t), TL.wt(t) (world time), TL.since(t, t0), TL.frozen(t)
   Helpers: JUICE.ease.*, JUICE.squash(age, amp, dur) -> { sx, sy }, JUICE.burst(ctx, x, y, age, o), JUICE.ring(...), JUICE.glow(...), JUICE.rgba, JUICE.mix */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  var ease = {
    lin: function (u) { return clamp(u, 0, 1); },
    i: function (u) { u = clamp(u, 0, 1); return u * u * u; },
    o: function (u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); },
    io: function (u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; },
    back: function (u) { u = clamp(u, 0, 1); var c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
    expo: function (u) { u = clamp(u, 0, 1); return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u); },
    snap: function (u) { return u >= 1 ? 1 : 0; }
  };
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function mix(h1, h2, u) { var a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), o = '#'; [16, 8, 0].forEach(function (s) { var v = R(lerp((a >> s) & 255, (b >> s) & 255, u)); o += (v < 16 ? '0' : '') + v.toString(16); }); return o; }
  /* smooth value noise in [-1, 1] (for shake: no frame-to-frame white noise, it reads as a jolt, not a blur) */
  function vnoise(x, seed) { var i = Math.floor(x), f = x - i, a = hash(i, seed) * 2 - 1, b = hash(i + 1, seed) * 2 - 1, u = f * f * (3 - 2 * f); return a + (b - a) * u; }

  function timeline() {
    var cams = [], stops = [], slows = [], shakes = [], flashes = [], dims = [], cam0 = { s: 2, x: 320, y: 180 };
    var TL = {
      start: function (c) { cam0 = { s: c.s, x: c.x, y: c.y }; return TL; },
      cam: function (at, dur, to, e) { cams.push({ at: at, dur: Math.max(1, dur), to: to, e: e || 'io' }); cams.sort(function (p, q) { return p.at - q.at; }); return TL; },
      hitstop: function (at, ms) { stops.push({ at: at, ms: ms }); return TL; },
      slowmo: function (at, f, ms) { slows.push({ at: at, f: f, ms: ms }); return TL; },
      shake: function (at, px, decay) { shakes.push({ at: at, px: px, d: decay || 220 }); return TL; },
      flash: function (at, col, ms, a) { flashes.push({ at: at, col: col, ms: ms || 160, a: a === undefined ? 0.4 : a }); return TL; },
      dim: function (at, dur, to) { dims.push({ at: at, dur: Math.max(1, dur), to: to }); dims.sort(function (p, q) { return p.at - q.at; }); return TL; },
      /* the camera at t: each move eases from wherever the previous moves left it */
      camAt: function (t) {
        var c = { s: cam0.s, x: cam0.x, y: cam0.y };
        for (var i = 0; i < cams.length; i++) { var m = cams[i]; if (t <= m.at) break; var u = ease[m.e]((t - m.at) / m.dur), f = { s: c.s, x: c.x, y: c.y };
          ['s', 'x', 'y'].forEach(function (k) { if (m.to[k] !== undefined) { var to = typeof m.to[k] === 'function' ? m.to[k](t) : m.to[k]; c[k] = lerp(f[k], to, u); } }); }
        return c;
      },
      moving: function (t) { for (var i = 0; i < cams.length; i++) if (t > cams[i].at && t < cams[i].at + cams[i].dur) return true; return false; },
      /* world time: real time minus the frozen (hit-stop) parts, slowed inside slow-motion */
      wt: function (t) {
        var w = t;
        stops.forEach(function (h) { w -= clamp(t - h.at, 0, h.ms); });
        slows.forEach(function (s) { w -= clamp(t - s.at, 0, s.ms) * (1 - s.f); });
        return w;
      },
      since: function (t, t0) { return TL.wt(t) - TL.wt(t0); },
      frozen: function (t) { for (var i = 0; i < stops.length; i++) if (t >= stops[i].at && t < stops[i].at + stops[i].ms) return true; return false; },
      shakeAt: function (t) {
        var x = 0, y = 0;
        shakes.forEach(function (s, i) { var a = t - s.at; if (a < 0 || a > s.d * 5) return; var k = s.px * Math.exp(-a / s.d); x += k * vnoise(a / 28, 11 + i * 7); y += k * vnoise(a / 28, 97 + i * 13); });
        return { x: R(x), y: R(y) };
      },
      flashAt: function (t) { var out = []; flashes.forEach(function (f) { var a = t - f.at; if (a < 0 || a > f.ms) return; out.push({ col: f.col, a: f.a * (a < 30 ? 1 : 1 - ease.o((a - 30) / (f.ms - 30))) }); }); return out; },
      flashCount: function (t0, t1) { return flashes.filter(function (f) { return f.at >= t0 && f.at < t1; }).length; },
      dimAt: function (t) { var d = 0; dims.forEach(function (m) { if (t > m.at) d = lerp(d, m.to, ease.io((t - m.at) / m.dur)); }); return d; },
      list: function () { return { cams: cams, stops: stops, slows: slows, shakes: shakes, flashes: flashes, dims: dims }; }
    };
    return TL;
  }

  /* squash and stretch on an impact: squash first (wide, short), rebound to a stretch, settle (damped). age in ms after contact */
  function squash(age, amp, dur) {
    if (age < 0) return { sx: 1, sy: 1 };
    dur = dur || 360; amp = amp === undefined ? 0.25 : amp; if (age > dur) return { sx: 1, sy: 1 };
    var u = age / dur, k = Math.exp(-u * 4.2) * Math.cos(u * Math.PI * 2.6);   // 1 at contact -> negative (stretch) -> 0
    return { sx: 1 + amp * k * 0.8, sy: 1 - amp * k };
  }
  /* a burst of square particles (light may be smooth, but the chunks are whole squares). o = { n, seed, speed, spread, angle, grav, life, size, cols, drag, sy } */
  function burst(g, x, y, age, o) {
    o = o || {}; var life = o.life || 700; if (age < 0 || age > life) return;
    var rr = rng(o.seed || 7), s = age / 1000, n = o.n || 16, cols = o.cols || ['#FFFFFF'], sz = o.size || 6, grav = o.grav === undefined ? 900 : o.grav, sp = o.speed || 300, spread = o.spread === undefined ? PI2 : o.spread, an0 = o.angle === undefined ? -Math.PI / 2 : o.angle, drag = o.drag || 0;
    for (var i = 0; i < n; i++) {
      var an = an0 + (rr() - 0.5) * spread, v = sp * (0.35 + 0.65 * rr()), tt = drag ? (1 - Math.exp(-drag * s)) / drag : s;
      var px = x + Math.cos(an) * v * tt, py = y + Math.sin(an) * v * tt * (o.sy || 1) + 0.5 * grav * s * s, fade = 1 - age / life, k = Math.max(2, R(sz * (0.5 + 0.5 * rr()) * (0.4 + 0.6 * fade) / 2) * 2);
      g.fillStyle = cols[i % cols.length]; g.fillRect(R(px - k / 2), R(py - k / 2), k, k);
    }
  }
  /* a stepped (pixel) ring: whole squares along an ellipse */
  function ring(g, x, y, r, th, sy, col, a) { if (r <= 1 || a <= 0) return; g.fillStyle = rgba(col, a); var n = Math.max(24, R(r * 2.4)); for (var q = 0; q < n; q++) { var an = q / n * PI2; g.fillRect(R(x + Math.cos(an) * r - th / 2), R(y + Math.sin(an) * r * sy - th / 2), th, th); } }
  /* soft light (allowed to be smooth: light, not an object) */
  function glow(g, x, y, r, col, a, sy) { if (r <= 0 || a <= 0) return; g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); g.scale(1, sy || 1); var gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.4, rgba(col, a * 0.5)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  function flashDraw(g, list, W, H) { list.forEach(function (f) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rgba(f.col, f.a); g.fillRect(0, 0, W, H); g.restore(); }); }

  window.JUICE = { timeline: timeline, ease: ease, squash: squash, burst: burst, ring: ring, glow: glow, flash: flashDraw, rgba: rgba, mix: mix, hash: hash, rng: rng, clamp: clamp, lerp: lerp, vnoise: vnoise };
})();
