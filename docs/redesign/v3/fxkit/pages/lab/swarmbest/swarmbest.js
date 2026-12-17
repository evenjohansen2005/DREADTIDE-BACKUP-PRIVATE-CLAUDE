/* SWARM: BEST OF (brief 055), a LAB tile. Each swarm lane is a row of big buttons (one word + a still). TOP cells (2 of 3 judges or more) come
   first with a gold rim; then KEEP cells that are not on a CHEAP list (window.SWARMBEST in data.js, made by a script).
   A tap PLAYS the item live: the lane's own page (fight/lab/swarm/<lane>/index.html, not changed) is loaded in a 16:9 frame, its side panel hidden by
   a style put into the frame, and the lane's own API plays the item on repeat (the lane loops it). REPLAY starts it again from 0; NEXT plays the
   next item of the same row; BACK goes to the rows, and from the rows to the LAB.
   Stage 1280 x 720, shell top strip off, dock from y 644. Phone (844 x 390, scale 0.54): buttons are at least 84 stage px (45 units) tall, words 34 px.
   Robots: window.SB = { ready, state(), win(), open(lane, i), replay(), next(), back(), el } */
(function () {
  'use strict';
  var D = window.SWARMBEST, ROOT = '../../fight/lab/swarm/';
  var CSS = [
    '.sb{position:absolute;left:0;top:0;width:1280px;height:644px;overflow:hidden;font:400 34px/1 "Jersey 25",sans-serif;letter-spacing:1px;color:#F4F8FF;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;background:#0A1028}',
    '.sb-b{position:absolute;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;padding:0 18px 6px;cursor:pointer;border:3px solid transparent;border-image:var(--sb-plate) 6 fill / 18px;image-rendering:pixelated;text-shadow:0 3px #05070F;touch-action:manipulation}',
    '.sb-b:active{transform:translateY(3px)}.sb-b.gold{border-image:var(--sb-cast) 6 fill / 18px;color:#3A1A02;text-shadow:none}',
    '.sb-b i{display:block;width:0;height:0;border-style:solid;border-color:transparent;border-width:14px 18px 14px 0;border-right-color:#FFE27A;flex:none}',
    '.sb-title{position:absolute;left:240px;right:16px;top:10px;height:84px;display:flex;align-items:center;justify-content:center;gap:18px;font-size:50px;color:#FFE6B8;text-shadow:0 4px #2A1206;border:3px solid transparent;border-image:var(--sb-sign) 6 fill / 18px;image-rendering:pixelated;box-sizing:border-box}',
    '.sb-title s{text-decoration:none;display:inline-block;width:40px;height:26px;border:3px solid transparent;border-image:var(--sb-cast) 6 fill / 12px;image-rendering:pixelated}',
    '.sb-title em{font-style:normal;font-size:34px;color:#FFE27A}',
    '.sb-list{position:absolute;left:0;top:104px;width:1280px;height:536px;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}.sb-list::-webkit-scrollbar{display:none}',
    '.sb-row{position:relative;height:184px;display:flex;align-items:center;border-top:4px solid #05070F;background:#0D1534}.sb-row:nth-child(2n){background:#0A1028}',
    '.sb-lane{flex:none;width:176px;height:100%;display:flex;align-items:center;justify-content:center;font-size:38px;color:#B6FFC8;text-shadow:0 4px #05070F;background:#131C40;border-right:4px solid #05070F;box-sizing:border-box}',
    '.sb-lane.long{font-size:31px}.sb-lane{cursor:pointer}',
    '.sb-track{flex:1;min-width:0;height:100%;display:flex;align-items:center;gap:10px;padding:0 12px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x pan-y;box-sizing:border-box}.sb-track::-webkit-scrollbar{display:none}',
    '.sb-it{flex:none;position:relative;width:210px;height:166px;padding:6px 6px 0;box-sizing:border-box;cursor:pointer;border:3px solid transparent;border-image:var(--sb-plate) 6 fill / 18px;image-rendering:pixelated;touch-action:manipulation}',
    '.sb-it.top{border-image:var(--sb-cast) 6 fill / 18px}',
    '.sb-it:active{transform:translateY(3px)}',
    '.sb-pic{width:192px;height:108px;margin:0 auto;background:#05070F no-repeat;border:3px solid #05070F;box-sizing:content-box;margin-left:-3px}',
    '.sb-it b{display:block;font-weight:400;font-size:34px;line-height:34px;text-align:center;margin-top:5px;color:#F4F8FF;text-shadow:0 3px #05070F;white-space:nowrap}',
    '.sb-it.top b{color:#3A1A02;text-shadow:none}',
    '.sb-end{flex:none;width:20px;height:1px}',
    /* the player */
    '.sb-play{position:absolute;left:0;top:0;width:1280px;height:644px;background:#05070F;display:none}.sb-play.on{display:block}',
    '#sb-f{position:absolute;left:4px;top:6px;width:1104px;height:621px;border:0;display:block;background:#05070F;visibility:hidden}',
    '.sb-tap{position:absolute;left:4px;top:6px;width:1104px;height:621px;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '@keyframes sbwig{0%,100%{transform:none}30%{transform:translateY(-6px)}60%{transform:translateY(3px)}}.sb-wig{animation:sbwig .3s steps(3)}',
    '.sb-wait{position:absolute;left:4px;top:6px;width:1104px;height:621px;display:flex;align-items:center;justify-content:center;font-size:48px;color:#8E9CBC}',
    '.sb-side{position:absolute;left:1116px;top:6px;width:160px;height:630px}',
    '.sb-side .sb-b{left:0;width:160px;padding:0 8px 6px}',
    '.sb-nm{position:absolute;left:0;top:112px;width:160px;height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px}',
    '.sb-nm small{font-size:28px;color:#B6FFC8;text-shadow:0 3px #05070F}',
    '.sb-nm b{font-weight:400;font-size:34px;line-height:32px;color:#FFE27A;text-shadow:0 3px #05070F;word-break:break-word}'
  ].join('\n');

  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  var stage = document.getElementById('stage'), st = mk('style', '', document.head); st.textContent = CSS;
  var root, list, play, frame, wait, nmLane, nmName, cur = null, replays = 0, opens = 0, loadedLane = null, poll = null, drag = null;
  var SB = window.SB = { ready: false, el: {} };

  /* the lane page inside the frame: its own side panel / bar hidden, its canvas fills the frame (the frame is 16:9 like the canvas) */
  var LANECSS = '#side,#bar,#num{display:none!important}#app,#view{position:fixed!important;inset:0!important}' +
    'canvas#lab{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;margin:0!important}';
  function api(w, L) { try { return w && w[L.api]; } catch (e) { return null; } }
  function callPlay(L, it) {
    var A = api(frame.contentWindow, L), pre = L.dir.slice(0, 2);
    if (L.kind === 'pair') return A.play(pre + '/' + it.id + it.form);
    if (L.kind === 'key') return A.play(pre + '/' + it.id);
    if (L.kind === 'idf') return A.play(it.id, 'f');
    return A.play(it.id);
  }
  function url(L, it) { return ROOT + L.dir + '/index.html?item=' + it.id + (L.kind === 'pair' ? it.form : ''); }
  function show(L, it) {
    nmLane.textContent = L.word; nmName.textContent = it.name;
    SB.el.replay.className = 'sb-b' + (it.top ? ' gold' : '');
  }
  function start(li, ii) {
    var L = D.lanes[li], it = L.items[ii]; cur = { li: li, ii: ii, played: false, at: Date.now() }; opens++;
    root.querySelector('.sb-play').className = 'sb-play on'; show(L, it);
    var w = frame.contentWindow, A = loadedLane === L.dir ? api(w, L) : null;
    if (A && A.ready) { callPlay(L, it); cur.played = true; return; }
    frame.style.visibility = 'hidden'; wait.style.display = 'flex'; loadedLane = L.dir; frame.src = url(L, it);
    clearInterval(poll); poll = setInterval(function () {
      var w2 = frame.contentWindow, A2 = api(w2, L);
      try { if (w2.document && w2.document.head && !w2.document.getElementById('sb-lane-css')) { var s = w2.document.createElement('style'); s.id = 'sb-lane-css'; s.textContent = LANECSS; w2.document.head.appendChild(s); } } catch (e) { }
      if (A2 && A2.ready && cur && D.lanes[cur.li].dir === L.dir) { clearInterval(poll); callPlay(L, L.items[cur.ii]); cur.played = true; frame.style.visibility = 'visible'; wait.style.display = 'none'; }
    }, 60);
  }
  function replay() { if (!cur) return; var L = D.lanes[cur.li]; replays++; if (cur.played) callPlay(L, L.items[cur.ii]); else start(cur.li, cur.ii); }
  function next() { if (!cur) return; var L = D.lanes[cur.li]; start(cur.li, (cur.ii + 1) % L.items.length); }
  function back() { if (cur) { cur = null; root.querySelector('.sb-play').className = 'sb-play'; return; } SHELL.goTo('../index.html'); }

  function wig(e) { e.classList.remove('sb-wig'); void e.offsetWidth; e.classList.add('sb-wig'); }
  function build() {
    SHELL.mount({ stage: stage, fit: true, top: 'none', persist: true });
    root = mk('div', 'sb'); stage.insertBefore(root, stage.firstChild); var v = root.style, T = SHELL.test;
    v.setProperty('--sb-plate', T.frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
    v.setProperty('--sb-cast', T.frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
    v.setProperty('--sb-sign', T.frame({ line: '#2A1808', trim: '#C08A4C', hi: '#A8733E', face: '#7C4F29', lo: '#5A3618' }));
    /* the rows */
    var bk = mk('div', 'sb-b', root); bk.style.cssText = 'left:8px;top:10px;width:220px;height:84px'; mk('i', '', bk); mk('span', '', bk, 'BACK'); bk.addEventListener('click', back); SB.el.listBack = bk;
    var ti = mk('div', 'sb-title', root); ti.addEventListener('click', function () { wig(ti); }); mk('span', '', ti, 'SWARM: BEST OF'); mk('s', '', ti); mk('em', '', ti, '= JUDGES\' TOP');
    list = mk('div', 'sb-list', root); SB.el.list = list;
    D.lanes.forEach(function (L, li) {
      var row = mk('div', 'sb-row', list), ln = mk('div', 'sb-lane' + (L.word.length > 7 ? ' long' : ''), row, L.word), tr = mk('div', 'sb-track', row);
      ln.addEventListener('click', function () { tr.scrollLeft = 0; wig(ln); start(li, 0); });   /* the lane word plays the row's first (TOP) item */
      row.setAttribute('data-lane', L.dir);
      L.items.forEach(function (it, ii) {
        var b = mk('div', 'sb-it' + (it.top ? ' top' : ''), tr), p = mk('div', 'sb-pic', b);
        p.style.backgroundImage = 'url(stills.png)'; p.style.backgroundPosition = -(it.i % D.cols) * D.tw + 'px ' + -Math.floor(it.i / D.cols) * D.th + 'px';
        mk('b', '', b, it.w); b.setAttribute('data-k', L.dir + '/' + it.id); b.title = it.name;
        b.addEventListener('click', function () { if (drag && drag.moved) return; start(li, ii); });
      });
      mk('div', 'sb-end', tr);
      /* a mouse can drag a row sideways (touch scrolls it natively); a drag is not a tap */
      tr.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; drag = { tr: tr, x: e.clientX, sl: tr.scrollLeft, moved: false }; });
      tr.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; if (e.shiftKey) { tr.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var dx = (e.clientX - drag.x) / (SHELL.scale || 1); if (Math.abs(dx) > 8) drag.moved = true; if (drag.moved) drag.tr.scrollLeft = drag.sl - dx; });
    window.addEventListener('pointerup', function () { if (drag) setTimeout(function () { drag = null; }, 0); });
    /* the player */
    play = mk('div', 'sb-play', root); wait = mk('div', 'sb-wait', play, 'LOADING');
    frame = document.createElement('iframe'); frame.id = 'sb-f'; frame.setAttribute('allow', 'autoplay'); play.appendChild(frame);
    var tap = mk('div', 'sb-tap', play); tap.addEventListener('click', function () { wig(SB.el.replay); replay(); });   /* a tap on the show plays it again (the lane page has no taps of its own) */ SB.el.tap = tap;
    var side = mk('div', 'sb-side', play), b1 = mk('div', 'sb-b', side), b2 = mk('div', 'sb-b gold', side), b3 = mk('div', 'sb-b', side), nm = mk('div', 'sb-nm', side);
    b1.style.cssText = 'top:0;height:100px'; mk('i', '', b1); mk('span', '', b1, 'BACK');
    b2.style.cssText = 'top:322px;height:150px;font-size:36px'; mk('span', '', b2, 'REPLAY');
    b3.style.cssText = 'top:484px;height:110px'; mk('span', '', b3, 'NEXT');
    nmLane = mk('small', '', nm); nmName = mk('b', '', nm);
    b1.addEventListener('click', back); b2.addEventListener('click', replay); b3.addEventListener('click', next);
    SB.el.back = b1; SB.el.replay = b2; SB.el.next = b3; SB.el.frame = frame;
    /* sound in the game bundle: the lane's audiofix talks to its parent (this page); messages are passed on both ways, as lab/stagings/wrap.js does */
    window.addEventListener('message', function (e) { var d = e.data; if (!d) return;
      try { if (d.pirate && e.source === frame.contentWindow && window.parent !== window) window.parent.postMessage(d, '*');
        else if (d.pirateHost && e.source === window.parent) frame.contentWindow.postMessage(d, '*'); } catch (x) { } });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) back(); });
    SB.ready = true;
  }
  SB.win = function () { return frame.contentWindow; };
  SB.open = function (li, ii) { start(li, ii); };
  SB.replay = replay; SB.next = next; SB.back = back;
  SB.state = function () {
    var o = { view: cur ? 'play' : 'rows', opens: opens, replays: replays, lanes: D.lanes.map(function (L) { return [L.word, L.items.length, L.items.filter(function (i) { return i.top; }).length]; }) };
    if (cur) { var L = D.lanes[cur.li], it = L.items[cur.ii], w = frame.contentWindow, A = api(w, L); o.lane = L.dir; o.item = it.id + (it.form || ''); o.word = it.w; o.played = cur.played; o.ready = !!(A && A.ready);
      try { o.t = w.DJ && w.DJ.S && w.DJ.S.clip ? Math.round(w.DJ.S.t) : null; o.clip = w.DJ && w.DJ.S && w.DJ.S.clip ? w.DJ.S.clip.name + '/' + w.DJ.S.clip.variant : (A && A.current ? A.current().id : null); o.errors = A && A.errors ? A.errors() : []; o.path = w.location.pathname; o.win = [w.innerWidth, w.innerHeight]; } catch (e) { o.err = String(e); } }
    return o;
  };
  if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('34px "Jersey 25"'), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(build, build); else build();
})();
