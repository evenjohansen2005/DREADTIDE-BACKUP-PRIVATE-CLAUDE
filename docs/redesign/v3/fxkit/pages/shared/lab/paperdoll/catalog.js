/* catalog.js: THE GAME'S LIST, following docs/research/2026-12-14-character-and-equipment.md (sections 3 to 5).
   Slots: HAT, COAT (carries the legs' colours), BOOTS, TRINKET (worn: neck | belt | back | shoulder | off-hand) + the rolled WEAPON (nine shapes) + the fruit's AURA.
   The rarity ladder is in the data: every piece says what its step ADDS (plain, trim, silhouette, motion, effect, living). "n" = the number in the design list. */
(function () {
  'use strict';
  var PD = window.PD, A = PD.art, OLD = PD.ITEMS, SH = PD.SHARED, add = PD.addItem;
  PD.ITEMS = {};
  PD.SLOTS = ['hat', 'coat', 'boots', 'trinket', 'weapon', 'aura'];
  PD.LADDER = ['plain shape', '+ trim', '+ silhouette piece', '+ motion', '+ looping effect', '+ living part'];
  function old(id, i) { return OLD[id].parts[i || 0]; }
  function glint(on, x, y, ph, col) { return { on: on, frames: SH.GLINT, at: [-x, -y], hold: 1, phase: ph || 0, z: 'fx', pal: { L: col || 'bolt' } }; }
  function wisp(on, x, y, ph, col, z) { return { on: on, frames: SH.WISP, at: [-x, -y], hold: 1, phase: ph || 0, z: z || 'fx', pal: { L: col } }; }
  var PLUME = old('corsair', 1).frames;

  /* ============ HATS ============ */
  add('bandana', { slot: 'hat', n: 1, name: 'Tar-Stained Bandana', rar: 0, pal: { A: 'grey' }, hairClip: 4, parts: [old('bandana', 0), old('bandana', 1), Object.assign({}, old('bandana', 1), { at: [6, -5], phase: 4 })] });
  add('kepi', { slot: 'hat', n: 3, name: 'Harbour Guard Kepi', rar: 1, pal: { A: 'white', B: 'bronze' }, hairClip: 4, parts: [old('gullcap', 0), glint('head', 6, 1, 0)] });
  add('tricorn', { slot: 'hat', n: 4, name: 'Gull-Feather Tricorn', rar: 2, pal: { A: 'navy', G: 'blue', B: 'white' }, hairClip: 4, parts: [old('tricorn', 0), { on: 'head', at: [7, 10], dz: 1, frames: PLUME }] });
  add('bellcrown', { slot: 'hat', n: 7, name: "Bell-Ringer's Crown", rar: 3, pal: { G: 'bronze', M: 'iron', A: 'purple' }, hairClip: 4, parts: [
    { on: 'head', at: [1, 7], art: [
      '.......oooo.......',
      '......oGGGGo......',
      '.....oGGGGGGo.....',
      '....oGwGGGGGGo....',
      '...oGGwGGGGGG6o...',
      '...oGGGGGGGGG6o...',
      '..oGGGGGGGGGG66o..',
      '..oGGGGGGGGGG66o..',
      '.oAAAAAAAAAAAAAAo.',
      'oGGGGGGGGGGGG6666o',
      'o6666666666666666o',
      '.oooooooooooooooo.'] },
    { on: 'head', at: [4, -4], z: 'hairB', hold: 3, frames: [['..oo.', '.oMo.', '.oMo.', 'oMMMo', 'oMm4o', '.ooo.'], ['.oo..', '.oMo.', 'oMo..', 'oMMMo', 'oMm4o', '.ooo.'], ['..oo.', '.oMo.', '.oMo.', 'oMMMo', 'oMm4o', '.ooo.'], ['...oo', '..oMo', '..oMo', '.oMMMo', '.oMm4o', '..ooo.']] }] });
  add('stormhat', { slot: 'hat', n: 8, name: "Stormcaller's Cocked Hat", rar: 4, pal: { A: 'black', G: 'gold', B: 'gold' }, hairClip: 4, parts: [old('sunbicorne', 0),
    { on: 'head', at: [1, 19], z: 'fx', path: [[0, 0], [0, 0], [0, 0], [1, 0], [1, 0], [1, 0], [0, 0], [-1, 0], [-1, 0], [-1, 0]], art: ['....wwww..www.....', '..wwWWWWwwWWWww...', '.wWWWWWWWWWWWWWww.', 'wWWWWWWWWWWWWWWWWw', '.mWWWWmmWWWWWmmWm.', '..mmmm..mmmmm..m..'] },
    { on: 'head', at: [0, 12], z: 'hairB', hold: 1, pal: { L: 'sea' }, frames: [['..L......L....L..', '..L..L...L....L..', '.....L......L....', '.L......L...L....', '.L......L......L.'], ['.L......L......L.', '..L......L....L..', '..L..L...L....L..', '.....L......L....', '.L......L...L....'], ['.L......L...L....', '.L......L......L.', '..L......L....L..', '..L..L...L....L..', '.....L......L....']] },
    { on: 'head', at: [-6, 11], z: 'fx', hold: 1, pal: { L: 'bolt' }, frames: SH.BOLT.concat([['.'], ['.'], ['.'], ['.'], ['.'], ['.'], ['.'], ['.']]) }] });
  add('kraken', { slot: 'hat', n: 10, name: "The Kraken's Regard", rar: 5, pal: { A: 'mythic', G: 'crimson', L: 'bolt' }, hairClip: 3, parts: [old('krakencrown', 0),
    { on: 'head', at: [-5, 6], dz: 1, hold: 6, frames: [['.ooooo.', 'owwwkko', 'owwwkko', '.ooooo.'], ['.ooooo.', 'owwkkwo', 'owwkkwo', '.ooooo.'], ['.ooooo.', 'okkwwwo', 'okkwwwo', '.ooooo.'], ['.ooooo.', 'owwkkwo', 'owwkkwo', '.ooooo.'], ['.......', '.ooooo.', 'oAAAAAo', '.ooooo.']] },
    { on: 'head', at: [8, 9], z: 'hairB', hold: 4, frames: [['..oo.', '.oAAo', 'oApo.', 'oAo..', '.oAo.', '..oAo', '..oAo'], ['.oo..', 'oAAo.', 'oApo.', '.oAo.', '.oAo.', '..oAo', '..oAo']] },
    { on: 'head', at: [-19, 9], z: 'hairB', hold: 4, phase: 2, frames: [['.oo..', 'oAAo.', '.opAo', '..oAo', '.oAo.', 'oAo..', 'oAo..'], ['..oo.', '.oAAo', '.opAo', '.oAo.', '.oAo.', 'oAo..', 'oAo..']] }] });

  /* ============ COATS (recolour torso, arms and the legs' cloth; add collars, tails, capes, packs) ============ */
  add('vest', { slot: 'coat', n: 11, name: 'Sailcloth Vest', rar: 0, map: { torso: { A: 'bone', B: 'skin', C: 'tan' }, arm: { A: 'skin', B: 'skin' }, legs: { A: 'brown' } } });
  add('peacoat', { slot: 'coat', n: 13, name: "Dockmaster's Peacoat", rar: 1, pal: { G: 'bronze' }, map: { torso: { A: 'navy', B: 'navy', C: 'leather' }, arm: { A: 'navy', B: 'navy' }, legs: { A: 'grey' } }, parts: [
    { on: 'chest', at: [0, 0], art: ['', '', '....oo.oo....', '...o1o.o1o...', '....G.o.G....', '......o......', '....G.o.G....', '......o......', '....G.o.G....'] }, glint('chest', 2, 2, 0)] });
  add('privateer', { slot: 'coat', n: 15, name: "Privateer's Long Coat", rar: 2, pal: { A: 'crimson', G: 'blue', B: 'blue' }, map: { torso: { A: 'crimson', B: 'white', C: 'leather' }, arm: { A: 'crimson', B: 'crimson' }, legs: { A: 'bone' } }, parts: [
    old('captain', 0), old('captain', 3), { on: 'head', at: [-1, -9], z: 'hairB', art: ['oo..........oo', 'oAo........oAo', 'oAAo......oAAo', 'oAAAo....oAAAo', '.oooo....oooo.'] }] });
  add('powdercoat', { slot: 'coat', n: 17, name: 'Powder-Monkey Bandolier Coat', rar: 3, pal: { A: 'olive', G: 'purple', C: 'wood', M: 'iron', L: 'ember' }, map: { torso: { A: 'olive', B: 'bone', C: 'purple' }, arm: { A: 'olive', B: 'skin' }, legs: { A: 'black' } }, parts: [
    old('marine', 0), { on: 'chest', at: [0, 0], art: ['', '', '..G..........', '..6GC........', '...6GC.......', '....6GC......', '.....6GC.....', '......6GC....', '.......6G....'] },
    { on: 'back', any: 1, at: [7, 1], z: 'cape', dz: 2, art: ['..oooo..oooo.', '.oCCCCooCCCCo', '.oMMMMooMMMMo', '.oCCCCooCCCCo', '.oCCCcooCCCco', '.oMMMMooMMMMo', '.oCCCcooCCCco', '..oooo..oooo.'] },
    { on: 'back', any: 1, at: [9, 6], z: 'cape', dz: 3, hold: 1, frames: [['..l..', '.lLl.', 'lLwLl', '.lLl.', '..o..', '..o..'], ['.....', '..L..', '.LwL.', '..L..', '..o..', '..o..'], ['.l.l.', '..L..', 'lLwLl', '..L..', '.lol.', '..o..']] }] });
  var HEM = [['L.L..L.L..L.L..L.L..L.L.', '.L..L....L..L.....L..L..', '..L....L......L.L....L..', '.....L....L.........L...'], ['.L..L.L..L.L..L.L..L.L.L', 'L.L..L.L..L....L.L..L...', '.L......L..L.L.....L..L.', '...L........L....L......'], ['L.L.L..L.L.L.L..L.L.L.L.', '.L.L.L..L.L...L..L.L.L..', 'L...L.L....L.L..L...L...', '..L......L.......L....L.']];
  add('tidecoat', { slot: 'coat', n: 18, name: 'Tidewoven Greatcoat', rar: 4, pal: { A: 'navy', G: 'gold', B: 'gold', L: 'sea' }, map: { torso: { A: 'navy', B: 'white', C: 'gold' }, arm: { A: 'navy', B: 'navy' }, legs: { A: 'navy' } }, parts: [
    Object.assign({}, old('sunmantle', 0), { pal: { A: 'navy', G: 'sea' } }), old('sunmantle', 1), old('sunmantle', 2), old('sunmantle', 3),
    { on: 'back', any: 1, at: [6, -18], z: 'cape', dz: 1, hold: 1, pal: { L: 'sea' }, frames: HEM },
    { on: 'ground', frames: SH.RING, at: [18, 3], z: 'auraB', hold: 3, pal: { L: 'sea' } }] });
  add('flagcoat', { slot: 'coat', n: 20, name: 'Coat of a Hundred Flags', rar: 5, pal: { A: 'crimson', G: 'mythic', B: 'mythic', L: 'mythic' }, map: { torso: { A: 'crimson', B: 'skin', C: 'black' }, arm: { A: 'crimson', B: 'black' }, legs: { A: 'black' } }, parts: [
    old('abysscloak', 0), old('abysscloak', 1), old('abysscloak', 2),
    { on: 'back', any: 1, at: [8, -1], z: 'cape', dz: 1, pal: { A: 'navy', B: 'bone' }, art: ['ooooooo', 'oAABAAo', 'oABBBAo', 'oAABAAo', 'ooooooo'] }, { on: 'back', any: 1, at: [-10, -6], z: 'cape', dz: 1, pal: { A: 'olive', B: 'bolt' }, art: ['oooooo', 'oAAAAo', 'oBBBBo', 'oAAAAo', 'oooooo'] },
    { on: 'back', any: 1, at: [-1, -12], z: 'cape', dz: 1, pal: { A: 'bone', B: 'black' }, art: ['oooooooo', 'oABABABo', 'oBABABAo', 'oABABABo', 'oooooooo'] }, { on: 'back', any: 1, at: [9, -11], z: 'cape', dz: 1, pal: { A: 'teal', B: 'white' }, art: ['oooooo', 'oAAAAo', 'oAwwAo', 'oAAAAo', 'oooooo'] },
    { on: 'back', any: 1, at: [14, -2], z: 'auraB', dz: 2, hold: 3, pal: { A: 'navy' }, frames: old('scarf', 1).frames }, { on: 'back', any: 1, at: [15, -9], z: 'auraB', dz: 2, hold: 3, phase: 3, pal: { A: 'bone' }, frames: old('scarf', 1).frames }, { on: 'back', any: 1, at: [13, -16], z: 'auraB', dz: 2, hold: 3, phase: 5, pal: { A: 'olive' }, frames: old('scarf', 1).frames },
    { on: 'shN', at: [2, 7], z: 73, hold: 7, frames: [['ooooo', 'owkwo', 'ooooo'], ['ooooo', 'owwko', 'ooooo'], ['ooooo', 'okwwo', 'ooooo'], ['.....', 'ooooo', '.....']] }] });

  /* ============ BOOTS (recolour shin B and boot C; spurs, hooks and teeth sit on the foot anchors) ============ */
  function feet(p) { return [Object.assign({ on: 'footN' }, p), Object.assign({ on: 'footF' }, p)]; }
  add('sandals', { slot: 'boots', n: 21, name: 'Rope Sandals', rar: 0, map: { legs: { B: 'skin', C: 'tan' } } });
  add('hobnails', { slot: 'boots', n: 23, name: 'Marine-Issue Hobnails', rar: 1, pal: { G: 'bronze' }, map: { legs: { B: 'black', C: 'black' } }, parts: feet({ at: [-1, 0], z: 'legs', dz: 1, art: ['GGGG'] }) });
  add('runners', { slot: 'boots', n: 24, name: 'Rigging Runners', rar: 2, pal: { M: 'steel', A: 'blue' }, map: { legs: { B: 'skin', C: 'navy' } }, parts: feet({ at: [3, 2], z: 'legs', dz: 1, art: ['.oo..', 'oMMo.', 'oMoAA', '.oMo.', '..oo.'] }) });
  add('crampons', { slot: 'boots', n: 27, name: 'Frostbite Crampons', rar: 3, pal: { M: 'ice', A: 'purple', L: 'ice' }, map: { legs: { B: 'purple', C: 'iron' } }, parts: feet({ at: [-2, 1], z: 'legs', dz: 1, art: ['AAAA...', '...oMo.', '...oMMo', '.M.MoM.'] }).concat([
    { on: 'footF', frames: SH.GLINT, at: [-4, 3], hold: 1, z: 'fx', pal: { L: 'ice' } }, { on: 'footN', frames: SH.GLINT, at: [2, 4], hold: 1, phase: 3, z: 'fx', pal: { L: 'ice' } }]) });
  add('galespurs', { slot: 'boots', n: 28, name: 'Gale Spurs', rar: 4, pal: { G: 'gold', L: 'white' }, map: { legs: { B: 'gold', C: 'gold' } }, parts: feet({ at: [4, 2], z: 'legs', dz: 1, hold: 1, frames: [['..G..', '..G..', 'GGGGG', '..G..', '..G..'], ['G...G', '.G.G.', '..G..', '.G.G.', 'G...G']] }).concat(feet({ at: [15, 0], z: 'auraB', hold: 1, pal: { L: 'white' }, frames: [['LLLLLL....', '....LLLLL.', '..LLLL....'], ['..LLLLLL..', 'LLLL......', '.....LLLL.'], ['.....LLLLL', '.LLLLL....', 'LLL.......']] })) });
  var W1 = A(['....ww......ww......ww......', '..wwLLww..wwLLww..wwLLww....', '.wLLLLLLwwLLLLLLwwLLLLLLww..', 'wLLLlLLLLLLLlLLLLLLLlLLLLLw.', 'wLlllllLLlllllLLlllllLLlllw.', '.wwwwwwwwwwwwwwwwwwwwwwwww..']), W2 = A(['......ww......ww......ww....', '....wwLLww..wwLLww..wwLLww..', '..wwLLLLLLwwLLLLLLwwLLLLLLw.', '.wLLLLLlLLLLLLLlLLLLLLLlLLLw', '.wlllLLlllllLLlllllLLllllllw', '..wwwwwwwwwwwwwwwwwwwwwwwww.']); W1.grounded = W2.grounded = true;
  add('wakewalkers', { slot: 'boots', n: 30, name: 'Wake-Walkers', rar: 5, lift: 4, pal: { L: 'sea' }, map: { legs: { B: 'mythic', C: 'white' } }, parts: [{ on: 'ground', at: [14, 4], z: 'fx', dz: -1, hold: 2, pal: { L: 'sea' }, frames: [W1, W2] },
    { on: 'ground', at: [-9, 9], z: 'fx', hold: 2, pal: { L: 'sea' }, frames: SH.BUB }, { on: 'ground', at: [14, 12], z: 'fx', hold: 2, phase: 3, pal: { L: 'sea' }, frames: SH.BUB },
    { on: 'ground', at: [-12, 5], z: 'fx', hold: 5, frames: [['.oo..', 'oAAo.', 'okAAo', 'oAAo.', '.oo..'], ['.....', '.oo..', 'oAAoo', 'okAAo', '.ooo.']], pal: { A: 'orange' } }] });

  /* ============ TRINKETS (one slot; "worn" says where it sits) ============ */
  add('fishhook', { slot: 'trinket', n: 31, worn: 'neck', name: 'Lucky Fish Hook', rar: 0, pal: { M: 'grey' }, parts: [{ on: 'chest', any: 1, at: [-3, -2], art: ['o.....o', '.o...o.', '..oMo..', '..oMo..', '.MoMo..', '..MM...'] }] });
  add('buckler', { slot: 'trinket', worn: 'off-hand', name: 'Plank Buckler', rar: 0, pal: { C: 'wood', M: 'grey' }, noFingers: 1, parts: [Object.assign({}, old('buckler', 0), { z: 'off' })] });
  add('cleaver', { slot: 'trinket', n: 33, worn: 'belt', name: "Cook's Cleaver Charm", rar: 1, pal: { M: 'steel', C: 'wood', G: 'green' }, parts: [{ on: 'hip', any: 1, at: [8, 0], z: 'armN', dz: -2, art: ['.oGo..', 'oooooo', 'oMMMMo', 'oMMMmo', 'oMmmmo', '.oooCo', '....oo'] }, glint('hip', -8, 0, 2)] });
  add('lantern', { slot: 'trinket', n: 35, worn: 'off-hand', name: "Wrecker's Storm Lantern", rar: 2, pal: { M: 'iron', G: 'blue', L: 'bolt' }, noFingers: 1, parts: [Object.assign({}, old('lantern', 0), { z: 'off' }), old('lantern', 1)] });
  add('parrot', { slot: 'trinket', n: 36, worn: 'shoulder', name: 'Parrot of Ill Omen', rar: 3, pal: { A: 'black', B: 'purple', G: 'bronze' }, parts: [old('parrot', 0)] });
  add('harpoon', { slot: 'trinket', n: 39, worn: 'back', name: 'Harpoon of the White Reef', rar: 4, pal: { B: 'bone', G: 'gold', C: 'tan' }, parts: [{ on: 'back', any: 1, at: [8, 18], z: 'cape', dz: 4, art: [
    '......................oo..',
    '.....................oBBo.',
    '..................oooBBBo.',
    '.................oBBBBBo..',
    '..................oBBBo...',
    '.................oBboBo...',
    '................oBbo.o....',
    '...............oBbo.......',
    '..............oBbo........',
    '.............oBbo.........',
    '............oGGo..........',
    '...........oBbo...........',
    '..........oBbo............',
    '.........oBbo.............',
    '........oBbo..............',
    '.......oBbo...............',
    '......oBbo................',
    '.....oBbo.................',
    '..ooCBbo..................',
    '.oCCoGo...................',
    'oCooCCo...................',
    'oCCCCo....................',
    '.oooo.....................'] }, glint('back', 12, -20, 0), glint('back', 4, -10, 3)] });
  add('sunaegis', { slot: 'trinket', worn: 'off-hand', name: 'Sun Aegis', rar: 4, pal: { M: 'white', G: 'gold', A: 'white', L: 'gold' }, noFingers: 1, parts: [Object.assign({}, old('sunaegis', 0), { z: 'off' }), glint('handN', -7, -13, 0), glint('handN', 3, 2, 3)] });
  add('shadow', { slot: 'trinket', n: 40, worn: 'back', name: 'The Borrowed Shadow', rar: 5, shadow: { dx: -8, dy: -5, lag: 3 }, parts: [wisp('ground', -22, -8, 0, 'gloom', 'auraB'), wisp('ground', -27, -30, 2, 'gloom', 'auraB')] });

  /* ============ WEAPONS (rolled, not gear): nine shapes ============ */
  function w(id, shape, name, rar, o) { var it = Object.assign({}, OLD[id], o || {}, { slot: 'weapon', shape: shape, name: name, rar: rar, foeOnly: 0 }); return add(o && o.as || id, it); }
  w('cutlass', 'cutlass', 'Rusty Cutlass', 0);
  w('sabre', 'long blade', 'Bosun Sabre', 1, { pal: { M: 'steel', G: 'green', A: 'leather' } });
  add('pipe', { slot: 'weapon', shape: 'mace or pipe', name: 'Bilge Pipe', rar: 1, base: 'u', pal: { M: 'iron', C: 'iron', G: 'green' }, glow: 'white', parts: [{ on: 'handF', held: 1, at: [4, 19], art: [
    '..ooooo..', '.oMMMMMo.', 'oMMMMMmmo', 'oMoMMmomo', 'oMMMMmmmo', 'oMMoMmm4o', '.oMMmm4o.', '..ooCoo..', '...oCo...', '...oCo...', '...oCo...', '...oco...', '...oCo...', '...oCo...', '...oCo...', '...oco...', '...oCo...', '...oCo...', '...oGo...', '...oCo...', '...oCo...', '...oGo...', '....o....'] }] });
  add('twins', { slot: 'weapon', shape: 'twin blades', name: 'Gull Twin Knives', rar: 2, pal: { M: 'steel', G: 'blue', A: 'navy' }, glow: 'sky', hold: { dl: 'ul' }, parts: [Object.assign({}, old('sabre', 0)), Object.assign({}, old('sabre', 0), { on: 'handN', z: 'off' })] });
  w('tidecutter', 'heavy blade', 'Tidecutter', 2);
  w('flintlock', 'pistol', 'Twin-Barrel Flintlock', 2);
  add('coralspear', Object.assign({}, OLD.trident, { slot: 'weapon', shape: 'staff or trident', name: 'Coral Trident', rar: 2, foeOnly: 0, pal: { M: 'coral', C: 'teal', G: 'blue' } }));
  w('reaver', 'heavy blade', 'Reaver Axe', 3);
  add('cannon', { slot: 'weapon', shape: 'cannon', name: 'Deck Cannon', rar: 3, base: 'r', pal: { M: 'iron', G: 'purple', C: 'wood' }, glow: 'ember', hold: { ur: 'r', ul: 'r' }, noFingers: 1, parts: [{ on: 'handF', held: 1, at: [6, 7], art: [
    '....oooooooooooooo....', '..ooMMMMMMMMMMMMMMoooo', '.oMMMMMMMMMMMMMMMMMMMo', 'oGMMmmmmmmmmmmmmmmGkko', 'oGMmmmmmmmmmmmmmmmGkko', '.oM4444444444444444MMo', '..oooCCoooooooooooooo.', '....oCCo..............', '....oCCo..............', '.....oo...............'] }] });
  add('claws', Object.assign({}, OLD.knuckles, { slot: 'weapon', shape: 'claws or gauntlets', name: 'Reef Claws', rar: 3, foeOnly: 0, pal: { M: 'steel' }, glow: 'violet' }));
  w('sunfang', 'long blade', 'Sunfang', 4);
  w('emberfang', 'heavy blade', 'Emberfang', 5);

  /* ============ AURAS (the fruit). Read by SHAPE and MOTION; their hues stay off the seven rarity hues. ============ */
  function flame(col, dy) { return { on: 'ground', art: SH.FLAME, at: [15, 39 + (dy || 0)], z: 'auraB', flipSway: 1, pal: { L: col } }; }
  add('emberwake', { slot: 'aura', n: 1, name: 'Emberwake', fruit: 'flame', glow: 'ember', parts: [flame('ember', 12), wisp('ground', -20, -34, 0, 'ember', 'auraF'), wisp('ground', 16, -28, 1, 'ember', 'auraF'), wisp('ground', -17, -14, 2, 'ember', 'auraF'), wisp('ground', 13, -12, 0, 'ember', 'auraF'), wisp('ground', -6, -62, 1, 'ember', 'auraB'), wisp('ground', 6, -58, 2, 'ember', 'auraB')] });
  var HEX = ['.9999.', '9lLLl9', '9LwwL9', '9lLLl9', '.9999.'], DROP = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 1], [0, 3], [0, 7], [0, 13], [0, 21], [0, 30]];
  function hex(x, y, ph, z) { return { on: 'ground', art: HEX, at: [-x, -y], path: DROP, phase: ph, z: z || 'auraF', pal: { L: 'rime' } }; }
  add('rimeveil', { slot: 'aura', n: 2, name: 'Rimeveil', fruit: 'ice', glow: 'rime', parts: [hex(-22, -44, 0), hex(14, -52, 4), hex(-12, -62, 8, 'auraB'), hex(20, -46, 2), hex(-26, -40, 6), hex(4, -66, 10, 'auraB'), { on: 'ground', frames: SH.RING, at: [18, 3], z: 'auraB', hold: 4, pal: { L: 'rime' } }] });
  function zig(on, x, y, ph, z) { return { on: on, frames: SH.BOLT, at: [-x, -y], hold: 1, phase: ph, z: z || 'auraF', pal: { L: 'bolt' } }; }
  add('stormlash', { slot: 'aura', n: 3, name: 'Stormlash', fruit: 'lightning', glow: 'bolt', parts: [zig('top', -2, -12, 0), zig('top', 6, -4, 2), zig('handF', 4, -14, 1), zig('handF', 10, -6, 3), zig('ground', -20, -30, 2, 'auraB'), zig('ground', -14, -12, 0), { on: 'ground', frames: SH.RING, at: [18, 3], z: 'auraB', hold: 1, pal: { L: 'bolt' } }] });
  add('gloomtide', { slot: 'aura', n: 5, name: 'Gloomtide', fruit: 'shadow', glow: 'gloom', shadow: { dx: -5, dy: 1, lag: 2 }, parts: [wisp('ground', -20, -10, 0, 'gloom', 'auraB'), wisp('ground', -24, -26, 1, 'gloom', 'auraB'), wisp('ground', -18, -42, 2, 'gloom', 'auraB'), { on: 'ground', at: [-10, 2], z: 'auraB', hold: 2, pal: { L: 'gloom' }, frames: [['.9..9...9.', '.9..9...9.', '....9.....'], ['.9......9.', '.9..9...9.', '.9..9.....'], ['........9.', '.9..9.....', '.9..9...9.']] }] });
  var WING = ['99..................', '9L99................', '9LLL99..............', '.9LLLL99............', '.9LLlLLL99..........', '..9LLlLLLL99........', '..9LLLlLLLLL99......', '...9LLLllLLLLL99....', '...9LLLLLllLLLLL9...', '....9LLLLLLllLLLL9..', '....9LlLLLLLLllLLL9.', '.....9lLLLLLLLLllLL9', '.....9LlLlLLLLLLLLl9', '......9LlLlLLLLLLL9.', '......9L9LlLlLLLL9..', '.......9.9L9LlLL9...', '..........9.9LL9....', '.............99.....'];
  var FLAP = [[0, 0], [0, 0], [0, -1], [0, -2], [0, -2], [0, -1], [0, 0], [0, 1]];
  add('kindlewing', { slot: 'aura', n: 8, name: 'Kindlewing', fruit: 'phoenix', glow: 'kindle', parts: [{ on: 'back', art: WING, at: [19, 16], path: FLAP, z: 'auraB', pal: { L: 'kindle' } }, { on: 'back', art: WING, flip: 1, at: [31, 16], path: FLAP, z: 'auraB', pal: { L: 'kindle' } }, wisp('ground', -24, -40, 0, 'kindle', 'auraF'), wisp('ground', 22, -44, 2, 'kindle', 'auraF')] });
  PD.SHARED.OLD = OLD;
})();
