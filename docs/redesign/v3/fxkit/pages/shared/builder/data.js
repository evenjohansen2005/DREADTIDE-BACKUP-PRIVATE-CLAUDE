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
    salvager:  { slot: 'coat', name: "Salvager's Shirt", r: 'common', k: 'shirt', c: 'sailwhite', st: 'ts_salvager', sash: 'vermilion', tint: 1, sl: 1, legs: { c: 'indigo', len: 1 } },
    vest:      { slot: 'coat', name: 'Sailcloth Vest', r: 'common', k: 'vest', c: 'crimson', belt: 'rope', legs: { c: 'seablue', len: .5 } },
    cuirass:   { slot: 'coat', name: 'Barrel-Stave Cuirass', r: 'common', k: 'plate', c: 'wood', trim: 'iron', legs: { c: 'brown', len: 1 } },
    peacoat:   { slot: 'coat', name: "Dockmaster's Peacoat", r: 'uncommon', k: 'jacket', c: 'navy', buttons: 2, trim: 'brass', collar: 1, cuff: 'charcoal', legs: { c: 'charcoal', len: 1 } },
    privateer: { slot: 'coat', name: "Privateer's Long Coat", r: 'rare', k: 'coat', c: 'wine', in: 'cream', tails: 11, collar: 2, cuff: 'cream', belt: 'leather', legs: { c: 'charcoal', len: 1 } },
    coral:     { slot: 'coat', name: 'Coral-Grown Plate', r: 'epic', k: 'plate', c: 'iron', trim: 'charcoal', pads: 2, padc: 'iron', sl: 2, coral: 1, legs: { c: 'charcoal', len: 1 } },
    tide:      { slot: 'coat', name: 'Tidewoven Greatcoat', r: 'legendary', k: 'coat', c: 'teal', in: 'ivory', tails: 13, collar: 2, cuff: 'ivory', ep: 1, hem: 'water', legs: { c: 'navy', len: 1 } },
    furnace:   { slot: 'coat', name: 'Furnace-Heart Harness', r: 'legendary', k: 'straps', c: 'iron', band: 'iron', grate: 1, legs: { c: 'charcoal', len: 1, sash: 'rust' } },
    flags:     { slot: 'coat', name: 'Coat of a Hundred Flags', r: 'mythical', k: 'coat', c: 'black', in: 'crimson', tails: 12, collar: 2, cuff: 'brass', flags: ['crimson', 'mustard', 'ivory', 'teal'], cape: { c: 'black', len: 23, wide: 1.2, tatter: 1, lining: 'crimson' }, legs: { c: 'black', len: 1 } },
    // ---- BOOTS
    deckboots: { slot: 'boots', name: 'Deck Boots', r: 'common', boots: ['bootbrown', .5, 'tan'] },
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
    brasscut:  { slot: 'weapon', sh: 'cutlass', name: 'Brass-Hilt Cutlass', r: 'uncommon', k: 'blade', len: 25, w: 5, curve: 5, belly: 1, guard: 'cup', g: 'brass' },
    pistol:    { slot: 'weapon', sh: 'pistol', name: 'Harbour Flintlock', r: 'uncommon', k: 'stamp', s: 'w_pistol', cls: 'gun' },
    longblade: { slot: 'weapon', sh: 'long blade', name: 'Moonwake Long Blade', r: 'rare', k: 'blade', len: 27, w: 2, curve: 4, guard: 'tsuba', gl: 5, h: 'navy', glow: 1 },
    twin:      { slot: 'weapon', sh: 'twin blades', name: 'Twin Gull Blades', r: 'rare', k: 'blade', len: 16, w: 3, curve: 3, belly: 1, guard: 'bar', twin: 1, glow: 1 },
    trident:   { slot: 'weapon', sh: 'staff or trident', name: 'Tide Trident', r: 'rare', k: 'pole', len: 30, head: 'w_trident', h: 'wood', g: 'brass', cls: 'thrust', hold: .45 },
    gauntlets: { slot: 'weapon', sh: 'claws or gauntlets', name: 'Breaker Gauntlets', r: 'rare', fist: 'w_gauntlet', m: 'iron', g: 'brass', cls: 'fist' },
    cannon:    { slot: 'weapon', sh: 'cannon', name: 'Deck Cannon', r: 'epic', k: 'stamp', s: 'w_cannon', cls: 'gun' },
    heavy:     { slot: 'weapon', sh: 'heavy blade', name: 'Stormcleaver', r: 'epic', k: 'blade', len: 27, w: 6, clip: 1, tip: 7, guard: 'bar', gl: 6, glow: 1, tassel: 'crimson', h: 'wine' },
    // five pieces DRAWN BY HAND in the paper-doll lab (pd_art.js), merged in round three
    sunfang:   { slot: 'weapon', sh: 'long blade', name: 'Sunfang', r: 'legendary', k: 'blade', st: 'pd_sunfang', len: 30, w: 4, m: 'ivory', g: 'wine', glow: 1, drawn: 1 },
    emberfang: { slot: 'weapon', sh: 'long blade', name: 'Emberfang', r: 'mythical', k: 'blade', st: 'pd_emberfang', len: 34, w: 5, m: 'obsidian', g: 'bloodred', h: 'leather', glow: 1, embers: 1, drawn: 1 },
    sunhat:    { slot: 'hat', name: 'Sun Admiral Bicorne', r: 'legendary', k: 'sunhat', c: 'charcoal', trim: 'brass', drawn: 1 },
    krakencrown: { slot: 'hat', name: 'Crown of the Deep', r: 'mythical', k: 'krakencrown', c: 'plum', trim: 'coral', drawn: 1 },
    sunaegis:  { slot: 'trinket', name: 'Sun Aegis', r: 'legendary', k: 'aegis', st: 'pd_sunaegis', m: 'charcoal', drawn: 1 },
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
  (function () { var T = M.STAMPS, set = function (n, ax, ay, noW) { if (!T[n]) return; T[n].ax = ax; T[n].ay = ay; if (noW) T[n].rows = T[n].rows.map(function (r) { return r.replace(/W/g, 'H'); }); };
    set('pd_sunbicorne', 15, 11, 1); set('pd_krakencrown', 15, 11, 1); set('pd_sunfang', 4, 22, 1); set('pd_emberfang', 4, 25, 1); set('pd_sunaegis', 7, 9, 1); })();
  R.SLOTS = ['hat', 'coat', 'boots', 'trinket', 'weapon', 'aura'];
  R.STYLES = ['blade', 'brawler', 'kicker', 'agent', 'heavy'];
  R.bySlot = function (s) { return Object.keys(I).filter(function (k) { return I[k].slot === s; }); };
  R.HERO = { race: 'human', skin: 'skin2', hair: ['gale', 'hcopper'], eyes: 'hteal', face: { e: 'keen', m: 'grin' }, layered: 1, style: 'blade', scarf: 'seateal', hat: null, coat: 'salvager', boots: 'deckboots', trinket: null, weapon: 'brasscut', aura: null };

  /* THE LOOK: ONE base hero for every player (owner, 2026-12-14); players differ by palette swaps and small stamps, never by new full sheets.
     PLAYER.look = { hair, hairColor, skin, face, colorA, colorB }: each is a name from these lists (or its index). colorA = scarf and sash, colorB = trousers. */
  R.LOOK = { hair: ['gale', 'crop', 'tail', 'mop', 'bob', 'buns', 'crest', 'long'], hairColor: ['hcopper', 'hblack', 'hbrown', 'hblond', 'hwhite', 'hblue', 'hpink', 'hpurple'], skin: ['skin2', 'skin1', 'skin3', 'skin4', 'skin5'],
    face: ['keen', 'happy', 'calm', 'wide', 'mean', 'tired', 'focus'], colorA: ['seateal', 'vermilion', 'mustard', 'plum', 'forest', 'sky', 'coral', 'charcoal'], colorB: ['indigo', 'charcoal', 'brown', 'wine', 'olive', 'teal', 'sand', 'black'] };
  R.FACES = { keen: { e: 'keen', m: 'grin' }, happy: { e: 'happy', m: 'smile' }, calm: { e: 'calm', m: 'line' }, wide: { e: 'wide', m: 'smile' }, mean: { e: 'mean', m: 'frown' }, tired: { e: 'tired', m: 'line' }, focus: { e: 'focus', m: 'smirk' } };
  R.fromLook = function (look, gearSet) { look = look || {}; gearSet = gearSet || {}; var L = R.LOOK, o = {}, k;
    function pick(key, v, alias) { var list = L[key]; if (typeof v === 'number') return list[((v % list.length) + list.length) % list.length]; if (list.indexOf(v) >= 0) return v; if (alias && list.indexOf(alias + v) >= 0) return alias + v; return list[0]; }
    var rc = mix(R.HERO, { skin: typeof look.skin === 'number' ? 'skin' + Math.min(5, Math.max(1, look.skin)) : pick('skin', look.skin), hair: [pick('hair', look.hair), pick('hairColor', look.hairColor || look.hairCol, 'h')], face: R.FACES[pick('face', look.face)], colorA: pick('colorA', look.colorA), colorB: pick('colorB', look.colorB) });
    rc.scarf = rc.colorA; var alias = { top: 'coat', off: 'trinket' };
    for (k in gearSet) { var slot = alias[k] || k, it = I[gearSet[k]]; if (R.SLOTS.indexOf(slot) >= 0 && (gearSet[k] === null || (it && it.slot === slot))) rc[slot] = gearSet[k]; }
    return rc; };
  R.randomLook = function (seed) { var s = seed * 2654435761 >>> 0; function r(n) { s = (s * 1664525 + 1013904223) >>> 0; return Math.floor(s / 4294967296 * n); } var L = R.LOOK; return { hair: L.hair[r(8)], hairColor: L.hairColor[r(8)], skin: L.skin[r(5)], face: L.face[r(7)], colorA: L.colorA[r(8)], colorB: L.colorB[r(8)] }; };
  /* THE CREW: eight archetypes of our own world (CAST.md). They join the ship, stand in the hall as small figures and can be drawn at stage size. */
  R.CREW = [
    { id: 'wren', name: 'Wren', role: 'Chartkeeper', build: 'chunkS', skin: 'skin4', hair: ['tail', 'hwhite'], eyes: 'hpurple', top: { k: 'coat', c: 'plum', in: 'cream', tails: 9, cuff: 'cream' }, bottom: { c: 'charcoal', len: 1, boots: ['leather', .5] }, weapon: { k: 'pole', len: 22, head: 'w_staff', h: 'wood' }, st: 'carry', face: { e: 'calm', m: 'smile' }, why: 'reads the sea from a tide-staff: white tied hair, plum coat' },
    { id: 'brakka', name: 'Brakka', role: 'Boilerwright', build: 'chunkF', skin: 'skin3', hair: ['bald'], beard: ['full', 'hred'], top: { k: 'straps', c: 'leather', band: 'brass' }, bottom: { c: 'olive', len: 1, boots: ['black', .5, 'brass'] }, weapon: { k: 'pole', len: 18, head: 'w_hammer', h: 'wood', g: 'iron', m: 'iron' }, st: 'heavy', face: { e: 'goggles', m: 'grin' }, why: 'keeps the boiler alive: goggles, a red beard, a riveting hammer' },
    { id: 'sorrel', name: 'Sorrel', role: 'Galley Witch', build: 'chunkS', skin: 'skin1', hair: ['mop', 'hpink'], eyes: 'hgreen', top: { k: 'shirt', c: 'teal', sl: 1, apron: 'cream' }, bottom: { c: 'brown', len: 1 }, weapon: { k: 'stamp', s: 'w_ladle' }, st: 'carry', face: { e: 'happy', m: 'smile' }, why: 'cooks what the sea coughs up: pink curls, an apron, a ladle' },
    { id: 'quill', name: 'Quill', role: 'Ledger Thief', build: 'chunkK', skin: 'skin2', hair: ['crop', 'hblack'], hat: { k: 'hood', c: 'olive' }, top: { k: 'shirt', c: 'olive', sl: 2, belt: 'rope' }, bottom: { c: 'charcoal', len: 1 }, weapon: { k: 'blade', len: 9, w: 2, guard: 'none', gl: 3, twin: 1 }, face: { e: 'keen', m: 'smirk' }, why: 'a small hooded kid who stole the toll ledgers: two short knives' },
    { id: 'tide', name: 'Tide', role: 'Reef Singer', build: 'chunk', race: 'seaborn', skin: 'fishpale', hair: ['fin', 'coral'], top: { k: 'robe', c: 'ivory', trim: 'coral', belt: 'coral' }, bottom: { c: 'ivory', len: 1, baggy: 1.2 }, barefoot: 1, weapon: { k: 'pole', len: 28, head: 'w_trident', h: 'coral', g: 'coral', cls: 'thrust', hold: .45 }, st: 'thrust', face: { e: 'calm', m: 'line' }, why: 'a pale reef-born with a coral crest who sings ships off rocks' },
    { id: 'oro', name: 'Oro', role: 'Powder Monk', build: 'chunkB', skin: 'skin5', hair: ['topknot', 'hblack'], top: { k: 'robe', c: 'orange', trim: 'black', belt: 'black', sl: 0 }, bottom: { c: 'charcoal', len: 1, baggy: 1.3 }, barefoot: 1, weapon: { k: 'stamp', s: 'w_cannon', cls: 'gun' }, face: { e: 'shut', m: 'line' }, why: 'a calm giant of a gunner who carries the deck cannon in his arms' },
    { id: 'hale', name: 'Hale', role: 'Bone-Setter', build: 'chunkS', skin: 'skin2', hair: ['tail', 'hgrey'], top: { k: 'coat', c: 'ivory', in: 'forest', tails: 10, cuff: 'forest' }, bottom: { c: 'forest', len: 1 }, weapon: { k: 'stamp', s: 'w_saw', m: 'steel' }, st: 'carry', face: { e: 'tired', m: 'line' }, why: 'the ship surgeon: tired eyes, a long ivory coat, a bone saw' },
    { id: 'pim', name: 'Pim', role: 'Kite Lookout', build: 'chunkK', race: 'skyborn', skin: 'skin3', hair: ['gale', 'hblond'], top: { k: 'vest', c: 'sky', trim: 'ivory' }, bottom: { c: 'tan', len: .5 }, barefoot: 1, weapon: { k: 'stamp', s: 'spyglass' }, st: 'carry', face: { e: 'wide', m: 'grin' }, why: 'a sky-born kid who rides a kite above the mast' }
  ];
  // ---------- poses and animations. A frame is [pose, how many ticks it holds]; 10 ticks a second.
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  // STANCE = the fighting style: five families (section 3.2). The other entries are for enemies.
  var ST = R.ST = { blade: { py: 2.6, lean: 5, px: 1, splay: 1, fF: [-2, 0], fB: [2, 0], aF: [-30, 45], aB: [58, 150], w: 63.4, ow: 243.4 }, brawler: { py: 1.5, lean: 7, aF: [-12, 108], aB: [56, 136], w: 26.6, bounce: 1 }, kicker: { py: .5, lean: -7, px: -1.5, aF: [-24, 84], aB: [28, 112], fB: [-1, 4], w: 333.4 }, agent: { py: 0, lean: 0, aF: [-6, 8], aB: [10, 16], w: 206.6, hB: 'open', ow: 153.4 }, heavy: { py: 2.5, lean: 8, aF: [-30, 10], aB: [48, 120], w: 206.6, fF: [-2, 0], fB: [2, 0] },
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
    /* FIGHT ROUND THREE: walkin (2 frames), windup (1 held frame, NO white in it: the page tints it), stagger (1 held frame), getup (2 frames) */
    /* walkin: a real 4-frame walk (contact, passing, contact, passing), 2 ticks each, loops: the far foot leads, then the near one; the body dips at contact and rises at passing; arms swing against the legs */
    walkin: function (S) { var l = (S.lean || 0) + 6, y = S.py || 0, aF = S.aF || [-25, 62], aB = S.aB || [50, 128];
      function sw(a, d) { return [a[0] + d, a[1] + d * .6]; }
      return [[mix(S, { fB: [5, 0], fF: [-5, 0], py: y + .8, lean: l, aF: sw(aF, 14), aB: sw(aB, -14), ph: 0 }), 2], [mix(S, { fB: [-4, 0], fF: [5, 3], py: y - .7, lean: l - 1, aF: sw(aF, 4), aB: sw(aB, -4), ph: .25 }), 2],
              [mix(S, { fB: [-16, 0], fF: [20, 0], py: y + .8, lean: l, aF: sw(aF, -14), aB: sw(aB, 14), ph: .5 }), 2], [mix(S, { fB: [-6, 3], fF: [5, 0], py: y - .7, lean: l - 1, aF: sw(aF, -4), aB: sw(aB, 4), ph: .75 }), 2]]; },
    windup: function (S, cls) { return [[R.ANIMS.attack(S, cls)[0][0], 4]]; },
    stagger: function (S) { return [[mix(S, { px: -3, py: (S.py || 0) + 1, lean: -16, nod: -10, aF: [40, 10], aB: [70, 40], hB: 'open', fB: [-4, 0], ph: .3, face: { e: 'dead', m: 'oh' } }), 4]]; },
    getup: function (S) { return [[mix(S, { py: 9, lean: 40, nod: 14, aF: [30, 60], aB: [50, 70], ph: .2, face: { e: 'shut', m: 'grit' } }), 3], [mix(S, { py: 4.5, lean: 18, nod: 4, aF: [10, 50], ph: .5, face: { e: 'angry', m: 'grit' } }), 3]]; },
    /* COMBAT POSES (brief 006, 2026-12-14): crouch dash jump fall land downslash palm flurry_a flurry_b flurry_c hurt_air tumble. Airborne poses keep x, y = the point under the feet: the page lifts the figure. */
    crouch: function (S) { return [[mix(S, { px: -2, py: S.py + 6, lean: 10, twist: -.8, nod: 8, fF: [-1, 0], fB: [3, 0], aF: [-40, -150], w: 300, aB: [70, 120], hB: 'open', ph: .1, drag: .3, face: { e: 'angry', m: 'grit' } }), 2],
      [mix(S, { px: -3, py: S.py + 8, lean: 12, twist: -.9, nod: 10, fF: [-1, 0], fB: [3, 0], aF: [-45, -160], w: 305, aB: [75, 115], hB: 'open', ph: .2, drag: .4, sx: 1.06, sy: .94, face: { e: 'angry', m: 'grit' } }), 3]]; },
    dash: function (S) { return [[mix(S, { px: 5, py: S.py + 7, lean: 44, twist: .3, nod: 4, fB: [16, 0], fF: [-17, 2], aF: [-95, -100], w: 262, aB: [95, 85], hB: 'open', drag: -2, ph: .35, sx: 1.06, face: { e: 'angry', m: 'grit' } }), 2]]; },
    jump: function (S) { return [[mix(S, { px: 0, py: -6, lean: 8, nod: -8, fF: [-2, 9], fB: [6, 13], aF: [-50, -30], w: 215, aB: [150, 175], hB: 'open', drag: .4, ph: .2, sy: 1.05, face: { e: 'keen', m: 'grin' } }), 2]]; },
    fall: function (S) { return [[mix(S, { px: 0, py: -3, lean: -6, nod: -8, fF: [-4, 4], fB: [6, 2], aF: [95, 125], w: 110, aB: [130, 160], hB: 'open', drag: .8, ph: .5, face: { e: 'wide', m: 'oh' } }), 2]]; },
    land: function (S) { return [[mix(S, { py: S.py + 7, lean: 20, nod: 8, fF: [-6, 0], fB: [7, 0], aF: [30, 70], w: 120, aB: [95, 60], hB: 'open', sx: 1.08, sy: .92, ph: .6, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'dust', x: 0 }] }), 2],
      [mix(S, { py: S.py + 3, lean: 10, nod: 2, ph: .8 }), 2]]; },
    downslash: function (S) { return [[mix(S, { py: -6, lean: -10, nod: -6, fF: [0, 8], fB: [4, 10], aF: [168, -165], w: 320, aB: [120, 160], hB: 'fist', ph: .1, face: { e: 'angry', m: 'grit' } }), 2],
      [mix(S, { px: 3, py: -3, lean: 28, nod: 10, twist: .8, fF: [-3, 4], fB: [6, 6], aF: [110, 150], w: 165, aB: [40, 20], ph: .3, drag: -1, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', r: 32, a0: 10, a1: 165, w: 11, sk: .7, y: -4 }] }), 1],
      [mix(S, { px: 3, py: -1, lean: 30, nod: 12, twist: .8, fF: [-3, 2], fB: [6, 3], aF: [100, 160], w: 178, aB: [40, 20], ph: .4, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'arc', r: 32, a0: 100, a1: 170, w: 4, sk: 1.6, y: -4 }] }), 2]]; },
    palm: function (S) { return [[mix(S, { px: -1, py: S.py + 3, lean: -6, twist: -.8, aF: [-60, -5], hF: 'open', noWpn: 1, aB: [40, 120], hB: 'fist', ph: .1, face: { e: 'shut', m: 'line' } }), 3],
      [mix(S, { px: 3, py: S.py + 2, lean: 14, twist: .9, aF: [86, 90], hF: 'open', noWpn: 1, aB: [-30, 40], hB: 'fist', fB: [7, 0], fF: [-4, 0], drag: -.8, ph: .3, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'burst', at: 'hand', x: 5, y: 0, r0: 3, r: 12, n: 8, core: 3.4 }] }), 2],
      [mix(S, { px: 3, py: S.py + 2, lean: 13, twist: .9, aF: [86, 90], hF: 'open', noWpn: 1, aB: [-30, 40], hB: 'fist', fB: [7, 0], fF: [-4, 0], drag: -.4, ph: .45, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'ring', at: 'hand', x: 6, y: 0, r: 10 }] }), 3]]; },
    flurry_a: function (S) { return [[mix(S, { px: 2, py: S.py + 1, lean: 2, nod: -6, twist: .5, fB: [5, 0], fF: [-3, 0], aF: [150, 170], w: 25, aB: [40, 100], drag: -.6, ph: .2, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', r: 26, a0: 150, a1: -20, w: 9, sk: 1.4, x: 9, y: -2 }] }), 1],
      [mix(S, { px: 2, py: S.py, lean: 0, nod: -8, twist: .5, fB: [5, 0], fF: [-3, 0], aF: [160, 176], w: 8, aB: [40, 100], drag: -.3, ph: .3, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'arc', r: 26, a0: 30, a1: -20, w: 4, sk: 1.6, x: 9, y: -2 }] }), 2]]; },
    flurry_b: function (S) { return [[mix(S, { px: 4, py: S.py + 5, lean: 26, nod: 10, twist: .8, fB: [8, 0], fF: [-4, 0], aF: [95, 140], w: 150, aB: [-20, 40], drag: -1, ph: .3, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', at: 'hand', x: 2, y: -6, r: 18, a0: 0, a1: 190, w: 8, sk: 1.4 }] }), 1],
      [mix(S, { px: 4, py: S.py + 6, lean: 28, nod: 12, twist: .8, fB: [8, 0], fF: [-4, 0], aF: [90, 152], w: 165, aB: [-20, 40], drag: -.5, ph: .4, face: { e: 'angry', m: 'grit' }, fx: [{ k: 'arc', at: 'hand', x: 2, y: -6, r: 18, a0: 120, a1: 200, w: 4, sk: 1.6 }] }), 2]]; },
    flurry_c: function (S) { return [[mix(S, { px: 8, py: S.py + 4, lean: 20, twist: 1, fB: [11, 0], fF: [-6, 1], aF: [88, 90], w: 90, aB: [-60, -40], hB: 'open', drag: -1.2, ph: .5, face: { e: 'angry', m: 'shout' }, fx: [{ k: 'arc', at: 'hand', x: 4, y: 0, r: 28, a0: 78, a1: 102, w: 18, sk: .5 }] }), 1],
      [mix(S, { px: 8, py: S.py + 4, lean: 21, twist: 1, fB: [11, 0], fF: [-6, 1], aF: [86, 90], w: 90, aB: [-60, -40], hB: 'open', drag: -.6, ph: .6, face: { e: 'angry', m: 'grit' } }), 2]]; },
    hurt_air: function (S) { return [[mix(S, { px: -4, py: -5, lean: -35, nod: -16, hx: -1, fF: [6, 8], fB: [10, 5], aF: [150, 120], aB: [170, 140], hB: 'open', w: 30, drag: 1.2, ph: .2, face: { e: 'hit', m: 'oh' }, fx: [{ k: 'burst', x: 6, y: 4, r0: 3, r: 9, n: 6 }] }), 1],
      [mix(S, { px: -6, py: -6, lean: -55, nod: -20, hx: -1, fF: [10, 10], fB: [14, 7], aF: [165, 140], aB: [178, 160], hB: 'open', w: 20, drag: 1, ph: .3, face: { e: 'hit', m: 'oh' } }), 3]]; },
    tumble: function (S) { var f = [], i; for (i = 0; i < 4; i++) f.push([mix(S, { px: 0, py: -6, lean: 30, nod: 20, fF: [4, 10], fB: [8, 9], aF: [70, 150], aB: [90, 160], w: 200, hB: 'fist', ph: i / 4, face: { e: 'shut', m: 'grit' }, rot: i }), 1]); return f; },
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
  var SERP = { walkin: function () { return [[{ ph: 0, reach: -8, rise: -10, jaw: .2 }, 2], [{ ph: .25, reach: -4, rise: -4, jaw: .3 }, 2], [{ ph: .5, reach: -1, rise: -9, jaw: .25 }, 2], [{ ph: .75, reach: -5, rise: -3, jaw: .35 }, 2]]; },
    /* COMBAT POSES of a sea beast (brief 006): coil, lunge, leap, three bites at three heights, spit (palm), knocked up, tumble */
    crouch: function () { return [[{ ph: .1, reach: -12, rise: -8, jaw: .1 }, 2], [{ ph: .15, reach: -14, rise: -11, jaw: 0 }, 3]]; },
    dash: function () { return [[{ ph: .2, reach: 22, rise: -4, jaw: .7 }, 2]]; },
    jump: function () { return [[{ ph: .2, reach: -2, rise: 16, jaw: .3 }, 2]]; },
    fall: function () { return [[{ ph: .4, reach: 6, rise: 8, jaw: .8 }, 2]]; },
    land: function () { return [[{ ph: .5, reach: -4, rise: -10, jaw: .2 }, 2], [{ ph: .6, reach: -2, rise: -3, jaw: .2 }, 2]]; },
    downslash: function () { return [[{ ph: .1, reach: -6, rise: 18, jaw: .8 }, 2], [{ ph: .3, reach: 16, rise: -14, jaw: 1, fx: [{ k: 'burst', r0: 4, r: 13 }] }, 1], [{ ph: .4, reach: 14, rise: -12, jaw: .4 }, 2]]; },
    palm: function () { return [[{ ph: .1, reach: -8, rise: -4, jaw: .2 }, 3], [{ ph: .3, reach: 8, rise: 4, jaw: 1, fx: [{ k: 'burst', r0: 3, r: 12 }] }, 2], [{ ph: .5, reach: 6, rise: 3, jaw: .9 }, 3]]; },
    flurry_a: function () { return [[{ ph: .2, reach: 16, rise: 14, jaw: 1, fx: [{ k: 'burst', r0: 4, r: 12 }] }, 1], [{ ph: .3, reach: 14, rise: 13, jaw: .4 }, 2]]; },
    flurry_b: function () { return [[{ ph: .4, reach: 22, rise: -12, jaw: 1, fx: [{ k: 'burst', r0: 4, r: 12 }] }, 1], [{ ph: .5, reach: 20, rise: -11, jaw: .3 }, 2]]; },
    flurry_c: function () { return [[{ ph: .6, reach: 30, rise: 0, jaw: 1, fx: [{ k: 'burst', r0: 4, r: 12 }] }, 1], [{ ph: .7, reach: 26, rise: 0, jaw: .5 }, 2]]; },
    hurt_air: function () { return [[{ ph: .2, reach: -16, rise: 12, jaw: .9, eye: 'E_fish' }, 1], [{ ph: .3, reach: -18, rise: 16, jaw: .7, eye: 'E_fish' }, 3]]; },
    tumble: function () { return [[{ ph: 0, reach: -14, rise: 12, jaw: .9, eye: 'E_fish' }, 1], [{ ph: .25, reach: -8, rise: -8, jaw: .5, eye: 'E_fish' }, 1], [{ ph: .5, reach: -16, rise: 4, jaw: 1, eye: 'E_fish' }, 1], [{ ph: .75, reach: -10, rise: -4, jaw: .6, eye: 'E_fish' }, 1]]; },   // a long beast rooted in the sea writhes instead of spinning windup: function () { return [[{ ph: .1, reach: -10, rise: 8, jaw: .1 }, 4]]; }, stagger: function () { return [[{ ph: .3, reach: -12, rise: -14, jaw: .9, eye: 'E_fish' }, 4]]; }, getup: function () { return [[{ ph: .2, reach: -6, rise: -16, jaw: .3 }, 3], [{ ph: .5, reach: -2, rise: -6, jaw: .2 }, 3]]; },
    idle: function () { var f = [], i; for (i = 0; i < 8; i++) f.push([{ ph: i / 8, jaw: .2 + .12 * Math.sin(i / 8 * 6.28), rise: Math.round(Math.sin(i / 8 * 6.28) * 1.5) }, 1]); return f; },
    attack: function () { return [[{ ph: .1, reach: -10, rise: 8, jaw: .1 }, 3], [{ ph: .2, reach: 22, rise: -18, jaw: 1, fx: [{ k: 'burst', r0: 4, r: 13 }] }, 1], [{ ph: .3, reach: 24, rise: -20, jaw: .5 }, 2], [{ ph: .5, reach: 8, rise: -6, jaw: .3 }, 2]]; },
    cast: function () { return [[{ ph: .1, reach: -6, rise: 10, jaw: 0 }, 3], [{ ph: .3, reach: 2, rise: 12, jaw: 1 }, 5], [{ ph: .6, reach: 0, rise: 4, jaw: .4 }, 2]]; },
    hit: function () { return [[{ ph: .2, reach: -14, rise: -4, jaw: .8, flash: 1, eye: 'E_fish' }, 1], [{ ph: .3, reach: -10, rise: -2, jaw: .6 }, 2], [{ ph: .5, reach: -4, jaw: .3 }, 2]]; },
    victory: function () { return [[{ ph: .1, rise: 6, jaw: 1 }, 3], [{ ph: .4, rise: 10, jaw: .2 }, 3], [{ ph: .7, rise: 6, jaw: 1 }, 3]]; },
    defeated: function () { return [[{ ph: .2, reach: -12, rise: -6, jaw: .9, flash: 1 }, 2], [{ ph: .4, reach: -4, rise: -22, jaw: .5 }, 2], [{ ph: .6, reach: 4, rise: -38, jaw: .2 }, 2], [{ ph: .8, reach: 8, rise: -50, jaw: 0, coil: 0 }, 6]]; } };
  // the frames of one animation for one recipe: [{fr (indexed frame), hold, pose}], cached
  var fcache = {};
  // the poses of one animation: [[pose, ticks], ...]. An attack starts with THE TELL: 0.4 s in which the weapon is white.
  R.poses = function (rc, name) { if (!R.ANIMS[name]) name = 'idle'; var ser = rc.rig === 'serpent', S = ser ? null : R.stance(rc), cls = ser ? null : R.attackOf(rc), list = ser ? (SERP[name] || SERP.idle)() : R.ANIMS[name](S, cls);
    if (name === 'attack') { var p0 = list[0][0], wv = rc.noTell ? 0 : cls === 'kick' ? 'foot' : 1; list.splice(0, 1, [mix(p0, { white: wv }), 2], [mix(p0, ser ? { white: 1, rise: (p0.rise || 0) + 1.5 } : { white: wv, white2: 1, py: (p0.py || 0) + .8, px: (p0.px || 0) - .7 }), 2]); }
    return list; };
  R.anim = function (rc, name, opt) {
    opt = opt || {}; var key = JSON.stringify(rc) + name + (opt.flip ? 'f' : '') + (opt.rim || ''); if (fcache[key]) return fcache[key];
    var list = R.poses(rc, name);
    var out = list.map(function (f) { var o = { hold: f[1], pose: f[0] }, c = null; Object.defineProperty(o, 'fr', { get: function () { return c || (c = R.frame(rc, f[0], opt)); } }); return o; }), k;
    for (k in fcache) if (Object.keys(fcache).length > 400) { delete fcache[k]; }
    return (fcache[key] = out);
  };
  R.still = function (rc, opt) { return R.anim(rc, 'idle', opt)[0].fr; };
  R.auraOf = function (rc) { var a = typeof rc.aura === 'string' ? I[rc.aura] : rc.aura; return a ? { aura: a.k, auraCols: a.cols || I.emberwake.cols } : {}; };
  // draw one tick of an animation with everything that is not in the sprite itself: aura behind, the borrowed shadow, the white hit flash
  R.frameAt = function (fs, tick, loop) { var tot = 0, i, t; fs.forEach(function (f) { tot += f.hold; }); t = loop ? tick % tot : Math.min(tick, tot - 1); for (i = 0; i < fs.length; i++) { if (t < fs[i].hold) return i; t -= fs[i].hold; } return fs.length - 1; };
  R.draw = function (ctx, rc, name, tick, x, y, k, o) { o = o || {}; var fs = R.anim(rc, name, o), i = R.frameAt(fs, tick, name === 'idle'), f = fs[i], tr = typeof rc.trinket === 'string' ? I[rc.trinket] : rc.trinket, dir = o.flip ? -1 : 1;
    var rot = f.pose.rot || 0, inf = rot ? f.fr.info || {} : null, pvy = 0;      // rot: quarter turns (pixel-true) about the middle of the body, for tumble; mirrored with flip
    var pvx = x; if (rot) { pvy = inf.chest ? (inf.pel ? (inf.chest[1] + inf.pel[1]) / 2 : inf.chest[1] * .6) : inf.head ? inf.head[1] * .5 : -28; pvy = Math.round(y + pvy * k); if (!inf.chest) { var pc0 = M.paint(f.fr); pvx = Math.round(x + dir * (pc0.width / 2 - f.fr.ox) * k); pvy = Math.round(y + (pc0.height / 2 - f.fr.oy) * k); } ctx.save(); ctx.translate(pvx, pvy); ctx.rotate(-rot * dir * Math.PI / 2); ctx.translate(-pvx, -pvy); }
    if (tr && tr.k === 'shadow') M.put(ctx, fs[(i + fs.length - 1) % fs.length].fr, x - dir * 7 * k, y - 4 * k, k, { finish: 'shadow' });
    M.put(ctx, f.fr, x, y, k, mix(mix(R.auraOf(rc), { st: o.st === undefined ? tick : o.st, finish: f.pose.flash ? 'flash' : (o.finish || rc.finish), fst: tick }), o.noAura ? { aura: null } : null)); if (rot) ctx.restore(); return f; };

  // ---------- FORTY ENEMIES, one line each. Names follow the game's story arcs and dungeons (docs/game/03, 09).
  var cut = { k: 'blade', len: 17, w: 3, curve: 3, belly: 1, guard: 'bar', m: 'iron', g: 'brass' }, sab = { k: 'blade', len: 20, w: 2, curve: 3, guard: 'cup' }, kat = { k: 'blade', len: 24, w: 2, curve: 4, guard: 'tsuba', h: 'black' };
  var gun = { k: 'stamp', s: 'w_pistol', cls: 'gun' }, rifle = { k: 'stamp', s: 'w_rifle', cls: 'gun' }, mace = { k: 'pole', len: 16, head: 'w_ball', h: 'iron', m: 'iron' }, axe = { k: 'pole', len: 22, head: 'w_axe', h: 'wood' }, spear = { k: 'pole', len: 34, head: 'w_spear', h: 'wood', cls: 'thrust', hold: .45 }, tri = { k: 'pole', len: 32, head: 'w_trident', h: 'wood', g: 'gold', cls: 'thrust', hold: .45 }, hammer = { k: 'pole', len: 22, head: 'w_hammer', h: 'wood', g: 'iron', m: 'iron' }, clubw = { k: 'stamp', s: 'w_club', m: 'wood' }, scy = { k: 'pole', len: 30, head: 'w_scythe', h: 'wood', hy: 2 }, anchor = { k: 'pole', len: 20, head: 'w_anchor', h: 'rope', m: 'iron', g: 'iron', hy: 6 };
  var mar = { k: 'jacket', c: 'marine', in: 'seablue', cuff: 'seablue', emblem: 'gull', trim: 'seablue', belt: 'navy' }, marp = { c: 'seablue', len: 1, shoe: 'black' };
  /* THE CAST RULE (CAST.md): a line is written from the ROLE and the PLACE of our own world, never from an arc of any show.
     No figure may match a known character in two or more of: hat, hair, colours of top and bottom, weapon habit, scar or mark. */
  R.BANNED = ['a straw hat on a captain', 'a straw hat with a red top and blue shorts', 'green hair with three swords', 'a black suit on a kicking cook', 'a long nose on a sniper', 'a saw nose on a shark man',
    'a white navy uniform with a cap and a neckerchief', 'a bald man with blades for arms', 'an octopus man with six swords', 'a horned helmet with a long beard on a giant', 'a top hat with glasses on a hypnotist', 'a toy soldier in a red coat'];
  var toll = { k: 'jacket', c: 'wine', st: 'ts_uniform', c2: 'mustard', sash: 'charcoal', in: 'mustard', cuff: 'brass', trim: 'brass', belt: 'charcoal' }, tollp = { c: 'charcoal', len: 1, boots: ['black', .5, 'brass'] }, sou = { k: 'souwester', c: 'mustard', band: 'charcoal' };
  R.FOES = [
    // THE TOLLWARDENS of Brassgate: the harbour company that taxes every keel. Oxblood coats, brass buttons, yellow oilskin hats.
    { id: 'recruit', fam: 'Tollwardens', name: 'Toll Recruit', list: 1, build: 'chunkS', skin: 'skin2', hair: ['crop', 'hbrown'], hat: mix(sou, { big: 1.1 }), top: toll, bottom: tollp, weapon: { k: 'pole', len: 30, head: 'w_boathook', h: 'wood', hold: .3 }, st: 'carry', stance: { aF: [55, 110], aB: [40, 100], w: 0 }, face: { e: 'wide', m: 'oh' }, why: 'a dock press-ganged kid in a yellow oilskin hat with a boathook: no white, no cap, no neckerchief' },
    { id: 'cadet', fam: 'Tollwardens', name: 'Bell Cadet', build: 'chunkK', skin: 'skin4', hair: ['mop', 'hblack'], top: mix(toll, { st: null, tails: 5 }), bottom: tollp, weapon: { k: 'stamp', s: 'w_bell', m: 'brass', g: 'wood' }, st: 'carry', face: { e: 'happy', m: 'grin' }, why: 'the harbour alarm: a small curly-haired kid ringing a hand bell in a coat two sizes too big' },
    { id: 'fencer', fam: 'Tollwardens', name: 'Toll Fencer', build: 'chunk', skin: 'skin3', hair: ['tail', 'hblack'], hat: null, top: mix(toll, { sl: 1 }), bottom: tollp, weapon: sab, face: { e: 'angry', m: 'line' }, why: 'the company duellist: tied hair, one thin sabre, rolled sleeves' },
    { id: 'taxsgt', fam: 'Tollwardens', name: 'Tax Sergeant', list: 1, build: 'chunkF', skin: 'skin2', hair: ['bald'], beard: ['stache', 'hbrown'], hat: { k: 'shako', c: 'wine', band: 'brass', trim: 'black' }, top: toll, bottom: tollp, weapon: clubw, trinket: { k: 'worn', at: 'belt', s: 'ledger' }, st: 'heavy', face: { e: 'mean', m: 'frown' }, why: 'a round tax man with a ledger on his belt and a tall brass shako' },
    { id: 'officer', fam: 'Tollwardens', name: 'Toll Captain', build: 'chunk', skin: 'skin1', hair: ['crop', 'hgrey'], hat: { k: 'bicorne', c: 'wine', trim: 'brass' }, top: { k: 'coat', c: 'wine', in: 'mustard', tails: 11, ep: 2, cuff: 'brass', collar: 1 }, bottom: tollp, weapon: sab, off: gun, face: { e: 'calm', m: 'frown' }, why: 'long oxblood coat, cocked hat, sabre and pistol: an officer of a trading company, not of a navy' },
    // TUMBLEDOWN FAIR: a wrecked fairground island whose showfolk turned wreckers
    { id: 'juggler', fam: 'Fair Wreckers', name: 'Knife Juggler', list: 1, build: 'chunkS', skin: 'skin1', hair: ['mop', 'horange'], top: { k: 'shirt', c: 'lime', stripes: 'plum', sl: 2 }, bottom: { c: 'plum', len: 1, baggy: 1.3 }, trinket: { k: 'juggle' }, st: 'fist', stance: { lean: 14, aF: [30, 150], aB: [60, 160], hF: 'open', hB: 'open' }, face: { e: 'wide', m: 'grin' }, marks: [['scarX', .5, .1]], why: 'from the design list: three knives in the air' },
    { id: 'firebreath', fam: 'Fair Wreckers', name: 'Fire Breather', build: 'chunkF', skin: 'skin3', hair: ['bald'], beard: ['goatee', 'hblack'], top: { k: 'straps', c: 'mustard', band: 'plum' }, bottom: { c: 'plum', len: 1, baggy: 1.3, sash: 'mustard' }, barefoot: 1, weapon: { k: 'pole', len: 13, head: 'w_staff', h: 'wood', m: 'f_molten' }, st: 'carry', face: { e: 'happy', m: 'oh' }, why: 'a big-bellied bald showman with a torch; replaces the beast tamer' },
    { id: 'ropedancer', fam: 'Fair Wreckers', name: 'Rope Dancer', build: 'chunkS', skin: 'skin4', hair: ['tail', 'hwhite'], top: { k: 'shirt', c: 'plum', sl: 0, stripes: 'lime' }, bottom: { c: 'cream', len: .5, sash: 'lime' }, barefoot: 1, weapon: { k: 'stamp', s: 'w_hook', m: 'iron' }, off: { k: 'stamp', s: 'w_hook', m: 'iron' }, face: { e: 'calm', m: 'smile' }, why: 'a barefoot tightrope walker with two cargo hooks; replaces the acrobat swordsman' },
    // THE FOGBANK: smugglers who work by lantern
    { id: 'smuggler', fam: 'Fog Smugglers', name: 'Fog Smuggler', build: 'chunk', skin: 'skin4', hat: { k: 'hood', c: 'olive' }, top: { k: 'coat', c: 'olive', sl: 2, tails: 8, belt: 'rope' }, bottom: { c: 'brown', len: 1, boots: ['leather', .6] }, weapon: cut, off: { k: 'hang', s: 'lantern', glowM: 'f_gold' }, face: { e: 'tired', m: 'line' }, why: 'oilskin hood, a lantern in the off hand; replaces the cat crew' },
    { id: 'lampcharm', fam: 'Fog Smugglers', name: 'Lamp Charmer', build: 'chunkS', skin: 'skin3', hat: { k: 'turban', c: 'teal', trim: 'mustard' }, beard: ['long', 'hwhite'], top: { k: 'robe', c: 'teal', trim: 'mustard', tails: 9, belt: 'mustard' }, bottom: { c: 'cream', len: 1, baggy: 1.3 }, weapon: { k: 'pole', len: 26, head: 'w_staff', h: 'wood', r: 'epic' }, st: 'carry', face: { e: 'shut', m: 'smile' }, why: 'an old signal-lamp keeper with a long white beard and closed eyes; replaces the hypnotist' },
    // THE IRON ARMADA: a fleet that lives on its ships
    { id: 'mate', fam: 'Iron Armada', name: 'Armada First Mate', build: 'chunkB', skin: 'skin3', hair: ['bald'], beard: ['full', 'hblack'], top: { k: 'straps', c: 'leather', band: 'iron' }, bottom: { c: 'olive', len: 1, boots: ['leather', .5] }, weapon: anchor, st: 'heavy', face: { e: 'angry', m: 'grit' }, bracer: 'iron', why: 'a bearded brute who swings a ship anchor' },
    { id: 'bruiser', fam: 'Iron Armada', name: 'Galley Bruiser', list: 1, build: 'chunkB', skin: 'skin2', hair: ['crop', 'hblond'], beard: ['stache', 'hblond'], hat: { k: 'beret', c: 'white' }, top: { k: 'shirt', c: 'white', sl: 0, apron: 'cream' }, bottom: { c: 'charcoal', len: 1 }, weapon: { k: 'stamp', s: 'w_pan', m: 'iron' }, off: { k: 'stamp', s: 'w_ladle' }, st: 'heavy', stance: { aF: [20, 110], w: 26.6 }, face: { e: 'angry', m: 'shout' }, why: 'from the design list: the galley cook fights with pan and ladle (white apron, never a black suit, never kicks)' },
    // THE REEFBORN of the Drowned Stair (dungeon 1)
    { id: 'lancer', fam: 'Reefborn', name: 'Reef Lancer', list: 1, build: 'chunk', race: 'seaborn', skin: 'fishblue', hair: ['fin', 'fin'], top: { k: 'straps', c: 'leather' }, bottom: { c: 'navy', len: .5 }, barefoot: 1, weapon: { k: 'pole', len: 34, head: 'w_spear', h: 'coral', m: 'coral', g: 'coral', cls: 'thrust', hold: .45 }, st: 'thrust', stance: { py: 4, lean: 12 }, face: { e: 'mean', m: 'fang' }, why: 'from the design list: a coral lance' },
    { id: 'spitter', fam: 'Reefborn', name: 'Mire Spitter', build: 'chunkS', head: 'frog', skin: 'fishgreen', ears: 'fin', top: { k: 'vest', c: 'brown' }, bottom: { c: 'tan', len: .5 }, barefoot: 1, weapon: rifle, face: { e: 'dot', m: 'line', ey: -2 }, noear: 1, why: 'a frog-headed marksman with a blowpipe gun' },
    { id: 'urchin', fam: 'Reefborn', name: 'Urchin Guard', build: 'chunkF', race: 'seaborn', skin: 'plum', hair: ['bald'], top: { k: 'plate', c: 'charcoal', trim: 'plum', pads: 2, padc: 'charcoal', spikes: 2, spikec: 'pink', sl: 0 }, bottom: { c: 'charcoal', len: .5 }, barefoot: 1, weapon: mace, st: 'heavy', face: { e: 'dot', m: 'frown' }, why: 'a round guard grown over with sea-urchin spines; replaces the six-armed swordsman' },
    { id: 'tidemonk', fam: 'Reefborn', name: 'Tide Monk', build: 'chunk', head: 'round', skin: 'fishteal', ears: 'fin', hair: ['topknot', 'hblack'], top: { k: 'robe', c: 'ivory', trim: 'black', belt: 'black' }, bottom: { c: 'ivory', len: 1, baggy: 1.2 }, barefoot: 1, st: 'fist', face: { e: 'calm', m: 'frown' }, why: 'an open-hand fighter in a plain robe' },
    { id: 'carapace', fam: 'Reefborn', name: 'Captain Carapace', build: 'chunkB', head: 'frog', skin: 'coral', top: { k: 'plate', c: 'coral', trim: 'bloodred', pads: 3, padc: 'coral', sl: 0 }, bottom: { c: 'navy', len: .5 }, barefoot: 1, weapon: { fist: 'w_claws', m: 'coral', g: 'bloodred', cls: 'fist' }, st: 'fist', face: { e: 'dot', m: 'frown', ey: -2 }, noear: 1, why: 'a crab-shelled reef captain with claws and stalk eyes; replaces the saw-nosed shark man' },
    // THE GLASS DUNES (dungeon 2)
    { id: 'stalker', fam: 'Dune Folk', name: 'Dune Stalker', list: 1, build: 'chunkS', skin: 'skin4', hat: { k: 'hood', c: 'sand' }, top: { k: 'coat', c: 'sand', sl: 2, tails: 9, tatter: 1, belt: 'brown' }, bottom: { c: 'tan', len: 1, baggy: 1.2, shoe: 'sand' }, weapon: { k: 'blade', len: 13, w: 2, curve: 6, guard: 'none', gl: 3, twin: 1 }, trinket: { k: 'scarf', c: 'sand', len: 15 }, st: 'swing', face: { e: 'glow', m: 'none' }, glowM: 'fxw', why: 'from the design list: sand-coloured wraps, two hooked knives' },
    { id: 'glassduel', fam: 'Dune Folk', name: 'Glass Duelist', build: 'chunk', skin: 'skin3', hat: { k: 'turban', c: 'ivory', trim: 'aqua' }, hair: ['tail', 'hblack'], top: { k: 'vest', c: 'aqua', trim: 'ivory' }, bottom: { c: 'ivory', len: 1, baggy: 1.4, sash: 'aqua' }, weapon: { k: 'blade', len: 22, w: 3, curve: 6, belly: 1, guard: 'bar', m: 'f_diamond', g: 'brass' }, face: { e: 'keen', m: 'smirk' }, why: 'a duellist with one blade of dune glass; replaces the bald man with blades for arms' },
    { id: 'shadowop', fam: 'Dune Folk', name: 'Shadow Operative', build: 'chunkS', skin: 'skin4', hat: { k: 'hood', c: 'charcoal' }, top: { k: 'coat', c: 'charcoal', sl: 2, tails: 7, belt: 'wine' }, bottom: { c: 'black', len: 1 }, weapon: { k: 'blade', len: 10, w: 2, curve: 2, guard: 'none', gl: 3, m: 'obsidian' }, off: { k: 'blade', len: 10, w: 2, curve: 2, guard: 'none', gl: 3, m: 'obsidian' }, face: { e: 'glow', m: 'none' }, glowM: 'fxw', why: 'a hooded knife in the dark' },
    { id: 'sandw', fam: 'Dune Folk', name: 'Sand Soldier', build: 'chunk', skin: 'sand', headM: 'sand', hair: ['bald'], top: { k: 'bare' }, bottom: { c: 'sand', len: 1, baggy: 1.3, shoe: 'sand' }, weapon: spear, face: { e: 'skull', m: 'none' }, noear: 1, abs: 0, why: 'a soldier made of sand' },
    // THE LONG DROWNED: the ghost ship (dungeon 3)
    { id: 'stitched', fam: 'Long Drowned', name: 'Stitched Deckhand', list: 1, build: 'chunk', skin: 'zombie', hair: ['tufts', 'hgrey'], top: { k: 'shirt', c: 'grey', sl: 0, stripes: 'charcoal' }, bottom: { c: 'brown', len: .5 }, barefoot: 1, longArm: 1.7, st: 'fist', stance: { aF: [10, 30], aB: [80, 88], lean: 10 }, face: { e: 'dead', m: 'stitch' }, marks: [['stitch', -.3, -.7], ['stitch', 'chest', -4]], why: 'from the design list: one arm too long' },
    { id: 'skeleton', fam: 'Long Drowned', name: 'Drowned Skeleton', build: 'chunkS', head: 'skull', skin: 'bone', hat: { k: 'bandana', c: 'bloodred' }, top: { k: 'vest', c: 'charcoal' }, bottom: { c: 'charcoal', len: .5, shoe: 'bone' }, weapon: cut, prop: { rA: [1.5, 1.3, 1.2], rL: [1.7, 1.5, 1.4], waW: 5 }, abs: 0, face: { e: 'skull', m: 'skull' }, noear: 1, why: 'bones and a cutlass' },
    { id: 'wraith', fam: 'Long Drowned', name: 'Lantern Wraith', build: 'chunkS', skin: 'ghostskin', hat: { k: 'hood', c: 'ghostskin' }, top: { k: 'robe', c: 'ghostskin', tails: 12, tatter: 1 }, bottom: { c: 'ghostskin', len: 1, baggy: 1.3 }, off: { k: 'hang', s: 'lantern', glowM: 'f_frozen' }, st: 'carry', stance: { aB: [70, 100] }, face: { e: 'glow', m: 'none' }, glowM: 'fxw', finish: 'ghost', why: 'a see-through hooded ghost that carries a cold lantern; replaces the invisible hunter' },
    { id: 'reaper', fam: 'Long Drowned', name: 'Ghost Ship Reaper', build: 'chunkS', head: 'skull', skin: 'bone', hat: { k: 'hood', c: 'black' }, top: { k: 'robe', c: 'black', trim: 'plum', tails: 14, tatter: 1 }, bottom: { c: 'black', len: 1, baggy: 1.3 }, weapon: scy, st: 'carry', face: { e: 'glow', m: 'skull' }, glowM: 'fxw', noear: 1, why: 'folklore: a hooded skull with a scythe' },
    // THE DEEP LOCK: the prison under the sea (dungeon 4)
    { id: 'warder', fam: 'Deep Lock', name: 'Cell-Block Warder', list: 1, build: 'chunkB', skin: 'skin2', hat: { k: 'helm', c: 'iron' }, top: { k: 'plate', c: 'iron', trim: 'charcoal', pads: 2, padc: 'iron', sl: 2 }, bottom: { c: 'charcoal', len: 1, greave: 'iron' }, weapon: mace, off: { k: 'door', w: 15, h: 24, c: 'iron' }, trinket: { k: 'worn', at: 'belt', s: 'keys' }, st: 'heavy', stance: { aB: [60, 80] }, face: { e: 'mean', m: 'grit' }, why: 'from the design list: a cell door for a shield' },
    { id: 'alchemist', fam: 'Deep Lock', name: 'Brine Alchemist', build: 'chunkS', head: 'bird', skin: 'leather', headM: 'leather', hat: { k: 'hood', c: 'forest' }, top: { k: 'robe', c: 'forest', trim: 'lime', tails: 10, belt: 'leather' }, bottom: { c: 'charcoal', len: 1 }, weapon: { k: 'stamp', s: 'w_bottle', m: 'white', g: 'lime' }, st: 'carry', face: { e: 'dot', m: 'none' }, noear: 1, trinket: { k: 'bottles' }, why: 'a beak-masked prison doctor who throws bottles; replaces the horned poison warden' },
    { id: 'dragger', fam: 'Deep Lock', name: 'Chain Dragger', build: 'chunkB', skin: 'skin4', hair: ['bald'], top: { k: 'shirt', c: 'ivory', stripes: 'charcoal', sl: 0 }, bottom: { c: 'ivory', len: .5 }, barefoot: 1, weapon: { flail: 3.4, chain: 7, m: 'iron' }, st: 'heavy', stance: { aF: [-34, 24], w: 296.6 }, face: { e: 'mask', m: 'none' }, noear: 1, why: 'a prisoner in stripes and a bone mask who swings his own ball and chain; replaces the minotaur' },
    // THE CLOCKWORK COURT (dungeon 5)
    { id: 'windup', fam: 'Clockwork Court', name: 'Windup Sentry', build: 'chunkK', skin: 'brass', headM: 'brass', head: 'square', hd: null, hair: ['bald'], top: { k: 'plate', c: 'brass', trim: 'charcoal' }, bottom: { c: 'charcoal', len: 1, shoe: 'brass' }, weapon: spear, face: { e: 'glow', m: 'stitch' }, glowM: 'fxw', noear: 1, abs: 0, trinket: { k: 'worn', at: 'belt', s: 'keys' }, why: 'a small brass machine with a square head and lamp eyes; replaces the toy soldier' },
    { id: 'colossus', fam: 'Clockwork Court', name: 'Stone Colossus', build: 'chunkB', scale: 1.3, skin: 'stone', headM: 'stone', head: 'square', hair: ['bald'], top: { k: 'bare' }, bottom: { c: 'stone', len: 1, shoe: 'stone' }, st: 'fist', face: { e: 'glow', m: 'grit' }, glowM: 'fxw', noear: 1, abs: 0, why: 'a walking statue' },
    { id: 'gladiator', fam: 'Clockwork Court', name: 'Pit Gladiator', build: 'chunk', skin: 'skin4', hair: ['mohawk', 'hred'], hat: null, top: { k: 'straps', c: 'leather', pads: 2, padc: 'brass' }, bottom: { c: 'crimson', len: .5, boots: ['leather', .7] }, weapon: { k: 'blade', len: 18, w: 4, edge: 'double', guard: 'bar' }, off: { k: 'shield', size: 6, c: 'brass', trim: 'crimson' }, face: { e: 'angry', m: 'shout' }, why: 'sword and round shield' },
    // THE STORMLANDS (dungeon 6)
    { id: 'raider', fam: 'Stormlanders', name: 'Bone-Mask Raider', build: 'chunk', skin: 'skin3', hair: ['wild', 'hblack'], top: { k: 'vest', c: 'forest', pads: 1, padc: 'bone' }, bottom: { c: 'charcoal', len: 1, sash: 'orange' }, weapon: clubw, face: { e: 'mask', m: 'none' }, why: 'a masked hill raider with a club' },
    { id: 'ronin', fam: 'Stormlanders', name: 'Wandering Ronin', build: 'chunkS', skin: 'skin2', hair: ['tail', 'hblack'], hat: { k: 'kasa', c: 'straw', trim: 'brown' }, top: { k: 'robe', c: 'teal', trim: 'cream', tails: 9, belt: 'black' }, bottom: { c: 'charcoal', len: 1, baggy: 1.3, flare: 1.6 }, weapon: kat, face: { e: 'calm', m: 'line' }, why: 'the stock wanderer of sword tales: one sword, a rain hat' },
    { id: 'oni', fam: 'Stormlanders', name: 'Wildfire Oni', build: 'chunkB', skin: 'oni', horns: 2, hair: ['wild', 'hwhite'], top: { k: 'bare' }, bottom: { c: 'mustard', len: .5, sash: 'black' }, barefoot: 1, weapon: { k: 'stamp', s: 'w_club', m: 'iron' }, st: 'heavy', face: { e: 'angry', m: 'tusk' }, ears: 'point', noear: 1, why: 'folklore: the red ogre with an iron club' },
    { id: 'runner', fam: 'Stormlanders', name: 'Night Runner', build: 'chunkK', skin: 'skin2', hat: { k: 'hood', c: 'navy' }, top: { k: 'shirt', c: 'navy', sl: 2, belt: 'crimson' }, bottom: { c: 'navy', len: 1 }, weapon: { k: 'blade', len: 14, w: 2, guard: 'tsuba', gl: 3 }, trinket: { k: 'scarf', c: 'crimson', len: 12 }, face: { e: 'angry', m: 'none' }, why: 'a small hooded scout' },
    // THE TALL COAST (dungeon 7) and the open sea
    { id: 'tallfolk', fam: 'Tall Folk', name: 'Tall-Folk Woodcutter', build: 'chunkB', scale: 1.5, skin: 'skin3', hair: ['topknot', 'hbrown'], top: { k: 'shirt', c: 'forest', sl: 0, stripes: 'olive', belt: 'leather' }, bottom: { c: 'brown', len: 1, boots: ['leather', .7, 'tan'] }, weapon: axe, st: 'heavy', face: { e: 'calm', m: 'frown' }, why: 'a giant in a checked work shirt with a felling axe: no helmet, no beard' },
    { id: 'kiter', fam: 'Tall Folk', name: 'Gale Kiter', build: 'chunkS', skin: 'skin2', hair: ['gale', 'hblue'], top: { k: 'vest', c: 'sky', trim: 'ivory' }, bottom: { c: 'tan', len: .5, boots: ['leather', .5] }, weapon: spear, face: { e: 'goggles', m: 'grin' }, trinket: { k: 'wings', wm: 'ivory' }, why: 'a human on canvas kite wings with flying goggles; replaces the bird man' },
    { id: 'seasnake', fam: 'Sea Beasts', name: 'Reef Serpent', rig: 'serpent', c: 'serpgreen', belly: 'belly', fins: 4, fin: 'jade', scale: .8, whisk: 'jade', why: 'a sea beast' },
    { id: 'eel', fam: 'Sea Beasts', name: 'Thunder Eel', rig: 'serpent', c: 'serpdark', belly: 'mustard', bands: 'mustard', fins: 2, fin: 'mustard', scale: .9, r: 5, headS: 7, eye: 'E_beastG', glowM: 'r_legendary', teeth: 't_fangs', why: 'a sea beast' },
    { id: 'seaking', fam: 'Sea Beasts', name: 'Crowned Serpent', rig: 'serpent', c: 'serpblue', belly: 'belly', fins: 6, fin: 'fin', horns: 1, frill: 'coral', whisk: 'serpblue', scale: 1.1, why: 'a sea beast' }
  ];
  /* SHAPES (round three): every family has its own BUILD and STANCE, and some figures one more thing (no legs, spines, on all fours), so that the black
     silhouette names the family. prop = changes to the build's measures, stance = changes to the standing pose. */
  var FAMSHAPE = {
    'Tollwardens': { prop: { lU: 11, lL: 10.5, shW: 15 }, stance: { lean: -2, py: 0, aB: [8, 4] } },                                                // tall, stiff, at attention
    'Fog Smugglers': { stance: { lean: 20, py: 3.5, hx: 2, hy: 2, aB: [30, 80] } },                                                              // hunched under the hood
    'Iron Armada': { prop: { lU: 6, lL: 6, shW: 34, chW: 28, aU: 13, aL: 13 }, stance: { lean: 10, aF: [12, 30], aB: [-6, 24], w: 153.4 } },     // squat, arms to the knees
    'Dune Folk': { prop: { lU: 13, lL: 13, torso: 15, shW: 11, chW: 9, aU: 9.5, aL: 9.5 } },                                                     // tall and thin
    'Deep Lock': { stance: { lean: 14, py: 2 } } };
  var IDSHAPE = {
    cadet: { stance: { aF: [150, 176], w: 0 } }, fencer: { stance: { py: 3, lean: 8, fB: [6, 0], fF: [-4, 0], aF: [70, 88], w: 90, aB: [-60, -120] } },
    taxsgt: { prop: { waW: 24, chW: 21, lU: 7, lL: 7 }, stance: { lean: -6 } },
    firebreath: { prop: { waW: 22, hipW: 18 }, stance: { lean: -12, aF: [80, 150], aB: [20, 60] } },
    ropedancer: { stance: { lean: 0, fB: [-3, 9], aF: [-95, -100], aB: [95, 100], py: 0 } },
    lampcharm: { stance: { lean: 16, py: 3, aB: [120, 170] } },
    spitter: { prop: { lU: 4, lL: 5, st: [-10, 10], torso: 10 }, stance: { py: 2.5, lean: 26, aF: [0, 10], aB: [10, 20] } },
    urchin: { spines: 'plum', prop: { lU: 6, lL: 6 } },
    tidemonk: { stance: { lean: -4, fB: [-4, 10], aF: [-60, -150], aB: [60, 150] } },
    carapace: { prop: { lU: 5, lL: 5, shW: 36 }, stance: { aF: [-80, -150], aB: [80, 150] } },
    stalker: { stance: { lean: 58, py: 6, hx: 3, hy: 1, aF: [-30, 20], aB: [40, 30], fB: [7, 0], fF: [-6, 0], w: 116.6 } },
    shadowop: { stance: { py: 6, lean: 22, fB: [6, 0], fF: [-6, 0] } },
    sandw: { float: 1, floatM: 'sand' }, wraith: { float: 1, stance: { py: -2, aB: [70, 100] } }, reaper: { float: 1, prop: { torso: 17 }, stance: { py: -3, lean: 8 } },
    skeleton: { prop: { rA: [1.5, 1.3, 1.2], rL: [1.7, 1.5, 1.4], waW: 6 } },
    alchemist: { stance: { lean: 24, py: 3 } },
    runner: { stance: { lean: 30, py: 2, fB: [9, 0], fF: [-9, 5], aF: [-70, -20], aB: [70, 20] } },
    ronin: { stance: { py: 5, lean: 6, fB: [7, 0], fF: [-7, 0] } },
    oni: { prop: { shW: 34, lU: 7, lL: 7 } },
    kiter: { stance: { py: -9, fF: [0, 7], fB: [0, 10], aB: [170, 175], lean: -6 } } };
  R.FOES.forEach(function (f) { var a = FAMSHAPE[f.fam] || {}, c = IDSHAPE[f.id] || {}, k; if (f.rig) return; f.prop = mix(mix(a.prop, f.prop), c.prop); f.stance = mix(mix(a.stance, f.stance), c.stance); for (k in c) if (k !== 'prop' && k !== 'stance') f[k] = c[k]; });
  R.FOE = {}; R.FOES.forEach(function (f) { R.FOE[f.id] = f; });
  // ---------- THE BOSS (design list 5.3, boss 1): Commodore Brasswick, the Bell of the Harbour: 2.3 times the hero. Phase 2 is an OVERRIDE of a few fields.
  R.BOSS = { id: 'brasswick', name: 'Commodore Brasswick', build: 'chunkB', scale: 3.5, headK: 1.8, skin: 'skin3', head: 'jaw', hair: ['slick', 'hgrey'], beard: ['chops', 'hgrey'], eyes: 'hred', faceXL: 'FX_glare',
    hat: { k: 'bicorne', c: 'wine', trim: 'brass' }, top: { k: 'jacket', c: 'wine', in: 'mustard', open: .5, pads: .5, padc: 'brass', bigButtons: 'brass', collar: 1, cuff: 'brass', belt: 'charcoal', trim: 'brass' }, bottom: { c: 'charcoal', len: 1, boots: ['black', .6, 'brass'] },
    weapon: { bell: 5.4, m: 'brass', cls: 'swing' }, st: 'heavy', stance: { aF: [18, 58], aB: [46, 118] }, face: { e: 'angry', m: 'frown' }, why: 'the master of the Brassgate toll bell: he fights with the bell itself' };
  R.BOSS2 = mix(R.BOSS, { id: 'brasswick2', name: 'Brasswick, THE CRACKED BELL', hat: null, hair: ['wild', 'hgrey'], top: { k: 'straps', c: 'charcoal', band: 'brass' }, weapon: { flail: 5, chain: 9, m: 'iron' }, stance: { aF: [-34, 24], aB: [46, 118], w: 296.6 }, faceXL: 'FX_glow', face: { e: 'glow', m: 'grit' }, glowM: 'f_molten', aura: 'cinder', rim: 'f_molten', marks: [['scarX', 'chest', -6]] });
  R.BOSSB = { id: 'leviathan', name: 'The Drowned Leviathan', rig: 'serpent', c: 'serppurple', belly: 'serpbone', fins: 8, fin: 'bloodred', horns: 1, frill: 'bloodred', whisk: 'serppurple', scale: 2.1, teeth: 't_fangs', eye: 'E_beastG', glowM: 'r_mythical' };
})();
