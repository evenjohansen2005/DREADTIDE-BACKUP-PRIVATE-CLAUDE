/* LAB tile FIGHT: THE SLICE. The page fight/lab/slice/index.html is NOT changed: it fills the stage (1280 x 720) in a frame, the shell's dock is
   hidden (the page has its own). BACK sits in the free gap of the page's top row, between its 2x button (ends x 936) and its coin counter (starts
   x 1068): x 946..1058, y 12..64, so it covers no control and stays out of the fight band (y 92..516). Escape = BACK. Sound messages are passed on
   both ways as lab/stagings/wrap.js does. Robots: window.SLT = { ready, state(), win(), back, BACK }. */
(function () {
  'use strict';
  var SRC = '../../fight/lab/slice/index.html', BACK = { x: 946, y: 12, w: 112, h: 52 };
  var CSS = [
    '#slt-f{position:absolute;left:0;top:0;width:1280px;height:720px;border:0;display:block;background:#05070F;z-index:30}',
    '#slt-b{position:absolute;z-index:31;left:' + BACK.x + 'px;top:' + BACK.y + 'px;width:' + BACK.w + 'px;height:' + BACK.h + 'px;display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;padding:0 8px 5px;cursor:pointer;font:400 30px/1 "Jersey 25",sans-serif;letter-spacing:1px;color:#F4F8FF;text-shadow:0 3px #05070F;border:3px solid transparent;border-image:var(--slt-plate) 6 fill / 18px;image-rendering:pixelated;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    '#slt-b:active{transform:translateY(3px)}',
    '#slt-b i{display:block;width:0;height:0;border-style:solid;border-color:transparent;border-width:10px 13px 10px 0;border-right-color:#FFE27A;flex:none}'
  ].join('\n');
  var stage = document.getElementById('stage'), st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  var frame, back, backs = 0, t0 = Date.now();
  var SLT = window.SLT = { ready: false, BACK: BACK };
  function api() { try { return frame.contentWindow && frame.contentWindow.SLICE; } catch (e) { return null; } }
  function backFn() { backs++; SHELL.goTo('../index.html'); }
  function build() {
    SHELL.mount({ stage: stage, fit: true, top: 'none', persist: true });
    try { var d = SHELL.el && SHELL.el.querySelector('.sh-dock'); if (d) d.style.display = 'none'; } catch (e) { }
    stage.style.setProperty('--slt-plate', SHELL.test.frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
    frame = document.createElement('iframe'); frame.id = 'slt-f'; frame.setAttribute('allow', 'autoplay'); frame.src = SRC; stage.appendChild(frame);
    back = document.createElement('div'); back.id = 'slt-b'; back.appendChild(document.createElement('i')); var s = document.createElement('span'); s.textContent = 'LAB'; back.appendChild(s); stage.appendChild(back);
    back.addEventListener('click', backFn); SLT.back = back;
    window.addEventListener('message', function (e) { var d = e.data; if (!d) return;
      try { if (d.pirate && e.source === frame.contentWindow && window.parent !== window) window.parent.postMessage(d, '*');
        else if (d.pirateHost && e.source === window.parent) frame.contentWindow.postMessage(d, '*'); } catch (x) { } });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') backFn(); });
    SLT.ready = true;
  }
  SLT.win = function () { return frame.contentWindow; };
  SLT.state = function () { var A = api(), o = { backs: backs, ready: !!(A && A.ready), ms: Date.now() - t0 }; try { var w = frame.contentWindow; o.path = w.location.pathname; o.win = [w.innerWidth, w.innerHeight]; o.hud = !!(w.HUD && w.HUD.ready); } catch (e) { o.err = String(e); } return o; };
  if (document.fonts && document.fonts.load) Promise.race([document.fonts.load('30px "Jersey 25"'), new Promise(function (ok) { setTimeout(ok, 2500); })]).then(build, build); else build();
})();
