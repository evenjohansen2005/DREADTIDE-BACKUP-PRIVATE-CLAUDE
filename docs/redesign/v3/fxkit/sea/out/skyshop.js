/* THE TWO ROBUX POP-UPS of the Fishing page in the same wood as the rod rack (owner, 2026-12-14: "upgrades on the fish page ... and everything there"):
   window.SKYSHOP  = { open(host, api), close(), isOpen(), test }   CHANGE THE SKY: four skies as four painted windows, one green button each.
   window.AUTOPASS = { open(host, api), close(), isOpen() }         AUTO FISH: the fisher asleep on the pier, TRY FREE and GET IT.
   Needs rodrack.js (its wood, paper, frames and pier are reused: RODRACK.art). Every selector starts with .sk- . Nothing here is ever marked NEXT:
   a recommendation never points at something that costs Robux.
   SKYSHOP api  = { list: [{ id, n, c, luck, fish, mult, casts, rbx }], paint(canvas 64 x 50, id), active() -> { id, left } or null, onBuy(id), onClose(), snd }
   AUTOPASS api = { trial, trialDone, got, price, fmt, rod: the rod in the hand, onTry(), onGet(), onClose(), snd } */
(function () {
  'use strict';
  var A = function () { return window.RODRACK.art; }, styled = false;
  function el(cls, css, html) { var d = document.createElement('div'); d.className = cls || ''; if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  function btn(fr, css, html, sz) { var d = el('sk-btn sk-tap', css + ';border-image-source:' + A().frame(fr)), i = el('sk-c', 'position:absolute;inset:-12px;font-size:' + (sz || 30) + 'px;color:#fff;gap:10px;white-space:nowrap', html); d.appendChild(i); d.inn = i; return d; }
  var F_X = { line: '#2A0A06', hi: '#F0907A', face: '#B3402A', lo: '#7A2415' }, F_RBX = { line: '#06381A', hi: '#D8FFE2', face: '#2FCB66', lo: '#148A40' }, F_GOLD = { line: '#3A1A02', hi: '#FFF6C8', face: '#FFC440', lo: '#E0861A' };
  function style() {
    if (styled) return; styled = true;
    var OL = '3px 0 #2A1A0C,-3px 0 #2A1A0C,0 3px #2A1A0C,0 -3px #2A1A0C,3px 3px #2A1A0C,-3px 3px #2A1A0C,3px -3px #2A1A0C,-3px -3px #2A1A0C,0 6px #2A1A0C,3px 6px #2A1A0C,-3px 6px #2A1A0C';
    var OL2 = '2px 0 #0A1024,-2px 0 #0A1024,0 2px #0A1024,0 -2px #0A1024,2px 2px #0A1024,-2px 2px #0A1024,2px -2px #0A1024,-2px -2px #0A1024,0 4px #0A1024';
    var s = document.createElement('style'); s.id = 'sk-style'; s.textContent = [
      ".sk-root{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:hidden;font-family:'Jersey 25',sans-serif;font-weight:400;color:#2A1A0C;font-size:26px;line-height:1;letter-spacing:1px;background:rgba(2,4,12,.78);pointer-events:auto;user-select:none;-webkit-user-select:none;text-align:left}",
      ".sk-root *{box-sizing:border-box}.sk-cv{image-rendering:pixelated;display:block}.sk-a{position:absolute}.sk-c{display:flex;align-items:center;justify-content:center}.sk-tap{cursor:pointer}.sk-ol{text-shadow:" + OL + "}.sk-ol2{text-shadow:" + OL2 + "}",
      ".sk-board{position:absolute;image-rendering:pixelated;animation:sk-in .2s steps(5) 1 both}",
      ".sk-btn{position:absolute;border:12px solid transparent;border-image-slice:4 fill;border-image-width:12px;image-rendering:pixelated}.sk-btn.sk-tap:active{transform:translateY(4px)}",
      ".sk-card{position:absolute;top:84px;width:268px;height:440px;image-rendering:pixelated;background-size:100% 100%}",
      ".sk-pic{position:absolute;left:6px;top:6px;width:256px;height:200px;image-rendering:pixelated;border-bottom:4px solid #1A0E06}",
      ".sk-nm{position:absolute;left:0;right:0;top:216px;text-align:center;font-size:34px;white-space:nowrap}",
      ".sk-ln{position:absolute;left:16px;right:8px;height:30px;font-size:26px;color:#FFE9B8;display:flex;align-items:center;gap:10px;white-space:nowrap;letter-spacing:0}.sk-ln b{font-weight:400;color:#7CF29A;font-size:30px}",
      ".sk-flag{position:absolute;left:6px;top:6px;background:#FFD24A;color:#2A1A0C;font-size:24px;padding:2px 10px 4px;white-space:nowrap;border:4px solid #2A1A0C}",
      ".sk-paper{position:absolute;image-rendering:pixelated;background-size:100% 100%}",
      "@keyframes sk-in{0%{transform:translateY(-24px)}60%{transform:translateY(4px)}100%{transform:translateY(0)}}"
    ].join('\n'); document.head.appendChild(s);
  }
  function head(board, title, w, shut, cls) {
    board.appendChild(el('sk-a', 'left:' + (w / 2 - 260) + 'px;top:-8px;width:520px;height:72px;image-rendering:pixelated;background:' + A().wood(130, 18) + ' 0 0/100% 100%', '<div class="sk-c sk-ol" style="height:100%;font-size:52px;color:#FFD24A">' + title + '</div>'));
    var x = btn(F_X, 'right:28px;top:16px;width:56px;height:56px', 'X', 36); x.className += ' sk-x'; x.onclick = shut; board.appendChild(x);
  }

  // ---------- CHANGE THE SKY
  var sroot = null, sapi = null, spoll = 0;
  function sShut() { var a = sapi; try { if (a && a.snd) a.snd('ui_tap'); } catch (e) { } SKYSHOP.close(); try { if (a && a.onClose) a.onClose(); } catch (e2) { if (window.console) console.error(e2); } }
  function sRender() {
    if (!sroot) return; sroot.innerHTML = ''; var b = el('sk-board', 'left:40px;top:8px;width:1200px;height:632px;background:' + A().wood(300, 158) + ' 0 0/100% 100%'), act = sapi.active ? sapi.active() : null; b.onclick = function (e) { e.stopPropagation(); }; sroot.appendChild(b);
    head(b, 'CHANGE THE SKY', 1200, sShut); b.appendChild(el('sk-a sk-ol2', 'left:56px;top:22px;font-size:26px;line-height:26px;color:#FFE9B8', 'FOR EVERYONE<br>ON THE SERVER'));
    (sapi.list || []).forEach(function (w, i) {
      var c = el('sk-card', 'left:' + (52 + i * 276) + 'px;background-image:' + A().plank(67, 110, 'dim')), pc = document.createElement('canvas'), bt; c.setAttribute('data-id', w.id);
      pc.width = 64; pc.height = 50; pc.className = 'sk-pic'; try { sapi.paint(pc, w.id); } catch (e) { } c.appendChild(pc);
      if (act && act.id === w.id) c.appendChild(el('sk-flag', '', 'IN THE SKY NOW · ' + act.left + ' LEFT'));
      c.appendChild(el('sk-nm sk-ol2', 'color:' + w.c, w.n));
      [['luck', 'LUCK <b>x' + w.luck + '</b>'], ['plus', w.fish + ' FISH BITE'], ['coin', 'THEY PAY <b>x' + w.mult + '</b> DOUBLOONS'], ['tick', 'FOR ' + w.casts + ' CASTS']].forEach(function (l, j) { var d = el('sk-ln sk-ol2', 'top:' + (254 + j * 30) + 'px'); d.appendChild(A().icon(l[0], 2)); d.insertAdjacentHTML('beforeend', '<span>' + l[1] + '</span>'); c.appendChild(d); });
      bt = btn(F_RBX, 'left:14px;right:14px;bottom:12px;height:56px', 'R$ ' + w.rbx, 36); bt.className += ' sk-buy'; bt.inn.className += ' sk-ol2'; bt.onclick = function () { var a = sapi; if (a && a.onBuy) a.onBuy(w.id); }; c.appendChild(bt); b.appendChild(c);
    });
    b.appendChild(el('sk-paper sk-c', 'left:52px;top:536px;width:1104px;height:84px;padding:0 20px 10px;font-size:24px;letter-spacing:0;color:#4A2C13;text-align:center;background-image:' + A().paper(276, 21, 'card', 9), 'WEATHER ALSO COMES BY ITSELF NOW AND THEN, FOR FREE. THIS IS A MOCK-UP: NO ROBUX IS SPENT HERE, THE PRICES ARE A PROPOSAL.'));
  }
  var SKYSHOP = window.SKYSHOP = {
    open: function (h, a) { SKYSHOP.close(); style(); sapi = a || {}; sroot = el('sk-root'); sroot.onclick = sShut; h.appendChild(sroot); sRender(); var sg = JSON.stringify(sapi.active ? sapi.active() : null); spoll = setInterval(function () { if (!sroot) return; var n = JSON.stringify(sapi.active ? sapi.active() : null); if (n !== sg) { sg = n; sRender(); } }, 500); },
    close: function () { if (!sroot) return; clearInterval(spoll); if (sroot.parentNode) sroot.parentNode.removeChild(sroot); sroot = null; sapi = null; },
    isOpen: function () { return !!sroot; },
    test: { minFont: function () { var m = 999; (sroot || aroot) && Array.prototype.forEach.call((sroot || aroot).querySelectorAll('*'), function (e) { if (Array.prototype.some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); })) m = Math.min(m, parseFloat(getComputedStyle(e).fontSize)); }); return m; } }
  };

  // ---------- AUTO FISH
  var aroot = null, aapi = null, araf = 0;
  function aShut() { var a = aapi; try { if (a && a.snd) a.snd('ui_tap'); } catch (e) { } AUTOPASS.close(); try { if (a && a.onClose) a.onClose(); } catch (e2) { if (window.console) console.error(e2); } }
  var AUTOPASS = window.AUTOPASS = {
    open: function (h, a) {
      AUTOPASS.close(); style(); aapi = a || {}; aroot = el('sk-root'); aroot.onclick = aShut; h.appendChild(aroot);
      var b = el('sk-board', 'left:140px;top:84px;width:1000px;height:480px;background:' + A().wood(250, 120) + ' 0 0/100% 100%'), pc = document.createElement('canvas'), x, done = !!aapi.trialDone, t0 = performance.now(), y = 96, bx; b.onclick = function (e) { e.stopPropagation(); }; aroot.appendChild(b);
      head(b, 'AUTO FISH', 1000, aShut); b.appendChild(el('sk-a sk-c', 'left:52px;top:26px;height:36px;padding:0 10px 4px;font-size:24px;background:#2FCB66;color:#fff;border:4px solid #06381A', 'GAME PASS'));
      pc.width = 296; pc.height = 272; pc.className = 'sk-cv sk-a'; pc.style.cssText = 'left:52px;top:88px;width:296px;height:272px;border:4px solid #1A0E06;box-sizing:content-box'; b.appendChild(pc); x = pc.getContext('2d');
      (function loop() { if (!aroot) return; araf = requestAnimationFrame(loop); var t = performance.now() - t0, z = (t / 1600) % 1, hd; x.imageSmoothingEnabled = false; x.setTransform(4, 0, 0, 4, -800, 0); A().drawSea(x, t); hd = A().drawHero(x, t, false, 200); x.setTransform(4, 0, 0, 4, -800, 0); if (aapi.rod) A().rodH(x, aapi.rod, hd[0], hd[1], 260, 20, 47, t);
        x.globalAlpha = 1 - z; x.fillStyle = '#0A1024'; var zx = Math.round(238 + z * 5), zy = Math.round(30 - z * 9); x.fillRect(zx, zy, 4, 1); x.fillRect(zx + 2, zy + 1, 1, 1); x.fillRect(zx + 1, zy + 2, 1, 1); x.fillRect(zx, zy + 3, 4, 1); x.globalAlpha = 1; })();
      function ln(ic, html, col, sz) { var d = el('sk-ln sk-ol2', 'left:380px;right:auto;top:' + y + 'px;font-size:' + (sz || 30) + 'px;height:34px;color:' + (col || '#FFE9B8')); d.appendChild(A().icon(ic, 3)); d.insertAdjacentHTML('beforeend', '<span>' + html + '</span>'); b.appendChild(d); y += 42; }
      if (done) { ln('coin', 'AUTO CAUGHT <b>' + (aapi.fmt ? aapi.fmt(aapi.got || 0) : aapi.got) + ' DOUBLOONS</b> FOR YOU', '#FFFFFF', 34); ln('tick', 'IN ' + aapi.trial + ' CASTS, WHILE YOU DID NOTHING.'); }
      else { ln('tick', 'THE ROD CASTS AND HOOKS BY ITSELF.', '#FFFFFF', 34); ln('coin', 'YOU KEEP EVERYTHING IT CATCHES.', '#FFE27A'); }
      b.appendChild(el('sk-paper', 'left:380px;top:' + (y + 6) + 'px;width:572px;height:116px;padding:12px 16px;font-size:24px;line-height:26px;letter-spacing:0;color:#4A2C13;background-image:' + A().paper(143, 25, 'card', 5), 'AUTO HITS THE PERFECT HOOK HALF THE TIME AND NEVER POPS THE GOLDEN BUBBLE: FISHING BY HAND STAYS BETTER.'));
      if (!done) { bx = btn(F_GOLD, 'left:52px;top:376px;width:440px;height:76px', 'TRY ' + aapi.trial + ' CASTS FREE', 38); bx.id = 'tryB'; bx.inn.style.color = '#3A1A02'; bx.onclick = function () { var q = aapi; if (q && q.onTry) q.onTry(); }; b.appendChild(bx); }
      bx = btn(F_RBX, (done ? 'left:280px' : 'left:508px') + ';top:376px;width:440px;height:76px', 'GET IT · R$ ' + aapi.price, 38); bx.id = 'getB'; bx.inn.className += ' sk-ol2'; bx.onclick = function () { var q = aapi; if (q && q.onGet) q.onGet(); }; b.appendChild(bx);
      aroot.appendChild(el('sk-a sk-ol2', 'left:0;width:1280px;top:574px;text-align:center;font-size:24px;color:#C9B890', 'THIS IS A MOCK-UP: NO ROBUX IS SPENT HERE, AND THE PRICE IS A PROPOSAL.'));
    },
    close: function () { if (!aroot) return; cancelAnimationFrame(araf); if (aroot.parentNode) aroot.parentNode.removeChild(aroot); aroot = null; aapi = null; },
    isOpen: function () { return !!aroot; }
  };
})();
