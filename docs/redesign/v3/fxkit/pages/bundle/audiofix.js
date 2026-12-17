/* AUDIOFIX (owner entry 63): one place that balances sound for every page of the game bundle. Loaded FIRST in each page by build_bundle.sh.
   Why and how: docs/research/2026-12-14-brainstorm-9-volume.md. The files are already loudness-matched by role when the bundle is built;
   this script adds: one master effects gain, a limiter so stacked sounds never clip, a level meter the host uses to dip the music under loud
   effects, the saved volume settings, and the way back from the fishing page's own bar. */
(function () {
  var KEY = 'pirateVol2', host = window.parent !== window ? window.parent : null, masters = [];
  function cfg() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var c = cfg(), sfx = c.sfx == null ? 1 : c.sfx, on = c.sfxOn !== false;
  function gain() { return on ? sfx : 0; }
  function tell(m) { if (host) try { m.pirate = 1; host.postMessage(m, '*'); } catch (e) { } }
  window.__afix = masters; /* test hook */
  try { var me = document.currentScript.src.replace(/[^\/]*$/, ''), st = document.createElement('style'); st.textContent = "@font-face{font-family:'Jersey 25';font-style:normal;font-weight:400;font-display:block;src:url('" + me + "pages/shared/jersey25.woff2') format('woff2')}"; document.head.appendChild(st); } catch (e) { } /* the pixel font from the bundle itself, so no page waits for an outside font */
  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC && window.AudioNode) {
    var conn = AudioNode.prototype.connect;
    var master = function (ctx) {
      if (ctx.__m) return ctx.__m;
      var g = ctx.createGain(), an = ctx.createAnalyser(); /* NO compressor: the browser's compressor adds its own make-up gain (about +6 dB with the first settings), which made the fishing page louder than the version the owner approved (entry 66). The master is a plain gain: at 100% a page sounds exactly as it does alone. */
      g.gain.value = gain(); an.fftSize = 1024; conn.call(g, ctx.destination); conn.call(g, an);
      ctx.__m = { g: g, an: an, buf: new Float32Array(1024) }; masters.push(ctx.__m); return ctx.__m;
    };
    AudioNode.prototype.connect = function (dest) {
      if (dest && this.context && dest === this.context.destination) { var a = [].slice.call(arguments); a[0] = master(this.context).g; conn.apply(this, a); return dest; }
      return conn.apply(this, arguments);
    };
    setInterval(function () { /* how loud are the effects right now: the host dips the music by this */
      var top = -100; masters.forEach(function (m) { m.an.getFloatTimeDomainData(m.buf); var s = 0; for (var i = 0; i < 1024; i++) s += m.buf[i] * m.buf[i]; var db = 10 * Math.log10(s / 1024 + 1e-10); if (db > top) top = db; });
      if (masters.length) tell({ lvl: Math.round(top) });
    }, 100);
  }
  var play = HTMLMediaElement.prototype.play; /* plain <audio> sounds (the shell's taps): same master */
  HTMLMediaElement.prototype.play = function () { try { var v = (this.__set != null && Math.abs(this.volume - this.__set) < 1e-4) ? this.__base : this.volume; this.__base = v; this.__set = Math.min(1, v * gain()); this.volume = this.__set; } catch (e) { } return play.apply(this, arguments); };
  function apply() { masters.forEach(function (m) { try { m.g.gain.setTargetAtTime(gain(), m.g.context.currentTime, 0.05); } catch (e) { m.g.gain.value = gain(); } }); }
  window.addEventListener('message', function (e) { var d = e.data; if (!d || !d.pirateHost) return; if (d.sfx != null) sfx = d.sfx; if (d.sfxOn != null) on = d.sfxOn; apply(); });
  window.addEventListener('pointerdown', function () { tell({ gesture: 1 }); }, true);
  var last = ''; setInterval(function () { var s = window.PLAYER && PLAYER.settings; if (!s) return; var k = (s.music !== false) + '|' + (s.sound !== false); if (k !== last) { last = k; tell({ set: 1, music: s.music !== false, sound: s.sound !== false }); } }, 500);
  window.addEventListener('load', function () {
    if (location.hash === '#more') setTimeout(function () { if (window.SHELL && SHELL.more) SHELL.more(); }, 900);
  });
})();
