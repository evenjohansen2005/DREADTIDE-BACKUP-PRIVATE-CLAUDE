/* CHIBI: the small hall figure. Hand-typed parts, 24 to 27 art pixels tall, drawn at 2 screen pixels per art pixel (48 to 54 px on screen).
   The idea (a hand-drawn tiny body under a readable head) is the paperdoll lab's; every row here was typed new in the builder's letters.
   At most 6 layers: prop-back, body (legs + torso + arms of the pose), head (with the face), hair, hat, prop-front.
   CHIBI.frame(recipe, poseName, tick) -> an indexed frame (MAKER.put draws it); CHIBI.POSES lists the poses.
   Letters: 0-4 the top's colour, a-e the trousers' colour, p q x z f the skin, L l leather, K ink, W white, I iris. */
(function () {
  'use strict';
  var M = window.MAKER, R = window.RIG, S = M.stamp, C = window.CHIBI = {};
  /* ---- head 14 x 12 (0-4 = skin) and faces laid at [5, 5] */
  S('c_head', ['...2222222....', '.22222222222..', '3222222222222.', '32222222222222', '32222222222222', '22222222222221', '22222222222221', '22222222222221', '.2222222222221', '.222222222221.', '..2222222211..', '....111111....']);
  /* eyes (round three): a dark 2 x 2 block with one white glint, so they read at 2 screen pixels per art pixel */
  var F = { idle: ['........', 'WK...WK.', 'KK...KK.', '........', '..00....'], blink: ['........', '........', 'KK...KK.', '........', '..00....'], happy: ['.K....K.', 'K.K..K.K', '........', '..0b0...', '...0....'],
    sleep: ['........', '........', 'KK...KK.', '...0....', '........'], shout: ['........', 'WK...WK.', 'KK...KK.', '..000...', '..0R0...'], focus: ['KK...KK.', 'WK...WK.', 'KK...KK.', '........', '..000...'] };
  Object.keys(F).forEach(function (k) { S('c_f_' + k, F[k]); });
  /* ---- hair, 18 wide, laid at [-2, -4] of the head (0-4 = hair colour) */
  S('c_hr_gale', ['...........33.....', '.....3....332.....', '..3.33...3322.....', '.33.332.33222221..', '.3323222322222221.', '3322222222222222..', '.32222222222222221', '.2222122.221.221..', '2222121...1...1...', '.22121............', '22211.............', '.111..............']);
  S('c_hr_crop', ['..................', '..................', '..........33......', '.....333333322....', '...3332222222221..', '..33222222222222..', '..32222222222221..', '..2222122.2212211.', '..22211.........1.', '...111............']);
  S('c_hr_tail', ['..................', '..................', '......333333......', '....3332222222....', '.3333222222222221.', '332.22222222222221', '32..2222222222221.', '32..222122.221.221', '.32.2221..........', '.32.221...........', '..32.11...........', '..321.............', '...21.............']);
  S('c_hr_mop', ['..................', '.....33...33......', '...3322333222333..', '..33222222222222..', '.3322322223222232.', '.3222222322222222.', '32232222222232221.', '3222212.2221.2221.', '.22221..........1.', '.2221.............', '..11..............']);
  S('c_hr_bob', ['..................', '..................', '.....33333333.....', '...3332222222221..', '..33222222222221..', '..32222222222222..', '.3322222222222221.', '.322221.1.1.12221.', '.32221.........21.', '.32221.........1..', '.3221.............', '..221.............', '...1..............']);
  S('c_hr_buns', ['...33.......33....', '..3222.....3222...', '..3221333333221...', '...3332222222221..', '..33222222222221..', '..32222222222222..', '..2222122.221221..', '..22211.........1.', '...111............']);
  S('c_hr_crest', ['.......333........', '.....33222233.....', '....332222222233..', '.....32222222222..', '......1222222221..', '........11222221..', '...........1121...']);
  S('c_hr_long', ['..................', '..................', '......333333......', '....3332222222....', '..33322222222221..', '.3322222222222221.', '.322222222222221..', '.32222122.221.221.', '.32221............', '.32221............', '33221.............', '3221..............', '3221..............', '.321..............', '.21...............']);
  S('c_hr_bald', ['.']);
  /* ---- hats, laid at [-3, -5] of the head (0-4 = the hat's colour, a-e its band) */
  S('c_hat_bandana', ['....................', '....................', '......3333333.......', '....33322222222.....', '...3322222222222....', '.3.32222222222221...', '33222bbbbbbbbbbb1...', '.32.................']);
  S('c_hat_brim', ['....................', '.......333332.......', '......33222222......', '......32222221......', '.....bbbbbbbbbb.....', '..3333222222222221..', '.33222222222222221..', '....................']);
  S('c_hat_tricorn', ['....................', '........3332........', '......33222221......', '.33..3222222221..22.', '.3322222222222222221', '..32222222222222221.', '...3222222222222221.', '.....11111111111....']);
  S('c_hat_hood', ['....................', '......33333322......', '....333222222222....', '...33222222222221...', '...322222222222221..', '...3222.......2221..', '...322.........221..', '...322.........221..', '...322.........21...', '...3222........1....', '....22221...........']);
  S('c_hat_kasa', ['....................', '.........33.........', '.......332221.......', '.....3322222221.....', '...33222222222221...', '.332222222222222221.', '3222222222222222222.', '....................']);
  S('c_hat_tall', ['.......33222........', '......3322221.......', '......3222221.......', '......3222221.......', '.....bbbbbbbbb......', '......3222221y......', '....................', '....................']);
  /* the worn hat's own shape (round three): souwester, shako, bicorne, the kraken, the storm hat, the horned crown, the straw brim */
  S('c_hat_souwester', ['....................', '.......33332........', '.....332222221......', '....32222222221.....', '...3222222222221....', '.3322222222222bbbb..', '3322211.............', '321.................']);
  S('c_hat_shako', ['.........33221.bb...', '........332221.bb...', '........322221.b....', '........322221......', '........32y221......', '.......bbbbbbbb.....', '.......3222221111...', '....................']);
  S('c_hat_bicorne', ['....................', '........33322.......', '.....3332222221.....', '...33222222222221...', '.33bbbbbbbbbbbbbbb1.', '3322222222222222221.', '.11.............11..', '....................']);
  S('c_hat_kraken', ['.......33332........', '.....332222221......', '.....32WK22WK1......', '....3222222222 1....'.replace(' ', '2'), '....32222222221.....', '..32.32.3221.32.21..', '.32..2..32...2...21.', '.2...........1....1.']);
  S('c_hat_cloud', ['.....hgggh..hgh.....', '....hggggggggggh....', '.....hhghhghhgh.....', '.......3332221......', '....33bbbbbbbbb1....', '.3322222222222221...', '..11...........11...', '....................']);
  S('c_hat_horns', ['.3................3.', '.32..............32.', '.322....b..b....322.', '..32221.bb.bb.12221.', '....222bbbbbbb222...', '......bbbbbbbb......', '....................', '....................']);
  S('c_hat_straw', ['....................', '.......333332.......', '......33222222......', '......32222221......', '.....bbbbbbbbbb.....', '333332222222222.2221', '.3322222222222..221.', '....................']);
  var HATMAP = { bandana: 'bandana', straw: 'straw', souwester: 'souwester', cap: 'brim', kepi: 'tall', shako: 'shako', tophat: 'tall', tricorn: 'tricorn', bicorne: 'bicorne', sunhat: 'bicorne', krakencrown: 'horns', none: 'kraken', hood: 'hood', kasa: 'kasa', turban: 'bandana', helm: 'bandana', beret: 'bandana', visor: 'brim', crown: 'tall' };
  /* ---- the tiny body: torso 8 x 5, legs, arms (0-4 top, a-e trousers, x q skin, L boots) */
  S('c_torso', ['.333322.', '33333222', '33333221', '33333221', '.3333221', '.LLLYLLl']);
  S('c_legs_stand', ['.dcccbb..', '.dc..cb..', '.dc..cb..', '.dc..cb..', '.LL..LL..', '.LLl.LLl.']);
  S('c_legs_apart', ['.dcccbb..', '.dcc.ccb.', 'dcc...cb.', 'dc....cb.', 'LL....LL.', 'LLl...LLl']);
  S('c_legs_step', ['.dcccbb..', '.dcc.cb..', '.dcc.ccb.', '.dc...cb.', '.LL...LLl', '.LLl.....']);
  S('c_legs_sit', ['.dcccccbLL', '.dccccccLl']);
  S('c_legs_jump', ['.dcccbb..', 'dcc..ccb.', 'dc....cb.', 'LL....LL.', 'Ll....Ll.']);
  S('c_arm_down', ['33', '32', '22', 'xq']);
  S('c_arm_fwd', ['3322xx', '.222..']);
  S('c_arm_up', ['xq', '22', '32', '33']);
  S('c_arm_back', ['xx2233', '..222.']);
  S('c_arm_bent', ['33.', '322', '.xq']);
  /* ---- props */
  S('c_rod', ['..........NN', '.........NN.', '........NN..', '.......NN...', '......NN....', '.....NN.....', '....NN......', '...NN.......', '..NN........', '.NN.........', 'NN..........']);
  S('c_line', ['w', 'w', 'w', 'w', 'w', 'w', 'w', 'R', 'W']);
  S('c_crate', ['MMMMMMMMMM', 'MNNnNNnNNM', 'MnnnnnnnnM', 'MNNnNNnNNM', 'MNNnNNnNNM', 'MMMMMMMMMM']);
  S('c_zzz', ['WWW....', '..W....', '.W..WW.', 'WWW..W.', '....WW.']);
  S('c_note', ['..WW', '..W.', '..W.', 'WWW.', 'WW..']);
  S('c_heart', ['R.R', 'RRR', '.R.']);
  S('c_spark', ['.W.', 'WWW', '.W.']);
  S('c_sword', ['....T', '...TS', '..TS.', '.TS..', 'YS...', 'LY...']);
  /* ---- the poses: [legs, body dy, near arm, far arm, face, extras] per frame; 5 ticks a second in the hall */
  var P = C.POSES = {
    idle:  [['stand', 0, 'down', 'down', 'idle'], ['stand', 0, 'down', 'down', 'idle'], ['stand', 1, 'down', 'down', 'idle'], ['stand', 1, 'down', 'down', 'blink']],
    walk:  [['apart', 0, 'bent', 'down', 'idle'], ['stand', -1, 'down', 'down', 'idle'], ['step', 0, 'down', 'bent', 'idle'], ['stand', -1, 'down', 'down', 'idle']],
    fish:  [['stand', 0, 'down', 'fwd', 'idle', 'rod0'], ['stand', 0, 'down', 'fwd', 'idle', 'rod0'], ['stand', 0, 'down', 'fwd', 'blink', 'rod1'], ['stand', 1, 'down', 'fwd', 'focus', 'rod1']],
    train: [['apart', 0, 'back', 'fwd', 'focus', 'hit'], ['apart', 1, 'bent', 'bent', 'focus'], ['apart', 0, 'fwd', 'back', 'shout', 'hit'], ['apart', 1, 'bent', 'bent', 'focus']],
    carry: [['apart', 0, 'up', 'up', 'focus', 'crate'], ['stand', -1, 'up', 'up', 'focus', 'crate'], ['step', 0, 'up', 'up', 'focus', 'crate'], ['stand', -1, 'up', 'up', 'focus', 'crate']],
    sit:   [['sit', 0, 'down', 'down', 'idle'], ['sit', 0, 'down', 'down', 'idle'], ['sit', 0, 'down', 'down', 'blink'], ['sit', 0, 'down', 'down', 'idle']],
    sleep: [['sit', 0, 'down', 'down', 'sleep', 'zzz0'], ['sit', 0, 'down', 'down', 'sleep', 'zzz0'], ['sit', 1, 'down', 'down', 'sleep', 'zzz1'], ['sit', 1, 'down', 'down', 'sleep', 'zzz1']],
    wave:  [['stand', 0, 'down', 'up', 'happy'], ['stand', 0, 'down', 'bent', 'happy'], ['stand', 0, 'down', 'up', 'happy'], ['stand', 0, 'down', 'bent', 'happy']],
    cheer: [['stand', 0, 'up', 'up', 'happy', 'spark'], ['jump', -3, 'up', 'up', 'shout', 'spark'], ['jump', -2, 'up', 'up', 'happy'], ['stand', 1, 'bent', 'bent', 'happy']],
    love:  [['stand', 0, 'bent', 'bent', 'happy', 'heart'], ['stand', -1, 'bent', 'bent', 'happy', 'heart'], ['stand', 0, 'bent', 'bent', 'blink', 'heart'], ['stand', 0, 'bent', 'bent', 'happy']],
    sing:  [['stand', 0, 'bent', 'up', 'shout', 'note'], ['stand', 1, 'bent', 'up', 'happy', 'note'], ['stand', 0, 'up', 'bent', 'shout', 'note'], ['stand', 1, 'up', 'bent', 'happy']]
  };
  C.LAYERS = ['propBack', 'body', 'head', 'hair', 'hat', 'propFront'];
  function gear(v) { return typeof v === 'string' ? R.ITEMS[v] : v; }
  var HAIRS = { gale: 'gale', spiky: 'gale', wild: 'gale', mohawk: 'gale', crop: 'crop', short: 'crop', slick: 'crop', topknot: 'crop', tufts: 'crop', fin: 'crop', tail: 'tail', pony: 'tail', long: 'tail', mop: 'mop', afro: 'mop', bob: 'bob', buns: 'buns', crest: 'crest', long: 'long', bald: 'bald' };
  /* the parts of one frame, each with its layer name in .own */
  C.parts = function (rc, pose, tick) {
    rc = Object.assign({}, R.RACES[rc.race || 'human'], rc); var fr = (P[pose] || P.idle)[(tick || 0) % 4], legs = fr[0], dy = fr[1], out = [], top = gear(rc.coat) || gear(rc.top) || {}, bot = Object.assign({}, top.legs || {}, gear(rc.bottom) || {}, gear(rc.boots) || {}), hat = gear(rc.hat), hair = rc.hair || ['bald'], skin = rc.headM || rc.skin || 'skin2';
    var bare = top.k === 'bare' || top.k === 'straps' || !top.c, tm = bare ? skin : top.c, pm = bot.c || 'brown', sit = legs === 'sit', by = sit ? -2 : -6, ty = by - 6 + dy, hx = -6, hy = ty - 11;
    function add(own, name, x, y, m, z, e) { var s = M.STAMPS[name]; if (!s) return; out.push(Object.assign({ t: 'st', s: s, x: x, y: y, m: m, z: z, g: z, own: own }, e)); }
    if (top.tint && rc.colorB) pm = rc.colorB;
    add('body', 'c_legs_' + legs, -5, by + (legs === 'jump' ? dy : 0), tm, 1, { m2: pm, lnok: 1 });
    add('body', 'c_torso', -4, ty, tm, 2, { m3: skin, lnok: 1 });
    var A = { down: [-6, 1, 3.5], fwd: [3, 1, 3.5], up: [-6, -3, 3.5], back: [-9, 1, .5], bent: [-6, 1, 3.5] }, B = { down: [3, 1, .5], fwd: [3, 1, 3.6], up: [3, -3, .5], back: [-8, 1, .5], bent: [2, 1, 3.6] };
    add('body', 'c_arm_' + fr[2], A[fr[2]][0], ty + A[fr[2]][1], tm, A[fr[2]][2], { m3: skin, lnok: 1 });
    add('body', 'c_arm_' + fr[3], B[fr[3]][0] + (fr[3] === 'fwd' ? 1 : 0), ty + B[fr[3]][1], tm, B[fr[3]][2] + .1, { m3: skin, lnok: 1 });
    add('head', 'c_head', hx, hy, skin, 5, {}); add('head', 'c_f_' + fr[4], hx + 5, hy + 5, skin, 5.5, { mI: rc.eyes || 'hbrown' });
    if (top.tint) { if (rc.colorB) pm = rc.colorB; } var hs = HAIRS[hair[0]] || 'crop', hk = hat ? (hat.cloud ? 'cloud' : hat.k === 'none' && !hat.kraken ? null : HATMAP[hat.k]) : null;
    if (hs !== 'bald' && hk !== 'hood') add('hair', 'c_hr_' + hs, hx - 2, hy - 4, hair[1] || 'hblack', 6, hk ? { clipT: hy + 2 } : {});
    if (hk) add('hat', 'c_hat_' + hk, hx - 3, hy - 5, hat.c || 'charcoal', 7, { m2: hat.band || hat.trim || 'crimson' });
    else if (hat && hat.kraken) add('hat', 'c_hat_bandana', hx - 3, hy - 6, hat.c, 7, { m2: hat.c });
    var ex = fr[5];
    if (ex === 'rod0' || ex === 'rod1') { add('propFront', 'c_rod', 8, ty - 8, 'wood', 8, {}); add('propFront', 'c_line', 19, ty - 7 + (ex === 'rod1' ? 1 : 0), 'white', 8.1, { fx: 1 }); }
    if (ex === 'crate') add('propFront', 'c_crate', -5, hy - 7 + dy * 0, 'wood', 8, {});
    if (ex === 'zzz0' || ex === 'zzz1') add('propFront', 'c_zzz', 6, hy - 6 - (ex === 'zzz1' ? 2 : 0), 'white', 8, { fx: 1 });
    if (ex === 'heart') add('propFront', 'c_heart', 5, hy - 6 - (tick % 4), 'white', 8, { fx: 1 });
    if (ex === 'note') add('propFront', 'c_note', 7, hy - 5 - (tick % 2) * 2, 'white', 8, { fx: 1 });
    if (ex === 'spark') { add('propFront', 'c_spark', -11, hy - 2, 'white', 8, { fx: 1 }); add('propFront', 'c_spark', 9, hy - 5, 'white', 8, { fx: 1 }); }
    if (ex === 'hit') add('propFront', 'c_spark', 10, ty, 'white', 8, { fx: 1 });
    if (rc.scarf) out.push({ t: 'st', s: { rows: ['33.', '322', '.21'], w: 3, h: 3 }, x: -8, y: ty, m: rc.scarf, z: .2, g: 9, own: 'propBack' });
    return out;
  };
  var cache = {};
  C.frame = function (rc, pose, tick, o) { o = o || {}; var key = JSON.stringify(rc) + pose + ((tick || 0) % 4) + (o.flip ? 'f' : ''), f = cache[key]; if (f) return f; f = M.render(C.parts(rc, pose, tick), { flip: o.flip, rimlight: false, box: o.flip ? [-22, -34, 16, 2] : [-16, -34, 22, 2] }); return (cache[key] = f); };
  C.draw = function (ctx, rc, pose, tick, x, y, k, o) { var f = C.frame(rc, pose, tick, o); M.put(ctx, f, x, y, k || 2, {}); return f; };
})();
