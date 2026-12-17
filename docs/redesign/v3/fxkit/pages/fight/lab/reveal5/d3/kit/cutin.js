/* REVEALKIT CUTIN (d3): comic panels that slide in from the edges, holding a crew bust with an expression and a LIGHT.
   D3 is REACTION-FIRST: from EPIC up a step starts on a FACE lit by the coming tier's light, before we see the chest (the Spielberg face).
   Beats (m: 'cutin', a: 'panel'): { who: 'captain'|'brakka'|'tide'|'wren', expr: 'grin'|'wow'|'joy'|'terror'|'determined'|'bored'|'stunned',
     light: null|'goldLow'|'redHigh'|'tierLow', tier, x, y, w, h (screen rect), from: 'left'|'right'|'top'|'bottom', slant (px), tilt (rad), shake (px), lines: tier colour }
   Busts come from the artists (brief 138, busts/: <who>_<expr>[_goldlow|_redhigh]) as they land; until then the people builder's head
   (shared/people.js, 28x28 bust) is drawn big with the builder's own face expression, plus overlays (sweat, tears, star eyes).
   RK.CUTIN.draw(ctx, plan, t)       every panel running at t, in beat order (later panels on top: a comic page)
   RK.CUTIN.bust(who, expr, light)   -> canvas (cached) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P, R = Math.round;
  var FACE = { grin: { e: 'happy', m: 'grin' }, wow: { e: 'wide', m: 'oh' }, joy: { e: 'shut', m: 'grin' }, terror: { e: 'hit', m: 'oh' }, determined: { e: 'keen', m: 'grit' }, bored: { e: 'tired', m: 'line' }, stunned: { e: 'wide', m: 'grin' } };
  var CACHE = {};
  function handle(who, expr) {
    var PE = window.PEOPLE; if (!PE || !PE.loaded) return null;
    var h = who === 'captain' ? (window.DJ && DJ.hero) || PE.avatar() : PE.crewmate(who), rc = {}, k;
    for (k in h.rc) rc[k] = h.rc[k]; rc.face = FACE[expr] || FACE.wow;
    return { rc: rc, kind: h.kind, id: h.id + '_' + expr, name: h.name };
  }
  function bust(who, expr, light) {
    var key = who + '|' + expr + '|' + light; if (CACHE[key]) return CACHE[key];
    var AX = { grin: 'grin', wow: 'wow', joy: 'tears', terror: 'terror', determined: 'det', stunned: 'wow', bored: 'det' }[expr] || 'wow';
    var LX = light === 'goldLow' ? '_goldlow' : light === 'redHigh' ? '_redhigh' : '';
    var art = RK.ART.get('busts', who + '_' + AX + LX) || RK.ART.get('busts', who + '_' + AX);
    if (art) { var a = P.canvas(art.frameW, art.frameH); RK.ART.draw(a.getContext('2d'), art, 0, art.anchor[0], art.anchor[1], 1); a.isArt = true; return (CACHE[key] = a); }
    var h = handle(who, expr); if (!h) return null;
    var c = P.canvas(28, 28), g = c.getContext('2d'); window.PEOPLE.draw(g, h, 0, 0, { size: 'bust', k: 1 });
    if (light) {   /* the light: hard bands from below (gold) or above (red) laid over the face, and the opposite side in shadow */
      var L = P.canvas(28, 28), lg = L.getContext('2d'); lg.drawImage(c, 0, 0); lg.globalCompositeOperation = 'source-atop';
      var col = light === 'redHigh' ? '#FF2E63' : light === 'tealLow' ? '#19D3C5' : '#FFD23C', dark = light === 'redHigh' ? '#14040C' : '#1A0E04';
      if (light === 'redHigh') { lg.fillStyle = U.rgba(col, 0.55); lg.fillRect(0, 0, 28, 7); lg.fillStyle = U.rgba(col, 0.3); lg.fillRect(0, 7, 28, 5); lg.fillStyle = U.rgba(dark, 0.45); lg.fillRect(0, 19, 28, 9); }
      else { lg.fillStyle = U.rgba(col, 0.6); lg.fillRect(0, 22, 28, 6); lg.fillStyle = U.rgba(col, 0.32); lg.fillRect(0, 16, 28, 6); lg.fillStyle = U.rgba(dark, 0.4); lg.fillRect(0, 0, 28, 7); }
      c = L;
    }
    if (window.PEOPLE.loaded) CACHE[key] = c;
    return c;
  }
  function draw(ctx, plan, t) {
    plan.on(t, 'cutin', 'panel').forEach(function (o) { panel(ctx, o.b.p, o.age, o.b.d, t); });
  }
  function panel(ctx, p, age, d, t) {
    var inn = U.eo(U.clamp(age / 200, 0, 1)), out = U.ei(U.clamp((age - (d - 200)) / 200, 0, 1)), off = 1 - inn + out;
    var dx = p.from === 'left' ? -off * (p.x + p.w + 60) : p.from === 'right' ? off * (1280 - p.x + 60) : 0, dy = p.from === 'top' ? -off * (p.y + p.h + 60) : p.from === 'bottom' ? off * (720 - p.y + 60) : 0;
    var sh = p.shake ? [R((U.hash(Math.floor(t / 40), 1) - 0.5) * 2 * p.shake / 2) * 2, R((U.hash(Math.floor(t / 40), 2) - 0.5) * 2 * p.shake / 2) * 2] : [0, 0];
    var x = R(p.x + dx + sh[0]), y = R(p.y + dy + sh[1]), w = p.w, h = p.h, sl = p.slant === undefined ? 40 : p.slant;
    ctx.save();
    if (p.tilt) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(p.tilt); ctx.translate(-(x + w / 2), -(y + h / 2)); }
    function shape(o) { ctx.beginPath(); ctx.moveTo(x + sl - o, y - o); ctx.lineTo(x + w + o, y - o); ctx.lineTo(x + w - sl + o, y + h + o); ctx.lineTo(x - o, y + h + o); ctx.closePath(); }
    shape(10); ctx.fillStyle = '#07060E'; ctx.fill();
    shape(4); ctx.fillStyle = p.edge || '#F4ECD8'; ctx.fill();
    shape(0); ctx.save(); ctx.clip();
    /* inside: a dark field, speed lines in the tier colour rushing behind the face */
    ctx.fillStyle = p.bg || '#140C1C'; ctx.fillRect(x - sl, y, w + sl * 2, h);
    RK.FX.speedLines(ctx, x + w / 2, y + h * 0.55, t, { n: 26, col: p.lines || '#FFD23C', col2: '#FFFFFF', r0: Math.min(w, h) * 0.32, a: 0.5 });
    var b = bust(p.who, p.expr, p.light);
    if (p.expr === 'terror') { var wc = RK.ART.get('busts', p.who + (p.light === 'redHigh' ? '_wind_redhigh_' : '_wind_') + (Math.floor(t / 125) % 3)); if (wc) { var key2 = wc.name; if (!CACHE[key2]) { var c2 = P.canvas(wc.frameW, wc.frameH); RK.ART.draw(c2.getContext('2d'), wc, 0, wc.anchor[0], wc.anchor[1], 1); c2.isArt = true; CACHE[key2] = c2; } b = CACHE[key2]; } }
    if (b) {
      var k = b.isArt ? Math.max(2, Math.min(3, Math.floor(h * 1.0 / b.height))) : Math.max(4, Math.floor((h * 1.02) / 28 / 2) * 2), bw = b.width * k, bh = b.height * k;
      var bob = p.expr === 'joy' ? R(Math.abs(Math.sin(t / 130)) * -8) : 0, bx = R(x + w / 2 - bw / 2 + (p.bx || 0)), by = R(y + h - bh + (b.isArt ? Math.max(0, bh - h) * 0.35 : k * 2) + bob);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(b, bx, by, bw, bh);
      overlays(ctx, p, bx, by, k, t, b.isArt);
    }
    ctx.restore();
    ctx.restore();
  }
  /* expression extras on the placeholder busts (the artists' busts carry their own) */
  function overlays(ctx, p, bx, by, k, t, isArt) {
    if (isArt) return;
    var e = p.expr;
    if (e === 'wow' || e === 'stunned') { [[10, 13], [17, 13]].forEach(function (q) { RK.FX.sparkle(ctx, bx + q[0] * k, by + q[1] * k, 1, (Math.floor(t / 120) % 2) ? '#FFFFFF' : '#FFE680', k / 2); }); }
    if (e === 'joy') { for (var i = 0; i < 4; i++) { var a = (t + i * 140) % 560 / 560; [-1, 1].forEach(function (s) { ctx.fillStyle = '#8AD8FF'; ctx.fillRect(R(bx + (14 + s * 6 + s * a * 8) * k), R(by + (14 + a * 10) * k), k, k); }); } }
    if (e === 'terror') { for (var j = 0; j < 3; j++) { var a2 = (t + j * 200) % 600 / 600; ctx.fillStyle = '#CDE8FF'; ctx.fillRect(R(bx + (22 + a2 * 10) * k), R(by + (6 + j * 3 - a2 * 4) * k), k, R(k * 1.5)); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(R(bx + (22 + a2 * 10) * k), R(by + (6 + j * 3 - a2 * 4) * k), R(k / 2), R(k / 2)); } }
    if (e === 'bored') { ctx.fillStyle = 'rgba(244,236,216,0.8)'; ctx.fillRect(R(bx + 24 * k), R(by + 4 * k), k * 2, k); }
  }
  RK.CUTIN = { draw: draw, bust: bust, panel: panel, FACE: FACE };
})();
