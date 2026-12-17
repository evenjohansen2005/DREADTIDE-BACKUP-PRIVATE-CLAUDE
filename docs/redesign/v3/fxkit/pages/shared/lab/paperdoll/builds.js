/* builds.js: MORE BODY TEMPLATES. bulky (brawlers, fish-men), chibi (the small list figure), giant (bosses: a few big hand-made parts), serpent (a non-human: stacked hand-made segments).
   A humanoid build only supplies its own drawings + joints; the solver, the animation script, the head family and all head/hand/back gear are shared. */
(function () {
  'use strict';
  var PD = window.PD, A = PD.art, Z = PD.Z, slim = PD.BUILDS.slim;

  /* a wider fighting stance for the slim idle */
  slim.legs.stance = { at: [7, 11], hip: [7, 0], feet: [[0, 9], [10, 9]], art: A([
    '...oAAAAAAAo...',
    '..oAAAAaAAAAo..',
    '..oAAAaoAAAAo..',
    '.oAAAao.oAAAAo.',
    '.oAAao...oAAAo.',
    '.oaaao...oaaao.',
    'oBBBo.....oBBo.',
    'oBBo......oBBo.',
    'oBbo......oBbo.',
    'oCCo......oCCo.',
    'oCCCo.....oCCCo',
    'ooooo.....ooooo']) };

  /* ================= FISH-MAN HEAD (same 16 x 14 box: every hat still fits) ================= */
  function eyesOnly(f) { return { at: f.at, art: A(f.art.rows.slice(0, 3)) }; }
  PD.HEADS.fish = { at: [7, 13], noHair: 1, faces: { idle: eyesOnly(PD.FACES.idle), blink: eyesOnly(PD.FACES.blink), attack: eyesOnly(PD.FACES.attack), hurt: eyesOnly(PD.FACES.hurt), happy: eyesOnly(PD.FACES.happy), ko: eyesOnly(PD.FACES.ko) },
    art: A([
      '....oooooooo....',
      '..ooSSSSSSSSoo..',
      '.oSSSSSSSSSSSSo.',
      '.oSSSSSSSSSSSSSo',
      'oSSsSSSSSSSSSSSo',
      'oSsSSSSSSSSSSSSo',
      'osSsSSSSSSSSSSSo',
      'ozSsSSSSSSSSSSSo',
      'ozsSSSSSSwwwwwwo',
      '.osSSSSwwwwwwwwo',
      '.ozswwwooooooooo',
      '..ozwwowowowowo.',
      '...oowwwwwwwoo..',
      '.....ooooooo....']),
    extra: [{ on: 'head', at: [-1, 5], z: 'hairB', art: A(['.....oo', '...ooSo', '..oSSso', '.oSSsso', 'oSSsszo', 'ooooooo']) }, { on: 'head', at: [1, -4], z: 'hairB', art: A(['.oo', 'oSo', 'oso', 'oSo', 'oso', '.o.']) }] };

  /* ================= BUILD: BULKY ================= */
  var fist = A([
    '..oooo..',
    '.oAAAAo.',
    'oAAAAAao',
    'oAAAAaao',
    'oAAAAaao',
    'oAAAaaao',
    '.oBBBbo.',
    '.oBBBbo.',
    '.oBBbbo.',
    '.oBBbbo.',
    'oSSSSSso',
    'oSSSSSso',
    'oSoSoSzo',
    'oSsSszzo',
    '.oooooo.']);
  var bulky = PD.BUILDS.bulky = { kind: 'bulky', name: 'Bulky', bustAt: [5, 9], solve: PD.human, lie: [18, 11],
    wear: { torso: { A: 'skin', B: 'skin', C: 'leather' }, arm: { A: 'skin', B: 'skin' }, legs: { A: 'brown', B: 'brown', C: 'black' } },
    fingers: A(['.ooo.', 'oSSso', 'oSszo', '.ooo.']),
    torso: { up: { at: [10, 14], neck: [10, 2], shN: [2, 5], shF: [18, 5], back: [1, 3], art: A([
      '.......oSSSo.........',
      '....oooASsSAooo......',
      '..ooAAAABBBBAAAAoo...',
      '.oAAAAAABBBBBAAAAAo..',
      'oAAAAAaABBBBBBAAAAAo.',
      'oAAAAaaABBBsBBAAAAao.',
      'oAAAaaaBBBBsBBbAAaao.',
      'oAAAaaaBsssssBbAAaao.',
      '.oAAaaaBBBBsBbbAaao..',
      '.oAAaaaBBsBBsbbAaao..',
      '.oaaaaaBBBssbbbaaao..',
      '..oaaaabbbbbbbbaao...',
      '..oCCCCCCCCCCCCCCo...',
      '..o3CCCCCGGgCCCC3o...',
      '..oooooooooooooooo...']) } },
    legs: {
      stand: { at: [9, 13], hip: [9, 0], feet: [[0, 11], [10, 11]], art: A([
        '.oAAAAAAAAAAAAAAo..',
        '.oAAAAAAAaAAAAAAo..',
        '.oAAAAAAaoAAAAAAAo.',
        'oAAAAAao..oAAAAAAo.',
        'oAAAAAao..oAAAAAAo.',
        'oaaaaao...oaaaaao..',
        'oBBBBo....oBBBBo...',
        'oBBBBo....oBBBBo...',
        'oBBbbo....oBBbbo...',
        'oCCCCo....oCCCCo...',
        'oCCCCo....oCCCCo...',
        'oCCCCo....oCCCCoo..',
        'oCCCCco...oCCCCCo..',
        'ooooooo...ooooooo..']) },
      lunge: { at: [11, 12], hip: [11, 0], feet: [[0, 10], [14, 10]], art: A([
        '...oAAAAAAAAAAAAAAo....',
        '..oAAAAAAAAaAAAAAAAo...',
        '.oAAAAAAAaooAAAAAAAAo..',
        'oAAAAAAao...oAAAAAAAo..',
        'oAAAAAao.....oAAAAAAo..',
        'oaaaaao.......oaaaaao..',
        'oBBBBo........oBBBBo...',
        'oBBBBo........oBBBBo...',
        'oCCCCo........oCCCCo...',
        'oBBbbo........oBBbbo...',
        'oCCCCo........oCCCCoo..',
        'oCCCCco.......oCCCCCo..',
        'ooooooo.......ooooooo..']) } },
    armN: { down: { art: fist, at: [3, 2], hand: [4, 12], dir: 'dl' }, up: { art: fist, rot: 2, at: [3, 2], hand: [4, 12], dir: 'ul' }, fwd: { art: fist, rot: 3, at: [3, 2], hand: [4, 12], dir: 'ur' } },
    armF: { ready: { at: [2, 2], hand: [8, 8], dir: 'ur', art: A([
        '.oooo......',
        'oAAAAo.....',
        'oAAAAao....',
        'oAAAaao....',
        'oAAaaaoo...',
        '.oaaBBBBoo.',
        '.oBBBBBSSSo',
        '..obbBSSSSo',
        '...oobSoSSo',
        '.....oSszzo',
        '......oooo.']) },
      back: { art: fist, rot: 2, at: [3, 2], hand: [4, 12], dir: 'ul' }, fwd: { art: fist, rot: 3, at: [3, 2], hand: [4, 12], dir: 'dr' }, up: { art: fist, rot: 2, at: [3, 2], hand: [4, 12], dir: 'ur' } }
  };

  /* ================= BUILD: CHIBI (lists, rankings, crew): the same head, hair, face, hat and weapon on a hand-made tiny body ================= */
  PD.BUILDS.chibi = { kind: 'chibi', name: 'Chibi', bustAt: [5, 9], solve: PD.human, only: ['head', 'handF', 'handN', 'top', 'ground'],
    wear: slim.wear, fingers: A(['oo', 'oo']),
    torso: { up: { at: [4, 5], neck: [4, 1], shN: [0, 2], shF: [7, 2], back: [0, 1], art: A(['..oSSo..', '.oABBAo.', 'oAaBBAao', 'oAaBBbao', '.oCCCCo.', '.oooooo.']) } },
    legs: { stand: { at: [4, 4], hip: [4, 0], art: A(['.oAAAAo.', '.oAooAo.', '.oBooBo.', 'oCCooCCo', 'oooooooo']) } },
    armN: { down: { at: [1, 1], hand: [1, 3], dir: 'dl', art: A(['.o.', 'oAo', 'oBo', 'oSo', '.o.']) }, up: { at: [1, 4], hand: [1, 1], dir: 'ul', art: A(['.o.', 'oSo', 'oBo', 'oAo', '.o.']) } },
    armF: { ready: { at: [0, 1], hand: [3, 3], dir: 'ur', art: A(['.o...', 'oAo..', 'oBBo.', '.oSSo', '..oo.']) }, up: { at: [1, 4], hand: [1, 1], dir: 'ur', art: A(['.o.', 'oSo', 'oBo', 'oAo', '.o.']) } }
  };
  PD.BUILDS.chibi.armN.fwd = PD.BUILDS.chibi.armN.down; PD.BUILDS.chibi.armF.back = PD.BUILDS.chibi.armF.up; PD.BUILDS.chibi.armF.fwd = PD.BUILDS.chibi.armF.ready;

  /* ================= BUILD: GIANT (a boss): seven big hand-made parts; the one arm drawing is quarter-turned for forward and up ================= */
  var garm = A([
    '...ooooooo...',
    '..oAAAAAAAo..',
    '.oAAAAAAAAAo.',
    'oAAAAAAAAAaao',
    'oAAAAAAAAaaao',
    'oAAAAAAAAaaao',
    'oAAAAAAAaaaao',
    'oAAAAAAAaaaao',
    'oAAAAAAaaaaao',
    '.oAAAAAaaaao.',
    '.oGGGGGGGGgo.',
    '.o666666666o.',
    '.oBBBBBBBbbo.',
    '.oBBBBBBBbbo.',
    '.oBBBBBBbbbo.',
    '.oBBBBBBbbbo.',
    '.oBBBBBbbbbo.',
    '.oMMMMMMMMmo.',
    '.oMmmmmmmm4o.',
    '.o444444444o.',
    'oSSSSSSSSSSso',
    'oSSSSSSSSSSso',
    'oSSSSSSSSSszo',
    'oSSoSSoSSoszo',
    'oSSoSSoSSozzo',
    'oSsoSsoSsozzo',
    '.ooooooooooo.']);
  function ghead(rows) { return { at: [10, 20], art: A(rows) }; }
  var calm = ghead([
    '......oooooooooo......',
    '....ooSSSSSSSSSSoo....',
    '...oSSSSSSSSSSSSSSo...',
    '..oSSSSSSSSSSSSSSSSo..',
    '.oSSSSSSSSSSSSSSSSSSo.',
    '.oSSSSSSsSSSSSSSSSSSo.',
    'oSSSoooooosSSooooooSSo',
    'ozSSoWWkkoSSSokkkkoSSo',
    'ozSSSooooSSSSokkkkooSo',
    'ozsSSSSSSSSszSSooooSSo',
    '.osSSSSSSSSszzSSSSSSo.',
    '.oHHHSSSSSSSSSSSSHHHo.',
    '.oHHHHHoooooooooHHHHo.',
    '.oHHHHowwowwowwoHHHHo.',
    '.oHhHHHoooooooooHHHho.',
    '..oHhHHHHHHHHHHHHHHho.',
    '..ohhHHHHHHHHHHHHhho..',
    '...ohhhHHHHHHHHhhh7o..',
    '....o77hhhhhhhh77o....',
    '.....ooo777777ooo.....',
    '........oooooo........']);
  var roar = ghead([
    '......oooooooooo......',
    '....ooSSSSSSSSSSoo....',
    '...oSSSSSSSSSSSSSSo...',
    '..oSSSSSSSSSSSSSSSSo..',
    '.oSSSoooSSSSSSSSSSSSo.',
    '.oSSSSSSoooSSSooooSSo.',
    'oSSSooooooosSSokkkooSo',
    'ozSSoWkkWoSSSokkkkoSSo',
    'ozSSSooooSSSSSooooSSSo',
    'ozsSSSSSSSSszSSSSSSSSo',
    '.oHHHoooooooooooooHHo.',
    '.oHHowwowwowwowwowoHo.',
    '.oHHorrrrrrrrrrrrroHo.',
    '.oHHorrrrrrrrppprroHo.',
    '.oHhorrrrrrrpppprroho.',
    '..oHowwowwowwowwowoho.',
    '..ohhoooooooooooooho..',
    '...ohhhHHHHHHHHhhh7o..',
    '....o77hhhhhhhh77o....',
    '.....ooo777777ooo.....',
    '........oooooo........']);
  var rage = ghead([
    '......oooooooooo......',
    '....ooSSSSSSSSSSoo....',
    '...oSSSSSSSoSSSSSSo...',
    '..oSSSSSSSSoSSSSSSSo..',
    '.oSSSoooSSoSSSSSSSSSo.',
    '.oSSSSSSoooSSSooooSSo.',
    'oSSSooooooosSSoooooSSo',
    'ozSSoLLwLoSSSoLwLLoSSo',
    'ozSSSooooSSSSSooooSSSo',
    'ozsSSSSSSSSszSSSSSSSSo',
    '.oHHHoooooooooooooHHo.',
    '.oHHowwowwowwowwowoHo.',
    '.oHHorrrrrrrrrrrrroHo.',
    '.oHHorrrrLLLLrrrrroHo.',
    '.oHhorrrLLwwLLrrrroho.',
    '..oHowwowwowwowwowoho.',
    '..ohhoooooooooooooho..',
    '...ohhhHHHHHHHHhhh7o..',
    '....o77hhhhhhhh77o....',
    '.....ooo777777ooo.....',
    '........oooooo........']);
  var giant = PD.BUILDS.giant = { kind: 'giant', name: 'Giant', ownHead: 1, solve: PD.human, lie: [34, 20], bustAt: [3, 4],
    heads: { calm: { calm: calm, roar: roar, hurt: roar }, rage: { calm: rage, roar: rage, hurt: rage } },
    wear: { torso: { A: 'navy', B: 'skin', C: 'leather' }, arm: { A: 'navy', B: 'skin' }, legs: { A: 'black', C: 'leather' } },
    torso: { up: { at: [18, 27], neck: [19, 3], shN: [3, 8], shF: [32, 8], back: [2, 4], art: A([
      '..............oSSSSSSo..............',
      '..........ooooSSssssSSoooo..........',
      '......ooooAAAAASSssssSAAAAoooo......',
      '...oooAAAAAAAAABBBBBBBBAAAAAAAooo...',
      '..oAAAAAAAAAAAaBBBBBBBBBaAAAAAAAAo..',
      '.oAAAAAAAAAAAaBBBBBBBBBBBaAAAAAAAAo.',
      'oAAAAAAAAAAAaBBBBBBBBBBBBBaAAAAAAAAo',
      'oAAAAAAAAAAaaBBBBBBsBBBBBBaaAAAAAAao',
      'oAAAAAAAAAAaBBBBBBBsBBBBBBBaAAAAAaao',
      'oAAAAAAAAAaaBBBsssssssssBBBaAAAAAaao',
      'oAAAAAAAAAaBBBBBBBBsBBBBBBBbaAAAAaao',
      '.oAAAAAAAAaBBzBBBBBsBBBBBBBbaAAAaao.',
      '.oAAAAAAAaaBBBzBzBBsBBBBBBbbaAAAaao.',
      '.oAAAAAAAaaBBBBzBBBBBBsBBBbbaAAaaao.',
      '..oAAAAAAaaBBBzBzsssssBBBBbbaAAaao..',
      '..oAAAAAAaaBBBBBBBBBBBBBBBbbaAaaao..',
      '..oAAAAAAaaBBBBBsBBBBsBBBbbbaAaaao..',
      '..oAAAAAaaaBBBBBBssssBBBBbbbaaaaao..',
      '..oAAAAAaaaBBBBBBBBBBBBBbbbbaaaaao..',
      '..oAAAAAaaabBBBBBBBBBBBbbbbbaaaa1o..',
      '..oAAAAaaaabbBBBBBBBBbbbbbbzaaaa1o..',
      '..oAAAAaaaoCCCCCCCCCCCCCCCCoaaa11o..',
      '..oAAAAaaaoCCCCCCGGGGCCCCCCoaaa11o..',
      '..oAAAaaaaoCCCCCGgwwgGCCCCcoaaa11o..',
      '..oAAAaaaaocCCCCGgwwg6CCCccoaa111o..',
      '..oAAAaaaao3ccccc6666cccc33oaa111o..',
      '..oAAaaaaaoooooooooooooooooaa1111o..',
      '..oooooooo.................ooooooo..']) } },
    legs: { stand: { at: [17, 14], hip: [17, 0], feet: [[0, 11], [19, 11]], art: A([
      '..oAAAAAAAAAAAAAAAAAAAAAAAAAAAo...',
      '..oAAAAAAAAAAAAAAaAAAAAAAAAAAAo...',
      '..oAAAAAAAAAAAAAaoAAAAAAAAAAAAAo..',
      '.oAAAAAAAAAAAAaao.oAAAAAAAAAAAAo..',
      '.oAAAAAAAAAAAaao...oAAAAAAAAAAAo..',
      '.oaaaaaaaaaaaao....oaaaaaaaaaaao..',
      '.oCCCCCCCCCCCo.....oCCCCCCCCCCCo..',
      '.oCGGCCCCCCCco.....oCGGCCCCCCCco..',
      '.oCCCCCCCCCcco.....oCCCCCCCCCcco..',
      '.oCCCCCCCCCcco.....oCCCCCCCCCcco..',
      '.oCCCCCCCCccco.....oCCCCCCCCcccoo.',
      'oCCCCCCCCCcccco....oCCCCCCCCCcccco',
      'oCCCCCCCCccccco....oCCCCCCCCcccc3o',
      'o3333333333333o....o3333333333333o',
      'ooooooooooooooo....ooooooooooooooo']) } },
    armN: { down: { art: garm, at: [6, 3], hand: [6, 23], dir: 'dl' }, up: { art: garm, rot: 2, at: [6, 3], hand: [6, 23], dir: 'ul' }, fwd: { art: garm, rot: 3, at: [6, 3], hand: [6, 23], dir: 'ur' } },
    armF: { ready: { art: garm, at: [6, 3], hand: [6, 23], dir: 'ur' }, back: { art: garm, rot: 2, at: [6, 3], hand: [6, 23], dir: 'ul' }, fwd: { art: garm, rot: 3, at: [6, 3], hand: [6, 23], dir: 'dr' }, up: { art: garm, rot: 2, at: [6, 3], hand: [6, 23], dir: 'ur' } }
  };

  /* ================= BUILD: SERPENT (non-human). Hand-made segments stacked along hand-placed curves; its own animation script. ================= */
  var seg = A([
    '.oooooooooooooo.',
    'oAAAAAAAAAaBBBBo',
    'oAAAAAAAAaaBBBbo',
    'oAAAAAAAaaaBBBbo',
    'oA1AAAAaaaaBBbbo',
    'o11AAAaaaa1BBbbo',
    'oAAAAaaaaa1Bbbbo',
    'oaaaaaaaaaabbbbo',
    '.oooooooooooooo.']);
  var fin = A(['....oo', '..ooCo', '.oCCCo', 'oCCcco', '.oCcco', '..oooo']);
  var skull = A([
    '....oo...oo.................',
    '...oCCo.oCCo................',
    '..oCCCooCCCoooooooo.........',
    '..oCCoAAAAAAAAAAAAAooo......',
    '.oCCoAAAAAAAAAAAAAAAAAoo....',
    '.ooAAAAAAoooooAAAAAAAAAAoo..',
    '.oAAAAAAoLLLLwoAAAAAAAAAAAo.',
    '.oAAAAAAoLLkkLoAAAAAAAAoAAAo',
    '.oAAAAAAAoooooAAAAAAAAAAAAAo',
    '.oAAaaaaaaaaaaaaaaaaaaaaaaao',
    '.oaaowowowowowowowowowowoo..',
    '..oo.o.o.o.o.o.o.o.o.o.o....']);
  var jaw = A(['.o.o.o.o.o.o.o.o.o......', 'owowowowowowowowowoo....', 'oBBBBBBBBBBBBBBBBBBBoo..', '.oBBBBBBbbbbbbbbbbbbbo..', '..ooooooooooooooooooo...']);
  var maw = A(['oooooooooooooooooo..', 'o33333333333333333o.', 'o3cccccccccccccc33o.', 'o3cCCCCCCCCCCCcc3o..', 'o3ccCCCCCCCCccc3o...', 'o33cccccccccc33o....', '.oooooooooooooo.....']);
  var splash = A([
    '......w..........w...........w..........',
    '...w.wLw...w....wLw....w....wLw...w.....',
    '..wLwLLLw.wLw..wLLLw..wLw..wLLLw.wLw....',
    '.wLLLLLLLwLLLwwLLLLLwwLLLwwLLLLLwLLLw...',
    'wLLLLlLLLLLLLLLLLlLLLLLLLLLLLlLLLLLLLw..',
    'wLLllllLLLLlLLLllllLLLLlLLLllllLLLLlLLw.',
    '.wllllllllllllllllllllllllllllllllllllw.',
    '..wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww..']);
  var CUR = {
    a: [[-1, -4], [-3, -9], [-5, -14], [-6, -19], [-5, -24], [-3, -29], [0, -34], [2, -39], [4, -44], [4, -49]], b: [[-1, -4], [-3, -9], [-4, -14], [-5, -19], [-4, -24], [-2, -29], [0, -34], [2, -39], [3, -44], [3, -49]],
    rear: [[-2, -4], [-5, -9], [-8, -14], [-10, -19], [-11, -24], [-11, -29], [-10, -34], [-8, -39], [-6, -44], [-4, -49]],
    strike: [[0, -4], [3, -8], [6, -12], [10, -16], [14, -19], [18, -22], [22, -25], [26, -27], [30, -29], [34, -30]],
    up: [[-1, -4], [-2, -9], [-3, -14], [-3, -19], [-2, -24], [-1, -29], [0, -34], [0, -39], [0, -44], [0, -50]],
    sag: [[0, -3], [3, -7], [7, -10], [11, -13], [15, -15], [19, -16], [23, -16], [27, -15], [31, -14], [35, -12]], flat: [[1, -2], [5, -3], [9, -4], [13, -5], [17, -5], [21, -5], [25, -4], [29, -4], [33, -3], [37, -2]]
  };
  PD.BUILDS.serpent = { kind: 'beast', name: 'Serpent', ownHead: 1, bustAt: [2, 6], skin: 'fish',
    wear: { body: { A: 'teal', B: 'bone', C: 'orange', L: 'bolt' } },
    solve: function (B, f, tick, ctx, reg, put, an, spec) {
      var c = CUR[f.c || (Math.floor(tick / 4) % 2 ? 'b' : 'a')], pal = reg.body, i, open = f.open || 0, last = c[c.length - 1];
      put(splash, { L: 'sea' }, -20, -6, Z.fx - 1, 0, Math.floor(tick / 3) % 2);
      for (i = 0; i < c.length; i++) { put(seg, pal, c[i][0] - 8, c[i][1] - 4, Z.legs + i); if (i % 3 === 1) put(fin, pal, c[i][0] - 13, c[i][1] - 5, Z.legs - 1); }
      var hx = last[0] - 7 + (f.hx || 0), hy = last[1] - 11 + (f.hy || 0);
      if (open > 2) put(maw, pal = Object.assign({}, pal, { C: 'blood' }), hx + 4, hy + 9, Z.head - 1);
      put(skull, reg.body, hx, hy, Z.head); put(jaw, reg.body, hx + 3, hy + 10 + open, Z.head + 1);
      an.ground = [0, 0]; an.head = [hx + 5, hy - 3]; an.top = [hx + 12, hy]; an.centre = [c[5][0], c[5][1]]; an.mouth = [hx + 27, hy + 11]; an.handF = an.mouth.concat(['ur', 0]); an.handN = an.mouth.concat(['ur', 0]); an.shF = [hx + 4, hy + 10]; an.back = [c[6][0] - 8, c[6][1]];
    },
    anims: {
      idle: { frames: [{}, {}, {}, {}, { hy: 1 }, { hy: 1 }, { hy: 1 }, { hy: 1 }] },
      attack: { frames: [{ c: 'rear', open: 2 }, { c: 'rear', open: 5, hx: -1 }, { c: 'strike', open: 7, fx: [{ id: 'smear', on: 'shF', x: -6, y: -6 }] }, { c: 'strike', open: 0, fx: [{ id: 'hit', on: 'mouth', x: 4 }] }, { c: 'strike', open: 0 }, { c: 'b', open: 1 }, {}] },
      cast: { frames: [{ c: 'up', open: 3, fx: [{ id: 'orb1', on: 'mouth', cast: 1, col: 'sea' }] }, { c: 'up', open: 5, fx: [{ id: 'orb2', on: 'mouth', cast: 1, col: 'sea' }] }, { c: 'rear', open: 6, fx: [{ id: 'orb3', on: 'mouth', cast: 1, col: 'sea' }] }, { c: 'a', open: 7, hx: 2, fx: [{ id: 'blast', on: 'mouth', cast: 1, col: 'sea', x: 2 }] }, { c: 'a', open: 7, hx: 1, fx: [{ id: 'blast2', on: 'mouth', cast: 1, col: 'sea', x: 6 }] }, { open: 2 }, {}] },
      hit: { frames: [{ flash: 1, c: 'rear' }, { c: 'rear', open: 4, hx: -2, fx: [{ id: 'hit', on: 'centre' }] }, { c: 'rear', open: 2 }, { c: 'b' }, {}] },
      victory: { frames: [{ c: 'up', open: 3 }, { c: 'up', open: 7, hy: -2 }, { c: 'up', open: 7, hy: -3 }, { c: 'up', open: 6, hy: -2 }, { c: 'up', open: 7, hy: -3 }, { c: 'up', open: 4 }] },
      defeated: { once: 1, frames: [{ flash: 1, c: 'rear' }, { c: 'rear', open: 5 }, { c: 'sag', open: 5 }, { c: 'flat', open: 3, hy: 4 }, { c: 'flat', open: 2, hy: 6 }] }
    } };
})();
