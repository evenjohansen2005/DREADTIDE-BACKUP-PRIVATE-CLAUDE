/* REVEALKIT / SEALS: the chest arrives bound; each wax seal is one CHANCE (Starr Drops' orbs, put ON the chest). D1, brief 140.
   A chain runs across the chest's lower front; the seals sit on it like a row of medallions (count them at a glance, no number).
   Qualities: 0 iron wax (REGULAR) | 1 gold wax (GOLD) | 2 gem seal (DIAMOND, RUBY, DEEP-SEA) | 3 kraken-beak (KRAKEN'S).
   Beats on module 'SEALS':
     show   { n, q }            the seals appear with the chest (they clank on in sequence)
     ready  { k, prompt }       seal k glows as the NEXT one (2-frame pulse) and a small TAP hand bobs over it (prompt)
     strain { k, ms }           the seal jolts, cracks grow across the wax, the luck light seeps in.  NEVER carries the outcome:
                                the strain is drawn from (k, ms, t) only, so a seal that climbs and one that does not look identical until the snap.
     snap   { k, kind }         'exhale' (no climb: the wax pops, its chain piece drops, a soft puff) | 'surge' (the wax bursts in the tier light)
                                | 'double' (it EXPLODES: bigger burst, more pieces)
     fall   {}                  every remaining chain falls at once (the last seal: the lid is free)
     hide   {}
   Artists' art (revealkit-art/seals: '<iron|gold|gem|kraken>_idle|_next|_crack', 'chain_link') replaces the placeholders by name.
   RK.SEALS.draw(g, tl, t, box, light) with box = { x0, y0, w, h } of the chest in world-canvas px; light = the tier colour for a surge. */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var SE = RK.SEALS = {};
  var QN = ['iron', 'gold', 'gem', 'kraken'];
  var WAX = [['#16131C', '#3A3C4C', '#5C6070', '#8A90A2', '#C6CEDC'], ['#3A1C04', '#A4600E', '#E0A830', '#FFD870', '#FFF6C8'], ['#2A0612', '#7E0E2A', '#B81838', '#E23A52', '#FF9AA6'], ['#1E0620', '#5A1658', '#8E2A80', '#C058A6', '#FFA8D4']];
  var MARK = ['.###.', '#.#.#', '#####', '.#.#.'];
  var CACHE = {};
  function sealArt(q, stage) {
    var key = q + '|' + stage; if (CACHE[key]) return CACHE[key];
    var r = 6, N = r * 2 + 3, c = U.canvas(N, N), g = c.g, cx = N / 2, P = WAX[q];
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var dx = x + 0.5 - cx, dy = y + 0.5 - cx, d = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx), rr = r + (U.hash(R((an + 4) * 4), q) < 0.4 ? 0.6 : 0);
      if (d > rr + 1) continue;
      if (d > rr) { g.fillStyle = P[0]; g.fillRect(x, y, 1, 1); continue; }
      var lt = (-dx - dy) / (d || 1); g.fillStyle = d > rr - 1.6 ? (lt > 0.3 ? P[3] : P[1]) : (lt > 0.4 && d > r * 0.5 ? P[3] : P[2]); g.fillRect(x, y, 1, 1);
    }
    var mx = Math.floor(cx) - 2, my = Math.floor(cx) - 2;
    if (q === 2) { g.fillStyle = P[0]; g.fillRect(mx, my, 5, 5); g.fillStyle = '#5CF0E0'; g.fillRect(mx + 1, my + 1, 3, 3); g.fillStyle = '#FFFFFF'; g.fillRect(mx + 1, my + 1, 1, 1); }
    else if (q === 3) { g.fillStyle = '#140612'; g.fillRect(mx + 1, my, 3, 1); g.fillRect(mx, my + 1, 5, 2); g.fillRect(mx + 1, my + 3, 3, 1); g.fillRect(mx + 2, my + 4, 1, 1); g.fillStyle = '#FFE0A0'; g.fillRect(mx + 1, my + 1, 1, 1); g.fillRect(mx + 3, my + 1, 1, 1); }
    else for (var j = 0; j < 4; j++) for (var i = 0; i < 5; i++) if (MARK[j][i] === '#') { g.fillStyle = P[0]; g.fillRect(mx + i, my + j, 1, 1); }
    if (stage > 0) { g.fillStyle = '#FFF4DA'; var pts = [[cx, 1], [cx - 1, 4], [cx + 1, 6], [cx - 1, 9], [cx, 12]]; for (var s = 0; s < Math.min(pts.length, stage * 2); s++) g.fillRect(R(pts[s][0]), pts[s][1], 1, 2);
      if (stage >= 2) { g.fillRect(2, R(cx), 3, 1); g.fillRect(N - 5, R(cx) + 1, 3, 1); } if (stage >= 3) { g.fillRect(4, 3, 1, 2); g.fillRect(N - 5, N - 5, 1, 2); } }
    return (CACHE[key] = c);
  }
  function link(g, x, y, k, vert, col) {
    if (vert) { U.box(g, x - k, y - 2 * k, 2 * k, 4 * k, '#140C1C', 2); U.box(g, x - k / 2, y - 1.5 * k, k, 3 * k, col, 2); }
    else { U.box(g, x - 2.5 * k, y - 1.5 * k, 5 * k, 3 * k, '#140C1C', 2); U.box(g, x - 1.5 * k, y - 0.5 * k, 3 * k, k, '#0A0810', 2); U.box(g, x - 2 * k, y - k, 4 * k, k / 2, col, 2); }
  }
  SE.state = function (tl, t) {
    var sh = tl.last('SEALS', 'show', t); if (!sh) return null;
    var n = sh.params.n, q = sh.params.q, S = [];
    for (var k = 0; k < n; k++) S.push({ k: k, ready: -1, strain: -1, ms: 300, snap: -1, kind: null, prompt: false });
    tl.all('SEALS').forEach(function (b) { if (b.t > t || b.t < sh.t) return; var p = b.params, s = S[p.k];
      if (b.action === 'ready' && s) { s.ready = b.t; s.prompt = !!p.prompt; }
      if (b.action === 'strain' && s) { s.strain = b.t; s.ms = p.ms || 300; }
      if (b.action === 'snap' && s) { s.snap = b.t; s.kind = p.kind; }
    });
    var fl = tl.last('SEALS', 'fall', t), hd = tl.last('SEALS', 'hide', t);
    return { n: n, q: q, showT: sh.t, S: S, fall: fl && fl.t >= sh.t ? fl.t : -1, hidden: !!(hd && hd.t >= sh.t) };
  };
  SE.pos = function (box, n, k) { var mx = box.w * 0.17, x = box.x0 + mx + (box.w - 2 * mx) * (n === 1 ? 0.5 : k / (n - 1)), y = box.y0 + box.h * 0.8; return [R(x / 4) * 4, R(y / 4) * 4]; };
  SE.draw = function (g, tl, t, box, light) {
    var st = SE.state(tl, t); if (!st || st.hidden) return; var n = st.n, q = st.q, k = 4, cy = box.y0 + box.h * 0.8, x0 = box.x0 + box.w * 0.05, x1 = box.x0 + box.w * 0.95;
    var showA = t - st.showT; if (showA < 0) return;
    var fallA = st.fall >= 0 ? t - st.fall : -1, col = q === 1 ? '#FFD870' : q === 3 ? '#C058A6' : '#C6CEDC', i, s;
    var chainArt = RK.ART.frame('seals', 'chain_' + QN[q], 0), kk = box.k || 4;
    if (chainArt) { var seg8 = 8 * kk, nseg = Math.ceil((x1 - x0) / seg8);
      for (i = 0; i < nseg; i++) { var lx2 = x0 + i * seg8, near2 = null, nd2 = 1e9; for (s = 0; s < n; s++) { var p2 = SE.pos(box, n, s), d3 = Math.abs(p2[0] - (lx2 + seg8 / 2)); if (d3 < nd2) { nd2 = d3; near2 = st.S[s]; } }
        var drop2 = -1; if (near2 && near2.snap >= 0 && t >= near2.snap && nd2 < box.w * 0.085) drop2 = t - near2.snap; if (fallA >= 0) drop2 = Math.max(drop2, fallA);
        var yy2 = cy, xx2 = lx2; if (drop2 >= 0) { if (drop2 > 900) continue; yy2 += 0.0016 * drop2 * drop2 + drop2 * 0.05; xx2 += (lx2 < box.x0 + box.w / 2 ? -1 : 1) * drop2 * 0.12 * U.hash(i, 3); }
        if (showA < 300 && i / nseg > showA / 300) continue;
        var sw = Math.min(8, R((x1 - lx2) / kk)); if (sw <= 0) continue; g.drawImage(chainArt.img, chainArt.sx + 1 + (i % 10) * 8 % 80, chainArt.sy, sw, chainArt.h, R(xx2), R(yy2 - chainArt.ay * kk), sw * kk, chainArt.h * kk); }
    }
    var links = chainArt ? -1 : Math.max(4, Math.floor((x1 - x0) / (4.5 * k)));
    for (i = 0; i <= links; i++) {
      var lx = x0 + i * (x1 - x0) / links, near = null, nd = 1e9;
      for (s = 0; s < n; s++) { var p = SE.pos(box, n, s), d = Math.abs(p[0] - lx); if (d < nd) { nd = d; near = st.S[s]; } }
      var drop = -1; if (near && near.snap >= 0 && t >= near.snap && nd < box.w * 0.085) drop = t - near.snap; if (fallA >= 0) drop = Math.max(drop, fallA);
      var yy = cy, xx = lx;
      if (drop >= 0) { if (drop > 900) continue; yy += 0.0016 * drop * drop + drop * 0.05; xx += (lx < box.x0 + box.w / 2 ? -1 : 1) * drop * 0.12 * U.hash(i, 3); }
      if (showA < 300 && i / links > showA / 300) continue;
      link(g, xx, yy, k, i % 2 === 1, col);
    }
    for (s = 0; s < n; s++) {
      var S = st.S[s], pp = SE.pos(box, n, s), x = pp[0], y = pp[1];
      if (showA < 260 + s * 90) { var sa = showA - s * 90; if (sa < 0) continue; y -= (1 - U.eBack(sa / 260, 2)) * 30; }
      if (S.snap >= 0 && t >= S.snap) { var sa2 = t - S.snap, dbl = S.kind === 'double', fr2 = RK.ART.frame('seals', 'seal_' + QN[q] + (dbl ? '_double' : '_snap' + (n >= 5 ? '_small' : '')), Math.floor(sa2 / 66));
        if (fr2 && sa2 < (dbl ? 5 : 4) * 66) RK.ART.draw(g, fr2, x, y, box.k || 4); burst(g, sa2, x, y, q, S.kind, light, s); continue; }
      if (fallA >= 0) { if (fallA > 700) continue; y += 0.0016 * fallA * fallA; }
      var stage = 0, jx = 0, jy = 0;
      if (S.strain >= 0 && t >= S.strain) { var u = U.clamp((t - S.strain) / S.ms, 0, 1); stage = Math.min(3, 1 + Math.floor(u * 3)); var m = 2 + 4 * u; jx = R((U.hash(Math.floor(t / 33), s * 3 + 1) - 0.5) * m) * 2; jy = R((U.hash(Math.floor(t / 33), s * 3 + 2) - 0.5) * m) * 2; }
      var small = n >= 5 ? '_small' : '', name = 'seal_' + QN[q] + (stage ? '_crack' : (S.ready >= 0 && S.strain < 0 ? '_next' : '_idle')) + small;
      var art = RK.ART.frame('seals', name, stage ? stage - 1 : Math.floor(t / 160));
      if (!(art && RK.ART.draw(g, art, x + jx, y + jy, box.k || 4))) { var sp = sealArt(q, stage), w = sp.width * k; g.drawImage(sp, R(x + jx - w / 2), R(y + jy - w / 2), w, w); }
      if (S.ready >= 0 && S.strain < 0 && !art) {
        var on = Math.floor((t - S.ready) / 160) % 2 === 0, rr = 7 * k + 4;
        U.ring(g, x, y, rr + (on ? 4 : 0), 4, 1, '#FFF4DA', on ? 0.95 : 0.55);
      }
      if (S.ready >= 0 && S.strain < 0) { var rr = 7 * k + 4;
        if (S.prompt) { var bob = R(Math.sin((t - S.ready) / 140) * 3) * 2; hand(g, x + 14, y - rr - 44 + bob); }
      }
      if (S.strain >= 0 && t >= S.strain) { var u2 = U.clamp((t - S.strain) / S.ms, 0, 1); for (var j = 0; j < 8; j++) { var an = j / 8 * U.PI2 + t / 200, d2 = (1 - ((t / 160 + j / 8) % 1)) * 64; U.px(g, x + Math.cos(an) * d2, y + Math.sin(an) * d2, 4, U.rgba(j % 2 ? '#B4F57A' : '#E2FFB0', 0.4 + 0.6 * u2)); } }
    }
  };
  SE.count = function (tl, t) { var st = SE.state(tl, t); if (!st) return 0; var n = 0; st.S.forEach(function (s) { if (s.snap < 0 || s.snap > t) n++; }); return n; };
  function hand(g, x, y) {
    var H = ['..##.....', '.#..#....', '.#..#....', '.#..####.', '##..#..##', '#.......#', '#.......#', '.#.....#.', '..#####..'];
    for (var j = 0; j < H.length; j++) { var a = H[j].indexOf('#'), b = H[j].lastIndexOf('#'); for (var i = 0; i < H[j].length; i++) { if (H[j][i] === '#') U.box(g, x + i * 4, y + j * 4, 4, 4, '#140C1C', 4); else if (i > a && i < b) U.box(g, x + i * 4, y + j * 4, 4, 4, '#FFF4DA', 4); } }
  }
  function burst(g, a, x, y, q, kind, light, s) {
    if (a > 800) return; var P = WAX[q], n = kind === 'double' ? 18 : kind === 'surge' ? 12 : 8, sp = kind === 'double' ? 0.9 : kind === 'surge' ? 0.6 : 0.35;
    for (var i = 0; i < n; i++) { var an = (i / n) * U.PI2 + U.hash(i, s) * 0.5, v = sp * (0.5 + U.hash(i, s + 9)), d = v * a, gy = 0.0012 * a * a, sz = U.hash(i, 4) < 0.4 ? 8 : 4;
      U.px(g, x + Math.cos(an) * d, y + Math.sin(an) * d * 0.8 + gy, sz, i % 3 ? P[2] : P[3]); }
    if (kind === 'exhale') { for (var j = 0; j < 6; j++) { var pa = a / 700, px = x + (j - 2.5) * 12 * (1 + pa), py = y - pa * 50 - U.hash(j, 2) * 10; U.box(g, px - 6, py - 6, 12, 12, U.rgba('#D8D4E4', 0.5 * (1 - pa)), 2); } }
    else if (a < 300) U.ring(g, x, y, 10 + a * (kind === 'double' ? 0.9 : 0.5), 6, 1, light || '#FFF4DA', 1 - a / 300);
  }
})();
