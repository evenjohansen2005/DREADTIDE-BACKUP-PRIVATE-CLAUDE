class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // pieces from the game's gear catalog (build.py reads them): [name, slot, rarity, where it comes from, damage %, HP %]. The first `owned` are what this demo player has; the rest are the store's
    this.G = this.A.gear.items; this.SLOTS = ['Hat', 'Armor', 'Boots', 'Accessory']; this.MANY = { Hat: 'HATS', Armor: 'ARMOR', Boots: 'BOOTS', Accessory: 'ACCESSORIES' };
    // the game's shop rules (docs/game/09, 9.2): price by rarity, six pieces, new ones every 300 s, a paid restock that costs more for every boss beaten
    this.K = { price: { Common: 5000, Uncommon: 15000, Rare: 40000, Epic: 120000, Legendary: 400000, Mythical: 1200000 }, stock: 6, every: 300, restock: 50000, perBoss: 1.42, restockWait: 30, bosses: 6, gate: 'Legendary', gateNext: 'Mythical turns up from Desert Kingdom on' };
    this.RAR = { Common: '#B8C2D6', Uncommon: '#7BF0A4', Rare: '#5AB4FF', Epic: '#C77DFF', Legendary: '#FFC440', Mythical: '#FF5A5A' }; this.ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical'];
    this.X = { Hat: 300, Armor: 470, Boots: 640, Accessory: 810 };      // where each piece hangs over the pool
    this.SHELF = [[440, 196], [600, 196], [760, 196], [440, 398], [600, 398], [760, 398]];      // the outfitter: three on the wall, three on the counter
    var by = {}, self = this; this.G.forEach(function (g, i) { by[g[0]] = i; });
    this.owned = []; for (var i = 0; i < this.A.gear.owned; i++) this.owned.push(i);
    this.worn = { Hat: by['Marine Cap'], Armor: by['Marine Coat'], Boots: by['Old Boots'], Accessory: -1 };
    this.sold = {}; this.justBought = -1; this.tab = 'load'; this.slot = ''; this.wallet = 620000; this.shown = this.wallet;
    this.pool = []; this.G.forEach(function (g, i2) { if (i2 >= self.A.gear.owned && self.ORDER.indexOf(g[2]) <= self.ORDER.indexOf(self.K.gate)) self.pool.push(i2); });      // what the shop may show at this point of the story
    this.pool.sort(function (x, y) { return self.ORDER.indexOf(self.G[y][2]) - self.ORDER.indexOf(self.G[x][2]); });      // the demo opens on the richest window
    this.poolAt = 0; this.stock = []; this.fill(); this.left = 252; this.waitLeft = 0; this.look = 0;
    this.popAt = {}; this.rips = []; this.totAt = -9999; this.delta = [0, 0]; this.walAt = -9999; this.bgAt = -9999; this.numList = []; this.tip = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onSlot = {}; this.SLOTS.forEach(function (s) { self.onSlot[s] = function (e) { self.grab(e); self.slot = self.slot === s ? '' : s; self.snd('ui_tap', 0.35, 1.05); }; });
    this.onPiece = this.G.map(function (g, i3) { return function (e) { self.grab(e); self.wear(i3); }; });
    this.onStock = [0, 1, 2, 3, 4, 5].map(function (k) { return function (e) { self.grab(e); self.look = k; self.popAt['k' + k] = self.clock; self.snd('ui_tap', 0.35, 1.1); }; });
    this.onTabA = function (e) { self.grab(e); self.go('load'); }; this.onTabB = function (e) { self.grab(e); self.go('shop'); };
    this.onBest = function (e) { self.grab(e); self.best(); };
    this.onOff = function (e) { self.grab(e); self.takeOff(); };
    this.onDeal = function (e) { self.grab(e); self.buy(self.look); };
    this.onRestock = function (e) { self.grab(e); self.restock(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; }
  say(text) { this.tip = { text: text, until: this.clock + 3600 }; this.forceUpdate(); }
  go(tab) { if (this.tab === tab) return; this.tab = tab; this.bgAt = this.clock; this.snd('ui_tap', 0.35); }
  fill() { this.stock = []; for (var k = 0; k < this.K.stock && k < this.pool.length; k++) this.stock.push(this.pool[(this.poolAt + k) % this.pool.length]); this.poolAt = (this.poolAt + 3) % this.pool.length; this.sold = {}; this.justBought = -1; this.look = 0; }
  score(i) { return i < 0 ? 0 : this.G[i][4] + this.G[i][5]; }
  total(w) { var d = 0, h = 0, G = this.G; this.SLOTS.forEach(function (s) { var i = w[s]; if (i >= 0) { d += G[i][4]; h += G[i][5]; } }); return [d, h]; }
  restockCost() { return Math.floor(this.K.restock * Math.pow(this.K.perBoss, this.K.bosses)); }
  changed(before) { var now = this.total(this.worn); this.delta = [now[0] - before[0], now[1] - before[1]]; this.totAt = this.clock; }
  // how a piece stands against what you wear in its slot: [damage difference, HP difference, the name of what you wear or '']
  against(i) { var w = this.worn[this.G[i][1]]; return [this.G[i][4] - (w >= 0 ? this.G[w][4] : 0), this.G[i][5] - (w >= 0 ? this.G[w][5] : 0), w >= 0 ? this.G[w][0] : '']; }
  wear(i) {
    var g = this.G[i], s = g[1], before = this.total(this.worn);
    if (this.owned.indexOf(i) < 0 || this.worn[s] === i) return;
    this.worn[s] = i; this.popAt[s] = this.clock; this.rips.push({ s: s, at: this.clock + 180 }); if (this.rips.length > 4) this.rips.shift(); this.changed(before);
    var up = this.delta[0] + this.delta[1] >= 0; this.snd('stash', 0.5); this.snd('splash', 0.3, 1.3, 0.18); this.snd(up ? 'ding' : 'ui_tap', 0.4, up ? 1.15 : 0.7, 0.1); if (this.delta[0] + this.delta[1] >= 20) this.snd('power', 0.4, 1, 0.15);
  }
  takeOff() { var s = this.slot; if (!s || this.worn[s] < 0) return; var before = this.total(this.worn); this.worn[s] = -1; this.changed(before); this.snd('letgo', 0.45); }
  bestSet() { var w = {}, self = this; this.SLOTS.forEach(function (s) { var b = -1; self.owned.forEach(function (i) { if (self.G[i][1] === s && self.score(i) > self.score(b)) b = i; }); w[s] = b; }); return w; }
  best() {
    var w = this.bestSet(), before = this.total(this.worn), t = this.total(w), self = this;
    if (t[0] + t[1] <= before[0] + before[1]) { this.snd('ui_tap', 0.4, 0.7); this.say('You already wear the best you own.'); return; }
    this.SLOTS.forEach(function (s, n) { if (self.worn[s] !== w[s]) { self.popAt[s] = self.clock + n * 110; self.rips.push({ s: s, at: self.clock + 180 + n * 110 }); } }); this.rips = this.rips.slice(-4); this.worn = w; this.changed(before); this.slot = '';
    this.snd('unlock', 0.5); this.snd('glory', 0.45, 1, 0.15);
  }
  buy(k) {
    var i = this.stock[k], g = this.G[i], cost = this.K.price[g[2]];
    if (this.justBought === i) { this.wear(i); this.justBought = -1; this.say('You wear the ' + g[0] + ' now. See it hang in the grotto.'); return; }
    if (this.sold[i]) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (this.wallet < cost) { this.snd('ui_tap', 0.45, 0.6); this.say(this.fmt(cost - this.wallet) + ' Beli short for the ' + g[0] + '.'); return; }
    this.wallet -= cost; this.walAt = this.clock; this.sold[i] = 1; this.owned.push(i); this.popAt['k' + k] = this.clock;
    if (this.score(i) > this.score(this.worn[g[1]])) this.justBought = i;
    this.numList.push({ x: 1010, y: 300, text: '-' + this.fmt(cost), at: this.clock }); if (this.numList.length > 4) this.numList.shift();
    this.snd('coins', 0.5); this.snd(g[2] === 'Legendary' || g[2] === 'Mythical' ? 'reveal_legend' : g[2] === 'Epic' ? 'reveal_epic' : 'reveal_rare', 0.45, 1, 0.1);
  }
  restock() {
    var cost = this.restockCost();
    if (this.waitLeft > 0) { this.snd('ui_tap', 0.4, 0.6); this.say('He is still unpacking. ' + Math.ceil(this.waitLeft) + ' s.'); return; }
    if (this.wallet < cost) { this.snd('ui_tap', 0.45, 0.6); this.say('New wares right now cost ' + this.fmt(cost) + ' Beli.'); return; }
    this.wallet -= cost; this.walAt = this.clock; this.fill(); this.left = this.K.every; this.waitLeft = this.K.restockWait; for (var k = 0; k < 6; k++) this.popAt['k' + k] = this.clock + k * 70; this.snd('coins', 0.4); this.snd('unlock', 0.45, 1, 0.1);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; var c = this.clock;
    this.left -= dt; this.waitLeft = Math.max(0, this.waitLeft - dt);
    if (this.left <= 0) { this.left = this.K.every; this.fill(); for (var k = 0; k < 6; k++) this.popAt['k' + k] = c + k * 70; this.snd('unlock', 0.35); }      // the free restock
    this.shown += (this.wallet - this.shown) * Math.min(1, dt * 8); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    this.numList = this.numList.filter(function (n) { return c - n.at < 1200; });
    this.rips = this.rips.filter(function (r) { return c - r.at < 1300; });
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: c });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, G = this.G, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); }, sheet = 'background-image:url(' + this.A.icons + ')';
    var pc = function (v, w) { return v ? '+' + v + '% ' + w : ''; }, icon = function (slot, s) { return sheet + ';background-position:' + (-self.SLOTS.indexOf(slot) * s) + 'px 0'; };
    var drop = function (key) { var a = self.popAt[key]; if (!a) return 0; var k = (c - a) / 420; return k < 0 ? 1 : k >= 1 ? 0 : Math.pow(1 - k, 3); };      // 1 at the moment a piece arrives, 0 once it has settled
    var tot = this.total(this.worn), bs = this.total(this.bestSet()), canBest = bs[0] + bs[1] > tot[0] + tot[1], tk = cl(1 - (c - this.totAt) / 500), dk = cl(1 - (c - this.totAt) / 2600), d = this.delta, bgk = cl((c - this.bgAt) / 450);
    var worn = [], beams = [], motes = [];
    this.SLOTS.forEach(function (s, n) { var i = self.worn[s], g = i >= 0 ? G[i] : null, col = g ? self.RAR[g[2]] : '#9FD8E6', x = self.X[s], sel = self.slot === s, dp = drop(s), bob = 7 * Math.sin(t * 1.25 + n * 1.6), ups = 0, any = 0;
      self.owned.forEach(function (o) { if (G[o][1] === s) { any++; if (self.score(o) > self.score(i)) ups++; } });
      beams.push({ beam: 'left:' + x + 'px;background:linear-gradient(180deg,' + col + '00,' + col + (g ? '66' : '2A') + ' 35%,' + col + (g ? '30' : '14') + ' 100%);opacity:' + (0.75 + 0.2 * Math.sin(t * 1.7 + n) + 0.5 * dp).toFixed(2), pool: 'left:' + x + 'px;background:radial-gradient(ellipse,' + col + (g ? 'AA' : '44') + ',' + col + '00 70%);opacity:' + (0.7 + 0.25 * Math.sin(t * 2.1 + n * 2) + 0.6 * dp).toFixed(2) });
      for (var q = 0; q < 3; q++) { var ph = (t * (0.10 + 0.03 * q) + n * 0.37 + q * 0.33) % 1; motes.push({ style: 'left:' + (x + 34 * Math.sin(ph * 9 + q * 2 + n)).toFixed(1) + 'px;top:' + (452 - ph * 380).toFixed(1) + 'px;width:4px;height:4px;background:' + col + ';box-shadow:0 0 8px ' + col + ';opacity:' + (Math.sin(ph * 3.1416) * (g ? 0.9 : 0.4)).toFixed(2) }); }
      worn.push({ tap: self.onSlot[s], style: 'left:' + x + 'px;transform:translateY(' + (bob - 70 * dp - (sel ? 8 : 0)).toFixed(1) + 'px) scale(' + (1 + (sel ? 0.07 : 0)).toFixed(2) + ')' + (dp > 0 ? ';filter:brightness(' + (1 + 1.6 * dp).toFixed(2) + ')' : ''),
        slot: s.toUpperCase(), slotStyle: 'color:' + (sel ? '#FFC440' : '#E6F6FA'), icon: icon(s, 150) + (g ? ';filter:drop-shadow(0 0 16px ' + col + 'AA) drop-shadow(0 14px 10px rgba(0,0,0,.55))' : ';filter:brightness(0) invert(.85) opacity(.16)'),
        name: g ? g[0] : 'NOTHING YET', nameStyle: 'color:' + (g ? col : '#9FB0C8'), dmg: g ? pc(g[4], 'DMG') : '', hp: g ? pc(g[5], 'HP') : '',
        hint: !g && any ? 'TAP TO CHOOSE ONE' : ups ? '▲ BETTER ON YOUR RACK' : '', hintStyle: ups || (!g && any) ? 'background:rgba(40,26,4,.92);color:#FFE7A0;border:1.5px solid rgba(255,196,64,' + (0.55 + 0.4 * Math.sin(t * 5 + n)).toFixed(2) + ')' : none }); });
    var rips = this.rips.map(function (r) { var k = (c - r.at) / 1100, x = self.X[r.s], i = self.worn[r.s], col = i >= 0 ? self.RAR[G[i][2]] : '#9FD8E6'; if (k < 0 || k > 1) return { style: none }; var w = 60 + 260 * k, h = 16 + 62 * k; return { style: 'left:' + (x - w / 2).toFixed(1) + 'px;top:' + (476 - h / 2).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;border:2.5px solid ' + col + ';box-shadow:0 0 14px ' + col + ';opacity:' + (1 - k).toFixed(2) }; });
    var S = this.slot, rack = [];
    if (S) { var list = this.owned.filter(function (i) { return G[i][1] === S && self.worn[S] !== i; }); list.sort(function (a, b) { return self.score(b) - self.score(a); });
      rack = list.slice(0, 4).map(function (i, n) { var g = G[i], col = self.RAR[g[2]], a = self.against(i), sum = a[0] + a[1];
        return { tap: self.onPiece[i], style: 'left:' + (390 + n * 176) + 'px;transform:translateY(' + (4 * Math.sin(t * 1.6 + n * 1.3)).toFixed(1) + 'px)', glow: 'background:radial-gradient(circle,' + col + '77,rgba(0,0,0,0) 70%)', icon: icon(g[1], 76) + ';filter:drop-shadow(0 6px 6px rgba(0,0,0,.6))', name: g[0], nameStyle: 'color:' + col, dmg: pc(g[4], 'DMG'), hp: pc(g[5], 'HP'),
          cmp: sum > 0 ? '▲ ' + (a[0] > 0 ? '+' + a[0] + '% damage ' : a[0] < 0 ? a[0] + '% damage ' : '') + (a[1] > 0 ? '+' + a[1] + '% HP' : a[1] < 0 ? a[1] + '% HP' : '') : sum < 0 ? '▼ weaker than what you wear' : 'no better, no worse', cmpStyle: 'color:' + (sum > 0 ? '#7BF0A4' : sum < 0 ? '#FF9A8A' : '#C9D6EC') }; }); }
    var shopBg = this.tab === 'shop', L = Math.min(this.look, this.stock.length - 1), li = this.stock[L], lg = G[li], la = this.against(li), lsold = this.sold[li], ljb = this.justBought === li, lcost = K.price[lg[2]], lcan = this.wallet >= lcost;
    var stock = this.stock.map(function (i, k) { var g = G[i], col = self.RAR[g[2]], sold = self.sold[i] && self.justBought !== i, p = self.SHELF[k], on = L === k, dp = drop('k' + k), sway = k < 3 ? 1.5 * Math.sin(t * 1.1 + k * 2) : 0;
      return { tap: self.onStock[k], style: 'left:' + p[0] + 'px;top:' + p[1] + 'px;transform:translateY(' + (-22 * dp - (on ? 6 : 0)).toFixed(1) + 'px) rotate(' + sway.toFixed(2) + 'deg) scale(' + (on ? 1.08 : 1) + ');transform-origin:50% 0' + (sold ? ';opacity:.4' : '') + (dp > 0 ? ';filter:brightness(' + (1 + 1.2 * dp).toFixed(2) + ')' : ''),
        glow: 'background:radial-gradient(circle,' + col + (on ? 'CC' : '77') + ',rgba(0,0,0,0) 70%)' + (g[2] === 'Legendary' || g[2] === 'Mythical' ? ';transform:scale(' + (1.05 + 0.08 * Math.sin(t * 3)).toFixed(3) + ')' : ''), icon: icon(g[1], 130) + ';filter:drop-shadow(0 10px 8px rgba(0,0,0,.6))',
        tagStyle: 'border-left-color:' + col + (on ? ';box-shadow:0 6px 12px rgba(0,0,0,.55),0 0 0 2.5px #FFC440' : ''), name: g[0], price: sold ? 'SOLD' : self.fmt(K.price[g[2]]) }; });
    var m = Math.floor(Math.max(0, this.left) / 60), s2 = Math.floor(Math.max(0, this.left) % 60), time = m + ':' + (s2 < 10 ? '0' : '') + s2, rc = this.restockCost(), on = 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2px solid #FFC440', off = 'background:rgba(8,12,26,.85);color:#C9D6EC;border:1.5px solid rgba(160,185,230,.45)';
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08', plain = 'background:rgba(10,14,30,.9);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)';
    var line = lsold && !ljb ? 'It is yours. It waits on your rack in the grotto.' : !la[2] ? 'You wear nothing there. All of this is gain.' : la[0] + la[1] > 0 ? (la[0] > 0 ? la[0] + '% more damage' : '') + (la[0] > 0 && la[1] > 0 ? ' and ' : '') + (la[1] > 0 ? la[1] + '% more HP' : '') + (la[0] < 0 ? ', ' + (-la[0]) + '% less damage' : '') + (la[1] < 0 ? ', ' + (-la[1]) + '% less HP' : '') + ' than your ' + la[2] + '.' : la[0] + la[1] < 0 ? 'Weaker than your ' + la[2] + '. Leave it for someone greener.' : 'No better and no worse than your ' + la[2] + '.';
    return {
      tabs: this.tabs, worn: worn, beams: beams, motes: motes, rips: rips, rack: rack, stock: stock, showLoad: this.tab === 'load', showShop: shopBg,
      bgA: 'background-image:url(' + (shopBg ? this.A.cave : this.A.outfitter) + ')', bgB: 'background-image:url(' + (shopBg ? this.A.outfitter : this.A.cave) + ');opacity:' + (this.bgAt < 0 ? 1 : bgk).toFixed(2),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * cl(1 - Math.abs(c - this.walAt - 150) / 300)).toFixed(3) + ')',
      tabA: this.onTabA, tabB: this.onTabB, tabAStyle: shopBg ? off : on, tabBStyle: shopBg ? on : off, shopTabSub: 'new wares in ' + time,
      totDmg: '+' + tot[0] + '% DAMAGE', totHp: '+' + tot[1] + '% HP', totStyle: 'transform:scale(' + (1 + 0.18 * tk).toFixed(3) + ')',
      deltaText: (d[0] ? (d[0] > 0 ? '+' : '') + d[0] + '% damage  ' : '') + (d[1] ? (d[1] > 0 ? '+' : '') + d[1] + '% HP' : ''), deltaStyle: 'color:' + (d[0] + d[1] >= 0 ? '#7BF0A4' : '#FF9A8A') + ';opacity:' + cl(dk * 3).toFixed(2),
      rackShade: S ? '' : 'opacity:.55', rackHead: '', rackTitle: S ? 'YOUR ' + this.MANY[S] : 'TAP A PIECE', rackSub: S ? (rack.length ? 'Tap one and it takes the place in the light.' : 'Nothing else for this place. The outfitter sells some. Bosses and dungeons drop better.') : 'and see what else you own for it.',
      bestTap: this.onBest, bestText: canBest ? 'PUT ON THE BEST' : 'YOU WEAR THE BEST', bestStyle: canBest ? gold + ',0 0 ' + (12 + 6 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,180,40,.6)' : 'background:rgba(123,240,164,.12);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.55)',
      offTap: this.onOff, offText: S && this.worn[S] >= 0 ? 'TAKE THE ' + S.toUpperCase() + ' OFF' : '', offStyle: S && this.worn[S] >= 0 ? '' : none,
      fStyle: 'border-left-color:' + this.RAR[lg[2]], fName: lg[0].toUpperCase(), fRar: lg[2].toUpperCase() + '  ·  ' + lg[1].toUpperCase(), fRarStyle: 'color:#7A4A08', fDmg: pc(lg[4], 'DMG'), fHp: pc(lg[5], 'HP'), fLine: line,
      fTap: this.onDeal, fBtn: ljb ? 'PUT IT ON' : lsold ? 'SOLD' : lcan ? 'BUY  ·  ' + this.fmt(lcost) : this.fmt(lcost - this.wallet) + ' BELI SHORT', fBtnStyle: ljb ? 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:2.5px solid #0B2A10;box-shadow:0 4px 0 #1E6A2A' : lsold ? plain : lcan ? gold : plain + ';font-size:15px',
      stockIn: time, gateText: 'Six pieces at a time. ' + K.gate + ' is the best he gets here. ' + K.gateNext + '.', restockTap: this.onRestock, restockText: this.waitLeft > 0 ? 'UNPACKING  ' + Math.ceil(this.waitLeft) + ' S' : 'NEW WARES NOW', restockSub: this.fmt(rc) + ' Beli',
      restockStyle: this.waitLeft <= 0 && this.wallet >= rc ? gold : plain,
      nums: this.numList.map(function (n) { var kk = (c - n.at) / 1200; return { text: n.text, style: 'left:' + n.x + 'px;top:' + (n.y - 30 * kk).toFixed(1) + 'px;font-size:34px;color:#FF9A8A;opacity:' + cl((1 - kk) / 0.3).toFixed(2) }; }),
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
