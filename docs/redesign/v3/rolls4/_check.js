class DCLogic{}

class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {
 "fruits": "/_blob/ac13ad9727e135ea8bd12af5ce4caa02",
 "icons": "/_blob/790ce3ede204b6daab6bcddc4384a3cb",
 "blank": "/_blob/bd20ccc910100bce70599f2fba824d77",
 "glow": "/_blob/f45b22cb697c78f05a0f9a2e36ca1e81",
 "fx_fire": "/_blob/a29b56ae51457cc0c8ecee9c382a1dfa",
 "fx_sun": "/_blob/8dde5acb7e197890ad39f3c4ba94d150",
 "fx_dark": "/_blob/9d16b0294001872ff8af0407bc485cc5",
 "fx_mist": "/_blob/c8cdc47d0bcb105f01ee21dfb0f4ab62",
 "meta": {
  "bomb": [
   318,
   309,
   315,
   452
  ],
  "flower": [
   330,
   352,
   422,
   343
  ],
  "ice": [
   310,
   330,
   455,
   471
  ],
  "flame": [
   325,
   274,
   292,
   485
  ],
  "darkness": [
   319,
   342,
   544,
   387
  ],
  "lightning": [
   320,
   286,
   529,
   509
  ],
  "sungod": [
   320,
   326,
   521,
   515
  ]
 }
};
    // rarities, rarest last: word, colour, chance in percent (the game's Pools.RarityRates)
    this.R = [['COMMON', '#AAB2BE', 53.9], ['UNCOMMON', '#50D76E', 25], ['RARE', '#3C96FF', 14], ['EPIC', '#AF5AFF', 5], ['LEGENDARY', '#FFB428', 1.5], ['MYTHICAL', '#FF3C6E', 0.5], ['SECRET', '#FFFFFF', 0.1]];
    // one fruit per rarity, with its real stats, moves and passive from the game (docs/game/catalogs/rollables.md)
    // move: name, role (B basic, S setup, P payoff, D defense), % of your attack, what else it does
    this.items = [
      { key: 'bomb', name: 'Bomb Fruit', r: 0, dmg: 12, el: 'bomb', line: 'YOUR BODY IS A BOMB', stats: ['+12% DAMAGE'], moves: [['Bomb Fist', 'B', 130, 'No cooldown'], ['Detonate', 'P', 200, 'Burns for 3 turns']] },
      { key: 'flower', name: 'Flower Fruit', r: 1, dmg: 22, el: 'flower', line: 'HANDS BLOOM WHEREVER YOU LOOK', stats: ['+22% DAMAGE', '+6 ANTI-DODGE'], moves: [['Clutch', 'B', 140, 'No cooldown'], ['Seis Fleur', 'S', 155, 'Exposes for 3 turns'], ['Mil Fleur Stomp', 'P', 240, '+35% against Exposed']] },
      { key: 'ice', name: 'Ice Fruit', r: 2, dmg: 36, el: 'ice', line: 'A BODY OF ICE THAT FREEZES THE SEA', stats: ['+36% DAMAGE', '+10% DODGE'], moves: [['Ice Lance', 'S', 190, 'Bleeds for 3 turns'], ['Frozen Field', 'S', 0, 'Bleed and Slow'], ['Glacial Rush', 'P', 270, '+35% against Slowed or Bleeding']] },
      { key: 'flame', name: 'Flame Fruit', r: 3, dmg: 58, el: 'fire', line: 'A BODY OF FIRE', stats: ['+58% DAMAGE', '+10% CRIT'], moves: [['Flame Fist', 'S', 320, 'Burns for 3 turns'], ['Flame Pillar', 'S', 0, 'A burn that lasts 5 turns'], ['Inferno', 'P', 385, 'Burn and Expose at once'], ['Burning Will', 'P', 450, 'Costs 12% of your own HP']] },
      { key: 'darkness', name: 'Darkness Fruit', r: 4, dmg: 92, el: 'dark', line: 'IT PULLS EVERYTHING IN, EVEN LIGHT', stats: ['+92% DAMAGE', '+68% HP'], moves: [['Black Hole', 'D', 0, 'Expose, Break and Weaken'], ['Dark Vortex', 'P', 470, '+40% against Exposed or Broken'], ['Liberation', 'P', 490, 'Bleed, Burn and Poison'], ['Blood Pact', 'S', 0, 'Costs 20% HP: every weakness']] },
      { key: 'lightning', name: 'Lightning Fruit: Awakened', r: 5, dmg: 60, el: 'bolt', line: 'THE THUNDER GOD\'S POWER, AWAKENED', stats: ['+60% DAMAGE', '+22 SPEED', '+10% CRIT'], moves: [['200M Volt Strike', 'P', 380, 'Stuns for 1 turn'], ['Divine Thunderstrike', 'S', 390, 'Burn and Stun at once'], ['God\'s Mantra', 'D', 0, 'Focused, +20 dodge']], passive: 'LIGHTNING SPEED: you always act first.' },
      { key: 'sungod', name: 'Sun God Fruit', r: 6, dmg: 156, el: 'sun', line: 'THE MOST RIDICULOUS POWER IN THE WORLD', stats: ['+156% DAMAGE', '+150% HP'], moves: [['Drums of Freedom', 'D', 0, 'Barrier, Regen and Tempo'], ['Power Shift', 'S', 615, '+20 dodge for 3 turns'], ['Sun God\'s Fist', 'P', 725, 'Stun, Bleed and Expose'], ['Drums of Liberation', 'D', 0, 'No debuff can touch you'], ['Gatling', 'P', 800, 'Five punches of 160%']], passive: 'FREEDOM\'S BODY: heal 3% a turn, survive one killing blow.' }
    ];
    this.items.forEach(function (it, i) { it.i = i; });
    this.ROLE = { B: ['BASIC', '#9FB0CC'], S: ['SETUP', '#3CD2C8'], P: ['PAYOFF', '#FFB428'], D: ['DEFENSE', '#7BF0A4'] };
    this.EL = {   // two colours of the element, the wash it puts on the room
      bomb: ['#FF9A3A', '#3A1A08'], flower: ['#FF8FC0', '#4A1030'], ice: ['#BFE8FF', '#0A3A6A'], fire: ['#FFB03A', '#5A1202'],
      dark: ['#B06AFF', '#1A0238'], bolt: ['#FFE45A', '#3A2E02'], sun: ['#FFF0C0', '#6A4A08']
    };
    this.GROUPS = [6, 5, 6, 9, 8, 6, 2];          // how many fruits the game has of each rarity (42)
    this.base = 8000;                              // your damage before the fruit
    this.D = [460, 520, 600, 700, 860, 1100, 1400];
    var np = this.props.newPlayer === true;
    this.slots = np ? [-1, -1, -1] : [2, 1, -1];   // what you use, stash 1, stash 2
    this.pass2 = this.props.stash2 === true;
    this.found = {}; if (!np) { this.found[0] = 1; this.found[1] = 1; this.found[2] = 1; }
    this.tokens = np ? 1 : 697; this.rollsDone = np ? 0 : 212;
    this.cnt = np ? [0, 0, 0] : [12, 162, 462];    // rolls since a Legendary, a Mythical, a Secret
    this.singles = np ? [2] : [3, 0, 4]; this.batches = np ? [] : [[0, 1, 0, 0, 2, 0, 1, 0, 0, 4]];
    this.count = 1; this.speedMode = 0; this.weakMax = np ? -1 : 1; this.odds = false; this.sel = 0;
    this.stage = 'idle'; this.lots = []; this.L = 0; this.n = 1; this.res = null; this.clock = 0; this.freezeUntil = 0; this.lastReal = 0;
    this.at = 0; this.beatAt = 0; this.beatDur = 1; this.fastf = 1; this.stepAt = -9999; this.burstAt = -9999; this.swapAt = -9999; this.beatN = 0;
    this.shake = 0; this.flashV = 0; this.zoom = 0; this.spin = 0; this.seed = 20261209; this.armed = null; this.undoS = null; this.tip = null; this.isNew = false;
    this.el = null; this.moodAt = -9999; this.fxList = []; this.fxSeq = 0; this.boltList = []; this.boltAt = 0; this.placeTo = 0; this.better = false; this.shoutAt = -9999; this.unlock2At = -9999;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 3 ? '#FFC440' : '#A8B8D2') }; });
    this.onRoll = function () { self.start(); };
    this.onSkip = function () { if (self.stage === 'drop' || self.stage === 'climb' || self.stage === 'hush') self.fastf = 0.12; };
    this.onTap = [0, 1, 2].map(function (k) { return function () { self.tapCase(k); }; });
    this.onN = [1, 3, 5, 10].map(function (n) { return function () { self.count = n; self.tone(520 + n * 20, 0.05, 'triangle', 0.04); self.forceUpdate(); }; });
    this.onSpeed = function () { self.speedMode = (self.speedMode + 1) % 3; self.forceUpdate(); };
    this.onWeak = function () { self.weakMax = self.weakMax >= 2 ? -1 : self.weakMax + 1; self.forceUpdate(); };
    this.onPower = function () { self.odds = false; self.forceUpdate(); }; this.onOdds = function () { self.odds = true; self.forceUpdate(); };
    this.onUseSel = function () { self.useSel(); }; this.onDropSel = function () { self.dropSel(); };
    this.onStash = function () { self.choose(self.slots[1] < 0 || !self.pass2 || self.slots[2] >= 0 ? 1 : 2); };
    this.onGo = function () { self.letGo(); }; this.onUndo = function () { self.undo(); };
    this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null);
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  tone(freq, dur, type, vol, to) {
    if (this.props.sound === false) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; this.ac = this.ac || new AC();
      var o = this.ac.createOscillator(), g = this.ac.createGain(), n = this.ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + dur);
      g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
      o.connect(g); g.connect(this.ac.destination); o.start(n); o.stop(n + dur);
    } catch (e) {}
  }
  boom(dur, vol) {
    if (this.props.sound === false) return;
    try {
      var ac = this.ac; if (!ac) return;
      var len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      var s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      s.buffer = buf; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    } catch (e) {}
  }
  // what a fruit is worth to you: its hardest move, with the damage the fruit adds
  hitOf(it) { var top = 100; it.moves.forEach(function (m) { if (m[2] > top) top = m[2]; }); return this.base * (1 + it.dmg / 100) * top / 100; }
  fmt(v) { return v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(Math.round(v)); }
  luck() { var n = this.rollsDone; return n >= 200 ? 3 : n >= 130 ? 2.5 : n >= 80 ? 2 : n >= 40 ? 1.5 : 1; }    // the game's luck table
  rates() {   // the game's own rule: Rare to Legendary x luck, Uncommon half of the bonus, Mythical a quarter, the rest renormalised
    var m = this.luck(), a = this.R.map(function (r) { return r[2]; });
    if (m > 1) { a[2] *= m; a[3] *= m; a[4] *= m; a[1] *= 1 + (m - 1) * 0.5; a[5] *= 1 + (m - 1) * 0.25; }
    var rest = 100 - (a[1] + a[2] + a[3] + a[4] + a[5] + a[6]); a[0] = Math.max(1, rest);
    var tot = a.reduce(function (x, y) { return x + y; }, 0); return a.map(function (x) { return x / tot * 100; });
  }
  draw() {
    var x = this.rand() * 100, acc = 0, a = this.rates(), r = 0;
    for (var i = 0; i < 7; i++) { acc += a[i]; if (x < acc) { r = i; break; } }
    return r;
  }
  count1(r) {   // one roll made: the guarantees (Legendary at 50, Mythical at 200, Secret at 500) and the counters
    if (this.cnt[2] + 1 >= 500) r = 6; else if (this.cnt[1] + 1 >= 200) r = Math.max(r, 5); else if (this.cnt[0] + 1 >= 50) r = Math.max(r, 4);
    this.cnt = [r >= 4 ? 0 : this.cnt[0] + 1, r >= 5 ? 0 : this.cnt[1] + 1, r >= 6 ? 0 : this.cnt[2] + 1]; this.rollsDone++;
    return r;
  }
  setMood(el) {
    if (el === this.el) return;
    this.el = el; this.moodAt = this.clock; this.fxSeq++; this.boltList = [];
    var P = { bomb: ['fxrise', 10, ['#FF9A3A', '#FFD27A'], 3, 0], flower: ['fxfall', 18, ['#FF8FC0', '#FFD0E4', '#FF5FA0'], 10, 1], ice: ['fxfall', 30, ['#FFFFFF', '#CFEAFF'], 4, 0],
      fire: ['fxrise', 30, ['#FFD25A', '#FF7A1E', '#FFF1B0'], 4, 0], dark: ['fxin', 26, ['#B06AFF', '#6A2ACF', '#E0B8FF'], 4, 0], bolt: ['fxrise', 12, ['#FFF7B0', '#9FD4FF'], 3, 0], sun: ['fxrise', 26, ['#FFE9A0', '#FFFFFF', '#FFC440'], 4, 0] }[el];
    var out = [];
    if (P) for (var i = 0; i < P[1]; i++) {
      var col = P[2][i % P[2].length], sz = P[3] * (0.6 + this.rand() * 0.9), dur = (P[0] === 'fxin' ? 2.2 : 5) + this.rand() * 4, off = this.rand() * dur;
      var wrap, o = (0.35 + this.rand() * 0.55).toFixed(2);
      if (P[0] === 'fxin') { var a = this.rand() * 6.283, rr = 260 + this.rand() * 170; wrap = 'left:640px;top:310px;--x:' + (rr * Math.cos(a)).toFixed(0) + 'px;--y:' + (rr * 0.62 * Math.sin(a)).toFixed(0) + 'px;--o:' + o + ';animation:fxin ' + dur.toFixed(2) + 's ease-in -' + off.toFixed(2) + 's infinite'; }
      else wrap = 'left:' + (300 + this.rand() * 680).toFixed(0) + 'px;top:' + (P[0] === 'fxrise' ? 600 : -20) + 'px;--x:' + ((this.rand() - 0.5) * 160).toFixed(0) + 'px;--r:' + ((this.rand() - 0.5) * 720).toFixed(0) + 'deg;--o:' + o + ';animation:' + P[0] + ' ' + dur.toFixed(2) + 's linear -' + off.toFixed(2) + 's infinite';
      out.push({ wrap: wrap, dot: 'width:' + (P[4] ? sz * 1.5 : sz).toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:' + (P[4] ? '80% 10% 80% 10%' : '50%') + ';background:' + col + ';box-shadow:0 0 ' + (sz * 2).toFixed(0) + 'px ' + col });
    }
    this.fxList = out;
  }
  start() {
    if (this.stage !== 'idle' && this.stage !== 'pop') return;
    if (this.tokens < 1) { this.tokens += 10; this.tone(660, 0.12, 'triangle', 0.05); this.forceUpdate(); return; }   // out of rolls: the game sells packs here; this board hands you ten
    var n = Math.min(this.count, this.tokens), forced = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'].indexOf(this.props.nextRoll), res = [], batch = n > 1 && this.batches.length ? this.batches.shift() : null;
    this.tokens -= n; this.n = n;
    for (var i = 0; i < n; i++) {
      var r = batch && i < batch.length ? batch[i] : n === 1 && this.singles.length ? this.singles.shift() : this.draw();
      if (forced >= 0 && i === n - 1) r = forced;
      res.push(this.count1(r));
    }
    var best = 0; res.forEach(function (r, i) { if (r > res[best]) best = i; });
    var j = 0; this.lots = res.map(function (r, i) { return { r: r, main: i === best, open: false, openAt: 0, j: i === best ? -1 : j++ }; });
    this.res = this.items[res[best]]; this.L = 0; this.stage = 'drop'; this.at = this.clock; this.fastf = [1, 0.5, 0.12][this.speedMode];
    this.armed = null; this.undoS = null; this.tip = null; this.sel = 0; this.beatN = 0;
    this.tone(180, 0.25, 'sine', 0.06, 90);
  }
  beat() {
    var c = this.clock, L = this.L, mainR = this.res.r;
    if (mainR > L) {
      this.lots.forEach(function (l) { if (!l.open && l.r === L) { l.open = true; l.openAt = c; } });
      this.L = L + 1; this.stepAt = c; this.flashV = 0.22 + 0.07 * this.L; this.shake = 3 + 2 * this.L; this.zoom = 0.02 + 0.008 * this.L;
      this.freezeUntil = performance.now() + (40 + 16 * this.L) * (this.fastf < 0.5 ? 0 : 1);
      this.tone(330 * Math.pow(1.189, this.L), 0.22, 'triangle', 0.07); this.tone(660 * Math.pow(1.189, this.L), 0.3, 'sine', 0.04);
      this.beatAt = c; this.beatDur = this.D[this.L] * this.fastf;
    } else {
      this.lots.forEach(function (l) { if (!l.open) { l.open = true; l.openAt = c; } });
      if (mainR >= 5 && this.speedMode < 2) { this.stage = 'hush'; this.at = c; this.hushDur = (mainR === 6 ? 2700 : 1500) * (this.fastf < 0.5 ? 0.35 : 1); this.beatN = 0; this.setMood(null); }
      else this.burst();
    }
  }
  burst() {
    var c = this.clock, r = this.res.r, self = this;
    this.stage = 'burst'; this.at = c; this.burstAt = c; this.flashV = 1; this.shake = 8 + 4 * r; this.zoom = 0.05 + 0.02 * r;
    this.isNew = !this.found[this.res.i]; this.lots.forEach(function (l) { self.found[l.r] = 1; });
    this.setMood(this.res.el); this.boom(0.5 + 0.12 * r, 0.10 + 0.03 * r);
    for (var i = 0; i <= Math.min(r, 4); i++) (function (k) { setTimeout(function () { self.tone(523 * Math.pow(1.26, k), 0.35, 'triangle', 0.05); }, 60 + 70 * k); })(i);
    if (r >= 5) this.shoutAt = c + 500;
  }
  live() { return this.stage === 'show' && (this.clock - this.at) / 1000 > 0.55 + this.res.moves.length * 0.2 + 0.35; }
  arm(key) { var c = this.clock; if (this.armed && this.armed.k === key && c < this.armed.until) { this.armed = null; return true; } this.armed = { k: key, until: c + 3500 }; this.tone(220, 0.12, 'square', 0.03); this.forceUpdate(); return false; }
  choose(k) {
    if (!this.live()) return;
    if (k === 2 && !this.pass2) { this.say('Stash 2 comes with the Extra Stash Slot game pass.'); return; }
    var cur = this.slots[k];
    if (cur >= 0 && this.items[cur].r >= 2 && !this.arm('p' + k)) return;
    this.slots[k] = this.res.i; this.placeTo = k; this.stage = 'place'; this.at = this.clock; this.armed = null;
    this.undoS = cur >= 0 ? { kind: 'replace', slot: k, was: cur, item: this.res.i, until: this.clock + 8000 } : null;
    this.tone(784, 0.12, 'triangle', 0.06); this.tone(1046, 0.25, 'sine', 0.05);
  }
  letGo() {
    if (!this.live()) return;
    if (this.res.r >= 2 && !this.arm('go')) return;
    this.stage = 'gone'; this.at = this.clock; this.armed = null; this.undoS = { kind: 'gone', item: this.res.i, until: this.clock + 8000 };
    this.tone(300, 0.3, 'sine', 0.05, 120);
  }
  undo() {
    var u = this.undoS; if (!u || this.clock > u.until || (this.stage !== 'idle' && this.stage !== 'pop')) return;
    if (u.kind === 'drop') { this.slots[u.slot] = u.item; this.sel = u.slot; this.setMood(this.items[u.item].el); }
    else { if (u.kind === 'replace') this.slots[u.slot] = u.was; this.res = this.items[u.item]; this.stage = 'show'; this.at = this.clock - 6000; this.n = 1; this.lots = []; this.setMood(this.res.el); }
    this.undoS = null; this.tone(660, 0.15, 'triangle', 0.05);
  }
  say(text) { this.tip = { text: text, until: this.clock + 3200 }; this.forceUpdate(); }
  tapCase(k) {
    if (this.stage === 'show') { this.choose(k); return; }
    if (this.stage !== 'idle') return;
    if (k === 2 && !this.pass2) {
      if (this.clock - this.unlock2At < 4000) { this.pass2 = true; this.say('Unlocked on this board, so you can see it in use.'); }
      else { this.unlock2At = this.clock; this.say('STASH 2 is the Extra Stash Slot game pass. Tap again to see it unlocked.'); }
      return;
    }
    if (this.slots[k] < 0) { this.say(k === 0 ? 'You hold no fruit yet. Roll one.' : 'Empty. A fruit you roll can go here.'); return; }
    this.sel = k; this.armed = null; this.setMood(this.items[this.slots[k]].el); this.tone(520, 0.06, 'triangle', 0.04);
  }
  useSel() {
    if (this.stage !== 'idle' || this.sel === 0 || this.slots[this.sel] < 0) return;
    var a = this.slots[0]; this.slots[0] = this.slots[this.sel]; this.slots[this.sel] = a; this.sel = 0; this.swapAt = this.clock; this.armed = null;
    this.tone(660, 0.1, 'triangle', 0.06); this.tone(990, 0.2, 'sine', 0.05);
  }
  dropSel() {
    if (this.stage !== 'idle' || this.sel === 0 || this.slots[this.sel] < 0) return;
    var it = this.items[this.slots[this.sel]];
    if (it.r >= 2 && !this.arm('d' + this.sel)) return;
    this.undoS = { kind: 'drop', slot: this.sel, item: it.i, until: this.clock + 8000 }; this.slots[this.sel] = -1; this.sel = 0; this.armed = null;
    this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null); this.tone(300, 0.3, 'sine', 0.05, 120);
  }
  toIdle() { this.stage = 'idle'; this.lots = []; this.sel = 0; this.armed = null; this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null); }
  componentDidMount() {
    this.setup();
    var self = this, A = this.A; this.lastReal = performance.now();
    if (typeof Image !== 'undefined') [A.fruits, A.icons, A.blank, A.glow, A.fx_fire, A.fx_sun, A.fx_dark, A.fx_mist].forEach(function (u) { var im = new Image(); im.src = u; if (im.decode) im.decode().catch(function () {}); (self.pre = self.pre || []).push(im); });
    this.iv = setInterval(function () { self.tick(); }, 16);
  }
  componentWillUnmount() { clearInterval(this.iv); }
  tick() {
    var real = performance.now(), dt = Math.min(100, real - this.lastReal); this.lastReal = real;
    var sc = real < this.freezeUntil ? 0 : 1; this.clock += dt * sc;
    var c = this.clock, st = this.stage;
    this.shake *= Math.pow(0.86, dt / 33); this.flashV *= Math.pow(0.80, dt / 33); this.zoom *= Math.pow(0.90, dt / 33);
    var kick = Math.max(0, 1 - (c - this.stepAt) / 300);
    this.spin += (st === 'drop' || st === 'climb' || st === 'hush' ? 8 + 5 * this.L + 40 * kick * kick : 0) * dt * sc / 1000;
    if (st === 'drop' && c >= this.at + 380 * this.fastf) { this.stage = 'climb'; this.beatAt = c; this.beatDur = this.D[0] * this.fastf; }
    else if (st === 'climb' && c >= this.beatAt + this.beatDur) this.beat();
    else if (st === 'hush') {
      var hs = (c - this.at) / this.hushDur, marks = this.res.r === 6 ? [0.10, 0.20, 0.42, 0.52, 0.74, 0.84] : [0.2, 0.5, 0.8];
      if (this.beatN < marks.length && hs >= marks[this.beatN]) { this.beatN++; this.stepAt = c; this.shake = 6; this.tone(this.res.r === 6 ? 62 : 90, 0.3, 'sine', 0.16, 40); }
      if (hs >= 1) this.burst();
    }
    else if (st === 'burst' && c >= this.at + 520) {
      var cur = this.slots[0] >= 0 ? this.items[this.slots[0]] : null;
      this.better = !cur || this.hitOf(this.res) > this.hitOf(cur);
      if (!this.better && this.res.r <= this.weakMax) { this.stage = 'pop'; this.at = c; this.undoS = { kind: 'gone', item: this.res.i, until: c + 8000 }; } else { this.stage = 'show'; this.at = c; }
    }
    else if (st === 'pop' && c >= this.at + (this.n > 1 ? 1700 : 1100)) this.toIdle();
    else if ((st === 'place' && c >= this.at + 620) || (st === 'gone' && c >= this.at + 560)) this.toIdle();
    if (this.armed && c > this.armed.until) this.armed = null;
    if (this.tip && c > this.tip.until) this.tip = null;
    // lightning: a new set of bolts every so often
    if (c >= this.boltAt) {
      var on = this.el === 'bolt' || (st === 'hush' && this.res && this.res.r === 5), list = [];
      if (on && this.rand() < (st === 'idle' ? 0.5 : 0.9)) {
        var nb = st === 'idle' ? 1 : 3, red = st === 'hush';
        for (var b = 0; b < nb; b++) {
          var a0 = this.rand() * 6.283, x = 640 + 70 * Math.cos(a0), y = 300 + 60 * Math.sin(a0), len = 150 + this.rand() * 190, segs = 6;
          for (var s = 0; s < segs; s++) {
            var a = a0 + (this.rand() - 0.5) * 1.5, l = len / segs * (0.7 + this.rand() * 0.6), w = (3.4 - s * 0.35).toFixed(1);
            list.push({ style: 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + l.toFixed(0) + 'px;height:' + w + 'px;transform:rotate(' + (a * 57.3).toFixed(0) + 'deg);background:' + (red ? '#FFD0D8' : '#FFFFFF') + ';box-shadow:0 0 10px ' + (red ? '#FF2A55' : '#FFE45A') + ',0 0 22px ' + (red ? '#FF2A55' : '#6FB8FF') });
            x += l * Math.cos(a); y += l * Math.sin(a);
          }
        }
      }
      this.boltList = list; this.boltAt = c + (list.length ? 90 : 160 + this.rand() * (st === 'idle' ? 700 : 200));
    }
    this.setState({ t: c });
  }
  renderVals() {
    this.setup();
    var self = this, A = this.A, R = this.R, c = this.clock, t = c / 1000, st = this.stage, res = this.res, none = 'display:none';
    var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
    var clamp = function (x) { return Math.max(0, Math.min(1, x)); }, ease = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
    var odds = function (p) { var n = 100 / p; return '1 IN ' + (n >= 100 ? Math.round(n / 10) * 10 : n >= 10 ? Math.round(n) : n.toFixed(1)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var rates = this.rates(), es = (c - this.at) / 1000;
    var busy = st === 'drop' || st === 'climb' || st === 'hush';
    var selItem = this.slots[this.sel] >= 0 ? this.items[this.slots[this.sel]] : null;
    var inUse = this.slots[0] >= 0 ? this.items[this.slots[0]] : null;
    var showing = st === 'idle' ? selItem : busy ? null : res;                       // the fruit on the stage
    var col = showing ? R[showing.r][1] : '#FFC440', el = this.EL[this.el] || ['#FFC440', '#0A1128'];
    var stepP = Math.max(0, 1 - (c - this.stepAt) / 380), bs = (c - this.burstAt) / 1000;
    var CX = 640, CY = 304;

    // the fruit
    var hero = 'opacity:0', kHero = 1;
    if (showing) {
      var m = A.meta[showing.key], k0 = Math.min(286 / m[3], 420 / m[2]), x = CX, y = CY + 5 * Math.sin(t * 1.6), k = k0, op = 1, rot = 1.2 * Math.sin(t * 0.9);
      if (st === 'burst') { var p = clamp(es / 0.42); k = k0 * (p < 0.6 ? 1.3 * ease(p / 0.6) : 1.3 - 0.3 * ease((p - 0.6) / 0.4)); op = clamp(es / 0.08); }
      else if (st === 'show') k = k0 * (1 + 0.05 * Math.max(0, 1 - es / 0.3));
      else if (st === 'place') { var q = ease(es / 0.55); x = CX + (72 - CX) * q; y = CY + (150 + 136 * this.placeTo - CY) * q - 60 * Math.sin(Math.PI * q); k = k0 * (1 - 0.72 * q); op = 1 - clamp((es - 0.45) / 0.15); }
      else if (st === 'gone') { var g = clamp(es / 0.5); k = k0 * (1 - 0.5 * g); y = CY + 90 * g * g; op = 1 - g; rot = 30 * g; }
      else if (st === 'pop') { var pe = es / (this.n > 1 ? 1.7 : 1.1); k = k0 * 0.62 * (1 + 0.1 * Math.max(0, 1 - es / 0.2)); op = clamp((1 - pe) / 0.25); y = CY + 20; }
      else if (st === 'idle') k = k0 * (1 + 0.06 * Math.max(0, 1 - (c - Math.max(this.swapAt, this.moodAt)) / 260));
      kHero = k / k0;
      hero = 'background-image:url(' + A.fruits + ');background-size:2560px 1280px;background-position:-' + (showing.i % 4) * 640 + 'px -' + (showing.i >> 2) * 640 + 'px;transform-origin:' + m[0] + 'px ' + m[1] + 'px;transform:translate(' + (x - m[0]).toFixed(1) + 'px,' + (y - m[1]).toFixed(1) + 'px) scale(' + k.toFixed(3) + ') rotate(' + rot.toFixed(2) + 'deg);opacity:' + op.toFixed(2) + ';filter:drop-shadow(0 0 ' + (14 + 6 * Math.sin(t * 2)).toFixed(0) + 'px ' + rgba(col, 0.55) + ') drop-shadow(0 10px 12px rgba(0,0,0,.45))';
    }

    // the plain fruit, while a power takes it
    var blankBox = none, blankA = '', blankB = '', blankG = '';
    if (busy) {
      var fa = Math.floor(this.spin) % 24, fb = (fa + 1) % 24, mix = this.spin - Math.floor(this.spin), lc = R[Math.min(6, this.L)][1], dp = st === 'drop' ? ease(es / (0.38 * this.fastf)) : 1;
      var cell = function (f) { return 'background-image:url(' + A.blank + ');background-size:2304px 1536px;background-position:-' + (f % 6) * 384 + 'px -' + Math.floor(f / 6) * 384 + 'px'; };
      var hush = st === 'hush', jx = hush ? (this.rand() - 0.5) * 6 : 0, sq = st === 'drop' ? 1 + 0.12 * Math.sin(Math.PI * dp) : 1;
      blankBox = 'transform:translate(' + (CX - 199 + jx).toFixed(1) + 'px,' + (CY + 6 - 238 - 320 * (1 - dp)).toFixed(1) + 'px) scale(' + ((1.02 + 0.10 * stepP) * sq).toFixed(3) + ',' + ((1.02 + 0.10 * stepP) / sq).toFixed(3) + ');opacity:' + dp.toFixed(2) + ';filter:drop-shadow(0 0 ' + (10 + 26 * stepP + 6 * this.L).toFixed(0) + 'px ' + rgba(lc, 0.8) + ')';
      blankA = cell(fa); blankB = cell(fb) + ';opacity:' + mix.toFixed(2);
      var take = st === 'drop' ? 0 : hush ? 1 : clamp(this.L > 0 ? 1 : (c - this.beatAt) / this.beatDur * 1.2);
      blankG = '-webkit-mask-image:url(' + A.glow + ');mask-image:url(' + A.glow + ');-webkit-mask-size:2304px 1536px;mask-size:2304px 1536px;-webkit-mask-position:-' + (fa % 6) * 384 + 'px -' + Math.floor(fa / 6) * 384 + 'px;mask-position:-' + (fa % 6) * 384 + 'px -' + Math.floor(fa / 6) * 384 + 'px;background:' + (hush && res.r === 6 ? '#FFFFFF' : lc) + ';opacity:' + (take * (0.75 + 0.25 * Math.sin(t * 14))).toFixed(2) + ';clip-path:inset(' + ((1 - take) * 100).toFixed(0) + '% 0 0 0)';
    }

    // the dial under it
    var lit = busy ? this.L : showing ? showing.r : -1, dial = [], ticks = [];
    for (var i = 0; i < 7; i++) {
      var rx = 96 + 30 * i, ry = rx * 0.21, on = i <= lit, rc = R[i][1], pulse = busy && i === this.L ? stepP : 0, hb = st === 'hush' ? stepP : 0;
      dial.push({ style: 'left:' + (640 - rx) + 'px;top:' + (462 - ry).toFixed(1) + 'px;width:' + 2 * rx + 'px;height:' + (2 * ry).toFixed(1) + 'px;border:' + (on ? 2.5 : 1) + 'px solid ' + (on ? rc : 'rgba(255,196,64,.22)') + ';box-shadow:' + (on ? '0 0 ' + (8 + 22 * pulse + 14 * hb).toFixed(0) + 'px ' + rgba(rc, 0.9) + ',inset 0 0 ' + (6 + 16 * pulse).toFixed(0) + 'px ' + rgba(rc, 0.7) : 'none') + ';opacity:' + (on ? 0.95 : 0.55) });
    }
    for (var k2 = 0; k2 < 24; k2++) { var an = k2 / 24 * 6.283 + t * 0.06 * (busy ? 14 : 1); ticks.push({ style: 'left:' + (639 + 296 * Math.cos(an)).toFixed(1) + 'px;top:' + (458 + 62 * Math.sin(an)).toFixed(1) + 'px;background:#FFC440;opacity:' + (0.15 + 0.3 * (0.5 + 0.5 * Math.sin(an))).toFixed(2) }); }
    var shockS = function (d0, w) { var p = clamp((bs - d0) / 0.7); if (bs < d0 || p >= 1) return none; var rr = 80 + 520 * ease(p); return 'left:' + (640 - rr).toFixed(0) + 'px;top:' + (462 - rr * 0.21).toFixed(0) + 'px;width:' + (2 * rr).toFixed(0) + 'px;height:' + (2 * rr * 0.21).toFixed(0) + 'px;border:' + (w * (1 - p)).toFixed(1) + 'px solid ' + col + ';opacity:' + (1 - p).toFixed(2); };

    // the element behind and in front of the fruit
    var fxBack = [], fxFront = [], spr = function (sheet, x, y, sx, sy, ph, o, blend) { var f = Math.floor(t * 13 + ph) % 16; return { style: 'left:' + (x - 96) + 'px;top:' + (y - 256) + 'px;background-image:url(' + sheet + ');background-size:1536px 512px;background-position:-' + (f % 8) * 192 + 'px -' + (f >> 3) * 256 + 'px;transform:scale(' + sx + ',' + sy + ');opacity:' + o + (blend ? ';mix-blend-mode:screen' : '') }; };
    var elOn = !busy && showing ? clamp((c - this.moodAt) / 400) : 0, eo = function (v) { return (v * elOn).toFixed(2); };
    if (elOn > 0 && st !== 'place' && st !== 'gone' && st !== 'pop') {
      if (this.el === 'fire') { fxBack.push(spr(A.fx_fire, 566, 430, 1.35, 1.35, 0, eo(0.8), 1), spr(A.fx_fire, 640, 418, 1.7, 1.75, 5, eo(0.85), 1), spr(A.fx_fire, 716, 430, 1.35, 1.3, 11, eo(0.8), 1)); }
      else if (this.el === 'sun') { fxBack.push(spr(A.fx_sun, 540, 440, 1.6, 1.4, 0, eo(0.5), 1), spr(A.fx_sun, 640, 425, 2.2, 1.85, 6, eo(0.55), 1), spr(A.fx_sun, 742, 440, 1.6, 1.4, 12, eo(0.5), 1)); }
      else if (this.el === 'dark') { fxBack.push(spr(A.fx_dark, 560, 440, 2.0, 1.6, 0, eo(0.9), 0), spr(A.fx_dark, 640, 430, 2.4, 1.8, 7, eo(0.9), 0), spr(A.fx_dark, 724, 440, 2.0, 1.6, 12, eo(0.9), 0)); fxFront.push(spr(A.fx_dark, 600, 520, 2.6, 0.7, 3, eo(0.6), 0), spr(A.fx_dark, 690, 520, 2.6, 0.7, 10, eo(0.6), 0)); }
      else if (this.el === 'ice') { fxFront.push(spr(A.fx_mist, 560, 500, 2.8, 0.75, 2, eo(0.7), 1), spr(A.fx_mist, 720, 500, 2.8, 0.75, 9, eo(0.7), 1)); fxBack.push(spr(A.fx_mist, 640, 470, 2.6, 1.5, 5, eo(0.35), 1)); }
      else if (this.el === 'bomb') { fxBack.push(spr(A.fx_mist, 700, 170, 0.8, 0.9, 4, eo(0.35), 0)); }
    }

    // several at once: the others
    var minis = [];
    this.lots.forEach(function (l) {
      if (l.main) return;
      var x = l.j % 2 ? 930 : 350, y = 172 + (l.j >> 1) * 64, oc = R[l.r][1], cc = R[Math.min(6, self.L)][1], pop = l.open ? Math.max(0, 1 - (c - l.openAt) / 300) : 0, f = Math.floor(self.spin + l.j * 3) % 24;
      minis.push({
        ring: 'left:' + (x - 29) + 'px;top:' + (y - 29) + 'px;transform-origin:50% 50%;border:2px solid ' + (l.open ? oc : rgba(cc, 0.6)) + ';background:' + rgba(l.open ? oc : cc, l.open ? 0.16 : 0.06) + ';box-shadow:0 0 ' + (l.open ? 10 + 22 * pop : 6) + 'px ' + rgba(l.open ? oc : cc, 0.7) + ';transform:scale(' + (0.86 + 0.3 * pop).toFixed(2) + ')',
        pic: l.open ? 'left:' + (x - 32) + 'px;top:' + (y - 40) + 'px;background-image:url(' + A.icons + ');background-size:256px 128px;background-position:-' + (l.r % 4) * 64 + 'px -' + (l.r >> 2) * 64 + 'px;transform:scale(' + (0.86 + 0.3 * pop).toFixed(2) + ')'
          : 'left:' + (x - 33) + 'px;top:' + (y - 40) + 'px;background-image:url(' + A.blank + ');background-size:384px 256px;background-position:-' + (f % 6) * 64 + 'px -' + Math.floor(f / 6) * 64 + 'px',
        label: 'left:' + (x - 45) + 'px;top:' + (y + 27) + 'px;color:' + oc + ';opacity:' + (l.open ? 1 : 0), text: R[l.r][0]
      });
    });

    // words while it climbs, and for a weak one
    var rdOn = st === 'climb' || st === 'hush', rdL = Math.min(6, this.L), rdCol = R[rdL][1], cur0 = inUse ? inUse.r : -1, left = this.lots.filter(function (l) { return !l.open; }).length;
    var popOn = st === 'pop';
    // the name on top
    var plateOn = !!showing && st !== 'pop', nk = st === 'show' ? clamp(es / 0.3) : st === 'burst' ? 0 : 1, nm = showing ? showing.name.toUpperCase() : '';
    var slam = st === 'show' ? Math.max(0, 1 - es / 0.35) : 0;

    // right panel: what it does
    var pIt = showing || inUse, pc = pIt ? R[pIt.r][1] : '#8FA0C2', moves = [], stats = [];
    if (pIt) {
      pIt.moves.forEach(function (mv, i2) {
        var at2 = 0.5 + i2 * 0.2, k3 = st === 'show' ? clamp((es - at2) / 0.18) : 1, role = self.ROLE[mv[1]];
        moves.push({ style: 'top:' + (172 + i2 * 54) + 'px;border-color:' + role[1] + ';opacity:' + k3.toFixed(2) + ';transform:translateX(' + ((1 - k3) * 24).toFixed(0) + 'px)', role: role[0], roleStyle: 'color:' + role[1], name: mv[0], fx: mv[3], pct: mv[2] ? mv[2] + '%' : '', pctStyle: 'color:' + (mv[2] >= 600 ? '#FFFFFF' : mv[2] >= 380 ? '#FFE7A0' : '#EEF2F8') });
      });
      pIt.stats.forEach(function (s2) { stats.push({ text: s2, style: 'background:' + rgba(pc, 0.16) + ';color:' + pc + ';border:1px solid ' + rgba(pc, 0.5) }); });
    }
    var tEnd = pIt ? 0.5 + pIt.moves.length * 0.2 : 0, dk = st === 'show' ? clamp((es - tEnd) / 0.5) : 1;
    var myHit = inUse ? this.hitOf(inUse) : this.base, itHit = pIt ? this.hitOf(pIt) : this.base, isMine = pIt === inUse, shown = myHit + (itHit - myHit) * (1 - Math.pow(1 - dk, 3));
    var pctUp = Math.round((itHit / myHit - 1) * 100), up = itHit >= myHit;

    // odds
    var names = ['LEGENDARY', 'MYTHICAL', 'SECRET'], caps = [50, 200, 500], pities = [], near = 0;
    for (var q2 = 0; q2 < 3; q2++) { var lf = caps[q2] - this.cnt[q2]; if (lf < caps[near] - this.cnt[near]) near = q2; pities.push({ wrap: 'top:' + (142 + q2 * 42) + 'px', name: names[q2], nameStyle: 'color:' + R[4 + q2][1], left: 'in ' + lf, fill: 'width:' + (this.cnt[q2] / caps[q2] * 100).toFixed(1) + '%;background:' + R[4 + q2][1] + ';box-shadow:0 0 8px ' + R[4 + q2][1] }); }
    var rateRows = R.map(function (r, i3) { return { style: 'top:' + (290 + i3 * 38) + 'px;border-left:4px solid ' + r[1], name: r[0], nameStyle: 'color:' + r[1], odds: odds(rates[i3]) + '  ·  ' + (rates[i3] >= 1 ? rates[i3].toFixed(1) : rates[i3].toFixed(2)) + '%' }; });

    // cases
    var choosing = this.live(), armedK = this.armed ? this.armed.k : '', cs = {}, slotNames = ['YOU USE THIS', 'STASH 1', 'STASH 2'];
    for (var s3 = 0; s3 < 3; s3++) {
      var id = this.slots[s3], it = id >= 0 ? this.items[id] : null, locked = s3 === 2 && !this.pass2, rc2 = it ? R[it.r][1] : '#5A6A8C', isSel = st === 'idle' && this.sel === s3 && it, arm = armedK === 'p' + s3;
      var landed = st === 'place' && this.placeTo === s3 ? Math.max(0, 1 - Math.abs(es - 0.5) / 0.2) : 0, hint, hintCol = '#8E9BB8';
      if (choosing) { if (locked) hint = 'Game pass'; else if (arm) { hint = 'TAP AGAIN: your ' + it.name + ' is lost'; hintCol = '#FF8A8A'; } else if (it) { hint = 'Put it here: replaces this'; hintCol = '#FFC9A0'; } else { hint = 'Put it here: empty, safe'; hintCol = '#7BF0A4'; } }
      else if (locked) hint = 'Extra Stash Slot game pass'; else if (!it) hint = s3 === 0 ? 'Roll your first fruit' : 'Empty'; else hint = isSel ? (s3 === 0 ? 'On the stage now' : 'Looking at it') : 'Tap to look at it';
      cs['c' + s3 + '_box'] = 'background:linear-gradient(180deg,' + rgba(rc2, it ? 0.20 : 0.05) + ',rgba(6,8,22,.9));border-color:' + (arm ? '#FF5A5A' : rgba(rc2, isSel || choosing ? 1 : 0.55)) + ';box-shadow:' + (isSel ? '0 0 18px ' + rgba(rc2, 0.6) : choosing && !locked ? '0 0 ' + (10 + 8 * Math.sin(t * 6)).toFixed(0) + 'px ' + rgba(arm ? '#FF5A5A' : '#FFC440', 0.7) : 'none') + ',0 8px 20px rgba(0,0,0,.4);transform:scale(' + (1 + 0.06 * landed).toFixed(3) + ');opacity:' + (locked ? 0.6 : 1);
      cs['c' + s3 + '_pic'] = it ? 'background-image:url(' + A.icons + ');background-size:416px 208px;background-position:-' + (it.i % 4) * 104 + 'px -' + (it.i >> 2) * 104 + 'px;filter:drop-shadow(0 0 8px ' + rgba(rc2, 0.6) + ')' : 'border:2px dashed rgba(160,185,230,.25);border-radius:50%;box-sizing:border-box;transform:scale(.62)';
      cs['c' + s3 + '_slot'] = slotNames[s3]; cs['c' + s3 + '_slotStyle'] = 'color:' + (s3 === 0 ? '#FFC440' : '#A9BBDB');
      cs['c' + s3 + '_name'] = it ? it.name.toUpperCase() : locked ? 'LOCKED' : 'EMPTY'; cs['c' + s3 + '_rar'] = it ? R[it.r][0] : ''; cs['c' + s3 + '_rarStyle'] = 'color:' + rc2;
      cs['c' + s3 + '_hint'] = hint; cs['c' + s3 + '_hintStyle'] = 'color:' + hintCol;
    }
    // every fruit there is
    var dots = [], gi = 0, held = 0, selfFound = this.found;
    this.GROUPS.forEach(function (n4, r4) { for (var j4 = 0; j4 < n4; j4++) { var on4 = j4 === 0 && selfFound[r4]; if (on4) held++; dots.push({ style: 'left:' + (34 + (gi % 14) * 17.7).toFixed(1) + 'px;top:' + (534 + Math.floor(gi / 14) * 22) + 'px;' + (on4 ? 'background:' + R[r4][1] + ';box-shadow:0 0 8px ' + R[r4][1] : 'border:1.5px solid ' + rgba(R[r4][1], 0.35)) }); gi++; } });

    // buttons
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#EEF2F8;border:2px solid rgba(160,185,230,.5)', red = 'background:linear-gradient(180deg,#FF8A8A,#E03A3A);color:#2A0606;border:2.5px solid #2A0606';
    var nSt = function (n5) { return self.count === n5 ? 'background:#FFC440;color:#2A1406;border:2px solid #2A1406' : 'background:rgba(10,14,30,.85);color:' + (self.tokens >= n5 ? '#EEF2F8' : '#5A6A8C') + ';border:1.5px solid rgba(160,185,230,.35)'; };
    var useLost = inUse, stSlot = this.slots[1] < 0 || !this.pass2 || this.slots[2] >= 0 ? 1 : 2, stCur = this.slots[stSlot] >= 0 ? this.items[this.slots[stSlot]] : null;
    var nRoll = Math.min(this.count, Math.max(1, this.tokens)), uAlive = this.undoS && c < this.undoS.until && (st === 'idle' || st === 'pop');
    var undoIt = uAlive ? this.items[this.undoS.kind === 'replace' ? this.undoS.was : this.undoS.item] : null;
    var hushD = st === 'hush' ? (res.r === 6 ? 0.9 : 0.68) * clamp(es / 0.25) : 0, shS = (c - this.shoutAt) / 1000, shOn = res && res.r >= 5 && shS > 0 && shS < 6 && (st === 'show' || st === 'place' || st === 'idle');
    var raysOn = showing && showing.r >= 4 && !busy ? clamp((c - this.moodAt) / 500) * (showing.r === 6 ? 0.5 : 0.22) : 0;

    return Object.assign({
      tabs: this.tabs, fx: this.fxList, fxBack: fxBack, fxFront: fxFront, dial: dial, ticks: ticks, bolts: this.boltList, minis: minis, moves: moves, stats: stats, pities: pities, rates: rateRows, dots: dots,
      skip: this.onSkip, roll: this.onRoll, tap0: this.onTap[0], tap1: this.onTap[1], tap2: this.onTap[2], n1: this.onN[0], n3: this.onN[1], n5: this.onN[2], n10: this.onN[3], speed: this.onSpeed, weak: this.onWeak,
      tabPower: this.onPower, tabOdds: this.onOdds, useSel: this.onUseSel, dropSel: this.onDropSel, stashBtn: this.onStash, letGo: this.onGo, undo: this.onUndo,
      // the room
      mood: 'background:radial-gradient(760px 520px at 640px 320px,' + rgba(el[0], 0.20) + ',' + rgba(el[1], 0.42) + ' 55%,rgba(5,7,15,0) 100%);opacity:' + (this.el ? clamp((c - this.moodAt) / 500) : 0).toFixed(2),
      cam: 'transform:translate(' + ((this.rand() - 0.5) * this.shake).toFixed(1) + 'px,' + ((this.rand() - 0.5) * this.shake).toFixed(1) + 'px) scale(' + (1 + this.zoom).toFixed(4) + ')',
      rays: 'background:repeating-conic-gradient(' + rgba(col, 0.55) + ' 0deg 5deg,transparent 5deg 20deg);-webkit-mask:radial-gradient(circle,#000 14%,transparent 62%);mask:radial-gradient(circle,#000 14%,transparent 62%);opacity:' + raysOn.toFixed(2) + (raysOn > 0 ? '' : ';display:none'),
      pool: 'opacity:' + (showing ? 0.9 : 0.4) + ';background:radial-gradient(closest-side,' + rgba(col, 0.30) + ',' + rgba(col, 0) + ' 72%)',
      shock: shockS(0, 9), shock2: shockS(0.12, 5),
      blankBox: blankBox, blankA: blankA, blankB: blankB, blankG: blankG, hero: hero, ghost: 'opacity:0',
      edge: 'box-shadow:inset 0 0 ' + (90 + 30 * Math.sin(t * 2)).toFixed(0) + 'px ' + rgba(el[0], showing && showing.r >= 3 && !busy ? 0.10 + 0.05 * showing.r : 0) + ',inset 0 0 220px rgba(0,0,0,.55)',
      dark: 'opacity:' + hushD.toFixed(2), flash: 'opacity:' + Math.min(0.9, this.flashV).toFixed(3) + (st === 'burst' || st === 'show' ? ';background:' + (res.r === 6 ? '#fff' : col) : ''),
      skipStyle: busy ? '' : none,
      // header
      kinds: [['FRUIT', this.tokens, 1], ['STYLE', 729, 0], ['WEAPON', 741, 0], ['BLOODLINE', 735, 0]].map(function (k5) { return { name: k5[0], count: String(k5[1]), style: k5[2] ? 'background:linear-gradient(180deg,#FFE27A,#FFB428);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08' : 'background:rgba(10,14,30,.8);color:#7F8FB0;border:1.5px solid rgba(160,185,230,.25)' }; }),
      luckLine: 'LUCK x' + this.luck() + '  ·  ' + this.rollsDone.toLocaleString('en-US') + ' ROLLS MADE',
      plate: 'opacity:' + (plateOn ? nk : 0).toFixed(2), pillText: showing ? R[showing.r][0] + '  ·  ' + odds(rates[showing.r]) : '', pillStyle: 'background:' + col + ';box-shadow:0 0 16px ' + col,
      nameText: nm, nameStyle: 'font-size:' + (nm.length > 18 ? 30 : nm.length > 13 ? 38 : 46) + 'px;transform:scale(' + (1 + 0.5 * slam * slam).toFixed(3) + ');text-shadow:0 0 ' + (20 + 30 * slam).toFixed(0) + 'px ' + rgba(col, 0.8), tagLine: showing ? showing.line : '',
      showNew: st === 'show' && this.isNew, newStyle: 'opacity:' + clamp((es - 0.3) / 0.15).toFixed(2) + ';transform:rotate(8deg) scale(' + (1 + 0.6 * Math.max(0, 1 - (es - 0.3) / 0.25)).toFixed(2) + ')',
      shout: shOn ? 'background:linear-gradient(90deg,#0A0E1E,' + rgba(col, 0.30) + ',#0A0E1E),#0A0E1E;color:' + col + ';border:1.5px solid ' + rgba(col, 0.8) + ';box-shadow:0 0 24px ' + rgba(col, 0.5) + ';opacity:' + Math.min(clamp(shS / 0.3), clamp((6 - shS) / 0.5)).toFixed(2) + ';transform:translateY(' + ((1 - ease(shS / 0.3)) * -30).toFixed(0) + 'px);z-index:5' : none,
      shoutText: res ? 'THE WHOLE SERVER SEES IT  ·  YOU ROLLED ' + res.name.toUpperCase() + '  ·  ' + odds(rates[res.r]) : '',
      rdStyle: rdOn ? 'color:' + rdCol + ';transform:scale(' + (1 + 0.7 * stepP * stepP).toFixed(3) + ');text-shadow:0 0 ' + (16 + 30 * stepP).toFixed(0) + 'px ' + rdCol : none,
      rdWord: st === 'hush' ? (res.r === 6 ? '. . .' : 'SOMETHING IS COMING') : R[rdL][0], rdOdds: st === 'hush' ? '' : odds(rates[rdL]),
      rdNote: st === 'hush' ? '' : inUse && this.L > cur0 ? 'RARER THAN YOUR ' + inUse.name.toUpperCase() : this.n > 1 ? (left > 1 ? left + ' STILL CLIMBING' : 'LAST ONE STANDING') : '',
      popStyle: popOn ? 'color:' + col + ';opacity:' + Math.min(1, es / 0.12, Math.max(0, ((this.n > 1 ? 1.7 : 1.1) - es) / 0.2)).toFixed(2) : none, popName: res ? res.name.toUpperCase() : '',
      popNote: this.n > 1 ? 'best of ' + this.n + ': nothing beat your ' + (inUse ? inUse.name : 'fruit') + ', so they were let go' : 'weaker than your ' + (inUse ? inUse.name : 'fruit') + ': let go',
      // cases and the list of every fruit
      caseTitle: choosing ? 'TAP A CASE TO PUT IT THERE' : 'YOUR FRUITS', foundText: held + ' / 42', foundNote: 'This board has 7 of the 42 made, one of each rarity.',
      // right panel
      panel: 'border-color:' + rgba(pc, 0.55) + ';box-shadow:0 0 ' + (st === 'show' ? 26 : 12) + 'px ' + rgba(pc, 0.25),
      tpStyle: !this.odds ? 'background:' + pc + ';color:#0A0C1C;border:0' : 'background:transparent;color:#A9BBDB;border:1.5px solid rgba(160,185,230,.35)', toStyle: this.odds ? 'background:#FFC440;color:#0A0C1C;border:0' : 'background:transparent;color:#A9BBDB;border:1.5px solid rgba(160,185,230,.35)',
      showPower: !this.odds && !!pIt, showOdds: this.odds || !pIt, movesTitle: pIt ? 'THE MOVES IT GIVES YOU' : '',
      hasPassive: !!(pIt && pIt.passive) && !this.odds, passive: pIt && pIt.passive ? pIt.passive : '', passiveStyle: pIt ? 'top:' + (176 + pIt.moves.length * 54) + 'px;border-color:' + pc + ';color:' + pc + ';opacity:' + (st === 'show' ? clamp((es - tEnd) / 0.25) : 1).toFixed(2) : none,
      oldDmg: isMine ? '' : this.fmt(myHit) + ' ▸', oldStyle: isMine ? none : '', newDmg: this.fmt(isMine ? myHit : shown), newDmgStyle: 'color:' + (isMine ? '#FFE7A0' : up ? '#7BF0A4' : '#FF8A8A'),
      delta: isMine ? 'IN USE' : (pctUp >= 0 ? '+' : '') + pctUp + '%', deltaStyle: isMine ? 'background:rgba(255,196,64,.18);color:#FFC440' : 'background:' + (up ? '#7BF0A4' : 'rgba(255,138,138,.25)') + ';color:' + (up ? '#0B2A16' : '#FFB0B0') + ';opacity:' + (dk >= 1 ? 1 : 0),
      verdict: !pIt || isMine ? 'Your hardest move, with this fruit\'s damage' : !inUse ? 'YOUR FIRST DEVIL FRUIT' : up ? 'HITS HARDER THAN YOUR ' + inUse.name.toUpperCase() : 'YOUR ' + inUse.name.toUpperCase() + ' HITS HARDER',
      ratesTitle: 'EVERY ROLL, WITH YOUR LUCK x' + this.luck(), oddsNote: 'Any roll can be any of the 42 fruits. Your luck grows with every roll you make.',
      // what you do
      showRoll: st === 'idle' || st === 'pop', rollText: this.tokens < 1 ? 'GET 10 ROLLS' : nRoll > 1 ? 'ROLL ' + nRoll : 'ROLL', rollSub: this.tokens < 1 ? 'YOU ARE OUT' : this.tokens.toLocaleString('en-US') + (this.tokens === 1 ? ' FRUIT ROLL' : ' FRUIT ROLLS') + (nRoll > 1 ? '  ·  KEEPS THE BEST' : ''),
      n1Style: nSt(1), n3Style: nSt(3), n5Style: nSt(5), n10Style: nSt(10), speedText: 'SHOW: ' + ['FULL', 'QUICK', 'INSTANT'][this.speedMode], weakText: 'LET WEAK ONES GO: ' + ['OFF', 'COMMON', 'UP TO UNCOMMON', 'UP TO RARE'][this.weakMax + 1],
      showSwap: st === 'idle' && this.sel > 0 && !!selItem, dropSelText: armedK === 'd' + this.sel ? 'TAP AGAIN: IT IS GONE' : 'LET IT GO', dropSelStyle: armedK === 'd' + this.sel ? red : plain,
      showChoice: st === 'show' && choosing,
      useText: armedK === 'p0' ? 'TAP AGAIN' : 'USE IT', useSub: armedK === 'p0' ? 'your ' + useLost.name + ' will be lost' : useLost ? 'replaces your ' + useLost.name : 'your first fruit', useStyle: armedK === 'p0' ? red : this.better ? gold : plain,
      stashText: armedK === 'p' + stSlot ? 'TAP AGAIN' : 'STASH IT', stashSub: armedK === 'p' + stSlot ? 'your ' + stCur.name + ' will be lost' : stCur ? 'replaces ' + stCur.name + ' in stash ' + stSlot : 'stash ' + stSlot + ' is empty: nothing lost', stashStyle: armedK === 'p' + stSlot ? red : this.better ? plain : gold,
      goText: armedK === 'go' ? 'TAP AGAIN' : 'LET IT GO', goSub: armedK === 'go' ? 'this ' + (res ? R[res.r][0].toLowerCase() : '') + ' will be gone' : 'you can take it back', goStyle: armedK === 'go' ? red : plain,
      pityStyle: st === 'idle' || st === 'pop' || st === 'show' ? '' : 'opacity:0', pityLine: 'A ' + names[near] + ' IS CERTAIN IN ' + (caps[near] - this.cnt[near]) + ' ROLLS',
      showUndo: !!uAlive, undoText: uAlive ? (this.undoS.kind === 'replace' ? undoIt.name + ' was replaced.' : undoIt.name + ' was let go.') : '',
      showTip: !!this.tip && !uAlive, tipText: this.tip ? this.tip.text : ''
    }, cs);
  }
}

let NOW = 1000, TICK = null; globalThis.performance = { now: () => NOW }; globalThis.setInterval = (fn) => { TICK = fn; return 1; }; globalThis.clearInterval = () => {}; globalThis.setTimeout = (fn) => 0;
const mk = (props) => { const c = new Component(); c.props = Object.assign({ sound: false, nextRoll: "by the odds" }, props || {}); c.state = { t: 0 }; c.forceUpdate = () => {}; c.setState = (x) => { c.state = x; }; return c; };
const bad = (x) => x === undefined || x === null || (typeof x === "string" && /NaN|undefined|Infinity/.test(x)) || (typeof x === "number" && !isFinite(x));
const NEEDK = ["blankA", "blankB", "blankBox", "blankG", "bolts", "c0_box", "c0_hint", "c0_hintStyle", "c0_name", "c0_pic", "c0_rar", "c0_rarStyle", "c0_slot", "c0_slotStyle", "c1_box", "c1_hint", "c1_hintStyle", "c1_name", "c1_pic", "c1_rar", "c1_rarStyle", "c1_slot", "c1_slotStyle", "c2_box", "c2_hint", "c2_hintStyle", "c2_name", "c2_pic", "c2_rar", "c2_rarStyle", "c2_slot", "c2_slotStyle", "cam", "caseTitle", "dark", "delta", "deltaStyle", "dial", "dots", "dropSel", "dropSelStyle", "dropSelText", "edge", "flash", "foundNote", "foundText", "fx", "fxBack", "fxFront", "ghost", "goStyle", "goSub", "goText", "hasPassive", "hero", "kinds", "letGo", "luckLine", "minis", "mood", "moves", "movesTitle", "n1", "n10", "n10Style", "n1Style", "n3", "n3Style", "n5", "n5Style", "nameStyle", "nameText", "newDmg", "newDmgStyle", "newStyle", "oddsNote", "oldDmg", "oldStyle", "panel", "passive", "passiveStyle", "pillStyle", "pillText", "pities", "pityLine", "pityStyle", "plate", "pool", "popName", "popNote", "popStyle", "rates", "ratesTitle", "rays", "rdNote", "rdOdds", "rdStyle", "rdWord", "roll", "rollSub", "rollText", "shock", "shock2", "shout", "shoutText", "showChoice", "showNew", "showOdds", "showPower", "showRoll", "showSwap", "showTip", "showUndo", "skip", "skipStyle", "speed", "speedText", "stashBtn", "stashStyle", "stashSub", "stashText", "stats", "tabOdds", "tabPower", "tabs", "tagLine", "tap0", "tap1", "tap2", "ticks", "tipText", "toStyle", "tpStyle", "undo", "undoText", "useSel", "useStyle", "useSub", "useText", "verdict", "weak", "weakText"], SUB = {"fxBack": ["style"], "dial": ["style"], "ticks": ["style"], "bolts": ["style"], "fxFront": ["style"], "minis": ["label", "pic", "ring", "text"], "fx": ["dot", "wrap"], "kinds": ["count", "name", "style"], "dots": ["style"], "stats": ["style", "text"], "moves": ["fx", "name", "pct", "pctStyle", "role", "roleStyle", "style"], "pities": ["fill", "left", "name", "nameStyle", "wrap"], "rates": ["name", "nameStyle", "odds", "style"], "tabs": ["isFight", "isHome", "isJobs", "isMore", "isRolls", "isTrain", "label", "text"]};
function check(tag, c) { const v = c.renderVals(); for (const k of Object.keys(v)) { const x = v[k]; if (bad(x)) throw new Error(tag + ": bad " + k + " = " + x); if (Array.isArray(x)) for (const o of x) for (const kk of Object.keys(o)) if (bad(o[kk])) throw new Error(tag + ": bad " + k + "." + kk + " = " + o[kk]); }
  for (const lst of Object.keys(SUB)) { const one = v[lst] && v[lst][0]; if (one) { const miss = SUB[lst].filter(k => !(k in one)); if (miss.length) throw new Error(tag + ": list " + lst + " lacks " + miss); } }
  return v; }
function run(props) { const c = mk(props); let v = check("before mount", c); c.componentDidMount(); const T = TICK;
  const until = (cond, max) => { let i = 0; while (!cond() && i++ < (max || 6000)) { NOW += 16; T(); if (i % 5 === 0) check("until " + c.stage, c); } if (!max && i >= 6000) throw new Error("stuck in " + c.stage); return i * 0.016; };
  return { c, until, v }; }
let { c, until, v } = run();
const keys = Object.keys(v); console.log("missing holes:", NEEDK.filter(k => !keys.includes(k)), "| unused keys:", keys.filter(k => !NEEDK.includes(k)));
until(() => false, 60);
const names = () => c.slots.map(i => i < 0 ? "-" : c.items[i].name).join(" | ");
console.log("start:", names(), "| tokens", c.tokens, "| luck", c.luck(), "| rates", c.rates().map(x => x.toFixed(2)).join(" "));
// three single rolls: Epic (use it, replacing a Rare: needs two taps), Common (weak: goes by itself), Legendary (stash it)
c.onRoll(); let t1 = until(() => c.stage === "show"); until(() => c.live()); v = check("show", c);
console.log("1) " + c.res.name + " in " + t1.toFixed(2) + "s | new:", v.showNew, "| moves", v.moves.length, "| hit", v.oldDmg, v.newDmg, v.delta, "|", v.verdict, "| use:", v.useText, "/", v.useSub);
c.onTap[0](); v = check("armed", c); console.log("   first tap arms:", v.useText, "/", v.useSub, "| stage", c.stage); c.onTap[0](); console.log("   second tap places:", c.stage); until(() => c.stage === "idle"); console.log("   now:", names(), "| undo:", check("u", c).showUndo, check("u", c).undoText);
c.onUndo(); console.log("   after TAKE IT BACK: stage", c.stage, "|", names()); until(() => c.live()); c.onTap[0](); c.onTap[0](); until(() => c.stage === "idle");
c.onRoll(); t1 = until(() => c.stage === "pop" || c.stage === "show"); console.log("2) " + c.res.name + " in " + t1.toFixed(2) + "s ->", c.stage, "|", check("pop", c).popNote); until(() => c.stage === "idle");
c.onRoll(); t1 = until(() => c.stage === "show"); until(() => c.live()); v = check("show3", c); console.log("3) " + c.res.name + " in " + t1.toFixed(2) + "s | stash:", v.stashText, "/", v.stashSub); c.onStash(); console.log("   stash tap:", c.stage, check("s", c).stashSub); if (c.stage === "show") c.onStash(); until(() => c.stage === "idle"); console.log("   now:", names());
// look at the stash, swap, let one go, take it back
c.onTap[1](); v = check("sel", c); console.log("look at stash 1:", v.nameText, "| swap shown:", v.showSwap, "|", v.c1_hint); c.onUseSel(); console.log("   after USE THIS ONE:", names());
c.onTap[1](); c.onDropSel(); v = check("drop", c); console.log("   let go (first tap):", v.dropSelText, "|", names()); c.onDropSel(); console.log("   second tap:", names(), "| undo:", check("d", c).undoText); c.onUndo(); console.log("   took it back:", names());
c.onTap[2](); console.log("stash 2 locked:", check("l", c).tipText); c.onTap[2](); console.log("   again:", check("l", c).tipText, "| pass2", c.pass2);
// ten at once
c.onN[3](); c.onRoll(); let sizes = []; const tb = until(() => { const up = c.lots.filter(l => !l.open).length; if (c.stage === "climb" && sizes[sizes.length - 1] !== up) sizes.push(up); return c.stage === "show" || c.stage === "pop"; });
v = check("ten", c); console.log("roll 10:", tb.toFixed(2) + "s, still climbing:", sizes.join(">"), "| best", c.res.name, "| minis", v.minis.length, "| stage", c.stage); if (c.stage === "show") { until(() => c.live()); c.onGo(); c.onGo(); } until(() => c.stage === "idle");
// every rarity, forced
c.onN[0]();
for (const fate of ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythical", "Secret"]) {
  c.props.nextRoll = fate; c.onRoll(); const tt = until(() => c.stage === "show" || c.stage === "pop"); const stg = c.stage; v = check(fate, c);
  let line = fate.padEnd(10) + tt.toFixed(2) + "s -> " + stg.padEnd(5) + c.res.name.padEnd(28) + "particles " + c.fxList.length + " back " + v.fxBack.length + " front " + v.fxFront.length;
  if (stg === "show") { until(() => c.live()); v = check(fate + " live", c); line += " | passive " + v.hasPassive + " | shout " + (v.shout !== "display:none"); c.onGo(); if (c.stage === "show") c.onGo(); }
  until(() => c.stage === "idle"); console.log(line);
}
c.props.nextRoll = "by the odds"; c.onSpeed(); c.onSpeed(); c.onRoll(); const tq = until(() => c.stage === "show" || c.stage === "pop"); console.log("instant:", tq.toFixed(2) + "s", c.res.name); if (c.stage === "show") { until(() => c.live()); c.onGo(); c.onGo(); } until(() => c.stage === "idle");
c.onOdds(); v = check("odds", c); console.log("odds view:", v.showOdds, v.pities.map(p => p.name + " " + p.left).join(", "), "|", v.rates.map(r => r.odds).join(" / "), "|", v.pityLine);
// spend down to nothing
c.onPower(); c.onN[3](); c.tokens = 12; let g = 0; while (c.tokens > 0 && g++ < 5) { c.onRoll(); until(() => c.stage === "show" || c.stage === "pop"); if (c.stage === "show") { until(() => c.live()); c.onGo(); if (c.stage === "show") c.onGo(); } until(() => c.stage === "idle"); }
v = check("empty", c); console.log("empty:", v.rollText, "/", v.rollSub, "| tokens", c.tokens); c.onRoll(); console.log("after the button:", c.tokens);
// a new player
({ c, until, v } = run({ newPlayer: true })); console.log("new player:", v.c0_name, "/", v.c0_hint, "| panel power:", v.showPower, "odds:", v.showOdds, "| roll:", v.rollText, v.rollSub);
c.onRoll(); until(() => c.stage === "show"); until(() => c.live()); v = check("np", c); console.log("   first roll:", c.res.name, "| use:", v.useText, "/", v.useSub, "| new:", v.showNew); c.onTap[0](); until(() => c.stage === "idle"); console.log("   now uses:", c.items[c.slots[0]].name, "| undo:", check("np2", c).showUndo);
