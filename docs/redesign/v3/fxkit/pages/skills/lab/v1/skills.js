/* SKILLS page: the captain's loadout (the fight's four card slots) and the shelf of skills behind each slot.
   window.PAGE_SKILLS = { open(stage, opt), SK (the list), test }.  Written 2026-12-17 (round 266, brief: docs/briefs/266-ROUND.md).
   - REAL skills (real: 1) are the fight's own cards (fight/lab/slice2/slice.js CARD): their numbers are slice.js's (power at LV 1, sec, spread pct),
     their preview is the fight's own clip filmed by lab/rec/record.js with that power, their picture is the fight card's own hud-card-*.png.
   - INVENTED skills (real: 0) are the TikTok "not in the game" films (trailer/skill-a..e); their numbers are the PROPOSAL in NOTES.md, in fight units.
   - Locked skills play their film up to the mega moment, then freeze under chains with how you get them (the tease).
   PLAYER.skills = { loadout: { WEAPON, STYLE, FRUIT, ULTIMATE }, fleetBossWins } (added here, not in shared/state.js: this page is its only reader). */
(function () {
  'use strict';
  var SLOTS = ['WEAPON', 'STYLE', 'FRUIT', 'ULTIMATE'];
  var RN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  var RC = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'];     /* CALAMITY = teal light on abyss navy (the house rule) */
  var RTXT = ['#1A1E2C', '#0A2616', '#061C4A', '#FFFFFF', '#2C1606', '#FFFFFF', '#19D3C5'], RBG = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#0B1026'];
  var HUD = '../fight/lab/slice2/hud-card-', SFX = '../../../sfx/final/';
  /* id, name, word (the card's word), slot, rarity, real, hits, damage (front foe, one cast, LV 1), recharge s, reach, one line, and for locked ones: how + the tease cut (s) */
  var SK = [
    { id: 'keel', name: 'KEEL BREAKER', word: 'KEEL', slot: 'WEAPON', r: 0, real: 1, dmg: 150, hits: 1, sec: 6, reach: 'SPLASH 50%', line: 'A plank-cracking slam. Neighbours take half.' },
    { id: 'snuff', name: 'LANTERN SNUFF', word: 'SNUFF', slot: 'WEAPON', r: 1, real: 1, dmg: 160, hits: 1, sec: 10, reach: 'LINE 70%', line: 'One cut in the dark runs down the line.' },
    { id: 'guillotine', name: 'TIDAL GUILLOTINE', word: 'GUILLOTINE', slot: 'WEAPON', r: 4, real: 0, dmg: 420, hits: 1, sec: 14, reach: 'LINE 100%', line: 'One cut splits the sea, and the line.', how: ['BOSS DROP', 'HARBOUR WARDEN, SEA 3+'], cut: 1.5 },
    { id: 'double', name: 'DOUBLE OR DROWN', word: 'DOUBLE', slot: 'WEAPON', r: 4, real: 0, dmg: 1023, hits: 10, sec: 15, reach: 'ONE FOE', line: 'Every hit doubles the next one: 1, 2, 4 ... 512.', how: ['CRAFT IT', '3 RARE WEAPON SKILLS'], cut: 2.9, v916: 1 },
    { id: 'mega', name: 'MEGALODON', word: 'MEGALODON', slot: 'WEAPON', r: 5, real: 0, dmg: 700, hits: 7, sec: 20, reach: 'FRONT + HOPS', line: 'Six sharks bite. Then the big jaws close.', how: ['DEEP-SEA CHEST', "OR KRAKEN'S CHEST"], cut: 2.45 },
    { id: 'smoke', name: 'SMOKE FAN', word: 'SMOKE', slot: 'STYLE', r: 0, real: 1, dmg: 130, hits: 7, sec: 9, reach: 'CHAIN 60%', line: 'Six shots hop through the smoke.' },
    { id: 'forge', name: 'FORGE FLOOR', word: 'FORGE', slot: 'STYLE', r: 3, real: 1, dmg: 150, hits: 1, sec: 10, reach: 'ALL 80%', line: 'The deck turns to a forge under them.' },
    { id: 'lightsout', name: 'LIGHTS OUT', word: 'LIGHTS OUT', slot: 'STYLE', r: 3, real: 0, dmg: 470, hits: 4, sec: 14, reach: 'ALL ON LAST', line: 'The lanterns die. Three cuts in the dark.' },
    { id: 'echoes', name: 'ECHOES OF THE DROWNED', word: 'ECHOES', slot: 'STYLE', r: 5, real: 0, dmg: 456, hits: 6, sec: 18, reach: 'ONE FOE', line: 'Six drowned captains copy your swing.', how: ['BATTLE PASS', 'TIER 30'], cut: 2.5, v916: 1 },
    { id: 'moon', name: 'MOONWELL', word: 'MOON', slot: 'FRUIT', r: 1, real: 1, dmg: 120, hits: 1, sec: 13, reach: 'ALL 80%', line: 'The moon splits. Both halves fall.' },
    { id: 'wire', name: 'LIVE WIRE', word: 'WIRE', slot: 'FRUIT', r: 2, real: 1, dmg: 160, hits: 1, sec: 10, reach: 'CHAIN 70%', line: 'Lightning jumps from foe to foe.' },
    { id: 'beacon', name: 'LIGHTHOUSE', word: 'BEACON', slot: 'FRUIT', r: 2, real: 1, dmg: 170, hits: 1, sec: 10, reach: 'LINE 70%', line: 'A lighthouse beam burns down the line.' },
    { id: 'anchor', name: 'ANCHOR RAIN', word: 'ANCHORS', slot: 'FRUIT', r: 3, real: 0, dmg: 670, hits: 15, sec: 18, reach: 'RANDOM + BIG', line: 'Anchors rain down. Then THE BIG ONE.' },
    { id: 'bottle', name: 'STORM IN A BOTTLE', word: 'BOTTLE', slot: 'FRUIT', r: 4, real: 0, dmg: 580, hits: 9, sec: 18, reach: 'ALL ON LAST', line: 'The boarders, corked in a bottle storm.', how: ['DIAMOND CHEST', 'OR BETTER'], cut: 2.5 },
    { id: 'door', name: 'THE SEVENTH DOOR', word: 'DOOR', slot: 'FRUIT', r: 5, real: 0, dmg: 777, hits: 7, sec: 20, reach: 'UP TO 7', line: 'A door opens and pulls seven through.', how: ['BEAT 7 BOSSES', 'YOU BEAT {boss}'], cut: 2.0 },
    { id: 'moonfall', name: 'MOONFALL', word: 'MOONFALL', slot: 'FRUIT', r: 5, real: 0, dmg: 740, hits: 7, sec: 22, reach: 'ALL ON LAST', line: 'You harpoon the moon and pull it down.', how: ['RUBY CHEST', 'OR BETTER'], cut: 2.45 },
    { id: 'sky', name: 'SKYFIRE SALUTE', word: 'SKYFIRE', slot: 'ULTIMATE', r: 1, real: 1, dmg: 600, hits: 1, sec: 26, reach: 'ALL 100%', line: 'Fireworks rain on every boarder.' },
    { id: 'tide', name: 'TIDE BREAKER', word: 'TIDE', slot: 'ULTIMATE', r: 3, real: 1, dmg: 600, hits: 6, sec: 26, reach: 'ALL 100%', line: 'Six cuts and a wave.' },
    { id: 'fleet', name: 'GHOST FLEET', word: 'GHOST FLEET', slot: 'ULTIMATE', r: 5, real: 0, dmg: 1200, hits: 11, sec: 28, reach: 'STACKS x10', line: 'Ghost ships fire. Every shot stacks the broadside.' },
    { id: 'awake', name: 'GHOST FLEET: AWAKENED', word: 'AWAKENED', slot: 'ULTIMATE', r: 6, real: 0, dmg: 1680, hits: 13, sec: 30, reach: 'RAM: ALL', line: 'The fleet becomes one flagship and rams.', how: ['AWAKEN GHOST FLEET', 'WIN 10 BOSSES WITH IT: {fleet}/10'], cut: 2.1 },
    { id: 'sea', name: 'THE SEA STANDS UP', word: 'THE SEA', slot: 'ULTIMATE', r: 6, real: 0, dmg: 900, hits: 1, sec: 34, reach: 'ALL + PUSH', line: 'The ocean stands up and falls on them.', how: ["KRAKEN'S CHEST", 'ONLY'], cut: 2.45, v916: 1 }
  ];
  var BY = {}; SK.forEach(function (s) { BY[s.id] = s; s.pic = s.real ? HUD + s.id + '.png' : 'pics/' + s.id + '.png'; s.film = 'films/' + s.id; });
  var OWN0 = { keel: 1, snuff: 1, smoke: 1, forge: 1, lightsout: 1, moon: 1, wire: 1, beacon: 1, anchor: 1, sky: 1, tide: 1, fleet: 1 };

  var P = window.PLAYER || {}, ST, el = {}, cur = { slot: 'WEAPON', sel: null }, MUTE = false, playing = null, raf = 0, teaseT = 0, busy = false;
  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function snd(f, v) { if (MUTE || (P.settings && P.settings.sound === false)) return; try { var a = new Audio(SFX + f + '.webm'); a.volume = v || .35; var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function owned(s) { return !!(P.skills.owned[s.id]); }
  function how(s) { return (s.how || []).map(function (t) { return t.replace('{boss}', P.bossesBeaten || 0).replace('{fleet}', P.skills.fleetBossWins || 0); }); }
  function press(n, fn) { n.addEventListener('pointerdown', function (e) { e.preventDefault(); fn(e); }); }
  function again(n, c) { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); }

  /* ---------------------------------------------------------------- the place behind the plates: the dusk deck, code-drawn at 320 x 146 art px (x4) */
  function backdrop() {
    var W = 320, H = 146, c = cv(W, H), x = c.getContext('2d'), y, i;
    var bands = [[0, '#1E1638'], [14, '#2A1E48'], [30, '#3A2A5A'], [46, '#54345F'], [60, '#7A4A6A'], [72, '#A85E64'], [82, '#D88A5A'], [90, '#F0B070']];
    bands.forEach(function (b, k) { x.fillStyle = b[1]; x.fillRect(0, b[0], W, (bands[k + 1] ? bands[k + 1][0] : 96) - b[0]); });
    for (i = 0; i < 46; i++) { var sx = (i * 73 + 11) % W, sy = (i * 37 + 5) % 44; x.fillStyle = i % 5 ? '#6A5A96' : '#FFE8C0'; x.fillRect(sx, sy, 1, 1); }
    x.fillStyle = '#FFD890'; for (y = 0; y < 9; y++) { var hw = Math.round(Math.sqrt(81 - (9 - y) * (9 - y)) * 1.6); x.fillRect(250 - hw, 87 + y, hw * 2, 1); }
    x.fillStyle = '#3A5A8A'; x.fillRect(0, 96, W, 22); x.fillStyle = '#2E4A78'; x.fillRect(0, 108, W, 10);
    for (i = 0; i < 30; i++) { x.fillStyle = i % 3 ? '#5A7AAA' : '#FFC890'; x.fillRect((i * 47 + 9) % W, 98 + (i * 13) % 18, 4 + i % 5, 1); }
    x.fillStyle = '#F0C890'; for (i = 0; i < 6; i++) x.fillRect(236 + i * 3 - 2, 98 + i * 3, 30 - i * 4, 1);
    x.fillStyle = '#4A2E1A'; x.fillRect(0, 116, W, 3); x.fillStyle = '#9A6A3C'; x.fillRect(0, 116, W, 1);
    for (i = 0; i < W; i += 22) { x.fillStyle = '#6B4428'; x.fillRect(i, 116, 3, 10); }
    x.fillStyle = '#5A3A22'; x.fillRect(0, 126, W, 20); for (y = 126; y < H; y += 5) { x.fillStyle = '#4A2E18'; x.fillRect(0, y, W, 1); }
    for (i = 0; i < W; i += 37) { x.fillStyle = '#3A2412'; x.fillRect(i + (Math.floor(i / 37) % 2) * 15, 127, 1, 19); }
    x.fillStyle = 'rgba(8,8,24,.34)'; x.fillRect(0, 0, W, H);
    c.className = 'sk-bg'; return c;
  }
  function chainPic() { var c = cv(24, 14), x = c.getContext('2d'); x.fillStyle = '#05070F'; x.fillRect(0, 3, 24, 8); x.fillStyle = '#8A94A8'; x.fillRect(1, 4, 10, 6); x.fillRect(13, 5, 10, 4); x.fillStyle = '#C8D0DC'; x.fillRect(1, 4, 10, 1); x.fillRect(13, 5, 10, 1); x.fillStyle = '#05070F'; x.fillRect(4, 6, 4, 2); x.fillStyle = '#4A5468'; x.fillRect(1, 9, 10, 1); return 'url(' + c.toDataURL() + ')'; }
  function lockCv(par, w) { var s = SHELL.test.icon('lock'), c = cv(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); if (w) { c.style.width = w + 'px'; c.style.height = Math.round(w * s.height / s.width) + 'px'; } if (par) par.appendChild(c); return c; }
  function badge(r, k) { var c = cv(16 * k, 16 * k); RARITY.badge(c.getContext('2d'), r, 0, 0, k, { variant: 'A', size: 16 }); return c; }
  function rays(r) { var N = 75, c = cv(N, N), x = c.getContext('2d'), i, col = RC[r]; x.fillStyle = col;
    for (i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; for (var d = 10; d < 37; d++) { var w = Math.max(1, Math.round(d / 12)); x.fillRect(Math.round(37 + Math.cos(a) * d - w / 2), Math.round(37 + Math.sin(a) * d - w / 2), w, w); } } return c; }

  /* ---------------------------------------------------------------- build */
  function frames() { var F = SHELL.test.frame, v = el.root.style;
    v.setProperty('--sk-plate', F({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
    v.setProperty('--sk-screen', F({ line: '#05070F', trim: '#C8D4F0', hi: '#3A4C8C', face: '#1C2548', lo: '#10162E' }));
    v.setProperty('--sk-off', F({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 2 }));
    v.setProperty('--sk-cast', F({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
    v.setProperty('--sk-buy', F({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }));
    v.setProperty('--sk-red', F({ line: '#3A0612', trim: '#FFB4C8', hi: '#8A1A34', face: '#5A0A20', lo: '#3A0612', lip: 2 }));
    v.setProperty('--sk-tile', F({ line: '#05070F', trim: '#46527E', hi: '#24336A', face: '#0F1634', lo: '#0A1024', lip: 1 }));
    RC.forEach(function (c, i) { v.setProperty('--sk-t' + i, F({ line: '#05070F', trim: c, hi: i === 6 ? '#0B4F5E' : '#24336A', face: i === 6 ? '#0B1026' : '#131C40', lo: '#0A1024' })); }); }

  function build(stage) {
    var R = el.root = mk('div', '', stage); R.id = 'sk'; frames();
    R.appendChild(backdrop());
    el.row = mk('div', 'sk-row', R);
    /* shelf */
    var col = el.col = mk('div', 'sk-pl sk-col', el.row); el.head = mk('div', 'sk-head ink2', col, 'WEAPON SKILLS'); el.cnt = mk('div', 'sk-cnt', col, '');
    var tabs = mk('div', 'sk-tabs', col); el.tabs = {};
    SLOTS.forEach(function (s, i) { var t = mk('div', 'sk-tab', tabs); t.style.left = (i * 109) + 'px'; t.setAttribute('data-k', 'tab-' + s.toLowerCase()); mk('span', '', t, s === 'ULTIMATE' ? 'ULT' : s); el.tabs[s] = t; press(t, function () { tab(s, true); }); });
    el.grid = mk('div', 'sk-grid', col); el.more = mk('div', 'sk-more ink2', col, 'LOCKED SKILLS COME FROM CHESTS, BOSSES, CRAFTING AND THE BATTLE PASS.');
    /* screen */
    var pv = el.pv = mk('div', 'sk-pl sk-pv', el.row), scr = el.scr = mk('div', 'sk-scr', pv);
    el.vb = mk('video', 'vback', scr); el.v = mk('video', 'v169', scr);
    [el.v, el.vb].forEach(function (v) { v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; });
    el.tag = mk('div', 'sk-tag', scr, ''); el.wt = mk('div', 'sk-wipe t', scr); el.wb = mk('div', 'sk-wipe b', scr);
    var te = el.tease = mk('div', 'sk-tease', scr); mk('div', 'dim', te); var ch = chainPic(); ['a', 'b'].forEach(function (k) { var c = mk('div', 'ch ' + k, te); c.style.backgroundImage = ch; });
    var pl = mk('div', 'plate ink2', te); lockCv(pl, 48); el.tA = mk('div', 'a', pl, 'GET IT TO SEE THE END'); el.tB = mk('div', 'b', pl, '');
    /* numbers */
    var st = el.st = mk('div', 'sk-pl sk-st', el.row); el.stH = mk('div', 'hd', st, 'IN THE FIGHT'); el.stat = {};
    [['dmg', 'DAMAGE'], ['hits', 'HITS'], ['sec', 'RECHARGE'], ['reach', 'REACH']].forEach(function (p, i) { var b = mk('div', 'sk-stat', st); b.style.top = (32 + i * 86) + 'px'; mk('i', '', b, p[1]); el.stat[p[0]] = { box: b, v: mk('b', 'ink2', b, ''), d: mk('em', 'ink2', b, '') }; });
    /* name row + action */
    var nr = mk('div', 'sk-name', el.row); el.nm = mk('div', 'n ink', nr, ''); el.rw = mk('div', 'r', pv, ''); el.ln = mk('div', 'l ink2', nr, '');
    el.act = mk('div', 'sk-pl sk-act sk-sh sk-btn ink2', el.row, 'EQUIP'); el.act.setAttribute('data-k', 'equip');
    press(el.act, function () { if (el.act.classList.contains('eq')) equip(); });
    /* loadout */
    var lo = mk('div', 'sk-pl sk-lo', el.row); mk('div', 't ink2', lo, 'YOUR LOADOUT'); mk('div', 's', lo, 'THE FOUR CARDS YOU TAKE INTO THE FIGHT. TAP ONE TO CHANGE IT.');
    el.cards = {};
    SLOTS.forEach(function (s, i) { var c = mk('div', 'sk-pl sk-card sk-sh', el.row); c.style.left = (306 + i * 242) + 'px'; c.setAttribute('data-k', 'card-' + s.toLowerCase());
      var o = { el: c, pic: mk('div', 'pic', c), slot: mk('div', 'slot', c, s), nm: mk('div', 'nm ink2', c, ''), bar: mk('div', 'bar', c) }; o.u = mk('u', '', o.bar); el.cards[s] = o;
      press(c, function () { tab(s, true); }); });
    el.flash = mk('div', 'sk-flash', R);
  }

  /* ---------------------------------------------------------------- render */
  function cardSet(o, s) { o.pic.style.backgroundImage = 'url(' + s.pic + ')'; o.nm.textContent = s.word; o.nm.style.fontSize = s.word.length > 9 ? '24px' : ''; o.u.style.background = RC[s.r]; o.u.style.boxShadow = 'inset 0 2px 0 rgba(255,255,255,.55)'; }
  function renderCards() { SLOTS.forEach(function (s) { var o = el.cards[s]; cardSet(o, BY[P.skills.loadout[s]]); o.el.classList.toggle('on', s === cur.slot); }); }
  function list(slot) { return SK.filter(function (s) { return s.slot === slot; }).sort(function (a, b) { return a.r - b.r; }); }
  function renderGrid() {
    var L = list(cur.slot), n = 0; el.grid.innerHTML = ''; el.tiles = {};
    L.forEach(function (s, i) { var t = mk('div', 'sk-tile', el.grid); t.style.left = (i % 2) * 218 + 'px'; t.style.top = Math.floor(i / 2) * 88 + 'px'; t.style.borderImageSource = 'var(--sk-t' + s.r + ')'; t.setAttribute('data-k', 'tile-' + s.id);
      var p = mk('div', 'pic', t); p.style.backgroundImage = 'url(' + s.pic + ')'; mk('div', 'nm ink2', t, s.word);
      var rw = mk('div', 'rw ink2', t, RN[s.r]); rw.style.color = RC[s.r];
      var b = badge(s.r, 2); b.className = 'bd'; t.appendChild(b);
      if (!owned(s)) { t.classList.add('lock'); var lk = lockCv(t, 36); lk.className = 'lk'; } else n++;
      if (P.skills.loadout[s.slot] === s.id) mk('div', 'eq ink2', t, 'IN SLOT');
      if (s.id === cur.sel) t.classList.add('sel');
      press(t, function () { select(s.id, true); }); el.tiles[s.id] = t; });
    el.head.textContent = cur.slot + ' SKILLS'; el.cnt.textContent = 'OWNED ' + n + ' / ' + L.length;
    SLOTS.forEach(function (s) { el.tabs[s].classList.toggle('on', s === cur.slot); });
  }
  function renderInfo() {
    var s = BY[cur.sel], eqd = BY[P.skills.loadout[s.slot]], own = owned(s);
    el.nm.textContent = s.name; el.rw.textContent = RN[s.r] + ' ' + s.slot; el.rw.style.background = RBG[s.r]; el.rw.style.color = RTXT[s.r]; el.rw.style.borderColor = s.r === 6 ? '#19D3C5' : '#05070F';
    el.nm.style.fontSize = s.name.length > 18 && !own ? '34px' : ''; el.ln.textContent = s.line;
    el.stH.textContent = s.real ? 'IN THE FIGHT' : 'PLANNED'; el.stH.classList.toggle('plan', !s.real);
    function stat(k, txt, diff, good) { var o = el.stat[k]; o.v.textContent = txt; o.v.className = 'ink2' + (k === 'reach' ? (txt.length > 9 ? ' sm' : ' sm2') : txt.length > 6 ? ' md' : ''); o.d.textContent = diff || ''; o.d.className = 'ink2 ' + (good ? 'up' : 'dn'); }
    var same = eqd.id === s.id;
    stat('dmg', fmt(s.dmg), same ? '' : (s.dmg > eqd.dmg ? '+' : '') + fmt(s.dmg - eqd.dmg), s.dmg >= eqd.dmg);
    stat('hits', String(s.hits));
    stat('sec', s.sec + 's', same || s.sec === eqd.sec ? '' : (s.sec > eqd.sec ? '+' : '') + (s.sec - eqd.sec) + 's', s.sec < eqd.sec);
    stat('reach', s.reach);
    var a = el.act; a.className = 'sk-pl sk-act sk-sh sk-btn ink2'; a.innerHTML = '';
    if (!own) { a.classList.add('lk'); lockCv(a, 30); var h = how(s); mk('div', '', a, h[0]); mk('div', '', a, h[1]).style.color = '#FFD0DC'; }
    else if (same) { a.classList.add('in'); a.textContent = 'IN SLOT'; }
    else { a.classList.add('eq', 'rdy'); a.textContent = 'EQUIP'; }
  }

  /* ---------------------------------------------------------------- the screen */
  function play(s) {
    cancelAnimationFrame(raf); clearTimeout(teaseT); el.tease.classList.remove('on'); playing = s;
    again(el.wt, 'go'); again(el.wb, 'go');
    var src = s.film + '.webm', own = owned(s);
    el.v.className = s.v916 ? 'v916' : 'v169'; el.vb.style.display = s.v916 ? '' : 'none';
    el.v.src = src; el.v.loop = own; el.v.currentTime = 0; var p = el.v.play(); if (p && p.catch) p.catch(function () { });
    if (s.v916) { el.vb.src = src; el.vb.loop = own; var q = el.vb.play(); if (q && q.catch) q.catch(function () { }); } else el.vb.removeAttribute('src');
    el.tag.className = 'sk-tag ' + (s.real ? 'real' : 'peek'); el.tag.textContent = s.real ? 'THE FIGHT CLIP' : 'SNEAK PEEK FILM';
    if (!own) { var h = how(s); el.tB.textContent = h.join(': '); el.tA.textContent = 'GET IT TO SEE THE END';
      (function watch() { if (playing !== s) return; if (el.v.currentTime >= s.cut) { el.v.pause(); el.vb.pause(); el.tease.classList.add('on'); snd('ring_lock', .3);
          teaseT = setTimeout(function () { if (playing !== s) return; el.tease.classList.remove('on'); again(el.wt, 'go'); again(el.wb, 'go'); el.v.currentTime = 0; el.v.play(); if (s.v916) { el.vb.currentTime = 0; el.vb.play(); } watch(); }, 2600); return; }
        raf = requestAnimationFrame(watch); })(); }
  }

  /* ---------------------------------------------------------------- actions */
  function tab(s, user) { if (busy) return; cur.slot = s; if (user) snd('ui_tap', .3); renderCards(); select(P.skills.loadout[s], false); }
  function select(id, user) {
    var s = BY[id]; if (!s || busy) return; if (s.slot !== cur.slot) { cur.slot = s.slot; renderCards(); }
    cur.sel = id; if (user) snd('ui_tap', .3); renderGrid(); if (user && el.tiles[id]) again(el.tiles[id], 'pop'); renderInfo(); play(s);
  }
  function rect(n) { var a = el.root.getBoundingClientRect(), r = n.getBoundingClientRect(), k = a.width / 1280 || 1; return { x: (r.left - a.left) / k, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k }; }
  function bits(cx, cy, r, n, spd) { var cols = [RC[r], RC[r], '#FFFFFF', r === 6 ? '#E8FFF9' : '#FFE27A'], list = [];
    for (var i = 0; i < n; i++) { var e = mk('div', 'sk-bit', el.root), sz = 4 * (1 + Math.floor(Math.random() * 3)); e.style.width = e.style.height = sz + 'px'; e.style.background = cols[i % 4]; e.style.boxShadow = '0 0 0 2px #05070F';
      var a = Math.random() * Math.PI * 2, v = spd * (0.5 + Math.random()); list.push({ e: e, x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * .5, t: 0, life: .45 + Math.random() * .4 }); }
    var last = performance.now(); (function step(now) { var dt = Math.min(.05, (now - last) / 1000); last = now; var alive = 0;
      list.forEach(function (b) { if (b.t > b.life) return; b.t += dt; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.e.style.transform = 'translate(' + Math.round(b.x / 2) * 2 + 'px,' + Math.round(b.y / 2) * 2 + 'px)'; if (b.t > b.life) b.e.remove(); else alive++; });
      if (alive) requestAnimationFrame(step); })(last); }
  function ring(cx, cy, r) { var e = mk('div', 'sk-ring', el.root), t0 = performance.now(); e.style.borderColor = RC[r];
    (function step(now) { var u = Math.min(1, (now - t0) / 380), s = Math.round((40 + u * 260) / 4) * 4; e.style.left = (cx - s / 2) + 'px'; e.style.top = (cy - s * .3) + 'px'; e.style.width = s + 'px'; e.style.height = Math.round(s * .6 / 4) * 4 + 'px'; e.style.opacity = u < .7 ? 1 : (1 - u) / .3; e.style.borderWidth = Math.max(2, Math.round(8 - u * 6)) + 'px'; if (u < 1) requestAnimationFrame(step); else e.remove(); })(t0); }

  /* EQUIP: the card leaves the screen, hangs for a beat over the slot, SLAMS in; the old card is knocked off. The slam grows with rarity:
     every tier: shake, burst, ring, the card's land bounce, "EQUIPPED!" stamp; EPIC+: rays behind the card; LEGENDARY+: a hit-stop hang and the stamp says the rarity;
     MYTHICAL/CALAMITY: the whole stage flashes its colour and the bits fly twice as far. */
  function equip() {
    var s = BY[cur.sel]; if (!s || !owned(s) || busy || P.skills.loadout[s.slot] === s.id) return;
    busy = true; snd('ui_tap', .35); el.act.classList.remove('rdy'); again(el.act, 'press');
    var slot = s.slot, o = el.cards[slot], to = rect(o.el), from = rect(el.scr), big = s.r >= 4;
    var fly = mk('div', 'sk-pl sk-card sk-fly', el.root); fly.style.borderImageSource = 'var(--sk-cast)';
    var fp = mk('div', 'pic', fly); fp.style.backgroundImage = 'url(' + s.pic + ')'; mk('div', 'slot', fly, slot); var fn = mk('div', 'nm ink2', fly, s.word); if (s.word.length > 9) fn.style.fontSize = '24px';
    var x0 = from.x + from.w / 2 - 115, y0 = from.y + from.h / 2 - 59, x1 = to.x, y1 = to.y, hang = big ? 160 : 60, T1 = 260, T2 = 150, t0 = performance.now(), trail = 0;
    (function step(now) { var t = now - t0, x, y, sc, rot;
      if (t < T1) { var u = t / T1, e = 1 - Math.pow(1 - u, 3); x = x0 + (x1 - x0) * e; y = y0 + (y1 - 70 - y0) * e - Math.sin(u * Math.PI) * 60; sc = 1.5 - .3 * e; rot = -8 + 4 * e; }
      else if (t < T1 + hang) { x = x1; y = y1 - 70 - Math.sin((t - T1) / hang * Math.PI) * 6; sc = 1.2; rot = -4 + 4 * ((t - T1) / hang); }
      else { var w = Math.min(1, (t - T1 - hang) / T2), e2 = w * w * w; x = x1; y = y1 - 70 + 70 * e2; sc = 1.2 - .2 * e2; rot = 0; }
      fly.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) rotate(' + Math.round(rot) + 'deg) scale(' + sc.toFixed(3) + ')';
      if (t < T1 && now - trail > 30) { trail = now; bits(x + 115, y + 59, s.r, 2, 60); }
      if (t < T1 + hang + T2) { requestAnimationFrame(step); return; }
      fly.remove(); slam(s, o, to); })(t0);
  }
  function slam(s, o, to) {
    var cx = to.x + to.w / 2, cy = to.y + to.h / 2, slot = s.slot;
    var old = o.el.cloneNode(true); old.className = 'sk-pl sk-old'; old.style.left = to.x + 'px'; old.style.zIndex = 0; el.root.insertBefore(old, el.row); setTimeout(function () { old.remove(); }, 600);
    P.skills.loadout[slot] = s.id; if (P.changed) P.changed('skills');
    cardSet(o, s); again(o.el, 'land'); again(el.row, 'shk');
    snd('slam', s.r >= 4 ? .5 : .38); if (s.r >= 5) snd(s.r === 6 ? 'reveal_mythic' : 'reveal_legend', .25);
    bits(cx, to.y + 10, s.r, s.r >= 5 ? 40 : 22, s.r >= 5 ? 620 : 380); ring(cx, to.y + to.h - 10, s.r);
    if (s.r >= 3) { var rc = rays(s.r); rc.className = 'sk-rays'; rc.style.left = (cx - 150) + 'px'; rc.style.top = (cy - 150) + 'px'; rc.style.width = rc.style.height = '300px'; el.row.insertBefore(rc, o.el);   /* behind the landing card, over the plates before it */
      var t0 = performance.now(); (function sp(now) { var u = (now - t0) / 900; rc.style.transform = 'rotate(' + (Math.floor(u * 8) * 7.5) + 'deg)'; rc.style.opacity = u < .6 ? 1 : Math.max(0, (1 - u) / .4); if (u < 1) requestAnimationFrame(sp); else rc.remove(); })(t0); }
    if (s.r >= 5) { el.flash.style.background = RC[s.r]; again(el.flash, 'go'); }
    var st = mk('div', 'sk-stamp ink', el.root, s.r >= 4 ? RN[s.r] + '!' : 'EQUIPPED!'); st.style.color = s.r === 6 ? '#19D3C5' : s.r >= 4 ? RC[s.r] : '#FFFFFF'; st.style.left = (cx - 100) + 'px'; st.style.top = (to.y - 58) + 'px';
    setTimeout(function () { st.style.left = (cx - st.offsetWidth / 2) + 'px'; }, 0); setTimeout(function () { st.remove(); }, 1150);
    setTimeout(function () { busy = false; renderGrid(); renderInfo(); }, 380);
  }

  /* ---------------------------------------------------------------- open */
  function open(stage, opt) {
    opt = opt || {}; P = window.PLAYER || {}; MUTE = !!opt.mute;
    if (!P.skills || opt.fresh) P.skills = { loadout: { WEAPON: 'keel', STYLE: 'smoke', FRUIT: 'moon', ULTIMATE: 'sky' }, owned: JSON.parse(JSON.stringify(OWN0)), fleetBossWins: 3 };
    build(stage);
    var s0 = opt.sel && BY[opt.sel] ? BY[opt.sel] : BY[P.skills.loadout.WEAPON]; cur.slot = s0.slot; renderCards(); select(s0.id, false);
    API.ready = true;
  }
  var API = window.PAGE_SKILLS = { ready: false, open: open, SK: SK,
    test: { state: function () { return { slot: cur.slot, sel: cur.sel, busy: busy, loadout: JSON.parse(JSON.stringify(P.skills.loadout)), src: el.v.currentSrc || el.v.src, t: el.v.currentTime, paused: el.v.paused, tease: el.tease.classList.contains('on'), vw: el.v.videoWidth }; },
      select: function (id) { select(id, true); }, equip: equip, tab: function (s) { tab(s, true); }, own: function (id, b) { P.skills.owned[id] = b === undefined ? 1 : b; renderGrid(); renderInfo(); } } };
})();
