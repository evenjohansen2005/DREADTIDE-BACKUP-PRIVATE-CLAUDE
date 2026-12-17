/* REVEALKIT TIMELINE (d3). A film is a BEAT SHEET: data, not code.
   beat = { id, t (ms from start), d (ms), m (module), a (action), p (params) }.
   RK.TL.builder() -> B:  B.add(m, a, d, p, o)  appends a beat at the cursor (o.at = absolute time, o.keep = do not move the cursor,
                          o.after = extra ms the cursor moves past the beat end; negative overlaps the next beat);
                          B.gap(ms) moves the cursor; B.mark(name) remembers the cursor; B.now(); B.done() -> plan.
   plan.on(t, m, a)    every beat of module m (and action a) that is running at t: [{ b, age, u }]   (u = age / d, 0..1)
   plan.last(t, m, a)  the newest beat of m/a that has started by t, with age (or null)
   plan.all(m, a)      every such beat
   plan.frozen(t)      true inside an input-freeze window (taps are ignored: "the moment owns you")
   plan.check()        the rules, as a list of problems (empty = clean):
                       THE RATCHET   every omen/promise beat (p.promise = tier) is followed by that tier's set piece;
                       SYMMETRY      no charge beat carries its outcome (p has no 'to'/'delta'/'climb'): the charge cannot look different;
                       FALSE ENDING  a settle that jolts sits between two real climbs.
   Waits (taps): a beat with a: 'wait' has p.auto (ms). The page rebuilds the plan with waits[id] = the real wait when the player taps,
   so every frame stays a pure function of (plan, t) and seek(ms) is exact. */
(function () {
  'use strict';
  var RK = window.RK = window.RK || {};
  function Plan(beats) {
    this.beats = beats.slice().sort(function (a, b) { return a.t - b.t || a.seq - b.seq; });
    var d = 0; this.beats.forEach(function (b) { d = Math.max(d, b.t + b.d); }); this.dur = d;
    this.idx = {}; var self = this; this.beats.forEach(function (b) { (self.idx[b.m] = self.idx[b.m] || []).push(b); });
    this.marks = {};
  }
  Plan.prototype.on = function (t, m, a) {
    var L = this.idx[m] || [], out = [];
    for (var i = 0; i < L.length; i++) { var b = L[i]; if ((a === undefined || b.a === a) && t >= b.t && t < b.t + b.d) out.push({ b: b, age: t - b.t, u: (t - b.t) / Math.max(1, b.d) }); }
    return out;
  };
  Plan.prototype.last = function (t, m, a) {
    var L = this.idx[m] || [], best = null;
    for (var i = 0; i < L.length; i++) { var b = L[i]; if ((a === undefined || b.a === a) && b.t <= t && (!best || b.t >= best.t)) best = b; }
    return best ? { b: best, age: t - best.t, u: (t - best.t) / Math.max(1, best.d) } : null;
  };
  Plan.prototype.all = function (m, a) { return (this.idx[m] || []).filter(function (b) { return a === undefined || b.a === a; }); };
  Plan.prototype.get = function (id) { for (var i = 0; i < this.beats.length; i++) if (this.beats[i].id === id) return this.beats[i]; return null; };
  Plan.prototype.frozen = function (t) { return this.on(t, 'input', 'freeze').length > 0; };
  Plan.prototype.check = function () {
    var probs = [], self = this;
    this.all('actors').forEach(function (b) {
      if (b.p && b.p.promise !== undefined) {
        var ok = self.all('tier').some(function (s) { return s.p.to >= b.p.promise && s.t > b.t; });
        if (!ok) probs.push('RATCHET: omen at ' + b.t + ' promises tier ' + b.p.promise + ' but no such step follows');
      }
    });
    this.all('seal', 'charge').forEach(function (b) { ['to', 'delta', 'climb', 'outcome'].forEach(function (k) { if (b.p && k in b.p) probs.push('SYMMETRY: charge ' + b.id + ' carries ' + k); }); });
    this.all('chest', 'jolt').forEach(function (b) {
      var before = self.all('tier').some(function (s) { return s.t < b.t; }), after = self.all('tier').some(function (s) { return s.t > b.t; });
      if (!before || !after) probs.push('FALSE ENDING: jolt at ' + b.t + ' is not between two real climbs');
    });
    return probs;
  };

  function builder() {
    var beats = [], cur = 0, seq = 0, marks = {}, n = 0;
    var B = {
      add: function (m, a, d, p, o) {
        o = o || {}; var t = o.at !== undefined ? o.at : cur + (o.off || 0);
        var b = { id: o.id || (m + '.' + a + '.' + (n++)), t: Math.round(t), d: Math.max(1, Math.round(d)), m: m, a: a, p: p || {}, seq: seq++ };
        beats.push(b); if (!o.keep) cur = Math.max(cur, t + d + (o.after || 0));
        return b;
      },
      gap: function (ms) { cur += ms; return B; },
      at: function (t) { cur = t; return B; },
      now: function () { return cur; },
      mark: function (name) { marks[name] = cur; return cur; },
      marks: marks,
      done: function () { var p = new Plan(beats); p.marks = marks; return p; }
    };
    return B;
  }
  RK.TL = { builder: builder, Plan: Plan };
})();
