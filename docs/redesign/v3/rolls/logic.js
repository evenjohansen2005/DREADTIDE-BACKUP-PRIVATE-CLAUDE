class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    var self = this, i;
    this.A = __ASSETS__;
    this.mx = 0; this.my = 0; this.sx = 0; this.sy = 0; this.seq = 0; this.toastList = []; this.sparkList = [];
    // rarities, rarest last: name, colour, base chance in percent (the game's Pools.RarityRates)
    this.R = [['COMMON', '#C9D2E3', 53.9], ['UNCOMMON', '#5BE08A', 25], ['RARE', '#4DA8FF', 14], ['EPIC', '#B77BFF', 5], ['LEGENDARY', '#FFC440', 1.5], ['MYTHICAL', '#FF4A4A', 0.5], ['SECRET', '#FF7AE0', 0.1]];
    var F = this.A.fruit, I = this.A.icon || {};
    // what can come out: [name, rarity 0..6, what it does in plain words, picture]
    this.pool = {
      fruit: [['Bomb Fruit', 0, '+12% damage', F.bomb], ['Slip Fruit', 0, '+12% damage, 4% of enemy hits miss', F.slip], ['Bubble Fruit', 1, '+24% damage, +8% defense', F.bubble], ['Ice Fruit', 2, '+36% damage, 10% of enemy hits miss', F.ice], ['Lightning Fruit', 2, '+34% damage, you strike first more often', F.lightning], ['Sand Fruit', 2, '+38% damage, +8% critical hits', F.sand],
        ['Flame Fruit', 3, '+58% damage, +10% critical hits', F.flame], ['Phoenix Fruit', 3, '+50% damage, +40% health', F.phoenix], ['Gravity Fruit', 3, '+55% damage, +10% defense', F.gravity], ['Mochi Fruit', 3, '+54% damage, +10 defense', F.mochi], ['Smoke Fruit', 3, '+65% damage, +10% defense', F.smoke],
        ['Shadow Fruit', 4, '+126% damage, +110% health', F.shadow], ['Heaven Fruit', 4, '+123% damage, +106% health', F.heaven], ['Flame Fruit: Awakened', 5, '+130% damage, +120% health', F.flame], ['Phoenix Fruit: Awakened', 5, '+115% damage, +145% health', F.phoenix], ['Sun God Fruit', 6, '+156% damage, +150% health', F.heaven]],
      style: [['Brawler', 0, '+8% damage, you strike first more often', I.style], ['Kick Boxing', 0, '+9% damage, +4 speed', I.style], ['Impact Fist', 1, '+20% damage', I.style], ['Seafist Style', 2, '+32% damage, +5% defense', I.style], ['Electro Mastery', 3, '+58% damage, +8% critical hits', I.style], ['Supreme Swordsmanship', 4, '+82% damage, +20% critical hits', I.style], ["Sea King's Will", 5, '+122% damage, +108% health', I.style], ['Void Blade', 6, '+142% damage, +134% health', I.style]],
      weapon: [['Cutlass', 0, '+8% damage, +3% critical hits', I.weapon], ['Pipe', 0, '+9% damage, you strike first more often', I.weapon], ['Dual Katana', 1, '+18% damage, +6% critical hits', I.weapon], ['Dragon Trident', 2, '+30% damage, +6% critical hits', I.weapon], ["Admiral's Blade", 3, '+52% damage, harder to dodge', I.weapon], ['Crystal Claw', 4, '+84% damage, +20% critical hits', I.weapon], ['Leopard Claws', 4, '+100% damage, +16% critical hits', I.weapon], ['Magma Fist', 6, '+186% damage, harder to dodge', I.weapon]],
      blood: [['Pirate Blood', 0, '+10% damage, +6% health', I.blood], ['Marine Blood', 0, '+6% damage, +10% health', I.blood], ['Hunter Blood', 1, '+20% damage, +16% health', I.blood], ['Giantblood', 2, '+28% damage, +42% health', I.blood], ['Warborn Line', 3, '+58% damage, +52% health', I.blood], ['Will of Fate', 4, '+82% damage, +78% health', I.blood], ['Dawnborn', 5, '+112% damage, +118% health', I.blood], ["Conqueror's Flame", 6, '+154% damage, +149% health', I.blood]]
    };
    // the damage number in each text is what "better than yours" compares
    Object.keys(this.pool).forEach(function (k) { self.pool[k].forEach(function (it) { it[4] = parseInt((it[2].match(/\+(\d+)% damage/) || [0, 0])[1], 10); }); });
    this.kinds = [['fruit', 'FRUIT', 'Devil fruit', 'fruit'], ['style', 'STYLE', 'Fighting style', 'style'], ['weapon', 'WEAPON', 'Weapon', 'weapon'], ['blood', 'BLOODLINE', 'Bloodline', 'bloodline']];
    this.kind = 'fruit';
    var first = this.props.player === 'first time';
    this.tokens = first ? { fruit: 1, style: 0, weapon: 0, blood: 0 } : { fruit: 37, style: 12, weapon: 9, blood: 6 };
    this.noRare = first ? { fruit: 0, style: 0, weapon: 0, blood: 0 } : { fruit: 43, style: 11, weapon: 4, blood: 2 };   // rolls since anything Rare or better (this is the luck)
    this.noLeg = first ? { fruit: 0, style: 0, weapon: 0, blood: 0 } : { fruit: 38, style: 21, weapon: 9, blood: 6 };    // rolls since a Legendary or better (certain at 50)
    this.have = { fruit: { eq: this.pool.fruit[first ? 0 : 3], stash: [first ? null : this.pool.fruit[2], null] }, style: { eq: this.pool.style[first ? 0 : 2], stash: [null, null] }, weapon: { eq: this.pool.weapon[first ? 0 : 2], stash: [null, null] }, blood: { eq: this.pool.blood[first ? 0 : 1], stash: [null, null] } };
    this.found = first ? { fruit: { 'Bomb Fruit': 1 }, style: { 'Brawler': 1 }, weapon: { 'Cutlass': 1 }, blood: { 'Pirate Blood': 1 } } : { fruit: { 'Bomb Fruit': 1, 'Slip Fruit': 1, 'Bubble Fruit': 1, 'Ice Fruit': 1, 'Sand Fruit': 1 }, style: { 'Brawler': 1, 'Kick Boxing': 1, 'Impact Fist': 1 }, weapon: { 'Cutlass': 1, 'Dual Katana': 1 }, blood: { 'Pirate Blood': 1, 'Marine Blood': 1 } };
    // the first rolls on this board are set, so a short look shows the range; after that it is the real odds.
    // A first-time player's first roll is set to beat the starter fruit (the game has a first-roll flag for this).
    this.script = first ? [2] : [0, 2, 1, 3, 0];
    this.coach = first ? 1 : 0;
    this.stage = 'idle'; this.ts = 0; this.result = null; this.tell = 0; this.cp = 0; this.dur = 1; this.hold = 0; this.better = false; this.isNew = false; this.pop = 0; this.shakeAmp = 0; this.pityPulse = 0; this.arriveAt = -9999; this.choice = ''; this.run = null; this.fast = 0; this.newPop = ''; this.newAt = -9999; this.sum = null;
    this.speed = 'quick'; this.stopOn = 'better'; this.dailyReady = !first; this.dailyAt = 0;
    this.seed = 20261208;
    this.feed = [['Mira_77', 'Heaven Fruit', 4], ['xX_Kaido', 'Ice Fruit', 2], ['Tobi2014', 'Flame Fruit: Awakened', 5], ['sandwich_cat', 'Smoke Fruit', 3], ['NoobSlayer9', 'Shadow Fruit', 4], ['lil_luffy', 'Lightning Fruit', 2], ['QueenAnne', 'Sun God Fruit', 6]];
    this.pickKind = {};
    this.kinds.forEach(function (k) { self.pickKind[k[0]] = function () { if (self.stage !== 'idle' || self.kind === k[0]) return; self.kind = k[0]; self.arriveAt = self.now(); self.blip(300, 0.2, 'triangle', 0.05); self.forceUpdate(); }; });
    this.pickOpt = {};
    [['speed', 'show'], ['speed', 'quick'], ['speed', 'instant'], ['stopOn', 'better'], ['stopOn', 'epic']].forEach(function (o) { self.pickOpt[o[1]] = function () { self[o[0]] = o[1]; self.blip(420, 0.08, 'sine', 0.04); self.forceUpdate(); }; });
    this.onRoll = function () { self.startRoll(); };
    this.onRollMany = function () { self.startRun(); };
    this.onStop = function () { if (self.run) self.run.left = 0; };
    this.onTap = function (e) { if (e && e.preventDefault) e.preventDefault(); self.tapChest(); };
    this.onMore = function () { self.tokens[self.kind] += 5; self.say(640, 500, '+5 ROLLS', '#7BF0A4', 34); self.say(640, 548, 'in the game this opens the Robux prompt', '#C9D6EC', 15); self.blip(880, 0.25, 'triangle', 0.07); self.forceUpdate(); };
    this.onDaily = function () { if (!self.dailyReady) return; self.dailyReady = false; self.dailyAt = self.now(); self.tokens[self.kind]++; self.say(640, 500, '+1 FREE ROLL', '#7BF0A4', 32); self.blip(880, 0.25, 'triangle', 0.07); self.forceUpdate(); };
    this.onSumOk = function () { self.sum = null; self.stage = 'idle'; self.arriveAt = self.now(); self.forceUpdate(); };
    this.onChoice = { equip: function () { self.decide('equip'); }, stash: function () { self.decide('stash'); }, go: function () { self.decide('go'); } };
    var s2 = 7, rnd = function () { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
    this.motes = [];
    for (i = 0; i < 22; i++) { var d = (1.5 + rnd() * 2.5).toFixed(1); this.motes.push({ style: 'position:absolute;left:' + Math.round(520 + rnd() * 240) + 'px;top:' + Math.round(140 + rnd() * 330) + 'px;width:' + d + 'px;height:' + d + 'px;border-radius:50%;background:#EAF0FF;box-shadow:0 0 6px #C9D8FF;--o:' + (0.3 + rnd() * 0.6).toFixed(2) + ';opacity:0;animation:mote ' + (5 + rnd() * 6).toFixed(1) + 's linear ' + (-rnd() * 10).toFixed(1) + 's infinite' }); }
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 3 ? '#FFC440' : '#A8B8D2') }; });
    this.onMove = function (e) { var r = e.currentTarget.getBoundingClientRect(); self.mx = ((e.clientX - r.left) / r.width - 0.5) * 2; self.my = ((e.clientY - r.top) / r.height - 0.5) * 2; };
  }
  now() { return performance.now() - (this.t0p || performance.now()); }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  say(x, y, text, color, size) { this.toastList.push({ id: ++this.seq, x: x, y: y, text: text, color: color || '#FFE07A', size: size || 30, t: this.now() }); }
  blip(freq, dur, type, vol) {
    if (this.props.sound === false || this.fast === 2) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      this.ac = this.ac || new AC();
      var o = this.ac.createOscillator(), g = this.ac.createGain(), n = this.ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, n);
      g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
      o.connect(g); g.connect(this.ac.destination); o.start(n); o.stop(n + dur);
    } catch (err) {}
  }
  // luck: a dry spell without a Rare raises Rare, Epic and Legendary (the game's Pools.LuckLevels); Mythical and Secret never move
  luck() { var n = this.noRare[this.kind]; return n >= 200 ? 3 : n >= 130 ? 2.5 : n >= 80 ? 2 : n >= 40 ? 1.5 : 1; }
  nextLuck() { var n = this.noRare[this.kind], steps = [40, 80, 130, 200]; for (var i = 0; i < 4; i++) if (n < steps[i]) return steps[i] - n; return 0; }
  rates() {
    var m = this.luck(), r = this.R.map(function (x) { return x[2]; });
    r[1] *= 1 + (m - 1) / 2; r[2] *= m; r[3] *= m; r[4] *= m;
    r[0] = Math.max(0, 100 - r[1] - r[2] - r[3] - r[4] - r[5] - r[6]);
    return r;
  }
  fated() { return this.noLeg[this.kind] >= 49; }
  // one draw. The tell on screen only ever shows what this returns: it never teases a rarity that is not coming
  draw() {
    var k = this.kind, forced = { 'Epic': 3, 'Legendary': 4, 'Mythical': 5, 'Secret': 6 }[this.props.nextRoll], rar;
    if (forced !== undefined) rar = forced;
    else if (this.fated()) rar = 4;
    else if (this.script.length && !this.run) rar = this.script.shift();
    else { var r = this.rates(), x = this.rand() * 100, acc = 0; rar = 0; for (var i = 6; i >= 0; i--) { acc += r[i]; if (x < acc) { rar = i; break; } } }
    var fit = this.pool[k].filter(function (it) { return it[1] === rar; });
    while (!fit.length && rar > 0) { rar--; fit = this.pool[k].filter(function (it) { return it[1] === rar; }); }
    var it = fit[Math.floor(this.rand() * fit.length)];
    this.tokens[k]--; this.noLeg[k] = it[1] >= 4 ? 0 : this.noLeg[k] + 1; this.noRare[k] = it[1] >= 2 ? 0 : this.noRare[k] + 1; this.pityPulse = 1;
    return it;
  }
  // fast: 0 = the full show, 1 = quick, 2 = instant
  begin(it, fast) {
    this.result = it; this.better = it[4] > this.have[this.kind].eq[4]; this.isNew = !this.found[this.kind][it[0]]; this.fast = fast;
    this.stage = 'charge'; this.ts = this.now(); this.tell = 0; this.cp = 0; this.hold = 0;
    // rarer ones take longer to open: the wait is part of it
    this.dur = fast === 2 ? 0.07 : fast === 1 ? 0.24 + 0.05 * it[1] : 1.15 + 0.36 * it[1];
    this.blip(200, 0.25, 'sine', 0.05);
  }
  startRoll() {
    var k = this.kind;
    if (this.stage !== 'idle') return;
    if (this.tokens[k] <= 0) { this.say(640, 500, 'NO ROLLS LEFT HERE', '#FF9A9D', 24); this.forceUpdate(); return; }
    this.run = null; if (this.coach === 1) this.coach = 2; this.begin(this.draw(), 0);
  }
  // every roll you have here, at the chosen speed, until something is worth stopping for
  startRun() {
    var k = this.kind;
    if (this.stage !== 'idle') return;
    if (this.tokens[k] <= 0) { this.say(640, 500, 'NO ROLLS LEFT HERE', '#FF9A9D', 24); this.forceUpdate(); return; }
    this.run = { left: this.tokens[k], n: 0, tally: [0, 0, 0, 0, 0, 0, 0], best: null };
    this.next();
  }
  next() { this.run.left--; this.begin(this.draw(), this.speed === 'show' ? 0 : this.speed === 'quick' ? 1 : 2); }
  // a long run never throws away something you would want to see: anything stronger, any Mythical or Secret, any new Legendary
  worthStopping(it) { return it[4] > this.have[this.kind].eq[4] || it[1] >= 5 || (it[1] >= 4 && this.isNew) || (this.stopOn === 'epic' && it[1] >= 3); }
  // tapping the chest: starts a roll, or opens it faster while it is shaking
  tapChest() {
    var t = this.now();
    if (this.stage === 'idle') { this.startRoll(); return; }
    if (this.stage !== 'charge' || this.fast || t < this.hold) return;
    this.cp = Math.min(0.999, this.cp + 0.075); this.pop = Math.max(this.pop, 0.7); this.shakeAmp = Math.max(this.shakeAmp, 5);
    for (var i = 0; i < 5; i++) this.sparkList.push({ id: ++this.seq, t0: t, a: this.rand() * 6.2832, v: 160 + this.rand() * 220 });
    this.blip(500 + this.cp * 500, 0.07, 'square', 0.035);
  }
  decide(what) {
    if (this.stage !== 'reveal') return;
    var h = this.have[this.kind], it = this.result;
    if (what === 'equip') { var old = h.eq; h.eq = it; var free = h.stash[0] ? (h.stash[1] ? -1 : 1) : 0; if (free >= 0) h.stash[free] = old; this.say(170, 150, 'NOW YOURS', '#7BF0A4', 26); this.blip(880, 0.2, 'triangle', 0.07); if (this.coach === 3) { this.coach = 4; this.tokens[this.kind] += 3; } }
    else if (what === 'stash') { var slot = h.stash[0] ? (h.stash[1] ? (h.stash[0][4] <= h.stash[1][4] ? 0 : 1) : 1) : 0; h.stash[slot] = it; this.say(170, 300, 'STASHED', '#FFE07A', 24); this.blip(660, 0.18, 'triangle', 0.06); }
    else this.blip(180, 0.12, 'sine', 0.04);
    this.choice = what; this.stage = 'leave'; this.ts = this.now();
  }
  learn(it) { var f = this.found[this.kind]; if (!f[it[0]]) { f[it[0]] = 1; this.newPop = it[0]; this.newAt = this.now(); } }
  componentDidMount() {
    this.setup();
    var self = this; this.t0p = performance.now(); this.arriveAt = 0; this.last = 0;
    this.pre = [];
    if (typeof Image !== 'undefined') { var urls = [this.A.chest.s, this.A.chest.m, this.A.reveal.mythical, this.A.reveal.secret]; Object.keys(this.A.shrine).forEach(function (k) { urls.push(self.A.shrine[k]); }); urls.forEach(function (u) { if (!u) return; var im = new Image(); im.src = u; if (im.decode) im.decode().catch(function () {}); self.pre.push(im); }); }
    this.iv = setInterval(function () {
      var t = self.now(), dt = Math.min(0.1, (t - self.last) / 1000), e = (t - self.ts) / 1000, it = self.result, run = self.run; self.last = t;
      self.sx += (self.mx - self.sx) * 0.1; self.sy += (self.my - self.sy) * 0.1; self.pop *= 0.9; self.shakeAmp *= 0.86; self.pityPulse *= 0.9;
      if (self.stage === 'charge') {
        if (t >= self.hold) self.cp = Math.min(1, self.cp + dt / self.dur);
        // the light in the seam climbs one rarity at a time, slower near the top, and never past what is coming
        var want = Math.min(it[1], Math.floor(Math.pow(self.cp, 0.7) * (it[1] + 1)));
        if (want > self.tell) {
          self.tell = want; self.pop = 1; self.shakeAmp = 3 + 2.4 * want; self.blip(330 * Math.pow(1.19, want), 0.24, 'triangle', 0.06 + 0.008 * want);
          if (want >= 4 && !self.fast) { self.hold = t + 240; self.blip(1320, 0.3, 'sine', 0.05); }   // gold or better: the world stops for a blink
        }
        if (self.cp >= 1) {
          if (it[1] === 6 && !self.fast) { self.stage = 'hush'; self.ts = t; }
          else { self.stage = 'burst'; self.ts = t; self.shakeAmp = self.fast === 2 ? 2 : 10 + 3 * it[1]; self.blip(90, 0.4, 'sawtooth', 0.07); self.blip(520 * Math.pow(1.19, it[1]), 0.5, 'triangle', 0.08); }
        }
      } else if (self.stage === 'hush' && e >= 0.55) {
        self.stage = 'burst'; self.ts = t; self.shakeAmp = 30; self.blip(60, 0.7, 'sawtooth', 0.09); self.blip(1568, 0.8, 'triangle', 0.08); self.blip(2093, 0.9, 'sine', 0.06);
      } else if (self.stage === 'burst' && e >= (self.fast === 2 ? 0.05 : self.fast === 1 ? 0.22 : 0.5)) {
        self.learn(it);
        if (run) {
          run.n++; run.tally[it[1]]++; if (!run.best || it[4] > run.best[4]) run.best = it;
          if (self.worthStopping(it)) { self.run = null; self.fast = 0; self.stage = 'reveal'; self.ts = t; self.pop = 1; self.shakeAmp = 12; self.say(640, 96, self.better ? 'STOPPED: THIS BEATS YOURS' : 'STOPPED: A ' + self.R[it[1]][0] + ' ONE', self.R[it[1]][1], 34); self.sumTally = run; self.blip(784, 0.4, 'triangle', 0.07); }
          else if (run.left > 0 && self.tokens[self.kind] > 0) self.next();
          else { self.sum = run; self.run = null; self.fast = 0; self.stage = 'summary'; self.ts = t; self.result = null; self.blip(523, 0.3, 'triangle', 0.06); }
        } else {
          self.stage = 'reveal'; self.ts = t; self.pop = 1; if (self.coach === 2) self.coach = 3;
          if (it[1] >= 4) self.say(640, 96, it[1] === 6 ? 'A SECRET!' : it[1] === 5 ? 'MYTHICAL!' : 'LEGENDARY!', self.R[it[1]][1], 46);
        }
      } else if (self.stage === 'leave' && e >= 0.32) {
        self.stage = 'idle'; self.arriveAt = t; self.result = null; self.sumTally = null;
      }
      self.toastList = self.toastList.filter(function (b) { return t - b.t < 1300; });
      self.sparkList = self.sparkList.filter(function (b) { return t - b.t0 < 420; });
      self.setState({ t: t });
    }, 33);
  }
  componentWillUnmount() { clearInterval(this.iv); }
  renderVals() {
    this.setup();
    var self = this, st = this.state || {}, t = st.t || 0, k = this.kind, it = this.result, e = (t - this.ts) / 1000, run = this.run, i;
    var px = function (v) { return v.toFixed(1) + 'px'; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); }, smooth = function (v) { v = clamp(v); return v * v * (3 - 2 * v); }, none = 'display:none';
    // where the chest stands: on each shrine's pedestal (the y of the pedestal top, in board pixels)
    var PY = { fruit: 458, style: 452, weapon: 400, blood: 432 }[k], CX = 640, W = 400, CY = PY - 96;   // CY: centre of the chest picture
    var rar = it ? it[1] : 0, charging = this.stage === 'charge', isBurst = this.stage === 'burst', hushed = this.stage === 'hush', idle = this.stage === 'idle';
    var tellC = this.R[charging || hushed ? this.tell : 0][1], finalC = this.R[rar][1], fated = this.fated() && idle;
    var prism = function (c, on) { return on ? 'linear-gradient(120deg,#FF5A8A,#FFC440,#7BF0A4,#4DA8FF,#B77BFF,#FF5A8A)' : c; };
    var charge = charging ? this.cp : hushed ? 1 : 0, frozen = charging && t < this.hold;
    var arrive = clamp((t - this.arriveAt) / 380), land = arrive >= 1 ? Math.exp(-(t - this.arriveAt - 380) / 110) : 0, rattle = charging && !frozen ? Math.sin(t / 17) * (1 + 5 * charge) : 0, hop = charging ? -Math.abs(Math.sin(t / 90)) * 6 * charge - 10 * this.pop : 0;
    // which of the eight lid frames: shut, ajar while it shakes, flying open on the burst, open while you look at what came out
    var open = this.stage === 'reveal' || this.stage === 'leave' || this.stage === 'summary';
    var cf = idle ? 0 : charging || hushed ? (charge > 0.66 ? 2 : charge > 0.25 ? 1 : 0) : isBurst ? Math.min(7, 3 + Math.floor(e / 0.05)) : open ? 7 : 0;
    var frame = function (n) { return 'left:' + (-(n % 4) * W) + 'px;top:' + (-Math.floor(n / 4) * W) + 'px;width:' + (4 * W) + 'px;height:' + (2 * W) + 'px'; };
    var maskPos = function (n) { return ((n % 4) / 3 * 100).toFixed(2) + '% ' + (Math.floor(n / 4) * 100) + '%'; };
    var cx = CX - W / 2 + rattle, cy = CY - W / 2 + hop - 300 * (1 - arrive) * (1 - arrive), scl = 1 + 0.05 * charge + 0.05 * this.pop, sq = 'scale(' + (scl * (1 + 0.07 * land)).toFixed(3) + ',' + (scl * (1 - 0.09 * land)).toFixed(3) + ')';
    var leaving = this.stage === 'leave' ? clamp(e / 0.3) : 0;
    var chestBox = 'left:' + px(cx) + ';top:' + px(cy) + ';width:' + W + 'px;height:' + W + 'px;transform-origin:50% 78%;transform:' + sq + ';opacity:' + (Math.min(1, arrive * 3) * (1 - leaving)).toFixed(2) + (fated ? ';filter:drop-shadow(0 0 18px #FFC440) brightness(1.12)' : '');
    var M = this.A.chest.m, lightC = isBurst || open ? finalC : tellC, lightOn = cf >= 1 && !leaving;
    var chestLight = !M || !lightOn ? none : 'left:' + px(cx) + ';top:' + px(cy) + ';width:' + W + 'px;height:' + W + 'px;pointer-events:none;transform-origin:50% 78%;transform:' + sq + ';background:' + prism(lightC, (isBurst || open ? rar : this.tell) === 6) + ';-webkit-mask-image:url(' + M + ');mask-image:url(' + M + ');-webkit-mask-size:400% 200%;mask-size:400% 200%;-webkit-mask-position:' + maskPos(cf) + ';mask-position:' + maskPos(cf) + ';filter:drop-shadow(0 0 ' + (10 + 14 * this.pop).toFixed(0) + 'px ' + lightC + ') drop-shadow(0 0 22px ' + lightC + ') brightness(' + (1.3 + 0.7 * this.pop).toFixed(2) + ')';
    var chestShadow = 'left:' + px(CX - 130 * (0.5 + 0.5 * arrive)) + ';top:' + (PY - 14) + 'px;width:' + px(260 * (0.5 + 0.5 * arrive)) + ';height:30px;border-radius:50%;background:radial-gradient(closest-side,rgba(2,3,10,' + (0.6 * arrive * (1 - leaving)).toFixed(2) + '),rgba(2,3,10,0))';
    // the light pours up out of the open chest
    var beam = isBurst ? clamp(e / 0.18) : open ? 1 : charging ? 0.25 * charge * (this.tell > 0 ? 1 : 0.4) : 0, pillar = beam > 0.01 && this.fast !== 2 ? 'left:' + (CX - 150) + 'px;top:' + (PY - 470) + 'px;width:300px;height:420px;pointer-events:none;mix-blend-mode:screen;opacity:' + (beam * (open ? 0.55 : 0.9) * (1 - leaving)).toFixed(2) + ';background:linear-gradient(0deg,' + lightC + ',rgba(0,0,0,0) 92%);-webkit-mask-image:linear-gradient(90deg,rgba(0,0,0,0),#000 32%,#000 68%,rgba(0,0,0,0));mask-image:linear-gradient(90deg,rgba(0,0,0,0),#000 32%,#000 68%,rgba(0,0,0,0));transform:scaleX(' + (0.35 + 0.65 * beam).toFixed(2) + ')' : none;
    var big = 1 + 0.25 * rar, flashStyle = (isBurst && this.fast !== 2) || (this.stage === 'reveal' && e < 0.3) ? 'left:' + (CX - 330) + 'px;top:' + (CY - 360) + 'px;width:660px;height:660px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(closest-side,#FFFFFF,' + finalC + ' 38%,rgba(0,0,0,0) 72%);opacity:' + (isBurst ? Math.min(1, e / 0.06) * (1 - e / 0.9) * (this.fast ? 0.6 : 1) : 0.45 * (1 - e / 0.3)).toFixed(2) + ';transform:scale(' + (isBurst ? (0.3 + e * 2.4) * big : 1.5 * big).toFixed(2) + ')' : none;
    // the seal: fifty lights in an arch over the chest, one per roll since the last Legendary. Near the end it beats like a heart
    var seal = [], n50 = this.noLeg[k], SR = 208, SY = PY - 120, close = n50 >= 45 ? 0.5 + 0.5 * Math.sin(t / 160) : 0;
    for (i = 0; i < 50; i++) { var a = 3.1416 + (i + 0.5) / 50 * 3.1416, lit = i < n50, fresh = i === n50 - 1 && this.pityPulse > 0.2; seal.push({ style: 'position:absolute;left:' + px(CX + Math.cos(a) * SR - 3) + ';top:' + px(SY + Math.sin(a) * SR * 0.92 - 3) + ';width:6px;height:6px;border-radius:50%;background:' + (fresh ? '#FFFFFF' : lit ? '#FFC440' : 'rgba(200,215,255,.25)') + (lit ? ';box-shadow:0 0 ' + (8 + 10 * close).toFixed(0) + 'px #FFC440' : '') + ';transform:scale(' + (fresh ? 1 + 2 * this.pityPulse : lit ? 1 + 0.35 * close : 1).toFixed(2) + ');opacity:' + (open && this.stage !== 'summary' ? 0.3 : 1) }); }
    var sparks = this.sparkList.map(function (b) { var u = (t - b.t0) / 420, d = 60 + b.v * u * 0.42; return { style: 'position:absolute;left:' + px(CX + Math.cos(b.a) * d) + ';top:' + px(CY + 30 + Math.sin(b.a) * d * 0.7 + 120 * u * u) + ';width:' + px(10 - 8 * u) + ';height:3px;border-radius:2px;background:#FFFFFF;box-shadow:0 0 8px ' + tellC + ';transform:rotate(' + (b.a * 57.296).toFixed(0) + 'deg);opacity:' + (1 - u).toFixed(2) }; });
    // what came out: it rises out of the chest into the light
    var showItem = it && (this.stage === 'reveal' || this.stage === 'leave' || (isBurst && !this.fast && e > 0.2)), itemStyle = none, rays = none, halo = none, IY = PY - 250;
    if (showItem) {
      var u = isBurst ? smooth((e - 0.2) / 0.3) : 1, S = 180 * (0.25 + 0.75 * u) * (1 + 0.14 * this.pop), ix = CX, iy = (PY - 110) + (IY - (PY - 110)) * u + Math.sin(t / 700) * 5, op = 1, wob = this.stage === 'reveal' ? Math.sin(t / 420) * 4 : 0;
      if (this.stage === 'leave') { var q = smooth(e / 0.32); if (this.choice === 'equip') { ix = CX + (160 - CX) * q; iy = iy + (170 - iy) * q; S *= 1 - 0.65 * q; } else if (this.choice === 'stash') { ix = CX + (160 - CX) * q; iy = iy + (300 - iy) * q; S *= 1 - 0.7 * q; } else { op = 1 - q; iy += 60 * q; S *= 1 - 0.4 * q; } }
      itemStyle = 'left:' + px(ix - S / 2) + ';top:' + px(iy - S / 2) + ';width:' + px(S) + ';height:' + px(S) + ';object-fit:contain;opacity:' + op.toFixed(2) + ';transform:rotate(' + wob.toFixed(1) + 'deg);filter:drop-shadow(0 0 ' + (10 + 6 * rar).toFixed(0) + 'px ' + finalC + ') drop-shadow(0 10px 12px rgba(0,0,0,.55))';
      if (this.stage === 'reveal') {
        var RS = 280 + 46 * rar; rays = 'left:' + px(CX - RS) + ';top:' + px(IY - RS) + ';width:' + px(2 * RS) + ';height:' + px(2 * RS) + ';border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:' + (0.35 + 0.08 * rar).toFixed(2) + ';background:repeating-conic-gradient(from ' + (t / 40 % 360).toFixed(0) + 'deg,' + finalC + ' 0deg 7deg,rgba(0,0,0,0) 7deg 20deg);-webkit-mask-image:radial-gradient(closest-side,#000 18%,rgba(0,0,0,0) 78%);mask-image:radial-gradient(closest-side,#000 18%,rgba(0,0,0,0) 78%)' + (rar === 6 ? ';animation:hue 2.4s linear infinite' : '');
        halo = 'left:' + (CX - 150) + 'px;top:' + px(IY - 150) + ';width:300px;height:300px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(closest-side,' + finalC + 'AA,rgba(0,0,0,0))';
      }
    }
    // the sky itself gives away the two rarest, before the chest opens
    var sky = it && !this.fast && ((rar >= 5 && (isBurst || this.stage === 'reveal' || hushed)) || (charging && this.tell >= 5)) ? 1 : 0;
    var focus = this.stage === 'reveal' ? 'filter:blur(3px) brightness(.7)' : charging && !this.fast ? 'filter:brightness(' + (1 - 0.25 * charge).toFixed(2) + ')' : 'filter:none';
    var shrines = this.kinds.map(function (x) { return { src: self.A.shrine[x[0]], style: 'opacity:' + (x[0] === k ? 1 : 0) + ';transition:opacity .5s,filter .35s;' + (x[0] === k ? focus : '') }; });
    var sk = this.shakeAmp, zoom = 1 + (this.fast ? 0 : 0.05 * charge + 0.012 * (charging ? this.tell : 0)) + (isBurst && !this.fast ? 0.07 * (1 - e / 0.5) : 0);
    var cam = 'transform:translate(' + (Math.sin(t / 21) * sk - this.sx * 10).toFixed(1) + 'px,' + (Math.cos(t / 16) * sk * 0.7 - this.sy * 6).toFixed(1) + 'px) scale(' + (zoom + sk * 0.0015).toFixed(4) + ')';
    var wash = idle || this.stage === 'summary' ? (fated ? 'background:radial-gradient(520px 420px at 640px ' + CY + 'px,#FFC44038,rgba(0,0,0,0));mix-blend-mode:screen' : 'background:none') : 'background:radial-gradient(' + (520 + 60 * this.tell) + 'px ' + (420 + 50 * this.tell) + 'px at 640px ' + CY + 'px,' + (charging || hushed ? tellC : finalC) + (frozen ? '70' : '34') + ',rgba(0,0,0,0));mix-blend-mode:screen';
    var hush = hushed ? 'opacity:' + Math.min(0.94, e / 0.12 * 0.94).toFixed(2) : isBurst && rar === 6 && e < 0.12 && !this.fast ? 'opacity:' + (0.94 * (1 - e / 0.12)).toFixed(2) : 'opacity:0';
    // ---- what you could get: the rarest things here, in the light above the chest ----
    var rr = this.rates(), base = this.R.map(function (x) { return x[2]; }), fset = this.found[k];
    var per = {}; this.pool[k].forEach(function (x) { per[x[1]] = (per[x[1]] || 0) + 1; });
    var oneIn = function (x) { var p = rr[x[1]] / per[x[1]]; return '1 in ' + Math.round(100 / p).toLocaleString('en-US'); };
    var top = this.pool[k].slice().sort(function (p, q) { return q[4] - p[4]; }).slice(0, 4), spots = [[452, PY - 318], [540, PY - 372], [740, PY - 372], [828, PY - 318]];
    var prizes = top.map(function (x, n) {
      var c = self.R[x[1]][1], got = !!fset[x[0]], bobp = Math.sin(t / 900 + n * 1.7) * 5;
      return { img: x[3] || self.A.fruit.bomb, name: x[0].replace(' Fruit', '').replace(': Awakened', ' ✦').toUpperCase(), odds: got ? 'FOUND ✓' : oneIn(x), oddsStyle: 'color:' + (got ? '#7BF0A4' : c) + ';-webkit-text-stroke:2.5px #0A0C1C;paint-order:stroke fill', imgStyle: 'filter:drop-shadow(0 0 10px ' + c + ')' + (got ? '' : ' saturate(.85)'),
        style: 'position:absolute;left:' + (spots[n][0] - 55) + 'px;top:' + px(spots[n][1] + bobp) + ';width:110px;display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;transition:opacity .3s;opacity:' + (idle ? 1 : self.stage === 'reveal' ? 0.15 : 0.55) };
    });
    // ---- panels ----
    var h = this.have[k], cardOf = function (tag, x, main) {
      var c = x ? self.R[x[1]][1] : '#5B6B8C';
      return { tag: tag, tagStyle: 'color:' + (main ? '#FFE7A0' : '#A9BBDB'), img: x && x[3] ? x[3] : self.A.fruit.bomb, imgStyle: x && x[3] ? 'filter:drop-shadow(0 0 8px ' + c + '88)' : 'visibility:hidden', name: x ? x[0] : 'Empty', nameStyle: 'color:' + (x ? '#FFFFFF' : '#7F8DAA'), rar: x ? self.R[x[1]][0] : '', rarStyle: 'color:' + c, fx: x ? x[2] : 'Keep a spare here.',
        style: 'padding:' + (main ? '11px 14px' : '8px 14px') + ';border-radius:16px;background:rgba(8,10,24,.68);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);border:' + (main ? '2px solid ' + c : '1px solid rgba(160,185,230,.28)') + (main ? ';box-shadow:0 0 22px ' + c + '44' : '') + ';display:flex;flex-direction:column;gap:5px' };
    };
    var slots = [cardOf('YOU USE THIS', h.eq, true), cardOf('STASH 1', h.stash[0], false), cardOf('STASH 2', h.stash[1], false)];
    var nFound = 0, codex = this.pool[k].map(function (x) {
      var got = !!fset[x[0]], c = self.R[x[1]][1], fresh = self.newPop === x[0] ? clamp(1 - (t - self.newAt) / 900) : 0; if (got) nFound++;
      return { img: x[3] || self.A.fruit.bomb, imgStyle: got ? 'filter:drop-shadow(0 0 4px ' + c + ')' : 'filter:brightness(0);opacity:.55', style: 'width:25px;height:25px;padding:2px;border-radius:8px;border:1.5px solid ' + (got ? c : 'rgba(160,185,230,.22)') + ';background:' + (got ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.25)') + ';transform:scale(' + (1 + 0.9 * fresh).toFixed(2) + ')' + (fresh > 0 ? ';box-shadow:0 0 16px ' + c + ';z-index:2;position:relative' : '') };
    });
    // chances: a plain percent for the common ones, "1 in N" for the rare ones
    var rates = this.R.map(function (x, n) { var upd = rr[n] > base[n] + 0.001; return { name: x[0].charAt(0) + x[0].slice(1).toLowerCase(), pct: (rr[n] >= 10 ? rr[n].toFixed(0) + '%' : '1 in ' + Math.round(100 / rr[n]).toLocaleString('en-US')) + (upd ? ' ▲' : ''), dot: 'width:9px;height:9px;border-radius:50%;flex:none;background:' + x[1] + ';box-shadow:0 0 7px ' + x[1], nameStyle: 'color:' + x[1], pctStyle: 'color:' + (upd ? '#7BF0A4' : '#C9D6EC') }; }).reverse();
    var left50 = Math.max(1, 50 - this.noLeg[k]), nl = this.nextLuck(), lk = this.luck(), kn = this.kinds.filter(function (x) { return x[0] === k; })[0];
    var tabs4 = this.kinds.map(function (x) { var on = x[0] === k; return { pick: self.pickKind[x[0]], name: x[1], left: self.tokens[x[0]] + (on ? ' rolls left' : ' rolls'), aria: x[2] + ' shrine, ' + self.tokens[x[0]] + ' rolls left', nameStyle: 'color:' + (on ? '#2A1406' : '#EEF2F8'), style: 'min-width:128px;height:46px;padding:0 14px;border-radius:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border:' + (on ? '2.5px solid #4A2C04' : '1.5px solid rgba(160,185,230,.35)') + ';background:' + (on ? 'linear-gradient(180deg,#FFE7A0,#FFC93F 55%,#F0A21E)' : 'rgba(8,10,24,.66)') + (on ? ';box-shadow:0 0 20px rgba(255,196,64,.5)' : ';backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)') }; });
    var showCard = this.stage === 'reveal' && !!it, eq = h.eq, full = !!(h.stash[0] && h.stash[1]);
    var btn = function (id, text, note, primary) { return { pick: self.onChoice[id], text: text, note: note, aria: text + ': ' + note, textStyle: 'color:' + (primary ? '#2A1406' : '#EEF2F8'), noteStyle: 'color:' + (primary ? '#5A3A08' : '#B9C7E0'), style: 'min-width:128px;height:54px;padding:0 14px;border-radius:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:' + (primary ? '3px solid #4A2C04' : '2px solid rgba(160,185,230,.45)') + ';background:' + (primary ? 'linear-gradient(180deg,#FFE7A0,#FFC93F 48%,#F0A21E)' : 'rgba(10,12,28,.82)') + (primary ? ';box-shadow:0 5px 0 #4A2C04' : '') }; };
    var stashNote = full ? 'replaces your weakest spare' : 'keep it as a spare';
    var choices = it ? (this.better ? [btn('equip', 'USE IT', full ? 'yours is let go' : 'yours moves to the stash', true), btn('stash', 'STASH IT', stashNote, false), btn('go', 'LET GO', 'gone for good', false)] : [btn('go', 'LET GO', 'yours is stronger', true), btn('stash', 'STASH IT', stashNote, false), btn('equip', 'USE IT', 'swap anyway', false)]) : [];
    // a long run: counts per rarity while it goes, and a line at the end
    var tl = run || this.sum || this.sumTally, tally = tl ? this.R.map(function (x, n) { return { n: String(tl.tally[n]), dot: 'width:10px;height:10px;border-radius:50%;background:' + x[1] + ';box-shadow:0 0 8px ' + x[1], style: 'display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:10px;background:rgba(8,10,24,.8);border:1.5px solid ' + x[1] + (tl.tally[n] ? '' : ';opacity:.4') }; }) : [];
    var sm = this.sum, opt = function (id, text, on, aria) { return { pick: self.pickOpt[id], text: text, aria: aria, style: 'height:22px;padding:0 9px;border-radius:8px;font-size:10.5px;font-weight:900;letter-spacing:.3px;border:1.5px solid ' + (on ? '#FFC440' : 'rgba(160,185,230,.35)') + ';background:' + (on ? 'rgba(255,196,64,.22)' : 'rgba(8,10,24,.7)') + ';color:' + (on ? '#FFE7A0' : '#C9D6EC') }; };
    var opts = [opt('show', 'full show', this.speed === 'show', 'Roll all with the full show'), opt('quick', 'quick', this.speed === 'quick', 'Roll all quickly'), opt('instant', 'instant', this.speed === 'instant', 'Roll all instantly'), opt('better', 'stop if it beats mine', this.stopOn === 'better', 'Stop on anything better than mine'), opt('epic', 'or Epic and up', this.stopOn === 'epic', 'Also stop on anything Epic or better')];
    var fi = Math.floor(t / 5200) % this.feed.length, fu = (t % 5200) / 5200, fd = this.feed[fi];
    var toasts = this.toastList.map(function (b) { return { text: b.text, style: 'position:absolute;left:' + (b.x - 260) + 'px;top:' + b.y + 'px;width:520px;text-align:center;pointer-events:none;font-family:Luckiest Guy,cursive;font-size:' + b.size + 'px;color:' + b.color + ';-webkit-text-stroke:' + (b.size > 20 ? 3.5 : 2) + 'px #0A0C1C;paint-order:stroke fill;animation:floatUp 1.25s ease-out both' }; });
    var empty = idle && this.tokens[k] <= 0, dl = this.dailyReady ? 0 : Math.max(0, 86400 - (t - this.dailyAt) / 1000), hh = Math.floor(dl / 3600), mm = Math.floor(dl % 3600 / 60), ss = Math.floor(dl % 60), two = function (v) { return (v < 10 ? '0' : '') + v; };
    // first time here: one pointer at a time
    var cs = this.coach, coachText = cs === 1 ? 'Tap the chest. Your first roll is free.' : cs === 3 ? 'It beats your Bomb Fruit. Press USE IT.' : cs === 4 ? 'Now it is yours: you hit harder in every fight. Here are 3 more rolls.' : '', coachPos = cs === 1 ? [CX - 180, CY - 150] : cs === 3 ? [CX - 180, 398] : [CX - 300, PY - 300];
    return {
      move: this.onMove, roll: this.onRoll, rollMany: this.onRollMany, tap: this.onTap, more: this.onMore, daily: this.onDaily, stopRun: this.onStop, sumOk: this.onSumOk, motes: this.motes, tabs: this.tabs, tabs4: tabs4, slots: slots, rates: rates, seal: seal, toasts: toasts, choices: choices, shrines: shrines, sparks: sparks, codex: codex, tally: tally, prizes: prizes, opts: opts,
      cam: cam, wash: wash, hush: hush, skySrc: rar === 6 ? this.A.reveal.secret : this.A.reveal.mythical, skyStyle: 'opacity:' + sky,
      chestBox: chestBox, chestImg: frame(cf), sheetC: this.A.chest.s, chestLight: chestLight, chestShadow: chestShadow, pillar: pillar, flashStyle: flashStyle,
      tapStyle: (idle || charging) && !run ? 'left:' + (CX - 140) + 'px;top:' + (CY - 90) + 'px;width:280px;height:230px' : none,
      fatedStyle: fated ? 'left:' + (CX - 240) + 'px;top:' + (CY - 150) + 'px;width:480px;text-align:center;pointer-events:none;font-family:Luckiest Guy,cursive;font-size:22px;letter-spacing:1px;color:#FFE07A;-webkit-text-stroke:3px #2A1406;paint-order:stroke fill;transform:scale(' + (1 + 0.05 * Math.sin(t / 200)).toFixed(3) + ')' : none, fatedText: 'THIS CHEST HOLDS A LEGENDARY',
      hintStyle: charging && !this.fast ? 'left:' + (CX - 200) + 'px;top:' + (PY + 34) + 'px;width:400px;text-align:center;pointer-events:none;font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:3px;color:#EEF2F8;text-shadow:0 0 8px #05060E;opacity:' + (0.55 + 0.45 * Math.sin(t / 120)).toFixed(2) : none, hintText: 'TAP IT: IT OPENS FASTER',
      itemSrc: it && it[3] ? it[3] : this.A.fruit.bomb, itemStyle: itemStyle, rays: rays, halo: halo,
      feedWho: fd[0], feedItem: fd[1], feedItemStyle: 'font-weight:900;color:' + this.R[fd[2]][1], feedStyle: 'opacity:' + Math.min(1, fu / 0.06, (1 - fu) / 0.06).toFixed(2) + ';transform:translateY(' + (fu < 0.06 ? (1 - fu / 0.06) * 8 : 0).toFixed(1) + 'px)',
      foundText: nFound + ' OF ' + this.pool[k].length,
      pityLeft: String(left50), pityWord: left50 === 1 ? 'roll: the next one!' : 'rolls at most', pityBar: 'width:' + (this.noLeg[k] / 50 * 100).toFixed(1) + '%', pityPop: 'transform:scale(' + (1 + 0.25 * this.pityPulse + 0.12 * close).toFixed(3) + ')',
      luckText: lk.toFixed(1), luckNote: lk > 1 ? this.noRare[k] + ' rolls without a Rare: Rare, Epic and Legendary are ' + lk.toFixed(1) + ' times as likely.' + (nl ? ' More in ' + nl + '.' : '') : 'A dry spell raises it: ' + nl + ' more rolls without a Rare.',
      dailyText: this.dailyReady ? 'READY: TAKE IT' : 'next in ' + two(hh) + ':' + two(mm) + ':' + two(ss), dailyAria: this.dailyReady ? 'Take your free daily roll' : 'Free daily roll, not ready yet', dailyTagStyle: 'color:' + (this.dailyReady ? '#0B3A1E' : '#A9BBDB'), dailyTextStyle: 'color:' + (this.dailyReady ? '#0B2A16' : '#C9D6EC'),
      dailyStyle: 'width:100%;padding:9px 14px;border-radius:16px;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;border:' + (this.dailyReady ? '2.5px solid #0B3A1E' : '1px solid rgba(160,185,230,.28)') + ';background:' + (this.dailyReady ? 'linear-gradient(180deg,#B8FFD0,#5BE08A 55%,#2FB864)' : 'rgba(8,10,24,.68)') + (this.dailyReady ? ';box-shadow:0 0 ' + (14 + 8 * Math.sin(t / 250)).toFixed(0) + 'px rgba(91,224,138,.7)' : ';backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px)'),
      showCard: showCard, isNew: showCard && this.isNew, cardName: it ? it[0] : '', cardFx: it ? it[2] : '', cardRar: it ? this.R[rar][0] : '', cardRarStyle: 'color:#0A0C1C;background:' + prism(finalC, rar === 6) + ';box-shadow:0 0 18px ' + finalC,
      verdict: this.better ? 'BETTER THAN YOURS' : 'YOURS IS STRONGER', verdictStyle: this.better ? 'color:#0B2A16;background:#7BF0A4;box-shadow:0 0 18px rgba(123,240,164,.7)' : 'color:#C9D6EC;background:rgba(10,12,28,.82);border:1.5px solid rgba(160,185,230,.4)',
      compare: it ? '+' + it[4] + '% damage  ·  yours: +' + eq[4] + '%' : '',
      showRoll: idle && !empty, showEmpty: empty, showStop: !!run, runLeft: run ? String(run.left) : '', moreText: '5 MORE ' + kn[3].toUpperCase() + ' ROLLS', emptyNote: left50 + (left50 === 1 ? ' roll' : ' rolls') + ' from a certain Legendary here',
      rollText: 'ROLL', rollNote: 'or tap the chest · ' + this.tokens[k] + ' left here', allText: 'ROLL ALL ' + this.tokens[k], allNote: this.speed === 'show' ? 'one by one, the full show' : this.speed === 'quick' ? 'quick, stops on a win' : 'instant, stops on a win',
      showSummary: this.stage === 'summary' && !!sm, sumTitle: sm ? sm.n + ' ROLLS DONE' : '', sumText: sm ? 'Nothing beat your ' + eq[0] + '. Best was ' + sm.best[0] + ' (' + this.R[sm.best[1]][0].toLowerCase() + ', +' + sm.best[4] + '% damage). Every one of them moved the Legendary closer.' : '',
      showCoach: cs === 1 && idle || cs === 3 && this.stage === 'reveal' || cs === 4 && idle, coachText: coachText, coachStyle: 'left:' + px(coachPos[0]) + ';top:' + px(coachPos[1] + Math.sin(t / 260) * 4) + ';width:360px;text-align:center'
    };
  }
}
