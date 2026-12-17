/* items.js: THE DRAWING LIBRARY (first pass of gear drawings + shared effects). catalog.js turns these drawings into the game's real list.
   GEAR. One item = { slot, name, rar (0 common .. 5 mythical), pal (which ramps its letters use), map (recolour the body's regions),
   parts: [{ on: anchor, art | frames, at: the art pixel that sits on the anchor, held: turn with the hand, z }] }.
   A hat is drawn ONCE and follows the head through every frame of every build; a weapon is drawn ONCE (pointing up-right, or 'base' u / r) and is quarter-turned by the hand. */
(function () {
  'use strict';
  var PD = window.PD, A = PD.art, IT = PD.ITEMS;
  function add(id, o) { o.id = id; (o.parts || []).forEach(function (p) { if (p.art) p.art = A(p.art); if (p.frames) p.frames = p.frames.map(A); }); PD.ITEMS[id] = o; return o; }
  PD.addItem = add;

  /* ---------- shared little effects (hand-drawn frames) ---------- */
  var E = '.....';
  var GLINT = [['..w..', '..w..', 'wwLww', '..w..', '..w..'], ['.....', '..w..', '.wLw.', '..w..', '.....'], ['.....', '.....', '..w..', '.....', '.....'], [E, E, E, E, E], [E, E, E, E, E], [E, E, E, E, E]];
  var WISP = [['..l..', '..L..', '.lL..', '.LLl.', 'lLwL.', 'lLwLl', '.LwL.', '.lLl.', '..l..'], ['.....', '.l...', '.L...', '.LL..', '.LwLl', 'lLwLl', 'lLwL.', '.LLl.', '..l..'], ['...l.', '...L.', '..lL.', '..LL.', '.LwLl', '.LwLl', 'lLwL.', '.lLl.', '..l..']];
  var BOLT = [['....wL.', '...wL..', '..wL...', '.wwwwL.', '...wL..', '..wL...', '.wL....', '.L.....'], ['.Lw....', '..Lw...', '...Lw..', '.Lwwww.', '..Lw...', '...Lw..', '....Lw.', '.....L.'], ['.......'], ['.......']];
  var BUB = [['....', '....', '....', '....', '....', '....', '.ll.', 'l..l', 'l.wl', '.ll.'], ['....', '....', '....', '.ll.', 'l.wl', 'l..l', '.ll.', '....', '....', '....'], ['.ll.', 'l.wl', '.ll.', '....', '....', '....', '....', '....', '....', '....'], ['l..l', '....', 'l..l', '....', '....', '....', '....', '....', '....', '....']];
  var RING = [['......llllLLLLLLLLLLLLLLllll......', '..llLL......................LLll..', 'lL................................Ll', '..llLL......................LLll..', '......llllLLLLLLLLLLLLLLllll......'],
    ['....llLLLLLLLLLLLLLLLLLLLLLLll....', 'lLL..............................LLl', '....llLLLLLLLLLLLLLLLLLLLLLLll....']];
  var FLAME = [
    '...............9..............',
    '..............9l9.............',
    '..............9l9......9......',
    '.......9.....9ll9.....9l9.....',
    '......9l9....9lLl9....9l9.....',
    '......9l9...9llLl9...9ll9.....',
    '.....9ll9...9lLLl9...9lLl9....',
    '.....9lLl9.9llLLll9.9llLl9....',
    '..9..9lLl9.9lLLLLl9.9lLLl9..9.',
    '.9l9.9lLll99lLLwLl99llLLl9.9l9',
    '.9l99llLLl9llLwwLll9lLLLl99ll9',
    '.9ll9lLLLl9lLLwwLLl9lLLLll9lL9',
    '9llL9lLLLlllLLwwLLlllLLLLl9lL9',
    '9lLLllLLLLlLLwwwwLLlLLLLLllLL9',
    '9lLLlLLLLLLLLwwwwLLLLLLLLLlLL9',
    '9lLLLLLLLLLLLwwwwLLLLLLLLLLLL9',
    '9lLLLLLLLLLLwwwwwwLLLLLLLLLLl9',
    '9lLLLLLLLLLLwwwwwwLLLLLLLLLLl9',
    '9llLLLLLLLLLwwwwwwLLLLLLLLLLl9',
    '.9lLLLLLLLLLwwwwwwLLLLLLLLLl9.',
    '.9lLLLLLLLLLwwwwwwLLLLLLLLLl9.',
    '.9lLLLLLLLLLLwwwwLLLLLLLLLLl9.',
    '.9llLLLLLLLLLwwwwLLLLLLLLLll9.',
    '..9lLLLLLLLLLwwwwLLLLLLLLLl9..',
    '..9lLLLLLLLLLLwwLLLLLLLLLLl9..',
    '..9llLLLLLLLLLwwLLLLLLLLLll9..',
    '...9lLLLLLLLLLLLLLLLLLLLLl9...',
    '...9lLLLLLLLLLLLLLLLLLLLLl9...',
    '...9llLLLLLLLLLLLLLLLLLLll9...',
    '....9lLLLLLLLLLLLLLLLLLLl9....',
    '....9lLLLLLLLLLLLLLLLLLLl9....',
    '....9llLLLLLLLLLLLLLLLLll9....',
    '.....9lLLLLLLLLLLLLLLLLl9.....',
    '.....9llLLLLLLLLLLLLLLll9.....',
    '......9lLLLLLLLLLLLLLLl9......',
    '......9llLLLLLLLLLLLLll9......',
    '.......9llLLLLLLLLLLll9.......',
    '........9lllLLLLLLlll9........',
    '.........999llllll999.........',
    '............999999............'];
  PD.SHARED = { GLINT: GLINT, WISP: WISP, BOLT: BOLT, BUB: BUB, RING: RING, FLAME: FLAME };
  function glint(on, x, y, ph, z) { return { on: on, frames: GLINT, at: [-x, -y], hold: 1, phase: ph || 0, z: z || 'fx', pal: { L: 'bolt' } }; }
  function wisp(on, x, y, ph, col, z) { return { on: on, frames: WISP, at: [-x, -y], hold: 1, phase: ph || 0, z: z || 'fx', pal: col ? { L: col } : null }; }
  function bolt(on, x, y, ph, col, z) { return { on: on, frames: BOLT, at: [-x, -y], hold: 1, phase: ph || 0, z: z || 'fx', pal: col ? { L: col } : null }; }

  /* ================= HATS (anchor: head; 16 x 14 head box) ================= */
  add('bandana', { slot: 'hat', name: 'Deck Bandana', rar: 0, pal: { A: 'grey' }, hairClip: 4, parts: [
    { on: 'head', at: [2, 1], art: [
      '.....oooooooooo.....',
      '...ooAAAAAAAAAAoo...',
      '..oAAAAAAAAAAAAAAo..',
      '.oAAAaAAAAAAAAAAAAo.',
      '.oaaaaaAAAAAAAAAaao.',
      '..ooaaaaaaaaaaaaoo..',
      '....oooooooooooo....'] },
    { on: 'head', at: [5, -3], z: 'hairB', frames: [['.oo....', 'oAAo...', 'oaAAoo.', '.oaAAAo', '..oaaAo', '...oao.', '....o..'], ['.oo....', 'oAAoo..', 'oaAAAo.', '.oaaAAo', '.oaaao.', '.oao...', '..o....']] }] });
  add('gullcap', { slot: 'hat', name: 'Gull Cap', rar: 1, pal: { A: 'white', B: 'green' }, hairClip: 4, parts: [{ on: 'head', at: [1, 3], art: [
    '....oooooooooo.......',
    '..ooAAAAAAAAAAoo.....',
    '.oAAAAAAAAAAAAAAo....',
    '.oAAAAAABBAAAAAAo....',
    'oAAAAAABBBBAAAAAAo...',
    'oaaaaaaaBBaaaaaaaooo.',
    'oBBBBBBBBBBBBBBBBBBBo',
    '.ooooooooooooobbbbbbo',
    '..............oooooo.'] }] });
  add('tricorn', { slot: 'hat', name: 'Tricorn', rar: 2, pal: { A: 'navy', G: 'blue' }, hairClip: 4, parts: [{ on: 'head', at: [4, 5], art: [
    '..........oooo..........',
    '........ooAAAAoo........',
    '......ooAAAAAAAAoo......',
    '.....oAAAAAAAAAAAAo.....',
    '.oo..oAAAAAAAAAAaao..oo.',
    'oGGooAAAAAAAAAAAaaaooGGo',
    'oGGGGGGGGGGGGGGGGGGGGGGo',
    '.og6aAAAAAAAAAAAAAaa6go.',
    '..oo11aaaaaaaaaaaa11oo..',
    '....oooooooooooooooo....'] }] });
  add('corsair', { slot: 'hat', name: 'Stormcaller Hat', rar: 3, pal: { A: 'black', G: 'purple', B: 'violet' }, hairClip: 4, parts: [
    { on: 'head', at: [6, 5], art: [
      '..........oooooooo..........',
      '........ooAAAAAAAAoo........',
      '.......oAAAAAAAAAAAAo.......',
      '.......oAAAAAAAAAAaao.......',
      '......oGGGGGGGGGGGGGGo......',
      '..ooooo6g6g6g6g6g6g66ooooo..',
      '.oAAAAAAAAAAAAAAAAAAAAAAAAo.',
      'oAAAaaaaaaaaaaaaaaaaaaaaaaao',
      '.oo111111aaaaaaaaaa111111oo.',
      '...oooooooooooooooooooooo...'] },
    { on: 'head', at: [9, 13], dz: 1, frames: [[
      '....oooo......',
      '..ooBBBBoo....',
      '.oBBBBBBBBo...',
      'oBBbBBBBBBBo..',
      'oBboobBBBBBBo.',
      'obo..obbBBBBo.',
      '.o....oobBBBo.',
      '........obBBo.',
      '.........obBo.',
      '.........obBo.',
      '..........oo..'], [
      '..oooo........',
      '.oBBBBooo.....',
      'oBBBBBBBBo....',
      'oBbBBBBBBBo...',
      'obooobBBBBBo..',
      '.o...obbBBBBo.',
      '......oobBBBo.',
      '........obBBo.',
      '.........obBo.',
      '.........obBo.',
      '..........oo..']] }] });
  add('sunbicorne', { slot: 'hat', name: 'Sun Admiral Bicorne', rar: 4, pal: { A: 'white', G: 'gold', B: 'gold' }, hairClip: 4, parts: [
    { on: 'head', at: [7, 9], art: [
      '..............oo..............',
      '...........oooGGooo...........',
      '........oooAAAGGAAAooo........',
      '......ooAAAAAGGGGAAAAAoo......',
      '....ooAAAAAAGGwwGGAAAAAAoo....',
      '...oAAAAAAAAGGwwGGAAAAAAAAo...',
      '..oAAAAAAAAAAGGGGAAAAAAAAAAo..',
      '.oAAAAAAAAAAAAGGAAAAAAAAAAaao.',
      'oGGAAAAAAAAAAAAAAAAAAAAAAaaGGo',
      'oGGGGGGGGGGGGGGGGGGGGGGGGGGGGo',
      '.o6666aaaaaaaaaaaaaaaaaa6666o.',
      '..oooo111111111111111111oooo..',
      '......oooooooooooooooooo......'] },
    { on: 'head', at: [9, 9], z: 'hairB', frames: [['.oo..', 'oGGo.', 'o6Go.', '.oGo.', 'oGGGo', 'oG6Go', '.o6o.', '..o..'], ['.oo..', 'oGGo.', 'o6Go.', 'oGo..', 'oGGGo', 'oG6Go', 'o6o..', '.o...']] },
    glint('head', 5, -9, 0), glint('head', 20, -3, 3)] });
  add('krakencrown', { slot: 'hat', name: 'Kraken Crown', rar: 5, pal: { A: 'mythic', G: 'black', L: 'mythic' }, hairClip: 3, parts: [
    { on: 'head', at: [7, 10], art: [
      '....oo...................oo....',
      '...oAAo.................oAAo...',
      '..oAApo....o.......o....opAAo..',
      '.oAAo.....oGo.....oGo.....oAAo.',
      '.oApo....oGGo.ooo.oGGo....opAo.',
      'oAAao....oGGooLLLooGGo....oaAAo',
      'oApao...oGGGoLLwLLoGGGo...oapAo',
      'oAAAaoooGGGGoLwwwLoGGGGoooaAAAo',
      '.oAAAaaoGGGGGoLLLoGGGGGoaaAAAo.',
      '..oAAAAaGGGGGGoooGGGGGGaAAAAo..',
      '...ooAAAGgGgGGGGGGGgGgGAAAoo...',
      '.....ooo666666666666666ooo.....',
      '........ooooooooooooooo........'] },
    wisp('head', 6, -19, 0, 'mythic'), wisp('head', 1, -14, 1, 'mythic'), wisp('head', 11, -14, 2, 'mythic'), glint('head', -6, -9, 2), glint('head', 19, -9, 5)] });

  /* ================= WEAPONS (anchor: handF, held). Blades are drawn pointing up-right; base 'u' / 'r' items are drawn upright / pointing right ================= */
  add('cutlass', { slot: 'weapon', name: 'Rusty Cutlass', rar: 0, pal: { M: 'grey', G: 'brown', C: 'leather' }, glow: 'white', parts: [{ on: 'handF', held: 1, at: [2, 12], art: [
    '............ooo.',
    '..........ooMMo.',
    '.........oMMMmo.',
    '........oMMMmo..',
    '.......oMMMmo...',
    '......oMMMmo....',
    '.....oMMMmo.....',
    '....oMMMmo......',
    '.o.oMMmmo.......',
    'oGooMmmo........',
    '.oGGomo.........',
    '..oGGGo.........',
    '.oCoGGo.........',
    'oCCo.oo.........',
    'oCo.............',
    '.o..............'] }] });
  add('sabre', { slot: 'weapon', name: 'Bosun Sabre', rar: 1, pal: { M: 'steel', G: 'green', A: 'leather' }, glow: 'white', parts: [{ on: 'handF', held: 1, at: [2, 15], art: [
    '................oo.',
    '...............oMo.',
    '..............oMMo.',
    '.............oMMmo.',
    '............oMMmo..',
    '...........oMMmo...',
    '..........oMMmo....',
    '.........oMMmo.....',
    '........oMMmo......',
    '.......oMMmo.......',
    '......oMMmo........',
    '..oo.oMMmo.........',
    '.oGGoMmmo..........',
    '.oGGGomo...........',
    '..oGGGGo...........',
    '.oAoGGGo...........',
    'oAAo.oo............',
    'oAo................',
    '.o.................'] }] });
  add('tidecutter', { slot: 'weapon', name: 'Tidecutter', rar: 2, pal: { M: 'steel', G: 'blue', A: 'navy', L: 'sky' }, glow: 'sky', parts: [{ on: 'handF', held: 1, at: [2, 17], art: [
    '.................oooo.',
    '...............ooLLMo.',
    '..............oLLMMMo.',
    '.............oLLMMMmo.',
    '............oLLMMMmo..',
    '...........oLLMMMmo...',
    '..........oLLMMMmo....',
    '.........oLLMMMmo.....',
    '........oLLMMMmo......',
    '.......oLLMMMmo.......',
    '......oLLMMMmo........',
    '.....oLLMMMmo.........',
    '.oo.oLLMMMmo..........',
    'oGGooLMMMmo...........',
    'oGGGGoMMmo............',
    '.oGGGGomo.............',
    '..oGGGGo..............',
    '.oAoGGGGo.............',
    'oAAo.oGGo.............',
    'oAo...oo..............',
    '.o....................'] }] });
  add('flintlock', { slot: 'weapon', name: 'Twin-Barrel Flintlock', rar: 2, base: 'r', pal: { M: 'steel', G: 'blue', C: 'wood' }, glow: 'fire', parts: [{ on: 'handF', held: 1, at: [2, 4], art: [
    '..ooooooooooooo',
    '.oCCMMMMMMMMMMo',
    'oCCCmmmmmmmmm4o',
    'oCCcoGGoooooooo',
    'oCCcooGo.......',
    'oCco..o........',
    'oCco...........',
    '.oo............'] }] });
  add('reaver', { slot: 'weapon', name: 'Reaver Axe', rar: 3, base: 'u', pal: { M: 'steel', C: 'wood', G: 'purple', L: 'violet' }, glow: 'violet', parts: [{ on: 'handF', held: 1, at: [8, 25], art: [
    '........o........',
    '.......oMo.......',
    '..ooo..oMo..ooo..',
    '.oLMMo.oGo.oMMLo.',
    'oLMMMMooGooMMMMLo',
    'oLMMMMMoGoMMMmmLo',
    'oLMMMMMmGmMMmm4Lo',
    'oLMMMMMmGmMMmm4Lo',
    'oLMMMMMoGoMMmm4Lo',
    'oLMMMMooGoommm4Lo',
    '.oLMmo.oGo.om4Lo.',
    '..ooo..oCo..ooo..',
    '.......oCo.......',
    '.......oCo.......',
    '.......oCo.......',
    '.......oco.......',
    '.......oCo.......',
    '.......oCo.......',
    '.......oCo.......',
    '.......oco.......',
    '.......oCo.......',
    '.......oCo.......',
    '.......oGo.......',
    '.......oCo.......',
    '.......oCo.......',
    '.......oCo.......',
    '.......oco.......',
    '.......oGo.......',
    '........o........'] }] });
  add('sunfang', { slot: 'weapon', name: 'Sunfang', rar: 4, pal: { M: 'white', G: 'gold', A: 'crimson', L: 'gold' }, glow: 'gold', parts: [{ on: 'handF', held: 1, at: [3, 23], art: [
    '.......................ooo.',
    '.....................ooLMo.',
    '....................oLLMMo.',
    '...................oLLMMmo.',
    '..................oLLMMmo..',
    '.................oLLMMmo...',
    '................oLLMMmo....',
    '...............oLLMMmo.....',
    '..............oLLMMmo......',
    '.............oLLMMmo.......',
    '............oLLMMmo........',
    '...........oLLMMmo.........',
    '..........oLLMMmo..........',
    '.........oLLMMmo...........',
    '........oLLMMmo............',
    '.......oLLMMmo.............',
    '..ooo.oLLMMmo..............',
    '.oGGGoLLMMmo...............',
    'oGG6GGoMMmo................',
    'oG6oGGGomo.................',
    '.oooGGGGo..................',
    '...oAoGG6o.................',
    '..oAAAoGGo.................',
    '.oAAAo.oo..................',
    'oGGAo......................',
    'oG6o.......................',
    '.oo........................'] },
    { on: 'handF', held: 1, at: [-13, 13], frames: GLINT, hold: 1 }, { on: 'handF', held: 1, at: [-5, 20], frames: GLINT, hold: 1, phase: 3 }] });
  add('emberfang', { slot: 'weapon', name: 'Emberfang', rar: 5, pal: { M: 'black', G: 'mythic', A: 'black', L: 'mythic' }, glow: 'mythic', parts: [{ on: 'handF', held: 1, at: [3, 26], art: [
    '..........................oooo',
    '........................ooLLLo',
    '......................ooLLwLo.',
    '.....................oLLLwMMo.',
    '..................o.oLLwwMMo..',
    '.................oLoLLwMMMmo..',
    '................oLLLLwMMMmo...',
    '...............oLLLwwMMMmo....',
    '............o.oLLwwMMMMmo.....',
    '...........oLoLLwMMMMmmo......',
    '..........oLLLLwMMMMmoo.......',
    '.........oLLLwwMMMMmo.........',
    '......o.oLLwwMMMMMmo..........',
    '.....oLoLLwMMMMMmmo...........',
    '....oLLLLwMMMMMmoo............',
    '.....oLLwMMMMMmo..............',
    '.....oLwMMMMMmo...............',
    '......oMMMMMmo................',
    '..ooo.oMMMMmo.................',
    '.oGGGooMMMmo..................',
    'oGGLGGGoMmo...................',
    'oGLwLGGGoo....................',
    '.oGLGGGGGo....................',
    '..oooGGGGGo...................',
    '...oAoGGLGo...................',
    '..oAAAoGGo....................',
    '.oAAAo.oo.....................',
    'oGLAo.........................',
    'oGGo..........................',
    '.oo...........................'] },
    { on: 'handF', held: 1, at: [-20, 13], frames: WISP, hold: 1, noRot: 1 }, { on: 'handF', held: 1, at: [-12, 21], frames: WISP, hold: 1, phase: 1 }, { on: 'handF', held: 1, at: [-26, 7], frames: WISP, hold: 1, phase: 2 }] });

  /* ================= TOPS (recolour the torso and arm regions; add collars, tails, capes on chest / hip / back / shoulders) ================= */
  var TAIL = [[
    '.oAAAAAAAAAAAo.',
    'oAAAAAAAAAAAAao',
    'oAAAAAAAAAAAAao',
    'oAAAAAAAAAAAaao',
    'oAAAAAAAAAAaaao',
    'oAaAAAAAAAaaaao',
    'oaaoAAAAaoaaaao',
    '.oo.oooo.ooooo.'], [
    '.oAAAAAAAAAAAo.',
    'oAAAAAAAAAAAAao',
    'oAAAAAAAAAAAAao',
    'oAAAAAAAAAAaaao',
    'oAAAAAAAAAaaao.',
    'oAaAAAAAAaaaao.',
    'oaaoAAAaoaaao..',
    '.oo.oooo.ooo...']];
  var EPAU = ['.oooo.', 'oGGGGo', 'o6g6go', '.o.o.o'];
  add('vest', { slot: 'top', name: 'Open Vest', rar: 0, map: { torso: { A: 'brown', B: 'skin' }, arm: { A: 'skin', B: 'skin' } } });
  add('sailor', { slot: 'top', name: 'Striped Sailor Shirt', rar: 1, pal: { A: 'green' }, map: { torso: { A: 'white', B: 'white' }, arm: { A: 'white', B: 'skin' } }, parts: [
    { on: 'chest', at: [0, 0], art: ['', '', '....oAAo.....', '..AAAoooAAA..', '', '..AAAAAAAAa..', '', '...AAAAAAa...', '', ''] }] });
  add('marine', { slot: 'top', name: 'Harbour Guard Jacket', rar: 2, pal: { A: 'white', G: 'blue', B: 'blue' }, map: { torso: { A: 'white', B: 'blue' }, arm: { A: 'white', B: 'white' } }, parts: [
    { on: 'hip', at: [7, 1], z: 'tail', frames: TAIL }, { on: 'shN', at: [3, 3], z: 'shoulder', art: EPAU }, { on: 'shF', at: [2, 3], z: 'torso', dz: 1, art: EPAU },
    { on: 'chest', at: [0, 0], art: ['', '', '....oo.......', '...oAAo..o...', '...oAAAooAo..', '....oAAGoAo..', '....oAoG.o...', '.....o.G.....', '.......G.....'] }] });
  add('captain', { slot: 'top', name: 'Corsair Captain Coat', rar: 3, pal: { A: 'purple', G: 'gold', B: 'violet' }, map: { torso: { A: 'purple', B: 'white' }, arm: { A: 'purple', B: 'purple' } }, parts: [
    { on: 'hip', at: [8, 1], z: 'tail', frames: [[
      '..oAAAAAAAAAAAo..',
      '.oAAAAAAAAAAAAao.',
      '.oAAAAAAAAAAAAao.',
      'oAAAAAAAAAAAAaaao',
      'oAAAAAAAAAAAAaaao',
      'oAAAAAAAAAAAaaaao',
      'oAAAAAAAAAAAaaa1o',
      'oAAaAAAAAAAaaaa1o',
      'oAaaAAAAAAAaaa11o',
      'oBBBBBaAAaBBBBBBo',
      'obbbbooaaoobbbbbo',
      '.oooo..oo..ooooo.'], [
      '..oAAAAAAAAAAAo..',
      '.oAAAAAAAAAAAAao.',
      '.oAAAAAAAAAAAAao.',
      'oAAAAAAAAAAAAaaao',
      'oAAAAAAAAAAAAaaao',
      'oAAAAAAAAAAAaaao.',
      'oAAAAAAAAAAaaa1o.',
      'oAAaAAAAAAaaaa1o.',
      'oAaaAAAAAAaaa11o.',
      'oBBBBBaAaBBBBBo..',
      'obbbbooaoobbbbo..',
      '.oooo..o..oooo...']] },
    { on: 'shN', at: [4, 4], z: 'shoulder', art: ['.ooooo.', 'oGGGGGo', 'oG6g6go', 'o6o6o6o', '.o.o.o.'] }, { on: 'shF', at: [2, 4], z: 'torso', dz: 1, art: ['.ooooo.', 'oGGGGGo', 'oG6g6go', 'o6o6o6o', '.o.o.o.'] },
    { on: 'chest', at: [1, 1], art: ['.ooo......ooo..', 'oAAAo....oAAAo.', 'oAAAAo...oAAao.', '.oAAAo..oAAao..', '..oAAo..oAao...', '..oaaG..Gao....', '...oaG..Go.....', '...oaG..Go.....', '....o....o.....'] }] });
  var CAPE = [
    '......oooooooooooooo......',
    '....ooAAAAAAAAAAAAAAoo....',
    '...oAAAAAAAAAAAAAAAAAAo...',
    '..oAAAAAAAAAAAAAAAAAAAAo..',
    '..oAAAAAAAAAAAAAAAAAAAAo..',
    '.oAAAAAAAAAAAAAAAAAAAAAAo.',
    '.oAAAAAAAAAAAAAAAAAAAAaAo.',
    '.oAAAAAAAAAAAAAAAAAAAAaAo.',
    '.oAAAAAAAAAAAAAAAAAAAaaAo.',
    'oAAAAAAAAAAAAAAAAAAAAaaAAo',
    'oAAAAAAAAAAAAAAAAAAAAaaaAo',
    'oAAAAAAAAAAAAAAAAAAAaaaaAo',
    'oAAAAAAAAAAAAAAAAAAAaaaaAo',
    'oAAAaAAAAAAAAAAAAAAaaaaaAo',
    'oAAAaAAAAAAAAAAAAAAaaaaaAo',
    'oAAaaAAAAAAAAAAAAAaaaaaaAo',
    'oAAaaAAAAAAAAAAAAAaaaaa1Ao',
    'oAAaaAAAAAAAAAAAAaaaaaa1Ao',
    'oAaaaAAAAAAAAAAAAaaaaa11Ao',
    'oAaaaAAAAAAAAAAAaaaaaa11Ao',
    'oAaaaaAAAAAAAAAAaaaaa111Ao',
    'oGGGGGGGGGGGGGGGGGGGGGGGGo',
    'o666666666666666666666666o',
    '.ooooooooooooooooooooooo..'];
  add('sunmantle', { slot: 'top', name: 'Sun Admiral Mantle', rar: 4, pal: { A: 'white', G: 'gold', B: 'gold' }, map: { torso: { A: 'gold', B: 'white' }, arm: { A: 'white', B: 'skin' } }, parts: [
    { on: 'back', at: [7, 3], z: 'cape', art: CAPE, flipSway: 1 },
    { on: 'shN', at: [5, 5], z: 'shoulder', art: ['..ooooo.', '.oGGGGGo', 'oGGG6g6o', 'oG6g6g6o', 'o6o6o6o.', 'oGoGoGo.', '.o.o.o..'] }, { on: 'shF', at: [2, 5], z: 'torso', dz: 1, art: ['.ooooo..', 'oGGGGGo.', 'o6g6GGGo', 'o6g6g6Go', '.o6o6o6o', '.oGoGoGo', '..o.o.o.'] },
    { on: 'chest', at: [0, 0], art: ['', '', '....o...o....', '...oGo.oGo...', '...oGGoGGo...', '....oGGGo....', '....oG6Go....', '.....o6o.....', '.....oGo.....'] },
    glint('shN', -4, -6, 1), glint('back', 16, 12, 4, 'legs')] });
  add('abysscloak', { slot: 'top', name: 'Abyss Warlord Cloak', rar: 5, pal: { A: 'black', G: 'mythic', B: 'mythic', L: 'mythic' }, map: { torso: { A: 'black', B: 'skin' }, arm: { A: 'black', B: 'black' } }, parts: [
    { on: 'back', at: [10, 9], z: 'cape', flipSway: 1, art: [
      '...oo......................oo...',
      '..oAAo....................oAAo..',
      '..oAAAo..................oAAAo..',
      '..oAAAAo................oAAAAo..',
      '..oAAAAAoo............ooAAAAAo..',
      '..oAGAAAAAoooooooooooooAAAAGAo..',
      '..oAGGAAAAAAAAAAAAAAAAAAAAGGAo..',
      '...oAGGAAAAAAAAAAAAAAAAAAGGAo...',
      '...oAAGAAAAAAAAAAAAAAAAAAGAAo...',
      '..oAAAAAAAAAAAAAAAAAAAAAAAAAAo..',
      '..oAAAAAAAAAAAAAAAAAAAAAAAAaAo..',
      '.oAAAAAAAAAAAAAAAAAAAAAAAAAaAAo.',
      '.oAAAAAAAAAAAAAAAAAAAAAAAAaaAAo.',
      '.oAAAAAAAAAAAAAAAAAAAAAAAAaaAAo.',
      '.oAAAAAAAAAAAAAAAAAAAAAAAaaaAAo.',
      'oAAAAAAAAAAAAAAAAAAAAAAAAaaaAAAo',
      'oAAAAAAAAAAAAAAAAAAAAAAAaaaaAAAo',
      'oAAAaAAAAAAAAAAAAAAAAAAAaaaaAAAo',
      'oAAAaAAAAAAAAAAAAAAAAAAaaaaaAAAo',
      'oAAaaAAAAAAAAAAAAAAAAAAaaaaaaAAo',
      'oAAaaAAAAAAAAAAAAAAAAAaaaaaa1AAo',
      'oAAaaAAAAAAAAAAAAAAAAAaaaaaa1AAo',
      'oAaaaAAAAAAAAAAAAAAAAaaaaaa11AAo',
      'oAaaaaAAAAAAAAAAAAAAAaaaaaa11AAo',
      'oAaaaaAAAAAAAAAAAAAAaaaaaa111AAo',
      'oLLaaaAAAAoAAAAAAoAAaaaaoa111LLo',
      'oLLLoaAAAo.oAAAAo.oAaaao.o11LLLo',
      '.oLo.oLLo..oLLLLo..oLLLo..oLLLo.',
      '..o...oo....oooo....ooo....ooo..'] },
    { on: 'shN', at: [6, 7], z: 'shoulder', art: ['...o.....', '..oGo....', '.oGGGoo..', 'oGGGGGGo.', 'oG6GGG6Go', 'o66G6G66o', '.o6o6o6o.', '..o.o.o..'] }, { on: 'shF', at: [2, 7], z: 'torso', dz: 1, art: ['.....o...', '....oGo..', '..ooGGGo.', '.oGGGGGGo', 'oG6GGG6Go', 'o66G6G66o', '.o6o6o6o.', '..o.o.o..'] },
    { on: 'chest', at: [0, 0], art: ['', '', '..oG.....Go..', '..oGG...GGo..', '...oG...Go...', '', '', '', '', '..oGGGLGGGo..', '..o6GLwLG6o..'] },
    wisp('back', -9, 4, 0, 'mythic', 'cape'), wisp('back', 17, 6, 2, 'mythic', 'cape')] });

  /* ================= BOTTOMS (recolour thigh A, shin B, boot C; add sashes and plates on the hip) ================= */
  add('shorts', { slot: 'bottom', name: 'Deck Shorts', rar: 0, map: { legs: { A: 'bone', B: 'skin', C: 'leather' } } });
  add('slacks', { slot: 'bottom', name: 'Rolled Slacks', rar: 1, pal: { A: 'green' }, map: { legs: { A: 'tan', B: 'tan', C: 'brown' } }, parts: [{ on: 'hip', at: [5, 1], z: 'chest', art: ['oooooooooo', 'oAAAAAAAao', 'ooooooAAo.', '.....oAao.', '.....oao..', '......o...'] }] });
  add('guardtrousers', { slot: 'bottom', name: 'Harbour Guard Trousers', rar: 2, pal: { G: 'blue' }, map: { legs: { A: 'navy', B: 'black', C: 'black' } }, parts: [{ on: 'hip', at: [5, 1], z: 'chest', art: ['ooooooooooo', 'oGGGGwwGGGo', 'ooooooooooo'] }] });
  add('breeches', { slot: 'bottom', name: 'Buccaneer Breeches', rar: 3, pal: { A: 'purple', G: 'gold' }, map: { legs: { A: 'black', B: 'leather', C: 'leather' } }, parts: [
    { on: 'hip', at: [5, 1], z: 'chest', art: ['oooooooooo.', 'oAAAAAAGAao', 'oaaaaaaGaao', '.ooooooooo.'] },
    { on: 'hip', at: [9, -1], z: 'armN', dz: -1, frames: [['.ooo.', 'oAAAo', 'oAAao', 'oAAao', 'oAaao', 'oAaao', 'oAao.', 'oao..', '.o...'], ['.ooo.', 'oAAAo', 'oAAao', '.oAAao', '.oAaao', '.oAaao', '..oAao', '..oao.', '...o..']] }] });
  add('greaves', { slot: 'bottom', name: 'Gilded Greaves', rar: 4, pal: { G: 'gold', A: 'white' }, map: { legs: { A: 'white', B: 'gold', C: 'gold' } }, parts: [
    { on: 'hip', at: [8, 1], z: 'chest', art: ['.ooooooooooooo..', 'oGGGGGGGwwGGGGo.', 'oG6oooooooooo6Go', 'oGG6o.......oGG6o', 'oG66o.......oG66o', 'o66o.........o66o', '.oo...........oo.'] }, glint('ground', -9, -6, 2, 'fx')] });
  add('faulds', { slot: 'bottom', name: 'Abyssal Faulds', rar: 5, pal: { G: 'mythic', A: 'black', L: 'mythic' }, map: { legs: { A: 'black', B: 'mythic', C: 'black' } }, parts: [
    { on: 'hip', at: [9, 1], z: 'chest', art: ['..ooooooooooooo...', '.oAAAGGLwLGGAAAo..', 'oAAGoooooooooGAAo.', 'oAGGo.......oAGGAo', 'oAGo.........oAGAo', 'oGo...........oGAo', 'oo.............oGo', 'o...............oo'] },
    wisp('ground', -13, -9, 0, 'mythic', 'auraF'), wisp('ground', 9, -9, 2, 'mythic', 'auraF')] });

  /* ================= OFF-HAND (anchor: handN) ================= */
  add('buckler', { slot: 'off', name: 'Plank Buckler', rar: 0, pal: { C: 'wood', M: 'grey' }, noFingers: 1, parts: [{ on: 'handN', at: [5, 6], art: [
    '...oooo...', '.ooCCCCoo.', '.oCCcCCCco', 'oCCCcCCCco', 'oCCMMMCCco', 'oCCMmMCCco', 'oCCMMMCcco', 'oCCCcCCcco', '.oCCcCcco.', '.ooccccoo.', '...oooo...'] }] });
  add('lantern', { slot: 'off', name: 'Storm Lantern', rar: 1, pal: { M: 'iron', G: 'green', L: 'bolt' }, noFingers: 1, parts: [{ on: 'handN', at: [3, 0], frames: [
    ['..ooo..', '.oMMMo.', '.oMoMo.', '.oMMMo.', 'oGGGGGo', 'oLLwLLo', 'oLwwwLo', 'oLLwLLo', 'oGGGGGo', '.ooooo.'], ['..ooo..', '.oMMMo.', '.oMoMo.', '.oMMMo.', 'oGGGGGo', 'oLLLLLo', 'oLLwLLo', 'oLwwwLo', 'oGGGGGo', '.ooooo.']] },
    { on: 'handN', at: [5, -2], z: 'auraB', frames: [['...lllll...', '.ll.....ll.', 'l.........l', 'l.........l', 'l.........l', '.ll.....ll.', '...lllll...'], ['...........', '...lllll...', '.ll.....ll.', '.l.......l.', '.ll.....ll.', '...lllll...', '...........']], pal: { L: 'bolt' } }] });
  add('offpistol', { slot: 'off', name: 'Boarding Pistol', rar: 2, base: 'r', pal: { M: 'steel', G: 'blue', C: 'wood' }, parts: [{ on: 'handN', held: 1, at: [2, 4], art: [
    '..oooooooooo', '.oCCMMMMMMMo', 'oCCCmmmmmm4o', 'oCCcoGGooooo', 'oCCcooGo....', 'oCco..o.....', '.oo.........'] }] });
  add('towershield', { slot: 'off', name: 'Reaver Tower Shield', rar: 3, pal: { M: 'iron', G: 'purple', A: 'black' }, noFingers: 1, parts: [{ on: 'handN', at: [6, 10], art: [
    '..o.......o..', '.oGo.ooo.oGo.', 'oGGGoGGGoGGGo', 'oGAAAAAAAAAGo', 'oGAAAAAAAAaGo', 'oGAAAMMMAAaGo', 'oGAAMMmMMAaGo', 'oGAAMmGmMAaGo', 'oGAAMMmMMAaGo', 'oGAAAMMMAaaGo', 'oGAAAAAAAaaGo', 'oGAAAAAAaaaGo', '.oGAAAAAaaGo.', '.oGAAAAaaaGo.', '..oGAAaaaGo..', '...oGGaGGo...', '....ooGoo....', '......o......'] }] });
  add('sunaegis', { slot: 'off', name: 'Sun Aegis', rar: 4, pal: { M: 'white', G: 'gold', A: 'white', L: 'gold' }, noFingers: 1, parts: [{ on: 'handN', at: [8, 11], art: [
    '......ooo......', '..oo.oGGGo.oo..', '.oGGoGGGGGoGGo.', 'oGGGGGGGGGGGGGo', 'oG6AAAAAAAAA6Go', 'oG6AAAAGAAAA6Go', 'oG6AAGAGAGAa6Go', 'oG6AAAGLGAAa6Go', 'oG6AGGLwLGGa6Go', 'oG6AAAGLGAAa6Go', 'oG6AAGAGAGaa6Go', 'oG6AAAAGAAaa6Go', '.oG6AAAAAaa6Go.', '.oG6AAAAaaa6Go.', '..oG6AAaaa6Go..', '...oG66a66Go...', '....ooG6Goo....', '......ooo......'] },
    glint('handN', -7, -13, 0), glint('handN', 3, 2, 3)] });

  /* ================= TRINKETS ================= */
  add('shell', { slot: 'trinket', name: 'Shell Necklace', rar: 0, pal: { B: 'bone' }, parts: [{ on: 'chest', any: 1, at: [-3, -2], art: ['o.....o', '.o...o.', '..oBo..', '..oBo..', '...o...'] }] });
  add('scarf', { slot: 'trinket', name: 'Lookout Scarf', rar: 1, pal: { A: 'green' }, parts: [
    { on: 'head', at: [0, -11], z: 'trinket', art: ['..oooooooooooo..', '.oAAAAAAAAAAAAo.', '.oaaAAAAAAAAaao.', '..oooooooooooo..'] },
    { on: 'head', at: [8, -11], z: 'hairB', frames: [['....oooooo', '.ooAAAAAAo', 'oAAAAaaaao', 'oAaaooooo.', '.oo.......'], ['.oo.......', 'oAAooooooo', 'oAAAAAAAAo', '.oaaaaaaao', '..ooooooo.']] }] });
  add('satchel', { slot: 'trinket', name: 'Chart Satchel', rar: 2, pal: { C: 'leather', G: 'blue', B: 'bone' }, parts: [
    { on: 'chest', at: [0, 0], art: ['', '', '.........C...', '........C3...', '.......C3....', '......C3.....', '.....C3......', '....C3.......', '...C3........'] },
    { on: 'hip', at: [10, 3], z: 'armN', dz: -2, art: ['..oooo...', '.oBBBBo..', 'oooooooo.', 'oCCCCCCo.', 'oCGGGCco.', 'oCGwGCco.', 'oCCCCcco.', '.oooooo..'] }] });
  add('parrot', { slot: 'trinket', name: 'Stormwing Parrot', rar: 3, pal: { A: 'purple', B: 'violet', G: 'gold' }, parts: [{ on: 'shN', at: [6, 12], z: 'shoulder', dz: 2, frames: [[
    '...oooo...', '..oAAAAo..', '.oAAAkwo..', '.oAAAAAGo.', '.oAAAAGGGo', '.oBAAAoo..', 'oBBAAAo...', 'oBBBAAo...', 'oBBBAAo...', '.oBBAo....', '.obBoo....', 'obo.G.G...', '.o........'], [
    '...oooo...', '..oAAAAo..', '.oAAAkwo..', '.oAAAAAGo.', '.oAAAAGGGo', '.oBAAAoo..', 'oBBAAAo...', 'oBBBAAo...', 'oBBBAAo...', '.oBBAo....', '.obBoo....', 'obo.G.G...', '.o........'], [
    '.o.oooo...', 'oBoAAAAo..', 'oBBAAkwo..', 'oBBAAAAGo.', 'oBBAAAGGGo', 'oBBAAAoo..', '.oBAAAo...', '.oAAAAo...', '.oAAAAo...', '..oAAo....', '.obboo....', 'obo.G.G...', '.o........']], hold: 3 }] });
  add('banner', { slot: 'trinket', name: 'Golden Tide Banner', rar: 4, pal: { A: 'gold', G: 'gold', C: 'wood', B: 'white' }, parts: [{ on: 'back', at: [16, 24], z: 'cape', dz: 2, frames: [[
    '.oo...............', 'oGGo..............', '.oCoooooooooooo...', '.oCoAAAAAAAAAAAoo.', '.oCoAAAABAAAAAAAAo', '.oCoAAABBBAAAAAaao', '.oCoAABBBBBAAAAao.', '.oCoAAABBBAAAAao..', '.oCoAAAABAAAAAAao.', '.oCoAAAAAAAAAAAaao', '.oCoaaaaaaaaoooooo', '.oCooooooooo......', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oo...............'], [
    '.oo...............', 'oGGo..............', '.oCooooooooooo....', '.oCoAAAAAAAAAAoo..', '.oCoAAAABAAAAAAAo.', '.oCoAAABBBAAAAAAao', '.oCoAABBBBBAAAAaao', '.oCoAAABBBAAAAAao.', '.oCoAAAABAAAAAao..', '.oCoAAAAAAAAAAaao.', '.oCoaaaaaaaaaooooo', '.oCoooooooooo.....', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oCo..............', '.oo...............']], hold: 3 },
    glint('back', -14, -22, 2, 'hairB')] });
  var PEARL = ['.ooo.', 'oLwLo', 'oLLLo', 'olLlo', '.ooo.'];
  add('pearls', { slot: 'trinket', name: 'Sea-King Pearls', rar: 5, pal: { L: 'mythic' }, parts: [
    { on: 'centre', art: PEARL, at: [2, 2], path: [[-14, -2, 1], [-10, 3, 1], [-2, 5, 1], [7, 4, 1], [13, 0, 1], [9, -5, 0], [0, -7, 0], [-9, -6, 0]] },
    { on: 'centre', art: PEARL, at: [2, 2], phase: 3, path: [[-14, -2, 1], [-10, 3, 1], [-2, 5, 1], [7, 4, 1], [13, 0, 1], [9, -5, 0], [0, -7, 0], [-9, -6, 0]] },
    { on: 'centre', art: PEARL, at: [2, 2], phase: 6, path: [[-14, -2, 1], [-10, 3, 1], [-2, 5, 1], [7, 4, 1], [13, 0, 1], [9, -5, 0], [0, -7, 0], [-9, -6, 0]] }] });

  /* ================= POWER AURAS (hand-drawn wisps, bolts and one big flame, placed by hand around the figure) ================= */
  function bub(x, y, ph) { return { on: 'ground', frames: BUB, at: [-x, -y], hold: 2, phase: ph, z: 'auraF', pal: { L: 'sea' } }; }
  add('mist', { slot: 'aura', name: 'Sea Mist', rar: 1, glow: 'sea', parts: [bub(-13, -14, 0), bub(10, -20, 3), bub(-8, -34, 5), bub(13, -38, 2), bub(-15, -44, 6), bub(4, -50, 1),
    { on: 'ground', frames: RING, at: [18, 3], z: 'auraB', hold: 3, pal: { L: 'sea' } }] });
  add('static', { slot: 'aura', name: 'Static Charge', rar: 2, glow: 'bolt', parts: [bolt('ground', -17, -22, 0, 'sky', 'auraF'), bolt('ground', 10, -36, 2, 'sky', 'auraF'), bolt('ground', -12, -46, 1, 'sky', 'auraB'), bolt('ground', 13, -14, 3, 'sky', 'auraF'), bolt('ground', -3, -56, 2, 'sky', 'auraB'),
    { on: 'ground', frames: RING, at: [18, 3], z: 'auraB', hold: 2, pal: { L: 'sky' } }] });
  function flame(col, dy) { return { on: 'ground', art: FLAME, at: [15, 39 + (dy || 0)], z: 'auraB', flipSway: 1, pal: { L: col } }; }
  add('will', { slot: 'aura', name: 'Black Will', rar: 3, glow: 'violet', parts: [flame('dark', 8), wisp('ground', -18, -30, 0, 'violet', 'auraF'), wisp('ground', 14, -24, 1, 'violet', 'auraF'), wisp('ground', -15, -12, 2, 'violet', 'auraF'), wisp('ground', 11, -44, 2, 'violet', 'auraB')] });
  add('sunfire', { slot: 'aura', name: 'Sunfire', rar: 4, glow: 'gold', parts: [flame('gold', 12), { on: 'ground', frames: RING, at: [18, 3], z: 'auraB', hold: 2, pal: { L: 'gold' } },
    wisp('ground', -20, -34, 0, 'fire', 'auraF'), wisp('ground', 16, -28, 1, 'fire', 'auraF'), wisp('ground', -17, -14, 2, 'fire', 'auraF'), wisp('ground', 13, -12, 0, 'fire', 'auraF'), glint('ground', -22, -50, 1, 'auraF'), glint('ground', 18, -56, 4, 'auraF')] });
  add('tempest', { slot: 'aura', name: 'Crimson Tempest', rar: 5, glow: 'mythic', parts: [flame('mythic', 16), { on: 'ground', frames: RING, at: [18, 3], z: 'auraB', hold: 1, pal: { L: 'mythic' } },
    bolt('ground', -24, -40, 0, 'mythic', 'auraF'), bolt('ground', 18, -52, 2, 'mythic', 'auraF'), bolt('ground', 16, -18, 1, 'mythic', 'auraF'), bolt('ground', -21, -16, 3, 'mythic', 'auraF'),
    wisp('ground', -16, -58, 0, 'blood', 'auraB'), wisp('ground', 10, -64, 1, 'blood', 'auraB'), wisp('ground', -4, -66, 2, 'blood', 'auraB')] });


  add('tyranthat', { slot: 'hat', name: "Commodore's Bicorne", rar: 4, foeOnly: 1, pal: { A: 'black', G: 'gold', B: 'crimson' }, parts: [{ on: 'head', at: [8, 11], art: [
    '.................oooo.................',
    '.............ooooAAAAoooo.............',
    '..........oooAAAAAAAAAAAAooo..........',
    '.......oooAAAAAAAGGGGAAAAAAAooo.......',
    '.....ooAAAAAAAAAGGwwGGAAAAAAAAAoo.....',
    '...ooAAAAAAAAAAAGwGGwGAAAAAAAAAAAoo...',
    '..oAAAAAAAAAAAAAGGwwGGAAAAAAAAAAAAAo..',
    '.oAAAAAAAAAAAAAAAGGGGAAAAAAAAAAAAAAAo.',
    'oGGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaaGGo',
    'oGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGo',
    'o666BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB666o',
    '.oooobbbbbbbbbbbbbbbbbbbbbbbbbbbboooo.',
    '.....oooooooooooooooooooooooooooo.....'] }] });
  add('trident', { slot: 'weapon', name: 'Reef Trident', rar: 2, base: 'u', pal: { M: 'gold', C: 'teal', G: 'gold' }, glow: 'sea', parts: [{ on: 'handF', held: 1, at: [5, 26], art: [
    '.o...o...o.', 'oMo.oMo.oMo', 'oMo.oMo.oMo', 'oMo.oMo.oMo', 'oMmooMooMmo', 'oMmmMMMmm4o', '.oommMm4oo.', '...oGMGo...', '....oCo....', '....oCo....', '....oCo....', '....oco....', '....oCo....', '....oCo....', '....oCo....', '....oco....', '....oCo....', '....oCo....', '....oCo....', '....oco....', '....oCo....', '....oCo....', '....oCo....', '....oco....', '....oCo....', '....oCo....', '....oCo....', '....oco....', '....oGo....', '.....o.....'] }] });
  add('knuckles', { slot: 'weapon', name: 'Spiked Knuckles', rar: 1, noFingers: 1, pal: { M: 'iron' }, glow: 'white', parts: [
    { on: 'handF', at: [3, 3], art: ['..o.o.o.', '.oMoMoMo', 'oMMMMMMo', 'oMmmmm4o', 'oMmmmm4o', '.oooooo.'] }, { on: 'handN', at: [4, 1], z: 'off', art: ['.oooooo.', 'oMMMMMMo', 'oMmmmm4o', 'oMmmmm4o', '.oMoMoMo', '..o.o.o.'] }] });
  PD.bySlot = function (slot) { var T = PD.ITEMS; return Object.keys(T).filter(function (k) { return T[k].slot === slot && !T[k].foeOnly; }).sort(function (a, b) { return (T[a].rar || 0) - (T[b].rar || 0); }); };
})();
