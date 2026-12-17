/* PEOPLE: every person and monster of the game, drawn from data. One file to include; it loads the builder (shared/builder/*.js) by itself.
   Read shared/PEOPLE-NOTES.md (two minutes). In short:
     <script src="../shared/state.js"></script><script src="../shared/people.js"></script>
     PEOPLE.ready(function () {
       var me = PEOPLE.avatar();                        // from window.PLAYER.look and window.PLAYER.gear; or PEOPLE.avatar(look, gear)
       var foe = PEOPLE.enemy('recruit'), boss = PEOPLE.boss('brasswick');
       PEOPLE.draw(ctx, me, x, y, { size: 'stage', anim: 'idle', tick: t });      // x, y = the point between the feet, in the canvas's own pixels
     });
   Sizes: 'stage' (the fight figure, 58 art px tall), 'small' (the hall figure, 27 art px tall), 'bust' (a 28 x 28 crop of the head).
   One art pixel = k canvas pixels (default 1: draw on a 320 x 180 scene canvas that the page shows at 4x; small figures on a 640 x 360 one at 2x). */
(function () {
  'use strict';
  var P = window.PEOPLE = { loaded: false, errors: [] }, waiting = [], here = (document.currentScript && document.currentScript.src || '').replace(/people\.js.*$/, '') + 'builder/';
  var FILES = ['maker.js', 'stamps.js', 'art.js', 'pd_art.js', 'rig.js', 'data.js', 'boss.js', 'chibi.js'];
  P.ready = function (fn) { if (P.loaded) fn(P); else waiting.push(fn); };
  function load(i) { if (i >= FILES.length || (i === 0 && window.RIG && window.CHIBI)) return boot(); var s = document.createElement('script'); s.src = here + FILES[i]; s.onload = function () { load(i + 1); }; s.onerror = function () { P.errors.push('could not load ' + FILES[i]); }; document.head.appendChild(s); }
  var OLD = { vest_red: 'salvager', vest: 'salvager', cutlass: 'brasscut', spiky: 'gale', black: 'hblack', brown: 'hbrown', blond: 'hblond', white: 'hwhite' };   // ids older pages wrote into PLAYER
  function fix(v) { return OLD[v] || v; }
  function boot() {
    var R = window.RIG, M = window.MAKER, C = window.CHIBI;
    P.LOOK = R.LOOK; P.ANIMS = ['idle', 'attack', 'cast', 'hit', 'victory', 'defeated', 'walkin', 'windup', 'stagger', 'getup', 'crouch', 'dash', 'jump', 'fall', 'land', 'downslash', 'palm', 'flurry_a', 'flurry_b', 'flurry_c', 'hurt_air', 'tumble']; P.SMALL = Object.keys(C.POSES); P.STYLES = R.STYLES; P.ITEMS = R.ITEMS; P.RARITY = R.RARCOL;
    P.enemies = R.FOES.map(function (f) { return { id: f.id, name: f.name, family: f.fam }; }); P.bosses = [{ id: 'brasswick', name: R.BOSS.name, phases: 2 }, { id: 'leviathan', name: R.BOSSB.name, phases: 1 }]; P.crew = R.CREW.map(function (c) { return { id: c.id, name: c.name, role: c.role }; });
    function handle(rc, kind, id) { return { rc: rc, kind: kind, id: id, name: rc.name || id }; }
    /* the player: look = { hair, hairColor, skin, face, colorA, colorB } (names from PEOPLE.LOOK, or numbers); gear = { hat, coat (or top), boots, trinket, weapon, aura }: item ids or null */
    P.avatar = function (look, gear, more) { var pl = window.PLAYER || {}, lk = Object.assign({}, look || pl.look), g = {}, src = gear || pl.gear || {}, k; for (k in lk) lk[k] = fix(lk[k]); if (lk.hairCol && !lk.hairColor) lk.hairColor = lk.hairCol; for (k in src) g[k] = fix(src[k]); var rc = R.fromLook(lk, g); if (more) for (k in more) rc[k] = more[k]; return handle(rc, 'avatar', 'you'); };
    P.enemy = function (id) { var f = R.FOE[id]; if (!f) { P.errors.push('no enemy ' + id); f = R.FOES[0]; } return handle(f, 'enemy', f.id); };
    P.boss = function (id, phase) { var b = id === 'leviathan' ? R.BOSSB : phase === 2 ? R.BOSS2 : R.BOSS; if (id !== 'leviathan' && id !== 'brasswick') P.errors.push('no boss ' + id); return handle(b, 'boss', b.id); };
    P.crewmate = function (id) { var c = R.CREW.filter(function (x) { return x.id === id; })[0] || R.CREW[0]; return handle(c, 'crew', c.id); };
    P.random = function (seed) { return handle(R.fromLook(R.randomLook(seed)), 'avatar', 'r' + seed); };
    /* how long an animation is, in ticks (10 ticks a second on the stage, 5 in the hall) */
    P.len = function (h, anim) { var n = 0; R.anim(h.rc, anim || 'idle').forEach(function (f) { n += f.hold; }); return n; };
    /* THE TELL: an attack starts with ticks in which the weapon (fist, foot, jaw) is WHITE: { from: 0, ticks: 4, strike: 4 }. The fight's one rule: tap when it is white. */
    P.tell = function (h) { var n = 0, fs = R.anim(h.rc, 'attack'); fs.forEach(function (f) { if (f.pose.white) n += f.hold; }); return { from: 0, ticks: n, strike: n }; };
    P.isWhite = function (h, tick) { var fs = R.anim(h.rc, 'attack'); return !!fs[R.frameAt(fs, tick, false)].pose.white; };
    /* draw. o = { size: 'stage' | 'small' | 'bust', anim, tick, flip, k (canvas px per art px), finish, noAura, white: 0..1 (tint toward a white fill with a white outline), trail: '#rrggbb' (attack and cast streaks in this colour, and no white tell), noWeapon: true (no weapon in the hands for this draw) }. An unknown anim is idle. Returns the frame (frame.info.hand, .head: art px from x, y) */
    P.draw = function (ctx, h, x, y, o) { o = o || {}; var k = o.k || 1; ctx.imageSmoothingEnabled = false;
      try {
        if (o.size === 'small') return C.draw(ctx, h.rc, C.POSES[o.anim] ? o.anim : 'idle', o.tick || 0, x, y, k, { flip: o.flip });
        if (o.size === 'bust') { var fr = R.still(h.rc), cv = M.paint(fr), hx = Math.round(fr.ox + fr.info.head[0]), hy = Math.round(fr.oy + fr.info.head[1]); ctx.drawImage(cv, hx - 14, hy - 17, 28, 28, x, y, 28 * k, 28 * k); return fr; }
        var an = P.ANIMS.indexOf(o.anim) >= 0 ? o.anim : 'idle', rc2 = h.rc, tk = o.tick || 0, wh = Math.max(0, Math.min(1, +o.white || 0)), f0 = null, sil = null;
        if (o.trail && /^#[0-9a-fA-F]{6}$/.test(o.trail)) { rc2 = {}; for (var kk in h.rc) rc2[kk] = h.rc[kk]; rc2.trailM = o.trail; rc2.noTell = 1; }      // a mate's streaks in the mate's colour; no white tell on a mate
        if (o.noWeapon) { var rc3 = {}; for (var k3 in rc2) rc3[k3] = rc2[k3]; rc3.noWpn = 1; rc2 = rc3; }      // the weapon (and an off-hand weapon) put away for this draw: fruit casts
        if (an === 'walkin' || an === 'tumble') tk = tk % P.len({ rc: rc2 }, an);
        if (wh > 0) { var fs = R.anim(rc2, an, { flip: o.flip }); f0 = fs[R.frameAt(fs, tk, an === 'idle')].fr; var cv0 = M.paint(f0); sil = document.createElement('canvas'); sil.width = cv0.width; sil.height = cv0.height; var sx = sil.getContext('2d'); sx.drawImage(cv0, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#ffffff'; sx.fillRect(0, 0, sil.width, sil.height);
          var X0 = Math.round(x - f0.ox * k), Y0 = Math.round(y - f0.oy * k); ctx.save(); ctx.globalAlpha = Math.min(1, wh * 1.6); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { ctx.drawImage(sil, X0 + d[0] * k, Y0 + d[1] * k, sil.width * k, sil.height * k); }); ctx.restore(); }
        var out = R.draw(ctx, rc2, an, tk, x, y, k, { flip: o.flip, finish: o.finish, noAura: o.noAura, st: o.tick || 0 });
        if (sil) { ctx.save(); ctx.globalAlpha = wh; ctx.drawImage(sil, Math.round(x - f0.ox * k), Math.round(y - f0.oy * k), sil.width * k, sil.height * k); ctx.restore(); }
        return out;
      } catch (e) { P.errors.push(String(e && e.message || e)); return null; } };
    /* a ready canvas (for a list row or a card): the figure stands on the bottom middle */
    P.canvas = function (h, o) { o = o || {}; var sz = o.size || 'stage', big = h.rc.rig || (h.rc.scale || 1) > 1.2, w = sz === 'small' ? 40 : sz === 'bust' ? 28 : big ? 300 : 112, ht = sz === 'small' ? 38 : sz === 'bust' ? 28 : big ? 240 : 92, k = o.k || 1, c = document.createElement('canvas'); c.width = w * k; c.height = ht * k; c.style.imageRendering = 'pixelated';
      var g = c.getContext('2d'); if (sz === 'bust') P.draw(g, h, 0, 0, o); else P.draw(g, h, Math.round(w * k / 2), (ht - 4) * k, o); return c; };
    /* robot hooks */
    P.test = { errors: P.errors, ids: function () { return { enemies: P.enemies.map(function (e) { return e.id; }), bosses: ['brasswick', 'leviathan'], items: Object.keys(R.ITEMS), look: R.LOOK }; },
      drawAll: function () { var c = document.createElement('canvas'); c.width = 320; c.height = 240; var g = c.getContext('2d'), n = 0, e0 = P.errors.length; [P.avatar()].concat(P.enemies.map(function (e) { return P.enemy(e.id); })).forEach(function (h) { P.ANIMS.forEach(function (a) { if (P.draw(g, h, 160, 200, { anim: a, tick: 1 })) n++; }); P.SMALL.forEach(function (a) { if (P.draw(g, h, 160, 200, { size: 'small', anim: a })) n++; }); P.draw(g, h, 0, 0, { size: 'bust' }); }); return { drawn: n, errors: P.errors.slice(e0) }; } };
    P.loaded = true; waiting.forEach(function (fn) { try { fn(P); } catch (e) { P.errors.push(String(e)); } }); waiting = [];
  }
  load(0);
})();
