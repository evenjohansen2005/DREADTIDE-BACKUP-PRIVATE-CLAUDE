/* D2 THE BOLD: the chest reveal film (brief 140). Every frame is a pure function of (sheet, ms): render(t).
   The plan (beat sheets) is in plan.js; the toolkit in kit/. This file draws the scenes and runs the page.
   window.REVEAL = { ready, play(opts), seek(ms), t(), dur(), state(), beats(), sheet(), opts() } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, ART = RK.ART, W = RK.WORDS, PL = window.D2PLAN;
  var CX = PL.CX, CY = PL.CY, CK = 2, CAP = { fx: 420, fy: 606 };   /* the scene is built at 2 screen px per art px; the camera's base shot is z = 2 (so every sprite shows at 4 px: one pixel size per shot) */
  var LASTBOX = null, view, V, SC, SG, S = null, OPT = null, ERR = [], seekT = null, t0 = 0, offs = 0, live = false, choice = null, choiceT = 0, frozenKey = null;
  window.addEventListener('error', function (e) { ERR.push(String(e.message) + ' @' + (e.lineno || '')); });
  var DEF = { type: 0, path: 1, grade: null, blk: 'shatter', myth: 'wood', fre: true, premium: 'off', trophy: true, tap: false, W: 320 };

  /* ================================================================ helpers that read the sheet */
  function tierAt(t) { var b = S.last('dress', t); return b ? b.p.tier : 0; }
  function modeAt(t) { var b = S.last('mode', t); return b ? b.a : 'deck'; }
  /* FRAME-RATE ESCALATION: sprites and particles animate on 3s (100 ms) at COMMON/UNCOMMON, on 2s at RARE/EPIC, on 1s from LEGENDARY; a QUIET beat holds them still */
  function tqOf(t) { var q = S.active('quiet', t)[0]; if (q) t = q.t; if (!OPT.fre) return t; var tier = tierAt(t), step = tier <= 1 ? 100 : tier <= 3 ? 66 : 33; return Math.floor(t / step) * step; }
  var FORCE = null;   /* null = the sheet decides; true/false = draw the deck in / out of the woodblock medium (the TEAR draws both) */
  function woodAt(t) { if (FORCE !== null) return FORCE ? { force: 1 } : null; return S.active('medium', t).filter(function (b) { return b.a === 'wood'; })[0] || null; }
  function tearAt(t) { var m = S.of('medium').filter(function (b) { return b.a === 'wood' && t >= b.t + b.d && t < b.t + b.d + 300; })[0]; return m ? (t - m.t - m.d) / 300 : -1; }

  /* ================================================================ THE CHEST: where it is and how it moves (pure of t) */
  function arrival(t) {
    var b = S.of('arr')[0]; if (!b) return { x: CX, y: CY, vis: true }; var a = t - b.t, d = b.d, ty = b.p.type;
    if (a >= d) return null;
    if (ty === 0) { if (a < 500) return { x: CX, y: U.lerp(-60, CY, U.ei(a / 500)), vis: true, rot: (1 - a / 500) * 0.25 }; var u = (a - 500) / 300; return { x: CX, y: CY, vis: true, sy: u < 1 ? 1 - Math.sin(u * Math.PI) * 0.16 : 1 }; }
    if (ty === 1) { if (a < 600) return { x: CX, y: U.lerp(-120, CY, U.ei(a / 600)), vis: true, streak: 1 }; var u1 = (a - 600) / 320; return { x: CX, y: CY, vis: true, sy: u1 < 1 ? 1 - Math.sin(u1 * Math.PI) * 0.14 : 1 }; }
    if (ty === 2) { return { x: CX, y: CY, vis: a > 1000, alpha: U.step3((a - 1000) / 300), crystals: a }; }
    if (ty === 3) { if (a < 600) return { x: CX, y: CY - 300, vis: false, halo: a }; return { x: CX, y: U.lerp(CY - 300, CY, U.eo((a - 600) / 1150)), vis: true, halo: a }; }
    if (ty === 4) { var sp = S.of('act').filter(function (q) { return q.a === 'spout'; })[0]; if (a < 1800) { var hh = a < 600 ? U.eo(a / 600) : 1, bend = U.clamp((a - 900) / 700, 0, 1); return { x: U.lerp(900, CX + 20, bend), y: RK.ZONE.RAIL + 60 - 240 * hh + bend * 120, vis: a > 300, drip: 1 }; } var u4 = (a - 1800) / 300; return { x: CX, y: U.lerp(CY - 60, CY, U.ei(Math.min(1, u4))), vis: true, drip: 1 }; }
    if (ty === 5) { var tip = RK.ACTORS.deliverTip(S, t); if (tip && tip.u < 0.62) return { x: tip.x, y: tip.y + 40, vis: true, gift: 1, clipY: tip.u < 0.3 ? RK.ZONE.RAIL + 6 : null }; if (a < 3000) return { x: CX, y: CY, vis: false }; return { x: CX, y: CY, vis: true, drip: 1 }; }
    return { x: CX, y: CY, vis: true };
  }
  function chestState(t) {
    var st = { x: CX, y: CY, lift: 0, sx: 1, sy: 1, dx: 0, dy: 0, vis: true, alpha: 1, glow: null, ga: 0 };
    var ar = arrival(t); if (ar) { for (var k in ar) st[k] = ar[k]; }
    var lifts = S.of('chest').filter(function (b) { return (b.a === 'lift' || b.a === 'land' || b.a === 'settle' || b.a === 'drop') && b.t <= t; }), h = 0;
    lifts.forEach(function (b) { var u = (t - b.t) / Math.max(1, b.d), from = h; if (b.a === 'lift') h = U.lerp(from, b.p.h, U.eo(u)); if (b.a === 'land') h = U.lerp(from, 0, U.bounce(u)); if (b.a === 'settle') h = U.lerp(from, from * 0.7, U.eio(u)); if (b.a === 'drop') h = U.lerp(900, 0, U.ei(u)); });
    st.lift = h; if (h > 0) st.lift += Math.sin(t / 420) * 6;
    S.active('chest', t).forEach(function (b) { var a = t - b.t, u = a / Math.max(1, b.d), q = Math.floor(t / 33);
      if (b.a === 'strain') { var k2 = 0.02 + u * 0.06; st.sy *= 1 - k2 * (0.6 + 0.4 * Math.sin(a / 40)); st.sx *= 1 + k2 * 0.5; st.dx += (U.hash(q, 3) - 0.5) * 2 * (1 + u * 5); }
      if (b.a === 'exhale') { st.dy += Math.sin(u * Math.PI) * 4; st.sy *= 1 + Math.sin(u * Math.PI) * 0.04; }
      if (b.a === 'bounce') { if (u < 0.25) st.sy *= 1 - 0.18 * Math.sin(u / 0.25 * Math.PI); else { var v = (u - 0.25) / 0.75; st.dy -= Math.sin(v * Math.PI) * 50; st.sy *= 1 + 0.08 * Math.sin(v * Math.PI); } }
      if (b.a === 'jolt') st.dy -= Math.sin(u * Math.PI) * 26;
      if (b.a === 'shake') st.dx += (U.hash(q, 9) - 0.5) * 2 * b.p.amp * 2;
      if (b.a === 'glow') { st.glow = b.p.col; st.ga = Math.min(1, u * 1.5); }
      if (b.a === 'cracks') { st.cracks = u; st.crackCol = b.p.col; } });
    var strain = S.active('chest', t).filter(function (b) { return b.a === 'strain'; })[0]; if (strain) { st.glow = st.glow || RK.TIERS[strain.p.tier].c; st.ga = Math.max(st.ga, 0.3 + 0.5 * (t - strain.t) / strain.d); }
    var settle = S.last('chest', t, 'settle'); if (settle && t - settle.t < 2000) st.ga *= 0.5;
    if (S.last('chest', t, 'show') === null && !ar) st.vis = false;
    var open = S.last('open', t); if (open) st.open = { a: t - open.t, tier: open.p.tier, d: open.d };
    st.dx = U.snap(st.dx, 2); st.dy = U.snap(st.dy, 2);
    return st;
  }
  var woodOf = RK.woodOf;
  function arrivalFx(g, cs, w, h, bx, by, tq) {
    /* the arrivals' own effects */
    if (cs.streak) for (var k = 1; k < 7; k++) U.rect(g, U.snap(bx - w * 0.3 + k * 6, 2), U.snap(by - h - k * 46, 2), U.snap(w * 0.6 - k * 12, 2), 40, U.rgba(k % 2 ? '#FFD23C' : '#FFF4B0', 0.6 - k * 0.08));
    if (cs.crystals !== undefined) { var ca = cs.crystals; for (var c = 0; c < 9; c++) { var ang = -Math.PI / 2 + (c - 4) * 0.32, grow = U.clamp((ca - c * 60) / 700, 0, 1), L = (60 + U.hash(c, 2) * 60) * grow, fade = ca > 1350 ? 0 : 1; if (L <= 0 || !fade) continue; var x1 = CX + Math.cos(ang) * 20, y1 = CY - 6;
        g.fillStyle = '#140C1C'; g.beginPath(); g.moveTo(x1 - 10, y1); g.lineTo(x1 + Math.cos(ang) * L, y1 + Math.sin(ang) * L); g.lineTo(x1 + 10, y1); g.fill(); g.fillStyle = c % 2 ? '#9EE8FF' : '#C8F4FF'; g.beginPath(); g.moveTo(x1 - 6, y1); g.lineTo(x1 + Math.cos(ang) * (L - 6), y1 + Math.sin(ang) * (L - 6)); g.lineTo(x1 + 6, y1); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(U.snap(x1 + Math.cos(ang) * L * 0.6, 2), U.snap(y1 + Math.sin(ang) * L * 0.6, 2), 4, 8); } }
    if (cs.halo !== undefined && cs.halo < 2300) { var hu = U.eo(cs.halo / 600), hf = cs.halo > 1900 ? 1 - (cs.halo - 1900) / 400 : 1; g.save(); g.globalAlpha = hf; U.pring(g, CX, CY - 290, 80 * hu, 4, '#FFD23C', 2, 0.3); U.pring(g, CX, CY - 290, 68 * hu, 2, '#FF4A6A', 2, 0.3); for (var sp = 0; sp < 7; sp++) U.wedge(g, CX - 60 + sp * 20, CY - 296, -Math.PI / 2, 0.05, 6, 26 * hu, '#FFD23C'); U.rect(g, CX - 46 * hu, CY - 290, 92 * hu, 300 * hu, U.rgba('#FFD8A0', 0.18)); g.restore(); }
  }
  function drawChest(g, t, tq, cs, wood) {
    var tier = tierAt(t), rung = ART.chest(OPT.type, tier); if (!rung) return null;
    var img = rung.img, w = rung.w * CK, h = rung.h * CK, bx = cs.x + cs.dx, by = cs.y + cs.dy - cs.lift;
    if (!cs.vis) { arrivalFx(g, cs, w, h, bx, by, tq); return null; }
    var sw = R(w * cs.sx / 2) * 2, sh = R(h * cs.sy / 2) * 2, x0 = U.snap(bx - sw / 2, 2), y0 = U.snap(by - sh, 2);
    /* shadow on the deck */
    if (!cs.gift) U.pdisc(g, cs.x, cs.y + 2, Math.max(30, (rung.w * CK) * 0.5 - cs.lift * 0.2), U.rgba('#000000', wood ? 0.6 : 0.35), 2, 0.16);
    /* the inner light (a stepped glow behind, pulsing on the escalation clock) */
    if (cs.glow && cs.ga > 0) { var pul = 0.75 + 0.25 * Math.sin(tq / 120); for (var r = 3; r >= 1; r--) U.pdisc(g, bx, by - h * 0.45, (w * 0.5 + r * 14) * (0.9 + 0.1 * pul), U.rgba(cs.glow, 0.12 * cs.ga * r), 2, 0.8); }
    arrivalFx(g, cs, w, h, bx, by, tq);
    if (cs.open && cs.open.tier === 6 && ART.chestOpen7(OPT.type) && cs.open.a > 80) { var o7 = ART.chestOpen7(OPT.type), ow = o7.width * CK, oh = o7.height * CK; g.drawImage(wood ? woodOf(o7, 'o7' + OPT.type) : o7, U.snap(bx - ow / 2, 2), U.snap(by - oh, 2), ow, oh); return { x: U.snap(bx - ow / 2, 2), y: U.snap(by - oh, 2), w: ow, h: oh, img: o7, key: 'o7' + OPT.type, top: by - oh }; }
    var draw = function (im, key) { return wood ? woodOf(im, key) : im; };
    g.save(); if (cs.alpha < 1) g.globalAlpha = cs.alpha; if (cs.clipY) { g.beginPath(); g.rect(0, 0, 1280, cs.clipY); g.clip(); }
    if (cs.rot) { g.translate(bx, by - sh / 2); g.rotate(cs.rot); g.translate(-bx, -(by - sh / 2)); }
    if (cs.open && cs.open.a >= 0) { /* the open: the box stays, the lid pops (COMMON) or blasts off and spins away (LEGENDARY+); light pours out of the mouth */
      var oa = cs.open.a, ot = cs.open.tier, sy0 = rung.seam * CK * cs.sy, lift2 = ot === 0 ? Math.min(1, oa / 160) * 20 : U.eo(Math.min(1, oa / 260)) * (ot >= 4 ? 500 : 60), lrot = ot >= 4 ? oa / 300 : ot === 0 ? 0 : -0.35 * Math.min(1, oa / 260), lx = ot >= 4 ? oa * 0.5 : 0;
      U.rect(g, x0 + 4 * CK, y0 + sy0 - 6 * CK, sw - 8 * CK, 8 * CK, '#140C1C');
      if (ot >= 1) { var mc = RK.TIERS[ot]; U.rect(g, x0 + 6 * CK, y0 + sy0 - 5 * CK, sw - 12 * CK, 4 * CK, mc.c); U.rect(g, x0 + 10 * CK, y0 + sy0 - 4 * CK, sw - 20 * CK, 2 * CK, mc.l); }
      g.drawImage(draw(rung.box, 'box' + OPT.type + tier), x0, y0 + sy0, sw, sh - sy0);
      g.save(); g.translate(x0 + sw / 2 + lx, y0 + sy0 - lift2); g.rotate(lrot); g.drawImage(draw(rung.lid, 'lid' + OPT.type + tier), -sw / 2, -sy0, sw, sy0); g.restore(); g.restore();
      return { x: x0, y: y0, w: sw, h: sh, img: rung.img, key: 'c' + OPT.type + tier, top: y0 };
    }
    g.drawImage(draw(img, 'c' + OPT.type + tier), x0, y0, sw, sh);
    if (cs.cracks) { var cu = U.clamp(cs.cracks * 1.3, 0, 1); for (var cc = 0; cc < 6; cc++) { var px = x0 + sw * (0.2 + 0.6 * U.hash(cc, 4)), py = y0 + sh * (0.35 + 0.5 * U.hash(cc, 5)), pts = [[px, py]]; for (var j = 1; j <= 4; j++) { if (j / 4 > cu * 1.2 - cc * 0.08) break; pts.push([px + (U.hash(cc, j) - 0.5) * 70, py + (U.hash(j, cc) - 0.5) * 60]); } if (pts.length > 1) { U.ppath(g, pts, 8, U.rgba(cs.crackCol, 0.5), 2); U.ppath(g, pts, 4, '#FFF4B0', 2); } } }
    var aura = S.last('chest', t, 'aura'); if (aura && !wood) { var fr = Math.floor(tq / 66); for (var ar2 = 0; ar2 < 3; ar2++) { if (U.hash(ar2, fr) < 0.45) continue; var a0 = U.hash(ar2, fr + 9) * Math.PI * 2, pts2 = []; for (var z = 0; z < 6; z++) { var an4 = a0 + z * 0.22, rad = (sw * 0.55) * (0.95 + (U.hash(z + ar2 * 7, fr) - 0.5) * 0.3); pts2.push([bx + Math.cos(an4) * rad, by - sh * 0.5 + Math.sin(an4) * rad * 0.7]); } U.ppath(g, pts2, 6, U.rgba('#7AC8FF', 0.5), 2); U.ppath(g, pts2, 2, '#FFFFFF', 2); } }
    if (tier >= 2 && !wood) for (var gl = 0; gl < 2 + tier; gl++) { var per = 700 + gl * 130, ph2 = ((tq + gl * 271) % per) / per; if (ph2 > 0.35) continue; var gx = x0 + sw * (0.1 + 0.8 * U.hash(gl, Math.floor((tq + gl * 271) / per))), gy = y0 + sh * (0.1 + 0.7 * U.hash(Math.floor((tq + gl * 271) / per), gl)), gs = ph2 < 0.12 || ph2 > 0.23 ? 2 : 6; U.rect(g, U.snap(gx - gs, 2), U.snap(gy, 2), gs * 2 + 2, 2, '#FFFFFF'); U.rect(g, U.snap(gx, 2), U.snap(gy - gs, 2), 2, gs * 2 + 2, '#FFFFFF'); }
    if (cs.drip) for (var dr = 0; dr < 6; dr++) { var ph = ((tq / 500) + dr / 6) % 1; U.prect(g, x0 + sw * (0.15 + 0.7 * U.hash(dr, 1)), y0 + sh * 0.7 + ph * 60, 4, 8, U.rgba('#8AF0E4', 1 - ph)); }
    g.restore();
    return { x: x0, y: y0, w: sw, h: sh, img: img, key: 'c' + OPT.type + tier, top: y0, seamY: y0 + rung.seam * CK * cs.sy };
  }

  /* ================================================================ THE DECK SCENE */
  function drawDeck(g, t, tq) {
    var tw = S.wt(t), wood = woodAt(t), dolly = RK.CAM.state(S, t).dolly; RK.WOODNOW = !!wood;
    g.fillStyle = '#05030A'; g.fillRect(0, 0, 1280, 720);
    RK.ZONE.sky(g, S, tw, { dolly: dolly });
    RK.ACTORS.draw(g, S, tw, 'sea', tq);
    RK.ZONE.wall(g, S, tw, {});
    RK.ZONE.deck(g, S, tw, {});
    RK.ACTORS.draw(g, S, tw, 'eye', tq);
    RK.ACTORS.draw(g, S, tw, 'arms', tq);
    S.active('tint', t).forEach(function (b) { var u = (t - b.t) / b.d; g.save(); g.globalAlpha = b.p.a * (1 - U.step3(u)); g.fillStyle = b.p.col; g.fillRect(0, 0, 1280, 720); g.restore(); });
    afterglowDeck(g, t, tq);
    RK.FX.draw(g, S, t, false, tq);
    /* the captain (reacts: braces at MYTHICAL) */
    var tier = tierAt(t), anim = 'idle', tk = 0, wpn = S.last('wname', t);
    if (S.active('medium', t).length || (tier === 5 && S.active('cut', t).length)) anim = 'crouch';
    var pl = RK.WEAPON.ok ? RK.WEAPON.plen(anim) : 1; tk = Math.floor(tq / 120) % pl;
    var capInfo = null, hideCap = RK.ZONE.current(S, tw) === 'vortex';
    if (RK.WEAPON.ok && !hideCap) { if (wpn) capInfo = RK.WEAPON.hold(g, wpn.p.id, 'idle', Math.floor(tq / 120) % RK.WEAPON.plen('idle'), CAP.fx, CAP.fy, { sil: wood ? RK.WBLACK : null, ang: RK.WEAPON.holdAng(wpn.p.id), k: 2 }).cap; else { if (wood) { [[-2, 0], [2, 0], [0, -2]].forEach(function (d) { RK.WEAPON.cap(g, anim, tk, CAP.fx + d[0], CAP.fy + d[1], { sil: RK.BONE, k: 2 }); }); } capInfo = RK.WEAPON.cap(g, anim, tk, CAP.fx, CAP.fy, { sil: wood ? RK.WBLACK : null, k: 2 }); } }
    var cs = chestState(tw), cb = drawChest(g, tw, tq, cs, false);
    if (wood && cb) { var kk2 = cb.w / cb.img.width; [[RK.BONE, 3], [RK.WBLACK, 1]].forEach(function (o) { var sl = U.sil(cb.img, o[0], cb.key); for (var r2 = o[1]; r2 >= 1; r2--) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(sl, R(cb.x + d[0] * kk2 * r2), R(cb.y + d[1] * kk2 * r2), cb.w, cb.h); }); }); drawChest(g, tw, tq, cs, false); }
    if (cb && !cs.open && !cs.clipY && (S.last('chest', t, 'show') || (cs.vis && !cs.crystals))) { var rung = ART.chest(OPT.type, tierAt(t)); RK.SEALS.draw(g, S, t, { h: rung.h * CK, x: cs.x + cs.dx, y: (cs.y + cs.dy - cs.lift) - (rung.bot - (rung.top + 0.68 * (rung.bot - rung.top))) * CK * cs.sy, w: rung.w, s: CK, n: ART.TYPES[OPT.type].seals, q: ART.TYPES[OPT.type].sealQ }, { tap: true }); }
    RK.ACTORS.draw(g, S, tw, 'front', tq);
    openFx(g, t, tq, cs, cb);
    return { chest: cb, cs: cs, cap: capInfo };
  }
  /* the open: the weapon rises out of the light (silhouette first for LEGENDARY+), ignites, and plunges into his hand */
  function openFx(g, t, tq, cs, cb) {
    var o = S.last('open', t); if (!o || !RK.WEAPON.ok) return; var a = t - o.t, tier = o.p.tier, slam = [700, 1100, 1200, 1300, 2500, 2800, 3300][tier]; if (a >= slam) return;
    var riseEnd = [420, 700, 760, 820, 1400, 1700, 2000][tier], top = tier >= 4 ? 300 : 360, y0 = cs.y - 60, x = CX, y, ang, sil = null, len = 80 + tier * 6;
    if (tier === 6) { var wa = U.clamp(a / 600, 0, 1); for (var rr = 0; rr < 4; rr++) U.pring(g, CX, CY - 10, (45 + rr * 25) * wa + Math.sin(tq / 200 + rr) * 6, 6, rr % 2 ? '#19D3C5' : '#E8FFF9', 2, 0.28); }
    if (a < riseEnd) { var u = U.eo(a / riseEnd); y = U.lerp(y0, top, u); ang = tier === 0 ? 0 : (a / riseEnd) * 720 * (tier >= 4 ? 0.5 : 1); if (tier >= 4) sil = '#140C1C'; }
    else if (a < riseEnd + (tier >= 4 ? 500 : 120)) { y = top + Math.sin((a - riseEnd) / 300) * 6; ang = 0; if (tier >= 4 && a < riseEnd + 120) sil = '#140C1C'; }
    else { var pu = U.ei((a - riseEnd - (tier >= 4 ? 500 : 120)) / (slam - riseEnd - (tier >= 4 ? 500 : 120))); x = U.lerp(CX, CAP.fx + 20, pu); y = U.lerp(top, CAP.fy - 100, pu); ang = U.lerp(0, -30, pu); }
    if (tier === 6 && a > 300) { /* the sea takes the weapon's shape for a moment: a giant still water-silhouette behind it, its outline foam */ var wa2 = Math.min(1, (a - 300) / 400) * (a > slam - 300 ? Math.max(0, (slam - a) / 300) : 1); g.save(); g.globalAlpha = 0.35 * wa2; RK.WEAPON.at(g, o.p.id, CX, 380 + Math.sin(tq / 300) * 4, 0, len * 2.6, { sil: '#E8FFF9', k: 2 }); g.globalAlpha = 0.55 * wa2; RK.WEAPON.at(g, o.p.id, CX, 380 + Math.sin(tq / 300) * 4, 0, len * 2.4, { sil: '#19D3C5', k: 2 }); g.restore(); }
    if (tier >= 4 && a >= riseEnd && a < riseEnd + 200) { var ia = (a - riseEnd) / 200; for (var k = 0; k < 12; k++) U.wedge(g, x, y, k / 12 * Math.PI * 2 + ia, 0.06, 16, 140 * U.eo(ia), RK.TIERS[tier].l); }
    RK.WEAPON.at(g, o.p.id, x, y, ang, len, { sil: sil, aura: tier >= 3 && !sil ? [RK.TIERS[tier].c] : null, k: 2 });
  }
  /* AFTERGLOW: the world stays changed after a big result (coin piles, lanterns, a teal sea) */
  function afterglowDeck(g, t, tq) {
    var o = S.last('open', t); if (!o) return; var tier = o.p.tier, a = t - o.t;
    if (tier >= 4) { var cs = RK.FX.coinSpr(); [[520, 604], [548, 612], [740, 606], [770, 616], [800, 600], [500, 616]].forEach(function (p, i) { if (a > 400 + i * 120) { g.drawImage(cs[0], p[0], p[1], 18, 18); g.drawImage(cs[(i + 1) % 4], p[0] + 8, p[1] - 6, 18, 18); } }); }
    if (tier === 4) for (var l = 0; l < 4; l++) { var lx = 340 + l * 36, ly = 300 + (l % 2) * 14 + Math.sin(tq / 600 + l) * 4; U.rect(g, lx + 6, ly - 40, 2, 40, '#3A2A1A'); U.rect(g, lx, ly, 16, 20, '#140C1C'); U.rect(g, lx + 2, ly + 2, 12, 16, '#FFD23C'); U.rect(g, lx + 4, ly + 4, 4, 8, '#FFF4B0'); }
  }

  /* ================================================================ THE MAELSTROM (CALAMITY's world, seen from ABOVE). Placeholder until world/maelstrom_* lands. */
  var RINGS = null;
  function rings() { if (RINGS) return RINGS; RINGS = [0, 1, 2, 3].map(function (L) { return U.bake(800, 800, function (g) { var cx = 400, cy = 400, arms = 3 + L, cols = [['#0B3A4A', '#19D3C5'], ['#19D3C5', '#8AF0E4'], ['#0E2238', '#19D3C5'], ['#E8FFF9', '#19D3C5']][L];
      for (var a = 0; a < arms; a++) for (var s = 0; s < 260; s++) { var u = s / 260, r = 30 + u * (360 - L * 30), ang = a / arms * Math.PI * 2 + u * (3.2 + L * 0.6), x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r, w = 4 + (1 - u) * 8 * (L === 3 ? 0.5 : 1);
        g.fillStyle = s % 7 === 0 ? cols[1] : cols[0]; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.round(w / 2) * 2, Math.round(w / 2) * 2); if (L === 3 && s % 3 === 0) { g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2); } } }); }); return RINGS; }
  function skull(g, cx, cy, s, col) { U.pdisc(g, cx, cy - 10 * s, 46 * s, col, 4, 0.9); U.rect(g, cx - 26 * s, cy + 20 * s, 52 * s, 26 * s, col); U.pdisc(g, cx - 18 * s, cy - 6 * s, 12 * s, '#0B1026', 4); U.pdisc(g, cx + 18 * s, cy - 6 * s, 12 * s, '#0B1026', 4); U.rect(g, cx - 4 * s, cy + 10 * s, 8 * s, 8 * s, '#0B1026'); for (var i = -2; i <= 2; i++) U.rect(g, cx + i * 10 * s - 2 * s, cy + 30 * s, 4 * s, 14 * s, '#0B1026'); }
  function drawMael(g, t, tq) {
    if (ART.has('world', 'maelstrom_base')) return drawMaelArt(g, t, tq);
    return drawMaelP(g, t, tq);
  }
  /* the artists' maelstrom: base + 4 rings (seamless 12-frame loops, inner fastest), the ship speck on the outer ring, then 3 natively redrawn fall-in stages */
  function drawMaelArt(g, t, tq) {
    var b = S.last('mael', t, 'show'), a = b ? t - b.t : 0, zb = S.last('mael', t, 'zoom'), z = zb ? zb.p.z : 1, stage = z >= 3 ? 3 : z >= 2 ? 2 : z >= 1.5 ? 1 : 0, A2 = RK.ZONE.art;
    g.fillStyle = '#0B1026'; g.fillRect(0, 0, 1280, 720);
    if (stage === 0) { A2(g, 'maelstrom_base', 0, 0, 0); [['maelstrom_ring3', 4], ['maelstrom_ring2', 6], ['maelstrom_ring1', 10], ['maelstrom_ring0', 16]].forEach(function (r) { A2(g, r[0], Math.floor(a / 1000 * r[1]) % 12, 0, 0); });
      var sa = -2.4 + a / 9000, sx = 320 + Math.cos(sa) * 270, sy = 184 + Math.sin(sa) * 150, hd = Math.round(((sa + Math.PI / 2) / (Math.PI / 4)) % 8 + 8) % 8; A2(g, 'maelstrom_ship', hd, sx * 2, sy * 2); }
    else A2(g, 'maelstrom_fall' + stage, Math.floor(a / 1000 * 12) % 8, 0, 0);
    if (b && b.p.skull && stage <= 1) { g.save(); g.globalAlpha = 0.7; skull(g, 640, 360, stage ? 2.2 : 1.4, '#E8FFF9'); g.restore(); }
    /* the chest in the eye: a point of light from far, then the chest itself, bigger at each stage */
    var tier = tierAt(t), rung = ART.chest(OPT.type, tier), cx = 640, cy = 368, col = tier === 6 ? '#19D3C5' : '#FF2E63', info = null;
    var pul = 0.7 + 0.3 * Math.sin(tq / 150);
    if (stage === 0) { U.pdisc(g, cx, cy, 22 * pul, U.rgba(col, 0.5), 2); U.pdisc(g, cx, cy, 10, '#E8FFF9', 2); }
    else { var k = stage === 1 ? 2 : stage === 2 ? 4 : Math.max(4, Math.round(340 / rung.w / 2) * 2), cw = rung.w * k, ch = rung.h * k, bob = U.snap(Math.sin(a / 500) * 4, 2);
      for (var gr = 3; gr >= 1; gr--) U.pdisc(g, cx, cy - ch * 0.35, cw * 0.42 + gr * 20, U.rgba(col, 0.13 * gr), 4);
      var x0 = U.snap(cx - cw / 2, 2), y0 = U.snap(cy - ch * 0.75 + bob, 2); g.drawImage(rung.img, x0, y0, cw, ch); info = { x: x0, y: y0, w: cw, h: ch, img: rung.img, key: 'mc' + OPT.type + tier, top: y0 }; }
    var er = S.last('mael', t, 'erupt'); if (er && t - er.t < er.d) { var eu = (t - er.t) / er.d, rad2 = U.ei(eu) * 900; U.pdisc(g, cx, cy, rad2, '#19D3C5', 4); U.pdisc(g, cx, cy, rad2 * 0.8, '#8AF0E4', 4); U.pring(g, cx, cy, rad2, 12, '#E8FFF9', 4); for (var q = 0; q < 30; q++) { var an = U.hash(q, 3) * Math.PI * 2, rr2 = rad2 * (0.5 + U.hash(q, 4) * 0.6); U.prect(g, cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2, 10, 10, '#E8FFF9'); } }
    S.active('mael', t).forEach(function (w) { if (w.a !== 'wipe') return; var wu = (t - w.t) / w.d, wx = U.lerp(-600, 1880, wu); for (var y = 0; y < 720; y += 8) { var xx = wx + Math.sin(y / 40) * 60; U.rect(g, U.snap(xx - 220, 2), y, 440, 8, (y / 8) % 3 ? '#0E4A5A' : '#19D3C5'); U.rect(g, U.snap(xx - 240, 2), y, 20, 8, '#8AF0E4'); U.rect(g, U.snap(xx + 220, 2), y, 12, 8, '#E8FFF9'); }   /* dark foam: a wipe, not a flash (flash guard) */ });
    return { chest: info };
  }
  function drawMaelP(g, t, tq) {
    var b = S.last('mael', t, 'show'); var a = b ? t - b.t : 0, zb = S.last('mael', t, 'zoom'), z = zb ? zb.p.z : 1;
    g.fillStyle = '#0B1026'; g.fillRect(0, 0, 1280, 720);
    var RG = rings(), cx = 640, cy = 380;
    /* ocean texture far out */ for (var i = 0; i < 90; i++) { var x = (U.hash(i, 1) * 1400 - 60), y = U.hash(i, 2) * 760, ox = Math.cos(a / 3000 + i) * 6; U.rect(g, U.snap(x + ox, 2), U.snap(y, 2), 2 * (3 + (i % 5)), 2, i % 3 ? '#0E2238' : '#0B3A4A'); }
    var sp = [0.00006, 0.00011, 0.00018, 0.00028];
    for (var L = 0; L < 4; L++) { g.save(); g.translate(cx, cy); g.rotate(-a * sp[L] * (1 + (z - 1) * 0.6) * 6); var sc = z * (1.6 - L * 0.12); g.drawImage(RG[L], -400 * sc, -400 * sc, 800 * sc, 800 * sc); g.restore(); }
    if (b && b.p.skull) { g.save(); g.globalAlpha = 0.85; skull(g, cx, cy - 10, z * 1.6, '#E8FFF9'); g.restore(); }
    /* the funnel: concentric darkness at the eye, the chest's light in the centre */
    for (var r = 5; r >= 1; r--) U.pdisc(g, cx, cy, r * 22 * z, r % 2 ? '#060A18' : '#0B1026', 4);
    /* bioluminescent sparks swimming along the arms */
    for (var s = 0; s < 40; s++) { var u = ((tq / 2600) + s / 40) % 1, ang = s * 2.4 - u * 5, rad = (1 - u) * 520 * z + 30; U.prect(g, cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, 4, 4, s % 4 ? '#19D3C5' : '#E8FFF9'); }
    /* the tiny ship at the edge (a speck: scale is the emotion) */
    var shA = -a * 0.0004 * 3 + 2.2, shR = 470 * z; if (shR < 900) { var sx = cx + Math.cos(shA) * shR, sy = cy + Math.sin(shA) * shR * 0.92; U.pdisc(g, sx, sy, 14 * Math.min(2, z), '#140C1C', 2, 0.5); U.pdisc(g, sx, sy, 12 * Math.min(2, z), '#6A4A2A', 2, 0.45); U.rect(g, U.snap(sx - 2, 2), U.snap(sy - 10 * Math.min(2, z), 2), 4, 20 * Math.min(2, z), '#E8E0CC'); }
    /* the chest in the eye */
    var tier = tierAt(t), rung = ART.chest(OPT.type, tier), cs = Math.max(1, Math.round(z)) * 2, cw = rung.w * cs, ch = rung.h * cs, bob = Math.sin(a / 500) * 4;
    for (var gr = 3; gr >= 1; gr--) U.pdisc(g, cx, cy - ch * 0.3, cw * 0.4 + gr * 18 * z, U.rgba(tier === 6 ? '#19D3C5' : '#FF2E63', 0.12 * gr), 4);
    g.drawImage(rung.img, U.snap(cx - cw / 2, 2), U.snap(cy - ch * 0.7 + bob, 2), cw, ch);
    var er = S.last('mael', t, 'erupt'); if (er && t - er.t < er.d) { var eu = (t - er.t) / er.d, rad2 = U.ei(eu) * 900; U.pdisc(g, cx, cy, rad2, '#19D3C5', 4); U.pdisc(g, cx, cy, rad2 * 0.8, '#8AF0E4', 4); U.pring(g, cx, cy, rad2, 12, '#E8FFF9', 4); for (var k = 0; k < 30; k++) { var an = U.hash(k, 3) * Math.PI * 2, rr2 = rad2 * (0.5 + U.hash(k, 4) * 0.6); U.prect(g, cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2, 10, 10, '#E8FFF9'); } }
    S.active('mael', t).forEach(function (w) { if (w.a !== 'wipe') return; var wu = (t - w.t) / w.d, wx = U.lerp(-700, 1980, wu); for (var y = 0; y < 720; y += 8) { var xx = wx + Math.sin(y / 40) * 60; U.rect(g, U.snap(xx - 360, 2), y, 720, 8, y % 16 ? '#E8FFF9' : '#8AF0E4'); } });
    return { chest: { x: U.snap(cx - cw / 2, 2), y: U.snap(cy - ch * 0.7 + bob, 2), w: cw, h: ch, img: rung.img, key: 'm' + tier, top: cy - ch * 0.7 } };
  }
  /* CALAMITY is BUILT: waves crash in from both sides and freeze into the letters, full width */
  function calWord(g, t, tq) {
    var b = S.active('calword', t)[0]; if (!b) return; var a = t - b.t, F = 200, txt = 'CALAMITY', y = 160, n = txt.length;
    var waveX = U.clamp(a / 500, 0, 1) * 660;
    W.text(g, txt, F, W.ST.teal, 640, y, { k: 4, a: 1 - Math.max(0, (a - b.d + 300) / 300), per: function (i) { var fromEdge = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), at = (1 - fromEdge) * 420 + 60; if (a < at) return { hide: true }; var la = a - at; return la < 66 ? { fillCol: '#E8FFF9', dy: -8 } : { dy: Math.sin(tq / 300 + i) * 3 }; }, shine: ((a - 700) % 1800) / 900 });
    if (a < 700) for (var s = -1; s <= 1; s += 2) { var wx = 640 + s * (660 - waveX); for (var yy = y - 120; yy < y + 120; yy += 8) { var xx = wx + Math.sin(yy / 22 + a / 80) * 14 * s; U.rect(g, U.snap(xx - (s > 0 ? 0 : 40), 2), yy, 40, 8, (yy / 8) % 2 ? '#E8FFF9' : '#19D3C5'); } }
    if (a > 300 && a < 1400) for (var p = 0; p < 30; p++) { var pa = a - 300, an = U.hash(p, 5) * Math.PI - Math.PI, vv = 200 + U.hash(p, 6) * 400; U.prect(g, 640 + (U.hash(p, 7) - 0.5) * 900 + Math.cos(an) * vv * pa / 1000, y + 60 + Math.sin(an) * vv * pa / 1000 + 300 * (pa / 1000) * (pa / 1000), 6, 6, U.rgba(p % 2 ? '#E8FFF9' : '#19D3C5', 1 - pa / 1100)); }
  }

  /* ================================================================ THE TEMPER and THE END */
  function drawTemper(g, t, tq) {
    var b = S.last('temper', t); if (!b) return; var a = t - b.t, tier = b.p.tier, T = RK.TIERS[tier];
    g.fillStyle = '#05030A'; g.fillRect(0, 0, 1280, 720);
    var bg = { 4: 'golden', 5: 'blood', 6: 'abyss' }[tier];
    zoneCanvas(bg || 'dusk'); g.save(); g.globalAlpha = 0.7; g.drawImage(ZC[(bg || 'dusk') + 'D'], 320, 300, 640, 360, 0, 0, 1280, 720); g.restore();   /* the world behind, at the shot's own 4 px */
    U.rect(g, 0, 0, 1280, 720, U.rgba(T.d, 0.45));
    for (var i = 0; i < 26; i++) { var sp2 = 0.02 + U.hash(i, 7) * 0.03, x = (U.hash(i, 3) * 1280 + Math.sin(tq / 900 + i) * 30), y = 720 - ((tq * sp2 + U.hash(i, 5) * 760) % 760); U.prect(g, x, y, 4, 4, U.rgba(i % 3 ? T.c : '#FFC0A0', 0.45), 4); }
    if (tier >= 5) { /* grander: each letter strikes a tiny bolt */ var P = b.p.P; for (var k = 0; k <= b.p.gi; k++) { var lt = a - P.cross[k]; if (lt >= 0 && lt < 120) { var fx = 360 + 560 * (0.26 + 0.74 * k / 6) * 0.98; U.pline(g, fx, 0, fx + 10, 300, 6, U.rgba(T.l, 0.8), 2); } } }
    RK.WEAPON.temper(g, b.p.P, a, { id: b.p.id, tq: tq });
    W.text(g, RK.WEAPON.name(b.p.id), 40, W.ST.cream, 40, 44, { k: 2, align: 'l' });
    tag(g, T.n, tier, 40, 90);
    W.text(g, 'THE TEMPER', 32, W.ST.grey, 1240, 44, { k: 2, align: 'r' });
  }
  var ZC = {}; function zoneCanvas(z) { if (ZC[z]) return ZC[z]; var fake = RK.TL.builder(); fake.add('zone', 'set', 0, 0, { z: z }); var s = fake.sheet(); ZC[z] = U.bake(1280, 720, function (g) { RK.ZONE.sky(g, s, 99999, {}); }); ZC[z + 'D'] = U.bake(1280, 720, function (g) { RK.ZONE.sky(g, s, 99999, {}); RK.ZONE.deck(g, s, 99999, {}); }); return ZC[z]; }
  function tag(g, n, tier, x, y) { var T = RK.TIERS[tier], w = W.width(n, 28, W.ST.tier(tier), 2) + 24; U.rect(g, x, y - 20, w + 8, 40, '#140C1C'); U.rect(g, x + 4, y - 16, w, 32, T.d); W.text(g, n, 28, W.ST.tier(tier), x + 4 + w / 2, y, { k: 2 }); }
  var EQ = { x: 690, y: 572, w: 340, h: 100 }, CO = { x: 1052, y: 586, w: 196, h: 72 };
  function button(g, r, label, gold, a, glow) { if (a <= 0) return; var y = r.y + (1 - U.eo(a)) * 60; g.save(); g.globalAlpha = Math.min(1, a * 1.5);
    U.rect(g, r.x - 6, y - 6, r.w + 12, r.h + 12, '#140C1C'); U.rect(g, r.x, y, r.w, r.h, gold ? '#E8A818' : '#2A2640'); U.rect(g, r.x, y, r.w, 8, gold ? '#FFE890' : '#3A365A'); U.rect(g, r.x, y + r.h - 8, r.w, 8, gold ? '#8A5008' : '#18162A');
    if (gold && glow) { var gx = ((glow % 1600) / 1600) * (r.w + 200) - 100; g.save(); g.beginPath(); g.rect(r.x, y, r.w, r.h); g.clip(); U.rect(g, r.x + gx, y, 20, r.h, 'rgba(255,255,255,0.35)'); g.restore(); }
    W.text(g, label, gold ? 56 : 36, gold ? { fill: [[0, '#FFFFFF'], [0.5, '#FFF4D8']], o: 1, line: '#5A2C04', sh: 1 } : W.ST.cream, r.x + r.w / 2, y + r.h / 2 + 2, { k: 2 }); g.restore(); }
  function drawEnd(g, t, tq) {
    var b = S.last('end', t); if (!b) return; var a = t - b.t, tier = b.p.tier, gi = b.p.gi, id = b.p.id, T = RK.TIERS[tier];
    /* the world, still changed (the afterglow), dimmed behind the card */
    var z = { 4: 'golden', 5: 'blood', 6: 'abyss' }[tier] || 'dusk'; zoneCanvas(z); g.drawImage(ZC[z + 'D'], 160, 290, 640, 360, 0, 0, 1280, 720);
    
    var rung = ART.chest(OPT.type, tier); if (rung) { var o7 = tier === 6 ? ART.chestOpen7(OPT.type) : null, im = o7 || rung.img; g.save(); g.globalAlpha = 0.9; g.drawImage(im, U.snap(1010 - im.width * 2, 4), U.snap(700 - im.height * 4, 4), im.width * 4, im.height * 4); g.restore(); }
    U.rect(g, 0, 0, 1280, 720, U.rgba(T.d, 0.42));
    /* the tier's light behind him */
    for (var k = 0; k < 14; k++) U.wedge(g, 300, 380, k / 14 * Math.PI * 2 + tq / 3000, 0.07, 40, 700, U.rgba(k % 2 ? T.c : T.l, tier >= 4 ? 0.28 : 0.16));
    var vk = RK.WEAPON.plen('victory') - 1, tk = Math.min(vk, Math.floor(a / 110)), bob = U.snap(Math.sin(tq / 600) * 2, 4);
    if (RK.WEAPON.ok) { var M4 = window.M4, gr = M4.grip('victory', tk, false) || { ang: 0 }; RK.WEAPON.hold(g, id, 'victory', tk, 300, 668 + bob, { behind: true, ang: gr.ang, aura: tier >= 3 ? [T.c] : null }); }
    /* the card, built in beats; POWER is the biggest number */
    var X = 960;
    if (a > 0) W.stamp(g, tier, a, X, 112, { F: Math.min(112, [56, 64, 72, 84, 104, 112, 112][tier]) });
    if (a > 300) W.text(g, RK.WEAPON.name(id), 52, W.ST.cream, X, 196, { k: 2, a: U.eo((a - 300) / 200) });
    var oneIn = RK.WEAPON.oneIn(tier, gi), ta = a - 600;
    if (OPT.trophy && tier >= 3 && ta > 0) { var v = W.roll(1, oneIn, ta / (700 + tier * 120)), land = ta - (700 + tier * 120), sq = land > 0 && land < 220 ? 1 + Math.sin(land / 220 * Math.PI) * 0.18 : 1; W.text(g, '1 in ' + W.fmt(v), 48, tier >= 5 ? W.ST.tier(tier) : W.ST.gold, X, 252 - (land > 0 && land < 220 ? Math.sin(land / 220 * Math.PI) * 10 : 0), { k: 2, sx: sq, sy: 1 / sq }); if (land > 0 && land < 500) RK.FX && burstAt(g, X, 252, land, T.c); }
    var pa = a - 1000, pw = RK.WEAPON.power(tier, gi);
    if (pa > 0) { var pv = W.roll(RK.WEAPON.power(tier, 0), pw, pa / 700), pl = pa - 700, ps = pl > 0 && pl < 200 ? 1 + Math.sin(pl / 200 * Math.PI) * 0.1 : 1; W.text(g, 'POWER', 32, W.ST.grey, X + 40, 318, { k: 2 }); W.text(g, W.fmt(pv), R(124 * ps / 4) * 4, gi === 6 ? W.ST.gold : W.ST.cream, X + 40, 392, { k: 4 });
      var MAT = RK.TEMPER_MAT[gi]; U.pdisc(g, X - 196, 380, 52, '#140C1C', 4); U.pdisc(g, X - 196, 380, 48, MAT.b, 4); U.pdisc(g, X - 196, 380, 32, '#241A30', 4); W.text(g, RK.WEAPON.GL[gi], 64, W.ST.cream, X - 196, 382, { k: 4 }); }
    var yours = 520; if (a > 1900) W.text(g, (pw >= yours ? '+' : '') + R((pw / yours - 1) * 100) + '% vs yours', 44, pw >= yours ? W.ST.luck : W.ST.grey, X + 40, 470, { k: 2, a: U.eo((a - 1900) / 260) });
    var ba = (a - 2200) / 300; if (pw >= yours) { button(g, EQ, 'EQUIP NOW', true, ba, tq); button(g, CO, 'COLLECT', false, ba); } else { button(g, EQ, 'COLLECT', true, ba, tq); button(g, CO, 'EQUIP', false, ba); }   /* a weaker weapon: COLLECT is the big button (chest/finale2's rule) */
    if (choice && t >= choiceT) { var ca = t - choiceT; if (choice === 'equip') { W.text(g, 'EQUIPPED', 80, W.ST.gold, 300, 200 - Math.min(40, ca / 10), { k: 4, a: 1 - Math.max(0, (ca - 1400) / 300) }); } else { var fu = U.clamp(ca / 600, 0, 1); for (var s = 0; s < 12; s++) U.prect(g, U.lerp(300, 1200, fu) - s * 20, U.lerp(380, 60, fu) + s * 8, 6, 6, T.c); W.text(g, 'COLLECTED', 64, W.ST.cream, 1100, 120, { k: 2, a: U.clamp(ca / 300, 0, 1) }); } }
  }
  function burstAt(g, x, y, a, col) { for (var i = 0; i < 12; i++) { var an = i / 12 * Math.PI * 2, d = U.eo(a / 500) * 90; U.prect(g, x + Math.cos(an) * d * 1.6, y + Math.sin(an) * d * 0.6, 6, 6, U.rgba(i % 2 ? col : '#FFFFFF', 1 - a / 500)); } }

  /* ================================================================ THE FRAME */
  function toScreen(cam, x, y) { var dx = (x - cam.cx) * cam.z, dy = (y - cam.cy) * cam.z, c = Math.cos(cam.tilt * Math.PI / 180), s = Math.sin(cam.tilt * Math.PI / 180); return { x: 640 + cam.dx + dx * c - dy * s, y: 360 + cam.dy + dx * s + dy * c }; }
  function silBox(cam, b) { if (!b) return null; var p = toScreen(cam, b.x, b.y); return { img: b.img, key: b.key, x: p.x, y: p.y, w: b.w * cam.z, h: b.h * cam.z }; }
  function render(t, g) {
    g = g || V; var tq = tqOf(t), mode = modeAt(t);
    var tr = S.active('trans', t)[0];
    if (tr && tr.a === 'shatter') { var fz = frozen(tr.t); RK.TRANS.shatterOut(g, fz, t - tr.t, tr.p.seed, tr.p.cx || 640, tr.p.cy || 400); return; }
    if (tr && tr.a === 'black') { g.fillStyle = '#000000'; g.fillRect(0, 0, 1280, 720); return; }
    if (tr && tr.a === 'open') { var oa = t - tr.t; RK.TRANS.openIn(g, oa, tr.p.style, function (gg) { var info = drawMael(SG, t, tq); var cam = { z: 1, cx: 640, cy: 360, tilt: 0, dx: 0, dy: 0 }; gg.drawImage(SC, 0, 0); }, tr.p.seed); if (oa > 700) overlays(g, t, tq, null, mode); return; }
    var cam = RK.CAM.state(S, t), info = null;
    if (mode === 'temper') { drawTemper(g, t, tq); overlays(g, t, tq, null, mode); return; }
    if (mode === 'end') { drawEnd(g, t, tq); return; }
    if (mode === 'mael') { info = drawMael(SG, t, tq); cam = { z: 1, cx: 640, cy: 360, tilt: 0, dx: cam.dx, dy: cam.dy, lb: 0 }; }
    else { var tu = tearAt(t);
      if (tu >= 0) { /* THE TEAR: the print rips along a jagged diagonal that sweeps across, the storm bursts through */
        FORCE = true; var c2 = U.canvas('tear', 1280, 720), g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = false; drawDeck(g2, t, tq); FORCE = false; info = drawDeck(SG, t, tq); FORCE = null;
        var ex = U.lerp(-300, 1580, U.eio(tu)), pts = [[ex, -20]]; for (var j = 1; j <= 12; j++) pts.push([ex - j * 40 + (U.hash(j, 77) - 0.5) * 70, -20 + j * 64]);
        SG.save(); SG.beginPath(); SG.moveTo(1300, -20); pts.forEach(function (p) { SG.lineTo(p[0], p[1]); }); SG.lineTo(1300, 760); SG.closePath(); SG.clip(); SG.drawImage(c2, 0, 0); SG.restore();
        U.ppath(SG, pts, 10, RK.BONE, 2); U.ppath(SG, pts.map(function (p) { return [p[0] - 8, p[1]]; }), 4, RK.WBLACK, 2);
      } else info = drawDeck(SG, t, tq); }
    g.fillStyle = '#05030A'; g.fillRect(0, 0, 1280, 720);
    if (cam.tilt) { cam.z = Math.max(cam.z, 1.0); }
    RK.CAM.apply(g, SC, cam);
    overlays(g, t, tq, info, mode, cam);
  }
  function overlays(g, t, tq, info, mode, cam) {
    cam = cam || { z: 1, cx: 640, cy: 360, tilt: 0, dx: 0, dy: 0 };
    var chestSil = info && info.chest ? silBox(cam, info.chest) : null; LASTBOX = chestSil ? { x: chestSil.x, y: chestSil.y, w: chestSil.w, h: chestSil.h } : null; var capSil = info && info.cap ? silBox(cam, info.cap) : null, sils = [chestSil, capSil].filter(Boolean);
    /* the LEGENDARY sunburst replaces the frame; the chest becomes the sun in its middle */
    var sb = S.active('fx', t).filter(function (b) { return b.a === 'sunburst'; })[0];
    RK.FX.draw(g, S, t, true, tq);
    if (sb && chestSil) { var kk = chestSil.w / chestSil.img.width; [['#8A4A08', 3], ['#FFF4B0', 2]].forEach(function (o) { var sl = U.sil(chestSil.img, o[0], chestSil.key); for (var r = 1; r <= o[1]; r++) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { g.drawImage(sl, R(chestSil.x + d[0] * kk * r), R(chestSil.y + d[1] * kk * r), R(chestSil.w), R(chestSil.h)); }); }); g.drawImage(chestSil.img, R(chestSil.x), R(chestSil.y), R(chestSil.w), R(chestSil.h)); }
    calWord(g, t, tq);
    RK.CAM.bars(g, RK.CAM.state(S, t));
    /* the counter + its stream */
    var target = chestSil ? { x: chestSil.x + chestSil.w / 2, y: chestSil.y + chestSil.h * 0.55 } : { x: 640, y: 480 };
    if (mode === 'deck' || mode === 'mael') { var cb = RK.COUNTER.draw(g, S, t, { target: target, tq: tq }); if (cb) RK.COUNTER.stream(g, S, t, { x: cb.x, y: cb.y + cb.F * 0.4 }, target, tq); }
    /* words */
    var ty = S.active('word', t).filter(function (b) { return b.a === 'type'; })[0]; if (ty) { var a = t - ty.t, out = a > ty.d - 250 ? (a - ty.d + 250) / 250 : 0; var st = { fill: [[0, '#FFFFFF'], [0.4, ty.p.col]], o: 1, line: '#140C1C', sh: 1 }; W.text(g, ty.p.text, 44, st, 640, 676 + R(10 * (1 - U.eo(a / 200))), { k: 2, a: Math.min(1, a / 120) * (1 - out), sx: a < 100 ? 1.2 : 1, sy: a < 100 ? 0.8 : 1 }); }
    var stamps = S.of('word').filter(function (b) { return b.a === 'stamp' && b.t <= t; }), wo = S.last('word', t, 'out');
    var ls = stamps[stamps.length - 1]; if (ls && !(wo && wo.t > ls.t) && mode === 'deck') { var age = t - ls.t, nxt = S.next('seal', t, 'strain'); var y = ls.p.tier >= 4 ? 156 : 140; if (cam.lb > 0) y = Math.max(y, cam.lb + 70); W.stamp(g, ls.p.tier, age, 640, y, {}); }
    if (!ART.has('seals', 'double_word')) S.active('sticker', t).forEach(function (b) { W.sticker(g, b.p.text, 900, 230, t - b.t, '#FF8A30', 44); });
    S.active('flashskip', t).forEach(function (b) { var f = Math.floor((t - b.t) / 33); if (f < 3) { g.save(); g.globalAlpha = 0.35; g.fillStyle = RK.TIERS[b.p.tier].c; g.fillRect(0, 0, 1280, 720); g.restore(); if (chestSil) g.drawImage(U.sil(chestSil.img, RK.TIERS[b.p.tier].c, chestSil.key), R(chestSil.x), R(chestSil.y), R(chestSil.w), R(chestSil.h)); } });
    var wn = S.active('wname', t)[0]; if (wn) { var wa = t - wn.t; tag(g, RK.TIERS[wn.p.tier].n, wn.p.tier, 640 - 90, 96); W.text(g, RK.WEAPON.name(wn.p.id), 64, W.ST.cream, 640, 150, { k: 2, sx: wa < 90 ? 1.3 : 1, sy: wa < 90 ? 0.75 : 1 }); }
    RK.CUTIN.draw(g, S, t, tq);
    RK.IMPACT.draw(g, S, t, sils);
  }
  /* the frozen frame the shatter breaks (rendered once per sheet) */
  function frozen(tf) { var c = U.canvas('frozen', 1280, 720); var key = S.__id + '|' + tf; if (frozenKey !== key) { frozenKey = key; render(tf - 1, c.getContext('2d')); } return c; }

  /* ================================================================ THE PAGE */
  function specOf(o) {
    var P = PL.PATHS[o.path], sp;
    if (o.path && P) { sp = { type: P.type, seals: P.seals.slice(), event: P.event || null, grade: P.grade, first: P.first, forceOmen: 1 }; }   /* the presets show their omens; a rolled chest shows each omen about 3 in 5 times */
    else { sp = { type: o.type, seals: o.seals || PL.sample(o.type, o.seed || 1), event: o.event || null, grade: o.grade === null || o.grade === undefined ? 3 : o.grade }; }
    if (o.forceTier !== undefined && o.forceTier !== null) sp.seals = forced(sp.type, o.forceTier, o.seed || 3);
    if (o.grade !== null && o.grade !== undefined) sp.grade = o.grade;
    sp.blk = o.blk; sp.myth = o.myth; sp.W = o.W; sp.seed = o.seed || 7; if (o.omen === false) sp.omen = false;
    sp.premium = o.premium === 'all' ? { whale: 1, wink: 1, dawn: 1, skull: 1 } : o.premium === 'off' ? {} : { whale: U.hash(sp.seed, 1) < 0.15, wink: U.hash(sp.seed, 2) < 0.2, dawn: U.hash(sp.seed, 3) < 0.15, skull: U.hash(sp.seed, 4) < 0.2 };
    return sp;
  }
  /* a forced final rarity: the honest per-seal process, rejection-sampled until it ends at that tier (so the climb shape stays realistic) */
  function forced(type, tier, seed) { for (var k = 0; k < 20000; k++) { var s = PL.sample(type, seed * 7919 + k); if (s[s.length - 1] === tier) return s; } var n = ART.TYPES[type].seals, out = []; for (var i = 0; i < n; i++) out.push(Math.min(tier, Math.round(tier * (i + 1) / n))); return out; }
  var sheetId = 0;
  function build(o) { OPT = Object.assign({}, DEF, o || {}); if (OPT.path) OPT.type = PL.PATHS[OPT.path] ? PL.PATHS[OPT.path].type : OPT.type; S = PL.build(specOf(OPT)); S.__id = ++sheetId; choice = null; offs = 0; marks(); return S; }
  function now() { return seekT !== null ? seekT : performance.now() - t0 + offs; }
  function loop() { if (!live) return; var t = now(); if (OPT.tap) { var w = S.active('seal', t).filter(function (b) { return b.a === 'wait'; })[0]; } try { render(Math.min(t, S.dur + 60000)); } catch (e) { ERR.push(String(e && e.stack || e)); live = false; } requestAnimationFrame(loop); }
  function play(o) { build(o || OPT); seekT = null; t0 = performance.now(); if (!live) { live = true; requestAnimationFrame(loop); } }
  function tap(ev) { if (!S) return; var t = now(); if (S.frozen(t)) return;
    var r = view.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 1280, y = (ev.clientY - r.top) / r.height * 720;
    if (modeAt(t) === 'end' && !choice) { var inR = function (q) { return x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h; }; var worse = RK.WEAPON.power(S.final, S.grade) < 520; if (inR(EQ)) { choice = worse ? 'collect' : 'equip'; choiceT = t; } else if (inR(CO)) { choice = worse ? 'equip' : 'collect'; choiceT = t; } return; }
    var w = S.active('seal', t).filter(function (b) { return b.a === 'wait'; })[0]; if (w) { offs += (w.t + w.d) - t; } }
  function skip() { if (!S || (S.spec && S.spec.first)) return; var t = now(); if (t >= S.marks.end) return; offs += S.marks.end + 1 - t; }
  function marks() { document.querySelectorAll('[data-k]').forEach(function (b) { var k = b.dataset.k, v = b.dataset.v, cur = String(OPT[k]); b.classList.toggle('on', cur === v); }); var sk = document.getElementById('skip'); if (sk) sk.textContent = S && S.spec.first ? 'NO SKIP (FIRST CALAMITY)' : 'SKIP'; var nm = document.getElementById('pname'); if (nm) nm.textContent = OPT.path ? 'PATH ' + OPT.path + ': ' + PL.PATHS[OPT.path].name : ART.TYPES[OPT.type].id + ' (rolled)'; }
  function ui() {
    document.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, v = b.dataset.v; var o = Object.assign({}, OPT); if (k === 'path') { o.path = +v; o.forceTier = null; } else if (k === 'type') { o.type = +v; o.path = 0; o.forceTier = null; o.seed = (o.seed || 1) + 1; } else if (k === 'forceTier') { o.forceTier = +v; o.path = 0; } else if (k === 'grade') o.grade = +v; else if (k === 'fre' || k === 'trophy' || k === 'tap') o[k] = v === 'true'; else o[k] = v; if (k === 'tap') o.W = o.tap ? 1200 : 320; play(o); }; });
    document.getElementById('replay').onclick = function () { play(OPT); };
    document.getElementById('roll').onclick = function () { var o = Object.assign({}, OPT, { path: 0, forceTier: null, seed: Math.floor(Math.random() * 1e6), grade: Math.floor(Math.random() * 7) }); play(o); };
    document.getElementById('skip').onclick = skip;
    view.addEventListener('pointerdown', tap);
  }
  window.REVEAL = { ready: false, errors: function () { return ERR.concat(ART.log); },
    play: function (o) { play(Object.assign({}, OPT || DEF, o || {})); return S.dur; },
    seek: function (ms, o) { if (o) build(Object.assign({}, OPT || DEF, o)); live = false; seekT = ms; render(ms); return S.dur; },
    t: function () { return now(); }, dur: function () { return S ? S.dur : 0; }, sheet: function () { return S; }, opts: function () { return OPT; },
    beats: function () { return S ? S.beats.map(function (b) { return [b.t, b.d, b.k, b.a]; }) : []; },
    state: function (t) { t = t === undefined ? now() : t; return { t: t, mode: modeAt(t), tier: tierAt(t), frozen: S.frozen(t), dur: S.dur, end: S.marks.end, final: S.final, check: S.check(), info: S.info, art: ART.status() }; },
    renderTo: function (g, t) { render(t, g); }, chestBox: function () { return LASTBOX; }, CX: CX, CY: CY };
  /* WARM-UP: draw the whole film once off-screen at load (every glyph, silhouette and weapon angle gets baked now, not in the middle of a hit) */
  function warm() { var c = U.canvas('warm', 1280, 720), g = c.getContext('2d'), t0w = performance.now(); g.imageSmoothingEnabled = false; for (var t = 0; t <= S.dur + 2600 && performance.now() - t0w < 4000; t += 120) { try { render(t, g); } catch (e) { ERR.push('warm ' + e); break; } } frozenKey = null; }
  function boot() {
    view = document.getElementById('view'); V = view.getContext('2d'); V.imageSmoothingEnabled = false; SC = U.canvas('scene', 1280, 720); SG = SC.getContext('2d'); SG.imageSmoothingEnabled = false;
    var q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[p[0]] = decodeURIComponent(p[1] || ''); });
    var o = Object.assign({}, DEF); if (q.path) o.path = +q.path; if (q.trophy) o.trophy = q.trophy !== '0'; if (q.blk) o.blk = q.blk; if (q.myth) o.myth = q.myth; if (q.fre) o.fre = q.fre !== '0'; if (q.premium) o.premium = q.premium;
    var go = function () { W.ready.then(function () { RK.WEAPON.init(); if (!q.nostart) o.path = o.path || 6; OPT = o; build(o); ui(); warm(); document.getElementById('loading').style.display = 'none'; window.REVEAL.ready = true; if (q.nostart) { seekT = 0; render(0); } else { o.path = o.path || 6; play(o); } }); };
    ART.load().then(function () { var P = window.PEOPLE; if (window.FINALE2) window.FINALE2.ready(go); else if (P) P.ready(go); else go(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
