/* pd.js: THE PAPER-DOLL ENGINE. Every sprite is a hand-typed pixel map (rows of palette letters), parsed once, recoloured by ramps,
   stacked in a fixed layer order on shared anchor points. No shape is generated: the only things code may do to a sprite are
   recolour it, mirror it, and turn it by quarter turns (all lossless). Works on any 2D canvas. */
(function () {
  'use strict';
  var PD = window.PD = { OUT: '#171a30', BUILDS: {}, ITEMS: {}, HAIR: {}, FACES: {}, FX: {}, HEADS: {}, FOES: {}, ANIMS: {} };

  /* ---- colour ramps: light, mid, dark (hand-picked, hue-shifted) ---- */
  PD.RAMPS = {
    rime: ['#f4fff8', '#b8f0dc', '#74a8b4'], gloom: ['#3fd0c0', '#1c2a38', '#0c1220'], kindle: ['#e0fff0', '#5fe0c8', '#1f9aa0'], bronze: ['#f0c878', '#c08a3c', '#7a4f20'], coral: ['#ffb08a', '#f0705a', '#b03c4a'], ember: ['#fff4b0', '#ff9a28', '#d84a14'],
    skin1: ['#ffdcb8', '#f2b488', '#c27a5c'], skin2: ['#f6c392', '#d99a62', '#a3643f'], skin3: ['#c98d5a', '#a0683c', '#6f4226'], skin4: ['#8a5a3c', '#6a3f28', '#44251a'],
    fish: ['#8fd6d0', '#4fa7b0', '#2b6f86'], shark: ['#b9c6dc', '#7f90b4', '#4d5a86'], oni: ['#f08a7a', '#c9524e', '#8a2c3c'], kelp: ['#a6d67a', '#62a852', '#2f6f44'],
    red: ['#ff6a5a', '#d8323c', '#8e1c38'], crimson: ['#e0445a', '#a81e40', '#640f33'], orange: ['#ffb04a', '#ee7a26', '#a8481c'], yellow: ['#fff08a', '#ffd034', '#d08a1e'],
    gold: ['#fff2a0', '#ffc832', '#c27a14'], green: ['#8fe06a', '#3fae4e', '#1e6e46'], olive: ['#b8b860', '#84863c', '#525626'], teal: ['#6ee0c8', '#25a79a', '#146a70'],
    sky: ['#a8e4ff', '#58b4f0', '#2a74c0'], blue: ['#6aa8ff', '#2e68d8', '#1c3c94'], navy: ['#4a5c9c', '#2a3670', '#171f48'], purple: ['#c08af8', '#8848d8', '#4c2490'],
    violet: ['#e0a0ff', '#b060e8', '#6c2ca0'], pink: ['#ffb0c8', '#f0648e', '#a8325e'], mythic: ['#ff9ab0', '#f0386e', '#96184e'], white: ['#ffffff', '#dfe6f4', '#a4aec8'],
    bone: ['#fff6dc', '#e8d8a8', '#b09868'], grey: ['#c4c8d4', '#8a90a4', '#545a72'], steel: ['#e8eef8', '#a8b4cc', '#66708e'], iron: ['#9aa2b6', '#636b84', '#3a4058'],
    black: ['#5a5e78', '#34374e', '#1e2036'], brown: ['#c08a54', '#8a5a34', '#573420'], leather: ['#a8703c', '#77481f', '#4a2a16'], tan: ['#ecd09a', '#c8a064', '#8e6a3c'],
    straw: ['#ffe890', '#e8b848', '#a87828'], wood: ['#b88850', '#8a5c30', '#5a381e'], ice: ['#f0ffff', '#a8ecff', '#5cb0e8'], fire: ['#fff4a0', '#ffa028', '#e04418'],
    dark: ['#7a4cc0', '#3c2470', '#1c1238'], bolt: ['#ffffff', '#fff27a', '#f0b020'], sea: ['#c8fff4', '#58e0d8', '#1c98b8'], blood: ['#ff8080', '#e02848', '#801030'],
    secret: ['#ffffff', '#e8f4ff', '#b8c8f0']
  };
  PD.RAR = [
    { id: 'common', name: 'Common', col: '#9aa0b0' }, { id: 'uncommon', name: 'Uncommon', col: '#4cc060' }, { id: 'rare', name: 'Rare', col: '#3c8cf0' },
    { id: 'epic', name: 'Epic', col: '#a050e8' }, { id: 'legendary', name: 'Legendary', col: '#ffc832' }, { id: 'mythical', name: 'Mythical', col: '#f0386e' }, { id: 'secret', name: 'Secret', col: '#ffffff' }];
  var FIXED = { o: PD.OUT, w: '#ffffff', k: '#0c0e1c', W: '#f6f8ff', r: '#c22c48', p: '#f08a8a', x: '#000000' };
  var GROUP = { S: ['S', 0], s: ['S', 1], z: ['S', 2], H: ['H', 0], h: ['H', 1], '7': ['H', 2], A: ['A', 0], a: ['A', 1], '1': ['A', 2], B: ['B', 0], b: ['B', 1], '2': ['B', 2],
    C: ['C', 0], c: ['C', 1], '3': ['C', 2], M: ['M', 0], m: ['M', 1], '4': ['M', 2], G: ['G', 0], g: ['G', 1], '6': ['G', 2], L: ['L', 0], l: ['L', 1], '9': ['L', 2], E: ['E', 0], e: ['E', 1], '5': ['E', 2] };
  var DEF = { S: 'skin', H: 'hair', A: 'red', B: 'white', C: 'leather', M: 'steel', G: 'gold', L: 'bolt', E: 'blue' };

  /* ---- sprites ---- */
  var nArt = 0;
  PD.art = function (rows) {                       // rows: array of strings (or one string with | between rows)
    if (rows && rows.id) return rows;
    if (typeof rows === 'string') rows = rows.split('|');
    var w = 0, i; for (i = 0; i < rows.length; i++) w = Math.max(w, rows[i].length);
    return { id: ++nArt, w: w, h: rows.length, rows: rows, px: rows.join('').replace(/[. ]/g, '').length };
  };
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function ramp(name, ctx) { if (name === 'skin') name = ctx.skin; else if (name === 'hair') name = ctx.hair; else if (name === 'eye') name = ctx.eye; return PD.RAMPS[name] || (name && name.charAt && name.charAt(0) === '#' ? [name, name, name] : (name instanceof Array ? name : PD.RAMPS.grey)); }
  var cache = {}; PD.RIM = true;
  function lighten(h) { var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r += (255 - r) * 0.45 | 0; g += (255 - g) * 0.45 | 0; b += (255 - b) * 0.45 | 0; return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }
  /* rot: quarter turns clockwise 0..3; flip: mirror left-right (applied before the turn) */
  PD.img = function (art, pal, ctx, rot, flip, mode) {
    pal = pal || {}; ctx = ctx || {}; rot = rot || 0;
    var key = art.id + '|' + rot + (flip ? 'f' : '') + (mode || '') + '|', g, cols = {};
    for (g in DEF) { var r = ramp(pal[g] || DEF[g], ctx); cols[g] = r; key += r[1]; }
    if (cache[key]) return cache[key];
    var W = rot % 2 ? art.h : art.w, H = rot % 2 ? art.w : art.h, c = cv(W, H), x = c.getContext('2d'), X, Y;
    for (Y = 0; Y < art.h; Y++) for (X = 0; X < art.rows[Y].length; X++) {
      var ch = art.rows[Y].charAt(X); if (ch === '.' || ch === ' ') continue;
      var col = FIXED[ch] || (GROUP[ch] ? cols[GROUP[ch][0]][GROUP[ch][1]] : '#ff00ff');
      if (PD.RIM && GROUP[ch] && art.rows[Y].charAt(X + 1) === 'o' && !/[^. ]/.test(art.rows[Y].charAt(X + 2) || '.') && GROUP[ch][0] !== 'L') col = GROUP[ch][1] ? cols[GROUP[ch][0]][GROUP[ch][1] - 1] : lighten(col);
      if (mode === 'white') col = '#ffffff'; else if (mode === 'sil') col = PD.OUT; else if (mode === 'gloom') col = '#101c2a'; else if (mode === 'edge') col = '#2fb0a4';
      var sx = flip ? art.w - 1 - X : X, sy = Y, dx, dy;
      if (rot === 0) { dx = sx; dy = sy; } else if (rot === 1) { dx = art.h - 1 - sy; dy = sx; } else if (rot === 2) { dx = art.w - 1 - sx; dy = art.h - 1 - sy; } else { dx = sy; dy = art.w - 1 - sx; }
      x.fillStyle = col; x.fillRect(dx, dy, 1, 1);
    }
    return (cache[key] = c);
  };
  /* where a pivot pixel ends up after flip + turn */
  PD.pivot = function (art, at, rot, flip) {
    var px = flip ? art.w - 1 - at[0] : at[0], py = at[1];
    if (rot === 1) return [art.h - 1 - py, px]; if (rot === 2) return [art.w - 1 - px, art.h - 1 - py]; if (rot === 3) return [py, art.w - 1 - px]; return [px, py];
  };

  /* layer order, back to front */
  PD.Z = { coat: 40, boots: 30,  auraB: 0, cape: 10, armF: 20, hairB: 25, tail: 28, legs: 30, torso: 40, chest: 45, trinket: 48, head: 50, face: 52, hair: 55, hat: 60, armN: 70, shoulder: 72, off: 75, weapon: 80, fingers: 82, fx: 90, auraF: 95 };
  var DIR = { ur: [0, 0], dr: [1, 0], dl: [2, 0], ul: [0, 1], r: [0, 0], d: [1, 0], l: [2, 0], u: [3, 0] };   // [quarter turns, mirror] from the base drawing (blades drawn pointing up-right, guns pointing right)

  function fr(v, tick) { return v instanceof Array && (typeof v[0] !== 'string') ? v[tick % v.length] : v; }
  function pick(frames, tick, hold) { return frames[Math.floor(tick / (hold || 1)) % frames.length]; }

  /* the display list for one figure at one animation frame. Returns {list:[{art,pal,x,y,rot,flip,z}], anchors, lying} in figure space (0,0 = ground under the feet, y grows down) */
  PD.pose = function (spec, anim, tick) {
    var B = PD.BUILDS[spec.build || 'slim'], A = PD.animOf(spec, anim), f = A.frames[((tick % A.frames.length) + A.frames.length) % A.frames.length], race = PD.RACES[spec.race] || {};
    if (A.once && tick >= A.frames.length) f = A.frames[A.frames.length - 1];
    var ctx = { skin: spec.skin || race.skin || B.skin || 'skin2', hair: (spec.hair && spec.hair.col) || 'black', eye: spec.eye || 'blue' }, list = [], an = {}, sway = Math.floor(tick / 2) % 2, gear = spec.gear || {};
    function put(art, pal, x, y, z, rot, flip) { list.push({ art: art, pal: pal, x: x, y: y, z: z, rot: rot || 0, flip: !!flip, n: list.length }); }
    var regions = { torso: {}, arm: {}, legs: {} }, k, it, r;
    for (k in B.wear || {}) regions[k] = Object.assign({}, B.wear[k]);
    ['coat', 'boots'].forEach(function (slot) { it = PD.ITEMS[gear[slot]]; if (it && it.map) for (r in it.map) regions[r] = Object.assign({}, regions[r], it.map[r]); });
    if (spec.wear) for (r in spec.wear) regions[r] = Object.assign({}, regions[r], spec.wear[r]);

    B.solve(B, f, tick, ctx, regions, put, an, spec);

    /* head-family layers: face, hair, (hat comes from gear) */
    if (an.head && !B.ownHead) {
      var hd = PD.HEADS[spec.head || race.head || 'human'], face = spec.faceOverride || f.face || 'idle';
      if (anim === 'idle' && tick % 28 === 13) face = 'blink';
      put(hd.art, { S: 'skin' }, an.head[0], an.head[1], PD.Z.head);
      var fc = (hd.faces || PD.FACES)[face] || (hd.faces || PD.FACES).idle; put(fc.art, {}, an.head[0] + fc.at[0], an.head[1] + fc.at[1], PD.Z.face);
      var hat = PD.ITEMS[gear.hat], hs = PD.HAIR[spec.hair && spec.hair.style];
      if (hs && !hd.noHair) {
        if (hs.back) put(fr(hs.back, sway), { H: 'hair' }, an.head[0] - hs.backAt[0], an.head[1] - hs.backAt[1], PD.Z.hairB);
        var top = hs.art, cy = 0; if (hat && hat.hairClip != null) { cy = hat.hairClip + hs.at[1]; top = hs['c' + cy] || (hs['c' + cy] = PD.art(hs.art.rows.slice(cy))); }
        put(top, { H: 'hair' }, an.head[0] - hs.at[0], an.head[1] - hs.at[1] + cy, PD.Z.hair);
      }
      (hd.extra || []).forEach(function (p) { part(p, {}); });
    }
    if (!B.ownHead || B.kind === 'giant') (race.extra || []).forEach(function (p) { if (B.kind !== 'giant') part(p, {}); });
    function part(p, it) {
      var a = an[p.on]; if (!a) return;
      if ((p.on === 'chest' || p.on === 'hip') && !p.any && (B.kind || 'human') !== 'human') return;       // torso overlays are drawn for one build's torso
      if (B.only && B.only.indexOf(p.on) < 0) return;
      var ph = tick + (p.phase || 0) + 1000, art = p.frames ? pick(p.frames, ph, p.hold || 4) : p.art, pal = Object.assign({}, it.pal, p.pal), rot = 0, flip = false, piv, ox = 0, oy = 0, dz = 0;
      if (p.held) { var d = (it.hold || {})[a[2]] || a[2] || 'ur'; if (it.base) { d = { ur: 'u', ul: 'u', dr: 'r', dl: 'd' }[d] || d; rot = (DIR[d][0] + (it.base === 'u' ? 1 : 0)) % 4; } else { rot = DIR[d][0]; flip = !!DIR[d][1]; } }
      if (p.flip) flip = !flip;
      if (p.flipSway && Math.floor(tick / 4) % 2) flip = !flip;
      if (p.path) { var q = p.path[ph % p.path.length]; ox = q[0]; oy = q[1]; dz = q[2] === 0 ? -1 : 0; }
      piv = PD.pivot(art, p.at || [0, 0], rot, p.flipSway ? !!p.flip : flip);
      var z = dz < 0 ? PD.Z.cape + 1 : (p.z != null ? (PD.Z[p.z] != null ? PD.Z[p.z] : p.z) : PD.Z[it.slot === 'trinket' && p.path ? 'fx' : it.slot]) + (p.dz || 0);
      put(art, pal, a[0] - piv[0] + ox, a[1] - piv[1] + oy, z, rot, flip);
    }
    for (k in gear) { it = PD.ITEMS[gear[k]]; if (it) (it.parts || []).forEach(function (p) { if (!p.when || p.when === (B.kind || 'human')) part(p, it); }); }
    /* fingers over whatever the hands hold */
    if (B.fingers) ['handF', 'handN'].forEach(function (h) { var slot = h === 'handF' ? 'weapon' : 'trinket', gi = PD.ITEMS[gear[slot]], holds = gi && !gi.noFingers && (gi.parts || []).some(function (p) { return p.on === h && p.held; }); if (h === 'handN' && !holds) { gi = PD.ITEMS[gear.weapon]; holds = gi && !gi.noFingers && (gi.parts || []).some(function (p) { return p.on === h && p.held; }); } if (an[h] && holds) put(B.fingers, { S: regions.arm.hand || 'skin' }, an[h][0] - 1, an[h][1] - 1, PD.Z.fingers + (h === 'handN' ? -6 : 0) + (an[h][3] || 0)); });
    /* frame effects (smear, hit star, orb): hand-drawn sprites placed on an anchor */
    (f.fx || []).forEach(function (e) { var a = an[e.on || 'ground'], fx = PD.FX[e.id]; if (!a || !fx) return; var w = PD.ITEMS[gear.weapon] || {}, au = PD.ITEMS[gear.aura] || {}; put(fx.art, { L: e.col || (e.cast ? (au.glow || 'sea') : (w.glow || 'white')) }, a[0] - fx.at[0] + (e.x || 0), a[1] - fx.at[1] + (e.y || 0), PD.Z.fx); });
    list.sort(function (p, q) { return p.z - q.z || p.n - q.n; });
    var lift = 0, shadow = null; for (k in gear) { it = PD.ITEMS[gear[k]]; if (it && it.lift) lift = it.lift; if (it && it.shadow) shadow = it.shadow; }
    if (lift) list.forEach(function (p) { if (!p.art.grounded) p.y -= lift; });
    return { list: list, anchors: an, lie: B.lie, shadow: shadow, lying: !!f.lying, flash: !!f.flash, ctx: ctx, dx: f.gx || 0, dy: f.gy || 0 };
  };

  /* draw: x,y = the ground point on the target canvas; s = whole-number pixel size; o.flip = face left; o.mode 'sil'|'white' */
  var tmp = null;
  PD.draw = function (g, spec, anim, tick, x, y, s, o) {
    o = o || {}; var P = PD.pose(spec, anim, tick), W = 300, H = 260, OX = 140, OY = 200, i, mode = o.mode || (P.flash ? 'white' : '');
    if (P.shadow && !o.mode && !o.noShadow) { var sh = P.shadow; var lt = Math.max(0, tick - (sh.lag || 2)), sx = x + (o.flip ? -1 : 1) * sh.dx * s, sy = y + sh.dy * s; PD.draw(g, spec, anim, lt, sx - (o.flip ? -s : s), sy - s, s, { flip: o.flip, mode: 'edge', noShadow: 1 }); PD.draw(g, spec, anim, lt, sx, sy, s, { flip: o.flip, mode: 'gloom', noShadow: 1 }); P = PD.pose(spec, anim, tick); }
    if (!tmp) tmp = cv(W, H); var t = tmp.getContext('2d'); t.clearRect(0, 0, W, H);
    for (i = 0; i < P.list.length; i++) { var p = P.list[i]; if ((o.mode === 'gloom' || o.mode === 'edge') && (p.z < PD.Z.cape || p.z >= PD.Z.fx)) continue; t.drawImage(PD.img(p.art, p.pal, P.ctx, p.rot, p.flip, mode), OX + p.x + P.dx, OY + p.y + P.dy); }
    g.imageSmoothingEnabled = false; g.save(); g.translate(x, y);
    if (o.flip) g.scale(-1, 1);
    if (P.lying) { g.translate((P.lie ? P.lie[0] : 14) * s, -(P.lie ? P.lie[1] : 7) * s); g.rotate(-Math.PI / 2); }
    g.drawImage(tmp, 0, 0, W, H, -OX * s, -OY * s, W * s, H * s);
    g.restore(); return P;
  };
  /* bust: the head and shoulders cropped from the same layers (lists, rankings). size = box in art pixels */
  PD.bust = function (g, spec, tick, x, y, s, box) {
    var P = PD.pose(spec, 'idle', tick), a = P.anchors.head, b = box || 26, i, c = cv(b, b), t = c.getContext('2d'), hd = PD.BUILDS[spec.build || 'slim'].bustAt || [5, 8];
    for (i = 0; i < P.list.length; i++) { var p = P.list[i]; if (p.z >= PD.Z.fx || p.z < PD.Z.cape || (p.z >= PD.Z.off && p.z < PD.Z.fx)) continue; t.drawImage(PD.img(p.art, p.pal, P.ctx, p.rot, p.flip), p.x - a[0] + hd[0], p.y - a[1] + hd[1]); }
    g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, b, b, x, y, b * s, b * s);
  };
  PD.animOf = function (spec, anim) { var B = PD.BUILDS[spec.build || 'slim'], st = PD.STANCES[spec.stance] || {}; return (spec.anims && spec.anims[anim]) || (B.anims ? B.anims[anim] || B.anims.idle : (B.kind !== 'chibi' && st[anim]) || PD.ANIMS[anim] || PD.ANIMS.idle); };
  PD.frames = function (spec, anim) { return PD.animOf(spec, anim).frames.length; };
  PD.rarOf = function (id) { var it = PD.ITEMS[id]; return it ? PD.RAR[it.rar || 0] : PD.RAR[0]; };
})();
