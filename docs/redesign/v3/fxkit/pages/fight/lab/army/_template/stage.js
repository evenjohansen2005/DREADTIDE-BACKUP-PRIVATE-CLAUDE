/* STAGE: the shared starter for army pieces (Opus 5.5 lead, owner entry 185). One 1280x720 canvas, 2 screen px per art px.
   Provides: the deck layers, the round-2 chests (7-rung ladders), the font, drawing helpers, and a seekable clock for filming.
   Your piece defines window.PIECE = { dur: ms, init(STAGE) optional, draw(ctx, t, STAGE) } in piece.js. */
(function () {
  'use strict';
  var W = 1280, H = 720, S = 2, LAB = '../../';
  var SHOTS = {}; var cv = document.getElementById('c'); cv.width = W; cv.height = H; var ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
  var IMGS = {}, pending = 0, readyFns = [], isReady = false, errors = [];
  function load(name, src) { pending++; var im = new Image(); im.onload = done; im.onerror = function () { errors.push('missing ' + src); done(); }; im.src = src; IMGS[name] = im; }
  function done() { if (--pending === 0) { isReady = true; readyFns.forEach(function (f) { f(); }); } }
  ['sky', 'ship', 'deck', 'us'].forEach(function (n) { load('deck-' + n, LAB + 'chest/deck-' + n + '.png'); });
  ['r2a', 'r2b', 'r2c', 'r2d'].forEach(function (c) {
    for (var k = 1; k <= 7; k++) load(c + '-rung' + k, LAB + 'chestswarm/' + c + '/ladder-' + k + '.png');
    load(c + '-open7', LAB + 'chestswarm/' + c + '/ladder-open-7.png');
    ['c1', 'c2'].forEach(function (v) { load(c + '-' + v + '-closed', LAB + 'chestswarm/' + c + '/' + v + '-closed.png'); load(c + '-' + v + '-open', LAB + 'chestswarm/' + c + '/' + v + '-open.png'); });
  });
  var font = new FontFace('Jersey 25', 'url(' + LAB + '../../shared/jersey25.woff2)'); pending++;
  font.load().then(function (f) { document.fonts.add(f); done(); }, function () { errors.push('font'); done(); });
  var R = { COMMON: '#C8D0DC', UNCOMMON: '#5CE06A', RARE: '#4AA0FF', EPIC: '#B060FF', LEGENDARY: '#FFD23C', MYTHICAL: '#FF2E63', CAL_NAVY: '#0B1026', CAL_TEAL: '#19D3C5', CAL_FOAM: '#E8FFF9' };
  var STAGE = {
    W: W, H: H, S: S, ctx: ctx, img: function (n) { return IMGS[n]; }, R: R, errors: errors,
    /* the deck at 2x; o = { zoom: 1|1.5|2|3 (whole steps only, about cx, cy), cx, cy, dx, dy (shake, whole px), tint: css colour, tintA } */
    drawDeck: function (c, o) {
      o = o || {}; var z = o.zoom || 1, cx = o.cx || W / 2, cy = o.cy || H / 2;
      c.save(); c.translate(Math.round((o.dx || 0)), Math.round((o.dy || 0)));
      if (z !== 1) { c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy); }
      ['sky', 'ship', 'deck', 'us'].forEach(function (n) { var im = IMGS['deck-' + n]; if (im && im.width) c.drawImage(im, 0, 0, W, H); });
      if (o.tint) { c.globalAlpha = o.tintA == null ? 0.35 : o.tintA; c.fillStyle = o.tint; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      c.restore();
    },
    /* a chest sprite: chest = 'r2a'..'r2d', rung 1..7 (COMMON..CALAMITY, closed), or 'open7', or 'c1-open' etc. */
    chest: function (chest, rung) { return IMGS[chest + (typeof rung === 'number' ? '-rung' + rung : '-' + rung)]; },
    /* draw an image at an integer scale with its bottom-centre at (x, y) */
    sprite: function (c, im, x, y, scale) { if (!im || !im.width) return; scale = scale || S; var w = im.width * scale, h = im.height * scale; c.drawImage(im, Math.round(x - w / 2), Math.round(y - h), w, h); },
    letterbox: function (c, a) { var h = Math.round(H / 2 * Math.max(0, Math.min(1, a))); c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); },
    text: function (c, s, x, y, px, fill, outline, align) { c.font = px + "px 'Jersey 25'"; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (outline) { c.lineWidth = Math.max(4, px / 7); c.strokeStyle = outline; c.strokeText(s, Math.round(x), Math.round(y)); } c.fillStyle = fill; c.fillText(s, Math.round(x), Math.round(y)); },
    ease: { out: function (k) { return 1 - Math.pow(1 - k, 3); }, in: function (k) { return k * k * k; }, inOut: function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }, back: function (k) { var s = 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); } },
    clamp01: function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; },
    seg: function (t, a, b) { return STAGE.clamp01((t - a) / (b - a)); },
    /* ROUND 2 (lesson from a08/a09/a13): ONE pixel size per shot. STAGE.shot(k) gives a small art canvas (W/k x H/k, e.g. k=4 -> 320x180, k=6 -> 214x120),
       cleared, smoothing off; draw the whole shot into it in ART pixels, then STAGE.present(ctx, k) scales it up once by the whole number k. */
    shot: function (k) { k = k || 4; var sc = SHOTS[k]; if (!sc) { sc = document.createElement('canvas'); sc.width = Math.ceil(W / k); sc.height = Math.ceil(H / k); SHOTS[k] = sc; }
      var x = sc.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.clearRect(0, 0, sc.width, sc.height); return x; },
    present: function (c, k, ox, oy) { k = k || 4; var sc = SHOTS[k]; if (!sc) return; c.imageSmoothingEnabled = false; c.drawImage(sc, Math.round(ox || 0), Math.round(oy || 0), sc.width * k, sc.height * k); }
  };
  window.STAGE = STAGE;
  var start = 0, seekT = null, running = true;
  function frame(now) {
    if (!isReady || !window.PIECE) { requestAnimationFrame(frame); return; }
    if (!start) start = now; var P = window.PIECE, t = seekT != null ? seekT : (now - start) % P.dur;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, W, H); P.draw(ctx, t, STAGE);
    if (running) requestAnimationFrame(frame);
  }
  STAGE.ready = function (fn) { if (isReady) fn(); else readyFns.push(fn); };
  STAGE.ready(function () { if (window.PIECE && window.PIECE.init) window.PIECE.init(STAGE); });
  requestAnimationFrame(frame);
  /* filming API: PIECEAPI.seek(ms) draws exactly that moment and stops the live loop */
  window.PIECEAPI = { ready: function () { return isReady && !!window.PIECE; }, dur: function () { return window.PIECE ? window.PIECE.dur : 0; },
    seek: function (ms) { running = false; seekT = ms; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, W, H); window.PIECE.draw(ctx, ms, STAGE); return true; },
    play: function () { seekT = null; running = true; start = 0; requestAnimationFrame(frame); }, errors: errors };
})();
