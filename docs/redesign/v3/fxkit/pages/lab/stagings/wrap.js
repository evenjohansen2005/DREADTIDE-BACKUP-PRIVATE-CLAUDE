/* THE FIGHT STAGING IN THE LAB (brief 034; SAIL was rejected by the owner, only DECK is a tile). The judged staging (fight/lab/cast/deck/) is NOT
   changed: it is shown whole, as it is, in a frame inside the game shell. The page sets window.STAGING = { src: '<the staging's index.html, relative to this page>' }.
   Stage (1280 x 720): the staging's own window is 1280 x 588 at the top (top strip off), so it lays itself out exactly as in a 1280 x 588 browser
   window (DECK: its phone layout, the window is wider than 1.9 : 1; 588 also fits a 195 px tall world at 3x). Under it, above the dock (y 644):
   "< LAB" on the left (back to the LAB shelf) and RESTART on the right (the staging starts again from 0:00, a fresh page).
   Sound in the game bundle: the staging's audiofix talks to its parent, which is this page; messages are passed on both ways (host <-> staging).
   Robots: window.STG = { ready(), win(), restarts, back, restart }. */
(function () {
  'use strict';
  var FH = 588, BY = 592, BH = 48;
  var CSS = [
    '#stg{position:absolute;left:0;top:0;width:1280px;height:' + FH + 'px;border:0;display:block;background:#05070F}',
    '.stg-b{position:absolute;top:' + BY + 'px;height:' + BH + 'px;padding:0 22px 6px;display:flex;align-items:center;gap:10px;box-sizing:border-box;font:400 34px/1 "Jersey 25",sans-serif;letter-spacing:1px;color:#F4F8FF;text-shadow:0 3px #05070F;cursor:pointer;border:3px solid transparent;border-image:var(--stg-plate) 6 fill / 18px;image-rendering:pixelated;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    '.stg-b:active{transform:translateY(3px)}',
    '#stg-back{left:8px;min-width:170px}#stg-re{right:8px;min-width:220px;justify-content:center}',
    '.stg-b i{display:block;width:0;height:0;border-style:solid;border-color:transparent}',
    '#stg-back i{border-width:12px 16px 12px 0;border-right-color:#FFE27A}',
    '#stg-re i{width:16px;height:16px;border:5px solid #FFE27A;border-right-color:transparent;box-sizing:border-box}'
  ].join('\n');
  function mk(tag, id, cls, par, txt) { var e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; par.appendChild(e); return e; }
  var stage = document.getElementById('stage'), st = mk('style', '', '', document.head); st.textContent = CSS;
  SHELL.mount({ stage: stage, fit: true, top: 'none', persist: true });
  stage.style.setProperty('--stg-plate', SHELL.test.frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
  var f = document.createElement('iframe'); f.id = 'stg'; f.setAttribute('allow', 'autoplay'); f.src = window.STAGING.src; stage.insertBefore(f, stage.firstChild);
  var back = mk('div', 'stg-back', 'stg-b', stage), re = mk('div', 'stg-re', 'stg-b', stage);
  mk('i', '', '', back); mk('span', '', '', back, 'LAB'); mk('i', '', '', re); mk('span', '', '', re, 'RESTART');
  var STG = window.STG = { restarts: 0, back: back, restart: re,
    win: function () { return f.contentWindow; },
    ready: function () { try { var w = f.contentWindow; return !!(w && w.TOY && w.TOY.ready); } catch (e) { return false; } } };
  back.addEventListener('click', function () { SHELL.goTo('../../index.html'); });
  re.addEventListener('click', function () { STG.restarts++; try { f.contentWindow.location.reload(); } catch (e) { f.src = window.STAGING.src; } });
  window.addEventListener('message', function (e) { var d = e.data; if (!d) return;
    try { if (d.pirate && e.source === f.contentWindow && window.parent !== window) window.parent.postMessage(d, '*');
      else if (d.pirateHost && e.source === window.parent) f.contentWindow.postMessage(d, '*'); } catch (x) { } });
})();
