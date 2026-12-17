/* V1 THE TIDE IN THE BLADE (the owner's idea, 266: "the blade fills like common collor, to green, etc till it goes to whatever it lands on").
   The blade is an empty glass. A tide of colour rises inside it from the guard to the tip, once per grade: grey (F), green (E), blue (D), purple (C), gold (B), red (A), teal (S).
   A full blade = that grade is yours, and the next colour starts at the guard. The tide that does not reach the tip sinks back: the blade keeps the last colour that filled it.
   HONEST: every tide rises on the same curve; the one that stops shows the real roll (how far into the next grade the weapon got). */
(function () {
  'use strict';
  window.TEMPER.names[1] = 'TIDE';
  window.TEMPER.variants[1] = function (C, U) {
    var R = U.R, RAR = U.RAR, wp = C.wp, G = C.grade, P = 8, WX = 58, WY = 72, T0 = C.noTitle ? 250 : 500, passes = [], steps = [], t = T0, k;
    var ramps = RAR.map(function (r) { return [r.f[1], r.f[2], r.f[3], r.f[3], r.c, r.c, r.hi]; }), cols = RAR.map(function (r) { return r.c; });
    function tintOf(i) { return U.wTint(wp, 'r' + i, ramps[i]); }
    /* per step: [rise, celebrate] ms. Low grades are quick, A and S are slow (owner 278 + the lead: D <= 6 s, C/B about 8 s, A about 11 s, S about 16 s). */
    var RISE = [350, 450, 550, 700, 850, 1200, 1700], CEL = [200, 250, 300, 350, 400, 500, 0], FAILTO = 0.33, DRAIN = 380,
      FAILL = wp.blade0 + FAILTO * (1 - wp.blade0);   /* 33 % of the BLADE, measured from the top of the guard (the lead, after owner 278) */
    /* every tide surges then creeps: lv = 1 - (1 - u)^1.6. A FAILED step is always the same: it follows that same curve to 25 %, eases to 33 %, holds 150 ms, sinks back in 280 ms. */
    function curve(u) { return 1 - Math.pow(1 - u, 1.6); }
    for (k = 0; k <= Math.min(G + 1, 6); k++) { var D = RISE[k], ok = k <= G, p = { k: k, ts: t, D: D, ok: ok };
      if (ok) { p.te = t + D; steps.push({ t: p.te, g: k }); t = p.te + CEL[k]; }
      else { p.L = FAILL; p.tStall = t + D * (1 - Math.pow(1 - (FAILL - 0.08), 1 / 1.6)); p.tHold = p.tStall + 110; p.tDrain = p.tHold + 130; p.te = p.tDrain + DRAIN; t = p.te; } passes.push(p); }
    var tSet = t + 80, tEnd = tSet + 250, isS = G === 6, tFount = isS ? passes[6].te : 0, tCrack = tFount + 1250, tBreak = tFount + 1650, HOLD = C.hold !== undefined ? C.hold : (G <= 2 ? 1900 : G <= 4 ? 2600 : 3000);
    var dur = isS ? tBreak + (C.hold !== undefined ? C.hold : (C.rar >= 6 ? 6600 : 5600)) : tEnd + HOLD;
    function levelOf(p, tt) { var u = U.clamp((tt - p.ts) / p.D, 0, 1), lv = curve(u); if (p.ok) return lv; if (tt < p.tStall) return lv; var a = p.L - 0.08; if (tt < p.tDrain) return a + 0.08 * U.eo(U.seg(tt, p.tStall, 110)); var du = U.seg(tt, p.tDrain, DRAIN); return p.L * (1 - (0.35 * du + 0.65 * du * du)); }
    function frontY(lv) { return WY - wp.py0 + U.lerp(wp.bot, wp.top, lv); }
    function scene(tt, F) { var cur = null, i; for (i = 0; i < passes.length; i++) if (tt >= passes[i].ts) cur = passes[i]; var gn = U.gradeNow(steps, tt), gi = gn[0], gts = gn[1], have = tt >= steps[0].t;
      var rising = cur && tt < (cur.ok ? cur.te : cur.tDrain), lv = cur ? levelOf(cur, tt) : 0, kc = cur ? cur.k : 0, sh = [0, 0];
      steps.forEach(function (s) { sh = U.addv(sh, U.shake(tt, s.t, 1.2 + s.g * 0.45, 300)); }); if (rising && kc >= 3) sh = U.addv(sh, [R((U.hh(Math.floor(tt / 50), 1) - 0.5) * (kc - 2) * 0.5), 0]);
      var glowC = have ? RAR[gi] : RAR[0], set = !isS && tt >= tSet;
      F.layer(P, function (g, bw, bh) { U.deck(g, bw, bh, 262, 150); U.dim(g, bw, bh, U.INK, 0.66);
        /* the glow behind the blade steps up with every grade */ var gr = 16 + (have ? gi * 4 : 0), a = have ? 1 : 0.4; g.globalAlpha = 0.25 * a; U.disc(g, WX, WY - 26, gr + 12, glowC.f[2]); g.globalAlpha = 0.4 * a; U.disc(g, WX, WY - 26, gr + 4, glowC.f[2]); g.globalAlpha = 0.5 * a; U.disc(g, WX, WY - 26, gr - 4, glowC.f[3]); g.globalAlpha = 1;
        if (have && gi >= 3) { g.globalAlpha = 0.22; U.rays(g, WX, WY - 26, 10 + gi, Math.floor(tt / 90) * 0.02, 200, glowC.f[3], 0.3); g.globalAlpha = 1; }
        steps.forEach(function (s) { U.pulse(g, tt, s.t, WX, WY - 26, 8, 60 + s.g * 12, 420 + s.g * 30, RAR[s.g].hi, 2 + (s.g > 3 ? 1 : 0)); if (s.g >= 4) U.pulse(g, tt, s.t + 110, WX, WY - 26, 8, 90, 520, RAR[s.g].c, 2); });
        /* the blade */ var under = kc === 0 ? U.wDark(wp) : tintOf(kc - 1), img;
        if (set) { U.wAura(g, wp, RAR[G].c, WX, WY, 0, 1, 1); img = wp.norm; if (tt < tSet + 100) img = U.wSil(wp, '#FFFFFF'); }
        else if (!cur) img = U.wDark(wp);
        else if (cur.ok && tt >= cur.te) { img = tt < cur.te + 90 ? U.wSil(wp, RAR[kc].hi) : tintOf(kc); U.wAura(g, wp, RAR[kc].c, WX, WY, 0, 1, 1); }
        else { if (kc > 0) U.wAura(g, wp, RAR[kc - 1].f[2], WX, WY, 0, 1, 1); img = U.wFill(wp, lv, tintOf(kc), under, RAR[kc].hi, function (x) { return Math.sin(x * 0.9 + tt / 85) * (rising ? 7 : 3); }); }
        U.wDraw(g, wp, img, WX, WY, 0, 1);
        /* sparks off the front of the tide, a burst when a tide tops out */
        passes.forEach(function (p) { var end = p.ok ? p.te : p.tDrain; U.stream(g, tt, p.ts + 80, end, 26 + p.k * 9, function (tb) { return [WX + (U.hh(tb, 3) - 0.5) * 6, frontY(levelOf(p, tb))]; }, { sp: 26 + p.k * 5, life: 420, grav: 60, a0: -1.57, spread: 2.6, cols: [RAR[p.k].hi, RAR[p.k].c, '#FFFFFF'], seed: 10 + p.k });
          if (p.ok) U.burst(g, tt, p.te, { x: WX, y: WY - wp.py0 + wp.top + 2, n: 16 + p.k * 8, sp: 60 + p.k * 14, life: 560 + p.k * 40, grav: 120, cols: [RAR[p.k].hi, RAR[p.k].c, '#FFFFFF'], seed: 30 + p.k, drag: 1.5 });
          else if (tt > p.tDrain) U.stream(g, tt, p.tDrain, p.te, 90, function (tb) { return [WX + (U.hh(tb, 5) - 0.5) * 7, frontY(levelOf(p, tb))]; }, { sp: 46, life: 420, grav: 170, a0: -1.57, spread: 3.6, cols: [RAR[p.k].c, RAR[p.k].hi, RAR[p.k].f[3], '#FFFFFF'], seed: 50, s: 1 }); });
        if (set) { U.pulse(g, tt, tSet, WX, WY - 26, 6, 70, 460, RAR[G].hi, 3); U.burst(g, tt, tSet, { x: WX, y: WY - 26, n: 26, sp: 70, life: 600, grav: 60, cols: [RAR[G].hi, '#FFFFFF'], seed: 71, drag: 1.2 }); }
        /* S: the tide does not stop at the tip. It fountains out and drowns the picture. */
        if (isS && tt >= tFount) { var tipY = WY - wp.py0 + wp.top; U.stream(g, tt, tFount, tFount + 1300, 130, function (tb) { return [WX + (U.hh(tb, 9) - 0.5) * 3, tipY]; }, { sp: 120, life: 900, grav: 230, a0: -1.57, spread: 1.1, cols: ['#FFFFFF', RAR[6].hi, RAR[6].c, RAR[6].c], seed: 81, s: 2 });
          var fl = U.ei(U.seg(tt, tFount + 250, 950)), top = R(bh + 6 - fl * (bh + 14)); if (fl > 0) { for (var x = 0; x < bw; x += 2) { var wv = R(Math.sin(x * 0.21 + tt / 120) * 2 + Math.sin(x * 0.07 - tt / 200) * 2); g.fillStyle = '#FFFFFF'; g.fillRect(x, top + wv - 2, 2, 2); g.fillStyle = RAR[6].hi; g.fillRect(x, top + wv, 2, 3); g.fillStyle = RAR[6].c; g.fillRect(x, top + wv + 3, 2, bh); } g.globalAlpha = 0.5; g.fillStyle = RAR[6].f[2]; g.fillRect(0, top + 22, bw, bh); g.globalAlpha = 1;
            U.wDraw(g, wp, U.wSil(wp, '#FFFFFF'), WX, WY, 0, 1); } } }, sh[0], sh[1]);
      /* words */ var g2 = F.g; if (!C.noHeader) U.header(g2, C);
      /* the colour ladder: S at the top */ for (i = 0; i < 7; i++) { var y = 566 - i * 68, lit = have && i <= gi, isC = have && i === gi, x = 770, pop = isC ? 1 + 0.5 * (1 - U.eo(U.seg(tt, gts, 260))) : 1, sz = R(22 * pop);
        g2.fillStyle = U.INK; g2.fillRect(x - sz - 4, y - sz - 4, sz * 2 + 8, sz * 2 + 8); g2.fillStyle = lit ? cols[i] : RAR[i].f[1]; g2.fillRect(x - sz, y - sz, sz * 2, sz * 2); if (lit) { g2.fillStyle = RAR[i].hi; g2.fillRect(x - sz, y - sz, sz * 2, 4); }
        U.text(g2, U.GR[i], x, y + 2, R(40 * pop), lit ? '#FFFFFF' : RAR[i].f[2], { ol: lit ? 3 : 0, olc: RAR[i].f[0] }); if (isC) { g2.fillStyle = U.CREAM; g2.beginPath(); g2.moveTo(x - sz - 26, y - 10); g2.lineTo(x - sz - 10, y); g2.lineTo(x - sz - 26, y + 10); g2.fill(); } }
      /* the big letter + POWER */ if (have && !(set && tt >= tEnd)) { var kpop = U.lerp(2, 1, U.eo(U.seg(tt, gts, 240))); U.text(g2, U.GR[gi], 1010, 286, R(250 * kpop / 2) * 2, cols[gi], { ol: 10, olc: RAR[gi].f[0] }); }
      if (have) U.power(g2, 1010, 520, U.powerNow(C, steps, tt), C.pow[0], tt, gts, { size: 84 });
      if (cur && !cur.ok && tt >= cur.tHold && tt < cur.te + 250) U.text(g2, 'NOT THIS TIME', 464, 650, 34, RAR[cur.k].c, { ol: 3 });
      if (!C.noTitle && tt < 480) { g2.save(); g2.globalAlpha = 0.72; g2.fillStyle = U.INK; g2.fillRect(0, 610, 1280, 70); g2.restore(); U.slam(g2, 'THE GRADE', 640, 644, 56, U.CREAM, tt, 40); }
      if (!isS) U.endCard(F, C, tt, tEnd, { sx: 1010, sy: 286, r: 30, px: 60, py: 430, pfrom: -300, noWord: true, wy: 640, pdelay: 450 }); }
    return { dur: dur, marks: { first: R(steps[0].t), last: R(steps[steps.length - 1].t), fail: isS ? null : [R(passes[passes.length - 1].ts), R(passes[passes.length - 1].te)], end: R(isS ? tBreak : tEnd) }, draw: function (tt, F) {
      if (!isS || tt < tCrack) { scene(tt, F); return; }
      if (tt < tBreak) { scene(tt, F); U.cracks(F.g, 464, 300, U.eo(U.seg(tt, tCrack, 380)) * 900, '#FFFFFF', 4); return; }
      var s = U.snap(function (FS) { scene(tBreak, FS); U.cracks(FS.g, 464, 300, 900, '#FFFFFF', 4); }); U.plate(F, C, tt - tBreak); U.shatter(F.g, s, tt, tBreak, 464, 300, { edge: RAR[6].hi }); } };
  };
})();
