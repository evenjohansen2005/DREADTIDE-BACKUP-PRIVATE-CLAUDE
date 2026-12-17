/* THE CHEST GENOME (brief 104, 2026-12-15). A chest = 21 small integers. key(g) = 'C' + one base-36 char per gene (copy-pasteable), parse(key) back.
   window.GENOME = { F, names, random(rng), mutate(g, rng, strength), cross(a, b, rng), seeds, key(g), parse(key), rng(seed), decode(g) }
   Ordinal genes (sizes, ratios, shifts) mutate by small steps; categorical genes jump. Parts lists are SEA / PIRATE only (THE THEME LAW). */
(function () {
  'use strict';
  var N = {
    shape: ['box', 'tapered', 'barrel', 'coffer', 'strongbox', 'clam', 'footed'],
    lid: ['flat', 'dome', 'arch', 'gable', 'crown', 'stepped'],
    mat: ['oak', 'tarred', 'driftwood', 'iron', 'gold', 'silver', 'crystal', 'coral', 'blackpearl', 'bone', 'ruby', 'seaglass'],
    band: ['iron straps', 'gold trim', 'rope', 'chain', 'tentacles', 'kelp'],
    corner: ['none', 'caps', 'spikes', 'shells', 'studs'],
    lock: ['padlock', 'keyhole', 'gem eye', 'anchor', 'skull', 'beak', 'shell', 'rope knot'],
    orn: ['none', 'coins', 'barnacles', 'spires', 'coral crown', 'lure', 'sea-stars', 'pearls', 'chains', 'kelp drape', 'gem studs'],
    aura: ['none', 'glints', 'frost', 'bubbles', 'bio specks', 'arcs', 'halo'],
    col: ['material', 'COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'],
    handle: ['none', 'rope', 'ring']
  };
  /* [gene, number of values, ordinal?] */
  var F = [['w', 23, 1], ['h', 13, 1], ['shape', 7], ['lidR', 8, 1], ['lid', 6], ['mat', 12], ['lidMat', 12], ['bandN', 5, 1], ['band', 6], ['bandMat', 12],
    ['corner', 5], ['lock', 8], ['lockS', 11, 1], ['o1', 11], ['o2', 11], ['o3', 11], ['aura', 7], ['auraCol', 8], ['hue', 9, 1], ['val', 5, 1], ['handle', 3]];
  var GROUPS = [['w', 'h', 'shape'], ['lidR', 'lid'], ['mat'], ['lidMat'], ['bandN', 'band', 'bandMat'], ['corner'], ['lock', 'lockS'], ['o1'], ['o2'], ['o3'], ['aura', 'auraCol'], ['hue', 'val'], ['handle']];
  var METALS = [3, 4, 5];   // iron, gold, silver
  /* round 2: COLOUR HARMONY. body material -> the lid / band materials allowed with it (clashing mixes cannot be born; tidy() applies it) */
  var HARM = {
    oak: ['oak', 'tarred', 'iron', 'gold', 'silver'], tarred: ['tarred', 'oak', 'iron', 'gold', 'bone'], driftwood: ['driftwood', 'coral', 'seaglass', 'bone', 'iron', 'silver'],
    iron: ['iron', 'oak', 'tarred', 'silver', 'gold', 'crystal'], gold: ['gold', 'tarred', 'ruby', 'blackpearl', 'oak'], silver: ['silver', 'crystal', 'iron', 'seaglass', 'blackpearl'],
    crystal: ['crystal', 'silver', 'iron'], coral: ['coral', 'seaglass', 'bone', 'driftwood', 'gold'], blackpearl: ['blackpearl', 'gold', 'silver', 'bone'],
    bone: ['bone', 'driftwood', 'tarred', 'iron', 'coral'], ruby: ['ruby', 'gold', 'iron', 'blackpearl'], seaglass: ['seaglass', 'silver', 'driftwood', 'coral']
  };
  function okPair(mat, other) { return HARM[N.mat[mat]].indexOf(N.mat[other]) >= 0; }
  function harmonize(g) {
    var al = HARM[N.mat[g.mat]];
    if (!okPair(g.mat, g.lidMat)) g.lidMat = N.mat.indexOf(al[g.lidMat % al.length]);
    if (!okPair(g.mat, g.bandMat)) g.bandMat = N.mat.indexOf(al[g.bandMat % al.length]);
    return g;
  }

  function rng(seed) { var a = (seed >>> 0) || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function ri(r, n) { return Math.floor(r() * n) % n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function size(name) { for (var i = 0; i < F.length; i++) if (F[i][0] === name) return F[i]; return null; }

  function orn(r, p) { return r() < p ? 1 + ri(r, 10) : 0; }
  function random(r) {
    r = r || Math.random;
    var mat = ri(r, 12), g = {
      w: ri(r, 23), h: ri(r, 13), shape: ri(r, 7), lidR: ri(r, 8), lid: ri(r, 6), mat: mat,
      lidMat: r() < 0.55 ? mat : ri(r, 12), bandN: ri(r, 5), band: ri(r, 6), bandMat: r() < 0.7 ? METALS[ri(r, 3)] : ri(r, 12),
      corner: ri(r, 5), lock: ri(r, 8), lockS: ri(r, 11), o1: orn(r, 0.6), o2: orn(r, 0.35), o3: orn(r, 0.15),
      aura: r() < 0.25 ? 0 : 1 + ri(r, 6), auraCol: ri(r, 8), hue: ri(r, 9), val: ri(r, 5), handle: ri(r, 3)
    };
    return tidy(g);
  }
  /* TIDY (lead, 2026-12-15, from the first sheets: towers/rockets, busy small chests, tentacles on narrow bodies were the ugly ones):
     repairs a genome after random / mutate / cross so the ugly families cannot be born. */
  function tidy(g) {
    /* no towers: the DRAWN height (body + lid; the renderer makes a strongbox 0.74x as wide and 6 px taller) <= 0.75 x the drawn width */
    var W = 22 + g.w, sb = g.shape === 4, dw = sb ? Math.max(20, Math.round(W * 0.74)) : W;
    for (var guard = 0; guard < 40; guard++) {
      var bh = 12 + g.h + (sb ? 6 : 0), tot = bh * (1 + 0.25 + 0.05 * g.lidR);
      if (tot <= 0.75 * dw) break;
      if (g.h > 0) g.h--; else if (g.lidR > 0) g.lidR--; else { if (sb) { g.shape = 0; sb = false; dw = W; } else break; }
    }
    if (g.shape === 4 && (g.lid === 2 || g.lid === 3 || g.lid === 4)) g.lid = 1;                     // strongbox + arch/gable/crown = a rocket or a house
    if ((g.lid === 3 || g.lid === 4) && W < 32) g.lid = 1;                                           // peaked or crowned lids only on wide chests
    if (g.shape === 5 && g.lid !== 0 && g.lid !== 1) g.lid = 1;                                     // a clam takes a flat or domed shell lid
    if (g.band === 4 && W < 32) g.band = 0;                                                          // tentacle bands need room
    var orns = ['o1', 'o2', 'o3'].filter(function (n) { return g[n]; }).length, cap = W < 30 ? 1 : W < 36 ? 2 : 3;
    ['o3', 'o2', 'o1'].forEach(function (n) { if (orns > cap && g[n]) { g[n] = 0; orns--; } });         // a parts budget by size
    if (g.bandN >= 3 && orns >= 2) g.bandN = 2;                                                       // bands + ornaments: not both at full
    return harmonize(g);
  }
  function copy(g) { var o = {}; F.forEach(function (f) { o[f[0]] = g[f[0]]; }); return o; }
  function mutate(g, r, strength) {
    r = r || Math.random; strength = strength == null ? 0.2 : strength;
    var o = copy(g), changed = 0;
    function one(f) {
      var n = f[0], k = f[1];
      if (f[2]) { var step = 1 + ri(r, 2); o[n] = clamp(o[n] + (r() < 0.5 ? -step : step), 0, k - 1); }
      else if (/^o\d/.test(n)) o[n] = r() < 0.4 ? 0 : 1 + ri(r, 10);
      else if (n === 'bandMat') o[n] = r() < 0.6 ? METALS[ri(r, 3)] : ri(r, 12);
      else o[n] = ri(r, k);
    }
    F.forEach(function (f) { if (r() < strength) { one(f); changed++; } });
    while (!changed || key(o) === key(g)) { one(F[ri(r, F.length)]); changed++; if (changed > 30) break; }
    return tidy(o);
  }
  function cross(a, b, r) {
    r = r || Math.random; var o = copy(a);
    GROUPS.forEach(function (grp) { var src = r() < 0.5 ? a : b; grp.forEach(function (n) { o[n] = src[n]; }); });
    return tidy(o);
  }
  function key(g) { return 'C' + F.map(function (f) { return clamp(g[f[0]] | 0, 0, f[1] - 1).toString(36); }).join(''); }
  function parse(k) {
    k = String(k || '').trim(); if (k[0] === 'C' || k[0] === 'c') k = k.slice(1);
    if (k.length !== F.length) return null;
    var g = {};
    for (var i = 0; i < F.length; i++) { var v = parseInt(k[i], 36); if (isNaN(v) || v >= F[i][1]) return null; g[F[i][0]] = v; }
    return g;
  }
  /* the readable values chestgen uses */
  function decode(g) {
    var o = [g.o1, g.o2, g.o3].filter(function (v) { return v > 0; }).map(function (v) { return N.orn[v]; });
    return {
      w: 22 + g.w, h: 12 + g.h, shape: N.shape[g.shape], lidR: 0.25 + g.lidR * 0.05, lid: N.lid[g.lid], mat: N.mat[g.mat], lidMat: N.mat[g.lidMat],
      bandN: g.bandN, band: N.band[g.band], bandMat: N.mat[g.bandMat], corner: N.corner[g.corner], lock: N.lock[g.lock], lockS: 0.6 + g.lockS * 0.1,
      orn: o.filter(function (v, i) { return o.indexOf(v) === i; }), aura: N.aura[g.aura], auraCol: N.col[g.auraCol], hue: (g.hue - 4) * 2.5, val: (g.val - 2) * 0.05, handle: N.handle[g.handle]
    };
  }
  /* readable genome -> ints (for the seeds) */
  function enc(o) {
    function ix(list, v) { var i = list.indexOf(v); if (i < 0) throw new Error('bad gene ' + v); return i; }
    var orns = (o.orn || []).map(function (v) { return ix(N.orn, v); });
    return { w: o.w - 22, h: o.h - 12, shape: ix(N.shape, o.shape), lidR: Math.round((o.lidR - 0.25) / 0.05), lid: ix(N.lid, o.lid), mat: ix(N.mat, o.mat), lidMat: ix(N.mat, o.lidMat || o.mat),
      bandN: o.bandN || 0, band: ix(N.band, o.band || 'iron straps'), bandMat: ix(N.mat, o.bandMat || 'iron'), corner: ix(N.corner, o.corner || 'none'), lock: ix(N.lock, o.lock),
      lockS: Math.round(((o.lockS || 1) - 0.6) / 0.1), o1: orns[0] || 0, o2: orns[1] || 0, o3: orns[2] || 0, aura: ix(N.aura, o.aura || 'none'), auraCol: ix(N.col, o.auraCol || 'material'),
      hue: Math.max(0, Math.min(8, Math.round((o.hue || 0) / 2.5) + 4)), val: Math.round((o.val || 0) / 0.05) + 2, handle: ix(N.handle, o.handle || 'none') };
  }
  /* SEEDS: the five tier chests as chests.js draws them (the lead's picks) + the Kraken's chest */
  var SEEDS = [
    { name: 'regular A', g: enc({ w: 36, h: 16, shape: 'box', lidR: 0.55, lid: 'dome', mat: 'oak', bandN: 2, band: 'iron straps', bandMat: 'iron', lock: 'padlock', lockS: 0.9, handle: 'rope', aura: 'none', auraCol: 'COMMON' }) },
    { name: 'gold B', g: enc({ w: 36, h: 16, shape: 'box', lidR: 0.6, lid: 'arch', mat: 'oak', val: -0.1, hue: -5, bandN: 3, band: 'gold trim', bandMat: 'gold', lock: 'keyhole', lockS: 1.3, orn: ['coins'], aura: 'glints', auraCol: 'LEGENDARY' }) },
    { name: 'diamond B', g: enc({ w: 34, h: 16, shape: 'box', lidR: 0.3, lid: 'stepped', mat: 'crystal', lidMat: 'silver', bandN: 0, bandMat: 'silver', corner: 'caps', lock: 'keyhole', lockS: 1.1, orn: ['spires'], aura: 'frost', auraCol: 'RARE' }) },
    { name: 'ruby B', g: enc({ w: 32, h: 22, shape: 'strongbox', lidR: 0.6, lid: 'gable', mat: 'ruby', bandN: 0, bandMat: 'iron', corner: 'spikes', lock: 'gem eye', lockS: 1.6, aura: 'halo', auraCol: 'MYTHICAL', handle: 'ring' }) },
    { name: 'deep-sea A', g: enc({ w: 36, h: 14, shape: 'box', lidR: 0.6, lid: 'dome', mat: 'tarred', hue: 20, bandN: 2, band: 'iron straps', bandMat: 'iron', lock: 'keyhole', lockS: 0.8, orn: ['lure', 'barnacles', 'kelp drape'], aura: 'bio specks', auraCol: 'CALAMITY' }) },
    { name: 'kraken', g: enc({ w: 38, h: 17, shape: 'barrel', lidR: 0.5, lid: 'dome', mat: 'blackpearl', bandN: 2, band: 'tentacles', corner: 'none', lock: 'beak', lockS: 1.4, bandMat: 'gold', orn: ['coral crown', 'pearls', 'barnacles'], aura: 'bubbles', auraCol: 'CALAMITY' }) }
  ];
  SEEDS.forEach(function (s) { s.key = key(s.g); });

  window.GENOME = { F: F, names: N, HARM: HARM, harmonize: harmonize, okPair: okPair, random: random, mutate: mutate, cross: cross, key: key, parse: parse, rng: rng, decode: decode, copy: copy,
    seeds: SEEDS.map(function (s) { return s.key; }), seedNames: SEEDS.map(function (s) { return s.name; }) };
})();
