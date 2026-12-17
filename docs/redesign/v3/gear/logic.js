class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's rules (docs/game/09-gear-dungeons.md): four slots, one piece in each; only the damage % and the health % of a piece count.
    // The shop: six Store pieces no rarer than your arc allows, a price per rarity, a free restock every 300 s, a paid one at 50,000 x 1.42 per boss beaten.
    // arc, bosses, gate, hit, health, wallet: the demo player (seven arcs in, six bosses beaten)
    this.K = { price: { Common: 5000, Uncommon: 15000, Rare: 40000, Epic: 120000, Legendary: 400000, Mythical: 1200000 }, stock: 6, every: 300, restock: 50000, perBoss: 1.42, restockWait: 30, bosses: 6, arc: 7, gate: 'Legendary', gateSay: 'Rarer pieces turn up the further you sail. The last rarity arrives at Desert Kingdom.', hit: 1240, health: 18400, wallet: 620000 };
    this.SLOTS = ['Hat', 'Armor', 'Boots', 'Accessory']; this.ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical'];
    // a rarity is a metal: [its light, its body, its shadow]
    this.METAL = { Common: ['#F2F5FA', '#AEB8CC', '#5A6478'], Uncommon: ['#D6FFE4', '#5FD68C', '#1F7A44'], Rare: ['#D4ECFF', '#4FA8F5', '#1A4F96'], Epic: ['#F0DAFF', '#B56BF0', '#5A1F96'], Legendary: ['#FFF3C4', '#FFC440', '#9A6408'], Mythical: ['#FFD6D0', '#FF5A4A', '#8A1410'] };
    // where a socket sits, and the point on your body its wire runs to
    this.SOCK = { Hat: [432, 205, 612, 270], Armor: [410, 425, 600, 395], Accessory: [848, 205, 676, 332], Boots: [870, 425, 690, 548] };
    // every piece in the game: [name, slot, rarity, source, damage %, health %, the boss or dungeon it comes from, that one's arc, drop chance %]
    this.G = this.A.gear; var G = this.G, by = {}, self = this; G.forEach(function (g, i) { by[g[0]] = i; });
    this.owned = ['Marine Cap', "Clown's Big Top", 'Shadow Cape', 'Marine Coat', "Commander's Coat", 'Armored Plate', 'Old Boots', 'Marine Boots', "Diver's Boots", 'Coral Fragment', 'Sandstone Shard'].map(function (n) { return by[n]; });
    this.worn = { Hat: by['Marine Cap'], Armor: by['Marine Coat'], Boots: by['Old Boots'], Accessory: -1 };
    var gi = this.ORDER.indexOf(this.K.gate);
    this.pool = []; G.forEach(function (g, i) { if (g[3] === 'Store' && self.ORDER.indexOf(g[2]) <= gi) self.pool.push(i); });
    this.pool.sort(function (a, b) { return self.ORDER.indexOf(G[b][2]) - self.ORDER.indexOf(G[a][2]) || self.SLOTS.indexOf(G[a][1]) - self.SLOTS.indexOf(G[b][1]); });
    this.poolAt = 0; this.stock = []; this.sold = {}; this.fill(); this.left = 243; this.waitLeft = 0; this.look = 0;
    this.page = 0; this.slot = 'Accessory'; this.wallet = this.K.wallet; this.popAt = {}; this.rips = []; this.totAt = -9999; this.delta = [0, 0]; this.walAt = -9999; this.pageAt = 0; this.tip = null;
    var tot = this.total(this.worn); this.shown = [this.K.hit * (1 + tot[0] / 100), this.K.health * (1 + tot[1] / 100)];
    this.glyphs = {}; this.makeGlyphs();
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onPage = [0, 1].map(function (p) { return function (e) { self.grab(e); if (self.page !== p) { self.page = p; self.pageAt = self.clock; self.snd('unlock', 0.4, p ? 1.1 : 0.95); } }; });
    this.onSlot = {}; this.SLOTS.forEach(function (s) { self.onSlot[s] = function (e) { self.grab(e); self.slot = s; self.snd('ui_tap', 0.35); }; });
    this.onWear = function (i) { return function (e) { self.grab(e); self.wear(i); }; };
    this.onNext = function (i) { return function (e) { self.grab(e); self.whereTo(i); }; };
    this.onWare = [0, 1, 2, 3, 4, 5].map(function (k) { return function (e) { self.grab(e); self.look = k; self.snd('ui_tap', 0.35, 1.1); }; });
    this.onBest = function (e) { self.grab(e); self.best(); }; this.onOff = function (e) { self.grab(e); self.takeOff(); };
    this.onBuy = function (e) { self.grab(e); self.buy(); }; this.onRestock = function (e) { self.grab(e); self.restock(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  // the four slot signs, drawn the way the star chart's signs are: bold flat shapes on a 100 grid. [path, 0 body / 1 shade / 2 light]
  makeGlyphs() {
    var circ = function (x, y, r) { return 'M' + (x - r) + ' ' + y + ' a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0 a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0 Z'; };
    var star = function (x, y, R, r) { var o = []; for (var k = 0; k < 8; k++) { var a = (-90 + k * 45) * Math.PI / 180, q = k % 2 ? r : R; o.push((x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1)); } return 'M' + o.join(' L') + ' Z'; };
    this.GLY = {
      Hat: [['M27 60 C24 36 36 19 50 19 C64 19 76 36 73 60 Z', 0], ['M3 47 C13 60 30 67 50 67 C70 67 87 60 97 47 C96 69 77 84 50 84 C23 84 4 69 3 47 Z', 0], ['M28 55 C41 61 59 61 72 55 L72.6 61 C59 67 41 67 27.4 61 Z', 1], [circ(50, 38, 5.5), 2]],
      Armor: [['M35 8 L50 17 L65 8 L91 21 L85 47 L72 43 L75 94 L25 94 L28 43 L15 47 L9 21 Z', 0], ['M35 8 L50 17 L43 37 Z M65 8 L50 17 L57 37 Z M49 20 L51 20 L51 94 L49 94 Z', 1], [circ(42, 52, 2.6) + ' ' + circ(42, 64, 2.6) + ' ' + circ(42, 76, 2.6) + ' ' + circ(58, 52, 2.6) + ' ' + circ(58, 64, 2.6) + ' ' + circ(58, 76, 2.6), 2]],
      Boots: [['M33 6 L65 6 L63 55 C78 59 93 66 93 81 L93 87 L27 87 L30 55 Z M25 89 L95 89 L95 95 L25 95 Z', 0], ['M32 6 L66 6 L65.2 21 L31.4 21 Z M30.6 43 L63.6 43 L63.3 50 L30.2 50 Z', 1], ['M44 41.5 L52 41.5 L52 51.5 L44 51.5 Z', 2]],
      Accessory: [[circ(50, 13, 9) + ' ' + circ(50, 13, 4.5), 0], [circ(50, 60, 33), 0], [circ(50, 60, 25), 1], [star(50, 60, 21, 6.5), 2]]
    };
  }
  glyphUrl(slot, fill) {
    var key = slot + fill; if (this.glyphs[key]) return this.glyphs[key];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + this.GLY[slot].map(function (p) { return '<path fill-rule="evenodd" d="' + p[0] + '" fill="' + (p[1] === 0 ? fill : p[1] === 1 ? 'rgba(0,0,0,.42)' : '#FFFFFF') + '"' + (p[1] === 2 ? ' opacity=".75"' : '') + '/>'; }).join('') + '</svg>';
    return (this.glyphs[key] = "url('data:image/svg+xml;utf8," + encodeURIComponent(svg).replace(/'/g, '%27') + "')");
  }
  // a piece as a forged plate: the metal is its rarity, the sign is its slot. i < 0: an empty socket for `slot`
  plate(i, slot) {
    if (i < 0) return { glow: 'display:none', plate: 'background:rgba(255,255,255,.10)', inner: 'background:#090D1C', glyph: 'background-image:' + this.glyphUrl(slot, '#2E3858'), shine: 'display:none' };
    var g = this.G[i], m = this.METAL[g[2]], ri = this.ORDER.indexOf(g[2]), t = this.clock / 1000, sw = (t * (ri >= 5 ? 60 : 38) + i * 17) % 220 - 40;
    return { glow: 'background:radial-gradient(circle,' + m[1] + ['22', '33', '55', '77', 'AA', 'CC'][ri] + ',' + m[1] + '00 68%)' + (ri >= 4 ? ';opacity:' + (0.75 + 0.25 * Math.sin(t * 3 + i)).toFixed(2) : ''),
      plate: 'background:linear-gradient(145deg,' + m[0] + ',' + m[1] + ' 45%,' + m[2] + ')', inner: 'background:linear-gradient(160deg,' + m[2] + ',#0A0E1E 78%)', glyph: 'background-image:' + this.glyphUrl(g[1], m[0]) + ';filter:drop-shadow(0 2px 0 rgba(0,0,0,.55))',
      shine: ri >= 4 ? 'background:linear-gradient(110deg,rgba(255,255,255,0) ' + sw.toFixed(0) + '%,rgba(255,255,255,.6) ' + (sw + 9).toFixed(0) + '%,rgba(255,255,255,0) ' + (sw + 18).toFixed(0) + '%)' : 'display:none' };
  }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; }
  fmt(v) { return Math.round(v).toLocaleString('en-US'); }
  score(i) { return i >= 0 ? this.G[i][4] + this.G[i][5] : 0; }
  bonus(i) { var g = this.G[i], o = []; if (g[4]) o.push('+' + g[4] + '% HIT'); if (g[5]) o.push('+' + g[5] + '% HEALTH'); return o.join('  ·  '); }
  total(w) { var d = 0, h = 0, G = this.G; this.SLOTS.forEach(function (s) { if (w[s] >= 0) { d += G[w[s]][4]; h += G[w[s]][5]; } }); return [d, h]; }
  bestOf(s) { var self = this, b = -1; this.owned.forEach(function (i) { if (self.G[i][1] === s && self.score(i) > self.score(b)) b = i; }); return b; }
  bestSet() { var self = this, w = {}; this.SLOTS.forEach(function (s) { var b = self.bestOf(s); w[s] = self.score(b) > self.score(self.worn[s]) ? b : self.worn[s]; }); return w; }
  fill() { this.stock = []; for (var k = 0; k < this.K.stock && k < this.pool.length; k++) this.stock.push(this.pool[(this.poolAt + k) % this.pool.length]); this.poolAt = (this.poolAt + 3) % this.pool.length; this.sold = {}; this.look = 0; }
  restockCost() { return Math.floor(this.K.restock * Math.pow(this.K.perBoss, this.K.bosses)); }
  changed(before) { var now = this.total(this.worn); this.delta = [now[0] - before[0], now[1] - before[1]]; this.totAt = this.clock; }
  wear(i) {
    var g = this.G[i], s = g[1], before = this.total(this.worn); if (this.owned.indexOf(i) < 0 || this.worn[s] === i) return;
    this.worn[s] = i; this.slot = s; this.popAt[s] = this.clock; this.rips.push({ s: s, at: this.clock + 120 }); this.rips = this.rips.slice(-4); this.changed(before);
    this.snd('ring_lock', 0.5, 1 + 0.05 * this.ORDER.indexOf(g[2])); this.snd('ding', 0.35, 1.1, 0.1);
  }
  takeOff() { var s = this.slot; if (this.worn[s] < 0) return; var before = this.total(this.worn); this.worn[s] = -1; this.changed(before); this.snd('letgo', 0.45); }
  best() {
    var w = this.bestSet(), before = this.total(this.worn), t = this.total(w), self = this;
    if (t[0] + t[1] <= before[0] + before[1]) { this.snd('ui_tap', 0.4, 0.7); return; }
    this.SLOTS.forEach(function (s, n) { if (self.worn[s] !== w[s]) { self.popAt[s] = self.clock + n * 110; self.rips.push({ s: s, at: self.clock + 120 + n * 110 }); self.snd('ring_lock', 0.45, 1 + 0.08 * n, n * 0.11); } });
    this.rips = this.rips.slice(-4); this.worn = w; this.changed(before); this.snd('power', 0.5, 1, 0.3);
  }
  // the best pieces for a slot that you do not own and could go and get today
  nextFor(s) {
    var self = this, G = this.G, K = this.K, mine = this.score(this.bestOf(s)), gi = this.ORDER.indexOf(K.gate), o = [];
    G.forEach(function (g, i) { if (g[1] !== s || self.owned.indexOf(i) >= 0 || self.score(i) <= mine) return;
      var ok = g[3] === 'Store' ? self.ORDER.indexOf(g[2]) <= gi : g[3] === 'Fishing' ? true : g[3] === 'Boss drop' ? g[6] && (g[7] === K.arc || g[7] === K.arc + 1) : g[6] && g[7] < K.arc;      // a boss drops gear only the first time he falls: only bosses still ahead count
      if (ok) o.push(i); });
    o.sort(function (a, b) { return self.score(b) - self.score(a); }); return o.slice(0, 2);
  }
  whereText(i) { var g = this.G[i]; if (g[3] === 'Store') return this.stock.indexOf(i) >= 0 && !this.sold[i] ? ['Gear Shop: on the shelf now', '#FFC440'] : ['Gear Shop: comes round', '#E9C46A']; if (g[3] === 'Fishing') return ['Fishing: a Treasure Chest', '#6FD8FF']; if (g[3] === 'Boss drop') return ['Beat ' + g[6] + (g[8] ? ' (' + g[8] + '%)' : ''), '#FF9A8A']; return [g[6], '#C77DFF']; }
  whereTo(i) {
    var g = this.G[i], k = this.stock.indexOf(i);
    if (g[3] === 'Store' && k >= 0 && !this.sold[i]) { this.page = 1; this.pageAt = this.clock; this.look = k; this.snd('unlock', 0.4, 1.1); return; }
    this.snd('ui_tap', 0.35);
    this.say(g[3] === 'Store' ? 'The shop sells this. It is not on the shelf right now: new stock every five minutes.' : g[3] === 'Fishing' ? 'One Treasure Chest in twenty holds a piece of gear.' : g[3] === 'Boss drop' ? 'A boss can drop his gear only the first time you beat him.' : 'Dungeon gear drops on every tenth floor, and now and then in between.');
  }
  buy() {
    var i = this.stock[this.look], g = this.G[i], cost = this.K.price[g[2]], have = this.owned.indexOf(i) >= 0;
    if (have) { if (this.worn[g[1]] !== i && this.score(i) > this.score(this.worn[g[1]])) { this.wear(i); this.page = 0; this.pageAt = this.clock; } else this.snd('ui_tap', 0.4, 0.7); return; }
    if (this.wallet < cost) { this.snd('ui_tap', 0.4, 0.7); return; }
    this.wallet -= cost; this.walAt = this.clock; this.sold[i] = 1; this.owned.push(i); this.popAt['k' + this.look] = this.clock; this.snd('coins', 0.5); this.snd('stash', 0.45, 1, 0.1);
  }
  restock() {
    var cost = this.restockCost(); if (this.waitLeft > 0 || this.wallet < cost) { this.snd('ui_tap', 0.4, 0.7); return; }
    this.wallet -= cost; this.walAt = this.clock; this.waitLeft = this.K.restockWait; this.left = this.K.every; this.fill(); this.popAt.all = this.clock; this.snd('coins', 0.45); this.snd('roll_start', 0.4, 1.1, 0.05);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; this.left -= dt; this.waitLeft = Math.max(0, this.waitLeft - dt);
    if (this.left <= 0) { this.left = this.K.every; this.fill(); this.popAt.all = this.clock; if (this.page === 1) this.snd('roll_start', 0.3, 1.1); }
    var tot = this.total(this.worn), want = [this.K.hit * (1 + tot[0] / 100), this.K.health * (1 + tot[1] / 100)];
    for (var n = 0; n < 2; n++) { this.shown[n] += (want[n] - this.shown[n]) * Math.min(1, dt * 7); if (Math.abs(want[n] - this.shown[n]) < 0.6) this.shown[n] = want[n]; }
    if (this.tip && this.clock > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, G = this.G, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var wearing = this.page === 0, pk = cl((c - this.pageAt) / 320), tot = this.total(this.worn), bs = this.total(this.bestSet()), canBest = bs[0] + bs[1] > tot[0] + tot[1], tk = cl(1 - (c - this.totAt) / 600), dk = cl(1 - (c - this.totAt) / 2600), wk = cl(1 - (c - this.walAt) / 500);
    var pop = function (key) { var k = cl(1 - (c - (self.popAt[key] || -9999)) / 420); return (c - (self.popAt[key] || -9999)) < 0 ? 0 : k; };
    // the four sockets and their wires
    var sockets = [], wires = [];
    this.SLOTS.forEach(function (s, n) { var i = self.worn[s], P = self.SOCK[s], sel = self.slot === s, pl = self.plate(i, s), better = self.score(self.bestOf(s)) > self.score(i), k = pop(s), col = i >= 0 ? self.METAL[G[i][2]][1] : '#6E7FA8';
      sockets.push({ tap: self.onSlot[s], box: 'left:' + (P[0] - 85) + 'px;top:' + (P[1] - 74) + 'px;width:170px;height:200px', pop: 'transform:scale(' + (1 + 0.32 * k + (sel ? 0.05 : 0)).toFixed(3) + ')' + (sel ? ';filter:drop-shadow(0 0 10px #FFE27A)' : ''),
        glow: pl.glow, plate: pl.plate, inner: pl.inner, glyph: pl.glyph, shine: pl.shine, cap: s === 'Armor' ? 'COAT' : s.toUpperCase(), capStyle: 'color:' + (sel ? '#FFE27A' : '#A9BBDB'), name: i >= 0 ? G[i][0].toUpperCase() : 'EMPTY', nameStyle: 'color:' + (i >= 0 ? '#fff' : '#7F8FB4'),
        bonus: i >= 0 ? self.bonus(i) : 'Nothing worn here', bonusStyle: 'color:' + (i >= 0 ? self.METAL[G[i][2]][0] : '#7F8FB4'), tag: '▲ BETTER IN YOUR BAGS', tagStyle: better ? 'transform:translateY(' + (-3 * Math.abs(Math.sin(t * 3 + n))).toFixed(1) + 'px)' : none });
      var dx = P[2] - P[0], dy = P[3] - P[1], L = Math.sqrt(dx * dx + dy * dy), x0 = P[0] + dx / L * 56, y0 = P[1] + dy / L * 56, len = L - 56;
      wires.push({ line: 'left:' + x0.toFixed(1) + 'px;top:' + y0.toFixed(1) + 'px;width:' + len.toFixed(1) + 'px;transform:rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2) + 'deg);border-top:' + (sel ? 2 : 1.5) + 'px ' + (i >= 0 ? 'solid ' : 'dashed ') + col + ';opacity:' + (sel ? 1 : 0.6) + (sel ? ';box-shadow:0 0 8px ' + col : ''),
        dot: 'left:' + (P[2] - 4) + 'px;top:' + (P[3] - 4) + 'px;background:' + col + ';box-shadow:0 0 ' + (sel ? 12 : 6) + 'px ' + col }); });
    var rips = this.rips.map(function (r) { var k = (c - r.at) / 900, i = self.worn[r.s], col = i >= 0 ? self.METAL[G[i][2]][1] : '#9FD8E6'; if (k < 0 || k > 1) return { style: none }; var w = 200 + 320 * k, h = 36 + 58 * k; return { style: 'left:' + (640 - w / 2).toFixed(1) + 'px;top:' + (563 - h / 2).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;border:3px solid ' + col + ';opacity:' + (1 - k).toFixed(2) + ';box-shadow:0 0 18px ' + col }; });
    var H = 330, mw = H * 400 / 520;
    // the slot you tapped: what you own for it, and the best you could go and get
    var s = this.slot, mineList = this.owned.filter(function (i) { return G[i][1] === s; }).sort(function (a, b) { return self.score(b) - self.score(a); }).slice(0, 4), w = this.worn[s];
    var own = mineList.map(function (i, n) { var pl = self.plate(i, s), on = w === i, d = G[i][4] - (w >= 0 ? G[w][4] : 0), h = G[i][5] - (w >= 0 ? G[w][5] : 0), up = self.score(i) > self.score(w);
      return { tap: self.onWear(i), box: 'top:' + (88 + n * 59) + 'px;' + (on ? 'background:rgba(255,196,64,.14);border:1.5px solid #FFC440' : 'background:rgba(255,255,255,.045);border:1px solid rgba(255,214,130,.22)'), plate: pl.plate, inner: pl.inner, glyph: pl.glyph, name: G[i][0], nameStyle: 'font-size:' + Math.min(12, 108 / (G[i][0].length * 0.6)).toFixed(1) + 'px', bonus: self.bonus(i), bonusStyle: 'color:' + self.METAL[G[i][2]][0],
        tag: on ? 'WORN' : up ? 'WEAR' : 'SWAP', tagStyle: on ? 'background:rgba(123,240,164,.16);color:#7BF0A4;border:1.5px solid #7BF0A4' : up ? 'background:#FFC440;color:#2A1406;border:1.5px solid #2A1406' : 'background:rgba(255,255,255,.06);color:#C9D6EC;border:1.5px solid rgba(201,214,236,.4)' }; });
    var nextTop = 88 + Math.max(1, mineList.length) * 59 + 14;
    var next = this.nextFor(s).map(function (i, n) { var pl = self.plate(i, s), wt = self.whereText(i); return { tap: self.onNext(i), box: 'top:' + (nextTop + 18 + n * 76) + 'px', plate: pl.plate, inner: pl.inner, glyph: pl.glyph, name: G[i][0], bonus: self.bonus(i), where: wt[0], whereStyle: 'color:' + wt[1] }; });
    // the shop
    var cost = this.restockCost(), m = Math.floor(Math.max(0, this.left) / 60), sec = Math.floor(Math.max(0, this.left) % 60), clock = m + ':' + (sec < 10 ? '0' : '') + sec, allPop = pop('all');
    var wares = this.stock.map(function (i, k) { var g = G[i], pl = self.plate(i, g[1]), have = self.owned.indexOf(i) >= 0, sel = self.look === k, price = K.price[g[2]], can = self.wallet >= price, kp = Math.max(pop('k' + k), allPop);
      return { tap: self.onWare[k], box: 'left:' + (300 + k * 114.8).toFixed(1) + 'px', card: (sel ? 'background:rgba(255,196,64,.12);border:2px solid #FFC440;box-shadow:0 0 18px rgba(255,196,64,.35)' : 'background:rgba(8,12,28,.80);border:1px solid rgba(255,214,130,.25)'), pop: 'transform:scale(' + (1 + 0.25 * kp).toFixed(3) + ')' + (have ? ';opacity:.55' : ''),
        glow: pl.glow, plate: pl.plate, inner: pl.inner, glyph: pl.glyph, shine: pl.shine, rar: g[2].toUpperCase(), rarStyle: 'color:' + self.METAL[g[2]][1], name: g[0], bonusA: (g[4] ? '+' + g[4] + '% HIT' : '+' + g[5] + '% HEALTH'), bonusB: g[4] && g[5] ? '+' + g[5] + '% HEALTH' : '',
        price: have ? 'YOURS' : self.fmt(price), priceStyle: have ? 'background:rgba(123,240,164,.14);color:#7BF0A4;border:1.5px solid #7BF0A4' : can ? 'background:#FFC440;color:#2A1406;border:1.5px solid #2A1406' : 'background:rgba(255,90,90,.12);color:#FF9A8A;border:1.5px solid #FF9A8A',
        flagStyle: !have && self.score(i) > self.score(self.worn[g[1]]) ? '' : none }; });
    var li = this.stock[this.look], lg = G[li], lw = this.worn[lg[1]], lp = this.plate(li, lg[1]), lhave = this.owned.indexOf(li) >= 0, lprice = K.price[lg[2]], d = lg[4] - (lw >= 0 ? G[lw][4] : 0), h = lg[5] - (lw >= 0 ? G[lw][5] : 0), lbetter = this.score(li) > this.score(lw), parts = [];
    if (d) parts.push((d > 0 ? d + '% more' : -d + '% less') + ' hit'); if (h) parts.push((h > 0 ? h + '% more' : -h + '% less') + ' health');
    var lookSay = lw === li ? 'You are wearing it.' : lw < 0 ? 'That slot is empty, so all of it counts.' : !lbetter ? 'Not better than the ' + G[lw][0] + ' you wear.' : 'Against the ' + G[lw][0] + ' you wear: ' + parts.join(', ') + '.';
    var want0 = K.hit * (1 + tot[0] / 100), want1 = K.health * (1 + tot[1] / 100);
    var buyOn = lhave ? (lw !== li && lbetter) : this.wallet >= lprice;
    var stats = [['YOUR HIT', K.hit, tot[0], this.delta[0]], ['YOUR HEALTH', K.health, tot[1], this.delta[1]]].map(function (x, n) { var dv = x[1] * x[3] / 100; return { box: 'top:' + (36 + n * 86) + 'px', cap: x[0], num: self.fmt(self.shown[n]), numStyle: 'color:' + (tk > 0.05 && x[3] ? (x[3] > 0 ? '#7BF0A4' : '#FF9A8A') : '#fff') + ';transform:scale(' + (1 + 0.14 * tk * (x[3] ? 1 : 0)).toFixed(3) + ')',
      up: (dv >= 0 ? '+' : '−') + self.fmt(Math.abs(dv)), upStyle: dk > 0.02 && x[3] ? 'opacity:' + cl(dk * 3).toFixed(2) + ';color:' + (x[3] > 0 ? '#7BF0A4' : '#FF9A8A') : none, say: self.fmt(x[1]) + ' bare  ·  gear adds ' + x[2] + '%' }; });
    var SRC = [['Gear Shop', ['Store']], ['Boss drops', ['Boss drop']], ['Dungeons', ['Dungeon', 'Dungeon drop']], ['Fishing', ['Fishing']]];
    var sources = SRC.map(function (x, n) { var all = 0, got = 0; G.forEach(function (g, i) { if (x[1].indexOf(g[3]) >= 0) { all++; if (self.owned.indexOf(i) >= 0) got++; } }); return { box: 'top:' + (388 + n * 40) + 'px', name: x[0], count: got + ' / ' + all, bar: 'width:' + (100 * got / all).toFixed(1) + '%' }; });
    var gi = this.ORDER.indexOf(K.gate), gates = this.ORDER.map(function (r, n) { var open = n <= gi; return { box: 'top:' + (292 + n * 27) + 'px' + (open ? '' : ';opacity:.45'), pip: 'background:linear-gradient(145deg,' + self.METAL[r][0] + ',' + self.METAL[r][1] + ' 50%,' + self.METAL[r][2] + ')', name: r.toUpperCase(), nameStyle: 'color:' + self.METAL[r][1], price: open ? self.fmt(K.price[r]) : 'LATER', priceStyle: 'color:' + (open ? '#FFE7A0' : '#A9BBDB') }; });
    var dB = bs[0] - tot[0], hB = bs[1] - tot[1], bp = []; if (dB) bp.push('+' + dB + '% HIT'); if (hB) bp.push('+' + hB + '% HEALTH');
    return {
      tabs: this.tabs, sockets: sockets, wires: wires, rips: rips, own: own, next: next, wares: wares, stats: stats, sources: sources, gates: gates, bgStyle: 'background-image:url(' + this.A.room + ')',
      wearStyle: wearing ? 'opacity:' + pk.toFixed(2) : none, shopStyle: wearing ? none : 'opacity:' + pk.toFixed(2), slotStyle: wearing ? '' : none, stockStyle: wearing ? none : '',
      meStyle: 'left:' + (640 - mw / 2).toFixed(1) + 'px;top:' + (566 - H + 2 * Math.sin(t * 1.3)).toFixed(1) + 'px;width:' + mw.toFixed(1) + 'px;height:' + H + 'px;background-image:url(' + this.A.players + ');background-size:' + (1200 / 520 * H).toFixed(1) + 'px ' + (760 / 520 * H).toFixed(1) + 'px;background-position:0 0;filter:brightness(' + (1 + 0.6 * tk).toFixed(2) + ') drop-shadow(0 8px 10px rgba(0,0,0,.6)) drop-shadow(0 0 ' + (10 + 18 * tk).toFixed(0) + 'px rgba(120,220,255,' + (0.35 + 0.5 * tk).toFixed(2) + '))',
      scanStyle: 'top:' + (262 + 270 * (0.5 + 0.5 * Math.sin(t * 0.8))).toFixed(1) + 'px;opacity:' + (0.25 + 0.45 * Math.abs(Math.cos(t * 0.8))).toFixed(2),
      pages: [['WHAT I WEAR', 'YOUR FOUR PIECES'], ['GEAR SHOP', 'NEW STOCK IN ' + clock]].map(function (x, p) { var on = self.page === p; return { tap: self.onPage[p], name: x[0], sub: x[1], subStyle: 'color:' + (on ? '#4A2A06' : '#A9BBDB'), style: 'left:' + (300 + p * 206) + 'px;width:196px;' + (on ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 60%,#D98A10);color:#2A1406;border:2px solid #2A1406;box-shadow:0 4px 0 #7A4A08,0 0 18px rgba(255,190,60,.5)' : 'background:rgba(8,12,28,.92);color:#FFE7A0;border:1.5px solid rgba(255,214,130,.45)') }; }),
      ringStyle: 'transform:rotate(' + (t * 4 % 360).toFixed(2) + 'deg)',
      ifHit: 'HIT  ' + this.fmt(want0) + (d && lw !== li ? '  →  ' + this.fmt(K.hit * (1 + (tot[0] + d) / 100)) : ''), ifHitStyle: 'color:' + (lw === li || !d ? '#A9BBDB' : d > 0 ? '#7BF0A4' : '#FF9A8A'),
      ifHealth: 'HEALTH  ' + this.fmt(want1) + (h && lw !== li ? '  →  ' + this.fmt(K.health * (1 + (tot[1] + h) / 100)) : ''), ifHealthStyle: 'color:' + (lw === li || !h ? '#A9BBDB' : h > 0 ? '#7BF0A4' : '#FF9A8A'),
      beliText: this.fmt(this.wallet), beliStyle: 'transform:scale(' + (1 + 0.14 * wk).toFixed(3) + ')',
      bestTap: this.onBest, bestText: canBest ? 'WEAR MY BEST' : 'YOU WEAR YOUR BEST', bestSub: canBest ? bp.join('  ·  ') : 'NOTHING BETTER OWNED', bestSubStyle: 'color:' + (canBest ? '#4A2A06' : '#8FA3C8'),
      bestStyle: canBest ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406;box-shadow:0 6px 0 #7A4A08,0 0 ' + (16 + 8 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,180,40,.6)' : 'background:rgba(255,255,255,.05);color:#A9BBDB;border:1.5px solid rgba(169,187,219,.35)',
      foundText: this.owned.length + ' OF ' + G.length, foundSub: 'PIECES IN THE WHOLE GAME', foundBar: 'width:' + (100 * this.owned.length / G.length).toFixed(1) + '%',
      slotName: s === 'Armor' ? 'COAT' : s.toUpperCase(), offTap: this.onOff, offStyle: w >= 0 ? '' : none, ownCap: mineList.length ? 'YOU OWN ' + mineList.length + '  ·  TAP TO WEAR' : 'YOU OWN NONE', noneStyle: mineList.length ? none : '', nextCapStyle: next.length ? 'top:' + nextTop + 'px' : none,
      lkGlow: lp.glow, lkPlate: lp.plate, lkInner: lp.inner, lkGlyph: lp.glyph, lkShine: lp.shine, lookPop: 'transform:scale(' + (1 + 0.2 * Math.max(pop('k' + this.look), allPop)).toFixed(3) + ')',
      lookRar: lg[2].toUpperCase() + '  ·  ' + (lg[1] === 'Armor' ? 'COAT' : lg[1].toUpperCase()), lookRarStyle: 'color:' + this.METAL[lg[2]][1], lookName: lg[0].toUpperCase(), lookBonus: this.bonus(li), lookSay: lookSay, lookYou: lhave ? 'It is in your bags.' : this.wallet < lprice ? 'You are ' + this.fmt(lprice - this.wallet) + ' Beli short.' : 'You can afford it.', lookYouStyle: 'color:' + (lhave ? '#7BF0A4' : this.wallet < lprice ? '#FF9A8A' : '#C9D6EC'),
      buyTap: this.onBuy, buyText: lhave ? (lw === li ? 'YOU WEAR IT' : lbetter ? 'PUT IT ON' : 'YOURS') : 'BUY', buySub: lhave ? (lw !== li && lbetter ? 'IT BEATS WHAT YOU WEAR' : 'NOTHING TO DO') : this.fmt(lprice) + ' BELI', buySubStyle: 'color:' + (buyOn ? '#4A2A06' : '#8FA3C8'),
      buyStyle: buyOn ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406;box-shadow:0 6px 0 #7A4A08,0 0 20px rgba(255,180,40,.5)' : 'background:rgba(255,255,255,.05);color:#A9BBDB;border:1.5px solid rgba(169,187,219,.35)',
      stockClock: clock, stockBar: 'width:' + (100 * (1 - Math.max(0, this.left) / K.every)).toFixed(1) + '%', restockTap: this.onRestock, restockText: this.waitLeft > 0 ? 'WAIT ' + Math.ceil(this.waitLeft) + ' S' : 'NEW STOCK NOW', restockSub: this.fmt(cost) + ' BELI', restockStyle: this.waitLeft > 0 || this.wallet < cost ? 'opacity:.45' : '', gateSay: K.gateSay,
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
