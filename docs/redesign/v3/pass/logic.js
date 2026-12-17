class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's pass (docs/game/11-shop-live.md 11.6 and the catalog): the table is read from the game data by build.py, never typed here
    this.K = { tiers: 30, xpPerTier: 12000, premiumXp: 1.25, season: 1, name: 'Rookie Voyage', daysLeft: 21, every: 5 };      // every: the big tiers come every 5
    this.P = this.A.table;      // tier -> [free Beli, free rolls, gold Beli, gold rolls]
    this.EARN = ['Fight win 120', 'Dungeon floor 150', 'Job 75', 'Roll 25', 'Daily task 150 to 400', 'Daily streak 125 to 275'];
    this.COLW = 132; this.tier = 7; this.xp = 7450; this.premium = false; this.claimed = { f1: 1, f2: 1, f3: 1, f4: 1 }; this.wallet = 4820000; this.shown = this.wallet; this.rolls = 12;
    this.scroll = 0; this.scrollTo = 0; this.drag = null; this.draggedAt = -9999; this.pops = {}; this.unlockAt = {}; this.queue = []; this.queueAt = 0; this.queueN = 0;
    this.sum = [0, 0]; this.numList = []; this.fxs = []; this.gp = []; this.tip = null; this.walAt = -9999; this.rollAt = -9999; this.tierAt = -9999; this.buyAt = -9999; this.nudgeAt = -9999;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 5151;
    this.centre(this.tier); this.scroll = this.scrollTo;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onCard = {}; for (var t = 1; t <= this.K.tiers; t++) (function (t) { self.onCard['f' + t] = function (e) { self.grab(e); self.tapCard('f', t); }; self.onCard['p' + t] = function (e) { self.grab(e); self.tapCard('p', t); }; })(t);
    this.onLeft = function (e) { self.grab(e); self.scrollTo = self.clampS(self.scrollTo - self.COLW * 4); self.snd('ui_tap', 0.3); };
    this.onRight = function (e) { self.grab(e); self.scrollTo = self.clampS(self.scrollTo + self.COLW * 4); self.snd('ui_tap', 0.3); };
    this.onAll = function (e) { self.grab(e); self.claimAll(); };
    this.onBuy = function (e) { self.grab(e); self.buy(); };
    this.onSkip = function (e) { self.grab(e); if (self.tier >= self.K.tiers) { self.say('Already at the top tier.'); return; } self.tierUp(); self.say('In the game SKIP A TIER costs Robux.'); };
    this.onXp = function (e) { self.grab(e); self.gain(5000); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#track');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('track') || document.querySelector('#track');
    if (!cv) return;
    this.cv = cv;      // the track itself: this page has no 3D canvas, only the listeners for dragging
    // dragging the track: down on it starts, moving scrolls, up anywhere ends
    var host = cv.getRootNode ? cv.getRootNode() : null, up = function () { if (self.drag && self.drag.moved > 6) self.draggedAt = self.clock; self.drag = null; };
    if (host && host.addEventListener) {
      host.addEventListener('pointerdown', function (ev) { var tr = ev.target && ev.target.closest ? ev.target.closest('#track') : null; if (!tr) return; var r = tr.getBoundingClientRect(); self.drag = { x: ev.clientX, s: self.scroll, k: 1280 / (r.width || 1280), moved: 0 }; });
      host.addEventListener('pointermove', function (ev) { var d = self.drag; if (!d) return; var dx = (ev.clientX - d.x) * d.k; d.moved = Math.max(d.moved, Math.abs(dx)); if (d.moved > 6) { self.scroll = self.scrollTo = self.clampS(d.s - dx); } });
      host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); }
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pointerup', up);
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; return (v / 1e9).toFixed(2) + 'B'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : +(v / 1e9).toFixed(2) + 'B'; }
  say(text) { this.tip = { text: text, until: this.clock + 3800 }; this.forceUpdate(); }
  clampS(s) { return Math.max(0, Math.min(this.K.tiers * this.COLW + 96 - 1280, s)); }
  centre(t) { this.scrollTo = this.clampS((t - 1) * this.COLW - 420); }
  colX(t) { return 48 + (t - 1) * this.COLW - this.scroll; }
  // 'locked' not reached; 'ready' reached, not taken; 'claimed'; and for the gold row without Premium: 'waiting' (reached, behind the padlock) or 'plocked'
  cardState(row, t) { var reached = t <= this.tier; if (row === 'p' && (!this.premium || (this.unlockAt[t] !== undefined && this.clock < this.unlockAt[t]))) return reached ? 'waiting' : 'plocked'; if (this.claimed[row + t]) return 'claimed'; return reached ? 'ready' : 'locked'; }
  pay(row, t) { var p = this.P[t - 1]; return row === 'f' ? [p[0], p[1]] : [p[2], p[3]]; }
  readyList() { var out = []; for (var t = 1; t <= this.tier; t++) { if (this.cardState('f', t) === 'ready') out.push('f' + t); if (this.cardState('p', t) === 'ready') out.push('p' + t); } return out; }
  waiting() { var n = 0, b = 0, r = 0; for (var t = 1; t <= this.tier; t++) if (!this.claimed['p' + t]) { n++; b += this.P[t - 1][2]; r += this.P[t - 1][3]; } return [n, b, r]; }
  num(x, y, text, size, col, delay) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock + (delay || 0) }); if (this.numList.length > 10) this.numList.shift(); }
  take(row, t, quiet) {   // the game's claim: this tier's free or gold reward, once
    var p = this.pay(row, t), x = Math.max(60, Math.min(1100, this.colX(t) + 10)), y = 250 + (row === 'f' ? 30 : 210);
    this.claimed[row + t] = 1; this.pops[row + t] = this.clock; this.sum[0] += p[0]; this.sum[1] += p[1]; if (p[0]) { this.wallet += p[0]; this.walAt = this.clock + 200; } if (p[1]) { this.rolls += p[1]; this.rollAt = this.clock + 300; }
    if (quiet) this.num(x + 8, y + 20, p[0] ? '+' + this.short(p[0]) : '+' + p[1], 24, p[0] ? '#FFE7A0' : '#FFFFFF', 0); else { if (p[0]) this.num(x, y, '+' + this.short(p[0]), 30, '#FFE7A0', 0); if (p[1]) this.num(x, y + (p[0] ? 32 : 0), '+' + p[1] + ' ROLLS', 24, '#FFFFFF', p[0] ? 180 : 0); }
    if (!quiet) { this.snd(p[0] ? 'coins' : 'stash', 0.5); this.snd('ding', 0.4, row === 'p' ? 1.2 : 1, 0.1); }
  }
  tapCard(row, t) {
    if (this.clock - this.draggedAt < 250) return;      // that was the end of a drag, not a tap
    var st = this.cardState(row, t);
    if (st === 'ready') { this.take(row, t); return; }
    this.snd('ui_tap', 0.4, 0.6);
    if (st === 'waiting') { var w = this.waiting(); this.nudgeAt = this.clock; this.say('The gold row needs Premium. ' + w[0] + (w[0] === 1 ? ' gold reward is' : ' gold rewards are') + ' waiting for you.'); }
    else if (st === 'claimed') this.say('Tier ' + t + ' is claimed.');
    else this.say('Reach tier ' + t + ': ' + this.fmt((t - this.tier) * this.K.xpPerTier - this.xp) + ' pass XP to go.');
  }
  claimAll() { var r = this.readyList(); if (!r.length || this.queue.length) { this.snd('ui_tap', 0.4, 0.6); return; } this.queue = r; this.queueAt = this.clock; this.queueN = 0; this.sum = [0, 0]; }
  buy() {   // DEMO: in the game this opens the Roblox purchase. The padlocks on every tier you have reached break one after another
    if (this.premium) return;
    this.premium = true; this.buyAt = this.clock; this.shake = 8; var n = 0;
    for (var t = 1; t <= this.tier; t++) { this.unlockAt[t] = this.clock + 450 + n * 130; n++; }
    this.centre(Math.max(1, this.tier - 5)); this.snd('unlock', 0.6); this.snd('glory', 0.5, 1, 0.2); this.say('Premium. No Robux were spent in this demo.');
  }
  tierUp() { this.tier++; this.tierAt = this.clock; this.pops['n' + this.tier] = this.clock; this.centre(this.tier); this.snd('reveal_rare', 0.5); this.snd('power', 0.4, 1, 0.1); if (this.premium) this.unlockAt[this.tier] = this.clock; }
  gain(v) { if (this.tier >= this.K.tiers) return; this.xp += Math.round(v * (this.premium ? this.K.premiumXp : 1)); this.snd('ding', 0.35, 1.1); while (this.xp >= this.K.xpPerTier && this.tier < this.K.tiers) { this.xp -= this.K.xpPerTier; this.tierUp(); } if (this.tier >= this.K.tiers) this.xp = 0; }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; this.grab(null);
    var c = this.clock, t;
    this.shake *= Math.pow(0.02, dt);
    if (!this.drag) this.scroll += (this.scrollTo - this.scroll) * Math.min(1, dt * 7);
    // CLAIM ALL: one after another along the track, each a note higher
    if (this.queue.length && c >= this.queueAt) { var key = this.queue.shift(), tt = +key.slice(1); this.take(key[0], tt, true); this.snd('ding', 0.4, 1 + 0.05 * this.queueN); this.snd('coins', 0.3, 1 + 0.03 * this.queueN); this.queueN++; this.queueAt = c + 130; this.centre(tt); if (!this.queue.length) { this.snd('glory', 0.45, 1, 0.2); this.shake = 6; this.say('Claimed ' + this.queueN + ': +' + this.short(this.sum[0]) + ' Beli and ' + this.sum[1] + ' rolls.'); } }
    for (t = 1; t <= this.tier; t++) if (this.unlockAt[t] !== undefined && this.unlockAt[t] > 0 && c >= this.unlockAt[t] && !this.pops['u' + t]) { this.pops['u' + t] = c; this.snd('ring_lock', 0.35, 1 + 0.04 * t); }      // a padlock breaks
    this.numList = this.numList.filter(function (n) { return c - n.at < 1100; });
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 7); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, bk = cl(1 - (c - this.buyAt) / 900), tk = cl(1 - (c - this.tierAt) / 600);
    return { dim: 1, crop: [0.1, 0, 0.8, 0.8], px: [1 / 1280, 1 / 160], crew: [], fx: [{ x: 1040, y: 150, s: 700, kind: 0, col: [1, 0.8, 0.35], a: 0.5 * bk }], zoom: 1.03 + 0.02 * Math.sin(t * 0.21), focus: [640 + 60 * Math.sin(t * 0.13), 150],
      shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0.3 * bk * bk + 0.12 * tk * tk, flashCol: bk > 0 ? [1, 0.86, 0.5] : [0.8, 0.65, 1], vig: 0.25, shock: [0, 0, 9, 0], bloom: 0.2 + 0.4 * bk };
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); }, icons = 'background-image:url(' + this.A.icons + ')';
    var pk = function (key, ms) { var at = self.pops[key]; return at ? cl(1 - (c - at) / (ms || 380)) : 0; }, pop = function (at) { return cl(1 - Math.abs(c - at - 150) / 300); };
    var goldTag = 'background:linear-gradient(180deg,#FFE27A,#FFB428);color:#2A1406', cols = [];
    var card = function (row, tt) { var st = self.cardState(row, tt), p = self.pay(row, tt), big = tt % K.every === 0, k = pk(row + tt), u = row === 'p' ? pk('u' + tt, 500) : 0, gold = row === 'p', style, tag, tagStyle;
      if (st === 'ready') { style = 'background:' + (gold ? 'linear-gradient(180deg,rgba(255,214,90,.34),rgba(120,70,8,.62))' : 'rgba(24,30,56,.92)') + ';border:2.5px solid #FFC440;box-shadow:0 0 ' + (14 + 7 * Math.sin(t * 5 + tt)).toFixed(0) + 'px rgba(255,190,50,.75)'; tag = 'CLAIM'; tagStyle = goldTag; }
      else if (st === 'claimed') { style = 'background:rgb(10,24,18);border:1.5px solid rgba(123,240,164,.45);filter:brightness(.6)'; tag = '✓'; tagStyle = 'color:#7BF0A4;font-size:15px'; }
      else if (st === 'waiting') { style = 'background:linear-gradient(180deg,rgba(255,214,90,.26),rgba(120,70,8,.55));border:2px solid rgba(255,196,64,.85);box-shadow:0 0 ' + (10 + 5 * Math.sin(t * 3 + tt)).toFixed(0) + 'px rgba(255,180,40,.5)'; tag = 'LOCKED'; tagStyle = 'background:#1A0F04;color:#FFC440;border:1px solid #FFC440'; }
      else if (st === 'plocked') { style = 'background:rgb(30,21,8);border:1.5px solid rgba(255,196,64,.28);filter:brightness(.62)'; tag = 'TIER ' + tt; tagStyle = 'color:#B08A3A'; }
      else { style = 'background:rgb(13,18,36);border:1.5px solid rgba(160,185,230,.25);filter:brightness(.62)'; tag = 'TIER ' + tt; tagStyle = 'color:#8FA0C2'; }
      if (big && st !== 'claimed') style += ';outline:2px solid rgba(255,255,255,.35);outline-offset:2px';
      style += ';transform:scale(' + (1 + 0.16 * k + 0.2 * u).toFixed(3) + ')' + (k > 0.02 || u > 0.02 ? ';filter:brightness(' + (1 + 1.2 * k + 1.5 * u).toFixed(2) + ');z-index:3' : '');
      return { style: style, icon: icons + ';background-position:' + (-(p[0] ? 2 : 1) * 40) + 'px 0', main: p[0] ? self.short(p[0]) : 'x' + p[1], sub: p[0] ? (p[1] ? '+ ' + p[1] + ' rolls' : 'Beli') : 'rolls', tag: tag, tagStyle: tagStyle }; };
    for (var tt = 1; tt <= K.tiers; tt++) { var x = this.colX(tt); if (x < -140 || x > 1290) continue; var f = card('f', tt), p = card('p', tt), reached = tt <= this.tier, big = tt % K.every === 0, nk = pk('n' + tt, 700);
      cols.push({ style: 'left:' + x.toFixed(1) + 'px', tier: String(tt), nodeStyle: (reached ? 'background:linear-gradient(180deg,#D9B8FF,#7B3BFF);color:#1A0F04;border:2.5px solid #1A0F04;box-shadow:0 0 ' + (10 + 30 * nk).toFixed(0) + 'px rgba(175,90,255,.9)' : 'background:rgba(8,12,26,.95);color:#8FA0C2;border:2px solid rgba(160,185,230,.4)') + (big ? ';outline:2px solid #FFC440;outline-offset:2px' : '') + ';transform:scale(' + (1 + 0.5 * nk).toFixed(3) + ')',
        fTap: this.onCard['f' + tt], fStyle: f.style, fIcon: f.icon, fMain: f.main, fSub: f.sub, fTag: f.tag, fTagStyle: f.tagStyle, pTap: this.onCard['p' + tt], pStyle: p.style, pIcon: p.icon, pMain: p.main, pSub: p.sub, pTag: p.tag, pTagStyle: p.tagStyle }); }
    var x1 = this.colX(1) + 62, xN = this.colX(K.tiers) + 62, top = this.tier >= K.tiers, you = this.colX(Math.max(1, this.tier)) + 62 + (this.tier < 1 || top ? 0 : this.COLW * this.xp / K.xpPerTier), w = this.waiting(), n = this.readyList().length, nk2 = cl(1 - (c - this.nudgeAt) / 500);
    var gb = 0, gr = 0; for (var q = 0; q < K.tiers; q++) { gb += this.P[q][2]; gr += this.P[q][3]; }
    return {
      tabs: this.tabs, cols: cols, bgStyle: 'background-image:url(' + this.A.sea + ');transform:scale(' + (1.03 + 0.02 * Math.sin(t * 0.21)).toFixed(4) + ') translateX(' + (14 * Math.sin(t * 0.13)).toFixed(2) + 'px)',
      flashStyle: (function () { var bk = cl(1 - (c - self.buyAt) / 900), tk = cl(1 - (c - self.tierAt) / 600), a = 0.45 * bk * bk + 0.18 * tk * tk; return a < 0.01 ? 'display:none' : 'background:radial-gradient(circle at ' + (bk > 0 ? '81% 21%' : '12% 16%') + ',rgba(' + (bk > 0 ? '255,214,120' : '200,165,255') + ',' + a.toFixed(3) + '),rgba(255,255,255,0) 60%)'; })(), iconUrl: icons, earn: this.EARN.map(function (e) { return { t: e }; }),
      nums: this.numList.map(function (m) { var kk = (c - m.at) / 1100; if (kk < 0) return { text: '', style: none }; var pp = cl(kk / 0.08); return { text: m.text, style: 'left:' + m.x.toFixed(0) + 'px;top:' + (m.y - 36 * kk).toFixed(1) + 'px;font-size:' + m.size + 'px;color:' + m.col + ';opacity:' + cl((1 - kk) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pp + 0.3 * Math.max(0, 1 - kk / 0.15)).toFixed(2) + ');z-index:5' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * pop(this.walAt)).toFixed(3) + ')', rollText: 'ROLLS  ' + this.rolls, rollStyle: 'transform:scale(' + (1 + 0.16 * pop(this.rollAt)).toFixed(3) + ')',
      seasonText: 'SEASON ' + K.season + '  ·  ' + K.name.toUpperCase() + '  ·  ' + K.daysLeft + ' DAYS LEFT', tierText: 'TIER ' + this.tier, tierStyle: 'transform:scale(' + (1 + 0.25 * cl(1 - (c - this.tierAt) / 500)).toFixed(3) + ')',
      xpBar: 'width:' + (top ? 100 : 100 * this.xp / K.xpPerTier).toFixed(1) + '%', xpText: top ? 'TOP TIER REACHED' : this.xp.toLocaleString('en-US') + ' / ' + K.xpPerTier.toLocaleString('en-US') + ' XP TO TIER ' + (this.tier + 1) + (this.premium ? '  ·  +25% XP' : ''),
      premBox: this.premium ? 'background:rgba(10,24,18,.86);border:2px solid rgba(123,240,164,.7)' : 'background:rgba(40,26,4,.88);border:2px solid #FFC440;box-shadow:0 0 ' + (20 + 8 * Math.sin(t * 3) + 30 * nk2).toFixed(0) + 'px rgba(255,180,40,.55)',
      premTitle: this.premium ? 'PREMIUM ACTIVE' : 'THE GOLD ROW', premLine1: 'Every gold reward of the season', premLine2: '+25% pass XP on everything you do',
      premHook: this.premium ? 'THE WHOLE ROW IS YOURS: ' + this.short(gb) + ' BELI + ' + gr + ' ROLLS' : w[0] > 0 ? w[0] + ' READY THE MOMENT YOU BUY: ' + this.short(w[1]) + ' BELI + ' + w[2] + ' ROLLS' : 'THE WHOLE ROW: ' + this.short(gb) + ' BELI + ' + gr + ' ROLLS', premHookStyle: 'color:' + (this.premium ? '#7BF0A4' : '#FFE7A0'),
      showBuy: !this.premium, buyTap: this.onBuy, buyStyle: 'transform:scale(' + (1 + 0.04 * Math.sin(t * 4) + 0.12 * nk2).toFixed(3) + ')', skipTap: this.onSkip,
      railStyle: 'left:' + x1.toFixed(1) + 'px;width:' + (xN - x1).toFixed(1) + 'px', railFill: 'left:' + x1.toFixed(1) + 'px;width:' + Math.max(0, you - x1).toFixed(1) + 'px', youStyle: 'left:' + you.toFixed(1) + 'px',
      leftTap: this.onLeft, rightTap: this.onRight, allTap: this.onAll, allText: n > 0 ? 'CLAIM ALL (' + n + ')' : 'NOTHING TO CLAIM',
      allStyle: n > 0 ? 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 5px 0 #7A4A08,0 0 ' + (14 + 6 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,180,40,.6)' : 'background:rgba(10,14,30,.88);color:#8FA0C2;border:1.5px solid rgba(160,185,230,.35)',
      demoXp: this.onXp, showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
