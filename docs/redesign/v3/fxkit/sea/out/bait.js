/* BAIT: the pearl sink of the Fishing page (owner, 2026-12-14: "Bait is a good idea, deeper, luckier or more bubbles paid for by pearls" and
   "Get more creative on the bait, its part of the currency loop, so more variations, like bad ones that might give like 15% chance to go 1 zone deeper").
   One file, no dependencies: window.BAIT = { list, tiers, get(id), cost(id, n), roll([rnd]), icon(id, sizePx), unknownIcon(sizePx), open(host, api), close() }.
   Every selector starts with .bt- ; the frames and the icons are made here. The api is described at BAIT.open below. The design came from lab/bait/ (NOTES.md). */
(function () {
  'use strict';

  // ===================== THE BAITS (every price and number is a PLACEHOLDER; a player earns very roughly 2 to 6 pearls a cast) =====================
  // One cast uses one bait. fx uses ONLY these keys: deepChance, deep, luck, bubbles, gold, pearlMult, diveSafe, window, heavy, finish, tierUp, junk, chest,
  // beli, zoneOnly, snapRisk, random. tier: 0 SCRAPS (nearly free, weak) .. 3 STRANGE (rare, odd). from: where a not-buyable bait is found.
  var LIST = [
    { id: 'crust',    n: 'BREAD CRUST',    tier: 0, price: 1,  buyable: true,  line: '15% chance to sink 1 zone deeper',     fx: { deepChance: .15 } },
    { id: 'worm',     n: 'WORM',           tier: 0, price: 2,  buyable: true,  line: '+2 bubbles this cast',                 fx: { bubbles: 2 } },
    { id: 'magnet',   n: 'RUSTY MAGNET',   tier: 0, price: 3,  buyable: true,  line: '3x chests, but 3x junk too',           fx: { chest: 3, junk: 3 } },
    { id: 'shrimp',   n: 'SHRIMP',         tier: 1, price: 4,  buyable: true,  line: '+1 luck roll: best of two bites',      fx: { luck: 1 } },
    { id: 'glow',     n: 'GLOW WORM',      tier: 1, price: 5,  buyable: true,  line: '+3 bubbles, more of them gold',        fx: { bubbles: 3, gold: .1 } },
    { id: 'sinker',   n: 'LEAD SINKER',    tier: 1, price: 6,  buyable: true,  line: 'Always sinks 1 zone deeper',           fx: { deep: 1 } },
    { id: 'oyster',   n: 'OYSTER',         tier: 1, price: 6,  buyable: true,  line: 'Bubbles pay double pearls',            fx: { pearlMult: 2 } },
    { id: 'jerky',    n: 'KRAKEN JERKY',   tier: 2, price: 8,  buyable: true,  line: 'The dive holds 90%, not 70%',          fx: { diveSafe: .2 } },
    { id: 'chili',    n: 'CHILI',          tier: 2, price: 9,  buyable: true,  line: 'x2 doubloons, but a faster hook wheel',     fx: { beli: 2, window: .7 } },
    { id: 'dynamite', n: 'DYNAMITE',       tier: 2, price: 12, buyable: true,  line: '2 zones deeper. 25%: the line snaps',  fx: { deep: 2, snapRisk: .25 } },
    { id: 'flake',    n: 'GOLD FLAKE',     tier: 2, price: 14, buyable: true,  line: '3x chance of a shiny finish',          fx: { finish: 3 } },
    { id: 'tin',      n: 'MYSTERY TIN',    tier: 3, price: 7,  buyable: true,  line: 'Turns into a random other bait',       fx: { random: true } },
    { id: 'biscuit',  n: "SHIP'S BISCUIT", tier: 3, price: 8,  buyable: true,  line: 'Only in The Wreck: 5x chests',         fx: { zoneOnly: 4, chest: 5 } },
    { id: 'star',     n: 'LUCKY STAR',     tier: 3, price: 30, buyable: true,  line: '30%: the catch is 1 rarity higher',    fx: { tierUp: .3 } },
    { id: 'grub',     n: 'GOLDEN GRUB',    tier: 3, price: 0,  buyable: false, line: '+2 luck rolls and x2 weight',          fx: { luck: 2, heavy: 2 }, from: 'CHESTS' },
    { id: 'tear',     n: "SIREN'S TEAR",   tier: 3, price: 0,  buyable: false, line: '2 zones deeper, the dive never snaps', fx: { deep: 2, diveSafe: .3 }, from: 'QUESTS' }
  ];
  // The tiers have their OWN look (rarity colours mean rarity only): a material, not a rarity hue. c = trim, d = dark, f = face.
  var TIERS = [
    { n: 'SCRAPS',  c: '#8A6248', d: '#33221A', f: '#241A16' },      // driftwood
    { n: 'TACKLE',  c: '#D8B98A', d: '#4A3A26', f: '#2C2620' },      // rope and sand
    { n: 'PRIME',   c: '#48D6C8', d: '#0E4A48', f: '#12303A' },      // sea glass
    { n: 'STRANGE', c: '#F6D9F0', d: '#4A3A5A', f: '#2A2440' }       // mother of pearl
  ];
  // ===============================================================================================================================================
  var BY = {}; LIST.forEach(function (b) { BY[b.id] = b; });

  // ---------- THE ICONS: 14 x 14 art pixels, a dark outline is added (16 x 16), shown at a whole-number scale. '.' = nothing.
  var K = '#0A1024';
  var ART = {
    crust: { p: { B: '#B5712F', C: '#F2D9A0', c: '#D9B878', D: '#7A4A1C' }, m: [
      '..............', '..............', '....BBBBBB....', '..BBCCCCCCB...', '.BCCCCCCcCCB..', '.BCCcCCCCCCCB.', '.BCCCCCCCCCCB.', '.BCCCCCcCCCB..',
      '.BCcCCCCCCB...', '.BCCCCCCB.....', '.DBCCCCCB.c...', '..DBBBBBD..c..', '..............', '..............'] },
    worm: { p: { P: '#FF8FA3', p: '#D85A78', l: '#FFD0D8', r: '#B8405E' }, m: [
      '..............', '..............', '..............', '..PPPP........', '.PlPPPP....PP.', '.PePPrPP..PPP.', '.PPP.PPPPrPPp.', '..p...PPlPPp..',
      '.......pPPp...', '..............', '..............', '..............', '..............', '..............'] },
    magnet: { p: { R: '#C9532B', r: '#8A3418', o: '#E88A4A', S: '#D5DDEA', s: '#8E9DB8', g: '#5E8A3A' }, m: [
      '..............', '.SSS......SSS.', '.SSs......SSs.', '.RRr......RRr.', '.oRr......oRr.', '.oRr......oRr.', '.RRr......RRr.', '.RgR......RRr.',
      '.RRRr....RRRr.', '.oRRRRRRRRRr..', '..oRRRRgRRr...', '...rrrrrrr....', '..............', '..............'] },
    shrimp: { p: { O: '#FF8A5C', L: '#FFC8A0', D: '#C9482E', e: '#0A1024' }, m: [
      '..............', '..D...........', '...D..OOOO....', '....DOOLLOO...', '...DOeOOOLOO..', '....OOD..OLO..', '.........DOOO.', '..........OLO.',
      '.........DOOO.', '........OOLO..', '.....DOOOLO...', '....OOLOOO....', '...DOO.D.D....', '..............'] },
    glow: { p: { G: '#C8FF5A', g: '#7FC82E', w: '#F6FFC8', y: '#FFF26A', d: '#4E8A1E' }, m: [
      '..............', '.y.........y..', '.....y........', '...........y..', '...GGG........', '..GwGGGGG.....', '..GGGgGGGGG...', '...dGGGgGGwG..',
      '.....dGGGgGGG.', '.......ddGGGG.', '.y.......ddd..', '....y.........', '..........y...', '..............'] },
    sinker: { p: { S: '#7C8AA8', s: '#4E5A78', h: '#C6D0E4', r: '#C9A24A' }, m: [
      '......rr......', '.....r..r.....', '.....r..r.....', '......rr......', '......SS......', '.....SSSS.....', '....ShSSSs....', '....ShSSSs....',
      '...ShSSSSSs...', '...ShSSSSSs...', '...SSSSSSSs...', '...SSSSSSss...', '....SSSsss....', '.....ssss.....'] },
    oyster: { p: { T: '#B89A8A', t: '#7A6058', l: '#E6D2C4', I: '#F4C6E0', i: '#C890B8', W: '#FFFFFF', w: '#CFE6FF' }, m: [
      '..............', '.......TTTT...', '.....TTlTlTT..', '....TlTlTTTTT.', '...TTlTTtttt..', '..TTTttIIII...', '..TTtIIIWWI...', '..TtIIIWWWwI..',
      '..TTtIIIWwI...', '..TTTtttttttt.', '...TTlTlTlTTT.', '....TTTTTTTT..', '......tttt....', '..............'] },
    jerky: { p: { V: '#8E4A8A', v: '#5E2A60', L: '#C078B8', s: '#F2D6E8' }, m: [
      '..............', '.........VV...', '........VLVV..', '........VV.V..', '.......VVV....', '......VVsV....', '.....VLVVv....', '....VVsVv.....',
      '...VLVVv......', '...VsVVv......', '...VVVsVv.....', '....VVVVVv....', '.....vvvv.....', '..............'] },
    chili: { p: { R: '#F0412C', r: '#A8201A', h: '#FF9A7A', G: '#4FB84A', g: '#2E7A30' }, m: [
      '..............', '..........gG..', '.........gG...', '........GGG...', '.......RRGR...', '......RhRRR...', '.....RhRRRr...', '....RRRRRr....',
      '...RRRRRr.....', '..RRRRRr......', '.RRRRrr.......', '.RRrr.........', '..r...........', '..............'] },
    dynamite: { p: { R: '#E8442E', r: '#9A2218', h: '#FF8A6A', P: '#F2E2B8', F: '#8A6A4A', y: '#FFE27A', w: '#FFFFFF', o: '#FF9A2A' }, m: [
      '.........y....', '........ywy.o.', '.........y....', '........F.....', '.......F......', '...RRRRRRRR...', '...RhhRRRRr...', '...PPPPPPPP...',
      '...RhRRRRRr...', '...RhRRRRRr...', '...RhRRRRRr...', '...PPPPPPPP...', '...RhRRRRRr...', '...RRRRRRrr...'] },
    flake: { p: { G: '#FFD24A', g: '#C8901A', w: '#FFF6C0', d: '#8A5A0A' }, m: [
      '..............', '..w...........', '.www....G.....', '..w...GGGGG...', '....GGwwGGGG..', '...GGwGGGGgGG.', '...GGGGGgGGGg.', '..GGGGgGGGGgg.',
      '..GwGGGGGGggd.', '..GGGGGGgggd..', '...gGGgggdd...', '....dddd...w..', '..........www.', '...........w..'] },
    tin: { p: { T: '#AEB9CC', t: '#6E7A94', h: '#E6EEFA', L: '#3E5FAE', l: '#2A4280', Q: '#FFF26A' }, m: [
      '..............', '...TTTTTTTT...', '..ThhhhhhhTt..', '..tTTTTTTTtt..', '..LLLLLLLLLl..', '..LLLQQQLLLl..', '..LLQLLLQLLl..', '..LLLLLQQLLl..',
      '..LLLLQLLLLl..', '..LLLLLLLLLl..', '..LLLLQLLLLl..', '..ThTTTTTTTt..', '..tttttttttt..', '..............'] },
    biscuit: { p: { B: '#E2B46E', b: '#A87A3A', l: '#F6DCA6', k: '#6A4A20' }, m: [
      '..............', '....BBBBBB....', '...BllllBBB...', '..BlBBBBBBBB..', '.BlBkBBBkBBBb.', '.BlBBBBBBBBBb.', '.BBBBBkBBBBBb.', '.BBBBBBBBBBBb.',
      '.BBkBBBBBkBBb.', '.BBBBBBBBBBb..', '..BBBBkBBBb...', '...bBBBBbb....', '....bbbb......', '..............'] },
    star: { p: { Y: '#FFF26A', y: '#E0B02A', w: '#FFFFFF', c: '#9FF0FF' }, m: [
      '......c.......', '......YY......', '......YY....c.', '.....YwYY.....', '.YYYYYwYYYYYY.', '..YYwwYYYYYy..', '...YYYYYYYy...', '....YYYYYy....',
      '....YYYYYy....', '...YYYyYYYy...', '...YYy..yYy...', '..Yyy....yyy..', '.c............', '..............'] },
    grub: { p: { G: '#FFD24A', g: '#C8901A', w: '#FFF6C0', d: '#8A5A0A', e: '#0A1024', f: '#FF9A2A' }, m: [
      '..............', '.....w........', '..........w...', '...GGG.GGG....', '..GwGGgGwGgGG.', '.GGGGGgGGGgGwG', '.eGGGGgGGGgGGG', '.GGGGGgGGGgGGg',
      '..fGGGgGGGgGg.', '...ggg.ggg.g..', '...d.d.d.d....', '..............', '.w............', '..............'] },
    tear: { p: { C: '#5AE6FF', c: '#2A9AD0', w: '#FFFFFF', l: '#C8F8FF', d: '#1A5A9A' }, m: [
      '......C.......', '......C.....w.', '.....CCC......', '.....ClC......', '....CClCC.....', '....ClCCCc....', '...CClCCCCc...', '...ClwCCCCc...',
      '...CwwCCCCc...', '...CCCCCCcc...', '...cCCCCccc...', '....cccccd....', '.w...ddd......', '..............'] }
  };
  var icC = {};
  function art(id) {                                              // the 16 x 16 picture with its outline, made once
    if (icC[id]) return icC[id];
    var a = ART[id], c = document.createElement('canvas'), x, X, Y, g = [], i; c.width = c.height = 16; x = c.getContext('2d');
    for (Y = 0; Y < 16; Y++) for (X = 0; X < 16; X++) { var ch = (Y >= 1 && Y <= 14 && X >= 1 && X <= 14) ? (a.m[Y - 1] || '').charAt(X - 1) : '.'; g[Y * 16 + X] = ch && ch !== '.' && a.p[ch] ? a.p[ch] : null; }
    for (Y = 0; Y < 16; Y++) for (X = 0; X < 16; X++) { i = Y * 16 + X;
      if (g[i]) { x.fillStyle = g[i]; x.fillRect(X, Y, 1, 1); }
      else if ((X > 0 && g[i - 1]) || (X < 15 && g[i + 1]) || (Y > 0 && g[i - 16]) || (Y < 15 && g[i + 16])) { x.fillStyle = K; x.fillRect(X, Y, 1, 1); } }
    return (icC[id] = c);
  }
  function blow(src, size, sil) {                                  // a canvas of size x size, the art at the largest whole-number scale, centred
    var c = document.createElement('canvas'), x, k = Math.max(1, Math.floor(size / 16)), o = Math.floor((size - 16 * k) / 2); c.width = c.height = size; x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(src, 0, 0, 16, 16, o, o, 16 * k, 16 * k);
    if (sil) { x.globalCompositeOperation = 'source-in'; x.fillStyle = sil; x.fillRect(0, 0, size, size); x.globalCompositeOperation = 'source-over'; }
    c.style.imageRendering = 'pixelated'; return c;
  }
  function icon(id, size) { size = Math.max(16, Math.round(size || 48)); return ART[id] ? blow(art(id), size) : unknownIcon(size); }
  function unknownIcon(size, id) {                                 // the "???" look: the shape of the bait (or a lump) as a dark shadow with a question mark
    size = Math.max(16, Math.round(size || 48)); var c = blow(art(ART[id] ? id : 'tin'), size, '#27325E'), x = c.getContext('2d'), k = Math.max(1, Math.floor(size / 16)), o = Math.floor((size - 16 * k) / 2);
    [[6, 4], [7, 4], [8, 4], [9, 5], [9, 6], [8, 7], [7, 8], [7, 9], [7, 11]].forEach(function (q) { x.fillStyle = '#8E9DC4'; x.fillRect(o + q[0] * k, o + q[1] * k, k, k); }); return c;
  }

  // ===================== THE BAIT BOX (the pop-up). Layout "SHELVES + HOOK STRIP" from lab/bait/variants.png (D) =====================
  var api, host, root, sheet, fx, fxx, sel = null, timers = [], raf = 0, P = [], frC = {}, styled = false, poll = 0, sig = '', combo = 0, comboT = 0, first = true;
  function el(cls, css, html) { var d = document.createElement('div'); if (cls) d.className = cls; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function later(ms, fn) { var id = setTimeout(function () { fn(); }, ms); timers.push(id); return id; }
  function snd(n, v, p) { try { if (api && api.snd) api.snd(n, v === undefined ? 1 : v, p === undefined ? 1 : p); } catch (e) { } }
  function fmt(n) { try { if (api && api.fmt) return api.fmt(n); } catch (e) { } return String(n); }
  function own(id) { return (api && api.owned && +api.owned[id]) || 0; }
  function known(b) { return b.buyable || (api && api.owned && api.owned[b.id] !== undefined); }      /* a not-buyable bait is "???" until it has been owned once (owned[id] exists, 0 counts) */
  function eq() { var e = api && api.equipped ? api.equipped() : null; return e && BY[e] ? e : null; }
  function pearls() { return (api && api.pearls ? +api.pearls() : 0) || 0; }
  // a nine-slice pixel frame (the recipe of ui.js and logpage.js): 16 x 16, stepped corners, a dark line, a trim line, a lit top edge, a lip at the bottom
  function frame(o) {
    var key = [o.line, o.trim, o.hi, o.face, o.lo, o.lip].join(); if (frC[key]) return frC[key];
    var n = 16, c = document.createElement('canvas'), x, ring = [], X, Y, i, lip = o.lip === undefined ? 2 : o.lip; c.width = c.height = n; x = c.getContext('2d');
    function inside(a, b) { return a >= 0 && b >= 0 && a < n && b < n && Math.min(a, n - 1 - a) + Math.min(b, n - 1 - b) >= 2; }
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) ring[Y * n + X] = inside(X, Y) ? 99 : -1;
    for (i = 0; i < 3; i++) for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) if (ring[Y * n + X] === 99 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var a = X + d[0], b = Y + d[1]; return !inside(a, b) ? i === 0 : ring[b * n + a] === i - 1; })) ring[Y * n + X] = i;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var r = ring[Y * n + X]; if (r < 0) continue; var t = o.trim ? 2 : 1;
      x.fillStyle = r === 0 ? o.line : (o.trim && r === 1) ? o.trim : (Y === t) ? o.hi : (Y >= n - t - lip) ? o.lo : o.face; x.fillRect(X, Y, 1, 1); }
    return (frC[key] = 'url(' + c.toDataURL() + ')');
  }
  var FR = {};
  function frames() {
    if (FR.sheet) return;
    FR.sheet = frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' });
    FR.dark = frame({ line: '#05070F', hi: '#24336A', face: '#131C40', lo: '#0A1024' });
    FR.green = frame({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 });
    FR.grey = frame({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 3 });
    FR.red = frame({ line: '#3A0612', trim: '#FFFFFF', hi: '#FF8AA4', face: '#FF3C6E', lo: '#B81A44', lip: 3 });
    FR.gold = frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 });
    FR.pearl = frame({ line: '#06283A', trim: '#E6FBFF', hi: '#BFEFFF', face: '#4FB8E0', lo: '#2A7AAE', lip: 3 });
    /* the tiers: scraps have NO trim (plain wood), the others a trim in their material */
    TIERS.forEach(function (t, i) { FR['t' + i] = frame(i === 0 ? { line: '#05070F', hi: t.d, face: t.f, lo: '#140C08' } : { line: '#05070F', trim: t.c, hi: t.d, face: t.f, lo: '#0A1024' }); });
  }
  function plate(cls, src, css, inner) { var d = el('bt-fr ' + (cls || ''), css), i = el('bt-in'); if (src) d.style.borderImageSource = src; if (inner != null) i.innerHTML = inner; d.appendChild(i); d.inn = i; return d; }
  var PEARL = ['..KKK..', '.KWWLK.', 'KWWLLLK', 'KWLLLDK', 'KLLLDDK', '.KLDDK.', '..KKK..'], PEARLC = { K: '#0A1024', W: '#FFFFFF', L: '#BFEFFF', D: '#6FB8E0' };
  function pearlCv(k) { var c = document.createElement('canvas'), x, X, Y; c.width = c.height = 7; x = c.getContext('2d'); for (Y = 0; Y < 7; Y++) for (X = 0; X < 7; X++) if (PEARLC[PEARL[Y].charAt(X)]) { x.fillStyle = PEARLC[PEARL[Y].charAt(X)]; x.fillRect(X, Y, 1, 1); } c.className = 'bt-cv'; c.style.width = c.style.height = 7 * k + 'px'; return c; }
  function pe(n, k) { var s = el('bt-pe'); s.appendChild(pearlCv(k || 2)); s.insertAdjacentHTML('beforeend', '<span>' + fmt(n) + '</span>'); return s; }
  function pips(t) { var s = '', i; for (i = 0; i < 4; i++) s += '<i style="background:' + (i <= t ? TIERS[t].c : '#26315C') + '"></i>'; return '<span class="bt-pips">' + s + '</span>'; }

  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #0A1024,-3px 0 #0A1024,0 3px #0A1024,0 -3px #0A1024,3px 3px #0A1024,-3px 3px #0A1024,3px -3px #0A1024,-3px -3px #0A1024,0 6px #0A1024,3px 6px #0A1024,-3px 6px #0A1024';
    var OL2 = '2px 0 #0A1024,-2px 0 #0A1024,0 2px #0A1024,0 -2px #0A1024,2px 2px #0A1024,-2px 2px #0A1024,2px -2px #0A1024,-2px -2px #0A1024,0 4px #0A1024';
    var s = document.createElement('style'); s.id = 'bt-style'; s.textContent = [
      ".bt-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#fff;font-size:24px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.8);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".bt-root *{box-sizing:border-box}.bt-cv{image-rendering:pixelated;display:block;flex:none}",
      ".bt-abs{position:absolute}.bt-c{display:flex;align-items:center;justify-content:center}.bt-nw{white-space:nowrap}.bt-tap{cursor:pointer}",
      ".bt-fr{border:18px solid transparent;border-image:none 6 fill / 18px;image-rendering:pixelated;position:relative}.bt-in{position:absolute;inset:-18px}",
      ".bt-sheet{position:absolute;left:20px;top:14px;width:1240px;height:692px;border-width:24px;border-image-width:24px}.bt-first{animation:bt-open .16s steps(4) 1 both}.bt-sheet>.bt-in{inset:-24px}",
      ".bt-ol{text-shadow:" + OL + "}.bt-ol2{text-shadow:" + OL2 + "}",
      ".bt-grey{color:#A9BBDB}.bt-dim{color:#5E6E98}.bt-yel{color:#FFE27A}.bt-prl{color:#BFEFFF}",
      ".bt-pe{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}",
      ".bt-pips{display:inline-flex;gap:3px}.bt-pips i{display:block;width:8px;height:8px}",
      ".bt-shelf{position:absolute;left:26px;width:92px;padding:8px 2px 0 6px;font-size:20px;letter-spacing:0}",
      ".bt-tile .bt-ic{position:absolute;left:8px;top:8px}.bt-tile .bt-nm{position:absolute;left:62px;top:8px;font-size:24px;white-space:nowrap;letter-spacing:0}",
      ".bt-tile .bt-row{position:absolute;left:62px;top:34px;font-size:22px;display:flex;gap:12px;white-space:nowrap}",
      ".bt-tile .bt-ln{position:absolute;left:8px;right:4px;top:62px;font-size:20px;line-height:20px;letter-spacing:0;color:#A9BBDB}",
      ".bt-tile.bt-on{outline:4px solid #FFC440;outline-offset:-4px;z-index:2}.bt-tile.bt-sel{outline:4px dashed #FFFFFF;outline-offset:-4px;z-index:1}",
      ".bt-flag{position:absolute;right:0;bottom:0;background:#FFC440;color:#0A1024;font-size:20px;padding:2px 6px 3px 7px;letter-spacing:0}",
      ".bt-t0 .bt-nm{color:#D9C7B4}.bt-t3 .bt-in{overflow:hidden}",
      /* the strange tier shimmers: a band of light walks across the tile (Roblox: a UIGradient whose Offset is tweened) */
      ".bt-t3 .bt-in:before{content:'';position:absolute;top:0;bottom:0;left:-60px;width:44px;background:linear-gradient(100deg,transparent,rgba(246,217,240,.20) 40%,rgba(159,240,255,.22) 60%,transparent);animation:bt-sheen 3.2s steps(24) infinite;pointer-events:none}",
      ".bt-btn .bt-in{display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}",
      ".bt-btn.bt-tap:active{transform:translateY(3px)}",
      ".bt-wig{animation:bt-wig .36s steps(8) 1}.bt-hit{animation:bt-hit .3s steps(5) 1}.bt-pop{animation:bt-pop .26s steps(6) 1;display:inline-block}.bt-thud{animation:bt-thud .2s steps(5) 1}",
      ".bt-dip{animation:bt-dip .22s steps(4) 1}",
      ".bt-float{position:absolute;z-index:9;font-size:40px;color:#FFE27A;pointer-events:none;white-space:nowrap;animation:bt-float .7s steps(14) 1 both}",
      ".bt-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:8}",
      "@keyframes bt-open{0%{transform:scale(.86)}100%{transform:scale(1)}}",
      "@keyframes bt-sheen{0%{left:-60px}45%,100%{left:110%}}",
      "@keyframes bt-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}",
      "@keyframes bt-hit{0%{filter:brightness(2.6)}100%{filter:brightness(1)}}",
      "@keyframes bt-pop{0%{transform:scale(1.9)}60%{transform:scale(.9)}100%{transform:scale(1)}}",
      "@keyframes bt-thud{0%{transform:scale(1.35) rotate(-8deg)}60%{transform:scale(.92) rotate(3deg)}100%{transform:scale(1) rotate(0)}}",
      "@keyframes bt-dip{0%{transform:translateY(5px)}100%{transform:translateY(0)}}",
      "@keyframes bt-float{0%{transform:translateY(0) scale(.6);opacity:1}25%{transform:translateY(-22px) scale(1.15);opacity:1}80%{opacity:1}100%{transform:translateY(-64px) scale(1);opacity:0}}"
    ].join('\n'); document.head.appendChild(s);
  }

  // ---------- the page
  function render() {
    if (!root) return; if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet);
    var on = eq(), r, y = 90; if (sel && !BY[sel]) sel = null; if (!sel) sel = on;
    sheet = plate('bt-sheet' + (first ? ' bt-first' : ''), FR.sheet); first = false; r = sheet.inn; root.insertBefore(sheet, root.firstChild); sig = signature();
    // ---- the header
    r.appendChild(el('bt-abs bt-ol bt-nw', 'left:30px;top:22px;font-size:52px;color:#FFC440', 'BAIT BOX'));
    r.appendChild(el('bt-abs bt-grey bt-nw', 'left:258px;top:38px;font-size:24px', 'ONE CAST USES ONE BAIT'));
    var w = plate('bt-wallet', FR.dark, 'position:absolute;right:104px;top:16px;height:64px;min-width:170px'); w.inn.className = 'bt-in bt-c'; w.inn.style.cssText = 'font-size:36px;padding:0 16px;position:relative;inset:auto;margin:-18px;height:64px'; w.inn.appendChild(pe(pearls(), 4)); r.appendChild(w);
    var x = plate('bt-x bt-tap', FR.red, 'position:absolute;right:22px;top:16px;width:64px;height:64px', '<div class="bt-c" style="height:100%;font-size:38px">X</div>');
    x.onclick = function () { snd('ui_tap'); var a = api; BAIT.close(); if (a && a.onClose) a.onClose(); }; r.appendChild(x);
    // ---- the shelves: one per tier, the cheap scraps at the top, the strange ones at the bottom
    [0, 1, 2, 3].forEach(function (t) {
      var T = TIERS[t], bs = LIST.filter(function (b) { return b.tier === t; }), h = [100, 114, 114, 124][t], wd = Math.floor((1090 - (bs.length - 1) * 6) / Math.max(1, bs.length));
      r.appendChild(el('bt-shelf', 'top:' + y + 'px;height:' + h + 'px;background:' + T.d + ';border-left:8px solid ' + T.c + ';color:' + T.c, T.n + '<div style="margin-top:8px">' + pips(t) + '</div>'));
      bs.forEach(function (b, j) {
        var k = known(b), n = own(b.id), d = plate('bt-tile bt-tap bt-t' + t + (on === b.id ? ' bt-on' : sel === b.id ? ' bt-sel' : ''), FR['t' + t], 'position:absolute;left:' + (126 + j * (wd + 6)) + 'px;top:' + y + 'px;width:' + wd + 'px;height:' + h + 'px'), q = d.inn, ic = el('bt-ic'), row = el('bt-row');
        d.setAttribute('data-id', b.id); ic.appendChild(k ? icon(b.id, 48) : unknownIcon(48, b.id)); q.appendChild(ic);
        q.appendChild(el('bt-nm' + (k ? '' : ' bt-dim'), '', k ? b.n : '???'));
        if (!k) row.innerHTML = '<span class="bt-dim">NOT FOUND YET</span>';
        else { if (b.buyable) { var pz = pe(b.price, 2); pz.className += ' bt-prl'; row.appendChild(pz); } else if (!n) row.innerHTML = '<span class="bt-dim">NONE LEFT</span>'; if (n) row.insertAdjacentHTML('beforeend', '<span class="bt-yel bt-n">x' + fmt(n) + '</span>'); }
        q.appendChild(row); q.appendChild(el('bt-ln', k ? '' : 'color:#5E6E98', k ? b.line.toUpperCase() : 'FOUND IN ' + (b.from || 'THE DEEP')));
        if (on === b.id) q.appendChild(el('bt-flag', '', 'ON'));
        d.onclick = function () { tapTile(b, d); }; r.appendChild(d);
      });
      y += h + 6;
    });
    // ---- the hook strip: the chosen bait, buy more of it in one tap, put it on or take it off
    var b = sel ? BY[sel] : null, isOn = !!b && on === sel, st = plate('bt-strip', b ? (isOn ? FR.gold : FR['t' + b.tier]) : FR.dark, 'position:absolute;left:26px;top:566px;width:1190px;height:104px'), q = st.inn, ink = isOn ? '#0A1024' : '#fff', sub = isOn ? '#4A2402' : '#A9BBDB'; r.appendChild(st);
    if (!b) { q.appendChild(el('bt-abs bt-c bt-nw', 'inset:0;font-size:30px;color:#A9BBDB', 'NO BAIT ON THE HOOK &nbsp;·&nbsp; TAP A BAIT')); return; }
    var n = own(sel), big = el('bt-abs bt-big', 'left:14px;top:12px'); big.appendChild(icon(sel, 80)); q.appendChild(big);
    q.appendChild(el('bt-abs bt-nw', 'left:106px;top:10px;font-size:22px;color:' + sub, isOn ? 'ON THE HOOK' : n ? 'IN THE BOX' : b.buyable ? 'YOU HAVE NONE' : 'NONE LEFT · FOUND IN ' + (b.from || 'THE DEEP')));
    q.appendChild(el('bt-abs bt-nw', 'left:106px;top:34px;font-size:38px;color:' + ink, b.n + ' <span class="bt-cnt" style="color:' + (isOn ? '#7A2E02' : '#FFE27A') + '">x' + fmt(n) + '</span>'));
    q.appendChild(el('bt-abs bt-nw', 'left:106px;top:72px;font-size:22px;letter-spacing:0;color:' + sub, b.line.toUpperCase()));
    if (b.buyable) [[1, 420, 170], [10, 230, 184]].forEach(function (a) {
      var c = BAIT.cost(sel, a[0]), can = pearls() >= c, bb = plate('bt-btn bt-buy bt-tap', can ? FR.pearl : FR.grey, 'position:absolute;right:' + a[1] + 'px;top:20px;width:' + a[2] + 'px;height:64px'); bb.setAttribute('data-n', a[0]);
      bb.inn.style.fontSize = '30px'; bb.inn.style.color = can ? '#06283A' : '#5E6E98'; bb.inn.innerHTML = '<span>+' + a[0] + '</span>'; bb.inn.appendChild(pe(c, 3)); bb.onclick = function () { buy(a[0], bb); }; q.appendChild(bb);
    });
    if (n || isOn) { var hb = plate('bt-btn bt-hookbtn bt-tap', isOn ? FR.grey : FR.green, 'position:absolute;right:14px;top:20px;width:206px;height:64px', '<span class="' + (isOn ? '' : 'bt-ol2') + '" style="font-size:30px">' + (isOn ? 'TAKE OFF' : 'PUT ON') + '</span>'); hb.onclick = function () { equip(isOn ? null : sel); }; q.appendChild(hb); }
  }
  function signature() { var o = api.owned || {}; return pearls() + '|' + eq() + '|' + LIST.map(function (b) { return o[b.id] === undefined ? '-' : o[b.id]; }).join(); }
  function wig(d) { if (!d) return; d.classList.remove('bt-wig'); void d.offsetWidth; d.classList.add('bt-wig'); }
  function q$(s) { return root ? root.querySelector(s) : null; }
  function mid(e) { var R0 = root.getBoundingClientRect(), sc = R0.width / 1280 || 1, r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - R0.left) / sc, (r.top + r.height / 2 - R0.top) / sc]; }

  // a tap on a tile: it becomes the chosen bait; one you own goes on the hook, the one on the hook comes off
  function tapTile(b, d) {
    if (!known(b)) { snd('ding', .5, .7); wig(d); return; }
    if (eq() === b.id) { sel = b.id; equip(null); return; }
    sel = b.id; if (own(b.id) > 0) equip(b.id); else { snd('ui_tap'); render(); }
  }
  function equip(id) {
    try { if (api.onEquip) api.onEquip(id); } catch (e) { if (window.console) console.error(e); }
    render(); if (id) { snd('plop', .8, 1); var i = q$('.bt-big'), t = q$('.bt-tile.bt-on'); if (i) i.classList.add('bt-thud'); if (t) t.classList.add('bt-hit'); var s = q$('.bt-strip'); if (s) s.classList.add('bt-hit'); } else snd('letgo', .5, 1);
  }
  // BUY: the pearls fly from the purse to the bait, the bait thuds, the count pops. The state changes at once; the show is garnish.
  function buy(n, btn) {
    var id = sel, b = BY[id], c, ok = false, need; if (!b || !b.buyable) return; c = BAIT.cost(id, n); need = c - pearls();
    try { ok = !!api.onBuy(id, n); } catch (e) { if (window.console) console.error(e); }
    if (!ok) { snd('ding', .5, .7); wig(btn); var wl = q$('.bt-wallet'); if (wl) { wl.classList.remove('bt-hit'); void wl.offsetWidth; wl.classList.add('bt-hit'); } if (need > 0) { btn.inn.innerHTML = '<span style="font-size:22px;letter-spacing:0;color:#FFE27A">NEED ' + fmt(need) + ' MORE</span>'; later(900, function () { if (root) render(); }); } return; }
    var now = Date.now(); combo = now - comboT < 700 ? Math.min(10, combo + 1) : 0; comboT = now;
    if (!eq()) { try { if (api.onEquip) api.onEquip(id); } catch (e2) { if (window.console) console.error(e2); } }      /* an empty hook takes what was just bought: no second tap */
    var from = q$('.bt-wallet') ? mid(q$('.bt-wallet')) : [1000, 60]; render();
    var big = q$('.bt-big'), cnt = q$('.bt-cnt'), tile = q$('.bt-tile[data-id="' + id + '"]'), wl2 = q$('.bt-wallet'), to = big ? mid(big) : [100, 620], tn = tile ? tile.querySelector('.bt-n') : null;
    snd('coins', .6, 1 + combo * .06); var pc = 1.1 + combo * .06; later(200, function () { snd('pop', .7, pc); });
    if (wl2) wl2.classList.add('bt-dip'); if (big) big.classList.add('bt-thud'); if (cnt) cnt.classList.add('bt-pop'); if (tn) tn.classList.add('bt-pop'); if (tile) tile.classList.add('bt-hit');
    var fp = cnt ? mid(cnt) : to, f = el('bt-float bt-ol2', 'left:' + (fp[0] + 34) + 'px;top:' + (fp[1] - 34) + 'px', '+' + n); root.appendChild(f); later(720, function () { if (f.parentNode) f.parentNode.removeChild(f); });
    fly(from, to, n >= 10 ? 12 : 4);
  }
  function fly(from, to, n) {
    if (!fx) return; var t0 = performance.now(), i;
    for (i = 0; i < n; i++) P.push({ x0: from[0] / 4, y0: from[1] / 4, x1: to[0] / 4 + (Math.random() - .5) * 8, y1: to[1] / 4 + (Math.random() - .5) * 8, t: t0 + i * 18, life: 300 + Math.random() * 80, b: (Math.random() - .5) * 30 });
    for (i = 0; i < 10; i++) { var a = Math.random() * 6.283, v = .05 + Math.random() * .06; P.push({ sp: 1, x0: to[0] / 4, y0: to[1] / 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: t0 + 300, life: 300, c: i % 2 ? '#BFEFFF' : '#FFFFFF' }); }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    raf = 0; if (!fx) return; var now = performance.now(), keep = [], i; fxx.clearRect(0, 0, 320, 180);
    for (i = 0; i < P.length; i++) { var p = P[i], e = now - p.t, X, Y, u; if (e > p.life) continue; keep.push(p); if (e < 0) continue;
      if (p.sp) { X = Math.round(p.x0 + p.vx * e); Y = Math.round(p.y0 + p.vy * e); fxx.fillStyle = p.c; fxx.fillRect(X, Y, 2, 2); }
      else { u = e / p.life; X = Math.round(p.x0 + (p.x1 - p.x0) * u * u); Y = Math.round(p.y0 + (p.y1 - p.y0) * u + Math.sin(u * 3.1416) * p.b); fxx.fillStyle = '#0A1024'; fxx.fillRect(X - 1, Y - 2, 3, 5); fxx.fillRect(X - 2, Y - 1, 5, 3); fxx.fillStyle = '#BFEFFF'; fxx.fillRect(X - 1, Y - 1, 3, 3); fxx.fillStyle = '#6FB8E0'; fxx.fillRect(X + 1, Y + 1, 1, 1); fxx.fillStyle = '#FFFFFF'; fxx.fillRect(X - 1, Y - 1, 2, 1); fxx.fillRect(X - 1, Y, 1, 1); } }
    P = keep; if (P.length) raf = requestAnimationFrame(tick);
  }

  window.BAIT = {
    list: LIST, tiers: TIERS,
    get: function (id) { return BY[id] || null; },
    cost: function (id, n) { var b = BY[id]; return b && b.buyable ? b.price * (n || 1) : Infinity; },
    /* the MYSTERY TIN: the id of a random OTHER bait (never the tin). Not-buyable baits can come out of it too, rarely. rnd: optional () -> 0..1 */
    roll: function (rnd) { var r = rnd || Math.random, pool = [], w = 0, t; LIST.forEach(function (b) { if (b.fx.random) return; var q = b.buyable ? 1 : .25; pool.push([b.id, q]); w += q; }); t = r() * w; for (var i = 0; i < pool.length; i++) { t -= pool[i][1]; if (t <= 0) return pool[i][0]; } return pool[0][0]; },
    icon: icon, unknownIcon: unknownIcon,
    /* BAIT.open(host, api): the BAIT BOX.
       host: an empty absolutely-positioned div over the 1280 x 720 stage.
       api: { pearls() -> number, owned: { id: count } (yours; read here, never written), equipped() -> id or null,
              onBuy(id, n) -> bool (you take BAIT.cost(id, n) pearls and add n to owned; false = cannot), onEquip(id or null), onClose(),
              fmt(n) -> string, snd(name, vol, pitch) }
       A tap on a tile chooses it; if you own some it goes on the hook (onEquip(id)), a tap on the bait that is on takes it off (onEquip(null)).
       Buying onto an empty hook puts it on (onEquip(id)). The box re-reads pearls / owned / equipped about twice a second, so it stays right while Auto fishes. */
    open: function (h, a) {
      if (root) BAIT.close();
      host = h; api = a || {}; api.owned = api.owned || {}; style(); frames(); sel = eq(); combo = 0; first = true;
      root = el('bt-root'); fx = document.createElement('canvas'); fx.width = 320; fx.height = 180; fx.className = 'bt-fx'; fxx = fx.getContext('2d'); root.appendChild(fx);
      host.appendChild(root); render();
      poll = setInterval(function () { if (root && signature() !== sig && !root.querySelector('.bt-wig')) render(); }, 450);
    },
    close: function () {
      timers.forEach(function (id) { clearTimeout(id); }); timers = []; if (poll) { clearInterval(poll); poll = 0; } if (raf) { cancelAnimationFrame(raf); raf = 0; } P = [];
      if (root && root.parentNode) root.parentNode.removeChild(root); root = null; sheet = null; fx = null; fxx = null; host = null; api = null; sel = null;
    },
    isOpen: function () { return !!root; },
    select: function (id) { if (root && BY[id]) { sel = id; render(); } },      /* a test hook: choose a bait without a tap */
    refresh: function () { if (root) render(); }
  };
})();
