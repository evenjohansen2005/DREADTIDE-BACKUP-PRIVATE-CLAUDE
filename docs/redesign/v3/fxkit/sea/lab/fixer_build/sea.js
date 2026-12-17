/* THE FISHING PAGE as a cut-through sea (docs/research/2026-12-13-brainstorm-4-fishing-page.md; the owner's yes: owner log entry 22).
   Above the waterline: the sunset. Below: the sea in seven depths, one per rarity. The hook sinks zone by zone; every zone passed means a rarer catch.
   Everything drawn here is something Roblox can do: flat pictures moved, turned, flipped and tinted (ImageColor3); frames with a gradient (UIGradient);
   a line (Path2D); additive light only as particle pictures (ParticleEmitter2D, Blend 1). No shader, no blur, no mask.
   The numbers are KNOBS (a proposal, NOT the game's data; src/ is untouched). */
(function () {
  'use strict';
  var K = window.K, C = window.CREATURES, SCN = window.SCENERY, E = K.ease, R = K.rnd, lerp = K.lerp, TAU = Math.PI * 2;
  var W = 1280, H = 720, WL = 232, ZH = 340, NZ = 10, HX = 640, SKYH = 473;
  var TIER = [
    { n: 'COMMON', z: 'SHALLOWS', c: '#C3CBD8', beli: 5000, snd: 'reveal_low' },
    { n: 'UNCOMMON', z: 'REEF', c: '#50D76E', beli: 20000, snd: 'reveal_low' },
    { n: 'RARE', z: 'OPEN BLUE', c: '#3C96FF', beli: 60000, snd: 'reveal_rare' },
    { n: 'EPIC', z: 'TWILIGHT', c: '#AF5AFF', beli: 200000, snd: 'reveal_epic' },
    { n: 'LEGENDARY', z: 'THE WRECK', c: '#FFB428', beli: 800000, snd: 'reveal_legend' },
    { n: 'MYTHICAL', z: 'THE ABYSS', c: '#FF3C6E', beli: 2500000, snd: 'reveal_mythic' },
    { n: 'SECRET', z: 'THE TRENCH', c: '#FFFFFF', beli: 10000000, snd: 'glory' }];
  // THE ZONES (owner, 2026-12-14: "deeper levels ... like zones? Rarities will be just randomly, but higher chance the lower u go").
  // A zone is a PLACE, not a rarity: any rarity can bite anywhere, deeper only makes the better ones likelier. The rod's line decides how deep it reaches.
  var ZONE = [{ n: 'SHALLOWS', c: '#C3CBD8' }, { n: 'REEF', c: '#50D76E' }, { n: 'OPEN BLUE', c: '#3C96FF' }, { n: 'TWILIGHT', c: '#AF5AFF' }, { n: 'THE WRECK', c: '#FFB428' }, { n: 'THE ABYSS', c: '#FF3C6E' }, { n: 'THE TRENCH', c: '#E6ECF8' },
    { n: 'THE VENTS', c: '#FF7A3A' }, { n: 'THE GRAVEYARD', c: '#8CFFE0' }, { n: 'THE VOID', c: '#A99CFF' }];
  // the second luck: any fish can come improved
  // (1 to 3 are a ladder: gold can turn out diamond, diamond rainbow. 4 and up each DO something; w = how often among the special ones. All a PROPOSAL.)
  var VAR = [null, { id: 'gold', n: 'GOLD', c: '#FFD24A', mult: 3 }, { id: 'diamond', n: 'DIAMOND', c: '#BFF6FF', mult: 10 }, { id: 'rainbow', n: 'RAINBOW', c: '#FF7AD9', mult: 30 },
    { id: 'molten', n: 'MOLTEN', c: '#FF8A2A', mult: 4, w: 12, perk: 'STREAK +5' },
    { id: 'frozen', n: 'FROZEN', c: '#9FE8FF', mult: 4, w: 12, perk: 'YOU BROKE THE ICE' },
    { id: 'charged', n: 'CHARGED', c: '#FFF26A', mult: 3, w: 10, perk: 'CHAIN CATCH' },
    { id: 'ghost', n: 'GHOST', c: '#8CFFE0', mult: 5, w: 8, minTier: 3, perk: 'IT SHOWS THE WAY DOWN' },
    { id: 'bloodmoon', n: 'BLOODMOON', c: '#FF3A4A', mult: 12, w: 0 },                  // only under a blood moon
    { id: 'festive', n: 'FESTIVE', c: '#7CF2B0', mult: 6, w: 0, perk: 'A GIFT INSIDE: +1 ROLL' },      // only in the winter fest
    { id: 'starlit', n: 'STARLIT', c: '#A99CFF', mult: 100, w: 1 }];
  function rollSpecial(tier) {
    if (wx && Math.random() < KNOB.wxBoost) { var bid = WX[wx.id].boost; for (var bi = 1; bi < VAR.length; bi++) if (VAR[bi].id === bid) return bi; }
    var w = [[1, KNOB.shineW]], tot = 0, i, r; for (i = 4; i < VAR.length; i++) if (!(VAR[i].minTier > tier)) w.push([i, VAR[i].w]); w.forEach(function (q) { tot += q[1]; }); r = Math.random() * tot;
    for (i = 0; i < w.length; i++) { r -= w[i][1]; if (r <= 0) break; } var v = w[Math.min(i, w.length - 1)][0];
    if (v === 1 && Math.random() < KNOB.diamond) { v = 2; if (Math.random() < KNOB.rainbow) v = 3; } return v;
  }
  function vid(v) { return v ? VAR[v].id : ''; }
  // WEATHER (owner's idea, 2026-12-14): an event repaints the whole page, raises luck, and makes its own special version likely. A PROPOSAL in every number.
  var WX = { starry: { n: 'STARRY NIGHT', c: '#A99CFF', tint: [150, 160, 235], hue: ['#1E34C8', .34], luck: 1.5, boost: 'starlit', line: 'STARLIT FISH ARE OUT' },
    blood: { n: 'BLOOD MOON', c: '#FF3A4A', tint: [215, 130, 140], hue: ['#B00E2C', .55], luck: 2, boost: 'bloodmoon', line: 'BLOODMOON FISH RISE' },
    storm: { n: 'THUNDERSTORM', c: '#FFF26A', tint: [110, 128, 160], hue: ['#34506E', .5], luck: 1.5, boost: 'charged', line: 'CHARGED FISH EVERYWHERE' },
    xmas: { n: 'WINTER FEST', c: '#7CF2B0', tint: [120, 160, 220], hue: ['#1A64B0', .4], luck: 1.5, boost: 'festive', line: 'FESTIVE FISH BRING GIFTS' } }, wx = null, wxK = 0, wxLast = null; Object.keys(WX).forEach(function (k) { WX[k].id = k; });
  var WXI = { starry: [['.....Y.....', '.....Y.....', '....YWY....', 'YYYYYWYYYYY', '.YYYWWWYYY.', '..YYYWYYY..', '..YYYYYYY..', '.YYYY.YYYY.', '.YY.....YY.'], { Y: '#A99CFF', W: '#FFFFFF' }],
    blood: [['....RRRR...', '..RRRRRRRR.', '.RRDRRRRRRR', '.RRRRRRDDRR', 'RRRRRRRDDRR', 'RRRDRRRRRRR', '.RRRRRRRRR.', '.RRRRRDRRR.', '..RRRRRRR..', '....RRR....'], { R: '#FF4654', D: '#B8142A' }],
    storm: [['..GGGGGG...', '.GGGGGGGGG.', 'GGGGGGGGGGG', '.GGGGGGGGG.', '....YYY....', '...YYY.....', '..YYYYY....', '....YY.....', '...YY......', '..Y........'], { G: '#7E8CA8', Y: '#FFF26A' }],
    xmas: [['.....W.....', '..W..W..W..', '...W.W.W...', '....WWW....', '.WWWWGWWWW.', '....WWW....', '...W.W.W...', '..W..W..W..', '.....W.....'], { W: '#FFFFFF', G: '#7CF2B0' }] };
  var PRICE = { starry: 39, storm: 39, xmas: 59, blood: 99 };            // Robux, A PROPOSAL (a developer product: the whole server gets the weather)
  function wxCard(w, by) {
    var c = $('wxCard'), ic = $('wxI'), spr = PIX.sprite(WXI[w.id][0], WXI[w.id][1]), ix = ic.getContext('2d'); ix.clearRect(0, 0, 12, 12); ix.drawImage(spr, Math.floor((12 - spr.width) / 2), Math.floor((12 - spr.height) / 2));
    $('wxN').textContent = w.n; $('wxN').style.color = w.c; $('wxL').textContent = 'LUCK x' + w.luck + ' · ' + wx.left + ' CASTS'; $('wxD').textContent = by || w.line; c.style.borderColor = w.c;
    K.tw(380, function (e) { c.style.opacity = Math.min(1, e * 2); c.style.transform = 'scale(' + lerp(.4, 1, e) + ')'; }, E.back).then(function () { return K.wait(2400); }).then(function () { return K.tw(300, function (e) { c.style.opacity = 1 - e; c.style.transform = 'translateY(' + (-40 * e) + 'px) scale(' + lerp(1, .5, e) + ')'; }, E.in); }).then(wxChip);
  }
  function wxStart(id, casts, by) { wx = { id: id, left: casts || KNOB.wxCasts }; wxLast = WX[id]; var w = WX[id]; K.flash(w.c, .35, 500); K.snd('glory', .5, .8); K.shake(4); $('wx').style.opacity = 0; wxClass(id); wxCard(w, by); }
  function wxClass(id) { var s = $('stage'); s.className = s.className.replace(/\bwx-\S+/g, '').trim(); if (id) s.classList.add('wx-' + id); }
  function wxChip() { var e = $('wx'); if (!e) return; if (S.state === 'show') return; if (!wx) { e.innerHTML = 'CALM SEA · CHANGE THE SKY'.replace('SEA · ', '· '); e.style.color = '#A9BBDB'; e.style.borderColor = '#46527E'; e.style.opacity = S.casts > 2 ? 1 : 0; return; } var w = WX[wx.id]; e.innerHTML = w.n + ' · LUCK x' + w.luck + ' · ' + wx.left + ' LEFT'; e.style.color = w.c; e.style.borderColor = w.c; e.style.opacity = 1; }
  function wxAfterCast() { if (wx) { wx.left--; if (wx.left <= 0) { wx = null; wxClass(null); K.pop('THE SKY CLEARS', { x: HX, y: 150, size: 34, color: '#FFFFFF', stroke: '#030A18', ms: 900 }); } wxChip(); } else if (S.casts === 5) wxStart('starry', 4); else if (S.casts > 9 && Math.random() < KNOB.wxChance) wxStart(pick(Object.keys(WX))); }
  var KNOB = { cool: 5000, bite: 1050, perfect: [.72, .94], grade: [.38, .55, .70, .82, .93], gradeBeli: [0, .05, .12, .25, .5, 1], fire: [5, 10, 20], fireBeli: [0, .25, .5, 1], double: .025, chestTaps: 4, chestWait: 5000, bag: !/[?&]bag=0/.test(location.search), pb: { ms: 1700, gold: .2, jack: .04, jackPearls: 8, wait: .45, max: 6, perZone: .45, net: .25 }, perfectBeli: .25, perBoss: 2, streakStep: .05, streakCap: 1, boot: 3,
    junkW: 1400, tierW: [4480, 2200, 1100, 450, 160, 50, 10], crateW: 74, chestW: 37, fruitW: 37, chestBeli: 500000,
    luckDeep: .06, deepPow: 1.12, sinkMs: .72, ownKind: .55, dive: .7, diveStep: .12, diveMin: .3, diveWin: 2200, diveBeli: .15, chain: .05, chainCap: 10, tease: .18, pass: .5, passLuck: .03, passMax: .92, special: 1 / 7, shineW: 50, bubble: .34, bubbleMs: 1700, bubbleLuck: 2, wxChance: .12, wxCasts: 6, wxBuy: 12, trial: 5, autoPrice: 149, autoPerfect: .5, wxBoost: .6, diamond: 1 / 5, rainbow: 1 / 5, giant: .03, chainMax: 3, moltenStreak: 5, eye: [8000, 1.48, 10], hookUp: [7000, 1.45, 15] };
  // THE RODS (owner, 2026-12-14: "different rods that get better aswell"). Each one looks different on the pier and DOES one thing of its own. Prices and numbers: A PROPOSAL.
  var RODS = [
    { n: 'BAMBOO ROD', line: 5, c: '#A9743A', wrap: '#6A4222', th: .9, tipS: [['.K.', 'K.K', '.K.'], { K: '#6A4222' }], price: 0, luck: 0, perk: 'THE ROD YOU START WITH' },
    { n: 'BRASS ROD', line: 6, c: '#D9A84A', wrap: '#8A5A18', th: 1, tipS: [['.YYY.', 'YW..Y', 'Y...Y', 'Y...Y', '.YYY.'], { Y: '#FFD24A', W: '#FFF6C8' }], price: 250000, luck: 2, perk: 'LUCK +2' },
    { n: 'CORAL ROD', line: 6, c: '#FF7A8A', wrap: '#FFF3D6', th: 1.1, tipS: [['W...W..', 'P.W.P.W', 'P.P.P.P', 'PPP.PPP', '.PPPPP.', '..PPP..', '...P...'], { P: '#FF5A78', W: '#FFE6EA' }], price: 2000000, luck: 3, bubble: 2, perk: 'LUCK +3 · THE GOLDEN BUBBLE COMES TWICE AS OFTEN' },
    { n: 'STORM ROD', line: 7, c: '#5A6C9A', wrap: '#FFF26A', th: 1.1, aura: 'spark', tipS: [['...YYY', '..YYY.', '.YYY..', 'YYYYYY', '..YYY.', '.YYY..', 'YY....'], { Y: '#FFF26A' }], price: 12000000, luck: 4, cool: .7, perk: 'LUCK +4 · THE LINE IS BACK 30% FASTER' },
    { n: 'DEEP SEA ROD', line: 8, c: '#2E6AD8', wrap: '#8CFFE0', th: 1.2, aura: 'glow', tipS: [['.KKK.', 'KCCCK', 'KCWCK', 'KCCCK', '.KKK.', '..K..'], { K: '#0B2A66', C: '#8CFFE0', W: '#FFFFFF' }], price: 80000000, luck: 6, floor: 1, perk: 'LUCK +6 · THE HOOK NEVER STOPS IN THE SHALLOWS' },
    { n: 'SEA KING ROD', line: 9, c: '#B01E3C', wrap: '#FFD24A', th: 1.35, aura: 'gold', tipS: [['Y..Y..Y', 'Y..Y..Y', 'YY.Y.YY', '.YYYYY.', '...Y...', '...R...', '...Y...'], { Y: '#FFD24A', R: '#FF3C6E' }], price: 600000000, luck: 9, special: 2, perk: 'LUCK +9 · SPECIAL FISH TWICE AS OFTEN' },
    { n: 'PRISM ROD', line: 9, c: '#FF7AD9', wrap: '#FFFFFF', th: 1.15, aura: 'prism', tipS: [['...W...', '..WCW..', '.WCMCW.', 'WCMMMCW', '.WCMCW.', '..WCW..', '...W...'], { W: '#FFFFFF', C: '#8CF0FF', M: '#FF7AD9' }], rbx: 299, luck: 6, pay: 1.5, prism: 1, perk: 'LUCK +6 · EVERY FISH PAYS x1.5' }];
  function ROD() { return RODS[S.rod]; }
  function rodPic(r) { var c = document.createElement('canvas'), x, i, th0 = Math.round(3 * (r.th || 1)); c.width = 44; c.height = 16; x = c.getContext('2d');
    for (i = 0; i <= 32; i++) { var y = 13 - Math.round(i * .25), th = i < 9 ? th0 : i < 22 ? Math.max(2, th0 - 1) : 1; x.fillStyle = '#05070F'; x.fillRect(1 + i, y - 1, 3, th + 2); }
    for (i = 0; i <= 32; i++) { var y2 = 13 - Math.round(i * .25), th2 = i < 9 ? th0 : i < 22 ? Math.max(2, th0 - 1) : 1; x.fillStyle = r.prism ? 'hsl(' + (i * 11) + ',95%,66%)' : (i < 7 || i % 7 === 3) ? r.wrap : r.c; x.fillRect(2 + i, y2, 1, th2); }
    x.fillStyle = '#05070F'; x.fillRect(7, 12, 5, 4); x.fillStyle = r.wrap; x.fillRect(8, 13, 3, 2); var sp = PIX.sprite(r.tipS[0], r.tipS[1]); x.drawImage(sp, 36 - Math.floor(sp.width / 2), Math.max(0, 5 - sp.height + 2)); return c; }
  var GAPS = [200, 200, 200, 200, 620, 620, 620], ZY = [0, 540, 1080, 1620, 2160, 3120, 4080, 5040, 5620, 6220, 6900];      // the open water under zones 4 to 6 is tall enough to be the stage of a colossal set piece (deepsets.js)      // owner (entry 44): every zone further apart. The old art of a zone is 340 tall; GAP of open water follows it.
  function DEEP(y, cap) { var z = Math.max(0, Math.min(cap || 7, Math.floor(y / ZH))), d = 0, i; for (i = 0; i < z; i++) d += GAPS[i]; return y + d; }      // an old depth (zones 340 apart) -> where it is now
  var ZY_NOTE;      // where each zone starts (world pixels under the waterline): the three new ones are deeper than the old
  function zoneAt(y) { for (var i = NZ - 1; i > 0; i--) if (y >= ZY[i]) return i; return 0; }
  var SC = [.75, .84, .94, 1, 1.12, 1.26, 1.335, 1.5, 1.68, 1.89];
  var S = { wallet: 0, streak: 0, eye: 0, hookLv: 0, reached: 0, fire: 0, bag: [], uid: 0, bait: {}, baitOn: null, quest: {}, secrets: {}, pearls: 0, pbMore: 0, pbSlow: 0, pbGold: 0, pbNet: 0, pbFat: 0, claimed: {}, B: 3, casts: 0, rolls: 0, rod: 0, rods: { 0: 1 }, log: {}, auto: false, state: 'load', next: 0, force: null, forceV: 0, guide: 0, bounty: 0, bubbles: 0 };
  // the first casts are set, so a new player meets the whole idea in a minute; after that the real odds
  var SCRIPT = [{ t: 1 }, { t: 0 }, { t: 2 }, { t: 0, v: 1 }, { junk: 1 }, { t: 3 }, { t: 1, v: 5 }, { t: 4 }];
  var $ = function (id) { return document.getElementById(id); };
  // EXIT GATE 2026-12-14 (player 5, art 2): ONE queue for the words in the middle of the screen. A line waits for a free lane (two lanes, stacked; one lane during a reveal), it never lands on another line.
  // Words that belong to a place (a bubble, a fish, the left side) are not queued: they pass `free` or are not in the middle.
  var POP0 = K.pop, CQ = [], CS = [0, 0];
  function cshow(str, o, y, size, ms) { var el = document.createElement('div'); el.className = 'k-pop cq'; el.textContent = str; el.style.left = HX + 'px'; el.style.top = y + 'px'; el.style.fontSize = size + 'px'; el.style.color = o.color || '#FFE27A'; el.style.webkitTextStroke = Math.max(4, size * .13) + 'px ' + (o.stroke || '#3A1A02'); $('text').appendChild(el);
    K.tw(130, function (e) { el.style.opacity = 1; el.style.transform = 'translate(-50%,-50%) scale(' + (1.2 - .2 * Math.round(e * 3) / 3) + ')'; }, E.out).then(function () { return K.wait(ms); }).then(function () { return K.tw(160, function (e) { el.style.opacity = 1 - Math.round(e * 3) / 3; }); }).then(function () { el.remove(); }); }
  function cpump() { var one = S.state === 'show' || S.state === 'ice', ys = one ? [100] : [244, 298], i;
    while (CQ.length) { var slot = -1; for (i = 0; i < ys.length; i++) if (K.t >= CS[i]) { slot = i; break; } if (slot < 0) return; var q = CQ.shift(); if (K.real - q.t > 4500) continue; var ms = Math.max(520, Math.min(q.o.ms || 800, 1300)); CS[slot] = K.t + ms + 330; cshow(q.s, q.o, ys[slot], Math.min(q.o.size || 34, slot || one ? 34 : 44), ms); } }
  K.pop = function (str, o) { o = o || {}; if (!o.free && Math.abs((o.x === undefined ? HX : o.x) - HX) < 76) { CQ.push({ s: str, o: o, t: K.real }); cpump(); return; } POP0(str, o); };
  // art 5: the letterbox bars cut the name plate, the Beli plate and the deck in half. Now the top plates and the deck slide out with the bars (CSS: #stage.lb); CAST stays, lifted clear of the bar.
  var BARS0 = K.bars; K.bars = function (on, ms) { $('stage').classList.toggle('lb', !!on); return BARS0(on, ms); };
  function home(el) { var x = 0, y = 0, w = el.offsetWidth, h = el.offsetHeight; while (el && el.id !== 'hud') { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x + w / 2, y + h / 2]; }      /* where a HUD thing sits when nothing is sliding */

  // ---------- the roll
  function kindsOf(t, zone) { var all = C.list.filter(function (s) { return s.tier === t && !s.kind && (s.zone || 0) <= (zone || 0); }), own = all.filter(function (s) { return s.zone; }); return own.length && Math.random() < KNOB.ownKind ? own : all; }      // a kind with `zone` lives only that deep; down there it is the likelier catch
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function weights(lucky, zone) { zone = zone || 0;
    lucky = (lucky || 1) * (wx ? WX[wx.id].luck : 1); var lk = S.eye + ROD().luck, w = [['junk', S.guide ? 0 : KNOB.junkW / (1 + .05 * lk) * (BX.junk === undefined ? 1 : BX.junk)]], i;
    for (i = 0; i < TIER.length; i++) w.push(['t' + i, (zone >= 9 && i < 2 || zone >= 7 && i < 1 ? 0 : KNOB.tierW[i]) * Math.pow(KNOB.deepPow, i * zone) * (1 + KNOB.luckDeep * lk * i * .5) * (i ? lucky : 1)]);          // a GHOST showed the way: nothing shallower than where it was caught
    w.push(['crate', KNOB.crateW * (1 + KNOB.luckDeep * lk * 4) * lucky], ['chest', KNOB.chestW * (1 + KNOB.luckDeep * lk * 4) * lucky * (BX.chest || 1)], ['fruit', KNOB.fruitW * (1 + KNOB.luckDeep * lk * 5) * lucky]);
    return w;
  }
  // how deep this cast goes: from the rod's floor, it passes each border with a chance that luck raises, never past the end of the rod's line
  function rollZone(q) { if (q && q.z !== undefined) return q.z; if (q && q.t !== undefined) return Math.min(q.t, NZ - 1); if (q) return 0; var lk = S.eye + ROD().luck, p = Math.min(KNOB.passMax, KNOB.pass + KNOB.passLuck * lk + (wx ? .08 : 0)), z = Math.max(S.guide, ROD().floor || 0), top = ROD().line; while (z < top && Math.random() < p) z++; return Math.min(z, top); }
  function outcome(q, lucky, zone) {
    lucky = lucky || 1; var o = { v: 0, lucky: lucky }, key;
    if (lucky > 1 && q && q.t !== undefined && q.v === undefined && !q.id) q = { t: Math.min(6, q.t + 1) };          // on the scripted first casts a popped bubble is one depth deeper, so the tap is felt
    if (q && q.id && q.t === undefined && C.by[q.id]) q.t = C.by[q.id].tier;      // a catch forced by its name alone takes its own rarity (a check without it crashed here)
    if (q) key = q.junk ? 'junk' : q.kind || 't' + q.t;
    else { var w = weights(lucky, zone), tot = 0, r, i; for (i = 0; i < w.length; i++) tot += w[i][1]; r = Math.random() * tot; for (i = 0; i < w.length; i++) { r -= w[i][1]; if (r <= 0) break; } key = w[Math.min(i, w.length - 1)][0]; }
    if (key === 'junk') { o.kind = 'junk'; o.sp = C.by[pick(['boot', 'boot', 'anchor', 'poster'])]; o.depth = -1; o.L = -1; o.tag = 'JUNK'; o.col = '#8A93A6'; }
    else if (key === 'crate') { o.kind = 'crate'; o.sp = C.by.crate; o.depth = 4; o.L = 3; o.tag = 'SUPPLY'; o.col = '#50D76E'; o.roll = 'STYLE OR WEAPON ROLL'; }
    else if (key === 'chest') { o.kind = 'chest'; o.sp = C.by.chest; o.depth = 4; o.L = 4; o.tag = 'TREASURE'; o.col = '#FFB428'; o.roll = 'ROLL'; o.base = KNOB.chestBeli; }
    else if (key === 'fruit') { o.kind = 'fruit'; o.sp = C.by.fruit; o.depth = 5; o.L = 5; o.tag = 'DEVIL FRUIT'; o.col = '#B46BFF'; o.roll = 'FRUIT ROLL'; }
    else {
      o.kind = 'fish'; o.tier = +key.slice(1); o.sp = q && q.id ? C.by[q.id] : pick(kindsOf(o.tier, zone)); o.depth = o.L = o.tier; o.tag = TIER[o.tier].n; o.col = TIER[o.tier].c; o.base = TIER[o.tier].beli;
      if (q && q.v !== undefined) o.v = q.v; else if ((!q || (wx && q.v === undefined && !S.forceV)) && Math.random() < KNOB.special * (ROD().special || 1) * lucky * (wx ? 2.5 : 1) * (BX.finish || 1)) o.v = rollSpecial(o.tier);
      if (q && S.forceV) o.v = S.forceV; if (vid(o.v) === 'festive') o.roll = 'ROLL';
      var g = Math.random(); o.giant = (!q && Math.random() < KNOB.giant) || !!(q && q.king); o.kg = lerp(o.sp.kg[0], o.sp.kg[1], Math.pow(g, BX.heavy > 1 ? 1.7 / BX.heavy : 1.7)) * (o.giant ? 2.2 : 1);
    }
    o.zone = zone || 0; if (o.kind) o.depth = o.zone; if (o.kind === 'fish') o.wf = 1 + .8 * Math.pow(Math.max(0, Math.min(1, (o.kg / (o.giant ? 2.2 : 1) - o.sp.kg[0]) / (o.sp.kg[1] - o.sp.kg[0]))), .8);      // weight pays, and only upward: the lightest of its kind x1, the heaviest x1.8
    return o;
  }
  function chance(key) { var w = weights(), tot = 0, me = 0; w.forEach(function (x) { tot += x[1]; if (x[0] === key) me = x[1]; }); return me / tot; }

  // ---------- pictures and colours
  var sea, sx, act, ax, dpr = 1, PIX = window.PIX, PX = PIX.PX, lo, vis, lv, vc, LAB = [];      // lo: the sea on the art-pixel grid; vis: the canvas the player sees; lv: lines, made hard
  var WATER = [[0, [110, 232, 222]], [70, [52, 196, 208]], [ZH, [27, 158, 194]], [ZH * 2, [18, 120, 176]], [ZH * 3, [13, 87, 150]], [ZH * 4, [10, 60, 118]], [ZH * 5, [7, 40, 88]], [ZH * 6, [4, 24, 58]], [2380, [2, 10, 30]], [2700, [34, 8, 14]], [2960, [16, 6, 16]], [3260, [4, 18, 26]], [3560, [3, 4, 14]], [4240, [1, 1, 6]]]; WATER.forEach(function (s) { s[0] = DEEP(s[0]); });
  function water(y) { var i; for (i = 0; i < WATER.length - 2; i++) if (y < WATER[i + 1][0]) break; var a = WATER[i], b = WATER[i + 1], p = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [lerp(a[1][0], b[1][0], p), lerp(a[1][1], b[1][1], p), lerp(a[1][2], b[1][2], p)]; }
  function dark(y, k) { var w = water(y), q = function (v, d) { return Math.round(lerp(v, d, k) / 6) * 6; }; return 'rgb(' + q(w[0], 2) + ',' + q(w[1], 12) + ',' + q(w[2], 30) + ')'; }
  var tmap = new Map();
  function tintC(cv, color) { var m = tmap.get(cv); if (!m) { m = {}; tmap.set(cv, m); } if (m[color]) return m[color]; var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; var x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(cv, 0, 0); return (m[color] = c); }
  var mmap = new Map();
  function multC(cv, color) { var m = mmap.get(cv); if (!m) { m = {}; mmap.set(cv, m); } if (m[color]) return m[color]; var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; var x = c.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(cv, 0, 0); return (m[color] = c); }
  // what water does to a colour at a depth: it lets less and less through, red first
  function under(y, far) { var w = water(y), k = Math.min(1, y / 2200), q = function (v, d) { return Math.round(lerp(255, lerp(v, d, .25) * 1.25 + 40, (far ? .9 : .55) + k * .3) / 8) * 8; }; return 'rgb(' + Math.min(255, q(w[0], 0)) + ',' + Math.min(255, q(w[1], 20)) + ',' + Math.min(255, q(w[2], 60)) + ')'; }
  var scratch = document.createElement('canvas');
  function tintNow(cv, fill) { if (scratch.width < cv.width || scratch.height < cv.height) { scratch.width = Math.max(scratch.width, cv.width); scratch.height = Math.max(scratch.height, cv.height); } var x = scratch.getContext('2d'); x.globalCompositeOperation = 'copy'; x.fillStyle = fill; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-over'; return scratch; }
  function hue(t, off) { return 'hsl(' + Math.round((t / 4 + (off || 0)) % 360) + ',95%,64%)'; }
  function rainbow(x, w, t) { var g = x.createLinearGradient(0, 0, w, 0), i; for (i = 0; i <= 6; i++) g.addColorStop(i / 6, 'hsl(' + Math.round((i * 60 + t / 3) % 360) + ',96%,62%)'); return g; }
  // draw one frame of a loop. anchor 'c' = the middle of the fish at (x, y); 'n' = its nose at (x, y). The fish looks left unless flip.
  function blit(x, cv, fr, w, h, px, py, s, flip, rot, alpha, anchor) {
    x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.scale((flip ? -1 : 1) * s, s); x.globalAlpha = alpha === undefined ? 1 : alpha;
    x.drawImage(cv, 0, 0, w, h, -(fr.ox + (anchor === 'n' ? 0 : .5 * fr.u)), -fr.oy, fr.w, fr.h); x.restore();      // w, h: the frame's own size in art pixels (a shared tint canvas can be larger)
  }
  function glow(x, px, py, size, color, a) { var im = K.tint('glow', color); if (!im) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(im, px - size / 2, py - size / 2, size, size); x.restore(); }

  // ---------- the scene
  var cam = { y: 0, ty: 0 }, hook = { x: HX, y: -60, moving: false }, flo = { on: false, x: HX, y: 0, dip: 0, bob: 0, sag: 46 }, rod = { load: 0, whip: 0 }, A = null, T = null, cur = null;
  var borderF = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], amb = [], rip = [], bub = [], motes = [], shafts = [], ghost = null, biteAt = 0, biteDone = null, ring = 0;
  var BUF = /[?&]buf=2/.test(location.search) ? 2 : 4, BS = BUF / 4, MQ = 4 / BUF;      // 4: things move in single screen pixels (smooth); ?buf=2 is the cheaper, steppier drawing          // the sea is drawn BUF buffer pixels per art pixel: the art stays chunky, movement gets BUF times finer (owner: "smoother animations")
  function sy(wy) { return wy - Math.round(cam.y / MQ) * MQ + WL; }
  function tip() { var l = rod.load, w = rod.whip; return [462 + l * 46 - w * 150, -158 + l * 62 - w * 40]; }
  function addAmb(sp, z, lay, o) {
    var y0 = ZY[z] + R(46, ZY[z + 1] - ZY[z] - 46), f = Object.assign({ sp: sp, lay: lay, x: R(-200, 1480), y0: y0, dir: Math.random() < .5 ? -1 : 1, v: R(16, 40) * (sp.px > 250 ? .8 : 1), ph: R(0, 1), bob: R(4, 12), bf: R(.4, 1), bp: R(0, 6), turn: 0, flee: 0, rot: 0, gp: R(0, 6),
      fr: PIX.frames(sp, 'sil', sp.px * lay), a: 1 }, o || {});
    f.far = f.lay < .7; f.y = f.y0; f.col = dark(f.y0, f.far ? .2 : .58); f.tint = under(f.y0, f.far); amb.push(f); return f;
  }
  // the scenery was built with zones 340 apart: move every piece down to where its zone is now. Things that stand ON a piece (plants, lights) go with that piece.
  function deepen() { var P = SCN.pieces; P.forEach(function (p) { p.dy = DEEP(p.y + p.c.height / 2, 6) - (p.y + p.c.height / 2); });
    function own(o) { for (var i = 0; i < P.length; i++) { var p = P[i]; if (o.x >= p.x - 40 && o.x <= p.x + p.c.width + 40 && o.y >= p.y - 150 && o.y <= p.y + p.c.height + 20) return p.dy; } return DEEP(o.y, 6) - o.y; }
    SCN.plants.forEach(function (o) { o.y += own(o); }); SCN.glows.forEach(function (o) { o.y += own(o); }); SCN.jelly.forEach(function (o) { var d = DEEP(o.y0, 6) - o.y0; o.y0 += d; o.y += d; });
    P.forEach(function (p) { p.y += p.dy; }); }
  function populate() {
    var counts = [5, 6, 5, 3, 2, 2, 1, 2, 2, 1], z, i;
    for (z = 0; z < NZ; z++) { var ks = kindsOf(z > 6 ? 12 - z : z); for (i = 0; i < counts[z]; i++) addAmb(ks[(i + (z === 0 ? 1 : 0)) % ks.length], z, z >= 3 ? (i % 2 ? .46 : .64) : i % 3 === 2 ? .6 : .86); }
    // shoals: one of sardines near the surface, small far ones that only give the sea its size
    [[C.by.sardine, 0, .86, 150, 9, 110, 44], [C.by.sardine, 0, .34, 250, 16, 150, 50], [C.by.jib, 2, .3, 830, 12, 170, 60], [C.by.sardine, 1, .3, 560, 14, 140, 46]].forEach(function (g) {
      var lead = addAmb(g[0], g[1], g[2], { y0: g[3], v: R(26, 40), x: R(200, 900) }); for (i = 0; i < g[4]; i++) addAmb(g[0], g[1], g[2], { lead: lead, dx: R(-g[5], g[5]), dy: R(-g[6], g[6]), ph: R(0, 1), wp: R(0, 6), wf: R(.5, 1.3) }); });
    amb.sort(function (a, b) { return a.lay - b.lay; });
    for (i = 0; i < 70; i++) motes.push({ x: R(0, W), y: R(0, 7000), r: R(1, 2.6), v: R(3, 12), p: R(0, 6) });
    for (i = 0; i < 7; i++) shafts.push({ x: 60 + i * 190 + R(-50, 50), w: R(50, 130), p: R(0, 6), a: R(.07, .15) });
  }
  function stepAmb(dt, t) {
    var s = dt / 1000;
    amb.forEach(function (f) {
      var py = f.y, px = f.x;
      if (f.lead) { var L = f.lead, wob = Math.sin(t / 1000 * f.wf + f.wp), sc = L.flee > 0 ? 1.9 : 1; f.x += ((L.x + f.dx * (L.dir > 0 ? -1 : 1) * sc + wob * 14) - f.x) * Math.min(1, s * (L.flee > 0 ? 3 : 1.6)); f.y = L.y + f.dy * sc + Math.cos(t / 1000 * f.wf * 1.3 + f.wp) * 7; f.dir = L.dir; f.turn = L.turn; f.flee = L.flee; f.ph += s * (L.flee > 0 ? 3 : 1.5); }
      else {
        f.flee = Math.max(0, f.flee - dt);
        if (f.turn > 0) { f.turn += dt / 460; if (f.turn >= .5 && !f.flip2) { f.dir *= -1; f.flip2 = true; } if (f.turn >= 1) f.turn = 0; }
        else {
          // swim in pulses: a few beats of the tail, then a glide
          var glide = .72 + .28 * Math.sin(t / 1000 * (.5 + f.bf * .4) + f.gp); f.x += f.dir * f.v * (f.flee > 0 ? 4.4 : glide) * s; f.gl = glide;
          if ((f.x < -300 && f.dir < 0) || (f.x > 1580 && f.dir > 0)) f.dir *= -1;
          else if (f.flee <= 0 && f.x > 140 && f.x < 1140 && Math.random() < s * .045) { f.turn = .001; f.flip2 = false; }
        }
        f.ph += s * (f.flee > 0 ? 2.8 : (.55 + f.v / 50) * (.6 + (f.gl || 1) * .6));
        f.y = f.y0 + Math.sin(t / 1000 * f.bf + f.bp) * f.bob + (f.flee > 0 ? (f.fy || 0) * (1 - f.flee / 800) : 0);
        if (hook.moving && f.flee <= 0 && Math.abs(f.x - hook.x) < 190 && Math.abs(f.y - hook.y) < 100) { f.flee = 800; f.dir = f.x < hook.x ? -1 : 1; f.turn = 0; f.fy = (f.y < hook.y ? -1 : 1) * R(10, 40); f.y0 += f.fy * .5; }
      }
      // the nose follows where it is going
      var vy = (f.y - py) / Math.max(.001, s), vx = Math.abs(f.x - px) / Math.max(.001, s) + 20, want = Math.max(-.5, Math.min(.5, Math.atan2(vy, vx))) * (f.dir > 0 ? 1 : -1); f.rot += (want - f.rot) * Math.min(1, s * 5);
    });
    if (!ghost && S.state === 'idle' && Math.random() < s / 26) ghost = { x: -700, y: 370, fr: PIX.frames(C.by.seaking, 'sil', 1350), ph: 0 };
    if (ghost) { ghost.x += 70 * s; ghost.ph += s * .5; if (ghost.x > 2100) ghost = null; }
  }
  function pieces(layer) {
    var top = cam.y - WL, bot = top + H;
    SCN.pieces.forEach(function (p) { if (p.layer !== layer || p.y > bot || p.y + p.c.height < top) return; var l = PIX.low(p.c); sx.globalAlpha = p.a; if (p.flip) { sx.save(); sx.translate(p.x + l.W, sy(p.y)); sx.scale(-1, 1); sx.drawImage(l, 0, 0, l.W, l.H); sx.restore(); } else sx.drawImage(l, p.x, sy(p.y), l.W, l.H); });
    sx.globalAlpha = 1;
  }
  // a slow loop shown smoothly: two neighbouring frames, the second fading in over the first (Roblox: two ImageLabels, one changing its transparency)
  function slow(fr, ph, draw) { var n = fr.f.length, p = ((ph % 1) + 1) % 1 * n, i = Math.floor(p), k = p - i; draw(fr.f[i % n], 1); if (k > .04) draw(fr.f[(i + 1) % n], k); }
  function plants(layer, t) {
    var top = cam.y - WL - 40, bot = top + H + 620;
    SCN.plants.forEach(function (p) {
      if (p.layer !== layer || p.y < top || p.y > bot) return;
      var fr = PIX.frames(p.sp, layer === 'near' ? 'sil' : 'col', p.sp.px * Math.max(.4, Math.round(p.s * 4) / 4), 1, 8, PX, -1), c0 = layer === 'near' ? dark(p.y, .93) : null;
      var one = true;                               // pixel art steps from frame to frame, it never fades                     // dark near kelp and far plants: one frame is enough, nobody sees the step
      (one ? function (fr2, ph2, draw) { draw(fr2.f[Math.floor((((ph2 % 1) + 1) % 1) * fr2.f.length) % fr2.f.length], 1); } : slow)(fr, p.ph + t / 1000 * p.sp2, function (f, a) { sx.save(); sx.translate(p.x, sy(p.y)); sx.scale(p.flip ? -1 : 1, 1); sx.globalAlpha = p.a * a; sx.drawImage(c0 ? tintC(f, c0) : f, -fr.ox, -fr.oy, fr.w, fr.h); sx.restore(); });
    });
  }
  function jellies(t) {
    var top = cam.y - WL - 200, bot = top + H + 400;
    SCN.jelly.forEach(function (j) {
      j.y = j.y0 + Math.sin(t / 4200 + j.p) * 60; var jx = j.x + Math.sin(t / 6100 + j.p * 2) * 50; if (j.y < top || j.y > bot) return;
      var fr = PIX.frames(j.sp, 'col', j.sp.px * Math.max(.4, Math.round(j.s * 4) / 4), 1, 8, PX, 1);
      glow(sx, jx, sy(j.y) + 20 * j.s, 190 * j.s * (1 + .12 * Math.sin(t / 700 + j.p)), j.sp.lights[0].col, .5);
      var jf = fr.f[Math.floor((((j.ph + t / 1000 * .55) % 1) + 1) % 1 * fr.f.length) % fr.f.length]; sx.drawImage(jf, jx - fr.ox, sy(j.y) - fr.oy, fr.w, fr.h);
    });
  }
  function twinkle(t) { var top = cam.y - WL - 80, bot = top + H + 160; SCN.glows.forEach(function (g) { if (g.y < top || g.y > bot) return; var k = .5 + .5 * Math.sin(t / g.f + g.p); glow(sx, g.x, sy(g.y), g.r * (1 + k * .8), g.col, .25 + k * .6); }); }
  // what makes a rod its own: a reel at the hand, an ornament at the tip, and something it gives off (sparks, a lamp, gold dust, colours)
  function rodDress(x, rd, rx, ry, tx, ty) {
    var t = K.t, i, sp = rd._tip || (rd._tip = PIX.sprite(rd.tipS[0], rd.tipS[1])), q = function (v) { return Math.round(v / 4) * 4; };
    x.fillStyle = '#1A0E05'; x.fillRect(q(rx) - 12, q(ry) - 4, 24, 24); x.fillStyle = rd.wrap; x.fillRect(q(rx) - 8, q(ry), 16, 16); x.fillStyle = rd.c; x.fillRect(q(rx) - 4, q(ry) + 4, 8, 8);
    var ha = t / 300, hx = q(rx + Math.cos(ha) * 12), hy = q(ry + 8 + Math.sin(ha) * 12) ; if (S.state === 'haul' || S.state === 'fly') { x.fillStyle = '#1A0E05'; x.fillRect(hx - 4, hy - 4, 12, 12); x.fillStyle = '#FFF3D6'; x.fillRect(hx, hy, 4, 4); } else { x.fillStyle = '#1A0E05'; x.fillRect(q(rx) + 8, q(ry) + 12, 12, 12); x.fillStyle = '#FFF3D6'; x.fillRect(q(rx) + 12, q(ry) + 16, 4, 4); }
    x.imageSmoothingEnabled = false; x.drawImage(sp, q(tx) - sp.width * 2, q(ty) - sp.height * 4 + 4, sp.width * 4, sp.height * 4);
    if (rd.aura === 'spark') { for (i = 0; i < 3; i++) { var ph = (t / 90 + i * 37) % 11; if (ph < 4) { x.fillStyle = i ? '#FFF26A' : '#FFFFFF'; x.fillRect(q(tx + Math.sin(i * 9 + Math.floor(t / 990)) * 26), q(ty - 14 + Math.cos(i * 5 + Math.floor(t / 990)) * 22), 4, 4 + (i % 2) * 4); } } }
    if (rd.aura === 'glow') glow(sx, tx, ty - 10, 120 + Math.sin(t / 300) * 16, '#8CFFE0', .7);
    if (rd.aura === 'gold') { glow(sx, tx, ty - 12, 110, '#FFD24A', .6); for (i = 0; i < 4; i++) { var gp = ((t / 900 + i * .25) % 1); x.fillStyle = '#FFE27A'; x.globalAlpha = 1 - gp; x.fillRect(q(tx - 20 + i * 14 + Math.sin(i * 3 + t / 500) * 4), q(ty + gp * 46), 4, 4); } x.globalAlpha = 1; }
    if (rd.aura === 'prism') { glow(sx, tx, ty - 10, 110, 'hsl(' + (t / 8 % 360) + ',95%,66%)', .65); for (i = 0; i < 5; i++) { x.fillStyle = 'hsl(' + ((t / 6 + i * 60) % 360) + ',95%,66%)'; x.fillRect(q(tx - 28 - i * 10), q(ty - 2 + Math.sin(t / 200 + i) * 6 + i * 3), 8, 4); } }
  }
  // the fisher: someone is sitting on the pier. He leans back on a bite, hops on a catch, sleeps while Auto fishes.
  var FISHER = ['....KKKK....', '...KRRRRK...', '..KRRRRRRKK.', '..KSSSSSSKRK', '..KSKSSKSK.K', '..KSSSSSSK..', '...KSSSSK...', '..KWBWWBWK..', '.KWWBWWBWWK.', '.KSWWWWWWSK.', '.KSKBBBBKSK.', '..KKBBBBKK..', '...KBKKBK...', '...KBK.KBK..', '...KSK.KSK..', '...KK...KK..'], fisher;
  // THE SHIP'S CAT sits on the pier beside the fisher: it blinks, perks up at a bite, jumps for a good catch and bolts upright when the line snaps
  var CAT = ['........K..K', '.......KOKOK', '.......KOOOK', '.......KGOGK', 'K......KOWOK', 'KK....KOOOK.', '.K..KKOOOOK.', '.KKKOOOOOOK.', '..KOOOOWWOK.', '..KOOOOWWOK.', '..KKKKKKKKK.'], cat = { c: null, scare: -9999 };
  function drawCat(x, wl, t) {
    if (!cat.c) cat.c = PIX.sprite(CAT, { K: '#0A1226', O: '#E8862A', W: '#FFF3E0', G: '#7CF29A' });
    var st = S.state, good = st === 'show' && cur && cur.L >= 3, sc = Math.max(0, 1 - (t - cat.scare) / 500), dy = good ? -Math.abs(Math.round(Math.sin(t / 120) * 4)) * 4 : -Math.round(Math.sin(sc * Math.PI) * 6) * 4, cx = 44, cy = wl - 156 - 44 + dy;
    x.imageSmoothingEnabled = false; x.drawImage(cat.c, cx, cy, 48, 44);
    if ((t % 3400) < 130 && !good) { x.fillStyle = '#E8862A'; x.fillRect(cx + 32, cy + 12, 4, 4); x.fillRect(cx + 40, cy + 12, 4, 4); }
    if (st === 'bite' || st === 'dive') { x.fillStyle = '#FFFFFF'; x.fillRect(cx + 34, cy - 24, 4, 12); x.fillRect(cx + 34, cy - 8, 4, 4); }
    if (good) { x.fillStyle = '#FF6A9A'; var hy = cy - 20 - (Math.floor(t / 160) % 3) * 4; x.fillRect(cx + 28, hy, 4, 4); x.fillRect(cx + 36, hy, 4, 4); x.fillRect(cx + 28, hy + 4, 12, 4); x.fillRect(cx + 32, hy + 8, 4, 4); }
  }
  var heroH = null; if (window.PEOPLE) PEOPLE.ready(function () { PEOPLE.isReady = true; });
  function drawFisher(x, wl, t) {
    if (!fisher) fisher = PIX.sprite(FISHER, { K: '#0A1226', R: '#E2283A', S: '#F2B88A', W: '#F4F8FF', B: '#2A46B0' });
    var st = S.state, dy = st === 'bite' ? -4 : st === 'show' ? -Math.abs(Math.round(Math.sin(t / 110) * 2)) * 4 : Math.round(Math.sin(t / 900)) * 2, dx = (st === 'bite' || st === 'haul' ? -4 : 0) - Math.round(Math.max(0, rod.whip) * 2) * 4, fx = 108 + dx, fy = wl - 176 - 44 + dy;
    x.imageSmoothingEnabled = false;
    /* owner entry 64: the fisher is the game's ONE base hero (pages/shared/people.js), no hat of an older page; the old sprite stays as a fallback */
    if (window.PEOPLE && PEOPLE.isReady) { if (!heroH) heroH = PEOPLE.avatar(window.PLAYER && PLAYER.look, Object.assign({}, window.PLAYER && PLAYER.gear, { hat: null })); PEOPLE.draw(x, heroH, 110 + dx, wl - 156 + dy, { size: 'small', anim: st === 'show' ? 'cheer' : 'sit', tick: Math.floor(t / 200), k: 3 }); fx = 84 + dx; fy = wl - 216 + dy; } /* sitting at 3 px per art px: standing at 4 the head left the top of the screen */
    else x.drawImage(fisher, fx, fy, 48, 64);
    if (S.auto && st !== 'show') { var zp = (t / 1600) % 1; x.globalAlpha = 1 - zp; x.fillStyle = '#FFFFFF'; var zx = fx + 52 + zp * 14, zy = fy - 4 - zp * 26; zx = Math.round(zx / 4) * 4; zy = Math.round(zy / 4) * 4; x.fillRect(zx, zy, 12, 4); x.fillRect(zx + 4, zy + 4, 4, 4); x.fillRect(zx, zy + 8, 12, 4); x.globalAlpha = 1; }
  }
  // the server is alive: now and then someone else's catch slides in (in the real game these are real players; here the names are made up)
  // the place has a sound: the sea at the pier, the deep when the hook goes down, and each weather its own air (made with ElevenLabs, 2026-12-14)
  var BEDS = { '': 'amb_sea', storm: 'amb_rain', starry: 'amb_night', blood: 'amb_blood', xmas: 'amb_xmas' }, ambAt = 0, gullAt = 12000;
  function ambience(t) { if (t < ambAt || S.state === 'load' || S.state === 'wait') return; ambAt = t + 250; var d = Math.max(0, Math.min(1, cam.y / 500)), on = BEDS[wx ? wx.id : ''];
    Object.keys(BEDS).forEach(function (k) { var n = BEDS[k]; K.loop(n, n === on ? .34 * (1 - d * .85) : (n === 'amb_sea' && wx ? .1 * (1 - d) : 0), 1, 1.2); }); K.loop('amb_deep', .42 * d, 1, .8);
    if (t > gullAt) { gullAt = t + R(16000, 34000); if (!wx && d < .2) K.snd('gulls', .22, R(.9, 1.1)); } }
  var FEEDN = ['CaptainMilo', 'SaltyDog42', 'LunaTide', 'MangoPirate', 'K0rsair', 'BubbleQueen', 'IronKeel', 'ReefRunner'], feedAt = 9000;
  function feedTick(t) { if (t < feedAt || S.state === 'panel' || S.state === 'show') return; feedAt = t + R(11000, 21000); var e = $('feed'), sp = pick(C.list.filter(function (s) { return !s.kind && s.tier >= 2; })), v = Math.random() < .45 ? pick([1, 1, 2, 4, 5, 6]) : 0, tc = TIER[sp.tier].c;
    e.innerHTML = '<b style="color:#7CF29A">' + pick(FEEDN) + '</b> caught a ' + (v ? '<b style="color:' + VAR[v].c + '">' + VAR[v].n + '</b> ' : '') + '<b style="color:' + tc + '">' + sp.name + '</b>';
    K.tw(260, function (k) { e.style.opacity = k; e.style.transform = 'translateX(' + (-40 * (1 - k)) + 'px)'; }, E.out).then(function () { return K.wait(3600); }).then(function () { K.tw(400, function (k) { e.style.opacity = 1 - k; }); }); }
  function drawRod(x, wl, tx, ty) {
    var hero = window.PEOPLE && PEOPLE.isReady, bx = hero ? 134 : 128, by = wl - (hero ? 178 : 180) + (S.state === 'bite' ? -4 : 0), qx = 300, qy = wl - 232 - rod.whip * 40, L = [], Rr = [], i, n = 18, rd = ROD(), rc = rd.prism ? 'hsl(' + Math.floor(K.t / 12 % 360 / 30) * 30 + ',95%,66%)' : rd.c;
    for (i = 0; i <= n; i++) { var p = i / n, u = 1 - p, px = u * u * bx + 2 * u * p * qx + p * p * tx, py = u * u * by + 2 * u * p * qy + p * p * ty, dx = 2 * u * (qx - bx) + 2 * p * (tx - qx), dy = 2 * u * (qy - by) + 2 * p * (ty - qy), l = Math.hypot(dx, dy), w = lerp(hero ? 6 : 9, 3.2, p) * (rd.th || 1); L.push([px - dy / l * w, py + dx / l * w, px, py, dx / l, dy / l]); Rr.push([px + dy / l * w, py - dx / l * w]); }
    x.beginPath(); L.forEach(function (q, i) { if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); for (i = n; i >= 0; i--) x.lineTo(Rr[i][0], Rr[i][1]); x.closePath(); x.strokeStyle = '#1A0E05'; x.lineWidth = 8; x.lineJoin = 'round'; x.stroke(); x.fillStyle = rc; x.fill();
    x.strokeStyle = rd.wrap; x.lineWidth = 6; for (i = 0; i <= n; i++) if (i < 3 || i % 4 === 2) { x.beginPath(); x.moveTo(L[i][0], L[i][1]); x.lineTo(Rr[i][0], Rr[i][1]); x.stroke(); }
    rodDress(x, rd, L[3][2], L[3][3] - 4, tx, ty); fireDraw(x, L, n, K.t);
    x.strokeStyle = '#FFFFFF'; x.globalAlpha = 0; x.lineWidth = 1.6; x.beginPath(); for (i = 1; i < n; i++) { var q = L[i]; if (i > 1) x.lineTo(q[2] + q[5] * 1.6, q[3] - q[4] * 1.6); else x.moveTo(q[2] + q[5] * 1.6, q[3] - q[4] * 1.6); } x.stroke();
    x.globalAlpha = 1; [3, 7, 11, 15].forEach(function (k) { var q = L[k]; x.strokeStyle = '#FFE27A'; x.lineWidth = 5; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(Rr[k][0], Rr[k][1]); x.stroke(); });
    x.fillStyle = '#1A0E05'; x.beginPath(); x.arc(L[2][2] - L[2][5] * 14, L[2][3] + L[2][4] * 14, 16, 0, TAU); x.fill(); x.fillStyle = '#5A6274'; x.beginPath(); x.arc(L[2][2] - L[2][5] * 14, L[2][3] + L[2][4] * 14, 12, 0, TAU); x.fill(); x.fillStyle = '#FFE27A'; x.beginPath(); x.arc(L[2][2] - L[2][5] * 14, L[2][3] + L[2][4] * 14, 5, 0, TAU); x.fill();
  }
  // the hook and its lure (Roblox: one small picture that turns a little as it sinks, and a glint)
  var HOOKP;
  function drawHook(x, hx, hy, t) {
    if (!HOOKP) HOOKP = PIX.sprite(['....KKK....', '...KYWYK...', '...KY.YK...', '...KYYYK...', '....KYK.KK.', '....KWKKRRK', '....KWKRRWK', 'K...KYKRRRK', 'KK..KYK.KRK', 'KYK.KYK..K.', 'KYK.KYK....', 'KYYKYYK....', '.KYYYYK....', '..KYYK.....', '...KK......'], { K: '#3A2203', Y: '#FFD24A', W: '#FFF6C8', R: '#E23A3A' });
    var sw = Math.round(Math.sin(t / 300) * 1.2 + (hook.moving ? Math.sin(t / 90) : 0)) * PX;
    x.drawImage(HOOKP, Math.round((hx - 22) / SNAP) * SNAP + sw, Math.round((hy - 8) / SNAP) * SNAP, 44, 60);
    var tw = Math.sin(t / 170); if (tw > .55) glow(x, hx - 9, hy + 22, 64 * tw, '#FFFFFF', (tw - .55) * 1.6);
  }
  // THE THREE NEW ZONES under the Trench. The Vents: chimneys that glow and throw embers. The Graveyard: the ribs of something huge, and ghost lights.
  // The Void: black water with stars in it, and two eyes that open now and then.
  function hsh(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  // THE THREE DEEP ZONES. The hook goes down a chasm: rock shelves grow out of both walls and the things worth looking at stand on them, so the middle stays free for the line.
  var SKULL = ['....########....', '..############..', '.##############.', '################', '####..####..####', '###....##....###', '###....##....###', '####..####..####', '#######..#######', '.######..######.', '..############..', '..#.#.#.#.#.#...', '..#.#.#.#.#.#...'];
  var SNAP = /[?&]snap=1/.test(location.search) ? 4 : 1;      // owner (entry 50, 'still choppy'): things that MOVE were placed on the 4-pixel art grid while the camera moved in single pixels, so the hook and everything on it shook against the sea. Now they move in single pixels too (the art itself stays chunky). ?snap=1 is the old way.
  function q4(v) { return Math.round(v / SNAP) * SNAP; }
  function ledge(x, side, y, w, h, seed, c0, c1, c2) { var r, rows = Math.ceil(h / 8), yy = q4(y); for (r = 0; r < rows; r++) { var k = r / rows, ww = Math.round(w * (1 - k * k * .82) * (.84 + .16 * hsh(seed, r)) / 8) * 8, xx = side < 0 ? 0 : W - ww; x.fillStyle = r === 0 ? c2 : r < 3 ? c1 : c0; x.fillRect(xx, yy + r * 8, ww, 8); if (r > 2) { x.fillStyle = c1; x.fillRect(side < 0 ? ww - 16 : xx, yy + r * 8, 16, 8); if (hsh(seed, r + 40) > .55) x.fillRect(side < 0 ? ww * hsh(seed, r + 60) * .7 : xx + 40 + (ww - 80) * hsh(seed, r + 60), yy + r * 8, 32, 8); } } }
  function chimney(x, t, cx, by, ch, cw, i) { var yy = q4(by), k;
    x.fillStyle = '#12070A'; x.fillRect(q4(cx), yy - q4(ch), cw, q4(ch)); x.fillRect(q4(cx - 12), yy - q4(ch * .55), cw + 24, q4(ch * .55)); x.fillRect(q4(cx - 24), yy - q4(ch * .24), cw + 48, q4(ch * .24));
    x.fillStyle = '#4A1C14'; x.fillRect(q4(cx), yy - q4(ch), 8, q4(ch * .45)); x.fillRect(q4(cx - 12), yy - q4(ch * .55), 8, q4(ch * .31)); x.fillRect(q4(cx - 24), yy - q4(ch * .24), 8, q4(ch * .24));
    x.fillStyle = '#2A0E0C'; for (k = 0; k < 5; k++) x.fillRect(q4(cx + 8 + hsh(i, k + 70) * (cw - 16)), yy - q4(ch * (.15 + hsh(i, k + 80) * .7)), 8, 4);
    x.fillStyle = '#FF7A3A'; x.fillRect(q4(cx), yy - q4(ch) - 4, cw, 4); x.fillStyle = '#FFE08A'; x.fillRect(q4(cx + 8), yy - q4(ch) - 4, cw - 16, 4); x.fillStyle = '#FF5A1E'; x.fillRect(q4(cx + cw / 2 - 2), yy - q4(ch), 4, q4(ch * .3)); x.fillRect(q4(cx + cw / 2 - 2) + 4, yy - q4(ch * .7), 4, q4(ch * .2));
    glow(x, cx + cw / 2, by - ch - 6, 230 + Math.sin(t / 300 + i) * 36, '#FF5A1E', .85);
    for (k = 0; k < 5; k++) { var sp = ((t / (2600 + k * 500) + hsh(i, k + 30)) % 1), sz = 8 + Math.floor(sp * 5) * 8; x.globalAlpha = (1 - sp) * .55; x.fillStyle = k % 2 ? '#1A0A0C' : '#3A1612'; x.fillRect(q4(cx + cw / 2 - sz / 2 + Math.sin(sp * 5 + k) * 26), q4(by - ch - 20 - sp * 260), sz, sz); }
    for (k = 0; k < 7; k++) { var ep = ((t / (1300 + k * 280) + hsh(i, k + 9)) % 1); x.globalAlpha = 1 - ep; x.fillStyle = k % 2 ? '#FFD24A' : '#FF5A2A'; x.fillRect(q4(cx + cw / 2 + Math.sin(ep * 9 + k) * 24), q4(by - ch - ep * 320), 4, k % 3 ? 4 : 8); } x.globalAlpha = 1; }
  function worms(x, t, x0, x1, by, seed) { for (var i = 0, n = Math.floor((x1 - x0) / 26); i < n; i++) { var wx0 = x0 + i * 26 + hsh(i, seed) * 12, wh = 24 + hsh(i, seed + 1) * 52, sw = Math.round(Math.sin(t / 700 + i + seed) * 1.4) * 4; x.fillStyle = i % 3 ? '#F4EDE0' : '#C8BCA8'; x.fillRect(q4(wx0), q4(by - wh), 8, q4(wh)); x.fillStyle = '#E2283A'; x.fillRect(q4(wx0) + sw, q4(by - wh) - 12, 8, 12); x.fillStyle = '#FF6A7A'; x.fillRect(q4(wx0) + sw - 4, q4(by - wh) - 8, 4, 4); x.fillRect(q4(wx0) + sw + 8, q4(by - wh) - 8, 4, 4); } }
  function cracks(x, t, x0, x1, by, seed) { for (var i = 0; i < 9; i++) { x.fillStyle = Math.sin(t / 380 + i * 1.7 + seed) > 0 ? '#FF7A3A' : '#B8341A'; var cx = x0 + hsh(i, seed) * (x1 - x0 - 60), cy = by + 16 + Math.floor(hsh(i, seed + 1) * 6) * 8; x.fillRect(q4(cx), q4(cy), 24 + Math.floor(hsh(i, seed + 2) * 3) * 8, 4); x.fillRect(q4(cx) + 16, q4(cy) + 4, 4, 8); } }
  function rib(x, x0, y0, dir, len, hgt) { for (var k = 0, n = Math.ceil(hgt / 5); k <= n; k++) { var p = k / n, a = p * Math.PI / 2, px = x0 + dir * len * (1 - Math.cos(a)), py = y0 - hgt * Math.sin(a), th = p > .8 ? 8 : p > .45 ? 12 : 20; x.fillStyle = '#6E7C74'; x.fillRect(q4(px - th / 2), q4(py) + 4, th, 8); x.fillStyle = '#D4DCC8'; x.fillRect(q4(px - th / 2), q4(py), th, 8); x.fillStyle = '#F4F8EC'; x.fillRect(q4(px - th / 2) + (dir > 0 ? 0 : th - 4), q4(py), 4, 8); } }
  function sword(x, bx, by, h) { x.fillStyle = '#9FB4B8'; x.fillRect(q4(bx), q4(by - h), 4, q4(h)); x.fillStyle = '#DFF0F0'; x.fillRect(q4(bx), q4(by - h), 4, 8); x.fillStyle = '#C8921A'; x.fillRect(q4(bx) - 8, q4(by - h * .72), 20, 4); x.fillStyle = '#5A3A1A'; x.fillRect(q4(bx), q4(by - h) - 12, 4, 12); }
  // THE SET PIECES between the old zones (owner, entry 45: "regular stuff at the top, and really insane cool shit the lower we go"). They stand in the open water under each zone, behind its art.
  var FACE = ['....########....', '..############..', '.##############.', '.##############.', '################', '#dddd######dddd#', '#dEEd######dEEd#', '#dddd######dddd#', '#######dd#######', '#######dd#######', '######dddd######', '################', '###dddddddddd###', '################', '.##############.', '.##############.', '..############..', '...##########...'];
  var GSHIP = ['.......#............', '.......##...........', '.......###..#.......', '.......####.##......', '.......####.###.....', '.......####.###.....', '.......#....#.......', '#......#....#.....##', '##################.#', '.#################..', '..###############...', '...#############....'];
  function tentacle(x, t, bx, by, dir, len, seed) { for (var k = 0; k < len; k++) { var p = k / len, w = Math.round((64 * (1 - p) + 12) / 8) * 8, px = bx + dir * (k * 7 + Math.sin(k * .22 + t / 900 + seed) * (18 + 60 * p)), py = by - k * 14; x.fillStyle = '#2A1238'; x.fillRect(q4(px - w / 2), q4(py), w, 16); x.fillStyle = '#4E2466'; x.fillRect(q4(px - w / 2) + (dir > 0 ? 0 : w - 8), q4(py), 8, 16); if (k % 2 === 0 && w > 16) { x.fillStyle = '#D98AA8'; x.fillRect(q4(px - w / 2) + (dir > 0 ? w - 12 : 4), q4(py) + 4, 8, 8); } } }
  function setPieces(x, t) { var i, k, y, top = -340, bot = H + 340;
    y = sy(ZY[4] + 330); if (y > top - 300 && y < bot) {                 // under the Wreck: its ANCHOR, as tall as a house, on a chain that comes down out of sight
      var ax = 1016 + Math.round(Math.sin(t / 2400) * 2) * 4; x.fillStyle = '#34587A'; for (k = 0; k < 14; k++) { x.fillRect(ax + (k % 2 ? 4 : 0), y - 240 + k * 22, k % 2 ? 8 : 16, 20); }
      x.fillStyle = '#3C6488'; x.fillRect(ax - 4, y + 60, 24, 150); x.fillRect(ax - 44, y + 84, 104, 16); x.fillRect(ax - 76, y + 170, 168, 24); x.fillRect(ax - 92, y + 138, 24, 40); x.fillRect(ax + 84, y + 138, 24, 40); x.fillRect(ax - 100, y + 122, 16, 24); x.fillRect(ax + 100, y + 122, 16, 24);
      x.fillStyle = '#7AB0D0'; x.fillRect(ax - 4, y + 60, 8, 150); x.fillRect(ax - 44, y + 84, 104, 4); x.fillStyle = '#1E3246'; x.fillRect(ax + 4, y + 66, 8, 12); }
    y = sy(ZY[5] + 300); if (y > top - 320 && y < bot) {                 // under the Abyss: a DROWNED TEMPLE. A stone face three storeys high whose eyes are lit, between columns with runes that pulse
      var pulse = .5 + .5 * Math.sin(t / 700);
      for (i = 0; i < 4; i++) { var cx = [80, 190, 1090, 1196][i], ch = 300 - (i % 2) * 60; x.fillStyle = '#16303E'; x.fillRect(cx, y - 40 + (300 - ch), 56, ch); x.fillStyle = '#2E566A'; x.fillRect(cx, y - 40 + (300 - ch), 8, ch); x.fillRect(cx - 12, y - 40 + (300 - ch), 80, 16); x.fillStyle = '#16303E'; x.fillRect(cx - 12, y + 244, 80, 16);
        for (k = 0; k < 4; k++) { x.globalAlpha = .4 + .6 * Math.abs(Math.sin(t / 700 + k + i)); x.fillStyle = '#67E8F9'; x.fillRect(cx + 20, y + 30 + k * 48 + (300 - ch) * .3, 16, 4); x.fillRect(cx + 24, y + 34 + k * 48 + (300 - ch) * .3, 4, 16); x.fillRect(cx + 28, y + 46 + k * 48 + (300 - ch) * .3, 12, 4); } x.globalAlpha = 1; }
      for (i = 0; i < FACE.length; i++) for (k = 0; k < 16; k++) { var ch2 = FACE[i][k]; if (ch2 === '.') continue; x.fillStyle = ch2 === 'd' ? '#0E202A' : ch2 === 'E' ? (pulse > .5 ? '#DFFBFF' : '#67E8F9') : k < 2 || (k < 4 && i < 3) ? '#3E6E84' : i > 13 ? '#1A3442' : '#24485A'; x.fillRect(512 + k * 16, y - 60 + i * 16, 16, 16); }
      glow(x, 560, y + 44, 150 + pulse * 60, '#67E8F9', .9); glow(x, 720, y + 44, 150 + pulse * 60, '#67E8F9', .9); x.fillStyle = '#3E6E84'; for (i = 0; i < 9; i++) x.fillRect(470 + i * 40, y + 232 + (i % 2) * 8, 32, 8); }
    y = sy(ZY[7]); if (y > top && y < bot + 560) {                       // under the Trench: something ALIVE. Six arms come up out of the dark from both walls, and they move
      tentacle(x, t, 40, y + 10, 1, 34, 0); tentacle(x, t, 190, y + 30, 1, 26, 2); tentacle(x, t, 330, y + 40, 1, 18, 4); tentacle(x, t, 1240, y + 10, -1, 36, 1); tentacle(x, t, 1090, y + 30, -1, 27, 3); tentacle(x, t, 950, y + 40, -1, 17, 5);
      var eo = Math.max(0, Math.sin(t / 3100)); if (eo > .15) { var eh2 = Math.round(40 * Math.min(1, (eo - .15) * 3) / 8) * 8; glow(x, 150, y - 150, 300, '#FFB02A', eo * .8); x.fillStyle = '#FFB02A'; x.fillRect(86, y - 150 - eh2 / 2, 128, eh2); x.fillStyle = '#FFE9A8'; x.fillRect(102, y - 150 - eh2 / 2, 96, Math.max(0, eh2 - 16)); x.fillStyle = '#12060A'; x.fillRect(142 + Math.round((hook.x - 640) / 60) * 4, y - 150 - eh2 / 2, 16, eh2); } }
    y = sy(ZY[8] - 150); var y7 = sy(ZY[7] + 330); if (y > top && y7 < bot) {    // in the Vents: a FALL OF LAVA down the left wall, from the upper shelf to the lower
      for (k = 0; k < (y - y7) / 8; k++) { var ly = y7 + 20 + k * 8, ph = Math.floor((k * 3 - t / 40)) % 6; x.fillStyle = ph === 0 ? '#FFF0A8' : ph < 3 ? '#FFB02A' : '#FF5A1E'; x.fillRect(28 + Math.round(Math.sin(k * .5) * 1) * 4, ly, 52, 8); x.fillStyle = '#B8341A'; x.fillRect(24, ly, 4, 8); x.fillRect(80 + Math.round(Math.sin(k * .5) * 1) * 4, ly, 4, 8); }
      glow(x, 22, (y + y7) / 2, 420, '#FF5A1E', .5); glow(x, 22, y - 10, 260 + Math.sin(t / 200) * 30, '#FFD24A', .8); }
    y = sy(ZY[8] + 250); if (y > top && y < bot) {                       // in the Graveyard: a GHOST SHIP sails through the dead water, sails set, nobody aboard
      var gx = ((t / 38) % (W + 900)) - 500, gy = y + Math.round(Math.sin(t / 1300) * 3) * 4; x.globalAlpha = .5 + .12 * Math.sin(t / 600); for (i = 0; i < GSHIP.length; i++) for (k = 0; k < 20; k++) if (GSHIP[i][k] === '#') { x.fillStyle = i > 7 ? '#8CFFE0' : '#DFFFF4'; x.fillRect(q4(gx) + k * 16, gy + i * 16, 16, 16); } x.globalAlpha = 1; glow(x, gx + 160, gy + 90, 520, '#8CFFE0', .3); for (k = 0; k < 6; k++) { x.globalAlpha = .5 * (1 - k / 6); x.fillStyle = '#8CFFE0'; x.fillRect(q4(gx - 30 - k * 34), gy + 150 + (k % 2) * 8, 24, 4); } x.globalAlpha = 1; }
    y = sy(ZY[9] + 250); if (y > top - 200 && y < bot) {                 // in the Void: a DROWNED MOON hangs in the black water, and stars fall past it
      var mx = 1000, mr = 136, r2; glow(x, mx, y, 720, '#6A4AE0', .45); for (i = -mr; i < mr; i += 8) for (k = -mr; k < mr; k += 8) { r2 = Math.hypot(i + 4, k + 4); if (r2 > mr) continue; var cr = Math.hypot(i + 40, k + 30) < 30 || Math.hypot(i - 50, k - 44) < 22 || Math.hypot(i - 10, k + 70) < 16; x.fillStyle = Math.hypot(i - 46, k - 20) > mr ? '#B8A8FF' : cr ? '#231A5A' : r2 > mr - 14 && i < 0 ? '#8A7AE0' : '#3A2C86'; x.fillRect(mx + i, q4(y) + k, 8, 8); }
      for (i = 0; i < 3; i++) { var sp2 = ((t / (2600 + i * 900) + i * .37) % 1), fx = 200 + i * 330 + sp2 * 260, fy = y - 260 + sp2 * 620; x.fillStyle = '#FFFFFF'; for (k = 0; k < 6; k++) { x.globalAlpha = (1 - k / 6) * Math.sin(sp2 * Math.PI); x.fillRect(q4(fx - k * 10), q4(fy - k * 24), 4, 16); } } x.globalAlpha = 1; }
  }
  var SETOFF = { 4: 230, 5: 190, 6: 280, 7: 60, 8: 0, 9: 0 };      // each colossus stands in the middle of its open water (the pieces were drawn for zones 540 apart)
  function deepArt(x, t) {
    var i, k, yv = sy(ZY[8]), y7 = sy(ZY[7]), yg = sy(ZY[9]), y9 = sy(ZY[9]), vh = ZY[10] - ZY[9], R0 = '#22100F', R1 = '#4C2218', R2 = '#8A3E22', G0 = '#13242A', G1 = '#2C4A4E', G2 = '#5E8A82';
    if (yv > -700 && yv < H + 700) {                       // THE VENTS: black smokers on the shelves, their mouths white-hot; smoke and embers go up, red tube worms sway, the rock is cracked and glowing
      glow(x, HX, yv - 60, 900, '#FF3A0A', .16 + .05 * Math.sin(t / 900));
      ledge(x, 1, y7 + 190, 300, 110, 3, R0, R1, R2); chimney(x, t, 1090, y7 + 190, 130, 44, 5); chimney(x, t, 1180, y7 + 190, 80, 36, 6); worms(x, t, 1000, 1080, y7 + 190, 7); cracks(x, t, 990, 1270, y7 + 190, 8);
      ledge(x, -1, y7 + 330, 250, 100, 4, R0, R1, R2); chimney(x, t, 60, y7 + 330, 160, 52, 9); worms(x, t, 130, 240, y7 + 330, 10); cracks(x, t, 0, 240, y7 + 330, 11);
      ledge(x, -1, yv - 150, 450, 190, 1, R0, R1, R2); chimney(x, t, 40, yv - 150, 250, 60, 0); chimney(x, t, 170, yv - 150, 150, 44, 1); chimney(x, t, 290, yv - 150, 200, 52, 2); worms(x, t, 240, 430, yv - 150, 12); cracks(x, t, 0, 440, yv - 150, 13);
      ledge(x, 1, yv - 90, 420, 170, 2, R0, R1, R2); chimney(x, t, 920, yv - 90, 190, 52, 3); chimney(x, t, 1060, yv - 90, 280, 68, 4); chimney(x, t, 1200, yv - 90, 120, 40, 7); worms(x, t, 870, 920, yv - 90, 14); worms(x, t, 990, 1050, yv - 90, 15); cracks(x, t, 860, 1270, yv - 90, 16); }
    if (yg > -700 && yg < H + 700) {                       // THE GRAVEYARD: the ribs of something enormous arch over the chasm like a gate; a skull with one lit eye, a drowned mast, swords left standing, ghost lights
      ledge(x, -1, yg - 120, 440, 170, 21, G0, G1, G2); ledge(x, 1, yg - 160, 420, 200, 22, G0, G1, G2);
      for (i = 0; i < 4; i++) { rib(x, 60 + i * 96, yg - 120, 1, 330 - i * 64, 470 - i * 84); rib(x, W - 60 - i * 96, yg - 160, -1, 330 - i * 64, 470 - i * 84); }
      for (i = 0; i < SKULL.length; i++) for (k = 0; k < 16; k++) if (SKULL[i][k] === '#') { x.fillStyle = i > 8 ? '#98A698' : k < 2 || i < 1 ? '#F4F8EC' : '#D4DCC8'; x.fillRect(196 + k * 8, q4(yg - 120) - 104 + i * 8, 8, 8); }
      glow(x, 276, yg - 120 - 60, 80 + Math.sin(t / 500) * 18, '#8CFFE0', .9); x.fillStyle = '#8CFFE0'; x.fillRect(268, q4(yg - 120) - 64, 16, 16); x.fillStyle = '#FFFFFF'; x.fillRect(272, q4(yg - 120) - 60, 8, 8);
      sword(x, 360, yg - 120, 70); sword(x, 400, yg - 120, 48); sword(x, 920, yg - 160, 60);
      var mx = 1120, my = q4(yg - 160); x.fillStyle = '#4A3422'; x.fillRect(mx, my - 300, 16, 300); x.fillRect(mx - 80, my - 250, 176, 12); x.fillRect(mx - 50, my - 150, 116, 8); x.fillStyle = '#7A5A3A'; x.fillRect(mx, my - 300, 4, 300);
      for (i = 0; i < 11; i++) for (k = 0; k < 9; k++) { if (hsh(i, k + 90) < .28 + k * .05) continue; x.fillStyle = (i + k) % 2 ? '#8AAAA2' : '#5E7E7C'; x.fillRect(mx - 76 + i * 16 + Math.round(Math.sin(t / 800 + k * .6) * 1) * 4, my - 238 + k * 8, 16, 8); }
      x.fillStyle = '#1A1410'; x.fillRect(mx + 80, my - 238, 4, 40); x.fillStyle = '#8CFFE0'; x.fillRect(mx + 74, my - 198, 16, 16); glow(x, mx + 82, my - 190, 120 + Math.sin(t / 420) * 24, '#8CFFE0', .8);
      for (i = 0; i < 9; i++) { var gx = hsh(i, 20) * W + Math.sin(t / 2600 + i) * 110, gy = yg - 90 - hsh(i, 21) * 430 + Math.sin(t / 1700 + i * 2) * 30, ga = .35 + .25 * Math.sin(t / 700 + i); glow(x, gx, gy, 130, '#8CFFE0', ga); x.globalAlpha = ga + .3; x.fillStyle = '#EFFFF8'; x.fillRect(q4(gx) - 4, q4(gy) - 4, 8, 8); x.globalAlpha = 1; } }
    if (y9 > -vh - 60 && y9 < H + 40) {                    // THE VOID: black water full of stars, slow clouds of light, a serpent drawn in stars; far below, two eyes open and close
      for (i = 0; i < 4; i++) glow(x, 200 + i * 300 + Math.sin(t / 5000 + i) * 60, y9 + 120 + hsh(i, 40) * (vh - 300), 640, i % 2 ? '#3A2A8A' : '#5A2A7A', .32);
      for (i = 0; i < 90; i++) { var tw = Math.sin(t / 500 + i * 2.3); if (tw < -.2) continue; x.globalAlpha = .4 + .5 * tw; x.fillStyle = i % 4 ? '#FFFFFF' : '#C9B8FF'; var sxx = q4(hsh(i, 30) * W), syy = q4(y9 + 30 + hsh(i, 31) * (vh - 60)); x.fillRect(sxx, syy, 4, 4); if (i % 11 === 0 && tw > .5) { x.fillRect(sxx - 4, syy, 12, 4); x.fillRect(sxx, syy - 4, 4, 12); } } x.globalAlpha = 1;
      var px0, py0, cA = .35 + .2 * Math.sin(t / 1300); for (i = 0; i < 9; i++) { var cxx = 150 + i * 118, cyy = y9 + 190 + Math.sin(i * 1.3) * 70 + (i > 6 ? (i - 6) * -50 : 0); if (i) { x.globalAlpha = cA; x.fillStyle = '#A99CFF'; for (k = 1; k < 8; k++) x.fillRect(q4(lerp(px0, cxx, k / 8)), q4(lerp(py0, cyy, k / 8)), 4, 4); } x.globalAlpha = 1; x.fillStyle = '#FFFFFF'; x.fillRect(q4(cxx) - 4, q4(cyy), 12, 4); x.fillRect(q4(cxx), q4(cyy) - 4, 4, 12); px0 = cxx; py0 = cyy; }
       }
  }
  // THE DEEPER, THE STRANGER (owner). Vents: the water glows and embers cross the whole picture. Graveyard: fog banks drift. Void: the dark closes in until the hook is the only light.
  var HOLE = null, FOG = null;
  function fogPat(x) { if (FOG) return FOG; var c = document.createElement('canvas'); c.width = c.height = 8; var g = c.getContext('2d'); g.fillStyle = '#8CFFE0'; g.fillRect(0, 0, 4, 4); g.fillRect(4, 4, 4, 4); return (FOG = x.createPattern(c, 'repeat')); }
  function hole() { if (HOLE) return HOLE; var c = document.createElement('canvas'), n = 160, X, Y, g = c.getContext('2d'); c.width = c.height = n; for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var d = Math.hypot(X - 80, Y - 80), a = d < 9 ? 0 : d < 13 ? .3 : d < 18 ? .55 : d < 24 ? .72 : .84; if ((d >= 9 && d < 24) && (X + Y) % 2) a -= .1; g.fillStyle = 'rgba(2,1,8,' + a + ')'; g.fillRect(X, Y, 1, 1); } return (HOLE = c); }
  function voidEyes(x, t) { var y9 = sy(ZY[9]), vh = ZY[10] - ZY[9]; if (y9 < -vh - 60 || y9 > H + 40) return; var bl = Math.max(0, Math.sin(t / 2300)), ey = q4(y9 + vh * .72), op = Math.min(1, Math.max(0, (bl - .2) * 2.2)); if (op > 0) { [400, 880].forEach(function (ex) { glow(x, ex, ey, 520, '#A99CFF', op * .7); for (var r = -7; r <= 7; r++) { var hw = Math.round(120 * Math.sqrt(1 - r * r / 64) / 8) * 8; if (Math.abs(r) > 7 * op) continue; x.fillStyle = Math.abs(r) > 5 * op ? '#8A7AE0' : '#E6DCFF'; x.fillRect(ex - hw, ey + r * 8, hw * 2, 8); if (Math.abs(r) <= 5 * op) { var pk = Math.round(Math.max(-44, Math.min(44, (hook.x - ex) / 5 + (sy(hook.y) < ey ? 0 : 0))) / 4) * 4; x.fillStyle = '#6A4AE0'; x.fillRect(ex - 36 + pk, ey + r * 8, 72, 8); x.fillStyle = '#05030E'; x.fillRect(ex - 12 + pk, ey + r * 8, 24, 8); } } x.fillStyle = '#FFFFFF'; if (op > .6) x.fillRect(ex - 52, ey - 24, 16, 16); }); } }
  function mood(x, t) { var d = cam.y + 150, i, k;
    k = Math.max(0, Math.min(1, (d - ZY[7] + 100) / 240)) * Math.max(0, Math.min(1, (ZY[8] + 160 - d) / 240));
    if (k > 0) { x.globalAlpha = .1 * k; x.fillStyle = '#FF4A12'; x.fillRect(0, 0, W, H); for (i = 0; i < 46; i++) { var p = ((t / (2400 + hsh(i, 5) * 2600) + hsh(i, 6)) % 1); x.globalAlpha = k * (1 - p) * .9; x.fillStyle = i % 3 ? '#FF7A3A' : '#FFD24A'; x.fillRect(q4(hsh(i, 7) * W + Math.sin(p * 7 + i) * 30), q4(H - p * (H + 40)), i % 5 ? 4 : 8, i % 4 ? 4 : 8); } x.globalAlpha = 1; }
    k = Math.max(0, Math.min(1, (d - ZY[8] + 60) / 240)) * Math.max(0, Math.min(1, (ZY[9] + 120 - d) / 240));
    if (k > 0) { for (i = 0; i < 7; i++) { var fy = 60 + i * 86 + Math.sin(t / 3000 + i) * 20, fx = ((t / (40 + i * 9) + i * 400) % (W + 900)) - 900; x.globalAlpha = k * .2; x.fillStyle = fogPat(x); x.fillRect(q4(fx), q4(fy), 900, 24); x.fillRect(q4(fx) + 120, q4(fy) - 8, 560, 8); x.fillRect(q4(fx) + 200, q4(fy) + 24, 480, 8); } x.globalAlpha = 1; }
    k = Math.max(0, Math.min(1, (d - ZY[9] - 40) / 420));
    if (k > 0 && S.state !== 'idle' && S.state !== 'x') { x.globalAlpha = k; x.imageSmoothingEnabled = false; var hx = hook.x, hy = sy(hook.y), sz = 2560 + 600 * Math.sin(t / 700) * .1; x.drawImage(hole(), hx - sz / 2, hy - sz / 2, sz, sz); x.globalAlpha = 1; }
    voidEyes(x, t);       // AUDIT (round 8): the dark used to hide the eyes I had drawn; now they open THROUGH it
  }
  // A GIANT PASSES (owner: "some BIG fish sometimes swimming past ur rod like a tease"): a huge shadow crosses behind the line, slowly; the sea rumbles.
  var tease = null, teaseAt = 30000, BIG = ['galleon', 'seaking', 'shark', 'hammer', 'eclipse', 'kraken', 'oarfish', 'ray', 'marlin'];
  function teaseStart(y, quick, sp0) { if (tease) return; var sp = sp0 || C.by[pick(BIG)], sc = Math.min(2.6, 1100 / sp.px), dir = Math.random() < .5 ? -1 : 1; tease = { sp: sp, fr: PIX.frames(sp, 'sil', sp.px * sc), x: 0, y: y, dir: dir, v: quick ? 900 : S.state === 'idle' ? R(170, 220) : 520, follow: S.state !== 'idle' && !quick, ph: 0, last: K.t, hit: false, col: dark(y, .96), rim: y > 2300 ? ZONE[zoneAt(y)].c : dark(y, .35) }; tease.wd = sp.px * sc; tease.x = dir > 0 ? -tease.wd * .55 : W + tease.wd * .55; }
  function teaseDraw(x, t) { if (S.state === 'idle' && t > teaseAt && !tease) { teaseAt = t + R(40000, 80000); teaseStart(R(440, 640)); }
    x.save(); x.beginPath(); x.rect(0, Math.max(0, sy(0) + 8), W, H); x.clip(); teaseDraw2(x, t); x.restore(); }
  function teaseDraw2(x, t) {
    if (!tease) return; var f = tease, dt = Math.min(60, K.t - f.last); f.last = K.t; f.x += f.dir * f.v * dt / 1000; if (f.follow && (S.state === 'fly' || S.state === 'wait')) f.y += (hook.y + 50 - f.y) * Math.min(1, dt / 160); f.ph += dt / 1000 * .7; var fr = f.fr, idx = Math.floor(f.ph * fr.f.length) % fr.f.length;
    if (!f.hit && Math.abs(f.x - HX) < 260) { f.hit = true; K.shake(3); K.snd('hit', .3, .35); K.loop('amb_deep', .7, .8, .3); }
    var gy = sy(f.y) + Math.round(Math.sin(t / 900) * 10); blit(x, tintC(fr.f[idx], f.rim), fr, fr.f[idx].width, fr.f[idx].height, f.x, gy - 6, 1, f.dir > 0, 0, .5); blit(x, tintC(fr.f[idx], f.col), fr, fr.f[idx].width, fr.f[idx].height, f.x, gy, 1, f.dir > 0, 0, .88);
    if (f.x < -f.wd * .6 || f.x > W + f.wd * .6) tease = null; }
  // an impact: the picture jumps a little closer and settles (Roblox: a UIScale on the page frame)
  function punch(k, ms) { K.tw(ms, function (e) { var z = zoomB * (1 + (k - 1) * (1 - e) * (1 - e)); sea.style.transform = act.style.transform = 'scale(' + z + ')'; }, E.out); }
  var drops = [];
  var OFF = window.SEA_OFF = {};                     // switches for my speed check: SEA_OFF.caustic = 1 and so on
  function drawSea(t) {
    var x = sx, v = vc, i; x.setTransform(BS, 0, 0, BS, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = false; v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, lv.width, lv.height); v.setTransform(.5, 0, 0, .5, 0, 0); v.imageSmoothingEnabled = false; LAB.length = 0;
    var wl = sy(0);
    // the sky (one painting) and the sun's light on it
    if (wl > 0) { if (K.img.sky) x.drawImage(PIX.low(K.img.sky), 0, wl - SKYH, W, SKYH); glow(x, 990, wl - 78, 420 + Math.sin(t / 1400) * 30, '#FFD9A0', .5 * (1 - wxK)); }
    wxK += ((wx ? 1 : 0) - wxK) * .04; var wxId = wxLast ? wxLast.id : null;
    if (wl > 0) WXART.life(x, t, wl, 1 - wxK);
    if (wxK > .01 && wxId && wl > 0 && K.img.sky) WXART.sky(x, wxId, wxK, t, wl, PIX.low(K.img.sky), SKYH);        // the weather repaints the sky (weather.js)
    // the water: one frame with a gradient
    var y0 = Math.max(0, wl), g = x.createLinearGradient(0, wl, 0, wl + ZY[NZ]); WATER.forEach(function (s) { var c = s[1]; g.addColorStop(s[0] / ZY[NZ], 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'); });
    x.fillStyle = g; x.fillRect(0, y0, W, H - y0);
    // light from the surface: shafts that sway (Roblox: turned pictures, additive) and the net of light under the waves (two tiled pictures sliding)
    if (cam.y < 1100) { var fadeS = Math.max(0, 1 - cam.y / 1100); x.save(); x.globalCompositeOperation = 'lighter';
      if (!OFF.shafts) shafts.forEach(function (s) { var k = .55 + .45 * Math.sin(t / 1900 + s.p); x.save(); x.translate(s.x + Math.sin(t / 2600 + s.p) * 30, wl - 10); x.rotate(.2 + Math.sin(t / 3300 + s.p) * .05); x.globalAlpha = s.a * 2.4 * k * fadeS; x.drawImage(PIX.low(SCN.shaft, 1), -s.w * 1.5, 0, s.w * 3, 760 + s.w * 2); x.restore(); });
      if (wl > -290 && !OFF.caustic) { var cw = PIX.low(SCN.caustic, 1), o1 = -((t / 46) % 512), o2 = ((t / 61) % 665) - 665; x.globalAlpha = .34; for (i = Math.round(o1 / PX) * PX; i < W; i += 512) x.drawImage(cw, i, wl, 512, 280); x.globalAlpha = .26; for (i = Math.round(o2 / PX) * PX; i < W; i += 664) x.drawImage(cw, i, wl - 4, 664, 364); }
      x.restore(); }
    var deepK = Math.max(0, Math.min(1, (cam.y - 700) / 1300)), vw = 220 + deepK * 160, vg = x.createLinearGradient(0, 0, vw, 0); vg.addColorStop(0, 'rgba(2,10,30,' + (.3 + deepK * .4) + ')'); vg.addColorStop(1, 'rgba(2,10,30,0)'); x.fillStyle = vg; x.fillRect(0, y0, vw, H - y0);
    vg = x.createLinearGradient(W, 0, W - vw, 0); vg.addColorStop(0, 'rgba(2,10,30,' + (.3 + deepK * .4) + ')'); vg.addColorStop(1, 'rgba(2,10,30,0)'); x.fillStyle = vg; x.fillRect(W - vw, y0, vw, H - y0);
    // the borders between the depths: a dashed line with the name of what lies under it; it flares when the hook goes through (Roblox: a tiled line picture and a TextLabel)
    for (i = 1; i < NZ; i++) { var by = sy(ZY[i]); if (by < -30 || by > H + 10 || OFF.borders) continue; var bf = borderF[i], lab = ZONE[i].n; x.save(); if (bf > 0) glow(x, HX, by, 1100 * bf, ZONE[i].c, bf * .5);
      x.fillStyle = ZONE[i].c; x.globalAlpha = .26 + bf * .7; var dx0 = -(Math.floor(t / 60 / PX) * PX % 24), dh = bf > .3 ? 8 : 4; for (var dx = dx0; dx < W; dx += 24) x.fillRect(dx, by - dh / 2, 12, dh);
      x.restore(); }
    if (ghost) { var gf = ghost.fr, gi = Math.floor(ghost.ph * gf.f.length) % gf.f.length; blit(x, tintC(gf.f[gi], dark(700, .3)), gf, gf.f[gi].width, gf.f[gi].height, ghost.x, sy(ghost.y), 1, true, 0, .5); }
    // back to front: far fish, far scenery, the ledges and what grows on them, the fish that swim in front
    var top = cam.y - WL - 120, bot = top + H + 240;
    function fishPass(far) { amb.forEach(function (f) {
      if (OFF.fish || f.far !== far || f.y < top || f.y > bot || f.x < -420 || f.x > 1700) return;
      var known = !f.far && S.log[f.sp.id], fr = known ? (f.frC || (f.frC = PIX.frames(f.sp, 'col', f.sp.px * f.lay))) : f.fr, idx = Math.floor(f.ph * fr.f.length) % fr.f.length, k = f.turn > 0 ? Math.max(.1, Math.abs(Math.cos(Math.PI * f.turn))) : 1;
      x.save(); x.translate(f.x, sy(f.y)); x.scale((f.dir > 0 ? -1 : 1) * k, 1); x.globalAlpha = f.a; x.drawImage(known ? multC(fr.f[idx], f.tint) : tintC(fr.f[idx], f.col), -(fr.ox + .5 * fr.u), -fr.oy, fr.w, fr.h); x.restore();
      if (f.sp.lights && f.y > ZY[2] + 200) f.sp.lights.forEach(function (l) { var q = C.warp(f.sp, l.x, l.y, idx / fr.f.length, 1), lx = (q[0] - .5) * f.sp.px * f.lay * (f.dir > 0 ? -1 : 1) * k; glow(x, f.x + lx, sy(f.y) + q[1] * f.sp.px * f.lay, l.r * f.sp.px * f.lay * 2.2, l.col, .8); });
    }); }
    if (window.DEEPSETS) { for (var dz = 4; dz <= 9; dz++) { var off = SETOFF[dz]; DEEPSETS.piece(dz, x, t, { sy: function (wy) { return sy(wy + off); }, ZY: ZY, W: W, H: H, glow: glow, hookX: hook.x, hookY: sy(hook.y), hsh: hsh }); } } else setPieces(x, t);      // the set pieces of zones 4 to 9: deepsets.js (an agent's, picked from 24 ideas) replaced my first six
    if (window.SECRETS) SECRETS.draw(x, t, secEnv()); deepArt(x, t); teaseDraw(x, t); fishPass(true); if (!OFF.pieces) pieces('far'); if (!OFF.plants) plants('far', t); if (!OFF.pieces) pieces('mid'); if (!OFF.plants) plants('mid', t); if (!OFF.jelly) jellies(t); if (!OFF.glows) twinkle(t);
    if (wl > -430) { var pu0 = PIX.low(SCN.postUnder[0]), pu1 = PIX.low(SCN.postUnder[1]); x.drawImage(pu0, -12, wl, pu0.W, pu0.H); x.drawImage(pu1, 84, wl, pu1.W, pu1.H); }
    fishPass(false);
    // motes drifting, bubbles rising (Roblox: one ParticleEmitter2D each)
    x.fillStyle = 'rgba(255,255,255,.34)'; motes.forEach(function (m) { var my = ((m.y - cam.y * .85 - t / 1000 * m.v) % 760 + 760) % 760; if (my + 0 > wl - 0) x.fillRect(Math.round((m.x + Math.sin(t / 1700 + m.p) * 14) / PX) * PX, Math.round(my / PX) * PX, m.r > 1.6 ? 8 : 4, 4); });
    bub.forEach(function (b) { if (b.y > 2 && b.life > 90) { var bxx = Math.round((b.x + Math.sin(b.life / 130 + b.p) * 4) / SNAP) * SNAP, byy = Math.round(sy(b.y) / SNAP) * SNAP, bs = b.r > 5 ? 12 : b.r > 3 ? 8 : 4; x.fillStyle = 'rgba(255,255,255,.8)'; if (bs === 4) x.fillRect(bxx, byy, 4, 4); else { x.fillRect(bxx + 4, byy, bs - 4, 4); x.fillRect(bxx + 4, byy + bs, bs - 4, 4); x.fillRect(bxx, byy + 4, 4, bs - 4); x.fillRect(bxx + bs, byy + 4, 4, bs - 4); } } });
    // the line, the hook, whatever is on it
    var tp = tip(), tx = tp[0], ty = sy(tp[1]);
    v.lineCap = 'round'; v.lineJoin = 'round';
    if (flo.on) {
      var fy = sy(flo.y + flo.dip + flo.bob), sag = S.state === 'bite' || S.state === 'haul' ? 0 : flo.sag;
      v.strokeStyle = '#F4F8FF'; v.lineWidth = 4; v.beginPath(); v.moveTo(tx, ty); v.quadraticCurveTo((tx + flo.x) / 2, (ty + fy) / 2 + sag, flo.x, fy); v.stroke();
      if (hook.y > 6) { v.strokeStyle = '#B9D2E6'; v.lineWidth = 4; v.beginPath(); v.moveTo(flo.x, fy); v.lineTo(hook.x, sy(hook.y)); v.stroke(); }
    } else { v.strokeStyle = '#F4F8FF'; v.lineWidth = 4; v.beginPath(); v.moveTo(tx, ty); v.lineTo(tx + Math.sin(t / 700) * 5, ty + 74); v.stroke(); }
    if (A) drawActor(t);
    if (flo.on && hook.y > 6 && (!A || A.mode === 'in')) { var hy = sy(hook.y), hk = Math.max(0, Math.min(1, (hook.y - 700) / 1100)); if (hk > 0) pglow(x, HX, hy, 256 + Math.round(hk * 2) * 128, '#FFD9A0', .1 + hk * .12); pglow(x, hook.x, hy + 8, 128, '#FFE9A8', (.42 + hk * .2) * (Math.floor(t / 240) % 2 ? 1 : .8)); drawHook(x, hook.x, hy, t); }
    plants('near', t);
    pbDraw(x, t);
    // the surface: a bright line that rolls, rings where something broke it
    if (wl > -8 && wl < H + 8) {
      x.beginPath(); for (i = 0; i <= W; i += 16) { var yy = wl + Math.sin(i / 46 + t / 520) * 2.6 + Math.sin(i / 19 - t / 380) * 1.4; if (i) x.lineTo(i, yy); else x.moveTo(i, yy); }
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 12; x.stroke();
      v.fillStyle = '#FFFFFF'; for (i = 0; i < W; i += PX) v.fillRect(i, Math.round((wl + Math.sin(i / 46 + t / 520) * 2.6 + Math.sin(i / 19 - t / 380) * 1.4 - 2) / PX) * PX, PX, PX);
      rip.forEach(function (r) { if (r.age < 0) return; var p = r.age / r.life; if (p > .8) return; v.strokeStyle = '#fff'; v.lineWidth = 4; v.beginPath(); v.ellipse(r.x, wl + 2, r.size * E.out(p), Math.max(4, r.size * E.out(p) * .16), 0, 0, TAU); v.stroke(); });
      for (i = 0; i < 7; i++) { var tw = Math.sin(t / 300 + i * 1.9); if (tw > .2) glow(x, 930 + i * 22 + Math.sin(i * 7) * 30, wl + 4 + (i % 3) * 5, 30 * tw, '#FFF3D0', tw * .8); }
    }
    // above the water: the pier, the rod, the float
    if (wl > 0) {
      var pt0 = PIX.low(SCN.postTop[0]), pt1 = PIX.low(SCN.postTop[1]); x.drawImage(pt0, -12, wl - 172, pt0.W, pt0.H); x.drawImage(pt1, 84, wl - 140, pt1.W, pt1.H);
      x.fillStyle = '#2E1C10'; x.fillRect(0, wl - 176, 212, 32); x.fillStyle = '#6E4626'; x.fillRect(0, wl - 176, 212, 24); x.fillStyle = '#9A6638'; x.fillRect(0, wl - 176, 212, 4); x.fillStyle = '#4E3018'; for (i = 44; i < 212; i += 56) x.fillRect(i, wl - 172, 4, 20);
      // a lantern on the corner of the pier
      var lf = .8 + .2 * Math.sin(t / 130) * Math.sin(t / 47); glow(x, 196, wl - 118, 150 * lf, '#FFC76A', .7);
      x.fillStyle = '#1A0E05'; x.fillRect(192, wl - 148, 4, 12); x.fillRect(184, wl - 136, 24, 8); x.fillRect(184, wl - 104, 24, 8); x.fillStyle = '#FFE27A'; x.fillRect(188, wl - 128, 16, 24); x.fillStyle = '#FFF8D6'; x.fillRect(192, wl - 124, 8, 12);
      drawCat(x, wl, t); drawFisher(x, wl, t); drawRod(v, wl, tx, ty);
      if (K.t - crown.t < 460) { var cp = (K.t - crown.t) / 460, ci; x.fillStyle = '#FFFFFF'; for (ci = -5; ci <= 5; ci++) { var chh = Math.round((1 - Math.abs(ci) / 6) * 76 * (crown.k || 1) * Math.sin(cp * Math.PI) * (ci % 2 ? .6 : 1) / 4) * 4; x.fillRect(Math.round((crown.x + ci * 9 * (1 + cp * 1.4)) / 4) * 4, wl - chh, 8, chh); if (chh > 12) { x.fillStyle = '#BFF6FF'; x.fillRect(Math.round((crown.x + ci * 9 * (1 + cp * 1.4)) / 4) * 4, wl - chh, 4, 8); x.fillStyle = '#FFFFFF'; } } }       // the water stands up where something goes in or comes out
      if (flo.on && hook.y < 400 || flo.on && cam.y < 240) { var fy2 = sy(flo.y + flo.dip + flo.bob); v.beginPath(); v.arc(flo.x, fy2 - 6, 16, 0, TAU); v.fillStyle = '#0B1730'; v.fill(); v.beginPath(); v.arc(flo.x, fy2 - 6, 12, 0, TAU); v.fillStyle = '#fff'; v.fill(); v.beginPath(); v.arc(flo.x, fy2 - 6, 12, Math.PI, 0); v.fillStyle = '#E23A3A'; v.fill(); }
    }
    // lines become hard pixels and go on top; then the small sea is shown PX times larger, and the words are written at full sharpness over it
    if (wxK > .01 && wxId && wl > 0) WXART.front(x, wxId, wxK, t, wl);
    if (wxK > .01 && wxLast) { var tn = wxLast.tint, y1 = Math.max(0, wl); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + Math.round(lerp(255, tn[0], wxK)) + ',' + Math.round(lerp(255, tn[1], wxK)) + ',' + Math.round(lerp(255, tn[2], wxK)) + ')'; x.fillRect(0, y1, W, H - y1); if (wxLast.hue) { x.globalCompositeOperation = 'color'; x.globalAlpha = wxLast.hue[1] * wxK; x.fillStyle = wxLast.hue[0]; x.fillRect(0, y1, W, H - y1); x.globalAlpha = 1; } x.globalCompositeOperation = 'source-over'; WXART.water(x, wxId, wxK, t, wl, W, H); if (WXART.flash > .9 && WXART.bolt !== S.bolt) { S.bolt = WXART.bolt; K.snd('thunder', .7); K.shake(3); } }      // the weather colours the sea
    if ((S.state === 'fly' || S.state === 'haul') && hook.y > 60 && K.t >= znUntil) LAB.push([(Math.round(hook.y * 1.6 / 10) * 10).toLocaleString('en-US') + ' M', hook.x - 40, sy(hook.y) + 10, '#FFFFFF', .95]);      // the depth, counted in metres beside the hook
    x.setTransform(BS, 0, 0, BS, 0, 0); mood(x, t);
    PIX.crisp(lv); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(lv, 0, 0, lo.width, lo.height);
    vis.setTransform(1, 0, 0, 1, 0, 0); vis.imageSmoothingEnabled = false; vis.drawImage(lo, 0, 0, sea.width, sea.height); vis.setTransform(dpr, 0, 0, dpr, 0, 0);
    LAB.forEach(function (q) { vis.font = "26px 'Jersey 25', monospace"; vis.textAlign = 'right'; vis.lineJoin = 'round'; vis.globalAlpha = q[4]; vis.strokeStyle = 'rgba(3,10,24,.85)'; vis.lineWidth = 6; vis.strokeText(q[0], q[1], q[2]); vis.fillStyle = q[3]; vis.fillText(q[0], q[1], q[2]); }); vis.globalAlpha = 1;
  }
  function varCol(v, t) { return v === 3 ? hue(t) : VAR[v].c; }
  function drawActor(t) {
    var a = A, fr = a.fr, idx = Math.floor(a.ph * fr.f.length) % fr.f.length, f = fr.f[idx], px = a.x, py = sy(a.y), s = a.s;
    var cx = px + Math.cos(a.rot) * (a.flip ? 1 : -1) * -.5 * fr.u * s, cy = py + Math.sin(a.rot) * (a.flip ? 1 : -1) * -.5 * fr.u * s;
    if (a.v) glow(sx, cx, cy, fr.u * s * (1.7 + .2 * Math.sin(t / 120)), varCol(a.v, t), .85);
    (a.o.sp.lights || []).forEach(function (l) { var q = C.warp(a.o.sp, l.x, l.y, idx / fr.f.length, 1), lx = q[0] * fr.u * s * (a.flip ? -1 : 1), ly = q[1] * fr.u * s; glow(sx, px + lx * Math.cos(a.rot) - ly * Math.sin(a.rot), py + lx * Math.sin(a.rot) + ly * Math.cos(a.rot), l.r * fr.u * s * 2.2, l.col, .9); });
    var c = a.v ? tintNow(f, varCol(a.v, t)) : tintC(f, a.col);
    blit(sx, c, fr, f.width, f.height, px, py, s, a.flip, a.rot, a.a, 'n');
  }
  // art 6 (exit gate): smooth vector rings and soft glows stood beside pixels. These are the same lights on the art-pixel grid: a ring of squares, a glow and rays made of dither.
  var prs = [], pxp = [], PGL = {}, PRAY = {}, RV = null, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], zoomB = 1;
  function RING(x, y, col, size, ms) { prs.push({ x: x, y: y, c: col, r: size / 2, ms: ms || 500, t0: K.t }); }
  function pglow(x, px, py, size, color, a) { var c = PGL[color]; if (!c) { c = PGL[color] = document.createElement('canvas'); c.width = c.height = 32; var g = c.getContext('2d'), X, Y; g.fillStyle = color; for (Y = 0; Y < 32; Y++) for (X = 0; X < 32; X++) { var v = 1 - Math.hypot(X - 15.5, Y - 15.5) / 16; if (v > 0 && v * v * 1.25 > (BAY[(Y & 3) * 4 + (X & 3)] + .5) / 16) g.fillRect(X, Y, 1, 1); } }
    var cell = Math.max(4, Math.round(size / 32 / 4) * 4), w = cell * 32; x.save(); x.imageSmoothingEnabled = false; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.drawImage(c, Math.round((px - w / 2) / 4) * 4, Math.round((py - w / 2) / 4) * 4, w, w); x.restore(); }
  function prays(col, ph) { var k = col + ph, c = PRAY[k]; if (c) return c; c = PRAY[k] = document.createElement('canvas'); c.width = c.height = 96; var g = c.getContext('2d'), X, Y; g.fillStyle = col; for (Y = 0; Y < 96; Y++) for (X = 0; X < 96; X++) { var dx = X - 47.5, dy = Y - 47.5, d = Math.hypot(dx, dy) / 48; if (d > 1 || d < .2) continue; if (((Math.atan2(dy, dx) / TAU + 1 + ph / 72) * 12) % 1 >= .5) continue; if ((1 - d) * 1.6 > (BAY[(Y & 3) * 4 + (X & 3)] + .5) / 16) g.fillRect(X, Y, 1, 1); } return c; }
  function pburst(x0, y0, n, cols, sp) { for (var i = 0; i < n; i++) { var a = R(0, TAU), v = R(.35, 1) * sp; pxp.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .35, g: 900, t0: K.t, life: R(600, 1000), c: cols[i % cols.length], w: Math.random() < .4 ? 16 : 8, h: Math.random() < .3 ? 16 : 8 }); } }
  function prain(n, cols, ms) { for (var i = 0; i < n; i++) pxp.push({ x: R(0, W), y: R(-260, -20), vx: R(-30, 30), vy: R(430, 780), g: 0, t0: K.t + R(0, ms), life: 1700, c: cols[i % cols.length], w: i % 3 ? 8 : 4, h: i % 3 ? 8 : 16 }); }
  function pxDraw(x) { var i; for (i = prs.length - 1; i >= 0; i--) { var pr = prs[i], pp = (K.t - pr.t0) / pr.ms; if (pp >= 1) { prs.splice(i, 1); continue; } if (pp < 0) continue; x.globalAlpha = pp < .5 ? 1 : pp < .75 ? .66 : .33; pring(x, pr.x, pr.y, Math.round(pr.r * (.15 + .85 * E.out(pp)) / 8) * 8, pp < .6 ? 8 : 4, pr.c); }
    for (i = pxp.length - 1; i >= 0; i--) { var q = pxp[i], dt = (K.t - q.t0) / 1000; if (dt < 0) continue; if (dt * 1000 > q.life) { pxp.splice(i, 1); continue; } var lf = dt * 1000 / q.life; x.globalAlpha = lf < .7 ? 1 : .5; x.fillStyle = q.c; x.fillRect(Math.round((q.x + q.vx * dt) / 4) * 4, Math.round((q.y + q.vy * dt + .5 * q.g * dt * dt) / 4) * 4, q.w, q.h); } x.globalAlpha = 1; }
  function pushIn(to, ms) { var z0 = zoomB; sea.style.transformOrigin = act.style.transformOrigin = '50% 37%'; return K.tw(ms, function (e) { zoomB = lerp(z0, to, e); sea.style.transform = act.style.transform = 'scale(' + zoomB.toFixed(4) + ')'; }, E.io).then(function () { if (zoomB === 1) sea.style.transformOrigin = act.style.transformOrigin = ''; }); }      /* the origin is set only while pushed in: a canvas with its own transform-origin cost 6 ms a picture in my speed check */
  function pring(x, cx, cy, r, th, col) { if (r < 4) return; x.fillStyle = col; var n = Math.max(28, Math.round(r * 1.3)), i; for (i = 0; i < n; i++) { var a = i / n * TAU; x.fillRect(Math.round((cx + Math.cos(a) * r) / 4) * 4 - th / 2, Math.round((cy + Math.sin(a) * r) / 4) * 4 - th / 2, th, th); } }
  var loser = null;
  var diveTap = null, diveNo = null, diveAt = 0, diveP = 0;
  var zaps = [], iceTap = null, reelBoost = 0, crown = { t: -9999, x: HX };
  var FB = null;
  function fightTap(side) { if (FB && !FB.hit) FB.hit = side; }
  function reelTap() { if (S.state !== 'haul') return; if (FB) return; reelBoost = Math.min(1.7, reelBoost + .36); K.snd('ui_tap', .35, 1.1 + reelBoost * .3); K.buzz(6); }
  function drawAct(t) {
    var x = ax; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    if (drops.length) { x.fillStyle = '#DFF8FF'; drops = drops.filter(function (d) { var dt = K.t - d.t0; if (dt < 0) return true; var dy = d.y + d.vy * dt / 1000; if (dy > sy(0)) return false; x.fillRect(Math.round(d.x / 4) * 4, Math.round(dy / 4) * 4, 4, d.len); return true; }); }      // what the breach threw up comes down again
    if (S.state === 'idle' && S.casts === 0 && !S.auto) { var hb = Math.abs(Math.sin(t / 260)) * 16; x.fillStyle = '#FFE27A'; x.strokeStyle = '#0A1024'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(589 - 26, 556 + hb); x.lineTo(589 + 26, 556 + hb); x.lineTo(589, 592 + hb); x.closePath(); x.stroke(); x.fill(); }
    if (loser) { var lfr = loser.fr; blit(x, tintC(lfr.f[Math.floor(t / 90) % lfr.f.length], loser.col), lfr, lfr.f[0].width, lfr.f[0].height, loser.x, sy(loser.y), 1, loser.flip, 0, .9); }
    if (S.luckNow > 1 && (S.state === 'fly' || S.state === 'dive' || S.state === 'bite')) { pglow(x, hook.x, sy(hook.y), 256, '#FFD24A', Math.floor(t / 140) % 2 ? .7 : .55); x.font = "30px 'Jersey 25', 'Luckiest Guy'"; x.textAlign = 'left'; x.lineJoin = 'round'; x.strokeStyle = '#3A2203'; x.lineWidth = 7; x.strokeText('x' + S.luckNow, hook.x + 26, sy(hook.y) - 18); x.fillStyle = '#FFD24A'; x.fillText('x' + S.luckNow, hook.x + 26, sy(hook.y) - 18); }
    if (S.state === 'dive') { var dp = Math.max(0, 1 - (K.t - diveAt) / KNOB.diveWin), dhx = hook.x, dhy = sy(hook.y), bw = Math.round(160 * dp / 8) * 8, dk;
      x.fillStyle = '#0A1024'; x.fillRect(dhx - 84, dhy - 64, 168, 16); x.fillStyle = dp < .3 ? '#FF3C6E' : '#7CF29A'; x.fillRect(dhx - 80, dhy - 60, bw, 8);
      for (dk = 0; dk < 3; dk++) { var ay = dhy + 44 + dk * 28 + (Math.floor(t / 90) % 4) * 4; x.fillStyle = dk === Math.floor(t / 140) % 3 ? '#FFFFFF' : '#7CF29A'; x.fillRect(dhx - 20, ay, 40, 4); x.fillRect(dhx - 12, ay + 4, 24, 4); x.fillRect(dhx - 4, ay + 8, 8, 4); }
    }
    if (FB && S.state === 'haul') {                // the fish fights back: three big arrows on the side to tap, and a bar that runs out
      var fbp = Math.min(1, (K.t - FB.t0) / FB.ms), fy = q4(Math.max(170, Math.min(470, sy(hook.y)))), fd = FB.side, fi2, fx0 = HX + fd * 300, blink = Math.floor(t / 80) % 3;
      x.fillStyle = 'rgba(124,242,154,.13)'; x.fillRect(fd < 0 ? 0 : HX, 0, HX, 612);
      for (fi2 = 0; fi2 < 3; fi2++) { var ax0 = q4(fx0 + fd * fi2 * 76), on2 = fi2 === blink, r2; for (r2 = 0; r2 < 9; r2++) { var wv = (r2 < 5 ? r2 : 8 - r2) * 8, yy = fy - 36 + r2 * 8; x.fillStyle = '#060B1C'; x.fillRect(Math.min(ax0 + fd * wv, ax0 + fd * (wv + 32)) - 4, yy - 4, 40, 16); }
        for (r2 = 0; r2 < 9; r2++) { var wv2 = (r2 < 5 ? r2 : 8 - r2) * 8, yy2 = fy - 36 + r2 * 8; x.fillStyle = on2 ? '#FFFFFF' : '#7CF29A'; x.fillRect(Math.min(ax0 + fd * wv2, ax0 + fd * (wv2 + 32)), yy2, 32, 8); } }
      x.fillStyle = '#060B1C'; x.fillRect(HX - 164, fy + 76, 328, 24); x.fillStyle = fbp > .65 ? '#FF3C6E' : '#7CF29A'; x.fillRect(HX - 160, fy + 80, q4(320 * (1 - fbp)), 16);
    }
    if (S.state === 'bite') {                     // the ring that closes on the hook: green = perfect
      var p = Math.min(1, (K.t - biteAt) / biteWin()), g = KNOB.grade, gr = gradeAt(p), ok = gr >= 3, hx = hook.x, hy = sy(hook.y), late = false, k8, tk = Math.floor(Math.pow(p, .8) * 11), gi;
      // THE WHEEL: four colour bands stand around the hook, green outside, then blue, purple, and a thin gold one at the middle. A ring closes through them; the band it is in when you tap is your grade.
      // THE DIAL (picked from eight variants, lab/wheels.png: F). A wheel of wedges stands round the hook; a white marker goes round it once. Grey = too early, then green, blue, purple, a SMALL gold wedge, and red = too late.
      // Why this one: the size of each wedge shows how hard each grade is, and the fish in the middle stays visible. The closing rings covered the fish and made gold look like "the centre", not like "hard".
      if (tk !== ring) { ring = tk; K.snd('ui_tap', .3, .8 + p * 1.1); }
      x.imageSmoothingEnabled = false; x.drawImage(dial(late ? 5 : gr), hx - 128, hy - 128, 256, 256);
      var da = p * Math.PI * 2, mx = q4(hx + Math.sin(da) * 98), my = q4(hy - Math.cos(da) * 98), mc = late ? '#FF3C6E' : gr >= 4 && Math.floor(t / 50) % 2 ? GRADE[gr][1] : '#FFFFFF';
      x.fillStyle = '#060B1C'; x.fillRect(mx - 12, my - 20, 24, 40); x.fillRect(mx - 20, my - 12, 40, 24); x.fillRect(mx - 16, my - 16, 32, 32); x.fillStyle = mc; x.fillRect(mx - 8, my - 16, 16, 32); x.fillRect(mx - 16, my - 8, 32, 16); x.fillRect(mx - 12, my - 12, 24, 24);
      x.font = "36px 'Jersey 25', 'Luckiest Guy'"; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = '#060B1C'; x.lineWidth = 8; var gn = late ? 'LATE' : gr ? GRADE[gr][0] : '', gy2 = hy < 230 ? hy + 164 : hy - 136; if (gn) { x.strokeText(gn, hx, gy2); x.fillStyle = late ? '#FF3C6E' : GRADE[gr][1]; x.fillText(gn, hx, gy2); }
      if (ok && S.casts <= 2) { x.font = "48px 'Jersey 25', monospace"; x.textAlign = 'center'; x.lineJoin = 'miter'; x.strokeStyle = '#06381A'; x.lineWidth = 8; x.strokeText('TAP NOW!', hx, hy - 84); x.fillStyle = '#7CF29A'; x.fillText('TAP NOW!', hx, hy - 84); }
    }
    pbLabels(x, t); pxDraw(x);
    if (!T) return;
    if (RV) { if (RV.rays && RV.k > .25) { var rcell = RV.big >= 5 ? 12 : 8, rw = 96 * rcell; x.save(); x.imageSmoothingEnabled = false; x.globalAlpha = .4 * RV.a * RV.k; x.drawImage(prays(RV.col, Math.floor(t / 120) % 6), HX - rw / 2, RV.y - rw / 2, rw, rw); x.restore(); } pglow(x, HX, RV.y, RV.halo * (.5 + .5 * RV.k), RV.col, .5 * RV.a); }
    var fr = T.fr, idx = Math.floor(T.ph * fr.f.length) % fr.f.length, f = fr.f[idx], c = f;
    var id = vid(T.v), i;
    if (T.ice > 0) c = PIX.special(f, 'frozen', 0); else if (id && id !== 'frozen') c = PIX.special(f, id, Math.floor(t / PIX.STEP[id]));
    if (T.twin) { blit(x, c, fr, f.width, f.height, T.x - 150 * T.s, T.y + 26, T.s * .86, false, T.rot - .12, T.a); blit(x, c, fr, f.width, f.height, T.x + 150 * T.s, T.y - 10, T.s * .86, true, -T.rot + .12, T.a); } else
    blit(x, c, fr, f.width, f.height, T.x, T.y, T.s, false, T.rot, T.a);
    if (T.ice > 0) { var ib = T.iceC[3 - T.ice] || (T.iceC[3 - T.ice] = PIX.iceblock(f.width, f.height, 3 - T.ice)); x.save(); x.translate(T.x, T.y); x.rotate(T.rot); x.scale(T.s, T.s); x.drawImage(ib, -(fr.ox + .5 * fr.u) - 4 * fr.kpx, -fr.oy - 4 * fr.kpx, ib.width * fr.kpx, ib.height * fr.kpx); x.restore(); }
    for (i = zaps.length - 1; i >= 0; i--) {         // CHARGED: the bolts that jump to the fish nearby
      var z = zaps[i], zp = (K.t - z.t0) / 280; if (zp > 1) { zaps.splice(i, 1); continue; } if (zp < 0) continue; x.strokeStyle = zp < .5 ? '#FFFFFF' : '#FFF26A'; x.lineWidth = 8 * (1 - zp) + 3; x.lineJoin = 'miter'; x.beginPath(); x.moveTo(z.x0, z.y0);
      for (var zi = 1; zi < 7; zi++) x.lineTo(lerp(z.x0, z.x1, zi / 7) + Math.sin(zi * 9.7 + z.t0 + Math.floor(zp * 4)) * 26, lerp(z.y0, z.y1, zi / 7) + Math.cos(zi * 7.3 + z.t0) * 18); x.lineTo(z.x1, z.y1); x.stroke(); }
  }

  // ---------- the HUD
  var beliC, btnState = '';
  function setBtn(cls, t, s) { var k = cls + t + s; if (k === btnState) return; btnState = k; var b = $('cast'); b.className = 'kbtn ' + cls; $('castT').textContent = t; $('castS').innerHTML = s || ''; $('tip').className = (s ? 'on' : '') + (/off/.test(cls) ? ' low' : '') + (/hook/.test(cls) ? ' go' : ''); $('diveNo').classList.toggle('on', /dive/.test(cls)); }      /* player 3: the words under the big word could not be read; they now stand in their own strip above the button */
  function bagHud(bump) { var e = $('bagS'); if (!e) return; var n = S.bag.length, tot = 0; S.bag.forEach(function (it) { tot += it.beli; }); e.textContent = n ? K.fmt(tot) : 'EMPTY'; var b = $('bagN'); if (b) { b.textContent = n; b.style.transform = n ? 'scale(1)' : 'scale(0)'; } if (bump) kick($('bagB'), .16);
    var bb = $('bagB'), hint = n > 0 && !S.sold; bb.classList.toggle('has', n > 0); bb.classList.toggle('pulse', hint); $('bagHint').classList.toggle('on', hint); }      /* player 4: Beli read 0 for two minutes. The bag shows what it is worth, and until the first sale it pulses with SELL TO THE CAT */
  function bagFly(sp, ty) { var bb = $('bagB'); if (!bb) return; var cv = PIX.frames(sp, 'col', 64 / (C.box(sp).x1 - C.box(sp).x0) , 1, 0, 2).f[0], to = home(bb); K.fly({ img: cv, from: [HX, ty], to: to, n: 1, size: 70, spread: 0, onHit: function () { K.snd('pop', .5, .8); bagHud(true); } }); }
  var pearlShown = -1;
  function pearlHud(bump) { var e = $('pearlN'); if (!e) return; if (S.pearls !== pearlShown) { pearlShown = S.pearls; e.textContent = K.fmt(S.pearls); } if (bump) { var p = $('pearl'); K.tw(260, function (k) { p.style.transform = 'scale(' + (1 + .22 * Math.sin(k * Math.PI)) + ')'; }); } }
  var fpsN = 0, fpsT = 0, fpsW = 0, fpsReal = performance.now();
  function fpsTick() { var now = performance.now(), d = now - fpsReal; fpsReal = now; fpsN++; fpsT += d; if (d > fpsW) fpsW = d; if (fpsT >= 1000) { var e = $('devFps'); if (e) e.textContent = 'FPS ' + Math.round(fpsN * 1000 / fpsT) + ' · SLOWEST PICTURE ' + Math.round(fpsW) + ' MS'; fpsN = 0; fpsT = 0; fpsW = 0; } }
  function rodLevel() { return S.eye >= 9 ? 3 : S.eye >= 6 ? 2 : S.eye >= 3 ? 1 : 0; }
  // STREAK FIRE (owner, entries 52 and 53: yes, but strict: "im sure people can land mythicals alot"). Only YOUR OWN taps count (never Auto's), only PERFECT or MYTHICAL add,
  // EPIC holds the count, anything less puts the fire out. 5 in a row lights the rod, 10 turns it blue, 20 white. It pays in Beli and bubbles, never in free depth.
  function fireLv() { var f = KNOB.fire; return S.fire >= f[2] ? 3 : S.fire >= f[1] ? 2 : S.fire >= f[0] ? 1 : 0; }
  var FIRE3 = ['#FF5A1F', '#FF8A1F', '#FFE27A'], FIREC = [null, FIRE3, FIRE3, FIRE3], FIREN = [null, 'THE ROD IS ON FIRE!', 'BONFIRE!', 'INFERNO!'];      /* art 8: blue and white fire used rarity colours and the best fire was the least visible. Every level is the same fire; it grows in SIZE and SHAPE */
  var FLAME = [['....O....', '....O....', '...OO....', '...OYO...', '..OOYO...', '..OYYOO..', '.OOYYYO..', '.OYYWYOO.', '.OYWWYYO.', '.OOYWYOO.', '..OOOOO..'],
    ['.O...O...', '.O..OO...', '.OO.OYO..', '.OYOOYO..', 'OOYOYYOO.', 'OYYYYYYO.', 'OYYWWYYOO', 'OYWWWWYYO', 'OYYWWWYYO', 'OOYYWYYOO', '.OOOOOOO.'],
    ['O...O...O', 'OO.OO..OO', 'OYOOYO.OO', 'OYYOYOOYO', 'OYYYYYOYO', 'OYWYYYYYO', 'OYWWYWWYO', 'OYWWWWWYO', 'OYYWWWYYO', 'OOYYWYYOO', '.OOOOOOO.']];
  function fireHud() { var fl = fireLv(), f = KNOB.fire, n = fl >= 3 ? 5 : fl === 2 ? Math.floor((S.fire - f[1]) / (f[2] - f[1]) * 5) : fl === 1 ? Math.floor((S.fire - f[0]) / (f[1] - f[0]) * 5) : Math.min(5, Math.floor(S.fire / f[0] * 5)), e = $('fire'), k = fl + ':' + n; if (!e) return; e.setAttribute('data-n', S.fire); if (e.getAttribute('data-k') === k) return; e.setAttribute('data-k', k); e.setAttribute('data-lv', fl); e.setAttribute('data-pips', n);
    var ps = e.querySelectorAll('i'), i; for (i = 0; i < ps.length; i++) ps[i].className = i < n ? 'on' : ''; var g = $('fireI').getContext('2d'), rows = FLAME[Math.max(0, fl - 1)], X, Y; g.clearRect(0, 0, 9, 11); for (Y = 0; Y < 11; Y++) for (X = 0; X < 9; X++) { var ch = rows[Y][X]; if (ch === '.') continue; g.fillStyle = fl ? (ch === 'O' ? FIRE3[0] : ch === 'Y' ? FIRE3[1] : FIRE3[2]) : (ch === 'O' ? '#7E8FB3' : '#33406E'); g.fillRect(X, Y, 1, 1); } }
  function fireStep(g) { if (S.auto) return; var l0 = fireLv(); if (g >= 4) S.fire++; else if (g < 3) { if (l0) { K.snd('letgo', .7, .7); K.pop('THE FIRE IS OUT', { x: 300, y: 300, color: '#8FA0C2', size: 36, stroke: '#0A1024', ms: 1100 }); } S.fire = 0; }
    var l1 = fireLv(); if (l1 > l0) { K.snd('fanfare', .6, 1 + l1 * .1); K.snd('hit', .6, .8); K.flash(FIREC[l1][1], .35, 420); K.shake(6 + l1 * 2); K.pop(FIREN[l1], { x: HX, y: 214, color: FIREC[l1][1], size: 56 + l1 * 6, stroke: '#3A0A02', ms: 1300 }); K.pop('+' + Math.round(KNOB.fireBeli[l1] * 100) + '% BELI' + (l1 === 1 ? ' · FIRST BUBBLE GOLDEN' : l1 === 2 ? ' · +1 BUBBLE' : ' · LUCK x2'), { x: HX, y: 274, color: '#FFFFFF', size: 32, stroke: '#3A0A02', ms: 1300 }); } hud(); }
  function fireDraw(x, L, n, t) { var lv = S.fireShow || fireLv(); if (!lv) return; var i, k, i0 = lv === 1 ? n - 6 : lv === 2 ? 7 : 4, st = Math.floor(t / 80);      /* level 1: a few small flames at the tip. 2: the upper rod burns, wider, with embers. 3: the whole rod, tall forked tongues, a shower of embers */
    for (i = i0; i <= n; i++) { var q = L[i], tall = lv === 3 && (i + st) % 3 === 0, h = (lv === 1 ? 3 : lv === 2 ? 5 : 6) + ((i * 7 + st) % 3) + (tall ? 5 : 0), wb = lv === 1 ? 8 : lv === 2 ? 12 : 16;
      for (k = 0; k < h; k++) { var p = k / h, w = Math.max(4, Math.round(wb * (1 - p) / 4) * 4), fx = q4(q[2] + Math.sin(i * 3.1 + k * (lv === 3 ? .9 : 1.7) + st) * (2 + k * (lv - .5))), fy = q4(q[3] - 10 - k * 8); x.fillStyle = k === 0 && lv > 1 ? FIRE3[2] : p < .45 ? FIRE3[1] : k === h - 1 ? '#D8361A' : FIRE3[0]; x.fillRect(fx - w / 2, fy, w, 8); if (tall && k > h - 4) x.fillRect(fx - w / 2 + (k % 2 ? 8 : -8), fy, 4, 8); } }
    if (lv >= 2) for (i = 0; i < (lv === 3 ? 10 : 4); i++) { var ep = ((t / (900 + i * 130) + i * .37) % 1), eq = L[i0 + ((i * 5) % (n - i0))]; x.fillStyle = i % 2 ? FIRE3[2] : FIRE3[1]; x.globalAlpha = 1 - ep; x.fillRect(q4(eq[2] + Math.sin(ep * 7 + i) * 18), q4(eq[3] - 30 - ep * (60 + lv * 34)), 4, i % 3 ? 4 : 8); } x.globalAlpha = 1;
    }
  function streakMult() { return 1 + Math.min(S.streak * KNOB.streakStep, KNOB.streakCap); }
  function hud() {
    $('streakN').textContent = 'STREAK ' + S.streak; fireHud();      /* player 9, art 8: the pill held two streaks ("STREAK 15 PERFECT x4 · FIRE AT 5"). Now: the catch streak as a number, the fire as five pips beside a flame */
    var n = 0, tot = C.list.filter(function (s) { return !s.kind; }).length; Object.keys(S.log).forEach(function (k) { if (!C.by[k].kind) n++; });
    pearlHud(); bagHud(); baitHud(); questHud(); $('logS').textContent = n + '/' + tot; $('rodN').textContent = ROD().n.replace(' ROD', ''); $('rodS').textContent = 'LUCK ' + (S.eye + ROD().luck);
  }
  var foundNow = [];
  function foundFlush() { if (!foundNow.length) return; var n = foundNow.length, pr = foundNow.reduce(function (a, b) { return a + b; }, 0), z = foundNow[n - 1]; foundNow = []; S.pearls += pr; pearlHud(true); K.snd('fanfare', .5, 1.2); K.pop((n > 1 ? n + ' NEW DEPTHS FOUND!' : 'NEW DEPTH FOUND!') + '  +' + pr + ' PEARL' + (pr > 1 ? 'S' : ''), { x: HX, y: 262, color: ZONE[z].c, size: 40, stroke: '#030A18', ms: 1500 }); }
  function segs() { return $('gauge').querySelectorAll('.seg'); }
  function gauge(z, now) { var g = segs(); for (var i = 0; i < g.length; i++) { g[i].classList.toggle('on', i <= z); g[i].classList.toggle('now', i === z && now); } }
  // owner (entry 50): a depth you have never reached is "???". Its name is a thing you FIND, with a small prize, so the list is a map being filled in.
  // art 1 (exit gate): the list was a 196 px panel (8% of the screen). It is a 44 px rail of pips now; a name slides out only for the zone the hook is in and for the next one.
  function gaugeNames() { var g = segs(); for (var i = 0; i < g.length; i++) { var lock = i > S.reached; g[i].classList.toggle('lock', lock); g[i].lastChild.textContent = lock ? '?' : ''; g[i].setAttribute('data-n', lock ? '???' : ZONE[i].n.replace('THE ', '')); } }
  var gmLast = '', znUntil = 0;
  function gaugeTick() { var h = $('gHk'); if (!h) return; var down = hook.y > 4 && S.state !== 'idle' && S.state !== 'panel' && S.state !== 'wait', g = segs(), key, z = -1, i;
    if (down) { z = zoneAt(hook.y); var f = (hook.y - ZY[z]) / (ZY[z + 1] - ZY[z]), mm = Math.round(hook.y * 1.6 / 10) * 10; if (mm > (S.bestM || 0)) S.bestM = mm; h.style.display = 'block'; h.style.top = Math.round((g[z].offsetTop + f * 28) / 2) * 2 + 'px'; key = z + (K.t < znUntil ? 'h' : 's') + S.reached + S.state; }
    else { h.style.display = 'none'; key = 'i' + (S.bestM || 0) + S.reached; }
    if (key === gmLast) return; gmLast = key;
    for (i = 0; i < g.length; i++) { var sn = g[i].firstChild, cur = down && i === z && K.t >= znUntil, nxt = down && i === z + 1 && (S.state === 'fly' || S.state === 'dive'), best = !down && S.bestM && i === S.reached;
      g[i].classList.toggle('tag', !!(cur || nxt || best)); g[i].classList.toggle('nxt', !!nxt); if (cur) sn.textContent = g[i].getAttribute('data-n'); else if (nxt) sn.textContent = 'NEXT: ' + g[i].getAttribute('data-n'); else if (best) sn.textContent = 'BEST ' + S.bestM.toLocaleString('en-US') + ' M'; } }
  function buildGauge() { $('gauge').innerHTML = ZONE.map(function (t) { return '<div class="seg" style="color:' + t.c + '"><span class="sn"></span><i style="background:' + t.c + '"></i></div>'; }).join('') + '<b id="gHk"></b>'; gaugeNames(); }
  function kick(el, k) { K.tw(260, function (e) { el.style.transform = 'scale(' + (1 + (k || .18) * (1 - e)) + ')'; }, E.out); }
  function banner(html, col) { var b = $('banner'); b.innerHTML = html; b.style.borderColor = col; K.tw(300, function (e) { b.style.opacity = e; b.style.transform = 'translate(-50%,' + (-30 * (1 - e)) + 'px)'; }, E.back).then(function () { return K.wait(3200); }).then(function () { K.tw(400, function (e) { b.style.opacity = 1 - e; }); }); }

  // ---------- one cast
  function splash(n, big) {
    var y = sy(0); rip.push({ x: HX, size: 90 + big * 60, age: 0, life: 700 }, { x: HX, size: 160 + big * 110, age: -120, life: 900 });
    K.burst({ layer: 'top', sprite: 'puff', color: '#EAFBFF', x: HX, y: y, rx: 20 + big * 14, n: n, speed: [240, 520 + big * 130], angle: -90, spread: 80, g: 1500, drag: .6, life: [500, 950], size: [9, 20 + big * 4], grow: .5, a: .95 });
  }
  function bubbles(n, x, y, sp) { for (var i = 0; i < n; i++) bub.push({ x: x + R(-sp, sp), y: y + R(-sp, sp), r: R(2, 5.5), v: R(50, 120), life: R(500, 1300), p: R(0, 6) }); }
  function sinkTo(y, ms) { var y0 = hook.y; hook.moving = true; return K.tw(ms, function (e) { hook.y = lerp(y0, y, e); cam.ty = Math.max(0, hook.y - 150); if (Math.random() < .35) bubbles(1, hook.x, hook.y - 8, 5); }, E.io).then(function () { hook.moving = false; }); }
  var znTok = 0;          // ONE zone name on screen at a time: a fast sink passes several borders, and stacked names were unreadable
  function zoneLabel(z) { var e = $('zn'), tok = ++znTok; znUntil = K.t + 1060; e.textContent = ZONE[z].n; e.style.color = ZONE[z].c; K.tw(170, function (k) { if (tok !== znTok) return; e.style.opacity = 1; e.style.transform = 'translate(-50%, 0) scale(' + lerp(1.45, 1, k) + ')'; }, E.out).then(function () { return K.wait(650); }).then(function () { if (tok === znTok) K.tw(240, function (k) { if (tok === znTok) e.style.opacity = 1 - k; }); }); }
  function enter(z) {
    qe('zone', { z: z, first: z > S.reached });
    if (z > S.reached) { S.reached = z; gaugeNames(); var fs = segs()[z]; fs.classList.remove('found'); void fs.offsetWidth; fs.classList.add('found'); foundNow.push(z); K.snd('unlock', .6, 1 + z * .04); }
    gauge(z, true); K.snd('ring_lock', .5, SC[z]); K.buzz(10 + z * 6); setBtn('off', 'SINKING', pbRun.n > pbRun.hit ? 'TAP THE BUBBLES: EACH ONE IS A PEARL' : 'THE HOOK IS SINKING');      /* art 2: the zone's name stood three times at once (title, border, button). Now: the title, then the rail */
    var hy = sy(hook.y); RING(hook.x, hy, ZONE[z].c, 150 + z * 30, 520, 'add', .9);
    zoneLabel(z); if (z > 0) borderF[z] = 1;
    if (z >= 7) { K.slow(.35, 300); K.flash(ZONE[z].c, .2 + (z - 7) * .06, 420); punch(1.04 + (z - 7) * .015, 520); K.snd('hit', .5, .5 - (z - 7) * .08); K.snd('thunder', .25 + (z - 7) * .1, .7); K.bars && z === 9 && K.bars(true); }
    if (z >= 3) { K.loop('heartbeat', Math.min(.9, .35 + .1 * (z - 3)), 1 + (z - 3) * .08); K.shake(1.5 + z * .5); }
  }
  function worth(o) { return o.kind === 'junk' ? -1 : o.kind === 'crate' ? 3.5 : o.kind === 'chest' ? 4.5 : o.kind === 'fruit' ? 5.5 : o.tier + (o.v ? .4 + o.v * .1 : 0) + (o.giant ? .3 : 0); }
  var FULL = /[?&]full=1/.test(location.search);
  var skipTap = null, chestTap = null, BX = {};      // BX: what the bait on this cast does (bait.js lists the baits; the keys are read where each rule lives)
  function qe(n, d) { if (window.QUESTS && QUESTS.event) { try { QUESTS.event(n, d || {}); } catch (e) { console.error(e); } } }
  function baitTake() { BX = {}; var id = S.baitOn; if (!id || !window.BAIT || !(S.bait[id] > 0)) { if (id && !(S.bait[id] > 0)) S.baitOn = null; return; } S.bait[id]--; var b = null, L2 = BAIT.list; L2.forEach(function (q) { if (q.id === id) b = q; }); if (!b) return;
    if (b.fx.random) { var pool = L2.filter(function (q) { return !q.fx.random; }); b = BAIT.roll && BAIT.get ? BAIT.get(BAIT.roll()) || pick(pool) : pick(pool); K.pop('MYSTERY BAIT: ' + b.n + '!', { x: 300, y: 330, color: '#FFE27A', size: 34, stroke: '#0A1024', ms: 1300 }); }
    BX = Object.assign({ id: b.id, n: b.n }, b.fx); if (!(S.bait[id] > 0)) { S.baitOn = null; K.pop('LAST ' + (b.n || 'BAIT') + ' USED', { x: 300, y: 380, color: '#A9BBDB', size: 28, stroke: '#0A1024', ms: 1100 }); } hud(); }
  function baitHud() { var e = $('baitS'); if (!e) return; var id = S.baitOn, b = null; if (id && window.BAIT) BAIT.list.forEach(function (q) { if (q.id === id) b = q; }); var has = b && S.bait[id] > 0; e.textContent = has ? 'x' + S.bait[id] : 'NONE'; $('baitB').classList.toggle('has', !!has); var ic = $('baitI'); if (ic) { var g2 = ic.getContext('2d'); g2.clearRect(0, 0, 48, 48); if (b && S.bait[id] > 0) { g2.imageSmoothingEnabled = false; g2.drawImage(BAIT.icon(id, 48), 0, 0, 48, 48); ic.style.display = 'block'; } else ic.style.display = 'none'; } }
  function questHud() { var e = $('questN'), n = window.QUESTS && QUESTS.claimable ? QUESTS.claimable() : 0; if (e) { e.textContent = n; e.style.transform = n ? 'scale(1)' : 'scale(0)'; } var q2 = $('questS'); if (q2) q2.textContent = n ? 'DONE!' : ''; var qb = $('questB'); if (qb) { qb.classList.toggle('done', n > 0); $('row').classList.toggle('qd', n > 0); } }
  function waitOrTap(ms) { return Promise.race([K.wait(ms), new Promise(function (ok) { skipTap = ok; })]).then(function () { skipTap = null; }); }
  var TL = [];      // a timeline of every cast for the robot player (qa/bot.js): [what, milliseconds]
  function mark(n, info) { TL.push([n, Math.round(performance.now()), info || null]); if (TL.length > 4000) TL.shift(); }
  async function cast(q) {
    if (S.state !== 'idle' || K.t < S.next) return;
    mark('throw'); S.state = 'fly'; S.casts++; baitTake(); qe('cast'); S.next = K.t + KNOB.cool * (ROD().cool || 1); setBtn('off', 'CASTING', 'THE LINE IS OUT');
    var qq = q || S.force || SCRIPT[S.casts - 1], o, sp, uT, bx, lost = null, first1 = S.casts === 1 && qq === SCRIPT[0];      /* player 7: the very first HOOK came 5 to 9 s after the tap. The first cast is now about 4 s: a short sink, no bubble (cast 2 teaches those), no nibbling */ S.luckNow = 1; S.force = null; devMark();
    function roll(lucky, zn) { lost = null;
      if (lucky > 1 && !qq) { var cand = [], ci; for (ci = 0; ci < lucky; ci++) cand.push(outcome(null, 1, zn)); cand.sort(function (a, b) { return worth(b) - worth(a); }); o = cur = cand[0]; lost = cand[cand.length - 1]; o.lucky = lucky; }      // LUCK xN = N of them come for the bait and the BEST one bites
      else o = cur = outcome(qq, lucky, zn);
      var bup = BX.tierUp && Math.random() < BX.tierUp ? 1 : 0;
      if ((dives || bup) && o.kind === 'fish' && o.tier < 6) { var kl = o.lucky, up = Math.min(6, o.tier + dives + bup); o = cur = outcome({ t: up }, 1, zn); o.zone = zn; o.lucky = kl || 1; o.up = up; }      /* a dive that held: one rarity up for each zone gained (the critic: +15% for a 30% risk was a losing bet) */ S.guide = 0; sp = o.sp; uT = Math.max(230, Math.min(sp.px * 2.1, 600)) * (o.giant ? 1.2 : 1); bx = C.box(sp, 1.5); uT = Math.min(uT, 640 / (bx.x1 - bx.x0), (o.kind === 'fish' ? 300 : 170) / (bx.y1 - bx.y0));
    o.frT = PIX.frames(sp, 'col', uT, 1.5, 0, Math.max(PX, Math.min(8, Math.round(uT * PX / sp.px)))); if (o.giant) o.frT = PIX.wear(o.frT, sp, 1.5, { crown: 1 }); else if (vid(o.v) === 'festive') o.frT = PIX.wear(o.frT, sp, 1.5, { hat: 1 }); }
    // the throw: the rod goes back (the wind-up), snaps forward, and the float leaves the tip at the snap, sparks behind it
    // 1 the wind-up: the rod comes far back and the fisher leans with it; a glint gathers at the tip
    var tp0 = tip(); K.snd('ui_tap', .4, .6); await K.tw(340, function (e) { rod.whip = 1.45 * e; rod.load = .3 * e; if (Math.random() < .5) { var tq = tip(); K.p({ layer: 'add', img: K.tint('spark', '#FFF3D0'), x: tq[0] + R(-10, 10), y: sy(tq[1]) + R(-10, 10), life: 220, s0: R(8, 18), s1: 2, a: .9 }); } }, E.out);
    await K.wait(80);
    // 2 the release: a whip forward, faster than the eye
    K.snd('cast', .7); K.tw(110, function (e) { rod.whip = lerp(1.45, -.7, e); rod.load = .3 * (1 - e); }, E.in).then(function () { return K.tw(620, function (e) { rod.whip = -.7 * (1 - e); }, E.back); });
    await K.wait(80);
    // 3 the flight: a high arc, slow at the top, sparks behind
    var tp = tip(); flo.on = true; flo.dip = 0; flo.bob = 0;
    var trail = K.onTick(function () { K.p({ layer: 'add', img: K.tint('spark', '#FFF3D0'), x: flo.x, y: sy(flo.y) - 6, life: 320, s0: R(14, 28), s1: 4, a: .9, fin: .05, fout: .6 }); });
    K.wait(300).then(function () { K.slow(.45, 170); });
    await K.tw(780, function (e) { flo.x = lerp(tp[0], HX, e); flo.y = lerp(tp[1], 0, e * e) - Math.sin(e * Math.PI) * 215; flo.sag = -190 * Math.sin(e * Math.PI) + 46 * e; hook.x = flo.x; hook.y = flo.y + 10; }, E.lin);
    K.offTick(trail); flo.sag = 46;
    // 4 the impact: the water stands up, the picture jumps, the camera dips, the fish nearby bolt   5 the aftermath: rings spread, the float settles
    mark('sink'); K.snd('plop', .8); K.snd('splash', .6, 1.25); splash(22, .6); crown = { t: K.t, x: HX, k: 1.25 }; gauge(-1); K.shake(4); K.buzz(18); punch(1.05, 420); cam.y += 22;
    rip.push({ x: HX, size: 120, age: 0, life: 760 }, { x: HX, size: 200, age: -140, life: 900 }, { x: HX, size: 280, age: -300, life: 1000 });
    amb.forEach(function (f) { if (!f.lead && f.y < 330 && Math.abs(f.x - HX) < 460) f.flee = 1300; });
    K.tw(1100, function (e) { flo.bob = Math.sin(e * 16) * 9 * (1 - e); });
    await sinkTo(66, 240);
    // THE SINK: one unbroken fall to this cast's depth. Borders flash past without a stop; the reel sings faster the deeper it runs; golden bubbles
    // drift up past the line at any depth (tap one: luck for THIS catch). What bites is rolled only when the hook has arrived.
    var zone = rollZone(qq); if (BX.zoneOnly !== undefined && BX.zoneOnly !== zone) BX = { id: BX.id, n: BX.n, dud: 1 }; if (!qq || qq.z === undefined) { if (BX.deep) zone = Math.min(NZ - 1, zone + BX.deep); if (BX.deepChance && Math.random() < BX.deepChance) zone = Math.min(NZ - 1, zone + 1); } if (qq && qq.z !== undefined && qq.t === undefined) qq = null; var luck = 1, tgt = ZY[zone] + (first1 ? R(110, 150) : zone ? R(110, ZY[zone + 1] - ZY[zone] - 90) : R(120, 210)), y0s = hook.y, durS = 600 + (tgt - y0s) * KNOB.sinkMs, zNow = -1, bubN = 0, teased = false, bubAt = K.t + (S.casts === 2 ? 60 : R(500, 1500));
    pbRun = { n: S.casts === 2 ? 1 : Math.min(KNOB.pb.max, (zone >= 1 || Math.random() < .5 ? 1 : 0) + Math.round(zone * KNOB.pb.perZone) + S.pbMore), spawned: 0, hit: 0, luck: 1, first: S.casts === 2 || (S.casts <= 8 && S.casts % 3 === 2) || fireLv() >= 1 }; if (fireLv() >= 2) pbRun.n = Math.min(KNOB.pb.max + 1, pbRun.n + 1); if (fireLv() >= 3) { pbRun.luck = 2; S.luckNow = 2; } if (BX.bubbles) pbRun.n = Math.max(0, pbRun.n + BX.bubbles); if (BX.luck) { pbRun.luck += BX.luck; S.luckNow = pbRun.luck; } if (first1) pbRun.n = 0;      // owner (entry 50): bubbles rise past the hook while it sinks, about three on a deep run; each is a pearl, a golden one is luck too, and one you do not tap is gone
    function bubTry(e) { var r = pbRun; if (r.spawned < r.n && e > .1 + .62 * (r.spawned + .5) / r.n) { r.spawned++; pbSpawn(r.first && r.spawned === 1 ? 1 : -1, true); } }
    hook.moving = true; K.loop('reel', .22, 1.2);
    await K.tw(durS, function (e) { var k = e < .12 ? e * e / .24 : e > .82 ? 1 - (1 - e) * (1 - e) / .36 * 1.0 : (e - .06) / .88 * 1; k = Math.max(0, Math.min(1, e < .12 ? e * e / (.12 * 1.88) : e > .82 ? 1 - (1 - e) * (1 - e) / (.18 * 1.88) : (e - .06) / .94));
      hook.y = lerp(y0s, tgt, k); hook.x = HX + Math.sin(K.t / 210) * 5 * (1 - e); cam.ty = Math.max(0, hook.y - 50);      /* the camera looks ahead on the way down: what is coming matters more than what has passed */ flo.dip = 6 * Math.sin(e * Math.PI); if (Math.random() < .5) bubbles(1, hook.x + R(-8, 8), hook.y - 10, 5);
      var zc = zoneAt(hook.y); if (hook.y > 100 && zc !== zNow) { zNow = zc; enter(zc); } K.loop('reel', .22, 1.2 + k * .9); bubTry(e); if (!teased && hook.y > ZY[2] && e < .7) { teased = true; if (S.casts === 3 || Math.random() < KNOB.tease) teaseStart(hook.y + R(-40, 120)); } }, E.lin);
    hook.moving = false; hook.x = HX; K.loop('reel', 0); K.tw(260, function (e) { hook.y = tgt + Math.sin(e * Math.PI) * 10 * (1 - e); });       // it settles with a small bounce
    if (zNow < 0) enter(0); foundFlush(); mark('wait');
    while (pbRun.spawned < pbRun.n) { pbRun.spawned++; pbSpawn(-1, true); await K.wait(260); }       // a short sink still gets its bubbles
    if (pbs.some(function (b) { return b.k; })) { await new Promise(function (ok) { var w = K.onTick(function () { if (!pbs.some(function (b) { return b.k; })) { K.offTick(w); ok(); } }); }); await K.wait(120); }      // a luck bubble still in the water is waited for: its luck must count
    luck = pbRun.luck;
    // THE GAMBLE (the one decision in a cast): the line has more to give. Tap to push one zone deeper (rarer fish, +15% Beli each time) or let it be. The odds are on the button, and they drop each time. If the line breaks, the cast is lost.
    var dives = 0, snapped = false;
    while (!S.auto && (qq ? qq.dive : S.casts > 3) && zone < Math.min(NZ - 1, ROD().line)) {
      diveP = Math.min(.97, Math.max(KNOB.diveMin, KNOB.dive - dives * KNOB.diveStep) + (BX.diveSafe || 0)); mark('offer'); S.state = 'dive'; S.diveSeen = 1; diveAt = K.t; setBtn('hook dive', 'DIVE', 'RARITY +1 · <b>' + Math.round(diveP * 100) + '% SAFE</b> · <u>SNAP = LOSE THE CAST</u>'); K.snd('ui_tap', .5, 1.3 + dives * .15);
      var took = await Promise.race([new Promise(function (ok) { diveTap = function () { ok(true); }; diveNo = function () { ok(false); }; }), K.wait(KNOB.diveWin).then(function () { return false; })]); diveTap = null; diveNo = null; S.state = 'fly'; if (!took) setBtn('off', '. . .', 'YOU STAY AT THIS DEPTH');
      if (!took) break;
      dives++; setBtn('off', '. . .', 'THE LINE GOES TIGHT'); K.loop('reel', .3, 2); K.loop('heartbeat', .7, 1.2 + dives * .1); rod.load = .8; await K.tw(520, function (e) { hook.x = HX + Math.sin(e * 40) * 4 * e; }); K.loop('reel', 0);
      if (qq && qq.dive === 2 ? false : (qq && qq.dive === 1) || Math.random() < diveP) {
        qe('dive', { held: true }); zone++; var d0 = hook.y, d1 = ZY[zone] + R(110, ZY[zone + 1] - ZY[zone] - 90); K.pop('IT HOLDS! RARITY +1', { x: HX, y: 330, color: '#7CF29A', size: 44, stroke: '#06381A' }); K.snd('perfect', .6, 1 + dives * .1); hook.moving = true;
        await K.tw(500 + (d1 - d0) * .8, function (e) { hook.y = lerp(d0, d1, E.io(e)); cam.ty = Math.max(0, hook.y - 50); var zc = zoneAt(hook.y); if (zc !== zNow) { zNow = zc; enter(zc); } if (Math.random() < .5) bubbles(1, hook.x + R(-8, 8), hook.y - 10, 5); }, E.lin); hook.moving = false; hook.x = HX; rod.load = 0; foundFlush();
      } else { qe('dive', { held: false }); snapped = true; break; }
    }
    if (!snapped && BX.snapRisk && Math.random() < BX.snapRisk) snapped = true;      // a risky bait can cost the line
    if (snapped) {                                   // the line broke: the hook is gone into the dark, nothing is caught, the streak is kept
      K.snd('hit', .8, .6); K.snd('letgo', .7); K.shake(9); K.flash('#FF3C6E', .35, 320); K.buzz([40, 30, 60]); K.loop('heartbeat', 0); rod.load = 0; flo.on = false; K.bars(false); setBtn('off', 'SNAP!', 'THE LINE BROKE · THE CAST IS LOST');
      K.tw(700, function (e) { rod.whip = 1.3 * (1 - e) * Math.cos(e * 14); }); K.burst({ layer: 'top', sprite: 'streak', color: '#FFFFFF', x: HX, y: sy(hook.y) - 30, n: 14, speed: [200, 700], angle: -90, spread: 70, g: 900, life: [300, 700], size: [20, 50], align: true }); crown = { t: K.t, x: HX, k: .7 }; cat.scare = K.t;
      K.pop('SNAP!', { x: HX, y: sy(hook.y) - 80, color: '#FF3C6E', size: 64, stroke: '#3A0612' }); var sy0 = hook.y; await K.tw(900, function (e) { hook.y = sy0 + 500 * e * e; hook.x = HX + Math.sin(e * 9) * 30; });
      cam.ty = 0; hook.y = 0; hook.x = HX; hud(); gauge(-1); S.state0 = 1; S.snaps = (S.snaps || 0) + 1; mark('snap'); wxAfterCast(); autoAfterCast(); await K.wait(700); S.state = 'idle'; return;
    }
    luck = Math.max(luck, pbRun.luck); roll(luck, zone); if (o.kind === 'fish' && !o.giant && ((qq && qq.twin) || (!qq && S.casts > 8 && Math.random() < KNOB.double))) o.twin = 1;      /* DOUBLE HOOK (entry 53: 'rarely, but make it rare'): two of the same kind on one hook, both counted, both paid */ if (Math.random() < KNOB.pb.wait) K.wait(R(250, 800)).then(function () { if (S.state !== 'idle' && S.state !== 'panel') pbSpawn(0, false); });      /* one more may come up while you wait for the bite: the dead seconds get something to do */ if (luck > 1) o.lucky = luck; o.dive = dives; mark('rolled', { kind: o.kind, tier: o.tier, v: o.v, zone: zone, lucky: luck, dives: dives, giant: !!tease });
    if (o.lucky > 1) {                               // show the luck WORKING: the lesser one comes first and is chased off by the one that bites
      if (lost && lost.sp && lost.sp !== o.sp && worth(lost) < worth(o)) { var ls = Math.random() < .5 ? -1 : 1, B2 = { fr: PIX.frames(lost.sp, 'sil', lost.sp.px), x: HX + ls * 700, y: hook.y + 10, col: dark(hook.y, .7), flip: ls < 0 }; loser = B2; setBtn('off', '. . .', 'TWO ARE COMING'); await K.tw(620, function (e) { B2.x = lerp(HX + ls * 700, HX + ls * 120, e); }, E.out); await K.wait(220);
        K.snd('hit', .5, 1.3); K.shake(4); K.pop('LUCK x' + o.lucky + ': THE BETTER ONE CHASES IT OFF', { x: HX, y: 380, color: '#FFD24A', size: 34, stroke: '#3A2203', ms: 1300 }); B2.flip = !B2.flip; K.tw(420, function (e) { B2.x = lerp(HX + ls * 120, HX + ls * 900, e); }, E.in).then(function () { loser = null; }); }
      else K.pop('LUCK x' + o.lucky + ': THE BEST OF ' + o.lucky, { x: HX, y: 380, color: '#FFD24A', size: 34, stroke: '#3A2203', ms: 1200 }); }
    var small = o.kind === 'fish' && o.tier <= 1 && !o.v && S.log[o.sp.id];      // the critic and the robot: a sardine you already own must not take as long as a legend
    await K.wait(first1 ? 100 : o.kind === 'junk' ? R(450, 800) : small ? R(100, 200) : R(300, 520));
    // the catch comes for the hook: anything Epic or better is first a huge shadow that sweeps past, and the sea shakes
    if (o.kind === 'fish' && o.tier >= 3 && !tease) { setBtn('off', '. . .', 'SOMETHING BIG IS DOWN HERE'); teaseStart(hook.y + 30, true, o.sp); K.loop('heartbeat', .6, 1.1); await K.wait(1150); }
    var side = Math.random() < .5 ? -1 : 1, thing = o.kind !== 'fish', u = sp.px;
    A = { o: o, fr: PIX.frames(sp, 'sil', u), mode: 'in', x: HX + side * 820, y: hook.y + R(-30, 30), flip: side < 0, rot: 0, s: 1, a: 1, ph: 0, sp: 2.2, v: 0, col: dark(hook.y, o.depth >= 3 ? .92 : .8) };
    if (thing) { A.x = HX + side * 240; A.y = hook.y + (o.kind === 'junk' ? 0 : 300); A.flip = false; A.sp = 0; }
    var x0 = A.x, y0 = A.y, stop = HX + side * (thing ? 0 : 58), stopY = hook.y + (thing ? 6 : 0);
    await K.tw(thing ? 900 : first1 ? 460 : 720 - o.tier * 20, function (e) { A.x = lerp(x0, stop, e); A.y = lerp(y0, stopY, e) + Math.sin(e * Math.PI) * (thing ? 0 : 18); }, thing ? E.io : E.out);
    if (thing) { A.x = hook.x - A.fr.u * .5; A.y = hook.y + 6; }
    // it noses the bait first: the rarer it is, the longer it makes you wait
    if (!thing) {
      var nib = first1 ? 0 : o.tier >= 4 ? 2 : o.tier >= 2 ? 1 : small ? 0 : (Math.random() < .5 ? 1 : 0), hx0 = stop; setBtn('off', '. . .', 'SOMETHING IS AT THE BAIT');
      for (var nb = 0; nb < nib; nb++) {
        await K.wait(R(160, 300));
        await K.tw(90, function (e) { A.x = lerp(hx0, HX + side * 14, e); }, E.in);
        K.snd('ui_tap', .5, .7); K.buzz(8); RING(hook.x, sy(hook.y), '#FFFFFF', 80, 300, 'add', .7); K.tw(260, function (e) { hook.x = HX + Math.sin(e * 14) * 7 * (1 - e); flo.bob = Math.sin(e * 12) * 6 * (1 - e); });
        var back = hx0 + side * 34; await K.tw(240, function (e) { A.x = lerp(HX + side * 14, back, e); }, E.out); hx0 = back;
      }
    }
    // the second luck: does it light up?
    var steps = o.v > 3 ? [o.v] : [1, 2, 3].slice(0, o.v);
    for (var si = 0; si < steps.length; si++) { var v = steps[si], vc = v === 3 ? '#FF7AD9' : VAR[v].c;
      // the held breath: the heart, a tremble, a rising whine; then it BREAKS into the next finish. Each step is bigger than the last.
      K.loop('heartbeat', .7, 1.3 + si * .25); setBtn('off', '. . .', si ? 'IT IS NOT DONE...' : 'SOMETHING ABOUT THIS ONE'); var ax = A.x, hold = si === 0 ? 420 : 620 + si * 140;
      await K.tw(hold, function (e) { A.x = ax + Math.sin(e * 60) * 5 * e; if (Math.random() < e * .5) K.p({ layer: 'add', img: K.tint('spark', vc), x: A.x + side * A.fr.u / 3 + R(-90, 90), y: sy(A.y) + R(-50, 50), life: 300, s0: R(8, 20), s1: 2, a: .9 }); K.loop('reel', .15 + e * .2, 1.6 + e * 1.4 + si * .3); }); K.loop('reel', 0); A.x = ax;
      A.v = v; K.freeze(70 + si * 30); K.slow(.3, 220 + si * 90); K.snd('luck_on', .7, v > 3 ? 1.18 : [1, 1.12, 1.26][si]); K.snd('hit', .4 + si * .12, 1.2 - si * .15); K.buzz(30 + si * 20); K.flash(vc, .2 + si * .1, 300 + si * 60); K.shake(4 + si * 4); punch(1.035 + si * .02, 380 + si * 80);
      var ax0 = A.x + side * A.fr.u / 3, ay0 = sy(A.y); K.burst({ x: ax0, y: ay0, n: 22 + si * 16, color: v === 3 ? '#FFFFFF' : VAR[v].c, speed: [180, 560 + si * 160], life: [400, 900], size: [12, 30 + si * 6] }); RING(ax0, ay0, vc, 280 + si * 110, 520, 'add', .9); if (si) RING(ax0, ay0, '#FFFFFF', 180 + si * 90, 420, 'add', .8);
      K.tw(320, function (e) { A.s = 1 + .3 * (1 - e) * (1 + si * .3); }, E.out);
      K.pop((si ? 'UPGRADED: ' : '') + VAR[v].n + '!', { x: HX, y: 150, color: VAR[v].c, size: 42 + si * 12, stroke: '#061426', ms: 800 }); if (VAR[v].mult) K.pop('x' + VAR[v].mult + ' BELI', { x: HX, y: 205, color: '#FFFFFF', size: 28 + si * 4, stroke: '#061426', ms: 1000 });
      await K.wait(si === steps.length - 1 ? 620 : 260);
    }
    if (!thing) { await K.wait(170); var lx = A.x; await K.tw(110, function (e) { A.x = lerp(lx, hook.x, e); }, E.in); }
    // the bite: one tap, a ring that closes, green is perfect
    mark('bite'); S.state = 'bite'; biteAt = K.t; A.mode = 'bite'; A.sp = 3.4; K.snd('ding', .7, 1.2); K.buzz([20, 30, 20]); setBtn('hook', 'HOOK!', S.casts <= 3 ? 'TAP WHEN THE BALL IS ON A COLOUR' : 'A LATER SLICE PAYS MORE · <u>TOO LATE = IT ESCAPES</u>'); S.grade = 0;
    K.tw(140, function (e) { rod.load = e * .7; flo.dip = 20 * e; }, E.out); K.pop('!', { free: 1, x: hook.x + 70, y: sy(hook.y) - 60, size: 70, color: '#FFE27A', rise: 20, ms: 500 }); if (o.twin) { K.pop('DOUBLE HOOK!', { x: HX, y: sy(hook.y) + 150, color: '#7CF29A', size: 50, stroke: '#06381A', ms: 1200 }); K.snd('ding', .7, 1.6); K.snd('ding', .7, 2, .12); }
    if (S.auto) { var ap = Math.random() < KNOB.autoPerfect; K.wait(biteWin() * (ap ? R(.74, .92) : R(.42, .7))).then(function () { hookTap(true); }); }      // Auto waits for the ring like a person, and is on the green half the time
    var qual = await new Promise(function (ok) { biteDone = ok; });
    if (qual === 0 && S.casts > 3 && !S.auto) {      // NOBODY TAPPED: it spits the hook and is gone. The streak of perfect hooks ends. (The critic: "doing nothing still catches the fish".)
      mark('escaped'); K.bars(false); S.pchain = 0; fireStep(0); K.loop('heartbeat', 0); K.snd('letgo', .8); K.flash('#FF3C6E', .25, 260); K.shake(5); setBtn('off', 'IT GOT AWAY', 'YOU DID NOT HOOK IT'); K.pop('IT GOT AWAY!', { x: HX, y: 330, color: '#FF3C6E', size: 54, stroke: '#3A0612', ms: 1100 });
      var ex0 = A.x, ed = A.x < HX ? -1 : 1; A.flip = ed < 0 ? false : true; A.mode = 'in'; await K.tw(620, function (e) { A.x = ex0 + ed * 900 * e * e; rod.load = .7 * (1 - e); flo.dip = 20 * (1 - e); }); A = null; flo.on = false; S.luckNow = 1;
      cam.ty = 0; hook.y = 0; hook.x = HX; hud(); gauge(-1); S.state0 = 1; S.escapes = (S.escapes || 0) + 1; wxAfterCast(); autoAfterCast(); await K.wait(500); mark('idle'); S.state = 'idle'; return;
    }
    // hooked
    mark('pull', { qual: qual }); S.state = 'haul'; setBtn('off', qual ? GRADE[S.grade][0] + '!' : 'LATE...', 'REELING IN'); K.loop('heartbeat', 0);
    K.freeze(70 + Math.max(0, o.L) * 20); K.shake(4 + Math.max(0, o.L) * 2); K.flash('#FFFFFF', .2 + Math.max(0, o.L) * .04, 220); K.snd('hit', .7); rod.load = 1;
    if (qual === 2) S.pchain = (S.pchain || 0) + 1; else S.pchain = 0; fireStep(S.grade); qe('grade', { g: S.grade });
    var gB = KNOB.gradeBeli[S.grade] + (qual === 2 ? KNOB.chain * Math.min(S.pchain - 1, KNOB.chainCap) : 0), gC = GRADE[S.grade][1];
    if (qual === 2 && S.pchain > 1) { K.pop('x' + S.pchain + ' IN A ROW', { x: HX, y: sy(hook.y) - 170, color: '#FFE27A', size: 34 + Math.min(S.pchain, 8) * 3, stroke: '#3A1A02' }); K.snd('ding', .5, 1 + Math.min(S.pchain, 12) * .06); }
    if (S.grade) { K.pop(GRADE[S.grade][0] + '! +' + Math.round(gB * 100) + '%', { x: HX, y: sy(hook.y) - 110, color: gC, size: 36 + S.grade * 7, stroke: '#0A1024' }); RING(hook.x, sy(hook.y), gC, 160 + S.grade * 70, 420 + S.grade * 60, 'add', .9); K.snd(S.grade >= 3 ? 'perfect' : 'ding', .5 + S.grade * .06, .8 + S.grade * .12); }
    if (S.grade === 4) { K.flash('#FFD24A', .3, 300); K.slow(.3, 260); punch(1.05, 380); K.burst({ x: hook.x, y: sy(hook.y), n: 34, color: '#FFD24A', speed: [200, 760], life: [400, 900], size: [12, 30] }); }
    // THE PULL: it runs DOWN first and the line snaps tight; then it comes up fighting. Tapping reels faster; a strong one pulls back in bursts.
    A.mode = 'haul'; var r0 = A.rot, r1 = (A.flip ? -1 : 1) * Math.PI / 2, hy0 = hook.y;
    K.tw(200, function (e) { A.rot = lerp(r0, r1, e); if (thing) { A.x = lerp(A.x, hook.x, e); } }, E.out);
    if (!thing) { await K.tw(160, function (e) { hook.y = hy0 + (40 + o.L * 8) * e; A.y = hook.y; A.x = hook.x; cam.ty = Math.max(0, hook.y - 150); rod.load = 1 + .35 * e; }, E.out); bubbles(10, hook.x, hook.y, 40); K.shake(3); hy0 = hook.y; }
    setBtn('hook', 'REEL!', S.auto ? 'PULLING IT UP' : 'TAP FAST TO REEL FASTER'); reelBoost = 0;
    K.loop('reel', .5, 1); var streaks = K.onTick(function () { if (Math.random() < .3 + reelBoost * .3) K.p({ layer: 'add', img: K.tint('streak', '#CFF4FF'), x: R(60, 1220), y: -40, vy: R(1500, 2300), life: 520, s0: R(60, 150), rot: 90, a: .5, fin: .1, fout: .3 }); bubbles(1, hook.x + R(-30, 30), hook.y + 40, 20); });
    var fight = thing ? 0 : 26 + Math.max(0, o.L) * 9, prog = 0, base = 1 / (760 + hy0 * .45 + (thing ? 0 : Math.max(0, o.L) * 150)), last = K.t, zUp = -1; A.sp = thing ? 0 : 4.6;
    // THE FISH FIGHTS BACK (round 11; the owner asked for more to do when the hook is not sinking): an Epic or better lunges to one side on the way up.
    // Tap THAT side of the sea in time: a yank (a jump up the line, a pearl). Miss: it drags the line back down. The fish is never lost here.
    var fbLeft = 0 /* OFF: the owner said no (entry 52: 'its very immersive already and its not needed'). Was: thing || o.tier < 3 ? 0 : o.tier >= 5 ? 2 : 1 */, fbAt = R(.3, .45); FB = null;
    await new Promise(function (done) { var tkk = K.onTick(function () {
      var now = K.t, dt = Math.min(50, now - last); last = now; reelBoost *= Math.pow(.9965, dt); if (S.auto) reelBoost = Math.max(reelBoost, .55);
      if (!FB && fbLeft && prog > fbAt) { fbLeft--; fbAt = prog + R(.22, .3); FB = { side: Math.random() < .5 ? -1 : 1, t0: now, ms: Math.max(750, 1300 - o.tier * 90), hit: 0 }; setBtn('hook', FB.side < 0 ? '< PULL LEFT!' : 'PULL RIGHT! >', 'TAP THAT SIDE OF THE SEA'); K.snd('hit', .6, 1.3); K.buzz([30, 20, 30]); K.shake(5); if (S.auto) { var fa = FB; K.wait(fa.ms * R(.35, .7)).then(function () { if (FB === fa && Math.random() < .7) fightTap(fa.side); }); } }
      if (FB) { var fp = (now - FB.t0) / FB.ms, tx = HX + FB.side * 170; hook.x += (tx - hook.x) * Math.min(1, dt / 90); A.x = hook.x; A.y = hook.y; A.rot = r1 + FB.side * .5 + Math.sin(now / 40) * .2; rod.load = 1.5 + .2 * Math.sin(now / 25);
        if (FB.hit || fp >= 1) { var won = FB.hit === FB.side; FB = null; setBtn('hook', 'REEL!', S.auto ? 'PULLING IT UP' : 'TAP FAST TO REEL FASTER');
          if (won) { prog = Math.min(.97, prog + .16); S.pearls++; pearlHud(true); S.yanks = (S.yanks || 0) + 1; K.freeze(60); K.shake(7); K.snd('perfect', .7, 1.1); K.flash('#FFFFFF', .2, 160); K.pop('YANK!  +1 PEARL', { x: HX, y: sy(hook.y) - 110, color: '#7CF29A', size: 50, stroke: '#06381A' }); reelBoost = 1.4; }
          else { prog = Math.max(0, prog - .2); K.snd('letgo', .7); K.shake(4); K.pop('IT DRAGS YOU DOWN!', { x: HX, y: sy(hook.y) - 110, color: '#FF3C6E', size: 40, stroke: '#3A0612' }); } }
        return; }
      var run = !thing && o.L >= 2 && prog < .86 && Math.sin(now / (520 - o.L * 30)) > .72, sp2 = base * (1 + reelBoost * 1.5) * (run ? -.55 : 1); prog = Math.max(0, prog + sp2 * dt);
      var e = Math.min(1, prog); hook.y = lerp(hy0, 8, e * (2 - e) * .5 + e * .5); hook.x = HX + Math.sin(now / (70 + 8 * Math.max(0, 6 - o.L))) * fight * (1 - e * .7) * (run ? 1.5 : 1); A.x = hook.x; A.y = hook.y;
      if (!thing) A.rot = r1 + Math.sin(now / 55) * (run ? .5 : .28); rod.load = 1 + .12 * Math.sin(now / 30) + reelBoost * .15 + (run ? .3 : 0); cam.ty = Math.max(0, hook.y - 150); K.loop('reel', .5, 1 + e * .6 + reelBoost * .5);
      var zc = zoneAt(hook.y); if (zc !== zUp) { zUp = zc; gauge(zc, true); }
      if (e >= 1) { K.offTick(tkk); done(); } }); });
    var Lb = Math.max(0, o.L); crown = { t: K.t, x: HX, k: 1.4 + Lb * .25 }; splash(26 + Lb * 4, 1); K.snd('splash', .9); K.snd('hit', .5, .7); K.shake(6 + Lb * 1.5); K.flash('#FFFFFF', .22 + Lb * .04, 260); punch(1.08 + Lb * .012, 560); if (Lb >= 2) K.slow(.35, 240);
    for (var dq = 0; dq < 44 + Lb * 8; dq++) drops.push({ x: HX + R(-420, 420), y: R(-260, -20), vy: R(520, 980), t0: K.t + R(120, 620), len: Math.random() < .3 ? 16 : 8 });
    hook.x = HX;
    K.offTick(streaks); K.loop('reel', 0);
    await reveal(o, qual);
  }
  // ---------- PEARL BUBBLES (owner, entry 50). They come up from under the hook and rise past it, each with a ring of dots that runs out: tap it before it is gone.
  // Blue = a pearl (the bubble currency, spent on bubble upgrades). Gold = pearls and LUCK x2 for this catch. Rainbow = a jackpot. All of a cast's bubbles = CLEAN SWEEP.
  var lb = null, pbs = [], PBC = {}, pbRun = { n: 0, spawned: 0, hit: 0, luck: 1 };
  function pbSpawn(kind, counted) { var k = kind >= 0 ? kind : Math.random() < KNOB.pb.jack ? 2 : Math.random() < KNOB.pb.gold * (ROD().bubble || 1) + .06 * S.pbGold + (BX.gold || 0) ? 1 : 0, side = pbs.length ? -pbs[pbs.length - 1].side : (Math.random() < .5 ? -1 : 1);
    var b = { k: k, side: side, dx: side * R(130, 250), t0: K.t, ms: KNOB.pb.ms * (S.bubbles < 2 ? 1.5 : 1) * (1 + .2 * S.pbSlow) * (k === 2 ? .75 : 1), p: R(0, 6), x: HX, y: hook.y + 230, counted: counted, run: pbRun }; pbs.push(b); K.snd('ding', .35, k ? 1.7 : 2.1);
    if (S.auto && Math.random() < KNOB.pb.net * S.pbNet) K.wait(b.ms * R(.3, .7)).then(function () { pbPop(b); });      // PEARL NET: Auto pops some of them itself
    return b; }
  function pbPos(b) { var bp = (K.t - b.t0) / b.ms; b.y = hook.y + lerp(230, -200, bp); b.x = HX + b.dx + Math.sin(bp * 9 + b.p) * 22; return bp; }
  function pbDraw(x, t) { for (var i = pbs.length - 1; i >= 0; i--) { var b = pbs[i], bp = pbPos(b); if (bp >= 1) { pbs.splice(i, 1); K.snd('ui_tap', .25, .6); continue; }
      var by = Math.max(100, Math.min(540, sy(b.y))), bs = 27 * PX, bx = b.x, left = 1 - bp, n = 16, on = Math.ceil(left * n), d, col = b.k === 1 ? '#FFD24A' : b.k === 2 ? ['#FF4A6A', '#FFB428', '#FFF26A', '#5AF08A', '#5AC8FF', '#B46BFF'][Math.floor(t / 90) % 6] : '#9FE6FF';
      if (b.k) glow(x, bx, by, 190 + 30 * Math.sin(t / 90), col, .75); else glow(x, bx, by, 120, '#9FE6FF', .35);
      var pop = bp < .08 ? bp / .08 : 1, sz = Math.round(bs * pop / SNAP) * SNAP; x.drawImage(pbSprite(b.k), Math.round((bx - sz / 2) / SNAP) * SNAP, Math.round((by - sz / 2) / SNAP) * SNAP, sz, sz);
      for (d = 0; d < n; d++) { if (d >= on) continue; var an = d / n * Math.PI * 2 - Math.PI / 2, dx = q4(bx + Math.cos(an) * 68) - 4, dy = q4(by + Math.sin(an) * 68) - 4; x.fillStyle = '#060B1C'; x.fillRect(dx - 2, dy - 2, 12, 12); x.fillStyle = left < .3 && Math.floor(t / 70) % 2 ? '#FF3C6E' : col; x.fillRect(dx, dy, 8, 8); }
      b.sx = bx; b.sy = by; } }
  function pbLabels(x, t) { if (S.bubbles >= 3 || S.casts > 3) return; pbs.slice(0, 1).forEach(function (b) { if (b.sy === undefined) return; var ly = b.sy - 92 - Math.abs(Math.sin(t / 150)) * 8, tx = b.k ? 'TAP! x2 LUCK' : 'TAP! A PEARL'; x.font = "40px 'Jersey 25', 'Luckiest Guy'"; x.textAlign = 'center'; x.lineJoin = 'round'; x.strokeStyle = b.k ? '#3A2203' : '#0B2A4A'; x.lineWidth = 9; x.strokeText(tx, b.sx, ly); x.fillStyle = b.k ? '#FFE27A' : '#EAF8FF'; x.fillText(tx, b.sx, ly); }); }
  function pbPop(b) { var i = pbs.indexOf(b); if (i < 0) return; pbs.splice(i, 1); var bx = b.sx || b.x, by = b.sy || sy(b.y), run = b.run, n = ++run.hit, gain = Math.max(1, Math.round(((b.k === 2 ? KNOB.pb.jackPearls : b.k === 1 ? 2 : 1) + S.pbFat) * (BX.pearlMult || 1))), col = b.k === 1 ? '#FFD24A' : b.k === 2 ? '#FF7AD9' : '#9FE6FF';
    S.pearls += gain; S.bubbles++; pearlHud(true); qe('bubble', { k: b.k }); K.snd('pop', .8, .85 + n * .13); K.buzz(20); RING(bx, by, col, 220, 380, 'add', .9); K.burst({ x: bx, y: by, n: 14 + b.k * 10, color: col, speed: [200, 600], life: [300, 700], size: [10, 26] });
    K.pop('+' + gain + ' PEARL' + (gain > 1 ? 'S' : ''), { x: bx, y: by - 50, color: '#EAF8FF', size: 34, stroke: '#0B2A4A' });
    if (b.k && run === pbRun && (S.state === 'fly' || S.state === 'dive')) { run.luck++; S.luckNow = run.luck; K.freeze(50); K.snd('luck_on', .7, 1.3); K.pop((b.k === 2 ? 'JACKPOT BUBBLE!  ' : '') + 'LUCK x' + run.luck, { x: bx, y: by - 100, color: col, size: 46, stroke: '#3A2203' }); if (S.state === 'fly') setBtn('off', 'LUCK x' + run.luck, run.luck + ' WILL COME · THE BEST ONE BITES'); }
    if (b.counted && run.n >= 3 && run.hit >= run.n) { S.pearls += run.n; pearlHud(true); qe('sweep'); K.snd('perfect', .6, 1.25); K.flash('#9FE6FF', .18, 260); K.pop('CLEAN SWEEP!  +' + run.n + ' PEARLS', { x: HX, y: 214, color: '#9FE6FF', size: 46, stroke: '#0B2A4A', ms: 1200 }); } }
  function secEnv() { return { sy: sy, ZY: ZY, W: W, H: H, glow: glow, hookX: hook.x, hookY: sy(hook.y), found: S.secrets, now: K.t }; }
  function secretTap(ev) { if (!window.SECRETS || S.panelOpen) return false; var r = $('world').getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W, py = (ev.clientY - r.top) / r.height * H, z = SECRETS.tap(px, py, secEnv()); if (z < 0 || z === undefined || S.secrets[z]) return false;
    S.secrets[z] = K.t; var pr = 5 + z * 3, nm = ''; (SECRETS.list || []).forEach(function (q) { if (q.z === z) nm = q.name; }); S.pearls += pr; pearlHud(true); qe('secret', { z: z }); K.freeze(70); K.snd('unlock', .8); K.snd('fanfare', .5, 1.3); K.flash('#FFE27A', .25, 300); RING(px, py, '#FFE27A', 320, 620, 'add', 1);
    K.pop('SECRET FOUND!', { x: HX, y: 214, color: '#FFE27A', size: 54, stroke: '#3A1A02', ms: 1600 }); K.pop((nm ? nm + '  ·  ' : '') + '+' + pr + ' PEARLS  ·  ' + Object.keys(S.secrets).length + ' OF 10', { x: HX, y: 274, color: '#FFFFFF', size: 30, stroke: '#3A1A02', ms: 1600 }); return true; }
  function bubbleTap(ev) { if (!pbs.length) return false; var r = $('world').getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W, py = (ev.clientY - r.top) / r.height * H, best = null, bd = 96; pbs.forEach(function (b) { var d = Math.hypot(px - (b.sx || b.x), py - (b.sy || sy(b.y))); if (d < bd) { bd = d; best = b; } }); if (best) { pbPop(best); return true; } return false; }
  function pbSprite(k) {
    if (PBC[k]) return PBC[k]; var n = 27, c = document.createElement('canvas'), x, X, Y, G = [[0, 2], [2, 2], [1, 3], [0, 4], [2, 4], [4, 0], [5, 0], [6, 1], [5, 2], [4, 3], [4, 4], [5, 4], [6, 4]]; c.width = c.height = n; x = c.getContext('2d');
    var RIM = ['#0B3A6A', '#7A4A08', '#3A0A5A'][k], BODY = ['#8FE3FF', '#FFD24A', null][k], FILL = ['rgba(150,225,255,.30)', 'rgba(255,226,122,.36)', 'rgba(255,255,255,.26)'][k], HUE = ['#FF4A6A', '#FFB428', '#FFF26A', '#5AF08A', '#5AC8FF', '#B46BFF'];
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var d = Math.hypot(X - 13, Y - 13); if (d > 13.4) continue; x.fillStyle = d > 12.2 ? RIM : d > 10.2 ? (BODY || HUE[Math.floor(((Math.atan2(Y - 13, X - 13) / 6.2832 + 1) % 1) * 6)]) : FILL; x.fillRect(X, Y, 1, 1); if (d <= 10.2 && d > 8.2 && X < 11 && Y < 11) { x.fillStyle = '#FFFFFF'; x.fillRect(X, Y, 1, 1); } }
    if (k === 1) { x.fillStyle = '#3A2203'; G.forEach(function (p) { x.fillRect(7 + p[0] * 2, 10 + p[1] * 2, 2, 2); }); x.fillStyle = '#FFFFFF'; G.forEach(function (p) { x.fillRect(6 + p[0] * 2, 9 + p[1] * 2, 2, 2); }); }       // "x2", two art pixels thick
    else if (k === 0) { for (Y = -4; Y <= 4; Y++) for (X = -4; X <= 4; X++) { var pd = Math.hypot(X, Y); if (pd > 4.3) continue; x.fillStyle = pd > 3.3 ? '#2A5A86' : X + Y > 2 ? '#B9D8EA' : '#FFFFFF'; x.fillRect(13 + X, 15 + Y, 1, 1); } x.fillStyle = '#FFFFFF'; x.fillRect(11, 13, 2, 1); }      // a pearl inside
    else { x.fillStyle = '#3A0A5A'; x.fillRect(11, 8, 5, 13); x.fillRect(7, 12, 13, 5); x.fillStyle = '#FFFFFF'; x.fillRect(12, 9, 3, 11); x.fillRect(8, 13, 11, 3); x.fillRect(10, 11, 7, 7); }       // a star
    return (PBC[k] = c);
  }
  function biteWin() { return KNOB.bite * (S.casts <= 3 ? 2 : 1.15) * (BX.window || 1); }
  var GRADE = [['HOOKED', '#FFFFFF'], ['GOOD', '#4BE07A'], ['GREAT', '#4FB8FF'], ['EPIC', '#C77BFF'], ['PERFECT', '#FFD24A'], ['MYTHICAL', '#FF3C6E']];      // owner (entry 50): the last, smallest wedge is the BEST one (it looked like the best one anyway). After it the fish is gone, so going for it is a risk.
  //      // owner (entry 44): the hook has grades, like a colour wheel closing; PERFECT is a thin gold band
  var DIAL = {};
  function dial(act) { if (DIAL[act]) return DIAL[act]; var c = document.createElement('canvas'), n = 64, g = c.getContext('2d'), X, Y, G = KNOB.grade, col; c.width = c.height = n;
    var COL = ['#56607A', GRADE[1][1], GRADE[2][1], GRADE[3][1], GRADE[4][1], '#FF3C6E'], lit = function (h) { var r = parseInt(h.slice(1, 3), 16), gg = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16); return 'rgb(' + Math.round(lerp(r, 255, .45)) + ',' + Math.round(lerp(gg, 255, .45)) + ',' + Math.round(lerp(b, 255, .45)) + ')'; };
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var dx = X - 31.5, dy = Y - 31.5, d = Math.hypot(dx, dy); if (d > 29.2 || d < 19.8) continue; var q = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1, w = q > G[4] ? 5 : q >= G[3] ? 4 : q >= G[2] ? 3 : q >= G[1] ? 2 : q >= G[0] ? 1 : 0, edge = d > 28 || d < 21, sep = false, k;
      for (k = 0; k < 5; k++) if (Math.abs(q - G[k]) * d * 6.283 < .7) sep = true; if (q * d * 6.283 < .7 || (1 - q) * d * 6.283 < .7) sep = true;
      col = edge || sep ? '#060B1C' : w === act ? (d > 26.5 ? '#FFFFFF' : lit(COL[w])) : d < 22.6 ? COL[w] : COL[w]; if (!edge && !sep && w !== act && d < 22.4) col = 'rgba(6,11,28,.0)' === '' ? col : COL[w];
      g.fillStyle = col; g.fillRect(X, Y, 1, 1); if (!edge && !sep && w !== act && (X + Y) % 2 && d < 23) { g.fillStyle = 'rgba(6,11,28,.35)'; g.fillRect(X, Y, 1, 1); } } return (DIAL[act] = c); }
  var WHEEL = {};
  function wheel(act, RB) { if (WHEEL[act]) return WHEEL[act]; var c = document.createElement('canvas'), n = 58, g = c.getContext('2d'), X, Y, b; c.width = c.height = n;      // the colour wheel, one picture per lit band: solid pixel bands, dark lines between, the band the ring is in burns bright
    var mix = function (h, k) { var r = parseInt(h.slice(1, 3), 16), gg = parseInt(h.slice(3, 5), 16), bb = parseInt(h.slice(5, 7), 16); return 'rgb(' + Math.round(lerp(r, 10, k)) + ',' + Math.round(lerp(gg, 16, k)) + ',' + Math.round(lerp(bb, 40, k)) + ')'; };
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var d = Math.hypot(X - 28.5, Y - 28.5) * 4; if (d > RB[1] + 4 || d < RB[5] - 4) continue; var col = '#060B1C';
      for (b = 1; b < 5; b++) if (d < RB[b] - 2 && d >= RB[b + 1] + 2) { col = b === act ? (d > RB[b] - 7 ? '#FFFFFF' : GRADE[b][1]) : mix(GRADE[b][1], (X + Y) % 2 ? .28 : .36); }
      g.fillStyle = col; g.fillRect(X, Y, 1, 1); } return (WHEEL[act] = c); }
  function gradeAt(p) { var g = KNOB.grade; return p > 1 ? 0 : p >= g[4] ? 5 : p >= g[3] ? 4 : p >= g[2] ? 3 : p >= g[1] ? 2 : p >= g[0] ? 1 : 0; }
  function hookTap(auto) {
    if (S.state !== 'bite' || !biteDone) return; var p = (K.t - biteAt) / biteWin(), ok = biteDone; biteDone = null;
    S.grade = gradeAt(p); ok(S.grade >= 3 ? 2 : 1);
  }
  async function reveal(o, qual) {
    var L = o.L, sp = o.sp, fish = o.kind === 'fish', col = o.v ? VAR[o.v].c : o.col, big = Math.max(0, L), id = vid(o.v), top = id === 'rainbow' || id === 'starlit' || id === 'bloodmoon' || id === 'festive';
    // THE LADDER (art 4, exit gate): Common to Legendary shared one staging. Now each step ADDS one named thing. stg 0 Common: a quick flip into the bag, no light. 1 Uncommon: a burst of pixels and a small glow.
    // 2 Rare: the camera pushes in. 3 Epic: the sky dims and rays stand behind it. 4 Legendary: a freeze frame, then gold rains. 5, 6 Mythical and Secret: as before (bars, the white flash, the slow motion, the server banner).
    var stg = fish ? Math.max(o.tier, o.v >= 2 ? 3 : o.v ? 2 : 0) : L;
    mark('reveal'); S.state = 'show'; A = null; flo.on = false; cam.ty = -170; rod.load = 0; if ($('wx')) $('wx').style.opacity = 0;
    K.snd('splash', .8); splash(18 + big * 7, big * .5); K.shake(4 + big * 2.5); bubbles(10, HX, 30, 50);
    setBtn('off', o.kind === 'junk' ? 'JUNK...' : (o.v ? VAR[o.v].n : o.tag) + '!', '');
    K.burst({ layer: 'top', sprite: 'streak', color: '#DFF8FF', x: HX, y: sy(0) + 170, rx: 30, n: 12 + big * 3, speed: [520, 1050 + big * 90], angle: -90, spread: 36, g: 2100, drag: .4, life: [520, 900], size: [50, 110], grow: .6, a: .85, align: true });
    var drip = K.onTick(function () { if (T && Math.random() < .6) K.burst({ layer: 'top', sprite: 'puff', color: '#CFF4FF', x: T.x + R(-70, 70), y: T.y + R(-10, 60), n: 1, speed: [10, 70], angle: 90, spread: 60, g: 1500, drag: .3, life: [350, 650], size: [5, 12], grow: .6, a: .9 }); }); K.wait(1000).then(function () { K.offTick(drip); });
    if (stg === 3) K.slow(.5, 380); if (stg >= 2) pushIn(Math.min(1.16, 1.04 + stg * .03), 420);
    if (L >= 5 || top) { K.flash('#FFFFFF', .7, 420); K.bars(true); K.slow(.3, 800); } if (stg >= 3 || top) K.dim(L >= 5 ? .55 : .45, 260);
    // the money and the streak
    var beli = 0, was = S.log[sp.id], rec = false;
    if (o.kind === 'junk') { if (qual !== 2) S.streak = Math.max(0, S.streak - KNOB.boot); }
    else { S.streak++; if (o.base) beli = o.base * Math.pow(KNOB.perBoss, S.B) * (1 + .1 * S.hookLv) * (o.v ? VAR[o.v].mult : 1) * (o.giant ? 2 : 1) * (o.wf || 1) * (1 + KNOB.diveBeli * (o.dive || 0)) * (ROD().pay || 1) * streakMult() * (1 + KNOB.fireBeli[fireLv()]) * (o.twin ? 2 : 1) * (BX.beli || 1) * (1 + KNOB.gradeBeli[S.grade || 0] + (qual === 2 ? KNOB.chain * Math.min((S.pchain || 1) - 1, KNOB.chainCap) : 0)); }
    if (id === 'molten') S.streak += KNOB.moltenStreak; if (id === 'ghost') S.guide = o.zone;
    var lg = S.log[sp.id] = S.log[sp.id] || { n: 0, best: 0, v: [0, 0, 0, 0] }; lg.n++; if (o.twin) lg.n++; lg.v[o.v] = 1; qe('catch', { id: sp.id, tier: fish ? o.tier : -1, zone: o.zone || 0, v: o.v || 0, kind: o.kind, kg: o.kg || 0, first: !was }); if (fish && o.kg > lg.best) { rec = !!was; lg.best = o.kg; }
    // the catch flies up against the sun
    T = { twin: o.twin, fr: o.frT, x: HX, y: sy(0) + 250, rot: .9, s: .5, a: 1, ph: 0, sp: 2.6, v: o.v, ice: id === 'frozen' ? 3 : 0, iceC: [] };
    var ty = 266;
    RV = stg >= 1 ? { col: id === 'rainbow' ? '#FF7AD9' : col, y: ty, k: 0, a: 1, halo: stg >= 2 ? 384 + Math.min(2, stg - 2) * 128 : 256, rays: stg >= 3 || top, big: top ? 5 : stg } : null;
    K.tw(560, function (e) { var up = Math.min(1, e / .7), dn = Math.max(0, (e - .7) / .3); T.y = lerp(lerp(sy(0) + 60, ty - 96, 1 - (1 - up) * (1 - up)), ty, dn * dn); T.rot = (1 - up) * (1 - up) * (fish ? 6.9 : 2.2); T.s = lerp(.45, 1.16, up) - .16 * dn; if (e >= 1 && !T.land) { T.land = 1; K.shake(3 + big); punch(1.03, 260); if (stg >= 1) { pburst(HX, ty, 18 + stg * 8, [col, '#FFFFFF', col], 330 + stg * 70); RING(HX, ty, col, 200 + stg * 90, 420); } if (stg === 4) { K.flash('#FFFFFF', .4, 300); K.freeze(360); prain(90, ['#FFD24A', '#FFF0A8', '#FFB428'], 1500); } } if (RV) RV.k = Math.round(e * 6) / 6; }, E.lin);
    await K.wait(300);
    if (id === 'frozen') {                           // FROZEN: it comes up in a block of ice, and the player breaks it (three taps; Auto and slow hands get help)
      S.state = 'ice'; setBtn('hook', 'BREAK IT!', 'TAP THE ICE 3 TIMES'); T.sp = 0; var iceBy = 0;
      for (var hit = 0; hit < 3; hit++) {
        if (await Promise.race([new Promise(function (ok) { iceTap = function () { ok(1); }; }), K.wait(S.auto ? 380 : 2600).then(function () { return 0; })])) iceBy++; iceTap = null; K.snd('ice', .7, 1 + .12 * (3 - T.ice));
        T.ice--; K.snd('hit', .6, 1 + hit * .15); K.buzz(20); K.shake(4 + hit * 3); K.freeze(40);
        K.burst({ layer: 'top', sprite: 'shard', color: '#DFF8FF', x: HX + R(-80, 80), y: ty + R(-50, 50), n: 8 + hit * 8, speed: [200, 640], g: 1500, life: [400, 800], size: [10, 26], spin: 600, grow: 1 });
        K.tw(160, function (e) { T.s = lerp(1.14, 1, e); }, E.out);
      }
      K.flash('#DFF8FF', .5, 260); K.snd('unlock', .7); RING(HX, ty, '#9FE8FF', 520, 520, 'add', .9); T.sp = 2.6; S.state = 'show'; o.iceSelf = iceBy < 2; S.iceBy = iceBy; setBtn('off', 'FROZEN!', ''); await K.wait(140);      /* player 8: it said YOU BROKE THE ICE when it broke by itself */
    }
    if (id === 'charged') {                          // CHARGED: the bolt jumps to the fish swimming nearby, and they are caught too
      var near = amb.filter(function (f) { var yy = sy(f.y); return !f.far && f.x > 60 && f.x < 1220 && yy > sy(0) + 30 && yy < H - 80; }).sort(function (a, b) { return Math.hypot(a.x - HX, sy(a.y) - ty) - Math.hypot(b.x - HX, sy(b.y) - ty); }).slice(0, KNOB.chainMax), chain = 0;
      near.forEach(function (f, k) { var fx = f.x, fy = sy(f.y); zaps.push({ x0: HX, y0: ty, x1: fx, y1: fy, t0: K.t + k * 130 }); chain += TIER[f.sp.tier].beli * Math.pow(KNOB.perBoss, S.B) * .5;
        K.wait(k * 130 + 120).then(function () { K.snd('hit', .4, 1.6 + k * .2); RING(fx, fy, '#FFF26A', 160, 360, 'add', .9); K.burst({ x: fx, y: fy, n: 12, color: '#FFF26A', speed: [160, 520], life: [300, 600], size: [10, 24] }); K.pop('+' + K.fmt(TIER[f.sp.tier].beli * Math.pow(KNOB.perBoss, S.B) * .5), { x: fx, y: fy - 40, size: 30, color: '#FFF26A', rise: 30, ms: 800 }); f.x = f.dir > 0 ? -500 - k * 200 : 1800 + k * 200; }); });
      beli += chain; o.chain = near.length; K.snd('zap', .6);
    }
    K.snd(fish ? TIER[o.tier].snd : o.kind === 'junk' ? 'letgo' : o.kind === 'crate' ? 'reveal_rare' : o.kind === 'chest' ? 'reveal_legend' : 'reveal_mythic', .8);
    if (L >= 4) K.snd('fanfare', .5, 1, .25); if (top || L >= 6) K.snd('glory', .7, 1, .1);
    var tag = $('tag'); tag.textContent = (o.v ? VAR[o.v].n + ' ' : '') + o.tag; tag.style.color = col; tag.style.borderColor = col; tag.style.top = '146px'; K.tw(200, function (e) { tag.style.opacity = e; tag.style.transform = 'translate(-50%,-50%) scale(' + lerp(1.6, 1, e) + ')'; }, E.back);
    var size = stg <= 0 ? 40 : Math.min(92, 46 + big * 7 + (o.v ? 8 : 0)), name = K.slam(sp.name.toUpperCase(), { x: HX, y: 392, size: sp.name.length > 16 ? Math.min(size, 62) : size, color: o.v ? VAR[o.v].c : '#FFFFFF', stroke: '#0A1024', glow: L >= 3 || o.v ? col : null, stagger: stg <= 0 ? 4 : 26, from: stg <= 0 ? 1.6 : 3.4, hit: function (i) { if (i % 3 === 0) K.snd('ui_tap', .3, 1 + i * .02); } });
    if (o.v) K.burst({ x: HX, y: ty, n: 30 + Math.min(o.v, 3) * 14, color: top ? '#FFFFFF' : VAR[o.v].c, speed: [200, 760], life: [500, 1100], size: [12, 34] });
    if (o.kind === 'crate') { K.wait(420).then(function () { K.burst({ layer: 'top', sprite: 'shard', color: '#B8834A', x: HX, y: ty, n: 22, speed: [200, 620], g: 1300, life: [500, 900], size: [14, 30], spin: 500, grow: 1 }); K.snd('hit', .5); T.a = 0; }); }
    await name.done;
    if (o.kind === 'chest') {                        // owner (entry 53): chests open by tapping; after 5 s it opens itself so nobody is stuck; Auto opens it fast
      await new Promise(function (ok) { var need = S.auto ? 0 : KNOB.chestTaps, nT = 0, fin = false, open = function () { if (fin) return; fin = true; chestTap = null; T.fr = PIX.frames(C.by.chest_open, 'col', o.frT.u, 1.5, 0, o.frT.kpx); K.snd('unlock', .7); K.snd('coins', .5); if (window.BAIT && Math.random() < .3) { S.bait.grub = (S.bait.grub || 0) + 1; K.wait(500).then(function () { K.pop('IN THE CHEST: A GOLDEN GRUB!', { x: HX, y: 470, color: '#FFE27A', size: 34, stroke: '#3A1A02', ms: 1500 }); baitHud(); }); } K.flash('#FFE27A', .3, 260); K.burst({ x: HX, y: ty - 30, n: 46, color: '#FFD76A', speed: [200, 760], angle: -90, spread: 120, life: [500, 1000], size: [12, 30] }); K.shake(7); K.wait(280).then(ok); };
        if (!need) { K.wait(300).then(open); return; }
        setBtn('hook', 'TAP!', 'CRACK THE CHEST OPEN'); K.wait(KNOB.chestWait).then(open);
        chestTap = function () { nT++; K.snd('hit', .5, .8 + nT * .16); K.buzz(15); K.shake(2 + nT); K.burst({ layer: 'top', sprite: 'shard', color: '#B8834A', x: HX + R(-60, 60), y: ty + R(-20, 30), n: 5, speed: [160, 420], g: 1300, life: [300, 600], size: [10, 20], spin: 500 }); K.pop(nT >= need ? 'OPEN!' : ['CRACK!', 'CREAK!', 'ALMOST!'][Math.min(2, nT - 1)], { x: HX + (nT % 2 ? -1 : 1) * R(200, 260), y: ty + R(-40, 40), color: '#FFE27A', size: 30 + nT * 6, stroke: '#3A1A02', ms: 500 }); var x0 = T.x; K.tw(170, function (e) { T.x = HX + Math.sin(e * 22) * (6 + nT * 3) * (1 - e); T.rot = Math.sin(e * 18) * .08 * (1 - e); }); if (nT >= need) open(); }; }); }
    var sub = $('sub'), bits = [];
    if (fish) bits.push((o.kg >= 100 ? Math.round(o.kg) : o.kg.toFixed(1)) + ' KG' + (o.wf >= 1.25 ? '<b style="background:#C8921A">HEAVY x' + o.wf.toFixed(1) + '</b>' : '') + (o.giant ? '<b style="background:#C8921A">KING-SIZE x2</b>' : '') + (!was ? '<b>NEW</b>' : rec ? '<b style="background:#18A84C">RECORD</b>' : ''));
    if (o.kind === 'junk') bits.push(qual === 2 ? 'PERFECT HOOK: STREAK SAFE' : 'THROWN BACK · STREAK -' + KNOB.boot);
    if (o.twin) bits.push('<b style="background:#18A84C">DOUBLE HOOK x2</b>');
    if (o.dive) bits.push('<b style="background:#18A84C">DIVE x' + o.dive + ' · RARITY +' + o.dive + '</b>');
    if (o.roll) bits.push('+1 ' + o.roll);
    if (o.lucky > 1 && o.kind !== 'junk') bits.push('<b style="background:#FFD24A;color:#0A1024">LUCK x' + o.lucky + '</b>');
    if (o.v > 3 && VAR[o.v].perk) bits.push('<b style="background:' + col + ';color:#0A1024">' + (id === 'charged' ? 'CHAIN x' + o.chain : id === 'ghost' ? 'NEXT CAST: ' + ZONE[o.zone].n + ' OR DEEPER' : id === 'frozen' && o.iceSelf ? 'THE ICE CRACKED' : VAR[o.v].perk) + '</b>');
    sub.innerHTML = bits.join(' · '); sub.style.top = (392 + size * .5 + 22) + 'px'; K.tw(200, function (e) { sub.style.opacity = e; });
    S.earned = (S.earned || 0) + beli;      /* what was caught, sold or not: Auto's trial is judged by this */
    var toBag = KNOB.bag && fish && beli > 0;      // owner (entry 53): caught fish go into the BAG; Beli comes when you SELL (the cat eats them). Chests still pay at once.
    if (beli) K.pop((toBag ? 'WORTH ' : '+') + K.fmt(beli) + ' BELI' + (o.v ? '  x' + VAR[o.v].mult : ''), { free: 1, x: HX, y: 540, size: 38 + big * 3, color: '#FFE27A', rise: 12, ms: 1000 + big * 150 });
    if (L >= 5 || top) banner('<span style="color:' + col + '">ApplePicker</span> hauled up ' + (o.v ? 'a ' + VAR[o.v].n + ' ' : 'a ') + sp.name + '! The whole server sees this.', col);
    hud(); kick($('streak'));
    await waitOrTap((stg <= 0 ? (was ? 160 : 520) : was && stg === 1 ? 460 : 760 + big * 240) + (o.v ? 500 : 0));      // do not celebrate a sardine like a legend; and a tap moves on
    // everything goes where it is counted
    K.bars(false); K.dim(0, 300); name.out(220); K.tw(200, function (e) { tag.style.opacity = 1 - e; sub.style.opacity = 1 - e; });
    if (RV) { var rv0 = RV; K.tw(260, function (e) { rv0.a = 1 - Math.round(e * 4) / 4; }).then(function () { if (RV === rv0) RV = null; }); } if (zoomB !== 1) pushIn(1, 260);
    if (toBag) { for (var bi = 0; bi < (o.twin ? 2 : 1); bi++) S.bag.push({ uid: ++S.uid, id: sp.id, v: o.v, kg: o.kg, beli: beli / (o.twin ? 2 : 1), lock: false, t: Date.now() }); bagFly(sp, ty); if (S.panelOpen && window.INVENTORY && INVENTORY.refresh && openMod === INVENTORY) INVENTORY.refresh(); }
    else if (beli) { var n = Math.min(40, 8 + big * 5 + Math.min(o.v, 3) * 6), each = beli / n; K.fly({ frames: coins, from: [HX, ty], to: home($('beliI')), n: n, size: 40, onHit: function (i) { beliC.add(each); S.wallet += each; if (i % 2 === 0) K.snd('coins', .22, R(.9, 1.2)); } }); }
    if (o.roll) K.fly({ img: K.img.dice, from: [HX, ty], to: home($('navR')), n: 1, size: 70, spread: 60, onHit: function () { S.rolls++; var b = $('navRn'); b.textContent = S.rolls; K.snd('ding', .6); K.tw(320, function (e) { b.style.transform = 'scale(' + lerp(1.8, 1, e) + ')'; }, E.out); kick($('navR'), .12); } });
    var tx0 = T.x, ty0 = T.y, s0 = T.s, r0 = T.rot, logAt = home($(toBag ? 'bagB' : 'logB'));
    if (o.kind === 'junk') { await K.tw(520, function (e) { T.x = lerp(tx0, 330, e); T.y = lerp(ty0, sy(0) + 10, e) - Math.sin(e * Math.PI) * 120; T.rot = r0 + e * 7; T.s = lerp(s0, .6, e); }, E.lin); K.snd('plop', .6); rip.push({ x: 330, size: 80, age: 0, life: 600 }); }
    else if (T.a) { await K.tw(stg <= 0 ? 300 : 440, function (e) { T.x = lerp(tx0, logAt[0], e); T.y = lerp(ty0, logAt[1], e) - Math.sin(e * Math.PI) * 70; T.s = lerp(s0, .1, e); T.rot = lerp(r0, stg <= 0 ? TAU : 0, e); }, E.in); kick($('logB'), .22); K.snd('stash', .5); }
    T = null; cam.ty = 0; hud(); gauge(-1); S.state0 = 1; wxAfterCast(); autoAfterCast();
    await K.wait(260);
    mark('idle'); S.state = 'idle';
  }

  // ---------- the log and the rod
  var openMod = null;
  function openPanel(which) {
    if (S.panelOpen) { var st0 = S.state; if (openMod) { var old = openMod; openMod = null; try { if (old.close) old.close(); } catch (e) { } } S.panelOpen = true; S.state = st0; $('sheet').style.display = ''; } var lh0 = $('logHost'); if (lh0) { lh0.innerHTML = ''; lh0.style.display = 'none'; }      /* owner (entry 55): a second pop-up opened over the first left the first one's X dead and the page stuck. The old one is now shut properly first. */
    if (!S.panelOpen) { if (S.state === 'idle') S.state = 'panel'; else if (!S.auto) { S.wantPanel = which; K.pop('OPENS WHEN THE LINE IS IN', { x: HX, y: 560, color: '#FFE27A', size: 30, stroke: '#0A1024', ms: 900 }); return; } }      // owner (entry 50): "I cant access log or upgrades if auto mode is on". With Auto on it opens at once and the cast runs on behind it.
    S.panelOpen = true; S.wantPanel = null; document.body.classList.add('pan'); $('panel').style.display = 'block'; $('wx').style.opacity = 0; $('sheet').className = 'plate' + (which === 'auto' ? ' small' : ''); $('banner').style.opacity = 0; var g = $('grid'); g.innerHTML = '';
    var MOD = { log: window.LOGPAGE, bag: window.INVENTORY, quest: window.QUESTS, bait: window.BAIT }[which], lh = null, sprFn = function (k, mode, w, fid) { var b = C.box(k), u = w / (b.x1 - b.x0), fr = PIX.frames(k, mode, u, 1, 0, u * PX / k.px >= 3 ? 3 : 2), src = fr.f[0], cv = document.createElement('canvas'), g2 = cv.getContext('2d'); cv.width = Math.max(1, Math.round(fr.w)); cv.height = Math.max(1, Math.round(fr.h)); g2.imageSmoothingEnabled = false; g2.drawImage(src, 0, 0, cv.width, cv.height);      /* at its full size on screen: a helper that draws it 1:1 got a fish a third of the size */
          if (fid) { var fc = '#FFFFFF'; VAR.forEach(function (q) { if (q && q.id === fid) fc = q.c; }); g2.globalCompositeOperation = 'source-atop'; g2.globalAlpha = .5; g2.fillStyle = fc; g2.fillRect(0, 0, cv.width, cv.height); g2.globalAlpha = .55; g2.fillStyle = '#FFFFFF'; for (var sx2 = -cv.height; sx2 < cv.width; sx2 += Math.max(6, Math.round(cv.width / 3))) { g2.beginPath(); g2.moveTo(sx2, cv.height); g2.lineTo(sx2 + cv.height, 0); g2.lineTo(sx2 + cv.height + Math.max(1, Math.round(cv.width / 14)), 0); g2.lineTo(sx2 + Math.max(1, Math.round(cv.width / 14)), cv.height); g2.fill(); } }
          try { var id2 = g2.getImageData(0, 0, cv.width, cv.height).data, x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0, X2, Y2; for (Y2 = 0; Y2 < cv.height; Y2++) for (X2 = 0; X2 < cv.width; X2++) if (id2[(Y2 * cv.width + X2) * 4 + 3] > 8) { if (X2 < x0) x0 = X2; if (X2 > x1) x1 = X2; if (Y2 < y0) y0 = Y2; if (Y2 > y1) y1 = Y2; }
            if (x1 > x0 && y1 > y0) { var sc2 = Math.min(3, w / (x1 - x0 + 1)), tc = document.createElement('canvas'), tg; tc.width = Math.max(1, Math.round((x1 - x0 + 1) * sc2)); tc.height = Math.max(1, Math.round((y1 - y0 + 1) * sc2)); tg = tc.getContext('2d'); tg.imageSmoothingEnabled = false; tg.drawImage(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, tc.width, tc.height); cv = tc; } } catch (e) { }      /* the empty margin round the fish is cut off and the fish fills the width asked for */
          cv.style.imageRendering = 'pixelated'; return cv; }, sndFn = function (n, v, p) { K.snd(n, v || .6, p || 1); };
    if (MOD) { $('sheet').style.display = 'none'; lh = $('logHost'); if (!lh) { lh = document.createElement('div'); lh.id = 'logHost'; lh.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:720px'; $('panel').appendChild(lh); } lh.innerHTML = ''; lh.style.display = 'block'; openMod = MOD; }
    if (which === 'bag' && MOD) {
      MOD.open(lh, { wallet: function () { return S.wallet; }, bag: S.bag, kinds: C.list, TIER: TIER, ZONE: ZONE, finishes: VAR.slice(1), sprite: sprFn, fmt: K.fmt, snd: sndFn, onClose: closePanel, onLock: function (it, b) { it.lock = !!b; },
        onSell: function (items) { var tot = 0; items.forEach(function (it) { var i = S.bag.indexOf(it); if (i >= 0) { S.bag.splice(i, 1); tot += it.beli; } }); S.wallet += tot; beliC.add(tot); if (items.length) S.sold = (S.sold || 0) + items.length; hud(); qe('sell', { n: items.length, beli: tot }); } });
    } else if (which === 'quest' && MOD) { MOD.open(lh);
    } else if (which === 'bait' && MOD) {
      MOD.open(lh, { pearls: function () { return S.pearls; }, owned: S.bait, equipped: function () { return S.baitOn; }, fmt: K.fmt, snd: sndFn, onClose: closePanel, onEquip: function (id) { S.baitOn = id; hud(); },
        onBuy: function (id, n) { var b = null; BAIT.list.forEach(function (q) { if (q.id === id) b = q; }); n = n || 1; if (!b || S.pearls < b.price * n) return false; S.pearls -= b.price * n; S.bait[id] = (S.bait[id] || 0) + n; if (!S.baitOn) S.baitOn = id; hud(); return true; } });
    } else if (which === 'log' && MOD) {
      LOGPAGE.open(lh, { log: S.log, kinds: C.list, ZONE: ZONE, TIER: TIER, finishes: VAR.slice(1), reached: S.reached, claimed: S.claimed, snd: function (n) { K.snd(n, .6); }, onClose: closePanel, sprite: sprFn,
        onClaim: function (zi, fi, r) { var pr = 5 + zi * 2 + fi * 5; S.pearls += pr; S.prizes = S.prizes || []; S.prizes.push(r); if (r.type === 'luck') S.eye += r.value; hud(); } });      // placeholder payment: pearls now, and luck is real; the rest of a prize is only recorded
    } else if (which === 'log') {
      $('sheetT').textContent = 'THE LOG'; $('sheetS').textContent = 'EVERY KIND YOU HAVE CAUGHT';
      for (var t = 0; t < TIER.length; t++) {
        var h = document.createElement('div'); h.className = 'tierH'; h.style.color = TIER[t].c; var ch = chance('t' + t); h.innerHTML = TIER[t].n + ' <small>' + TIER[t].z + ' · 1 in ' + (1 / ch < 10 ? (1 / ch).toFixed(1) : Math.round(1 / ch)) + ' casts · ' + K.fmt(TIER[t].beli * Math.pow(KNOB.perBoss, S.B)) + ' Beli</small>'; g.appendChild(h);
        var row = document.createElement('div'); row.className = 'cells'; g.appendChild(row);
        kindsOf(t).forEach(function (sp) {
          var lg = S.log[sp.id], c = document.createElement('div'); c.className = 'cell'; if (lg) c.style.borderColor = TIER[sp.tier].c;
          var b = C.box(sp), u = Math.min(210 / (b.x1 - b.x0), 78 / (b.y1 - b.y0)), fr = PIX.frames(sp, lg ? 'col' : 'sil', u, 1, 0, u * PX / sp.px >= 3 ? 3 : 2), cv = document.createElement('canvas'); cv.width = fr.f[0].width; cv.height = fr.f[0].height; cv.getContext('2d').drawImage(lg ? fr.f[0] : tintC(fr.f[0], '#1C2A55'), 0, 0); cv.style.width = fr.w + 'px'; cv.style.height = fr.h + 'px'; cv.style.imageRendering = 'pixelated'; c.appendChild(cv);
          c.insertAdjacentHTML('beforeend', '<div class="ct">' + (lg ? 'x' + lg.n + (lg.best ? ' · ' + (lg.best >= 100 ? Math.round(lg.best) : lg.best.toFixed(1)) + ' kg' : '') : '') + '</div><div class="pp">' + VAR.map(function (q, v) { return v ? '<i title="' + q.n + '" style="' + (lg && lg.v[v] ? 'background:' + (v === 3 ? 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)' : q.c) + ';border-color:#fff' : '') + '"></i>' : ''; }).join('') + '</div><div class="nm" style="color:' + (lg ? '#fff' : '#5E6E98') + '">' + (lg ? sp.name : '???') + '</div>');
          row.appendChild(c);
        });
      }
      var h2 = document.createElement('div'); h2.className = 'tierH'; h2.style.color = '#A9BBDB'; h2.innerHTML = 'ALSO DOWN THERE <small>junk 1 in ' + (1 / chance('junk')).toFixed(1) + ' · Supply Crate 1 in ' + Math.round(1 / chance('crate')) + ' · Treasure Chest 1 in ' + Math.round(1 / chance('chest')) + ' · Devil Fruit 1 in ' + Math.round(1 / chance('fruit')) + '</small>'; g.appendChild(h2);
      var h3 = document.createElement('div'); h3.className = 'tierH'; h3.style.color = '#FFD24A'; h3.innerHTML = 'THE SECOND LUCK <small>any fish: GOLD 1 in 20 (x3) · DIAMOND 1 in 100 (x10) · RAINBOW 1 in 400 (x30)</small>'; g.appendChild(h3);
    } else if (which === 'sky') {
      $('sheetT').textContent = 'CHANGE THE SKY'; $('sheetS').textContent = 'FOR EVERYONE ON THE SERVER';
      Object.keys(WX).forEach(function (k) { var w = WX[k], d = document.createElement('div'); d.className = 'sky'; var sp = null; VAR.forEach(function (q) { if (q && q.id === w.boost) sp = q; });
        var c = document.createElement('canvas'); c.width = 160; c.height = 50; var cx = c.getContext('2d'); cx.imageSmoothingEnabled = false; cx.setTransform(1 / PX, 0, 0, 1 / PX, -160, 0); if (K.img.sky) { cx.drawImage(PIX.low(K.img.sky), 0, 200 - SKYH, W, SKYH); WXART.sky(cx, k, 1, 700, 200, PIX.low(K.img.sky), SKYH); WXART.front(cx, k, 1, 700, 200); }
        d.appendChild(c); d.insertAdjacentHTML('beforeend', '<div><div class="nm" style="color:' + w.c + '">' + w.n + '</div><div class="ds">LUCK x' + w.luck + ' · ' + sp.n + ' FISH (x' + sp.mult + ' BELI) · ' + KNOB.wxBuy + ' CASTS</div></div><div class="buy kbtn">R$ ' + PRICE[k] + '</div>'); g.appendChild(d);
        d.querySelector('.buy').addEventListener('pointerdown', function () { closePanel(); K.snd('unlock', .6); wxStart(k, KNOB.wxBuy, 'SUMMONED BY ' + $('who').textContent + ' FOR THE WHOLE SERVER'); }); });
      g.insertAdjacentHTML('beforeend', '<div class="note">THIS IS A MOCK-UP: NO ROBUX IS SPENT HERE, AND THE PRICES ARE A PROPOSAL. WEATHER ALSO COMES BY ITSELF NOW AND THEN, FOR FREE.</div>');
    } else if (which === 'auto') {
      $('sheetT').textContent = 'AUTO FISH'; $('sheetS').textContent = 'GAME PASS';
      var tr = S.trialDone, got = S.trialGot || 0, d2 = document.createElement('div'); d2.style.cssText = 'padding:26px 10px;text-align:center';
      d2.innerHTML = (tr ? '<div class="big" style="color:#7CF29A">AUTO CAUGHT ' + K.fmt(got) + ' BELI FOR YOU</div><div class="big" style="font-size:26px;margin-top:6px">IN ' + KNOB.trial + ' CASTS, WHILE YOU DID NOTHING.</div>' : '<div class="big">THE ROD CASTS AND HOOKS BY ITSELF.</div><div class="big" style="font-size:26px;color:#FFE27A;margin-top:6px">YOU KEEP EVERYTHING IT CATCHES.</div>') +
        '<div class="note">AUTO HITS THE PERFECT HOOK HALF THE TIME AND NEVER POPS THE GOLDEN BUBBLE: FISHING BY HAND STAYS BETTER.</div>' +
        '<div style="display:flex;gap:20px;justify-content:center;margin-top:28px">' + (tr ? '' : '<div class="sky" style="margin:0"><div class="buy kbtn gold" id="tryB" style="margin:0;min-width:330px">TRY ' + KNOB.trial + ' CASTS FREE</div></div>') + '<div class="sky" style="margin:0"><div class="buy kbtn" id="getB" style="margin:0;min-width:330px">GET IT · R$ ' + KNOB.autoPrice + '</div></div></div>' +
        '<div class="note">THIS IS A MOCK-UP: NO ROBUX IS SPENT HERE, AND THE PRICE IS A PROPOSAL.</div>'; g.appendChild(d2);
      if (!tr) $('tryB').addEventListener('pointerdown', function () { closePanel(); S.trial = KNOB.trial; S.trialW0 = (S.earned || 0); S.auto = true; autoMark(); });
      $('getB').addEventListener('pointerdown', function () { closePanel(); S.autoOwn = true; S.auto = true; K.snd('unlock', .7); K.flash('#7CF29A', .3, 400); autoMark(); });
    } else {
      $('sheetT').textContent = 'RODS'; $('sheetS').textContent = 'LUCK SENDS THE HOOK DEEPER';
      RODS.forEach(function (r, ri) { var own = S.rods[ri], use = S.rod === ri, can = own || r.rbx || S.wallet >= r.price, d = document.createElement('div'); d.className = 'sky'; if (use) d.style.filter = 'brightness(1.25)';
        d.appendChild(rodPic(r)); d.insertAdjacentHTML('beforeend', '<div><div class="nm" style="color:' + (r.prism ? '#FF7AD9' : r.c) + '">' + r.n + '</div><div class="ds">' + r.perk + '<br><span style="color:' + (r.line > S.reached ? '#7E8FB3' : ZONE[r.line].c) + '">LINE REACHES ' + (r.line > S.reached ? 'DEPTH ' + (r.line + 1) + ' OF ' + NZ + ' · ???' : ZONE[r.line].n) + '</span></div></div><div class="buy kbtn ' + (use ? 'used' : own ? 'gold' : r.rbx ? '' : can ? 'gold' : 'no') + '">' + (use ? 'IN USE' : own ? 'USE' : r.rbx ? 'R$ ' + r.rbx : K.fmt(r.price) + ' BELI') + '</div>'); g.appendChild(d);
        if (!use && can) d.querySelector('.buy').addEventListener('pointerdown', function () { var fresh = !own; if (fresh && !r.rbx) { S.wallet -= r.price; beliC.add(-r.price); } S.rods[ri] = 1; S.rod = ri; hud(); closePanel();
          if (fresh) { K.snd('unlock', .7); K.flash(r.prism ? '#FF7AD9' : r.c, .4, 500); K.shake(5); K.burst && 0; K.pop(r.n + '!', { x: 300, y: 250, size: 56, color: r.prism ? '#FF7AD9' : r.c, stroke: '#030A18', ms: 1300 }); rod.whip = 1; K.tw(700, function (e) { rod.whip = 1 - e; }, E.out); } else K.snd('ui_tap', .5); }); });
      g.insertAdjacentHTML('beforeend', '<div class="tierH" style="color:#A9BBDB;margin-top:18px">UPGRADES <small>they stay when you change rod</small></div>');
      [['eye', "FISHERMAN'S EYE", '+1 luck a level: the hook passes each depth more often', KNOB.eye], ['hookLv', 'LUCKY HOOK', '+10% Beli from every fish, a level', KNOB.hookUp]].forEach(function (u) {
        var lv = S[u[0]], max = lv >= u[3][2], price = u[3][0] * Math.pow(u[3][1], lv), can = !max && S.wallet >= price, d = document.createElement('div'); d.className = 'upg';
        d.innerHTML = '<div><div class="nm">' + u[1] + ' · LEVEL ' + lv + '</div><div class="ds">' + u[2] + '</div></div><div class="buy' + (can ? '' : ' no') + '">' + (max ? 'MAX' : K.fmt(price) + ' BELI') + '</div>'; g.appendChild(d);
        if (can) d.querySelector('.buy').addEventListener('pointerdown', function () { S.wallet -= price; beliC.add(-price); S[u[0]]++; K.snd('unlock', .6); hud(); openPanel('rod'); });
      });
      g.insertAdjacentHTML('beforeend', '<div id="pupH" class="tierH" style="color:#9FE6FF;margin-top:18px">BUBBLE UPGRADES <small>paid in pearls · you have ' + K.fmt(S.pearls) + '</small></div>');
      PUP.forEach(function (u) {
        var lv = S[u[0]], max = lv >= u[4], price = Math.round(u[3] * Math.pow(1.8, lv)), can = !max && S.pearls >= price, d = document.createElement('div'); d.className = 'upg';
        d.innerHTML = '<div><div class="nm" style="color:#9FE6FF">' + u[1] + ' · LEVEL ' + lv + '</div><div class="ds">' + u[2] + '</div></div><div class="buy pearl' + (can ? '' : ' no') + '">' + (max ? 'MAX' : price + ' PEARLS') + '</div>'; g.appendChild(d);
        if (can) d.querySelector('.buy').addEventListener('pointerdown', function () { S.pearls -= price; S[u[0]]++; K.snd('unlock', .6, 1.2); hud(); openPanel('rod'); });
      });
    }
  }
  // bubble upgrades: [state key, name, what it does, first price in pearls, top level]. Placeholder numbers, like the rest of the economy.
  var PUP = [['pbMore', 'MORE BUBBLES', '+1 bubble on every cast, a level', 6, 3], ['pbSlow', 'SLOW BUBBLES', 'bubbles stay 20% longer, a level', 4, 5], ['pbGold', 'GOLDEN FOAM', '+6% of bubbles are golden (LUCK x2), a level', 10, 5], ['pbFat', 'FAT PEARLS', '+1 pearl from every bubble, a level', 25, 3], ['pbNet', 'PEARL NET', 'Auto pops 25% of the bubbles itself, a level', 15, 4]];
  function autoMark() { var b = $('autoB'); b.classList.toggle('act', S.auto); b.classList.toggle('sell', !S.autoOwn && !S.trial); $('autoS').textContent = S.autoOwn ? (S.auto ? 'ON' : 'OFF') : S.trial ? 'FREE: ' + S.trial : S.trialDone ? 'PASS' : 'TRY IT'; }
  function autoAfterCast() { if (!S.trial) return; S.trial--; if (S.trial <= 0) { S.auto = false; S.trialDone = true; S.trialGot = Math.max(0, (S.earned || 0) - S.trialW0); autoMark(); K.wait(500).then(function () { if (S.state === 'idle') openPanel('auto'); }); } else autoMark(); }
  function closePanel() { $('panel').style.display = 'none'; if ($('logHost')) $('logHost').style.display = 'none'; S.panelOpen = false; document.body.classList.remove('pan'); if (openMod && openMod.close) { var om = openMod; openMod = null; om.close(); } $('sheet').style.display = ''; hud(); if (S.state === 'panel') S.state = 'idle'; wxChip(); }

  // ---------- start
  // the coin as pixel art: 16 pictures of one turn, 12 art pixels across (owner: "coins look off since theyre not pixelated")
  function coinFrames() { var out = [], i, X, Y; for (i = 0; i < 16; i++) { var c = document.createElement('canvas'), x, a = i / 16 * TAU, hw = Math.max(1, Math.round(Math.abs(Math.cos(a)) * 5)), side = Math.cos(a) < 0; c.width = c.height = 48; x = c.getContext('2d');
      for (Y = -5; Y <= 5; Y++) { var half = Math.max(hw > 1 ? 1 : 0, Math.round(hw * Math.sqrt(1 - Y * Y / 30.25))); for (X = -half - 1; X <= half + 1; X++) { var edge = Math.abs(X) > half, rim = Math.abs(X) === half || Math.abs(Y) === 5;
          x.fillStyle = edge ? '#5A3404' : rim ? '#C8821A' : (X < 0 && Y < -1) ? '#FFF0A8' : (hw >= 4 && Math.abs(X) <= 1 && Math.abs(Y) <= 2) ? (side ? '#E09A1E' : '#C8821A') : '#FFC83A'; x.fillRect((X + 6) * 4, (Y + 6) * 4, 4, 4); } }
      x.fillStyle = '#5A3404'; x.fillRect((6 - Math.max(1, Math.round(hw * .5))) * 4, 0, (Math.max(1, Math.round(hw * .5)) * 2 + 1) * 4, 4); x.fillRect((6 - Math.max(1, Math.round(hw * .5))) * 4, 48 - 4, (Math.max(1, Math.round(hw * .5)) * 2 + 1) * 4, 4); out.push(c); } return out; }
  var coins = [], PERF = { ms: 0, n: 0 };            // how long one picture of the sea takes to draw (my speed check)
  function devMark() { var b = $('devR').children; for (var i = 0; i < b.length; i++) b[i].classList.toggle('act', !!(S.force && b[i]._q === S.force) || (b[i]._v && S.forceV === b[i]._v)); }
  function fit() { var dv = FULL ? 0 : $('dev').offsetHeight + 14, s = Math.min(window.innerWidth / W, (window.innerHeight - dv) / H); $('frame').style.width = W * s + 'px'; $('frame').style.height = H * s + 'px'; $('stage').style.transform = 'scale(' + s + ')'; sizeCanvases(s); }
  // owner (entry 50, 'still choppy'): the picture was stretched by a broken number (1.5 on a 1080p screen in fullscreen), so some art pixels were 1 screen pixel wide and their neighbours 2,
  // and every moving thing shimmered. Now the canvases are made at the next WHOLE number (every art pixel the same size) and the browser shrinks that smoothly to the screen.
  function sizeCanvases(s) { if (!sea || /[?&]dpr=old/.test(location.search)) return; var T = s * (window.devicePixelRatio || 1), k = Math.max(1, Math.min(3, Math.ceil(T - .04))); if (k === dpr && sea.width === W * k) return; dpr = k; [sea, act].forEach(function (c) { c.width = W * k; c.height = H * k; }); ax.imageSmoothingEnabled = false; var e = $('devFps'); if (e) e.title = 'canvas x' + k; }
  function boot() {
    sea = $('sea'); act = $('act'); dpr = Math.min(/[?&]dpr=old/.test(location.search) ? 1.5 : 3, window.devicePixelRatio || 1); [sea, act].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; }); vis = sea.getContext('2d'); ax = act.getContext('2d'); ax.imageSmoothingEnabled = false;
    lo = document.createElement('canvas'); lo.width = W / PX * BUF; lo.height = H / PX * BUF; sx = lo.getContext('2d'); lv = document.createElement('canvas'); lv.width = W / PX * 2; lv.height = H / PX * 2;      /* the line layer stays at half size: hardening it is the dear step */ vc = lv.getContext('2d', { willReadFrequently: true });
    K.setup({ world: $('world'), over: $('over'), text: $('text'), flash: $('flash'), dim: $('dim'), barTop: $('barT'), barBottom: $('barB'), back: $('fxBack'), add: $('fxAdd'), top: $('fxTop') });
    var snd = {}; ['ui_tap', 'coins', 'ding', 'hit', 'unlock', 'ring_lock', 'heartbeat', 'fanfare', 'glory', 'luck_on', 'reveal_low', 'reveal_rare', 'reveal_epic', 'reveal_legend', 'reveal_mythic', 'plop', 'splash', 'reel', 'cast', 'letgo', 'stash', 'amb_sea', 'amb_deep', 'amb_rain', 'amb_night', 'amb_blood', 'amb_xmas', 'gulls', 'thunder', 'pop', 'ice', 'zap', 'perfect'].forEach(function (k) { snd[k] = 'sfx/' + k + '.webm'; }); K.sounds(snd);
    var pics = { sky: 'art/sky.jpg', dice: 'art/dice.png', glow: 'sprites/glow.png', spark: 'sprites/spark.png', rays: 'sprites/rays.png', ring: 'sprites/ring.png', puff: 'sprites/puff.png', shard: 'sprites/shard.png', streak: 'sprites/streak.png' }, i;
    for (i = 0; i < 16; i++) pics['coin' + i] = 'coin/spin_' + (i < 10 ? '0' : '') + i + '.png';
    if (window.QUESTS && QUESTS.K) { QUESTS.K.scale = function (r) { return (1 + .25 * r) * .2; }; QUESTS.K.chestPearls = 40; QUESTS.K.bait = 'tear'; QUESTS.K.baitName = "SIREN'S TEAR"; }      /* the board's own numbers were about ten times the pearls a cast gives; all placeholders */
    if (window.QUESTS && QUESTS.init) QUESTS.init({ pearls: function () { return S.pearls; }, onClose: function () { closePanel(); }, save: S.quest, ZONE: ZONE, TIER: TIER, reached: function () { return S.reached; }, fmt: K.fmt, snd: function (n, v, p) { K.snd(n, v || .6, p || 1); }, now: function () { return Date.now(); }, onChange: function () { questHud(); },
      onReward: function (r) { if (!r) return; if (r.pearls) S.pearls += r.pearls; if (r.beli) { S.wallet += r.beli; beliC.add(r.beli); } if (r.bait) S.bait[r.bait] = (S.bait[r.bait] || 0) + (r.n || 1); hud(); } });
    var rvm = /[?&]rv=(\w)/.exec(location.search); if (rvm) $('stage').classList.add('rv-' + rvm[1]);
    buildGauge(); fit(); window.addEventListener('resize', fit);
    K.load(pics).then(function () {
      coins = coinFrames(); $('beliI').src = coins[0].toDataURL(); $('bagC').src = $('beliI').src; (function () { var pc = $('pearlI'), pg = pc.getContext('2d'), X, Y; for (Y = 0; Y < 9; Y++) for (X = 0; X < 9; X++) { var pd = Math.hypot(X - 4, Y - 4); if (pd > 4.4) continue; pg.fillStyle = pd > 3.4 ? '#1A4A76' : X + Y > 10 ? '#9CC4DC' : X + Y < 6 && pd < 2.6 ? '#FFFFFF' : '#DDF2FF'; pg.fillRect(X, Y, 1, 1); } })(); $('beliI').style.imageRendering = 'pixelated';
      SCN.init(ZH, function (y) { return water(DEEP(y)); }); deepen(); populate(); beliC = K.counter($('beliN'), 0); hud(); gauge(-1); S.state = S.begun ? 'idle' : 'wait'; if (S.begun === 2) K.wait(60).then(function () { cast(); });
      K.onTick(function (dt, t) {
        cam.y += (cam.ty - cam.y) * Math.min(1, K.dtReal / 150);
        stepAmb(dt, t); var i; for (i = 0; i < NZ; i++) borderF[i] = Math.max(0, borderF[i] - dt / 700);
        for (i = rip.length - 1; i >= 0; i--) { rip[i].age += dt; if (rip[i].age >= rip[i].life) rip.splice(i, 1); }
        for (i = bub.length - 1; i >= 0; i--) { var b = bub[i]; b.life -= dt; b.y -= b.v * dt / 1000; if (b.life <= 0 || b.y < 0) bub.splice(i, 1); }
        if (A) { A.ph += dt / 1000 * A.sp; if (A.mode === 'bite') { A.rot = Math.sin(t / 70) * .16; hook.x = HX + Math.sin(t / 53) * 5; A.x = hook.x; A.y = hook.y + Math.sin(t / 41) * 4; } }
        if (T) T.ph += dt / 1000 * T.sp;
        if (S.state === 'bite' && biteDone && K.t - biteAt > biteWin()) { var ok = biteDone; biteDone = null; ok(0); }
        if (S.state === 'idle') { if (K.t < S.next) setBtn('off', 'WAIT ' + Math.ceil((S.next - K.t) / 1000), 'REELING THE LINE IN'); else { setBtn('', 'CAST', ''); if (S.state0) { S.state0 = 0; if ($('wxCard').style.opacity < .05) wxChip(); } if (S.wantPanel) openPanel(S.wantPanel); else if (S.auto && !S.panelOpen) cast(); } rod.load *= .9; }
        ambience(t); feedTick(t); gaugeTick(); cpump(); fpsTick(dt); var p0 = performance.now(); drawSea(t); drawAct(t); PERF.ms += performance.now() - p0; PERF.n++;
      });
      window.SEA_READY = true;
    });
    K.button($('cast'), function () { if (S.state === 'haul') reelTap(); else if (S.state === 'dive') { if (diveTap) diveTap(); } else if (S.state === 'bite') hookTap(); else if (S.state === 'ice') { if (iceTap) iceTap(); } else if (S.state === 'show') { if (chestTap) chestTap(); else if (skipTap) skipTap(); } else if (S.state === 'idle') cast(); }, { color: '#FFE9A8' });
    $('world').addEventListener('pointerdown', function (ev) { if (ev.target.closest('.kbtn')) return; if (bubbleTap(ev)) return; if (secretTap(ev)) return; if (S.state === 'haul') { if (FB) { var wr = $('world').getBoundingClientRect(); fightTap((ev.clientX - wr.left) / wr.width < .5 ? -1 : 1); } else reelTap(); } else if (S.state === 'bite') hookTap(); else if (S.state === 'ice' && iceTap) iceTap(); else if (S.state === 'show' && (chestTap || skipTap)) (chestTap || skipTap)(); });
    K.button($('logB'), function () { openPanel('log'); }); ['bag', 'quest', 'bait'].forEach(function (w) { var e = $(w + 'B'); if (e) K.button(e, function () { openPanel(w); }); }); K.button($('rodB'), function () { openPanel('rod'); }); K.button($('close'), closePanel); K.button($('pearl'), function () { openPanel('rod'); var bh = $('pupH'); if (bh) $('grid').scrollTop = bh.offsetTop - 8; });      /* audit, round 11: the bubble upgrades sat at the bottom of the rod panel where nobody scrolls; the pearl counter is now their door */
    K.button($('autoB'), function () { if (S.autoOwn || S.trial) { S.auto = !S.auto; autoMark(); } else openPanel('auto'); }); K.button($('wx'), function () { openPanel('sky'); });
    function begin(go) { K.wake(); $('start').style.display = 'none'; S.begun = go ? 2 : 1; if (S.state === 'wait') { S.state = 'idle'; if (go) cast(); } }      /* player 7: the first tap only took the overlay away. It casts now. (A tap before the pictures are in is remembered.) */
    $('start').addEventListener('pointerdown', function () { begin(true); }); K.button($('diveNo'), function () { if (diveNo) diveNo(); }, { color: '#FF8AA4' });
    var dv = $('devR'), list = TIER.map(function (t, i) { return [t.n, { t: i }]; }).concat([['JUNK', { junk: 1 }], ['CRATE', { kind: 'crate' }], ['CHEST', { kind: 'chest' }], ['FRUIT', { kind: 'fruit' }], ['TO THE VENTS', { z: 7 }], ['TO THE GRAVEYARD', { z: 8 }], ['TO THE VOID', { z: 9 }], ['CINDER GROUPER', { id: 'cinder', t: 4, z: 7 }], ['BONEFIN WRAITH', { id: 'wraith', t: 5, z: 8 }], ['STARLESS MAW', { id: 'voidmaw', t: 6, z: 9 }]]);
    list.forEach(function (d) { var b = document.createElement('button'); b.textContent = d[0]; b._q = d[1]; b.onclick = function () { S.force = d[1]; devMark(); }; dv.appendChild(b); });
    Object.keys(WX).forEach(function (k) { var b = document.createElement('button'); b.textContent = WX[k].n; b.onclick = function () { wxStart(k); }; dv.appendChild(b); });
    VAR.forEach(function (q, v) { if (!v) return; var b = document.createElement('button'); b.textContent = VAR[v].n; b._v = v; b.onclick = function () { S.forceV = S.forceV === v ? 0 : v; devMark(); }; dv.appendChild(b); });
    // FULLSCREEN (owner, entry 44): the game alone, as large as the screen allows. If the browser refuses real fullscreen (inside a frame it may), the test strip still goes away and the game fills the window.
    var exitB = document.createElement('button'); exitB.textContent = 'EXIT FULLSCREEN'; exitB.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;display:none;opacity:.45;font:700 12px sans-serif;padding:6px 10px;border:0;border-radius:6px;background:#05070F;color:#fff;cursor:pointer'; document.body.appendChild(exitB);
    function setFull(on) { FULL = on; $('dev').style.display = on ? 'none' : ''; exitB.style.display = on ? 'block' : 'none'; document.body.style.background = on ? '#000' : ''; if (on) { var r = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen; if (r) { try { var pr = r.call(document.documentElement); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} } } else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); fit(); setTimeout(fit, 300); }
    $('devFull').onclick = function () { setFull(true); }; exitB.onclick = function () { setFull(false); }; document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && FULL) setFull(false); else fit(); }); if (FULL) setFull(true);
    $('devSlow').onclick = function () { K.user = K.user === 1 ? .3 : 1; this.classList.toggle('act', K.user !== 1); };
    $('devMute').onclick = function () { K.mute(!K.muted); this.classList.toggle('act', K.muted); this.textContent = K.muted ? 'SOUND ON' : 'SOUND OFF'; };
    window.SEA = { tl: TL, biteP: function () { return S.state === 'bite' ? (K.t - biteAt) / biteWin() : -1; }, dive: function () { if (diveTap) diveTap(); }, tease: teaseStart, teaseNow: function () { return tease && { x: Math.round(tease.x), y: Math.round(tease.y), id: tease.sp.id, wd: tease.wd, follow: tease.follow }; }, wx: wxStart, bubble: function () { return pbs[0] || null; }, bubbles: pbs, pop: function () { if (pbs[0]) pbPop(pbs[0]); }, pbSpawn: pbSpawn, gradeAt: gradeAt, fb: function () { return FB; }, fight: fightTap, S: S, cast: cast, names: function () { gaugeNames(); gmLast = ''; }, begin: function () { begin(false); }, noDive: function () { if (diveNo) diveNo(); }, home: home, hook: hookTap, hk: hook, reel: reelTap, K: K, cam: cam, open: openPanel, close: closePanel, perf: PERF, autoMark: autoMark };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
