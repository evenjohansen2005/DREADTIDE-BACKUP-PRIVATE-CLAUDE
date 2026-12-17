/* parts.js: BODY TEMPLATES ("builds"), heads, faces, hair, the shared animation script and the frame effects. All hand-typed pixel maps.
   Letters: . empty | o outline | S s z skin | H h 7 hair | A a 1, B b 2, C c 3 = three recolourable regions | M m 4 metal | G g 6 gold | L l 9 glow | W eye white, k pupil, E e iris | w white | r mouth | p blush */
(function () {
  'use strict';
  var PD = window.PD, A = PD.art, Z = PD.Z;

  /* ================= HEAD FAMILY (16 x 14). Every humanoid build carries this same head box, so every hat, hair and face fits every humanoid. ================= */
  PD.HEADS.human = { at: [7, 13], art: A([
    '....oooooooo....',
    '..ooSSSSSSSSoo..',
    '.oSSSSSSSSSSSSo.',
    '.oSSSSSSSSSSSSo.',
    'oSSSSSSSSSSSSSSo',
    'oSSSSSSSSSSSSSSo',
    'osSSSSSSSSSSSSSo',
    'ozsSSSSSSSSSSSSo',
    'ozsSSSSSSSSSSSSo',
    '.osSSSSSSSSSSSSo',
    '.ozsSSSSSSSSSSo.',
    '..ozssSSSSSSso..',
    '...oozzsssssoo..',
    '.....ooooooo....']) };
  /* faces: 10 x 7, drawn at head + (4,5) */
  function face(rows) { return { at: [4, 5], art: A(rows) }; }
  PD.FACES = {
    idle: face(['.ooo...ooo', '.wkk...wkk', '.wEk...wEk', '..........', '......z...', '....ooo...', '..........']),
    blink: face(['..........', '..........', '.ooo...ooo', '..........', '......z...', '....ooo...', '..........']),
    attack: face(['.o.......o', '.ooo...ooo', '.wkk...wkk', '..........', '......z...', '....oooo..', '....orro..']),
    hurt: face(['.o.o...o.o', '..o.....o.', '.o.o...o.o', '..........', '......z...', '....oooo..', '....owwo..']),
    happy: face(['..........', '..o.....o.', '.o.o...o.o', '..........', '.p....z..p', '...ooooo..', '....orro..']),
    ko: face(['.o.o...o.o', '..o.....o.', '.o.o...o.o', '..........', '......z...', '.....oo...', '....o..o..'])
  };

  /* ================= HAIR (anchored on the head; at = where the head's corner sits inside the hair art) ================= */
  PD.HAIR.spiky = { name: 'Spiky', at: [2, 4], art: A([
    '....o...o....o......',
    '...oHo.oHo..oHo.o...',
    '..oHHHoHHHooHHHoHo..',
    '.oHHHHHHHHHHHHHHHHo.',
    '.oHHhHHHHHHHHHHHhHo.',
    'oHHhhHHHHHHHHHHHHhHo',
    'oHhhHHHhHHHHhHHHHhho',
    'ohhhHhhohhHhoohHhh7o',
    'o7hho7o.ohho..ohh77o',
    '.o7o.o...oo....o7o..',
    '.oo.............o...']) };
  PD.HAIR.swept = { name: 'Swept', at: [3, 3], art: A([
    '.......oooooooo.......',
    '....oooHHHHHHHHoo.....',
    '...oHHHHHHHHHHHHHoo...',
    '..oHHHhHHHHHHHHHHHHo..',
    '.oHHhhHHHHHHHHHHHHHHo.',
    'oHHhhhHHHHHHHHHhHHHHo.',
    'oHhhhhHHhhHHHHhhoHHHHo',
    'ohh7ohhhoohhhhoo.ohHHo',
    'o77o.oho..oooo....ohho',
    'o7o...o............oo.',
    '.o....................']) };
  PD.HAIR.tail = { name: 'Ponytail', at: [2, 2], art: A([
    '......oooooooo......',
    '....ooHHHHHHHHoo....',
    '...oHHHHHHHHHHHHo...',
    '..oHHhHHHHHHHHHHHo..',
    '..oHhhHHHHHHHHHHHo..',
    '.oHhhHHHHHHhHHHHHHo.',
    '.ohhhHHHhhHhhHHHHHo.',
    '.ohhoohhoooohhoHHho.',
    '.o7o..oo....oo.ohho.',
    '.o7o............oo..',
    '..o.................']),
    backAt: [9, -1], back: [A(['...oo....', '..oHHo...', '.oHHhho..', 'oHHhhho..', 'oHhhh7o..', 'oHhh7o...', '.ohh7o...', '.oh77o...', '..o77o...', '..o7o....', '...o.....']),
      A(['...oo....', '..oHHo...', '.oHHhho..', 'oHHhhho..', 'oHhhh7o..', '.oHhh7o..', '.ohhh7o..', '..oh77o..', '..oh77o..', '...o7o...', '....o....'])] };
  PD.HAIR.mop = { name: 'Wild mop', at: [3, 5], art: A([
    '.....oo...ooo....oo...',
    '...ooHHoooHHHooooHHo..',
    '..oHHHHHHHHHHHHHHHHHo.',
    '.oHHHHHhHHHHHHHhHHHHHo',
    '.oHHHhhHHHHHHHHHhHHHHo',
    'oHHHhHHHHHHHHHHHHHHHHo',
    'oHHhhHHHHHHHHHHHHHHhHo',
    'oHhhHHHHhHHHHhHHHHHhho',
    'ohhhHHhhohhHhhohhHHh7o',
    'o7hhhhoo.ohhoo.ohhh77o',
    'o77hho....oo....ohh7o.',
    '.o7ho............oh7o.',
    '..oo..............oo..']) };
  PD.HAIR.bald = { name: 'Shaved', at: [0, 0], art: A(['....hhhhhhhh....', '..hhhhhhhhhhhh..', '.hhhhhhhhhhhhhh.', '.hhhh.......hhh.', 'hhh............h', 'hh..............']) };

  /* ================= BUILD: SLIM (the hero, grunts, gunners, swordsmen) ================= */
  var slim = PD.BUILDS.slim = { kind: 'human', name: 'Slim', bustAt: [5, 9],
    wear: { torso: { A: 'skin', B: 'skin', C: 'leather' }, arm: { A: 'skin', B: 'skin' }, legs: { A: 'blue', B: 'skin', C: 'leather' } },
    fingers: A(['SSS', 'Sss', 'ooo']),
    torso: {
      up: { at: [6, 11], neck: [6, 1], shN: [1, 3], shF: [11, 3], back: [0, 2], art: A([
        '....oSSo.....',
        '..ooASsAooo..',
        '.oAAABBBAAAo.',
        '.oAAaBBBBAAo.',
        '.oAAaBBBBAao.',
        '.oAaaBBBbAao.',
        '.oAaaBBBbaao.',
        '..oaaBBbbao..',
        '..oaaBbbbao..',
        '..oCCCCCCCo..',
        '..o3CCGgC3o..',
        '..ooooooooo..']) }
    },
    legs: {
      stand: { at: [6, 12], hip: [6, 0], feet: [[1, 10], [8, 10]], art: A([
        '..oAAAAAAAo..',
        '..oAAAAaAAo..',
        '..oAAAaoAAAo.',
        '.oAAAao.oAAo.',
        '.oAAao..oAAo.',
        '.oaaao..oaao.',
        '.oBBo...oBBo.',
        '.oBBo...oBBo.',
        '.oBbo...oBbo.',
        '.oCCo...oCCo.',
        '.oCCo...oCCoo',
        'oCCCco..oCCCo',
        'ooooo...ooooo']) },
      lunge: { at: [8, 11], hip: [8, 0], feet: [[0, 9], [12, 9]], art: A([
        '....oAAAAAAAo....',
        '...oAAAAaAAAAo...',
        '..oAAAAaooAAAAo..',
        '.oAAAAao..oAAAAo.',
        '.oAAAao....oAAAo.',
        'oaaaao.....oaaao.',
        'oBBBo.......oBBo.',
        'oBBo........oBBo.',
        'oBbo........oBbo.',
        'oCCo........oCCo.',
        'oCCCo.......oCCCo',
        'ooooo.......ooooo']) },
      crouch: { at: [6, 10], hip: [6, 0], feet: [[1, 8], [8, 8]], art: A([
        '..oAAAAAAAo..',
        '.oAAAAAaAAAo.',
        '.oAAAAaoAAAo.',
        'oAAAAao.oAAAo',
        'oaaaao..oaaao',
        '.oBBo...oBBo.',
        '.oBbo...oBbo.',
        '.oCCo...oCCo.',
        '.oCCo...oCCo.',
        'oCCCo...oCCCo',
        'ooooo...ooooo']) },
      kneel: { at: [9, 7], hip: [9, 0], feet: [[0, 5], [10, 5]], art: A([
        '.....oAAAAAAAo.',
        '....oAAAAAaAAAo',
        '....oAAAAaoAAAo',
        '....oAAAaooAAAo',
        '.ooooaaaoooaaao',
        'oCCBBBBBo.oBBBo',
        'oCCcBbbbo.oCCco',
        'ooooooooo.ooooo']) }
    },
    armN: {
      down: { at: [2, 1], hand: [2, 10], dir: 'dl', art: A(['.ooo.', 'oAAAo', 'oAAao', 'oAAao', 'oAaao', 'oBBbo', 'oBBbo', 'oBBbo', 'oBbbo', 'oSSso', 'oSszo', '.ooo.']) },
      up: { at: [6, 10], hand: [2, 1], dir: 'ul', art: A(['.ooo......', 'oSSSo.....', 'oSSso.....', '.oBBbo....', '.oBBbo....', '..oBBbo...', '..oBbbo...', '...oAAao..', '...oAAao..', '....oAaao.', '....oAaao.', '.....ooo..']) },
      guard: { at: [2, 1], hand: [5, 2], dir: 'ur', art: A(['.oo.ooo', 'oAAoSSo', 'oAaoSso', 'oAaoBbo', 'oAaoBbo', 'oAaBBbo', '.oabbo.', '..ooo..']) },
      fwd: { at: [1, 2], hand: [11, 2], dir: 'ur', art: A(['.ooooooooooo.', 'oAAAABBBBBSSo', 'oAaaaBBbbbSso', 'oaaaabbbbbszo', '.ooooooooooo.']) }
    },
    armF: {
      ready: { at: [1, 1], hand: [9, 6], dir: 'ur', art: A(['.ooo........', 'oAAAo.......', 'oAAao.......', 'oAAaoo......', 'oAaaBBooooo.', '.oaBBBBoSSSo', '..obbBBoSSSo', '...oooboSsso', '.......oooo.']) },
      guard: { at: [1, 2], hand: [6, 2], dir: 'ur', art: A(['....ooo.', '.oo.oSSo', 'oAAooSso', 'oAaoBBo.', 'oAaBBbo.', '.oabbo..', '..ooo...']) },
      back: { at: [1, 9], hand: [4, 1], dir: 'ul', art: A(['...ooo.', '..oSSSo', '..oSSso', '..oBBbo', '..oBBbo', '.oBBbo.', '.oAAao.', 'oAAaao.', 'oAAao..', 'oAaao..', '.ooo...']) },
      fwd: { at: [1, 2], hand: [9, 3], dir: 'dr', art: A(['.oooo.......', 'oAAAAooo....', 'oAAaaBBBooo.', 'oAaaaBBBSSSo', '.oooabbbSSso', '....oooosszo', '........ooo.']) },
      up: { at: [1, 9], hand: [5, 1], dir: 'ur', art: A(['....ooo.', '...oSSSo', '...oSSso', '...oBBbo', '..oBBbo.', '..oBBbo.', '.oAAao..', '.oAAao..', 'oAAao...', 'oAaao...', '.ooo....']) }
    }
  };

  /* the one solver every humanoid build uses: legs on the ground, torso on the hip, head on the neck, arms on the shoulders.
     A pose may carry rot (quarter turns) so one drawn arm can serve as down, forward and up on the big builds. */
  function human(B, f, tick, ctx, reg, put, an, spec) {
    var lg = B.legs[f.legs || 'stand'] || (f.legs === 'stance' ? B.legs.stand : null), to = B.torso[f.torso || 'up'] || B.torso.up, hd = B.ownHead ? B.heads[(spec.headSet || 'calm')][f.face === 'attack' ? 'roar' : (f.face === 'hurt' || f.face === 'ko') ? 'hurt' : 'calm'] : PD.HEADS[spec.head || 'human'];
    var ty0 = 0; if (!lg) { lg = B.legs.stand; if (f.legs === 'crouch' || f.legs === 'kneel') ty0 = 1; }
    var lx = -lg.at[0], ly = -lg.at[1], hx = lx + lg.hip[0], hy = ly + lg.hip[1];
    var tx = hx - to.at[0] + (f.tx || 0), ty = hy - to.at[1] + (f.ty || 0) + ty0;
    put(lg.art, reg.legs, lx, ly, Z.legs); put(to.art, reg.torso, tx, ty, Z.torso);
    if (lg.feet) { an.footN = [lx + lg.feet[0][0], ly + lg.feet[0][1]]; an.footF = [lx + lg.feet[1][0], ly + lg.feet[1][1]]; }
    an.ground = [0, 0]; an.hip = [hx + (f.tx || 0), hy + (f.ty || 0) + ty0]; an.chest = [tx, ty]; an.back = [tx + to.back[0], ty + to.back[1]];
    an.head = [tx + to.neck[0] - hd.at[0] + (f.hx || 0), ty + to.neck[1] - hd.at[1] + (f.hy || 0)];
    an.top = [an.head[0] + (hd.art.w >> 1), an.head[1]]; an.centre = [tx + (to.art.w >> 1), ty + (to.art.h >> 1) - 1];
    an.shN = [tx + to.shN[0], ty + to.shN[1]]; an.shF = [tx + to.shF[0], ty + to.shF[1]];
    if (B.ownHead) { put(hd.art, { S: 'skin', H: 'hair', L: spec.glow || 'bolt' }, an.head[0], an.head[1], Z.head); }
    arm(B.armN[f.aN || 'down'] || B.armN.down, an.shN, f.nx || 0, f.ny || 0, Z.armN, 'handN');
    arm(B.armF[f.aF || 'ready'] || B.armF.ready, an.shF, 0, 0, Z.armF, 'handF');
    function arm(p, sh, ox, oy, z, name) {
      var piv = PD.pivot(p.art, p.at, p.rot || 0, p.flip), hp = PD.pivot(p.art, p.hand, p.rot || 0, p.flip), x = sh[0] - piv[0] + ox, y = sh[1] - piv[1] + oy;
      put(p.art, reg.arm, x, y, z, p.rot || 0, p.flip); an[name] = [x + hp[0], y + hp[1], p.dir, 0];
    }
  }
  slim.solve = human; PD.human = human;

  /* ================= THE ANIMATION SCRIPT (10 fps). One script: every humanoid build and everything it wears follows it. ================= */
  var I = { legs: 'stance' }, I2 = { legs: 'stance', ty: 1 };
  PD.ANIMS = {
    idle: { frames: [I, I, I, I, I2, I2, I2, I2] },
    attack: { frames: [
      { legs: 'crouch', tx: -1, aF: 'back', face: 'attack' }, { legs: 'crouch', tx: -2, hx: -1, aF: 'back', face: 'attack' },
      { legs: 'lunge', tx: 3, gx: 5, aF: 'fwd', face: 'attack', fx: [{ id: 'smear', on: 'shF' }] },
      { legs: 'lunge', tx: 3, gx: 6, aF: 'fwd', face: 'attack', fx: [{ id: 'hit', on: 'handF', x: 13, y: 9 }] },
      { legs: 'lunge', tx: 2, gx: 6, aF: 'fwd', face: 'attack' }, { tx: 1, gx: 3 }, I] },
    cast: { frames: [
      { aN: 'up', face: 'attack', fx: [{ id: 'orb1', on: 'handN', cast: 1, y: -5 }] }, { aN: 'up', ty: 1, face: 'attack', fx: [{ id: 'orb2', on: 'handN', cast: 1, y: -7 }] },
      { aN: 'up', ty: 1, face: 'attack', fx: [{ id: 'orb3', on: 'handN', cast: 1, y: -8 }] },
      { legs: 'lunge', aN: 'fwd', nx: 4, tx: 2, face: 'attack', fx: [{ id: 'blast', on: 'handN', cast: 1, x: 3 }] },
      { legs: 'lunge', aN: 'fwd', nx: 3, tx: 1, face: 'attack', fx: [{ id: 'blast2', on: 'handN', cast: 1, x: 6 }] }, { tx: 1 }, I] },
    hit: { frames: [{ flash: 1, tx: -2, hx: -1, gx: -2, face: 'hurt', aN: 'up' }, { legs: 'crouch', tx: -2, hx: -2, gx: -4, face: 'hurt', aN: 'up', fx: [{ id: 'hit', on: 'centre', x: 4 }] }, { legs: 'crouch', tx: -1, hx: -1, gx: -3, face: 'hurt' }, { gx: -1, face: 'hurt' }, I] },
    victory: { frames: [{ legs: 'crouch', face: 'happy' }, { gy: -4, aF: 'up', aN: 'up', face: 'happy' }, { gy: -6, aF: 'up', aN: 'up', face: 'happy' }, { gy: -3, aF: 'up', aN: 'up', face: 'happy' },
      { legs: 'crouch', aF: 'up', face: 'happy' }, { aF: 'up', face: 'happy' }, { aF: 'up', face: 'happy' }, { aF: 'up', ty: 1, face: 'happy' }] },
    defeated: { once: 1, frames: [{ flash: 1, tx: -2, gx: -2, face: 'hurt' }, { legs: 'crouch', tx: -2, hx: -1, gx: -3, face: 'hurt' }, { legs: 'kneel', hy: 1, face: 'ko' }, { legs: 'kneel', ty: 1, hy: 2, hx: 1, face: 'ko' }, { lying: 1, face: 'ko' }] }
  };
  /* STANCES (the fighting style): a stance replaces the idle and the basic attack; everything else falls back to the shared script */
  PD.STANCES = {
    blade: {},
    brawler: {
      idle: { frames: [{ legs: 'stance', aN: 'guard', aF: 'guard' }, { legs: 'stance', aN: 'guard', aF: 'guard' }, { legs: 'stance', aN: 'guard', aF: 'guard', gy: -1 }, { legs: 'stance', aN: 'guard', aF: 'guard', gy: -1 }] },
      attack: { frames: [{ legs: 'crouch', aN: 'guard', aF: 'guard', tx: -1, face: 'attack' }, { legs: 'lunge', tx: 2, gx: 4, aN: 'fwd', nx: 3, aF: 'guard', face: 'attack', fx: [{ id: 'hit', on: 'handN', x: 5 }] }, { legs: 'lunge', tx: 1, gx: 4, aN: 'guard', aF: 'back', face: 'attack' },
        { legs: 'lunge', tx: 4, gx: 7, aN: 'guard', aF: 'fwd', face: 'attack', fx: [{ id: 'smear', on: 'shF' }] }, { legs: 'lunge', tx: 4, gx: 7, aN: 'guard', aF: 'fwd', face: 'attack', fx: [{ id: 'hit', on: 'handF', x: 8, y: 4 }] }, { legs: 'stance', tx: 1, gx: 3, aN: 'guard', aF: 'guard' }, { legs: 'stance', aN: 'guard', aF: 'guard' }] } },
    heavy: {
      idle: { frames: [{ legs: 'lunge', aF: 'back' }, { legs: 'lunge', aF: 'back' }, { legs: 'lunge', aF: 'back' }, { legs: 'lunge', aF: 'back' }, { legs: 'lunge', aF: 'back', ty: 1 }, { legs: 'lunge', aF: 'back', ty: 1 }, { legs: 'lunge', aF: 'back', ty: 1 }, { legs: 'lunge', aF: 'back', ty: 1 }] },
      attack: { frames: [{ legs: 'lunge', aF: 'up', hx: -1, face: 'attack' }, { legs: 'lunge', aF: 'up', tx: -1, hx: 1, face: 'attack' }, { legs: 'lunge', aF: 'up', tx: -1, hx: -1, gy: -1, face: 'attack' },
        { legs: 'lunge', tx: 4, gx: 5, ty: 1, aF: 'fwd', face: 'attack', fx: [{ id: 'smear', on: 'shF' }] }, { legs: 'lunge', tx: 4, gx: 5, ty: 2, aF: 'fwd', face: 'attack', fx: [{ id: 'hit', on: 'handF', x: 13, y: 9 }] }, { legs: 'lunge', tx: 3, gx: 5, ty: 1, aF: 'fwd', face: 'attack' }, { legs: 'lunge', tx: 1, gx: 2, aF: 'back' }] } }
  };
  PD.STANCE_LIST = ['blade', 'brawler', 'heavy'];
  /* RACES (the body's own feature): a head from the family, a default skin, and parts that never hide under gear */
  PD.RACES = {
    human: { name: 'Human' },
    seaborn: { name: 'Sea-born', head: 'fish', skin: 'fish' },
    beast: { name: 'Beast-born', extra: [
      { on: 'head', at: [0, 3], z: 61, art: A(['.oo..', 'oHHo.', 'oHpHo', 'oHppo', '.oooo']) }, { on: 'head', at: [-11, 3], z: 61, art: A(['..oo.', '.oHHo', 'oHpHo', 'oppHo', 'oooo.']) },
      { on: 'hip', any: 1, at: [14, 6], z: 'tail', frames: [A(['..ooo....', '.oHHHo...', 'oHhooHo..', 'oHo..oo..', 'oHho.....', '.oHhoo...', '..ohHHoo.', '...oohHHo', '.....ooo.']), A(['.ooo.....', 'oHHHo....', 'oHooHo...', 'oHo.oo...', 'oHho.....', '.oHhoo...', '..ohHHoo.', '...oohHHo', '.....ooo.'])] }] },
    sky: { name: 'Sky-born', extra: [{ on: 'back', any: 1, at: [8, 4], z: 'cape', dz: 3, frames: [A(['.oo......', 'owwoo....', 'owwwwoo..', '.owwWwwo.', '.owWwwWwo', '..owwWwo.', '...owwo..', '....oo...']), A(['.........', '.ooo.....', 'owwwooo..', 'owwwWwwo.', '.owWwwWwo', '..owwWwo.', '...owwo..', '....oo...'])] }] }
  };
  PD.RACE_LIST = ['human', 'seaborn', 'beast', 'sky'];
  PD.ANIM_LIST = ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated'];

  /* ================= FRAME EFFECTS (hand-drawn, tinted by the weapon's or the aura's glow) ================= */
  PD.FX.smear = { at: [3, 10], art: A([
    '......llLLLLL...........',
    '....llLLwwwLLLLL........',
    '......lllLLwwwLLLL......',
    '..........llLLwwwLLL....',
    '............llLLwwLLL...',
    '..............lLLwwLLL..',
    '...............lLLwwLL..',
    '................lLLwwLL.',
    '................lLLwwLL.',
    '.................lLwwLL.',
    '.................lLwwLL.',
    '.................lLwwLL.',
    '................lLLwwLL.',
    '................lLwwLL..',
    '...............lLwwLL...',
    '..............lLwwLL....',
    '............llLwLL......',
    '..........llLLLL........',
    '........lllLL...........']) };
  PD.FX.hit = { at: [5, 5], art: A(['.....w.....', '.w...w...w.', '..w.wLw.w..', '...wLLLw...', '..wLLwLLw..', 'wwLLwwwLLww', '..wLLwLLw..', '...wLLLw...', '..w.wLw.w..', '.w...w...w.', '.....w.....']) };
  PD.FX.orb1 = { at: [2, 2], art: A(['..l..', '.lLl.', 'lLwLl', '.lLl.', '..l..']) };
  PD.FX.orb2 = { at: [4, 4], art: A(['....l....', '..l.L.l..', '...lLl...', '.llLwLll.', 'lLLwwwLLl', '.llLwLll.', '...lLl...', '..l.L.l..', '....l....']) };
  PD.FX.orb3 = { at: [5, 5], art: A(['.....L.....', '.L...l...L.', '..l.lLl.l..', '...LLLLL...', '..lLwwwLl..', 'LlLLwwwLLlL', '..lLwwwLl..', '...LLLLL...', '..l.lLl.l..', '.L...l...L.', '.....L.....']) };
  PD.FX.blast = { at: [0, 5], art: A(['......lll......', '....llLLLll....', '..llLLLwwLLl...', '.lLLLwwwwwLLl..', 'lLLwwwwwwwwLLl.', 'LLwwwwwwwwwwLLl', 'lLLwwwwwwwwLLl.', '.lLLLwwwwwLLl..', '..llLLLwwLLl...', '....llLLLll....', '......lll......']) };
  PD.FX.blast2 = { at: [0, 6], art: A(['.........ll.....l...', '.....l.llLLl..l.....', '...l..lLLLLLl....l..', '..l.llLLwwLLLl.l....', '.l.lLLLwwwwLLLl..l..', '...lLLwwwwwwLLLl....', 'l.lLLLwwwwwwwLLLl.l.', '...lLLwwwwwwLLLl....', '.l.lLLLwwwwLLLl..l..', '..l.llLLwwLLLl.l....', '...l..lLLLLLl....l..', '.....l.llLLl..l.....', '.........ll.....l...']) };
})();
