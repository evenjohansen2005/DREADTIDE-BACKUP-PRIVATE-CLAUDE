/* chest2 (brief 246): made by tools/patch.py from lab/reveal4v2/ui.js. Do not edit by hand: edit tools/patch.py and run it. */
/* UI4: the screen-space layer of reveal 4 (brief 135): BOSS DEFEATED banner, the six-chest ladder, LUCK xN (the genre's counter),
   cause chips, the rarity word, the rung pips, reaction panels, the weapon card, THE TEMPER (the blade is the grade meter) + seal, the end card.
   (Owner 182: no 'NEXT: x 50%' line on screen; the luck counter shakes and pops upward whenever something happens.)
   All text is baked Jersey 25 (hard pixels). draw(S, V) reads S.ui only; nothing here changes the state. */
(function () {
  'use strict';
  var F = window.FX4, M = window.MODEL4, C4 = window.CHEST4, ST = window.STAGE4, R = Math.round, clamp = F.clamp, lerp = F.lerp;
  var INK = '#140C1C', CREAM = '#F4ECD8';
  var U = window.UI4 = {};
  function T(str, size, fill, o) { o = o || {}; return F.text(String(str), { size: size, fill: fill, ink: o.ink || INK, inkW: o.inkW, rim: o.rim, rimW: o.rimW, shadow: o.shadow === undefined ? Math.max(2, R(size / 14)) : o.shadow }); }
  function plate(V, x, y, w, h, fill, border, ink) { x = R(x); y = R(y); w = R(w); h = R(h); V.fillStyle = ink || INK; V.fillRect(x + 4, y, w - 8, h); V.fillRect(x, y + 4, w, h - 8); V.fillStyle = border; V.fillRect(x + 4, y + 4, w - 8, h - 8); V.fillStyle = fill; V.fillRect(x + 8, y + 8, w - 16, h - 16); }
  /* slam: a scale that drops from s0 to 1 with a small undershoot; age in ms */
  function slam(age, dur, s0) { if (age <= 0) return 0; var u = clamp(age / dur, 0, 1); return u < 0.55 ? lerp(s0, 0.94, F.eo(u / 0.55)) : lerp(0.94, 1, F.eo((u - 0.55) / 0.45)); }
  function punch(age, amt, dur) { if (age < 0 || age > (dur || 320)) return 1; return 1 + amt * F.punch(age / (dur || 320), 2.2, 4.5) + amt * 0.9 * Math.max(0, 1 - age / 90); }
  function num(V, str, size, fill, o, x, y, sc, ax) { str = String(str); var gl = [], w = 0, i; for (i = 0; i < str.length; i++) { var g = T(str[i], size, fill, o); gl.push(g); w += g.tw; } sc = sc === undefined ? 1 : sc; if (sc <= 0.02) return 0; var xx = x - w * sc * (ax === undefined ? 0.5 : ax); for (i = 0; i < gl.length; i++) { F.drawText(V, gl[i], xx + gl[i].tw * sc / 2, y, sc, 0.5, 0.5); xx += gl[i].tw * sc; } return w * sc; }
  /* brief 312-A: one pixel star of the duplicate row (lit = gold, else an empty socket); k = the slam scale of the star that lands */
  function starPx(V, x, y, s, lit, k) { s = (s || 0) * (k || 1); if (s <= 0.02) return; var pts = [], i, r; for (i = 0; i < 10; i++) { r = (i % 2 ? 7 : 17) * s; var an = -Math.PI / 2 + i * Math.PI / 5; pts.push([R(x + Math.cos(an) * r), R(y + Math.sin(an) * r)]); }
    var ink = pts.map(function (p) { return [R(x + (p[0] - x) * 1.25), R(y + 2 + (p[1] - y) * 1.25)]; }); F.poly(V, ink, INK); F.poly(V, pts, lit ? '#FFC440' : '#3A3460'); if (lit) F.poly(V, pts.map(function (p) { return [R(x + (p[0] - x) * 0.5), R(y - 2 + (p[1] - y) * 0.5)]; }), '#FFF6B0'); }
  var CLOVER = {};
  function clover(col, dark, hi) { var k = col; if (CLOVER[k]) return CLOVER[k]; var c = F.canvas(15, 16), g = c.getContext('2d'); function leaf(cx, cy) { g.fillStyle = dark; g.fillRect(cx - 3, cy - 3, 7, 7); g.fillStyle = col; g.fillRect(cx - 2, cy - 2, 5, 5); g.fillStyle = hi; g.fillRect(cx - 2, cy - 2, 2, 2); }
    g.fillStyle = dark; g.fillRect(7, 8, 3, 8); g.fillStyle = col; g.fillRect(8, 9, 1, 6); leaf(4, 4); leaf(10, 4); leaf(4, 10); leaf(10, 10); g.fillStyle = dark; g.fillRect(7, 3, 1, 9); g.fillRect(3, 7, 9, 1); return (CLOVER[k] = c); }
  var ICON = {};
  function chestIcon(type, lit) { var k = type + (lit ? 1 : 0); if (ICON[k]) return ICON[k]; var c = F.canvas(C4.GW, C4.GH), g = c.getContext('2d'); if (lit) C4.draw(g, type, C4.CX, C4.GY, { rar: -1 }); else C4.draw(g, type, C4.CX, C4.GY, { sil: '#453C72' }); return (ICON[k] = c); }
  var GMAT = [['#3A2A1C', '#8A6A4A', '#B89468'], ['#3A2A1C', '#9A7A56', '#C8A478'], ['#1C1E2C', '#5C6478', '#8A92AA'], ['#1C1E2C', '#6C7890', '#A0ACC4'], ['#1A2A44', '#7C9CC4', '#B4D0F0'], ['#2A3450', '#C4D4EC', '#FFFFFF'], ['#6A3A08', '#FFF6D0', '#FFFFFF']];
  U.GMAT = GMAT;
  /* the grade seal: a stamped disc whose MATERIAL is the rank (driftwood, iron, steel, silver, white-hot); letter in cream ink */
  var SEALS = {};
  function seal(g) { if (SEALS[g]) return SEALS[g]; var S = 46, c = F.canvas(S * 2 + 8, S * 2 + 8), x = c.getContext('2d'), m = GMAT[g], cx = S + 4, cy = S + 4, i;
    for (i = 0; i < 16; i++) { var a = i * Math.PI / 8; F.disc(x, cx + Math.cos(a) * (S - 6), cy + Math.sin(a) * (S - 6), 8, INK); }
    F.disc(x, cx, cy, S - 5, INK); for (i = 0; i < 16; i++) { var a2 = i * Math.PI / 8; F.disc(x, cx + Math.cos(a2) * (S - 6), cy + Math.sin(a2) * (S - 6), 5, m[1]); }
    F.disc(x, cx, cy, S - 8, m[1]); F.disc(x, cx - 2, cy - 2, S - 12, m[2]); F.disc(x, cx, cy, S - 15, m[1]); F.ring(x, cx, cy, S - 15, 3, m[0]); F.disc(x, cx, cy, S - 20, g >= 6 ? '#FFFBE8' : F.mix(m[1], m[0], 0.35));
    if (g <= 1) { x.fillStyle = m[0]; for (i = 0; i < 9; i++) x.fillRect(cx - 22 + i * 5, cy - 20 + (i * 7) % 38, 9, 2); } if (g === 2 || g === 3) { x.fillStyle = m[2]; [[-22, -6], [20, 4], [-4, -24], [6, 22]].forEach(function (p) { x.fillRect(cx + p[0], cy + p[1], 4, 4); }); }
    var t = F.text(M.GRADES[g], { size: 66, fill: g >= 6 ? ['#FFFFFF', '#FFD23C'] : [CREAM, '#D8C8A8'], ink: g >= 6 ? '#6A3A08' : INK, inkW: 5, shadow: 3 }); x.drawImage(t.c, R(cx - t.w / 2) + 1, R(cy - t.h / 2) + 2); return (SEALS[g] = c); }
  U.seal = seal;
  function gradeBonus(g) { return Math.round((M.GMUL[g] / M.GMUL[0] - 1) * 100); }
  U.gradeBonus = gradeBonus;

  U.draw = function (S, V) { var ui = S.ui, t = S.t, i, a, s, tx;
    V.imageSmoothingEnabled = false; if (ui.hide) return;
    /* reaction panels (under the words) */
    (ui.panels || []).forEach(function (p) { var age = t - p.t0; if (age < 0 || age > p.dur) return; var inn = F.eb(clamp(age / 170, 0, 1), 1.4), out = age > p.dur - 130 ? F.ei((age - (p.dur - 130)) / 130) : 0, dir = p.side < 0 ? -1 : 1, x = p.x + dir * (1 - inn) * 520 + dir * out * 620, y = p.y, w = 268, h = 176, sk = 34, rc = M.RAR[p.r];
      F.poly(V, [[x - w / 2 + sk - 8, y - h / 2 - 8], [x + w / 2 + sk + 8, y - h / 2 - 8], [x + w / 2 - sk + 8, y + h / 2 + 8], [x - w / 2 - sk - 8, y + h / 2 + 8]], INK);
      F.poly(V, [[x - w / 2 + sk - 2, y - h / 2 - 2], [x + w / 2 + sk + 2, y - h / 2 - 2], [x + w / 2 - sk + 2, y + h / 2 + 2], [x - w / 2 - sk - 2, y + h / 2 + 2]], rc.c);
      V.save(); V.beginPath(); V.moveTo(x - w / 2 + sk + 4, y - h / 2 + 4); V.lineTo(x + w / 2 + sk - 4, y - h / 2 + 4); V.lineTo(x + w / 2 - sk - 4, y + h / 2 - 4); V.lineTo(x - w / 2 - sk + 4, y + h / 2 - 4); V.closePath(); V.clip();
      V.fillStyle = rc.f[1]; V.fillRect(x - w, y - h, w * 2, h * 2); V.fillStyle = rc.f[2]; for (i = 0; i < 9; i++) { var ly = y - h / 2 + ((i * 37 + Math.floor(age / 40) * 23) % h); V.fillRect(x - w, R(ly), w * 2, 4 + (i % 3) * 2); }
      var bob = R(Math.sin(age / 70) * 3) * (age < 400 ? 1 : 0); ST.bust(V, p.who, x - 84 + dir * -6, y - 92 + bob, 6); V.restore();
      var ex = T(p.mark || '!!', 64, ['#FFFFFF', rc.hi], { ink: rc.f[0], inkW: 5 }); F.drawText(V, ex, x + 92, y - 52 + R(Math.sin(age / 60) * 3), punch(age - 120, 0.4), 0.5, 0.5); });

    /* banner */
    if (ui.banner && t >= ui.banner.t0 && t < ui.banner.t0 + ui.banner.dur) { var b = ui.banner; a = t - b.t0; s = slam(a, 200, 2.4); var out = a > b.dur - 140 ? 1 - F.ei((a - (b.dur - 140)) / 140) : 1; tx = T(b.text, b.size || 96, b.fill || ['#FFF6B0', '#FFC440', '#FFFFFF'], { inkW: 8, shadow: 8, ink: b.ink || '#24100C', rim: b.rim, rimW: 3 });
      var bw = R(tx.w * s), bh = R(tx.h * s * out); if (bh > 1) V.drawImage(tx.c, R(640 - bw / 2), R((b.y || 150) - bh / 2), bw, bh);
      if (b.sub) { var st = T(b.sub, 40, CREAM, { inkW: 4 }); F.drawText(V, st, 640, (b.y || 150) + 74, slam(a - 160, 160, 1.8) * out, 0.5, 0.5); } }

    /* the six-chest ladder */
    if (ui.ladder && ui.ladder.a > 0) { var L = ui.ladder, y0 = 34 - (1 - L.a) * 230, slot = 196, x0 = 640 - slot * 2.5;
      plate(V, 40, y0 - 18, 1200, 168, '#161226', '#3A3060');
      for (i = 0; i < 6; i++) { var lit = i <= L.idx, cur = i === L.idx, cx = x0 + i * slot, pa = cur ? t - L.t0 : 999, ps = cur ? punch(pa, 0.35, 380) : 1, k = 2, iw = R(C4.GW * k * ps), ih = R(C4.GH * k * ps), blink = (i === L.idx + 1 && L.next && (Math.floor(t / 120) % 2 === 0));
        V.drawImage(chestIcon(M.TYPES[i].id, lit || blink), R(cx - iw / 2), R(y0 + 112 - ih * (C4.GY / C4.GH)), iw, ih);
        if (cur) { V.fillStyle = INK; V.fillRect(R(cx - 74), y0 + 114, 148, 8); V.fillStyle = M.TYPES[i].c; V.fillRect(R(cx - 72), y0 + 116, 144, 4); }
        var lt = T('x' + F.fmtM(Math.pow(1 / M.TYPES[i].p, M.K)), cur ? 32 : 24, lit ? (cur ? ['#D8FFDC', '#5CE06A'] : '#5CE06A') : '#4A4666', { ink: cur ? '#0A3A16' : INK, inkW: 3, shadow: 2 }); F.drawText(V, lt, cx, y0 + 122, cur ? punch(pa, 0.3) : 1, 0.5, 0); } }

    /* the type plate (name of the chest) */
    if (ui.tplate && ui.tplate.on) { var tp = ui.tplate; a = t - tp.t0; var TT = M.TYPES[tp.idx]; tx = T(TT.n, tp.size || 64, [F.mix(TT.c, '#FFFFFF', 0.55), TT.c, '#FFFFFF'], { inkW: 6, shadow: 6 }); F.drawText(V, tx, tp.x, tp.y, slam(a, 180, 2.2) * (tp.s || 1), 0.5, 0.5);
      if (tp.sub) { var st2 = T(tp.sub, 30, CREAM, { inkW: 3 }); F.drawText(V, st2, tp.x, tp.y + 46, slam(a - 120, 160, 1.8), 0.5, 0.5); } }

    /* LUCK xN: the genre's counter (owner 182 likes it huge and green with clovers); it POPS UPWARD and shakes whenever something happens */
    if (ui.luck && ui.luck.on) { var lk = ui.luck, big = clamp(lk.big, 0, 1), v = lk.v, lg = Math.min(5.5, Math.log10(Math.max(1, v))), size = R(lerp(60 + lg * 7, 104 + lg * 12, big) / 4) * 4, pa2 = t - lk.t0, pu = clamp(pa2 / 460, 0, 1), amt = lk.amt || 0.3;
      var popY = pa2 >= 0 && pu < 1 ? -R(amt * (60 + 60 * big) * Math.exp(-pu * 3.4) * Math.abs(Math.cos(pu * Math.PI * 2.5))) : 0, ps2 = pa2 >= 0 && pu < 1 ? 1 + amt * 0.5 * Math.exp(-pu * 5) : 1, hot = lk.hot || 0, shk = (pa2 >= 0 && pa2 < 260 ? amt * 12 * (1 - pa2 / 260) : 0) + hot * 2.2, jx2 = shk ? R((F.hash(Math.floor(S.amb / 33), 61) - 0.5) * 2 * shk) : 0, jy2 = shk ? R((F.hash(Math.floor(S.amb / 33), 67) - 0.5) * shk) : 0;
      var g1 = ['#C8FF9A', '#3CC850', '#FFFFFF'], lab = T('LUCK', R(lerp(36, 48, big) / 4) * 4, g1, { ink: '#0A3A16', inkW: 4, rim: '#D8FFDC', rimW: 2, shadow: 3 }), mk = function (sz) { return T('x' + F.fmtL(v), sz, g1, { ink: '#0A3A16', inkW: Math.max(4, R(sz / 18)), rim: '#D8FFDC', rimW: 2, shadow: Math.max(3, R(sz / 18)) }); }, num2 = mk(size), maxW = lerp(290, 1120, big); while (num2.w > maxW && size > 32) { size -= 4; num2 = mk(size); }
      var cl = clover('#5CE06A', '#0A3A16', '#D8FFDC'), ax2 = lerp(0, 0.5, big), cx2 = lerp(26, 640, big) + jx2, cy2 = lerp(116, lk.y || 300, big) + popY + jy2, ck = 3, lw = lab.w + 2 * (15 * ck + 8), lx = cx2 - lw * ax2, ly = cy2 - num2.h * ps2 * 0.5 + 6 - (popY ? R(popY * 0.25) : 0);
      V.drawImage(cl, R(lx), R(ly - lab.h / 2 - 8 * ck), 15 * ck, 16 * ck); F.drawText(V, lab, lx + 15 * ck + 8, ly, 1, 0, 1); V.drawImage(cl, R(lx + 15 * ck + 8 + lab.w + 8), R(ly - lab.h / 2 - 8 * ck), 15 * ck, 16 * ck);
      F.drawText(V, num2, cx2, cy2, ps2, ax2, 0.5);
      if (big > 0.5 && lk.tag && t >= lk.tagT0) { var ta = t - lk.tagT0, tg = T(lk.tag, 64, lk.tagFill || ['#FFFFFF', '#7CF0E0'], { ink: '#0A3A4A', inkW: 5, shadow: 5 }); F.drawText(V, tg, 640, 456, slam(ta, 200, 2.6), 0.5, 0.5); }
      if (big < 0.5 && lk.type !== undefined) { var tt = T(M.TYPES[lk.type].n + (lk.ev ? ' + ' + lk.ev : ''), 26, M.TYPES[lk.type].c, { inkW: 3, shadow: 2 }); F.drawText(V, tt, 28, lerp(116, 262, big) + num2.h * 0.5 + 8, 1, 0, 0.5); } }
    /* cause chips: pop over the chest, hang, then dive into the counter */
    (ui.chips || []).forEach(function (c) { var age = t - c.t0; if (age < 0 || age > c.hang + c.fly) return; var u = age < c.hang ? 0 : F.ei((age - c.hang) / c.fly), x = lerp(c.x, c.tx, u), y = lerp(c.y, c.ty, u) - Math.sin(u * Math.PI) * 60, sc = slam(age, 170, 2.6) * (1 - 0.55 * u);
      var m = T(c.text, 92, ['#FFFFFF', '#FFE08A', '#FFFFFF'], { ink: '#24100C', inkW: 7, shadow: 6 }); F.drawText(V, m, x, y, sc, 0.5, 0.5); if (c.sub && u < 0.3) { var sb = T(c.sub, 34, CREAM, { inkW: 4 }); F.drawText(V, sb, x, y + 58 * sc, sc, 0.5, 0.5); } });

    /* the rung pips (right edge) */
    if (ui.pips && ui.pips.a > 0) { var P = ui.pips, px = 1230 + (1 - P.a) * 120, top = 176, gapY = 62;
      for (i = 0; i < 7; i++) { var py = top + (6 - i) * gapY, rc2 = M.RAR[i], litp = i <= P.r, nxt = i === P.next, pp = (i === P.r) ? punch(t - P.t0, 0.6, 420) : 1, hs = R((i <= P.r ? 17 : 11) * pp);
        if (i === 6 && P.r < 5 && !nxt) { var qm = T('?', 30, '#4A4666', { inkW: 3, shadow: 0 }); F.drawText(V, qm, px, py, 1, 0.5, 0.5); continue; }
        F.poly(V, [[px, py - hs - 5], [px + hs + 5, py], [px, py + hs + 5], [px - hs - 5, py]], INK);
        if (litp) { F.poly(V, [[px, py - hs], [px + hs, py], [px, py + hs], [px - hs, py]], rc2.f[2]); F.poly(V, [[px, py - hs], [px + hs, py], [px, py], [px - hs, py]], rc2.c); F.poly(V, [[px, py - hs + 4], [px + 6, py - 4], [px, py - 2], [px - hs + 6, py - 2]], rc2.hi); }
        else { F.poly(V, [[px, py - hs], [px + hs, py], [px, py + hs], [px - hs, py]], nxt && (Math.floor(S.amb / 130) % 2) ? rc2.f[2] : '#262040'); if (nxt) { F.poly(V, [[px, py - 6], [px + 6, py], [px, py + 6], [px - 6, py]], (Math.floor(S.amb / 130) % 2) ? rc2.c : rc2.f[1]); } } } }

    /* (no NEXT line: owner 182 "why should it tell?") the TAP variant only shows its prompt */
    if (ui.tap) { var tpz = T('TAP!', 56, ['#FFFFFF', '#FFE08A'], { inkW: 5 }); F.drawText(V, tpz, 640, 640, 1 + 0.08 * Math.sin(S.amb / 90), 0.5, 0.5); }

    /* the rarity word */
    if (ui.word && ui.word.on) { var w = ui.word, rc4 = M.RAR[w.r]; a = t - w.t0; if (a >= 0 && a < w.dur) { var sizes = [72, 92, 108, 124, 148, 164, 180], sz2 = w.size || sizes[w.r], sc2 = slam(a, 190, 2.8), outw = a > w.dur - 120 ? 1 - F.ei((a - (w.dur - 120)) / 120) : 1;
        var fill = w.r === 6 ? ['#E8FFF9', '#19D3C5', '#FFFFFF'] : [rc4.hi, rc4.c, '#FFFFFF']; tx = T(rc4.n, sz2, fill, { ink: rc4.f[0], inkW: Math.max(5, R(sz2 / 14)), rim: w.r >= 4 ? (w.r === 6 ? '#19D3C5' : rc4.hi) : null, rimW: 3, shadow: Math.max(5, R(sz2 / 16)) });
        var jx = a < 130 ? R((F.hash(Math.floor(a / 33), 5) - 0.5) * 10) : 0, scW = Math.min(sc2, Math.max(1, 1250 / tx.w)), ww = R(tx.w * scW), wh = R(tx.h * scW * outw), wy = w.y || 128; var wcx = (ui.luck && ui.luck.on && ui.luck.big < 0.5 && ui.luck.v >= 100) ? Math.max(640, Math.min(336 + ww / 2, 1204 - ww / 2)) : 640; if (wh > 1) V.drawImage(tx.c, R(wcx - ww / 2) + jx, R(wy - wh / 2), ww, wh);
        if (w.sub && a > 220) { var sb2 = T(w.sub, w.subSize || 38, w.subFill || CREAM, { inkW: 4, shadow: 3 }); F.drawText(V, sb2, wcx, wy + tx.h * 0.5 + 16, slam(a - 220, 170, 2) * outw, 0.5, 0.5); }
        if (w.pre && a > 0) { var pr = T(w.pre, 34, CREAM, { inkW: 4, shadow: 3 }); F.drawText(V, pr, 640, wy - tx.h * 0.5 - 12, slam(a, 170, 2) * outw, 0.5, 0.5); } } }

    /* the weapon card (rarity, name, 1 in N of the FINAL result); it folds to one line at the top while the blade is tempered */
    if (ui.card && ui.card.on) { var cd = ui.card, rc5 = M.RAR[cd.r]; a = t - cd.t0; if (a >= 0) { var o2 = cd.out ? 1 - clamp((t - cd.out) / 160, 0, 1) : 1, mini = cd.mini || 0, cfill = cd.r === 6 ? ['#E8FFF9', '#19D3C5'] : [rc5.hi, rc5.c]; if (o2 > 0) {
        if (mini < 0.5) { var mo = 1 - mini * 2, rw = T(rc5.n, 50, cfill, { ink: rc5.f[0], inkW: 5, shadow: 4 }); F.drawText(V, rw, 640, 56, slam(a, 170, 2.2) * o2 * mo, 0.5, 0.5);
          var nsz0 = cd.name.length > 17 ? 68 : 84, nm = T(cd.name, nsz0, [CREAM, '#E0CFA8', '#FFFFFF'], { inkW: 7, shadow: 7 }); F.drawText(V, nm, 640, 126, slam(a - 120, 200, 2.6) * o2 * mo, 0.5, 0.5);
          if (cd.sub && t >= cd.subT0) { var csb = T(cd.sub, 36, CREAM, { inkW: 4, shadow: 3 }); F.drawText(V, csb, 640, 186, slam(t - cd.subT0, 170, 2) * o2 * mo, 0.5, 0.5); }
          if (cd.varTag && t >= cd.varT0) { var cvt = T(cd.varTag, 64, cd.varFill, { ink: '#0A1830', inkW: 6, shadow: 5, rim: '#FFFFFF', rimW: 2 }); F.drawText(V, cvt, 640, 250, slam(t - cd.varT0, 200, 3) * o2 * mo, 0.5, 0.5); }
          }
        else { var mi = (mini - 0.5) * 2, r1 = T(rc5.n, 36, cfill, { ink: rc5.f[0], inkW: 4, shadow: 3 }), n1 = T(cd.name, 48, [CREAM, '#E0CFA8', '#FFFFFF'], { inkW: 5, shadow: 4 }), wt = r1.tw + 22 + n1.tw, x1 = 640 - wt / 2; F.drawText(V, r1, x1 + r1.tw / 2, 40, mi * o2, 0.5, 0.5); F.drawText(V, n1, x1 + r1.tw + 22 + n1.tw / 2, 38, mi * o2, 0.5, 0.5); } } } }

    /* THE TEMPER (owner 182 picked it): the blade itself is the meter. The stage draws the heat running along the weapon; here: the letters F..S under it, the POWER */
    if (ui.grade && ui.grade.a > 0) { var G = ui.grade, bw = 574, bx0 = 640 - bw / 2, seg = bw / 7, ga = clamp(G.a, 0, 1), ly2 = 376 + (1 - ga) * 40;
      plate(V, bx0 - 26, ly2 - 40, bw + 52, 76, '#14101F', '#3A3060');
      for (i = 0; i < 7; i++) { var on = i <= G.idx, cur = i === G.idx, nxt2 = i === G.idx + 1 && G.fill > 0.02, pa4 = cur ? t - G.t0 : 999, k2 = (cur ? punch(pa4, 0.5, 380) * 1.2 : 1) * ga, gx = bx0 + (i + 0.5) * seg, m = GMAT[i], sx0 = R(bx0 + i * seg) + 3, sw = R(seg) - 6;
        V.fillStyle = on ? m[1] : '#221C38'; V.fillRect(sx0, ly2 + 22, sw, 8); if (on) { V.fillStyle = m[2]; V.fillRect(sx0, ly2 + 22, sw, 3); } if (nxt2) { var fw2 = R(sw * clamp(G.fill, 0, 1)); V.fillStyle = m[1]; V.fillRect(sx0, ly2 + 22, fw2, 8); V.fillStyle = '#FFFFFF'; V.fillRect(sx0 + Math.max(0, fw2 - 3), ly2 + 22, Math.min(3, fw2), 8); }
        var lt2 = T(M.GRADES[i], 56, on ? (i >= 6 ? ['#FFFFFF', '#FFD23C'] : i >= 4 ? ['#FFFFFF', m[2]] : CREAM) : (nxt2 && G.hot && (Math.floor(S.amb / 110) % 2 === 0) ? '#B8B0D8' : '#4A4666'), { ink: on && i >= 6 ? '#6A3A08' : INK, inkW: 4, shadow: on ? 3 : 0 }); F.drawText(V, lt2, gx, ly2 - 6 - (cur ? R(10 * Math.max(0, 1 - pa4 / 200)) : 0), k2, 0.5, 0.5); }
      var py2 = ly2 + 96, pfill = G.idx >= 6 ? ['#FFFFFF', '#FFD23C', '#FFFFFF'] : ['#FFFFFF', '#FFE08A', '#FFFFFF'], pstr = F.fmt(G.power), pk = punch(t - G.pt0, 0.34, 340) * ga, pop3 = t - G.pt0 >= 0 && t - G.pt0 < 300 ? -R(16 * (1 - (t - G.pt0) / 300)) : 0, pl = T('POWER', 44, CREAM, { inkW: 4, shadow: 3 });
      var nw = 0; for (i = 0; i < pstr.length; i++) nw += T(pstr[i], 112, pfill, { inkW: 8, shadow: 7, ink: '#24100C' }).tw; var tot = pl.tw + 18 + nw, px0 = 640 - tot / 2;
      F.drawText(V, pl, px0 + pl.tw / 2, py2 + 14, ga, 0.5, 0.5); num(V, pstr, 112, pfill, { inkW: 8, shadow: 7, ink: '#24100C' }, px0 + pl.tw + 18 + nw / 2, py2 + pop3, pk, 0.5);
      if (G.idx > 0 && t - G.t0 > 120) { var bn = T('+' + gradeBonus(G.idx) + '% vs F', 40, ['#D8FFDC', '#5CE06A'], { ink: '#0A3A16', inkW: 4, shadow: 3 }); F.drawText(V, bn, 640, py2 + 74, slam(t - G.t0 - 120, 170, 2) * ga, 0.5, 0.5); }
      else if (G.idx === 0) { var bn0 = T('GRADE F = BASE POWER', 30, '#C8C0E0', { inkW: 3, shadow: 2 }); F.drawText(V, bn0, 640, py2 + 74, ga, 0.5, 0.5); } }
    /* the grade seal beside the weapon */
    if (ui.seal && ui.seal.on) { var se = ui.seal; a = t - se.t0; if (a >= 0) { var ss = slam(a, 210, 4.2) * (se.s || 2), sc3 = seal(se.g), sx = se.x, sy = se.y;
        if (se.g >= 6) { var ph2 = S.amb / 600; for (i = 0; i < 8; i++) { var an = ph2 + i * Math.PI / 4; F.poly(V, [[sx + Math.cos(an - 0.13) * 60, sy + Math.sin(an - 0.13) * 60], [sx + Math.cos(an) * (150 + 14 * Math.sin(S.amb / 160 + i)), sy + Math.sin(an) * (150 + 14 * Math.sin(S.amb / 160 + i))], [sx + Math.cos(an + 0.13) * 60, sy + Math.sin(an + 0.13) * 60]], i % 2 ? '#FFF6B0' : '#FFFFFF'); } }
        var dw = R(sc3.width * ss / 2) * 2; V.drawImage(sc3, R(sx - dw / 2), R(sy - dw / 2), dw, dw);
        if (se.label && a > 260) { var bl = T(se.label, 40, se.g >= 5 ? ['#FFFFFF', '#FFE08A'] : CREAM, { inkW: 4, shadow: 3 }); F.drawText(V, bl, sx, sy + sc3.height * (se.s || 2) / 2 + 20, slam(a - 260, 170, 2), 0.5, 0.5); } } }

    /* the end card */
    if (ui.end && ui.end.on) { var en = ui.end, pln = en.plan, rc6 = M.RAR[pln.rarity]; a = t - en.t0; var ou = en.out ? clamp((t - en.out) / 400, 0, 1) : 0, oe = F.ei(ou); if (ou >= 1) return; var cx3 = 954, ch = en.choice, ca = ch ? t - en.choiceT : -1, rfl = pln.rarity === 6 ? ['#E8FFF9', '#19D3C5', '#FFFFFF'] : [rc6.hi, rc6.c, '#FFFFFF'];
      /* THE CLIMAX (owner 190, 193; the panel): LUCK, big, and the true "1 in N" under it, centred; both roll up to their real values (never past them) and land with a bounce and a shake */
      /* brief 317-F2: the LUCK panel only on RARE or better (a COMMON or UNCOMMON with "LUCK x98, 1 in 20" told a kid nothing) */
      if (a > 160 && pln.rarity >= 2) { var LAND = 1060, ru = clamp((a - 200) / (LAND - 200), 0, 1), e3 = ru * ru * ru, lv2 = ru >= 1 ? pln.luck : Math.max(1, pln.luck * e3), nv = ru >= 1 ? pln.oneIn : Math.max(1, R(pln.oneIn * e3)), land = a - LAND, lg2 = Math.log10(Math.max(1, pln.luck)), lsz = R(Math.min(168, 100 + lg2 * 9) / 4) * 4,
          lfl = ['#C8FF9A', '#3CC850', '#FFFFFF'], lo = { ink: '#0A3A16', inkW: Math.max(5, R(lsz / 18)), rim: '#D8FFDC', rimW: 2, shadow: Math.max(4, R(lsz / 18)) }, lstr = 'x' + F.fmtL(lv2), lw2 = 0; for (i = 0; i < lstr.length; i++) lw2 += T(lstr[i], lsz, lfl, lo).tw;
        var fit = Math.min(1, 1080 / lw2), bs1 = (land >= 0 ? punch(land, 0.5, 460) : 1) * fit, jx3 = land >= 0 && land < 320 ? R((F.hash(Math.floor(S.amb / 33), 71) - 0.5) * 16 * (1 - land / 320)) : 0, jy3 = land >= 0 && land < 320 ? R((F.hash(Math.floor(S.amb / 33), 73) - 0.5) * 12 * (1 - land / 320)) : 0, pin = F.eo(clamp((a - 160) / 200, 0, 1));
        var pw3 = Math.max(600, lw2 * fit + 120), py3 = 18 - (1 - pin) * 260 - R(F.ei(clamp(ou * 1.6, 0, 1)) * 300); plate(V, 640 - pw3 / 2, py3, pw3, 236, '#0E1A14', '#3CC850');
        var lab2 = T('LUCK', 44, lfl, { ink: '#0A3A16', inkW: 4, rim: '#D8FFDC', rimW: 2, shadow: 3 }), cl2 = clover('#5CE06A', '#0A3A16', '#D8FFDC'); F.drawText(V, lab2, 640, py3 + 34, 1, 0.5, 0.5); V.drawImage(cl2, R(640 - lab2.w / 2 - 56), R(py3 + 10), 45, 48); V.drawImage(cl2, R(640 + lab2.w / 2 + 11), R(py3 + 10), 45, 48);
        num(V, lstr, lsz, lfl, lo, 640 + jx3, py3 + 112 + jy3, bs1, 0.5);
        var land2 = a - LAND - 130, osz = 64, oo = { ink: rc6.f[0], inkW: 5, shadow: 4 }, ofl = [rc6.hi, rc6.c], l1 = T('1 in ', osz, ofl, oo), l2 = T(' chests', 40, CREAM, { inkW: 4, shadow: 3 }), nstr = F.fmt(nv), nw2 = 0; for (i = 0; i < nstr.length; i++) nw2 += T(nstr[i], osz, ofl, oo).tw;
        var bsc = land2 >= 0 ? punch(land2, 0.4, 420) : 1, tw2 = l1.tw + nw2 * bsc + l2.tw, ox = 640 - tw2 / 2 + (land2 >= 0 && land2 < 260 ? R((F.hash(Math.floor(S.amb / 33), 79) - 0.5) * 10 * (1 - land2 / 260)) : 0), oy2 = py3 + 196; F.drawText(V, l1, ox + l1.tw / 2, oy2, 1, 0.5, 0.5); num(V, nstr, osz, ofl, oo, ox + l1.tw + nw2 * bsc / 2, oy2, bsc, 0.5); F.drawText(V, l2, ox + l1.tw + nw2 * bsc + l2.tw / 2, oy2 + 6, 1, 0.5, 0.5); }
      /* the weapon's card, lower right: what it is, how GOOD it is (the grade is separate from the luck, owner 190), and the choice */
      if (ou > 0) { var slot = U.slot || [421, 579], ks = en.choice === 'equip' ? lerp(1, 0.2, oe) : lerp(1, 0.6, oe), tx0 = en.choice === 'equip' ? lerp(958, slot[0], oe) : 958 + 420 * oe, ty0 = en.choice === 'equip' ? lerp(486, slot[1], oe) - Math.sin(ou * Math.PI) * 60 : 486 + 520 * oe; V.save(); V.translate(R(tx0), R(ty0)); V.scale(ks, ks); V.translate(-958, -486); }
      var inn2 = F.eo(clamp((a - 500) / 260, 0, 1)); if (a > 500) plate(V, 668 + (1 - inn2) * 700, 268, 580, 436, '#14101F', rc6.c);
      if (a > 760) { V.fillStyle = rc6.f[1]; V.fillRect(676, 276, 564, 62);
        var vn = pln.vr ? pln.vr.n + ' ' : '', rw2 = T(vn + rc6.n, vn ? 50 : 60, rfl, { ink: rc6.f[0], inkW: 5, shadow: 4 }); F.drawText(V, rw2, cx3, 307, slam(a - 760, 180, 2.2), 0.5, 0.5);
        var nsz = pln.name.length > 20 ? 46 : pln.name.length > 16 ? 52 : 60, nm2 = T(pln.name, nsz, [CREAM, '#E0CFA8', '#FFFFFF'], { inkW: 6, shadow: 5 }); F.drawText(V, nm2, cx3, 374, slam(a - 860, 180, 2.2), 0.5, 0.5);
        var se2 = seal(pln.grade), sk2 = slam(a - 1300, 220, 3.6) * 2, sdw = R(se2.width * sk2 / 2) * 2, sxc = 764, syc = 480; if (sdw > 0) { if (pln.grade >= 6 && a > 1500) { for (i = 0; i < 8; i++) { var an2 = S.amb / 700 + i * Math.PI / 4; F.poly(V, [[sxc + Math.cos(an2 - 0.12) * 66, syc + Math.sin(an2 - 0.12) * 66], [sxc + Math.cos(an2) * 116, syc + Math.sin(an2) * 116], [sxc + Math.cos(an2 + 0.12) * 66, syc + Math.sin(an2 + 0.12) * 66]], i % 2 ? '#FFF6B0' : '#FFFFFF'); } } V.drawImage(se2, R(sxc - sdw / 2), R(syc - sdw / 2), sdw, sdw); }
        var pw2 = clamp((a - 1400) / 800, 0, 1), pval = R(lerp(pln.powerF, pln.power, F.eo(pw2))), plb = T('POWER', 44, CREAM, { inkW: 4, shadow: 3 }), pfl = pln.grade >= 6 ? ['#FFFFFF', '#FFD23C', '#FFFFFF'] : ['#FFFFFF', '#FFE08A', '#FFFFFF'], psz = F.fmt(pln.power).length > 5 ? 100 : 124;
        /* brief 317-F2: on a DUPLICATE the big number is YOUR weapon's new power ("YOUR NOONBLADE", 880 rolling up to 968, "WAS 880 +10%"), not the duplicate's own */
        var dup = en.star && en.star.p1 > 0 ? en.star : null;
        if (dup && a > 1340) { var yl = T(dup.name || 'YOURS', 44, ['#FFFFFF', '#FFE08A'], { inkW: 4, shadow: 3 }); F.drawText(V, yl, 872, 418, slam(a - 1340, 160, 2) * Math.min(1, 360 / yl.w), 0, 0.5);
          var dv = R(lerp(dup.p0, dup.p1, F.eo(clamp((a - 2500) / 700, 0, 1)))), dsz = F.fmt(dup.p1).length > 5 ? 100 : 124, dfl = ['#FFFFFF', '#FFD23C', '#FFFFFF'];
          num(V, F.fmt(dv), dsz, dfl, { inkW: 9, shadow: 8, ink: '#24100C' }, 872, 484, punch(a - 3200, 0.3, 420) * slam(a - 1400, 200, 1.8), 0);
          if (a > 3200) { var dpc = Math.round((dup.p1 / Math.max(1, dup.p0) - 1) * 100), dw2 = T('WAS ' + F.fmt(dup.p0) + '   +' + dpc + '% POWER', 36, ['#D8FFDC', '#5CE06A'], { ink: '#0A3A16', inkW: 4, shadow: 3 }); F.drawText(V, dw2, 872, 548, slam(a - 3200, 170, 2), 0, 0.5); } }
        else if (a > 1340) { F.drawText(V, plb, 872, 418, slam(a - 1340, 160, 2), 0, 0.5); num(V, F.fmt(pval), psz, pfl, { inkW: 9, shadow: 8, ink: '#24100C' }, 872, 484, punch(a - 2200, 0.22, 380) * slam(a - 1400, 200, 1.8), 0);
          var gb = T('GRADE ' + M.GRADES[pln.grade] + (pln.grade > 0 ? '   +' + gradeBonus(pln.grade) + '% POWER' : '   BASE POWER'), 36, pln.grade >= 5 ? ['#FFFFFF', '#FFE08A'] : '#C8C0E0', { inkW: 4, shadow: 3 }); F.drawText(V, gb, 872, 548, slam(a - 2260, 170, 2), 0, 0.5); }
        if (a > 2400 && !en.noVs) { var vsv = en.vs === undefined ? pln.vs : en.vs, up = vsv >= 0, vt = T((up ? '+' : '') + F.fmt(vsv) + '%', 48, up ? ['#D8FFDC', '#5CE06A'] : ['#FFD0D0', '#FF5A5A'], { ink: up ? '#0A3A16' : '#4A0A0A', inkW: 5, shadow: 4 }), vs = T('vs ' + (en.mine || pln.mine).name + ' (' + F.fmt((en.mine || pln.mine).power) + ')', 28, '#C8C0E0', { inkW: 3, shadow: 2 }), va = a - 2400, vsS = slam(va, 180, 2.2);
          var ax = 700, ay = 590; if (vsS > 0.5) { F.poly(V, up ? [[ax - 4, ay + 14], [ax + 16, ay - 20], [ax + 36, ay + 14]] : [[ax - 4, ay - 16], [ax + 16, ay + 18], [ax + 36, ay - 16]], INK); F.poly(V, up ? [[ax + 4, ay + 9], [ax + 16, ay - 11], [ax + 28, ay + 9]] : [[ax + 4, ay - 11], [ax + 16, ay + 9], [ax + 28, ay - 11]], up ? '#5CE06A' : '#FF5A5A'); }
          F.drawText(V, vt, 748, 590, vsS, 0, 0.5); F.drawText(V, vs, 748 + vt.w + 8, 594, slam(va - 120, 160, 1.8), 0, 0.5); }
        /* brief 312-A: the card decides honestly. The two boxes stay where they were; en.map says what each MEANS ('equip' | 'collect' | null = no button), en.lab the words,
           en.star the duplicate's star row (the new star lands, the power goes up), en.scrap what a weaker weapon becomes. chest2.js fills them on 'card'. Nothing set = the old card. */
        var MP = en.map || { equip: 'equip', collect: 'collect' }, LB = en.lab || {}, bigK = MP.equip, smK = MP.collect;
        if (en.star && a > 2400) { var st5 = en.star, sa5 = a - 2400, i5, sx5 = 704, sy5 = 590; for (i5 = 0; i5 < 5; i5++) { var new5 = i5 === st5.to - 1 && st5.to > st5.from, sc5 = new5 ? slam(sa5 - 520, 220, 3.2) : slam(sa5 - i5 * 70, 160, 2); if (new5 && sa5 < 520) sc5 = 0; starPx(V, sx5 + i5 * 38, sy5, new5 ? 1 : sc5, i5 < st5.to && (!new5 || sa5 >= 520), new5 && sa5 >= 520 ? sc5 : 1); }
          /* brief 317-F2: the old 'YOURS 880 > 968' line went into the big number above; the star row speaks for itself */ }
        if (en.scrap && a > 2400) { var sp5 = en.scrap, sa6 = a - 2400, ss6 = slam(sa6 - 200, 200, 1.6); if (ss6 > 0) { V.save(); V.translate(340, 676); V.scale(ss6, ss6); V.translate(-340, -676); plate(V, 40, 646, 600, 60, '#14101F', '#8C8CA8');
            var sl6 = T(sp5.word + ' +' + sp5.n + ' SCRAP', 32, ['#FFFFFF', '#C8D0E8'], { inkW: 3, shadow: 2 }), sr6 = T(sp5.have + ' / ' + sp5.need + ' = A SURE GRADE B', 26, '#C8C0E0', { inkW: 3, shadow: 2 }); F.drawText(V, sl6, 60, 676, 1, 0, 0.5); F.drawText(V, sr6, 66 + sl6.w + 6, 678, 1, 0, 0.5); V.restore(); } }
        if (a > en.btnAt) { var ba = a - en.btnAt, hov = en.hover, pulse = 1 + 0.025 * Math.sin(S.amb / 260), eqs = slam(ba, 200, 1.6) * (hov === bigK ? 1.06 : pulse) * (ch === bigK ? punch(ca, 0.25) : 1), cos = smK ? slam(ba - 120, 200, 1.6) * (hov === smK ? 1.06 : 1) * (ch === smK ? punch(ca, 0.25) : 1) : 0;
          var ew = R(330 * eqs), eh = R(66 * eqs), ex2 = 852, ey2 = 652; if (ew > 4) { V.fillStyle = INK; V.fillRect(R(ex2 - ew / 2) - 6, R(ey2 - eh / 2) - 6, ew + 12, eh + 18); V.fillStyle = '#C96A0A'; V.fillRect(R(ex2 - ew / 2), R(ey2 - eh / 2) + 8, ew, eh); V.fillStyle = ch === bigK ? '#FFFFFF' : '#FFC440'; V.fillRect(R(ex2 - ew / 2), R(ey2 - eh / 2), ew, eh); V.fillStyle = '#FFF0A8'; V.fillRect(R(ex2 - ew / 2), R(ey2 - eh / 2), ew, 8);
            var et = T(ch === bigK ? (LB.bigDone || 'EQUIPPED!') : (LB.big || 'EQUIP NOW'), 50, '#3A1A02', { ink: '#FFF0A8', inkW: 0, shadow: 0 }); F.drawText(V, et, ex2, ey2 + 2, eqs * Math.min(1, 300 / et.w), 0.5, 0.5); }
          var cw = R(176 * cos), chh = R(56 * cos), cx4 = 1132, cy4 = 656; if (cw > 4) { V.fillStyle = INK; V.fillRect(R(cx4 - cw / 2) - 5, R(cy4 - chh / 2) - 5, cw + 10, chh + 16); V.fillStyle = '#1C1830'; V.fillRect(R(cx4 - cw / 2), R(cy4 - chh / 2) + 6, cw, chh); V.fillStyle = ch === smK ? '#FFFFFF' : '#3A3460'; V.fillRect(R(cx4 - cw / 2), R(cy4 - chh / 2), cw, chh); V.fillStyle = '#5A5488'; V.fillRect(R(cx4 - cw / 2), R(cy4 - chh / 2), cw, 6);
            var ct = T(ch === smK ? (LB.smallDone || 'KEPT') : (LB.small || 'KEEP'), 38, ch === smK ? '#1C1830' : CREAM, { inkW: ch === smK ? 0 : 3, shadow: 0 }); F.drawText(V, ct, cx4, cy4 + 2, cos * Math.min(1, 160 / ct.w), 0.5, 0.5); } } } }
    if (ui.end && ui.end.on && ui.end.out) V.restore();
    if (ui.title && t >= ui.title.t0 && t < ui.title.t0 + ui.title.dur) { var ti = ui.title; a = t - ti.t0; var o3 = a > ti.dur - 200 ? 1 - (a - (ti.dur - 200)) / 200 : 1; tx = T(ti.text, ti.size || 72, ti.fill || ['#E8FFF9', '#19D3C5', '#FFFFFF'], { ink: ti.ink || '#04141C', inkW: 6, shadow: 6, rim: ti.rim, rimW: 3 }); F.drawText(V, tx, 640, ti.y || 120, slam(a, 220, 2), 0.5, 0.5, clamp(o3, 0, 1)); if (ti.sub) { var ts = T(ti.sub, 36, CREAM, { inkW: 4 }); F.drawText(V, ts, 640, (ti.y || 120) + 62, slam(a - 200, 180, 1.8), 0.5, 0.5, clamp(o3, 0, 1)); } }
    if (ui.skip && !ui.clean) { var sk3 = T('CLICK TO SKIP', 24, '#C8C0E0', { inkW: 3, shadow: 0 }); F.drawText(V, sk3, 1266, 708, 1, 1, 1, 0.75); }
  };
  U.buttons = { equip: [852 - 165, 652 - 36, 330, 80], collect: [1132 - 88, 656 - 30, 176, 70] };
})();
