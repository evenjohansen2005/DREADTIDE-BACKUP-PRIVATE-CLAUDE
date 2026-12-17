/* The ten hall concepts + the detail stills. Loaded after hall.js. */
(function () {
  var A = window.HALL, R = A.R, line = A.line, W = A.W, H = A.H, S = A.S, WOOD = A.WOOD, INK = A.INK, put = A.put, tag = A.tag, sign = A.sign, T = A.T, P = A.P;
  var DAY = ['#4FA8E8', '#5FB4EC', '#74C0F0', '#8CCDF3', '#A8DAF6', '#C6E8F9'], DUSK = ['#2B2A5C', '#4A3572', '#7A4480', '#B8577A', '#E8785E', '#F7A85A', '#FBD27A'], NIGHT = ['#0E1230', '#141A40', '#1B2452', '#243064', '#2E3D78'];
  var SEA = ['#2D7FC0', '#2872B2', '#2364A2', '#1E5690', '#1A497E'], SEAD = ['#3A4C8C', '#33437E', '#2C3A70', '#263262'], SEAN = ['#17265A', '#13204E', '#101A42', '#0D1536'];

  /* ---------- the big ship, reused by c01, the 24-player still, the 1-player still and the intro frames ---------- */
  function ship(opt) {
    opt = opt || {};
    A.sky(opt.night ? NIGHT : DAY, 128); if (!opt.night) { R(262, 14, 14, 14, '#FFF4C2'); R(264, 12, 10, 18, '#FFF4C2'); A.cloud(20, 30, 46); A.cloud(150, 18, 34); A.cloud(210, 46, 40); } else { A.setSeed(5); for (var i = 0; i < 40; i++) R(A.rnd() * W, A.rnd() * 90, 1, 1, '#FFF7E0'); R(250, 16, 12, 12, '#F4EFE0'); }
    /* far island = the arc you sail to (FIGHT lives there) */
    A.island(276, 128, 44, 16); A.palm(300, 112, 14); R(284, 118, 12, 10, '#E8E2D0'); R(283, 115, 14, 3, '#C9483A'); R(288, 122, 3, 6, INK);
    A.sea(128, opt.night ? SEAN : SEA);
    /* hull, cut open */
    var hx = 22, hw = 236;
    R(hx + 6, 104, hw - 12, 44, WOOD[0]); R(hx, 100, hw, 6, WOOD[1]); R(hx - 8, 96, 12, 6, WOOD[1]); R(hx - 14, 93, 10, 4, WOOD[1]); /* bow */
    R(hx + 12, 148, hw - 30, 6, WOOD[0]); R(hx + 22, 154, hw - 60, 4, '#3E2418');
    /* below-deck rooms (cut-away) */
    R(hx + 12, 106, hw - 24, 36, '#2B1D1A'); A.planks(hx + 12, 138, hw - 24, 6, WOOD[1], WOOD[0]);
    var rooms = [[hx + 12, 66, '#3A2622'], [hx + 80, 70, '#33221F'], [hx + 152, 72, '#3A2622']];
    rooms.forEach(function (r) { R(r[0], 106, r[1], 32, r[2]); R(r[0] + r[1], 106, 2, 32, WOOD[1]); });
    /* hold: the roll shrine */ A.chest(hx + 40, 138, true); A.lantern(hx + 22, 107); A.crate(hx + 62, 138, 9);
    /* hammocks: crew + AFK sleepers */ R(hx + 86, 118, 26, 1, '#E8E2D0'); R(hx + 85, 108, 1, 11, WOOD[3]); R(hx + 112, 108, 1, 11, WOOD[3]); R(hx + 118, 126, 26, 1, '#E8E2D0'); R(hx + 117, 116, 1, 11, WOOD[3]); R(hx + 144, 116, 1, 11, WOOD[3]); A.lantern(hx + 114, 107);
    /* galley / jobs board */ R(hx + 160, 112, 22, 16, '#D9B27A'); R(hx + 162, 114, 7, 5, '#F4EFE0'); R(hx + 171, 114, 8, 6, '#F4EFE0'); R(hx + 163, 121, 9, 5, '#F4EFE0'); A.barrel(hx + 196, 138); A.barrel(hx + 206, 138); A.lantern(hx + 190, 107);
    /* main deck */
    A.deck(hx - 6, 100, hw + 6); for (var x = hx - 4; x < hx + 180; x += 8) { R(x, 92, 1, 8, WOOD[3]); } R(hx - 6, 91, 186, 1, WOOD[4]);
    /* stern castle + captain's cabin (GEAR) */
    R(hx + 176, 76, 62, 24, WOOD[2]); R(hx + 180, 80, 54, 20, '#3A2622'); A.deck(hx + 172, 74, 70); for (x = hx + 176; x < hx + 242; x += 8) R(x, 66, 1, 8, WOOD[3]); R(hx + 174, 65, 68, 1, WOOD[4]);
    R(hx + 184, 84, 8, 16, '#7A2E4A'); R(hx + 185, 82, 6, 3, '#F2D16B'); R(hx + 196, 86, 10, 14, '#4A4458'); R(hx + 198, 88, 6, 4, '#D8DEE9'); A.lantern(hx + 214, 80); R(hx + 222, 90, 10, 10, WOOD[3]); R(hx + 224, 86, 6, 4, '#F2D16B');
    A.ladder(hx + 166, 76, 100);
    /* wheel (SEA CHART) */ R(hx + 222, 62, 1, 12, WOOD[0]); R(hx + 218, 60, 9, 9, WOOD[3]); R(hx + 220, 62, 5, 5, WOOD[0]); R(hx + 222, 58, 1, 13, WOOD[4]); R(hx + 216, 64, 13, 1, WOOD[4]);
    /* masts, furled sails, crow's nest */
    R(hx + 100, 20, 4, 80, WOOD[1]); R(hx + 74, 40, 56, 2, WOOD[0]); R(hx + 76, 42, 52, 4, '#F4EFE0'); R(hx + 76, 45, 52, 1, '#D8CFB8'); R(hx + 92, 30, 20, 2, WOOD[0]); R(hx + 92, 22, 20, 8, WOOD[2]); R(hx + 90, 22, 24, 2, WOOD[4]); A.flag(hx + 104, 8, '#2B2233', 14); R(hx + 100, 8, 2, 14, WOOD[1]);
    line(hx + 76, 42, hx + 20, 92, '#3A3340'); line(hx + 128, 42, hx + 172, 66, '#3A3340'); A.ladder(hx + 106, 32, 100);
    R(hx + 40, 46, 3, 54, WOOD[1]); R(hx + 24, 58, 36, 2, WOOD[0]); R(hx + 26, 60, 32, 3, '#F4EFE0');
    /* training dummy + weights on deck */ A.dummy(hx + 142, 100); A.barrel(hx + 62, 100);
    /* gangplank to the island (FIGHT) */ R(hx + 240, 98, 30, 2, WOOD[3]); R(hx + 268, 100, 2, 28, WOOD[0]);
    /* lanterns */ A.lantern(hx + 46, 62, !!opt.night || true);
    return { hx: hx };
  }
  var SPOTS = { fish: [[34, 100], [46, 100], [58, 100], [22, 97]], train: [[150, 100], [176, 100], [136, 100]], rolls: [[54, 138], [76, 138], [44, 138]], crew: [[112, 138], [130, 138]], sleep: [[122, 118], [154, 126]], jobs: [[196, 138], [214, 138], [240, 138]], gear: [[216, 100], [236, 100]], chart: [[236, 74], [252, 74], [208, 74]], fight: [[286, 126], [272, 98]], nest: [[124, 22]], deck: [[92, 100], [104, 100], [116, 100], [72, 100], [200, 100]] };
  function shipSigns(small) { var z = small ? 20 : 24; sign(40, 50, 'FISHING', z); sign(180, 58, 'TRAINING', z); sign(60, 110, 'ROLLS', z); sign(134, 143, 'CREW', z); sign(222, 143, 'JOBS', z); sign(232, 101, 'GEAR', z); sign(286, 52, 'SEA CHART', z); sign(296, 82, 'FIGHT', z); }

  A.scenes.c01 = function () {
    ship(); var c = A.crowd(12);
    put(c[0], 104, 100, 'walk', 1); A.pet(116, 84, 'legendary');
    put(c[1], 34, 100, 'fish', -1); A.rod(34, 100, -1, 7, 34); put(c[2], 52, 100, 'fish', -1); A.rod(52, 100, -1, 7, 30);
    put(c[3], 150, 100, 'train', 1, { spark: true }); put(c[4], 54, 138, 'stand', -1); put(c[5], 78, 138, 'wave', -1);
    put(c[6], 122, 118, 'sleep'); T('Z', 131 * S, 108 * S, 24, '#BFE3FF'); T('z', 135 * S, 103 * S, 20, '#BFE3FF');
    put(c[7], 214, 138, 'carry', -1); put(c[8], 230, 100, 'stand', -1); put(c[9], 252, 74, 'stand', -1); put(c[10], 286, 126, 'duel', 1); put(c[11], 124, 22, 'stand', 1);
    shipSigns();
    tag(c[0]._x, c[0]._y, c[0], 'full'); tag(c[3]._x, c[3]._y, c[3], 'mid'); tag(c[1]._x - 2, c[1]._y, c[1], 'mid'); tag(c[9]._x - 6, c[9]._y, c[9], 'mid'); tag(c[5]._x, c[5]._y, c[5], 'name'); tag(c[10]._x, c[10]._y, c[10], 'name', -4);
    A.caption('01', 'THE BIG SHIP', 'Where you stand IS your page.');
  };

  A.scenes.c02 = function () { /* tavern cut open like a doll's house */
    A.sky(DUSK, 180); A.setSeed(9); for (var i = 0; i < 26; i++) R(A.rnd() * W, A.rnd() * 50, 1, 1, '#FFF7E0');
    R(0, 160, W, 20, '#3A3340'); R(0, 160, W, 2, '#5B5566'); for (var x = 0; x < W; x += 12) R(x, 166 + (x % 24 ? 0 : 5), 8, 1, '#2B2233');
    var bx = 40, bw = 240; R(bx - 4, 34, bw + 8, 128, WOOD[0]); /* frame */
    /* roof */ for (i = 0; i < 9; i++) R(bx - 10 + i * 6, 34 - i * 3, bw + 20 - i * 12, 3, i % 2 ? '#7A2E4A' : '#8E3A58'); R(bx + 150, 2, 12, 22, '#5B5566'); R(bx + 148, 0, 16, 3, '#3A3340');
    var floors = [156, 116, 76]; /* feet y per floor */
    floors.forEach(function (fy, k) { R(bx, fy - 36, bw, 36, ['#4A2C26', '#52322A', '#46302E'][k]); A.planks(bx, fy, bw, 4, WOOD[3], WOOD[1]); for (var xx = bx + 20; xx < bx + bw; xx += 46) A.lantern(xx, fy - 36); });
    R(bx + 78, 40, 2, 116, WOOD[1]); R(bx + 160, 40, 2, 116, WOOD[1]);
    A.ladder(bx + 68, 76, 156); A.ladder(bx + 166, 76, 156);
    /* ground: bar (jobs), fight pit, door */ R(bx + 6, 142, 56, 14, WOOD[2]); R(bx + 4, 140, 60, 3, WOOD[4]); for (i = 0; i < 5; i++) { R(bx + 10 + i * 10, 124, 6, 8, ['#3E8E7E', '#D98A2B', '#C9483A', '#E8E2D0', '#7A2E4A'][i]); R(bx + 12 + i * 10, 121, 2, 3, '#E8E2D0'); } R(bx + 8, 132, 52, 2, WOOD[1]);
    R(bx + 96, 150, 52, 6, '#D9B27A'); R(bx + 94, 148, 2, 8, WOOD[4]); R(bx + 148, 148, 2, 8, WOOD[4]); line(bx + 95, 146, bx + 149, 146, '#C9483A');
    R(bx + 200, 132, 18, 24, '#2B1D1A'); R(bx + 202, 134, 14, 22, '#7BB6E8'); A.barrel(bx + 224, 156);
    /* middle: roll altar, gear wardrobe, trophy wall */ A.chest(bx + 20, 116, true); R(bx + 44, 96, 12, 20, '#7A2E4A'); R(bx + 100, 92, 14, 24, '#4A4458'); R(bx + 102, 95, 10, 6, '#D8DEE9'); R(bx + 120, 96, 12, 20, WOOD[3]); R(bx + 122, 92, 8, 4, '#F2D16B');
    for (i = 0; i < 4; i++) { R(bx + 176 + i * 16, 90, 12, 9, WOOD[4]); A.fish(bx + 178 + i * 16, 92, ['rare', 'epic', 'legendary', 'mythical'][i]); }
    /* top: training loft, bunks, aquarium */ A.dummy(bx + 30, 76); R(bx + 52, 66, 10, 2, '#3A3340'); R(bx + 50, 62, 3, 10, '#3A3340'); R(bx + 61, 62, 3, 10, '#3A3340');
    R(bx + 92, 62, 26, 1, '#E8E2D0'); R(bx + 124, 66, 26, 1, '#E8E2D0');
    R(bx + 180, 50, 50, 22, '#2D7FC0'); R(bx + 180, 50, 50, 2, '#BFE3FF'); R(bx + 178, 48, 54, 2, WOOD[4]); R(bx + 178, 72, 54, 4, WOOD[1]); A.fish(bx + 188, 56, 'legendary'); A.fish(bx + 208, 62, 'uncommon'); A.fish(bx + 214, 53, 'rare');
    var c = A.crowd(12);
    put(c[0], bx + 182, 156, 'walk', 1); put(c[1], bx + 24, 156, 'stand', 1); put(c[2], bx + 40, 156, 'sit', 1); put(c[3], bx + 108, 150, 'duel', 1); put(c[4], bx + 138, 150, 'duel', -1);
    put(c[5], bx + 34, 116, 'wave', -1); put(c[6], bx + 110, 116, 'stand', 1); put(c[7], bx + 196, 116, 'stand', 1);
    put(c[8], bx + 44, 76, 'train', -1, { spark: true }); put(c[9], bx + 104, 62, 'sleep'); put(c[10], bx + 172, 76, 'stand', 1); put(c[11], bx + 226, 156, 'fish', 1);
    sign(bx + 34, 122, 'JOBS', 24); sign(bx + 122, 122, 'FIGHT PIT', 24); sign(bx + 22, 82, 'ROLLS', 24); sign(bx + 114, 82, 'GEAR', 24); sign(bx + 204, 78, 'TROPHIES', 24); sign(bx + 36, 42, 'TRAINING', 24); sign(bx + 120, 42, 'BUNKS', 24); sign(bx + 206, 40, 'FISH TANK', 24);
    tag(c[0]._x, c[0]._y, c[0], 'full'); tag(c[6]._x + 14, c[6]._y, c[6], 'mid'); tag(c[10]._x, c[10]._y, c[10], 'name');
    A.caption('02', 'THE TAVERN', 'A tavern cut open like a doll\'s house: every room is a page.');
  };

  A.scenes.c03 = function () { /* harbour plaza, side-on quay that scrolls */
    A.sky(DAY, 120); A.cloud(30, 22, 44); A.cloud(180, 34, 50); R(0, 96, W, 28, '#2D7FC0'); R(0, 96, W, 1, '#BFE3FF');
    A.hullShip(8, 110, 46, WOOD[1], WOOD[3]); A.hullShip(250, 108, 54, '#4A4458', '#7A2E4A');
    /* houses */ var hs = [[60, 50, '#E8D49A', '#C9483A'], [104, 60, '#D9B27A', '#3E8E7E'], [150, 44, '#F1D9A8', '#7A2E4A'], [196, 56, '#E8E2D0', '#2F4A6B']];
    hs.forEach(function (h) { R(h[0], 118 - h[1], 42, h[1], h[2]); R(h[0] - 2, 118 - h[1] - 6, 46, 6, h[3]); R(h[0] + 2, 118 - h[1] - 10, 38, 4, h[3]); R(h[0] + 6, 118 - h[1] + 8, 8, 8, '#3A3340'); R(h[0] + 24, 118 - h[1] + 8, 8, 8, '#FFD86B'); R(h[0] + 16, 104, 9, 14, WOOD[0]); });
    /* quay */ R(0, 118, W, 30, '#B9B0A0'); R(0, 118, W, 2, '#E0D8C8'); for (var x = 0; x < W; x += 16) for (var y = 122; y < 146; y += 6) R(x + (y % 12 ? 8 : 0), y, 14, 1, '#9A9080'); R(0, 146, W, 4, '#6B6456');
    A.sea(150, SEA);
    /* stalls = pages */ function stall(x, c1, c2) { R(x, 100, 2, 18, WOOD[0]); R(x + 30, 100, 2, 18, WOOD[0]); for (var i = 0; i < 8; i++) R(x - 2 + i * 4.5, 94, 5, 7, i % 2 ? c1 : c2); R(x, 110, 32, 8, WOOD[2]); R(x - 1, 108, 34, 2, WOOD[4]); }
    stall(20, '#C9483A', '#F4EFE0'); A.fish(26, 103, 'rare'); A.fish(38, 103, 'uncommon');
    stall(84, '#2F4A6B', '#F4EFE0'); R(92, 100, 6, 8, '#D8DEE9'); R(102, 102, 8, 6, '#7A2E4A');
    A.dummy(150, 144); A.dummy(168, 144);
    stall(196, '#D98A2B', '#F4EFE0'); A.chest(204, 108, true);
    /* notice board */ R(254, 104, 30, 22, WOOD[2]); R(252, 102, 34, 2, WOOD[4]); R(257, 107, 8, 10, '#F4EFE0'); R(267, 107, 7, 8, '#F1D9A8'); R(276, 108, 6, 9, '#F4EFE0'); R(262, 126, 2, 18, WOOD[0]); R(276, 126, 2, 18, WOOD[0]);
    /* pier */ R(110, 148, 6, 20, WOOD[0]); R(132, 148, 6, 20, WOOD[0]); A.planks(104, 146, 40, 4, WOOD[3], WOOD[1]);
    A.lantern(74, 96); A.lantern(190, 96); A.barrel(60, 144); A.crate(238, 144, 9);
    var c = A.crowd(12);
    put(c[0], 216, 144, 'walk', -1); A.pet(198, 128, 'legendary'); put(c[1], 112, 146, 'fish', 1); A.rod(112, 146, 1, 6, 18); put(c[2], 128, 146, 'fish', 1); A.rod(128, 146, 1, 6, 20);
    put(c[3], 158, 144, 'train', -1, { spark: true }); put(c[4], 178, 144, 'train', -1); put(c[5], 36, 140, 'stand', -1); put(c[6], 96, 142, 'stand', 1); put(c[7], 268, 144, 'stand', -1); put(c[8], 302, 142, 'wave', -1); put(c[9], 72, 144, 'carry', 1); put(c[10], 240, 142, 'stand', 1); put(c[11], 16, 144, 'sit', 1);
    sign(36, 76, 'FISH MARKET', 22); sign(100, 76, 'GEAR', 22); sign(160, 104, 'TRAINING', 22); sign(212, 76, 'ROLLS', 22); sign(269, 86, 'NOTICES', 22); sign(124, 170, 'FISHING PIER', 22);
    tag(c[0]._x, c[0]._y, c[0], 'full'); tag(c[3]._x - 8, c[3]._y, c[3], 'name'); tag(c[8]._x - 12, c[8]._y, c[8], 'mid'); tag(c[5]._x, c[5]._y, c[5], 'name');
    A.bubble(c[8]._x - 24, c[8]._y - 10, 'anyone at the pier?');
    A.caption('03', 'HARBOUR PLAZA', 'A long quay that scrolls sideways: stalls, a pier and a yard are the pages.');
  };

  A.scenes.c04 = function () { /* floating island of docks, seen from above at an angle */
    R(0, 0, W, H, '#2872B2'); A.setSeed(4); for (var i = 0; i < 90; i++) R(A.rnd() * W, A.rnd() * H, 4 + A.rnd() * 8, 1, i % 3 ? '#3A8ACC' : '#1E5C98');
    function pier(x, y, w, h) { R(x - 1, y + h, w + 2, 3, '#1A497E'); A.planks(x, y, w, h, WOOD[3], WOOD[1]); R(x, y, w, 1, WOOD[4]); }
    /* centre: lighthouse plaza */ R(124, 62, 72, 60, '#1A497E'); R(120, 58, 80, 60, '#E8D49A'); R(124, 62, 72, 52, '#D9C080'); R(148, 46, 24, 44, '#F4EFE0'); R(148, 58, 24, 6, '#C9483A'); R(148, 74, 24, 6, '#C9483A'); R(144, 40, 32, 6, '#3A3340'); R(152, 30, 16, 10, '#FFD86B'); R(150, 26, 20, 4, '#C9483A'); R(156, 80, 8, 10, INK);
    pier(200, 80, 64, 14); pier(56, 80, 64, 14); pier(152, 118, 14, 44); pier(152, 6, 14, 22 + 0);
    pier(250, 60, 40, 54); pier(30, 56, 40, 60); pier(120, 150, 80, 22); pier(124, 4, 72, 14);
    /* what is on each dock */ A.dummy(262, 84); A.dummy(278, 100); A.chest(42, 84, true); R(134, 156, 20, 12, '#D9B27A'); R(136, 158, 6, 4, '#F4EFE0'); R(144, 158, 7, 5, '#F4EFE0'); A.barrel(180, 170); A.crate(60, 112, 8);
    A.hullShip(214, 30, 44, WOOD[1], WOOD[3]); A.hullShip(60, 36, 40, '#4A4458', '#7A2E4A');
    A.palm(130, 110, 12); A.palm(190, 70, 10); A.lantern(206, 70); A.lantern(112, 70);
    var c = A.crowd(12);
    put(c[0], 176, 104, 'walk', 1); put(c[1], 132, 16, 'fish', -1); A.rod(132, 16, -1, 5, 10); put(c[2], 186, 16, 'fish', 1); A.rod(186, 16, 1, 5, 10); put(c[3], 270, 84, 'train', -1, { spark: true }); put(c[4], 284, 110, 'train', -1);
    put(c[5], 54, 86, 'wave', -1); put(c[6], 40, 108, 'stand', 1); put(c[7], 160, 168, 'stand', -1); put(c[8], 138, 100, 'sit', 1); put(c[9], 226, 92, 'walk', 1); put(c[10], 160, 140, 'carry', 1); put(c[11], 96, 92, 'walk', -1);
    sign(160, 0, 'FISHING', 22); sign(284, 40, 'TRAINING', 22); sign(40, 36, 'ROLLS', 22); sign(160, 172, 'JOBS', 22); sign(250, 34, 'FIGHT: SET SAIL', 20); sign(80, 40, 'GEAR SHIP', 20);
    tag(c[0]._x, c[0]._y, c[0], 'full'); tag(c[5]._x, c[5]._y, c[5], 'name'); tag(c[3]._x, c[3]._y, c[3], 'name'); tag(c[7]._x - 4, c[7]._y, c[7], 'name');
    A.caption('04', 'DOCK ISLAND', 'Piers seen from above, walk in 2D.', 600);
  };

  A.scenes.c05 = function () { /* the fleet: every player is a ship on the sea chart */
    R(0, 0, W, H, '#E8D49A'); R(4, 4, W - 8, H - 8, '#F1DFA8'); for (var x = 20; x < W; x += 40) R(x, 4, 1, H - 8, '#D9C080'); for (var y = 20; y < H; y += 40) R(4, y, W - 8, 1, '#D9C080');
    function isl(x, y, w, h, nm) { R(x - 2, y - 2, w + 4, h + 4, '#BFE3FF'); R(x, y, w, h, '#E8D49A'); R(x + 3, y + 3, w - 6, h - 6, '#6BBF7A'); R(x + 6, y + 5, w - 14, h - 12, '#3FA66B'); if (nm) sign(x + w / 2, y + h + 2, nm, 20); }
    isl(26, 96, 34, 22, 'FISHING REEF'); isl(92, 40, 40, 26, 'TRAINING ROCK'); isl(170, 100, 42, 26, 'ROLL SHRINE'); isl(236, 36, 44, 30, 'ARC 5: FORTRESS'); isl(124, 132, 30, 18, 'MARKET');
    /* dotted routes */ function route(x0, y0, x1, y1) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 5; for (var i = 0; i < n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 2, 2, '#B8703A'); }
    route(60, 104, 96, 64); route(130, 58, 176, 104); route(210, 104, 240, 66); route(60, 112, 126, 138); route(152, 138, 172, 120);
    R(292, 132, 14, 14, '#B8703A'); R(298, 126, 2, 26, '#B8703A'); R(286, 138, 26, 2, '#B8703A'); R(297, 122, 4, 4, '#C9483A');
    function boat(x, y, c, you) { R(x - 8, y - 4, 16, 5, you ? '#FFFFFF' : INK); R(x - 7, y - 3, 14, 3, c); R(x - 1, y - 14, 2, 10, WOOD[0]); R(x - 6, y - 13, 5, 8, '#F4EFE0'); R(x + 1, y - 12, 6, 7, '#F4EFE0'); R(x - 10, y + 1, 20, 1, '#BFE3FF'); }
    var c = A.crowd(12), pos = [[150, 86], [22, 92], [44, 124], [64, 96], [88, 70], [146, 64], [112, 78], [166, 96], [216, 112], [230, 72], [262, 74], [140, 128]];
    pos.forEach(function (p, i) { boat(p[0], p[1], A.TOPS[i % 8], i === 0); c[i]._x = p[0]; c[i]._y = p[1] - 14; });
    tag(c[0]._x, c[0]._y, c[0], 'full'); [1, 4, 5, 8, 10].forEach(function (i) { tag(c[i]._x, c[i]._y, c[i], 'name'); });
    A.caption('05', 'THE FLEET', 'No walking: each player is a ship on the sea chart, anchored at the island of their page.');
  };

  A.scenes.c06 = function () { /* hall of captains: a gallery, one alcove per player */
    R(0, 0, W, H, '#2B2233'); R(0, 0, W, 26, '#3A2E48'); for (var x = 0; x < W; x += 20) R(x, 22, 12, 4, '#52416A');
    R(0, 150, W, 30, '#7A2E4A'); R(0, 150, W, 2, '#B8577A'); for (x = 0; x < W; x += 20) R(x + 8, 158, 4, 4, '#F2D16B'); R(0, 172, W, 8, '#4A1E30');
    var c = A.crowd(12);
    for (var i = 0; i < 6; i++) { var ax = 10 + i * 52; R(ax, 34, 44, 116, '#3E3250'); R(ax + 2, 36, 40, 112, '#4A3C5E'); R(ax, 30, 44, 4, '#F2D16B'); R(ax + 16, 26, 12, 4, '#F2D16B');
      /* wanted poster */ R(ax + 8, 42, 28, 34, '#F1DFA8'); R(ax + 10, 44, 24, 5, '#5B3524'); R(ax + 13, 51, 18, 16, '#D9C080'); A.person(ax + 22, 68, { skin: c[i].skin, hair: c[i].hair, top: c[i].top, hat: c[i].hat, shadow: false }); R(ax + 12, 70, 20, 3, '#5B3524');
      /* trophy fish on a plinth */ R(ax + 26, 128, 14, 22, '#5B5566'); R(ax + 24, 126, 18, 3, '#B8BCC8'); A.fish(ax + 27, 116, c[i].fishR, false); R(ax + 25, 112, 16, 1, 'rgba(255,255,255,.4)');
      if (i !== 3 && i !== 5) put(c[i], ax + 14, 150, i === 0 ? 'wave' : (i === 2 ? 'sit' : 'stand'), 1); else { A.person(ax + 14, 150, { skin: c[i].skin, hair: c[i].hair, top: c[i].top, hat: c[i].hat, ghost: true }); c[i]._x = ax + 14; c[i]._y = 130; }
      A.lantern(ax + 4, 36);
    }
    put(c[7], 150, 168, 'walk', 1); put(c[8], 236, 170, 'walk', -1);
    for (i = 0; i < 6; i++) tag(c[i]._x + 8, 100 / 1, c[i], i === 0 ? 'mid' : 'name', i === 0 ? 0 : 0);
    sign(170, 82, 'AT SEA: FISHING', 20, '#0E1428', '#BFE3FF'); sign(274, 82, 'AT SEA: FIGHT', 20, '#0E1428', '#BFE3FF');
    A.caption('06', 'HALL OF CAPTAINS', 'A gallery with one alcove per player: poster, trophy fish, and a ghost when they are away on a page.');
  };

  A.scenes.c07 = function () { /* beach camp at night */
    A.sky(NIGHT, 110); A.setSeed(8); for (var i = 0; i < 50; i++) R(A.rnd() * W, A.rnd() * 80, 1, 1, '#FFF7E0'); R(280, 18, 14, 14, '#F4EFE0'); R(284, 20, 12, 10, '#141A40');
    R(0, 96, W, 30, '#17265A'); R(0, 96, W, 1, '#4A5CA8'); A.hullShip(232, 112, 56, '#33221F', WOOD[1]); R(246, 96, 2, 2, '#FFD86B');
    R(0, 120, W, 60, '#C9A86A'); R(0, 120, W, 2, '#E8D49A'); R(0, 118, 90, 2, '#E8D49A'); A.setSeed(2); for (i = 0; i < 60; i++) R(A.rnd() * W, 124 + A.rnd() * 54, 2, 1, '#B8935A');
    R(0, 150, 60, 30, '#17265A'); R(0, 150, 60, 1, '#4A5CA8'); R(56, 146, 10, 34, '#C9A86A'); A.planks(8, 142, 50, 4, WOOD[3], WOOD[1]); R(14, 146, 3, 20, WOOD[0]); R(44, 146, 3, 20, WOOD[0]);
    A.palm(290, 124, 30); A.palm(274, 128, 20); A.palm(78, 122, 24);
    /* fire */ var g = A.G(); g.fillStyle = 'rgba(255,170,60,.14)'; g.fillRect(118, 116, 84, 50); g.fillRect(132, 124, 56, 36); g.fillStyle = 'rgba(255,200,90,.18)'; g.fillRect(144, 130, 32, 24);
    R(152, 148, 16, 3, WOOD[0]); R(155, 138, 10, 10, '#E8785E'); R(157, 134, 6, 8, '#FFC83D'); R(159, 130, 2, 6, '#FFF4C2'); R(153, 144, 3, 4, '#FFC83D'); R(165, 142, 2, 5, '#FFC83D');
    /* tent, dummy, chest */ R(200, 130, 40, 2, WOOD[0]); for (i = 0; i < 10; i++) R(204 + i * 1.6, 130 - i * 2, 32 - i * 3.2, 2, i % 2 ? '#C9483A' : '#E8E2D0'); R(216, 120, 8, 12, '#2B1D1A');
    A.dummy(104, 166); A.chest(250, 160, true); A.barrel(190, 170); R(96, 128, 26, 18, WOOD[2]); R(98, 130, 8, 6, '#F4EFE0'); R(108, 130, 10, 7, '#F1D9A8'); R(100, 138, 12, 5, '#F4EFE0');
    var c = A.crowd(12);
    put(c[0], 136, 152, 'sit', 1); put(c[1], 184, 152, 'sit', -1); put(c[2], 148, 162, 'sit', 1); put(c[3], 174, 164, 'wave', -1); put(c[4], 20, 142, 'fish', -1); A.rod(20, 142, -1, 6, 20); put(c[5], 38, 142, 'fish', -1); A.rod(38, 142, -1, 6, 22);
    put(c[6], 116, 166, 'train', -1, { spark: true }); put(c[7], 262, 160, 'stand', -1); put(c[8], 222, 148, 'sleep'); put(c[9], 108, 146, 'stand', 1); put(c[10], 240, 172, 'walk', -1); put(c[11], 286, 150, 'duel', -1);
    sign(34, 100, 'FISHING', 22); sign(108, 108, 'NOTICES', 22); sign(264, 132, 'ROLLS', 22); sign(92, 170, 'TRAIN', 22); sign(294, 98, 'FIGHT', 22);
    tag(c[0]._x, c[0]._y - 2, c[0], 'full'); tag(c[1]._x + 8, c[1]._y, c[1], 'name'); tag(c[7]._x + 6, c[7]._y, c[7], 'name');
    A.bubble(c[1]._x + 8, c[1]._y - 9, 'gg!', 'quick');
    A.caption('07', 'BEACH CAMP', 'A night beach around one fire: sit down to idle, the stations ring the camp.');
  };

  A.scenes.c08 = function () { /* town on a giant sea turtle */
    A.sky(DUSK, 130); A.cloud(30, 30, 50, '#FBD27A'); A.cloud(220, 22, 44, '#F7A85A'); R(286, 40, 16, 16, '#FFF4C2');
    A.sea(124, SEAD);
    /* turtle */ var tx = 40; R(tx + 220, 104, 34, 22, '#5FA86B'); R(tx + 244, 100, 14, 10, '#5FA86B'); R(tx + 248, 104, 3, 3, INK); R(tx + 236, 120, 20, 3, '#3E7A4C'); R(tx - 10, 122, 40, 10, '#5FA86B'); R(tx + 180, 124, 46, 10, '#5FA86B');
    for (var i = 0; i < 10; i++) R(tx + i * 6, 124 - i * 5, 224 - i * 12, 6, i % 2 ? '#7A5A3A' : '#8E6A44'); R(tx, 124, 224, 8, '#6B4A2E');
    for (i = 0; i < 7; i++) R(tx + 20 + i * 30, 96 + (i % 2) * 8, 14, 10, '#6B4A2E');
    /* terraces */ A.planks(tx + 20, 104, 190, 4, WOOD[3], WOOD[1]); A.planks(tx + 54, 78, 120, 4, WOOD[3], WOOD[1]); A.ladder(tx + 60, 78, 104); A.ladder(tx + 160, 78, 104);
    /* buildings */ R(tx + 80, 52, 30, 26, '#E8D49A'); R(tx + 78, 46, 34, 6, '#C9483A'); R(tx + 90, 64, 8, 14, WOOD[0]); R(tx + 120, 44, 12, 34, '#F4EFE0'); R(tx + 118, 38, 16, 6, '#3A3340'); R(tx + 122, 30, 8, 8, '#FFD86B');
    A.dummy(tx + 186, 104); A.chest(tx + 34, 104, true); R(tx + 132, 88, 24, 16, WOOD[2]); R(tx + 134, 90, 8, 6, '#F4EFE0'); R(tx + 144, 90, 9, 7, '#F1D9A8'); A.lantern(tx + 72, 60); A.lantern(tx + 150, 60); A.palm(tx + 108, 104, 16);
    
    var c = A.crowd(12);
    put(c[0], tx + 120, 104, 'walk', 1); put(c[1], tx + 22, 104, 'fish', -1); A.rod(tx + 22, 104, -1, 8, 34); put(c[2], tx + 208, 104, 'fish', 1); A.rod(tx + 208, 104, 1, 6, 22);
    put(c[3], tx + 176, 104, 'train', 1, { spark: true }); put(c[4], tx + 48, 104, 'wave', -1); put(c[5], tx + 96, 78, 'stand', 1); put(c[6], tx + 142, 78, 'sit', 1); put(c[7], tx + 146, 104, 'stand', -1); put(c[8], tx + 70, 104, 'carry', 1); put(c[9], tx + 240, 100, 'stand', 1);
    sign(tx + 20, 64, 'FISHING', 22); sign(tx + 196, 70, 'TRAINING', 22); sign(tx + 40, 108, 'ROLLS', 22); sign(tx + 94, 28, 'GEAR', 22); sign(tx + 146, 108, 'JOBS', 22); sign(tx + 244, 72, 'HELM', 22);
    tag(c[0]._x, c[0]._y, c[0], 'full'); tag(c[5]._x - 6, c[5]._y, c[5], 'name'); tag(c[3]._x, c[3]._y, c[3], 'name', 22);
    A.caption('08', 'TURTLE TOWN', 'A village on a giant turtle that swims through the seas of the story.');
  };

  A.scenes.c09 = function () { /* lighthouse tower: floors are pages (phone-friendly vertical) */
    A.sky(DAY, 150); A.cloud(14, 40, 50); A.cloud(240, 60, 56); A.cloud(226, 22, 30); A.sea(150, SEA); A.island(70, 156, 180, 10);
    var bx = 100, bw = 120; R(bx - 4, 18, bw + 8, 134, '#E8E2D0'); R(bx - 8, 12, bw + 16, 6, '#3A3340'); R(bx + 40, 0, 40, 12, '#FFD86B'); R(bx + 36, -2, 48, 3, '#C9483A'); R(bx + 58, 0, 4, 12, '#3A3340');
    var fl = [150, 118, 86, 54], col = ['#4A2C26', '#33425E', '#52322A', '#3E3250'];
    fl.forEach(function (fy, k) { R(bx, fy - 30, bw, 30, col[k]); A.planks(bx, fy, bw, 2, WOOD[3], WOOD[1]); A.lantern(bx + 14, fy - 30); A.lantern(bx + bw - 14, fy - 30); R(bx - 4, fy - 30, 4, 8, '#C9483A'); R(bx + bw, fy - 30, 4, 8, '#C9483A'); });
    /* lift */ R(bx + 56, 24, 8, 126, '#2B2233'); R(bx + 57, 96, 6, 22, WOOD[3]); R(bx + 59, 24, 2, 72, '#B8BCC8');
    A.chest(bx + 16, 150, true); R(bx + 84, 130, 24, 16, WOOD[2]); R(bx + 86, 132, 8, 6, '#F4EFE0'); R(bx + 96, 132, 9, 7, '#F1D9A8');
    A.dummy(bx + 24, 118); R(bx + 80, 100, 14, 18, '#4A4458'); R(bx + 82, 103, 10, 6, '#D8DEE9'); R(bx + 98, 102, 10, 16, '#7A2E4A');
    R(bx + 10, 62, 34, 18, '#2D7FC0'); A.fish(bx + 14, 66, 'epic'); A.fish(bx + 30, 72, 'rare'); R(bx + 76, 70, 26, 1, '#E8E2D0');
    R(bx + 78, 36, 30, 16, '#F1DFA8'); R(bx + 82, 40, 8, 6, '#6BBF7A'); R(bx + 96, 42, 6, 4, '#6BBF7A'); R(bx + 22, 40, 2, 14, WOOD[0]); R(bx + 14, 36, 18, 5, '#B8BCC8');
    /* fishing balcony */ A.planks(bx - 34, 118, 34, 3, WOOD[3], WOOD[1]); R(bx - 34, 108, 1, 10, WOOD[3]); R(bx - 34, 108, 34, 1, WOOD[4]);
    var c = A.crowd(10);
    put(c[0], bx + 60, 118, 'stand', 1); put(c[1], bx - 24, 118, 'fish', -1); A.rod(bx - 24, 118, -1, 6, 44); put(c[2], bx - 10, 118, 'fish', -1); A.rod(bx - 10, 118, -1, 9, 50);
    put(c[3], bx + 36, 118, 'train', -1, { spark: true }); put(c[4], bx + 30, 150, 'wave', -1); put(c[5], bx + 100, 150, 'stand', -1); put(c[6], bx + 88, 70, 'sleep'); put(c[7], bx + 26, 86, 'stand', 1); put(c[8], bx + 92, 54, 'stand', -1); put(c[9], bx + 30, 54, 'stand', 1);
    sign(bx + bw + 34, 126, 'ROLLS + JOBS', 20); sign(bx + bw + 34, 94, 'TRAIN + GEAR', 20); sign(bx + bw + 34, 62, 'TROPHIES', 20); sign(bx + bw + 34, 30, 'SEA CHART', 20); sign(bx - 44, 82, 'FISHING', 20);
    tag(c[0]._x + 8, c[0]._y + 2, c[0], 'mid'); tag(c[4]._x - 10, c[4]._y, c[4], 'name'); tag(c[8]._x + 6, c[8]._y + 2, c[8], 'name');
    A.caption('09', 'LIGHTHOUSE', 'A tower: each floor is a page and a lift carries you (fits a phone held upright).');
  };

  A.scenes.c10 = function () { /* the crew rail: the hall is a strip on EVERY page */
    /* a stand-in for another page (the fishing sea) */
    A.sky(DAY, 96); A.cloud(40, 26, 50); A.cloud(210, 40, 44); A.sea(96, SEA); A.island(250, 96, 50, 14); A.palm(276, 84, 14);
    T('( any page: here the fishing sea )', 640, 300, 28, '#FFF7E0');
    /* the rail along the bottom */
    R(0, 140, W, 40, WOOD[0]); A.planks(0, 146, W, 34, WOOD[2], WOOD[1]); A.deck(0, 142, W); for (var x = 4; x < W; x += 10) R(x, 132, 1, 10, WOOD[3]); R(0, 131, W, 1, WOOD[4]);
    var c = A.crowd(14), xs = [36, 60, 82, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    /* same page as you: step forward, full colour */
    put(c[0], 20, 166, 'fish', 1); put(c[1], 54, 166, 'fish', 1); put(c[2], 88, 166, 'wave', 1);
    R(108, 132, 2, 48, WOOD[4]);
    /* on other pages: small groups under a page sign, doing that page's pose */
    put(c[3], 128, 164, 'train', 1, { spark: true }); put(c[4], 146, 164, 'train', 1);
    put(c[5], 178, 164, 'duel', 1); put(c[6], 196, 164, 'duel', -1); put(c[7], 212, 164, 'duel', 1);
    put(c[8], 244, 164, 'stand', 1); put(c[9], 260, 164, 'carry', 1);
    put(c[10], 292, 168, 'sleep'); put(c[11], 306, 158, 'sit', -1);
    sign(50, 112, 'WITH YOU: FISHING', 22, '#FFF7E0', '#3A2416'); sign(138, 128, 'TRAINING', 22); sign(196, 128, 'FIGHT', 22); sign(252, 128, 'JOBS', 22); sign(298, 128, 'AWAY', 22);
    tag(c[0]._x + 4, c[0]._y, c[0], 'mid'); tag(c[1]._x, c[1]._y, c[1], 'mid'); tag(c[2]._x - 4, c[2]._y, c[2], 'mid');
    A.bubble(c[2]._x - 4, c[2]._y - 9, 'what bait?');
    A.caption('10', 'THE CREW RAIL', 'No room at all: the whole server stands along a rail at the bottom of EVERY page, grouped by page.');
  };

  /* ---------- detail stills ---------- */
  A.scenes.d_tags = function () { /* head tag at real size: the three sizes + rules */
    R(0, 0, W, H, '#1B2452'); A.planks(0, 150, W, 30, WOOD[2], WOOD[1]); A.deck(0, 148, W);
    var c = A.crowd(6); c[1].name = 'Tidebreaker_9000'; c[1].lvl = 212; c[1].beli = 5.22e15 / 1e6; c[1].beli = 5.2e9; c[1].story = 'NEW 18'; c[1].sea = 3;
    put(c[0], 44, 148, 'stand', 1); tag(c[0]._x, c[0]._y, c[0], 'full');
    put(c[1], 118, 148, 'stand', 1); tag(c[1]._x, c[1]._y, c[1], 'full');
    put(c[2], 196, 148, 'stand', 1); tag(c[2]._x, c[2]._y, c[2], 'mid');
    put(c[3], 250, 148, 'stand', 1); tag(c[3]._x, c[3]._y, c[3], 'name');
    put(c[4], 296, 148, 'stand', 1); tag(c[4]._x, c[4]._y, c[4], 'dot');
    T('HEAD TAG AT REAL SIZE (1280 x 720)', 640, 52, 40, '#FFF7E0');
    T('FULL: you, the tapped one, friends, max 6', 330, 330, 24, '#F2D16B'); T('name 26 px, line two 22 px', 330, 360, 22, '#BFE3FF'); T('LV = one level, $ = Beli, flag + sea + arc', 330, 386, 22, '#BFE3FF');
    T('MID: 7 to 14 in view', 784, 420, 24, '#F2D16B'); T('22 px', 784, 446, 22, '#BFE3FF');
    T('NAME: 15+', 1000, 440, 24, '#F2D16B'); T('20 px', 1000, 466, 22, '#BFE3FF');
    T('DOT: in a pile', 1180, 440, 24, '#F2D16B'); T('tap = list', 1180, 466, 22, '#BFE3FF');
    T('Names cut at 10 letters + …   Nothing under 20 px.   White rim = YOU.', 640, 110, 26, '#FFF7E0');
  };

  A.scenes.d_crowd = function () { /* the ship with a full server of 24: crowding solved */
    ship(); var c = A.crowd(24), i = 0, placed = [];
    function at(kind, k, pose, face, ex) { var s = SPOTS[kind][k]; put(c[i], s[0], s[1], pose, face, ex); placed.push({ d: c[i], kind: kind }); return c[i++]; }
    at('deck', 1, 'walk', 1);
    at('fish', 0, 'fish', -1); A.rod(34, 100, -1, 7, 34); at('fish', 1, 'fish', -1); A.rod(46, 100, -1, 7, 30); at('fish', 2, 'fish', -1); A.rod(58, 100, -1, 7, 32); at('deck', 3, 'fish', -1); A.rod(72, 100, -1, 7, 31);
    at('train', 0, 'train', -1, { spark: true }); at('train', 1, 'train', -1); at('train', 2, 'train', 1);
    at('rolls', 0, 'stand', -1); at('rolls', 1, 'wave', -1); at('rolls', 2, 'stand', 1);
    at('crew', 0, 'stand', 1); at('sleep', 0, 'sleep'); at('sleep', 1, 'sleep');
    at('jobs', 0, 'carry', -1); at('jobs', 1, 'carry', 1); at('jobs', 2, 'stand', -1);
    at('gear', 0, 'stand', -1); at('gear', 1, 'stand', 1);
    at('chart', 0, 'stand', -1); at('chart', 1, 'stand', -1);
    at('fight', 0, 'duel', 1); at('fight', 1, 'walk', 1); at('nest', 0, 'stand', 1);
    /* station counters instead of 24 name plates */
    function count(x, y, str, n) { sign(x, y, str + '  ' + n, 24); }
    count(40, 60, 'FISHING', 4); count(160, 62, 'TRAINING', 3); count(60, 110, 'ROLLS', 3); count(140, 143, 'CREW  1   ASLEEP', 2); count(226, 143, 'JOBS', 3); count(234, 101, 'GEAR', 2); count(250, 44, 'SEA CHART', 2); count(294, 86, 'FIGHT', 2);
    tag(c[0]._x, c[0]._y, c[0], 'full');
    /* friends + the tapped one get a name; the rest are untagged until you walk up or tap the station sign */
    tag(c[5]._x - 6, c[5]._y, c[5], 'name', 14); tag(c[9]._x + 4, c[9]._y, c[9], 'name'); tag(c[23]._x + 14, c[23]._y, c[23], 'name');
    A.caption('01', 'FULL SERVER: 24 ON DECK', 'Station signs count heads; only you, friends and the tapped one carry a name.', 620);
  };

  A.scenes.d_station = function () { /* walk up to a station: the tags of that station fan out in two rows */
    A.sky(DAY, 128); A.cloud(200, 30, 50); A.sea(128, SEA); R(0, 104, W, 44, WOOD[0]); A.deck(0, 100, W); for (var x = 2; x < W; x += 12) R(x, 88, 1, 12, WOOD[3]); R(0, 87, W, 1, WOOD[4]);
    var c = A.crowd(8), xs = [150, 40, 76, 112, 186, 222, 258, 294];
    c.forEach(function (d, i) { put(d, xs[i], 100, i === 0 ? 'stand' : 'fish', -1); if (i) A.rod(xs[i], 100, -1, 7, 40); });
    c.forEach(function (d, i) { if (i === 0) tag(d._x, d._y, d, 'full'); else tag(d._x, d._y, d, 'mid', (i % 2) * 32 + (Math.abs(xs[i] - 150) < 40 ? 64 : 0)); });
    T('AT THE STATION: tags fan into two rows, never on top of each other', 640, 660, 28, '#FFF7E0'); T('7 others fishing: MID tags, alternating heights (32 px step)', 640, 694, 24, '#F2D16B');
    A.caption('01', 'CLOSE VIEW: THE FISHING RAIL', null);
  };

  A.scenes.d_card = function () { /* the click card */
    ship(); var c = A.crowd(3); put(c[1], 150, 100, 'train', -1, { spark: true }); put(c[0], 104, 100, 'stand', 1);
    var o = { get fillStyle() { return A.O().fillStyle; }, set fillStyle(v) { A.O().fillStyle = v; }, fillRect: function (a, b, c, d) { A.O().fillRect(a, b, c, d); }, drawImage: function () { var q = A.O(); q.imageSmoothingEnabled = false; q.drawImage.apply(q, arguments); } }; A.Pfn(function () { o.fillStyle = 'rgba(8,10,24,.55)'; o.fillRect(0, 0, 1280, 720); var p = A.plate(336, 96, 608, 528, '#F1DFA8', '#3A2416'); o.fillStyle = '#E3CB8C'; o.fillRect(352, 112, 200, 248); o.fillStyle = '#3A2416'; o.fillRect(352, 372, 576, 4); o.fillRect(352, 508, 576, 4);
      /* big stand-in figure */ var g = A.G(); });
    /* figure drawn in logical px under the overlay would be dimmed, so draw it after via Pfn using a small buffer */
    A.Pfn(function () { var b = document.createElement('canvas'); b.width = 40; b.height = 30; var keep = A.G(); var g2 = b.getContext('2d'); /* re-draw person into buffer by swapping context */ A._swap(g2); A.person(19, 26, { skin: c[1].skin, hair: c[1].hair, top: c[1].top, pants: c[1].pants, hat: 'tricorn', shadow: false }); A._swap(keep); o.imageSmoothingEnabled = false; o.drawImage(b, 0, 0, 40, 30, 292, 104, 320, 240);
      /* fish */ var f = document.createElement('canvas'); f.width = 24; f.height = 14; A._swap(f.getContext('2d')); A.fish(2, 2, 'legendary', true); A._swap(keep); o.drawImage(f, 0, 0, 24, 14, 368, 392, 168, 98);
      /* gear slots */ var cols = [A.RAR.epic, A.RAR.rare, A.RAR.legendary, A.RAR.common]; for (var i = 0; i < 4; i++) { o.fillStyle = '#3A2416'; o.fillRect(580 + i * 84, 252, 72, 72); o.fillStyle = cols[i]; o.fillRect(584 + i * 84, 256, 64, 64); o.fillStyle = '#F1DFA8'; o.fillRect(592 + i * 84, 264, 48, 48); o.fillStyle = '#5B3524'; o.fillRect(604 + i * 84, 276 + (i % 2) * 6, 24, 20 - (i % 2) * 6); }
      /* story track: 18 pips */ for (i = 0; i < 18; i++) { o.fillStyle = '#3A2416'; o.fillRect(568 + i * 20, 544, 16, 16); o.fillStyle = i < 11 ? '#E86A4A' : '#E3CB8C'; o.fillRect(572 + i * 20, 548, 8, 8); if (i === 5 || i === 12) { o.fillStyle = '#3A2416'; o.fillRect(564 + i * 20 + 20, 536, 4, 32); } }
      A.storyFlag(368, 532, 2);
      /* buttons */ A.plate(368, 580, 168, 32, '#FFF7E0', '#3A2416'); A.plate(556, 580, 168, 32, '#FFF7E0', '#3A2416'); A.plate(744, 580, 168, 32, '#E3CB8C', '#3A2416'); });
    var d = c[1]; d.name = 'ReefRunner';
    T(d.name, 572, 150, 44, '#3A2416', 'left'); T('LEVEL 86', 572, 192, 32, '#8A3A1E', 'left'); T('★★ 2 rebirths', 730, 192, 26, '#5B3524', 'left'); T('$ 184.0M', 572, 228, 28, '#5B3524', 'left'); T('NOW: TRAINING', 730, 228, 26, '#1E5690', 'left');
    T('RAREST CATCH', 560, 416, 24, '#5B3524', 'left'); T('Golden Fish', 560, 452, 36, '#3A2416', 'left'); T('legendary  ·  3,112 fish caught', 560, 484, 24, '#5B3524', 'left');
    T('GRAND LINE 5', 400, 566, 28, '#3A2416', 'left'); T('arc 11 of 18', 400, 536, 20, '#5B3524', 'left');
    T('WAVE', 452, 605, 24, '#3A2416'); T('GO THERE', 640, 605, 24, '#3A2416'); T('CLOSE', 828, 605, 24, '#5B3524');
    A.caption('', 'THE CLICK CARD', null, 16);
  };

  A.scenes.d_bubbles = function () { /* chat bubbles: length, stacking */
    A.sky(DAY, 128); A.sea(128, SEA); R(0, 114, W, 34, WOOD[0]); A.deck(0, 110, W);
    var c = A.crowd(5);
    put(c[0], 50, 110, 'stand', 1); put(c[1], 130, 110, 'stand', -1); put(c[2], 210, 110, 'wave', -1); put(c[3], 280, 110, 'stand', -1);
    tag(c[0]._x, c[0]._y, c[0], 'mid'); tag(c[1]._x, c[1]._y, c[1], 'mid'); tag(c[2]._x, c[2]._y, c[2], 'mid'); tag(c[3]._x, c[3]._y, c[3], 'mid');
    A.bubble(c[0]._x + 6, c[0]._y - 9, 'what rod is that?');
    A.bubble(c[1]._x, c[1]._y - 20, 'deep sea rod, from the'); A.bubble(c[1]._x, c[1]._y - 9, 'treasure chest :)');
    A.bubble(c[2]._x, c[2]._y - 9, 'Nice catch!', 'quick');
    A.bubble(c[3]._x - 6, c[3]._y - 9, '####');
    T('CHAT BUBBLES', 640, 56, 40, '#FFF7E0');
    T('24 px text, 22 letters a line, 2 lines, newest at the bottom, 3 on screen, each fades after 6 s', 640, 600, 24, '#FFF7E0');
    T('typed = Roblox chat (filtered per viewer)      red edge = a preset phrase      #### = hidden for you', 640, 636, 24, '#F2D16B');
    T('If two players are not allowed to chat, no bubble is drawn at all.', 640, 672, 24, '#BFE3FF');
  };

  A.scenes.d_solo = function () { /* one player on the server */
    ship(); var c = A.crowd(8);
    put(c[0], 104, 100, 'stand', 1); A.pet(116, 84, 'legendary'); tag(c[0]._x, c[0]._y, c[0], 'full');
    /* named crew NPCs keep the ship alive */ A.person(162, 100, { top: '#3E8E7E', hair: A.HAIR[5], pose: 'train', face: -1, spark: true }); A.person(214, 138, { top: '#E8E2D0', hat: 'cap', pose: 'carry', face: -1 }); A.person(252, 74, { top: '#D98A2B', hair: A.HAIR[3], pose: 'stand', face: -1 });
    /* ghosts of friends / last visitors */ A.person(34, 100, { skin: c[2].skin, hair: c[2].hair, top: c[2].top, hat: c[2].hat, pose: 'fish', face: -1, ghost: true }); A.person(54, 138, { skin: c[4].skin, hair: c[4].hair, top: c[4].top, hat: c[4].hat, pose: 'stand', face: -1, ghost: true });
    shipSigns();
    sign(150, 64, 'SWORDSMAN (crew)', 20, '#0E1428', '#BFE3FF'); sign(34, 50, 'Wren fished here 2h ago', 20, '#0E1428', '#BFE3FF'); sign(60, 150, 'friend: OTTO, offline', 20, '#0E1428', '#BFE3FF');
    A.caption('01', 'ALONE ON THE SERVER', 'Your own crew works the ship; friends appear as pale ghosts marked offline. Never fake players.');
  };

  A.scenes.d_intro = function () { /* first ten seconds, four frames */
    var o = { get fillStyle() { return A.O().fillStyle; }, set fillStyle(v) { A.O().fillStyle = v; }, fillRect: function (a, b, c, d) { A.O().fillRect(a, b, c, d); }, drawImage: function () { var q = A.O(); q.imageSmoothingEnabled = false; q.drawImage.apply(q, arguments); } }; R(0, 0, W, H, '#0E1230');
    A.Pfn(function () { var names = ['0 s  DARK SEA, ONE LANTERN', '2 s  TAP: THE SHIP LIGHTS UP', '5 s  THE CREW TURNS AND CHEERS YOU', '9 s  A FISH BITES: PULL!']; for (var i = 0; i < 4; i++) { var x = 16 + (i % 2) * 632, y = 16 + Math.floor(i / 2) * 352; o.fillStyle = '#FFF7E0'; o.fillRect(x - 4, y - 4, 624, 344); var b = document.createElement('canvas'); A._frame(i, b); o.imageSmoothingEnabled = false; o.drawImage(b, 0, 0, 320, 180, x, y, 616, 336); o.fillStyle = 'rgba(14,20,40,.92)'; o.fillRect(x, y + 296, 616, 40); } });
    ['0 s   DARK SEA, ONE LANTERN. "TAP"', '2 s   LANTERNS RACE ALONG THE SHIP', '5 s   EVERYONE ON DECK TURNS AND WAVES', '9 s   YOUR ROD BENDS: FIRST CATCH'].forEach(function (s, i) { T(s, 16 + (i % 2) * 632 + 308, 16 + Math.floor(i / 2) * 352 + 326, 28, '#FFF7E0'); });
  };
  A._frame = function (i, b) { b.width = 320; b.height = 180; var keep = A.G(), g2 = b.getContext('2d'); A._swap(g2);
    ship({ night: i < 2 }); var c = A.crowd(8);
    if (i === 0) { g2.fillStyle = 'rgba(6,8,24,.86)'; g2.fillRect(0, 0, 320, 180); A.lantern(68, 62); A.person(104, 100, { top: A.TOPS[0], hat: 'straw', you: true }); }
    if (i === 1) { g2.fillStyle = 'rgba(6,8,24,.45)'; g2.fillRect(0, 0, 320, 180); [44, 68, 100, 136, 176, 212, 236].forEach(function (x, k) { A.lantern(x, 62 + (k % 2) * 8); }); A.person(104, 100, { top: A.TOPS[0], hat: 'straw', you: true }); }
    if (i === 2) { [[40, 100], [60, 100], [150, 100], [176, 100], [230, 100], [250, 74], [124, 22]].forEach(function (p, k) { A.person(p[0], p[1], { skin: c[k + 1].skin, hair: c[k + 1].hair, top: c[k + 1].top, hat: c[k + 1].hat, pose: 'wave', face: p[0] < 104 ? 1 : -1 }); }); A.person(104, 100, { top: A.TOPS[0], hat: 'straw', you: true }); }
    if (i === 3) { A.person(34, 100, { top: A.TOPS[0], hat: 'straw', you: true, pose: 'fish', face: -1 }); A.rod(34, 100, -1, 7, 30); A.fish(8, 112, 'rare', true); R(4, 126, 30, 2, '#FFFFFF'); R(0, 122, 6, 2, '#FFFFFF'); R(30, 121, 6, 2, '#FFFFFF'); A.person(60, 100, { skin: c[2].skin, hair: c[2].hair, top: c[2].top, pose: 'wave', face: -1 }); }
    A._swap(keep); };

  A.scenes.d_door = function () { /* the hall as the door: fast menu */
    ship(); var c = A.crowd(4); put(c[0], 104, 100, 'walk', 1); shipSigns(true);
    var o = { get fillStyle() { return A.O().fillStyle; }, set fillStyle(v) { A.O().fillStyle = v; }, fillRect: function (a, b, c, d) { A.O().fillRect(a, b, c, d); }, drawImage: function () { var q = A.O(); q.imageSmoothingEnabled = false; q.drawImage.apply(q, arguments); } }; A.Pfn(function () { /* dotted path to the tapped station */ o.fillStyle = '#FFFFFF'; for (var x = 440; x < 640; x += 24) o.fillRect(x, 408, 12, 8);
      /* the dock: page strip */ o.fillStyle = '#0E1428'; o.fillRect(0, 648, 1280, 72); o.fillStyle = '#3A2416'; o.fillRect(0, 644, 1280, 4); var n = ['HOME', 'FIGHT', 'FISH', 'TRAIN', 'ROLLS', 'JOBS', 'GEAR', 'MORE']; for (var i = 0; i < 8; i++) { o.fillStyle = i === 0 ? '#F1DFA8' : '#1B2452'; o.fillRect(16 + i * 158, 656, 146, 56); } });
    ['HOME', 'FIGHT', 'FISH', 'TRAIN', 'ROLLS', 'JOBS', 'GEAR', 'MORE'].forEach(function (s, i) { T(s, 16 + i * 158 + 73, 696, 32, i === 0 ? '#3A2416' : '#FFF7E0'); });
    T('1   2   3 ...  keys too', 1100, 636, 22, '#FFF7E0');
    sign(160, 112, 'tap a sign = walk + open (under 1.5 s)', 22, '#0E1428', '#FFF7E0');
    A.caption('01', 'THE DOOR TO EVERY PAGE', 'Tap a station: the page opens AT ONCE while your figure walks there. The bottom strip never goes away.');
  };
})();
