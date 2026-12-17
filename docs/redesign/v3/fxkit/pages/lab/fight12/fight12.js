/* FIGHT: 12 WAYS (brief 065), a LAB tile. The twelve generation-1 fight pages (fight/lab/core2/a..l/, briefs 061 + 062) as a 4 x 3 grid of big
   buttons: letter + ONE word on a still of that page about 8 s in (stills.png, 288 x 162 a cell, made by stills.js). A tap plays the page itself,
   NOT changed, full-stage (1280 x 720) in a frame; the shell's dock is hidden while a fight is open. A small BACK sits top-left UNDER every page's
   own SIZE button (all twelve keep their buttons at y <= 86; BACK is x 8..158, y 98..160, clear of them: checked by lab/check.js) and returns to
   the grid; on the grid, BACK returns to the LAB. Escape = BACK.
   Stage 1280 x 720, shell top strip off, dock from y 644 (grid only). Phone (844 x 390, scale 0.54): grid buttons 174 stage px (94 units) tall.
   Robots: window.F12 = { ready, pages, state(), open(i), back(), win(), el } */
(function () {
  'use strict';
  var ROOT = '../../fight/lab/core2/';
  var PAGES = [['A', 'LANE'], ['B', 'CLOSE'], ['C', 'COMBO'], ['D', 'FEVER'], ['E', 'HORDE'], ['F', 'HEAVY'],
    ['G', 'BOARDING'], ['H', 'STATES'], ['I', 'LOOT'], ['J', 'MARCH'], ['K', 'THEIRS'], ['L', 'CINEMA']];
  var CW = 288, CH = 162, COLS = 4;            /* stills.png cells */
  var GX = 13, GY = 100, BW = 306, BH = 174, GAPX = 10, GAPY = 6;   /* the grid: 4 x 306 + 3 x 10 = 1254 wide, rows at 100 / 280 / 460, bottom 634 (dock 644) */
  var BACK = { x: 8, y: 98, w: 150, h: 62 };   /* the small BACK over a fight */
  var CSS = [
    '.f12{position:absolute;left:0;top:0;width:1280px;height:644px;overflow:hidden;font:400 34px/1 "Jersey 25",sans-serif;letter-spacing:1px;color:#F4F8FF;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;background:#0A1028}',
    '.f12-b{position:absolute;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box;padding:0 18px 6px;cursor:pointer;border:3px solid transparent;border-image:var(--f12-plate) 6 fill / 18px;image-rendering:pixelated;text-shadow:0 3px #05070F;touch-action:manipulation}',
    '.f12-b:active{transform:translateY(3px)}',
    '.f12-b i{display:block;width:0;height:0;border-style:solid;border-color:transparent;border-width:14px 18px 14px 0;border-right-color:#FFE27A;flex:none}',
    '.f12-title{position:absolute;left:240px;right:16px;top:10px;height:84px;display:flex;align-items:center;justify-content:center;font-size:54px;color:#FFE6B8;text-shadow:0 4px #2A1206;border:3px solid transparent;border-image:var(--f12-sign) 6 fill / 18px;image-rendering:pixelated;box-sizing:border-box;cursor:pointer}',
    '.f12-t{position:absolute;width:' + BW + 'px;height:' + BH + 'px;box-sizing:border-box;padding:6px;cursor:pointer;border:3px solid transparent;border-image:var(--f12-plate) 6 fill / 18px;image-rendering:pixelated;touch-action:manipulation}',
    '.f12-t:hover{border-image:var(--f12-cast) 6 fill / 18px}.f12-t:active{transform:translateY(3px)}',
    '.f12-pic{position:relative;width:' + CW + 'px;height:' + (BH - 18) + 'px;background:#05070F url(stills.png) no-repeat;image-rendering:pixelated;overflow:hidden}',
    '.f12-w{position:absolute;left:0;right:0;top:0;height:46px;display:flex;align-items:center;justify-content:center;gap:12px;background:#05070F;font-size:40px;line-height:40px;padding-bottom:4px;box-sizing:border-box}',
    '.f12-w b{font-weight:400;color:#FFE27A}.f12-w span{color:#F4F8FF}',
    '@keyframes f12wig{0%,100%{transform:none}30%{transform:translateY(-6px)}60%{transform:translateY(3px)}}.f12-wig{animation:f12wig .3s steps(3)}',
    /* the fight: full stage, over the grid; the dock is hidden while it is open */
    '.f12-play{position:absolute;left:0;top:0;width:1280px;height:720px;background:#05070F;display:none;z-index:30;font:400 34px/1 "Jersey 25",sans-serif;letter-spacing:1px;color:#F4F8FF;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}.f12-play.on{display:block}',
    '#f12-f{position:absolute;left:0;top:0;width:1280px;height:720px;border:0;display:block;background:#05070F;visibility:hidden}',
    '.f12-wait{position:absolute;left:0;top:0;width:1280px;height:720px;display:flex;align-items:center;justify-content:center;gap:24px;font-size:56px;color:#8E9CBC}',
    '.f12-wait b{font-weight:400;color:#FFE27A}',
    '.f12-back{left:' + BACK.x + 'px;top:' + BACK.y + 'px;width:' + BACK.w + 'px;height:' + BACK.h + 'px;padding:0 10px 5px;font-size:32px;gap:10px}',
    '.f12-back i{border-width:11px 14px 11px 0}'
  ].join('\n');

  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  var stage = document.getElementById('stage'), st = mk('style', '', document.head); st.textContent = CSS;
  var root, play, frame, wait, waitL, waitW, back, cur = -1, opens = 0, backs = 0, poll = null, readyAt = 0;
  var F12 = window.F12 = { ready: false, pages: PAGES.map(function (p) { return p.join(' '); }), el: {} };

  function dock(on) { try { var d = SHELL.el && SHELL.el.querySelector('.sh-dock'); if (d) d.style.display = on ? '' : 'none'; } catch (e) { } }
  function api() { try { return frame.contentWindow && frame.contentWindow.CORE2; } catch (e) { return null; } }
  function open(i) {
    cur = i; opens++; readyAt = 0; var P = PAGES[i];
    waitL.textContent = P[0]; waitW.textContent = P[1] + '  LOADING';
    frame.style.visibility = 'hidden'; wait.style.display = 'flex'; play.className = 'f12-play on'; dock(false);
    frame.src = ROOT + P[0].toLowerCase() + '/index.html';
    clearInterval(poll); poll = setInterval(function () {
      var A = api(); if (A && A.ready && cur === i) { clearInterval(poll); readyAt = Date.now(); frame.style.visibility = 'visible'; wait.style.display = 'none'; }
    }, 80);
  }
  function backFn() {
    backs++;
    if (cur >= 0) { cur = -1; clearInterval(poll); frame.src = 'about:blank'; frame.style.visibility = 'hidden'; play.className = 'f12-play'; dock(true); return; }
    SHELL.goTo('../index.html');
  }
  function wig(e) { e.classList.remove('f12-wig'); void e.offsetWidth; e.classList.add('f12-wig'); }

  function build() {
    SHELL.mount({ stage: stage, fit: true, top: 'none', persist: true });
    root = mk('div', 'f12'); stage.insertBefore(root, stage.firstChild); var v = stage.style, T = SHELL.test;
    v.setProperty('--f12-plate', T.frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
    v.setProperty('--f12-cast', T.frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
    v.setProperty('--f12-sign', T.frame({ line: '#2A1808', trim: '#C08A4C', hi: '#A8733E', face: '#7C4F29', lo: '#5A3618' }));
    /* the grid */
    var bk = mk('div', 'f12-b', root); bk.style.cssText = 'left:8px;top:10px;width:220px;height:84px'; mk('i', '', bk); mk('span', '', bk, 'BACK'); bk.addEventListener('click', backFn); F12.el.gridBack = bk;
    var ti = mk('div', 'f12-title', root, 'FIGHT: 12 WAYS'); ti.addEventListener('click', function () { wig(ti); });
    F12.el.tiles = PAGES.map(function (P, i) {
      var c = i % COLS, r = Math.floor(i / COLS), t = mk('div', 'f12-t', root), pic = mk('div', 'f12-pic', t), w = mk('div', 'f12-w', pic);
      t.style.left = (GX + c * (BW + GAPX)) + 'px'; t.style.top = (GY + r * (BH + GAPY)) + 'px'; t.setAttribute('data-k', P[0]);
      pic.style.backgroundPosition = -(i % COLS) * CW + 'px ' + -(Math.floor(i / COLS) * CH + 3) + 'px';
      mk('b', '', w, P[0]); mk('span', '', w, P[1]);
      t.addEventListener('click', function () { open(i); });
      return t;
    });
    /* the fight */
    play = mk('div', 'f12-play'); stage.insertBefore(play, root.nextSibling);
    wait = mk('div', 'f12-wait', play); waitL = mk('b', '', wait); waitW = mk('span', '', wait);
    frame = document.createElement('iframe'); frame.id = 'f12-f'; frame.setAttribute('allow', 'autoplay'); play.appendChild(frame);
    back = mk('div', 'f12-b f12-back', play); mk('i', '', back); mk('span', '', back, 'BACK'); back.addEventListener('click', backFn);
    F12.el.back = back; F12.el.frame = frame; F12.el.title = ti;
    /* sound in the game bundle: the page's audiofix talks to its parent (this page); messages are passed on both ways, as lab/stagings/wrap.js does */
    window.addEventListener('message', function (e) { var d = e.data; if (!d) return;
      try { if (d.pirate && e.source === frame.contentWindow && window.parent !== window) window.parent.postMessage(d, '*');
        else if (d.pirateHost && e.source === window.parent) frame.contentWindow.postMessage(d, '*'); } catch (x) { } });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') backFn(); });
    F12.ready = true;
  }
  F12.open = open; F12.back = backFn;
  F12.win = function () { return frame.contentWindow; };
  F12.state = function () {
    var o = { view: cur >= 0 ? 'fight' : 'grid', opens: opens, backs: backs };
    if (cur >= 0) { var A = api(), w = frame.contentWindow; o.page = PAGES[cur].join(' '); o.ready = !!(A && A.ready); o.shownMs = readyAt ? Date.now() - readyAt : 0;
      try { o.path = w.location.pathname; o.win = [w.innerWidth, w.innerHeight]; } catch (e) { o.err = String(e); } }
    return o;
  };
  F12.BACK = BACK;
  if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('34px "Jersey 25"'), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(build, build); else build();
})();
