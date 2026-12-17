/* foes.js: enemies and the boss, made with the SAME language as the player: a rig (bones), a few hand-pixelled sprites, gear ids, a palette.
   Humanoids reuse the human rig with other proportions and every human animation. The hound and the boss add bones (four legs, a jaw, tentacles). */
(function () {
  'use strict';
  var R = window.RIG, S = R.S;
  function rep(row, n) { var o = []; while (n--) o.push(row); return o; }

  /* ---------- more looks for people ---------- */
  S('hair_buzz', [15, 26], rep('', 6).concat([
    '..............iiiiiiiiii.......',
    '...........iiiiiiiiiiiiiiii....',
    '.........iiiiiiiiiiiiiiiiiii...',
    '........iiiihhhhhiiiiiiiiiiii..',
    '.......iiiiiiiiiiiiiiiiiiiiij..',
    '.......iiiiiiiiiiiiiiiiiiiijj..',
    '......iiiiiijjjjjjjjjjjjjjjj...',
    '......iiiij....................',
    '......iiij.....................',
    '......ijij.....................',
    '.......j.j.....................']));
  S('hair_pony', [15, 26], rep('', 4).concat([
    '..............hhhhhhhhh........',
    '..........hhiiiiiiiiiiiii......',
    '........hiiiiiiiiiiiiiiiiii....',
    '......hiiiiihhhhhhiiiiiiiiii...',
    '.....hiiiihhhhhhiiiiiiiiiiiii..',
    '....hiiiiiiiiiiiiiiiiiiiiiiiij.',
    '....iiiiiiiiiiiiiiiiiiiiiiiiij.',
    '...iiiiiiiiiiiiiiiiiiiijjiiijj.',
    '...iiiiiiiiiiiiijjjjjjj..jjj...',
    '...iiiiiiiiijjj................',
    '....iiiiiij....................',
    '....jiiiij.....................',
    '.....jiij......................',
    '.....jjj.......................']));
  R.hairs.buzz = { on: { head: [{ s: 'hair_buzz', grp: 'head', clipKey: 'hairClip', clipOff: 6, dz: .2 }] } };
  R.hairs.pony = { on: { head: [{ s: 'hair_pony', grp: 'head', clipKey: 'hairClip', clipOff: 6, dz: .2 }] }, bones: [{ n: 'pony', p: 'head', at: [-12, -17], len: 0, a: 150, inh: 1, z: 7.2, chain: { n: 6, seg: 3, amp: 16, per: 11, lag: .8, drag: -7, curl: -8 }, L: [{ t: 'chain', w0: 5, w1: 2, bands: [[1, 'h']], grp: 'head' }] }] };
  S('mark_patch', [0, 0], ['kkkkkkkkkkkkkkkk', '..kkkkkk........', '..kkkkkk........', '..kkkkkk........', '...kkkk.........']);
  S('mark_scar', [0, 0], ['r...', '.r..', '.r..', '..r.', '..r.', '...r']);
  R.marks.patch = { on: { head: [{ s: 'mark_patch', at: [-3, -11], dz: .15, grp: 'head' }] } };
  R.marks.scar = { on: { head: [{ s: 'mark_scar', at: [8, -13], dz: .15, grp: 'head' }] } };

  /* ---------- 1. marine grunt, 3. gunner: the player's rig and wardrobe, nothing new drawn ---------- */
  R.foe('recruit', { name: 'Harbour Recruit', list: 1, rig: 'human', pal: { s: R.SKIN[2], h: R.HAIRC.brown }, look: { hair: 'buzz' }, P: { aw: 3, lw: 5, lw2: 4, th: 9, sn: 9, hip: 19 }, gear: { hat: 'marinecap', coat: 'marinecoat', boots: 'marineslacks', weapon: 'boathook' }, style: 'heavy' });
  R.foe('gunner', { name: 'Powder Gunner', rig: 'human', pal: { s: R.SKIN[3], h: R.HAIRC.rust }, look: { hair: 'pony', mark: 'patch' }, gear: { hat: 'tricorn', coat: 'vest', boots: 'boots', weapon: 'flintlock', trinket: 'necklace' } });

  /* ---------- 2. the huge brawler: the human rig at other proportions + 4 sprites of his own ---------- */
  S('head_brute', [9, 18], [
    '......tttttttttt......',
    '....tttttttttttttt....',
    '...tttttttttttttttt...',
    '..ttttttttttttttttttt.',
    '..ttttttttttttttttttt.',
    '.tttttttttttttttttttt.',
    '.uuuuuuuuuuuuuuuuuuut.',
    '.tttttttttttttttttttts',
    'sstttttttttttttttttttt',
    'sustttttttttttttttttts',
    'sutttttttttttttttttttt',
    '.tttttttttttttttttttt.',
    '.utttttttttttttttttttt',
    '.uttttttttttttttttttts',
    '.uutttttttttttttttttts',
    '..utttttttttttttttttt.',
    '..uuttttttttttttttttt.',
    '...uuuttttttttttttuu..',
    '.....uuuuuuuuuuuuu....']);
  S('bface_', [0, 0], ['kkkkkk.kkkkk', '.kkkk...kkk.', '..wk.....wk.', '............', '......uu....', '.....uuu....', '............', '.kkkkkkkkk..', '.wk.....kw..']);
  S('bface_shout', [0, 0], ['kkkkkk.kkkkk', '.kkkk...kkk.', '..wk.....wk.', '............', '......uu....', '.kkkkkkkkk..', '.kwwwwwwwk..', '.krrrrrrrk..', '.kwwrrrwwk..', '..kkkkkkk...']);
  S('bface_hurt', [0, 0], ['...kk..kk...', '.kkk....kkk.', '.kk......kk.', '...kk..kk...', '......uu....', '.....uuu....', '..kkkkkkk...', '..kwkwkwk...', '..kkkkkkk...']);
  S('torso_brute', [13, 22], [
    '...........ttttt...........',
    '.....ssttttttttttttt.......',
    '...ssttttttttttttttttuu....',
    '..sstttttAAttttttAAtttuuu..',
    '.sstttttttAAttttAAttttttuu.',
    'ssttttttttAAttttAAtttttttuu',
    'sstttttttttAAttAAttttttttuu',
    'stttttuuuuttAAAAttuuuutttuu',
    'sttttttttttuuAAuuttttttttuu',
    '.tttttttttttuAAuttttttttuu.',
    '.ttttttttttttAAttttttttuuu.',
    '..tttttutttttAAtttttutttu..',
    '..tttttttttttAAttttttttuu..',
    '...ttttutttttAAttttuttuu...',
    '...ttttttttttAAtttttttuu...',
    '....tttuttttXYYZtttuttu....',
    '....ttttttttXYYZttttuuu....',
    '....AAAAAAAAAAAAAAAAAAC....',
    '....ABBBBBBBkkkBBBBBBBC....',
    '....ACCCCCCCkwkCCCCCCCC....',
    '....BBBBBBBBBBBBBBBBBBC....',
    '....BBBBBBBBBBBBBBBBBCC....',
    '.....BBBBBBBB.BBBBBBBC.....']);
  var BH = ['...stttt..', '..stttttt.', '.sttttuttt', 'sttttutttu', 'stttuttutu', 'stttttttuu', '.ttttttuu.', '..ttuuuu..', '...uuu....'];
  S('bhand_fist', [2, 4], BH); S('bhand_open', [2, 4], BH);
  S('foot_bigboot', [4, 3], ['.AAAAAA.......', '.ABBBBB.......', '.ABBBBBB......', '.ABBBBBBBBB...', 'ABBBBBBBBBBBB.', 'ABBBBBBBBBBBBB', 'CCCCCCCCCCCCCC']);
  R.foe('bruiser', { name: 'Galley Bruiser', list: 6, rig: 'human', style: 'brawler', gear: { weapon: 'pan' }, pal: { s: R.SKIN[2], h: R.HAIRC.black, A: '#ece6d6', X: '#b8a888', D: '#b9b9c4' },
    P: { hip: 22, torso: 19, shF: [-11, 4], shB: [11, 4], ua: 10, fa: 10, aw: 7, th: 10, sn: 11, lw: 8, lw2: 7, hipF: [-6, 0], hipB: [6, 0], footF: [-10, -3], footB: [11, -3], head: 'head_brute', face: [9, 6], faceV: { '': 'bface_', shout: 'bface_shout', hurt: 'bface_hurt', ko: 'bface_hurt', focus: 'bface_', grin: 'bface_shout', blink: 'bface_' }, torsoS: 'torso_brute', hand: 'bhand', foot: 'foot_bigboot', box: [220, 150, 110, 128], ps: 1.5, rest: { torso: -84 } },
    extra: [{ mats: { A: '#4a3a34' }, on: { head: [{ s: 'toque', at: [1, -15], dz: .5, grp: 'hat' }] }, seg: { thF: { bands: [[1, 'A']] }, thB: { bands: [[1, 'A']] }, snF: { bands: [[1, 'A']] }, snB: { bands: [[1, 'A']] }, faF: { bands: [[.55, 's'], [1, 'A']], w0: 7, w1: 8 }, faB: { bands: [[.55, 's'], [1, 'A']], w0: 7, w1: 8 } } }] });

  /* ---------- 4. the fish-man: human rig, a shark head, a back fin, webbed blue skin ---------- */
  S('head_shark', [11, 21], [
    '..........st..................',
    '.........sstt.................',
    '........ssttt.................',
    '.......sstttttttttt...........',
    '.....ssttttttttttttttt........',
    '....sttttttttttttttttttt......',
    '...sttttttttttttttttttttttt...',
    '..stttttttttttkkkttttttttttt..',
    '..sttttttttttkwwktttttttttttt.',
    '.stttttttttttkwkkttttttttttttt',
    '.sttuttttttttttttttttttttttttt',
    '.sttuttutttttttttttttttwwwwww.',
    '.sttuttuttttttttttwwwwwwwwww..',
    '.stttttuttttttkkkkkkkkkkkkk...',
    '..sttttttttttkwkwkwkwkwkwk....',
    '..uttttttttttkkrrrrrrrrrk.....',
    '...utttttttttkwkwkwkwkwk......',
    '...uuttttttttwkkkkkkkkk.......',
    '....uuuttttwwwwwwwww..........',
    '......uuuuwwwwwww.............',
    '.........uuuuuu...............',
    '..........uuuu................']);
  R.foe('lancer', { name: 'Reef Lancer', list: 7, rig: 'human', pal: { s: ['#a9cbd6', '#6f9fb4', '#4a7590'] },
    P: { hip: 19, torso: 13, shF: [-6, 3], shB: [6, 3], ua: 7, fa: 7, aw: 5, th: 9, sn: 9, lw: 6, lw2: 5, head: 'head_shark', faceV: {}, box: [170, 130, 80, 112], ps: 1.15 },
    gear: { coat: 'vest', boots: 'trousers', weapon: 'trident', trinket: 'necklace' }, style: 'heavy',
    extra: [{ bones: [{ n: 'fin', p: 'torso', at: [-7, -9], len: 0, a: 205, inh: 1, z: 5.5, chain: { n: 3, seg: 3, amp: 6, per: 14, curl: -12 }, L: [{ t: 'chain', w0: 6, w1: 1, bands: [[1, 's']] }] }] }] });

  /* ---------- 5. a four-legged sea beast: its own rig (spine, jaw poses, four IK legs, tail) and its own short animation set ---------- */
  S('hound_body', [4, 8], [
    '.................AA.................',
    '................AAB.................',
    '...............AABB.................',
    '..............AABBBC................',
    '....AAAAAAAAAAABBBBBAAAAAAAA........',
    '..AABBBBBBBBBBBBBBBBBBBBBBBBAAA.....',
    '.ABBBBBBBBBBBBBBBBBBBBBBBBBBBBBAA...',
    'ABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBA..',
    'ABBBBBBBBBBkBBBBBBBkBBBBBBBBBBBBBBA.',
    'ABBBBBBBBBBBkBBBBBBBkBBBBBBBBBBBBBB.',
    'ABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBC.',
    '.BBBBBBBBBDDDDDDDDDDDDDDBBBBBBBBBC..',
    '.CBBBBBDDDDDDDDDDDDDDDDDDDDBBBBBC...',
    '..CCBBDDDDDDDDDDDDDDDDDDDDDDEEBC....',
    '....CCEEEEEEEEEEEEEEEEEEEEEEEC......',
    '......CCCEEEEEEEEEEEEEEECCCC........',
    '.........CCCCCCCCCCCCCCC............']);
  S('hound_head', [3, 8], [
    '....AA................',
    '...AAB.A..............',
    '...ABBAAB.............',
    '..AABBBBBAAAAA........',
    '.ABBBBBBBBBBBBAAA.....',
    'ABBBBBBBkkBBBBBBBAA...',
    'ABBBBBBkXwkBBBBBBBBAA.',
    'ABBBBBBBkkBBBBBBBBBBkA',
    'ABBBBBBBBBBBBBBBBBBBBB',
    'ABBBBBBBBBBDDDDDDDDDD.',
    '.BBBBBBDDkwkwkwkwkwk..',
    '.CBBBDDDDkkkkkkkkkk...',
    '..CCDDDDDDDDDDDDDD....',
    '....EEEEEEEEEEEE......',
    '......EEEEEEE.........']);
  S('hound_bite', [3, 8], [
    '....AA................',
    '...AAB.A..............',
    '...ABBAAB....AAAAA....',
    '..AABBBBBAAAABBBBBAA..',
    '.ABBBBBBBBBBBBBBBBBBA.',
    'ABBBBBBBkkBBBBBBBBBBkA',
    'ABBBBBBkXwkBBBBBBBBBBB',
    'ABBBBBBBkkBBBDDDDDDDD.',
    'ABBBBBBBBBBDkwkwkwkwk.',
    'ABBBBBBBBBDkk.........',
    '.BBBBBBBBDkrrrr.......',
    '.CBBBBBDDkrrrrrr......',
    '..CCBDDDDkwkwkwkwk....',
    '....DDDDDDDDDDDDDDD...',
    '.....EEEEEEEEEEEEE....',
    '.......EEEEEEEE.......']);
  S('hound_paw', [2, 0], ['.BBB...', '.BBBBB.', 'BBBBBkB', 'CCCCCCC']);
  R.rigs.beast = function (spec) {
    var lg = function (n, p, at, z, rest, tip) { var g = 'leg' + n; return [
      { n: 'th' + n, p: p, tip: tip, at: at, len: 8, a: 80, z: z, ik: { child: 'sn' + n, target: 'foot' + n, rest: rest, bend: n[0] === 'R' ? -1 : 1 }, L: [{ t: 'seg', w0: 6, w1: 5, bands: [[1, 'A']], grp: g }] },
      { n: 'sn' + n, p: 'th' + n, tip: 1, len: 8, a: 95, z: z, L: [{ t: 'seg', w0: 5, w1: 3, bands: [[1, 'A']], grp: g }] },
      { n: 'foot' + n, p: 'sn' + n, tip: 1, len: 3, a: 0, z: z + .1, rot: 'none', L: [{ s: 'hound_paw', grp: g }] }]; };
    var bones = [{ n: 'hip', root: 1, at: [-12, -17], len: 0, a: 0, z: 5 },
      { n: 'tail', p: 'hip', at: [-2, -2], len: 0, a: 200, z: 4.5, chain: { n: 6, seg: 3, amp: 18, per: 10, lag: .9, curl: 9 }, L: [{ t: 'chain', w0: 5, w1: 1, bands: [[1, 'A']], end: null }] },
      { n: 'torso', p: 'hip', len: 26, a: 0, z: 6, rot: 'none', L: [{ s: 'hound_body' }] }].concat(
      lg('Rb', 'hip', [5, 3], 4, [-6, -3]), lg('Fb', 'torso', [-1, 4], 4, [22, -3], 1), lg('Rf', 'hip', [1, 4], 7, [-14, -3]), lg('Ff', 'torso', [-5, 5], 7, [14, -3], 1),
      [{ n: 'head', p: 'torso', tip: 1, at: [0, -3], len: 16, a: 10, z: 8, rot: 'none', L: [{ v: { '': 'hound_head', shout: 'hound_bite', hurt: 'hound_bite', ko: 'hound_bite' } }] }]);
    return { bones: bones, box: { w: 170, h: 100, ox: 80, oy: 84 }, anims: 'beast', rest: { root: [0, 0], torso: 0 }, auraR: 26 };
  };
  var B = function (n, d) { R.anim('beast', n, d); };
  B('idle', { loop: 1, keys: [{ d: 4, p: {} }, { d: 4, p: { root: [0, 1], head: 14 } }, { d: 2, p: { root: [0, 1], head: 14 } }, { d: 2, p: {} }] });
  B('attack', { keys: [
    { d: 2, p: { root: [-5, 3], head: 0, footFf: [15, -3], footFb: [23, -3] } },
    { d: 1, p: { root: [-7, 4], head: -8, footFf: [15, -3], footFb: [23, -3], v: { head: 'shout' } } },
    { d: 1, p: { root: [12, -5], head: -5, footFf: [34, -10], footFb: [40, -12], footRf: [-10, -3], footRb: [-2, -3], v: { head: 'shout' }, cast: ['head', 5, '#ffffff', 2] } },
    { d: 2, p: { root: [15, 1], head: 12, footFf: [34, -3], footFb: [40, -3], footRf: [-6, -3], footRb: [2, -3] } },
    { d: 1, p: { root: [8, 1], footFf: [24, -3], footFb: [32, -3], footRf: [-10, -3], footRb: [-2, -3] } },
    { d: 1, p: { root: [3, 0] } }] });
  B('cast', { keys: [{ d: 2, p: { root: [-2, 2], head: 20 } }, { d: 4, p: { root: [0, -2], head: -30, v: { head: 'shout' }, burst: 2, cast: ['head', 7, 0, 4] } }, { d: 1, p: { root: [0, 1] } }] });
  B('hit', { keys: [{ d: 1, p: { root: [-5, -2], head: -20, flash: 1, v: { head: 'hurt' } } }, { d: 2, p: { root: [-7, 1], head: -20, v: { head: 'hurt' } } }, { d: 2, p: { root: [-3, 1] } }] });
  B('victory', { keys: [{ d: 2, p: { root: [0, 2] } }, { d: 6, p: { root: [0, -3], head: -35, v: { head: 'shout' } } }, { d: 4, p: { root: [0, 0] } }] });
  B('defeated', { keys: [{ d: 1, p: { root: [-5, -2], head: -20, flash: 1, v: { head: 'hurt' } } }, { d: 2, p: { root: [-8, 4], head: 10, v: { head: 'hurt' } } }, { d: 9, p: { root: [-9, 9], head: 25, footFf: [22, -3], footFb: [28, -3], footRf: [-18, -3], footRb: [-12, -3], v: { head: 'ko' }, 'tail.amp': 0 } }] });
  R.foe('hound', { name: 'Tide Hound', rig: 'beast', pal: { A: '#5d7f96', D: '#e6dcc4', X: '#ffd34a' } });

  /* ---------- 6. THE BOSS: a human upper body (so every human animation plays on it) on six tentacles; it wears the player's tricorn ---------- */
  var FACE = [
    '.......tttttttttttt.......',
    '.....tttttttttttttttt.....',
    '...tttttttttttttttttttt...',
    '..tttttttttttttttttttttt..',
    '.tttttttttttttttttttttttt.',
    '.tttttttttttttttttttttttt.',
    'tuuuuuuuuuuuuuuuuuuuuuuttt',
    'tkkkkkkkkttttttkkkkkkktttt',
    'tukkkkkkkuttttukkkkkkutttt',
    'tuukXXwkuuttttuukXwkuutttt',
    'ttuukXXkuttttttukXkkuttttt',
    'tttuukkuttttuttttkkutttttt',
    '.tttttttttttuuttttttttttt.',
    '.ttttttttttuuutttttttttts.',
    '.utttttttttttttttttttttts.'];
  S('boss_face', [11, 20], FACE.concat(['..ukkkkkkkkkkkkkkkkkkktt..', '..ukwkwkwkwkwkwkwkwkwkt...', '..uukkkkkkkkkkkkkkkkkk....', '...uuttttttttttttttttu....', '....uuutttttttttttuuu.....', '......uuuuuuuuuuuuu.......']));
  S('boss_roar', [11, 20], FACE.concat(['..ukkkkkkkkkkkkkkkkkkktt..', '..ukwkwkwkwkwkwkwkwkwkt...', '..ukrrrrrrrrrrrrrrrrrk....', '..ukrrrrrrrrrrrrrrrrrk....', '...ukwkwkwkwkwkwkwkwk.....', '....kkkkkkkkkkkkkkkk......']));
  S('boss_torso', [17, 21], [
    '..............ttttttttt..............',
    '..XXXXXX...AAttttttttAAA...XXXXXX....',
    '.XYYYYYYXAAABBtttttttBBBAAXYYYYYYZ...',
    'XYYYYYYYYZBBBBBtttttBBBBBXYYYYYYYYZ..',
    'XYZYZYZYZZBBBBBBtttBBBBBBXYZYZYZYZZ..',
    '.ZAZAZAZABBBBBBBBtBBBBBBBBZAZAZAZAC..',
    '.ABBBBBBBBBBBBBBXXXBBBBBBBBBBBBBBBC..',
    'ABBBBBBBBBBBBBBBXYZBBBBwwBBBBBBBBBBC.',
    'ABBBBBBBBBBBBBBBXYZBBBBwwBBBBBBBBBBC.',
    'ABBBBBBBBBBBBBBBXYZBBBBBBBBBBBBBBBBC.',
    'ABBBBBBBBBBBBBBBXYZBBBBwwBBBBBBBBBBC.',
    '.ABBBBBBBBBBBBBBXYZBBBBwwBBBBBBBBBC..',
    '.ABBBBBBBBBBBBBBXYZBBBBBBBBBBBBBBBC..',
    '..ABBBBBBBBBBBBBXYZBBBBwwBBBBBBBBC...',
    '..ABBBBBBBBBBBBBXYZBBBBwwBBBBBBBBC...',
    '...ABBBBBBBBBBBBXYZBBBBBBBBBBBBBC....',
    '...ABBBBBBBBBBBBXYZBBBBBBBBBBBBBC....',
    '...DDDDDDDDDDDDDDDDDDDDDDDDDDDDEE....',
    '...DEEEEEEEEEEEEkkkkkEEEEEEEEEEEF....',
    '...DEEEEEEEEEEEEkXYZkEEEEEEEEEEEF....',
    '...FFFFFFFFFFFFFkkkkkFFFFFFFFFFFF....',
    '..ABBBBBBBBBBBBBXYZBBBBBBBBBBBBBBC...',
    '..ABBBBBBBBBBBBBXYZBBBBBBBBBBBBBBC...',
    '.ABBBBBBBBBBBBBB...BBBBBBBBBBBBBBBC..',
    '.ABBBBBBBBBBBBB.....BBBBBBBBBBBBBBC..',
    'ABBBBBBBBBBBBB.......BBBBBBBBBBBBBBC.',
    'ABBBBBBBBBBBB.........BBBBBBBBBBBBBC.',
    'ABBBCBBBBCBB...........BBCBBBBCBBBBC.',
    '.BBC.CBBC.CB...........BC.CBBC.CBBC..',
    '.BC...CC...C...........C...CC...CC...']);
  var KH = ['....sttttt...', '...sttttttt..', '..stttttuttt.', '.sttttttuttt.', 'stttttutttutt', 'stttttutttutu', 'stttttttttuuu', '.ttttttttuuu.', '..tttttuuuu..', '...tuuuu.....'];
  S('khand_fist', [2, 5], KH); S('khand_open', [2, 5], KH);
  S('w_anchor', [10, 36], [
    '..........M..........',
    '.........MNO.........',
    '.M.......MNO.......M.',
    'MNO......MNO......MNO',
    'MNO......MNO......MNO',
    'MNNO.....MNO.....MNNO',
    'MNNO.....MNO.....MNNO',
    '.MNNO....MNO....MNNO.',
    '.MNNNO...MNO...MNNNO.',
    '..MNNNOOOMNOOOONNNO..',
    '...MNNNNNNNNNNNNNO...',
    '....OOOOOMNOOOOOO....'].concat(rep('.........MNO.........', 18), ['....XXXXXMNOXXXXX....', '....ZZZZZMNOZZZZZ....'], rep('.........MNO.........', 6), ['........MMNOO........', '.......MN...NO.......', '.......MN...NO.......', '........MNNNO........']), { dir: -90 });
  R.rigs.kraken = function (spec) {
    var ph2 = spec.phase === 2, K = ph2 ? 1.2 : 1, sk = [[1, 's']], cl = [[1, 'A']];
    var tn = function (n, at, a, o) { o = o || {}; return { n: n, p: 'hip', at: at, len: 0, a: a, z: o.z || 4, chain: { n: o.n || 9, seg: Math.round((o.seg || 6) * K), amp: o.amp || 16, per: o.per || 16, lag: .55, ph: o.ph || 0, curl: o.curl || 0 }, L: [{ t: 'chain', w0: o.w || 11, w1: 2, bands: [[1, 's']], grp: n, glow: o.glow }] }; };
    var bones = [{ n: 'hip', root: 1, at: [0, -Math.round(54 * K)], len: 0, a: -90, z: 5 }];
    if (ph2) bones.push(tn('tb1', [-10, -8], -150, { z: 1, curl: 12, ph: 1, amp: 22, glow: spec.glow, w: 9, n: 10 }), tn('tb2', [-4, -10], -118, { z: 1.1, curl: 9, ph: 2.4, amp: 22, glow: spec.glow, w: 9, n: 11 }), tn('tb3', [6, -10], -62, { z: 1.1, curl: -9, ph: 3.3, amp: 22, glow: spec.glow, w: 9, n: 11 }), tn('tb4', [12, -8], -30, { z: 1, curl: -12, ph: .4, amp: 22, glow: spec.glow, w: 9, n: 10 }));
    bones.push(tn('tn1', [-12, 2], 150, { curl: -14, ph: 0, z: 3.5 }), tn('tn2', [-7, 4], 118, { curl: -9, ph: 1.1 }), tn('tn3', [-2, 5], 96, { curl: -5, ph: 2.2, z: 4.2 }), tn('tn4', [3, 5], 80, { curl: 5, ph: 3.3, z: 4.2 }), tn('tn5', [8, 4], 60, { curl: 9, ph: 4.4 }), tn('tn6', [13, 2], 28, { curl: 14, ph: 5.5, z: 3.5 }),
      { n: 'torso', p: 'hip', len: 27, a: -90, z: 6, rot: 'lean', dir: -90, L: [{ s: 'boss_torso' }] },
      { n: 'head', p: 'torso', tip: 1, at: [0, 2], len: 0, a: -90, inh: 1, z: 8, rot: '4', dir: -90, L: [{ v: { '': ph2 ? 'boss_roar' : 'boss_face', shout: 'boss_roar', hurt: 'boss_roar', ko: 'boss_roar', grin: 'boss_roar' } }] },
      { n: 'bd1', p: 'head', at: [-5, -2], len: 0, a: 100, inh: 1, z: 8.2, chain: { n: 4, seg: 3, amp: 14, per: 12, lag: .9, curl: -6 }, L: [{ t: 'chain', w0: 4, w1: 1, bands: [[1, 's']], grp: 'beard' }] },
      { n: 'bd2', p: 'head', at: [1, -1], len: 0, a: 90, inh: 1, z: 8.2, chain: { n: 5, seg: 3, amp: 14, per: 12, lag: .9, ph: 1.5 }, L: [{ t: 'chain', w0: 4, w1: 1, bands: [[1, 's']], grp: 'beard' }] },
      { n: 'bd3', p: 'head', at: [7, -2], len: 0, a: 80, inh: 1, z: 8.2, chain: { n: 4, seg: 3, amp: 14, per: 12, lag: .9, curl: 6, ph: 3 }, L: [{ t: 'chain', w0: 4, w1: 1, bands: [[1, 's']], grp: 'beard' }] },
      { n: 'uaB', p: 'torso', tip: 1, at: [15, 5], len: 15, a: 60, z: 3, L: [{ t: 'seg', w0: 10, bands: cl, grp: 'armB' }] },
      { n: 'faB', p: 'uaB', tip: 1, len: 14, a: -20, z: 3, L: [{ t: 'seg', w0: 10, w1: 9, bands: [[.7, 'A'], [1, 'X']], grp: 'armB' }] },
      { n: 'handB', p: 'faB', tip: 1, len: 2, a: -20, inh: 1, z: 3.2, rot: '8', L: [{ v: { '': 'khand_fist', open: 'khand_open' }, grp: 'armB' }] },
      { n: 'off', p: 'handB', tip: 1, len: 6, a: -90, z: 3.1, rot: 'none' },
      { n: 'uaF', p: 'torso', tip: 1, at: [-15, 5], len: 15, a: 112, z: 10, L: [{ t: 'seg', w0: 10, bands: cl, grp: 'armF' }] },
      { n: 'faF', p: 'uaF', tip: 1, len: 14, a: 35, z: 10, L: [{ t: 'seg', w0: 10, w1: 9, bands: [[.7, 'A'], [1, 'X']], grp: 'armF' }] },
      { n: 'handF', p: 'faF', tip: 1, len: 2, a: 35, inh: 1, z: 11, rot: '8', L: [{ v: { '': 'khand_fist', open: 'khand_open' }, grp: 'armF' }] },
      { n: 'weapon', p: 'handF', tip: 1, len: 36, a: -45, z: 10.5, L: [{ s: 'w_anchor', glow: ph2 ? spec.glow : null }] });
    return { bones: bones, box: { w: 360, h: 280, ox: 170, oy: 250 }, anims: 'human', ps: 2.4 * K, rest: { root: [0, 0], torso: -88, uaF: 112, faF: 35, uaB: 60, faB: -20, weapon: -45, off: -90 }, auraR: 60 };
  };
  var BOSS = { name: 'The Drowned Admiral', rig: 'kraken', pal: { s: ['#b7dccb', '#7fb59f', '#4f8478'], A: '#2f3a4c', D: '#7a4e2c', M: '#8f9bb0', X: '#c9a24a' }, gear: { hat: 'tricorn' }, reach: 40,
    extra: [{ reach: 40, vals: { hairClip: 0 } }] };
  R.foe('kraken', BOSS);
  R.foe('kraken2', Object.assign({}, BOSS, { name: 'The Drowned Admiral, UNBOUND', phase: 2, glow: '#ff3f74', pal: { s: ['#9fd0c8', '#5f9f98', '#356a70'], A: '#2a2433', D: '#7a4e2c', M: '#8f9bb0', X: '#ff3f74' }, gear: { hat: 'crown', aura: 'emberM' } }));
  /* ---------- THE LIST'S FIRST BOSS: Commodore Brasswick, the Bell of the Harbour. The human rig at 2.3x; his bell is a chain of bones. ---------- */
  var BWH = [
    '..........AAAAAAAAAAAAAAAA..........',
    '.......AAABBBBBBBBBBBBBBBBAAA.......',
    '.....AABBBBBBBBBBBBBBBBBBBBBBAA.....',
    '....ABBBBBBBBBBBBBBBBBBBBBBBBBBA....',
    '...ABBBBBBBBBBBBBBMMMBBBBBBBBBBBC...',
    '...ABBBBBBBBBBBBBMNwNOBBBBBBBBBBC...',
    '...ABBBBBBBBBBBBBMNNNOBBBBBBBBBBC...',
    '...XXXXXXXXXXXXXXXOOOXXXXXXXXXXXZ...',
    '...XYYYYYYYYYYYYYYYYYYYYYYYYYYYYZ...',
    '...DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD.',
    '...hhttttttttttttttttttttttttEEEEEE.'], BWH2 = [
    '....................................',
    '....................................',
    '..........hhhhhhhhhhhhhhhh..........',
    '.......hhhiiiiiiiiiiiiiiiihhh.......',
    '.....hhiiiiiiiiiiiiiiiiiiiiiihh.....',
    '....hiiiiiiiiiiiiiiiiiiiiiiiiiij....',
    '...hiiiiiiiitttttttttttttiiiiiiij...',
    '...hiiiittttttttttttttttttttiiiij...',
    '...hiittttttttttttttttttttttttiij...',
    '...hittttttttttttttttttttrtttttij...',
    '...hhtttttttttttttttttttttrttttt....'], BWF = [
    '..hhhtuuuuuuuuuuuuuuuuuuuuuuttt.....',
    '..hhhtjjjjjjjjttttttjjjjjjjjtttt....',
    '..hihtttjjjjjjjttttjjjjjjjtttttt....',
    '..hihttttkwktttttttttkwkttttttts....',
    '.hhihttttkkktttttttttkkkttttttts....',
    '.hiihtttttttttttuuttttttttttttts....',
    '.hiihttttttttttuuuuttttttttttttt....',
    '.hiiihttttttttuuttuutttttttttttt....',
    '.hiiihhhhhhhhhhhhhhhhhhhhhhhhttt....',
    '.hiiiiiiiiiiiiiiiiiiiiiiiiiiihtt....'], BWM = [
    '.hiiiijjjjiiiiikkkkkkiiiijjjjhtt....',
    '..hiiij..jjiiiikrrrrkiiijj..jhts....',
    '..hiiij....jjjjkkkkkkjjjj...jhts....'], BWM2 = [
    '.hiiiijjjjiiikkkkkkkkkkiijjjjhtt....',
    '..hiiij..jjiikwkwkwkwkkijj..jhts....',
    '..hiiij....jjkrrrrrrrrkjj...jhts....'], BWJ = [
    '..hhiij.ttttttttttttttttttt.jhs.....',
    '...hiijtttttttttttttttttttttjh......',
    '...hhijuttttttttttttttttttuujh......',
    '....hhjuuttttttttttttttttuujh.......',
    '.....hhjuuutttttttttttuuuujh........',
    '.......hhjuuuuuuuuuuuuuujhh.........',
    '.........hhhjjjjjjjjjjhhh...........'];
  S('head_bw', [17, 30], BWH.concat(BWF, BWM, BWJ)); S('head_bw_roar', [17, 30], BWH.concat(BWF, BWM2, BWJ)); S('head_bw2', [17, 30], BWH2.concat(BWF, BWM2, BWJ));
  var BW = { name: 'Commodore Brasswick', list: 1, rig: 'human', style: 'heavy', pal: { s: R.SKIN[1], h: '#8a8f9a', A: '#e9edf2', D: '#3b4f7a', M: '#c9953a', X: '#c9953a', e: '#2b2230' }, P: { head: 'head_bw', faceV: {}, hip: 46, torso: 28, shF: [-15, 5], shB: [15, 5], ua: 17, fa: 16, aw: 11, th: 22, sn: 23, lw: 14, lw2: 12, hipF: [-8, 0], hipB: [8, 0], footF: [-16, -3], footB: [18, -3], torsoS: 'boss_torso', hand: 'khand', foot: 'foot_bigboot', box: [360, 280, 170, 250], ps: 2.3, auraR: 50 },
    gear: { weapon: 'bellflail' },
    extra: [{ mats: { A: '#e9edf2', D: '#3b4f7a' }, seg: { uaF: { bands: [[1, 'A']] }, uaB: { bands: [[1, 'A']] }, faF: { bands: [[.7, 'A'], [1, 'X']] }, faB: { bands: [[.7, 'A'], [1, 'X']] }, thF: { bands: [[1, 'D']] }, thB: { bands: [[1, 'D']] }, snF: { bands: [[1, 'D']] }, snB: { bands: [[1, 'D']] } }, rest: { weapon: 80, uaF: 100, faF: 70 } }] };
  R.foe('boss', BW);
  R.foe('boss2', Object.assign({}, BW, { name: 'Brasswick, BELL BROKEN', phase: 2, style: 'brawler', P: Object.assign({}, BW.P, { head: 'head_bw2' }), gear: { weapon: 'clapperflail', aura: 'ember' },
    pal: Object.assign({}, BW.pal, { s: ['#ffd0b0', '#e89878', '#b8604c'], A: '#cfd3da' }), extra: BW.extra.concat([{ rest: { torso: -80, weapon: 60 } }]) }));
  R.FOES = ['recruit', 'gunner', 'lancer', 'bruiser', 'hound', 'boss', 'boss2', 'kraken', 'kraken2'];
})();
