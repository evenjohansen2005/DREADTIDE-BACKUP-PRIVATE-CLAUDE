/* CHESTART2 (brief 131, method M2 HAND; Opus 5.5 helper, 2026-12-16). THE HERO CHEST, LIT: brief 122's B TREASURE (dome lid, gold = the same chest
   with more on it) + A's heavy hinged hasp, in a 3/4 view from above (front, dome top and RIGHT side visible), lit by the dusk sky and by a point light
   INSIDE the chest in the rarity colour.
   How (the HAND method, no sculpt kit): the shapes are written by hand as distance functions (boxes, a half-cylinder dome, the hasp's knuckle, a ring
   handle, a coin heap), cast ONCE per lid angle and finish into a G-buffer (part, normal, position, uv) at art resolution (1 px = 1 art px). Then every
   pixel is PAINTED: its tone is chosen from a hand-made 5-tone hue-shifted ramp per material by the light value (quantised, so the dome gets clean
   light bands, not gradients), planks / staves / grain come from uv, and rivets, studs, gems, the keyhole and the seam light are stamped as hand motifs.
   The 7 rarity lights only repaint (no re-cast). Outline: one dark ink outside the silhouette; inner lines one step lighter (the far side's darkest tone).
   window.CHESTART2 = { ready, frame(rar, lid, fin) -> canvas (art px), bake(), info, RAR, LIDS } */
