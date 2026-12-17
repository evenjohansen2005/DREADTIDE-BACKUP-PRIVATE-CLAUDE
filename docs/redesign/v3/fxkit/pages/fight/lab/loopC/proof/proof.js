/* WANTED WATERS, the playable proof of the riskiest part: is a fork every ten seconds understood at once, and is the minute between forks worth watching?
   Rules: ../core.js (the same file sim.js runs). This file only PLAYS BACK what the rules return, the way the Roblox client would play a server log.
   ?seed=7  ?speed=1|2|4  ?gold=N (the N-th fork shows a GOLDEN WANTED)  ?hands=off (no first-visit line).   Keys: left / right arrow = pick a card. */
(function () {
  'use strict';
  var V = window.VOYAGE, K = V.K, q = new URLSearchParams(location.search), SPEED = +q.get('speed') || 1, GOLD = +q.get('gold') || 0;
  var stage = document.getElementById('stage'), S = V.newState(+q.get('seed') || 7), T = 0, forks = 0;
  var D = { hull: S.hull, hold: 0, stars: 0, bounty: 0 };                 /* what the HUD shows right now (the log moves these, not the rules) */
  var P = { name: 'boot', t: 0 }, F = null, OUT = null, pickSide = null, wrenSide = null, Q = [], boat = null, figs = {}, shake = 0, storm = 0, sink = 0, pier = null, wreck = null, raft = null, scroll = 0, sailSpeed = 1, balls = [], splashes = [];
  var css = document.createElement('style'); css.textContent = [
    '#stage *{box-sizing:border-box;font-family:"Jersey 25",monospace;letter-spacing:1px}',
    '#cv{position:absolute;left:1px;top:0;width:1278px;height:720px;image-rendering:pixelated}',
    '.plate{position:absolute;background:#101A3A;border:3px solid #F2C14E;box-shadow:0 0 0 3px #060A1C;color:#FFF3D6;padding:4px 10px;font-size:26px;line-height:28px;white-space:nowrap}',
    '.bar{position:relative;height:20px;background:#060A1C;border:2px solid #060A1C;margin-top:2px}.bar i{position:absolute;left:0;top:0;bottom:0;background:#2FD6B5;transition:width .25s}.bar b{position:absolute;left:0;right:0;top:-5px;text-align:center;font-weight:400;font-size:24px;color:#fff;text-shadow:2px 2px 0 #060A1C}',
    '.card{position:absolute;top:172px;width:372px;height:176px;border:4px solid #060A1C;padding:8px 12px;color:#fff;cursor:pointer;transition:transform .18s,opacity .25s,top .25s;box-shadow:6px 6px 0 rgba(6,10,28,.55)}',
    '.card.calm{left:352px;background:#1F7A4D}.card.bold{left:752px;background:#A32A2A}.card.gold{background:#B8862B;animation:gl .5s steps(2) infinite}.card.gold .cost span{color:#060A1C!important}.card.gold .who{color:#060A1C}.card.gold h1{font-size:40px}@keyframes gl{50%{background:#E0B040}}',
    '.card h1{margin:0;font-weight:400;font-size:44px;line-height:42px;text-shadow:3px 3px 0 #060A1C}.card .who{font-size:26px;line-height:26px;color:#FFE9B0;height:28px;white-space:nowrap}.card .pay{font-size:40px;line-height:40px;color:#FFD23C;text-shadow:3px 3px 0 #060A1C;margin-top:6px}',
    '.card .cost{font-size:28px;line-height:30px;margin-top:2px}.card .bust{position:absolute;right:10px;top:50px;width:112px;height:112px;background:#F1E3B8;border:3px solid #060A1C}.card .bust canvas{display:block;image-rendering:pixelated}',
    '.card .tagw{position:absolute;left:-4px;right:-4px;top:-34px;height:32px;font-size:26px;line-height:30px;text-align:center;background:#F2C14E;color:#060A1C;border:3px solid #060A1C;display:none}',
    '.card.pick{transform:translateY(-6px) scale(1.04);outline:5px solid #F2C14E;z-index:3}.card.pick .tagw{display:block}.card.mine{outline-color:#7CF0DC}.card.mine .tagw{background:#7CF0DC}.card.out{opacity:0;transform:translateY(60px) scale(.9);pointer-events:none}.card.dead .cost{animation:bl .4s steps(2) infinite}@keyframes bl{50%{opacity:.3}}',
    '.card .st{position:absolute;right:12px;top:4px;font-size:36px;color:#FFD23C;text-shadow:2px 2px 0 #060A1C}',
    '#ask{position:absolute;left:350px;right:350px;top:62px;text-align:center;font-size:44px;line-height:40px;color:#fff;text-shadow:3px 3px 0 #060A1C;pointer-events:none}#ask small{display:block;font-size:24px;line-height:26px;color:#FFE9B0;margin-top:4px}.cap{position:absolute;top:562px;font-size:22px;color:#fff;text-shadow:2px 2px 0 #060A1C}',
    '#tag{position:absolute;left:390px;width:500px;top:70px;text-align:center}#tag .bar i{background:#FF5A4A}',
    '.pop{position:absolute;pointer-events:none;font-size:30px;text-shadow:2px 2px 0 #060A1C;white-space:nowrap;transform:translate(-50%,0);animation:pp .95s linear forwards;z-index:4}@keyframes pp{0%{margin-top:0;opacity:1}15%{margin-top:-14px}80%{opacity:1}100%{margin-top:-52px;opacity:0}}',
    '#banner{position:absolute;left:0;right:0;top:186px;text-align:center;font-size:72px;line-height:70px;color:#FFD23C;text-shadow:5px 5px 0 #060A1C;pointer-events:none;z-index:5}#banner small{display:block;font-size:34px;line-height:38px;color:#fff}',
    '.chip{position:absolute;top:588px;height:46px;background:#101A3A;border:3px solid #33406E;color:#9FB0DA;font-size:24px;line-height:38px;padding:0 8px;overflow:hidden;white-space:nowrap}.chip i{position:absolute;left:0;bottom:0;height:5px;background:#7CF0DC}.chip.fruit i{background:#FF9A3C}.chip.on{border-color:#fff;color:#fff;background:#24408A}.chip.crew{border-color:#5A4A2A;color:#FFE9B0}.chip.crew.on{background:#7A5A1E;border-color:#FFD23C}',
    '.star{color:#33406E}.star.on{color:#FFD23C}.x2{color:#060A1C;background:#FFD23C;padding:0 6px;margin-left:6px}',
    '#dim{position:absolute;left:0;top:0;width:1280px;height:720px;background:#0A1030;opacity:0;pointer-events:none;transition:opacity .4s}'
  ].join('\n'); document.head.appendChild(css);
  function el(tag, cls, html, st) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (st) e.style.cssText = st; stage.appendChild(e); return e; }
  var cv = el('canvas'); cv.id = 'cv'; cv.width = 426; cv.height = 240; var g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  var dim = el('div'); dim.id = 'dim';
  var hullP = el('div', 'plate', '', 'left:16px;top:66px;width:330px'), starP = el('div', 'plate', '', 'left:16px;top:132px;width:330px');
  var holdP = el('div', 'plate', '', 'left:934px;top:66px;width:330px');
  var ask = el('div'); ask.id = 'ask'; var tag = el('div', 'plate'); tag.id = 'tag'; tag.style.display = 'none'; var banner = el('div'); banner.id = 'banner';
  var cardL = el('div', 'card calm'), cardR = el('div', 'card bold'); cardL.onclick = function () { choose('calm'); }; cardR.onclick = function () { choose('bold'); };
  document.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') choose('calm'); if (e.key === 'ArrowRight') choose('bold'); });
  var chips = S.skills.map(function (s, i) { return el('div', 'chip' + (s.src === 'fruit' ? ' fruit' : ''), s.n + '<i></i>', 'left:' + (16 + i * 168) + 'px;width:160px'); });
  el('div', 'cap', 'GILDED CUTLASS <span style="color:#FFD23C">#312 IN THE WORLD</span> &nbsp;YOUR MOVES FIRE BY THEMSELVES', 'left:18px'); el('div', 'cap', 'YOUR CREW', 'left:718px');
  var CREWJOB = { wren: 'WREN STEERS', oro: 'ORO: CANNON', hale: 'HALE MENDS' }, crewChips = {}; S.crew.forEach(function (id, i) { crewChips[id] = el('div', 'chip crew', CREWJOB[id], 'left:' + (716 + i * 186) + 'px;width:178px'); });
  function fmt(n) { n = Math.round(n); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pop(ax, ay, txt, col, size) { var e = el('div', 'pop', txt, 'left:' + ax * 3 + 'px;top:' + ay * 3 + 'px;color:' + (col || '#fff') + ';font-size:' + (size || 30) + 'px'); setTimeout(function () { e.remove(); }, 1000); }
  function later(dt, fn) { Q.push({ t: T + dt, fn: fn }); }
  function say(big, small, sec) { banner.innerHTML = big + (small ? '<small>' + small + '</small>' : ''); later(sec || 1.6, function () { banner.innerHTML = ''; }); }
  function flashChip(c) { c.classList.add('on'); setTimeout(function () { c.classList.remove('on'); }, 420); }

  /* ---------- HUD ---------- */
  function hud() {
    var pc = Math.max(0, D.hull / S.hullMax);
    hullP.innerHTML = 'YOUR SHIP<div class="bar"><i style="width:' + pc * 100 + '%;background:' + (pc < 0.3 ? '#FF5A4A' : pc < 0.6 ? '#F2C14E' : '#2FD6B5') + '"></i><b>' + fmt(D.hull) + ' / ' + fmt(S.hullMax) + '</b></div>';
    var st = ''; for (var i = 0; i < K.starMax; i++) st += '<span class="star' + (i < D.stars ? ' on' : '') + '">&#9733;</span>';
    starP.innerHTML = 'WANTED ' + st + ' <span style="color:#FFD23C">GOLD x' + (1 + K.starPay * D.stars).toFixed(2).replace(/0$/, '') + '</span>';
    var pips = ''; for (i = 0; i < K.legs; i++) pips += '<span style="color:' + (i < legShown ? '#7CF0DC' : '#33406E') + '">&#9632;</span>';
    holdP.innerHTML = 'IN THE HOLD <span style="color:#FFD23C">' + fmt(D.hold) + '</span>' + (S.x2 && P.name !== 'port' ? '<span class="x2">NEXT x2</span>' : '') + '<div style="font-size:24px;line-height:26px;color:#9FB0DA">SAFE AT THE PORT ' + pips + '<span style="color:#FFD23C">&#9875;</span></div>';
  }
  var legShown = 0;

  /* ---------- cards ---------- */
  var LINE = { PATROL: '3 TOLL BOATS', WRECK: 'DIVE FOR A CHEST', RAFT: 'THE DOCTOR\'S RAFT', STORM: 'NEXT REWARD x2' };
  function fill(e, c, side) {
    var dead = c.cost >= D.hull, pc = Math.round(100 * c.cost / S.hullMax), cost = c.kind === 'RAFT' ? '<span style="color:#9FFFC8">MENDS +' + Math.round(-100 * c.cost / S.hullMax) + '% SHIP</span>' : c.cost <= 0 ? '<span style="color:#9FFFC8">NO DANGER</span>' : dead ? '<span style="color:#fff;background:#060A1C;padding:0 6px">WOULD SINK YOU!</span>' : side === 'calm' ? '<span style="color:#9FFFC8">SAFE: SHIP -' + pc + '%</span>' : '<span style="color:#FFD0C8">DANGER: SHIP -' + pc + '%</span>';
    var who = c.who ? c.who + (c.ghost ? '\'S CREW' : '') : LINE[c.kind] || '';
    e.className = 'card ' + side + (c.gold ? ' gold' : '') + (dead ? ' dead' : '');
    e.innerHTML = '<div class="tagw"></div><h1>' + c.title + (c.kind === 'WANTED' || c.gold ? '!' : '') + '</h1><div class="who">' + who + '</div><div class="pay">' + (c.pay ? (c.chest ? 'CHEST ' + fmt(c.pay) + ' +' : '+' + fmt(c.pay * (S.x2 ? 2 : 1))) : c.kind === 'STORM' ? 'x2 NEXT' : 'NO GOLD') + '</div><div class="cost">' + cost + '</div>' + (c.star && !c.gold ? '<div class="st">&#9733;+1</div>' : '');
    if (c.chest) { var cb = document.createElement('div'), cc = document.createElement('canvas'), cg; cb.className = 'bust'; cb.style.background = '#2B6C8A'; cc.width = cc.height = 28; cc.style.cssText = 'width:106px;height:106px;image-rendering:pixelated'; cg = cc.getContext('2d'); cg.fillStyle = '#5E3A1C'; cg.fillRect(4, 12, 20, 12); cg.fillStyle = '#8A5A2E'; cg.fillRect(4, 8, 20, 6); cg.fillStyle = '#FFD23C'; cg.fillRect(4, 13, 20, 2); cg.fillRect(12, 13, 4, 5); cg.fillRect(8, 4, 3, 3); cg.fillRect(15, 2, 3, 3); cg.fillRect(20, 5, 2, 2); cb.appendChild(cc); e.appendChild(cb); }
    if (c.foes) { var b = document.createElement('div'); b.className = 'bust'; b.appendChild(PEOPLE.canvas(PEOPLE.enemy(c.foes[c.foes.length - 1]), { size: 'bust', k: 4 })); if (c.chest) { b.style.background = '#2B4C7A'; } e.appendChild(b); e.querySelector('.who').style.marginRight = '120px'; }
  }
  function mark() { var s = pickSide || wrenSide; cardL.classList.toggle('pick', s === 'calm'); cardR.classList.toggle('pick', s === 'bold'); [cardL, cardR].forEach(function (e) { e.classList.toggle('mine', !!pickSide); e.querySelector('.tagw').textContent = pickSide ? 'YOUR ORDER' : 'WREN PICKS THIS'; }); }
  function choose(side) { if (P.name !== 'fork' || P.t > K.forkSec - 0.7) return; pickSide = side; taps++; mark(); P.t = Math.max(P.t, K.forkSec - 1.0); }
  var taps = 0, t0real = performance.now();

  /* ---------- the phases ---------- */
  function go(name) { P = { name: name, t: 0 }; }
  function startFork() {
    forks++; if (GOLD && forks === GOLD) { var n0 = S.n; for (var k = 0; k < 4000; k++) { S.n = n0 + k * 1000; if (V.fork(S).bold.gold) break; } }
    F = V.fork(S); wrenSide = V.wren(S, F); pickSide = null; fill(cardL, F.calm, 'calm'); fill(cardR, F.bold, 'bold'); mark(); cardL.style.display = cardR.style.display = 'block'; tag.style.display = 'none'; legShown = S.leg;
    ask.innerHTML = 'PICK A ROUTE' + (forks <= 3 && q.get('hands') !== 'off' ? '<small>TAP A CARD, OR LET WREN STEER</small>' : '');
    if (F.bold.gold) say('GOLDEN WANTED!', 'ONE IN 150 FORKS', 1.4);
    sailSpeed = 1; boat = wreck = raft = null; go('fork');
  }
  function lock() {
    var side = pickSide || wrenSide, c = F[side], before = { hull: S.hull, hold: S.hold, stars: S.stars };
    OUT = V.take(S, F, side); OUT.before = before; (side === 'calm' ? cardR : cardL).classList.add('out'); ask.innerHTML = ''; legShown = Math.min(K.legs, legShown + 1);
    later(0.45, function () { cardL.style.display = cardR.style.display = 'none'; tag.style.display = 'block'; tagFill(1); });
    if (c.fight) { boat = { c: c, x: 230, y: 0, bodies: c.foes.map(function (id, i) { return { h: PEOPLE.enemy(id), x: 252 + i * 40, st: { anim: 'idle', t0: T, rate: 10 }, alive: true }; }), pool: c.pool, pool0: c.pool, expo: 0 }; }
    else if (c.kind === 'WRECK') wreck = { x: 230 }; else if (c.kind === 'RAFT') raft = { x: 230 }; else if (c.kind === 'STORM') storm = 0.01;
    go('lock');
  }
  function tagFill(fr) { var c = OUT.card; tag.innerHTML = c.title + (c.who ? ': ' + c.who : '') + (c.fight ? '<div class="bar"><i style="width:' + fr * 100 + '%"></i><b>' + (c.kind === 'PATROL' ? 'TOLL BOATS' : 'BOARDERS') + '</b></div>' : ''); }
  function anim(f, a, rate) { f.st = { anim: a, t0: T, rate: rate || 20 }; }
  function front() { for (var i = 0; i < boat.bodies.length; i++) if (boat.bodies[i].alive) return boat.bodies[i]; return null; }
  function startFight() {
    var ft = OUT.fight; sailSpeed = 0.25; go('fight'); P.rounds = ft.rounds; P.i = -1;
    if (ft.open) { anim(figs.oro, 'attack'); flashChip(crewChips.oro); balls.push({ t0: T, x0: 110, x1: 290 }); later(0.25, function () { boat.pool -= ft.open; pop(290, 128, 'ORO: BROADSIDE -' + fmt(ft.open), '#FFD23C', 32); shake = 3; tagFill(boat.pool / boat.pool0); }); }
  }
  function playRound(row) {
    var hs = row.hero, idx = S.skills.map(function (s) { return s.n; }).indexOf(hs.skill), col = hs.src === 'fruit' ? '#FF9A3C' : '#7CF0DC';
    anim(figs.hero, hs.src === 'fruit' ? 'cast' : 'attack'); flashChip(chips[idx]); cds[idx] = { t0: T, dur: Math.max(0.6, S.skills[idx].cd * K.roundSec) };
    pop(150, 96, hs.skill + (hs.combo ? ' +30%' : ''), col, hs.tag === 'BURST' ? 36 : 28);
    later(0.2, function () { var f = front(); if (!f) return; boat.pool = row.pool + (row.crew[0] && row.crew[0].id === 'oro' ? row.crew[0].v : 0); anim(f, 'hit'); pop(f.x + (row.r % 3) * 14 - 6, 100 - (row.r % 2) * 10, (hs.crit ? 'CRIT ' : '') + '-' + fmt(hs.dmg), hs.crit ? '#fff' : '#FFD23C', hs.crit || hs.tag === 'BURST' ? 40 : 30); if (hs.fx) { boat.expo = 3; pop(292, 84, 'EXPOSED! THEY TAKE +20%', '#FF9A3C', 28); } if (hs.crit || hs.tag === 'BURST') shake = 2; tagFill(boat.pool / boat.pool0); });
    row.crew.forEach(function (cw) { if (cw.id === 'oro') later(0.12, function () { anim(figs.oro, 'attack'); flashChip(crewChips.oro); balls.push({ t0: T, x0: 110, x1: 280 }); later(0.2, function () { boat.pool = row.pool; pop(300, 118, 'ORO -' + fmt(cw.v), '#FFD23C', 28); tagFill(boat.pool / boat.pool0); }); }); if (cw.id === 'hale' && row.r % 3 === 0) later(0.5, function () { anim(figs.hale, 'cast'); flashChip(crewChips.hale); pop(70, 104, 'HALE +' + cw.v * 3, '#9FFFC8', 26); }); });
    if (row.kills) later(0.3, function () { for (var k = 0; k < row.kills; k++) { var f = front(); if (!f) break; f.alive = false; f.dead = T; anim(f, 'defeated', 14); splashes.push({ t0: T + 0.5, x: f.x }); } });
    if (row.foe) later(0.36, function () { var f = front(); if (f) anim(f, 'attack', 22); later(0.2, function () { D.hull = row.hull; pop(176, 150, (row.heavy ? 'HEAVY HIT ' : '') + '-' + row.foe, '#FF6A5C', row.heavy ? 36 : 26); shake = Math.max(shake, row.heavy ? 4 : 1); if (row.heavy) anim(figs.hero, 'hit'); }); });
    else later(0.5, function () { D.hull = row.hull; });
  }
  function payout() {
    go('payout'); sailSpeed = 0.6; var c = OUT.card;
    if (OUT.sunk) { go('sunk'); sink = 0.01; D.hull = 0; say('SUNK!', 'HALF THE HOLD IS LOST (-' + fmt(OUT.lostHold) + ')' + (OUT.lostStars ? ' AND YOUR STARS' : '') + '. WREN TOWS YOU TO PORT.', 4.2); later(1.2, function () { D.hold = OUT.port.banked; D.stars = 0; }); later(3.6, function () { bank(); }); return; }
    if (c.fight) { figs.hero.st = { anim: 'victory', t0: T, rate: 12 }; if (boat) boat.sunk = T; }
    if (OUT.pay) { pop(300, 110, '+' + fmt(OUT.pay) + (OUT.doubled ? '  (x2!)' : ''), '#FFD23C', 44); later(0.5, function () { D.hold = OUT.before.hold + OUT.pay; }); }
    if (OUT.star) later(0.35, function () { D.stars = OUT.before.stars + 1; pop(100, 60, '&#9733; +1: ALL GOLD x' + (1 + K.starPay * D.stars), '#FFD23C', 34); });
    OUT.drops.forEach(function (d, i) { later(0.5 + i * 0.2, function () { pop(300, 84, d === 'COMMON' ? 'GEAR DROP' : d + ' ' + FIN[(S.n + i) % FIN.length] + ' ' + WPN[(S.n * 3 + i) % WPN.length] + ' #' + (1 + (S.n * 7919 + S.seed * 31) % (d === 'RARE' ? 4800 : d === 'EPIC' ? 620 : 40)), d === 'LEGENDARY' ? '#FF9A3C' : d === 'EPIC' ? '#D48CFF' : d === 'RARE' ? '#6FB8FF' : '#fff', 34); }); });
  }
  function bank() { var amt = OUT.port.banked; if (amt > 0 && window.SHELL && SHELL.coins) SHELL.coins(1100, 96, amt, 'beli', { n: Math.min(14, 4 + Math.floor(amt / 1500)) }); D.bounty = S.bounty; D.hold = 0; }
  function startPort() { go('port'); sailSpeed = 0.15; pier = { x: 240 }; tag.style.display = 'none'; var p = OUT.port;
    say('PORT!', '+' + fmt(p.banked) + ' IS SAFE FOREVER. SHIP MENDED.' + (p.cooled ? ' NOBODY HUNTED: &#9733; -1.' : ''), 4.4);
    later(0.9, bank); later(1.6, function () { D.hull = S.hullMax; D.stars = S.stars; figs.hero.st = { anim: 'victory', t0: T, rate: 10 }; S.crew.forEach(function (id) { if (id !== 'wren') figs[id].st = { anim: 'victory', t0: T, rate: 10 }; }); });
    if (S.ports >= K.portsToBoss) { S.ports = 0; later(4.5, function () { say('THE FLAGSHIP IS NEAR', 'THE BOARDING BOSS IS IN DESIGN.md, NOT IN THIS PROOF', 1.0); }); } }
  var FIN = ['STORM-CHARGED', 'CORAL-GROWN', 'GILDED', 'FROZEN', 'GHOST', 'BLOOD-MOON'], WPN = ['CUTLASS', 'HARPOON', 'LONGBLADE', 'TRIDENT', 'PISTOL', 'CLEAVER'];   /* demo names; the serial is a server counter per weapon (brainstorm 12) */
  var cds = S.skills.map(function () { return null; });

  function step(dt) {
    T += dt; P.t += dt; for (var i = Q.length - 1; i >= 0; i--) if (Q[i].t <= T) { var f = Q.splice(i, 1)[0]; f.fn(); }
    scroll += dt * 60 * sailSpeed; shake *= Math.pow(0.02, dt);
    if (P.name === 'boot') { if (P.t > 0.3) startFork(); }
    else if (P.name === 'fork') { if (P.t >= K.forkSec - 0.7) lock(); }
    else if (P.name === 'lock') { var k = Math.min(1, P.t / 0.7), ease = 1 - (1 - k) * (1 - k); if (boat) boat.x = 230 * (1 - ease); if (wreck) wreck.x = 230 * (1 - ease); if (raft) raft.x = 230 * (1 - ease);
      if (P.t >= 0.7) { var c = OUT.card; if (c.fight) startFight(); else { go('event'); sailSpeed = 0.2; eventPlay(c); } } }
    else if (P.name === 'fight') { var ri = Math.floor((P.t - 0.05) / K.roundSec); if (ri > P.i && ri < P.rounds.length) { P.i = ri; playRound(P.rounds[ri]); } if (P.t >= P.rounds.length * K.roundSec) payout(); }
    else if (P.name === 'event') { if (P.t >= K.noFightSec - 0.7) payout(); }
    else if (P.name === 'payout') { if (P.t >= K.payoutSec) { D.hull = OUT.port ? D.hull : S.hull; if (OUT.port) startPort(); else startFork(); } }
    else if (P.name === 'sunk') { if (P.t >= K.towSec + K.payoutSec) { sink = 0; D.hull = S.hullMax; boat = null; startFork(); } }
    else if (P.name === 'port') { if (pier) pier.x = Math.max(0, pier.x - dt * 200); if (P.t >= K.portSec) { pier = null; startFork(); } }
    if (storm) { storm += dt; if (storm > K.noFightSec) storm = 0; } if (sink) sink += dt;
    dim.style.opacity = storm ? 0.45 : 0;
    cds.forEach(function (c, i2) { chips[i2].lastChild.style.width = c ? Math.min(100, 100 * (T - c.t0) / c.dur) + '%' : '100%'; });
    crewChips.wren.classList.toggle('on', P.name === 'fork' && !pickSide);
  }
  function eventPlay(c) {
    if (c.kind === 'STORM') { later(0.5, function () { shake = 5; D.hull = S.hull; pop(150, 120, 'STORM! -' + fmt(OUT.before.hull - S.hull), '#FF6A5C', 36); }); later(1.4, function () { shake = 4; say('NEXT REWARD x2', null, 1.0); }); }
    if (c.kind === 'RAFT') later(0.6, function () { anim(figs.hale, 'cast'); D.hull = S.hull; pop(150, 120, 'MENDED +' + fmt(OUT.heal), '#9FFFC8', 38); });
    if (c.kind === 'WRECK') { anim(figs.hero, 'cast'); later(0.9, function () { wreck.open = T; var col = { COMMON: '#fff', RARE: '#6FB8FF', EPIC: '#D48CFF', LEGENDARY: '#FF9A3C' }[OUT.chest]; say('<span style="color:' + col + '">' + OUT.chest + ' CHEST</span>', null, 1.2); if (OUT.chest !== 'COMMON') shake = 4; }); }
  }

  /* ---------- drawing (426 x 240 art pixels, shown x3) ---------- */
  function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function fig(f, x, y, flip) { var st = f.st, n = PEOPLE.len(f.h, st.anim), tk = Math.floor((T - st.t0) * st.rate); if (st.anim !== 'idle' && tk >= n) { if (st.anim === 'defeated') tk = n - 1; else { f.st = st = { anim: 'idle', t0: T, rate: 10 }; tk = 0; } } PEOPLE.draw(g, f.h, Math.round(x), Math.round(y), { size: 'stage', anim: st.anim, tick: tk, flip: flip }); }
  function hullShape(x0, x1, y, h, bow, c1, c2, c3) { for (var d = 0; d < h; d++) { var a = x0 + d * 0.5, b = x1 - d * bow; R(a, y + d, b - a, 1, d < 3 ? c3 : d % 6 === 5 ? c2 : c1); } }
  function draw() {
    var bob = Math.round(Math.sin(T * 1.6)), sx = Math.round((Math.random() - 0.5) * shake), sy = Math.round((Math.random() - 0.5) * shake), i, x;
    g.setTransform(1, 0, 0, 1, 0, 0);
    var sky = storm || P.name === 'sunk' ? ['#2A3558', '#3A4A72', '#55688E', '#7C8FAE'] : ['#3FA7DC', '#63BEE6', '#8FD6EE', '#C6ECF4']; for (i = 0; i < 4; i++) R(0, i * 34, 426, 34, sky[i]);
    for (i = 0; i < 5; i++) { x = ((i * 130 - scroll * 0.06) % 650 + 650) % 650 - 110; R(x, 26 + (i * 37) % 60, 60, 7, 'rgba(255,255,255,.75)'); R(x + 12, 21 + (i * 37) % 60, 32, 6, 'rgba(255,255,255,.75)'); }
    for (i = 0; i < 3; i++) { x = ((i * 260 - scroll * 0.18) % 780 + 780) % 780 - 180; R(x, 122, 120, 14, '#4E8A6A'); R(x + 20, 112, 70, 10, '#4E8A6A'); R(x + 40, 104, 30, 8, '#5E9C78'); }
    R(0, 136, 426, 104, '#1C6FA6'); R(0, 136, 426, 2, '#BFE9F5'); R(0, 150, 426, 90, '#185F92'); R(0, 176, 426, 64, '#134C7A');
    for (i = 0; i < 26; i++) { var wy = 140 + (i * 23) % 60, sp = 0.4 + (wy - 136) / 60; x = ((i * 71 - scroll * sp) % 480 + 480) % 480 - 30; R(x, wy, 10 + (i % 3) * 5, 1, '#7CC6E6'); }
    g.translate(sx, sy);
    if (pier) { x = 250 + pier.x; R(x, 150, 180, 6, '#8A5A2E'); for (i = 0; i < 5; i++) R(x + 8 + i * 38, 156, 5, 60, '#5E3A1C'); R(x + 110, 60, 26, 90, '#F1E3B8'); R(x + 110, 84, 26, 12, '#C8372F'); R(x + 106, 52, 34, 10, '#2A2030'); R(x + 116, 40, 14, 12, '#FFD23C'); R(x + 30, 118, 60, 32, '#B8552E'); R(x + 26, 110, 68, 9, '#7A2E2A'); R(x + 48, 128, 12, 22, '#2A2030'); }
    if (wreck) { x = 262 + wreck.x; for (i = 0; i < 26; i++) R(x + i * 3, 168 - i * 0.9 + bob, 3, 30, i % 5 === 4 ? '#3A2414' : '#5E3A1C'); R(x + 50, 98 + bob, 4, 60, '#3A2414'); R(x + 36, 108 + bob, 30, 3, '#3A2414'); R(x + 40, 111 + bob, 16, 18, '#B9B39A');
      if (wreck.open) { var up = Math.min(1, (T - wreck.open) / 0.3), cy = 150 - up * 26; var cc = { COMMON: '#C9A15A', RARE: '#6FB8FF', EPIC: '#D48CFF', LEGENDARY: '#FF9A3C' }[OUT.chest]; R(x - 34, cy, 26, 16, '#7A4A1E'); R(x - 34, cy, 26, 5, cc); R(x - 23, cy + 6, 4, 5, '#FFD23C'); if (OUT.chest !== 'COMMON') for (i = 0; i < 6; i++) R(x - 21 + Math.cos(i + T * 3) * 22, cy + 4 + Math.sin(i + T * 3) * 16, 2, 2, cc); } }
    if (raft) { x = 250 + raft.x; R(x, 168 + bob, 70, 6, '#8A5A2E'); R(x + 4, 174 + bob, 62, 3, '#5E3A1C'); R(x + 34, 124 + bob, 3, 44, '#5E3A1C'); R(x + 37, 126 + bob, 24, 18, '#F1F1F1'); R(x + 46, 128 + bob, 6, 14, '#D23A3A'); R(x + 42, 132 + bob, 14, 6, '#D23A3A'); }
    if (boat) { var c = boat.c, bx = boat.x, by = bob * -1 + (boat.sunk ? Math.min(70, (T - boat.sunk) * 55) : 0), pal = c.gold ? ['#B8862B', '#8A6420', '#FFE27A', '#FFE27A'] : c.ghost ? ['#3E6B62', '#2C4E48', '#9FE6D0', '#9FE6D0'] : c.kind === 'PATROL' ? ['#7A2E2A', '#5A1F1C', '#E8C35A', '#E8C35A'] : ['#2A2030', '#1A1420', '#C8372F', '#C8372F'];
      g.globalAlpha = c.ghost ? 0.8 : 1; R(bx + 318, 66 + by, 4, 108, pal[1]); R(bx + 292, 72 + by, 56, 44, pal[3]); R(bx + 292, 90 + by, 56, 4, pal[1]); if (c.kind !== 'PATROL') { R(bx + 312, 80 + by, 16, 12, '#F1E3B8'); R(bx + 315, 84 + by, 3, 3, '#060A1C'); R(bx + 322, 84 + by, 3, 3, '#060A1C'); }
      for (var d = 0; d < 22; d++) { var a = bx + 226 + d * 1.1, b2 = bx + 400 - d * 0.5; R(a, 172 + d + by, b2 - a, 1, d < 3 ? pal[2] : d % 6 === 5 ? pal[1] : pal[0]); }
      for (i = boat.bodies.length - 1; i >= 0; i--) { var bd = boat.bodies[i]; if (!bd.alive && T - bd.dead > 1.1) continue; fig(bd, bx + bd.x, 172 + by + (!bd.alive && T - bd.dead > 0.6 ? (T - bd.dead - 0.6) * 90 : 0), true); }
      g.globalAlpha = 1; if (boat.expo && !boat.sunk) { } }
    /* our ship */
    var oy = bob + (sink ? Math.min(26, sink * 14) : 0); if (sink) { g.translate(0, 0); }
    R(90, 24 + oy, 4, 150, '#5E3A1C'); R(56, 30 + oy, 72, 66, '#F1E3B8'); R(56, 52 + oy, 72, 3, '#D8C690'); R(56, 74 + oy, 72, 3, '#D8C690'); R(56, 30 + oy, 72, 3, '#8A5A2E'); R(74, 46 + oy, 36, 34, '#2FD6B5'); R(84, 54 + oy, 16, 18, '#F1E3B8'); R(94, 16 + oy, 18, 9, '#2FD6B5');
    R(8, 150 + oy, 3, 22, '#5E3A1C'); R(24, 150 + oy, 3, 22, '#5E3A1C'); R(8, 150 + oy, 22, 3, '#8A5A2E');
    hullShape(6, 208, 172 + oy, 26, 1.1, '#8A5A2E', '#5E3A1C', '#C9A15A'); for (i = 0; i < 12; i++) R(12 + i * 16, 166 + oy, 2, 6, '#5E3A1C'); R(10, 165 + oy, 192, 2, '#C9A15A');
    for (i = 0; i < 16; i++) R(204 + i * 1.4, 170 - i * 0.5 + oy, 2, 2, '#5E3A1C');
    var dmg = 1 - D.hull / S.hullMax; if (dmg > 0.3) { R(60, 182 + oy, 9, 5, '#2A1A0E'); R(140, 180 + oy, 7, 6, '#2A1A0E'); } if (dmg > 0.6) { R(100, 186 + oy, 10, 5, '#2A1A0E'); for (i = 0; i < 5; i++) R(98 + Math.sin(T * 2 + i) * 6 + i * 2, 150 - i * 12 + oy - (T * 20 % 12), 8, 6, 'rgba(40,40,50,.55)'); }
    fig(figs.wren, 34, 172 + oy); fig(figs.hale, 70, 172 + oy); fig(figs.oro, 108, 172 + oy); fig(figs.hero, 156, 172 + oy);
    for (i = balls.length - 1; i >= 0; i--) { var bl = balls[i], k = (T - bl.t0) / 0.25; if (k >= 1) { balls.splice(i, 1); continue; } R(bl.x0 + (bl.x1 - bl.x0) * k, 140 - Math.sin(k * 3.14) * 14, 5, 5, '#1A1420'); R(bl.x0 + (bl.x1 - bl.x0) * k - 8, 142 - Math.sin(k * 3.14) * 14, 6, 2, 'rgba(255,255,255,.6)'); }
    for (i = splashes.length - 1; i >= 0; i--) { var sp2 = splashes[i], k2 = (T - sp2.t0) / 0.5; if (k2 < 0) continue; if (k2 >= 1) { splashes.splice(i, 1); continue; } for (var j = 0; j < 6; j++) R((boat ? boat.x : 0) + sp2.x - 12 + j * 5, 196 - Math.sin(k2 * 3.14) * (10 + j % 3 * 6), 3, 3, '#DFF6FF'); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    R(0, 200, 426, 40, '#134C7A'); for (i = 0; i < 16; i++) { x = ((i * 53 - scroll * 1.3) % 480 + 480) % 480 - 30; R(x, 201 + (i % 4) * 4, 16, 1, '#7CC6E6'); } R(0, 199, 426, 1, '#BFE9F5');
    if (storm) { for (i = 0; i < 60; i++) { x = (i * 37 + T * 300) % 460 - 20; var ry = (i * 53 + T * 500) % 240; R(x, ry, 1, 7, 'rgba(200,220,255,.7)'); } if (storm % 0.9 < 0.07) R(0, 0, 426, 240, 'rgba(255,255,255,.75)'); }
  }

  /* ---------- run ---------- */
  var last = 0, paused = false;
  function frame(now) { var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!paused) { var n = Math.max(1, Math.round(SPEED)), i; for (i = 0; i < n; i++) step(dt * SPEED / n); } draw(); hud(); requestAnimationFrame(frame); }
  PEOPLE.ready(function () {
    var av = PEOPLE.avatar(null, Object.assign({}, window.PLAYER.gear, { hat: null }));
    figs.hero = { h: av, st: { anim: 'idle', t0: 0, rate: 10 } }; S.crew.forEach(function (id) { figs[id] = { h: PEOPLE.crewmate(id), st: { anim: 'idle', t0: Math.random(), rate: 10 } }; });
    hud(); requestAnimationFrame(frame); window.PROOF.ready = true;
  });
  window.PROOF = { ready: false, test: { state: function () { return { phase: P.name, t: T, forks: forks, taps: taps, hull: S.hull, hold: S.hold, stars: S.stars, bounty: S.bounty, leg: S.leg, ports: S.ports, fork: F && { calm: F.calm.kind, bold: F.bold.kind, wren: wrenSide }, sinks: S.stat.sinks, kills: S.stat.kills, errors: PEOPLE.errors }; }, pick: choose, speed: function (x) { SPEED = x; }, pause: function (b) { paused = b; }, S: S } };
})();
