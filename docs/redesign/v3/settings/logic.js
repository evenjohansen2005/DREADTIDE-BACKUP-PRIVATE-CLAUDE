class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = __ASSETS__;
    // the game's settings (docs/game/15-pages-now.md, Settings): two volumes, ask before a rebirth, and from which rarity up a roll must ask before it replaces what you hold
    this.RAR = [['NEVER ASK', '#8FA0C2'], ['UNCOMMON', '#7BF0A4'], ['RARE', '#5AB4FF'], ['EPIC', '#C77DFF'], ['LEGENDARY', '#FFC440'], ['MYTHICAL', '#FF5A5A']];
    this.K = { saveEvery: 60, version: 'Prototype v0.1  ·  save v7', demoCode: 'TRYME' };
    this.vol = [70, 80]; this.ask = true; this.from = 2; this.used = {}; this.code = { text: 'A code is good once on each save.', good: 0, at: -9999 }; this.sinceSave = 12; this.savedAt = -9999; this.dragging = -1; this.volAt = [-9999, -9999];
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.5 * this.vol[0] / 100; this.musicBackAt = -1; this.cues = []; this.gp = [];
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.open = true; this.openAt = -1000; this.onClose = function (e) { self.grab(e); if (self.open) { self.open = false; self.openAt = self.clock; self.snd('letgo', 0.4); } }; this.onOpen = function (e) { self.grab(e); if (!self.open) { self.open = true; self.openAt = self.clock; self.snd('unlock', 0.4); } };
    this.onSlide = [0, 1].map(function (i) { return function (e) { self.grab(e); if (e && e.clientX !== undefined && e.target && e.target.getBoundingClientRect) { var r = e.target.getBoundingClientRect(); self.setVol(i, (e.clientX - r.left) / r.width * 372 - 8); } }; });
    this.onReb = function (e) { self.grab(e); self.ask = !self.ask; self.snd('ring_lock', 0.45, self.ask ? 1.15 : 0.85); };
    this.onGem = [0, 1, 2, 3, 4, 5].map(function (i) { return function (e) { self.grab(e); self.from = i; self.snd('ring_lock', 0.4, 0.9 + 0.08 * i); }; });
    this.onCode = function (e) { self.grab(e); self.redeem(); };
    this.onCodeDemo = function (e) { self.grab(e); var box = self.box(); if (box) box.value = self.K.demoCode; self.snd('ui_tap', 0.35); };
  }
  grab(e) {
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#shell');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('shell') || document.querySelector('#shell');
    if (!cv) return;
    this.cv = cv;      // no 3D canvas here: the shell is where a drag on a slide is followed
    // the panels are drawn at 0.9 inside the popup: a touch is put back into their own space
    var at = function (ev) { var r = cv.getBoundingClientRect(); return [((ev.clientX - r.left) * 1280 / (r.width || 1280) - 64) / 0.9, ((ev.clientY - r.top) * 720 / (r.height || 720) + 29) / 0.9]; }, up = function () { self.dragging = -1; };
    if (cv.addEventListener) { cv.addEventListener('pointerdown', function (ev) { if (!self.open) return; var p = at(ev); if (p[0] > 36 && p[0] < 416) { var i = p[1] > 224 && p[1] < 284 ? 0 : p[1] > 308 && p[1] < 368 ? 1 : -1; if (i >= 0) { self.auInit(); self.dragging = i; self.setVol(i, p[0] - 48); } } });
      cv.addEventListener('pointermove', function (ev) { if (self.dragging >= 0) self.setVol(self.dragging, at(ev)[0] - 48); }); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); }
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pointerup', up);
  }
  /*__ENGINE__*/
  /*__AUDIO__*/
  box() { var r = this.cv && this.cv.querySelector ? this.cv.querySelector('#code') : null; return r; }
  setVol(i, x) {   // x: pixels along the 356-pixel rail
    var v = Math.max(0, Math.min(100, Math.round(x / 356 * 100))); if (v === this.vol[i]) return; this.vol[i] = v; this.volAt[i] = this.clock;
    if (i === 0) { this.MUSIC = 0.5 * v / 100; this.loop('music', Math.max(0.0001, this.MUSIC), 1, 0.15); } else if (this.clock - (this.tickAt || 0) > 90) { this.tickAt = this.clock; this.snd('ding', 0.5 * v / 100, 1.1); }
  }
  redeem() {   // the game's rule: upper-cased, spaces removed, good once on each save
    var box = this.box(), raw = box ? String(box.value || '') : '', code = raw.toUpperCase().replace(/\s+/g, '');
    if (!code) this.code = { text: 'Write a code first.', good: -1, at: this.clock };
    else if (this.used[code]) this.code = { text: code + ' is already spent on this save.', good: -1, at: this.clock };
    else if (code === this.K.demoCode) { this.used[code] = 1; this.code = { text: code + ': +5 of every roll. (A demo code, it opens nothing in the real game.)', good: 1, at: this.clock }; if (box) box.value = ''; }
    else this.code = { text: code + ' opens nothing. Check the spelling.', good: -1, at: this.clock };
    this.snd(this.code.good > 0 ? 'unlock' : 'ui_tap', 0.45, this.code.good > 0 ? 1 : 0.6); if (this.code.good > 0) this.snd('coins', 0.4, 1, 0.1);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal); this.lastReal = real;
    this.clock += dtm; this.grab(null);
    this.sinceSave += dtm / 1000; if (this.sinceSave >= this.K.saveEvery) { this.sinceSave = 0; this.savedAt = this.clock; }
    if (this.musicBackAt >= 0 && this.clock >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    this.setState({ t: this.clock });
  }
  state3d() { return { fx: [] }; }      // nothing is drawn in 3D on this board
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, R = this.RAR, f = this.from, sk = cl(1 - (c - this.savedAt) / 1200), ok = this.open ? cl((c - this.openAt) / 220) : cl(1 - (c - this.openAt) / 180), ck = cl(1 - (c - this.code.at) / 500);
    var slides = ['MUSIC', 'EVERY OTHER SOUND'].map(function (n, i) { var v = self.vol[i], pk = cl(1 - (c - self.volAt[i]) / 250);
      return { name: n, val: v === 0 ? 'OFF' : String(v), valStyle: 'color:' + (v === 0 ? '#B89A66' : '#FFE7A0') + ';transform:scale(' + (1 + 0.15 * pk).toFixed(3) + ');transform-origin:100% 50%', style: 'top:' + (40 + i * 88) + 'px', fill: 'width:' + Math.max(0, 350 * v / 100).toFixed(1) + 'px', knob: 'left:' + (356 * v / 100).toFixed(1) + 'px;transform:scale(' + (self.dragging === i ? 1.18 : 1) + ')', tap: self.onSlide[i], rail: '' }; });
    var gems = R.map(function (g, i) { var th = (-120 + i * 48) * 0.017453, x = 200 + 96 * Math.sin(th), y = 180 - 96 * Math.cos(th), on = i === f, asks = f > 0 && i >= f;
      return { tap: self.onGem[i], name: g[0], style: 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;border:3px solid ' + (on ? '#fff' : '#23150A') + ';background:radial-gradient(circle at 35% 28%,#fff,' + g[1] + ' 45%,#1A1030 130%);box-shadow:0 4px 8px rgba(0,0,0,.6)' + (on ? ',0 0 18px ' + g[1] : asks ? ',0 0 10px ' + g[1] + '99' : '') + (f > 0 && i < f && i > 0 ? ';filter:saturate(.3) brightness(.6)' : ''),
        label: (i < 2 ? 'left:' + (x - 120).toFixed(1) + 'px;text-align:right;top:' + (y - 5).toFixed(1) : i > 3 ? 'left:' + (x + 30).toFixed(1) + 'px;text-align:left;top:' + (y - 5).toFixed(1) : 'left:' + (x - 45).toFixed(1) + 'px;text-align:center;top:' + (y - 40).toFixed(1)) + 'px;color:' + (on ? '#fff' : asks ? g[1] : '#8FA0C2') }; });
    var name = f === 0 ? 'NEVER ASK' : R[f][0] + ' OR BETTER', left = Math.max(0, Math.round(this.sinceSave));
    return {
      tabs: this.tabs, slides: slides, gems: gems, bgStyle: 'background-image:url(' + this.A.behind + ')', chartStyle: 'background-image:url(' + this.A.chart + ')', scrimStyle: 'opacity:' + (0.6 * ok).toFixed(3) + (ok < 0.01 ? ';pointer-events:none' : ''), popStyle: ok < 0.01 ? 'display:none' : 'opacity:' + ok.toFixed(3) + ';transform:scale(' + (0.9 + 0.1 * ok).toFixed(4) + ')', closeTap: this.onClose, openTap: this.onOpen, openStyle: this.open || ok > 0.2 ? 'display:none' : '',
      rebName: this.ask ? 'ASK ME FIRST' : 'DO NOT ASK', rebSay: this.ask ? 'A rebirth will stop and check with you before anything starts over.' : 'A rebirth begins the moment you tell it to. No second look.', rebTap: this.onReb,
      rebTrack: 'background:' + (this.ask ? 'linear-gradient(180deg,#1E7A3A,#0B3A1A)' : 'linear-gradient(180deg,#3A2410,#1A0F06)'), rebKnob: 'left:' + (this.ask ? 66 : 4) + 'px;transition:left .18s cubic-bezier(.2,1.6,.4,1)',
      needle: 'transform:rotate(' + (-120 + f * 48) + 'deg);transition:transform .35s cubic-bezier(.2,1.5,.4,1)', dialName: name, dialNameStyle: 'color:' + R[f][1],
      dialSay: f === 0 ? 'A roll replaces what you hold without a word. Fast, and you can lose something good.' : 'Before a roll replaces anything ' + R[f][0].charAt(0) + R[f][0].slice(1).toLowerCase() + ' or better, the game stops and asks you.',
      codeTap: this.onCode, codeDemo: this.onCodeDemo, codeSay: this.code.text, codeSayStyle: 'color:' + (this.code.good > 0 ? '#9FF0B8' : this.code.good < 0 ? '#FFB0A0' : '#F1DDB4') + ';transform:scale(' + (1 + 0.04 * ck).toFixed(3) + ');transform-origin:0 50%',
      saveName: left < 2 ? 'KEPT JUST NOW' : 'KEPT ' + left + ' S AGO', saveStyle: 'color:' + (sk > 0 ? '#9FF0B8' : '#FFF3D0'), saveSay: 'The game keeps your save every minute, and again the moment you leave.', version: this.K.version,
      footSay: this.dragging >= 0 ? 'Let go where it sounds right.' : ''
    };
  }
}
