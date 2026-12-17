class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's boards (docs/game/11-shop-live.md 11.9): three of them, the best fifty on each, redrawn every 180 s
    this.K = { places: 50, redraw: 180, arcs: 18, season: 1, seasonName: 'Rookie Season', page: 12 };
    // a board: [name, where its alcove is, what its number is called, what the demo button says, how much the demo adds, where "you" start]
    this.BOARD = [['TOP BOUNTY', 437, 'Bounty', 'WIN A FIGHT: +1.5M BOUNTY', 1.5e6], ['ARCS CLEARED', 646, 'arcs', 'CLEAR THE NEXT ARC', 1], ['REBIRTHS', 852, 'rebirths', 'REBIRTH ONCE MORE', 1]];
    this.TIER = [[1, 'PIRATE KING', '#FFC440'], [3, 'EMPEROR', '#FF5A5A'], [10, 'WARLORD', '#C77DFF'], [25, 'SUPERNOVA', '#5AB4FF'], [50, 'ROOKIE', '#A9BBDB']];      // up to this place: the title, its colour
    this.STAND = [[640, 462, 176, 9], [458, 508, 150, 0], [822, 508, 150, 4]];      // the three on the steps: x, the step under their feet, height, which stand-in figure (in the game: the player's own avatar)
    // fifty made-up names: nobody real is on this board
    var A1 = ['Salty', 'Iron', 'Crimson', 'Black', 'Storm', 'Lucky', 'Mad', 'Silent', 'Golden', 'Rusty', 'Wild', 'Grim', 'Jolly', 'Stone', 'Swift', 'Old'], B1 = ['Gull', 'Kestrel', 'Marlin', 'Anchor', 'Tide', 'Barnacle', 'Cutlass', 'Compass', 'Reef', 'Squall', 'Harpoon', 'Lantern', 'Kraken', 'Sparrow', 'Mast', 'Keel'], names = [], seed = 77;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (names.length < 49) { var nm = A1[Math.floor(rnd() * 16)] + B1[Math.floor(rnd() * 16)] + (rnd() < 0.35 ? String(Math.floor(rnd() * 90) + 10) : ''); if (names.indexOf(nm) < 0) names.push(nm); }
    var make = function (f, off) { var o = []; for (var r = 1; r <= 49; r++) o.push([names[(r * 8 + off) % 49], f(r)]); o.sort(function (a, b) { return b[1] - a[1]; }); return o; };      // 8 and 49 share no factor, so every name is used once
    this.others = [make(function (r) { return Math.round(4.8e9 * Math.pow(0.8, r - 1) * (0.94 + 0.12 * rnd())); }, 3), make(function (r) { return Math.max(1, 13 - Math.floor((r - 1) / 4)); }, 17), make(function (r) { return Math.max(0, 9 - Math.floor((r - 1) / 5)); }, 31)];
    this.mine = [this.others[0][16][1] - 2.1e6, 9, 2];      // the demo player: 2.1M Bounty behind place 17
    this.b = 0; this.pg = 0; this.left = 134; this.passAt = -9999; this.passName = ''; this.selAt = 0; this.meAt = -9999;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onBoard = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); if (self.b === i) return; self.b = i; self.pg = 0; self.selAt = self.clock; self.snd('unlock', 0.4, 1 + 0.08 * i); }; });
    this.onUp = function (e) { self.grab(e); if (self.pg > 0) { self.pg--; self.snd('ui_tap', 0.3); } }; this.onDown = function (e) { self.grab(e); if (4 + (self.pg + 1) * self.K.page <= self.K.places) { self.pg++; self.snd('ui_tap', 0.3); } };
    this.onDemo = function (e) { self.grab(e); self.earn(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v, b) { if (b === 1) return v + ' OF ' + this.K.arcs; if (b === 2) return String(v); return v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US'); }
  tier(rank) { for (var i = 0; i < this.TIER.length; i++) if (rank <= this.TIER[i][0]) return this.TIER[i]; return this.TIER[this.TIER.length - 1]; }
  // the board as it stands: the 49 others and you, best first. A tie goes to whoever was there before you
  list(b) { var o = this.others[b].map(function (x) { return [x[0], x[1], false]; }), me = ['YOU', this.mine[b], true], at = o.length; for (var i = 0; i < o.length; i++) if (me[1] > o[i][1]) { at = i; break; } o.splice(at, 0, me); return o; }
  rank(b) { var L = this.list(b); for (var i = 0; i < L.length; i++) if (L[i][2]) return i + 1; return L.length; }
  earn() {
    var b = this.b, before = this.rank(b), L0 = this.list(b); if (before === 1) { this.snd('ui_tap', 0.4, 0.7); return; }
    if (b === 1 && this.mine[1] >= this.K.arcs) { this.snd('ui_tap', 0.4, 0.7); return; }
    this.mine[b] += this.BOARD[b][4]; this.meAt = this.clock; var after = this.rank(b);
    if (after < before) { this.passName = L0[before - 2][0]; this.passAt = this.clock; this.snd('reveal_epic', 0.5); this.snd('glory', 0.45, 1, 0.12); this.snd('stash', 0.4, 1, 0.05); } else { this.snd('coins', 0.4); this.snd('ding', 0.35, 1.1, 0.08); }
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal); this.lastReal = real;
    this.clock += dtm; this.left -= dtm / 1000; if (this.left <= 0) this.left = this.K.redraw;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, b = this.b, B = this.BOARD[b], none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var L = this.list(b), me = this.rank(b), crew = 'background-image:url(' + this.A.crew + ')', sk = cl((c - this.selAt) / 500), pk = cl(1 - (c - this.passAt) / 2600), pslide = cl(1 - (c - this.passAt) / 420), mk = cl(1 - Math.abs(c - this.meAt - 120) / 300);
    var alcoves = this.BOARD.map(function (x, i) { var on = b === i; return { tap: self.onBoard[i], name: x[0], glow: 'left:' + x[1] + 'px;background:radial-gradient(ellipse at 50% 58%,rgba(255,206,110,' + (on ? (0.50 + 0.08 * Math.sin(t * 2.4)).toFixed(2) : '0') + '),rgba(255,206,110,0) 68%)', style: 'left:' + x[1] + 'px;' + (on ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08,0 0 18px rgba(255,190,60,.7)' : 'background:rgba(8,10,22,.86);color:#C9D6EC;border:1.5px solid rgba(255,196,64,.4)') }; });
    var top = this.STAND.map(function (s, i) { var p = L[i], h = s[2] * (0.9 + 0.1 * sk), w = h * 256 / 384, tr = self.tier(i + 1), isMe = p[2];
      return { style: 'left:' + (s[0] - w / 2).toFixed(1) + 'px;top:' + (s[1] - h + 3 * Math.sin(t * 1.5 + i * 2)).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;opacity:' + sk.toFixed(2), fig: crew + ';background-size:' + (5 * w).toFixed(1) + 'px ' + (2 * h).toFixed(1) + 'px;background-position:' + (-(s[3] % 5) * w).toFixed(1) + 'px ' + (-Math.floor(s[3] / 5) * h).toFixed(1) + 'px;filter:drop-shadow(0 0 ' + (i === 0 ? 18 : 8) + 'px ' + tr[2] + '99)',
        plate: 'background:rgba(6,8,18,.9);border:' + (i === 0 ? '2.5px' : '1.5px') + ' solid ' + tr[2] + (isMe ? ';box-shadow:0 0 16px #FFC440' : ''), tier: '#' + (i + 1) + '  ·  ' + tr[1], tierStyle: 'color:' + tr[2], name: isMe ? 'YOU' : p[0], val: self.fmt(p[1], b), valStyle: 'color:#FFE7A0' }; });
    var first = 4 + this.pg * K.page, rows = [];
    for (var r = first; r < first + K.page && r <= K.places; r++) { var p = L[r - 1], tr = this.tier(r), isMe = p[2];
      rows.push({ style: 'top:' + (44 + (r - first) * 36.5) + 'px;' + (isMe ? 'background:rgba(255,196,64,.16);border:1.5px solid #FFC440' : 'background:rgba(255,255,255,' + ((r - first) % 2 ? '.035' : '.06') + ')'), rank: String(r), rankStyle: 'color:' + tr[2], name: isMe ? 'YOU' : p[0], tier: tr[1], tierStyle: 'color:' + tr[2], val: this.fmt(p[1], b) }); }
    var from = Math.max(1, Math.min(K.places - 4, me - 2)), climb = [];
    for (var q = from; q < from + 5; q++) { var x = L[q - 1], isMe2 = x[2], d = Math.abs(x[1] - this.mine[b]), slide = isMe2 ? 52 * pslide : q === me + 1 ? -52 * pslide : 0;
      climb.push({ style: 'top:' + (140 + (q - from) * 52 + slide).toFixed(1) + 'px;' + (isMe2 ? 'background:linear-gradient(90deg,rgba(255,196,64,.30),rgba(255,196,64,.10));border:2px solid #FFC440;box-shadow:0 0 ' + (12 + 8 * mk + 14 * pk).toFixed(0) + 'px rgba(255,190,50,.7);z-index:2' : 'background:rgba(255,255,255,.05);border:1.5px solid rgba(160,185,230,.25)'),
        rank: '#' + q, rankStyle: 'color:' + (isMe2 ? '#FFE7A0' : this.tier(q)[2]), name: isMe2 ? 'YOU' : x[0], nameStyle: 'color:' + (isMe2 ? '#FFE7A0' : '#fff'), note: isMe2 ? this.tier(q)[1] : q < me ? (d ? this.fmt(d, b === 0 ? 0 : 2) + ' ahead of you' : 'level with you, but first') : (d ? this.fmt(d, b === 0 ? 0 : 2) + ' behind you' : 'level with you'), noteStyle: 'color:' + (isMe2 ? '#FFC440' : q < me ? '#FF9A8A' : '#7BF0A4'), val: this.fmt(x[1], b) }); }
    var above = me > 1 ? L[me - 2] : null, below = me < L.length ? L[me] : null, gap = above ? above[1] - this.mine[b] : 0, span = above && below ? above[1] - below[1] : 1, close = above && (b === 0 ? gap <= this.BOARD[0][4] : gap <= 1), m = Math.floor(this.left / 60), s = Math.floor(this.left % 60);
    var gapText = !above ? 'No one stands above you. Hold the top.' : b === 0 ? this.fmt(gap, 0) + ' Bounty behind ' + above[0] + '. ' + (close ? 'One good fight does it.' : 'Keep winning.') : gap <= 0 ? 'Level with ' + above[0] + ', who got there first. One more and you pass.' : gap + (gap === 1 ? (b === 1 ? ' arc' : ' rebirth') : (b === 1 ? ' arcs' : ' rebirths')) + ' behind ' + above[0] + '.';
    return {
      tabs: this.tabs, alcoves: alcoves, top: top, rows: rows, climb: climb, bgStyle: 'background-image:url(' + this.A.hall + ')',
      seasonText: 'Season ' + K.season + ', the ' + K.seasonName + '. The fifty best are carved here.', refreshText: 'the wall is redrawn in ' + m + ':' + (s < 10 ? '0' : '') + s,
      crownStyle: 'background-image:url(' + this.A.icons + ');left:' + (this.STAND[0][0] - 29) + 'px;top:' + (this.STAND[0][1] - this.STAND[0][2] - 40 + 4 * Math.sin(t * 2)).toFixed(1) + 'px;opacity:' + sk.toFixed(2),
      listTitle: 'PLACES ' + first + ' TO ' + Math.min(K.places, first + K.page - 1), upTap: this.onUp, upStyle: this.pg > 0 ? '' : 'opacity:.3', downTap: this.onDown, downStyle: 4 + (this.pg + 1) * K.page <= K.places ? '' : 'opacity:.3',
      meRank: '#' + me, meStyle: 'transform:scale(' + (1 + 0.3 * cl(1 - (c - this.passAt) / 600)).toFixed(3) + ')', meTier: this.tier(me)[1], meTierStyle: 'color:' + this.tier(me)[2], meVal: this.fmt(this.mine[b], b),
      gapText: gapText, gapBar: 'width:' + (above && below ? cl((this.mine[b] - below[1]) / (span || 1)) * 100 : above ? 0 : 100).toFixed(1) + '%',
      demoTap: this.onDemo, demoText: me === 1 ? 'YOU HOLD THE TOP' : B[3], passStyle: pk < 0.01 ? none : 'opacity:' + cl(pk * 4).toFixed(2) + ';transform:scale(' + (1 + 0.5 * cl(1 - (c - this.passAt) / 260)).toFixed(3) + ')', passName: this.passName.toUpperCase()
    };
  }
}
