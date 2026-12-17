/* gear.js: every wearable. An item = a few lines of data + (usually) one small hand-pixelled sprite. The rarity colour (X Y Z) is filled in from `rar`.
   on: sprites pinned to bones; seg: restyle limb strokes; bones: extra bones (tails, plumes, capes sway by themselves); flags; aura. */
(function () {
  'use strict';
  var R = window.RIG, S = R.S, I = R.item;
  var CLOTH = { wine: '#8c2f39', cream: '#e6d8b8', navy: '#2c3554', leather: '#7a4e2c', steel: '#aab4c4', dark: '#3a3144', wood: '#8a5a34', bone: '#e9e2cf' };
  R.CLOTH = CLOTH;

  /* ---------------- HATS (head box 24 x 21, neck pivot [10,20]; a hat's pivot says where that neck is in its own box) ---------------- */
  S('hat_bandana', [11, 22], [
    '.........AAAAAAAAAA.......',
    '......AAABBBBBBBBBBBB.....',
    '....AABBBBBBBBXBBBBBBBB...',
    '...ABBBBXBBBBBBBBBBXBBBB..',
    '..ABBBBBBBBBXBBBBBBBBBBBB.',
    '..ABBXBBBBBBBBBBBXBBBBBBB.',
    '.ABBBBBBBBXBBBBBBBBBBBXBBB',
    '.BBBBBBBBBBBBBBBXBBBBBBBBC',
    '.CBBBBBBBBBBBBBBBBBBBBBBCC',
    '..CCCCCBBBBBBBBBBBBBCCCCC.']);
  I('bandana', { slot: 'hat', name: 'Tar-Stained Bandana', rar: 0, list: 1, mats: { A: CLOTH.wine }, flags: ['hat'], vals: { hairClip: 8 }, on: { head: [{ s: 'hat_bandana', dz: .4 }] },
    bones: [{ n: 'knot', p: 'head', at: [-10, -14], len: 0, a: 160, inh: 1, z: 7.5, chain: { n: 4, seg: 2, amp: 26, per: 10, lag: 1.1, drag: -6 }, L: [{ t: 'chain', w0: 3, w1: 1, bands: [[1, 'A']] }] },
            { n: 'knot2', p: 'head', at: [-10, -13], len: 0, a: 125, inh: 1, z: 7.4, chain: { n: 3, seg: 2, amp: 20, per: 10, lag: 1.1, ph: 1.5, drag: -6 }, L: [{ t: 'chain', w0: 2, w1: 1, bands: [[1, 'A']] }] }] });

  /* ---------------- TOPS (torso box 15 wide, hip pivot [7,13]) ---------------- */
  S('top_shirt', [7, 13], [
    '......tttt.....',
    '..DDEEttttEE...',
    '.DDEEEEttEEEEF.',
    'DDEEEEEEEEEEEFF',
    'BBBBBBBBBBBBBBC',
    'DEEEEEEEEEEEEFF',
    '.BBBBBBBBBBBBC.',
    '.DEEEEEEEEEEFF.',
    '..BBBBBBBBBBC..',
    '..DEEEEEEEEFF..',
    '..BBBBBBBBBBC..',
    '..XXXYYYYYYZZ..',
    '..XYYYYYYYYYZ..',
    '..EEEEEEEEEFF..',
    '...EE.EEE.EF...']);
  I('shirt', { slot: 'coat', name: 'Striped Shirt', rar: 0, mine: 1, mats: { D: CLOTH.cream, A: CLOTH.navy }, on: { torso: [{ s: 'top_shirt', dz: .1, grp: 'torso' }] }, seg: { uaF: { bands: [[.75, 'D'], [1, 's']] }, uaB: { bands: [[.75, 'D'], [1, 's']] } } });

  /* ---------------- BOTTOMS ---------------- */
  S('foot_sandal', [3, 0], ['.tttAt.....', '.ttttAttt..', 'tttttAtttt.', 'CCCCCCCCCCC']);
  S('foot_boot', [3, 2], ['.AAAAA.....', '.ABBBB.....', '.ABBBBB....', '.ABBBBBBB..', 'ABBBBBBBBB.', 'CCCCCCCCCCC']);
  I('trousers', { slot: 'boots', name: 'Rope Sandals', rar: 0, list: 21, mats: { A: CLOTH.navy }, seg: { thF: { bands: [[1, 'A']] }, thB: { bands: [[1, 'A']] }, snF: { bands: [[.5, 'A'], [1, 's']] }, snB: { bands: [[.5, 'A'], [1, 's']] } }, on: { footF: [{ s: 'foot_sandal', grp: 'legF' }], footB: [{ s: 'foot_sandal', grp: 'legB' }] } });

  /* ---------------- WEAPONS (drawn pointing UP, the pivot is the grip) ---------------- */
  S('w_cutlass', [4, 22], [
    '......M..',
    '.....MN..',
    '....MMNO.',
    '....MNNO.',
    '...MMNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNNO.',
    '...MNNO..',
    '...MNNO..',
    '...MNNO..',
    '...MNNO..',
    '.XXXYYYZ.',
    'XYYYYYYYZ',
    '...ABC...',
    '...BAC...',
    '...ABC...',
    '...BAC...',
    '...XYZ...'], { dir: -90, set: { 22.5: { p: [3, 19], rows: [
    '...........MM.',
    '..........MMN.',
    '.........MMNNO',
    '.........MNNNO',
    '........MNNNO.',
    '........MNNNO.',
    '.......MNNNO..',
    '.......MNNNO..',
    '......MNNNNO..',
    '......MNNNO...',
    '.....MNNNNO...',
    '.....MNNNO....',
    '....MNNNNO....',
    '....MNNNO.....',
    '....MNNO......',
    '.XX.MNNO......',
    '.XYYYNO.......',
    '...YYYYZ......',
    '..ABCYYZ......',
    '..BAC.........',
    '.ABC..........',
    '.XYZ..........'] }, 45: { p: [2, 14], rows: [
    '................MMM.',
    '..............MMNNN.',
    '.............MNNNNO.',
    '............MNNNNO..',
    '...........MNNNNO...',
    '..........MNNNNO....',
    '.........MNNNNO.....',
    '........MNNNNO......',
    '.......MNNNNO.......',
    '......MNNNNO........',
    '.XX..MNNNNO.........',
    '..XYMNNNNO..........',
    '...YYYNNO...........',
    '..ABYYYO............',
    '.ABC.YYZ............',
    'ABC...ZZ............',
    'XY..................'] } } });
  I('cutlass', { slot: 'weapon', name: 'Rusty Cutlass', rar: 0, shape: 'cutlass', mats: { M: '#b9b2a6', A: CLOTH.leather }, on: { weapon: [{ s: 'w_cutlass' }] }, reach: 24 });

  function rep(row, n) { var o = []; while (n--) o.push(row); return o; }
  var FL = { n: 4, seg: 3, amp: 34, per: 7, lag: 1.3 };            /* a flame tongue: a chain that whips */
  function flame(n, p, at, a, o) { return { n: n, p: p, at: at, len: 0, a: a, inh: 1, z: (o && o.z) || 9.6, chain: Object.assign({}, FL, o || {}), L: [{ t: 'chain', w0: (o && o.w) || 3, w1: 1, bands: [[.35, 'w'], [1, 'X']], glow: true, fl: 2 }] }; }

  /* ---------------- more HATS ---------------- */
  S('hat_cap', [11, 23], [
    '.......AAAAAAAAAAAA.........',
    '.....AABBBBBBBBBBBBBA.......',
    '...AABBBBBBBBBBBBBBBBBA.....',
    '..ABBBBBBBBBBBBBBBBBBBBA....',
    '.ABBBBBBBBBBBBBBBBBBBBBBA...',
    '.ABBBBBBBBBBBBBBBBBBBBBBB...',
    '.BBBBBBBBBBBBBBBBBBBBBBBBC..',
    '.XXXYYYYYYYYYYYYYYYYYYYYYZZZ',
    '.CCCCCCCCCCCCCCCCCCCBBBBBBBC',
    '....................CCCCCCC.']);
  I('cap', { slot: 'hat', name: 'Harbour Guard Kepi', rar: 1, list: 3, mats: { A: CLOTH.navy }, flags: ['hat'], vals: { hairClip: 7 }, on: { head: [{ s: 'hat_cap', dz: .4 }] } });
  S('hat_tricorn', [14, 26], [
    '..............AAAA..............',
    '...........AAABBBBAA............',
    '.........AABBBBBBBBBBA..........',
    '........ABBBBBBBBBBBBBA.........',
    '.......ABBBBBBXXBBBBBBBA........',
    '.......ABBBBBXYYXBBBBBBC........',
    '..AA...ABBBBBBXXBBBBBBBC...AA...',
    '.ABBAAABBBBBBBBBBBBBBBBBCAABBC..',
    'ABBBBBBBBBBBBBBBBBBBBBBBBBBBBBC.',
    '.XXYYYYYYYYYYYYYYYYYYYYYYYYYYZZ.',
    '..CCBBBBBBBBBBBBBBBBBBBBBBBCCC..',
    '....CCCCBBBBBBBBBBBBBBBCCCC.....',
    '........CCCCCCCCCCCCCCCC........']);
  I('tricorn', { slot: 'hat', name: 'Gull-Feather Tricorn', rar: 2, list: 4, mats: { A: CLOTH.dark, D: '#f4f1e6' }, flags: ['hat'], vals: { hairClip: 7 }, on: { head: [{ s: 'hat_tricorn', dz: .4 }] },
    bones: [{ n: 'plume', p: 'head', at: [-3, -25], len: 0, a: 245, inh: 1, z: 8.3, chain: { n: 7, seg: 3, curl: -13, amp: 10, per: 12, lag: .7, drag: -5 }, L: [{ t: 'chain', w0: 5, w1: 2, bands: [[1, 'D']] }] }] });
  S('hat_bicorne', [15, 29], [
    '...............AAAA...............',
    '.............AABBBBAA.............',
    '...........AABBBBBBBBAA...........',
    '..........ABBBBBBBBBBBBA..........',
    '.........ABBBBBwwwwBBBBBA.........',
    '........ABBBBBwkwwkwBBBBBA........',
    '.......ABBBBBBwwwwwwBBBBBBA.......',
    '......ABBBBBBBBwkkwBBBBBBBBA......',
    '.....ABBBBBBBBBBBBBBBBBBBBBBA.....',
    '....ABBBBBBBBBBBBBBBBBBBBBBBBC....',
    '..AABBBBBBBBBBBBBBBBBBBBBBBBBBCC..',
    'AXXXYYYYYYYYYYYYYYYYYYYYYYYYYYZZZC',
    '.AXXYYYYYYYYYYYYYYYYYYYYYYYYYYZZC.',
    '...CCCCBBBBBBBBBBBBBBBBBBBCCCC....',
    '.......CCCCCCCCCCCCCCCCCCC........']);
  I('bicorne', { slot: 'hat', name: "Captain's Bicorne", rar: 3, mine: 1, mats: { A: CLOTH.dark }, flags: ['hat'], vals: { hairClip: 6 }, on: { head: [{ s: 'hat_bicorne', dz: .4 }] },
    bones: [{ n: 'plume', p: 'head', at: [-6, -27], len: 0, a: 215, inh: 1, z: 8.3, chain: { n: 6, seg: 3, curl: -14, amp: 12, per: 12, lag: .7, drag: -5 }, L: [{ t: 'chain', w0: 5, w1: 2, bands: [[1, 'X']] }] }] });
  S('hat_horned', [17, 30], [
    '..DD..............................DD..',
    '.DDE..............................DDE.',
    '.DEE..............................DEE.',
    '.DEEE............................DEEF.',
    '..DEEE..........................DEEF..',
    '..DEEEE.......MMMMMMMM.........DEEEF..',
    '...DEEEE...MMMNNNNNNNNMM......DEEEF...',
    '....DEEEEMMNNNNNNNNNNNNNNM...DEEEF....',
    '.....DEEMNNNNNNNNNNNNNNNNNMMDEEFF.....',
    '......FFMNNNNNNNNNNNNNNNNNNNOFF.......',
    '.......MNNNNNNNXXNNNNNNNNNNNNO........',
    '.......MNNNNNNXYYXNNNNNNNNNNNO........',
    '......MNNNNNNNNXXNNNNNNNNNNNNNO.......',
    '......MNNNNNNNNNNNNNNNNNNNNNNNO.......',
    '......MNNNNNNNNNNNNNNNNNNNNNNNO.......',
    '......MMMMMMMMMMMMMMMMMMMMMMMMO.......',
    '......XXXYYYYYYYYYYYYYYYYYYYYZZ.......',
    '......MNNO..........MNO....MNO........',
    '......MNNO..........MNO.....NO........',
    '......MNO....................O........',
    '......MNO.............................']);
  I('horned', { slot: 'hat', name: 'Sea-King Helm', rar: 3, mine: 1, mats: { M: '#8f9bb0', D: CLOTH.bone }, flags: ['hat'], vals: { hairClip: 9 }, on: { head: [{ s: 'hat_horned', dz: .4, glow: true }] } });
  S('hat_crown', [13, 28], [
    '....X.......X........X....X...',
    '....XX.....XYX......XY...XY...',
    '...XYYX....XYYX....XYYX.XYY...',
    '...XYYYX..XYYYYX..XYYYYXYYYZ..',
    '..XYYwYYXXYYwYYYXXYYwYYYYYYZ..',
    '..XYYwwYYYYwwwYYYYYwwYYYYYYZ..',
    '.XYYYYYYYYYYYYYYYYYYYYYYYYYYZ.',
    '.XYYkYYYYkYYYYkYYYYkYYYYkYYYZ.',
    '.ZZZZZZZZZZZZZZZZZZZZZZZZZZZZ.',
    '..kkkkkkkkkkkkkkkkkkkkkkkkkk..']);
  I('crown', { slot: 'hat', name: "Drowned Admiral's Laurels", rar: 4, list: 9, foe: 1, flags: ['hat'], vals: { hairClip: 2 }, on: { head: [{ s: 'hat_crown', dz: .4, glow: true }] },
    bones: [flame('cf1', 'head', [-8, -29], -100), flame('cf2', 'head', [0, -30], -90, { ph: 2, n: 5 }), flame('cf3', 'head', [9, -29], -80, { ph: 4 }), flame('cf4', 'head', [14, -27], -70, { ph: 1, n: 3 })] });

  S('cloud', [7, 6], ['....www.www....', '..wwwwwwwwwww..', '.wwwwwwwwwwwww.', 'wwwwwDwwwwDwwww', 'DwwDDDDwwDDDDwD', '.DDD..DDD..DD..']);
  S('rain_a', [5, 0], ['.X.....X...', '.X..X..X...', '....X.....X', '..X.......X', '..X..X.....', '.....X..X..', '........X..']);
  S('rain_b', [5, 0], ['....X......', '.X..X....X.', '.X.......X.', '......X....', '...X..X....', '...X......X', '..........X']);
  I('storm_hat', { slot: 'hat', name: "Stormcaller's Cocked Hat", rar: 4, list: 8, mats: { A: '#26222e', D: '#9aa2b4' }, flags: ['hat'], vals: { hairClip: 6 }, on: { head: [{ s: 'hat_bicorne', dz: .4 }, { s: 'cloud', at: [1, -40], dz: 1, bob: [1, 16], rot: 'none', grp: 'cloud', fl: 2 }, { frames: ['rain_a', 'rain_b'], rate: 1, at: [1, -38], dz: .9, rot: 'none', grp: 'rain', fl: 3 }] } });
  var OCT = ['.......XXXXXXXXX........', '.....XXYYYYYYYYYXX......', '....XYYYYYYYYYYYYYX.....', '...XYYYwYYYYYYYYYYYZ....', '..XYYYwwYYYYYYYYYYYYZ...', '..XYYYYYYYYYYkkkkYYYZ...', '.XYYYYYYYYYYkwwwwkYYYZ..'], OCT2 = ['.XYYYYYYYYYYkwwwwkYYYZ..', '.XYYYYYYYYYYYkkkkYYYZZ..', '..ZYYYYYYYYYYYYYYYYZZ...', '..ZZZYZZZYZZZYZZZYZZZ...'];
  S('octo_a', [11, 30], OCT.concat(['.XYYYYYYYYYYkwkkwkYYYZ..'], OCT2)); S('octo_b', [11, 30], OCT.concat(['.XYYYYYYYYYYkwwkkkYYYZ..'], OCT2)); S('octo_c', [11, 30], OCT.concat(['.XYYYYYYYYYYkkkwwkYYYZ..'], OCT2));
  function arm(n, at, a, o) { return { n: n, p: 'head', at: at, len: 0, a: a, inh: 1, z: (o && o.z) || 8.6, chain: Object.assign({ n: 6, seg: 3, amp: 16, per: 11, lag: .8, curl: 10 }, o || {}), L: [{ t: 'chain', w0: 4, w1: 1, bands: [[1, 'X']], grp: n }] }; }
  I('kraken', { slot: 'hat', name: "The Kraken's Regard", rar: 5, list: 10, flags: ['hat'], vals: { hairClip: 3 }, on: { head: [{ frames: ['octo_a', 'octo_a', 'octo_a', 'octo_b', 'octo_a', 'octo_a', 'octo_c', 'octo_c'], rate: 4, dz: .5, glow: true }] },
    bones: [arm('oa1', [-9, -21], 150, { curl: -16, z: 7.6 }), arm('oa2', [-10, -19], 105, { curl: -9, ph: 1, n: 7, z: 7.6 }), arm('oa3', [11, -19], 60, { curl: 12, ph: 2, n: 5 }), arm('oa4', [12, -21], 10, { curl: -14, ph: 3, n: 6 }), arm('oa5', [-2, -29], 250, { curl: -14, ph: 4, n: 5 }), arm('oa6', [5, -29], 300, { curl: 14, ph: 5, n: 5 })] });

  /* ---------------- more TOPS ---------------- */
  S('top_vest', [7, 13], [
    '......tttt.....',
    '..AAtttttttA...',
    '.AABttttttuBB..',
    'AABBtttttuttBBC',
    'ABBBttttuuttBBC',
    'ABBBtuuuttutBBC',
    '.ABBttttuuttBC.',
    '.ABBtttttuttBC.',
    '..ABtttttutBC..',
    '..ABtuttutBBC..',
    '..ABtttttttBC..',
    '..XXXYYYYYYZZ..',
    '..XYYYYYkYYYZ..',
    '..ttttttttuu...']);
  I('vest', { slot: 'coat', name: 'Sailcloth Vest', rar: 0, list: 11, mats: { A: '#b8a888' }, on: { torso: [{ s: 'top_vest', dz: .1, grp: 'torso' }] } });
  S('top_coat', [8, 13], [
    '..A....tttt..A...',
    '.AAB.BttttBBAA...',
    '.ABBBBBttBBBBBBC.',
    'ABBBBBBXXBBBBBBBC',
    'ABBBBBBXYBBBBBBBC',
    'ABBBBBBXXBBwBBBBC',
    '.ABBBBBXYBBBBBBC.',
    '.ABBBBBXXBBwBBBC.',
    '..ABBBBXYBBBBBC..',
    '..ABBBBXXBBwBBC..',
    '..ABBBBXYBBBBBC..',
    '..DDDDDDDkDDDEE..',
    '..ABBBBXXBBBBBC..',
    '.ABBBBBXYBBBBBBC.',
    '.ABBBBB...BBBBBC.',
    'ABBBBB.....BBBBBC',
    'ABBBB.......BBBBC']);
  S('epaulette', [3, 2], ['.XXXXX.', 'XYYYYYZ', 'XYZYZYZ', '.Z.Z.Z.']);
  var SLEEVE = { uaF: { bands: [[1, 'A']], w0: 5 }, uaB: { bands: [[1, 'A']], w0: 5 }, faF: { bands: [[.7, 'A'], [1, 'X']], w0: 5 }, faB: { bands: [[.7, 'A'], [1, 'X']], w0: 5 } };
  function tail(n, at, a, o) { return { n: n, p: 'hip', at: at, len: 0, a: a, z: (o && o.z) || 4.5, chain: Object.assign({ n: 4, seg: 3, amp: 12, per: 12, lag: .8, drag: -7, curl: 4 }, o || {}), L: [{ t: 'chain', w0: (o && o.w) || 6, w1: (o && o.w1) || 4, bands: [[(o && o.split) || .8, (o && o.mat) || 'A'], [1, (o && o.end) || 'X']], glow: o && o.glow }] }; }
  I('peacoat', { slot: 'coat', name: "Dockmaster's Peacoat", rar: 1, list: 13, mats: { A: CLOTH.navy, D: CLOTH.leather }, on: { torso: [{ s: 'top_coat', dz: .1, grp: 'torso' }] }, seg: SLEEVE });
  I('coat', { slot: 'coat', name: "Privateer's Long Coat", rar: 2, list: 15, mats: { A: CLOTH.wine, D: CLOTH.leather }, on: { torso: [{ s: 'top_coat', dz: .1, grp: 'torso' }, { s: 'collar_high', tip: 1, at: [1, 2], dz: 2.6, rot: 'none' }], uaF: [{ s: 'epaulette', rot: 'none', at: [0, -1], dz: .3 }] }, seg: SLEEVE, bones: [tail('tailA', [-5, 1], 105), tail('tailB', [-1, 2], 95, { ph: 1.2, z: 4.4 })] });
  S('collar_high', [9, 7], [
    '.A.............A...',
    'AAB...........ABA..',
    'ABBB.........ABBC..',
    'ABBBB.......ABBBC..',
    '.ABBBB.....ABBBC...',
    '.XYYYYY...XYYYZ....',
    '..XYYYY...YYYZ.....']);
  I('longcoat', { slot: 'coat', name: 'Tidewoven Greatcoat', rar: 4, list: 18, mats: { A: '#3a2a3c', D: CLOTH.leather }, on: { torso: [{ s: 'top_coat', dz: .1, grp: 'torso' }, { s: 'collar_high', tip: 1, at: [1, 2], dz: 2.6, rot: 'none' }], uaF: [{ s: 'epaulette', rot: 'none', at: [0, -1], dz: .3 }] }, seg: SLEEVE,
    bones: [tail('tailA', [-6, 1], 112, { n: 8, w: 7, w1: 4, amp: 22, per: 8, mat: 'A', end: 'X', split: .7, glow: true }), tail('tailB', [-2, 2], 98, { n: 8, w: 7, w1: 4, ph: 1.2, z: 4.4, amp: 22, per: 8, split: .7 }), tail('tailC', [3, 2], 84, { n: 7, w: 6, w1: 3, ph: 2.2, z: 3.9, amp: 22, per: 8, split: .7 })] });
  S('top_plate', [8, 13], [
    '.......tttt......',
    '..MMM.MttttM.MM..',
    '.MMNNMMNNNNMMNNO.',
    'MMNNNNNNNNNNNNNNO',
    'MNNNNNXXXXNNNNNNO',
    'MNNNNXYYYYXNNNNNO',
    '.MNNNXYwwYXNNNNO.',
    '.MNNNNXYYXNNNNNO.',
    '..MNNNNXXNNNNNO..',
    '..MOOOOOOOOOOOO..',
    '..MNNNNNNNNNNNO..',
    '..DDDDDDkkDDDEE..',
    '..MNNNONNNONNNO..',
    '..MNNO.NNN.ONNO..',
    '...NO...N...NO...']);
  S('pauldron', [5, 6], [
    '....M......',
    '...MN......',
    '..MMNN.....',
    '.MMNNNNO...',
    'MMNNNNNNO..',
    'MNNXXNNNNO.',
    'MNNXYNNNNO.',
    '.ONNNNNNO..',
    '..OOOOOO...']);
  var PLATE = { uaF: { bands: [[1, 'N']], w0: 5 }, uaB: { bands: [[1, 'N']], w0: 5 }, faF: { bands: [[.75, 'N'], [1, 'X']], w0: 5 }, faB: { bands: [[.75, 'N'], [1, 'X']], w0: 5 } };
  I('plate', { slot: 'coat', name: 'Coral-Grown Plate', rar: 3, list: 16, mats: { M: '#7f93a8', D: CLOTH.leather }, on: { torso: [{ s: 'top_plate', dz: .1, grp: 'torso', glow: true }], uaF: [{ s: 'pauldron', rot: 'none', at: [-1, 0], dz: .3 }], uaB: [{ s: 'pauldron', rot: 'none', at: [1, 0], dz: .3 }] }, seg: PLATE,
    bones: [coral('cr1', [-7, 0], -110, 0), coral('cr2', [-5, -1], -85, 1.5, 5), coral('cr3', [-9, 2], -140, 3, 3)] });
  function coral(n, at, a, ph, len) { return { n: n, p: 'torso', tip: 1, at: at, len: 0, a: a, inh: 1, z: 9.2, chain: { n: len || 4, seg: 2, amp: 9, per: 18, lag: .5, ph: ph, curl: 6 }, L: [{ t: 'chain', w0: 3, w1: 2, bands: [[.75, 'X'], [1, 'w']], grp: 'coral' }] }; }
  S('collar_fur', [10, 3], [
    '...DD..DDD...DD..DD..',
    '.DDDEDDDEEDDDEEDDEED.',
    'DDEEEEEEEEEEEEEEEEEED',
    'DEEEEFEEEEEFEEEEFEEEF',
    '.EEFFEEEFFEEEFFEEEFF.',
    '..FF..FFF..FFF..FFF..']);
  function strip(n, at, a, mat, ph, len) { return { n: n, p: 'torso', at: at, len: 0, a: a, inh: 1, z: 2.2, chain: { n: len || 8, seg: 3, amp: 20, per: 9, lag: .7, ph: ph, drag: -9, curl: -2 }, L: [{ t: 'chain', w0: 4, w1: 3, bands: [[.5, mat], [.75, 'X'], [1, mat]], grp: n }] }; }
  I('flags', { slot: 'coat', name: 'Coat of a Hundred Flags', rar: 5, list: 20, mats: { A: CLOTH.wine, D: CLOTH.cream, G: CLOTH.navy, M: '#6a7a4a', P: '#c98a3a' }, on: { torso: [{ s: 'top_coat', dz: .1, grp: 'torso', glow: true }, { s: 'collar_high', tip: 1, at: [1, 2], dz: 2.6, rot: 'none' }], uaF: [{ s: 'epaulette', rot: 'none', at: [0, -1], dz: .3 }] }, seg: SLEEVE,
    bones: [tail('tailA', [-6, 1], 112, { n: 6, w: 7, w1: 5, amp: 16, mat: 'G', end: 'D' }), tail('tailB', [-2, 2], 98, { n: 6, w: 7, w1: 5, ph: 1.2, z: 4.4, mat: 'D', end: 'A' }),
      strip('fl1', [-6, -10], 172, 'D', 0, 9), strip('fl2', [-6, -8], 184, 'G', 1.3, 10), strip('fl3', [-6, -6], 160, 'N', 2.6, 8), strip('fl4', [-6, -4], 196, 'Q', 3.9, 9), strip('fl5', [-6, -2], 150, 'D', 5.2, 7), strip('fl6', [-5, -11], 205, 'B', 4.4, 8)] });

  /* ---------------- more BOTTOMS: mostly limb strokes + a foot sprite ---------------- */
  var LEG = function (th, sn) { return { thF: th, thB: th, snF: sn, snB: sn }; }, FEET = function (s, o) { return { footF: [Object.assign({ s: s, grp: 'legF' }, o || {})], footB: [Object.assign({ s: s, grp: 'legB' }, o || {})] }; };
  I('slacks', { slot: 'boots', name: 'Marine-Issue Hobnails', rar: 1, list: 23, mats: { D: CLOTH.cream, A: CLOTH.leather }, seg: LEG({ bands: [[1, 'D']] }, { bands: [[1, 'D']], w0: 6, w1: 6 }), on: FEET('foot_boot') });
  S('foot_cuffboot', [3, 2], ['XXXXXXX....', '.ABBBB.....', '.ABBBBB....', '.ABBBBBBB..', 'ABBBBBBBBX.', 'CCCCCCCCCCC']);
  I('boots', { slot: 'boots', name: 'Buccaneer Boots', rar: 2, mine: 1, mats: { A: CLOTH.leather, D: CLOTH.dark }, seg: LEG({ bands: [[.8, 'D'], [1, 'X']] }, { bands: [[.25, 'X'], [1, 'A']], w0: 8, w1: 6 }), on: FEET('foot_cuffboot') });
  S('knee_spike', [2, 2], ['..M..', '.MNO.', 'MNXNO', '.MNO.']);
  S('foot_greave', [3, 2], ['MMMMMM.....', '.MNNNO.....', '.MNNNNO....', '.MNNNNNNM.w', 'MNNNNNNNNNM', 'OwOwOwOwOwO']);
  S('small_anchor', [0, 3], ['...M..M', '..M...M', 'MMMMMMM', '..M...M', '...M..M'], { dir: 180 });
  I('greaves', { slot: 'boots', name: 'Frostbite Crampons', rar: 3, list: 27, mats: { M: '#8f9bb0', A: CLOTH.dark }, seg: LEG({ bands: [[1, 'A']] }, { bands: [[.15, 'X'], [1, 'N']], w0: 8, w1: 6 }), on: Object.assign(FEET('foot_greave'), { snF: [{ s: 'knee_spike', rot: 'none', at: [1, 0], dz: .2, grp: 'legF' }], snB: [{ s: 'knee_spike', rot: 'none', at: [1, 0], dz: .2, grp: 'legB' }] }) });
  I('chain', { slot: 'boots', name: 'Anchor-Chain Greaves', rar: 4, list: 29, mats: { M: '#7f93a8', A: CLOTH.dark }, seg: LEG({ bands: [[.7, 'A'], [1, 'X']] }, { bands: [[.2, 'X'], [1, 'N']], w0: 8, w1: 7 }), on: Object.assign(FEET('foot_greave', { glow: true }), { snF: [{ s: 'knee_spike', rot: 'none', at: [1, 0], dz: .2, grp: 'legF' }], snB: [{ s: 'knee_spike', rot: 'none', at: [1, 0], dz: .2, grp: 'legB' }] }),
    bones: [{ n: 'drag', p: 'footF', at: [-2, 1], len: 0, a: 172, z: 4.7, chain: { n: 7, seg: 2, amp: 3, per: 9, lag: 1.6, drag: -14 }, L: [{ t: 'chain', w0: 2, w1: 2, bands: [[.14, 'M'], [.28, 'O'], [.42, 'M'], [.56, 'O'], [.7, 'M'], [.84, 'O'], [1, 'M']], end: 'small_anchor', grp: 'drag' }] }] });
  S('wave_a', [16, 3], ['....ww........ww........ww......', '..wXXXw.....wXXXw.....wXXXw.....', 'wXXYYYXXwwwXXYYYXXwwwXXYYYXXww..', 'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY', '.ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ.']);
  S('wave_b', [16, 3], ['.........ww........ww........ww.', '.......wXXXw.....wXXXw.....wXXXw', 'www..wXXYYYXXwwwXXYYYXXwwwXXYYYX', 'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY', '.ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ.']);
  I('wake', { slot: 'boots', name: 'Wake-Walkers', rar: 5, list: 30, lift: 4, mats: { M: '#57506a', A: '#2a2433' }, seg: LEG({ bands: [[.7, 'A'], [1, 'X']] }, { bands: [[.15, 'X'], [1, 'N']], w0: 8, w1: 6 }), on: Object.assign(FEET('foot_greave', { glow: true }), { ground: [{ frames: ['wave_a', 'wave_b'], rate: 3, at: [0, 0], glow: true, fl: 2 }] }),
    bones: [flame('tf1', 'ground', [-14, -3], 215, { z: .6, n: 3 }), flame('tf2', 'ground', [14, -3], -35, { z: .6, n: 3, ph: 2 })] });

  /* ---------------- more WEAPONS ---------------- */
  S('w_katana', [3, 25], ['..M....', '..MN...'].concat(rep('..MNO..', 19), ['.XYYYZ.', '..ABC..', '..BAC..', '..ABC..', '..BAC..', '..ABC..', '..XYZ..']), { dir: -90 });
  I('katana', { slot: 'weapon', name: 'Wave-Cut Long Blade', rar: 1, shape: 'long blade', mats: { M: '#cfd8e4', A: CLOTH.dark }, on: { weapon: [{ s: 'w_katana' }] }, reach: 27 });
  S('w_flintlock', [3, 4], [
    '...MMMMMMMMMMMMM',
    '.AAMNNNNNNNNNNNO',
    'AABXYZOOOOOOOOO.',
    'ABBBBA..........',
    'ABBC.Y..........',
    'ABBC............',
    'ABC.............',
    '.C..............']);
  I('flintlock', { slot: 'weapon', name: 'Flintlock', rar: 2, shape: 'pistol', mats: { M: '#8f9bb0', A: CLOTH.wood }, on: { weapon: [{ s: 'w_flintlock' }] }, reach: 14, rest: { weapon: -22.5, faF: 10 }, anim: { attack: 'shoot' }, set: { weapon: { len: 13 } } });
  S('w_trident', [5, 30], [
    '..M..M..M..',
    '.MN..MN.MN.',
    '.MN..MN.MN.',
    '.MN.MMN.MN.',
    '.MN.MNN.MN.',
    '.MNOMNNMNO.',
    '.MNNMNNNNO.',
    '..MNNNNNO..',
    '...XYYYZ...',
    '....XYZ....'].concat(rep('....ABC....', 28), ['....XYZ....', '.....Y.....']), { dir: -90 });
  I('trident', { slot: 'weapon', name: 'Reef Trident', rar: 3, shape: 'staff or trident', mats: { M: '#d6dde8', A: CLOTH.wood }, on: { weapon: [{ s: 'w_trident' }] }, reach: 31 });
  S('w_fang', [6, 28], [
    '.........D...',
    '........DE...',
    '.......DDE...',
    '......DDEEF..',
    '.....DDEEEF..',
    '....DDEEEEF..',
    '....DEEEEEFk.',
    '...DDEEEEEF..',
    '...DEEEEEEFk.',
    '...DEEXEEEF..',
    '...DEEXEEEFk.',
    '...DEEXEEEF..',
    '...DEEXEEEFk.',
    '...DEEXEEEF..',
    '...DEEXEEEFk.',
    '...DEEXEEEF..',
    '...DEEXEEEFk.',
    '...DEEXEEEF..',
    '...DEEEEEEFk.',
    '....DEEEEEF..',
    '....DEEEEF...',
    '....DEEEEF...',
    '..XXXYYYYYZZ.',
    '.XYYYwYYwYYYZ',
    '..ZZZYYYYZZZ.',
    '.....ABC.....',
    '.....BAC.....',
    '.....ABC.....',
    '.....BAC.....',
    '.....ABC.....',
    '....XYYYZ....',
    '.....XYZ.....'], { dir: -90 });
  I('fang', { slot: 'weapon', name: 'Sea King Fang', rar: 4, shape: 'heavy blade', mats: { D: CLOTH.bone, A: CLOTH.leather }, on: { weapon: [{ s: 'w_fang', glow: true }] }, reach: 30 });
  S('w_black', [7, 36], [
    '.......X.......',
    '......XYX......',
    '......XAX......',
    '.....XAABX.....',
    '.....XAABX.....',
    '....XAABBCX....'].concat(rep('....XAABBCX....', 3), ['....XAwBBCX....'], rep('....XAABBCX....', 4), ['....XAwwBCX....'], rep('....XAABBCX....', 4), ['....XAwBBCX....'], rep('....XAABBCX....', 4), ['....XAwwBCX....'], rep('....XAABBCX....', 4), [
    '..X.XAABBCX.X..',
    '.XYXXAABBCXXYX.',
    'XYYYYYYYYYYYYYZ',
    '.XZZZYYwYYZZZZ.',
    '..Z...ABC...Z..',
    '......BAC......',
    '......ABC......',
    '......BAC......',
    '......ABC......',
    '......BAC......',
    '.....XYYYZ.....',
    '.....XYwYZ.....',
    '......XYZ......']), { dir: -90 });
  I('black', { slot: 'weapon', name: 'Black Tide Blade', rar: 5, shape: 'heavy blade', mats: { A: '#3a3348' }, on: { weapon: [{ s: 'w_black', glow: true }] }, reach: 37, set: { weapon: { len: 34 } },
    bones: [flame('bf1', 'weapon', [-3, 0], 180, { z: 10.4, n: 3 }), Object.assign(flame('bf2', 'weapon', [3, 0], 0, { z: 10.4, n: 3, ph: 2 }), {}), Object.assign(flame('bf3', 'weapon', [0, 0], -90, { z: 10.4, n: 4, ph: 3 }), { tip: 1 })] });

  /* ---------------- OFF-HAND (back hand) ---------------- */
  S('o_buckler', [4, 5], ['...AAAA...', '.AABBBBAA.', '.ABBBBBBC.', 'ABBBXXBBBC', 'ABBXYYXBBC', 'ABBXYYXBBC', 'ABBBXXBBBC', '.ABBBBBBC.', '.CCBBBBCC.', '...CCCC...']);
  I('buckler', { slot: 'trinket', worn: 'off-hand', name: 'Plank Buckler', rar: 0, mats: { A: CLOTH.wood }, on: { off: [{ s: 'o_buckler', rot: 'none', at: [1, 0] }] } });
  S('o_lantern', [3, 0], ['..MMM..', '.M...M.', '.MNNNO.', 'MNwXwNO', 'MNXwXNO', 'MNwXwNO', '.MNNNO.', '..OOO..']);
  I('lantern', { slot: 'trinket', worn: 'off-hand', name: "Wrecker's Storm Lantern", rar: 2, list: 35, mats: { M: '#8a6a3a' }, on: { off: [{ s: 'o_lantern', rot: 'none', at: [0, 2], glow: true }] } });
  S('o_spike', [6, 8], [
    '......M......',
    '.....MNO.....',
    '..MMMMNNOOO..',
    '.MNNNNNNNNNO.',
    'MNNNNNXNNNNNO',
    'MNNNNXYXNNNNO',
    'MNNNXYYYXNNNO',
    'MNNXYYwYYXNNO',
    'MNNNXYYYXNNNO',
    'MNNNNXYXNNNNO',
    '.MNNNNXNNNNO.',
    '.MNNNNNNNNNO.',
    '..MNNNNNNNO..',
    '...MNNNNNO...',
    '....MNNNO....',
    '.....MNO.....',
    '......O......']);
  I('spike', { slot: 'trinket', worn: 'off-hand', name: 'Reefbreaker Shield', rar: 3, mats: { M: '#8f9bb0' }, on: { off: [{ s: 'o_spike', rot: 'none', at: [2, 0] }] } });
  S('o_orb', [4, 4], ['..XXXXX..', '.XYYYYYX.', 'XYwwYYYYZ', 'XYwYYYYYZ', 'XYYYYYYYZ', 'XYYYYYYZZ', 'XYYYYYZZZ', '.XZZZZZZ.', '..ZZZZZ..']);
  I('orb', { slot: 'trinket', worn: 'off-hand', name: 'Tide Orb', rar: 4, on: { off: [{ s: 'o_orb', rot: 'none', at: [3, -9], glow: true, bob: [2, 14] }] } });

  /* ---------------- TRINKETS ---------------- */
  S('t_necklace', [3, 0], ['D.....D', '.D...D.', '..DXD..', '..XYZ..', '...Z...']);
  I('necklace', { slot: 'trinket', name: 'Lucky Fish Hook', rar: 0, list: 31, worn: 'neck', mats: { D: CLOTH.bone }, on: { torso: [{ s: 't_necklace', tip: 1, at: [1, 1], dz: .4, rot: 'none', grp: 'torso' }] } });
  S('t_parrot_a', [4, 10], ['...XX....', '..XYYX...', '..YkYDD..', '.XYYYD...', 'XYYYYZ...', 'XYYYYZ...', 'XYYYZZ...', '.XYYZ....', '..XZ.....', '.XX.M....', 'XX..M....']);
  S('t_parrot_b', [4, 10], ['.........', '...XX....', '..XYYX...', '..YkYDD..', 'XXYYYD...', 'XYYYYZ...', 'XYYYYZ...', '.XYYZZ...', '..XZZ....', '.XX.M....', 'XX..M....']);
  I('parrot', { slot: 'trinket', name: 'Parrot of Ill Omen', rar: 3, list: 36, worn: 'back', mats: { D: '#f2d06a', M: '#8a5a34' }, on: { torso: [{ frames: ['t_parrot_a', 't_parrot_a', 't_parrot_a', 't_parrot_b'], rate: 3, tip: 1, at: [-7, 0], dz: 3, rot: 'none' }] } });
  function cape(n, at, a, o) { return { n: n, p: 'torso', tip: 1, at: at, len: 0, a: a, inh: 1, z: (o && o.z) || 1.5, chain: Object.assign({ n: 7, seg: 3, amp: 14, per: 14, lag: .6, drag: -8, curl: -3 }, o || {}), L: [{ t: 'chain', w0: (o && o.w) || 7, w1: (o && o.w1) || 9, bands: [[.85, (o && o.mat) || 'A'], [1, 'X']], glow: o && o.glow, grp: 'cape' }] }; }
  I('cape', { slot: 'trinket', name: 'Stormrider Cape', rar: 2, mine: 1, worn: 'back', mats: { A: '#3a2a3c' }, bones: [cape('capeA', [-6, 3], 122), cape('capeB', [-3, 3], 108, { ph: .8 }), cape('capeC', [1, 3], 100, { ph: 1.6, z: 1.4 })] });
  S('t_compass', [4, 4], ['..MMMMM..', '.MNNXNNO.', 'MNwwXwwNO', 'MNwwXwwNO', 'MXXXkZZZO', 'MNwwZwwNO', 'MNwwZwwNO', '.MNNZNNO.', '..OOOOO..']);
  I('compass', { slot: 'trinket', name: 'Compass That Points at Fear', rar: 4, list: 38, worn: 'belt', mats: { M: '#c9a24a' }, on: { hip: [{ s: 't_compass', rot: 'none', at: [3, 1], glow: true, dz: 2.5 }] } });
  I('shadow', { slot: 'trinket', name: 'The Borrowed Shadow', rar: 5, list: 40, worn: 'back', shadow: 1 });

  function wing(n, a, o) { return { n: n, p: 'torso', tip: 1, at: [-4, 4], len: 0, a: a, inh: 1, z: 1.2, chain: Object.assign({ n: 7, seg: 4, amp: 10, per: 9, lag: .35, curl: 7 }, o || {}), L: [{ t: 'chain', w0: 6, w1: 1, bands: [[.25, 'w'], [1, 'V']], grp: 'wing', fl: 2 }] }; }
  /* ---------------- AURAS (the fruit power): drawn by the engine from the figure's own outline ---------------- */
  /* colour = the ELEMENT (kept off the seven rarity hues); the fruit's rarity only sets how big it burns */
  I('rime', { slot: 'aura', name: 'Rimeveil', rar: 1, list: 2, aura: 'wisp', col: '#a8ecd8' });
  I('ember', { slot: 'aura', name: 'Emberwake', rar: 2, list: 1, aura: 'flame', col: '#ff7a1c' });
  I('storm', { slot: 'aura', name: 'Stormlash', rar: 3, list: 3, aura: 'bolt', col: '#fff27a', core: '#1b1426' });
  I('kindle', { slot: 'aura', name: 'Kindlewing', rar: 4, list: 8, aura: 'blaze', col: '#22c9b6', mats: { V: '#22c9b6' }, bones: [wing('wg1', 205, { n: 8 }), wing('wg2', 175, { ph: .7, n: 6 })] });
  I('emberM', { slot: 'aura', name: 'Emberwake, Awakened', rar: 5, list: 1, aura: 'blaze', col: '#ff7a1c' });

  /* ---------------- foes-only pieces (same language) ---------------- */
  I('marinecap', { slot: 'hat', name: 'Marine Cap', rar: 0, foe: 1, mats: { A: '#e9edf2', X: '#3b4f7a' }, flags: ['hat'], vals: { hairClip: 7 }, on: { head: [{ s: 'hat_cap', dz: .4 }] } });
  I('marinecoat', { slot: 'coat', name: 'Marine Jacket', rar: 0, foe: 1, mats: { A: '#e9edf2', D: '#3b4f7a', X: '#3b4f7a' }, on: { torso: [{ s: 'top_coat', dz: .1, grp: 'torso' }] }, seg: SLEEVE });
  I('marineslacks', { slot: 'boots', name: 'Marine Slacks', rar: 0, foe: 1, mats: { D: '#3b4f7a', A: '#2a2433' }, seg: LEG({ bands: [[1, 'D']] }, { bands: [[1, 'D']], w0: 6, w1: 6 }), on: FEET('foot_boot') });
  S('w_pan', [5, 17], ['...MMMMM...', '..MNNNNNO..', '.MNOOOOONO.', 'MNOOOOOOONO', 'MNOOOOOOONO', 'MNOOOOOOONO', 'MNOOOOOOONO', '.MNOOOOONO.', '..MNNNNNO..', '...MMNOO...'].concat(rep('....ABC....', 11)), { dir: -90 });
  I('pan', { slot: 'weapon', name: 'Galley Pan', rar: 0, foe: 1, shape: 'mace or pipe', mats: { M: '#5a5f6e', A: CLOTH.wood }, on: { weapon: [{ s: 'w_pan' }] }, reach: 20 });
  S('w_boathook', [4, 30], ['..MMM....', '.M...M...', '.M...MN..', '.....MN..', '....MNO..', '....MN...'].concat(rep('....AB...', 32)), { dir: -90 });
  I('boathook', { slot: 'weapon', name: 'Boat-Hook', rar: 0, foe: 1, shape: 'staff or trident', mats: { M: '#aab4c4', A: CLOTH.wood }, on: { weapon: [{ s: 'w_boathook' }] }, reach: 31 });
  I('twin', { slot: 'weapon', name: 'Twin Cutlasses', rar: 2, shape: 'twin blades', mats: { M: '#cfd8e4', A: CLOTH.leather }, on: { weapon: [{ s: 'w_cutlass' }], off: [{ s: 'w_cutlass', rot: '16', dir: -90 }] }, reach: 24, rest: { off: -112.5 } });
  S('bell', [8, 1], ['.......MMM.......', '......M...M......', '.......MMM.......', '.....MMNNNOO.....', '....MNNNNNNNO....', '...MNNwNNNNNNO...', '...MNwNNNNNNNO...', '..MNNwNNNNNNNNO..', '..MNNNNNNNNNNNO..', '..MNNNNNNNNNNNO..', '.MNNNNNNNNNNNNNO.', '.MNNNNNNNNNNNNNO.', '.XXXXXXXXXXXXXXX.', 'MNNNNNNNNNNNNNNNO', 'MNNNNNNNNNNNNNNNO', '.OOOOOOOOOOOOOOO.', '.......MNO.......', '.......OOO.......'], { dir: 90 });
  S('clapper', [4, 1], ['....M....', '.M.MNO.M.', '..MNNNO..', '.MNNwNNO.', 'MNNwNNNNO', '.MNNNNNO.', '..MNNNO..', '.M.ONO.O.', '....O....'], { dir: 90 });
  function flail(end, n, glow) { return { bones: [{ n: 'flail', p: 'weapon', at: [0, 0], len: 0, a: -45, inh: 1, z: 10.4, chain: { n: n, seg: 3, amp: 5, per: 12, lag: .5, curl: 2 }, L: [{ t: 'chain', w0: 2, w1: 2, bands: [[.12, 'M'], [.25, 'O'], [.37, 'M'], [.5, 'O'], [.62, 'M'], [.75, 'O'], [.87, 'M'], [1, 'O']], end: end, grp: 'flail', glow: glow }] }] }; }
  R.double('bell', 'bell2');
  I('bellflail', Object.assign({ slot: 'weapon', name: 'The Harbour Bell', rar: 3, foe: 1, shape: 'mace or pipe', mats: { M: '#c9953a', X: '#8a5f1e' }, reach: 46, set: { weapon: { len: 3 } } }, flail('bell2', 4)));
  I('clapperflail', Object.assign({ slot: 'weapon', name: 'The Clapper', rar: 4, foe: 1, shape: 'mace or pipe', mats: { M: '#c9953a' }, reach: 50, set: { weapon: { len: 3 } } }, flail('clapper', 14, true)));
  S('toque', [7, 7], ['..www.www.ww..', '.wwwwwwwwwwww.', 'wwwwwwwwwwwwwD', 'wwwwwwwwwwwwDD', '.wwwwwwwwwwDD.', '..wDwwDwwDwD..', '..wDwwDwwDwD..', '..DDDDDDDDDD..']);
  R.byslot = function (slot, all) { return Object.keys(R.items).filter(function (k) { return R.items[k].slot === slot && (all || !R.items[k].foe); }).sort(function (a, b) { return R.items[a].rar - R.items[b].rar; }); };
})();
