/* sheets.js: every delivered picture is drawn here by the rig itself (view.html?s=name). */
(function () {
  'use strict';
  var R = window.RIG, SH = window.SHEETS = {};
  var BG = '#232b3d', BG2 = '#2b3448';
  function setup(cv, w, h) { cv.width = w; cv.height = h; var x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = BG; x.fillRect(0, 0, w, h); return x; }
  function label(x, s, X, Y, size, col, al) { x.font = (size || 24) + 'px "Jersey 25", monospace'; x.fillStyle = col || '#e8e2d0'; x.textAlign = al || 'left'; x.fillText(s, X, Y); }
  function floor(x, X, Y, w) { x.fillStyle = '#161c2a'; x.fillRect(X, Y, w, 4); }
  SH.util = { setup: setup, label: label, floor: floor };
  R.HERO = { rig: 'human', look: { hair: 'spiky' }, pal: { s: R.SKIN[1], h: R.HAIRC.black, e: '#3a6ea8' }, gear: { hat: 'bandana', coat: 'shirt', boots: 'trousers', weapon: 'cutlass' } };
  SH.dev = function (cv, q) {
    var x = setup(cv, 1600, 1000), ch = R.make(R.HERO), i, an = R.ANIMS, y = 0;
    R.draw(x, R.frame(ch, 'idle', 0), 200, 620, 7); floor(x, 20, 627, 400);
    an.forEach(function (a, r) { var n = R.anims.human[a].n; for (i = 0; i < Math.min(n, 12); i++) { R.draw(x, R.frame(ch, a, i), 520 + i * 90 - 0, 130 + r * 120, 1); } label(x, a, 430, 80 + r * 120, 24); });
    for (i = 0; i < 6; i++) R.draw(x, R.frame(ch, 'attack', [1, 3, 4, 6][i]), 650 + i * 250, 990, 3);
  };

  var FULL = [
    { hat: 'bandana', coat: 'shirt', boots: 'trousers', weapon: 'cutlass' },
    { hat: 'cap', coat: 'peacoat', boots: 'slacks', weapon: 'katana', trinket: 'buckler', aura: 'rime' },
    { hat: 'tricorn', coat: 'coat', boots: 'boots', weapon: 'twin', trinket: 'lantern', aura: 'ember' },
    { hat: 'bicorne', coat: 'plate', boots: 'greaves', weapon: 'trident', trinket: 'parrot', aura: 'storm' },
    { hat: 'storm_hat', coat: 'longcoat', boots: 'chain', weapon: 'fang', trinket: 'compass', aura: 'kindle' },
    { hat: 'kraken', coat: 'flags', boots: 'wake', weapon: 'black', trinket: 'shadow', aura: 'emberM' }];
  R.FULL = FULL;
  R.hero = function (gear, o) { return R.make(Object.assign({}, R.HERO, { gear: gear }, o || {})); };
  SH.sets = function (cv, q) {
    var x = setup(cv, 1920, 1000), f = +(q.get('f') || 0), an = q.get('a') || 'idle';
    FULL.forEach(function (g, i) { var ch = R.hero(g); R.draw(x, R.frame(ch, an, f, f), 170 + i * 310, 560, 4); R.draw(x, R.frame(ch, 'attack', 3, f), 170 + i * 310, 960, 3); floor(x, 60 + i * 310, 564, 220); label(x, R.RAR[i][0], 170 + i * 310, 620, 28, R.RAR[i][1], 'center'); });
  };

  SH.foesdev = function (cv, q) {
    var x = setup(cv, 2400, 1000), f = +(q.get('f') || 0), an = q.get('a') || 'idle', X = 100;
    var hero = R.hero(FULL[0]); R.draw(x, R.frame(hero, an, f, f), X, 900, 3); X += 60;
    R.FOES.slice(+(q.get('from') || 0)).forEach(function (id) { var ch = R.make(id), w = (ch.box.w > 300 ? 150 : ch.box.w > 200 ? 100 : 70) * 3; X += w / 2; R.draw(x, R.frame(ch, an, f, f), X, 900, 3, true); X += w / 2; });
    floor(x, 0, 903, 2400);
  };

  function big(x, cvs, X, Y, k) { x.imageSmoothingEnabled = false; x.drawImage(cvs, X, Y, cvs.width * k, cvs.height * k); return cvs.width * k; }
  SH.closeup = function (cv) {
    var x = setup(cv, 1920, 1500), ch = R.hero(FULL[0]), i, pal = ch.pal;
    label(x, 'FACE: seven key poses made by hand (8x). The head never turns in between steps; it only turns in quarter turns.', 30, 40, 28);
    ['', 'blink', 'focus', 'shout', 'hurt', 'grin', 'ko'].forEach(function (v, i) { var fr = R.render(ch, Object.assign({}, ch.rest, { uaF: 100, faF: 95, hide: { weapon: 1 }, v: { head: v } }), 0), c = R.canvas(fr), s = document.createElement('canvas'); s.width = 34; s.height = 32; s.getContext('2d').drawImage(c, -(fr.ox - 17), -(fr.oy - 58)); big(x, s, 30 + i * 268, 60, 8); label(x, v || 'idle', 30 + i * 268 + 120, 345, 24, '#9fb0c8', 'center'); });
    label(x, 'WEAPON TURNED (8x): naive turn / RotSprite-style turn on the letter grid / hand-drawn angle set. The rig uses the right column when a part has one.', 30, 400, 28);
    var wp = R.items.cutlass, wpal = R.pal(Object.assign({ X: R.RAR[0][1] }, wp.mats), pal), cols = [['nn', 'naive nearest'], ['rs', 'RotSprite-style'], ['', 'hand-drawn set']];
    [1, 2, 3].forEach(function (n, r) { cols.forEach(function (c, k) { var hand = R.sprites.w_cutlass.hand[n], cvs = R.sprCanvas('w_cutlass', wpal, n, c[0] === '' ? undefined : c[0]), cx = 40 + r * 630 + k * 205; big(x, cvs, cx + Math.round((200 - cvs.width * 7) / 2), 430 + Math.round((230 - cvs.height * 7) / 2), 7); label(x, c[0] === '' ? (hand ? 'HAND-DRAWN' : 'no set: RotSprite') : c[1], cx + 100, 690, 20, c[0] === '' && hand ? '#ffe9a0' : '#9fb0c8', 'center'); }); label(x, (n * 22.5) + ' degrees', 40 + r * 630 + 300, 730, 24, '#e8e2d0', 'center'); });
    label(x, 'HANDS and JOINTS (8x): fist and open hand are hand-made; limbs are pixel strokes shaded as ONE shape, so elbows and knees have no seam, no hole.', 30, 790, 28);
    [{ uaF: 100, faF: 10 }, { uaF: 60, faF: -50 }, { uaF: 20, faF: 0, v: { handF: 'open' } }, { uaF: 200, faF: 285, weapon: 202.5 }, { uaF: 30, faF: 15, weapon: 67.5, torso: -64, root: [7, 4], footB: [13, -3] }].forEach(function (p, i) { var fr = R.render(ch, Object.assign({}, ch.rest, p), 0), c = R.canvas(fr), s = document.createElement('canvas'); s.width = 46; s.height = 60; s.getContext('2d').drawImage(c, -(fr.ox - 20), -(fr.oy - 58)); big(x, s, 30 + i * 378, 810, 8); });
    label(x, 'Clean-up pass: one dark line round the outside, a shade line where a part lies on another, a warm rim light on the back edge, lonely pixels removed.', 30, 1330, 24, '#9fb0c8');
    var a = R.frame(ch, 'attack', 3), c2 = R.canvas(a); x.drawImage(c2, 60, 20, 100, 80, 1500, 1010, 400, 320);
  };

  /* ---------- the delivered sheets ---------- */
  function rnd(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  R.randomSpec = function (r, maxRar) {
    var g = {}, pick = function (a) { return a[Math.floor(r() * a.length)]; };
    R.SLOTS.forEach(function (s) { var ids = R.byslot(s).filter(function (id) { return maxRar === undefined || R.items[id].rar <= maxRar; }); if (s === 'trinket' || s === 'aura') { if (r() < (s === 'aura' ? .45 : .25)) return; } if (ids.length) g[s] = pick(ids); });
    return Object.assign({}, R.HERO, { gear: g, race: pick(['human', 'human', 'seaborn', 'giant', 'beast']), style: pick(['blade', 'blade', 'brawler', 'heavy']), look: { hair: pick(['spiky', 'pony', 'buzz']), mark: pick([null, null, 'scar', 'patch']) }, pal: { s: pick(R.SKIN.slice(0, 5)), h: pick(Object.keys(R.HAIRC).map(function (k) { return R.HAIRC[k]; })), e: pick(['#3a6ea8', '#3a7a4a', '#7a4a2a', '#2b2230']) } });
  };
  R.bust = function (fr, w, h) { var c = R.canvas(fr), s = document.createElement('canvas'); w = w || 40; h = h || 40; s.width = w; s.height = h; s.getContext('2d').drawImage(c, -(fr.ox - (w >> 1) + 1), -(fr.oy - 56 - (h - 40))); return s; };
  var STY = [
    ['A  POCKET', '2 heads', { hip: 10, th: 5, sn: 5, torso: 8, ua: 4, fa: 4, lw: 5, lw2: 4, footF: [-5, -3], footB: [6, -3] }, 'cutest, but the body is 12 px: gear has no room, attacks have no reach'],
    ['B  CHUNKY', '2.5 heads', {}, 'PICKED: face reads at phone size, room for a coat, limbs long enough to swing'],
    ['C  SCRAPPER', '3 heads', { hip: 21, th: 10, sn: 10, torso: 13, ua: 7, fa: 7, footF: [-7, -3], footB: [8, -3] }, 'close second: better kicks, but the head (what a kid dresses) shrinks on screen'],
    ['D  LANKY', '3.5 heads', { hip: 26, th: 12, sn: 13, torso: 14, ua: 9, fa: 8, aw: 3, lw: 5, lw2: 4, footF: [-7, -3], footB: [8, -3] }, 'elegant, reads as a teen; thin limbs vanish at list size'],
    ['E  HEROIC', '4.5 heads', { hip: 33, th: 16, sn: 16, torso: 15, ua: 11, fa: 10, aw: 4, lw: 6, lw2: 5, shF: [-6, 3], shB: [6, 3], footF: [-9, -3], footB: [10, -3] }, 'the torso sprite is too small for this height: every coat would be redrawn'],
    ['F  TANK', '2.5 heads wide', { hip: 15, th: 7, sn: 7, torso: 12, ua: 7, fa: 6, aw: 6, lw: 8, lw2: 7, shF: [-7, 3], shB: [7, 3], hipF: [-4, 0], hipB: [4, 0], footF: [-8, -3], footB: [9, -3] }, 'great enemy body (kept for foes); as the hero it hides the outfit behind arms']];
  R.STY = STY;
  SH.styles = function (cv) {
    var x = setup(cv, 1920, 1080); label(x, 'SIX PROPORTIONS, one rig, the same head and starter outfit (5x). Only bone lengths and stroke widths differ.', 30, 44, 30);
    STY.forEach(function (s, i) { var ch = R.make(Object.assign({}, R.HERO, { P: s[2] })), X = 170 + i * 316; R.draw(x, R.frame(ch, 'idle', 0), X, 520, 5); R.draw(x, R.frame(ch, 'attack', 4), X - 20, 880, 3); floor(x, X - 130, 524, 260); label(x, s[0], X, 580, 30, i === 1 ? '#ffe9a0' : '#e8e2d0', 'center'); label(x, s[1], X, 610, 24, '#9fb0c8', 'center');
      var words = s[3].split(' '), line = '', ly = 930; x.font = '20px "Jersey 25"'; words.forEach(function (w) { if (x.measureText(line + w).width > 290) { label(x, line, X, ly, 20, i === 1 ? '#ffe9a0' : '#9fb0c8', 'center'); line = ''; ly += 24; } line += w + ' '; }); label(x, line, X, ly, 20, i === 1 ? '#ffe9a0' : '#9fb0c8', 'center'); });
  };
  SH.hero = function (cv) {
    var x = setup(cv, 1920, 1420), ch = R.hero(FULL[0]), k;
    label(x, 'THE HERO (starter outfit). Left: idle at 8x. Right: the key poses of every animation at 4x, all from ONE rig.', 30, 44, 30);
    R.draw(x, R.frame(ch, 'idle', 0), 240, 640, 8); floor(x, 40, 648, 420);
    var rows = [['idle', [0, 5, 8]], ['attack', [1, 3, 4, 6]], ['cast', [1, 3, 4]], ['hit', [0, 1, 3]], ['victory', [0, 2, 5]], ['defeated', [1, 3, 6]]];
    rows.forEach(function (r, i) { var X = 560 + (i % 2) * 640, Y = 330 + (i >> 1) * 300; if (i === 1) X = 1080; if (i === 3 || i === 5) X = 1160; label(x, r[0].toUpperCase(), X, Y - 230, 26, '#ffe9a0'); r[1].forEach(function (f, k) { R.draw(x, R.frame(ch, r[0], f), X + 70 + k * (r[0] === 'attack' ? 200 : r[0] === 'defeated' ? 230 : 170), Y, 4); }); });
    label(x, 'THREE STANCES (the fighting style):', 40, 1030, 26, '#ffe9a0'); label(x, 'blade / brawler / heavy', 40, 1058, 22, '#9fb0c8'); ['blade', 'brawler', 'heavy'].forEach(function (s, i) { R.draw(x, R.frame(R.hero(FULL[0], { style: s }), 'idle', 0), 110 + i * 160, 1320, 4); });
    label(x, 'FOUR BODIES (the race):', 560, 1030, 26, '#ffe9a0'); label(x, 'human / sea-born / giant-blooded / beast-born', 560, 1058, 22, '#9fb0c8'); ['human', 'seaborn', 'giant', 'beast'].forEach(function (s, i) { R.draw(x, R.frame(R.hero(FULL[0], { race: s }), 'idle', 0), 640 + i * 170, 1340, 4); });
    label(x, 'SMALL SIZE:', 1330, 1030, 26, '#ffe9a0'); label(x, 'bust (lists, crew) + whole figure on a 2 px grid', 1330, 1058, 22, '#9fb0c8');
    [FULL[0], FULL[2], FULL[4]].forEach(function (g, i) { var c2 = R.hero(g), fr = R.frame(c2, 'idle', 0), b = R.bust(fr, 44, 50); x.fillStyle = BG2; x.fillRect(1340 + i * 150, 1080, 132, 150); x.drawImage(b, 1340 + i * 150, 1080, 132, 150); x.strokeStyle = R.RAR[[0, 2, 4][i]][1]; x.lineWidth = 6; x.strokeRect(1343 + i * 150, 1083, 126, 144); R.draw(x, fr, 1406 + i * 150, 1380, 2); });
  };
  SH.outfits = function (cv) {
    var x = setup(cv, 1920, 1140), r = rnd(20261214), i; label(x, '30 RANDOM OUTFITS: random body, skin, hair, stance and gear in every slot (3x). Nothing here was drawn as an outfit.', 30, 44, 30);
    for (i = 0; i < 30; i++) { var ch = R.make(R.randomSpec(r)), X = 110 + (i % 10) * 189, Y = 380 + Math.floor(i / 10) * 360; R.draw(x, R.frame(ch, 'idle', i % 7, i), X, Y, 3); floor(x, X - 80, Y + 3, 160); }
  };
  SH.rarity = function (cv) {
    var x = setup(cv, 1920, 1500); label(x, 'RARITY IS WORN: each step ADDS something to the outline, not just a colour. Trim colour = the rarity.', 30, 44, 30);
    var rows = [['HAT', ['bandana', 'cap', 'tricorn', 'bicorne', 'storm_hat', 'kraken'], 6], ['COAT', ['vest', 'peacoat', 'coat', 'plate', 'longcoat', 'flags'], 4], ['BOOTS', ['trousers', 'slacks', 'boots', 'greaves', 'chain', 'wake'], 4], ['WEAPON', ['cutlass', 'katana', 'twin', 'trident', 'fang', 'black'], 4]], Y = 70;
    var adds = ['plain shape', '+ trim', '+ silhouette piece', '+ it moves', '+ effect leaves the body', '+ a living part'];
    rows.forEach(function (row, ri) { var hgt = ri === 0 ? 400 : 340; label(x, row[0], 30, Y + 60, 36, '#ffe9a0');
      row[1].forEach(function (id, i) { var g = { coat: 'shirt', boots: 'trousers' }, it = R.items[id]; if (it.slot !== 'weapon') g.weapon = null; g[it.slot] = id; var ch = R.hero(g), fr = R.frame(ch, 'idle', 2, 5), X = 300 + i * 290;
        if (ri === 0) { var b = R.bust(fr, 64, 62); x.drawImage(b, X - 32 * 5, Y + 20, 64 * 5, 62 * 5); } else R.draw(x, fr, X, Y + hgt - 70, row[2]);
        label(x, it.name, X, Y + hgt - 34, 22, R.RAR[it.rar][1], 'center'); label(x, R.RAR[it.rar][0] + ': ' + adds[it.rar], X, Y + hgt - 10, 20, '#9fb0c8', 'center'); });
      Y += hgt; });
  };
  SH.foes = function (cv) {
    var x = setup(cv, 2560, 1200); label(x, 'EVERY FOE FROM THE SAME SYSTEM (3x, the player at the left of each row for scale). Same bones, same animations, same wardrobe language.', 30, 44, 30);
    var rowA = ['recruit', 'gunner', 'lancer', 'bruiser', 'hound'], notes = { recruit: 'player rig + wardrobe: 1 new sprite', gunner: 'player rig + wardrobe: 0 new sprites', lancer: 'human rig, 1 new head', bruiser: 'human rig at other lengths: 4 sprites', hound: 'own rig: 4 IK legs, jaw poses, tail' };
    var hero = R.hero(FULL[0]), X = 130; R.draw(x, R.frame(hero, 'idle', 0), X, 470, 3); label(x, 'YOU', X, 520, 24, '#ffe9a0', 'center'); X += 250;
    rowA.forEach(function (id) { var ch = R.make(id); R.draw(x, R.frame(ch, 'idle', 0, 3), X, 470, 3, true); label(x, ch.name, X, 520, 24, '#e8e2d0', 'center'); label(x, notes[id], X, 546, 20, '#9fb0c8', 'center'); X += 230; R.draw(x, R.frame(ch, 'attack', id === 'hound' ? 2 : id === 'gunner' ? 2 : id === 'bruiser' ? 2 : 3, 3), X, 470, 3, true); X += 225; });
    floor(x, 0, 473, 2560);
    X = 130; R.draw(x, R.frame(hero, 'idle', 0), X, 1100, 3); label(x, 'YOU', X, 1150, 24, '#ffe9a0', 'center'); X += 330;
    [['boss', 'Commodore Brasswick (phase 1): the human rig at 2.3x, his bell is a chain of bones'], ['boss2', 'BELL BROKEN (phase 2): hat off, clapper flail, brawler stance, ember aura'], ['kraken', 'The Drowned Admiral (bonus): human arms + 6 tentacle chains, wears the PLAYER\'s tricorn'], ['kraken2', 'UNBOUND (phase 2): 4 more tentacles, crown, bigger']].forEach(function (b, i) { var ch = R.make(b[0]); R.draw(x, R.frame(ch, i % 2 ? 'attack' : 'idle', i % 2 ? 3 : 0, 4), X, 1100, 3, true); var words = b[1].split(' '), line = '', ly = 1150; x.font = '20px "Jersey 25"'; words.forEach(function (w) { if (x.measureText(line + w).width > 520) { label(x, line, X, ly, 20, '#e8e2d0', 'center'); line = ''; ly += 22; } line += w + ' '; }); label(x, line, X, ly, 20, '#e8e2d0', 'center'); X += 590; });
    floor(x, 0, 1103, 2560);
  };
  SH.anim_attack = function (cv) {
    var x = setup(cv, 2560, 1990), ch = R.hero(FULL[0]), n = R.anims.human.attack.n, i, tags = ['anticipate', 'wind-up', 'wind-up (held)', 'SMEAR (1 frame)', 'strike (held)', 'strike (held)', 'recover', 'recover'];
    label(x, 'ATTACK at 10 frames a second, every frame at 5x: anticipation 3, smear 1, strike 2, recover 2. The same 6 key poses drive every row below.', 30, 44, 30);
    for (i = 0; i < n; i++) { R.draw(x, R.frame(ch, 'attack', i), 190 + i * 300, 500, 5); label(x, (i + 1) + '  ' + tags[i], 190 + i * 300, 548, 24, i === 3 ? '#ffe9a0' : '#9fb0c8', 'center'); } floor(x, 0, 504, 2560);
    label(x, 'RETARGETED, no new animation data: mythical outfit / sea-born lancer / galley bruiser (brawler stance = the punch set) / boss', 30, 620, 28, '#ffe9a0');
    var m = R.hero(FULL[5]), l = R.make('lancer'), b = R.make('bruiser'), bo = R.make('boss');
    for (i = 0; i < n; i++) R.draw(x, R.frame(m, 'attack', i, i), 150 + i * 300, 900, 3); 
    for (i = 0; i < n; i++) { R.draw(x, R.frame(l, 'attack', i, i), 130 + i * 300, 1130, 2); }
    for (i = 0; i < 8; i++) { R.draw(x, R.frame(b, 'attack', i, i), 130 + i * 300, 1300, 2); }
    label(x, 'BOSS (2x): the heavy stance turns the same request into the overhead smash; the bell chain follows the hand', 30, 1400, 28, '#ffe9a0');
    for (i = 0; i < 6; i++) { R.draw(x, R.frame(bo, 'attack', [0, 2, 5, 6, 8, 9][i], i), 260 + i * 410, 1950, 2); }
    
  };
  SH.hero7 = function (cv) { var x = setup(cv, 1300, 640); [FULL[0], FULL[2], FULL[4]].forEach(function (g, i) { R.draw(x, R.frame(R.hero(g), 'idle', 0, 4), 190 + i * 430, 610, 7); }); };
  SH.none = function (cv) { setup(cv, 10, 10); };
})();
