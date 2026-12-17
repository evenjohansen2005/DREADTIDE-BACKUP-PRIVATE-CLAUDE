/* parts.js: the HUMAN rig, the hero's hand-pixelled parts (heads, faces, hair, hands, feet, torsos) and the human animations.
   Letters: s t u skin (light, base, shadow) / h i j hair / A B C, D E F, G H I item cloths / M N O metal / X Y Z the item's RARITY colour /
   k ink, w white, e eye, r mouth red, . empty. Everything faces RIGHT; foes are flipped when drawn. */
(function () {
  'use strict';
  var R = window.RIG, S = R.S;

  /* ================= head (24 x 21, neck pivot [10,20]) ================= */
  S('head_b', [10, 20], [
    '.........tttttttttt.....',
    '......ttttttttttttttt...',
    '....tttttttttttttttttt..',
    '...tttttttttttttttttttt.',
    '..ttttttttttttttttttttt.',
    '..tttttttttttttttttttttt',
    '.ttttttttttttttttttttttt',
    '.ttttttttttttttttttttttt',
    '.tuuuuuuuuuuuuuuuuuuuttt',
    '.ttttttttttttttttttttttt',
    '.tssttttttttttttttttttts',
    '.suusttttttttttttttttsss',
    '.susttttttttttttttttttss',
    '..suttttttttttttttttttts',
    '..utttttttttttttttttttts',
    '...uttttttttttttttttttt.',
    '...uutttttttttttttttts..',
    '....uuttttttttttttttt...',
    '.....uuutttttttttttu....',
    '.......uuuuttttttuu.....',
    '..........uuuuuuu.......']);
  /* faces: key poses made by hand, laid on the head at [9,8]. '' idle, blink, shout, hurt, grin, ko, focus */
  var FACE = {
    '': ['jjjjj....jjjj.', '..............', 'kkkkk....kkkk.', 'wwkwk....wkwk.', 'wwkkk....wkkk.', 'wweek....week.', '.......u......', '......uu......', '...kkkk.......', '..............', '..............'],
    blink: ['jjjjj....jjjj.', '..............', '..............', '..............', 'kkkkk....kkkk.', '.u.u.....u.u..', '.......u......', '......uu......', '...kkkk.......', '..............', '..............'],
    shout: ['jjj.......jjj.', '.jjjj...jjjj..', 'kkkkk....kkkk.', 'wwkwk....wkwk.', 'wweek....week.', '..............', '.......u......', '..kkkkkk......', '..kwwwwk......', '..krrrrk......', '...kkkk.......'],
    hurt: ['...jj....jj...', '.jjj......jjj.', 'kk.......kk...', '..kkk......kk.', 'kk.......kk...', '..............', '.......u......', '...kkkkk......', '...kwwwk......', '...kkkkk......', '..............'],
    grin: ['jjjjj....jjjj.', '..............', '.kkk......kk..', 'k...k....k..k.', '..............', '..............', '.......u......', '.kkkkkkkk.....', '.kwwwwwwk.....', '..kwwwwk......', '...kkkk.......'],
    ko: ['..............', '..............', 'k...k....k..k.', '.k.k......kk..', '..k.......kk..', '.k.k.....k..k.', 'k...k.........', '...kkkk.......', '...krrk.......', '....rr........', '..............'],
    focus: ['jjjjjj..jjjjj.', '..jjjj..jjj...', 'kkkkk....kkkk.', 'wwkwk....wkwk.', 'wweek....week.', '..............', '.......u......', '......uu......', '...kkkkk......', '..............', '..............']
  };
  Object.keys(FACE).forEach(function (k) { S('face_b_' + k, [0, 0], FACE[k]); });
  var FACE_V = {}; Object.keys(FACE).forEach(function (k) { FACE_V[k] = 'face_b_' + k; });
  R.FACE_V = FACE_V;

  /* hair: same neck pivot as the head; the hair box starts 5 left of and 6 above the head box. A hat hides the rows above its `hairClip`. */
  S('hair_spiky', [15, 26], [
    '..........i.......h............',
    '.........hi......hi.....h......',
    '........hii.....hii....hi......',
    '....h...hiii...hiii...hii......',
    '....hi.hiiii..hiiiiihhiii......',
    '....hiihiiiiihiiiiiiiiiii......',
    '...hiiiiiiiiiiiiiiiiiiiiiii....',
    '..hiiiiihhhhiiiiiiiiiiiiiiii...',
    '..hiiihhhhhhhhiiiiiiiiiiiiiii..',
    '.hiiiiihhhhhiiiiiiiiiiiiiiiii..',
    '.hiiiiiiiiiiiiiiiiiiiiiiiiiiij.',
    'hiiiiiiiiiiiiiiiiiiiiiiiiiiiij.',
    'hiiiiiiiiiiiiijiiiiijiiiiijiij.',
    '.iiiiiiiiiiiij.jiiij.jiiij.jjj.',
    '.iiiiiiiiiij....jij...jij...j..',
    'jiiiiiiiij.......j.....j.......',
    '.jiiiiiij......................',
    '.jiiiiij.......................',
    '..jiiij........................',
    '..jjiij........................',
    '...jjj.........................']);

  /* ================= torso (bare), hands, feet ================= */
  S('torso_b', [7, 13], [
    '......tttt.....',
    '..sstttttttt...',
    '.sstttttttttuu.',
    'sstttttttttuttt',
    'ssttttttttuuttt',
    'sttttuuuttutttu',
    '.tttttttuuttuu.',
    '.ttttttttuttu..',
    '..tttttttutu...',
    '..ttuttutttu...',
    '..tttttttttu...',
    '..ttuttutttu...',
    '..tttttttttu...',
    '..ttttttttuu...']);
  S('hand_fist', [1, 3], ['..stttt.', '.stttttt', 'stttttut', 'sttttutu', 'stttutuu', '.tttuuu.', '..uuu...'], { set: { 45: { p: [2, 2], rows: ['...st..', '..sttt.', '.sttttt', 'stttutu', '.ttutuu', '..ttuu.', '...uu..'] } } });
  S('hand_open', [1, 3], ['..stt...', '.sttttt.', 'sttttttt', 'stttttuu', '.ttttu..', '..tuu...']);
  S('foot_bare', [3, 0], ['.ttttt.....', '.ttttttt...', 'ttttttttts.', 'uuuuuuuuuuu']);

  /* ================= the human rig: one function, any proportions ================= */
  var DEF = { hip: 16, torso: 12, shF: [-5, 3], shB: [5, 3], ua: 6, fa: 6, th: 8, sn: 8, aw: 5, lw: 7, lw2: 6, hipF: [-3, 0], hipB: [4, 0], footF: [-8, -3], footB: [9, -3], head: 'head_b', face: [9, 8], torsoS: 'torso_b', hand: 'hand', foot: 'foot_bare', box: [200, 150, 100, 130], rest: { torso: -86, uaF: 112, faF: 35, uaB: 55, faB: -25, weapon: -45, off: -90 } };
  R.rigs.human = function (spec) {
    var P = Object.assign({}, DEF, spec.P || {}), sk = [[1, 's']];
    var bones = [
      { n: 'ground', at: [0, 0], len: 0, a: 0, z: .5, rot: 'none' },
      { n: 'hip', root: 1, at: [0, -P.hip], len: 0, a: -90, z: 5 },
      { n: 'torso', p: 'hip', len: P.torso, a: -90, z: 6, rot: 'lean', dir: -90, L: [{ s: P.torsoS }] },
      { n: 'head', p: 'torso', tip: 1, len: 0, a: -90, inh: 1, z: 8, rot: '4', dir: -90, L: [{ s: P.head }, { v: P.faceV || FACE_V, at: [P.face[0] - R.sprites[P.head].g[0].px, P.face[1] - R.sprites[P.head].g[0].py], grp: 'head' }] },
      { n: 'uaB', p: 'torso', tip: 1, at: P.shB, len: P.ua, a: 75, z: 3, L: [{ t: 'seg', w0: P.aw, bands: sk, grp: 'armB' }] },
      { n: 'faB', p: 'uaB', tip: 1, len: P.fa, a: 35, z: 3, L: [{ t: 'seg', w0: P.aw, bands: sk, grp: 'armB' }] },
      { n: 'handB', p: 'faB', tip: 1, len: 1, a: 35, inh: 1, z: 3.2, rot: '8', L: [{ v: { '': P.hand + '_fist', open: P.hand + '_open' }, grp: 'armB' }] },
      { n: 'off', p: 'handB', tip: 1, len: 6, a: -90, z: 3.1, rot: 'none' },
      { n: 'thB', p: 'hip', at: P.hipB, len: P.th, a: 80, z: 4, ik: { child: 'snB', target: 'footB', rest: P.footB, bend: 1 }, L: [{ t: 'seg', w0: P.lw, bands: sk, grp: 'legB' }] },
      { n: 'snB', p: 'thB', tip: 1, len: P.sn, a: 95, z: 4, L: [{ t: 'seg', w0: P.lw, w1: P.lw2 || P.lw, bands: sk, grp: 'legB' }] },
      { n: 'footB', p: 'snB', tip: 1, len: 3, a: 0, z: 4.1, rot: '8', L: [{ s: P.foot, grp: 'legB' }] },
      { n: 'thF', p: 'hip', at: P.hipF, len: P.th, a: 80, z: 5, ik: { child: 'snF', target: 'footF', rest: P.footF, bend: 1 }, L: [{ t: 'seg', w0: P.lw, bands: sk, grp: 'legF' }] },
      { n: 'snF', p: 'thF', tip: 1, len: P.sn, a: 95, z: 5, L: [{ t: 'seg', w0: P.lw, w1: P.lw2 || P.lw, bands: sk, grp: 'legF' }] },
      { n: 'footF', p: 'snF', tip: 1, len: 3, a: 0, z: 5.1, rot: '8', L: [{ s: P.foot, grp: 'legF' }] },
      { n: 'uaF', p: 'torso', tip: 1, at: P.shF, len: P.ua, a: 110, z: 10, L: [{ t: 'seg', w0: P.aw, bands: sk, grp: 'armF' }] },
      { n: 'faF', p: 'uaF', tip: 1, len: P.fa, a: 60, z: 10, L: [{ t: 'seg', w0: P.aw, bands: sk, grp: 'armF' }] },
      { n: 'handF', p: 'faF', tip: 1, len: 1, a: 60, inh: 1, z: 11, rot: '8', L: [{ v: { '': P.hand + '_fist', open: P.hand + '_open' }, grp: 'armF' }] },
      { n: 'weapon', p: 'handF', tip: 1, len: 22, a: -67.5, z: 10.5 }
    ];
    var base = [];
    if (spec.look) { var lk = spec.look; if (lk.hair && R.hairs[lk.hair]) base.push(R.hairs[lk.hair]); if (lk.mark && R.marks[lk.mark]) base.push(R.marks[lk.mark]); }
    return { bones: bones, box: { w: P.box[0], h: P.box[1], ox: P.box[2], oy: P.box[3] }, base: base, anims: 'human', ps: P.ps || 1, rest: Object.assign({ root: [0, 0], footF: P.footF.map(function (v) { return v / (P.ps || 1); }), footB: P.footB.map(function (v) { return v / (P.ps || 1); }) }, P.rest), auraR: P.auraR };
  };
  R.hairs = {
    spiky: { on: { head: [{ s: 'hair_spiky', grp: 'head', clipKey: 'hairClip', clipOff: 6, dz: .2 }] } }
  };
  R.marks = {};
  R.SKIN = [['#ffe6cc', '#f6c9a0', '#dba07c'], ['#ffdcbc', '#f0b890', '#d48f6e'], ['#f2c090', '#d99a6c', '#b87650'], ['#c98c5e', '#a86a44', '#845034'], ['#9a6644', '#7a4a30', '#5c3626'], ['#b4d8e0', '#8fb8c8', '#6890a8']];
  R.HAIRC = { black: '#2b2230', brown: '#6a4028', sand: '#d8b070', rust: '#c8562a', teal: '#1f7a80', snow: '#e8e4dc' };

  /* ================= animations (10 frames a second). Angles are WORLD angles: 0 right, 90 down, -90 up. Feet are ankle targets from the ground point. ================= */
  var A = function (n, d) { R.anim('human', n, d); };
  A('idle', { loop: 1, keys: [
    { d: 4, p: {} },
    { d: 1, p: { root: [0, 1] } },
    { d: 3, p: { root: [0, 1], uaF: 115, faF: 39, uaB: 58, faB: -21 } },
    { d: 1, p: { root: [0, 1], uaF: 115, faF: 39, uaB: 58, faB: -21, v: { head: 'blink' } } },
    { d: 2, p: { root: [0, 1], uaF: 115, faF: 39, uaB: 58, faB: -21 } },
    { d: 1, p: { uaF: 115, faF: 39 } }] });
  A('attack', { keys: [
    { d: 1, p: { root: [-2, 1], torso: -92, uaF: 160, faF: 240, weapon: 225, v: { head: 'focus' } } },
    { d: 2, p: { root: [-4, 3], torso: -100, uaF: 200, faF: 285, weapon: 202.5, uaB: 30, faB: 0, footF: [-8, -3], v: { head: 'focus' } } },
    { d: 1, smear: {}, p: { root: [7, 3], torso: -66, uaF: 385, faF: 370, weapon: 405, uaB: 140, faB: 160, footB: [13, -3], footF: [-8, -3], len: { faF: 2 }, v: { head: 'shout' } } },
    { d: 2, p: { root: [7, 4], torso: -64, uaF: 30, faF: 15, weapon: 67.5, uaB: 140, faB: 160, footB: [13, -3], footF: [-8, -3], v: { head: 'shout' } } },
    { d: 1, p: { root: [4, 3], torso: -76, uaF: 70, faF: 20, weapon: 22.5, uaB: 100, faB: 90, footB: [10, -3], footF: [-7, -3] } },
    { d: 1, p: { root: [1, 1], torso: -84, uaF: 100, faF: 20, weapon: -22.5, footB: [8, -3] } }] });
  A('cast', { keys: [
    { d: 2, p: { root: [-2, 3], torso: -80, uaB: 120, faB: 200, uaF: 130, faF: 90, weapon: 0, v: { head: 'focus' }, cast: ['handB', 1] } },
    { d: 1, p: { root: [-2, 4], torso: -76, uaB: 130, faB: 210, uaF: 130, faF: 90, weapon: 0, v: { head: 'focus' }, cast: ['handB', 3] } },
    { d: 1, p: { root: [3, 0], torso: -78, uaB: -5, faB: -10, uaF: 150, faF: 160, weapon: 112.5, footB: [10, -3], len: { faB: 2 }, v: { head: 'shout', handB: 'open' }, cast: ['handB', 9, 0, 4], burst: 2 } },
    { d: 3, p: { root: [3, 1], torso: -80, uaB: 0, faB: -5, uaF: 150, faF: 160, weapon: 112.5, footB: [10, -3], v: { head: 'shout', handB: 'open' }, cast: ['handB', 6, 0, 4], burst: 1 } },
    { d: 1, p: { root: [1, 1], torso: -86, uaB: 40, faB: 0, footB: [8, -3] } }] });
  A('hit', { keys: [
    { d: 1, p: { root: [-4, 0], torso: -112, uaF: 150, faF: 175, uaB: 160, faB: 190, weapon: -112.5, footF: [-9, -3], flash: 1, sq: { head: [1, -1] }, v: { head: 'hurt' } } },
    { d: 2, p: { root: [-6, 1], torso: -110, uaF: 150, faF: 175, uaB: 160, faB: 190, weapon: -112.5, footF: [-9, -3], v: { head: 'hurt' } } },
    { d: 2, p: { root: [-4, 2], torso: -98, uaF: 125, faF: 80, weapon: -67.5, footF: [-8, -3], v: { head: 'hurt' } } },
    { d: 1, p: { root: [-1, 1], torso: -90 } }] });
  A('victory', { keys: [
    { d: 2, p: { root: [0, 4], torso: -82, uaF: 100, faF: 40, weapon: 0, uaB: 90, faB: 60, v: { head: 'grin' } } },
    { d: 2, p: { root: [0, -8], torso: -92, uaF: 285, faF: 275, weapon: -90, uaB: 150, faB: 170, footF: [-5, -10], footB: [5, -12], sq: { torso: [0, 1] }, v: { head: 'grin' } } },
    { d: 1, p: { root: [0, -4], torso: -90, uaF: 285, faF: 275, weapon: -90, uaB: 130, faB: 150, footF: [-5, -5], footB: [6, -6], v: { head: 'grin' } } },
    { d: 1, p: { root: [0, 4], torso: -90, uaF: 290, faF: 270, weapon: -90, uaB: 60, faB: 120, sq: { torso: [1, -1], head: [1, -1] }, v: { head: 'grin' } } },
    { d: 6, p: { root: [0, 0], torso: -92, uaF: 290, faF: 270, weapon: -90, uaB: 50, faB: 140, v: { head: 'grin' } } },
    { d: 1, p: { root: [0, 1], torso: -92, uaF: 290, faF: 270, weapon: -90, uaB: 50, faB: 140, v: { head: 'blink' } } },
    { d: 4, p: { root: [0, 1], torso: -92, uaF: 290, faF: 270, weapon: -90, uaB: 50, faB: 140, v: { head: 'grin' } } }] });
  A('defeated', { keys: [
    { d: 1, p: { root: [-4, 0], torso: -112, uaF: 150, faF: 175, uaB: 160, faB: 190, weapon: -112.5, footF: [-9, -3], flash: 1, v: { head: 'hurt' } } },
    { d: 2, p: { root: [-8, -5], torso: -135, uaF: 200, faF: 230, uaB: 190, faB: 220, weapon: -157.5, footF: [-6, -9], footB: [4, -12], v: { head: 'hurt' } } },
    { d: 1, p: { root: [-13, 11], torso: -180, uaF: 150, faF: 170, uaB: 200, faB: 230, weapon: -180, footF: [0, -5], footB: [5, -9], sq: { torso: [0, -1] }, v: { head: 'ko' } } },
    { d: 1, p: { root: [-14, 10], torso: -180, uaF: 160, faF: 190, uaB: 200, faB: 240, weapon: -180, footF: [1, -4], footB: [4, -5], v: { head: 'ko' } } },
    { d: 8, p: { root: [-14, 12], torso: -180, uaF: 165, faF: 195, uaB: 200, faB: 250, weapon: -180, footF: [2, -3], footB: [5, -3], v: { head: 'ko' } } }] });
  A('shoot', { keys: [
    { d: 2, p: { root: [-1, 1], torso: -90, uaF: 20, faF: 0, weapon: 0, uaB: 30, faB: 0, v: { head: 'focus' } } },
    { d: 1, p: { root: [-3, 1], torso: -98, uaF: 5, faF: -20, weapon: -22.5, uaB: 30, faB: -10, v: { head: 'shout' }, cast: ['weapon', 6, '#ffe9a0', 2] } },
    { d: 1, p: { root: [-3, 1], torso: -96, uaF: 10, faF: -12, weapon: -22.5, uaB: 30, faB: -5, v: { head: 'shout' }, cast: ['weapon', 3, '#ffe9a0', 3] } },
    { d: 2, p: { root: [-1, 1], torso: -90, uaF: 20, faF: 0, weapon: 0, uaB: 30, faB: 0, v: { head: 'focus' } } },
    { d: 1, p: { root: [0, 1], uaF: 60, faF: 20, weapon: -22.5 } }] });
  /* ---- stances (the fighting style): a rest pose + which animations play. Gear and body do not care. ---- */
  A('idle_bounce', { loop: 1, keys: [
    { d: 2, p: {} }, { d: 1, p: { root: [0, -2], footF: [-5, -4], footB: [6, -4] } }, { d: 2, p: { root: [0, -1] } }, { d: 1, p: { root: [0, 1], sq: { torso: [0, -1] } } },
    { d: 2, p: { uaF: 55, faF: -55 } }, { d: 1, p: { root: [0, -2], footF: [-5, -4], footB: [6, -4], v: { head: 'blink' } } }, { d: 2, p: { root: [0, -1] } }, { d: 1, p: { root: [0, 1], sq: { torso: [0, -1] } } }] });
  A('punch', { keys: [
    { d: 2, p: { root: [-3, 2], torso: -96, uaF: 150, faF: 20, uaB: 30, faB: -40, footF: [-8, -3], v: { head: 'focus' } } },
    { d: 1, smear: { bone: 'faF', from: .2 }, p: { root: [7, 2], torso: -70, uaF: 5, faF: 0, uaB: 150, faB: 60, footB: [13, -3], footF: [-8, -3], len: { faF: 3, uaF: 1 }, v: { head: 'shout' }, cast: ['handF', 4, '#ffffff', 2] } },
    { d: 2, p: { root: [7, 3], torso: -68, uaF: 5, faF: 0, uaB: 150, faB: 60, footB: [13, -3], footF: [-8, -3], v: { head: 'shout' } } },
    { d: 1, smear: { bone: 'faB', from: .2 }, p: { root: [8, 2], torso: -78, uaB: -10, faB: -15, uaF: 150, faF: 60, footB: [13, -3], footF: [-6, -3], len: { faB: 3 }, v: { head: 'shout' }, cast: ['handB', 4, '#ffffff', 2] } },
    { d: 2, p: { root: [8, 3], torso: -78, uaB: -10, faB: -15, uaF: 150, faF: 60, footB: [13, -3], footF: [-6, -3], v: { head: 'shout' } } },
    { d: 1, p: { root: [3, 1], footB: [9, -3] } }] });
  A('smash', { keys: [
    { d: 1, p: { root: [-2, 2], torso: -92, uaF: 200, faF: 250, weapon: 247.5, v: { head: 'focus' } } },
    { d: 3, p: { root: [-3, 0], torso: -100, uaF: 255, faF: 280, weapon: 247.5, uaB: 240, faB: 270, sq: { torso: [0, 1] }, v: { head: 'focus' } } },
    { d: 1, smear: {}, p: { root: [6, 6], torso: -58, uaF: 400, faF: 410, weapon: 427.5, uaB: 60, faB: 40, footB: [14, -3], footF: [-9, -3], len: { faF: 2 }, sq: { torso: [1, -1] }, v: { head: 'shout' }, cast: ['weapon', 7, '#ffffff', 0] } },
    { d: 3, p: { root: [6, 6], torso: -58, uaF: 40, faF: 50, weapon: 67.5, uaB: 60, faB: 40, footB: [14, -3], footF: [-9, -3], v: { head: 'shout' } } },
    { d: 2, p: { root: [3, 3], torso: -74, uaF: 80, faF: 40, weapon: 22.5, footB: [11, -3] } }] });
  R.stances.blade = { label: 'Blade' };
  R.stances.brawler = { label: 'Brawler', rest: { uaF: 60, faF: -50, uaB: 45, faB: -60, weapon: 22.5, footF: [-5, -3], footB: [6, -3] }, anim: { idle: 'idle_bounce', attack: 'punch' } };
  R.stances.heavy = { label: 'Heavy', rest: { root: [0, 3], torso: -78, footF: [-10, -3], footB: [11, -3], uaF: 130, faF: 60, weapon: -22.5, uaB: 70, faB: 10 }, anim: { attack: 'smash' } };

  /* ---- races: the BODY. Proportions, skin, one feature that always draws over the hat. ---- */
  S('race_fin', [0, 0], ['..s..', '.st..', 'sttu.', 'sttuu', '.stu.', '..u..']);
  S('race_ears', [0, 0], ['.hh..............hh...', 'hiih............hiih..', 'hirih..........hirih..', 'hirrih........hirrih..', 'hiiiih........hiiiih..']);
  R.races.human = { label: 'Human' };
  R.races.seaborn = { label: 'Sea-born', pal: { s: ['#b8e0d8', '#7fbfb8', '#4f8f98'] }, base: [{ on: { head: [{ s: 'race_fin', at: [-11, -13], dz: .7, grp: 'head' }] }, bones: [{ n: 'backfin', p: 'torso', at: [-6, -8], len: 0, a: 205, inh: 1, z: 5.5, chain: { n: 3, seg: 3, amp: 6, per: 14, curl: -12 }, L: [{ t: 'chain', w0: 6, w1: 1, bands: [[1, 's']] }] }] }] };
  R.races.giant = { label: 'Giant-blooded', P: { hip: 22, torso: 15, th: 10, sn: 11, ua: 8, fa: 8, aw: 5, lw: 7, lw2: 6, shF: [-6, 3], shB: [6, 3], hipF: [-4, 0], hipB: [4, 0], footF: [-8, -3], footB: [9, -3] } };
  R.races.beast = { label: 'Beast-born', base: [{ on: { head: [{ s: 'race_ears', at: [-9, -26], dz: .7, grp: 'ears' }] }, bones: [{ n: 'btail', p: 'hip', at: [-4, -1], len: 0, a: 150, z: 4.6, chain: { n: 6, seg: 3, amp: 18, per: 12, lag: .7, curl: -16 }, L: [{ t: 'chain', w0: 4, w1: 2, bands: [[.8, 'h'], [1, 'w']] }] }] }] };
  R.ANIMS = ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated'];
})();
