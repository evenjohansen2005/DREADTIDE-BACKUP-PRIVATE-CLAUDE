class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's rankings (docs/game/11-shop-live.md 11.9): three of them, counted again every 180 s. The game keeps 50 places today;
    // the owner asked for 100. rowH, viewH: one line of the list and the height of the box it scrolls in
    this.K = { places: 100, recount: 180, arcs: 18, rowH: 44, viewH: 524 };
    // a ranking: [the tab, the list's column, the unit, one demo press adds, the button, its small print, which real player is 1st/2nd/3rd, their numbers]
    this.BOARD = [['TOP BOUNTY', 'BOUNTY', 'Bounty', 1.5e6, 'WIN A FIGHT', 'Demo: +1.5M a press', [0, 1, 2], [6.2e9, 5.1e9, 4.4e9]],
      ['ARCS CLEARED', 'ARCS', 'arc', 1, 'CLEAR AN ARC', 'Demo: +1 arc a press', [1, 0, 2], [18, 18, 17]],
      ['REBIRTHS', 'REBIRTHS', 'rebirth', 1, 'REBIRTH', 'Demo: +1 a press', [2, 1, 0], [14, 13, 12]]];
    this.REAL = ['ApplePicker', 'SterkVin', 'partialvenus'];      // the three real players the owner named; their portraits are on the sheet in this order
    this.TIER = [[1, 'PIRATE KING', '#FFC440'], [3, 'EMPEROR', '#FF7A6A'], [10, 'WARLORD', '#C99BFF'], [25, 'SUPERNOVA', '#6FB8FF'], [100, 'ROOKIE', '#A9BBDB']];      // down to this place: the title, its colour
    this.HANG = [[394, 277, 0.84, -0.5], [150, 304, 0.66, -4], [638, 304, 0.66, 4]];      // where the three posters hang: centre x, centre y, size against the 292 x 412 design, tilt
    // 96 made-up names for everyone else: only the top three are real
    var A1 = ['Salty', 'Iron', 'Crimson', 'Black', 'Storm', 'Lucky', 'Mad', 'Silent', 'Golden', 'Rusty', 'Wild', 'Grim', 'Jolly', 'Stone', 'Swift', 'Old'], B1 = ['Gull', 'Kestrel', 'Marlin', 'Anchor', 'Tide', 'Barnacle', 'Cutlass', 'Compass', 'Reef', 'Squall', 'Harpoon', 'Lantern', 'Kraken', 'Sparrow', 'Mast', 'Keel'], names = [], seed = 77;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (names.length < 96) { var nm = A1[Math.floor(rnd() * 16)] + B1[Math.floor(rnd() * 16)] + (rnd() < 0.25 ? String(Math.floor(rnd() * 90) + 10) : ''); if (names.indexOf(nm) < 0) names.push(nm); }
    var make = function (f, off) { var o = []; for (var r = 4; r <= 99; r++) o.push([names[((r - 4) * 7 + off) % 96], f(r)]); o.sort(function (a, b) { return b[1] - a[1]; }); return o; };      // 7 and 96 share no factor, so every name is used once
    var bounty = function (r) { return r === 11 ? Math.round(4.8e9 * Math.pow(0.93, 9)) - 3.5e6 : Math.round(4.8e9 * Math.pow(0.93, r - 1)); };
    this.others = [make(bounty, 3), make(function (r) { return Math.max(1, 17 - Math.floor((r - 4) / 6)); }, 17), make(function (r) { return Math.max(0, 11 - Math.floor((r - 4) / 9)); }, 31)];
    this.mine = [bounty(11) - 2.1e6, 12, 3];      // the demo player: 2.1M Bounty behind place 11, and 5.6M behind place 10 (the last Warlord)
    this.b = 0; this.pos = {}; this.settle(); this.lbTop = 0; this.goal = null; this.goAt = 900; this.lbEl = null; this.left = 123; this.passAt = -9999; this.passName = ''; this.passN = 0; this.promoAt = -9999; this.meAt = -9999; this.flash = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onBoard = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); if (self.b === i) return; self.b = i; self.flash = null; self.settle(); self.jump(0); self.goal = null; self.goAt = self.clock + 500; self.snd('unlock', 0.4, 1 + 0.08 * i); }; });
    this.onPoster = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); self.goal = 0; self.goAt = -1; self.snd('ui_tap', 0.35, 1.1); }; });
    this.onYou = function (e) { self.grab(e); self.goal = self.goalFor(self.rank(self.b)); self.goAt = -1; self.snd('ui_tap', 0.35); };
    this.onMap = function (e) { self.grab(e); var box = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : null; if (!box) return; self.goal = self.goalFor(1 + Math.floor(Math.max(0, Math.min(0.999, (e.clientY - box.top) / box.height)) * self.K.places)); self.goAt = -1; };
    this.onDemo = function (e) { self.grab(e); self.earn(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  settle() { var L = this.list(this.b), self = this; this.pos = {}; L.forEach(function (x, i) { self.pos[x.name] = i + 1; }); }      // everyone straight to their line (a new ranking is shown)
  short(v, b) { if (b) return String(v); return v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US'); }
  tier(rank) { for (var i = 0; i < this.TIER.length; i++) if (rank <= this.TIER[i][0]) return i; return this.TIER.length - 1; }
  // the ranking as it stands: the three real players, then the 96 others and you, best first. A tie goes to whoever was there before you
  list(b) {
    var B = this.BOARD[b], self = this, L = B[6].map(function (ri, i) { return { name: self.REAL[ri], v: B[7][i], real: ri, me: false }; });
    var o = this.others[b].map(function (x) { return { name: x[0], v: x[1], real: -1, me: false }; }), me = { name: 'YOU', v: this.mine[b], real: -1, me: true }, at = o.length;
    for (var i = 0; i < o.length; i++) if (me.v > o[i].v) { at = i; break; }
    o.splice(at, 0, me); return L.concat(o);
  }
  rank(b) { var L = this.list(b); for (var i = 0; i < L.length; i++) if (L[i].me) return i + 1; return L.length; }
  // the list is a real scrolling box: these find it, move it, and say where a place sits in it
  box() { if (typeof document === 'undefined') return null; if (!this.lbEl || !this.lbEl.isConnected) { this.lbEl = document.getElementById('lb'); var self = this; if (this.lbEl) ['wheel', 'pointerdown', 'touchstart'].forEach(function (n) { self.lbEl.addEventListener(n, function () { self.goal = null; self.goAt = -1; }, { passive: true }); }); } return this.lbEl; }
  jump(y) { this.lbTop = y; var el = this.box(); if (el) el.scrollTop = y; }
  goalFor(r) { var K = this.K; return Math.max(0, Math.min(K.places * K.rowH - K.viewH, (r - 1) * K.rowH - (K.viewH - K.rowH) / 2)); }
  earn() {   // DEMO: in the game your number only moves by playing
    var b = this.b, B = this.BOARD[b], before = this.rank(b), L0 = this.list(b); this.goAt = -1;
    if (before <= 4) { this.snd('ui_tap', 0.4, 0.7); this.flash = { text: 'The Emperors are next. That takes more than a demo button.', until: this.clock + 4500 }; this.goal = this.goalFor(before); return; }
    if (b === 1 && this.mine[1] >= this.K.arcs) { this.snd('ui_tap', 0.4, 0.7); this.flash = { text: 'You have cleared every arc there is.', until: this.clock + 4500 }; this.goal = this.goalFor(before); return; }
    this.mine[b] += B[3]; this.meAt = this.clock; var after = this.rank(b); this.goal = this.goalFor(after);
    if (after < before) {
      this.passName = L0[before - 2].name; this.passN = before - after; this.passAt = this.clock; this.snd('slam', 0.5, 1, 0.12); this.snd('reveal_epic', 0.45, 1, 0.2);
      if (this.tier(after) !== this.tier(before)) { this.promoAt = this.clock + 500; this.snd('fanfare', 0.5, 1, 0.6); this.snd('glory', 0.45, 1, 0.7); }
    } else { this.snd('coins', 0.4); this.snd('ding', 0.35, 1.1, 0.08); }
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000, self = this; this.lastReal = real;
    this.clock += dtm; this.left -= dt; if (this.left <= 0) this.left = this.K.recount;
    if (this.goAt >= 0 && this.clock >= this.goAt) { this.goAt = -1; this.goal = this.goalFor(this.rank(this.b)); }      // it opens at the top, then runs down to your line
    var el = this.box(); if (el) this.lbTop = el.scrollTop;
    if (this.goal !== null) { var nx = this.lbTop + (this.goal - this.lbTop) * Math.min(1, dt * 5); if (Math.abs(this.goal - nx) < 1) { nx = this.goal; this.goal = null; } this.lbTop = nx; if (el) el.scrollTop = nx; }
    this.list(this.b).forEach(function (x, i) { var p = self.pos[x.name]; if (p === undefined) p = i + 1; p += (i + 1 - p) * Math.min(1, dt * 6); if (Math.abs(i + 1 - p) < 0.002) p = i + 1; self.pos[x.name] = p; });      // a line slides to its new place
    if (this.flash && this.clock > this.flash.until) this.flash = null;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, b = this.b, B = this.BOARD[b], none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var L = this.list(b), me = this.rank(b), ti = this.tier(me), pk = c - this.passAt, prk = cl(1 - (c - this.promoAt) / 1400) * (c >= this.promoAt ? 1 : 0), mk = cl(1 - Math.abs(c - this.meAt - 120) / 320), top = this.lbTop;
    var units = function (n) { return n + ' ' + B[2] + (n === 1 ? '' : 's'); }, faces = 'background-image:url(' + this.A.faces + ')', paper = 'background-image:url(' + this.A.paper + ')';
    var full = function (v) { return b === 0 ? Math.round(v).toLocaleString('en-US') : b === 1 ? v + ' OF ' + K.arcs + ' ARCS' : units(v).toUpperCase(); };
    var posters = this.HANG.map(function (h, i) { var p = L[i], tr = self.TIER[self.tier(i + 1)], nameS = p.name.toUpperCase(), numS = full(p.v);
      return { tap: self.onPoster[i], box: 'left:' + (h[0] - 146) + 'px;top:' + (h[1] - 206) + 'px;z-index:' + (i === 0 ? 3 : 2) + ';transform:rotate(' + (h[3] + 0.3 * Math.sin(t * 0.6 + i * 1.7)).toFixed(3) + 'deg) scale(' + h[2] + ')',
        paper: paper + (i % 2 ? ';transform:scaleX(-1)' : ''), photo: faces + ';background-position:' + (-p.real * 243) + 'px 0', name: nameS, nameStyle: 'font-size:' + Math.min(33, 244 / (nameS.length * 0.8)).toFixed(1) + 'px',
        markStyle: b === 0 ? '' : none, num: numS, numStyle: 'font-size:' + (b === 0 ? Math.min(27, 205 / (numS.length * 0.6)) : 21).toFixed(1) + 'px;letter-spacing:.3px', rankTitle: tr[1], rankNo: 'No. ' + (i + 1),
        seal: i === 0 ? 'background:radial-gradient(circle at 35% 30%,#FFF0B8,#E0AE38 52%,#8A5E0C);border:2px solid #6E4A08;box-shadow:0 3px 5px rgba(0,0,0,.5)' : 'background:radial-gradient(circle at 35% 30%,#F2F2EE,#A9ABA6 52%,#5C5E5A);border:2px solid #4A4C48;box-shadow:0 3px 5px rgba(0,0,0,.5);transform:scale(.86)' }; });
    // the lines of the list that are in sight (plus a few either side)
    var rows = [], lo = top / K.rowH - 2, hi = (top + K.viewH) / K.rowH + 2;
    L.forEach(function (x, i) { var r = i + 1, p = self.pos[x.name] === undefined ? r : self.pos[x.name]; if (p < lo || p > hi + 1) return;
      var tr = self.TIER[self.tier(r)], real = x.real >= 0, nx = real ? 112 : 72, passed = pk < 2600 && self.passN === 1 && x.name === self.passName;
      rows.push({ box: 'top:' + ((p - 1) * K.rowH + 2).toFixed(1) + 'px;' + (x.me ? 'background:linear-gradient(180deg,#FFE27A,#F0B02A 60%,#C98510);border:2px solid #2A1406;box-shadow:0 0 ' + (14 + 12 * mk).toFixed(0) + 'px rgba(255,196,64,.7);z-index:2' : r <= 3 ? 'background:linear-gradient(90deg,' + tr[2] + '2E,' + tr[2] + '0C);border:1px solid ' + tr[2] + '66' : 'background:rgba(255,255,255,' + (r % 2 ? '.045' : '.02') + ')'),
        rank: String(r), rankStyle: 'color:' + (x.me ? '#2A1406' : tr[2]), thumb: real ? faces + ';background-size:196.8px 44px;background-position:' + (-(x.real * 65.6 + 16.8)).toFixed(1) + 'px -2px;border:1.5px solid ' + tr[2] + ';background-color:#8FA9AC' : none,
        name: x.me ? 'YOU' : x.name, nameStyle: 'left:' + nx + 'px;color:' + (x.me ? '#2A1406' : '#fff'), tier: tr[1], tierStyle: 'left:' + nx + 'px;color:' + (x.me ? '#4A2A06' : tr[2]), val: self.short(x.v, b), valStyle: 'color:' + (x.me ? '#2A1406' : '#FFE7A0'),
        passed: passed ? 'opacity:' + cl(Math.min(pk / 90, (2600 - pk) / 400)).toFixed(2) + ';transform:rotate(-4deg) scale(' + (1 + 1.2 * cl(1 - pk / 150)).toFixed(3) + ')' : none }); });
    // you
    var above = me > 1 ? L[me - 2] : null, below = me < L.length ? L[me] : null, gap = above ? above.v - this.mine[b] : 0, span = above && below ? above.v - below.v : 1;
    var next = !above ? 'Nobody is above you.' : b === 0 ? this.short(gap, 0) + ' more and you pass ' + above.name + '.' : gap === 0 ? 'One more ' + B[2] + ' and you pass ' + above.name + '.' : units(gap + 1) + ' more and you pass ' + above.name + '.';
    var myTop = (me - 1) * K.rowH, hidden = myTop + K.rowH < top + 6 ? -1 : myTop > top + K.viewH - 6 ? 1 : 0, total = K.places * K.rowH, m = Math.floor(this.left / 60), s = Math.floor(this.left % 60);
    var motes = []; for (var j = 0; j < 12; j++) { var ph = (t * (0.05 + 0.012 * (j % 5)) + j * 0.173) % 1; motes.push({ style: 'left:' + (250 + (j * 97 % 290) + 12 * Math.sin(t * 0.8 + j)).toFixed(1) + 'px;top:' + (440 - 380 * ph).toFixed(1) + 'px;width:' + (2 + j % 3) + 'px;height:' + (2 + j % 3) + 'px;opacity:' + (Math.sin(ph * 3.1416) * 0.7).toFixed(2) }); }
    var T = this.TIER, pct = function (r) { return (100 * r / K.places).toFixed(1) + '%'; };
    return {
      tabs: this.tabs, posters: posters, rows: rows, motes: motes, crownStyle: 'transform:translateY(' + (3 * Math.sin(t * 1.6)).toFixed(1) + 'px)',
      tabs3: this.BOARD.map(function (x, i) { var on = b === i; return { tap: self.onBoard[i], name: x[0], style: 'left:' + [232, 368, 522][i] + 'px;' + (on ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 60%,#D98A10);color:#2A1406;border:2px solid #2A1406;box-shadow:0 3px 0 #7A4A08' : 'background:rgba(13,20,44,.9);color:#FFE7A0;border:1.5px solid rgba(255,214,130,.4)') }; }),
      meRank: '#' + me, mePop: 'transform:scale(' + (1 + 0.25 * cl(1 - pk / 600)).toFixed(3) + ')', meBox: prk > 0 ? 'box-shadow:0 0 ' + (22 + 50 * prk).toFixed(0) + 'px ' + T[ti][2] : '', meVal: b === 0 ? this.short(this.mine[0], 0) + ' BOUNTY' : full(this.mine[b]), meShort: this.short(this.mine[b], b),
      meTier: T[ti][1], meTierStyle: 'background:' + T[ti][2] + '2E;color:' + T[ti][2] + ';border:1.5px solid ' + T[ti][2] + ';transform:scale(' + (1 + 0.5 * prk).toFixed(3) + ');transform-origin:0 50%',
      meNext: this.flash ? this.flash.text : next, meBar: 'width:' + (above && below ? cl((this.mine[b] - below.v) / (span || 1)) * 100 : above ? 0 : 100).toFixed(1) + '%',
      demoTap: this.onDemo, demoText: B[4], demoSub: B[5], colName: B[1], listTall: 'height:' + total + 'px', countText: 'Counted again in ' + m + ':' + (s < 10 ? '0' : '') + s,
      youTap: this.onYou, youBar: hidden === 0 ? none : 'top:' + (hidden < 0 ? 40 : 522) + 'px', youBarText: hidden < 0 ? 'YOU are further up  ▲' : 'YOU are further down  ▼',
      mapTap: this.onMap, mapBands: 'background:linear-gradient(180deg,' + T.map(function (x, i) { return x[2] + ' ' + pct(i === 0 ? 0 : T[i - 1][0]) + ',' + x[2] + ' ' + pct(x[0]); }).join(',') + ');opacity:.75',
      mapView: 'top:' + (520 * top / total).toFixed(1) + 'px;height:' + (520 * K.viewH / total).toFixed(1) + 'px', mapYou: 'top:' + (520 * (me - 0.5) / K.places - 2).toFixed(1) + 'px'
    };
  }
}
