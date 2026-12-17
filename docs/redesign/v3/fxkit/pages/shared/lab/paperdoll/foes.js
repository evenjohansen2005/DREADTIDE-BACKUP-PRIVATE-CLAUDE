/* foes.js: ENEMIES AND THE BOSS are specs in the same language as the player: a build, a race, a stance, gear ids, and (optionally) their own attack tell as frame data.
   Names and designs from the design list (section 5.2 / 5.3) where marked n. Foe-only gear is added with the same add(). */
(function () {
  'use strict';
  var PD = window.PD, add = PD.addItem, W = PD.SHARED.WISP, FL = PD.SHARED.FLAME, pole = [], i;
  for (i = 0; i < 22; i++) pole.push(i % 4 === 3 ? '..oco..' : '..oCo..');
  add('boathook', { slot: 'weapon', shape: 'staff or trident', name: 'Boat-Hook', rar: 0, base: 'u', foeOnly: 1, pal: { M: 'iron', C: 'wood' }, glow: 'white', parts: [{ on: 'handF', held: 1, at: [3, 22], art: ['..ooo..', '.oMMMo.', 'oMo.oMo', 'oMo..o.', 'oMo....', '.oMo...'].concat(pole, ['...o...']) }] });
  add('pan', { slot: 'weapon', shape: 'mace or pipe', name: 'Galley Pan', rar: 1, base: 'u', foeOnly: 1, pal: { M: 'iron', C: 'wood' }, glow: 'white', parts: [{ on: 'handF', held: 1, at: [5, 17], art: [
    '..ooooooo..', '.oMMMMMMMo.', 'oMmmmmmmm4o', 'oMmmmmmmm4o', 'oMmmmmmmm4o', 'oMmmmmmmm4o', 'oMmmmmmm44o', '.oMmmmm44o.', '..ooo4ooo..', '....oCo....', '....oCo....', '....oCo....', '....oCo....', '....oco....', '....oCo....', '....oCo....', '....oCo....', '....oCo....', '.....o.....'] }] });
  add('ladle', { slot: 'trinket', worn: 'off-hand', name: 'Ladle', rar: 0, foeOnly: 1, noFingers: 1, pal: { M: 'steel', C: 'wood' }, parts: [{ on: 'handN', at: [2, -1], z: 'off', art: ['.oCo.', '.oMo.', '.oMo.', '.oMo.', 'oMMMo', 'oMmmo', '.ooo.'] }] });
  add('toque', { slot: 'hat', name: "Cook's Toque", rar: 0, foeOnly: 1, pal: { A: 'white' }, hairClip: 4, parts: [{ on: 'head', at: [0, 8], art: [
    '...oooo.oooo....', '..oAAAAoAAAAoo..', '.oAAAAAAAAAAAAo.', 'oAAAAAAAAAAAAAAo', 'oAAAAAAAAAAAAaao', '.oAAAAAAAAAAaao.', '..oAaAAaAAaAao..', '..oAaAAaAAaAao..', '..oAAAAAAAAAAo..', '..oaaaaaaaaaao..', '...oooooooooo...'] }] });
  var KNIFE = ['.o.', 'oMo', 'oMo', 'oMo', 'oCo', '.o.'], JUG = [[-12, -2], [-9, -8], [-4, -12], [2, -13], [8, -11], [12, -6], [13, 0], [9, -4], [3, -7], [-3, -7], [-8, -4], [-12, 0]];
  add('knives', { slot: 'trinket', worn: 'air', name: 'Three Knives', rar: 0, foeOnly: 1, pal: { M: 'steel', C: 'wood' }, parts: [0, 4, 8].map(function (ph) { return { on: 'top', art: KNIFE, at: [1, 8], path: JUG, phase: ph, z: 'fx' }; }) });
  add('eyepatch', { slot: 'trinket', name: 'Eyepatch', rar: 0, foeOnly: 1, parts: [{ on: 'head', at: [-2, -4], z: 'hair', dz: -1, art: ['kkkkkkkkkkkkk', '.........kkkk', '.........kkkk', '..........kk.'] }] });
  /* boss gear, on the giant's own anchors */
  add('commodorehat', Object.assign({}, PD.SHARED.OLD.tyranthat || {}, { }));
  var chain = []; for (i = 0; i < 7; i++) chain.push(i % 2 ? '.....oM.Mo.....' : '......oMo......');
  add('bell', { slot: 'weapon', shape: 'mace or pipe', name: 'The Harbour Bell', rar: 4, base: 'u', foeOnly: 1, noFingers: 1, hold: { ur: 'd' }, pal: { G: 'bronze', M: 'iron' }, glow: 'white', parts: [{ on: 'handF', held: 1, at: [7, 18], art: [
    '.oooooMMMooooo.', 'o6666666666666o', 'oGGGGGGGGGGG66o', 'oGGGGGGGGGG666o', '.oGGGGGGGGG66o.', '.oGGwGGGGGG66o.', '.oGGwGGGGGG66o.', '..oGwGGGGGG6o..', '..oGGGGGGGG6o..', '...ooGGGGGoo...', '.....ooMoo.....'].concat(chain, ['......oMo......']) }] });
  add('clapper', { slot: 'weapon', shape: 'mace or pipe', name: 'The Clapper', rar: 5, base: 'u', foeOnly: 1, noFingers: 1, hold: { ur: 'd' }, pal: { M: 'iron', L: 'ember' }, glow: 'ember', parts: [{ on: 'handF', held: 1, at: [5, 15], art: [
    '...ooooo...', '.ooMMMMMoo.', 'oMMMMMMmmmo', 'oMMwMMmmm4o', 'oMMMMmmmm4o', 'oMMMmmmm44o', '.oommmm4oo.', '...ooMoo...'].concat(chain.slice(0, 7).map(function (r) { return r.slice(2, 13); }), ['....oMo....']) },
    { on: 'handF', held: 1, frames: W, at: [-2, 28], hold: 1 }, { on: 'handF', held: 1, frames: W, at: [6, 24], hold: 1, phase: 2 }] });
  function fl(x, y, ph) { return { on: 'ground', art: FL, at: [15 - x, 39 - y], z: 'auraB', flipSway: 1, phase: ph, pal: { L: 'ember' } }; }
  add('rage', { slot: 'aura', name: 'Cracked-Bell Rage', foeOnly: 1, glow: 'ember', parts: [fl(-24, -34), fl(24, -34), fl(0, -58),
    { on: 'ground', frames: W, at: [44, 70], hold: 1, pal: { L: 'ember' } }, { on: 'ground', frames: W, at: [-40, 86], hold: 1, phase: 1, pal: { L: 'ember' } }, { on: 'ground', frames: W, at: [50, 30], hold: 1, phase: 2, pal: { L: 'ember' } }, { on: 'ground', frames: W, at: [-46, 40], hold: 1, phase: 1, pal: { L: 'ember' } }] });

  var AT = PD.ANIMS.attack.frames;
  PD.FOES = {
    recruit: { n: 1, name: 'Harbour Recruit', build: 'slim', stance: 'heavy', skin: 'skin1', hair: { style: 'swept', col: 'brown' }, eye: 'navy', gear: { hat: 'kepi', coat: 'peacoat', boots: 'hobnails', weapon: 'boathook' }, wear: { torso: { A: 'white', B: 'white' }, arm: { A: 'white', B: 'white' }, legs: { A: 'navy' } } },
    juggler: { n: 4, name: 'Knife Juggler', build: 'slim', skin: 'skin3', hair: { style: 'mop', col: 'red' }, eye: 'green', gear: { coat: 'vest', boots: 'sandals', trinket: 'knives' }, wear: { torso: { A: 'olive', B: 'bolt', C: 'crimson' }, legs: { A: 'crimson' } }, stance: 'brawler' },
    galley: { n: 6, name: 'Galley Bruiser', build: 'bulky', stance: 'heavy', skin: 'skin2', hair: { style: 'bald', col: 'black' }, eye: 'navy', gear: { hat: 'toque', weapon: 'pan', trinket: 'ladle' }, wear: { torso: { A: 'skin', B: 'white', C: 'white' }, legs: { A: 'grey', B: 'grey', C: 'black' } } },
    lancer: { n: 7, name: 'Reef Lancer', build: 'slim', race: 'seaborn', eye: 'yellow', gear: { weapon: 'coralspear', boots: 'sandals' }, wear: { torso: { A: 'skin', B: 'white', C: 'coral' }, legs: { A: 'coral', B: 'skin', C: 'skin' } },
      anims: { idle: { frames: [{ legs: 'crouch' }, { legs: 'crouch' }, { legs: 'crouch' }, { legs: 'crouch', ty: 1 }, { legs: 'crouch', ty: 1 }, { legs: 'crouch', ty: 1 }] },
        attack: { frames: [{ legs: 'crouch', ty: 2, aF: 'back', face: 'attack' }, { legs: 'kneel', ty: 1, aF: 'back', face: 'attack' }, { legs: 'kneel', ty: 2, hy: 1, aF: 'back', face: 'attack' }, { legs: 'lunge', tx: 4, gx: 9, aF: 'fwd', face: 'attack', fx: [{ id: 'smear', on: 'shF' }] }, { legs: 'lunge', tx: 4, gx: 10, aF: 'fwd', face: 'attack', fx: [{ id: 'hit', on: 'handF', x: 22, y: 2 }] }, { legs: 'lunge', tx: 2, gx: 6, aF: 'fwd' }, { legs: 'crouch', gx: 2 }] } } },
    reefbrute: { name: 'Reef Brute', build: 'bulky', race: 'seaborn', skin: 'shark', eye: 'yellow', gear: { weapon: 'claws', trinket: 'fishhook' }, stance: 'brawler', wear: { torso: { A: 'skin', B: 'white', C: 'teal' }, legs: { A: 'teal', B: 'skin', C: 'skin' } } },
    serpent: { name: 'Harbour Serpent', build: 'serpent', gear: {} },
    boss: { n: 1, name: 'Commodore Brasswick', title: 'the Bell of the Harbour', build: 'giant', boss: 1, skin: 'skin3', hair: { col: 'black' }, gear: { hat: 'commodorehat', weapon: 'bell' },
      phase2: { headSet: 'rage', glow: 'ember', hair: { col: 'ember' }, gear: { weapon: 'clapper', aura: 'rage' }, wear: { torso: { A: 'skin', B: 'skin', C: 'iron' }, arm: { A: 'skin', B: 'skin' }, legs: { A: 'black', C: 'iron' } }, anims: { attack: { frames: [AT[1], AT[2], AT[3], AT[5]] } } } }
  };
  PD.foe = function (id, phase) { var f = JSON.parse(JSON.stringify(PD.FOES[id])); if (phase === 2 && f.phase2) { var p = f.phase2; for (var k in p) f[k] = p[k]; } return f; };
})();
