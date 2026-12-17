/* THE FIGHT PAGE, round three: "WANTED DECK" (2026-12-14). Your hero and three mates fight waves by themselves; kills pay into the HOLD; one fork per voyage (PORT / STAY OUT);
   ONE button (the CAPTAIN'S CALL); the boss when the server's trial says Auto wins.   ONE input rule: gold and pulsing means "you may tap"; nothing ever has to be tapped.
   window.PAGE_FIGHT = { open(stage, api), close() };  window.FIGHT = { S (the session), V (the view), state(), test: { ... } }.
   Needs, in this order: ../shared/state.js, ../shared/shell.js, ../shared/people.js, rules.js. EVERY rule and number is in rules.js (shared with sim.js); this file only shows them.
   The rules run in 0.1 s ticks (Session.step); every tick's events are turned into pictures here (view). Nothing here changes the fight. Read NOTES.md. */
(function () {
  'use strict';
  var R = window.RULES, K = R.K, CREW = R.CREW;
  var P, SH, PL, host, cv, ctx, hud = {}, raf = 0, lastNow = 0, speed = 1, paused = false, S = null, F = null, V = null, HND = {}, LENS = {}, uid = 0, acc = 0, seed0 = 11;
  /* where everybody stands, in art pixels from the middle of the deck (one art pixel = 4 screen px; 3 in a boss fight; 5 in the call's camera push) */
  var HEROX = -20, MATEX = [-62, -100, -138], MATEY = [0, -5, 0], FOEX = [26, 70, 114], FOEY = [0, -6, 0], POSTX = 143, GUESTX = -150;      /* GUESTX: the spot kept free for a friend's captain (co-op, later) */
  var PY = -68;      /* top of the bounty poster's paper */
  var HEROXB = -84, MATEXB = [-122, -156, -190], BX = 46, BOSSY = 3, BS = 2 / 3;      /* the boss is drawn at two thirds (2 screen px per art px) so his feet stand on the deck above the chips */
  var SRC = { style: '#19C8B4', fruit: '#FF8A2A', weapon: '#B58CFF' }, SRCNAME = { style: 'STYLE', fruit: 'FRUIT', weapon: 'WEAPON' };
  var FOETRAIL = '#C8503C', HEROTRAIL = '#7CF0DC', CREAM = '#F4E3B0', GOLD = '#FFD23C', INK = '#0A1226';
  /* which enemy figure plays which kind on which island (pictures only) */
  var CAST = [{ grunt: 'recruit', shield: 'taxsgt', dodger: 'fencer', brute: 'officer', swarm: 'cadet' }, { grunt: 'firebreath', shield: 'gladiator', dodger: 'ropedancer', brute: 'bruiser', swarm: 'juggler' }, { grunt: 'bruiser', shield: 'warder', dodger: 'smuggler', brute: 'mate', swarm: 'cadet' }];
  var BOSSES = [{ id: 'brasswick', short: 'BRASSWICK', hd: [-30, -150] }, { id: 'leviathan', short: 'THE LEVIATHAN', hd: [-34, -128] }];
  var DID = { quill: ['finished', 'executed'], oro: ['cracked', 'cracked'], hale: ['healed', 'heal'], tide: ['blocked', 'blocked'], brakka: ['steamed', null], sorrel: ['burned', null], wren: ['marked', 'bounty'], pim: ['spotted', 'spotted'] };
  var RARCOL = { rare: '#4AA8FF', epic: '#B58CFF', legendary: '#FFB02C', mythical: '#FF4A6A' };

  /* ------------------------------------------------------------------ helpers */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(p) { p = clamp(p, 0, 1); return 1 - (1 - p) * (1 - p); }
  function hs(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function bossOf(i) { return BOSSES[i % BOSSES.length]; }
  function bgOf(i) { return i % 2 ? 'reef' : 'harbour'; }
  function foeId(kind) { var c = CAST[F.isl.index % CAST.length][kind] || 'recruit'; return P.enemies.some(function (e) { return e.id === c; }) ? c : 'recruit'; }
  function handle(kind, id) { var k = kind + id; if (HND[k]) return HND[k]; var h = kind === 'me' ? P.avatar(PL.look, Object.assign({}, PL.gear, { hat: null, weapon: V && V.wpnItem || (PL.gear && PL.gear.weapon) })) : kind === 'boss' ? P.boss(id, 1) : kind === 'crew' ? P.crewmate(id) : P.enemy(id); h = Object.assign({}, h); h._u = ++uid; h.big = kind === 'boss'; h.kindOf = kind; h.trail = kind === 'me' ? HEROTRAIL : kind === 'crew' ? CREW[id].col : FOETRAIL; return (HND[k] = h); }
  function len(h, a) { var k = h._u + a; return LENS[k] || (LENS[k] = Math.max(1, P.len(h, a) || 1)); }

  /* ------------------------------------------------------------------ SPRITES (only through PEOPLE.draw; cached per frame) */
  var SPR = {}, TINT = { white: '#FFFFFF', hot: '#FFC83C', red: '#FF4A3C', ink: '#0A1226', cream: '#FFE9B0', gold: '#FFD23C' }, LOOPS = { idle: 1, walkin: 1 }, HOLDS = { defeated: 1, windup: 1, stagger: 1 };
  function spr(h, anim, tick, flip, tint, white) {
    var n = len(h, anim); tick = LOOPS[anim] ? ((tick % n) + n) % n : clamp(tick, 0, n - 1); white = white ? Math.round(white * 5) / 5 : 0;
    var key = h._u + anim + tick + (flip ? 'f' : '') + (tint || '') + (white ? 'w' + white.toFixed(2) : ''), s = SPR[key], c, g; if (s) return s;
    if (tint) { var b = spr(h, anim, tick, flip); c = mk(b.c.width, b.c.height); g = c.getContext('2d'); g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = TINT[tint]; g.fillRect(0, 0, c.width, c.height); return (SPR[key] = { c: c, fx: b.fx, fy: b.fy }); }
    var W = h.big ? 600 : 176, H = h.big ? 330 : 128, fx = h.big ? 300 : 88, fy = h.big ? 296 : 112; c = mk(W, H); g = c.getContext('2d');
    P.draw(g, h, fx, fy, { anim: anim, tick: tick, flip: flip, trail: h.trail, white: white || undefined });
    s = { c: c, fx: fx, fy: fy, flash: false };
    if (!white) { var d = g.getImageData(0, 0, W, H).data, i, op = 0, wn = 0; for (i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { op++; if (d[i] >= 250 && d[i + 1] >= 250 && d[i + 2] >= 250) wn++; }
      s.flash = wn > op * 0.3;      /* people.js opens `hit` and `defeated` with a pure white frame: shown hot yellow here, white is kept for the broadside */
      if (!s.flash && wn > 0 && anim !== 'windup') { var im = g.getImageData(0, 0, W, H), dd = im.data; for (i = 0; i < dd.length; i += 4) if (dd[i + 3] > 40 && dd[i] >= 250 && dd[i + 1] >= 250 && dd[i + 2] >= 250) { dd[i] = 244; dd[i + 1] = 232; dd[i + 2] = 200; } g.putImageData(im, 0, 0); } }
    else if (white >= 0.99 && !s.checked) { /* if this people.js has no `white` option, draw the outline ourselves */
      var d2 = g.getImageData(0, 0, W, H).data, w2 = 0, j; for (j = 0; j < d2.length; j += 16) if (d2[j + 3] > 40 && d2[j] >= 250 && d2[j + 1] >= 250 && d2[j + 2] >= 250) w2++;
      if (w2 < 30) { var base = mk(W, H), bg = base.getContext('2d'); bg.drawImage(c, 0, 0); bg.globalCompositeOperation = 'source-atop'; bg.fillStyle = '#FFFFFF'; bg.fillRect(0, 0, W, H); g.clearRect(0, 0, W, H); [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]].forEach(function (q) { g.drawImage(base, q[0], q[1]); }); } }
    return (SPR[key] = s);
  }
  function fig(h, anim, tick, flip, wx, wy, tint, white) { var s = spr(h, anim, tick, flip, tint, white); if (s.flash === true && !tint) s = spr(h, anim, tick, flip, 'hot'); ctx.drawImage(s.c, Math.round(wx) - s.fx, Math.round(wy) - s.fy); return s; }
  var warmQ = [];
  function warm(h, anims, flip) { var wk = anims.join() + (flip ? 'f' : ''); h.warmed = h.warmed || {}; if (h.warmed[wk]) return; h.warmed[wk] = 1; anims.forEach(function (a) { for (var i = 0; i < len(h, a); i++) warmQ.push([h, a, i, flip]); }); }
  function warmStep(ms) { var t0 = performance.now(); while (warmQ.length && performance.now() - t0 < ms) { var w = warmQ.shift(); spr(w[0], w[1], w[2], w[3], null, w[4]); } }
  /* a figure's animation state: { anim, t0, s (first tick), rate } -> the frame to draw now */
  function play(o, anim, s, rate) { o.anim = anim; o.t0 = V.time; o.s = s || 0; o.rate = rate || 1; }
  function frameOf(o, h) { var a = o.anim || 'idle', tk; if (LOOPS[a]) return [a, Math.floor(V.time * (a === 'walkin' ? 8 : 10)) + (o.ph || 0)]; tk = (o.s || 0) + Math.floor((V.time - o.t0) * 10 * (o.rate || 1)); if (tk >= len(h, a)) { if (HOLDS[a]) return [a, len(h, a) - 1]; o.anim = 'idle'; return ['idle', Math.floor(V.time * 10) + (o.ph || 0)]; } return [a, tk]; }

  /* ------------------------------------------------------------------ BACKGROUNDS (kept from round two: two places, painted once into layers) */
  var BG = {};
  function painter(w, h) { var c = mk(w, h), g = c.getContext('2d'); function R(x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); } return { c: c, R: R, g: g }; }
  function buildHarbour() {
    var TW = 480, L = [], p, R, i, x, y, w, h;
    /* far: hills and the toll town with its bell tower */
    p = painter(TW, 110); R = p.R;
    for (x = 0; x < TW; x += 4) { h = 14 + Math.round(8 * Math.sin(x / 60) + 5 * Math.sin(x / 23 + 2)); R(x, 110 - h, 4, h, '#86A8C6'); }
    for (i = 0; i < 16; i++) { x = Math.floor(hs(i, 3) * 30) * 16; w = 14 + Math.floor(hs(i, 5) * 3) * 6; h = 12 + Math.floor(hs(i, 7) * 5) * 5; R(x, 110 - h, w, h, i % 2 ? '#6C8DB2' : '#7496B8'); R(x - 2, 110 - h - 4, w + 4, 4, '#5B7BA2'); R(x + 3, 110 - h + 4, 3, 4, '#5B7BA2'); if (w > 20) R(x + 12, 110 - h + 4, 3, 4, '#5B7BA2'); }
    x = 300; R(x, 34, 18, 76, '#5F80A8'); R(x - 3, 30, 24, 5, '#4F6F98'); R(x + 3, 16, 12, 14, '#5F80A8'); R(x + 1, 12, 16, 5, '#4F6F98'); R(x + 7, 4, 4, 8, '#4F6F98'); R(x + 5, 40, 8, 12, '#3F5C84'); R(x + 7, 43, 4, 6, '#C2A25E'); R(x + 6, 48, 6, 2, '#C2A25E');
    for (i = 0; i < 4; i++) { x = 40 + i * 118; R(x, 62, 2, 48, '#4F6F98'); R(x - 9, 72, 20, 2, '#4F6F98'); R(x - 7, 74, 16, 5, '#B9C3C4'); R(x - 12, 104, 26, 6, '#4F6F98'); }
    L.push({ c: p.c, par: 0.1, top: -46 - 110, tw: TW });
    /* sea */
    p = painter(TW, 42); R = p.R; ['#3F82AE', '#3A7AA6', '#35719C', '#306892', '#2B5F88', '#27577E'].forEach(function (c, k) { R(0, k * 7, TW, 7, c); });
    for (i = 0; i < 90; i++) { x = hs(i, 11) * TW; y = 2 + Math.floor(hs(i, 13) * 38); R(x, y, 5 + hs(i, 17) * 6, 1, y < 14 ? '#7FB6D2' : '#4C8FB8'); }
    L.push({ c: p.c, par: 0.25, top: -46, tw: TW, sea: true });
    /* a moored ship behind the quay */
    p = painter(TW, 150); R = p.R; x = 150;
    R(x, 118, 190, 32, '#3C4C68'); R(x - 10, 112, 210, 8, '#46587A'); R(x + 10, 124, 170, 2, '#2E3C56'); for (i = 0; i < 6; i++) R(x + 22 + i * 28, 130, 6, 6, '#2E3C56');
    [60, 130].forEach(function (mx, k) { R(x + mx, 8 + k * 10, 4, 106, '#3A3040'); R(x + mx - 30, 30 + k * 10, 64, 3, '#3A3040'); R(x + mx - 28, 33 + k * 10, 60, 9, '#C6BFA6'); R(x + mx - 28, 42 + k * 10, 60, 2, '#A9A28C'); R(x + mx - 22, 62 + k * 10, 48, 3, '#3A3040'); R(x + mx - 20, 65 + k * 10, 44, 8, '#C6BFA6'); R(x + mx + 4, 8 + k * 10, 12, 6, '#8E3A44'); });
    for (i = 0; i < 26; i++) R(x + 64 - i * 3, 14 + i * 4, 2, 2, '#3A3040');
    L.push({ c: p.c, par: 0.55, top: -150 - 4, tw: TW });
    /* the quay: rail, lamp, crates, planks */
    p = painter(TW, 124); R = p.R; var G = 80;   /* canvas y of the ground line (feet) */
    R(0, G - 12, TW, 4, '#5A3E2A');
    for (x = 0; x < TW; x += 32) { R(x + 6, G - 34, 5, 24, '#6B4A32'); R(x + 6, G - 34, 1, 24, '#84603F'); R(x + 5, G - 36, 7, 3, '#7A573A'); }
    for (x = 0; x < TW; x++) { y = G - 30 + Math.round(4 * Math.sin((x % 32) / 32 * Math.PI)); R(x, y, 1, 2, '#B79B6B'); }
    x = 84; R(x, G - 92, 4, 82, '#3F3B4A'); R(x - 2, G - 12, 8, 4, '#3F3B4A'); R(x, G - 94, 16, 3, '#3F3B4A'); R(x + 11, G - 91, 2, 5, '#3F3B4A'); R(x + 7, G - 86, 10, 12, '#4A4658'); R(x + 9, G - 84, 6, 8, '#E9B85A'); R(x + 10, G - 82, 4, 4, '#F6D98A');
    x = 250; R(x, G - 30, 22, 20, '#8B6038'); R(x, G - 30, 22, 2, '#A67848'); R(x + 10, G - 30, 2, 20, '#6E4A2A'); R(x, G - 21, 22, 2, '#6E4A2A'); R(x + 24, G - 24, 16, 14, '#7B5532'); R(x + 24, G - 24, 16, 2, '#946A40'); R(x + 6, G - 44, 18, 14, '#7B5532'); R(x + 6, G - 44, 18, 2, '#946A40');
    x = 400; R(x, G - 28, 14, 18, '#7B4A30'); R(x - 1, G - 25, 16, 2, '#4A4658'); R(x - 1, G - 16, 16, 2, '#4A4658'); R(x + 2, G - 30, 10, 2, '#946A40');
    ['#A47648', '#9C6E42', '#94673E', '#8C603A', '#845A36', '#7C5432'].forEach(function (c, k) { R(0, G - 8 + k * 9, TW, 9, c); R(0, G - 8 + k * 9, TW, 1, '#6A4628'); for (x = (k % 2) * 40; x < TW; x += 80) R(x + Math.floor(hs(k, x) * 20), G - 8 + k * 9, 1, 9, '#6A4628'); });
    for (i = 0; i < 40; i++) R(hs(i, 31) * TW, G - 5 + Math.floor(hs(i, 37) * 5) * 9, 6, 1, '#B4875A');
    L.push({ c: p.c, par: 1, top: -G, tw: TW });
    return { sky: [[0.2, '#3F6FA6'], [0.4, '#5285B8'], [0.58, '#6C9DC8'], [0.74, '#8DB7D4'], [0.88, '#B3D2DC'], [1, '#D9E4CC']], layers: L, shadow: '#5E4026', clouds: '#B9D3E4' };
  }
  function buildReef() {
    var TW = 480, L = [], p, R, i, x, y, w, h, k;
    p = painter(TW, 130); R = p.R;
    for (i = 0; i < 11; i++) { x = Math.floor(hs(i, 41) * 28) * 16 + 8; h = 30 + Math.floor(hs(i, 43) * 80); w = 10 + Math.floor(hs(i, 47) * 14); for (k = 0; k < h; k += 4) { var ww = Math.max(2, Math.round(w * (1 - k / h * 0.8))); R(x - ww / 2 + Math.round(2 * Math.sin(k / 9 + i)), 130 - k - 4, ww, 4, i % 3 ? '#31445C' : '#3A5068'); } }
    x = 330; for (i = 0; i < 7; i++) { R(x + i * 14, 84 - i % 2 * 6, 3, 46, '#263448'); R(x + i * 14, 84 - i % 2 * 6, 8, 3, '#263448'); } R(x - 8, 118, 110, 4, '#263448');
    L.push({ c: p.c, par: 0.1, top: -46 - 130, tw: TW });
    p = painter(TW, 42); R = p.R; ['#27505E', '#234856', '#1F404E', '#1B3846', '#18323E', '#152C38'].forEach(function (c, k) { R(0, k * 7, TW, 7, c); });
    for (i = 0; i < 110; i++) { x = hs(i, 51) * TW; y = 2 + Math.floor(hs(i, 53) * 38); R(x, y, 4 + hs(i, 57) * 9, 1, y < 16 ? '#5F8E98' : '#3A6672'); }
    L.push({ c: p.c, par: 0.25, top: -46, tw: TW, sea: true });
    /* a broken hull on the rocks */
    p = painter(TW, 150); R = p.R; x = 200;
    for (i = 0; i < 9; i++) { R(x + i * 16, 96 - i * 3, 4, 54 + i * 3, '#2C2A36'); } for (i = 0; i < 5; i++) R(x - 6, 104 + i * 9, 150 - i * 6, 5, i % 2 ? '#3A3644' : '#44404E');
    for (i = 0; i < 38; i++) R(x + 40 + i * 2, 140 - i * 3, 4, 4, '#2C2A36'); R(x + 96, 28, 30, 3, '#2C2A36'); R(x + 100, 31, 14, 16, '#5B6470'); R(x + 104, 47, 8, 6, '#5B6470');
    for (i = 0; i < 6; i++) { x = Math.floor(hs(i, 61) * 26) * 16; h = 18 + Math.floor(hs(i, 63) * 26); for (k = 0; k < h; k += 4) { w = Math.round((16 + i * 2) * (1 - k / h * 0.7)); R(x - w / 2, 150 - k - 4, w, 4, '#22303E'); } }
    L.push({ c: p.c, par: 0.55, top: -150 - 4, tw: TW });
    p = painter(TW, 124); R = p.R; var G = 80;
    for (x = 0; x < TW; x += 4) { h = 8 + Math.round(5 * Math.abs(Math.sin(x / 17)) + 6 * hs(x, 71)); R(x, G - 8 - h, 4, h, '#34444C'); R(x, G - 8 - h, 4, 1, '#4E626A'); }
    [70, 210, 380].forEach(function (rx, n) { h = 44 + n * 12; for (k = 0; k < h; k += 4) { w = Math.round(26 * (1 - k / h * 0.75)); R(rx - w / 2 + Math.round(3 * Math.sin(k / 8 + n)), G - 8 - k - 4, w, 4, '#3C4E56'); R(rx - w / 2 + Math.round(3 * Math.sin(k / 8 + n)), G - 8 - k - 4, 2, 4, '#56707A'); } });
    ['#5C7078', '#566A72', '#50646C', '#4A5E66', '#445860', '#3E525A'].forEach(function (c, k) { R(0, G - 8 + k * 9, TW, 9, c); for (x = 0; x < TW; x += 4) if (hs(x, k + 80) > 0.72) R(x, G - 8 + k * 9, 4 + Math.floor(hs(x, k) * 3) * 4, 1, '#34464E'); });
    for (i = 0; i < 16; i++) { x = hs(i, 91) * TW; y = G - 2 + Math.floor(hs(i, 93) * 4) * 9; R(x, y, 10, 3, '#2F8C84'); R(x + 2, y - 2, 4, 2, '#2F8C84'); R(x + 3, y, 3, 1, '#58B8A8'); }
    for (i = 0; i < 8; i++) { x = hs(i, 95) * TW; y = G + 4 + Math.floor(hs(i, 97) * 3) * 9; R(x, y, 18, 4, '#2A4A5A'); R(x + 2, y + 1, 12, 1, '#4C7A8A'); }
    x = 150; R(x, G - 14, 44, 5, '#6A5238'); R(x + 6, G - 20, 5, 12, '#5A442E'); R(x + 30, G - 18, 5, 10, '#5A442E');
    L.push({ c: p.c, par: 1, top: -G, tw: TW });
    return { sky: [[0.25, '#1B2336'], [0.45, '#232E44'], [0.62, '#2C3A52'], [0.78, '#384A60'], [0.9, '#48606E'], [1, '#62808A']], layers: L, shadow: '#2C3C44', clouds: '#141A2A', storm: true };
  }

  /* ------------------------------------------------------------------ THE VIEW: what the eye sees of the session */
  function newView() {
    return { time: 0, bg: 'harbour', boss: false, push: null, sh: { a: 0, x: 0, y: 0 }, dim: 0, dimTo: 0, flash: null, parts: [], words: [], rects: [], coins: [], smears: [], bodies: [], fxs: [], later: [], hold: 0, bolt: 0, snd: {},
      hero: { anim: 'idle', t0: 0, x: HEROX, tint: null }, mates: {}, foes: {}, post: null, band: null, banner: null, intro: null, fin: null, reveal: null, wash: null, broke: null, nuke: null, wind: null, shell: 0, holdShown: 0, holdPop: 0, moves: {}, casts: [-9, -9, -9, -9], link: null, card: null,
      log: { kills: 0, calls: 0, forks: 0, links: 0, lastNew: 0, longest: 0, lastKind: null, errors: 0 }, wpnItem: null, plateFlash: -9, starFlash: -9, goldenPost: false };
  }
  function cam() { var b = V.boss, k = b ? 3 : 4, cx = 0, gy = b ? 536 : 524; if (V.push && V.time - V.push.t0 < V.push.dur) { if (b) { k = 4; cx = -50; gy = 580; } else { k = 5; cx = -4; gy = 552; } } return { K: k, cx: cx, gy: gy }; }
  function w2s(c, wx, wy) { return [640 + (wx - c.cx + V.sh.x) * c.K, c.gy + (wy + V.sh.y) * c.K]; }
  var SFX = (document.currentScript && document.currentScript.src || '').replace(/pages\/fight\/[^\/]*$/, '') + '../sfx/final/';
  /* sound: the same files round two plays, never louder than it played them; quiet when the rules run fast */
  function sfx(name, vol, minGap) { try { if (PL.settings && PL.settings.sound === false) return; if (speed > 4 || V.silent) return; var now = performance.now(); if (V.snd[name] && now - V.snd[name] < (minGap || 60)) return; V.snd[name] = now; var a = new Audio(SFX + name + '.webm'); a.volume = vol || 0.3; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } }
  function later(sec, fn) { V.later.push({ at: V.time + sec, fn: fn }); }
  function shake(a) { V.sh.a = Math.max(V.sh.a, a); }
  function sparks(wx, wy, n, cols, sp, up) { if (V.parts.length > 260) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.4 + Math.random()) * sp; V.parts.push({ x: wx, y: wy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), life: 0.25 + Math.random() * 0.3, t: 0, col: cols[i % cols.length], s: Math.random() < 0.3 ? 2 : 1 }); } }
  function heroX() { return V.boss ? HEROXB : HEROX; }
  function mateX(i) { return (V.boss ? MATEXB : MATEX)[i]; }
  function foeTop(v) { return v.boss ? -100 : -64; }
  function foeV(uid) { return V.foes[uid]; }

  /* FLOATING WORDS. At most six at once, and never on top of each other: a new word is lifted until it is free, or dropped. All rise at one speed, so they never cross.
     pri 3 = a top moment, 2 = a named move, 1 = a number. */
  function textW(str, size) { ctx.font = '400 ' + size + "px 'Jersey 25', sans-serif"; return Math.ceil(ctx.measureText(str).width) + Math.max(2, Math.round(size / 12)) * 2 + 4; }
  function hitR(a, b) { return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]; }
  function word(wx, wy, text, size, col, pri, life, fixed) {
    var c = cam(), s = fixed ? [wx, wy] : w2s(c, wx, wy), w = textW(text, size), h = Math.round(size * 1.05), x = clamp(Math.round(s[0]), 96 + w / 2, 1184 - w / 2), minY = x - w / 2 > 300 && x + w / 2 < 924 ? 214 : 252, y = clamp(Math.round(s[1]), minY, 500), tries = 0, live = V.words.filter(function (q) { return q.t < q.life; }), r, ok, i, blocks;
    pri = pri || 1; life = life || 0.9; if (V.time < (V.noWords || 0) && pri < 3) return null;
    if (live.length >= (V.banner || V.broke ? 5 : 6)) { var low = live.slice().sort(function (a, b) { return a.pri - b.pri || b.t - a.t; })[0]; if (low.pri >= pri) return null; low.t = low.life + 1; live.splice(live.indexOf(low), 1); }
    blocks = live.map(function (q) { return wordRect(q); }).concat(V.statics || []);
    for (; tries < 7; tries++) { r = [x - w / 2, y - h / 2, w, h]; ok = true; for (i = 0; i < blocks.length; i++) if (hitR(r, blocks[i])) { ok = false; break; } if (ok) break; y -= h + 2; if (y < minY) { y = clamp(Math.round(s[1]), minY, 500) + (tries + 1) * (h + 2); if (y > 506) return null; } }
    if (!ok) return null;
    var q = { x: x, y: y, w: w, h: h, text: text, size: size, col: col, pri: pri, t: 0, life: life }; V.words.push(q); return q;
  }
  function wordRect(q) { return [q.x - q.w / 2, q.y - q.h / 2 - 30 * q.t, q.w, q.h]; }
  function banner(text, sub, col, life, big, x) { V.banner = { text: text, sub: sub, col: col || CREAM, t0: V.time, life: life || 1.2, big: big, x: x || 640 };
    var ts = big ? 68 : 54, cw = Math.max(textW(text, ts), sub ? textW(sub, 28) : 0) + 70, r = [V.banner.x - cw / 2, 180, cw, 124]; clearWords(r); }
  /* a big thing takes its place: words under it go, and the word count keeps room for it */
  function clearWords(r) { V.statics = (V.statics || []).concat([r]); V.words = V.words.filter(function (q) { return q.t > q.life || !hitR(wordRect(q), r); }); var live = V.words.filter(function (q) { return q.t <= q.life; }); while (live.length > 5) { var low = live.slice().sort(function (a, b) { return a.pri - b.pri || b.t - a.t; })[0]; low.t = low.life + 1; live.splice(live.indexOf(low), 1); } }

  /* ------------------------------------------------------------------ EVENTS -> PICTURES (one rules tick at a time) */
  var NEWS = { nukewind: 1, sweep: 1, rare: 1, bond: 1, down: 1, call: 1, boss: 1, bosswin: 1, bossloss: 1, break: 1, nuke: 1, washed: 1, island: 1, fled: 1, fork: 1, port: 1, card: 1 };      /* the same list sim.js counts as "something new" */
  function markNew() { var L = V.log; L.longest = Math.max(L.longest, S.t - L.lastNew); L.lastNew = S.t; }
  function frontX() { var f = F.enemies[0], v = f && foeV(f.uid); return v ? v.x : (V.boss ? BX : FOEX[0]); }
  function mateOf(id) { return V.mates[id]; }
  function syncMates() { var old = V.mates; V.mates = {}; F.mates.forEach(function (m, i) { var o = old[m.id] || { id: m.id, h: handle('crew', m.id), a: { anim: 'idle', t0: 0, ph: i * 3 }, dash: null, down: false }; o.slot = i; V.mates[m.id] = o; warm(o.h, ['idle', 'attack', 'cast'], false); }); if (hud.cards) buildCards(); }
  function newPost(delay) { later(delay || 0, function () { var f = F.enemies[0]; if (!f || F.mode !== 'farm') { V.post = null; return; } V.post = { h: handle('foe', foeId(f.kind)), sum: Math.round(f.beli * S.gold()), born: V.time, torn: 0, rich: f.rich, uid: f.uid }; }); }
  function coinsToHold(sx, sy, n, amount, gold) { V.pending = (V.pending || 0) + amount; for (var i = 0; i < n; i++) V.coins.push({ x0: sx + (Math.random() - 0.5) * 30, y0: sy + (Math.random() - 0.5) * 20, t0: V.time + i * 0.05, dur: 0.5 + Math.random() * 0.15, amt: i === n - 1 ? amount : 0, big: gold }); }
  function tear(b) { var p = V.post, c = cam(), s = w2s(c, POSTX, PY + 22), gold = b.golden || b.rich; if (p && !p.torn) { p.torn = V.time; p.golden = b.golden; }
    coinsToHold(s[0], s[1], b.golden ? 18 : b.rich ? 10 : 4, b.pay, gold); word(POSTX - 6, PY - 26, '+' + fmt(b.pay), gold ? 44 : 32, GOLD, gold ? 3 : 1, 1.0);
    sparks(POSTX, PY + 22, gold ? 26 : 10, gold ? ['#FFD23C', '#FFF0A8', '#FFB02C'] : ['#E9D9A8', '#C9B67E', '#FFD23C'], 130, 40); sfx('coins', gold ? 0.3 : 0.2, 260); if (F.enemies.length && F.mode === 'farm') newPost(0.45); }
  function mateAct(m, e) {
    var id = m.id, col = CREW[id].col, tx = frontX(), hx = heroX(), n = F.inRange().length || 1, cx = V.boss ? BX - 20 : (FOEX[0] + FOEX[Math.min(2, n - 1)]) / 2, mx = mateX(m.slot);
    V.moves[id] = (V.moves[id] || 0) + 1; m.acted = V.time;
    if (id === 'quill' || id === 'brakka' || id === 'pim' || id === 'wren') { m.dash = { t0: V.time, tx: tx - (V.boss ? 70 : 26), jump: id === 'pim' }; play(m.a, 'attack', 2); later(0.14, function () { V.smears.push({ t0: V.time, x: tx - 8, y: -30, r: 24, col: col }); if (id === 'brakka') sparks(tx - 6, -30, 10, ['#FF6A55', '#FFB0A0', '#F4E3B0'], 120, 30); }); }
    else { play(m.a, 'cast', 0, 1.4);
      if (id === 'oro') { V.fxs.push({ type: 'ball', t0: V.time, x0: mx + 16, y0: -34, x1: cx, y1: -24, col: col }); later(0.24, function () { V.fxs.push({ type: 'ring', t0: V.time, x: cx, y: -4, r: V.boss ? 46 : 16 + 20 * n, col: col }); shake(1.6); sfx('hit', 0.18, 90); }); }
      else if (id === 'sorrel') { V.fxs.push({ type: 'ball', t0: V.time, x0: mx + 12, y0: -40, x1: cx, y1: -20, col: col }); Object.keys(V.foes).forEach(function (q) { V.foes[q].burn = V.time + K.burnSecs; }); }
      else if (id === 'hale') { if (e.heal > 0 || e.raised) V.fxs.push({ type: 'heal', t0: V.time, x: hx, col: col }); }
      else if (id === 'tide') { V.shell = V.time + K.shellSecs * (e.called ? 1.5 : 1); V.fxs.push({ type: 'ring', t0: V.time, x: hx, y: -28, r: 30, col: col }); } }
    if (e.finish) word(tx, -78, 'FINISHED!', 34, col, 2);
    if (id === 'hale' && e.heal > 0) word(hx, -92, '+' + fmt(e.heal), 30, col, 1);
    if (id === 'tide' && !e.called) word(hx, -92, 'SHELL!', 30, col, 2);
    if (id === 'brakka' && !e.called) word(mx, -78, 'FULL STEAM!', 28, col, 1);
    if (hud.cards && !V.fast) { var cd = hud.cards[m.slot]; if (cd) { cd.classList.remove('act'); void cd.offsetWidth; cd.classList.add('act'); } }
  }
  function startReveal(w) { V.reveal = { t0: V.time, w: w, cv: null }; V.hold = Math.max(V.hold, 3.3); V.dimTo = 0.82; V.words = []; sfx('glory', 0.4); later(0.5, function () { sfx('ring_lock', 0.4); });
    later(3.3, function () { V.dimTo = 0; V.reveal = null; last.wp = last.hs = null; V.wpnItem = w.id; delete HND.me; hud.L.querySelector('.pt').innerHTML = ''; hud.L.querySelector('.pt').appendChild(P.canvas(handle('me', ''), { size: 'bust', k: 2 })); V.plateFlash = V.time; buildPlate(); }); }
  function clearDeck() { V.foes = {}; V.bodies = []; V.post = null; V.fxs = []; V.wind = null; V.nuke = null; V.broke = null; V.intro = null; V.fin = null; V.shell = 0; V.hero.down = false; play(V.hero, 'idle'); Object.keys(V.mates).forEach(function (k) { V.mates[k].down = false; V.mates[k].dash = null; play(V.mates[k].a, 'idle'); }); }
  function view(e) {
    var v, m, hx = heroX(), L = V.log, i;
    if (NEWS[e.type]) markNew();
    switch (e.type) {
      case 'island': clearDeck(); V.boss = false; V.bg = bgOf(e.index); V.dimTo = 0; if (S.t > 1) { V.flash = { c: INK, t0: V.time, dur: 0.25, a: 1 }; banner(R.island(e.index).name, 'ISLAND ' + (e.index + 1), CREAM, 2.2); } break;
      case 'crew': syncMates(); break;
      case 'wave': if (V.boss || V.hero.down || V.wash) { clearDeck(); V.boss = false; V.wash = null; V.dimTo = 0; } if (e.kind !== L.lastKind) markNew(); L.lastKind = e.kind; V.wave = e; V.entering = 0; newPost(0.5); break;
      case 'enter': if (e.kind === 'boss') break; v = V.foes[e.uid] = { uid: e.uid, kind: e.kind, h: handle('foe', foeId(e.kind)), x: 178 + 30 * (V.entering++ || 0), y: 0, a: { anim: 'walkin', t0: V.time, ph: e.uid * 3 }, rich: e.rich, hp: 1, born: V.time }; warm(v.h, ['idle', 'walkin', 'attack', 'hit', 'defeated'], true); later(1.5, function () { V.entering = 0; }); break;
      case 'boss': clearDeck(); var B = bossOf(F.isl.index), bh = handle('boss', B.id); V.foes[e.uid] = { uid: e.uid, kind: 'boss', boss: true, h: bh, x: BX, y: BOSSY, a: { anim: 'idle', t0: V.time }, hp: 1, born: V.time, hidden: true };
        V.intro = { t0: V.time, first: e.first, len: e.enter, cut: e.first ? 1.9 : 0.25, uid: e.uid }; V.dimTo = 0.75; sfx('horn', 0.5); if (e.first) sfx('drum', 0.5); warm(bh, ['idle', 'attack', 'hit', 'windup', 'stagger', 'defeated'], true); warmQ.push([bh, 'windup', 0, true, 0.33]); warmQ.push([bh, 'windup', 0, true, 0.6]); break;
      case 'blow': play(V.hero, 'attack', 4); V.hero.lunge = V.time; V.smears.push({ t0: V.time, x: frontX() - 14, y: -30, r: 22, col: HEROTRAIL }); sfx('hit', 0.14, 140); break;
      case 'skill': V.casts[e.i] = V.time; play(V.hero, e.src === 'fruit' ? 'cast' : 'attack', e.src === 'fruit' ? 0 : 4, e.src === 'fruit' ? 1.5 : 1); V.hero.lunge = e.src === 'fruit' ? 0 : V.time;
        word(hx, -96, e.name, 38, SRC[e.src], 2, 1.0); if (hud.chips && !V.fast) { var ch = hud.chips[e.i]; ch.classList.remove('go'); void ch.offsetWidth; ch.classList.add('go'); }
        if (e.src === 'fruit') V.fxs.push({ type: 'bang', t0: V.time + 0.1, x: V.boss ? BX - 20 : FOEX[1], y: -30, r: 40, col: SRC.fruit }); else V.smears.push({ t0: V.time, x: frontX() - 12, y: -32, r: 32, col: SRC[e.src], big: true });
        if (e.link) { L.links++; V.link = { t0: V.time, from: e.from, to: e.i }; word(frontX() - 4, -116, 'LINK!', 44, GOLD, 3, 1.1); if (!V.fast) showLink(e.from, e.i); sfx('ring_lock', 0.3, 300); } else sfx('cut', 0.22, 200); break;
      case 'expose': v = foeV(e.uid); if (v) v.expose = V.time + K.exposeSecs; break;
      case 'hit': v = foeV(e.uid); if (!v) break; v.tint = { c: 'hot', until: V.time + 0.07 }; if (!v.wind && v.a.anim !== 'windup' && v.a.anim !== 'stagger' && v.a.anim !== 'attack') play(v.a, 'hit', 1);
        sparks(v.x - (v.boss ? 30 : 4), v.boss ? -96 : -38, e.big ? 12 : 4, e.note === 'clang' ? ['#B8C4D8', '#8E9AB4'] : ['#FFE08A', '#FFB03C', '#FF7A2C'], e.big ? 140 : 80, 30); if (e.big) shake(v.boss ? 1.6 : 1.2);
        if (e.big && e.src === 'hero') word(v.x + 6, foeTop(v) - 4, fmt(e.amount), e.link ? 40 : 30, e.link ? GOLD : '#FFE9A8', 1, 0.7); break;
      case 'dodge': v = foeV(e.uid); if (v) { v.dodge = V.time; if (e.src === 'hero') word(v.x + 4, -74, 'MISS', 28, '#9FB0D8', 1, 0.6); } break;
      case 'crack': v = foeV(e.uid); if (v) { v.cracked = true; sparks(v.x - 8, -40, 10, ['#B8C4D8', '#FF9D3C', '#F4E3B0'], 150, 40); if (V.time - (V.crackT || -9) > 0.3) { V.crackT = V.time; word(v.x + 20, -84, 'CRACKED!', 36, CREW.oro.col, 2); } } break;
      case 'spot': v = foeV(e.uid); if (v) { v.spot = V.time + K.spotSecs; word(v.x, -84, 'SPOTTED!', 30, CREW.pim.col, 2); } break;
      case 'bounty': v = foeV(e.uid); if (v) { v.bounty = true; word(v.x, -84, 'MARKED: +25%', 30, GOLD, 2); } break;
      case 'move': m = mateOf(e.id); if (m) mateAct(m, e); break;
      case 'shell': sparks(hx + 14, -34, 8, ['#5FD4E8', '#B8F0FF'], 120, 20); break;
      case 'foeblow': v = foeV(e.uid); if (v) { play(v.a, 'attack', 4); v.lunge = V.time; } break;
      case 'tell': v = foeV(e.uid); if (v) { play(v.a, 'windup', 0); v.wind = V.time + e.secs; } break;
      case 'sweep': v = foeV(F.boss && F.boss.uid); if (v) word(v.x - 30, -170, 'SWEEP!', 36, '#FF9D3C', 2); break;
      case 'hurt': if (V.hero.anim !== 'cast') play(V.hero, 'hit', 1); V.hero.tint = { c: 'red', until: V.time + 0.09 }; sparks(hx + 6, -34, e.heavy ? 12 : 5, ['#FF6A5C', '#FFB0A0'], 110, 20); if (e.heavy) { shake(e.nuke ? 7 : 3); word(hx, -92, '-' + fmt(e.amount), e.nuke ? 48 : 36, '#FF6A5C', e.nuke ? 3 : 2); sfx('hit', 0.4, 100); } else sfx('hit', 0.12, 160); break;
      case 'nukewind': V.wind = { t0: V.time, secs: e.secs }; V.dimTo = 0.6; v = foeV(F.boss.uid); if (v) { play(v.a, 'windup', 0); v.wind = 0; } V.words = []; banner('BROADSIDE!', 'THE CALL BREAKS IT', '#FF8A7C', e.secs, false, 360); sfx('ding', 0.35); sfx('heartbeat', 0.5); break;
      case 'break': L.breaks = (L.breaks || 0) + 1; V.wind = null; V.dimTo = 0; V.broke = { t0: V.time, until: V.time + K.boss.stun + 0.3 }; V.hold = Math.max(V.hold, 0.3); v = foeV(e.uid); if (v) play(v.a, 'stagger', 0); shake(7); V.banner = null; V.words = []; V.noWords = V.time + 0.25; clearWords([372 - 256, 200, 512, 190]); V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.85 }; sfx('slam', 0.6); sfx('ring_lock', 0.5); Object.keys(V.mates).forEach(function (k) { if (!V.mates[k].down && !V.mates[k].dash) later(0.5, function () { play(V.mates[k].a, 'victory', 0); }); }); break;
      case 'nuke': V.wind = null; V.dimTo = 0; V.nuke = { t0: V.time }; V.banner = null; v = foeV(F.boss && F.boss.uid); if (v) play(v.a, 'attack', 4); V.flash = { c: '#FF8A2A', t0: V.time, dur: 0.08, a: 0.7 }; V.fxs.push({ type: 'bang', t0: V.time, x: hx - 30, y: -30, r: 70, col: '#FF6A3C' }); sfx('slam', 0.6); break;
      case 'down': m = mateOf(e.id); if (m) { m.down = true; m.dash = null; play(m.a, 'defeated', 1); } break;
      case 'up': m = mateOf(e.id); if (m) { m.down = false; play(m.a, 'getup', 0); } break;
      case 'rare': if (e.what === 'golden') { V.goldenPost = true; banner('GOLDEN POSTER!', 'x' + K.goldenBeli + ' BELI', GOLD, 1.8); sfx('glory', 0.35); } else if (e.what === 'weapon') { var w = e.weapon; later(0.45, function () { startReveal(w); }); } else if (e.what === 'rich') { banner('GOLD CARRIER!', 'x' + K.richBeli + ' BELI IF YOU CATCH HIM', GOLD, 1.8); sfx('ding', 0.3); } break;
      case 'kill': L.kills++; v = foeV(e.uid); if (v) { delete V.foes[e.uid]; V.bodies.push({ h: v.h, x: v.x, y: v.y, t0: V.time, pay: e.pay, rich: e.rich, golden: V.goldenPost, done: false }); } V.goldenPost = false; shake(1.6); sfx('cut', 0.24, 120); break;
      case 'fled': v = foeV(e.uid); if (v) { v.flee = V.time; word(v.x, -84, 'HE GOT AWAY!', 30, '#9FB0D8', 2); } break;
      case 'waveclear': later(0.8, function () { if (!F.enemies.length) V.post = null; }); break;
      case 'callready': sfx('power', 0.3, 800); break;
      case 'call': L.calls++; V.push = { t0: V.time, dur: 0.62 }; V.band = { t0: V.time, tapped: e.tapped }; play(V.hero, 'cast', 0); V.hero.lunge = 0; V.dimTo = 0.6; later(0.62, function () { if (!V.wind && !V.reveal) V.dimTo = 0; }); V.words = [];
        banner("CAPTAIN'S CALL!", e.tapped ? 'YOUR MOMENT: +30%' : 'ALL HANDS', GOLD, 1.1, true); V.fxs.push({ type: 'bang', t0: V.time + 0.18, x: V.boss ? BX - 20 : FOEX[1], y: -34, r: V.boss ? 90 : 76, col: SRC.fruit, big: true }); later(0.2, function () { shake(5); sfx('slam', 0.45); V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.6 }; }); sfx('cast', 0.4); break;
      case 'bond': m = mateOf(e.id); if (m) word(mateX(m.slot), -40, CREW[e.id].name.toUpperCase() + ' BOND ' + e.level, 28, CREW[e.id].col, 2); sfx('ding', 0.25, 400); break;
      case 'fork': L.forks++; V.dimTo = 0.5; V.words = []; V.banner = null; showFork(e.fork); break;
      case 'pick': pickView(e.which); break;
      case 'stay': hideFork(); V.dimTo = 0; V.starFlash = V.time; banner('WANTED: ' + e.stars + (e.stars === 1 ? ' STAR' : ' STARS'), 'ENEMIES HIT +' + Math.round(K.starDmg * 100 * e.stars) + '%   GOLD +' + Math.round(K.starGold * 100 * e.stars) + '%', '#FF8A7C', 1.8); sfx('drum', 0.4); break;
      case 'port': hideFork(); showPort(e.port); break;
      case 'sail': hidePort(); V.dimTo = 0; break;
      case 'bosswin': V.wind = null; V.broke = null; V.dimTo = 0; V.words = []; V.noWords = V.time + K.wonGap; V.fin = { t0: V.time, beli: e.beli }; V.banner = null; v = foeV(F.boss ? F.boss.uid : -1) || Object.keys(V.foes).map(function (k) { return V.foes[k]; })[0]; if (v) { play(v.a, 'defeated', 1, 0.45); v.dead = true; } play(V.hero, 'attack', 5); shake(6); sfx('slam', 0.7); sfx('glory', 0.5);
        later(1.0, function () { if (SH && SH.coins) SH.coins(800, 470, Math.round(e.beli), 'beli', { n: 14 }); else { PL.beli += Math.round(e.beli); } sfx('coins', 0.5); sfx('fanfare', 0.5); }); break;
      case 'bossloss': V.wind = null; V.dimTo = 0.6; V.banner = null; V.hero.down = true; play(V.hero, 'defeated', 1); sfx('letgo', 0.5); break;
      case 'card': later(1.0, function () { if (S.mode === 'card') showCard(e.card); }); break;
      case 'cardclosed': hideCard(); V.dimTo = 0; if (e.did === 'crew') banner('CREW CHANGED', 'THE BOSS RETURNS WHEN YOU ARE READY', GOLD, 2); else if (e.did === 'levels') banner('LEVELS UP!', 'THE BOSS RETURNS AT THE NEXT PORT', GOLD, 2); else if (e.did === 'rematch') banner('REMATCH AT THE NEXT PORT', 'LET THE CALL WAIT FOR HIS BROADSIDE', GOLD, 2); break;
      case 'washed': V.hero.down = true; play(V.hero, 'defeated', 1); V.wash = { t0: V.time }; V.dimTo = 0.5; V.words = []; sfx('letgo', 0.5); break;
      case 'overboard': if (V.wash) { V.wash.lost = e.lost; V.wash.from = e.from; V.wash.stars = e.stars; V.wash.bank = e.bank; } V.pending = 0; V.starFlash = V.time; later(0.5, function () { for (var q = 0; q < 16; q++) V.coins.push({ x0: 1110, y0: 166, t0: V.time + q * 0.03, dur: 0.7, amt: 0, spill: true, vx: (Math.random() - 0.5) * 400, vy: -200 - Math.random() * 200 }); sfx('coins', 0.3); }); break;
    }
  }

  /* ------------------------------------------------------------------ DRAWING */
  function T(str, x, y, size, col, align, stroke, noRect) { ctx.font = '400 ' + size + "px 'Jersey 25', sans-serif"; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; x = Math.round(x); y = Math.round(y); var o = Math.max(2, Math.round(size / 12)); ctx.fillStyle = stroke || INK;
    [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, -o], [-o, o], [o, o], [0, o * 2], [o, o * 2], [-o, o * 2]].forEach(function (q) { ctx.fillText(str, x + q[0], y + q[1]); }); ctx.fillStyle = col; ctx.fillText(str, x, y);
    if (!noRect) { var w = Math.ceil(ctx.measureText(str).width), h = Math.round(size * 0.8), r = [align === 'left' ? x : align === 'right' ? x - w : x - w / 2, y - h / 2, w, h, str, size]; V.rects.push(r); return r; } }
  function TS(str, x, y, size, col, align, stroke) { var r = T(str, x, y, size, col, align, stroke); V.statics.push([r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8]); return r; }      /* a text that stays put: floating words keep clear of it */
  function glint(wx, wy, r, col) { ctx.fillStyle = col; wx = Math.round(wx); wy = Math.round(wy); ctx.fillRect(wx - r, wy, r * 2 + 1, 1); ctx.fillRect(wx, wy - r, 1, r * 2 + 1); var h = Math.max(1, Math.round(r / 3)); ctx.fillRect(wx - h, wy - 1, h * 2 + 1, 3); ctx.fillRect(wx - 1, wy - h, 3, h * 2 + 1); }
  function arc(wx, wy, r, a0, a1, th, col) { ctx.fillStyle = col; var n = Math.ceil(r * Math.abs(a1 - a0) * 1.3), i; for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, t = Math.sin(Math.PI * i / n), w = Math.max(1, Math.round(th * t)); ctx.fillRect(Math.round(wx + Math.cos(a) * r - w / 2), Math.round(wy + Math.sin(a) * r - w / 2), w, w); } }
  function ell(wx, wy, rx, ry, th, col) { ctx.fillStyle = col; var n = Math.ceil((rx + ry) * 3.4), i; for (i = 0; i < n; i++) { var a = i / n * 6.2832; ctx.fillRect(Math.round(wx + Math.cos(a) * rx - th / 2), Math.round(wy + Math.sin(a) * ry - th / 2), th, th); } }
  function disc(wx, wy, r, col) { ctx.fillStyle = col; r = Math.round(r); for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y)); ctx.fillRect(Math.round(wx) - w, Math.round(wy) + y, w * 2, 1); } }
  function shadow(wx, w) { ctx.fillStyle = BG[V.bg].shadow; ctx.fillRect(Math.round(wx - w / 2), 0, w, 2); ctx.fillRect(Math.round(wx - w / 2 + 2), 2, w - 4, 1); ctx.fillRect(Math.round(wx - w / 2 + 2), -1, w - 4, 1); }
  function world(c) { ctx.setTransform(c.K, 0, 0, c.K, 640 + Math.round((-c.cx + V.sh.x) * c.K), c.gy + Math.round(V.sh.y * c.K)); }
  function screen() { ctx.setTransform(1, 0, 0, 1, 0, 0); }
  function drawBg(c) {
    var B = BG[V.bg], hor = Math.round(c.gy + (-46 + V.sh.y) * c.K), i, y0 = 0, L, k = c.K;
    screen();
    for (i = 0; i < B.sky.length; i++) { var y1 = Math.round(hor * B.sky[i][0]); ctx.fillStyle = (B.storm && V.bolt > 0) ? '#8FA8B8' : B.sky[i][1]; ctx.fillRect(0, y0, 1280, y1 - y0 + 1); y0 = y1; }
    ctx.fillStyle = B.sky[B.sky.length - 1][1]; ctx.fillRect(0, y0, 1280, 644 - y0);
    for (i = 0; i < 6; i++) { var cx = ((i * 260 + V.time * (B.storm ? 14 : 5)) % 1560 + 1560) % 1560 - 200, cy = B.storm ? 4 + (i % 3) * 22 : 70 + (i * 37) % 120, cw = B.storm ? 360 : 150 + (i % 3) * 40; ctx.fillStyle = B.clouds; ctx.fillRect(Math.round(cx / k) * k, cy, cw, B.storm ? 28 : 16); ctx.fillRect(Math.round(cx / k) * k + 24, cy - 12, cw - 70, 12); if (B.storm) ctx.fillRect(Math.round(cx / k) * k + 40, cy + 28, cw - 110, 12); }
    world(c);
    var half = 640 / k + 8;
    for (i = 0; i < B.layers.length; i++) { L = B.layers[i]; var off = -((( (V.boss ? 60 : 0) * L.par) % L.tw) + L.tw) % L.tw, x; for (x = off - L.tw * 2; x < half + c.cx + 8; x += L.tw) if (x + L.tw > -half + c.cx - 8) ctx.drawImage(L.c, Math.round(x), L.top);
      if (L.sea) { ctx.fillStyle = B.storm ? '#7FA6AE' : '#A9D2E2'; for (var j = 0; j < 14; j++) { var sx = ((hs(j, 5) * 700 + Math.floor(V.time * 3 + j) * 37) % 700) - 350, sy = -44 + Math.floor(hs(j, Math.floor(V.time * 1.5 + j)) * 34); ctx.fillRect(Math.round(sx), sy, 4, 1); } } }
    if (c.gy + 44 * k < 644) { ctx.fillStyle = B.floor || '#7C5432'; ctx.fillRect(-half + c.cx - 8, 44, half * 2 + 16, 60); }
  }
  /* the bounty poster on its post: the wave's face and what the next head pays; the body flies through it */
  function drawPost() {
    var p = V.post, x = POSTX, w = 30, h = 43, px = x - 15, py = PY;
    ctx.fillStyle = '#4A3424'; ctx.fillRect(x - 2, PY - 8, 4, 8 - PY); ctx.fillStyle = '#6B4A32'; ctx.fillRect(x - 2, PY - 8, 1, 8 - PY); ctx.fillStyle = '#4A3424'; ctx.fillRect(x - 19, PY - 6, 38, 4); ctx.fillStyle = '#6B4A32'; ctx.fillRect(x - 19, PY - 6, 38, 1);
    if (!p) return; var gold = p.rich || p.golden, torn = p.torn ? V.time - p.torn : -1, roll = clamp((V.time - p.born) / 0.18, 0, 1), hh = Math.round(h * Math.round(roll * 4) / 4);
    function paper(yTop, ht) { ctx.fillStyle = gold ? '#C98A1C' : '#7A6240'; ctx.fillRect(px - 1, yTop - 1, w + 2, ht + 2); ctx.fillStyle = gold ? '#FFE7A0' : '#E9D9A8'; ctx.fillRect(px, yTop, w, ht); }
    if (torn < 0) { if (hh < 4) return; ctx.save(); ctx.beginPath(); ctx.rect(px - 2, py - 2, w + 4, hh + 3); ctx.clip(); paper(py, h); ctx.fillStyle = '#C7B37C'; ctx.fillRect(px, py + 30, w, 1); P.draw(ctx, p.h, px + 1, py + 1, { size: 'bust' }); ctx.restore(); ctx.fillStyle = '#3A3A4A'; ctx.fillRect(x - 1, py - 1, 2, 2); p.full = roll >= 1; }
    else { p.full = false; var fall = Math.round(torn * torn * 260), sw = Math.round(Math.sin(torn * 9) * 3);
      ctx.save(); ctx.beginPath(); ctx.moveTo(px - 2, py - 2); ctx.lineTo(px + w + 2, py - 2); ctx.lineTo(px + w + 2, py + 12); ctx.lineTo(px + 20, py + 20); ctx.lineTo(px + 12, py + 15); ctx.lineTo(px - 2, py + 24); ctx.closePath(); ctx.clip(); paper(py, h); P.draw(ctx, p.h, px + 1, py + 1, { size: 'bust' }); ctx.restore();
      if (fall < 110) { ctx.save(); ctx.translate(sw + Math.round(torn * 30), fall); ctx.beginPath(); ctx.moveTo(px + w + 2, py + 13); ctx.lineTo(px + 20, py + 21); ctx.lineTo(px + 12, py + 16); ctx.lineTo(px - 2, py + 25); ctx.lineTo(px - 2, py + h + 2); ctx.lineTo(px + w + 2, py + h + 2); ctx.closePath(); ctx.clip(); paper(py, h); P.draw(ctx, p.h, px + 1, py + 1, { size: 'bust' }); ctx.restore(); } }
  }
  var WCV = {};
  function weaponCv(w, ang) {      /* the weapon alone, from the character builder's own parts, turned in its pixel-true steps */
    var key = w.id + (w.finish || '') + ang; if (WCV[key] !== undefined) return WCV[key]; var out = null;
    try { var RG = window.RIG, M = window.MAKER, it = RG.ITEMS[w.id], st = it.st && M.STAMPS && M.STAMPS[it.st] ? M.point(M.STAMPS[it.st], ang - 45) : M.point(RG.weapon(it), ang);
      out = M.paint(M.render([{ t: 'st', s: st, x: 0, y: 0, z: 1, m: it.m || 'steel', m2: it.g || 'gold', m3: it.h || 'leather', mG: 'r_' + (it.r || 'common') }]), w.finish || undefined, 0); } catch (e) { out = null; }
    if (!out) { out = mk(9, 34); var g = out.getContext('2d'); g.fillStyle = INK; g.fillRect(2, 0, 5, 26); g.fillRect(0, 24, 9, 4); g.fillRect(3, 26, 3, 8); g.fillStyle = RARCOL[w.rarity] || '#C8D4F0'; g.fillRect(3, 1, 3, 24); g.fillStyle = '#FFD23C'; g.fillRect(1, 25, 7, 2); g.fillStyle = '#7A4A2A'; g.fillRect(4, 27, 1, 6); }
    return (WCV[key] = out);
  }
  var TURNS = [0, 26.57, 63.43, 90, 116.57, 153.43, 180, 206.57, 243.43, 270, 296.57, 333.43];
  function drawReveal() {
    var rv = V.reveal; if (!rv) return; var e = V.time - rv.t0, w = rv.w, col = RARCOL[w.rarity] || GOLD, cx = 640, cy = 330, i, p;
    /* rays that turn in steps, in the colour of the rarity */
    var grow = ease(e / 0.4), rot = Math.floor(e * 8) * 0.098; ctx.save(); ctx.globalAlpha = 0.5 * grow; ctx.fillStyle = col;
    for (i = 0; i < 14; i++) { var a = i / 14 * 6.2832 + rot, r1 = 620 * grow; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 0.09) * r1, cy + Math.sin(a - 0.09) * r1); ctx.lineTo(cx + Math.cos(a + 0.09) * r1, cy + Math.sin(a + 0.09) * r1); ctx.fill(); } ctx.restore();
    disc(cx, cy, 120 * grow, 'rgba(10,18,38,0.85)'); ell(cx, cy, 124 * grow, 124 * grow, 6, col); ell(cx, cy, 136 * grow, 136 * grow, 2, '#FFF0A8');
    /* the weapon turns once, three times its size on the figure */
    p = clamp((e - 0.4) / 1.2, 0, 1); var step = e < 0.4 ? 3 : (3 + Math.floor(p * 12)) % 12, wc = weaponCv(w, TURNS[step]), sc = Math.min(12, Math.floor(330 / Math.max(wc.width, wc.height))) * (e < 0.4 ? Math.max(0.25, Math.round(grow * 4) / 4) : 1);
    ctx.drawImage(wc, Math.round(cx - wc.width * sc / 2), Math.round(cy - wc.height * sc / 2), Math.round(wc.width * sc), Math.round(wc.height * sc));
    for (i = 0; i < 10; i++) { var sa = hs(i, 3) * 6.28 + e * 0.6, sr = 150 + hs(i, 7) * 150, tw = Math.floor(e * 6 + i) % 3; if (tw) glint(cx + Math.cos(sa) * sr, cy + Math.sin(sa) * sr * 0.6, tw * 5, i % 2 ? '#FFF0A8' : col); }
    if (e > 1.6) { /* the banner: name, serial, how many exist */
      var q = ease((e - 1.6) / 0.14), bw = Math.round(1280 * q); ctx.fillStyle = INK; ctx.fillRect(640 - bw / 2, 430, bw, 116); ctx.fillStyle = col; ctx.fillRect(640 - bw / 2, 430, bw, 6); ctx.fillRect(640 - bw / 2, 540, bw, 6);
      if (q > 0.9) { var nm = w.name, ser = '#' + fmt(w.serial), ns = nm.length > 24 ? 44 : 52, wn = textW(nm, ns), ws = textW(ser, 72), x0 = 640 - (wn + 24 + ws) / 2; TS(nm, x0, 474, ns, col, 'left'); TS(ser, x0 + wn + 24, 470, 72, GOLD, 'left'); TS((w.mark ? w.mark + ' · ' : '') + 'NUMBER ' + fmt(w.serial) + ' OF ' + fmt(w.made) + ' IN THE WORLD', 640, 520, 28, CREAM);
        TS('NUMBERED WEAPON!', 640, 226, 44, '#FFF0A8'); if (w.mark === 'EARLY') { ctx.fillStyle = GOLD; ctx.fillRect(1010, 252, 190, 44); ctx.fillStyle = INK; ctx.fillRect(1014, 256, 182, 36); T('FIRST 100!', 1105, 274, 30, GOLD); } } }
    if (e > 1.58 && e < 1.66) { ctx.globalAlpha = 0.7; ctx.fillStyle = '#FFF0A8'; ctx.fillRect(0, 0, 1280, 644); ctx.globalAlpha = 1; }
  }
  function drawIntro(c) {
    var I = V.intro; if (!I) return; var e = V.time - I.t0, B = bossOf(F.isl.index), v = V.foes[I.uid], s;
    if (!v) { V.intro = null; return; } var bh = v.h, name = (bh.name || B.short).toUpperCase(); if (name.length > 20) name = B.short;
    if (e < I.cut && I.first) { /* the giant poster unrolls (kept from round two) */
      var hgt = Math.round(clamp((e - 0.3) / 0.45, 0, 1) * 13) / 13 * 470, x0 = 430, y0 = 76, w = 420; if (hgt > 0) {
      ctx.fillStyle = '#4A3424'; ctx.fillRect(x0 - 22, y0 - 16, w + 44, 20); ctx.fillStyle = '#7A6240'; ctx.fillRect(x0 - 6, y0, w + 12, hgt + 6); ctx.fillStyle = '#E9D9A8'; ctx.fillRect(x0, y0, w, hgt);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, hgt); ctx.clip();
      T('BOSS', 640, y0 + 44, 68, '#B8323C', 'center', '#3A1A12', true); ctx.fillStyle = '#C7B37C'; ctx.fillRect(x0 + 30, y0 + 84, w - 60, 250); ctx.fillStyle = '#7A6240'; ctx.fillRect(x0 + 30, y0 + 84, w - 60, 4);
      ctx.save(); ctx.beginPath(); ctx.rect(x0 + 30, y0 + 88, w - 60, 246); ctx.clip(); s = spr(bh, 'idle', 0, true); ctx.drawImage(s.c, 640 - (s.fx + B.hd[0]) * 4, y0 + 212 - (s.fy + B.hd[1]) * 4, s.c.width * 4, s.c.height * 4); ctx.restore();
      T(name, 640, y0 + 370, name.length > 16 ? 40 : 48, '#3A1A12', 'center', '#E9D9A8', true); T('BOUNTY ' + fmt(F.boss ? F.boss.beli : 0), 640, y0 + 424, 42, '#B8323C', 'center', '#E9D9A8', true);
      ctx.restore(); ctx.fillStyle = '#4A3424'; ctx.fillRect(x0 - 16, y0 + hgt, w + 32, 16); ctx.fillStyle = '#6B4A32'; ctx.fillRect(x0 - 16, y0 + hgt, w + 32, 4); } }
    if (e >= I.cut + 0.2 && e < I.len + 0.5) { var p = ease((e - I.cut - 0.2) / 0.12), bw = Math.round(1280 * p); ctx.fillStyle = INK; ctx.fillRect(1280 - bw, 420, bw, 104); ctx.fillStyle = '#B8323C'; ctx.fillRect(1280 - bw, 426, bw, 6); ctx.fillRect(1280 - bw, 512, bw, 6); if (p > 0.9) { TS(name, 640, 462, 60, '#FFE9B0'); TS('BOSS OF ISLAND ' + (F.isl.index + 1), 640, 500, 26, '#FF8A7C'); } }
    if (e > I.len + 0.5) V.intro = null;
  }
  function impact(c, fx, fy, hxx) {      /* the impact frame: cream bodies and speed lines on ink (kept from round two's finisher) */
    var v = F.boss && V.foes[F.boss.uid] || Object.keys(V.foes).map(function (k) { return V.foes[k]; }).filter(function (q) { return q.boss; })[0], i;
    screen(); ctx.fillStyle = INK; ctx.fillRect(0, 0, 1280, 644); ctx.fillStyle = '#FFE9B0'; var ox = 640 + (BX - 20) * 3, oy = 300;
    for (i = 0; i < 26; i++) { var a = i / 26 * 6.283 + 0.1, r0 = 150 + hs(i, 3) * 120, r1 = 950; ctx.beginPath(); ctx.moveTo(ox + Math.cos(a) * r0, oy + Math.sin(a) * r0); ctx.lineTo(ox + Math.cos(a - 0.02) * r1, oy + Math.sin(a - 0.02) * r1); ctx.lineTo(ox + Math.cos(a + 0.02) * r1, oy + Math.sin(a + 0.02) * r1); ctx.fill(); }
    world(c); if (v) { ctx.save(); ctx.translate(BX + 6, BOSSY - 4); ctx.scale(BS, BS); fig(v.h, 'stagger', 0, true, 0, 0, 'cream'); ctx.restore(); } fig(handle('me', ''), 'attack', 5, false, HEROXB + 30, 0, 'cream'); Object.keys(V.mates).forEach(function (k) { var m = V.mates[k]; fig(m.h, 'attack', 5, false, mateX(m.slot) + 10, 0, 'cream'); }); screen();
  }
  function render() {
    var c = cam(), k = c.K, i, s, e, p, m, v, hx = heroX(), fr;
    ctx.imageSmoothingEnabled = false; V.rects = []; V.statics = [];
    drawBg(c);
    if (!V.boss) drawPost();
    if (V.dim > 0.02) { screen(); ctx.fillStyle = 'rgba(6,10,24,' + (Math.round(V.dim * 8) / 8).toFixed(3) + ')'; ctx.fillRect(0, 0, 1280, 644);
      if (S.fork && S.fork.gold) { var ga = Math.floor(V.time * 6) * 0.07; ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = GOLD; for (i = 0; i < 16; i++) { var a0 = i / 16 * 6.2832 + ga; ctx.beginPath(); ctx.moveTo(1049, 400); ctx.lineTo(1049 + Math.cos(a0 - 0.08) * 900, 400 + Math.sin(a0 - 0.08) * 900); ctx.lineTo(1049 + Math.cos(a0 + 0.08) * 900, 400 + Math.sin(a0 + 0.08) * 900); ctx.fill(); } ctx.restore(); for (i = 0; i < 26; i++) { var gxx = hs(i, 11) * 1280, gyy = ((hs(i, 13) * 644 + V.time * (140 + hs(i, 17) * 160)) % 700) - 30; ctx.fillStyle = INK; ctx.fillRect(Math.round(gxx) - 2, Math.round(gyy) - 2, 16, 16); ctx.fillStyle = i % 3 ? GOLD : '#FFF0A8'; ctx.fillRect(Math.round(gxx), Math.round(gyy), 12, 12); } }
      world(c); }
    /* the beaten fly through the poster */
    for (i = V.bodies.length - 1; i >= 0; i--) { var b = V.bodies[i]; e = V.time - b.t0; var bx, by; if (e < 0.22) { p = e / 0.22; bx = b.x + (POSTX - b.x) * p; by = b.y + (PY + 24) * p - 14 * Math.sin(p * Math.PI); } else { bx = POSTX + 320 * (e - 0.22); by = PY + 24 + 420 * (e - 0.22) * (e - 0.22) - 40 * (e - 0.22); } if (by > 30) continue; fig(b.h, 'defeated', 1 + Math.floor(e * 10), true, bx, Math.min(0, by), e < 0.07 ? 'hot' : null); }
    /* the enemies */
    var foes = Object.keys(V.foes).map(function (q) { return V.foes[q]; }).sort(function (a, b2) { return (b2.a.anim === 'attack') - (a.a.anim === 'attack') || a.y - b2.y || b2.x - a.x; });      /* whoever swings is drawn first, so a slash never covers a neighbour's face */
    for (i = 0; i < foes.length; i++) { v = foes[i]; if (v.hidden) continue; if (v.wind && V.time >= v.wind) { v.wind = 0; play(v.a, 'attack', 4); v.lunge = V.time; }
      fr = frameOf(v.a, v.h); var fx = v.x, fy = v.y, white = 0, tint = v.tint && V.time < v.tint.until ? v.tint.c : null;
      if (v.lunge && V.time - v.lunge < 0.25) fx -= Math.round((v.boss ? 10 : 6) * (1 - (V.time - v.lunge) / 0.25));
      if (v.dodge && V.time - v.dodge < 0.2) fx += 7;
      if (v.boss) { if (V.wind) { white = 0.2; tint = null; }      /* his colours survive; the white is a thick outline that pulses */ if (fr[0] === 'stagger') fy -= 5; if (V.drop && V.time - V.drop < 0.16) fy = BOSSY - 260 * (1 - (V.time - V.drop) / 0.16); if (V.fin) fx += Math.round(50 * ease((V.time - V.fin.t0) / 1.2)); }
      else shadow(fx, 30);
      if (v.boss) { fx = Math.round(fx); fy = Math.round(fy); shadow(fx, 96); ctx.save(); ctx.translate(fx, fy); ctx.scale(BS, BS); if (V.wind) { var ow = Math.floor(V.time * 5) % 2 ? 3 : 2, oi; for (oi = 0; oi < 8; oi++) fig(v.h, fr[0], fr[1], true, Math.round(Math.cos(oi * 0.7854) * ow), Math.round(Math.sin(oi * 0.7854) * ow), 'white'); } fig(v.h, fr[0], fr[1], true, 0, 0, tint, white); ctx.restore(); v.sx = fx; }
      if (v.rich && Math.floor(V.time * 6) % 2) glint(fx + 2, -66, 5, GOLD);
      if (!v.boss) { fig(v.h, fr[0], fr[1], true, fx, fy, tint, white); v.sx = fx; }
      if (v.burn && V.time < v.burn && Math.random() < 0.3) V.parts.push({ x: fx - 8 + Math.random() * 16, y: -10 - Math.random() * 30, vx: 0, vy: -60, life: 0.3, t: 0, col: Math.random() < 0.5 ? '#FF7FC2' : '#FFB03C', s: 2 });
      if ((v.wind && !v.boss) || (v.boss && v.wind && !V.wind)) glint(fx - (v.boss ? 40 : 12), v.boss ? -100 : -52, 6 + Math.round(2 * Math.sin(V.time * 30)), '#FF9D3C'); }
    /* the mates: each acts alone, in his own colour */
    var ms = Object.keys(V.mates).map(function (q) { return V.mates[q]; }).sort(function (a, b2) { return MATEY[a.slot] - MATEY[b2.slot] || a.slot - b2.slot; });
    for (i = 0; i < ms.length; i++) { m = ms[i]; var mx = mateX(m.slot), my = MATEY[m.slot]; if (m.dash) { e = V.time - m.dash.t0; p = e < 0.12 ? ease(e / 0.12) : e < 0.32 ? 1 : e < 0.47 ? 1 - (e - 0.32) / 0.15 : -1; if (p < 0) { m.dash = null; } else { mx = mx + (m.dash.tx - mx) * p; if (m.dash.jump) my -= Math.round(34 * Math.sin(Math.min(1, e / 0.3) * Math.PI)); } }
      fr = frameOf(m.a, m.h); if (m.down) fr = ['defeated', len(m.h, 'defeated') - 1]; if (my > -8) shadow(mx, 28); fig(m.h, fr[0], fr[1], false, mx, my, V.fin && V.time - V.fin.t0 < 0.14 ? 'cream' : null); m.sx = mx; }
    /* the hero */
    var hh = handle('me', ''), hxx = hx, H = V.hero, htint = H.tint && V.time < H.tint.until ? H.tint.c : null; fr = frameOf(H, hh);
    if (H.lunge && V.time - H.lunge < 0.3 && fr[0] === 'attack') hxx += Math.round(12 * (1 - (V.time - H.lunge) / 0.3));
    if (H.down) { fr = ['defeated', Math.min(len(hh, 'defeated') - 1, 1 + Math.floor((V.time - H.t0) * 10))]; }
    shadow(hxx, 30); fig(hh, fr[0], fr[1], false, hxx, 0, htint); H.sx = hxx;
    if (V.time < V.shell) { var pr = 30 + (Math.floor(V.time * 6) % 2); arc(hxx, -28, pr, -2.2, -0.9, 3, '#5FD4E8'); arc(hxx, -28, pr, -0.7, 0.9, 4, '#5FD4E8'); arc(hxx, -28, pr - 3, -0.4, 0.5, 2, '#B8F0FF'); arc(hxx, -28, pr, 2.2, 4.0, 3, '#5FD4E8'); }
    /* effects in the world */
    for (i = V.smears.length - 1; i >= 0; i--) { m = V.smears[i]; e = V.time - m.t0; if (e < 0) continue; if (e > (m.big ? 0.16 : 0.1)) { V.smears.splice(i, 1); continue; } arc(m.x - m.r * 0.6, m.y, m.r, -1.25, 1.25, m.big ? 9 : 6, m.col); arc(m.x - m.r * 0.6 - 2, m.y, m.r, -1.1, 1.1, m.big ? 5 : 3, '#FFD98A'); }
    for (i = V.fxs.length - 1; i >= 0; i--) { var f = V.fxs[i]; e = V.time - f.t0; if (e < 0) continue;
      if (f.type === 'ball') { p = e / 0.24; if (p > 1) { V.fxs.splice(i, 1); continue; } var qx = f.x0 + (f.x1 - f.x0) * p, qy = f.y0 + (f.y1 - f.y0) * p - 22 * Math.sin(p * Math.PI); ctx.fillStyle = INK; ctx.fillRect(Math.round(qx) - 4, Math.round(qy) - 4, 8, 8); ctx.fillStyle = f.col; ctx.fillRect(Math.round(qx) - 3, Math.round(qy) - 3, 6, 6); ctx.fillStyle = '#FFE9B0'; ctx.fillRect(Math.round(qx) - 2, Math.round(qy) - 2, 2, 2); }
      else if (f.type === 'ring') { p = e / 0.35; if (p > 1) { V.fxs.splice(i, 1); continue; } ell(f.x, f.y, f.r * (0.4 + 0.6 * ease(p)), f.r * 0.3 * (0.4 + 0.6 * ease(p)), p < 0.5 ? 3 : 2, f.col); if (p < 0.6) ell(f.x, f.y, f.r * 0.5 * ease(p), f.r * 0.15 * ease(p), 2, '#FFE9B0'); }
      else if (f.type === 'heal') { p = e / 0.6; if (p > 1) { V.fxs.splice(i, 1); continue; } for (var q2 = 0; q2 < 4; q2++) { var px2 = Math.round(f.x - 14 + q2 * 9), py2 = Math.round(-14 - 44 * p - (q2 % 2) * 10); ctx.fillStyle = f.col; ctx.fillRect(px2 - 3, py2 - 1, 7, 3); ctx.fillRect(px2 - 1, py2 - 3, 3, 7); } }
      else if (f.type === 'bang') { p = e / (f.big ? 0.5 : 0.36); if (p > 1) { V.fxs.splice(i, 1); continue; } var rr = f.r * (0.35 + 0.65 * ease(p * 1.5)); if (p < 0.55) { disc(f.x, f.y, rr, f.col); disc(f.x, f.y, rr * 0.72, '#FFC83C'); disc(f.x, f.y, rr * 0.4, '#FFF0C0'); } else { ell(f.x, f.y, rr, rr, 4, f.col); ell(f.x, f.y, rr * 0.8, rr * 0.8, 2, '#FFC83C'); }
        ctx.fillStyle = '#FFE08A'; for (var q3 = 0; q3 < (f.big ? 12 : 8); q3++) { var a3 = q3 / (f.big ? 12 : 8) * 6.283 + 0.3, r3 = rr * (1.05 + 0.5 * p); ctx.fillRect(Math.round(f.x + Math.cos(a3) * r3) - 2, Math.round(f.y + Math.sin(a3) * r3) - 2, 4, 4); } } }
    for (i = V.parts.length - 1; i >= 0; i--) { p = V.parts[i]; ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    if (BG[V.bg].storm) { ctx.fillStyle = 'rgba(160,190,205,0.5)'; for (i = 0; i < 46; i++) { var rx = ((hs(i, 7) * 400 - V.time * 260 - i * 9) % 400 + 400) % 400 - 200 + c.cx, ry = ((hs(i, 9) * 220 + V.time * 520) % 220) - 200; ctx.fillRect(Math.round(rx), Math.round(ry), 1, 5); } }
    if (V.wash && V.time - V.wash.t0 < 1.1) { e = (V.time - V.wash.t0) / 1.1; var wx0 = -260 + 560 * e; for (i = 0; i < 30; i++) { var wh = 46 + Math.round(14 * Math.sin(i * 0.7 + V.time * 12)); ctx.fillStyle = i % 3 ? '#3A7AA6' : '#4C8FB8'; ctx.fillRect(Math.round(wx0 - i * 8), -wh, 8, wh + 40); ctx.fillStyle = '#DCEFF6'; ctx.fillRect(Math.round(wx0 - i * 8), -wh - 3, 8, 4); } }
    if (V.broke && V.time - V.broke.t0 < 0.14) impact(c);
    if (V.fin && V.time - V.fin.t0 < 0.14) impact(c);
    /* ---------------- screen space: bars, tags, words ---------------- */
    screen();
    if (V.post && V.post.full && !V.boss) { s = w2s(c, POSTX, PY + 37); ctx.font = "400 " + Math.round(7.5 * k) + "px 'Jersey 25', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5A2A12'; var st = fmt(V.post.sum); ctx.fillText(st, Math.round(s[0]), Math.round(s[1])); V.rects.push([s[0] - ctx.measureText(st).width / 2, s[1] - 12, ctx.measureText(st).width, 24, st, Math.round(7.5 * k)]); }
    if (!V.boss && !V.reveal && c.K === 4 && (V.post || (S.mode === 'deck' && F.mode === 'farm'))) { s = w2s(c, POSTX, PY - 11); TS('BOUNTY', s[0], s[1], Math.round(6 * k), V.post && (V.post.rich || V.post.golden) ? GOLD : CREAM); }
    for (i = 0; i < foes.length; i++) { v = foes[i]; if (v.boss || v.hidden || v.flee) continue; var fe = F.enemies.filter(function (q) { return q.uid === v.uid; })[0]; if (!fe) continue; s = w2s(c, v.sx || v.x, -66); var bx0 = Math.round(s[0]) - 30, by0 = Math.round(s[1]) - 4, fw = Math.round(clamp(fe.hp / fe.max, 0, 1) * 56);
      ctx.fillStyle = INK; ctx.fillRect(bx0 - 3, by0 - 3, 62, 14); ctx.fillStyle = '#1A2238'; ctx.fillRect(bx0, by0, 56, 8); ctx.fillStyle = v.rich ? GOLD : '#FF6A3C'; ctx.fillRect(bx0, by0, fw, 8); ctx.fillStyle = v.rich ? '#FFF0A8' : '#FFA06C'; ctx.fillRect(bx0, by0, fw, 2);
      var gx = bx0 - 20, gy2 = by0 - 4; if (v.kind === 'shield' && !v.cracked && fe.crack <= 0) { ctx.fillStyle = INK; ctx.fillRect(gx - 2, gy2 - 2, 18, 20); ctx.fillStyle = '#B8C4D8'; ctx.fillRect(gx, gy2, 14, 10); ctx.fillRect(gx + 2, gy2 + 10, 10, 3); ctx.fillRect(gx + 4, gy2 + 13, 6, 3); ctx.fillStyle = '#6E7A94'; ctx.fillRect(gx + 6, gy2 + 2, 2, 10); }
      else if (fe.expose > 0) { ctx.fillStyle = INK; ctx.fillRect(gx - 2, gy2 - 2, 18, 18); ctx.fillStyle = SRC.style; for (var d = 0; d < 7; d++) { ctx.fillRect(gx + d * 2, gy2 + d * 2, 2, 2); ctx.fillRect(gx + 12 - d * 2, gy2 + d * 2, 2, 2); } }
      if (v.bounty) { ctx.fillStyle = INK; ctx.fillRect(bx0 + 60, gy2 - 2, 18, 18); ctx.fillStyle = GOLD; ctx.fillRect(bx0 + 62, gy2, 14, 14); ctx.fillStyle = '#C98A1C'; ctx.fillRect(bx0 + 67, gy2 + 3, 4, 8); } }
    for (i = 0; i < ms.length; i++) { m = ms[i]; var fm = F.mates[m.slot]; if (!fm) continue; s = w2s(c, mateX(m.slot), 3); var w0 = k * 15, x0 = Math.round(s[0] - w0 / 2), y0 = Math.round(s[1]) + 2, per = CREW[m.id].period, fill = fm.down > 0 ? fm.down / K.downSecs : clamp(fm.t / per, 0, 1); ctx.fillStyle = INK; ctx.fillRect(x0 - 3, y0 - 3, w0 + 6, 14); ctx.fillStyle = '#1A2238'; ctx.fillRect(x0, y0, w0, 8); ctx.fillStyle = fm.down > 0 ? (Math.floor(V.time * 4) % 2 ? '#FF4A3C' : '#7A2A24') : CREW[m.id].col; ctx.fillRect(x0, y0, Math.round(w0 * fill), 8); }
    var plain = !V.intro && !V.fin && !V.hero.down && !V.reveal && !(V.broke && V.time - V.broke.t0 < 0.14) && S.mode === 'deck' && !V.band && !V.wind && !V.broke && !V.wash && !V.banner && !(V.push && V.time - V.push.t0 < V.push.dur);
    if (plain && ms.length === 3) { s = w2s(c, mateX(1), -74); s[0] = Math.max(Math.round(s[0]), 170); s[1] = Math.max(Math.round(s[1]) - 30, 216); ctx.fillStyle = INK; ctx.fillRect(s[0] - 66, s[1], 132, 30); ctx.fillStyle = '#0E9C8E'; ctx.fillRect(s[0] - 63, s[1] + 3, 126, 24); ctx.fillStyle = INK; ctx.fillRect(s[0] - 150, s[1] + 13, 84, 4); ctx.fillRect(s[0] + 66, s[1] + 13, 84, 4); ctx.fillRect(s[0] - 150, s[1] + 13, 4, 14); ctx.fillRect(s[0] + 146, s[1] + 13, 4, 14); ctx.font = "400 24px 'Jersey 25', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#D8FFF6'; ctx.fillText('YOUR CREW', s[0], s[1] + 15); V.rects.push([s[0] - 50, s[1] + 4, 100, 22, 'YOUR CREW', 24]); V.statics.push([s[0] - 68, s[1] - 2, 136, 34]); }
    if (plain) { s = w2s(c, hx - 2, -66); s[0] = Math.round(s[0]); s[1] = Math.round(s[1]) - 36 + (Math.floor(V.time * 2) % 2 ? 0 : 4); ctx.fillStyle = INK; ctx.fillRect(s[0] - 34, s[1], 68, 30); ctx.fillRect(s[0] - 10, s[1] + 30, 20, 4); ctx.fillRect(s[0] - 6, s[1] + 34, 12, 4); ctx.fillStyle = '#19C8B4'; ctx.fillRect(s[0] - 31, s[1] + 3, 62, 24); ctx.fillRect(s[0] - 6, s[1] + 27, 12, 4); ctx.fillRect(s[0] - 2, s[1] + 31, 4, 3); ctx.font = "400 26px 'Jersey 25', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#06222A'; ctx.fillText('YOU', s[0], s[1] + 15); V.rects.push([s[0] - 20, s[1] + 4, 40, 22, 'YOU', 26]); V.statics.push([s[0] - 52, s[1] - 6, 104, 48]); }
    /* the call: the hero's eyes cut in (kept from round two's super) */
    if (V.band) { e = V.time - V.band.t0; if (e > 0.5) V.band = null; else { p = ease(e / 0.1); var bx1 = Math.round(-700 + 700 * p); ctx.fillStyle = INK; ctx.fillRect(bx1, 300, 700, 128); ctx.fillStyle = V.band.tapped ? '#C98A1C' : '#0E9C8E'; ctx.fillRect(bx1, 306, 700, 116); ctx.fillStyle = V.band.tapped ? GOLD : '#19C8B4'; ctx.fillRect(bx1, 306, 700, 8); ctx.save(); ctx.beginPath(); ctx.rect(bx1, 306, 700, 116); ctx.clip(); P.draw(ctx, hh, bx1 + 360, 254, { size: 'bust', k: 8 }); ctx.restore(); } }
    /* BROKEN: the top moment of a boss fight */
    if (V.broke) { e = V.time - V.broke.t0; if (V.time > V.broke.until || !F.boss) V.broke = null; else if (e >= 0.14) { var jx = e < 0.5 ? Math.round((Math.random() - 0.5) * 10) : 0, sz = e < 0.24 ? 150 : 112, hd = w2s(c, BX - 10, -97); s = [372, 0]; var by1 = 284;
        ctx.fillStyle = INK; ctx.fillRect(s[0] - 250 + jx, by1 - 56, 500, 112); ctx.fillStyle = '#B8323C'; ctx.fillRect(s[0] - 250 + jx, by1 - 56, 500, 8); ctx.fillRect(s[0] - 250 + jx, by1 + 48, 500, 8); TS('BROKEN!', s[0], by1 - 4, sz, '#FFE9B0', 'center', '#5A1E2A'); V.statics.push([s[0] - 256, by1 - 60, 512, 190]);
        var left = clamp((V.broke.until - 0.3 - V.time) / K.boss.stun, 0, 1); TS('STUNNED: HITS +' + Math.round((K.boss.stunTake - 1) * 100) + '%', s[0], by1 + 82, 32, GOLD); ctx.fillStyle = INK; ctx.fillRect(s[0] - 153, by1 + 104, 306, 16); ctx.fillStyle = GOLD; ctx.fillRect(s[0] - 150, by1 + 107, Math.round(300 * left), 10);
        for (i = 0; i < 5; i++) { var sa2 = V.time * 5 + i * 1.257; glint(hd[0] + Math.cos(sa2) * 110, hd[1] + Math.sin(sa2) * 18, 9, GOLD); } } }
    if (V.wind && F.boss) { e = V.time - V.wind.t0; var need = F.boss.max * K.boss.nukeBreak, got = clamp(1 - F.boss.nukeNeed / need, 0, 1); ctx.fillStyle = INK; ctx.fillRect(160, 300, 400, 22); ctx.fillStyle = '#3A1A22'; ctx.fillRect(164, 304, 392, 14); ctx.fillStyle = '#FF8A7C'; ctx.fillRect(164, 304, Math.round(392 * got), 14); ctx.fillStyle = CREAM; ctx.fillRect(164 + Math.round(392 * clamp(e / V.wind.secs, 0, 1)) - 2, 298, 4, 26); }
    /* floating words, then the one banner */
    if (V.banner) { var bn = V.banner; e = V.time - bn.t0; if (e > bn.life) V.banner = null; else { var ts = bn.big ? 68 : 54, cw = Math.max(textW(bn.text, ts), bn.sub ? textW(bn.sub, 28) : 0) + 70, chh = bn.sub ? 104 : 68, cy2 = (bn.big ? 226 : 232) + (e < 0.08 ? -10 : 0), bxc = bn.x || 640; ctx.fillStyle = INK; ctx.fillRect(bxc - cw / 2, cy2 - 36, cw, chh); ctx.fillStyle = bn.col; ctx.fillRect(bxc - cw / 2, cy2 - 36, cw, 4); ctx.fillRect(bxc - cw / 2, cy2 - 36 + chh - 4, cw, 4); TS(bn.text, bxc, cy2, ts, bn.col); if (bn.sub) TS(bn.sub, bxc, cy2 + 44, 28, CREAM); V.statics.push([bxc - cw / 2, cy2 - 40, cw, chh + 8]); } }
    for (i = V.words.length - 1; i >= 0; i--) { m = V.words[i]; if (m.t > m.life) { V.words.splice(i, 1); continue; } var wr = wordRect(m), wdead = S.mode === 'fork' || wr[1] < (wr[0] > 300 && wr[0] + wr[2] < 924 ? 190 : 212); for (var si = 0; !wdead && si < V.statics.length; si++) if (hitR(wr, V.statics[si])) wdead = true; if (wdead) { V.words.splice(i, 1); continue; } p = m.t / m.life; if (p > 0.8 && Math.floor(V.time * 30) % 2) continue; T(m.text, m.x, m.y - 30 * m.t, Math.round(m.size * (m.t < 0.08 ? 1.2 : 1)), m.col, 'center', null, true); }
    drawIntro(c);
    if (V.fin) { e = V.time - V.fin.t0; if (e >= 0.14 && e < K.wonGap) { ctx.fillStyle = INK; ctx.fillRect(0, 236, 1280, 190); ctx.fillStyle = GOLD; ctx.fillRect(0, 236, 1280, 6); ctx.fillRect(0, 420, 1280, 6); TS('BOSS DOWN!', 640, 290, 96, GOLD); if (e > 0.7) TS('+' + fmt(V.fin.beli) + ' BELI, SAFE AT PORT', 640, 356, 40, '#FFF0A8'); if (e > 1.3) TS('NEXT ISLAND: ' + R.island(F.isl.index + 1).name, 640, 396, 30, CREAM); if (Math.random() < 0.5) sparks(BX + Math.random() * 60 - 30, -60 - Math.random() * 80, 2, ['#FFD23C', '#FFE9A8'], 120, 80); } }
    if (V.wash && V.wash.lost !== undefined) { e = V.time - V.wash.t0; if (e > 0.9 && e < K.lossPause) { ctx.fillStyle = INK; ctx.fillRect(0, 250, 1280, 176); ctx.fillStyle = '#3A7AA6'; ctx.fillRect(0, 250, 1280, 6); ctx.fillRect(0, 420, 1280, 6); TS('WASHED OVERBOARD!', 640, 300, 84, '#9AD8FF'); if (e > 1.4) TS('HOLD -' + fmt(V.wash.lost) + '     WANTED -' + (V.wash.from - V.wash.stars) + ' STARS', 640, 362, 40, '#FF8A7C'); if (e > 2.0) TS('YOUR ' + fmt(PL.beli) + ' BELI AT PORT ARE SAFE', 640, 400, 30, CREAM); } }
    drawReveal();
    /* coins: from the torn poster into the HOLD */
    for (i = V.coins.length - 1; i >= 0; i--) { var cn = V.coins[i]; e = V.time - cn.t0; if (e < 0) continue; var cxp, cyp; if (e > cn.dur) continue; if (cn.spill) { cxp = cn.x0 + cn.vx * e; cyp = cn.y0 + cn.vy * e + 900 * e * e; } else { p = e / cn.dur; var pe = p * p; cxp = cn.x0 + (1110 - cn.x0) * pe; cyp = cn.y0 + (166 - cn.y0) * pe - 60 * Math.sin(p * Math.PI); }
      var cs = cn.big ? 14 : 10; ctx.fillStyle = INK; ctx.fillRect(Math.round(cxp) - cs / 2 - 2, Math.round(cyp) - cs / 2 - 2, cs + 4, cs + 4); ctx.fillStyle = GOLD; ctx.fillRect(Math.round(cxp) - cs / 2, Math.round(cyp) - cs / 2, cs, cs); ctx.fillStyle = '#FFF0A8'; ctx.fillRect(Math.round(cxp) - cs / 2, Math.round(cyp) - cs / 2, cs, 3); }
    if (V.flash) { e = V.time - V.flash.t0; if (e > V.flash.dur) V.flash = null; else { ctx.globalAlpha = V.flash.a; ctx.fillStyle = V.flash.c; ctx.fillRect(0, 0, 1280, 644); ctx.globalAlpha = 1; } }
  }

  /* ---------- the view's own clock */
  function advance(dt) {
    V.time += dt; var i, p, sh = V.sh, v, k;
    for (i = V.later.length - 1; i >= 0; i--) if (V.time >= V.later[i].at) V.later.splice(i, 1)[0].fn();
    if (V.intro && !V.boss && V.time - V.intro.t0 >= V.intro.cut) { V.boss = true; V.drop = V.time; v = V.foes[V.intro.uid]; if (v) { v.hidden = false; play(v.a, 'idle'); } V.flash = { c: '#FFE9B0', t0: V.time, dur: 0.05, a: 0.85 }; V.dimTo = 0; later(0.16, function () { shake(7); sfx('slam', 0.6); sparks(BX, BOSSY - 60, 30, ['#C9A87C', '#8C6B4A', '#E9D9A8'], 200, 60); }); }
    /* enemies walk to their place in the line */
    for (k in V.foes) { v = V.foes[k]; if (v.boss) continue; if (v.flee) { v.x += 170 * dt; if (v.x > 220) delete V.foes[k]; continue; } var idx = -1; for (i = 0; i < F.enemies.length; i++) if (F.enemies[i].uid === v.uid) idx = i; if (idx < 0) { if (V.time - v.born > 1 && !F.queue.length) delete V.foes[k]; continue; }
      var tx = FOEX[Math.min(idx, 2)] + (idx > 2 ? (idx - 2) * 30 : 0), ty = FOEY[Math.min(idx, 2)]; if (v.x > tx + 0.5) { v.x = Math.max(tx, v.x - 78 * dt); if (v.a.anim === 'idle') v.a.anim = 'walkin'; } else if (v.x < tx - 0.5) { v.x = Math.min(tx, v.x + 78 * dt); } else if (v.a.anim === 'walkin') v.a.anim = 'idle'; v.y += clamp(ty - v.y, -30 * dt, 30 * dt); }
    if (sh.a > 0.1) { sh.x = Math.round((Math.random() * 2 - 1) * sh.a); sh.y = Math.round((Math.random() * 2 - 1) * sh.a * 0.6); sh.a *= Math.pow(0.0008, dt); } else { sh.a = 0; sh.x = sh.y = 0; }
    V.dim += (V.dimTo - V.dim) * Math.min(1, dt * 14);
    for (i = V.parts.length - 1; i >= 0; i--) { p = V.parts[i]; p.t += dt; if (p.t > p.life) { V.parts.splice(i, 1); continue; } p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 0 && p.vy > 0) { p.y = 0; p.vy *= -0.3; } }
    for (i = 0; i < V.words.length; i++) V.words[i].t += dt;
    for (i = V.bodies.length - 1; i >= 0; i--) { var b = V.bodies[i], e = V.time - b.t0; if (e >= 0.22 && !b.done) { b.done = true; tear(b); } if (e > 1.1) V.bodies.splice(i, 1); }
    for (i = V.coins.length - 1; i >= 0; i--) { var cn = V.coins[i]; if (V.time - cn.t0 >= cn.dur) { if (!cn.spill) { V.pending = Math.max(0, (V.pending || 0) - cn.amt); if (cn.amt) V.holdPop = V.time; } V.coins.splice(i, 1); } }
    if (BG[V.bg].storm) { if (V.bolt > 0) V.bolt -= dt; else if (Math.random() < dt / 9) V.bolt = 0.07; }
  }

  /* ------------------------------------------------------------------ HUD (DOM: names, numbers, chips, cards, the one button) */
  var TXT = '#FFF3D0', OUT = 'text-shadow:2px 2px #0A1226,-2px 2px #0A1226,2px -2px #0A1226,-2px -2px #0A1226,0 4px #0A1226;';
  var CSS = "#fg{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font:400 28px/1 'Jersey 25',sans-serif;letter-spacing:1px;color:" + TXT + ";-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;background:#0A1226}" +
    "#fg b{font-weight:400}#fgC{position:absolute;left:0;top:0;width:1280px;height:644px;image-rendering:pixelated;cursor:pointer}" +
    ".fgB{position:absolute;top:66px;width:416px;height:66px}.fgB.L{left:16px}.fgB.R{right:16px}" +
    ".fgB .pt{position:absolute;top:0;width:60px;height:60px;border:3px solid #0A1226;background:#22304E;overflow:hidden}.fgB.L .pt{left:0}.fgB.R .pt{right:0}.fgB .pt canvas{position:absolute;left:2px;top:2px;width:56px;height:56px;image-rendering:pixelated}" +
    ".fgB .nm{position:absolute;top:0;height:28px;font-size:28px;line-height:28px;white-space:nowrap;" + OUT + "}.fgB.L .nm{left:76px}.fgB.R .nm{right:76px;text-align:right}" +
    ".fgB .nm b{background:#19C8B4;color:#06222A;padding:0 8px;margin-right:8px;text-shadow:none}.fgB.R .nm b{background:#FF6A3C;color:#2A0A04;margin:0 0 0 8px}" +
    ".fgB .tr{position:absolute;top:32px;width:336px;height:28px;border:3px solid #0A1226;background:#1A2238;overflow:hidden}.fgB.L .tr{left:72px}.fgB.R .tr{right:72px}" +
    ".fgB .tr i,.fgB .tr u{position:absolute;top:0;height:100%;display:block}.fgB.L i,.fgB.L u{left:0}.fgB.R i,.fgB.R u{right:0}.fgB u{background:#FFE9B0;transition:width .5s steps(6)}.fgB.L i{background:#19C8B4;box-shadow:inset 0 5px #6CF0DC,inset 0 -5px #0E9488}.fgB.R i{background:#FF6A3C;box-shadow:inset 0 5px #FFA06C,inset 0 -5px #C8401C}" +
    ".fgB.low i{background:#FF4A3C!important;box-shadow:inset 0 5px #FF9A8C,inset 0 -5px #B02418!important}" +
    ".fgB .tr span{position:absolute;left:0;top:0;width:100%;text-align:center;font-size:26px;line-height:28px;color:" + TXT + ";text-shadow:2px 0 #0A1226,-2px 0 #0A1226,0 2px #0A1226,0 -2px #0A1226,2px 2px #0A1226,-2px 2px #0A1226}" +
    "#fgS{position:absolute;left:444px;top:64px;width:392px;text-align:center;" + OUT + "}#fgS .l1{font-size:30px;line-height:30px;white-space:nowrap}#fgS .pp{height:24px;margin:3px 0 1px;display:flex;justify-content:center;gap:6px;align-items:center}#fgS .wv{font-size:24px;line-height:24px;margin-right:6px;white-space:nowrap;color:#FFE9B0}#fgS .l3{font-size:24px;line-height:24px;white-space:nowrap;color:#BFD0F0}#fgS .l3:empty,#fgS .l2:empty{display:none}" +
    "#fgS .pp i{display:block;width:16px;height:16px;background:#1A2238;border:3px solid #0A1226}#fgS .pp i.on{background:#FFE9B0}#fgS .pp i.now{background:#FF6A3C}#fgS .pp canvas{width:27px;height:27px;image-rendering:pixelated;margin-left:4px}#fgS .l2{font-size:26px;line-height:28px;color:#FFE9B0;white-space:nowrap;display:inline-block;padding:0 10px}#fgS .l2.hot{background:#B8323C;text-shadow:none;border:3px solid #0A1226}#fgS.hide{visibility:hidden}" +
    "#fgW{position:absolute;left:16px;top:136px;height:32px;display:flex;align-items:center;gap:4px;font-size:26px;" + OUT + "}#fgW span{margin-right:6px;color:#FF8A7C}#fgW{gap:3px}#fgW canvas{width:20px;height:20px;image-rendering:pixelated}#fgW.pop canvas.on{animation:fgPop .5s steps(4)}@keyframes fgPop{0%{transform:scale(1.25)}100%{transform:none}}#fgW em{font-style:normal;font-size:22px;letter-spacing:0;color:#FFD23C;margin-left:6px;white-space:nowrap}#fgW em.none{color:#BFD0F0}" +
    "#fgP{position:absolute;left:16px;top:172px;height:30px;font-size:26px;line-height:30px;white-space:nowrap;padding:0 10px;background:#131C40;border:3px solid #0A1226;color:#D8C8FF}#fgP b{color:#FFD23C}#fgP.new{animation:fgNew .3s steps(2) 6}@keyframes fgNew{50%{background:#FFD23C;color:#0A1226}}" +
    "#fgH{position:absolute;right:16px;top:138px;width:330px;height:56px;box-sizing:border-box;border:3px solid transparent;image-rendering:pixelated}#fgH .lb{position:absolute;left:12px;top:2px;font-size:24px;line-height:24px;color:#BFD0F0}#fgH .sub{position:absolute;left:12px;top:25px;font-size:24px;line-height:24px;letter-spacing:0;color:#8FA3D8;white-space:nowrap}#fgH .n{position:absolute;right:12px;top:6px;font-size:40px;line-height:40px;color:#FFD23C}#fgH.pop .n{animation:fgPop .25s steps(3)}#fgH.spill{animation:fgD .3s steps(4) 3}" +
    ".chip{position:absolute;top:552px;width:127px;height:84px;box-sizing:border-box;background:#131C40;border:3px solid #0A1226;overflow:hidden}.chip .sr{display:block;height:28px;font-size:24px;line-height:28px;text-align:center;color:#0A1226}.chip .nm{display:block;margin-top:10px;font-size:24px;line-height:26px;letter-spacing:0;text-align:center;white-space:nowrap;color:" + TXT + "}.chip .cd{position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(6,10,24,.72);pointer-events:none}.chip.go{animation:fgJump .32s steps(4)}@keyframes fgJump{0%{transform:translateY(-22px);filter:brightness(1.8)}100%{transform:none}}" +
    "#fgLk{position:absolute;top:522px;height:20px;display:none;pointer-events:none}#fgLk i{position:absolute;left:0;right:0;top:6px;height:8px;background:#FFD23C;border:3px solid #0A1226;box-sizing:border-box}#fgLk u{position:absolute;left:50%;top:-22px;margin-left:-26px;width:52px;height:52px;box-sizing:border-box;border:9px solid #FFD23C;outline:3px solid #0A1226;border-radius:50%;background:transparent;box-shadow:inset 0 0 0 3px #0A1226}#fgLk.on{display:block;animation:fgLk .9s steps(6) forwards}@keyframes fgLk{0%{transform:scale(1.25);opacity:1}15%{transform:none}80%{opacity:1}100%{opacity:0}}" +
    ".ccard{position:absolute;top:552px;width:166px;height:84px;box-sizing:border-box;background:#131C40;border:3px solid #0A1226;overflow:hidden;cursor:pointer}.ccard canvas{position:absolute;left:3px;top:4px;width:56px;height:56px;image-rendering:pixelated}.ccard .nm{position:absolute;left:64px;top:4px;font-size:26px;line-height:26px;white-space:nowrap}.ccard .ct{position:absolute;left:64px;top:34px;font-size:22px;line-height:22px;letter-spacing:0;color:" + TXT + ";white-space:nowrap}.ccard .tm{position:absolute;left:0;bottom:0;height:10px;width:100%;background:#0A1024}.ccard .tm i{display:block;height:100%;width:0}.ccard.act{animation:fgJump .3s steps(4)}.ccard.q{border-color:#FFD23C}.ccard.down{filter:grayscale(1) brightness(.7)}" +
    "#fgBtn{position:absolute;left:1052px;top:540px;width:218px;height:91px;box-sizing:border-box;border:3px solid #0A1226;background:#1D2A5E;box-shadow:inset 0 0 0 3px #E0A82E,inset 0 3px 0 3px #3A4C96,0 5px 0 #0A1226;cursor:pointer;text-align:center;color:#FFE9B0;image-rendering:pixelated;" + OUT + "}#fgBtn.gold,#fgBtn.w{text-shadow:none;box-shadow:0 5px 0 #0A1226}#fgBtn .lb{position:relative;z-index:1;display:block;margin-top:7px;font-size:26px;line-height:26px;white-space:nowrap}#fgBtn .sb{position:relative;z-index:1;display:block;font-size:24px;line-height:24px;white-space:pre;color:#BFD0F0}#fgBtn.gold .sb{color:#3A1A02}#fgBtn.gold .lb{font-size:44px;line-height:40px;margin-top:4px}" +
    "#fgBtn .g{position:absolute;left:6px;right:6px;top:6px;bottom:6px}#fgBtn .g i{display:block;height:100%;width:0;background:#0E7C86}#fgBtn.gold .g{left:12px;right:12px;top:auto;bottom:6px;height:8px;background:#C98A1C}#fgBtn.gold{color:#3A1A02;animation:fgP .5s steps(2) infinite}#fgBtn.gold .g i{background:#3A1A02}#fgBtn.w{color:#0A1226;animation:fgP .24s steps(2) infinite}#fgBtn.w .lb{font-size:44px;line-height:44px;margin-top:12px}#fgBtn.w .g,#fgBtn.w .sb{display:none}@keyframes fgP{0%{transform:scale(1)}50%{transform:scale(1.06)}}@keyframes fgD{0%{transform:translate(4px,0)}50%{transform:translate(-4px,0)}100%{transform:none}}" +
    ".fgP{position:absolute;box-sizing:border-box;border:3px solid transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;white-space:nowrap;image-rendering:pixelated}" +
    /* the fork */
    "#fgF{position:absolute;left:0;top:200px;width:1280px;height:340px;display:none}#fgF h3{margin:0;font:400 34px/36px 'Jersey 25';text-align:center;letter-spacing:1px;" + OUT + "}#fgF .row{position:absolute;left:0;top:74px;width:1280px;display:flex;justify-content:center;gap:28px}" +
    ".fcard{position:relative;width:390px;height:226px;box-sizing:border-box;border:5px solid #0A1226;padding:10px 16px;cursor:pointer;animation:fgIn .22s steps(4)}@keyframes fgIn{0%{transform:translateY(12px);opacity:0}100%{transform:none;opacity:1}}.fcard.port{background:#1E6A46}.fcard.stay{background:#9C2A30}.fcard.gold{background:#C98A1C;color:#2A1402}.fcard.three{width:372px}" +
    ".fcard h2{margin:0;font:400 50px/50px 'Jersey 25';letter-spacing:2px;white-space:nowrap}.fcard h2.sm{font-size:36px}.fcard .rw{font-size:42px;line-height:46px;color:#FFD23C;white-space:nowrap;margin-top:4px}.fcard .rw small{font-size:26px;color:" + TXT + ";margin-left:8px}.fcard .ln{font-size:26px;line-height:30px;white-space:nowrap}.fcard .cs{font-size:30px;line-height:34px;white-space:nowrap;margin-top:6px;color:#FFD9C8}.fcard.port .cs{color:#BFE8D0}.fcard .cs.sink{display:inline-block;background:#0A1226;color:#FFD23C;padding:2px 10px;font-size:34px;margin-bottom:4px;animation:fgBl .4s steps(2) infinite}@keyframes fgBl{50%{color:#FF6A5C}}" +
    ".fcard canvas{position:absolute;right:12px;top:66px;width:112px;height:112px;image-rendering:pixelated;border:3px solid #0A1226;background:#E9D9A8}.fcard.wren{border-color:#FFD23C;box-shadow:0 0 0 5px #0A1226,0 0 0 9px #FFD23C}.fcard .tab{position:absolute;left:-5px;right:-5px;top:-44px;height:38px;background:#FFD23C;color:#2A1402;font-size:28px;line-height:38px;text-align:center;border:5px solid #0A1226;border-bottom:0;box-sizing:border-box;display:none}.fcard.wren .tab{display:block}" +
    ".fcard.off{filter:grayscale(1) brightness(.55);cursor:default}.fcard.lost{opacity:.3;transform:scale(.94)}.fcard.pick{transform:scale(1.05);border-color:#FFF0A8}.fcard .stamp{position:absolute;right:10px;bottom:8px;font-size:30px;background:#0A1226;color:#FFD23C;padding:2px 10px;display:none}.fcard.pick .stamp{display:block}" +
    ".fcard.gold{animation:fgIn .22s steps(4),fgGl .6s steps(3) infinite}@keyframes fgGl{0%{background:#C98A1C}33%{background:#FFC83C}66%{background:#FFE08A}}.fcard.gold h2{color:#2A1402}.fcard.gold .rw{color:#5A1E02;font-size:50px}.fcard.gold .ln{color:#2A1402}@keyframes fgTw{50%{transform:scale(.4)}}" +
    "#fgF .tm{position:absolute;left:340px;top:314px;width:600px;height:28px;background:#0A1024;border:3px solid #0A1226}#fgF .tm i{display:block;height:100%;width:100%;background:#C98A1C}#fgF .tm b{position:absolute;left:0;right:0;top:0;font-weight:400;font-size:24px;line-height:28px;text-align:center;color:#FFF3D0;white-space:nowrap;" + OUT + "}" +
    /* the port beat and the defeat card */
    "#fgO{position:absolute;left:380px;top:206px;width:520px;box-sizing:border-box;border:3px solid transparent;padding:14px 22px 16px;text-align:center;display:none;image-rendering:pixelated}#fgO h1{margin:0 0 6px;font:400 52px/52px 'Jersey 25';letter-spacing:2px;color:#FFD23C}#fgO p{margin:5px 0;font-size:30px;line-height:32px;white-space:nowrap;opacity:0;transform:translateY(10px);transition:transform .15s steps(3)}#fgO p.on{opacity:1;transform:none}#fgO p.big{font-size:46px;line-height:48px;color:#FFD23C}#fgO p.red{background:#B8323C;display:inline-block;padding:2px 14px;border:3px solid #0A1226}" +
    "#fgK{position:absolute;left:290px;top:190px;width:700px;box-sizing:border-box;border:3px solid transparent;padding:18px 24px 20px;text-align:center;display:none;image-rendering:pixelated}#fgK h1{margin:0 0 8px;font:400 58px/58px 'Jersey 25';letter-spacing:2px;color:#FFE9B0}#fgK p{margin:6px 0;font-size:28px;line-height:32px;white-space:nowrap}#fgK p.fix{font-size:36px;line-height:40px;color:#FFD23C;margin-top:12px}#fgK .fgP{position:relative;display:inline-flex;height:76px;padding:0 28px;font-size:38px;color:#3A1A02;margin-top:14px;animation:fgP .5s steps(2) infinite}#fgK .tm{height:10px;background:#0A1024;border:3px solid #0A1226;margin:16px 60px 0}#fgK .tm i{display:block;height:100%;background:#8FA3D8}";
  var FR = {}, last = {};
  function el(tag, id, cls, html, parent) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html) e.innerHTML = html; (parent || host).appendChild(e); return e; }
  function fr(e, name) { e.style.borderImage = FR[name] + ' 6 fill / 18px'; }
  function set(k, v, fn) { if (last[k] !== v) { last[k] = v; fn(v); } }
  function pix(rows, pal, k) { var c = mk(rows[0].length, rows.length), g = c.getContext('2d'); rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (pal[r[x]]) { g.fillStyle = pal[r[x]]; g.fillRect(x, y, 1, 1); } }); return c; }
  var STAR = ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '..........'], ANCHOR = ['...###...', '...#.#...', '...###...', '.#######.', '....#....', '#...#...#', '#...#...#', '.#######.', '..#####..'];
  function star(on) { return pix(STAR, { '#': on ? '#FFD23C' : '#56628E' }); }
  function buildPlate() { var w = S.weapon; hud.plate.innerHTML = w.name + ' <b>#' + fmt(w.serial) + '</b>'; if (V && V.time - V.plateFlash < 0.2) { hud.plate.classList.remove('new'); void hud.plate.offsetWidth; hud.plate.classList.add('new'); } }
  function buildCards() { for (var i = 0; i < 3; i++) { var m = F.mates[i], c = hud.cards[i], cr = CREW[m.id]; c.innerHTML = '<span class="nm" style="color:' + cr.col + '">' + cr.name.toUpperCase() + '</span><span class="ct"></span><div class="tm"><i style="background:' + cr.col + '"></i></div>'; c.insertBefore(P.canvas(handle('crew', m.id), { size: 'bust', k: 2 }), c.firstChild); c.style.borderColor = ''; } last = {}; }
  function showLink(a, b) { if (a < 0 || a === b) return; var x0 = 10 + Math.min(a, b) * 131 + 63, x1 = 10 + Math.max(a, b) * 131 + 63, L = hud.link; L.style.left = x0 + 'px'; L.style.width = (x1 - x0) + 'px'; L.classList.remove('on'); void L.offsetWidth; L.classList.add('on'); }
  function bossFace(B) { var bc = mk(56, 56), g = bc.getContext('2d'), s = spr(handle('boss', B.id), 'idle', 0, true); g.imageSmoothingEnabled = false; g.drawImage(s.c, 28 - (s.fx + B.hd[0]), 28 - (s.fy + B.hd[1])); return bc; }
  function tapCall(e) { if (e) { e.preventDefault(); e.stopPropagation(); } if (!S) return false; V.taps = (V.taps || 0) + 1; var ok = S.call(); if (!ok && hud.btn) { hud.btn.style.animation = 'none'; void hud.btn.offsetWidth; hud.btn.style.animation = ''; } return ok; }
  function cycleCrew(slot) { var cur = (S.nextCrew || S.crew()).slice(), bench = R.CREW_IDS.filter(function (id) { return cur.indexOf(id) < 0; }), all = R.CREW_IDS, i = all.indexOf(cur[slot]), n; for (n = 1; n <= all.length; n++) { var id = all[(i + n) % all.length]; if (bench.indexOf(id) >= 0) { cur[slot] = id; break; } } var same = cur.every(function (id, k) { return id === S.crew()[k]; }); if (same) S.nextCrew = null; else S.queueCrew(cur); last = {}; sfx('ding', 0.2, 100); }
  function buildHud() {
    var st = document.createElement('style'); st.id = 'fgCss'; st.textContent = CSS; document.head.appendChild(st);
    var mkF = SH && SH.test && SH.test.frame ? SH.test.frame : function () { return 'none'; };
    FR.navy = mkF({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }); FR.gold = mkF({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }); FR.white = mkF({ line: '#05070F', trim: '#FFFFFF', hi: '#FFFFFF', face: '#FFFFFF', lo: '#B8C8E8', lip: 3 }); FR.dark = mkF({ line: '#05070F', trim: '#5A6A9A', hi: '#1C2850', face: '#101836', lo: '#0A1024' });
    cv = el('canvas', 'fgC'); cv.width = 1280; cv.height = 644; ctx = cv.getContext('2d');
    hud.L = el('div', null, 'fgB L', '<div class="pt"></div><div class="nm"><b>YOU</b><span></span></div><div class="tr"><u></u><i></i><span></span></div>');
    hud.R = el('div', null, 'fgB R', '<div class="pt"></div><div class="nm"><span></span><b>ENEMY</b></div><div class="tr"><u></u><i></i><span></span></div>');
    hud.S = el('div', 'fgS', null, '<div class="l1"></div><div class="pp"></div><div class="l3"></div><div class="l2"></div>');
    hud.W = el('div', 'fgW', null, '<span>WANTED</span>'); hud.stars = []; for (var i = 0; i < K.maxStars; i++) { var sc = mk(10, 10); hud.W.appendChild(sc); hud.stars.push(sc); } hud.gold = el('em', null, null, '', hud.W);
    hud.plate = el('div', 'fgP');
    hud.H = el('div', 'fgH', null, '<span class="lb">IN THE HOLD</span><span class="sub">YOURS AT PORT</span><span class="n">0</span>'); fr(hud.H, 'navy');
    hud.chips = K.skills.map(function (s, k) { var c = el('div', null, 'chip', '<span class="sr" style="background:' + SRC[s.src] + '">' + SRCNAME[s.src] + '</span><span class="nm">' + s.name + '</span><div class="cd"></div>'); c.style.left = (10 + k * 131) + 'px'; return c; });
    hud.link = el('div', 'fgLk', null, '<i></i><u></u>');
    hud.cards = [0, 1, 2].map(function (k) { var c = el('div', null, 'ccard'); c.style.left = (538 + k * 170) + 'px'; c.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); cycleCrew(k); }); return c; });
    hud.btn = el('div', 'fgBtn', null, '<span class="lb"></span><span class="sb"></span><div class="g"><i></i></div>');
    hud.fork = el('div', 'fgF'); hud.port = el('div', 'fgO'); fr(hud.port, 'navy'); hud.card = el('div', 'fgK'); fr(hud.card, 'navy');
    hud.L.querySelector('.pt').appendChild(P.canvas(handle('me', ''), { size: 'bust', k: 2 })); hud.L.querySelector('.nm span').textContent = PL.name || 'HERO';
    cv.addEventListener('pointerdown', tapCall); hud.btn.addEventListener('pointerdown', tapCall);
    hud.key = function (e) { if (e.code === 'Space') { e.preventDefault(); tapCall(); } }; window.addEventListener('keydown', hud.key);
    buildCards(); buildPlate();
  }
  function showFork(f) {
    var k = hud.fork, B = bossOf(F.isl.index), three = f.gold, h = '<h3>' + (f.gold ? 'THE BELL RINGS: A GOLDEN WANTED POSTER!' : 'THE HOLD IS YOURS ONLY AT PORT. SAIL HOME, OR STAY OUT?') + '</h3><div class="row">';
    h += '<div class="fcard port' + (three ? ' three' : '') + (f.wren === 'port' ? ' wren' : '') + '" data-p="port"><div class="tab">AUTO PICKS THIS</div><h2' + (f.boss ? ' class="sm"' : '') + '>' + (f.boss ? 'PORT, THEN THE BOSS' : 'PORT') + '</h2><div class="rw">+' + fmt(f.hold) + '<small>SAFE</small></div><div class="ln">LIFE MENDED' + (f.boss ? '' : ' · UPGRADES') + '</div><div class="cs">' + (f.stars > 0 ? 'WANTED -1 STAR' : 'NO +' + Math.round(K.starGold * 100) + '% GOLD') + '</div>' + (f.boss ? '<div class="ln" style="color:#FFD23C">BOSS 100% READY</div>' : '') + '<div class="stamp">YOUR PICK</div></div>';
    h += '<div class="fcard stay' + (three ? ' three' : '') + (f.wren === 'stay' ? ' wren' : '') + (f.refused ? ' off' : '') + '" data-p="stay"><div class="tab">AUTO PICKS THIS</div><h2>STAY OUT</h2>' + (f.refused ? '<div class="rw" style="color:#FFF3D0">THE CREW REFUSES</div><div class="ln">LIFE IS UNDER ' + Math.round(K.refuse * 100) + '%</div>'
      : '<div class="rw">+1 STAR<small>GOLD +' + Math.round(K.starGold * 100) + '%</small></div>' + (f.sink ? '' : '<div class="ln">ENEMIES HIT +' + Math.round(K.starDmg * 100) + '%</div>') + '<div class="cs' + (f.sink ? ' sink' : '') + '">' + (f.sink ? 'WOULD SINK YOU!' : 'ABOUT -' + Math.round(f.expect * 100) + '% LIFE') + '</div><div class="ln">THE HOLD STAYS AT RISK</div>') + '<div class="stamp">YOUR PICK</div></div>';
    if (f.gold) h += '<div class="fcard gold three wren" data-p="gold"><div class="tab">AUTO PICKS THIS</div><h2 class="sm">GOLDEN WANTED</h2><div class="rw">+' + fmt(f.goldGain) + '</div><div class="ln">THIS VOYAGE PAYS x' + K.goldenForkMult + '</div><div class="ln">THEN SAFE TO PORT</div><div class="ln">1 FORK IN ' + Math.round(1 / K.goldenFork) + '</div><div class="stamp">YOUR PICK</div></div>';
    k.innerHTML = h + '</div><div class="tm"><i></i><b>AUTO CHOOSES IN ' + Math.ceil(f.left || K.forkSecs) + ' s</b></div>'; last.fkl = last.fklp = null; k.style.display = 'block'; if (f.boss) { var pc = k.querySelector('.fcard.port'); pc.appendChild(bossFace(B)); }
    [].forEach.call(k.querySelectorAll('.fcard'), function (c) { c.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); V.taps = (V.taps || 0) + 1; S.pickFork(c.getAttribute('data-p')); }); });
    sfx('ding', 0.3); if (f.gold) { later(0.25, function () { sfx('ding', 0.35, 10); }); later(0.5, function () { sfx('ding', 0.35, 10); }); sfx('glory', 0.35); }
  }
  function pickView(which) { [].forEach.call(hud.fork.querySelectorAll('.fcard'), function (c) { c.classList.add(c.getAttribute('data-p') === which ? 'pick' : 'lost'); }); sfx('cut', 0.3); }
  function hideFork() { hud.fork.style.display = 'none'; hud.fork.innerHTML = ''; }
  function showPort(p) {
    var k = hud.port, rows = ['<p class="big">+' + fmt(p.banked) + ' BELI</p>'];
    if (p.golden) rows.push('<p style="color:#FFD23C">GOLDEN WANTED: +' + fmt(p.golden) + ' OF IT</p>');
    rows.push('<p>' + (p.atk || p.life ? 'BOUGHT: ' + (p.atk ? 'ATTACK +' + p.atk : '') + (p.atk && p.life ? ' · ' : '') + (p.life ? 'LIFE +' + p.life : '') : 'NEXT LEVEL COSTS ' + fmt(S.cost())) + '</p>');
    rows.push('<p>LIFE MENDED' + (p.from > p.stars ? ' · WANTED -1 STAR' : '') + '</p>');
    if (p.boss) rows.push('<p class="red">THE BOSS IS READY!</p>'); else rows.push('<p style="color:#BFD0F0">BOSS ' + p.pct + '% READY</p>');
    k.innerHTML = '<h1>SAFE AT PORT</h1>' + rows.join(''); k.style.display = 'block'; V.dimTo = 0.45; V.pending = 0; V.starFlash = V.time;
    [].forEach.call(k.querySelectorAll('p'), function (r, i) { later(0.25 + i * 0.5, function () { r.classList.add('on'); sfx(i ? 'ding' : 'coins', i ? 0.25 : 0.4, 10); }); });
    later(0.25, function () { if (p.banked > 0) { if (SH && SH.coins) SH.coins(1110, 166, p.banked, 'beli', { n: p.golden ? 24 : 10 }); else { PL.beli += p.banked; if (PL.changed) PL.changed('beli'); } } });
    if (p.boss) warm(handle('boss', bossOf(F.isl.index).id), ['idle', 'attack', 'hit', 'windup'], true);
  }
  function hidePort() { hud.port.style.display = 'none'; }
  function showCard(c) {
    var k = hud.card, B = bossOf(F.isl.index);
    k.innerHTML = '<h1>YOU RETREAT</h1><p>' + B.short + ' HAD ' + Math.round((c.bossLeft || 0) * 100) + '% LIFE LEFT.</p><p style="color:#BFD0F0">NOTHING IS LOST: THE HOLD IS KEPT. THE FIX:</p><p class="fix">' + c.text + '</p><div class="fgP" id="fgUp">' + c.button + '</div><div class="tm"><i></i></div>';
    fr(k.querySelector('#fgUp'), 'gold'); k.style.display = 'block'; V.card = true;
    k.querySelector('#fgUp').addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); V.taps = (V.taps || 0) + 1; S.pressCard(); });
  }
  function hideCard() { hud.card.style.display = 'none'; hud.card.innerHTML = ''; V.card = false; }
  function updHud() {
    var h = F.hero, B = bossOf(F.isl.index), b = hud.btn, i, boss = F.mode === 'boss' && F.boss, es = F.enemies, tot = 0, cur = 0, n = es.length + F.queue.length;
    set('hw', Math.round(clamp(h.hp / h.max, 0, 1) * 112) * 3, function (v) { hud.L.querySelector('i').style.width = v + 'px'; hud.L.querySelector('u').style.width = v + 'px'; });
    set('ht', fmt(Math.max(0, h.hp)) + ' / ' + fmt(h.max), function (v) { hud.L.querySelector('.tr span').textContent = v; });
    set('hl', h.hp / h.max < 0.3, function (v) { hud.L.classList.toggle('low', v); });
    es.concat(F.queue).forEach(function (e) { tot += e.max; cur += Math.max(0, e.hp); });
    var kind = boss ? 'boss' : V.wave ? V.wave.kind : '';
    set('fid', kind + F.isl.index, function () { var pt = hud.R.querySelector('.pt'); pt.innerHTML = ''; if (boss) { var bc = bossFace(B); bc.style.cssText = 'position:absolute;left:2px;top:2px;width:56px;height:56px;image-rendering:pixelated'; pt.appendChild(bc); } else if (kind) pt.appendChild(P.canvas(handle('foe', foeId(kind)), { size: 'bust', k: 2 })); hud.R.querySelector('.nm b').textContent = boss ? 'BOSS' : 'ENEMIES'; });
    set('fn', boss ? B.short : V.wave ? V.wave.label + (n ? ' x' + n : '') : '', function (v) { hud.R.querySelector('.nm span').textContent = v; });
    set('fw', tot ? Math.round(clamp(cur / tot, 0, 1) * 112) * 3 : 0, function (v) { hud.R.querySelector('i').style.width = v + 'px'; hud.R.querySelector('u').style.width = v + 'px'; });
    set('ft', boss ? fmt(cur) + ' / ' + fmt(tot) : tot ? fmt(cur) : 'WAVE CLEAR', function (v) { hud.R.querySelector('.tr span').textContent = v; });
    set('s1', F.isl.name, function (v) { hud.S.querySelector('.l1').textContent = v; });
    var done = boss ? 5 : Math.max(0, F.wave - (n ? 1 : 0)), ready = S.ready || { pct: 0 };
    set('pp', done + (boss ? 'b' : '') + n, function () { var s = '<span class="wv">' + (boss ? 'WAVES DONE' : 'WAVE ' + Math.max(1, Math.min(K.wavesPerIsland, done + (n ? 1 : 0))) + ' OF ' + K.wavesPerIsland) + '</span>'; for (var q = 0; q < K.wavesPerIsland; q++) s += '<i class="' + (q < done ? 'on' : q === done && n ? 'now' : '') + '"></i>'; var pp = hud.S.querySelector('.pp'); pp.innerHTML = s; pp.appendChild(pix(ANCHOR, { '#': done >= K.wavesPerIsland ? '#FFD23C' : '#8FA3D8' })); });
    set('s3', F.mode === 'won' || boss ? '' : 'THEN: PORT OR STAY OUT', function (v) { hud.S.querySelector('.l3').textContent = v; });
    set('s2', F.mode === 'won' ? 'ISLAND CLEARED' : boss ? 'BOSS FIGHT' : F.wantBoss || ready.win ? 'BOSS AT NEXT PORT' : (ready.pct || 0) >= 50 ? 'BOSS ' + ready.pct + '% READY' : '', function (v) { var l = hud.S.querySelector('.l2'); l.textContent = v; l.className = 'l2' + (boss || ready.win ? ' hot' : ''); });
    set('sv', !!(V.intro && V.time - V.intro.t0 < V.intro.cut), function (v) { hud.S.className = v ? 'hide' : ''; });
    set('st', S.stars, function (v) { hud.stars.forEach(function (c, q) { c.getContext('2d').clearRect(0, 0, 10, 10); c.getContext('2d').drawImage(star(q < v), 0, 0); c.className = q < v ? 'on' : ''; }); hud.gold.textContent = v ? 'GOLD +' + Math.round(K.starGold * 100 * v) + '% · ENEMIES +' + Math.round(K.starDmg * 100 * v) + '%' : 'NO STARS: NORMAL GOLD'; hud.gold.className = v ? '' : 'none'; hud.W.classList.remove('pop'); if (!V.fast) { void hud.W.offsetWidth; hud.W.classList.add('pop'); } });
    if (!V.reveal) set('wp', S.weapon.name + S.weapon.serial, buildPlate);
    var shown = Math.max(0, Math.round(S.hold - (V.pending || 0)));
    set('hd', shown, function (v) { hud.H.querySelector('.n').textContent = fmt(v); });
    if (!V.reveal) set('hs', S.holdWeapons ? S.holdWeapons + ' WEAPON' + (S.holdWeapons > 1 ? 'S' : '') + ' TOO' : 'YOURS AT PORT', function (v) { hud.H.querySelector('.sub').textContent = v; hud.H.querySelector('.sub').style.color = S.holdWeapons ? '#D8C8FF' : ''; });
    set('hp', V.holdPop, function () { hud.H.classList.remove('pop'); void hud.H.offsetWidth; hud.H.classList.add('pop'); });
    set('hx', V.wash ? V.wash.t0 : 0, function (v) { if (v) { hud.H.classList.remove('spill'); void hud.H.offsetWidth; hud.H.classList.add('spill'); } });
    for (i = 0; i < K.skills.length; i++) set('cd' + i, Math.round(clamp(F.hero.cd[i] / K.skills[i].cd, 0, 1) * 14), function (v) { hud.chips[i].querySelector('.cd').style.height = (v * 4) + 'px'; });
    for (i = 0; i < 3; i++) { var m = F.mates[i], dd = DID[m.id], cnt = dd[1] ? (dd[1] === 'heal' ? F.stats.heal : F.stats[dd[1]]) : (V.moves[m.id] || 0), q = S.nextCrew && S.nextCrew[i] !== m.id ? S.nextCrew[i] : null;
      set('cc' + i, q ? 'PORT: ' + CREW[q].name.toUpperCase() : dd[0] + ' ' + fmt(cnt), (function (c) { return function (v) { c.querySelector('.ct').textContent = v; }; })(hud.cards[i]));
      set('cq' + i, !!q, (function (c) { return function (v) { c.classList.toggle('q', v); }; })(hud.cards[i]));
      set('cdn' + i, m.down > 0, (function (c) { return function (v) { c.classList.toggle('down', v); }; })(hud.cards[i]));
      set('ct' + i, Math.round(clamp(m.t / CREW[m.id].period, 0, 1) * 25), (function (c) { return function (v) { c.querySelector('.tm i').style.width = (v * 4) + '%'; }; })(hud.cards[i])); }
    var full = F.call >= 1 && S.mode === 'deck' && (F.mode === 'farm' || F.mode === 'boss'), wind = !!(boss && F.boss.nuke > 0), mode = full && wind ? 'w' : full ? 'gold' : 'dark';
    set('bm', mode, function (v) { if (v === 'dark') b.style.borderImage = 'none'; else fr(b, v === 'w' ? 'white' : 'gold'); b.className = v === 'dark' ? '' : v; });
    set('bl', mode === 'w' ? 'BREAK IT!' : mode === 'gold' ? 'TAP!' : "CAPTAIN'S CALL", function (v) { b.querySelector('.lb').textContent = v; });
    set('bs', mode === 'gold' ? (boss ? 'OR SAVE THE CALL' : 'CALL NOW: +' + Math.round((K.callTap - 1) * 100) + '%') : 'FILLS BY ITSELF\nTAP WHEN GOLD', function (v) { b.querySelector('.sb').textContent = v; });
    set('bg', mode === 'gold' && !boss ? 100 - Math.round(clamp(F.callReady / K.callAutoDelay, 0, 1) * 20) * 5 : Math.round(F.call * 20) * 5, function (v) { b.querySelector('.g i').style.width = v + '%'; });
    if (S.mode === 'fork' && S.fork) set('fkl' + (S.fork.pick ? 'p' : ''), Math.ceil(S.fork.left), function (v) { var t = hud.fork.querySelector('.tm b'); if (t) t.textContent = S.fork.pick ? 'CHOSEN' : 'AUTO CHOOSES IN ' + v + ' s'; });
    if (S.mode === 'fork' && S.fork) set('fk', Math.round(S.fork.left / K.forkSecs * 30), function (v) { var t = hud.fork.querySelector('.tm i'); if (t) t.style.width = (v / 30 * 100) + '%'; });
    if (S.mode === 'card' && S.card) set('kt', Math.round(S.card.left / K.cardSecs * 40), function (v) { var t = hud.card.querySelector('.tm i'); if (t) t.style.width = (v / 40 * 100) + '%'; });
    var cine = !!(V.reveal || V.fin || (V.intro && V.time - V.intro.t0 < V.intro.cut));
    set('cine', cine, function (v) { b.style.visibility = v ? 'hidden' : 'visible'; });
  }

  /* ------------------------------------------------------------------ the loop */
  function tick(d) { if (V.hold > 0) V.hold -= d; else { acc += d; var guard = 0; while (acc >= K.dt && V.hold <= 0 && guard++ < 400) { acc -= K.dt; S.step(); var evs = S.drain(), i; for (i = 0; i < evs.length; i++) view(evs[i]); } } advance(d); }
  function stepWall(dt) { var n = Math.max(1, Math.ceil(dt / (1 / 60))), d = dt / n, i; for (i = 0; i < n; i++) tick(d); }
  function frame() { render(); updHud(); }
  function loop(now) { raf = requestAnimationFrame(loop); var dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now; try { if (warmQ.length) warmStep(V.intro || S.mode !== 'deck' ? 30 : 4); if (!paused) stepWall(dt * speed); frame(); } catch (err) { API.errors.push(String(err && err.stack || err)); if (API.errors.length > 20) API.errors.length = 20; } }
  function newSession(o) { o = o || {}; S = new R.Session(Object.assign({ seed: seed0 }, o)); F = S.F; if (o.stars) { S.stars = F.stars = o.stars; } if (o.hold) S.hold = o.hold; acc = 0; var keep = V; V = newView(); if (keep) { V.wpnItem = keep.wpnItem; } V.bg = bgOf(F.isl.index); last = {}; S.drain().forEach(view); syncMates(); if (hud.fork) { hideFork(); hidePort(); hideCard(); } API.S = S; API.V = V; }
  function start() {
    BG.harbour = buildHarbour(); BG.reef = buildReef(); BG.harbour.floor = '#7C5432'; BG.reef.floor = '#3E525A';
    var m = /[?&]seed=(\d+)/.exec(location.search); if (m) seed0 = +m[1];
    V = newView(); S = new R.Session({ seed: seed0 }); F = S.F; buildHud(); newSession({}); lastNow = performance.now(); API.ready = window.PAGE_FIGHT.ready = true; raf = requestAnimationFrame(loop);
  }
  function domRects() { var out = []; [].forEach.call(host.querySelectorAll('.nm,.tr span,.l1,.l2,.l3,.wv,#fgF .tm b,#fgW span,#fgW em,#fgP,#fgH .lb,#fgH .sub,#fgH .n,.chip .sr,.chip .nm,.ccard .ct,#fgBtn .lb,#fgBtn .sb,#fgF h3,.fcard h2,.fcard .rw,.fcard .ln,.fcard .cs,.fcard .tab,.fcard .stamp,#fgO h1,#fgO p,#fgK h1,#fgK p,#fgUp'), function (e) { if (!e.textContent || !e.offsetParent) return; var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return; var rg = document.createRange(); rg.selectNodeContents(e); var r = rg.getBoundingClientRect(), hr = host.getBoundingClientRect(), sc = hr.width / 1280; if (r.width < 1) return; out.push([Math.round((r.left - hr.left) / sc), Math.round((r.top - hr.top) / sc), Math.round(r.width / sc), Math.round(r.height / sc), e.textContent.slice(0, 40), Math.round(parseFloat(cs.fontSize))]); }); return out; }
  function drainNow() { S.drain().forEach(view); }
  function clearForTest() { F.enemies = []; F.queue = []; F.boss = null; F.mode = 'farm'; S.mode = 'deck'; S.fork = S.port = S.card = null; clearDeck(); V.boss = false; V.wash = null; V.dimTo = 0; V.banner = null; V.words = []; hideFork(); hidePort(); hideCard(); }
  var UNTIL = { fork: function () { return S.mode === 'fork'; }, port: function () { return S.mode === 'port'; }, card: function () { return S.mode === 'card' && V.card; }, boss: function () { return F.mode === 'boss' && F.boss && F.boss.enter <= 0; }, wind: function () { return !!(F.boss && F.boss.nuke > 0 && F.boss.nuke < K.boss.nukeWind - 0.7); }, broke: function () { return !!(V.broke && V.time - V.broke.t0 > 0.5); }, won: function () { return F.mode === 'won'; }, lost: function () { return F.mode === 'lost'; }, fight: function () { return F.mode === 'farm' && F.inRange().length > 0; }, deck: function () { return S.mode === 'deck' && F.mode === 'farm'; }, link: function () { return !!(V.link && V.time - V.link.t0 > 0.12 && V.time - V.link.t0 < 0.5); }, cast: function () { return V.words.some(function (w) { return K.skills.some(function (s) { return s.name === w.text; }) && w.t > 0.15; }); }, callready: function () { return F.call >= 1; }, reveal: function () { return !!(V.reveal && V.time - V.reveal.t0 > 2.2); }, noreveal: function () { return !V.reveal; }, wash: function () { return !!(V.wash && V.wash.lost !== undefined && V.time - V.wash.t0 > 2.4); } };
  var API = window.FIGHT = {
    ready: false, errors: [], K: K, S: null, V: null,
    state: function () { if (!S) return null; var b = F.boss; return { mode: S.mode, fmode: F.mode, t: +S.t.toFixed(1), island: F.isl.index + 1, wave: F.wave, stars: S.stars, hold: Math.round(S.hold), holdShown: +hud.H.querySelector('.n').textContent.replace(/,/g, ''), bank: Math.round(S.bank), beli: PL.beli, hero: { hp: Math.round(F.hero.hp), max: F.hero.max }, atkLv: F.atkLv, lifeLv: F.lifeLv, call: +F.call.toFixed(2), crew: S.crew(), nextCrew: S.nextCrew, weapon: S.weapon.name + ' #' + S.weapon.serial, plate: hud.plate.textContent, kills: F.kills, calls: F.stats.calls, links: F.stats.links, bossWon: F.bossWon, bossLost: F.bossLost,
      boss: b ? { hp: Math.round(b.hp), max: Math.round(b.max), nuke: +b.nuke.toFixed(1), stun: +b.stun.toFixed(1), age: +b.age.toFixed(1) } : null, fork: S.fork ? JSON.parse(JSON.stringify(S.fork)) : null, card: S.card ? { kind: S.card.kind, text: S.card.text, button: S.card.button } : null, port: S.port ? JSON.parse(JSON.stringify(S.port)) : null, ready: S.ready,
      floats: V.words.filter(function (w) { return w.t <= w.life; }).length + (V.banner ? 1 : 0), words: V.words.filter(function (w) { return w.t <= w.life; }).map(function (w) { return [w.text, w.col]; }), linkOn: hud.link.classList.contains('on') && !!V.link && V.time - V.link.t0 < 0.9, dom: { chips: host.querySelectorAll('.chip').length, chipCols: K.skills.map(function (s) { return [s.name, SRC[s.src]]; }), cards: host.querySelectorAll('.ccard').length, forkCards: host.querySelectorAll('.fcard').length, wren: host.querySelectorAll('.fcard.wren').length, goldButtons: host.querySelectorAll('#fgK .fgP').length, stars: hud.stars.filter(function (c) { return c.className === 'on'; }).length, btn: hud.btn.className }, banner: V.banner ? V.banner.text : null, reveal: !!V.reveal, wind: !!V.wind, broke: !!V.broke, taps: V.taps || 0, log: JSON.parse(JSON.stringify(V.log)), sinceNew: +(S.t - V.log.lastNew).toFixed(1), speed: speed, errors: API.errors.slice(), peopleErrors: (P.errors || []).slice(0, 5), warm: warmQ.length, stats: JSON.parse(JSON.stringify(S.stats)) }; },
    rects: function () { return { canvas: V.rects.map(function (r) { return [Math.round(r[0]), Math.round(r[1]), Math.round(r[2]), Math.round(r[3]), r[4], r[5]]; }).concat(V.words.filter(function (w) { return w.t <= w.life; }).map(function (w) { var r = wordRect(w); return [Math.round(r[0]), Math.round(r[1]), Math.round(r[2]), Math.round(r[3]), w.text, w.size]; })), dom: domRects() }; },
    test: {
      speed: function (x) { speed = x || 1; return speed; },
      pause: function (on) { paused = on !== false; if (paused) frame(); return paused; },
      run: function (sec) { var n = Math.round(sec * 60), i; V.silent = true; V.fast = sec > 1; for (i = 0; i < n; i++) tick(1 / 60); V.silent = V.fast = false; frame(); },
      until: function (name, maxSec) { var n = Math.round((maxSec || 60) * 60), i, C = UNTIL[name]; V.silent = true; for (i = 0; i < n; i++) { if (C()) break; tick(1 / 60); } V.silent = false; frame(); return i < n; },
      setup: function (o) { newSession(o || {}); frame(); return true; },
      tap: function () { return tapCall(); },
      pick: function (which) { return S.pickFork(which); },
      press: function () { return S.pressCard(); },
      fork: function (o) { o = o || {}; clearForTest(); F.wave = K.wavesPerIsland; F.gap = K.waveGap; if (o.hold !== undefined) S.hold = S.take = o.hold; if (o.stars !== undefined) S.stars = F.stars = o.stars; var hp = o.sink ? 0.36 : o.refuse ? 0.22 : o.hp || 0.9; F.hero.hp = Math.round(F.hero.max * hp); S.hpAtStart = o.sink ? 0.95 : o.start || Math.min(1, hp + 0.18);
        var g0 = K.goldenFork; K.goldenFork = o.gold ? 2 : 0; S.openFork(); K.goldenFork = g0; drainNow(); frame(); return JSON.parse(JSON.stringify(S.fork)); },
      golden: function (o) { return API.test.fork(Object.assign({ gold: true, hold: 2170 }, o || {})); },
      boss: function (o) { o = o || {}; if (o.island !== undefined || o.atkLv !== undefined || o.crew) newSession({ island: o.island || 0, atkLv: o.atkLv || 0, lifeLv: o.lifeLv || 0, crew: o.crew }); clearForTest(); F.hero.max = F.life(); F.hero.hp = F.hero.max; F.stars = 0; F.wave = K.wavesPerIsland; F.wantBoss = true; F.gap = 0.05; if (o.call) F.call = 1; frame(); return true; },
      nuke: function () { if (F.boss) { F.boss.nukeT = 0; F.boss.wind = 0; return true; } return false; },
      weapon: function (w) { w = w || { id: 'heavy', base: 'STORMCLEAVER', fin: 'STORM-CHARGED', finish: 'diamond', rarity: 'epic', name: 'STORM-CHARGED STORMCLEAVER', serial: 312, made: 48210, mark: '' }; S.weapon = w; S.weapons.push(w); S.holdWeapons++; view({ type: 'rare', what: 'weapon', weapon: w }); return w; },
      lose: function () { F.hero.hp = 0; return F.mode; },
      link: function () { var e = F.inRange()[0]; if (!e) return false; e.expose = K.exposeSecs; F._gave = 0; F.hero.cd[0] = 3; F.hero.cd[1] = 0; F.hero.t = 0; return true; },
      call: function () { F.call = 1; return true; },
      hurt: function (frac) { F.hero.hp = Math.max(1, Math.round(F.hero.max * frac)); },
      stars: function (n) { S.stars = F.stars = n; }, hold: function (n) { S.hold = n; },
      frame: frame
    }
  };
  window.PAGE_FIGHT = { ready: false,
    open: function (stage, api) { host = document.createElement('div'); host.id = 'fg'; stage.appendChild(host); P = window.PEOPLE; SH = window.SHELL; PL = window.PLAYER;
      P.ready(function () { var go = function () { try { start(); } catch (err) { API.errors.push(String(err && err.stack || err)); } }; if (document.fonts && document.fonts.load) document.fonts.load("30px 'Jersey 25'").then(go, go); else go(); }); },
    close: function () { cancelAnimationFrame(raf); if (hud.key) window.removeEventListener('keydown', hud.key); if (host && host.parentNode) host.parentNode.removeChild(host); var c = document.getElementById('fgCss'); if (c) c.parentNode.removeChild(c); S = F = V = null; hud = {}; last = {}; API.ready = window.PAGE_FIGHT.ready = false; },
    test: API.test };
})();
