/* room.js: the dressing room. Click gear: the figure is rebuilt at once. Buttons play each animation. A foe or the boss stands opposite, to scale.
   Test hooks: window.ROOM = { state, set(slot, id), play(anim), foe(id), tick(n), errors }. */
(function () {
  'use strict';
  var R = window.RIG, $ = function (id) { return document.getElementById(id); }, PX = 4, GY = 540;
  var S = { gear: { hat: 'bandana', coat: 'shirt', boots: 'trousers', weapon: 'cutlass' }, race: 'human', style: 'blade', look: { hair: 'spiky', mark: null }, pal: { s: R.SKIN[1], h: R.HAIRC.black, e: '#3a6ea8' }, tab: 'hat', foe: 0, t: 0 };
  var hero = { anim: 'idle', f: 0, pop: 0 }, foe = { anim: 'idle', f: 0, hits: 0 }, errors = [];
  var FOES = ['recruit', 'gunner', 'lancer', 'bruiser', 'hound', 'boss', 'kraken'], NEXT = { boss: 'boss2', kraken: 'kraken2' };
  var TABS = [['hat', 'HAT'], ['coat', 'COAT'], ['boots', 'BOOTS'], ['trinket', 'TRINKET'], ['weapon', 'WEAPON'], ['aura', 'FRUIT AURA'], ['race', 'BODY'], ['style', 'STANCE'], ['hair', 'HAIR']];
  var ANIMS = [['idle', 'IDLE'], ['attack', 'ATTACK'], ['cast', 'SKILL'], ['hit', 'HIT'], ['victory', 'WIN'], ['defeated', 'K.O.']];
  function build() { hero.ch = R.make({ rig: 'human', gear: S.gear, race: S.race, style: S.style, look: S.look, pal: S.pal }); if (window.PLAYER) { window.PLAYER.gear = Object.assign({}, S.gear); window.PLAYER.changed && window.PLAYER.changed('gear'); } }
  function setFoe(id) { foe.id = id; foe.ch = R.make(id); foe.anim = 'idle'; foe.f = 0; $('foename').textContent = foe.ch.name; }
  function play(who, a) { who.anim = a; who.f = 0; }
  function options(tab) {
    if (tab === 'race') return Object.keys(R.races).map(function (k) { return { id: k, name: R.races[k].label, on: S.race === k }; });
    if (tab === 'style') return Object.keys(R.stances).map(function (k) { return { id: k, name: R.stances[k].label, on: S.style === k }; });
    if (tab === 'hair') return Object.keys(R.hairs).map(function (k) { return { id: k, name: k[0].toUpperCase() + k.slice(1), on: S.look.hair === k }; }).concat(Object.keys(R.HAIRC).map(function (k) { return { id: 'c:' + k, name: k[0].toUpperCase() + k.slice(1), col: R.HAIRC[k], on: S.pal.h === R.HAIRC[k] }; }));
    return R.byslot(tab).map(function (id) { var it = R.items[id]; return { id: id, name: it.name, rar: it.rar, on: S.gear[tab] === id, it: it }; });
  }
  function icon(o) {
    var c = document.createElement('canvas'); c.width = 76; c.height = 76; var x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    var spr = null, it = o.it; if (it && it.on) { var k = Object.keys(it.on)[0], L = it.on[k][0]; spr = L.s || (L.frames && L.frames[0]); }
    if (spr) { var pal = R.pal(Object.assign({ X: R.RAR[it.rar][1] }, it.mats || {}), hero.ch.pal), sc = R.sprCanvas(spr, pal, 0), k2 = Math.max(sc.width, sc.height) <= 19 ? 4 : Math.max(sc.width, sc.height) <= 25 ? 3 : 2; x.drawImage(sc, Math.round((76 - sc.width * k2) / 2), Math.round((76 - sc.height * k2) / 2), sc.width * k2, sc.height * k2); }
    else { x.fillStyle = o.col || (it ? (it.col || R.RAR[it.rar][1]) : '#efe7d2'); x.fillRect(30, 18, 16, 40); x.fillRect(18, 30, 40, 16); x.fillStyle = '#1b1426'; x.fillRect(34, 34, 8, 8); }
    return c;
  }
  function ui() {
    var tb = $('tabs'); tb.innerHTML = ''; TABS.forEach(function (t) { var b = document.createElement('button'); b.className = 'b' + (S.tab === t[0] ? ' on' : ''); b.textContent = t[1]; b.dataset.tab = t[0]; b.onclick = function () { S.tab = t[0]; ui(); }; tb.appendChild(b); });
    var tl = $('tiles'); tl.innerHTML = ''; options(S.tab).forEach(function (o) { var d = document.createElement('div'); d.className = 't' + (o.on ? ' on' : ''); d.style.color = o.rar !== undefined ? R.RAR[o.rar][1] : '#efe7d2'; d.dataset.id = o.id; d.appendChild(icon(o)); var s = document.createElement('span'); s.textContent = o.name; d.appendChild(s); d.onclick = function () { set(S.tab, o.id); }; tl.appendChild(d); });
    var g = S.gear, best = 0; R.SLOTS.forEach(function (s) { if (g[s] && R.items[g[s]]) best = Math.max(best, R.items[g[s]].rar); }); $('name').textContent = (window.PLAYER ? window.PLAYER.name : 'YOU') + '  ·  ' + R.races[S.race].label + '  ·  ' + R.stances[S.style].label + ' stance';
  }
  function set(tab, id) {
    if (tab === 'race') S.race = id; else if (tab === 'style') S.style = id; else if (tab === 'hair') { if (id.indexOf('c:') === 0) S.pal.h = R.HAIRC[id.slice(2)]; else S.look.hair = id; }
    else { S.gear = Object.assign({}, S.gear); if (S.gear[tab] === id && tab !== 'coat' && tab !== 'boots') delete S.gear[tab]; else S.gear[tab] = id; }
    build(); hero.pop = 3; ui();
  }
  /* the scene: a night deck, drawn on the 4 px grid with flat colours */
  var cv = $('scene'), x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  function px(c, X, Y, w, h) { x.fillStyle = c; x.fillRect(X * PX, Y * PX, w * PX, h * PX); }
  function scene(t) {
    var i; px('#141a2e', 0, 0, 320, 40); px('#1a2238', 0, 40, 320, 30); px('#212b44', 0, 70, 320, 24); px('#2a3652', 0, 94, 320, 10);
    for (i = 0; i < 40; i++) { var sx = Math.floor(R.hash(i, 1) * 320), sy = Math.floor(R.hash(i, 2) * 80); if ((t + i * 7) % 40 > 3) px(i % 5 ? '#8f9bb8' : '#efe7d2', sx, sy, 1, 1); }
    px('#efe7d2', 251, 17, 8, 12); px('#efe7d2', 249, 19, 12, 8); px('#141a2e', 254, 17, 6, 8); px('#141a2e', 253, 19, 8, 5);
    px('#16303e', 0, 104, 320, 22); for (i = 0; i < 26; i++) { var wx = (Math.floor(R.hash(i, 5) * 340) + Math.floor(t / (3 + i % 3))) % 330 - 5; px('#28505e', wx, 106 + (i * 5) % 19, 5 + i % 4, 1); }
    px('#3a2a1e', 0, 118, 320, 3); px('#57402c', 0, 117, 320, 1); for (i = 0; i < 17; i++) { px('#3a2a1e', 6 + i * 20, 104, 3, 14); px('#57402c', 6 + i * 20, 104, 1, 14); } px('#57402c', 0, 102, 320, 2); px('#3a2a1e', 0, 104, 320, 1);
    px('#4a3526', 0, 121, 320, 59); for (i = 0; i < 8; i++) { px('#3a2a1e', 0, 121 + i * 8, 320, 1); px('#5a4230', 0, 122 + i * 8, 320, 1); } for (i = 0; i < 30; i++) px('#3a2a1e', (i * 37) % 320, 121 + ((i * 3) % 8) * 8, 1, 8);
    [30, 290].forEach(function (lx, k) { px('#2a1d14', lx, 60, 2, 44); px('#2a1d14', lx - 3, 60, 8, 2); var fl = (t + k * 3) % 6 < 3; px('#2a1d14', lx - 3, 64, 8, 10); px(fl ? '#ffe9a0' : '#ffd070', lx - 2, 65, 6, 8); px('#fff6d8', lx, 67 + (fl ? 0 : 1), 2, 4); });
    px('#1b1426', 0, 135, 320, 1);
  }
  function shadow(X, w) { x.fillStyle = '#2f2118'; x.fillRect(X - w * PX, GY + PX, w * 2 * PX, PX * 2); x.fillRect(X - (w - 2) * PX, GY + PX * 3, (w - 2) * 2 * PX, PX); }
  function step(who) { var A = (who.ch.anims && who.ch.anims[who.anim]) || R.anims[who.ch.animSet][who.anim] || R.anims.human[who.anim]; who.f++; if (!A.loop && who.f >= A.n) { var was = who.anim; who.anim = 'idle'; who.f = 0; return was; } return null; }
  function tick() {
    try {
      S.t++; scene(S.t);
      var big = foe.ch.box.w > 300, fx = big ? 960 : 880; shadow(400, 12); shadow(fx, big ? 30 : foe.ch.box.w > 160 ? 18 : 12);
      var hp = R.pose(hero.ch, hero.anim, hero.f);
      if (hero.pop > 0) { hero.pop--; hp.pose = Object.assign({}, hp.pose, { sq: { torso: [1, -1], head: [1, -1] } }); }
      var pp = R.pose(hero.ch, hero.anim, hero.f - 1), under = null; if (hero.ch.shadow) under = { buf: R.render(hero.ch.shadow, R.pose(hero.ch.shadow, hero.anim, hero.f - 2).pose, S.t - 2, { noAura: 1 }).buf, dx: -15 };
      var hf = R.render(hero.ch, hp.pose, S.t, { smear: hp.smear, vel: (hp.pose.root ? hp.pose.root[0] : 0) - (pp.pose.root ? pp.pose.root[0] : 0), under: under });
      var ff = R.frame(foe.ch, foe.anim, foe.f, S.t);
      R.draw(x, ff, fx, GY, PX, true); R.draw(x, hf, 400, GY, PX);
      if (hero.anim !== 'idle' && hero.anim !== 'hit' && hero.anim !== 'victory' && hero.anim !== 'defeated' && (hp.smear || (hero.anim === 'cast' && hero.f === 3) || (hp.pose.cast && hp.pose.cast[0] === 'weapon' && hp.pose.cast[1] > 4)) && foe.anim !== 'defeated') { foe.hits++; play(foe, foe.hits % 4 === 0 ? 'defeated' : 'hit'); }
      var done = step(hero); var fd = step(foe);
      if (fd === 'defeated') { if (NEXT[foe.id]) { setFoe(NEXT[foe.id]); play(foe, 'victory'); } else { setFoe(foe.id); } }
      else if (fd === 'hit' && R.hash(S.t, 3) > .55) play(foe, 'attack');
      if (foe.anim === 'attack' && hero.anim === 'idle') { var fp = R.pose(foe.ch, 'attack', foe.f); if (fp.smear || (fp.pose.cast && fp.pose.cast[1] > 3)) play(hero, 'hit'); }
    } catch (e) { errors.push(String(e.stack || e)); console.error(e); }
  }
  ANIMS.forEach(function (a) { var b = document.createElement('button'); b.className = 'b'; b.textContent = a[1]; b.dataset.anim = a[0]; b.onclick = function () { play(hero, a[0]); }; $('anims').appendChild(b); });
  $('foe').onclick = function () { S.foe = (S.foe + 1) % FOES.length; setFoe(FOES[S.foe]); };
  var seed = 7; $('rand').onclick = function () { var r = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, sp = R.randomSpec(r); S.gear = sp.gear; if (!S.gear.coat) S.gear.coat = 'shirt'; if (!S.gear.boots) S.gear.boots = 'trousers'; S.race = sp.race; S.style = sp.style; S.look = sp.look; S.pal = sp.pal; build(); hero.pop = 3; ui(); };
  function fit() { var k = Math.min(innerWidth / 1280, innerHeight / 720); $('stage').style.transform = 'scale(' + k + ')'; $('stage').style.left = Math.round((innerWidth - 1280 * k) / 2) + 'px'; $('stage').style.top = Math.round((innerHeight - 720 * k) / 2) + 'px'; }
  addEventListener('resize', fit); fit(); build(); setFoe(FOES[0]); ui(); tick();
  var timer = setInterval(tick, 100);
  window.ROOM = { state: S, hero: hero, foeState: foe, set: set, play: function (a) { play(hero, a); }, foe: setFoe, tick: function (n) { while (n-- > 0) tick(); }, errors: errors, stop: function () { clearInterval(timer); } };
})();
