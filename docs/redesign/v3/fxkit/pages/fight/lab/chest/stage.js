/* STAGE: the three staging modes of a chest reveal ON THE REAL FIGHT PAGE (Opus 5.5, 2026-12-15; brainstorm 60 section 2; his entry 158).
   The HUD bars are cut from a screenshot of the real fight page (slice2 ?loot=1&boss=1): stage-hud-top.png (y 0-112), stage-hud-bottom.png (y 508-720).
   THE PLAY BAND is y 110-510 (400 px); the deck line is y ~500; the captain is ~116 px tall.
   Modes:  'band'   IN-BAND: the fight goes on, the HUD stays, the reveal lives in the band (Regular chest, COMMON-RARE).
           'hold'   HOLD: the next wave waits, the HUD dims to 40%, a soft vignette on the band (Gold/Diamond/Ruby, EPIC-LEGENDARY).
           'cinema' CINEMA: the HUD slides off (top up 112 px, bottom down 212 px), 40 px letterbox bars, camera push-in 1.15x (Deep-Sea, Kraken's, storms, MYTHICAL, CALAMITY).
   API: STAGE.load(done); STAGE.BAND; STAGE.k(mode, msSinceModeStart) -> 0..1 eased (250 ms in);
        STAGE.camera(ctx, mode, k) BEFORE drawing the scene (call ctx.restore() after the scene);
        STAGE.over(ctx, mode, k) AFTER the scene (draws the HUD, dim, bars). */
(function () {
  'use strict';
  var top = new Image(), bot = new Image(), n = 0;
  var BAND = { y0: 110, y1: 510, deckY: 500, cx: 640, captainH: 116 };
  function load(done) {
    var base = (document.currentScript && document.currentScript.src) || '';
    function one() { if (++n === 2 && done) done(); }
    top.onload = one; bot.onload = one; top.onerror = one; bot.onerror = one;
    var dir = location.pathname.replace(/[^/]*$/, '');
    top.src = dir + 'stage-hud-top.png'; bot.src = dir + 'stage-hud-bottom.png';
  }
  function eo(t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); }
  function k(mode, ms) { return mode === 'band' ? 0 : eo(ms / 250); }
  function camera(ctx, mode, kk) {
    ctx.save();
    if (mode === 'cinema') { var s = 1 + 0.15 * kk; ctx.translate(640, 330); ctx.scale(s, s); ctx.translate(-640, -330); }
  }
  function over(ctx, mode, kk) {
    if (mode === 'hold') {
      var g = ctx.createRadialGradient(640, 330, 180, 640, 330, 720);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,6,16,' + (0.45 * kk) + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 110, 1280, 400);
    }
    var a = mode === 'hold' ? 1 - 0.6 * kk : 1;
    var dyT = mode === 'cinema' ? -112 * kk : 0, dyB = mode === 'cinema' ? 212 * kk : 0;
    ctx.save(); ctx.globalAlpha = a;
    if (top.complete && top.naturalWidth) ctx.drawImage(top, 0, Math.round(dyT));
    if (bot.complete && bot.naturalWidth) ctx.drawImage(bot, 0, 508 + Math.round(dyB));
    ctx.restore();
    if (mode === 'cinema' && kk > 0) {
      var h = Math.round(40 * kk); ctx.fillStyle = '#05060c';
      ctx.fillRect(0, 0, 1280, h); ctx.fillRect(0, 720 - h, 1280, h);
    }
  }
  window.STAGE = { load: load, BAND: BAND, k: k, camera: camera, over: over, modes: ['band', 'hold', 'cinema'] };
})();
