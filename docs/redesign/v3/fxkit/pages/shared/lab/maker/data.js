/* DATA: everything that is "content" is one line here. ITEMS (gear), HERO, ANIMS (poses), FOES (40 enemies), BOSSES.
   An AI helper adds a hat, a sword or an enemy by adding ONE line; no drawing. */
(function () {
  'use strict';
  var R = window.RIG, M = window.MAKER;
  // finishes are also materials: a blade of molten rock or diamond is just m: 'f_molten'
  ['gold', 'diamond', 'molten', 'frozen', 'stone'].forEach(function (f) { M.mat('f_' + f, M.FIN[f].r, { metal: 1 }); });
  M.mat('kindle', '#5fe0cf', { glow: 1 });
  var I = R.ITEMS = {
    // ---- HATS (names and looks from the design list, section 5.1). Each rarity step ADDS one thing: trim, silhouette piece, motion, looping effect, living part.
    bandana:   { slot: 'hat', name: 'Tar-Stained Bandana', r: 'common', k: 'bandana', c: 'charcoal', adds: 'plain cloth, two knot tails' },
    straw:     { slot: 'hat', name: "Deckhand's Straw Brim", r: 'common', k: 'straw', c: 'straw', band: 'crimson', bite: 1, adds: 'a bite out of the brim' },
    kepi:      { slot: 'hat', name: 'Harbour Guard Kepi', r: 'uncommon', k: 'kepi', c: 'navy', band: 'seablue', trim: 'black', adds: 'TRIM: brass anchor badge' },
    tricorn:   { slot: 'hat', name: 'Gull-Feather Tricorn', r: 'rare', k: 'tricorn', c: 'black', trim: 'brass', feather: 'white', adds: 'SILHOUETTE: a feather twice the hat' },
    lure:      { slot: 'hat', name: 'Lantern-Jaw Hood', r: 'epic', k: 'hood', c: 'teal', lure: 1, adds: 'MOTION: the lure swings' },
    cloud:     { slot: 'hat', name: "Stormcaller's Cocked Hat", r: 'legendary', k: 'bicorne', c: 'black', trim: 'brass', cloud: 1, adds: 'EFFECT: its own rain cloud' },
    kraken:    { slot: 'hat', name: "The Kraken's Regard", r: 'mythical', k: 'none', c: 'coral', kraken: 1, adds: 'LIVING: an octopus that looks around' },
    // ---- COATS (the legs come with the coat: section 4.1)
    vest:      { slot: 'coat', name: 'Sailcloth Vest', r: 'common', k: 'vest', c: 'crimson', belt: 'rope', legs: { c: 'seablue', len: .5 } },
    cuirass:   { slot: 'coat', name: 'Barrel-Stave Cuirass', r: 'common', k: 'plate', c: 'wood', trim: 'iron', legs: { c: 'brown', len: 1 } },
    peacoat:   { slot: 'coat', name: "Dockmaster's Peacoat", r: 'uncommon', k: 'jacket', c: 'navy', buttons: 2, trim: 'brass', collar: 1, cuff: 'charcoal', legs: { c: 'charcoal', len: 1 } },
    privateer: { slot: 'coat', name: "Privateer's Long Coat", r: 'rare', k: 'coat', c: 'wine', in: 'cream', tails: 11, collar: 2, cuff: 'cream', belt: 'leather', legs: { c: 'charcoal', len: 1 } },
    coral:     { slot: 'coat', name: 'Coral-Grown Plate', r: 'epic', k: 'plate', c: 'iron', trim: 'charcoal', pads: 2, padc: 'iron', sl: 2, coral: 1, legs: { c: 'charcoal', len: 1 } },
    tide:      { slot: 'coat', name: 'Tidewoven Greatcoat', r: 'legendary', k: 'coat', c: 'teal', in: 'ivory', tails: 13, collar: 2, cuff: 'ivory', ep: 1, hem: 'water', legs: { c: 'navy', len: 1 } },
    furnace:   { slot: 'coat', name: 'Furnace-Heart Harness', r: 'legendary', k: 'straps', c: 'iron', band: 'iron', grate: 1, legs: { c: 'charcoal', len: 1, sash: 'rust' } },
    flags:     { slot: 'coat', name: 'Coat of a Hundred Flags', r: 'mythical', k: 'coat', c: 'black', in: 'crimson', tails: 12, collar: 2, cuff: 'brass', flags: ['crimson', 'mustard', 'ivory', 'teal'], cape: { c: 'black', len: 23, wide: 1.2, tatter: 1, lining: 'crimson' }, legs: { c: 'black', len: 1 } },
    // ---- BOOTS
    sandals:   { slot: 'boots', name: 'Rope Sandals', r: 'common', sandal: 1 },
    waders:    { slot: 'boots', name: 'Bilge Waders', r: 'common', boots: ['olive', .8, 'olive'] },
    hobnails:  { slot: 'boots', name: 'Marine-Issue Hobnails', r: 'uncommon', boots: ['black', .45, 'brass'] },
    skimmers:  { slot: 'boots', name: 'Sand-Skimmer Wraps', r: 'rare', boots: ['sand', .5, 'tan'], wide: 1.5 },
    crampons:  { slot: 'boots', name: 'Frostbite Crampons', r: 'epic', boots: ['iron', .55, 'f_frozen'], spikes: 1 },
    chain:     { slot: 'boots', name: 'Anchor-Chain Greaves', r: 'legendary', boots: ['charcoal', .5], greave: 'iron', anchor: 1 },
    wake:      { slot: 'boots', name: 'Wake-Walkers', r: 'mythical', boots: ['ivory', .6, 'brass'], wave: 1 },
    // ---- TRINKETS (one slot; the piece says where it is worn)
    fishhook:  { slot: 'trinket', name: 'Lucky Fish Hook', r: 'common', k: 'worn', at: 'neck', s: 'fishhook', c: 'rope' },
    spyglass:  { slot: 'trinket', name: 'Dented Spyglass', r: 'common', k: 'worn', at: 'belt', s: 'spyglass' },
    cleaver:   { slot: 'trinket', name: "Cook's Cleaver Charm", r: 'uncommon', k: 'worn', at: 'belt', s: 'cleaver' },
    bottles:   { slot: 'trinket', name: 'Message-Bottle Bandolier', r: 'rare', k: 'bottles' },
    lantern:   { slot: 'trinket', name: "Wrecker's Storm Lantern", r: 'rare', k: 'offhand', off: { k: 'hang', s: 'lantern', glowM: 'f_gold' } },
    parrot:    { slot: 'trinket', name: 'Parrot of Ill Omen', r: 'epic', k: 'worn', at: 'shoulder', s: 'parrot', c: 'charcoal', c2: 'wine', bob: 1, squawk: 1 },
    sharkjaw:  { slot: 'trinket', name: 'Shark-Jaw Pauldron', r: 'epic', k: 'worn', at: 'shoulder', s: 'sharkjaw' },
    compass:   { slot: 'trinket', name: 'Compass That Points at Fear', r: 'legendary', k: 'worn', at: 'belt', s: 'compassL' },
    harpoon:   { slot: 'trinket', name: 'Harpoon of the White Reef', r: 'legendary', k: 'back', w: { k: 'pole', len: 40, head: 'w_spear', h: 'bone', m: 'bone', g: 'rope' }, coil: 1 },
    shadow:    { slot: 'trinket', name: 'The Borrowed Shadow', r: 'mythical', k: 'shadow' },
    // ---- WEAPONS: rolled, not gear. Nine shapes (sh) cover every weapon of the game; cls = how it is swung.
    rusty:     { slot: 'weapon', sh: 'cutlass', name: 'Rusty Cutlass', r: 'common', k: 'blade', len: 15, w: 2, curve: 2, guard: 'bar', m: 'iron', g: 'iron' },
    pipe:      { slot: 'weapon', sh: 'mace or pipe', name: 'Lead Pipe', r: 'common', k: 'pole', len: 15, head: 'w_ball', h: 'iron', m: 'iron' },
    brasscut:  { slot: 'weapon', sh: 'cutlass', name: 'Brass-Hilt Cutlass', r: 'uncommon', k: 'blade', len: 19, w: 3, curve: 3, belly: 1, guard: 'cup', g: 'brass' },
    pistol:    { slot: 'weapon', sh: 'pistol', name: 'Harbour Flintlock', r: 'uncommon', k: 'stamp', s: 'w_pistol', cls: 'gun' },
    longblade: { slot: 'weapon', sh: 'long blade', name: 'Moonwake Long Blade', r: 'rare', k: 'blade', len: 27, w: 2, curve: 4, guard: 'tsuba', gl: 5, h: 'navy', glow: 1 },
    twin:      { slot: 'weapon', sh: 'twin blades', name: 'Twin Gull Blades', r: 'rare', k: 'blade', len: 16, w: 3, curve: 3, belly: 1, guard: 'bar', twin: 1, glow: 1 },
    trident:   { slot: 'weapon', sh: 'staff or trident', name: 'Tide Trident', r: 'rare', k: 'pole', len: 30, head: 'w_trident', h: 'wood', g: 'brass', cls: 'thrust', hold: .45 },
    gauntlets: { slot: 'weapon', sh: 'claws or gauntlets', name: 'Breaker Gauntlets', r: 'rare', fist: 'w_gauntlet', m: 'iron', g: 'brass', cls: 'fist' },
    cannon:    { slot: 'weapon', sh: 'cannon', name: 'Deck Cannon', r: 'epic', k: 'stamp', s: 'w_cannon', cls: 'gun' },
    heavy:     { slot: 'weapon', sh: 'heavy blade', name: 'Stormcleaver', r: 'epic', k: 'blade', len: 27, w: 6, clip: 1, tip: 7, guard: 'bar', gl: 6, glow: 1, tassel: 'crimson', h: 'wine' },
    kingsbane: { slot: 'weapon', sh: 'heavy blade', name: 'Kingsbane', r: 'legendary', k: 'blade', len: 32, w: 5, edge: 'double', tip: 6, guard: 'wing', gl: 6, glow: 1, rune: 1, pommel: 1, h: 'wine', tassel: 'ivory', embers: 1 },
    fang:      { slot: 'weapon', sh: 'long blade', name: 'Leviathan Fang', r: 'mythical', k: 'blade', len: 36, w: 6, curve: 5, belly: 1, serr: 1, tip: 9, guard: 'wing', gl: 6, glow: 1, m: 'f_molten', g: 'obsidian', h: 'bloodred', pommel: 1, embers: 1, eye: 1 },
    // ---- POWER AURAS = the fruit (section 5.4): read by SHAPE and MOTION; the hues stay away from the seven rarity colours
    emberwake: { slot: 'aura', name: 'Emberwake', r: 'rare', k: 'flame', cols: ['#fff3c4', '#ffb030', '#e0561a', '#5a1c08'] },
    rimeveil:  { slot: 'aura', name: 'Rimeveil', r: 'rare', k: 'frost', cols: ['#f4fffb', '#bfeede', '#8fb0b8', '#4a6670'] },
    stormlash: { slot: 'aura', name: 'Stormlash', r: 'epic', k: 'storm', cols: ['#fff9a8', '#f2e44a', '#f2e44a', '#16161e'] },
    dunesong:  { slot: 'aura', name: 'Dunesong', r: 'epic', k: 'sand', cols: ['#e9c46a', '#b98a3a', '#7a5a2a', '#4a3414'] },
    gloomtide: { slot: 'aura', name: 'Gloomtide', r: 'legendary', k: 'gloom', cols: ['#3fd0c0', '#1f7f7a', '#0c1418', '#05080c'] },
    cinder:    { slot: 'aura', name: 'Cinderheart', r: 'legendary', k: 'cinder', cols: ['#ff9a2e', '#e0561a', '#2a1a18', '#140c0c'] },
    quake:     { slot: 'aura', name: 'Quakeglass', r: 'mythical', k: 'quake', cols: ['#f3eee0', '#c9c2ac', '#3a3a44', '#1b1b22'] },
    kindle:    { slot: 'aura', name: 'Kindlewing', r: 'mythical', k: 'wings', cols: ['#d6fff6', '#5fe0cf', '#22a79c', '#0d4f4c'], wings: 1, wm: 'kindle' }
  };
  Object.keys(I).forEach(function (k) { I[k].id = k; });
  R.SLOTS = ['hat', 'coat', 'boots', 'trinket', 'weapon', 'aura'];
  R.STYLES = ['blade', 'brawler', 'kicker', 'agent', 'heavy'];
  R.bySlot = function (s) { return Object.keys(I).filter(function (k) { return I[k].slot === s; }); };
  R.HERO = { race: 'human', skin: 'skin2', hair: ['spiky', 'hblack'], eyes: 'hbrown', face: { e: 'keen', m: 'smirk' }, style: 'blade', hat: 'straw', coat: 'vest', boots: 'sandals', trinket: null, weapon: 'brasscut', aura: null };

  // ---------- poses and animations. A frame is [pose, how many ticks it holds]; 10 ticks a second.
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  // STANCE = the fighting style: five families (section 3.2). The other entries are for enemies.
  var ST = R.ST = { blade: { py: 2.2, lean: 9, px: 1, aF: [62, 88], aB: [-44, 24], w: 63.4, ow: 243.4, fB: [2, 0] }, brawler: { py: 1.5, lean: 7, aF: [-12, 108], aB: [56, 136], w: 26.6, bounce: 1 }, kicker: { py: .5, lean: -7, px: -1.5, aF: [-24, 84], aB: [28, 112], fB: [-1, 4], w: 333.4 }, agent: { py: 0, lean: 0, aF: [-6, 8], aB: [10, 16], w: 206.6, hB: 'open', ow: 153.4 }, heavy: { py: 2.5, lean: 8, aF: [-30, 10], aB: [48, 120], w: 206.6, fF: [-2, 0], fB: [2, 0] },
    swing: { py: 1, lean: 4, aF: [-48, -14], aB: [52, 128], w: 243.4 }, gun: { py: 1, lean: 2, aF: [62, 86], aB: [20, 70], w: 90 }, thrust: { py: 1, lean: 5, aF: [-30, 40], aB: [50, 120], w: 63.4 }, fist: { py: 1, lean: 5, aF: [-20, 100], aB: [55, 130], w: 0 }, carry: { py: 1, lean: 3, aF: [-10, 70], aB: [40, 110], w: 26.6 } };
  function wOf(rc) { return typeof rc.weapon === 'string' ? I[rc.weapon] : rc.weapon; }
  R.stance = function (rc) { var w = wOf(rc), S = mix(ST[rc.style || rc.st || (w ? (w.cls || 'swing') : 'fist')], rc.stance); if (w && w.cls === 'gun' && (rc.style || !rc.st)) S = mix(S, { aF: [62, 86], w: 90 }); if (w && w.cls === 'thrust' && rc.style) S = mix(S, { w: 63.4 }); return S; };
  R.attackOf = function (rc) { var w = wOf(rc), sty = rc.style || rc.st; return w && w.cls === 'gun' || sty === 'gun' ? 'gun' : !w || w.cls === 'fist' || sty === 'brawler' || sty === 'fist' ? 'fist' : sty === 'kicker' ? 'kick' : w.cls === 'thrust' || sty === 'thrust' ? 'thrust' : 'swing'; };
  R.ANIMS = {
    idle: function (S) { var f = [], i, br = S.bounce ? [0, 1, 0, 1, 0, 1, 0, 1] : [0, 0, .5, 1, 1, 1, .5, 0]; for (i = 0; i < 8; i++) f.push([mix(S, { py: S.py + br[i] * .9, hy: br[i] > .6 ? 1 : 0, aB: [S.aB[0] + br[i] * 3, S.aB[1] - br[i] * 4], aF: [S.aF[0] - br[i] * 2, S.aF[1] - br[i] * 3], ph: i / 8 }), 1]); return f; },
    attack: function (S, cls) {
      if (cls === 'gun') return [[mix(S, { lean: 5, px: 1, aF: [70, 90], ph: .1, face: { e: 'angry' } }), 2], [mix(S, { lean: -4, px: -2, aF: [86, 112], w: 63.4, ph: .2, drag: .6, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'burst', at: 'hand', x: 9, y: -4, r0: 2, r: 9, n: 7, core: 3 }] }), 1], [mix(S, { lean: -6, px: -3, aF: [90, 120], w: 63.4, ph: .3, drag: .3, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'ring', at: 'hand', x: 10, y: -5, r: 5 }] }), 2], [mix(S, { lean: 0, px: -1, aF: [74, 96], ph: .5 }), 2]];
      if (cls === 'kick') return [[mix(S, { px: -2, py: 2.5, lean: -4, fB: [-3, 3], ph: .1, face: { e: 'angry', m: 'grit' } }), 2], [mix(S, { px: 2, py: 0, lean: -24, fB: [13, 15], aF: [-70, -30], aB: [-40, 30], ph: .2, drag: -1, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', x: 4, y: 12, r: 22, a0: 20, a1: 150, w: 8, sk: .7 }] }), 1], [mix(S, { px: 3, py: 0, lean: -26, fB: [14, 16], aF: [-70, -30], aB: [-40, 30], ph: .3, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'burst', x: 24, y: 8, r0: 3, r: 10, n: 8, core: 3 }] }), 2], [mix(S, { px: 0, py: 2, lean: -6, fB: [4, 4], ph: .5 }), 2]];
      if (cls === 'thrust') return [[mix(S, { px: -3, py: 2.5, lean: -4, twist: -.7, aF: [-80, -30], w: 90, ph: .1, face: { e: 'angry', m: 'grit' } }), 2], [mix(S, { px: 6, py: 2.5, lean: 18, twist: .9, aF: [80, 88], w: 90, fB: [7, 0], fF: [-3, 0], ph: .2, drag: -1, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', at: 'hand', x: 4, y: 0, r: 26, a0: 78, a1: 102, w: 20, sk: .5 }] }), 1], [mix(S, { px: 7, py: 3, lean: 20, twist: 1, aF: [78, 90], w: 90, fB: [8, 0], fF: [-3, 0], ph: .3, drag: -.4, face: { e: 'angry', m: 'shout' } }), 2], [mix(S, { px: 3, py: 1.5, lean: 10, aF: [20, 60], w: 63.4, fB: [3, 0], ph: .5 }), 2]];
      if (cls === 'fist') return [[mix(S, { px: -2, py: 2.5, lean: -6, twist: -.8, aF: [-70, 30], ph: .1, face: { e: 'angry', m: 'grit' } }), 2], [mix(S, { px: 6, py: 2, lean: 18, twist: 1, aF: [84, 90], aB: [-20, 60], fB: [7, 0], ph: .2, drag: -1, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'burst', at: 'hand', x: 5, y: 0, r0: 3, r: 11, n: 8, core: 3 }] }), 1], [mix(S, { px: 7, py: 2.5, lean: 20, twist: 1, aF: [82, 90], aB: [-20, 60], fB: [8, 0], ph: .3, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'ring', at: 'hand', x: 6, y: 0, r: 8 }] }), 2], [mix(S, { px: 3, lean: 8, aF: [10, 90], ph: .5 }), 2]];
      return [[mix(S, { px: -2, py: 2.5, lean: -7, twist: -.8, aF: [-125, -160], w: 333.4, aB: [62, 112], fB: [1, 0], ph: .1, face: { e: 'angry', m: 'grit' } }), 2],
              [mix(S, { px: 5, py: 2, lean: 16, twist: .8, aF: [72, 88], w: 90, fB: [7, 0], fF: [-3, 0], ph: .2, drag: -1, aB: [-10, 70], face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', r: 30, a0: -50, a1: 128, w: 11, sk: .7, y: 2 }] }), 1],
              [mix(S, { px: 6, py: 3, lean: 21, twist: 1, aF: [52, 70], w: 116.6, fB: [8, 0], fF: [-3, 0], ph: .3, drag: -.5, aB: [-20, 60], face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', r: 30, a0: 40, a1: 138, w: 4, sk: 1.6, y: 2 }] }), 1],
              [mix(S, { px: 6, py: 3, lean: 20, twist: 1, aF: [50, 68], w: 116.6, fB: [8, 0], fF: [-3, 0], ph: .4, aB: [-20, 60], face: { e: 'angry', m: 'grit' } }), 2],
              [mix(S, { px: 3, py: 1.5, lean: 10, aF: [10, 30], w: 153.4, fB: [3, 0], ph: .6 }), 2]]; },
    cast: function (S) { return [[mix(S, { py: 3, lean: -5, aB: [10, 150], hB: 'fist', ph: .1, face: { e: 'shut', m: 'line' } }), 3],
              [mix(S, { py: 1.5, lean: 9, px: 1, aB: [84, 92], hB: 'open', ph: .25, drag: -.6, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'burst', at: 'off', x: 5, y: 0, r0: 3, r: 12, n: 8, core: 3.4 }] }), 1],
              [mix(S, { py: 1.5, lean: 9, px: 1, aB: [86, 90], hB: 'open', ph: .4, drag: -.3, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'ring', at: 'off', x: 5, y: 0, r: 9 }, { k: 'burst', at: 'off', x: 5, y: 0, r0: 2, r: 6, n: 8, rot: .39, core: 2 }] }), 2],
              [mix(S, { py: 1.5, lean: 8, px: 1, aB: [86, 90], hB: 'open', ph: .55, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'ring', at: 'off', x: 5, y: 0, r: 13 }] }), 2],
              [mix(S, { py: 1, lean: 5, aB: [60, 110], ph: .7 }), 2]]; },
    hit: function (S) { return [[mix(S, { px: -3, lean: -18, nod: -8, hx: -1, aF: [S.aF[0] + 30, S.aF[1] + 20], aB: [84, 60], hB: 'open', fF: [-2, 0], fB: [-3, 2.5], ph: .2, drag: .8, flash: 1, face: { e: 'hit', m: 'oh' }, fx: [{ k: 'burst', x: 6, y: 4, r0: 3, r: 9, n: 6 }] }), 1],
              [mix(S, { px: -5, lean: -14, nod: -6, hx: -1, aF: [S.aF[0] + 24, S.aF[1] + 14], aB: [80, 64], hB: 'open', fF: [-3, 0], fB: [-4, 1], ph: .3, drag: .5, face: { e: 'hit', m: 'oh' } }), 2],
              [mix(S, { px: -3, py: 2, lean: -4, ph: .5, face: { e: 'angry', m: 'grit' } }), 2]]; },
    victory: function (S) { return [[mix(S, { py: 4, lean: 6, ph: .1, face: { e: 'happy', m: 'smile' } }), 1],
              [mix(S, { py: -6, lean: 0, fF: [2, 5], fB: [-2, 7], aF: [156, 178], w: 0, aB: [150, 170], hB: 'fist', ph: .3, drag: 0, face: { e: 'happy', m: 'grin' } }), 2],
              [mix(S, { py: -3, lean: 0, fF: [1, 2], fB: [-1, 3], aF: [156, 178], w: 0, aB: [150, 170], ph: .45, face: { e: 'happy', m: 'grin' } }), 1],
              [mix(S, { py: 3.5, lean: 2, aF: [150, 176], w: 0, aB: [60, 120], ph: .6, face: { e: 'happy', m: 'grin' }, fx: [{ k: 'dust', x: 0 }] }), 1],
              [mix(S, { py: .5, lean: 1, aF: [154, 180], w: 0, aB: [38, 124], ph: .8, face: { e: 'happy', m: 'grin' } }), 3],
              [mix(S, { py: 1.2, lean: 1, aF: [152, 178], w: 0, aB: [40, 120], ph: .0, face: { e: 'happy', m: 'grin' } }), 3]]; },
    defeated: function (S) { return [[mix(S, { px: -3, lean: -18, nod: -8, aF: [S.aF[0] + 30, S.aF[1] + 20], aB: [84, 60], hB: 'open', fB: [-3, 2], ph: .2, drag: .8, flash: 1, face: { e: 'hit', m: 'oh' } }), 2],
              [mix(S, { px: -2, py: 7, lean: 16, nod: 14, aF: [0, 20], aB: [20, 40], w: 153.4, ph: .4, face: { e: 'shut', m: 'frown' } }), 2],
              [mix(S, { px: 1, py: 12, lean: 46, nod: 24, hy: 2, aF: [40, 70], aB: [60, 84], hB: 'open', w: 116.6, fF: [-3, 0], fB: [3, 0], ph: .6, face: { e: 'dead', m: 'frown' } }), 2],
              [mix(S, { px: 2, py: 14.5, lean: 66, nod: 30, hy: 3, aF: [70, 90], aB: [80, 96], hB: 'open', w: 90, fF: [-4, 0], fB: [3, 0], ph: .8, face: { e: 'dead', m: 'line' }, fx: [{ k: 'dust', x: 8 }] }), 6]]; }
  };
  var SERP = { idle: function () { var f = [], i; for (i = 0; i < 8; i++) f.push([{ ph: i / 8, jaw: .2 + .12 * Math.sin(i / 8 * 6.28), rise: Math.round(Math.sin(i / 8 * 6.28) * 1.5) }, 1]); return f; },
    attack: function () { return [[{ ph: .1, reach: -10, rise: 8, jaw: .1 }, 3], [{ ph: .2, reach: 22, rise: -18, jaw: 1, fx: [{ k: 'burst', r0: 4, r: 13 }] }, 1], [{ ph: .3, reach: 24, rise: -20, jaw: .5 }, 2], [{ ph: .5, reach: 8, rise: -6, jaw: .3 }, 2]]; },
    cast: function () { return [[{ ph: .1, reach: -6, rise: 10, jaw: 0 }, 3], [{ ph: .3, reach: 2, rise: 12, jaw: 1 }, 5], [{ ph: .6, reach: 0, rise: 4, jaw: .4 }, 2]]; },
    hit: function () { return [[{ ph: .2, reach: -14, rise: -4, jaw: .8, flash: 1, eye: 'E_fish' }, 1], [{ ph: .3, reach: -10, rise: -2, jaw: .6 }, 2], [{ ph: .5, reach: -4, jaw: .3 }, 2]]; },
    victory: function () { return [[{ ph: .1, rise: 6, jaw: 1 }, 3], [{ ph: .4, rise: 10, jaw: .2 }, 3], [{ ph: .7, rise: 6, jaw: 1 }, 3]]; },
    defeated: function () { return [[{ ph: .2, reach: -12, rise: -6, jaw: .9, flash: 1 }, 2], [{ ph: .4, reach: -4, rise: -22, jaw: .5 }, 2], [{ ph: .6, reach: 4, rise: -38, jaw: .2 }, 2], [{ ph: .8, reach: 8, rise: -50, jaw: 0, coil: 0 }, 6]]; } };
  // the frames of one animation for one recipe: [{fr (indexed frame), hold, pose}], cached
  var fcache = {};
  R.anim = function (rc, name, opt) {
    opt = opt || {}; var key = JSON.stringify(rc) + name + (opt.flip ? 'f' : '') + (opt.rim || ''); if (fcache[key]) return fcache[key];
    var ser = rc.rig === 'serpent', S = ser ? null : R.stance(rc), cls = ser ? null : R.attackOf(rc);
    var list = ser ? SERP[name]() : R.ANIMS[name](S, cls), out = list.map(function (f) { var o = { hold: f[1], pose: f[0] }, c = null; Object.defineProperty(o, 'fr', { get: function () { return c || (c = R.frame(rc, f[0], opt)); } }); return o; }), k;
    for (k in fcache) if (Object.keys(fcache).length > 400) { delete fcache[k]; }
    return (fcache[key] = out);
  };
  R.still = function (rc, opt) { return R.anim(rc, 'idle', opt)[0].fr; };
  R.auraOf = function (rc) { var a = typeof rc.aura === 'string' ? I[rc.aura] : rc.aura; return a ? { aura: a.k, auraCols: a.cols || I.emberwake.cols } : {}; };
  // draw one tick of an animation with everything that is not in the sprite itself: aura behind, the borrowed shadow, the white hit flash
  R.frameAt = function (fs, tick, loop) { var tot = 0, i, t; fs.forEach(function (f) { tot += f.hold; }); t = loop ? tick % tot : Math.min(tick, tot - 1); for (i = 0; i < fs.length; i++) { if (t < fs[i].hold) return i; t -= fs[i].hold; } return fs.length - 1; };
  R.draw = function (ctx, rc, name, tick, x, y, k, o) { o = o || {}; var fs = R.anim(rc, name, o), i = R.frameAt(fs, tick, name === 'idle'), f = fs[i], tr = typeof rc.trinket === 'string' ? I[rc.trinket] : rc.trinket, dir = o.flip ? -1 : 1;
    if (tr && tr.k === 'shadow') M.put(ctx, fs[(i + fs.length - 1) % fs.length].fr, x - dir * 7 * k, y - 4 * k, k, { finish: 'shadow' });
    M.put(ctx, f.fr, x, y, k, mix(mix(R.auraOf(rc), { st: o.st === undefined ? tick : o.st, finish: f.pose.flash ? 'flash' : (o.finish || rc.finish), fst: tick }), o.noAura ? { aura: null } : null)); return f; };

  // ---------- FORTY ENEMIES, one line each. Names follow the game's story arcs and dungeons (docs/game/03, 09).
  var cut = { k: 'blade', len: 17, w: 3, curve: 3, belly: 1, guard: 'bar', m: 'iron', g: 'brass' }, sab = { k: 'blade', len: 20, w: 2, curve: 3, guard: 'cup' }, kat = { k: 'blade', len: 24, w: 2, curve: 4, guard: 'tsuba', h: 'black' };
  var gun = { k: 'stamp', s: 'w_pistol', cls: 'gun' }, rifle = { k: 'stamp', s: 'w_rifle', cls: 'gun' }, mace = { k: 'pole', len: 16, head: 'w_ball', h: 'iron', m: 'iron' }, axe = { k: 'pole', len: 22, head: 'w_axe', h: 'wood' }, spear = { k: 'pole', len: 34, head: 'w_spear', h: 'wood', cls: 'thrust', hold: .45 }, tri = { k: 'pole', len: 32, head: 'w_trident', h: 'wood', g: 'gold', cls: 'thrust', hold: .45 }, hammer = { k: 'pole', len: 22, head: 'w_hammer', h: 'wood', g: 'iron', m: 'iron' }, clubw = { k: 'stamp', s: 'w_club', m: 'wood' }, scy = { k: 'pole', len: 30, head: 'w_scythe', h: 'wood', hy: 2 }, anchor = { k: 'pole', len: 20, head: 'w_anchor', h: 'rope', m: 'iron', g: 'iron', hy: 6 };
  var mar = { k: 'jacket', c: 'marine', in: 'seablue', cuff: 'seablue', emblem: 'gull', trim: 'seablue', belt: 'navy' }, marp = { c: 'seablue', len: 1, shoe: 'black' };
  R.FOES = [
    // East Blue Dawn: the marines
    { id: 'recruit', name: 'Harbour Recruit', list: 1, build: 'chunkS', skin: 'skin2', hair: ['short', 'hbrown'], hat: { k: 'kepi', c: 'marine', band: 'seablue', trim: 'navy', big: 1.22 }, top: mar, bottom: marp, weapon: { k: 'pole', len: 30, head: 'w_boathook', h: 'wood', hold: .3 }, st: 'carry', stance: { aF: [55, 110], aB: [40, 100], w: 0 }, face: { e: 'wide', m: 'oh' } },
    { id: 'son', name: "Commander's Son", build: 'chunkK', skin: 'skin1', hair: ['bob', 'hblond'], top: { k: 'coat', c: 'pink', in: 'cream', tails: 6, cuff: 'gold' }, bottom: { c: 'ivory', len: 1 }, weapon: sab, face: { e: 'calm', m: 'smirk' } },
    { id: 'mswords', name: 'Marine Swordsman', build: 'chunk', skin: 'skin3', hair: ['topknot', 'hblack'], hat: null, top: mix(mar, { sl: 0, k: 'shirt' }), bottom: marp, weapon: kat, face: { e: 'angry', m: 'line' }, trinket: { k: 'scarf', c: 'seablue', len: 5 } },
    { id: 'taxsgt', name: 'Tax Sergeant', list: 1, build: 'chunkF', skin: 'skin2', hair: ['bald'], beard: ['stache', 'hbrown'], hat: { k: 'kepi', c: 'navy', band: 'brass', trim: 'black' }, top: { k: 'jacket', c: 'navy', buttons: 2, trim: 'brass', cuff: 'brass', belt: 'leather' }, bottom: { c: 'charcoal', len: 1, shoe: 'black' }, weapon: clubw, trinket: { k: 'worn', at: 'belt', s: 'ledger' }, st: 'heavy', face: { e: 'mean', m: 'frown' } },
    { id: 'officer', name: 'Marine Officer', build: 'chunk', skin: 'skin1', hair: ['slick', 'hgrey'], hat: { k: 'cap', c: 'marine', band: 'navy', trim: 'navy' }, top: { k: 'coat', c: 'marine', in: 'navy', tails: 11, ep: 2, cuff: 'gold', collar: 1, cape: { c: 'marine', len: 22, wide: .9 } }, bottom: { c: 'navy', len: 1, boots: ['black', .6] }, weapon: sab, off: gun, face: { e: 'calm', m: 'frown' } },
    // Clown Harbor
    { id: 'juggler', name: 'Knife Juggler', list: 1, build: 'chunkS', skin: 'skin1', hair: ['afro', 'horange'], top: { k: 'shirt', c: 'lime', stripes: 'plum', sl: 2 }, bottom: { c: 'plum', len: 1, baggy: 1.3 }, trinket: { k: 'juggle' }, st: 'fist', stance: { lean: 14, aF: [30, 150], aB: [60, 160], hF: 'open', hB: 'open' }, face: { e: 'wide', m: 'grin' }, marks: [['scarX', .5, .1]] },
    { id: 'tamer', name: 'Beast Tamer', build: 'chunkF', skin: 'skin3', hair: ['wild', 'hwhite'], top: { k: 'vest', c: 'mustard' }, bottom: { c: 'brown', len: .5 }, weapon: { k: 'stamp', s: 'w_whip', m: 'leather', g: 'brass' }, st: 'carry', face: { e: 'shade', m: 'grin' } },
    { id: 'acrobat', name: 'Acrobat Swordsman', build: 'chunkS', skin: 'skin2', hair: ['pony', 'hpurple'], top: { k: 'shirt', c: 'teal', sl: 0, stripes: 'cream' }, bottom: { c: 'cream', len: 1, baggy: 1.2, sash: 'orange' }, weapon: sab, off: sab, face: { e: 'happy', m: 'smile' } },
    // Quiet Shore
    { id: 'catcrew', name: "Black Cat's Crew", build: 'chunk', skin: 'skin4', hair: ['mohawk', 'hgreen'], top: { k: 'vest', c: 'black', trim: 'gold' }, bottom: { c: 'charcoal', len: 1, sash: 'forest' }, weapon: cut, face: { e: 'patch', m: 'fang' } },
    { id: 'hypno', name: 'The Hypnotist', build: 'chunkS', skin: 'skin1', hair: ['bob', 'hblue'], hat: { k: 'tophat', c: 'black', band: 'plum' }, top: { k: 'coat', c: 'black', in: 'plum', tails: 13, cuff: 'white' }, bottom: { c: 'black', len: 1 }, weapon: { k: 'pole', len: 12, head: 'w_staff', h: 'gold', r: 'epic' }, st: 'carry', face: { e: 'shade', m: 'smile' } },
    // Sea Restaurant / Armada
    { id: 'mate', name: 'Armada First Mate', build: 'chunkB', skin: 'skin3', hair: ['bald'], beard: ['full', 'hblack'], top: { k: 'straps', c: 'leather', band: 'iron' }, bottom: { c: 'olive', len: 1, boots: ['leather', .5] }, weapon: anchor, st: 'heavy', face: { e: 'angry', m: 'grit' }, bracer: 'iron' },
    { id: 'bruiser', name: 'Galley Bruiser', list: 1, build: 'chunkB', skin: 'skin2', hair: ['short', 'hblond'], beard: ['stache', 'hblond'], hat: { k: 'tophat', c: 'white', band: 'white' }, top: { k: 'shirt', c: 'white', sl: 0, apron: 'cream' }, bottom: { c: 'charcoal', len: 1 }, weapon: { k: 'stamp', s: 'w_pan', m: 'iron' }, off: { k: 'stamp', s: 'w_ladle' }, st: 'heavy', stance: { aF: [20, 110], w: 26.6 }, face: { e: 'angry', m: 'frown' } },
    // Fishman Fortress (dungeon 1)
    { id: 'lancer', name: 'Reef Lancer', list: 1, build: 'chunk', race: 'seaborn', skin: 'fishblue', hair: ['fin', 'fin'], top: { k: 'straps', c: 'leather' }, bottom: { c: 'navy', len: .5 }, barefoot: 1, weapon: { k: 'pole', len: 34, head: 'w_spear', h: 'coral', m: 'coral', g: 'coral', cls: 'thrust', hold: .45 }, st: 'thrust', stance: { py: 4, lean: 12 }, face: { e: 'mean', m: 'fang' } },
    { id: 'fsniper', name: 'Fishman Sniper', build: 'chunkS', head: 'frog', skin: 'fishgreen', ears: 'fin', top: { k: 'vest', c: 'brown' }, bottom: { c: 'tan', len: .5 }, barefoot: 1, weapon: rifle, face: { e: 'dot', m: 'line', ey: -2 }, noear: 1 },
    { id: 'sixarm', name: 'Six-Arm Swordsman', build: 'chunk', head: 'octo', skin: 'fishred', arms: 2, top: { k: 'bare' }, bottom: { c: 'plum', len: 1, baggy: 1.2, sash: 'cream' }, barefoot: 1, weapon: kat, face: { e: 'angry', m: 'none' }, noear: 1 },
    { id: 'fmartial', name: 'Fishman Martial Artist', build: 'chunk', head: 'round', skin: 'fishteal', ears: 'fin', hair: ['topknot', 'hblack'], top: { k: 'robe', c: 'ivory', trim: 'black', belt: 'black' }, bottom: { c: 'ivory', len: 1, baggy: 1.2 }, barefoot: 1, st: 'fist', face: { e: 'calm', m: 'frown' } },
    { id: 'sharkcap', name: 'Shark Captain', build: 'chunkB', head: 'shark', skin: 'fishgrey', top: { k: 'vest', c: 'mustard', trim: 'black' }, bottom: { c: 'black', len: .5 }, barefoot: 1, weapon: { k: 'blade', len: 26, w: 5, serr: 1, curve: 2, tip: 6, guard: 'bar', m: 'bone', g: 'iron' }, st: 'heavy', face: { e: 'angry', m: 'shark' }, noear: 1, marks: [['scar', 'chest', -3]] },
    // Desert Kingdom (dungeon 2)
    { id: 'stalker', name: 'Dune Stalker', list: 1, build: 'chunkS', skin: 'skin4', hat: { k: 'hood', c: 'sand' }, top: { k: 'coat', c: 'sand', sl: 2, tails: 9, tatter: 1, belt: 'brown' }, bottom: { c: 'tan', len: 1, baggy: 1.2, shoe: 'sand' }, weapon: { k: 'blade', len: 13, w: 2, curve: 6, guard: 'none', gl: 3, twin: 1 }, trinket: { k: 'scarf', c: 'sand', len: 15 }, st: 'swing', face: { e: 'glow', m: 'none' }, glowM: 'fxw' },
    { id: 'blademan', name: 'The Blade Man', build: 'chunk', skin: 'skin2', hair: ['bald'], top: { k: 'bare' }, bottom: { c: 'black', len: 1, sash: 'crimson' }, weapon: { fist: 'w_spear', m: 'steel', g: 'steel' }, st: 'fist', glove: 'steel', bracer: 'steel', face: { e: 'calm', m: 'line' }, marks: [['stitch', 'chest', -3]] },
    { id: 'shadowop', name: 'Shadow Operative', build: 'chunkS', skin: 'skin4', hat: { k: 'hood', c: 'charcoal' }, top: { k: 'coat', c: 'charcoal', sl: 2, tails: 7, belt: 'wine' }, bottom: { c: 'black', len: 1 }, weapon: { k: 'blade', len: 10, w: 2, curve: 2, guard: 'none', gl: 3, m: 'obsidian' }, off: { k: 'blade', len: 10, w: 2, curve: 2, guard: 'none', gl: 3, m: 'obsidian' }, face: { e: 'glow', m: 'none' }, glowM: 'fxw' },
    { id: 'sandw', name: 'Sand Soldier', build: 'chunk', skin: 'sand', headM: 'sand', hair: ['bald'], top: { k: 'bare' }, bottom: { c: 'sand', len: 1, baggy: 1.3, shoe: 'sand' }, weapon: spear, face: { e: 'skull', m: 'none' }, noear: 1, abs: 0 },
    // Ghost Ship (dungeon 3)
    { id: 'stitched', name: 'Stitched Deckhand', list: 1, build: 'chunk', skin: 'zombie', hair: ['tufts', 'hgrey'], top: { k: 'shirt', c: 'grey', sl: 0, stripes: 'charcoal' }, bottom: { c: 'brown', len: .5 }, barefoot: 1, longArm: 1.7, st: 'fist', stance: { aF: [10, 30], aB: [80, 88], lean: 10 }, face: { e: 'dead', m: 'stitch' }, marks: [['stitch', -.3, -.7], ['stitch', 'chest', -4]] },
    { id: 'skeleton', name: 'Drowned Skeleton', build: 'chunkS', head: 'skull', skin: 'bone', hat: { k: 'bandana', c: 'bloodred' }, top: { k: 'vest', c: 'charcoal' }, bottom: { c: 'charcoal', len: .5, shoe: 'bone' }, weapon: cut, prop: { rA: [1.5, 1.3, 1.2], rL: [1.7, 1.5, 1.4], waW: 5 }, abs: 0, face: { e: 'skull', m: 'skull' }, noear: 1 },
    { id: 'invisible', name: 'Invisible Hunter', build: 'chunk', skin: 'ghostskin', hair: ['wild', 'hwhite'], top: { k: 'coat', c: 'ghostskin', tails: 10 }, bottom: { c: 'ghostskin', len: 1 }, weapon: rifle, face: { e: 'glow', m: 'grin' }, glowM: 'r_rare', finish: 'ghost' },
    { id: 'reaper', name: 'Ghost Ship Reaper', build: 'chunkS', head: 'skull', skin: 'bone', hat: { k: 'hood', c: 'black' }, top: { k: 'robe', c: 'black', trim: 'plum', tails: 14, tatter: 1 }, bottom: { c: 'black', len: 1, baggy: 1.3 }, weapon: scy, st: 'carry', face: { e: 'glow', m: 'skull' }, glowM: 'r_epic', noear: 1 },
    // Great Prison (dungeon 4)
    { id: 'warder', name: 'Cell-Block Warder', list: 1, build: 'chunkB', skin: 'skin2', hat: { k: 'helm', c: 'iron' }, top: { k: 'plate', c: 'iron', trim: 'charcoal', pads: 2, padc: 'iron', sl: 2 }, bottom: { c: 'charcoal', len: 1, greave: 'iron' }, weapon: mace, off: { k: 'door', w: 15, h: 24, c: 'iron' }, trinket: { k: 'worn', at: 'belt', s: 'keys' }, st: 'heavy', stance: { aB: [60, 80] }, face: { e: 'mean', m: 'grit' } },
    { id: 'poison', name: 'Poison Warden', build: 'chunkF', skin: 'plum', headM: 'plum', hair: ['bald'], horns: 1, top: { k: 'coat', c: 'black', in: 'wine', tails: 10, ep: 1, collar: 2 }, bottom: { c: 'black', len: 1 }, st: 'fist', face: { e: 'angry', m: 'fang' }, noear: 1 },
    { id: 'jailbeast', name: 'Jailer Minotaur', build: 'chunkB', head: 'beast', skin: 'ogre', horns: 2, top: { k: 'straps', c: 'iron' }, bottom: { c: 'brown', len: .5 }, barefoot: 1, weapon: hammer, st: 'heavy', face: { e: 'beastie', m: 'none' }, noear: 1, bracer: 'iron' },
    // String Kingdom (dungeon 5)
    { id: 'toy', name: 'String Tyrant Soldier', build: 'chunkK', skin: 'tan', headM: 'tan', hair: ['bald'], hat: { k: 'tophat', c: 'crimson', band: 'gold' }, top: { k: 'jacket', c: 'crimson', in: 'white', cuff: 'gold', buttons: 1, trim: 'gold' }, bottom: { c: 'navy', len: 1, shoe: 'black' }, weapon: rifle, face: { e: 'dot', m: 'stitch' }, noear: 1 },
    { id: 'colossus', name: 'Stone Colossus', build: 'chunkB', scale: 1.3, skin: 'stone', headM: 'stone', head: 'square', hair: ['bald'], top: { k: 'bare' }, bottom: { c: 'stone', len: 1, shoe: 'stone' }, st: 'fist', face: { e: 'glow', m: 'grit' }, glowM: 'r_legendary', noear: 1, abs: 0 },
    { id: 'gladiator', name: 'Colosseum Gladiator', build: 'chunk', skin: 'skin4', hair: ['mohawk', 'hred'], hat: null, top: { k: 'straps', c: 'leather', pads: 2, padc: 'brass' }, bottom: { c: 'crimson', len: .5, boots: ['leather', .7] }, weapon: { k: 'blade', len: 18, w: 4, edge: 'double', guard: 'bar' }, off: { k: 'shield', size: 6, c: 'brass', trim: 'crimson' }, face: { e: 'angry', m: 'shout' } },
    // Samurai Country (dungeon 6)
    { id: 'beastp', name: 'Beasts Pirate', build: 'chunk', skin: 'skin3', horns: 1, hair: ['wild', 'hblack'], top: { k: 'vest', c: 'plum', pads: 1, padc: 'bone' }, bottom: { c: 'charcoal', len: 1, sash: 'orange' }, weapon: clubw, face: { e: 'angry', m: 'fang' } },
    { id: 'ronin', name: 'Wandering Ronin', build: 'chunkS', skin: 'skin2', hair: ['pony', 'hblack'], hat: { k: 'kasa', c: 'straw', trim: 'brown' }, top: { k: 'robe', c: 'teal', trim: 'cream', tails: 9, belt: 'black' }, bottom: { c: 'charcoal', len: 1, baggy: 1.3, flare: 1.6 }, weapon: kat, face: { e: 'calm', m: 'line' } },
    { id: 'oni', name: 'Wildfire Oni', build: 'chunkB', skin: 'oni', horns: 2, hair: ['wild', 'hwhite'], top: { k: 'bare' }, bottom: { c: 'mustard', len: .5, sash: 'black' }, barefoot: 1, weapon: { k: 'stamp', s: 'w_club', m: 'iron' }, st: 'heavy', face: { e: 'angry', m: 'tusk' }, ears: 'point', noear: 1 },
    { id: 'ninja', name: 'Shogun Ninja', build: 'chunkK', skin: 'skin2', hat: { k: 'hood', c: 'navy' }, top: { k: 'shirt', c: 'navy', sl: 2, belt: 'crimson' }, bottom: { c: 'navy', len: 1 }, weapon: { k: 'blade', len: 14, w: 2, guard: 'tsuba', gl: 3 }, trinket: { k: 'scarf', c: 'crimson', len: 12 }, face: { e: 'angry', m: 'none' } },
    // Giant Kingdom (dungeon 7) and the open sea
    { id: 'giant', name: 'Giant Warrior', build: 'chunkB', scale: 1.5, skin: 'skin2', hair: ['long', 'hred'], beard: ['long', 'hred'], hat: { k: 'helm', c: 'brass' }, top: { k: 'straps', c: 'leather', pads: 2, padc: 'brass' }, bottom: { c: 'forest', len: .5, boots: ['leather', .7, 'tan'] }, weapon: axe, st: 'heavy', face: { e: 'angry', m: 'shout' } },
    { id: 'birdman', name: 'Sky Raider', build: 'chunkS', head: 'bird', skin: 'ivory', headM: 'ivory', hair: ['mohawk', 'coral'], top: { k: 'vest', c: 'sky' }, bottom: { c: 'tan', len: .5, shoe: 'gold' }, weapon: spear, face: { e: 'beastie', m: 'none' }, noear: 1, trinket: { k: 'wings', r: 'common' } },
    { id: 'seasnake', name: 'Reef Serpent', rig: 'serpent', c: 'serpgreen', belly: 'belly', fins: 4, fin: 'jade', scale: .8, whisk: 'jade' },
    { id: 'eel', name: 'Thunder Eel', rig: 'serpent', c: 'serpdark', belly: 'mustard', bands: 'mustard', fins: 2, fin: 'mustard', scale: .9, r: 5, headS: 7, eye: 'E_beastG', glowM: 'r_legendary', teeth: 't_fangs' },
    { id: 'seaking', name: 'Sea King', rig: 'serpent', c: 'serpblue', belly: 'belly', fins: 6, fin: 'fin', horns: 1, frill: 'coral', whisk: 'serpblue', scale: 1.1 }
  ];
  R.FOE = {}; R.FOES.forEach(function (f) { R.FOE[f.id] = f; });
  // ---------- THE BOSS (design list 5.3, boss 1): Commodore Brasswick, the Bell of the Harbour: 2.3 times the hero. Phase 2 is an OVERRIDE of a few fields.
  R.BOSS = { id: 'brasswick', name: 'Commodore Brasswick', build: 'chunkB', scale: 2.05, headK: 1.18, skin: 'skin3', head: 'jaw', hair: ['slick', 'hgrey'], beard: ['chops', 'hgrey'], eyes: 'hred',
    hat: { k: 'bicorne', c: 'navy', trim: 'brass' }, top: { k: 'jacket', c: 'marine', in: 'navy', open: .5, ep: 2, collar: 1, cuff: 'brass', belt: 'navy', buttons: 1, trim: 'brass' }, bottom: { c: 'navy', len: 1, boots: ['black', .6, 'brass'] },
    weapon: { bell: 5.4, m: 'brass', cls: 'swing' }, st: 'heavy', stance: { aF: [18, 58], aB: [46, 118] }, face: { e: 'angry', m: 'frown' }, marks: [['scar', .2, -.5]] };
  R.BOSS2 = mix(R.BOSS, { id: 'brasswick2', name: 'Brasswick, THE CRACKED BELL', hat: null, hair: ['wild', 'hgrey'], top: { k: 'straps', c: 'navy', band: 'brass' }, weapon: { flail: 5, chain: 9, m: 'iron' }, stance: { aF: [-34, 24], aB: [46, 118], w: 296.6 }, face: { e: 'glow', m: 'grit' }, faceLock: 1, glowM: 'fxw', aura: 'cinder', rim: 'f_molten', marks: [['scar', .2, -.5], ['scarX', 'chest', -6]], scale: 2.2 });
  R.BOSSB = { id: 'leviathan', name: 'The Drowned Leviathan', rig: 'serpent', c: 'serppurple', belly: 'serpbone', fins: 8, fin: 'bloodred', horns: 1, frill: 'bloodred', whisk: 'serppurple', scale: 2.1, teeth: 't_fangs', eye: 'E_beastG', glowM: 'r_mythical' };
})();
