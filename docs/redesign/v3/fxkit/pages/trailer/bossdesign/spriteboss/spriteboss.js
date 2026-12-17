/* SPRITEBOSS: a sea boss played from baked pose atlases (WIRING step 3; Opus 5.5, 2026-12-17).
   The API matches the WARDEN contract (bossdesign/WIRING.md section 2), so the fight's boss table can use it in place of window.WARDEN.
   Usage:  SPRITEBOSS.load('atlas/bishop/', function (W) { ... W is ready ... });
   All drawing is drawImage from the atlas sheets (plus two plain ellipse fills for the light pool); no getImageData per frame, no ctx.filter,
   no canvases made per frame. The white (hit) and gold-rim (OPEN) copies of every sheet are made ONCE at load.
   Coordinates: draw(ctx, x, feetY, t) puts his feet at (x, feetY) on the caller's canvas (screen px), at PX screen px per art px (2, like the crew). */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function load(base, cb) {
    var B = { man: null, sh: {}, wh: {}, rim: {}, hist: [], stage: 1, lastT: 0, geo: {}, reachVar: 'reach@wren', ready: false, err: [] };
    var api = make(B);
    var xhr = new XMLHttpRequest(); xhr.open('GET', base + 'manifest.json');
    xhr.onload = function () {
      try { B.man = JSON.parse(xhr.responseText); } catch (e) { B.err.push('manifest: ' + e); return; }
      var names = Object.keys(B.man.moves), left = names.length;
      names.forEach(function (n) {
        var im = new Image();
        im.onload = function () { B.sh[n] = im; B.wh[n] = tinted(im, '#FFFFFF', false); B.rim[n] = tinted(im, '#FFD23C', true); if (--left === 0) { B.ready = true; cb && cb(api); } };
        im.onerror = function () { B.err.push('sheet ' + n); };
        im.src = base + B.man.moves[n].sheet;
      });
    };
    xhr.onerror = function () { B.err.push('manifest load'); };
    xhr.send();
    return api;
  }
  /* one-time copies of a sheet: a flat colour silhouette, or a 1-art-px rim outside the silhouette */
  function tinted(im, col, rim) {
    var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var g = c.getContext('2d');
    if (rim) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { g.drawImage(im, d[0], d[1]); }); }
    else g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    if (rim) { g.globalCompositeOperation = 'destination-out'; g.drawImage(im, 0, 0); }
    g.globalCompositeOperation = 'source-over';
    return c;
  }
  function make(B) {
    var ATTACK = /^(swing|throw|slam|reach)$/;
    function M(key) { return B.man && B.man.moves[key]; }
    function resolve(name) { if (name === 'reach') return B.reachVar; var a = B.man && B.man.alias && B.man.alias[name]; return a || name; }
    function kOf(name) { return B.stage >= 3 && ATTACK.test(name) ? 1 / 0.85 : 1; }
    function PX() { return (B.man && B.man.pxPerArt) || 2; }
    function play(name, T, ms) {
      var key = resolve(name), mv = M(key); if (!mv) return null; if (T === undefined) T = B.lastT;
      var st = B.stage, m = { name: name, key: key, t0: T, k: ms ? mv.dur / Math.max(150, ms) : kOf(name), stageTo: name === 'stage' ? Math.min(3, st + 1) : st, hold: name === 'wait' };
      if (ms && name === 'wait') m.k = 1, m.until = ms;
      B.stage = m.stageTo; B.hist.push(m); if (B.hist.length > 4) B.hist.shift();
      return m;
    }
    function moveAt(T) { for (var i = B.hist.length - 1; i >= 0; i--) if (B.hist[i].t0 <= T) return B.hist[i]; return null; }
    /* where we are: the move, its own clock (ms of the baked move), the frame */
    function poseAt(T) {
      B.lastT = T; var m = moveAt(T), key = 'idle', t = T, over = false;
      if (m) {
        var mv = M(m.key), tm = (T - m.t0) * m.k;
        if (m.until !== undefined) { key = 'idle'; t = T - m.t0; over = tm >= m.until; }
        else if (tm < mv.dur || mv.hold) { key = m.key; t = Math.min(tm, mv.dur - 1); }
        else { key = 'idle'; t = tm - mv.dur; over = true; }
      }
      var mv2 = M(key), n = mv2.frames.length, fi = Math.round(t / B.man.frameMs);   // frames are sampled AT i * frameMs
      fi = mv2.loop ? ((fi % n) + n) % n : clamp(fi, 0, n - 1);
      return { m: m, key: key, t: t, over: over, f: mv2.frames[fi], fi: fi };
    }
    function contactsOf(key, name) {
      var mv = M(key); if (!mv) return []; var c = mv.contacts.slice();
      if (name === 'slam' && B.geo.slam && B.geo.slam.crew) {   // the shock ring reaches each crew mate after the crozier lands
        var sx = B.geo.slam.x; B.geo.slam.crew.forEach(function (x) { c.push(Math.round(c[0] + 40 + 300 * Math.min(1, Math.abs(x - sx) / 600))); });
      }
      return c;
    }
    function shakeAt(q) {
      if (!q.m) return [0, 0]; var mv = M(q.m.key), s = 0;
      if (q.key !== q.m.key) return [0, 0];
      mv.contacts.forEach(function (c) { var a = q.t - c; if (a >= 0 && a < 320) s = Math.max(s, (q.m.name === 'slam' ? 9 : q.m.name === 'enter' ? 7 : 3) * (1 - a / 320)); });
      return s ? [Math.round(Math.sin(q.t * 0.9) * s), Math.round(Math.cos(q.t * 1.3) * s)] : [0, 0];
    }
    function sheetOf(key, kind) { return (kind === 'white' ? B.wh : kind === 'rim' ? B.rim : B.sh)[key]; }
    function draw(ctx, x, feetY, T, st) {
      if (!B.ready) return; st = st || {}; var layer = st.layer || 'body', q = poseAt(T), f = q.f, S = PX();
      if (layer === 'under') {   // the censer's light on the deck (two flat rings), and the pool he rises from / sinks into
        var L = f.light === undefined ? 1 : f.light;
        if (L > 0.02) { var cx = x + f.censer[0] * S; ctx.save(); ctx.globalAlpha = 0.16 * Math.min(1, L); ctx.fillStyle = '#B8FF7A';
          ctx.beginPath(); ctx.ellipse(cx, feetY + 4, 88, 18, 0, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, feetY + 4, 50, 10, 0, 0, 6.2832); ctx.fill(); ctx.restore(); }
        if (q.key === 'enter' || q.key === 'death') {
          var a = q.key === 'enter' ? 1 - clamp((q.t - 700) / 500, 0, 1) : clamp((q.t - 1400) / 700, 0, 1) * (1 - clamp((q.t - 3900) / 800, 0, 1));
          if (a > 0.05) { var rx = 140 * a; ctx.save(); ctx.fillStyle = '#96D2CC'; ctx.beginPath(); ctx.ellipse(x, feetY + 2, rx, rx * 0.16 + 2, 0, 0, 6.2832); ctx.fill();
            ctx.fillStyle = '#08161E'; ctx.beginPath(); ctx.ellipse(x, feetY + 2, Math.max(1, rx - 6), Math.max(1, rx * 0.16 - 1), 0, 0, 6.2832); ctx.fill(); ctx.restore(); }
        }
        return;
      }
      if (layer !== 'body') return;
      var dx = Math.round(x - f.ax * S), dy = Math.round(feetY - f.ay * S), sm = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      if (st.open) ctx.drawImage(sheetOf(q.key, 'rim'), f.x - 1, f.y - 1, f.w + 2, f.h + 2, dx - S, dy - S, (f.w + 2) * S, (f.h + 2) * S);
      ctx.drawImage(sheetOf(q.key, st.white ? 'white' : ''), f.x, f.y, f.w, f.h, dx, dy, f.w * S, f.h * S);
      ctx.imageSmoothingEnabled = sm;
    }
    return {
      SC: 2, get ready() { return B.ready; }, errors: function () { return B.err.slice(); }, manifest: function () { return B.man; },
      draw: draw,
      play: function (name, T, ms) { return !!play(name, T, ms); },
      busy: function (T) { var q = poseAt(T === undefined ? B.lastT : T); return !!(q.m && !q.over); },
      move: function (T) { var q = poseAt(T === undefined ? B.lastT : T); return q.m ? { name: q.m.name, t: q.t, over: q.over } : null; },
      frameNow: function (T) { var q = poseAt(T === undefined ? B.lastT : T); return { key: q.key, i: q.fi, t: q.t }; },   // test hook
      setStage: function (n) { B.stage = clamp(n | 0, 1, 3); },
      stage: function () { return B.stage; },
      deathPieces: function () { return 0; },
      aim: function (o) {   // the live strike points; for the GRAB the baked target nearest to the declared mate
        B.geo = o || {}; if (o && o.reach && B.man) { var rel = (o.reach.x - o.x) / PX(), best = null, bd = 1e9;
          Object.keys(B.man.targets).forEach(function (k) { var d = Math.abs(B.man.targets[k][0] - rel); if (d < bd) { bd = d; best = k; } }); B.reachVar = 'reach@' + best; }
      },
      retarget: function (o, T) { /* baked moves cannot bend mid-move; the GRAB keeps its target */ },
      contacts: function (name) { var k = kOf(name); return contactsOf(resolve(name), name).map(function (v) { return v / k; }); },
      contactsNow: function (T) { var m = moveAt(T); if (!m) return []; return contactsOf(m.key, m.name).map(function (v) { return v / m.k; }); },
      durOf: function (name) { var mv = M(resolve(name)); return mv ? mv.dur / kOf(name) : 0; },
      dur: function (name) { var mv = M(resolve(name)); return mv ? mv.dur : 0; },
      headAt: function (T, x, feetY) { var f = poseAt(T).f; return { x: x + f.head[0] * PX(), y: feetY + f.head[1] * PX() }; },
      crownAt: function (T, x, feetY) { var f = poseAt(T).f, p = f.tip || f.censer; return { x: x + p[0] * PX(), y: feetY + p[1] * PX() }; },
      strideNow: function () { return 0; },
      shakeNow: function (T) { return shakeAt(poseAt(T)); },
      greyNow: function () { return false; },
      openNow: function (T) { var q = poseAt(T === undefined ? B.lastT : T); if (!q.m || q.key !== q.m.key || !ATTACK.test(q.m.name)) return 0; var c = M(q.key).contacts; return q.t >= c[c.length - 1] ? 1 : 0; },
      openLook: function () { return 'rim'; },
      slamAt: function () { return 1140; }, dragAt: function () { return 1700; },
      reset: function () { B.hist = []; B.stage = 1; }
    };
  }
  window.SPRITEBOSS = { load: load };
})();
