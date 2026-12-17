class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's rankings (docs/game/11-shop-live.md 11.9): three of them, the best fifty on each, counted again every 180 s.
    // cx, cy, rx, ry: the ring the plates sit on. fan: how fast plates crowd together away from the front. big: how many plates each side stay readable
    this.K = { places: 50, recount: 180, arcs: 18, cx: 640, cy: 455, rx: 480, ry: 144, fan: 0.2, big: 4.6 };
    // a ranking: [name, what it means, the unit, what one demo press adds, the demo button, its small print, which real player stands 1st/2nd/3rd, their numbers]
    this.BOARD = [['TOP BOUNTY', 'The price on your head.', 'Bounty', 1.5e6, 'WIN A FIGHT', 'DEMO: +1.5M A PRESS', [0, 1, 2], [4.85e9, 3.66e9, 2.96e9]],
      ['ARCS CLEARED', 'How far you have sailed.', 'arc', 1, 'CLEAR AN ARC', 'DEMO: +1 A PRESS', [1, 0, 2], [18, 17, 17]],
      ['REBIRTHS', 'How often you began again.', 'rebirth', 1, 'REBIRTH', 'DEMO: +1 A PRESS', [2, 1, 0], [14, 12, 11]]];
    this.REAL = ['ApplePicker', 'SterkVin', 'partialvenus'];      // the three real players the owner named; their avatars are on the sheet in this order
    // down to this place: the title, its colour, the name of the group, what holding it means, what you are told when you take it
    this.TIER = [[1, 'PIRATE KING', '#FFC440', 'PIRATE KING', 'There is one.', 'THE SEA IS YOURS'], [3, 'EMPEROR', '#FF5A5A', 'EMPERORS', 'Two stand beside the King.', 'YOU STAND BESIDE THE KING'], [10, 'WARLORD', '#C77DFF', 'SEVEN WARLORDS', 'Only seven hold it.', 'YOU ARE ONE OF THE SEVEN'], [25, 'SUPERNOVA', '#5AB4FF', 'SUPERNOVAS', 'The sea learns these names.', 'THE SEA IS LEARNING YOUR NAME'], [50, 'ROOKIE', '#A9BBDB', 'ROOKIES', 'On the ring at all.', 'YOU ARE ON THE RING']];
    // the dais: [x, the top of the block, how wide, how tall its rim is drawn, how high the block is, how tall the player stands]
    this.DAIS = [[640, 392, 168, 46, 54, 232], [500, 424, 136, 38, 40, 184], [780, 424, 136, 38, 40, 184]];
    // 46 made-up names for everyone else: nobody real is on the ring
    var A1 = ['Salty', 'Iron', 'Crimson', 'Black', 'Storm', 'Lucky', 'Mad', 'Silent', 'Golden', 'Rusty', 'Wild', 'Grim', 'Jolly', 'Stone', 'Swift', 'Old'], B1 = ['Gull', 'Kestrel', 'Marlin', 'Anchor', 'Tide', 'Barnacle', 'Cutlass', 'Compass', 'Reef', 'Squall', 'Harpoon', 'Lantern', 'Kraken', 'Sparrow', 'Mast', 'Keel'], names = [], seed = 77;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (names.length < 46) { var nm = A1[Math.floor(rnd() * 16)] + B1[Math.floor(rnd() * 16)] + (rnd() < 0.3 ? String(Math.floor(rnd() * 90) + 10) : ''); if (names.indexOf(nm) < 0) names.push(nm); }
    var make = function (f, off) { var o = []; for (var r = 4; r <= 49; r++) o.push([names[((r - 4) * 7 + off) % 46], f(r)]); o.sort(function (a, b) { return b[1] - a[1]; }); return o; };      // 7 and 46 share no factor, so every name is used once
    var bounty = function (r) { return r === 11 ? Math.round(4.8e9 * Math.pow(0.8, 9)) - 3.5e6 : Math.round(4.8e9 * Math.pow(0.8, r - 1)); };
    this.others = [make(bounty, 3), make(function (r) { return Math.max(1, 16 - Math.floor((r - 4) / 3)); }, 17), make(function (r) { return Math.max(0, 10 - Math.floor((r - 4) / 4)); }, 31)];
    this.mine = [bounty(11) - 2.1e6, 12, 3];      // the demo player: 2.1M Bounty behind place 11, and 5.6M behind place 10 (the last Warlord)
    this.b = 0; this.pos = {}; this.settle(); this.focusTo = this.rank(0); this.focus = this.focusTo + 6; this.left = 113; this.passAt = -9999; this.passTitle = ''; this.passSub = ''; this.promoAt = -9999; this.promo = null; this.sel = -1; this.meAt = -9999; this.boardAt = 0; this.tip = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onBoard = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); if (self.b === i) return; self.b = i; self.sel = -1; self.settle(); self.focusTo = self.rank(i); self.focus = Math.min(self.K.places, self.focusTo + 6); self.boardAt = self.clock; self.snd('unlock', 0.4, 1 + 0.08 * i); }; });
    this.onTier = this.TIER.map(function (x) { return function (e) { self.grab(e); self.look(Math.max(4, x[0])); }; });
    this.onRank = {}; for (var r = 4; r <= this.K.places; r++) this.onRank[r] = (function (q) { return function (e) { self.grab(e); self.look(q); }; })(r);
    this.onTop = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); self.sel = self.sel === i ? -1 : i; self.snd('ui_tap', 0.35, 1.1); if (self.sel === i) { var L = self.list(self.b), d = L[i].v - self.mine[self.b], B = self.BOARD[self.b]; self.say(L[i].name + ' is ' + (self.b === 0 ? self.fmt(d, 0) + ' Bounty' : d + ' ' + B[2] + (d === 1 ? '' : 's')) + ' ahead of you.'); } }; });
    this.onUp = function (e) { self.grab(e); self.look(self.focusTo - 3); }; this.onDown = function (e) { self.grab(e); self.look(self.focusTo + 3); };
    this.onBack = function (e) { self.grab(e); self.look(self.rank(self.b)); };
    this.onDemo = function (e) { self.grab(e); self.earn(); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  say(text) { this.tip = { text: text, until: this.clock + 3600 }; }
  look(r) { r = Math.max(4, Math.min(this.K.places, Math.round(r))); if (r !== this.focusTo) { this.focusTo = r; this.snd('ring_lock', 0.3, 1.2); } }
  settle() { var L = this.list(this.b), self = this; this.pos = {}; L.forEach(function (x, i) { self.pos[x.name] = i + 1; }); }      // everyone straight to their place (a new ranking is shown)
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
    this.mine[b] += B[3]; this.meAt = this.clock; var after = this.rank(b); this.focusTo = after;
    if (after < before) {
      var n = before - after; this.passTitle = n === 1 ? 'YOU PASSED ' + L0[before - 2].name.toUpperCase() : 'YOU PASSED ' + n + ' PIRATES'; this.passSub = 'PLACE ' + after + ' OF ' + this.K.places; this.passAt = this.clock;
      this.snd('ring_lock', 0.6, 0.9); this.snd('reveal_epic', 0.5, 1, 0.05); this.snd('glory', 0.45, 1, 0.15);
      if (this.tier(after) !== this.tier(before)) { this.promo = this.TIER[this.tier(after)]; this.promoAt = this.clock + 800; this.snd('horn', 0.5, 1, 0.8); this.snd('fanfare', 0.5, 1, 1.0); }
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
    this.focus += (this.focusTo - this.focus) * Math.min(1, dt * 5.5); if (Math.abs(this.focusTo - this.focus) < 0.002) this.focus = this.focusTo;      // the ring turns
    this.list(this.b).forEach(function (x, i) { var p = self.pos[x.name]; if (p === undefined) p = i + 1; p += (i + 1 - p) * Math.min(1, dt * 5.5); if (Math.abs(i + 1 - p) < 0.002) p = i + 1; self.pos[x.name] = p; });      // a plate slides to its new place
    if (this.tip && this.clock > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  // the angle round the ring for a plate `d` places from the one at the front: negative d (a better place) goes to the right
  ang(d) { return -Math.sign(d) * 178 * (1 - 1 / (1 + this.K.fan * Math.abs(d))) * Math.PI / 180; }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, b = this.b, B = this.BOARD[b], none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var L = this.list(b), me = this.rank(b), foc = this.focus, sheet = 'background-image:url(' + this.A.players + ')', sk = cl((c - this.boardAt) / 600), pk = cl(1 - (c - this.passAt) / 2400), mk = cl(1 - Math.abs(c - this.meAt - 120) / 300), prk = c - this.promoAt;
    var unit = function (n) { return n + ' ' + B[2] + (n === 1 ? '' : 's'); }, onMe = Math.abs(this.focusTo - me) < 0.5;
    // the plates on the ring
    var plates = [], mePhi = 0;
    for (var r = 4; r <= K.places; r++) { var x = L[r - 1], p = this.pos[x.name] === undefined ? r : this.pos[x.name], d = p - foc, ad = Math.abs(d), phi = this.ang(d), px = K.cx + K.rx * Math.sin(phi), py = K.cy + K.ry * Math.cos(phi), depth = (Math.cos(phi) + 1) / 2, tr = this.TIER[this.tier(r)], isMe = x.me, z = Math.round(100 + 80 * Math.cos(phi) + (ad < 0.5 ? 8 : 0));
      if (isMe) mePhi = phi;
      if (ad <= K.big) { var g = 1 / (1 + 0.42 * ad), W = 60 + 160 * Math.pow(g, 1.6), H = 18 + 44 * Math.pow(g, 1.3), front = ad < 0.5, two = ad < 2.5, nameS = isMe ? 'YOU' : x.name.toUpperCase(), fs = Math.min(8 + 12 * g, (W - 16) / (nameS.length * 0.62)), vs = 6 + 8.5 * g, rs = 7 + 5 * g, ahead = x.v - this.mine[b], beside = !isMe && Math.abs(r - me) === 1 && onMe;
        plates.push({ tap: this.onRank[r], box: 'left:' + (px - W / 2).toFixed(1) + 'px;top:' + (py - H / 2).toFixed(1) + 'px;width:' + W.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px;border-radius:' + (H * 0.28).toFixed(1) + 'px;z-index:' + z + ';' + (isMe ? 'background:linear-gradient(180deg,#FFE27A,#F0B02A 60%,#C98510);border:2px solid #2A1406;box-shadow:0 0 ' + (18 + 10 * mk + 14 * pk).toFixed(0) + 'px rgba(255,196,64,.85),0 6px 14px rgba(0,0,0,.6)' : 'background:linear-gradient(180deg,rgba(18,26,58,.97),rgba(7,10,24,.98));border:1.5px solid ' + tr[2] + ';box-shadow:0 6px 14px rgba(0,0,0,.6)' + (front ? ',0 0 16px ' + tr[2] + '99' : '')),
          name: nameS, nameStyle: 'top:' + (two ? H * (front ? 0.15 : 0.17) : (H - fs) / 2).toFixed(1) + 'px;font-size:' + fs.toFixed(1) + 'px;letter-spacing:.5px;color:' + (isMe ? '#2A1406' : '#fff'),
          val: !two ? '' : beside ? (b === 0 ? this.fmt(Math.abs(ahead), 0) : ahead === 0 ? 'LEVEL' : unit(Math.abs(ahead)).toUpperCase()) + (r < me ? (b && ahead === 0 ? ', BUT FIRST' : ' AHEAD') : (b && ahead === 0 ? ' WITH YOU' : ' BEHIND')) : this.fmt(x.v, b), valStyle: two ? 'top:' + (H * (front ? 0.53 : 0.6)).toFixed(1) + 'px;font-size:' + (beside ? vs * 0.86 : vs).toFixed(1) + 'px;color:' + (isMe ? '#4A2A06' : beside ? (r < me ? '#FF9A8A' : '#7BF0A4') : '#FFE7A0') : none,
          sub: front ? (isMe ? tr[1] : b === 0 ? (ahead > 0 ? this.fmt(ahead, 0) + ' AHEAD OF YOU' : this.fmt(-ahead, 0) + ' BEHIND YOU') : tr[1]) : '', subStyle: front ? 'top:' + (H * 0.8).toFixed(1) + 'px;font-size:6.5px;letter-spacing:1.6px;color:' + (isMe ? '#4A2A06' : tr[2]) : none,
          rank: '#' + r, rankStyle: 'left:-5px;top:' + (-rs * 0.75).toFixed(1) + 'px;height:' + (rs * 1.55).toFixed(1) + 'px;line-height:' + (rs * 1.62).toFixed(1) + 'px;padding:0 ' + (rs * 0.5).toFixed(1) + 'px;border-radius:' + (rs * 0.8).toFixed(1) + 'px;font-size:' + rs.toFixed(1) + 'px;background:' + (isMe ? '#2A1406' : tr[2]) + ';color:' + (isMe ? '#FFE27A' : '#0A0E1E') + ';border:1.5px solid #0A0E1E' });
      } else { var sz = Math.max(isMe ? 17 : 11, 24 - 1.7 * (ad - K.big)) * (0.8 + 0.2 * depth), txt = sz >= 17;
        plates.push({ tap: this.onRank[r], box: 'left:' + (px - sz / 2).toFixed(1) + 'px;top:' + (py - sz / 2).toFixed(1) + 'px;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:50%;z-index:' + z + ';opacity:' + (0.62 + 0.38 * depth).toFixed(2) + ';' + (isMe ? 'background:#FFC440;border:2px solid #2A1406;box-shadow:0 0 14px #FFC440' : 'background:' + (txt ? '#0A0F24' : tr[2]) + ';border:1.5px solid ' + tr[2] + ';box-shadow:0 0 ' + (txt ? 5 : 9) + 'px ' + tr[2]),
          name: '', nameStyle: none, val: '', valStyle: none, sub: '', subStyle: none, rank: txt ? String(r) : '', rankStyle: txt ? 'left:0;right:0;top:' + ((sz - sz * 0.42) / 2 - 1).toFixed(1) + 'px;font-size:' + (sz * 0.42).toFixed(1) + 'px;color:' + (isMe ? '#2A1406' : tr[2]) : none }); } }
    // the three at the centre
    var dais = this.DAIS.map(function (d, i) { var col = self.TIER[self.tier(i + 1)][2];
      return { box: 'left:' + (d[0] - d[2] / 2) + 'px;top:' + (d[1] - d[3] / 2) + 'px;width:' + d[2] + 'px;height:' + (d[3] + d[4]) + 'px', foot: 'height:' + d[3] + 'px;background:#4A2C06;box-shadow:0 12px 30px rgba(0,0,0,.7),0 0 30px ' + col + '66', wall: 'top:' + (d[3] / 2) + 'px;height:' + d[4] + 'px;background:linear-gradient(90deg,#5A3606,#E0A428 28%,#FFE27A 50%,#E0A428 72%,#5A3606)', top: 'height:' + d[3] + 'px;background:radial-gradient(ellipse at 50% 35%,#FFF7D6,#FFCB52 55%,#B87A10);border:2px solid #FFF3C4;box-shadow:0 0 ' + (i === 0 ? 30 : 16) + 'px ' + col, name: L[i].name.toUpperCase(), nameStyle: 'top:' + (d[3] / 2 + d[4] * 0.5 - (i === 0 ? 2 : 3)).toFixed(1) + 'px;font-size:' + Math.min(i === 0 ? 19 : 15, (d[2] - 22) / (L[i].name.length * 0.62)).toFixed(1) + 'px;letter-spacing:.8px' }; });
    var top = this.DAIS.map(function (d, i) { var p = L[i], H = d[5] * (0.92 + 0.08 * sk), w = H * 400 / 520, col = self.TIER[self.tier(i + 1)][2], on = self.sel === i;
      return { tap: self.onTop[i], style: 'left:' + (d[0] - w / 2).toFixed(1) + 'px;top:' + (d[1] + 4 - H + 2.5 * Math.sin(t * 1.4 + i * 2.1)).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + H.toFixed(1) + 'px;opacity:' + sk.toFixed(2),
        fig: sheet + ';background-size:' + (1200 / 520 * H).toFixed(1) + 'px ' + (760 / 520 * H).toFixed(1) + 'px;background-position:' + (-p.real * 400 / 520 * H).toFixed(1) + 'px 0;filter:drop-shadow(0 0 1.5px rgba(255,243,196,.9)) drop-shadow(0 8px 8px rgba(0,0,0,.55)) drop-shadow(0 0 ' + (on ? 24 : i === 0 ? 18 : 11) + 'px ' + col + (on ? 'ee' : 'aa') + ')' }; });
    var names = this.DAIS.map(function (d, i) { var p = L[i], tr = self.TIER[self.tier(i + 1)];
      return { style: 'left:' + (d[0] - 80) + 'px;top:' + (d[1] + d[3] / 2 + d[4] + 12) + 'px;width:160px;opacity:' + sk.toFixed(2), cap: '#' + (i + 1) + '  ·  ' + tr[1], capStyle: 'color:' + tr[2], name: p.name.toUpperCase(), val: self.fmt(p.v, b) + (b === 1 ? ' OF ' + K.arcs : '') }; });
    var above = L[me - 2], gap = above.v - this.mine[b], wins = Math.ceil((gap + 1) / B[3]), near = Math.abs(foc - me) < 0.08 && onMe;
    var ti = this.tier(me), nx = ti > 0 ? this.TIER[ti - 1] : null, upSteps = nx ? me - nx[0] : 0, m = Math.floor(this.left / 60), s = Math.floor(this.left % 60);
    var motes = []; for (var j = 0; j < 14; j++) { var ph = (t * (0.05 + 0.012 * (j % 5)) + j * 0.173) % 1; motes.push({ style: 'left:' + (470 + (j * 97 % 340) + 14 * Math.sin(t * 0.8 + j)).toFixed(1) + 'px;top:' + (430 - 380 * ph).toFixed(1) + 'px;width:' + (2 + j % 3) + 'px;height:' + (2 + j % 3) + 'px;opacity:' + (Math.sin(ph * 3.1416) * 0.8).toFixed(2) }); }
    var tiers = this.TIER.map(function (x, i) { var mine = i === ti, lo = i === 0 ? 1 : self.TIER[i - 1][0] + 1; return { tap: self.onTier[i], name: x[3], nameStyle: 'color:' + (mine ? '#fff' : x[2]), places: mine ? '◀ YOU' : lo === x[0] ? '1' : lo + ' TO ' + x[0], dot: 'background:' + x[2] + ';box-shadow:0 0 ' + (mine ? 10 : 4) + 'px ' + x[2], style: 'top:' + (268 + i * 15.5) + 'px' }; });
    var boards = this.BOARD.map(function (x, i) { var on = b === i; return { tap: self.onBoard[i], name: x[0], say: x[1], place: '#' + self.rank(i), placeStyle: 'color:' + (on ? '#2A1406' : '#FFE7A0'), nameStyle: 'color:' + (on ? '#2A1406' : '#FFE7A0'), sayStyle: 'color:' + (on ? '#4A2A06' : '#A9BBDB'), style: 'top:' + (30 + i * 50) + 'px;' + (on ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 60%,#D98A10);border:2px solid #2A1406;box-shadow:0 3px 0 #7A4A08,0 0 16px rgba(255,190,60,.5)' : 'background:rgba(255,255,255,.045);border:1px solid rgba(255,214,130,.25)') }; });
    var soft = 'background:rgba(255,255,255,.06);color:#7F8FB4;border:1.5px solid rgba(127,143,180,.4)';
    return {
      tabs: this.tabs, plates: plates, dais: dais, top: top, names: names, motes: motes, tiers: tiers, boards: boards,
      skyStyle: 'opacity:' + (0.7 + 0.2 * Math.sin(t * 0.9)).toFixed(2), burstStyle: 'transform:rotate(' + (t * 1.6 % 360).toFixed(2) + 'deg)',
      bezelStyle: 'background:repeating-conic-gradient(from ' + (-foc * 360 / 47).toFixed(2) + 'deg,rgba(255,226,150,.75) 0 0.7deg,rgba(255,226,150,0) 0.7deg ' + (360 / 47).toFixed(3) + 'deg)',
      needleStyle: 'transform-origin:50% 0;transform:rotate(' + (-mePhi * 180 / Math.PI).toFixed(2) + 'deg)',
      gapStyle: none, gapChip: (b === 0 ? this.fmt(gap, 0) : unit(gap + 1).toUpperCase()) + ' TO PASS ▶',
      upTap: this.onUp, upStyle: this.focusTo <= 4 ? 'opacity:.35' : '', downTap: this.onDown, downStyle: this.focusTo >= K.places ? 'opacity:.35' : '', backTap: this.onBack, backStyle: onMe ? soft : 'background:#FFC440;color:#2A1406;border:2px solid #2A1406;box-shadow:0 0 12px rgba(255,196,64,.7)',
      countCap: 'COUNTED AGAIN IN ' + m + ':' + (s < 10 ? '0' : '') + s, countBar: 'width:' + (100 * (1 - this.left / K.recount)).toFixed(1) + '%',
      meRank: '#' + me, meStyle: 'transform:scale(' + (1 + 0.28 * cl(1 - (c - this.passAt) / 600)).toFixed(3) + ')', meTier: this.TIER[ti][1], meTierStyle: 'background:' + this.TIER[ti][2] + '2E;color:' + this.TIER[ti][2] + ';border:1.5px solid ' + this.TIER[ti][2], meVal: this.fmt(this.mine[b], b), meUnit: b === 0 ? 'BOUNTY' : b === 1 ? 'OF ' + K.arcs + ' ARCS' : this.mine[2] === 1 ? 'REBIRTH' : 'REBIRTHS',
      rivalName: above.name.toUpperCase(), rivalSay: b === 0 ? this.fmt(gap, 0) + ' ahead. ' + (wins <= 1 ? 'One good fight does it.' : 'About ' + wins + ' wins.') : gap === 0 ? 'Level with you, but first.' : unit(gap) + ' ahead of you.',
      nextTitle: nx ? nx[1] : this.TIER[ti][1], nextStyle: 'color:' + (nx ? nx[2] : this.TIER[ti][2]), nextSay: nx ? upSteps + (upSteps === 1 ? ' place up. ' : ' places up. ') + nx[4] : this.TIER[ti][4],
      demoTap: this.onDemo, demoText: B[4], demoSub: B[5],
      passStyle: pk < 0.01 ? none : 'opacity:' + cl(pk * 4).toFixed(2) + ';transform:scale(' + (1 + 0.3 * cl(1 - (c - this.passAt) / 260)).toFixed(3) + ')', passTitle: this.passTitle, passSub: this.passSub,
      promoStyle: !this.promo || prk < 0 || prk > 3000 ? none : 'opacity:' + cl(Math.min(prk / 200, (3000 - prk) / 500)).toFixed(2) + ';transform:scaleY(' + cl(0.2 + prk / 220).toFixed(3) + ')', promoBand: this.promo ? 'background:linear-gradient(90deg,' + this.promo[2] + '00,' + this.promo[2] + 'D0 28%,' + this.promo[2] + 'D0 72%,' + this.promo[2] + '00);box-shadow:0 0 60px ' + this.promo[2] : '', promoTitle: this.promo ? this.promo[1] : '', promoSub: this.promo ? this.promo[5] : '',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
