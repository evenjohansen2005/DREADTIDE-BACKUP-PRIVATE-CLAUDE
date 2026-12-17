/* REVEALKIT / TIMELINE: films are BEAT SHEETS (data). D1 THE BLUEPRINT, brief 140.
   A builder writes beats { t, module, action, params } and spans { kind, t0, t1, ...params } with a moving cursor;
   the compiled timeline is plain data, so every frame is a pure function of (timeline, ms): seek(ms) works, dumps work.

   var tl = RK.TL.build(function (b) { b.add('CAM', 'shake', { mag: 6 }); b.wait('seal1', 1200); b.go(400); ... }, { waits: { seal1: 380 } });
   builder b:
     b.t                      the cursor (ms)          b.go(ms)  move it        b.at(ms)  set it
     b.add(mod, act, params, dt)   a beat at cursor + dt  (returns the beat)
     b.span(kind, dur, params, dt) a span [cursor+dt, cursor+dt+dur] (returns it; does NOT move the cursor)
     b.wait(id, autoMs)       a TAP window: the player's tap (or auto after autoMs) ends it; the cursor moves by its real length.
                              Overrides (opts.waits[id] = ms) come from real taps: rebuild with them and the rest of the film shifts.
     b.freeze(dur)            input frozen from the cursor for dur (the black screen; set pieces that flow on their own)
     b.mark(name)             a named time (for seek presets, tests, the watch sheets)
   compiled tl: { beats, spans, marks, waits, freeze, T, warnings, last(mod, act, t), all(mod, act), spanAt(kind, t), spans(kind), frozen(t), waitAt(t) }
   RULES (checked at compile, reported in tl.warnings, enforced where possible):
     THE RATCHET    an omen beat ('ACTORS','shoal'|'shadow'|'flee') must carry params.certain === true, else it is DROPPED.
     SYMMETRY       a seal 'strain' beat must not carry the outcome (params.outcome/to are removed and reported): the charge cannot know.
     FLASH GUARD    at most 3 'IMPACT' flash beats in any 1000 ms; extras are demoted to outline flashes (params.demoted = true). */
