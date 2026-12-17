class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // PROPOSED RULES (the game today keeps 50 places, has no week and no prizes): 100 places, a week that ends, a prize per title.
    // week: seconds left in the demo week. far: how many posters each side of the lit one are hung at all. ruleW: the slide-rule's width
    this.K = { places: 100, week: 3 * 86400 + 14 * 3600 + 720, arcs: 18, far: 5.6, ruleW: 1192 };
    // a ranking: [the board's name, the line under it, the unit, one demo press adds, the button, its small print, which real player is 1st/2nd/3rd, their numbers, the tab]
    this.BOARD = [['MOST WANTED', 'The hundred highest bounties on the sea.', 'Bounty', 1.5e6, 'WIN A FIGHT', 'Demo: +1.5M bounty a press', [0, 1, 2], [6.2e9, 5.1e9, 4.4e9], 'Bounty'],
      ['FARTHEST SAILED', 'The hundred who have sailed farthest.', 'arc', 1, 'CLEAR AN ARC', 'Demo: +1 arc a press', [1, 0, 2], [18, 18, 17], 'Arcs cleared'],
      ['MOST REBORN', 'The hundred who began again most often.', 'rebirth', 1, 'REBIRTH', 'Demo: +1 rebirth a press', [2, 1, 0], [14, 13, 12], 'Rebirths']];
    this.REAL = ['ApplePicker', 'SterkVin', 'partialvenus'];      // the three real players the owner named; their portraits are on the sheet in this order
    // down to this place: the title on the poster, how a sentence names the group, the word on the rule, the rule's colour
    this.TIER = [[1, 'PIRATE KING', 'the Pirate King', 'KING', '#E9C46A'], [3, 'EMPEROR', 'the Emperors', 'EMPERORS', '#E58A76'], [10, 'WARLORD', 'the seven Warlords', 'WARLORDS', '#BFA0EE'], [25, 'SUPERNOVA', 'the Supernovas', 'SUPERNOVAS', '#86BBF2'], [50, 'ROOKIE', 'the Rookies', 'ROOKIES', '#A9B8D2'], [100, 'SMALL FRY', 'the small fry', 'SMALL FRY', '#7C8AA8']];
    // 96 made-up names for everyone else: nobody real hangs on the wire but the three
    var A1 = ['Salty', 'Iron', 'Crimson', 'Black', 'Storm', 'Lucky', 'Mad', 'Silent', 'Golden', 'Rusty', 'Wild', 'Grim', 'Jolly', 'Stone', 'Swift', 'Old'], B1 = ['Gull', 'Kestrel', 'Marlin', 'Anchor', 'Tide', 'Barnacle', 'Cutlass', 'Compass', 'Reef', 'Squall', 'Harpoon', 'Lantern', 'Kraken', 'Sparrow', 'Mast', 'Keel'], names = [], seed = 77;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (names.length < 96) { var nm = A1[Math.floor(rnd() * 16)] + B1[Math.floor(rnd() * 16)] + (rnd() < 0.25 ? String(Math.floor(rnd() * 90) + 10) : ''); if (names.indexOf(nm) < 0) names.push(nm); }
    var make = function (f, off) { var o = []; for (var r = 4; r <= 99; r++) o.push([names[((r - 4) * 7 + off) % 96], f(r)]); o.sort(function (a, b) { return b[1] - a[1]; }); return o; };      // 7 and 96 share no factor, so every name is used once
    var bounty = function (r) { return r === 11 ? Math.round(4.8e9 * Math.pow(0.93, 9)) - 3.5e6 : Math.round(4.8e9 * Math.pow(0.93, r - 1)); };
    this.others = [make(bounty, 3), make(function (r) { return Math.max(1, 17 - Math.floor((r - 4) / 6)); }, 17), make(function (r) { return Math.max(0, 11 - Math.floor((r - 4) / 9)); }, 31)];
    this.mine = [bounty(11) - 2.1e6, 12, 3];      // the demo player: 2.1M Bounty behind place 11, and 5.6M behind place 10 (the last Warlord)
    // the lens: how large a poster hangs `u` places from the lit one, and how far along the wire it sits
    this.S = function (u) { return 0.36 + 0.5 * Math.exp(-(u / 1.12) * (u / 1.12)); };
    this.F = [0]; for (var i = 1; i <= 180; i++) this.F.push(this.F[i - 1] + 0.05 * (16 + 292 * this.S((i - 0.5) * 0.05)));
    this.b = 0; this.pos = {}; this.settle(); this.focus = 1; this.focusTo = 1; this.introAt = 1300; this.swing = 0; this.left = this.K.week; this.passAt = -9999; this.passName = ''; this.passN = 0; this.promoAt = -9999; this.promo = ''; this.meAt = -9999; this.flash = null; this.drag = null; this.dragged = false; this.bound = false;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onBoard = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); if (self.b === i) return; self.b = i; self.flash = null; self.settle(); self.focus = 1; self.focusTo = 1; self.introAt = self.clock + 900; self.snd('unlock', 0.4, 1 + 0.08 * i); }; });
    this.onRank = {}; for (var r = 1; r <= this.K.places; r++) this.onRank[r] = (function (q) { return function (e) { self.grab(e); if (self.dragged) { self.dragged = false; return; } self.look(q); }; })(r);
    this.onKing = function (e) { self.grab(e); self.look(1); }; this.onMe = function (e) { self.grab(e); self.look(self.rank(self.b)); };
    this.onRule = function (e) { self.grab(e); var box = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : null; if (!box) return; var f = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)); self.look(Math.floor(1 + 99 * f * f + 0.001)); };
    this.onDemo = function (e) { self.grab(e); self.earn(); };
  }
  // the first touch also wires the wire: drag it or roll the wheel over it
  grab(e) {
    if (!e) return; this.auInit(); if (this.bound || !e.target || !e.target.getRootNode) return;
    var root = e.target.getRootNode(), el = root && root.querySelector ? root.querySelector('#wire') : null, self = this; if (!el) return; this.bound = true;
    el.addEventListener('wheel', function (w) { w.preventDefault(); self.introAt = -1; self.look(self.focusTo + (w.deltaY > 0 ? 1 : -1)); }, { passive: false });
    el.addEventListener('pointerdown', function (p) { self.drag = { x: p.clientX, f: self.focusTo }; self.dragged = false; });
    root.addEventListener('pointermove', function (p) { if (!self.drag) return; var dx = p.clientX - self.drag.x; if (Math.abs(dx) > 7) self.dragged = true; if (self.dragged) { self.introAt = -1; self.focusTo = Math.max(1, Math.min(self.K.places, self.drag.f - dx / 170)); } });
    root.addEventListener('pointerup', function () { if (self.drag && self.dragged) self.focusTo = Math.round(self.focusTo); self.drag = null; });
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  look(r) { r = Math.max(1, Math.min(this.K.places, Math.round(r))); this.introAt = -1; if (r !== this.focusTo) { this.focusTo = r; this.snd('ui_tap', 0.3, 1.15); } }
  settle() { var L = this.list(this.b), self = this; this.pos = {}; L.forEach(function (x, i) { self.pos[x.name] = i + 1; }); }      // everyone straight to their clip (a new ranking is shown)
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
  face(name) { var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 9973; return h % 12; }      // which of the twelve sketches an unknown player gets
  along(d) { var u = Math.min(8.95, Math.abs(d)), i = Math.floor(u / 0.05), f = u / 0.05 - i; return 640 + (d < 0 ? -1 : 1) * (this.F[i] + (this.F[i + 1] - this.F[i]) * f); }      // where on the wire, in pixels
  place(r) { return this.K.ruleW * Math.sqrt((r - 1) / 99); }      // where a place begins on the rule (stretched at the top)
  earn() {   // DEMO: in the game your number only moves by playing
    var b = this.b, B = this.BOARD[b], before = this.rank(b), L0 = this.list(b); this.introAt = -1;
    if (before <= 4) { this.snd('ui_tap', 0.4, 0.7); this.flash = { text: 'The Emperors are next. That takes more than a demo button.', until: this.clock + 4500 }; this.focusTo = before; return; }
    if (b === 1 && this.mine[1] >= this.K.arcs) { this.snd('ui_tap', 0.4, 0.7); this.flash = { text: 'You have cleared every arc there is.', until: this.clock + 4500 }; this.focusTo = before; return; }
    this.mine[b] += B[3]; this.meAt = this.clock; var after = this.rank(b); this.focusTo = after;
    if (after < before) {
      this.passName = L0[before - 2].name; this.passN = before - after; this.passAt = this.clock; this.snd('slam', 0.55, 1, 0.14); this.snd('reveal_epic', 0.45, 1, 0.22);
      if (this.tier(after) !== this.tier(before)) { this.promo = this.TIER[this.tier(after)][1]; this.promoAt = this.clock + 1000; this.snd('slam', 0.7, 0.8, 1.1); this.snd('fanfare', 0.5, 1, 1.2); }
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
    this.clock += dtm; this.left = Math.max(0, this.left - dt);
    var gliding = this.introAt >= 0; if (gliding && this.clock >= this.introAt) { this.focusTo = this.rank(this.b); this.introAt = -2; }      // it opens on the King, then runs down the wire to you
    var before = this.focus; this.focus += (this.focusTo - this.focus) * Math.min(1, dt * (this.introAt === -2 ? 2.6 : 7)); if (Math.abs(this.focusTo - this.focus) < 0.002) { this.focus = this.focusTo; if (this.introAt === -2) this.introAt = -1; }
    var vel = dt > 0 ? (this.focus - before) / dt : 0, want = Math.max(-13, Math.min(13, vel * 1.5)); this.swing += (want - this.swing) * Math.min(1, dt * 7);      // the posters lag behind the wire
    this.list(this.b).forEach(function (x, i) { var p = self.pos[x.name]; if (p === undefined) p = i + 1; p += (i + 1 - p) * Math.min(1, dt * 5.5); if (Math.abs(i + 1 - p) < 0.002) p = i + 1; self.pos[x.name] = p; });
    if (this.flash && this.clock > this.flash.until) this.flash = null;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, b = this.b, B = this.BOARD[b], none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var L = this.list(b), me = this.rank(b), foc = this.focus, pk = c - this.passAt, prk = c - this.promoAt, mk = cl(1 - Math.abs(c - this.meAt - 120) / 320);
    var units = function (n) { return n + ' ' + B[2] + (n === 1 ? '' : 's'); }, brass = 'background:linear-gradient(180deg,#F4DC9A,#C9A14A 55%,#7A5A18);border:1.5px solid #4A340C;box-shadow:0 2px 3px rgba(0,0,0,.5)', red = 'background:linear-gradient(180deg,#FF9C8A,#B3261E 55%,#5A0F0A);border:1.5px solid #3A0806;box-shadow:0 2px 3px rgba(0,0,0,.5)';
    var faces = 'background-image:url(' + this.A.faces + ')', sk = 'background-image:url(' + this.A.sketches + ')', paper = 'background-image:url(' + this.A.paper + ')';
    // what hangs on the wire near the light
    var posters = [];
    L.forEach(function (x, i) { var r = i + 1, p = self.pos[x.name] === undefined ? r : self.pos[x.name], d = p - foc, ad = Math.abs(d); if (ad > K.far) return;
      var s = self.S(ad) * (x.me ? 1 + 0.04 * mk : 1), px = self.along(d), wy = 8 + 50 * Math.sqrt(Math.max(0, 1 - Math.pow((px - 640) / 680, 2))), lit = cl((s - 0.36) / 0.5), tr = self.TIER[self.tier(r)], nameS = x.me ? 'YOU' : x.name.toUpperCase();
      var numS = b === 0 ? Math.round(x.v).toLocaleString('en-US') : b === 1 ? x.v + ' OF ' + K.arcs + ' ARCS' : units(x.v).toUpperCase(), passed = pk < 2600 && self.passN === 1 && x.name === self.passName, promo = x.me && self.promo && prk >= 0 && prk < 4200, st = passed ? pk : prk;
      posters.push({ tap: self.onRank[r], box: 'left:' + (px - 146).toFixed(1) + 'px;top:' + (wy + 6).toFixed(1) + 'px;z-index:' + Math.round(10 + s * 100) + ';transform:rotate(' + (-self.swing * (0.55 + 0.45 * lit) + 0.5 * Math.sin(t * 0.7 + r * 1.3)).toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')',
        paper: paper + (r % 2 ? ';transform:scaleX(-1)' : ''), sky: x.real >= 0 ? 'background:linear-gradient(180deg,#8FA9AC,#C6C2A4 68%,#B4A782)' : 'background:rgba(255,250,235,.22)',
        photo: x.real >= 0 ? faces + ';background-size:729px 163px;background-position:' + (-x.real * 243) + 'px 0;left:0;top:0;width:243px;height:163px' : sk + ';background-size:2640px 220px;background-position:' + (-self.face(x.name) * 220) + 'px 0;left:11px;top:-12px;width:220px;height:220px',
        name: nameS, nameStyle: 'font-size:' + Math.min(33, 244 / (nameS.length * 0.8)).toFixed(1) + 'px', markStyle: b === 0 ? '' : none, num: numS, numStyle: 'font-size:' + (b === 0 ? Math.min(27, 205 / (numS.length * 0.6)) : 21).toFixed(1) + 'px;letter-spacing:.3px',
        rankTitle: tr[1], rankNo: 'No. ' + r, clip: x.me ? red : brass, youStyle: x.me ? '' : none,
        seal: r === 1 ? 'background:radial-gradient(circle at 35% 30%,#FFF0B8,#E0AE38 52%,#8A5E0C);border:2px solid #6E4A08;box-shadow:0 3px 5px rgba(0,0,0,.5)' : r <= 3 ? 'background:radial-gradient(circle at 35% 30%,#F2F2EE,#A9ABA6 52%,#5C5E5A);border:2px solid #4A4C48;box-shadow:0 3px 5px rgba(0,0,0,.5);transform:scale(.86)' : r <= 10 ? 'background:radial-gradient(circle at 35% 30%,#F0C8A0,#B4723A 52%,#6A3A14);border:2px solid #5A300E;box-shadow:0 3px 5px rgba(0,0,0,.5);transform:scale(.86)' : none,
        stamp: passed ? 'PASSED' : promo ? self.promo : '', stampStyle: passed || promo ? 'opacity:' + cl(Math.min(st / 90, ((passed ? 2600 : 4200) - st) / 400)).toFixed(2) + ';transform:rotate(-12deg) scale(' + (1 + 1.6 * cl(1 - st / 160)).toFixed(3) + ');background:rgba(226,207,163,.6)' : none,
        dim: 'background:rgba(5,8,20,' + (0.66 * (1 - lit)).toFixed(3) + ')' }); });
    // the label under the light
    var fr = Math.max(1, Math.min(L.length, Math.round(foc))), fx = L[fr - 1], ftr = this.TIER[this.tier(fr)], above = me > 1 ? L[me - 2] : null, gap = above ? above.v - this.mine[b] : 0, d2 = fx.v - this.mine[b];
    var main = fx.me ? 'You are No. ' + fr + ' of ' + K.places + '.' : fx.name + ' is No. ' + fr + ' of ' + K.places + '.';
    var sub = fx.me ? (above ? (b === 0 ? this.short(gap, 0) + ' more and you pass ' + above.name + '.' : gap === 0 ? 'Level with ' + above.name + '. One more ' + B[2] + ' and you pass.' : units(gap + 1) + ' more and you pass ' + above.name + '.') : 'Nobody is above you.')
      : (b === 0 ? this.short(Math.abs(d2), 0) : units(Math.abs(d2))) + (d2 > 0 || (d2 === 0 && fr < me) ? ' ahead of you.' : ' behind you.');
    sub += ' Weekly prize for ' + ftr[2] + ': sealed.';
    var days = Math.floor(this.left / 86400), hrs = Math.floor((this.left % 86400) / 3600), near = Math.abs(foc - Math.round(foc));
    // the rule
    var W = K.ruleW, mid = function (r) { return (self.place(r) + (r >= K.places ? W : self.place(r + 1))) / 2; };
    var bands = this.TIER.map(function (x, i) { var lo = i === 0 ? 1 : self.TIER[i - 1][0] + 1, x0 = self.place(lo), x1 = x[0] >= K.places ? W : self.place(x[0] + 1), on = self.tier(fr) === i;
      return { box: 'left:' + x0.toFixed(1) + 'px;width:' + (x1 - x0 - 2).toFixed(1) + 'px;border-top:2px solid ' + x[4] + ';background:' + x[4] + (on ? '3A' : '16'), name: x[3], nameStyle: 'color:' + (on ? '#FFF3D6' : x[4]), sealStyle: '' }; });
    var ticks = []; for (var r2 = 1; r2 <= K.places; r2++) ticks.push({ style: 'left:' + this.place(r2).toFixed(1) + 'px;height:' + (r2 === 1 || r2 % 10 === 0 ? 13 : r2 % 5 === 0 ? 9 : 6) + 'px' });
    var marks = [1, 2, 4, 11, 26, 51, 75, 100].map(function (n) { return { n: String(n), style: 'left:' + (n === 100 ? W - 10 : self.place(n) + 8).toFixed(1) + 'px' }; });
    var soft = 'opacity:.4';
    return {
      tabs: this.tabs, posters: posters, bands: bands, ticks: ticks, marks: marks,
      ghost: String(fr), ghostStyle: 'opacity:' + cl(1 - near * 2.4).toFixed(2) + (fr === 1 ? ';-webkit-text-stroke:2px rgba(233,196,106,.55)' : ''),
      title: B[0], under: B[1] + ' The week ends in ' + days + 'd ' + hrs + 'h, and its prizes stay sealed until then.',
      tabs3: this.BOARD.map(function (x, i) { var on = b === i; return { tap: self.onBoard[i], name: x[8], style: 'left:' + [958, 1042, 1166][i] + 'px;' + (on ? 'color:#FFF3D6;border-bottom:2px solid #E9C46A' : 'color:rgba(234,217,176,.5);border-bottom:2px solid rgba(234,217,176,0)') }; }),
      labelMain: main, labelSub: this.flash ? this.flash.text : sub, labelSubStyle: 'color:' + (this.flash ? '#FF9C8A' : 'rgba(234,217,176,.8)'),
      kingTap: this.onKing, kingStyle: this.focusTo === 1 ? soft : '', meTap: this.onMe, meStyle: this.focusTo === me ? soft : '',
      demoTap: this.onDemo, demoText: B[4], demoSub: B[5], ruleTap: this.onRule,
      focusMark: 'left:' + (this.place(Math.floor(foc)) + (this.place(Math.min(K.places, Math.floor(foc) + 1)) - this.place(Math.floor(foc))) * (foc - Math.floor(foc)) + (mid(fr) - this.place(fr))).toFixed(1) + 'px', youMark: 'left:' + mid(me).toFixed(1) + 'px'
    };
  }
}
