/* data.js: THE CONTENT. Gear items, auras, body types, enemies and the boss. Everything is authored on the reference mannequin (head 17x15x15,
   chest 13x11x8, hand 5; see rig.js BP) and is re-fitted to any body by the rig, so one hat fits the hero, the chibi, the brawler and the boss.
   A part: { b: bone, s: [maker, ...sizes], at: [x,y,z], rot: [x,y,z], m: material, mir: also on the other side, g: group (no inner line inside a group) }.
   Makers: ell (ball/box), lathe (turned profile), tube (swept path), prism (flat outline with thickness). Weapons: x runs along the blade from the grip. */
(function () {
  'use strict';
  var R = window.R3D, I = R.ITEMS;
  function cone(r, h, n) { return ['lathe', [[r, 0], [r * .62, h * .5], [0, h]], { nu: n || 6 }]; }
  R.RAR = [{ n: 'Common', c: '#9aa3ad' }, { n: 'Uncommon', c: '#4cc35a' }, { n: 'Rare', c: '#3d8bff' }, { n: 'Epic', c: '#a855f7' }, { n: 'Legendary', c: '#ffc531' }, { n: 'Mythical', c: '#ff3d7f' }];

  // ---------------------------------------------------------------- hand-made stamps (emblems and details placed on the model after the 3D pass)
  var S = R.STAMPS;
  S.skull = ['.WWWWW.', 'WWWWWWW', 'WKKWKKW', 'WKKWKKW', 'WWWKWWW', '.WWWWW.', '.WKWKW.'];
  S.skullS = ['.WWW.', 'WKWKW', 'WWWWW', '.WKW.'];
  S.anchor = ['..S..', '.SSS.', '..S..', 'S.S.S', 'SSSSS', '.SSS.'];
  S.buttons = ['G', '.', '.', 'G', '.', '.', 'G'];
  S.gemR = ['.P.', 'PWR', '.r.']; S.gemB = ['.C.', 'CWB', '.b.'];
  S.buckle = ['GGGG', 'GKKG', 'GGGG'];
  S.medal = ['.R.', '.R.', 'GGG', 'GYG', 'GGG'];
  S.scar = ['M..', '.M.', '.M.', '..M'];
  S.sEye = ['KKK.....', 'KKKKKK..', '.KYYYKKK', '.KYKKYYK', '.KYKKWYK', '..KYYYK.', '...KKK..'];
  S.sEyeMad = ['KK....', 'KRKKK.', 'KRRWRK', 'KRWKRK', '.KKKK.'];
  S.teeth = ['KKKKKKKKKKKKKKKKKKK', 'TTKTTKTTKTTKTTKTTKT', 'TTKTTKTTKTTKTTKTTKT', '.T..T..TT.T..TT..T.', '.......T......T....'];
  S.teethLow = ['..T.....T.....T..', '.TT..T..TT.T..TT.', 'TTKTTKTTKTTKTTKTT'];
  S.gill = ['K', 'K', 'K']; S.stripe3 = ['RRRRRRRRR', '.........', '.........', 'RRRRRRRRR', '.........', '.........', 'RRRRRRRRR'];
  S.star = ['..Y..', '.YYY.', 'YYWYY', '.YYY.', '.Y.Y.'];
  S.bolt1 = ['...o.', '..o..', '.ooo.', '..o..', '.o...', 'o....']; S.bolt2 = ['o....', '.o...', '.oo..', '..o..', '..oo.', '...o.', '...o.']; S.bolt3 = ['..o', '.oo', 'oo.', '.o.', '.oo', '..o', '.o.', 'o..'];

  S.hook = ['.S.', '.S.', '.S.', 'S.S', 'SSS']; S.grate = ['K.K.K', 'K.K.K', 'K.K.K', 'K.K.K', 'K.K.K']; S.oEye = ['YYY', 'YKY', 'YKY']; S.oEyeShut = ['...', 'KKK', '...'];
  S.patch = ['BBBGG', 'BWBGG', 'BBBRR', 'eeeRR', 'eKeRR']; S.buttons2 = ['G.G', '...', '...', 'G.G', '...', '...', 'G.G']; S.rEye = ['R']; S.crest1 = ['.W..W.', 'WWWWWW']; S.crest2 = ['W..W..', 'WWWWWW'];
  ['octo:#c2408a', 'coral:#ff7a90', 'copper:#c8703a'].forEach(function (m) { m = m.split(':'); R.mat(m[0], m[1]); });
  R.mat('cloud', { ramp: ['#4a5478', '#8a96b8', '#c8d2e8', '#f4f8ff'] }); R.mat('wave', { base: '#bff6ff', flat: true, glow: '#2a9ad8' }); R.mat('canvas', { ramp: ['#5a4640', '#a08868', '#d8c8a0', '#f6ecd0'] });

  // ---------------------------------------------------------------- AURAS (the fruit's element: a pixel flame grown from the silhouette; bolts and motes are stamps)
  R.AURAS = {
    emberwake: { name: 'Emberwake', rar: 1, r: 4.4, cols: ['#fff6b0', '#ffa62a', '#e0481c'], motes: 5, w: 40, h: 54 },
    rimeveil: { name: 'Rimeveil', rar: 2, r: 4.8, cols: ['#f2fff8', '#a8e8d0', '#7a9ab8'], motes: 7, w: 48, h: 52 },
    gloomtide: { name: 'Gloomtide', rar: 3, r: 6.4, cols: ['#0c0a1c', '#16122c', '#2ad0c0'] },
    stormlash: { name: 'Stormlash', rar: 4, r: 6.2, cols: ['#fff68a', '#e8c81c', '#1a1326'], bolt: ['bolt1', 'bolt2', 'bolt3'], bolts: 4, boltPal: { o: '#fff68a' }, h: 58 },
    kindlewing: { name: 'Kindlewing', rar: 5, r: 10.5, cols: ['#f2fffa', '#5af0d8', '#12a0a8'], motes: 12, w: 62, h: 70 }
  };

  // ---------------------------------------------------------------- HATS (names from the design list, section 5.1)
  I.bandana = { slot: 'hat', rar: 0, name: 'Tar-Stained Bandana', parts: [
    { b: 'head', s: ['lathe', [[9.5, 0], [10, 1.8], [9.6, 3.6]], { sz: .93, nu: 14 }], at: [0, 9.6, -.6], m: 'red' }, { b: 'head', s: ['ell', 3.2, 3, 3], at: [-5.5, 10.6, -8.6], m: 'red' },
    { b: 'head', s: cone(1.7, 7), at: [-6, 10.2, -9], rot: [-140, 0, 20], m: 'red' }, { b: 'head', s: cone(1.5, 6), at: [-4.6, 10, -9.2], rot: [-165, 0, -10], m: 'red' }] };
  I.kepi = { slot: 'hat', rar: 1, name: 'Harbour Guard Kepi', hideHair: 'top', parts: [
    { b: 'head', s: ['lathe', [[9.5, 0], [9, 5.6], [0, 6.2]], { sz: .93, nu: 14 }], at: [0, 11.2, -.5], m: 'marine', g: 'cap' }, { b: 'head', s: ['lathe', [[9.7, 0], [9.7, 1.6]], { sz: .93, nu: 14 }], at: [0, 11, -.5], m: 'gold' },
    { b: 'head', s: ['ell', 13, 1.5, 7.4, { e: .8 }], at: [0, 11, 7.6], rot: [14, 0, 0], m: 'black' }, { b: 'head', stamp: 'anchor', at: [0, 14.6, 8.6], nrm: [0, 0, 1], pal: { S: '#fff08a' }, bias: 3 }] };
  I.tricorn = { slot: 'hat', rar: 2, name: 'Gull-Feather Tricorn', hideHair: 'top', parts: [
    { b: 'head', s: ['lathe', [[0, 0], [13, 0], [13.6, 1.3], [0, 1.6]], { sz: .86, nu: 14 }], at: [0, 12, -.3], m: 'leather', g: 'hat' }, { b: 'head', s: ['ell', 13.4, 7.4, 12.4, { e: .8 }], at: [0, 15, -.3], m: 'leather', g: 'hat' },
    { b: 'head', s: ['ell', 3.4, 5.6, 17, { e: .8 }], at: [9.4, 14.4, -2], rot: [0, 12, -24], m: 'brown', mir: 1 }, { b: 'head', s: ['ell', 12, 5, 3, { e: .8 }], at: [0, 14.4, -9.6], rot: [-20, 0, 0], m: 'brown' },
    { b: 'head', stamp: 'skullS', at: [0, 15.4, 6.4], nrm: [0, 0, 1] }, { b: 'plume', s: ['ell', 5.4, 19, 2.6, { tp: .6 }], at: [0, -9, 0], m: 'white' }, { b: 'plume', s: ['ell', 1.2, 17, 1.6], at: [0, -8, 1.2], m: 'cloud' }] };
  I.bellcrown = { slot: 'hat', rar: 3, name: "Bell-Ringer's Crown", hideHair: 'top', parts: [
    { b: 'head', s: ['lathe', [[10.8, 0], [10, 1.6], [8.8, 4.4], [8, 8.4], [5.6, 11.4], [2.2, 12.6], [0, 12.8]], { sz: .95, nu: 14 }], at: [0, 11.6, -.5], m: 'gold', g: 'bell' }, { b: 'head', s: ['lathe', [[11.2, 0], [11.2, 1.5]], { sz: .95, nu: 14 }], at: [0, 11.2, -.5], m: 'copper' },
    { b: 'head', s: ['ell', 3.4, 3, 3.4], at: [0, 25, -.5], m: 'copper' }, { b: 'hair1', s: ['tube', [[0, 0, 0, .9], [0, -8, 0, .9]], { nu: 4 }], m: 'iron' }, { b: 'hair1', s: ['ell', 4.6, 4.6, 4.6], at: [0, -9.6, 0], m: 'iron' }] };
  I.stormhat = { slot: 'hat', rar: 4, name: "Stormcaller's Cocked Hat", hideHair: 'top', parts: [
    { b: 'head', s: ['prism', [[-16, 0], [-14, 5], [-8, 9.5], [0, 12], [8, 9.5], [14, 5], [16, 0], [8, 1.6], [0, 2.6], [-8, 1.6]], 8], at: [0, 11.4, -.4], m: 'black' },
    { b: 'head', s: ['prism', [[-16, 0], [-8, 1.6], [0, 2.6], [8, 1.6], [16, 0], [8, -.4], [0, .6], [-8, -.4]], 9], at: [0, 11.2, -.4], m: 'gold' }, { b: 'head', s: ['ell', 17.6, 5, 16.4, { nu: 14 }], at: [0, 12, -.4], m: 'black' },
    { b: 'head', s: ['ell', 12, 6, 8], at: [-1, 31, -1], m: 'cloud', g: 'cl' }, { b: 'head', s: ['ell', 8, 5.4, 7], at: [5.4, 30, 0], m: 'cloud', g: 'cl' }, { b: 'head', s: ['ell', 7, 5, 7], at: [-6.6, 30, 0], m: 'cloud', g: 'cl' }, { b: 'head', s: ['ell', 7, 5, 6], at: [1, 34, -1], m: 'cloud', g: 'cl' },
    { b: 'head', emit: { col: '#9be0ff', d: [-.4, 1.5], n: 2, len: 5, tall: 1, over: 1 }, at: [-5, 27.4, 0] }, { b: 'head', emit: { col: '#9be0ff', d: [-.4, 1.5], n: 2, len: 5, tall: 1, over: 1 }, at: [0, 27.4, 1], ph: 2 }, { b: 'head', emit: { col: '#9be0ff', d: [-.4, 1.5], n: 2, len: 5, tall: 1, over: 1 }, at: [5, 27.4, 0], ph: 1 }, { b: 'head', spark: '#fff68a', at: [3, 27, 2] }] };
  I.kraken = { slot: 'hat', rar: 5, name: "The Kraken's Regard", hideHair: 'top', parts: [
    { b: 'head', s: ['ell', 18.4, 9, 17, { nu: 14 }], at: [0, 12.6, -.6], m: 'octo', g: 'ok' }, { b: 'head', s: ['ell', 13, 12, 13], at: [0, 20, -2.4], rot: [-14, 0, 0], m: 'octo', g: 'ok' },
    { b: 'head', stamp: 'oEye', blink: 'oEyeShut', at: [-3.4, 16.4, 5.6], nrm: [0, 0, 1], bias: 4 }, { b: 'head', stamp: 'oEye', blink: 'oEyeShut', at: [3.4, 16.4, 5.6], nrm: [0, 0, 1], bias: 4 },
    { b: 'head', s: ['tube', [[8, 12, 2, 2.2], [11.6, 8, 3, 2], [12.6, 3, 4, 1.6], [10.6, -.6, 5.4, 1.1], [8, .4, 6.4, .5]], { nu: 6 }], m: 'octo', mir: 1 }, { b: 'head', s: ['tube', [[8.4, 12, -4, 2.2], [13, 10, -6, 2], [16.6, 12.6, -7, 1.4], [17.6, 16.6, -7, .5]], { nu: 6 }], m: 'octo', mir: 1 },
    { b: 'head', s: ['tube', [[4, 11, -8, 2.2], [5, 5, -10, 1.8], [3, 0, -10.6, 1.2], [5.4, -3, -10, .5]], { nu: 6 }], m: 'octo', mir: 1 }, { b: 'plume', s: ['tube', [[0, 2, 0, 2.2], [0, -5, 0, 1.9], [1, -11, 0, 1.3], [3.6, -14, 0, .5]], { nu: 6 }], m: 'octo' }, { b: 'head', spark: '#ff3d7f', at: [0, 27, -3] }] };

  // ---------------------------------------------------------------- COATS (paint = recolour the body part: tight cloth always fits; parts = the silhouette)
  I.vest = { slot: 'coat', rar: 0, name: 'Sailcloth Vest', parts: [{ b: 'chest', s: ['ell', 7.6, 13.4, 9.6, { e: .66, tp: .3 }], at: [3.9, 5.3, 0], m: 'canvas', mir: 1 }, { b: 'hips', s: ['lathe', [[6.4, 0], [6.8, 1.1], [6.4, 2.2]], { sz: .72 }], at: [0, 2.8, 0], m: 'sand' }] };
  I.peacoat = { slot: 'coat', rar: 1, name: "Dockmaster's Peacoat", paint: { chest: 'navy', armR: 'navy', armL: 'navy', foreR: 'navy', foreL: 'navy' }, parts: [
    { b: 'chest', s: ['prism', [[0, 0], [4.6, 3.4], [5.4, 0], [3, -5.4], [.6, -4]], 1.2], at: [.8, 9.6, 4.4], rot: [-8, 0, 0], m: 'marine', mir: 1 }, { b: 'chest', stamp: 'buttons2', at: [0, 4.6, 4.4], nrm: [0, 0, 1], bias: 1.4 },
    { b: 'tailB', s: ['ell', 12.4, 6, 3, { e: .7 }], at: [0, -1.6, 0], m: 'navy' }, { b: 'tailR', s: ['ell', 5.4, 6, 7, { e: .7 }], at: [0, -1.6, 1.6], m: 'navy', mir: 1 }] };
  I.longcoat = { slot: 'coat', rar: 2, name: "Privateer's Long Coat", paint: { chest: 'crimson', armR: 'crimson', armL: 'crimson', foreR: 'crimson', foreL: 'crimson' }, parts: [
    { b: 'chest', s: ['lathe', [[5.8, 0], [9.6, 4.6], [9.2, 5.2]], { sz: .84 }], at: [0, 9.2, -.6], m: 'crimson', fitAs: 'head' }, { b: 'chest', s: ['ell', 1.4, 11, 1.2], at: [1.6, 5, 4.5], m: 'gold', mir: 1 }, { b: 'foreR', s: ['ell', 6.2, 3.4, 6.2, { e: .7 }], at: [0, -5.2, 0], m: 'cream', mir: 1 },
    { b: 'tailB', s: ['ell', 13, 15, 2.8, { e: .7, tp: -.4 }], at: [0, -6.4, 0], m: 'crimson' }, { b: 'tailR', s: ['ell', 5.4, 15, 7, { e: .7, tp: -.4 }], at: [.4, -6.4, 1.4], m: 'crimson', mir: 1 }] };
  I.coralplate = { slot: 'coat', rar: 3, name: 'Coral-Grown Plate', paint: { chest: 'steel', armR: 'iron', armL: 'iron' }, parts: [
    { b: 'chest', s: ['ell', 8, 5.4, 9, { e: .8 }], at: [8.4, 10.2, 0], m: 'steel' }, { b: 'chest', s: ['prism', [[-5, 0], [0, -3], [5, 0], [3, 4], [-3, 4]], 1.6], at: [0, 5, 4.6], m: 'iron' }, { b: 'chest', s: ['ell', 9.6, 7, 10, { e: .8 }], at: [-8.6, 10.6, 0], m: 'coral', g: 'co' },
    { b: 'chest', s: ['tube', [[-8.6, 12, 0, 2.2], [-10.6, 17, 0, 1.9], [-9.6, 22, 1, 1.4], [-11.6, 26, 1, .9]], { nu: 5 }], m: 'coral', g: 'co' }, { b: 'chest', s: ['tube', [[-10.2, 17, 0, 1.6], [-14, 19.6, -1, 1.3], [-15, 23.6, -1, .8]], { nu: 5 }], m: 'coral', g: 'co' }, { b: 'chest', s: ['tube', [[-9.4, 14, -1, 1.6], [-6, 18.6, -3, 1.3], [-6.4, 22.6, -3, .8]], { nu: 5 }], m: 'coral', g: 'co' },
    { b: 'chest', spark: '#ffd0e0', at: [-11.6, 27, 1] }, { b: 'chest', spark: '#ffd0e0', at: [-15, 24.6, -1], ph: 3 }, { b: 'chest', spark: '#ffd0e0', at: [-6.4, 23.6, -3], ph: 5 }] };
  I.furnace = { slot: 'coat', rar: 4, name: 'Furnace-Heart Harness', paint: { chest: 'iron' }, parts: [
    { b: 'chest', s: ['ell', 7.6, 7.6, 3, { e: .9 }], at: [0, 5.6, 3.6], m: 'molten' }, { b: 'chest', stamp: 'grate', at: [0, 5.6, 5.2], nrm: [0, 0, 1], bias: 3 }, { b: 'chest', s: ['lathe', [[4.6, 0], [5.2, .8], [4.6, 1.6]], { nu: 10 }], at: [0, 5.6, 4.6], rot: [90, 0, 0], m: 'gold' },
    { b: 'chest', s: ['tube', [[5, 3, -4.4, 1.7], [6, 9, -5.4, 1.7], [6.4, 15, -5, 1.7], [6.4, 18.6, -4.4, 2.1]], { nu: 6 }], m: 'copper', mir: 1 }, { b: 'chest', s: ['ell', 6.4, 4.4, 7.4, { e: .7 }], at: [7.9, 10.4, 0], m: 'iron', mir: 1 },
    { b: 'chest', emit: { col: '#a3aed0', col2: '#5a6288', d: [-.5, -1.3], n: 3, len: 9, w: 3 }, at: [6.4, 20, -4.4], mir: 1 }, { b: 'chest', spark: '#fff6b0', at: [0, 5.6, 5.4] }] };
  I.flagcoat = { slot: 'coat', rar: 5, name: 'Coat of a Hundred Flags', paint: { chest: 'crimson', armR: 'marine', armL: 'gold', foreR: 'cream', foreL: 'green' }, parts: [
    { b: 'chest', s: ['lathe', [[5.8, 0], [10, 5], [9.6, 5.6]], { sz: .84 }], at: [0, 9.2, -.6], m: 'black', fitAs: 'head' }, { b: 'chest', stamp: 'patch', at: [-2.6, 5, 4.4], nrm: [0, 0, 1], bias: 1.4 }, { b: 'chest', stamp: 'skullS', at: [3, 7, 4.4], nrm: [0, 0, 1], bias: 1.4 },
    { b: 'tailR', s: ['prism', [[-3, 0], [3, 0], [3.6, -13], [1, -11], [-1, -15], [-3.4, -12]], 2.2], at: [0, 1, 1], rot: [0, 90, 0], m: 'marine' }, { b: 'tailL', s: ['prism', [[-3, 0], [3, 0], [3.6, -13], [1, -11], [-1, -15], [-3.4, -12]], 2.2], at: [0, 1, 1], rot: [0, 90, 0], m: 'gold' },
    { b: 'tailB', s: ['prism', [[-6, 0], [6, 0], [7, -12], [3.4, -15], [1, -11], [-2, -16], [-4.6, -12], [-7, -14]], 2.2], at: [0, 1, 0], m: 'crimson' },
    { b: 'cape1', s: ['prism', [[-9, 4], [9, 4], [9.6, -8], [-9.6, -8]], 2], at: [0, -3, 0], m: 'black', g: 'fl' }, { b: 'cape2', s: ['prism', [[-9.6, 6], [-3.4, 6], [-3, -9], [-6, -6], [-9, -11]], 2], at: [0, -2, 0], m: 'green' }, { b: 'cape2', s: ['prism', [[-3, 6], [3, 6], [3.6, -12], [0, -8], [-3.6, -13]], 2.2], at: [0, -2, .3], m: 'white' }, { b: 'cape2', s: ['prism', [[3.4, 6], [9.6, 6], [9, -10], [6, -7], [3, -11]], 2], at: [0, -2, 0], m: 'red' },
    { b: 'cape1', stamp: 'skull', at: [0, -5, -1.4], nrm: [0, 0, -1], bias: 3 }, { b: 'cape2', spark: '#ff3d7f', at: [0, -12, 0] }, { b: 'tailR', spark: '#ffffff', at: [0, -12, 0], ph: 4 }] };

  // ---------------------------------------------------------------- BOOTS
  I.sandals = { slot: 'boots', rar: 0, name: 'Rope Sandals', parts: [{ b: 'footR', s: ['ell', 6.2, 1.4, 9.4, { e: .7 }], at: [0, -3.2, 1.6], m: 'sand', mir: 1 }, { b: 'shinR', s: ['lathe', [[2.9, 0], [3.1, .7], [2.9, 1.4]], { nu: 8 }], at: [0, -7.4, 0], m: 'sand', mir: 1 }] };
  I.hobnails = { slot: 'boots', rar: 1, name: 'Marine-Issue Hobnails', paint: { footR: 'black', footL: 'black', shinR: 'black', shinL: 'black' }, bulk: { footR: 1.12, footL: 1.12, shinR: 1.1, shinL: 1.1 }, parts: [{ b: 'footR', s: ['ell', 6.6, 1.5, 9.8, { e: .5 }], at: [0, -3.1, 1.6], m: 'steel', mir: 1 }, { b: 'shinR', s: ['lathe', [[3.5, 0], [3.7, 1], [3.5, 2]], { nu: 8 }], at: [0, -1.6, 0], m: 'leather', mir: 1 }] };
  I.skimmers = { slot: 'boots', rar: 2, name: 'Sand-Skimmer Wraps', paint: { footR: 'sand', footL: 'sand', shinR: 'cream', shinL: 'cream' }, parts: [{ b: 'footR', s: ['lathe', [[0, 0], [7.4, 0], [7.8, .8], [0, 1.4]], { nu: 12, sz: 1.25 }], at: [0, -3.4, 1.6], m: 'brown', mir: 1 }, { b: 'shinR', s: ['lathe', [[3.1, 0], [3.4, 1], [3.1, 2]], { nu: 8 }], at: [0, -2, 0], m: 'red', mir: 1 }, { b: 'shinR', s: ['lathe', [[3, 0], [3.3, 1], [3, 2]], { nu: 8 }], at: [0, -5.6, 0], m: 'red', mir: 1 }] };
  I.crampons = { slot: 'boots', rar: 3, name: 'Frostbite Crampons', paint: { footR: 'iron', footL: 'iron', shinR: 'iron', shinL: 'iron' }, bulk: { footR: 1.2, footL: 1.2, shinR: 1.25, shinL: 1.25 }, parts: [
    { b: 'footR', s: cone(1.3, 4.6, 5), at: [-1.8, -2.6, 5.6], rot: [78, 0, 0], m: 'frost', mir: 1 }, { b: 'footR', s: cone(1.3, 4.6, 5), at: [1.8, -2.6, 5.6], rot: [78, 0, 0], m: 'frost', mir: 1 }, { b: 'shinR', s: ['ell', 5.4, 4.4, 3.6, { e: .7, tp: .5 }], at: [0, -.6, 2.8], m: 'frost', mir: 1 },
    { b: 'footR', spark: '#d8fbff', at: [0, -1, 8] }, { b: 'footL', spark: '#d8fbff', at: [0, -1, 8], ph: 4 }] };
  I.chaingreaves = { slot: 'boots', rar: 4, name: 'Anchor-Chain Greaves', paint: { footR: 'steel', footL: 'steel', shinR: 'steel', shinL: 'steel' }, bulk: { shinR: 1.38, shinL: 1.38, footR: 1.2, footL: 1.2 }, parts: [
    { b: 'shinR', s: ['lathe', [[3.9, 0], [4.3, 1], [3.9, 2]], { nu: 8 }], at: [0, -2, 0], m: 'gold', mir: 1 }, { b: 'shinR', s: ['lathe', [[3.8, 0], [4.2, 1], [3.8, 2]], { nu: 8 }], at: [0, -5.4, 0], m: 'gold', mir: 1 }, { b: 'shinR', s: cone(2, 5.6), at: [0, .6, 2.6], rot: [24, 0, 0], m: 'gold', mir: 1 },
    { b: 'drag', s: ['tube', [[0, 0, 0, 1.1], [0, -6, 0, 1.1]], { nu: 4 }], m: 'gold' }, { b: 'drag', s: ['prism', [[-.8, 0], [.8, 0], [.8, -4], [3.6, -2.6], [3, -5.6], [0, -7], [-3, -5.6], [-3.6, -2.6], [-.8, -4]], 1.8], at: [0, -5.6, 0], rot: [0, 90, 0], m: 'iron' },
    { b: 'drag', emit: { col: '#fff08a', col2: '#ea7a1c', d: [-1.2, -.8], n: 2, len: 5 }, at: [0, -11, 0] }] };
  I.wakewalkers = { slot: 'boots', rar: 5, name: 'Wake-Walkers', lift: 4, paint: { footR: 'marine', footL: 'marine', shinR: 'marine', shinL: 'marine' }, bulk: { shinR: 1.2, shinL: 1.2 }, parts: [
    { b: 'shinR', s: ['lathe', [[3.6, 0], [4, 1], [3.6, 2]], { nu: 8 }], at: [0, -1.6, 0], m: 'gold', mir: 1 }, { b: 'root', s: ['lathe', [[0, 0], [13, 0], [14, 1.6], [10, 3.6], [0, 4.4]], { nu: 12, sz: .8 }], at: [0, 0, 1], m: 'wave' },
    { b: 'root', s: ['prism', [[0, 0], [6, 0], [8, 4], [5.6, 7], [2.6, 6.6], [4.6, 4.6], [3, 2.6]], 5], at: [9, 0, 1], rot: [0, -90, 0], m: 'wave' }, { b: 'root', s: ['prism', [[0, 0], [5, 0], [6, 3], [4, 5], [2, 4.4], [3.4, 3], [2.4, 1.6]], 4], at: [-9, 0, 0], rot: [0, 90, 0], m: 'wave' },
    { b: 'root', stamp: 'crest1', blink: 'crest2', at: [0, 3.4, 7], pal: { W: '#ffffff' }, bias: 6 }, { b: 'root', spark: '#ffffff', at: [8, 7, 8] }, { b: 'root', spark: '#bff6ff', at: [-9, 5, 4], ph: 4 }, { b: 'root', emit: { col: '#ffffff', d: [0, -1.2], n: 2, len: 6, w: 20 }, at: [0, 3, 4] }] };

  // ---------------------------------------------------------------- WEAPONS: nine shapes cover every rolled weapon (grip space: x along the blade, y towards the back of the blade)
  I.cutlass = { slot: 'weapon', rar: 0, shape: 'cutlass', name: 'Rusty Cutlass', tip: [3, 21], smear: '#c9d6ea', parts: [
    { b: 'gripR', s: ['prism', [[3, -1.7], [14, -2.4], [19, -.8], [21.5, 2.8], [15, 1.5], [3, 1.2]], 1.4], m: 'steel' }, { b: 'gripR', s: ['ell', 2, 5.6, 3.6, { e: .6 }], at: [2.4, 0, 0], m: 'gold' }, { b: 'gripR', s: ['ell', 5.6, 2.2, 2.4, { e: .7 }], at: [-.6, 0, 0], m: 'leather' }] };
  I.pipe = { slot: 'weapon', rar: 0, shape: 'mace or pipe', name: 'Bilge Pipe', attack: 'smash', tip: [8, 23], smear: '#c9d6ea', parts: [{ b: 'gripR', s: ['ell', 25, 2.6, 2.6, { e: .6 }], at: [9, 0, 0], m: 'iron' }, { b: 'gripR', s: ['ell', 4, 4.4, 4.4, { e: .6 }], at: [19, 0, 0], m: 'copper' }, { b: 'gripR', s: ['ell', 3, 4, 4, { e: .6 }], at: [5, 0, 0], m: 'copper' }] };
  I.twin = { slot: 'weapon', rar: 1, shape: 'twin blades', name: 'Twin Cutters', tip: [3, 17], smear: '#c9d6ea', parts: [
    { b: 'gripR', s: ['prism', [[3, -1.5], [12, -2], [16, -.6], [17.6, 2.2], [12, 1.3], [3, 1.1]], 1.3], m: 'steel', mir: 1 }, { b: 'gripR', s: ['ell', 1.8, 5, 3.4, { e: .6 }], at: [2.4, 0, 0], m: 'red', mir: 1 }, { b: 'gripR', s: ['ell', 5.2, 2.2, 2.4, { e: .7 }], at: [-.6, 0, 0], m: 'black', mir: 1 }] };
  I.pistol = { slot: 'weapon', rar: 1, shape: 'pistol', name: 'Flintlock', attack: 'shoot', tip: [3, 13], parts: [{ b: 'gripR', s: ['prism', [[-1.4, -4.4], [1.6, -4.8], [3.2, -.8], [12, -.6], [12, 1.6], [3, 2.2], [-.8, 1.4]], 2.4], m: 'wood' }, { b: 'gripR', s: ['ell', 10, 1.6, 1.6, { e: .6 }], at: [9, 1.4, 0], m: 'steel' }, { b: 'gripR', s: ['ell', 2.4, 2.6, 2.8, { e: .7 }], at: [3, 1.8, 0], m: 'gold' }] };
  I.katana = { slot: 'weapon', rar: 2, shape: 'long blade', name: 'Moonlit Longblade', tip: [3, 30], smear: '#bff6ff', parts: [
    { b: 'gripR', s: ['prism', [[3, -1.3], [13, -1.8], [23, -1.2], [30.6, 1.6], [23, 1.1], [13, .7], [3, 1]], 1.3], m: 'steel' }, { b: 'gripR', s: ['ell', 1.5, 4.8, 4.8, { e: .9 }], at: [2.5, 0, 0], m: 'gold' }, { b: 'gripR', s: ['ell', 6.4, 2.2, 2.4, { e: .7 }], at: [-1.2, 0, 0], m: 'purple' }] };
  I.claws = { slot: 'weapon', rar: 3, shape: 'claws or gauntlets', name: 'Reef-Cat Claws', attack: 'punch', paint: { handR: 'iron', handL: 'iron', thumbR: 'iron', thumbL: 'iron', foreR: 'copper', foreL: 'copper' }, bulk: { foreR: 1.3, foreL: 1.3, handR: 1.25, handL: 1.25 }, tip: [-2, 6], smear: '#c9d6ea', parts: [
    { b: 'handR', s: cone(1.3, 8, 5), at: [-1.9, -4.4, 1.4], rot: [168, 0, 0], m: 'steel', mir: 1 }, { b: 'handR', s: cone(1.3, 9, 5), at: [0, -4.6, 1.6], rot: [168, 0, 0], m: 'steel', mir: 1 }, { b: 'handR', s: cone(1.3, 8, 5), at: [1.9, -4.4, 1.4], rot: [168, 0, 0], m: 'steel', mir: 1 }] };
  I.cannon = { slot: 'weapon', rar: 3, shape: 'cannon', name: 'Deck-Sweeper Cannon', attack: 'shoot', tip: [3, 20], parts: [{ b: 'gripR', s: ['lathe', [[3.4, -4], [4.4, -2], [4, 6], [3.4, 14], [4.4, 15], [4.4, 17]], { nu: 10 }], at: [3, 2, 0], rot: [0, 0, -90], m: 'iron', g: 'cn' },
    { b: 'gripR', s: ['lathe', [[4.3, 0], [4.7, 1], [4.3, 2]], { nu: 10 }], at: [8, 2, 0], rot: [0, 0, -90], m: 'gold' }, { b: 'gripR', s: ['ell', 2.4, 4.4, 4.4], at: [20.4, 2, 0], m: 'black' }, { b: 'gripR', s: ['ell', 2.4, 4, 2.4, { e: .7 }], at: [0, -1, 0], m: 'wood' }] };
  I.tidebreaker = { slot: 'weapon', rar: 4, shape: 'heavy blade', name: 'Tidebreaker', attack: 'smash', tip: [5, 36], smear: '#fff08a', parts: [
    { b: 'gripR', s: ['prism', [[5, -3.8], [27, -4.8], [36.6, 0], [27, 4.8], [5, 3.8]], 2], m: 'steel' }, { b: 'gripR', s: ['prism', [[5, -1], [27, -1.1], [31.4, 0], [27, 1.1], [5, 1]], 2.7], m: 'teal' },
    { b: 'gripR', s: ['prism', [[2.4, -8], [5.6, -6.4], [4.8, 0], [5.6, 6.4], [2.4, 8], [1.6, 0]], 3.2], m: 'gold' }, { b: 'gripR', s: ['ell', 7.4, 2.4, 2.6, { e: .7 }], at: [-1.6, 0, 0], m: 'navy' }, { b: 'gripR', s: ['ell', 3.2, 3.2, 3.2], at: [-5.6, 0, 0], m: 'gemB' },
    { b: 'gripR', spark: '#fff08a', at: [33, 0, 0] }, { b: 'gripR', emit: { col: '#9be0ff', col2: '#4a8ad8', d: [0, 1.4], n: 2, len: 6, over: 1 }, at: [22, -4, 0] }] };
  I.trident = { slot: 'weapon', rar: 5, shape: 'staff or trident', name: 'Caldera Trident', tip: [8, 42], smear: '#ff9a2a', parts: [
    { b: 'gripR', s: ['ell', 38, 2.2, 2.2, { e: .6 }], at: [9, 0, 0], m: 'dread' }, { b: 'gripR', s: ['prism', [[25, -1.6], [27.6, -7], [38, -8.4], [31, -4.8], [31.6, -1.7], [42.6, 0], [31.6, 1.7], [31, 4.8], [38, 8.4], [27.6, 7], [25, 1.6]], 2.2], m: 'molten' },
    { b: 'gripR', s: ['prism', [[27, -.8], [40, 0], [27, .8]], 2.9], m: 'moltenCore' }, { b: 'gripR', s: ['ell', 3.4, 4.4, 4.4, { e: .8 }], at: [24, 0, 0], m: 'gold' }, { b: 'gripR', s: cone(1.8, 5), at: [-10, 0, 0], rot: [0, 0, 90], m: 'gold' },
    { b: 'gripR', spark: '#fff6b0', at: [43, 0, 0] }, { b: 'gripR', emit: { col: '#ffb02a', col2: '#d8301c', d: [-.3, -1.4], n: 3, len: 7, w: 8 }, at: [34, 4, 0] }] };
  // foe-only weapons (same language, hidden from the player's list)
  I.musket = { slot: 'weapon', foe: 1, name: 'Musket', attack: 'shoot', tip: [3, 24], parts: [{ b: 'gripR', s: ['prism', [[-6, -3.4], [-1, -3.8], [3, -1.2], [20, -.8], [20, 1], [3, 1.6], [-6, .4]], 2.2], m: 'wood' }, { b: 'gripR', s: ['ell', 22, 1.6, 1.6, { e: .6 }], at: [14, 1.5, 0], m: 'iron' }, { b: 'gripR', s: ['ell', 2.4, 2.8, 2.8, { e: .7 }], at: [3.6, 1.2, 0], m: 'gold' }] };
  I.boathook = { slot: 'weapon', foe: 1, name: 'Boat-hook', attack: 'smash', tip: [10, 30], smear: '#c9d6ea', parts: [{ b: 'gripR', s: ['ell', 38, 1.8, 1.8, { e: .6 }], at: [11, 0, 0], m: 'wood' }, { b: 'gripR', s: ['tube', [[28, 0, 0, 1], [31, 0, 0, 1], [33, -2, 0, 1], [32, -4.6, 0, .9], [29.4, -5, 0, .5]], { nu: 5 }], m: 'steel' }, { b: 'gripR', s: cone(1.2, 4), at: [30, 0, 0], rot: [0, 0, -90], m: 'steel' }] };
  I.truncheon = { slot: 'weapon', foe: 1, name: 'Truncheon', tip: [3, 14], smear: '#c9d6ea', parts: [{ b: 'gripR', s: ['ell', 16, 3, 3, { e: .7 }], at: [6, 0, 0], m: 'wood' }, { b: 'gripR', s: ['ell', 1.6, 5, 5, { e: .8 }], at: [1.6, 0, 0], m: 'gold' }] };
  I.pan = { slot: 'weapon', foe: 1, name: 'Pan and Ladle', attack: 'smash', tip: [8, 20], smear: '#c9d6ea', parts: [{ b: 'gripR', s: ['ell', 10, 1.6, 1.6, { e: .6 }], at: [4, 0, 0], m: 'black' }, { b: 'gripR', s: ['lathe', [[0, 0], [6.6, 0], [7.4, 2.2], [6.4, 2.2], [5.8, .8], [0, .8]], { nu: 12 }], at: [15.6, 0, -1], rot: [90, 0, 0], m: 'iron' },
    { b: 'gripL', s: ['ell', 12, 1.2, 1.2, { e: .6 }], at: [5, 0, 0], m: 'steel' }, { b: 'gripL', s: ['ell', 4, 3, 4], at: [11.6, -.6, 0], m: 'steel' }] };
  I.coralspear = { slot: 'weapon', foe: 1, name: 'Coral Spear', tip: [10, 36], smear: '#ffd0e0', parts: [{ b: 'gripR', s: ['ell', 40, 1.8, 1.8, { e: .6 }], at: [10, 0, 0], m: 'bone' }, { b: 'gripR', s: ['prism', [[28, -1], [31, -3.6], [38.6, 0], [31, 3.6], [28, 1]], 1.8], m: 'coral' }, { b: 'gripR', s: ['tube', [[27, 0, 0, 1.2], [25, 3.6, 0, 1], [26.6, 6, 0, .5]], { nu: 5 }], m: 'coral' }] };
  I.bell = { slot: 'weapon', foe: 1, name: 'Harbour Bell', attack: 'smash', tip: [2, 14], smear: '#fff08a', parts: [{ b: 'gripR', s: ['tube', [[0, 0, 0, 1], [3, .6, 0, 1], [6, -.6, 0, 1], [9, 0, 0, 1]], { nu: 4 }], m: 'iron' },
    { b: 'gripR', s: ['lathe', [[1.6, 0], [3.4, 1], [4.8, 4], [5.6, 8], [7.6, 10.6], [8, 11.8], [0, 11]], { nu: 12 }], at: [8.4, 0, 0], rot: [0, 0, -90], m: 'gold', g: 'bl' }, { b: 'gripR', s: ['lathe', [[5.8, 0], [6.1, .9], [5.8, 1.8]], { nu: 12 }], at: [16, 0, 0], rot: [0, 0, -90], m: 'copper' }, { b: 'gripR', s: ['ell', 3.4, 3.4, 3.4], at: [20.6, -1, 0], m: 'iron' }] };
  I.clapper = { slot: 'weapon', foe: 1, name: 'Bell Clapper Flail', attack: 'smash', tip: [8, 26], smear: '#ff9a2a', parts: [{ b: 'gripR', s: ['tube', [[0, 0, 0, 1], [4, 1.2, 0, 1], [8, -1, 0, 1], [12, 1, 0, 1], [16, -1, 0, 1], [19, 0, 0, 1]], { nu: 4 }], m: 'iron' }, { b: 'gripR', s: ['ell', 8.6, 8.6, 8.6], at: [22.6, 0, 0], m: 'molten' }, { b: 'gripR', s: ['ell', 4, 4, 4], at: [21.6, 1.4, 1.4], m: 'moltenCore' },
    { b: 'gripL', s: ['prism', [[2, -6], [9, -7], [12, -2], [8, 0], [12, 3], [8, 7], [2, 6]], 2], m: 'gold' }, { b: 'gripR', emit: { col: '#ffb02a', col2: '#d8301c', d: [-.3, -1.4], n: 3, len: 7, w: 8 }, at: [22.6, 3, 0] }] };

  // ---------------------------------------------------------------- TRINKETS (each has a worn-where tag: neck, belt, off-hand, back)
  I.fishhook = { slot: 'trinket', rar: 0, worn: 'neck', name: 'Lucky Fish Hook', parts: [{ b: 'chest', s: ['lathe', [[5.4, 0], [5.9, .6], [5.4, 1.2]], { sz: .8 }], at: [0, 9.6, .4], rot: [16, 0, 0], m: 'cream' }, { b: 'chest', stamp: 'hook', at: [0, 6.6, 4.6], nrm: [0, 0, 1], bias: 2.4 }] };
  I.cleaver = { slot: 'trinket', rar: 1, worn: 'belt', name: "Cook's Cleaver Charm", parts: [{ b: 'hips', s: ['prism', [[-2.6, 0], [2.6, 0], [2.6, -5.6], [-2.6, -4.6]], 1.4], at: [-6.2, 1, 1.6], rot: [0, 90, 0], m: 'steel' }, { b: 'hips', s: ['ell', 1.8, 3.6, 1.8, { e: .7 }], at: [-6.2, 2.4, 1.6], m: 'wood' }, { b: 'hips', s: ['lathe', [[6.5, 0], [6.9, 1], [6.5, 2]], { sz: .72 }], at: [0, 2.8, 0], m: 'leather' }, { b: 'hips', stamp: 'buckle', at: [0, 3.6, 4.4], nrm: [0, 0, 1] }] };
  I.lantern = { slot: 'trinket', rar: 2, worn: 'off-hand', name: "Wrecker's Storm Lantern", parts: [{ b: 'gripL', s: ['lathe', [[1.4, 0], [3.6, -1.6], [3.6, -2.6]], { nu: 6 }], at: [1.6, -1.4, 0], m: 'gold' }, { b: 'gripL', s: ['ell', 5.6, 5.6, 5.6, { e: .8 }], at: [1.6, -6.6, 0], m: 'lampGlow' }, { b: 'gripL', s: ['lathe', [[3.6, 0], [3.6, 1.2], [1, 1.8]], { nu: 6 }], at: [1.6, -10.6, 0], rot: [180, 0, 0], m: 'gold' }, { b: 'gripL', spark: '#fff2a0', at: [1.6, -6.6, 3] }] };
  I.parrot = { slot: 'trinket', rar: 3, worn: 'back (shoulder)', name: 'Parrot of Ill Omen', parts: [{ b: 'chest', s: ['ell', 5, 6.4, 5.4, { tp: .2 }], at: [-9.6, 14.6, -1.6], m: 'dread', g: 'pr' }, { b: 'chest', s: ['ell', 4.6, 4.6, 4.8], at: [-9.6, 18.6, -.6], m: 'dread', g: 'pr' }, { b: 'chest', s: cone(1.4, 3, 5), at: [-9.6, 18, 1.6], rot: [110, 0, 0], m: 'parrotY' },
    { b: 'chest', s: ['prism', [[0, 0], [2, -7], [-1, -8], [-2.4, -1]], 1.6], at: [-9.6, 12.6, -3.4], rot: [0, 90, 0], m: 'crimson' }, { b: 'chest', s: ['prism', [[0, 0], [3, 3], [1, 5], [-2, 2]], 1.4], at: [-9.6, 20, -2], rot: [0, 90, 0], m: 'crimson' }, { b: 'chest', stamp: 'rEye', blink: ['K'], at: [-11, 19.2, 1], bias: 3 }] };
  I.harpoon = { slot: 'trinket', rar: 4, worn: 'back', name: 'Harpoon of the White Reef', parts: [{ b: 'chest', s: ['tube', [[-10, -7, -5.6, 1.1], [11, 27, -5.6, 1.1]], { nu: 5 }], m: 'bone' }, { b: 'chest', s: ['prism', [[-2.6, 0], [0, 9], [2.6, 0], [1.2, 1.4], [2.2, -4], [0, -2.6], [-2.2, -4], [-1.2, 1.4]], 1.6], at: [11.6, 28, -5.6], rot: [0, 0, -32], m: 'white' },
    { b: 'chest', s: ['tube', [[-6, -2, -6, 1], [-8.6, -3, -6.4, 1], [-9.6, -.6, -6.4, 1], [-7.4, 1.4, -6, 1], [-5.4, -.4, -6, 1], [-6, -2, -6, 1]], { nu: 4 }], m: 'sand' }, { b: 'chest', spark: '#ffffff', at: [12.6, 35, -5.6] }, { b: 'chest', emit: { col: '#ffffff', col2: '#9be0ff', d: [.3, 1.2], n: 2, len: 6, over: 0 }, at: [11.6, 30, -5.6] }] };
  I.shadow = { slot: 'trinket', rar: 5, worn: 'back', name: 'The Borrowed Shadow', shadow: true, parts: [{ b: 'shinR', s: ['lathe', [[3.2, 0], [3.5, .8], [3.2, 1.6]], { nu: 8 }], at: [0, -6.6, 0], m: 'void_', mir: 1 }] };

  R.list = function (slot) { var o = []; if (slot === 'aura') { for (var a in R.AURAS) o.push({ id: a, name: R.AURAS[a].name, rar: R.AURAS[a].rar }); } else for (var k in I) if (I[k].slot === slot && !I[k].foe) o.push({ id: k, name: I[k].name, rar: I[k].rar }); o.sort(function (x, y) { return x.rar - y.rar; }); return o; };

  // ---------------------------------------------------------------- BODY TYPES, RACES (the race changes the BODY) AND STANCES (the fighting style changes the POSE)
  R.BODIES = {
    hero: {}, tall: { headW: 17.5, headH: 15.5, headD: 15.5, chestH: 12, thigh: 9, shin: 9, arm: 7.6, fore: 7.6, chestW: 12.4 },
    stocky: { chestW: 17, chestD: 10.4, hipW: 14, hipD: 9.6, armW: 6.2, hand: 7, legW: 7, thigh: 6, shin: 6, footL: 10, taper: .5, headW: 18, headH: 15.5 },
    small: { headW: 19, headH: 16.5, chestW: 11, chestH: 8.6, hipW: 10, thigh: 5, shin: 5.2, arm: 5.4, fore: 5.4, armW: 4.2, hand: 5.2, legW: 5 }
  };
  R.RACES = {
    human: { name: 'Human' },
    seaborn: { name: 'Sea-born', skin: 'fish', P: { hand: 6.8, footL: 10.4 }, extra: [{ fit: 1, b: 'head', s: ['prism', [[-7, 0], [-3, 6], [1, 9.6], [3, 4], [7, 1], [7, -1]], 2], at: [0, 14, -1], rot: [0, 90, 0], m: 'fish' }, { fit: 1, b: 'head', s: ['prism', [[0, 0], [5.6, 3], [4, 0], [5.6, -3.4], [0, -2]], 1.4], at: [8.4, 7, -1], rot: [0, 30, 0], m: 'fish', mir: 1 },
      { fit: 1, b: 'foreR', s: ['prism', [[0, 0], [5, -1], [4, -6.4], [0, -5]], 1.2], at: [0, -1, -2], rot: [0, 90, 0], m: 'fish', mir: 1 }] },
    giant: { name: 'Giant-blooded', P: { headW: 17, headH: 15, headD: 15, chestW: 18, chestH: 14, chestD: 10.6, hipW: 14, arm: 9, fore: 9, armW: 6.2, hand: 7.4, thigh: 9.6, shin: 10, legW: 7, footL: 11, taper: .55 } },
    beast: { name: 'Beast-born', extra: [{ fit: 1, b: 'head', s: ['prism', [[-2.6, 0], [0, 6.6], [2.6, 0]], 2.2], at: [6, 14.4, -1], rot: [0, 0, -18], m: 'hairBrown', mir: 1 }, { fit: 1, b: 'tailB', s: ['tube', [[0, 0, 0, 1.6], [0, -5, -2, 2.2], [0, -10, -3, 2.6], [0, -14, -2, 1.4]], { nu: 6 }], m: 'hairBrown' }] },
    sky: { name: 'Sky-born', extra: [{ fit: 1, b: 'chest', s: ['prism', [[0, 0], [5, 4], [10, 4.6], [8, 1], [9, -2], [5, -2], [4, -5], [0, -4]], 1.4], at: [2, 7, -4.6], rot: [0, 40, 0], m: 'white', mir: 1 }] }
  };
  R.STANCES = { blade: { name: 'Blade' }, brawler: { name: 'Brawler', map: { stance: 'bStance', breathe: 'bBreathe' }, attack: 'punch' }, heavy: { name: 'Heavy', map: { stance: 'hStance', breathe: 'hBreathe' }, attack: 'smash' } };
  // the small figure for lists, rankings and crew: the SAME recipe with a chibi size table
  R.CHIBI = { headW: 13, headH: 12, headD: 12, neck: 0, chestW: 8, chestH: 6, chestD: 6, hipW: 7.4, hipH: 3, hipD: 5.6, arm: 3.4, fore: 3.4, armW: 3, hand: 3.6, thigh: 3, shin: 3.2, legW: 3.5, footL: 5.4, footH: 2.4, tail: 5, taper: .3 };
  R.small = function (rec) { var o = {}, k; for (k in rec) o[k] = rec[k]; o.P = R.CHIBI; if (rec.race === 'giant') o.race = 'human'; return o; };
  R.phase2 = function (rec) { var o = {}, k, p2 = rec.phase2 || {}; for (k in rec) o[k] = rec[k]; for (k in p2) if (k !== 'wear' && k !== 'P' && k !== 'extra') o[k] = p2[k]; o.wear = {}; for (k in rec.wear) o.wear[k] = rec.wear[k]; for (k in (p2.wear || {})) o.wear[k] = p2.wear[k]; o.P = {}; for (k in (rec.P || {})) o.P[k] = rec.P[k]; for (k in (p2.P || {})) o.P[k] = p2.P[k]; o.extra = (rec.extra || []).concat(p2.extra || []); return o; };

  // ---------------------------------------------------------------- THE SERPENT RIG (a non-human from the same engine: bones, parts, stamps, the same animation names)
  var SN = 7;
  R.RIGS.serpent = {
    anims: 'serpent', P: { seg: 17, r: 24, headL: 40 },
    bones: function (P) { var B = [{ name: 'root', at: [0, 0, 0] }], i; for (i = 0; i < SN; i++) B.push({ name: 's' + i, parent: i ? 's' + (i - 1) : 'root', at: [0, i ? P.seg : -6, 0], dir: 1 }); B.push({ name: 'head', parent: 's' + (SN - 1), at: [0, P.seg, 0], dir: 1 }, { name: 'jaw', parent: 'head', at: [0, -1.4, 4], dir: 1 }, { name: 'whisk', parent: 'head', at: [0, 3, P.headL * .66], rest: [60, 0, 0], sway: { len: 16, k: .2, d: .7, wind: .2 } }); return B; },
    body: function (P) {
      var b = [], i; for (i = 0; i < SN; i++) { var w = P.r * (1 - i * .035);
        b.push({ n: 'seg', b: 's' + i, s: ['ell', w, P.seg + 8, w * .92, { nu: 12 }], at: [0, P.seg / 2, 0], m: 'serp', g: 'body' }, { n: 'belly', b: 's' + i, s: ['ell', w * .66, P.seg + 7, w * .5, { nu: 10 }], at: [0, P.seg / 2, w * .3], m: 'serpBelly', g: 'belly' },
          { n: 'fin', b: 's' + i, s: ['prism', [[0, -1], [6, 1], [10, 9], [1, P.seg]], 1.6], at: [0, 0, -w * .42], rot: [0, 90, 0], m: 'serpFin' }); }
      var nb = b.length, k = P.r / 17;
      b.push({ n: 'base', b: 'root', s: ['lathe', [[0, 0], [15, 0], [16.5, 1.2], [13, 2.6], [0, 2.8]], { nu: 14, sz: .7 }], at: [0, -1, 0], m: 'white' },
        { n: 'head', b: 'head', s: ['ell', P.r * 1.06, 14, P.headL, { e: .86, nu: 14, nv: 9 }], at: [0, 5, P.headL * .3 / k], m: 'serp', g: 'hd' }, { n: 'brow', b: 'head', s: ['ell', 5, 4.6, 9, { e: .8 }], at: [6, 10.4, 6], m: 'serp', g: 'hd', mir: 1 },
        { n: 'jaw', b: 'jaw', s: ['ell', P.r * .9, 6.4, P.headL * .84, { e: .86, nu: 12 }], at: [0, -2, P.headL * .34 / k], m: 'serpBelly', g: 'jw' }, { n: 'mouth', b: 'jaw', s: ['ell', P.r * .7, 2.4, P.headL * .72, { e: .8 }], at: [0, 1.2, P.headL * .36 / k], m: 'crimson' },
        { n: 'horn', b: 'head', s: ['tube', [[5.6, 10, -3, 2.6], [8, 15, -9, 2.2], [9, 22, -13, 1.4], [8, 28, -13, .4]], { nu: 6 }], m: 'bone', mir: 1 },
        { n: 'frill', b: 'head', s: ['prism', [[0, 0], [5, 8], [3, 12], [9, 15], [7, 20], [0, 16]], 1.6], at: [8.4, -2, -4], rot: [0, 100, 0], m: 'serpFin', mir: 1 },
        { n: 'whisk', b: 'whisk', s: ['tube', [[5, 0, 0, 1.1], [6.4, -6, 0, .9], [6, -12, 0, .4]], { nu: 4 }], m: 'serpFin', mir: 1 },
        { b: 'head', stamp: 'sEye', at: [8.2, 7.4, 9], nrm: [1, 0, .2], mir: 1, flipByX: 1, bias: 3 }, { b: 'head', stamp: 'teeth', at: [7.4, -.6, 16], nrm: [1, 0, 0], mir: 1, flipByX: 1, bias: 3 }, { b: 'jaw', stamp: 'teethLow', at: [6.6, 1.4, 14], nrm: [1, 0, 0], mir: 1, flipByX: 1, bias: 3 });
      for (i = nb; i < b.length; i++) { var q = b[i]; if (q.at) q.at = q.at.map(function (v) { return v * k; }); if (!q.s) continue; if (q.s[0] === 'ell') { if (q.n !== 'head' && q.n !== 'jaw' && q.n !== 'mouth') { q.s[1] *= k; q.s[3] *= k; } q.s[2] *= k; } else if (q.s[0] === 'tube') q.s[1] = q.s[1].map(function (pt) { return pt.map(function (v) { return v * k; }); }); else if (q.s[0] === 'prism') { q.s[1] = q.s[1].map(function (pt) { return [pt[0] * k, pt[1] * k]; }); q.s[2] *= k; } else if (q.s[0] === 'lathe') q.s[1] = q.s[1].map(function (pt) { return [pt[0] * k, pt[1] * k]; }); }
      return b;
    }
  };
  function serp(base, amp, o) { o = o || {}; return function (t) { var p = { root: [0, o.y || 0, 0] }, i; for (i = 0; i < SN; i++) p['s' + i] = [base[i] + (o.add || 0) + Math.sin(t / 8 * 6.283 * (o.sp || 1) - i * .7) * amp, 0, Math.sin(t / 8 * 6.283 + i * .9) * amp * .5]; var sum = 0; for (i = 0; i < SN; i++) sum += base[i] + (o.add || 0); p.head = [base[SN] - sum, 0, 0]; p.jaw = [o.jaw == null ? 6 + Math.sin(t / 8 * 6.283) * 3 : o.jaw, 0, 0]; return p; }; }
  var SB = [-24, -16, 2, 20, 30, 30, 26, 112];
  function mixf(fa, fb, at) { return function (t) { var a = fa(t), b = fb(t), u = at(t), o = {}, k; for (k in a) o[k] = [a[k][0] + (b[k][0] - a[k][0]) * u, a[k][1] + (b[k][1] - a[k][1]) * u, a[k][2] + (b[k][2] - a[k][2]) * u]; return o; }; }
  function bump(a, b, c, d) { return function (t) { return t < a ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : t < d ? 1 - (t - c) / (d - c) : 0; }; }
  var sIdle = serp(SB, 4), sRear = serp([-34, -26, -14, 2, 14, 22, 26, 70], 1, { jaw: 34 }), sBite = serp([-6, 2, 16, 30, 38, 34, 26, 140], 0, { jaw: 2 }), sRoar = serp([-22, -18, -10, 0, 8, 10, 6, 62], 2, { jaw: 44, sp: 3 }), sHit = serp([-40, -30, -14, 4, 16, 22, 20, 60], 0, { jaw: 20 }), sDead = serp([10, 30, 40, 40, 34, 26, 20, 150], 0, { jaw: 30, y: -30 });
  R.ANIMS.serpent = {
    poses: { stance: {} },
    anims: {
      idle: { n: 8, fps: 8, loop: true, fn: sIdle },
      attack: { n: 8, fps: 10, fn: function (t) { return t < 3 ? mixf(sIdle, sRear, bump(0, 1.4, 9, 9))(t) : mixf(sIdle, mixf(sRear, sBite, bump(3, 4, 9, 9)), bump(-1, 0, 5.4, 7))(t); }, meta: { 4: { fx: [{ bone: 'jaw', at: [0, 4, 30], bmp: 'impact', pal: { W: '#ffffff', a: '#fff08a', b: '#ff9a2a' } }] } } },
      cast: { n: 8, fps: 10, fn: mixf(sIdle, sRoar, bump(0, 1.5, 5.5, 7)), meta: { 2: { flare: 1 }, 3: { flare: 1 }, 4: { flare: 1 } } },
      hit: { n: 4, fps: 10, fn: mixf(sIdle, sHit, bump(-1, 0, 1, 3)), meta: { 0: { flash: 1 } } },
      victory: { n: 8, fps: 10, loop: true, fn: mixf(sIdle, sRoar, bump(0, 2, 6, 8)) },
      defeated: { n: 6, fps: 10, fn: mixf(sHit, sDead, bump(0, 4, 9, 9)), meta: { 0: { flash: 1 } } }
    }
  };

  // ---------------------------------------------------------------- ENEMIES AND THE BOSS: recipes in the same language as the player (names from the design list 5.2 and 5.3)
  R.FOES = {
    recruit: { name: 'Harbour Recruit', skin: 'skin2', hair: 'bob', hairCol: 'hairBrown', face: 'hero', P: { chestW: 10.6, armW: 3.8, legW: 4.6, thigh: 8, shin: 8, hand: 5 }, wear: { hat: 'kepi', coat: 'peacoat', boots: 'hobnails', weapon: 'boathook' } },
    sergeant: { name: 'Tax Sergeant', skin: 'skin1', hair: 'none', face: 'mean', P: { headW: 19, headH: 16, chestW: 21, chestH: 11, chestD: 14, hipW: 18, hipD: 13, armW: 6.4, hand: 6.6, thigh: 4.6, shin: 5, legW: 7, footL: 10, taper: .1 }, wear: { hat: 'kepi', coat: 'peacoat', boots: 'hobnails', weapon: 'truncheon' },
      extra: [{ b: 'hips', s: ['ell', 6, 7.6, 3, { e: .5 }], at: [-9.4, -2, 3], m: 'crimson' }, { b: 'hips', s: ['ell', 5, 6.6, 3.6, { e: .5 }], at: [-9.4, -2, 3], m: 'cream' }, { b: 'hips', s: ['tube', [[-6, 3, 5, .8], [-8.4, 2, 5, .8], [-9.4, 1.6, 4, .8]], { nu: 4 }], m: 'gold' }, { b: 'head', s: ['ell', 11, 3, 3, { e: .8 }], at: [0, 4.4, 9], m: 'hairBrown' }] },
    bruiser: { name: 'Galley Bruiser', skin: 'skin3', hair: 'none', face: 'mean', wear: { hat: 'bandana', boots: 'hobnails', weapon: 'pan' },
      P: { headW: 14, headH: 12.6, headD: 12.6, neck: 0, chestW: 25, chestH: 17, chestD: 15, hipW: 17, hipH: 6, hipD: 12, arm: 10, fore: 12, armW: 9.6, hand: 7.4, thigh: 7.6, shin: 8.6, legW: 7.4, footL: 12, footH: 4.6, tail: 12, taper: .7 },
      extra: [{ b: 'chest', s: ['ell', 17, 15, 4, { e: .6 }], at: [0, 6, 6.6], m: 'white' }, { b: 'hips', s: ['ell', 16, 14, 4, { e: .6, tp: -.2 }], at: [0, -3, 5.4], m: 'white' }, { b: 'chest', s: ['tube', [[-6, 13, 6, 1], [-7, 17, 0, 1], [-6, 14, -7, 1]], { nu: 4 }], m: 'white', mir: 1 }, { b: 'chest', stamp: 'skullS', at: [0, 8, 9], nrm: [0, 0, 1], bias: 3, pal: { W: '#cf3030', K: '#eef2fa' } }] },
    lancer: { name: 'Reef Lancer', race: 'seaborn', hair: 'none', face: 'shark', eye: '#ffd83a', stance: 'heavy', anims: { attack: 'attack' }, wear: { boots: 'sandals', weapon: 'coralspear', trinket: 'fishhook' },
      P: { headW: 18, headH: 16, headD: 18, chestW: 17, chestH: 13, chestD: 10.6, armW: 6, hand: 7.4, arm: 8, fore: 8, hipW: 12.6, legW: 6.2, thigh: 7.6, shin: 7.6, footL: 11, taper: .6 },
      extra: [{ b: 'head', s: ['ell', 12, 7.6, 9, { e: .8 }], at: [0, 4.4, 7], m: 'fishBelly', n: 'snout', g: 'hd' }, { b: 'chest', s: ['ell', 11, 11, 3, { e: .8 }], at: [0, 6, 4.4], m: 'fishBelly' }, { b: 'chest', s: ['prism', [[0, 0], [7, 4], [9, 11], [1, 8.6]], 1.6], at: [0, 4, -5], rot: [0, 90, 0], m: 'fish' }] },
    gunner: { name: 'Buccaneer Gunner', skin: 'skin1', hair: 'long', hairCol: 'hairBlond', face: 'mean', P: { headW: 16.5, headH: 14.6, headD: 14.6, chestW: 12, chestH: 12, thigh: 10, shin: 10.4, arm: 8, fore: 8, legW: 5 }, wear: { hat: 'tricorn', coat: 'longcoat', boots: 'hobnails', weapon: 'musket', trinket: 'cleaver' } },
    serpent: { name: 'Reef Sea Serpent', rig: 'serpent', face: false },
    boss: { name: 'Commodore Brasswick', sub: 'the Bell of the Harbour', boss: true, skin: 'skin2', hair: 'bob', hairCol: 'hairWhite', face: 'mean', eye: '#d83a2a',
      wear: { hat: 'kepi', coat: 'peacoat', boots: 'hobnails', weapon: 'bell' },
      P: { headW: 31, headH: 27, headD: 27, neck: 0, chestW: 48, chestH: 34, chestD: 28, hipW: 34, hipH: 11, hipD: 23, arm: 22, fore: 22, armW: 15, hand: 13, thigh: 17, shin: 19, legW: 14, footL: 24, footH: 9, tail: 26, taper: .7 },
      extra: [{ b: 'head', s: ['ell', 9, 4.4, 5, { e: .8 }], at: [5.6, 4.4, 13.6], rot: [0, 0, -16], m: 'hairWhite', mir: 1 }, { b: 'head', s: ['ell', 5, 9, 5, { e: .8 }], at: [14.6, 5, 5], m: 'hairWhite', mir: 1 }, { b: 'chest', s: ['ell', 30, 22, 8, { e: .7 }], at: [0, 13, 11.6], m: 'white' }, { b: 'chest', stamp: 'medal', at: [-13, 24, 16], nrm: [0, 0, 1], bias: 6 }, { b: 'chest', stamp: 'medal', at: [-8, 24, 16.4], nrm: [0, 0, 1], bias: 6, pal: { R: '#2c56a0', G: '#f2b824', Y: '#fff08a' } },
        { b: 'chest', s: ['ell', 12, 5, 13, { e: .7 }], at: [26, 33, 0], m: 'gold', mir: 1 }],
      phase2: { glow: '#ff2a3a', hairCol: 'hairWhite', hair: 'spiky', aura: 'stormlash', wear: { hat: null, coat: null, weapon: 'clapper' }, P: { chestW: 52, armW: 17, hand: 14 },
        extra: [{ b: 'chest', stamp: 'scar', at: [8, 22, 15], nrm: [0, 0, 1], bias: 6, pal: { M: '#8f4350' } }, { b: 'chest', stamp: 'scar', at: [12, 20, 15], nrm: [0, 0, 1], bias: 6, pal: { M: '#8f4350' } }, { b: 'tailB', s: ['prism', [[-12, 0], [12, 0], [13, -14], [7, -20], [3, -13], [-2, -22], [-8, -14], [-13, -19]], 2.4], m: 'navy' }, { b: 'tailR', s: ['prism', [[-5, 0], [5, 0], [6, -12], [1, -17], [-5, -11]], 2.4], at: [0, 0, 2], rot: [0, 90, 0], m: 'navy', mir: 1 },
          { b: 'foreR', s: ['ell', 19, 8, 19, { e: .8 }], at: [0, -17, 0], m: 'iron', mir: 1 }] } }
  };
  R.STARTER = { hat: 'bandana', coat: 'vest', boots: 'sandals', weapon: 'cutlass', trinket: null, aura: null };
})();
