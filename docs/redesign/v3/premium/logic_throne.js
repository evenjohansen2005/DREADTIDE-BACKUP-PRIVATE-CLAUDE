class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's premium offers (docs/game/11-shop-live.md 11.1 to 11.3). Robux prices live on Roblox, not in the game, so this board shows none.
    // a pass: [name, picture (a cell of the icon sheet), the key its line is written from]
    this.PASS = [['2x Beli', 2, 'beli'], ['Auto Fish', 0, 'fish'], ['+1 Crew Slot', 1, 'crew'], ['Fast Bloodline Timer', 3, 'timer'], ['Extra Stash Slot', 4, 'stash'], ['VIP', 5, 'vip'], ['VIP+', 6, 'vipp'], ['Battle Pass Premium', 7, 'pass']];
    // a bundle: [name, its chest closed, its chest open, what comes out [[picture, words]], the passes inside, how much less than one by one (%), the rolls of each kind inside]
    this.BUNDLE = [['Starter Bundle', 10, 10, [[8, '5 BLOODLINE ROLLS'], [2, '5,000 BELI'], [0, 'AUTO FISH']], [1], 37], ["Captain's Bundle", 11, 12, [[8, '10 OF EVERY ROLL'], [2, '2X BELI'], [1, '4TH CREW SLOT']], [0, 2], 63], ['Open Waters Bundle', 12, 12, [[8, '25 OF EVERY ROLL'], [5, 'ALL 7 PASSES']], [0, 1, 2, 3, 4, 5, 6], 62]];
    // a small thing: [name, picture, gems it costs (the owner's decision: gems buy rolls and small things, never passes), its line]
    this.ITEM = [['5 Bloodline rolls', 8, 50, 'Five more pulls at a Bloodline. Anything can come out.'], ['5 Style rolls', 8, 50, 'Five more pulls at a Style. Anything can come out.'], ['5 Weapon rolls', 8, 50, 'Five more pulls at a Weapon. Anything can come out.'], ['5 Fruit rolls', 8, 50, 'Five more pulls at a Devil Fruit. Anything can come out.'],
      ['Skip a pass tier', 7, 50, 'One tier up the Battle Pass, and its rewards in your hands now.'], ['50M Beli', 2, 100, 'Fifty million Beli, straight into your purse.']];
    // the numbers the lines are written from: this player's pay, and the game's rules for being away (Shared/Economy.lua, offline)
    this.K = { rate: 1240, away: { free: [0.5, 4], vip: [0.6, 8], vipp: [0.75, 12] }, night: 10, timer: [30, 15], gold: ['234M', 354], gems: 412, gift: [5, 50000] };
    this.CHEST = [[455, 524, 118], [640, 492, 164], [825, 524, 150]];      // where each chest stands on the steps: x, the floor under it, its size
    this.sel = ['b', 1]; this.own = {}; this.bought = {}; this.first = false; this.gems = this.K.gems; this.popAt = {}; this.selAt = 0; this.buyAt = -9999; this.tip = null;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    var pick = function (kind, i) { return function (e) { self.grab(e); self.sel = [kind, i]; self.selAt = self.clock; self.popAt[kind + i] = self.clock; self.snd(kind === 'b' ? 'unlock' : 'ui_tap', kind === 'b' ? 0.45 : 0.35, 1 + 0.04 * i); if (kind === 'b') self.snd('coins', 0.3, 1.2, 0.12); }; };
    this.onPass = this.PASS.map(function (p, i) { return pick('p', i); }); this.onChest = this.BUNDLE.map(function (b, i) { return pick('b', i); }); this.onItem = this.ITEM.map(function (t, i) { return pick('i', i); });
    this.onBuy = function (e) { self.grab(e); self.buy(false); }; this.onGems = function (e) { self.grab(e); self.buy(true); };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  night(k) { var a = this.K.away[k]; return this.K.rate * a[0] * Math.min(a[1], this.K.night) * 3600; }      // what a night away pays under these rules
  // an offer in the player's own numbers
  line(kind, i) {
    var K = this.K, f = this.fmt.bind(this);
    if (kind === 'i') return this.ITEM[i][3];
    if (kind === 'b') return ['Five Bloodline rolls, 5,000 Beli, and the rod that fishes by itself. You pay 37% less than for the three apart.', 'Ten of every roll, double Beli for good, and a fourth place in your crew. You pay 63% less than for the three apart.', 'Twenty-five of every roll and all seven passes, every one of them for good. You pay 62% less than one by one.'][i];
    var key = this.PASS[i][2];
    return key === 'beli' ? 'You earn ' + f(K.rate) + ' Beli a second. With this: ' + f(K.rate * 2) + '. Since you walked in here, that is ' + f(K.rate * this.clock / 1000) + ' Beli you did not get.'
      : key === 'fish' ? 'The rod casts itself the moment it is ready. About 12 catches a minute, while you do anything else.'
      : key === 'crew' ? 'A fourth place in your crew: one more passive switched on, one more mission out at sea.'
      : key === 'timer' ? 'Your free Bloodline roll comes every ' + K.timer[1] + ' minutes instead of ' + K.timer[0] + ': ' + Math.round(1440 / K.timer[1]) + ' a day, not ' + Math.round(1440 / K.timer[0]) + '.'
      : key === 'stash' ? 'A second safe place. When you roll, two finds are kept out of harm, not one.'
      : key === 'vip' ? 'A night away pays you ' + f(this.night('free')) + ' Beli today. With VIP the crew earns for 8 hours: ' + f(this.night('vip')) + '.'
      : key === 'vipp' ? 'Twelve hours of pay while you are gone. A night away: ' + f(this.night('vipp')) + ' Beli, not ' + f(this.night('free')) + '.'
      : 'The whole gold row of this season: ' + K.gold[0] + ' Beli and ' + K.gold[1] + ' rolls. And pass XP comes 25% faster.';
  }
  owned(kind, i) { return kind === 'p' ? !!this.own[i] : kind === 'b' ? !!this.bought[i] : false; }
  buy(gems) {   // DEMO: in the game the green button opens the Roblox purchase. Here it only plays what would follow
    var kind = this.sel[0], i = this.sel[1], self = this, n = 0;
    if (this.owned(kind, i)) { this.snd('ui_tap', 0.4, 0.7); return; }
    if (gems) { if (kind !== 'i') return; var cost = this.ITEM[i][2]; if (this.gems < cost) { this.snd('ui_tap', 0.45, 0.6); this.say((cost - this.gems) + ' gems short. You earn one for every minute you play.'); return; } this.gems -= cost; this.popAt.gem = this.clock; this.snd('stash', 0.5); this.snd('ding', 0.4, 1.2, 0.1); this.say('Paid with gems. ' + this.ITEM[i][0] + ' are yours.'); return; }
    if (kind === 'p') { this.own[i] = 1; this.popAt['p' + i] = this.clock; }
    if (kind === 'b') { this.bought[i] = 1; this.BUNDLE[i][4].forEach(function (p) { if (!self.own[p]) { self.own[p] = 1; self.popAt['p' + p] = self.clock + 250 + n * 140; n++; } }); }
    this.buyAt = this.clock; this.snd('coins', 0.55); this.snd(kind === 'b' ? 'fanfare' : 'reveal_epic', 0.5, 1, 0.1); this.snd('glory', 0.4, 1, 0.3);
    var gift = !this.first; this.first = true; this.popAt.gift = this.clock + 500;
    this.say((gift ? 'First purchase: +' + this.K.gift[0] + ' of every roll and ' + this.fmt(this.K.gift[1]) + ' Beli on top. ' : '') + 'This is a demo: no Robux were spent.');
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal); this.lastReal = real;
    this.clock += dtm; var c = this.clock;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: c });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); }, sheet = 'background-image:url(' + this.A.icons + ')';
    var cell = function (i, s) { return sheet + ';background-position:' + (-(i % 7) * s) + 'px ' + (-Math.floor(i / 7) * s) + 'px'; };
    var pop = function (key, ms) { var a = self.popAt[key]; if (!a) return 0; var k = (c - a) / (ms || 420); return k < 0 || k >= 1 ? 0 : Math.sin(k * 3.1416); };
    var kind = this.sel[0], si = this.sel[1], inBundle = kind === 'b' ? this.BUNDLE[si][4] : [], goldRing = 'conic-gradient(from 30deg,#FFF3C8,#C9962A,#FFE9A8,#7A5410,#FFF3C8,#C9962A,#FFF3C8)', greenRing = 'conic-gradient(from 30deg,#D8FFE6,#2FAE62,#B8FFD0,#145A30,#D8FFE6,#2FAE62,#D8FFE6)';
    var passes = this.PASS.map(function (p, i) { var left = i < 4, x = left ? 190 : 1090, y = 122 + (i % 4) * 104, own = self.own[i], sel = kind === 'p' && si === i, inb = inBundle.indexOf(i) >= 0, pp = pop('p' + i, 520), words = p[0].split(' ');
      return { tap: self.onPass[i], style: 'left:' + x + 'px;top:' + y + 'px;transform:translateY(' + (3 * Math.sin(t * 1.3 + i * 1.1)).toFixed(1) + 'px) scale(' + (1 + 0.3 * pp + (sel ? 0.08 : 0)).toFixed(3) + ')' + (pp > 0 ? ';filter:brightness(' + (1 + 1.2 * pp).toFixed(2) + ')' : ''),
        ring: 'background:' + (own ? greenRing : goldRing) + ';box-shadow:0 4px 10px rgba(0,0,0,.6),0 0 ' + (sel ? 26 : inb ? 18 + 8 * Math.sin(t * 5 + i) : 8).toFixed(0) + 'px ' + (own ? 'rgba(80,220,130,.8)' : 'rgba(255,200,80,' + (sel || inb ? '.95' : '.5') + ')') + (sel ? ',0 0 0 3px #fff' : ''),
        icon: cell(p[1], 48), name: p[0].toUpperCase(), nameStyle: 'color:' + (own ? '#7BF0A4' : sel || inb ? '#FFE7A0' : '#fff') + (p[0].length > 14 ? ';white-space:normal' : ''), tag: own ? 'YOURS' : inb ? 'IN THE CHEST' : '', tagStyle: own ? 'background:#0B2A10;color:#7BF0A4;border:1px solid rgba(123,240,164,.7)' : inb ? 'background:#FFC440;color:#2A1406;border:1px solid #2A1406' : none }; });
    var chests = this.BUNDLE.map(function (b, i) { var p = self.CHEST[i], sel = kind === 'b' && si === i, s = p[2] * (sel ? 1.1 : 1), pp = pop('b' + i, 500), got = self.bought[i];
      return { tap: self.onChest[i], style: 'left:' + (p[0] - s / 2).toFixed(1) + 'px;top:' + (p[1] - s - (sel ? 6 : 0) - 14 * pp).toFixed(1) + 'px;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px' + (pp > 0 ? ';filter:brightness(' + (1 + 0.9 * pp).toFixed(2) + ')' : ''),
        glow: 'background:radial-gradient(circle,rgba(255,200,80,' + (sel ? (0.55 + 0.15 * Math.sin(t * 4)).toFixed(2) : i === 1 ? '.28' : '.14') + '),rgba(255,200,80,0) 68%)', icon: cell(sel || got ? b[2] : b[1], s) + ';background-size:' + (7 * s).toFixed(1) + 'px ' + (2 * s).toFixed(1) + 'px;filter:drop-shadow(0 10px 8px rgba(0,0,0,.6))',
        seal: got ? 'YOURS' : i === 1 ? 'BEST VALUE  ·  ' + b[5] + '% LESS' : b[5] + '% LESS', sealStyle: got ? 'background:#0B2A10;color:#7BF0A4;border:1.5px solid rgba(123,240,164,.8)' : 'background:#C0392B;color:#fff;border:1.5px solid #2A1406;box-shadow:0 3px 0 #5A1408', name: b[0].toUpperCase(), nameStyle: 'color:' + (sel ? '#FFE7A0' : '#fff') }; });
    var loot = []; if (kind === 'b') { var B = this.BUNDLE[si], P = this.CHEST[si], n = B[3].length, top = P[1] - P[2] * 1.1 - 104;
      loot = B[3].map(function (it, j) { var k = cl((c - self.selAt - j * 110) / 380), e = 1 - Math.pow(1 - k, 3), off = (j - (n - 1) / 2) * 124; return { icon: cell(it[0], 44), t: it[1], style: 'left:' + (P[0] + off * e).toFixed(1) + 'px;top:' + (top + 90 * (1 - e) - 10 * Math.sin(e * 3.1416) + 4 * Math.sin(t * 1.6 + j)).toFixed(1) + 'px;opacity:' + cl(k * 2.5).toFixed(2) + ';transform:scale(' + (0.4 + 0.6 * e).toFixed(2) + ')' }; }); }
    var items = this.ITEM.map(function (it, i) { var left = i < 4, x = left ? 56 + i * 62 : 1058 + (i - 4) * 90, sel = kind === 'i' && si === i, colour = ['#FF5A5A', '#5AB4FF', '#FFC440', '#C77DFF'][i];
      return { tap: self.onItem[i], style: 'left:' + x + 'px;transform:scale(' + (1 + (sel ? 0.12 : 0) + 0.25 * pop('i' + i)).toFixed(3) + ')', ring: 'background:' + (i < 4 ? 'conic-gradient(from 30deg,#fff,' + colour + ',#fff,' + colour + ',#fff)' : goldRing) + ';box-shadow:0 3px 8px rgba(0,0,0,.6)' + (sel ? ',0 0 0 2.5px #fff,0 0 14px #FFC440' : ''), icon: cell(it[1], 30), name: it[0].toUpperCase().replace(' ROLLS', '') }; });
    var name = kind === 'p' ? this.PASS[si][0] : kind === 'b' ? this.BUNDLE[si][0] : this.ITEM[si][0], own = this.owned(kind, si), bk = cl(1 - (c - this.buyAt) / 900), gp = pop('gift', 700), gcost = kind === 'i' ? this.ITEM[si][2] : 0;
    return {
      tabs: this.tabs, passes: passes, chests: chests, loot: loot, items: items, sheet: sheet, bgStyle: 'background-image:url(' + this.A.throne + ');transform:scale(' + (1.012 + 0.012 * Math.sin(t * 0.17)).toFixed(4) + ')',
      flashStyle: bk < 0.01 ? none : 'background:radial-gradient(circle at 50% 45%,rgba(255,214,120,' + (0.5 * bk * bk).toFixed(3) + '),rgba(255,255,255,0) 65%)',
      giftText: this.first ? 'FIRST PURCHASE GIFT TAKEN: +5 OF EVERY ROLL, +50,000 BELI' : 'YOUR FIRST PURCHASE ALSO BRINGS +5 OF EVERY ROLL AND 50,000 BELI', giftStyle: (this.first ? 'background:rgba(10,24,18,.9);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.6)' : 'background:rgba(60,14,10,.9);color:#FFE7A0;border:1.5px solid #FFC440;box-shadow:0 0 ' + (10 + 5 * Math.sin(t * 3)).toFixed(0) + 'px rgba(255,180,40,.5)') + ';transform:scale(' + (1 + 0.1 * gp).toFixed(3) + ')',
      gemText: this.gems + ' GEMS', gemStyle: 'transform:scale(' + (1 + 0.18 * pop('gem')).toFixed(3) + ')',
      fName: name.toUpperCase(), fTag: own ? 'YOURS' : kind === 'i' ? 'USED UP WHEN SPENT' : kind === 'b' ? this.BUNDLE[si][5] + '% LESS THAN ONE BY ONE' : 'YOURS FOR GOOD', fTagStyle: own ? 'background:#0B2A10;color:#7BF0A4' : kind === 'b' ? 'background:#C0392B;color:#fff' : 'background:#7A4A08;color:#FFF3D0', fLine: this.line(kind, si),
      fTap: this.onBuy, fBtn: own ? 'YOURS' : 'BUY  ·  ROBUX', fBtnStyle: own ? 'background:rgba(10,24,18,.9);color:#7BF0A4;border:2px solid rgba(123,240,164,.7)' : 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:3px solid #0B2A10;box-shadow:0 5px 0 #1E6A2A' + (kind === 'i' ? '' : ';top:24px'),
      gTap: this.onGems, gBtn: kind === 'i' ? 'OR ' + gcost + ' GEMS' : '', gBtnStyle: kind === 'i' ? (this.gems >= gcost ? 'background:#0B1030;color:#BFE4FF;border:1.5px solid rgba(90,180,255,.8)' : 'background:#1A1A2A;color:#8FA0C2;border:1.5px solid rgba(160,185,230,.4)') : none,
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}
