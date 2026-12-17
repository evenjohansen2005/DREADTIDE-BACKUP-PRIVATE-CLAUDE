class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's shop (docs/game/11-shop-live.md 11.1 to 11.3). Robux prices live on Roblox, not in the game's data:
    // the bundle prices below are the ones the old page showed, the single things carry no number here.
    // rate, away, night: the demo player's income, what a night away pays without and with VIP, how long that night is
    this.K = { rate: 1240, away: { free: [0.5, 4], vip: [0.6, 8], vipp: [0.75, 12] }, night: 10, gems: 412, gift: [5, 50000] };
    // a pass: [name, its sign]
    this.PASS = [['Auto Fish', 'hook'], ['+1 Crew Slot', 'crew'], ['2x Beli', 'coins'], ['Fast Bloodline Timer', 'clock'], ['Extra Stash Slot', 'shield'], ['VIP', 'crown'], ['VIP+', 'crown'], ['Battle Pass Premium', 'book']];
    // a bundle: [name, what it saves in %, price as the old page showed it, its lines [sign, text], the passes inside, how rich its chest is]. The first is the one put forward
    this.BUNDLE = [["Captain's Bundle", 63, 'R$ 560', [['fruit', '10 of every reroll'], ['coins', '2x Beli forever'], ['crew', 'A 4th crew slot']], [2, 1], 1],
      ['Starter Bundle', 37, 'R$ 560', [['flame', '5 Bloodline rerolls, 5,000 Beli and the Auto Fish pass']], [0], 0],
      ['Open Waters Bundle', 62, 'R$ 1,200', [['crown', '25 of every reroll and all 7 game passes']], [0, 1, 2, 3, 4, 5, 6], 2]];
    // a thing used up when used: [name, sign, its price in gems, what it is]
    this.ITEM = [['5 Bloodline rerolls', 'flame', 50, 'Five more pulls at a Bloodline.'], ['5 Style rerolls', 'burst', 50, 'Five more pulls at a fighting Style.'], ['5 Weapon rerolls', 'sword', 50, 'Five more pulls at a Weapon.'], ['5 Fruit rerolls', 'fruit', 50, 'Five more pulls at a Devil Fruit.'], ['50M Beli', 'coins', 100, 'Fifty million Beli, at once.'], ['Skip a pass tier', 'chev', 50, 'One Battle Pass tier, with its rewards.']];
    this.TIP = [['Small thanks', 'heart', 'A tip for the crew. It changes nothing in the game.'], ['Big thanks', 'heart', 'A bigger tip. You are a legend.']];
    this.pay = 0; this.kind = 0; this.selB = 0; this.own = {}; this.gift = false; this.gems = this.K.gems; this.popAt = {}; this.flashAt = {};
    this.urls = {};
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onPay = [0, 1].map(function (p) { return function (e) { self.grab(e); self.pay = p; self.snd('ui_tap', 0.35, p ? 1.15 : 1); }; });
    this.onKind = [0, 1, 2].map(function (k) { return function (e) { self.grab(e); self.kind = k; self.snd('ui_tap', 0.35); }; });
    this.onBundle = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); self.selB = i; self.kind = 0; self.snd('ui_tap', 0.35, 1.1); }; });
    this.onBuyBundle = [0, 1, 2].map(function (i) { return function (e) { self.grab(e); self.buyBundle(i); }; });
    this.onBuy = function (k, i) { return function (e) { self.grab(e); self.buy(k, i); }; };
  }
  grab(e) { if (e) this.auInit(); }      // no 3D canvas on this board
  /*__ENGINE__*/
  /*__AUDIO__*/
  fmt(v) { return Math.round(v).toLocaleString('en-US'); }
  short(v) { return v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : Math.round(v).toLocaleString('en-US'); }
  night(key) { var a = this.K.away[key]; return this.K.rate * a[0] * Math.min(this.K.night, a[1]) * 3600; }
  // a sign from the star chart's set, in one colour
  sign(name, col) {
    var key = name + col; if (this.urls[key]) return this.urls[key]; var g = this.A.glyphs[name];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + (g.f ? '<path fill-rule="evenodd" d="' + g.f + '" fill="' + col + '"/>' : '') + (g.s ? '<path d="' + g.s + '" fill="none" stroke="' + col + '" stroke-width="' + g.w + '" stroke-linecap="round"/>' : '') + '</svg>';
    return (this.urls[key] = "background-image:url('data:image/svg+xml;utf8," + encodeURIComponent(svg).replace(/'/g, '%27') + "')");
  }
  // a chest, drawn: 0 a plain crate with a little in it, 1 iron-bound and full, 2 gold and overflowing
  chest(t) {
    var key = 'chest' + t; if (this.urls[key]) return this.urls[key];
    var wood = [['#A6733C', '#5E3A18'], ['#8E5C2C', '#472A10'], ['#F2C352', '#9A6408']][t], band = ['#7A6650', '#A7B2C2', '#FFF3C4'][t], dark = ['#2E1C0C', '#24160A', '#5A3A06'][t], s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 172"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + wood[0] + '"/><stop offset="1" stop-color="' + wood[1] + '"/></linearGradient><radialGradient id="c" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF6CC"/><stop offset=".5" stop-color="#FFC440"/><stop offset="1" stop-color="#A86C08"/></radialGradient></defs>';
    s += '<ellipse cx="100" cy="158" rx="78" ry="9" fill="#000" opacity=".45"/>';
    s += '<path d="M34 86 L47 24 Q100 8 153 24 L166 86 Z" fill="' + dark + '" stroke="' + wood[1] + '" stroke-width="5" stroke-linejoin="round"/><path d="M47 24 Q100 8 153 24" fill="none" stroke="' + band + '" stroke-width="7" stroke-linecap="round"/>';
    var n = [5, 11, 17][t], seed = 7 + t * 13, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < n; i++) { var row = i % 3, cx = 58 + rnd() * 84, cy = 82 - row * 9 - rnd() * (4 + t * 5); s += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="13" ry="6.5" fill="url(#c)" stroke="#8A5E0C" stroke-width="1.5"/>'; }
    var gems = [[], ['#6FD8FF', '#FF7A9A'], ['#6FD8FF', '#FF7A9A', '#B58BFF', '#7BF0A4']][t];
    gems.forEach(function (col, k) { var gx = 66 + k * 24 + rnd() * 6, gy = 60 - (k % 2) * 12 - t * 4; s += '<path d="M' + gx + ' ' + (gy - 11) + ' L' + (gx + 9) + ' ' + gy + ' L' + gx + ' ' + (gy + 12) + ' L' + (gx - 9) + ' ' + gy + ' Z" fill="' + col + '" stroke="#fff" stroke-width="1.2" stroke-opacity=".7"/>'; });
    s += '<rect x="26" y="82" width="148" height="72" rx="9" fill="url(#w)" stroke="' + dark + '" stroke-width="5"/><path d="M30 106 H170 M30 130 H170" stroke="' + dark + '" stroke-width="2" opacity=".4"/>';
    s += '<rect x="50" y="82" width="14" height="72" fill="' + band + '"/><rect x="136" y="82" width="14" height="72" fill="' + band + '"/><rect x="26" y="82" width="148" height="11" rx="4" fill="' + band + '"/>';
    s += '<rect x="88" y="90" width="24" height="28" rx="5" fill="url(#c)" stroke="#6E4A08" stroke-width="2.5"/><circle cx="100" cy="101" r="4" fill="#3A2206"/><rect x="98.5" y="102" width="3" height="9" fill="#3A2206"/>';
    if (t > 0) s += '<path d="M150 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#FFF6CC"/><path d="M44 50 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" fill="#FFF6CC"/>';
    return (this.urls[key] = "background-image:url('data:image/svg+xml;utf8," + encodeURIComponent(s + '</svg>').replace(/'/g, '%27') + "')");
  }
  claim() { if (this.gift) return; this.gift = true; this.popAt.gift = this.clock + 350; this.snd('fanfare', 0.45, 1, 0.35); }
  buyBundle(i) { var self = this, B = this.BUNDLE[i]; if (this.own['b' + i]) { this.snd('ui_tap', 0.4, 0.7); return; } this.own['b' + i] = 1; this.selB = i; this.kind = 0; B[4].forEach(function (p, n) { if (!self.own[p]) { self.own[p] = 1; self.popAt['p' + p] = self.clock + 200 + n * 120; } }); this.popAt['b' + i] = this.clock; this.snd('coins', 0.5); this.snd('reveal_epic', 0.45, 1, 0.1); this.claim(); }
  buy(k, i) {   // DEMO: nothing is charged. In the game a Robux press opens Roblox's own purchase prompt
    if (k === 0) { if (this.own[i] || this.pay === 1) { this.snd('ui_tap', 0.4, 0.7); return; } this.own[i] = 1; this.popAt['p' + i] = this.clock; this.snd('coins', 0.5); this.snd('unlock', 0.45, 1.1, 0.08); this.claim(); return; }
    if (k === 1 && this.pay === 1) { var cost = this.ITEM[i][2]; if (this.gems < cost) { this.snd('ui_tap', 0.4, 0.7); return; } this.gems -= cost; this.popAt.gems = this.clock; }
    this.flashAt[k + '_' + i] = this.clock; this.snd('coins', 0.45); this.snd('ding', 0.4, 1.15, 0.08); if (this.pay === 0) this.claim();
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal); this.lastReal = real; this.clock += dtm;
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var pop = function (key, ms) { var a = self.popAt[key]; if (a === undefined || c < a) return 0; return cl(1 - (c - a) / (ms || 450)); };
    var green = 'background:linear-gradient(180deg,#5BE08A,#2FAE62 60%,#1E7C44);color:#062010;border:2.5px solid #062010;box-shadow:0 4px 0 #0E4A26', owned = 'background:rgba(47,174,98,.12);color:#7BF0A4;border:2px solid #2FAE62', off = 'background:rgba(255,255,255,.05);color:#7F8FB4;border:1.5px solid rgba(127,143,180,.4)', blue = 'background:linear-gradient(180deg,#8FE3FF,#3FB4E8 60%,#1C7AB0);color:#04202E;border:2.5px solid #04202E;box-shadow:0 4px 0 #0C4A6E';
    var goldRing = 'background:conic-gradient(from 30deg,#FFF3C8,#C9962A,#FFE9A8,#7A5410,#FFF3C8,#C9962A,#FFF3C8)', greenRing = 'background:conic-gradient(from 30deg,#D8FFE6,#2FAE62,#B8FFD0,#145A30,#D8FFE6,#2FAE62,#D8FFE6)';
    var says = ['Casts for you whenever the rod is ready.', 'Bring a 4th crew member: one more passive, one more mission.', 'You earn ' + this.fmt(K.rate) + ' Beli a second. With this: ' + this.fmt(K.rate * 2) + '.', 'A free Bloodline roll every 15 minutes, not every 30.', 'Keep a second item safe when you reroll.',
      'Ten hours away pays ' + this.short(this.night('vip')) + ', not ' + this.short(this.night('free')) + '.', 'Ten hours away pays ' + this.short(this.night('vipp')) + ', not ' + this.short(this.night('free')) + '.', "Every tier's gold reward, and 25% more pass XP."];
    var inB = this.BUNDLE[this.selB][4], B0 = this.BUNDLE[0], own0 = this.own.b0, gemsPay = this.pay === 1;
    // one voice per kind of button: plain green for an ordinary buy, shimmering gold for the best offer, a turning rainbow for the biggest
    var calm = 'background:#2FAE62;color:#062010;border:2px solid #062010', sh = (t * 55) % 160 - 30, hue = (t * 60) % 200;
    var gold = 'background:linear-gradient(105deg,#FFE27A 0%,#FFB428 ' + sh.toFixed(0) + '%,#FFFBE6 ' + (sh + 7).toFixed(0) + '%,#FFB428 ' + (sh + 14).toFixed(0) + '%,#E09A14 100%);color:#2A1406;border:3px solid #2A1406;box-shadow:0 5px 0 #7A4A08,0 0 ' + (22 + 10 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,196,64,.85)';
    var bow = 'linear-gradient(90deg,#FF6A6A,#FFC440,#7BF0A4,#6FD8FF,#B58BFF,#FF6A6A,#FFC440,#7BF0A4)', rainbow = 'background:' + bow + ';background-size:200% 100%;background-position:' + hue.toFixed(0) + '% 0;color:#12081C;border:3px solid #12081C;box-shadow:0 5px 0 #2A1A4A,0 0 ' + (18 + 8 * Math.sin(t * 3)).toFixed(0) + 'px rgba(180,140,255,.8)';
    var goods = this.PASS.map(function (x, i) { var col = i % 4, row = Math.floor(i / 4), mine = self.own[i], p = pop('p' + i, 520), inIt = !mine && inB.indexOf(i) >= 0;
      return { box: 'left:' + (28 + col * 309) + 'px;top:' + (332 + row * 110) + 'px;' + (inIt ? 'border:2px solid #FFC440;box-shadow:0 0 18px rgba(255,196,64,.35)' : mine ? 'border:1.5px solid rgba(47,174,98,.7)' : '') + (p > 0 ? ';transform:scale(' + (1 + 0.06 * p).toFixed(3) + ')' : ''),
        coin: (mine ? greenRing : goldRing) + ';box-shadow:0 4px 10px rgba(0,0,0,.5)' + (p > 0 ? ',0 0 ' + (30 * p).toFixed(0) + 'px #7BF0A4' : ''), icon: self.sign(x[1], mine ? '#B8FFD0' : '#FFE27A'), name: x[0].toUpperCase(), say: says[i], buy: self.onBuy(0, i), price: mine ? 'OWNED' : gemsPay ? 'ROBUX ONLY' : 'BUY WITH R$', buyStyle: mine ? owned : gemsPay ? off : calm }; });
    var items = this.ITEM.concat([this.TIP[0]]).map(function (x, i) { var tip = i >= self.ITEM.length, k = tip ? 2 : 1, n = tip ? 0 : i, fl = cl(1 - (c - (self.flashAt[k + '_' + n] || -9999)) / 1400), can = !tip && self.gems >= x[2];
      return { box: 'left:' + (28 + i * 176) + 'px' + (fl > 0 ? ';border:1.5px solid rgba(47,174,98,.8)' : ''), coin: goldRing + ';box-shadow:0 3px 8px rgba(0,0,0,.5)', icon: self.sign(x[1], '#FFE27A'), name: x[0].toUpperCase(), buy: self.onBuy(k, n),
        price: fl > 0 ? (tip ? 'THANK YOU' : 'YOURS') : gemsPay ? (tip ? 'ROBUX ONLY' : x[2] + ' GEMS') : tip ? 'TIP WITH R$' : 'BUY WITH R$', buyStyle: fl > 0 ? owned : gemsPay ? (tip || !can ? off : blue) : calm }; });
    var sides = [1, 2].map(function (bi, n) { var B = self.BUNDLE[bi], mine = self.own['b' + bi], sel = self.selB === bi, big = bi === 2;
      return { tap: self.onBundle[bi], box: 'top:' + (70 + n * 121) + 'px;' + (big ? 'border:2.5px solid transparent;background:linear-gradient(135deg,#2E1A56,#100C2A) padding-box,' + bow + ' border-box;background-size:auto,200% 100%;background-position:0 0,' + hue.toFixed(0) + '% 0' + (sel ? ';box-shadow:0 0 24px rgba(180,140,255,.5)' : '') : sel ? 'border:2px solid #FFC440;box-shadow:0 0 20px rgba(255,196,64,.3)' : ''), art: self.chest(B[5]), name: B[0].toUpperCase(), say: B[3][0][1], save: 'SAVE ' + B[1] + '%', buy: self.onBuyBundle[bi], price: mine ? 'OWNED' : gemsPay ? 'ROBUX ONLY' : B[2], buyStyle: 'top:' + (70 + n * 121 + 32) + 'px;' + (mine ? owned : gemsPay ? off : big ? rainbow : green) }; });
    var gp = pop('gift', 700);
    return {
      tabs: this.tabs, goods: goods, sides: sides, items: items,
      pays: [['ROBUX', ''], ['GEMS', '  ' + this.fmt(this.gems)]].map(function (x, p) { var on = self.pay === p; return { tap: self.onPay[p], name: x[0] + x[1], style: 'left:' + [296, 406][p] + 'px;' + (on ? (p === 0 ? green : blue) : 'background:rgba(13,20,44,.9);color:#FFE7A0;border:1.5px solid rgba(255,214,130,.4)') + (p === 1 ? ';transform:scale(' + (1 + 0.1 * pop('gems')).toFixed(3) + ')' : '') }; }),
      giftBox: this.gift ? 'border:1.5px solid #2FAE62;background:rgba(47,174,98,.12);transform:scale(' + (1 + 0.06 * gp).toFixed(3) + ')' : 'box-shadow:0 0 ' + (10 + 6 * Math.sin(t * 3)).toFixed(0) + 'px rgba(255,196,64,.25)', giftIcon: this.sign('heart', this.gift ? '#7BF0A4' : '#FFC440'), giftHead: this.gift ? 'BONUS CLAIMED' : 'FIRST PURCHASE BONUS', giftHeadStyle: 'color:' + (this.gift ? '#7BF0A4' : '#FFE27A'), giftSay: this.gift ? 'You got ' + K.gift[0] + ' of every reroll and ' + this.fmt(K.gift[1]) + ' Beli on top.' : '+' + K.gift[0] + ' of every reroll and ' + this.fmt(K.gift[1]) + ' Beli on top of whatever you buy first.',
      b0Tap: this.onBundle[0], b0Box: 'border:2.5px solid #FFC440;box-shadow:0 0 ' + (26 + 12 * Math.sin(t * 2.5)).toFixed(0) + 'px rgba(255,196,64,' + (this.selB === 0 ? '.55' : '.3') + ')', b0Glow: 'opacity:' + (0.75 + 0.25 * Math.sin(t * 2)).toFixed(2), b0Art: this.chest(B0[5]) + ';transform:translateY(' + (3 * Math.sin(t * 1.5)).toFixed(1) + 'px) scale(' + (1 + 0.08 * pop('b0', 500)).toFixed(3) + ')', b0Save: 'SAVE ' + B0[1] + '%', b0Name: B0[0].toUpperCase(),
      b0Lines: B0[3].map(function (ln, i) { return { box: 'top:' + (82 + i * 26) + 'px', icon: self.sign(ln[0], '#FFE27A'), text: ln[1] }; }), b0Buy: this.onBuyBundle[0], b0Price: own0 ? 'OWNED' : gemsPay ? 'ROBUX ONLY' : B0[2], b0BuyStyle: own0 ? owned : gemsPay ? off : gold, bonusNote: this.gift || own0 || gemsPay ? none : '', b0PriceStyle: this.gift || own0 || gemsPay ? 'margin-top:2px' : '',
      passSay: gemsPay ? 'Passes are bought with Robux.' : 'Yours for good. A gold edge means it is inside the bundle you tapped.', itemSay: gemsPay ? 'Gems buy these. You earn one gem for every minute you play.' : 'Used up when you use them.'
    };
  }
}
