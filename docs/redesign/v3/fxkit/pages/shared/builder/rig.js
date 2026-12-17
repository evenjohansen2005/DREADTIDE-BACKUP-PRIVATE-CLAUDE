/* RIG: recipes -> parts. A character is a short RECIPE (build, head, hair, gear ids, colours); a POSE is a few joint angles.
   RIG.build(recipe, pose, opt) returns the part list MAKER.render turns into pixels. Two rigs: 'biped' (people, fish-men, giants, many-armed) and
   'serpent' (sea beasts). Angles in degrees: 0 hangs straight down, 90 points forward, 180 points up. A weapon's angle: 0 up, 90 forward. */
(function () {
  'use strict';
  var M = window.MAKER, R = window.RIG = {}, D = Math.PI / 180;
  var COL = { skin1: '#f7d6b5', skin2: '#eab58c', skin3: '#cf8e5e', skin4: '#96603e', skin5: '#63402c', fishblue: '#5f9fc4', fishteal: '#49ab9c', fishgreen: '#86ad5e', fishred: '#c9645c', fishgrey: '#8a94a4', fishpale: '#b9c9d6', zombie: '#8fae8a', stone: '#9c978b', ghostskin: '#cfe3e6', ogre: '#b07a5a', oni: '#b8443c', frog: '#6f9a4a',
    crimson: '#b7323c', navy: '#2b3c6a', marine: '#e8ebf0', seablue: '#3f6fa8', black: '#2b2d3c', brown: '#7b5337', tan: '#c8a26c', olive: '#6e7c3d', teal: '#2f8d88', plum: '#6a3d79', orange: '#d8762f', sand: '#d9c18c', wine: '#7a2539', cream: '#efe3c4', straw: '#e2c25b', pink: '#d8719a', sky: '#80b5de', forest: '#2f6a46', rust: '#9f502b', grey: '#7d8595', charcoal: '#3d4251', royal: '#4a3a9a', jade: '#3fa377', coral: '#e2705c', mustard: '#c99a2e', bloodred: '#8e1f2c', ivory: '#f3eee0', violet: '#8a5fc2', aqua: '#6fd0d6', lime: '#9bc44a',
    hcopper: '#e2671f', slate: '#46506a', sailwhite: '#efeadb', seateal: '#17a79b', indigo: '#35447f', vermilion: '#d2492f', bootbrown: '#8f5230', hblack: '#262630', hbrown: '#6b4527', hblond: '#e6c45c', hred: '#c1452f', hwhite: '#dfe4eb', hgreen: '#4b9b5b', hblue: '#3f70c0', hpink: '#e07b9d', horange: '#e08b2f', hgrey: '#8f96a3', hpurple: '#7d4fb0', hteal: '#3fb0a6',
    fin: '#2f6f96', belly: '#e9e2c6', serpgreen: '#3f8f6a', serpblue: '#3a6fb0', serpred: '#b8443c', serpdark: '#3a3f5c', serppurple: '#6b4a9a', serpbone: '#cfc8b0', water: '#bfe6f2' };
  Object.keys(COL).forEach(function (k) { M.mat(k, COL[k]); });
  // rarity: the glow colours. They are used for auras, glowing edges and gems only.
  R.RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'secret'];
  R.RARCOL = { common: '#9aa3ad', uncommon: '#4fc15c', rare: '#3f8cff', epic: '#a65cff', legendary: '#ffc23a', mythical: '#ff3d78', secret: '#ffffff' };
  R.RAR.forEach(function (r) { var c = R.RARCOL[r]; M.mat('r_' + r, c, { glow: 1 }); });
  R.AURACOL = { common: ['#ffffff', '#c9d2dc', '#7d8792', '#3c434f'], uncommon: ['#eaffd0', '#8fe66a', '#3aa34a', '#17502a'], rare: ['#e4f6ff', '#7cc4ff', '#2f74e0', '#12306e'], epic: ['#f6e6ff', '#c58cff', '#7a3fd6', '#2c1460'], legendary: ['#fffbe0', '#ffd95a', '#e68a1c', '#6e3206'], mythical: ['#ffe6ee', '#ff6f9c', '#d81e5a', '#280a1c'], secret: ['#ffffff', '#e8f4ff', '#b6c8e6', '#586a8c'] };
  M.mat('fxw', [[255, 255, 255], [190, 225, 255], [225, 242, 255], [255, 255, 255], [255, 255, 255]], { glow: 1 });
  M.mat('fxdark', [[20, 10, 30], [40, 14, 50], [70, 20, 70], [120, 30, 90], [255, 255, 255]], { glow: 1 });

  // ---------- builds: proportions in art pixels for a figure of scale 1 (the hero is about 56 tall with hair)
  var B = R.BUILDS = {
    hero:   { headW: 14, headH: 13, neck: 1.5, shW: 15, chW: 12, waW: 9, hipW: 10, torso: 14, aU: 8, aL: 8, rA: [2.7, 2.3, 2.0], lU: 10.5, lL: 10.5, rL: [3.3, 2.7, 2.2], foot: 5.5, st: [-5, 5] },
    slim:   { headW: 13, headH: 13, neck: 2, shW: 12, chW: 10, waW: 7.5, hipW: 8.5, torso: 14, aU: 8.5, aL: 8.5, rA: [2.1, 1.9, 1.7], lU: 12, lL: 12, rL: [2.7, 2.2, 1.9], foot: 5, st: [-4, 5] },
    stout:  { headW: 15, headH: 13, neck: .5, shW: 18, chW: 17, waW: 18, hipW: 16, torso: 15, aU: 7.5, aL: 7, rA: [3.4, 3, 2.6], lU: 7, lL: 7, rL: [4, 3.4, 2.8], foot: 6.5, st: [-6, 6] },
    brute:  { headW: 14, headH: 13, neck: .5, shW: 25, chW: 20, waW: 13, hipW: 13, torso: 18, aU: 11, aL: 11, rA: [5, 4.2, 3.8], lU: 10, lL: 10, rL: [4.6, 3.6, 3], foot: 7.5, st: [-8, 8], hand: 'H' },
    kid:    { headW: 14, headH: 13, neck: 1, shW: 11, chW: 9.5, waW: 8, hipW: 8.5, torso: 10, aU: 6, aL: 6, rA: [2.2, 2, 1.8], lU: 7, lL: 7, rL: [2.7, 2.3, 2], foot: 5, st: [-4, 4] },
    lanky:  { headW: 12, headH: 12, neck: 2, shW: 14, chW: 10, waW: 7, hipW: 8, torso: 15, aU: 11, aL: 11, rA: [2.1, 1.8, 1.6], lU: 14.5, lL: 14.5, rL: [2.6, 2.1, 1.8], foot: 6, st: [-6, 7] },
    chunk:  { headW: 22, headH: 20, neck: 0, shW: 17, chW: 14, waW: 11, hipW: 12.5, torso: 13, aU: 7, aL: 7, rA: [2.7, 2.5, 2.4], lU: 9, lL: 9, rL: [4.2, 3.7, 3.3], foot: 8, st: [-9, 9], hand: 'H' },
    chunkG: { headW: 22, headH: 20, neck: 0, shW: 22, chW: 18, waW: 13, hipW: 13.5, torso: 17, aU: 8.5, aL: 8.5, rA: [4.2, 3.7, 3.3], lU: 10.5, lL: 10.5, rL: [4.5, 3.8, 3.3], foot: 8, st: [-7, 8], hand: 'H' },
    chunkS: { headW: 22, headH: 20, neck: 0, shW: 13, chW: 11, waW: 9, hipW: 10, torso: 13, aU: 7, aL: 7, rA: [2.6, 2.3, 2.1], lU: 9.5, lL: 9.5, rL: [3.1, 2.7, 2.4], foot: 6, st: [-5, 6] },
    chunkB: { headW: 22, headH: 20, neck: 0, shW: 30, chW: 25, waW: 17, hipW: 16, torso: 19, aU: 11, aL: 11, rA: [6, 5.2, 4.6], lU: 9, lL: 9, rL: [5.2, 4.4, 3.8], foot: 9, st: [-10, 10], hand: 'H' },
    chunkF: { headW: 22, headH: 20, neck: 0, shW: 22, chW: 22, waW: 24, hipW: 20, torso: 16, aU: 7.5, aL: 7, rA: [4.2, 3.8, 3.4], lU: 6, lL: 6, rL: [4.8, 4.2, 3.6], foot: 8, st: [-8, 8], hand: 'H' },
    chunkK: { headW: 22, headH: 20, neck: 0, shW: 11, chW: 10, waW: 9, hipW: 9.5, torso: 9, aU: 5, aL: 5, rA: [2.4, 2.2, 2], lU: 5.5, lL: 5.5, rL: [2.9, 2.6, 2.3], foot: 5.5, st: [-4, 5] },
    mini:   { headW: 22, headH: 20, neck: 0, shW: 11, chW: 10, waW: 9.5, hipW: 9.5, torso: 7, aU: 3.6, aL: 3.4, rA: [2.2, 2.1, 2], lU: 3, lL: 3, rL: [2.6, 2.5, 2.4], foot: 4.5, st: [-3.5, 3.5], wk: .6, chibi: 1 },
    chibi:  { headW: 14, headH: 13, neck: 0, shW: 9, chW: 8.5, waW: 8, hipW: 8, torso: 6.5, aU: 3.2, aL: 3.2, rA: [1.9, 1.8, 1.7], lU: 2.6, lL: 2.6, rL: [2.2, 2.1, 2], foot: 4, st: [-3, 3], wk: .55, chibi: 1 },
    real:   { headW: 10, headH: 10, neck: 2, shW: 15, chW: 12, waW: 9, hipW: 10, torso: 16, aU: 10, aL: 10, rA: [2.5, 2.1, 1.8], lU: 14, lL: 14, rL: [3.2, 2.5, 2], foot: 6, st: [-5, 6] },
    toon:   { headW: 18, headH: 16, neck: .5, shW: 13, chW: 11, waW: 9.5, hipW: 10, torso: 10, aU: 6, aL: 6, rA: [2.4, 2.2, 2], lU: 6.5, lL: 6.5, rL: [3, 2.6, 2.3], foot: 5.5, st: [-4, 5] },
    shonen: { headW: 14, headH: 13, neck: 1.5, shW: 14, chW: 11, waW: 8, hipW: 9.5, torso: 12, aU: 8.5, aL: 8.5, rA: [2.5, 2.1, 1.9], lU: 13, lL: 13, rL: [3.2, 2.5, 2.1], foot: 6.5, st: [-6, 6] }
  };
  // race = THE BODY: a preset under the recipe (proportions, skin, one feature that never hides under gear)
  R.RACES = { human: {}, seaborn: { skin: 'fishteal', ears: 'fin', finM: 'fin', marks: [['gill', -.42, .3]], noear: 1, webbed: 1 }, skyborn: { wingS: 1, skin: 'skin1' }, giant: { build: 'chunkG', skin: 'skin3' }, beastborn: { earsB: 1, tail: 2, skin: 'skin4', tailM: 'hbrown' }, oldline: { marks: [['mark', .5, -.05]], eyes: 'r_legendary' } };
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  function dir(a) { return [Math.sin(a * D), Math.cos(a * D)]; }
  function sway(ph, k, amp) { return Math.sin(6.2832 * (ph - k * .22)) * amp * k; }

  // ---------- weapons: built standing (pointing up) on the pixel grid by pixel rules, with hand-made heads; turned only in pixel-true steps
  var wcache = {};
  R.weapon = function (o, wk) {
    wk = wk || 1; var key = JSON.stringify(o) + wk; if (wcache[key]) return wcache[key];
    var g = {}, x, y, i, ax = 0, ay = 0; function put(X, Y, ch) { g[X + ',' + Y] = ch; }
    if (o.k === 'blade') {
      var len = Math.max(4, Math.round(o.len * wk)), w = Math.max(1, Math.round((o.w || 2) * (wk < 1 ? .75 : 1))), tip = Math.min(len, Math.round((o.tip || w * 1.6) * (wk < 1 ? .7 : 1))), cur = (o.curve || 0) * wk, gl = Math.max(2, Math.round((o.gl || 4) * (wk < 1 ? .6 : 1))), dbl = o.edge === 'double';
      for (i = 0; i < len; i++) { var wi = i >= len - tip ? Math.max(1, Math.round(w * (len - i) / tip)) : w + (o.belly && i / len > .5 && i < len - tip ? 1 : 0), off = Math.round(cur * (i / len) * (i / len)), xl = dbl ? -Math.floor(wi / 2) : (w - wi) - Math.floor(w / 2) - off + (o.belly && wi > w ? 0 : 0);
        if (!dbl && o.clip) xl = -Math.floor(w / 2) - off;                                    // a clip point: the back runs to the tip
        for (x = 0; x < wi; x++) { var ch = dbl ? (wi === 1 ? '3' : x === 0 ? '3' : x === wi - 1 ? '1' : x === Math.floor(wi / 2) ? (o.glow ? 'G' : '4') : x < wi / 2 ? '3' : '2') : (o.clip ? (x === 0 ? (o.glow ? 'G' : '4') : x === wi - 1 ? '1' : x === 1 ? '3' : '2') : (x === wi - 1 ? (o.glow ? 'G' : '4') : x === 0 && wi > 1 ? '1' : x === wi - 2 && wi > 2 ? '3' : '2'));
          if (o.serr && !dbl && x === wi - 1 && i % 3 === 1 && i < len - tip) continue; put(xl + x + (o.clip ? 0 : 0), -1 - i, ch); }
        if (o.rune && i > 2 && i < len - tip && i % 4 === 0) put(dbl ? 0 : -Math.floor(w / 2) - off + Math.floor(wi / 2) - (wi > 2 ? 0 : 0), -1 - i, 'H');
      }
      var hw = Math.ceil(w / 2) + (o.guard === 'bar' || o.guard === 'cross' ? 2 : 1), gx0 = -Math.floor(w / 2);
      if (o.guard === 'bar' || o.guard === 'cross') { for (x = gx0 - 2; x < gx0 + w + 2; x++) put(x, 0, x === gx0 - 2 || x === gx0 + w + 1 ? 'b' : 'd'); if (o.guard === 'cross') { put(gx0 - 3, -1, 'c'); put(gx0 + w + 2, -1, 'c'); put(gx0 - 3, 0, 'b'); put(gx0 + w + 2, 0, 'b'); } }
      else if (o.guard === 'cup') { for (x = gx0 - 1; x < gx0 + w + 2; x++) put(x, 0, 'd'); for (y = 1; y <= gl; y++) put(gx0 + w + 1, y, y === gl ? 'b' : 'c'); put(gx0 + w, gl, 'b'); }
      else if (o.guard === 'tsuba') { for (x = gx0 - 1; x < gx0 + w + 1; x++) put(x, 0, 'c'); }
      else if (o.guard === 'wing') { for (x = gx0 - 3; x < gx0 + w + 3; x++) put(x, 0, 'd'); put(gx0 - 3, -1, 'd'); put(gx0 - 4, -2, 'c'); put(gx0 + w + 2, -1, 'd'); put(gx0 + w + 3, -2, 'c'); put(gx0 - 4, -1, 'c'); put(gx0 + w + 3, -1, 'c'); put(0, 0, 'G'); }
      var gw = w >= 3 ? 2 : Math.min(2, w), gxx = dbl ? -Math.floor(gw / 2) : gx0 + Math.floor((w - gw) / 2);
      for (y = 1; y <= gl; y++) for (x = 0; x < gw; x++) put(gxx + x, y, (y % 2 ? 'x' : 'q'));
      for (x = 0; x < gw; x++) put(gxx + x, gl + 1, x ? 'b' : 'd'); if (o.pommel) { put(gxx, gl + 2, 'G'); }
      ax = gxx; ay = Math.round(gl * .5);
    } else if (o.k === 'pole') {
      var L = Math.round(o.len * wk), hd = M.STAMPS[o.head], hold = Math.round(L * (o.hold === undefined ? .35 : o.hold));
      for (y = 0; y < L; y++) { put(0, -y, y % 5 === 4 && o.bands ? 'b' : 'x'); put(1, -y, y % 5 === 4 && o.bands ? 'b' : 'q'); }
      if (hd) for (y = 0; y < hd.h; y++) for (x = 0; x < hd.w; x++) { var c2 = hd.rows[y].charAt(x); if (c2 !== '.') put(x - hd.ax + (o.hx || 0), -L + 1 + (y - hd.ay) + (o.hy || 0), c2); }
      if (o.butt) { put(0, 1, 'd'); put(1, 1, 'b'); }
      ax = 0; ay = -hold;
    } else { var s0 = M.STAMPS[o.s]; for (y = 0; y < s0.h; y++) for (x = 0; x < s0.w; x++) { var c3 = s0.rows[y].charAt(x); if (c3 !== '.') put(x - s0.ax, y - s0.ay, c3); } }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, k; for (k in g) { var q = k.split(','); x0 = Math.min(x0, +q[0]); x1 = Math.max(x1, +q[0]); y0 = Math.min(y0, +q[1]); y1 = Math.max(y1, +q[1]); }
    var rows = []; for (y = y0; y <= y1; y++) { var r = ''; for (x = x0; x <= x1; x++) r += g[x + ',' + y] || '.'; rows.push(r); }
    return (wcache[key] = { rows: rows, w: x1 - x0 + 1, h: y1 - y0 + 1, ax: ax - x0, ay: ay - y0, name: key });
  };

  // ---------- heads, hair, hats: shapes in HEAD UNITS (u: -1 back of the head .. 1 the face side, v: -1 crown .. 1 chin). A third number = how much it sways.
  var HEADS = R.HEADS = {
    hero:   [[-.96, -.3], [-.72, -.86], [0, -1], [.72, -.86], [.98, -.3], [.98, .3], [.66, .84], [.18, 1], [-.5, .82], [-.92, .34]],
    round:  [[-1, 0], [-.72, -.74], [0, -1], [.72, -.74], [1, 0], [.72, .74], [0, 1], [-.72, .74]],
    square: [[-1, -.5], [-.82, -.98], [.82, -.98], [1, -.4], [1.02, .5], [.8, 1], [-.62, 1], [-1, .5]],
    jaw:    [[-.9, -.5], [-.7, -.98], [.7, -.98], [.92, -.4], [1.08, .45], [.9, 1.02], [-.5, 1.04], [-1.02, .5]],
    long:   [[-.9, -.4], [-.66, -.94], [.1, -1.04], [.74, -.84], [.94, -.2], [.9, .5], [.56, 1.06], [.1, 1.14], [-.5, .8], [-.86, .3]],
    shark:  [[-1, -.1], [-.7, -.85], [.1, -1], [.9, -.7], [1.55, -.2], [1.75, .12], [1.2, .34], [1.0, .8], [.2, 1], [-.7, .8]],
    skull:  [[-1, -.2], [-.74, -.84], [0, -1], [.74, -.84], [1, -.2], [.9, .34], [.6, .5], [.56, .98], [-.3, .98], [-.4, .5], [-.86, .36]],
    beast:  [[-1, -.3], [-.7, -.9], [.2, -1], [.9, -.6], [1.5, -.1], [1.6, .4], [1.1, .8], [.2, 1], [-.7, .8], [-1, .2]],
    octo:   [[-1.1, -.6], [-.8, -1.4], [0, -1.6], [.8, -1.4], [1.1, -.6], [.95, .2], [.6, .8], [0, .9], [-.6, .8], [-.95, .2]],
    frog:   [[-1.1, 0], [-.8, -.7], [-.3, -.95], [.5, -.95], [1.2, -.5], [1.4, .1], [1.2, .7], [.2, .95], [-.8, .7]],
    bird:   [[-1, 0], [-.72, -.74], [0, -1], [.72, -.8], [1, -.1], [.8, .6], [0, 1], [-.72, .74]]
  };
  var HAIR = R.HAIR = {
    bald: [],
    spiky: [{ z: 1, q: [[-1.12, .12], [-1.55, -.3], [-1.08, -.5], [-1.4, -1.02], [-.78, -1], [-.72, -1.6], [-.2, -1.16], [.16, -1.66], [.46, -1.12], [1, -1.36], [.9, -.74], [1.1, -.4], [.62, -.52], [.3, -.28], [.02, -.56], [-.36, -.32], [-.6, -.6], [-.8, -.1], [-.92, .34]] }],
    short: [{ z: 1, sm: 1, q: [[-1.06, .16], [-1.12, -.5], [-.7, -1.08], [0, -1.22], [.72, -1.06], [1.06, -.5], [.96, -.26], [.5, -.52], [0, -.46], [-.5, -.42], [-.82, 0]] }],
    slick: [{ z: 1, q: [[-1, .3], [-1.56, .16], [-1.2, -.2], [-1.7, -.5], [-1.1, -.72], [-.6, -1.12], [.2, -1.2], [.9, -.92], [1.06, -.46], [.4, -.7], [-.3, -.6], [-.72, -.2]] }],
    long: [{ z: -1, sm: 1, q: [[-.9, -.8], [-1.3, -.2], [-1.4, .8], [-1.56, 1.9, 1], [-1.0, 2.1, 1], [-.5, 1.7, .6], [-.3, .5], [.2, -.6]] }, { z: 1, sm: 1, q: [[-1.06, .3], [-1.14, -.5], [-.7, -1.08], [0, -1.22], [.72, -1.06], [1.06, -.5], [1, -.1], [.6, -.56], [.1, -.4], [-.5, -.46], [-.8, .1]] }],
    pony: [{ z: -1, q: [[-.8, -.8], [-1.5, -1.0], [-2.1, -.4, .6], [-2.3, .9, 1], [-1.8, 1.3, 1], [-1.6, .2, .5], [-1.0, -.3]], sm: 1 }, { z: 1, sm: 1, q: [[-1.06, .16], [-1.12, -.5], [-.7, -1.08], [0, -1.22], [.72, -1.06], [1.06, -.5], [.96, -.26], [.5, -.52], [0, -.46], [-.5, -.42], [-.82, 0]] }],
    mohawk: [{ z: 1, q: [[-.94, -.5], [-1.2, -1.24], [-.62, -1.06], [-.56, -1.7], [-.04, -1.26], [.2, -1.86], [.5, -1.22], [.96, -1.5], [.8, -.84], [0, -.98], [-.6, -.84]] }],
    afro: [{ z: -1, e: [-.12, -.5, 1.5, 1.34] }, { z: 1, sm: 1, q: [[-1.1, .1], [-1.3, -.7], [-.7, -1.3], [.1, -1.42], [.9, -1.2], [1.2, -.6], [.9, -.34], [.3, -.6], [-.4, -.5], [-.84, -.04]] }],
    topknot: [{ z: 1, e: [-.1, -1.46, .4, .36] }, { z: 1, sm: 1, q: [[-1.06, .16], [-1.12, -.5], [-.7, -1.08], [0, -1.2], [.72, -1.06], [1.06, -.5], [.9, -.4], [.3, -.7], [-.4, -.56], [-.82, 0]] }],
    wild: [{ z: -1, q: [[-.6, -1], [-1.2, -1.5], [-1.2, -.9], [-1.9, -.9], [-1.5, -.3], [-2.2, .1, .5], [-1.6, .4], [-2.1, 1.1, 1], [-1.3, 1], [-1.4, 1.7, 1], [-.7, 1.2], [-.5, .2]] }, { z: 1, q: [[-1.12, .12], [-1.5, -.34], [-1.08, -.5], [-1.4, -1.1], [-.78, -1], [-.72, -1.6], [-.2, -1.16], [.16, -1.6], [.46, -1.12], [1, -1.3], [.9, -.74], [1.1, -.4], [.62, -.52], [.3, -.28], [.02, -.56], [-.36, -.32], [-.6, -.6], [-.8, -.1], [-.92, .34]] }],
    bob: [{ z: 1, sm: 1, q: [[-1.16, .7], [-1.2, -.5], [-.7, -1.12], [0, -1.24], [.72, -1.08], [1.1, -.5], [1.06, .2], [.86, -.3], [.3, -.6], [-.3, -.5], [-.7, -.1], [-.8, .74]] }],
    fin: [{ z: -1, q: [[-.5, -.9], [-.9, -1.9], [-1.3, -1.1], [-1.1, -.4]] }],
    tufts: [{ z: 1, q: [[-1.1, 0], [-1.5, -.2], [-1.1, -.5], [-.9, -.9], [-.7, -.5], [-.86, .2]] }]
  };
  R.HAIRST = { gale: { s: 'hr_gale' }, crop: { s: 'hr_crop' }, tail: { s: 'hr_tail' }, mop: { s: 'hr_mop' }, bob: { s: 'hr_bob' }, buns: { s: 'hr_buns' }, crest: { s: 'hr_crest' }, long: { s: 'hr_long' } };
  var BEARD = { full: [[-.3, .3], [1, .26], [1.04, .8], [.5, 1.5], [-.1, 1.1]], goatee: [[.2, .78], [.8, .78], [.56, 1.5]], long: [[-.2, .4], [1, .3], [1, .9], [.7, 2.3, 1], [.3, 2.2, 1], [-.1, 1.2]], stache: [[.1, .34], [1.16, .3], [1.3, .7], [.7, .52], [.1, .6]], chops: [[-.86, 0], [-.3, .1], [.1, .9], [-.4, .9], [-.9, .5]] };
  /* hats: lists of pieces. m: which colour of the item (c main, t trim, b band, p plume, or a material name); st: a stamp at [u, v] */
  var HATS = R.HATS = {
    none: [],
    souwester: [{ q: [[-1.02, -.46], [-.98, -1.06], [-.44, -1.38], [.4, -1.38], [.94, -1.06], [1.02, -.5]], sm: 3, m: 'c', id: 'crown' }, { q: [[-1.2, -.8], [1.2, -.8], [1.2, -.6], [-1.2, -.6]], m: 'b', in: 'crown' }, { q: [[-2.0, .12], [-1.25, -.66], [1.05, -.7], [1.62, -.42], [1.0, -.38], [-1.05, -.3], [-1.5, .2]], m: 'c', z: .5 }],
    shako: [{ q: [[-.92, -.5], [-1.0, -1.9], [1.0, -1.96], [.92, -.5]], m: 'c', id: 'crown' }, { q: [[-1.2, -.86], [1.2, -.86], [1.2, -.5], [-1.2, -.5]], m: 'b', in: 'crown' }, { q: [[.5, -.62], [1.7, -.5], [1.66, -.32], [.9, -.34]], m: 't', z: .5 }, { st: 'gem', at: [.3, -1.3] }],
    kepi: [{ q: [[-1.07, -.44], [-1.0, -1.22], [-.8, -1.3], [.86, -1.34], [1.02, -1.24], [1.09, -.5]], m: 'c', id: 'crown' }, { q: [[-1.3, -.74], [1.3, -.78], [1.3, -.48], [-1.3, -.44]], m: 'b', in: 'crown' }, { q: [[.5, -.6], [1.7, -.5], [1.66, -.3], [.9, -.38]], m: 't', z: .5 }, { st: 'anchorE', at: [.35, -1.0] }],
    bandana: [{ q: [[-1.1, -.22], [-1.04, -.8], [-.5, -1.14], [.3, -1.16], [.92, -.82], [1.1, -.3]], sm: 3, m: 'c' }, { z: -1, q: [[-1, -.5], [-1.5, -.3, .5], [-2.0, .2, 1], [-1.6, .3, 1], [-1.2, -.1, .4]], m: 'c' }, { z: -1, q: [[-1, -.4], [-1.3, .1, .5], [-1.5, .8, 1], [-1.1, .6, 1], [-.9, -.1]], m: 'c' }],
    straw: [{ q: [[-.86, -.5], [-.82, -1.2], [-.3, -1.5], [.4, -1.5], [.86, -1.2], [.92, -.5]], sm: 3, m: 'c', id: 'crown' }, { q: [[-1.2, -.86], [1.2, -.86], [1.2, -.62], [-1.2, -.62]], m: 'b', in: 'crown' }, { e: [.04, -.52, 1.8, .26], m: 'c', z: .5 }],
    cap: [{ q: [[-1.08, -.42], [-1.08, -1.0], [-.6, -1.32], [.5, -1.32], [1.02, -1.06], [1.08, -.5]], sm: 3, m: 'c', id: 'crown' }, { q: [[-1.3, -.72], [1.3, -.72], [1.3, -.44], [-1.3, -.44]], m: 'b', in: 'crown' }, { q: [[.5, -.6], [1.8, -.5], [1.76, -.3], [.9, -.38]], m: 't', z: .5 }, { st: 'gull', at: [.3, -1.0], m: 't' }],
    tricorn: [{ q: [[-.8, -.9], [-.7, -1.5], [0, -1.72], [.76, -1.46], [.86, -.9]], sm: 3, m: 'c' }, { q: [[-1.95, -.96], [-1.2, -.6], [0, -.48], [1.3, -.58], [2.05, -1.0], [1.2, -.98], [.6, -1.12], [-.5, -1.12], [-1.1, -.98]], m: 'c', z: .5, id: 'brim' }, { q: [[-1.95, -.96], [-1.2, -.6], [0, -.48], [1.3, -.58], [2.05, -1.0], [1.2, -.98], [.6, -1.12], [-.5, -1.12], [-1.1, -.98]], m: 't', z: .6, outUp: .17 }],
    bicorne: [{ q: [[-2.15, -.66], [-1.5, -1.5], [-.5, -2.0], [.5, -2.0], [1.6, -1.5], [2.25, -.62], [1.0, -.78], [0, -.52], [-1.0, -.78]], sm: 3, m: 'c', z: .5, id: 'brim' }, { q: [[-2.15, -.66], [-1.5, -1.5], [-.5, -2.0], [.5, -2.0], [1.6, -1.5], [2.25, -.62], [1.0, -.78], [0, -.52], [-1.0, -.78]], sm: 3, m: 't', z: .6, outUp: .2 }, { st: 'skull', at: [.1, -1.3] }, { z: -1, q: [[-.9, -1.7], [-1.7, -2.5, .4], [-2.7, -2.3, 1], [-3.0, -1.5, 1], [-2.2, -1.7, .7], [-1.4, -1.3, .2]], sm: 3, m: 'p' }],
    helm: [{ q: [[-1.14, -.16], [-1.12, -.9], [-.5, -1.27], [.4, -1.27], [1.08, -.9], [1.17, -.22]], sm: 3, m: 'c' }, { q: [[.5, -.3], [.86, -.3], [.8, .34], [.6, .34]], m: 'c', z: .5 }, { q: [[-.9, -.9], [-1.7, -1.3], [-1.95, -2.3], [-1.36, -1.56], [-.7, -1.16]], m: 'bone', z: .6 }, { q: [[.8, -.96], [1.6, -1.3], [1.95, -2.3], [1.3, -1.56], [.6, -1.2]], m: 'bone', z: .6 }],
    crown: [{ st: 'crown', at: [0, -.86] }],
    kasa: [{ q: [[-2.0, -.36], [-.1, -1.56], [.2, -1.56], [2.1, -.4], [0, -.22]], m: 'c', z: .5, n: [-.3, -.4] }, { q: [[-.3, -1.5], [.4, -1.5], [.3, -1.2], [-.2, -1.2]], m: 't', z: .6 }],
    hood: [{ z: -1, q: [[-1.3, .9], [-1.4, -.6], [-.8, -1.3], [.1, -1.42], [.9, -1.1], [.6, -.9], [-.4, -.8], [-.8, 0], [-.7, 1]], sm: 3, m: 'c' }, { q: [[-1.2, .5], [-1.3, -.6], [-.76, -1.26], [.1, -1.4], [.96, -1.1], [1.2, -.5], [.7, -.74], [0, -.8], [-.56, -.5], [-.76, .5]], sm: 3, m: 'c' }],
    turban: [{ q: [[-1.2, -.3], [-1.24, -.9], [-.6, -1.4], [.4, -1.46], [1.1, -1.0], [1.2, -.36]], sm: 3, m: 'c', id: 'crown' }, { q: [[-1.3, -.8], [1.3, -.4], [1.3, -.24], [-1.3, -.62]], m: 't', in: 'crown' }, { st: 'gem', at: [.5, -.8] }],
    tophat: [{ q: [[-.8, -.7], [-.86, -2.0], [.86, -2.0], [.8, -.7]], m: 'c', id: 'crown' }, { q: [[-1.2, -1.0], [1.2, -1.0], [1.2, -.7], [-1.2, -.7]], m: 'b', in: 'crown' }, { e: [0, -.62, 1.5, .2], m: 'c', z: .5 }],
    horns: [{ q: [[-.8, -.7], [-1.6, -1.0], [-1.9, -2.0], [-1.3, -1.3], [-.6, -1.0]], m: 'bone', z: .6 }, { q: [[.7, -.8], [1.5, -1.0], [1.9, -2.0], [1.2, -1.3], [.5, -1.06]], m: 'bone', z: .6 }],
    beret: [{ q: [[-1.3, -.6], [-1.2, -1.1], [-.3, -1.34], [.8, -1.2], [1.14, -.7], [.9, -.5], [-.6, -.44]], sm: 3, m: 'c' }],
    visor: [{ q: [[-1.08, -.3], [-1.04, -.86], [-.5, -1.2], [.3, -1.2], [.94, -.86], [1.1, -.36]], sm: 3, m: 'c' }, { q: [[.4, -.5], [1.9, -.34], [1.8, -.16], [.9, -.26]], m: 't', z: .5 }],
    flame: [{ st: 'crownBig', at: [0, -.84] }, { z: -1, flame: 1, m: 'G' }]
  };
  HATS.sunhat = [{ st: 'pd_sunbicorne', at: [0, -.46] }]; HATS.krakencrown = [{ st: 'pd_krakencrown', at: [0, -.5] }];
  R.hatCut = { sunhat: -.6, krakencrown: -.5, souwester: -.44, shako: -.5, kepi: -.44, none: -.62, straw: -.56, cap: -.44, tricorn: -.6, bicorne: -.6, helm: -.2, kasa: -.34, hood: 9, turban: -.3, tophat: -.66, bandana: -.24, beret: -.46, visor: -.3 };   // hair above this line is under the hat

  // ---------- the biped
  R.biped = function (rc, P, opt) {
    opt = opt || {}; rc = mix(R.RACES[rc.race || 'human'], rc); var b = mix(B[rc.build || 'chunk'], rc.prop), s = rc.scale || 1, parts = [], it = opt.items || R.ITEMS || {}, k;
    function gear(v) { return typeof v === 'string' ? it[v] : v; }
    var hat = gear(rc.hat), top = gear(rc.coat) || gear(rc.top) || { k: 'bare' }, bot = mix(mix(top.legs || { c: 'brown', len: 1 }, gear(rc.bottom)), gear(rc.boots)), wpn = gear(rc.weapon), off = gear(rc.off), own = 'body', tr = gear(rc.trinket), skin = rc.skin || 'skin2';
    ['shW', 'chW', 'waW', 'hipW', 'torso', 'aU', 'aL', 'lU', 'lL', 'foot', 'neck'].forEach(function (n) { b[n] *= s; }); b.rA = b.rA.map(function (v) { return v * s; }); b.rL = b.rL.map(function (v) { return v * s; }); b.st = b.st.map(function (v) { return v * s; });
    if (top.tint) { if (rc.colorA) top = mix(top, { sash: rc.colorA }); if (rc.colorB) bot = mix(bot, { c: rc.colorB }); }     // the player's two colours on the base outfit
    if (rc.headK) { b.headW *= rc.headK; b.headH *= rc.headK; }
    P = mix({ px: 0, py: 0, lean: 3, twist: 0, nod: 0, hx: 0, hy: 0, aF: [-25, 62], aB: [50, 128], fF: [0, 0], fB: [0, 0], w: 27, ow: 0, hF: 'grip', hB: 'fist', ph: 0, wind: 1, drag: 0 }, P);
    var ph = P.ph, wind = P.wind;
    function add(p) { p.own = own; parts.push(p); return p; }
    function cap(a, r0, c, r1, m, z, g, e) { return add(mix({ t: 'cap', x0: a[0], y0: a[1], r0: r0, x1: c[0], y1: c[1], r1: r1, m: m, z: z, g: g }, e)); }
    function poly(q, m, z, g, e) { return add(mix({ t: 'poly', q: q, m: m, z: z, g: g }, e)); }
    function ell(c, rx, ry, m, z, g, e) { return add(mix({ t: 'ell', x: c[0], y: c[1], rx: rx, ry: ry, m: m, z: z, g: g }, e)); }
    function band(p0, d, len, r, m, z, g) { var nx = -d[1], ny = d[0]; return poly([[p0[0] + nx * r, p0[1] + ny * r], [p0[0] - nx * r, p0[1] - ny * r], [p0[0] - nx * r + d[0] * len, p0[1] - ny * r + d[1] * len], [p0[0] + nx * r + d[0] * len, p0[1] + ny * r + d[1] * len]], m, z, g, { n: [nx * .5, ny * .5] }); }
    function st(name, c, m, z, g, e) { var sp = typeof name === 'string' ? M.STAMPS[name] : name; if (!sp) return null; return add(mix({ t: 'st', s: sp, x: Math.round(c[0]) - (e && e.tl ? 0 : sp.ax), y: Math.round(c[1]) - (e && e.tl ? 0 : sp.ay), m: m, z: z, g: g }, e)); }
    // --- skeleton
    var tl0 = b.torso, legLen = b.lU + b.lL, ank = 1.6 * Math.min(1.6, s), pel = [P.px * s, -(legLen + ank) * .985 + P.py * s], U = [Math.sin(P.lean * D), -Math.cos(P.lean * D)], Rv = [Math.cos(P.lean * D), Math.sin(P.lean * D)];
    function T(u, t) { return [pel[0] + Rv[0] * u + U[0] * t, pel[1] + Rv[1] * u + U[1] * t]; }
    var tw = P.twist * b.shW * .3, tl = b.torso, ch = T(0, tl), sF = T(-b.shW * .36 + tw, tl - 1.6 * s), sB = T(b.shW * .36 - tw * .6, tl - 1.4 * s);
    var a = b.headW / 2, hb = b.headH / 2, hc = [ch[0] + U[0] * (b.neck + hb - 1) + Rv[0] * (1 + .4 * s) + P.hx, ch[1] + U[1] * (b.neck + hb - 1) + P.hy], cn = Math.cos(P.nod * D), sn = Math.sin(P.nod * D);
    hc = [Math.round(hc[0]) + (b.headW % 2 ? .5 : 0), Math.round(hc[1]) + (b.headH % 2 ? .5 : 0)];
    function H(u, v, kk) { var x = u * a, y = v * hb, sx = kk ? sway(ph, kk, 1.3 * wind) + P.drag * kk * 3 : 0; return [hc[0] + x * cn - y * sn + sx, hc[1] + x * sn + y * cn + (kk ? Math.abs(sx) * .2 : 0)]; }
    function arm(S, an, lk) { lk = lk || 1; var d1 = dir(an[0]), E = [S[0] + d1[0] * b.aU * lk, S[1] + d1[1] * b.aU * lk], d2 = dir(an[1]), W = [E[0] + d2[0] * b.aL * lk, E[1] + d2[1] * b.aL * lk]; return { S: S, E: E, W: W, d: d2 }; }
    function leg(hip, foot) { var A = [foot[0], -ank - foot[1]], dx = A[0] - hip[0], dy = A[1] - hip[1], d = Math.hypot(dx, dy), l1 = b.lU, l2 = b.lL; d = Math.min(d, l1 + l2 - .01); d = Math.max(d, Math.abs(l1 - l2) + .01); var aa = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), base = Math.atan2(dy, dx), an = base - aa; return { H: hip, K: [hip[0] + Math.cos(an) * l1, hip[1] + Math.sin(an) * l1], A: A, lift: foot[1] }; }
    var AF = arm(sF, P.aF, rc.longArm), AB = arm(sB, P.aB), LF = leg(T(-b.hipW * .24, 0), [b.st[0] + P.fF[0] * s, P.fF[1] * s]), LB = leg(T(b.hipW * .26, 0), [b.st[1] + P.fB[0] * s, P.fB[1] * s]);
    // --- legs and feet
    own = 'legs';
    var pm = bot.c || 'brown', shorts = bot.len !== undefined && bot.len < .7, bk = bot.baggy || 1, boots = bot.boots, lowM = shorts ? skin : pm, bootM = boots ? boots[0] : (bot.shoe || (rc.barefoot || bot.sandal ? skin : 'leather'));
    /* SHAPED LIMBS (the hero): a bone is not a capsule but a drawn shape with a joint: the elbow has a point, the forearm a swell, the knee a cap, the calf
       a bulge, and each has one hard shadow strip. kind: upper | fore | thigh | shin. side = which way the joint points (1 or -1 times the bone's normal). */
    function shaped(A, Bq, r0, r1, m, z, g, side, kind) { var dx = Bq[0] - A[0], dy = Bq[1] - A[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1] * side, d[0] * side], q;
      function pt(t, u) { return [A[0] + d[0] * l * t + n[0] * u, A[1] + d[1] * l * t + n[1] * u]; }
      q = kind === 'upper' ? [pt(-.3, 0), pt(-.1, r0), pt(.5, r0 * 1.12), pt(1.16, r1 * 1.08), pt(1.08, -r1 * .7), pt(.5, -r0 * .95), pt(-.1, -r0)]
        : kind === 'fore' ? [pt(-.08, r0 * .95), pt(.3, r0 * 1.25), pt(1, r1 * .9), pt(1.1, 0), pt(1, -r1 * .9), pt(.35, -r0), pt(-.08, -r0 * .8)]
        : kind === 'thigh' ? [pt(-.2, r0), pt(.5, r0 * 1.08), pt(1.12, r1 * 1.2), pt(1.1, -r1 * .8), pt(.4, -r0 * 1.05), pt(-.2, -r0)]
        : [pt(-.08, r0 * .9), pt(1, r1 * .85), pt(1, -r1 * .85), pt(.35, -r0 * 1.3), pt(-.08, -r0)];
      var c = { t: 'poly', q: q }, ls = n[0] * .6 - n[1] * .8 > 0 ? -1 : 1; prepOut(c); ell(A, r0 * .92, r0 * .92, m, z - .01, g, { ln: 1 }); var pp = poly(q, m, z, g, { ln: 1 });
      poly([pt(0, ls * r0 * 1.3), pt(1.1, ls * r1 * 1.3), pt(1.1, ls * r1 * .25), pt(0, ls * r0 * .3)], m, z + .02, g, { tone: 1, in: c }); return pp; }
    var shp = rc.layered && s === 1;
    function drawLeg(Lg, z, g) {
      if (shp && !shorts) shaped(Lg.H, Lg.K, b.rL[0] * bk, b.rL[1] * bk, pm, z, g, Lg.K[1] - Lg.H[1] > 0 ? -1 : 1, 'thigh'); else cap(Lg.H, b.rL[0] * bk, Lg.K, b.rL[1] * bk * (shorts ? 1.1 : 1), pm, z, g, { ln: 1 });
      var bh = boots ? boots[1] : 0, mid = [Lg.K[0] + (Lg.A[0] - Lg.K[0]) * (1 - bh), Lg.K[1] + (Lg.A[1] - Lg.K[1]) * (1 - bh)];
      if (shorts) own = 'body'; if (shp && !shorts) shaped(Lg.K, Lg.A, b.rL[1] * bk, b.rL[2] * (bot.flare || 1), lowM, z + .1, g, Lg.A[1] - Lg.K[1] > 0 ? -1 : 1, 'shin'); else cap(Lg.K, b.rL[1] * (shorts ? .92 : bk), Lg.A, b.rL[2] * (shorts ? 1 : (bot.flare || 1)), lowM, z + .1, g, { ln: 1 }); own = 'legs';
      own = boots ? 'boots' : (bootM === skin ? 'body' : 'legs'); if (boots) { cap(mid, b.rL[1] * .96 + .5, Lg.A, b.rL[2] + .7, bootM, z + .2, g, { ln: 1 }); if (boots[2]) { var ld = Math.hypot(Lg.A[0] - mid[0], Lg.A[1] - mid[1]) || 1; band(mid, [(Lg.A[0] - mid[0]) / ld, (Lg.A[1] - mid[1]) / ld], Math.max(2, 1.6 * s), b.rL[1] * .96 + 1.2, boots[2], z + .3, g); } }
      if (bot.greave) cap([Lg.K[0] + .6, Lg.K[1] + 1], b.rL[1] + .3, [Lg.A[0] + .6, Lg.A[1] - 2], b.rL[2] + .5, bot.greave, z + .35, g, { ln: 1 });
      if (bot.sandal) band([Lg.A[0] - b.rL[2] * .1, Lg.A[1] - 2.4], [0, 1], 1.2, b.rL[2] + .5, 'rope', z + .35, g);
      var gy = -Lg.lift, fk = bot.wide || 1; if (bot.spikes) st('crampon', [Lg.A[0] + b.foot * .62 + 2, gy - 3], 'iron', z + .5, g, { tl: 1 });
      if (s === 1 && !b.chibi && !bot.wide && M.STAMPS.bt_boot) { var bs0 = M.STAMPS[boots || bot.shoe ? 'bt_boot' : 'bt_bare'], fl0 = P.splay && g === 5; if (fl0 && !bs0._fl) bs0._fl = M.turn(bs0, { flip: 1 }); st(fl0 ? bs0._fl : bs0, [Lg.A[0], gy - 3], bootM, z + .4, g, { m2: boots && boots[2] ? boots[2] : bootM, lnok: 1 }); }
      else cap([Lg.A[0] - .3, gy - ank * .78], ank * 1.02 + (boots ? .5 : .2), [Lg.A[0] + b.foot * .62 * fk, gy - ank * .55], ank * .72 + (boots ? .4 : .1), bootM, z + .4, g, { clipY: gy, ln: 1 });
      own = 'legs';
    }
    var n9 = parts.length; drawLeg(LB, -10, 6); var footParts = parts.slice(n9).filter(function (p) { return p.z > -9.75; }); drawLeg(LF, 5, 5); parts.slice(n9).forEach(function (p) { p.leg = 1; });
    /* FLOATING figures have no legs: a tapering tail that sways. SPINED figures carry a fan of spines on the back. Both exist so that a family can be told by its black shape. */
    if (rc.float) { parts = parts.filter(function (p) { return !p.leg; }); own = 'coat'; var fw = b.hipW * .5, fq = [[pel[0] - fw, pel[1] - 3 * s], [pel[0] + fw, pel[1] - 3 * s], [pel[0] + fw * .9, pel[1] + 4 * s], [pel[0] + 1 + sway(ph, .6, 2), pel[1] + 9 * s], [pel[0] - 4 * s + sway(ph, 1, 3), -4 * s], [pel[0] - 9 * s + sway(ph, 1.4, 3), -1], [pel[0] - 7 * s + sway(ph, 1, 3), -6 * s], [pel[0] - fw - 1, pel[1] + 5 * s]];
      poly(fq, rc.floatM || top.c || skin, -1, 1, { sm: 3 }); poly([[fq[0][0] + 1, fq[0][1] + 2], [fq[7][0] + 1, fq[7][1]], [fq[6][0] + 1, fq[6][1]], [fq[7][0] + 3, fq[7][1]]], rc.floatM || top.c || skin, -.9, 1, { tone: 1 }); }
    if (rc.spines) { own = 'body'; var sc0 = T(-1, tl0 * .55), si; for (si = 0; si < 9; si++) { var san = (150 + si * 26) * D, sl = (si % 2 ? 9 : 12) * s, sr0 = b.chW * .5; poly([[sc0[0] + Math.sin(san - .22) * sr0, sc0[1] + Math.cos(san - .22) * sr0], [sc0[0] + Math.sin(san) * (sr0 + sl), sc0[1] + Math.cos(san) * (sr0 + sl)], [sc0[0] + Math.sin(san + .22) * sr0, sc0[1] + Math.cos(san + .22) * sr0]], rc.spines, -22, 30, { tone: si % 2 ? 1 : 2 }); } }
    if (bot.anchor) { var ax0 = LF.A[0] - 9 * s - 3 + P.drag * 3, k9; for (k9 = 0; k9 < 4; k9++) st('link', [LF.A[0] - 2 - k9 * 2.2 * (1 + (ax0 < -99 ? 0 : 0)), -3 + k9 * .6], 'iron', 4.6, 31, { tl: 1 }); st('anchorS', [ax0, -1], 'iron', 4.7, 31, {}); }
    if (bot.wave) { own = 'fx'; ell([pel[0], 1.5], 13 * s, 3.2, 'water', -40, 32, { fx: 0, tone: 2, norim: 1 }); ell([pel[0] - 2 + Math.sin(6.2832 * ph) * 2, 1], 9 * s, 1.6, 'white', -39, 32, { tone: 4, norim: 1 }); st('splash', [pel[0] + 10 * s + Math.round(Math.sin(6.2832 * ph) * 2), 1], 'white', 6, 33, {}); st('splash', [pel[0] - 11 * s - Math.round(Math.sin(6.2832 * ph) * 2), 2], 'white', -38, 33, {}); own = 'legs'; }
    if (rc.tail) { own = 'body'; var t0 = T(-b.hipW * .4, 1), t1 = [t0[0] - 5 * s + sway(ph, .5, wind), t0[1] + 2], t2 = [t1[0] - 4 * s + sway(ph, 1, wind * 1.5), t1[1] - 4 * s], t3 = [t2[0] - 1 + sway(ph, 1, wind * 2), t2[1] - 5 * s]; cap(t0, 2 * s, t1, 1.8 * s, rc.tailM || skin, -11, 34, {}); cap(t1, 1.8 * s, t2, 1.5 * s, rc.tailM || skin, -11, 34, {}); cap(t2, 1.5 * s, t3, 1.9 * s, rc.tail === 2 ? 'white' : (rc.tailM || skin), -11, 34, {}); own = 'legs'; }
    if (rc.wingS) { own = 'body'; [0, 1].forEach(function (j) { var w0 = T(-b.shW * .2, tl0 * .7), f = sway(ph, 1, 1.4) * (j ? .6 : 1); poly([w0, [w0[0] - 5 * s, w0[1] - 9 * s - j * 2 + f], [w0[0] - 12 * s, w0[1] - 10 * s - j * 3 + f * 1.5], [w0[0] - 10 * s, w0[1] - 7 * s + f], [w0[0] - 13 * s, w0[1] - 5 * s + f], [w0[0] - 10 * s, w0[1] - 3 * s + f], [w0[0] - 12 * s, w0[1] + f * .6], [w0[0] - 8 * s, w0[1] + f * .6], [w0[0] - 8 * s, w0[1] + 3 * s], [w0[0] - 4 * s, w0[1] + 1 * s]], 'white', -24 - j, 35 + j, { n: [-.3, -.6], tb: j ? -.5 : 0 }); }); own = 'legs'; }
    poly([T(-b.hipW / 2 - .4 * bk, 2.4 * s), T(b.hipW / 2 + .4 * bk, 2.4 * s), T(b.hipW / 2 + .2, -2.6 * s), T(0, -4 * s), T(-b.hipW / 2 - .2, -2.6 * s)], pm, 4, 5, { sm: 3, sh: 'bend' });
    // --- torso
    own = 'coat';
    var bare = top.k === 'bare' || top.k === 'vest' || top.k === 'straps', tm = bare ? skin : top.c, g1 = 1;
    var tq = [T(-b.shW / 2 + tw, tl - 2.4 * s), T(-b.shW / 2 + 2 * s + tw, tl), T(b.shW / 2 - 2 * s - tw * .6, tl), T(b.shW / 2 - tw * .6, tl - 2.4 * s), T(b.chW / 2 + 1, tl * .62), T(b.waW / 2, tl * .28), T(b.hipW / 2, 0), T(b.hipW / 2 - 1, -1.2 * s), T(-b.hipW / 2 + 1, -1.2 * s), T(-b.hipW / 2, 0), T(-b.waW / 2, tl * .28), T(-b.chW / 2 - 1, tl * .62)];
    if (bare) own = 'body'; var torso = poly(tq, tm, 0, g1, { sm: 3, sh: 'bend', ax: T(0, tl / 2)[0], aw: b.chW * .62 }); own = 'coat';
    var tst = top.st && s === 1 && !b.chibi && M.STAMPS[top.st];      // a hand-made torso: leans by sliding its rows, never turned
    if (tst) { var shr = Math.round(Math.tan(P.lean * D) * 8) / 8, tsk = '_sh' + shr; if (!tst[tsk]) tst[tsk] = M.turn(tst, { shear: shr }); var tp0 = T(0, 0); if (rc.layered && top.tint) { if (!tst[tsk].A) { tst[tsk].A = { rows: tst[tsk].rows.map(function (r) { return r.replace(/[pqxzf]/g, '2'); }), w: tst[tsk].w, h: tst[tsk].h, ax: tst[tsk].ax, ay: tst[tsk].ay }; tst[tsk].B = { rows: tst[tsk].rows.map(function (r) { return r.replace(/[^pqxzf]/g, '.'); }), w: tst[tsk].w, h: tst[tsk].h, ax: tst[tsk].ax, ay: tst[tsk].ay }; }
        st(tst[tsk].A, [tp0[0] + tw * .4, tp0[1]], top.c, 4.5, g1, { m2: top.c2 || skin, lnok: 1 }); own = 'scarf'; st(tst[tsk].B, [tp0[0] + tw * .4, tp0[1]], top.c, 13.02, g1, { m3: top.sash || 'teal', lnok: 1 }); own = 'coat'; }
      else st(tst[tsk], [tp0[0] + tw * .4, tp0[1]], top.c, 4.5, g1, { m2: top.c2 || skin, m3: top.sash || 'teal', lnok: 1 }); if (rc.blush && 0) {} }
    function strip(u0, u1, t0, t1, m, z, e) { return poly([T(u0, t0), T(u1, t0), T(u1, t1), T(u0, t1)], m, z, g1, mix({ in: torso, tone: undefined }, e)); }
    if (bare && !tst && (b.chW >= 11 * s) && !b.chibi) { st('pecs', T(1.5 * s - 2, tl * .74 + 1), skin, .3, g1, { tl: 1 }); if (rc.abs !== 0 && tl > 12) st('abs', T(1.5 * s, tl * .46), skin, .3, g1, { tl: 1 }); }
    if (top.k === 'vest') { poly([T(-b.shW, tl + 2), T(-b.shW * .06, tl + 2), T(-b.waW * .2, 1.5 * s), T(-b.shW, 1.5 * s)], top.c, .5, g1, { in: torso, sh: 'bend', ax: T(0, 0)[0], aw: b.chW * .62 }); poly([T(b.shW * .34, tl + 2), T(b.shW, tl + 2), T(b.shW, 1.5 * s), T(b.waW * .42, 1.5 * s)], top.c, .5, g1, { in: torso, sh: 'bend', ax: T(0, 0)[0], aw: b.chW * .62 }); if (top.trim) { poly([T(-b.shW * .06 - 1.2, tl + 2), T(-b.shW * .06, tl + 2), T(-b.waW * .2, 1.5 * s), T(-b.waW * .2 - 1.2, 1.5 * s)], top.trim, .6, g1, { in: torso }); } }
    if (top.k === 'straps') { poly([T(-b.shW * .4, tl + 1), T(-b.shW * .4 + 2.2, tl + 1), T(b.waW * .5 + 1, 2 * s), T(b.waW * .5 - 1.4, 2 * s)], top.c, .5, g1, { in: torso }); }
    if (!bare && top.in) strip(b.chW * .1, b.chW * .1 + Math.max(2.2, b.chW * .26), 2 * s, tl + 2, top.in, .5);
    if (!bare && top.open) { poly([T(b.chW * .04, tl + 2), T(b.chW * .5, tl + 2), T(b.chW * .22, tl * (1 - top.open))], skin, .5, g1, { in: torso }); }
    if (top.stripes) for (k = 0; k < 4; k++) strip(-b.shW, b.shW, tl * .2 + k * tl * .2, tl * .2 + k * tl * .2 + 1.3, top.stripes, .4);
    if (top.buttons && !b.chibi) { st('buttons', T(b.chW * .1 - 1.2, tl * .8), top.trim || 'gold', .7, g1, { tl: 1 }); if (top.buttons > 1) st('buttons', T(b.chW * .1 + 2.6, tl * .8), top.trim || 'gold', .7, g1, { tl: 1 }); }
    if (top.bigButtons) for (k = 0; k < 3; k++) { ell(T(-b.chW * .16, tl * (.7 - k * .2)), .7 * s, .7 * s, top.bigButtons, .7, g1, {}); ell(T(-b.chW * .34, tl * (.7 - k * .2)), .7 * s, .7 * s, top.bigButtons, .7, g1, {}); }
    if (top.apron) poly([T(-b.chW * .2, tl * .8), T(b.chW * .5, tl * .8), T(b.hipW * .6, -5 * s), T(-b.hipW * .4, -5 * s)], top.apron, 7, g1, { sh: 'drop', ln: 1 });
    if (top.grate) { ell(T(b.chW * .12, tl * .6), 3.4 * s, 3.4 * s, 'iron', .6, g1, {}); st('grate', T(b.chW * .12, tl * .6), 'iron', .7, g1, { mG: 'f_molten' }); [-1, 1].forEach(function (sd) { var p0 = T(sd * b.shW * .3, tl), p1 = [p0[0] + sd * 1.5 - 2, p0[1] - 7 * s]; cap(p0, 1.6, p1, 1.6, 'iron', sd < 0 ? 13.4 : -19, 36, {}); for (var q7 = 0; q7 < 3; q7++) { var pf = (ph + q7 / 3 + (sd > 0 ? .5 : 0)) % 1; ell([p1[0] - pf * 3, p1[1] - 3 - pf * 9], 1.4 + pf * 1.6, 1.2 + pf * 1.2, 'grey', -32, 37, { fx: 1, tone: pf > .5 ? 1 : 2, norim: 1 }); } }); }
    if (top.emblem) st(top.emblem, T(-b.chW * .16, tl * .62), top.trim || 'white', .7, g1, { m2: top.trim });
    if (top.k === 'plate') { strip(-b.shW, b.shW, tl * .5, tl * .5 + 1, top.trim || 'iron', .5, { tone: 1 }); strip(-b.shW, b.shW, tl * .26, tl * .26 + 1, top.trim || 'iron', .5, { tone: 1 }); }
    if (top.k === 'robe') { poly([T(-b.shW * .1, tl + 2), T(b.shW * .14 + 1.6, tl + 2), T(-b.waW * .3 + 1.6, 2 * s), T(-b.waW * .3, 2 * s)], top.trim || 'white', .5, g1, { in: torso }); }
    var belt = top.belt || bot.belt; if (belt) { strip(-b.hipW, b.hipW, .6 * s, .6 * s + Math.max(1.6, 2 * s), belt, .8); if (!b.chibi) strip(b.hipW * .1, b.hipW * .1 + 2, .6 * s, .6 * s + Math.max(1.6, 2 * s), top.buckle || 'gold', .9); }
    if (bot.sash) { strip(-b.hipW, b.hipW, .4 * s, .4 * s + 2.6 * s, bot.sash, .8); poly([T(-b.hipW * .5, 2 * s), T(-b.hipW * .5 - 2 + sway(ph, .5, wind), -3 * s), T(-b.hipW * .5 - 3 + sway(ph, 1, wind) + P.drag * 3, -9 * s), T(-b.hipW * .5 - .4 + sway(ph, 1, wind) + P.drag * 3, -8 * s), T(-b.hipW * .5 + 1.4, 0)], bot.sash, 6, 9, { sh: 'drop' }); }
    // coat tails, skirts and capes: cloth that sways
    if (top.coral) { own = 'coat'; var c0 = [sF[0] - 1, sF[1] - 2]; [[-3, -9, 1.7], [0, -13, 1.6], [3, -8, 1.5], [-5, -4, 1.4], [1.5, -17, 1.2]].forEach(function (c, i) { cap(i === 4 ? [c0[0], c0[1] - 11 * s] : c0, 2, [c0[0] + c[0] * s, c0[1] + c[1] * s], c[2], 'coral', 23 + i * .01, 38, {}); if ((Math.floor(ph * 8) + i) % 4 < 2) add({ t: 'st', s: { rows: ['W'], w: 1, h: 1 }, x: Math.round(c0[0] + c[0] * s), y: Math.round(c0[1] + c[1] * s) - 1, m: 'white', z: 24, g: 38 }); }); }
    var tails = top.tails || 0;
    if (tails) { var L = tails * s, s1 = sway(ph, .6, wind) + P.drag * 2, s2 = sway(ph, 1, wind * 1.2) + P.drag * 4, tat = top.tatter;
      poly([T(-b.hipW / 2 - 1, 3 * s), T(-b.hipW / 2 - 3 + s1, -L * .5), T(-b.hipW / 2 - 4.4 + s2, -L), T(-b.hipW / 2 - 1 + s2, -L + (tat ? 2.4 : .6)), T(-b.hipW * .1 + s2, -L - (tat ? 1 : 0)), T(b.hipW * .14 + s1 * .5, -L + (tat ? 2 : .4)), T(b.hipW * .1, 0), T(b.hipW * .1, 3 * s)], top.c, 8, g1, { sh: 'drop', ln: 1 });
      poly([T(b.hipW * .3, 3 * s), T(b.hipW / 2 + 1.4, 2 * s), T(b.hipW / 2 + 2.6 + s1, -L * .5), T(b.hipW / 2 + 2 + s2, -L + 1), T(b.hipW * .2 + s2, -L + (tat ? 2.5 : .5))], top.lining || top.c, -9, 9, { sh: 'drop', tb: top.lining ? 0 : -.2 });
      if (top.hem) { poly([T(-b.hipW / 2 - 4.6 + s2, -L + 3), T(b.hipW * .16 + s1 * .5, -L + 3), T(b.hipW * .14 + s1 * .5, -L - 1.5), T(-b.hipW * .1 + s2, -L - 2.5 + Math.sin(6.2832 * ph) * .8), T(-b.hipW / 2 - 4.6 + s2, -L - 1.5)], top.hem, 8.1, g1, { tone: 3, norim: 1, noln: 1 });
        for (k = 0; k < 4; k++) { var dp = (ph + k * .27) % 1, dx0 = T(-b.hipW / 2 - 3 + k * 3.6 + s2, -L - 1); if (dx0[1] + dp * 9 < -1) add({ t: 'st', s: { rows: ['4', '3'], w: 1, h: 2 }, x: Math.round(dx0[0]), y: Math.round(dx0[1] + dp * 9), m: top.hem, z: 8.2, g: 39, fx: 1 }); }
        ell([pel[0] - 3, .6], 9 * s + Math.sin(6.2832 * ph), 1.5, top.hem, -41, 39, { tone: 3, norim: 1 }); }
      if (top.flags) top.flags.forEach(function (fc, i) { var y0 = 2 - i * 3.2, q8 = sway(ph, .6 + i * .1, wind * 1.6) + P.drag * 4; poly([T(-b.hipW / 2, y0 * s + 4), T(-b.hipW / 2 - 7 * s + q8 * .5, y0 * s + 3 - i), T(-b.hipW / 2 - (13 + i * 2) * s + q8, y0 * s + 1 + Math.sin(6.2832 * (ph + i * .2)) * 2), T(-b.hipW / 2 - (12 + i * 2) * s + q8, y0 * s - 2), T(-b.hipW / 2 - 6 * s + q8 * .5, y0 * s), T(-b.hipW / 2, y0 * s + 1)], fc, -12 - i, 42 + i, { sh: 'drop' }); strip(-b.shW, b.shW, tl * (.15 + i * .2), tl * (.15 + i * .2) + tl * .2, fc, .45 + i * .001, { out: null }); });
    }
    if (top.cape) { var cp = top.cape, CL = cp.len * s, c1 = sway(ph, .5, wind * 1.3) + P.drag * 3, c2 = sway(ph, 1, wind * 1.5) + P.drag * 7, wv = cp.wide || 1, hem = [], n = cp.tatter ? 7 : 5;
      for (k = 0; k <= n; k++) { var f = k / n; hem.push([ch[0] - b.shW * .5 - (6 + 3 * f) * wv * s * (1 - f * .2) - 2 + c2 * (1 - f * .4) + f * (b.shW * .9 + 8 * wv * s), ch[1] + CL - (cp.tatter && k % 2 ? 3 : 0) - Math.sin(f * 3.14) * 1.5 + Math.sin(6.28 * (ph + f)) * .8]); }
      poly([[sF[0] - 2.4 * s, sF[1] - 2.6 * s], [ch[0] - b.shW * .5 - 4 * wv * s + c1, ch[1] + CL * .45]].concat(hem).concat([[ch[0] + b.shW * .5 + 3.4 * wv * s + c1 * .4, ch[1] + CL * .45], [sB[0] + 2.4 * s, sB[1] - 2.6 * s]]), cp.c, -30, 10, { sh: 'drop' });
      if (cp.lining) poly([[ch[0] + b.shW * .2, ch[1] + 2], [ch[0] + b.shW * .5 + 3.4 * wv * s + c1 * .4, ch[1] + CL * .45], hem[n], hem[n - 1], [ch[0] + b.shW * .1, ch[1] + CL * .5]], cp.lining, -29.5, 10, { sh: 'drop', tb: -.1 });
    }
    // --- arms
    var slv = top.sl === undefined ? (top.k === 'coat' || top.k === 'robe' || top.k === 'jacket' ? 2 : top.k === 'shirt' ? 1 : 0) : top.sl, sm1 = slv ? top.c : skin, sm2 = slv > 1 ? top.c : skin, wideS = top.k === 'robe' ? 1.5 : 1, glove = rc.glove || top.glove;
    var HS = b.hand || (s >= 1.5 ? 'H' : 'h');
    function drawArm(A, z, g, hand, isF) {
      var d0 = [A.E[0] - A.S[0], A.E[1] - A.S[1]], bend = d0[0] * A.d[1] - d0[1] * A.d[0], sd = bend > 0 ? -1 : 1;
      own = slv ? 'coat' : 'body'; if (shp) shaped(A.S, A.E, b.rA[0], b.rA[1] * (slv > 1 ? wideS * .9 + .1 : 1), sm1, z, g, sd, 'upper'); else cap(A.S, b.rA[0], A.E, b.rA[1] * (slv > 1 ? wideS * .9 + .1 : 1), sm1, z, g, { ln: 1 }); own = slv > 1 ? 'coat' : 'body'; if (shp) shaped(A.E, A.W, b.rA[1] * (slv > 1 ? wideS * .9 + .1 : 1), b.rA[2] * (slv > 1 ? wideS : 1), sm2, z + .1, g, sd, 'fore'); else cap(A.E, b.rA[1] * (slv > 1 ? wideS * .9 + .1 : 1), A.W, b.rA[2] * (slv > 1 ? wideS : 1), sm2, z + .1, g, { ln: 1 }); own = 'coat';
      if (slv > 1 && top.cuff) band([A.W[0] - A.d[0] * Math.max(1.4, 1.2 * s), A.W[1] - A.d[1] * Math.max(1.4, 1.2 * s)], A.d, Math.max(2.2, 1.8 * s), b.rA[2] * wideS + .9, top.cuff, z + .2, g);
      if (top.band && !slv) { var d1 = dir(isF ? P.aF[0] : P.aB[0]); band([A.S[0] + (A.E[0] - A.S[0]) * .5, A.S[1] + (A.E[1] - A.S[1]) * .5], d1, Math.max(2, 1.5 * s), b.rA[0] + .5, top.band, z + .2, g); }
      if (rc.bracer) cap([A.E[0] + A.d[0] * b.aL * .35, A.E[1] + A.d[1] * b.aL * .35], b.rA[1] + .4, A.W, b.rA[2] + .5, rc.bracer, z + .2, g);
      if (top.pads) { ell([A.S[0] - .5, A.S[1] - .6 * s], b.rA[0] + top.pads * s + 1, b.rA[0] + top.pads * s * .7, top.padc || top.c, z + .5, g, { ln: 2 }); if (top.spikes) { poly([[A.S[0] - 2.4, A.S[1] - b.rA[0] - top.pads * s * .5], [A.S[0] - 1.6 - top.spikes * .5, A.S[1] - b.rA[0] - top.pads * s - top.spikes * 2.6], [A.S[0] + .6, A.S[1] - b.rA[0] - top.pads * s * .6]], top.spikec || 'bone', z + .4, g + 20); if (isF) poly([[A.S[0] - 5 - top.pads, A.S[1] - 1], [A.S[0] - 7.4 - top.pads - top.spikes * 2, A.S[1] - 4 - top.spikes], [A.S[0] - 4 - top.pads, A.S[1] - 3.4]], top.spikec || 'bone', z + .4, g + 20); } }
      if (top.ep) st(top.ep > 1 || s > 1.4 ? 'epaul' : 'epaulS', [A.S[0] - .5, A.S[1] - b.rA[0] - (top.ep > 1 ? 0 : .4)], 'gold', z + .6, g);
      var hp = [A.W[0] + A.d[0] * (HS === 'H' ? 2.4 : 1.4), A.W[1] + A.d[1] * (HS === 'H' ? 2.4 : 1.4)]; A.hand = hp; if (hand !== 'none') { own = 'body'; A.handPart = st(hand.indexOf('_') > 0 ? hand : (M.STAMPS[HS + '_' + hand] ? HS : 'h') + '_' + hand, hp, glove || skin, z + 2, g, { ln: 1 }); own = 'coat'; }
    }
    // shoulders of a draped coat hang empty: the cape covers them
    var extra = rc.arms || 0;       // more pairs of arms (the six-armed swordsman): each pair fans out from the same shoulders
    for (k = extra; k >= 1; k--) { var fan = k * 34; drawArm(arm([sB[0], sB[1] + k * 1.5], [P.aB[0] + fan, P.aB[1] + fan * .9]), -21 - k, 4, 'fist'); var Ax = arm([sF[0], sF[1] + k * 1.5], [P.aF[0] - fan * 1.5 - 20, P.aF[1] - fan * 1.7 - 30]); drawArm(Ax, 18 - k, 3, wpn && !(P.noWpn || rc.noWpn) ? 'grip' : 'fist', 1); if (wpn && !(P.noWpn || rc.noWpn) && Ax.hand) { var ws2 = M.point(R.weapon(wpn, b.wk), P.w - 70 * k - 200); st(ws2, Ax.hand, wpn.m || 'steel', 17.5 - k, 11 + k, { m2: wpn.g || 'gold', m3: wpn.h || 'leather', mG: 'r_' + (wpn.r || 'common'), ln: 2 }); } }
    var NW = P.noWpn || rc.noWpn; drawArm(AB, -20, 4, P.hB); drawArm(AF, 20, 3, wpn && wpn.fist && !NW ? 'none' : NW && P.hF === 'grip' ? 'fist' : P.hF, 1);   // NW: the weapon is put away (pose noWpn, or the draw option noWeapon)
    // --- neck, head, face
    own = 'body';
    if (b.neck > .9) cap([ch[0] + Rv[0] * (.6 + .4 * s), ch[1] - .5], Math.max(2, b.headW * .19 * Math.min(1.3, s)), [hc[0] - .4, hc[1] + hb * .5], Math.max(2, b.headW * .19 * Math.min(1.3, s)), skin, 9, 2, {});
    var hk = rc.head || 'hero', hm = rc.headM || skin, hq = HEADS[hk].map(function (p) { return H(p[0], p[1]); }), head;
    var HS0 = rc.hd !== undefined ? rc.hd : (hk === 'hero' && b.headW === 22 && b.headH === 20 ? 'hd_a' : null), hx0 = hc[0] - 11 + (P.nod > 9 ? 1 : P.nod < -9 ? -1 : 0), hy0 = hc[1] - 10 + (Math.abs(P.nod) > 9 ? 1 : 0), hairM = (rc.hair || [])[1] || 'hblack';
    if (HS0) head = st(HS0, [hx0, hy0], hm, 10, 2, { tl: 1 }); else head = poly(hq, hm, 10, 2, { sm: 4, sh: 'ball' });
    if (hk === 'shark') { poly([H(-.3, -.9), H(-.9, -2.1), H(-1.2, -1.0), H(-1.0, -.5)], rc.finM || 'fin', 9.5, 2, {}); st('gill', H(-.5, .1), hm, 10.5, 2, { tl: 1, soft: 1 }); poly([H(.2, .42), H(1.5, .2), H(1.2, .5), H(.9, .86), H(.2, .98)], rc.bellyM || 'belly', 10.2, 2, { in: head, noln: 1, nosh: 1 }); }
    if (hk === 'beast') { poly([H(.7, .1), H(1.7, .0), H(1.7, .5), H(.9, .8)], rc.snoutM || 'tan', 10.2, 2, { in: head, noln: 1, nosh: 1 }); }
    if (hk === 'octo') for (k = 0; k < 4; k++) { var tx = -.5 + k * .4, sw3 = sway(ph, 1, 1.2 * wind) * (k % 2 ? 1 : -1); cap(H(tx, .7), 1.6, [H(tx, 1.3)[0] + sw3 * .5, H(tx, 1.3)[1]], 1.3, hm, 10.4 + k * .01, 2, {}); cap([H(tx, 1.3)[0] + sw3 * .5, H(tx, 1.3)[1]], 1.3, [H(tx, 1.9)[0] + sw3, H(tx, 1.9)[1]], .9, hm, 10.4 + k * .01, 2, {}); }
    if (hk === 'bird') poly([H(.7, -.1), H(1.9, .25), H(.8, .5)], 'gold', 10.3, 2, {});
    if (hk === 'frog') ell(H(.5, -.9), a * .34, a * .34, hm, 10.1, 2, {});
    if (rc.ears === 'fin') poly([H(-.8, -.3), H(-1.7, -.7), H(-1.5, .2), H(-.9, .3)], rc.finM || 'fin', 9.5, 2, {});
    if (rc.ears === 'point') poly([H(-.7, -.3), H(-1.5, -.9), H(-.8, .2)], skin, 9.5, 2, {});
    if (rc.horns) { poly([H(-.5, -.9), H(-1.0, -1.6), H(-.7, -2.4 - rc.horns * .3), H(-.3, -1.5), H(-.1, -.95)], rc.hornM || 'bone', 9.6, 28, {}); poly([H(.5, -.95), H(.9, -1.6), H(1.5, -2.3 - rc.horns * .3), H(1.0, -1.4), H(.9, -.8)], rc.hornM || 'bone', 13.5, 28, {}); }
    var fc = mix(rc.face || { e: 'keen', m: 'smirk' }, rc.faceLock ? null : P.face), big = b.headW >= 19;
    var es = M.STAMPS[(big ? 'E_' : 'e_') + fc.e] || M.STAMPS['e_' + fc.e] || M.STAMPS['E_' + fc.e], ms = M.STAMPS[(big ? 'M_' : 'm_') + fc.m] || M.STAMPS['m_' + fc.m] || M.STAMPS['M_' + fc.m];
    var snout = hk === 'shark' || hk === 'beast' || hk === 'frog' ? a * .3 : 0, ex = Math.round(hc[0] + a * (big ? -.3 : -.28) + snout * .3 + P.nod * .03), ey = Math.round(hc[1] + hb * (big ? -.42 : -.36) + (fc.ey || 0));
    var fs9 = HS0 && M.STAMPS['F_' + fc.e], ns9 = HS0 && M.STAMPS['N_' + fc.m];
    if (rc.faceXL) { var xe = fc.e === 'hit' ? 'FX_hit' : fc.e === 'dead' || fc.e === 'shut' ? 'FX_dead' : rc.faceXL, xm = fc.m === 'shout' ? 'MX_roar' : fc.m === 'grit' || fc.m === 'oh' || fc.m === 'fang' ? 'MX_grit' : 'MX_scowl';
      st(xe, [hc[0] - a * .5 + P.nod * .05, hc[1] - hb * .5], skin, 11, 2, { tl: 1, m2: hairM, mI: rc.eyes || 'hbrown', mG: rc.glowM || 'r_mythical' }); st(xm, [hc[0] - a * .2, hc[1] + hb * .44 - (xm === 'MX_roar' ? 3 : 0)], hm, 11, 2, { tl: 1 }); st('ear', H(-.62, .02), hm, 10.5, 2, { tl: 1, soft: 1 }); }
    else if (HS0) { if (fc.e !== 'none') { if (fs9) st(fs9, [hx0 + 9, hy0 + 7 + (fc.ey || 0)], skin, 11, 2, { tl: 1, m2: hairM, mI: rc.eyes || 'hbrown', mG: rc.glowM || 'r_mythical' }); else if (es) st(es, [hx0 + 9, hy0 + 9 + (fc.ey || 0)], skin, 11, 2, { tl: 1, mI: rc.eyes || 'hbrown', mG: rc.glowM || 'r_mythical' }); }
      if (fc.m !== 'none' && (ns9 || ms)) st(ns9 || ms, [hx0 + 12, hy0 + 15 + (fc.my || 0)], hm, 11, 2, { tl: 1 });
      add({ t: 'st', s: { rows: ['1.', '11'], w: 2, h: 2 }, x: hx0 + 15, y: hy0 + 12, m: skin, z: 10.9, g: 2, soft: 1 });
      if (!rc.noear) st('ear_a', [hx0 + 1, hy0 + 9], hm, 10.5, 2, { tl: 1 }); } else {
    if (fc.e !== 'none' && es) st(es, [ex, ey], skin, 11, 2, { tl: 1, mI: rc.eyes || 'hbrown', mG: rc.glowM || 'r_mythical' });
    if (fc.m !== 'none' && ms) st(ms, [Math.round(hc[0] + a * (big ? -.02 : .14) + snout * (hk === 'shark' ? .3 : 1)), Math.round(hc[1] + hb * (big ? .42 : .46)) + (fc.my || 0)], hm, 11, 2, { tl: 1 });
    if (!big && !snout && fc.e !== 'shade' && hk !== 'skull') add({ t: 'st', s: { rows: ['1'], w: 1, h: 1 }, x: ex + 4, y: ey + (es ? es.h : 3), m: skin, z: 10.9, g: 2, soft: 1 });
    if (hk !== 'shark' && hk !== 'skull' && hk !== 'octo' && !rc.noear) st('ear', H(-.62, .02), hm, 10.5, 2, { tl: 1, soft: 1 }); }
    (rc.marks || []).forEach(function (mk) { st(mk[0], mk[1] === 'chest' ? T(mk[2] || 0, tl * .7) : H(mk[1], mk[2]), skin, mk[1] === 'chest' ? .35 : 11.2, mk[1] === 'chest' ? 1 : 2, { tl: 1 }); });
    if (rc.beard) poly(BEARD[rc.beard[0]].map(function (p) { return H(p[0], p[1], p[2]); }), rc.beard[1], 10.8, 2, { noln: 1 });
    // --- hair and hat
    own = 'hair';
    var cut = hat && R.hatCut[hat.k] !== undefined ? R.hatCut[hat.k] : null, hr = rc.hair || ['bald'];
    var hst = HS0 && R.HAIRST[hr[0]];
    if (hst) { if (!(cut !== null && cut > 5)) st(hst.s, [hx0 - 4, hy0 - 5], hr[1], 12, 8, { tl: 1, m2: skin, clipT: cut !== null ? H(0, cut)[1] : undefined, noln: 1 }); }
    else (HAIR[hr[0]] || []).forEach(function (h0) {
      if (cut !== null && cut > 5) return; var e = { clipT: cut !== null && h0.z > 0 ? H(0, cut)[1] : undefined, noln: 1 };
      if (h0.e) ell(H(h0.e[0], h0.e[1]), h0.e[2] * a, h0.e[3] * hb, hr[1], h0.z > 0 ? 12 : -22, 8, e); else poly(h0.q.map(function (p) { return H(p[0], p[1], p[2]); }), hr[1], h0.z > 0 ? 12 : -22, 8, mix(e, { sm: h0.sm ? 4 : 0, sh: 'ball' }));
    });
    own = 'hat';
    if (hat) { var ids = {}, hcol = { c: hat.c, t: hat.trim || 'gold', b: hat.band || hat.trim || 'crimson', p: hat.plume || 'crimson', G: 'r_' + (hat.r || 'common') };
      var hk2 = hat.big || 1, H0 = H; H = function (u, v, kk) { return H0(u * hk2, v * hk2 + (hk2 - 1) * .5, kk); };
      HATS[hat.k].forEach(function (h0, i) { if (h0.m === 'p' && !hat.plume) return; var m = hcol[h0.m] || h0.m || hat.c, z = h0.z === -1 ? -23 : 14 + (h0.z || 0) + i * .01, p;
        if (h0.flame) { for (var f2 = 0; f2 < 5; f2++) { var fx0 = -.9 + f2 * .45, fh = 1.2 + M.hash(f2, Math.floor(ph * 8)) * 1.3 + (f2 === 2 ? .8 : 0); poly([H(fx0 - .25, -1.0), H(fx0 + sway(ph, 1, .5) * .1, -1.2 - fh), H(fx0 + .25, -1.0)], m, 13.5, 27, { fx: 1, tone: 3, norim: 1 }); } return; }
        if (h0.st) { if (!b.chibi || h0.st !== 'gull') st(h0.st, H(h0.at[0], h0.at[1]), m, z + 1, 7, { mG: hcol.G, m2: hat.trim }); return; }
        if (h0.e) { p = ell(H(h0.e[0], h0.e[1]), h0.e[2] * a, Math.max(1.6, h0.e[3] * hb), m, z, 7, { ln: 1 }); if (hat.bite) { p.out = { t: 'ell', x: H(1.5, -.34)[0], y: H(1.5, -.34)[1], rx: 2.6, ry: 2.2 }; prepOut(p.out); } } else { var q = h0.q.map(function (pt) { return H(pt[0], pt[1], pt[2]); }); if (h0.sm) q = M.smooth(q, h0.sm); p = poly(q, m, z, 7, { sh: h0.n ? undefined : 'ball', n: h0.n, ln: 1, in: h0.in ? ids[h0.in] : undefined }); if (h0.outUp) { p.out = { t: 'poly', q: q.map(function (pt) { return [pt[0], pt[1] - h0.outUp * hb - .6]; }) }; prepOut(p.out); p.noln = 1; } }
        if (h0.id) ids[h0.id] = p; });
      if (hat.emblem && !b.chibi) st(hat.emblem, H(.1, hat.k === 'tricorn' ? -1.3 : -.9), 'white', 16, 7, {});
      if (hat.gem) st('gem', H(.3, -.7), 'white', 16, 7, { mG: hcol.G });
      if (hat.feather) { poly([H(-.3, -1.3), H(-.5, -2.2, .3), H(-1.0, -3.0, .7), H(-1.9, -3.5, 1), H(-2.6, -3.2, 1), H(-2.2, -3.0, 1), H(-2.4, -2.6, 1), H(-1.9, -2.5, .8), H(-1.9, -2.0, .7), H(-1.4, -2.0, .5), H(-1.3, -1.5, .3), H(-.8, -1.2)], hat.feather, 13.6, 44, { n: [-.2, -.5] }); poly([H(-.5, -1.3), H(-1.1, -2.4, .5), H(-2.1, -3.2, 1), H(-1.2, -2.2, .5)], hat.feather, 13.7, 44, { tone: 1, norim: 1 }); }
      if (hat.lure) { var l0 = H(-.2, -1.2), l1 = H(.9, -1.9), l2 = H(1.5 + Math.sin(6.2832 * ph) * .12, -1.2), l3 = [l2[0] + Math.sin(6.2832 * ph) * 1.6, l2[1] + 4]; cap(l0, 1, l1, .9, hat.c, 16, 45, {}); cap(l1, .9, l2, .8, hat.c, 16, 45, {}); cap(l2, .8, l3, .7, hat.c, 16, 45, {}); st('orb', [l3[0], l3[1] + 2], 'white', 16.5, 45, { mG: 'fxw' }); }
      if (hat.cloud) { var cy = Math.round(Math.sin(6.2832 * ph) * 1.2); [[-.5, -3.0, 5, 3], [.4, -3.2, 5.6, 3.6], [1.2, -2.95, 4, 2.6]].forEach(function (c, i) { ell([H(c[0], c[1])[0], H(c[0], c[1])[1] + cy], c[2], c[3], 'grey', 17 + i * .01, 46, {}); }); for (k = 0; k < 5; k++) { var rp = (ph * 2 + k * .37) % 1, rx = H(-.8 + k * .5, -2.6); add({ t: 'st', s: { rows: ['3', '2'], w: 1, h: 2 }, x: Math.round(rx[0]), y: Math.round(rx[1] + cy + rp * 6), m: 'water', z: 13.9, g: 47, fx: 1 }); } if (Math.floor(ph * 8) === 5) add({ t: 'st', s: M.STAMPS.zap, x: Math.round(H(.6, -2.7)[0]), y: Math.round(H(0, -2.6)[1]), m: 'white', z: 17.5, g: 47, fx: 1 }); }
      if (hat.kraken) { var kc = H(0, -1.15), look = Math.round(Math.sin(6.2832 * ph) * 1.2); ell(kc, a * .92, hb * .62, hat.c, 14.2, 7, { ln: 1 }); ell([kc[0] - a * .3, kc[1] - hb * .5], a * .62, hb * .5, hat.c, 14.1, 7, {}); st('krakeye', [kc[0] + 3, kc[1]], hat.c, 15, 7, {}); add({ t: 'st', s: { rows: ['KK', 'KK'], w: 2, h: 2 }, x: Math.round(kc[0] + 3 + look), y: Math.round(kc[1]) - 1, m: 'ink', z: 15.1, g: 7 });
        [[-1.05, -.7, -1.5, .3, -1.25, 1.1], [-.6, -.7, -.95, .1, -1.1, .6], [1.0, -.75, 1.35, 0, 1.2, .8], [.5, -.7, 1.6, -1.1, 2.3, -.9], [-.2, -.6, -1.9, -1.0, -2.5, -.4]].forEach(function (t, i) { var sw9 = sway(ph + i * .2, 1, .9), m1 = H0(t[2], t[3]), e1 = H0(t[4], t[5]); cap(H0(t[0], t[1]), 1.9, [m1[0] + sw9 * .4, m1[1]], 1.6, hat.c, i < 2 ? -22.5 : 14.3 + i * .01, 7, { ln: 1 }); cap([m1[0] + sw9 * .4, m1[1]], 1.6, [e1[0] + sw9, e1[1]], 1.1, hat.c, i < 2 ? -22.5 : 14.3 + i * .01, 7, { ln: 1 }); }); }
      H = H0;
    }
    if (rc.earsB) { own = 'body'; poly([H(-.95, -.5), H(-1.15, -1.7), H(-.3, -1.0)], rc.tailM || skin, 15.5, 48, {}); poly([H(.25, -1.0), H(.95, -1.75), H(1.0, -.6)], rc.tailM || skin, 15.5, 49, {}); }
    own = 'coat';
    if (top.collar) { poly([H(-.9, .5), H(-1.15, .1 - top.collar * .3), H(-.5, .9), [ch[0] - 2, ch[1] + 2]], top.c, 13, g1 + 30, { ln: 1 }); poly([H(.5, .96), H(1.0, .3 - top.collar * .2), H(.9, 1.1), [ch[0] + 4, ch[1] + 2.4]], top.c, 9.5, g1 + 30, { ln: 1 }); }
    // --- weapon, off-hand, trinket
    own = 'weapon';
    if (wpn && !NW) { var wst = wpn.fist || !wpn.k ? null : M.point(R.weapon(wpn, b.wk), P.w); if (wpn.st && M.STAMPS[wpn.st]) { var wt = M.point(M.STAMPS[wpn.st], P.w - 45); wst = { rows: wt.rows, w: wt.w, h: wt.h, ax: wt.ax, ay: wt.ay, ang: wt.ang + 45 }; }   // a drawn blade that lies on the diagonal: turned in the same 12 clean steps
      if (wst) { AF.tip = [AF.hand[0] + Math.sin(wst.ang * D) * (wpn.len || 12) * (b.wk || 1) * .92, AF.hand[1] - Math.cos(wst.ang * D) * (wpn.len || 12) * (b.wk || 1) * .92]; st(wst, AF.hand, wpn.m || 'steel', 21, 11, { m2: wpn.g || 'gold', m3: wpn.h || 'leather', mG: 'r_' + (wpn.r || 'common'), ln: 2 }); var wd = [Math.sin(wst.ang * D), -Math.cos(wst.ang * D)], wl = (wpn.len || 12) * (b.wk || 1);
        if (wpn.twin && AB.hand) st(M.point(R.weapon(wpn, b.wk), P.ow === undefined || P.ow === 0 ? 63.4 : P.ow), AB.hand, wpn.m || 'steel', -20.5, 12, { m2: wpn.g || 'gold', m3: wpn.h || 'leather', mG: 'r_' + (wpn.r || 'common'), ln: 2 });
        if (wpn.tassel) { var t5 = [AF.hand[0] - wd[0] * 4, AF.hand[1] - wd[1] * 4]; poly([t5, [t5[0] - 1.5 + sway(ph, .5, wind), t5[1] + 3], [t5[0] - 2 + sway(ph, 1, wind * 1.5) + P.drag * 4, t5[1] + 8], [t5[0] + .6 + sway(ph, 1, wind * 1.5) + P.drag * 4, t5[1] + 8.4], [t5[0] + 1.4, t5[1] + 2]], wpn.tassel, 20.8, 50, {}); }
        if (wpn.embers) for (k = 0; k < 6; k++) { var ep = (ph + k * .19) % 1, et = 4 + M.hash(k, 3) * (wl - 2); add({ t: 'st', s: { rows: [ep < .5 ? 'G' : 'H'], w: 1, h: 1 }, x: Math.round(AF.hand[0] + wd[0] * et + (M.hash(k, 7) - .5) * 5), y: Math.round(AF.hand[1] + wd[1] * et - 1 - ep * 8), m: 'white', mG: 'r_' + wpn.r, z: 31, g: 51, fx: 1 }); }
        if (wpn.eye) { var lk = Math.round(Math.sin(6.2832 * ph)), ec = [Math.round(AF.hand[0] + wd[0] * 5.5), Math.round(AF.hand[1] + wd[1] * 5.5)]; st(Math.floor(ph * 8) === 6 ? 'weyeshut' : 'weye', ec, 'white', 21.5, 11, { mG: 'r_' + wpn.r }); if (Math.floor(ph * 8) !== 6) add({ t: 'st', s: { rows: ['K'], w: 1, h: 1 }, x: ec[0] + lk, y: ec[1], m: 'ink', z: 21.6, g: 11 }); } }
      if (wpn.bell) { var BR = wpn.bell * s, bc = [AF.hand[0] + P.drag * -4 + sway(ph, 1, .6), AF.hand[1] + 4 + BR * 1.15]; for (k = 0; k < 3; k++) ell([AF.hand[0] + (bc[0] - AF.hand[0]) * k / 3, AF.hand[1] + 1.5 + k * 2.2], 1.5, 1.5, 'iron', 21.5, 11, {});
        var bq = [[-.3, -1], [.3, -1], [.52, -.62], [.6, .1], [.8, .62], [1.08, .98], [1.1, 1.12], [-1.1, 1.12], [-1.08, .98], [-.8, .62], [-.6, .1], [-.52, -.62]].map(function (p) { return [bc[0] + p[0] * BR, bc[1] + p[1] * BR]; });
        ell([bc[0], bc[1] + BR * 1.22], BR * .24, BR * .24, 'iron', 21.6, 11, {}); var bell = poly(bq, wpn.m || 'brass', 22, 11, { sm: 3, sh: 'bend', ln: 2 }); poly([[bc[0] - BR * 1.3, bc[1] + BR * .84], [bc[0] + BR * 1.3, bc[1] + BR * .84], [bc[0] + BR * 1.3, bc[1] + BR * 1.2], [bc[0] - BR * 1.3, bc[1] + BR * 1.2]], 'gold', 22.1, 11, { in: bell, sh: 'bend', ax: bc[0], aw: BR * 1.1 }); poly([[bc[0] - BR, bc[1] - BR * .3], [bc[0] + BR, bc[1] - BR * .3], [bc[0] + BR, bc[1] - BR * .16], [bc[0] - BR, bc[1] - BR * .16]], wpn.m || 'brass', 22.1, 11, { in: bell, tone: 1 }); AF.tip = bc; }
      else if (wpn.flail) { var fd = [Math.sin(P.w * D), -Math.cos(P.w * D)], h1 = [AF.hand[0] + fd[0] * 5 * s, AF.hand[1] + fd[1] * 5 * s], cl = wpn.chain * s, bp = [h1[0] + fd[0] * cl * .75 + P.drag * -5, h1[1] + fd[1] * cl * .4 + cl * .55 + Math.abs(sway(ph, 1, .5))]; cap([AF.hand[0] - fd[0] * 3 * s, AF.hand[1] - fd[1] * 3 * s], 1.3 * s, h1, 1.3 * s, 'wood', 21, 11, { ln: 2 });
        for (k = 1; k < 5; k++) ell([h1[0] + (bp[0] - h1[0]) * k / 5, h1[1] + (bp[1] - h1[1]) * k / 5 + Math.sin(k / 5 * 3.14) * 2], 1.7, 1.7, 'iron', 21.2, 53 + k, {}); ell(bp, wpn.flail * s, wpn.flail * s, wpn.m || 'iron', 23, 11, { ln: 2 }); ell([bp[0], bp[1] + wpn.flail * s * .2], wpn.flail * s * .96, wpn.flail * s * .3, 'brass', 23.1, 11, { noln: 1, nosh: 1 }); AF.tip = bp; }
      else if (wpn.fist && wpn.hang) { st(wpn.fist, [AF.hand[0], AF.hand[1] + 1], wpn.m || 'steel', 22, 11, { m2: wpn.g || 'iron', ln: 2 }); }
      else if (wpn.fist) { st(M.point(M.STAMPS[wpn.fist], Math.atan2(AF.d[0], -AF.d[1]) / D), [AF.W[0] + AF.d[0] * 2, AF.W[1] + AF.d[1] * 2], wpn.m || 'steel', 22, 11, { m2: wpn.g || 'gold', m3: wpn.h || 'iron', mG: 'r_' + (wpn.r || 'common'), ln: 2 }); } }
    own = 'trinket';
    if (tr && tr.off) off = tr.off;
    if (!off && tr && tr.k === 'aegis') { off = { k: 'hang', s: tr.st, m: tr.m, r: tr.r, g: tr.g }; own = 'trinket'; }
    if (off && AB.hand && !rc.noWpn) { if (off.k === 'door') { var dw = off.w * s, dh = off.h * s, dx = AB.hand[0] + 1, dy = AB.hand[1] + dh * .1; poly([[dx - dw / 2, dy - dh / 2], [dx + dw / 2, dy - dh / 2], [dx + dw / 2, dy + dh / 2], [dx - dw / 2, dy + dh / 2]], off.c || 'iron', 24, 12, { n: [-.3, -.3], ln: 2 }); for (k = 0; k < 3; k++) poly([[dx - dw / 2 + 1.5, dy - dh / 2 + 3 + k * dh * .3], [dx + dw / 2 - 1.5, dy - dh / 2 + 3 + k * dh * .3], [dx + dw / 2 - 1.5, dy - dh / 2 + 5 + k * dh * .3], [dx - dw / 2 + 1.5, dy - dh / 2 + 5 + k * dh * .3]], off.trim || 'charcoal', 24.1, 12, { tone: 1, norim: 1 }); st('keyhole', [dx, dy], 'gold', 24.2, 12, {}); }
      else if (off.k === 'shield') { ell([AB.hand[0] + 1, AB.hand[1]], off.size * (b.wk || 1), off.size * 1.15 * (b.wk || 1), off.c || 'iron', -18.5, 12, { ln: 2 }); ell([AB.hand[0] + 1, AB.hand[1]], off.size * .55 * (b.wk || 1), off.size * .65 * (b.wk || 1), off.trim || 'gold', -18.4, 12, {}); if (off.glow) st('gem', [AB.hand[0] + 1, AB.hand[1]], 'white', -18.3, 12, { mG: 'r_' + off.r }); }
      else if (off.k === 'hang') st(off.s, [AB.hand[0], AB.hand[1] + 2], off.m || 'iron', -19.5, 12, { mG: off.glowM || 'r_' + (off.r || 'common'), m2: off.g });
      else st(M.point(R.weapon(off, b.wk), P.ow === undefined ? 90 : P.ow), AB.hand, off.m || 'steel', -20.5, 12, { m2: off.g || 'gold', m3: off.h || 'leather', mG: 'r_' + (off.r || 'common'), ln: 2 }); }
    if (rc.scarf) { own = 'scarf'; var sc = rc.scarf, K0 = [ch[0] - 6, ch[1] + 1.5], q1 = sway(ph, .4, wind) + P.drag * 3, q2 = sway(ph, .8, wind * 1.5) + P.drag * 7, q3 = sway(ph, 1, wind * 2) + P.drag * 10, fl = Math.sin(6.2832 * ph) * 1.2;
      ell([ch[0] + 1, ch[1] + 1.8], b.headW * .34, 2, sc, 13.2, 13, { ln: 1 });
      var tA = poly([[K0[0] + 1, K0[1] - 2], [K0[0] - 5 + q1, K0[1] - 2.5], [K0[0] - 9.5 + q2, K0[1] + 2 - fl * .5], [K0[0] - 12 + q3 * .6, K0[1] + 9 + fl], [K0[0] - 9.5 + q3 * .6, K0[1] + 7.5 + fl], [K0[0] - 7.5 + q3 * .6, K0[1] + 11 + fl], [K0[0] - 5.5 + q2, K0[1] + 3.5], [K0[0] - 3 + q1, K0[1] + 1.5], [K0[0] + 1, K0[1] + 1.5]], sc, -24, 13, { sh: 'drop' });
      poly([[K0[0] - 16, K0[1] + 5.4 + fl], [K0[0] + 2, K0[1] + 5.4 + fl], [K0[0] + 2, K0[1] + 7 + fl], [K0[0] - 16, K0[1] + 7 + fl]], 'sailwhite', -23.9, 13, { in: tA, noln: 1, nosh: 1 });
      poly([[K0[0] + 1, K0[1]], [K0[0] - 2 + q1, K0[1] + 3], [K0[0] - 4 + q2 * .5, K0[1] + 8 - fl], [K0[0] - 2 + q2 * .5, K0[1] + 9.5 - fl], [K0[0] - .6, K0[1] + 6], [K0[0] + 1.4, K0[1] + 3]], sc, -24.5, 55, { sh: 'drop', tb: -.25 }); }
    own = 'trinket'; var au = gear(rc.aura);
    if (au && au.wings && !tr) tr = { k: 'wings', wm: au.wm }; else if (au && au.wings) tr = mix(tr, { wings2: au.wm });
    if (tr) { var tg = tr.wm || 'r_' + (tr.r || 'common');
      if (tr.k === 'scarf') { ell([ch[0] + 1, ch[1] - .6], b.headW * .36, 2.2, tr.c, 13.2, 13, { ln: 1 }); var sl2 = (tr.len || 8); poly([[ch[0] - 3, ch[1] - 2], [ch[0] - 6 + sway(ph, .4, wind) + P.drag * 3, ch[1] - 1], [ch[0] - 6 - sl2 * .6 + sway(ph, .8, wind * 1.4) + P.drag * 6, ch[1] + sl2 * .5], [ch[0] - 8 - sl2 + sway(ph, 1, wind * 1.8) + P.drag * 9, ch[1] + sl2 * .4 + 1], [ch[0] - 6 - sl2 * .7 + sway(ph, .8, wind * 1.4) + P.drag * 6, ch[1] + sl2 * .5 + 3], [ch[0] - 4 + sway(ph, .4, wind), ch[1] + 2.4]], tr.c, -24, 13, { sh: 'drop' }); }
      if (tr.k === 'stamp') st(tr.s, tr.at === 'shoulder' ? [sF[0] - 2, sF[1] - b.rA[0] - .6] : tr.at === 'belt' ? T(-b.hipW * .2, 0) : T(b.chW * .1, tl * .8), tr.c || 'crimson', tr.at === 'shoulder' ? 23 : 3, 13, { m2: tr.c2 || 'jade', mG: tg });
      if (tr.k === 'worn') { var wp = tr.at === 'neck' ? T(b.chW * .12, tl * .86) : tr.at === 'belt' ? T(-b.hipW * .3, 1.5) : tr.at === 'shoulder' ? [sF[0] - 2, sF[1] - b.rA[0] - .6 + (tr.bob && Math.floor(ph * 8) % 4 === 1 ? -1 : 0)] : T(0, tl * .6); st(tr.s, wp, tr.c || 'iron', tr.at === 'shoulder' ? 23 : tr.at === 'belt' ? 8.5 : 3, 13, { m2: tr.c2 || 'jade', mG: tg, ln: tr.at === 'shoulder' ? 2 : 0 }); if (tr.squawk && Math.floor(ph * 8) === 3) st('squawk', [wp[0] + 5, wp[1] - 9], 'white', 23.1, 13, { fx: 1 }); }
      if (tr.k === 'back') { st(M.point(R.weapon(tr.w, b.wk), tr.ang || 333.4), T(-b.shW * .1, tl * .45), tr.w.m || 'steel', -25, 13, { m2: tr.w.g || 'gold', m3: tr.w.h || 'wood', mG: tg }); if (tr.coil) st('coil', T(-b.hipW * .5 - 1, 1), 'rope', 8.6, 13, {}); }
      if (tr.k === 'bottles') for (k = 0; k < 3; k++) st('w_bottle', [sF[0] - 5 - k * 3, sF[1] - 3 - k * 1.5 + (k === 1 ? Math.round(Math.sin(6.2832 * ph)) : 0)], 'white', -25 + k * .1, 13, { mG: k === 1 ? 'cream' : 'jade' });
      if (tr.k === 'juggle') for (k = 0; k < 3; k++) { var ja = 6.2832 * (ph + k / 3); st(M.point(R.weapon({ k: 'blade', len: 6, w: 2, guard: 'bar', gl: 2 }), (ph * 360 * 2 + k * 120) % 360), [hc[0] + Math.cos(ja) * 9 + 2, hc[1] - hb - 9 + Math.sin(ja) * 4], 'steel', 26, 52 + k, { m2: 'brass', m3: 'leather' }); }
      if (tr.k === 'beads') st('bead', T(-b.chW * .3, tl - 1), 'white', 3, 13, { tl: 1, mG: tg });
      if (tr.k === 'banner') { cap(T(-b.shW * .4, tl * .4), .9, [ch[0] - b.shW * .5 - 5, ch[1] - 30 * s], .9, 'wood', -26, 14, {}); var fx1 = ch[0] - b.shW * .5 - 5, fy1 = ch[1] - 30 * s; poly([[fx1, fy1], [fx1 - 7 + sway(ph, .5, wind), fy1 + 1.5], [fx1 - 15 + sway(ph, 1, wind * 1.5), fy1 - .5], [fx1 - 14 + sway(ph, 1, wind * 1.5), fy1 + 9], [fx1 - 7 + sway(ph, .5, wind), fy1 + 11], [fx1 - .4, fy1 + 10]], tr.c, -25, 14, { sh: 'drop' }); st('skull', [fx1 - 8 + sway(ph, .5, wind), fy1 + 6], 'white', -24.9, 14, {}); }
      if (tr.k === 'orbs') for (k = 0; k < tr.n; k++) { var oa = 6.2832 * (ph + k / tr.n), ox2 = Math.cos(oa) * (b.shW * .5 + 9), oz = Math.sin(oa); st('orb', [pel[0] + ox2, ch[1] - 2 + oz * 3 + (k % 2) * 6], 'white', oz > 0 ? 26 : -27, 15 + k, { mG: tg }); }
      if (tr.k === 'wings' || tr.wings2) [-1, 1].forEach(function (sd) { if (tr.wings2) tg = tr.wings2; var wx = ch[0] - 2, wy = ch[1] + 1, f = sway(ph, 1, 2); poly([[wx, wy], [wx + sd * 8 - 3, wy - 12 + f], [wx + sd * 20 - 4, wy - 20 + f * 2], [wx + sd * 17 - 4, wy - 10 + f], [wx + sd * 21 - 4, wy - 4 + f], [wx + sd * 13 - 3, wy + 1], [wx + sd * 14 - 3, wy + 8], [wx + sd * 6 - 2, wy + 5]], tg, -31, 16, { fx: 1, tone: sd < 0 ? 2 : 3, norim: 1 }); });
    }
    own = 'fx';
    // --- effects of the pose (smears and bursts): flat glow shapes, no line round them
    var fw = rc.trailM || 'fxw', ft = rc.trailM ? 3 : 4;   // a mate's streaks are drawn in the mate's colour, never white
    (P.fx || []).forEach(function (f) { var gm = rc.trailM ? rc.trailM : wpn && wpn.r && wpn.r !== 'common' && wpn.r !== 'uncommon' ? 'r_' + wpn.r : 'fxw', cx = (f.at === 'hand' ? AF.hand[0] : f.at === 'off' ? AB.hand[0] : pel[0]) + (f.x || 0) * s, cy = (f.at === 'hand' ? AF.hand[1] : f.at === 'off' ? AB.hand[1] : ch[1]) + (f.y || 0) * s, q = [], i, n = 14;
      if (f.k === 'arc') { var rr = f.r * s; for (i = 0; i <= n; i++) { var an = (f.a0 + (f.a1 - f.a0) * i / n) * D; q.push([cx + Math.sin(an) * rr, cy - Math.cos(an) * rr]); } for (i = n; i >= 0; i--) { var an2 = (f.a0 + (f.a1 - f.a0) * i / n) * D, r2 = rr - f.w * s * Math.sin(3.1416 * Math.pow(i / n, f.sk || 1)); q.push([cx + Math.sin(an2) * r2, cy - Math.cos(an2) * r2]); } poly(q, fw, 30, 40, { fx: 1, tone: ft, norim: 1 });
        if (gm !== 'fxw' && !rc.trailM) { var q3 = []; for (i = 0; i <= n; i++) { var an3 = (f.a0 + (f.a1 - f.a0) * i / n) * D, r3 = rr - f.w * s * .55 * Math.sin(3.1416 * Math.pow(i / n, f.sk || 1)); q3.push([cx + Math.sin(an3) * r3, cy - Math.cos(an3) * r3]); } for (i = n; i >= 0; i--) { var an4 = (f.a0 + (f.a1 - f.a0) * i / n) * D, r4 = rr - f.w * s * Math.sin(3.1416 * Math.pow(i / n, f.sk || 1)); q3.push([cx + Math.sin(an4) * r4, cy - Math.cos(an4) * r4]); } poly(q3, gm, 30.1, 40, { fx: 1, tone: 2, norim: 1 }); } }
      if (f.k === 'burst') { for (i = 0; i < (f.n || 8); i++) { var ab = 6.2832 * i / (f.n || 8) + (f.rot || 0), r0 = f.r0 * s, r1 = f.r * s, wd = .16; poly([[cx + Math.cos(ab - wd) * r0, cy + Math.sin(ab - wd) * r0], [cx + Math.cos(ab) * r1, cy + Math.sin(ab) * r1], [cx + Math.cos(ab + wd) * r0, cy + Math.sin(ab + wd) * r0]], i % 2 ? (f.m || gm) : fw, 30, 40, { fx: 1, tone: i % 2 ? 2 : ft, norim: 1 }); } if (f.core) ell([cx, cy], f.core * s, f.core * s, fw, 30.2, 40, { fx: 1, tone: ft, norim: 1 }); }
      if (f.k === 'ring') { var ro = { t: 'ell', x: cx, y: cy, rx: f.r * s - 1.4, ry: (f.r * s - 1.4) * (f.flat || 1), m: 'fxw' }; var rp = ell([cx, cy], f.r * s, f.r * s * (f.flat || 1), f.m || gm, f.z || 30, 40, { fx: 1, tone: 3, norim: 1 }); prepOut(ro); rp.out = ro; }
      if (f.k === 'dust') { for (i = 0; i < 3; i++) ell([pel[0] + (f.x || 0) * s - 4 + i * 4, -1.5 - (i % 2)], 2.2 - i * .3, 1.6, 'white', 3, 41, { fx: 1, tone: 3 - (i % 2), norim: 1, clipY: 0 }); }
    });
    // THE TELL: in a wind-up the weapon (or the fist, or the kicking foot) is drawn pure white. The fight has one rule: tap when it is white.
    if (P.white) { var wps = P.white === 'foot' ? footParts : parts.filter(function (p) { return p.own === 'weapon' && !p.fx; }), tip = P.white === 'foot' ? [LB.A[0] + 4 * s, LB.A[1]] : AF.tip || AF.hand; if (!wps.length && AF.handPart) wps = [AF.handPart]; wps.forEach(function (p) { p.wh = 1; });
      own = 'fx'; var sr = (P.white2 ? 4.5 : 6.5) * Math.min(2, s), sa; for (k = 0; k < 4; k++) { sa = k * 1.5708 + (P.white2 ? .785 : 0); poly([[tip[0] + Math.cos(sa - .5) * 1.4, tip[1] + Math.sin(sa - .5) * 1.4], [tip[0] + Math.cos(sa) * sr, tip[1] + Math.sin(sa) * sr], [tip[0] + Math.cos(sa + .5) * 1.4, tip[1] + Math.sin(sa + .5) * 1.4]], 'tell', 31, 60, { fx: 1, tone: 4, norim: 1 }); } ell(tip, 1.6, 1.6, 'tell', 31.1, 60, { fx: 1, tone: 4, norim: 1 }); }
    if (rc.layered) tidy(parts, { t: 'ell', x: hc[0], y: hc[1], rx: a + .5, ry: hb + .5 });
    return { parts: parts, hand: AF.hand, off: AB.hand, head: hc, chest: ch, pel: pel, top: hc[1] - hb };
  };
  /* ONE PICTURE PER GEAR PIECE AND DEPTH: the hero's parts are moved so that he is never more than 12 stacked pictures (NOTES, layers):
     trousers go into the coat's picture, the scarf and the sash into one, a hat into one (its back part is cut where the head is), a trinket into one, effects into one. */
  function tidy(parts, headEll) { prepOut(headEll); var tb = null;
    parts.forEach(function (p) { var o = p.own;
      if (o === 'legs') p.own = 'coat';
      else if (o === 'scarf') { if (p.z < 0) { p.z = 13.05 + p.z * .001; p.out = p.out || headEll; } }
      else if (o === 'fx') { if (p.z < 15.9) p.z = 30 + p.z * .001; }
      else if (o === 'hat') { if (p.z < 0) { p.z = 13.95 + p.z * .0001; p.out = p.out || headEll; } else if (p.z > 14) p.z = 14 + (p.z - 14) * .1; }
      else if (o === 'coat' && p.z >= 8 && p.z < 15.9) p.z = p.z < 9 ? 7.9 + (p.z - 8) * .01 : 16 + p.z * .001;
      else if (o === 'weapon' && p.z < 15.9) p.z = 20.5 + p.z * .001;
      else if (o === 'trinket') { var bd = p.z < -15 ? 0 : p.z < 8 ? 1 : p.z < 15.9 ? 2 : 3; if (tb === null) tb = [bd, p.z]; else if (bd !== tb[0]) p.z = tb[1] + p.z * .0001; } }); }
  function prepOut(p) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; if (p.t === 'poly') p.q.forEach(function (a) { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); }); else { x0 = p.x - p.rx; x1 = p.x + p.rx; y0 = p.y - p.ry; y1 = p.y + p.ry; p.cs = 1; p.sn = 0; } p.bx0 = x0; p.bx1 = x1; p.by0 = y0; p.by1 = y1; }

  // ---------- the sea beast: a neck out of the water, a head with a hinged jaw and hand-made teeth
  R.serpent = function (rc, P) {
    P = mix({ reach: 0, rise: 0, jaw: .25, ph: 0, coil: 1 }, P); var s = rc.scale || 1, parts = [], r = (rc.r || 7) * s, Hh = (rc.rise || 54) * s + P.rise * s, hx = (rc.reach || 16) * s + P.reach * s, hs = (rc.headS || 9) * s, ph = P.ph, i, n = 26, pts = [];
    function add(p) { parts.push(p); return p; }
    for (i = 0; i <= n; i++) { var t = i / n, e = t * t * (3 - 2 * t); pts.push([-10 * s + (hx - hs * .9 + 10 * s) * e + Math.sin(3.1416 * t * 1.25 + .3) * -13 * s * (1 - t * .55) + Math.sin(6.2832 * (ph + t * .8)) * 1.6 * s * t * (1 - t) * 4, 6 - (Hh + 6) * (t + .12 * Math.sin(3.1416 * t)), r * (1.22 - .36 * t)]); }
    for (i = 0; i < n; i++) { var p0 = pts[i], p1 = pts[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      add({ t: 'cap', x0: p0[0], y0: p0[1], r0: p0[2], x1: p1[0], y1: p1[1], r1: p1[2], m: rc.c, z: 0, g: 1, clipY: 0 });
      add({ t: 'cap', x0: p0[0] - nx * p0[2] * .42, y0: p0[1] - ny * p0[2] * .42, r0: p0[2] * .56, x1: p1[0] - nx * p1[2] * .42, y1: p1[1] - ny * p1[2] * .42, r1: p1[2] * .56, m: rc.belly || 'belly', z: .5, g: 1, clipY: 0, noln: 1, nosh: 1, tb: -.12 });
      if (rc.bands && i % 3 === 0) add({ t: 'cap', x0: p0[0] + nx * p0[2] * .5, y0: p0[1] + ny * p0[2] * .5, r0: p0[2] * .5, x1: p1[0] + nx * p1[2] * .5, y1: p1[1] + ny * p1[2] * .5, r1: p1[2] * .5, m: rc.bands, z: .4, g: 1, clipY: 0, noln: 1, nosh: 1 });
      if (rc.fins && i % 3 === 1 && i > 2 && i < n - 1) { var fh = rc.fins * s * (1 + .3 * Math.sin(i)); add({ t: 'poly', q: [[p0[0] + nx * p0[2] * .7, p0[1] + ny * p0[2] * .7], [p0[0] + nx * (p0[2] + fh) - dx / l * fh * .5, p0[1] + ny * (p0[2] + fh) - dy / l * fh * .5], [p1[0] + nx * p1[2] * .7 + dx / l * 2, p1[1] + ny * p1[2] * .7 + dy / l * 2]], m: rc.fin || 'fin', z: -1, g: 2, clipY: 0 }); } }
    if (P.coil) { [[-34, 9, 1], [-52, 6, .7]].forEach(function (c, j) { var cx = c[0] * s + Math.sin(6.2832 * (ph + j * .4)) * 1.5, rr = c[1] * s; add({ t: 'ell', x: cx, y: 1, rx: rr * 1.5, ry: rr * (1 + .08 * Math.sin(6.2832 * (ph + j * .3))), m: rc.c, z: -3 - j, g: 5 + j, clipY: 0 }); if (rc.fins) add({ t: 'poly', q: [[cx - rr * .9, -rr * .7], [cx - rr * .2, -rr - rc.fins * s * c[2] * 1.4], [cx + rr * .8, -rr * .7]], m: rc.fin || 'fin', z: -3.5 - j, g: 7 + j, clipY: 0 }); });
      add({ t: 'poly', q: [[-66 * s, 0], [-72 * s + Math.sin(6.2832 * ph) * 2, -13 * s], [-64 * s, -8 * s], [-60 * s + Math.sin(6.2832 * ph) * 2, -15 * s], [-59 * s, 0]], m: rc.fin || 'fin', z: -6, g: 9, clipY: 0 }); }
    var hc = [hx, -Hh], ja = P.jaw * 34 * D; function HP(u, v) { return [hc[0] + u * hs, hc[1] + v * hs]; } function JP(u, v) { var x = u + .7, y = v - .2, c = Math.cos(ja), sn = Math.sin(ja); return HP(-.7 + x * c - y * sn, .2 + x * sn + y * c); }
    var up = [[-1.1, -.1], [-.8, -.85], [0, -1.02], [.9, -.8], [1.9, -.42], [2.3, -.1], [2.2, .16], [1.0, .2], [-.5, .34]], lo = [[-.9, .16], [1.0, .2], [2.0, .22], [1.9, .5], [1.0, .74], [0, .86], [-.9, .6]];
    if (rc.frill) { add({ t: 'poly', q: [HP(-.6, -.7), HP(-1.9, -1.9), HP(-1.5, -.9), HP(-2.4, -.8), HP(-1.6, -.2), HP(-2.2, .5), HP(-1.0, .3)], m: rc.frill, z: 8, g: 20 }); }
    if (rc.horns) { add({ t: 'poly', q: [HP(-.5, -.8), HP(-1.3, -1.6), HP(-1.2, -2.6), HP(-.7, -1.7), HP(.0, -1.0)], m: 'bone', z: 8.5, g: 21 }); add({ t: 'poly', q: [HP(.1, -.95), HP(-.1, -1.7), HP(.5, -2.5), HP(.5, -1.6), HP(.7, -.9)], m: 'bone', z: 11.5, g: 22 }); }
    add({ t: 'poly', q: [HP(-.6, 0), HP(1.9, 0), JP(1.8, .4), JP(-.5, .5)], m: 'mouth', z: 9, g: 23, tone: 1, norim: 1 });
    add({ t: 'poly', q: lo.map(function (p) { return JP(p[0], p[1]); }), sm: 4, m: rc.belly || 'belly', z: 9.5, g: 24, sh: 'ball', wh: P.white });
    var uh = add({ t: 'poly', q: up.map(function (p) { return HP(p[0], p[1]); }), sm: 4, m: rc.c, z: 10, g: 25, sh: 'ball' });
    var fang = rc.teeth === 't_fangs', tw = Math.max(2, Math.round(hs * .22)), th = Math.max(2, Math.round(hs * (fang ? .5 : .32))), nT = Math.max(3, Math.round(hs * 1.5 / (tw + 1))), jx = JP(.5, .2);
    function teeth(down, n, hgt) { var rows = [], y, k2, x2; for (y = 0; y < hgt; y++) { var r2 = ''; for (k2 = 0; k2 < n; k2++) { var hk = fang && (k2 === 0 || k2 === n - 1) ? hgt : Math.max(2, hgt - 1 - (k2 % 2)), yy = down ? y : hgt - 1 - y, wd = yy >= hk ? 0 : Math.max(1, Math.round(tw * (1 - yy / hk))), l = Math.floor((tw - wd) / 2); for (x2 = 0; x2 < tw; x2++) r2 += wd && x2 >= l && x2 < l + wd ? (x2 === l + wd - 1 && wd > 1 ? 'w' : 'W') : '.'; r2 += '.'; } rows.push(r2); } return { rows: rows, w: n * (tw + 1), h: hgt }; }
    add({ t: 'st', s: teeth(1, nT, th), x: Math.round(HP(.55, 0)[0]), y: Math.round(HP(0, .16)[1]), m: 'white', z: 10.5, g: 25, wh: P.white });
    var tl2 = teeth(0, nT - 1, Math.max(2, th - 1)); add({ t: 'st', s: tl2, x: Math.round(jx[0] + 1), y: Math.round(JP(.5, .22)[1]) - tl2.h + Math.round(P.jaw * hs * .3), m: 'white', z: 9.6, g: 24, wh: P.white });
    var en = P.eye || rc.eye || 'E_beast'; if (hs >= 14 && M.STAMPS[en + 'XL']) en += 'XL'; var es = M.STAMPS[en];
    add({ t: 'st', s: es, x: Math.round(HP(.4, 0)[0]) - es.ax, y: Math.round(HP(0, -.5)[1]) - es.ay, m: rc.c, z: 11, g: 25, mG: rc.glowM || 'r_mythical' });
    add({ t: 'st', s: M.STAMPS.nostril, x: Math.round(HP(1.75, 0)[0]), y: Math.round(HP(0, -.3)[1]), m: rc.c, z: 11, g: 25 });
    if (rc.whisk) [0, 1].forEach(function (j) { var w0 = HP(1.9, .0), sw = Math.sin(6.2832 * (ph + j * .3)) * 2; add({ t: 'cap', x0: w0[0], y0: w0[1], r0: 1, x1: w0[0] + 6 * s, y1: w0[1] + (j ? 5 : -4) * s + sw, r1: .8, m: rc.whisk, z: 10.4, g: 26 }); add({ t: 'cap', x0: w0[0] + 6 * s, y0: w0[1] + (j ? 5 : -4) * s + sw, r0: .8, x1: w0[0] + 9 * s, y1: w0[1] + (j ? 11 : -1) * s + sw * 1.5, r1: .7, m: rc.whisk, z: 10.4, g: 26 }); });
    add({ t: 'st', s: M.STAMPS.splash, x: Math.round(pts[0][0] - 7), y: -3, m: 'white', z: 40, g: 30 });
    (P.fx || []).forEach(function (f) { if (f.k === 'burst') for (i = 0; i < 8; i++) { var ab = 6.2832 * i / 8, cx = hc[0] + hs * 2.4, cy = hc[1] + hs * .3; add({ t: 'poly', q: [[cx + Math.cos(ab - .16) * f.r0, cy + Math.sin(ab - .16) * f.r0], [cx + Math.cos(ab) * f.r, cy + Math.sin(ab) * f.r], [cx + Math.cos(ab + .16) * f.r0, cy + Math.sin(ab + .16) * f.r0]], m: 'fxw', z: 30, g: 40, fx: 1, tone: 4, norim: 1 }); } });
    return { parts: parts, head: hc, top: -Hh - hs };
  };
  R.prepOut = prepOut;
  R.build = function (rc, pose, opt) { return (rc.rig === 'serpent' ? R.serpent : R.biped)(rc, pose, opt); };
  // one finished frame: recipe + pose -> indexed pixel frame (cached by the caller)
  /* LAYERS (the Roblox way): a part belongs to one picture = its owner (body, legs, boots, coat, hair, hat, trinket, weapon, fx) in one of four depth bands.
     R.layerOf sets p.lk (the layer's name) and p.lo (its place in the stack); the web frame draws a dark line where a higher layer lies on a lower one,
     which is exactly what stacked ImageLabels with their own outlines show. */
  var OWN = ['weapon', 'body', 'coat', 'legs', 'boots', 'scarf', 'hair', 'hat', 'trinket', 'fx'], BANDS = [-15, 8, 15.9];
  R.layerOf = function (parts, sortZ) { parts.forEach(function (p) { if (p.lk) return; var bd = p.z < BANDS[0] ? 0 : p.z < BANDS[1] ? 1 : p.z < BANDS[2] ? 2 : 3, o = p.own || 'body'; p.lk = o + bd; p.lo = bd * 12 + OWN.indexOf(o); if (sortZ) p.z = p.lo * 200 + p.z; }); return parts; };
  R.LAYER = { owners: OWN, bands: BANDS };
  R.frame = function (rc, pose, opt) { opt = opt || {}; var b = R.build(rc, pose, opt); if (rc.layered || opt.layered) R.layerOf(b.parts, 1); var fr = M.render(b.parts, { flip: opt.flip, sx: pose && pose.sx, sy: pose && pose.sy, rim: opt.rim || rc.rim, layerLine: rc.layered || opt.layered }); fr.info = b; fr.rc = rc; return fr; };
})();
