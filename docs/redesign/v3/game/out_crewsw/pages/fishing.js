PAGES["fishing"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.buy{transition:transform .14s cubic-bezier(.2,1.6,.4,1),filter .14s}.buy:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.95)}\n.soft{transition:filter .14s,transform .14s}.soft:hover{filter:brightness(1.3)}.soft:active{transform:scale(.94)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}\n</style>\n", "tpl": "\n\n<div style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #05070F; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; background-size: 100% 100%; {{bgStyle}}\"></div>      <!-- the painting as a plain picture: seen until the live stage has started, and if it cannot start -->\n  <!-- the pier at sunset, with living water. Tap the water to cast and to hook -->\n  <canvas id=\"gx\" width=\"1280\" height=\"720\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; cursor: pointer\"></canvas>\n\n  <!-- the line, the float, the ring that closes when something bites, and the catch coming out of the water -->\n  <sc-for list=\"{{segs}}\" as=\"g\" hint-placeholder-count=\"10\"><div style=\"position: absolute; height: 1.6px; background: rgba(255,246,225,.82); transform-origin: 0 50%; pointer-events: none; {{g.style}}\"></div></sc-for>\n  <div style=\"position: absolute; width: 18px; height: 24px; margin: -16px 0 0 -9px; border-radius: 50% 50% 46% 46%; background: linear-gradient(180deg, #F0392B 0 52%, #FAF6EC 52% 100%); border: 1.5px solid #2A1406; box-shadow: inset -3px -2px 0 rgba(0,0,0,.18), 0 2px 5px rgba(0,0,0,.35); pointer-events: none; {{floatStyle}}\"></div>\n  <div style=\"position: absolute; border-radius: 50%; box-sizing: border-box; pointer-events: none; {{ringOut}}\"></div>\n  <div style=\"position: absolute; border-radius: 50%; box-sizing: border-box; pointer-events: none; {{ringIn}}\"></div>\n  <div style=\"position: absolute; font-family: 'Luckiest Guy', cursive; font-size: 54px; line-height: 1; color: #fff; -webkit-text-stroke: 6px #B81E12; paint-order: stroke fill; pointer-events: none; {{bangStyle}}\">!</div>\n  <div style=\"position: absolute; width: 160px; height: 160px; margin: -80px 0 0 -80px; background-size: 640px 320px; pointer-events: none; {{catchStyle}}\"></div>\n\n  <!-- what you just caught -->\n  <div style=\"position: absolute; left: 400px; top: 150px; width: 480px; text-align: center; pointer-events: none; {{plate}}\">\n    <div style=\"display: inline-flex; align-items: center; height: 22px; padding: 0 12px; border-radius: 11px; font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 2.5px; font-weight: 700; color: #0A0C1C; {{pillStyle}}\">{{pillText}}</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 44px; line-height: 1; letter-spacing: 1.5px; color: #fff; -webkit-text-stroke: 5px #1A0F04; paint-order: stroke fill; white-space: nowrap; margin-top: 6px; {{nameStyle}}\">{{nameText}}</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 28px; line-height: 1; letter-spacing: 1px; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; white-space: nowrap; margin-top: 6px; {{gainStyle}}\">{{gainText}}</div>\n  </div>\n\n  <sc-for list=\"{{nums}}\" as=\"n\" hint-placeholder-count=\"3\"><div style=\"position: absolute; font-family: 'Luckiest Guy', cursive; line-height: 1; letter-spacing: 1px; white-space: nowrap; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; pointer-events: none; {{n.style}}\">{{n.text}}</div></sc-for>\n\n  <!-- your Beli -->\n  <div style=\"position: absolute; left: 22px; top: 12px; display: flex; align-items: center; gap: 10px; pointer-events: none\">\n    <div style=\"display: none; width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF1B0, #FFC440 45%, #B8780E); border: 2.5px solid #5A3606; box-shadow: 0 0 16px rgba(255,196,64,.6); {{coinStyle}}\"></div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 34px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; display: none; transform-origin: 0 50%; {{walStyle}}\">{{walText}}</div>\n  </div>\n\n  <!-- the streak: every catch pays more, up to double; an old boot breaks it -->\n  <div style=\"position: absolute; left: 22px; top: 16px; width: 236px; height: 70px; border-radius: 14px; box-sizing: border-box; border: 1.5px solid; backdrop-filter: blur(5px); {{stBox}}\">\n    <div style=\"position: absolute; left: 12px; top: 8px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB\">CATCH STREAK</div>\n    <div style=\"position: absolute; left: 12px; top: 22px; font-family: 'Luckiest Guy', cursive; font-size: 28px; line-height: 1; transform-origin: 0 60%; {{stNumStyle}}\">{{stNum}}</div>\n    <div style=\"position: absolute; right: 12px; top: 24px; font-family: 'Luckiest Guy', cursive; font-size: 19px; line-height: 1; {{stBonusStyle}}\">{{stBonus}}</div>\n    <div style=\"position: absolute; left: 12px; top: 54px; width: 212px; height: 7px; border-radius: 4px; background: rgba(160,185,230,.18)\"><div style=\"height: 7px; border-radius: 4px; {{stFill}}\"></div></div>\n  </div>\n\n  <!-- what is biting: every catch there is, your real odds, what it pays you -->\n  <sc-for list=\"{{tiles}}\" as=\"c\" hint-placeholder-count=\"8\">\n    <div style=\"position: absolute; top: 10px; width: 116px; height: 66px; border-radius: 12px; box-sizing: border-box; border: 1.5px solid; backdrop-filter: blur(5px); {{c.box}}\">\n      <div style=\"position: absolute; left: 3px; top: 9px; width: 48px; height: 48px; background-size: 192px 96px; {{c.pic}}\"></div>\n      <div style=\"position: absolute; left: 54px; top: 8px; width: 60px; font-family: Michroma, sans-serif; font-size: 6.5px; letter-spacing: .6px; font-weight: 700; line-height: 1.15; {{c.nameStyle}}\">{{c.name}}</div>\n      <div style=\"position: absolute; left: 54px; top: 29px; font-family: 'Luckiest Guy', cursive; font-size: 13px; line-height: 1; color: #fff; white-space: nowrap\">{{c.odds}}</div>\n      <div style=\"position: absolute; left: 54px; top: 46px; font-family: 'Roboto Mono', monospace; font-size: 9.5px; font-weight: 700; white-space: nowrap; {{c.payStyle}}\">{{c.pay}}</div>\n    </div>\n  </sc-for>\n\n  <!-- what you do -->\n  <div style=\"position: absolute; left: 300px; top: 572px; width: 680px; display: flex; justify-content: center; align-items: center; gap: 12px\">\n    <div style=\"position: relative; width: 112px; height: 60px; border-radius: 14px; box-sizing: border-box; background: rgba(10,14,30,.85); border: 1.5px solid rgba(160,185,230,.3)\">\n      <div style=\"position: absolute; left: 0; top: 6px; width: 110px; text-align: center; font-family: Michroma, sans-serif; font-size: 6.5px; letter-spacing: 1.5px; font-weight: 700; color: #8FA0C2\">LAST CATCHES</div>\n      <sc-for list=\"{{hist}}\" as=\"h\" hint-placeholder-count=\"12\"><div style=\"position: absolute; width: 11px; height: 11px; border-radius: 50%; box-sizing: border-box; {{h.style}}\"></div></sc-for>\n    </div>\n    <button class=\"buy\" aria-label=\"Cast your line, or hook the fish\" onClick=\"{{act}}\" style=\"position: relative; width: 300px; height: 62px; border-radius: 18px; overflow: hidden; font-family: 'Luckiest Guy', cursive; font-size: 28px; line-height: .95; letter-spacing: 2px; {{actStyle}}\"><div style=\"position: absolute; left: 0; top: 0; height: 62px; background: rgba(255,255,255,.22); {{coolFill}}\"></div><div style=\"position: relative\">{{actText}}<div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2px; margin-top: 3px\">{{actSub}}</div></div></button>\n    <button class=\"buy\" aria-label=\"Auto-fish game pass\" onClick=\"{{auto}}\" style=\"width: 112px; height: 60px; border-radius: 14px; font-family: 'Luckiest Guy', cursive; font-size: 19px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{autoStyle}}\">{{autoText}}<div style=\"font-family: Michroma, sans-serif; font-size: 6.5px; letter-spacing: 1px; font-weight: 700; margin-top: 5px\">{{autoSub}}</div></button>\n  </div>\n\n  <sc-if value=\"{{showTip}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 340px; top: 544px; width: 600px; text-align: center; font-size: 13px; font-weight: 800; color: #FFF3D0; text-shadow: 0 1px 8px #05060E, 0 0 3px #05060E; pointer-events: none\">{{tipText}}</div>\n  </sc-if>\n</div>", "props": {"start": "new player", "nextCatch": "by the odds", "sound": true}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {"pier": "assets/23bdfbbec89f4f1844cbace867c8f99c.jpg", "catches": "assets/431558d96dd0ce45563ce99bc3e88912.png", "sfx": {"ui_tap": "assets/s_tap.wav", "roll_start": "assets/baf9b9db33f2ca6cec6f0d68632b568c.webm", "ring_lock": "assets/19c0841721af5a66946ddfa4a68c110a.webm", "hum": "assets/056e52f72cf1fe20faf1d516ed577901.webm", "reveal_low": "assets/14705d687f15988be0969ec1569402db.webm", "ding": "assets/s_plink.wav", "reveal_rare": "assets/f9ae34ff0b201cb7f09998491b7d7579.webm", "reveal_epic": "assets/288e281cdb64355c546a5e8f139d47ce.webm", "reveal_legend": "assets/fd1c7003b07ea1b4bf6ffbe25e432974.webm", "reveal_mythic": "assets/82a17d9ea473e30f67d25e691c9968d8.webm", "heartbeat": "assets/e5694d457665304990e481f90dc13419.webm", "cut": "assets/109d65033d55efddd508afac789c53b5.webm", "morph": "assets/a92f05cc1f5cd299fd8910bf92b2b3bc.webm", "ignite": "assets/40a4bd79c1891753441012c654666497.webm", "drum": "assets/ef3de6587636a210467fc978b1b9c66b.webm", "hit": "assets/a815fcae6123424c7a4be92853f7abfd.webm", "glory": "assets/32776c6c6b6c96808744ca93243b4e25.webm", "el_bomb": "assets/c9983841b68bd73b4f2d660db26509fe.webm", "el_flower": "assets/15a57d470a8b0e69b533e8eef711defe.webm", "el_ice": "assets/b733e8bc225f786d3bad4c983803b966.webm", "el_fire": "assets/55af862b49462bb37e90f60ec98629e5.webm", "el_dark": "assets/4c0eb281f1afc523893f70f754f0f9f2.webm", "el_bolt": "assets/6d3ba0d840c3e9830a9fd12e88a05c9f.webm", "stash": "assets/6b106dad710eb77f584c082080c92661.webm", "eat": "assets/c0c31991eb671834379c2f21d3e1515c.webm", "power": "assets/48ba821a1f19502f5afad0b64625741a.webm", "letgo": "assets/415caa1e26ae302b8d9c88b70d0476b5.webm", "unlock": "assets/fbdfac9df0440b0785bf552aebe831ce.webm", "coins": "assets/s_pour.mp3", "luck_on": "assets/3b9cacf1e61941fa3be21c5dca1f574f.webm", "slam": "assets/051db2db4dbd300d92311e7986107b51.webm", "horn": "assets/4ddce63459683a1c630ee3cf141c4494.webm", "fanfare": "assets/aa56bee6cee687bb2303c230f8602f69.webm", "plop": "assets/c2ced6a455e55b03c671ca1d59e2a27d.webm", "splash": "assets/331db5bfe2e0a67d085fd2e92a500f5c.webm", "reel": "assets/0212d80df011e89ea62dbd9abda3ea00.webm", "cast": "assets/4c3060098281ce6c85df9f101e3668f5.webm"}};
    // the game's catch table (docs/game/08 section 8.3): name, weight, extra weight per point of fishing luck, Beli before multipliers, what else it gives, its colour, the shadow it throws (size, box shape, glow), its sound
    this.CATCH = [
      { name: 'Old Boot', tag: 'JUNK', w: 120, lk: 0, beli: 0, extra: '', col: '#8A93A6', sz: 0.022, box: 0, glow: [0, 0, 0], snd: 'letgo' },
      { name: 'Small Fish', tag: 'COMMON', w: 380, lk: 0, beli: 10000, extra: '', col: '#C9D6EC', sz: 0.020, box: 0, glow: [0, 0, 0], snd: 'reveal_low' },
      { name: 'Reef Fish', tag: 'RARE', w: 180, lk: 2, beli: 50000, extra: '', col: '#3C96FF', sz: 0.028, box: 0, glow: [0, 0, 0], snd: 'reveal_rare' },
      { name: 'Big Fish', tag: 'EPIC', w: 90, lk: 1, beli: 200000, extra: '', col: '#AF5AFF', sz: 0.046, box: 0, glow: [0, 0, 0], snd: 'reveal_epic' },
      { name: 'Golden Fish', tag: 'LEGENDARY', w: 25, lk: 0.5, beli: 1000000, extra: '', col: '#FFB428', sz: 0.034, box: 0, glow: [1, 0.78, 0.2], snd: 'reveal_legend' },
      { name: 'Supply Crate', tag: 'SUPPLY', w: 6, lk: 0, beli: 0, extra: '+1 STYLE OR WEAPON ROLL', col: '#50D76E', sz: 0.030, box: 1, glow: [0, 0, 0], snd: 'reveal_rare' },
      { name: 'Treasure Chest', tag: 'TREASURE', w: 3, lk: 0.25, beli: 500000, extra: '+1 ROLL', col: '#FF3C6E', sz: 0.034, box: 1, glow: [1, 0.78, 0.2], snd: 'reveal_mythic' },
      { name: 'Devil Fruit', tag: 'DEVIL FRUIT', w: 3, lk: 0.15, beli: 0, extra: '+1 FRUIT ROLL', col: '#FFFFFF', sz: 0.028, box: 0, glow: [0.75, 0.4, 1], snd: 'reveal_legend' }];
    // the knobs: seconds between casts, Beli doubling per boss beaten, streak bonus per catch and its cap, what a boot costs; then the timing of one cast in ms
    this.K = { cool: 5000, perBoss: 2, streakStep: 0.05, streakCap: 1.0, boot: 3, fly: 550, bite: 900, perfect: [0.62, 0.92], reel: 450, show: 1150 };
    this.PT = { from: [455, 742], fl: [1035, 545], hold: [865, 330], bucket: [200, 548], wallet: [42, 32], lantern: [227, 200] };
    var mid = this.props.start === 'a few bosses in';
    this.B = mid ? 3 : 0; this.luck = mid ? 6 : 0; this.streak = mid ? 12 : 0; this.wallet = window.WALLET; this.shown = this.wallet; this.casts = 0;
    this.script = mid ? [] : [1, 2, 1, 0, 3, 1, 4, 1, 7];      // the first casts on this board are set, so the whole range is seen; after that it is the real odds
    this.hist = mid ? [1, 1, 2, 0, 1, 3, 1, 2, 1, 1, 4, 1] : [];
    this.stage = 'idle'; this.at = 0; this.castAt = -99999; this.res = 1; this.q = 1; this.waitDur = 1400; this.auto = false; this.autoHookAt = 0; this.gain = 0; this.lost = 0; this.safe = false;
    this.clock = 0; this.lastReal = 0; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = [];
    this.gp = []; this.fxs = []; this.numList = []; this.ripA = -99999; this.ripB = -99999; this.landAt = -99999; this.walAt = -99999; this.stAt = -99999; this.shake = 0; this.seed = 8128; this.tip = { text: 'Tap the water to cast. When something bites, tap again as the ring turns green.', until: 9000 };
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onAct = function (e) { self.grab(e); self.act(); };
    this.onAuto = function (e) { self.grab(e); self.auto = !self.auto; self.snd('ui_tap', 0.35); self.say(self.auto ? 'In the game this is the Auto Fish pass: it casts and hooks for you. It never hooks perfect.' : 'Auto-fish off.'); };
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
    if (cv.addEventListener) cv.addEventListener('pointerdown', function () { self.auInit(); self.act(); });
  }
    // =====================================================================================================
  // THE FISHING STAGE (methods of the board's Component class; build.py pastes this file into it)
  // The sunset-pier painting with living water: the sea shimmers, rings spread from the float and bend the picture,
  // a shadow comes up under the surface (its size, shape and glow say what is biting), drops fly, then one pass
  // for glow and flash. Board pixels, x right, y down. In Roblox: the painting as an image; rings, shadow and
  // drops as UI images and tweens; the bending of the water is the one thing that needs an EditableImage or is left out.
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
    // the painting with its water alive. uFl: the float. uRip: two rings (age, age, strength, strength). uSh: the shadow under the surface (x, y, size, how dark); uShBox: a box shape; uShCol: its glow
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim,uT,uAsp,uShBox;uniform vec2 uFl;uniform vec4 uRip,uSh;uniform vec3 uShCol;varying vec2 vUv;' +
      'void main(){vec2 uv=vec2(vUv.x,1.-vUv.y);float water=smoothstep(.605,.64,uv.y);uv.x+=sin(uv.y*150.+uT*1.7)*.0010*water;' +
      'vec2 d=(uv-uFl)*vec2(uAsp,2.3);float r=length(d);vec2 n=d/(r+1e-4);float w=(sin(r*95.-uRip.x*10.)*exp(-uRip.x*1.1)*uRip.z+sin(r*95.-uRip.y*10.)*exp(-uRip.y*1.1)*uRip.w)*exp(-r*7.)*water;uv+=n*w*.004;' +
      'vec3 c=texture2D(uTex,uv).rgb*uDim;c+=vec3(1.,.95,.8)*max(w,0.)*.22;' +
      'vec2 sd=(uv-uSh.xy)*vec2(uAsp,2.3);float sl=mix(length(sd),max(abs(sd.x),abs(sd.y))*1.15,uShBox);float body=(1.-smoothstep(uSh.z*.55,uSh.z,sl))*uSh.w*water;' +
      'c*=1.-.72*body;c+=uShCol*(1.-smoothstep(0.,uSh.z*1.9,sl))*.40*uSh.w*water;gl_FragColor=vec4(c,1.);}');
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
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.pier; }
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
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uAsp, asp); gl.uniform2f(u.uFl, S.fl[0] / 1280, S.fl[1] / 720); gl.uniform4fv(u.uRip, S.rip); gl.uniform4f(u.uSh, S.sh[0] / 1280, S.sh[1] / 720, S.sh[2], S.sh[3]); gl.uniform3fv(u.uShCol, S.shCol); gl.uniform1f(u.uShBox, S.shBox); quad(this.pImg);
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

  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; if (v < 1e12) return (v / 1e9).toFixed(v < 1e10 ? 2 : 1) + 'B'; return (v / 1e12).toFixed(2) + 'T'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : v < 1e12 ? +(v / 1e9).toFixed(1) + 'B' : +(v / 1e12).toFixed(1) + 'T'; }      // a number for a small tile
  weight(i) { var C = this.CATCH[i]; return C.w + Math.floor(C.lk * this.luck); }
  total() { var s = 0; for (var i = 0; i < this.CATCH.length; i++) s += this.weight(i); return s; }
  bonus(streak) { return Math.min(streak * this.K.streakStep, this.K.streakCap); }
  beliOf(i, streak) { return Math.floor(this.CATCH[i].beli * Math.pow(this.K.perBoss, this.B) * (1 + this.bonus(streak))); }      // the game's rule: base x 2 per boss beaten x the streak
  canCast() { return this.stage === 'idle' && this.clock >= this.castAt + this.K.cool; }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  num(x, y, text, size, col) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock }); if (this.numList.length > 6) this.numList.shift(); }
  drops(n, x, y, up, col) { for (var i = 0; i < n; i++) { var a = -1.57 + (this.rand() - 0.5) * 1.9, v = up * (0.4 + this.rand() * 0.8); this.gp.push({ x: x + (this.rand() - 0.5) * 26, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, s: 3 + this.rand() * 5, c: col, a: 0.9, l: 0, m: 0.5 + this.rand() * 0.5 }); } }
  act() {   // one button does it all: cast, then hook
    if (this.stage === 'bite') { this.hook(); return; }
    if (this.stage === 'fly' || this.stage === 'wait') { this.num(this.PT.fl[0] - 70, this.PT.fl[1] - 120, 'NOT YET', 22, '#C9D6EC'); return; }
    if (this.canCast()) this.cast();
  }
  cast() {
    var forced = ['Old Boot', 'Small Fish', 'Reef Fish', 'Big Fish', 'Golden Fish', 'Supply Crate', 'Treasure Chest', 'Devil Fruit'].indexOf(this.props.nextCatch), r = -1;
    if (forced >= 0) r = forced; else if (this.script.length) r = this.script.shift(); else { var x = this.rand() * this.total(), acc = 0; for (var i = 0; i < this.CATCH.length; i++) { acc += this.weight(i); if (x < acc) { r = i; break; } } }
    this.res = r < 0 ? 1 : r; this.stage = 'fly'; this.at = this.clock; this.castAt = this.clock; this.casts++; this.waitDur = 900 + this.rand() * 1000; this.q = 1; this.tip = null;
    this.snd('cast', 0.5);
  }
  hook(late) {
    var p = (this.clock - this.at) / this.K.bite, f = this.PT.fl;
    this.q = late ? 0 : p >= this.K.perfect[0] && p <= this.K.perfect[1] && !this.autoNow ? 2 : 1; this.autoNow = false;
    this.stage = 'reel'; this.at = this.clock; this.snd('reel', 0.4);
    this.num(f[0] - (this.q === 2 ? 96 : 70), f[1] - 150, this.q === 2 ? 'PERFECT!' : this.q === 1 ? 'HOOKED' : 'LATE', this.q === 2 ? 40 : 28, this.q === 2 ? '#7BF0A4' : this.q === 1 ? '#FFFFFF' : '#C9D6EC');
    if (this.q === 2) this.snd('ding', 0.4, 1.3);
  }
  land() {   // the catch comes out of the water: this is where the game's rules are applied
    var C = this.CATCH[this.res], f = this.PT.fl, hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    this.gain = this.beliOf(this.res, this.streak); this.safe = false; this.lost = 0;
    if (this.res === 0) { if (this.q === 2) this.safe = true; else { this.lost = Math.min(this.streak, this.K.boot); this.streak -= this.lost; } }      // NEW, not in the game: a perfect hook keeps the streak when it is a boot...
    else this.streak += this.q === 2 ? 2 : 1;                                                                                                              // ...and builds it twice as fast
    this.wallet += this.gain; this.walAt = this.clock + 450; this.stAt = this.clock; this.hist.push(this.res); this.hist = this.hist.slice(-12);
    this.stage = 'show'; this.at = this.clock; this.landAt = this.clock; this.ripB = this.clock; this.shake = 3 + this.res * 1.6;
    this.drops(26 + this.res * 8, f[0], f[1], 520 + this.res * 40, [0.8, 0.95, 1]); this.fxs.push({ x: f[0], y: f[1], s: 200 + this.res * 30, kind: 1, col: hex(C.col), at: this.clock, life: 600 });
    this.snd('splash', 0.5); this.snd(C.snd, this.res === 0 ? 0.3 : 0.55, 1, 0.12); if (this.res >= 6) this.snd('glory', 0.4, 1, 0.3); if (this.res === 4 || this.res === 6) this.snd('coins', 0.4, 1, 0.5);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.lastReal = performance.now();
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    this.clock += dtm; this.grab(null);
    var c = this.clock, st = this.stage, K = this.K, f = this.PT.fl, i;
    this.shake *= Math.pow(0.02, dt);
    if (st === 'fly' && c >= this.at + K.fly) { this.stage = 'wait'; this.at = c; this.ripA = c; this.drops(8, f[0], f[1], 220, [0.8, 0.95, 1]); this.snd('plop', 0.35); }
    else if (st === 'wait' && c >= this.at + this.waitDur) { this.stage = 'bite'; this.at = c; this.ripB = c; this.drops(10, f[0], f[1], 260, [0.8, 0.95, 1]); this.snd('ring_lock', 0.35, 1.3); this.autoHookAt = c + K.bite * 0.45; }
    else if (st === 'bite') { if (this.auto && c >= this.autoHookAt) { this.autoNow = true; this.hook(); } else if (c >= this.at + K.bite) this.hook(true); }
    else if (st === 'reel' && c >= this.at + K.reel) this.land();
    else if (st === 'show' && c >= this.at + K.show) this.stage = 'idle';
    else if (st === 'idle' && this.auto && this.canCast()) this.cast();
    var out = []; for (i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; out.push(p); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1300; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 8); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  // where the float is right now (board pixels), and how much of it shows
  floatAt() {
    var c = this.clock, t = c / 1000, st = this.stage, a = this.PT.from, f = this.PT.fl, u;
    if (st === 'fly') { u = Math.min(1, (c - this.at) / this.K.fly); return [a[0] + (f[0] - a[0]) * u, a[1] - 40 + (f[1] - a[1] + 40) * u - 190 * 4 * u * (1 - u), 1]; }
    if (st === 'wait') { u = (c - this.at) / this.waitDur; return [f[0], f[1] + 2.5 * Math.sin(t * 3) + (u > 0.7 ? 4 * Math.abs(Math.sin(t * 17)) : 0), 1]; }
    if (st === 'bite') return [f[0] + 2 * Math.sin(t * 40), f[1] + 11 + 3 * Math.sin(t * 31), 0.6];
    if (st === 'reel') return [f[0] + 3 * Math.sin(t * 50), f[1] + 14, 0.45];
    return [f[0], f[1], 0];
  }
  state3d() {
    var c = this.clock, t = c / 1000, st = this.stage, f = this.PT.fl, C = this.CATCH[this.res], cl = function (x) { return Math.max(0, Math.min(1, x)); }, i;
    var fp = this.floatAt(), ra = (c - this.ripA) / 1000, rb = (c - this.ripB) / 1000, lk = cl(1 - (c - this.landAt) / 500), hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    var S = { t: t, dim: 1, fl: [f[0], f[1]], rip: [Math.max(0, ra), Math.max(0, rb), ra >= 0 && ra < 6 ? 1 : 0, rb >= 0 && rb < 6 ? 1.7 : 0], sh: [f[0], f[1], C.sz, 0], shCol: C.glow, shBox: C.box, fx: [],
      zoom: 1.01 + 0.03 * lk * lk * (this.res >= 3 ? 1 : 0.4), focus: [f[0] - 120, f[1] - 60], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      flash: this.res >= 4 ? 0.26 * lk * lk : 0, flashCol: hex(C.col), vig: 0.30, shock: [f[0], f[1], 9, 0], bloom: 0.20 + 0.45 * lk };      // a bright painting: little glow, or the sunset washes out
    if (st === 'wait') { var k = cl((c - this.at) / this.waitDur), R = 150 * Math.pow(1 - k, 1.5) + 14, an = 2.2 + k * 5; S.sh = [f[0] + Math.cos(an) * R, f[1] + Math.sin(an) * R * 0.42 + 12, C.sz * 1.45, cl(k * 2.2)]; }
    else if (st === 'bite') S.sh = [f[0] + 5 * Math.sin(t * 23), f[1] + 10 + 3 * Math.sin(t * 19), C.sz * 1.6, 1];
    else if (st === 'reel') S.sh = [f[0], f[1] + 8, C.sz * (1.6 + 0.5 * (c - this.at) / this.K.reel), 1 - (c - this.at) / this.K.reel];
    var wv = (c - this.landAt) / 600; if (wv > 0 && wv < 1) S.shock = [f[0], f[1], wv * 0.4, (1 - wv) * (0.5 + 0.1 * this.res)];
    S.fx.push({ x: this.PT.lantern[0], y: this.PT.lantern[1], s: 120, kind: 0, col: [1, 0.6, 0.2], a: 0.24 + 0.05 * Math.sin(t * 7.1) * Math.sin(t * 3.3) });
    for (i = 0; i < 9; i++) { var tw = Math.pow(Math.max(0, Math.sin(t * (0.9 + i * 0.17) + i * 2.3)), 10); if (tw > 0.03) S.fx.push({ x: 880 + ((i * 163) % 380), y: 452 + ((i * 97) % 240), s: 14 + (i % 3) * 5, kind: 3, col: [1, 0.95, 0.8], a: 0.75 * tw }); }      // the sun on the water
    if (st === 'bite') S.fx.push({ x: f[0], y: f[1], s: 90, kind: 0, col: C.glow[0] + C.glow[1] > 0 ? C.glow : [1, 1, 1], a: 0.25 + 0.15 * Math.sin(t * 20) });
    for (i = 0; i < this.fxs.length; i++) { var x = this.fxs[i], fk = (c - x.at) / x.life; S.fx.push({ x: x.x, y: x.y, s: x.s, kind: x.kind, col: x.col, a: (1 - fk) * 0.5, k: fk * 0.95 }); }
    if (lk > 0 && this.res > 0) S.fx.push({ x: f[0], y: f[1] - 30, s: 170, kind: 0, col: hex(C.col), a: 0.22 * lk });
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, st = this.stage, K = this.K, T = this.CATCH, C = T[this.res], P = this.PT, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); }, ease = function (x) { x = cl(x); return 1 - Math.pow(1 - x, 3); };
    var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
    var es = (c - this.at) / 1000, fp = this.floatAt(), total = this.total(), ready = this.canCast(), wp = cl(1 - Math.abs(c - this.walAt - 150) / 300), sp = cl(1 - (c - this.stAt) / 350);
    // the line: ten short pieces along a curve from your hands to the float; slack while it waits, tight when something pulls
    var segs = [];
    if (fp[2] > 0) { var a = P.from, sag = st === 'fly' ? 26 : st === 'wait' ? 44 + 5 * Math.sin(t * 1.4) : -8 + 2 * Math.sin(t * 60), mx = (a[0] + fp[0]) / 2, my = (a[1] + fp[1]) / 2 + sag, px = a[0], py = a[1];
      for (var i = 1; i <= 10; i++) { var u = i / 10, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * fp[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * fp[1];
        segs.push({ style: 'left:' + px.toFixed(1) + 'px;top:' + py.toFixed(1) + 'px;width:' + (Math.sqrt((x - px) * (x - px) + (y - py) * (y - py)) + 0.6).toFixed(1) + 'px;transform:rotate(' + (Math.atan2(y - py, x - px) * 57.2958).toFixed(2) + 'deg)' }); px = x; py = y; } }
    // the ring that closes on the float while it bites
    var ringOut = none, ringIn = none, bang = none;
    if (st === 'bite') { var p = cl((c - this.at) / K.bite), d = 150 - 100 * p, ok = p >= K.perfect[0] && p <= K.perfect[1];
      ringIn = 'left:' + (P.fl[0] - 33) + 'px;top:' + (P.fl[1] - 33) + 'px;width:66px;height:66px;border:3px solid rgba(255,255,255,.9);box-shadow:0 0 12px rgba(255,255,255,.6)';
      ringOut = 'left:' + (P.fl[0] - d / 2).toFixed(1) + 'px;top:' + (P.fl[1] - d / 2).toFixed(1) + 'px;width:' + d.toFixed(1) + 'px;height:' + d.toFixed(1) + 'px;border:5px solid ' + (ok ? '#7BF0A4' : '#FFC440') + ';box-shadow:0 0 ' + (ok ? 22 : 10) + 'px ' + (ok ? '#7BF0A4' : '#FFC440');
      bang = 'left:' + (P.fl[0] - 12) + 'px;top:' + (P.fl[1] - 128) + 'px;transform:scale(' + (1 + 0.8 * Math.max(0, 1 - p / 0.2)).toFixed(2) + ') rotate(' + (6 * Math.sin(t * 30)).toFixed(1) + 'deg)'; }
    // the catch: bursts out of the water, hangs for a moment, then goes in the bucket (a boot is thrown back)
    var catchStyle = none, plateOn = st === 'show' && es > 0.22 && es < 1.08;
    if (st === 'show') { var h = P.hold, cx, cy, sc, rot, op = 1;
      if (es < 0.35) { var u1 = ease(es / 0.35); cx = P.fl[0] + (h[0] - P.fl[0]) * u1; cy = P.fl[1] + (h[1] - P.fl[1]) * u1 - 50 * Math.sin(Math.PI * u1); sc = 0.3 + 1.0 * u1; rot = -50 * (1 - u1); }
      else if (es < 0.8) { cx = h[0]; cy = h[1] + 6 * Math.sin(t * 5); sc = 1.3 + 0.05 * Math.sin(t * 9); rot = 7 * Math.sin(t * 6); }
      else { var u2 = cl((es - 0.8) / 0.33), to = this.res === 0 ? [1380, 470] : P.bucket; cx = h[0] + (to[0] - h[0]) * u2; cy = h[1] + (to[1] - h[1]) * u2 - 90 * Math.sin(Math.PI * u2); sc = 1.3 - (this.res === 0 ? 0.5 : 0.95) * u2; rot = (this.res === 0 ? 540 : -30) * u2; op = 1 - cl((u2 - 0.8) / 0.2); }
      catchStyle = 'left:' + cx.toFixed(1) + 'px;top:' + cy.toFixed(1) + 'px;background-image:url(' + this.A.catches + ');background-position:-' + (this.res % 4) * 160 + 'px -' + (this.res >> 2) * 160 + 'px;transform:scale(' + sc.toFixed(3) + ') rotate(' + rot.toFixed(1) + 'deg);opacity:' + op.toFixed(2) + ';filter:drop-shadow(0 0 ' + (this.res >= 4 ? 22 : 8) + 'px ' + rgba(C.col, 0.8) + ') drop-shadow(0 8px 10px rgba(0,0,0,.4))'; }
    var gainText = this.res === 0 ? (this.safe ? 'PERFECT HOOK: STREAK SAFE' : this.lost ? 'STREAK -' + this.lost : 'NOTHING') : (this.gain ? '+' + this.fmt(this.gain) + ' BELI' : '') + (this.gain && C.extra ? '  ' : '') + C.extra;
    var bon = this.bonus(this.streak), maxed = bon >= K.streakCap, hot = this.streak >= 10;
    var tiles = T.map(function (X, i2) { var w = self.weight(i2), n = total / w, isNow = st === 'show' && i2 === self.res, lit = isNow ? cl(1 - es / 1.1) : 0;
      return { box: 'left:' + (290 + i2 * 122) + 'px;background:rgba(6,10,24,' + (isNow ? 0.92 : 0.72) + ');border-color:' + rgba(X.col, isNow ? 1 : 0.5) + ';box-shadow:0 0 ' + (isNow ? 12 + 16 * lit : 0).toFixed(0) + 'px ' + rgba(X.col, 0.8) + ';transform:scale(' + (1 + 0.10 * lit).toFixed(3) + ')',
        pic: 'background-image:url(' + self.A.catches + ');background-position:-' + (i2 % 4) * 48 + 'px -' + (i2 >> 2) * 48 + 'px', name: X.name.toUpperCase(), nameStyle: 'color:' + X.col, odds: '1 IN ' + (n >= 20 ? Math.round(n) : n.toFixed(1)),
        pay: X.beli ? self.short(self.beliOf(i2, self.streak)) + (X.extra ? ' + ROLL' : ' BELI') : i2 === 0 ? 'STREAK -' + K.boot : i2 === 7 ? 'FRUIT ROLL' : 'A ROLL', payStyle: 'color:' + (i2 === 0 ? '#FF9A8A' : X.beli ? '#FFE7A0' : '#7BF0A4') }; });
    var hist = [], hn = this.hist.length; for (var h2 = 0; h2 < 12; h2++) { var hv = h2 < hn ? this.hist[h2] : -1; hist.push({ style: 'left:' + (11 + (h2 % 6) * 15.4).toFixed(1) + 'px;top:' + (22 + Math.floor(h2 / 6) * 17) + 'px;' + (hv < 0 ? 'border:1.5px solid rgba(160,185,230,.22)' : 'background:' + T[hv].col + (hv >= 3 ? ';box-shadow:0 0 8px ' + T[hv].col : '') + (h2 === hn - 1 ? ';transform:scale(' + (1 + 0.9 * sp).toFixed(2) + ')' : '')) }); }
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406;box-shadow:0 7px 0 #7A4A08,0 14px 30px rgba(0,0,0,.5)', plain = 'background:rgba(10,14,30,.88);color:#C9D6EC;border:2px solid rgba(160,185,230,.4);box-shadow:0 6px 0 rgba(0,0,0,.45)', hookSt = 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:3px solid #0B2A10;box-shadow:0 7px 0 #1E6A2A,0 0 30px rgba(123,240,164,.8);animation:pulse .35s ease-in-out infinite';
    var cool = cl((c - this.castAt) / K.cool), leftS = Math.max(0, (this.castAt + K.cool - c) / 1000);
    return {
      tabs: this.tabs, segs: segs, tiles: tiles, hist: hist, bgStyle: 'background-image:url(' + this.A.pier + ')',
      nums: this.numList.map(function (n) { var k = (c - n.at) / 1300, pop = cl(k / 0.08); return { text: n.text, style: 'left:' + n.x + 'px;top:' + (n.y - 40 * k).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - k) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pop + 0.3 * Math.max(0, 1 - k / 0.2)).toFixed(2) + ')' }; }),
      floatStyle: fp[2] > 0 ? 'left:' + fp[0].toFixed(1) + 'px;top:' + fp[1].toFixed(1) + 'px;opacity:' + fp[2].toFixed(2) : none, ringOut: ringOut, ringIn: ringIn, bangStyle: bang, catchStyle: catchStyle,
      plate: 'opacity:' + (plateOn ? Math.min(cl((es - 0.22) / 0.12), cl((1.08 - es) / 0.15)) : 0).toFixed(2), pillText: C.tag, pillStyle: 'background:' + C.col + ';box-shadow:0 0 16px ' + C.col,
      nameText: C.name.toUpperCase(), nameStyle: 'transform:scale(' + (1 + 0.5 * Math.pow(Math.max(0, 1 - (es - 0.22) / 0.3), 2)).toFixed(3) + ');text-shadow:0 0 24px ' + rgba(C.col, 0.8), gainText: gainText, gainStyle: 'color:' + (this.res === 0 ? (this.safe ? '#7BF0A4' : '#FF9A8A') : this.gain ? '#FFE7A0' : '#7BF0A4'),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * wp).toFixed(3) + ')', coinStyle: 'transform:scale(' + (1 + 0.2 * wp).toFixed(3) + ')',
      stBox: 'background:' + (hot ? 'rgba(48,22,4,.82)' : 'rgba(6,10,24,.74)') + ';border-color:' + (maxed ? '#FFC440' : hot ? 'rgba(255,150,60,.8)' : 'rgba(160,185,230,.3)') + ';box-shadow:0 0 ' + (hot ? 14 + 5 * Math.sin(t * 5) : 0).toFixed(0) + 'px rgba(255,140,40,.6)',
      stNum: String(this.streak), stNumStyle: 'color:' + (hot ? '#FFB06A' : '#EEF2F8') + ';transform:scale(' + (1 + 0.5 * sp).toFixed(3) + ')', stBonus: maxed ? 'x2 BELI' : '+' + Math.round(bon * 100) + '% BELI', stBonusStyle: 'color:' + (maxed ? '#FFC440' : bon > 0 ? '#7BF0A4' : '#8FA0C2'),
      stFill: 'width:' + (Math.min(1, bon / K.streakCap) * 100).toFixed(1) + '%;background:linear-gradient(90deg,#FFB428,#FF6A2A);box-shadow:0 0 8px #FF8A2A',
      act: this.onAct, actText: st === 'bite' ? 'HOOK!' : st === 'fly' || st === 'wait' ? 'WAIT...' : 'CAST', actSub: st === 'bite' ? 'TAP WHEN THE RING IS GREEN' : st === 'fly' || st === 'wait' ? 'SOMETHING IS COMING' : ready ? 'OR TAP THE WATER' : 'READY IN ' + leftS.toFixed(1) + ' s',
      actStyle: st === 'bite' ? hookSt : ready ? gold + ';animation:pulse 1.4s ease-in-out infinite' : st === 'idle' || st === 'show' || st === 'reel' ? gold + ';filter:saturate(.55) brightness(.8)' : plain, coolFill: 'width:' + (ready || st === 'bite' ? 0 : cool * 100).toFixed(1) + '%',
      auto: this.onAuto, autoText: this.auto ? 'AUTO ON' : 'AUTO', autoSub: this.auto ? 'NEVER PERFECT' : 'GAME PASS', autoStyle: this.auto ? 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:2.5px solid #0B2A10' : 'background:rgba(10,14,30,.88);color:#EEF2F8;border:2px solid rgba(160,185,230,.5)',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}); } };
