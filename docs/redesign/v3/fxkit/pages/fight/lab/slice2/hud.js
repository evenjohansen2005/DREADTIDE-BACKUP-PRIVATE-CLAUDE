/* THE SLICE: HUD half (SPEC.md). Every button and readout of the fight page, as DOM over the fight canvas.
   Reads window.SLICE (state(), on(), tap(), setGap(), set*). Makes window.HUD = { ready, target(name), rects(), cover(), el }.
   Plates: the 16 px frame recipe of pages/shared/shell.js (same colours), dock = the shell's look B. Icons: hud-icons.js (copied from the shell).
   Stage 1280 x 720; the HUD scales itself onto canvas#fight wherever the page put it (HUD.fit()). Every control has data-k. */
(function () {
  'use strict';
  var SL = window.SLICE, IC = window.HUDICONS, HERE = (document.currentScript && document.currentScript.src || '').replace(/hud\.js.*$/, '');
  var root = document.getElementById('hud'), fightCv = document.getElementById('fight');
  if (!root) { root = document.createElement('div'); root.id = 'hud'; (fightCv && fightCv.parentNode || document.body).appendChild(root); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }

  /* ---------------------------------------------------------------- frames, wood, coin, icons (shell recipes) */
  function frame(o) {
    var n = 16, c = cv(n, n), x = c.getContext('2d'), ring = [], X, Y, i, lip = o.lip === undefined ? 2 : o.lip;
    function inside(a, b) { return a >= 0 && b >= 0 && a < n && b < n && Math.min(a, n - 1 - a) + Math.min(b, n - 1 - b) >= 2; }
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) ring[Y * n + X] = inside(X, Y) ? 99 : -1;
    for (i = 0; i < 3; i++) for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) if (ring[Y * n + X] === 99 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var a = X + d[0], b = Y + d[1]; return !inside(a, b) ? i === 0 : ring[b * n + a] === i - 1; })) ring[Y * n + X] = i;
    for (Y = 0; Y < n; Y++) for (X = 0; X < n; X++) { var r = ring[Y * n + X]; if (r < 0) continue; var t = o.trim ? 2 : 1;
      x.fillStyle = r === 0 ? o.line : (o.trim && r === 1) ? o.trim : (Y === t) ? o.hi : (Y >= n - t - lip) ? o.lo : o.face; x.fillRect(X, Y, 1, 1); }
    return 'url(' + c.toDataURL() + ')';
  }
  function hsh(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function wood(hArt) {
    var w = 320, c = cv(w, hArt), x = c.getContext('2d'), X, p, e = 3, n = 2, ph = (hArt - e) / n, cols = ['#5E3C22', '#54341C', '#5A3920', '#4E3019'], hi = '#76502C', lo = '#2C1A0C', grain = '#46290F', nail = '#180C04';
    for (p = 0; p < n; p++) { var y0 = Math.round(e + p * ph), y1 = Math.round(e + (p + 1) * ph), hh = y1 - y0;
      x.fillStyle = cols[p % 4]; x.fillRect(0, y0, w, hh); x.fillStyle = hi; x.fillRect(0, y0, w, 1); x.fillStyle = lo; x.fillRect(0, y1 - 1, w, 1);
      for (X = 0; X < w; X++) if (hsh(X, p + 31) > .9) { x.fillStyle = grain; x.fillRect(X, y0 + 2 + Math.floor(hsh(X, p + 9) * (hh - 4)), 3 + Math.floor(hsh(X, p + 5) * 9), 1); }
      for (X = Math.floor(hsh(p, 77) * 60); X < w; X += 70 + Math.floor(hsh(X, p + 3) * 30)) { x.fillStyle = lo; x.fillRect(X, y0, 1, hh); x.fillStyle = nail; x.fillRect(X + 3, y0 + 2, 2, 2); x.fillRect(X - 4, y0 + 2, 2, 2); } }
    for (X = 0; X < w; X++) { x.fillStyle = (X % 4 < 2) ? '#E8D2A0' : '#B89860'; x.fillRect(X, 0, 1, 2); if (X % 4 === 0) { x.fillStyle = '#8A7040'; x.fillRect(X, 0, 1, 1); } x.fillStyle = '#4A3414'; x.fillRect(X, 2, 1, 1); }
    return 'url(' + c.toDataURL() + ')';
  }
  function coinFrames() { var out = [], i, X, Y, TAU = Math.PI * 2; for (i = 0; i < 16; i++) { var c = cv(13, 13), x = c.getContext('2d'), a = i / 16 * TAU, hw = Math.max(1, Math.round(Math.abs(Math.cos(a)) * 5)), side = Math.cos(a) < 0;
      for (Y = -5; Y <= 5; Y++) { var half = Math.max(hw > 1 ? 1 : 0, Math.round(hw * Math.sqrt(1 - Y * Y / 30.25))); for (X = -half - 1; X <= half + 1; X++) { var edge = Math.abs(X) > half, rim = Math.abs(X) === half || Math.abs(Y) === 5;
          x.fillStyle = edge ? '#5A3404' : rim ? '#C8821A' : (X < 0 && Y < -1) ? '#FFF0A8' : (hw >= 4 && Math.abs(X) <= 1 && Math.abs(Y) <= 2) ? (side ? '#E09A1E' : '#C8821A') : '#FFC83A'; x.fillRect(X + 6, Y + 6, 1, 1); } }
      var q = Math.max(1, Math.round(hw * .5)); x.fillStyle = '#5A3404'; x.fillRect(6 - q, 0, q * 2 + 1, 1); x.fillRect(6 - q, 12, q * 2 + 1, 1); out.push(c); } return out; }
  var EXTRA = {                                                   /* icons the shell does not have (same palette letters) */
    heart: ['.rr...rr...', 'rwrr.rrrr..', 'rwrrrrrrR..', 'rrrrrrrrR..', 'rrrrrrrrR..', '.rrrrrrR...', '..rrrrR....', '...rrR.....', '....R......', '...........'],
    chev: ['s...s.....', 'ss..ss....', 'sss.sss...', 'sssssssS..', 'sss.sss...', 'ss..ss....', 's...s.....', '..........'],
    hand: ['......kk.......', '.....kwwk......', '.....kwwk......', '.....kwwk......', '.....kwwkkk....', '.....kwwkwwkk..', '.kk..kwwkwwkwk.', 'kwwk.kwwwwwwwwk', 'kwwwkkwwwwwwwwk', '.kwwwwwwwwwwwwk', '..kwwwwwwwwwwwk', '..kwwwwwwwwwwk.', '...kwwwwwwwwwk.', '....kwwwwwwwk..', '....kssssssk...', '....kkkkkkkk...'],
    fishing: ['...........s....', '...........s....', '...........s....', '........s..s....', '........ss.s....', '.........sss....', '................', '...bbbbbbb....b.', '.bbaaaabbbb..bb.', 'bbakaabbbbbbbbb.', 'bbaaabbbbbbbbb..', 'bBBbbbbbbbbbbbb.', '.bBBBBBBBBBB..bb', '...BBBBBBB.....b', '................', '................'],   /* brief 076: fish and hook */
    dice: ['....wwwwwwww....', '..wwwwwwwwwwww..', '.wwwwwwwwwwwwww.', '.wwrrwwwwwwrrww.', 'wwwrrwwwwwwrrwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwrrwwwwwww', 'wwwwwwwrrwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwrrwwwwwwrrwww', '.wwrrwwwwwwrrwS.', '.wwwwwwwwwwwwSS.', '..wwwwwwwwwSSS..', '....SSSSSSSS....']
  };
  var icCache = {};
  function icon(name, grey) {
    var key = name + (grey ? '~' : ''); if (icCache[key]) return icCache[key];
    var m = EXTRA[name] || IC.ICON[name] || IC.ICON.more, h = m.length, w = m[0].length, c = cv(w + 2, h + 2), x = c.getContext('2d'), X, Y;
    function at(a, b) { if (b < 0 || b >= h || a < 0 || a >= w) return '.'; return m[b].charAt(a) || '.'; }
    for (Y = -1; Y <= h; Y++) for (X = -1; X <= w; X++) { var ch = at(X, Y);
      if (ch !== '.') { var col = IC.PAL[ch] || '#F0F'; if (grey) { var n = parseInt(col.slice(1), 16), l = Math.round((((n >> 16) & 255) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .55 + 38); col = 'rgb(' + Math.round(l * .86) + ',' + Math.round(l * .92) + ',' + Math.round(l * 1.12) + ')'; } x.fillStyle = col; x.fillRect(X + 1, Y + 1, 1, 1); }
      else if (at(X - 1, Y) !== '.' || at(X + 1, Y) !== '.' || at(X, Y - 1) !== '.' || at(X, Y + 1) !== '.') { x.fillStyle = IC.INK; x.fillRect(X + 1, Y + 1, 1, 1); } }
    return (icCache[key] = c);
  }
  function iconEl(name, par, grey) { var s = icon(name, grey), c = cv(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); if (par) par.appendChild(c); return c; }
  var v = root.style;
  v.setProperty('--h-plate', frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
  v.setProperty('--h-cast', frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
  v.setProperty('--h-off', frame({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 2 }));
  v.setProperty('--h-sign', frame({ line: '#2A1808', trim: '#C08A4C', hi: '#A8733E', face: '#7C4F29', lo: '#5A3618' }));
  v.setProperty('--h-buy', frame({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }));
  v.setProperty('--h-org', frame({ line: '#4A2402', trim: '#FFE9C8', hi: '#FFC88A', face: '#FF9A2E', lo: '#C85E0A', lip: 3 }));
  v.setProperty('--h-blue', frame({ line: '#061C4A', trim: '#DDF2FF', hi: '#A8E0FF', face: '#4CB4FF', lo: '#1C64D8', lip: 3 }));
  v.setProperty('--h-purp', frame({ line: '#1E1650', trim: '#E4E0FF', hi: '#A89CF0', face: '#6A5ACD', lo: '#4A3CA8', lip: 3 }));   /* brief 074 r2: PAUSE */
  v.setProperty('--h-red', frame({ line: '#3A0612', trim: '#FFFFFF', hi: '#FF8AA4', face: '#FF3C6E', lo: '#B81A44', lip: 3 }));
  v.setProperty('--h-bossp', frame({ line: '#05070F', trim: '#FF3C6E', hi: '#5A1428', face: '#2A0A16', lo: '#16040A' }));
  v.setProperty('--h-boss1', frame({ line: '#05070F', trim: '#FF9A2E', hi: '#6A300A', face: '#2E1606', lo: '#180A03' }));
  v.setProperty('--h-boss2', frame({ line: '#05070F', trim: '#B06CFF', hi: '#3E1E78', face: '#1E0F40', lo: '#0F0722' }));
  v.setProperty('--h-tile', frame({ line: '#05070F', trim: '#FFC440', hi: '#3A4C8C', face: '#24336A', lo: '#131C40', lip: 1 }));
  v.setProperty('--h-trough', frame({ line: '#05070F', trim: '#C8D4F0', hi: '#05070F', face: '#0A0E20', lo: '#0A0E20', lip: 0 }));
  v.setProperty('--h-wood', wood(19));
  var COIN = coinFrames();

  /* ---------------------------------------------------------------- build */
  var el = {}, H = window.HUD = { ready: false, el: el };
  function btn(cls, k, par) { var b = mk('div', 'h-pl h-btn h-sh ' + cls, par || root); b.setAttribute('data-k', k); return b; }
  function press(node, fn) { node.addEventListener('pointerdown', function (e) { e.preventDefault(); node.classList.add('press'); setTimeout(function () { node.classList.remove('press'); }, 110); fn(e); }); }
  function again(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  /* captain chip */
  el.chip = mk('div', 'h-pl h-chip', root); el.face = mk('div', 'h-face', el.chip); el.faceCv = cv(28, 28); el.face.appendChild(el.faceCv);
  el.lv = mk('div', 'h-lv h-o2', el.chip); mk('i', '', el.lv, 'LV'); el.lvN = mk('b', '', el.lv, '1');
  el.xp = mk('div', 'h-xp', el.chip); el.xpU = mk('u', '', el.xp); el.xpS = mk('s', 'h-o2', el.xp, '');
  el.lvup = mk('div', 'h-lvup h-o', root, 'LEVEL UP!');
  function drawFace() { var P = window.PEOPLE; if (!P || !P.ready) return; P.ready(function () { try { var x = el.faceCv.getContext('2d'); x.clearRect(0, 0, 28, 28); P.draw(x, P.avatar(), 0, 0, { size: 'bust' }); } catch (e) { console.error('hud face', e); } }); }
  drawFace();
  el.goal = mk('div', 'h-pl h-goal h-o2', root); el.goalI = mk('i', '', el.goal, 'NEXT:'); el.goalT = mk('span', '', el.goal, '');

  /* plate */
  el.plate = mk('div', 'h-pl h-plate', root); el.sea = mk('div', 'h-sea', el.plate, 'SEA 1'); el.wave = mk('div', 'h-wave h-o', el.plate, 'WAVE 1');
  el.sub = mk('div', 'h-sub h-o2', el.plate); el.best = mk('div', 'h-best', el.sub, 'BEST 0'); el.bin = mk('div', 'h-bin', el.sub); el.binT = mk('span', '', el.bin, 'BOSS IN'); el.pips = [0, 1, 2, 3].map(function () { return mk('div', 'h-pip', el.bin); });
  el.bname = mk('div', 'h-bname h-o', el.plate, ''); el.bstage = mk('div', 'h-bstage', el.plate, 'STAGE I'); el.bbar = mk('div', 'h-bbar', el.plate); el.bE = mk('em', '', el.bbar); el.bU = mk('u', '', el.bbar); el.bpips = mk('div', 'h-bpips', el.plate); el.bp = []; el.clip = mk('div', 'h-clip', root); el.brk = mk('div', 'h-brk h-o', el.plate, 'BREAK!');

  /* toggles */
  el.auto = btn('h-auto', 'auto'); el.autoT = mk('span', '', el.auto, 'AUTO');
  press(el.auto, function () { SL.setAuto(!SL.state().auto); });
  /* [317-B2] AUTO is LOCKED for a new player until the first boss falls (a padlock; a tap says why); AUTO UNLOCKED is its own small reward moment */
  el.autoLk = iconEl('lock', el.auto); el.autoLk.className = 'x-alk'; el.autoTip = mk('div', 'h-pl x-atip h-o2', root, 'BEAT THE WARDEN TO UNLOCK AUTO');
  var tipT = 0; SL.on('autolocked', function () { again(el.autoTip, 'on'); clearTimeout(tipT); tipT = setTimeout(function () { el.autoTip.classList.remove('on'); }, 1800); again(el.auto, 'shake'); });
  SL.on('autounlock', function () { var m = mk('div', 'x-aun', root), rays = mk('div', 'x-aun-r', m), pl = mk('div', 'h-pl x-aun-p', m); mk('div', 'x-aun-k h-o2', pl, 'NEW!'); mk('div', 'x-aun-t h-o', pl, 'AUTO UNLOCKED'); mk('div', 'x-aun-s h-o2', pl, 'YOUR CARDS FIRE BY THEMSELVES');
    var a = rectOf(el.auto), dx = a.x + a.w / 2 - 640, dy = a.y + a.h / 2 - 300;
    setTimeout(function () { m.classList.add('fly'); m.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px) scale(.12)'; }, 1900);
    setTimeout(function () { if (m.parentNode) m.parentNode.removeChild(m); again(el.auto, 'land'); }, 2350); });
  el.spd = btn('h-spd', 'speed'); iconEl('chev', el.spd); el.spdT = mk('span', '', el.spd, '1x');
  press(el.spd, function () { SL.setSpeed(SL.state().speed === 2 ? 1 : 2); });

  /* coins */
  el.coins = mk('div', 'h-pl h-coins', root); el.coinCv = cv(13, 13); el.coins.appendChild(el.coinCv); el.cn = mk('div', 'h-cn h-o', el.coins, '0');
  /* the one test control (owner, brief 067): the rest gap preset, also on keys 1/2/3. Top-right corner of the fight band */
  el.gap = mk('div', 'h-gap', root); mk('b', '', el.gap, 'GAP:'); el.gb = {};
  ['NEAR', 'MID', 'FAR'].forEach(function (n) { var b = mk('div', 'h-tb', el.gap, n); b.setAttribute('data-k', 'gap-' + n.toLowerCase()); press(b, function () { if (SL.setGap) SL.setGap(n); }); el.gb[n] = b; });

  /* HP */
  el.hp = mk('div', 'h-hp', root); el.hpl = mk('div', 'h-hpl h-o2', el.hp); iconEl('heart', el.hpl); el.hpn = mk('span', 'h-hpn', el.hpl, 'CAPTAIN'); el.ls = mk('span', 'h-ls', el.hpl, 'LAST STAND +50%');
  el.bar = mk('div', 'h-bar', el.hp); var barIn = mk('div', '', el.bar); el.hpE = mk('em', '', barIn); el.hpU = mk('u', '', barIn); el.hpB = mk('b', 'h-o', el.bar, '');

  /* cards */
  el.cards = [0, 1, 2, 3].map(function (i) { var c = btn('h-card', 'card' + i); c.style.left = (306 + i * 242) + 'px';   /* four wide cards, centred between the HP block and the right edge */
    var o = { el: c, pic: mk('div', 'pic', c), lit: mk('div', 'lit', c), slot: mk('div', 'slot', c, ''), nm: mk('div', 'nm h-o', c, ''), chg: mk('div', 'chg', c), tap: mk('div', 'tap', c, 'TAP'), tnow: mk('div', 'tnow h-o', c, 'TAP NOW!'), nw: mk('div', 'new h-o2', c, 'NEW'), q: mk('div', 'q', c, 'QUEUED'), sec: mk('div', 'sec h-o', c, ''), key: null, last: 0, rate: 0, lastT: 0 };
    o.chgU = mk('u', '', o.chg);
    press(c, function () { var r = SL.tap(i); if (r === 'notready') { var st = SL.state().cards[i], left = SL.secondsLeft ? SL.secondsLeft(i) : (o.rate > 0 ? (1 - st.charge) / o.rate : 0); o.sec.textContent = left > 0 ? Math.max(1, Math.ceil(left)) + 's' : '...'; again(c, 'shake'); setTimeout(function () { c.classList.remove('shake'); }, 620); } idleT = 0; el.hand.classList.remove('on'); });
    return o; });

  var fruitTip = mk('div', 'h-pl x-atip x-fruit-tip h-o2', root, 'EAT A FRUIT TO USE THIS SLOT'), fruitTimer;
  fruitTip.setAttribute('role', 'status');
  SL.on('locked', function (ev) {
    if (ev.i !== 2) return;
    again(fruitTip, 'on'); clearTimeout(fruitTimer);
    fruitTimer = setTimeout(function () { fruitTip.classList.remove('on'); }, 1800);
  });

  /* dock */
  el.dock = mk('div', 'h-dock', root); el.tabs = {};
  /* brief 076: JOBS became FISHING (open, no padlock): it opens the existing fishing page in a layer (hud-extra.js, H.openFishing) */
  [['home', 'HOME', 'WAVE 10'], ['fight', 'FIGHT', 'HERE!'], ['fishing', 'FISHING', ''], ['rerolls', 'REROLLS', 'BEAT BOSS'], ['train', 'TRAIN', 'WAVE 20'], ['more', 'MORE', 'WAVE 10']].forEach(function (t, i) {
    var open = t[0] === 'fight' || t[0] === 'fishing';
    var tab = mk('div', 'h-tab' + (t[0] === 'fight' ? ' lit' : open ? '' : ' lock'), el.dock); tab.style.left = (8 + i * 212) + 'px'; tab.setAttribute('data-k', 'nav-' + t[0]);
    var tf = mk('div', 'h-tf', tab); iconEl(t[0], tf, !open); var lab = mk('span', '', tf, t[1]), flipT = 0; if (!open) { var lk = iconEl('lock', tab); lk.className = 'lk'; }
    if (t[0] === 'fishing') { press(tab, function () { if (H.openFishing) H.openFishing(); }); el.tabs[t[0]] = tab; return; }
    press(tab, function () { lab.textContent = t[2]; again(tab, 'flip'); clearTimeout(flipT); flipT = setTimeout(function () { lab.textContent = t[1]; tab.classList.remove('flip'); }, 1200); });   /* the answer is on the tab itself: no sign over the fight */
    el.tabs[t[0]] = tab; });

  /* moments */
  el.rib = mk('div', 'h-rib', root); el.warn = mk('div', 'h-warn h-o', root); el.warnT = mk('span', '', el.warn, 'BOSS!'); 
  el.hand = mk('div', 'h-hand', root); var hc = iconEl('hand', el.hand); hc.style.width = '51px'; hc.style.height = '54px';
  var INS = SL.insets || { top: 92, bottom: 204 }; el.rib.style.top = '120px'; el.warn.style.top = '120px';   /* brief 074: start at y 120, under the MODES button (y 84-114) */

  /* ---------------------------------------------------------------- geometry */
  var kFit = 1;
  function fit() { if (!fightCv) return; var p = root.offsetParent || document.body, pr = p.getBoundingClientRect(), r = fightCv.getBoundingClientRect(), pk = pr.width / (p.offsetWidth || pr.width) || 1;
    var k = (r.width / 1280) / pk, x = (r.left - pr.left) / pk, y = (r.top - pr.top) / pk; kFit = r.width / 1280;
    if (Math.abs(k - 1) < 0.002 && Math.abs(x) < 0.5 && Math.abs(y) < 0.5) { root.style.transform = ''; root.style.left = '0'; root.style.top = '0'; } else { root.style.left = x + 'px'; root.style.top = y + 'px'; root.style.transform = 'scale(' + k + ')'; } }
  H.fit = fit; fit(); addEventListener('resize', fit); setInterval(fit, 1000);
  function rectOf(n) { var a = root.getBoundingClientRect(), r = n.getBoundingClientRect(), k = a.width / 1280 || 1; return { x: (r.left - a.left) / k, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k }; }
  H.target = function (name) { var n = name === 'coins' ? el.coinCv : name === 'xp' ? el.xp : (el[name] || el.coins), r = rectOf(n); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
  H.rects = function () { var o = {}; Array.prototype.forEach.call(root.querySelectorAll('[data-k]'), function (n) { o[n.getAttribute('data-k')] = rectOf(n); }); return o; };
  /* how much of the stage the frame covers: the union of the solid widgets, counted on a 2 px grid */
  H.cover = function () { var W = 640, Hh = 360, g = new Uint8Array(W * Hh), list = [el.chip, el.goal, el.plate, el.auto, el.spd, el.coins].concat([el.gap, el.hpl, el.bar, el.dock]).concat(Array.prototype.slice.call(root.querySelectorAll('.h-tf'))).concat(el.cards.map(function (c) { return c.el; })), n = 0;
    list.forEach(function (e) { var r = rectOf(e), x0 = Math.max(0, Math.round(r.x / 2)), x1 = Math.min(W, Math.round((r.x + r.w) / 2)), y0 = Math.max(0, Math.round(r.y / 2)), y1 = Math.min(Hh, Math.round((r.y + r.h) / 2)); for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) g[y * W + x] = 1; });
    for (var i = 0; i < g.length; i++) n += g[i]; return +(n / g.length * 100).toFixed(1); };

  /* ---------------------------------------------------------------- coins that fly to the counter */
  var shown = (SL.state && SL.state().coins) || 0, owed = 0, flies = [], bigT = 0;   /* brief 281 P2: start at the wallet (the shared Beli), not at 0, so the plate does not count up on every visit */
  function spawnFly(x0, y0, tg, n, delay, big, up) { var c = cv(13, 13), e = mk('div', 'h-fly', root); c.style.width = '39px'; c.style.height = '39px'; c.getContext('2d').drawImage(COIN[0], 0, 0); e.appendChild(c);
    flies.push({ e: e, c: c, x0: x0, y0: y0, x1: tg.x, y1: tg.y, t: delay, dur: 0.5 + Math.random() * 0.14, n: n, f: Math.random() * 6, up: up, big: big, sq: -1 }); }
  function flyCoins(d) { var n = d.n || 1, k = Math.max(1, Math.min(7, Math.round(Math.sqrt(n) / 1.6))), per = n / k, tg = H.target('coins');
    for (var i = 0; i < k; i++) spawnFly((d.x || 640) + (Math.random() - .5) * 50, (d.y || 400) + (Math.random() - .5) * 30, tg, per, -i * 0.05 - Math.random() * 0.04, n >= 60, 90 + Math.random() * 90); owed += n; }
  function stepFlies(dt) { for (var i = flies.length - 1; i >= 0; i--) { var f = flies[i]; f.t += dt; if (f.t < 0) { f.e.style.display = 'none'; continue; } f.e.style.display = '';
      var u = Math.min(1, f.t / f.dur), q = u * u * (3 - 2 * u), x = f.x0 + (f.x1 - f.x0) * q, y = f.y0 + (f.y1 - f.y0) * q - Math.sin(u * Math.PI) * f.up * (1 - u * .5);
      f.e.style.transform = 'translate(' + Math.round(x - 19) + 'px,' + Math.round(y - 19) + 'px)';
      var sq = Math.round((0.62 + 0.38 * Math.abs(Math.cos(f.t * 13 + f.f))) * 13) / 13; if (sq !== f.sq) { f.sq = sq; f.c.style.transform = 'scaleX(' + sq + ')'; }   /* the spin only squashes the one coin: it never turns into another shape */
      if (u >= 1) { root.removeChild(f.e); flies.splice(i, 1); shown += f.n; owed -= f.n; again(el.coins, 'pop'); if (f.big && bigT <= 0) { again(el.coins, 'big'); bigT = 0.8; } } } }
  function xpc(n) { n = Math.round(n); if (n < 1e5) return String(n); var u = ['K', 'M', 'B', 'T', 'Q'], i = -1; while (n >= 1000 && i < 4) { n /= 1000; i++; } return (n >= 100 ? Math.round(n) : n.toFixed(1)) + u[i]; }
  function fmt(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------------------------------------------------------------- events */
  var idleT = 0, lastWave = 0, coinSpin = 0;
  SL.on('coin', flyCoins);
  SL.on('levelup', function (d) { again(el.chip, 'up'); el.lvup.textContent = 'LEVEL ' + d.lv + '!'; again(el.lvup, 'on'); again(el.hp, 'heal'); });
  function ribbon(txt, bad) { el.rib.textContent = txt; el.rib.classList.toggle('bad', !!bad); again(el.rib, 'on'); }
  SL.on('cleared', function (d) { ribbon('WAVE ' + d.n + ' CLEARED'); });
  SL.on('boss_in', function (d) { el.warnT.textContent = 'BOSS: ' + (d.name || ''); again(el.warn, 'on'); });
  SL.on('boss_dead', function () { ribbon('BOSS DOWN!'); shatter(Math.max(0, bossSeg)); plateFalls(Math.max(0, bossSeg)); });
  SL.on('hurt', function () { again(el.hp, 'hit'); });
  var swT = 0; SL.on('secondwind', function () { again(el.hp, 'heal'); el.hpn.textContent = 'SECOND WIND!'; el.hpn.classList.add('sw'); clearTimeout(swT); swT = setTimeout(function () { el.hpn.textContent = 'CAPTAIN'; el.hpn.classList.remove('sw'); }, 1500); });
  SL.on('pushed', function () { ribbon('WAVE ' + SL.state().wave + ' AGAIN', true); });
  SL.on('card', function (d) { var c = el.cards[d.i]; if (!c) return; c.el.classList.remove('fire', 'kill'); again(c.el, d.form === 'kill' ? 'kill' : 'fire'); });   /* hit = white press flash, kill = gold burst around the card */
  SL.on('reward', function () { var tg = H.target('coins'); for (var i = 0; i < 24; i++) spawnFly(820 + Math.random() * 120, 380 + Math.random() * 60, tg, 0, -i * 0.035, true, 120 + Math.random() * 140); });   /* the shower: 24 coins, the number rolls as they land */

  /* ---------------------------------------------------------------- the frame loop: state -> widgets (only what changed) */
  var goalHold = 0, hpG = 0, hpHold = 0, bossSeg = -1, bFill = 1, bG = 0, bP = -1, bHold = 0, bits = [];
  var STC = [['#FF3C6E', '#FF9AB4'], ['#FF9A2E', '#FFD08A'], ['#B06CFF', '#DCC0FF']];
  function skull() { var c = cv(9, 8), x = c.getContext('2d'); ['.wwwwwww.', 'wwwwwwwww', 'wkkwwwkkw', 'wkkwwwkkw', 'wwwwkwwww', '.wwwwwww.', '.wkwkwkw.', '.wwwwwww.'].forEach(function (r, y) { for (var i = 0; i < 9; i++) { var ch = r.charAt(i); if (ch !== '.') { x.fillStyle = ch === 'w' ? '#F4F8FF' : '#05070F'; x.fillRect(i, y, 1, 1); } } }); return c; }
  /* a stage falls: its bar breaks into pieces that drop off the plate. They live in a box clipped to the top row, so nothing enters the fight band */
  function shatter(st) { var col = STC[st % 3]; for (var i = 0; i < 16; i++) { var e = mk('div', 'h-bit', el.clip), w = 12 + Math.floor(Math.random() * 5) * 4, h = 8 + Math.floor(Math.random() * 3) * 4; e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.background = Math.random() < 0.3 ? '#fff' : col[i % 2];
      bits.push({ e: e, x: 470 + i * 15 + Math.random() * 8, y: 42 + Math.random() * 16, vx: (Math.random() - .5) * 260, vy: -160 + Math.random() * 120, r: 0, vr: (Math.random() - .5) * 900, t: 0 }); } }
  function stepBits(dt) { for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.e.style.transform = 'translate(' + Math.round(b.x) + 'px,' + Math.round(b.y) + 'px) rotate(' + Math.round(b.r / 45) * 45 + 'deg)'; if (b.t > 0.7 || b.y > 100) { el.clip.removeChild(b.e); bits.splice(i, 1); } } }
  function plateFalls(st) { ['l', 'r'].forEach(function (side) { var h = mk('div', 'h-half ' + side, el.clip); h.style.borderImageSource = 'var(--h-boss' + (st % 3 === 0 ? 'p' : st % 3) + ')'; setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); }, 650); }); el.plate.classList.remove('back'); el.plate.style.visibility = 'hidden'; setTimeout(function () { el.plate.style.visibility = ''; again(el.plate, 'back'); }, 520); }
  var prev = {}, lastNow = performance.now(), goalWas = null;
  function set(node, key, val, fn) { if (prev[key] === val) return; prev[key] = val; fn(val); }
  function frameLoop(now) { var dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now; var s;
    try { s = SL.state(); } catch (e) { requestAnimationFrame(frameLoop); return; }
    if (!s) { requestAnimationFrame(frameLoop); return; }
    /* chip */
    set(0, 'lv', s.lv, function (x) { el.lvN.textContent = x; });
    set(0, 'xp', Math.round(100 * s.xp / Math.max(1, s.xpMax)), function (x) { el.xpU.style.width = x + '%'; });
    set(0, 'xps', xpc(s.xp) + '/' + xpc(s.xpMax), function (x) { el.xpS.textContent = x; });   /* [317-5a] a high level's XP in short form (4.3T, not 15 digits) */
    /* [317-F3] the goal ladder: a met goal shows DONE! for 1.4 s, then the NEXT one slides in (never a met goal left on screen) */
    if (goalHold > 0) { goalHold -= dt; if (goalHold <= 0) { el.goalI.textContent = 'NEXT:'; el.goal.classList.remove('met'); prev.goal = goalWas = s.goal || ''; el.goalT.textContent = goalWas; again(el.goal, 'new'); } }
    if (goalHold <= 0 && !root.classList.contains('c2-out') && !root.classList.contains('c2-on')) set(0, 'goal', s.goal || '',   /* a goal met under the chest reveal is shown DONE! when the HUD is back */ function (x) { if (goalWas && x && x !== goalWas) { el.goalI.textContent = 'DONE!'; el.goalT.textContent = goalWas; el.goal.classList.remove('new'); again(el.goal, 'met'); goalHold = 1.4; goalWas = x; return; } el.goalT.textContent = x; if (goalWas) again(el.goal, 'new'); goalWas = x; });
    /* plate */
    var boss = s.boss;
    set(0, 'bossOn', !!boss, function (x) { el.plate.classList.toggle('boss', x); });
    if (boss) { set(0, 'bname', boss.name, function (x) { el.bname.textContent = x; el.bname.classList.toggle('long', String(x).length > 13); });
      if (el.bp.length !== boss.segs) { el.bpips.innerHTML = ''; el.bp = []; for (var q = 0; q < boss.segs; q++) { var pp = mk('div', 'h-bp', el.bpips); pp.appendChild(skull()); el.bp.push(pp); } bossSeg = -1; }
      /* STAGES (owner, entry 103): one thick bar for the stage being fought, pips for the stages, frame colour and word per stage */
      var sgI = Math.max(0, Math.min(boss.segs - 1, boss.seg || 0)), per = boss.max / boss.segs, lo = boss.max - (sgI + 1) * per, f = Math.max(0, Math.min(1, (boss.hp - lo) / per));
      if (bossSeg !== sgI) { if (bossSeg >= 0 && sgI > bossSeg) { shatter(bossSeg); again(el.plate, 'shk'); } bFill = 0; bG = 0; bP = -1; bossSeg = sgI; el.plate.setAttribute('data-st', sgI % 3); el.bstage.textContent = 'STAGE ' + (['I', 'II', 'III', 'IV', 'V'][sgI] || (sgI + 1));
        el.bp.forEach(function (p, i) { p.classList.toggle('dead', i < sgI); p.classList.toggle('cur', i === sgI); }); }
      bFill = Math.min(1, bFill + dt / 0.4); var pc = boss.breakOpen ? 100 : Math.round(f * 100 * bFill);
      if (pc !== bP) { if (pc < bP) bHold = 0.3; bP = pc; el.bU.style.width = pc + '%'; } if (bG < pc) bG = pc; if (bHold > 0) bHold -= dt; else if (bG > pc) bG = Math.max(pc, bG - 140 * dt); set(0, 'bg', Math.round(bG), function (x) { el.bE.style.width = x + '%'; });
      set(0, 'brk', !!boss.breakOpen, function (x) { el.plate.classList.toggle('brk', x); });
    } else { bossSeg = -1; set(0, 'brk', false, function () { el.plate.classList.remove('brk'); });
      set(0, 'sea', s.sea, function (x) { el.sea.textContent = 'SEA ' + x; });
      set(0, 'wave', s.wave, function (x) { el.wave.textContent = 'WAVE ' + x; if (lastWave) again(el.wave, 'tick'); lastWave = x; });
      set(0, 'best', s.best, function (x) { el.best.textContent = 'BEST ' + x; });
      set(0, 'bin', s.bossIn, function (x) { el.binT.innerHTML = x > 0 ? 'BOSS IN <b>' + x + '</b>' : 'BOSS NEXT!'; el.pips.forEach(function (p, i) { p.classList.toggle('on', i < 5 - x); p.style.display = i < 4 ? '' : 'none'; }); el.bin.classList.toggle('now', x <= 1); }); }
    /* toggles */
    set(0, 'auto', !!s.auto, function (x) { el.auto.classList.toggle('man', !x); el.autoT.textContent = x ? 'AUTO' : 'MANUAL'; });
    set(0, 'alock', !!s.autoLocked, function (x) { el.auto.classList.toggle('lock', x); if (x) el.autoT.textContent = 'AUTO'; else el.autoT.textContent = s.auto ? 'AUTO' : 'MANUAL'; });   /* [317-B2] */
    set(0, 'tapped', (s.taps | 0) >= ((SL.knobs && SL.knobs.tapHint) || 3), function (x) { root.classList.toggle('x-tapped', x); });   /* [317-B2] after 3 taps only the pulse stays */
    set(0, 'spd', s.speed, function (x) { el.spd.classList.toggle('x2', x === 2); el.spdT.textContent = x + 'x'; });
    set(0, 'gap', s.gap, function (x) { ['NEAR', 'MID', 'FAR'].forEach(function (n) { el.gb[n].classList.toggle('on', n === x); }); });
    /* coins */
    stepFlies(dt); stepBits(dt); bigT -= dt; var want = s.coins - owed; if (shown > s.coins) shown = s.coins; if (Math.abs(want - shown) > 0.5 && flies.length === 0) shown += (want - shown) * Math.min(1, dt * 10); if (flies.length === 0 && Math.abs(want - shown) <= 0.5) shown = want;
    set(0, 'cn', fmt(Math.max(0, shown)), function (x) { el.cn.textContent = x; });
    set(0, 'cf', 0, function (x) { var c = el.coinCv.getContext('2d'); c.clearRect(0, 0, 13, 13); c.drawImage(COIN[x], 0, 0); });
    /* HP */
    var hp = s.hero, pct = Math.max(0, Math.min(100, Math.round(100 * hp.hp / Math.max(1, hp.max))));
    set(0, 'hp', pct, function (x) { el.hpU.style.width = x + '%'; if (x < hpG) hpHold = 0.35; el.hp.classList.toggle('low', x < 30); });
    if (hpG < pct) hpG = pct; if (hpHold > 0) hpHold -= dt; else if (hpG > pct) hpG = Math.max(pct, hpG - 90 * dt); set(0, 'hpg', Math.round(hpG), function (x) { el.hpE.style.width = x + '%'; });
    set(0, 'hpt', Math.max(0, Math.round(hp.hp)) + ' / ' + hp.max, function (x) { el.hpB.textContent = x; });
    set(0, 'ls', !!hp.lastStand, function (x) { el.hp.classList.toggle('ls', x); });
    /* cards */
    var firstReady = -1;   /* finish (boss BREAK only): gold rim and a soft pulse on every ready card, no word (owner, entry 102) */
    s.cards.forEach(function (c, i) { var o = el.cards[i]; if (!o) return; var P = 'c' + i;
      set(0, P + 'k', c.key + '|' + c.word + '|' + c.slot + '|' + (c.pic ? c.pic.length : 0), function () { o.lit.style.backgroundImage = o.pic.style.backgroundImage = c.pic ? 'url(' + c.pic + ')' : 'url(' + HERE + 'hud-card-' + (PIC[(c.word || '').toLowerCase()] || PIC[c.key] || guess(c)) + '.png)';   /* brief 086: an m4 weapon brings its own picture (c.pic) */ o.slot.textContent = c.slot; o.nm.textContent = c.word || c.name; o.nm.style.fontSize = (c.word || c.name || '').length > 9 ? '22px' : ''; });
      var ch = Math.max(0, Math.min(1, c.charge)); if (ch > o.last && now > o.lastT) o.rate = o.rate * 0.8 + 0.2 * ((ch - o.last) / Math.max(0.001, (now - o.lastT) / 1000)); o.last = ch; o.lastT = now;
      set(0, P + 'c', Math.round(ch * 72), function (x) { o.chgU.style.width = (x / 72 * 100) + '%'; o.lit.style.height = x + 'px'; o.el.classList.toggle('chg1', x >= 4); });
      set(0, P + 'h', ch >= 0.9 && !c.ready, function (x) { o.el.classList.toggle('hot', x); });
      set(0, P + 'r', !!c.ready, function (x) { o.el.classList.toggle('rdy', x); });
      set(0, P + 'f', !!(c.finish && c.ready), function (x) { o.el.classList.toggle('fin', x); });
      set(0, P + 'q', !!c.queued, function (x) { o.el.classList.toggle('q', x); });
      set(0, P + 'n', !!c.isNew, function (x) { o.el.classList.toggle('new', x); });
      set(0, P + 'L', !!c.locked, function (x) { o.el.classList.toggle('lock', x); });   /* brief 307-A: no fruit rolled yet: an empty socket (never charges, never fires) */
      set(0, P + 'm', !s.auto, function (x) { o.el.classList.toggle('man', x); });
      if (c.ready && !c.locked && firstReady < 0) firstReady = i; });
    /* [317-B2] TAP on the FIRST ready card only (MANUAL); in the Warden's BREAK, TAP NOW! on the card that ends it */
    var brk = !!(boss && boss.breakOpen && !s.auto);
    el.cards.forEach(function (o, i) { set(0, 'c' + i + 't1', i === firstReady && !s.auto, function (x) { o.el.classList.toggle('tp1', x); }); set(0, 'c' + i + 'tn', brk && i === firstReady, function (x) { o.el.classList.toggle('tn', x); }); });
    /* the pointing hand: MANUAL, a card ready, nothing tapped for 6 s */
    if (!s.auto && firstReady >= 0) { idleT += dt; if (s.clip) el.hand.classList.remove('on'); else if (idleT > 6) { var r = rectOf(el.cards[firstReady].el); el.hand.style.left = (r.x + r.w - 40) + 'px'; el.hand.style.top = (r.y + r.h - 46) + 'px'; el.hand.classList.add('on'); } } else { idleT = 0; el.hand.classList.remove('on'); }
    requestAnimationFrame(frameLoop); }
  var PIC = { tide: 'tide', breaker: 'tide', keel: 'keel', smoke: 'smoke', smokefan: 'smoke', moon: 'moon', moonwell: 'moon', sky: 'sky', skyfire: 'sky', wire: 'wire', snuff: 'snuff', lantern: 'snuff', beacon: 'beacon', lighthouse: 'beacon', forge: 'forge', wolves: 'wolves', pack: 'wolves', whale: 'whale' };
  function guess(c) { var t = ((c.key || '') + ' ' + (c.name || '') + ' ' + (c.word || '')).toLowerCase(), k; for (k in PIC) if (t.indexOf(k) >= 0) return PIC[k]; return { WEAPON: 'keel', STYLE: 'smoke', FRUIT: 'moon', ULTIMATE: 'sky' }[c.slot] || 'keel'; }
  ['keel', 'smoke', 'moon', 'sky', 'tide', 'wire', 'snuff', 'beacon', 'forge', 'wolves', 'whale'].forEach(function (k) { var im = new Image(); im.src = HERE + 'hud-card-' + k + '.png'; });
  function boot() { fit(); H.ready = true; requestAnimationFrame(frameLoop); }
  if (document.fonts && document.fonts.load) document.fonts.load("28px 'Jersey 25'").then(boot, boot); else boot();
})();