(function () {
  'use strict';
  var RK = window.RK = window.RK || {};
  var TL = RK.TL = {};
  TL.build = function (fn, opts) {
    opts = opts || {}; var over = opts.waits || {};
    var beats = [], spans = [], marks = {}, waits = [], freeze = [], warnings = [], seq = 0;
    var b = {
      t: 0,
      go: function (ms) { b.t += ms; return b; },
      at: function (ms) { b.t = ms; return b; },
      add: function (mod, act, params, dt) { var x = { t: Math.round(b.t + (dt || 0)), module: mod, action: act, params: params || {}, i: seq++ }; beats.push(x); return x; },
      span: function (kind, dur, params, dt) { var s = params || {}; s.kind = kind; s.t0 = Math.round(b.t + (dt || 0)); s.t1 = s.t0 + Math.round(dur); spans.push(s); return s; },
      wait: function (id, auto, demo) { var real = over[id] !== undefined ? over[id] : (opts.demoTap !== undefined && demo !== false ? Math.min(auto, opts.demoTap) : auto);
        var w = { id: id, t0: Math.round(b.t), auto: auto, real: Math.round(real), tapped: over[id] !== undefined }; waits.push(w); b.t += real; return w; },
      freeze: function (dur, dt) { freeze.push([Math.round(b.t + (dt || 0)), Math.round(b.t + (dt || 0) + dur)]); },
      mark: function (name, dt) { marks[name] = Math.round(b.t + (dt || 0)); },
      lastAdded: function (mod, act) { for (var i = beats.length - 1; i >= 0; i--) if (beats[i].module === mod && beats[i].action === act) return beats[i]; return null; }
    };
    fn(b);
    /* THE RATCHET */
    beats = beats.filter(function (x) {
      if (x.module === 'ACTORS' && /^(shoal|shadow|flee)$/.test(x.action) && x.params.certain !== true) { warnings.push('RATCHET: dropped an uncertain omen ' + x.action + ' at ' + x.t); return false; }
      return true;
    });
    /* SYMMETRY: the strain cannot carry the outcome */
    beats.forEach(function (x) { if (x.module === 'SEALS' && x.action === 'strain') ['outcome', 'to', 'climb'].forEach(function (k) { if (k in x.params) { delete x.params[k]; warnings.push('SYMMETRY: removed ' + k + ' from a strain at ' + x.t); } }); });
    beats.sort(function (a, c) { return a.t - c.t || a.i - c.i; });
    spans.sort(function (a, c) { return a.t0 - c.t0; });
    /* FLASH GUARD */
    /* a two-tone frame is TWO brightness flips (on and off); a veil one. At most 3 flips in any 1000 ms: a later frame is demoted to an outline flash */
    var fl = beats.filter(function (x) { return x.module === 'IMPACT' && (x.action === 'frame' || x.action === 'flash'); }), wt = function (x) { return x.action === 'frame' ? 2 : 1; };
    for (var i = 0; i < fl.length; i++) { var n = wt(fl[i]); for (var j = 0; j < i; j++) if (!fl[j].params.demoted && fl[i].t - fl[j].t < 1000) n += wt(fl[j]); if (n > 3) { fl[i].params.demoted = true; warnings.push('FLASH GUARD: demoted a flash at ' + fl[i].t); } }
    var T = b.t; beats.forEach(function (x) { T = Math.max(T, x.t); }); spans.forEach(function (s) { T = Math.max(T, s.t1); });
    var idx = {}; beats.forEach(function (x) { var k = x.module + '.' + x.action; (idx[k] = idx[k] || []).push(x); (idx[x.module] = idx[x.module] || []).push(x); });
    var sidx = {}; spans.forEach(function (s) { (sidx[s.kind] = sidx[s.kind] || []).push(s); });
    var tl = {
      beats: beats, spans: spans, marks: marks, waits: waits, freeze: freeze, T: T, warnings: warnings, end: b.t,
      all: function (mod, act) { return idx[act ? mod + '.' + act : mod] || []; },
      last: function (mod, act, t) { var L = idx[act ? mod + '.' + act : mod] || [], r = null; for (var k = 0; k < L.length; k++) { if (L[k].t <= t) r = L[k]; else break; } return r; },
      next: function (mod, act, t) { var L = idx[act ? mod + '.' + act : mod] || []; for (var k = 0; k < L.length; k++) if (L[k].t > t) return L[k]; return null; },
      spans: function (kind) { return sidx[kind] || []; },
      spanAt: function (kind, t) { var L = sidx[kind] || [], r = null; for (var k = 0; k < L.length; k++) if (L[k].t0 <= t && t < L[k].t1) r = L[k]; return r; },
      lastSpan: function (kind, t) { var L = sidx[kind] || [], r = null; for (var k = 0; k < L.length; k++) { if (L[k].t0 <= t) r = L[k]; else break; } return r; },
      frozen: function (t) { for (var k = 0; k < freeze.length; k++) if (t >= freeze[k][0] && t < freeze[k][1]) return true; return false; },
      waitAt: function (t) { for (var k = 0; k < waits.length; k++) if (t >= waits[k].t0 && t < waits[k].t0 + waits[k].real) return waits[k]; return null; },
      /* the beat sheet as a table for tools and REVEAL.beats() */
      table: function () { return beats.map(function (x) { return { t: x.t, module: x.module, action: x.action, params: x.params }; }); }
    };
    return tl;
  };
  /* HIT-STOP as time remap: world time stands still inside a stop [s, s+ms) and then snaps back to real time
     (no lag accumulates, so every beat stays where the sheet put it; the snap itself reads as the impact) */
  TL.warp = function (tl, t) {
    var L = tl.all('IMPACT', 'hitstop');
    for (var k = 0; k < L.length; k++) { var s = L[k].t, d = L[k].params.ms || 100; if (t > s && t < s + d) return s; }
    return t;
  };
})();
