class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the eight moments of the demo: the four tutorial steps, then what each boss opens (the game's old unlock ladder, docs/game/16)
    this.STAGE = ['FIRST FIGHT', 'FIRST UPGRADE', 'FIRST JOB', 'FIRST ROLL', 'TUTORIAL DONE', 'AFTER BOSS 1', 'AFTER BOSS 3', 'AFTER BOSS 6'];
    this.STEP = [['fight', 'WIN YOUR FIRST FIGHT'], ['upg', 'BUY YOUR FIRST UPGRADE'], ['jobs', 'START A JOB'], ['rolls', 'ROLL YOUR BLOODLINE']];
    this.WHY = { 1: 'Finish the tutorial', 2: 'Finish the tutorial', 3: 'Finish the tutorial', 4: 'Finish the tutorial', 5: 'Beat Captain Ironaxe', 6: 'Beat The Black Cat', 7: 'Beat The Smoke Marine' };
    this.GROUPS = ['REWARDS', 'GET STRONGER', 'ADVENTURE', 'SHOPS AND MORE'];
    // key, name, icon cell, bar slot (0..5) or -1, group in the menu, keycap, what it is, the stage that opens it, the picture behind it, what it says once the game is under way
    this.PG = [
      ['home', 'HOME', 0, 0, -1, '1', 'Your voyage at a glance', 4, 'sea', ''], ['fight', 'FIGHT', 1, 1, -1, '2', 'Beat the next stage', 0, 'sea', ''], ['jobs', 'JOBS', 2, 2, -1, '3', 'Beli while you play and while you are away', 2, 'harbour', ''],
      ['upg', 'UPGRADES', 7, 3, -1, '4', 'Spend Beli on power', 1, 'sea', ''], ['rolls', 'REROLLS', 3, 4, -1, '5', 'Roll fruits, styles, weapons, bloodlines', 3, 'sea', ''], ['train', 'TRAIN', 4, 5, -1, '6', 'Level up and learn Haki', 4, 'sea', ''],
      ['daily', 'DAILY', 5, -1, 0, 'Q', 'Streak and challenges', 4, 'hold', 'Day 3 streak'], ['pass', 'BATTLE PASS', 6, -1, 0, 'E', 'Season rewards', 7, 'sea', 'Tier 7 of 30'], ['rank', 'RANKINGS', 14, -1, 0, 'L', 'Top 50 pirates', 6, 'sea', 'You are #1,204'],
      ['skills', 'SKILLS', 8, -1, 1, '7', 'Your fight moves', 5, 'sea', '5 moves equipped'], ['gear', 'GEAR', 9, -1, 1, '8', 'Hats, coats, boots', 4, 'sea', '4 pieces worn'], ['rebirth', 'REBIRTH', 13, -1, 1, 'B', 'Start over, stronger', 7, 'phoenix', '1 stage to go'],
      ['crew', 'CREW', 10, -1, 2, '9', 'Recruits and missions', 6, 'cabin', '2 on missions'], ['fish', 'FISHING', 12, -1, 2, 'F', 'Catch Beli and fruit', 4, 'pier', 'Streak x1.15'], ['dungeon', 'DUNGEON', 11, -1, 2, 'G', 'Endless floors', 6, 'sea', 'Floor 12'],
      ['shop', 'GEAR SHOP', 15, -1, 3, '0', 'New stock every 5 min', 5, 'sea', ''], ['premium', 'PREMIUM', 16, -1, 3, 'X', 'Passes and bundles', 4, 'sea', ''], ['settings', 'SETTINGS', 17, -1, 3, '', 'Sound and more', 0, 'sea', '']];
    this.BARX = [190, 330, 470, 810, 950, 1090];
    this.by = {}; for (var i = 0; i < this.PG.length; i++) this.by[this.PG[i][0]] = this.PG[i];
    this.page = 'home'; this.bgNow = 'sea'; this.bgPrev = 'sea'; this.bgAt = -9999; this.navAt = -9999; this.open = false; this.openK = 0; this.openAt = -9999; this.shakeAt = {}; this.popAt = {}; this.advanceAt = -1; this.restock = 200;
    this.tip = null; this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    this.setStage(7, true); this.visited = { pass: 1, rebirth: 1 };      // the board opens on a player well into the game: nothing is new, three things are waiting
    var self = this;
    this.onPage = {}; this.PG.forEach(function (p) { self.onPage[p[0]] = function (e) { self.grab(e); self.visit(p[0]); }; });
    this.onMenu = function (e) { self.grab(e); self.toggle(); };
    this.onClose = function (e) { self.grab(e); if (self.open) self.toggle(); };
    this.onGuide = function (e) { self.grab(e); var g = self.guide(); if (!g) return; if (self.by[g[0]][3] >= 0) self.visit(g[0]); else if (!self.open) self.toggle(); };
    this.onNew = function (e) { self.grab(e); self.page = 'fight'; self.swap('sea'); self.setStage(0, true); self.open = false; self.snd('ui_tap', 0.4); self.say('A brand new player: only FIGHT is open.'); };
    this.onNext = function (e) { self.grab(e); if (self.s >= 7) { self.say('That is the whole ladder. NEW PLAYER starts it again.'); return; } self.setStage(self.s + 1, false); self.announce(); };
  }
  grab(e) {
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#shell');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('shell') || document.querySelector('#shell');
    if (!cv) return;
    this.cv = cv;      // no 3D canvas here: the shell is only where the keys are heard
    var host = typeof window !== 'undefined' ? window : null;
    if (host && host.addEventListener && !this.keysOn) { this.keysOn = true; host.addEventListener('keydown', function (ev) { if (ev.key === 'm' || ev.key === 'M') self.toggle(); else if (ev.key === 'Escape' && self.open) self.toggle(); }); }
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  say(text) { this.tip = { text: text, until: this.clock + 3400 }; this.forceUpdate(); }
  isOpen(p) { return p[7] <= this.s; }
  isNew(p) { return p[7] === this.s && this.s >= 5 && !this.visited[p[0]]; }
  swap(bg) { if (bg !== this.bgNow) { this.bgPrev = this.bgNow; this.bgNow = bg; this.bgAt = this.clock; } }
  // what is waiting at this moment of the game: page -> [count on the badge, the line on its tile, the reason on the for-you card], most important first
  setStage(s, fresh) {
    this.s = s; if (fresh) this.visited = {}; this.advanceAt = -1; var t = {}, order = [];
    var add = function (k, n, line, why) { t[k] = [n, line, why]; order.push(k); };
    if (s >= 6) add('crew', 1, 'Swordsman is back', 'The Swordsman is back with a haul');
    if (s >= 7) add('daily', 3, '3 to claim', 'Your day 3 gift and 2 finished tasks'); else if (s >= 4) add('daily', 1, 'Gift ready', 'Your first daily gift is ready');
    if (s >= 7) add('pass', 3, '3 tiers to claim', '3 pass rewards are waiting');
    if (s >= 4) add('upg', 4, '', 'You can afford 4 upgrades');
    this.todo = t; this.todoOrder = order;
  }
  announce() { var s = this.s, names = [], self = this; this.PG.forEach(function (p) { if (p[7] === s && s >= 4) { names.push(p[1]); self.popAt[p[0]] = self.clock; } }); this.snd('unlock', 0.5); this.snd('reveal_rare', 0.4, 1, 0.15); this.say(s === 4 ? 'TUTORIAL COMPLETE: the bar and the menu open up.' : names.length ? 'NEW: ' + names.join(', ') : this.STEP[s][1]); }
  // the one thing the game points at: the tutorial step, then anything new, then whatever is waiting
  guide() {
    if (this.s < 4) { var st = this.STEP[this.s]; return this.visited[st[0]] ? null : [st[0], st[1]]; }
    for (var i = 0; i < this.PG.length; i++) if (this.isNew(this.PG[i])) return [this.PG[i][0], 'NEW: ' + this.PG[i][1]];
    for (var j = 0; j < this.todoOrder.length; j++) { var k = this.todoOrder[j]; if (this.todo[k]) return [k, this.todo[k][2].toUpperCase()]; }
    return null;
  }
  waiting() { var n = 0, self = this; this.PG.forEach(function (p) { if (p[3] >= 0 || !self.isOpen(p)) return; if (self.todo[p[0]]) n += self.todo[p[0]][0]; else if (self.isNew(p)) n += 1; }); return n; }
  toggle() { this.open = !this.open; this.openAt = this.clock; this.snd(this.open ? 'letgo' : 'ui_tap', 0.4, this.open ? 1.3 : 0.9); if (this.open) this.snd('ui_tap', 0.25, 1.5, 0.08); }
  visit(k) {
    var p = this.by[k];
    if (!this.isOpen(p)) { this.shakeAt[k] = this.clock; this.snd('ui_tap', 0.45, 0.6); if (!this.open) this.say(this.WHY[p[7]] + ' to open ' + p[1] + '.'); return; }
    this.page = k; this.visited[k] = 1; delete this.todo[k]; this.navAt = this.clock; this.swap(p[8]); if (this.open) { this.open = false; this.openAt = this.clock; }
    this.snd('stash', 0.45); this.snd('ding', 0.3, 1.1, 0.1);
    if (this.s < 4 && this.STEP[this.s][0] === k) this.advanceAt = this.clock + 1500;      // DEMO: going there counts as doing the step
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; this.grab(null);
    var c = this.clock;
    this.openK += ((this.open ? 1 : 0) - this.openK) * Math.min(1, dt * (this.open ? 13 : 20));
    this.restock -= dt; if (this.restock <= 0) this.restock = 300;
    if (this.advanceAt >= 0 && c >= this.advanceAt) { this.setStage(this.s + 1, false); this.announce(); }
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: c });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); }, K = this.openK, g = this.guide(), gk = g ? g[0] : '', nav = 'background-image:url(' + this.A.nav + ')';
    var cell = function (i, s) { return nav + ';background-position:' + (-(i % 6) * s) + 'px ' + (-Math.floor(i / 6) * s) + 'px'; };
    var shake = function (k) { var a = self.shakeAt[k]; if (!a || c - a > 380) return 0; return Math.sin((c - a) * 0.06) * 7 * (1 - (c - a) / 380); };
    var red = 'background:#FF3B4E;color:#fff;border:2px solid #1A0F04;box-shadow:0 0 10px rgba(255,59,78,.8)';
    var bar = [], tiles = [], count = [0, 0, 0, 0], ti = 0;
    this.PG.forEach(function (p) {
      var k = p[0], op = self.isOpen(p), here = self.page === k, td = self.todo[k], isG = gk === k, nw = self.isNew(p), pp = cl(1 - (c - (self.popAt[k] || -9999)) / 700);
      if (p[3] >= 0) { bar.push({ name: p[1], tap: self.onPage[k], style: 'left:' + (self.BARX[p[3]] - 62) + 'px;' + (op ? '' : 'opacity:.6;') + 'transform:translateX(' + shake(k).toFixed(1) + 'px) translateY(' + (here ? -5 : isG && !self.open ? -4 * Math.abs(Math.sin(t * 4)) : 0).toFixed(1) + 'px) scale(' + (1 + 0.25 * pp).toFixed(3) + ')',
          topStyle: here ? '' : none, icon: cell(p[2], 56) + (op ? (here ? ';filter:drop-shadow(0 0 10px rgba(255,196,64,.9))' : '') : ';filter:brightness(0) opacity(.55)'), labelStyle: 'color:' + (here ? '#FFC440' : op ? '#A8B8D2' : '#5F6C88'),
          badge: !op ? '🔒' : td && td[0] ? String(td[0]) : '', badgeStyle: !op ? 'background:rgba(8,12,26,.95);border:1.5px solid rgba(160,185,230,.4);font-size:11px' : td && td[0] ? red : none }); return; }
      var gi = p[4], col = count[gi]++, x = (gi % 2 ? 576 : 24) + col * 176, y = gi < 2 ? 192 : 348, kk = cl((K * 1.5 - ti * 0.035) / 0.5); ti++;
      var line = !op ? self.WHY[p[7]] : td && td[1] ? td[1] : k === 'shop' && self.s >= 5 ? 'New stock in ' + Math.floor(self.restock / 60) + ':' + ('0' + Math.floor(self.restock % 60)).slice(-2) : self.s >= 7 && p[9] ? p[9] : p[6];
      tiles.push({ name: p[1], tap: self.onPage[k], icon: cell(p[2], 68) + (op ? ';filter:drop-shadow(0 5px 7px rgba(0,0,0,.55))' : ';filter:brightness(0) opacity(.5)'), nameStyle: 'color:' + (op ? '#fff' : '#6F7FA0'), line: line, lineStyle: 'color:' + (!op ? (shake(k) ? '#FF9A8A' : '#7A88A8') : td ? '#FFE7A0' : '#A9BBDB'),
        badge: !op ? '🔒' : td && td[0] ? String(td[0]) : '', badgeStyle: !op ? 'background:rgba(8,12,26,.96);border:1.5px solid rgba(160,185,230,.4);font-size:11px' : td && td[0] ? red : none, key: p[5], keyStyle: p[5] && op ? '' : none,
        tag: !op ? '' : isG ? 'GO HERE' : nw ? 'NEW' : '', tagStyle: (!op ? none : isG ? 'background:#FFC440;color:#2A1406;border:2px solid #2A1406;box-shadow:0 0 14px #FFC440;transform:translateX(-50%) translateY(' + (-5 * Math.abs(Math.sin(t * 4))).toFixed(1) + 'px)' : nw ? 'background:#7BF0A4;color:#0B2A10;border:2px solid #0B2A10;transform:translateX(-50%)' : none),
        style: 'left:' + x + 'px;top:' + y + 'px;opacity:' + kk.toFixed(2) + ';margin-top:' + ((1 - kk) * 18).toFixed(1) + 'px;margin-left:' + shake(k).toFixed(1) + 'px;' + (!op ? 'background:rgba(255,255,255,.025);border:1.5px dashed rgba(160,185,230,.22)' : isG ? 'background:linear-gradient(180deg,rgba(255,214,90,.20),rgba(120,70,8,.30));border:2.5px solid #FFC440;box-shadow:0 0 ' + (16 + 8 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,190,50,.7)' : td ? 'background:rgba(255,196,64,.08);border:1.5px solid rgba(255,196,64,.6)' : nw ? 'background:rgba(123,240,164,.08);border:1.5px solid rgba(123,240,164,.6)' : 'background:rgba(255,255,255,.055);border:1.5px solid rgba(160,185,230,.28)') });
    });
    var fy = []; if (this.s >= 4) { this.PG.forEach(function (p) { if (fy.length < 3 && self.isNew(p)) fy.push([p, 'New: ' + p[6].charAt(0).toLowerCase() + p[6].slice(1)]); }); this.todoOrder.forEach(function (k) { if (fy.length < 3 && self.todo[k]) fy.push([self.by[k], self.todo[k][2]]); }); }
    else if (g) fy.push([this.by[g[0]], this.STEP[this.s][1].charAt(0) + this.STEP[this.s][1].slice(1).toLowerCase()]);
    var wait = this.waiting(), menuHot = !this.open && (wait > 0 || (g && this.by[gk][3] < 0)), gx = g ? (this.by[gk][3] >= 0 ? this.BARX[this.by[gk][3]] : 640) : 0, bgk = cl((c - this.bgAt) / 500), nk = cl((c - this.navAt) / 350), P = this.by[this.page];
    var dots = []; for (var d = 0; d < 9; d++) { var dx = (d % 3) * 14, dy = Math.floor(d / 3) * 14, ang = K * 1.5708, cx = dx - 14, cy = dy - 14, onX = d % 2 === 0;      // the nine dots turn into an X while the menu is open
      dots.push({ style: 'left:' + (14 + cx * Math.cos(ang) - cy * Math.sin(ang)).toFixed(1) + 'px;top:' + (14 + cx * Math.sin(ang) + cy * Math.cos(ang)).toFixed(1) + 'px;background:' + (this.open ? '#FFE7A0' : '#FFC440') + ';opacity:' + (onX ? 1 : 1 - K).toFixed(2) + ';transform:rotate(' + (ang * 57.3).toFixed(0) + 'deg) scale(' + (onX ? 1 + 0.25 * K : 1).toFixed(2) + ')' }); }
    return {
      bar: bar, tiles: tiles, dots: dots, groups: this.GROUPS.map(function (n, i) { return { name: n, style: 'left:' + (i % 2 ? 578 : 26) + 'px;top:' + (i < 2 ? 163 : 319) + 'px;opacity:' + cl(K * 2).toFixed(2) }; }),
      foryou: fy.map(function (f, i) { var kk = cl((K * 1.5 - i * 0.05) / 0.5); return { name: f[0][1], why: f[1], tap: self.onPage[f[0][0]], icon: cell(f[0][2], 64), style: 'left:' + (24 + i * 362) + 'px;opacity:' + kk.toFixed(2) + ';margin-top:' + ((1 - kk) * 14).toFixed(1) + 'px;background:linear-gradient(180deg,rgba(255,214,90,.16),rgba(120,70,8,.26));border:2px solid rgba(255,196,64,.85);box-shadow:0 0 ' + (i === 0 ? 14 + 6 * Math.sin(t * 4) : 6).toFixed(0) + 'px rgba(255,180,40,.45)' }; }),
      forTitle: this.s < 4 ? 'YOUR NEXT STEP' : 'FOR YOU NOW', caughtUp: fy.length === 0, caughtText: this.s < 4 ? 'STEP DONE' : 'ALL CAUGHT UP. NOTHING IS WAITING.', menuSub: this.s < 4 ? 'MORE OPENS AS YOU PLAY' : 'EVERYTHING ELSE IN THE GAME',
      bgA: 'background-image:url(' + this.A[this.bgPrev] + ')', bgB: 'background-image:url(' + this.A[this.bgNow] + ');opacity:' + bgk.toFixed(2), pageName: P[1], pageSub: P[6], pageStyle: 'opacity:' + (nk * (1 - 0.75 * K)).toFixed(2) + ';transform:translateX(' + ((1 - nk) * -24).toFixed(1) + 'px)',
      stageText: (this.s + 1) + ' / 8  ·  ' + this.STAGE[this.s], demoNew: this.onNew, demoNext: this.onNext, closeTap: this.onClose, menuTap: this.onMenu, guideTap: this.onGuide,
      scrimStyle: K < 0.02 ? none : 'opacity:' + K.toFixed(2), sheetStyle: K < 0.02 ? none : 'opacity:' + cl(K * 1.6).toFixed(2) + ';transform:translateY(' + ((1 - K) * 46).toFixed(1) + 'px) scale(' + (0.9 + 0.1 * K).toFixed(3) + ')' + (this.open ? '' : ';pointer-events:none'),
      menuStyle: 'background:radial-gradient(circle at 50% 30%,#1B2550,#070A1C);border:4px solid ' + (this.open ? '#FFE7A0' : '#FFC440') + ';box-shadow:0 8px 0 #7A4A08,0 0 ' + (menuHot ? 26 + 12 * Math.sin(t * 5) : 14).toFixed(0) + 'px rgba(255,180,40,' + (menuHot ? '.9' : '.45') + ');transform:translateY(' + (menuHot ? -5 * Math.abs(Math.sin(t * 4)) : 0).toFixed(1) + 'px) scale(' + (1 + 0.06 * K).toFixed(3) + ')',
      gridStyle: '', menuLabel: this.open ? 'CLOSE' : 'MENU', menuLabelStyle: 'color:' + (this.open ? '#FFE7A0' : '#FFC440'), menuBadge: wait > 0 ? String(wait) : '', menuBadgeStyle: wait > 0 && !this.open ? 'background:#FF3B4E;color:#fff;border:2.5px solid #1A0F04;box-shadow:0 0 12px rgba(255,59,78,.9)' : none,
      guideText: g ? g[1] : '', guideStyle: !g || this.open ? none : 'left:' + gx + 'px;top:' + (this.by[gk][3] >= 0 ? 572 : 546) + 'px;transform:translateX(-50%) translateY(' + (-6 * Math.abs(Math.sin(t * 4))).toFixed(1) + 'px)',
      showTip: !!this.tip && !this.open, tipText: this.tip ? this.tip.text : ''
    };
  }
}
