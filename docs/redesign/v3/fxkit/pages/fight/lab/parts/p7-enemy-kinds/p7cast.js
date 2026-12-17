/* P7 ENEMY KINDS: size tiers of the m1 swarm cast (../../swarm/m1-enemies/m1_cast.js, loaded, never edited).
   A TIER IS A SIZE: fodder is drawn at 0.8, regulars at 1.0, elites/mini-bosses at 1.15, the boiler at 1.25. Copies are added to RIG.FOES at run time. */
(function () {
  'use strict';
  var D = [
    // [new id, m1 id, scale, extra]
    ['p7_grunt', 'm1_grunt', 0.8], ['p7_tin', 'm1_tin', 0.8], ['p7_kelp_s', 'm1_kelp', 0.8], ['p7_kelp_xs', 'm1_kelp', 0.66],
    ['p7_powder', 'm1_powder', 0.85], ['p7_brawler_s', 'm1_brawler', 0.8], ['p7_kelp', 'm1_kelp', 1.0],
    ['p7_quarter', 'm1_quarter', 1.15], ['p7_captain', 'm1_captain', 1.12], ['p7_boiler', 'm1_furnace', 1.25 / 1.2],
    ['p7_gold', 'm1_grunt', 0.85, { skin: '#E0A630', hair: ['fin', '#FFD23C'], bottom: { c: '#B07A1C', len: .5, sash: 'gold' }, weapon: null, st: 'carry' }],
    ['p7_drum', 'm1_keg', 1.0, { weapon: null, st: 'carry' }],
    ['p7_hermit', 'm1_hermit', 1.0], ['p7_barnacle', 'm1_barnacle', 1.05]
  ];
  var done = false;
  function install() {
    if (done) return; done = true; var R = window.RIG, C = window.M1CAST; if (!R || !C) return;
    C.install();
    D.forEach(function (d) {
      var b = R.FOE[d[1]] || C.byId(d[1]); if (!b) return; var o = {}, k;
      for (k in b) o[k] = b[k]; if (d[3]) for (k in d[3]) o[k] = d[3][k];
      o.id = d[0]; o.scale = (b.scale || 1) * d[2]; o.prop = o.prop || {}; o.stance = o.stance || {};
      if (!R.FOE[o.id]) { R.FOES.push(o); R.FOE[o.id] = o; }
    });
  }
  window.P7CAST = { install: install, ids: D.map(function (d) { return d[0]; }) };
})();