(function () {
  'use strict';
  var R = Math.round, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hx(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function toHex(r) { return '#' + r.map(function (v) { return ('0' + clamp(R(v), 0, 255).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, u) { var A = hx(a), B = hx(b); return toHex([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u]); }

  /* ---------------- ramps: 5 tones dark -> light, hue turning warm as it brightens, saturation highest mid-ramp; [5] = glint (metal, gems) ---------------- */
  var RAMP = {
    oak: ['#2e1712', '#52301e', '#7c4a2a', '#a8703c', '#d09a58'],
    walnut: ['#1e0c0b', '#3a1912', '#5c2c1a', '#844224', '#ae6234'],
    inside: ['#0c0708', '#1a0f0c', '#2a1911', '#3e2617', '#56361f'],
    iron: ['#14162a', '#282d42', '#454e66', '#6f7a92', '#a9b2c4', '#eef0f4'],
    gold: ['#4a1e08', '#8a440e', '#cc7a18', '#f4b02c', '#ffe27a', '#fffbe6'],
    ruby: ['#36000e', '#78081c', '#c41430', '#ff4a46', '#ffb4a4', '#ffffff'],
    teal: ['#061c28', '#125468', '#22949c', '#5edcd0', '#c8fff4', '#ffffff']
  };
  var INK = '#0d0814';
  /* the rarity lights (ART-DIRECTION 3, fixed hex at index 2); CALAMITY = navy + teal + foam */
  var RAR = { common: '#C8D0DC', uncommon: '#5CE06A', rare: '#4AA0FF', epic: '#B060FF', legendary: '#FFD23C', mythical: '#FF2E63', calamity: '#19D3C5' };
  var RARS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity'];
  function glowRamp(r) { if (r === 'common') return ['#262c44', '#6a7894', '#C8D0DC', '#d8e8ff', '#f2f9ff']; if (r === 'calamity') return ['#0B1026', '#0f3550', '#19D3C5', '#8af2e6', '#E8FFF9'];
    var h = RAR[r]; return [mix(h, '#0b0a1c', 0.62), mix(h, '#0b0a1c', 0.32), h, mix(h, '#ffffff', 0.45), mix(h, '#ffffff', 0.82)]; }
  var LIDS = { closed: 0, cracked: 8, half: 35, open: 100 };

  /* ---------------- the chest (art px). x right, y up, z toward the front ---------------- */
  var W = 128, D = 74, Hb = 56, t = 4, hf = 10, ov = 2, X = W / 2 + ov, Rd = D / 2 + ov, cz = D / 2, sx = 34, sw = 10;
  var HL = 18, HW = 7;   // the hasp: hangs HL below the lid lip, half width HW
  /* view: yaw so the right side shows, pitch looking down */
  var PSI = -26 * PI / 180, PHI = 24 * PI / 180, cP = Math.cos(PSI), sP = Math.sin(PSI), cF = Math.cos(PHI), sF = Math.sin(PHI);
  var CW = 236, CH = 236, OX = 112, OY = 168;   // canvas (art px) and the screen position of the world origin (floor, centre)
  function project(x, y, z) { var x1 = x * cP + z * sP, z1 = -x * sP + z * cP, y2 = y * cF - z1 * sF, z2 = y * sF + z1 * cF; return [x1 + OX, -y2 + OY, z2]; }
  var DIR = [sP * cF * 1, -sF, -cP * cF];   // the view ray in world space (toward -z of the view)
  (function () { var x1 = 0, z1 = -cF; DIR = [x1 * cP - z1 * sP, -sF, x1 * sP + z1 * cP]; })();
  var VIEW = [-DIR[0], -DIR[1], -DIR[2]];
  function unproject(sx2, sy2) { var vx = sx2 - OX, vy = -(sy2 - OY), vz = 400, y = vy * cF + vz * sF, z1 = -vy * sF + vz * cF; return [vx * cP - z1 * sP, y, vx * sP + z1 * cP]; }

  /* ---------------- distance functions (hand-written) ---------------- */
  function sdBox(px, py, pz, cx, cy, czz, hx2, hy, hz) { var qx = Math.abs(px - cx) - hx2, qy = Math.abs(py - cy) - hy, qz = Math.abs(pz - czz) - hz;
    var ox = Math.max(qx, 0), oy = Math.max(qy, 0), oz = Math.max(qz, 0); return Math.sqrt(ox * ox + oy * oy + oz * oz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0); }
  function sdDome(x, y, z, r, xh) { return Math.max(Math.max(Math.hypot(y - hf, z - cz) - r, Math.abs(x) - xh), hf - y); }   // lid frame: the upper half-cylinder along x
  function shield(x, y) { var top = Hb - 13, tip = Hb - 52, w = 16; return Math.max(Math.max(Math.abs(x) - w, y - top), (tip + Math.abs(x) * 1.0 - y) * 0.7071 + 0); }

  /* scene state for one cast */
  var S = { th: 0, gold: true, c: 1, s: 0 };
  function toLid(x, y, z) { var yy = y - Hb, zz = z + D / 2; return [x, zz * -S.s + yy * S.c, zz * S.c + yy * S.s]; }   // world -> lid frame (z from the back hinge)
  /* every part: [name, sdf(x,y,z)] ; the cast finds the nearest */
  function parts(x, y, z) {
    var L = toLid(x, y, z), lx = L[0], ly = L[1], lz = L[2], g = S.gold, o = [];
    var cav = sdBox(x, y, z, 0, Hb * 0.5 + 18, 0, W / 2 - t, Hb * 0.5, D / 2 - t), body = Math.max(sdBox(x, y, z, 0, Hb / 2, 0, W / 2, Hb / 2, D / 2), -cav);
    o.push(['body', body]);
    o.push(['plinth', sdBox(x, y, z, 0, 3, 0, W / 2 + 1.5, 3, D / 2 + 1.5)]);
    o.push(['strapB', Math.min(sdBox(x, y, z, -sx, Hb / 2, D / 2, sw / 2, Hb / 2, 1.4), sdBox(x, y, z, sx, Hb / 2, D / 2, sw / 2, Hb / 2, 1.4))]);
    o.push(['shield', Math.max(shield(x, y), Math.abs(z - D / 2) - 2.6)]);
    o.push(['staple', sdBox(x, y, z, 0, Hb - HL + 3, D / 2 + 1.6, 1.4, 2.6, 1.6)]);
    o.push(['handle', Math.min(Math.hypot(Math.hypot(y - (Hb * 0.55), z) - 8, x - (W / 2 + 2.2)) - 1.7, sdBox(x, y, z, W / 2 + 0.6, Hb * 0.55 + 8, 0, 0.8, 3, 4))]);
    if (g) { o.push(['band', Math.max(sdBox(x, y, z, 0, Hb - 2.5, 0, W / 2 + 1, 2.5, D / 2 + 1), -cav)]);
      var cxr = Math.min(Math.min(sdBox(x, y, z, W / 2, 9, D / 2, 6, 6, 1.2), sdBox(x, y, z, W / 2, 9, D / 2, 1.2, 6, 6)), Math.min(sdBox(x, y, z, -W / 2, 9, D / 2, 6, 6, 1.2), sdBox(x, y, z, W / 2, 9, -D / 2, 1.2, 6, 6)));
      o.push(['corner', cxr]); }
    if (S.heap) { var e = Math.hypot(x / (W / 2 - t - 6), (y - (Hb - 5)) / 19, z / (D / 2 - t - 5)) + 0.05 * Math.sin(x * 0.55) * Math.sin(z * 0.7 + 1) + 0.035 * Math.sin(x * 1.3 + z); o.push(['heap', Math.max((e - 1) * 12, sdBox(x, y, z, 0, Hb / 2, 0, W / 2 - t - 0.5, Hb / 2 + 30, D / 2 - t - 0.5))]); }
    /* the lid (in its own frame): a band box + the dome, hollow, with straps, a lip band, gold edging, the hasp + knuckle */
    var shell = Math.min(sdBox(lx, ly, lz, 0, hf / 2, cz, X, hf / 2, Rd), sdDome(lx, ly, lz, Rd, X));
    var hollow = Math.min(sdBox(lx, ly, lz, 0, hf / 2 - 3, cz, X - t, hf / 2 + 3, Rd - t), sdDome(lx, ly, lz, Rd - t, X - t));
    o.push(['lid', Math.max(shell, -hollow)]);
    var strapShape = Math.min(sdBox(lx, ly, lz, 0, hf / 2, cz, X + 0.3, hf / 2, Rd + 1.4), sdDome(lx, ly, lz, Rd + 1.4, X + 0.3));
    o.push(['strapL', Math.max(Math.max(strapShape, -hollow), Math.abs(Math.abs(lx) - sx) - sw / 2)]);
    o.push(['lip', Math.max(sdBox(lx, ly, lz, 0, 1.8, cz, X + 1, 1.8, Rd + 1), -hollow)]);
    if (g) o.push(['edging', Math.max(Math.max(Math.max(sdDome(lx, ly, lz, Rd + 1, X + 1), X - 3.5 - Math.abs(lx)), -hollow), -(Math.hypot(ly - hf, lz - cz) - (Rd - 3)))]);   // a ring along the arch, not a disc
    o.push(['hasp', Math.max(sdBox(lx, ly, lz, 0, (hf - 2 - HL) / 2, D + ov + 1.4, HW, (hf - 2 + HL) / 2, 1), -sdBox(lx, ly, lz, 0, -HL + 4.5, D + ov + 1.4, 1.6, 2.6, 3))]);
    o.push(['knuckle', Math.max(Math.hypot(ly - (hf - 2), lz - (D + ov + 2.6)) - 2.8, Math.abs(lx) - HW - 2)]);
    return o;
  }
  function scene(x, y, z) { var o = parts(x, y, z), m = 1e9; for (var i = 0; i < o.length; i++) if (o[i][1] < m) m = o[i][1]; return m; }
  function nearest(x, y, z) { var o = parts(x, y, z), m = 1e9, n = ''; for (var i = 0; i < o.length; i++) if (o[i][1] < m) { m = o[i][1]; n = o[i][0]; } return n; }

  /* ---------------- cast one (lid angle, finish) into a G-buffer ---------------- */
  function cast(th, gold) {
    S.th = th; S.gold = gold; S.c = Math.cos(th * PI / 180); S.s = Math.sin(th * PI / 180); S.heap = th > 4;
    var N = CW * CH, G = { part: new Array(N), n: new Float32Array(N * 3), p: new Float32Array(N * 3), dep: new Float32Array(N).fill(1e9), th: th, gold: gold };
    for (var py = 0; py < CH; py++) for (var px = 0; px < CW; px++) {
      var o = unproject(px + 0.5, py + 0.5), tt = 0, hit = false, x, y, z;
      /* skip to the chest's bounding sphere */
      var bx = o[0], by = o[1] - 60, bz = o[2], bdot = bx * DIR[0] + by * DIR[1] + bz * DIR[2], c2 = bx * bx + by * by + bz * bz - 120 * 120, disc = bdot * bdot - c2; if (disc < 0) continue;
      tt = -bdot - Math.sqrt(disc);
      for (var k = 0; k < 160; k++) { x = o[0] + DIR[0] * tt; y = o[1] + DIR[1] * tt; z = o[2] + DIR[2] * tt; var d = scene(x, y, z); if (d < 0.04) { hit = true; break; } tt += Math.max(d * 0.9, 0.03); if (tt > -bdot + 130) break; }
      if (!hit || y < -0.5) continue;
      var i = py * CW + px, e = 0.12, nx = scene(x + e, y, z) - scene(x - e, y, z), ny = scene(x, y + e, z) - scene(x, y - e, z), nz = scene(x, y, z + e) - scene(x, y, z - e), nl = Math.hypot(nx, ny, nz) || 1;
      G.part[i] = nearest(x, y, z); G.n[i * 3] = nx / nl; G.n[i * 3 + 1] = ny / nl; G.n[i * 3 + 2] = nz / nl; G.p[i * 3] = x; G.p[i * 3 + 1] = y; G.p[i * 3 + 2] = z; G.dep[i] = tt;
    }
    return G;
  }

  /* ---------------- paint ---------------- */
  var LK = (function () { var v = [-0.55, 0.68, 0.48], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (a) { return a / l; }); })();   // the dusk key: upper left, a little in front
  var HV = (function () { var v = [LK[0] + VIEW[0], LK[1] + VIEW[1], LK[2] + VIEW[2]], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (a) { return a / l; }); })();
  var MAT = function (part, gold) { var wood = gold ? 'walnut' : 'oak', metal = gold ? 'gold' : 'iron';
    return { body: wood, lid: wood, plinth: gold ? 'gold' : wood, strapB: metal, strapL: metal, shield: metal, staple: 'iron', handle: metal, band: 'gold', corner: 'gold', lip: metal, edging: 'gold', hasp: metal, knuckle: metal, heap: 'gold' }[part] || wood; };
  var METAL = { gold: 1, iron: 1 };
  function rimInside(x, z) { return Math.abs(x) < W / 2 - t + 0.3 && Math.abs(z) < D / 2 - t + 0.3; }

  function paint(G, rar) {
    var N = CW * CH, gl = rar ? glowRamp(rar) : null, P = G.th > 4 ? [0, Hb + 6, 6] : [0, Hb - 10, 0], th = G.th, open = clamp(th / 100, 0, 1), col = new Array(N), seamF = new Uint8Array(N), tone = new Int8Array(N), mat = new Array(N), lit = new Int8Array(N);
    for (var i = 0; i < N; i++) { var part = G.part[i]; if (!part) continue;
      var nx = G.n[i * 3], ny = G.n[i * 3 + 1], nz = G.n[i * 3 + 2], x = G.p[i * 3], y = G.p[i * 3 + 1], z = G.p[i * 3 + 2], m = MAT(part, G.gold), L = toLidG(x, y, z, th), inner = false;
      /* inside surfaces: the body's cavity, the rim's top, the lid's hollow */
      if (part === 'body' && y > Hb * 0.5 && rimInside(x, z) && y < Hb - 0.3) { m = 'inside'; inner = true; }
      if (part === 'lid' && insideLid(L)) { m = 'inside'; inner = true; }
      var v = 0.16 + 0.6 * Math.max(0, nx * LK[0] + ny * LK[1] + nz * LK[2]) + 0.2 * Math.max(0, ny) + 0.1 * Math.max(0, nx);   // key + cool fill from above + a little sky bounce on the right side
      if (y < 5 && part !== 'plinth') v -= 0.12; if (part === 'body' && y > Hb - 4 && !inner && th < 20) v -= 0.14;   // contact AO; the lid's cast shadow under its lip
      if (inner) v = 0.12 + 0.15 * Math.max(0, ny);
      var T = v < 0.24 ? 0 : v < 0.42 ? 1 : v < 0.6 ? 2 : v < 0.78 ? 3 : 4;
      if (!METAL[m] && T === 4 && m !== 'gold') T = m === 'inside' ? 3 : 4;
      /* wood texture from uv: planks (front / side: horizontal seams), staves on the dome, grain dashes */
      if (m === 'oak' || m === 'walnut' || m === 'inside') { var sv, su;
        if (part === 'lid' && Math.abs(nx) > 0.7) { sv = L[1]; su = L[2]; } else if (part === 'lid') { var a = Math.atan2(L[1] - hf, L[2] - cz); sv = L[1] > hf ? a * Rd : L[1] - 40; su = L[0]; } else if (Math.abs(nx) > 0.7) { sv = y; su = z; } else { sv = y; su = x; }
        if (inner) { sv = (Math.abs(nx) > 0.6 ? z : x); su = y; }
        var per = part === 'lid' && L[1] > hf ? 9 : 11, r = ((sv % per) + per) % per;
        if (r < 1) { T = Math.max(0, T - 1); seamF[i] = 1; } else if (r < 2 && !inner) T = Math.min(4, T + (T < 3 ? 1 : 0));
        var board = Math.floor(sv / per), gh = hash(board, Math.floor((su + 200) / 13), 7); if (inner && part === 'lid' && r > 2 && r < per - 2 && gh > 0.62 && Math.floor(r) === 3 + Math.floor(gh * 10) % 4) seamF[i] = 1;
        if (!inner && r > 3 && r < per - 2 && gh > 0.7 && Math.floor(r) === 3 + Math.floor(gh * 10) % 4) T = Math.max(0, T - 1);
        if (m !== 'inside' && T > 3 && !(part === 'lid' && L[1] > hf + 6 && ny > 0.55)) T = 3; }   // only the dome's lit crown reaches the top wood tone
      if (part === 'heap') { T = 1; lv = 0; } if (false) { var hpx = i % CW, hpy = (i / CW) | 0, pr = hpy >> 1, cc2 = (hpx + (pr & 1) * 2) & 3, cid = hash((hpx + (pr & 1) * 2) >> 2, pr, 11);
        if (cc2 === 3) T = Math.max(0, T - 2); else { if (cid < 0.25) T = Math.max(0, T - 1); else if (cid > 0.85) T = Math.min(4, T + 1); if ((hpy & 1) === 0 && cc2 === 1) T = Math.min(cid > 0.93 ? 5 : 4, T + 1); } }
      if (METAL[m]) { var sp = Math.pow(Math.max(0, nx * HV[0] + ny * HV[1] + nz * HV[2]), 36); if (sp > 0.82) T = 5; else if (sp > 0.5) T = Math.max(T, 4); }
      /* the inner light: quantised falloff from P on surfaces facing it (inside + what the opening exposes) */
      var lv = 0; if (gl) { var dx = P[0] - x, dy = P[1] - y, dz = P[2] - z, dd = Math.hypot(dx, dy, dz) || 1, lam = (nx * dx + ny * dy + nz * dz) / dd;
        var reach = inner || part === 'heap' ? 1 : (y > Hb - 2 && th > 4 ? open * 0.8 : 0); if (part === 'lid' && inner) reach = th > 4 ? 1 : 0; if (part === 'body' && inner && th <= 4) reach = 0;
        var I = reach * Math.max(0, lam) * clamp(1.9 - dd / 105, 0, 1.5) * (0.55 + 0.45 * open);
        lv = I > 0.8 ? 3 : I > 0.45 ? 2 : I > 0.16 ? 1 : 0; if (part === 'heap') lv = ny > 0.5 ? 1 : 0;  if (part === 'lid' && inner && th > 4) { var dh = Math.hypot(L[1], L[2]) * (100 / Math.max(35, th)) * 0.9 + (hash(Math.floor((L[0] + 200) / 11), 3, 17) - 0.5) * 7;   // band edges step per plank lv = dh < 16 ? 4 : dh < 30 ? 3 : dh < 46 ? 2 : dh < 64 ? 1 : 0; }
        if (part === 'body' && inner && th > 4) lv = Math.max(lv, 2);   // the warm bounce on the box's inner side faces
        if (th > 4 && !inner && /^(lid|lip|strapL|edging)$/.test(part) && L[1] < 1.2 && L[2] < 7) lv = 5; }   // the light grazing the lid's lower edge
      /* the dusk sky's warm rim: a pixel whose upper or left neighbour is empty (the silhouette facing the sky) takes one tone up */
      var pxx = i % CW, pyy = (i / CW) | 0; if (!inner && ((pyy > 0 && !G.part[i - CW]) || (pxx > 0 && !G.part[i - 1] && ny > -0.2))) T = Math.min(METAL[m] ? 5 : 4, T + 1);
      mat[i] = m; tone[i] = T; lit[i] = lv; }
    /* motifs: rivets on the straps, studs on gold, gems, the keyhole, the hasp slot (stamped by hand at projected points, only where that part shows) */
    var stamps = [];
    function stamp(wx, wy, wz, part, motif, m2) { var p = m2 && m2.indexOf('lid') === 0 ? projLid(wx, wy, wz, th) : project(wx, wy, wz); stamps.push([R(p[0]), R(p[1]), part, motif, m2]); }
    [-sx, sx].forEach(function (s0) { for (var yy = 8; yy < Hb - 6; yy += 10) stamp(s0, yy, D / 2 + 1.4, 'strapB', 'rivet'); for (var a = 0.25; a < PI - 0.2; a += 0.32) stamp(s0, hf + Math.sin(a) * (Rd + 1.4), cz + Math.cos(a) * (Rd + 1.4), 'strapL', 'rivet', 'lid'); });
    if (G.gold) { [-sx, sx].forEach(function (s0, k) { stamp(s0, hf + Math.sin(0.55) * (Rd + 1.4), cz + Math.cos(0.55) * (Rd + 1.4), 'strapL', 'gem', 'lid:' + (k ? 'teal' : 'teal')); });
      stamp(0, hf - 9, D + ov + 2.4, 'hasp', 'gem', 'lid:ruby'); for (var xx = -W / 2 + 6; xx < W / 2; xx += 10) if (Math.abs(Math.abs(xx) - sx) > 8 && Math.abs(xx) > 14) stamp(xx, Hb - 2.5, D / 2 + 1, 'band', 'stud'); }
    stamp(0, Hb - 33, D / 2 + 2.6, 'shield', 'keyL'); [[-12, Hb - 18], [12, Hb - 18], [-9, Hb - 39], [9, Hb - 39]].forEach(function (q) { stamp(q[0], q[1], D / 2 + 2.6, 'shield', 'rivet'); });
    /* the heap's two gems */
    if (G.th > 4) { stamp(-22, Hb + 7, 2, 'heap', 'gemL', 'ruby'); stamp(20, Hb + 5, 8, 'heap', 'gemL', 'teal'); }
    var MOT = { gemL: ['...1...', '..121..', '.15122.', '1222232', '.23343.', '..343..', '...3...'], rivet: ['53', '21'], stud: ['.4.', '452', '.1.'], gem: ['..1..', '.512.', '12232', '.234.', '..3..'], keyhole: ['.00.', '0000', '.00.', '.00.', '0000'], keyL: ['.mmm.', 'mcccm', 'mcccm', '.mcm.', '.mcm.', 'mcccm', 'mmmmm'] };
    var keep = new Uint8Array(N);
    stamps.forEach(function (s) { var M = MOT[s[3]], h = M.length, w = M[0].length, x0 = s[0] - (w >> 1), y0 = s[1] - (h >> 1);
      for (var j = 0; j < h; j++) for (var q = 0; q < w; q++) { var ch = M[j][q]; if (ch === '.') continue; var X2 = x0 + q, Y2 = y0 + j; if (X2 < 0 || Y2 < 0 || X2 >= CW || Y2 >= CH) continue; var i2 = Y2 * CW + X2; if (G.part[i2] !== s[2]) continue; keep[i2] = 1;
        if (s[3] === 'keyL') { mat[i2] = gl ? '__glow' : 'iron'; tone[i2] = gl ? (ch === 'c' ? 4 : 2) : (ch === 'c' ? 0 : 1); lit[i2] = 0; continue; }
        if (s[3] === 'keyhole') { mat[i2] = gl ? '__glow' : 'iron'; tone[i2] = gl ? (j === 0 || j === h - 1 ? 2 : 4) : 0; lit[i2] = 0; continue; }
        var gm = s[4] && s[4].indexOf(':') > 0 ? s[4].split(':')[1] : s[4]; if (s[3] === 'gem' || s[3] === 'gemL') { mat[i2] = gm; tone[i2] = +ch; lit[i2] = 0; } else { tone[i2] = +ch; } } });
    /* colour */
    for (i = 0; i < N; i++) { if (!mat[i]) continue; var ramp = mat[i] === '__glow' ? gl : RAMP[mat[i]], c = ramp[Math.min(tone[i], ramp.length - 1)];
      if (lit[i] === 5 && gl) c = gl[4]; else if (lit[i] === 4 && gl) c = gl[seamF[i] ? 3 : 4]; else if (lit[i] && gl) c = lit[i] === 3 ? gl[Math.min(4, Math.max(2, tone[i])) - (seamF[i] ? 1 : 0)] : mix(seamF[i] ? RAMP[mat[i]][0] : c, gl[Math.min(4, 2 + (tone[i] > 2 ? 1 : 0)) - (seamF[i] ? 1 : 0)], lit[i] === 2 ? 0.55 : 0.3);
      col[i] = c; }
    /* inner lines (lighter than the ink): a part change with a depth jump -> the farther pixel takes its ramp's darkest tone */
    var out = col.slice();
    for (py = 0; py < CH; py++) for (px = 0; px < CW; px++) { i = py * CW + px; if (!col[i] || mat[i] === '__glow') continue;
      [[1, 0], [0, 1], [-1, 0], [0, -1]].some(function (d2) { var X3 = px + d2[0], Y3 = py + d2[1]; if (X3 < 0 || Y3 < 0 || X3 >= CW || Y3 >= CH) return false; var j = Y3 * CW + X3; if (!col[j]) return false;
        if (G.part[j] !== G.part[i] && G.dep[i] - G.dep[j] > 1.6) { var rm = RAMP[mat[i]] || RAMP.inside; out[i] = lit[i] && gl ? gl[0] : rm[0]; return true; } return false; }); }
    /* the seam light (closed / cracked): where the lid sits on the body, the boundary row glows */
    if (gl && th < 20) for (var py = 1; py < CH; py++) for (var px = 0; px < CW; px++) { i = py * CW + px; var up = i - CW; if (!G.part[i] || !G.part[up]) continue;
      var lidUp = /^(lid|lip|strapL|edging)$/.test(G.part[up]), bodyHere = /^(body|strapB|band|corner)$/.test(G.part[i]); if (lidUp && bodyHere && mat[i] !== 'inside') { out[i] = gl[4]; if (i + CW < N && G.part[i + CW]) out[i + CW] = gl[th > 4 ? 3 : 2]; } }
    /* clusters, not noise: a lone pixel matching none of its 8 neighbours takes their most common colour (motifs and glints are kept) */
    for (var pass = 0; pass < 2; pass++) { var nx2 = out.slice(); for (py = 1; py < CH - 1; py++) for (px = 1; px < CW - 1; px++) { i = py * CW + px; if (!out[i] || keep[i] || tone[i] === 5) continue;
      var cnt = {}, same = false, best = null, bn = 0; for (var dy2 = -1; dy2 <= 1; dy2++) for (var dx2 = -1; dx2 <= 1; dx2++) { if (!dx2 && !dy2) continue; var q2 = out[i + dy2 * CW + dx2]; if (!q2) continue; if (q2 === out[i]) same = true; cnt[q2] = (cnt[q2] || 0) + 1; if (cnt[q2] > bn) { bn = cnt[q2]; best = q2; } }
      if (!same && best) nx2[i] = best; } out = nx2; }
    /* COINS: discs with a dark rim, a bright top-left edge and a glint; small at the back, big at the front; ~1 in 9 standing on edge; spill over the rim */
    if (th > 4) { var COIN = { L: ['.rrrr.', 'rebbsr', 'rbbssr', '.rrrr.'], M: ['.rrr.', 'rebsr', '.rrr.'], S: ['rer', 'rsr'], E: ['re', 'eb', 'bs', 'bs', 'rr'] },
        GC = RAMP.gold, tint = function (c) { return gl ? mix(c, gl[3], 0.18) : c; }, CC = { r: GC[1], s: tint(GC[2]), b: tint(GC[3]), e: tint(GC[4]), g: GC[5] }, y0h = 1e9, y1h = -1;
      for (i = 0; i < N; i++) if (G.part[i] === 'heap') { var yy2 = (i / CW) | 0; if (yy2 < y0h) y0h = yy2; if (yy2 > y1h) y1h = yy2; }
      var coin = function (cx2, cy2, key, any) { var M2 = COIN[key]; for (var j2 = 0; j2 < M2.length; j2++) for (var q3 = 0; q3 < M2[0].length; q3++) { var ch2 = M2[j2][q3]; if (ch2 === '.') continue; var X4 = cx2 + q3, Y4 = cy2 + j2; if (X4 < 1 || Y4 < 1 || X4 >= CW - 1 || Y4 >= CH - 1) continue; var i4 = Y4 * CW + X4;
          if (!any && G.part[i4] !== 'heap' && !(G.part[i4 + CW] === 'heap')) continue; out[i4] = CC[ch2]; } };
      if (y1h > 0) for (var cy3 = y0h - 1, row3 = 0; cy3 <= y1h; row3++) { var v3 = (cy3 - y0h) / Math.max(1, y1h - y0h), key3 = v3 < 0.3 ? 'S' : v3 < 0.62 ? 'M' : 'L', wd = COIN[key3][0].length, ht = COIN[key3].length;
        for (var cx3 = (row3 & 1) * (wd >> 1); cx3 < CW; cx3 += wd - 1 + (hash(cx3, cy3, 3) > 0.6 ? 1 : 0)) { var probe = (cy3 + ht) * CW + cx3 + (wd >> 1); if (G.part[probe] !== 'heap') continue; if (hash(cx3, cy3, 5) < 0.12) continue; coin(cx3, cy3, hash(cx3, cy3, 9) < 0.11 ? 'E' : key3, false); }
        cy3 += ht - 1; }
      if (th >= 35) [[-36, Hb + 0.5, D / 2 + 0.5], [-6, Hb + 0.5, D / 2 + 1], [24, Hb + 0.5, D / 2 + 0.5], [-40, 0.5, D / 2 + 20], [30, 0.5, D / 2 + 17], [4, 0.5, D / 2 + 24]].forEach(function (w3, k3) { var p3 = project(w3[0], w3[1], w3[2]); coin(R(p3[0]) - 3, R(p3[1]) - 2, k3 === 1 ? 'E' : 'L', true); });
      keep = keep; }
    /* the outer outline: one ink */
    var cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; var g = cv.getContext('2d'), im = g.createImageData(CW, CH), d = im.data;
    for (i = 0; i < N; i++) { var cc = out[i]; if (!cc) { var px2 = i % CW, py2 = (i / CW) | 0; if ((px2 > 0 && out[i - 1]) || (px2 < CW - 1 && out[i + 1]) || (py2 > 0 && out[i - CW]) || (py2 < CH - 1 && out[i + CW])) cc = INK; else continue; }
      var rgb = hx(cc); d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return cv;
  }
  function toLidG(x, y, z, th) { var c = Math.cos(th * PI / 180), s = Math.sin(th * PI / 180), yy = y - Hb, zz = z + D / 2; return [x, zz * -s + yy * c, zz * c + yy * s]; }
  function insideLid(L) { return Math.abs(L[0]) < X - t + 0.4 && (L[1] < hf ? (L[2] > -ov + t - 0.4 && L[2] < D + ov - t + 0.4 && L[1] < hf + 0.3) : Math.hypot(L[1] - hf, L[2] - cz) < Rd - t + 0.4); }
  /* world point (in the lid frame for lid parts) -> screen */
  function projLid(lx, ly, lz, th) { var c = Math.cos(th * PI / 180), s = Math.sin(th * PI / 180), zz = lz * c - ly * s, yy = lz * s + ly * c; return project(lx, yy + Hb, zz - D / 2); }

  /* ---------------- the light outside the sprite: deck pool + leaking rays (solid flat bands; the pool's 3 rings may use alpha) ---------------- */
  function fx(g, rar, th, ox, oy, behind) {
    var gl = glowRamp(rar), open = clamp(th / 100, 0, 1), fl = project(0, 0, D / 2 + 14);
    if (behind) { var rx = 70 + 60 * open, ry = 14 + 10 * open; [[1, 0.18], [0.72, 0.22], [0.44, 0.3]].forEach(function (r) { g.fillStyle = gl[2]; g.globalAlpha = r[1] * (0.5 + 0.5 * Math.max(open, 0.25));
      var a = rx * r[0], b = ry * r[0]; for (var j = -R(b); j <= R(b); j++) { var w = R(a * Math.sqrt(Math.max(0, 1 - j * j / (b * b)))); g.fillRect(ox + R(fl[0]) - w, oy + R(fl[1]) + j, 2 * w, 1); } }); g.globalAlpha = 1; return; }
    var ring = function (cx, cy, rx, ry, steps) { steps.forEach(function (r) { g.fillStyle = r[2] || gl[3]; g.globalAlpha = r[1]; var a = rx * r[0], b = ry * r[0]; for (var j = -R(b); j <= R(b); j++) { var w = R(a * Math.sqrt(Math.max(0, 1 - j * j / (b * b)))); g.fillRect(ox + R(cx) - w, oy + R(cy) + j, 2 * w, 1); } }); g.globalAlpha = 1; };
    if (th < 20) { var kp = project(0, Hb - 33, D / 2 + 3); ring(kp[0], kp[1], 9, 11, [[1, 0.12], [0.66, 0.16], [0.36, 0.22, gl[4]]]); }   // light leaking through the keyhole
    if (th > 4) { var op = project(0, Hb + 6, 0); ring(op[0], op[1], 78 + 20 * open, 40 + 16 * open, [[1, 0.09], [0.74, 0.11], [0.5, 0.14]]); }   // stepped rings round the opening (hard edges, low alpha)
    if (th <= 0) return;
    /* rays out of the gap / the opening: flat wedges in 3 tones (hot core at the chest, the colour, the edge), fanning OUT to the sides so the lit lid
       and the heap stay visible; CRACKED: short slits along the seam */
    var crack = th < 20, base = project(0, Hb + 1, D / 2 - 4), angs = crack ? [-78, -66, 66, 78, -30, 30] : [-72, -58, -44, 44, 58, 72], reach = crack ? 24 : th < 60 ? 50 : 72;
    angs.forEach(function (deg, k) { var a = deg * PI / 180, side = deg < 0 ? -1 : 1, bx = ox + base[0] + side * (crack ? 18 + (k % 2) * 16 : 34 + (Math.abs(deg) - 44) * 0.5), by = oy + base[1] + (crack ? 2 : 0) - (crack ? 0 : 2);
      var tx = bx + Math.sin(a) * reach, ty = by - Math.cos(a) * reach, w0 = crack ? 1 : 2, w1 = crack ? 3 : th < 60 ? 5 : 8;
      for (var y = R(Math.min(by, ty)); y < by; y++) { var u = (by - y) / Math.max(1, by - ty), cx = bx + (tx - bx) * u, hw = w0 + (w1 - w0) * u; for (var x = R(cx - hw); x <= R(cx + hw); x++) { g.fillStyle = u < 0.3 ? gl[4] : u < 0.68 ? gl[3] : gl[2]; g.fillRect(x, y, 1, 1); } } });
  }

  /* ---------------- bake + frames ---------------- */
  var GB = {}, CACHE = {}, info = { castMs: {}, paintMs: 0 };
  function gbuf(lid, fin) { var k = lid + fin; if (!GB[k]) { var t0 = performance.now(); GB[k] = cast(LIDS[lid], fin === 'gold'); info.castMs[k] = R(performance.now() - t0); } return GB[k]; }
  /* frame(rar, lid, fin): the chest sprite alone (art px, transparent, outlined), the floor point at (OX, OY) */
  function frame(rar, lid, fin) { var k = rar + lid + fin; if (!CACHE[k]) { var t0 = performance.now(); CACHE[k] = paint(gbuf(lid, fin), rar); info.paintMs += performance.now() - t0; } return CACHE[k]; }
  /* draw onto a scene canvas (art px): pool + chest + rays; x, y = the floor point under the chest centre */
  function draw(g, rar, lid, fin, x, y) { var th = LIDS[lid]; g.imageSmoothingEnabled = false; fx(g, rar, th, R(x) - OX, R(y) - OY, true);
    /* contact shadow: two flat rings */
    g.fillStyle = '#0a0612'; [[1, 0.34], [0.8, 0.3]].forEach(function (r) { g.globalAlpha = r[1]; var a = 82 * r[0], b = 30 * r[0], c0 = project(0, 0, 0); for (var j = -R(b); j <= R(b); j++) { var w = R(a * Math.sqrt(Math.max(0, 1 - j * j / (b * b)))); g.fillRect(R(x) - OX + R(c0[0]) - w + 6, R(y) - OY + R(c0[1]) + j - 4, 2 * w, 1); } }); g.globalAlpha = 1;
    g.drawImage(frame(rar, lid, fin), R(x) - OX, R(y) - OY); fx(g, rar, th, R(x) - OX, R(y) - OY, false); }
  function bake() { var t0 = performance.now(); ['reg', 'gold'].forEach(function (f) { Object.keys(LIDS).forEach(function (l) { RARS.forEach(function (r) { frame(r, l, f); }); }); }); return R(performance.now() - t0); }
  window.CHESTART2 = { ready: true, frame: frame, draw: draw, bake: bake, info: info, RAR: RARS, LIDS: LIDS, size: { w: CW, h: CH, ox: OX, oy: OY }, ramps: RAMP, glowRamp: glowRamp };
})();
