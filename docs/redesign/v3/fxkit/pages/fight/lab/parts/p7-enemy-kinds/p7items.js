/* P7 ENEMY KINDS: the items. Each item is a LIVE looping fight (waves refill) on the kit (p7kit.js). One enemy KIND per item, each with
   HP + bar + an attack + ONE THING THAT MAKES THE PLAYER CARE. Odd and even waves are set up to show both outcomes where a kind has two
   (bomber stopped / bomber arrives, thief escapes / thief killed, captain rises / captain finished): that timing is scripted (card charge at wave start).
   Item: { id, name, look: 'safe'|'wild', kinds: [enemy ids], idea, care, cost, seed, bestMark, bestDelay, wave(w, n), tick, paint, hud, cardPick, heroWant } */
(function () {
  'use strict';
  var P = window.P7K, E = window.DJ, COL = E.COL, R = Math.round, clamp = E.clamp, lerp = E.lerp, eo = E.eo, GY = P.GY, W = P.W, VIO = P.VIO;
  var L = [];
  function add(o) { L.push(o); }
  function fod(id, o) { var s = { id: id, tier: 'fodder' }; for (var k in o || {}) s[k] = o[k]; return s; }
  function reg(id, o) { var s = { id: id, tier: 'regular', icon: 'fist' }; for (var k in o || {}) s[k] = o[k]; return s; }
  function eli(id, o) { var s = { id: id, tier: 'elite', icon: 'skull' }; for (var k in o || {}) s[k] = o[k]; return s; }
  function dist(a, b) { return Math.abs(a.x - b.x); }
  /* the sight line of a ranged foe while it winds up: red dots crawl to the captain's chest, blink fast at the end */
  function sight(X, w, f) { if (f.st !== 'wind' || f.dead) return; var u = clamp(f.sa / f.wind, 0, 1), h = w.hero, x0 = f.x - 14, y0 = f.y - f.top * 0.6, x1 = h.x + 4, y1 = GY - 32, n = 30; if (u > 0.75 && (Math.floor(w.t / 50) & 1)) return;
    for (var i = 0; i < n * u; i++) { if (i & 1) continue; var q = i / n; X.fillStyle = COL.ink; X.fillRect(R(lerp(x0, x1, q)) - 1, R(lerp(y0, y1, q)) - 1, 3, 3); X.fillStyle = u > 0.75 ? '#FF5A4A' : '#E8402C'; X.fillRect(R(lerp(x0, x1, q)), R(lerp(y0, y1, q)), 1, 1); } }
  function gunner(x, o) { var s = reg('m1_gunner', { row: 'back', homeX: x, hp: 380, dmg: 30, every: 2600, wind: 950, ranged: true, icon: 'bow', prio: 2, word: 'ARCHER', drawFront: sight }); for (var k in o || {}) s[k] = o[k]; return s; }
  function stagger(w, list, gap) { list.forEach(function (s, i) { if (s.dy === undefined) s.dy = [0, 6, -4, 8, 2, -6, 10, 4][i % 8]; if (i === 0 && !gap) w.spawn(s); else w.later(i * (gap || 260), s); }); }
  function boomAt(w, x, y, r, toFoes, toHero, o) { o = o || {}; w.fxAdd({ type: 'boom', x: x, y: y, r: r * 0.6, life: 520 }); w.fxAdd({ type: 'parts', x: x, y: y, n: 14, seed: w.t | 0, spd: [80, 200], ang: [-3, 0], grav: 500, life: 380, cols: ['#FFB03C', '#FF8A2C', '#FFF4D8'], streak: 0.03, size: 1 });
    w.shake(5, 320); w.stop = Math.max(w.stop, 90); var hit = 0;
    w.foes.slice().forEach(function (f) { if (f.dead || f === o.skip || dist(f, { x: x }) > r) return; if (w.hurt(f, toFoes, { src: 'blast', pierce: true }) && f.dead) hit++; });
    if (toHero && Math.abs(w.hero.x - x) < r) w.hitHero(toHero, null, { blast: true }); return hit; }
  function heroTaken10(w) { var lg = w._tl || (w._tl = []); return lg; }

  /* 1 ------------------------------------------------------------ FODDER RUNNERS */
  add({ id: 'runners', name: 'Runner Pack', look: 'safe', kinds: ['p7_grunt'], seed: 3, bestMark: 'streak', bestDelay: 60,
    idea: 'Fodder: 60 HP, 8 dmg, small (0.8 size), sprint in as a pack of 5-8 and die in one or two hits. The care: RHYTHM, a kill streak x3..x8 over the captain, a coin each.',
    cost: 'low: the default enemy, a tiny 16 px bar, streak word',
    wave: function (w, n) { var c = n % 3 === 0 ? 8 : 5, l = []; for (var i = 0; i < c; i++) l.push(fod('p7_grunt', { speed: 110 + (i % 3) * 14, word: i === 0 ? 'RUNNERS' : null })); stagger(w, l, 220); },
    tick: function (w) { if (w.streak >= 4) w.mark('streak'); } });

  /* 2 ------------------------------------------------------------ SHIELD WALL */
  function hatch(o) { return reg('m1_hatch', { hp: 220, blocks: true, icon: 'shield', prio: 3, word: 'SHIELD', onSpawn: function (w, f) { f.flags.pips = 3; f.flags.cr = 0; },
    onHit: function (w, f, o2) { if (f.flags.pips <= 0) return; if (o2.src === 'card') { f.flags.pips = 0; o2.dmg *= 0.5; brk(w, f, 'SMASH!'); return; }
      o2.dmg = Math.round(o2.dmg * 0.15); w.blocked++; f.flags.cr++; w.say(f.x - 14, f.y - f.top - 22, 'BLOCK', { col: P.STEEL, size: 26, life: 380 }); w.fxAdd({ type: 'star', x: f.x - 16, y: f.y - 26, L: 6, col: '#D8C8A0', life: 90 });
      if (f.flags.cr % 2 === 0) { f.flags.pips--; if (f.flags.pips <= 0) brk(w, f, 'BROKEN!'); } },
    barExtra: function (X, w, f, x, y, bw) { for (var i = 0; i < 3; i++) { X.fillStyle = COL.ink; X.fillRect(x + bw + 2 + i * 5, y - 1, 5, 5); X.fillStyle = i < f.flags.pips ? '#C9A87C' : '#3A2A1A'; X.fillRect(x + bw + 3 + i * 5, y, 3, 3); } },
    drawFront: function (X, w, f, p) { if (f.flags.pips <= 0) return; var x = p.x - 22, y = f.y - 40; X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, 9, 36); X.fillStyle = '#8A5A34'; X.fillRect(x, y, 7, 34); X.fillStyle = '#6B4428'; X.fillRect(x, y + 11, 7, 1); X.fillRect(x, y + 22, 7, 1); X.fillStyle = '#C9A87C'; X.fillRect(x + 1, y, 1, 34);
      X.fillStyle = COL.ink; if (f.flags.pips < 3) { X.fillRect(x + 2, y + 4, 1, 6); X.fillRect(x + 3, y + 9, 1, 4); } if (f.flags.pips < 2) { X.fillRect(x + 4, y + 16, 1, 8); X.fillRect(x + 3, y + 23, 1, 5); X.fillRect(x + 5, y + 26, 1, 4); } } }, o); }
  function brk(w, f, word) { f.flags.pips = 0; f.blocks = false; w.say(f.x - 10, f.y - f.top - 30, word, { col: '#FFD23C', size: 48, life: 900 }); w.stop = Math.max(w.stop, 90); w.shake(3, 200); w.mark('break');
    w.fxAdd({ type: 'parts', x: f.x - 18, y: f.y - 24, n: 12, seed: f.uid * 3, spd: [70, 180], ang: [-2.8, -0.3], grav: 600, life: 600, cols: ['#8A5A34', '#C9A87C', '#6B4428'], streak: 0, size: 2 }); }
  add({ id: 'shieldwall', name: 'Shield Wall', look: 'safe', kinds: ['m1_hatch', 'm1_gunner'], seed: 5, bestMark: 'break', bestDelay: 90,
    idea: 'Shield-bearer: 220 HP behind a cargo hatch (3 planks on his bar). Front hits do 15 % and say BLOCK; every 2 blocks cracks a plank; a card SMASHES it. Two archers shoot over him meanwhile. The care: break the wall to reach the back.',
    cost: 'low: one board sprite with 3 crack states, a pip row, the BLOCK word',
    wave: function (w, n) { w.hero.card = n === 1 ? 0 : 0.2; w.spawn(hatch({})); w.later(400, gunner(352)); w.later(700, gunner(392, { dy: 6 })); },
    cardPick: function (w) { var hb = w.alive().filter(function (f) { return f.flags.pips > 0; })[0]; return hb || undefined; } });

  /* 3 ------------------------------------------------------------ BACK-ROW ARCHERS */
  add({ id: 'archers', name: 'Archers at the Back', look: 'safe', kinds: ['m1_gunner', 'm1_brawler'], seed: 7, bestMark: 'dash', bestDelay: 200,
    idea: 'Archer: 380 HP far back, out of sword reach; 0.95 s red sight line crawls to his chest, then 30. Two brawlers hold the front. Cards go to the back; when the front falls the captain DASHES to the archers. The care: the back row keeps chipping until reached.',
    cost: 'low: dotted line, dash pose (exists), a back-row slot rule',
    wave: function (w, n) { w.spawn(reg('m1_brawler', {})); w.later(300, reg('m1_brawler', { dy: 6 })); w.later(200, gunner(350)); w.later(500, gunner(392, { dy: 8, every: 3000 })); },
    tick: function (w) { if (w.hero.moving === 2 && w.hero.x > 160) w.mark('dash'); } });

  /* 4 ------------------------------------------------------------ BOMBER: KILL IT BEFORE IT ARRIVES */
  function bomber(w, n) {
    var fast = n % 2 === 0;
    return fod('p7_powder', { hp: 90, coins: 3, dmg: 0, free: true, speed: fast ? 80 : 50, icon: 'bomb', prio: 6, word: 'BOMBER', barDy: 10, onSpawn: function (w2, f) { f.flags.fuse = fast ? 4600 : 7000; f.tx = w2.hero.x + 34; },
      think: function (w2, f, dt) { f.tx = w2.hero.x + 30; f.flags.fuse -= dt; if (f.x - w2.hero.x <= 34 || f.flags.fuse <= 0) { w2.mark('bomb'); f.flags.blew = 1; boomAt(w2, f.x - 6, GY - 14, 52, 200, 150, { skip: f }); w2.kill(f, { death: 'pop', noCoins: true }); w2.say(f.x, GY - 90, 'BOOM', { col: '#FF8A2C', size: 64, life: 800 }); return true; } },
      onDeath: function (w2, f) { if (f.flags.blew) return; var bx = f.x - 8; w2.mark('dropped'); w2.say(bx, GY - 70, 'DROPPED IT!', { col: '#FFD23C', size: 40, life: 900 });
        w2.fxAdd({ type: 'x', life: 700, draw: function (X, w3, a) { X.fillStyle = COL.ink; E.disc(X, bx, GY - 4 - (a < 200 ? 10 * (1 - a / 200) : 0), 5, 1); X.fillStyle = '#4A4A5A'; E.disc(X, bx, GY - 4 - (a < 200 ? 10 * (1 - a / 200) : 0), 4, 1); if (Math.floor(a / 60) & 1) { X.fillStyle = '#FFB03C'; X.fillRect(bx + 2, GY - 12, 2, 2); } } });
        w2.at(650, function () { var k = boomAt(w2, bx, GY - 12, 54, 200, 0); w2.mark('chain'); if (k) w2.say(bx, GY - 96, 'TOOK ' + k + ' WITH HIM', { col: '#FFB03C', size: 40, life: 1000 }); }); },
      drawFront: function (X, w2, f, p) { var bx = p.x - 12, by = f.y - 30; X.fillStyle = COL.ink; E.disc(X, bx, by, 5, 1); X.fillStyle = '#4A4A5A'; E.disc(X, bx, by, 4, 1); X.fillStyle = '#857A92'; X.fillRect(bx - 2, by - 2, 2, 2);
        var sp = Math.floor(w2.t / 50) & 1; X.fillStyle = sp ? '#FFF4D8' : '#FFB03C'; X.fillRect(bx + 2, by - 7, 2, 2); X.fillStyle = '#FF8A2C'; X.fillRect(bx + 1 + sp, by - 9 + sp, 1, 1);
        var s = Math.max(1, Math.ceil(f.flags.fuse / 1000)); E.digits(X, String(s), p.x - 4, f.y - f.top - 32, s <= 2 ? 3 : 2, s <= 2 ? '#FF5A4A' : '#FFB03C', null, true);
        var gap = Math.max(0, f.x - w2.hero.x - 34); X.fillStyle = '#E8402C'; for (var i = 0; i < gap; i += 6) X.fillRect(R(w2.hero.x + 34 + i), GY + 6, 2, 1); } });
  }
  add({ id: 'bomber', name: 'Bomber: Kill It First', look: 'safe', kinds: ['p7_powder', 'p7_grunt'], seed: 9, bestMark: 'chain', bestDelay: 120,
    idea: 'Bomber: 90 HP, no sword, a lit bomb + a fuse number over his head and a red dashed path to the captain. Stopped in time: he DROPS the bomb and it blows up his own pack. Arrives: BOOM 150 (a crush). Odd waves he is slow, even waves fast.',
    cost: 'low: a 9 px bomb, digits, dashed line, the boom (exists in p3 too)',
    wave: function (w, n) { var fast = n % 2 === 0; w.hero.card = fast ? 0 : 0.35; w.spawn(bomber(w, n)); for (var i = 0; i < 3; i++) w.spawn(fod('p7_grunt', { x0: W + 24 + 12 + i * 14, speed: fast ? 80 : 50, dy: [6, -4, 10][i] })); } });

  /* 5 ------------------------------------------------------------ HEALER */
  add({ id: 'healer', name: 'Lantern Healer', look: 'safe', kinds: ['m1_bottle', 'p7_barnacle', 'm1_brawler'], seed: 13, bestMark: 'heal', bestDelay: 140,
    idea: 'Healer: a bottle wisp at the back, 700 HP, no attack. Every 2.4 s a green thread to the most hurt ally: +70, the bar refills green. Your damage is undone until you kill her (cards go to her). The care: progress being erased.',
    cost: 'low: thread of dots, green number, green bar flash',
    wave: function (w, n) { w.hero.card = 0; w.spawn(reg('p7_barnacle', { hp: 420, dmg: 25 })); w.later(300, reg('m1_brawler', { dy: 7 }));
      w.later(500, reg('m1_bottle', { row: 'back', homeX: 360, hp: 700, dmg: 0, icon: 'cross', prio: 4, word: 'HEALER', wordCol: '#B8F07C', onSpawn: function (w2, f) { f.flags.hc = 1600; },
        think: function (w2, f, dt) { if (!f.settled) return; f.flags.hc -= dt; if (f.flags.hc <= 0) { f.flags.hc = 2400; var t = null; w2.alive().forEach(function (o) { if (o !== f && o.hp < o.max && (!t || o.hp / o.max < t.hp / t.max)) t = o; }); if (!t && f.hp < f.max) t = f;
            if (t) { w2.fxAdd({ type: 'thread', x0: f.x - 10, y0: f.y - 30, x1: t.x - 4, y1: t.y - t.top * 0.6, life: 320, col: '#B8F07C', arc: 18 }); w2.at(160, function () { if (!f.dead && w2.healFoe(t, 70)) w2.mark('heal'); }); } } },
        pose: function (w2, f, p) { p.y = f.y - 6 - R(Math.sin(w2.t / 300) * 2); return null; } })); } });

  /* 6 ------------------------------------------------------------ CHARGER (long wind-up, punish window) */
  function charger() { return reg('m1_puffer', { hp: 1400, dmg: 110, free: true, icon: 'bolt', prio: 2, word: 'CHARGER', noBang: true, interrupt: 1500, coins: 4,
    onSpawn: function (w, f) { f.flags.ph = 'walk'; f.flags.c = 0; },
    cardOk: function (w, f) { return f.flags.ph === 'wind' && f.flags.c < 1250; },
    think: function (w, f, dt) { var h = w.hero, ph = f.flags.ph; f.flags.c += dt; if (f.stun > 0) { f.stun -= dt; f.st = 'stun'; f.flags.ph = 'stunned'; f.open = w.t + 100; if (f.stun <= 0) { f.st = 'ready'; f.flags.ph = 'back'; } return true; }
      if (ph === 'walk' || ph === 'back') { f.tx = h.x + 120; var d = f.tx - f.x; f.moving = Math.abs(d) > 1; f.st = 'ready'; if (f.moving) f.x += Math.sign(d) * Math.min(Math.abs(d), 70 * dt / 1000); else { f.flags.ph = 'wind'; f.flags.c = 0; f.st = 'wind'; f.sa = 0; f.wind = 1500; } }
      else if (ph === 'wind') { f.st = 'wind'; if (f.flags.c >= 1500) { f.flags.ph = 'run'; f.flags.c = 0; f.st = 'strike'; f.sa = 0; } }
      else if (ph === 'run') { f.x -= 380 * dt / 1000; f.st = 'run'; if (f.x - h.x <= 30) { w.hitHero(110, f, { melee: true }); f.flags.landed = 1; w.mark('charge'); w.fxAdd({ type: 'dust', x: f.x - 6, y: GY, n: 8, dir: 1, seed: 3, life: 340 }); f.flags.ph = 'dizzy'; f.flags.c = 0; f.open = w.t + 2000; w.say(f.x, f.y - f.top - 30, 'OPEN', { col: '#FFD23C', size: 44, life: 900 }); } }
      else if (ph === 'dizzy') { f.st = 'stun'; if (f.flags.c > 2000) { f.flags.ph = 'back'; f.open = 0; } }
      return true; },
    pose: function (w, f, p) { var ph = f.flags.ph; if (ph === 'wind') { var u = f.flags.c / 1500, g = u < 0.33 ? 1.08 : u < 0.66 ? 1.18 : 1.3; p.anim = 'windup'; p.tick = 0; p.sx = g; p.sy = g; if (u > 0.66) p.x += (Math.floor(w.t / 40) & 1) ? 1 : -1; return p; }
      if (ph === 'run') { p.anim = 'dash'; p.tick = 0; p.sx = 1.3; p.sy = 1.3; return p; } if (ph === 'dizzy' || f.st === 'stun') { p.anim = 'stagger'; p.tick = 0; return p; } return null; },
    drawBack: function (X, w, f) { if (f.flags.ph !== 'wind') return; var u = f.flags.c / 1500, h = w.hero, n = Math.floor(u * 6); for (var i = 0; i < n; i++) { var cx = R(f.x - 24 - i * 14); if (cx < h.x + 20) break; X.fillStyle = u > 0.8 && (Math.floor(w.t / 60) & 1) ? '#FF5A4A' : '#A3202E'; for (var k = 0; k < 5; k++) { X.fillRect(cx - k, GY + 2 - k, 3, 1); X.fillRect(cx - k, GY + 2 + k, 3, 1); } } },
    drawFront: function (X, w, f, p) { if (f.flags.ph === 'dizzy' || (f.st === 'stun')) { for (var i = 0; i < 3; i++) { var an = w.t * 0.012 + i * 2.09; X.fillStyle = COL.ink; X.fillRect(R(p.x - 4 + Math.cos(an) * 12) - 1, R(f.y - f.top - 2 + Math.sin(an) * 3) - 1, 4, 4); X.fillStyle = '#FFD23C'; X.fillRect(R(p.x - 4 + Math.cos(an) * 12), R(f.y - f.top - 2 + Math.sin(an) * 3), 2, 2); } } } }); }
  add({ id: 'charger', name: 'Charger: Long Wind-Up', look: 'safe', kinds: ['m1_puffer', 'p7_grunt'], seed: 17, bestMark: 'interrupt', bestDelay: 140,
    idea: 'Charger: 1,400 HP; backs off, puffs up in 3 sizes over 1.5 s while red chevrons crawl toward the captain, then rolls in for 110 (a crush, he goes down). After it: DIZZY 2 s, OPEN (x2 damage). Smart auto SAVES the card for the wind-up: hit there = STOPPED.',
    cost: 'low: 3 scales of one sprite, chevrons, stars; the card-hold rule is 1 line',
    wave: function (w, n) { w.hero.card = -0.1; w.spawn(charger()); w.later(200, fod('p7_grunt', { dy: 6 })); w.later(1600, fod('p7_grunt', { dy: -4 })); } });

  /* 7 ------------------------------------------------------------ SUMMONER */
  add({ id: 'summoner', name: 'Crate Summoner', look: 'safe', kinds: ['m1_regulator', 'p7_tin'], seed: 19, bestMark: 'chain', bestDelay: 160,
    idea: 'Summoner: a clockwork regulator at the back, 1,000 HP, no attack; every 2.9 s TWO crates drop and unfold into tin swabbers (110 HP) (cap 5, pips on his bar). Kill him and EVERY swabber winds down and bursts at once: CHAIN x4, coins. The care: cut the source, get the chain.',
    cost: 'medium: crate drop + unfold sprite, master-minion link',
    wave: function (w, n) { w.hero.card = 0; w.spawn(reg('m1_regulator', { row: 'back', homeX: 372, hp: 1000, dmg: 0, icon: 'crate', prio: 4, word: 'SUMMONER', coins: 4, onSpawn: function (w2, f) { f.flags.sc = 1200; f.flags.kids = []; },
      think: function (w2, f, dt) { if (!f.settled) return; f.flags.sc -= dt; var live = f.flags.kids.filter(function (k) { return !k.dead; }); if (f.flags.sc <= 0 && live.length < 5) { f.flags.sc = f.flags.kids.length % 2 ? 2600 : 250; var cx = 190 + (f.flags.kids.length % 4) * 26, w3 = w2;
          w2.pending++; w2.fxAdd({ type: 'x', life: 900, draw: function (X, w4, a) { var y = a < 300 ? lerp(-20, GY, (a / 300) * (a / 300)) : GY; if (a > 620) return; var op = a > 420 ? Math.min(6, R((a - 420) / 30)) : 0; X.fillStyle = COL.ink; X.fillRect(R(cx - 11 - op), R(y - 18), 18 + 2 * op, 19); X.fillStyle = '#C98A1C'; X.fillRect(R(cx - 10 - op), R(y - 17), 16 + 2 * op, 17); X.fillStyle = '#8A5A14'; X.fillRect(R(cx - 10 - op), R(y - 9), 16 + 2 * op, 1); X.fillRect(R(cx - 3), R(y - 17), 1, 17); } });
          w2.at(300, function () { w3.shake(1, 100); w3.fxAdd({ type: 'dust', x: cx - 2, y: GY, n: 5, dir: -1, seed: 4, life: 280 }); });
          w2.at(620, function () { w3.pending--; if (f.dead) return; var k = w3.spawn(fod('p7_tin', { x0: cx, dy: (f.flags.kids.length % 3) * 4, icon: 'gear', hp: 110 })); k.master = f; f.flags.kids.push(k); }); } },
      barExtra: function (X, w2, f, x, y, bw) { var live = f.flags.kids.filter(function (k) { return !k.dead; }).length; for (var i = 0; i < 5; i++) { X.fillStyle = COL.ink; X.fillRect(x + i * 5, y + 5, 4, 4); X.fillStyle = i < live ? '#E0A630' : '#3A2A1A'; X.fillRect(x + i * 5 + 1, y + 6, 2, 2); } },
      onDeath: function (w2, f) { var live = f.flags.kids.filter(function (k) { return !k.dead; }); if (!live.length) return; w2.mark('chain'); w2.say(300, GY - 110, 'CHAIN x' + live.length, { col: '#FFD23C', size: 56, life: 1200, plate: '#7A4A10' });
        live.forEach(function (k, i) { k.flags.winding = w2.t; w2.at(250 + i * 160, function () { if (!k.dead) { w2.fxAdd({ type: 'parts', x: k.x - 4, y: k.y - 18, n: 9, seed: k.uid, spd: [60, 160], ang: [-3, 0], grav: 500, life: 500, cols: ['#E0A630', '#8A6A30', '#FFF4D8'], size: 2 }); w2.kill(k, { death: 'pop', coinMul: 2 }); } }); }); } }));
      w.spawn(fod('p7_tin', {})); } });

  /* 8 ------------------------------------------------------------ THIEF (steals the LOOT ON THE DECK, never your counter; kill = double) */
  function thief(w, carry) { return reg('m1_swinger', { hp: 170, dmg: 0, free: true, speed: 125, icon: 'sack', prio: 7, word: carry ? 'HE IS BACK' : 'THIEF', coins: 0, noKb: false,
    onSpawn: function (w2, f) { f.sack = carry || 0; f.flags.idle = 0; },
    think: function (w2, f, dt) { var c = null; w2.coins.forEach(function (k) { if (k.st === 'ground' && (!c || Math.abs(k.x - f.x) < Math.abs(c.x - f.x))) c = k; });
      if (f.flags.run || (!c && f.sack > 0 && (f.flags.idle += dt) > 900)) { f.flags.run = 1; f.tx = W + 40; } else if (c) { f.tx = c.x + 4; f.flags.idle = 0; } else f.tx = 260;
      var d = f.tx - f.x; f.moving = Math.abs(d) > 1; f.x += Math.sign(d) * Math.min(Math.abs(d), f.speed * dt / 1000);
      w2.coins.forEach(function (k) { if (k.st === 'ground' && Math.abs(k.x - f.x + 4) < 10) { k.st = 'grab'; k.by = f; k.gt = w2.t; w2.mark('grab'); } });
      if (f.x > W + 30) { f.gone = true; w2.flags = w2.flags || {}; w2.flagsSack = f.sack; w2.say(W - 70, GY - 100, 'GOT AWAY: BACK NEXT WAVE', { col: '#C9A87C', size: 34, life: 1400 }); w2.mark('escape'); } return true; },
    onDeath: function (w2, f) { if (f.sack > 0) { w2.coinsAt(f.x, f.y - 26, f.sack * 2, { wait: 400 }); w2.say(f.x, f.y - f.top - 36, 'x2!  ' + f.sack * 2, { col: '#FFD23C', size: 56, life: 1200, plate: '#7A4A10' }); w2.mark('burst'); } w2.flagsSack = 0; },
    pose: function (w2, f, p) { if (f.moving) { p.anim = f.flags.run ? 'dash' : 'walkin'; p.tick = f.flags.run ? 0 : P.tk(f.h, 'walkin', w2.t, 70, true); p.flip = !f.flags.run && f.tx < f.x ? true : !f.flags.run; if (f.flags.run) p.flip = false; } return null; },
    drawFront: function (X, w2, f, p) { var s = Math.min(9, 3 + Math.floor((f.sack || 0) / 3)), x = p.x + (f.flags.run ? -10 : 8), y = f.y - 30; X.fillStyle = COL.ink; E.disc(X, x, y, s + 1, 1); X.fillStyle = '#C9A87C'; E.disc(X, x, y, s, 1); X.fillStyle = '#8C6B4A'; X.fillRect(x - 1, y - s - 2, 3, 3);
      if (f.sack) E.digits(X, String(f.sack), x, y - s - 12, 2, '#FFD23C', '#C98A1C', true); } }); }
  add({ id: 'thief', name: 'Coin Thief', look: 'wild', kinds: ['m1_swinger', 'p7_grunt'], seed: 21, bestMark: 'burst', bestDelay: 100,
    idea: 'Thief: 170 HP, fast, no attack. He runs for the coins lying on the deck (they wait 1.6 s before flying to you) and stuffs them in a growing sack. Escapes: "back next wave" with the sack. Killed: the sack bursts DOUBLE. Never touches your counter (rule 5).',
    cost: 'medium: sack sprite in 3 sizes, coins that wait on the deck, a carry-over',
    wave: function (w, n) { var carry = w.flagsSack || 0; w.hero.card = carry ? 0.85 : 0; for (var i = 0; i < 4; i++) w.later(i * 200, fod('p7_grunt', { coinWait: 2600, coins: 3, speed: 120 })); w.later(carry ? 300 : 500, thief(w, carry)); } });

  /* 9 ------------------------------------------------------------ GOLD RUNNER */
  add({ id: 'goldrun', name: 'Gold Runner', look: 'wild', kinds: ['p7_gold', 'p7_grunt'], seed: 23, bestMark: 'jackpot', bestDelay: 80,
    idea: 'Gold runner: a golden reef kid, 380 HP, never attacks, runs right-to-left PAST the captain in ~5 s. Every hit spills 2 coins; killed = JACKPOT (24). Gets away = no loss. All cards go to him. The care: greed window.',
    cost: 'low: gold-tinted sprite, coins per hit, a gold bar',
    wave: function (w, n) { w.hero.card = n % 2 ? 0.12 : -0.7; w.spawn(fod('p7_grunt')); w.later(300, fod('p7_grunt', { dy: 6 }));
      w.later(900, fod('p7_gold', { hp: 380, dmg: 0, free: true, bw: 30, bh: 3, icon: 'coin', prio: 9, word: 'GOLD RUNNER', wordCol: '#FFD23C', barCol: '#FFD23C', coins: 0, noKb: true,
        think: function (w2, f, dt) { f.moving = 1; f.x -= 90 * dt / 1000; if (f.x < -24) { f.gone = true; w2.say(40, GY - 80, 'GONE', { col: '#C9A87C', size: 34, life: 900 }); } return true; },
        onHit: function (w2, f, o) { w2.coinsAt(f.x, f.y - 20, 2, { wait: 300 }); },
        onDeath: function (w2, f) { w2.coinsAt(f.x, f.y - 24, 24, { big: true, wait: 350 }); w2.say(f.x + 10, f.y - f.top - 34, 'JACKPOT', { col: '#FFD23C', size: 64, life: 1300, plate: '#7A4A10' }); w2.mark('jackpot'); w2.stop = Math.max(w2.stop, 140); },
        mode: function (w2, f) { return (Math.floor(w2.t / 90) % 5 === 0) ? 'tint:#FFF4A0:0.55' : 'tint:#FFD23C:0.3'; },
        drawBack: function (X, w2, f, p) { for (var i = 0; i < 5; i++) { var ph = (w2.t * 0.05 + i * 13) % 40; X.fillStyle = ph < 20 ? '#FFF4A0' : '#FFD23C'; X.fillRect(R(p.x + 6 + ph * 0.7), R(f.y - 10 - i * 8), 1, 1); } } })); } });

  /* 10 ------------------------------------------------------------ MINI-BOSS WITH GUARD */
  function quarter(o) { return eli('p7_quarter', Object.assign({ hp: 900, guard: 300, dmg: 60, wind: 800, every: 2200, finish: 0.25, prio: 2, word: 'ELITE', wordCol: VIO.l, coins: 8, reguard: 0.5,
    onHit: function (w, f, o2) { if (o2.src === 'card' && f.guard <= 0 && f.hp / f.max <= 0.25) { o2.dmg = Math.max(o2.dmg, f.hp + 200); o2.coinMul = 2; o2.col = '#FFD23C'; o2.shade = '#FF8A2C'; w.say(f.x, f.y - f.top - 40, 'FINISH!', { col: '#FFD23C', size: 68, life: 1200, plate: '#A3202E' }); w.stop = Math.max(w.stop, 180); w.shake(6, 360); w.mark('finish'); } } }, o)); }
  add({ id: 'guardcap', name: 'Quartermaster: Guard + Break', look: 'safe', kinds: ['p7_quarter', 'p7_brawler_s'], seed: 29, bestMark: 'break', bestDelay: 120,
    idea: 'Mini-boss (ELITE, violet light): 900 HP under a 300 GUARD (steel layer on a 4-segment bar). Basics chip guard at half (CLANG), cards at 1.5x. Guard 0 = BREAK!: stunned 2.6 s, x1.5 damage; guard returns at half. Under 25 % the bar blinks gold: a card there is a FINISH (double pay).',
    cost: 'medium: guard row on the bar, BREAK plate, FINISH rule (shared with p5)',
    wave: function (w, n) { w.hero.card = 0.1; w.spawn(fod('p7_brawler_s', {})); w.later(500, quarter({ dy: 4 })); w.later(800, fod('p7_brawler_s', { dy: 9 })); } });

  /* 11 ------------------------------------------------------------ SPLITTER (overkill carries) */
  function kelp(id, hp, gen, x0) { return { id: id, tier: gen === 0 ? 'regular' : 'fodder', hp: hp, dmg: gen === 0 ? 25 : 10, bw: gen === 0 ? 24 : gen === 1 ? 18 : 12, icon: gen < 2 ? 'split' : null + gen * 20, word: gen === 0 ? 'SPLITTER' : null, x0: x0, coins: 1,
    onDeath: function (w, f) { if (gen >= 2) return; var over = f.over || 0, nh = gen === 0 ? 120 : 50, kid = Math.max(1, nh - Math.round(over / 2)); w.mark('split');
      w.say(f.x, f.y - f.top - 20, over > 0 ? 'SPLIT  -' + Math.round(over / 2) : 'SPLIT', { col: '#5FD4C8', size: 36, life: 800 });
      w.fxAdd({ type: 'x', life: 500, draw: function (X, w2, a) { X.fillStyle = '#1B4E8A'; P.ell(X, f.x - 4, GY + 1, R(10 + a / 30), 1); X.fillStyle = '#2FA4C8'; P.ell(X, f.x - 4, GY, R(6 + a / 40), 1); } });
      for (var i = 0; i < 2; i++) { (function (i) { w.pending++; w.at(220, function () { w.pending--; var k = w.spawn(kelp(gen === 0 ? 'p7_kelp_s' : 'p7_kelp_xs', kid, gen + 1, f.x + (i ? 14 : -8))); k.y = GY + (i ? 6 : -3); if (kid <= 1 && over > 0) w.hurt(k, 5, { src: 'blast' }); }); })(i); } },
    death: 'pop' }; }
  add({ id: 'splitter', name: 'Splitting Shambler', look: 'wild', kinds: ['p7_kelp', 'p7_kelp_s', 'p7_kelp_xs'], seed: 31, bestMark: 'split', bestDelay: 300,
    idea: 'Splitter: a kelp shambler, 240 HP; dies into a puddle that rises as TWO halves (120), each splits again into two (50). OVERKILL CARRIES: half the overkill comes off each child ("SPLIT -90"). One big hit clears a family; small hits make 7 fights.',
    cost: 'low: the same sprite at 3 sizes, puddle ellipse, overkill maths',
    wave: function (w, n) { w.hero.card = 0.45; w.spawn(kelp('p7_kelp', 240, 0)); if (n % 2 === 0) w.later(1200, kelp('p7_kelp', 240, 0)); } });

  /* 12 ------------------------------------------------------------ BOILER BOMB (pressure from the hits it takes) */
  add({ id: 'boiler', name: 'Boiler Golem: Living Bomb', look: 'wild', kinds: ['p7_boiler', 'p7_tin'], seed: 37, bestMark: 'blow', bestDelay: 90,
    idea: 'Boiler: 800 HP, 40 dmg. A gauge on its bar fills with EVERY HIT IT TAKES (+16 %, card +50 %), not with HP. Full: it shudders 0.8 s, the captain steps back, then BOOM 220 to everything in 70 px: its own tin escorts die with it. The care: turn the enemy into your bomb.',
    cost: 'low: gauge strip, shudder, boom (shared)',
    heroWant: function (w) { var b = w.alive().filter(function (f) { return f.flags.vent; })[0]; if (b) return w.hero.base - 34; },
    wave: function (w, n) { w.hero.card = 0.4; w.spawn(reg('p7_boiler', { hp: 800, dmg: 40, every: 2400, bw: 30, icon: 'gear', word: 'BOILER', coins: 5, onSpawn: function (w2, f) { f.flags.p = 0; },
      onHit: function (w2, f, o) { if (f.flags.vent) return; f.flags.p = Math.min(1, f.flags.p + (o.src === 'card' ? 0.5 : 0.16)); if (f.flags.p >= 1) { f.flags.vent = w2.t; w2.say(f.x, f.y - f.top - 30, 'PRESSURE!', { col: '#FF8A2C', size: 44, life: 800 }); } },
      think: function (w2, f, dt) { if (!f.flags.vent) return; f.st = 'stun'; if (Math.floor(w2.t / 90) % 2) w2.fxAdd({ type: 'puff', x: f.x - 4 + (w2.rnd() - 0.5) * 20, y: f.y - f.top + 4, n: 3, r: 6, seed: w2.t | 0, life: 300, cols: ['#D8E0EA', '#9AA6B8'] });
        if (w2.t - f.flags.vent > 800) { w2.mark('blow'); var k = boomAt(w2, f.x - 4, GY - 24, 70, 220, 90, { skip: f }); w2.kill(f, { src: 'blast', coinMul: 2 }); w2.say(f.x, GY - 110, k ? 'BOOM x' + (k + 1) : 'BOOM', { col: '#FF8A2C', size: 64, life: 1000 }); } return true; },
      pose: function (w2, f, p) { if (f.flags.vent) { p.anim = 'stagger'; p.tick = 0; p.x += (Math.floor(w2.t / 40) & 1) ? 2 : -2; p.mode = (Math.floor(w2.t / 80) & 1) ? 'tint:#FF5A2C:0.4' : ''; return p; } return null; },
      barExtra: function (X, w2, f, x, y, bw) { X.fillStyle = COL.ink; X.fillRect(x - 1, y + 4, bw + 2, 4); X.fillStyle = '#2A1A10'; X.fillRect(x, y + 5, bw, 2); var pw = R(bw * f.flags.p); X.fillStyle = f.flags.p > 0.7 ? '#FF5A2C' : '#FFB03C'; X.fillRect(x, y + 5, pw, 2); } }));
      for (var i = 0; i < 3; i++) w.later(300 + i * 200, fod('p7_tin', { dy: [5, -3, 9][i] })); } });

  /* 13 ------------------------------------------------------------ LAMP ANGLER (darkness until he dies) */
  add({ id: 'angler', name: 'Lamp Angler: Lights Out', look: 'wild', kinds: ['m1_angler', 'p7_grunt', 'm1_brawler'], seed: 41, bestMark: 'lights', bestDelay: 260,
    idea: 'Angler: 300 HP at the back. While he lives the deck goes dark: foes are eyes in the black, only his lamp and the captain\'s pool are lit, and basics MISS 35 %. Cards go to the lamp; on his death the lanterns come back. The care: a debuff you remove by killing.',
    cost: 'medium: one dark image with two holes (port: one sprite with a hole)',
    tick: function (w, dt) { var a = w.alive().filter(function (f) { return f.flags.lamp; })[0]; w.dark = clamp(w.dark + (a ? 1 : -1) * dt / 600, 0, 1); w.missRate = a ? 0.35 : 0; },
    paint: function (X, w, layer) { if (layer !== 'veil' || w.dark <= 0) return; var c = w._veil || (w._veil = document.createElement('canvas')); c.width = W; c.height = P.H; var g = c.getContext('2d');
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#06040C'; g.fillRect(0, 0, W, P.H); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; E.disc(g, w.hero.x - 4, GY - 28, 40, 1);
      var a = w.alive().filter(function (f) { return f.flags.lamp; })[0]; if (a) E.disc(g, a.x - 18, a.y - a.top - 2, 26, 1);
      X.globalAlpha = 0.86 * w.dark; X.drawImage(c, 0, 0); X.globalAlpha = 1;
      if (w.dark > 0.5) w.alive().forEach(function (f) { if (f.flags.lamp || Math.abs(f.x - w.hero.x) < 40) return; var ex = R(f.x - 8), ey = R(f.y - f.top * 0.85); X.fillStyle = '#FFE060'; X.fillRect(ex, ey, 2, 1); X.fillRect(ex + 4, ey, 2, 1); }); },
    wave: function (w, n) { w.hero.card = 0.1; w.spawn(reg('m1_angler', { row: 'back', homeX: 350, hp: 300, dmg: 0, icon: 'lamp', prio: 5, word: 'LIGHTS OUT', onSpawn: function (w2, f) { f.flags.lamp = 1; },
      onDeath: function (w2, f) { w2.mark('lights'); w2.say(212, GY - 120, 'LIGHTS!', { col: '#FFF4A0', size: 64, life: 1100 }); },
      drawFront: function (X, w2, f, p) { var lx = p.x - 18, ly = f.y - f.top - 2 + R(Math.sin(w2.t / 200)); X.fillStyle = COL.ink; E.pline(X, p.x - 6, f.y - f.top + 6, lx, ly, 1); E.disc(X, lx, ly, 4, 1); X.fillStyle = '#FFF4A0'; E.disc(X, lx, ly, 3, 1); X.fillStyle = '#FFFFFF'; X.fillRect(lx - 1, ly - 1, 2, 2); } }));
      w.later(200, reg('m1_brawler', {})); for (var i = 0; i < 3; i++) w.later(400 + i * 250, fod('p7_grunt', { dy: [6, -3, 9][i] })); } });

  /* 14 ------------------------------------------------------------ WAR DRUMMER (buffs the others) */
  add({ id: 'drummer', name: 'War Drummer', look: 'wild', kinds: ['p7_drum', 'm1_brawler'], seed: 43, bestMark: 'slow', bestDelay: 300,
    idea: 'Drummer: 520 HP at the back; every beat a red note flies to each ally: FAST (x1.8 attack speed, red sparks at their feet). A live "HURT PER 10 s" meter shows the damage rate double. Kill him: SLOW, the rate halves. The care: kill the buffer first, see why.',
    cost: 'low: note sprite, haste multiplier, one meter',
    tick: function (w, dt) { var lg = heroTaken10(w); lg.push([w.t, w.taken]); while (lg.length && lg[0][0] < w.t - 10000) lg.shift(); },
    hud: function (D, w) { var lg = heroTaken10(w), v = lg.length ? w.taken - lg[0][1] : 0, span = lg.length ? Math.max(1, w.t - lg[0][0]) : 1; v = R(v * 10000 / Math.max(3000, span));
      D.fillStyle = COL.ink; D.fillRect(900, 650, 360, 56); D.fillStyle = '#2A0E14'; D.fillRect(904, 654, 352, 48); P.word(D, 'HURT / 10 s  ' + v, 1080, 678, 32, v > 200 ? '#FF5A4A' : '#FFB0A0'); },
    wave: function (w, n) { w.hero.card = 0; w.spawn(reg('p7_drum', { row: 'back', homeX: 366, hp: 520, dmg: 0, icon: 'drum', prio: 4, word: 'DRUMMER', wordCol: '#FF7A5A', onSpawn: function (w2, f) { f.flags.b = 0; },
      think: function (w2, f, dt) { if (!f.settled) return; f.flags.b += dt; if (f.flags.b > 900) { f.flags.b = 0; f.flags.beat = w2.t; w2.alive().forEach(function (o) { if (o === f) return; w2.fxAdd({ type: 'x', life: 260, draw: function (X, w3, a) { var q = a / 260, x = lerp(f.x - 10, o.x, q), y = lerp(f.y - 40, o.y - 30, q) - Math.sin(q * Math.PI) * 16; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 4, 4); X.fillRect(R(x) + 2, R(y) - 6, 1, 6); X.fillStyle = '#FF5A4A'; X.fillRect(R(x), R(y), 2, 2); } });
          if (!o.haste) w2.say(o.x, o.y - o.top - 22, 'FAST', { col: '#FF7A5A', size: 28, life: 500 }); o.haste = 1.8; }); } },
      onDeath: function (w2, f) { w2.mark('slow'); w2.alive().forEach(function (o) { o.haste = 1; w2.say(o.x, o.y - o.top - 22, 'SLOW', { col: '#9FE8FF', size: 30, life: 700 }); }); },
      pose: function (w2, f, p) { if (f.flags.beat && w2.t - f.flags.beat < 120) { p.anim = 'attack'; p.tick = 5; p.trail = '#FF5A4A'; return p; } return null; },
      drawFront: function (X, w2, f, p) { var x = p.x - 14, y = f.y - 22, hit = f.flags.beat && w2.t - f.flags.beat < 100; X.fillStyle = COL.ink; X.fillRect(x - 7, y - 6, 14, 13); X.fillStyle = '#A3202E'; X.fillRect(x - 6, y - 5, 12, 11); X.fillStyle = hit ? '#FFF4D8' : '#E8D8C0'; X.fillRect(x - 6, y - 5, 12, 2); X.fillStyle = '#C98A1C'; X.fillRect(x - 6, y, 12, 1); } }));
      for (var i = 0; i < 3; i++) w.later(i * 300, reg('m1_brawler', { dy: [0, 7, -3][i], hp: 260, drawBack: function (X, w2, f, p) { if (!f.haste || f.haste <= 1) return; for (var k = 0; k < 4; k++) { var ph = (w2.t * 0.06 + k * 9) % 24; X.fillStyle = ph < 12 ? '#FF5A4A' : '#A3202E'; X.fillRect(R(p.x - 14 + k * 6), R(f.y - ph), 1, 2); } } })); } });

  /* 15 ------------------------------------------------------------ PHASE WISP (timing) */
  add({ id: 'phase', name: 'Phase Wisp', look: 'wild', kinds: ['m1_bottle', 'm1_brawler'], seed: 47, bestMark: 'pass', bestDelay: 60,
    idea: 'Wisp: 600 HP, 30 dmg; every 1.4 s it turns to a ghost outline: blades PASS through. It can only hurt you when solid. Auto HOLDS the card (WAIT on the tile) until it is solid. The care: timing, a reason for MANUAL mode.',
    cost: 'low: an outline frame per pose (the engine has edge: mode), a phase strip',
    hud: function (D, w) { if (w.hero.held && w.t - w.hero.held < 200) P.word(D, 'WAIT', 463, 590, 30, '#9FE8FF'); },
    wave: function (w, n) { w.hero.card = 0.5; w.spawn(reg('m1_bottle', { hp: 600, dmg: 30, wind: 500, every: 1800, icon: 'ghost', prio: 3, word: 'GHOST', wordCol: '#9FE8FF',
      isGhost: function (w2, f) { return Math.floor((w2.t - f.born) / 1400) % 2 === 1; },
      think: function (w2, f) { var g = f.isGhost(w2, f); if (g && f.st === 'wind') { f.st = 'ready'; f.atkCd = 300; } return false; },
      onHit: function (w2, f, o) { if (f.isGhost(w2, f)) { w2.say(f.x, f.y - f.top - 22, 'PASS', { col: '#9FE8FF', size: 28, life: 420 }); w2.mark('pass'); return false; } },
      cardOk: function (w2, f) { return !f.isGhost(w2, f) && ((w2.t - f.born) % 1400) < 1000; },
      mode: function (w2, f) { return f.isGhost(w2, f) ? 'edge:#9FE8FF' : undefined; },
      pose: function (w2, f, p) { p.y = f.y - 4 - R(Math.sin(w2.t / 260) * 2); return null; },
      barExtra: function (X, w2, f, x, y, bw) { var ph = ((w2.t - f.born) % 1400) / 1400, g = f.isGhost(w2, f); X.fillStyle = COL.ink; X.fillRect(x - 1, y + 4, bw + 2, 3); X.fillStyle = g ? '#9FE8FF' : '#E8D8C0'; X.fillRect(x, y + 5, R(bw * (1 - ph)), 1); } }));
      w.later(400, reg('m1_brawler', { dy: 7 })); } });

  /* 16 ------------------------------------------------------------ BERSERKER (lower HP = more dangerous) */
  add({ id: 'berserk', name: 'Berserk Eel', look: 'wild', kinds: ['m1_eel', 'p7_grunt'], seed: 53, bestMark: 'rage2', bestDelay: 200,
    idea: 'Berserker: 760 HP. The lower his HP the faster and harder he hits (20 -> 60 dmg, 1 -> 3x speed); at 66 % and 33 % he roars RAGE and his sparks grow. A hurt berserker is the most dangerous thing on deck: finish what you start.',
    cost: 'low: two thresholds, a spark aura, one word',
    wave: function (w, n) { w.hero.card = 0; w.spawn(reg('m1_eel', { hp: 760, wind: 450, every: 1500, icon: 'rage', prio: 1, word: 'BERSERKER', onSpawn: function (w2, f) { f.flags.r = 0; },
      dmg: function (w2, f) { return R(20 + 40 * (1 - f.hp / f.max)); },
      think: function (w2, f) { var lost = 1 - f.hp / f.max; f.haste = 1 + 2 * lost; var st = lost > 0.66 ? 2 : lost > 0.33 ? 1 : 0; if (st > f.flags.r) { f.flags.r = st; w2.say(f.x, f.y - f.top - 26, 'RAGE', { col: '#FF2E63', size: 40 + st * 10, life: 800 }); w2.shake(2, 160); w2.mark('rage' + st); } return false; },
      barCol: null, barExtra: function (X, w2, f, x, y, bw) { if (f.flags.r) { X.fillStyle = '#FF2E63'; for (var i = 0; i < f.flags.r; i++) X.fillRect(x + bw + 3 + i * 4, y - 1, 2, 5); } },
      drawBack: function (X, w2, f, p) { var n = f.flags.r * 5; for (var k = 0; k < n; k++) { var ph = (w2.t * 0.08 + k * 7) % 30; X.fillStyle = (k + Math.floor(w2.t / 60)) & 1 ? '#FF2E63' : '#FFB03C'; X.fillRect(R(p.x - 16 + (k * 13) % 26), R(f.y - ph * 1.2), 1, 2); } } }));
      w.later(300, fod('p7_grunt', { dy: 7 })); } });

  /* 17 ------------------------------------------------------------ ROUT (kill the leader, the crew flees) */
  add({ id: 'rout', name: 'Captain\'s Rout', look: 'wild', kinds: ['p7_captain', 'p7_kelp_s'], seed: 59, bestMark: 'rout', bestDelay: 260,
    idea: 'Pack leader: the Drowned Captain (ELITE, 700 HP, no guard) with 5 drowned deckhands (80 HP). Kill the leader: ROUT! every deckhand drops his weapon, runs and jumps overboard, each still paying a coin. The care: cut the head, skip the grind.',
    cost: 'low: flee + jump-overboard (the death we already have)',
    wave: function (w, n) { w.hero.card = 0.2; w.spawn(eli('p7_captain', { hp: 700, guard: 0, dmg: 50, icon: 'flag', prio: 5, word: 'LEADER', wordCol: VIO.l, row: 'back', homeX: 300, coins: 6,
      onDeath: function (w2, f) { var crew = w2.alive(); if (!crew.length) return; w2.mark('rout'); w2.say(260, GY - 118, 'ROUT!  x' + crew.length, { col: '#FFD23C', size: 64, life: 1300, plate: VIO.m });
        crew.forEach(function (c, i) { c.free = true; c.dmg = 0; c.untarget = true; c.icon = null; c.flags.flee = w2.t + i * 120; c.think = function (w3, g, dt) { if (w3.t < g.flags.flee) { g.st = 'stun'; return true; } g.st = 'ready'; g.moving = 1; g.x += 150 * dt / 1000; if (g.x > 280 + (g.uid % 3) * 30 && !g.dead) { w3.kill(g, { death: 'over' }); } return true; };
          c.pose = function (w3, g, p) { if (w3.t < g.flags.flee) { p.anim = 'hit'; p.tick = 2; return p; } p.anim = 'dash'; p.tick = 0; p.flip = false; return p; }; }); } }));
      for (var i = 0; i < 5; i++) w.later(200 + i * 180, fod('p7_kelp_s', { hp: 80, dmg: 10, dy: [0, 6, -3, 9, 3][i], lanes: 3 })); } });

  /* 18 ------------------------------------------------------------ SECOND LIFE (finish the puddle or he stands up) */
  add({ id: 'secondlife', name: 'Drowned Captain: Finish Him', look: 'wild', kinds: ['p7_captain'], seed: 61, bestMark: 'finished', bestDelay: 160,
    idea: 'Riser: ELITE 600 HP. At 0 he melts into a puddle with a blue bar filling for 2.2 s; only a card can hit a puddle. Not hit in time: RISES at 50 %. Hit: FINISHED, double pay. Wave 1 the card is empty (he rises), wave 2 it is ready.',
    cost: 'medium: puddle sprite (3 sizes), refill bar; the rule is 10 lines',
    wave: function (w, n) { w.hero.card = 0.15; var odd = n % 2 === 1; w.spawn(eli('p7_captain', { hp: 600, guard: 0, dmg: 50, wind: 700, icon: 'skull', prio: 2, word: 'RISER', wordCol: VIO.l, coins: 6, onSpawn: function (w2, f) { f.flags.lives = 1; },
      onHit: function (w2, f, o) { if (f.flags.pud) { if (o.src !== 'card') { w2.say(f.x, f.y - 30, 'SPLASH', { col: '#9FE8FF', size: 26, life: 380 }); return false; } o.dmg = 9999; o.coinMul = 2; o.col = '#FFD23C'; w2.say(f.x, f.y - 70, 'FINISHED', { col: '#FFD23C', size: 64, life: 1300, plate: '#A3202E' }); w2.mark('finished'); w2.stop = Math.max(w2.stop, 160); return; }
        if (f.flags.lives > 0 && o.dmg >= f.hp) { f.flags.lives = 0; f.flags.pud = w2.t; f.hp = 1; f.untarget = false; f.noFig = true; f.st = 'stun'; f.stun = 0; w2.say(f.x, f.y - f.top - 20, 'NOT DEAD', { col: '#9FE8FF', size: 40, life: 900 }); w2.mark('puddle'); w2.hero.card = odd ? 0 : 0.6; return false; } },
      think: function (w2, f) { if (!f.flags.pud) return false; f.st = 'stun'; if (w2.t - f.flags.pud > 2200) { f.flags.pud = 0; f.noFig = false; f.hp = R(f.max * 0.5); f.st = 'ready'; f.atkCd = 600; w2.say(f.x, f.y - f.top - 30, 'RISES!', { col: '#FF5A4A', size: 56, life: 1000 }); w2.mark('rise'); w2.shake(3, 200); } return true; },
      drawBack: function (X, w2, f, p) { if (!f.flags.pud) return; var a = w2.t - f.flags.pud, s = Math.min(1, a / 300); X.fillStyle = COL.ink; P.ell(X, p.x - 4, f.y, R(20 * s) + 1, 3); X.fillStyle = '#1B4E8A'; P.ell(X, p.x - 4, f.y, R(20 * s), 2); X.fillStyle = '#2FA4C8'; P.ell(X, p.x - 6, f.y - 1, R(12 * s), 1);
        var hgt = R(30 * Math.max(0, (a - 300) / 1900)); if (hgt > 0) { X.fillStyle = '#1B4E8A'; X.fillRect(R(p.x - 10), f.y - hgt, 12, hgt); X.fillStyle = '#2FA4C8'; X.fillRect(R(p.x - 8), f.y - hgt, 4, hgt); X.fillStyle = '#9FE8FF'; X.fillRect(R(p.x - 9), f.y - hgt, 10, 1); } },
      barExtra: function (X, w2, f, x, y, bw) { if (!f.flags.pud) return; var q = clamp((w2.t - f.flags.pud) / 2200, 0, 1); X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, bw + 2, 6); X.fillStyle = '#0E2A3A'; X.fillRect(x, y, bw, 4); X.fillStyle = '#2FA4C8'; X.fillRect(x, y, R(bw * q), 4); X.fillStyle = '#9FE8FF'; X.fillRect(x, y, R(bw * q), 1); } }), {});
      if (!odd) w.later(400, fod('p7_grunt', { dy: 6 })); } });

  /* 19 ------------------------------------------------------------ MIMIC CHEST */
  function chest(w, x, mimic) { return { id: 'm1_hermit', tier: 'regular', hp: mimic ? 300 : 1, dmg: 0, free: true, x0: x, noFig: true, untarget: true, noBar: true, coins: mimic ? 0 : 0, icon: 'chest', top: 20, dy: 2,
    onSpawn: function (w2, f) { f.flags.chest = 1; f.flags.mimic = mimic; f.tx = x; f.flags.drop = w2.t; },
    think: function (w2, f, dt) { var h = w2.hero; if (!f.flags.open && Math.abs(h.x - (f.x - 26)) < 3 && h.moving === 0) { f.flags.open = w2.t;
        if (!mimic) { w2.coinsAt(f.x, f.y - 14, 10, { wait: 450 }); w2.say(f.x, f.y - 50, 'LOOT', { col: '#FFD23C', size: 40, life: 800 }); w2.at(700, function () { f.gone = true; }); }
        else { w2.say(f.x, f.y - 56, 'MIMIC!', { col: '#FF5A4A', size: 60, life: 1000, plate: '#7A1622' }); w2.mark('mimic'); w2.hitHero(45, f, { melee: true }); f.untarget = false; f.noBar = false; f.dmg = 30; f.every = 1400; f.wind = 400; f.st = 'ready'; f.atkCd = 900; f.settled = true; f.think = null; f.prio = 3; f.free = false; } }
      if (!f.flags.open) { f.x = f.tx; } return true; },
    onDeath: function (w2, f) { w2.coinsAt(f.x, f.y - 16, 24, { wait: 400, big: true }); w2.say(f.x, f.y - 60, 'x3 LOOT', { col: '#FFD23C', size: 56, life: 1200, plate: '#7A4A10' }); w2.mark('mimicdead'); },
    drawBack: function (X, w2, f, p) { var a = w2.t - f.flags.drop, y = f.y - (a < 260 ? R(40 * (1 - a / 260) * (1 - a / 260)) : 0), x = R(f.x - 14), live = f.flags.mimic && f.flags.open, hop = live && f.st === 'wind' ? -3 : live && (Math.floor(w2.t / 220) & 1) ? -1 : 0;
      var breathe = f.flags.mimic && !f.flags.open && (Math.floor(w2.t / 1200) & 1), lid = live ? (f.st === 'strike' ? 9 : 4 + (Math.floor(w2.t / 160) & 1) * 2) : (f.flags.open && !f.flags.mimic ? 8 : breathe ? 1 : 0);
      if (w2.t - f.hitT < 60) lid += 1; y += hop;
      X.fillStyle = COL.ink; X.fillRect(x - 1, y - 13, 22, 14); X.fillStyle = '#8A5A14'; X.fillRect(x, y - 12, 20, 12); X.fillStyle = '#C98A1C'; X.fillRect(x, y - 12, 20, 2); X.fillRect(x, y - 6, 20, 1); X.fillStyle = '#FFD23C'; X.fillRect(x + 9, y - 8, 3, 3);
      var ly = y - 13 - lid; X.fillStyle = COL.ink; X.fillRect(x - 1, ly - 7, 22, 8); X.fillStyle = '#8A5A14'; X.fillRect(x, ly - 6, 20, 6); X.fillStyle = '#C98A1C'; X.fillRect(x, ly - 6, 20, 1);
      if (lid > 1) { X.fillStyle = f.flags.mimic ? '#2A0E14' : '#FFD23C'; X.fillRect(x + 1, ly + 1, 18, y - 13 - ly - 1); if (f.flags.mimic) { X.fillStyle = '#FFF4D8'; for (var i = 0; i < 5; i++) { X.fillRect(x + 2 + i * 4, ly + 1, 2, 2); X.fillRect(x + 3 + i * 4, y - 15, 2, 2); } X.fillStyle = '#FF6FA8'; X.fillRect(x + 4, y - 14, 6, 2); } }
      if (f.flags.mimic && !f.flags.open && (Math.floor(w2.t / 600) % 4 === 0)) { X.fillStyle = '#FF6FA8'; X.fillRect(x + 19, y - 13, 2, 1); }
      if (live) { X.fillStyle = COL.ink; X.fillRect(x + 3, y, 2, 3); X.fillRect(x + 15, y, 2, 3); } } }; }
  add({ id: 'mimic', name: 'Mimic Chest', look: 'wild', kinds: ['p7_grunt'], seed: 67, bestMark: 'mimic', bestDelay: 120,
    idea: 'Mimic: after the pack, two chests drop. The captain walks to open them. One is loot; the other has a TELL (its lid breathes every 1.2 s, a pink tongue tip blinks) and bites for 45 when touched, then fights (300 HP, 30 dmg). Kill it: x3 loot (24). The care: read the tell.',
    cost: 'low: one chest drawn in 4 states; no new figure',
    heroWant: function (w) { var others = w.alive().filter(function (f) { return !f.flags.chest || (f.flags.mimic && f.flags.open); }); if (others.length) return; var c = w.alive().filter(function (f) { return f.flags.chest && !f.flags.open; }).sort(function (a, b) { return a.x - b.x; })[0]; if (c) return c.x - 26; },
    tick: function (w) { if (w.flags_mimic !== w.waveN && !w.alive().filter(function (f) { return !f.flags.chest; }).length && !w.pending) { w.flags_mimic = w.waveN; var m = w.waveN % 2 === 1; w.spawn(chest(w, 200, !m)); w.spawn(chest(w, 270, m)); } },
    wave: function (w, n) { w.hero.card = 0; for (var i = 0; i < 3; i++) w.later(i * 220, fod('p7_grunt', { dy: [0, 6, -3][i] })); } });

  /* 20 ------------------------------------------------------------ THE MIX: smart auto picks by role icon */
  add({ id: 'mix', name: 'The Mix: Who Dies First', look: 'safe', kinds: ['m1_hatch', 'm1_gunner', 'm1_bottle', 'p7_powder', 'p7_grunt'], seed: 71, bestMark: 'card', bestDelay: 150,
    idea: 'Combine: shield-bearer + archer + healer + bomber + 3 runners in one wave. The card tile shows WHO the next card goes to (the role icon): bomb > cross > bow > shield. Tapping an enemy overrides it (gold arrow). The care: the player learns the kinds by watching the order.',
    cost: 'low once the kinds exist: a priority table + the icon on the card tile',
    hud: function (D, w) { var t = w.cardTarget(); if (!t || !t.icon) return; var c = document.createElement('canvas'); c.width = 7; c.height = 7; P.icon(c.getContext('2d'), t.icon, 0, 0); D.imageSmoothingEnabled = false; D.fillStyle = COL.ink; D.fillRect(518, 618, 58, 58); D.fillStyle = '#131C40'; D.fillRect(521, 621, 52, 52); D.drawImage(c, 526, 626, 42, 42); P.word(D, 'NEXT', 547, 600, 24, '#C9D6F0'); },
    wave: function (w, n) { w.hero.card = 0.3; w.spawn(hatch({})); for (var i = 0; i < 3; i++) w.later(200 + i * 200, fod('p7_grunt', { dy: [6, -3, 9][i] }));
      w.later(300, gunner(380, { dy: 6 })); w.later(500, reg('m1_bottle', { row: 'back', homeX: 340, hp: 160, dmg: 0, icon: 'cross', prio: 4, word: 'HEALER', wordCol: '#B8F07C', onSpawn: function (w2, f) { f.flags.hc = 1800; },
        think: function (w2, f, dt) { if (!f.settled) return; f.flags.hc -= dt; if (f.flags.hc <= 0) { f.flags.hc = 2400; var t = null; w2.alive().forEach(function (o) { if (o !== f && o.hp < o.max && (!t || o.hp / o.max < t.hp / t.max)) t = o; }); if (t) { w2.fxAdd({ type: 'thread', x0: f.x - 10, y0: f.y - 30, x1: t.x - 4, y1: t.y - t.top * 0.6, life: 320, col: '#B8F07C' }); w2.at(160, function () { if (!f.dead) w2.healFoe(t, 60); }); } } },
        pose: function (w2, f, p) { p.y = f.y - 6; return null; } }));
      w.later(2600, bomber(w, 1)); } });

  window.P7I = L;
})();
