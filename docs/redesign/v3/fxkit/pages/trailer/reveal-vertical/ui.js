/* UI4, VERTICAL (reveal-vertical): the same screen-space layer re-laid for a 1080 x 1920 phone frame, top to bottom:
   TOP THIRD the rarity word (always whole: it is fitted to 1000 px) and under it the 7-step rarity strip (the pips of the 16:9 page, now a row that
   lights the current tier; CALAMITY sits right of MYTHICAL, so 'above Mythical' is shown, not said); MIDDLE the chest (the stage); LOWER THIRD the LUCK
   counter, always centred and big, and the weapon card. Original header follows.
   UI4: the screen-space layer of reveal 4 (brief 135): BOSS DEFEATED banner, the six-chest ladder, LUCK xN (the genre's counter),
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

  /* ---- the phone layout (all numbers are 1080 x 1920 screen px) ---- */
  /* (in the temper the LUCK moves up under the folded card: LUCK_YT) TikTok covers about the top 120 px (tabs) and the bottom 300-350 px (caption) and a strip on the right: the words and numbers stay out of those */
  var CXS = 540, WORD_Y = 236, STRIP_Y = 432, LUCK_Y = 1430, LUCK_YB = 1450, LUCK_YT = 440, CARD_Y = 392;
  function luckLg(v) { return Math.min(5.5, Math.log10(Math.max(1, v))); }
  /* where the LUCK number sits (the chips fly there; the clover stream starts there) */
  U.luckAt = function (S, big) { var ui = S.ui, b = big === undefined ? clamp(ui.luck.big, 0, 1) : big, ga = ui.grade ? clamp(ui.grade.a, 0, 1) : 0; return [CXS, lerp(lerp(LUCK_Y, LUCK_YB, b), LUCK_YT, ga)]; };

  U.draw = function (S, V) { var ui = S.ui, t = S.t, i, a, s, tx;
    V.imageSmoothingEnabled = false; if (ui.hide) return; var face = S.face > 0; /* the captain's face cut-in owns the frame: only the word stays over it */
    /* reaction panels: a row of three between the strip and the chest */
    (ui.panels || []).forEach(function (p, pi) { var age = t - p.t0; if (age < 0 || age > p.dur) return; var inn = F.eb(clamp(age / 170, 0, 1), 1.4), out = age > p.dur - 130 ? F.ei((age - (p.dur - 130)) / 130) : 0, dir = p.side < 0 ? -1 : 1, slotX = [190, 540, 890][pi % 3], x = slotX + dir * (1 - inn) * 760 + dir * out * 900, y = 600, w = 290, h = 176, sk = 30, rc = M.RAR[p.r];
      F.poly(V, [[x - w / 2 + sk - 8, y - h / 2 - 8], [x + w / 2 + sk + 8, y - h / 2 - 8], [x + w / 2 - sk + 8, y + h / 2 + 8], [x - w / 2 - sk - 8, y + h / 2 + 8]], INK);
      F.poly(V, [[x - w / 2 + sk - 2, y - h / 2 - 2], [x + w / 2 + sk + 2, y - h / 2 - 2], [x + w / 2 - sk + 2, y + h / 2 + 2], [x - w / 2 - sk - 2, y + h / 2 + 2]], rc.c);
      V.save(); V.beginPath(); V.moveTo(x - w / 2 + sk + 4, y - h / 2 + 4); V.lineTo(x + w / 2 + sk - 4, y - h / 2 + 4); V.lineTo(x + w / 2 - sk - 4, y + h / 2 - 4); V.lineTo(x - w / 2 - sk + 4, y + h / 2 - 4); V.closePath(); V.clip();
      V.fillStyle = rc.f[1]; V.fillRect(x - w, y - h, w * 2, h * 2); V.fillStyle = rc.f[2]; for (i = 0; i < 9; i++) { var ly = y - h / 2 + ((i * 37 + Math.floor(age / 40) * 23) % h); V.fillRect(x - w, R(ly), w * 2, 4 + (i % 3) * 2); }
      var bob = R(Math.sin(age / 70) * 3) * (age < 400 ? 1 : 0); ST.bust(V, p.who, x - 96, y - 92 + bob, 6); V.restore();
      var ex = T(p.mark || '!!', 64, ['#FFFFFF', rc.hi], { ink: rc.f[0], inkW: 5 }); F.drawText(V, ex, x + 84, y - 44 + R(Math.sin(age / 60) * 3), punch(age - 120, 0.4), 0.5, 0.5); });

    /* banner (BOSS DEFEATED), top third */
    if (ui.banner && t >= ui.banner.t0 && t < ui.banner.t0 + ui.banner.dur) { var b = ui.banner; a = t - b.t0; s = slam(a, 200, 2.4); var out = a > b.dur - 140 ? 1 - F.ei((a - (b.dur - 140)) / 140) : 1; tx = T(b.text, 124, b.fill || ['#FFF6B0', '#FFC440', '#FFFFFF'], { inkW: 9, shadow: 9, ink: b.ink || '#24100C', rim: b.rim, rimW: 3 });
      var fitB = Math.min(s, 1020 / tx.w), bw = R(tx.w * fitB), bh = R(tx.h * fitB * out); if (bh > 1) V.drawImage(tx.c, R(CXS - bw / 2), R(380 - bh / 2), bw, bh); }

    /* the six-chest ladder: two rows of three in the top third (2x, whole pixels) */
    if (ui.ladder && ui.ladder.a > 0) { var L = ui.ladder, y0 = 40 - (1 - L.a) * 660;
      plate(V, 30, y0, 1020, 590, '#161226', '#3A3060');
      for (i = 0; i < 6; i++) { var lit = i <= L.idx, cur = i === L.idx, cx = 200 + (i % 3) * 340, gy = y0 + (i < 3 ? 222 : 494), pa = cur ? t - L.t0 : 999, ps = cur ? punch(pa, 0.35, 380) : 1, k = 3, iw = R(C4.GW * k * ps), ih = R(C4.GH * k * ps), blink = (i === L.idx + 1 && L.next && (Math.floor(t / 120) % 2 === 0));
        V.drawImage(chestIcon(M.TYPES[i].id, lit || blink), R(cx - iw / 2), R(gy - ih * (C4.GY / C4.GH)), iw, ih);
        if (cur) { V.fillStyle = INK; V.fillRect(R(cx - 110), gy + 2, 220, 8); V.fillStyle = M.TYPES[i].c; V.fillRect(R(cx - 108), gy + 4, 216, 4); }
        var lt = T('x' + F.fmtM(Math.pow(1 / M.TYPES[i].p, M.K)), cur ? 52 : 42, lit ? (cur ? ['#D8FFDC', '#5CE06A'] : '#5CE06A') : '#4A4666', { ink: cur ? '#0A3A16' : INK, inkW: 4, shadow: 2 }); F.drawText(V, lt, cx, gy + 14, cur ? punch(pa, 0.3) : 1, 0.5, 0); } }

    /* the type plate (name of the chest): under the ladder */
    if (ui.tplate && ui.tplate.on) { var tp = ui.tplate; a = t - tp.t0; var TT = M.TYPES[tp.idx]; tx = T(TT.n, tp.idx === 5 ? 96 : 76, [F.mix(TT.c, '#FFFFFF', 0.55), TT.c, '#FFFFFF'], { inkW: 7, shadow: 7 }); var tpy = ui.luck && ui.luck.on ? 1236 : 1400; F.drawText(V, tx, CXS, tpy, Math.min(slam(a, 180, 2.2), 1020 / tx.w), 0.5, 0.5);
      if (tp.sub) { var st2 = T(tp.sub, 40, CREAM, { inkW: 4 }); F.drawText(V, st2, CXS, tpy + 66, slam(a - 120, 160, 1.8), 0.5, 0.5); } }

    /* LUCK xN: always centred in the lower third, big (owner 182 likes it huge and green with clovers; owner 209: "i do like the luck thing") */
    if (ui.luck && ui.luck.on && !face) { var lk = ui.luck, big = clamp(lk.big, 0, 1), ga0 = ui.grade ? clamp(ui.grade.a, 0, 1) : 0, v = lk.v, lg = luckLg(v), size = R(lerp(lerp(88 + lg * 10, 140 + lg * 14, big), 84 + lg * 6, ga0) / 4) * 4, pa2 = t - lk.t0, pu = clamp(pa2 / 460, 0, 1), amt = lk.amt || 0.3;
      var popY = pa2 >= 0 && pu < 1 ? -R(amt * (70 + 60 * big) * Math.exp(-pu * 3.4) * Math.abs(Math.cos(pu * Math.PI * 2.5))) : 0, ps2 = pa2 >= 0 && pu < 1 ? 1 + amt * 0.5 * Math.exp(-pu * 5) : 1, hot = lk.hot || 0, shk = (pa2 >= 0 && pa2 < 260 ? amt * 14 * (1 - pa2 / 260) : 0) + hot * 2.6, jx2 = shk ? R((F.hash(Math.floor(S.amb / 33), 61) - 0.5) * 2 * shk) : 0, jy2 = shk ? R((F.hash(Math.floor(S.amb / 33), 67) - 0.5) * shk) : 0;
      var g1 = ['#C8FF9A', '#3CC850', '#FFFFFF'], lab = T('LUCK', R(lerp(lerp(48, 60, big), 44, ga0) / 4) * 4, g1, { ink: '#0A3A16', inkW: 5, rim: '#D8FFDC', rimW: 2, shadow: 3 }), mk = function (sz) { return T('x' + F.fmtL(v), sz, g1, { ink: '#0A3A16', inkW: Math.max(5, R(sz / 16)), rim: '#D8FFDC', rimW: 2, shadow: Math.max(4, R(sz / 16)) }); }, num2 = mk(size); while (num2.w > 980 && size > 40) { size -= 4; num2 = mk(size); }
      var anc = U.luckAt(S), cl = clover('#5CE06A', '#0A3A16', '#D8FFDC'), cx2 = anc[0] + jx2, cy2 = anc[1] + popY + jy2, ck = 3, lw = lab.w + 2 * (15 * ck + 10), lx = cx2 - lw / 2, ly = cy2 - num2.h * ps2 * 0.5 + 8 - (popY ? R(popY * 0.25) : 0);
      V.drawImage(cl, R(lx), R(ly - lab.h / 2 - 8 * ck), 15 * ck, 16 * ck); F.drawText(V, lab, lx + 15 * ck + 10, ly, 1, 0, 1); V.drawImage(cl, R(lx + 15 * ck + 10 + lab.w + 10), R(ly - lab.h / 2 - 8 * ck), 15 * ck, 16 * ck);
      F.drawText(V, num2, cx2, cy2, ps2, 0.5, 0.5);
      if (big > 0.5 && lk.tag && t >= lk.tagT0) { var ta = t - lk.tagT0, tg = T(lk.tag, 76, lk.tagFill || ['#FFFFFF', '#7CF0E0'], { ink: '#0A3A4A', inkW: 6, shadow: 6 }); F.drawText(V, tg, CXS, anc[1] + num2.h * 0.5 + 64, slam(ta, 200, 2.6), 0.5, 0.5); }
      if (big < 0.5 && ga0 < 0.5 && lk.type !== undefined && !(ui.card && ui.card.on)) { var tt = T(M.TYPES[lk.type].n + (lk.ev ? ' + ' + lk.ev : ''), 38, M.TYPES[lk.type].c, { inkW: 4, shadow: 3 }); F.drawText(V, tt, CXS, anc[1] + num2.h * 0.5 + 34, 1, 0.5, 0.5); } }
    /* cause chips: pop over the chest, hang, then dive into the counter */
    (ui.chips || []).forEach(function (c) { var age = t - c.t0; if (age < 0 || age > c.hang + c.fly) return; var u = age < c.hang ? 0 : F.ei((age - c.hang) / c.fly), x = lerp(c.x, c.tx, u), y = lerp(c.y, c.ty, u) - Math.sin(u * Math.PI) * 80, sc = slam(age, 170, 2.6) * (1 - 0.55 * u);
      var m = T(c.text, 104, ['#FFFFFF', '#FFE08A', '#FFFFFF'], { ink: '#24100C', inkW: 8, shadow: 7 }); F.drawText(V, m, x, y, sc, 0.5, 0.5); if (c.sub && u < 0.3) { var sb = T(c.sub, 38, CREAM, { inkW: 4 }); F.drawText(V, sb, x, y + 64 * sc, sc, 0.5, 0.5); } });

    /* THE RARITY STRIP (replaces the 16:9 page's pips at the right edge and its 'BEYOND MYTHICAL' line): seven gems in a row under the word, lit up to
       the current tier, the next one blinking during a gamble; the 7th is a '?' until MYTHICAL is reached (as on the 16:9 page), then it is CALAMITY. */
    if (ui.pips && ui.pips.a > 0 && !face) { var P = ui.pips, pa5 = clamp(P.a, 0, 1), sy0 = STRIP_Y - (1 - pa5) * 60, gapX = 146, x00 = CXS - gapX * 3;
      V.globalAlpha = 0.72 * pa5; V.fillStyle = '#07060C'; V.fillRect(30, sy0 - 52, 1020, 128); V.globalAlpha = 1;
      V.fillStyle = INK; V.fillRect(x00, sy0 - 4, gapX * 6, 8); var litTo = Math.max(0, P.r); for (i = 0; i < litTo; i++) { V.fillStyle = M.RAR[i + 1].c; V.fillRect(R(x00 + i * gapX), sy0 - 2, gapX, 4); }
      for (i = 0; i < 7; i++) { var px = x00 + i * gapX, py = sy0, rc2 = M.RAR[i], litp = i <= P.r, nxt = i === P.next, cur2 = i === P.r, pp = cur2 ? punch(t - P.t0, 0.6, 420) : 1, hs = R((cur2 ? 32 : litp ? 22 : 17) * pp);
        var hidden = i === 6 && P.r < 5 && !nxt;
        if (hidden) { var qm = T('?', 44, '#6A6490', { inkW: 4, shadow: 0 }); F.drawText(V, qm, px, py, 1, 0.5, 0.5); }
        else { F.poly(V, [[px, py - hs - 6], [px + hs + 6, py], [px, py + hs + 6], [px - hs - 6, py]], INK);
          if (litp) { F.poly(V, [[px, py - hs], [px + hs, py], [px, py + hs], [px - hs, py]], rc2.f[2]); F.poly(V, [[px, py - hs], [px + hs, py], [px, py], [px - hs, py]], rc2.c); F.poly(V, [[px, py - hs + 4], [px + 6, py - 4], [px, py - 2], [px - hs + 6, py - 2]], rc2.hi); }
          else { F.poly(V, [[px, py - hs], [px + hs, py], [px, py + hs], [px - hs, py]], nxt && (Math.floor(S.amb / 130) % 2) ? rc2.f[2] : '#262040'); if (nxt) { F.poly(V, [[px, py - 7], [px + 7, py], [px, py + 7], [px - 7, py]], (Math.floor(S.amb / 130) % 2) ? rc2.c : rc2.f[1]); } } }
        var lbl = hidden ? '???' : rc2.n, lcol = cur2 ? (i === 6 ? ['#E8FFF9', '#19D3C5'] : [rc2.hi, rc2.c]) : litp ? rc2.c : (nxt && (Math.floor(S.amb / 130) % 2) ? rc2.c : '#5A5478'), lt3 = T(lbl, cur2 ? 36 : 30, lcol, { ink: INK, inkW: 3, shadow: cur2 ? 2 : 0 }); F.drawText(V, lt3, px, py + 52, Math.min(1, (gapX - 4) / lt3.w), 0.5, 0.5); } }

    /* (no NEXT line: owner 182 "why should it tell?") the TAP variant only shows its prompt */
    if (ui.tap) { var tpz = T('TAP!', 80, ['#FFFFFF', '#FFE08A'], { inkW: 6 }); F.drawText(V, tpz, CXS, 1700, 1 + 0.08 * Math.sin(S.amb / 90), 0.5, 0.5); }

    /* the rarity word: top third, centred, fitted to 1000 px so it is never cut off (the slam never pushes it wider either) */
    if (ui.word && ui.word.on) { var w = ui.word, rc4 = M.RAR[w.r]; a = t - w.t0; if (a >= 0 && a < w.dur) { var sizes = [152, 160, 172, 180, 188, 196, 212], sz2 = sizes[w.r], sc2 = slam(a, 190, 2.4), outw = a > w.dur - 120 ? 1 - F.ei((a - (w.dur - 120)) / 120) : 1;
        var fill = w.r === 6 ? ['#E8FFF9', '#19D3C5', '#FFFFFF'] : [rc4.hi, rc4.c, '#FFFFFF']; tx = T(rc4.n, sz2, fill, { ink: rc4.f[0], inkW: Math.max(6, R(sz2 / 14)), rim: w.r >= 4 ? (w.r === 6 ? '#19D3C5' : rc4.hi) : null, rimW: 3, shadow: Math.max(6, R(sz2 / 16)) });
        var jx = a < 130 ? R((F.hash(Math.floor(a / 33), 5) - 0.5) * 12) : 0, scW = Math.min(sc2, 1000 / tx.w), ww = R(tx.w * scW), wh = R(tx.h * scW * outw); if (wh > 1) V.drawImage(tx.c, R(CXS - ww / 2) + jx, R(WORD_Y - wh / 2), ww, wh); } }

    /* the weapon card: under the LUCK in the lower third (its rarity is the word at the top); it folds to one line at the top while the blade is tempered */
    if (ui.card && ui.card.on) { var cd = ui.card, rc5 = M.RAR[cd.r]; a = t - cd.t0; if (a >= 0) { var o2 = cd.out ? 1 - clamp((t - cd.out) / 160, 0, 1) : 1, mini = cd.mini || 0, cfill = cd.r === 6 ? ['#E8FFF9', '#19D3C5'] : [rc5.hi, rc5.c]; if (o2 > 0) {
        if (mini < 0.5) { var mo = 1 - mini * 2, cy0 = CARD_Y;
          var nsz0 = cd.name.length > 17 ? 80 : 92, nm = T(cd.name, nsz0, [CREAM, '#E0CFA8', '#FFFFFF'], { inkW: 8, shadow: 7 }); F.drawText(V, nm, CXS, cy0, Math.min(slam(a - 120, 200, 2.6), 1020 / nm.w) * o2 * mo, 0.5, 0.5);
          if (cd.sub && t >= cd.subT0) { var csb = T(cd.sub, 42, cfill, { ink: rc5.f[0], inkW: 4, shadow: 3 }); F.drawText(V, csb, CXS, cy0 + 82, slam(t - cd.subT0, 170, 2) * o2 * mo, 0.5, 0.5); }
          if (cd.varTag && t >= cd.varT0) { var cvt = T(cd.varTag, 68, cd.varFill, { ink: '#0A1830', inkW: 6, shadow: 5, rim: '#FFFFFF', rimW: 2 }); F.drawText(V, cvt, CXS, cy0 + 160, slam(t - cd.varT0, 200, 3) * o2 * mo, 0.5, 0.5); } }
        else { var mi = (mini - 0.5) * 2, r1 = T(rc5.n, 52, cfill, { ink: rc5.f[0], inkW: 5, shadow: 4 }), n1 = T(cd.name, 64, [CREAM, '#E0CFA8', '#FFFFFF'], { inkW: 6, shadow: 5 }), sc1 = Math.min(1, 1020 / Math.max(r1.tw, n1.tw)); F.drawText(V, r1, CXS, 150, mi * o2 * sc1, 0.5, 0.5); F.drawText(V, n1, CXS, 226, mi * o2 * sc1, 0.5, 0.5); } } } }

    /* THE TEMPER: the letters F..S and the POWER under the blade (the blade sits in the middle of the frame) */
    if (ui.grade && ui.grade.a > 0) { var G = ui.grade, bw = 868, bx0 = CXS - bw / 2, seg = bw / 7, ga = clamp(G.a, 0, 1), ly2 = 1180 + (1 - ga) * 40;
      /* the forge bench: the lower part of the frame goes dark under the letters, so the open chest below the blade does not fight the POWER (the weakest second of the first cut) */
      var fb = R(1100 + (1 - ga) * 820); V.fillStyle = INK; V.fillRect(0, fb - 8, 1080, 8); V.fillStyle = '#3A3060'; V.fillRect(0, fb, 1080, 6); V.fillStyle = '#0E0B18'; V.fillRect(0, fb + 6, 1080, 1920 - fb - 6);
      plate(V, bx0 - 26, ly2 - 52, bw + 52, 100, '#14101F', '#3A3060');
      for (i = 0; i < 7; i++) { var on = i <= G.idx, cur = i === G.idx, nxt2 = i === G.idx + 1 && G.fill > 0.02, pa4 = cur ? t - G.t0 : 999, k2 = (cur ? punch(pa4, 0.5, 380) * 1.2 : 1) * ga, gx = bx0 + (i + 0.5) * seg, m = GMAT[i], sx0 = R(bx0 + i * seg) + 3, sw = R(seg) - 6;
        V.fillStyle = on ? m[1] : '#221C38'; V.fillRect(sx0, ly2 + 28, sw, 10); if (on) { V.fillStyle = m[2]; V.fillRect(sx0, ly2 + 28, sw, 4); } if (nxt2) { var fw2 = R(sw * clamp(G.fill, 0, 1)); V.fillStyle = m[1]; V.fillRect(sx0, ly2 + 28, fw2, 10); V.fillStyle = '#FFFFFF'; V.fillRect(sx0 + Math.max(0, fw2 - 3), ly2 + 28, Math.min(3, fw2), 10); }
        var lt2 = T(M.GRADES[i], 72, on ? (i >= 6 ? ['#FFFFFF', '#FFD23C'] : i >= 4 ? ['#FFFFFF', m[2]] : CREAM) : (nxt2 && G.hot && (Math.floor(S.amb / 110) % 2 === 0) ? '#B8B0D8' : '#4A4666'), { ink: on && i >= 6 ? '#6A3A08' : INK, inkW: 5, shadow: on ? 3 : 0 }); F.drawText(V, lt2, gx, ly2 - 8 - (cur ? R(12 * Math.max(0, 1 - pa4 / 200)) : 0), k2, 0.5, 0.5); }
      var py2 = ly2 + 136, pfill = G.idx >= 6 ? ['#FFFFFF', '#FFD23C', '#FFFFFF'] : ['#FFFFFF', '#FFE08A', '#FFFFFF'], pstr = F.fmt(G.power), pk = punch(t - G.pt0, 0.34, 340) * ga, pop3 = t - G.pt0 >= 0 && t - G.pt0 < 300 ? -R(18 * (1 - (t - G.pt0) / 300)) : 0, pl = T('POWER', 52, CREAM, { inkW: 5, shadow: 3 });
      var nw = 0; for (i = 0; i < pstr.length; i++) nw += T(pstr[i], 132, pfill, { inkW: 9, shadow: 8, ink: '#24100C' }).tw; var tot = pl.tw + 20 + nw, px0 = CXS - tot / 2;
      F.drawText(V, pl, px0 + pl.tw / 2, py2 + 18, ga, 0.5, 0.5); num(V, pstr, 132, pfill, { inkW: 9, shadow: 8, ink: '#24100C' }, px0 + pl.tw + 20 + nw / 2, py2 + pop3, pk, 0.5);
      if (G.idx > 0 && t - G.t0 > 120) { var bn = T('+' + gradeBonus(G.idx) + '% vs F', 48, ['#D8FFDC', '#5CE06A'], { ink: '#0A3A16', inkW: 5, shadow: 3 }); F.drawText(V, bn, CXS, py2 + 96, slam(t - G.t0 - 120, 170, 2) * ga, 0.5, 0.5); }
      else if (G.idx === 0) { var bn0 = T('GRADE F = BASE POWER', 36, '#C8C0E0', { inkW: 4, shadow: 2 }); F.drawText(V, bn0, CXS, py2 + 96, ga, 0.5, 0.5); } }
    /* the grade seal: above the blade, right */
    if (ui.seal && ui.seal.on) { var se = ui.seal; a = t - se.t0; if (a >= 0) { var ss = slam(a, 210, 4.2) * (se.s || 2), sc3 = seal(se.g), sx = 900, sy = 650;
        if (se.g >= 6) { var ph2 = S.amb / 600; for (i = 0; i < 8; i++) { var an = ph2 + i * Math.PI / 4; F.poly(V, [[sx + Math.cos(an - 0.13) * 60, sy + Math.sin(an - 0.13) * 60], [sx + Math.cos(an) * (150 + 14 * Math.sin(S.amb / 160 + i)), sy + Math.sin(an) * (150 + 14 * Math.sin(S.amb / 160 + i))], [sx + Math.cos(an + 0.13) * 60, sy + Math.sin(an + 0.13) * 60]], i % 2 ? '#FFF6B0' : '#FFFFFF'); } }
        var dw = R(sc3.width * ss / 2) * 2; V.drawImage(sc3, R(sx - dw / 2), R(sy - dw / 2), dw, dw); } }

    /* the end card: LUCK + "1 in N" on top, the hero with the weapon in the middle (the stage), the weapon's card and the choice at the bottom */
    if (ui.end && ui.end.on) { var en = ui.end, pln = en.plan, rc6 = M.RAR[pln.rarity]; a = t - en.t0; var ch = en.choice, ca = ch ? t - en.choiceT : -1, rfl = pln.rarity === 6 ? ['#E8FFF9', '#19D3C5', '#FFFFFF'] : [rc6.hi, rc6.c, '#FFFFFF'];
      if (a > 160) { var LAND = 1060, ru = clamp((a - 200) / (LAND - 200), 0, 1), e3 = ru * ru * ru, lv2 = ru >= 1 ? pln.luck : Math.max(1, pln.luck * e3), nv = ru >= 1 ? pln.oneIn : Math.max(1, R(pln.oneIn * e3)), land = a - LAND, lg2 = Math.log10(Math.max(1, pln.luck)), lsz = R(Math.min(184, 116 + lg2 * 10) / 4) * 4,
          lfl = ['#C8FF9A', '#3CC850', '#FFFFFF'], lo = { ink: '#0A3A16', inkW: Math.max(6, R(lsz / 16)), rim: '#D8FFDC', rimW: 2, shadow: Math.max(5, R(lsz / 16)) }, lstr = 'x' + F.fmtL(lv2), lw2 = 0; for (i = 0; i < lstr.length; i++) lw2 += T(lstr[i], lsz, lfl, lo).tw;
        var fit = Math.min(1, 960 / lw2), bs1 = Math.min((land >= 0 ? punch(land, 0.5, 460) : 1) * fit, 1040 / lw2), jx3 = land >= 0 && land < 320 ? R((F.hash(Math.floor(S.amb / 33), 71) - 0.5) * 18 * (1 - land / 320)) : 0, jy3 = land >= 0 && land < 320 ? R((F.hash(Math.floor(S.amb / 33), 73) - 0.5) * 14 * (1 - land / 320)) : 0, pin = F.eo(clamp((a - 160) / 200, 0, 1));
        var py3 = 120 - (1 - pin) * 520; plate(V, 30, py3, 1020, 360, '#0E1A14', '#3CC850');
        var lab2 = T('LUCK', 56, lfl, { ink: '#0A3A16', inkW: 5, rim: '#D8FFDC', rimW: 2, shadow: 3 }), cl2 = clover('#5CE06A', '#0A3A16', '#D8FFDC'); F.drawText(V, lab2, CXS, py3 + 52, 1, 0.5, 0.5); V.drawImage(cl2, R(CXS - lab2.w / 2 - 64), R(py3 + 22), 45, 48); V.drawImage(cl2, R(CXS + lab2.w / 2 + 19), R(py3 + 22), 45, 48);
        num(V, lstr, lsz, lfl, lo, CXS + jx3, py3 + 172 + jy3, bs1, 0.5);
        var land2 = a - LAND - 130, osz = 80, oo = { ink: rc6.f[0], inkW: 6, shadow: 4 }, ofl = [rc6.hi, rc6.c], l1 = T('1 in ', osz, ofl, oo), l2 = T(' chests', 50, CREAM, { inkW: 5, shadow: 3 }), nstr = F.fmt(nv), nw2 = 0; for (i = 0; i < nstr.length; i++) nw2 += T(nstr[i], osz, ofl, oo).tw;
        var bsc = land2 >= 0 ? punch(land2, 0.4, 420) : 1, tw2 = l1.tw + nw2 * bsc + l2.tw, ox = CXS - tw2 / 2 + (land2 >= 0 && land2 < 260 ? R((F.hash(Math.floor(S.amb / 33), 79) - 0.5) * 12 * (1 - land2 / 260)) : 0), oy2 = py3 + 300; F.drawText(V, l1, ox + l1.tw / 2, oy2, 1, 0.5, 0.5); num(V, nstr, osz, ofl, oo, ox + l1.tw + nw2 * bsc / 2, oy2, bsc, 0.5); F.drawText(V, l2, ox + l1.tw + nw2 * bsc + l2.tw / 2, oy2 + 8, 1, 0.5, 0.5); }
      var inn2 = F.eo(clamp((a - 500) / 260, 0, 1)), cy5 = 1170 + R((1 - inn2) * 800); if (a > 500) plate(V, 30, cy5, 1020, 640, '#14101F', rc6.c);
      if (a > 760) { V.fillStyle = rc6.f[1]; V.fillRect(38, cy5 + 8, 1004, 84);
        var vn = pln.vr ? pln.vr.n + ' ' : '', rw2 = T(vn + rc6.n, vn ? 60 : 72, rfl, { ink: rc6.f[0], inkW: 6, shadow: 4 }); F.drawText(V, rw2, CXS, cy5 + 50, slam(a - 760, 180, 2.2), 0.5, 0.5);
        var nsz = pln.name.length > 20 ? 60 : pln.name.length > 16 ? 68 : 80, nm2 = T(pln.name, nsz, [CREAM, '#E0CFA8', '#FFFFFF'], { inkW: 7, shadow: 6 }); F.drawText(V, nm2, CXS, cy5 + 150, Math.min(slam(a - 860, 180, 2.2), 990 / nm2.w), 0.5, 0.5);
        var se2 = seal(pln.grade), sk2 = slam(a - 1300, 220, 3.6) * 2, sdw = R(se2.width * sk2 / 2) * 2, sxc = 190, syc = cy5 + 312; if (sdw > 0) { if (pln.grade >= 6 && a > 1500) { for (i = 0; i < 8; i++) { var an2 = S.amb / 700 + i * Math.PI / 4; F.poly(V, [[sxc + Math.cos(an2 - 0.12) * 66, syc + Math.sin(an2 - 0.12) * 66], [sxc + Math.cos(an2) * 116, syc + Math.sin(an2) * 116], [sxc + Math.cos(an2 + 0.12) * 66, syc + Math.sin(an2 + 0.12) * 66]], i % 2 ? '#FFF6B0' : '#FFFFFF'); } } V.drawImage(se2, R(sxc - sdw / 2), R(syc - sdw / 2), sdw, sdw); }
        var pw2 = clamp((a - 1400) / 800, 0, 1), pval = R(lerp(pln.powerF, pln.power, F.eo(pw2))), plb = T('POWER', 52, CREAM, { inkW: 5, shadow: 3 }), pfl = pln.grade >= 6 ? ['#FFFFFF', '#FFD23C', '#FFFFFF'] : ['#FFFFFF', '#FFE08A', '#FFFFFF'], psz = F.fmt(pln.power).length > 5 ? 124 : 140;
        if (a > 1340) { F.drawText(V, plb, 340, cy5 + 244, slam(a - 1340, 160, 2), 0, 0.5); num(V, F.fmt(pval), psz, pfl, { inkW: 10, shadow: 9, ink: '#24100C' }, 340, cy5 + 326, punch(a - 2200, 0.22, 380) * slam(a - 1400, 200, 1.8), 0);
          var gb = T('GRADE ' + M.GRADES[pln.grade] + (pln.grade > 0 ? '   +' + gradeBonus(pln.grade) + '% POWER' : '   BASE POWER'), 42, pln.grade >= 5 ? ['#FFFFFF', '#FFE08A'] : '#C8C0E0', { inkW: 4, shadow: 3 }); F.drawText(V, gb, 340, cy5 + 404, slam(a - 2260, 170, 2), 0, 0.5); }
        if (a > 2400) { var up = pln.vs >= 0, vt = T((up ? '+' : '') + F.fmt(pln.vs) + '%', 56, up ? ['#D8FFDC', '#5CE06A'] : ['#FFD0D0', '#FF5A5A'], { ink: up ? '#0A3A16' : '#4A0A0A', inkW: 5, shadow: 4 }), vs = T('vs ' + pln.mine.name + ' (' + F.fmt(pln.mine.power) + ')', 34, '#C8C0E0', { inkW: 3, shadow: 2 }), va = a - 2400, vsS = slam(va, 180, 2.2);
          var ax = 90, ay = cy5 + 478; if (vsS > 0.5) { F.poly(V, up ? [[ax - 4, ay + 14], [ax + 16, ay - 20], [ax + 36, ay + 14]] : [[ax - 4, ay - 16], [ax + 16, ay + 18], [ax + 36, ay - 16]], INK); F.poly(V, up ? [[ax + 4, ay + 9], [ax + 16, ay - 11], [ax + 28, ay + 9]] : [[ax + 4, ay - 11], [ax + 16, ay + 9], [ax + 28, ay - 11]], up ? '#5CE06A' : '#FF5A5A'); }
          F.drawText(V, vt, 140, ay, vsS, 0, 0.5); F.drawText(V, vs, 140 + vt.w + 12, ay + 4, slam(va - 120, 160, 1.8), 0, 0.5); }
        if (a > en.btnAt) { var ba = a - en.btnAt, hov = en.hover, pulse = 1 + 0.025 * Math.sin(S.amb / 260), eqs = slam(ba, 200, 1.6) * (hov === 'equip' ? 1.06 : pulse) * (ch === 'equip' ? punch(ca, 0.25) : 1), cos = slam(ba - 120, 200, 1.6) * (hov === 'collect' ? 1.06 : 1) * (ch === 'collect' ? punch(ca, 0.25) : 1);
          var bt = U.buttons, ew = R(bt.equip[2] * eqs), eh = R(84 * eqs), ex2 = bt.equip[0] + bt.equip[2] / 2, ey2 = bt.equip[1] + 42; if (ew > 4) { V.fillStyle = INK; V.fillRect(R(ex2 - ew / 2) - 6, R(ey2 - eh / 2) - 6, ew + 12, eh + 20); V.fillStyle = '#C96A0A'; V.fillRect(R(ex2 - ew / 2), R(ey2 - eh / 2) + 10, ew, eh); V.fillStyle = ch === 'equip' ? '#FFFFFF' : '#FFC440'; V.fillRect(R(ex2 - ew / 2), R(ey2 - eh / 2), ew, eh); V.fillStyle = '#FFF0A8'; V.fillRect(R(ex2 - ew / 2), R(ey2 - eh / 2), ew, 8);
            var et = T(ch === 'equip' ? 'EQUIPPED!' : 'EQUIP NOW', 62, '#3A1A02', { ink: '#FFF0A8', inkW: 0, shadow: 0 }); F.drawText(V, et, ex2, ey2 + 2, eqs, 0.5, 0.5); }
          var cw = R(bt.collect[2] * cos), chh = R(72 * cos), cx4 = bt.collect[0] + bt.collect[2] / 2, cy4 = bt.collect[1] + 36; if (cw > 4) { V.fillStyle = INK; V.fillRect(R(cx4 - cw / 2) - 5, R(cy4 - chh / 2) - 5, cw + 10, chh + 16); V.fillStyle = '#1C1830'; V.fillRect(R(cx4 - cw / 2), R(cy4 - chh / 2) + 6, cw, chh); V.fillStyle = ch === 'collect' ? '#FFFFFF' : '#3A3460'; V.fillRect(R(cx4 - cw / 2), R(cy4 - chh / 2), cw, chh); V.fillStyle = '#5A5488'; V.fillRect(R(cx4 - cw / 2), R(cy4 - chh / 2), cw, 6);
            var ct = T(ch === 'collect' ? 'IN THE BAG' : 'COLLECT', ch === 'collect' ? 38 : 48, ch === 'collect' ? '#1C1830' : CREAM, { inkW: ch === 'collect' ? 0 : 3, shadow: 0 }); F.drawText(V, ct, cx4, cy4 + 2, cos, 0.5, 0.5); } } } }
    if (ui.title && t >= ui.title.t0 && t < ui.title.t0 + ui.title.dur) { var ti = ui.title; a = t - ti.t0; var o3 = a > ti.dur - 200 ? 1 - (a - (ti.dur - 200)) / 200 : 1; tx = T(ti.text, 96, ti.fill || ['#E8FFF9', '#19D3C5', '#FFFFFF'], { ink: ti.ink || '#04141C', inkW: 7, shadow: 7, rim: ti.rim, rimW: 3 }); F.drawText(V, tx, CXS, 300, Math.min(slam(a, 220, 2), 1020 / tx.w), 0.5, 0.5, clamp(o3, 0, 1)); }
    if (ui.skip && !ui.clean) { var sk3 = T('TAP TO SKIP', 32, '#C8C0E0', { inkW: 3, shadow: 0 }); F.drawText(V, sk3, 1056, 1896, 1, 1, 1, 0.75); }
  };
  U.buttons = { equip: [80, 1170 + 520, 500, 100], collect: [640, 1170 + 526, 360, 90] };
})();
