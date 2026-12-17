/* TIDE: the grade reveal "THE TIDE" (owner 278) as ONE call, for chest2 or any page.
   <script src=".../temper-fable/tide.js"></script>   (it loads core.js + v1.js, the font and the art from its own folder; nothing else is needed)

   var h = TIDE.play(host, opts, onDone)
     host   : an element (a 1280x720 canvas is put inside it, sized 100% x 100%, pixelated) or a <canvas> (used as it is, set to 1280x720)
     opts   : { rarity: 0..6 (COMMON..CALAMITY: picks the weapon sprite and colours), grade: 0..6 (F..S, the result, already rolled),
                power: the weapon's POWER at its final grade (optional; default = the lab table), name: weapon name (optional),
                title: false to drop the 0.5 s "THE GRADE" banner, header: false to drop the rarity + name line, hold: ms to hold the result (optional), seed }
     onDone : called once when the film is over, with { rarity, grade, letter, power, dur }
   returns { dur (ms, 0 until loaded), canvas, stop() }.   TIDE.preload(cb) loads everything ahead of time.   TIDE.duration(opts) -> ms (after preload).
   The outcome is never decided here: grade comes in, the film only tells it. No sound. */
(function () {
  'use strict';
  var me = document.currentScript, base = me ? me.src.replace(/[^\/]*$/, '') : '', state = 0, waiting = [], canvas = null;
  function script(src, cb) { var s = document.createElement('script'); s.src = base + src; s.onload = cb; s.onerror = function () { console.error('TIDE: cannot load ' + src); }; document.head.appendChild(s); }
  function boot(cb) { if (state === 2) { cb(); return; } waiting.push(cb); if (state === 1) return; state = 1;
    function go() { var T = window.TEMPER; T.base = base; try { var ff = new FontFace('Jersey 25', 'url(' + base + 'art/jersey25.woff2)'); document.fonts.add(ff); ff.load(); } catch (e) { }
      canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 720; T.init(canvas, function () { state = 2; waiting.splice(0).forEach(function (f) { f(); }); }); }
    if (window.TEMPER && window.TEMPER.variants[1] && window.TEMPER.U) { if (window.TEMPER.ready) { state = 2; waiting.splice(0).forEach(function (f) { f(); }); } else go(); }
    else script('core.js', function () { script('v1.js', go); }); }
  function norm(o) { o = o || {}; return { v: 1, rarity: o.rarity, grade: o.grade, seed: o.seed, power: o.power, name: o.name, noTitle: o.title === false, noHeader: o.header === false, hold: o.hold }; }
  window.TIDE = {
    preload: function (cb) { boot(cb || function () { }); },
    duration: function (opts) { if (state !== 2) return 0; var T = window.TEMPER, C = norm(opts); var r = T.play(C); T.stop(); return Math.round(r.dur); },
    play: function (host, opts, onDone) { var h = { dur: 0, canvas: null, stop: function () { stopped = true; if (window.TEMPER) window.TEMPER.stop(); } }, stopped = false;
      boot(function () { if (stopped) return; var T = window.TEMPER, out, og, o = norm(opts);
        if (host && host.tagName === 'CANVAS') { out = host; out.width = 1280; out.height = 720; } else { out = document.createElement('canvas'); out.width = 1280; out.height = 720; out.style.cssText = 'display:block;width:100%;height:100%;image-rendering:pixelated'; host.appendChild(out); }
        h.canvas = out; og = out.getContext('2d'); og.imageSmoothingEnabled = false;
        /* the engine draws on its own canvas; copy each frame across (one drawImage, no read-back) */
        var alive = true; (function copy() { if (!alive || stopped) return; og.drawImage(canvas, 0, 0); requestAnimationFrame(copy); })();
        o.onDone = function () { og.drawImage(canvas, 0, 0); alive = false; var gi = Math.max(0, Math.min(6, o.grade === undefined ? 6 : o.grade)); if (onDone) onDone({ rarity: o.rarity, grade: gi, letter: 'FEDCBAS'[gi], power: h.power, dur: h.dur }); };
        var r = T.play(o); h.dur = Math.round(r.dur); h.power = r.power; }); return h; } };
})();
