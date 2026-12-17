/* REVEALKIT SEALS (d3, THE HAND): the chest arrives BOUND. Each seal = one chance (Starr Drops' orbs, put ON the chest).
   A chain runs over the chest top to bottom; a wax seal locks it at the seam. The player TAPS the glowing seal (auto after 1.2 s):
   the chain draws TAUT, the links stretch, the seal swells and shudders faster and faster, cracks race across the wax, flakes chip off
   (THE STRAIN you feel), then it SNAPS: the wax bursts, the chain whips loose in two halves that swing out and fall, links clank on the deck.
   The strain is IDENTICAL whether or not the chest will climb (symmetric suspense): its look depends only on (quality, age, d, knocks).
   Drawn on the world at k world px per art px (2 = the chest's scale).
   RK.SEALS.QUAL[type]                          quality per chest type: iron | gold | gem | beak
   RK.SEALS.layout(box, n)                      -> x positions (world) of n seals on a chest box { cx, top, bottom, w }
   RK.SEALS.draw(g, box, seals, t, o)           seals = [{ x, state: 'idle'|'next'|'strain'|'snap'|'gone', age, d, knocks:[ms], dbl, qual }]
   RK.SEALS.debris(g, box, seals, t, floor)     the snapped halves and the falling links (drawn after the chest)
   RK.SEALS.tapHint(ctx, x, y, t, big)          the TAP prompt (screen layer): a pixel hand pressing, a ring pulsing */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P, R = Math.round;
  var QUAL = { REGULAR: 'iron', GOLD: 'gold', DIAMOND: 'gold', RUBY: 'gem', 'DEEP-SEA': 'gem', "KRAKEN'S": 'beak' };
  var PAL = {
    iron: { ch: ['#1A1620', '#4A5468', '#9AA6B8'], wax: ['#2A0608', '#8A1A1A', '#C8382E', '#F07A5A'], mark: '#F4ECD8' },
    gold: { ch: ['#3A1C02', '#B07A14', '#FFD23C'], wax: ['#2A0608', '#9A1420', '#D8303A', '#FF8A7A'], mark: '#FFE680' },
    gem: { ch: ['#3A1C02', '#B07A14', '#FFE680'], wax: ['#14062A', '#6A1A8A', '#B060FF', '#E0C0FF'], mark: '#FFFFFF' },
    beak: { ch: ['#12040C', '#5A1A5A', '#B04A90'], wax: ['#0B1026', '#0E6A64', '#19D3C5', '#E8FFF9'], mark: '#FFD23C' }
  };
  /* the artists' seals (brief 138, seals/): one chain ACROSS the chest front, the seals sitting on it (their design, better than my vertical straps) */
  var AQ = { iron: 'iron', gold: 'gold', gem: 'gem', beak: 'kraken' };
  function art(qual, n) {
    var q = AQ[qual] || 'iron', sm = n >= 5 ? '_small' : '', G = function (nm) { return RK.ART.get('seals', nm); };
    var o = { idle: G('seal_' + q + '_idle' + sm), next: G('seal_' + q + '_next' + sm), crack: G('seal_' + q + '_crack' + sm), snap: G('seal_' + q + '_snap' + sm), dbl: G('seal_' + q + '_double'), chain: G('chain_' + q), pieces: G('chain_pieces_' + q) };
    return o.idle && o.chain ? o : null;
  }
  function chainArt(g, A, box, k, jit) {
    var e = A.chain, f = RK.ART.frame(e, 0), span = Math.max(box.w * 0.96, (box.n || 3) * (box.n >= 5 ? 20 : 26) + 12), w = Math.floor(span / k / 8) * 8, x0 = Math.round(box.cx - w * k / 2), y0 = Math.round(box.seam - e.anchor[1] * k);
    for (var x = 0; x < w; x += 8) { var dy = jit ? Math.round((U.hash(x, jit) - 0.5) * 2) * k : 0; g.drawImage(e.img, f[0] + (x % 80), f[1], Math.min(8, 80 - (x % 80)), f[3], x0 + x * k, y0 + dy, Math.min(8, 80 - (x % 80)) * k, f[3] * k); }
  }
  function layout(box, n) { var sp = Math.max(Math.min(30, box.w * 0.84 / n), (n >= 5 ? 10 : 13) * 2 * 0.98), out = []; for (var i = 0; i < n; i++) out.push(R(box.cx + (i - (n - 1) / 2) * sp)); return out; }
  /* one chain strip (vertical links) from y0 to y1 at x; stretch = 0..1 spreads the links (taut) */
  function chain(g, x, y0, y1, k, pal, stretch, jitter) {
    var L = 6 * k * (1 + stretch * 0.35), y = y0, i = 0;
    while (y < y1 - 2) {
      var jx = jitter ? R((U.hash(i, jitter) - 0.5) * 2 * k * 0.5) : 0;
      if (i % 2 === 0) { P.rect(g, x - 2 * k + jx, y, 4 * k, 5 * k, pal.ch[0]); P.rect(g, x - k + jx, y + k, 2 * k, 3 * k, pal.ch[1]); P.rect(g, x - k + jx, y + k, k, k, pal.ch[2]); }
      else { P.rect(g, x - k + jx, y - k, 2 * k, 7 * k, pal.ch[0]); P.rect(g, x - k + jx, y, k, 5 * k, pal.ch[1]); }
      y += L * 0.62; i++;
    }
  }
  /* the wax seal: a lumpy disc with a skull mark; swell = extra art px; cracks 0..1 */
  function wax(g, x, y, k, pal, qual, swell, cracks, glow, seed) {
    var r = (qual === 'beak' ? 6 : 5) + swell;
    P.disc(g, x, y, (r + 1) * k, pal.wax[0], k); P.disc(g, x, y, r * k, pal.wax[1], k); P.disc(g, x - k * 0.5, y - k * 0.5, (r - 1) * k, pal.wax[2], k);
    P.rect(g, x - (r - 2) * k, y - (r - 1) * k, 2 * k, k, pal.wax[3]);
    /* lumps on the rim */
    for (var i = 0; i < 6; i++) { var a = i / 6 * U.PI2 + 0.4; P.rect(g, x + Math.cos(a) * r * k - k, y + Math.sin(a) * r * k - k, 2 * k, 2 * k, i % 2 ? pal.wax[1] : pal.wax[0]); }
    /* the mark: a skull (iron/gold), a gem (gem), a beak (kraken) */
    var m = pal.mark;
    if (qual === 'gem') { P.rect(g, x - 2 * k, y - 2 * k, 4 * k, 4 * k, '#FFFFFF'); P.rect(g, x - k, y - 3 * k, 2 * k, 6 * k, '#E0C0FF'); P.rect(g, x - 3 * k, y - k, 6 * k, 2 * k, '#E0C0FF'); P.rect(g, x - k, y - k, k, k, '#FFFFFF'); }
    else if (qual === 'beak') { P.rect(g, x - 2 * k, y - 3 * k, 4 * k, 2 * k, m); P.rect(g, x - k, y - k, 2 * k, 3 * k, m); P.rect(g, x, y + k, k, 2 * k, '#B07A14'); }
    else { P.rect(g, x - 2 * k, y - 3 * k, 4 * k, 3 * k, m); P.rect(g, x - 2 * k, y - 2 * k, k, k, pal.wax[0]); P.rect(g, x + k, y - 2 * k, k, k, pal.wax[0]); P.rect(g, x - k, y, 2 * k, k, m); P.rect(g, x - 2 * k, y + 2 * k, k, k, m); P.rect(g, x + k, y + 2 * k, k, k, m); }
    /* cracks race across the wax, and light (NEUTRAL: cream, never the next tier's colour) leaks through them */
    if (cracks > 0) {
      var n = R(1 + cracks * 4);
      for (var c = 0; c < n; c++) { var a0 = U.hash(c, seed) * U.PI2, len = r * k * U.clamp(cracks * 1.6 - c * 0.25, 0, 1); if (len <= 0) continue;
        var x1 = x + Math.cos(a0) * len, y1 = y + Math.sin(a0) * len, xm = (x + x1) / 2 + (U.hash(c, seed + 1) - 0.5) * 3 * k, ym = (y + y1) / 2 + (U.hash(c, seed + 2) - 0.5) * 3 * k;
        P.path(g, [[x, y], [xm, ym], [x1, y1]], k, cracks > 0.6 ? '#FFF6E0' : pal.wax[0]); }
    }
    if (glow > 0) P.ring(g, x, y, (r + 2 + glow * 2) * k, k, 1, U.rgba('#FFF6C8', 0.5 + glow * 0.5), k);
  }
  function draw(g, box, seals, t, o) {
    o = o || {}; var k = o.k || 2;
    var A = art(seals[0] && seals[0].qual, seals.length);
    if (A) {
      var anyLeft = seals.some(function (s) { return s.state !== 'gone' && s.state !== 'snap'; }), strain = seals.filter(function (s) { return s.state === 'strain'; })[0];
      box.n = seals.length; if (anyLeft) chainArt(g, A, box, k, strain ? 1 + Math.floor(strain.age / 60) : 0);
      seals.forEach(function (s, i) {
        if (s.state === 'gone' || s.state === 'snap') return;
        var x = s.x, y = Math.round(box.seam), dx = 0, dy = 0, e = A.idle, fr = 0;
        if (s.state === 'next') { e = A.next || A.idle; fr = Math.floor(t / 166); dy = Math.floor(t / 520) % 2 ? -k : 0; }
        if (s.state === 'strain') {
          var u = U.clamp(s.age / s.d, 0, 1), hz = U.lerp(70, 28, u), amp = U.lerp(0.5, 2.4, U.ei(u)) * k;
          e = A.crack || A.idle; fr = Math.min(2, Math.floor(u * 3));
          dx = Math.round((U.hash(Math.floor(s.age / hz), 1 + i) - 0.5) * 2 * amp); dy = Math.round((U.hash(Math.floor(s.age / hz), 9 + i) - 0.5) * 2 * amp * 0.6);
          (s.knocks || []).forEach(function (kt) { var ka = s.age - kt; if (ka >= 0 && ka < 140) dy -= Math.round((1 - ka / 140) * 3 * k); if (ka >= 0 && ka < 400) RK.FX.burst(g, x, y, ka, { n: 6, cols: ['#FFF6C8', '#C8382E', '#F07A5A'], sp: 90, grav: 400, life: 400, q: k, seed: kt + i, z: k }); });
          if (u > 0.4) RK.FX.burst(g, x, y, (s.age % 300), { n: 3, cols: ['#FFF6C8', '#E0C0A0'], sp: 60, grav: 380, life: 300, q: k, seed: Math.floor(s.age / 300) + i * 7, z: k });
        }
        RK.ART.draw(g, e, fr, x + dx, y + dy, k);
      });
      return;
    }
    seals.forEach(function (s, i) {
      if (s.state === 'gone' || s.state === 'snap') return;
      var pal = PAL[s.qual || 'iron'], x = s.x, sy = R(box.seam), stretch = 0, jit = 0, swell = 0, cracks = 0, glow = 0, dx = 0, dy = 0;
      if (s.state === 'next') { glow = (Math.floor(t / 260) % 2) ? 1 : 0.4; dy = Math.floor(t / 520) % 2 ? -k : 0; }
      if (s.state === 'strain') {
        var u = U.clamp(s.age / s.d, 0, 1), hz = U.lerp(70, 28, u), amp = U.lerp(0.5, 2.2, U.ei(u)) * k;
        stretch = U.eo(u); swell = u > 0.5 ? 1 : 0; cracks = U.clamp((u - 0.25) / 0.7, 0, 1); glow = u;
        dx = R((U.hash(Math.floor(s.age / hz), 1 + i) - 0.5) * 2 * amp); dy = R((U.hash(Math.floor(s.age / hz), 9 + i) - 0.5) * 2 * amp * 0.6); jit = 1 + Math.floor(s.age / hz);
        /* each extra tap KNOCKS the seal: a hard jolt and a burst of wax flakes (feedback only: taps never change the outcome) */
        (s.knocks || []).forEach(function (kt) { var ka = s.age - kt; if (ka >= 0 && ka < 140) { dy -= R((1 - ka / 140) * 3 * k); swell += 1; } if (ka >= 0 && ka < 400) RK.FX.burst(g, x, sy, ka, { n: 6, cols: pal.wax.slice(1), sp: 90, grav: 400, life: 400, q: k, seed: kt + i, z: k }); });
        if (u > 0.4) RK.FX.burst(g, x, sy, (s.age % 300), { n: 3, cols: [pal.wax[2], pal.wax[3]], sp: 60, grav: 380, life: 300, q: k, seed: Math.floor(s.age / 300) + i * 7, z: k });
      }
      chain(g, x + dx, box.top - k * 2, box.bottom - k, k, pal, stretch, jit);
      wax(g, x + dx, sy + dy, k, pal, s.qual, swell, cracks, glow, 13 + i);
    });
  }
  /* after a snap: the two halves whip out and fall; links clank on the deck; wax shards fly */
  function debris(g, box, seals, t, floor, o) {
    o = o || {}; var k = o.k || 2;
    var A = art(seals[0] && seals[0].qual, seals.length);
    if (A) {
      var lastSnap = null; seals.forEach(function (s) { if (s.state === 'snap' || s.state === 'gone') { if (!lastSnap || s.age < lastSnap.age) lastSnap = s; } });
      var allGone = seals.every(function (s) { return s.state === 'snap' || s.state === 'gone'; });
      seals.forEach(function (s, i) {
        if (s.state !== 'snap') return; var a = s.age;
        if (s.dbl && A.dbl) { if (a < 360) RK.ART.draw(g, A.dbl, Math.floor(a / 72), s.x, box.seam, k); }
        else if (a < 330) RK.ART.draw(g, A.snap, Math.floor(a / 83), s.x, box.seam, k);
        RK.FX.burst(g, s.x, box.seam, a, { n: s.dbl ? 22 : 12, cols: ['#FFF6C8', '#C8382E', '#8A1A1A', '#F07A5A'], sp: s.dbl ? 300 : 200, grav: 520, life: 700, q: k, seed: 31 + i, z: k });
      });
      /* the last seal breaks: ALL the chain falls in pieces */
      if (allGone && lastSnap && lastSnap.age < 1400 && A.pieces) {
        var n = Math.floor(box.w / k / 10);
        for (var j = 0; j < n; j++) { var sa = lastSnap.age / 1000, x = box.cx - box.w / 2 + (j + 0.5) * box.w / n + (U.hash(j, 4) - 0.5) * 60 * sa, y = Math.min(floor - 4, box.seam - 80 * sa * U.hash(j, 5) + 560 * sa * sa); RK.ART.draw(g, A.pieces, j % 4, x, y, k); }
      }
      return;
    }
    seals.forEach(function (s, i) {
      if (s.state !== 'snap' || s.age > 1400) return; var a = s.age, pal = PAL[s.qual || 'iron'], x = s.x, sy = box.seam, big = s.dbl ? 1.8 : 1;
      /* the wax bursts */
      RK.FX.burst(g, x, sy, a, { n: R(14 * big), cols: pal.wax.slice(1), sp: 220 * big, grav: 520, life: 800, q: k, seed: 31 + i, z: 2 * k });
      if (a < 160) P.ring(g, x, sy, (6 + a / 160 * 20 * big) * k, k, 1, U.rgba(pal.wax[3], 1 - a / 160), k);
      /* the chain whips: the top half swings up and out, the bottom half drops; both fall */
      [-1, 1].forEach(function (side) {
        var s0 = a / 1000, ang = side * (0.3 + U.eo(a / 260) * 1.3), len = (sy - box.top) * 0.9, ox = x + side * s0 * 80 * big, oy = sy - 20 * s0 + 420 * s0 * s0;
        if (oy > floor + 30) return;
        for (var j = 0; j < 6; j++) { var ll = j / 6 * len, lx = ox + Math.sin(ang) * ll * side, ly = Math.min(floor, oy - Math.cos(ang) * ll * (side < 0 ? 1 : -0.6)); P.rect(g, lx - k, ly - k, 2 * k, 2 * k + (j % 2) * k, j % 2 ? pal.ch[1] : pal.ch[0]); }
      });
      /* links on the deck (they land and stay a moment) */
      for (var j2 = 0; j2 < 4; j2++) { var la = a - 300 - j2 * 60; if (la < 0) continue; var lx2 = x + (U.hash(j2, i) - 0.5) * 50, ly2 = Math.min(floor, sy + la * la / 1000 * 0.9); P.rect(g, lx2, ly2 - 2 * k, 3 * k, 2 * k, pal.ch[1]); P.rect(g, lx2, ly2 - 2 * k, k, k, pal.ch[2]); }
    });
  }
  /* the TAP prompt on the screen layer: a pixel glove pressing the seal and a ring pulsing; big for the tutorial */
  function tapHint(ctx, x, y, t, big) {
    var ph = (t % 900) / 900, press = ph < 0.25 ? ph / 0.25 : ph < 0.4 ? 1 : 1 - (ph - 0.4) / 0.6, s = big ? 6 : 4;
    var r = (big ? 40 : 26) + U.eo(ph) * (big ? 40 : 26);
    P.ring(ctx, x, y, r, 4, 1, U.rgba('#FFF6C8', 1 - ph), 4);
    var hx = R(x + 18 * s / 4), hy = R(y + 8 + (1 - press) * 22);
    var hand = ['..OO......', '.OwwO.....', '.OwwO.....', '.OwwOOOOO.', '.OwwOwwOwO', 'OOwwwwwwwO', 'OwwwwwwwwO', 'OwwwwwwwwO', '.OwwwwwwO.', '..OOOOOO..'];
    for (var j = 0; j < hand.length; j++) for (var i = 0; i < hand[j].length; i++) { var c = hand[j][i]; if (c === '.') continue; ctx.fillStyle = c === 'O' ? '#140C1C' : (big ? '#FFFFFF' : '#F4ECD8'); ctx.fillRect(hx + i * s - 3 * s, hy + j * s, s, s); }
    if (big) RK.WORDS.text(ctx, 'TAP!', 56, RK.WORDS.style([[0, '#FFFFFF'], [0.5, '#FFE680']], '#140C1C', 4), x, y + 120 + R(Math.sin(t / 150) * 4), 'c');
  }
  RK.SEALS = { QUAL: QUAL, PAL: PAL, layout: layout, draw: draw, debris: debris, tapHint: tapHint };
})();
