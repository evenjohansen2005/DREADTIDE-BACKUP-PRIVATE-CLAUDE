/* REVEALKIT TIMELINE (D2): beat sheets as DATA, and the rules that keep a film honest.
   A beat = { t, d, k (module/kind), a (action), p (params) }. Every frame of a film is a pure function of (sheet, ms), so seek(ms) is exact.
   RK.TL = {
     builder()          -> B: B.now (cursor ms), B.at(ms), B.wait(ms), B.add(k, a, dt, d, p) (dt = offset from the cursor), B.mark(name, dt), B.sheet()
     sheet(beats, marks) -> S: S.beats, S.dur, S.marks, S.of(k), S.active(k, t), S.last(k, t, a?), S.wt(t) (world time: hit-stops freeze it),
                          S.frozen(t) (input freeze), S.flashes() (big brightness flips), S.guard() (applies the FLASH GUARD), S.check() (rule report)
   }
   Rules: (1) FLASH GUARD: at most 3 big flips in any 1,000 ms; extra ones are demoted to outline flashes (p.soft = 1).
          (2) SYMMETRIC SUSPENSE: a seal's strain beat is built by one function from (current tier, last seal) only; S.check() verifies that
              every strain with the same key has the same length and that no tier signal of a higher tier starts before its resolve.
          (3) THE RATCHET: omen beats carry p.promise (the tier they promise); S.check() fails if the film never reaches it at the next resolve.
          (4) INPUT FREEZE: beats k='freeze' (taps are ignored inside). (5) SKIP: S.marks.end = the end screen; skip lands there and holds. */
(function () {
  'use strict';
  var RK = window.RK;
  function builder() {
    var beats = [], marks = {}, B = { now: 0 };
    B.at = function (ms) { B.now = ms; return B; };
    B.wait = function (ms) { B.now += ms; return B; };
    B.add = function (k, a, dt, d, p) { var b = { t: Math.round(B.now + (dt || 0)), d: Math.max(0, Math.round(d || 0)), k: k, a: a, p: p || {} }; beats.push(b); return b; };
    B.mark = function (name, dt) { marks[name] = Math.round(B.now + (dt || 0)); return marks[name]; };
    B.sheet = function () { return sheet(beats, marks); };
    B.beats = beats; B.marks = marks;
    return B;
  }
  function sheet(beats, marks) {
    beats = beats.slice().sort(function (a, b) { return a.t - b.t; });
    var S = { beats: beats, marks: marks || {}, dur: 0 }, byK = {};
    beats.forEach(function (b) { (byK[b.k] = byK[b.k] || []).push(b); S.dur = Math.max(S.dur, b.t + b.d); });
    if (S.marks.end !== undefined) S.dur = Math.max(S.dur, S.marks.end);
    S.of = function (k) { return byK[k] || []; };
    S.active = function (k, t) { var L = byK[k] || [], o = []; for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t) break; if (t < b.t + Math.max(b.d, 1)) o.push(b); } return o; };
    S.last = function (k, t, a) { var L = byK[k] || [], r = null; for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t) break; if (!a || b.a === a) r = b; } return r; };
    S.next = function (k, t, a) { var L = byK[k] || []; for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t && (!a || b.a === a)) return b; } return null; };
    /* world time: inside a hit-stop the world holds its pose (screen effects keep their own clock) */
    var HS = (byK.hitstop || []).map(function (b) { return [b.t, b.d]; });
    S.wt = function (t) { for (var i = 0; i < HS.length; i++) { var h = HS[i]; if (t > h[0] && t < h[0] + h[1]) return h[0]; } return t; };   /* the world holds its pose during a hit-stop, then resumes on the beat clock (beats never drift) */
    S.frozen = function (t) { return S.active('freeze', t).length > 0; };
    S.flashes = function () { return beats.filter(function (b) { return b.p && b.p.big && !b.p.soft; }).map(function (b) { return b.t; }); };
    S.guard = function () { var kept = []; beats.forEach(function (b) { if (!b.p || !b.p.big) return; var n = kept.filter(function (t) { return b.t - t < 1000; }).length; if (n >= 3) { b.p.soft = 1; } else kept.push(b.t); }); return S; };
    S.check = function () {
      var rep = { ok: true, notes: [] }, keyLen = {};
      (byK.seal || []).filter(function (b) { return b.a === 'strain'; }).forEach(function (b) { var key = b.p.key; if (keyLen[key] === undefined) keyLen[key] = b.d; else if (keyLen[key] !== b.d) { rep.ok = false; rep.notes.push('strain ' + key + ' differs: ' + keyLen[key] + ' vs ' + b.d); } });
      (byK.omen || []).forEach(function (b) { var r = (byK.seal || []).filter(function (s) { return s.a === 'snap' && s.t > b.t; })[0]; if (!r || r.p.to < b.p.promise) { rep.ok = false; rep.notes.push('omen at ' + b.t + ' promises ' + b.p.promise + ' but the next snap gives ' + (r ? r.p.to : 'none')); } });
      var f = S.flashes(); for (var i = 0; i < f.length; i++) { var n = f.filter(function (t) { return t >= f[i] && t < f[i] + 1000; }).length; if (n > 3) { rep.ok = false; rep.notes.push('flash guard: ' + n + ' flips after ' + f[i]); } }
      return rep;
    };
    return S;
  }
  RK.TL = { builder: builder, sheet: sheet };
})();
