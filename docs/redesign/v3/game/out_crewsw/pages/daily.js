PAGES["daily"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.buy{transition:transform .14s cubic-bezier(.2,1.6,.4,1),filter .14s}.buy:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.95)}\n.soft{transition:filter .14s,transform .14s}.soft:hover{filter:brightness(1.3)}.soft:active{transform:scale(.94)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n</style>\n", "tpl": "\n\n<div style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #05070F; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; background-size: 100% 100%; {{bgStyle}}\"></div>      <!-- the painting as a plain picture: seen until the live stage has started, and if it cannot start -->\n  <!-- the treasure hold, with the week's seven gifts on the floor. Tap today's -->\n  <canvas id=\"gx\" width=\"1280\" height=\"720\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; cursor: pointer\"></canvas>\n  <div style=\"position: absolute; left: 0; top: 470px; width: 1280px; height: 250px; background: linear-gradient(180deg, rgba(5,7,15,0), rgba(5,7,15,.62)); pointer-events: none\"></div>\n\n  <!-- under each gift: the day and what is in it. Above it: what to do -->\n  <sc-for list=\"{{days}}\" as=\"d\" hint-placeholder-count=\"7\">\n    <div style=\"position: absolute; top: 596px; width: 112px; margin-left: -56px; text-align: center; pointer-events: none; {{d.style}}\">\n      <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 15px; line-height: 1; letter-spacing: 1px; {{d.nameStyle}}\">{{d.name}}</div>\n      <div style=\"font-family: 'Roboto Mono', monospace; font-size: 10.5px; font-weight: 700; margin-top: 4px; white-space: nowrap; {{d.payStyle}}\">{{d.pay}}</div>\n      <div style=\"font-size: 10px; font-weight: 800; margin-top: 1px; white-space: nowrap; color: #C9D6EC\">{{d.rolls}}</div>\n    </div>\n    <div style=\"position: absolute; height: 22px; padding: 0 10px; border-radius: 11px; display: flex; align-items: center; font-family: 'Luckiest Guy', cursive; font-size: 12.5px; letter-spacing: .6px; white-space: nowrap; transform: translateX(-50%); pointer-events: none; {{d.tagStyle}}\">{{d.tag}}</div>\n  </sc-for>\n  <sc-for list=\"{{nums}}\" as=\"n\" hint-placeholder-count=\"3\"><div style=\"position: absolute; font-family: 'Luckiest Guy', cursive; line-height: 1; letter-spacing: 1px; white-space: nowrap; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; pointer-events: none; {{n.style}}\">{{n.text}}</div></sc-for>\n\n  <!-- your Beli and rolls, the streak, and how much of today is done -->\n  <div style=\"position: absolute; left: 22px; top: 12px; display: flex; align-items: center; gap: 10px; pointer-events: none\">\n    <div style=\"display: none; width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF1B0, #FFC440 45%, #B8780E); border: 2.5px solid #5A3606; box-shadow: 0 0 16px rgba(255,196,64,.6)\"></div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 34px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; display: none; transform-origin: 0 50%; {{walStyle}}\">{{walText}}</div>\n    <div style=\"height: 30px; padding: 0 12px; border-radius: 15px; display: flex; align-items: center; background: rgba(6,10,24,.85); border: 1.5px solid rgba(160,185,230,.45); font-family: 'Roboto Mono', monospace; font-size: 13px; font-weight: 700; color: #EEF2F8; {{rollStyle}}\">{{rollText}}</div>\n    <div style=\"height: 30px; padding: 0 12px; border-radius: 15px; display: flex; align-items: center; background: rgba(6,10,24,.85); border: 1.5px solid rgba(175,90,255,.6); font-family: 'Roboto Mono', monospace; font-size: 13px; font-weight: 700; color: #D9B8FF; {{xpStyle}}\">{{xpText}}</div>\n  </div>\n  <div style=\"position: absolute; left: 22px; top: 64px; width: 620px; white-space: nowrap; pointer-events: none\">\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 30px; line-height: 1; letter-spacing: 1px; color: #fff; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill\">{{streakText}}</div>\n    <div style=\"font-size: 12.5px; font-weight: 800; color: #FFF3D0; margin-top: 6px; text-shadow: 0 1px 6px #05060E, 0 0 3px #05060E\">{{streakRule}}</div>\n  </div>\n  <div style=\"position: absolute; left: 22px; top: 124px; width: 230px; height: 54px; border-radius: 14px; box-sizing: border-box; background: rgba(6,10,24,.82); border: 1.5px solid rgba(255,196,64,.5); backdrop-filter: blur(5px); pointer-events: none\">\n    <div style=\"position: absolute; left: 14px; top: 9px; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB\">TODAY'S REWARDS</div>\n    <div style=\"position: absolute; left: 14px; top: 23px; font-family: 'Luckiest Guy', cursive; font-size: 21px; line-height: 1; letter-spacing: 1px; {{todayStyle}}\">{{todayText}}</div>\n    <div style=\"position: absolute; left: 14px; top: 46px; width: 202px; height: 4px; border-radius: 2px; background: rgba(160,185,230,.2)\"><div style=\"height: 4px; border-radius: 2px; background: #FFC440; {{todayBar}}\"></div></div>\n  </div>\n\n  <!-- today's five challenges and the playtime ladder -->\n  <div style=\"position: absolute; left: 872px; top: 66px; width: 390px; height: 574px; border-radius: 18px; box-sizing: border-box; background: rgba(6,10,24,.80); border: 1.5px solid rgba(255,196,64,.4); box-shadow: 0 14px 40px rgba(0,0,0,.5); backdrop-filter: blur(6px)\">\n    <div style=\"position: absolute; left: 20px; top: 14px; font-family: 'Luckiest Guy', cursive; font-size: 26px; line-height: 1; letter-spacing: 1px; color: #fff\">TODAY'S 5</div>\n    <div style=\"position: absolute; right: 20px; top: 18px; font-family: 'Roboto Mono', monospace; font-size: 12px; font-weight: 700; color: #FFE7A0\">{{resetText}}</div>\n    <div style=\"position: absolute; left: 20px; top: 44px; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB\">THE SAME FIVE FOR EVERYONE TODAY</div>\n    <sc-for list=\"{{tasks}}\" as=\"k\" hint-placeholder-count=\"5\">\n      <div style=\"position: absolute; left: 14px; width: 362px; height: 56px; border-radius: 12px; box-sizing: border-box; {{k.box}}\">\n        <div style=\"position: absolute; left: 12px; top: 8px; font-family: 'Luckiest Guy', cursive; font-size: 15px; line-height: 1; letter-spacing: .5px; white-space: nowrap; {{k.nameStyle}}\">{{k.name}}</div>\n        <div style=\"position: absolute; left: 12px; top: 28px; width: 190px; height: 6px; border-radius: 3px; background: rgba(160,185,230,.2)\"><div style=\"height: 6px; border-radius: 3px; {{k.bar}}\"></div></div>\n        <div style=\"position: absolute; left: 210px; top: 23px; font-family: 'Roboto Mono', monospace; font-size: 11px; font-weight: 700; color: #C9D6EC\">{{k.count}}</div>\n        <div style=\"position: absolute; left: 12px; top: 38px; font-size: 10.5px; font-weight: 800; white-space: nowrap; color: #7BF0A4\">{{k.pay}}</div>\n        <button class=\"buy\" aria-label=\"Claim, or go to the page\" onClick=\"{{k.tap}}\" style=\"position: absolute; right: 8px; top: 8px; width: 84px; height: 40px; border-radius: 11px; font-family: 'Luckiest Guy', cursive; font-size: 15px; letter-spacing: 1px; {{k.btn}}\">{{k.btnText}}</button>\n      </div>\n    </sc-for>\n\n    <div style=\"position: absolute; left: 20px; top: 386px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2.5px; font-weight: 700; color: #FFE7A0\">{{playText}}</div>\n    <div style=\"position: absolute; left: 20px; top: 404px; width: 350px; height: 6px; border-radius: 3px; background: rgba(160,185,230,.2)\"><div style=\"height: 6px; border-radius: 3px; background: linear-gradient(90deg, #FFB428, #FFE27A); {{playBar}}\"></div></div>\n    <sc-for list=\"{{plays}}\" as=\"p\" hint-placeholder-count=\"4\">\n      <button class=\"buy\" aria-label=\"Claim this playtime reward\" onClick=\"{{p.tap}}\" style=\"position: absolute; top: 420px; width: 82px; height: 138px; border-radius: 12px; box-sizing: border-box; padding: 0; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; {{p.box}}\">\n        <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 16px; line-height: 1; letter-spacing: .5px; margin-top: 12px; color: #fff\">{{p.time}}</div>\n        <div style=\"font-family: 'Roboto Mono', monospace; font-size: 12px; font-weight: 700; margin-top: 10px; color: #FFE7A0\">{{p.beli}}</div>\n        <div style=\"font-size: 10.5px; font-weight: 800; margin-top: 4px; color: #C9D6EC\">{{p.rolls}}</div>\n        <div style=\"position: absolute; left: 6px; right: 6px; bottom: 8px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-family: 'Luckiest Guy', cursive; font-size: 13px; letter-spacing: .5px; {{p.foot}}\">{{p.footText}}</div>\n      </button>\n    </sc-for>\n  </div>\n\n  <!-- demo controls: these are for this board only, the game has no such buttons -->\n  <div style=\"position: absolute; left: 520px; top: 14px; display: flex; align-items: center; gap: 8px\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #8FA0C2\">DEMO</div>\n    <button class=\"soft\" aria-label=\"Demo: play on for a while\" onClick=\"{{demoPlay}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">PLAY ON 40 MIN</button>\n    <button class=\"soft\" aria-label=\"Demo: the next day\" onClick=\"{{demoDay}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">THE NEXT DAY</button>\n  </div>\n\n  <sc-if value=\"{{showTip}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 270px; top: 136px; width: 580px; text-align: center; font-size: 14px; font-weight: 800; color: #FFF3D0; text-shadow: 0 1px 8px #05060E, 0 0 3px #05060E; pointer-events: none\">{{tipText}}</div>\n  </sc-if>\n</div>", "props": {"sound": true}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {"hold": "assets/d0d19c6ee09c20932ce2b931cc32ed7f.jpg", "icons": "assets/0e78725b60e5a36b756a47e5f3b866fe.png", "sfx": {"ui_tap": "assets/s_tap.wav", "roll_start": "assets/baf9b9db33f2ca6cec6f0d68632b568c.webm", "ring_lock": "assets/19c0841721af5a66946ddfa4a68c110a.webm", "hum": "assets/056e52f72cf1fe20faf1d516ed577901.webm", "reveal_low": "assets/14705d687f15988be0969ec1569402db.webm", "ding": "assets/s_plink.wav", "reveal_rare": "assets/f9ae34ff0b201cb7f09998491b7d7579.webm", "reveal_epic": "assets/288e281cdb64355c546a5e8f139d47ce.webm", "reveal_legend": "assets/fd1c7003b07ea1b4bf6ffbe25e432974.webm", "reveal_mythic": "assets/82a17d9ea473e30f67d25e691c9968d8.webm", "heartbeat": "assets/e5694d457665304990e481f90dc13419.webm", "cut": "assets/109d65033d55efddd508afac789c53b5.webm", "morph": "assets/a92f05cc1f5cd299fd8910bf92b2b3bc.webm", "ignite": "assets/40a4bd79c1891753441012c654666497.webm", "drum": "assets/ef3de6587636a210467fc978b1b9c66b.webm", "hit": "assets/a815fcae6123424c7a4be92853f7abfd.webm", "glory": "assets/32776c6c6b6c96808744ca93243b4e25.webm", "el_bomb": "assets/c9983841b68bd73b4f2d660db26509fe.webm", "el_flower": "assets/15a57d470a8b0e69b533e8eef711defe.webm", "el_ice": "assets/b733e8bc225f786d3bad4c983803b966.webm", "el_fire": "assets/55af862b49462bb37e90f60ec98629e5.webm", "el_dark": "assets/4c0eb281f1afc523893f70f754f0f9f2.webm", "el_bolt": "assets/6d3ba0d840c3e9830a9fd12e88a05c9f.webm", "stash": "assets/6b106dad710eb77f584c082080c92661.webm", "eat": "assets/c0c31991eb671834379c2f21d3e1515c.webm", "power": "assets/48ba821a1f19502f5afad0b64625741a.webm", "letgo": "assets/415caa1e26ae302b8d9c88b70d0476b5.webm", "unlock": "assets/fbdfac9df0440b0785bf552aebe831ce.webm", "coins": "assets/s_pour.mp3", "luck_on": "assets/3b9cacf1e61941fa3be21c5dca1f574f.webm", "slam": "assets/051db2db4dbd300d92311e7986107b51.webm", "horn": "assets/4ddce63459683a1c630ee3cf141c4494.webm", "fanfare": "assets/aa56bee6cee687bb2303c230f8602f69.webm", "plop": "assets/c2ced6a455e55b03c671ca1d59e2a27d.webm", "splash": "assets/331db5bfe2e0a67d085fd2e92a500f5c.webm", "reel": "assets/0212d80df011e89ea62dbd9abda3ea00.webm", "cast": "assets/4c3060098281ce6c85df9f101e3668f5.webm"}};
    // the game's daily rules (docs/game/08-income.md 8.4 to 8.6). bestJob stands in for "your best job's pay", which every Beli reward here multiplies
    this.K = { bestJob: 260000, kinds: 4,
      streak: [[1, 1], [2, 2], [5, 3], [8, 4], [15, 5], [25, 6], [50, 7]],      // day 1..7: Beli = best job x this, rolls of every kind
      streakXp: [100, 25],                                                       // pass XP: 100 + 25 x day
      play: [[15, 3, 2, '2 rolls'], [45, 8, 4, '1 of every roll'], [90, 15, 8, '2 of every roll'], [180, 30, 12, '3 of every roll']],      // minutes today, Beli x, rolls in all, in words
      task: [[1, 150], [2, 250], [3, 400]] };                                    // easy / medium / hard: rolls of every kind, pass XP
    // today's five (1 easy, 2 medium, 2 hard): what, how many, how far you are, how hard, the page it is done on
    this.T = [['Use 2 Rerolls', 2, 2, 0, 'Rerolls'], ['Win 5 Fights', 5, 3, 1, 'Fight'], ['Fish 15 Times', 15, 15, 1, 'Fishing'], ['Complete 25 Jobs', 25, 11, 2, 'Jobs'], ['Send 2 Crew Missions', 2, 0, 2, 'Crew']];
    this.CELL = [[129, 150], [147, 150], [150, 150], [150, 87], [150, 113], [149, 150], [150, 139], [94, 150]];      // the icon sheet: gift, dice, coin, pass book, crown, crate, gem, hourglass
    this.FY = 588;
    this.day = 3; this.got = false; this.playMin = 52; this.playGot = [true, false, false, false]; this.taskGot = [false, false, false, false, false];
    this.wallet = window.WALLET; this.shown = this.wallet; this.rolls = 12; this.xp = 4350; this.resetAt = 5 * 3600 + 12 * 60 + 44;
    this.openAt = -1; this.popAt = -9999; this.numList = []; this.gp = []; this.fxs = []; this.tip = { text: 'Tap today\'s gift.', until: 9000 }; this.walAt = -9999; this.rollAt = -9999; this.xpAt = -9999; this.glint = 0;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 7717;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onTask = [0, 1, 2, 3, 4].map(function (i) { return function (e) { self.grab(e); self.claimTask(i); }; });
    this.onPlay = [0, 1, 2, 3].map(function (i) { return function (e) { self.grab(e); self.claimPlay(i); }; });
    this.onDemoPlay = function (e) { self.grab(e); self.playMin = Math.min(240, self.playMin + 40); self.T.forEach(function (t) { t[2] = Math.min(t[1], t[2] + Math.ceil(t[1] * 0.5)); }); self.snd('ui_tap', 0.35); };
    this.onDemoDay = function (e) { self.grab(e); if (self.openAt >= 0) return; self.day = self.day % 7 + 1; self.got = false; self.playMin = 0; self.playGot = [false, false, false, false]; self.taskGot = [false, false, false, false, false]; self.T.forEach(function (t) { t[2] = 0; }); self.resetAt = 24 * 3600 - 1; self.snd('unlock', 0.4); self.say('A new day. A new gift.'); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; this.glOk = this.glInit(cv); if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); } if (!this.glOk && cv.style) cv.style.visibility = 'hidden';
    if (cv.addEventListener) cv.addEventListener('pointerdown', function (ev) { var r = cv.getBoundingClientRect(); self.auInit(); self.tapAt((ev.clientX - r.left) * 1280 / r.width, (ev.clientY - r.top) * 720 / r.height); });
  }
    // =====================================================================================================
  // THE TREASURE HOLD STAGE (methods of the board's Component class; build.py pastes this file into it)
  // The painted hold, with things standing in it: icons from one sheet, drawn live and re-lit for the room
  // (tint, a rim of lantern light, a shadow on the planks), so a gift box sits on the floor of the painting.
  // In Roblox: the painting as an image, each item as an ImageLabel with a tint and a shadow image under it.
  // =====================================================================================================
  glInit(cv) {
    var gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) { this.glErr = 'no webgl'; return false; }
    this.gl = gl; this.gw = cv.width; this.gh = cv.height; var self = this;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) self.glErr = (self.glErr || '') + ' | ' + gl.getShaderInfoLog(s) + ' @@ ' + src.slice(0, 50); return s; };
    var prog = function (vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;' + fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) self.glErr = (self.glErr || '') + ' | link ' + gl.getProgramInfoLog(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return { p: p, u: u }; };
    var buf = function (d, target) { var b = gl.createBuffer(), tg = target || gl.ARRAY_BUFFER; gl.bindBuffer(tg, b); gl.bufferData(tg, d, gl.STATIC_DRAW); return b; };
    var fbo = function (w, h, depth) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (depth) { var r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); } return { f: f, t: t, w: w, h: h }; };
    var Q = 'attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(uTex,vec2(vUv.x,1.-vUv.y)).rgb*uDim,1.);}');
    // one thing in the room. uR: middle and size in pixels. uUV: its cell of the sheet. uTint: the room's light on it. uRimCol: light on its edge. uSil: 1 = only its shape, in uSilCol
    this.pSpr = prog('attribute vec2 aP;uniform mat4 uO;uniform vec4 uR,uUV;uniform float uRot;varying vec2 vT;void main(){vT=uUV.xy+(aP*.5+.5)*uUV.zw;vec2 q=aP*uR.zw*.5;float c=cos(uRot),s=sin(uRot);gl_Position=uO*vec4(uR.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c),0.,1.);}',
      'uniform sampler2D uTex;uniform vec3 uTint,uRimCol,uSilCol;uniform float uA,uSil,uLit;uniform vec2 uPx;varying vec2 vT;void main(){vec4 t=texture2D(uTex,vT);float a=t.a;' +
      'float rim=clamp(a-texture2D(uTex,vT+vec2(-uPx.x*5.,-uPx.y*2.5)).a,0.,1.);vec3 c=t.rgb*uTint+uRimCol*rim*.85;c=mix(c,uSilCol*(.7+.9*dot(t.rgb,vec3(.33)))+uRimCol*rim*.55,uSil);c+=uLit*vec3(.30,.22,.10);gl_FragColor=vec4(c*a*uA,a*uA);}');
    this.pShad = prog('attribute vec2 aP;uniform vec2 uC,uS;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(uC+aP*uS,0.,1.);}', 'uniform float uA;varying vec2 vP;void main(){gl_FragColor=vec4(0.,0.,0.,uA*(1.-smoothstep(.25,1.,length(vP))));}');
    // soft shapes: 0 glow, 1 ring, 3 four-point star
    this.pFx = prog('attribute vec2 aP;uniform vec2 uC,uS;uniform float uRot;varying vec2 vP;void main(){vP=aP;float c=cos(uRot),s=sin(uRot);gl_Position=vec4(uC+vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*uS,0.,1.);}',
      'uniform vec3 uCol;uniform float uKind,uA,uK;varying vec2 vP;void main(){float r=length(vP),a=0.;if(uKind<.5)a=pow(max(0.,1.-r),2.2);else if(uKind<1.5)a=(1.-smoothstep(0.,.10,abs(r-uK)))*(1.-smoothstep(.9,1.,r));' +
      'else a=pow(max(0.,1.-abs(vP.x)),10.)*(1.-smoothstep(0.,.10,abs(vP.y)))+pow(max(0.,1.-abs(vP.y)),10.)*(1.-smoothstep(0.,.10,abs(vP.x)))+pow(max(0.,1.-r*2.2),2.);gl_FragColor=vec4(uCol*a*uA,1.);}');
    this.pPart = prog('attribute vec4 aA,aB;uniform mat4 uO;varying vec4 vC;void main(){vC=aB;gl_Position=uO*vec4(aA.xy,300.,1.);gl_PointSize=aA.w;}', 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb*vC.a*pow(max(0.,1.-d),1.5),1.);}');
    this.pBright = prog(Q, 'uniform sampler2D uTex;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.78,1.,l),1.);}');
    this.pBlur = prog(Q, 'uniform sampler2D uTex;uniform vec2 uDir;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vUv).rgb*.227;c+=(texture2D(uTex,vUv+uDir*1.385).rgb+texture2D(uTex,vUv-uDir*1.385).rgb)*.316;c+=(texture2D(uTex,vUv+uDir*3.231).rgb+texture2D(uTex,vUv-uDir*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}');
    this.pOut = prog(Q, 'uniform sampler2D uScene,uBloom;uniform vec2 uFocus,uShake,uShC;uniform vec3 uFlashCol;uniform float uZoom,uFlash,uVig,uShR,uShA,uBl,uAsp;varying vec2 vUv;' +
      'void main(){vec2 uv=(vUv-uFocus)/uZoom+uFocus+uShake;vec2 d=uv-uShC;d.x*=uAsp;float r=length(d);uv+=normalize(d+1e-5)*uShA*(1.-smoothstep(0.,.09,abs(r-uShR)))*.04*vec2(1./uAsp,1.);' +
      'vec3 col=texture2D(uScene,uv).rgb+texture2D(uBloom,uv).rgb*uBl;col*=1.-uVig*smoothstep(.45,1.,length((vUv-.5)*vec2(1.1,1.)));gl_FragColor=vec4(mix(col,uFlashCol,uFlash),1.);}');
    this.bQuad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    this.MAXP = 900; this.pArr = new Float32Array(this.MAXP * 8); this.bPart = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferData(gl.ARRAY_BUFFER, this.pArr, gl.DYNAMIC_DRAW);
    this.fScene = fbo(this.gw, this.gh, true); this.fA = fbo(this.gw >> 1, this.gh >> 1); this.fB = fbo(this.gw >> 1, this.gh >> 1);
    this.tBg = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 12, 30, 255]));
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.hold; }
    this.tCrew = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tCrew); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    if (typeof Image !== 'undefined') { var ic = new Image(); ic.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tCrew); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ic); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; ic.src = this.A.icons; }
    this.O = new Float32Array([2 / 1280, 0, 0, 0, 0, -2 / 720, 0, 0, 0, 0, -1 / 400, 0, -1, 1, 0, 1]);      // board pixels to the screen; a bigger z is nearer
    return !this.glErr;
  }
  mm() { var a = arguments[0]; for (var n = 1; n < arguments.length; n++) { var b = arguments[n], o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; a = o; } return a; }
  mT(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  mS(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }
  mRx(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  mRy(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  mRz(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  glFrame(S) {
    var gl = this.gl, W = this.gw, H = this.gh, self = this, asp = W / H, u;
    var use = function (pr) { gl.useProgram(pr.p); return pr.u; };
    var attr = function (pr, name, b, n, stride, offs) { var l = gl.getAttribLocation(pr.p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride || 0, offs || 0); };
    var quad = function (pr) { attr(pr, 'aP', self.bQuad, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    var tex = function (loc, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
    for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fScene.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); quad(this.pImg);
    // the things in the room: a shadow under each, then the things themselves, in the order given
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pShad);
    for (var h = 0; h < S.crew.length; h++) { var sh = S.crew[h]; if (sh.a <= 0.01) continue; gl.uniform2f(u.uC, sh.x / 640 - 1, 1 - (sh.y - 3) / 360); gl.uniform2f(u.uS, sh.w * 0.46 / 640, sh.w * 0.11 / 360); gl.uniform1f(u.uA, 0.55 * sh.a); quad(this.pShad); }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pSpr); gl.uniformMatrix4fv(u.uO, false, this.O); tex(u.uTex, 0, this.tCrew); gl.uniform2f(u.uPx, S.px[0], S.px[1]);
    for (var k = 0; k < S.crew.length; k++) { var c = S.crew[k]; if (c.a <= 0.01) continue; gl.uniform4f(u.uR, c.x, c.y - c.h / 2, c.w, c.h); gl.uniform4f(u.uUV, c.uv[0], c.uv[1], c.uv[2], c.uv[3]); gl.uniform1f(u.uRot, c.rot); gl.uniform3fv(u.uTint, c.tint); gl.uniform3fv(u.uRimCol, c.rim); gl.uniform1f(u.uA, c.a); gl.uniform1f(u.uSil, c.sil); gl.uniform3fv(u.uSilCol, c.silCol); gl.uniform1f(u.uLit, c.lit); quad(this.pSpr); }
    gl.disable(gl.BLEND);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    if (S.fx.length) { u = use(this.pFx); for (var x = 0; x < S.fx.length; x++) { var e = S.fx[x]; gl.uniform2f(u.uC, e.x / 640 - 1, 1 - e.y / 360); gl.uniform2f(u.uS, e.s / 640, e.s / 360); gl.uniform1f(u.uRot, e.rot || 0); gl.uniform3fv(u.uCol, e.col); gl.uniform1f(u.uKind, e.kind); gl.uniform1f(u.uA, e.a); gl.uniform1f(u.uK, e.k || 0); quad(this.pFx); } }
    var n = Math.min(this.MAXP, this.gp ? this.gp.length : 0);
    if (n > 0) { var A = this.pArr; for (var j = 0; j < n; j++) { var p = this.gp[j], fl = 1 - p.l / p.m, o = j * 8; A[o] = p.x; A[o + 1] = p.y; A[o + 2] = 0; A[o + 3] = p.s * (0.4 + 0.6 * fl); A[o + 4] = p.c[0]; A[o + 5] = p.c[1]; A[o + 6] = p.c[2]; A[o + 7] = Math.min(1, fl * 2) * p.a; }
      u = use(this.pPart); gl.uniformMatrix4fv(u.uO, false, this.O); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n * 8));
      attr(this.pPart, 'aA', this.bPart, 4, 32, 0); attr(this.pPart, 'aB', this.bPart, 4, 32, 16); gl.drawArrays(gl.POINTS, 0, n); for (var k3 = 0; k3 < 8; k3++) gl.disableVertexAttribArray(k3); }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA.f); gl.viewport(0, 0, this.fA.w, this.fA.h); u = use(this.pBright); tex(u.uTex, 0, this.fScene.t); quad(this.pBright);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fB.f); u = use(this.pBlur); tex(u.uTex, 0, this.fA.t); gl.uniform2f(u.uDir, 2 / this.fA.w, 0); quad(this.pBlur);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fA.f); tex(u.uTex, 0, this.fB.t); gl.uniform2f(u.uDir, 0, 2 / this.fA.h); quad(this.pBlur);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); u = use(this.pOut); tex(u.uScene, 0, this.fScene.t); tex(u.uBloom, 1, this.fA.t);
    gl.uniform2f(u.uFocus, S.focus[0] / 1280, 1 - S.focus[1] / 720); gl.uniform2f(u.uShake, S.shake[0] / 1280, S.shake[1] / 720); gl.uniform2f(u.uShC, S.shock[0] / 1280, 1 - S.shock[1] / 720); gl.uniform3fv(u.uFlashCol, S.flashCol);
    gl.uniform1f(u.uZoom, S.zoom); gl.uniform1f(u.uFlash, S.flash); gl.uniform1f(u.uVig, S.vig); gl.uniform1f(u.uShR, S.shock[2]); gl.uniform1f(u.uShA, S.shock[3]); gl.uniform1f(u.uBl, S.bloom); gl.uniform1f(u.uAsp, asp);
    quad(this.pOut);
  }

    // ---- sound. Recorded effects and music (ElevenLabs; cut and levelled by sfx_make.py), played through WebAudio so they can be layered, pitched and ducked.
  // In Roblox: one Sound per cue with Volume and PlaybackSpeed, the music and the hum as looped Sounds, the ducking as a tween on a SoundGroup's Volume.
  auInit() {                       // runs when the page opens, so every sound is loaded before the first roll; a browser only lets a click START audio, so each click calls it again to wake it
    if (this.au) { if (this.au.state === 'suspended') this.au.resume(); return; }
    if (this.auOff || this.props.sound === false) return;
    var AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC || typeof fetch === 'undefined' || !this.A.sfx) { this.auOff = true; return; }
    var ac = new AC(), self = this, out = ac.createGain(), clip = ac.createWaveShaper(), names = Object.keys(this.A.sfx), curve = new Float32Array(1025);
    for (var i = 0; i < 1025; i++) { var x = (i - 512) / 512; curve[i] = Math.tanh(x * 1.4) / Math.tanh(1.4); }
    // no compressor: the browser's one adds make-up gain, which made every quiet sound loud. A plain gain, and a soft clip only for the moment many layers land on one frame.
    out.gain.value = 0.7; clip.curve = curve; clip.oversample = '2x'; out.connect(clip); clip.connect(ac.destination);
    this.au = ac; this.auBuf = {}; this.auLoops = {};
    this.auFx = ac.createGain(); this.auFx.gain.value = 0.85; this.auFx.connect(out);
    this.auBed = ac.createGain(); this.auBed.gain.value = 1; this.auBed.connect(out);
    this.auDbg = { want: names.length, got: 0, err: null, played: 0, peak: 0, now: 0 }; try { window.__rollsAudio = this.auDbg; } catch (e) {}
    this.auAn = ac.createAnalyser(); this.auAn.fftSize = 2048; clip.connect(this.auAn); this.auArr = new Float32Array(2048);      // a meter on what really leaves the page: I cannot hear it, so I measure it
    names.forEach(function (k) {
      fetch(self.A.sfx[k]).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); })
        .then(function (buf) { self.auBuf[k] = buf; self.auDbg.got++; if (k === 'music' && self.stage !== 'hush' && self.musicBackAt < 0) self.loop('music', self.MUSIC, 1, 2.5); })
        .catch(function (e) { self.auDbg.err = k + ': ' + e; });
    });
  }
  auMeter() { var d = this.auDbg, a = this.auArr, pk = 0; this.auAn.getFloatTimeDomainData(a); for (var i = 0; i < a.length; i++) { var v = a[i] < 0 ? -a[i] : a[i]; if (v > pk) pk = v; } d.now = pk; if (pk > d.peak) d.peak = pk; d.state = this.au.state; d.stage = this.stage; }
  snd(k, vol, rate, delay) {       // one shot: which sound, how loud, how fast (speed is also pitch), seconds from now
    if (!this.A.sfx || !this.A.sfx[k]) return;                    // an element with no sound of its own is simply silent
    if (this.cues.length < 900) this.cues.push([Math.round(this.clock + (delay || 0) * 1000), k]);
    var ac = this.au, buf = ac && this.auBuf[k]; if (!buf) return;
    if (ac.state === 'suspended') ac.resume();
    var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate || 1; g.gain.value = vol === undefined ? 1 : vol;
    s.connect(g); g.connect(this.auFx); s.start(ac.currentTime + (delay || 0)); this.auDbg.played++;
  }
  loop(k, vol, rate, fade) {       // a bed (the music, the hum of the climb): starts it, or glides its volume and speed
    var ac = this.au, buf = ac && this.auBuf[k]; if (!buf) return;
    var L = this.auLoops[k], t = ac.currentTime;
    if (!L) { if (!(vol > 0)) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0.0001; s.connect(g); g.connect(this.auBed); s.start(); L = this.auLoops[k] = { s: s, g: g }; }
    L.g.gain.cancelScheduledValues(t); L.g.gain.setTargetAtTime(Math.max(0.0001, vol), t, Math.max(0.01, (fade === undefined ? 0.15 : fade) / 3));
    L.s.playbackRate.cancelScheduledValues(t); L.s.playbackRate.setTargetAtTime(rate || 1, t, 0.08);
  }

  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; return (v / 1e9).toFixed(2) + 'B'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : +(v / 1e9).toFixed(2) + 'B'; }
  clockText(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  say(text) { this.tip = { text: text, until: this.clock + 3800 }; this.forceUpdate(); }
  gift(d) { var big = d === 7, s = 74 + (d - 1) * 9 + (big ? 14 : 0); return { x: 84 + (d - 1) * 114, s: s }; }      // where day d's gift stands and how big it is: the week grows towards day 7
  num(x, y, text, size, col, delay) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock + (delay || 0) }); if (this.numList.length > 9) this.numList.shift(); }
  burst(x, y, n, col) { for (var q = 0; q < n; q++) { var a = -1.57 + (this.rand() - 0.5) * 2.4, v = 220 + this.rand() * 420; this.gp.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, s: 5 + this.rand() * 7, c: col || [1, 0.8, 0.35], a: 1, l: 0, m: 0.6 + this.rand() * 0.6 }); } }
  left() { var n = (this.got ? 0 : 1); for (var i = 0; i < 5; i++) if (!this.taskGot[i]) n++; for (var j = 0; j < 4; j++) if (!this.playGot[j]) n++; return n; }
  tapAt(x, y) { var g = this.gift(this.day); if (Math.abs(x - g.x) < g.s * 0.6 && y > this.FY - g.s - 20 && y < this.FY + 14) this.openGift(); else for (var d = 1; d <= 7; d++) { var o = this.gift(d); if (d !== this.day && Math.abs(x - o.x) < o.s * 0.5 && y > this.FY - o.s && y < this.FY + 10) { this.snd('ui_tap', 0.4, 0.7); this.say(d < this.day ? 'Day ' + d + ' is claimed.' : 'Day ' + d + ' opens in ' + (d - this.day) + (d - this.day === 1 ? ' day.' : ' days.')); } } }
  openGift() {
    if (this.openAt >= 0) return;
    if (this.got) { this.snd('ui_tap', 0.45, 0.6); this.say('Claimed. The next gift opens in ' + this.clockText(this.resetAt) + '.'); return; }
    this.openAt = this.clock; this.snd('roll_start', 0.5, 1.2); this.snd('drum', 0.5);
  }
  pop() {   // the game's rule for a streak claim
    var K = this.K, d = this.day, r = K.streak[d - 1], beli = K.bestJob * r[0], g = this.gift(d), y = this.FY - g.s * 0.5, x = Math.max(150, g.x);
    this.got = true; this.openAt = -1; this.popAt = this.clock; this.wallet += beli; this.walAt = this.clock + 350; this.rolls += r[1]; this.rollAt = this.clock + 750; this.xp += K.streakXp[0] + K.streakXp[1] * d; this.xpAt = this.clock + 1150; this.shake = 9;
    this.burst(g.x, y, 70); this.fxs.push({ x: g.x, y: y, s: 420, kind: 1, col: [1, 0.82, 0.4], at: this.clock, life: 700 }, { x: g.x, y: y, s: 300, kind: 3, col: [1, 0.9, 0.6], at: this.clock, life: 600 });
    this.num(x - 110, y - 150, '+' + this.fmt(beli) + ' BELI', 40, '#FFE7A0', 0); this.num(x - 110, y - 104, '+' + r[1] + ' OF EVERY ROLL', 27, '#FFFFFF', 400); this.num(x - 110, y - 70, '+' + (K.streakXp[0] + K.streakXp[1] * d) + ' PASS XP', 22, '#D9B8FF', 800);
    this.snd('slam', 0.6); this.snd('coins', 0.55, 1, 0.05); this.snd('ding', 0.4, 1, 0.4); this.snd('ding', 0.4, 1.15, 0.8); this.snd(d === 7 ? 'fanfare' : 'reveal_rare', 0.5, 1, 0.1);
    this.say(d === 7 ? 'Day 7. The week starts again tomorrow.' : 'Tomorrow: ' + this.short(K.bestJob * K.streak[d][0]) + ' Beli and ' + K.streak[d][1] + ' of every roll.');
  }
  claimTask(i) {
    var t = this.T[i], K = this.K, r = K.task[t[3]];
    if (this.taskGot[i]) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (t[2] < t[1]) { this.snd('ui_tap', 0.4); this.say('In the game this button takes you to ' + t[4] + '.'); return; }
    this.taskGot[i] = true; this.rolls += r[0]; this.rollAt = this.clock + 150; this.xp += r[1]; this.xpAt = this.clock + 450;
    var y = 66 + 64 + i * 62 + 20; this.burst(1090, y, 22, [0.6, 1, 0.7]); this.num(900, y - 14, '+' + r[0] + ' OF EVERY ROLL', 22, '#FFFFFF', 0); this.num(900, y + 12, '+' + r[1] + ' PASS XP', 17, '#D9B8FF', 250);
    this.snd('stash', 0.5); this.snd('ding', 0.4, 1 + 0.06 * i, 0.12); if (this.left() === 0) this.allDone();
  }
  claimPlay(i) {
    var p = this.K.play[i];
    if (this.playGot[i]) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (this.playMin < p[0]) { this.snd('ui_tap', 0.45, 0.6); this.say((p[0] - this.playMin) + ' more minutes of play today.'); return; }
    var beli = this.K.bestJob * p[1], x = 872 + 20 + i * 89 + 41;
    this.playGot[i] = true; this.wallet += beli; this.walAt = this.clock + 250; this.rolls += Math.max(1, Math.floor(p[2] / this.K.kinds)); this.rollAt = this.clock + 500;
    this.burst(x, 560, 26); this.num(x - 90, 470, '+' + this.fmt(beli), 26, '#FFE7A0', 0); this.snd('coins', 0.5); this.snd('ding', 0.4, 1.1, 0.15); if (this.left() === 0) this.allDone();
  }
  allDone() { this.fxs.push({ x: 137, y: 151, s: 420, kind: 1, col: [1, 0.85, 0.45], at: this.clock + 500, life: 800 }); this.snd('glory', 0.5, 1, 0.5); this.say('Everything for today is claimed.'); }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; this.grab(null);
    var c = this.clock, i;
    this.shake *= Math.pow(0.02, dt); this.resetAt = Math.max(0, this.resetAt - dt);
    if (this.openAt >= 0 && c - this.openAt >= 520) this.pop();
    // the gold glints
    this.glint += dt * 9; while (this.glint >= 1) { this.glint -= 1; var gy = 110 + this.rand() * 330, gx = 832 - (gy - 85) * 0.42 + (this.rand() - 0.5) * 2 * (20 + (gy - 85) * 1.0); if (gx < 860 && gx > 250) this.fxs.push({ x: gx, y: gy, s: 20 + this.rand() * 38, kind: 3, col: [1, 0.92, 0.65], at: c, life: 380 + this.rand() * 400 }); }
    if (this.gp.length < 60 && this.rand() < dt * 8) this.gp.push({ x: 640 + this.rand() * 300, y: 60 + this.rand() * 330, vx: (this.rand() - 0.5) * 10, vy: 6 + this.rand() * 10, g: 0, s: 2 + this.rand() * 2.5, c: [1, 0.85, 0.5], a: 1, l: 0, m: 3 + this.rand() * 3 });      // dust in the light from the hatch
    var out = []; for (i = 0; i < this.gp.length; i++) { var q = this.gp[i]; q.l += dt; if (q.l >= q.m) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; out.push(q); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1900; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 7); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, i;
    var pk = cl(1 - (c - this.popAt) / 700);
    var S = { dim: 1, px: [1 / 1280, 1 / 160], crew: [], fx: [], zoom: 1 + 0.03 * pk, focus: [this.gift(this.day).x, this.FY - 60], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0.22 * pk * pk, flashCol: [1, 0.86, 0.5], vig: 0.3, shock: [0, 0, 9, 0], bloom: 0.55 + 0.4 * pk };
    for (var d = 1; d <= 7; d++) { var g = this.gift(d), done = d < this.day || (d === this.day && this.got), today = d === this.day && !this.got, op = today && this.openAt >= 0 ? (c - this.openAt) / 520 : 0, h = g.s * (this.CELL[0][1] / 150), w = g.s * (this.CELL[0][0] / 150);
      var lx = cl(1 - Math.abs(g.x - 560) / 620), br = today ? 1.05 : 0.72 + 0.14 * lx, hop = today ? 9 * Math.abs(Math.sin(t * 3.2)) * (op > 0 ? 0 : 1) : 0, sc = 1 + (today ? 0.04 * Math.sin(t * 6.4) : 0) + 0.25 * op * op;
      S.crew.push({ uv: [0, 0, 0.125, 1], x: g.x + (op > 0 ? Math.sin(c * 0.09) * 5 * op : 0), y: this.FY - hop, w: g.s * 1.0667 * sc, h: g.s * 1.0667 * sc, rot: op > 0 ? Math.sin(c * 0.075) * 0.16 * op : today ? 0.05 * Math.sin(t * 3.2) : 0,
        tint: [br * 1.0, br * 0.92, br * 0.84], rim: [1.0, 0.7, 0.3], a: done ? 0.5 : 1, sil: done ? 1 : 0, silCol: [0.05, 0.06, 0.11], lit: today ? 0.16 + 0.08 * Math.sin(t * 6.4) + 0.8 * op : 0 });
      if (today) S.fx.push({ x: g.x, y: this.FY - g.s * 0.5, s: g.s * 2.6, kind: 0, col: [1, 0.72, 0.3], a: 0.26 + 0.08 * Math.sin(t * 3.2) + 0.5 * op });
      if (d === 7 && !done) S.crew.push({ uv: [0.5, 0, 0.125, 1], x: g.x, y: this.FY - g.s * 1.02 - 6 - 4 * Math.sin(t * 2), w: 58, h: 58, rot: 0.08 * Math.sin(t * 1.4), tint: [1, 0.95, 0.85], rim: [1, 0.8, 0.4], a: 1, sil: 0, silCol: [0, 0, 0], lit: 0.1 }); }      // a crown over the seventh day
    var L = [[360, 235, 1], [543, 139, 0.8], [663, 100, 0.7], [967, 135, 0.8], [1017, 121, 0.9]];      // the hanging lanterns of the painting
    for (i = 0; i < L.length; i++) S.fx.push({ x: L[i][0], y: L[i][1], s: 150 * L[i][2], kind: 0, col: [1, 0.6, 0.2], a: 0.2 + 0.06 * Math.sin(t * 7.1 + i * 2.3) * Math.sin(t * 3.3 + i) });
    S.fx.push({ x: 804, y: 60, s: 560, kind: 0, col: [1, 0.85, 0.5], a: 0.10 + 0.03 * Math.sin(t * 0.9) });
    for (i = 0; i < this.fxs.length; i++) { var x = this.fxs[i], fk = (c - x.at) / x.life; if (fk < 0) continue; S.fx.push({ x: x.x, y: x.y, s: x.s, kind: x.kind, col: x.col, a: x.kind === 3 ? Math.sin(fk * 3.1416) * 0.9 : (1 - fk) * 0.8, k: fk * 0.95, rot: x.kind === 3 ? 0.4 * fk : 0 }); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08', plain = 'background:rgba(10,14,30,.88);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)', doneS = 'background:rgba(123,240,164,.10);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.5)';
    var pop = function (at) { return cl(1 - Math.abs(c - at - 150) / 300); }, left = this.left(), all = 10;
    var days = [1, 2, 3, 4, 5, 6, 7].map(function (d) { var g = self.gift(d), r = K.streak[d - 1], done = d < self.day || (d === self.day && self.got), today = d === self.day && !self.got, next = self.got && d === self.day + 1, tagY = self.FY - g.s * 1.07 - (d === 7 ? 74 : 30);
      return { style: 'left:' + g.x + 'px', name: 'DAY ' + d, nameStyle: 'color:' + (done ? '#7BF0A4' : today ? '#FFE7A0' : '#fff') + ';text-shadow:0 1px 6px #05060E', pay: done ? 'CLAIMED' : '+' + self.short(K.bestJob * r[0]), payStyle: 'color:' + (done ? '#7BF0A4' : '#FFE7A0'), rolls: done ? '' : r[1] + ' of every roll',
        tag: today ? 'TAP!' : next ? 'TOMORROW' : done ? '✓' : d === 7 ? r[1] * K.kinds + ' ROLLS' : '', tagStyle: 'left:' + g.x + 'px;top:' + tagY.toFixed(0) + 'px;' + (today ? 'background:#FFC440;color:#2A1406;border:2px solid #2A1406;box-shadow:0 0 ' + (14 + 6 * Math.sin(t * 6)).toFixed(0) + 'px #FFC440;transform:translateX(-50%) translateY(' + (-9 * Math.abs(Math.sin(t * 3.2))).toFixed(1) + 'px)' + (self.openAt >= 0 ? ';opacity:0' : '')
          : next ? 'background:rgba(6,10,24,.9);color:#FFE7A0;border:1.5px solid rgba(255,196,64,.7)' : done ? 'top:' + (self.FY - g.s * 0.62).toFixed(0) + 'px;background:rgba(6,20,12,.9);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.7);font-size:14px' : d === 7 ? 'background:rgba(40,26,4,.92);color:#FFE7A0;border:1.5px solid rgba(255,196,64,.7)' : none) }; });
    var tasks = this.T.map(function (k, i) { var got = self.taskGot[i], ok = k[2] >= k[1], r = K.task[k[3]];
      return { box: 'top:' + (64 + i * 62) + 'px;' + (got ? 'background:rgba(123,240,164,.06);border:1.5px solid rgba(123,240,164,.3);opacity:.72' : ok ? 'background:rgba(255,196,64,.10);border:1.5px solid rgba(255,196,64,.7);box-shadow:0 0 ' + (8 + 4 * Math.sin(t * 4 + i)).toFixed(0) + 'px rgba(255,180,40,.35)' : 'background:rgba(255,255,255,.045);border:1.5px solid rgba(160,185,230,.25)'),
        name: k[0], nameStyle: 'color:' + (got ? '#7BF0A4' : '#fff'), bar: 'width:' + Math.round(100 * Math.min(1, k[2] / k[1])) + '%;background:' + (ok ? '#7BF0A4' : '#FFC440'), count: Math.min(k[1], k[2]) + ' / ' + k[1], pay: r[0] + ' of every roll  ·  ' + r[1] + ' pass XP',
        tap: self.onTask[i], btnText: got ? 'DONE ✓' : ok ? 'CLAIM' : 'GO', btn: got ? doneS + ';font-size:12.5px' : ok ? gold : plain }; });
    var plays = K.play.map(function (p, i) { var got = self.playGot[i], ok = self.playMin >= p[0];
      return { box: 'left:' + (20 + i * 89) + 'px;' + (got ? 'background:rgba(123,240,164,.06);border:1.5px solid rgba(123,240,164,.3);opacity:.72' : ok ? 'background:rgba(255,196,64,.10);border:1.5px solid rgba(255,196,64,.7)' : 'background:rgba(255,255,255,.045);border:1.5px solid rgba(160,185,230,.25)'),
        time: p[0] < 60 ? p[0] + ' MIN' : p[0] === 90 ? '90 MIN' : p[0] / 60 + ' HOURS', beli: '+' + self.short(K.bestJob * p[1]), rolls: p[2] + ' rolls', tap: self.onPlay[i], footText: got ? '✓' : ok ? 'CLAIM' : (p[0] - self.playMin) + ' MIN', foot: got ? doneS : ok ? gold : plain }; });
    return {
      tabs: this.tabs, days: days, tasks: tasks, plays: plays, bgStyle: 'background-image:url(' + this.A.hold + ')',
      nums: this.numList.map(function (n) { var kk = (c - n.at) / 1900; if (kk < 0) return { text: '', style: none }; var pp = cl(kk / 0.07); return { text: n.text, style: 'left:' + n.x.toFixed(0) + 'px;top:' + (n.y - 30 * kk).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - kk) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pp + 0.3 * Math.max(0, 1 - kk / 0.15)).toFixed(2) + ')' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * pop(this.walAt)).toFixed(3) + ')',
      rollText: 'ROLLS  ' + this.rolls + ' OF EACH', rollStyle: 'transform:scale(' + (1 + 0.16 * pop(this.rollAt)).toFixed(3) + ')', xpText: 'PASS XP  ' + this.xp.toLocaleString('en-US'), xpStyle: 'transform:scale(' + (1 + 0.16 * pop(this.xpAt)).toFixed(3) + ')',
      streakText: 'DAILY STREAK  ·  DAY ' + this.day, streakRule: 'Miss a day and it waits for you, once. Miss two and it starts over.',
      todayText: left === 0 ? 'ALL CLAIMED' : (all - left) + ' OF ' + all + ' CLAIMED', todayStyle: 'color:' + (left === 0 ? '#7BF0A4' : '#FFE7A0'), todayBar: 'width:' + (100 * (all - left) / all) + '%',
      resetText: 'NEW IN ' + this.clockText(this.resetAt), playText: 'PLAYTIME TODAY  ·  ' + (this.playMin < 60 ? this.playMin + ' MIN' : Math.floor(this.playMin / 60) + ' H ' + (this.playMin % 60) + ' MIN'), playBar: 'width:' + (100 * Math.min(1, this.playMin / 180)).toFixed(1) + '%',
      demoPlay: this.onDemoPlay, demoDay: this.onDemoDay, showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}); } };
