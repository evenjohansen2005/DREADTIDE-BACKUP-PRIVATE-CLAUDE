/* Brief 074: four frame pieces on the fight page, in the HUD half. Loaded after hud.js.
   1 MODES button + "CHOOSE A MODE" panel. 3 two crew plates over the captain block (the LOOT CHEST of round 1 is removed: owner, the loot is not planned yet).
   4 CUSTOMIZE pop-up (click the captain chip): palette swap of the preview and the chip only; the fight canvas is never touched.
   Reads window.SLICE (state(), on()) and window.HUD (target(), el). Writes nothing to slice.js / warden.js. Stage px (1280 x 720). */
(function () {
  'use strict';
  var SL = window.SLICE, H = window.HUD, IC = window.HUDICONS, root = document.getElementById('hud');
  if (!SL || !H || !root || !IC) return;
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function press(node, fn) { node.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); node.classList.add('press'); setTimeout(function () { node.classList.remove('press'); }, 110); fn(e); }); }
  function again(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  /* a pixel matrix (palette letters of hud-icons.js) with a 1 px ink rim, like the dock icons */
  function paint(m, grey) { var h = m.length, w = 0, X, Y; m.forEach(function (r) { w = Math.max(w, r.length); }); var c = cv(w + 2, h + 2), x = c.getContext('2d');
    function at(a, b) { if (b < 0 || b >= h || a < 0 || a >= w) return '.'; return m[b].charAt(a) || '.'; }
    for (Y = -1; Y <= h; Y++) for (X = -1; X <= w; X++) { var ch = at(X, Y);
      if (ch !== '.') { var col = IC.PAL[ch] || '#F0F'; if (grey) { var n = parseInt(col.slice(1), 16), l = Math.round((((n >> 16) & 255) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) * .55 + 38); col = 'rgb(' + Math.round(l * .86) + ',' + Math.round(l * .92) + ',' + Math.round(l * 1.12) + ')'; } x.fillStyle = col; x.fillRect(X + 1, Y + 1, 1, 1); }
      else if (at(X - 1, Y) !== '.' || at(X + 1, Y) !== '.' || at(X, Y - 1) !== '.' || at(X, Y + 1) !== '.') { x.fillStyle = IC.INK; x.fillRect(X + 1, Y + 1, 1, 1); } }
    return c; }
  function show(c, par, k, cls) { c.style.width = c.width * k + 'px'; c.style.height = c.height * k + 'px'; if (cls) c.className = cls; if (par) par.appendChild(c); return c; }
  var X = H.extra = { el: {} }, E = X.el;

  function rectOf(n) { var a = root.getBoundingClientRect(), r = n.getBoundingClientRect(), k = a.width / 1280 || 1; return { x: (r.left - a.left) / k, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k }; }
  /* ================================================================ 1. MODES */
  var CHEV = ['sssssss', '.sssss.', '..sss..', '...s...'];
  E.modes = mk('div', 'h-pl h-btn h-sh x-modes', root); E.modes.setAttribute('data-k', 'modes'); mk('span', '', E.modes, 'MODES'); show(paint(CHEV), E.modes, 2);
  E.dim = mk('div', 'x-dim', root); E.dim.setAttribute('data-k', 'modes-outside');
  E.mp = mk('div', 'h-pl x-mpanel', root); mk('div', 'x-title h-o2', E.mp, 'CHOOSE A MODE');
  E.mx = mk('div', 'x-x', E.mp, 'X'); E.mx.setAttribute('data-k', 'modes-x');
  var ICONS = {
    wave: ['......bbbbb.....', '....bbaaaabb....', '...baabbbbaab...', '..bab.....bbab..', '..bb..bbb..bab..', '.bb..baab...bb..', '.bb..bb......bb.', '.bbb........bbb.', '..bbbb...bbbbb..', 'bbbbbbbbbbbbbbbb', 'BBBBBBBBBBBBBBBB', '.aa...aa...aa...', 'BBBBBBBBBBBBBBBB', '..aa...aa...aa..', 'BBBBBBBBBBBBBBBB'],
    book: ['..NNNNNN.NNNNNN.', '.NccccccNccccccN', '.NcCCCccNccCCCcN', '.NccccccNccccccN', '.NcCCCCcNcCCCCcN', '.NccccccNccccccN', '.NcCCCccNccCCCcN', '.NccccccNccccccN', '.NcCCCCcNcCCCCcN', '.NccccccNccccccN', '.NcCCCccNccCCCcN', '.NccccccNccccccN', '.NNNNNNNNNNNNNNN', '..nnnnnnnnnnnnn.', '...rr...........', '...r............'],
    heads: ['......tttt......', '.....tttttt.....', '.....tkttkt.....', '.....tttttt.....', '.tttt.tTTt.tttt.', 'tttttt....tttttt', 'tkttkt....tkttkt', 'tttttt.dd.tttttt', '.tTTt.dddd.tTTt.', '..dd.dddddd..dd.', '.dddddddddddddd.', 'dddddddddddddddd', 'dddddddddddddddd'],
    skull: ['....ssssssss....', '..ssssssssssss..', '.ssssssssssssss.', '.ssssssssssssss.', 'ssskkkssssskkkss', 'ssskkkssssskkkss', 'ssskkkssssskkkss', '.sssssskksssssS.', '..sssssssssssS..', '...SsSsSsSsSS...', '...SkSkSkSkSS...', '....SSSSSSSS....']
  };
  var MODES = [
    { k: 'endless', name: 'ENDLESS', ic: 'wave', line: function () { return 'BEST WAVE ' + (SL.state().best || 0); }, lit: true },
    { k: 'story', name: 'STORY', ic: 'book', line: function () { return 'OPENS AT WAVE 10'; } },
    { k: 'horde', name: 'HORDE', ic: 'heads', line: function () { return 'SOON'; } },
    { k: 'bossrush', name: 'BOSS RUSH', ic: 'skull', line: function () { return 'SOON'; } }
  ];
  E.mcards = MODES.map(function (m, i) {
    var c = mk('div', 'x-mcard h-btn' + (m.lit ? ' lit' : ' locked'), E.mp); c.style.left = (16 + i * 136) + 'px'; c.setAttribute('data-k', 'mode-' + m.k);
    var ib = mk('div', 'x-mic', c); show(paint(ICONS[m.ic], !m.lit), ib, 3);
    if (m.lit) mk('div', 'x-playing', c, 'PLAYING'); else show(paint(IC.ICON.lock), c, 2, 'x-lock');
    var nm = mk('div', 'x-mname h-o2', c, m.name), ln = mk('div', 'x-mline', c, m.line()), t = 0;
    press(c, function () {
      if (m.lit) { closeModes(); return; }
      ln.textContent = 'LOCKED'; c.classList.add('no'); again(c, 'shake'); clearTimeout(t); t = setTimeout(function () { ln.textContent = m.line(); c.classList.remove('no', 'shake'); }, 1000);
    });
    return { el: c, line: ln, m: m };
  });
  function openModes() { E.mcards.forEach(function (o) { if (!o.el.classList.contains('no')) o.line.textContent = o.m.line(); }); closeStats(); root.classList.add('x-mopen'); again(E.mp, 'pop'); }
  function closeModes() { root.classList.remove('x-mopen'); }
  press(E.modes, function () { if (root.classList.contains('x-mopen')) closeModes(); else openModes(); });
  press(E.mx, closeModes); press(E.dim, closeModes);
  E.mp.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModes(); closeCustom(); } });

  /* ================================================================ 3. CREW PLATES */
  /* names read from slice.js (S.crew ids 'wren', 'sorrel') and PEOPLE's crew data (Wren, Sorrel): hard-coded here as the brief asks */
  /* jobs read from slice.js: wren = range GUN (KN.range), sorrel = range LOB and healer: true (+55 every 8000 ms, KN.heal / KN.healEvery) */
  /* brief 307-A: the two mates ON DECK (PLAYER.crew.deck via SLICE.state().crew): name, the crew page's own face (CREWDECK.face), job line; a healer keeps the HEAL 8s clock */
  var CREW = (function () { var s = SL.state(), l = (s && s.crew) || []; if (l.length < 2) return [{ id: 'wren', name: 'WREN', job: 'GUNNER' }, { id: 'sorrel', name: 'SORREL', heal: true }];
    return l.slice(0, 2).map(function (c) { return { id: c.id, name: c.name, job: c.healer ? null : c.job || 'GUNNER', heal: !!c.healer }; }); })(), HEAL_MS = 8000, HEAL = 55;
  /* two plates spanning the captain's HP bar (x 8-288): (280 - 6) / 2 = 137 px each */
  E.crew = CREW.map(function (m, i) { var p = mk('div', 'h-pl x-crew', root); p.style.left = (8 + i * 143) + 'px'; p.setAttribute('data-k', 'crew-' + m.id);
    var f = mk('div', 'x-cface', p), c = show(cv(28, 28), f, 1), top = mk('div', 'x-ctop', p); mk('div', 'x-cname h-o2', top, m.name); var bar = mk('div', 'x-cbar', top), u = mk('u', '', bar);
    var job = mk('div', 'x-cjob', p, m.job || 'HEAL 8s'); mk('div', 'x-down h-o2', p, 'DOWN');
    return { el: p, cv: c, u: u, id: m.id, job: job, heal: !!m.heal }; });
  /* the heal countdown: no 'heal' event exists (NEEDS-hud.md). The clock runs on game time (state().t, so 2x counts double) and restarts when the
     captain's HP jumps up by exactly the heal amount (that is the heal landing), and on each 'wave' event as asked */
  var healAt = 0, lastT = -1, lastHp = -1, healTxt = '';
  /* the 28 px head: PEOPLE's bust crop, which is cut from the crew sprite's first idle frame (R.still) */
  if (window.PEOPLE) PEOPLE.ready(function (P) { E.crew.forEach(function (o) { try { var x = o.cv.getContext('2d'); x.clearRect(0, 0, 28, 28); if (window.CREWDECK) x.drawImage(CREWDECK.face(o.id), 0, 0); else P.draw(x, P.crewmate(o.id), 0, 0, { size: 'bust' }); } catch (e) { console.warn('crew face', e); } }); });
  function crewHp() { var s = SL.state(); E.crew.forEach(function (o, i) { var c = s.crew && s.crew[i]; if (c && c.max) o.u.style.width = Math.max(0, Math.min(100, 100 * c.hp / c.max)) + '%'; });
    var t = s.t || 0; if (lastT < 0 || t < lastT) healAt = t + HEAL_MS / 1000; var hp = s.hero ? s.hero.hp : 0; if (lastHp >= 0 && hp - lastHp === HEAL) healAt = t + HEAL_MS / 1000; lastHp = hp; lastT = t;
    if (t > healAt) healAt += HEAL_MS / 1000 * Math.ceil((t - healAt) / (HEAL_MS / 1000));
    E.crew.forEach(function (o) { if (!o.heal) return; var txt = o.el.classList.contains('down') ? 'NO HEAL' : 'HEAL ' + Math.max(1, Math.ceil(healAt - t)) + 's'; if (txt !== healTxt) { healTxt = txt; o.job.textContent = txt; } });   /* state().crew does not exist yet: the bar stays full (NEEDS-hud.md) */
    requestAnimationFrame(crewHp); }
  requestAnimationFrame(crewHp);
  SL.on('crewdown', function (d) { E.crew.forEach(function (o) { if (o.id === d.id) { o.el.classList.add('down'); again(o.el, 'hitc'); } }); });
  SL.on('wave', function () { E.crew.forEach(function (o) { o.el.classList.remove('down'); }); healAt = (SL.state().t || 0) + HEAL_MS / 1000; });

  /* ================================================================ 5. PAUSE (left of AUTO) */
  /* SLICE.setSpeed(0) is not accepted (it makes any n other than 2 into 1), so the fight cannot be frozen from the HUD: the button shows the paused
     look only (veil + PAUSED + PLAY) and the wish SLICE.pause(bool) is in NEEDS-hud.md. If SLICE.pause appears, it is used. */
  E.pause = mk('div', 'h-pl h-btn h-sh x-pause', root); E.pause.setAttribute('data-k', 'pause'); E.pauseT = mk('span', '', E.pause, 'PAUSE');
  E.veil = mk('div', 'x-veil', root); mk('div', 'x-pword h-o', E.veil, 'PAUSED');
  var paused = false, speedWas = 1;
  function setPause(b) { paused = b; if (b) { speedWas = SL.state().speed || 1; if (SL.pause) SL.pause(true); } else { if (SL.pause) SL.pause(false); else if (SL.state().speed !== speedWas) SL.setSpeed(speedWas); }
    root.classList.toggle('x-paused', b); E.pauseT.textContent = b ? 'PLAY' : 'PAUSE'; }
  press(E.pause, function () { setPause(!paused); });
  X.paused = function () { return paused; };
  X.setPause = setPause;

  /* ================================================================ 6. STATS (under the coins) */
  /* No damage event exists; SLICE.log() (in the contract) holds every blow we land as {e:'hit', v:damage, t:game s}. Kills, hurt and cards are events. */
  E.stats = mk('div', 'h-pl h-btn x-stats', root); E.stats.setAttribute('data-k', 'stats'); mk('i', '', E.stats, 'DMG/S'); E.dps = mk('b', 'h-o2', E.stats, '0');   /* under the coin counter (owner: it stays there) */
  E.sp = mk('div', 'h-pl x-spanel', root); mk('div', 'x-title h-o2', E.sp, 'THIS RUN'); E.sx = mk('div', 'x-x', E.sp, 'X'); E.sx.setAttribute('data-k', 'stats-x');
  E.sp.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  var ROWS = [['time', 'TIME'], ['kills', 'KILLS'], ['dealt', 'DAMAGE DEALT'], ['taken', 'DAMAGE TAKEN'], ['big', 'BIGGEST HIT'], ['skills', 'SKILLS USED']], SV = {};
  var tbl = mk('div', 'x-srows', E.sp); ROWS.forEach(function (r) { var row = mk('div', 'x-srow', tbl); mk('span', '', row, r[1]); SV[r[0]] = mk('b', '', row, '0'); });
  var ST = { kills: 0, dealt: 0, taken: 0, big: 0, skills: 0 }, lastHit = null, lastHitT = -1, dps = 0, dpsShown = 0, dpsFrom = 0, dpsT = 1;
  var RT0 = 0;   /* brief 075: THIS RUN restarts with the run (SLICE event runstart, after HOP BACK IN) */
  SL.on('runstart', function (d) { ST.kills = 0; ST.dealt = 0; ST.taken = 0; ST.big = 0; ST.skills = 0; RT0 = d.t || 0; var L = SL.log(); lastHit = L.length ? L[L.length - 1] : null; lastHitT = lastHit ? lastHit.t : 0; });
  SL.on('coin_land', function () { var c = root.querySelector('.h-coins'); if (c) again(c, 'pop'); });   // brief 080: a gold kill number lands on the counter (slice.js pays it; the counter counts up and pops, no coin hops over it)
  SL.on('kill', function () { ST.kills++; }); SL.on('hurt', function (d) { ST.taken += d.dmg || 0; }); SL.on('card', function () { ST.skills++; });
  function readLog() { var L = SL.log(), i = lastHit ? L.lastIndexOf(lastHit) : -1, from = i + 1, t = (SL.state().t || 0);
    if (lastHit && i < 0) { from = 0; while (from < L.length && L[from].t < lastHitT) from++; }   /* the log was trimmed: go on from the last time seen */
    for (var k = from; k < L.length; k++) if (L[k].e === 'hit') { var v = +L[k].v || 0; ST.dealt += v; if (v > ST.big) ST.big = v; lastHit = L[k]; lastHitT = L[k].t; }
    var sum = 0, t0 = Math.max(0, t - 5); for (var j = L.length - 1; j >= 0 && L[j].t > t0; j--) if (L[j].e === 'hit') sum += +L[j].v || 0;
    return Math.round(sum / Math.max(1, Math.min(5, t))); }
  function fmtT(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function fmtN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  setInterval(function () { var n = readLog(); if (n !== dps) { dpsFrom = dpsShown; dps = n; dpsT = 0; } var s = SL.state();
    if (root.classList.contains('x-sopen')) { SV.time.textContent = fmtT((s.t || 0) - RT0); SV.kills.textContent = fmtN(ST.kills); SV.dealt.textContent = fmtN(ST.dealt); SV.taken.textContent = fmtN(ST.taken); SV.big.textContent = fmtN(ST.big); SV.skills.textContent = fmtN(ST.skills); } }, 200);
  var lt2 = performance.now();
  (function tickDps(now) { var dt = (now - lt2) / 1000; lt2 = now; if (dpsT < 1) { dpsT = Math.min(1, dpsT + dt / 0.2); dpsShown = dpsFrom + (dps - dpsFrom) * dpsT; var txt = fmtN(dpsShown); if (E.dps.textContent !== txt) E.dps.textContent = txt; } requestAnimationFrame(tickDps); })(lt2);   /* 200 ms count to the new value */
  function openStats() { closeModes(); root.classList.add('x-sopen'); again(E.sp, 'pop'); var s = SL.state(); SV.time.textContent = fmtT((s.t || 0) - RT0); ['kills', 'dealt', 'taken', 'big', 'skills'].forEach(function (k) { SV[k].textContent = fmtN(ST[k]); }); }
  function closeStats() { root.classList.remove('x-sopen'); }
  press(E.stats, function () { if (root.classList.contains('x-sopen')) closeStats(); else openStats(); }); press(E.sx, closeStats);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeStats(); });
  X.stats = function () { readLog(); return { time: fmtT((SL.state().t || 0) - RT0), dps: dps, kills: ST.kills, dealt: ST.dealt, taken: ST.taken, big: ST.big, skills: ST.skills }; };

  /* ================================================================ 7. FISHING (brief 076): the existing, approved fishing page in a full-stage layer */
  /* The page itself is not changed in any way. Our page draws one BACK TO FIGHT button above it, on the sky left of the FISHING title (free of its controls).
     Closing REMOVES the frame (its sound stops; fishing starts fresh next time). Hiding + K.mute(true) worked, but the hidden page keeps running its
     own loop (its clock ran 5 s in 5 s hidden) and the fight fell from 58.6 to 50.2 fps, so it is not cheap. If its own dock sends the frame to
     another page, the layer closes, the frame is dropped and the fight resumes. */
  var FISH = '../../../../sea/out/index.html?full=1', stage = root.parentNode;
  E.fl = mk('div', 'x-fish', stage); ['--h-plate', '--h-cast'].forEach(function (v) { E.fl.style.setProperty(v, root.style.getPropertyValue(v)); });
  E.back = mk('div', 'h-pl h-btn h-sh x-back', E.fl); E.back.setAttribute('data-k', 'fish-back'); show(paint(IC.ICON.fight), E.back, 2); mk('span', '', E.back, 'BACK TO FIGHT');
  var frame = null, fishOn = false, pausedByFish = false;
  function isFish(w) { try { return /\/sea\/out\/index\.html$/.test(w.location.pathname); } catch (e) { return false; } }
  function fishMute(on) { try { var K = frame && frame.contentWindow && frame.contentWindow.K; if (K && K.mute) K.mute(on); } catch (e) { } }
  function tabs(fish) { var t = H.el.tabs; if (t.fight) t.fight.classList.toggle('lit', !fish); if (t.fishing) t.fishing.classList.toggle('lit', fish); }
  function openFishing() { if (fishOn) return; fishOn = true; closeModes(); closeStats(); closeCustom();
    pausedByFish = !paused; if (pausedByFish) setPause(true); if (typeof SL.pause === 'function') SL.pause(true);
    if (!frame) { frame = mk('iframe', 'x-fframe', E.fl); frame.setAttribute('title', 'FISHING'); frame.setAttribute('allow', "autoplay; fullscreen 'none'");   /* NO fullscreen (same-origin frames may by default): with ?full=1 the page asks for real fullscreen, which would lift it above our BACK button */ frame.src = FISH;
      frame.addEventListener('load', function () { var w = frame.contentWindow;
        if (!isFish(w)) { dropFrame(); closeFishing(); return; }   /* its dock left the fishing page: back to the fight */
        try { w.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFishing(); }); } catch (e) { } if (!fishOn) fishMute(true); }); }
    else { frame.style.display = ''; fishMute(false); }
    stage.classList.add('x-fishing'); tabs(true); again(E.back, 'pop'); try { frame.focus(); } catch (e) { } }
  function dropFrame() { if (frame) { fishMute(true); frame.parentNode.removeChild(frame); frame = null; } }
  function closeFishing() { if (!fishOn) return; fishOn = false; dropFrame();
    stage.classList.remove('x-fishing'); tabs(false); if (typeof SL.pause === 'function') SL.pause(false); if (pausedByFish) setPause(false); pausedByFish = false; try { window.focus(); } catch (e) { } }
  press(E.back, closeFishing);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && fishOn) closeFishing(); });
  H.openFishing = openFishing; X.closeFishing = closeFishing; X.fishOn = function () { return fishOn; }; X.fishFrame = function () { return frame; };

  /* ================================================================ 8. BOSS INTENT (state().boss.next = {move, inMs, total, target}) */
  /* A row right of the MODES button (x 728-1044, y 86-112): "NEXT: SLAM", who it targets, a 200 x 10 bar that fills as inMs falls from total to 0,
     coloured by stage (red / orange / violet), two white flashes in the last 400 ms, a quick wipe to empty when the move starts. Nothing when .next is missing.
     (Left of MODES there are only 210 px; inside the plate there is no room under the bar without growing it past y 80.) */
  E.intent = mk('div', 'x-intent', root); E.intent.setAttribute('data-k', 'boss-intent'); E.inName = mk('div', 'x-inname h-o2', E.intent, '');
  E.inWho = mk('div', 'x-inwho', E.intent); E.inBar = mk('div', 'x-inbar', E.intent); E.inFill = mk('u', '', E.inBar);
  var STCOL = ['#FF3C6E', '#FF9A2E', '#B06CFF'], WHO = {}, inPrev = { ms: -1, move: '' , who: '' }, wipeT = 0;
  function whoIcon(target) { var key = !target || /captain|hero/.test(target) ? 'captain' : /all/.test(target) ? 'all' : CREW.some(function (m) { return m.id === target; }) ? target : CREW[0].id;   /* brief 307-A: the mate on deck */
    if (WHO[key]) return WHO[key]; var c = cv(28, 28), x = c.getContext('2d');
    if (key === 'all') { x.fillStyle = '#FFE27A'; [4, 12, 20].forEach(function (px) { x.fillRect(px, 11, 6, 6); }); }
    else if (window.PEOPLE && PEOPLE.loaded) { try { if (key !== 'captain' && window.CREWDECK) x.drawImage(CREWDECK.face(key), 0, 0); else PEOPLE.draw(x, key === 'captain' ? PEOPLE.avatar() : PEOPLE.crewmate(key), 0, 0, { size: 'bust' }); } catch (e) { } } else return c;
    return (WHO[key] = c); }
  function intentLoop() { var s = SL.state(), b = s && s.boss, n = b && b.next;
    if (!(b && n)) { if (root.classList.contains('x-inon')) root.classList.remove('x-inon'); inPrev.ms = -1; requestAnimationFrame(intentLoop); return; }
    root.classList.add('x-inon'); var tot = Math.max(1, n.total || 1), ms = Math.max(0, n.inMs || 0), nm = String(n.move || '?').toUpperCase(), col = STCOL[(b.seg || 0) % 3];
    if (inPrev.nm !== nm) { inPrev.nm = nm; E.inName.innerHTML = ''; mk('i', '', E.inName, 'NEXT:'); E.inName.appendChild(document.createTextNode(nm)); }
    var wk = String(n.target || 'captain'); if (inPrev.who !== wk) { inPrev.who = wk; E.inWho.innerHTML = ''; var ic = whoIcon(n.target), c2 = cv(28, 28); c2.getContext('2d').drawImage(ic, 0, 0); E.inWho.appendChild(c2); }
    if (inPrev.ms >= 0 && (ms > inPrev.ms + 50 || n.move !== inPrev.move)) { again(E.inBar, 'wipe'); wipeT = performance.now() + 160; }   /* the move started: a quick wipe to empty */
    inPrev.ms = ms; inPrev.move = n.move;
    var f = performance.now() < wipeT ? 0 : 1 - ms / tot; E.inFill.style.width = (Math.max(0, Math.min(1, f)) * 100).toFixed(1) + '%';
    var flash = ms > 0 && ms < 400 && Math.floor(ms / 100) % 2 === 1; E.inFill.style.background = flash ? '#FFFFFF' : col; E.inBar.style.borderColor = flash ? '#FFFFFF' : '#05070F';
    requestAnimationFrame(intentLoop); }
  requestAnimationFrame(intentLoop);

  /* ================================================================ 9. SETTINGS (top row, between 1x and the coins; owner: sound and codes live in it) */
  /* The fight has no sound yet: these are the switches it will read (NEEDS-hud.md). Values live in window.* for the visit only. No codes exist yet: every code is "not found". */
  var SPK = ['......k.........', '.....kk.........', '....kwk.........', 'kkkkwwk.........', 'kwwwwwk.........', 'kwwwwwk.........', 'kwwwwwk.........', 'kwwwwwk.........', 'kkkkwwk.........', '....kwk.........', '.....kk.........', '......k.........'];
  function spk(on) { var m = SPK.map(function (r) { return r.replace(/k/g, 's').replace(/w/g, 'S'); });
    function put(x, y, ch) { var r = m[y]; m[y] = r.slice(0, x) + ch + r.slice(x + 1); }
    if (on) { [[9, 4], [10, 5], [10, 6], [9, 7]].forEach(function (q) { put(q[0], q[1], 'b'); }); [[12, 2], [13, 3], [14, 4], [14, 5], [14, 6], [14, 7], [13, 8], [12, 9]].forEach(function (q) { put(q[0], q[1], 'b'); }); }
    else [[9, 3], [10, 4], [11, 5], [12, 6], [13, 7], [13, 3], [12, 4], [10, 6], [9, 7]].forEach(function (q) { put(q[0], q[1], 'r'); });
    return paint(m); }
  var GEAR = ['......ssss......', '......sSSs......', '..ss..sSSs..ss..', '.sSSssSSSSssSSs.', '.sSSSSSSSSSSSSs.', '..sSSSSddSSSSs..', '..sSSSd..dSSSs..', 'ssSSSd....dSSSss', 'sSSSSd....dSSSSs', '..sSSSd..dSSSs..', '..sSSSSddSSSSs..', '.sSSSSSSSSSSSSs.', '.sSSssSSSSssSSs.', '..ss..sSSs..ss..', '......sSSs......', '......ssss......'];
  window.SLICE_MUTED = false; window.SLICE_VOL = { master: 70, music: 50, sfx: 80 }; window.SLICE_OPTS = { shake: true, numbers: true };
  function fire(n, d) { try { window.dispatchEvent(new CustomEvent(n, { detail: d })); } catch (e) { } }
  E.gear = mk('div', 'h-pl h-btn h-sh x-gear', root); E.gear.setAttribute('data-k', 'settings'); show(paint(GEAR), E.gear, 2); mk('span', '', E.gear, 'SETTINGS');
  E.set = mk('div', 'h-pl x-set', root); mk('div', 'x-title h-o2', E.set, 'SETTINGS'); E.setX = mk('div', 'x-x', E.set, 'X'); E.setX.setAttribute('data-k', 'settings-x');
  E.set.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  function head(t, y) { var h = mk('div', 'x-shead', E.set, t); h.style.top = y + 'px'; }
  head('SOUND', 42);
  var SPK_ON = spk(true), SPK_OFF = spk(false);
  E.sliders = [['master', 'MASTER'], ['music', 'MUSIC'], ['sfx', 'EFFECTS']].map(function (q, i) { var row = mk('div', 'x-srow2', E.set); row.style.top = (60 + i * 30) + 'px';
    if (i === 0) { E.snd = mk('div', 'x-mute', row); E.snd.setAttribute('data-k', 'mute'); var sc = show(cv(SPK_ON.width, SPK_ON.height), E.snd, 1.5);
      var drawSnd = function () { var x = sc.getContext('2d'); x.clearRect(0, 0, sc.width, sc.height); x.drawImage(window.SLICE_MUTED ? SPK_OFF : SPK_ON, 0, 0); E.snd.classList.toggle('off', !!window.SLICE_MUTED); };
      drawSnd(); press(E.snd, function () { window.SLICE_MUTED = !window.SLICE_MUTED; drawSnd(); fire('slice-mute', { muted: window.SLICE_MUTED }); }); }
    else mk('div', 'x-mute x-nomute', row);
    mk('span', '', row, q[1]);
    var tr = mk('div', 'x-track', row), fill = mk('u', '', tr), knob = mk('i', '', tr), val = mk('b', '', row, ''); tr.setAttribute('data-k', 'slider-' + q[0]);
    function set(v) { v = Math.max(0, Math.min(100, Math.round(v))); window.SLICE_VOL[q[0]] = v; fill.style.width = v + '%'; knob.style.left = v + '%'; val.textContent = v; }
    function at(e) { var r = tr.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    tr.addEventListener('pointerdown', function (e) { e.preventDefault(); try { tr.setPointerCapture(e.pointerId); } catch (er) { } tr.classList.add('drag'); at(e); });
    tr.addEventListener('pointermove', function (e) { if (tr.classList.contains('drag')) at(e); });
    function up() { if (!tr.classList.contains('drag')) return; tr.classList.remove('drag'); fire('slice-volume', Object.assign({}, window.SLICE_VOL)); }
    tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    set(window.SLICE_VOL[q[0]]); return { el: tr, set: set }; });
  head('GAME', 152);
  E.switches = [['shake', 'SCREEN SHAKE'], ['numbers', 'DAMAGE NUMBERS']].map(function (q, i) { var row = mk('div', 'x-srow2 x-swrow', E.set); row.style.top = (170 + i * 32) + 'px'; mk('span', '', row, q[1]);
    var sw = mk('div', 'x-switch on', row); sw.setAttribute('data-k', 'switch-' + q[0]); mk('i', '', sw); var t = mk('b', '', sw, 'ON');
    press(sw, function () { var v = !window.SLICE_OPTS[q[0]]; window.SLICE_OPTS[q[0]] = v; sw.classList.toggle('on', v); t.textContent = v ? 'ON' : 'OFF'; fire('slice-opts', Object.assign({}, window.SLICE_OPTS)); });
    return sw; });
  head('CODES', 240);
  var crow = mk('div', 'x-crow', E.set); E.code = mk('input', 'x-code', crow); E.code.type = 'text'; E.code.maxLength = 16; E.code.placeholder = 'ENTER CODE'; E.code.spellcheck = false; E.code.autocomplete = 'off'; E.code.setAttribute('data-k', 'code');
  E.claim = mk('div', 'h-pl h-btn h-sh x-claim', crow, 'CLAIM'); E.claim.setAttribute('data-k', 'claim'); E.cmsg = mk('div', 'x-cmsg', E.set, '');
  E.code.addEventListener('input', function () { var v = E.code.value.toUpperCase().slice(0, 16); if (v !== E.code.value) { var p = E.code.selectionStart; E.code.value = v; try { E.code.setSelectionRange(p, p); } catch (e) { } } });
  ['keydown', 'keyup', 'keypress'].forEach(function (n) { E.code.addEventListener(n, function (e) { e.stopPropagation(); if (n === 'keydown' && e.key === 'Enter') claim(); if (n === 'keydown' && e.key === 'Escape') { E.code.blur(); closeSet(); } }); });   /* typing never reaches the fight's keys */
  E.code.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  var cmT = 0;
  function claim() { E.cmsg.textContent = E.code.value.trim() ? 'CODE NOT FOUND' : 'TYPE A CODE FIRST'; E.cmsg.classList.add('on'); again(E.code, 'shake'); clearTimeout(cmT); cmT = setTimeout(function () { E.cmsg.classList.remove('on'); E.cmsg.textContent = ''; E.code.classList.remove('shake'); }, 1500); }
  press(E.claim, claim);
  function openSet() { closeModes(); closeStats(); root.classList.add('x-setopen'); again(E.set, 'pop'); }
  function closeSet() { root.classList.remove('x-setopen'); if (document.activeElement === E.code) E.code.blur(); }
  press(E.gear, function () { if (root.classList.contains('x-setopen')) closeSet(); else openSet(); }); press(E.setX, closeSet);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSet(); });

  /* ================================================================ 4. CUSTOMIZE */
  var P = window.PEOPLE, chip = H.el.chip, CH = {}, fam = {}, FAILED = [];
  chip.setAttribute('data-k', 'captain'); chip.classList.add('x-chipbtn');
  E.cp = mk('div', 'h-pl x-cpanel', root); mk('div', 'x-title h-o2', E.cp, 'YOUR CAPTAIN');
  E.prev = mk('div', 'x-prev', E.cp); E.pCv = show(cv(46, 58), E.prev, 3);
  E.rows = mk('div', 'x-rows', E.cp);
  mk('div', 'x-later', E.cp, 'MORE LOOKS LATER: HAIR STYLES, FACES, OUTFITS');
  E.done = mk('div', 'h-pl h-btn h-sh x-done', E.cp, 'DONE'); E.done.setAttribute('data-k', 'custom-done');
  E.cp.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  var SW = {
    hair: ['', '#2C2C3E', '#F2CE5A', '#E4E8F2', '#3C7CF0', '#F07AB8'],
    skin: ['', '#F8D6B8', '#D89464', '#A8683C', '#6E4026', '#4A2A1A'],
    shirt: ['', '#D83A3A', '#2C3E8C', '#3E9A4C', '#E8B83A', '#3A3A48'],
    scarf: ['', '#E0402E', '#F0C030', '#8E4AC8', '#2E8A46', '#4CB4FF']
  };
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2, d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function rgb(h, s, l) { function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
    if (!s) return [l * 255, l * 255, l * 255]; var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255]; }
  function hex2(hx) { var n = parseInt(hx.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  /* the families: render the captain once as he is and once with ONE family changed; the pixels that differ are that family (exact masks, no colour guessing) */
  var base = null, VAR = null, BOX = { x: 81, y: 75 };   /* the preview crops art x 81..126, y 75..132 of the 200 x 150 sprite (feet at 100,130): the measured box of all 8 idle ticks */
  function rcWith(o) { var r = {}, k; for (k in base.rc) r[k] = base.rc[k]; for (k in o) r[k] = o[k]; return r; }
  function setupVars() { var rc = base.rc, I = P.ITEMS || {}; VAR = {};
    VAR.hair = rc.hair && rc.hair.length > 1 ? { hair: [rc.hair[0], rc.hair[1] === 'hblue' ? 'hpurple' : 'hblue'] } : null;
    VAR.skin = rc.skin ? { skin: rc.skin === 'skin5' ? 'skin1' : 'skin5' } : null;
    var it = typeof rc.coat === 'string' ? I[rc.coat] : null; VAR.shirt = it && it.c ? { coat: Object.assign({}, it, { c: it.c === 'plum' ? 'forest' : 'plum' }) } : null;
    VAR.scarf = rc.scarf ? { scarf: rc.scarf === 'plum' ? 'forest' : 'plum', colorA: rc.scarf === 'plum' ? 'forest' : 'plum' } : null; }
  function grab(rc, kind, tick) { var c; if (kind === 'bust') { c = cv(28, 28); P.draw(c.getContext('2d'), { rc: rc, id: 'x' }, 0, 0, { size: 'bust' }); return c.getContext('2d').getImageData(0, 0, 28, 28); }
    c = cv(200, 150); P.draw(c.getContext('2d'), { rc: rc, id: 'x' }, 100, 130, { size: 'stage', anim: 'idle', tick: tick }); return c.getContext('2d').getImageData(0, 0, 200, 150); }
  var FR = {};   /* kind+tick -> { img, masks: {fam: Uint8Array} } */
  function frameOf(kind, tick) { var key = kind + tick; if (FR[key]) return FR[key];
    var B = grab(base.rc, kind, tick), d = B.data, o = { img: B, masks: {} }, own = new Uint8Array(d.length / 4);
    Object.keys(SW).forEach(function (f, fi) { if (!VAR[f]) return; var D = grab(rcWith(VAR[f]), kind, tick).data, m = new Uint8Array(d.length / 4), n = 0;
      for (var i = 0; i < m.length; i++) { var j = i * 4; if (d[j + 3] && (d[j] !== D[j] || d[j + 1] !== D[j + 1] || d[j + 2] !== D[j + 2])) { m[i] = 1; n++; if (own[i]) { if (FAILED.indexOf(f) < 0) FAILED.push(f); } own[i] = fi + 1; } }
      if (!n && kind !== 'bust' && FAILED.indexOf(f) < 0) FAILED.push(f); o.masks[f] = m; });
    return (FR[key] = o); }
  /* a family's light and dark steps: lightness of each step against the step most pixels have */
  function learn(f) { var o = frameOf('stage', 0), d = o.img.data, m = o.masks[f], cnt = {}, best = null, bn = 0, lo = 1, hi = 0;
    for (var i = 0; i < m.length; i++) if (m[i]) { var j = i * 4, k = (d[j] << 16) | (d[j + 1] << 8) | d[j + 2]; cnt[k] = (cnt[k] || 0) + 1; }
    for (var k2 in cnt) { var c = [(k2 >> 16) & 255, (k2 >> 8) & 255, k2 & 255], L = hsl(c[0], c[1], c[2])[2]; lo = Math.min(lo, L); hi = Math.max(hi, L); if (cnt[k2] > bn) { bn = cnt[k2]; best = L; } }
    fam[f] = { base: best, lo: lo - best, hi: hi - best, steps: Object.keys(cnt).length }; }
  function mapCol(f, r, g, b, hx) { var F = fam[f], t = hex2(hx), T = hsl(t[0], t[1], t[2]), L = hsl(r, g, b)[2] - F.base, tl = Math.max(0.05 - F.lo, Math.min(0.95 - F.hi, T[2]));
    var sat = Math.min(1, T[1] * (L < 0 ? 1.08 : 0.92)), hue = T[0] + (L < 0 ? 0.012 : -0.008);   /* dark steps a touch warmer and richer, light steps a touch cooler: the sprite's own shading habit */
    return rgb((hue + 1) % 1, sat, Math.max(0, Math.min(1, tl + L))); }
  function recolour(kind, tick) { var o = frameOf(kind, tick), src = o.img, out = new ImageData(new Uint8ClampedArray(src.data), src.width, src.height), d = out.data;
    Object.keys(SW).forEach(function (f) { var hx = SW[f][CH[f] || 0]; if (!hx || !o.masks[f] || FAILED.indexOf(f) >= 0) return; var m = o.masks[f];
      for (var i = 0; i < m.length; i++) if (m[i]) { var j = i * 4, c = mapCol(f, d[j], d[j + 1], d[j + 2], hx); d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; } });
    return out; }
  var tick = 0, ivl = 0, ready = false, rows = {};
  function drawPrev() { var img = recolour('stage', tick), x = E.pCv.getContext('2d'); x.clearRect(0, 0, 46, 58); x.putImageData(img, -BOX.x, -BOX.y, BOX.x, BOX.y, 46, 58); }
  function drawChip() { var img = recolour('bust', 0), x = H.el.faceCv.getContext('2d'); x.clearRect(0, 0, 28, 28); x.putImageData(img, 0, 0); }
  function build() { if (ready) return true; if (!P || !P.loaded) return false;
    try { base = P.avatar(); setupVars(); frameOf('stage', 0); Object.keys(SW).forEach(function (f) { if (VAR[f] && FAILED.indexOf(f) < 0) learn(f); else if (FAILED.indexOf(f) < 0) FAILED.push(f); }); }
    catch (e) { console.warn('custom: palette families', e); return false; }
    Object.keys(SW).forEach(function (f) { if (FAILED.indexOf(f) >= 0) return;   /* a family that cannot be separated cleanly gets no row */
      var row = mk('div', 'x-row', E.rows); mk('div', 'x-rl', row, f.toUpperCase()); var box = mk('div', 'x-sws', row);
      rows[f] = SW[f].map(function (hx, i) { var s = mk('div', 'x-sw' + (i === 0 ? ' on' : ''), box); s.setAttribute('data-k', 'sw-' + f + '-' + i);
        s.style.background = hx || origHex(f); press(s, function () { CH[f] = i; rows[f].forEach(function (z, k) { z.classList.toggle('on', k === i); }); again(s, 'pick'); setTimeout(function () { drawPrev(); drawChip(); }, 0);   /* the pick shows first; the recolour follows in the next task */ X.look = Object.assign({}, CH); });
        return s; }); });
    ready = true; return true; }
  function origHex(f) { var o = frameOf('stage', 0), d = o.img.data, m = o.masks[f], cnt = {}, best = 0, bk = 0; for (var i = 0; i < m.length; i++) if (m[i]) { var j = i * 4, k = (d[j] << 16) | (d[j + 1] << 8) | d[j + 2]; cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > best) { best = cnt[k]; bk = k; } } return '#' + ('00000' + bk.toString(16)).slice(-6); }
  /* the family masks of every idle tick and of the bust are made in the background after load (5 renders each), so no click waits for them */
  if (P) P.ready(function () { setTimeout(function warm() { if (!build()) return; var n = P.len(base, 'idle'), k = 0; frameOf('bust', 0);
    (function one() { if (k >= n) return; frameOf('stage', k++); setTimeout(one, 60); })(); }, 1500); });
  function openCustom() { if (!build()) { again(chip, 'up'); return; } closeModes(); root.classList.add('x-copen'); again(E.cp, 'pop'); tick = 0; drawPrev(); clearInterval(ivl); ivl = setInterval(function () { tick = (tick + 1) % Math.max(1, P.len(base, 'idle')); drawPrev(); }, 100); }
  function closeCustom() { root.classList.remove('x-copen'); clearInterval(ivl); }
  press(chip, function () { if (root.classList.contains('x-copen')) closeCustom(); else openCustom(); });
  press(E.done, closeCustom);
  X.look = {}; X.failed = function () { return FAILED.slice(); }; X.families = function () { return fam; };
  /* the list of what this file added, for the check */
  X.pieces = function () { return { modes: E.modes, intent: E.intent, gear: E.gear, settingsPanel: E.set, pause: E.pause, stats: E.stats, statsPanel: E.sp, crew0: E.crew[0].el, crew1: E.crew[1].el, modesPanel: E.mp, customPanel: E.cp }; };
})();
