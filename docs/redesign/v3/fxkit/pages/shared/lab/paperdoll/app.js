/* app.js: the dressing room. Click gear: the figure changes at once. Buttons play each animation. Enemies and the boss stand beside the player for scale. window.DRESS = robot hooks. */
(function () {
  'use strict';
  var PD = window.PD, $ = function (id) { return document.getElementById(id); }, g = $('scene').getContext('2d'), ui = $('ui');
  var hero = { build: 'slim', skin: 'skin2', hair: { style: 'spiky', col: 'black' }, eye: 'blue', race: 'human', stance: 'blade', gear: { hat: null, coat: 'vest', boots: 'sandals', trinket: null, weapon: 'cutlass', aura: null } };
  var FOES = ['recruit', 'juggler', 'galley', 'lancer', 'reefbrute', 'serpent', 'boss'], SKINS = ['skin1', 'skin2', 'skin3', 'skin4'], HAIRS = ['spiky', 'swept', 'tail', 'mop', 'bald'], HCOL = ['black', 'brown', 'red', 'straw', 'white', 'navy', 'teal', 'pink'];
  var S = { tick: 0, slot: 'hat', foe: 6, phase: 1, hp: 3, h: { anim: 'idle', t0: 0 }, f: { anim: 'idle', t0: 0 }, queue: [], busy: false, errors: [] };
  window.addEventListener('error', function (e) { S.errors.push(String(e.message)); });

  function btn(txt, x, y, w, fn, id) { var b = document.createElement('div'); b.className = 'b'; b.textContent = txt; b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.width = w + 'px'; b.onclick = fn; if (id) b.id = id; ui.appendChild(b); return b; }
  function lab(txt, x, y, id) { var d = document.createElement('div'); d.className = 'lab'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; if (id) d.id = id; ui.appendChild(d); return d; }
  function play(who, anim) { S[who] = { anim: anim, t0: S.tick }; }
  function foeSpec() { return PD.foe(FOES[S.foe], S.phase); }

  /* ---- scene: flat bands, 4 px grid ---- */
  function scene() {
    var x, i; g.fillStyle = '#58b4f0'; g.fillRect(0, 0, 1280, 300); g.fillStyle = '#a8e4ff'; g.fillRect(0, 232, 1280, 68); g.fillStyle = '#2a74c0'; g.fillRect(0, 300, 1280, 120); g.fillStyle = '#1c5aa0'; g.fillRect(0, 340, 1280, 80);
    g.fillStyle = '#ffffff'; [[120, 60, 160], [520, 100, 220], [980, 48, 180]].forEach(function (c) { g.fillRect(c[0], c[1], c[2], 16); g.fillRect(c[0] + 24, c[1] - 12, c[2] - 64, 12); });
    g.fillStyle = '#a8e4ff'; for (i = 0; i < 14; i++) g.fillRect((i * 97 + (S.tick >> 2) * 4) % 1280, 312 + (i % 4) * 24, 36, 4);
    g.fillStyle = '#8a5a34'; g.fillRect(0, 420, 1280, 300); g.fillStyle = '#573420'; for (i = 0; i < 6; i++) g.fillRect(0, 420 + i * 20, 1280, 4); g.fillStyle = '#a8703c'; g.fillRect(0, 420, 1280, 8);
    g.fillStyle = '#573420'; for (x = 0; x < 1280; x += 160) g.fillRect(x + ((x / 160) % 2) * 60, 428, 4, 92);
    g.fillStyle = '#171a30'; g.fillRect(0, 512, 1280, 208);
  }
  function frame(a) { var sp = a === 'h' ? hero : foeSpec(), n = PD.frames(sp, S[a].anim), k = S.tick - S[a].t0; if (S[a].anim !== 'idle' && S[a].anim !== 'victory' && S[a].anim !== 'defeated' && k >= n) { S[a] = { anim: 'idle', t0: S.tick }; k = 0; } return k; }
  function shadow(x, w) { g.fillStyle = '#573420'; g.fillRect(x - w, 476, w * 2, 8); g.fillRect(x - w + 8, 472, w * 2 - 16, 4); g.fillRect(x - w + 8, 484, w * 2 - 16, 4); }
  function draw() {
    scene(); var fs = foeSpec(), big = fs.boss;
    shadow(300, 44); shadow(big ? 900 : 820, big ? 96 : 52);
    PD.draw(g, fs, S.f.anim, frame('f'), big ? 900 : 820, 480, 4, { flip: 1 });
    PD.draw(g, hero, S.h.anim, frame('h'), 300, 480, 4);
    /* the crew card: chibi + bust from the same layers */
    g.fillStyle = '#171a30'; g.fillRect(16, 16, 212, 124); g.fillStyle = '#2a3350'; g.fillRect(20, 20, 204, 116);
    var c = JSON.parse(JSON.stringify(hero)); c.build = 'chibi'; PD.draw(g, c, 'idle', S.tick, 70, 128, 3); PD.bust(g, hero, S.tick, 130, 36, 3, 28);
  }

  /* ---- item cards ---- */
  function icon(cv, id) {
    var x = cv.getContext('2d'), it = PD.ITEMS[id]; x.imageSmoothingEnabled = false; if (!it) return;
    var sp = JSON.parse(JSON.stringify(hero)), k; for (k in sp.gear) sp.gear[k] = null; sp.gear[it.slot] = id; sp.gear.coat = it.slot === 'coat' ? id : 'vest'; sp.gear.boots = it.slot === 'boots' ? id : 'sandals'; sp.stance = 'blade';
    PD.draw(x, sp, 'idle', 1, it.slot === 'weapon' ? 62 : 84, it.slot === 'hat' ? 156 : it.slot === 'boots' ? 62 : 90, it.slot === 'hat' || it.slot === 'boots' ? 3 : 2);
  }
  function cards() {
    var el = $('cards'), L = PD.bySlot(S.slot); el.innerHTML = '';
    [null].concat(L).forEach(function (id) {
      if (id === null && (S.slot === 'coat' || S.slot === 'boots')) return;
      var d = document.createElement('div'), it = PD.ITEMS[id], r = it && it.rar != null ? PD.RAR[it.rar] : null; d.className = 'card' + (hero.gear[S.slot] === id ? ' on' : ''); d.setAttribute('data-id', id || 'none');
      var cv = document.createElement('canvas'); cv.width = 164; cv.height = 92; d.appendChild(cv); icon(cv, id);
      var bar = document.createElement('i'); bar.style.background = r ? r.col : '#545a72'; d.appendChild(bar);
      var n = document.createElement('div'); n.textContent = it ? it.name : 'none'; n.style.color = r ? r.col : '#c4c8d4'; d.appendChild(n);
      d.onclick = function () { wear(S.slot, id); }; el.appendChild(d);
    });
  }
  function tabs() { var el = $('tabs'); el.innerHTML = ''; PD.SLOTS.forEach(function (sl) { var b = document.createElement('div'); b.className = 'b' + (S.slot === sl ? ' on' : ''); b.textContent = sl.toUpperCase(); b.setAttribute('data-slot', sl); b.onclick = function () { S.slot = sl; tabs(); cards(); }; el.appendChild(b); }); }
  function wear(slot, id) { hero.gear[slot] = id; cards(); draw(); }
  function random() { PD.SLOTS.forEach(function (sl) { var L = PD.bySlot(sl), need = sl === 'coat' || sl === 'boots'; hero.gear[sl] = need || Math.random() < 0.75 ? L[Math.random() * L.length | 0] : null; }); hero.race = PD.RACE_LIST[Math.random() * 4 | 0]; hero.stance = PD.STANCE_LIST[Math.random() * 3 | 0]; hero.skin = SKINS[Math.random() * 4 | 0]; hero.hair = { style: HAIRS[Math.random() * 5 | 0], col: HCOL[Math.random() * 8 | 0] }; cards(); draw(); }
  function cyc(arr, cur, d) { return arr[(arr.indexOf(cur) + (d || 1) + arr.length) % arr.length]; }

  /* ---- a tiny fight so the animations meet: hero strikes, foe flinches, foe strikes back; the boss turns to phase 2, then falls ---- */
  function fight() {
    if (S.busy || S.f.anim === 'defeated') { if (S.f.anim === 'defeated') resetFoe(); return; } S.busy = true;
    var cast = !!hero.gear.aura && Math.random() < 0.5; var hitAt = PD.frames(hero, cast ? 'cast' : 'attack') > 6 && hero.stance !== 'blade' ? 4 : 3; play('h', cast ? 'cast' : 'attack');
    at(hitAt, function () { S.hp--; var boss = FOES[S.foe] === 'boss';
      if (S.hp <= 0 && boss && S.phase === 1) { play('f', 'hit'); at(5, function () { S.phase = 2; S.hp = 3; play('f', 'victory'); note('PHASE 2'); at(8, function () { play('f', 'idle'); S.busy = false; }); }); }
      else if (S.hp <= 0) { play('f', 'defeated'); at(6, function () { play('h', 'victory'); S.busy = false; note('click FIGHT to bring it back'); }); }
      else { play('f', 'hit'); at(7, function () { play('f', FOES[S.foe] === 'serpent' && Math.random() < 0.5 ? 'cast' : 'attack'); at(3, function () { play('h', 'hit'); at(5, function () { S.busy = false; }); }); }); } });
  }
  function at(n, fn) { S.queue.push({ t: S.tick + n, fn: fn }); }
  function note(t) { $('note').textContent = t; }
  function resetFoe() { S.phase = 1; S.hp = 3; S.busy = false; S.queue = []; play('f', 'idle'); play('h', 'idle'); note(foeSpec().name); }

  /* ---- controls ---- */
  PD.ANIM_LIST.forEach(function (a, i) { btn(a.toUpperCase(), 1140, 16 + i * 48, 128, function () { if (!S.busy) play('h', a); }, 'anim_' + a); });
  btn('FOE DOES IT', 990, 16, 140, function () { if (!S.busy) play('f', S.h.anim === 'idle' ? 'attack' : S.h.anim); }, 'foe_anim');
  btn('<', 640, 16, 44, function () { S.foe = (S.foe + FOES.length - 1) % FOES.length; resetFoe(); }, 'foe_prev'); btn('>', 936, 16, 44, function () { S.foe = (S.foe + 1) % FOES.length; resetFoe(); }, 'foe_next');
  lab('', 696, 22, 'note');
  btn('FIGHT!', 480, 440, 160, fight, 'fight'); btn('PHASE', 990, 64, 140, function () { if (FOES[S.foe] === 'boss' && !S.busy) { S.phase = 3 - S.phase; play('f', 'victory'); at(8, function () { play('f', 'idle'); }); } }, 'phase');
  btn('SKIN', 240, 16, 90, function () { hero.skin = cyc(SKINS, hero.skin); cards(); }, 'skin'); btn('HAIR', 336, 16, 90, function () { hero.hair.style = cyc(HAIRS, hero.hair.style); cards(); }, 'hair'); btn('DYE', 432, 16, 80, function () { hero.hair.col = cyc(HCOL, hero.hair.col); cards(); }, 'dye');
  btn('RANDOM', 240, 64, 130, random, 'random'); btn('BODY', 376, 64, 136, function () { hero.build = hero.build === 'slim' ? 'bulky' : 'slim'; cards(); }, 'body');
  btn('RACE', 240, 112, 130, function () { hero.race = cyc(PD.RACE_LIST, hero.race); cards(); }, 'race'); btn('STANCE', 376, 112, 136, function () { hero.stance = cyc(PD.STANCE_LIST, hero.stance); play('h', 'idle'); }, 'stance');
  tabs(); cards(); resetFoe();
  function step() { S.tick++; var q = S.queue.filter(function (e) { return e.t <= S.tick; }); S.queue = S.queue.filter(function (e) { return e.t > S.tick; }); q.forEach(function (e) { e.fn(); }); draw(); }
  var timer = setInterval(step, 100); draw();
  window.DRESS = { S: S, hero: hero, wear: wear, play: play, random: random, fight: fight, step: step, stop: function () { clearInterval(timer); }, foes: FOES, setFoe: function (i, ph) { S.foe = i; resetFoe(); S.phase = ph || 1; } };
})();
