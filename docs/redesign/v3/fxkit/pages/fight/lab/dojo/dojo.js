/* the dojo page: plays every winning clip in a loop; "first lab" plays the first lab's clips, "old way" the page's plain attack, "skills" the skill library.
   window.DOJO = { play(name), playing(), speed(x), clips, mode(m), seek(clip, variant, ms), keys(clip, variant), info(clip, variant), variants(clip), stats(), errors(), ready } */
(function () {
  'use strict';
  var E = DJ;
  /* the winners (filled in by the tournament; see NOTES.md) */
  var WIN = window.DOJO_WIN = { light: 'b', sword: 'e', fruit: 'e', death: 'kinds', crit: 'a', overkill: 'b', assist: 'b', ult: 'e', ultshort: 'e', boss: 'a', farm: 'w' };
  var ORDER = ['light', 'sword', 'fruit', 'death', 'crit', 'overkill', 'assist', 'ult', 'ultshort', 'boss', 'farm'];
  var LABORDER = ['light', 'sword', 'fruit', 'ult', 'ultshort', 'assist', 'farm'];
  var mode = 'dojo';
  function has(c, v) { return E.DEFS[c] && E.DEFS[c][v]; }
  function winKey(c) { var v = WIN[c]; if (v && has(c, v)) return c + '/' + v; var vs = E.DEFS[c] ? Object.keys(E.DEFS[c]).filter(function (x) { return x !== 'lab'; }) : []; return vs.length ? c + '/' + vs[0] : (has(c, 'lab') ? c + '/lab' : null); }
  function list() {
    if (mode === 'old') return ['old/lab'];
    if (mode === 'lab') return LABORDER.map(function (c) { return c + '/lab'; });
    if (mode === 'lib') return (window.SKILL_ORDER || []).map(function (s) { return 'skill/' + s; });
    return ORDER.map(winKey).filter(Boolean);
  }
  function caption(s) { var e = document.getElementById('cap'); if (e) { e.textContent = s; e.className = ''; void e.offsetWidth; e.className = 'on'; } }
  E.onClip = function (c) { caption((mode === 'lab' ? 'FIRST LAB: ' : '') + c.cap); };
  /* the big buttons (LAB frame, 2026-12-14): one per skill on the right (rarity stripe; the two mythicals and the master bigger), one per clip winner
     under the stage. A press plays that one alone, on repeat, and lights its button; ALL / FIRST LAB / OLD WAY play a loop as before. */
  var RCOL = { common: '#8E9CBC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63', master: '#5FD4FF' };
  var CLIPS = [['light', 'LIGHT'], ['sword', 'SWORD'], ['fruit', 'FRUIT'], ['death', 'DEATHS'], ['crit', 'CRIT'], ['overkill', 'OVERKILL'], ['assist', 'ASSIST'], ['ult', 'ULTIMATE'], ['boss', 'BOSS']];
  var one = null;
  function playOne(k) { if (!k) return false; one = k; E.S.list = [k]; E.S.idx = 0; E.S.paused = false; E.setClip(k); lit(); return true; }
  function lit() {
    [].forEach.call(document.querySelectorAll('#skl button,#clp button'), function (e) { e.className = e.className.replace(/ ?on/g, '') + (e.getAttribute('data-k') === one ? ' on' : ''); });
    ['labb', 'oldb', 'allb'].forEach(function (id) { document.getElementById(id).className = !one && ((id === 'labb' && mode === 'lab') || (id === 'oldb' && mode === 'old') || (id === 'allb' && mode === 'dojo')) ? 'on' : ''; });
  }
  function buttons() {
    var sk = document.getElementById('skl'), cl = document.getElementById('clp');
    if (!sk.firstChild) {
      (window.SKILL_ORDER || []).forEach(function (id) { var d = (window.SKILL_LIB || {})[id] || { name: id, rarity: 'common' }, e = document.createElement('button'), k = 'skill/' + id;
        e.textContent = d.rarity === 'master' ? 'MASTER SKILL' : d.name; e.setAttribute('data-k', k); e.setAttribute('data-skill', id); e.className = (d.rarity === 'mythical' || d.rarity === 'master' ? 'big' : '') + (d.rarity === 'master' ? ' master' : '');
        e.style.setProperty('--r', RCOL[d.rarity] || RCOL.common); e.onclick = function () { playOne(k); }; sk.appendChild(e); });
      CLIPS.forEach(function (c) { var k = winKey(c[0]); if (!k) return; var e = document.createElement('button'); e.textContent = c[1]; e.setAttribute('data-k', k); e.setAttribute('data-clip', c[0]); e.onclick = function () { playOne(k); }; cl.appendChild(e); });
    }
    lit();
  }
  function setMode(m) { mode = m; one = null; E.playList(list(), 0); buttons(); return mode; }
  function setMode(m) { mode = m; E.playList(list(), 0); buttons(); return mode; }
  window.DOJO = {
    ready: false, get clips() { return list(); },
    play: function (name) { one = null; setTimeout(lit, 0); var l = list(), i = l.indexOf(name); if (i < 0) i = l.map(function (k) { return k.split('/')[0]; }).indexOf(name); if (i < 0 && name.indexOf('/') > 0) { E.S.list = [name]; E.S.idx = 0; E.setClip(name); E.S.paused = false; return true; } if (i < 0) return false; E.S.list = l; E.S.idx = i; E.S.paused = false; E.setClip(l[i]); return true; },
    speed: function (x) { if (x !== undefined) { E.S.speed = E.clamp(+x, 0.25, 1); var sl = document.getElementById('spd'); if (sl) sl.value = E.S.speed; } return E.S.speed; },
    mode: setMode, shake: function (v) { E.S.shake = v; },
    seek: function (clip, v, ms, prev) { return E.seek(clip + '/' + v, ms, prev); },
    keys: function (clip, v) { return E.keys(clip + '/' + v); },
    info: function (clip, v) { return E.info(clip + '/' + v); },
    variants: function (clip) { return E.DEFS[clip] ? Object.keys(E.DEFS[clip]) : []; },
    winners: function () { var o = {}; ORDER.forEach(function (c) { o[c] = winKey(c); }); return o; },
    stats: function () { var k = winKey('farm'), f = k ? E.get('farm', k.split('/')[1]) : null; return { farmKillsLive: E.S.farmKills, farmKills: f ? f.kills.length : 0, farmRealMs: f ? Math.round(f.realDur()) : 0, killsPerSec: f ? +(f.kills.length / (f.realDur() / 1000)).toFixed(2) : 0, clip: E.S.clip && E.S.clip.name, t: Math.round(E.S.t) }; },
    errors: function () { return E.errors(); },
    playing: function () { return { one: one, mode: mode, clip: E.S.clip && E.S.clip.name, t: Math.round(E.S.t) }; }
  };
  window.addEventListener('DOMContentLoaded', function () {
    document.getElementById('spd').addEventListener('input', function (e) { DOJO.speed(e.target.value); });
    document.getElementById('labb').onclick = function () { setMode(one || mode !== 'lab' ? 'lab' : 'dojo'); };
    document.getElementById('oldb').onclick = function () { setMode(one || mode !== 'old' ? 'old' : 'dojo'); };
    document.getElementById('allb').onclick = function () { setMode('dojo'); };
    window.PEOPLE.ready(function () { E.boot(function () { setMode('dojo'); DOJO.ready = true; }); });
  });
})();
