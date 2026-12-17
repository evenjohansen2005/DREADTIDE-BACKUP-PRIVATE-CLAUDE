/* REVEALKIT SEALS (D2): the chest arrives BOUND; each seal is one chance to climb (Starr Drops' orbs put ON the chest).
   Chains across the front, one wax seal per chance in a row (count them at a glance), 4 qualities: 0 iron wax, 1 gold wax, 2 gem seal, 3 kraken-beak.
   Each seal: idle, glowing NEXT (+ a bobbing TAP hand), STRAIN (3 crack stages; the same frames whether or not it climbs), SNAP (wax bursts, chain whips loose and falls).
   Art: revealkit-art/seals (manifest names seal_<q>_idle|next|crack|snap, chain) swaps in when it lands; until then, the placeholder below.
   Beats (k = 'seal'): wait {i} over d | strain {i, key} over d | snap {i, from, to, dbl} (the RESOLVE frame) | allfall (the last seal: every chain drops)
   RK.SEALS = { draw(g, S, t, box, o) }   box = { x (centre), y (seam row), w (chest width), s (screen px per chest px), n, q } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R;
  var Q = [{ wax: '#7A7480', hi: '#B8B4C4', dk: '#3A3644', mark: '#1E1A26', chain: '#6A6A78' }, { wax: '#E8A818', hi: '#FFE890', dk: '#8A5008', mark: '#5A2C04', chain: '#C89030' },
    { wax: '#3A9EE8', hi: '#C8F0FF', dk: '#1A4A8A', mark: '#0C2448', chain: '#A8B4C8', gem: 1 }, { wax: '#1C6A78', hi: '#7AF0E4', dk: '#0B2A3A', mark: '#E8FFF9', chain: '#2E8A8A', beak: 1 }];
  var CACHE = {};
  /* a seal sprite in art px (13x13) for quality q, state: 0 idle, 1 lit, 2..4 crack stages */
  function sealSpr(q, st) { var key = q + '|' + st; if (CACHE[key]) return CACHE[key]; var c = Q[q];
    return (CACHE[key] = U.bake(15, 15, function (g) {
      var px = function (x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
      for (var y = 0; y < 15; y++) for (var x = 0; x < 15; x++) { var dx = x - 7, dy = y - 7, d = Math.sqrt(dx * dx + dy * dy), bump = 6.2 + Math.sin(Math.atan2(dy, dx) * 7) * 0.6;
        if (d <= bump + 1) px(x, y, '#140C1C'); if (d <= bump) px(x, y, st === 1 ? c.hi : c.wax); if (d <= bump && (dx + dy > 4)) px(x, y, st === 1 ? c.wax : c.dk); if (d <= bump && dx + dy < -6) px(x, y, c.hi); }
      /* the skull mark (or the gem / the beak) */
      if (c.gem) { [[6, 5], [7, 5], [8, 5], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [6, 7], [7, 7], [8, 7], [7, 8]].forEach(function (p) { px(p[0], p[1] + 1, '#FFFFFF'); }); px(6, 6, '#C8F0FF'); }
      else if (c.beak) { [[5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [6, 6], [7, 6], [8, 6], [7, 7], [6, 9], [7, 9], [8, 9], [7, 10]].forEach(function (p) { px(p[0], p[1], c.mark); }); }
      else { [[5, 4], [6, 4], [7, 4], [8, 4], [9, 4], [4, 5], [5, 5], [7, 5], [9, 5], [10, 5], [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [10, 6], [5, 7], [6, 7], [8, 7], [9, 7], [6, 8], [7, 8], [8, 8], [6, 9], [8, 9]].forEach(function (p) { px(p[0], p[1], c.mark); }); px(5, 5, c.wax); px(9, 5, c.wax); }
      if (st >= 2) { var CR = [[[7, 1], [7, 2], [6, 3], [6, 4], [7, 5]], [[11, 7], [10, 8], [9, 8], [8, 9], [9, 10], [9, 11]], [[3, 9], [4, 9], [5, 10], [4, 11], [5, 12], [6, 12], [2, 6], [3, 6]]];
        for (var s = 0; s < st - 1 && s < 3; s++) CR[s].forEach(function (p) { px(p[0], p[1], '#FFF4D8'); px(p[0] + 1, p[1], '#140C1C'); }); }
    })); }
  function seatX(box, i) { var n = box.n, span = Math.min(box.w * 0.82, n * 17); return box.x + (n === 1 ? 0 : (i / (n - 1) - 0.5) * span * box.s); }
  var QN = ['iron', 'gold', 'gem', 'kraken'];
  function frameOf(name, i) { return RK.ART.frame('seals', name, i); }
  function blit(g, f, x, y, k) { g.drawImage(f.img, f.sx, f.sy, f.w, f.h, R(x - f.ax * k), R(y - f.ay * k), f.w * k, f.h * k); }
  function draw(g, S, t, box, o) {
    o = o || {}; var n = box.n, q = box.q, s = box.s, snaps = {}, strains = {}, waits = {}, art = RK.ART.has('seals', 'seal_' + QN[q] + '_idle');
    S.of('seal').forEach(function (b) { if (b.a === 'snap') snaps[b.p.i] = b; if (b.a === 'strain') strains[b.p.i] = b; if (b.a === 'wait') waits[b.p.i] = b; });
    var allfall = S.last('seal', t, 'allfall'), fa = allfall ? t - allfall.t : -1;
    if (!art) return drawP(g, S, t, box, o, snaps, strains, waits, fa);
    var small = n >= 5 ? '_small' : '', qn = QN[q], cy = box.y, seats = []; for (var i = 0; i < n; i++) seats.push(seatX(box, i));
    /* the chain: one segment per seal (cut when that seal snaps); after the last seal every piece falls */
    var ch = frameOf('chain_' + qn, 0), x0 = box.x - box.w * s * 0.5 - 2 * s, x1 = box.x + box.w * s * 0.5 + 2 * s;
    if (ch && fa < 0) for (i = 0; i < n; i++) { var sp = snaps[i]; if (sp && sp.t <= t) continue; var a0 = i === 0 ? x0 : (seats[i - 1] + seats[i]) / 2, a1 = i === n - 1 ? x1 : (seats[i] + seats[i + 1]) / 2;
      for (var x = a0; x < a1; x += 8 * s) { var w = Math.min(8 * s, a1 - x); g.drawImage(ch.img, ch.sx + 1, ch.sy, Math.max(1, Math.round(w / s)), ch.h, U.snap(x, 2), U.snap(cy - 4 * s, 2), Math.round(w / s) * s, ch.h * s); } }
    if (fa >= 0 && fa < 900) { for (var c = 0; c < 10; c++) { var pf = frameOf('chain_pieces_' + qn, c % 4); if (!pf) break; var px = U.lerp(x0, x1, (c + 0.5) / 10) + (U.hash(c, 3) - 0.5) * 40 * fa / 300, py = cy + fa * fa * 0.0016 * (1 + U.hash(c, 4)) - Math.sin(Math.min(1, fa / 200) * Math.PI) * 20; g.save(); g.globalAlpha = 1 - U.step3(fa / 900); blit(g, pf, px, py, s); g.restore(); } }
    for (i = 0; i < n; i++) {
      var sx = seats[i], spn = snaps[i], str = strains[i], wt = waits[i], dx = 0, dy = 0, f = null;
      if (spn && spn.t <= t) { var a = t - spn.t;
        if (spn.p.dbl) { var di = Math.floor(a / 71); if (di < 5) { f = frameOf('seal_' + qn + '_double', di); if (f) blit(g, f, sx, cy, s); } var dw = frameOf('double_word', 0); if (dw && a < 1500) { var sq = a < 100 ? U.eb(a / 100, 2.5) : 1; g.save(); g.translate(R(box.x), R(cy - box.h * 0.9 - 30)); g.scale(sq, sq); g.drawImage(dw.img, dw.sx, dw.sy, dw.w, dw.h, -dw.w, -dw.h, dw.w * 2, dw.h * 2); g.restore(); } continue; }
        var fi = Math.floor(a / 83); if (fi < 4) { f = frameOf('seal_' + qn + '_snap' + small, fi); if (f) blit(g, f, sx, cy, s); } continue; }
      if (str && t >= str.t) { var su = U.clamp((t - str.t) / str.d, 0, 0.999), j = Math.floor(t / 33); f = frameOf('seal_' + qn + '_crack' + small, Math.floor(su * 3)); dx = U.snap((U.hash(j, i) - 0.5) * 2 * (1 + su * 3), 2); dy = U.snap((U.hash(j, i + 5) - 0.5) * 2 * su * 2, 2); }
      else if (wt && t >= wt.t) f = frameOf('seal_' + qn + '_next' + small, Math.floor((t - wt.t) / 166) % 2);
      else f = frameOf('seal_' + qn + '_idle' + small, 0);
      if (f) blit(g, f, sx + dx, cy + dy, s);
      if (wt && t >= wt.t && t < wt.t + wt.d && !(str && t >= str.t) && o.tap !== false) { var bob = Math.abs(Math.sin((t - wt.t) / 180)) * 10; hand(g, sx + 6 * s, cy + 6 * s + bob); }
    }
  }
  function drawP(g, S, t, box, o, snaps, strains, waits, fa) {
    var n = box.n, q = box.q, s = box.s, c = Q[q];

    /* the chains: one across the seam, two straps down; a broken seal leaves its section slack (falls) */
    var cy = box.y, x0 = box.x - box.w * s * 0.5 - 2 * s, x1 = box.x + box.w * s * 0.5 + 2 * s;
    var left = 0; for (var k = 0; k < n; k++) if (!(snaps[k] && snaps[k].t <= t)) left++;
    if (fa < 0 || fa < 500) {
      var drop = fa >= 0 ? fa * fa * 0.004 : 0;
      if (left > 0 || fa >= 0) for (var lx = x0; lx < x1; lx += 4 * s) { var link = Math.floor((lx - x0) / (4 * s)), sag = left === 0 ? drop + Math.sin(link) * 4 : 0;
        U.rect(g, U.snap(lx, 2), U.snap(cy - s + sag, 2), 3 * s, 2 * s, '#140C1C'); U.rect(g, U.snap(lx + (link % 2 ? s : 0), 2), U.snap(cy - s / 2 + sag, 2), 2 * s, s, c.chain); }
    }
    for (var i = 0; i < n; i++) {
      var sx = seatX(box, i), sy = cy, sp = snaps[i], str = strains[i], wt = waits[i], state = 0, dx = 0, dy = 0;
      if (sp && sp.t <= t) { /* SNAP: the wax bursts into chunks, two chain ends whip loose */
        var a = t - sp.t; if (a > 900) continue; var big = sp.p.dbl ? 1.8 : 1;
        for (var p = 0; p < 9; p++) { var an = U.hash(i * 9 + p, sp.t) * Math.PI * 2, v = (240 + U.hash(p, i) * 360) * big, x = sx + Math.cos(an) * v * a / 1000, y = sy + Math.sin(an) * v * a / 1000 * 0.7 + 1400 * (a / 1000) * (a / 1000);
          U.prect(g, x, y, 2 * s, 2 * s, p % 3 === 0 ? c.hi : p % 3 === 1 ? c.wax : c.dk); }
        for (var e = -1; e <= 1; e += 2) { var wl = Math.min(1, a / 160); for (var L = 0; L < 5; L++) { var ang = (e < 0 ? Math.PI : 0) + e * (0.3 + wl * 1.2 + L * 0.15 * wl), xx = sx + Math.cos(ang) * L * 3 * s, yy = sy + Math.sin(ang) * L * 3 * s + a * a * 0.0012 * L; U.rect(g, U.snap(xx, 2), U.snap(yy, 2), 2 * s, 2 * s, L % 2 ? c.chain : '#140C1C'); } }
        continue; }
      if (str && t >= str.t) { var su = (t - str.t) / str.d; state = su < 0.33 ? 2 : su < 0.66 ? 3 : 4; var j = Math.floor(t / 33); dx = (U.hash(j, i) - 0.5) * 2 * (1 + su * 3) * (s / 2); dy = (U.hash(j, i + 5) - 0.5) * 2 * su * (s / 2); }
      else if (wt && t >= wt.t) state = Math.floor((t - wt.t) / 200) % 2 ? 1 : 0;
      var spr = sealSpr(q, state), sc = s * (state >= 2 ? 1 + 0.06 * (state - 1) : 1);
      if (state === 1 || state >= 2) { g.save(); g.globalAlpha = state >= 2 ? 0.5 : 0.7; U.pdisc(g, sx, sy, 11 * s, U.rgba(c.hi, 0.35), 2); g.restore(); }
      g.drawImage(spr, R(sx - 7.5 * sc + dx), R(sy - 7.5 * sc + dy), R(15 * sc), R(15 * sc));
      /* the TAP hand on the next seal (only while waiting, never inside a set piece) */
      if (wt && t >= wt.t && t < wt.t + wt.d && !(str && t >= str.t) && o.tap !== false) { var bob = Math.abs(Math.sin((t - wt.t) / 180)) * 10; hand(g, sx + 6 * s, sy + 8 * s + bob); }
    }
    /* the luck aura on the remaining seals (an event made them stronger) */
  }
  var HAND = null;
  function hand(g, x, y) { if (!HAND) HAND = U.bake(9, 11, function (h) { var rows = ['...##....', '..#WW#...', '..#WW#...', '..#WW###.', '.##WW#WW#', '#WWWWWWW#', '#WWWWWWW#', '#WWWWWWW#', '.#WWWWW#.', '..#WWW#..', '...###...']; rows.forEach(function (r, y2) { for (var x2 = 0; x2 < r.length; x2++) { if (r[x2] === '#') { h.fillStyle = '#140C1C'; h.fillRect(x2, y2, 1, 1); } else if (r[x2] === 'W') { h.fillStyle = '#F4ECD8'; h.fillRect(x2, y2, 1, 1); } } }); }); g.drawImage(HAND, R(x), R(y), 18, 22); }
  RK.SEALS = { draw: draw, seatX: seatX, Q: Q };
})();
