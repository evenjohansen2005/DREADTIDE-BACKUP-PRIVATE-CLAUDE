/* ARMORY (brief 280 JOB 2). window.PAGE_ARMORY = { open(stage, opts), test }. ALL DATA IS MOCK (the knobs are the first block).
   Reads only: MODEL4 (grades, odds, power), M4 + M4ART (the 36 weapon drawings, rasterised natively: nothing is scaled or rotated as an image),
   PEOPLE (the captain), CHEST4 (the prize chests), TIDE (the grade film), the dusk deck pictures of reveal4v2. One pixel size: art px x 2. */
(function () {
  'use strict';
  var M = window.MODEL4, RAR = M.RAR, GL = M.GRADES, GODDS = M.GODDS, GMUL = M.GMUL, DMG = M.DMG, POOL = M.POOL, NAMES = M.NAMES;
  /* ---- MOCK KNOBS ---- */
  var COST = 10;                                                             // gems for one reroll
  var PRIZE = [['regular', 5], ['gold', 10], ['diamond', 20], ['ruby', 40], ['deepsea', 80], ['kraken', 150], ['kraken', 300]];   // a finished row: this chest opens and pays gems
  var MOCK_OWN = { lighthouse: 1, lodestone: 5, fanfold: 2, tideglass: 3, spyglass: 2, coral: 1, cleaver: 4, boathook: 3, belaypin: 2, mop: 1, rustcut: 0 }, MOCK_EQ = 'tideglass', MOCK_LOCKS = 2;
  var GCOL = RAR.map(function (r) { return r.c; }), GDK = RAR.map(function (r) { return r.f[2]; });   // THE TIDE's colours: F grey, E green, D blue, C purple, B gold, A red, S teal
  var INK = '#0A1226', ERR = [], V = { tab: 'mine', sel: null, scroll: 0, busy: false, lockOn: true, anim: 'idle', a0: 0, film: null, result: null, force: null },
    A, host, stageEl, shellOn = false, T = { fast: false }, IMG = {}, RARITY = {}, here = (document.currentScript ? document.currentScript.src : '').replace(/[^\/]*$/, ''), R = Math.round;
  POOL.forEach(function (row, r) { row.forEach(function (id) { RARITY[id] = r; }); });
  /* 294: a boss-chest weapon is 'c2_<rarity word>' with the reveal's own name and drawing (fight/lab/slice2/chest2/weapons/<key>.png). It is never swapped for an m4 weapon. */
  var C2K = M.WEAPON || ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity'], WN = M.WNAME || [], C2IMG = {}, F = window.FART;
  function isC2(id) { return typeof id === 'string' && id.indexOf('c2_') === 0 && C2K.indexOf(id.slice(3)) >= 0; }
  function known(id) { return RARITY[id] !== undefined || isC2(id); }
  function entry(id) { var L = (window.PLAYER && PLAYER.weapons) || []; for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i]; return null; }
  function rarOf(id) { if (RARITY[id] !== undefined) return RARITY[id]; if (isC2(id)) return C2K.indexOf(id.slice(3)); var e = entry(id); return e && typeof e.rarity === 'number' ? e.rarity : 0; }
  function nameOf(id) { if (NAMES[id]) return NAMES[id]; var e = entry(id); return (e && e.name) || WN[C2K.indexOf(String(id).slice(3))] || String(id); }
  function plusOf(id) { var e = entry(id); return e ? Math.max(0, Math.min(10, +e.plus || 0)) : 0; }
  /* POWER with the forge's + level (forge-data.js: DMG x GMUL x (1 + 0.06 x plus)); plus 0 = the old number */
  function starsOf(id) { var e = entry(id); return e ? Math.max(0, Math.min(5, +e.stars || 0)) : 0; }
  var STAR_BONUS = 0.10;   /* +10% POWER per star (max 5), the same knob the chest's +1 STAR uses (brief 312-A; not yet in DECISIONS) */
  function power(id, g) { var p = window.FORGE_DATA ? FORGE_DATA.power(rarOf(id), g, plusOf(id)) : R(DMG[rarOf(id)] * GMUL[g]); return R(p * (1 + STAR_BONUS * starsOf(id))); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pct(p) { var x = p * 100; return (x === R(x) ? x : x.toFixed(1)) + '%'; }
  function el(tag, cls, par, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (par) par.appendChild(e); return e; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = w * 2 + 'px'; c.style.height = h * 2 + 'px'; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function say(s) { if (shellOn && window.SHELL && SHELL.sign) { try { SHELL.sign(s, 2200); } catch (e) { } } V.said = s; }

  /* ---- weapons: native bakes ---- */
  var BAKE = {};
  function bake(id, k, ang) { var key = id + '|' + k.toFixed(3) + '|' + ang; if (BAKE[key]) return BAKE[key]; var d = window.M4ART[id], o = {}; for (var q in d) o[q] = d[q]; o.id = id + '_ar' + k.toFixed(3); o.k = k;
    var r = window.M4.raster(o, ang, 0, 0, false), S = r.c.width, px = r.c.getContext('2d').getImageData(0, 0, S, S).data, x0 = S, y0 = S, x1 = 0, y1 = 0, x, y;
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) if (px[(y * S + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (BAKE[key] = { c: r.c, x0: x0, y0: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ox: r.ox, oy: r.oy, k: k }); }
  /* the biggest bake (up to kmax) that fits bw x bh art px */
  function fit(id, bw, bh, kmax, ang) { var b = bake(id, kmax, ang), s = Math.min(bw / b.w, bh / b.h); if (s < 1) { b = bake(id, Math.max(0.3, kmax * s * 0.97), ang); if (b.w > bw || b.h > bh) b = bake(id, Math.max(0.3, b.k * Math.min(bw / b.w, bh / b.h) * 0.96), ang); } return b; }
  var SIL = {};
  function sil(b, col, rim) { var key = b.c.width + '|' + b.k + '|' + b.w + '|' + b.h + '|' + col + '|' + b.x0 + '|' + b.y0; if (SIL[key]) return SIL[key]; var c = document.createElement('canvas'); c.width = b.c.width; c.height = b.c.height; var g = c.getContext('2d');
    g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    if (rim) { var S = c.width, im = g.getImageData(0, 0, S, c.height), d = im.data, src = new Uint8Array(S * c.height), i; for (i = 0; i < src.length; i++) src[i] = d[i * 4 + 3] ? 1 : 0; var rc = [parseInt(rim.substr(1, 2), 16), parseInt(rim.substr(3, 2), 16), parseInt(rim.substr(5, 2), 16)];
      for (var y = 1; y < c.height - 1; y++) for (var x = 1; x < S - 1; x++) { i = y * S + x; if (src[i] && (!src[i - 1] || !src[i + 1] || !src[i - S] || !src[i + S])) { d[i * 4] = rc[0]; d[i * 4 + 1] = rc[1]; d[i * 4 + 2] = rc[2]; } } g.globalCompositeOperation = 'source-over'; g.putImageData(im, 0, 0); }
    return (SIL[key] = { c: c, x0: b.x0, y0: b.y0, w: b.w, h: b.h, ox: b.ox, oy: b.oy, k: b.k }); }
  /* wspr(id, mode): the weapon as an art-px sprite (FART.Spr). m4 = a native bake; c2 = the reveal's own picture, turned by 90 degrees or scaled by a WHOLE number only.
     modes: big (the scene), stand (upright, forge), anvil (lying, blade right), rack (lying, 1x), hand (upright 1x, the captain) */
  var WSP = {}, WCV = {};
  function wspr(id, mode) { var k = id + '|' + mode, s; if (WSP[k]) return WSP[k];
    if (isC2(id)) { var im = C2IMG[id.slice(3)]; if (!im || !im.naturalWidth) return new F.Spr(1, 1); var base = F.trim(F.fromCanvas(im, 0, 0, im.naturalWidth, im.naturalHeight));
      if (mode === 'anvil') { var t = F.turnRight(base); s = F.scaleSpr(t, t.w * 2 <= 150 ? 2 : 1); } else if (mode === 'rack') s = F.turnRight(base); else if (mode === 'hand') s = base; else s = F.scaleSpr(base, base.h * 2 <= 140 ? 2 : 1); }
    else { var b = mode === 'anvil' ? fit(id, 130, 44, 2.6, 90) : mode === 'stand' ? fit(id, 72, 122, 3.2, 0) : mode === 'rack' ? fit(id, 60, 48, 2.0, 45) : fit(id, 84, 116, 3.4, 22.5); s = F.fromCanvas(b.c, b.x0, b.y0, b.w, b.h); }
    return (WSP[k] = s); }
  function wcan(id, mode) { var k = id + '|' + mode; if (WCV[k] && WSP[k]) return WCV[k]; var c = document.createElement('canvas'); F.toCanvas(wspr(id, mode), c); return (WCV[k] = c); }
  var FXB = null, FXF = null, FXBC = document.createElement('canvas'), FXFC = document.createElement('canvas');
  function put(g, b, cx, cy) { g.drawImage(b.c, b.x0, b.y0, b.w, b.h, R(cx - b.w / 2), R(cy - b.h / 2), b.w, b.h); }

  /* ---- pixel text: the font drawn at art size, cut to hard pixels, with an ink outline ---- */
  var PT = {};
  function ptext(str, size, col, dark) { var key = str + '|' + size + '|' + col + '|' + dark; if (PT[key]) return PT[key]; var t = document.createElement('canvas'), g = t.getContext('2d'); g.font = size + 'px "Jersey 25"'; var w = Math.ceil(g.measureText(str).width) + 6, h = Math.ceil(size * 1.1) + 6; t.width = w; t.height = h;
    g = t.getContext('2d'); g.font = size + 'px "Jersey 25"'; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(str, 3, 3); var s = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h), i, x, y, top = h, bot = 0;
    for (i = 0; i < w * h; i++) if (s[i * 4 + 3] > 120) { m[i] = 1; y = (i / w) | 0; if (y < top) top = y; if (y > bot) bot = y; }
    var o = document.createElement('canvas'); o.width = w; o.height = h; var og = o.getContext('2d');
    og.fillStyle = INK; for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (!m[i] && (m[i - 1] || m[i + 1] || m[i - w] || m[i + w] || m[i - w - 1] || m[i - w + 1] || m[i + w - 1] || m[i + w + 1])) og.fillRect(x, y, 1, 1); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (m[y * w + x]) { og.fillStyle = (dark && y > top + (bot - top) * 0.62) ? dark : col; og.fillRect(x, y, 1, 1); }
    return (PT[key] = { c: o, w: w, h: h, top: top, bot: bot }); }
  function ptc(g, str, size, col, dark, cx, cy) { var p = ptext(str, size, col, dark); g.drawImage(p.c, R(cx - p.w / 2), R(cy - (p.top + p.bot) / 2)); return p; }

  /* ---- small icons (art px) ---- */
  var BM = { gem: ['..#####..', '.#ooooo#.', '#oOOoooo#', '#oOooooo#', '.#ooooo#.', '..#ooo#..', '...#o#...', '....#....'], lock: ['..#####..', '.#o###o#.', '.#o#.#o#.', '#########', '#ooooooo#', '#ooo#ooo#', '#ooo#ooo#', '#ooooooo#', '#########'],
    ok: ['.......##', '......###', '##...###.', '###.###..', '.#####...', '..###....', '...#.....'] }, BC = { gem: { '#': '#3A0A2A', o: '#FF6AA8', O: '#FFD8E8' }, lock: { '#': '#0A1226', o: '#C9A030' }, lockg: { '#': '#0A1226', o: '#6E7CA8' }, ok: { '#': '#7CF08A' } };
  function icon(name, pal) { var b = BM[name], c = cv(b[0].length, b.length), g = c.getContext('2d'), p = BC[pal || name]; b.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (p[row[x]]) { g.fillStyle = p[row[x]]; g.fillRect(x, y, 1, 1); } }); return c; }
  function disc(g, cx, cy, r, col) { g.fillStyle = col; for (var dy = -r; dy <= r; dy++) { var w = R(Math.sqrt(r * r - dy * dy)); g.fillRect(cx - w, cy + dy, 2 * w, 1); } }

  /* ---- the captain's hand: where it is and how the weapon points, read from a probe blade (the m4 way, without booting the dojo) ---- */
  var GRIP = {}, me = null, probe = null;
  function grip(anim, tick) { var k = anim + '|' + tick; if (GRIP[k] !== undefined) return GRIP[k]; var res = null;
    try { var a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 200; a.height = b.height = 150; var ga = a.getContext('2d'), gb = b.getContext('2d');
      PEOPLE.draw(ga, probe, 100, 130, { size: 'stage', anim: anim, tick: tick, trail: '#FF00FF' }); PEOPLE.draw(gb, probe, 100, 130, { size: 'stage', anim: anim, tick: tick, trail: '#FF00FF', noWeapon: true });
      var Ad = ga.getImageData(0, 0, 200, 150).data, Bd = gb.getImageData(0, 0, 200, 150).data, pts = [], x, y, o;
      for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) { o = (y * 200 + x) * 4; if (Ad[o + 3] > 100 && !(Ad[o] === 255 && Ad[o + 1] === 0 && Ad[o + 2] === 255) && (Bd[o + 3] < 100 || Math.abs(Ad[o] - Bd[o]) + Math.abs(Ad[o + 1] - Bd[o + 1]) + Math.abs(Ad[o + 2] - Bd[o + 2]) > 30)) pts.push([x, y]); }
      if (pts.length > 12) { var cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length; var sxx = 0, syy = 0, sxy = 0; pts.forEach(function (p) { var u = p[0] - cx, v = p[1] - cy; sxx += u * u; syy += v * v; sxy += u * v; });
        var th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ex = Math.cos(th), ey = Math.sin(th), tmin = 1e9, tmax = -1e9; pts.forEach(function (p) { var t = (p[0] - cx) * ex + (p[1] - cy) * ey; tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); });
        var dlo = Math.hypot(cx + ex * tmin - 100, cy + ey * tmin - 99), dhi = Math.hypot(cx + ex * tmax - 100, cy + ey * tmax - 99); if (dhi < dlo) { ex = -ex; ey = -ey; var t0 = tmin; tmin = -tmax; tmax = -t0; }
        var best = tmin + 3, bn = 0; for (var t = tmin; t < tmin + 9; t += 1) { var n = 0; pts.forEach(function (p) { var tt = (p[0] - cx) * ex + (p[1] - cy) * ey; if (Math.abs(tt - t) < 0.75) n++; }); if (n > bn) { bn = n; best = t; } }
        res = { dx: cx + ex * (best - 1.5) - 100, dy: cy + ey * (best - 1.5) - 130, ang: (Math.atan2(ex, -ey) * 180 / Math.PI + 360) % 360 }; } } catch (e) { if (ERR.length < 6) ERR.push('grip ' + e.message); }
    return (GRIP[k] = res); }

  /* ---- state ---- */
  function owned(id) { return A.own[id] !== undefined; }
  /* 310-C: where a weapon not yet found drops. Weapons come only from fight chests, the boss's chest above all (DATA-CONTRACT 'from: boss'), and anything can drop from the
     start (his rule), so every one of them can come from the first boss you meet. */
  var DROP = 'SEA 1 BOSS';
  /* 316-P2: the plate under a weapon still to find says HOW OFTEN it drops, from the live chest tables (MODEL4.TYPES: each chest type's share and its climb):
     P(rarity) = sum over chest types of share x finalDist(climb)[rarity]; one named weapon = P / weapons of that rarity. No luck counted. And the chest where it is likeliest. */
  var DROPN = [], DROPBEST = []; (function () { try { for (var r = 0; r < 7; r++) { var p = 0, best = 0, bn = ''; M.TYPES.forEach(function (T) { var d = M.finalDist(T.haz)[r]; p += T.p * d; if (d > best + 1e-9) { best = d; bn = T.n; } });
      DROPN.push(Math.max(1, Math.round(POOL[r].length / p))); DROPBEST.push(bn); } } catch (e) { DROPN = []; } })();
  function dropText(id) { if (isC2(id)) return 'BOSS CHEST'; var n = DROPN[rarOf(id)]; if (!n) return DROP; return '1 IN ' + (n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : n) + ' CHESTS'; }
  function list() { return Object.keys(A.own).sort(function (a, b) { return power(b, A.own[b]) - power(a, A.own[a]) || rarOf(b) - rarOf(a); }); }
  function found(r) { return POOL[r].filter(owned).length; }
  function total() { if (liveGame()) return collection.length; var n = 0; POOL.forEach(function (row) { n += row.length; }); return n; }

  /* ---- the scene (art 270 x 160, shown at 2x) ---- */
  var SC, SG, lastKey = '';
  function scene(now) { var id = V.sel, has = owned(id), r = rarOf(id), RR = RAR[r], tick = Math.floor(now / 100), g = SG;
    var an = V.anim, tk; if (an !== 'idle') { tk = Math.floor((now - V.a0) / 100); if (tk >= PEOPLE.len(me, an)) { V.anim = an = 'idle'; } } if (an === 'idle') tk = tick % Math.max(1, PEOPLE.len(me, 'idle'));
    var ench = has && window.AR_FORGE ? AR_FORGE.enchOf(entry(id)) : null, ft = now / 1000;
    var bob = [0, 0, -1, -1, -1, 0, 0, 1, 1, 1][tick % 10], key = [id, has, has ? A.own[id] : -1, an, tk, bob, tick % 20 < 10 ? 0 : 1, A.eq, plusOf(id), ench ? ench.boss + ench.rank + '|' + Math.floor(now / 40) : '', C2N].join('|'); if (key === lastKey) return; lastKey = key;
    g.fillStyle = '#2A1E44'; g.fillRect(0, 0, 270, 160); ['sky', 'deck', 'us'].forEach(function (n) { if (IMG[n]) g.drawImage(IMG[n], 150, 96, 270, 160, 0, 0, 270, 160); });
    /* the light behind the weapon: three flat rings in the rarity colour */
    var wx = 142, wy = 70; g.globalAlpha = 0.22; disc(g, wx, wy, 60, RR.c); disc(g, wx, wy, 46, RR.c); g.globalAlpha = 0.3; disc(g, wx, wy, 32, RR.hi); g.globalAlpha = 1;
    if (has) { var ws = wspr(id, 'big'), ox = R(wx - ws.w / 2), oy = R(wy + bob - ws.h / 2);
      if (ench) { if (!FXB) { FXB = new F.Spr(270, 160); FXF = new F.Spr(270, 160); } FXB.clear(); FXF.clear(); var jx = AR_FORGE.sceneFx(FXB, ws, ox, oy, ft, ench, 'behind'); FXB.blit(ws, ox + jx, oy); AR_FORGE.sceneFx(FXF, ws, ox + jx, oy, ft, ench, 'front'); g.drawImage(F.toCanvas(FXB, FXBC).canvas, 0, 0); }
      else g.drawImage(wcan(id, 'big'), ox, oy); }
    else { var big = isC2(id) ? ghost(id, 'stand') : sil(fit(id, 84, 116, 3.4, 22.5), '#141C3C', '#3A4A86'); put(g, big, wx, wy + bob); ptc(g, '?', 44, '#9FB0DC', '#6E7CA8', wx, wy); }
    if (has && r >= 3) { var sp = [[-34, -40], [30, -22], [-26, 30], [38, 34], [6, -56]], ph = tick % 20; g.fillStyle = RR.hi; sp.forEach(function (p, i) { var q = (ph + i * 4) % 20; if (q < 6) { var s = q < 2 || q > 3 ? 1 : 2; g.fillRect(wx + p[0] - s, wy + p[1], 2 * s + 1, 1); g.fillRect(wx + p[0], wy + p[1] - s, 1, 2 * s + 1); } }); }
    /* the grade, as large as the weapon */
    var gx = 226, gy = 74; if (has) { var gi = A.own[id]; ptc(g, 'GRADE', 16, '#F4F8FF', null, gx, 14); ptc(g, GL[gi], 150, GCOL[gi], GDK[gi], gx, gy + 4); } else { ptc(g, 'GRADE', 16, '#9FB0DC', null, gx, 14); ptc(g, '?', 150, '#3A4A86', '#2A3870', gx, gy + 4); }
    /* the captain holds it (the weapon in his hand is the same drawing at the figure's own size) */
    var hx = 46, hy = 150, hid = has ? id : A.eq; g.fillStyle = '#3A2414'; g.fillRect(hx - 13, hy - 1, 26, 2); g.fillRect(hx - 9, hy + 1, 18, 1);
    try { PEOPLE.draw(g, me, hx, hy, { size: 'stage', anim: an, tick: tk, noWeapon: true, trail: '#FFE27A' }); var gr = grip(an, tk) || grip('idle', 0); if (gr && window.M4ART[hid] && window.M4ART[hid].big) { /* 316-P2: a GIANT weapon (anchor, mainmast, whale) is not drawn in his hand: at his size it covered him; the big one beside him is the one copy */ } else if (gr && window.M4ART[hid]) window.M4.drawW(g, window.M4ART[hid], hx + gr.dx, hy + gr.dy, gr.ang, 0, 0, false); else if (gr && isC2(hid)) { var hs = wspr(hid, 'rack'); g.drawImage(wcan(hid, 'rack'), R(hx + gr.dx - 6), R(hy + gr.dy - hs.h / 2)); }   /* the c2 picture turned 90 degrees: grip in the hand, blade forward */ } catch (e) { if (ERR.length < 6) ERR.push('hero ' + e.message); }
    if (has && ench && FXF) g.drawImage(F.toCanvas(FXF, FXFC).canvas, 0, 0);
  }
  function loop(now) { if (!host || !host.isConnected) return; if (window.__FT !== undefined) now = window.__FT; try { if (!V.film) scene(now); if (FORGE_ON && window.AR_FORGE) AR_FORGE.draw(); } catch (e) { if (ERR.length < 6) ERR.push('scene ' + e.message); } requestAnimationFrame(loop); }

  /* ---- build ---- */
  var D = {};
  /* Current saves hold one ID per boss weapon. Keep the old prize rows separate. */
  var collection = ['rustcut'].concat(C2K.map(function (k) { return 'c2_' + k; }));
  function liveGame() { return window.SHELL && SHELL.game; }
  function isArchiveSave() {
    return Object.keys(A.claimed).length || list().some(function (id) { return collection.indexOf(id) < 0; });
  }
  function ghost(id, pose) {
    var src = wcan(id, pose), c = cv(src.width + 2, src.height + 2);
    c.getContext('2d').drawImage(src, 1, 1);
    return sil({ c: c, x0: 1, y0: 1, w: src.width, h: src.height, k: id + pose }, '#0B1020', RAR[rarOf(id)].c);
  }
  function cabinet() {
    var wall = el('div', 'ar-cabinet', D.rows);
    collection.forEach(function (id) {
      var has = owned(id), r = RAR[rarOf(id)], grade = A.own[id], stars = starsOf(id);
      var cell = el('div', 'ar-trophy b' + (has ? ' found' : '') + (V.sel === id ? ' sel' : ''), wall);
      cell.dataset.id = 'collect_' + id;
      cell.style.setProperty('--rarity', r.c);
      el('div', 'ar-rank', cell, id === 'rustcut' ? 'STARTER' : r.n);
      var mount = el('div', 'ar-mount', cell);
      var pic = cv(78, 74), ctx = pic.getContext('2d');
      if (!has) put(ctx, ghost(id, 'hand'), 39, 37);
      else {
        var w = wcan(id, isC2(id) ? 'hand' : 'rack');
        ctx.drawImage(w, 39 - (w.width >> 1), 37 - (w.height >> 1));
      }
      mount.appendChild(pic);
      if (A.eq === id) el('div', 'ar-held', mount, 'IN HAND');
      if (stars) el('div', 'ar-stars', mount, '&#9733;' + stars);
      var stats = el('div', 'ar-stats', cell);
      if (has) {
        el('b', '', stats, GL[grade]).style.color = GCOL[grade];
        el('span', '', stats, fmt(power(id, grade)));
        if (plusOf(id)) el('i', '', stats, '+' + plusOf(id));
      } else stats.textContent = 'BOSS CHEST';
      cell.onclick = function () { pick(id); };
    });
  }
  function build() { host.innerHTML = ''; var root = el('div', 'ar', host), L = el('div', 'ar-l', root), Rr = el('div', 'ar-r', root); D.root = root;
    var sc = el('div', 'ar-scene b', L); sc.dataset.id = 'scene'; SC = cv(270, 160); sc.appendChild(SC); SG = SC.getContext('2d'); D.rar = el('div', 'ar-rar', sc); D.inhand = el('div', 'ar-inhand', sc, 'IN YOUR HAND');
    sc.onclick = function () { if (owned(V.sel)) { V.anim = 'victory'; V.a0 = performance.now(); say(nameOf(V.sel) + ': GRADE ' + GL[A.own[V.sel]]); } else say('NOT FOUND YET: IT DROPS FROM CHESTS'); };
    D.name = el('div', 'ar-name', L); D.pow = el('div', 'ar-pow', L); D.equip = el('div', 'ar-equip b', L); D.equip.dataset.id = 'equip'; D.equip.onclick = equip;
    D.rr = el('div', 'ar-rr', null);   /* 293: the reroll box now lives in the FORGE's GRADE tab (moved unchanged) */
    /* 293: THE FORGE: one button and three chips under EQUIP; each opens the forge on its tab */
    D.fbox = el('div', 'ar-fbox', L); D.fbtn = el('div', 'ar-fbtn b', D.fbox, 'FORGE'); D.fbtn.dataset.id = 'forge'; D.fbtn.onclick = function () { openForge(); };
    D.fchip = {}; [['up', 'UPGRADE'], ['en', 'ENCHANT'], ['gr', 'GRADE']].forEach(function (q) { var c = el('div', 'ar-fchip b', D.fbox); c.dataset.id = 'fchip_' + q[0]; c.onclick = function () { openForge(q[0]); }; D.fchip[q[0]] = { el: c, w: q[1] }; }); D.odds = el('div', 'ar-odds b', D.rr); D.odds.dataset.id = 'odds'; D.odds.onclick = function () { say('THE CHANCE OF EACH GRADE ON EVERY REROLL'); };
    D.roll = el('div', 'ar-roll b', D.rr); D.roll.dataset.id = 'reroll'; D.roll.onclick = reroll; D.lock = el('div', 'ar-lock b', D.rr); D.lock.dataset.id = 'lock'; D.lock.onclick = lockTap;
    var tabs = el('div', 'ar-tabs', Rr); D.tabMine = el('div', 'ar-tab b', tabs); D.tabMine.dataset.id = 'tab_mine'; D.tabMine.onclick = function () { setTab('mine'); }; D.tabAll = el('div', 'ar-tab b', tabs); D.tabAll.dataset.id = 'tab_all'; D.tabAll.onclick = function () { setTab('all'); };
    if (liveGame() && isArchiveSave()) {
      D.archive = el('div', 'ar-tab b', tabs, 'ARCHIVE');
      D.archive.dataset.id = 'archive';
      D.archive.onclick = function () { setTab('archive'); };
    } else {
      var sl = el('div', 'ar-slots', tabs); ['HAT', 'COAT', 'CHARM'].forEach(function (n) { var s = el('div', 'ar-slot b', sl, '<b>' + n + '</b>LATER'); s.insertBefore(icon('lock', 'lockg'), s.firstChild); s.dataset.id = 'slot_' + n.toLowerCase(); s.onclick = function () { say(n + ' SLOT: COMES LATER'); }; });
    }
    D.wall = el('div', 'ar-wall', Rr); D.fhost = el('div', 'ar-forge', Rr); D.fhost.style.display = 'none'; D.rows = el('div', 'ar-rows', D.wall);
    D.rail = el('div', 'ar-rail', D.wall); D.up = el('div', 'ar-arr b', D.rail, '&#9650;'); D.up.style.top = '0px'; D.up.dataset.id = 'up'; D.up.onclick = function () { scrollBy(-1); };
    D.dn = el('div', 'ar-arr b', D.rail, '&#9660;'); D.dn.style.bottom = '0px'; D.dn.dataset.id = 'down'; D.dn.onclick = function () { scrollBy(1); }; D.thumb = el('div', 'ar-thumb', D.rail);
    D.wall.addEventListener('wheel', function (e) { e.preventDefault(); scrollBy(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    if (window.AR_FORGE) AR_FORGE.mount(D.fhost, API);
    render(); }
  function board(par, id, w, h, kmax, shown) { var r = rarOf(id), RR = RAR[r], b = el('div', 'ar-board', par); b.style.background = shown ? RR.f[1] : '#1A1410'; b.style.borderColor = shown ? RR.f[3] : '#0A1226';
    if (isC2(id) && !shown) {
      var mask = cv(w, h);
      put(mask.getContext('2d'), ghost(id, 'rack'), w / 2, h / 2);
      b.appendChild(mask); return b;
    }
    if (isC2(id)) { var rs = wspr(id, 'rack'), rc = document.createElement('canvas'); F.toCanvas(rs, rc); rc.style.width = rs.w * 2 + 'px'; rc.style.height = rs.h * 2 + 'px'; rc.style.left = ((w - rs.w) >> 1) * 2 + 'px'; rc.style.top = ((h - rs.h) >> 1) * 2 + 'px'; rc.style.imageRendering = 'pixelated'; b.appendChild(rc); return b; }
    var c = cv(w, h), g = c.getContext('2d'), ic = fit(id, w - 6, h - 6, kmax, 45); if (shown) put(g, ic, w / 2, h / 2); else put(g, sil(ic, '#0C0A0C', RR.f[2]), w / 2, h / 2); c.style.left = '0px'; c.style.top = '0px'; b.appendChild(c); return b; }
  function render() { var id = V.sel, has = owned(id), r = rarOf(id), RR = RAR[r], gi = has ? A.own[id] : -1, isEq = id === A.eq;
    /* left */
    D.rar.textContent = RR.n; D.rar.style.background = RR.c; D.inhand.style.display = 'none';
    D.name.textContent = has ? nameOf(id) + (plusOf(id) ? ' +' + plusOf(id) : '') : '???'; D.name.style.color = has ? RR.c : '#9FB0DC';
    var p = has ? power(id, gi) : 0, ep = power(A.eq, A.own[A.eq]), d = p - ep, cmp;
    if (!has) cmp = '<span class="ar-cmp">GRADE F ' + fmt(power(id, 0)) + ' - GRADE S ' + fmt(power(id, 6)) + '</span>';
    else if (isEq) cmp = '<span class="ar-cmp eq">IN YOUR HAND</span>'; else cmp = '<span class="ar-cmp ' + (d >= 0 ? 'up' : 'dn') + '">' + (d >= 0 ? '&#9650; +' : '&#9660; -') + fmt(Math.abs(d)) + ' vs IN HAND (' + fmt(ep) + ')</span>';
    D.pow.innerHTML = '<i>POWER</i><b>' + (has ? fmt(p) : '?') + '</b>' + cmp;
    D.equip.className = 'ar-equip b' + (has && !isEq ? '' : ' off'); D.equip.textContent = !has ? 'FIND IT IN CHESTS' : isEq ? 'EQUIPPED' : 'EQUIP';
    var en = has && window.AR_FORGE ? AR_FORGE.enchOf(entry(id)) : null, eb = en ? FORGE_DATA.BOSSES.filter(function (q) { return q.id === en.boss; })[0] : null;
    D.fbox.className = 'ar-fbox' + (has ? '' : ' ar-dim'); D.fbtn.className = 'ar-fbtn b' + (FORGE_ON ? ' on' : '');
    D.fchip.up.el.innerHTML = '<u>UPGRADE</u><b>+' + plusOf(id) + '</b>'; D.fchip.en.el.innerHTML = eb ? '<u style="color:' + eb.col[0] + '">' + eb.ench + '</u><b style="color:' + eb.col[0] + '">' + ['', 'I', 'II', 'III'][en.rank] + '</b>' : '<u>ENCHANT</u><b>NONE</b>';
    D.fchip.gr.el.innerHTML = '<u>GRADE</u><b' + (has ? ' style="color:' + GCOL[gi] + '"' : '') + '>' + (has ? GL[gi] : '?') + '</b>';
    D.rr.className = 'ar-rr' + (has ? '' : ' ar-dim'); D.odds.innerHTML = GL.map(function (l, i) { return '<div' + (i === gi ? ' class="now"' : '') + '><b style="color:' + GCOL[i] + '">' + l + '</b>' + pct(GODDS[i]) + '</div>'; }).join('');
    var poor = PLAYER.gems < COST; D.roll.className = 'ar-roll b' + (poor ? ' poor' : ''); D.roll.innerHTML = (poor ? 'NEED' : 'REROLL GRADE') + ' '; D.roll.appendChild(icon('gem')); D.roll.appendChild(document.createTextNode(COST)); if (!poor && has) el('div', 'sh', D.roll);
    D.lock.className = 'ar-lock b' + (A.locks < 1 ? ' none' : V.lockOn ? ' on' : ''); D.lock.innerHTML = 'LOCK CHARM x' + A.locks + '<b>' + (A.locks < 1 ? 'GET MORE' : V.lockOn ? 'KEEPS GRADE: ON' : 'KEEPS GRADE: OFF') + '</b>'; D.lock.insertBefore(icon('lock'), D.lock.firstChild);
    /* right */
    D.tabMine.className = 'ar-tab b' + (V.tab === 'mine' ? ' on' : ''); D.tabMine.innerHTML = 'MY WEAPONS<u>' + list().length + '</u>'; D.tabAll.className = 'ar-tab b' + (V.tab === 'all' ? ' on' : ''); D.tabAll.innerHTML = 'COLLECTION<u>' + (liveGame() ? collection.filter(owned).length : list().filter(function (q) { return RARITY[q] !== undefined; }).length) + '/' + total() + '</u>';
    if (D.archive) D.archive.classList.toggle('on', V.tab === 'archive');
    D.rows.innerHTML = ''; var nrows;
    if (V.tab === 'mine') { var ls = list(), n = Math.max(15, Math.ceil(ls.length / 5) * 5), todo = (liveGame() ? collection : [].concat.apply([], POOL)).filter(function (q) { return !owned(q); }); nrows = n / 5;
      for (var ri = 0; ri < nrows; ri++) { var row = el('div', 'ar-row', D.rows); el('div', 'ar-shelf', row);
        for (var ci = 0; ci < 5; ci++) { (function (wid, i) { var c = el('div', 'ar-cell b', row); c.style.left = (4 + ci * 140) + 'px'; c.style.width = '140px';
          if (!wid) { var tw = todo[i - ls.length];   /* 310-C: an empty slot shows the next weapon still to find, as its own dark shape with "?" and where it drops (low rarity first) */
            if (tw) { c.className += ' ar-q ar-find'; board(c, tw, 66, 54, 2.0, false); el('div', 'ar-qm', c, '?'); el('div', 'ar-plate', c, '<b style="color:' + RAR[rarOf(tw)].c + '">?</b>' + dropText(tw)); c.dataset.id = 'find_' + tw; c.onclick = function () { pick(tw); if (isC2(tw)) return; say(RAR[rarOf(tw)].n + ': ABOUT ' + dropText(tw) + ' FROM BOSSES' + (DROPBEST[rarOf(tw)] && rarOf(tw) >= 2 ? '. LIKELIEST IN A ' + DROPBEST[rarOf(tw)] : '')); }; return; }
            c.className += ' ar-empty'; el('div', 'ar-board', c); el('div', 'ar-plate', c, 'EMPTY'); c.dataset.id = 'empty' + i; c.onclick = function () { say('NEW WEAPONS COME FROM CHESTS'); }; return; }
          board(c, wid, 66, 54, 2.0, true); var g2 = A.own[wid]; el('div', 'ar-plate', c, '<b style="color:' + GCOL[g2] + '">' + GL[g2] + '</b>' + fmt(power(wid, g2))); if (wid === A.eq) el('div', 'ar-tag', c, 'IN HAND'); if (plusOf(wid)) el('div', 'ar-plus', c, '+' + plusOf(wid));
          if (wid === V.sel) c.className += ' sel'; c.dataset.id = 'w_' + wid; c.onclick = function () { pick(wid); }; })(ls[ri * 5 + ci], ri * 5 + ci); } } }
    else if (liveGame() && V.tab === 'all') { cabinet(); nrows = 3; }
    else { nrows = 7; for (var k = 6; k >= 0; k--) { (function (rr) { var row = el('div', 'ar-row', D.rows), RQ = RAR[rr], f = found(rr), all = POOL[rr].length, done = f === all, got = !!A.claimed[rr]; el('div', 'ar-shelf', row);
        var lab = el('div', 'ar-lab', row, (RQ.n === 'LEGENDARY' ? 'LEGEND' : RQ.n === 'UNCOMMON' ? 'UNCOMM.' : RQ.n) + '<b>' + f + '/' + all + '</b>'); lab.style.background = RQ.c; lab.className += ' b'; lab.dataset.id = 'lab' + rr; lab.onclick = function () { say(done ? RQ.n + ' ROW: FINISHED' : 'FIND ' + (all - f) + ' MORE ' + RQ.n + ' TO OPEN THE CHEST'); };
        el('div', 'ar-labp', row, done ? 'FINISHED' : (all - f) + ' TO FIND');
        POOL[rr].forEach(function (wid, i) { var c = el('div', 'ar-cell b', row), hasw = owned(wid); c.style.left = (114 + i * 76) + 'px'; c.style.width = '76px'; board(c, wid, 34, 54, 1.35, hasw);
          if (hasw) el('div', 'ar-plate', c, '<b style="color:' + GCOL[A.own[wid]] + ';width:100%;border:0">' + GL[A.own[wid]] + '</b>'); 
          if (wid === V.sel) c.className += ' sel'; c.dataset.id = 'c_' + wid; c.onclick = function () { pick(wid); }; });
        var pz = el('div', 'ar-prize b', row), pc = cv(104, 100), pg = pc.getContext('2d'); try { window.CHEST4.draw(pg, PRIZE[rr][0], 52, 100, { open: got ? 1 : 0, rar: -1, heap: got ? 0 : -1 }); } catch (e) { if (ERR.length < 6) ERR.push('chest ' + e.message); }
        if (!done) { pg.globalCompositeOperation = 'source-atop'; pg.globalAlpha = 0.45; pg.fillStyle = '#0A0608'; pg.fillRect(0, 0, 104, 100); pg.globalAlpha = 1; pg.globalCompositeOperation = 'source-over'; }
        pz.appendChild(pc); var pb = el('div', 'ar-pbtn' + (got ? ' done' : done ? ' go' : ''), pz); if (got) pb.textContent = 'CLAIMED'; else { pb.appendChild(document.createTextNode(done ? 'CLAIM' : 'PRIZE')); pb.appendChild(icon('gem')); pb.appendChild(document.createTextNode(PRIZE[rr][1])); }
        pz.dataset.id = 'prize' + rr; pz.onclick = function () { claim(rr, pz); }; })(k); } }
    V.max = Math.max(0, nrows - 3); if (V.scroll > V.max) V.scroll = V.max; D.rows.style.transform = 'translateY(' + (-V.scroll * 172) + 'px)';
    D.rail.style.display = V.max ? 'block' : 'none'; rail(); lastKey = ''; if (FORGE_ON && window.AR_FORGE) AR_FORGE.paint(); }
  /* ---- 293: the forge panel over the rack ---- */
  var FORGE_ON = false, API = null;
  function openForge(t) { if (V.busy) return; if (!owned(V.sel)) { say('FIND THIS WEAPON FIRST: THE FORGE WORKS ON WEAPONS YOU OWN'); return; } FORGE_ON = true; D.fhost.style.display = 'block'; AR_FORGE.show(t); render(); }
  function closeForge() { FORGE_ON = false; if (window.AR_FORGE) AR_FORGE.hide(); render(); }
  API = { sel: function () { return V.sel; }, entry: function (id) { return entry(id); }, rarOf: rarOf, gradeIdx: function (id) { return A.own[id] || 0; }, commit: function () { commit(); }, render: function () { render(); }, say: say,
    wspr: wspr, ptc: ptc, icon: icon, busy: function () { return V.busy; }, closeForge: closeForge, gcol: function () { return GCOL; }, gdk: function () { return GDK; } };
  Object.defineProperty(API, 'rrBox', { get: function () { return D.rr; } });
  function rail() { var s = V.scroll, tr = 512 - 88, th = R(tr * 3 / (3 + (V.max || 0)) / 2) * 2; D.up.className = 'ar-arr b' + (s <= 0 ? ' off' : ''); D.dn.className = 'ar-arr b' + (s >= V.max ? ' off' : ''); D.thumb.style.height = th + 'px'; D.thumb.style.top = (44 + (V.max ? R((tr - th) * s / V.max / 2) * 2 : 0)) + 'px'; }

  /* ---- 289 DATA CONTRACT (fxkit/game/DATA-CONTRACT.md): the rack reads PLAYER.weapons, EQUIP writes PLAYER.equipped.weapon, the LOCK charms are PLAYER.items.lock,
     the collection chests stay in PLAYER.armory.claimed. The MOCK list is only the first-run seed. A = the page's working view { own: {id: grade index}, eq, locks, claimed };
     commit() writes it back after every change. ---- */
  function wEntry(id, gi, from) { return { id: id, name: nameOf(id), rarity: rarOf(id), grade: GL[gi], plus: 0, stars: 0, power: power(id, gi), from: from }; }
  function gradeOf(w) { var gi = GL.indexOf(w.grade); if (gi < 0 && typeof w.grade === 'number') gi = w.grade; return Math.max(0, Math.min(6, gi < 0 ? 0 : gi)); }
  function fromPlayer() { var P = window.PLAYER, old = P.armory && P.armory.own ? P.armory : null, own = {};   /* old = a save made before 289 */
    P.items = P.items || {};
    function scan() { own = {}; (Array.isArray(P.weapons) ? P.weapons : []).forEach(function (w) { if (w && known(w.id)) own[w.id] = gradeOf(w); }); return Object.keys(own).length; }
    if (!scan()) { var src = old ? old.own : MOCK_OWN; P.weapons = Object.keys(src).filter(function (id) { return rarOf(id) !== undefined; }).map(function (id) { return wEntry(id, src[id], 'start'); });
      if (P.items.lock === undefined) P.items.lock = old ? old.locks : MOCK_LOCKS; if (!P.equipped || !P.equipped.weapon) P.equipped = { weapon: old ? old.eq : MOCK_EQ }; scan(); }
    P.equipped = P.equipped || {}; var eq = P.equipped.weapon;
    if (own[eq] === undefined) eq = Object.keys(own).sort(function (a, b) { return power(b, own[b]) - power(a, own[a]); })[0];
    P.armory = { claimed: (P.armory && P.armory.claimed) || {} };
    return { own: own, eq: eq, locks: +P.items.lock || 0, claimed: P.armory.claimed }; }
  function commit() { var P = window.PLAYER, by = {}; P.weapons.forEach(function (w) { if (w) by[w.id] = w; });
    Object.keys(A.own).forEach(function (id) { var w = by[id]; if (!w) { w = wEntry(id, A.own[id], 'start'); P.weapons.push(w); } w.grade = GL[A.own[id]]; w.power = power(id, A.own[id]); if (w.rarity === undefined) w.rarity = rarOf(id); });
    P.equipped = P.equipped || {}; P.equipped.weapon = A.eq; P.items = P.items || {}; P.items.lock = A.locks; P.armory = P.armory || {}; P.armory.claimed = A.claimed;
    try { P.changed('weapons'); } catch (e) { } }

  /* ---- actions ---- */
  function pick(id) { if (V.busy) return; V.sel = id; if (owned(id)) { V.anim = 'idle'; } render(); }
  function setTab(t) { if (V.busy) return; V.tab = t; V.scroll = 0; if (t === 'archive' || (t === 'all' && !liveGame())) { var r = rarOf(V.sel); V.scroll = Math.max(0, Math.min(4, 6 - r - 1)); } render(); }
  function scrollBy(d) { var s = Math.max(0, Math.min(V.max || 0, V.scroll + d)); if (s !== V.scroll) { V.scroll = s; D.rows.style.transform = 'translateY(' + (-s * 172) + 'px)'; rail(); } }
  function equip() { var id = V.sel; if (V.busy) return; if (!owned(id)) { say('IT DROPS FROM CHESTS: WIN FIGHTS'); return; } if (id === A.eq) { say('ALREADY IN YOUR HAND'); return; } A.eq = id; commit(); V.anim = 'victory'; V.a0 = performance.now(); say(nameOf(id) + ' EQUIPPED'); render(); }
  function lockTap() { if (V.busy) return; if (!owned(V.sel)) { say('FIND THIS WEAPON FIRST'); return; } if (A.locks < 1) { say('LOCK CHARMS: THE STORE, OR A RARE DROP'); return; } V.lockOn = !V.lockOn; say(V.lockOn ? 'LOCK ON: A WORSE ROLL KEEPS YOUR GRADE' : 'LOCK OFF: THE NEW GRADE ALWAYS REPLACES'); render(); }
  function claim(rr, pz) { if (V.busy) return; var f = found(rr), all = POOL[rr].length; if (A.claimed[rr]) { say('ALREADY CLAIMED'); return; } if (f < all) { say('FIND ' + (all - f) + ' MORE ' + RAR[rr].n + ' TO OPEN THIS CHEST'); return; }
    A.claimed[rr] = true; commit(); var n = PRIZE[rr][1], b = pz.getBoundingClientRect(), s = stageEl.getBoundingClientRect(), k = s.width / 1280, x = (b.left + b.width / 2 - s.left) / k, y = (b.top + b.height / 2 - s.top) / k;
    if (shellOn && SHELL.coins) { try { SHELL.coins(x, y, n, 'gems', { n: Math.min(12, n) }); } catch (e) { PLAYER.gems += n; PLAYER.changed('gems'); } } else { PLAYER.gems += n; PLAYER.changed('gems'); }
    say('+' + n + ' GEMS'); render(); setTimeout(render, 1600); }
  function rollGrade() { if (V.force !== null) { var f = V.force; V.force = null; return f; } var x = Math.random(), acc = 0; for (var i = 0; i < 7; i++) { acc += GODDS[i]; if (x < acc) return i; } return 6; }

  /* THE TIDE plays the film with the stand-in sprite of the rarity; this gives it the real weapon instead (a runtime wrap of variant 1, no file is touched) */
  function tideWp(id) { try { var hs0 = isC2(id) ? wspr(id, 'hand') : null, b = hs0 ? { c: wcan(id, 'hand'), x0: 0, y0: 0, w: hs0.w, h: hs0.h } : fit(id, 36, 62, 2.2, 0), w = b.w + 2, h = b.h + 2, c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.drawImage(b.c, b.x0, b.y0, b.w, b.h, 1, 1, b.w, b.h);
      var px = g.getImageData(0, 0, w, h), n = w * h, ord = new Uint8Array(n), lum = new Uint8Array(n), lo = 255, hi = 0, i, y, top = 1, bot = h - 2;
      for (i = 0; i < n; i++) { if (px.data[i * 4 + 3] === 0) continue; var l = R(0.3 * px.data[i * 4] + 0.59 * px.data[i * 4 + 1] + 0.11 * px.data[i * 4 + 2]); lum[i] = l; y = (i / w) | 0; if (l > 34) { ord[i] = Math.max(1, Math.min(255, R(255 * (bot - y) / Math.max(1, bot - top)))); if (l < lo) lo = l; if (l > hi) hi = l; } }
      return { r: rarOf(id), w: w, h: h, px: px, ord: ord, lum: lum, lo: lo, hi: Math.max(hi, lo + 1), norm: c, cache: {}, px0: w / 2, py0: h - 5, top: top, bot: bot, blade0: 0.22 }; } catch (e) { if (ERR.length < 6) ERR.push('tideWp ' + e.message); return null; } }
  function hookTide() { var TP = window.TEMPER; if (!TP || !TP.variants || !TP.variants[1] || TP.variants[1].__ar) return; var v1 = TP.variants[1], f = function (C, U) { if (V.wp) { try { var keep = C.wp; C.wp = V.wp; return v1(C, U); } catch (e) { C.wp = keep; if (ERR.length < 6) ERR.push('tide wp ' + e.message); } } return v1(C, U); }; f.__ar = 1; TP.variants[1] = f; }

  function reroll() { var id = V.sel; if (V.busy) return; if (!owned(id)) { say('FIND THIS WEAPON FIRST'); return; }
    if (PLAYER.gems < COST) { say('NOT ENOUGH GEMS'); if (shellOn && SHELL.go) { try { setTimeout(function () { SHELL.go((SHELL.pages || []).some(function (q) { return q.id === 'premium'; }) ? 'premium' : 'shop'); }, 500); } catch (e) { } } return; }
    PLAYER.gems -= COST; PLAYER.changed('gems'); try { if (window.SHELL && SHELL.refresh) SHELL.refresh(); } catch (e) { }
    var old = A.own[id], ng = rollGrade(), kept = V.lockOn && A.locks > 0 && ng < old; if (kept) A.locks--; else A.own[id] = ng; commit(); V.busy = true;
    var res = { id: id, old: old, rolled: ng, now: A.own[id], kept: kept }, film = el('div', 'ar-film', stageEl), done = false, h = null; V.film = film; V.result = null;
    function end(skipped) { if (done) return; done = true; try { if (h) h.stop(); } catch (e) { } if (skipped === true && h && h.canvas) h.canvas.style.visibility = 'hidden'; result(film, res); }
    if (T.fast || !window.TIDE) { end(); return; }
    var skip = el('div', 'ar-skip', film, 'SKIP'); skip.dataset.id = 'skip'; skip.onclick = function () { end(true); }; setTimeout(function () { if (!done) skip.style.display = 'block'; }, 1000);
    V.wp = tideWp(id); try { window.TIDE.preload(function () { hookTide(); if (done) return; h = window.TIDE.play(film, { rarity: rarOf(id), grade: ng, power: power(id, ng), name: nameOf(id), seed: (Date.now() % 9973) + 1 }, function () { setTimeout(end, 200); }); if (h.canvas) film.insertBefore(h.canvas, skip); }); } catch (e) { ERR.push('tide ' + e.message); end(); }
    setTimeout(function () { if (!done && (!h || !h.dur)) end(true); }, 9000); }
  function result(film, res) { var id = res.id, c = el('div', 'ar-res', film), up = res.rolled > res.old, same = res.rolled === res.old, p0 = power(id, res.old), p1 = power(id, res.now); V.result = res; var sk = film.querySelector('.ar-skip'); if (sk) sk.style.display = 'none';
    var h1 = el('h1', '', c, res.kept ? 'LOCK CHARM KEPT YOUR ' + GL[res.old] : up ? 'BETTER!' : same ? 'SAME GRADE' : 'WORSE'); h1.style.color = res.kept ? '#FFE27A' : up ? '#7CF08A' : same ? '#F4F8FF' : '#FF6A7E';
    var gr = el('div', 'gr', c), gc = cv(296, 75), g = gc.getContext('2d'); gr.appendChild(gc);
    ptc(g, GL[res.old], 84, GCOL[res.old], GDK[res.old], 82, 38); ptc(g, '>', 60, '#F4F8FF', '#9FB0DC', 148, 38); ptc(g, GL[res.rolled], 84, GCOL[res.rolled], GDK[res.rolled], 214, 38);
    if (res.kept) { g.fillStyle = '#FF6A7E'; for (var i = -22; i <= 22; i++) g.fillRect(214 + i - 1, 38 + i, 4, 2); }
    el('div', 'pw', c, 'POWER <b>' + fmt(p0) + '</b> &gt; <b>' + fmt(p1) + '</b> ' + (p1 > p0 ? '<span class="up">&#9650; +' + fmt(p1 - p0) + '</span>' : p1 < p0 ? '<span class="dn">&#9660; -' + fmt(p0 - p1) + '</span>' : ''));
    el('div', 'ln', c, res.kept ? 'ROLLED ' + GL[res.rolled] + ': 1 CHARM USED, ' + A.locks + ' LEFT' : nameOf(id) + ' IS NOW GRADE ' + GL[res.now]);
    var ok = el('div', 'ar-ok', c, 'OK'); ok.dataset.id = 'res_ok'; ok.onclick = function () { close(film); };
    var poor = PLAYER.gems < COST, ag = el('div', 'ar-again' + (poor ? ' poor' : ''), c, poor ? 'NO GEMS LEFT' : 'AGAIN '); if (!poor) { var gi = icon('gem'); gi.className = 'g'; ag.appendChild(gi); ag.appendChild(document.createTextNode(COST)); }
    ag.dataset.id = 'res_again'; ag.onclick = function () { close(film); if (!poor) reroll(); else say('NOT ENOUGH GEMS'); }; }
  function close(film) { if (film && film.parentNode) film.parentNode.removeChild(film); V.film = null; V.result = null; V.busy = false; V.wp = null; if (!owned(V.sel)) V.sel = A.eq; V.anim = 'victory'; V.a0 = performance.now(); render(); }

  function open(st, opts) { opts = opts || {}; stageEl = st; host = st;
    if (window.SHELL && SHELL.mount && !opts.noshell) { try { var pid = (SHELL.pages || []).some(function (q) { return q.id === 'armory'; }) ? 'armory' : 'gear'; SHELL.routes[pid] = SHELL.routes[pid] || '../armory/index.html'; SHELL.mount({ page: pid, stage: st, fit: true, body: true, persist: !opts.fresh, title: 'ARMORY' }); host = SHELL.body; shellOn = true; } catch (e) { ERR.push('shell ' + e.message); } }
    if (!shellOn) { host = el('div', '', st); host.style.cssText = 'position:absolute;left:0;top:60px;width:1280px;height:584px;overflow:hidden'; st.style.background = '#05070F'; }
    if (opts.gems !== undefined && opts.gems !== null && opts.gems !== '') { PLAYER.gems = +opts.gems; PLAYER.changed('gems'); }
    A = fromPlayer(); seed293(); if (opts.locks !== undefined && opts.locks !== null && opts.locks !== '') A.locks = +opts.locks; commit();
    V.sel = opts.sel && known(opts.sel) ? opts.sel : A.eq;   /* the big panel opens on the weapon in hand (PLAYER.equipped.weapon, c2_ ids too) */ V.tab = opts.tab === 'all' ? 'all' : 'mine'; V.lockOn = A.locks > 0;
    me = PEOPLE.avatar(); try { var I = window.RIG && window.RIG.ITEMS; if (I && !I.m4probe) I.m4probe = { id: 'm4probe', slot: 'weapon', sh: 'cutlass', name: 'probe', r: 'common', k: 'blade', len: 34, w: 1, guard: 'cross', gl: 2, m: 'iron', g: 'iron' };
      var gear = {}, pg = PLAYER.gear || {}; for (var q in pg) gear[q] = pg[q]; gear.weapon = 'm4probe'; probe = PEOPLE.avatar(PLAYER.look || null, gear); } catch (e) { ERR.push('probe ' + e.message); probe = me; }
    ['sky', 'deck', 'us'].forEach(function (n) { var i = new Image(); i.onload = function () { IMG[n] = i; lastKey = ''; }; i.src = here + '../fight/lab/reveal4v2/deck-' + n + '.png'; });
    C2K.forEach(function (k) { var i = new Image(); i.onload = function () { C2IMG[k] = i; C2N++; WSP = {}; WCV = {}; lastKey = ''; if (D.root) render(); }; i.onerror = function () { ERR.push('missing c2 ' + k); }; i.src = here + '../fight/lab/slice2/chest2/weapons/' + k + '.png'; });
    if (window.AR_FORGE) AR_FORGE.setFast(T.fast);
    build(); if (V.tab === 'all') setTab('all'); requestAnimationFrame(loop);
    if (window.PLAYER && PLAYER.on) PLAYER.on(function (w) { if (w === 'gems' && !V.busy && D.root && D.root.isConnected) render(); });
    if (window.TIDE) { try { window.TIDE.preload(hookTide); } catch (e) { } }
    window.addEventListener('keydown', function (e) { if (V.film) { if (e.key === 'Escape' || e.key === 'Enter') { var o = V.film.querySelector('.ar-ok'); if (o) o.click(); } return; } if (e.key === 'ArrowDown') scrollBy(1); if (e.key === 'ArrowUp') scrollBy(-1); }); }

  /* 293 TEST SEED (forge-data.js FORGE_DATA.SEED): once, when items.forge293 is missing. The integrator removes it for the real game. */
  var C2N = 0;
  function seed293() { var P = window.PLAYER, FD = window.FORGE_DATA; if (!FD) return; if (!(window.SHELL && SHELL.dev) && !/[?&]forgeseed=1(&|$)/.test(location.search)) return;   /* only ?dev=1 or ?forgeseed=1: a NEW GAME keeps 0 doubloons */ P.items = P.items || {}; var it = P.items; if (it.forge293) return;
    Object.keys(FD.SEED).forEach(function (k) { if (k === 'doubloons') P.doubloons = (+P.doubloons || 0) + FD.SEED[k]; else it[k] = (+it[k] || 0) + FD.SEED[k]; }); it.forge293 = 1; try { P.changed('items'); } catch (e) { } }
  window.PAGE_ARMORY = { open: open, test: T };
  T.state = function () { var id = V.sel, has = A.own[id] !== undefined; return { tab: V.tab, sel: id, name: nameOf(id), has: has, grade: has ? GL[A.own[id]] : null, power: has ? power(id, A.own[id]) : null, eq: A.eq, eqPower: power(A.eq, A.own[A.eq]), gems: PLAYER.gems, locks: A.locks, lockOn: V.lockOn, scroll: V.scroll, max: V.max,
    owned: list().length, total: total(), claimed: Object.keys(A.claimed).length, film: !!V.film, result: V.result, said: V.said, anim: V.anim, busy: V.busy, cost: COST, odds: GODDS.slice(), plus: plusOf(id), c2: isC2(id), c2ready: C2N, forgeOn: FORGE_ON, rack: list(), forge: window.AR_FORGE ? AR_FORGE.state() : null, errors: ERR.concat((window.AR_FORGE && AR_FORGE.state().errors) || [], (window.PEOPLE && PEOPLE.errors) || []) }; };
  T.rects = function () { var o = {}, s = (V.film || D.root).querySelectorAll('[data-id]'), wall = D.wall.getBoundingClientRect(); for (var i = 0; i < s.length; i++) { var b = s[i].getBoundingClientRect(); if (!b.width || getComputedStyle(s[i]).display === 'none') continue; var cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      if (D.rows.contains(s[i]) && (cy < wall.top || cy > wall.bottom)) continue; o[s[i].dataset.id] = [cx, cy]; } return o; };
  T.force = function (g) { V.force = g; }; T.set = function (o) { if (o.sel) V.sel = o.sel; if (o.tab) V.tab = o.tab; if (o.gems !== undefined) { PLAYER.gems = o.gems; PLAYER.changed('gems'); } if (o.locks !== undefined) A.locks = o.locks; if (o.lockOn !== undefined) V.lockOn = o.lockOn; if (o.grade !== undefined) A.own[V.sel] = o.grade; commit(); render(); };
})();
