class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's rankings (docs/game/11-shop-live.md 11.9): three of them, the best fifty on each, counted again every 180 s. shown: lines on the bulletin
    this.K = { places: 50, recount: 180, arcs: 18, shown: 14 };
    // a ranking: [the board's name, what is under it, the bulletin's heading, the unit, one demo press adds, the button, its small print, which real player is 1st/2nd/3rd, their numbers, the tab]
    this.BOARD = [['MOST WANTED', 'The fifty highest bounties on the sea.', 'Bounties, places 4 to 50', 'Bounty', 1.5e6, 'WIN A FIGHT', 'Demo: +1.5M bounty a press', [0, 1, 2], [4.85e9, 3.66e9, 2.96e9], 'Bounty'],
      ['FARTHEST SAILED', 'The fifty who have sailed farthest.', 'Arcs cleared, places 4 to 50', 'arc', 1, 'CLEAR AN ARC', 'Demo: +1 arc a press', [1, 0, 2], [18, 17, 17], 'Arcs'],
      ['MOST REBORN', 'The fifty who began again most often.', 'Rebirths, places 4 to 50', 'rebirth', 1, 'REBIRTH', 'Demo: +1 rebirth a press', [2, 1, 0], [14, 12, 11], 'Rebirths']];
    this.REAL = ['ApplePicker', 'SterkVin', 'partialvenus'];      // the three real players the owner named; their busts are on the sheet in this order
    // down to this place: the title, how the clerk writes it, the heading its group gets on the bulletin
    this.TIER = [[1, 'PIRATE KING', 'Pirate King', ''], [3, 'EMPEROR', 'Emperor', ''], [10, 'WARLORD', 'Warlord', 'THE SEVEN WARLORDS'], [25, 'SUPERNOVA', 'Supernova', 'THE SUPERNOVAS'], [50, 'ROOKIE', 'Rookie', 'THE ROOKIES']];
    // where a poster hangs: [its centre x, its centre y, size against the 292 x 412 design, tilt]. The fourth is yours
    this.HANG = [[416, 336, 0.96, -0.6], [161, 385, 0.80, -2.6], [671, 391, 0.80, 2.3], [880, 446, 0.56, -4]];
    // 46 made-up names for everyone else: nobody real is on the bulletin
    var A1 = ['Salty', 'Iron', 'Crimson', 'Black', 'Storm', 'Lucky', 'Mad', 'Silent', 'Golden', 'Rusty', 'Wild', 'Grim', 'Jolly', 'Stone', 'Swift', 'Old'], B1 = ['Gull', 'Kestrel', 'Marlin', 'Anchor', 'Tide', 'Barnacle', 'Cutlass', 'Compass', 'Reef', 'Squall', 'Harpoon', 'Lantern', 'Kraken', 'Sparrow', 'Mast', 'Keel'], names = [], seed = 77;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (names.length < 46) { var nm = A1[Math.floor(rnd() * 16)] + B1[Math.floor(rnd() * 16)] + (rnd() < 0.3 ? String(Math.floor(rnd() * 90) + 10) : ''); if (names.indexOf(nm) < 0) names.push(nm); }
    var make = function (f, off) { var o = []; for (var r = 4; r <= 49; r++) o.push([names[((r - 4) * 7 + off) % 46], f(r)]); o.sort(function (a, b) { return b[1] - a[1]; }); return o; };      // 7 and 46 share no factor, so every name is used once
    var bounty = function (r) { return r === 11 ? Math.round(4.8e9 * Math.pow(0.8, 9)) - 3.5e6 : Math.round(4.8e9 * Math.pow(0.8, r - 1)); };
    this.others = [make(bounty, 3), make(function (r) { return Math.max(1, 16 - Math.floor((r - 4) / 3)); }, 17), make(function (r) { return Math.max(0, 10 - Math.floor((r - 4) / 4)); }, 31)];
    this.mine = [bounty(11) - 2.1e6, 12, 3];      // the demo player: 2.1M Bounty behind place 11, and 5.6M behind place 10 (the last Warlord)
    this.b = 0; this.scroll = -1; this.left = 123; this.passAt = -9999; this.passName = ''; this.promoAt = -9999; this.promo = ''; this.sel = -1; this.meAt = -9999; this.boardAt = 0; this.flash = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onBoard = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); if (self.b === i) return; self.b = i; self.sel = -1; self.scroll = -1; self.flash = null; self.boardAt = self.clock; self.snd('unlock', 0.4, 1 + 0.08 * i); }; });
    this.onPoster = [0, 1, 2, 3].map(function (i) { return function (e) { self.grab(e); self.sel = i === 3 || self.sel === i ? -1 : i; self.flash = null; self.snd('ui_tap', 0.35, 1.1); }; });
    this.onUp = function (e) { self.grab(e); self.move(-5); }; this.onDown = function (e) { self.grab(e); self.move(5); };
    this.onBack = function (e) { self.grab(e); self.scroll = -1; self.snd('ui_tap', 0.3); };
    this.onDemo = function (e) { self.grab(e); self.earn(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  short(v, b) { if (b) return String(v); return v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US'); }
  tier(rank) { for (var i = 0; i < this.TIER.length; i++) if (rank <= this.TIER[i][0]) return i; return this.TIER.length - 1; }
  // the ranking as it stands: the three real players, then the 46 others and you, best first. A tie goes to whoever was there before you
  list(b) {
    var B = this.BOARD[b], self = this, L = B[7].map(function (ri, i) { return { name: self.REAL[ri], v: B[8][i], real: ri, me: false }; });
    var o = this.others[b].map(function (x) { return { name: x[0], v: x[1], real: -1, me: false }; }), me = { name: 'YOU', v: this.mine[b], real: -1, me: true }, at = o.length;
    for (var i = 0; i < o.length; i++) if (me.v > o[i].v) { at = i; break; }
    o.splice(at, 0, me); return L.concat(o);
  }
  rank(b) { var L = this.list(b); for (var i = 0; i < L.length; i++) if (L[i].me) return i + 1; return L.length; }
  // the bulletin's lines: a heading where a new title begins, then one line a place
  lines(L) { var o = [], self = this; for (var r = 4; r <= L.length; r++) { var t = this.TIER[this.tier(r)]; if (r === 4 || this.tier(r) !== this.tier(r - 1)) o.push({ sep: t[3] }); o.push({ r: r, x: L[r - 1] }); } return o; }
  top(lines) { if (this.scroll >= 0) return Math.max(0, Math.min(lines.length - this.K.shown, this.scroll)); var at = 0; for (var i = 0; i < lines.length; i++) if (lines[i].x && lines[i].x.me) at = i; return Math.max(0, Math.min(lines.length - this.K.shown, at - 7)); }
  move(n) { var ln = this.lines(this.list(this.b)); this.scroll = Math.max(0, Math.min(ln.length - this.K.shown, this.top(ln) + n)); this.snd('ui_tap', 0.3); }
  earn() {   // DEMO: in the game your number only moves by playing
    var b = this.b, B = this.BOARD[b], before = this.rank(b), L0 = this.list(b); this.sel = -1; this.scroll = -1;
    if (before <= 4) { this.snd('ui_tap', 0.4, 0.7); this.flash = { head: 'Not this way.', body: 'The Emperors are next. That takes more than a demo button.', until: this.clock + 5000 }; return; }
    if (b === 1 && this.mine[1] >= this.K.arcs) { this.snd('ui_tap', 0.4, 0.7); this.flash = { head: 'Nothing left.', body: 'This one has cleared every arc there is.', until: this.clock + 5000 }; return; }
    this.mine[b] += B[4]; this.meAt = this.clock; var after = this.rank(b);
    if (after < before) {
      this.passName = L0[before - 2].name; this.passN = before - after; this.passAt = this.clock; this.snd('slam', 0.55, 1, 0.12); this.snd('reveal_epic', 0.45, 1, 0.2);
      if (this.tier(after) !== this.tier(before)) { this.promo = this.TIER[this.tier(after)][1]; this.promoAt = this.clock + 900; this.snd('slam', 0.7, 0.8, 1.0); this.snd('fanfare', 0.5, 1, 1.1); }
    } else { this.snd('coins', 0.4); this.snd('ding', 0.35, 1.1, 0.08); }
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal); this.lastReal = real;
    this.clock += dtm; this.left -= dtm / 1000; if (this.left <= 0) this.left = this.K.recount;
    if (this.flash && this.clock > this.flash.until) this.flash = null;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, b = this.b, B = this.BOARD[b], none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var L = this.list(b), me = this.rank(b), ti = this.tier(me), pk = c - this.passAt, prk = c - this.promoAt, mk = cl(1 - Math.abs(c - this.meAt - 120) / 320), bk = cl((c - this.boardAt) / 500);
    var units = function (n) { return n + ' ' + B[3] + (n === 1 ? '' : 's'); }, brass = 'background:radial-gradient(circle at 35% 30%,#F4DC9A,#C9A14A 55%,#6E5216)', red = 'background:radial-gradient(circle at 35% 30%,#FF9C8A,#B3261E 55%,#5A0F0A)';
    var faces = 'background-image:url(' + this.A.faces + ')', paper = 'background-image:url(' + this.A.paper + ')';
    // the four posters
    var posters = this.HANG.map(function (h, i) { var mine = i === 3, p = mine ? L[me - 1] : L[i], place = mine ? me : i + 1, tr = self.TIER[self.tier(place)], on = self.sel === i, nameS = mine ? 'YOU' : p.name.toUpperCase();
      var numS = b === 0 ? Math.round(p.v).toLocaleString('en-US') : b === 1 ? p.v + ' OF ' + K.arcs + ' ARCS' : units(p.v).toUpperCase(), pop = mine ? 0.05 * mk : 0, stampOn = mine && self.promo && prk >= 0 && prk < 4200;
      return { tap: self.onPoster[i], box: 'left:' + (h[0] - 146) + 'px;top:' + (h[1] - 206) + 'px;z-index:' + (mine ? 6 : i === 0 ? 3 : 2) + ';transform:rotate(' + (on ? h[3] * 0.3 : h[3] + 0.22 * Math.sin(t * 0.6 + i * 1.7)).toFixed(3) + 'deg) scale(' + (h[2] * (on ? 1.04 : 1) * (1 + pop) * (0.96 + 0.04 * bk)).toFixed(4) + ')',
        paper: paper + (i % 2 ? ';transform:scaleX(-1)' : ''), sky: mine ? 'background:rgba(255,250,235,.22)' : 'background:linear-gradient(180deg,#8FA9AC,#C6C2A4 68%,#B4A782)',
        photo: mine ? 'background-image:url(' + self.A.sketch + ');background-size:142px 142px;left:50px;top:-2px;width:142px;height:142px' : faces + ';background-size:729px 163px;background-position:' + (-p.real * 243) + 'px 0;left:0;top:0;width:243px;height:163px',
        noPhoto: mine ? '' : none, name: nameS, nameStyle: 'font-size:' + Math.min(33, 244 / (nameS.length * 0.8)).toFixed(1) + 'px', markStyle: b === 0 ? '' : none, num: numS, numStyle: 'font-size:' + (b === 0 ? Math.min(27, 205 / (numS.length * 0.6)) : 21).toFixed(1) + 'px;letter-spacing:.3px',
        rankTitle: tr[1], rankNo: 'No. ' + place, pin: mine ? red : brass, seal: place === 1 ? 'background:radial-gradient(circle at 35% 30%,#FFF0B8,#E0AE38 52%,#8A5E0C);border:2px solid #6E4A08;box-shadow:0 3px 5px rgba(0,0,0,.5)' : place <= 3 ? 'background:radial-gradient(circle at 35% 30%,#F2F2EE,#A9ABA6 52%,#5C5E5A);border:2px solid #4A4C48;box-shadow:0 3px 5px rgba(0,0,0,.5);transform:scale(.86)' : place <= 10 ? 'background:radial-gradient(circle at 35% 30%,#F0C8A0,#B4723A 52%,#6A3A14);border:2px solid #5A300E;box-shadow:0 3px 5px rgba(0,0,0,.5);transform:scale(.86)' : none,
        stamp: stampOn ? self.promo : '', stampStyle: stampOn ? 'opacity:' + cl(Math.min(prk / 90, (4200 - prk) / 400)).toFixed(2) + ';transform:rotate(-12deg) scale(' + (1 + 1.6 * cl(1 - prk / 160)).toFixed(3) + ');background:rgba(226,207,163,.55)' : none }; });
    // the bulletin
    var lines = this.lines(L), first = this.top(lines), rows = [], meRow = -1, rivalRow = -1, passRow = -1;
    for (var k = 0; k < K.shown && first + k < lines.length; k++) { var ln = lines[first + k], x = ln.x;
      if (!x) { rows.push({ box: 'top:' + (72 + k * 24) + 'px', rank: '', name: '', val: '', ink: '', nameStyle: none, valStyle: none, lead: none, sep: ln.sep, sepStyle: '' }); continue; }
      var val = this.short(x.v, b), nm = x.me ? 'YOU' : x.name; if (x.me) meRow = k; if (ln.r === me - 1) rivalRow = k; if (pk < 2600 && this.passN === 1 && x.name === this.passName) passRow = k;
      rows.push({ box: 'top:' + (72 + k * 24) + 'px', rank: String(ln.r), name: nm, val: val, ink: '', nameStyle: '', valStyle: '', lead: 'left:' + (30 + nm.length * 7.5 + 7).toFixed(0) + 'px;right:' + (val.length * 7.5 + 7).toFixed(0) + 'px', sep: '', sepStyle: none }); }
    var above = L[me - 2], gap = above.v - this.mine[b], nx = ti > 0 ? this.TIER[ti - 1] : null, up = nx ? me - nx[0] : 0, m = Math.floor(this.left / 60), s = Math.floor(this.left % 60);
    var head = 'Watch this one.', body = b === 0 ? this.short(gap, 0) + ' more and ' + above.name + ' is passed.' : gap === 0 ? 'Level with ' + above.name + '. One more ' + B[3] + ' passes.' : units(gap + 1) + ' more and ' + above.name + ' is passed.';
    if (nx) body += ' ' + up + (up === 1 ? ' place' : ' places') + ' from ' + nx[2] + '.';
    if (this.sel >= 0) { var sp = L[this.sel], d = sp.v - this.mine[b]; head = sp.name; body = (b === 0 ? this.short(d, 0) : units(d)) + ' ahead of the one we are watching. ' + (this.sel === 0 ? 'Nobody is close.' : 'A long way up.'); }
    if (this.flash) { head = this.flash.head; body = this.flash.body; }
    // the thread: from the red pin on your poster to the line you have to pass
    var hg = this.HANG[3], a4 = hg[3] * Math.PI / 180, pinX = hg[0] + 204 * hg[2] * Math.sin(a4), pinY = hg[1] - 204 * hg[2] * Math.cos(a4), thread = none;
    if (rivalRow >= 0) { var tx = 978, ty = 104 + 72 + rivalRow * 24 + 11, dx = tx - pinX, dy = ty - pinY; thread = 'left:' + pinX.toFixed(1) + 'px;top:' + pinY.toFixed(1) + 'px;width:' + Math.sqrt(dx * dx + dy * dy).toFixed(1) + 'px;transform:rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2) + 'deg);z-index:7'; }
    return {
      tabs: this.tabs, posters: posters, rows: rows, wallStyle: 'background-image:url(' + this.A.wall + ')', scrapStyle: 'background-image:url(' + this.A.scrap + ')', sheetStyle: 'background-image:url(' + this.A.sheet + ')',
      title: B[0], under: B[1] + ' Counted again in ' + m + ':' + (s < 10 ? '0' : '') + s + '.', sheetHead: B[2], noteHead: head, noteBody: body,
      tabs3: this.BOARD.map(function (x, i) { var on = b === i; return { tap: self.onBoard[i], name: x[9], style: 'left:' + (974 + i * 86) + 'px;' + (on ? 'background:#E3DCC6;color:#2A1A10;box-shadow:0 -2px 6px rgba(0,0,0,.4)' : 'background:#A89C7E;color:#3A2C1C;top:88px') }; }),
      ringA: meRow >= 0 ? 'top:' + (72 + meRow * 24 - 1) + 'px;transform:rotate(-1.3deg)' : none, ringB: meRow >= 0 ? 'top:' + (72 + meRow * 24 + 1) + 'px;transform:rotate(.8deg);opacity:.7' : none,
      passStyle: passRow >= 0 ? 'top:' + (72 + passRow * 24 - 3) + 'px;opacity:' + cl(Math.min(pk / 80, (2600 - pk) / 300)).toFixed(2) + ';transform:rotate(-5deg) scale(' + (1 + 1.4 * cl(1 - pk / 140)).toFixed(3) + ');background:rgba(233,226,206,.7)' : none,
      upTap: this.onUp, upStyle: first <= 0 ? 'opacity:.3' : '', downTap: this.onDown, downStyle: first >= lines.length - K.shown ? 'opacity:.3' : '', backTap: this.onBack, backStyle: this.scroll < 0 ? 'opacity:.3' : '',
      threadStyle: thread, demoTap: this.onDemo, demoText: B[5], demoSub: B[6]
    };
  }
}
