/* SKILLS page, lab: plays one of the fight's own card clips (the same clip key, the same SPLIT kit the fight uses) with the fight's card
   numbers, frame by frame, so record.js can turn it into the preview film for the skills page. Nothing in the fight folder is edited.
   window.REC = { ready, load(key, o) -> {real, hits, dies}, seek(ms) }.  o = { power, spread, pct, n (crowd size), hp (target HP) } */
(function () {
  'use strict';
  var E = window.DJ, S = window.SPLIT, cur = null;
  var CROWD = ['m1_brawler', 'm1_powder', 'm1_swinger', 'm1_keg'];
  window.REC = { ready: false,
    load: function (key, o) {
      var crowd = []; for (var i = 0; i < (o.n || 0); i++) crowd.push({ id: CROWD[i % CROWD.length], tier: i % 2 ? 'fodder' : 'regular', hp: i % 2 ? 60 : 220 });
      var opt = { mode: 'auto', power: o.power, spread: o.spread, pct: o.pct, bars: false, tag: false, counter: false, crowdDeath: 'same', crit: 0,
        target: { id: 'm1_gunner', tier: 'regular', max: 220, hp: o.hp || 220 }, crowd: crowd, hero: { hp: 1000, max: 1000 } };
      cur = S.build(key, opt); var cl = cur.clip, op = cl.paint; cl.count = null; cl.coins = null; if (o.nonum) { cl.nums = []; cl.words = []; }   /* v2: like the fight, no clip numbers (the page shows the card's number) */ (cl.nums || []).forEach(function (q) { if (+q.to > o.power * 2 || +q.v > o.power * 2) { q.v = String(o.power); q.to = o.power; q.from = Math.min(q.from || 0, o.power); } });   /* a number the kit did not rescale (skyfire's 9999) shows the card's power */   /* as the fight does: the clip's own count-up (9999) is not the card's number */
       cl.paint = function (X, g, t, layer, ox, oy) { if (layer === 'hud') return; if (op) op.call(cl, X, g, t, layer, ox, oy); };   /* as the fight does: the kit's own plates and bars are not drawn */
      E.S.list = [cur.key]; E.S.idx = 0; E.setClip(cur.key); E.S.paused = true; E.S.t = 0; E.draw();
      var t = cur.enemies[0]; return { real: cur.real, dur: cur.clip.realDur(), hits: t.ev.length, dies: !!t.dies, hpEnd: t.hpEnd, killed: cur.killed, overkill: cur.overkill };
    },
    seek: function (ms) { E.S.paused = true; E.S.t = ms; E.draw(); }
  };
  window.PEOPLE.ready(function () { if (window.M1CAST) M1CAST.install(); E.boot(function () { E.S.paused = true; window.REC.ready = true; }); });
})();
