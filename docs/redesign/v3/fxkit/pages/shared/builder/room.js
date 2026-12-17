/* THE DRESSING ROOM: the working proof. Click gear and the figure is rebuilt at once; buttons play every animation; an enemy or the boss stands
   opposite for scale. Everything on screen is drawn by MAKER on one 320x180 art-pixel canvas shown at 4x (the house grid).
   Robot hooks: window.ROOM = { state, equip(slot, id), play(name), setFoe(i), seek(tick), errors } */
(function () {
  'use strict';
  var M = MAKER, R = RIG, $ = function (id) { return document.getElementById(id); }, cv = $('scene'), x = cv.getContext('2d');
  var KNOB = { fps: 10, heroX: 104, foeX: 222, floor: 122 };   // the top 60 px and the bottom 76 px of the stage belong to the game shell: nothing of the room is there
  var st = { rc: JSON.parse(JSON.stringify(R.HERO)), look: { hair: 'gale', hairColor: 'hcopper', skin: 'skin2', face: 'keen', colorA: 'seateal', colorB: 'indigo' }, tab: 'look', anim: 'idle', tick: 0, foe: 0, foeAnim: 'idle', foeTick: 0, finish: null, pop: 0, shake: 0, phase2: false, t: 0 };
  var FOES = [R.BOSS].concat(R.FOES), RACES = Object.keys(R.RACES), HAIR = ['spiky', 'short', 'long', 'pony', 'mohawk', 'slick', 'wild', 'bob', 'topknot', 'afro', 'bald'], HCOL = ['hblack', 'hbrown', 'hblond', 'hred', 'hwhite', 'hblue', 'hpink', 'hgreen'], SKIN = ['skin1', 'skin2', 'skin3', 'skin4', 'skin5'], FIN = [null, 'gold', 'diamond', 'molten', 'ghost', 'frozen', 'stone'];
  function foe() { var f = FOES[st.foe]; return f === R.BOSS && st.phase2 ? R.BOSS2 : f; }
  function btn(host, label, fn, id) { var b = document.createElement('div'); b.className = 'b'; b.textContent = label; if (id) b.id = id; b.onclick = fn; host.appendChild(b); return b; }
  // ----- the backdrop: a harbour deck in flat bands (stand-in scenery, not part of the builder)
  var bg = M.cv(320, 180); (function () { var g = bg.getContext('2d'), i; [['#2f5d8f', 0, 40], ['#4a86b8', 40, 30], ['#8fc4dc', 70, 18], ['#f0d9a6', 88, 6], ['#2a6f8f', 94, 26], ['#1f5672', 120, 14]].forEach(function (b) { g.fillStyle = b[0]; g.fillRect(0, b[1], 320, b[2]); });
    g.fillStyle = '#ffffff'; [[30, 20, 34], [150, 12, 46], [250, 28, 30]].forEach(function (c) { g.fillRect(c[0], c[1], c[2], 5); g.fillRect(c[0] + 6, c[1] - 4, c[2] - 14, 4); }); g.fillStyle = '#3a84a6'; for (i = 0; i < 40; i++) g.fillRect((i * 53) % 320, 98 + (i * 7) % 20, 6, 1);
    g.fillStyle = '#5a3c22'; g.fillRect(0, 126, 320, 54); g.fillStyle = '#6e4a2a'; g.fillRect(0, 126, 320, 3); g.fillStyle = '#3e2816'; for (i = 0; i < 7; i++) g.fillRect(0, 136 + i * 7, 320, 1); for (i = 0; i < 12; i++) g.fillRect(14 + i * 27 + (i % 2) * 9, 129 + (i % 5) * 7, 1, 7);
    g.fillStyle = '#3e2816'; g.fillRect(0, 112, 320, 3); for (i = 0; i < 9; i++) g.fillRect(8 + i * 38, 112, 3, 14); })();
  function draw() {
    var sh = st.shake > 0 ? (st.shake % 2 ? 1 : -1) : 0; x.imageSmoothingEnabled = false; x.fillStyle = '#5a3c22'; x.fillRect(0, 0, 320, 180); x.drawImage(bg, sh, -19);
    var f = foe(), big = f.scale > 1.6 || (f.rig && f.scale > 1.5), fx = KNOB.foeX + (big ? 18 : 0);
    x.fillStyle = 'rgba(20,12,8,.45)'; x.fillRect(KNOB.heroX - 14, KNOB.floor - 1, 28, 3); x.fillRect(fx - (big ? 30 : 14), KNOB.floor - 1, big ? 60 : 28, 3);
    R.draw(x, f, st.foeAnim, st.foeTick, fx, KNOB.floor, 1, { flip: 1, st: st.t });
    R.draw(x, st.rc, st.anim, st.tick, KNOB.heroX, KNOB.floor, 1, { st: st.t, finish: st.pop > 0 ? 'flash' : st.finish });
    if (st.pop > 0) { x.fillStyle = '#fff'; var r = (4 - st.pop) * 9, i; for (i = 0; i < 8; i++) x.fillRect(Math.round(KNOB.heroX + Math.cos(i * .785) * r), Math.round(KNOB.floor - 28 + Math.sin(i * .785) * r), 2, 2); }
  }
  function len(rc, a) { var n = 0; R.anim(rc, a).forEach(function (f) { n += f.hold; }); return n; }
  function step() {
    st.t++; st.tick++; st.foeTick++; if (st.pop > 0) st.pop--; if (st.shake > 0) st.shake--;
    if (st.anim === 'attack' && st.tick === 3) { st.foeAnim = 'hit'; st.foeTick = 0; st.shake = 3; }
    if (st.foeAnim === 'attack' && st.foeTick === 3) { st.anim = 'hit'; st.tick = 0; st.shake = 3; }
    if (st.anim !== 'idle' && st.anim !== 'defeated' && st.anim !== 'victory' && st.tick >= len(st.rc, st.anim)) { st.anim = 'idle'; st.tick = 0; }
    if (st.anim === 'victory' && st.tick >= len(st.rc, 'victory') + 6) { st.anim = 'idle'; st.tick = 0; }
    if (st.anim === 'defeated' && st.tick >= len(st.rc, 'defeated') + 8) { st.anim = 'idle'; st.tick = 0; }
    if (st.foeAnim !== 'idle' && st.foeTick >= len(foe(), st.foeAnim) + (st.foeAnim === 'defeated' ? 8 : 0)) { st.foeAnim = 'idle'; st.foeTick = 0; }
    draw();
  }
  // ----- controls
  function tag() { var its = R.SLOTS.map(function (s) { return st.rc[s] ? R.ITEMS[st.rc[s]] : null; }).filter(Boolean), top = its.sort(function (a, b) { return R.RAR.indexOf(b.r) - R.RAR.indexOf(a.r); })[0]; $('tag').innerHTML = top ? '<span style="color:' + R.RARCOL[top.r] + '">' + top.name + '</span>' : ''; }
  var thumbs = {};
  function thumb(id) { if (thumbs[id]) return thumbs[id]; var it = R.ITEMS[id], rc = { race: 'human', build: 'mini', skin: 'skin2', hair: ['short', 'hbrown'], style: 'agent', face: { e: 'dot', m: 'line' }, coat: 'salvager', boots: 'deckboots' }; rc[it.slot] = id; var c = M.cv(32, 36), g = c.getContext('2d'); g.imageSmoothingEnabled = false; R.draw(g, rc, 'idle', 0, it.slot === 'weapon' ? 10 : 16, 35, 1, {}); return (thumbs[id] = c); }
  var LOOKN = { hair: 'HAIR', hairColor: 'HAIR COLOUR', skin: 'SKIN', face: 'FACE', colorA: 'SCARF COLOUR', colorB: 'TROUSER COLOUR' };
  function setLook(key, v) { st.look[key] = v; var rc = R.fromLook(st.look); ['skin', 'hair', 'face', 'colorA', 'colorB', 'scarf'].forEach(function (k) { st.rc[k] = rc[k]; }); if (st.rc.race !== 'human') delete st.rc.skin; st.pop = 3; items(); draw(); }
  function lookItems(h) { Object.keys(LOOKN).forEach(function (key) { var d = document.createElement('div'), s = document.createElement('span'); d.className = 'it'; d.id = 'look_' + key; s.style.left = '8px'; s.innerHTML = LOOKN[key] + '<br><span style="color:#ffd95a">' + String(st.look[key]).replace(/^h(?=[a-z])/, '').replace('skin', 'tone ') + '</span><br>NEXT'; d.appendChild(s); d.onclick = function () { setLook(key, cyc(R.LOOK[key], st.look[key])); }; h.appendChild(d); }); }
  function items() { var h = $('items'); h.innerHTML = ''; if (st.tab === 'look') return lookItems(h); R.bySlot(st.tab).forEach(function (id) { var it = R.ITEMS[id], d = document.createElement('div'), c = document.createElement('canvas'), s = document.createElement('span'); d.className = 'it' + (st.rc[st.tab] === id ? ' on' : ''); d.dataset.id = id; d.style.borderBottomColor = R.RARCOL[it.r]; c.width = 32; c.height = 36; c.style.width = '64px'; c.style.height = '72px'; c.getContext('2d').drawImage(thumb(id), 0, 0); s.textContent = it.name; s.style.color = R.RARCOL[it.r]; d.appendChild(c); d.appendChild(s); d.onclick = function () { equip(st.tab, st.rc[st.tab] === id ? null : id); }; h.appendChild(d); }); }
  function tabs() { var h = $('tabs'); h.innerHTML = ''; ['look'].concat(R.SLOTS).forEach(function (s) { var b = btn(h, s === 'aura' ? 'FRUIT AURA' : s.toUpperCase(), function () { st.tab = s; tabs(); items(); }, 'tab_' + s); if (st.tab === s) b.className += ' on'; }); }
  function equip(slot, id) { st.rc[slot] = id; st.pop = 3; if (st.anim !== 'idle') { st.anim = 'idle'; st.tick = 0; } items(); tag(); draw(); }
  function play(a) { st.anim = a; st.tick = 0; draw(); }
  function cyc(arr, cur) { return arr[(arr.indexOf(cur) + 1) % arr.length]; }
  function who() { var h = $('who'); h.innerHTML = '';
    btn(h, 'RACE: ' + st.rc.race, function () { st.rc.race = cyc(RACES, st.rc.race); if (st.rc.race !== 'human') delete st.rc.skin; else st.rc.skin = 'skin2'; st.pop = 3; who(); }, 'b_race');
    btn(h, 'STYLE: ' + st.rc.style, function () { st.rc.style = cyc(R.STYLES, st.rc.style); st.anim = 'idle'; st.tick = 0; who(); }, 'b_style');
    var h2 = $('who2'); h2.innerHTML = ''; h = h2;
    btn(h, 'RANDOM GEAR', function () { R.SLOTS.forEach(function (s) { var l = R.bySlot(s); st.rc[s] = Math.random() < (s === 'trinket' || s === 'aura' ? .4 : .1) ? null : l[Math.floor(Math.random() * l.length)]; }); st.pop = 3; items(); tag(); }, 'b_dice');
    btn(h, 'FINISH: ' + (st.finish || 'none'), function () { st.finish = cyc(FIN, st.finish); who(); }, 'b_fin'); draw(); }
  ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated'].forEach(function (a) { btn($('anims'), a.toUpperCase(), function () { play(a); }, 'a_' + a); });
  function foeb() { var h = $('foeb'); h.innerHTML = ''; btn(h, 'PREV FOE', function () { setFoe((st.foe + FOES.length - 1) % FOES.length); }, 'f_prev'); btn(h, 'ATTACK: ' + foe().name, function () { st.foeAnim = 'attack'; st.foeTick = 0; }, 'f_name'); btn(h, 'NEXT FOE', function () { setFoe((st.foe + 1) % FOES.length); }, 'f_next'); if (FOES[st.foe] === R.BOSS) btn(h, st.phase2 ? 'PHASE 1' : 'PHASE 2', function () { st.phase2 = !st.phase2; st.shake = 6; st.foeAnim = 'idle'; st.foeTick = 0; foeb(); }, 'f_phase'); }
  function setFoe(i) { st.foe = i; st.foeAnim = 'idle'; st.foeTick = 0; foeb(); draw(); }
  window.ROOM = { state: st, setLook: setLook, equip: equip, play: play, setFoe: setFoe, seek: function (t) { st.tick = t; draw(); }, step: step, errors: [], KNOB: KNOB };
  window.addEventListener('error', function (e) { window.ROOM.errors.push(String(e.message)); });
  tabs(); items(); who(); foeb(); tag(); draw(); setInterval(step, 1000 / KNOB.fps);
})();
