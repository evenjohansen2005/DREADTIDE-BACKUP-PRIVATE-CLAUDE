/* sheets.js: draws every proof sheet. sheets.html?sheet=<name>; node shoot.js <name...> saves them as PNG. */
(function () {
  var PD = window.PD, q = new URLSearchParams(location.search), name = q.get('sheet') || 'hero', c = document.getElementById('c'), g;
  function size(w, h, bg) { c.width = w; c.height = h; g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = bg || '#2a3350'; g.fillRect(0, 0, w, h); }
  function label(t, x, y, px, col) { g.font = (px || 24) + 'px "Jersey 25", monospace'; g.fillStyle = col || '#fff'; g.textBaseline = 'top'; g.fillText(t, x, y); }
  function floor(x, y, w) { g.fillStyle = '#1c2238'; g.fillRect(x, y, w, 6); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  var HERO = window.HERO = { build: 'slim', skin: 'skin2', hair: { style: 'spiky', col: 'black' }, eye: 'blue', gear: { coat: 'vest', boots: 'sandals', weapon: 'cutlass' } };
  var SETS = [['bandana', 'vest', 'sandals', 'fishhook', 'cutlass', null], ['kepi', 'peacoat', 'hobnails', 'cleaver', 'sabre', null], ['tricorn', 'privateer', 'runners', 'lantern', 'tidecutter', 'stormlash'], ['bellcrown', 'powdercoat', 'crampons', 'parrot', 'reaver', 'rimeveil'], ['stormhat', 'tidecoat', 'galespurs', 'harpoon', 'sunfang', 'kindlewing'], ['kraken', 'flagcoat', 'wakewalkers', 'shadow', 'emberfang', 'emberwake']];
  function dressed(i, noAura) { var sp = clone(HERO); PD.SLOTS.forEach(function (sl, k) { sp.gear[sl] = SETS[i][k]; }); if (noAura) sp.gear.aura = null; return sp; }
  var S = {};

  S.styles = function () { size(1680, 620); label('SIX LOOKS FOR THE HERO  (same starter outfit, 8x)', 24, 14, 32, '#ffe890'); var cut = PD.ITEMS.cutlass.parts[0];
    PD.STYLES.forEach(function (st, i) { var x = 150 + i * 275, y = 500; floor(x - 110, y, 220);
      if (st.build) { var sp = clone(HERO); sp.build = st.build; PD.draw(g, sp, 'idle', 0, x, y, 8); }
      else { var pal = { A: 'bone', B: 'brown', C: 'tan' }, cx = { skin: 'skin2', hair: 'black', eye: 'blue' }, im = PD.img(st.art, pal, cx), ox = x - (st.art.w >> 1) * 8, oy = y - st.art.h * 8;
        g.drawImage(PD.img(cut.art, PD.ITEMS.cutlass.pal, cx), ox + (st.hand[0] - 2) * 8, oy + (st.hand[1] - 12) * 8, cut.art.w * 8, cut.art.h * 8); g.drawImage(im, ox, oy, st.art.w * 8, st.art.h * 8); }
      label(st.name, x - 100, 520, 30, i === 2 ? '#ffe890' : '#fff'); label(st.sub, x - 100, 552, 20, '#b8c4e0'); if (i === 2) label('PICKED (stage)', x - 100, 580, 24, '#ffe890'); if (i === 0) label('PICKED (lists)', x - 100, 580, 24, '#ffe890'); }); };

  S.hero = function () { size(1680, 1000); label('THE HERO "ROVER" (slim build, blade stance, starter outfit). One body = 19 hand-typed part drawings; every hat, coat and weapon follows them.', 20, 10, 24, '#ffe890');
    floor(40, 880, 520); PD.draw(g, HERO, 'idle', 0, 280, 880, 16); label('idle, 16x', 60, 900, 26);
    var cb = clone(HERO); cb.build = 'chibi'; PD.draw(g, cb, 'idle', 0, 90, 190, 4); PD.bust(g, HERO, 0, 200, 96, 4, 26); label('chibi 4x and bust 4x: the same layers', 40, 204, 22, '#b8c4e0');
    var keys = { idle: [0, 4], attack: [1, 2, 3, 5], cast: [0, 2, 3, 4], hit: [0, 1, 2], victory: [0, 2, 4, 6], defeated: [1, 2, 3, 4] };
    PD.ANIM_LIST.forEach(function (a, r) { var yy = 200 + r * 150; label(a.toUpperCase(), 600, yy - 130, 24, '#ffe890'); floor(600, yy, 1050); keys[a].forEach(function (k, i) { PD.draw(g, HERO, a, k, 760 + i * 230, yy, 3); label('f' + k, 690 + i * 230, yy - 100, 20, '#8fa0c8'); }); }); };

  S.outfits = function () { size(1680, 1130); label('30 RANDOM FIGURES (seeded): race, body, stance, hair, skin and six gear slots. Number colour = best rarity worn.', 20, 8, 26, '#ffe890'); var R = rng(11), skins = ['skin1', 'skin2', 'skin3', 'skin4'], hairs = ['spiky', 'swept', 'tail', 'mop', 'bald'], hc = ['black', 'brown', 'red', 'straw', 'white', 'navy', 'teal', 'pink'];
    for (var i = 0; i < 30; i++) { var race = R() < 0.6 ? 'human' : PD.RACE_LIST[1 + (R() * 3 | 0)], sp = { build: R() < 0.2 ? 'bulky' : 'slim', race: race, stance: PD.STANCE_LIST[R() * 3 | 0], skin: race === 'seaborn' ? ['fish', 'shark', 'kelp'][R() * 3 | 0] : skins[R() * 4 | 0], hair: { style: hairs[R() * 5 | 0], col: hc[R() * 8 | 0] }, eye: ['blue', 'green', 'brown', 'purple'][R() * 4 | 0], gear: {} }, best = 0;
      PD.SLOTS.forEach(function (sl) { var L = PD.bySlot(sl), cap = sl === 'aura' ? L.length : Math.min(L.length, 2 + (i / 30 * L.length | 0)), id = (sl === 'coat' || sl === 'boots' || R() < (sl === 'aura' ? 0.3 : 0.75)) ? L[R() * cap | 0] : null; sp.gear[sl] = id; if (id) best = Math.max(best, PD.ITEMS[id].rar || 0); });
      var x = 150 + (i % 6) * 275, y = 215 + (i / 6 | 0) * 215; floor(x - 110, y, 220); PD.draw(g, sp, 'idle', i, x, y, 3); label('#' + (i + 1), x - 108, y - 150, 20, PD.RAR[best].col); } };

  S.rarity = function () { size(1680, 1240); label('RARITY IS WORN. Each step ADDS one named thing (the ladder of the design document); the dark figure is the silhouette.', 20, 8, 26, '#ffe890');
    [['hat', 'HAT'], ['coat', 'COAT'], ['boots', 'BOOTS (2x zoom on the feet)'], ['set', 'FULL SET + weapon']].forEach(function (row, r) { var L = r < 3 ? [0, 1, 2, 3, 4, 5].map(function (i) { return SETS[i][r]; }) : SETS; label(row[1], 20, 50 + r * 295, 26);
      L.forEach(function (id, i) { var sp = r < 3 ? clone(HERO) : dressed(i, true); if (r < 3) sp.gear[row[0]] = id; var x = 150 + i * 262, y = 290 + r * 295; floor(x - 90, y, 250);
        if (r === 2) { var cc = document.createElement('canvas'); cc.width = 40; cc.height = 22; PD.draw(cc.getContext('2d'), sp, 'idle', 1, 20, 17, 1); g.drawImage(cc, 0, 0, 40, 22, x - 80, y - 176, 240, 132); PD.draw(g, sp, 'idle', 1, x + 120, y, 1); }
        else { PD.draw(g, sp, 'idle', 1, x, y, 4); PD.draw(g, sp, 'idle', 1, x + 120, y, 2, { mode: 'sil' }); }
        label(r < 3 ? PD.ITEMS[id].name : PD.RAR[i].name + ' set', x - 90, y + 8, 20, PD.RAR[i].col); label(PD.LADDER[i], x - 90, y + 30, 20, '#b8c4e0'); }); }); };

  S.foes = function () { size(1680, 1010); label('ENEMIES AND THE BOSS from the same parts, anchors and animation script (player at the left for scale, all 4x). Names from the design list.', 20, 8, 24, '#ffe890');
    var ids = [['recruit', 140], ['juggler', 140], ['galley', 160], ['lancer', 160], ['reefbrute', 150], ['serpent', 180]], x;
    [['idle', 0], ['attack', 3]].forEach(function (a, r) { var y = 440 + r * 480; floor(20, y, 1640); x = 80; PD.draw(g, HERO, a[0], r ? 2 : 0, x, y, 4); if (!r) label('PLAYER', x - 60, y + 12, 22);
      ids.forEach(function (d) { x += d[1]; var f = PD.foe(d[0]); PD.draw(g, f, a[0], d[0] === 'serpent' && r ? 2 : a[1], x + (r ? 14 : 0), y, 4, { flip: 1 }); if (!r) label(f.name, x - 70, y + 12, 20); });
      PD.draw(g, PD.foe('boss'), a[0], r ? 1 : 0, 1250, y, 4, { flip: 1 }); PD.draw(g, PD.foe('boss', 2), a[0], r ? 2 : 0, 1530, y, 4, { flip: 1 }); if (!r) { label('BOSS: Commodore Brasswick', 1150, y + 36, 20, '#ffc832'); label('PHASE 2: the clapper flail', 1420, y + 36, 20, '#ff9a28'); } }); };

  S.anim_attack = function () { size(1680, 1000); label('ATTACK, frame by frame at 10 fps (6x): wind-up, wind-up, SMEAR, strike, hold, recover, rest. Row 2: the same script on a full Legendary set. Row 3: the boss winding up the bell (2x).', 20, 8, 22, '#ffe890');
    for (var k = 0; k < 7; k++) { floor(20 + k * 237, 330, 225); PD.draw(g, HERO, 'attack', k, 110 + k * 237, 330, 6); label('f' + k, 24 + k * 237, 50, 22, '#8fa0c8'); floor(20 + k * 237, 690, 225); PD.draw(g, dressed(4), 'attack', k, 110 + k * 237, 690, 4); floor(20 + k * 237, 980, 225); PD.draw(g, PD.foe('boss'), 'attack', k, 90 + k * 237, 980, 2); } };

  S.closeup = function () { size(1680, 1040); label('CLOSE-UPS at 8x to 16x: the face, the hands, the weapons, the boss head. Every pixel is typed by hand; the light rim on right-hand edges is one recolour rule.', 20, 8, 22, '#ffe890');
    function crop(spec, anim, k, ax, ay, w, h, X, Y, s, an) { var cc = document.createElement('canvas'); cc.width = w; cc.height = h; var t = cc.getContext('2d'), P = PD.pose(spec, anim, k), a = P.anchors[an || 'head']; PD.draw(t, spec, anim, k, -(a[0] + ax), -(a[1] + ay), 1); g.fillStyle = '#343e60'; g.fillRect(X, Y, w * s, h * s); g.drawImage(cc, 0, 0, w, h, X, Y, w * s, h * s); }
    crop(HERO, 'idle', 0, -4, -6, 26, 24, 20, 50, 16); label('face, 16x', 20, 440, 22);
    crop(HERO, 'attack', 2, -4, -6, 26, 24, 450, 50, 16); label('attack face, 16x', 450, 440, 22);
    crop(dressed(5, true), 'idle', 0, -9, -16, 34, 32, 880, 50, 12); label("mythical hat: the Kraken's eye looks about, 12x", 880, 440, 22);
    crop(HERO, 'idle', 0, -8, -6, 18, 13, 1310, 50, 16, 'handF'); label('weapon hand, 16x', 1310, 264, 22); crop(dressed(4, true), 'idle', 0, -12, -6, 26, 24, 1310, 296, 8, 'handF'); label('legendary hilt, 8x', 1310, 492, 22);
    var x = 20; ['cutlass', 'sabre', 'pipe', 'tidecutter', 'flintlock', 'coralspear', 'cannon', 'reaver', 'sunfang', 'emberfang'].forEach(function (id) { var p = PD.ITEMS[id].parts[0], im = PD.img(p.art, PD.ITEMS[id].pal, {}), s = 6; g.drawImage(im, x, 1000 - p.art.h * s, p.art.w * s, p.art.h * s); label(PD.ITEMS[id].shape, x, 1008, 20, PD.rarOf(id).col); x += Math.max(p.art.w * s, 100) + 22; });
    crop(PD.foe('boss'), 'attack', 0, -3, -14, 44, 36, 1310, 530, 8); label('boss head, 8x', 1310, 824, 22); };

  S.variety = function () { size(1680, 1130); label('ONE SYSTEM: the race is the BODY, the fruit is the AURA, the fighting style is the STANCE, the weapon is the HAND (all 4x).', 20, 8, 26, '#ffe890');
    var y = 250, x; label('STANCE (idle, then the strike)', 20, 50, 24); x = 110; PD.STANCE_LIST.forEach(function (st) { var sp = dressed(1); sp.stance = st; if (st === 'brawler') sp.gear.weapon = 'claws'; if (st === 'heavy') sp.gear.weapon = 'reaver'; floor(x - 90, y, 430); PD.draw(g, sp, 'idle', 0, x, y, 4); PD.draw(g, sp, 'attack', st === 'blade' ? 2 : 3, x + 200, y, 4); label(st, x - 80, y + 10, 22, '#ffe890'); x += 520; });
    y = 530; label('RACE AND BODY (the feature is never hidden by gear)', 20, 320, 24); x = 110; [['human', 'slim'], ['seaborn', 'slim'], ['beast', 'slim'], ['sky', 'slim'], ['human', 'bulky'], ['seaborn', 'bulky'], ['beast', 'bulky']].forEach(function (rb) { var sp = dressed(2, true); sp.race = rb[0]; sp.build = rb[1]; if (rb[0] === 'seaborn') sp.skin = rb[1] === 'bulky' ? 'shark' : 'fish'; if (rb[0] === 'beast') sp.hair = { style: 'mop', col: 'straw' }; floor(x - 90, y, 215); PD.draw(g, sp, 'idle', 0, x, y, 4); label(PD.RACES[rb[0]].name + ', ' + rb[1], x - 88, y + 10, 20, '#ffe890'); x += 232; });
    y = 840; label('AURA = the fruit (told by shape and motion; hues kept off the rarity colours)', 20, 600, 24); x = 150; PD.bySlot('aura').forEach(function (id) { var sp = clone(HERO); sp.gear.aura = id; floor(x - 120, y, 290); PD.draw(g, sp, 'idle', 0, x, y, 4); PD.draw(g, sp, 'cast', 3, x + 110, y, 2); label(PD.ITEMS[id].name, x - 110, y + 10, 22, '#ffe890'); x += 325; });
    y = 1090; label('WEAPON SHAPES (9)', 20, 900, 24); x = 100; ['cutlass', 'sabre', 'twins', 'tidecutter', 'pipe', 'coralspear', 'flintlock', 'cannon', 'claws'].forEach(function (id) { var sp = clone(HERO); sp.gear.weapon = id; if (id === 'claws') sp.stance = 'brawler'; PD.draw(g, sp, 'idle', 0, x, y, 3); label(PD.ITEMS[id].shape, x - 70, y + 6, 20, '#b8c4e0'); x += 180; }); };

  S._vs = function () { c.width = 1300; c.height = 470; g = c.getContext('2d'); g.clearRect(0, 0, 1300, 470); PD.draw(g, HERO, 'idle', 0, 150, 460, 7); PD.draw(g, dressed(3), 'idle', 0, 480, 460, 7); var ch = dressed(4, true); ch.build = 'chibi'; PD.draw(g, ch, 'idle', 0, 800, 460, 7); PD.draw(g, PD.foe('galley'), 'idle', 0, 1100, 460, 7); };
  S._items = function () { size(1680, 1180); PD.SLOTS.forEach(function (sl, r) { PD.bySlot(sl).forEach(function (id, i) { var sp = clone(HERO); sp.gear[sl] = id; PD.draw(g, sp, 'idle', r, 110 + i * 136, 160 + r * 190, 3); label(PD.ITEMS[id].name.slice(0, 14), 40 + i * 136, 4 + r * 190, 20, PD.rarOf(id).col); }); }); };
  S._zoom = function () { size(1680, 900); [0, 1, 2, 3, 4, 5].forEach(function (i) { PD.draw(g, dressed(i, true), 'idle', 0, 130 + i * 270, 430, 9); PD.draw(g, PD.foe(['recruit', 'juggler', 'galley', 'lancer', 'reefbrute', 'serpent'][i]), 'idle', 0, 130 + i * 270, 880, 7); }); };
  S._count = function () { size(10, 10); var n = 0, px = 0, seen = {}; function walk(o, d) { if (!o || typeof o !== 'object' || d > 7) return; if (o.rows && o.id) { if (!seen[o.id]) { seen[o.id] = 1; n++; px += o.w * o.h; } return; } for (var k in o) walk(o[k], d + 1); } walk(PD.BUILDS, 0); walk(PD.HEADS, 0); walk(PD.FACES, 0); walk(PD.HAIR, 0); walk(PD.ITEMS, 0); walk(PD.FX, 0); walk(PD.RACES, 0); document.title = 'COUNT ' + n + ' drawings, ' + px + ' px area, items ' + Object.keys(PD.ITEMS).length; window.COUNT = { n: n, px: px, items: Object.keys(PD.ITEMS).length }; };
  window.SHEETS = S; window.dressed = dressed;
  document.fonts.ready.then(function () { setTimeout(function () { (S[name] || S.hero)(); window.DONE = 1; }, 50); });
})();
