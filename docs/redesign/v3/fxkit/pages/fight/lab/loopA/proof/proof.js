/* LOOP A proof: does a deck of four acting at once stay readable, and does the line-up change the fight? Rules: ../core.js (the same file sim.js runs).
   Hooks for robots: PROOF.F (the fight), PROOF.advance(seconds), PROOF.setCrew([front, mid, rear]), PROOF.setIsland(i), PROOF.boss(), PROOF.pause(bool), PROOF.call().
   Query: ?seed=7 &island=0 &crew=quill,oro,hale &speed=1 &paused */
(function () {
  'use strict';
  var L = window.LOOPA, K = L.K, CREW = L.CREW, Q = {}; location.search.replace(/[?&]([^=&]+)=?([^&]*)/g, function (m, k, v) { Q[k] = decodeURIComponent(v); });
  var $ = function (id) { return document.getElementById(id); }, stage = $('stage'), cv = $('cv'), g = cv.getContext('2d'), fxLayer = $('fx');
  function fit() { var s = Math.min(innerWidth / 1280, innerHeight / 720); stage.style.transform = 'scale(' + s + ') translate(-50%,-50%)'; } fit(); addEventListener('resize', fit);
  var POS = [{ x: 138, y: 172 }, { x: 92, y: 177 }, { x: 46, y: 172 }], HERO = { x: 186, y: 177 }, EX = [248, 290, 332], EY = [177, 172, 177], BOSS = { x: 322, y: 180 };
  var SPR = [{ grunt: 'recruit', shield: 'taxsgt', dodger: 'fencer', brute: 'officer', swarm: 'cadet' }, { grunt: 'firebreath', shield: 'gladiator', dodger: 'ropedancer', brute: 'firebreath', swarm: 'juggler' }, { grunt: 'bruiser', shield: 'warder', dodger: 'smuggler', brute: 'mate', swarm: 'cadet' }];
  var SKILLCOL = { style: '#19C7B6', fruit: '#FF8A2A', weapon: '#FFD23C' };
  var F, P, vt = 0, acc = 0, speed = +(Q.speed || 1), paused = 'paused' in Q, quiet = false, sel = null, V, fxs = [], hist = [], shake = 0, bg = null, lastAdvice = null, started = false;
  var weapon = { name: 'SUNFANG', serial: 312, made: 48210 };
  function plate() { $('wpn').innerHTML = weapon.name + ' <span style="color:#FFC53C">#' + weapon.serial.toLocaleString('en-US') + '</span> <span style="color:#8FA3D8">of ' + weapon.made.toLocaleString('en-US') + '</span>'; }
  var crew0 = (Q.crew || 'quill,oro,hale').split(',');

  function newFight(isl, crew) {
    F = new L.Fight({ seed: +(Q.seed || 7), island: isl, crew: crew, atkLv: isl * 8, lifeLv: isl * 8, auto: F ? F.auto : true, pushBoss: 'noboss' in Q ? false : 'ready', stay: true });
    V = { hero: { anim: 'idle', t0: 0, s: 0 }, mates: {}, foes: {} }; fxs = []; hist = []; vt = 0; acc = 0; bg = null; fxLayer.innerHTML = ''; $('loss').style.display = 'none'; buildCards(); window.PROOF.F = F;
  }
  function mateV(id) { return V.mates[id] || (V.mates[id] = { anim: 'idle', t0: 0, s: 0, h: P.crewmate(id) }); }
  function slotOf(id) { for (var i = 0; i < F.mates.length; i++) if (F.mates[i].id === id) return i; return -1; }
  function foePos(uid) { var v = V.foes[uid]; return v ? { x: v.x, y: v.y } : { x: 300, y: 188 }; }

  /* ---------- floating words (DOM, so the pixel font is crisp) ---------- */
  function word(x, y, text, col, size) { if (quiet) return; var d = document.createElement('div'); d.className = 't'; d.textContent = text; d.style.cssText = 'left:' + (x * 3) + 'px;top:' + (y * 3) + 'px;color:' + col + ';font-size:' + (size || 24) + 'px'; fxLayer.appendChild(d); setTimeout(function () { d.remove(); }, 820); }
  function tag(x, y, text, col) { if (quiet) return; var d = document.createElement('div'); d.className = 'tag'; d.textContent = text; d.style.cssText = 'left:' + (x * 3) + 'px;top:' + (y * 3) + 'px;background:' + col; fxLayer.appendChild(d); setTimeout(function () { d.remove(); }, 1000); }
  function toast(text, col) { if (quiet) return; var d = document.createElement('div'); d.textContent = text; if (col) d.style.background = col; $('toast').appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
  function big(text, col) { if (quiet) return; var b = $('big'); b.textContent = text; b.style.color = col || '#FFC53C'; b.className = ''; void b.offsetWidth; b.className = 'go'; }
  function flash(a) { if (quiet) return; var f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; void f.offsetWidth; f.style.transition = 'opacity .35s'; f.style.opacity = 0; }
  function fx(o) { o.t0 = vt; fxs.push(o); }

  /* ---------- what each event of the rules looks like ---------- */
  function on(e) {
    var v, p, m, s, c;
    switch (e.type) {
      case 'island': if (F && F.isl) { F.atkLv = F.lifeLv = e.index * 8; } $('isl').textContent = 'ISLAND ' + (e.index + 1) + ' · ' + e.name; [0, 1, 2].forEach(function (i) { $('isl' + i).className = 'btn' + (i === e.index % 3 ? ' on' : ''); }); bg = null; break;
      case 'wave': var kd = L.KIND[e.kind]; pips(e.n); $('prob').innerHTML = 'WAVE ' + e.n + ': <span style="color:#FFC53C">' + e.label + '</span> <span style="color:#8FA3D8;font-size:20px">' + e.tip + '</span>';
        if (e.answer) { c = CREW[e.answer]; $('ans').innerHTML = e.has ? '<span style="color:' + c.col + '">' + c.name.toUpperCase() + ' (' + c.job + ') IS THE ANSWER: ON DECK</span>' : '<span style="color:#FF8A7A">NO ' + c.job + ' ON DECK: ' + c.name.toUpperCase() + ' WOULD ANSWER THIS</span>'; } else $('ans').innerHTML = '<span style="color:#8FA3D8">any crew works</span>'; break;
      case 'enter': break;
      case 'blow': V.hero = { anim: 'attack', t0: vt, s: 4 }; fx({ k: 'slash', x: HERO.x + 34, y: HERO.y - 30, col: '#BFF5EE', dur: 0.18, r: 14 }); break;
      case 'skill': V.hero = { anim: 'cast', t0: vt, s: 3 }; tag(HERO.x, HERO.y - 64, e.name, SKILLCOL[e.id]); fx({ k: e.id === 'fruit' ? 'burst' : 'slash', x: e.id === 'fruit' ? 300 : HERO.x + 44, y: HERO.y - 30, col: SKILLCOL[e.id], dur: 0.32, r: e.id === 'fruit' ? 60 : 26 }); break;
      case 'move': m = mateV(e.id); s = slotOf(e.id); p = POS[s] || POS[0]; c = CREW[e.id]; m.anim = (e.id === 'quill' || e.id === 'brakka' || e.id === 'pim') ? 'attack' : 'cast'; m.t0 = vt; m.s = 4;
        tag(p.x, p.y - 62, e.finish ? 'FINISHED!' : c.move, c.col); var cd = $('card' + s); if (cd && !quiet) { cd.classList.remove('fire'); void cd.offsetWidth; cd.classList.add('fire'); }
        var tgt = F.inRange()[0], tp = tgt ? foePos(tgt.uid) : { x: 300, y: 188 };
        if (e.id === 'quill') fx({ k: 'cross', x: tp.x - 4, y: tp.y - 28, col: c.col, dur: 0.28, r: e.finish ? 22 : 13 });
        else if (e.id === 'oro') { fx({ k: 'ball', x: p.x + 16, y: p.y - 30, x2: 300, y2: 168, col: c.col, dur: 0.22 }); fx({ k: 'burst', x: 300, y: 172, col: c.col, dur: 0.4, r: 64, delay: 0.2 }); shake = Math.max(shake, 3); }
        else if (e.id === 'hale') { fx({ k: 'plus', x: HERO.x, y: HERO.y - 30, col: c.col, dur: 0.8 }); if (e.heal) word(HERO.x, HERO.y - 70, '+' + e.heal, c.col, 26); if (e.raised) { var rp = POS[slotOf(e.raised)]; fx({ k: 'plus', x: rp.x, y: rp.y - 20, col: c.col, dur: 0.8 }); word(rp.x, rp.y - 50, 'UP!', c.col, 24); } }
        else if (e.id === 'tide') fx({ k: 'ringup', x: 120, y: 190, col: c.col, dur: 0.5, r: 96 });
        else if (e.id === 'brakka') { fx({ k: 'cross', x: tp.x - 4, y: tp.y - 24, col: c.col, dur: 0.25, r: 12 }); F.mates.forEach(function (x, i) { if (x.id !== 'brakka') fx({ k: 'arrows', x: POS[i].x, y: POS[i].y - 56, col: c.col, dur: 0.7 }); }); fx({ k: 'arrows', x: HERO.x, y: HERO.y - 58, col: c.col, dur: 0.7 }); }
        else if (e.id === 'sorrel') { fx({ k: 'ball', x: p.x + 14, y: p.y - 34, x2: 300, y2: 170, col: c.col, dur: 0.25 }); fx({ k: 'burst', x: 300, y: 178, col: c.col, dur: 0.35, r: 54, delay: 0.25 }); }
        else if (e.id === 'wren') fx({ k: 'ringin', x: tp.x, y: tp.y - 28, col: c.col, dur: 0.4, r: 26 });
        else if (e.id === 'pim') fx({ k: 'dive', x: tp.x - 110, y: 20, x2: tp.x, y2: tp.y - 34, col: c.col, dur: 0.22 });
        break;
      case 'hit': v = V.foes[e.uid]; if (!v) break; if (!v.dead && v.anim !== 'attack') { v.anim = 'hit'; v.t0 = vt; v.s = 0; }
        if (e.note === 'burn') break;                                                                /* fire ticks are shown as flames, not as numbers: fewer words on deck */
        c = e.src === 'hero' ? '#FFFFFF' : (CREW[e.src] ? CREW[e.src].col : '#fff'); var jx = (e.uid * 7 + Math.round(vt * 10) * 3) % 17 - 8;
        if (e.note === 'clang') word(v.x + jx, v.y - 44, e.amount + ' CLANG', '#9AA6C8', 19); else word(v.x + jx, v.y - (e.src === 'hero' ? 48 : 58), String(e.amount), c, e.big ? 32 : e.src === 'hero' ? 22 : 20); break;
      case 'dodge': v = V.foes[e.uid]; if (v) { word(v.x, v.y - 50, 'DODGE', '#9AA6C8', 19); v.dodge = vt; } break;
      case 'crack': v = V.foes[e.uid]; if (v) word(v.x, v.y - 74, 'CRACKED!', CREW.oro.col, 26); break;
      case 'spot': v = V.foes[e.uid]; if (v) word(v.x, v.y - 74, 'SPOTTED!', CREW.pim.col, 26); break;
      case 'bounty': v = V.foes[e.uid]; if (v) word(v.x, v.y - 74, 'BOUNTY x2', CREW.wren.col, 26); break;
      case 'kill': v = V.foes[e.uid]; if (v) { v.dead = vt; v.anim = 'defeated'; v.t0 = vt; v.s = 0; word(v.x, v.y - 30, '+' + e.beli.toLocaleString('en-US'), '#FFC53C', e.rich || e.bounty ? 34 : 24); } break;
      case 'fled': v = V.foes[e.uid]; if (v) { v.fled = vt; word(v.x, v.y - 60, 'HE GOT AWAY!', '#FF8A7A', 28); } break;
      case 'foeblow': v = V.foes[e.uid]; if (v) { v.anim = 'attack'; v.t0 = vt; v.s = 4; } break;
      case 'tell': break;
      case 'hurt': V.hero = { anim: 'hit', t0: vt, s: 0 }; word(HERO.x + 6, HERO.y - 62, '-' + e.amount, '#FF6A5A', e.heavy ? 34 : 22); if (e.heavy) { shake = Math.max(shake, 5); } break;
      case 'guard': m = mateV(e.id); if (m.anim === 'idle' || vt - m.t0 > 0.6) { m.anim = 'hit'; m.t0 = vt; m.s = 0; } p = POS[slotOf(e.id)]; if (p) word(p.x + 10, p.y - 50, 'TOOK IT', CREW[e.id].col, 18); break;
      case 'shell': fx({ k: 'ringup', x: 120, y: 190, col: CREW.tide.col, dur: 0.3, r: 100 }); word(HERO.x, HERO.y - 78, e.heavy ? 'BOUNCED!' : 'SHELL', CREW.tide.col, e.heavy ? 30 : 18); break;
      case 'down': m = mateV(e.id); m.anim = 'defeated'; m.t0 = vt; m.s = 0; p = POS[slotOf(e.id)]; if (p) word(p.x, p.y - 60, 'KNOCKED DOWN', '#FF8A7A', 22); break;
      case 'up': m = mateV(e.id); m.anim = 'idle'; break;
      case 'callready': break;
      case 'call': big('ALL HANDS!', e.tapped ? '#FFC53C' : '#C9D4F5'); flash(0.5); shake = 7; V.hero = { anim: 'cast', t0: vt, s: 2 }; fx({ k: 'burst', x: 300, y: 170, col: '#FFFFFF', dur: 0.45, r: 80 }); if (e.tapped) word(HERO.x, HERO.y - 86, 'YOUR CALL +30%', '#FFC53C', 26); break;
      case 'rare': if (e.what === 'weapon') { var w = e.weapon; weapon = w; toast('NUMBERED WEAPON! ' + w.name + ' #' + w.serial.toLocaleString('en-US') + ' of ' + w.made.toLocaleString('en-US') + ' in the world' + (w.mark ? ' · ' + w.mark : ''), '#B9F5FF'); plate(); } else toast(e.text); break;
      case 'bond': toast(CREW[e.id].name.toUpperCase() + ' BOND ' + e.level + ': +5% TO ' + CREW[e.id].move, CREW[e.id].col); break;
      case 'ready': $('bossBtn').textContent = e.win ? 'BOSS: READY' : 'FIGHT BOSS (' + e.pct + '% READY)'; break;
      case 'boss': pips(6); $('prob').innerHTML = '<span style="color:#FF8A7A">ISLAND BOSS</span> <span style="color:#8FA3D8;font-size:20px">his BROADSIDE knocks down FRONT and MID</span>'; $('ans').innerHTML = '<span style="color:#FFC53C">SAVE "ALL HANDS!" TO BREAK THE BROADSIDE</span>'; big('BOSS!', '#FF8A7A'); break;
      case 'nukewind': big('BROADSIDE!', '#FF6A5A'); break;
      case 'nuke': flash(0.8); shake = 10; break;
      case 'break': big('BROKEN!', '#19C7B6'); flash(0.4); toast('THE BOSS IS STUNNED 4 s: +50% DAMAGE', '#19C7B6'); break;
      case 'bosswin': F.pushBoss = false; big('BOSS DOWN', '#FFC53C'); toast('+' + Math.round(e.beli).toLocaleString('en-US') + ' BELI · BOSS CHEST' + (e.legend ? ' · LEGENDARY!' : '') + ' · ' + e.secs + ' s'); break;
      case 'bossloss': lossCard(e); break;
      case 'washed': big('WASHED BACK', '#FF8A7A'); toast('TWO WAVES BACK. NOTHING LOST.', '#FF8A7A'); break;
    }
  }
  function pips(n) { var h = ''; for (var i = 1; i <= 6; i++) h += '<span style="display:inline-block;width:' + (i === 6 ? 22 : 34) + 'px;height:12px;margin:0 2px;border:2px solid #05070F;background:' + (i === 6 ? (n === 6 ? '#FF6A5A' : '#7A2A30') : i < n ? '#19C7B6' : i === n ? '#FFC53C' : '#1B2750') + '"></span>'; $('pips').innerHTML = h; }
  function lossCard(e) {
    if (quiet) return; var o = { seed: 1000 + F.isl.index, island: F.isl.index, crew: F.mates.map(function (m) { return m.id; }), atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond }, a = L.advise(o); lastAdvice = a;
    $('lossH').textContent = e.why === 'escaped' ? 'THE BOSS GOT AWAY' : 'WASHED OFF THE DECK'; $('lossP').innerHTML = 'He had ' + Math.round(e.bossLeft * 100) + '% life left. You keep everything and drop two waves.<br>The ship replayed this fight with one change:';
    $('lossDo').textContent = a.kind === 'crew' ? a.text + '  >' : a.text; $('loss').style.display = 'block'; setTimeout(function () { $('loss').style.display = 'none'; }, 9000);
  }

  /* ---------- the crew bar ---------- */
  function did(id) { var s = F.stats, d = s.dmg[id] || 0, tot = 0, k; for (k in s.dmg) tot += s.dmg[k]; var share = tot ? Math.round(100 * d / tot) + '% dmg' : '';
    return id === 'quill' ? 'finished ' + s.executed + ' · ' + share : id === 'oro' ? 'cracked ' + s.cracked + ' · ' + share : id === 'hale' ? 'healed ' + s.heal.toLocaleString('en-US') : id === 'tide' ? 'blocked ' + s.blocked + ' · ' + share : id === 'wren' ? 'bounties paid ' + s.bounty : id === 'pim' ? 'spotted ' + s.spotted + ' · ' + share : share; }
  function bust(id, k) { var c = P.canvas(id === 'hero' ? P.avatar() : P.crewmate(id), { size: 'bust', k: k || 2 }); return c; }
  function buildCards() {
    var box = $('cards'), X = [416, 214, 12]; box.innerHTML = '';
    F.mates.forEach(function (m, s) { var c = CREW[m.id], d = document.createElement('div'); d.className = 'card' + (sel && sel.slot === s ? ' sel' : ''); d.id = 'card' + s; d.style.left = X[s] + 'px';
      d.innerHTML = '<div class="slot">' + L.SLOT[s].name + (s === 0 ? ' · fast, takes hits' : s === 2 ? ' · never hit' : ' · safe from blows') + '</div><div class="bust"></div><div class="nm" style="color:' + c.col + '">' + c.name.toUpperCase() + '</div><div class="job" style="background:' + c.col + '">' + c.job + '</div><div class="did" id="did' + s + '"></div><div class="bar"><i id="bar' + s + '" style="background:' + c.col + '"></i></div><div class="mv">' + c.move + '</div>';
      d.querySelector('.bust').appendChild(bust(m.id)); d.onclick = function () { clickSlot(s); }; d.onmouseenter = function () { tip(m.id); }; box.appendChild(d); });
    var h = document.createElement('div'); h.className = 'card'; h.style.cssText = 'left:618px;width:170px;cursor:default'; h.innerHTML = '<div class="slot">YOUR BUILD</div><div class="bust"></div><div class="nm" style="left:74px;font-size:22px;top:22px">YOU</div>' + K.skills.map(function (sk, i) { return '<div style="position:absolute;left:' + (74 + i * 30) + 'px;top:48px;width:24px;height:24px;background:#05070F"><i id="sk' + i + '" style="position:absolute;left:2px;right:2px;bottom:2px;height:0;background:' + SKILLCOL[sk.id] + '"></i></div>'; }).join('') + '<div class="did" style="left:8px;top:86px;font-size:15px">3 skills fire alone</div>'; h.querySelector('.bust').appendChild(bust('hero')); box.appendChild(h);
    var bx = 800; L.CREW_IDS.forEach(function (id) { if (slotOf(id) >= 0) return; var c = CREW[id], d = document.createElement('div'); d.className = 'bench' + (sel && sel.id === id ? ' sel' : ''); d.style.left = bx + 'px'; bx += 59; d.appendChild(bust(id, 2)); d.insertAdjacentHTML('beforeend', '<span style="color:' + c.col + '">' + c.name.toUpperCase() + '</span><br>' + c.job); d.onclick = function () { sel = { id: id }; tip(id); buildCards(); }; d.onmouseenter = function () { tip(id); }; box.appendChild(d); });
  }
  function tip(id) { var c = CREW[id]; $('tip').innerHTML = '<span style="color:' + c.col + '">' + c.name.toUpperCase() + ' · ' + c.job + ' · ' + c.move + ':</span> ' + c.does + ' <span style="color:#8FA3D8">(real crew: ' + c.role + ')</span>'; }
  function clickSlot(s) { var ids = F.mates.map(function (m) { return m.id; });
    if (sel && sel.id) { ids[s] = sel.id; sel = null; setCrew(ids); } else if (sel && sel.slot !== undefined) { if (sel.slot !== s) { var t = ids[s]; ids[s] = ids[sel.slot]; ids[sel.slot] = t; } sel = null; setCrew(ids); } else { sel = { slot: s }; tip(ids[s]); buildCards(); } }
  function setCrew(ids) { F.setCrew(ids); F.ready = null; buildCards(); F.drain().forEach(on); }

  /* ---------- drawing ---------- */
  function px(x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function ring(cx, cy, r, col, w) { g.fillStyle = col; var n = Math.max(12, Math.round(r * 5)), i; for (i = 0; i < n; i++) { var a = i / n * 6.2832; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.6), w || 1, w || 1); } }
  function lineP(x1, y1, x2, y2, col, w) { var n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))), i; g.fillStyle = col; for (i = 0; i <= n; i++) g.fillRect(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), w || 1, w || 1); }
  function backdrop() {
    bg = document.createElement('canvas'); bg.width = 428; bg.height = 240; var b = bg.getContext('2d'), i = F.isl.index % 3, sky = [['#6FB6E8', '#BFE3F5'], ['#F2A55C', '#F9DDA0'], ['#4A5578', '#9AA6C8']][i], sea = ['#2D6FA8', '#B5653C', '#2A3558'][i], y, x;
    for (y = 0; y < 132; y++) { b.fillStyle = y < 70 ? sky[0] : sky[1]; if (y >= 60 && y < 80 && (y % 2)) b.fillStyle = sky[y < 70 ? 1 : 0]; b.fillRect(0, y, 428, 1); }
    b.fillStyle = 'rgba(255,255,255,.55)'; [[40, 44, 46], [150, 60, 30], [250, 40, 60], [360, 66, 40]].forEach(function (c) { b.fillRect(c[0], c[1], c[2], 5); b.fillRect(c[0] + 8, c[1] - 4, c[2] - 18, 4); });
    b.fillStyle = 'rgba(20,30,60,.35)'; for (x = 0; x < 428; x += 4) { var hh = 10 + Math.round(8 * Math.sin(x * 0.05 + i) + 6 * Math.sin(x * 0.13 + i * 2)); b.fillRect(x, 118 - hh, 4, hh + 2); }
    b.fillStyle = sea; b.fillRect(0, 118, 428, 40); b.fillStyle = 'rgba(255,255,255,.18)'; for (y = 122; y < 150; y += 6) for (x = (y * 7) % 23; x < 428; x += 37) b.fillRect(x, y, 12, 1);
    b.fillStyle = '#3B2616'; b.fillRect(0, 148, 428, 4); b.fillStyle = '#5A3A22'; for (x = 10; x < 428; x += 38) b.fillRect(x, 134, 4, 16); b.fillStyle = '#C9A46A'; b.fillRect(0, 138, 428, 1);                 /* rail */
    for (y = 152; y < 240; y += 11) { b.fillStyle = (y / 11 | 0) % 2 ? '#8A5B34' : '#7E522E'; b.fillRect(0, y, 428, 11); b.fillStyle = '#5A3A22'; b.fillRect(0, y + 10, 428, 1); for (x = (y * 13) % 60; x < 428; x += 71) b.fillRect(x, y, 1, 10); }
    b.fillStyle = '#4A2F1A'; b.fillRect(22, 0, 7, 150); b.fillStyle = '#3B2616'; b.fillRect(8, 30, 36, 3);                                                                 /* mast */
    b.fillStyle = 'rgba(5,7,15,.25)'; b.fillRect(0, 190, 428, 50);
  }
  function figure(h, v, x, y, flip, extra) {
    var len = P.len(h, v.anim), tick = Math.floor((vt - v.t0) * 10) + (v.s || 0), anim = v.anim;
    if (anim === 'defeated') tick = Math.min(tick, len - 1); else if (anim !== 'idle' && tick >= len) { v.anim = anim = 'idle'; }
    if (anim === 'idle') tick = Math.floor(vt * 10 + (extra || 0)) % P.len(h, 'idle');
    g.fillStyle = 'rgba(5,7,15,.3)'; g.fillRect(Math.round(x) - 12, Math.round(y) - 1, 24, 3);
    P.draw(g, h, Math.round(x), Math.round(y), { anim: anim, tick: tick, flip: flip });
  }
  function drawMate(m, s) {
    var p = POS[s], v = mateV(m.id), c = CREW[m.id], per = c.period * L.SLOT[s].speed, w = 30, f = Math.min(1, m.t / per);
    if (m.down > 0 && v.anim !== 'defeated') { v.anim = 'defeated'; v.t0 = vt; v.s = 0; } if (m.down <= 0 && v.anim === 'defeated') v.anim = 'idle';
    figure(v.h, v, p.x, p.y, false, s * 3);
    px(p.x - w / 2 - 1, p.y + 4, w + 2, 5, '#05070F'); px(p.x - w / 2, p.y + 5, Math.round(w * f), 3, m.down > 0 ? '#555' : c.col); if (f >= 1 && m.down <= 0 && Math.floor(vt * 6) % 2) px(p.x - w / 2, p.y + 5, w, 3, '#fff');
    if (m.down > 0) { var st = Math.floor(vt * 5) % 3; px(p.x - 8 + st * 6, p.y - 30 - st, 3, 3, '#FFD23C'); }
  }
  function drawFoe(e, idx) {
    var v = V.foes[e.uid]; if (!v) { v = V.foes[e.uid] = { anim: 'idle', t0: 0, s: 0, x: 460, y: EY[idx % 3], h: e.kind === 'boss' ? P.boss('brasswick') : P.enemy((SPR[F.isl.index % 3] || SPR[0])[e.kind]), kind: e.kind }; }
    var boss = e.kind === 'boss', tx = boss ? BOSS.x : EX[idx] + (e.enter > 0 ? e.enter / K.enter * 90 : 0), ty = boss ? BOSS.y : EY[idx]; v.x += (tx - v.x) * 0.25; if (Math.abs(tx - v.x) < 0.6) v.x = tx; v.y = ty; v.ref = e; v.idx = idx;
    if (e.wind > 0 || e.nuke > 0) { v.anim = 'attack'; v.t0 = vt - (Math.floor(vt * 8) % 2) * 0.1; v.s = 1; }
    var dx = (v.dodge && vt - v.dodge < 0.25) ? 8 : 0;
    figure(v.h, v, v.x + dx, v.y, true, e.uid * 2);
    if (boss) return;
    var top = v.y - 66, w = 26, f = Math.max(0, e.hp / e.max), ix = v.x - 13;
    px(v.x - w / 2 - 1, top, w + 2, 5, '#05070F'); px(v.x - w / 2, top + 1, Math.round(w * f), 3, e.rich ? '#FFD23C' : '#FF6A3C');
    if (e.kind === 'shield') { if (e.crack > 0) { px(ix, top - 9, 3, 7, CREW.oro.col); px(ix + 5, top - 8, 3, 7, CREW.oro.col); } else { px(ix, top - 10, 8, 8, '#05070F'); px(ix + 1, top - 9, 6, 6, '#C9D4F5'); px(ix + 3, top - 8, 2, 4, '#6E7DA8'); } ix += 11; }
    if (e.kind === 'dodger' && e.spot <= 0) { px(ix, top - 8, 2, 2, '#C9D4F5'); px(ix + 3, top - 6, 2, 2, '#C9D4F5'); px(ix + 6, top - 8, 2, 2, '#C9D4F5'); ix += 11; }
    if (e.spot > 0) { ring(ix + 4, top - 6, 5, CREW.pim.col, 1); px(ix + 3, top - 7, 3, 3, CREW.pim.col); ix += 12; }
    if (e.bounty || e.rich) { px(ix, top - 10, 8, 8, '#05070F'); px(ix + 1, top - 9, 6, 6, '#FFD23C'); px(ix + 3, top - 8, 2, 4, '#B8860B'); ix += 11; }
    if (e.burn > 0) { var fl = Math.floor(vt * 10) % 3; px(v.x - 8, v.y - 20 - fl, 3, 6 + fl, CREW.sorrel.col); px(v.x + 4, v.y - 34 - (2 - fl), 3, 7, '#FF8A2A'); px(v.x - 2, v.y - 46 - fl, 2, 5, CREW.sorrel.col); }
    if (e.stun > 0) { var st = Math.floor(vt * 6) % 3; px(v.x - 8 + st * 7, top - 4, 3, 3, '#FFD23C'); }
    if (e.wind > 0) { var on2 = Math.floor(vt * 10) % 2; px(v.x - 2, top - 24, 4, 10, on2 ? '#FF3B30' : '#FFD23C'); px(v.x - 2, top - 12, 4, 3, on2 ? '#FF3B30' : '#FFD23C'); px(HERO.x - 60, HERO.y + 8, v.x - HERO.x + 60, 2, on2 ? 'rgba(255,59,48,.8)' : 'rgba(255,59,48,.3)'); }
  }
  function drawFx() {
    for (var i = fxs.length - 1; i >= 0; i--) { var f = fxs[i], t = (vt - f.t0 - (f.delay || 0)) / f.dur; if (t < 0) continue; if (t >= 1) { fxs.splice(i, 1); continue; }
      if (f.k === 'slash') { var a0 = -1.2 + t * 1.6; for (var j = 0; j < 9; j++) { var a = a0 + j * 0.13; px(f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r, 3, 3, f.col); } }
      else if (f.k === 'cross') { var r = f.r * (0.5 + t * 0.5); lineP(f.x - r, f.y - r, f.x + r, f.y + r, f.col, 3); lineP(f.x + r, f.y - r, f.x - r, f.y + r, f.col, 3); }
      else if (f.k === 'ball') { var bx = f.x + (f.x2 - f.x) * t, by = f.y + (f.y2 - f.y) * t - Math.sin(t * 3.14) * 26; px(bx - 3, by - 3, 6, 6, '#05070F'); px(bx - 2, by - 2, 4, 4, f.col); }
      else if (f.k === 'burst') { ring(f.x, f.y, f.r * t, f.col, 3); ring(f.x, f.y, f.r * t * 0.6, f.col, 2); }
      else if (f.k === 'ringup') { ring(f.x, f.y - 40, f.r, f.col, 2); ring(f.x, f.y - 40, f.r - 4 * t, f.col, 1); }
      else if (f.k === 'ringin') { ring(f.x, f.y, f.r * (1 - t) + 6, f.col, 2); }
      else if (f.k === 'plus') { for (var q = 0; q < 3; q++) { var qx = f.x - 12 + q * 12, qy = f.y - t * 26 - q * 5; px(qx - 1, qy - 4, 3, 9, f.col); px(qx - 4, qy - 1, 9, 3, f.col); } }
      else if (f.k === 'arrows') { var ay = f.y - t * 10; px(f.x - 1, ay, 3, 8, f.col); px(f.x - 4, ay + 2, 9, 2, f.col); px(f.x - 2, ay - 2, 5, 2, f.col); }
      else if (f.k === 'dive') { var dxx = f.x + (f.x2 - f.x) * t, dyy = f.y + (f.y2 - f.y) * t; lineP(f.x + (f.x2 - f.x) * Math.max(0, t - 0.4), f.y + (f.y2 - f.y) * Math.max(0, t - 0.4), dxx, dyy, f.col, 2); px(dxx - 3, dyy - 3, 6, 6, f.col); }
    }
  }
  var bossHud = null;
  function drawBossHud() {
    var b = F.mode === 'boss' ? F.boss : null; if (!bossHud) { bossHud = document.createElement('div'); bossHud.style.cssText = 'position:absolute;left:392px;top:114px;width:496px;display:none'; bossHud.innerHTML = '<div style="height:20px;background:#05070F;position:relative"><i id="bhp" style="position:absolute;left:3px;top:3px;bottom:3px;background:#FF4A3C"></i><span id="bhpT" style="position:absolute;left:0;right:0;top:-3px;text-align:center;font-size:20px"></span></div><div style="height:16px;background:#05070F;position:relative;margin-top:3px"><i id="bnk" style="position:absolute;left:3px;top:3px;bottom:3px;background:#FFC53C"></i><span id="bnkT" style="position:absolute;left:0;right:0;top:-4px;text-align:center;font-size:17px;color:#fff;text-shadow:1px 1px 0 #05070F"></span></div>'; stage.appendChild(bossHud); }
    bossHud.style.display = b ? 'block' : 'none'; if (!b) return; var B = K.boss;
    $('bhp').style.width = Math.max(0, b.hp / b.max * 490) + 'px'; $('bhpT').textContent = 'ISLAND BOSS ' + Math.max(0, Math.round(b.hp)).toLocaleString('en-US') + (b.stun > 0 ? '  STUNNED' : '') + '  ·  gets away in ' + Math.max(0, Math.round(B.escape - b.age)) + ' s';
    if (b.nuke > 0) { $('bnk').style.background = '#FF3B30'; $('bnk').style.width = Math.max(0, b.nukeNeed / (b.max * B.nukeBreak) * 490) + 'px'; $('bnkT').textContent = 'BROADSIDE IN ' + b.nuke.toFixed(1) + ' s: EMPTY THIS BAR TO BREAK IT'; }
    else { $('bnk').style.background = '#FFC53C'; var every = b.age < B.nukeFirst ? B.nukeFirst : B.nukeEvery; $('bnk').style.width = Math.max(0, Math.min(1, 1 - b.nukeT / every) * 490) + 'px'; $('bnkT').textContent = 'BROADSIDE CHARGING'; }
  }
  function draw() {
    if (!bg) backdrop(); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); var sx = 0, sy = 0; if (shake > 0.3) { sx = Math.round((Math.random() - 0.5) * shake); sy = Math.round((Math.random() - 0.5) * shake * 0.6); shake *= 0.86; } else shake = 0;
    g.drawImage(bg, 0, 0); g.translate(sx, sy);
    if (F.hero.shell > 0) { ring(120, 150, 98, CREW.tide.col, 2); ring(120, 150, 94, 'rgba(95,212,232,.5)', 1); }
    var order = [2, 0, 1]; order.forEach(function (s) { if (s !== 1 && F.mates[s]) drawMate(F.mates[s], s); }); if (F.mates[1]) drawMate(F.mates[1], 1);
    /* enemies: the dying ones first, then the back lane, then the front */
    var uid; for (uid in V.foes) { var v = V.foes[uid]; if (v.dead || v.fled) { var age = vt - (v.dead || v.fled); if (age > 0.9 || age < 0) { delete V.foes[uid]; continue; } if (v.fled) v.x += 6; g.globalAlpha = Math.max(0, 1 - age / 0.9); figure(v.h, v, v.x, v.y, true, 0); g.globalAlpha = 1; } else if (!v.ref || F.enemies.indexOf(v.ref) < 0) delete V.foes[uid]; }
    F.enemies.forEach(function (e, i) { if (i === 1) drawFoe(e, i); }); F.enemies.forEach(function (e, i) { if (i !== 1) drawFoe(e, i); });
    figure(V.heroH, V.hero, HERO.x, HERO.y, false, 1);
    drawFx();
  }
  function hud() {
    var h = F.hero; $('life').style.width = Math.max(0, h.hp / h.max * 100) + '%'; $('life').style.background = h.hp < h.max * 0.35 ? '#FF4A3C' : '#19C7B6'; $('lifeTxt').textContent = Math.max(0, Math.round(h.hp)).toLocaleString('en-US') + ' / ' + h.max.toLocaleString('en-US');
    $('beli').textContent = Math.round(F.beli).toLocaleString('en-US');
    while (hist.length && hist[0][0] < F.t - 60) hist.shift(); if (!hist.length || F.t - hist[hist.length - 1][0] >= 1) hist.push([F.t, F.beli, F.kills]);
    var span = Math.max(8, F.t - hist[0][0]); $('bpm').textContent = Math.round((F.beli - hist[0][1]) / span * 60).toLocaleString('en-US'); $('kpm').textContent = Math.round((F.kills - hist[0][2]) / span * 60);
    F.mates.forEach(function (m, s) { var per = CREW[m.id].period * L.SLOT[s].speed, b = $('bar' + s), c = $('card' + s); if (!b) return; b.style.width = Math.min(1, m.t / per) * (194 - 20) + 'px'; c.classList.toggle('down', m.down > 0); $('did' + s).textContent = m.down > 0 ? 'KNOCKED DOWN ' + m.down.toFixed(0) + ' s' : did(m.id); });
    K.skills.forEach(function (sk, i) { var e = $('sk' + i); if (e) e.style.height = Math.max(0, Math.min(1, 1 - h.cd[i] / sk.cd)) * 20 + 'px'; });
    var cl = $('call'); cl.classList.toggle('ready', F.call >= 1); cl.querySelector('i').style.width = Math.min(1, F.call) * 146 + 'px'; cl.querySelector('small').textContent = F.call >= 1 ? (F.auto && F.mode !== 'boss' ? 'TAP: +30% (auto in ' + Math.max(0, K.callAutoDelay - F.callReady).toFixed(0) + ')' : 'TAP NOW: +30%') : 'filled by crew moves';
    $('autoBtn').textContent = F.auto ? 'AUTO IS ON' : 'AUTO IS OFF'; $('autoBtn').className = 'btn' + (F.auto ? ' on' : '');
    if (F.mode !== 'boss' && !F.ready) { F.ready = F.trial(); $('bossBtn').textContent = F.ready.win ? 'BOSS: READY, TAP TO GO' : 'FIGHT BOSS (' + F.ready.pct + '% READY)'; }
    drawBossHud();
  }
  function tickSim() { F.step(); var ev = F.drain(); vt = F.t; for (var i = 0; i < ev.length; i++) on(ev[i]); }
  var lastNow = 0;
  function frame(now) { requestAnimationFrame(frame); var dt = Math.min(0.1, (now - lastNow) / 1000 || 0); lastNow = now; if (!paused) { acc += dt * speed; while (acc >= K.dt) { acc -= K.dt; tickSim(); } vt = F.t + acc; } draw(); hud(); }

  /* ---------- controls ---------- */
  function setIsland(i) { var crew = F.mates.map(function (m) { return m.id; }), a = F.auto; newFight(i, crew); F.auto = a; F.drain().forEach(on); }
  function bossNow() { if (F.mode === 'boss') return; F.enemies = []; F.queue = []; for (var u in V.foes) delete V.foes[u]; F.heroReset(); F.mode = 'farm'; F.startBoss(); F.drain().forEach(on); }
  window.PROOF = { F: null, advance: function (secs) { var n = Math.round(secs * 10), i; for (i = 0; i < n; i++) { quiet = i < n - 14; tickSim(); } quiet = false; vt = F.t; draw(); hud(); return { t: F.t, kills: F.kills, beli: Math.round(F.beli), mode: F.mode, wave: F.wave }; },
    setCrew: function (ids) { setCrew(ids); }, setIsland: setIsland, boss: bossNow, pause: function (b) { paused = b; }, call: function () { F.wantCall = true; }, errors: [] };
  window.addEventListener('error', function (e) { window.PROOF.errors.push(String(e.message)); });
  window.PEOPLE.ready(function (PP) { P = PP; newFight(+(Q.island || 0), crew0); V.heroH = P.avatar();
    var w = document.createElement('canvas'); w.width = 320; w.height = 260; var wg = w.getContext('2d'), bh = P.boss('brasswick'); P.ANIMS.forEach(function (a) { for (var t = 0; t < P.len(bh, a); t++) P.draw(wg, bh, 160, 240, { anim: a, tick: t, flip: true }); });      /* warm the big boss up */
    F.drain().forEach(on);
    $('isl0').onclick = function () { setIsland(0); }; $('isl1').onclick = function () { setIsland(1); }; $('isl2').onclick = function () { setIsland(2); };
    $('bossBtn').onclick = bossNow; $('spd').onclick = function () { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; $('spd').textContent = 'SPEED x' + speed; };
    $('autoBtn').onclick = function () { F.auto = !F.auto; }; $('call').onclick = function () { if (F.call >= 1) F.wantCall = true; };
    $('lossDo').onclick = function () { if (lastAdvice && lastAdvice.crew) setCrew(lastAdvice.crew); $('loss').style.display = 'none'; };
    addEventListener('keydown', function (e) { if (e.code === 'Space') { if (F.call >= 1) F.wantCall = true; e.preventDefault(); } });
    tip(crew0[0]); plate(); window.PROOF.ready = true; requestAnimationFrame(frame);
  });
})();
