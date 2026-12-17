/* THE LOG: the collection page of the Fishing page, by zone, with a prize per finished set and the same zone again in gold, diamond, ...
   (owner, 2026-12-14: "collect everything of a zone, get a reward, and then u have the exact same zone but for like gold, diamond, festive, etc").
   One file, no dependencies: window.LOGPAGE = { open(host, api), close() }. Every selector starts with .lg- ; the frames are made here (ui.js is not needed).
   The api is described at LOGPAGE.open below. The design came from lab/log/ (final.html = the mockup this follows). */
(function () {
  'use strict';
  var api, host, root, S = null, timers = [], raf = 0, anim = null, sprC = {}, frC = {}, styled = false, kinds, zones, NF;
  var DEEP = ['#1B4E96', '#184486', '#143872', '#17285E', '#141C4A', '#110F36', '#0B0B26', '#0B0B26', '#0B0B26', '#0B0B26'];

  // ===================== PLACEHOLDER REWARDS (the economy is not designed: every number here is a stand-in) =====================
  // reward(zoneIndex, finishIndex) -> { text, short, type, value }. finishIndex 0 = the normal set, i = api.finishes[i - 1].
  // Deeper zones and rarer finishes pay more. types: 'beliZone' (value = +% Beli in that zone), 'beliZoneMult' (value = x Beli in that zone),
  // 'luck' (value = +luck for ever), 'rodSkin' (value = 'finishId:zone'), 'rolls' (value = rolls), 'title' (value = the title).
  function reward(zi, fi) {
    var z = the(zi), v, rank;
    if (fi === 0) { v = 10 + 5 * zi; return { type: 'beliZone', value: v, zone: zi, text: '+' + v + '% BELI IN ' + z, short: '+' + v + '% BELI' }; }
    var f = api.finishes[fi - 1]; rank = Math.floor((fi - 1) / 5);
    switch ((fi - 1) % 5) {
      case 0: v = 2 + Math.floor(zi / 3) + rank; return { type: 'beliZoneMult', value: v, zone: zi, text: 'x' + v + ' BELI IN ' + z, short: 'x' + v + ' BELI' };
      case 1: v = 1 + Math.floor(zi / 3) + rank; return { type: 'luck', value: v, text: '+' + v + ' LUCK FOREVER', short: '+' + v + ' LUCK' };
      case 2: return { type: 'rodSkin', value: f.id + ':' + zi, text: f.n + ' ROD SKIN', short: 'ROD SKIN' };
      case 3: v = 3 + zi + 2 * rank; return { type: 'rolls', value: v, text: '+' + v + ' ROLLS', short: '+' + v + ' ROLLS' };
      default: v = f.n + ' OF ' + z; return { type: 'title', value: v, text: 'TITLE: ' + v, short: 'A TITLE' };
    }
  }
  // =================================================================================================================================

  function the(zi) { var n = api.ZONE[zi].n; return /^THE /.test(n) ? n : 'THE ' + n; }
  function el(cls, css, html) { var d = document.createElement('div'); if (cls) d.className = cls; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function later(ms, fn) { var id = setTimeout(function () { fn(); }, ms); timers.push(id); return id; }
  function snd(n) { try { if (api && api.snd) api.snd(n); } catch (e) { } }
  function fin(fi) { return fi === 0 ? { id: 'normal', n: 'NORMAL', c: '#DCE6FF' } : api.finishes[fi - 1]; }
  function owns(k, fi) { var l = api.log[k.id]; return !!l && (fi === 0 || !!(l.v && l.v[fi])); }
  function cnt(z, fi) { var n = 0; z.kinds.forEach(function (k) { if (owns(k, fi)) n++; }); return n; }
  function done(z, fi) { return z.kinds.length > 0 && cnt(z, fi) === z.kinds.length; }
  function claimed(z, fi) { return !!api.claimed[z.i + ':' + fi]; }
  function open_(z, fi) { return fi === 0 || claimed(z, 0); }                // the finish sets of a zone open when its normal set has been claimed
  function ready() { var a = []; zones.forEach(function (z) { if (!z.reached) return; for (var f = 0; f <= NF; f++) if (open_(z, f) && done(z, f) && !claimed(z, f)) a.push([z, f]); }); return a; }
  function kg(b) { b = +b || 0; return (b >= 100 ? Math.round(b) : b.toFixed(1)) + ' kg'; }
  function bonus() { var b = 0, l = 0; Object.keys(api.claimed).forEach(function (k) { if (!api.claimed[k]) return; var p = k.split(':'), r; if (!api.ZONE[+p[0]] || +p[1] > NF) return; r = reward(+p[0], +p[1]); if (r.type === 'beliZone') b += r.value; if (r.type === 'luck') l += r.value; }); return { beli: b, luck: l }; }
  function bonusHTML(b) { return 'BONUS&nbsp;<span class="lg-grn">+' + b.beli + '% BELI' + (b.luck ? ' · +' + b.luck + ' LUCK' : '') + '</span>'; }

  // ---------- pictures
  // a nine-slice pixel frame (the same recipe as ui.js): 16 x 16, stepped corners, a dark line, a trim line, a lit top edge, a lip at the bottom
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
  function trimFrame(trim, face) { return frame({ line: '#05070F', trim: trim, hi: '#24336A', face: face || '#131C40', lo: '#0A1024' }); }
  function hue(a) { var h = a * 6, i = Math.floor(h) % 6, f = h - Math.floor(h), p = [[255, 74, 106], [255, 180, 40], [255, 242, 106], [90, 240, 138], [90, 200, 255], [180, 107, 255]], A = p[i], B = p[(i + 1) % 6]; return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * f) + ',' + Math.round(A[1] + (B[1] - A[1]) * f) + ',' + Math.round(A[2] + (B[2] - A[2]) * f) + ')'; }
  // a pixel medal, 13 x 16 art pixels, shown k times larger. st: 2 earned (a full disc with a star, a striped ribbon), 1 begun (a coloured ring), 0 nothing yet
  function medal(fi, st, k) {
    var f = fin(fi), c = document.createElement('canvas'), x, X, Y, col = f.c, rb = f.id === 'rainbow'; c.width = 13; c.height = 16; x = c.getContext('2d');
    function p(X, Y, q) { x.fillStyle = q; x.fillRect(X, Y, 1, 1); }
    for (Y = 0; Y < 7; Y++) for (X = 3; X < 10; X++) { var e = X === 3 || X === 9 || Y === 0; p(X, Y, e ? '#05070F' : st === 2 ? (X < 6 ? '#FF3C6E' : X < 7 ? '#fff' : '#3C96FF') : st ? '#46527E' : '#1C2548'); }
    for (Y = 4; Y < 16; Y++) for (X = 0; X < 13; X++) { var d = Math.sqrt((X - 6) * (X - 6) + (Y - 10) * (Y - 10)); if (d > 6.2) continue; var rim = d > 5.1, inn = d > 3.9 && d <= 5.1, q = rb ? hue((Math.atan2(Y - 10, X - 6) / 6.2832 + 1) % 1) : col;
      if (st === 2) p(X, Y, rim ? '#05070F' : inn ? q : (X + Y < 15 ? '#fff' : q)); else if (st === 1) p(X, Y, rim ? '#05070F' : inn ? q : '#1C2548'); else p(X, Y, rim ? '#05070F' : inn ? '#34406C' : '#131C40'); }
    if (st === 2) { x.globalAlpha = .55; x.fillStyle = rb ? '#fff' : col; x.fillRect(3, 7, 7, 7); x.globalAlpha = 1; [[6, 7], [6, 8], [4, 9], [5, 9], [6, 9], [7, 9], [8, 9], [5, 10], [6, 10], [7, 10], [5, 11], [7, 11], [4, 12], [8, 12]].forEach(function (q) { p(q[0], q[1], '#05070F'); }); }
    c.className = 'lg-cv'; c.style.width = Math.round(13 * k) + 'px'; c.style.height = Math.round(16 * k) + 'px'; return c;
  }
  // a chest drawn here, used when api.kinds has no 'chest' / 'chest_open'
  function chestDraw(open) {
    var c = document.createElement('canvas'), x; c.width = 20; c.height = 16; x = c.getContext('2d');
    function r(a, b, w, h, q) { x.fillStyle = q; x.fillRect(a, b, w, h); }
    r(1, open ? 1 : 4, 18, open ? 3 : 5, '#05070F'); r(2, open ? 2 : 5, 16, open ? 1 : 3, '#A8733E'); if (open) { r(2, 4, 16, 4, '#05070F'); r(3, 4, 14, 3, '#FFC83A'); r(5, 4, 2, 1, '#FFF0A8'); r(11, 5, 2, 1, '#FFF0A8'); }
    r(1, 8, 18, 8, '#05070F'); r(2, 9, 16, 6, '#7C4F29'); r(2, 9, 16, 1, '#A8733E'); r(4, 9, 2, 6, '#FFC83A'); r(14, 9, 2, 6, '#FFC83A'); r(9, 10, 2, 3, '#FFF0A8'); return c;
  }
  function lock() { var c = document.createElement('canvas'), x; c.width = 7; c.height = 8; x = c.getContext('2d'); x.fillStyle = '#05070F'; x.fillRect(1, 0, 5, 4); x.clearRect(2, 1, 3, 3); x.fillRect(0, 3, 7, 5); x.fillStyle = '#A9BBDB'; x.fillRect(1, 4, 5, 3); x.fillStyle = '#05070F'; x.fillRect(3, 5, 1, 1); c.className = 'lg-cv'; c.style.cssText = 'position:absolute;right:-4px;bottom:-2px;width:21px;height:24px'; return c; }
  function tint(src, color) { var c = document.createElement('canvas'), x; c.width = src.width; c.height = src.height; x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0); return c; }
  // a creature fitted in a box of bw x bh. look: 'col', '#rrggbb' (a silhouette in that colour) or a finish index (1..) for the tinted picture. Built once per open.
  function spr(k, look, bw, bh) {
    var key = k.id + '|' + look + '|' + bw + '|' + bh, e = sprC[key];
    if (!e) {
      var sil = typeof look === 'string' && look[0] === '#', fid = typeof look === 'number' && look > 0 ? api.finishes[look - 1].id : undefined, c, a, w;
      function get(wd) { return fid ? api.sprite(k, 'col', wd, fid) : api.sprite(k, sil ? 'sil' : 'col', wd); }
      c = get(bw); a = c.width / c.height; w = bw; if (bw / a > bh) { w = Math.max(8, Math.floor(bh * a)); c = get(w); a = c.width / c.height; if (w / a > bh) w = Math.floor(bh * a); }
      e = sprC[key] = { c: sil ? tint(c, look) : c, w: Math.round(w), h: Math.round(w / a) };
    }
    var o = document.createElement('canvas'); o.width = e.c.width; o.height = e.c.height; o.getContext('2d').drawImage(e.c, 0, 0); o.className = 'lg-cv'; o.style.width = e.w + 'px'; o.style.height = e.h + 'px'; return o;
  }
  function chest(open, bw, bh) {
    var id = open ? 'chest_open' : 'chest', k = null; api.kinds.forEach(function (s) { if (s.id === id) k = s; });
    if (k) { try { return spr(k, 'col', bw, bh); } catch (e) { } }
    var c = chestDraw(open), s = Math.max(1, Math.floor(Math.min(bw / 20, bh / 16))); c.className = 'lg-cv'; c.style.width = 20 * s + 'px'; c.style.height = 16 * s + 'px'; return c;
  }

  // ---------- the style, once
  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #0A1024,-3px 0 #0A1024,0 3px #0A1024,0 -3px #0A1024,3px 3px #0A1024,-3px 3px #0A1024,3px -3px #0A1024,-3px -3px #0A1024,0 6px #0A1024,3px 6px #0A1024,-3px 6px #0A1024';
    var OL2 = '2px 0 #0A1024,-2px 0 #0A1024,0 2px #0A1024,0 -2px #0A1024,2px 2px #0A1024,-2px 2px #0A1024,2px -2px #0A1024,-2px -2px #0A1024,0 4px #0A1024';
    var s = document.createElement('style'); s.id = 'lg-style'; s.textContent = [
      ".lg-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#fff;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.8);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".lg-root *{box-sizing:border-box}.lg-cv{image-rendering:pixelated;display:block;flex:none}",
      ".lg-abs{position:absolute}.lg-c{display:flex;align-items:center;justify-content:center}.lg-nw{white-space:nowrap}",
      ".lg-fr{border:18px solid transparent;border-image:var(--lg-dark) 6 fill / 18px;image-rendering:pixelated;position:relative}",
      ".lg-sheet{position:absolute;left:20px;top:14px;width:1240px;height:692px;border:24px solid transparent;border-image:var(--lg-plate) 6 fill / 24px;image-rendering:pixelated}",
      ".lg-in{position:absolute;inset:-18px}.lg-sheet>.lg-in{inset:-24px}",
      ".lg-ol{text-shadow:" + OL + "}.lg-ol2{text-shadow:" + OL2 + "}",
      ".lg-grn{color:#7CF29A}.lg-grey{color:#A9BBDB}.lg-dim{color:#5E6E98}.lg-yel{color:#FFE27A}",
      ".lg-tap{cursor:pointer}",
      ".lg-rail{height:54px;margin-bottom:4px;position:relative;display:flex;align-items:center;padding:0 12px 4px 14px;font-size:28px}",
      ".lg-rail .lg-bar{position:absolute;left:0;right:0;bottom:0;height:6px;background:#05070F}.lg-rail .lg-bar i{display:block;height:100%}",
      ".lg-rail.lg-on{outline:4px solid #FFC440;outline-offset:-4px;z-index:1}",
      ".lg-rail.lg-on:after{content:'';position:absolute;right:-16px;top:15px;border:12px solid transparent;border-left-color:#FFC440;border-right:0}",
      ".lg-tag{font-size:24px;padding:2px 8px;margin-left:auto}",
      ".lg-kc{width:211px;height:188px;flex:none}",
      ".lg-kc .lg-nm{position:absolute;left:6px;right:6px;bottom:6px;height:46px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:22px;line-height:22px}",
      ".lg-kc .lg-top{position:absolute;left:10px;right:10px;top:6px;font-size:22px;display:flex;justify-content:space-between}",
      ".lg-kc .lg-bx{position:absolute;left:6px;right:6px;top:30px;height:84px;display:flex;align-items:center;justify-content:center}",
      ".lg-kc .lg-fl{position:absolute;left:6px;right:6px;top:112px;height:24px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:20px}",
      ".lg-kc.lg-big .lg-bx{height:100px}",
      ".lg-miss{animation:lg-bob 1s steps(2) infinite}.lg-miss:after{content:'';position:absolute;inset:-18px;outline:4px dashed #FFE27A;outline-offset:-6px}",
      ".lg-wig{animation:lg-wig .4s steps(8) 1}",
      ".lg-lad{height:104px;position:relative;display:flex;align-items:center;gap:8px;padding:0 6px 0 8px;background:#0B1330;flex:none}",
      ".lg-lad.lg-on{outline:4px solid #FFC440;outline-offset:-4px;background:#24336A}",
      ".lg-glow{animation:lg-glow 1s steps(6) infinite}",
      ".lg-rays{position:absolute;left:50%;top:44%;width:440px;height:440px;margin:-220px;background:repeating-conic-gradient(rgba(124,242,154,.3) 0 15deg,transparent 15deg 30deg);animation:lg-spin 6s steps(48) infinite}",
      ".lg-shake{animation:lg-shake .45s steps(9) 1}.lg-thud{animation:lg-thud .16s steps(4) 1}",
      ".lg-flash{position:absolute;inset:0;background:#fff;animation:lg-flash .3s steps(5) 1 forwards;pointer-events:none}",
      ".lg-stamp{position:absolute;z-index:5;transform-origin:50% 50%;animation:lg-stamp .18s steps(4) 1 both;pointer-events:none}",
      ".lg-flip{animation:lg-flip .24s steps(6) 1}",
      ".lg-slide{animation:lg-slide .36s steps(9) 1 both}",
      ".lg-ban{position:absolute;left:50%;top:176px;transform:translateX(-50%);z-index:6;animation:lg-pop .22s steps(5) 1 both;pointer-events:none}",
      ".lg-hit{animation:lg-hit .3s steps(5) 1}",
      ".lg-fx{position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;pointer-events:none;z-index:8}",
      ".lg-det{position:absolute;inset:0;background:rgba(2,4,12,.72);z-index:10}",
      ".lg-det>.lg-fr{position:absolute;left:260px;top:150px;width:760px;height:420px;animation:lg-pop2 .16s steps(4) 1 both}",
      "@keyframes lg-bob{50%{transform:translateY(-4px)}}",
      "@keyframes lg-wig{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}",
      "@keyframes lg-glow{0%,100%{filter:brightness(1) drop-shadow(0 0 0 #7CF29A)}50%{filter:brightness(1.25) drop-shadow(0 0 12px #7CF29A)}}",
      "@keyframes lg-spin{to{transform:rotate(360deg)}}",
      "@keyframes lg-shake{0%{transform:translate(0,0)}15%{transform:translate(-4px,0)}30%{transform:translate(4px,-2px)}45%{transform:translate(-6px,0)}60%{transform:translate(6px,-4px)}75%{transform:translate(-8px,0)}90%{transform:translate(8px,-6px) scale(1.1)}100%{transform:translate(0,-8px) scale(1.2)}}",
      "@keyframes lg-thud{0%{transform:translate(0,8px)}50%{transform:translate(0,-4px)}100%{transform:translate(0,0)}}",
      "@keyframes lg-flash{0%{opacity:.95}100%{opacity:0}}",
      "@keyframes lg-stamp{0%{transform:scale(5) rotate(-20deg);opacity:.4}100%{transform:scale(1) rotate(0);opacity:1}}",
      "@keyframes lg-flip{0%{transform:scaleY(1)}50%{transform:scaleY(0)}100%{transform:scaleY(1)}}",
      "@keyframes lg-slide{0%{transform:translateX(900px)}100%{transform:translateX(0)}}",
      "@keyframes lg-pop{0%{transform:translateX(-50%) scale(.2)}70%{transform:translateX(-50%) scale(1.15)}100%{transform:translateX(-50%) scale(1)}}",
      "@keyframes lg-pop2{0%{transform:scale(.3)}100%{transform:scale(1)}}@keyframes lg-hit{0%{filter:brightness(3)}100%{filter:brightness(1)}}"
    ].join('\n'); document.head.appendChild(s);
  }
  function plate(cls, src, css, inner) { var d = el('lg-fr ' + (cls || ''), css), i = el('lg-in'); if (src) d.style.borderImageSource = src; if (inner != null) i.innerHTML = inner; d.appendChild(i); d.inn = i; return d; }

  // ---------- the page
  function tagHTML(z, f) {
    if (!z.reached) return '<span class="lg-dim">???</span><span class="lg-tag lg-dim">LOCKED</span>';
    var n = cnt(z, f), m = z.kinds.length - n, t;
    if (!open_(z, f)) t = '<span class="lg-tag lg-dim">' + n + '/' + z.kinds.length + '</span>';
    else if (claimed(z, f)) t = '<span class="lg-tag lg-grn">DONE</span>';
    else if (m === 0) t = '<span class="lg-tag lg-glow" style="background:#2FCB66;color:#fff">CLAIM!</span>';
    else if (m === 1) t = '<span class="lg-tag" style="background:#FFE27A;color:#0A1024">1 TO GO</span>';
    else t = '<span class="lg-tag">' + n + '/' + z.kinds.length + '</span>';
    return '<span class="lg-ol2" style="color:' + z.c + '">' + z.n + '</span>' + t;
  }
  function render() {
    if (!root) return; root.innerHTML = '';
    var sel = zones[S.z], f = S.f, F = fin(f), nK = 0, i; kinds.forEach(function (k) { if (api.log[k.id]) nK++; });
    var pct = kinds.length ? Math.round(nK / kinds.length * 100) : 0, rd = ready(), sheet = el('lg-sheet'), r = el('lg-in'); sheet.appendChild(r); root.appendChild(sheet);
    // ---- the header: one total
    var hd = el('lg-abs', 'left:30px;top:16px;right:100px;height:64px;display:flex;align-items:center;gap:14px');
    hd.innerHTML = '<div class="lg-ol lg-nw" style="font-size:52px;color:#FFC440;margin-right:6px">THE LOG</div><div class="lg-ol" style="font-size:48px">' + pct + '%</div><div><div class="lg-grey lg-nw" style="font-size:24px;margin-bottom:4px">' + nK + ' OF ' + kinds.length + ' KINDS</div><div style="width:180px;height:20px;background:#05070F;padding:4px"><div style="width:' + pct + '%;height:100%;background:#FFC440"></div></div></div>';
    var bb = plate('lg-bonus', null, 'height:60px;margin-left:6px', ''); bb.inn.style.cssText = 'position:relative;inset:auto;margin:-18px;height:60px;padding:0 18px;display:flex;align-items:center;white-space:nowrap;font-size:28px'; bb.inn.innerHTML = bonusHTML(bonus()); hd.appendChild(bb);
    if (rd.length) { var pr = plate('lg-glow lg-tap', frame({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }), 'height:60px;width:' + (rd.length > 1 ? 222 : 206) + 'px', '<div class="lg-c lg-nw lg-ol2" style="height:100%;font-size:28px">' + rd.length + (rd.length > 1 ? ' PRIZES!' : ' PRIZE!') + '</div>'); pr.onclick = function () { snd('ui_tap'); go(rd[0][0].i, rd[0][1]); }; hd.appendChild(pr); }
    r.appendChild(hd);
    var x = plate('lg-abs lg-tap', frame({ line: '#3A0612', trim: '#FFFFFF', hi: '#FF8AA4', face: '#FF3C6E', lo: '#B81A44', lip: 3 }), 'position:absolute;right:22px;top:16px;width:64px;height:64px;z-index:12',      /* exit gate: a fish's detail card lay over the X, so leaving took two taps (qa/stuck.js 2); the X is above it now */ '<div class="lg-c" style="height:100%;font-size:38px">X</div>');
    x.onclick = function () { snd('ui_tap'); var a = api; LOGPAGE.close(); if (a && a.onClose) a.onClose(); }; r.appendChild(x);
    // ---- the rail: the zones, the surface at the top, the Void at the bottom; it counts the SELECTED finish
    var rail = el('lg-abs', 'left:24px;top:94px;width:292px'); r.appendChild(rail);
    zones.forEach(function (z, zi) {
      var d = el('lg-rail' + (z.i === S.z ? ' lg-on' : '') + (z.reached ? ' lg-tap' : ''), 'background:' + DEEP[Math.min(zi, 9)] + ';border-left:10px solid ' + (z.reached ? z.c : '#26315C'));
      d.setAttribute('data-z', zi); d.innerHTML = tagHTML(z, f) + '<div class="lg-bar"><i style="width:' + (z.reached && z.kinds.length ? cnt(z, f) / z.kinds.length * 100 : 0) + '%;background:' + (f ? F.c : z.c) + '"></i></div>';
      d.onclick = function () { if (!z.reached) { wig(d); return; } snd('ui_tap'); go(zi, open_(z, S.f) ? S.f : 0); }; rail.appendChild(d);
    });
    // ---- the zone's page
    var p = el('lg-abs lg-page', 'left:340px;top:94px;width:876px;height:578px'); r.appendChild(p);
    var n = cnt(sel, f), tot = sel.kinds.length, m = tot - n, dn = m === 0 && tot > 0, cl = claimed(sel, f), big = f > 0;
    p.innerHTML = '<div style="display:flex;align-items:center;gap:14px;height:58px"><div class="lg-ol lg-nw" style="font-size:' + (big ? 42 : 54) + 'px;color:' + sel.c + '">' + the(sel.i) + '</div>' + (big ? '<div class="lg-ol lg-nw" style="font-size:42px;color:' + F.c + '">' + F.n + ' SET</div>' : '') +
      '<div class="lg-nw lg-count" style="margin-left:auto;font-size:' + (big ? 30 : 36) + 'px;color:' + (dn ? '#7CF29A' : m === 1 ? '#FFE27A' : '#fff') + '">' + (dn ? 'SET COMPLETE!' : m === 1 ? n + ' OF ' + tot + ' · ONLY 1 TO GO!' : n + ' OF ' + tot + ' · ' + m + ' TO GO') + '</div></div>';
    var gw = el('', 'margin-top:10px;height:386px;width:890px;overflow:hidden;padding-right:14px'), g = el('lg-grid', 'display:flex;flex-wrap:wrap;gap:10px;align-content:flex-start;width:876px;height:386px'); gw.appendChild(g); p.appendChild(gw);
    var first = true;
    sel.kinds.forEach(function (k) {
      var lg = api.log[k.id], own = owns(k, f), known = !!lg, d = plate('lg-kc' + (f ? ' lg-big' : '') + ' lg-tap', own ? trimFrame(f ? F.c : api.TIER[k.tier].c, f ? '#1A2550' : '#131C40') : null), q = d.inn;
      var bx = el('lg-bx'); bx.appendChild(spr(k, own ? (f || 'col') : known ? '#2E3F7C' : '#1C2A55', 186, f ? 96 : 80)); q.appendChild(bx);
      q.appendChild(el('lg-nm', 'color:' + (own ? '#fff' : known ? '#8E9DC4' : '#5E6E98'), known ? String(k.name).toUpperCase() : '???'));
      if (own) {
        q.appendChild(el('lg-top lg-grey', '', '<span>x' + lg.n + '</span><span>' + kg(lg.best) + '</span>'));
        if (!f && NF) { var c2 = 0, top = 0, j; for (j = 1; j <= NF; j++) if (lg.v && lg.v[j]) { c2++; top = j; } if (c2) { var fl = el('lg-fl'); fl.appendChild(medal(top, 2, 1.25)); fl.insertAdjacentHTML('beforeend', '<span class="lg-nw">' + c2 + ' OF ' + NF + ' FINISHES</span>'); q.appendChild(fl); } }
      } else {
        q.appendChild(el('lg-top', 'color:' + (m === 1 ? '#FFE27A' : known ? '#8E9DC4' : api.TIER[k.tier].c), '<span class="lg-nw">' + (known ? 'NO ' + F.n + ' YET' : api.TIER[k.tier].n) + '</span>'));
        if (m === 1 && first) { d.className += ' lg-miss'; first = false; }
      }
      d.onclick = function () { if (known) { snd('ui_tap'); detail(k); } else { snd('ding'); wig(d); } };
      g.appendChild(d);
    });
    // the prize is the last slot of the grid: the empty spot and what it pays sit side by side
    var wide = tot % 4 !== 3, rw = reward(sel.i, f), hot = dn && !cl;
    var pz = plate('lg-kc lg-prize', hot ? frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }) : trimFrame('#2FCB66', '#10283A'), 'width:' + (wide ? 432 : 211) + 'px'), pi = pz.inn; pi.style.overflow = 'hidden'; g.appendChild(pz);
    if (hot) pi.appendChild(el('lg-rays'));
    var cb = el('lg-abs lg-c lg-chest', 'left:6px;top:' + (wide ? 26 : 30) + 'px;width:' + (wide ? 170 : 199) + 'px;height:' + (wide ? 120 : 62) + 'px'); cb.appendChild(chest(cl, wide ? 150 : 90, wide ? 110 : 58)); if (!dn) cb.style.filter = 'brightness(.75)'; pi.appendChild(cb);
    var tx = el('lg-abs', 'left:' + (wide ? 178 : 6) + 'px;right:6px;top:' + (wide ? 16 : 4) + 'px;text-align:' + (wide ? 'left' : 'center')); pi.appendChild(tx);
    tx.innerHTML = '<div class="lg-pt" style="font-size:26px;color:' + (hot ? '#4A2402' : '#FFE27A') + '">' + (cl ? 'YOU GOT' : dn ? 'YOUR PRIZE' : 'THE PRIZE') + '</div>' + (wide ? '<div style="font-size:28px;line-height:28px;margin-top:6px;color:' + (hot ? '#0A1024' : '#7CF29A') + '">' + rw.text.replace(' IN ', '<br>IN ').replace(' OF ', '<br>OF ') + '</div>' : '');
    if (!wide) pi.appendChild(el('lg-abs lg-c lg-nw', 'left:0;right:0;top:94px;font-size:28px;color:' + (hot ? '#0A1024' : '#7CF29A'), rw.short));
    var bt = plate('lg-btn' + (hot ? ' lg-glow lg-tap' : ''), cl ? 'none' : hot ? frame({ line: '#06381A', trim: '#D8FFE2', hi: '#9AF5B4', face: '#2FCB66', lo: '#148A40', lip: 3 }) : frame({ line: '#05060E', trim: '#46527E', hi: '#34406C', face: '#1C2548', lo: '#10162E', lip: 3 }), 'position:absolute;left:' + (wide ? 178 : 8) + 'px;right:8px;bottom:8px;height:' + (wide ? 58 : 54) + 'px',
      '<div class="lg-c lg-nw ' + (hot ? 'lg-ol2' : '') + '" style="height:100%;font-size:' + (hot ? 38 : 26) + 'px;color:' + (cl ? '#7CF29A' : hot ? '#fff' : '#A9BBDB') + '">' + (cl ? 'CLAIMED' : hot ? 'CLAIM!' : 'CATCH ' + m + ' MORE') + '</div>');
    pi.appendChild(bt); if (hot) bt.onclick = function (e) { e.stopPropagation(); claim(); };
    // ---- the ladder: the same zone again, in gold, diamond, ... five at a time, MORE turns the page
    var ld = el('', 'display:flex;gap:6px;margin-top:10px'), pages = Math.ceil((NF + 1) / 5), more = pages > 1, tw = more ? 156 : Math.floor((876 - 24) / 5); p.appendChild(ld);
    for (i = S.page * 5; i < Math.min(NF + 1, S.page * 5 + 5); i++) (function (fi) {
      var Fi = fin(fi), k = cnt(sel, fi), d2 = tot > 0 && k === tot, c3 = claimed(sel, fi), op = open_(sel, fi), d = el('lg-lad lg-tap' + (fi === f ? ' lg-on' : ''), 'width:' + tw + 'px'); d.setAttribute('data-f', fi);
      var mh = el('lg-mh', 'position:relative;flex:none'); mh.appendChild(medal(fi, c3 ? 2 : k ? 1 : 0, 2.5)); if (!op) { mh.style.opacity = '.55'; mh.appendChild(lock()); } d.appendChild(mh); if (!op && fi !== f) d.style.background = '#080E24';
      d.insertAdjacentHTML('beforeend', '<div><div class="lg-nw" style="font-size:22px;letter-spacing:0;color:' + Fi.c + (op ? '' : ';opacity:.6') + '">' + Fi.n + '</div><div class="lg-nw lg-st" style="font-size:24px;margin:4px 0;color:' + (!op ? '#8E9DC4' : c3 ? '#7CF29A' : d2 ? '#7CF29A' : tot - k === 1 ? '#FFE27A' : k ? '#fff' : '#8E9DC4') + '">' + (c3 ? 'DONE' : d2 && op ? 'CLAIM!' : k + ' OF ' + tot) + '</div><div class="lg-nw ' + (op ? 'lg-grn' : 'lg-dim') + '" style="font-size:22px;letter-spacing:0">' + reward(sel.i, fi).short + '</div></div>');
      d.onclick = function () { if (!op) { snd('ding'); wig(d); var s2 = d.querySelector('.lg-st'), was = k + ' OF ' + tot; s2.textContent = 'NORMAL FIRST'; s2.style.color = '#FFE27A'; s2.style.fontSize = '20px'; s2.style.letterSpacing = '0'; later(1300, function () { s2.textContent = was; s2.style.color = '#8E9DC4'; s2.style.fontSize = '24px'; }); return; } snd('ui_tap'); go(S.z, fi); }; ld.appendChild(d);
    })(i);
    if (more) { var mo = el('lg-lad lg-tap lg-c', 'flex:1;flex-direction:column;gap:6px;padding:0;letter-spacing:0', '<div style="font-size:22px;color:#FFC440">MORE</div><div style="border:10px solid transparent;border-left:14px solid #FFC440;border-right:0"></div><div class="lg-grey" style="font-size:20px">' + (S.page + 1) + ' OF ' + pages + '</div>'); mo.onclick = function () { snd('ui_tap'); S.page = (S.page + 1) % pages; render(); }; ld.appendChild(mo); }
  }
  function go(zi, fi) { S.z = zi; S.f = fi; S.page = Math.floor(fi / 5); render(); }
  function wig(d) { d.classList.remove('lg-wig'); void d.offsetWidth; d.classList.add('lg-wig'); }

  // ---------- a tap on a caught kind: the detail card
  function detail(k) {
    var lg = api.log[k.id], T = api.TIER[k.tier], o = el('lg-det lg-tap'), c = plate('', trimFrame(T.c), ''), q = c.inn, n = 0, j; o.appendChild(c);
    for (j = 1; j <= NF; j++) if (lg.v && lg.v[j]) n++;
    var bx = el('lg-abs lg-c', 'left:20px;top:20px;width:330px;height:230px;background:#0A1024'); bx.appendChild(spr(k, 'col', 300, 200)); q.appendChild(bx);
    q.appendChild(el('lg-abs', 'left:374px;top:22px;right:20px', '<div class="lg-ol2" style="font-size:40px;line-height:40px">' + String(k.name).toUpperCase() + '</div><div style="font-size:30px;color:' + T.c + ';margin-top:10px">' + T.n + '</div><div class="lg-grey" style="font-size:26px;margin-top:6px">LIVES IN ' + the(home(k)) + '</div><div style="font-size:30px;margin-top:16px">CAUGHT <span class="lg-yel">x' + lg.n + '</span></div><div style="font-size:30px;margin-top:6px">BIGGEST <span class="lg-yel">' + kg(lg.best).toUpperCase() + '</span></div>'));
    q.appendChild(el('lg-abs lg-nw', 'left:20px;top:268px;font-size:26px', 'FINISHES: <span class="' + (n ? 'lg-yel' : 'lg-dim') + '">' + n + ' OF ' + NF + '</span>'));
    var row = el('lg-abs', 'left:20px;right:20px;top:300px;display:flex;flex-wrap:wrap;gap:4px'); q.appendChild(row);
    for (j = 1; j <= NF; j++) { var has = !!(lg.v && lg.v[j]), Fj = fin(j), cell = el('', 'width:140px;height:44px;display:flex;align-items:center;gap:5px;padding-left:5px;font-size:20px;letter-spacing:0;white-space:nowrap;color:' + (has ? Fj.c : '#5E6E98') + ';background:' + (has ? '#24336A' : '#0B1330')); cell.appendChild(medal(j, has ? 2 : 0, 2)); cell.insertAdjacentHTML('beforeend', Fj.n); row.appendChild(cell); }
    if (NF > 10) c.style.height = 420 + 48 * (Math.ceil(NF / 5) - 2) + 'px';
    o.onclick = function (e) { e.stopPropagation(); snd('ui_tap'); if (o.parentNode) o.parentNode.removeChild(o); }; root.appendChild(o);
  }

  // ---------- THE CLAIM: the chest shakes and bursts, coins fly to the total, the medal stamps the ladder, the rail flips, the next set slides in
  function claim() {
    if (anim) return;
    var z = zones[S.z], f = S.f, rw = reward(z.i, f), b0 = bonus(), t0 = performance.now();
    api.claimed[z.i + ':' + f] = true;                                      // the state changes at once: skipping the show never loses the prize
    try { if (api.onClaim) api.onClaim(z.i, f, rw); } catch (e) { if (window.console) console.error(e); }
    var b1 = bonus(), next = f === 0 && NF > 0 ? 1 : f, q = function (s) { return root.querySelector(s); };
    var pz = q('.lg-prize'), ch = q('.lg-chest'), btn = q('.lg-btn'), bon = q('.lg-bonus'), tab = q('.lg-lad[data-f="' + f + '"]'), row = q('.lg-rail[data-z="' + S.z + '"]'), R0 = root.getBoundingClientRect(), sc = R0.width / 1280 || 1;
    function mid(e) { var r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - R0.left) / sc, (r.top + r.height / 2 - R0.top) / sc]; }
    anim = { next: next, z: S.z };
    snd('ui_tap'); if (btn) btn.style.visibility = 'hidden'; if (ch) ch.classList.add('lg-shake');
    // the particles: one low canvas over the page, 4 screen pixels to the art pixel
    var cv = document.createElement('canvas'), cx, P = [], from = ch ? mid(ch) : [640, 360], to = bon ? mid(bon) : [640, 40], burst = 0;
    cv.width = 320; cv.height = 180; cv.className = 'lg-fx'; cx = cv.getContext('2d'); root.appendChild(cv); anim.cv = cv;
    function sparks(at, n, cols, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = sp * (.4 + Math.random() * .8); P.push({ x: at[0] / 4, y: at[1] / 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: performance.now(), life: 300 + Math.random() * 250, c: cols[i % cols.length], s: Math.random() < .3 ? 2 : 1 }); } }
    function coins(n) { for (var i = 0; i < n; i++) { var a = -1.57 + (Math.random() - .5) * 2.6, v = .09 + Math.random() * .1; P.push({ coin: 1, x: from[0] / 4, y: from[1] / 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: performance.now(), home: 300 + i * 16, life: 800 + i * 16 }); } }
    function tick() {
      raf = 0; if (!anim) return; var now = performance.now(), i, alive = 0; cx.clearRect(0, 0, 320, 180);
      for (i = 0; i < P.length; i++) { var p = P[i], e = now - p.t, X, Y; if (e > p.life) continue; alive++;
        if (p.coin) { var hx = p.x + p.vx * Math.min(e, p.home), hy = p.y + p.vy * Math.min(e, p.home) + .00018 * Math.min(e, p.home) * Math.min(e, p.home);
          if (e > p.home) { var u = (e - p.home) / (p.life - p.home); u = u * u; hx += (to[0] / 4 - hx) * u; hy += (to[1] / 4 - hy) * u; }
          X = Math.round(hx); Y = Math.round(hy); cx.fillStyle = '#5A3404'; cx.fillRect(X - 1, Y - 1, 5, 5); cx.fillStyle = (Math.floor(e / 80) + i) % 3 ? '#FFC83A' : '#FFF0A8'; cx.fillRect(X, Y, 3, 3); cx.fillStyle = '#C8821A'; cx.fillRect(X + 2, Y + 1, 1, 2); cx.fillStyle = '#FFF0A8'; cx.fillRect(X, Y, 1, 1);
        } else { X = Math.round(p.x + p.vx * e); Y = Math.round(p.y + p.vy * e + .00012 * e * e); cx.fillStyle = p.c; cx.fillRect(X, Y, p.s, p.s); } }
      if (alive || now - t0 < 1700) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    later(450, function () {                                               // the chest bursts open
      snd('fanfare'); snd('coins'); if (ch) { ch.classList.remove('lg-shake'); ch.innerHTML = ''; ch.appendChild(chest(true, ch.offsetWidth - 20, ch.offsetHeight - 10)); ch.style.transform = 'scale(1.2)'; }
      if (pz) { pz.inn.appendChild(el('lg-flash')); pz.classList.add('lg-thud'); } sparks(from, 46, ['#fff', '#FFF0A8', '#FFC83A', '#7CF29A'], .12); coins(30);
      if (pz) { var tl = pz.querySelector('.lg-pt'); if (tl) tl.textContent = 'YOU GOT'; }
    });
    later(820, function () {                                               // the medal comes down on the ladder
      if (!tab) return; var mh = tab.querySelector('.lg-mh'), big = medal(f, 2, 2.5); big.className += ' lg-stamp'; big.style.left = '0'; big.style.top = '0'; mh.appendChild(big);
      later(180, function () { snd('ding'); mh.innerHTML = ''; mh.appendChild(medal(f, 2, 2.5)); var s = tab.querySelector('.lg-st'); if (s) { s.textContent = 'DONE'; s.style.color = '#7CF29A'; } tab.classList.add('lg-hit'); sheetThud(); sparks(mid(mh), 26, ['#fff', fin(f).id === 'rainbow' ? '#FF7AD9' : fin(f).c], .08); });
    });
    later(950, function () {                                               // the total counts up as the coins arrive
      if (!bon) return; bon.classList.add('lg-hit'); var k = 0, n = 9, id = setInterval(function () { k++; var u = k / n; bon.inn.innerHTML = bonusHTML({ beli: Math.round(b0.beli + (b1.beli - b0.beli) * u), luck: Math.round(b0.luck + (b1.luck - b0.luck) * u) }); if (k % 3 === 0) { bon.classList.remove('lg-hit'); void bon.offsetWidth; bon.classList.add('lg-hit'); } if (k >= n) clearInterval(id); }, 40); timers.push(id);
    });
    later(1080, function () { if (!row) return; row.classList.add('lg-flip'); later(120, function () { var keep = row.querySelector('.lg-bar'); row.innerHTML = tagHTML(z, f); if (keep) row.appendChild(keep); }); });
    later(1300, function () { end(true); });
    function sheetThud() { var s = root.querySelector('.lg-sheet'); if (s) { s.classList.remove('lg-thud'); void s.offsetWidth; s.classList.add('lg-thud'); } }
  }
  // the end of the show, reached by the clock or by a tap (skip): the page as it now is, the next set sliding in
  function end(show) {
    if (!anim) return; var a = anim, unlocked = a.next !== S.f, P = null; anim = null;
    timers.forEach(function (id) { clearTimeout(id); clearInterval(id); }); timers = []; if (raf) { cancelAnimationFrame(raf); raf = 0; }
    S.z = a.z; S.f = a.next; S.page = Math.floor(S.f / 5); render();
    if (!show) return;
    if (unlocked) { snd('unlock'); var g = root.querySelector('.lg-grid'); if (g) g.classList.add('lg-slide'); }
    var F = fin(S.f), ban = plate('lg-ban', frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }), 'left:778px;height:76px', '');
    ban.inn.style.cssText = 'position:relative;inset:auto;margin:-18px;height:76px;padding:0 30px;display:flex;align-items:center;white-space:nowrap;font-size:40px;color:#3A1A02'; ban.inn.innerHTML = unlocked ? 'NEW SET UNLOCKED: ' + F.n + '!' : 'PRIZE CLAIMED!';
    root.appendChild(ban); later(1500, function () { if (ban.parentNode) ban.parentNode.removeChild(ban); });
  }
  function skip(e) { if (anim) { e.stopPropagation(); e.preventDefault(); end(false); LOGPAGE._ate = 1; later(350, function () { LOGPAGE._ate = 0; }); } }

  function home(k) { return Math.min(9, api.ZONE.length - 1, k.zone || k.tier || 0); }

  /* LOGPAGE.open(host, api)
     host: an empty absolutely-positioned div over the 1280 x 720 stage.
     api: { log: { kindId: { n, best, v: [flag per finish index, 0 = normal] } }, kinds: [creature], ZONE: [{ n, c }], TIER: [{ n, c }],
            finishes: [{ id, n, c }], reached: deepest zone index reached, claimed: { 'zone:finishIndex': true } (read and written here),
            sprite(kind, 'col' | 'sil', widthPx[, finishId]) -> canvas, onClaim(zoneIndex, finishIndex, reward), onClose(), snd(name),
            start: { zone, finish } (optional: the set to open on) } */
  var LOGPAGE = window.LOGPAGE = {
    reward: function (zi, fi) { return api ? reward(zi, fi) : null; },
    open: function (h, a) {
      if (root) LOGPAGE.close();
      host = h; api = a; api.claimed = api.claimed || {}; api.finishes = api.finishes || []; NF = api.finishes.length; style();
      kinds = api.kinds.filter(function (k) { return !k.kind && k.tier !== undefined && k.tier !== ''; });
      zones = api.ZONE.map(function (z, i) { return { i: i, n: z.n, c: z.c, reached: i <= (api.reached || 0), kinds: kinds.filter(function (k) { return home(k) === i; }) }; });
      root = el('lg-root'); root.style.setProperty('--lg-plate', frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' })); root.style.setProperty('--lg-dark', frame({ line: '#05070F', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
      root.addEventListener('pointerdown', skip, true); root.addEventListener('click', function (e) { if (LOGPAGE._ate) { LOGPAGE._ate = 0; e.stopPropagation(); } }, true);
      host.appendChild(root);
      // open on: what was asked for, else a prize that waits, else the set that is nearest to done
      var rd = ready(), z0 = 0, f0 = 0, best = 1e9;
      if (a.start) { z0 = Math.max(0, Math.min(zones.length - 1, a.start.zone | 0)); f0 = Math.max(0, Math.min(NF, a.start.finish | 0)); if (!zones[z0].reached) z0 = 0; if (!open_(zones[z0], f0)) f0 = 0; }
      else if (rd.length) { z0 = rd[0][0].i; f0 = rd[0][1]; }
      else zones.forEach(function (z) { var m = z.kinds.length - cnt(z, 0); if (z.reached && m > 0 && m < best) { best = m; z0 = z.i; } });
      S = { z: z0, f: f0, page: Math.floor(f0 / 5) }; render();
    },
    close: function () {
      timers.forEach(function (id) { clearTimeout(id); clearInterval(id); }); timers = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } anim = null;
      if (root) { root.removeEventListener('pointerdown', skip, true); if (root.parentNode) root.parentNode.removeChild(root); }
      root = null; host = null; api = null; S = null; sprC = {};
    }
  };
})();
