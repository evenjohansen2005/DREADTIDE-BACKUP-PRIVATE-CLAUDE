/* THE KIT (docs/redesign/v3/fxkit). One shared set of effects for every page of Pirate Incremental.
   RULE: everything here has a named Roblox recipe (see RECIPES.md beside this file; the recipe book is
   docs/research/2026-12-13-r2-roblox-ui-tech.md). No shaders, no blur, no masks, no blend modes on pictures.
   The ONLY light that adds is a particle picture (Roblox: ParticleEmitter2D, Blend = 1).
   ONE CLOCK drives all motion, so the whole game can freeze or run slow (Roblox has no global time scale and
   TweenService cannot be slowed: there the same clock is one number that every scripted motion reads). */
(function () {
  'use strict';
  var K = window.K = { W: 1280, H: 720, t: 0, real: 0, scale: 1, user: 1, fast: 1 };
  var freezeUntil = 0, slowUntil = 0, slowTo = 1, last = 0, ticks = [], tweens = [], waits = [];

  // ---------- easing
  var E = K.ease = {
    lin: function (p) { return p; },
    out: function (p) { return 1 - Math.pow(1 - p, 3); },
    out5: function (p) { return 1 - Math.pow(1 - p, 5); },
    in: function (p) { return p * p * p; },
    io: function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; },
    back: function (p) { var c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
    elastic: function (p) { return p === 0 || p === 1 ? p : Math.pow(2, -9 * p) * Math.sin((p * 8 - .75) * (2 * Math.PI / 3)) + 1; }
  };
  var R = K.rnd = function (a, b) { return a + Math.random() * (b - a); };
  var lerp = K.lerp = function (a, b, p) { return a + (b - a) * p; };

  // ---------- the clock
  K.onTick = function (fn) { ticks.push(fn); return fn; };
  K.offTick = function (fn) { var i = ticks.indexOf(fn); if (i >= 0) ticks.splice(i, 1); };
  K.freeze = function (ms) { freezeUntil = Math.max(freezeUntil, K.real + ms); };                 // hit-stop: every moving thing holds its frame
  K.slow = function (to, ms) { slowTo = to; slowUntil = K.real + ms; };                           // slow motion for a while
  K.wait = function (ms) { return new Promise(function (ok) { waits.push({ at: K.t + ms, ok: ok }); }); };   // a pause measured on the game clock
  K.tw = function (ms, fn, ease, delay) {                                                        // a tween on the game clock; resolves when done
    return new Promise(function (ok) { tweens.push({ t: -(delay || 0), d: Math.max(1, ms), fn: fn, e: ease || E.out, ok: ok }); });
  };
  function frame(now) {
    var dtR = Math.min(50, now - (last || now)); last = now; K.real += dtR;
    var s = K.user * K.fast; if (K.real < freezeUntil) s = 0; else if (K.real < slowUntil) s *= slowTo;
    K.scale = s; var dt = dtR * s; K.t += dt; K.dtReal = dtR;
    var i, w;
    for (i = tweens.length - 1; i >= 0; i--) {
      w = tweens[i]; w.t += dt; if (w.t < 0) continue;
      var p = Math.min(1, w.t / w.d); w.fn(w.e(p), p);
      if (p >= 1) { tweens.splice(i, 1); w.ok(); }
    }
    for (i = waits.length - 1; i >= 0; i--) if (K.t >= waits[i].at) { w = waits[i]; waits.splice(i, 1); w.ok(); }
    for (i = 0; i < ticks.length; i++) ticks[i](dt, K.t);
    stepFx(dt); stepShake(dtR); draw();
    requestAnimationFrame(frame);
  }

  // ---------- pictures
  var IMG = K.img = {}, tintCache = {};
  K.load = function (map) {                                   // {name: url}; resolves when every picture is in
    return Promise.all(Object.keys(map).map(function (k) {
      return new Promise(function (ok) { var im = new Image(); im.onload = function () { IMG[k] = im; ok(); }; im.onerror = function () { console.warn('missing picture', k); ok(); }; im.src = map[k]; });
    }));
  };
  K.tint = function (name, color) {                           // a white picture in a colour (Roblox: ImageColor3, or the particle's Color)
    if (!color || color === '#FFFFFF') return IMG[name];
    var key = name + color, c = tintCache[key]; if (c) return c;
    var im = IMG[name]; if (!im) return null;
    c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var x = c.getContext('2d');
    x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    return (tintCache[key] = c);
  };

  // ---------- the three effect layers
  //   back: light BEHIND the thing in the middle (rays, halo)          Roblox: ParticleEmitter2D in the page, low ZIndex, Blend 1
  //   add:  light ABOVE everything, even the HUD (sparks, flashes)     Roblox: ParticleEmitter2D in the overlay ScreenGui, Blend 1
  //   top:  solid things above everything (flying coins, confetti)     Roblox: pooled ImageLabels in the overlay ScreenGui
  var L = { back: { p: [], add: true }, add: { p: [], add: true }, top: { p: [], add: false } }, bolts = [];
  K.setup = function (o) {
    K.world = o.world; K.over = o.over; K.textLayer = o.text; K.flashEl = o.flash; K.dimEl = o.dim; K.barT = o.barTop; K.barB = o.barBottom;
    ['back', 'add', 'top'].forEach(function (k) {
      var c = o[k], dpr = Math.min(1.5, window.devicePixelRatio || 1); c.width = K.W * dpr; c.height = K.H * dpr;
      L[k].x = c.getContext('2d'); L[k].x.setTransform(dpr, 0, 0, dpr, 0, 0); L[k].dpr = dpr; L[k].c = c;
    });
    requestAnimationFrame(frame);
  };
  // one particle. o: layer, img, x, y, vx, vy (px/s), g (gravity px/s2), drag, life (ms), s0, s1 (size px), rot, vr (deg/s), a (peak), fin, fout (0..1 of life), frames (flipbook), fps
  K.p = function (o) {
    var q = { layer: o.layer || 'add', img: o.img, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, drag: o.drag || 0, life: o.life || 600, age: -(o.delay || 0),
      s0: o.s0 || 20, s1: o.s1 === undefined ? (o.s0 || 20) : o.s1, rot: o.rot || 0, vr: o.vr || 0, a: o.a === undefined ? 1 : o.a, fin: o.fin === undefined ? .08 : o.fin, fout: o.fout === undefined ? .55 : o.fout,
      frames: o.frames, fps: o.fps || 24, f0: o.f0 || 0, sx: o.sx || 1, hold: !!o.hold, dead: false };
    L[q.layer].p.push(q); return q;
  };
  // a burst of particles from a point. o: n, x, y, sprite, color, speed [a,b], angle (deg, 0 = right, -90 = up), spread (deg), life [a,b], size [a,b], grow (end size factor), g, drag, spin, a, layer
  K.burst = function (o) {
    var im = K.tint(o.sprite || 'spark', o.color), n = o.n || 12, sp = o.speed || [200, 500], lf = o.life || [400, 800], sz = o.size || [10, 26];
    for (var i = 0; i < n; i++) {
      var ang = ((o.angle === undefined ? -90 : o.angle) + R(-.5, .5) * (o.spread === undefined ? 360 : o.spread)) * Math.PI / 180, v = R(sp[0], sp[1]), s = R(sz[0], sz[1]);
      K.p({ layer: o.layer, img: im, x: o.x + R(-1, 1) * (o.rx || 0), y: o.y + R(-1, 1) * (o.ry || 0), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: o.g || 0, drag: o.drag === undefined ? 2.2 : o.drag,
        life: R(lf[0], lf[1]), s0: s, s1: s * (o.grow === undefined ? .2 : o.grow), rot: o.align ? ang * 180 / Math.PI : R(0, 360), vr: o.align ? 0 : R(-1, 1) * (o.spin || 0), a: o.a, fin: o.fin, fout: o.fout, delay: R(0, o.stagger || 0), sx: o.sx });
    }
  };
  // a light that stays until told to go (rays, a halo). Change its fields; set .dead = true to remove.
  K.light = function (o) { var q = K.p(Object.assign({ hold: true, life: 1e12, fin: 0, fout: 0 }, o, { img: K.tint(o.sprite || 'glow', o.color) })); q.a = o.a === undefined ? 1 : o.a; return q; };
  // a ring that runs outward (shockwave)
  K.ring = function (x, y, color, size, ms, layer, a) { K.p({ layer: layer || 'add', img: K.tint('ring', color), x: x, y: y, life: ms || 500, s0: size * .15, s1: size, a: a === undefined ? 1 : a, fin: .02, fout: .7, ease: 1 }); };
  // lightning between two points (Roblox: a Path2D polyline with a white core and a coloured UIShadow glow, redrawn a few times)
  K.bolt = function (x1, y1, x2, y2, color, ms, width) { bolts.push({ x1: x1, y1: y1, x2: x2, y2: y2, c: color, life: ms || 260, age: 0, w: width || 3, seed: Math.random() * 1e6, pts: null, at: -99 }); };
  function boltPts(b) {
    var n = 9, pts = [[b.x1, b.y1]], dx = b.x2 - b.x1, dy = b.y2 - b.y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    for (var i = 1; i < n; i++) { var p = i / n, off = R(-1, 1) * len * .09 * Math.sin(p * Math.PI); pts.push([b.x1 + dx * p + nx * off, b.y1 + dy * p + ny * off]); }
    pts.push([b.x2, b.y2]); return pts;
  }
  function stepFx(dt) {
    var s = dt / 1000;
    ['back', 'add', 'top'].forEach(function (k) {
      var a = L[k].p;
      for (var i = a.length - 1; i >= 0; i--) {
        var q = a[i]; if (q.dead) { a.splice(i, 1); continue; }
        q.age += dt; if (q.age < 0) continue;
        if (!q.hold && q.age >= q.life) { a.splice(i, 1); continue; }
        if (q.drag) { var d = Math.exp(-q.drag * s); q.vx *= d; q.vy *= d; }
        q.vy += q.g * s; q.x += q.vx * s; q.y += q.vy * s; q.rot += q.vr * s;
      }
    });
    for (var j = bolts.length - 1; j >= 0; j--) { bolts[j].age += dt; if (bolts[j].age >= bolts[j].life) bolts.splice(j, 1); }
  }
  function draw() {
    ['back', 'add', 'top'].forEach(function (k) {
      var x = L[k].x, a = L[k].p; x.clearRect(0, 0, K.W, K.H); x.globalCompositeOperation = L[k].add ? 'lighter' : 'source-over';
      for (var i = 0; i < a.length; i++) {
        var q = a[i]; if (q.age < 0 || !q.img && !q.frames) continue;
        var p = q.hold ? 0 : q.age / q.life, al = q.a, sz = q.hold ? q.s0 : lerp(q.s0, q.s1, E.out(p));
        if (!q.hold) { if (p < q.fin) al *= p / q.fin; else if (p > 1 - q.fout) al *= (1 - p) / q.fout; }
        if (al <= 0.004 || sz <= 0.5) continue;
        var im = q.frames ? q.frames[(q.f0 + Math.floor(q.age / 1000 * q.fps)) % q.frames.length] : q.img; if (!im) continue;
        var ar = im.height / im.width;
        x.globalAlpha = Math.min(1, al); x.setTransform(L[k].dpr, 0, 0, L[k].dpr, 0, 0); x.translate(q.x, q.y); if (q.rot) x.rotate(q.rot * Math.PI / 180);
        x.drawImage(im, -sz * q.sx / 2, -sz * ar / 2, sz * q.sx, sz * ar);
      }
      x.setTransform(L[k].dpr, 0, 0, L[k].dpr, 0, 0); x.globalAlpha = 1;
    });
    if (bolts.length) {
      var x = L.add.x; x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round'; x.lineCap = 'round';
      bolts.forEach(function (b) {
        if (!b.pts || K.t - b.at > 55) { b.pts = boltPts(b); b.at = K.t; }
        var al = 1 - b.age / b.life;
        [[b.w * 7, b.c, .18], [b.w * 3, b.c, .5], [b.w, '#FFFFFF', 1]].forEach(function (pass) {
          x.globalAlpha = al * pass[2]; x.strokeStyle = pass[1]; x.lineWidth = pass[0]; x.beginPath(); x.moveTo(b.pts[0][0], b.pts[0][1]);
          for (var i = 1; i < b.pts.length; i++) x.lineTo(b.pts[i][0], b.pts[i][1]); x.stroke();
        });
      });
      x.globalAlpha = 1;
    }
  }

  // ---------- things that fly to where they are counted (Roblox: 20 to 60 pooled ImageLabels moved along a curve by script)
  // o: frames or img, from [x,y], to [x,y], n, size, ms, stagger, spread, onHit(i, n), onDone
  K.fly = function (o) {
    var n = o.n || 10, done = 0;
    for (var i = 0; i < n; i++) (function (i) {
      var a = R(0, Math.PI * 2), d = R(.35, 1) * (o.spread || 130), p0 = o.from, p1 = [p0[0] + Math.cos(a) * d, p0[1] + Math.sin(a) * d * .8 - 40], p3 = o.to,
        p2 = [lerp(p1[0], p3[0], .5) + R(-90, 90), Math.min(p1[1], p3[1]) - R(40, 160)], sz = (o.size || 44) * R(.85, 1.15);
      var q = K.p({ layer: 'top', img: o.img, frames: o.frames, fps: R(22, 34), f0: Math.floor(R(0, 16)), x: p0[0], y: p0[1], s0: sz, s1: sz, hold: true, a: 1, rot: R(-20, 20) });
      var out = o.outMs || 300, ms = (o.ms || 620) * R(.85, 1.2);
      K.tw(out, function (e) { q.x = lerp(p0[0], p1[0], e); q.y = lerp(p0[1], p1[1], e); q.s0 = sz * lerp(.5, 1.1, e); }, E.out5, i * (o.stagger === undefined ? 22 : o.stagger)).then(function () {
        return K.tw(ms, function (e) { var u = 1 - e; q.x = u * u * p1[0] + 2 * u * e * p2[0] + e * e * p3[0]; q.y = u * u * p1[1] + 2 * u * e * p2[1] + e * e * p3[1]; q.s0 = sz * lerp(1.1, .55, e); }, E.in, R(40, 200));
      }).then(function () { q.dead = true; if (o.onHit) o.onHit(i, n); if (++done === n && o.onDone) o.onDone(); });
    })(i);
  };

  // ---------- the camera: shake, flash, dim, movie bars
  var shakeAmt = 0, shakeRot = 0;
  K.shake = function (px, rot) { shakeAmt = Math.max(shakeAmt, px); shakeRot = Math.max(shakeRot, rot === undefined ? px * .03 : rot); };   // Roblox: decaying noise on the root Frame's Position and Rotation
  function stepShake(dtR) {
    if (!K.world) return;
    if (shakeAmt < .05) { if (K.world.style.transform) K.world.style.transform = ''; return; }
    var x = R(-1, 1) * shakeAmt, y = R(-1, 1) * shakeAmt, r = R(-1, 1) * shakeRot;
    K.world.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + r.toFixed(2) + 'deg)';
    var d = Math.exp(-dtR / 110); shakeAmt *= d; shakeRot *= d;
  }
  K.flash = function (color, alpha, ms) {                                                       // Roblox: one full-screen Frame, BackgroundTransparency snapped then eased back to 1
    var el = K.flashEl; el.style.background = color || '#FFFFFF'; el.style.opacity = alpha === undefined ? .8 : alpha;
    var a0 = alpha === undefined ? .8 : alpha; return K.tw(ms || 320, function (e) { el.style.opacity = a0 * (1 - e); }, E.out);
  };
  var dimNow = 0;
  K.dim = function (to, ms) { var a = dimNow; return K.tw(ms || 300, function (e) { dimNow = lerp(a, to, e); K.dimEl.style.opacity = dimNow; }, E.io); };   // Roblox: a black Frame over the painting
  var barNow = 0;
  K.bars = function (on, ms) { var a = barNow, b = on ? 1 : 0; return K.tw(ms || 260, function (e) { barNow = lerp(a, b, e); K.barT.style.transform = 'translateY(' + (-100 + barNow * 100) + '%)'; K.barB.style.transform = 'translateY(' + (100 - barNow * 100) + '%)'; }, E.io); };

  // ---------- text that lands (Roblox: one TextLabel per letter under a UIListLayout, a UIScale per letter driven by the clock, UIStroke + UIShadow)
  // o: x, y (centre), size (max 100: Roblox's font limit), color, stroke, glow, stagger, from (start scale), hit(i, n): called as each letter lands
  K.slam = function (str, o) {
    o = o || {}; var box = document.createElement('div'); box.className = 'k-slam'; box.style.left = (o.x === undefined ? K.W / 2 : o.x) + 'px'; box.style.top = (o.y === undefined ? K.H / 2 : o.y) + 'px';
    box.style.fontSize = Math.min(100, o.size || 72) + 'px'; box.style.color = o.color || '#FFFFFF';
    box.style.webkitTextStroke = (o.strokeW || Math.max(5, (o.size || 72) * .11)) + 'px ' + (o.stroke || '#1A0E05');
    if (o.glow) box.style.textShadow = '0 0 26px ' + o.glow + ', 0 6px 0 rgba(0,0,0,.55)'; else box.style.textShadow = '0 6px 0 rgba(0,0,0,.55)';
    var spans = [], n = 0; str.split('').forEach(function (ch) { var s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; s.style.opacity = 0; box.appendChild(s); if (ch !== ' ') { spans.push(s); n++; } });
    K.textLayer.appendChild(box);
    var st = o.stagger === undefined ? 55 : o.stagger, from = o.from || 3.4, all = [];
    spans.forEach(function (s, i) {
      all.push(K.tw(150, function (e) { s.style.opacity = Math.min(1, e * 3); s.style.transform = 'scale(' + lerp(from, 1, e) + ') rotate(' + lerp((i % 2 ? 1 : -1) * 14, 0, e) + 'deg)'; }, E.in, i * st).then(function () {
        if (o.hit) o.hit(i, n);
        return K.tw(260, function (e) { s.style.transform = 'scale(' + lerp(.78, 1, e) + ',' + lerp(1.22, 1, e) + ')'; }, E.elastic);
      }));
    });
    var h = { el: box, done: Promise.all(all), out: function (ms) { return K.tw(ms || 260, function (e) { box.style.opacity = 1 - e; box.style.transform = 'translate(-50%,-50%) scale(' + lerp(1, 1.15, e) + ')'; }, E.in).then(function () { box.remove(); }); } };
    return h;
  };
  // a small label that pops and floats away ("+125", "LUCKY x5")
  K.pop = function (str, o) {
    o = o || {}; var el = document.createElement('div'); el.className = 'k-pop'; el.textContent = str; el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; el.style.fontSize = (o.size || 34) + 'px'; el.style.color = o.color || '#FFE27A';
    el.style.webkitTextStroke = Math.max(4, (o.size || 34) * .13) + 'px ' + (o.stroke || '#3A1A02'); K.textLayer.appendChild(el);
    var rise = o.rise === undefined ? 70 : o.rise, tilt = R(-7, 7);
    K.tw(170, function (e) { el.style.opacity = 1; el.style.transform = 'translate(-50%,-50%) scale(' + lerp(.3, 1, e) + ') rotate(' + tilt + 'deg)'; }, E.back)
      .then(function () { return K.tw(o.ms || 700, function (e) { el.style.transform = 'translate(-50%,' + (-50 - e * rise) + '%) rotate(' + tilt + 'deg)'; el.style.opacity = e < .6 ? 1 : 1 - (e - .6) / .4; }, E.out); })
      .then(function () { el.remove(); });
  };

  // ---------- a number that counts up and kicks when something lands in it
  K.counter = function (el, value, fmt) {
    var c = { v: value, shown: value, kick: 0 };
    fmt = fmt || K.fmt; el.textContent = fmt(value);
    K.onTick(function (dt) {
      if (c.shown !== c.v) { var d = c.v - c.shown, st = Math.sign(d) * Math.max(1, Math.abs(d) * Math.min(1, dt / 90)); c.shown = Math.abs(d) < 1.5 ? c.v : c.shown + st; el.textContent = fmt(Math.round(c.shown)); }
      if (c.kick > .002) { c.kick *= Math.exp(-dt / 90); el.style.transform = 'scale(' + (1 + c.kick) + ')'; } else if (c.kick) { c.kick = 0; el.style.transform = ''; }
    });
    c.add = function (n) { c.v += n; c.kick = Math.min(.5, c.kick + .16); };
    return c;
  };
  K.fmt = function (n) {
    if (n < 100000) return Math.round(n).toLocaleString('en-US');
    var u = ['K', 'M', 'B', 'T'], i = -1; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
    return (n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + u[i];
  };

  // ---------- a button that answers three ways: it moves, it lights, it sounds (and a phone hums)
  K.button = function (el, fn, o) {
    o = o || {}; var s = { v: 1, to: 1 };
    K.onTick(function () { if (Math.abs(s.v - s.to) > .001) { s.v += (s.to - s.v) * Math.min(1, K.dtReal / 45); el.style.setProperty('--press', s.v.toFixed(3)); } });
    el.addEventListener('pointerdown', function (ev) {
      if (el.classList.contains('off')) return; ev.preventDefault(); K.wake(); s.to = .92;
      var pt = K.pt(ev); K.burst({ layer: 'add', x: pt[0], y: pt[1], n: o.sparks || 7, color: o.color || '#FFE9A8', speed: [120, 380], life: [220, 460], size: [10, 22] });
      K.snd(o.sound || 'ui_tap', o.vol === undefined ? .35 : o.vol, R(.94, 1.08)); K.buzz(8);
      setTimeout(function () { s.to = 1; }, 90); fn(ev, pt);
    });
  };
  K.pt = function (ev) { var r = K.over.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * K.W, (ev.clientY - r.top) / r.height * K.H]; };
  K.buzz = function (pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} };        // Roblox: HapticEffect (UIClick, UINotification, GameplayExplosion)

  // ---------- sound (Roblox: one Sound per cue with Volume and PlaybackSpeed; beds are looped Sounds; ducking is a SoundGroup's Volume)
  var ac = null, buf = {}, loops = {}, fxG, bedG, sfxMap = null;
  K.sounds = function (map) { sfxMap = map; };
  K.muted = false;
  K.wake = function () {
    if (K.muted) return; if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC || !sfxMap) return;
    ac = new AC(); var out = ac.createGain(), clip = ac.createWaveShaper(), curve = new Float32Array(1025);
    for (var i = 0; i < 1025; i++) { var x = (i - 512) / 512; curve[i] = Math.tanh(x * 1.4) / Math.tanh(1.4); }
    out.gain.value = .7; clip.curve = curve; out.connect(clip); clip.connect(ac.destination);
    fxG = ac.createGain(); fxG.gain.value = .85; fxG.connect(out); bedG = ac.createGain(); bedG.connect(out); K.audio = { got: 0, want: Object.keys(sfxMap).length, played: 0 };
    Object.keys(sfxMap).forEach(function (k) {
      fetch(sfxMap[k]).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); })
        .then(function (b) { buf[k] = b; K.audio.got++; if (K.onSound) K.onSound(k); }).catch(function () {});
    });
  };
  K.snd = function (k, vol, rate, delay) {
    if (!ac || !buf[k] || K.muted) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate || 1; g.gain.value = vol === undefined ? 1 : vol;
    s.connect(g); g.connect(fxG); s.start(ac.currentTime + (delay || 0)); K.audio.played++;
  };
  K.loop = function (k, vol, rate, fade) {
    if (!ac || !buf[k]) return; var l = loops[k], t = ac.currentTime;
    if (!l) { if (!(vol > 0)) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.value = .0001; s.connect(g); g.connect(bedG); s.start(); l = loops[k] = { s: s, g: g }; }
    l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(Math.max(.0001, K.muted ? 0 : vol), t, Math.max(.01, (fade === undefined ? .15 : fade) / 3));
    l.s.playbackRate.cancelScheduledValues(t); l.s.playbackRate.setTargetAtTime(rate || 1, t, .08);
  };
  K.mute = function (on) { K.muted = on; if (ac) { if (on) ac.suspend(); else ac.resume(); } };

  // ---------- depth: layers that slide against each other with the pointer and with time (Roblox: ImageLabels in one clipped Frame, each moved by a fraction of one offset)
  K.parallax = function (layers) {
    var mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', function (ev) { var r = K.over.getBoundingClientRect(); tx = ((ev.clientX - r.left) / r.width - .5) * 2; ty = ((ev.clientY - r.top) / r.height - .5) * 2; });
    K.onTick(function (dt, t) {
      mx += (tx - mx) * Math.min(1, K.dtReal / 260); my += (ty - my) * Math.min(1, K.dtReal / 260);
      var dx = mx + Math.sin(t / 5200) * .35, dy = my + Math.cos(t / 6700) * .25;
      layers.forEach(function (l) { l.ox = -dx * l.depth; l.oy = -dy * l.depth * .6; if (l.el) l.el.style.transform = 'translate(' + l.ox.toFixed(2) + 'px,' + l.oy.toFixed(2) + 'px)' + (l.extra || ''); });
    });
    return layers;
  };
})();
