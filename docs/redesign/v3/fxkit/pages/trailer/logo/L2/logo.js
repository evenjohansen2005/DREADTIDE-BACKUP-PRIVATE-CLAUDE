// DREADTIDE logo, direction 2: THE KRAKEN. Code-drawn pixel art, no fonts at runtime.
// Every pixel is computed into an art-resolution buffer, then scaled by a whole factor (nearest neighbour).
// API: LOGO.setup({vertical, alpha}) -> {AW,AH,S}; LOGO.draw(tMs) draws one frame into LOGO.canvas.
(function () {
  'use strict';
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  // ---------- palette (two lights: TEAL family on the letters, CRIMSON on the kraken; the rest is dark) ----------
  const P = {
    ink: hex('#04050C'),          // outline
    ext0: hex('#0C5560'), ext1: hex('#083C48'), ext2: hex('#062833'), // extrusion (depth)
    foam: hex('#E8FFF9'), t1: hex('#9AF7EC'), t2: hex('#3FE3D4'), teal: hex('#19D3C5'),
    t3: hex('#0F9E98'), t4: hex('#0B6F72'), t5: hex('#08474F'),
    crim: hex('#FF2E63'), crimL: hex('#FF8AA6'), crimD: hex('#A8123F'), crimDD: hex('#5A0A24'),
    fl0: hex('#1E0A24'), fl1: hex('#3C1240'), fl2: hex('#64205E'), fl3: hex('#922E78'), fl4: hex('#C24A92'),
    suck: hex('#FF8AA6'), suckIn: hex('#3C1240'),
    bg0: hex('#03040A'), bg1: hex('#050814'), bg2: hex('#070C1E'), bg3: hex('#0A1128'), bg4: hex('#0B1026'),
    w0: hex('#02030A'), w1: hex('#050A1A'), w2: hex('#0A1630'), wLine: hex('#1B3A5C'),
  };

  // ---------- glyphs: hand-drawn polygons on a 12-unit-tall grid (Jersey 25's blocky skeleton, made heavy) ----------
  const G = {
    D: { w: 10, p: [[[0, 0], [7, 0], [10, 3], [10, 9], [7, 12], [0, 12]], [[3.6, 3.3], [5.9, 3.3], [6.4, 3.8], [6.4, 8.2], [5.9, 8.7], [3.6, 8.7]]] },
    R: { w: 10, p: [[[0, 0], [7.6, 0], [10, 2.4], [10, 5.1], [8.9, 6.1], [10, 7.2], [10, 12], [6.5, 12], [6.5, 8.6], [3.6, 8.6], [3.6, 12], [0, 12]], [[3.6, 3.1], [6.4, 3.1], [6.4, 5.5], [3.6, 5.5]]] },
    E: { w: 9.2, p: [[[0, 0], [9.2, 0], [9.2, 3.1], [3.6, 3.1], [3.6, 4.6], [7.8, 4.6], [7.8, 7.4], [3.6, 7.4], [3.6, 8.9], [9.2, 8.9], [9.2, 12], [0, 12]]] },
    A: { w: 10, p: [[[0, 3], [3, 0], [7, 0], [10, 3], [10, 12], [6.5, 12], [6.5, 9.2], [3.5, 9.2], [3.5, 12], [0, 12]], [[3.5, 3.4], [6.5, 3.4], [6.5, 6.1], [3.5, 6.1]]] },
    T: { w: 10, p: [[[0, 0], [10, 0], [10, 3.3], [6.8, 3.3], [6.8, 12], [3.2, 12], [3.2, 3.3], [0, 3.3]]] },
    I: { w: 7, p: [[[0, 0], [7, 0], [7, 3], [5.3, 3], [5.3, 9], [7, 9], [7, 12], [0, 12], [0, 9], [1.7, 9], [1.7, 3], [0, 3]]] },
  };
  function inPoly(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  // Build one word sprite: face mask, extrusion, outline, shading. Returns an RGBA-ish sprite with per-pixel kind.
  // kind: 0 empty, 1 outline, 2 extrusion, 3 face
  function buildWord(text, u, opt) {
    const gap = opt.gap, OT = opt.ot, EX = opt.ex, arcA = opt.arc;
    const H = Math.round(12 * u);
    const letters = [];
    let x = 0;
    for (const ch of text) { const g = G[ch]; const w = Math.round(g.w * u); letters.push({ ch, x, w }); x += w + Math.round(gap * u); }
    const textW = x - Math.round(gap * u);
    const M = OT + 1, MA = Math.abs(arcA) + 1;
    const w = textW + 2 * M, h = H + EX + 2 * M + 2 * MA;
    const ox = M, oy = M + MA;
    const kind = new Uint8Array(w * h), col = new Array(w * h);
    const face = new Uint8Array(w * h), lid = new Int16Array(w * h).fill(-1);
    // arc: column offset (positive = down)
    const arcOff = cx => { const f = (cx - textW / 2) / (textW / 2); return Math.round(-arcA * (1 - f * f)); };
    letters.forEach((L, li) => {
      const g = G[L.ch];
      for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < L.w; xx++) {
        const ux = (xx + 0.5) / L.w * g.w, uy = (yy + 0.5) / H * 12;
        let inside = false; for (const poly of g.p) if (inPoly(ux, uy, poly)) inside = !inside;
        if (!inside) continue;
        const X = ox + L.x + xx, Y = oy + yy + arcOff(L.x + xx);
        face[Y * w + X] = 1; lid[Y * w + X] = li;
      }
      L.box = { x: ox + L.x, y: oy + arcOff(L.x + L.w / 2), w: L.w, h: H };
    });
    // extrusion: face shifted down 1..EX
    const solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (face[i]) {
      const X = i % w, Y = (i / w) | 0;
      for (let k = 0; k <= EX; k++) if (Y + k < h) solid[(Y + k) * w + X] = Math.max(solid[(Y + k) * w + X], k === 0 ? 2 : 1);
    }
    // outline: dilate solid by OT (square-ish, corners cut once for a chunky round)
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
      const i = Y * w + X;
      if (face[i]) { kind[i] = 3; continue; }
      if (solid[i]) { kind[i] = 2; continue; }
      let hit = false;
      for (let dy = -OT; dy <= OT && !hit; dy++) for (let dx = -OT; dx <= OT; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > OT + (OT > 2 ? 1 : 0)) continue;
        const xx = X + dx, yy = Y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        if (solid[yy * w + xx]) { hit = true; break; }
      }
      if (hit) kind[i] = 1;
    }
    // shading
    const F = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && face[Y * w + X];
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
      const i = Y * w + X, k = kind[i];
      if (k === 1) col[i] = P.ink;
      else if (k === 2) {
        // depth: how far below the face
        let d = 0; while (d < EX + 1 && !F(X, Y - d)) d++;
        col[i] = d <= 1 ? P.ext0 : d < EX ? P.ext1 : P.ext2;
        if (!F(X - 1, Y) && !(kind[Y * w + X - 1] === 2)) col[i] = P.ext1;
      } else if (k === 3) {
        const L = letters[lid[i]]; const ry = (Y - L.box.y - (arcOff(X - ox) - arcOff(L.x + L.w / 2))) / H;
        let c;
        if (ry < 0.10) c = P.foam; else if (ry < 0.28) c = P.t1; else if (ry < 0.50) c = P.t2;
        else if (ry < 0.53) c = P.t4; else if (ry < 0.75) c = P.teal; else c = P.t3;
        // bevel
        const up = F(X, Y - 1), dn = F(X, Y + 1), lf = F(X - 1, Y), rt = F(X + 1, Y);
        const up2 = F(X, Y - 2), dn2 = F(X, Y + 2), rt2 = F(X + 2, Y);
        if (!up) c = P.foam; else if (!lf) c = ry < 0.5 ? P.foam : P.t1;
        else if (!dn) c = P.t5; else if (!dn2) c = P.t4;
        else if (!rt) c = ry < 0.5 ? P.t3 : P.t4; else if (!rt2 && u > 3) c = ry < 0.5 ? P.t2 : P.t3;
        else if (!up2 && u > 3) c = P.foam;
        col[i] = c;
      }
    }
    return { w, h, kind, col, face, letters, ox, oy, H, textW, u };
  }

  // ---------- art buffer ----------
  let AW, AH, S, VERT, ALPHA, buf, cv, ctx, art, actx, img, L;
  function put(x, y, c, a) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= AW || y >= AH) return;
    const i = (y * AW + x) * 4;
    if (a === undefined || a >= 1) { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; return; }
    if (buf[i + 3] === 0) { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = Math.round(a * 255); return; }
    buf[i] += (c[0] - buf[i]) * a; buf[i + 1] += (c[1] - buf[i + 1]) * a; buf[i + 2] += (c[2] - buf[i + 2]) * a;
    buf[i + 3] = Math.max(buf[i + 3], Math.round(a * 255));
  }
  // deterministic hash noise
  const hsh = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = { out3: t => 1 - Math.pow(1 - t, 3), inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out5: t => 1 - Math.pow(1 - t, 5) };
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

  function setup(o) {
    VERT = !!o.vertical; ALPHA = !!o.alpha;
    AW = VERT ? 270 : 320; AH = VERT ? 480 : 180; S = 4;
    cv = o.canvas; cv.width = AW * S; cv.height = AH * S; ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    art = document.createElement('canvas'); art.width = AW; art.height = AH; actx = art.getContext('2d');
    img = actx.createImageData(AW, AH); buf = img.data;
    L = layout();
    return { AW, AH, S };
  }

  // ---------- layout ----------
  function layout() {
    const lay = {};
    if (!VERT) {
      const u = 2.5, opt = { gap: 1.0, ot: 3, ex: 4, arc: 3 };
      const a = buildWord('DREAD', u, opt), b = buildWord('TIDE', u, { ...opt, arc: 2 });
      const eyeGap = 40;
      const total = a.textW + eyeGap + b.textW;
      const x0 = Math.round((AW - total) / 2);
      const cy = 70;
      lay.words = [
        { sp: a, x: x0 - a.ox, y: cy - a.oy - Math.round(a.H / 2), tug: 1 },
        { sp: b, x: x0 + a.textW + eyeGap - b.ox, y: cy - b.oy - Math.round(b.H / 2), tug: 0.45 },
      ];
      lay.eye = { x: x0 + a.textW + eyeGap / 2, y: cy - 1, w: 30, h: 17 };
      lay.WY = 122; lay.u = u;
    } else {
      const u = 4.3, opt = { gap: 0.95, ot: 4, ex: 7, arc: 5 };
      const a = buildWord('DREAD', u, opt), b = buildWord('TIDE', u, { ...opt, arc: -5 });
      const ax = Math.round((AW - a.textW) / 2) + 6, bx = Math.round((AW - b.textW) / 2) + 6;
      const top = 150;
      lay.words = [
        { sp: a, x: ax - a.ox, y: top - a.oy, tug: 1 },
        { sp: b, x: bx - b.ox, y: top + a.H + 46 - b.oy, tug: 0 },
      ];
      lay.eye = { x: Math.round(AW / 2) + 3, y: top + a.H + 23 - 2, w: 64, h: 30 };
      lay.WY = 352; lay.u = u;
    }
    return lay;
  }

  // ---------- tentacle ----------
  // path relative to the first D's box: [fx, fy, r (fraction of H), front]
  const TPATH = [
    [-0.30, 4.6, 0.30, 1], [-0.46, 2.8, 0.27, 1], [-0.54, 1.7, 0.23, 1], [-0.42, 1.10, 0.18, 1],
    [-0.16, 0.86, 0.125, 1], [0.16, 0.70, 0.105, 1], [0.46, 0.56, 0.10, 0], [0.54, 0.30, 0.10, 0],
    [0.48, 0.02, 0.10, 0], [0.38, -0.26, 0.10, 1], [0.12, -0.44, 0.09, 1], [-0.16, -0.42, 0.08, 1],
    [-0.36, -0.26, 0.068, 1], [-0.40, -0.06, 0.056, 1], [-0.28, 0.02, 0.045, 1], [-0.18, -0.06, 0.036, 1], [-0.22, -0.16, 0.028, 1],
  ];
  function catmull(p0, p1, p2, p3, t) {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }
  function tentSamples(box, t) {
    const pts = TPATH.map((p, i) => {
      const sway = i > 10 ? Math.sin(t / 700 + i * 0.9) * 0.03 * (i - 10) : 0;
      return [box.x + (p[0] + sway) * box.w, box.y + (p[1] + sway * 0.6) * box.h, p[2] * box.h * (VERT ? 1.4 : 1.4), p[3]];
    });
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      const len = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const n = Math.max(2, Math.ceil(len * 2));
      for (let k = 0; k < n; k++) {
        const s = k / n;
        out.push({ x: catmull(a[0], b[0], c[0], d[0], s), y: catmull(a[1], b[1], c[1], d[1], s), r: b[2] + (c[2] - b[2]) * s, f: s < 0.5 ? b[3] : c[3] });
      }
    }
    for (let i = 0; i < out.length; i++) {
      const p = out[Math.max(0, i - 1)], q = out[Math.min(out.length - 1, i + 1)];
      let tx = q.x - p.x, ty = q.y - p.y; const l = Math.hypot(tx, ty) || 1; out[i].tx = tx / l; out[i].ty = ty / l; out[i].i = i;
    }
    return out;
  }
  // draw runs of samples with front flag == wantFront; each run gets its own outline (so crossings separate)
  function drawTentacle(samples, wantFront, eye, clipY) {
    const runs = []; let cur = null;
    for (const s of samples) { if (s.f === wantFront) { if (!cur) { cur = []; runs.push(cur); } cur.push(s); } else cur = null; }
    const OT = VERT ? 2 : 2;
    for (const run of runs) {
      const own = new Map();
      for (const s of run) {
        const R = s.r + 0.5;
        for (let y = Math.floor(s.y - R); y <= Math.ceil(s.y + R); y++) for (let x = Math.floor(s.x - R); x <= Math.ceil(s.x + R); x++) {
          const dx = x + 0.5 - s.x, dy = y + 0.5 - s.y; if (dx * dx + dy * dy > s.r * s.r) continue;
          if (y >= clipY || x < 0 || y < 0 || x >= AW || y >= AH) continue;
          own.set(y * AW + x, [s, dx / s.r, dy / s.r]);
        }
      }
      // outline
      for (const key of own.keys()) {
        const x = key % AW, y = (key / AW) | 0;
        for (let dy = -OT; dy <= OT; dy++) for (let dx = -OT; dx <= OT; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > OT + 1) continue;
          const k2 = (y + dy) * AW + x + dx; if (y + dy >= clipY) continue;
          if (!own.has(k2)) put(x + dx, y + dy, P.ink);
        }
      }
      // fill + shading
      const ex = eye.x, ey = eye.y;
      for (const [key, [s, nx, ny]] of own) {
        const x = key % AW, y = (key / AW) | 0;
        const L = -0.45 * nx - 0.85 * ny; // light from top-left
        let c = L > 0.62 ? P.fl4 : L > 0.22 ? P.fl3 : L > -0.25 ? P.fl2 : L > -0.65 ? P.fl1 : P.fl0;
        const nl = Math.hypot(nx, ny);
        // crimson rim light from the eye
        let vx = ex - x, vy = ey - y; const vl = Math.hypot(vx, vy) || 1;
        const rim = (nx * vx + ny * vy) / vl;
        if (nl > 0.72 && rim > 0.55 && vl < (VERT ? 150 : 70)) c = rim > 0.8 ? P.crim : P.crimD;
        put(x, y, c);
      }
      // suckers on the outer side of the curl
      const step = Math.max(3, Math.round((VERT ? 7 : 5)));
      for (let k = 2; k < run.length; k += 1) {
        const s = run[k];
        if (s.i % Math.max(step, Math.round(s.r * 1.25)) !== 0 || s.r < 1.6) continue;
        const sx = -s.ty, sy = s.tx; // side
        const cx = s.x + sx * s.r * 0.62, cy = s.y + sy * s.r * 0.62, rr = Math.max(1, s.r * 0.3);
        for (let y = Math.floor(cy - rr - 1); y <= cy + rr + 1; y++) for (let x = Math.floor(cx - rr - 1); x <= cx + rr + 1; x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); const key = y * AW + x;
          if (!own.has(key) || own.get(key)[0] !== own.get(key)[0]) continue;
          if (d <= rr * 0.55) put(x, y, P.suckIn); else if (d <= rr) put(x, y, y + 0.5 < cy ? P.fl1 : P.suck);
        }
      }
    }
  }

  // ---------- eye ----------
  function drawEye(e, open, pupil, glow, look) {
    const hw = e.w / 2, hh = e.h / 2;
    // glow pools (flat rings)
    if (glow > 0) {
      const rings = [[2.9, 0.07], [2.2, 0.11], [1.6, 0.16]];
      for (const [k, a] of rings) {
        const rx = hw * k * (VERT ? 1.15 : 1.25), ry = hh * k * 1.25;
        for (let y = Math.floor(e.y - ry); y <= e.y + ry; y++) for (let x = Math.floor(e.x - rx); x <= e.x + rx; x++) {
          const d = ((x + .5 - e.x) / rx) ** 2 + ((y + .5 - e.y) / ry) ** 2; if (d <= 1) put(x, y, P.crim, a * glow);
        }
      }
    }
    // lid (flesh) almond
    const lidW = hw + (VERT ? 6 : 4), lidH = hh + (VERT ? 5 : 3);
    const almond = (x, y, aw, ah) => { const fx = (x + .5 - e.x) / aw; if (Math.abs(fx) >= 1) return false; const lim = ah * Math.pow(1 - fx * fx, 0.85); return Math.abs(y + .5 - e.y) < lim; };
    if (glow <= 0 && open <= 0) return;
    const lidA = clamp(glow * 1.5, 0, 1);
    for (let y = Math.floor(e.y - lidH - 2); y <= e.y + lidH + 2; y++) for (let x = Math.floor(e.x - lidW - 2); x <= e.x + lidW + 2; x++) {
      if (almond(x, y, lidW, lidH)) {
        const fy = (y + .5 - e.y) / lidH;
        put(x, y, fy < -0.35 ? P.fl3 : fy < 0.2 ? P.fl2 : P.fl1, lidA);
      } else if (almond(x, y, lidW + 2, lidH + 2)) put(x, y, P.ink, lidA);
    }
    // wrinkles on lid
    if (lidA > 0.5) for (let k = -2; k <= 2; k++) { const x = Math.round(e.x + k * hw * 0.42); put(x, Math.round(e.y - lidH + 2 + Math.abs(k) * 0.6), P.fl1); put(x + 1, Math.round(e.y + lidH - 2 - Math.abs(k) * 0.6), P.fl0); }
    if (open <= 0.02) { // closed slit glows faintly
      for (let x = Math.round(e.x - hw * 0.8); x <= e.x + hw * 0.8; x++) put(x, Math.round(e.y), P.crimD, glow);
      return;
    }
    const oh = hh * open;
    const lx = look * hw * 0.25;
    for (let y = Math.floor(e.y - hh - 1); y <= e.y + hh + 1; y++) for (let x = Math.floor(e.x - hw); x <= e.x + hw; x++) {
      if (!almond(x, y, hw, oh)) continue;
      const dx = x + .5 - (e.x + lx), dy = y + .5 - e.y;
      const ir = hh * 0.95;
      const d = Math.hypot(dx / ir, dy / ir);
      let c;
      if (d > 1.0) c = P.crimDD;            // the dark sclera
      else if (d > 0.82) c = P.crimD;       // iris rim
      else if (d > 0.45) c = dy < -ir * 0.2 ? P.crimL : P.crim;
      else c = P.crimL;
      // slit pupil
      const pw = Math.max(1.0, hw * 0.13 * pupil);
      if (Math.abs(dx) < pw * Math.sqrt(Math.max(0, 1 - (dy / (ir * 0.92)) ** 2))) c = P.ink;
      // lid shadow on the top row
      if (!almond(x, y - 1, hw, oh)) c = P.crimDD;
      put(x, y, c);
    }
    // specular
    if (open > 0.6) {
      const sx = Math.round(e.x + lx - hw * 0.32), sy = Math.round(e.y - hh * 0.38);
      put(sx, sy, P.foam); put(sx + 1, sy, P.foam); put(sx, sy + 1, P.foam);
      if (VERT) { put(sx + 2, sy, P.foam); put(sx, sy + 2, P.foam); put(sx + 1, sy + 1, P.foam); }
    }
  }

  // ---------- word blit ----------
  function blitWord(W, ox, oy, tug, shimmer, clipY, dim) {
    const sp = W.sp;
    for (let Y = 0; Y < sp.h; Y++) for (let X = 0; X < sp.w; X++) {
      const i = Y * sp.w + X; if (!sp.kind[i]) continue;
      const off = Math.round(tug * W.tug * (1 - X / sp.w));
      const x = ox + W.x + X, y = oy + W.y + Y + off;
      if (y >= clipY) continue;
      let c = sp.col[i];
      if (sp.kind[i] === 3 && shimmer !== null) {
        const d = (x + y * 0.6) - shimmer;
        if (d > -3 && d < 0) c = P.foam; else if (d >= 0 && d < 2) c = P.t1;
      }
      if (dim) { put(x, y, c); put(x, y, P.bg0, dim); } else put(x, y, c);
    }
  }

  // ---------- particles ----------
  function splash(t, WY, xs) {
    // droplets thrown up when the word breaks the surface (deterministic)
    const g = VERT ? 0.00062 : 0.00042;
    for (let k = 0; k < (VERT ? 90 : 70); k++) {
      const r1 = hsh(k, 1), r2 = hsh(k, 2), r3 = hsh(k, 3);
      const t0 = 1080 + r1 * 380; const dt = t - t0; if (dt < 0) continue;
      const x0 = xs[0] + r2 * (xs[1] - xs[0]);
      const vy = -(VERT ? 0.30 : 0.20) * (0.5 + r3), vx = (r2 - 0.5) * 0.06;
      const x = x0 + vx * dt, y = WY - 1 + vy * dt + 0.5 * g * dt * dt;
      if (y > WY) continue;
      const c = r3 > 0.6 ? P.foam : r3 > 0.25 ? P.t2 : P.t3;
      put(x, y, c); if (r1 > 0.55) put(x, y - 1, c); if (VERT && r2 > 0.5) put(x + 1, y, c);
    }
  }
  function drips(t, sources, WY) {
    const g = VERT ? 0.0005 : 0.00035;
    sources.forEach((s, k) => {
      const per = 1500 + hsh(k, 9) * 1700, ph = hsh(k, 7) * per;
      const tt = t - 1500; if (tt < 0) return;
      const c = (tt + ph) % per; // 0..per
      const form = 500;
      if (c < form) { // drop swelling under the edge
        put(s.x, s.y, P.t3); if (c > form * 0.5) put(s.x, s.y + 1, P.t2);
      } else {
        const dt = c - form; const y = s.y + 1 + 0.5 * g * dt * dt;
        if (y < WY) { put(s.x, y, P.t1); put(s.x, y - 1, P.t3); }
        else if (y < WY + 40) { // ripple
          const r = Math.min(5, (y - WY) / 6);
          put(s.x - r - 1, WY, P.t3); put(s.x + r + 1, WY, P.t3);
        }
      }
    });
  }

  // ---------- frame ----------
  const T_END = 3500;
  function draw(tIn) {
    const t = tIn;
    buf.fill(0);
    const WY = L.WY;
    // timeline
    const eyeOpen = t < 420 ? 0 : t < 640 ? ease.out3(seg(t, 420, 640)) * 0.35 : t < 760 ? 0.35 - 0.25 * seg(t, 640, 760) : ease.out5(seg(t, 760, 1000));
    const glowOn = clamp(seg(t, 200, 520), 0, 1) * (0.6 + 0.4 * seg(t, 760, 1000));
    // idle blink every 5.2 s after the end
    let blink = 1; if (t > T_END) { const b = (t - T_END) % 5200; if (b > 4800) blink = Math.abs((b - 5000) / 200); }
    const pulse = t > 2000 ? 0.85 + 0.15 * Math.sin(t / 330) : 1;
    const pupil = t < 1000 ? 2.2 : t < 1850 ? 2.2 - 1.2 * seg(t, 1000, 1300) : t < 2300 ? 0.7 + 0.3 * seg(t, 2000, 2300) : 1;
    const look = t < 1050 ? 0 : t < 1900 ? -0.6 * seg(t, 1050, 1300) : -0.6 + 0.6 * seg(t, 1900, 2300);
    // rise
    const wordTopMin = Math.min(...L.words.map(w => w.y));
    const below = WY - wordTopMin + 6;
    let rise; // pixels below final position
    if (t < 1050) rise = below;
    else if (t < 1600) rise = below * (1 - ease.out3(seg(t, 1050, 1600))) - (VERT ? 10 : 6) * ease.out3(seg(t, 1250, 1600));
    else rise = -(VERT ? 10 : 6) * (1 - ease.inout(seg(t, 1600, 1820)));
    rise = Math.round(rise);
    // tug: the tentacle yanks the D side down
    const TUGF = VERT ? 6 : 4;
    let tug = 0;
    if (t >= 1850) { const k = seg(t, 1850, 1930); const s = seg(t, 1930, 2350); tug = TUGF * 1.8 * ease.out3(k) * (1 - s) + TUGF * s; }
    if (t > T_END) tug = TUGF + Math.round(Math.sin((t - T_END) / 900) * 0.6);
    tug = Math.round(tug);
    // shake
    let sx = 0, sy = 0; if (t >= 1850 && t < 2250) { const a = (VERT ? 3 : 2) * (1 - seg(t, 1850, 2250)); sx = Math.round((hsh(t / 33 | 0, 4) - .5) * 2 * a); sy = Math.round((hsh(t / 33 | 0, 5) - .5) * 2 * a); }
    if (ALPHA) { sx = 0; sy = 0; }
    // background
    if (!ALPHA) {
      const bands = [P.bg0, P.bg1, P.bg2, P.bg3, P.bg4];
      for (let y = 0; y < WY; y++) {
        const f = y / WY * (bands.length - 1); const b0 = Math.floor(f), fr = f - b0;
        for (let x = 0; x < AW; x++) {
          const ditherOn = fr > 0.75 && ((x + y) & 1) === 0;
          put(x, y, bands[Math.min(bands.length - 1, b0 + (ditherOn ? 1 : 0))]);
        }
      }
      // faint motes
      for (let k = 0; k < (VERT ? 40 : 26); k++) {
        const x = (hsh(k, 11) * AW + t * 0.004 * (hsh(k, 12) - .5)) % AW, y = (hsh(k, 13) * WY - t * 0.006 * (0.4 + hsh(k, 14)) + WY * 10) % WY;
        if (y < WY - 2) put(x, y, hsh(k, 15) > 0.7 ? P.t4 : P.t5, 0.6 * glowOn);
      }
    }
    // teal back-halo behind the word block (soft light, stays outside the letters)
    if (!ALPHA && t > 1100) {
      const k = seg(t, 1100, 1700) * (t > T_END ? 0.9 + 0.1 * Math.sin((t - T_END) / 800) : 1);
      const x0 = Math.min(...L.words.map(w => w.x + w.sp.ox)), x1 = Math.max(...L.words.map(w => w.x + w.sp.ox + w.sp.textW));
      const y0 = Math.min(...L.words.map(w => w.y + w.sp.oy)), y1 = Math.max(...L.words.map(w => w.y + w.sp.oy + w.sp.H));
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx0 = (x1 - x0) / 2 + (VERT ? 14 : 18), ry0 = (y1 - y0) / 2 + (VERT ? 34 : 22);
      for (const [f, a] of [[1.25, 0.10], [1.0, 0.14], [0.75, 0.16]]) {
        const rx = rx0 * f, ry = ry0 * f;
        for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(WY, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(AW, cx + rx); x++) {
          if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) put(x, y, P.t4, a * k);
        }
      }
    }
    // eye + glow
    const e = { ...L.eye, x: L.eye.x + sx, y: L.eye.y + sy };
    drawEye(e, eyeOpen * blink, pupil, glowOn * pulse, look);
    // words + tentacle
    const D = L.words[0];
    const db = D.sp.letters[0].box;
    const dOff = Math.round(tug * D.tug * (1 - (db.x + db.w / 2) / D.sp.w));
    const box = { x: D.x + db.x + sx, y: D.y + db.y + rise + sy + dOff, w: db.w, h: db.h };
    const samples = tentSamples(box, t);
    const clipY = WY;
    drawTentacle(samples, 0, e, clipY);
    let shim = null; if (t > 2450 && t < 3100) shim = -40 + (AW + AH * 0.6 + 80) * seg(t, 2450, 3100);
    if (t > T_END) { const c = (t - T_END) % 7000; if (c < 650) shim = -40 + (AW + AH * 0.6 + 80) * c / 650; }
    L.words.forEach(W => blitWord(W, sx, rise + sy, tug, shim, clipY, 0));
    drawTentacle(samples, 1, e, clipY);
    // water
    if (!ALPHA) {
      for (let y = WY; y < AH; y++) {
        const f = (y - WY) / (AH - WY);
        for (let x = 0; x < AW; x++) put(x, y, f < 0.06 ? P.w2 : f < 0.4 ? P.w1 : P.w0);
      }
      // reflection of the eye (broken crimson dashes)
      for (let k = 0; k < (VERT ? 14 : 10); k++) {
        const y = WY + 3 + k * (VERT ? 5 : 4) + ((t / 200 + k) % 2 | 0); if (y >= AH) break;
        const half = Math.round((L.eye.w / 2) * (1 - k / 16) * (0.5 + 0.5 * hsh(k, (t / 260) | 0)));
        const cx = L.eye.x + Math.round(Math.sin(t / 400 + k) * 2);
        for (let x = cx - half; x <= cx + half; x++) put(x, y, k < 3 ? P.crimD : P.crimDD, glowOn * pulse * (1 - k / 14));
      }
      // surface line with highlights
      for (let x = 0; x < AW; x++) { const h = hsh(x >> 2, (t / 300) | 0); put(x, WY, h > 0.86 ? P.t4 : P.wLine); }
    }
    // ripple ring where the tentacle enters the water
    {
      const enter = samples.find(s => s.y < clipY) || samples[0];
      const rx = enter.r + (VERT ? 9 : 6), cx = enter.x;
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const edge = Math.abs(x - cx) > rx - 3;
        put(x, WY, edge ? P.t2 : P.t4); if (edge) put(x, WY - 1, P.t3);
        if (Math.abs(x - cx) > rx - 1) put(x, WY + 1, P.t4);
      }
    }
    // splash + drips
    const xs = [Math.min(...L.words.map(w => w.x + w.sp.ox)), Math.max(...L.words.map(w => w.x + w.sp.ox + w.sp.textW))];
    splash(t, WY, xs);
    if (t > 1500) drips(t, dripSources(rise, tug, sx, sy), WY);
    // pre-roll darkness for the very first frames
    actx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(art, 0, 0, AW * S, AH * S);
  }
  let _ds = null;
  function dripSources(rise, tug, sx, sy) {
    if (!_ds) {
      _ds = [];
      L.words.forEach((W, wi) => {
        const sp = W.sp;
        // bottoms of the outline under the letters
        const cols = [];
        for (let X = 0; X < sp.w; X++) { let yb = -1; for (let Y = sp.h - 1; Y >= 0; Y--) if (sp.kind[Y * sp.w + X] === 1) { yb = Y; break; } if (yb > 0) cols.push([X, yb]); }
        for (let k = 0; k < (VERT ? 5 : 4); k++) { const c = cols[Math.floor(hsh(k + wi * 10, 21) * cols.length)]; _ds.push({ W, X: c[0], Y: c[1] + 1 }); }
      });
    }
    return _ds.map(d => ({ x: d.W.x + d.X + sx, y: d.W.y + d.Y + rise + sy + Math.round(tug * d.W.tug * (1 - d.X / d.W.sp.w)) }));
  }

  window.LOGO = { setup, draw, T_END, get canvas() { return cv; } };
})();
