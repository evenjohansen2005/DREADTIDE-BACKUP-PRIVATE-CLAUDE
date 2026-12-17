/* HOME HALL concept stills (docs/research/2026-12-14-home-hall.md). Concept pictures only, not a page.
   Art grid: 320x180 logical pixels shown at 4x (1280x720). Text is drawn on the 1280 layer, never under 20 px, hard-edged.
   People are hand-placed STAND-INS (10x16 logical); the real figures come from the avatar builder (pages/shared/people.js). */
(function () {
  var W = 320, H = 180, S = 4;
  var lo, g, hi, t, out, o;
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function line(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy; g.fillStyle = c; for (;;) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } } }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed & 0xffff) / 0x10000; }

  /* ---------- palette ---------- */
  var INK = '#1A1423', WOOD = ['#5B3524', '#7A4A2E', '#9A6238', '#B87D46', '#D9A066'], RAR = { common: '#B8BCC8', uncommon: '#5BD66B', rare: '#4C9BFF', epic: '#B06BFF', legendary: '#FFC83D', mythical: '#FF4F7B', secret: '#FFFFFF' };
  var SKIN = ['#F6C9A0', '#E0A070', '#B87848', '#8A5632'], HAIR = ['#2A1D1A', '#6B3B1E', '#D9A441', '#C9483A', '#E8E2D0', '#3E5C76'];
  var TOPS = ['#C9483A', '#E8E2D0', '#2F4A6B', '#D98A2B', '#3E8E7E', '#7A2E4A', '#F2D16B', '#4A4458'], PANTS = ['#2F3A56', '#5B3524', '#3A3340', '#6B6F5A'];

  /* ---------- people (stand-ins) ---------- */
  function person(x, y, p) { /* x = centre, y = feet; drawn into a small buffer, then stamped with a dark outline */
    p = p || {}; var b = mk(40, 30), q = b.getContext('2d'), f = p.face === -1 ? -1 : 1;
    function r(a, bb, w, h, c) { q.fillStyle = c; q.fillRect(a + 14, bb + 8, w, h); }
    var sk = p.skin || SKIN[0], hr = p.hair || HAIR[0], tp = p.top || TOPS[0], pn = p.pants || PANTS[0], pose = p.pose || 'stand', dy = 0;
    if (pose === 'sleep') { r(0, 13, 6, 5, sk); r(0, 12, 6, 2, hr); r(6, 14, 7, 4, tp); r(13, 15, 6, 3, pn); r(19, 15, 2, 3, INK); }
    else {
      if (pose === 'sit') dy = 3;
      /* legs */
      if (pose === 'sit') { r(3, 13 + dy - 1, 7, 2, pn); r(9, 15, 2, 3, pn); r(9, 17, 3, 1, INK); }
      else if (pose === 'walk' || pose === 'train' || pose === 'duel') { r(1, 13, 3, 2, pn); r(1, 15, 2, 2, pn); r(0, 17, 3, 1, INK); r(6, 13, 3, 2, pn); r(7, 15, 2, 2, pn); r(7, 17, 3, 1, INK); }
      else { r(2, 13, 3, 4, pn); r(5, 13, 3, 4, pn); r(2, 17, 3, 1, INK); r(5, 17, 3, 1, INK); }
      /* body */
      r(2, 8 + dy, 6, 5, tp); r(2, 12 + dy, 6, 1, INK); r(4, 8 + dy, 2, 1, sk);
      /* arms */
      if (pose === 'fish') { r(8, 9 + dy, 3, 2, tp); r(11, 9 + dy, 1, 2, sk); r(1, 9 + dy, 1, 3, tp); }
      else if (pose === 'train') { r(8, 9, 4, 2, tp); r(12, 9, 2, 2, sk); r(0, 8, 2, 2, tp); r(0, 7, 2, 1, sk); }
      else if (pose === 'duel') { r(8, 9, 3, 2, tp); r(11, 9, 1, 2, sk); r(1, 9, 1, 3, tp); }
      else if (pose === 'wave') { r(8, 5 + dy, 1, 4, tp); r(8, 3 + dy, 1, 2, sk); r(1, 9 + dy, 1, 3, tp); r(1, 12 + dy, 1, 1, sk); }
      else if (pose === 'carry') { r(8, 9, 2, 2, tp); r(1, 9, 1, 2, tp); }
      else { r(1, 9 + dy, 1, 3, tp); r(1, 12 + dy, 1, 1, sk); r(8, 9 + dy, 1, 3, tp); r(8, 12 + dy, 1, 1, sk); }
      /* head */
      r(2, 2 + dy, 6, 6, sk); r(2, 1 + dy, 6, 2, hr); r(1, 2 + dy, 2, 4, hr); r(6, 4 + dy, 1, 2, INK); r(4, 4 + dy, 1, 2, INK); r(5, 7 + dy, 2, 1, '#B5525C');
      var hat = p.hat || 'none';
      if (hat === 'straw') { r(0, 1 + dy, 10, 1, '#E9C46A'); r(2, -1 + dy, 6, 2, '#F2D58A'); r(2, 0 + dy, 6, 1, '#C9483A'); }
      else if (hat === 'bandana') { r(2, 0 + dy, 6, 2, '#C9483A'); r(0, 1 + dy, 2, 1, '#C9483A'); r(-1, 2 + dy, 1, 2, '#C9483A'); }
      else if (hat === 'tricorn') { r(0, 0 + dy, 10, 2, '#2B2233'); r(2, -2 + dy, 6, 2, '#2B2233'); r(4, -1 + dy, 2, 1, '#F2D16B'); }
      else if (hat === 'cap') { r(2, 0 + dy, 6, 2, '#E8E2D0'); r(7, 1 + dy, 3, 1, '#2F4A6B'); }
      else if (hat === 'crownless') { }
      if (pose === 'carry') { r(8, 6, 6, 5, WOOD[3]); r(8, 6, 6, 1, WOOD[1]); r(8, 10, 6, 1, WOOD[1]); }
      if (pose === 'duel') { r(12, 3, 1, 7, '#D8DEE9'); r(11, 9, 3, 1, '#F2D16B'); }
      if (pose === 'train' && p.spark) { r(15, 7, 1, 1, '#FFF4C2'); r(16, 9, 2, 1, '#FFF4C2'); r(15, 12, 1, 1, '#FFF4C2'); }
    }
    /* outline */
    var ob = mk(40, 30), oq = ob.getContext('2d'); oq.drawImage(b, 0, 0); oq.globalCompositeOperation = 'source-in'; oq.fillStyle = p.you ? '#FFFFFF' : INK; oq.fillRect(0, 0, 40, 30);
    var X = Math.round(x) - 19, Y = Math.round(y) - 26;
    g.save(); if (f === -1) { g.translate(Math.round(x) * 2 , 0); g.scale(-1, 1); }
    if (p.ghost) g.globalAlpha = 0.45;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { g.drawImage(ob, X + d[0], Y + d[1]); });
    g.drawImage(b, X, Y); g.restore();
    if (p.shadow !== false && pose !== 'sleep') { g.fillStyle = 'rgba(10,8,20,.35)'; g.fillRect(Math.round(x) - 5, Math.round(y), 10, 1); }
  }
  function rod(x, y, f, len, drop) { /* fishing rod from the hand of a 'fish' pose */ f = f || 1; var hx = x + f * 7, hy = y - 8; line(hx, hy, hx + f * len, hy - len, WOOD[1]); line(hx + f * len, hy - len, hx + f * len, hy - len + drop, '#E8E2D0'); R(hx + f * len - 1, hy - len + drop, 3, 2, '#C9483A'); }
  function fish(x, y, rar, big) { var c = RAR[rar] || rar, k = big ? 2 : 1; R(x - 1, y - 1, 7 * k + 2, 4 * k + 2, INK); R(x, y, 5 * k, 4 * k, c); R(x + 5 * k, y + k, 2 * k, 2 * k, c); R(x + k, y + k, k, k, INK); R(x + k, y + 3 * k, 3 * k, k, 'rgba(0,0,0,.25)'); }
  function pet(x, y, rar) { /* the rarest fish swims beside its owner in a bubble */ R(x - 2, y - 2, 12, 9, 'rgba(180,230,255,.35)'); R(x - 1, y - 3, 10, 1, 'rgba(255,255,255,.6)'); fish(x, y, rar); }

  /* ---------- scenery bits ---------- */
  function sky(bands, y1) { var n = bands.length, h = Math.ceil(y1 / n); for (var i = 0; i < n; i++) R(0, i * h, W, h, bands[i]); }
  function cloud(x, y, w, c) { R(x, y, w, 4, c || '#FFFFFF'); R(x + 4, y - 3, w - 10, 3, c || '#FFFFFF'); R(x + 8, y - 5, w - 22, 2, c || '#FFFFFF'); R(x + 2, y + 4, w - 6, 1, 'rgba(120,150,200,.35)'); }
  function sea(y0, cols) { var h = Math.ceil((H - y0) / cols.length); for (var i = 0; i < cols.length; i++) R(0, y0 + i * h, W, h, cols[i]); seed = 11; for (var k = 0; k < 46; k++) { var x = rnd() * W, y = y0 + 1 + rnd() * (H - y0 - 2); R(x, y, 4 + rnd() * 8, 1, 'rgba(255,255,255,.28)'); } R(0, y0, W, 1, 'rgba(255,255,255,.55)'); }
  function planks(x, y, w, h, a, b2) { R(x, y, w, h, a || WOOD[2]); for (var yy = y + 3; yy < y + h; yy += 4) R(x, yy, w, 1, b2 || WOOD[1]); seed = x + y; for (var k = 0; k < w / 9; k++) R(x + rnd() * w, y + Math.floor(rnd() * h / 4) * 4, 1, 3, b2 || WOOD[1]); }
  function deck(x, y, w) { R(x, y, w, 2, WOOD[4]); R(x, y + 2, w, 2, WOOD[1]); }
  function lantern(x, y, on) { R(x, y, 1, 3, INK); R(x - 2, y + 3, 5, 5, INK); R(x - 1, y + 4, 3, 3, on === false ? '#5B5566' : '#FFD86B'); if (on !== false) { g.fillStyle = 'rgba(255,216,107,.16)'; g.fillRect(x - 7, y - 1, 15, 14); g.fillRect(x - 4, y + 1, 9, 9); } }
  function barrel(x, y) { R(x, y - 9, 8, 9, WOOD[2]); R(x, y - 7, 8, 1, '#3A3340'); R(x, y - 3, 8, 1, '#3A3340'); R(x - 1, y - 6, 1, 4, WOOD[1]); R(x + 8, y - 6, 1, 4, WOOD[1]); }
  function crate(x, y, s) { s = s || 8; R(x, y - s, s, s, WOOD[3]); R(x, y - s, s, 1, WOOD[1]); R(x, y - 1, s, 1, WOOD[1]); R(x, y - s, 1, s, WOOD[1]); R(x + s - 1, y - s, 1, s, WOOD[1]); line(x, y - s, x + s - 1, y - 1, WOOD[1]); }
  function dummy(x, y) { R(x - 1, y - 12, 2, 12, WOOD[1]); R(x - 4, y - 16, 8, 7, '#D9B27A'); R(x - 4, y - 13, 8, 1, '#C9483A'); R(x - 6, y - 12, 12, 2, WOOD[1]); R(x - 3, y - 20, 6, 4, '#D9B27A'); R(x - 4, y, 8, 1, WOOD[0]); }
  function ladder(x, y0, y1) { R(x, y0, 1, y1 - y0, WOOD[0]); R(x + 5, y0, 1, y1 - y0, WOOD[0]); for (var y = y0 + 2; y < y1; y += 3) R(x, y, 6, 1, WOOD[3]); }
  function chest(x, y, glow) { if (glow) { g.fillStyle = 'rgba(255,216,107,.22)'; g.fillRect(x - 6, y - 20, 24, 20); g.fillRect(x - 2, y - 26, 16, 26); } R(x, y - 8, 12, 8, WOOD[1]); R(x, y - 10, 12, 3, WOOD[3]); R(x, y - 7, 12, 1, '#F2D16B'); R(x + 5, y - 7, 2, 3, '#F2D16B'); if (glow) { R(x + 1, y - 12, 10, 2, '#FFF4C2'); } }
  function flag(x, y, c, w) { w = w || 12; R(x, y, w, 7, c); R(x + w, y + 1, 2, 5, c); R(x + 3, y + 2, 4, 3, '#F4EFE0'); R(x + 4, y + 3, 1, 1, INK); R(x + 6, y + 3, 1, 1, INK); }
  function signpost(x, y, w) { R(x + (w >> 1) - 1, y + 6, 2, 8, WOOD[0]); R(x, y, w, 7, WOOD[4]); R(x, y, w, 1, '#F1D9A8'); R(x, y + 6, w, 1, WOOD[1]); }
  function palm(x, y, h) { for (var i = 0; i < h; i += 3) R(x + Math.round(Math.sin(i / 9) * 2), y - i - 3, 3, 3, i % 6 ? '#8A5A3A' : '#6B4028'); var tx = x + Math.round(Math.sin(h / 9) * 2), ty = y - h; [[-10, 1], [-7, -2], [-3, -4], [2, -4], [6, -2], [8, 1]].forEach(function (d, i) { R(tx + d[0], ty + d[1], 6, 2, i % 2 ? '#2E8B57' : '#3FA66B'); R(tx + d[0] + (d[0] < 0 ? -2 : 4), ty + d[1] + 2, 4, 2, '#2E8B57'); }); R(tx, ty - 1, 3, 3, '#6B4028'); }
  function island(x, y, w, h) { R(x, y - 2, w, 2, '#E8D49A'); R(x + 4, y - h, w - 8, h - 2, '#3FA66B'); R(x + 10, y - h - 4, w - 24, 4, '#3FA66B'); R(x + 4, y - 4, w - 8, 2, '#2E8B57'); }
  function hullShip(x, y, w, c1, c2) { /* a small ship seen from the side, waterline at y */ R(x, y - 8, w, 8, c1); R(x + 2, y - 10, w - 4, 2, c2); R(x - 3, y - 10, 5, 3, c1); R(x + w - 2, y - 12, 5, 5, c1); R(x, y - 3, w, 1, c2); R(x + (w >> 1), y - 34, 2, 24, WOOD[0]); R(x + (w >> 1) - 9, y - 32, 20, 14, '#F4EFE0'); R(x + (w >> 1) - 9, y - 20, 20, 2, '#D8CFB8'); }

  /* ---------- text layer (1280x720, hard-edged) ---------- */
  var FONT = "'Jersey 25', monospace", texts = [];
  function T(str, x, y, size, col, al, plate) { texts.push({ s: String(str), x: x, y: y, z: size || 24, c: col || '#FFF7E0', a: al || 'center', p: plate }); }
  function tw(str, size) { t.font = size + 'px ' + FONT; return Math.ceil(t.measureText(str).width); }
  function plate(x, y, w, h, bg, bd) { /* hi-res plate on the 4 px grid */ x = Math.round(x / 4) * 4; y = Math.round(y / 4) * 4; w = Math.ceil(w / 4) * 4; h = Math.ceil(h / 4) * 4; o.fillStyle = bd || INK; o.fillRect(x - 4, y, w + 8, h); o.fillRect(x, y - 4, w, h + 8); o.fillStyle = bg || '#0E1428'; o.fillRect(x, y, w, h); return { x: x, y: y, w: w, h: h }; }
  var plates = [];
  function P(x, y, w, h, bg, bd) { plates.push([x, y, w, h, bg, bd]); }
  function Pfn(fn) { plates.push(fn); }

  /* ---------- head tags ---------- */
  var NAMES = ['K0RSAIR', 'MIKA_77', 'saltydog', 'Nova', 'ReefRunner', 'Bo', 'PIXELPETE', 'lunasea', 'Tidebreaker', 'anchorboy', 'Wren', 'CaptainOats', 'ZeeZee', 'dory99', 'Gull', 'Mango', 'brinecat', 'Finn', 'OTTO', 'Squall', 'Peggy', 'Rumble', 'Koi', 'Juno'];
  function fmtB(n) { return n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(0) + 'K' : '' + n; }
  /* mode: 'name' (20 px name only), 'mid' (name + LV chip), 'full' (name / LV + Beli + story flag) ; x,y = logical head-top centre */
  function tag(x, y, d, mode, lift) {
    var X = x * S, Y = y * S - (lift || 0), nm = d.name.length > 11 ? d.name.slice(0, 10) + '…' : d.name;
    if (mode === 'dot') { Pfn(function () { o.fillStyle = INK; o.fillRect(X - 8, Y - 20, 16, 16); o.fillStyle = d.you ? '#FFFFFF' : '#FFF7E0'; o.fillRect(X - 4, Y - 16, 8, 8); }); return; }
    if (mode === 'name') { var w = tw(nm, 20) + 12; P(X - w / 2, Y - 28, w, 20, 'rgba(14,20,40,.86)'); T(nm, X, Y - 11, 20, d.you ? '#FFFFFF' : '#FFF7E0'); return; }
    if (mode === 'mid') { var lv = '' + d.lvl, w1 = tw(nm, 22), w2 = tw(lv, 22) + 12, wt = w1 + w2 + 20; P(X - wt / 2, Y - 32, wt, 24, 'rgba(14,20,40,.9)'); P(X - wt / 2, Y - 32, w2, 24, '#F4EFE0', INK); T(lv, X - wt / 2 + w2 / 2, Y - 13, 22, INK); T(nm, X - wt / 2 + w2 + 8 + w1 / 2, Y - 13, 22, d.you ? '#FFFFFF' : '#FFF7E0'); return; }
    /* full */
    var l2 = 'LV ' + d.lvl + '  $' + fmtB(d.beli), st = d.story, w3 = Math.max(tw(nm, 26), tw(l2, 22) + 40 + tw(st, 22)) + 20;
    P(X - w3 / 2, Y - 64, w3, 56, 'rgba(14,20,40,.92)', d.you ? '#FFFFFF' : INK);
    T(nm, X, Y - 41, 26, d.you ? '#FFFFFF' : '#FFF7E0'); T(l2, X - w3 / 2 + 10, Y - 15, 22, '#F2D16B', 'left');
    var fx = X + w3 / 2 - 10 - tw(st, 22) - 24; Pfn(function () { storyFlag(fx, Y - 32, d.sea || 1); }); T(st, X + w3 / 2 - 10, Y - 15, 22, '#BFE3FF', 'right');
    Pfn(function () { o.fillStyle = d.you ? '#FFFFFF' : INK; o.fillRect(X - 4, Y - 8 + 4, 8, 4); });
  }
  function storyFlag(x, y, seaNo) { /* the story icon: a pennant with 1, 2 or 3 notches = East Blue, Grand Line, New World */ x = Math.round(x / 4) * 4; y = Math.round(y / 4) * 4; o.fillStyle = '#F4EFE0'; o.fillRect(x, y, 4, 20); o.fillStyle = '#E86A4A'; o.fillRect(x + 4, y, 16, 12); o.fillStyle = '#0E1428'; for (var i = 0; i < seaNo; i++) o.fillRect(x + 4 + i * 6, y + 8, 4, 4); }
  function bubble(x, y, str, kind) { /* chat bubble above a head tag; kind 'quick' = preset phrase (dashed tail) */ var X = x * S, Y = y * S, w = tw(str, 24) + 24; Pfn(function () { var p = plate(X - w / 2, Y - 36, w, 32, '#FFFDF2', INK); o.fillStyle = INK; o.fillRect(X - 8, p.y + p.h + 4, 12, 4); o.fillRect(X - 4, p.y + p.h + 8, 8, 4); o.fillStyle = '#FFFDF2'; o.fillRect(X - 4, p.y + p.h, 8, 4); o.fillRect(X - 4, p.y + p.h + 4, 4, 4); if (kind === 'quick') { o.fillStyle = '#E86A4A'; o.fillRect(p.x, p.y, 8, p.h); } }); T(str, X + (kind === 'quick' ? 4 : 0), Y - 13, 24, INK); }
  function sign(x, y, str, size, bg, fg) { var X = x * S, Y = y * S, z = size || 24, w = tw(str, z) + 20; P(X - w / 2, Y, w, z + 4, bg || '#F1D9A8', WOOD[0]); T(str, X, Y + z - 2, z, fg || '#3A2416'); }
  function caption(n, title, line, y) { y = y || 16; P(16, y, tw('C' + n + '  ' + title, 36) + 32, 44, 'rgba(14,20,40,.94)'); T('C' + n + '  ' + title, 32, y + 33, 36, '#FFF7E0', 'left'); if (line) { P(16, y + 56, tw(line, 24) + 32, 32, 'rgba(14,20,40,.94)'); T(line, 32, y + 80, 24, '#F2D16B', 'left'); } }

  /* demo players */
  function crowd(n) { seed = 3; var a = []; for (var i = 0; i < n; i++) { var arc = 1 + Math.floor(rnd() * rnd() * 18), sea = arc <= 6 ? 1 : arc <= 13 ? 2 : 3; a.push({ name: NAMES[i % NAMES.length], lvl: Math.max(1, Math.floor(4 + rnd() * rnd() * 220)), beli: Math.floor(Math.pow(10, 3 + rnd() * 9)), story: (sea === 1 ? 'EAST ' : sea === 2 ? 'GRAND ' : 'NEW ') + arc, sea: sea, skin: SKIN[Math.floor(rnd() * 4)], hair: HAIR[Math.floor(rnd() * 6)], top: TOPS[Math.floor(rnd() * 8)], pants: PANTS[Math.floor(rnd() * 4)], hat: ['none', 'straw', 'bandana', 'tricorn', 'cap', 'none'][Math.floor(rnd() * 6)], fishR: ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical'][Math.floor(rnd() * rnd() * 6)] }); } a[0].you = true; a[0].lvl = 47; a[0].beli = 2.5e6; a[0].story = 'EAST 5'; a[0].sea = 1; a[0].hat = 'straw'; a[0].top = TOPS[0]; return a; }
  function put(d, x, y, pose, face, extra) { var p = { skin: d.skin, hair: d.hair, top: d.top, pants: d.pants, hat: d.hat, pose: pose || 'stand', face: face || 1, you: d.you }; if (extra) for (var k in extra) p[k] = extra[k]; person(x, y, p); d._x = x; d._y = y - (pose === 'sit' ? 16 : pose === 'sleep' ? 9 : 20); }

  var API = { W: W, H: H, S: S, R: R, line: line, person: person, rod: rod, fish: fish, pet: pet, sky: sky, cloud: cloud, sea: sea, planks: planks, deck: deck, lantern: lantern, barrel: barrel, crate: crate, dummy: dummy, ladder: ladder, chest: chest, flag: flag, signpost: signpost, palm: palm, island: island, hullShip: hullShip, T: T, tw: tw, P: P, Pfn: Pfn, plate: function () { return plate.apply(null, arguments); }, tag: tag, bubble: bubble, sign: sign, caption: caption, crowd: crowd, put: put, fmtB: fmtB, storyFlag: storyFlag, INK: INK, WOOD: WOOD, RAR: RAR, SKIN: SKIN, HAIR: HAIR, TOPS: TOPS, PANTS: PANTS, FONT: FONT, G: function () { return g; }, O: function () { return o; }, rnd: rnd, setSeed: function (s) { seed = s; } };
  window.HALL = API; API.scenes = {}; API._swap = function (ng) { g = ng; };

  API.render = function (name, canvas) {
    lo = mk(W, H); g = lo.getContext('2d'); g.imageSmoothingEnabled = false;
    hi = mk(W * S, H * S); t = hi.getContext('2d'); texts = []; plates = [];
    out = canvas; out.width = W * S; out.height = H * S; o = out.getContext('2d'); o.imageSmoothingEnabled = false;
    API.scenes[name]();
    o.drawImage(lo, 0, 0, W * S, H * S);
    plates.forEach(function (p) { if (typeof p === 'function') p(); else plate(p[0], p[1], p[2], p[3], p[4], p[5]); });
    /* text: draw, then threshold alpha so edges are hard */
    t.clearRect(0, 0, hi.width, hi.height); t.textBaseline = 'alphabetic';
    texts.forEach(function (q) { t.font = q.z + 'px ' + FONT; t.textAlign = q.a; t.fillStyle = q.c; t.fillText(q.s, Math.round(q.x), Math.round(q.y)); });
    var im = t.getImageData(0, 0, hi.width, hi.height), d = im.data; for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 120 ? 255 : 0; t.putImageData(im, 0, 0);
    o.drawImage(hi, 0, 0);
  };
})();
