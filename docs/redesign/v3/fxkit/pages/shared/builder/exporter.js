/* EXPORTER (runs in the page export.html; export.js is the node driver that saves the files).
   Makes what Roblox needs: sprite sheets (PNG, never over 1024 x 1024) and one manifest.
   HERO: one sheet per LAYER (owner + depth band) per gear piece, the same 9 x 11 grid of 106 x 90 cells on every sheet, one cell per POSE.
         Roblox stacks one ImageLabel per layer and moves every ImageRectOffset to the same cell: that is the whole animation.
   RIGID things (hats, weapons) are one small picture each; the manifest's pose table says where the head and the hand are and how the weapon is turned.
   ENEMIES and BOSSES: every frame baked whole: 1 label for an enemy. SMALL figures: body per coat, head per skin, hair and hat as tinted greys.
   VERIFY: the layers of a pose are stacked the way Roblox would and compared with the page's own one-pass frame: wrong pixels in % of the figure's pixels. */
(function () {
  'use strict';
  var M = MAKER, R = RIG, X = window.EXPORT = {}, BOX = [-52, -80, 52, 8], CW = 106, CH = 90, COLS = 9, ROWS = 11;
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  // ---- the hero's poses: idle for the five styles, an attack for each of the five ways to strike, and four shared reactions
  X.poses = function () { var out = [], H = R.HERO;
    function addAll(rcx, names, tag) { var rc = mix(H, rcx); names.forEach(function (n) { R.poses(rc, n).forEach(function (f, i) { out.push({ id: tag + '.' + n + '.' + i, anim: n, set: tag, hold: f[1], pose: f[0], rcx: rcx }); }); }); }
    addAll({ style: 'blade', weapon: 'brasscut' }, ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated'], 'blade');
    addAll({ style: 'brawler', weapon: 'gauntlets' }, ['idle', 'attack'], 'brawler'); addAll({ style: 'kicker', weapon: null }, ['idle', 'attack'], 'kicker');
    addAll({ style: 'agent', weapon: 'pistol' }, ['idle', 'attack'], 'agent'); addAll({ style: 'heavy', weapon: 'heavy' }, ['idle'], 'heavy'); addAll({ style: 'blade', weapon: 'trident' }, ['attack'], 'thrust');
    return out; };
  function layersOf(rc, pose) { var parts = R.layerOf(R.build(rc, pose).parts, 1), by = {}; parts.forEach(function (p) { (by[p.lk] = by[p.lk] || { lk: p.lk, lo: p.lo, own: p.own || 'body', parts: [] }).parts.push(p); }); return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.lo - b.lo; }); }
  function sheet(cells, cw, ch, cols) { var rows = Math.ceil(cells.length / cols), c = M.cv(cols * cw, Math.max(1, rows) * ch), g = c.getContext('2d'), any = 0; cells.forEach(function (cv, i) { if (cv) { g.drawImage(cv, (i % cols) * cw, Math.floor(i / cols) * ch); any++; } }); return any ? c : null; }
  var files = X.files = [], man = X.manifest = { made: 'builder/exporter.js', artPixel: 'draw every sheet at 4 screen px per art px (small figures at 2), ResampleMode Pixelated', hero: { cell: [CW, CH], cols: COLS, origin: [-BOX[0] + 1, -BOX[1] + 1], layerOrder: [], poses: [], sheets: {} }, rigid: {}, enemies: {}, bosses: {}, small: {}, look: {}, counts: {} };
  function save(name, cv, group) { if (!cv) return null; if (cv.width > 1024 || cv.height > 1024) throw new Error(name + ' is over 1024: ' + cv.width + 'x' + cv.height); files.push({ name: name, url: cv.toDataURL('image/png'), group: group, w: cv.width, h: cv.height }); return name; }
  // ---- one gear piece (or the body): which layers it owns, drawn for every pose
  X.heroLayers = function (rcx, owners, name, group, only, pf) { var P = X.POSES, cells = {}, made = [];
    P.forEach(function (p, i) { var rc = mix(mix(R.HERO, p.rcx), rcx); layersOf(rc, p.pose).forEach(function (L) { if (owners.indexOf(L.own) < 0 || (only && only.indexOf(L.lk) < 0)) return; var lp = pf ? L.parts.filter(pf) : L.parts; if (!lp.length) return; var fr = M.render(lp, { box: BOX }); (cells[L.lk] = cells[L.lk] || [])[i] = M.paint(fr); }); });
    Object.keys(cells).forEach(function (lk) { for (var i = 0; i < P.length; i++) cells[lk][i] = cells[lk][i] || null; var f = save(group + '/' + name + '.' + lk + '.png', sheet(cells[lk], CW, CH, COLS), group); if (f) made.push({ layer: lk, file: f }); });
    return made; };
  X.run = function (quick) {
    var P = X.POSES = X.poses(), H = R.HERO, I = R.ITEMS, t0 = Date.now();
    if (P.length > COLS * ROWS) throw new Error('too many poses for one sheet: ' + P.length);
    man.hero.layerOrder = []; [0, 1, 2, 3].forEach(function (b) { R.LAYER.owners.forEach(function (o) { man.hero.layerOrder.push(o + b); }); });
    man.hero.poses = P.map(function (p, i) { var rc = mix(H, p.rcx), b = R.build(rc, p.pose), w = typeof rc.weapon === 'string' ? I[rc.weapon] : null; return { i: i, id: p.id, anim: p.anim, set: p.set, hold: p.hold, cell: [i % COLS, Math.floor(i / COLS)], hand: b.hand.map(Math.round), off: b.off.map(Math.round), head: b.head.map(Math.round), weaponTurn: M.snap(p.pose.w === undefined ? 27 : p.pose.w), white: p.pose.white ? 1 : 0, flash: p.pose.flash ? 1 : 0 }; });
    // the body: one set per skin tone (the face of the pose is in it); hair, scarf and trousers are tinted, see man.look
    // SKIN WITHOUT 15 SHEETS (round three): arms, hands and bare feet are ONE grey set tinted with ImageColor3; only the head (it holds the face) is drawn per tone: 2 + 5 = 7 sheets
    M.mat('tintgrey', [[10, 18, 38], [160, 156, 170], [212, 212, 212], [236, 236, 236], [255, 255, 255]]);
    var bare = { coat: { k: 'bare', legs: {} }, boots: null, hair: ['bald'], weapon: null, scarf: 'grey' };
    man.hero.sheets.body_grey = X.heroLayers(mix(bare, { skin: 'tintgrey' }), ['body'], 'body_grey', 'hero', ['body0', 'body1', 'body3']);
    R.LOOK.skin.forEach(function (sk, i) { if (quick && i) return; man.hero.sheets['head_' + sk] = X.heroLayers(mix(bare, { skin: sk }), ['body'], 'head_' + sk, 'hero', ['body2']); });
    man.hero.skinTint = R.LOOK.skin.map(function (n) { var r = M.MAT[n].r[2]; return [n, '#' + r.map(function (v) { return ('0' + Math.min(255, Math.round(v / .83)).toString(16)).slice(-2); }).join('')]; });
    // TROUSERS (colour B): baked into the base outfit's band-1 picture, one sheet per colour, so the hero stays at 12 labels. The same legs alone, grey, for a tint (costs a 13th label):
    man.hero.sheets.look_legs = X.heroLayers({ coat: 'salvager', colorB: 'tintgrey', boots: null }, ['coat'], 'look_legs', 'hero', ['coat1'], function (p) { return p.leg; });
    man.hero.sheets.fx = X.heroLayers({}, ['fx'], 'fx', 'hero');
    Object.keys(I).forEach(function (id) { var it = I[id], o = {}; if (quick && ['salvager', 'deckboots', 'privateer', 'tide'].indexOf(id) < 0) return;
      if (it.slot === 'coat') { o.coat = id; man.hero.sheets[id] = X.heroLayers(mix(o, { boots: null }), ['coat', 'legs'], id, 'gear'); if (it.tint && !quick) R.LOOK.colorB.forEach(function (cb) { if (cb !== 'indigo') man.hero.sheets[id + '_' + cb] = X.heroLayers(mix(o, { boots: null, colorB: cb }), ['coat', 'legs'], id + '_' + cb, 'gear', ['coat1']); }); }
      else if (it.slot === 'boots') { o.boots = id; man.hero.sheets[id] = X.heroLayers(o, ['boots'], id, 'gear'); }
      else if (it.slot === 'trinket' && it.k !== 'shadow') { o.trinket = id; man.hero.sheets[id] = X.heroLayers(o, ['trinket'], id, 'gear'); } });
    // rigid: hats (one picture, or 8 for a hat that moves) and weapons (12 turns + the 12 WHITE copies for the tell)
    Object.keys(I).forEach(function (id) { var it = I[id]; if (it.slot === 'hat') { var mv = it.lure || it.cloud || it.kraken, n = mv ? 8 : 1, cells = [], k; for (k = 0; k < n; k++) { var ps = mix(R.stance(H), { ph: k / 8 }), parts = R.build(mix(H, { hat: id }), ps).parts.filter(function (p) { return p.own === 'hat'; }), b0 = R.build(H, ps); cells.push(M.paint(M.render(parts, { box: [b0.head[0] - 40, b0.head[1] - 50, b0.head[0] + 40, b0.head[1] + 22] }))); }
        man.rigid[id] = { slot: 'hat', file: save('rigid/' + id + '.png', sheet(cells, 82, 74, 8), 'rigid'), frames: n, cell: [82, 74], pin: 'head', at: [41, 51] }; }
      if (it.slot === 'weapon' && it.k) { var cs = [], s0 = R.weapon(it), S = 0, turns = [0, 26.57, 63.43, 90, 116.57, 153.43, 180, 206.57, 243.43, 270, 296.57, 333.43], sts = turns.map(function (a) { return M.point(s0, a); }); sts.forEach(function (t) { S = Math.max(S, t.w, t.h); }); S = S * 2 + 6;
        [0, 1].forEach(function (wh) { sts.forEach(function (t) { cs.push(M.paint(M.render([{ t: 'st', s: t, x: -t.ax, y: -t.ay, m: it.m || 'steel', m2: it.g || 'gold', m3: it.h || 'leather', mG: 'r_' + (it.r || 'common'), z: 1, wh: wh }], { box: [-S / 2, -S / 2, S / 2, S / 2] }))); }); });
        var cols = Math.max(1, Math.min(12, Math.floor(1024 / (S + 2)))); man.rigid[id] = { slot: 'weapon', file: save('rigid/' + id + '.png', sheet(cs, S + 2, S + 2, cols), 'rigid'), cell: [S + 2, S + 2], cols: cols, turns: turns, whiteFrom: 12, pin: 'hand', at: [S / 2 + 1, S / 2 + 1] }; }
      else if (it.slot === 'weapon') { man.hero.sheets[id] = X.heroLayers({ weapon: id }, ['weapon'], id, 'gear'); } });
    // the look: tinted greys. Hair (8 shapes, whole and cut for a hat), the scarf per pose
    var hc = []; R.LOOK.hair.forEach(function (h) { [0, 1].forEach(function (cut) { var st = M.STAMPS[R.HAIRST[h].s]; hc.push(M.paint(M.render([{ t: 'st', s: st, x: 0, y: 0, m: 'hgrey', m2: 'hgrey', z: 1, clipT: cut ? 9 : undefined }], { box: [-1, -1, 31, 27] }))); }); });
    man.look = { hair: { file: save('hero/look_hair.png', sheet(hc, 34, 30, 8), 'hero'), cell: [34, 30], order: R.LOOK.hair, note: 'two cells a shape: whole, then cut for under a hat. Grey: tint with ImageColor3. Pin: head, 15 left and 15 above the head point.' },
      scarf: X.heroLayers({ scarf: 'hgrey', skin: 'skin2', coat: { k: 'bare', legs: {} }, boots: null, hair: ['bald'], weapon: null, onlyScarf: 1 }, ['scarf'], 'look_scarf', 'hero'), faces: R.LOOK.face, colours: { hairColor: R.LOOK.hairColor.map(function (n) { return [n, hex(n)]; }), colorA: R.LOOK.colorA.map(function (n) { return [n, hex(n)]; }), colorB: R.LOOK.colorB.map(function (n) { return [n, hex(n)]; }) },
      note: 'ROUND THREE: skin = hero/body_grey.* tinted with man.hero.skinTint + hero/head_<tone>.body2; trousers = gear/salvager_<colorB>.coat1 (or hero/look_legs tinted). Old text: skin = a body set per tone; face = the seven faces are cells of the body sheets idle rows; hair and scarf are tinted greys; trousers colour B tints the base outfit legs sheet (exported grey as gear/salvager_tint).' };
    function hex(n) { var r = M.MAT[n].r[2]; return '#' + r.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''); }
    // enemies: 1 label each. Bosses: a few sheets each.
    function whole(rc, names, maxW) { var frs = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, meta = []; names.forEach(function (n) { R.anim(rc, n).forEach(function (f, i) { if (n === 'idle' && i % 2) return; var fr = f.fr; frs.push(fr); x0 = Math.min(x0, -fr.ox); y0 = Math.min(y0, -fr.oy); x1 = Math.max(x1, fr.w - fr.ox); y1 = Math.max(y1, fr.h - fr.oy); meta.push({ anim: n, hold: n === 'idle' ? f.hold * 2 : f.hold, white: f.pose.white ? 1 : 0, flash: f.pose.flash ? 1 : 0 }); }); });
      var cw = x1 - x0, ch = y1 - y0, cols = Math.max(1, Math.floor(1024 / cw)), per = cols * Math.max(1, Math.floor(1024 / ch)), sheets = [], k; for (k = 0; k < frs.length; k += per) sheets.push(sheet(frs.slice(k, k + per).map(function (fr) { var c = M.cv(cw, ch); c.getContext('2d').drawImage(M.paint(fr, rc.finish), -x0 - fr.ox, -y0 - fr.oy); return c; }), cw, ch, cols));
      return { sheets: sheets, cell: [cw, ch], cols: cols, per: per, origin: [-x0, -y0], frames: meta }; }
    R.FOES.forEach(function (f, i) { if (quick && i > 2) return; var w = whole(f, ['idle', 'attack', 'hit', 'defeated']); man.enemies[f.id] = { name: f.name, files: w.sheets.map(function (s, k) { return save('enemy/' + f.id + (k ? '_' + k : '') + '.png', s, 'enemy'); }), cell: w.cell, cols: w.cols, per: w.per, origin: w.origin, frames: w.frames }; });
    if (!quick) [R.BOSS, R.BOSS2, R.BOSSB].forEach(function (b) { var w = whole(b, ['idle', 'attack', 'hit', 'defeated']); man.bosses[b.id] = { name: b.name, files: w.sheets.map(function (s, k) { return save('boss/' + b.id + '_' + k + '.png', s, 'boss'); }), cell: w.cell, cols: w.cols, per: w.per, origin: w.origin, frames: w.frames }; });
    // the small figure: 11 poses x 4 frames = 44 cells of 40 x 38 per layer picture
    var C = window.CHIBI, PN = Object.keys(C.POSES), SB = [-16, -34, 22, 2];
    function small(rc, own, name) { var cells = []; PN.forEach(function (pn) { for (var t = 0; t < 4; t++) { var ps = C.parts(rc, pn, t).filter(function (p) { return own.indexOf(p.own) >= 0; }); cells.push(ps.length ? M.paint(M.render(ps, { box: SB, rimlight: false })) : null); } }); return save('small/' + name + '.png', sheet(cells, 40, 38, 11), 'small'); }
    man.small = { cell: [40, 38], cols: 11, poses: PN, framesPerPose: 4, layers: C.LAYERS, origin: [17, 35], sheets: {} };
    R.LOOK.skin.forEach(function (sk) { man.small.sheets['head_' + sk] = small({ skin: sk, hair: ['bald'], coat: 'salvager' }, ['head'], 'head_' + sk); });
    R.LOOK.hair.forEach(function (h) { man.small.sheets['hair_' + h] = small({ hair: [h, 'hgrey'], coat: 'salvager' }, ['hair'], 'hair_' + h); });
    R.bySlot('coat').forEach(function (id) { man.small.sheets['body_' + id] = small({ coat: id, hair: ['bald'], skin: 'skin2' }, ['body'], 'body_' + id); });
    ['bandana', 'straw', 'kepi', 'tricorn', 'lure', 'ronin'].forEach(function (id, i) { var hat = I[id] || { k: 'kasa', c: 'straw' }; man.small.sheets['hat_' + i] = small({ hat: mix(hat, { c: 'hgrey', band: 'hgrey' }), hair: ['bald'] }, ['hat'], 'hat_' + ['bandana', 'brim', 'tall', 'tricorn', 'hood', 'kasa'][i]); });
    man.small.sheets.props = small({ coat: 'salvager', scarf: 'hgrey' }, ['propFront', 'propBack'], 'props');
    var cnt = {}; files.forEach(function (f) { cnt[f.group] = (cnt[f.group] || 0) + 1; }); cnt.total = files.length; cnt.notExported = '8 auras (drawn by rule from the silhouette on the web; Roblox needs one 8-frame sheet each: +8) and 6 finishes (a finish is a second copy of a sheet: only where the game sells one)'; man.counts = cnt; man.ms = Date.now() - t0;
    return cnt; };
  // ---- VERIFY: stack the layer pictures as ImageLabels would and compare with the true frame
  X.verify = function (outfits) { var P = X.POSES || (X.POSES = X.poses()), res = [], worst = null;
    outfits.forEach(function (of) { var bad = 0, tot = 0, mx = 0; P.forEach(function (p, i) { var rc = mix(mix(R.HERO, p.rcx), of.rc), b = R.layerOf(R.build(rc, p.pose).parts, 1), tru = M.paint(M.render(b, { box: BOX, layerLine: 1 })), st = M.cv(tru.width, tru.height), g = st.getContext('2d');
        layersOf(rc, p.pose).forEach(function (L) { g.drawImage(M.paint(M.render(L.parts, { box: BOX })), 0, 0); });
        var a = tru.getContext('2d').getImageData(0, 0, tru.width, tru.height).data, c = g.getImageData(0, 0, tru.width, tru.height).data, n = 0, w = 0, k; for (k = 0; k < a.length; k += 4) { if (a[k + 3] || c[k + 3]) { n++; if (a[k] !== c[k] || a[k + 1] !== c[k + 1] || a[k + 2] !== c[k + 2] || a[k + 3] !== c[k + 3]) w++; } }
        bad += w; tot += n; var pc = 100 * w / n; if (pc > mx) mx = pc; if (!worst || pc > worst.pc) worst = { pc: pc, tru: tru, st: st, id: of.name + ' ' + p.id }; if (i === 0) of.sample = { tru: tru, st: st, pc: pc }; });
      res.push({ outfit: of.name, poses: P.length, wrongPct: +(100 * bad / tot).toFixed(2), worstPosePct: +mx.toFixed(2), sample: of.sample }); });
    X.worst = worst; return res; };
  X.verifySheet = function (c, res) { var x = c.getContext('2d'), n = res.length + 1; c.width = 1920; c.height = 110 + n * 380; x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#232b45'; x.fillRect(0, 0, c.width, c.height);
    function txt(s, X0, Y, px, col) { x.font = (px || 24) + 'px "Jersey 25", monospace'; x.fillStyle = col || '#e8ecf6'; x.textAlign = 'left'; x.fillText(s, X0, Y); }
    function diff(a, b) { var d = M.cv(a.width, a.height), g = d.getContext('2d'), A = a.getContext('2d').getImageData(0, 0, a.width, a.height), B = b.getContext('2d').getImageData(0, 0, a.width, a.height), k; for (k = 0; k < A.data.length; k += 4) { var same = A.data[k] === B.data[k] && A.data[k + 1] === B.data[k + 1] && A.data[k + 2] === B.data[k + 2] && A.data[k + 3] === B.data[k + 3]; if (!same) { A.data[k] = 255; A.data[k + 1] = 40; A.data[k + 2] = 80; A.data[k + 3] = 255; } else if (A.data[k + 3]) { A.data[k] = A.data[k + 1] = A.data[k + 2] = 60; } } g.putImageData(A, 0, 0); return d; }
    txt('EXPORT VERIFY: the page frame (left), the exported layer pictures stacked as Roblox ImageLabels (middle), wrong pixels in red (right). 4x.', 20, 40, 26, '#9fb0d0'); txt('Wrong = any pixel that differs, in % of the pixels of the figure, over all ' + res[0].poses + ' hero poses. Target: under 2 %.', 20, 76, 26, '#9fb0d0');
    res.concat([{ outfit: 'WORST POSE of all: ' + X.worst.id, sample: X.worst, wrongPct: +X.worst.pc.toFixed(2), worstPosePct: +X.worst.pc.toFixed(2), last: 1 }]).forEach(function (r, i) { var Y = 100 + i * 380, s = r.sample; x.drawImage(s.tru, 20, Y, s.tru.width * 4, s.tru.height * 4); x.drawImage(s.st, 460, Y, s.tru.width * 4, s.tru.height * 4); x.drawImage(diff(s.tru, s.st), 900, Y, s.tru.width * 4, s.tru.height * 4);
      txt(r.outfit, 1360, Y + 120, 30, '#ffd95a'); if (!r.last) { txt('all poses: ' + r.wrongPct + ' % wrong', 1360, Y + 170, 34, r.wrongPct < 2 ? '#7be07b' : '#ff6060'); txt('worst single pose: ' + r.worstPosePct + ' %', 1360, Y + 210, 26); } else txt(r.wrongPct + ' % wrong', 1360, Y + 170, 34, r.wrongPct < 2 ? '#7be07b' : '#ff6060'); }); };
})();
