class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's rankings (docs/game/11-shop-live.md 11.9): three of them, the best fifty on each, counted again every 180 s.
    // q, bot, wTop, wBot: how the staircase is drawn (perspective strength, its height on the page, its width at the top and at your feet)
    this.K = { places: 50, recount: 180, arcs: 18, q: 0.24, bot: 226, wTop: 360, wBot: 640 };
    // a ranking: [name, what it means, the unit, what one demo press adds, the demo button, its small print, which real player stands 1st/2nd/3rd, their numbers]
    this.BOARD = [['TOP BOUNTY', 'The price on your head.', 'Bounty', 1.5e6, 'WIN A FIGHT', 'DEMO: +1.5M A PRESS', [0, 1, 2], [4.85e9, 3.66e9, 2.96e9]],
      ['ARCS CLEARED', 'How far you have sailed.', 'arc', 1, 'CLEAR AN ARC', 'DEMO: +1 A PRESS', [1, 0, 2], [18, 17, 17]],
      ['REBIRTHS', 'How often you began again.', 'rebirth', 1, 'REBIRTH', 'DEMO: +1 A PRESS', [2, 1, 0], [14, 12, 11]]];
    this.REAL = ['ApplePicker', 'SterkVin', 'partialvenus'];      // the three real players the owner named; their avatars are on the sheet in this order
    // down to this place: the title, its colour, the name of the group, what holding it means
    this.TIER = [[1, 'PIRATE KING', '#FFC440', 'PIRATE KING', 'There is one.', 'THE SEA IS YOURS'], [3, 'EMPEROR', '#FF5A5A', 'EMPERORS', 'Two stand beside the King.', 'YOU STAND BESIDE THE KING'], [10, 'WARLORD', '#C77DFF', 'SEVEN WARLORDS', 'Only seven hold it.', 'YOU ARE ONE OF THE SEVEN'], [25, 'SUPERNOVA', '#5AB4FF', 'SUPERNOVAS', 'The sea starts to learn these names.', 'THE SEA IS LEARNING YOUR NAME'], [50, 'ROOKIE', '#A9BBDB', 'ROOKIES', 'On the stairs at all.', 'YOU ARE ON THE STAIRS']];
    this.DAIS = [[640, 286, 226], [492, 366, 176], [788, 366, 176]];      // where the three stand: x, the step under their feet, how tall
    // 46 made-up names for everyone else: nobody real is on these steps
    var A1 = ['Salty', 'Iron', 'Crimson', 'Black', 'Storm', 'Lucky', 'Mad', 'Silent', 'Golden', 'Rusty', 'Wild', 'Grim', 'Jolly', 'Stone', 'Swift', 'Old'], B1 = ['Gull', 'Kestrel', 'Marlin', 'Anchor', 'Tide', 'Barnacle', 'Cutlass', 'Compass', 'Reef', 'Squall', 'Harpoon', 'Lantern', 'Kraken', 'Sparrow', 'Mast', 'Keel'], names = [], seed = 77;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (names.length < 46) { var nm = A1[Math.floor(rnd() * 16)] + B1[Math.floor(rnd() * 16)] + (rnd() < 0.3 ? String(Math.floor(rnd() * 90) + 10) : ''); if (names.indexOf(nm) < 0) names.push(nm); }
    var make = function (f, off) { var o = []; for (var r = 4; r <= 49; r++) o.push([names[((r - 4) * 7 + off) % 46], f(r)]); o.sort(function (a, b) { return b[1] - a[1]; }); return o; };      // 7 and 46 share no factor, so every name is used once
    var bounty = function (r) { return r === 11 ? Math.round(4.8e9 * Math.pow(0.8, 9)) - 3.5e6 : Math.round(4.8e9 * Math.pow(0.8, r - 1)); };
    this.others = [make(bounty, 3), make(function (r) { return Math.max(1, 16 - Math.floor((r - 4) / 3)); }, 17), make(function (r) { return Math.max(0, 10 - Math.floor((r - 4) / 4)); }, 31)];
    this.mine = [bounty(11) - 2.1e6, 12, 3];      // the demo player: 2.1M Bounty behind place 11, and 5.6M behind place 10 (the last Warlord)
    this.b = 0; this.cam = this.rank(0) + 5; this.camTo = this.rank(0); this.left = 123; this.passAt = -9999; this.passTitle = ''; this.passSub = ''; this.promoAt = -9999; this.promo = null; this.sel = -1; this.meAt = -9999; this.boardAt = 0; this.tip = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onBoard = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); if (self.b === i) return; self.b = i; self.sel = -1; self.camTo = self.rank(i); self.cam = Math.min(self.K.places, self.camTo + 5); self.boardAt = self.clock; self.snd('unlock', 0.4, 1 + 0.08 * i); }; });
    this.onTier = this.TIER.map(function (x) { return function (e) { self.grab(e); self.look(Math.max(4, x[0])); }; });
    this.onTop = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); self.sel = self.sel === i ? -1 : i; self.snd('ui_tap', 0.35, 1.1); if (self.sel === i) { var L = self.list(self.b), d = L[i].v - self.mine[self.b], B = self.BOARD[self.b]; self.say(L[i].name + ' is ' + (self.b === 0 ? self.fmt(d, 0) + ' Bounty' : d + ' ' + B[2] + (d === 1 ? '' : 's')) + ' ahead of you.'); } }; });
    this.onUp = function (e) { self.grab(e); self.look(self.camTo - 3); }; this.onDown = function (e) { self.grab(e); self.look(self.camTo + 3); };
    this.onBack = function (e) { self.grab(e); self.look(self.rank(self.b)); };
    this.onDemo = function (e) { self.grab(e); self.earn(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  say(text) { this.tip = { text: text, until: this.clock + 3600 }; }
  look(r) { r = Math.max(4, Math.min(this.K.places, Math.round(r))); if (r !== this.camTo) { this.camTo = r; this.snd('ui_tap', 0.3); } }
  fmt(v, b) { if (b) return String(v); return v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US'); }
  tier(rank) { for (var i = 0; i < this.TIER.length; i++) if (rank <= this.TIER[i][0]) return i; return this.TIER.length - 1; }
  // the ranking as it stands: the three real players, then the 46 others and you, best first. A tie goes to whoever was there before you
  list(b) {
    var B = this.BOARD[b], self = this, L = B[6].map(function (ri, i) { return { name: self.REAL[ri], v: B[7][i], real: ri, me: false }; });
    var o = this.others[b].map(function (x) { return { name: x[0], v: x[1], real: -1, me: false }; }), me = { name: 'YOU', v: this.mine[b], real: -1, me: true }, at = o.length;
    for (var i = 0; i < o.length; i++) if (me.v > o[i].v) { at = i; break; }
    o.splice(at, 0, me); return L.concat(o);
  }
  rank(b) { var L = this.list(b); for (var i = 0; i < L.length; i++) if (L[i].me) return i + 1; return L.length; }
  earn() {   // DEMO: in the game your number only moves by playing
    var b = this.b, B = this.BOARD[b], before = this.rank(b), L0 = this.list(b);
    if (before <= 4) { this.snd('ui_tap', 0.4, 0.7); this.say('The Emperors are next. That takes more than a demo button.'); return; }
    if (b === 1 && this.mine[1] >= this.K.arcs) { this.snd('ui_tap', 0.4, 0.7); this.say('You have cleared every arc there is.'); return; }
    this.mine[b] += B[3]; this.meAt = this.clock; var after = this.rank(b); this.camTo = after;
    if (after < before) {
      var n = before - after; this.passTitle = n === 1 ? 'YOU PASSED ' + L0[before - 2].name.toUpperCase() : 'YOU PASSED ' + n + ' PIRATES'; this.passSub = 'PLACE ' + after + ' OF ' + this.K.places; this.passAt = this.clock;
      this.snd('reveal_epic', 0.5); this.snd('glory', 0.45, 1, 0.12); this.snd('stash', 0.4, 1, 0.05);
      if (this.tier(after) !== this.tier(before)) { this.promo = this.TIER[this.tier(after)]; this.promoAt = this.clock + 700; this.snd('horn', 0.5, 1, 0.7); this.snd('fanfare', 0.5, 1, 0.9); }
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
    this.cam += (this.camTo - this.cam) * Math.min(1, dtm / 1000 * 6); if (Math.abs(this.camTo - this.cam) < 0.002) this.cam = this.camTo;      // the eye climbs or walks down the stairs
    if (this.tip && this.clock > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  // where the lower edge of a step sits, counted in steps above the one the eye stands on (0 = your feet, the page's bottom)
  stepY(p, cam) { var q = this.K.q, n = Math.max(cam - 3.5, 3.2), f = function (x) { return 1 / (1 + q * Math.max(-0.9, x)); }, fn = f(n); return this.K.bot * (f(p) - fn) / (1 - fn); }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, b = this.b, B = this.BOARD[b], none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var L = this.list(b), me = this.rank(b), cam = this.cam, sheet = 'background-image:url(' + this.A.players + ')', sk = cl((c - this.boardAt) / 600), pk = cl(1 - (c - this.passAt) / 2400), mk = cl(1 - Math.abs(c - this.meAt - 120) / 300), prk = c - this.promoAt;
    var unit = function (n) { return n + ' ' + B[2] + (n === 1 ? '' : 's'); };
    // the three at the top
    var top = this.DAIS.map(function (d, i) { var p = L[i], H = d[2] * (0.92 + 0.08 * sk), w = H * 400 / 520, col = self.TIER[self.tier(i + 1)][2], on = self.sel === i;
      return { tap: self.onTop[i], style: 'left:' + (d[0] - w / 2).toFixed(1) + 'px;top:' + (d[1] - H + 2.5 * Math.sin(t * 1.4 + i * 2.1)).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px;opacity:' + sk.toFixed(2),
        fig: sheet + ';background-size:' + (1200 / 520 * H).toFixed(1) + 'px ' + (760 / 520 * H).toFixed(1) + 'px;background-position:' + (-p.real * 400 / 520 * H).toFixed(1) + 'px 0;filter:sepia(.2) saturate(1.3) brightness(.97) drop-shadow(0 6px 8px rgba(0,0,0,.65)) drop-shadow(0 0 ' + (on ? 22 : i === 0 ? 16 : 9) + 'px ' + col + (on ? 'ee' : '99') + ')' }; });
    var plates = this.DAIS.map(function (d, i) { var p = L[i], tr = self.TIER[self.tier(i + 1)], w = i === 0 ? 170 : 150;
      return { style: 'left:' + (d[0] - w / 2) + 'px;top:' + (d[1] + (i === 0 ? 6 : 5)) + 'px;width:' + w + 'px;height:58px;border:' + (i === 0 ? '2px' : '1.5px') + ' solid ' + tr[2] + ';box-shadow:0 8px 18px rgba(0,0,0,.6)' + (i === 0 ? ',0 0 18px rgba(255,196,64,.55)' : '') + ';opacity:' + sk.toFixed(2), cap: '#' + (i + 1) + '  ·  ' + tr[1], capStyle: 'color:' + tr[2], name: p.name.toUpperCase(), val: self.fmt(p.v, b) + (b === 1 ? ' OF ' + K.arcs : '') }; });
    // the stairs, from the step the eye stands on up to the dais
    var steps = [], sheen = (t * 38) % 190 - 30;
    for (var r = K.places; r >= 4; r--) { var p = cam - r; if (p < -1.05) continue;
      var yb = this.stepY(p, cam), yt = Math.max(0, this.stepY(p + 1, cam)), h = yb - yt; if (yb < 0.6 || h < 0.5 || yt > K.bot) continue;
      var x = L[r - 1], tr = this.TIER[this.tier(r)], w = K.wTop + (K.wBot - K.wTop) * Math.min(1.3, yb / K.bot), isMe = x.me, near = cl(yb / K.bot), lit = 1 + 0.3 * (1 - near), show = h >= 19, fs = Math.min(21, h * 0.4), md = Math.min(34, h * 0.58), side = (38 - 17 * near).toFixed(1) + '%';
      steps.push({ style: 'left:' + (350 - w / 2).toFixed(1) + 'px;top:' + yt.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + (h + 0.6).toFixed(1) + 'px;border-top:' + Math.max(1, Math.min(2.5, h * 0.06)).toFixed(1) + 'px solid ' + (isMe ? '#FFE27A' : tr[2]) + ';background:linear-gradient(180deg,' + (isMe ? '#6A4A10,#2E1E06' : '#26222E,#0B0A12') + ');filter:brightness(' + lit.toFixed(2) + ')' + (isMe ? ';box-shadow:0 0 ' + (14 + 10 * mk + 12 * pk).toFixed(0) + 'px rgba(255,196,64,.8);z-index:2' : ''),
        carpet: 'left:' + side + ';right:' + side + ';background:' + (isMe ? 'linear-gradient(105deg,rgba(255,255,255,0) ' + sheen.toFixed(0) + '%,rgba(255,255,255,.55) ' + (sheen + 7).toFixed(0) + '%,rgba(255,255,255,0) ' + (sheen + 14).toFixed(0) + '%),' : '') + 'linear-gradient(180deg,' + (isMe ? '#FFE27A,#E3A21C' : '#93162A,#560A14') + ');box-shadow:inset 2px 0 0 ' + (isMe ? '#FFF3C4' : '#C9962E') + ',inset -2px 0 0 ' + (isMe ? '#FFF3C4' : '#C9962E'),
        rank: show ? '#' + r : '', rankStyle: 'width:' + side + ';font-size:' + Math.min(26, h * 0.46).toFixed(1) + 'px;color:' + (isMe ? '#FFE7A0' : tr[2]), nameWrap: show ? 'left:' + side + ';right:' + side + ';gap:' + (md * 0.3).toFixed(1) + 'px' : none,
        medal: h >= 24 ? 'width:' + md.toFixed(1) + 'px;height:' + md.toFixed(1) + 'px;font-size:' + (md * 0.5).toFixed(1) + 'px;' + (isMe ? 'background:#2A1406;color:#FFE27A;border:2px solid #2A1406' : 'background:#0C1228;color:' + tr[2] + ';border:2px solid ' + tr[2]) : none, initial: isMe ? '★' : x.name.charAt(0),
        name: isMe ? 'YOU' : x.name.toUpperCase(), nameStyle: 'font-size:' + fs.toFixed(1) + 'px;color:' + (isMe ? '#2A1406' : '#fff'), tier: tr[1], tierStyle: h >= 42 ? 'font-size:7px;margin-top:3px;color:' + (isMe ? '#4A2A06' : '#FFD9DE') : none,
        val: show ? this.fmt(x.v, b) : '', valStyle: 'width:' + side + ';font-size:' + Math.min(19, h * 0.36).toFixed(1) + 'px;color:' + (isMe ? '#FFE7A0' : '#E9C46A') }); }
    var above = L[me - 2], below = me < L.length ? L[me] : null, gap = above.v - this.mine[b], span = below ? above.v - below.v : 1, nearMe = Math.abs(cam - me) < 0.06 && Math.abs(this.camTo - me) < 0.5, wins = Math.ceil((gap + 1) / B[3]);
    var ti = this.tier(me), nx = ti > 0 ? this.TIER[ti - 1] : null, upSteps = nx ? me - nx[0] : 0, m = Math.floor(this.left / 60), s = Math.floor(this.left % 60);
    var motes = []; for (var j = 0; j < 14; j++) { var ph = (t * (0.05 + 0.012 * (j % 5)) + j * 0.173) % 1; motes.push({ style: 'left:' + (450 + (j * 97 % 380) + 14 * Math.sin(t * 0.8 + j)).toFixed(1) + 'px;top:' + (350 - 320 * ph).toFixed(1) + 'px;width:' + (2 + j % 3) + 'px;height:' + (2 + j % 3) + 'px;opacity:' + (Math.sin(ph * 3.1416) * 0.8).toFixed(2) }); }
    var BW = [104, 122, 140, 156, 172];
    var tiers = this.TIER.map(function (x, i) { var mine = i === ti, lo = i === 0 ? 1 : self.TIER[i - 1][0] + 1;
      return { tap: self.onTier[i], name: x[3], nameStyle: 'color:' + (mine ? '#fff' : x[2]), places: lo === x[0] ? 'PLACE 1' : 'PLACES ' + lo + ' TO ' + x[0], style: 'top:' + (216 + i * 50) + 'px;width:' + BW[i] + 'px;background:linear-gradient(90deg,' + x[2] + (mine ? '66,' : '30,') + x[2] + (mine ? '22)' : '0C)') + ';border-left:3px solid ' + x[2] + (mine ? ';box-shadow:0 0 14px ' + x[2] + '66' : '') }; });
    var heads = [[0, 124, 223], [1, 142, 273], [2, 176, 273]].map(function (hh) { var ri = L[hh[0]].real; return { style: sheet + ';left:' + hh[1] + 'px;top:' + hh[2] + 'px;background-size:150px 95px;background-position:' + (-(ri * 50 + 10)) + 'px -65px;border:1.5px solid ' + self.TIER[self.tier(hh[0] + 1)][2] }; });
    var boards = this.BOARD.map(function (x, i) { var on = b === i; return { tap: self.onBoard[i], name: x[0], say: x[1], place: '#' + self.rank(i), placeStyle: 'color:' + (on ? '#2A1406' : '#FFE7A0'), nameStyle: 'color:' + (on ? '#2A1406' : '#FFE7A0'), sayStyle: 'color:' + (on ? '#4A2A06' : '#A9BBDB'), style: 'top:' + (34 + i * 52) + 'px;' + (on ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 60%,#D98A10);border:2px solid #2A1406;box-shadow:0 3px 0 #7A4A08,0 0 16px rgba(255,190,60,.5)' : 'background:rgba(255,255,255,.045);border:1px solid rgba(255,214,130,.25)') }; });
    return {
      tabs: this.tabs, top: top, plates: plates, steps: steps, motes: motes, tiers: tiers, heads: heads, boards: boards, bgStyle: 'background-image:url(' + this.A.throne + ')', haloStyle: 'opacity:' + (0.5 + 0.12 * Math.sin(t * 1.3)).toFixed(2),
      gapStyle: nearMe ? 'left:' + (640 + K.wBot * 0.5 * (1 - 0.21) - 100).toFixed(0) + 'px;top:' + (432 + this.stepY(1, cam) - 12).toFixed(1) + 'px' : none, gapChip: '▲ ' + (b === 0 ? this.fmt(gap, 0) : unit(gap + 1).toUpperCase()) + ' TO PASS',
      upTap: this.onUp, upStyle: this.camTo <= 4 ? 'opacity:.3' : '', downTap: this.onDown, downStyle: this.camTo >= K.places ? 'opacity:.3' : '', backTap: this.onBack, backStyle: Math.abs(this.camTo - me) < 0.5 ? none : '',
      countCap: 'COUNTED AGAIN IN ' + m + ':' + (s < 10 ? '0' : '') + s, countBar: 'width:' + (100 * (1 - this.left / K.recount)).toFixed(1) + '%',
      youTag: 'left:' + (12 + BW[ti] + 8) + 'px;top:' + (216 + ti * 50 + 12) + 'px', orderSay: 'The fifty best on this sea. Everyone is counted again every three minutes.',
      meRank: '#' + me, meStyle: 'transform:scale(' + (1 + 0.28 * cl(1 - (c - this.passAt) / 600)).toFixed(3) + ')', meTier: this.TIER[ti][1], meTierStyle: 'background:' + this.TIER[ti][2] + '2E;color:' + this.TIER[ti][2] + ';border:1.5px solid ' + this.TIER[ti][2], meVal: this.fmt(this.mine[b], b), meUnit: b === 0 ? 'BOUNTY' : b === 1 ? 'OF ' + K.arcs + ' ARCS' : this.mine[2] === 1 ? 'REBIRTH' : 'REBIRTHS',
      rivalMedal: above.real >= 0 ? sheet + ';background-size:200px 126.7px;background-position:' + (-(above.real * 66.67 + 13.33)).toFixed(1) + 'px -86.7px;border:2px solid ' + this.TIER[this.tier(me - 1)][2] : 'background:#0C1228;color:' + this.TIER[this.tier(me - 1)][2] + ';border:2px solid ' + this.TIER[this.tier(me - 1)][2], rivalInitial: above.real >= 0 ? '' : above.name.charAt(0), rivalName: above.name.toUpperCase(),
      rivalGap: b === 0 ? this.fmt(gap, 0) + ' Bounty ahead of you' : gap === 0 ? 'Level with you, but first' : unit(gap) + ' ahead of you', gapBar: 'width:' + (below ? cl((this.mine[b] - below.v) / (span || 1)) * 100 : 50).toFixed(1) + '%',
      rivalSay: b === 0 ? (wins <= 1 ? 'One good fight and the step is yours.' : 'About ' + wins + ' wins and the step is yours.') : (gap === 0 ? 'One more ' + B[2] : (gap + 1) + ' more ' + B[2] + 's') + ' and the step is yours.',
      nextTitle: nx ? nx[1] : this.TIER[ti][1], nextStyle: 'color:' + (nx ? nx[2] : this.TIER[ti][2]), nextSay: nx ? upSteps + (upSteps === 1 ? ' step up. ' : ' steps up. ') + nx[4] : this.TIER[ti][4],
      behindName: below ? below.name.toUpperCase() : 'NO ONE', behindGap: !below ? 'You are the last step. Only up from here.' : b === 0 ? this.fmt(this.mine[b] - below.v, 0) + ' Bounty behind you' : this.mine[b] === below.v ? 'Level with you. You were there first.' : unit(this.mine[b] - below.v) + ' behind you',
      demoTap: this.onDemo, demoText: B[4], demoSub: B[5],
      passStyle: pk < 0.01 ? none : 'opacity:' + cl(pk * 4).toFixed(2) + ';transform:scale(' + (1 + 0.5 * cl(1 - (c - this.passAt) / 260)).toFixed(3) + ')', passTitle: this.passTitle, passSub: this.passSub,
      promoStyle: !this.promo || prk < 0 || prk > 3000 ? none : 'opacity:' + cl(Math.min(prk / 200, (3000 - prk) / 500)).toFixed(2) + ';transform:scaleY(' + cl(0.2 + prk / 220).toFixed(3) + ')', promoBand: this.promo ? 'background:linear-gradient(90deg,' + this.promo[2] + '00,' + this.promo[2] + 'D0 28%,' + this.promo[2] + 'D0 72%,' + this.promo[2] + '00);box-shadow:0 0 60px ' + this.promo[2] : '', promoTitle: this.promo ? this.promo[1] : '', promoSub: this.promo ? this.promo[5] : '',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
