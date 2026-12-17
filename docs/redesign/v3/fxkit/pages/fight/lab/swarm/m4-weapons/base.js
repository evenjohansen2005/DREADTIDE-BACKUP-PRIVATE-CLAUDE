/* M4 BODY AND POWDER: the kit (brief 039, swarm lane M4). Built ON the dojo engine (../../dojo/engine.js, read-only, loaded not edited).
   Adds: the deck props (mast, furled sail, lantern, barrels, gun hatch), pixel weapons drawn at the hero's real hand (flintlock, hand cannon,
   harpoon gun), a kick leg in the hero's own trouser and boot colours, lit bombs, barrels as objects, smoke banks, tracers, ropes, sea splashes,
   reticles, powder trails, fireworks; and a tiny composer: M4.clip(id, name, rarity, o) -> a context with seg() poses and custom fx.
   Every item is a pure function of (clip, time), like every dojo clip. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, dith = E.dith, B = window.BEATS;
  var M4 = window.M4 = { items: [], byId: {} };
  var SEA_TOP = 86, SEA_BOT = 106, RAIL_TOP = 92, DECK = 118;
  var RAR = { common: { band: '#3A4660', col: '#D8E0EA', css: '#8E9CBC' }, rare: { band: '#1E4E8A', col: '#9FE8FF', css: '#3E8BFF' }, epic: { band: '#4A2080', col: '#E0C0FF', css: '#A64DFF' }, legendary: { band: '#7A4A08', col: COL.gold, css: '#FF9A1F' }, mythical: { band: '#5A0A18', col: '#FF8070', css: '#FF2E63' } };
  M4.RAR = RAR;
  var POW = { blk: '#1A1620', blkL: '#3A3444', iron: '#4A5468', ironL: '#9AA6B8', ironD: '#262A36', brass: '#E0A830', brassL: '#FFE27A', brassD: '#8A5A14', rope: '#C9A87C', ropeD: '#8C6B4A', smoke: '#5A5068', smokeL: '#857A92', smokeP: '#B8AEC4', flash: '#FFF4D8', fire: '#FFB03C' };
  M4.POW = POW;

  /* ------------------------------------------------------------ hero handles (cached) and his colours */
  var HEROES = {};
  function heroWith(w) { if (!w) return E.hero; if (!HEROES[w]) { var P = window.PEOPLE, g = {}, pg = (window.PLAYER && PLAYER.gear) || {}; for (var k in pg) g[k] = pg[k]; g.weapon = w; HEROES[w] = P.avatar((window.PLAYER && PLAYER.look) || null, g); HEROES[w].id = (HEROES[w].id || 'hero') + '_m4' + w; } return HEROES[w]; }
  M4.heroWith = heroWith;
  var HC = null;   // the hero's trouser / boot / skin / shirt colours, read from his idle sprite (so the kick leg is HIS leg)
  function heroCols() { if (HC) return HC; var img = E.spr(E.hero, 'idle', 0, false, '', '', 1), d = img.getContext('2d').getImageData(0, 0, 200, 150).data;
    function at(x, y) { var o = (y * 200 + x) * 4; return d[o + 3] > 100 ? 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')' : null; }
    function col(y0, y1) { var cnt = {}, best = null, bn = 0; for (var y = y0; y <= y1; y++) for (var x = 88; x < 112; x++) { var c = at(x, y); if (!c) continue; var o = (y * 200 + x) * 4, lum = d[o] + d[o + 1] + d[o + 2]; if (lum < 90) continue; cnt[c] = (cnt[c] || 0) + 1; if (cnt[c] > bn) { bn = cnt[c]; best = c; } } return best; }
    HC = { trouser: col(114, 121) || '#2A3A6A', boot: col(125, 129) || '#8A5A34', shirt: col(100, 108) || '#E8E8F0' }; return HC; }
  /* the hand: the farthest painted pixel at arm height of a pose (cached). Used to put a pistol / cannon IN his hand. */
  var HANDS = {};
  function handOf(h, anim, tick, flip, nw) { var k = h.id + anim + tick + (flip ? 1 : 0) + (nw ? 1 : 0); if (HANDS[k]) return HANDS[k];
    var img = E.spr(h, anim, tick, flip, '', '', nw), d = img.getContext('2d').getImageData(0, 0, 200, 150).data, bx = flip ? 999 : -1, by = 100;
    for (var y = 90; y <= 108; y++) for (var x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 100) { if (!flip && x > bx) { bx = x; by = y; } if (flip && x < bx) { bx = x; by = y; } }
    return (HANDS[k] = { dx: bx - 100, dy: by - 130 }); }
  M4.handOf = handOf;

  /* ------------------------------------------------------------ pixel drawing helpers */
  function rect(X, x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), w, h); }
  function outlined(X, x, y, w, h, c, ink) { rect(X, x - 1, y - 1, w + 2, h + 2, ink || COL.ink); rect(X, x, y, w, h, c); }
  M4.rect = rect;
  /* a flintlock: barrel along dir (1 right, -1 left), grip down-back. (x, y) = the hand. kick = recoil in px (barrel tips up) */
  function pistol(X, x, y, dir, kick, gold) { x = R(x); y = R(y); dir = dir || 1; var up = kick ? -1 : 0, bx = dir > 0 ? x : x - 10;
    rect(X, bx - 1, y - 3 + up, 12, 4, COL.ink); rect(X, bx, y - 2 + up, 10, 2, gold ? POW.brass : POW.iron); rect(X, bx, y - 2 + up, 10, 1, gold ? POW.brassL : POW.ironL);
    rect(X, dir > 0 ? bx + 9 : bx, y - 3 + up, 1, 1, POW.ironL);                                     // front sight
    rect(X, x - dir * 3 - 1, y - 1, 4, 5, COL.ink); rect(X, x - dir * 3, y, 2, 4, COL.wood); rect(X, x - dir * 3, y, 2, 1, COL.woodL);   // grip
    rect(X, x - dir * 1, y - 3 + up, 2, 1, POW.brass); rect(X, dir > 0 ? x + 1 : x - 2, y + 1, 1, 1, POW.ironD); }                       // lock + trigger
  /* the hand cannon: a short brass-banded iron tube carried at the hip. (x, y) = the hand at the stock; L long */
  function handCannon(X, x, y, dir, kick, L) { x = R(x); y = R(y); dir = dir || 1; L = L || 20; var k = R(kick || 0), x0 = dir > 0 ? x - 6 - k : x - L + 6 + k;
    rect(X, x0 - 1, y - 5, L + 2, 9, COL.ink); rect(X, x0, y - 4, L, 7, POW.iron); rect(X, x0, y - 4, L, 2, POW.ironL); rect(X, x0, y + 2, L, 1, POW.ironD);
    var mz = dir > 0 ? x0 + L - 3 : x0; rect(X, mz - 1, y - 6, 5, 11, COL.ink); rect(X, mz, y - 5, 3, 9, POW.brass); rect(X, mz, y - 5, 3, 1, POW.brassL);   // muzzle ring
    rect(X, x0 + R(L * 0.45), y - 4, 2, 7, POW.brass); rect(X, dir > 0 ? x0 + 2 : x0 + L - 4, y - 4, 2, 7, POW.brassD);
    rect(X, dir > 0 ? x0 - 4 : x0 + L, y - 2, 4, 5, COL.ink); rect(X, dir > 0 ? x0 - 3 : x0 + L, y - 1, 3, 3, COL.wood);
    return { mx: dir > 0 ? x0 + L + 1 : x0 - 1, my: y - 1 }; }
  /* the harpoon gun: a long wooden stock with an iron tube; the harpoon sits in it (loaded) or not */
  function harpoonGun(X, x, y, dir, loaded) { x = R(x); y = R(y); var x0 = x - 8;
    rect(X, x0 - 1, y - 3, 24, 5, COL.ink); rect(X, x0, y - 2, 22, 3, COL.wood); rect(X, x0, y - 2, 22, 1, COL.woodL); rect(X, x0 + 8, y - 3, 14, 2, POW.iron);
    if (loaded) { rect(X, x0 + 22, y - 3, 6, 1, POW.ironL); harpoonHead(X, x0 + 28, y - 3, 1); }
    return { mx: x0 + 24, my: y - 3 }; }
  function harpoonHead(X, x, y, dir) { x = R(x); y = R(y); rect(X, x - 1, y - 3, 3, 7, COL.ink); rect(X, x, y, 4 * dir, 1, POW.ironL); rect(X, x + 3 * dir, y - 1, 1, 3, POW.ironL); rect(X, x - dir, y - 2, 1, 1, POW.ironL); rect(X, x - dir, y + 2, 1, 1, POW.ironL); }
  /* a lit bomb: iron ball, highlight, cap, fuse with a spark that flickers; fuse 0..1 left */
  function bomb(X, x, y, r, fuse, a, big) { x = R(x); y = R(y); r = r || 4; X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = POW.blk; disc(X, x, y, r, 1); X.fillStyle = POW.blkL; disc(X, x - 1, y - 1, Math.max(1, r - 2), 1); rect(X, x - R(r / 2), y - R(r / 2) - 1, 1, 1, '#8A8098');
    rect(X, x - 1, y - r - 2, 3, 2, POW.brassD); var fl = R(2 + 4 * (fuse === undefined ? 1 : fuse)); for (var i = 0; i < fl; i++) rect(X, x + 1 + (i >> 1), y - r - 2 - i, 1, 1, POW.rope);
    if (fuse === undefined || fuse > 0) { var sx = x + 1 + (fl >> 1), sy = y - r - 2 - fl, fk = Math.floor(a / 40) & 1; rect(X, sx - 1, sy - 1, 3, 3, fk ? POW.fire : COL.pale); if (fk) { rect(X, sx - 3, sy, 2, 1, COL.gold); rect(X, sx + 2, sy - 2, 1, 1, COL.gold); } else { rect(X, sx + 2, sy + 1, 1, 1, COL.orange); rect(X, sx, sy - 3, 1, 2, COL.gold); } } }
  /* a barrel: upright (q = 0, 2) or rolling (q = 1, 3) in quarter turns; staves + hoops + ink */
  function barrel(X, x, y, q, sc, tint) { x = R(x); y = R(y); sc = sc || 1; var w = R(12 * sc), h = R(14 * sc); if (q & 1) { var t = w; w = h; h = t; }
    var x0 = x - (w >> 1), y0 = y - h; rect(X, x0 - 1, y0 - 1, w + 2, h + 2, COL.ink);
    for (var i = 0; i < (q & 1 ? h : w); i++) { var c = i % 3 === 0 ? (tint || COL.woodD) : i % 3 === 1 ? COL.wood : COL.woodL; if (q & 1) rect(X, x0, y0 + i, w, 1, c); else rect(X, x0 + i, y0, 1, h, c); }
    X.fillStyle = POW.ironD; var hp = [0.2, 0.75]; hp.forEach(function (p) { if (q & 1) X.fillRect(x0 + R(w * p), y0, 2, h); else X.fillRect(x0, y0 + R(h * p), w, 2); });
    X.fillStyle = POW.ironL; if (q & 1) X.fillRect(x0 + R(w * 0.2), y0, 1, 1); else X.fillRect(x0, y0 + R(h * 0.2), 1, 1);
    if (!(q & 1)) { rect(X, x0 + 1, y0, w - 2, 1, COL.woodL); } if (q === 2) rect(X, x0 + 2, y0 + h - 2, w - 4, 1, COL.woodD); }
  M4.draw = { pistol: pistol, handCannon: handCannon, harpoonGun: harpoonGun, bomb: bomb, barrel: barrel };
  /* the kick leg: from the hip (x, y = hip) to the foot at angle an (0 = straight ahead), length L; his own trouser + boot */
  function leg(X, x, y, an, L, dir) { var hc = heroCols(); dir = dir || 1; var fx = x + Math.cos(an) * L * dir, fy = y + Math.sin(an) * L;
    X.fillStyle = COL.ink; pline(X, x, y, fx, fy, 6); X.fillStyle = hc.trouser; pline(X, x, y, fx - Math.cos(an) * 3 * dir, fy - Math.sin(an) * 3, 4);
    var bx = R(fx), by = R(fy); rect(X, bx - 3, by - 3, 7, 7, COL.ink); rect(X, bx - 2, by - 2, 5, 5, hc.boot); rect(X, bx - 2, by - 2, 5, 1, '#C08850');
    return { x: fx, y: fy }; }
  M4.leg = leg;

  /* ------------------------------------------------------------ the deck props (painted on the bg layer of every M4 clip, in the scene palette's woods) */
  function props(X, g, ctx, ox, oy) { var bg = ctx.c.bg ? ctx.c.bg(g, -1) : 'deck', p = E.PAL[bg] || E.PAL.deck, ms = ctx.mastShake ? R(ctx.mastShake(g)) : 0, mx = 30 + ox + ms, top = 0 + oy;
    if (bg === 'void' && ctx.noPropsInVoid) return;
    var noM = ctx.noMast && ctx.noMast(g);
    if (!noM) {
    // furled sail on a yard, the mast, ropes to the rail
    rect(X, mx - 4, top, 8, DECK + oy - top, p.rail); rect(X, mx - 3, top, 6, DECK + oy - top, p.post); rect(X, mx - 3, top, 2, DECK + oy - top, p.railL);
    rect(X, mx - 30, top + 16, 64, 4, p.rail); rect(X, mx - 30, top + 16, 64, 1, p.railL);
    rect(X, mx - 28, top + 20, 60, 6, '#D8CCA8'); rect(X, mx - 28, top + 25, 60, 1, '#A89878'); for (var i = 0; i < 5; i++) rect(X, mx - 26 + i * 12, top + 20, 1, 6, '#A89878');
    X.fillStyle = p.rail; pline(X, mx + 3, top + 22, mx + 40, RAIL_TOP + 1 + oy, 1); pline(X, mx - 3, top + 22, mx - 34, RAIL_TOP + 1 + oy, 1);
    // the lantern hanging from the yard (swings when hit)
    var sw = ctx.lantern ? ctx.lantern(g) : Math.sin(g / 600) * 0.08, lx = mx + 22, ly = top + 20, L2 = 16, hx = lx + Math.sin(sw) * L2, hy = ly + Math.cos(sw) * L2;
    X.fillStyle = COL.ink; pline(X, lx, ly, hx, hy, 1); rect(X, hx - 3, hy, 7, 8, COL.ink); rect(X, hx - 2, hy + 1, 5, 6, ctx.lanternLit === false ? '#3A3040' : COL.fire); rect(X, hx - 1, hy + 2, 3, 3, COL.pale); rect(X, hx - 3, hy - 1, 7, 2, POW.brassD);
    if (ctx.lanternLit !== false && (Math.floor(g / 160) & 1)) rect(X, hx - 4, hy + 3, 1, 1, COL.gold);
    ctx.lanternPos = { x: hx - ox, y: hy + 4 - oy };
    } else { rect(X, mx - 5, DECK + oy - 3, 10, 3, '#2A180C'); }
    // barrels by the rail (the far side) unless the item uses them
    if (!ctx.noBackBarrels) { barrel(X, 214 + ox, DECK + 1 + oy, 0, 1); barrel(X, 228 + ox, DECK + 1 + oy, 0, 1); barrel(X, 221 + ox, DECK - 13 + oy, 0, 0.9); }
    // two gun hatches in the bulwark (closed)
    [150, 182].forEach(function (gx) { rect(X, gx + ox, 106 + oy, 12, 8, p.deckD); rect(X, gx + 1 + ox, 107 + oy, 10, 6, p.rail); });
  }

  /* ------------------------------------------------------------ custom fx types (all pixel, all whole px) */
  var FXT = E.FXT;
  FXT.m4 = function (c, f, a, u, g) { f.draw(c, a, u, g); };          // a free painter: { type: 'm4', g0, life, draw(X, a, u, g) }
  /* smoke cloud: discs that swell, rise and thin by dither; lingers. { x, y, n, r, seed, life, drift, cols } */
  FXT.smokeBank = function (c, f, a, u) { var rd = rng(f.seed), cs = f.cols || [POW.smoke, POW.smokeL, POW.smokeP];
    for (var i = 0; i < f.n; i++) { var st = rd() * (f.spread || 0.25), q = clamp((u - st) / (1 - st), 0, 1); if (u < st) continue; var an = rd() * 6.283, dd = (f.r || 10) * (0.3 + rd() * 0.9) * eo(q * 2), rr = (2 + rd() * 3) * (0.7 + eo(q) * (f.swell || 1.4));
      var x = f.x + Math.cos(an) * dd + (f.drift || 4) * q * 6, y = f.y + Math.sin(an) * dd * 0.6 - q * (f.rise || 10);
      c.fillStyle = cs[i % cs.length]; disc(c, x, y, rr, q < 0.55 ? 1 : q < 0.8 ? 0.5 : 0.25); } };
  /* tracer: a bullet's line, full for 2 frames, then a dotted ghost */
  FXT.tracer = function (c, f, a) { var lv = a < 34 ? 1 : 0.5, w = a < 17 ? 2 : 1; c.fillStyle = f.deep || COL.orange; pline(c, f.x0, f.y0 + 1, f.x1, f.y1 + 1, w, lv); c.fillStyle = f.col || COL.pale; pline(c, f.x0, f.y0, f.x1, f.y1, w, lv); };
  /* muzzle: a forward star + side sparks, 2-3 frames */
  FXT.muzzle = function (c, f, a) { var d = f.dir || 1, s = a < 33 ? 1 : 0.6, x = f.x, y = f.y, L = (f.L || 8) * s;
    c.fillStyle = COL.orange; disc(c, x + d * 2, y, (f.r || 3) * s + 1, 1); c.fillStyle = COL.gold; pline(c, x, y, x + d * L, y, 3); pline(c, x + d * 2, y, x + d * L * 0.6, y - L * 0.5, 1); pline(c, x + d * 2, y, x + d * L * 0.6, y + L * 0.5, 1);
    c.fillStyle = COL.pale; disc(c, x + d * 2, y, Math.max(1, (f.r || 3) * s - 1), 1); pline(c, x, y, x + d * L * 0.7, y, 1); };
  /* rope (sagging): from a fixed or moving end to another. ends: fn(g) -> {x0,y0,x1,y1,sag} */
  FXT.rope = function (c, f, a, u, g) { var e = f.ends(g, a); if (!e) return; var n = Math.max(2, R(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2)), px0 = null;
    for (var i = 0; i <= n; i++) { var q = i / n, x = lerp(e.x0, e.x1, q), y = lerp(e.y0, e.y1, q) + Math.sin(Math.PI * q) * (e.sag || 0) + (e.wave ? Math.sin(q * 18 - a * 0.05) * e.wave * Math.sin(Math.PI * q) : 0); c.fillStyle = COL.ink; c.fillRect(R(x), R(y) + 1, 2, 1); c.fillStyle = (i & 1) ? POW.rope : POW.ropeD; c.fillRect(R(x), R(y), 2, 1); } };
  /* sea splash: a white column jumping out of the sea band behind the rail, falling back as drops */
  FXT.splash = function (c, f, a, u) { var hh = (f.h || 30) * (a < 120 ? eo(a / 120) : 1 - ei((a - 120) / (f.life - 120))), w = f.w || 6, x = f.x, base = f.y || 98, rr = rng(f.seed || 3);
    for (var dx = -w; dx <= w; dx++) { var k = 1 - Math.pow(Math.abs(dx) / (w + 1), 2), hc = hh * k * (0.8 + rr() * 0.4); if (hc < 1) continue; c.fillStyle = COL.seaD; c.fillRect(R(x + dx), R(base - hc), 1, R(hc)); c.fillStyle = COL.seaL; c.fillRect(R(x + dx), R(base - hc), 1, R(hc * 0.6)); c.fillStyle = COL.white; c.fillRect(R(x + dx), R(base - hc), 1, 2); }
    var rd = rng((f.seed || 3) + 9); c.fillStyle = COL.white; for (var i = 0; i < (f.drops || 10); i++) { var an = -Math.PI / 2 + (rd() - 0.5) * 1.6, sp = 40 + rd() * 70, s = a / 1000, dx2 = Math.cos(an) * sp * s * (f.wide || 1), dy2 = Math.sin(an) * sp * s * 2 + 0.5 * 300 * s * s; if (base + dy2 > base + 2) continue; c.fillRect(R(x + dx2), R(base + dy2 - hh * 0.6), 1, 1); }
    c.fillStyle = COL.seaL; ring(c, x, base, (w + 4) * eo(u) + 2, 1, 0.25, u > 0.6 ? 0.5 : 1); };
  /* the deck dent: a V of bent planks under (x), depth d(a) */
  FXT.dent = function (c, f, a, u) { var dp = f.depth(a); if (dp <= 0) return; var w = f.w || 30, lv = u > 0.85 ? 0.5 : 1;
    for (var dx = -w; dx <= w; dx++) { var k = 1 - Math.abs(dx) / w, d2 = R(dp * k); if (d2 <= 0) continue; c.fillStyle = '#2A180C'; if (dith(lv, R(f.x + dx), DECK)) c.fillRect(R(f.x + dx), DECK, 1, d2); c.fillStyle = COL.woodL; c.fillRect(R(f.x + dx), DECK + d2, 1, 1); } };
  /* shadow ellipse on the deck, growing as a body falls toward it */
  FXT.shadow = function (c, f, a, u) { var r = (f.r0 || 3) + ((f.r1 || 16) - (f.r0 || 3)) * ei(u), lv = u < 0.4 ? 0.5 : u < 0.8 ? 0.75 : 1; c.fillStyle = '#140A08';
    for (var dy = -2; dy <= 2; dy++) { var w = Math.sqrt(Math.max(0, 1 - dy * dy / 6.25)) * r; for (var x = -w; x <= w; x++) if (dith(lv, R(f.x + x), R(GY + dy))) c.fillRect(R(f.x + x), R(GY + dy), 1, 1); } };
  /* reticle: four corner brackets closing on (x, y) in steps, then locking red */
  FXT.reticle = function (c, f, a, u) { var steps = f.steps || 3, st = Math.min(steps, Math.floor(a / ((f.lock || 300) / steps))), r = R(lerp(f.r0 || 22, f.r1 || 6, st / steps)), lock = a >= (f.lock || 300), col = lock ? COL.red : COL.pale;
    if (lock && (Math.floor(a / 50) & 1)) col = COL.pale; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var x = f.x + d[0] * r, y = f.y + d[1] * r; c.fillStyle = COL.ink; c.fillRect(R(x) - (d[0] > 0 ? 3 : 0) - 1, R(y) - 1, 5, 3); c.fillRect(R(x) - 1, R(y) - (d[1] > 0 ? 3 : 0) - 1, 3, 5); c.fillStyle = col; c.fillRect(R(x) - (d[0] > 0 ? 3 : 0), R(y), 4, 1); c.fillRect(R(x), R(y) - (d[1] > 0 ? 3 : 0), 1, 4); });
    c.fillStyle = col; c.fillRect(R(f.x), R(f.y), 1, 1); if (lock) { c.fillRect(R(f.x) - 4, R(f.y), 2, 1); c.fillRect(R(f.x) + 3, R(f.y), 2, 1); c.fillRect(R(f.x), R(f.y) - 4, 1, 2); c.fillRect(R(f.x), R(f.y) + 3, 1, 2); } };
  /* firework shell: n sparks out in a ring at speed, gravity, twinkle out; cols */
  FXT.shell = function (c, f, a, u) { var rd = rng(f.seed || 1), n = f.n || 40, s = a / 1000;
    for (var i = 0; i < n; i++) { var an = (i / n) * 6.283 + rd() * 0.1, sp = (f.sp || 90) * (0.85 + rd() * 0.3) * (i % (f.rings || 2) ? 0.6 : 1), x = f.x + Math.cos(an) * sp * s * (1 - 0.35 * s), y = f.y + Math.sin(an) * sp * s * (1 - 0.35 * s) + 0.5 * (f.grav || 60) * s * s;
      var tw = u > 0.6 && ((i + Math.floor(a / 50)) & 1); if (tw && u > 0.75) continue; c.fillStyle = (f.cols || [COL.gold, COL.pale])[i % (f.cols ? f.cols.length : 2)];
      if (a < 120) { var x2 = f.x + Math.cos(an) * sp * Math.max(0, s - 0.05) * (1 - 0.35 * s), y2 = f.y + Math.sin(an) * sp * Math.max(0, s - 0.05) * (1 - 0.35 * s); pline(c, x2, y2, x, y, 1); } else c.fillRect(R(x), R(y), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1); }
    if (a < 70) { c.fillStyle = COL.pale; disc(c, f.x, f.y, 6 - a / 14, 1); } };
  /* a sky glow behind a firework: a dithered disc of the shell's colour that fades */
  FXT.glow = function (c, f, a, u) { c.fillStyle = f.col; disc(c, f.x, f.y, (f.r || 30) * (0.6 + 0.4 * eo(u)), u < 0.3 ? 0.5 : u < 0.6 ? 0.25 : 0); };
  /* the sea reflects a light: dithered streaks on the sea band under x */
  FXT.reflect = function (c, f, a, u) { var rr = rng(Math.floor(a / 80) + (f.seed || 0)); c.fillStyle = f.col; for (var i = 0; i < (f.n || 10); i++) { var y = SEA_TOP + 2 + R(rr() * 16), w = 3 + R(rr() * 10) * (1 - u * 0.5), x = f.x + (rr() - 0.5) * (f.w || 30); if (u > 0.7 && (i & 1)) continue; c.fillRect(R(x - w / 2), y, R(w), 1); } };
  /* a fist after-image: a big pixel gauntlet, solid, darker copies behind */
  function fist(X, x, y, dir, col, ink, sc) { x = R(x); y = R(y); sc = sc || 1; var w = R(7 * sc), h = R(6 * sc); X.fillStyle = ink || COL.ink; X.fillRect(dir > 0 ? x - 1 : x - w - 1, y - 1, w + 2, h + 2);
    X.fillStyle = col || POW.ironL; X.fillRect(dir > 0 ? x : x - w, y, w, h); X.fillStyle = ink || COL.ink; for (var i = 1; i < 3; i++) X.fillRect(dir > 0 ? x + w - 2 : x - w + 1, y + R(i * h / 3), 2, 1);
    X.fillStyle = COL.white; X.fillRect(dir > 0 ? x + w - 2 : x - w + 1, y, 1, 1); }
  M4.draw.fist = fist;
  /* a fist barrage ghost: { x, y, dir, n, life } drawn as a jab (extends fast, holds 2 frames, retracts) */
  FXT.jab = function (c, f, a, u) { var ext = a < 25 ? eo(a / 25) : 1 - ei((a - 25) / (f.life - 25)), x = f.x + f.dir * 10 * ext; c.fillStyle = f.trail || COL.cyanL; if (a < 34) c.fillRect(R(Math.min(f.x, x)), R(f.y + 2), R(Math.abs(x - f.x)), 2);
    fist(c, x, f.y, f.dir, a < 17 ? COL.white : (f.col || POW.ironL), COL.ink, f.sc || 1); };
  /* powder trail: a black line on the deck from x0 to x1 (laid over time), and a flame head that runs along it after ignite */
  FXT.powder = function (c, f, a, u, g) { var lay = f.lay(g), burn = f.burn(g); if (lay <= 0) return; var x0 = f.x0, x1 = lerp(f.x0, f.x1, lay), y = f.y || GY + 2;
    for (var x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) { var q = (x - f.x0) / (f.x1 - f.x0), done = burn > 0 && q < burn - 0.04; c.fillStyle = done ? '#2A1A14' : '#0E0A10'; c.fillRect(x, y - 1, 1, 3); if (!done && (x % 4 === 0)) { c.fillStyle = '#857A92'; c.fillRect(x, y - 1, 1, 1); } }
    if (burn > 0 && burn < 1.02) { var hx = lerp(f.x0, f.x1, Math.min(1, burn)), rd = rng(Math.floor(g / 33)); c.fillStyle = COL.orange; disc(c, hx, y - 2, 2, 1); c.fillStyle = COL.gold; c.fillRect(R(hx) - 1, y - 5, 2, 3); c.fillStyle = COL.pale; c.fillRect(R(hx), y - 3, 1, 1);
      for (var i = 0; i < 5; i++) { c.fillStyle = i & 1 ? COL.gold : COL.fire; c.fillRect(R(hx + (rd() - 0.5) * 6), R(y - 3 - rd() * 7), 1, 1); }
      for (var k = 1; k < 6; k++) { var tx = hx - Math.sign(f.x1 - f.x0) * k * 4; c.fillStyle = k < 3 ? COL.orange : COL.redD; if ((k + Math.floor(g / 40)) & 1) c.fillRect(R(tx), y - 1 - (k < 3 ? 1 : 0), 2, 1 + (k < 3 ? 1 : 0)); } } };

  /* ------------------------------------------------------------ the composer: a context per clip */
  /* o: { foe, foeX, enter, weapon, full, bg, short form name } */
  M4.clip = function (id, name, rarity, o) { o = o || {};
    var c = new Clip('m4', name), f = new Foe(E.foeH(o.foe || 'recruit'), o.foeX || FX + 6, o.enter === undefined ? -250 : o.enter, 200);
    c.foes.push(f);
    var ctx = { c: c, f: f, h: heroWith(o.weapon), segs: [], keys: [], extraPaint: [], rr: RAR[rarity], rarity: rarity, name: name, noBackBarrels: o.noBackBarrels, lanternLit: o.lanternLit, noPropsInVoid: o.noPropsInVoid };
    ctx.seg = function (g0, g1, fn) { ctx.segs.push({ g0: g0, g1: g1, fn: fn }); };
    ctx.key = function () { for (var i = 0; i < arguments.length; i++) ctx.keys.push(arguments[i]); };
    ctx.fx = function (o2) { c.fx.push(o2); return o2; };
    ctx.paint = function (fn) { ctx.extraPaint.push(fn); };
    ctx.draw = function (g0, life, fn, back) { return ctx.fx({ type: 'm4', g0: g0, life: life, draw: fn, back: back ? 1 : 0 }); };
    ctx.smoke = function (g0, x, y, o3) { o3 = o3 || {}; return ctx.fx({ type: 'smokeBank', g0: g0, x: x, y: y, n: o3.n || 8, r: o3.r || 8, seed: o3.seed || (g0 | 0) + 7, life: o3.life || 900, drift: o3.drift === undefined ? 2 : o3.drift, rise: o3.rise || 12, swell: o3.swell, spread: o3.spread, back: o3.back ? 1 : 0, cols: o3.cols }); };
    ctx.shake = function (g, amp, dur) { c.shakes.push({ g: g, amp: amp, dur: dur || amp * 50 + 60, dir: 'xy' }); };
    /* move the foe along a path between g0 and g1 (pos(g) -> {x, y, rot}); after g1 he stays at the end unless 'keep' false */
    ctx.path = function (g0, g1, pos) { var p0 = f.posAt.bind(f); f.posAt = function (g) { if (g >= g0 && g < g1) return pos(g); return p0(g); }; };
    ctx.foePose = function (fn) { var q0 = f.pose; f.pose = function (g) { return fn(g) || (q0 ? q0(g) : null); }; };
    ctx.finish = function (dur) { c.dur = dur;
      if (!ctx.noShout) c.shoutAt(0, name + '!', { band: ctx.rr.band, col: ctx.rr.col, dur: 600 });
      c.hero = function (g) { var sg = null; for (var i = 0; i < ctx.segs.length; i++) if (g >= ctx.segs[i].g0 && g < ctx.segs[i].g1) { sg = ctx.segs[i]; break; } if (!sg) sg = g < (ctx.segs[0] ? ctx.segs[0].g0 : 0) ? null : ctx.segs[ctx.segs.length - 1]; var p = sg ? sg.fn(g) : E.idle(g); if (p) { if (!p.h) p.h = ctx.h; if (!p.trail) p.trail = o.trail || COL.fire; } return p; };
      var bg0 = c.bg, p0 = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (layer === 'bg') props(X, g, ctx, ox, oy); if (p0) p0(X, g, t, layer, ox, oy); ctx.extraPaint.forEach(function (fn) { fn(X, g, t, layer, ox, oy); }); };
      var ks = ctx.keys.filter(function (k) { return k >= 0 && k <= dur; }).sort(function (a, b) { return a - b; }); c.keys = ks.length ? ks : [0, dur / 2]; c.best = ctx.best === undefined ? o.best : ctx.best; return c; };
    return ctx;
  };
  /* a standard idle-at-home segment helper and hops */
  M4.idleSeg = function (ctx, g0, g1, x) { ctx.seg(g0, g1, function (g) { return E.idle(g, x === undefined ? HX : x); }); };
  M4.hopHome = function (ctx, g0, d, x0) { ctx.seg(g0, g0 + d, function (g) { return B.hop(g, g0, d, x0, HX, 12); }); };
  /* the gun follows the hero's hand: ctx.hold(g0, g1, kind, opt) draws the weapon on his current pose's hand */
  M4.hold = function (ctx, g0, g1, kind, opt) { opt = opt || {}; return ctx.draw(g0, g1 - g0, function (X, a, u, g) { var p = ctx.c.hero(g); if (!p || p.hide) return; var hd = handOf(p.h || ctx.h, p.anim, p.tick, p.flip, p.nw), dir = p.flip ? -1 : 1, x = R(p.x) + hd.dx, y = R(p.y === undefined ? GY : p.y) + hd.dy + 2;
      var kick = opt.kick ? opt.kick(g) : 0;
      if (kind === 'pistol') pistol(X, x + dir, y, dir, kick, opt.gold);
      else if (kind === 'cannon') ctx.muzzle = handCannon(X, x, y + 3, dir, kick, opt.L);
      else if (kind === 'harpoon') ctx.muzzle = harpoonGun(X, x, y, dir, opt.loaded ? opt.loaded(g) : 0);
      if (opt.after) opt.after(X, x, y, g); }); };
  /* where the hand of the pose at g is (world) */
  M4.handAt = function (ctx, g) { var p = ctx.c.hero(g); var hd = handOf(p.h || ctx.h, p.anim, p.tick, p.flip, p.nw); return { x: R(p.x) + hd.dx, y: R(p.y === undefined ? GY : p.y) + hd.dy + 2 }; };
  /* register an item: builder(full) -> Clip; meta: { id, name, rarity, kind, idea, weak, port, full } */
  M4.item = function (meta, builder) { M4.items.push(meta); M4.byId[meta.id] = meta;
    E.def('m4', meta.id + '_s', function () { return builder(false); }); E.def('m4', meta.id + '_f', function () { return builder(true); }); };
  M4.consts = { SEA_TOP: SEA_TOP, SEA_BOT: SEA_BOT, RAIL_TOP: RAIL_TOP, DECK: DECK };
  M4.warm = function (done) { var P = window.PEOPLE, jobs = [], anims = ['idle', 'crouch', 'dash', 'jump', 'fall', 'land', 'downslash', 'palm', 'flurry_a', 'flurry_b', 'flurry_c', 'victory', 'tumble', 'cast'];
    anims.push('attack', 'hit'); [null].forEach(function (w) { var h = heroWith(w); anims.forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) { jobs.push([h, an, i, false, 1, '#010101']); jobs.push([h, an, i, false, 1, 'g']); } }); });
    var i = 0; (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 25) { var j = jobs[i++]; if (j[5] === 'g') M4.grip(j[1], j[2], j[3]); else E.spr(j[0], j[1], j[2], j[3], j[5] || '', '', j[4]); } if (i < jobs.length) setTimeout(step, 0); else { heroCols(); done(); } })(); };
})();
