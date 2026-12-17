/* seeded random (mulberry32) so every staged run is the same run; ?seed=N picks another run */
(function () { var m = /[?&]seed=(\d+)/.exec(location.search), a = m ? +m[1] : 7;
  Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
/* the page's own rAF loops never run: the director (stage.js) steps the fight through SLICE.test.adv, so time moves only on GP.seek */
window.GP_RAF = []; window.requestAnimationFrame = function (f) { window.GP_RAF.push(f); return window.GP_RAF.length; };
