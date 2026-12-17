/* clock.js (trailer/fishing): a VIRTUAL CLOCK so the copied fishing page plays frame-exact. Loaded before everything else.
   requestAnimationFrame callbacks are queued and only run when CLOCK.step(ms) is called; performance.now / Date.now read the virtual time;
   Math.random is seeded (mulberry32), so the same steps always give the same pictures. */
(function () {
  'use strict';
  var seed = 20261216;
  function rnd() { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  Math.random = rnd;
  var vt = 0, q = [], id = 0, d0 = 1797300000000;
  var realNow = performance.now.bind(performance);
  performance.now = function () { return vt; };
  Date.now = function () { return d0 + vt; };
  window.requestAnimationFrame = function (cb) { q.push(cb); return ++id; };
  window.cancelAnimationFrame = function () {};
  window.CLOCK = {
    now: function () { return vt; }, realNow: realNow,
    reseed: function (s) { seed = s; },
    step: function (ms) { vt += ms; var c = q; q = []; for (var i = 0; i < c.length; i++) c[i](vt); }
  };
})();
